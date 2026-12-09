/* =========================================================
   CONFIGURAÇÕES — edite aqui à vontade 💕
   ========================================================= */
const CONFIG = {
  meuNome: "Gabriel",
  // Data em que começamos a namorar: 10/11/2026 (mês começa em 0 → 10 = novembro)
  inicio: new Date(2026, 10, 10, 0, 0, 0),
  // O site só libera o conteúdo a partir deste momento: 10/12/2026 00:00
  liberaEm: new Date(2026, 11, 10, 0, 0, 0),


  // Fotos: coloque os arquivos na pasta "fotos" e liste aqui.
  // Ex.: { src: "fotos/primeiro-encontro.jpg", legenda: "Nosso primeiro encontro" }
  fotos: [],
};

/* =========================================================
   Cálculos de tempo
   ========================================================= */
const DAY = 86400000;

// Só no computador (localhost): ?data=2026-12-10T00:00:05 simula outra data, para prévia.
const IS_LOCAL = ["localhost", "127.0.0.1"].includes(location.hostname);
const simulada = IS_LOCAL && new URLSearchParams(location.search).get("data");
const OFFSET = simulada ? new Date(simulada) - Date.now() : 0;
const agora = () => new Date(Date.now() + OFFSET);

function addMonths(date, n) {
  const d = new Date(date);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, lastDay));
  return d;
}

function elapsed(start, now) {
  let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  let anchor = addMonths(start, months);
  if (anchor > now) {
    months--;
    anchor = addMonths(start, months);
  }
  let rest = Math.max(0, now - anchor);
  const days = Math.floor(rest / DAY); rest -= days * DAY;
  const hours = Math.floor(rest / 3600000); rest -= hours * 3600000;
  const minutes = Math.floor(rest / 60000); rest -= minutes * 60000;
  const seconds = Math.floor(rest / 1000);
  return { months: Math.max(0, months), days, hours, minutes, seconds, anchor };
}

const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (d) =>
  d.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
const $ = (id) => document.getElementById(id);

/* =========================================================
   Atualização do contador
   ========================================================= */
let celebrated = false;

function tick() {
  if (checkLock()) return;
  const now = agora();
  const start = CONFIG.inicio;

  if (now < start) {
    $("big-months").textContent = "0";
    $("big-months-label").textContent = "em breve…";
    return;
  }

  const e = elapsed(start, now);
  const totalDays = Math.floor((now - start) / DAY);

  $("big-months").textContent = e.months;
  $("big-months-label").textContent = e.months === 1 ? "mês juntos" : "meses juntos";
  $("c-months").textContent = e.months;
  $("c-days").textContent = e.days;
  $("c-hours").textContent = pad(e.hours);
  $("c-minutes").textContent = pad(e.minutes);
  $("c-seconds").textContent = pad(e.seconds);
  $("total-days").innerHTML =
    `<strong>${totalDays.toLocaleString("pt-BR")}</strong> dias juntos`;

  // Próximo mêsversário
  const next = addMonths(start, e.months + 1);
  const left = next - now;
  const nd = Math.floor(left / DAY);
  const nh = Math.floor((left % DAY) / 3600000);
  const nm = Math.floor((left % 3600000) / 60000);
  const ns = Math.floor((left % 60000) / 1000);
  $("n-days").textContent = nd;
  $("n-hours").textContent = pad(nh);
  $("n-minutes").textContent = pad(nm);
  $("n-seconds").textContent = pad(ns);
  const nextN = e.months + 1;
  $("next-date").textContent =
    `${nextN} ${nextN === 1 ? "mês" : "meses"} em ${fmtDate(next)}`;

  const pct = ((now - e.anchor) / (next - e.anchor)) * 100;
  $("progress-bar").style.width = `${pct.toFixed(2)}%`;
  $("progress-text").textContent = `${pct.toFixed(1)}%`;

  // Dia de mêsversário 🎉
  const isMesversario = e.months > 0 && now.getDate() === e.anchor.getDate()
    && now.getMonth() === e.anchor.getMonth();
  const cel = $("celebrate");
  if (isMesversario) {
    cel.hidden = false;
    cel.textContent = `🎉 ${e.months} ${e.months === 1 ? "mês" : "meses"} 🎉`;
    if (!celebrated) { celebrated = true; launchConfetti(); }
  } else {
    cel.hidden = true;
  }
}

/* =========================================================
   Marcos
   ========================================================= */
