// MATHERNITY — app de treinos para gestantes saudáveis. Tudo fica salvo só no aparelho.
import { EX } from './exercicios.js';
import { animar, svgEstatico, RETRATO } from './figura.js';
import { NIVEIS, MODALIDADES, DIAS, FASES, fase, treinoDoDia, semanaToda, podeCorrer } from './plano.js';
import { ATIVO as CONVITE_ATIVO, lerConvite, conferir, situacao, faltaTexto, linkWhats, textoParecer } from './convite.js';
import { ZONAS, calcularZonas, zonaTexto, precisaMedirDeNovo } from './fc.js';
import { SEMANAS, semanaInfo, trimestre, IMC_CAT, catIMC, faixaGanho, TRIAGEM, PARE, REGRAS_OURO, AVISOS, FAQ, REFERENCIAS } from './conteudo.js';

const VERSAO = '1.0.0';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DIA_MS = 864e5;
const hoje0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const fmtData = d => d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' });
const kg = n => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// ---------- armazenamento ----------
// modo demonstração (?demo): gestante fictícia, dados separados, semana ajustável
const DEMO = new URLSearchParams(location.search).has('demo');
const CHAVE = DEMO ? 'mathernity.demo' : 'gestar.v1';
let DB = { perfil: null, pesos: {}, feitos: {}, fotos: {}, avisos: { agua: true, levantar: true, saudacao: true }, ult: {} };
try { DB = { ...DB, ...JSON.parse(localStorage.getItem(CHAVE) || '{}') }; } catch { }
const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(DB));

function semanaDemo(sem, recarregar = true) {
  sem = Math.max(1, Math.min(42, sem));
  const p = DB.perfil;
  p.dum = iso(new Date(hoje0().getTime() - ((sem - 1) * 7 + 3) * DIA_MS));
  DB.pesos = {};
  const cat = catIMC(p.pesoPre / Math.pow(p.altura / 100, 2));
  for (let k = 2; k <= sem; k += 2) { const fx = faixaGanho(cat, k); DB.pesos[k] = Math.round((p.pesoPre + (fx ? (fx[0] + fx[1]) / 2 : k * 0.03)) * 10) / 10; }
  salvar(); if (recarregar) rota();
}
if (DEMO && DB.perfil && !DB.perfil.fcRep) { DB.perfil.fcRep = 76; DB.perfil.fcRepData = iso(hoje0()); salvar(); }
if (DEMO && !DB.perfil) {
  DB.perfil = { nome: 'Ana (fictícia)', nasc: '1995-03-12', modo: 'sem', altura: 165, pesoPre: 62, primeira: true, nivel: 1, corria: false, modalidade: 'casa', triagem: [], liberada: true, bebe: 'Maria', sexo: 'f', parceiro: 'João', parceiroTel: '', criado: '2026-01-01', fcRep: 76, fcRepData: iso(hoje0()) };
  DB.avisos = { agua: false, levantar: false, saudacao: false };
  semanaDemo(20, false);
}
function barraDemo() {
  const p = P(), s = idadeGest().atual;
  return `<div class="demo"><div class="demo-l"><b>Modo demonstração</b> · gestante fictícia</div>
    <div class="demo-c"><button class="mini" data-dm="-1" aria-label="Semana anterior">−</button><input type="range" min="1" max="42" value="${s}" id="dmR" aria-label="Semana"><button class="mini" data-dm="1" aria-label="Próxima semana">+</button><b class="dm-s">${s}</b></div>
    <div class="demo-c"><select id="dmM">${MODALIDADES.map(m => `<option value="${m.id}" ${p.modalidade === m.id ? 'selected' : ''}>${m.nome}</option>`).join('')}</select>
    <select id="dmN">${NIVEIS.map(n => `<option value="${n.id}" ${p.nivel === n.id ? 'selected' : ''}>${n.nome}</option>`).join('')}</select>
    <label class="chk dm-k"><input type="checkbox" id="dmC" ${p.corria ? 'checked' : ''}> Corria antes</label>
    <a href="${location.pathname}" class="dm-sair">Sair</a></div></div>`;
}
function ligarDemo() {
  if (!DEMO || !$('.demo')) return;
  const p = P();
  $$('[data-dm]').forEach(b => b.onclick = () => semanaDemo(idadeGest().atual + +b.dataset.dm));
  $('#dmR').oninput = e => { $('.dm-s').textContent = e.target.value; };
  $('#dmR').onchange = e => semanaDemo(+e.target.value);
  $('#dmM').onchange = e => { p.modalidade = e.target.value; salvar(); rota(); };
  $('#dmN').onchange = e => { p.nivel = +e.target.value; if (p.nivel < 2) p.corria = false; salvar(); rota(); };
  $('#dmC').onchange = e => { p.corria = e.target.checked; if (p.corria && p.nivel < 2) { p.nivel = 2; } salvar(); rota(); };
}

const idb = () => new Promise((ok, erro) => { const r = indexedDB.open('gestar', 1); r.onupgradeneeded = () => r.result.createObjectStore('fotos'); r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
const fotoOp = async (modo, fn) => { const db = await idb(); return new Promise((ok, erro) => { const tx = db.transaction('fotos', modo); const st = tx.objectStore('fotos'); const r = fn(st); tx.oncomplete = () => ok(r && r.result); tx.onerror = () => erro(tx.error); }); };
const fotoGet = s => fotoOp('readonly', st => st.get(s));
const fotoPut = (s, blob) => fotoOp('readwrite', st => st.put(blob, s));
const fotoDel = s => fotoOp('readwrite', st => st.delete(s));

// ---------- gestação ----------
const P = () => DB.perfil;
function idadeGest(d = hoje0()) {
  const dias = Math.round((d - deIso(P().dum)) / DIA_MS);
  return { dias, sem: Math.floor(dias / 7), d: dias % 7, atual: Math.max(1, Math.min(42, Math.floor(dias / 7) + 1)) };
}
const dpp = () => new Date(deIso(P().dum).getTime() + 280 * DIA_MS);
const bebeFrase = () => {
  const p = P(), n = (p.bebe || '').trim();
  if (!n) return 'você e seu bebê';
  return p.sexo === 'f' ? `você e sua filha ${n}` : p.sexo === 'm' ? `você e seu filho ${n}` : `você e ${n}`;
};
const saudacao = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
const primeiroNome = () => (P().nome || '').trim().split(/\s+/)[0] || '';
const mensagemDia = () => `${saudacao()}, ${primeiroNome()}! Como estão ${bebeFrase()}? Vamos fazer algo por vocês hoje?`;
const bloqueado = () => P().triagem?.length && !P().liberada;

// ---------- interface base ----------
export const logo = (cls = '') => `<span class="logo ${cls}" aria-label="MATHERNITY"><b>MATH</b><span>ERNITY</span></span>`;
const ICO = {
  hoje: '<path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1z"/>',
  semana: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  diario: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.5-2h5L16 7h2.5A1.5 1.5 0 0 1 20 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z"/><circle cx="12" cy="13" r="3.5"/>',
  duvidas: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path d="M10 10a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2M12 15.5v.01"/>',
  perfil: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-3.6 3.8-5.5 7-5.5s6 1.9 7 5.5"/>',
};
const icone = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
const app = $('#app');
let pararAnims = [];
const limparAnims = () => { pararAnims.forEach(f => f()); pararAnims = []; };
function nomeCurto(n) { const p = String(n).replace(/\(.*?\)/g, '').trim().split(/\s+/); return /^(dra?|prof[aª]?|fisio|ft)\.?$/i.test(p[0]) && p[1] ? p[0] + ' ' + p[1] : p[0]; }
function toast(msg) {
  document.querySelectorAll('.toast').forEach(x => x.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t);
  const sair = () => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); };
  t.onclick = sair; setTimeout(() => t.classList.add('on'), 10); setTimeout(sair, Math.min(6000, 2600 + msg.length * 30));
}
function modal(html, aoMontar) {
  const d = document.createElement('div'); d.className = 'mdl'; d.innerHTML = `<div class="mdl-c" role="dialog" aria-modal="true"><button class="x" aria-label="Fechar">×</button>${html}</div>`;
  document.body.appendChild(d); const fechar = () => { d.remove(); (d._parar || (() => { }))(); };
  d.querySelector('.x').onclick = fechar; d.onclick = e => { if (e.target === d) fechar(); };
  aoMontar && aoMontar(d.firstChild, fechar, d); return fechar;
}
const ABAS = [['hoje', 'Hoje'], ['semana', 'Semana'], ['diario', 'Diário'], ['duvidas', 'Dúvidas'], ['perfil', 'Perfil']];
function moldura(aba, corpo) {
  limparAnims(); window.scrollTo(0, 0);
  const sem = P() ? idadeGest().atual : null;
  app.innerHTML = `${CONVITE_ATIVO ? faixaConvite() : ''}${DEMO && P() ? barraDemo() : ''}<header class="topo">${logo()}${sem ? `<span class="pill">Semana ${sem}</span>` : ''}</header><main class="cont">${corpo}</main><nav class="abas">${ABAS.map(([k, n]) => `<a href="#${k}" class="${k === aba ? 'on' : ''}">${icone(k)}${n}</a>`).join('')}</nav>`;
  ligarDemo();
}
function animarVisiveis(raiz = app) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    const el = e.target;
    if (e.isIntersecting && !el._parar) el._parar = animar(el, el._anim, el._sem);
    else if (!e.isIntersecting && el._parar) { el._parar(); el._parar = null; }
  }), { rootMargin: '60px' });
  $$('[data-anim]', raiz).forEach(el => { const id = el.dataset.anim; el._anim = id === 'retrato' ? RETRATO : EX[id].anim; el._sem = +el.dataset.sem; el.innerHTML = svgEstatico(el._anim, el._sem); io.observe(el); });
  const parar = () => { io.disconnect(); $$('[data-anim]', raiz).forEach(el => { el._parar && el._parar(); el._parar = null; }); };
  pararAnims.push(parar); return parar;
}

