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
  window.scrollTo(0, 0);
}
function passo(n) {
  $$(".passo").forEach((p) => p.classList.toggle("hidden", +p.dataset.passo !== n));
  $$("#passos i").forEach((i, k) => i.classList.toggle("on", k < Math.min(n, 4)));
  $("#passos").classList.toggle("hidden", n === 5);
  window.scrollTo(0, 0);
}

function toast(msg) {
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

  $("#calendario").innerHTML = SEMANAS.map((s, i) => {
    const sem = i + 1;
    const ts = TREINOS.filter((t) => t.semana === sem);
    const fs = ts.filter((t) => feitos.has(t.id)).length;
    return `<div class="semana">
      <div class="semana-cab"><h3>Semana ${sem}</h3><span>${fs}/3</span></div>
      ${s.nota ? `<p class="semana-nota">${esc(s.nota)}</p>` : ""}
      <div class="dias">${ts.map((t) => `
        <button class="dia ${t.dia} ${feitos.has(t.id) ? "feito" : ""}" data-treino="${t.id}">
          <span class="selo">✓</span>
          <span class="d">${t.diaNome}</span>
          <span class="n">${esc(t.nome)}</span>
          <span class="o">${esc(t.principal)}</span>
          <span class="med">${t.medida}</span>
        </button>`).join("")}
      </div></div>`;
  }).join("");

  const posts = estado.posts || [];
  $("#listaPosts").innerHTML = posts.map((p) => `<li><span>${esc(p.url)}</span><span class="st ${esc(p.status)}">${esc(p.status)}</span></li>`).join("");
}

function fmtKm(v) { const n = Number(v) || 0; return n.toLocaleString("pt-BR", { maximumFractionDigits: 1 }); }
function kmPrevisto(id) { const m = id.match(/^s(\d)-sab$/); return m ? KM_SAB[+m[1] - 1] : null; }

function abrirTreino(id) {
  const t = TREINOS.find((x) => x.id === id);
  const feito = (estado.treinos || []).includes(id);
  $("#modalRaiz").innerHTML = `
    <div class="modal-fundo" data-acao="fechar-fundo">
      <div class="modal" role="dialog" aria-modal="true">
        <button class="fechar" data-acao="fechar" aria-label="Fechar">×</button>
        <div class="tag eu">Semana ${t.semana} · ${t.diaNome}</div>
        <h3 class="imp">${esc(t.nome)}</h3>
        <span class="chip">${t.medida}</span>
        <div class="etapa"><b>Aquecimento</b>${esc(t.aquecimento)}</div>
        <div class="etapa principal"><b>Parte principal</b>${esc(t.principal)}</div>
        <div class="etapa"><b>Desaquecimento</b>${esc(t.desaquecimento)}</div>
        <div class="objetivo"><b>Objetivo:</b> ${esc(t.objetivo)}<br><b>Esforço:</b> ${esc(t.pse)}</div>
        ${feito
          ? (estado.km && estado.km[id] ? `<p class="lead" style="margin-top:12px;font-size:14px">Distância registrada: <b class="verde">${fmtKm(estado.km[id])} km</b></p>` : "")
          : `<div class="km-campo"><label for="kmFeito">Quantos km você fez? (opcional)</label>
             <input class="inp" id="kmFeito" inputmode="decimal" placeholder="Ex.: 3,5" value="${kmPrevisto(id) ? fmtKm(kmPrevisto(id)) : ""}">
             <small>${kmPrevisto(id) ? "Já preenchemos a distância prevista, com aquecimento e desaquecimento. Ajuste se fez diferente." : "Veja no relógio ou no app (Strava, por exemplo), contando caminhada e corrida."}</small></div>`}
        <div class="acoes">
          ${feito
            ? `<button class="btn btn-verde" data-acao="card" data-treino="${id}">Gerar card para o story</button>
               <button class="btn btn-escuro" data-acao="desmarcar" data-treino="${id}">Desmarcar treino</button>`
            : `<button class="btn btn-verde" data-acao="marcar" data-treino="${id}">Concluí este treino ✓</button>`}
        </div>
      </div>
    </div>`;
}
function fecharModal() { $("#modalRaiz").innerHTML = ""; }

