// MATHERNITY — personagem animada: uma gestante magrinha, de cabelo preto e sorriso,
// desenhada em SVG de perfil (virada para a direita). A barriga cresce com a semana.
// Cada exercício tem 2+ poses (ângulos das articulações); a animação interpola entre elas.

const COR = { pele: '#E3A77F', pele2: '#CF9068', cabelo: '#1C1A1F', top: '#E07FA6', top2: '#C9668E', leg: '#43405E', leg2: '#353250', tenis: '#FFFFFF', boca: '#8A3B3B', bochecha: '#F08A8A' };
const L = { tronco: 46, pescoco: 6, cabeca: 11, braco: 25, antebraco: 23, coxa: 37, perna: 37, pe: 11 };
export const CHAO = 182;
const R = Math.PI / 180;
const dir = a => [Math.sin(a * R), Math.cos(a * R)]; // 0 = para baixo, 90 = para a frente (direita), 180 = para cima
const add = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k];
const f1 = n => Math.round(n * 10) / 10;
const P = p => `${f1(p[0])} ${f1(p[1])}`;

// tamanho da barriga (raio) pela semana de gestação
export const barriga = s => s <= 11 ? 0 : Math.min(17, 17 * Math.pow((Math.min(s, 40) - 11) / 29, 0.85));

const BASE = { t: 0, hd: 0, aN: 4, eN: 8, aF: -4, eF: 8, tN: 0, kN: 0, tF: 0, kF: 0, curva: 0, ar: 0, pf: 0 };

// calcula as articulações a partir da pose
export function esqueleto(pose) {
  const p = { ...BASE, ...pose };
  const q = [0, 0];
  const up = [Math.sin(p.t * R), -Math.cos(p.t * R)], fr = [Math.cos(p.t * R), Math.sin(p.t * R)];
  const topo = add(q, up, L.tronco), omb = add(q, up, L.tronco - 5);
  const cab = add(topo, [Math.sin((p.t + p.hd) * R), -Math.cos((p.t + p.hd) * R)], L.pescoco + L.cabeca);
  const perna = (ta, ka, pa) => { const j = add(q, dir(ta), L.coxa); const sa = ta - ka; const t = add(j, dir(sa), L.perna); const pd = pa ?? sa + 90; return { j, t, ponta: add(t, dir(pd), L.pe) }; };
  const braco = (aa, ea) => { const c = add(omb, dir(aa), L.braco); const m = add(c, dir(aa + ea), L.antebraco); return { c, m }; };
  const s = { p, q, up, fr, topo, omb, cab, pN: perna(p.tN, p.kN, p.pN), pF: perna(p.tF, p.kF, p.pF), bN: braco(p.aN, p.eN), bF: braco(p.aF, p.eF) };
  // ancora: ponto do corpo que fica fixo na tela
  const anc = p.ancora || 'quadril', alvo = p.em || [100, 104];
  const ref = { quadril: q, pe: s.pN.t, peF: s.pF.t, joelho: s.pN.j, joelhoF: s.pF.j, mao: s.bN.m, maoF: s.bF.m, ombro: omb, cabeca: cab }[anc] || q;
  const dx = alvo[0] - ref[0], dy = alvo[1] - ref[1];
  const mv = v => [v[0] + dx, v[1] + dy];
  for (const k of ['q', 'topo', 'omb', 'cab']) s[k] = mv(s[k]);
  for (const k of ['pN', 'pF']) for (const j of ['j', 't', 'ponta']) s[k][j] = mv(s[k][j]);
  for (const k of ['bN', 'bF']) for (const j of ['c', 'm']) s[k][j] = mv(s[k][j]);
  return s;
}

