import { createClient } from 'npm:@supabase/supabase-js@2';

// Cópia de segurança do DE HOJE (plano gratuito do Supabase não tem backup).
// Agendado (header x-cron-secret): exporta todas as tabelas, compacta e guarda no espaço privado "backups"; mantém as 12 mais recentes.
// Responsável (plano owner, logado): { action: 'listar' } | { action: 'agora' } | { action: 'baixar', nome }.
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const j = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const MANTER = 12;

async function gzip(text: string): Promise<Uint8Array> {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function listar(sb: any) {
  const { data, error } = await sb.storage.from('backups').list('', { limit: 100, sortBy: { column: 'name', order: 'desc' } });
  if (error) throw error;
  return (data || []).filter((o: any) => o.name.endsWith('.json.gz')).map((o: any) => ({ nome: o.name, tamanho: o.metadata?.size || 0, criado: o.created_at }));
}

async function fazer(sb: any) {
  const { data, error } = await sb.rpc('backup_dump');
  if (error) throw error;
  const agora = new Date();
  const nome = `dehoje-${agora.toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).replace(' ', '_').replace(/:/g, '-').slice(0, 16)}.json.gz`;
  const bytes = await gzip(JSON.stringify(data));
  const { error: ue } = await sb.storage.from('backups').upload(nome, bytes, { contentType: 'application/gzip', upsert: true });
  if (ue) throw ue;
  // confere se a cópia ficou guardada antes de apagar as antigas
  const lista = await listar(sb);
  if (!lista.some((f: any) => f.nome === nome)) throw new Error('A cópia não foi encontrada depois de gravada.');
  const velhas = lista.slice(MANTER).map((f: any) => f.nome);
  if (velhas.length) await sb.storage.from('backups').remove(velhas);
  const tabelas = Object.keys(data?.tabelas || {}).length;
  const linhas = Object.values(data?.tabelas || {}).reduce((n: number, v: any) => n + (Array.isArray(v) ? v.length : 0), 0);
  return { nome, tamanho: bytes.length, tabelas, linhas, guardadas: Math.min(lista.length, MANTER) };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return j({ error: 'método inválido' }, 405);
  try {
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
    const cs = req.headers.get('x-cron-secret');
    if (cs) {
      const { data: sec } = await sb.from('app_secrets').select('v').eq('k', 'cron_secret').maybeSingle();
      if (!sec?.v || sec.v !== cs) return j({ error: 'sem permissão' }, 401);
      return j({ ok: true, ...(await fazer(sb)) });
    }
    const jwt = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const { data: u } = await sb.auth.getUser(jwt);
    if (!u?.user) return j({ error: 'Entre na sua conta.' }, 401);
    const { data: me } = await sb.from('profiles').select('plan').eq('id', u.user.id).maybeSingle();
    if (me?.plan !== 'owner') return j({ error: 'Sem permissão.' }, 403);
    const b = await req.json().catch(() => ({}));
    if (b.action === 'agora') return j({ ok: true, ...(await fazer(sb)), lista: await listar(sb) });
    if (b.action === 'baixar') {
      const nome = String(b.nome || '');
      if (!/^dehoje-[0-9_-]+\.json\.gz$/.test(nome)) return j({ error: 'arquivo inválido' }, 400);
      const { data, error } = await sb.storage.from('backups').createSignedUrl(nome, 300, { download: nome });
      if (error) throw error;
      return j({ ok: true, url: data.signedUrl });
    }
    return j({ ok: true, lista: await listar(sb) });
  } catch (e) {
    return j({ error: String((e as Error)?.message || e) }, 500);
  }
});
