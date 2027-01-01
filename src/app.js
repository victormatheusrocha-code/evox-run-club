(() => {
"use strict";

// ===== Config =====
const SB_URL = "https://lgamthsyoapyijgeshkh.supabase.co";
const SB_KEY = "sb_publishable_8zcSQOpRKJDpXRv_7f-06w_2vsByu2Z";
const CLUBE_STRAVA = "https://www.strava.com/clubs/evox-running-club"; // link do clube EVOX no Strava, quando existir
const TOKEN_KEY = "evox5k_token";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ===== Backend (Supabase RPC, ou mock local para testes) =====
const usarMock = /[?&]mock=1/.test(location.search) || SB_URL.startsWith("__");
let sb = null;
if (!usarMock && window.supabase) sb = window.supabase.createClient(SB_URL, SB_KEY);

const mock = {
  db: JSON.parse(localStorage.getItem("evox5k_mockdb") || '{"atletas":[]}'),
  salvar() { localStorage.setItem("evox5k_mockdb", JSON.stringify(this.db)); },
  achar(token) { return this.db.atletas.find((a) => a.token === token); },
  estado(a) {
    const treinos = a.treinos;
    const aprov = a.posts.filter((p) => p.status === "aprovado").length;
    const km = a.km || {};
    return { nome: a.nome, tem_email: !!a.email, treinos, km, km_total: Object.values(km).reduce((s, v) => s + v, 0), posts: a.posts, pontos: BONUS_CADASTRO + treinos.length * 10 + aprov * 20, fim_em: (a.datas || {})["s8-sab"] || null };
  },
  async rpc(fn, p) {
    await new Promise((r) => setTimeout(r, 150));
    if (fn === "c5k_cadastrar") {
      const token = crypto.randomUUID();
            this.db.atletas.push({ token, email: p.p_email, nome: p.p_nome, whatsapp: p.p_whatsapp, treinos: [], posts: [] });
      this.salvar();
      return { token };
    }
    if (fn === "c5k_entrar") {
      const a = [...this.db.atletas].reverse().find((x) => x.whatsapp === p.p_whatsapp);
      if (!a) throw new Error("Não achamos cadastro com esse WhatsApp.");
      return a.token;
    }
    const a = this.achar(p.p_token);
    if (!a) throw new Error("Cadastro não encontrado.");
    if (fn === "c5k_estado") return this.estado(a);
    if (fn === "c5k_marcar_treino") {
      a.treinos = a.treinos.filter((t) => t !== p.p_treino);
      a.km = a.km || {}; delete a.km[p.p_treino];
      a.datas = a.datas || {}; delete a.datas[p.p_treino];
      if (p.p_feito) { a.treinos.push(p.p_treino); a.datas[p.p_treino] = new Date().toISOString(); if (p.p_km) a.km[p.p_treino] = p.p_km; }
      this.salvar(); return this.estado(a);
    }
    if (fn === "c5k_definir_email") { a.email = p.p_email; this.salvar(); return this.estado(a); }
    if (fn === "c5k_enviar_post") {
      a.posts.unshift({ url: p.p_url, status: "pendente", criado_em: new Date().toISOString() });
      this.salvar(); return this.estado(a);
    }
    throw new Error("Função desconhecida");
  },
};

async function rpc(fn, params) {
  if (usarMock) return mock.rpc(fn, params);
  const { data, error } = await sb.rpc(fn, params);
  if (error) throw new Error(traduzErro(error.message));
  return data;
}
function traduzErro(m) {
  if (/fetch|network/i.test(m)) return "Sem conexão. Verifique a internet e tente de novo.";
  return m;
}

// ===== Estado =====
let token = localStorage.getItem(TOKEN_KEY);
let estado = null;
const parq = Array(PARQ.length).fill(null);

// ===== Telas =====
const telas = ["telaLanding", "telaCadastro", "telaEntrar", "telaPainel"];
function mostrar(id) {
  telas.forEach((t) => $("#" + t).classList.toggle("hidden", t !== id));
  $("#btnEntrar").classList.toggle("hidden", id !== "telaLanding");
  $("#btnSair").classList.toggle("hidden", id !== "telaPainel");
  $("#btnBaixar").classList.toggle("hidden", id !== "telaPainel");
  window.scrollTo(0, 0);
}
function passo(n) {
  $$(".passo").forEach((p) => p.classList.toggle("hidden", +p.dataset.passo !== n));
  $$("#passos i").forEach((i, k) => i.classList.toggle("on", k < Math.min(n, 4)));
  $("#passos").classList.toggle("hidden", n === 5);
  window.scrollTo(0, 0);
}

function toast(msg) {
  document.querySelectorAll(".toast").forEach((x) => x.remove());
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

// ===== Níveis de desconto =====
function renderNiveis(el, pontos) {
  el.innerHTML = NIVEIS.map((n) => `
    <div class="nivel ${pontos != null && pontos >= n.pontos ? "on" : ""}">
      <div class="dsc">${n.desconto}%</div><div class="p">${n.pontos} pontos</div>
    </div>`).join("");
}
// Quanto falta para o próximo nível (efeito de proximidade da meta)
function textoFalta(pontos, feitos) {
  const prox = NIVEIS.find((n) => pontos < n.pontos);
  if (!prox) return `Você chegou ao desconto máximo: <b class="verde">${NIVEIS[NIVEIS.length - 1].desconto}%</b> no primeiro mês da assessoria.`;
  const falta = prox.pontos - pontos;
  const treinos = Math.ceil(falta / 10), posts = Math.ceil(falta / 20);
  const restam = TREINOS.length - feitos;
  const como = treinos <= restam
    ? `${treinos} ${treinos === 1 ? "treino" : "treinos"}${posts < treinos ? ` ou ${posts} ${posts === 1 ? "post aprovado" : "posts aprovados"}` : ""}`
    : `${posts} ${posts === 1 ? "post aprovado" : "posts aprovados"} marcando @rocha.victor`;
  return `Faltam <b class="verde">${falta} pontos</b> para <b>${prox.desconto}% de desconto</b>: ${como}.`;
}
// Prazo do desconto: PRAZO_DESCONTO_DIAS depois do treino de 5 km, até o fim do dia (horário de Brasília)
const diaBR = (d) => new Date(d).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }); // AAAA-MM-DD
function prazoDesconto(fimEm) {
  if (!fimEm) return null;
  const ate = new Date(new Date(fimEm).getTime() + PRAZO_DESCONTO_DIAS * 864e5);
  const ateDia = diaBR(ate), hoje = diaBR(Date.now());
  const dias = Math.round((Date.parse(ateDia) - Date.parse(hoje)) / 864e5);
  return { texto: ate.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }), dias, expirou: hoje > ateDia };
}
function descontoAtual(p) {
  let d = 0; NIVEIS.forEach((n) => { if (p >= n.pontos) d = n.desconto; }); return d;
}

// ===== Cadastro =====
function soDigitos(s) { return String(s || "").replace(/\D/g, ""); }
function normInsta(s) { return String(s || "").trim().replace(/^@+/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/.*$/, ""); }

