// MATHERNITY — conteúdo: semanas, avisos, triagem, ganho de peso, dúvidas e referências.

// Tamanho e peso médios aproximados do bebê (comprimento cabeça-nádega até a semana 19; cabeça-pés a partir da 20).
// Fontes: tabelas de biometria fetal usadas em ultrassonografia (Hadlock) e curvas de crescimento fetal da OMS (Kiserud et al., 2017).
// [semana, comprimento cm, peso g, comparação, emoji, bebê, mamãe]
export const SEMANAS = [
  [1, 0, 0, 'ainda não há bebê', '🌱', 'A contagem da gestação começa no primeiro dia da última menstruação. O óvulo ainda está amadurecendo.', 'É a menstruação. Bom momento para começar ácido fólico, se ainda não começou (orientação do pré-natal).'],
  [2, 0, 0, 'ainda não há bebê', '🌱', 'A ovulação acontece no fim desta semana; a fecundação pode ocorrer.', 'Seu corpo se prepara para uma possível gestação.'],
  [3, 0.01, 0, 'uma cabeça de alfinete', '✨', 'O óvulo fecundado se divide em várias células e viaja até o útero.', 'Você ainda não percebe nada — e está tudo bem.'],
  [4, 0.1, 0, 'uma semente de papoula', '🌱', 'O embrião se implanta no útero. Formam-se a placenta e o saco gestacional.', 'O teste de gravidez pode dar positivo. Atraso menstrual, seios sensíveis.'],
  [5, 0.2, 0, 'uma semente de gergelim', '🌱', 'Começam a se formar o tubo neural (cérebro e medula) e o coração.', 'Cansaço, sono e enjoo podem começar. Marque a primeira consulta de pré-natal.'],
  [6, 0.5, 0, 'uma lentilha', '🟤', 'O coração começa a bater e pode aparecer no ultrassom.', 'Enjoo e vontade de urinar mais vezes são comuns.'],
  [7, 1.0, 1, 'um mirtilo', '🫐', 'Surgem os brotos dos braços e das pernas; o cérebro cresce rápido.', 'Comer pouco e várias vezes ao dia ajuda no enjoo.'],
  [8, 1.6, 1, 'uma framboesa', '🍓', 'Dedinhos começam a se formar; o bebê já se mexe, mas você ainda não sente.', 'O útero já tem o tamanho de uma laranja.'],
  [9, 2.3, 2, 'uma uva', '🍇', 'Termina a fase embrionária: os órgãos principais já estão formados.', 'Oscilações de humor são normais. Hidrate-se bem.'],
  [10, 3.1, 4, 'um morango', '🍓', 'Unhas e articulações se formam; os rins começam a trabalhar.', 'Pode surgir constipação: fibras, água e movimento ajudam.'],
  [11, 4.1, 7, 'um figo', '🟣', 'O bebê já abre e fecha as mãos e soluça.', 'O enjoo costuma começar a melhorar nas próximas semanas.'],
  [12, 5.4, 14, 'um limão', '🍋', 'Os reflexos aparecem. É a época do ultrassom morfológico do 1º trimestre.', 'O risco de perda gestacional cai bastante a partir daqui.'],
  [13, 7.4, 23, 'um kiwi', '🥝', 'As impressões digitais começam a se formar.', 'Fim do 1º trimestre: a energia costuma voltar.'],
  [14, 8.7, 43, 'um pêssego', '🍑', 'O bebê faz caretas e já consegue chupar o dedo.', 'Começa o 2º trimestre, geralmente o mais confortável.'],
  [15, 10.1, 70, 'uma maçã', '🍎', 'Os ossos ficam mais firmes; ele percebe a luz.', 'A barriga começa a aparecer em muitas mulheres.'],
  [16, 11.6, 100, 'um abacate', '🥑', 'Os músculos do rosto se movem; o coração bombeia muito sangue por dia.', 'A partir daqui, evite ficar muito tempo deitada de barriga para cima.'],
  [17, 13, 140, 'uma pera', '🍐', 'Começa a formar gordura sob a pele.', 'O centro de gravidade começa a mudar: atenção ao equilíbrio.'],
  [18, 14.2, 190, 'um pimentão', '🫑', 'Os ouvidos já estão no lugar: ele começa a ouvir sons.', 'Você pode sentir os primeiros movimentos (como bolhinhas).'],
  [19, 15.3, 240, 'uma manga', '🥭', 'A pele é coberta pelo verniz caseoso, uma camada protetora.', 'Dores leves nas laterais da barriga (ligamentos) são comuns.'],
  [20, 25.6, 300, 'uma banana', '🍌', 'Metade do caminho! Ele engole líquido amniótico e treina a digestão.', 'Época do ultrassom morfológico do 2º trimestre.'],
  [21, 26.7, 360, 'uma cenoura', '🥕', 'Os movimentos ficam mais fortes e coordenados.', 'Pode haver inchaço leve nos pés no fim do dia: movimente-se e eleve as pernas.'],
  [22, 27.8, 430, 'uma abobrinha', '🥒', 'Sobrancelhas e cílios aparecem.', 'Estrias podem surgir: hidratar a pele ajuda no conforto.'],
  [23, 28.9, 500, 'uma toranja', '🍊', 'Ele reconhece a sua voz e os batimentos do seu coração.', 'Converse com o bebê: ele escuta!'],
  [24, 30, 600, 'uma espiga de milho', '🌽', 'Os pulmões desenvolvem as estruturas para respirar.', 'Época do exame de glicose (curva glicêmica) entre 24 e 28 semanas.'],
  [25, 34.6, 660, 'uma couve-flor', '🥦', 'As mãos já estão totalmente formadas.', 'Azia pode aparecer: refeições menores e evitar deitar logo após comer.'],
  [26, 35.6, 760, 'um pé de alface', '🥬', 'Os olhos começam a se abrir.', 'Dor nas costas é comum: os treinos de postura e core ajudam.'],
  [27, 36.6, 875, 'um brócolis grande', '🥦', 'O cérebro está muito ativo; ele dorme e acorda em ciclos.', 'Fim do 2º trimestre. Repouse sempre que precisar.'],
  [28, 37.6, 1000, 'uma berinjela', '🍆', 'Ele pode piscar e já sonha (sono REM).', 'Começa o 3º trimestre. Conte os movimentos do bebê todos os dias.'],
  [29, 38.6, 1150, 'uma abóbora-menina', '🎃', 'Os ossos estão se fortalecendo: ele precisa de cálcio.', 'Falta de ar leve é comum: o útero empurra o diafragma.'],
  [30, 39.9, 1300, 'um repolho', '🥬', 'O bebê ganha cerca de 200 g por semana a partir de agora.', 'Durma de lado, de preferência o esquerdo, com travesseiro entre os joelhos.'],
  [31, 41.1, 1500, 'um coco', '🥥', 'Todos os sentidos estão funcionando.', 'Contrações de treinamento (barriga dura e indolor) podem aparecer.'],
  [32, 42.4, 1700, 'um abacaxi', '🍍', 'Unhas dos pés e das mãos completas; ele treina a respiração.', 'Comece a pensar no plano de parto e na mala da maternidade.'],
  [33, 43.7, 1900, 'um melão pequeno', '🍈', 'Os ossos do crânio continuam flexíveis para o parto.', 'Cãibras nas pernas: alongue a panturrilha e hidrate-se.'],
  [34, 45, 2150, 'um melão', '🍈', 'O sistema nervoso central está amadurecendo.', 'Relaxar o assoalho pélvico passa a ser tão importante quanto contraí-lo.'],
  [35, 46.2, 2400, 'um mamão formosa', '🥭', 'Os rins estão completamente desenvolvidos.', 'Época do exame de estreptococo B (35 a 37 semanas).'],
  [36, 47.4, 2600, 'um maço de acelga', '🥬', 'Ele costuma se posicionar de cabeça para baixo.', 'A barriga pode "descer" e a respiração melhora.'],
  [37, 48.6, 2850, 'uma abóbora', '🎃', 'É considerado bebê a termo precoce.', 'Mantenha as caminhadas leves e a respiração para o parto.'],
  [38, 49.8, 3100, 'uma moranga', '🎃', 'Os pulmões estão prontos.', 'Atenção a perda de líquido, sangramento ou contrações regulares.'],
  [39, 50.7, 3300, 'uma melancia pequena', '🍉', 'Ele continua ganhando gordura para regular a temperatura.', 'Descanse e guarde energia para o grande dia.'],
  [40, 51.2, 3450, 'uma melancia', '🍉', 'Data provável do parto! Só cerca de 5% dos bebês nascem exatamente nela.', 'Siga as orientações do pré-natal sobre o acompanhamento depois das 40 semanas.'],
  [41, 51.5, 3600, 'uma jaca', '🍈', 'O bebê segue crescendo e bem acompanhado.', 'Consultas mais frequentes para avaliar você e o bebê.'],
  [42, 51.7, 3700, 'uma jaca grande', '🍈', 'Gestação prolongada: a equipe vai conversar sobre o melhor momento do parto.', 'Siga rigorosamente o acompanhamento da sua equipe.'],
];
export const semanaInfo = s => SEMANAS[Math.max(1, Math.min(42, s)) - 1];
export const trimestre = s => s <= 13 ? 1 : s <= 27 ? 2 : 3;

