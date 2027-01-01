// Conteúdo da planilha "Do zero aos 5 km" — EVOX Running Club
// Treinos 1 e 2 por tempo; treino 3 por distância. Os dias da semana são livres (dias alternados).
const AQ_TEMPO = "5 minutos de caminhada moderada.";
const DQ_TEMPO = "5 minutos de caminhada leve.";
const AQ_DIST = "400 metros de caminhada moderada.";
const DQ_DIST = "400 metros de caminhada leve.";

const TIPOS = {
  ter: { dia: "Treino 1", tipo: "Corrida leve em trechos", curto: "Leve em trechos", medida: "Por tempo" },
  qui: { dia: "Treino 2", tipo: "Corrida intervalada", curto: "Intervalado", medida: "Por tempo" },
  sab: { dia: "Treino 3", tipo: "Corrida leve por distância", curto: "Distância", medida: "Por distância" },
};

// Fases: cada uma tem 2 semanas. A fase seguinte libera quando todos os
// treinos das fases anteriores estão marcados (como num jogo).
const FASES = [
  { n: 1, nome: "Primeiros passos", semanas: [1, 2] },
  { n: 2, nome: "Ganhando fôlego", semanas: [3, 4] },
  { n: 3, nome: "Correndo de verdade", semanas: [5, 6] },
  { n: 4, nome: "Rumo aos 5 km", semanas: [7, 8] },
];

