// Conteúdo da planilha "Do zero aos 5 km" — EVOX Running Club
// Terça e quinta por tempo; sábado por distância.
const AQ_TEMPO = "5 minutos de caminhada moderada.";
const DQ_TEMPO = "5 minutos de caminhada leve.";
const AQ_DIST = "400 metros de caminhada moderada.";
const DQ_DIST = "400 metros de caminhada leve.";

const TIPOS = {
  ter: { dia: "Terça", nome: "Corrida leve em trechos", medida: "Por tempo" },
  qui: { dia: "Quinta", nome: "Corrida forte (tiros)", medida: "Por tempo" },
  sab: { dia: "Sábado", nome: "Corrida leve por distância", medida: "Por distância" },
};

const SEMANAS = [
  {
    ter: { principal: "Corra 1 minuto e caminhe 2 minutos. Repita 6 vezes.", objetivo: "Correr 1 minuto sem parar, num ritmo em que dá para conversar.", pse: "PSE 3–4" },
    qui: { principal: "Corra 30 segundos em ritmo forte (tiro) e caminhe 1 minuto e 30 segundos. Repita 6 vezes.", objetivo: "Sentir o corpo acelerar sem chegar ao máximo.", pse: "PSE 6–7 nos tiros" },
    sab: { principal: "Corra 200 metros e caminhe 200 metros. Repita 6 vezes.", objetivo: "Completar 1,2 km de corrida no total, sempre leve.", pse: "PSE 3–4" },
  },
  {
    ter: { principal: "Corra 2 minutos e caminhe 2 minutos. Repita 4 vezes.", objetivo: "Dobrar o tempo de cada trecho de corrida.", pse: "PSE 3–4" },
    qui: { principal: "Corra 30 segundos em ritmo forte (tiro) e caminhe 1 minuto e 30 segundos. Repita 8 vezes.", objetivo: "Manter o mesmo ritmo do primeiro ao último tiro.", pse: "PSE 6–7 nos tiros" },
    sab: { principal: "Corra 300 metros e caminhe 200 metros. Repita 5 vezes.", objetivo: "Completar 1,5 km de corrida no total.", pse: "PSE 3–4" },
  },
  {
    ter: { principal: "Corra 2 minutos e caminhe 1 minuto e 30 segundos. Repita 5 vezes.", objetivo: "Correr com menos tempo de caminhada entre os trechos.", pse: "PSE 3–4" },
    qui: { principal: "Corra 30 segundos em ritmo forte (tiro) e caminhe 1 minuto e 30 segundos. Repita 10 vezes.", objetivo: "Completar 10 tiros com boa postura até o final.", pse: "PSE 6–7 nos tiros" },
    sab: { principal: "Corra 500 metros e caminhe 200 metros. Repita 4 vezes.", objetivo: "Completar 2 km de corrida no total.", pse: "PSE 3–4" },
  },
  {
    ter: { principal: "Corra 3 minutos e caminhe 1 minuto e 30 segundos. Repita 4 vezes.", objetivo: "Correr 3 minutos seguidos sem perder o fôlego.", pse: "PSE 3–4" },
    qui: { principal: "Corra 30 segundos em ritmo forte (tiro) e caminhe 1 minuto. Repita 10 vezes.", objetivo: "Recuperar em menos tempo entre um tiro e outro.", pse: "PSE 6–7 nos tiros" },
    sab: { principal: "Corra 800 metros e caminhe 200 metros. Repita 3 vezes.", objetivo: "Completar 2,4 km de corrida no total.", pse: "PSE 3–4" },
  },
  {
    ter: { principal: "Corra 4 minutos e 30 segundos e caminhe 1 minuto e 30 segundos. Repita 3 vezes.", objetivo: "Trechos mais longos, mantendo a respiração tranquila.", pse: "PSE 3–4" },
    qui: { principal: "Corra 30 segundos em ritmo forte (tiro), depois 30 segundos de corrida leve e 30 segundos de caminhada. Repita 10 vezes.", objetivo: "Começar a trocar parte da caminhada por corrida leve.", pse: "PSE 6–7 nos tiros e 3–4 na corrida leve" },
    sab: { principal: "Corra 1 km e caminhe 200 metros. Repita 3 vezes.", objetivo: "Correr 1 km inteiro sem parar, 3 vezes.", pse: "PSE 3–4" },
  },
  {
    ter: { principal: "Corra 6 minutos e caminhe 1 minuto. Repita 3 vezes.", objetivo: "Só 1 minuto de caminhada entre trechos de 6 minutos.", pse: "PSE 3–4" },
    qui: { principal: "Corra 30 segundos em ritmo forte (tiro) e 1 minuto em corrida leve. Repita 10 vezes, sem caminhar entre os tiros.", objetivo: "15 minutos correndo, alternando corrida forte e corrida leve.", pse: "PSE 6–7 nos tiros e 3–4 na corrida leve" },
    sab: { principal: "Corra 2 km, caminhe 200 metros e corra mais 1,5 km.", objetivo: "Completar 3,5 km de corrida com uma única pausa.", pse: "PSE 3–4" },
  },
  {
    ter: { principal: "Corra 10 minutos e caminhe 1 minuto. Repita 2 vezes.", objetivo: "Correr 10 minutos seguidos, duas vezes.", pse: "PSE 3–4" },
    qui: { principal: "Corra 30 segundos em ritmo forte (tiro) e 1 minuto em corrida leve. Repita 12 vezes, sem caminhar entre os tiros.", objetivo: "18 minutos correndo, alternando corrida forte e corrida leve.", pse: "PSE 6–7 nos tiros e 3–4 na corrida leve" },
    sab: { principal: "Corra 4 km sem parar.", objetivo: "Completar 4 km contínuos, num ritmo em que dá para conversar.", pse: "PSE 3–4" },
  },
  {
    nota: "Terça e quinta ficam mais curtas para você chegar descansado ao sábado.",
    ter: { principal: "Corra 20 minutos sem parar.", objetivo: "20 minutos contínuos, bem confortável.", pse: "PSE 3–4" },
    qui: { principal: "Corra 30 segundos em ritmo forte (tiro) e 1 minuto em corrida leve. Repita 6 vezes.", objetivo: "Deixar as pernas soltas para o sábado.", pse: "PSE 6–7 nos tiros e 3–4 na corrida leve" },
    sab: { titulo: "Seus primeiros 5 km", principal: "Corra 5 km sem caminhar.", objetivo: "Completar os 5 km. Comece mais devagar do que você acha que precisa: o ritmo certo é o que dá para manter até o fim.", pse: "Corrida leve (PSE 3–4) no começo e, se estiver bem, corrida moderada (PSE 5) no último quilômetro" },
  },
];

