// Robô de e-mails da planilha "Do zero aos 5 km" (EVOX Running Club)
// Chamado de hora em hora pelo pg_cron. Envia pelo Resend.
const SB_URL = Deno.env.get("SUPABASE_URL") ?? "https://lgamthsyoapyijgeshkh.supabase.co";
const SB_KEY = "sb_publishable_8zcSQOpRKJDpXRv_7f-06w_2vsByu2Z";
const RESEND = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = Deno.env.get("FROM_EMAIL") ?? "Victor Rocha | EVOX Running Club <planilha@mail.evoxpersonalstudio.com.br>";
const REPLY = Deno.env.get("REPLY_TO") ?? "victor.matheus.rocha@gmail.com";
const SITE = "https://evox-run-club.netlify.app";
const FN_URL = SB_URL + "/functions/v1/evox5k-emails";
const TREINOS: { id: string; s: number; d: string; n: string; p: string }[] = [{"id":"s1-ter","s":1,"d":"Terça · Leve em trechos","n":"O primeiro minuto","p":"Corra 1 minuto e caminhe 2 minutos. Repita 6 vezes."},{"id":"s1-qui","s":1,"d":"Quinta · Intervalado","n":"Primeiro intervalado","p":"Corra 30 segundos em ritmo forte e caminhe 1 minuto e 30 segundos. Repita 6 vezes."},{"id":"s1-sab","s":1,"d":"Sábado · Distância","n":"Seu primeiro 1,2 km","p":"Corra 200 metros e caminhe 200 metros. Repita 6 vezes."},{"id":"s2-ter","s":2,"d":"Terça · Leve em trechos","n":"Dobrando a dose","p":"Corra 2 minutos e caminhe 2 minutos. Repita 4 vezes."},{"id":"s2-qui","s":2,"d":"Quinta · Intervalado","n":"Oito acelerações","p":"Corra 30 segundos em ritmo forte e caminhe 1 minuto e 30 segundos. Repita 8 vezes."},{"id":"s2-sab","s":2,"d":"Sábado · Distância","n":"Rumo ao 1,5 km","p":"Corra 300 metros e caminhe 200 metros. Repita 5 vezes."},{"id":"s3-ter","s":3,"d":"Terça · Leve em trechos","n":"Menos pausa, mais corrida","p":"Corra 2 minutos e caminhe 1 minuto e 30 segundos. Repita 5 vezes."},{"id":"s3-qui","s":3,"d":"Quinta · Intervalado","n":"Dez acelerações","p":"Corra 30 segundos em ritmo forte e caminhe 1 minuto e 30 segundos. Repita 10 vezes."},{"id":"s3-sab","s":3,"d":"Sábado · Distância","n":"Dois quilômetros","p":"Corra 500 metros e caminhe 200 metros. Repita 4 vezes."},{"id":"s4-ter","s":4,"d":"Terça · Leve em trechos","n":"Três minutos de fôlego","p":"Corra 3 minutos e caminhe 1 minuto e 30 segundos. Repita 4 vezes."},{"id":"s4-qui","s":4,"d":"Quinta · Intervalado","n":"Recuperação mais curta","p":"Corra 30 segundos em ritmo forte e caminhe 1 minuto. Repita 10 vezes."},{"id":"s4-sab","s":4,"d":"Sábado · Distância","n":"Trechos de 800 metros","p":"Corra 800 metros e caminhe 200 metros. Repita 3 vezes."},{"id":"s5-ter","s":5,"d":"Terça · Leve em trechos","n":"Trechos longos","p":"Corra 4 minutos e 30 segundos e caminhe 1 minuto e 30 segundos. Repita 3 vezes."},{"id":"s5-qui","s":5,"d":"Quinta · Intervalado","n":"Forte, trote e caminhada","p":"Corra 30 segundos em ritmo forte, depois 30 segundos de corrida leve e 30 segundos de caminhada. Repita 10 vezes."},{"id":"s5-sab","s":5,"d":"Sábado · Distância","n":"Um quilômetro inteiro","p":"Corra 1 km e caminhe 200 metros. Repita 3 vezes."},{"id":"s6-ter","s":6,"d":"Terça · Leve em trechos","n":"Seis minutos seguidos","p":"Corra 6 minutos e caminhe 1 minuto. Repita 3 vezes."},{"id":"s6-qui","s":6,"d":"Quinta · Intervalado","n":"Quinze minutos correndo","p":"Corra 30 segundos em ritmo forte e 1 minuto em corrida leve. Repita 10 vezes, sem caminhar entre as acelerações."},{"id":"s6-sab","s":6,"d":"Sábado · Distância","n":"3,5 km com uma pausa","p":"Corra 2 km, caminhe 200 metros e corra mais 1,5 km."},{"id":"s7-ter","s":7,"d":"Terça · Leve em trechos","n":"Dez minutos sem parar","p":"Corra 10 minutos e caminhe 1 minuto. Repita 2 vezes."},{"id":"s7-qui","s":7,"d":"Quinta · Intervalado","n":"Doze acelerações","p":"Corra 30 segundos em ritmo forte e 1 minuto em corrida leve. Repita 12 vezes, sem caminhar entre as acelerações."},{"id":"s7-sab","s":7,"d":"Sábado · Distância","n":"4 km sem parar","p":"Corra 4 km sem parar."},{"id":"s8-ter","s":8,"d":"Terça · Leve em trechos","n":"Vinte minutos","p":"Corra 20 minutos sem parar."},{"id":"s8-qui","s":8,"d":"Quinta · Intervalado","n":"Pernas soltas","p":"Corra 30 segundos em ritmo forte e 1 minuto em corrida leve. Repita 6 vezes."},{"id":"s8-sab","s":8,"d":"Sábado · Distância","n":"Seus primeiros 5 km","p":"Corra 5 km sem caminhar."}]
;
const NIVEIS: [number, number][] = [[300, 15], [200, 10], [100, 5]];