function validar1() {
  const nome = $("#fNome").value.trim();
  const w = soDigitos($("#fWhats").value);
  const ig = normInsta($("#fInsta").value);
  if (nome.length < 3 || !nome.includes(" ")) return "Digite seu nome e sobrenome.";
  if (w.length < 10 || w.length > 13) return "Digite um WhatsApp válido com DDD.";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test($("#fEmail").value.trim())) return "Digite um e-mail válido.";
  if (ig && !/^[A-Za-z0-9._]{1,30}$/.test(ig)) return "Esse @ do Instagram não parece certo. Confira ou deixe em branco.";
  return "";
}
function renderParq() {
  $("#parqLista").innerHTML = PARQ.map((q, i) => `
    <div class="pergunta"><p>${i + 1}. ${esc(q)}</p>
      <div class="simnao">
        <button type="button" data-parq="${i}" data-v="sim" class="${parq[i] === true ? "on-sim" : ""}">Sim</button>
        <button type="button" data-parq="${i}" data-v="nao" class="${parq[i] === false ? "on-nao" : ""}">Não</button>
      </div></div>`).join("");
  const positivo = parq.some((v) => v === true);
  $("#parqAlerta").classList.toggle("hidden", !positivo);
  $("#boxLiberacao").classList.toggle("hidden", !positivo);
}
function validar2() { return parq.every((v) => v !== null) ? "" : "Responda todas as perguntas."; }
function validar3() {
  const idade = +$("#aIdade").value;
  if (!idade || idade < 14 || idade > 90) return "Digite sua idade.";
  if (!$("#aAtiv").value) return "Diga se pratica atividade física hoje.";
  return "";
}
function validar4() {
  if (parq.some((v) => v) && !$("#tLiberacao").checked) return "Para continuar, declare que tem liberação médica.";
  if (!$("#tTermo").checked) return "Aceite o termo de responsabilidade.";
  if (!$("#tSaude").checked) return "Autorize o uso das respostas de saúde.";
  return "";
}

async function finalizar() {
  const e = validar4(); $("#erro4").textContent = e; if (e) return;
  const btn = $("#btnFinalizar"); btn.disabled = true; btn.textContent = "Liberando...";
  try {
    const r = await rpc("c5k_cadastrar", {
      p_nome: $("#fNome").value.trim(),
      p_whatsapp: soDigitos($("#fWhats").value),
      p_instagram: normInsta($("#fInsta").value),
      p_segue: $("#fSegue").checked,
      p_parq: PARQ.map((q, i) => ({ pergunta: q, resposta: parq[i] ? "sim" : "nao" })),
      p_parq_positivo: parq.some((v) => v),
      p_liberacao_medica: $("#tLiberacao").checked,
      p_anamnese: {
        idade: +$("#aIdade").value,
        atividade_atual: $("#aAtiv").value,
        dor_lesao: $("#aDor").value.trim(),
        medicamentos: $("#aMed").value.trim(),
        objetivo: $("#aObj").value.trim(),
      },
      p_aceite_termos: $("#tTermo").checked,
      p_aceite_saude: $("#tSaude").checked,
      p_email: $("#fEmail").value.trim().toLowerCase(),
    });
    token = r.token; localStorage.setItem(TOKEN_KEY, token);
    passo(5);
  } catch (err) {
    $("#erro4").textContent = err.message || "Não foi possível concluir. Tente de novo.";
  } finally { btn.disabled = false; btn.textContent = "Liberar meus treinos"; }
}

// Se o WhatsApp já tem cadastro, entra direto (não repete questionário)
async function continuar1() {
  const w = soDigitos($("#fWhats").value);
  try {
    const t = await rpc("c5k_entrar", { p_whatsapp: w });
    if (t) { token = t; localStorage.setItem(TOKEN_KEY, token); toast("Você já tem cadastro. Bem-vindo de volta!"); await abrirPainel(); return; }
  } catch (err) { /* sem cadastro: segue o questionário */ }
  renderParq(); passo(2);
}

// ===== Login =====
async function fazerLogin() {
  const w = soDigitos($("#eWhats").value);
  if (w.length < 10) { $("#erroEntrar").textContent = "Digite o WhatsApp com DDD."; return; }
  try {
    const t = await rpc("c5k_entrar", { p_whatsapp: w });
    if (!t) throw new Error("Não achamos cadastro com esse WhatsApp.");
    token = t; localStorage.setItem(TOKEN_KEY, token);
    await abrirPainel();
  } catch (err) { $("#erroEntrar").textContent = err.message; }
}

// ===== Painel =====
async function abrirPainel() {
  try { estado = await rpc("c5k_estado", { p_token: token }); }
  catch (err) {
    if (/não encontrado/i.test(err.message)) { localStorage.removeItem(TOKEN_KEY); token = null; mostrar("telaLanding"); return; }
    toast(err.message); return;
  }
  mostrar("telaPainel");
  renderPainel();
}

function renderPainel() {
  const feitos = new Set(estado.treinos || []);
  const n = feitos.size, pct = Math.round((n / TREINOS.length) * 100);
  const primeiro = String(estado.nome || "").split(" ")[0];
  $("#ola").innerHTML = n === TREINOS.length ? `Você chegou, <span class="verde">${esc(primeiro)}.</span>` : `Bora, <span class="verde">${esc(primeiro)}.</span>`;
  $("#progBarra").style.width = pct + "%";
  $("#progTxt").textContent = `${n} de ${TREINOS.length} treinos`;
  $("#progPct").textContent = pct + "%";
  $("#stTreinos").textContent = n;
  $("#avisoEmail").classList.toggle("hidden", estado.tem_email !== false);
  $("#stKm").textContent = fmtKm(estado.km_total);
  $("#stPontos").textContent = estado.pontos || 0;
  const prazo = prazoDesconto(estado.fim_em), desc = descontoAtual(estado.pontos || 0);
  const expirou = !!(prazo && prazo.expirou);
  $("#stDesc").textContent = (expirou ? 0 : desc) + "%";
  $("#stDescR").textContent = expirou ? "desconto (prazo encerrado)" : "de desconto";
  renderNiveis($("#niveisPainel"), estado.pontos || 0);
  $("#faltaNivel").innerHTML = expirou ? "" : textoFalta(estado.pontos || 0, n);
  $("#fimPrograma").classList.toggle("hidden", !feitos.has("s8-sab"));
  $("#fimPrazo").innerHTML = !prazo || !desc ? ""
    : expirou ? `O prazo do seu desconto terminou em ${prazo.texto}. A assessoria continua de portas abertas para você.`
    : `Seu desconto de <b>${desc}%</b> vale até <b>${prazo.texto}</b>${prazo.dias > 0 ? ` (${prazo.dias === 1 ? "falta 1 dia" : `faltam ${prazo.dias} dias`})` : " (último dia)"}.`;

  $("#calendario").innerHTML = FASES.map((fz) => {
    const ts = TREINOS.filter((t) => t.fase === fz.n);
    const fs = ts.filter((t) => feitos.has(t.id)).length;
    const livre = faseLiberada(fz.n, feitos), completa = fs === ts.length;
    const st = completa ? `<span class="fase-st ok">✓ Concluída</span>`
      : livre ? `<span class="fase-st">${fs}/${ts.length}</span>`
      : `<span class="fase-st tranca">🔒 Conclua a fase ${fz.n - 1} para liberar</span>`;
    return `<div class="fase ${livre ? "" : "trancada"} ${completa ? "completa" : ""}" id="fase-${fz.n}">
      <div class="fase-cab"><div><span class="fase-n eu">Fase ${fz.n}</span><h3>${esc(fz.nome)}</h3></div>${st}</div>
      ${fz.semanas.map((sem) => {
        const s = SEMANAS[sem - 1], tw = ts.filter((t) => t.semana === sem);
        return `<div class="semana">
      <div class="semana-cab"><h4>Semana ${sem}</h4><span>${tw.filter((t) => feitos.has(t.id)).length}/3</span></div>
      ${s.nota ? `<p class="semana-nota">${esc(s.nota)}</p>` : ""}
      <div class="dias">${tw.map((t) => `
        <button class="dia ${t.dia} ${feitos.has(t.id) ? "feito" : ""}" data-treino="${t.id}">
          <span class="selo">${feitos.has(t.id) || livre ? "✓" : "🔒"}</span>
          <span class="d">${t.diaNome} · ${esc(t.tipoCurto)}</span>
          <span class="n">${esc(t.nome)}</span>
          <span class="o">${esc(t.principal)}</span>
          <span class="med">${t.medida}</span>
        </button>`).join("")}
      </div>
      <p class="descanso">😴 ${esc(DESCANSO[sem - 1])}</p></div>`;
      }).join("")}
    </div>`;
  }).join("");

  const posts = estado.posts || [];
  $("#listaPosts").innerHTML = posts.map((p) => `<li><span>${esc(p.url)}</span><span class="st ${esc(p.status)}">${esc(p.status)}</span></li>`).join("");
}

