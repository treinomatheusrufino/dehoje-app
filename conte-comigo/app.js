import { createClient } from '../lib/supabase.js';

const SUPABASE_URL = 'https://ztwremigvgmacxsaehjx.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp0d3JlbWlndmdtYWN4c2FlaGp4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4MDU3NDcsImV4cCI6MjExMTM4MTc0N30.ORjb8GDav4eCQmRfIZOxEv_HE8L3fTBNJzp19ebH9LQ';
const VAPID_PUBLIC = 'BHSoV_s5oq9HMkHYnoTMznAWY7xHNZw-CCPx_xBIdSRmh2_Xwx_5GuWtSEw5cjCLuUJofS0-TPLn9VTgGomv4B4';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'conte-comigo-auth' } });
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const parseBRL = (s) => {
  s = String(s || '').replace(/[R$\s]/g, '');
  if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const n = Number(s);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
};
const fmtIn = (n) => n == null ? '' : Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const hojeISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const PAGTOS = ['Crédito', 'Débito', 'Pix', 'Dinheiro', 'Boleto'];
const CORES_CARTAO = ['#ec0000', '#cc092f', '#ec7000', '#820ad1', '#ff7a00', '#1a1a1a', '#0070af', '#0038a8', '#2a4fb8', '#e8559a', '#0f8a6a', '#6b7280'];
const COR_BANCO = { santander: '#ec0000', bradesco: '#cc092f', 'itaú': '#ec7000', itau: '#ec7000', 'azul itaú': '#0038a8', nubank: '#820ad1', inter: '#ff7a00', xp: '#1a1a1a', c6: '#1a1a1a', 'c6 bank': '#1a1a1a', caixa: '#0070af', 'banco do brasil': '#0038a8', sicredi: '#0f8a6a', 'mercado pago': '#00a1e4', picpay: '#11c76f' };
const EMOJIS = ['🛒', '🏠', '🧾', '🍽️', '🚗', '⛽', '💊', '🧸', '🎉', '🛍️', '📚', '✈️', '📦', '🐶', '💡', '📱', '🍷', '☕', '🏋️', '💇', '🎁', '👕', '🔧', '💳', '🏥', '🎬', '🍕', '🚌', '💰', '❤️', '👶', '🌱'];
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

const st = {
  user: null, me: null, house: null, members: [], cats: [], incomes: [], tx: [], entradas: [], cards: [], cardTx: [],
  aPagar: [], aReceber: [], recs: [], goals: [], moves: [], prev: [],
  month: hojeISO().slice(0, 7), view: 'inicio', filter: { q: '', who: null, cat: null },
};

/* ---------- utilidades ---------- */
let toastT;
function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms);
}
function monthRange(m) {
  const [y, mo] = m.split('-').map(Number);
  const ini = `${m}-01`;
  const f = new Date(Date.UTC(y, mo, 1)).toISOString().slice(0, 10);
  return [ini, f];
}
function monthLabel(m) { const [y, mo] = m.split('-').map(Number); return `${MESES[mo - 1]} ${y}`; }
function shiftMonth(m, d) { const [y, mo] = m.split('-').map(Number); const x = new Date(Date.UTC(y, mo - 1 + d, 1)); return x.toISOString().slice(0, 7); }
const pad2 = (n) => String(n).padStart(2, '0');
const dim = (y, m0) => new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate();
const isoD = (y, m0, d) => { const x = new Date(Date.UTC(y, m0, 1)); const yy = x.getUTCFullYear(), mm = x.getUTCMonth(); return `${yy}-${pad2(mm + 1)}-${pad2(Math.min(d, dim(yy, mm)))}`; };
const addMonths = (iso, k) => { const [y, m, d] = iso.split('-').map(Number); return isoD(y, m - 1 + k, d); };
const ddmm = (iso) => iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : '';
const isCredit = (c) => c && c.kind !== 'debito' && c.closing_day && c.due_day;
// vencimento da fatura em que cai uma compra feita em `data`
function vencimentoDe(data, c) {
  const [y, m, d] = data.split('-').map(Number);
  const mf = d < Math.min(c.closing_day, dim(y, m - 1)) ? m - 1 : m;
  return isoD(y, c.due_day > c.closing_day ? mf : mf + 1, c.due_day);
}
function fechamentoDe(venc, c) { const [y, m] = venc.split('-').map(Number); return isoD(y, c.due_day > c.closing_day ? m - 1 : m - 2, c.closing_day); }
const contaNaFatura = (t) => t.payment !== 'Débito';
function faturas(c) {
  // agrupa os lançamentos do cartão por vencimento
  const map = new Map();
  for (const t of st.cardTx) if (t.card_id === c.id && contaNaFatura(t)) { const v = vencimentoDe(t.spent_on, c); if (!map.has(v)) map.set(v, []); map.get(v).push(t); }
  return map;
}
function resumoCartao(c) {
  const hoje = hojeISO();
  const aberta = vencimentoDe(hoje, c);
  const fechada = addMonths(aberta, -1) >= hoje ? addMonths(aberta, -1) : null;
  const F = faturas(c);
  const soma = (v) => (F.get(v) || []).reduce((a, t) => a + Number(t.amount), 0);
  let futuras = 0;
  for (const [v, ts] of F) if (v > aberta) futuras += ts.reduce((a, t) => a + Number(t.amount), 0);
  return { aberta, fechada, totAberta: soma(aberta), totFechada: fechada ? soma(fechada) : 0, futuras, fechaEm: fechamentoDe(aberta, c) };
}
const cardById = (id) => st.cards.find((c) => c.id === id);
const memberById = (id) => st.members.find((m) => m.user_id === id);
const catById = (id) => st.cats.find((c) => c.id === id);
const first = (n) => String(n || '').split(' ')[0];
const avatar = (m, size = 36) => `<div class="av" style="background:${esc(m?.color || '#999')};width:${size}px;height:${size}px;font-size:${size * .42}px">${esc(first(m?.name)[0] || '?')}</div>`;

function incomeFor(uid, m) {
  const own = st.incomes.filter((i) => i.user_id === uid);
  const exact = own.find((i) => i.month.slice(0, 7) === m);
  if (exact) return { amount: Number(exact.amount), herdado: false };
  const prev = own.filter((i) => i.month.slice(0, 7) < m).sort((a, b) => b.month.localeCompare(a.month))[0];
  return prev ? { amount: Number(prev.amount), herdado: true, de: prev.month.slice(0, 7) } : { amount: 0, herdado: false, vazio: true };
}

/* ---------- autenticação ---------- */
let authMode = 'entrar', joinMode = 'nova';
function setAuthMode(m) {
  authMode = m;
  $$('#authSeg button').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
  $('#fCriar').classList.toggle('hide', m !== 'criar');
  $('#aBtn').textContent = m === 'criar' ? 'Criar conta' : 'Entrar';
  $('#aSenha').autocomplete = m === 'criar' ? 'new-password' : 'current-password';
  $('#aErr').textContent = '';
}
function setJoin(j) {
  joinMode = j;
  $$('#joinSeg button').forEach((b) => b.classList.toggle('on', b.dataset.j === j));
  $('#fCodigo').classList.toggle('hide', j !== 'codigo');
}
$$('#authSeg button').forEach((b) => b.onclick = () => setAuthMode(b.dataset.m));
$$('#joinSeg button').forEach((b) => b.onclick = () => setJoin(b.dataset.j));
const conviteURL = new URLSearchParams(location.search).get('convite');
if (conviteURL) { setAuthMode('criar'); setJoin('codigo'); $('#aCodigo').value = conviteURL.toUpperCase(); }

$('#authForm').onsubmit = async (e) => {
  e.preventDefault();
  const email = $('#aEmail').value.trim(), senha = $('#aSenha').value;
  const btn = $('#aBtn'); const err = $('#aErr'); err.textContent = '';
  btn.disabled = true; const txt = btn.textContent; btn.innerHTML = '<span class="spin"></span>';
  try {
    if (authMode === 'criar') {
      const body = { acao: joinMode === 'codigo' ? 'entrar' : 'criar', email, senha, nome: $('#aNome').value.trim(), codigo: $('#aCodigo').value };
      const { data, error } = await sb.functions.invoke('conta', { body });
      if (error) throw new Error('Sem conexão com o servidor. Tente de novo.');
      if (data?.error) throw new Error(data.error);
    }
    const { error } = await sb.auth.signInWithPassword({ email, password: senha });
    if (error) throw new Error(/invalid/i.test(error.message) ? 'E-mail ou senha incorretos.' : error.message);
    if (conviteURL) history.replaceState(null, '', location.pathname);
  } catch (ex) {
    err.textContent = ex.message;
  } finally { btn.disabled = false; btn.textContent = txt; }
};

/* ---------- carregar dados ---------- */
async function loadBase() {
  const uid = st.user.id;
  const [{ data: me }, { data: members }, { data: cats }, { data: incomes }, { data: cards }, { data: recs }, { data: goals }, { data: moves }] = await Promise.all([
    sb.from('members').select('*').eq('user_id', uid).maybeSingle(),
    sb.from('members').select('*').order('created_at'),
    sb.from('categories').select('*').eq('archived', false).order('sort').order('name'),
    sb.from('incomes').select('*'),
    sb.from('cards').select('*').eq('archived', false).order('created_at'),
    sb.from('recurring').select('*').order('day'),
    sb.from('goals').select('*').eq('archived', false).order('created_at'),
    sb.from('goal_moves').select('*').order('moved_on', { ascending: false }).order('created_at', { ascending: false }),
  ]);
  if (!me) { toast('Sua conta não está ligada a nenhuma casa.'); await sb.auth.signOut(); return false; }
  st.me = me; st.members = members || []; st.cats = cats || []; st.incomes = incomes || []; st.cards = cards || [];
  st.recs = recs || []; st.goals = goals || []; st.moves = moves || [];
  const { data: house } = await sb.from('households').select('*').eq('id', me.household_id).maybeSingle();
  st.house = house;
  return true;
}
const gerados = new Set();
async function geraMes(m) {
  // cria os lançamentos que repetem todo mês (o banco não deixa duplicar)
  if (!st.recs.some((r) => r.active) || m > shiftMonth(hojeISO().slice(0, 7), 1) || gerados.has(m)) return;
  gerados.add(m);
  const { data } = await sb.rpc('gerar_recorrentes', { p_month: m + '-01' });
  if (!data) return;
}
async function loadTx() {
  const [ini, fim] = monthRange(st.month);
  const [pi, pf] = monthRange(shiftMonth(st.month, -1));
  await Promise.all([geraMes(st.month), geraMes(hojeISO().slice(0, 7))]);
  const [{ data, error }, { data: prev }] = await Promise.all([
    sb.from('expenses').select('*').gte('spent_on', ini).lt('spent_on', fim).order('spent_on', { ascending: false }).order('created_at', { ascending: false }),
    sb.from('expenses').select('amount,category_id,source,pending').gte('spent_on', pi).lt('spent_on', pf).eq('pending', false),
  ]);
  if (error) { toast('Não consegui carregar os gastos.'); return; }
  const all = data || [];
  st.tx = all.filter((t) => t.source !== 'entrada' && !t.pending);
  st.entradas = all.filter((t) => t.source === 'entrada' && !t.pending);
  st.aPagar = all.filter((t) => t.source !== 'entrada' && t.pending).sort((a, b) => a.spent_on.localeCompare(b.spent_on));
  st.aReceber = all.filter((t) => t.source === 'entrada' && t.pending).sort((a, b) => a.spent_on.localeCompare(b.spent_on));
  st.prev = prev || [];
}
async function loadCardTx() {
  const ini = addMonths(hojeISO(), -4), fim = addMonths(hojeISO(), 30);
  const { data } = await sb.from('expenses').select('*').not('card_id', 'is', null).gte('spent_on', ini).lte('spent_on', fim).order('spent_on', { ascending: false });
  st.cardTx = (data || []).filter((t) => !(t.pending && t.payment !== 'Crédito'));
}
async function reloadAll() { if (await loadBase()) { await Promise.all([loadTx(), loadCardTx()]); render(); } }
let reloadT;
const reloadSoon = () => { clearTimeout(reloadT); reloadT = setTimeout(reloadAll, 250); };

/* ---------- tempo real ---------- */
let channel;
function subscribe() {
  if (channel) sb.removeChannel(channel);
  const hid = st.me.household_id;
  channel = sb.channel('casa-' + hid)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'expenses', filter: `household_id=eq.${hid}` }, (p) => {
      if (p.eventType === 'INSERT' && p.new.pending) { /* gerado sozinho (a pagar / a receber): sem aviso */ }
      else if (p.eventType === 'UPDATE' && p.old?.pending === true && p.new.pending === false && p.new.created_by !== st.user.id) { /* marcado como pago/recebido */ }
      else if (p.eventType === 'INSERT' && p.new.source === 'entrada' && p.new.created_by !== st.user.id) toast(`${first(memberById(p.new.created_by)?.name) || 'Alguém'} lançou uma entrada de ${brl(p.new.amount)} 💰`, 3500);
      else if (p.eventType === 'INSERT' && p.new.created_by && p.new.created_by !== st.user.id && (!p.new.installment_no || p.new.installment_no === 1) && p.new.source !== 'fatura') {
        const m = memberById(p.new.created_by); const c = catById(p.new.category_id);
        toast(`${first(m?.name) || 'Alguém'} lançou ${brl(p.new.amount)}${c ? ' · ' + c.emoji + ' ' + c.name : ''}`, 3500);
      }
      reloadSoon();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'incomes', filter: `household_id=eq.${hid}` }, reloadSoon)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'categories', filter: `household_id=eq.${hid}` }, reloadSoon)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'members', filter: `household_id=eq.${hid}` }, reloadSoon)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: `household_id=eq.${hid}` }, reloadSoon)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'recurring', filter: `household_id=eq.${hid}` }, reloadSoon)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'goals', filter: `household_id=eq.${hid}` }, reloadSoon)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'goal_moves', filter: `household_id=eq.${hid}` }, (p) => {
      if (p.eventType === 'INSERT' && p.new.user_id !== st.user.id && Number(p.new.amount) > 0) {
        const g = st.goals.find((x) => x.id === p.new.goal_id);
        toast(`${first(memberById(p.new.user_id)?.name) || 'Alguém'} guardou ${brl(p.new.amount)}${g ? ' em ' + g.emoji + ' ' + g.name : ''}`, 3500);
      }
      reloadSoon();
    })
    .subscribe();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && st.me) reloadAll(); });

/* ---------- navegação ---------- */
function go(v) {
  st.view = v;
  $$('section[id^="v-"]').forEach((s) => s.classList.toggle('hide', s.id !== 'v-' + v));
  $$('.tabs button[data-go]').forEach((b) => b.classList.toggle('on', b.dataset.go === v));
  $('#monthSw').classList.toggle('hide', v === 'cartoes');
  window.scrollTo(0, 0);
  render();
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-go]');
  if (a) { e.preventDefault(); go(a.dataset.go); }
});
$$('#monthSw button').forEach((b) => b.onclick = async () => {
  st.month = shiftMonth(st.month, Number(b.dataset.d));
  renderMonth(); await loadTx(); render();
});
function renderMonth() { $('#monthLbl').textContent = monthLabel(st.month); }

/* ---------- cálculos ---------- */
function calc() {
  const porCat = new Map(), porPessoa = new Map();
  let total = 0;
  for (const t of st.tx) {
    const v = Number(t.amount); total += v;
    porCat.set(t.category_id, (porCat.get(t.category_id) || 0) + v);
    porPessoa.set(t.user_id, (porPessoa.get(t.user_id) || 0) + v);
  }
  const entPessoa = new Map(); let entradas = 0;
  for (const e of st.entradas) { const v = Number(e.amount); entradas += v; entPessoa.set(e.user_id, (entPessoa.get(e.user_id) || 0) + v); }
  const rendas = st.members.map((m) => ({ m, ...incomeFor(m.user_id, st.month), extra: entPessoa.get(m.user_id) || 0 }));
  const renda = rendas.reduce((a, r) => a + r.amount, 0) + entradas;
  const soma = (l) => l.reduce((a, t) => a + Number(t.amount), 0);
  const aPagar = soma(st.aPagar), aReceber = soma(st.aReceber);
  const guardado = st.moves.filter((m) => m.moved_on.slice(0, 7) === st.month).reduce((a, m) => a + Number(m.amount), 0);
  return { total, porCat, porPessoa, rendas, renda, entradas, aPagar, aReceber, guardado };
}
const guardadoMeta = (gid) => st.moves.filter((m) => m.goal_id === gid).reduce((a, m) => a + Number(m.amount), 0);
const recById = (id) => st.recs.find((r) => r.id === id);

