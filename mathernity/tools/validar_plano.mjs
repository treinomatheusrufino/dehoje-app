import { EX } from '../exercicios.js';
import { treinoDoDia, MODALIDADES } from '../plano.js';
let n = 0, erros = [];
const hash = new Map();
for (const mod of MODALIDADES.map(m => m.id)) for (let nivel = 0; nivel < 4; nivel++) for (const corria of [false, true]) for (let s = 1; s <= 42; s++) for (let d = 0; d < 7; d++) {
  const t = treinoDoDia(s, d, { modalidade: mod, nivel, corria }); n++;
  for (const b of t.blocos) for (const it of b.itens) {
    if (!EX[it.id]) erros.push(`sem exercício ${it.id}`);
    if (EX[it.id]?.deitada && s >= 16) erros.push(`deitada ${it.id} s${s}`);
    if (it.id === 'corrida' && (nivel < 2 || !corria)) erros.push(`corrida indevida n${nivel} s${s}`);
    if (!it.txt) erros.push(`sem dose ${it.id} s${s}`);
  }
  // determinismo: mesma entrada -> mesma saída
  const k = `${mod}|${nivel}|${corria}|${s}|${d}`, v = JSON.stringify(t);
  if (JSON.stringify(treinoDoDia(s, d, { modalidade: mod, nivel, corria })) !== v) erros.push('não determinístico ' + k);
}
console.log('treinos verificados:', n, 'erros:', erros.length, [...new Set(erros)].slice(0, 10));
const usados = new Set(); for (const mod of ['casa','academia','misto']) for (let s=1;s<=42;s++) for (let d=0;d<7;d++) for (const b of treinoDoDia(s,d,{modalidade:mod,nivel:3,corria:true}).blocos) for (const it of b.itens) usados.add(it.id);
console.log('exercícios sem uso:', Object.keys(EX).filter(k => !usados.has(k)));
console.log(JSON.stringify(treinoDoDia(7, 1, { modalidade: 'casa', nivel: 0 }).blocos.map(b => b.itens.map(i => i.id + ': ' + i.txt))));
console.log(JSON.stringify(treinoDoDia(1, 0, { modalidade: 'casa', nivel: 0 }).blocos[0].itens[0].txt));