async function rpc(fn: string, args: Record<string, unknown>) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${fn}: ${r.status} ${t}`);
  return t ? JSON.parse(t) : null;
}

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const primeiro = (n: string) => String(n || "").trim().split(/\s+/)[0] || "";
const kmBR = (v: number) => (Number(v) || 0).toLocaleString("pt-BR", { maximumFractionDigits: 1 });
const PRAZO_DESCONTO_DIAS = 30; // contados do treino de 5 km (s8-sab)
const prazoBR = (fim?: string | null) => fim ? new Date(new Date(fim).getTime() + PRAZO_DESCONTO_DIAS * 864e5).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "";
const desconto = (p: number) => (NIVEIS.find(([m]) => p >= m) || [0, 0])[1];
function proximos(lista: string[], n = 3) {
  const feitos = new Set(lista || []);
  return TREINOS.filter((t) => !feitos.has(t.id)).slice(0, n);
}

function layout(titulo: string, corpo: string, sair: string) {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#000">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#000"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:Arial,Helvetica,sans-serif;color:#fff">
<tr><td style="padding-bottom:26px">
  <div style="font-size:15px;letter-spacing:3px;color:#fff">EVOX <span style="display:inline-block;width:22px;height:3px;background:#c7ef08;vertical-align:middle"></span></div>
  <div style="font-size:11px;font-weight:900;letter-spacing:.5px;margin-top:3px">RUNNING CLUB.</div>
</td></tr>
<tr><td style="font-size:30px;line-height:1.1;font-weight:900;text-transform:uppercase;padding-bottom:16px">${titulo}</td></tr>
<tr><td style="font-size:16px;line-height:1.55;color:#e6e6e2">${corpo}</td></tr>
<tr><td style="padding-top:30px;border-top:1px solid #2a2a2a;font-size:12px;line-height:1.6;color:#8d8d88">
  Victor Rocha · Treinador de corrida e triathlon · CREF 034359-G/PR<br>
  EVOX Running Club · V2 Musculação e Fitness Ltda · CNPJ 61.016.172/0001-48<br>
  Você recebe este e-mail porque se cadastrou na planilha "Do zero aos 5 km". <a href="${sair}" style="color:#8d8d88">Não quero mais receber</a>.
</td></tr></table></td></tr></table></body></html>`;
}
const botao = (txt: string, url = SITE) =>
  `<p style="margin:26px 0"><a href="${url}" style="background:#c7ef08;color:#000;text-decoration:none;font-weight:700;padding:14px 24px;border-radius:99px;display:inline-block">${txt}</a></p>`;
