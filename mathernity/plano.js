// MATHERNITY — plano fechado de 42 semanas. SEM inteligência artificial e sem sorteio:
// a mesma semana + a mesma modalidade + o mesmo nível = exatamente o mesmo treino para todas.
// O nível de atividade muda só o volume (séries, repetições, minutos) e o tipo de aeróbico.
import { EX } from './exercicios.js';

export const NIVEIS = [
  { id: 0, nome: 'Nunca fiz atividade física', desc: 'Sedentária antes da gestação.' },
  { id: 1, nome: 'Pouco ativa', desc: 'Caminhava ou treinava às vezes, menos de 2–3 vezes por semana.' },
  { id: 2, nome: 'Ativa', desc: 'Treinava ou fazia esporte 3 ou mais vezes por semana.' },
  { id: 3, nome: 'Muito ativa', desc: 'Treinava forte quase todos os dias (corrida, musculação, esportes).' },
];
export const MODALIDADES = [
  { id: 'casa', nome: 'Em casa', desc: 'Com cadeira, garrafas de água, tapete e um elástico. Aeróbico: caminhada ao ar livre.' },
  { id: 'academia', nome: 'Academia (musculação)', desc: 'Máquinas, halteres e polias. Aeróbico: esteira e bicicleta.' },
  { id: 'misto', nome: 'Misto', desc: 'Segunda e sexta na academia, quarta em casa. Aeróbico: caminhada ao ar livre e esteira.' },
];
export const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const TIPO_DIA = ['Aeróbico', 'Força', 'Core, respiração e assoalho pélvico', 'Força', 'Core, respiração e assoalho pélvico', 'Força', 'Aeróbico leve e alongamento'];

// fases da gestação (semanas de gestação contadas a partir da última menstruação)
export const FASES = [
  { de: 1, ate: 3, nome: 'Começo', foco: 'Criar o hábito com pouco volume. Nas semanas 1 e 2 o bebê ainda não foi concebido: é o seu corpo se preparando.' },
  { de: 4, ate: 8, nome: '1º trimestre — adaptação', foco: 'Cansaço e enjoo são comuns: nos dias difíceis, faça só a caminhada ou a respiração.' },
  { de: 9, ate: 15, nome: '1º para 2º trimestre', foco: 'Força geral, postura e assoalho pélvico. Última fase com exercícios deitada de barriga para cima.' },
  { de: 16, ate: 20, nome: '2º trimestre — construção', foco: 'Sem exercícios deitada de barriga para cima: trocamos por versões sentada, inclinada ou de lado.' },
  { de: 21, ate: 26, nome: '2º trimestre — auge', foco: 'Costuma ser a fase de mais disposição. Mantenha a intensidade moderada.' },
  { de: 27, ate: 31, nome: '3º trimestre — manutenção', foco: 'Equilíbrio muda com a barriga: mais apoio, menos amplitude e mais mobilidade da pelve.' },
  { de: 32, ate: 36, nome: '3º trimestre — preparação', foco: 'Começamos o relaxamento do assoalho e a respiração para o parto.' },
  { de: 37, ate: 42, nome: 'Reta final', foco: 'Volume menor, caminhadas, mobilidade da pelve e respiração. Movimento ajuda até o grande dia.' },
];
export const fase = s => FASES.findIndex(f => s >= f.de && s <= f.ate);