// A fase n libera quando todos os treinos das fases anteriores estão feitos.
function faseCompleta(n, feitos) { return TREINOS.every((t) => t.fase !== n || feitos.has(t.id)); }
function faseLiberada(n, feitos) { return TREINOS.every((t) => t.fase >= n || feitos.has(t.id)); }

// ===== Tema: automático (claro de dia, escuro à noite), claro ou escuro =====
const TEMA_KEY = "evox5k_tema";
function aplicarTema() {
  const e = localStorage.getItem(TEMA_KEY) || "auto", h = new Date().getHours();
  document.documentElement.dataset.temaEscolha = e;
  document.documentElement.dataset.tema = e === "auto" ? (h >= 6 && h < 18 ? "claro" : "escuro") : e;
}
function trocarTema() {
  const ordem = ["auto", "claro", "escuro"], atual = localStorage.getItem(TEMA_KEY) || "auto";
  const prox = ordem[(ordem.indexOf(atual) + 1) % 3];
  localStorage.setItem(TEMA_KEY, prox); aplicarTema();
  toast({ auto: "◐ Automático: claro de dia, escuro à noite", claro: "☀️ Tema claro", escuro: "🌙 Tema escuro" }[prox]);
}
setInterval(aplicarTema, 60000);

function fmtKm(v) { const n = Number(v) || 0; return n.toLocaleString("pt-BR", { maximumFractionDigits: 1 }); }
function kmPrevisto(id) { const m = id.match(/^s(\d)-sab$/); return m ? KM_SAB[+m[1] - 1] : null; }

function abrirTreino(id) {
  const t = TREINOS.find((x) => x.id === id);
  const feito = (estado.treinos || []).includes(id);
  const livre = feito || faseLiberada(t.fase, new Set(estado.treinos || []));
  $("#modalRaiz").innerHTML = `
    <div class="modal-fundo" data-acao="fechar-fundo">
      <div class="modal" role="dialog" aria-modal="true">
        <button class="fechar" data-acao="fechar" aria-label="Fechar">×</button>
        <div class="tag eu">Fase ${t.fase} · Semana ${t.semana} · ${t.diaNome}</div>
        <h3 class="imp">${esc(t.nome)}</h3>
        <span class="chip ${t.dia === "qui" ? "chip-tiro" : ""}">${t.dia === "qui" ? "⚡ " : ""}${esc(t.tipo)}</span> <span class="chip">${t.medida}</span>
        <div class="etapa"><b>Aquecimento</b>${esc(t.aquecimento)}</div>
        <div class="etapa principal"><b>Parte principal</b>${esc(t.principal)}</div>
        <div class="etapa"><b>Desaquecimento</b>${esc(t.desaquecimento)}</div>
        <div class="objetivo"><b>Objetivo:</b> ${esc(t.objetivo)}<br><b>Esforço:</b> ${esc(t.pse)}</div>
        ${!livre ? "" : feito
          ? (estado.km && estado.km[id] ? `<p class="lead" style="margin-top:12px;font-size:14px">Distância registrada: <b class="verde">${fmtKm(estado.km[id])} km</b></p>` : "")
          : `<div class="km-campo"><label for="kmFeito">Quantos km você fez? (opcional)</label>
             <input class="inp" id="kmFeito" inputmode="decimal" placeholder="Ex.: 3,5" value="${kmPrevisto(id) ? fmtKm(kmPrevisto(id)) : ""}">
             <small>${kmPrevisto(id) ? "Já preenchemos a distância prevista, com aquecimento e desaquecimento. Ajuste se fez diferente." : "Veja no relógio ou no app (Strava, por exemplo), contando caminhada e corrida."}</small></div>`}
        ${livre ? "" : `<div class="aviso-tranca">🔒 <span>Este treino faz parte da <b>fase ${t.fase}</b>. Conclua todos os treinos da fase ${t.fase - 1} para liberar.</span></div>`}
        <div class="acoes">
          ${!livre ? `<button class="btn btn-escuro" data-acao="fechar">Entendi</button>` : feito
            ? `<button class="btn btn-verde" data-acao="card" data-treino="${id}">Gerar card para o story</button>
               <button class="btn btn-escuro" data-acao="desmarcar" data-treino="${id}">Desmarcar treino</button>`
            : `<button class="btn btn-verde" data-acao="marcar" data-treino="${id}">Concluí este treino ✓</button>`}
        </div>
      </div>
    </div>`;
}
// ===== Comemoração ao concluir uma fase =====
const FRASE_FASE = {
  1: "Você saiu do zero. As duas semanas mais difíceis já ficaram para trás.",
  2: "Seu fôlego já não é o mesmo do começo. Dá para sentir, né?",
  3: "Agora você corre de verdade: 4 km com uma pausa só.",
  4: "Do zero aos 5 km. Você agora é corredor(a).",
};
function comemorarFase(n) {
  const fz = FASES.find((x) => x.n === n), prox = FASES.find((x) => x.n === n + 1);
  const ts = TREINOS.filter((t) => t.fase === n), km = ts.reduce((s, t) => s + (Number((estado.km || {})[t.id]) || 0), 0);
  const desc = descontoAtual(estado.pontos || 0);
  $("#modalRaiz").innerHTML = `
    <div class="modal-fundo festa-fundo" data-acao="fechar-fundo">
      <div class="festa" role="dialog" aria-modal="true" aria-labelledby="festaTit">
        <canvas class="confete" aria-hidden="true"></canvas>
        <button class="fechar" data-acao="fechar" aria-label="Fechar">×</button>
        <div class="medalha" aria-hidden="true"><span class="eu">Fase</span><b>${n}</b><i>✓</i></div>
        <p class="festa-tag eu">${esc(fz.nome)}</p>
        <h2 class="imp" id="festaTit">${n === 4 ? "Você chegou<span class='verde'>.</span>" : `Fase ${n} concluída<span class="verde">!</span>`}</h2>
        <p class="festa-frase">${esc(FRASE_FASE[n])}</p>
        <div class="festa-nums">
          <div><b>${ts.length}/${ts.length}</b><span>treinos</span></div>
          <div><b>${km ? fmtKm(km) : "—"}</b><span>km na fase</span></div>
          <div><b>${estado.pontos || 0}</b><span>pontos${desc ? ` · ${desc}%` : ""}</span></div>
        </div>
        ${prox ? `<div class="festa-prox"><span class="cadeado" aria-hidden="true">🔒</span><div><small>Liberada agora</small><b>Fase ${prox.n}: ${esc(prox.nome)}</b><span>Semanas ${prox.semanas[0]} e ${prox.semanas[1]}</span></div></div>`
          : `<div class="festa-prox fim"><span aria-hidden="true">🏅</span><div><small>Planilha completa</small><b>Seu desconto está no painel</b><span>Ele vale por 30 dias.</span></div></div>`}
        <div class="acoes">
          <button class="btn btn-verde" data-acao="festa-card" data-fase="${n}">Gerar card para o story</button>
          <button class="btn btn-escuro" data-acao="festa-ir" data-fase="${prox ? prox.n : n}">${prox ? `Bora para a fase ${prox.n} →` : "Ver meu desconto"}</button>
        </div>
      </div>
    </div>`;
  const cad = $(".festa .cadeado"); if (cad) setTimeout(() => { cad.textContent = "🔓"; }, semMovimento ? 0 : 1350);
  if (navigator.vibrate) try { navigator.vibrate([40, 60, 80]); } catch (_) {}
  if (!semMovimento) confete($(".festa .confete"));
}
function confete(cv) {
  const box = cv.parentElement, dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = box.clientWidth, H = box.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext("2d"); g.scale(dpr, dpr);
  const cores = ["#c7ef08", "#c7ef08", "#e5262d", "#ffffff", "#9fbf00"];
  const ps = Array.from({ length: 110 }, (_, i) => ({
    x: W / 2 + (Math.random() - 0.5) * 60, y: H * 0.28, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 9 - 4,
    r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, w: 5 + Math.random() * 6, h: 3 + Math.random() * 4, c: cores[i % cores.length],
  }));
  const t0 = performance.now();
  (function quadro(t) {
    if (!cv.isConnected) return;
    const dt = Math.min(2, (t - (quadro.t || t)) / 16.7); quadro.t = t;
    g.clearRect(0, 0, W, H);
    const fade = Math.max(0, 1 - (t - t0 - 1800) / 900);
    for (const p of ps) {
      p.vy += 0.22 * dt; p.vx *= 0.99; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      g.save(); g.globalAlpha = fade; g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
      g.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.r * 2)), p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 0.5); g.restore();
    }
    if (fade > 0) requestAnimationFrame(quadro); else g.clearRect(0, 0, W, H);
  })(t0);
}
function fecharModal() { $("#modalRaiz").innerHTML = ""; }