function buildTimeline() {
  const marcos = [
    [0, "10/11/2026"],
    [1, "1 mês"],
    [3, "3 meses"],
    [6, "6 meses"],
    [12, "1 ano"],
    [18, "1 ano e meio"],
    [24, "2 anos"],
    [36, "3 anos"],
    [60, "5 anos"],
  ];
  const now = agora();
  let nextMarked = false;
  const ol = $("timeline");
  ol.innerHTML = "";
  for (const [m, title] of marcos) {
    const date = addMonths(CONFIG.inicio, m);
    const done = now >= date;
    let cls = done ? "done" : "locked";
    if (!done && !nextMarked) { cls = "next"; nextMarked = true; }
    const icon = done ? "♥" : cls === "next" ? "⏳" : "🔒";
    const li = document.createElement("li");
    li.className = cls;
    li.innerHTML = `
      <span class="dot">${icon}</span>
      <div class="card glass">
        <h3>${title}</h3>
        <p>${fmtDate(date)}</p>
      </div>`;
    ol.appendChild(li);
  }
}

/* =========================================================
   Galeria
   ========================================================= */
function buildGallery() {
  if (!CONFIG.fotos.length) return;
  $("galeria-section").hidden = false;
  const g = $("gallery");
  for (const f of CONFIG.fotos) {
    const fig = document.createElement("figure");
    fig.className = "polaroid";
    fig.innerHTML = `<img src="${f.src}" alt="${f.legenda || ""}" loading="lazy" /><figcaption>${f.legenda || ""}</figcaption>`;
    g.appendChild(fig);
  }
}

/* =========================================================
   Carta
   ========================================================= */
function setupLetter() {
  const env = $("envelope");
  env.addEventListener("click", () => {
    env.hidden = true;
    $("letter").hidden = false;
    launchConfetti(80);
  });
}

/* =========================================================
   Efeitos: corações flutuantes, confete e scroll reveal
   ========================================================= */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function spawnHeart() {
  const h = document.createElement("span");
  h.className = "float-heart";
  h.textContent = ["❤", "💕", "♥", "💗"][Math.floor(Math.random() * 4)];
  h.style.left = Math.random() * 100 + "vw";
  h.style.fontSize = 10 + Math.random() * 22 + "px";
  h.style.setProperty("--drift", (Math.random() * 120 - 60) + "px");
  const dur = 9 + Math.random() * 10;
  h.style.animationDuration = dur + "s";
  $("hearts").appendChild(h);
  setTimeout(() => h.remove(), dur * 1000);
}

function launchConfetti(count = 180) {
  if (reduceMotion) return;
  const canvas = $("confetti");
  const ctx = canvas.getContext("2d");
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  const colors = ["#ff8fab", "#ffc2d1", "#ffd6a5", "#ffffff", "#f72585"];
  const parts = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.5,
    r: 4 + Math.random() * 6,
    c: colors[Math.floor(Math.random() * colors.length)],
    vy: 2 + Math.random() * 3,
    vx: Math.random() * 2 - 1,
    rot: Math.random() * Math.PI,
    vr: Math.random() * 0.2 - 0.1,
    heart: Math.random() < 0.3,
  }));
  let frames = 0;
  (function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      if (p.heart) {
        ctx.font = `${p.r * 3}px serif`;
        ctx.fillText("♥", 0, 0);
      } else {
        ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6);
      }
      ctx.restore();
    }
    if (++frames < 360) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  })();
}

function setupReveal() {
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
    }
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
}

/* =========================================================
   Bloqueio até a data de liberação
   ========================================================= */
let wasLocked = false;

function checkLock() {
  const left = CONFIG.liberaEm - agora();
  if (left > 0) {
    wasLocked = true;
    document.body.classList.add("locked");
    $("l-days").textContent = Math.floor(left / DAY);
    $("l-hours").textContent = pad(Math.floor((left % DAY) / 3600000));
    $("l-minutes").textContent = pad(Math.floor((left % 3600000) / 60000));
    $("l-seconds").textContent = pad(Math.floor((left % 60000) / 1000));
    return true;
  }
  if (document.body.classList.contains("locked")) {
    document.body.classList.remove("locked");
    buildTimeline();
    if (wasLocked) launchConfetti();
  }
  return false;
}

/* =========================================================
   Início
   ========================================================= */
$("nome-eu").textContent = CONFIG.meuNome;
buildTimeline();
buildGallery();
setupLetter();
setupReveal();
tick();
setInterval(tick, 1000);

if (!reduceMotion) {
  for (let i = 0; i < 6; i++) setTimeout(spawnHeart, i * 400);
  setInterval(spawnHeart, 900);
}