function listaTreinos(ts: typeof TREINOS) {
  if (!ts.length) return "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0">${ts.map((t) =>
    `<tr><td style="background:#1a1a1a;border:1px solid #2a2a2a;border-radius:12px;padding:14px 16px">
      <div style="font-size:12px;color:#c7ef08;letter-spacing:1px;text-transform:uppercase">Semana ${t.s} · ${esc(t.d)}</div>
      <div style="font-weight:700;margin:4px 0">${esc(t.n)}</div>
      <div style="font-size:14px;color:#cfcfca">${esc(t.p)}</div></td></tr><tr><td style="height:8px"></td></tr>`).join("")}</table>`;
}

type Item = { atleta_id: string; nome: string; email: string; descadastro: string; tipo: string; ref: string; feitos: number; km: number; lista: string[]; pontos: number; fim_em?: string | null };

function montar(i: Item) {
  const nome = esc(primeiro(i.nome));
  const sair = `${FN_URL}?sair=${i.descadastro}`;
  const prox = proximos(i.lista);
  const pts = Number(i.pontos) || 0, desc = desconto(pts);
  const status = `<p>Até agora: <b>${i.feitos} de 24 treinos</b>, <b>${kmBR(i.km)} km</b> e <b>${pts} pontos</b>${desc ? ` (${desc}% de desconto na assessoria)` : ""}.</p>`;
  switch (i.tipo) {
    case "boas_vindas":
      return { assunto: "Bem-vindo à planilha Do zero aos 5 km", html: layout("Bem-vindo, " + nome + ".",
        `<p>Sua planilha está liberada: 8 semanas, 3 treinos por semana, para você correr seus primeiros 5 km sem caminhar.</p>
         <p>Comece pelo primeiro treino quando puder. Ao terminar, marque como concluído no site: cada treino vale 10 pontos, e cada post do seu treino marcando <b>@rocha.victor</b> vale 20. Os pontos viram desconto no primeiro mês da assessoria EVOX Running Club.</p>
         ${listaTreinos(prox.slice(0, 1))}
         <p>Para entrar de novo, é só digitar seu WhatsApp no site.</p>${botao("Abrir minha planilha")}
         <p>Qualquer dúvida, responda este e-mail.<br>Victor</p>`, sair) };
    case "domingo":
      return { assunto: prox.length ? `Sua semana de treinos: semana ${prox[0].s}` : "Sua semana de treinos", html: layout("Bora para mais uma semana, " + nome + ".",
        `<p>Estes são os seus próximos treinos:</p>${listaTreinos(prox)}${status}${botao("Ver a planilha")}
         <p>Separe agora na agenda os dias e horários. Treino marcado é treino feito.<br>Victor</p>`, sair) };
    case "retomada5":
      return { assunto: "Seu próximo treino está te esperando", html: layout("Bora retomar, " + nome + "?",
        `<p>Faz alguns dias que você não marca um treino. Acontece: semana corrida, cansaço, chuva. O importante é voltar.</p>
         <p>Seu próximo treino é este:</p>${listaTreinos(prox.slice(0, 1))}${status}${botao("Voltar para a planilha")}
         <p>Se precisar, repita o último treino que você fez antes de seguir. Victor</p>`, sair) };
    case "retomada14":
      return { assunto: "Ainda dá tempo de chegar aos 5 km", html: layout("Ainda dá tempo, " + nome + ".",
        `<p>Faz duas semanas que você não marca um treino. Para voltar sem se machucar, recomece pela semana anterior à que você parou.</p>
         ${status}${botao("Retomar minha planilha")}
         <p>Se algo atrapalhou, como dor, rotina ou dúvida, responda este e-mail e me conta. Victor</p>`, sair) };
    case "conclusao":
      return { assunto: "Você completou a planilha Do zero aos 5 km!", html: layout("Você chegou, " + nome + ".",
        `<p>24 treinos, ${kmBR(i.km)} km e os seus primeiros 5 km sem caminhar. Parabéns pela consistência!</p>
         <p>Você somou <b>${pts} pontos</b>${desc ? `, o que vale <b>${desc}% de desconto</b> no primeiro mês da assessoria EVOX Running Club${i.fim_em ? `, válido até <b>${prazoBR(i.fim_em)}</b>` : ""}` : ""}.</p>
         <p>O próximo passo é treinar com acompanhamento: planilha individual, ajustes semanais e o grupo do EVOX Running Club.</p>
         ${botao("Quero a assessoria", "https://wa.me/5541998324348?text=" + encodeURIComponent("Oi, Victor! Completei a planilha Do zero aos 5 km e quero saber da assessoria."))}
         <p>Me marca no Instagram com o seu card de conclusão! Victor</p>`, sair) };
  }
  return null;
}

async function enviar(para: string, assunto: string, html: string, sair: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [para], reply_to: REPLY, subject: assunto, html,
      headers: { "List-Unsubscribe": `<${sair}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
}