async function marcar(id, feito) {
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
    estado = await rpc("c5k_marcar_treino", { p_token: token, p_treino: id, p_feito: feito, p_km: km });
    renderPainel();
    if (feito) {
      const prox = NIVEIS.find((x) => (estado.pontos || 0) < x.pontos);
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
const PARTES = [ // ordem de desenho: lado de longe, tronco, lado de perto
  ["upF", "neck", "elbowF"], ["foreF", "elbowF", "handF"], ["thighF", "hip", "kneeF"], ["shinF", "kneeF", "ankleF"], ["footF", "ankleF", "toeF"],
  ["torso", "hip", "neck"],
  ["thighN", "hip", "kneeN"], ["shinN", "kneeN", "ankleN"], ["footN", "ankleN", "toeN"], ["upN", "neck", "elbowN"], ["foreN", "elbowN", "handN"],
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
  const P = { t: mistura(A.t, B.t, k), h: A.h == null ? undefined : mistura(A.h, B.h, k) };
  for (const c of ["aN", "aF", "lN", "lF"]) P[c] = A[c].map((v, i) => mistura(v, B[c][i], k));
  return P;
}
function montarBoneco(svg, ex) {
  svg.setAttribute("viewBox", ex.vb || "0 0 160 120");
  const add = (tag, at) => { const e = document.createElementNS(SVGNS, tag); for (const k in at) e.setAttribute(k, at[k]); svg.appendChild(e); return e; };
  add("line", { x1: 6, y1: 111.5, x2: 154, y2: 111.5, class: "chao" });
  (ex.props || []).forEach((p) => {
    if (p.tipo === "parede") add("line", { x1: p.x, y1: 6, x2: p.x, y2: 111.5, class: "prop" });
    if (p.tipo === "degrau") add("rect", { x: p.x, y: p.y + 3, width: p.w, height: p.h - 1.5, rx: 2, class: "prop" });
  });
  const els = {};
  PARTES.forEach(([k]) => {
    const lado = k !== "torso" && k.slice(-1) === "F" ? " longe" : "";
    els[k] = add("line", { class: "seg" + (k === "torso" ? " tronco" : "") + lado + ((ex.dest || []).includes(k) ? " dest" : "") });
  });
  els.head = add("circle", { r: 7, class: "cabeca" });
  if ((ex.dest || []).includes("hip")) els.hipDot = add("circle", { r: 4.5, class: "quadril" });
  const hA = quadrilDa(ex.a), hB = quadrilDa(ex.b);
  return (k) => {
    const J = cinematica(poseEntre(ex.a, ex.b, k), [mistura(hA[0], hB[0], k), mistura(hA[1], hB[1], k)]);
    PARTES.forEach(([key, de, ate]) => {
      const e = els[key], p = J[de], q = J[ate];
      if (!p || !q) { e.style.display = "none"; return; }
      e.style.display = ""; e.setAttribute("x1", p[0].toFixed(1)); e.setAttribute("y1", p[1].toFixed(1)); e.setAttribute("x2", q[0].toFixed(1)); e.setAttribute("y2", q[1].toFixed(1));
    });
    els.head.setAttribute("cx", J.head[0].toFixed(1)); els.head.setAttribute("cy", J.head[1].toFixed(1));
    if (els.hipDot) { els.hipDot.setAttribute("cx", J.hip[0].toFixed(1)); els.hipDot.setAttribute("cy", J.hip[1].toFixed(1)); }
  };
}
const semMovimento = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
let bonecos = [], loopForca = 0;
const vistos = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { e.target._visivel = e.isIntersecting; })) : null;
function animarForca(ts) {
  bonecos.forEach((b) => {
    if (!b.svg.isConnected || (vistos && !b.svg._visivel)) return;
    const T = b.segure ? 3200 : 2800;
    b.desenhar(0.5 - 0.5 * Math.cos(((ts + b.fase) % T) / T * 2 * Math.PI));
  });
  loopForca = requestAnimationFrame(animarForca);
}
function renderForca(id) {
  const tr = FORCA.find((t) => t.id === id);
  $("#forcaTabs").innerHTML = FORCA.map((t) => `<button type="button" class="${t.id === id ? "on" : ""}" data-acao="forca-tab" data-id="${t.id}" aria-pressed="${t.id === id}"><b>Treino ${t.id}</b><span>${esc(t.nome)}</span></button>`).join("");
  $("#forcaFoco").textContent = tr.foco;
  $("#forcaLista").innerHTML = tr.ex.map((e, i) => `
    <div class="ex card">
      <div class="ex-fig"><svg aria-hidden="true" data-ex="${i}"></svg>${e.segure ? `<span class="ex-segure">segure</span>` : ""}</div>
      <div class="ex-txt">
        <div class="ex-num">${i + 1}</div>
        <h3>${esc(e.nome)}</h3>
        <span class="ex-reps">${esc(e.reps)}</span>
        <p>${esc(e.dica)}</p>
        <details><summary>Como fazer</summary><ol>${e.passos.map((p) => `<li>${esc(p)}</li>`).join("")}</ol><p class="ex-evite"><b>Evite:</b> ${esc(e.evite)}</p></details>
      </div>
    </div>`).join("");
  bonecos = $$("#forcaLista svg").map((svg) => {
    const ex = tr.ex[+svg.dataset.ex], desenhar = montarBoneco(svg, ex);
    desenhar(semMovimento ? 1 : 0);
    if (vistos) vistos.observe(svg); else svg._visivel = true;
    return { svg, desenhar, segure: ex.segure, fase: +svg.dataset.ex * 350 };
  });
  if (!semMovimento && !loopForca) loopForca = requestAnimationFrame(animarForca);
}