const SEMANAS = [
  {
    ter: { titulo: "O primeiro minuto", principal: "Corra 1 minuto e caminhe 2 minutos. Repita 6 vezes.", objetivo: "Correr 1 minuto sem parar, num ritmo em que dá para conversar.", pse: "PSE 3–4" },
    qui: { titulo: "Primeiro intervalado", principal: "Corra 30 segundos em ritmo forte e caminhe 1 minuto e 30 segundos. Repita 6 vezes.", objetivo: "Sentir o corpo acelerar sem chegar ao máximo.", pse: "PSE 6–7 nos trechos fortes" },
    sab: { titulo: "Seu primeiro 1,2 km", principal: "Corra 200 metros e caminhe 200 metros. Repita 6 vezes.", objetivo: "Completar 1,2 km de corrida no total, sempre leve.", pse: "PSE 3–4" },
  },
  {
    ter: { titulo: "Dobrando a dose", principal: "Corra 2 minutos e caminhe 2 minutos. Repita 4 vezes.", objetivo: "Dobrar o tempo de cada trecho de corrida.", pse: "PSE 3–4" },
    qui: { titulo: "Oito acelerações", principal: "Corra 30 segundos em ritmo forte e caminhe 1 minuto e 30 segundos. Repita 8 vezes.", objetivo: "Manter o mesmo ritmo da primeira à última aceleração.", pse: "PSE 6–7 nos trechos fortes" },
    sab: { titulo: "Rumo ao 1,5 km", principal: "Corra 300 metros e caminhe 200 metros. Repita 5 vezes.", objetivo: "Completar 1,5 km de corrida no total.", pse: "PSE 3–4" },
  },
  {
    ter: { titulo: "Menos pausa, mais corrida", principal: "Corra 2 minutos e caminhe 1 minuto e 30 segundos. Repita 5 vezes.", objetivo: "Correr com menos tempo de caminhada entre os trechos.", pse: "PSE 3–4" },
    qui: { titulo: "Primeira pirâmide", principal: "Corra em ritmo forte 30 segundos, 45 segundos, 1 minuto, 1 minuto, 45 segundos e 30 segundos. Caminhe 1 minuto e 30 segundos depois de cada um.", objetivo: "Subir e descer a pirâmide no mesmo ritmo: o último trecho tão bom quanto o primeiro.", pse: "PSE 6–7 nos trechos fortes" },
    sab: { titulo: "Dois quilômetros", principal: "Corra 500 metros e caminhe 200 metros. Repita 4 vezes.", objetivo: "Completar 2 km de corrida no total.", pse: "PSE 3–4" },
  },
  {
    ter: { titulo: "Três minutos de fôlego", principal: "Corra 3 minutos e caminhe 1 minuto e 30 segundos. Repita 4 vezes.", objetivo: "Correr 3 minutos seguidos sem perder o fôlego.", pse: "PSE 3–4" },
    qui: { titulo: "Recuperação mais curta", principal: "Corra 30 segundos em ritmo forte e caminhe 1 minuto. Repita 10 vezes.", objetivo: "Recuperar em menos tempo entre uma aceleração e outra.", pse: "PSE 6–7 nos trechos fortes" },
    sab: { titulo: "Trechos de 800 metros", principal: "Corra 800 metros e caminhe 200 metros. Repita 3 vezes.", objetivo: "Completar 2,4 km de corrida no total.", pse: "PSE 3–4" },
  },
  {
    ter: { titulo: "Cinco minutos", principal: "Corra 5 minutos e caminhe 1 minuto e 30 segundos. Repita 3 vezes.", objetivo: "Trechos mais longos, mantendo a respiração tranquila.", pse: "PSE 3–4" },
    qui: { titulo: "Escada que encurta", principal: "Em ritmo forte: 2 vezes 1 minuto, 4 vezes 30 segundos e 4 vezes 15 segundos. Depois de cada trecho forte, faça o mesmo tempo em corrida leve ou caminhada.", objetivo: "Os trechos ficam mais curtos e um pouco mais rápidos. Comece a trocar a caminhada por corrida leve.", pse: "PSE 6–7 nos trechos fortes e 3–4 na recuperação" },
    sab: { titulo: "Um quilômetro inteiro", principal: "Corra 1 km e caminhe 200 metros. Repita 3 vezes.", objetivo: "Correr 1 km inteiro sem parar, 3 vezes.", pse: "PSE 3–4" },
  },
  {
    ter: { titulo: "Oito minutos seguidos", principal: "Corra 8 minutos e caminhe 1 minuto. Repita 2 vezes. Depois, corra mais 5 minutos.", objetivo: "Só 1 minuto de caminhada entre trechos de 8 minutos.", pse: "PSE 3–4" },
    qui: { titulo: "Quinze minutos correndo", principal: "Corra 30 segundos em ritmo forte e 1 minuto em corrida leve. Repita 10 vezes, sem caminhar entre as acelerações.", objetivo: "15 minutos correndo, alternando corrida forte e corrida leve.", pse: "PSE 6–7 nos trechos fortes e 3–4 na corrida leve" },
    sab: { titulo: "4 km com uma pausa", principal: "Corra 2,5 km, caminhe 200 metros e corra mais 1,5 km.", objetivo: "Completar 4 km de corrida com uma única pausa.", pse: "PSE 3–4" },
  },
  {
    ter: { titulo: "Quinze minutos sem parar", principal: "Corra 15 minutos, caminhe 1 minuto e corra mais 8 minutos.", objetivo: "Correr 15 minutos seguidos: o ensaio para o treino 3.", pse: "PSE 3–4" },
    qui: { titulo: "Acelerações de 45 segundos", principal: "Corra 45 segundos em ritmo forte e 1 minuto e 15 segundos em corrida leve. Repita 8 vezes, sem caminhar.", objetivo: "16 minutos correndo, com acelerações mais longas no ritmo que você já conhece.", pse: "PSE 6–7 nos trechos fortes e 3–4 na corrida leve" },
    sab: { titulo: "4 km sem parar", principal: "Corra 4 km sem parar. Se precisar, caminhe 1 minuto depois do 3º km e termine correndo.", objetivo: "Os mesmos 4 km da semana passada, agora sem a pausa. Vá num ritmo em que dá para conversar.", pse: "PSE 3–4" },
  },
  {
    nota: "Os treinos 1 e 2 ficam mais curtos para você chegar descansado ao treino 3.",
    ter: { titulo: "Vinte minutos", principal: "Corra 20 minutos sem parar.", objetivo: "20 minutos contínuos, bem confortável.", pse: "PSE 3–4" },
    qui: { titulo: "Pernas soltas", principal: "Corra 30 segundos em ritmo forte e 1 minuto em corrida leve. Repita 6 vezes.", objetivo: "Deixar as pernas soltas para o treino 3.", pse: "PSE 6–7 nos trechos fortes e 3–4 na corrida leve" },
    sab: { titulo: "Seus primeiros 5 km", principal: "Corra 5 km sem caminhar.", objetivo: "Completar os 5 km. Comece mais devagar do que você acha que precisa: o ritmo certo é o que dá para manter até o fim.", pse: "Corrida leve (PSE 3–4) no começo e, se estiver bem, corrida moderada (PSE 5) no último quilômetro" },
  },
];