// Ganho de peso: curvas brasileiras (Kac et al., 2021; Carrilho et al., 2023), adotadas na Caderneta da Gestante (Ministério da Saúde).
export const IMC_CAT = [
  { id: 'baixo', nome: 'Baixo peso', max: 18.5, total: [9.7, 12.2] },
  { id: 'eutrofia', nome: 'Peso adequado', max: 25, total: [8.0, 12.0] },
  { id: 'sobrepeso', nome: 'Sobrepeso', max: 30, total: [7.0, 9.0] },
  { id: 'obesidade', nome: 'Obesidade', max: 99, total: [5.0, 7.2] },
];
export const catIMC = imc => IMC_CAT.find(c => imc < c.max);
// faixa esperada de ganho acumulado (kg) na semana s — estimativa linear a partir da 14ª semana
export function faixaGanho(cat, s) {
  if (s <= 13) return null;
  const k = Math.min(1, (Math.min(s, 40) - 13) / 27);
  return [cat.total[0] * k, cat.total[1] * k];
}

// Triagem baseada no Get Active Questionnaire for Pregnancy (CSEP, 2021), ACOG (2020) e diretriz canadense (2019)
export const TRIAGEM = [
  'Sangramento vaginal persistente (no 2º ou 3º trimestre)',
  'Placenta prévia (placenta baixa) após 20 semanas',
  'Pressão alta na gestação ou pré-eclâmpsia',
  'Perda de líquido (bolsa rota)',
  'Trabalho de parto prematuro nesta gestação',
  'Colo do útero curto, insuficiência istmocervical ou cerclagem',
  'Gestação de gêmeos ou mais',
  'Doença do coração ou do pulmão',
  'Diabetes tipo 1, problema de tireoide ou pressão alta sem controle',
  'Anemia importante',
  'Restrição de crescimento do bebê',
  'Desmaios ou tonturas frequentes',
  'Outra condição em que o médico pediu para evitar exercícios',
];