// força: [segunda, quarta, sexta] por fase
// Estrutura fixa de cada treino de força (segunda, quarta e sexta):
// 1 membro inferior + 1 ABDUÇÃO DE QUADRIL (estabilidade da pelve que se abre) + 1 PUXADA/REMADA
// + 1 ESTABILIZAÇÃO DA CINTURA ESCAPULAR (postura com o aumento das mamas) + empurrar/glúteo/posterior.
const CASA = [
  [['sentar_levantar', 'abd_lateral', 'remada_apoiada', 'rot_externa', 'flexao_parede'], ['agach_parede', 'concha', 'remada_elastico', 'pull_apart', 'ponte'], ['sentar_levantar', 'abd_em_pe_miniband', 'remada_apoiada', 'elev_lateral', 'panturrilha']],
  [['agachamento', 'abd_lateral', 'remada_apoiada', 'rot_externa', 'flexao_parede', 'ponte'], ['afundo_apoio', 'concha', 'remada_elastico', 'pull_apart', 'desenvolvimento', 'coice_4apoios'], ['agach_sumo', 'abd_em_pe_miniband', 'remada_apoiada', 'elev_lateral', 'stiff', 'panturrilha']],
  [['agachamento', 'caminhada_lateral', 'remada_apoiada', 'rot_externa', 'flexao_inclinada', 'ponte'], ['afundo_apoio', 'abd_lateral', 'remada_elastico', 'pull_apart', 'desenvolvimento', 'stiff'], ['agach_sumo', 'concha', 'remada_apoiada', 'elev_lateral', 'subida_degrau', 'coice_4apoios']],
  [['agachamento', 'caminhada_lateral', 'remada_apoiada', 'rot_externa', 'flexao_inclinada', 'hip_thrust_sofa'], ['afundo_apoio', 'abd_lateral', 'remada_elastico', 'pull_apart', 'desenvolvimento', 'stiff'], ['agach_sumo', 'concha', 'remada_apoiada', 'elev_lateral', 'subida_degrau', 'coice_4apoios']],
  [['agach_sumo', 'abd_em_pe_miniband', 'remada_elastico', 'rot_externa', 'flexao_inclinada', 'hip_thrust_sofa'], ['subida_degrau', 'concha', 'remada_apoiada', 'pull_apart', 'desenvolvimento', 'stiff'], ['afundo_apoio', 'caminhada_lateral', 'remada_elastico', 'elev_lateral', 'flexao_parede', 'coice_4apoios']],
  [['agach_parede', 'abd_lateral', 'remada_elastico', 'rot_externa', 'flexao_parede', 'hip_thrust_sofa'], ['sentar_levantar', 'caminhada_lateral', 'remada_apoiada', 'pull_apart', 'desenvolvimento', 'rosca'], ['agach_sumo', 'concha', 'remada_elastico', 'elev_lateral', 'coice_4apoios', 'triceps_frances']],
  [['sentar_levantar', 'abd_lateral', 'remada_elastico', 'rot_externa', 'flexao_parede', 'hip_thrust_sofa'], ['agach_parede', 'concha', 'remada_apoiada', 'pull_apart', 'panturrilha'], ['agach_sumo', 'abd_em_pe_miniband', 'remada_elastico', 'elev_lateral', 'coice_4apoios']],
  [['sentar_levantar', 'abd_lateral', 'remada_elastico', 'rot_externa', 'panturrilha'], ['agach_sumo', 'concha', 'remada_apoiada', 'pull_apart', 'cocoras'], ['sentar_levantar', 'caminhada_lateral', 'remada_elastico', 'flexao_parede', 'panturrilha']],
];
const ACADEMIA = [
  [['agach_goblet', 'cadeira_abdutora', 'remada_sentada', 'face_pull', 'supino_maquina'], ['leg_horizontal', 'abd_polia', 'puxada', 'rot_externa_polia', 'extensora'], ['hip_thrust', 'cadeira_abdutora', 'remada_halter', 'crucifixo_inverso', 'flexora']],
  [['agach_goblet', 'cadeira_abdutora', 'remada_sentada', 'face_pull', 'supino_maquina', 'flexora'], ['leg_horizontal', 'abd_polia', 'puxada', 'rot_externa_polia', 'desenv_maquina', 'extensora'], ['hip_thrust', 'cadeira_abdutora', 'remada_halter', 'crucifixo_inverso', 'supino_inclinado', 'panturrilha_maq']],
  [['agach_goblet', 'cadeira_abdutora', 'remada_sentada', 'face_pull', 'supino_inclinado', 'flexora'], ['leg_horizontal', 'caminhada_lateral', 'puxada', 'rot_externa_polia', 'desenv_maquina', 'stiff'], ['hip_thrust', 'abd_polia', 'remada_halter', 'crucifixo_inverso', 'supino_maquina', 'extensora']],
  [['agach_goblet', 'cadeira_abdutora', 'remada_sentada', 'face_pull', 'supino_maquina', 'flexora'], ['leg_horizontal', 'caminhada_lateral', 'puxada', 'rot_externa_polia', 'desenv_maquina', 'stiff'], ['hip_thrust', 'abd_polia', 'remada_halter', 'crucifixo_inverso', 'supino_inclinado', 'extensora']],
  [['leg_horizontal', 'cadeira_abdutora', 'remada_sentada', 'face_pull', 'supino_maquina', 'flexora'], ['agach_goblet', 'abd_polia', 'puxada', 'rot_externa_polia', 'desenv_maquina', 'triceps_polia'], ['subida_degrau', 'caminhada_lateral', 'remada_halter', 'crucifixo_inverso', 'hip_thrust', 'extensora']],
  [['agach_goblet', 'cadeira_abdutora', 'remada_sentada', 'face_pull', 'supino_maquina', 'rosca_halter'], ['leg_horizontal', 'abd_polia', 'puxada', 'rot_externa_polia', 'hip_thrust', 'triceps_polia'], ['subida_degrau', 'cadeira_abdutora', 'remada_halter', 'crucifixo_inverso', 'extensora', 'panturrilha_maq']],
  [['agach_goblet', 'cadeira_abdutora', 'remada_sentada', 'face_pull', 'supino_maquina'], ['hip_thrust', 'abd_polia', 'puxada', 'rot_externa_polia', 'extensora'], ['flexora', 'caminhada_lateral', 'remada_halter', 'crucifixo_inverso', 'panturrilha_maq']],
  [['agach_goblet', 'cadeira_abdutora', 'remada_sentada', 'face_pull', 'panturrilha_maq'], ['hip_thrust', 'abd_polia', 'puxada', 'rot_externa_polia', 'cocoras'], ['extensora', 'cadeira_abdutora', 'crucifixo_inverso', 'flexora', 'cocoras']],
];
// core: [terça, quinta] por fase (igual para todas as modalidades)
const CORE = [
  [['resp_360', 'conexao_core', 'kegel_lento', 'dead_bug', 'gato_camelo'], ['resp_360', 'kegel_rapido', 'bird_dog', 'prancha_inclinada', 'along_peitoral']],
  [['resp_360', 'conexao_core', 'kegel_lento', 'dead_bug', 'bird_dog', 'gato_camelo'], ['resp_360', 'kegel_rapido', 'prancha_lateral', 'pallof', 'inclinacao_pelvica', 'along_quadril']],
  [['resp_360', 'conexao_core', 'kegel_lento', 'dead_bug', 'prancha_lateral', 'gato_camelo'], ['resp_360', 'kegel_rapido', 'bird_dog', 'pallof', 'prancha_inclinada', 'along_peitoral']],
  [['resp_360', 'conexao_core', 'kegel_lento', 'marcha_sentada', 'prancha_lateral', 'gato_camelo'], ['resp_360', 'kegel_rapido', 'bird_dog', 'pallof', 'prancha_inclinada', 'inclinacao_pelvica']],
  [['resp_360', 'conexao_core', 'kegel_lento', 'marcha_sentada', 'bird_dog', 'circulos_bola'], ['resp_360', 'kegel_rapido', 'pallof', 'prancha_lateral', 'inclinacao_pelvica', 'along_panturrilha']],
  [['resp_360', 'conexao_core', 'kegel_lento', 'kegel_rapido', 'bird_dog', 'circulos_bola', 'crianca'], ['resp_360', 'pallof', 'prancha_inclinada', 'inclinacao_pelvica', 'gato_camelo', 'along_quadril']],
  [['resp_360', 'conexao_core', 'kegel_lento', 'relax_assoalho', 'circulos_bola', 'crianca'], ['resp_parto', 'kegel_rapido', 'pallof', 'bird_dog', 'gato_camelo', 'along_panturrilha']],
  [['resp_parto', 'relax_assoalho', 'kegel_lento', 'circulos_bola', 'cocoras', 'crianca'], ['resp_360', 'relax_assoalho', 'conexao_core', 'gato_camelo', 'inclinacao_pelvica', 'along_quadril']],
];
const ALONG_SAB = [['along_panturrilha', 'along_peitoral', 'along_quadril'], ['along_panturrilha', 'crianca', 'circulos_bola']];