// Lista plana com ids estáveis: s1-ter, s1-qui, s1-sab ...
const KM_SAB = [3.2, 3.3, 3.6, 3.8, 4.4, 4.5, 4.8, 5.8];
const TREINOS = [];
SEMANAS.forEach((s, i) => {
  ["ter", "qui", "sab"].forEach((d) => {
    const t = s[d];
    const dist = d === "sab";
    TREINOS.push({
      id: `s${i + 1}-${d}`,
      semana: i + 1,
      dia: d,
      diaNome: TIPOS[d].dia,
      nome: t.titulo || TIPOS[d].nome,
      medida: TIPOS[d].medida,
      aquecimento: dist ? AQ_DIST : AQ_TEMPO,
      principal: t.principal,
      desaquecimento: dist ? DQ_DIST : DQ_TEMPO,
      objetivo: t.objetivo,
      pse: t.pse,
    });
  });
});

// Fortalecimento: 3 treinos que se alternam (A, B, C).
// Cada exercício tem 2 poses (a e b) do bonequinho animado. Ângulos em graus,
// direção absoluta: 0 = para baixo, 90 = para a frente (direita), 180 = para cima.
// t = tronco (do quadril ao pescoço); aN/aF = braço perto/longe [braço, antebraço];
// lN/lF = perna perto/longe [coxa, canela, pé]; null = segmento escondido.
// fix = [articulação, x, y]: ponto que fica parado no desenho (viewBox 160 x 120, chão em y 108).
// dest = partes em verde (o que trabalha): torso, hip, thighN, shinN, footN, shinF...
const FORCA = [
  { id: "A", nome: "Pés e pernas", foco: "Tornozelo, panturrilha e coxa: a base da passada.", ex: [
    { nome: "Elevação de panturrilha", reps: "15", dica: "Suba na ponta dos pés e desça em 3 segundos.",
      passos: ["Em pé, pés na largura do quadril. Pode apoiar as mãos numa parede.", "Suba o mais alto que conseguir, sem pressa.", "Desça devagar, contando até 3."],
      evite: "Jogar o peso para o dedinho do pé.", dest: ["shinN", "shinF"],
      a: { t: 180, aN: [8, 8], aF: [-6, -6], lN: [0, 0, 90], lF: [3, 3, 90], fix: ["toeN", 88, 108] },
      b: { t: 180, aN: [8, 8], aF: [-6, -6], lN: [0, 0, 50], lF: [3, 3, 50], fix: ["toeN", 88, 108] } },
    { nome: "Tibial na parede", reps: "15", dica: "Costas na parede, levante a ponta dos pés.",
      passos: ["Encoste as costas na parede, com os pés um passo à frente.", "Levante a ponta dos pés, mantendo os calcanhares no chão.", "Desça devagar."],
      evite: "Dobrar os joelhos para ajudar.", dest: ["shinN", "footN"], props: [{ tipo: "parede", x: 36 }],
      a: { t: 200, aN: [8, 8], aF: [4, 4], lN: [14, 14, 90], lF: [16, 16, 90], fix: ["ankleN", 72, 108] },
      b: { t: 200, aN: [8, 8], aF: [4, 4], lN: [14, 14, 128], lF: [16, 16, 128], fix: ["ankleN", 72, 108] } },
    { nome: "Agachamento", reps: "12", dica: "Quadril para trás, como quem vai sentar numa cadeira.",
      passos: ["Pés na largura dos ombros, braços à frente.", "Desça levando o quadril para trás, até onde for confortável.", "Suba empurrando o chão com os pés inteiros."],
      evite: "Deixar os joelhos caírem para dentro.", dest: ["thighN", "hip"],
      a: { t: 180, aN: [90, 90], aF: [86, 86], lN: [0, 0, 90], lF: [2, 2, 90], fix: ["ankleN", 78, 108] },
      b: { t: 145, aN: [92, 92], aF: [88, 88], lN: [72, -22, 90], lF: [70, -20, 90], fix: ["ankleN", 78, 108] } },
    { nome: "Afundo parado", reps: "10 de cada lado", dica: "Um pé à frente, desça o joelho de trás em direção ao chão.",
      passos: ["Dê um passo grande à frente. O pé de trás fica na ponta.", "Desça reto, até o joelho de trás quase tocar o chão.", "Suba e repita. Depois troque de perna."],
      evite: "Inclinar o tronco para a frente.", dest: ["thighN", "hip"],
      a: { t: 180, aN: [-15, 40], aF: [-10, 45], lN: [20, 20, 90], lF: [-35, -45, 40], fix: ["ankleN", 98, 108] },
      b: { t: 180, aN: [-15, 40], aF: [-10, 45], lN: [85, 0, 90], lF: [-8, -85, 80], fix: ["ankleN", 98, 108] } },
    { nome: "Equilíbrio em um pé", reps: "30 s de cada lado", dica: "Fique num pé só, com o joelho da outra perna para cima.",
      passos: ["Apoie num pé só, com o joelho levemente solto.", "Suba o outro joelho até a altura do quadril.", "Ficou fácil? Faça de olhos fechados."],
      evite: "Travar o joelho de apoio.", dest: ["shinF", "footF"],
      a: { t: 180, aN: [60, 80], aF: [-40, -30], lN: [85, 0, 90], lF: [0, 0, 90], fix: ["ankleF", 80, 108] },
      b: { t: 177, aN: [52, 72], aF: [-32, -22], lN: [82, 3, 90], lF: [2, 2, 90], fix: ["ankleF", 80, 108] } },
  ] },
  { id: "B", nome: "Quadril e glúteos", foco: "Joelho estável e força para subir ladeiras.", ex: [
    { nome: "Ponte de glúteo", reps: "12", dica: "Suba o quadril e segure 2 segundos lá em cima.",
      passos: ["Deitado de barriga para cima, joelhos dobrados, pés no chão.", "Empurre o chão com os calcanhares e suba o quadril.", "Segure 2 segundos, apertando o glúteo, e desça devagar."],
      evite: "Arquear a lombar no alto.", dest: ["hip", "thighN"],
      a: { t: -90, aN: [80, 90], aF: [82, 90], lN: [140, 15, 90], lF: [138, 17, 90], fix: ["ankleN", 112, 108] },
      b: { t: -75, aN: [80, 90], aF: [82, 90], lN: [115, 0, 90], lF: [113, 2, 90], fix: ["ankleN", 112, 108] } },
    { nome: "Abdução deitado de lado", reps: "12 de cada lado", dica: "Perna de cima esticada, suba até a altura do quadril.",
      passos: ["Deite de lado, com o corpo em linha reta.", "Suba a perna de cima, com a ponta do pé virada para a frente.", "Desça devagar, sem encostar uma perna na outra."],
      evite: "Girar o quadril para trás.", dest: ["hip", "thighN"],
      a: { t: -90, aN: [90, 90], aF: [-100, -100], lN: [93, 93, null], lF: [90, 90, null], fix: ["hip", 74, 103] },
      b: { t: -90, aN: [90, 90], aF: [-100, -100], lN: [122, 122, null], lF: [90, 90, null], fix: ["hip", 74, 103] } },
    { nome: "Subida no degrau", reps: "10 de cada lado", dica: "Suba no degrau empurrando com a perna da frente.",
      passos: ["Use um degrau de escada ou um banco firme e baixo.", "Coloque um pé no degrau e suba usando essa perna.", "Desça devagar com a mesma perna. Depois troque."],
      evite: "Dar impulso com o pé que ficou no chão.", dest: ["thighN", "hip"], vb: "-10 -16 180 135", props: [{ tipo: "degrau", x: 88, y: 92, w: 50, h: 16 }],
      a: { t: 170, aN: [-20, -10], aF: [25, 40], lN: [70.2, -6.2, 90], lF: [0, 0, 90], fix: ["ankleF", 78, 108] },
      b: { t: 178, aN: [15, 40], aF: [-15, -5], lN: [0, 0, 90], lF: [60, -5, 90], fix: ["ankleN", 98, 92] } },
    { nome: "Levantamento terra em uma perna", reps: "8 de cada lado", dica: "Incline o tronco e leve a outra perna para trás, em linha.",
      passos: ["Em pé num pé só, joelho de apoio levemente dobrado.", "Incline o tronco à frente e leve a outra perna para trás, como uma gangorra.", "Volte devagar. Se precisar, apoie a mão numa parede."],
      evite: "Arredondar as costas.", dest: ["hip", "thighN"],
      a: { t: 180, aN: [0, 0], aF: [3, 3], lN: [0, 0, 90], lF: [-10, -10, 60], fix: ["ankleN", 76, 108] },
      b: { t: 100, aN: [0, 0], aF: [4, 4], lN: [8, -4, 90], lF: [-100, -100, 0], fix: ["ankleN", 76, 108] } },
  ] },
  { id: "C", nome: "Abdômen e lombar", foco: "Tronco firme para manter a postura até o fim da corrida.", ex: [
    { nome: "Prancha", reps: "20 a 30 s", dica: "Corpo reto da cabeça aos calcanhares.",
      passos: ["Apoie os antebraços e a ponta dos pés no chão.", "Cotovelos embaixo dos ombros, abdômen firme.", "Respire normalmente enquanto segura."],
      evite: "Deixar o quadril cair ou subir demais.", dest: ["torso"], segure: true,
      a: { t: 95.6, aN: [0, 90], aF: [0, 90], lN: [-84.4, -84.4, 10], lF: [-84.4, -84.4, 10], fix: ["elbowN", 110, 108] },
      b: { t: 96.4, aN: [0, 90], aF: [0, 90], lN: [-83.6, -83.6, 10], lF: [-83.6, -83.6, 10], fix: ["elbowN", 110, 108] } },
    { nome: "Prancha lateral com joelhos", reps: "15 a 20 s de cada lado", dica: "Apoie antebraço e joelhos, suba o quadril.",
      passos: ["Deite de lado com os joelhos dobrados.", "Apoie o antebraço, com o cotovelo embaixo do ombro.", "Suba o quadril até o corpo ficar reto e segure."],
      evite: "Deixar o ombro afundar.", dest: ["torso", "hip"],
      a: { t: 112.5, aN: [0, 90], aF: [180, 180], lN: [-85, null, null], lF: [-87, null, null], fix: ["elbowN", 112, 108] },
      b: { t: 105, aN: [0, 90], aF: [180, 180], lN: [-75, null, null], lF: [-77, null, null], fix: ["elbowN", 112, 108] } },
    { nome: "Dead bug", reps: "8 de cada lado", dica: "Estique braço e perna opostos, sem tirar a lombar do chão.",
      passos: ["Deitado, braços para o teto e joelhos dobrados no alto.", "Estique um braço para trás e a perna oposta para a frente.", "Volte e troque de lado."],
      evite: "Descolar a lombar do chão.", dest: ["torso"],
      a: { t: -90, aN: [180, 180], aF: [178, 178], lN: [180, 90, 90], lF: [178, 92, 92], fix: ["hip", 88, 103] },
      b: { t: -90, aN: [265, 265], aF: [178, 178], lN: [180, 90, 90], lF: [108, 100, 100], fix: ["hip", 88, 103] } },
    { nome: "Perdigueiro", reps: "8 de cada lado", dica: "De quatro apoios, estique braço e perna opostos.",
      passos: ["Mãos embaixo dos ombros, joelhos embaixo do quadril.", "Estique um braço à frente e a perna oposta para trás.", "Segure 2 segundos e troque de lado."],
      evite: "Girar o quadril ao subir a perna.", dest: ["torso", "hip"],
      a: { t: 105, aN: [0, 0], aF: [2, 2], lN: [0, -90, -80], lF: [2, -88, -80], fix: ["kneeN", 60, 108] },
      b: { t: 100, aN: [100, 100], aF: [2, 2], lN: [0, -90, -80], lF: [-95, -95, -95], fix: ["kneeN", 60, 108] } },
    { nome: "Superman", reps: "10", dica: "De barriga para baixo, levante braços e pernas juntos.",
      passos: ["Deite de barriga para baixo, braços esticados à frente.", "Levante braços, peito e pernas ao mesmo tempo.", "Segure 2 segundos e desça devagar."],
      evite: "Jogar a cabeça para trás. Olhe para o chão.", dest: ["torso", "hip"],
      a: { t: 90, aN: [92, 92], aF: [92, 92], lN: [-90, -90, -90], lF: [-90, -90, -90], fix: ["hip", 66, 104] },
      b: { t: 100, aN: [105, 105], aF: [105, 105], lN: [-100, -100, -100], lF: [-100, -100, -100], fix: ["hip", 66, 104] } },
  ] },
];

const PARQ = [
  "Algum médico já disse que você tem algum problema de coração e que só deveria fazer atividade física com recomendação médica?",
  "Você sente dor no peito quando faz atividade física?",
  "No último mês, você sentiu dor no peito mesmo sem estar fazendo atividade física?",
  "Você perde o equilíbrio por causa de tontura ou já perdeu a consciência alguma vez?",
  "Você tem algum problema nos ossos ou nas articulações que pode piorar com atividade física?",
  "Algum médico receita remédio para sua pressão arterial ou para o coração?",
  "Você sabe de algum outro motivo pelo qual não deveria fazer atividade física?",
];

const PONTOS = { treino: 10, post: 20 };
const NIVEIS = [
  { pontos: 100, desconto: 5 },
  { pontos: 200, desconto: 10 },
  { pontos: 300, desconto: 15 },
];
const PRAZO_DESCONTO_DIAS = 30; // dias para usar o desconto, contados do treino de 5 km (s8-sab)
const BONUS_CADASTRO = 20; // pontos ganhos ao se cadastrar (igual ao banco)