// feto desenhado, do tamanho proporcional à semana
function feto(s) {
  const [, cm] = semanaInfo(s); const k = Math.max(0.18, Math.min(1, (s < 20 ? cm * 1.6 : cm) / 52));
  return `<svg viewBox="0 0 100 100" class="feto" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#FDE7EF"/><g transform="translate(50 52) scale(${k.toFixed(2)}) translate(-50 -52)">
  <ellipse cx="54" cy="60" rx="22" ry="26" fill="#F5C2A5"/><circle cx="42" cy="34" r="18" fill="#F5C2A5"/><path d="M36 38q4 4 9 0" stroke="#B96E5A" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M33 31q3-2 6 0" stroke="#B96E5A" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="40" cy="58" rx="7" ry="5" fill="#EDB194"/><ellipse cx="60" cy="80" rx="13" ry="6" fill="#EDB194"/><path d="M54 30q14-16 20 4" stroke="#F5C2A5" stroke-width="5" fill="none" stroke-linecap="round"/></g></svg>`;
}
const tamanhoTxt = s => { const [, cm, g] = semanaInfo(s); if (!cm) return 'Ainda sem bebê'; return `${cm < 1 ? cm.toLocaleString('pt-BR') : cm.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} cm${g ? ' · ' + (g >= 1000 ? (g / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' kg' : g + ' g') : ' · menos de 1 g'}`; };

// ---------- cadastro / anamnese ----------
function cadastro(editar = false) {
  limparAnims();
  const p = editar ? { ...P() } : { nivel: null, modalidade: 'casa', triagem: [], sexo: '' };
  let passo = 0;
  const passos = [
    () => `<div class="boas"><div class="boas-fig"><div class="ret" data-anim="retrato" data-sem="24"></div></div><h1>${logo('grande')}</h1><p class="lema">Treinos para uma gestação ativa,<br>semana a semana.</p>
      <div class="card info"><b>Antes de começar</b><p>Este plano é para gestantes saudáveis, sem contraindicações. Ele não substitui o pré-natal: mostre-o ao seu médico ou obstetra.</p><p>Seus dados e fotos ficam salvos só neste aparelho.</p></div><a class="lnk" href="?demo=1#hoje">Ver uma demonstração com gestante fictícia →</a></div>`,
    () => `<h2>Seus dados</h2>
      <label>Seu nome<input id="f_nome" autocomplete="given-name" value="${esc(p.nome || '')}" placeholder="Ex.: Gabriela"></label>
      <label>Data de nascimento<input id="f_nasc" type="date" value="${esc(p.nasc || '')}"></label>
      <fieldset><legend>Como você quer informar a gestação?</legend>
        <div class="seg" id="f_modo">${[['dum', 'Última menstruação'], ['dpp', 'Data provável do parto'], ['sem', 'Semanas pelo ultrassom']].map(([k, t]) => `<button type="button" data-k="${k}" class="${(p.modo || 'dum') === k ? 'on' : ''}">${t}</button>`).join('')}</div>
        <div id="f_modoC"></div></fieldset>
      <div class="lin"><label>Altura (cm)<input id="f_alt" type="number" inputmode="numeric" min="120" max="220" value="${esc(p.altura || '')}"></label>
      <label>Peso antes da gestação (kg)<input id="f_peso" type="number" inputmode="decimal" step="0.1" min="30" max="250" value="${esc(p.pesoPre || '')}"></label></div>
      <label>Frequência cardíaca de repouso (batimentos por minuto)<input id="f_fc" type="number" inputmode="numeric" min="40" max="120" value="${esc(p.fcRep || '')}" placeholder="Ex.: 72"></label>
      <p class="nota">${COMO_MEDIR_FC} Se não souber agora, pode preencher depois no Perfil.</p>
      <label class="chk"><input type="checkbox" id="f_primeira" ${p.primeira ? 'checked' : ''}> É minha primeira gestação</label>`,
    () => `<h2>Anamnese: seu nível de atividade</h2><p class="sub">Antes de engravidar, como você era?</p>
      <div class="opcoes" id="f_nivel">${NIVEIS.map(n => `<button type="button" data-v="${n.id}" class="op ${p.nivel === n.id ? 'on' : ''}"><b>${n.nome}</b><span>${n.desc}</span></button>`).join('')}</div>
      <div id="f_corriaC"></div>
      <h3>Onde você prefere treinar?</h3>
      <div class="opcoes" id="f_mod">${MODALIDADES.map(m => `<button type="button" data-v="${m.id}" class="op ${p.modalidade === m.id ? 'on' : ''}"><b>${m.nome}</b><span>${m.desc}</span></button>`).join('')}</div>
      <p class="nota">Todos os planos têm o mesmo ritmo semanal: domingo aeróbico; segunda, quarta e sexta força; terça e quinta core, respiração e assoalho pélvico; sábado aeróbico leve e alongamento.</p>`,
    () => `<h2>Triagem de segurança</h2><p class="sub">Marque se você tem ou teve nesta gestação:</p>
      <div class="tri">${TRIAGEM.map((t, i) => `<label class="chk"><input type="checkbox" value="${i}" ${p.triagem.includes(i) ? 'checked' : ''}> ${esc(t)}</label>`).join('')}</div>
      <label class="chk forte"><input type="checkbox" id="f_lib" ${p.liberada ? 'checked' : ''}> Meu médico ou obstetra avaliou minha gestação e liberou a prática de exercícios</label>
      <p class="nota">Baseada no questionário de triagem para gestantes da CSEP (2021) e nas contraindicações do ACOG (2020).</p>`,
    () => `<h2>Seu bebê e quem acompanha</h2>
      <label>Nome do bebê (se já souber)<input id="f_bebe" value="${esc(p.bebe || '')}" placeholder="Ex.: Maria"></label>
      <fieldset><legend>É menina ou menino?</legend><div class="seg" id="f_sexo">${[['f', 'Menina'], ['m', 'Menino'], ['', 'Ainda não sei']].map(([k, t]) => `<button type="button" data-k="${k}" class="${(p.sexo || '') === k ? 'on' : ''}">${t}</button>`).join('')}</div></fieldset>
      <label>Nome do pai, parceiro ou parceira (opcional)<input id="f_parc" value="${esc(p.parceiro || '')}" placeholder="Ex.: João"></label>
      <label>WhatsApp dele(a) para enviar as fotos (opcional)<input id="f_parcTel" type="tel" inputmode="tel" value="${esc(p.parceiroTel || '')}" placeholder="(11) 99999-9999"></label>
      <p class="nota">Você vai receber: <i>"${saudacao()}, ${esc(p.nome || 'Gabriela')}! Como estão você e ${p.sexo === 'm' ? 'seu filho' : p.sexo === 'f' ? 'sua filha' : 'seu bebê'}${p.bebe ? ' ' + esc(p.bebe) : ''}? Vamos fazer algo por vocês hoje?"</i></p>`,
  ];
  const modoC = () => {
    const m = p.modo || 'dum', c = $('#f_modoC');
    c.innerHTML = m === 'dum' ? `<label>Primeiro dia da última menstruação<input id="f_dum" type="date" max="${iso(hoje0())}" value="${esc(p.dumInf || p.dum || '')}"></label>`
      : m === 'dpp' ? `<label>Data provável do parto<input id="f_dpp" type="date" value="${esc(p.dppInf || '')}"></label>`
        : `<div class="lin"><label>Semanas<input id="f_sw" type="number" min="0" max="42" inputmode="numeric" value="${esc(p.swInf ?? '')}"></label><label>Dias<input id="f_sd" type="number" min="0" max="6" inputmode="numeric" value="${esc(p.sdInf ?? '')}"></label></div><p class="nota">Como está hoje no ultrassom ou no cartão do pré-natal.</p>`;
  };
  const corriaC = () => { const c = $('#f_corriaC'); if (!c) return; c.innerHTML = p.nivel >= 2 ? `<label class="chk forte"><input type="checkbox" id="f_corria" ${p.corria ? 'checked' : ''}> Eu corria regularmente antes de engravidar</label>` : (p.nivel != null ? `<p class="nota">Para o seu nível, o aeróbico será caminhada ou bicicleta: a gestação não é o momento de começar a correr.</p>` : ''); const k = $('#f_corria'); if (k) k.onchange = () => p.corria = k.checked; };
  const ler = () => {
    if (passo === 1) {
      p.nome = $('#f_nome').value.trim(); p.nasc = $('#f_nasc').value; p.altura = +$('#f_alt').value || ''; p.pesoPre = +$('#f_peso').value || ''; p.primeira = $('#f_primeira').checked; { const fc = +$('#f_fc').value; if (fc >= 40 && fc <= 120 && fc !== p.fcRep) { p.fcRep = fc; p.fcRepData = iso(hoje0()); } }
      const m = p.modo || 'dum';
      if (m === 'dum') { p.dumInf = $('#f_dum').value; p.dum = p.dumInf; }
      if (m === 'dpp') { p.dppInf = $('#f_dpp').value; if (p.dppInf) p.dum = iso(new Date(deIso(p.dppInf).getTime() - 280 * DIA_MS)); }
      if (m === 'sem') { p.swInf = $('#f_sw').value; p.sdInf = $('#f_sd').value; if (p.swInf !== '') p.dum = iso(new Date(hoje0().getTime() - ((+p.swInf) * 7 + (+p.sdInf || 0)) * DIA_MS)); }
      if (!p.nome) return 'Digite seu nome.';
      if (!p.dum) return 'Informe a data ou as semanas de gestação.';
      const dias = (hoje0() - deIso(p.dum)) / DIA_MS;
      if (dias < 0 || dias > 44 * 7) return 'Confira a data: a gestação calculada ficou fora de 0 a 44 semanas.';
      if (!p.altura || p.altura < 120 || p.altura > 220) return 'Informe sua altura em centímetros (ex.: 165).';
      if (!p.pesoPre || p.pesoPre < 30 || p.pesoPre > 250) return 'Informe seu peso antes da gestação em kg.';
    }
    if (passo === 2) { if (p.nivel == null) return 'Escolha o seu nível de atividade.'; if (p.nivel < 2) p.corria = false; }
    if (passo === 3) { p.triagem = $$('.tri input:checked').map(i => +i.value); p.liberada = $('#f_lib').checked; }
    if (passo === 4) { p.bebe = $('#f_bebe').value.trim(); p.parceiro = $('#f_parc').value.trim(); p.parceiroTel = $('#f_parcTel').value.trim(); }
    return '';
  };
  const render = () => {
    limparAnims();
    app.innerHTML = `<main class="cont cad"><div class="prog"><i style="width:${(passo + 1) / passos.length * 100}%"></i></div>${passos[passo]()}
      <p class="erro" id="f_erro" role="alert"></p>
      <div class="acoes">${passo ? '<button class="btn sec" id="f_volta">Voltar</button>' : (editar ? '<button class="btn sec" id="f_cancela">Cancelar</button>' : '')}<button class="btn" id="f_seg">${passo === passos.length - 1 ? (editar ? 'Salvar' : 'Começar') : passo ? 'Continuar' : 'Vamos lá'}</button></div></main>`;
    animarVisiveis();
    if (passo === 1) { modoC(); $$('#f_modo button').forEach(b => b.onclick = () => { p.modo = b.dataset.k; $$('#f_modo button').forEach(x => x.classList.toggle('on', x === b)); modoC(); }); }
    if (passo === 2) {
      corriaC();
      $$('#f_nivel .op').forEach(b => b.onclick = () => { p.nivel = +b.dataset.v; $$('#f_nivel .op').forEach(x => x.classList.toggle('on', x === b)); corriaC(); });
      $$('#f_mod .op').forEach(b => b.onclick = () => { p.modalidade = b.dataset.v; $$('#f_mod .op').forEach(x => x.classList.toggle('on', x === b)); });
    }
    if (passo === 4) $$('#f_sexo button').forEach(b => b.onclick = () => { p.sexo = b.dataset.k; $$('#f_sexo button').forEach(x => x.classList.toggle('on', x === b)); });
    $('#f_volta') && ($('#f_volta').onclick = () => { ler(); passo--; render(); });
    $('#f_cancela') && ($('#f_cancela').onclick = () => rota());
    $('#f_seg').onclick = () => {
      const e = ler(); if (e) { $('#f_erro').textContent = e; return; }
      if (passo < passos.length - 1) { passo++; render(); return; }
      DB.perfil = { ...p, criado: p.criado || iso(hoje0()) }; salvar();
      if (!editar && 'Notification' in window && Notification.permission === 'default') pedirNotificacao();
      location.hash = '#hoje'; rota();
    };
  };
  render();
}