// sinais para PARAR o exercício e procurar atendimento (ACOG 2020; SOGC/CSEP 2019)
export const PARE = [
  'Sangramento vaginal', 'Perda de líquido pela vagina', 'Contrações dolorosas e regulares', 'Dor na barriga ou no peito',
  'Falta de ar antes de começar o esforço', 'Tontura ou sensação de desmaio', 'Dor de cabeça forte', 'Fraqueza muscular que afete o equilíbrio',
  'Dor ou inchaço na panturrilha', 'Diminuição dos movimentos do bebê',
];

export const REGRAS_OURO = [
  ['🗣️', 'Teste da fala', 'Intensidade moderada: dá para conversar, mas não para cantar.'],
  ['💧', 'Hidratação', 'Beba água antes, durante e depois. Evite calor e umidade excessivos.'],
  ['🛌', 'Barriga para cima', 'A partir da semana 16, evite ficar muito tempo deitada de barriga para cima.'],
  ['🌬️', 'Não prenda o ar', 'Solte o ar no esforço. Nada de apneia (manobra de Valsalva).'],
  ['🤸', 'Sem impacto ou queda', 'Evite esportes de contato, com risco de queda, mergulho com cilindro e alta altitude.'],
  ['🍌', 'Coma antes', 'Faça um lanche leve 1 a 2 horas antes, para evitar hipoglicemia.'],
];