/* ---------- desenho ---------- */
function txRow(t) {
  const c = catById(t.category_id); const m = memberById(t.user_id);
  const k = cardById(t.card_id);
  const sub = [c ? c.name : 'Sem categoria', first(m?.name), k ? '💳 ' + k.name : t.payment, t.installment_total > 1 ? `${t.installment_no}/${t.installment_total}` : '', t.recurring_id ? '🔁' : '', t.pending ? 'a pagar' : ''].filter(Boolean).join(' · ');
  return `<button class="tx" data-tx="${t.id}"><div class="emoji">${c ? esc(c.emoji) : '🏷️'}</div><div class="mid"><b>${esc(t.description || c?.name || 'Gasto')}</b><span>${esc(sub)}</span></div><div class="val num">${brl(t.amount)}</div></button>`;
}
function budgetRow(c, gasto, compact = false) {
  const b = Number(c.budget || 0);
  const pct = b ? gasto / b * 100 : 0;
  const cls = pct >= 100 ? 'bad' : pct >= 80 ? 'warn' : '';
  const right = b ? `<span class="num">${brl(gasto)} <span class="muted">/ ${brl(b)}</span></span>` : `<span class="num">${brl(gasto)}</span>`;
  const sub = b ? (pct >= 100 ? `<div class="sub" style="color:var(--bad)">${brl(gasto - b)} acima do orçamento</div>` : `<div class="sub">Restam ${brl(b - gasto)} · ${Math.round(pct)}%</div>`) : (compact ? '' : '<div class="sub">sem orçamento definido</div>');
  return `<div class="cat-row" ${compact ? '' : `data-cat="${c.id}" style="cursor:pointer"`}><div class="emoji">${esc(c.emoji)}</div><div class="mid"><div class="t"><span>${esc(c.name)}</span>${right}</div>${b ? `<div class="bar"><i class="${cls}" style="width:${Math.min(100, pct)}%"></i></div>` : ''}${sub}</div></div>`;
}

function render() {
  if (!st.me) return;
  renderMonth();
  $('#topTitle').textContent = st.house?.name || 'Conte Comigo';
  const C = calc();
  if (st.view === 'inicio') renderInicio(C);
  if (st.view === 'lancamentos') renderLanc();
  if (st.view === 'orcamento') renderOrc(C);
  if (st.view === 'ajustes') renderAjustes();
  if (st.view === 'cartoes') renderCartoes();
}

function renderInicio(C) {
  const sobra = C.renda - C.total;
  $('#hSobra').textContent = brl(sobra);
  $('#hSobra').style.color = sobra < 0 ? '#ffb3d4' : '';
  $('#hRenda').textContent = brl(C.renda);
  $('#hGasto').textContent = brl(C.total);
  const pct = C.renda ? C.total / C.renda * 100 : 0;
  $('#hBar').style.width = Math.min(100, pct) + '%';
  $('#hPct').textContent = C.renda ? `${Math.round(pct)}% do que entrou já foi gasto` : 'Cadastre a renda em Ajustes ou lance uma entrada para ver a sobra.';
  const temPrev = C.aPagar || C.aReceber || C.guardado;
  $('#hPrev').classList.toggle('hide', !temPrev);
  if (temPrev) {
    const prevista = sobra + C.aReceber - C.aPagar - C.guardado;
    const partes = [C.aReceber ? `<span>+ ${brl(C.aReceber)} a receber</span>` : '', C.aPagar ? `<span>− ${brl(C.aPagar)} a pagar</span>` : '', C.guardado ? `<span>${C.guardado > 0 ? '−' : '+'} ${brl(Math.abs(C.guardado))} ${C.guardado > 0 ? 'guardado em metas' : 'tirado das metas'}</span>` : ''].filter(Boolean).join('<br>');
    $('#hPrev').innerHTML = `Fim do mês: <b class="num" style="${prevista < 0 ? 'color:#ffb3d4' : ''}">${brl(prevista)}</b> livres<br><span style="opacity:.85">${partes}</span>`;
  }
  const pend = [...st.aReceber.map((t) => ({ t, inc: true })), ...st.aPagar.map((t) => ({ t, inc: false }))].sort((a, b) => a.t.spent_on.localeCompare(b.t.spent_on));
  $('#pendCard').classList.toggle('hide', !pend.length);
  $('#pendTot').textContent = pend.length ? `${pend.length} pendente${pend.length > 1 ? 's' : ''}` : '';
  $('#homePend').innerHTML = pend.map(({ t, inc }) => pendRow(t, inc)).join('');
  $('#homeGoals').innerHTML = st.goals.length ? st.goals.map(goalRow).join('')
    : `<div class="empty" style="padding:10px"><span class="muted small">Juntem dinheiro para um objetivo: viagem, reserva, carro… <a href="#" data-goalnew class="link">Criar meta</a></span></div>`;

  $('#peopleList').innerHTML = C.rendas.map((r) => {
    const g = C.porPessoa.get(r.m.user_id) || 0;
    return `<div class="person">${avatar(r.m)}<div class="info"><b>${esc(first(r.m.name))}${r.m.user_id === st.user.id ? ' <span class="muted small">(você)</span>' : ''}</b><span class="muted small">Renda ${r.vazio ? '<a href="#" data-go="ajustes" class="link">cadastrar</a>' : brl(r.amount)}${r.extra ? ` <span class="inc">+ ${brl(r.extra)}</span>` : ''}</span></div><div class="vals"><b class="num">${brl(g)}</b><div class="muted small">gastou</div></div></div>`;
  }).join('') + (st.members.length < 2 ? `<p class="muted small" style="margin:4px 0 0">Convide a outra pessoa em <a href="#" data-go="ajustes" class="link">Ajustes</a>.</p>` : '');

  const credito = st.cards.filter(isCredit);
  $('#homeCards').innerHTML = credito.length ? credito.map((c) => {
    const r = resumoCartao(c);
    const linha = r.fechada && r.totFechada > 0 ? `Fechada ${brl(r.totFechada)} · vence ${ddmm(r.fechada)}` : `Vence ${ddmm(r.aberta)} · fecha ${ddmm(r.fechaEm)}`;
    return `<button class="mini" data-inv="${c.id}"><div class="sw" style="background:${esc(c.color)}"></div><div class="mid"><b>${esc(c.name)}</b><span>${linha}</span></div><div class="val"><b class="num">${brl(r.totAberta)}</b>${r.futuras ? 'futuras ' + brl(r.futuras) : 'fatura atual'}</div></button>`;
  }).join('') : `<div class="empty" style="padding:10px"><span class="muted small">Cadastre seus cartões para ver as faturas. <a href="#" id="homeAddCard" class="link">Adicionar cartão</a></span></div>`;
  const hac = $('#homeAddCard'); if (hac) hac.onclick = (e) => { e.preventDefault(); openCard(null); };

  const comOrc = st.cats.filter((c) => Number(c.budget) > 0)
    .map((c) => ({ c, g: C.porCat.get(c.id) || 0 }))
    .sort((a, b) => b.g / b.c.budget - a.g / a.c.budget).slice(0, 4);
  $('#homeBudgets').innerHTML = comOrc.length ? comOrc.map(({ c, g }) => budgetRow(c, g, true)).join('')
    : `<div class="empty" style="padding:10px"><span class="muted small">Nenhum orçamento ainda. <a href="#" data-go="orcamento" class="link">Definir agora</a></span></div>`;

  $('#homeEntradas').innerHTML = st.entradas.length ? st.entradas.slice(0, 5).map(entRow).join('') + (st.entradas.length > 5 ? `<p class="muted small" style="margin:6px 0 0">+ ${st.entradas.length - 5} entradas · total ${brl(C.entradas)}</p>` : st.entradas.length > 1 ? `<p class="muted small" style="margin:6px 0 0;text-align:right">Total ${brl(C.entradas)}</p>` : '')
    : `<div class="empty" style="padding:10px"><span class="muted small">Recebeu algo além da renda fixa? Freela, venda, pix, reembolso… <a href="#" data-entrada="nova" class="link">Lançar entrada</a></span></div>`;
  $('#homeTx').innerHTML = st.tx.length ? st.tx.slice(0, 5).map(txRow).join('')
    : `<div class="empty"><div class="e">🧾</div>Nenhum gasto neste mês.<br>Toque no <b style="color:var(--coral)">+</b> para lançar.</div>`;
  updatePushBanner();
}

function renderLanc() {
  const f = st.filter;
  $('#txFilters').innerHTML =
    `<button class="chip ${!f.who && !f.cat ? 'on' : ''}" data-f="all">Todos</button>` +
    st.members.map((m) => `<button class="chip ${f.who === m.user_id ? 'on' : ''}" data-f="who:${m.user_id}">${esc(first(m.name))}</button>`).join('') +
    st.cats.map((c) => `<button class="chip ${f.cat === c.id ? 'on' : ''}" data-f="cat:${c.id}">${esc(c.emoji)} ${esc(c.name)}</button>`).join('');
  const q = f.q.trim().toLowerCase();
  const list = st.tx.filter((t) => (!f.who || t.user_id === f.who) && (!f.cat || t.category_id === f.cat) &&
    (!q || [t.description, t.place, catById(t.category_id)?.name, ...(t.items || []).map((i) => i.descricao)].join(' ').toLowerCase().includes(q)));
  const tot = list.reduce((a, t) => a + Number(t.amount), 0);
  $('#txTotal').textContent = list.length ? `${list.length} lançamento${list.length > 1 ? 's' : ''} · ${brl(tot)}` : '';
  if (!list.length) { $('#txList').innerHTML = `<div class="empty"><div class="e">🔎</div>Nada por aqui.</div>`; return; }
  const dias = new Map();
  for (const t of list) { if (!dias.has(t.spent_on)) dias.set(t.spent_on, []); dias.get(t.spent_on).push(t); }
  $('#txList').innerHTML = [...dias.entries()].map(([d, ts]) => {
    const dt = new Date(d + 'T12:00:00');
    const lbl = d === hojeISO() ? 'Hoje' : dt.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'short' });
    return `<div class="dayhdr"><span>${lbl}</span><span class="num">${brl(ts.reduce((a, t) => a + Number(t.amount), 0))}</span></div><div class="card" style="margin:0;padding:4px 14px">${ts.map(txRow).join('')}</div>`;
  }).join('');
}
$('#txSearch').oninput = (e) => { st.filter.q = e.target.value; renderLanc(); };
$('#txFilters').onclick = (e) => {
  const b = e.target.closest('[data-f]'); if (!b) return;
  const v = b.dataset.f;
  if (v === 'all') { st.filter.who = null; st.filter.cat = null; }
  else if (v.startsWith('who:')) { const id = v.slice(4); st.filter.who = st.filter.who === id ? null : id; }
  else { const id = v.slice(4); st.filter.cat = st.filter.cat === id ? null : id; }
  renderLanc();
};

function renderOrc(C) {
  renderReport(C);
  const orcTotal = st.cats.reduce((a, c) => a + Number(c.budget || 0), 0);
  const gastoComOrc = st.cats.filter((c) => Number(c.budget) > 0).reduce((a, c) => a + (C.porCat.get(c.id) || 0), 0);
  const pct = orcTotal ? gastoComOrc / orcTotal * 100 : 0;
  $('#budgetSummary').innerHTML = orcTotal
    ? `<h3>Orçamento do mês</h3><div class="row" style="align-items:baseline"><div><b style="font-size:24px" class="num">${brl(gastoComOrc)}</b> <span class="muted">de ${brl(orcTotal)}</span></div></div><div class="bar" style="margin-top:10px"><i class="${pct >= 100 ? 'bad' : pct >= 80 ? 'warn' : ''}" style="width:${Math.min(100, pct)}%"></i></div><p class="muted small" style="margin:8px 0 0">${orcTotal >= gastoComOrc ? `Restam ${brl(orcTotal - gastoComOrc)} nas categorias com orçamento.` : `${brl(gastoComOrc - orcTotal)} acima do orçamento.`}</p>`
    : `<h3>Orçamento do mês</h3><p class="muted small" style="margin:0">Toque numa categoria para definir quanto vocês querem gastar nela por mês.</p>`;
  const semCat = C.porCat.get(null) || 0;
  $('#budgetList').innerHTML = st.cats.map((c) => budgetRow(c, C.porCat.get(c.id) || 0)).join('') +
    (semCat ? `<div class="cat-row"><div class="emoji">🏷️</div><div class="mid"><div class="t"><span>Sem categoria</span><span class="num">${brl(semCat)}</span></div></div></div>` : '');
}
$('#budgetList').onclick = (e) => { const r = e.target.closest('[data-cat]'); if (r) openCat(catById(r.dataset.cat)); };
$('#addCatBtn').onclick = () => openCat(null);

function renderAjustes() {
  $('#rendaMes').textContent = monthLabel(st.month);
  $('#rendaList').innerHTML = st.members.map((m) => {
    const r = incomeFor(m.user_id, st.month);
    const hint = r.herdado ? `usando ${brl(r.amount)} de ${monthLabel(r.de)}` : r.vazio ? 'ainda não cadastrada' : 'definida para este mês';
    return `<div class="set-item">${avatar(m)}<div class="mid"><b>${esc(first(m.name))}</b><div class="muted small">${hint}</div></div><input class="in num" style="width:132px;text-align:right" inputmode="decimal" data-renda="${m.user_id}" placeholder="0,00" value="${r.vazio ? '' : fmtIn(r.amount)}"></div>`;
  }).join('');
  $('#setCards').innerHTML = st.cards.length ? st.cards.map((c) => `<button class="mini" data-card="${c.id}"><div class="sw" style="background:${esc(c.color)}"></div><div class="mid"><b>${esc(c.name)}</b><span>${esc(first(memberById(c.owner_id)?.name) || '')} · ${c.kind === 'debito' ? 'débito' : c.kind === 'credito' ? 'crédito' : 'crédito e débito'}${isCredit(c) ? ` · fecha dia ${c.closing_day}, vence dia ${c.due_day}` : ''}</span></div><span class="muted">›</span></button>`).join('') : '<p class="muted small" style="margin:0">Nenhum cartão ainda.</p>';
  renderRecs();
  $('#inviteCode').textContent = st.house?.invite_code || '';
  $('#meNome').value = st.me.name; $('#casaNome').value = st.house?.name || '';
  $('#meEmail').textContent = st.user.email;
  updatePushUI();
}
$('#rendaList').addEventListener('change', async (e) => {
  const inp = e.target.closest('[data-renda]'); if (!inp) return;
  const v = parseBRL(inp.value);
  if (v == null || v < 0) { toast('Valor inválido.'); return; }
  const { error } = await sb.from('incomes').upsert({ user_id: inp.dataset.renda, household_id: st.me.household_id, month: st.month + '-01', amount: v, updated_at: new Date().toISOString() });
  if (error) { toast('Não consegui salvar a renda.'); return; }
  toast(`Renda de ${monthLabel(st.month)} salva ✓`);
  reloadAll();
});
$('#saveMe').onclick = async () => {
  const n = $('#meNome').value.trim(), c = $('#casaNome').value.trim();
  if (n.length < 2) { toast('Digite seu nome.'); return; }
  const r1 = await sb.from('members').update({ name: n }).eq('user_id', st.user.id);
  const r2 = c ? await sb.from('households').update({ name: c }).eq('id', st.me.household_id) : {};
  if (r1.error || r2.error) { toast('Não consegui salvar.'); return; }
  toast('Salvo ✓'); reloadAll();
};
$('#logout').onclick = async () => {
  if (!confirm('Sair da conta neste aparelho?')) return;
  await unsubscribePush(true); await sb.auth.signOut();
};
$('#shareInvite').onclick = async () => {
  const url = `${location.origin}${location.pathname}?convite=${st.house.invite_code}`;
  const text = `Vem controlar os gastos da casa comigo no Conte Comigo! Abra no Safari: ${url} (código: ${st.house.invite_code})`;
  if (navigator.share) { try { await navigator.share({ title: 'Conte Comigo', text }); } catch { } }
  else { await navigator.clipboard?.writeText(text); toast('Convite copiado ✓'); }
};