const linha = (a, b, w, c) => `<path d="M${P(a)}L${P(b)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const membro = (a, b, c, w1, w2, cor) => `<path d="M${P(a)}L${P(b)}L${P(c)}" stroke="${cor}" stroke-width="${w1}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` + (w2 ? `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${w2}" fill="${cor}"/>` : '');

function cabeca(s) {
  const [x, y] = s.cab, ang = s.p.t + s.p.hd, r = L.cabeca;
  return `<g transform="rotate(${f1(ang)} ${f1(x)} ${f1(y)})">
    <ellipse cx="${f1(x - 6)}" cy="${f1(y + 3)}" rx="7" ry="11" fill="${COR.cabelo}"/>
    <circle cx="${f1(x - 10)}" cy="${f1(y - 9)}" r="5.5" fill="${COR.cabelo}"/>
    <circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${COR.pele}"/>
    <path d="M${f1(x - r - 1)} ${f1(y + 2)}C${f1(x - r - 2)} ${f1(y - r - 3)} ${f1(x + r + 1)} ${f1(y - r - 4)} ${f1(x + r + 0.5)} ${f1(y - 3)}C${f1(x + 5)} ${f1(y - 7)} ${f1(x - 2)} ${f1(y - 6)} ${f1(x - 4)} ${f1(y - 2)}Z" fill="${COR.cabelo}"/>
    <path d="M${f1(x + 3.2)} ${f1(y - 0.6)}q1.6 -1.8 3.2 0" stroke="${COR.cabelo}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <circle cx="${f1(x + 5.5)}" cy="${f1(y + 3.8)}" r="2" fill="${COR.bochecha}" opacity=".55"/>
    <path d="M${f1(x + 4.6)} ${f1(y + 5.4)}q2.6 2.6 5.4 -0.6" stroke="${COR.boca}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="${f1(x - 1.5)}" cy="${f1(y + 1.5)}" r="1.6" fill="${COR.pele2}"/>
  </g>`;
}

function tronco(s, semana) {
  const { q, topo, fr, up, p } = s;
  const B = barriga(semana);
  // tronco como curva (coluna); 'curva' arqueia (gato-camelo), 'ar' expande na respiração
  const meio = add(add(q, up, L.tronco * 0.5), fr, -p.curva * 7);
  const larg = 17 + p.ar * 2.5;
  let o = `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="9.5" fill="${COR.leg}"/>`;
  o += `<path d="M${P(q)}Q${P(meio)} ${P(topo)}" stroke="${COR.top}" stroke-width="${f1(larg)}" stroke-linecap="round" fill="none"/>`;
  // seio
  o += `<circle cx="${f1(add(add(q, up, L.tronco * 0.78), fr, 7)[0])}" cy="${f1(add(add(q, up, L.tronco * 0.78), fr, 7)[1])}" r="${f1(5 + p.ar)}" fill="${COR.top}"/>`;
  if (B > 0) {
    const ang = p.t;
    if (p.lado) {
      const c = add(q, up, L.tronco * 0.34);
      o += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(8 + B * 0.55)}" ry="${f1(10 + B * 0.6)}" transform="rotate(${f1(ang)} ${f1(c[0])} ${f1(c[1])})" fill="${COR.top}"/>`;
      o += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(4 + B * 0.35)}" ry="${f1(5 + B * 0.4)}" transform="rotate(${f1(ang)} ${f1(c[0])} ${f1(c[1])})" fill="#fff" opacity=".18"/>`;
    } else {
      const c = add(add(q, up, L.tronco * 0.33), fr, 5 + B * 0.55 - p.curva * 4);
      o += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(B * 0.85 + 4)}" ry="${f1(B * 1.0 + 6)}" transform="rotate(${f1(ang)} ${f1(c[0])} ${f1(c[1])})" fill="${COR.top}"/>`;
      const h = add(c, fr, B * 0.35);
      o += `<ellipse cx="${f1(h[0])}" cy="${f1(h[1] - 2)}" rx="${f1(B * 0.3 + 1.5)}" ry="${f1(B * 0.45 + 2)}" transform="rotate(${f1(ang)} ${f1(h[0])} ${f1(h[1])})" fill="#fff" opacity=".2"/>`;
    }
  }
  // assoalho pélvico: brilho quando ativado (pf>0) ou relaxado (pf<0)
  if (p.pf) o += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(4 + Math.abs(p.pf) * 7)}" fill="${p.pf > 0 ? '#FFD166' : '#7FD1C7'}" opacity="${f1(0.25 + Math.abs(p.pf) * 0.45)}"/>`;
  return o;
}