async function pedirNotificacao() {
  try { const r = await Notification.requestPermission(); if (r === 'granted') toast('Pronto! Você vai receber a mensagem do dia e os lembretes.'); } catch { }
}
async function notificar(titulo, corpo, tag) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) { await reg.showNotification(titulo, { body: corpo, tag, icon: 'icone.svg', badge: 'icone.svg' }); return true; } new Notification(titulo, { body: corpo, tag }); return true; } catch { return false; }
}

// ---------- telas ----------
function telaBloqueio() {
  moldura('hoje', `<div class="card alerta"><h2>Converse com seu obstetra antes</h2>
    <p>Você marcou uma condição que precisa de avaliação médica antes de seguir um plano de exercícios:</p>
    <ul>${P().triagem.map(i => `<li>${esc(TRIAGEM[i])}</li>`).join('')}</ul>
    <p>Leve este app à consulta. Se o seu médico ou obstetra liberar os exercícios, confirme no Perfil e o plano será liberado.</p>
    <p>Enquanto isso, continue com as atividades leves do dia a dia e use o Diário, as Dúvidas e o acompanhamento do bebê.</p>
    <button class="btn" onclick="location.hash='#perfil'">Ir para o Perfil</button></div>${cardBebe(idadeGest().atual)}`);
}

function cardBebe(s) {
  const [, , , comp, emo, bebe, mae] = semanaInfo(s);
  return `<section class="card bebe"><p class="tag">Seu bebê nesta semana</p><div class="bebe-top"><div class="fruta" aria-hidden="true">${emo}</div><div><h3>Do tamanho de ${esc(comp)}</h3><p class="medida">${tamanhoTxt(s)}</p><p class="nota">média aproximada</p></div></div>
    <div class="duo"><div><span>Bebê</span><p>${esc(bebe)}</p></div><div><span>Você</span><p>${esc(mae)}</p></div></div></section>`;
}

// instalar na tela de início (iPhone: instruções; Android/Chrome: botão do próprio navegador)
let pedidoInstalar = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedidoInstalar = e; });
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function cardInstalar() {
  if (instalado() || DB.ult.semInstalar) return '';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return `<section class="card instalar"><button class="x-mini" id="inx" aria-label="Não mostrar de novo">×</button><h3>📲 Coloque o MATHERNITY na tela de início</h3>
    ${ios ? '<p>No Safari, toque em <b>Compartilhar</b> (o quadrado com a seta) e depois em <b>Adicionar à Tela de Início</b>. Assim o app abre como um aplicativo e os lembretes funcionam melhor.</p>'
      : `<p>Abre como um aplicativo, funciona sem internet e os lembretes chegam melhor.</p><button class="btn sec" id="ins">Instalar</button><p class="nota">Se o botão não funcionar: menu do navegador (⋮) → <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</p>`}</section>`;
}
let diaVer = null; // dia escolhido nos botões (null = hoje)
function telaHoje() {
  if (bloqueado()) return telaBloqueio();
  const g = idadeGest(), s = g.atual, hojeD = new Date().getDay(), dia = diaVer ?? hojeD, t = treinoDoDia(s, dia, P());
  const feito = DB.feitos[`${s}-${dia}`], faltam = Math.max(0, Math.ceil((dpp() - hoje0()) / DIA_MS));
  const pesoSem = DB.pesos[s], temFoto = DB.fotos[s];
  moldura('hoje', `<section class="ola"><div class="ola-txt"><p class="msg">${esc(mensagemDia())}</p>
      <p class="semana">${g.sem} semanas e ${g.d} dia${g.d === 1 ? '' : 's'} · ${trimestre(s)}º trimestre</p></div><div class="ret" data-anim="retrato" data-sem="${s}"></div>
      <div class="barra"><i style="width:${Math.min(100, g.dias / 280 * 100).toFixed(1)}%"></i></div>
      <p class="dpp">${faltam ? `Faltam <b>${faltam} dias</b> · data provável ${fmtData(dpp())}` : 'Chegou a data provável do parto! 💜'}</p></section>
    <section class="card treino-hoje ${feito ? 'ok' : ''}"><p class="tag">${dia === hojeD ? 'Treino de hoje · ' + DIAS[dia] : 'Treino de ' + DIAS[dia].toLowerCase()}</p><h2>${esc(t.titulo)}</h2>
      <div class="chips-dia" role="group" aria-label="Ver o treino de outro dia">${DIAS.map((n, d) => `<button data-vd="${d}" class="${d === dia ? 'on' : ''} ${d === hojeD ? 'hj' : ''}" aria-label="${n}">${n.slice(0, 3)}</button>`).join('')}</div>
      <p class="meta">${t.tipo !== t.titulo ? esc(t.tipo) + ' · ' : ''}${t.minutos ? `cerca de ${t.minutos} min` : ''}</p>
      ${t.nivelTxt ? `<p class="meta nv">🎚️ ${esc(t.nivelTxt)}</p>` : ''}
      ${(() => { const c = calcularZonas(P()); if (!c) return `<p class="meta nv">❤️ <a href="#perfil">Informe sua FC de repouso</a> para ver sua zona de treino.</p>`; const z = c.zonas[dia === 2 || dia === 4 ? 0 : 1]; return `<p class="meta nv">❤️ Zona do dia: <b>${z.nome.split(' · ')[1]}, ${z.id === 1 ? 'até ' + z.max : z.min + '–' + z.max} bpm</b></p>`; })()}
      <button class="btn bloco" id="bt_treino">${feito ? 'Feito ✓ · ver de novo' : 'Começar'}</button></section>
    ${temFoto ? '' : `<section class="card foto-conv"><div class="ic-foto">${icone('diario')}</div><div><h3>Vamos tirar uma foto para recordar esse momento?</h3><p>Semana ${s}. Uma foto por semana vira uma linda linha do tempo.</p><button class="lnk" id="bt_foto">Tirar a foto da semana ${s} →</button></div></section>`}
    ${cardInstalar()}
    ${cardBebe(s)}
    ${s >= 14 && pesoSem == null ? `<section class="card"><p class="tag">Peso da semana</p><p>Anote seu peso desta semana para acompanhar o ganho recomendado.</p><button class="lnk" id="bt_peso">Anotar peso →</button></section>` : ''}
    ${avisoPeso(s)}
    <section class="card dicas"><p class="tag">Lembretes do dia</p>
      <ul class="lembretes"><li><span>💧</span>Beba água ao longo do dia: a necessidade aumenta cerca de 300 mL por dia na gestação.</li>
      <li><span>🚶‍♀️</span>A cada hora sentada, levante e caminhe 2 a 3 minutos.</li>
      <li><span>🍌</span>Faça um lanche leve 1 a 2 horas antes do treino.</li></ul>
      <button class="lnk" id="bt_pare">Quando parar o exercício →</button></section>`);
  animarVisiveis();
  $('#bt_treino').onclick = () => abrirTreino(s, dia);
  $$('[data-vd]').forEach(b => b.onclick = () => { diaVer = +b.dataset.vd === hojeD ? null : +b.dataset.vd; telaHoje(); $('.treino-hoje').scrollIntoView({ block: 'center' }); });
  $('#bt_foto') && ($('#bt_foto').onclick = () => tirarFoto(s));
  $('#bt_peso') && ($('#bt_peso').onclick = () => anotarPeso(s));
  $('#bt_pare').onclick = mostrarPare;
  $('#inx') && ($('#inx').onclick = () => { DB.ult.semInstalar = true; salvar(); $('.instalar').remove(); });
  $('#ins') && ($('#ins').onclick = async () => { if (pedidoInstalar) { pedidoInstalar.prompt(); await pedidoInstalar.userChoice.catch(() => { }); pedidoInstalar = null; } else toast('Use o menu do navegador (⋮) e toque em "Instalar app" ou "Adicionar à tela inicial".'); });
  saudarNotificacao();
}