/* ---------- folhas ---------- */
function openSheet(id) { $('#ov').classList.add('on'); $(id).classList.add('on'); document.body.style.overflow = 'hidden'; }
function closeSheets() { $('#ov').classList.remove('on'); $$('.sheet').forEach((s) => s.classList.remove('on')); document.body.style.overflow = ''; }
$('#ov').onclick = closeSheets;
$$('[data-close]').forEach((b) => b.onclick = closeSheets);

/* ---------- gasto ---------- */
const tx = { id: null, cat: null, who: null, pay: null, card: null, parc: 1, group: null, items: null, groups: null, split: false, pend: false, rep: false, orig: null };
const lastCard = (pay) => { try { return localStorage.getItem('cc-card-' + pay + '-' + st.user.id); } catch { return null; } };
const saveLastCard = (pay, id) => { try { localStorage.setItem('cc-card-' + pay + '-' + st.user.id, id); } catch { } };
function drawTxChips() {
  $('#tCats').innerHTML = st.cats.map((c) => `<button type="button" class="chip ${tx.cat === c.id ? 'on' : ''}" data-c="${c.id}">${esc(c.emoji)} ${esc(c.name)}</button>`).join('');
  $('#tWho').innerHTML = st.members.map((m) => `<button type="button" class="${tx.who === m.user_id ? 'on' : ''}" data-w="${m.user_id}">${esc(first(m.name))}</button>`).join('');
  $('#tPay').innerHTML = PAGTOS.map((p) => `<button type="button" class="chip ${tx.pay === p ? 'on' : ''}" data-p="${p}">${{ 'Crédito': '💳', 'Débito': '💳', 'Pix': '⚡', 'Dinheiro': '💵', 'Boleto': '🧾' }[p]} ${p}</button>`).join('');
  const usaCartao = tx.pay === 'Crédito' || tx.pay === 'Débito';
  $('#tCardWrap').classList.toggle('hide', !usaCartao);
  if (usaCartao) {
    const ok = st.cards.filter((c) => tx.pay === 'Crédito' ? c.kind !== 'debito' : c.kind !== 'credito');
    $('#tCardLbl').textContent = tx.pay === 'Crédito' ? 'Em qual cartão de crédito' : 'De qual cartão / conta saiu';
    $('#tCard').innerHTML = ok.map((c) => `<button type="button" class="chip ${tx.card === c.id ? 'on' : ''}" data-k="${c.id}"><span class="sw" style="width:14px;height:14px;border-radius:4px;background:${esc(c.color)};display:inline-block"></span>${esc(c.name)}</button>`).join('') + `<button type="button" class="chip" data-k="novo">+ Novo cartão</button>`;
  }
  const parc = tx.pay === 'Crédito' && !tx.id && !tx.split && !tx.rep;
  $('#tParcWrap').classList.toggle('hide', !parc);
  if (!parc) tx.parc = 1;
  $$('#tPend button').forEach((b) => b.classList.toggle('on', (b.dataset.v === '1') === tx.pend));
  $('#tRepWrap').classList.toggle('hide', !!tx.id || tx.split || tx.parc > 1);
  $('#tRep').checked = tx.rep;
  $('#tRecInfo').innerHTML = recInfoHTML(tx.orig);
  const lbl = tx.id ? 'Salvar alterações' : tx.split ? `Lançar ${tx.groups.length} gastos` : tx.pend ? 'Lançar como a pagar' : 'Lançar gasto';
  if (!$('#tSave').disabled) $('#tSave').textContent = lbl;
  drawHint();
}
function drawHint() {
  $('#pN').textContent = tx.parc + 'x';
  const v = parseBRL($('#tAmount').value);
  $('#pVal').textContent = tx.parc > 1 && v ? `${tx.parc}x de ${brl(v / tx.parc)}` : tx.parc > 1 ? 'digite o valor total' : 'à vista';
  const c = cardById(tx.card);
  let h = '';
  if (tx.pay === 'Crédito' && isCredit(c)) {
    const d = $('#tDate').value || hojeISO();
    const v1 = vencimentoDe(d, c);
    h = tx.parc > 1 ? `Entra na fatura de ${ddmm(v1)} até a de ${ddmm(vencimentoDe(addMonths(d, tx.parc - 1), c))}.` : `Entra na fatura que vence em ${ddmm(v1)}.`;
  } else if (tx.pay === 'Crédito' && c && !isCredit(c)) h = 'Cadastre o dia de fechamento e vencimento deste cartão para ver em qual fatura cai.';
  $('#tHint').innerHTML = h ? `<div class="hint">${h}</div>` : '';
}
$('#tCard').onclick = (e) => {
  const b = e.target.closest('[data-k]'); if (!b) return;
  if (b.dataset.k === 'novo') { cardReturnToTx = true; openCard(null, tx.pay === 'Débito' ? 'debito' : 'credito'); return; }
  tx.card = tx.card === b.dataset.k ? null : b.dataset.k;
  if (tx.card) saveLastCard(tx.pay, tx.card);
  drawTxChips();
};
$('#pMenos').onclick = () => { tx.parc = Math.max(1, tx.parc - 1); drawHint(); $('#tRepWrap').classList.toggle('hide', tx.parc > 1 || !!tx.id || tx.split); };
$('#pMais').onclick = () => { tx.parc = Math.min(24, tx.parc + 1); drawHint(); $('#tRepWrap').classList.toggle('hide', tx.parc > 1); };
$('#tPend').onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) { tx.pend = b.dataset.v === '1'; drawTxChips(); } };
$('#tRep').onchange = () => { tx.rep = $('#tRep').checked; if (tx.rep && !tx.id) tx.pend = (($('#tDate').value || hojeISO()) > hojeISO()) || tx.pend; drawTxChips(); };
$('#tAmount').addEventListener('input', drawHint);
$('#tDate').addEventListener('change', drawHint);
function escolhePagto(p) {
  tx.pay = p;
  if (p === 'Crédito' || p === 'Débito') {
    const cur = cardById(tx.card);
    const ok = (c) => c && (p === 'Crédito' ? c.kind !== 'debito' : c.kind !== 'credito');
    if (!ok(cur)) { const l = cardById(lastCard(p)); const meus = st.cards.filter((c) => ok(c) && c.owner_id === tx.who); tx.card = ok(l) ? l.id : meus.length === 1 ? meus[0].id : null; }
  } else tx.card = null;
}
$('#tCats').onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) { tx.cat = tx.cat === b.dataset.c ? null : b.dataset.c; drawTxChips(); } };
$('#tWho').onclick = (e) => { const b = e.target.closest('[data-w]'); if (b) { tx.who = b.dataset.w; drawTxChips(); } };
$('#tPay').onclick = (e) => { const b = e.target.closest('[data-p]'); if (b) { escolhePagto(tx.pay === b.dataset.p ? null : b.dataset.p); drawTxChips(); } };

function openTx(t, show = true) {
  Object.assign(tx, { id: t?.id || null, cat: t?.category_id || null, who: t?.user_id || st.user.id, pay: t?.payment || null, card: t?.card_id || null, parc: 1, group: t?.installment_group || null, items: t?.items || null, groups: null, split: false, pend: !!t?.pending, rep: false, orig: t || null });
  $('#txTitle').textContent = t ? 'Editar gasto' : 'Novo gasto';
  $('#tAmount').value = t ? fmtIn(t.amount) : '';
  $('#tDesc').value = t?.description || '';
  $('#tDate').value = t?.spent_on || (st.month === hojeISO().slice(0, 7) ? hojeISO() : st.month + '-01');
  $('#tPlace').value = t?.place || '';
  $('#tErr').textContent = '';
  $('#tSave').textContent = t ? 'Salvar alterações' : 'Lançar gasto';
  $('#tDel').classList.toggle('hide', !t);
  $('#tDel').textContent = t?.recurring_id ? 'Apagar só deste mês' : t?.installment_total > 1 ? `Apagar só esta parcela (${t.installment_no}/${t.installment_total})` : 'Apagar lançamento';
  $('#tDelAll').classList.toggle('hide', !(t?.installment_group && t.installment_total > 1));
  $('#scanBtn').classList.toggle('hide', !!t);
  drawTxChips(); drawItems();
  if (!show) return;
  openSheet('#sheetTx');
  if (!t) setTimeout(() => $('#tAmount').focus(), 320);
}
$('#fab').onclick = () => openTx(null);
document.addEventListener('click', (e) => { const r = e.target.closest('[data-tx]'); if (r) openTx(st.tx.find((t) => t.id === r.dataset.tx) || st.aPagar.find((t) => t.id === r.dataset.tx) || st.cardTx.find((t) => t.id === r.dataset.tx)); });

function drawItems() {
  const its = tx.items || [];
  $('#tItems').innerHTML = its.length ? `<details class="items"><summary>🧾 ${its.length} ite${its.length > 1 ? 'ns' : 'm'} do cupom</summary>${its.map((i) => `<div class="it"><span>${i.quantidade && i.quantidade !== 1 ? i.quantidade + '× ' : ''}${esc(i.descricao)}</span><b class="num">${brl(i.valor_final)}</b></div>`).join('')}</details>` : '';
  const g = tx.groups;
  $('#tSplit').innerHTML = !tx.id && g && g.length > 1 ? `<label class="split"><input type="checkbox" id="tSplitChk" ${tx.split ? 'checked' : ''}><div><b>Separar por categoria</b><div class="muted small">${g.map((x) => `${x.cat ? esc(x.cat.emoji) + ' ' + esc(x.cat.name) : 'Outros'} ${brl(x.total)}`).join(' · ')}</div><div class="muted small">Vira ${g.length} lançamentos, um para cada categoria.</div></div></label>` : '';
  const chk = $('#tSplitChk'); if (chk) chk.onchange = () => { tx.split = chk.checked; if (tx.split) tx.rep = false; drawTxChips(); };
}

$('#tSave').onclick = () => saveTx();
async function saveTx(origem) {
  const amount = parseBRL($('#tAmount').value);
  const err = $('#tErr'); err.textContent = '';
  if (!amount || amount <= 0) { err.textContent = 'Digite o valor.'; return false; }
  if ((tx.pay === 'Crédito' || tx.pay === 'Débito') && !tx.card && st.cards.some((c) => tx.pay === 'Crédito' ? c.kind !== 'debito' : c.kind !== 'credito')) { err.textContent = 'Escolha em qual cartão foi.'; return false; }
  const base = { household_id: st.me.household_id, user_id: tx.who, description: $('#tDesc').value.trim(), place: $('#tPlace').value.trim() || null, payment: tx.pay, card_id: tx.card, spent_on: $('#tDate').value || hojeISO(), pending: tx.pend };
  const btn = $('#tSave'); btn.disabled = true; const label = btn.textContent; btn.innerHTML = '<span class="spin"></span>';
  try {
    if (tx.id) {
      const { error } = await sb.from('expenses').update({ ...base, amount, category_id: tx.cat, updated_at: new Date().toISOString() }).eq('id', tx.id);
      if (error) throw error;
      await atualizaRec(tx.orig, { ...base, amount, category_id: tx.cat });
      if (tx.orig?.pending && !tx.pend) sb.functions.invoke('avisar', { body: { acao: 'gasto', ids: [tx.id] } }).catch(() => { });
      toast(tx.orig?.pending && !tx.pend ? 'Conta paga ✓' : 'Gasto atualizado ✓');
    } else {
      let rows;
      if (tx.split && tx.groups?.length > 1) {
        // reparte o total pago entre as categorias, ajustando centavos no maior grupo
        const soma = tx.groups.reduce((a, g) => a + g.total, 0);
        rows = tx.groups.map((g) => ({ ...base, created_by: st.user.id, category_id: g.cat?.id || null, amount: Math.round(g.total / soma * amount * 100) / 100, items: g.items, description: base.description ? `${base.description} · ${g.cat?.name || 'Outros'}` : (g.cat?.name || 'Outros') }));
        const dif = Math.round((amount - rows.reduce((a, r) => a + r.amount, 0)) * 100) / 100;
        rows.sort((a, b) => b.amount - a.amount)[0].amount = Math.round((rows[0].amount + dif) * 100) / 100;
      } else if (tx.parc > 1) {
        const n = tx.parc, g = crypto.randomUUID ? crypto.randomUUID() : null;
        const parte = Math.floor(amount / n * 100) / 100;
        const primeira = Math.round((amount - parte * (n - 1)) * 100) / 100;
        const desc = base.description || catById(tx.cat)?.name || 'Compra parcelada';
        rows = Array.from({ length: n }, (_, i) => ({ ...base, created_by: st.user.id, category_id: tx.cat, items: i === 0 ? tx.items : null, amount: i === 0 ? primeira : parte, spent_on: addMonths(base.spent_on, i), description: `${desc} (${i + 1}/${n})`, installment_no: i + 1, installment_total: n, installment_group: g }));
      } else rows = [{ ...base, created_by: st.user.id, amount, category_id: tx.cat, items: tx.items }];
      if (tx.rep && rows.length === 1) {
        const r = await criaRec('gasto', rows[0]);
        Object.assign(rows[0], { recurring_id: r.id, rec_month: base.spent_on.slice(0, 7) + '-01', source: 'recorrente' });
      }
      const { data, error } = await sb.from('expenses').insert(rows).select('id');
      if (error) throw error;
      toast(origem === 'voz' ? `🎙️ ${rows[0].description || 'Gasto'} · ${brl(amount)} lançado ✓` : tx.rep ? `Conta fixa criada ✓ Repete todo dia ${Number(base.spent_on.slice(8, 10))}` : tx.pend ? `${brl(amount)} a pagar em ${ddmm(base.spent_on)} ✓` : tx.parc > 1 ? `Lançado em ${tx.parc}x ✓` : rows.length > 1 ? `${rows.length} gastos lançados ✓` : 'Gasto lançado ✓', 3200);
      if (!tx.pend) sb.functions.invoke('avisar', { body: { acao: 'gasto', ids: (data || []).map((r) => r.id) } }).catch(() => { });
      const m = (base.spent_on || '').slice(0, 7);
      if (m && m !== st.month) st.month = m;
    }
    closeSheets(); await Promise.all([loadTx(), loadCardTx()]); render();
    return true;
  } catch (e) {
    err.textContent = 'Não consegui salvar: ' + (e.message || e);
    return false;
  } finally { btn.disabled = false; btn.textContent = label; }
}
$('#tDel').onclick = async () => {
  if (!confirm(tx.orig?.recurring_id ? 'Apagar só o lançamento deste mês? Nos próximos meses ele continua entrando.' : 'Apagar este lançamento?')) return;
  const { error } = tx.orig?.recurring_id ? await apagaInstancia(tx.orig) : await sb.from('expenses').delete().eq('id', tx.id);
  if (error) { toast('Não consegui apagar.'); return; }
  toast('Lançamento apagado'); closeSheets(); await Promise.all([loadTx(), loadCardTx()]); render();
};
$('#tDelAll').onclick = async () => {
  if (!confirm('Apagar todas as parcelas desta compra?')) return;
  const { error } = await sb.from('expenses').delete().eq('installment_group', tx.group);
  if (error) { toast('Não consegui apagar.'); return; }
  toast('Parcelas apagadas'); closeSheets(); await Promise.all([loadTx(), loadCardTx()]); render();
};
$('#tAmount').addEventListener('blur', (e) => { const v = parseBRL(e.target.value); if (v) e.target.value = fmtIn(v); });