// ===== Baixar: instalar como aplicativo (PWA) ou salvar a planilha em PDF =====
let pedidoInstalar = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); pedidoInstalar = e; });
window.addEventListener("appinstalled", () => { pedidoInstalar = null; });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
const ehIphone = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const jaInstalado = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
function abrirBaixar() {
  let app;
  if (jaInstalado()) app = `<p class="baixar-ok">✓ Você já está usando o aplicativo.</p>`;
  else if (pedidoInstalar) app = `<button class="btn btn-verde" data-acao="instalar">Instalar agora</button>`;
  else if (ehIphone()) app = `<ol class="baixar-passos"><li>Abra este site no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li></ol>`;
  else app = `<ol class="baixar-passos"><li>Abra este site no <b>Chrome</b>.</li><li>Toque no menu <b>⋮</b>, no canto de cima.</li><li>Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li></ol>`;
  $("#modalRaiz").innerHTML = `
    <div class="modal-fundo" data-acao="fechar-fundo">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="tituloBaixar">
        <button class="fechar" data-acao="fechar" aria-label="Fechar">×</button>
        <div class="tag eu">Baixar</div>
        <h3 class="imp" id="tituloBaixar">Leve a planilha com você</h3>
        <div class="baixar-op">
          <h4>📱 Instalar como aplicativo</h4>
          <p>Um ícone na tela do celular, que abre direto no seu painel, sem procurar o site.</p>
          ${app}
        </div>
        <div class="baixar-op">
          <h4>📄 Salvar a planilha em PDF</h4>
          <p>As 8 semanas e os 24 treinos numa folha, para imprimir e colar na geladeira. Na tela que abrir, escolha <b>Salvar como PDF</b>.</p>
          <button class="btn btn-borda" data-acao="pdf">Salvar em PDF</button>
        </div>
      </div>
    </div>`;
}
async function instalarApp() {
  if (!pedidoInstalar) return abrirBaixar();
  pedidoInstalar.prompt();
  try { await pedidoInstalar.userChoice; } catch (e) {}
  pedidoInstalar = null;
  abrirBaixar();
}
function salvarPdf() {
  const feitos = new Set((estado && estado.treinos) || []);
  const nome = estado && estado.nome ? esc(estado.nome.split(" ")[0]) : "";
  const semanas = SEMANAS.map((s, i) => `
    <div class="imp-semana">
      <h3>Semana ${i + 1} <span>Fase ${Math.ceil((i + 1) / 2)} · ${FASES[Math.ceil((i + 1) / 2) - 1].nome}</span></h3>
      ${["ter", "qui", "sab"].map((d, k) => {
        const t = TREINOS.find((x) => x.id === `s${i + 1}-${d}`);
        return `<div class="imp-treino"><span class="imp-caixa">${feitos.has(t.id) ? "✓" : ""}</span><div><b>Treino ${k + 1} · ${esc(t.nome)}</b> <i>${esc(t.tipoCurto)}</i><br>${esc(t.principal)}</div></div>`;
      }).join("")}
      ${s.nota ? `<p class="imp-nota">${esc(s.nota)}</p>` : ""}
    </div>`).join("");
  $("#impressao").innerHTML = `
    <header><b>EVOX Running Club</b> · Do zero aos 5 km${nome ? ` · Planilha de ${nome}` : ""}</header>
    <p class="imp-regra">3 treinos por semana, em dias alternados (ex.: seg/qua/sex, ter/qui/sáb ou ter/qui/dom). Não deu 3? Faça 2. Antes de cada treino, 5 minutos (ou 400 m) de caminhada moderada; depois, 5 minutos (ou 400 m) de caminhada leve. Marque ✓ no quadrinho quando concluir.</p>
    <div class="imp-grade">${semanas}</div>
    <footer>Victor Rocha · CREF 034359-G/PR · Corra num ritmo em que dá para conversar. Dor que muda a passada: pare e procure um profissional de saúde.</footer>`;
  fecharModal();
  setTimeout(() => window.print(), 50);
}

async function marcar(id, feito) {
  const tr = TREINOS.find((x) => x.id === id);
  if (feito && !faseLiberada(tr.fase, new Set(estado.treinos || []))) { toast(`🔒 Conclua a fase ${tr.fase - 1} para liberar este treino.`); return; }
  const btn = $(`[data-acao="${feito ? "marcar" : "desmarcar"}"]`);
  if (btn) btn.disabled = true;
  try {
    let km = null;
    if (feito && $("#kmFeito")) {
      const txt = $("#kmFeito").value.trim().replace(",", ".");
      if (txt) {
        km = Number(txt);
        if (!(km > 0 && km <= 50)) { toast("Distância inválida. Use km, por exemplo 3,5."); if (btn) btn.disabled = false; return; }
      }
    }
    const antes = new Set(estado.treinos || []);
    estado = await rpc("c5k_marcar_treino", { p_token: token, p_treino: id, p_feito: feito, p_km: km });
    renderPainel();
    if (feito) {
      const depois = new Set(estado.treinos || []);
      const fechou = FASES.find((fz) => faseCompleta(fz.n, depois) && !faseCompleta(fz.n, antes));
      const prox = NIVEIS.find((x) => (estado.pontos || 0) < x.pontos);
      if (fechou) { comemorarFase(fechou.n); return; }
      toast(prox ? `+10 pontos! 🔥 Faltam ${prox.pontos - estado.pontos} para ${prox.desconto}%.` : "+10 pontos! 🔥 Desconto máximo garantido.");
      abrirTreino(id);
    }
    else fecharModal();
  } catch (err) { toast(err.message); if (btn) btn.disabled = false; }
}