// objetos de cena
const PROPS = {
  chao: () => `<path d="M8 ${CHAO}H192" stroke="#E5D9E0" stroke-width="2"/>`,
  tapete: o => `<rect x="${o.x ?? 30}" y="${CHAO - 2}" width="${o.w ?? 140}" height="4" rx="2" fill="#B9A6E0"/>`,
  cadeira: o => { const x = o.x ?? 52, y = o.y ?? 141, w = o.w ?? 32; return `<g stroke="#9C6B4A" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M${x} ${y}H${x + w}"/><path d="M${x + 2} ${y}V${CHAO}"/><path d="M${x + w - 2} ${y}V${CHAO}"/>${o.sem_encosto ? '' : `<path d="M${o.encosto_dir ? x + w : x} ${y}V${y - 40}"/>`}</g>`; },
  banco: o => { const x = o.x ?? 40, y = o.y ?? 150, w = o.w ?? 60; return `<g><rect x="${x}" y="${y - 5}" width="${w}" height="7" rx="3" fill="#5B5675"/><path d="M${x + 8} ${y}V${CHAO}M${x + w - 8} ${y}V${CHAO}" stroke="#77728F" stroke-width="4"/></g>`; },
  parede: o => `<rect x="${o.x ?? 160}" y="40" width="10" height="${CHAO - 40}" fill="#EADFE6"/>`,
  bola: o => `<circle cx="${o.x ?? 100}" cy="${CHAO - (o.r ?? 22)}" r="${o.r ?? 22}" fill="#9AD0EC"/><path d="M${(o.x ?? 100) - 14} ${CHAO - (o.r ?? 22) - 8}q8 -8 18 -4" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`,
  degrau: o => `<rect x="${o.x ?? 112}" y="${CHAO - (o.h ?? 18)}" width="${o.w ?? 44}" height="${o.h ?? 18}" rx="2" fill="#C9B79C"/>`,
  esteira: () => `<g><rect x="30" y="${CHAO - 8}" width="150" height="8" rx="4" fill="#4B4766"/><path d="M168 ${CHAO - 8}L176 78" stroke="#4B4766" stroke-width="5" stroke-linecap="round"/><rect x="160" y="70" width="26" height="12" rx="3" fill="#6A6590"/></g>`,
  bike: () => `<g stroke="#4B4766" stroke-width="5" stroke-linecap="round" fill="none"><path d="M62 ${CHAO}H150"/><path d="M88 ${CHAO}L92 112"/><path d="M80 110H104"/><path d="M92 140L140 120L146 92"/><path d="M138 92H154"/><circle cx="104" cy="148" r="14" stroke-width="3"/></g>`,
  maquina: o => `<g><rect x="${o.x ?? 40}" y="${o.y ?? 140}" width="${o.w ?? 50}" height="8" rx="3" fill="#5B5675"/><path d="M${(o.x ?? 40) + 25} ${(o.y ?? 140) + 8}V${CHAO}" stroke="#77728F" stroke-width="5"/>${o.encosto ? `<path d="M${o.encosto[0]} ${o.encosto[1]}L${o.encosto[2]} ${o.encosto[3]}" stroke="#5B5675" stroke-width="8" stroke-linecap="round"/>` : ''}</g>`,
  polia: o => `<g><rect x="${o.x ?? 170}" y="30" width="8" height="${CHAO - 30}" fill="#77728F"/><circle cx="${(o.x ?? 170) + 4}" cy="${o.y ?? 50}" r="4" fill="#4B4766"/></g>`,
  plataforma: o => `<rect x="${o.x ?? 160}" y="${o.y ?? 100}" width="8" height="${o.h ?? 50}" rx="2" fill="#5B5675" transform="rotate(${o.r ?? 0} ${(o.x ?? 160) + 4} ${(o.y ?? 100) + 25})"/>`,
};

function maos(s, prop) {
  if (!prop) return '';
  const h = s.bN.m, hf = s.bF.m;
  const peso = (p, c) => prop === 'halter' ? `<rect x="${f1(p[0] - 6)}" y="${f1(p[1] - 2.5)}" width="12" height="5" rx="2" fill="${c}"/><rect x="${f1(p[0] - 7)}" y="${f1(p[1] - 4)}" width="3" height="8" rx="1" fill="${c}"/><rect x="${f1(p[0] + 4)}" y="${f1(p[1] - 4)}" width="3" height="8" rx="1" fill="${c}"/>`
    : prop === 'garrafa' ? `<rect x="${f1(p[0] - 3)}" y="${f1(p[1] - 8)}" width="6" height="15" rx="2.5" fill="#8FD3F4" stroke="#5AA9CF" stroke-width="1"/>`
      : prop === 'kettlebell' ? `<circle cx="${f1(p[0])}" cy="${f1(p[1] + 7)}" r="7" fill="${c}"/>` : '';
  return peso(hf, '#5B5675') + peso(h, '#4B4766');
}