/* ---------- leitura de cupom ---------- */
$('#scanBtn').onclick = () => $('#scanFile').click();
function resizeImage(file, max = 1800) {
  return new Promise((ok, bad) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => bad(new Error('Não consegui abrir a foto.'));
    img.src = url;
  });
}
$('#scanFile').onchange = async (e) => {
  const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
  const btn = $('#scanBtn'); btn.disabled = true;
  $('#scanIco').innerHTML = '<span class="spin"></span>'; $('#scanTxt').textContent = 'Lendo o cupom…';
  $('#tErr').textContent = '';
  try {
    const dataUrl = await resizeImage(f);
    const { data, error } = await sb.functions.invoke('ler-cupom', { body: { imagem: dataUrl, mime: 'image/jpeg' } });
    if (error) throw new Error('Sem conexão com o servidor.');
    if (data?.error) throw new Error(data.error);
    const c = data.cupom;
    $('#tAmount').value = fmtIn(c.total_pago);
    if (c.estabelecimento) $('#tPlace').value = c.estabelecimento;
    if (c.descricao_curta && !$('#tDesc').value) $('#tDesc').value = c.descricao_curta;
    if (/^\d{4}-\d{2}-\d{2}$/.test(c.data || '')) $('#tDate').value = c.data;
    const pg = String(c.forma_pagamento || '').toLowerCase();
    escolhePagto(/cr[eé]d/.test(pg) ? 'Crédito' : /d[eé]b/.test(pg) ? 'Débito' : /pix/.test(pg) ? 'Pix' : /dinheiro/.test(pg) ? 'Dinheiro' : tx.pay);
    const byName = (n) => st.cats.find((x) => x.name === n) || null;
    if (c.categoria) tx.cat = byName(c.categoria)?.id || tx.cat;
    tx.items = (c.itens || []).map((i) => ({ descricao: i.descricao, quantidade: i.quantidade ?? 1, valor_final: Number(i.valor_final) || 0, categoria: i.categoria || null }));
    const grupos = new Map();
    for (const i of tx.items) { const cat = byName(i.categoria); const k = cat?.id || 'outros'; if (!grupos.has(k)) grupos.set(k, { cat, total: 0, items: [] }); const g = grupos.get(k); g.total += i.valor_final; g.items.push(i); }
    tx.groups = [...grupos.values()].filter((g) => g.total > 0).sort((a, b) => b.total - a.total);
    tx.split = false;
    drawTxChips(); drawItems();
    toast('Cupom lido ✓ Confira os dados');
  } catch (ex) {
    $('#tErr').textContent = ex.message;
  } finally {
    btn.disabled = false; $('#scanIco').textContent = '📷'; $('#scanTxt').textContent = 'Ler outro cupom';
  }
};

/* ---------- entradas (dinheiro que entra) ---------- */
const TIPOS_ENT = [['Salário', '💼'], ['Extra', '✨'], ['Pix recebido', '⚡'], ['Venda', '🏷️'], ['Reembolso', '↩️'], ['Outros', '💰']];
const iconeEnt = (k) => (TIPOS_ENT.find((t) => t[0] === k) || TIPOS_ENT[5])[1];
function entRow(e) {
  const m = memberById(e.user_id);
  const sub = [e.payment || 'Entrada', first(m?.name), ddmm(e.spent_on), e.recurring_id ? '🔁' : ''].filter(Boolean).join(' · ');
  return `<button class="tx" data-ent="${e.id}"><div class="emoji" style="background:#e3f5ef">${iconeEnt(e.payment)}</div><div class="mid"><b>${esc(e.description || e.payment || 'Entrada')}</b><span>${esc(sub)}</span></div><div class="val num inc">${brl(e.amount)}</div></button>`;
}
const ent = { id: null, kind: 'Extra', who: null, pend: false, rep: false, orig: null };
function drawEnt() {
  $('#eKind').innerHTML = TIPOS_ENT.map(([k, i]) => `<button type="button" class="chip ${ent.kind === k ? 'on' : ''}" data-k="${k}">${i} ${k}</button>`).join('');
  $('#eWho').innerHTML = st.members.map((m) => `<button type="button" class="${ent.who === m.user_id ? 'on' : ''}" data-w="${m.user_id}">${esc(first(m.name))}</button>`).join('');
  $$('#ePend button').forEach((b) => b.classList.toggle('on', (b.dataset.v === '1') === ent.pend));
  $('#eRepWrap').classList.toggle('hide', !!ent.id); $('#eRep').checked = ent.rep;
  $('#eRecInfo').innerHTML = recInfoHTML(ent.orig);
  $('#eNote').textContent = ent.pend ? 'Fica em "A pagar e a receber" até você tocar em Recebi. Entra na sobra prevista do fim do mês.' : 'Entra na conta do mês junto com a renda fixa (cadastrada em Ajustes).';
  if (!ent.id) $('#eSave').textContent = ent.rep ? 'Criar entrada mensal' : ent.pend ? 'Lançar como a receber' : 'Lançar entrada';
}
$('#ePend').onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) { ent.pend = b.dataset.v === '1'; drawEnt(); } };
$('#eRep').onchange = () => { ent.rep = $('#eRep').checked; if (ent.rep && ($('#eDate').value || hojeISO()) > hojeISO()) ent.pend = true; drawEnt(); };
function openEnt(e, pre) {
  Object.assign(ent, { id: e?.id || null, kind: e?.payment || pre?.kind || 'Extra', who: e?.user_id || st.user.id, pend: !!e?.pending, rep: false, orig: e || null });
  $('#eTitle').textContent = e ? 'Editar entrada' : 'Nova entrada';
  $('#eAmount').value = e ? fmtIn(e.amount) : pre?.valor ? fmtIn(pre.valor) : '';
  $('#eDesc').value = e?.description || pre?.descricao || '';
  $('#eDate').value = e?.spent_on || pre?.data || (st.month === hojeISO().slice(0, 7) ? hojeISO() : st.month + '-01');
  $('#eErr').textContent = ''; $('#eDel').classList.toggle('hide', !e);
  $('#eDel').textContent = e?.recurring_id ? 'Apagar só deste mês' : 'Apagar entrada';
  $('#eSave').textContent = e ? 'Salvar alterações' : 'Lançar entrada';
  drawEnt(); openSheet('#sheetEnt');
  if (!e && !pre) setTimeout(() => $('#eAmount').focus(), 320);
}
async function saveEnt(origem) {
  const amount = parseBRL($('#eAmount').value); const err = $('#eErr'); err.textContent = '';
  if (!amount || amount <= 0) { err.textContent = 'Digite o valor.'; return false; }
  const row = { household_id: st.me.household_id, user_id: ent.who, amount, description: $('#eDesc').value.trim(), payment: ent.kind, spent_on: $('#eDate').value || hojeISO(), source: 'entrada', category_id: null, card_id: null, pending: ent.pend };
  let extra = {};
  if (!ent.id && ent.rep) {
    try { const r = await criaRec('entrada', row); extra = { recurring_id: r.id, rec_month: row.spent_on.slice(0, 7) + '-01' }; }
    catch (ex) { err.textContent = 'Não consegui salvar: ' + (ex.message || ex); return false; }
  }
  const { error } = ent.id ? await sb.from('expenses').update({ ...row, updated_at: new Date().toISOString() }).eq('id', ent.id)
    : await sb.from('expenses').insert({ ...row, ...extra, created_by: st.user.id });
  if (error) { err.textContent = 'Não consegui salvar: ' + error.message; return false; }
  if (ent.id) await atualizaRec(ent.orig, row);
  toast(ent.id ? (ent.orig?.pending && !ent.pend ? `Entrada de ${brl(amount)} recebida ✓ 💰` : 'Entrada atualizada ✓') : ent.rep ? `Entrada mensal criada ✓ Todo dia ${Number(row.spent_on.slice(8, 10))}` : ent.pend ? `${brl(amount)} a receber em ${ddmm(row.spent_on)} ✓` : `${origem === 'voz' ? '🎙️ ' : ''}Entrada de ${brl(amount)} lançada ✓ 💰`, 3200);
  const m = row.spent_on.slice(0, 7); if (!ent.id && m !== st.month) st.month = m;
  closeSheets(); await loadTx(); render();
  return true;
}
$('#eKind').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { ent.kind = b.dataset.k; drawEnt(); } };
$('#eWho').onclick = (e) => { const b = e.target.closest('[data-w]'); if (b) { ent.who = b.dataset.w; drawEnt(); } };
$('#eSave').onclick = () => saveEnt();
$('#eAmount').addEventListener('blur', (e) => { const v = parseBRL(e.target.value); if (v) e.target.value = fmtIn(v); });
$('#eDel').onclick = async () => {
  if (!confirm(ent.orig?.recurring_id ? 'Apagar só a entrada deste mês? Nos próximos meses ela continua entrando.' : 'Apagar esta entrada?')) return;
  const { error } = ent.orig?.recurring_id ? await apagaInstancia(ent.orig) : await sb.from('expenses').delete().eq('id', ent.id);
  if (error) { toast('Não consegui apagar.'); return; }
  toast('Entrada apagada'); closeSheets(); await loadTx(); render();
};
$('#heroEntrada').onclick = () => openEnt(null);
$('#heroGasto').onclick = () => openTx(null);
$('#addEntrada').onclick = (e) => { e.preventDefault(); openEnt(null); };
document.addEventListener('click', (e) => {
  const n = e.target.closest('[data-entrada]'); if (n) { e.preventDefault(); openEnt(null); return; }
  const r = e.target.closest('[data-ent]'); if (r) openEnt(st.entradas.find((x) => x.id === r.dataset.ent) || st.aReceber.find((x) => x.id === r.dataset.ent));
});

/* ---------- a pagar / a receber ---------- */
function pendRow(t, inc) {
  const c = catById(t.category_id), k = cardById(t.card_id), m = memberById(t.user_id);
  const hoje = hojeISO();
  const quando = t.spent_on < hoje ? `<span class="late">${inc ? 'era para' : 'venceu'} ${ddmm(t.spent_on)}</span>` : t.spent_on === hoje ? `<span class="late">${inc ? 'hoje' : 'vence hoje'}</span>` : `<span>${inc ? 'previsto' : 'vence'} ${ddmm(t.spent_on)}</span>`;
  const sub = [first(m?.name), k ? '💳 ' + k.name : t.payment && !inc ? t.payment : '', t.recurring_id ? '🔁 todo mês' : ''].filter(Boolean).join(' · ');
  const ico = inc ? `<div class="emoji" style="background:#e3f5ef">${iconeEnt(t.payment)}</div>` : `<div class="emoji">${c ? esc(c.emoji) : '🧾'}</div>`;
  return `<div class="pend">${ico}<div class="mid" data-pend="${t.id}"><b>${esc(t.description || (inc ? t.payment : c?.name) || (inc ? 'Entrada' : 'Conta'))}</b>${quando}${sub ? ` <span>· ${esc(sub)}</span>` : ''}</div><div class="rt"><div class="val num ${inc ? 'inc' : ''}">${inc ? '+ ' : ''}${brl(t.amount)}</div><button class="ok ${inc ? 'inc' : ''}" data-paid="${t.id}">${inc ? 'Recebi' : 'Paguei'} ✓</button></div></div>`;
}
async function marcaFeito(id) {
  const t = [...st.aPagar, ...st.aReceber].find((x) => x.id === id); if (!t) return;
  const inc = t.source === 'entrada';
  const { error } = await sb.from('expenses').update({ pending: false, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) { toast('Não consegui salvar.'); return; }
  toast(inc ? `Entrada de ${brl(t.amount)} recebida ✓ 💰` : `${t.description || 'Conta'} paga ✓`, 3000);
  if (!inc) sb.functions.invoke('avisar', { body: { acao: 'gasto', ids: [id] } }).catch(() => { });
  await Promise.all([loadTx(), loadCardTx()]); render();
}
document.addEventListener('click', (e) => {
  const p = e.target.closest('[data-paid]'); if (p) { e.preventDefault(); marcaFeito(p.dataset.paid); return; }
  const r = e.target.closest('[data-pend]');
  if (r) { const t = [...st.aPagar, ...st.aReceber].find((x) => x.id === r.dataset.pend); if (t) t.source === 'entrada' ? openEnt(t) : openTx(t); }
});
// informação de "repete todo mês" dentro das folhas de gasto e entrada
function recInfoHTML(t) {
  const r = recById(t?.recurring_id);
  if (!r) return '';
  return `<div class="recinfo"><span>🔁 Repete todo mês, dia ${r.day}${r.active ? '' : ' (parado)'}. Mudanças aqui valem também para os próximos meses.</span>${r.active ? `<button type="button" data-recstop="${r.id}">Parar</button>` : ''}</div>`;
}
async function pararRec(id, apagarMes) {
  const r = recById(id); if (!r) return;
  const { error } = await sb.from('recurring').update({ active: false, end_month: (apagarMes || st.month) + '-01' }).eq('id', id);
  if (error) { toast('Não consegui parar.'); return false; }
  // tira os "a pagar / a receber" que já foram criados para depois deste mês
  await sb.from('expenses').delete().eq('recurring_id', id).eq('pending', true).gt('rec_month', (apagarMes || st.month) + '-01');
  return true;
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-recstop]'); if (!b) return;
  e.preventDefault();
  const r = recById(b.dataset.recstop);
  if (!confirm(`Parar de repetir "${r?.description || 'este lançamento'}"? O que já foi lançado continua.`)) return;
  if (await pararRec(b.dataset.recstop)) { toast('Não repete mais ✓'); closeSheets(); reloadAll(); }
});
// atualiza a regra quando um lançamento que repete é editado
async function atualizaRec(t, row) {
  if (!t?.recurring_id) return;
  const r = recById(t.recurring_id); if (!r || !r.active) return;
  const day = Number(row.spent_on.slice(8, 10));
  await sb.from('recurring').update({ amount: row.amount, description: row.description, category_id: row.category_id ?? null, payment: row.payment ?? null, card_id: row.card_id ?? null, user_id: row.user_id, day }).eq('id', r.id);
  await sb.from('expenses').update({ amount: row.amount, description: row.description, category_id: row.category_id ?? null, payment: row.payment ?? null, card_id: row.card_id ?? null, user_id: row.user_id })
    .eq('recurring_id', r.id).eq('pending', true).gt('rec_month', t.rec_month);
}
async function criaRec(kind, row) {
  const { data, error } = await sb.from('recurring').insert({
    household_id: st.me.household_id, kind, user_id: row.user_id, created_by: st.user.id, description: row.description || '', amount: row.amount,
    category_id: row.category_id ?? null, payment: row.payment ?? null, card_id: row.card_id ?? null,
    day: Number(row.spent_on.slice(8, 10)), start_month: row.spent_on.slice(0, 7) + '-01',
  }).select().single();
  if (error) throw error;
  st.recs.push(data); gerados.clear();
  return data;
}
// apagar um lançamento que repete: só este mês (pula o mês) ou parar de vez
async function apagaInstancia(t) {
  const r = recById(t.recurring_id);
  if (r) {
    const sk = [...new Set([...(r.skip_months || []), t.rec_month])];
    await sb.from('recurring').update({ skip_months: sk }).eq('id', r.id);
  }
  return sb.from('expenses').delete().eq('id', t.id);
}