function avisoPeso(s) {
  const p = P(); if (!p.pesoPre || !p.altura) return '';
  const ult = Object.keys(DB.pesos).map(Number).filter(k => k <= s).sort((a, b) => b - a)[0];
  if (ult == null) return '';
  const imc = p.pesoPre / Math.pow(p.altura / 100, 2), cat = catIMC(imc), ganho = DB.pesos[ult] - p.pesoPre, fx = faixaGanho(cat, ult);
  if (!fx) return `<section class="card"><p class="tag">Seu peso</p><p>Semana ${ult}: ${ganho >= 0 ? 'ganho' : 'perda'} de ${kg(Math.abs(ganho))} kg. No 1º trimestre o ganho costuma ser pequeno, e pode haver uma pequena perda pelo enjoo.</p></section>`;
  const st = ganho < fx[0] - 0.3 ? ['abaixo', 'Seu ganho está abaixo do esperado para esta semana. Converse com o pré-natal sobre a alimentação.'] : ganho > fx[1] + 0.3 ? ['acima', 'Seu ganho está acima do esperado. Não faça dieta por conta própria: converse com o pré-natal e mantenha os treinos.'] : ['ok', 'Seu ganho está dentro do esperado. 👏'];
  return `<section class="card peso-${st[0]}"><p class="tag">Cuidado com o peso</p><p>Semana ${ult}: você ganhou <b>${kg(ganho)} kg</b>. Pelo seu IMC antes da gestação (${cat.nome}), o esperado até esta semana é de <b>${kg(fx[0])} a ${kg(fx[1])} kg</b>, e até o fim da gestação de ${kg(cat.total[0])} a ${kg(cat.total[1])} kg.</p><p>${st[1]}</p></section>`;
}

function mostrarPare() {
  modal(`<h2>⚠️ Pare o exercício e procure atendimento se tiver:</h2><ul class="pare">${PARE.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>Regras de ouro</h3>${REGRAS_OURO.map(([i, t, d]) => `<p><b>${i} ${t}:</b> ${esc(d)}</p>`).join('')}`);
}

const COMO_MEDIR_FC = 'Como medir: ao acordar, ainda deitada, conte os batimentos no pulso ou no pescoço por 60 segundos (ou use o relógio). Faça em 3 manhãs e use a média.';
function zonaChip(id, papel) {
  const z = zonaTexto(id, papel, P());
  return z ? `<p class="fc z${z.n}">❤️ ${esc(z.t)}</p>` : `<p class="fc z0">❤️ Informe sua FC de repouso no Perfil para ver a sua zona.</p>`;
}
function quadroZonas(destaque) {
  const c = calcularZonas(P());
  if (!c) return `<div class="zonas vazio"><p><b>❤️ Zonas de frequência cardíaca</b></p><p>Preencha sua FC de repouso no Perfil para calcular suas zonas.</p></div>`;
  return `<div class="zonas"><p class="zt">❤️ Suas zonas de FC <span>FC repouso ${c.rep} · FC máx. estimada ${c.fcMax} bpm</span></p>${c.zonas.map(z => `<div class="zl z${z.id} ${destaque === z.id ? 'on' : ''}"><b>${z.nome}</b><em>${z.id === 1 ? 'até ' + z.max : z.min + '–' + z.max} bpm</em><span>Esforço ${z.borg} (de 6 a 20) · ${z.fala}. ${esc(z.uso)}</span></div>`).join('')}</div>`;
}
function itemHTML(it, s, papel = 'forca') {
  const e = EX[it.id];
  return `<article class="ex" data-id="${it.id}"><div class="ex-fig" data-anim="${it.id}" data-sem="${s}"></div>
    <div class="ex-txt"><h4>${esc(e.nome)}</h4><p class="dose">${esc(it.txt)}</p>${zonaChip(it.id, papel)}${it.nota ? `<p class="nota">${esc(it.nota)}</p>` : ''}${e.atencao ? `<p class="atencao"><b>Atenção:</b> ${esc(e.atencao)}</p>` : ''}
    <details><summary>Como fazer</summary><ol>${e.como.map(c => `<li>${esc(c)}</li>`).join('')}</ol>${e.cuidado ? `<p class="cuid">💡 ${esc(e.cuidado)}</p>` : ''}${e.material ? `<p class="mat">Material: ${esc(e.material)}</p>` : ''}</details>
    <div class="ex-ac">${it.min || it.seg ? `<button class="mini" data-timer="${it.min ? it.min * 60 : it.seg}">⏱ ${it.min ? it.min + ' min' : it.seg + ' s'}</button>` : ''}<label class="feito"><input type="checkbox"> Feito</label></div></div></article>`;
}

const papelBloco = (t, b) => t.dia === 2 || t.dia === 4 || !['Exercícios', 'Aeróbico'].includes(b.nome) ? 'core' : 'forca';
function abrirTreino(s, dia) {
  const t = treinoDoDia(s, dia, P()), chave = `${s}-${dia}`;
  modal(`<div class="treino"><p class="tag">Semana ${s} · ${DIAS[dia]} · ${esc(t.tipo)}</p><h2>${esc(t.titulo)}</h2>
    <p class="fase"><b>${esc(t.fase.nome)}:</b> ${esc(t.fase.foco)}</p>
    ${t.nivelTxt ? `<p class="nota nivel">🎚️ <b>Seu nível</b> · ${esc(t.nivelTxt)}</p>` : ''}
    ${t.carga ? `<p class="nota">🏋️ ${esc(t.carga)}</p>` : ''}${t.intensidade ? `<p class="nota">🗣️ ${esc(t.intensidade)}</p>` : ''}
    ${quadroZonas(t.dia === 2 || t.dia === 4 ? 1 : 2)}
    ${t.blocos.map(b => `<h3>${esc(b.nome)}</h3>${b.itens.map(it => itemHTML(it, s, papelBloco(t, b))).join('')}`).join('')}
    <button class="lnk" data-pare>⚠️ Quando parar o exercício</button>
    <button class="btn" data-fim>${DB.feitos[chave] ? '✅ Treino concluído' : 'Concluir treino'}</button></div>`, (c, fechar, fundo) => {
    fundo._parar = animarVisiveis(c);
    c.querySelector('[data-pare]').onclick = mostrarPare;
    c.querySelector('[data-fim]').onclick = () => { DB.feitos[chave] = iso(hoje0()); salvar(); fechar(); toast(`Parabéns, ${primeiroNome()}! Mais um cuidado com ${bebeFrase().replace('você e ', '')}. 💜`); rota(); };
    $$('[data-timer]', c).forEach(b => b.onclick = () => cronometro(b, +b.dataset.timer));
  });
}
function cronometro(b, total) {
  if (b._int) { clearInterval(b._int); b._int = null; b.textContent = '⏱ Recomeçar'; return; }
  let r = total; const fmt = x => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
  b.textContent = '⏸ ' + fmt(r);
  b._int = setInterval(() => { r--; b.textContent = '⏸ ' + fmt(r); if (r <= 0) { clearInterval(b._int); b._int = null; b.textContent = '✅ Tempo!'; navigator.vibrate && navigator.vibrate([200, 100, 200]); } }, 1000);
}

function telaSemana(sel) {
  if (bloqueado()) return telaBloqueio();
  const g = idadeGest(), s = Math.max(1, Math.min(42, sel || g.atual)), sem = semanaToda(s, P()), f = FASES[fase(s)], hojeD = new Date().getDay();
  moldura('semana', `<div class="sem-nav"><button class="mini" id="sv" ${s <= 1 ? 'disabled' : ''} aria-label="Semana anterior">‹</button><h2>Semana ${s}${s === g.atual ? ' <small>(atual)</small>' : ''}</h2><button class="mini" id="sp" ${s >= 42 ? 'disabled' : ''} aria-label="Próxima semana">›</button></div>
    <p class="fase"><b>${esc(f.nome)}:</b> ${esc(f.foco)}</p>
    <div class="dias">${sem.map((t, d) => `<button class="dia ${DB.feitos[`${s}-${d}`] ? 'ok' : ''} ${s === g.atual && d === hojeD ? 'hoje' : ''}" data-d="${d}"><span class="dn">${DIAS[d].slice(0, 3)}</span><b>${esc(t.titulo)}</b><span>${t.tipo !== t.titulo ? esc(t.tipo) + ' · ' : ''}${t.minutos ? 'cerca de ' + t.minutos + ' min' : ''}</span>${DB.feitos[`${s}-${d}`] ? '<i>✅</i>' : ''}</button>`).join('')}</div>
    <p class="nota">Plano ${esc(MODALIDADES.find(m => m.id === P().modalidade).nome.toLowerCase())}, nível "${esc(NIVEIS[P().nivel].nome.toLowerCase())}". Toda gestante com as mesmas escolhas recebe exatamente estes treinos nesta semana.</p>
    ${cardBebe(s)}`);
  animarVisiveis();
  $('#sv').onclick = () => telaSemana(s - 1); $('#sp').onclick = () => telaSemana(s + 1);
  $$('.dia').forEach(b => b.onclick = () => abrirTreino(s, +b.dataset.d));
}