const pagina = (t: string) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#000;color:#fff;font-family:Arial,sans-serif;padding:40px 20px;text-align:center"><p style="font-size:18px">${t}</p><p><a href="${SITE}" style="color:#c7ef08">Voltar para a planilha</a></p></body>`, { headers: { "Content-Type": "text/html; charset=utf-8" } });

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const sair = url.searchParams.get("sair");
  if (sair) {
    try { await rpc("c5k_descadastrar", { p_codigo: sair }); } catch (_) { /* mesmo resultado */ }
    return pagina("Pronto. Você não vai mais receber e-mails da planilha.");
  }
  const chave = req.headers.get("x-cron-key") ?? "";
  if (!RESEND) return Response.json({ ok: false, motivo: "RESEND_API_KEY ainda não configurada" });
  let corpo: Record<string, unknown> = {};
  try { corpo = await req.json(); } catch (_) {}

  // modo teste: manda os 5 modelos para um endereço
  if (corpo.teste && typeof corpo.para === "string") {
    await rpc("c5k_emails_fila", { p_chave: chave }); // valida a chave
    const exemplo: Item = { atleta_id: "", nome: "Victor Teste", email: corpo.para, descadastro: "00000000-0000-0000-0000-000000000000", tipo: "", ref: "", feitos: 7, km: 21.4, lista: ["s1-ter","s1-qui","s1-sab","s2-ter","s2-qui","s2-sab","s3-ter"], pontos: 110 };
    const tipos = ["boas_vindas", "domingo", "retomada5", "retomada14", "conclusao"];
    const res: string[] = [];
    for (const tipo of tipos) {
      const m = montar({ ...exemplo, tipo, ...(tipo === "conclusao" ? { feitos: 24, km: 92.3, pontos: 300, lista: TREINOS.map((t) => t.id), fim_em: new Date().toISOString() } : {}) })!;
      try { await enviar(corpo.para, "[Teste] " + m.assunto, m.html, FN_URL); res.push(tipo + ": ok"); } catch (e) { res.push(tipo + ": " + (e as Error).message); }
    }
    return Response.json({ ok: true, res });
  }

  const fila: Item[] = await rpc("c5k_emails_fila", { p_chave: chave });
  const out: string[] = [];
  for (const i of fila) {
    const m = montar(i);
    if (!m) continue;
    try {
      await enviar(i.email, m.assunto, m.html, `${FN_URL}?sair=${i.descadastro}`);
      await rpc("c5k_email_registrar", { p_chave: chave, p_atleta: i.atleta_id, p_tipo: i.tipo, p_ref: i.ref, p_status: "enviado", p_erro: null });
      out.push(`${i.tipo}: ok`);
    } catch (e) {
      out.push(`${i.tipo}: ${(e as Error).message}`);
    }
    await new Promise((r) => setTimeout(r, 600)); // respeita o limite do Resend
  }
  return Response.json({ ok: true, enviados: out.length, out });
});
