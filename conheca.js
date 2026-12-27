import { createClient } from './lib/supabase.js';
const sb = createClient('https://hvqtgnlqcidutvnlxtpd.supabase.co', 'sb_publishable_4bsl7qLRH1N38ZbEahcH4A_u-34P_EU');
const $ = id => document.getElementById(id);
const WA = '5518997577794';
// Links de pagamento: cole aqui o link do Mercado Pago (ou outro) de cada plano. Vazio = abre o WhatsApp com o plano escolhido.
const PAGAMENTO = { mensal: '', anual: '' };
const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
$('assMensal').href = PAGAMENTO.mensal || wa('Olá! Quero assinar o DE HOJE no plano mensal (R$ 39,90 por mês).');
$('assAnual').href = PAGAMENTO.anual || wa('Olá! Quero assinar o DE HOJE no plano anual (R$ 399,90 por ano).');
const origem = new URLSearchParams(location.search).get('origem') || document.referrer.replace(/^https?:\/\//, '').split('/')[0] || 'direto';
$('f').addEventListener('submit', async e => {
  e.preventDefault();
  const nome = $('nome').value.trim(), fone = $('fone').value.replace(/\D/g, ''), alunos = $('alunos').value;
  const m = $('m'); m.className = 'msg err';
  if (nome.length < 2) { m.textContent = 'Digite seu nome.'; return $('nome').focus(); }
  if (fone.length < 10) { m.textContent = 'Digite seu WhatsApp com DDD.'; return $('fone').focus(); }
  $('enviar').disabled = true; m.className = 'msg'; m.textContent = 'Enviando…';
  const { error } = await sb.rpc('submit_lead', { p_name: nome, p_phone: fone, p_students: alunos || null, p_source: origem.slice(0, 60) });
  if (error) { $('enviar').disabled = false; m.className = 'msg err'; m.textContent = /fetch|network/i.test(error.message) ? 'Sem internet no momento. Confira a conexão e tente de novo.' : error.message; return; }
  const txt = `Olá! Quero testar o DE HOJE. Sou ${nome}${alunos ? ` e atendo ${alunos.toLowerCase()} alunos` : ''}.`;
  $('area').innerHTML = `<div class="ok"><b>Recebemos seu contato, ${nome.split(' ')[0].replace(/[<>&]/g, '')}.</b><p>Para receber o convite agora, mande a mensagem pronta no WhatsApp.</p><a class="btn p" href="https://wa.me/${WA}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">Abrir o WhatsApp</a></div>`;
});