// ---------- diário: fotos e peso ----------
async function comprimir(arquivo) {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = await new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = url; });
    const k = Math.min(1, 1440 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.85));
  } finally { URL.revokeObjectURL(url); }
}
function tirarFoto(s) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    try { const blob = await comprimir(f); await fotoPut(s, blob); DB.fotos[s] = iso(hoje0()); salvar(); toast(`Foto da semana ${s} guardada! 💜`); verFoto(s, true); }
    catch { toast('Não consegui guardar a foto. Tente outra imagem.'); }
  };
  inp.click();
}
const textoCompartilhar = s => { const p = P(), b = (p.bebe || '').trim(); return `Semana ${s} da nossa gestação 💜${b ? ` ${b} está do tamanho de ${semanaInfo(s)[3]}.` : ` Nosso bebê está do tamanho de ${semanaInfo(s)[3]}.`}`; };
async function compartilhar(s) {
  const blob = await fotoGet(s); if (!blob) return;
  const arq = new File([blob], `gestacao-semana-${s}.jpg`, { type: 'image/jpeg' }), txt = textoCompartilhar(s);
  if (navigator.canShare && navigator.canShare({ files: [arq] })) { try { await navigator.share({ files: [arq], text: txt, title: `Semana ${s}` }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  // alternativa: baixa a foto e abre o WhatsApp do parceiro com a mensagem
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = arq.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  const n = String(P().parceiroTel || '').replace(/\D/g, ''), num = n.length === 10 || n.length === 11 ? '55' + n : n;
  window.open(`https://wa.me/${num}?text=${encodeURIComponent(txt + ' (foto anexada)')}`, '_blank', 'noopener');
  toast('A foto foi baixada: anexe-a na conversa do WhatsApp.');
}
async function verFoto(s, nova) {
  const blob = await fotoGet(s); if (!blob) return;
  const url = URL.createObjectURL(blob), par = (P().parceiro || '').trim();
  modal(`<h2>Semana ${s}</h2><img class="foto-g" src="${url}" alt="Foto da semana ${s}"><p class="nota">${esc(textoCompartilhar(s))}</p>
    ${nova ? `<p><b>Quer mandar para ${par ? esc(par) : 'o pai do bebê, namorado ou parceiro(a)'} acompanhar a evolução?</b></p>` : ''}
    <div class="acoes"><button class="btn" data-sh>Enviar ${par ? 'para ' + esc(par) : 'a foto'}</button><button class="btn sec" data-tr>Trocar foto</button><button class="btn sec perigo" data-rm>Apagar</button></div>`, (c, fechar, fundo) => {
    fundo._parar = () => URL.revokeObjectURL(url);
    c.querySelector('[data-sh]').onclick = () => compartilhar(s);
    c.querySelector('[data-tr]').onclick = () => { fechar(); tirarFoto(s); };
    c.querySelector('[data-rm]').onclick = async () => { if (!confirm('Apagar a foto desta semana?')) return; await fotoDel(s); delete DB.fotos[s]; salvar(); fechar(); rota(); };
  });
}
function anotarPeso(s) {
  modal(`<h2>Peso da semana ${s}</h2><label>Peso (kg)<input id="pz" type="number" inputmode="decimal" step="0.1" min="30" max="250" value="${DB.pesos[s] ?? ''}"></label><button class="btn" id="pzok">Salvar</button>`, (c, fechar) => {
    const i = c.querySelector('#pz'); i.focus();
    c.querySelector('#pzok').onclick = () => { const v = parseFloat(String(i.value).replace(',', '.')); if (!(v >= 30 && v <= 250)) return toast('Digite um peso válido.'); DB.pesos[s] = Math.round(v * 10) / 10; salvar(); fechar(); rota(); };
  });
}
function graficoPeso() {
  const p = P(), cat = catIMC(p.pesoPre / Math.pow(p.altura / 100, 2)), W = 320, H = 180, x = s => 30 + s / 42 * (W - 40), mx = Math.max(cat.total[1] + 2, ...Object.values(DB.pesos).map(v => v - p.pesoPre + 1)), mn = Math.min(-2, ...Object.values(DB.pesos).map(v => v - p.pesoPre - 1)), y = g => H - 20 - (g - mn) / (mx - mn) * (H - 30);
  const fx = []; for (let s = 13; s <= 42; s++) { const f = faixaGanho(cat, Math.max(s, 14)) || [0, 0]; fx.push([s, s === 13 ? [0, 0] : f]); }
  const banda = `M${fx.map(([s, f]) => `${x(s).toFixed(1)} ${y(f[1]).toFixed(1)}`).join('L')}L${fx.slice().reverse().map(([s, f]) => `${x(s).toFixed(1)} ${y(f[0]).toFixed(1)}`).join('L')}Z`;
  const pts = Object.entries(DB.pesos).map(([s, v]) => [+s, v - p.pesoPre]).sort((a, b) => a[0] - b[0]);
  return `<svg viewBox="0 0 ${W} ${H}" class="graf" role="img" aria-label="Gráfico de ganho de peso"><path d="${banda}" fill="#F9D3E1"/><line x1="30" x2="${W - 10}" y1="${y(0)}" y2="${y(0)}" stroke="#ddd"/>
    ${[0, 13, 27, 40].map(s => `<text x="${x(s)}" y="${H - 4}" font-size="9" fill="#8a7b86" text-anchor="middle">${s}</text>`).join('')}
    ${[0, Math.round(cat.total[1])].map(g => `<text x="24" y="${y(g) + 3}" font-size="9" fill="#8a7b86" text-anchor="end">${g}kg</text>`).join('')}
    ${pts.length > 1 ? `<path d="M${pts.map(([s, g]) => `${x(s).toFixed(1)} ${y(g).toFixed(1)}`).join('L')}" stroke="#B8476F" stroke-width="2" fill="none"/>` : ''}
    ${pts.map(([s, g]) => `<circle cx="${x(s).toFixed(1)}" cy="${y(g).toFixed(1)}" r="3.5" fill="#B8476F"/>`).join('')}</svg>
    <p class="nota">Faixa rosa: ganho esperado pelo seu IMC antes da gestação (${cat.nome}: ${kg(cat.total[0])} a ${kg(cat.total[1])} kg até 40 semanas). Estimativa a partir das curvas brasileiras da Caderneta da Gestante; confirme sempre no pré-natal.</p>`;
}
async function telaDiario() {
  const g = idadeGest(), s = g.atual;
  moldura('diario', `<h2>Acompanhando minha gestação</h2>
    <section class="card foto-conv"><h3>📸 Semana ${s}</h3><p>${DB.fotos[s] ? 'A foto desta semana já está guardada.' : 'Vamos tirar uma foto para recordar esse momento?'}</p><button class="btn ${DB.fotos[s] ? 'sec' : ''}" id="df">${DB.fotos[s] ? 'Ver e enviar a foto' : `Tirar a foto da semana ${s}`}</button></section>
    <div class="linha-tempo">${Array.from({ length: Math.max(s, 1) }, (_, i) => s - i).map(k => `<button class="lt ${DB.fotos[k] ? 'tem' : ''}" data-s="${k}"><span class="lt-img" id="lt${k}">${DB.fotos[k] ? '' : semanaInfo(k)[4]}</span><b>Sem. ${k}</b></button>`).join('')}</div>
    <section class="card"><p class="tag">Meu peso</p>${P().pesoPre && P().altura ? graficoPeso() : '<p>Complete altura e peso no Perfil.</p>'}<button class="btn sec" id="dp">Anotar peso da semana ${s}</button></section>
    <section class="card rel-cta"><h3>📋 Relatório para o pré-natal</h3><p>Leve um resumo dos seus treinos, do peso e das zonas de FC para a próxima consulta.</p><a class="btn sec" href="#relatorio">Abrir relatório</a></section>`);
  $('#df').onclick = () => DB.fotos[s] ? verFoto(s) : tirarFoto(s);
  $('#dp').onclick = () => anotarPeso(s);
  $$('.lt').forEach(b => b.onclick = () => { const k = +b.dataset.s; DB.fotos[k] ? verFoto(k) : tirarFoto(k); });
  for (const k of Object.keys(DB.fotos)) { const el = $('#lt' + k); if (!el) continue; const blob = await fotoGet(+k).catch(() => null); if (blob) { const u = URL.createObjectURL(blob); el.style.backgroundImage = `url(${u})`; pararAnims.push(() => URL.revokeObjectURL(u)); } }
}

function telaDuvidas(sub = 'faq') {
  const s = idadeGest().atual, cats = [...new Set(FAQ.map(f => f[0]))];
  const corpo = {
    faq: () => `<input class="busca" id="bq" type="search" placeholder="Buscar dúvida… (ex.: peso, enjoo, corrida)">
      <div id="lq">${cats.map(c => `<h3 class="cat">${esc(c)}</h3>${FAQ.filter(f => f[0] === c).map(f => `<details class="faq"><summary>${esc(f[1])}</summary><p>${esc(f[2])}</p></details>`).join('')}`).join('')}</div>`,
    semanas: () => SEMANAS.map(([k, cm, gr, comp, emo, bebe, mae]) => `<details class="faq" ${k === s ? 'open' : ''}><summary>${emo} Semana ${k}${k === s ? ' (você está aqui)' : ''} · ${trimestre(k)}º trimestre</summary><p><b>Tamanho:</b> ${esc(comp)} — ${tamanhoTxt(k)}</p><p><b>Bebê:</b> ${esc(bebe)}</p><p><b>Você:</b> ${esc(mae)}</p></details>`).join(''),
    seguranca: () => `<section class="card"><h3>⚠️ Pare o exercício e procure atendimento se tiver:</h3><ul class="pare">${PARE.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>
      <section class="card"><h3>Regras de ouro</h3>${REGRAS_OURO.map(([i, t, d]) => `<p><b>${i} ${t}:</b> ${esc(d)}</p>`).join('')}</section>
      <section class="card"><h3>Quem não deve seguir este plano sem liberação médica</h3><ul>${TRIAGEM.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>`,
    exercicios: () => catalogo(),
    refs: () => `<p class="sub">O plano e as respostas foram construídos a partir destas diretrizes e estudos científicos. Você e sua equipe de pré-natal podem conferir cada um:</p><ol class="refs">${REFERENCIAS.map(([t, u]) => `<li>${esc(t)} <a href="${esc(u)}" target="_blank" rel="noopener">Abrir</a></li>`).join('')}</ol>`,
  };
  moldura('duvidas', `<h2>Dúvidas e referências</h2><div class="seg sub-abas">${[['faq', 'Dúvidas'], ['exercicios', 'Exercícios'], ['semanas', 'Semana a semana'], ['seguranca', 'Segurança'], ['refs', 'Referências']].map(([k, t]) => `<button data-k="${k}" class="${k === sub ? 'on' : ''}">${t}</button>`).join('')}</div><div id="dc">${corpo[sub]()}</div>`);
  $$('.sub-abas button').forEach(b => b.onclick = () => telaDuvidas(b.dataset.k));
  const bq = $('#bq');
  if (bq) bq.oninput = () => { const t = bq.value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); $$('.faq', $('#lq')).forEach(d => { const ok = !t || d.textContent.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().includes(t); d.style.display = ok ? '' : 'none'; if (t && ok) d.open = true; }); $$('.cat', $('#lq')).forEach(h => { let n = h.nextElementSibling, vis = false; while (n && !n.classList.contains('cat')) { if (n.style.display !== 'none') vis = true; n = n.nextElementSibling; } h.style.display = vis ? '' : 'none'; }); };
  if (sub === 'semanas') $('details[open]')?.scrollIntoView({ block: 'center' });
  if (sub === 'exercicios') { animarVisiveis($('#dc')); $$('[data-cf]').forEach(b => b.onclick = () => { filtroCat = b.dataset.cf; telaDuvidas('exercicios'); }); }
}

// catálogo: todos os exercícios do plano, com onde e quando cada um aparece
let USO = null, filtroCat = 'todos';
function usoExercicios() {
  if (USO) return USO;
  USO = {};
  const perfis = [{ nivel: 1, corria: false }, { nivel: 3, corria: true }];
  for (const m of ['casa', 'academia']) for (const pf of perfis) for (let s = 1; s <= 42; s++) for (let d = 0; d < 7; d++) {
    const t = treinoDoDia(s, d, { ...pf, modalidade: m });
    for (const b of t.blocos) for (const it of b.itens) {
      const grupo = d === 0 || d === 6 ? (b.nome === 'Aeróbico' ? 'aerobico' : 'along') : d === 2 || d === 4 ? 'core' : b.nome === 'Exercícios' ? 'forca_' + m : 'aquec';
      if (!USO[it.id]) USO[it.id] = { grupos: new Set(), dias: new Set(), de: 99, ate: 0 };
      const u = USO[it.id];
      u.grupos.add(grupo); u.dias.add(d); u.de = Math.min(u.de, s); u.ate = Math.max(u.ate, s);
    }
  }
  return USO;
}
const GRUPOS = [['forca_casa', 'Força em casa (seg, qua, sex)'], ['forca_academia', 'Força na academia (seg, qua, sex)'], ['core', 'Core, respiração e assoalho pélvico (ter, qui)'], ['aerobico', 'Aeróbicos (dom, sáb)'], ['along', 'Alongamentos (sáb)'], ['aquec', 'Aquecimento e volta à calma']];
function catalogo() {
  const u = usoExercicios(), s = idadeGest().atual, visto = new Set();
  const filtros = [['todos', 'Todos'], ['forca_casa', 'Casa'], ['forca_academia', 'Academia'], ['core', 'Core e assoalho'], ['aerobico', 'Aeróbicos'], ['along', 'Alongamento']];
  const card = id => {
    const e = EX[id], x = u[id];
    return `<article class="ex cat-ex"><div class="ex-fig" data-anim="${id}" data-sem="${s}"></div><div class="ex-txt"><h4>${esc(e.nome)}</h4>
      <p class="uso">${[...x.dias].sort().map(d => DIAS[d].slice(0, 3)).join(' · ')} · semanas ${x.de}${x.ate !== x.de ? '–' + x.ate : ''}</p>
      ${zonaChip(id, x.grupos.has('forca_casa') || x.grupos.has('forca_academia') || x.grupos.has('aerobico') ? 'forca' : 'core')}
      ${e.atencao ? `<p class="atencao"><b>Atenção:</b> ${esc(e.atencao)}</p>` : ''}
      <details><summary>Como fazer</summary><ol>${e.como.map(c => `<li>${esc(c)}</li>`).join('')}</ol>${e.cuidado ? `<p class="cuid">💡 ${esc(e.cuidado)}</p>` : ''}${e.material ? `<p class="mat">Material: ${esc(e.material)}</p>` : ''}</details></div></article>`;
  };
  let html = `<p class="sub">Todos os ${Object.keys(u).length} exercícios do plano, com a animação, o ponto de atenção e os dias e semanas em que aparecem. Toda gestante com as mesmas escolhas recebe os mesmos treinos.</p>
    <div class="seg filtros">${filtros.map(([k, t]) => `<button data-cf="${k}" class="${k === filtroCat ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  for (const [g, nome] of GRUPOS) {
    if (filtroCat !== 'todos' && filtroCat !== g) continue;
    const ids = Object.keys(EX).filter(id => u[id] && u[id].grupos.has(g) && (filtroCat !== 'todos' || !visto.has(id)));
    ids.forEach(id => visto.add(id));
    if (ids.length) html += `<h3 class="cat">${nome} <small>${ids.length}</small></h3>${ids.map(card).join('')}`;
  }
  return html + `<p class="nota"><a href="plano-completo.html" target="_blank" rel="noopener">Ver o plano completo, semana a semana, numa página só →</a></p>`;
}

function telaPerfil() {
  const p = P(), g = idadeGest(), imc = p.pesoPre && p.altura ? p.pesoPre / Math.pow(p.altura / 100, 2) : null;
  const notif = !('Notification' in window) ? 'indisponível neste navegador' : Notification.permission === 'granted' ? 'ativadas' : Notification.permission === 'denied' ? 'bloqueadas nas configurações do celular' : 'desativadas';
  moldura('perfil', `<h2>Perfil</h2>
    <section class="card"><p><b>${esc(p.nome)}</b>${p.nasc ? ` · ${Math.floor((hoje0() - deIso(p.nasc)) / (365.25 * DIA_MS))} anos` : ''}</p>
      <p>Semana ${g.atual} · data provável do parto: ${dpp().toLocaleDateString('pt-BR')}</p>
      ${imc ? `<p>IMC antes da gestação: ${imc.toFixed(1).replace('.', ',')} (${catIMC(imc).nome})</p>` : ''}
      <p>Bebê: ${p.bebe ? esc(p.bebe) : 'nome ainda não escolhido'}${p.sexo ? ` (${p.sexo === 'f' ? 'menina' : 'menino'})` : ''}</p>
      <p>Nível: ${esc(NIVEIS[p.nivel].nome)}${podeCorrer(p) ? ' · corrida liberada (já corria antes)' : ''}</p>
      <button class="btn sec" id="pe">Editar meus dados e a anamnese</button></section>
    ${CONVITE_ATIVO && lerConvite() ? `<section class="card"><h3>🔑 Seu convite de avaliação</h3><p>${esc(lerConvite().nome || '')}${lerConvite().profissao ? ' · ' + esc(lerConvite().profissao) : ''}</p><p>Acesso até <b>${new Date(lerConvite().expira).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</b> (${faltaTexto()}).</p><a class="btn" href="${linkWhats(textoParecer(lerConvite()))}" target="_blank" rel="noopener">Enviar meu parecer</a></section>` : ''}
    <section class="card rel-cta"><h3>📋 Relatório para o pré-natal</h3><p>Um resumo para levar à obstetra, à fisioterapeuta pélvica ou ao educador físico: semana, treinos feitos, minutos por semana, zonas de FC, peso e o plano da semana.</p><a class="btn" href="#relatorio">Abrir relatório</a></section>
    <section class="card" id="cfc"><h3>Frequência cardíaca</h3>
      <div class="fc-in"><label>FC de repouso (bpm)<input id="pfc" type="number" inputmode="numeric" min="40" max="120" value="${esc(p.fcRep || '')}" placeholder="Ex.: 72"></label><button class="btn sec" id="pfs">Calcular zonas</button></div>
      ${p.fcRep && precisaMedirDeNovo(p) ? '<p class="atencao"><b>Meça de novo:</b> a FC de repouso sobe ao longo da gestação (cerca de 10 a 20 batimentos). Atualize a cada 4 semanas.</p>' : ''}
      ${p.nasc ? '' : '<p class="atencao">Preencha sua data de nascimento em "Editar meus dados" para calcular as zonas.</p>'}
      <p class="nota">${COMO_MEDIR_FC}</p>
      ${quadroZonas(2)}
      <p class="nota">Cálculo pelo método de Karvonen (FC de reserva), como na Diretriz Canadense de 2019: intensidade moderada = 40 a 59% da FC de reserva; FC máxima estimada = 220 − idade. Na gestação a FC varia mais que o normal (ACOG 2020): use as zonas junto com a escala de esforço e o teste da fala; se discordarem, siga o mais leve. Se você toma remédio que altera os batimentos (por exemplo, betabloqueador), siga só o teste da fala e a orientação médica.</p></section>
    <section class="card"><h3>💌 Indique para uma amiga gestante</h3><p>Conhece alguém esperando bebê? Envie o MATHERNITY para ela.</p><button class="btn sec" id="pind">Enviar indicação</button></section>
    <section class="card"><h3>Modalidade do treino</h3><div class="opcoes">${MODALIDADES.map(m => `<button class="op ${p.modalidade === m.id ? 'on' : ''}" data-m="${m.id}"><b>${m.nome}</b><span>${m.desc}</span></button>`).join('')}</div></section>
    ${p.triagem?.length ? `<section class="card alerta"><h3>Liberação médica</h3><p>Você marcou ${p.triagem.length} condição(ões) na triagem.</p><label class="chk forte"><input type="checkbox" id="plib" ${p.liberada ? 'checked' : ''}> Meu médico ou obstetra avaliou e liberou os exercícios</label></section>` : ''}
    <section class="card"><h3>Notificações e lembretes</h3><p>Notificações: <b>${notif}</b></p>
      ${'Notification' in window && Notification.permission === 'default' ? '<button class="btn sec" id="pn">Ativar notificações</button>' : ''}
      <label class="chk"><input type="checkbox" data-av="saudacao" ${DB.avisos.saudacao ? 'checked' : ''}> Mensagem do dia ("${saudacao()}, ${esc(primeiroNome())}!…")</label>
      <label class="chk"><input type="checkbox" data-av="agua" ${DB.avisos.agua ? 'checked' : ''}> Lembrete de beber água (a cada 2 horas, das 8h às 21h)</label>
      <label class="chk"><input type="checkbox" data-av="levantar" ${DB.avisos.levantar ? 'checked' : ''}> Lembrete para levantar e se movimentar (a cada hora)</label>
      <p class="nota">Os lembretes aparecem enquanto o app está aberto ou em segundo plano. Para recebê-los melhor, instale o app na tela inicial.</p></section>
    <section class="card"><h3>Seus dados</h3><p class="nota">Tudo fica salvo só neste aparelho: nada é enviado para servidores.</p>
      <button class="btn sec" id="px">Baixar cópia dos meus dados</button> <button class="btn sec perigo" id="pa">Apagar tudo</button></section>
    <p class="nota centro">MATHERNITY ${VERSAO} · não substitui o acompanhamento pré-natal.</p>`);
  $('#pe').onclick = () => cadastro(true);
  $('#pind').onclick = async () => { const url = new URL('conheca.html', location.href.split('#')[0].split('?')[0]).href + '?origem=indicacao', txt = `Estou usando o MATHERNITY, um app de treinos para cada semana da gestação, baseado nas diretrizes científicas. Dá uma olhada: ${url}`;
    if (navigator.share) { try { await navigator.share({ title: 'MATHERNITY', text: txt }); } catch { } } else window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener'); };
  $('#pfs').onclick = () => { const v = +$('#pfc').value; if (!(v >= 40 && v <= 120)) return toast('Digite um valor entre 40 e 120 batimentos por minuto.'); p.fcRep = v; p.fcRepData = iso(hoje0()); salvar(); toast('Zonas de frequência cardíaca atualizadas em todos os exercícios.'); telaPerfil(); $('#cfc').scrollIntoView(); };
  $$('[data-m]').forEach(b => b.onclick = () => { p.modalidade = b.dataset.m; salvar(); toast('Modalidade alterada. Os treinos já foram atualizados.'); telaPerfil(); });
  $('#plib') && ($('#plib').onchange = e => { p.liberada = e.target.checked; salvar(); toast(p.liberada ? 'Plano liberado.' : 'Plano bloqueado até a liberação.'); });
  $('#pn') && ($('#pn').onclick = async () => { await pedirNotificacao(); telaPerfil(); });
  $$('[data-av]').forEach(i => i.onchange = () => { DB.avisos[i.dataset.av] = i.checked; salvar(); });
  $('#px').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ ...DB, versao: VERSAO }, null, 2)], { type: 'application/json' })); a.download = 'mathernity-meus-dados.json'; a.click(); };
  $('#pa').onclick = async () => { if (!confirm('Apagar todos os dados e fotos deste aparelho? Isso não pode ser desfeito.')) return; localStorage.removeItem(CHAVE); try { indexedDB.deleteDatabase('gestar'); } catch { } location.hash = ''; location.reload(); };
}

