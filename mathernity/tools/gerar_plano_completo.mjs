// gera o documento do plano completo (para revisão e impressão)
import { EX } from '../exercicios.js';
import { treinoDoDia, MODALIDADES, NIVEIS, FASES, DIAS } from '../plano.js';
import { REFERENCIAS } from '../conteudo.js';
import fs from 'fs';
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
let h = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MATHERNITY — plano completo de 42 semanas</title><meta name="robots" content="noindex"><script>/* fase de avaliação: só com convite válido (ver convite.js) */try{var c=JSON.parse(localStorage.getItem('mathernity.convite')||'null');if(!c||!c.ok||new Date(c.expira)<=new Date())location.replace('./');}catch(e){location.replace('./');}</script>
<style>body{font:14px/1.4 system-ui,sans-serif;max-width:1000px;margin:0 auto;padding:16px;color:#3A2E39}h1{color:#C2577F}h2{border-bottom:2px solid #F1DCE5;padding-top:12px}table{border-collapse:collapse;width:100%;margin:6px 0 14px}td,th{border:1px solid #eee;padding:5px 7px;vertical-align:top;text-align:left}th{background:#FDE7EF}.f{background:#F4F0FB;padding:6px 10px;border-radius:8px}nav a{margin-right:8px}@media print{h2{page-break-before:always}}</style></head><body>
<h1>MATHERNITY — plano completo de 42 semanas</h1>
<p>Plano fechado: a mesma semana, a mesma modalidade e o mesmo nível geram exatamente os mesmos treinos para todas as gestantes. Não há inteligência artificial nem sorteio. Doses mostradas para o nível <b>${NIVEIS[1].nome}</b>; abaixo, como o volume muda nos outros níveis.</p>
<ul><li><b>Nunca fez atividade:</b> 1 série nas semanas 1–3 e depois 2 séries de 8–12, só os 5 primeiros exercícios de cada treino de força; aeróbico começa com 10 min e sobe 2 min por semana até 30.</li><li><b>Pouco ativa:</b> 2 séries de 10–14; aeróbico de 15 a 35 min.</li><li><b>Ativa:</b> 3 séries de 10–14; aeróbico de 30 a 45 min.</li><li><b>Muito ativa:</b> 3 séries de 12–15, descanso de 45 s e 1 exercício extra de abdução de quadril ou de escápulas em cada treino de força; aeróbico de 35 a 50 min. Corrida só se já corria antes (até a semana 27 contínua, 28–34 intercalada, depois caminhada).</li><li>Reta final (37+): volume e minutos reduzidos.</li></ul>
<p>Semana de treinos: domingo aeróbico; segunda, quarta e sexta força; terça e quinta core, respiração e assoalho pélvico; sábado aeróbico leve e alongamento.</p>
<nav>${MODALIDADES.map(m => `<a href="#${m.id}">${m.nome}</a>`).join('')}<a href="#exercicios">Exercícios</a></nav>`;
for (const m of MODALIDADES) {
  h += `<h2 id="${m.id}">Modalidade: ${m.nome}</h2><p>${esc(m.desc)}</p>`;
  for (let s = 1; s <= 42; s++) {
    const f = FASES.find(f => s >= f.de && s <= f.ate);
    if (s === f.de) h += `<p class="f"><b>Semanas ${f.de}–${f.ate} · ${esc(f.nome)}:</b> ${esc(f.foco)}</p>`;
    h += `<h3>Semana ${s}</h3><table><tr><th>Dia</th><th>Treino</th><th>Exercícios e dose</th></tr>`;
    for (let d = 0; d < 7; d++) { const t = treinoDoDia(s, d, { modalidade: m.id, nivel: 1 }); h += `<tr><td>${DIAS[d]}</td><td><b>${esc(t.titulo)}</b><br>${esc(t.tipo)}</td><td>${t.blocos.filter(b => b.nome !== 'Aquecimento' && b.nome !== 'Volta à calma').flatMap(b => b.itens.map(i => `${esc(EX[i.id].nome)} — ${esc(i.txt)}`)).join('<br>')}</td></tr>`; }
    h += '</table>';
  }
}
h += `<h2 id="exercicios">Biblioteca de exercícios: como fazer e ponto de atenção</h2>${Object.values(EX).map(e => `<p><b>${esc(e.nome)}.</b> ${e.como.map(esc).join(' ')}<br><i>Atenção:</i> ${esc(e.atencao || '')}</p>`).join('')}`;
h += `<h2>Referências</h2><ol>${REFERENCIAS.map(([t, u]) => `<li>${esc(t)} <a href="${u}">${u}</a></li>`).join('')}</ol></body></html>`;
fs.writeFileSync(new URL('../plano-completo.html', import.meta.url), h);
console.log('ok', (h.length / 1024).toFixed(0) + ' KB');