// Lista plana com ids estáveis: s1-ter, s1-qui, s1-sab ...
// Frase do dia de descanso, uma por semana.
const DESCANSO = [
  "Dia de descanso também é treino: é nele que o corpo fica mais forte.",
  "Descansar um dia entre os treinos é o que deixa você voltar melhor no próximo.",
  "Perna cansada? É o corpo se adaptando. O descanso termina o serviço.",
  "No dia livre, uma caminhada leve vale. Correr, só no próximo treino.",
  "Dormir bem conta como treino. Sério.",
  "Corpo descansado aguenta mais. Respeite o dia livre.",
  "Falta pouco. O descanso de hoje é o fôlego de amanhã.",
  "Semana da prova: descanse bem entre os treinos e chegue inteiro nos 5 km.",
];
const KM_SAB = [3.2, 3.3, 3.6, 3.8, 4.4, 5.0, 4.8, 5.8];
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
      nome: t.titulo,
      tipo: TIPOS[d].tipo,
      tipoCurto: TIPOS[d].curto,
      fase: Math.ceil((i + 1) / 2),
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
  { id: "A", nome: "Empurrar", foco: "Pernas, peito e ombros. Comece pelo bloco de corrida, com as pernas descansadas.", corrida: [
    { nome: "Pogo jump", musc: "Panturrilha e tornozelo", porFase: ["2 × 10 saltos", "2 × 15 saltos", "3 × 15 saltos", "3 × 20 saltos"], ritmo: "salto", dica: "Saltinhos rápidos na ponta dos pés, joelhos quase esticados.",
      passos: ["Em pé, pés na largura do quadril.", "Salte baixinho, só com os tornozelos, como uma mola.", "Toque o chão rápido e já suba de novo."],
      evite: "Aterrissar com o calcanhar.", dest: ["shinN", "shinF", "footN"],
      a: { t: 180, aN: [10, 30], aF: [-8, 20], lN: [8, -6, 55], lF: [10, -4, 55], fix: ["toeN", 88, 108] },
      b: { t: 180, aN: [6, 20], aF: [-4, 12], lN: [0, 0, 25], lF: [2, 2, 25], fix: ["toeN", 88, 94]  },
      ritmoTxt: "Contato rápido com o chão, como uma mola",
      erro: { txt: "Cair de calcanhar", porque: "O impacto vai para o joelho. Aterrisse na ponta dos pés, com o joelho quase esticado.", a: { t: 168, lN: [38, -26, 90], lF: [40, -24, 90] } } },
    { nome: "Marcha com joelho alto", musc: "Postura e passada", porFase: ["2 × 20 s", "2 × 30 s", "3 × 30 s", "3 × 30 s, mais rápido"], ritmoTxt: "Sobe o joelho, desce o pé embaixo do quadril",
      dica: "Caminhando no lugar: joelho na altura do quadril e braços como na corrida.",
      passos: ["Em pé, tronco alto e olhar à frente.", "Suba um joelho até a altura do quadril, com a ponta do pé para cima.", "Desça o pé embaixo do corpo e troque de perna. Braço contrário à perna."],
      evite: "Inclinar o tronco para trás.", dest: ["thighN", "thighF"], tempo: [120, 520, 120, 520],
      a: { t: 182, aN: [-38, 40], aF: [40, 115], lN: [90, 0, 90], lF: [0, 0, 90], fix: ["ankleF", 80, 108] },
      b: { t: 182, aN: [40, 115], aF: [-38, 40], lN: [0, 0, 90], lF: [90, 0, 90], fix: ["ankleN", 80, 108] },
      erro: { txt: "Tronco para trás", porque: "A passada fica curta e a lombar trabalha. Tronco alto, levemente à frente.", a: { t: 196 }, b: { t: 196 } } },
  ], ex: [
    { fig: "agachamento.svg", nome: "Agachamento", musc: "Quadríceps e glúteos", reps: "8 a 12 repetições", dica: "Quadril para trás, como quem vai sentar numa cadeira.",
      passos: ["Pés na largura dos ombros, braços à frente.", "Desça levando o quadril para trás, até onde for confortável.", "Suba empurrando o chão com os pés inteiros."],
      evite: "Deixar os joelhos caírem para dentro.", dest: ["thighN", "hip"],
      a: { t: 180, aN: [90, 90], aF: [86, 86], lN: [0, 0, 90], lF: [2, 2, 90], fix: ["ankleN", 78, 108] },
      b: { t: 145, aN: [92, 92], aF: [88, 88], lN: [72, -22, 90], lF: [70, -20, 90], fix: ["ankleN", 78, 108]  },
      seta: "hip", ritmoTxt: "Desce em 2 s, sobe em 1 s",
      erro: { txt: "Calcanhar sai do chão", porque: "O peso vai para a ponta do pé e força o joelho. Leve o quadril para trás.", b: { t: 150, lN: [65, -55, 50], lF: [63, -53, 50], fix: ["toeN", 87, 108] } } },
    { fig: "flexao-fechada.svg", nome: "Flexão de braço", musc: "Peitoral e tríceps", reps: "8 a 12 repetições", dica: "Corpo reto, desça o peito até perto do chão.",
      passos: ["Mãos no chão, um pouco mais abertas que os ombros.", "Desça o peito com os cotovelos apontando para trás.", "Ficou pesado? Apoie os joelhos no chão."],
      evite: "Deixar o quadril cair.", dest: ["upN", "foreN"],
      a: { t: 107.8, aN: [0, 0], aF: [2, 2], lN: [-72.2, -72.2, 10], lF: [-72.2, -72.2, 10], fix: ["handN", 112, 108] },
      b: { t: 95.7, aN: [-68, 53.1], aF: [-66, 55], lN: [-84.3, -84.3, 10], lF: [-84.3, -84.3, 10], fix: ["handN", 112, 108]  },
      seta: "neck", ritmoTxt: "Desce em 2 s, sobe em 1 s",
      erro: { txt: "Quadril caindo", porque: "A lombar afunda e sobrecarrega as costas. Abdômen firme, corpo reto.", b: { t: 110, lN: [-94.2, -94.2, 10], lF: [-94.2, -94.2, 10] } } },
    { fig: "prancha-tocando-os-ombros.svg", nome: "Prancha com toque no ombro", musc: "Ombros e abdômen", reps: "8 a 12 de cada lado", tempo: [350, 700, 250, 700], dica: "Em prancha alta, toque o ombro oposto sem balançar o quadril.",
      passos: ["Prancha com os braços esticados e os pés um pouco afastados.", "Tire uma mão do chão e toque o ombro oposto.", "Volte e troque de mão."],
      evite: "Girar o quadril a cada toque.", dest: ["upN", "foreN", "torso"],
      a: { t: 107.8, aN: [0, 0], aF: [0, 0], lN: [-72.2, -72.2, 10], lF: [-72.2, -72.2, 10], fix: ["handF", 112, 108] },
      b: { t: 107.8, aN: [-50, 130], aF: [0, 0], lN: [-72.2, -72.2, 10], lF: [-72.2, -72.2, 10], fix: ["handF", 112, 108] },
      seta: "handN", ritmoTxt: "Toque leve, com o quadril parado",
      erro: { txt: "Quadril caindo", porque: "A lombar trabalha no lugar do abdômen. Mantenha o corpo reto como uma tábua.", b: { t: 125, lN: [-83.8, -83.8, 10], lF: [-83.8, -83.8, 10] } } },
  ] },
  { id: "B", nome: "Puxar", foco: "Parte de trás do corpo: posterior de coxa, glúteo e costas.", corrida: [
    { nome: "Saltito tesoura", musc: "Panturrilha e coordenação da passada", porFase: ["2 × 10 trocas", "2 × 15 trocas", "3 × 15 trocas", "3 × 20 trocas"], ritmo: "rapido", tempo: [90, 520, 90, 520], ritmoTxt: "Saltinho baixo a cada troca de perna",
      dica: "Um pé à frente e o outro atrás. A cada saltinho, troque as pernas, com os braços como na corrida.",
      passos: ["Em pé, um pé um pouco à frente do outro.", "Dê um saltinho baixo e troque a posição dos pés no ar.", "Aterrisse na ponta dos pés e já troque de novo. Braço contrário à perna, como na corrida."],
      evite: "Abrir demais as pernas ou saltar alto.", dest: ["thighN", "shinN", "thighF", "shinF"],
      a: { t: 180, aN: [-28, 5], aF: [28, 95], lN: [22, -2, 95], lF: [-18, -40, 55], fix: ["hip", 92, 62] },
      b: { t: 180, aN: [28, 95], aF: [-28, 5], lN: [-18, -40, 55], lF: [22, -2, 95], fix: ["hip", 92, 62] },
      erro: { txt: "Passo grande demais", porque: "Perna longe do corpo freia e pesa no joelho. Troca curta, pés perto do quadril.", a: { lN: [42, 0, 95], lF: [-38, -40, 55] }, b: { lN: [-38, -40, 55], lF: [42, 0, 95] } } },
    { nome: "Skip baixo", musc: "Passada e panturrilha", porFase: ["2 × 20 s", "2 × 30 s", "3 × 30 s", "3 × 30 s, mais rápido"], ritmo: "rapido", ritmoTxt: "Passos curtos e rápidos, na ponta dos pés",
      dica: "Corridinha no lugar, joelho baixo e pés rápidos.",
      passos: ["Em pé, tronco alto.", "Corra no lugar tirando o pé pouco do chão, com o joelho baixo.", "Pise na ponta do pé, embaixo do quadril, e acompanhe com os braços."],
      evite: "Pisar com o calcanhar ou à frente do corpo.", dest: ["shinN", "shinF"],
      a: { t: 178, aN: [-30, 40], aF: [30, 100], lN: [45, -15, 60], lF: [0, 0, 60], fix: ["toeF", 84, 108] },
      b: { t: 178, aN: [30, 100], aF: [-30, 40], lN: [0, 0, 60], lF: [45, -15, 60], fix: ["toeN", 84, 108] } },
  ], ex: [
    { fig: "aviao.svg", nome: "Stiff unilateral", musc: "Posterior de coxa e glúteos", reps: "8 a 12 de cada lado", dica: "Incline o tronco e leve a outra perna para trás, em linha.",
      passos: ["Em pé num pé só, joelho de apoio levemente dobrado.", "Incline o tronco à frente e leve a outra perna para trás, como uma gangorra.", "Volte devagar. Se precisar, apoie a mão numa parede."],
      evite: "Arredondar as costas.", dest: ["hip", "thighN"],
      a: { t: 180, aN: [0, 0], aF: [3, 3], lN: [0, 0, 90], lF: [-10, -10, 60], fix: ["ankleN", 76, 108] },
      b: { t: 100, aN: [0, 0], aF: [4, 4], lN: [8, -4, 90], lF: [-100, -100, 0], fix: ["ankleN", 76, 108]  },
      seta: "neck", ritmoTxt: "Desce em 2 s, sobe em 1 s",
      erro: { txt: "Costas arredondadas", porque: "A força sai do glúteo e vai para a lombar. Peito aberto, costas retas.", b: { t: 108, cv: 9, h: 40 } } },
    { fig: "elevacao-de-quadril.svg", nome: "Elevação de quadril", musc: "Glúteos", reps: "8 a 12 repetições", tempo: [400, 1000, 1200, 1300], dica: "Suba o quadril e segure 2 segundos lá em cima.",
      passos: ["Deitado de barriga para cima, joelhos dobrados, pés no chão.", "Empurre o chão com os calcanhares e suba o quadril.", "Segure 2 segundos, apertando o glúteo, e desça devagar."],
      evite: "Arquear a lombar no alto.", dest: ["hip", "thighN"],
      a: { t: -90, aN: [80, 90], aF: [82, 90], lN: [140, 15, 90], lF: [138, 17, 90], fix: ["ankleN", 112, 108] },
      b: { t: -75, aN: [80, 90], aF: [82, 90], lN: [115, 0, 90], lF: [113, 2, 90], fix: ["ankleN", 112, 108]  },
      seta: "hip", ritmoTxt: "Sobe, segura 2 s e desce devagar",
      erro: { txt: "Lombar arqueada", porque: "Quem trabalha é a lombar, não o glúteo. Suba só até alinhar joelho, quadril e ombro.", b: { t: -62, cv: -7 } } },
    { fig: "superman.svg", nome: "Superman", musc: "Lombar e costas", reps: "8 a 12 repetições", tempo: [400, 1000, 1200, 1200], dica: "De barriga para baixo, levante braços e pernas juntos.",
      passos: ["Deite de barriga para baixo, braços esticados à frente.", "Levante braços, peito e pernas ao mesmo tempo.", "Segure 2 segundos e desça devagar."],
      evite: "Jogar a cabeça para trás. Olhe para o chão.", dest: ["torso", "hip"],
      a: { t: 90, aN: [92, 92], aF: [92, 92], lN: [-90, -90, -90], lF: [-90, -90, -90], fix: ["hip", 66, 104] },
      b: { t: 100, aN: [105, 105], aF: [105, 105], lN: [-100, -100, -100], lF: [-100, -100, -100], fix: ["hip", 66, 104]  },
      seta: "handN", ritmoTxt: "Sobe, segura 2 s e desce devagar",
      erro: { txt: "Cabeça para trás", porque: "Força o pescoço. Olhe para o chão durante todo o movimento.", b: { h: 165 } } },
  ] },
  { id: "C", nome: "Pernas e core", foco: "Perna de corredor: equilíbrio, panturrilha e um tronco firme.", corrida: [
    { nome: "Equilíbrio de corredor", musc: "Tornozelo, quadril e core", porFase: ["20 s cada perna", "30 s cada perna", "30 s cada perna, olhos fechados", "Pogo numa perna: 2 × 8 de cada lado"], segure: true, ritmoTxt: "Segure firme, respirando normalmente",
      dica: "Num pé só, joelho da outra perna alto, braços como na corrida.",
      passos: ["Fique num pé só, joelho de apoio levemente dobrado.", "Suba o outro joelho até a altura do quadril.", "Segure sem deixar o quadril cair para o lado. Troque de perna."],
      evite: "Travar o joelho de apoio.", dest: ["shinF", "hip"],
      a: { t: 180, aN: [-35, 40], aF: [38, 112], lN: [90, 0, 90], lF: [4, -4, 90], fix: ["ankleF", 80, 108] },
      b: { t: 178, aN: [-38, 38], aF: [40, 115], lN: [88, 2, 90], lF: [6, -6, 90], fix: ["ankleF", 80, 108] } },
  ], ex: [
    { fig: "avanco-alternado.svg", nome: "Avanço alternado", musc: "Quadríceps e glúteos", reps: "8 a 12 de cada lado", ritmoTxt: "Desce em 2 s, sobe em 1 s",
      dica: "Um passo largo à frente e desça o joelho de trás perto do chão.",
      passos: ["Em pé, pés na largura do quadril.", "Dê um passo largo à frente e desça até os dois joelhos dobrarem.", "Empurre o chão com o pé da frente e volte. Troque de perna."],
      evite: "Deixar o joelho da frente cair para dentro.", dest: ["thighN", "hip"],
      a: { t: 180, aN: [0, 0], aF: [3, 3], lN: [0, 0, 90], lF: [2, 2, 90], fix: ["ankleF", 58, 108] },
      b: { t: 180, aN: [0, 0], aF: [3, 3], lN: [90, 0, 90], lF: [-25, -100, 20], fix: ["ankleN", 100, 108] },
      seta: "hip",
      erro: { txt: "Tronco caindo à frente", porque: "O peso vai para o joelho da frente. Tronco alto, desça reto.", b: { t: 140 } } },
    { fig: "panturrilha-no-degrau.svg", nome: "Panturrilha unilateral", musc: "Panturrilha", reps: "8 a 12 de cada lado", tempo: [350, 900, 500, 1700], dica: "Num pé só, suba na ponta e desça em 3 segundos.",
      passos: ["Apoie as mãos numa parede e fique num pé só.", "Suba o mais alto que conseguir.", "Desça devagar, contando até 3. Depois troque de perna."],
      evite: "Dobrar o joelho de apoio para ajudar.", dest: ["shinN"], props: [{ tipo: "parede", x: 122 }],
      a: { t: 175, aN: [70, 95], aF: [66, 95], lN: [0, 0, 90], lF: [0, -120, -150], fix: ["toeN", 88, 108] },
      b: { t: 175, aN: [64, 100], aF: [60, 100], lN: [0, 0, 50], lF: [0, -120, -150], fix: ["toeN", 88, 108]  },
      seta: "ankleN", ritmoTxt: "Sobe em 1 s, desce em 3 s",
      erro: { txt: "Joelho dobrando", porque: "A coxa ajuda e a panturrilha trabalha menos. Joelho de apoio esticado.", b: { lN: [14, -20, 50] } } },
    { fig: "mountain-climber.svg", nome: "Mountain climber", musc: "Abdômen e ombros", reps: "8 a 12 de cada lado", ritmo: "rapido", dica: "Em prancha alta, traga um joelho de cada vez em direção ao peito.",
      passos: ["Mãos no chão embaixo dos ombros, corpo reto.", "Traga um joelho em direção ao peito e volte.", "Alterne as pernas num ritmo constante."],
      evite: "Subir o quadril.", dest: ["thighN", "torso"],
      a: { t: 107.8, aN: [0, 0], aF: [2, 2], lN: [-72.2, -72.2, 10], lF: [-72.2, -72.2, 10], fix: ["handN", 112, 108] },
      b: { t: 107.8, aN: [0, 0], aF: [2, 2], lN: [50, -100, -100], lF: [-72.2, -72.2, 10], fix: ["handN", 112, 108]  },
      seta: "kneeN", ritmoTxt: "Ritmo constante, sem pressa",
      erro: { txt: "Quadril alto demais", porque: "O abdômen descansa e o exercício perde efeito. Quadril na linha dos ombros.", b: { t: 75, lF: [-45.3, -45.3, 10] } } },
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