// ---------- lembretes ----------
function saudarNotificacao() {
  if (DEMO) return;
  const d = iso(hoje0());
  if (!DB.avisos.saudacao || DB.ult.saudacao === d) return;
  DB.ult.saudacao = d; salvar();
  notificar('MATHERNITY', mensagemDia(), 'saudacao');
}
function verificarLembretes() {
  if (DEMO || !P() || bloqueado()) return;
  const h = new Date().getHours(), agora = Date.now(); if (h < 8 || h >= 21) return;
  for (const [k, intervalo] of [['agua', 2 * 36e5], ['levantar', 36e5]]) {
    if (!DB.avisos[k]) continue;
    const ult = DB.ult[k] || 0; if (agora - ult < intervalo) continue;
    if (!ult) { DB.ult[k] = agora; salvar(); continue; } // primeiro aviso só depois de um intervalo
    DB.ult[k] = agora; salvar();
    const [t, c] = AVISOS[k];
    if (document.visibilityState === 'visible') toast(`${t} — ${c}`); else notificar(t, c, k);
  }
}

// ---------- relatório para o pré-natal (obstetra, fisioterapeuta pélvica, educador físico) ----------
function telaRelatorio() {
  const p = P(), g = idadeGest(), s = g.atual, c = calcularZonas(p);
  const imc = p.pesoPre && p.altura ? p.pesoPre / Math.pow(p.altura / 100, 2) : null, cat = imc ? catIMC(imc) : null;
  const idade = p.nasc ? Math.floor((hoje0() - deIso(p.nasc)) / (365.25 * DIA_MS)) : null;
  // adesão: últimas 4 semanas (ou desde a semana 1)
  const ini = Math.max(1, s - 3), sems = [];
  for (let k = s; k >= ini; k--) {
    const plano = semanaToda(k, p), feitos = plano.map((t, d) => !!DB.feitos[`${k}-${d}`]);
    const min = plano.reduce((a, t, d) => a + (feitos[d] ? t.minutos || 0 : 0), 0);
    sems.push({ k, plano, feitos, min });
  }
  const totalFeitos = Object.keys(DB.feitos).length;
  const pesos = Object.keys(DB.pesos).map(Number).sort((a, b) => a - b);
  const linhaPeso = k => { const kgk = DB.pesos[k], gn = p.pesoPre ? kgk - p.pesoPre : null, fx = cat ? faixaGanho(cat, k) : null;
    const st = gn == null || !fx ? '' : gn < fx[0] - 0.3 ? 'abaixo' : gn > fx[1] + 0.3 ? 'acima' : 'dentro';
    return `<tr><td>${k}</td><td>${kg(kgk)}</td><td>${gn == null ? '—' : (gn >= 0 ? '+' : '') + kg(gn)}</td><td>${fx ? kg(fx[0]) + ' a ' + kg(fx[1]) : '1º tri: pequeno'}</td><td class="st-${st}">${st || '—'}</td></tr>`; };
  limparAnims(); window.scrollTo(0, 0);
  app.innerHTML = `<div class="rel">
    <div class="rel-ac no-print"><button class="btn sec" id="rv">‹ Voltar</button><button class="btn" id="ri">Imprimir ou salvar PDF</button><button class="btn sec" id="rc">Enviar resumo</button></div>
    <header class="rel-top">${logo()}<div><b>Relatório para o pré-natal</b><span>Gerado em ${hoje0().toLocaleDateString('pt-BR')}</span></div></header>
    <section><h3>Gestante</h3><table class="rel-t">
      <tr><th>Nome</th><td>${esc(p.nome)}${idade ? ` · ${idade} anos` : ''}</td></tr>
      <tr><th>Idade gestacional</th><td>${g.sem} semanas e ${g.d} dia(s) · ${trimestre(s)}º trimestre · DPP ${dpp().toLocaleDateString('pt-BR')}</td></tr>
      ${imc ? `<tr><th>IMC pré-gestacional</th><td>${imc.toFixed(1).replace('.', ',')} (${cat.nome}) · ganho total recomendado ${kg(cat.total[0])} a ${kg(cat.total[1])} kg</td></tr>` : ''}
      <tr><th>Atividade antes da gestação</th><td>${esc(NIVEIS[p.nivel].nome)}${podeCorrer(p) ? ' · corria regularmente' : ''}</td></tr>
      <tr><th>Modalidade do plano</th><td>${esc(MODALIDADES.find(m => m.id === p.modalidade).nome)}</td></tr>
      <tr><th>Triagem (GAQ-P/ACOG)</th><td>${p.triagem?.length ? `${p.triagem.length} condição(ões) marcada(s): ${p.triagem.map(i => esc(TRIAGEM[i] || i)).join('; ')}. Liberação médica: ${p.liberada ? 'sim' : 'aguardando'}` : 'nenhuma condição marcada'}</td></tr>
    </table></section>
    <section><h3>Intensidade (zonas de frequência cardíaca)</h3>${c ? `<p>FC de repouso ${c.rep} bpm (medida em ${p.fcRepData ? deIso(p.fcRepData).toLocaleDateString('pt-BR') : '—'}) · FC máx. estimada ${c.fcMax} bpm · método de Karvonen (diretriz canadense 2019).</p>
      <table class="rel-t"><tr><th>Zona</th><th>FC</th><th>Esforço (Borg)</th><th>Uso no plano</th></tr>${c.zonas.map(z => `<tr><td>${z.nome}</td><td>${z.id === 1 ? 'até ' + z.max : z.min + '–' + z.max} bpm</td><td>${z.borg}</td><td>${esc(z.uso)}</td></tr>`).join('')}</table>` : '<p>FC de repouso não informada: intensidade guiada pela escala de esforço (12 a 14 de 20) e pelo teste da fala.</p>'}</section>
    <section><h3>Treinos das últimas semanas</h3><p>Meta das diretrizes: pelo menos 150 minutos por semana de atividade moderada. Total de treinos concluídos no app: ${totalFeitos}.</p>
      <table class="rel-t rel-sem"><tr><th>Semana</th>${DIAS.map(d => `<th>${d.slice(0, 3)}</th>`).join('')}<th>Minutos</th></tr>
      ${sems.map(x => `<tr><td>${x.k}</td>${x.plano.map((t, d) => `<td title="${esc(t.titulo)}">${x.feitos[d] ? '✔' : '·'}</td>`).join('')}<td>${x.min}</td></tr>`).join('')}</table>
      <p class="rel-leg">✔ concluído · ponto = não marcado como feito.</p></section>
    <section><h3>Plano desta semana (${s})</h3><ul class="rel-l">${semanaToda(s, p).map(t => `<li><b>${DIAS[t.dia]}:</b> ${esc(t.titulo)}${t.minutos ? ` (cerca de ${t.minutos} min)` : ''} — ${esc(t.blocos.flatMap(b => b.itens).filter(i => !/^(marcha|mob_ombros)$/.test(i.id)).map(i => EX[i.id].nome).join(', '))}</li>`).join('')}</ul></section>
    <section><h3>Peso</h3>${pesos.length ? `<table class="rel-t"><tr><th>Semana</th><th>Peso (kg)</th><th>Ganho</th><th>Esperado até a semana</th><th>Situação</th></tr>${pesos.map(linhaPeso).join('')}</table>` : '<p>Nenhum peso anotado.</p>'}</section>
    <section class="rel-obs"><h3>Observações do profissional</h3><div></div><div></div><div></div></section>
    <p class="rel-rod">MATHERNITY: plano fechado de exercícios para gestantes saudáveis, baseado em ACOG 2020, OMS 2020, diretriz canadense 2019 e Guia de Atividade Física para a População Brasileira 2021. Não substitui a avaliação do pré-natal. Dados informados pela própria gestante.</p>
  </div>`;
  $('#rv').onclick = () => { location.hash = '#perfil'; rota(); };
  $('#ri').onclick = () => window.print();
  $('#rc').onclick = async () => {
    const ult = sems[0], txt = `Relatório MATHERNITY de ${p.nome}\nSemana ${s} (${trimestre(s)}º tri), DPP ${dpp().toLocaleDateString('pt-BR')}\nTreinos nesta semana: ${ult.feitos.filter(Boolean).length} de 7 (${ult.min} min)\n${c ? `Zona moderada: ${c.zonas[1].min}–${c.zonas[1].max} bpm (FC repouso ${c.rep})\n` : ''}${pesos.length ? `Último peso: semana ${pesos[pesos.length - 1]}, ${kg(DB.pesos[pesos[pesos.length - 1]])} kg\n` : ''}Para o relatório completo, peça que eu envie o PDF.`;
    if (navigator.share) { try { await navigator.share({ title: 'Relatório MATHERNITY', text: txt }); } catch { } }
    else window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
  };
}