// ===== Card para story (1080x1920) =====
async function gerarCard(id) {
  const t = TREINOS.find((x) => x.id === id);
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
  g.fillStyle = "#c7ef08"; g.font = "34px Michroma"; g.fillText(`SEMANA ${t.semana} · ${t.diaNome.toUpperCase()}`, 90, 820);
  let tam = 150;
  do { g.font = `${tam}px 'Archivo Black'`; tam -= 4; } while (g.measureText("CONCLUÍDO.").width > 900 && tam > 60);
  g.fillStyle = "#fff";
  g.fillText("TREINO", 90, 990); g.fillText("CONCLUÍDO", 90, 1140);
  g.fillStyle = "#c7ef08"; g.fillText(".", 90 + g.measureText("CONCLUÍDO").width, 1140);
  g.fillStyle = "#cfcfcf"; g.font = "600 46px Inter";
  quebrar(g, t.nome, 90, 1240, 900, 58);
  // progresso
  const y = 1460;
  g.fillStyle = "#2a2a2a"; arredondado(g, 90, y, 900, 40, 20); g.fill();
  g.fillStyle = "#c7ef08"; arredondado(g, 90, y, Math.max(40, 900 * n / TREINOS.length), 40, 20); g.fill();
  g.fillStyle = "#fff"; g.font = "700 42px Inter"; g.fillText(`${n} de ${TREINOS.length} treinos`, 90, y + 110);
  // rodapé
  g.fillStyle = "#fff"; g.font = "64px 'Archivo Black'"; g.fillText("DO ZERO AOS 5 KM.", 90, 1760);
  g.fillStyle = "#c7ef08"; g.font = "700 44px Inter"; g.fillText("@rocha.victor", 90, 1830);

  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const file = new File([blob], `evox-5k-semana${t.semana}-${t.dia}.png`, { type: "image/png" });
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
    case "sair": if (confirm("Sair deste celular? Para voltar, é só digitar seu WhatsApp.")) { localStorage.removeItem(TOKEN_KEY); token = null; estado = null; mostrar("telaLanding"); } break;
    case "marcar": marcar(el.dataset.treino, true); break;
    case "desmarcar": marcar(el.dataset.treino, false); break;
    case "card": gerarCard(el.dataset.treino); break;
    case "enviar-post": enviarPost(); break;
    case "salvar-email": salvarEmail(); break;
    case "fechar": fecharModal(); break;
    case "forca-tab": renderForca(el.dataset.id); break;
    case "fechar-fundo": if (ev.target === el) fecharModal(); break;
  }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharModal(); });

// ===== Início =====
renderNiveis($("#niveisLanding"), null);
renderForca("A");
if (CLUBE_STRAVA) { const l = $("#linkClube"); l.href = CLUBE_STRAVA; l.textContent = "Entrar no clube →"; }
if (token) abrirPainel(); else mostrar("telaLanding");
})();