export const AVISOS = {
  agua: ['💧 Hora de beber água', 'Na gestação, a necessidade de água aumenta. Tenha uma garrafinha por perto.'],
  levantar: ['🚶‍♀️ Levante e movimente-se', 'Ficar muito tempo sentada piora o inchaço e a circulação. Ande 2–3 minutos e mexa os tornozelos.'],
};

// Dúvidas frequentes — [categoria, pergunta, resposta]
export const FAQ = [
  ['Exercícios', 'Exercício na gestação é seguro?', 'Sim, para gestantes sem contraindicações. As principais diretrizes (ACOG 2020, OMS 2020, diretriz canadense 2019 e o Guia de Atividade Física para a População Brasileira 2021) recomendam se movimentar durante toda a gestação. A atividade física não aumenta o risco de aborto, parto prematuro ou baixo peso do bebê.'],
  ['Exercícios', 'Quanto exercício devo fazer?', 'Pelo menos 150 minutos por semana de atividade moderada, distribuídos em 3 ou mais dias (o ideal é se mexer todos os dias), combinando aeróbico e fortalecimento muscular. Este plano chega a isso aos poucos.'],
  ['Exercícios', 'Nunca treinei. Posso começar agora?', 'Pode. O Guia Brasileiro e a diretriz canadense dizem que quem era inativa pode começar em qualquer momento da gestação, aumentando aos poucos. Por isso o plano para quem nunca treinou começa com 10 minutos de caminhada e séries curtas.'],
  ['Exercícios', 'Por que eu não recebo corrida no plano?', 'Corrida só aparece para quem já corria regularmente antes de engravidar. A gestação não é o momento de começar um esporte de impacto novo: caminhada, bicicleta e musculação trazem os mesmos benefícios com menos risco para a pelve e o assoalho pélvico.'],
  ['Exercícios', 'Como uso as zonas de frequência cardíaca?', 'Informe sua FC de repouso no Perfil: o app calcula suas zonas pela FC de reserva (método de Karvonen), como na diretriz canadense de 2019, que é a única diretriz que define faixas de batimentos para gestantes. A zona moderada (40 a 59% da reserva) é a principal. Como a FC sobe no repouso e responde de forma diferente na gestação, ACOG 2020 e revisões de 2025 recomendam usar junto a escala de esforço (12 a 14 de 20, "um pouco difícil") e o teste da fala (conversar, mas não cantar). Se a FC disser uma coisa e o corpo outra, siga o mais leve. Meça a FC de repouso de novo a cada 4 semanas.'],
  ['Exercícios', 'Existe um limite de 140 batimentos?', 'Não. O limite fixo de 140 bpm era uma recomendação de 1985 e foi abandonado pelas diretrizes atuais. Hoje se usam faixas individuais, pela idade e pela FC de repouso, junto com o esforço percebido e o teste da fala.'],
  ['Exercícios', 'Posso fazer musculação?', 'Sim. O treino de força é recomendado e revisões de 2023 a 2025 mostram benefícios: menos ganho de peso excessivo, menos dor, melhor humor e qualidade de vida. Use cargas moderadas, sempre sobrando repetições, sem prender o ar.'],
  ['Exercícios', 'Como sei se a intensidade está certa?', 'Use o teste da fala: você deve conseguir conversar, mas não cantar. Na escala de esforço de 6 a 20, fique entre 12 e 14 ("um pouco difícil").'],
  ['Exercícios', 'Posso deitar de barriga para cima?', 'No começo, sim. A partir da semana 16, evite ficar muito tempo nessa posição: o peso do útero pode comprimir a veia cava e causar tontura. Por isso o plano troca esses exercícios por versões sentada, inclinada ou de lado.'],
  ['Exercícios', 'Abdominal pode?', 'O abdominal tradicional (subir o tronco) não é indicado a partir do 2º trimestre. O plano usa exercícios de core que protegem a barriga: respiração com ativação do transverso, perdigueiro, prancha inclinada e lateral e pallof press.'],
  ['Exercícios', 'O que é diástase abdominal?', 'É o afastamento natural dos músculos retos do abdômen para dar espaço ao bebê; acontece em quase todas as gestantes no 3º trimestre. Se a barriga formar um "cone" ou "bico" durante um exercício, diminua a intensidade ou troque o exercício.'],
  ['Exercícios', 'Quando devo parar o exercício?', 'Pare e procure atendimento se tiver sangramento, perda de líquido, contrações dolorosas e regulares, dor na barriga ou no peito, tontura, dor de cabeça forte, falta de ar antes do esforço, dor ou inchaço na panturrilha ou diminuição dos movimentos do bebê.'],
  ['Exercícios', 'E se eu estiver enjoada ou cansada?', 'Faça só a respiração e o assoalho pélvico, ou uma caminhada curta. Pular um treino não tem problema. O importante é a constância ao longo das semanas.'],
  ['Exercícios', 'Posso treinar no calor?', 'Evite calor e umidade intensos e os horários entre 10h e 16h ao ar livre. Use roupas leves e beba água. Sauna e banheira muito quente também devem ser evitadas.'],
  ['Exercícios', 'Quais atividades devo evitar?', 'Esportes de contato ou com risco de queda (lutas, futebol, cavalgada, esqui, ginástica de solo), mergulho com cilindro, paraquedismo, exercícios em altitude acima de 2.500 m sem aclimatação, e yoga ou pilates em sala aquecida.'],
  ['Assoalho pélvico', 'Para que serve treinar o assoalho pélvico?', 'O treino diário reduz o risco de perda de urina na gestação e no pós-parto. Também ajuda na consciência do períneo para o parto.'],
  ['Assoalho pélvico', 'Como sei que estou contraindo certo?', 'Imagine que está segurando o xixi e o pum ao mesmo tempo, puxando para dentro e para cima, sem contrair glúteos ou coxas e sem prender a respiração. Na dúvida, uma fisioterapeuta pélvica pode avaliar.'],
  ['Assoalho pélvico', 'Por que relaxar o assoalho no fim da gestação?', 'No parto, o períneo precisa se abrir. Treinar o relaxamento com a respiração (sem fazer força) ajuda você a reconhecer essa sensação.'],
  ['Peso', 'Quanto peso devo ganhar?', 'Depende do seu IMC antes da gestação. Segundo as curvas brasileiras (Caderneta da Gestante): baixo peso, 9,7 a 12,2 kg; peso adequado, 8 a 12 kg; sobrepeso, 7 a 9 kg; obesidade, 5 a 7,2 kg até 40 semanas.'],
  ['Peso', 'Ganhei mais do que o esperado. E agora?', 'Não é para fazer dieta de emagrecimento na gestação. Converse com a equipe do pré-natal e, se possível, com uma nutricionista. Manter o plano de exercícios ajuda a controlar o ganho de peso.'],
  ['Peso', 'Perdi peso no começo. É normal?', 'No 1º trimestre, por causa do enjoo, uma pequena perda (até cerca de 1,5 kg) pode acontecer. Se a perda for maior ou houver vômitos frequentes, procure o pré-natal.'],
  ['Hidratação e alimentação', 'Quanta água devo beber?', 'Na gestação a necessidade aumenta em cerca de 300 mL por dia; uma referência é cerca de 2,3 L de água total por dia (água e alimentos). Beba mais nos dias de treino e de calor. Urina clara é um bom sinal.'],
  ['Hidratação e alimentação', 'Preciso comer antes do treino?', 'Sim, um lanche leve 1 a 2 horas antes (fruta, iogurte, pão integral) ajuda a evitar hipoglicemia e tontura.'],
  ['Hidratação e alimentação', 'Posso tomar café?', 'Com moderação: até cerca de 200 mg de cafeína por dia (aproximadamente 2 xícaras pequenas de café coado), segundo recomendações internacionais.'],
  ['1º trimestre', 'Enjoo é sinal de problema?', 'Não, é muito comum e costuma melhorar perto da semana 12 a 14. Comer pouco e várias vezes, evitar ficar em jejum e cheiros fortes ajudam. Vômitos que impedem de comer ou beber precisam de avaliação.'],
  ['1º trimestre', 'O cansaço extremo é normal?', 'Sim. Os hormônios e o aumento do volume de sangue deixam muitas mulheres exaustas. Movimento leve costuma melhorar a disposição.'],
  ['1º trimestre', 'Quais exames são feitos no início?', 'Exames de sangue e urina, tipagem sanguínea, sorologias e o ultrassom do 1º trimestre (entre 11 e 14 semanas), conforme a sua equipe de pré-natal.'],
  ['2º trimestre', 'Quando vou sentir o bebê mexer?', 'Entre 16 e 25 semanas, geralmente mais cedo para quem já teve filhos. No começo parecem bolhinhas ou borboletas.'],
  ['2º trimestre', 'Dor nas laterais da barriga é normal?', 'Pontadas rápidas ao mudar de posição costumam ser dos ligamentos que sustentam o útero. Dor forte, constante ou com sangramento precisa de avaliação.'],
  ['2º trimestre', 'O que é a curva glicêmica?', 'É o exame de glicose feito entre 24 e 28 semanas para identificar diabetes gestacional. A atividade física regular reduz o risco de diabetes gestacional.'],
  ['3º trimestre', 'O que são contrações de treinamento?', 'São as contrações de Braxton-Hicks: a barriga endurece, sem dor forte e sem ritmo regular. Se ficarem regulares e doloridas, ou antes de 37 semanas forem frequentes, procure atendimento.'],
  ['3º trimestre', 'Como contar os movimentos do bebê?', 'A partir de 28 semanas, escolha um horário calmo e perceba os movimentos. Se notar que ele está se mexendo bem menos que o habitual, procure atendimento no mesmo dia.'],
  ['3º trimestre', 'Qual a melhor posição para dormir?', 'De lado, com um travesseiro entre os joelhos. Dormir de lado no 3º trimestre está associado a mais segurança para o bebê.'],
  ['3º trimestre', 'Inchaço nas pernas é normal?', 'Inchaço leve no fim do dia é comum. Inchaço súbito no rosto e nas mãos, com dor de cabeça ou visão embaçada, pode ser pré-eclâmpsia: procure atendimento.'],
  ['3º trimestre', 'O exercício ajuda no parto?', 'Gestantes ativas têm menos chance de cesárea e de parto instrumental, além de recuperação mais rápida no pós-parto, segundo o ACOG.'],
  ['Pós-parto', 'Quando posso voltar a treinar depois do parto?', 'Caminhadas leves, respiração e assoalho pélvico podem começar nos primeiros dias, se o parto foi sem complicações. Para treinos mais intensos e corrida, espere a liberação da equipe; a corrida costuma ser reintroduzida depois de 12 semanas, com avaliação do assoalho pélvico.'],
  ['Segurança', 'O app substitui o pré-natal?', 'Não. O MATHERNITY é um plano de exercícios para gestantes saudáveis e um diário da gestação. Faça todas as consultas do pré-natal e mostre este plano à sua equipe.'],
  ['Segurança', 'Tenho uma das condições da triagem. Posso usar?', 'Você precisa da liberação do seu médico ou obstetra antes. Algumas condições permitem exercícios adaptados; outras pedem só atividades leves do dia a dia.'],
];