export const podeCorrer = perfil => perfil.nivel >= 2 && !!perfil.corria;

// tipo do aeróbico de domingo e sábado
function aerobico(s, perfil, dia) {
  const m = perfil.modalidade;
  if (dia === 0) {
    if (podeCorrer(perfil) && s <= 34) return s <= 27 ? { id: 'corrida', nota: 'Corrida leve contínua, ou intercalada com caminhada se preferir.' } : { id: 'corrida', nota: 'Intercalado: 2 min de trote leve + 2 min de caminhada. Se a pelve ou o períneo incomodarem, só caminhe.' };
    return { id: m === 'academia' ? 'esteira' : 'caminhada' };
  }
  if (m === 'casa') return { id: 'caminhada', nota: 'Caminhada leve, em ritmo de passeio.' };
  if (m === 'misto') return { id: s >= 32 ? 'bike' : 'esteira', nota: 'Ritmo leve a moderado.' };
  return { id: s <= 26 ? 'eliptico' : 'bike', nota: 'Ritmo leve a moderado.' };
}

// minutos de aeróbico de domingo por nível, progredindo semana a semana
const AER = [{ ini: 10, inc: 2, max: 30 }, { ini: 15, inc: 1.5, max: 35 }, { ini: 30, inc: 1, max: 45 }, { ini: 35, inc: 1, max: 50 }];
export function minutosAerobico(s, nivel, dia) {
  const a = AER[nivel];
  let m = Math.min(a.max, a.ini + a.inc * (s - 1));
  if (s >= 37) m *= 0.8;
  if (dia === 6) m *= 0.8;
  return Math.max(10, Math.round(m / 5) * 5);
}
const INTENS = ['Leve a moderada: respiração um pouco mais rápida, mas conversando com tranquilidade.', 'Moderada: você consegue conversar, mas não cantar (teste da fala).', 'Moderada: consegue conversar, mas não cantar. Esforço "um pouco difícil" (12–14 de 20).', 'Moderada a forte, como já era seu hábito, sempre conseguindo falar frases curtas. Esforço até 14–15 de 20.'];