// ---------- convite (fase de avaliação) ----------
function faixaConvite() {
  const c = lerConvite(); if (!c) return '';
  return `<div class="faixa-conv"><span>🔑 Convite de avaliação · <b>${faltaTexto(c)}</b></span><a href="${linkWhats(textoParecer(c))}" target="_blank" rel="noopener">Enviar parecer</a></div>`;
}
function telaConvite(msg = '', cod = '') {
  limparAnims(); window.scrollTo(0, 0);
  app.innerHTML = `<main class="cont convite-tela"><div class="boas"><div class="boas-fig"><div class="ret" data-anim="retrato" data-sem="24"></div></div><h1>${logo('grande')}</h1>
    <p class="lema">Acesso por convite</p>
    <div class="card info"><p>O MATHERNITY está em fase de avaliação com <b>obstetras e fisioterapeutas pélvicas</b>. Cada convite libera o app por alguns dias, contados a partir do primeiro acesso.</p></div>
    <form class="card" id="fc"><label>Código do convite<input id="cc" value="${esc(cod)}" placeholder="MAT-XXXXX-XXXXX" autocapitalize="characters" autocomplete="off" spellcheck="false"></label>
      <p class="msg-err" id="cm" role="status">${esc(msg)}</p><button class="btn bloco" id="cb">Entrar</button></form>
    <a class="lnk" href="${linkWhats('Olá, Matheus! Sou profissional de saúde e gostaria de um convite para avaliar o MATHERNITY. Minha profissão: ')}" target="_blank" rel="noopener">Sou profissional de saúde e quero um convite →</a>
    <p class="nota"><a href="conheca.html">Conheça o MATHERNITY</a></p></div></main>`;
  animarVisiveis();
  $('#fc').onsubmit = async e => {
    e.preventDefault();
    const v = $('#cc').value.trim(); if (v.length < 8) { $('#cm').textContent = 'Digite o código completo, como está no convite.'; return; }
    $('#cb').disabled = true; $('#cm').textContent = 'Conferindo…';
    const r = await conferir(v);
    $('#cb').disabled = false;
    if (r.erro) { $('#cm').textContent = 'Sem internet no momento. Confira a conexão e tente de novo.'; return; }
    if (r.ok) { toast(`Bem-vinda${r.nome ? ', ' + nomeCurto(r.nome) : ''}! Seu acesso vale até ${new Date(r.expira_em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}.`); return rota(); }
    if (r.motivo === 'expirado') return telaFimConvite();
    $('#cm').textContent = 'Código não encontrado ou desativado. Confira as letras e os números.';
  };
}
function telaFimConvite() {
  limparAnims(); window.scrollTo(0, 0);
  const c = lerConvite() || {};
  app.innerHTML = `<main class="cont convite-tela"><div class="boas"><div class="boas-fig"><div class="ret" data-anim="retrato" data-sem="30"></div></div><h1>${logo('grande')}</h1>
    <p class="lema">Seu período de avaliação terminou</p>
    <div class="card info"><p>Obrigado por avaliar o MATHERNITY${c.nome ? `, ${esc(nomeCurto(c.nome))}` : ''}! A sua opinião sobre a segurança e a utilidade do plano é o que mais importa nesta fase.</p></div>
    <a class="btn bloco" href="${linkWhats(textoParecer(c))}" target="_blank" rel="noopener">Enviar meu parecer</a>
    <a class="btn sec bloco" href="${linkWhats(`Olá, Matheus! Meu convite do MATHERNITY (${c.codigo || ''}) terminou e eu gostaria de mais alguns dias para avaliar.`)}" target="_blank" rel="noopener">Pedir mais alguns dias</a>
    <button class="lnk" id="ou">Tenho outro código</button></div></main>`;
  animarVisiveis();
  $('#ou').onclick = () => telaConvite();
}
// se o convite acabou com o app aberto, mostra a tela de fim
setInterval(() => { if (CONVITE_ATIVO && situacao() !== 'valido' && !$('.convite-tela')) rota(); else if ($('.faixa-conv b')) $('.faixa-conv b').textContent = faltaTexto(); }, 30e3);