function elastico(s, alvo, ambas) {
  if (!alvo) return '';
  const a = typeof alvo === 'function' ? alvo(s) : alvo;
  return `<path d="M${P(s.bN.m)}L${P(a)}" stroke="#F4A261" stroke-width="2.2"/>` + (ambas ? `<path d="M${P(s.bF.m)}L${P(a)}" stroke="#F4A261" stroke-width="2.2" opacity=".7"/>` : '');
}

export function desenhar(pose, cena = {}, semana = 20) {
  const s = esqueleto(pose);
  const props = (cena.props || []).map(([n, o]) => (PROPS[n] || (() => ''))(o || {})).join('');
  const frente = (cena.frente || []).map(([n, o]) => (PROPS[n] || (() => ''))(o || {})).join('');
  const bF = membro(s.omb, s.bF.c, s.bF.m, 6.5, 3.4, COR.pele2);
  const pF = membro(s.q, s.pF.j, s.pF.t, 10, 0, COR.leg2) + linha(s.pF.t, s.pF.ponta, 6, '#E8E4EE');
  const pN = membro(s.q, s.pN.j, s.pN.t, 10.5, 0, COR.leg) + linha(s.pN.t, s.pN.ponta, 6.5, COR.tenis);
  const bN = membro(s.omb, s.bN.c, s.bN.m, 7, 3.6, COR.pele);
  const pesc = linha(s.topo, add(s.topo, [Math.sin((s.p.t + s.p.hd) * R), -Math.cos((s.p.t + s.p.hd) * R)], L.pescoco + 2), 6, COR.pele);
  return `${cena.semChao ? '' : PROPS.chao()}${props}${elastico(s, cena.elastico, cena.elastico2)}${bF}${pF}${pesc}${cabeca(s)}${tronco(s, semana)}${pN}${bN}${maos(s, cena.mao)}${frente}`;
}

const lerp = (a, b, k) => a + (b - a) * k;
function mistura(A, B, k) {
  const o = { ...A };
  for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = A[key] ?? BASE[key], b = B[key] ?? BASE[key];
    if (typeof a === 'number' && typeof b === 'number') o[key] = lerp(a, b, k);
    else if (Array.isArray(a) && Array.isArray(b)) o[key] = a.map((v, i) => lerp(v, b[i], k));
    else o[key] = k < 0.5 ? a : b;
  }
  return o;
}
const suave = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

// SVG estático (primeira pose)
export function svgEstatico(anim, semana, cls = 'fig') {
  return `<svg class="${cls}" viewBox="${anim.vb || '0 0 200 200'}" role="img" aria-label="Ilustração do exercício">${desenhar(anim.poses[0], anim, semana)}</svg>`;
}

// anima dentro de um elemento; devolve função para parar
export function animar(el, anim, semana) {
  const poses = anim.poses.map((p, i) => i ? { ...anim.poses[0], ...p } : p);
  el.innerHTML = `<svg class="fig" viewBox="${anim.vb || '0 0 200 200'}" role="img" aria-label="Animação do exercício"></svg>`;
  const svg = el.firstChild;
  const reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (poses.length < 2 || reduz) { svg.innerHTML = desenhar(poses[0], anim, semana); return () => { }; }
  const passo = anim.ms || 1400, pausa = anim.pausa ?? 350;
  let ini = null, vivo = true, raf;
  const seq = anim.seq || (poses.length === 2 ? [0, 1] : poses.map((_, i) => i));
  const quadro = t => {
    if (!vivo) return;
    if (ini == null) ini = t;
    const ciclo = (passo + pausa) * seq.length, e = (t - ini) % ciclo;
    const i = Math.floor(e / (passo + pausa)), r = e - i * (passo + pausa);
    const k = r < pausa ? 0 : suave((r - pausa) / passo);
    const A = poses[seq[i]], B = poses[seq[(i + 1) % seq.length]];
    svg.innerHTML = desenhar(mistura(A, B, k), anim, semana);
    raf = requestAnimationFrame(quadro);
  };
  raf = requestAnimationFrame(quadro);
  return () => { vivo = false; cancelAnimationFrame(raf); };
}

// retrato (tela inicial): em pé, mão na barriga, respirando
export const RETRATO = { poses: [{ em: [100, 106], aN: 25, eN: 95, aF: 30, eF: 85, ar: 0 }, { ar: 1, hd: -4 }], ms: 2200, pausa: 400, vb: '48 24 104 162', semChao: true };
