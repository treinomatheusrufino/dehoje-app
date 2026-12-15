// MATHERNITY — zonas de frequência cardíaca (FC) pelo método de Karvonen (FC de reserva).
// Base: Diretriz Canadense de Atividade Física na Gestação (2019): intensidade moderada = 40–59% da FC de reserva.
// FC máxima estimada = 220 − idade.
// Como a FC muda com a gestação (ACOG 2020 e revisões de 2025), cada zona também traz a escala de esforço
// de Borg (6 a 20) e o teste da fala: se os dois discordarem da FC, vale o que for mais leve.
// FC alvo = FC repouso + % × (FC máx − FC repouso).

export const ZONAS = [
  { id: 1, nome: 'Zona 1 · leve', de: 0.30, ate: 0.39, borg: '9 a 11', fala: 'conversa e até canta', uso: 'Aquecimento, volta à calma, respiração, assoalho pélvico, core e alongamentos.' },
  { id: 2, nome: 'Zona 2 · moderada', de: 0.40, ate: 0.59, borg: '12 a 14', fala: 'conversa, mas não canta', uso: 'Zona principal: aeróbicos e treinos de força.' },
  { id: 3, nome: 'Zona 3 · vigorosa', de: 0.60, ate: 0.69, borg: '15 a 16', fala: 'só frases curtas', uso: 'Só para quem já treinava forte antes da gestação, por pouco tempo e com liberação do pré-natal.' },
];

const AEROBICOS = /^(caminhada|esteira|bike|eliptico|corrida)$/;
const LEVES = /^(marcha|mob_ombros|resp_|relax_|kegel|conexao_core|along_|crianca|gato_camelo|circulos_bola|cocoras|inclinacao_pelvica)/;

export function idadeAnos(nasc, hoje = new Date()) {
  if (!nasc) return null;
  const [a, m, d] = nasc.split('-').map(Number), n = new Date(a, m - 1, d);
  return Math.floor((hoje - n) / (365.25 * 864e5));
}

// devolve null se faltar a idade ou a FC de repouso
export function calcularZonas(perfil) {
  const idade = idadeAnos(perfil?.nasc), rep = +perfil?.fcRep;
  if (!idade || !rep || rep < 40 || rep > 120) return null;
  const max = 220 - idade, res = max - rep;
  const z = ZONAS.map(Z => ({ ...Z, min: Math.round(rep + Z.de * res), max: Math.round(rep + Z.ate * res) }));
  return { idade, rep, fcMax: max, reserva: res, zonas: z };
}

// zona indicada para cada exercício (dia de core/alongamento = leve; força e aeróbico = moderada)
export function zonaDoExercicio(id, papel, perfil) {
  if (papel === 'core' || LEVES.test(id)) return 1;
  if (AEROBICOS.test(id)) return 2;
  return 2;
}

// texto curto para o cartão de cada exercício
export function zonaTexto(id, papel, perfil) {
  const c = calcularZonas(perfil);
  if (!c) return null;
  const n = zonaDoExercicio(id, papel, perfil), z = c.zonas[n - 1];
  let t = `${z.nome}: ${z.min}–${z.max} bpm · esforço ${z.borg} · ${z.fala}`;
  if (n === 1) t = `${z.nome}: até ${z.max} bpm · ${z.fala}`;
  if (n === 2 && AEROBICOS.test(id) && perfil.nivel === 3) t += ` (se já treinava forte, até ${c.zonas[2].max} bpm por pouco tempo)`;
  return { n, t };
}

// FC de repouso sobe ao longo da gestação: pedir nova medida a cada 4 semanas
export const precisaMedirDeNovo = (perfil, hoje = new Date()) => !perfil?.fcRepData || (hoje - new Date(perfil.fcRepData)) / 864e5 > 28;