// dose de cada exercício
function dose(id, s, nivel, papel) {
  const e = EX[id], f = fase(s), i = s - FASES[f].de; // semana dentro da fase
  const reta = f >= 6, ultima = f === 7;
  if (/^kegel_lento$/.test(id)) return { series: 1, reps: [6, 8, 10, 10][nivel], seg: Math.min(10, 4 + f), txt: `${[6, 8, 10, 10][nivel]} contrações de ${Math.min(10, 4 + f)} s, relaxando o mesmo tempo` };
  if (id === 'kegel_rapido') return { series: 2, reps: 10, txt: '2 séries de 10 contrações rápidas (1 s contrai, 2 s relaxa)' };
  if (/^(resp_360|resp_parto|relax_assoalho)$/.test(id)) { const min = papel === 'final' ? 2 : [3, 3, 4, 5][nivel] + (f >= 6 ? 1 : 0); return { min, txt: `${min} minutos` }; }
  if (id === 'conexao_core') return { series: 2, reps: [6, 8, 10, 10][nivel], txt: `2 séries de ${[6, 8, 10, 10][nivel]} respirações` };
  if (e.tipo === 'tempo' && /^(prancha|cocoras)/.test(id)) { const seg = Math.min(45, [15, 20, 25, 30][nivel] + i * 3 - (ultima ? 5 : 0)); const se = nivel === 0 ? 2 : 3; return { series: se, seg, txt: `${se} × ${seg} segundos${/lateral/.test(id) ? ' de cada lado' : ''}` }; }
  if (e.tipo === 'tempo' && /^(along|crianca)/.test(id)) return { seg: 30, txt: `30 segundos${/crianca/.test(id) ? '' : ' de cada lado'} · 2 vezes` };
  if (id === 'circulos_bola') return { min: 2, txt: '2 minutos (1 para cada lado)' };
  if (id === 'marcha') return { min: 3, txt: '3 minutos' };
  if (id === 'mob_ombros') return { reps: 10, txt: '10 círculos para trás' };
  if (papel === 'core') { const r = Math.min(14, [8, 10, 10, 12][nivel] + Math.floor(i / 2) * 2); const se = nivel === 0 ? 2 : 3; return { series: se, reps: r, txt: `${se} × ${r}${/bird_dog|marcha_sentada|pallof|abd_lateral|dead_bug/.test(id) ? ' (cada lado)' : ''}` }; }
  // força
  let se = [2, 2, 3, 3][nivel];
  if (s <= 3 && nivel === 0) se = 1;
  if (ultima) se = Math.max(nivel === 0 ? 1 : 2, se - 1);
  let r = Math.min(15, [8, 10, 10, 12][nivel] + Math.min(4, i));
  if (reta) r = Math.min(r, 12);
  const lado = /afundo|remada_apoiada|remada_halter|coice|abd_lateral|subida_degrau|concha|abd_em_pe|abd_polia|rot_externa_polia/.test(id) ? ' (cada lado)' : id === 'caminhada_lateral' ? ' passos para cada lado' : '';
  const desc = [60, 60, 60, 45][nivel];
  return { series: se, reps: r, desc, txt: `${se} × ${r}${lado} · descanso ${desc} s` };
}

