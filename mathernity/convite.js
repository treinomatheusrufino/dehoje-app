// MATHERNITY — acesso por convite (fase de avaliação com obstetras e fisioterapeutas pélvicas).
// O código é conferido no servidor (Supabase do DE HOJE): a validade começa no 1º acesso e não
// renova se a pessoa apagar os dados do celular. Sem internet, vale a última validade conferida.

export const ATIVO = true; // false = app aberto para todos (sem convite)
export const WA = '5518997577794';
const URL_RPC = 'https://hvqtgnlqcidutvnlxtpd.supabase.co/rest/v1/rpc/mathernity_usar_convite';
const CHAVE_API = 'sb_publishable_4bsl7qLRH1N38ZbEahcH4A_u-34P_EU';
const CH = 'mathernity.convite';

export const lerConvite = () => { try { return JSON.parse(localStorage.getItem(CH) || 'null'); } catch { return null; } };
const gravar = c => localStorage.setItem(CH, JSON.stringify(c));
export const esquecerConvite = () => localStorage.removeItem(CH);

// pergunta ao servidor; devolve { ok, motivo, nome, profissao, expira_em } ou { erro: 'rede' }
export async function conferir(codigo) {
  try {
    const r = await fetch(URL_RPC, { method: 'POST', headers: { apikey: CHAVE_API, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_codigo: codigo }) });
    if (!r.ok) return { erro: 'rede' };
    const d = await r.json();
    if (d.ok || d.motivo === 'expirado') gravar({ codigo: codigo.toUpperCase().replace(/\s/g, ''), nome: d.nome, profissao: d.profissao, expira: d.expira_em, ok: !!d.ok, conferido: new Date().toISOString() });
    if (d.motivo === 'invalido') esquecerConvite();
    return d;
  } catch { return { erro: 'rede' }; }
}

// situação local: 'sem' | 'valido' | 'expirado'
export function situacao(c = lerConvite()) {
  if (!c) return 'sem';
  return c.ok && new Date(c.expira) > new Date() ? 'valido' : 'expirado';
}

export function faltaTexto(c = lerConvite()) {
  const ms = new Date(c.expira) - new Date();
  if (ms <= 0) return 'encerrado';
  const h = Math.floor(ms / 36e5), d = Math.floor(h / 24);
  return d >= 1 ? `faltam ${d} dia${d > 1 ? 's' : ''} e ${h % 24} h` : h >= 1 ? `faltam ${h} h` : `faltam ${Math.max(1, Math.round(ms / 6e4))} min`;
}

export const linkWhats = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
export const textoParecer = c => `Olá, Matheus! Avaliei o MATHERNITY${c?.nome ? ` (${c.nome})` : ''}. Meu parecer:\n\n1) Segurança dos exercícios e das orientações:\n2) O que mudaria ou acrescentaria:\n3) Indicaria para suas pacientes/alunas? Por quê?\n4) Outros comentários:`;