async function salvarEmail() {
  const e = $("#pEmail").value.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { $("#erroEmail").textContent = "Digite um e-mail válido."; return; }
  $("#erroEmail").textContent = "";
  try { estado = await rpc("c5k_definir_email", { p_token: token, p_email: e }); renderPainel(); toast("E-mail salvo! Os lembretes chegam aos domingos."); }
  catch (err) { $("#erroEmail").textContent = err.message; }
}

async function enviarPost() {
  const url = $("#pUrl").value.trim();
  if (!/^https?:\/\/(www\.)?instagram\.com\/\S+/i.test(url)) { $("#erroPost").textContent = "Cole o link do post ou story do Instagram."; return; }
  $("#erroPost").textContent = "";
  try {
    estado = await rpc("c5k_enviar_post", { p_token: token, p_url: url });
    $("#pUrl").value = ""; renderPainel(); toast("Enviado! Os pontos entram após a aprovação.");
  } catch (err) { $("#erroPost").textContent = err.message; }
}

// ===== Fortalecimento: bonequinhos animados =====
const SEG = { torso: 34, up: 17, fore: 16, thigh: 24, shin: 24, foot: 9, head: 10 };
const PARTES = [ // [parte, de, até, espessura] na ordem de desenho: lado de longe, tronco, lado de perto
  ["upF", "neck", "elbowF", 5], ["foreF", "elbowF", "handF", 4.5], ["thighF", "hip", "kneeF", 7], ["shinF", "kneeF", "ankleF", 6], ["footF", "ankleF", "toeF", 4.5],
  ["torso", "hip", "neck", 9.5],
  ["thighN", "hip", "kneeN", 7], ["shinN", "kneeN", "ankleN", 6], ["footN", "ankleN", "toeN", 4.5], ["upN", "neck", "elbowN", 5], ["foreN", "elbowN", "handN", 4.5],
];
const SVGNS = "http://www.w3.org/2000/svg";
const ponta = (p, ang, len) => (p && ang != null ? [p[0] + Math.sin(ang * Math.PI / 180) * len, p[1] + Math.cos(ang * Math.PI / 180) * len] : null);
function cinematica(P, hip) {
  const J = { hip };
  J.neck = ponta(hip, P.t, SEG.torso);
  J.head = ponta(J.neck, P.h ?? P.t, SEG.head);
  for (const s of ["N", "F"]) {
    const a = P["a" + s], l = P["l" + s];
    J["elbow" + s] = ponta(J.neck, a[0], SEG.up); J["hand" + s] = ponta(J["elbow" + s], a[1], SEG.fore);
    J["knee" + s] = ponta(hip, l[0], SEG.thigh); J["ankle" + s] = ponta(J["knee" + s], l[1], SEG.shin); J["toe" + s] = ponta(J["ankle" + s], l[2], SEG.foot);
  }
  return J;
}
function quadrilDa(P) { const J = cinematica(P, [0, 0]), [n, x, y] = P.fix; return [x - J[n][0], y - J[n][1]]; }
const mistura = (x, y, k) => (x == null || y == null ? (k < 0.5 ? x : y) : x + (y - x) * k);
function poseEntre(A, B, k) {
  const P = { t: mistura(A.t, B.t, k), cv: mistura(A.cv || 0, B.cv || 0, k), h: A.h == null && B.h == null ? undefined : mistura(A.h ?? A.t, B.h ?? B.t, k) };
  for (const c of ["aN", "aF", "lN", "lF"]) P[c] = A[c].map((v, i) => mistura(v, B[c][i], k));
  return P;
}
// Ritmo do movimento: pausa, ida (mais lenta), pausa, volta. Salto em parábola; isometria "respirando".
const suave = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10));
function fase(ex, ms) {
  if (ex.ritmo === "salto") { const p = (ms % 760) / 760; return 4 * p * (1 - p); }
  if (ex.segure) return 0.5 - 0.5 * Math.cos(((ms % 3600) / 3600) * 2 * Math.PI);
  const [h1, ida, h2, volta] = ex.tempo || (ex.ritmo === "rapido" ? [60, 420, 60, 420] : [450, 2000, 400, 1000]);
  let x = ms % (h1 + ida + h2 + volta);
  if (x < h1) return 0; x -= h1;
  if (x < ida) return suave(x / ida); x -= ida;
  if (x < h2) return 1; x -= h2;
  return 1 - suave(x / volta);
}
// Tronco como curva: cv > 0 arredonda as costas, cv < 0 arqueia a lombar.
function caminhoTronco(J, cv) {
  const [x0, y0] = J.hip, [x1, y1] = J.neck, d = Math.hypot(x1 - x0, y1 - y0) || 1;
  const cx = (x0 + x1) / 2 + ((y1 - y0) / d) * cv * 2, cy = (y0 + y1) / 2 - ((x1 - x0) / d) * cv * 2;
  return `M${x0.toFixed(1)} ${y0.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}
const comErro = (base, mud) => (mud ? Object.assign({}, base, mud) : base);
let idSeta = 0;
// Estilo das figuras do PDF: partes "cheias", mais grossas perto do corpo, separadas por um contorno claro.
// [largura no início, largura no fim] de cada parte, em unidades do desenho.
const LARG = { upF: [6.6, 5.4], foreF: [5.4, 4.4], thighF: [11, 8], shinF: [8, 5.8], footF: [5.4, 4.2],
  torso: [12.5, 12], thighN: [11, 8], shinN: [8, 5.8], footN: [5.4, 4.2], upN: [6.6, 5.4], foreN: [5.4, 4.4] };
// Contorno de uma parte: ao longo de uma curva (de p até q, controle c), com pontas arredondadas.
function peca(p, q, c, w0, w1) {
  const pts = [], N = c ? 8 : 1, esq = [], dir = [];
  const em = (t) => (c ? [(1 - t) * (1 - t) * p[0] + 2 * (1 - t) * t * c[0] + t * t * q[0], (1 - t) * (1 - t) * p[1] + 2 * (1 - t) * t * c[1] + t * t * q[1]] : [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
  const der = (t) => (c ? [2 * (1 - t) * (c[0] - p[0]) + 2 * t * (q[0] - c[0]), 2 * (1 - t) * (c[1] - p[1]) + 2 * t * (q[1] - c[1])] : [q[0] - p[0], q[1] - p[1]]);
  let ang0 = 0, ang1 = 0;
  for (let k = 0; k <= N; k++) {
    const t = k / N, m = em(t), d = der(t), L = Math.hypot(d[0], d[1]) || 1, nx = -d[1] / L, ny = d[0] / L, w = (w0 + (w1 - w0) * t) / 2;
    esq.push([m[0] + nx * w, m[1] + ny * w]); dir.push([m[0] - nx * w, m[1] - ny * w]);
    if (k === 0) ang0 = Math.atan2(ny, nx); if (k === N) ang1 = Math.atan2(ny, nx);
  }
  const tampa = (cx, cy, r, a0, sentido) => { const o = []; for (let k = 1; k < 7; k++) { const a = a0 + sentido * Math.PI * k / 7; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };
  pts.push(...esq, ...tampa(q[0], q[1], w1 / 2, ang1, -1), ...dir.reverse(), ...tampa(p[0], p[1], w0 / 2, ang0 + Math.PI, -1));
  return "M" + pts.map((z) => z[0].toFixed(1) + " " + z[1].toFixed(1)).join("L") + "Z";
}
function controleTronco(J, cv) {
  const [x0, y0] = J.hip, [x1, y1] = J.neck, d = Math.hypot(x1 - x0, y1 - y0) || 1;
  return [(x0 + x1) / 2 + ((y1 - y0) / d) * cv * 2, (y0 + y1) / 2 - ((x1 - x0) / d) * cv * 2];
}
function formaParte(k, J, P) {
  const [, de, ate] = PARTES.find((x) => x[0] === k), p = J[de], q = J[ate];
  if (!p || !q) return null;
  const [w0, w1] = LARG[k];
  if (k === "torso") { // do quadril até um pouco abaixo do pescoço (o ombro)
    const c = controleTronco(J, P.cv || 0), qq = [q[0] + (p[0] - q[0]) * 0.1, q[1] + (p[1] - q[1]) * 0.1];
    return peca(p, qq, c, w0, w1);
  }
  return peca(p, q, null, w0, w1);
}
function formaCabeca(J) { // cabeça oval na direção do pescoço, com um pescoço curto
  const [nx, ny] = J.neck, [hx, hy] = J.head, a = Math.atan2(hy - ny, hx - nx) * 180 / Math.PI;
  const cx = nx + (hx - nx) * 0.78, cy = ny + (hy - ny) * 0.78;
  return { pesc: peca([nx, ny], [nx + (hx - nx) * 0.45, ny + (hy - ny) * 0.45], null, 6, 6), cx, cy, a };
}
function montarBoneco(svg, ex, errado) {
  svg.textContent = "";
  svg.classList.add("pdf");
  svg.classList.toggle("errado", !!errado);
  const add = (tag, at, pai = svg) => { const e = document.createElementNS(SVGNS, tag); for (const k in at) e.setAttribute(k, at[k]); pai.appendChild(e); return e; };
  const f = (n) => n.toFixed(1);
  const pa = errado && ex.erro ? comErro(ex.a, ex.erro.a) : ex.a, pb = errado && ex.erro ? comErro(ex.b, ex.erro.b) : ex.b;
  const hA = quadrilDa(pa), hB = quadrilDa(pb);
  const juntas = (A, B, ha, hb, k) => cinematica(poseEntre(A, B, k), [mistura(ha[0], hb[0], k), mistura(ha[1], hb[1], k)]);
  let bx0 = 999, bx1 = -999, by0 = 999;
  const poses = [[ex.a, ex.b]]; if (ex.erro) poses.push([comErro(ex.a, ex.erro.a), comErro(ex.b, ex.erro.b)]);
  for (const [A, B] of poses) {
    const ha = quadrilDa(A), hb = quadrilDa(B);
    for (let k = 0; k <= 1.001; k += 0.1) for (const z of Object.values(juntas(A, B, ha, hb, k))) if (z) { bx0 = Math.min(bx0, z[0]); bx1 = Math.max(bx1, z[0]); by0 = Math.min(by0, z[1]); }
  }
  (ex.props || []).forEach((p) => { if (p.tipo === "degrau") { bx0 = Math.min(bx0, p.x); bx1 = Math.max(bx1, p.x + p.w); } });
  const base = 118, alt = Math.max(base - (by0 - 13), (bx1 - bx0 + 46) * 0.625, 56), larg = alt * 1.6;
  svg.setAttribute("viewBox", [(bx0 + bx1) / 2 - larg / 2, base - alt, larg, alt].map(f).join(" "));

  (ex.props || []).forEach((p) => {
    if (p.tipo === "parede") add("rect", { x: p.x, y: -40, width: 4, height: 151.5, class: "prop" });
    if (p.tipo === "linha") add("line", { x1: p.x, y1: 104, x2: p.x, y2: 111.5, class: "linha-chao" });
    if (p.tipo === "degrau") add("rect", { x: p.x, y: p.y + 3, width: p.w, height: p.h - 1.5, rx: 1.5, class: "prop" });
  });
  add("rect", { x: bx0 - 14, y: 110.5, width: bx1 - bx0 + 28, height: 2.6, class: "chao-pdf" });
  // Fantasma: a posição final correta, em cinza claro, atrás da figura.
  if (ex.ritmo !== "salto" && (!ex.segure || errado)) {
    const g = add("g", { class: "fantasma-pdf" }), J = cinematica(ex.b, quadrilDa(ex.b));
    PARTES.forEach(([k]) => { const d = formaParte(k, J, ex.b); if (d) add("path", { d }, g); });
    const c = formaCabeca(J); add("path", { d: c.pesc }, g);
    add("ellipse", { cx: f(c.cx), cy: f(c.cy), rx: 8, ry: 6.8, transform: `rotate(${f(c.a)} ${f(c.cx)} ${f(c.cy)})` }, g);
  }
  // Seta vermelha: o caminho da articulação que mais se move, com a ponta virando na volta.
  let seta = null;
  if (ex.seta && ex.ritmo !== "salto" && !ex.segure) {
    const id = "seta" + ++idSeta, defs = add("defs", {});
    for (const [nome, d] of [["f", "M0 0L6 3L0 6z"], ["i", "M6 0L0 3L6 6z"]]) {
      const m = add("marker", { id: id + nome, viewBox: "0 0 6 6", refX: 3, refY: 3, markerWidth: 2.6, markerHeight: 2.6, orient: "auto" }, defs);
      add("path", { d, class: "seta-ponta-pdf" }, m);
    }
    const A = juntas(pa, pb, hA, hB, 0)[ex.seta], M = juntas(pa, pb, hA, hB, 0.5)[ex.seta], B = juntas(pa, pb, hA, hB, 1)[ex.seta];
    const off = 0, c = [2 * M[0] - (A[0] + B[0]) / 2, 2 * M[1] - (A[1] + B[1]) / 2];
    const lado = (z) => [z[0] + off, z[1]];
    seta = add("path", { d: `M${f(lado(A)[0])} ${f(A[1])}Q${f(lado(c)[0])} ${f(c[1])} ${f(lado(B)[0])} ${f(B[1])}`, class: "seta-pdf" });
    seta._ids = [`url(#${id}f)`, `url(#${id}i)`];
  }
  // Ordem: lado de longe (cinza), tronco e cabeça, perna de perto, braço de perto.
  const els = {};
  const ordem = ["upF", "foreF", "thighF", "shinF", "footF", "torso", "cab", "thighN", "shinN", "footN", "upN", "foreN"];
  ordem.forEach((k) => {
    if (k === "cab") { els.pesc = add("path", { class: "peca" }); els.head = add("ellipse", { rx: 8, ry: 6.8, class: "peca" }); return; }
    const longe = k !== "torso" && k.slice(-1) === "F";
    els[k] = add("path", { class: "peca" + (longe ? " longe" : "") });
  });
  els.maoF = add("circle", { r: 3.6, class: "peca longe" });
  els.maoN = add("circle", { r: 3.6, class: "peca" });
  // a mão de longe fica atrás do tronco
  svg.insertBefore(els.maoF, els.torso);
  if (seta) svg.appendChild(seta); // a seta fica por cima do corpo
  let antes = 0, indo = true;
  return (k) => {
    const P = poseEntre(pa, pb, k), J = cinematica(P, [mistura(hA[0], hB[0], k), mistura(hA[1], hB[1], k)]);
    PARTES.forEach(([key]) => {
      const d = formaParte(key, J, P), e = els[key];
      if (!d) { e.style.display = "none"; return; }
      e.style.display = ""; e.setAttribute("d", d);
    });
    const c = formaCabeca(J);
    els.pesc.setAttribute("d", c.pesc);
    els.head.setAttribute("cx", f(c.cx)); els.head.setAttribute("cy", f(c.cy));
    els.head.setAttribute("transform", `rotate(${f(c.a)} ${f(c.cx)} ${f(c.cy)})`);
    for (const [m, j] of [["maoF", "handF"], ["maoN", "handN"]]) {
      if (J[j]) { els[m].style.display = ""; els[m].setAttribute("cx", f(J[j][0])); els[m].setAttribute("cy", f(J[j][1])); }
      else els[m].style.display = "none";
    }
    if (seta) {
      if (k !== antes) indo = k > antes;
      antes = k;
      seta.setAttribute("marker-end", indo ? seta._ids[0] : "none");
      seta.setAttribute("marker-start", indo ? "none" : seta._ids[1]);
    }
  };
}
function modoErro(i, ligar) {
  const b = bonecos[i]; if (!b || !b.ex.erro) return;
  b.errado = ligar;
  b.desenhar = montarBoneco(b.svg, b.ex, ligar);
  b.desenhar(b.k);
  const card = b.svg.closest(".ex");
  card.classList.toggle("vendo-erro", ligar);
  $(".ex-erro", card).textContent = ligar ? "✓ Ver o jeito certo" : "✗ Ver erro comum";
  $(".ex-erro", card).setAttribute("aria-pressed", ligar);
}
const semMovimento = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
let bonecos = [], loopForca = 0;
const vistos = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { e.target._visivel = e.isIntersecting; })) : null;
function animarForca(ts) {
  bonecos.forEach((b) => {
    if (b.pausado || !b.svg.isConnected || (vistos && !b.svg._visivel)) return;
    b.k = fase(b.ex, ts + b.fase);
    b.desenhar(b.k);
    b.scrub.value = Math.round(b.k * 1000);
  });
  loopForca = requestAnimationFrame(animarForca);
}
function pausarBoneco(i, pausar) {
  const b = bonecos[i]; if (!b) return;
  b.pausado = pausar;
  b.botao.classList.toggle("pausado", pausar);
  b.botao.setAttribute("aria-label", (pausar ? "Continuar" : "Pausar") + " a demonstração de " + b.ex.nome);
}
function faseDoAtleta() {
  const feitos = new Set((estado && estado.treinos) || []);
  let n = 1; for (const fz of FASES) if (faseLiberada(fz.n, feitos)) n = fz.n;
  return n;
}
function cardEx(e, i, n, fz) {
  const anim = `
      <button type="button" class="ex-fig" data-acao="forca-play" data-i="${i}">
        <svg aria-hidden="true" data-ex="${i}"></svg>
        ${e.segure ? `<span class="ex-tag">segure</span>` : e.ritmo === "salto" ? `<span class="ex-tag">salto</span>` : ""}
        ${e.erro ? `<span class="ex-tag ex-tag-erro">✗ Erro: ${esc(e.erro.txt)}</span>` : ""}
        <span class="ex-play" aria-hidden="true"></span>
      </button>
      <input class="ex-scrub" type="range" min="0" max="1000" value="0" data-i="${i}" aria-label="Ver o movimento de ${esc(e.nome)} quadro a quadro">
      ${e.erro ? `<div class="ex-erro-linha"><button type="button" class="ex-erro" data-acao="forca-erro" data-i="${i}" aria-pressed="false">✗ Ver erro comum</button><p class="ex-erro-txt">${esc(e.erro.porque)}</p></div>` : ""}`;
  const presc = e.porFase
    ? `<div class="ex-presc"><span class="on"><b>Fase ${fz}:</b> ${esc(e.porFase[fz - 1])}</span><span><b>30 s</b> de intervalo</span></div>
        <p class="ex-fases">${e.porFase.map((x, k) => `<span class="${k + 1 === fz ? "on" : ""}">F${k + 1} · ${esc(x)}</span>`).join("")}</p>`
    : `<div class="ex-presc"><span><b>2</b> séries</span><span><b>${esc(e.reps)}</b></span><span><b>30 s a 1 min</b> de intervalo</span></div>`;
  return `
    <div class="ex card${e.fig ? " com-foto" : ""}">
      ${anim}
      ${e.fig ? `<div class="ex-foto"><span>Resumo</span><img src="img/figuras/${e.fig}" alt="Figura do exercício ${esc(e.nome)}: posição 1 e posição 2" loading="lazy"></div>` : ""}
      <div class="ex-txt">
        <div class="ex-num">${n}</div>
        <h3>${esc(e.nome)}</h3>
        <p class="ex-musc">${esc(e.musc)}</p>
        ${e.ritmoTxt ? `<p class="ex-ritmo">⏱ ${esc(e.ritmoTxt)}</p>` : ""}
        ${presc}
        <p class="ex-dica">${esc(e.dica)}</p>
        <details><summary>Como fazer</summary><ol>${e.passos.map((p) => `<li>${esc(p)}</li>`).join("")}</ol><p class="ex-evite"><b>Evite:</b> ${esc(e.evite)}</p></details>
      </div>
    </div>`;
}
function renderForca(id) {
  const tr = FORCA.find((t) => t.id === id), fz = faseDoAtleta(), todos = [...tr.corrida, ...tr.ex];
  $("#forcaTabs").innerHTML = FORCA.map((t) => `<button type="button" class="${t.id === id ? "on" : ""}" data-acao="forca-tab" data-id="${t.id}" aria-pressed="${t.id === id}"><b>Treino ${t.id}</b><span>${esc(t.nome)}</span></button>`).join("");
  $("#forcaFoco").textContent = tr.foco;
  $("#forcaLista").innerHTML =
    `<h3 class="forca-parte"><span>1</span> Bloco de corrida <small>5 min · saltos e educativos</small></h3>` +
    tr.corrida.map((e, i) => cardEx(e, i, i + 1, fz)).join("") +
    `<h3 class="forca-parte"><span>2</span> Força <small>10 a 15 min · 2 séries</small></h3>` +
    tr.ex.map((e, i) => cardEx(e, tr.corrida.length + i, tr.corrida.length + i + 1, fz)).join("");
  bonecos = $$("#forcaLista .ex").map((card, i) => {
    const svg = $("svg", card), ex = todos[i], desenhar = montarBoneco(svg, ex);
    const b = { svg, ex, desenhar, errado: false, k: 0, fase: i * 450, scrub: $(".ex-scrub", card), botao: $(".ex-fig", card), pausado: false };
    if (vistos) vistos.observe(svg); else svg._visivel = true;
    return b;
  });
  bonecos.forEach((b, i) => {
    if (semMovimento) { b.k = 1; b.desenhar(1); b.scrub.value = 1000; pausarBoneco(i, true); }
    else { b.desenhar(0); pausarBoneco(i, false); }
  });
  if (!semMovimento && !loopForca) loopForca = requestAnimationFrame(animarForca);
}