/* ---------- repetem todo mês (Ajustes) ---------- */
function renderRecs() {
  const ativos = st.recs.filter((r) => r.active);
  $('#recList').innerHTML = ativos.length ? ativos.map((r) => {
    const c = catById(r.category_id), m = memberById(r.user_id), inc = r.kind === 'entrada';
    return `<button class="mini" data-rec="${r.id}"><div class="emoji" style="${inc ? 'background:#e3f5ef' : ''}">${inc ? iconeEnt(r.payment) : c ? esc(c.emoji) : '🧾'}</div><div class="mid"><b>${esc(r.description || (inc ? 'Entrada' : c?.name || 'Conta'))}</b><span>Dia ${r.day} · ${esc(first(m?.name) || '')}${r.payment ? ' · ' + esc(r.payment) : ''}</span></div><div class="val"><b class="num ${inc ? 'inc' : ''}">${inc ? '+ ' : ''}${brl(r.amount)}</b>${inc ? 'a receber' : 'a pagar'}</div></button>`;
  }).join('') : '<p class="muted small" style="margin:0">Nada ainda. Ao lançar um gasto ou entrada, marque <b>Repetir todo mês</b>.</p>';
}
let recEdit = null;
function openRec(r) {
  recEdit = r;
  const inc = r.kind === 'entrada';
  $('#rTitle').textContent = inc ? 'Entrada todo mês' : 'Conta fixa';
  $('#rCur').textContent = inc ? '+ R$' : 'R$'; $('#rCur').classList.toggle('inc', inc);
  $('#rAmount').value = fmtIn(r.amount); $('#rDesc').value = r.description || ''; $('#rDay').value = r.day; $('#rErr').textContent = '';
  openSheet('#sheetRec');
}
$('#recList').onclick = (e) => { const b = e.target.closest('[data-rec]'); if (b) openRec(recById(b.dataset.rec)); };
$('#rSave').onclick = async () => {
  const amount = parseBRL($('#rAmount').value), day = Number($('#rDay').value);
  if (!amount || amount <= 0) { $('#rErr').textContent = 'Digite o valor.'; return; }
  if (!(day >= 1 && day <= 31)) { $('#rErr').textContent = 'Dia entre 1 e 31.'; return; }
  const description = $('#rDesc').value.trim();
  const { error } = await sb.from('recurring').update({ amount, description, day }).eq('id', recEdit.id);
  if (error) { $('#rErr').textContent = 'Não consegui salvar.'; return; }
  // ajusta os que ainda estão pendentes deste mês em diante
  const { data: pend } = await sb.from('expenses').select('id,rec_month').eq('recurring_id', recEdit.id).eq('pending', true).gte('rec_month', hojeISO().slice(0, 7) + '-01');
  for (const p of pend || []) {
    const [y, m] = p.rec_month.split('-').map(Number);
    await sb.from('expenses').update({ amount, description, spent_on: isoD(y, m - 1, day) }).eq('id', p.id);
  }
  toast('Salvo ✓'); closeSheets(); reloadAll();
};
$('#rStop').onclick = async () => {
  if (!confirm(`Parar de repetir "${recEdit.description || 'este lançamento'}"? O que já foi pago ou recebido continua.`)) return;
  if (await pararRec(recEdit.id, hojeISO().slice(0, 7))) { toast('Não repete mais ✓'); closeSheets(); reloadAll(); }
};

/* ---------- metas ---------- */
const EMOJIS_META = ['🎯', '✈️', '🏖️', '🏠', '🚗', '🛟', '🎓', '💍', '👶', '🎁', '💻', '📱', '🏋️', '🎉', '🐶', '🌱'];
function goalRow(g) {
  const tot = guardadoMeta(g.id), alvo = Number(g.target || 0);
  const pct = alvo ? Math.min(100, tot / alvo * 100) : 0;
  let sub = alvo ? (tot >= alvo ? 'Meta alcançada! 🎉' : `Faltam ${brl(alvo - tot)} · ${Math.round(pct)}%`) : 'sem valor definido';
  if (g.deadline && alvo && tot < alvo) {
    const [y, m] = g.deadline.split('-').map(Number), [hy, hm] = hojeISO().split('-').map(Number);
    const meses = (y - hy) * 12 + (m - hm);
    sub += meses > 0 ? ` · ${brl((alvo - tot) / meses)}/mês até ${MESES[m - 1].slice(0, 3)}/${String(y).slice(2)}` : ' · prazo chegou';
  }
  return `<div class="goal"><div class="emoji">${esc(g.emoji)}</div><div class="mid" data-goal="${g.id}"><div class="t"><span>${esc(g.name)}</span><span class="num">${brl(tot)}${alvo ? ` <span class="muted">/ ${brl(alvo)}</span>` : ''}</span></div>${alvo ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ''}<div class="sub">${sub}</div></div><button class="add" data-gmove="${g.id}">Guardar</button></div>`;
}
let goalEdit = null, goalEmoji = '🎯';
function drawGoalEmojis() { $('#gEmojis').innerHTML = EMOJIS_META.map((e) => `<button type="button" class="${e === goalEmoji ? 'on' : ''}" data-e="${e}">${e}</button>`).join(''); }
function openGoal(g) {
  goalEdit = g; goalEmoji = g?.emoji || '🎯';
  $('#gTitle').textContent = g ? 'Editar meta' : 'Nova meta';
  $('#gName').value = g?.name || ''; $('#gTarget').value = g?.target ? fmtIn(g.target) : ''; $('#gDeadline').value = g?.deadline || '';
  $('#gErr').textContent = ''; $('#gDel').classList.toggle('hide', !g);
  const mv = g ? st.moves.filter((m) => m.goal_id === g.id) : [];
  $('#gHist').innerHTML = mv.length ? `<div class="card" style="padding:4px 14px;margin-top:14px">${mv.slice(0, 12).map((m) => `<div class="gmove"><span>${ddmm(m.moved_on)} · ${esc(first(memberById(m.user_id)?.name))}${m.note ? ' · ' + esc(m.note) : ''}</span><b class="num ${Number(m.amount) > 0 ? 'inc' : ''}" style="${Number(m.amount) < 0 ? 'color:var(--bad)' : ''}">${Number(m.amount) > 0 ? '+ ' : '− '}${brl(Math.abs(m.amount))}</b></div>`).join('')}</div>` : '';
  drawGoalEmojis(); openSheet('#sheetGoal');
}
$('#gEmojis').onclick = (e) => { const b = e.target.closest('[data-e]'); if (b) { goalEmoji = b.dataset.e; drawGoalEmojis(); } };
$('#gSave').onclick = async () => {
  const name = $('#gName').value.trim(), tTxt = $('#gTarget').value.trim();
  const target = tTxt ? parseBRL(tTxt) : null;
  if (!name) { $('#gErr').textContent = 'Dê um nome à meta.'; return; }
  if (tTxt && !(target > 0)) { $('#gErr').textContent = 'Valor inválido.'; return; }
  const row = { name, emoji: goalEmoji, target, deadline: $('#gDeadline').value || null };
  const { error } = goalEdit ? await sb.from('goals').update(row).eq('id', goalEdit.id)
    : await sb.from('goals').insert({ ...row, household_id: st.me.household_id, created_by: st.user.id });
  if (error) { $('#gErr').textContent = 'Não consegui salvar.'; return; }
  toast('Meta salva ✓'); closeSheets(); reloadAll();
};
$('#gDel').onclick = async () => {
  if (!confirm(`Arquivar a meta "${goalEdit.name}"? Ela some da lista.`)) return;
  const { error } = await sb.from('goals').update({ archived: true }).eq('id', goalEdit.id);
  if (error) { toast('Não consegui arquivar.'); return; }
  toast('Meta arquivada'); closeSheets(); reloadAll();
};
const mv = { goal: null, sign: 1, who: null };
function drawMove() {
  $$('#mvKind button').forEach((b) => b.classList.toggle('on', Number(b.dataset.v) === mv.sign));
  $('#mvWho').innerHTML = st.members.map((m) => `<button type="button" class="${mv.who === m.user_id ? 'on' : ''}" data-w="${m.user_id}">${esc(first(m.name))}</button>`).join('');
  $('#mvSave').textContent = mv.sign > 0 ? 'Guardar' : 'Retirar';
  const g = st.goals.find((x) => x.id === mv.goal); const tot = guardadoMeta(mv.goal);
  $('#mvTitle').textContent = `${g?.emoji || ''} ${g?.name || 'Meta'}`;
  $('#mvHint').innerHTML = `<div class="hint">Guardado até agora: <b>${brl(tot)}</b>${g?.target ? ` de ${brl(g.target)}` : ''}. ${mv.sign > 0 ? 'O valor guardado sai da sobra livre do mês.' : 'O valor retirado volta para a sobra do mês.'}</div>`;
}
function openMove(gid) {
  Object.assign(mv, { goal: gid, sign: 1, who: st.user.id });
  $('#mvAmount').value = ''; $('#mvNote').value = ''; $('#mvErr').textContent = '';
  $('#mvDate').value = st.month === hojeISO().slice(0, 7) ? hojeISO() : st.month + '-01';
  drawMove(); openSheet('#sheetMove'); setTimeout(() => $('#mvAmount').focus(), 320);
}
$('#mvKind').onclick = (e) => { const b = e.target.closest('[data-v]'); if (b) { mv.sign = Number(b.dataset.v); drawMove(); } };
$('#mvWho').onclick = (e) => { const b = e.target.closest('[data-w]'); if (b) { mv.who = b.dataset.w; drawMove(); } };
$('#mvAmount').addEventListener('blur', (e) => { const v = parseBRL(e.target.value); if (v) e.target.value = fmtIn(v); });
$('#mvSave').onclick = async () => {
  const v = parseBRL($('#mvAmount').value);
  if (!v || v <= 0) { $('#mvErr').textContent = 'Digite o valor.'; return; }
  if (mv.sign < 0 && v > guardadoMeta(mv.goal) + 0.001) { $('#mvErr').textContent = `Só há ${brl(guardadoMeta(mv.goal))} guardados nesta meta.`; return; }
  const { error } = await sb.from('goal_moves').insert({ goal_id: mv.goal, household_id: st.me.household_id, user_id: mv.who, amount: mv.sign * v, moved_on: $('#mvDate').value || hojeISO(), note: $('#mvNote').value.trim() || null });
  if (error) { $('#mvErr').textContent = 'Não consegui salvar.'; return; }
  const g = st.goals.find((x) => x.id === mv.goal);
  const tot = guardadoMeta(mv.goal) + mv.sign * v;
  toast(mv.sign > 0 ? (g?.target && tot >= g.target ? `Meta ${g.name} alcançada! 🎉` : `${brl(v)} guardados ✓`) : `${brl(v)} retirados`, 3200);
  closeSheets(); reloadAll();
};
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-goalnew]') || e.target.closest('#addGoal')) { e.preventDefault(); openGoal(null); return; }
  const m = e.target.closest('[data-gmove]'); if (m) { openMove(m.dataset.gmove); return; }
  const g = e.target.closest('[data-goal]'); if (g) openGoal(st.goals.find((x) => x.id === g.dataset.goal));
});

