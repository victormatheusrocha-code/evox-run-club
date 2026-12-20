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

const FORTALECIMENTO = [
  { nome: "Elevação de panturrilha", como: "Em pé, suba na ponta dos pés e desça devagar. Pode se apoiar numa parede.", reps: "15" },
  { nome: "Tibial anterior", como: "Encostado na parede, pés um pouco à frente, levante a ponta dos pés e desça devagar.", reps: "15" },
  { nome: "Abdução de quadril (glúteo médio)", como: "Deitado de lado, perna de cima esticada, suba a perna até a altura do quadril e desça devagar.", reps: "12 de cada lado" },
  { nome: "Ponte de glúteo", como: "Deitado de barriga para cima, joelhos dobrados, suba o quadril e segure 2 segundos.", reps: "12" },
  { nome: "Prancha", como: "Apoiado nos antebraços e na ponta dos pés, corpo reto da cabeça aos calcanhares.", reps: "20 a 30 segundos" },
  { nome: "Superman", como: "Deitado de barriga para baixo, levante braços e pernas juntos e segure 2 segundos.", reps: "10" },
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