// ===== Card para story (1080x1920) =====
function gerarCard(id) {
  const t = TREINOS.find((x) => x.id === id);
  return desenharCard({ tag: `SEMANA ${t.semana} · ${t.diaNome.toUpperCase()}`, l1: "TREINO", l2: "CONCLUÍDO", sub: t.nome, arquivo: `evox-5k-semana${t.semana}-${t.dia}.png` });
}
function gerarCardFase(n) {
  const fz = FASES.find((x) => x.n === n);
  return desenharCard({ tag: `SEMANAS ${fz.semanas[0]} E ${fz.semanas[1]}`, l1: `FASE ${n}`, l2: "CONCLUÍDA", sub: n === 4 ? "Do zero aos 5 km: missão cumprida." : `${fz.nome} ✓`, arquivo: `evox-5k-fase${n}.png` });
}
async function desenharCard(cfg) {
  const n = (estado.treinos || []).length;
  try { await Promise.all(["48px Michroma", "150px 'Archivo Black'", "600 46px Inter", "700 46px Inter"].map((f) => document.fonts.load(f))); } catch (_) {}
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
  const g = c.getContext("2d");
  g.fillStyle = "#000"; g.fillRect(0, 0, 1080, 1920);
  // pista
  // pista de atletismo: 2 retas + 2 curvas, 8 raias (desenhada na vertical)
  g.strokeStyle = "#c7ef08"; g.lineWidth = 5;
  { const s = 6.8, reta = 84.39 * s, cx = 1040, cy = 180;
    for (let i = 0; i <= 8; i++) {
      const r = (36.5 + i * 2.4) * s;
      g.beginPath();
      g.arc(cx, cy - reta / 2, r, Math.PI, 0);
      g.lineTo(cx + r, cy + reta / 2);
      g.arc(cx, cy + reta / 2, r, 0, Math.PI);
      g.closePath(); g.stroke();
    } }
  // marca
  g.fillStyle = "#fff"; g.font = "48px Michroma"; g.textBaseline = "alphabetic";
  g.fillText("EVOX", 90, 200);
  g.fillStyle = "#c7ef08"; g.fillRect(90 + g.measureText("EVOX").width + 22, 180, 70, 10);
  g.fillStyle = "#fff"; g.font = "40px 'Archivo Black'"; g.fillText("RUNNING CLUB.", 90, 252);
  // título
  g.fillStyle = "#c7ef08"; g.font = "34px Michroma"; g.fillText(cfg.tag, 90, 820);
  let tam = 150;
  do { g.font = `${tam}px 'Archivo Black'`; tam -= 4; } while (Math.max(g.measureText(cfg.l1).width, g.measureText(cfg.l2 + ".").width) > 900 && tam > 60);
  g.fillStyle = "#fff";
  g.fillText(cfg.l1, 90, 990); g.fillText(cfg.l2, 90, 1140);
  g.fillStyle = "#c7ef08"; g.fillText(".", 90 + g.measureText(cfg.l2).width, 1140);
  g.fillStyle = "#cfcfcf"; g.font = "600 46px Inter";
  quebrar(g, cfg.sub, 90, 1240, 900, 58);
  // progresso
  const y = 1460;
  g.fillStyle = "#2a2a2a"; arredondado(g, 90, y, 900, 40, 20); g.fill();
  g.fillStyle = "#c7ef08"; arredondado(g, 90, y, Math.max(40, 900 * n / TREINOS.length), 40, 20); g.fill();
  g.fillStyle = "#fff"; g.font = "700 42px Inter"; g.fillText(`${n} de ${TREINOS.length} treinos`, 90, y + 110);
  // rodapé
  g.fillStyle = "#fff"; g.font = "64px 'Archivo Black'"; g.fillText("DO ZERO AOS 5 KM.", 90, 1760);
  g.fillStyle = "#c7ef08"; g.font = "700 44px Inter"; g.fillText("@rocha.victor", 90, 1830);

  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const file = new File([blob], cfg.arquivo, { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], text: "Do zero aos 5 km com @rocha.victor 🔥" }); return; } catch (_) { /* cancelado */ }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
  toast("Card salvo! Poste no story marcando @rocha.victor.");
}
function quebrar(g, txt, x, y, max, lh) {
  const pal = String(txt).split(" "); let linha = "";
  for (const p of pal) {
    const t = linha ? linha + " " + p : p;
    if (g.measureText(t).width > max && linha) { g.fillText(linha, x, y); y += lh; linha = p; } else linha = t;
  }
  if (linha) g.fillText(linha, x, y);
}
function arredondado(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// ===== Eventos =====
document.addEventListener("click", (ev) => {
  const el = ev.target.closest("[data-acao],[data-treino],[data-parq]");
  if (!el) return;
  if (el.dataset.parq !== undefined) {
    parq[+el.dataset.parq] = el.dataset.v === "sim"; renderParq(); return;
  }
  const acao = el.dataset.acao;
  if (!acao && el.dataset.treino) { abrirTreino(el.dataset.treino); return; }
  switch (acao) {
    case "inicio": ev.preventDefault(); token ? abrirPainel() : mostrar("telaLanding"); break;
    case "comecar": if (token) { abrirPainel(); } else { mostrar("telaCadastro"); passo(1); } break;
    case "entrar": mostrar("telaEntrar"); break;
    case "voltar-landing": mostrar("telaLanding"); break;
    case "passo1": passo(1); break;
    case "passo2": { const e = validar1(); $("#erro1").textContent = e; if (!e) continuar1(); break; }
    case "passo3": { const e = validar2(); $("#erro2").textContent = e; if (!e) passo(3); break; }
    case "passo4": { const e = validar3(); $("#erro3").textContent = e; if (!e) passo(4); break; }
    case "finalizar": finalizar(); break;
    case "ir-painel": abrirPainel(); break;
    case "fazer-login": fazerLogin(); break;
    case "tema": trocarTema(); break;
    case "sair": if (confirm("Sair deste celular? Para voltar, é só digitar seu WhatsApp.")) { localStorage.removeItem(TOKEN_KEY); token = null; estado = null; mostrar("telaLanding"); } break;
    case "marcar": marcar(el.dataset.treino, true); break;
    case "desmarcar": marcar(el.dataset.treino, false); break;
    case "card": gerarCard(el.dataset.treino); break;
    case "festa-card": gerarCardFase(+el.dataset.fase); break;
    case "festa-ir": { fecharModal(); const alvo = +el.dataset.fase === 4 && (estado.treinos || []).length === TREINOS.length ? $("#fimPrograma") : $("#fase-" + el.dataset.fase); if (alvo) alvo.scrollIntoView({ behavior: semMovimento ? "auto" : "smooth", block: "start" }); break; }
    case "enviar-post": enviarPost(); break;
    case "salvar-email": salvarEmail(); break;
    case "fechar": fecharModal(); break;
    case "baixar": abrirBaixar(); break;
    case "ir-antes": ev.preventDefault(); $("#antes").scrollIntoView({ behavior: "smooth", block: "start" }); break;
    case "instalar": instalarApp(); break;
    case "pdf": salvarPdf(); break;
    case "forca-tab": renderForca(el.dataset.id); break;
    case "forca-play": { const b = bonecos[+el.dataset.i]; if (b) pausarBoneco(+el.dataset.i, !b.pausado); break; }
    case "forca-mov": {
      const card = el.closest(".ex"), box = $(".ex-anim", card), abrir = box.hidden;
      box.hidden = !abrir; el.setAttribute("aria-expanded", abrir); el.textContent = abrir ? "✕ Fechar o movimento" : "▶ Ver em movimento";
      break;
    }
    case "forca-erro": { const i = +el.dataset.i, b = bonecos[i]; if (b) modoErro(i, !b.errado); break; }
    case "fechar-fundo": if (ev.target === el) fecharModal(); break;
  }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharModal(); });

// ===== Início =====
renderNiveis($("#niveisLanding"), null);
renderForca("A");
$("#forcaLista").addEventListener("input", (ev) => {
  const i = +ev.target.dataset.i, b = bonecos[i];
  if (!b || !ev.target.classList.contains("ex-scrub")) return;
  pausarBoneco(i, true); b.k = ev.target.value / 1000; b.desenhar(b.k);
});
if (CLUBE_STRAVA) { const l = $("#linkClube"); l.href = CLUBE_STRAVA; l.textContent = "Entrar no clube →"; }
if (token) abrirPainel(); else mostrar("telaLanding");
})();