/* ---------- resumo do mês ---------- */
function deltaTxt(a, b, inc = false) {
  if (!b) return a ? '<span class="muted small">sem dados do mês anterior</span>' : '';
  const d = (a - b) / b * 100;
  if (Math.abs(d) < 1) return '<span class="delta muted">igual ao mês anterior</span>';
  return `<span class="delta ${inc ? 'inc ' : ''}${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${Math.abs(Math.round(d))}% vs ${MESES[Number(shiftMonth(st.month, -1).slice(5)) - 1].slice(0, 3)}</span>`;
}
function renderReport(C) {
  const pg = st.prev.filter((t) => t.source !== 'entrada'), pe = st.prev.filter((t) => t.source === 'entrada');
  const prevGasto = pg.reduce((a, t) => a + Number(t.amount), 0), prevEnt = pe.reduce((a, t) => a + Number(t.amount), 0);
  const prevCat = new Map(); for (const t of pg) prevCat.set(t.category_id, (prevCat.get(t.category_id) || 0) + Number(t.amount));
  const linhas = [...C.porCat.entries()].map(([id, v]) => ({ c: catById(id), v, p: prevCat.get(id) || 0 })).sort((a, b) => b.v - a.v).slice(0, 7);
  const max = Math.max(1, ...linhas.map((l) => Math.max(l.v, l.p)));
  const maior = [...st.tx].sort((a, b) => b.amount - a.amount)[0];
  const dias = Number(st.month === hojeISO().slice(0, 7) ? hojeISO().slice(8, 10) : dim(...st.month.split('-').map(Number).map((n, i) => i ? n - 1 : n)));
  $('#monthReport').innerHTML = `<h3>Resumo de ${monthLabel(st.month).split(' ')[0]} <a href="#" id="csvBtn">exportar</a></h3>
    <div class="rep"><div><small>Gastos</small><b class="num">${brl(C.total)}</b><br>${deltaTxt(C.total, prevGasto)}</div><div><small>Entradas avulsas</small><b class="num inc">${brl(C.entradas)}</b><br>${deltaTxt(C.entradas, prevEnt, true)}</div>
    <div><small>Média por dia</small><b class="num">${brl(C.total / Math.max(1, dias))}</b></div><div><small>Maior gasto</small><b class="num">${maior ? brl(maior.amount) : '—'}</b><br><span class="muted small">${maior ? esc((maior.description || catById(maior.category_id)?.name || '').slice(0, 24)) : ''}</span></div></div>
    ${linhas.length ? `<p class="muted small" style="margin:10px 0 2px">Por categoria <span style="opacity:.8">(o traço é o mês anterior)</span></p>${linhas.map((l) => `<div class="hbar"><span>${l.c ? esc(l.c.emoji) + ' ' + esc(l.c.name) : '🏷️ Sem categoria'}</span><div class="tr"><i style="width:${l.v / max * 100}%"></i>${l.p ? `<i class="prev" style="width:${l.p / max * 100}%"></i>` : ''}</div><b class="num">${brl(l.v)}</b></div>`).join('')}` : '<p class="muted small" style="margin:6px 0 0">Nenhum gasto neste mês ainda.</p>'}`;
  $('#csvBtn').onclick = (e) => { e.preventDefault(); exportaCSV(); };
}
async function exportaCSV() {
  const linhas = [['Data', 'Tipo', 'Situação', 'Descrição', 'Categoria', 'Quem', 'Pagamento', 'Cartão', 'Parcela', 'Valor']];
  const todos = [...st.entradas.map((t) => ['Entrada', 'Recebido', t]), ...st.aReceber.map((t) => ['Entrada', 'A receber', t]), ...st.tx.map((t) => ['Gasto', 'Pago', t]), ...st.aPagar.map((t) => ['Gasto', 'A pagar', t])]
    .sort((a, b) => a[2].spent_on.localeCompare(b[2].spent_on));
  for (const [tipo, sit, t] of todos) linhas.push([t.spent_on.split('-').reverse().join('/'), tipo, sit, t.description || '', tipo === 'Gasto' ? catById(t.category_id)?.name || '' : t.payment || '', first(memberById(t.user_id)?.name), tipo === 'Gasto' ? t.payment || '' : '', cardById(t.card_id)?.name || '', t.installment_total > 1 ? `${t.installment_no}/${t.installment_total}` : '', (tipo === 'Gasto' ? -1 : 1) * Number(t.amount)]);
  for (const m of st.moves.filter((x) => x.moved_on.slice(0, 7) === st.month)) { const g = st.goals.find((x) => x.id === m.goal_id); linhas.push([m.moved_on.split('-').reverse().join('/'), 'Meta', Number(m.amount) > 0 ? 'Guardado' : 'Retirado', m.note || '', g ? g.name : '', first(memberById(m.user_id)?.name), '', '', '', -Number(m.amount)]); }
  const cel = (v) => typeof v === 'number' ? v.toFixed(2).replace('.', ',') : /[;"\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v;
  const csv = '﻿' + linhas.map((l) => l.map(cel).join(';')).join('\r\n');
  const nome = `conte-comigo-${st.month}.csv`;
  const file = new File([csv], nome, { type: 'text/csv' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: nome }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  toast('Planilha baixada ✓');
}

/* ---------- lançamento por voz ---------- */
// PARSER-INICIO
const semAcento = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const NUMS = { zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezasseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, trezentas: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900 };
const MOEDA = ['reais', 'real', 'conto', 'contos', 'pila', 'pilas', 'pau', 'paus'];
const DIAS_SEM = { domingo: 0, segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6 };
const PARA_TIRAR = new Set(['recebi', 'ganhei', 'entrou', 'entrada', 'caiu', 'gastei', 'gasto', 'paguei', 'pago', 'comprei', 'compra', 'lanca', 'lancar', 'lance', 'lancamento', 'anota', 'anotar', 'anote', 'coloca', 'colocar', 'coloque', 'bota', 'registra', 'registrar', 'valor', 'total', 'foi', 'deu', 'ficou', 'r$', 'centavos', 'centavo', 'feira', 'pelo', 'pela', 'via', 'cartao', 'meu', 'minha']);
const CONECTIVOS = new Set(['de', 'do', 'da', 'dos', 'das', 'no', 'na', 'nos', 'nas', 'em', 'com', 'o', 'a', 'os', 'as', 'e', 'um', 'uma', 'pra', 'para', 'por', 'ao', 'que', 'eu', 'agora', 'aqui', 'hoje', 'ontem']);
const KW_CAT = [
  ['alimentacao fora', 'cafeteria cafe cafezinho padaria lanche lanchonete restaurante almoco jantar janta pizza pizzaria hamburguer hamburgueria burger ifood sorvete sorveteria acai bar boteco cerveja chopp churrasco churrascaria sushi japones marmita marmitex salgado pastel pastelaria delivery doceria doce coxinha espetinho temaki esfiha habibs mcdonalds mc bk subway starbucks pao'],
  ['mercado', 'mercado supermercado mercadinho feira hortifruti sacolao acougue atacadao assai carrefour atacado verdura frutas'],
  ['transporte', 'uber 99 taxi gasolina combustivel posto etanol alcool diesel estacionamento pedagio onibus metro oficina mecanico lavagem lavajato ipva pneu'],
  ['saude', 'farmacia drogaria remedio remedios medico consulta exame exames dentista hospital laboratorio psicologo fisioterapia fisio'],
  ['contas fixas', 'luz energia agua internet telefone celular gas netflix spotify streaming assinatura condominio aluguel'],
  ['casa', 'casa limpeza reforma material construcao moveis movel utensilios decoracao jardim'],
  ['filhos', 'escola fralda fraldas brinquedo creche pediatra bebe'],
  ['lazer', 'cinema show teatro passeio parque ingresso ingressos festa balada clube'],
  ['compras', 'roupa roupas sapato tenis loja shopping presente amazon shopee magalu shein mercadolivre'],
  ['educacao', 'curso livro livros faculdade mensalidade apostila'],
  ['viagem', 'hotel passagem passagens pousada airbnb viagem hospedagem'],
];
const isNumTok = (n) => /^\d{1,3}(\.\d{3})+(,\d{1,2})?$|^\d+([.,]\d{1,2})?$/.test(n);
const numVal = (n) => { if (/^\d{1,3}(\.\d{3})+/.test(n) && !/\.\d{1,2}$/.test(n)) n = n.replace(/\./g, ''); return Number(n.replace(/\.(?=\d{3})/g, '').replace(',', '.')); };

// ctx: { hoje:'AAAA-MM-DD', cats:[{id,name}], cards:[{id,name,bank,kind}], historico:[{description,category_id}] }
function interpretaFala(texto, ctx) {
  const prep = String(texto || '').replace(/r\$\s*/gi, ' R$ ').replace(/(\d)\s*x\b/gi, '$1 x').replace(/(\d)(reais|real)\b/gi, '$1 $2');
  let toks = prep.split(/\s+/).map((o) => o.replace(/^[,;:!?."'“”()]+|[,;:!?."'“”()]+$/g, '')).filter(Boolean).map((o) => ({ o, n: semAcento(o) }));
  // "2 mil" -> 2000
  for (let i = 0; i < toks.length - 1; i++) if (isNumTok(toks[i].n) && toks[i + 1].n === 'mil') { toks[i].n = String(numVal(toks[i].n) * 1000); toks[i].o += ' mil'; toks[i + 1].used = true; }
  toks = toks.filter((t) => !t.used);
  // números por extenso viram dígitos ("cento e vinte" -> 120)
  const out = [];
  for (let i = 0; i < toks.length;) {
    if (!(toks[i].n in NUMS) && toks[i].n !== 'mil') { out.push(toks[i++]); continue; }
    let j = i, run = [];
    while (j < toks.length && ((toks[j].n in NUMS) || toks[j].n === 'mil' || (toks[j].n === 'e' && run.length && j + 1 < toks.length && ((toks[j + 1].n in NUMS) || toks[j + 1].n === 'mil')))) { run.push(toks[j]); j++; }
    const nums = run.filter((t) => t.n !== 'e');
    const prox = toks[j]?.n;
    if (nums.length === 1 && (nums[0].n === 'um' || nums[0].n === 'uma') && !MOEDA.includes(prox) && prox !== 'mil') { out.push(...run); i = j; continue; }
    let total = 0, cur = 0;
    for (const t of nums) { if (t.n === 'mil') { total += (cur || 1) * 1000; cur = 0; } else cur += NUMS[t.n]; }
    out.push({ o: run.map((t) => t.o).join(' '), n: String(total + cur), extenso: true });
    i = j;
  }
  toks = out;
  const ehEntrada = toks.slice(0, 3).some((t) => ['recebi', 'ganhei', 'entrou', 'entrada', 'caiu', 'receber'].includes(t.n));
  const r = { entrada: ehEntrada, valor: null, data: ctx.hoje, dataTxt: null, pagto: null, cartao: null, parcelas: 1, categoria: null, descricao: '' };
  const N = (i) => toks[i]?.n;

  // data
  const [hy, hm, hd] = ctx.hoje.split('-').map(Number);
  const hojeD = new Date(Date.UTC(hy, hm - 1, hd));
  const isoOf = (d) => d.toISOString().slice(0, 10);
  const menosDias = (k) => isoOf(new Date(hojeD.getTime() - k * 864e5));
  for (let i = 0; i < toks.length; i++) {
    const n = N(i);
    if (n === 'hoje') { r.data = ctx.hoje; r.dataTxt = 'hoje'; toks[i].used = true; }
    else if (n === 'anteontem' || (n === 'antes' && N(i + 1) === 'de' && N(i + 2) === 'ontem')) { r.data = menosDias(2); r.dataTxt = 'anteontem'; toks[i].used = true; if (n === 'antes') { toks[i + 1].used = toks[i + 2].used = true; } }
    else if (n === 'ontem' && !toks[i].used) { r.data = menosDias(1); r.dataTxt = 'ontem'; toks[i].used = true; }
    else if (n.replace(/-?feira$/, '') in DIAS_SEM && (i === 0 || ['na', 'no', 'de', 'dessa', 'desta', 'ultima', 'ultimo', 'passada', 'passado'].includes(N(i - 1)) || i > 0)) {
      const alvo = DIAS_SEM[n.replace(/-?feira$/, '')];
      let k = (hojeD.getUTCDay() - alvo + 7) % 7;
      r.data = menosDias(k); r.dataTxt = n.replace(/-?feira$/, ''); toks[i].used = true;
      if (N(i + 1) === 'feira') toks[i + 1].used = true;
      if (['passada', 'passado'].includes(N(i + 1))) { if (k === 0) r.data = menosDias(7); toks[i + 1].used = true; }
    } else if (n === 'dia' && isNumTok(N(i + 1)) && numVal(N(i + 1)) >= 1 && numVal(N(i + 1)) <= 31 && !MOEDA.includes(N(i + 2))) {
      const d = numVal(N(i + 1));
      let m0 = hm - 1, y = hy;
      if (d > hd) { m0 -= 1; if (m0 < 0) { m0 = 11; y -= 1; } }
      r.data = isoD(y, m0, d); r.dataTxt = 'dia ' + d; toks[i].used = toks[i + 1].used = true;
    } else if (/^\d{1,2}\/\d{1,2}(\/\d{2,4})?$/.test(n)) {
      const [d, m, yy] = n.split('/').map(Number);
      let y = yy ? (yy < 100 ? 2000 + yy : yy) : hy;
      if (!yy && (m > hm || (m === hm && d > hd))) y -= 1;
      r.data = isoD(y, m - 1, d); r.dataTxt = n; toks[i].used = true;
    }
  }
  // parcelas: "em 3 vezes", "3x", "parcelado em 3"
  for (let i = 0; i < toks.length; i++) {
    if (toks[i].used) continue;
    const n = N(i);
    if (isNumTok(n) && ['vezes', 'vez', 'x', 'parcelas', 'parcela'].includes(N(i + 1))) { r.parcelas = Math.min(24, Math.max(1, Math.round(numVal(n)))); toks[i].used = toks[i + 1].used = true; }
    else if (/^\d+x$/.test(n)) { r.parcelas = Math.min(24, Number(n.slice(0, -1))); toks[i].used = true; }
    else if (/^parcel/.test(n)) { toks[i].used = true; if (N(i + 1) === 'em' && isNumTok(N(i + 2))) { r.parcelas = Math.min(24, Math.round(numVal(N(i + 2)))); toks[i + 1].used = toks[i + 2].used = true; } }
    else if (n === 'vista' && N(i - 1) === 'a') { toks[i].used = toks[i - 1].used = true; }
  }
  // valor
  let idxValor = -1;
  for (let i = 0; i < toks.length; i++) if (!toks[i].used && isNumTok(N(i)) && (N(i - 1) === 'r$' || MOEDA.includes(N(i + 1)))) { idxValor = i; break; }
  if (idxValor < 0) for (let i = 0; i < toks.length; i++) if (!toks[i].used && isNumTok(N(i)) && !(N(i + 1) || '').startsWith('centavo')) { idxValor = i; break; }
  if (idxValor >= 0) {
    r.valor = numVal(N(idxValor)); toks[idxValor].used = true;
    let j = idxValor + 1;
    if (MOEDA.includes(N(j))) toks[j++].used = true;
    if (N(j) === 'e' && isNumTok(N(j + 1)) && numVal(N(j + 1)) < 100 && !(N(j + 2) in { vezes: 1, x: 1 })) { r.valor += numVal(N(j + 1)) / 100; toks[j].used = toks[j + 1].used = true; if ((N(j + 2) || '').startsWith('centavo')) toks[j + 2].used = true; }
  } else {
    const c = toks.findIndex((t, i) => !t.used && isNumTok(t.n) && (N(i + 1) || '').startsWith('centavo'));
    if (c >= 0) { r.valor = numVal(N(c)) / 100; toks[c].used = toks[c + 1].used = true; }
  }
  if (r.valor != null) r.valor = Math.round(r.valor * 100) / 100;
  // pagamento e cartão
  for (let i = 0; i < toks.length; i++) {
    const n = N(i);
    if (n === 'pix') { r.pagto = 'Pix'; toks[i].used = true; }
    else if (n === 'dinheiro' || n === 'especie') { r.pagto = 'Dinheiro'; toks[i].used = true; }
    else if (n === 'debito') { r.pagto = 'Débito'; toks[i].used = true; }
    else if (n === 'credito') { if (r.pagto !== 'Débito') r.pagto = 'Crédito'; toks[i].used = true; }
    else if (n === 'boleto') { r.pagto = 'Boleto'; toks[i].used = true; }
    else if (n === 'cartao') { if (!r.pagto) r.pagto = 'Crédito'; toks[i].used = true; }
  }
  const generico = new Set(['cartao', 'banco', 'credito', 'debito', 'conta', 'card', 'black', 'gold', 'platinum']);
  for (const c of ctx.cards || []) {
    const pals = new Set(semAcento(`${c.bank || ''} ${c.name || ''}`).split(/[^a-z0-9]+/).filter((p) => p.length >= 2 && !generico.has(p) && !(ctx.nomes || []).includes(p)));
    const i = toks.findIndex((t) => !t.used && pals.has(t.n));
    if (i >= 0) { r.cartao = c.id; toks[i].used = true; if (!r.pagto || r.pagto === 'Crédito' || r.pagto === 'Débito') r.pagto = c.kind === 'debito' ? 'Débito' : (r.pagto || 'Crédito'); break; }
  }
  if (r.parcelas > 1 && !r.pagto) r.pagto = 'Crédito';
  // descrição = o que sobrou
  let resto = toks.filter((t) => !t.used && !PARA_TIRAR.has(t.n) && !MOEDA.includes(t.n));
  while (resto.length && CONECTIVOS.has(resto[0].n)) resto.shift();
  while (resto.length && CONECTIVOS.has(resto[resto.length - 1].n)) resto.pop();
  resto = resto.filter((t, i, a) => !(CONECTIVOS.has(t.n) && a[i + 1] && CONECTIVOS.has(a[i + 1].n)));
  let desc = resto.map((t) => t.o).join(' ').replace(/\s+/g, ' ').trim();
  r.descricao = desc ? desc[0].toUpperCase() + desc.slice(1) : '';
  if (r.entrada) {
    const pal = new Set(toks.map((t) => t.n));
    r.tipoEnt = pal.has('salario') ? 'Salário' : pal.has('pix') ? 'Pix recebido' : [...pal].some((p) => /^vend/.test(p)) ? 'Venda' : [...pal].some((p) => /^reembols/.test(p)) ? 'Reembolso' : 'Extra';
    if (r.pagto === 'Pix') r.pagto = null;
    return r;
  }
  // categoria: nome falado > histórico > palavras-chave
  const dn = semAcento(r.descricao);
  const palavras = toks.map((t) => t.n);
  const cats = ctx.cats || [];
  const porNome = cats.find((c) => { const cn = semAcento(c.name); return (' ' + palavras.join(' ') + ' ').includes(' ' + cn + ' '); });
  if (porNome) r.categoria = porNome.id;
  if (!r.categoria && dn) {
    const h = (ctx.historico || []).find((x) => semAcento(x.description).replace(/\s*\(\d+\/\d+\)$/, '').trim() === dn)
      || (ctx.historico || []).find((x) => { const hd = semAcento(x.description); return hd.split(/\s+/)[0] === dn.split(/\s+/)[0] && dn.split(/\s+/)[0].length >= 4; });
    if (h && cats.some((c) => c.id === h.category_id)) r.categoria = h.category_id;
  }
  if (!r.categoria) {
    const set = new Set(dn.split(/[^a-z0-9]+/));
    for (const [nome, kws] of KW_CAT) {
      if (kws.split(' ').some((k) => set.has(k))) { const c = cats.find((x) => semAcento(x.name) === nome) || cats.find((x) => semAcento(x.name).includes(nome.split(' ')[0])); if (c) { r.categoria = c.id; break; } }
    }
  }
  return r;
}
// PARSER-FIM

const voz = { rec: null, ouvindo: false, parse: null, timer: null, cont: 0, historico: null, falou: false };
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
async function carregaHistorico() {
  if (voz.historico) return;
  const { data } = await sb.from('expenses').select('description,category_id').not('category_id', 'is', null).not('description', 'is', null).order('created_at', { ascending: false }).limit(500);
  voz.historico = data || [];
  atualizaVoz();
}
function ctxVoz() {
  return { hoje: hojeISO(), cats: st.cats, cards: st.cards, historico: voz.historico || [], nomes: st.members.map((m) => semAcento(first(m.name))) };
}
function cancelaAuto() {
  if (voz.timer) { clearInterval(voz.timer); voz.timer = null; }
  const p = voz.parse;
  $('#vSave').textContent = 'Lançar';
  $('#vSave').disabled = !(p && p.valor > 0);
}
function atualizaVoz() {
  const txt = $('#vText').value.trim();
  const p = voz.parse = txt ? interpretaFala(txt, ctxVoz()) : null;
  if (!voz.timer) $('#vSave').disabled = !(p && p.valor > 0);
  if (!p) { $('#vPrev').innerHTML = ''; return; }
  const c = catById(p.categoria), k = cardById(p.cartao), eu = memberById(st.user.id);
  if (p.entrada) {
    $('#vPrev').innerHTML = `<div class="vprev"><div class="top2"><div class="emoji" style="background:#e3f5ef">${iconeEnt(p.tipoEnt)}</div><div class="mid"><b>${esc(p.descricao || p.tipoEnt)}</b><span class="muted small">entrada para ${esc(first(eu?.name) || 'você')}</span></div><div class="val num inc">${p.valor ? '+ ' + brl(p.valor) : 'R$ ?'}</div></div><div class="tags"><span>📅 ${p.data === hojeISO() ? 'hoje' : ddmm(p.data)}</span><span>${iconeEnt(p.tipoEnt)} ${esc(p.tipoEnt)}</span><span>👤 ${esc(first(eu?.name) || 'você')}</span></div></div>`;
    $('#vErr').textContent = p.valor ? '' : 'Não entendi o valor. Ex.: "recebi 500 reais de aula".';
    return;
  }
  const dataLbl = p.data === hojeISO() ? 'hoje' : p.dataTxt === 'ontem' ? 'ontem' : new Date(p.data + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });
  const tags = [
    `<span>📅 ${esc(dataLbl)}</span>`,
    c ? `<span>${esc(c.emoji)} ${esc(c.name)}</span>` : `<span class="warn">🏷️ sem categoria</span>`,
    p.pagto ? `<span>${esc(k ? '💳 ' + k.name : p.pagto)}${p.parcelas > 1 ? ' · ' + p.parcelas + 'x' : ''}</span>` : '',
    `<span>👤 ${esc(first(eu?.name) || 'você')}</span>`,
  ].join('');
  $('#vPrev').innerHTML = `<div class="vprev"><div class="top2"><div class="emoji">${c ? esc(c.emoji) : '🎙️'}</div><div class="mid"><b>${esc(p.descricao || c?.name || 'Gasto')}</b><span class="muted small">vai para a conta de ${esc(first(eu?.name) || 'você')}</span></div><div class="val num" style="${p.valor ? '' : 'color:var(--bad)'}">${p.valor ? brl(p.valor) : 'R$ ?'}</div></div><div class="tags">${tags}</div></div>`;
  $('#vErr').textContent = p.valor ? '' : 'Não entendi o valor. Fale de novo, ex.: "cafeteria 100 reais".';
}
function preencheTx(p) {
  openTx(null, false);
  tx.who = st.user.id;
  tx.cat = p.categoria || null;
  $('#tAmount').value = p.valor ? fmtIn(p.valor) : '';
  $('#tDesc').value = p.descricao || catById(p.categoria)?.name || '';
  $('#tDate').value = p.data || hojeISO();
  if (p.pagto) escolhePagto(p.pagto);
  if (p.cartao) tx.card = p.cartao;
  tx.parc = p.pagto === 'Crédito' ? (p.parcelas || 1) : 1;
  drawTxChips();
}
async function lancaVoz() {
  cancelaAuto();
  const p = voz.parse; if (!p || !(p.valor > 0)) return;
  if (p.entrada) {
    Object.assign(ent, { id: null, kind: p.tipoEnt, who: st.user.id, pend: false, rep: false, orig: null });
    $('#eAmount').value = fmtIn(p.valor); $('#eDesc').value = p.descricao || ''; $('#eDate').value = p.data;
    const ok = await saveEnt('voz');
    if (!ok) { const e = $('#eErr').textContent; closeSheets(); setTimeout(() => { openEnt(null, { valor: p.valor, descricao: p.descricao, data: p.data, kind: p.tipoEnt }); $('#eErr').textContent = e; }, 250); }
    return;
  }
  preencheTx(p);
  const btn = $('#vSave'); btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
  const ok = await saveTx('voz');
  btn.disabled = false; btn.textContent = 'Lançar';
  if (!ok) { const e = $('#tErr').textContent; closeSheets(); setTimeout(() => { openSheet('#sheetTx'); $('#tErr').textContent = e; }, 250); }
}
function autoLanca() {
  const p = voz.parse; if (!p || !(p.valor > 0)) return;
  voz.cont = 3;
  const btn = $('#vSave'); btn.disabled = false;
  const tick = () => { btn.textContent = `Lançando em ${voz.cont}… (toque para lançar já)`; };
  tick();
  voz.timer = setInterval(() => { voz.cont--; if (voz.cont <= 0) { clearInterval(voz.timer); voz.timer = null; lancaVoz(); } else tick(); }, 1000);
}
function semReconhecimento(msg) {
  $('#vStatus').textContent = msg || 'Dite pelo teclado';
  $('#vHelp').innerHTML = `<div class="hint">Toque na caixa acima e depois no <b>🎙️ microfone do teclado</b> (canto de baixo) para ditar. Ex.: <i>"cafeteria 100 reais hoje"</i>. Depois toque em <b>Lançar</b>.</div>`;
  setTimeout(() => $('#vText').focus(), 300);
}
function ouvir() {
  cancelaAuto();
  if (voz.ouvindo) { try { voz.rec.stop(); } catch { } return; }
  if (!SR) { semReconhecimento('Neste aparelho, use o ditado do teclado'); return; }
  const rec = voz.rec = new SR();
  rec.lang = 'pt-BR'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
  voz.falou = false;
  rec.onstart = () => { voz.ouvindo = true; $('#vMic').classList.add('on'); $('#vStatus').textContent = 'Ouvindo… fale o gasto'; $('#vHelp').innerHTML = ''; };
  rec.onresult = (e) => {
    let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
    $('#vText').value = t; voz.falou = true; atualizaVoz();
  };
  rec.onerror = (e) => {
    voz.ouvindo = false; $('#vMic').classList.remove('on');
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') semReconhecimento('Microfone não liberado para o app');
    else if (e.error === 'no-speech') $('#vStatus').textContent = 'Não ouvi nada. Toque e fale de novo.';
    else if (e.error !== 'aborted') semReconhecimento('Não consegui ouvir agora');
  };
  rec.onend = () => {
    voz.ouvindo = false; $('#vMic').classList.remove('on');
    if (voz.falou) {
      atualizaVoz();
      $('#vStatus').textContent = voz.parse?.valor ? 'Entendi! Confira abaixo' : 'Toque no microfone para falar de novo';
      if (voz.parse?.valor) autoLanca();
    } else if (!/microfone|teclado|ouvir/i.test($('#vStatus').textContent)) $('#vStatus').textContent = 'Toque no microfone e fale';
  };
  try { rec.start(); } catch { semReconhecimento(); }
}
function abreVoz() {
  $('#vText').value = ''; $('#vErr').textContent = ''; $('#vPrev').innerHTML = ''; $('#vHelp').innerHTML = '';
  $('#vStatus').textContent = 'Toque no microfone e fale';
  voz.parse = null; cancelaAuto();
  openSheet('#sheetVoz');
  carregaHistorico();
  ouvir(); // começa a ouvir já no mesmo toque
}
$('#micFab').onclick = abreVoz;
$('#vMic').onclick = ouvir;
$('#vText').addEventListener('input', () => { cancelaAuto(); atualizaVoz(); });
$('#vText').addEventListener('focus', cancelaAuto);
$('#vSave').onclick = lancaVoz;
$('#vEdit').onclick = () => {
  cancelaAuto(); if (voz.ouvindo) try { voz.rec.abort(); } catch { }
  const p = voz.parse || { data: hojeISO() };
  if (p.entrada) { closeSheets(); setTimeout(() => openEnt(null, { valor: p.valor, descricao: p.descricao, data: p.data, kind: p.tipoEnt }), 250); return; }
  preencheTx(p);
  closeSheets(); setTimeout(() => openSheet('#sheetTx'), 250);
};
$('#sheetVoz [data-close]').addEventListener('click', () => { cancelaAuto(); if (voz.ouvindo) try { voz.rec.abort(); } catch { } });
$('#ov').addEventListener('click', () => { cancelaAuto(); if (voz.ouvindo) try { voz.rec.abort(); } catch { } });

/* ---------- categoria ---------- */
let catEdit = null, catEmoji = '🏷️';
function openCat(c) {
  catEdit = c; catEmoji = c?.emoji || '📦';
  $('#cTitle').textContent = c ? 'Editar categoria' : 'Nova categoria';
  $('#cName').value = c?.name || ''; $('#cBudget').value = c?.budget ? fmtIn(c.budget) : '';
  $('#cDel').classList.toggle('hide', !c); $('#cErr').textContent = '';
  drawEmojis(); openSheet('#sheetCat');
}
function drawEmojis() { $('#cEmojis').innerHTML = EMOJIS.map((e) => `<button type="button" class="${e === catEmoji ? 'on' : ''}" data-e="${e}">${e}</button>`).join(''); }
$('#cEmojis').onclick = (e) => { const b = e.target.closest('[data-e]'); if (b) { catEmoji = b.dataset.e; drawEmojis(); } };
$('#cSave').onclick = async () => {
  const name = $('#cName').value.trim(); const bTxt = $('#cBudget').value.trim();
  const budget = bTxt ? parseBRL(bTxt) : null;
  if (name.length < 2) { $('#cErr').textContent = 'Dê um nome à categoria.'; return; }
  if (bTxt && (budget == null || budget < 0)) { $('#cErr').textContent = 'Orçamento inválido.'; return; }
  const row = { name, emoji: catEmoji, budget };
  const { error } = catEdit ? await sb.from('categories').update(row).eq('id', catEdit.id)
    : await sb.from('categories').insert({ ...row, household_id: st.me.household_id, sort: st.cats.length });
  if (error) { $('#cErr').textContent = 'Não consegui salvar.'; return; }
  toast('Categoria salva ✓'); closeSheets(); reloadAll();
};
$('#cDel').onclick = async () => {
  if (!confirm(`Remover "${catEdit.name}"? Os gastos já lançados continuam, só a categoria some da lista.`)) return;
  const { error } = await sb.from('categories').update({ archived: true }).eq('id', catEdit.id);
  if (error) { toast('Não consegui remover.'); return; }
  toast('Categoria removida'); closeSheets(); reloadAll();
};

/* ---------- cartões ---------- */
function renderCartoes() {
  $('#cardsList').innerHTML = st.cards.length ? st.cards.map((c) => {
    const dono = first(memberById(c.owner_id)?.name);
    const head = `<div class="h"><div><b>${esc(c.name)}</b><span>${esc([dono, c.last4 ? '•••• ' + c.last4 : ''].filter(Boolean).join(' · '))}</span></div><span class="tag">${c.kind === 'debito' ? 'DÉBITO' : c.kind === 'credito' ? 'CRÉDITO' : 'CRÉDITO E DÉBITO'}</span></div>`;
    if (!isCredit(c)) {
      const [ini, fim] = monthRange(hojeISO().slice(0, 7));
      const deb = st.cardTx.filter((t) => t.card_id === c.id && t.spent_on >= ini && t.spent_on < fim).reduce((a, t) => a + Number(t.amount), 0);
      return `<div class="ccard" style="background:${esc(c.color)}" data-card="${c.id}">${head}<div class="inv"><div><small>Gasto este mês</small><b class="num">${brl(deb)}</b></div><div><small>${c.kind === 'debito' ? 'Débito em conta' : 'Toque para informar'}</small><b>${c.kind === 'debito' ? '—' : 'fechamento'}</b></div></div></div>`;
    }
    const r = resumoCartao(c);
    const usado = r.totFechada + r.totAberta + r.futuras;
    const lim = Number(c.credit_limit || 0);
    return `<div class="ccard" style="background:${esc(c.color)}" data-inv="${c.id}">${head}
      <div class="inv">
        ${r.fechada && r.totFechada > 0 ? `<div><small>Fechada · vence ${ddmm(r.fechada)}</small><b class="num">${brl(r.totFechada)}</b></div>` : ''}
        <div><small>Aberta · vence ${ddmm(r.aberta)}</small><b class="num">${brl(r.totAberta)}</b></div>
        <div><small>Próximas faturas</small><b class="num">${brl(r.futuras)}</b></div>
        ${!(r.fechada && r.totFechada > 0) ? `<div><small>Fecha em</small><b>${ddmm(r.fechaEm)}</b></div>` : ''}
      </div>
      ${lim ? `<div class="lim">Limite usado ${brl(usado)} de ${brl(lim)}<div class="bar"><i style="width:${Math.min(100, usado / lim * 100)}%"></i></div></div>` : ''}
    </div>`;
  }).join('') : `<div class="empty"><div class="e">💳</div>Nenhum cartão ainda.<br>Cadastre os cartões de vocês para separar os gastos e acompanhar as faturas.</div>`;
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-inv]'); if (a) { openInv(cardById(a.dataset.inv)); return; }
  const k = e.target.closest('[data-card]'); if (k && !k.closest('.sheet')) openCard(cardById(k.dataset.card));
});
$('#addCardBtn').onclick = () => openCard(null);
$('#addCardBtn2').onclick = () => openCard(null);

let cardEdit = null, cardReturnToTx = false;
const kf = { owner: null, kind: 'credito', color: CORES_CARTAO[8] };
function drawCardForm() {
  $('#kOwner').innerHTML = st.members.map((m) => `<button type="button" class="${kf.owner === m.user_id ? 'on' : ''}" data-o="${m.user_id}">${esc(first(m.name))}</button>`).join('');
  $$('#kKind button').forEach((b) => b.classList.toggle('on', b.dataset.k === kf.kind));
  $('#kCredit').classList.toggle('hide', kf.kind === 'debito');
  $('#kColors').innerHTML = CORES_CARTAO.map((c) => `<button type="button" class="${kf.color === c ? 'on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('');
}
$('#kOwner').onclick = (e) => { const b = e.target.closest('[data-o]'); if (b) { kf.owner = b.dataset.o; drawCardForm(); } };
$('#kKind').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { kf.kind = b.dataset.k; drawCardForm(); } };
$('#kColors').onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) { kf.color = b.dataset.c; drawCardForm(); } };
$('#kBank').addEventListener('change', () => {
  const b = $('#kBank').value.trim(); const cor = COR_BANCO[b.toLowerCase()];
  if (cor && !cardEdit) kf.color = cor;
  if (!$('#kName').value.trim() && b) $('#kName').value = `${b} ${first(memberById(kf.owner)?.name) || ''}`.trim();
  drawCardForm();
});
function openCard(c, kind) {
  cardEdit = c || null;
  Object.assign(kf, { owner: c?.owner_id || st.user.id, kind: c?.kind || kind || 'credito', color: c?.color || CORES_CARTAO[8] });
  $('#kTitle').textContent = c ? 'Editar cartão' : 'Novo cartão';
  $('#kBank').value = c?.bank || ''; $('#kName').value = c?.name || '';
  $('#kClose').value = c?.closing_day || ''; $('#kDue').value = c?.due_day || '';
  $('#kLimit').value = c?.credit_limit ? fmtIn(c.credit_limit) : ''; $('#kLast4').value = c?.last4 || '';
  $('#kErr').textContent = ''; $('#kDel').classList.toggle('hide', !c);
  drawCardForm();
  $('#ov').classList.add('on'); $('#sheetCard').classList.add('on'); document.body.style.overflow = 'hidden';
}
function closeCardSheet() {
  $('#sheetCard').classList.remove('on');
  if (!$$('.sheet.on').length) closeSheets();
}
$('#sheetCard [data-close]').onclick = () => { cardReturnToTx = false; closeCardSheet(); };
$('#kSave').onclick = async () => {
  const name = $('#kName').value.trim() || $('#kBank').value.trim();
  const err = $('#kErr'); err.textContent = '';
  if (name.length < 2) { err.textContent = 'Dê um nome ao cartão.'; return; }
  const fecha = parseInt($('#kClose').value, 10), vence = parseInt($('#kDue').value, 10);
  if (kf.kind !== 'debito' && (!(fecha >= 1 && fecha <= 31) || !(vence >= 1 && vence <= 31))) { err.textContent = 'Informe o dia de fechamento e o de vencimento (1 a 31).'; return; }
  const lt = $('#kLimit').value.trim(); const lim = lt ? parseBRL(lt) : null;
  if (lt && lim == null) { err.textContent = 'Limite inválido.'; return; }
  const row = { name, bank: $('#kBank').value.trim() || null, owner_id: kf.owner, kind: kf.kind, closing_day: kf.kind === 'debito' ? null : fecha, due_day: kf.kind === 'debito' ? null : vence, credit_limit: kf.kind === 'debito' ? null : lim, last4: ($('#kLast4').value.replace(/\D/g, '') || null), color: kf.color };
  const res = cardEdit ? await sb.from('cards').update(row).eq('id', cardEdit.id).select().single()
    : await sb.from('cards').insert({ ...row, household_id: st.me.household_id }).select().single();
  if (res.error) { err.textContent = 'Não consegui salvar o cartão.'; return; }
  toast('Cartão salvo ✓');
  await loadBase();
  if (cardReturnToTx && !cardEdit) { cardReturnToTx = false; tx.card = res.data.id; saveLastCard(tx.pay, res.data.id); closeCardSheet(); drawTxChips(); return; }
  closeSheets(); reloadAll();
};
$('#kDel').onclick = async () => {
  if (!confirm(`Remover o cartão "${cardEdit.name}"? Os gastos já lançados continuam.`)) return;
  const { error } = await sb.from('cards').update({ archived: true }).eq('id', cardEdit.id);
  if (error) { toast('Não consegui remover.'); return; }
  toast('Cartão removido'); closeSheets(); reloadAll();
};

/* ---------- fatura ---------- */
const inv = { card: null, venc: null };
function openInv(c) {
  if (!c) return;
  if (!isCredit(c)) { openCard(c); return; }
  inv.card = c; const r = resumoCartao(c); inv.venc = r.fechada && r.totFechada > 0 ? r.fechada : r.aberta;
  drawInv(); openSheet('#sheetInv');
}
function drawInv() {
  const c = inv.card, v = inv.venc, hoje = hojeISO();
  const ts = (faturas(c).get(v) || []).slice().sort((a, b) => b.spent_on.localeCompare(a.spent_on));
  const tot = ts.reduce((a, t) => a + Number(t.amount), 0);
  const fecha = fechamentoDe(v, c);
  const status = v < hoje ? 'vencida/paga' : fecha <= hoje ? 'fechada' : vencimentoDe(hoje, c) === v ? 'aberta' : 'futura';
  $('#iTitle').textContent = c.name;
  $('#iLbl').textContent = `Fatura ${status} · vence ${ddmm(v)}/${v.slice(2, 4)}`;
  $('#iTot').textContent = brl(tot);
  $('#iSub').textContent = `fecha ${ddmm(fecha)} · ${ts.length} lançamento${ts.length === 1 ? '' : 's'}`;
  $('#iList').innerHTML = ts.length ? ts.map(txRow).join('') : `<div class="empty">Nada nesta fatura.</div>`;
}
const shiftVenc = (k) => { const [y, m] = inv.venc.split('-').map(Number); inv.venc = isoD(y, m - 1 + k, inv.card.due_day); drawInv(); };
$('#iPrev').onclick = () => shiftVenc(-1);
$('#iNext').onclick = () => shiftVenc(1);
$('#iEdit').onclick = () => { const c = inv.card; closeSheets(); setTimeout(() => openCard(c), 250); };
$('#iImp').onclick = () => { const c = inv.card; closeSheets(); setTimeout(() => openImp(c), 250); };

/* ---------- importar print da fatura ---------- */
const imp = { card: null, who: null, rows: [], total: null };
const normTxt = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\(\d+\/\d+\)/, '').replace(/[^a-z0-9]/g, '').slice(0, 14);
function openImp(c) {
  imp.card = c?.id || (st.cards.length === 1 ? st.cards[0].id : null);
  imp.who = cardById(imp.card)?.owner_id || st.user.id;
  imp.rows = []; imp.total = null;
  $('#mErr').textContent = ''; $('#mInfo').innerHTML = '';
  $('#mTxt').textContent = 'Escolher prints';
  drawImp(); openSheet('#sheetImp');
}
$('#impOpen').onclick = () => openImp(null);
function marcaDuplicados() {
  const k = imp.card;
  for (const r of imp.rows) {
    const cents = Math.round(r.valor * 100);
    r.dup = st.cardTx.some((t) => t.card_id === k && Math.round(Number(t.amount) * 100) === cents && (
      r.parcela_total > 1 ? (t.installment_total === r.parcela_total && t.installment_no === r.parcela_atual && normTxt(t.description) === normTxt(r.descricao)) : t.spent_on === r.data));
    if (r.dup) r.sel = false;
  }
}
function drawImp() {
  $('#mCards').innerHTML = st.cards.length ? st.cards.map((c) => `<button type="button" class="chip ${imp.card === c.id ? 'on' : ''}" data-k="${c.id}"><span style="width:14px;height:14px;border-radius:4px;background:${esc(c.color)};display:inline-block"></span>${esc(c.name)}</button>`).join('') + `<button type="button" class="chip" data-k="novo">+ Novo cartão</button>`
    : `<button type="button" class="chip" data-k="novo">+ Cadastrar o cartão primeiro</button>`;
  $('#mWho').innerHTML = st.members.map((m) => `<button type="button" class="${imp.who === m.user_id ? 'on' : ''}" data-w="${m.user_id}">${esc(first(m.name))}</button>`).join('');
  const rows = imp.rows;
  $('#mList').classList.toggle('hide', !rows.length);
  $('#mSave').classList.toggle('hide', !rows.length);
  $('#mFutWrap').classList.toggle('hide', !rows.some((r) => r.parcela_total > 1 && r.parcela_atual < r.parcela_total));
  if (!rows.length) return;
  const catOpts = (sel) => `<option value="">Sem categoria</option>` + st.cats.map((c) => `<option value="${c.id}" ${sel === c.id ? 'selected' : ''}>${esc(c.emoji)} ${esc(c.name)}</option>`).join('');
  $('#mList').innerHTML = rows.map((r, i) => `<div class="imp-row ${r.dup ? 'dup' : ''}"><input type="checkbox" data-i="${i}" ${r.sel ? 'checked' : ''}><div class="mid"><div class="t"><b>${esc(r.descricao)}</b><span class="num">${brl(r.valor)}</span></div><div class="muted small">${ddmm(r.data)}${r.parcela_total > 1 ? ` · parcela ${r.parcela_atual}/${r.parcela_total}` : ''}${r.dup ? '<span class="badge">já lançado</span>' : ''}</div><select data-c="${i}">${catOpts(r.cat)}</select></div></div>`).join('');
  const sel = rows.filter((r) => r.sel);
  const tot = sel.reduce((a, r) => a + r.valor, 0);
  const dups = rows.filter((r) => r.dup).length;
  $('#mInfo').innerHTML = `<div class="hint">${rows.length} lançamentos lidos${dups ? ` · ${dups} já estavam no app` : ''}.<br>Selecionados: <b>${sel.length}</b> · ${brl(tot)}${imp.total ? `<br>Total da fatura no print: ${brl(imp.total)}` : ''}</div>`;
  $('#mSave').textContent = sel.length ? `Importar ${sel.length} gasto${sel.length > 1 ? 's' : ''}` : 'Selecione os gastos';
  $('#mSave').disabled = !sel.length;
}
$('#mCards').onclick = (e) => {
  const b = e.target.closest('[data-k]'); if (!b) return;
  if (b.dataset.k === 'novo') { closeSheets(); setTimeout(() => openCard(null, 'credito'), 250); return; }
  imp.card = b.dataset.k; imp.who = cardById(imp.card)?.owner_id || imp.who; marcaDuplicados(); drawImp();
};
$('#mWho').onclick = (e) => { const b = e.target.closest('[data-w]'); if (b) { imp.who = b.dataset.w; drawImp(); } };
$('#mList').addEventListener('change', (e) => {
  const c = e.target.closest('[data-i]'); if (c) { imp.rows[+c.dataset.i].sel = c.checked; drawImp(); return; }
  const s = e.target.closest('[data-c]'); if (s) imp.rows[+s.dataset.c].cat = s.value || null;
});
$('#mPick').onclick = () => { if (!imp.card) { $('#mErr').textContent = 'Escolha primeiro de qual cartão é a fatura.'; return; } $('#mFiles').click(); };
$('#mFiles').onchange = async (e) => {
  const files = [...(e.target.files || [])]; e.target.value = ''; if (!files.length) return;
  const btn = $('#mPick'); btn.disabled = true; $('#mErr').textContent = '';
  const byName = (n) => st.cats.find((x) => x.name === n)?.id || null;
  let lidos = 0;
  try {
    for (let i = 0; i < files.length; i++) {
      $('#mIco').innerHTML = '<span class="spin"></span>';
      $('#mTxt').textContent = files.length > 1 ? `Lendo print ${i + 1} de ${files.length}…` : 'Lendo o print…';
      const dataUrl = await resizeImage(files[i], 2000);
      const { data, error } = await sb.functions.invoke('ler-cupom', { body: { modo: 'fatura', imagem: dataUrl, mime: 'image/jpeg' } });
      if (error) throw new Error('Sem conexão com o servidor.');
      if (data?.error) { $('#mErr').textContent = (files.length > 1 ? `Print ${i + 1}: ` : '') + data.error; continue; }
      const f = data.fatura;
      if (f.total_fatura) imp.total = f.total_fatura;
      for (const t of f.transacoes || []) {
        if (t.tipo !== 'compra' || !(Number(t.valor) > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(t.data || '')) continue;
        const row = { data: t.data, descricao: String(t.descricao || 'Compra').slice(0, 80), valor: Math.round(Number(t.valor) * 100) / 100, parcela_atual: t.parcela_total > 1 ? Math.max(1, t.parcela_atual || 1) : null, parcela_total: t.parcela_total > 1 ? t.parcela_total : null, cat: byName(t.categoria), sel: true };
        if (imp.rows.some((r) => r.data === row.data && Math.round(r.valor * 100) === Math.round(row.valor * 100) && normTxt(r.descricao) === normTxt(row.descricao))) continue;
        imp.rows.push(row); lidos++;
      }
    }
    imp.rows.sort((a, b) => b.data.localeCompare(a.data));
    marcaDuplicados(); drawImp();
    if (lidos) toast(`${lidos} lançamentos lidos ✓ Confira e importe`);
  } catch (ex) { $('#mErr').textContent = ex.message; }
  finally { btn.disabled = false; $('#mIco').textContent = '🖼️'; $('#mTxt').textContent = 'Adicionar mais prints'; }
};
$('#mSave').onclick = async () => {
  const c = cardById(imp.card); if (!c) { $('#mErr').textContent = 'Escolha o cartão.'; return; }
  const sel = imp.rows.filter((r) => r.sel); if (!sel.length) return;
  const fut = $('#mFut').checked; const hoje = hojeISO();
  const pay = c.kind === 'debito' ? 'Débito' : 'Crédito';
  const rows = [], atuais = [];
  for (const r of sel) {
    const base = { household_id: st.me.household_id, user_id: imp.who, created_by: st.user.id, category_id: r.cat, card_id: c.id, payment: pay, source: 'fatura' };
    if (r.parcela_total > 1) {
      const g = crypto.randomUUID ? crypto.randomUUID() : null;
      const nome = r.descricao.replace(/\s*\(?\d+\s*(\/|de)\s*\d+\)?\s*$/i, '').trim();
      // a data do print costuma ser a da compra original; se ficar longe demais no futuro, é a data da parcela atual
      const dataAtual = addMonths(r.data, r.parcela_atual - 1) > addMonths(hoje, 1) ? r.data : addMonths(r.data, r.parcela_atual - 1);
      const ate = fut ? r.parcela_total : r.parcela_atual;
      for (let k = r.parcela_atual; k <= ate; k++) {
        if (k > r.parcela_atual && st.cardTx.some((t) => t.card_id === c.id && t.installment_no === k && t.installment_total === r.parcela_total && normTxt(t.description) === normTxt(nome) && Math.round(Number(t.amount) * 100) === Math.round(r.valor * 100))) continue;
        rows.push({ ...base, amount: r.valor, description: `${nome} (${k}/${r.parcela_total})`, spent_on: addMonths(dataAtual, k - r.parcela_atual), installment_no: k, installment_total: r.parcela_total, installment_group: g });
        if (k === r.parcela_atual) atuais.push(rows.length - 1);
      }
    } else { rows.push({ ...base, amount: r.valor, description: r.descricao, spent_on: r.data }); atuais.push(rows.length - 1); }
  }
  const btn = $('#mSave'); btn.disabled = true; btn.innerHTML = '<span class="spin"></span>';
  const { data, error } = await sb.from('expenses').insert(rows).select('id');
  btn.disabled = false;
  if (error) { $('#mErr').textContent = 'Não consegui importar: ' + error.message; drawImp(); return; }
  toast(`${sel.length} gastos importados ✓${rows.length > sel.length ? ` (+${rows.length - sel.length} parcelas futuras)` : ''}`, 3500);
  const ids = atuais.map((i) => data?.[i]?.id).filter(Boolean);
  if (ids.length) sb.functions.invoke('avisar', { body: { acao: 'gasto', ids } }).catch(() => { });
  closeSheets(); await Promise.all([loadTx(), loadCardTx()]); render();
};

/* ---------- notificações ---------- */
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
async function currentSub() {
  if (!pushSupported()) return null;
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}
const b64 = (s) => { const p = '='.repeat((4 - s.length % 4) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map((c) => c.charCodeAt(0))); };
async function enablePush() {
  if (isIOS && !standalone) { go('ajustes'); toast('Primeiro adicione o app à Tela de Início (veja abaixo).', 4000); return; }
  if (!pushSupported()) { toast('Este navegador não aceita notificações.'); return; }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('Notificações bloqueadas. Libere nos Ajustes do iPhone.', 4000); updatePushUI(); return; }
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID_PUBLIC) });
    const j = sub.toJSON();
    const { error } = await sb.from('push_subscriptions').upsert({ endpoint: j.endpoint, user_id: st.user.id, p256dh: j.keys.p256dh, auth: j.keys.auth, fail_count: 0 });
    if (error) throw error;
    toast('Notificações ativadas ✓');
  } catch (e) { toast('Não consegui ativar: ' + (e.message || e), 4000); }
  updatePushUI(); updatePushBanner();
}
async function unsubscribePush(silent) {
  try { const s = await currentSub(); if (s) { await sb.from('push_subscriptions').delete().eq('endpoint', s.endpoint); await s.unsubscribe(); } } catch { }
  if (!silent) updatePushUI();
}
async function pushActive() {
  if (!pushSupported() || Notification.permission !== 'granted') return false;
  const s = await currentSub(); return !!s;
}
async function updatePushUI() {
  const on = await pushActive();
  $('#pushPill').textContent = on ? 'Ativo' : 'Desligado';
  $('#pushPill').classList.toggle('off', !on);
  $('#pushOn').classList.toggle('hide', on);
  $('#pushTest').classList.toggle('hide', !on);
  let status = on ? 'Você recebe um aviso quando alguém lança um gasto e quando um orçamento chega perto do limite.' : 'Desligadas neste aparelho.';
  let help = '';
  if (!on && isIOS && !standalone) {
    status = 'No iPhone, as notificações só funcionam com o app na Tela de Início.';
    help = `<ol class="steps"><li>Abra este endereço no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li><li>Toque em <b>Adicionar à Tela de Início</b> e depois em <b>Adicionar</b>.</li><li>Abra o <b>Conte Comigo</b> pelo ícone novo, entre na conta e toque em <b>Ativar</b> aqui.</li></ol>`;
  } else if (!on && 'Notification' in window && Notification.permission === 'denied') {
    status = 'As notificações foram bloqueadas.';
    help = `<ol class="steps"><li>Abra os <b>Ajustes</b> do iPhone.</li><li>Toque em <b>Notificações</b> → <b>Conte Comigo</b>.</li><li>Ligue <b>Permitir Notificações</b> e volte aqui.</li></ol>`;
  }
  $('#pushStatus').textContent = status; $('#pushHelp').innerHTML = help;
}
async function updatePushBanner() {
  const on = await pushActive();
  const dispensado = localStorage.getItem('cc-push-dispensado') === '1';
  $('#pushBanner').classList.toggle('hide', on || dispensado || !pushSupported() && !(isIOS && !standalone));
}
$('#pushOn').onclick = enablePush;
$('#pushBannerBtn').onclick = enablePush;
$('#pushTest').onclick = async () => {
  const { data, error } = await sb.functions.invoke('avisar', { body: { acao: 'teste' } });
  if (error || data?.error) { toast(data?.error || 'Falhou. Tente desativar e ativar de novo.', 4000); return; }
  toast('Notificação de teste enviada ✓');
};

/* ---------- início ---------- */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });

async function start(session) {
  st.user = session?.user || null;
  if (!st.user) {
    if (channel) { sb.removeChannel(channel); channel = null; }
    st.me = null;
    $('#app').classList.add('hide'); $('#auth').classList.remove('hide');
    return;
  }
  $('#auth').classList.add('hide');
  if (!(await loadBase())) return;
  await Promise.all([loadTx(), loadCardTx()]);
  $('#app').classList.remove('hide');
  subscribe(); go(st.view);
}
let lastUid = undefined;
sb.auth.onAuthStateChange((ev, session) => {
  const uid = session?.user?.id || null;
  if (uid === lastUid && ev !== 'SIGNED_OUT') return;
  lastUid = uid;
  setTimeout(() => start(session), 0);
});
