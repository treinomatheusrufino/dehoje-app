import { createClient } from '../lib/supabase.js';
const sb = createClient('https://hvqtgnlqcidutvnlxtpd.supabase.co', 'sb_publishable_4bsl7qLRH1N38ZbEahcH4A_u-34P_EU');
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BASE = new URL('./', location.href).href;
const link = cod => `${BASE}?demo=1&convite=${cod}#hoje`;
// convite do próprio administrador: abre o app no modo normal, como uma gestante
const TESTE = 'Teste do administrador';
const linkGestante = cod => `${BASE}?convite=${cod}#hoje`;
const dt = d => d ? new Date(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
const nomeCurto = n => { const p = String(n).replace(/\(.*?\)/g, '').trim().split(/\s+/); return /^(dra?|prof[aª]?|fisio|ft)\.?$/i.test(p[0]) && p[1] ? p[0] + ' ' + p[1] : p[0]; };
const msgConvite = c => `Olá${c.nome ? ', ' + nomeCurto(c.nome) : ''}! Este é o seu convite para avaliar o MATHERNITY, o app de treinos para gestantes que estou desenvolvendo com base em ACOG 2020, OMS 2020 e na diretriz canadense de 2019.\n\nAbra: ${link(c.codigo)}\nCódigo: ${c.codigo}\n\nO acesso vale ${c.dias} dias a partir do primeiro uso. Ele abre com uma gestante fictícia: dá para mudar a semana de 1 a 42, a modalidade e o nível. No fim, adoraria receber o seu parecer (há um botão "Enviar parecer" no app).`;
const wa = (tel, t) => `https://wa.me/${tel ? (tel.length <= 11 ? '55' + tel : tel) : ''}?text=${encodeURIComponent(t)}`;

async function entrar() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return telaLogin();
  const { data: dono } = await sb.rpc('is_owner');
  if (!dono) { $('#area').innerHTML = `<div class="card"><p>Esta conta não é a do dono do app.</p><button class="btn sec" id="sair">Sair</button></div>`; $('#sair').onclick = async () => { await sb.auth.signOut(); entrar(); }; return; }
  painel();
}
function telaLogin(msg = '') {
  $('#area').innerHTML = `<form class="card" id="fl"><h2>Entrar</h2><p class="nota">Use a mesma conta de dono do DE HOJE.</p>
    <label>E-mail<input id="le" type="email" autocomplete="username" required></label><label>Senha<input id="ls" type="password" autocomplete="current-password" required></label>
    <p class="erro">${esc(msg)}</p><button class="btn bloco">Entrar</button></form>`;
  $('#fl').onsubmit = async e => { e.preventDefault(); const { error } = await sb.auth.signInWithPassword({ email: $('#le').value.trim(), password: $('#ls').value }); if (error) return telaLogin('E-mail ou senha incorretos.'); entrar(); };
}
async function painel(novo) {
  const { data, error } = await sb.from('mathernity_convites').select('*').order('criado_em', { ascending: false });
  if (error) { $('#area').innerHTML = `<p class="erro">${esc(error.message)}</p>`; return; }
  const agora = new Date(), st = c => !c.ativo ? ['off', 'desativado'] : !c.primeiro_uso ? ['novo', 'ainda não usado'] : new Date(c.expira_em) > agora ? ['ativo', 'ativo até ' + dt(c.expira_em)] : ['fim', 'encerrado em ' + dt(c.expira_em)];
  const n = k => data.filter(c => st(c)[0] === k).length;
  const meu = data.find(c => c.profissao === TESTE), meuOk = meu && ['novo', 'ativo'].includes(st(meu)[0]);
  $('#area').innerHTML = `
    <section class="card" id="meu"><h2>Ver o app como gestante</h2>
      ${meuOk ? `<p class="nota">${esc(meu.nome)} · <code>${meu.codigo}</code> · ${st(meu)[1]}. O cadastro e os dados do teste ficam só neste aparelho.</p>
      <p><a class="btn bloco" href="${linkGestante(meu.codigo)}" target="_blank" rel="noopener">Abrir como gestante</a></p>
      <p><a class="btn sec bloco" href="${link(meu.codigo)}" target="_blank" rel="noopener">Abrir a demonstração (escolher a semana)</a></p>`
      : `<p class="nota">${meu ? 'O seu acesso de teste terminou.' : 'Crie o seu acesso de teste.'}</p><button class="btn bloco" id="mt">${meu ? 'Renovar por 60 dias' : 'Criar meu acesso de teste'}</button>`}
      <p class="erro" id="me"></p></section>
    <form class="card" id="fn"><h2>Novo convite</h2>
      <label>Nome<input id="nn" required placeholder="Ex.: Dra. Paula Souza"></label>
      <div class="lin2"><label>Profissão<select id="np"><option>Obstetra</option><option>Fisioterapeuta pélvica</option><option>Educador(a) físico(a)</option><option>Nutricionista</option><option>Outra</option></select></label>
      <label>Dias de acesso<input id="nd" type="number" min="1" max="60" value="3"></label></div>
      <label>WhatsApp (opcional, com DDD)<input id="nt" inputmode="tel" placeholder="18999999999"></label>
      <label>Observação (opcional)<input id="no" placeholder="Ex.: conheci no congresso"></label>
      <p class="erro" id="ne"></p><button class="btn bloco" id="nb">Criar convite</button>
      ${novo ? `<div class="novo-ok"><p>Convite criado para <b>${esc(novo.nome)}</b>:</p><p><code>${novo.codigo}</code></p>
        <p><a class="btn" href="${wa(novo.telefone, msgConvite(novo))}" target="_blank" rel="noopener">Enviar no WhatsApp</a> <button type="button" class="btn sec" data-cp="${novo.codigo}">Copiar mensagem</button></p></div>` : ''}
    </form>
    <h2>Convites (${data.length})</h2>
    <div class="resumo"><span>Ainda não usados: <b>${n('novo')}</b></span><span>Ativos: <b>${n('ativo')}</b></span><span>Encerrados: <b>${n('fim')}</b></span><span>Desativados: <b>${n('off')}</b></span></div>
    ${data.map(c => { const [k, t] = st(c); return `<div class="cv"><div class="cv-top"><div><b>${esc(c.nome)}</b> <span class="nota">· ${esc(c.profissao || '')}</span><br><code>${c.codigo}</code></div><span class="st ${k}">${t}</span></div>
      <p class="nota">Criado em ${dt(c.criado_em)} · ${c.dias} dias · acessos: ${c.usos}${c.ultimo_uso ? ' · último: ' + dt(c.ultimo_uso) : ''}${c.obs ? ' · ' + esc(c.obs) : ''}</p>
      <div class="acoes"><a href="${wa(c.telefone, msgConvite(c))}" target="_blank" rel="noopener">Reenviar no WhatsApp</a><button data-cp="${c.codigo}">Copiar mensagem</button><button data-mais="${c.codigo}">+3 dias</button><button data-at="${c.codigo}" data-v="${!c.ativo}">${c.ativo ? 'Desativar' : 'Reativar'}</button></div></div>`; }).join('') || '<p class="nota">Nenhum convite ainda.</p>'}
    <p class="nota centro"><button class="lnk" id="sair">Sair</button></p>`;
  const porCod = Object.fromEntries(data.map(c => [c.codigo, c]));
  $('#fn').onsubmit = async e => {
    e.preventDefault(); $('#nb').disabled = true; $('#ne').textContent = '';
    const args = { p_nome: $('#nn').value.trim(), p_profissao: $('#np').value, p_telefone: $('#nt').value, p_dias: +$('#nd').value || 3, p_obs: $('#no').value.trim() || null };
    const { data: cod, error } = await sb.rpc('mathernity_criar_convite', args);
    $('#nb').disabled = false;
    if (error) { $('#ne').textContent = error.message; return; }
    painel({ codigo: cod, nome: args.p_nome, telefone: args.p_telefone.replace(/\D/g, ''), dias: args.p_dias });
  };
  if ($('#mt')) $('#mt').onclick = async () => {
    $('#mt').disabled = true;
    const { error } = meu ? await sb.rpc('mathernity_ajustar_convite', { p_codigo: meu.codigo, p_mais_dias: 60, p_ativo: true })
      : await sb.rpc('mathernity_criar_convite', { p_nome: 'Matheus Teste', p_profissao: TESTE, p_dias: 60, p_obs: 'Para ver o app como gestante' });
    if (error) { $('#mt').disabled = false; $('#me').textContent = error.message; return; }
    painel();
  };
  $$('[data-cp]').forEach(b => b.onclick = async () => { const c = porCod[b.dataset.cp] || { codigo: b.dataset.cp, dias: +$('#nd').value || 3, nome: $('#nn')?.value }; await navigator.clipboard.writeText(msgConvite(c)).catch(() => { }); b.textContent = 'Copiada ✓'; });
  $$('[data-mais]').forEach(b => b.onclick = async () => { const { error } = await sb.rpc('mathernity_ajustar_convite', { p_codigo: b.dataset.mais, p_mais_dias: 3 }); if (error) return alert(error.message); painel(); });
  $$('[data-at]').forEach(b => b.onclick = async () => { const { error } = await sb.rpc('mathernity_ajustar_convite', { p_codigo: b.dataset.at, p_mais_dias: 0, p_ativo: b.dataset.v === 'true' }); if (error) return alert(error.message); painel(); });
  $('#sair').onclick = async () => { await sb.auth.signOut(); entrar(); };
}
entrar();