async function iniciar() {
  if (!CONVITE_ATIVO) return rota();
  const q = new URLSearchParams(location.search), cod = q.get('convite');
  if (cod) {
    q.delete('convite');
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    app.innerHTML = '<main class="cont"><p class="centro">Conferindo o convite…</p></main>';
    const r = await conferir(cod);
    if (r.erro) return situacao() === 'valido' ? rota() : telaConvite('Sem internet no momento. Confira a conexão e tente de novo.', cod);
    if (!r.ok) return r.motivo === 'expirado' ? telaFimConvite() : telaConvite('Código não encontrado ou desativado.', cod);
    return rota();
  }
  const st = situacao(), c = lerConvite();
  if (st === 'valido') { rota(); conferir(c.codigo).then(r => { if (!r.erro && !r.ok) rota(); }); return; }
  if (st === 'expirado') { const r = await conferir(c.codigo); if (r.ok) return rota(); return r.erro || r.motivo === 'expirado' ? telaFimConvite() : telaConvite('Este convite foi desativado.'); }
  telaConvite();
}

// ---------- rotas ----------
function rota() {
  document.querySelectorAll('.mdl').forEach(m => m.remove());
  if (CONVITE_ATIVO && situacao() !== 'valido') return situacao() === 'expirado' ? telaFimConvite() : telaConvite();
  if (!P()) return cadastro();
  const h = (location.hash || '#hoje').slice(1);
  ({ hoje: telaHoje, semana: () => telaSemana(), diario: telaDiario, duvidas: () => telaDuvidas(), perfil: telaPerfil, relatorio: telaRelatorio }[h] || telaHoje)();
}
addEventListener('hashchange', rota);
iniciar();
setInterval(verificarLembretes, 60e3);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