// exercício extra do nível "muito ativa": o primeiro desta lista que ainda não está no treino do dia
const EXTRA_CASA = ['caminhada_lateral', 'abd_em_pe_miniband', 'pull_apart', 'rot_externa', 'concha'];
const EXTRA_ACAD = ['caminhada_lateral', 'abd_polia', 'face_pull', 'rot_externa_polia', 'cadeira_abdutora'];
const CARGA = ['Sem carga ou bem leve (garrafas de 500 mL).', 'Carga leve: termine cada série sentindo que faria mais 4 a 5 repetições.', 'Carga moderada: termine cada série sentindo que faria mais 3 a 4 repetições. Nunca até a falha.', 'Carga moderada, a que você já usava ou um pouco menos: sempre sobrando 2 a 3 repetições. Sem prender o ar.'];

// monta o treino de um dia
export function treinoDoDia(s, dia, perfil) {
  s = Math.max(1, Math.min(42, s));
  const f = fase(s), nivel = perfil.nivel ?? 1, mod = perfil.modalidade || 'casa';
  const item = (id, papel = 'forca') => ({ id, ...dose(id, s, nivel, papel) });
  const out = { semana: s, dia, nomeDia: DIAS[dia], tipo: TIPO_DIA[dia], fase: FASES[f], blocos: [] };
  if (dia === 0 || dia === 6) {
    const a = aerobico(s, perfil, dia), min = minutosAerobico(s, nivel, dia);
    out.titulo = dia === 0 ? (a.id === 'corrida' ? 'Corrida leve' : EX[a.id].nome) : `${EX[a.id].nome} + alongamento`;
    out.blocos.push({ nome: 'Aeróbico', itens: [{ id: a.id, min, txt: `${min} minutos`, nota: a.nota || INTENS[nivel] }] });
    if (dia === 6) out.blocos.push({ nome: 'Alongamento', itens: ALONG_SAB[f >= 5 ? 1 : 0].map(id => item(id, 'core')) });
    out.minutos = min + (dia === 6 ? 6 : 0);
    out.nivelTxt = `${NIVEIS[nivel].nome}: ${min} minutos de ${a.id === 'corrida' ? 'corrida leve' : EX[a.id].nome.toLowerCase()}.`;
    out.intensidade = INTENS[nivel];
    return out;
  }
  if (dia === 2 || dia === 4) {
    out.titulo = dia === 2 ? 'Core, respiração e assoalho pélvico' : 'Core, postura e mobilidade';
    out.blocos.push({ nome: 'Exercícios', itens: CORE[f][dia === 2 ? 0 : 1].map(id => item(id, 'core')) });
    out.minutos = [15, 20, 20, 25][nivel];
    out.nivelTxt = `${NIVEIS[nivel].nome}: ${nivel === 0 ? '2 séries' : '3 séries'}, pranchas e repetições ${['mais curtas', 'moderadas', 'um pouco mais longas', 'mais longas'][nivel]}.`;
    return out;
  }
  const k = dia === 1 ? 0 : dia === 3 ? 1 : 2;
  const local = mod === 'misto' ? (dia === 3 ? 'casa' : 'academia') : mod;
  // o nível muda o treino de verdade: quantidade de exercícios, séries, repetições, descanso e carga
  const base = (local === 'academia' ? ACADEMIA : CASA)[f][k];
  let lista = nivel === 0 ? base.slice(0, 5) : [...base];
  let extra = null;
  if (nivel === 3) { extra = (local === 'academia' ? EXTRA_ACAD : EXTRA_CASA).find(id => !lista.includes(id)); lista.push(extra); }
  out.titulo = `Força ${'ABC'[k]}${local === 'academia' ? ' — academia' : ' — em casa'}`;
  out.local = local;
  out.blocos.push({ nome: 'Aquecimento', itens: [item('marcha'), item('mob_ombros')] });
  out.blocos.push({ nome: 'Exercícios', itens: lista.map(id => id === extra ? { ...item(id), nota: 'Exercício extra para quem é muito ativa (abdução de quadril ou estabilização das escápulas).' } : item(id)) });
  out.blocos.push({ nome: 'Volta à calma', itens: [{ id: 'resp_360', ...dose('resp_360', s, nivel, 'final') }] });
  out.carga = CARGA[nivel];
  const d0 = dose(lista[0], s, nivel, 'forca');
  out.minutos = Math.round((8 + lista.length * d0.series * (40 + d0.desc) / 60) / 5) * 5;
  out.nivelTxt = `${NIVEIS[nivel].nome}: ${lista.length} exercícios, ${d0.series} série${d0.series > 1 ? 's' : ''} de ${d0.reps}, descanso ${d0.desc} s.`;
  return out;
}

export const semanaToda = (s, perfil) => DIAS.map((_, d) => treinoDoDia(s, d, perfil));