export const REFERENCIAS = [
  ['ACOG Committee Opinion nº 804: Physical Activity and Exercise During Pregnancy and the Postpartum Period. Obstet Gynecol, 2020.', 'https://pubmed.ncbi.nlm.nih.gov/33481513/'],
  ['Mottola MF et al. 2019 Canadian Guideline for Physical Activity Throughout Pregnancy (SOGC/CSEP). Br J Sports Med, 2018.', 'https://csepguidelines.ca/?p=1037'],
  ['CSEP. Get Active Questionnaire for Pregnancy (triagem para atividade física na gestação), 2021.', 'https://csep.ca/2021/05/27/get-active-questionnaire-for-pregnancy/'],
  ['OMS. Diretrizes sobre atividade física e comportamento sedentário, 2020.', 'https://www.who.int/publications/i/item/9789240015128'],
  ['Ministério da Saúde. Guia de Atividade Física para a População Brasileira — capítulo Gestantes e mulheres no pós-parto, 2021.', 'https://rbafs.org.br/RBAFS/article/view/14561'],
  ['Ministério da Saúde. Caderneta da Gestante (curvas de ganho de peso gestacional).', 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-mulher/publicacoes/caderneta-brasileira-da-gestante.pdf'],
  ['Kac G et al. Gestational weight gain charts: results from the Brazilian Maternal and Child Nutrition Consortium. Am J Clin Nutr, 2021.', 'https://pubmed.ncbi.nlm.nih.gov/33740055/'],
  ['Surita FG et al. Orientações sobre como monitorar o ganho de peso gestacional durante o pré-natal. Febrasgo/Femina, 2023.', 'https://femina.org.br/article/orientacoes-sobre-como-monitorar-o-ganho-de-peso-gestacional-durante-o-pre-natal-numero-2-fevereiro-2023/'],
  ['Revisão sistemática e meta-análise: treino resistido na gestação e desfechos da gestação, parto, bebê e assoalho pélvico, 2025.', 'https://pubmed.ncbi.nlm.nih.gov/40610191'],
  ['Redondo-Delgado et al. Effects of strength training on quality of life in pregnant women: a systematic review. Acta Obstet Gynecol Scand, 2025.', 'https://obgyn.onlinelibrary.wiley.com/doi/10.1111/aogs.15122'],
  ['Prevett C et al. Impact of heavy resistance training on pregnancy and postpartum health outcomes. Int Urogynecol J, 2023.', 'https://pubmed.ncbi.nlm.nih.gov/36331580/'],
  ['Wowdzia JB et al. Maternal and fetal cardiovascular responses to acute high-intensity interval and moderate-intensity continuous training exercise during pregnancy. Med Sci Sports Exerc, 2023.', 'https://pubmed.ncbi.nlm.nih.gov/37213048/'],
  ['Kiserud T et al. The World Health Organization Fetal Growth Charts. PLoS Med, 2017.', 'https://pubmed.ncbi.nlm.nih.gov/28118360/'],
];
