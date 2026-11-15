// Laboratorio: tres experimentos con los datos (trampas de ventana, imágenes NASA GIBS, sonificación).
// Para editar textos: objeto S (es/en). game.js solo llama a initLab() y openLab().
import { getLang, onLang, locale } from "./i18n.js";
import { glyph } from "./icons.js";
import { buildCase, SUPPORTED } from "./zona.js";

const S = {
  es: {
    title: "Laboratorio", tabs: ["Haz que los datos mientan", "Mira desde el espacio", "Escucha 45 años", "Tu zona"], close: "Cerrar",
    z_intro: "Juega con los datos de tu propia zona. Descargas series de NASA Giovanni, las sueltas aquí y el juego se adapta: mismas pruebas estadísticas, otro lugar.",
    z_steps: ["Abre NASA Giovanni, dibuja un rectángulo sobre tu zona y elige un periodo de 10 años o más.", "Elige una o más variables y el tipo de gráfico «Time Series, Area-Averaged» (promedio de área). Descarga cada una como CSV.", "Suelta los CSV aquí abajo. Todo se calcula en tu navegador: no se sube nada."],
    z_vars: "Variables compatibles: temperatura del aire a 2 m (MERRA-2 M2TMNXSLV, T2M), precipitación mensual GPM IMERG (GPM_3IMERGM) y escorrentía de GLDAS Noah 2.1 (Qsb_acc y Qs_acc). La nieve del Santa (AppEEARS) no está disponible para otras zonas.",
    z_open: "Abrir NASA Giovanni", z_demo: "Probar con un ejemplo: cuenca del Rímac (Lima)", z_demo_name: "Cuenca del río Rímac (Lima)", z_drop: "Suelta aquí tus CSV de Giovanni o toca para elegirlos", z_name: "Nombre de tu zona", z_name_ph: "Ej.: Cuenca del río Mantaro",
    z_found: "Variables encontradas", z_skip: "No se pudieron usar", z_play: "Jugar con mis datos", z_none: "Aún no hay variables válidas.", z_active: (p) => `Estás jugando con los datos de: ${p.n}.`,
    z_back: "Volver a la cuenca del Santa", z_period: (p) => `${p.a}–${p.b}`, z_note: "El relieve 3D sigue siendo el valle andino, pero la nieve, el color del suelo y el caudal del río se ajustan al clima medio de tu zona. Las estaciones de El Niño y de nieve, y los personajes locales, son específicos del Santa y se omiten.",
    // trampas
    t_intro: "Elige desde qué año hasta qué año miras la serie. Con la ventana justa, los mismos datos pueden decir lo contrario. Así se engaña con gráficos: aprende a notarlo.",
    t_var: "Variable", t_from: "Desde", t_to: "Hasta", t_window: (p) => `Ventana: ${p.a}–${p.b} (${p.n} años de ${p.N})`,
    t_you: "Con tu ventana", t_study: "Veredicto del estudio", t_slope: (p) => `${p.s} por década`, t_p: (p) => `p = ${p.p}`,
    up: "SUBE", down: "BAJA", flat: "SIN CAMBIO CLARO",
    t_mission: (p) => `Misión: haz que ${p.name} parezca <b>distinta</b> a lo que dice el estudio (${p.v}). Mínimo 8 años.`,
    t_find: "Encuéntrala por mí", t_reset: "Serie completa", t_none: "No encontré una ventana de 8 años o más que engañe con esta variable.",
    t_won: (p) => `<b>Trampa lograda.</b> Entre ${p.a} y ${p.b} los datos de ${p.name} dicen «${p.v}», pero con la serie completa el estudio dice «${p.s}». Moraleja: desconfía de quien elige dónde empieza y dónde termina la gráfica, y pregunta qué pasa con todos los años.`,
    t_short: "Ventana corta: con pocos años, un par de años extremos (como El Niño) mandan más que la tendencia.",
    t_note: "Aquí se usan promedios anuales y la prueba de Mann-Kendall sin corrección. El estudio usa datos mensuales con la corrección de Hamed-Rao, que detecta mejor las tendencias en series cortas.",
    // espacio
    e_intro: "La NASA fotografía la Cordillera Blanca casi todos los días. Compara dos fechas con el deslizador.",
    e_intro_z: "La NASA fotografía tu zona casi todos los días. Compara dos fechas con el deslizador (prueba fechas de la época seca, con menos nubes).",
    e_layer: "Imagen", e_true: "Color real", e_snow: "Cobertura de nieve", e_date_a: "Antes", e_date_b: "Después", e_clear: "Fechas despejadas",
    e_fail: "No se pudo cargar la imagen. Revisa tu conexión a internet o prueba otra fecha.", e_loading: "Cargando…",
    e_caption: "Una sola foto es un día: las nubes, la nieve recién caída o un día sin datos (imagen negra) pueden engañar. Por eso el estudio no se basa en fotos sueltas sino en 25 años de datos.",
    e_credit: "Imágenes: NASA GIBS / Worldview (EOSDIS), satélite Terra MODIS. El proyecto usa datos abiertos de la NASA; la NASA no respalda este proyecto.",
    e_slider: "Deslizador antes y después",
    // sonido
    s_intro: "Convierte los datos en sonido. Cada año suena durante un instante. Cierra los ojos y escucha cómo cambia.",
    s_play: "Reproducir", s_stop: "Detener", s_choose: "¿Qué quieres escuchar?", s_both: "Temperatura + agua subterránea",
    s_pitch: "Cada año es una nota: cuanto más agudo, más cálido.", s_water: "Cada año es un chorro de agua: cuanto más fuerte y brillante, más agua.",
    s_both_h: "Una nota por año para la temperatura y un chorro de agua para el agua subterránea (2000–2025). Mientras la nota sube, el agua se apaga.",
    s_now: (p) => `${p.y}: ${p.t}`, s_ready: "Listo para reproducir",
  },
  en: {
    title: "Lab", tabs: ["Make the data lie", "See it from space", "Hear 45 years", "Your area"], close: "Close",
    z_intro: "Play with the data of your own area. Download series from NASA Giovanni, drop them here and the game adapts: same statistical tests, different place.",
    z_steps: ["Open NASA Giovanni, draw a rectangle over your area and choose a period of 10 years or more.", "Pick one or more variables and the plot type “Time Series, Area-Averaged”. Download each one as CSV.", "Drop the CSV files below. Everything is computed in your browser: nothing is uploaded."],
    z_vars: "Supported variables: 2 m air temperature (MERRA-2 M2TMNXSLV, T2M), monthly GPM IMERG precipitation (GPM_3IMERGM) and GLDAS Noah 2.1 runoff (Qsb_acc and Qs_acc). The Santa snow data (AppEEARS) is not available for other areas.",
    z_open: "Open NASA Giovanni", z_demo: "Try an example: Rímac basin (Lima)", z_demo_name: "Rímac river basin (Lima)", z_drop: "Drop your Giovanni CSV files here or tap to choose them", z_name: "Name of your area", z_name_ph: "E.g.: Mantaro river basin",
    z_found: "Variables found", z_skip: "Could not be used", z_play: "Play with my data", z_none: "No valid variables yet.", z_active: (p) => `You are playing with the data of: ${p.n}.`,
    z_back: "Back to the Santa basin", z_period: (p) => `${p.a}–${p.b}`, z_note: "The 3D relief is still the Andean valley, but the snow, ground colour and river flow adjust to your area's mean climate. The El Niño and snow stations and the local characters are specific to the Santa and are left out.",
    t_intro: "Choose from which year to which year you look at the series. With the right window, the same data can say the opposite. This is how charts mislead: learn to spot it.",
    t_var: "Variable", t_from: "From", t_to: "To", t_window: (p) => `Window: ${p.a}–${p.b} (${p.n} of ${p.N} years)`,
    t_you: "With your window", t_study: "Study verdict", t_slope: (p) => `${p.s} per decade`, t_p: (p) => `p = ${p.p}`,
    up: "RISES", down: "FALLS", flat: "NO CLEAR CHANGE",
    t_mission: (p) => `Mission: make ${p.name} look <b>different</b> from what the study says (${p.v}). At least 8 years.`,
    t_find: "Find it for me", t_reset: "Full series", t_none: "I could not find a window of 8 years or more that misleads with this variable.",
    t_won: (p) => `<b>Trap set.</b> Between ${p.a} and ${p.b} the ${p.name} data say “${p.v}”, but with the full series the study says “${p.s}”. Moral: distrust anyone who picks where the chart starts and ends, and ask what happens with all the years.`,
    t_short: "Short window: with few years, a couple of extreme years (like El Niño) outweigh the trend.",
    t_note: "This uses annual averages and the plain Mann-Kendall test. The study uses monthly data with the Hamed-Rao correction, which detects trends in short series better.",
    e_intro: "NASA images the Cordillera Blanca almost every day. Compare two dates with the slider.",
    e_intro_z: "NASA images your area almost every day. Compare two dates with the slider (try dry-season dates, with fewer clouds).",
    e_layer: "Image", e_true: "True color", e_snow: "Snow cover", e_date_a: "Before", e_date_b: "After", e_clear: "Clear dates",
    e_fail: "The image could not be loaded. Check your internet connection or try another date.", e_loading: "Loading…",
    e_caption: "A single photo is one day: clouds, fresh snowfall or a day without data (black image) can mislead. That is why the study relies on 25 years of data, not on single photos.",
    e_credit: "Imagery: NASA GIBS / Worldview (EOSDIS), Terra MODIS satellite. The project uses NASA open data; NASA does not endorse this project.",
    e_slider: "Before and after slider",
    s_intro: "Turn the data into sound. Each year plays for an instant. Close your eyes and listen to how it changes.",
    s_play: "Play", s_stop: "Stop", s_choose: "What do you want to hear?", s_both: "Temperature + groundwater",
    s_pitch: "Each year is a note: the higher the pitch, the warmer.", s_water: "Each year is a stream of water: the louder and brighter, the more water.",
    s_both_h: "One note per year for temperature and a stream of water for groundwater (2000–2025). As the note rises, the water fades.",
    s_now: (p) => `${p.y}: ${p.t}`, s_ready: "Ready to play",
  },
};
const L = (k, p) => { const v = S[getLang()][k]; return typeof v === "function" ? v(p || {}) : v; };

// ---------- estadística ----------
const erfc = (x) => { const z = Math.abs(x), t = 1 / (1 + 0.5 * z), r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? r : 2 - r; };
function mannKendall(x) {
  const n = x.length; let S0 = 0;
  for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) S0 += Math.sign(x[j] - x[i]);
  const ties = {}; x.forEach((v) => { ties[v] = (ties[v] || 0) + 1; });
  const v = (n * (n - 1) * (2 * n + 5) - Object.values(ties).reduce((s, c) => s + c * (c - 1) * (2 * c + 5), 0)) / 18;
  const z = v > 0 ? (S0 - Math.sign(S0)) / Math.sqrt(v) : 0;
  return { S: S0, p: erfc(Math.abs(z) / Math.SQRT2) };
}
const median = (a) => { const s = [...a].sort((p, q) => p - q), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
function senFit(ys, xs) {
  const sl = []; for (let i = 0; i < ys.length - 1; i++) for (let j = i + 1; j < ys.length; j++) sl.push((xs[j] - xs[i]) / (ys[j] - ys[i]));
  const m = median(sl), b = median(xs.map((x, i) => x - m * ys[i])); return { m, b };
}
function verdictOf(rows) {            // rows: [[año, valor], ...]
  const ys = rows.map((r) => r[0]), xs = rows.map((r) => r[1]), mk = mannKendall(xs), fit = senFit(ys, xs);
  return { v: mk.p < 0.05 ? (mk.S > 0 ? "up" : "down") : "flat", p: mk.p, ...fit };
}
const COL = { up: "#ffb38a", down: "#8fd8ff", flat: "#d6deeb" };

// ---------- estado y panel ----------
let ctx = null, VARS = [], tab = 0, TS = null, ES = null, sound = null;
const $ = (id) => document.getElementById(id);
const fmt = (x, d = 0) => x.toLocaleString(locale(), { minimumFractionDigits: d, maximumFractionDigits: d });
const nameOf = (v) => (getLang() === "en" && ctx.vt ? ctx.vt(v, "name") : v.name);

export function initLab(c) {
  ctx = c; VARS = (window.CASE && window.CASE.vars) || [];
  onLang(() => { if (!$("lab").classList.contains("hidden")) { stopSound(); render(); } });
  $("veil").addEventListener("click", () => { if (!$("lab").classList.contains("hidden")) closeLab(); });
}
export function openLab(t0 = 0) {
  tab = t0; render(); $("lab").classList.remove("hidden"); ctx.modalOn();
}
export function closeLab() { stopSound(); $("lab").classList.add("hidden"); ctx.modalOff(); }
export const labLabel = (k) => L(k);

function render() {
  const el = $("lab");
  el.innerHTML = `<button class="close" id="labClose" aria-label="${L("close")}">${glyph("close", 18)}</button>
    <h2 class="display" style="margin:0 0 12px">${L("title")}</h2>
    <div class="labtabs" role="tablist">${S[getLang()].tabs.map((n, i) => `<button type="button" role="tab" aria-selected="${i === tab}" class="${i === tab ? "on" : ""}" data-i="${i}">${n}</button>`).join("")}</div>
    <div id="labBody"></div>`;
  $("labClose").onclick = closeLab;
  el.querySelectorAll(".labtabs button").forEach((b) => b.addEventListener("click", () => { stopSound(); tab = +b.dataset.i; render(); }));
  [renderTraps, renderSpace, renderSound, renderZone][tab]($("labBody"));
}

// ================= 1. trampas =================
function renderTraps(body) {
  if (!VARS.length) return;
  if (!TS) TS = { id: VARS.find((v) => v.id === "rain") ? "rain" : VARS[0].id, win: {} };
  const v = VARS.find((q) => q.id === TS.id), A = v.annual, N = A.length;
  const w = TS.win[v.id] || (TS.win[v.id] = [A[0][0], A[N - 1][0]]);
  const rows = () => A.filter((r) => r[0] >= w[0] && r[0] <= w[1]);
  body.innerHTML = `<p class="lp">${L("t_intro")}</p>
    <div class="chips">${VARS.map((q) => `<button type="button" class="chip ${q.id === v.id ? "on" : ""}" data-v="${q.id}">${nameOf(q)}</button>`).join("")}</div>
    <div class="lp" id="mission"></div>
    <div id="chart"></div>
    <div class="rng"><label>${L("t_from")} <b id="wa"></b><input type="range" id="ra" min="${A[0][0]}" max="${A[N - 1][0]}" step="1" aria-label="${L("t_from")}"></label>
      <label>${L("t_to")} <b id="wb"></b><input type="range" id="rb" min="${A[0][0]}" max="${A[N - 1][0]}" step="1" aria-label="${L("t_to")}"></label></div>
    <div class="vs" id="vs"></div><div class="lp" id="won"></div>
    <div class="labact"><button class="btn ghost sm" id="tFind">${L("t_find")}</button><button class="btn ghost sm" id="tReset">${L("t_reset")}</button></div>
    <p class="lp small">${L("t_note")}</p>`;
  const full = v.direction, annualFull = verdictOf(A).v, refs = new Set([full, annualFull]);
  $("mission").innerHTML = L("t_mission", { name: nameOf(v).toLowerCase(), v: L(full) });
  const upd = (found) => {
    $("ra").value = w[0]; $("rb").value = w[1];
    const r = rows(), n = r.length, ok = n >= 3, vd = ok ? verdictOf(r) : { v: "flat", p: 1, m: 0, b: r[0] ? r[0][1] : 0 };
    $("wa").textContent = w[0]; $("wb").textContent = w[1];
    // gráfico
    const W = 560, H = 190, pl = 10, pr = 10, tp = 14, bt = 26, ys = A.map((q) => q[1]), mn = Math.min(...ys), mx = Math.max(...ys), pad = (mx - mn) * 0.12 || 1;
    const X = (yr) => pl + ((yr - A[0][0]) / (A[N - 1][0] - A[0][0])) * (W - pl - pr), Y = (val) => H - bt - ((val - (mn - pad)) / (mx - mn + 2 * pad)) * (H - bt - tp);
    const pts = A.map((q) => `<circle cx="${X(q[0]).toFixed(1)}" cy="${Y(q[1]).toFixed(1)}" r="${q[0] >= w[0] && q[0] <= w[1] ? 4.2 : 3}" fill="${q[0] >= w[0] && q[0] <= w[1] ? "#fff" : "rgba(255,255,255,.3)"}"/>`).join("");
    const line = r.length > 1 ? `<polyline fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2" points="${r.map((q) => `${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join(" ")}"/>` : "";
    const trend = ok ? `<line x1="${X(w[0]).toFixed(1)}" y1="${Y(vd.m * w[0] + vd.b).toFixed(1)}" x2="${X(w[1]).toFixed(1)}" y2="${Y(vd.m * w[1] + vd.b).toFixed(1)}" stroke="${COL[vd.v]}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/><line x1="${X(w[0]).toFixed(1)}" y1="${Y(vd.m * w[0] + vd.b).toFixed(1)}" x2="${X(w[1]).toFixed(1)}" y2="${Y(vd.m * w[1] + vd.b).toFixed(1)}" stroke="${COL[vd.v]}" stroke-width="3" stroke-dasharray="9 6"/>` : "";
    const lab = [A[0][0], A[N - 1][0]].map((yr, k) => `<text x="${X(yr)}" y="${H - 8}" text-anchor="${k ? "end" : "start"}" font-size="12" fill="rgba(255,255,255,.55)" font-family="Inter">${yr}</text>`).join("");
    $("chart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="lchart" role="img" aria-label="${L("t_window", { a: w[0], b: w[1], n, N })}"><rect x="${X(w[0]) - 6}" y="${tp - 6}" width="${X(w[1]) - X(w[0]) + 12}" height="${H - bt - tp + 12}" rx="10" fill="rgba(125,211,252,.12)"/>${line}${trend}${pts}${lab}</svg>`;
    const sl = vd.m * 10, unit = ctx.unitT ? ctx.unitT(v.unit) : v.unit;
    $("vs").innerHTML = `<div class="vbox"><div class="k">${L("t_you")}</div><div class="big" style="color:${COL[vd.v]}">${L(vd.v)}</div>
        <div class="s">${ok ? `${L("t_slope", { s: (sl > 0 ? "+" : sl < 0 ? "−" : "") + fmt(Math.abs(sl), Math.abs(sl) < 10 ? 2 : 0) + " " + unit })} · ${L("t_p", { p: vd.p < 0.001 ? "< 0.001" : fmt(vd.p, 3) })}` : ""}</div></div>
      <div class="vbox"><div class="k">${L("t_study")}</div><div class="big" style="color:${COL[full]}">${L(full)}</div><div class="s">${L("t_window", { a: A[0][0], b: A[N - 1][0], n: N, N })}</div></div>`;
    const trap = ok && n >= 8 && !refs.has(vd.v);
    $("won").innerHTML = trap ? `<div class="won">${L("t_won", { a: w[0], b: w[1], name: nameOf(v).toLowerCase(), v: L(vd.v).toLowerCase(), s: L(full).toLowerCase() })}</div>` : n < N * 0.6 ? `<div class="warn">${L("t_short")}</div>` : "";
    if (trap && found !== "quiet" && ctx.win) ctx.win();
  };
  const lo = A[0][0], hi = A[N - 1][0], MIN = Math.min(7, hi - lo);
  // Ventana de al menos 8 años: si un extremo choca con el otro, lo empuja; solo se detiene en el borde del registro.
  const clampW = (a, b, which) => {
    a = Math.max(lo, Math.min(hi, a)); b = Math.max(lo, Math.min(hi, b));
    if (b - a < MIN) { if (which === "a") { b = Math.min(hi, a + MIN); a = b - MIN; } else { a = Math.max(lo, b - MIN); b = a + MIN; } }
    w[0] = a; w[1] = b;
  };
  $("ra").addEventListener("input", (e) => { clampW(+e.target.value, w[1], "a"); upd("quiet"); });
  $("rb").addEventListener("input", (e) => { clampW(w[0], +e.target.value, "b"); upd("quiet"); });
  body.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => { TS.id = b.dataset.v; renderTraps(body); }));
  $("tReset").onclick = () => { w[0] = A[0][0]; w[1] = A[N - 1][0]; upd("quiet"); };
  $("tFind").onclick = () => {
    let best = null;
    for (let len = N; len >= 8; len--) for (let i = 0; i + len <= N; i++) { const vd = verdictOf(A.slice(i, i + len)); if (!refs.has(vd.v) && (!best || len > best.len)) best = { a: A[i][0], b: A[i + len - 1][0], len }; }
    if (!best) { $("won").innerHTML = `<div class="warn">${L("t_none")}</div>`; return; }
    w[0] = best.a; w[1] = best.b; upd();
  };
  upd("quiet");
}

// ================= 2. desde el espacio =================
const SANTA_BOX = { minlon: -77.9, minlat: -9.6, maxlon: -77.2, maxlat: -8.8 };
function viewBox() {                      // zona del usuario (si la hay) o la Cordillera Blanca
  const z = window.ZONE; if (!z || !z.bbox) return SANTA_BOX;
  const p = z.bbox.split(",").map(Number); if (p.length !== 4 || p.some((x) => !Number.isFinite(x))) return SANTA_BOX;
  let [minlon, minlat, maxlon, maxlat] = p; const cx = (minlon + maxlon) / 2, cy = (minlat + maxlat) / 2;
  const hw = Math.min(Math.abs(maxlon - minlon) / 2, 1.5), hh = Math.min(Math.abs(maxlat - minlat) / 2, 1.5);
  return { minlon: cx - hw, maxlon: cx + hw, minlat: cy - hh, maxlat: cy + hh };
}
const GIBS = (layer, date) => { const b = viewBox(), w = 700, h = Math.round(Math.max(300, Math.min(1000, w * (b.maxlat - b.minlat) / (b.maxlon - b.minlon))));
  return `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=${layer}&CRS=EPSG:4326&BBOX=${b.minlat.toFixed(3)},${b.minlon.toFixed(3)},${b.maxlat.toFixed(3)},${b.maxlon.toFixed(3)}&WIDTH=${w}&HEIGHT=${h}&FORMAT=image/jpeg&TIME=${date}`; };
const LAYERS = { true: "MODIS_Terra_CorrectedReflectance_TrueColor", snow: "MODIS_Terra_NDSI_Snow_Cover" };
const CLEAR = [2004, 2008, 2012, 2016, 2017, 2019, 2022, 2024];
function renderSpace(body) {
  if (!ES) ES = { layer: "true", a: "2004-08-15", b: "2024-08-15", pos: 50 };
  body.innerHTML = `<p class="lp">${L(window.ZONE ? "e_intro_z" : "e_intro")}</p>
    <div class="chips"><span class="lbl">${L("e_layer")}</span>
      <button type="button" class="chip ${ES.layer === "true" ? "on" : ""}" data-l="true">${L("e_true")}</button><button type="button" class="chip ${ES.layer === "snow" ? "on" : ""}" data-l="snow">${L("e_snow")}</button></div>
    <div class="dates"><label>${L("e_date_a")} <input type="date" id="dA" min="2000-03-01" max="2025-12-31" value="${ES.a}"></label>
      <label>${L("e_date_b")} <input type="date" id="dB" min="2000-03-01" max="2025-12-31" value="${ES.b}"></label></div>
    ${window.ZONE ? "" : `<div class="chips"><span class="lbl">${L("e_clear")}</span>${CLEAR.map((y) => `<button type="button" class="chip sm" data-y="${y}">${y}</button>`).join("")}</div>`}
    <div class="cmp" id="cmp" style="${(() => { const b = viewBox(), r = ((b.maxlon - b.minlon) / (b.maxlat - b.minlat)).toFixed(3); return `aspect-ratio:${r};width:min(100%,calc(52vh*${r}))`; })()}"><img id="imB" alt="" crossorigin="anonymous"><img id="imA" alt=""><span class="tagA" id="tgA"></span><span class="tagB" id="tgB"></span><div class="cmsg" id="cmsg">${L("e_loading")}</div></div>
    <input type="range" id="cmpR" min="0" max="100" value="${ES.pos}" aria-label="${L("e_slider")}" style="width:100%">
    <p class="lp small">${L("e_caption")}</p><p class="lp small">${L("e_credit")}</p>`;
  const set = () => {
    const layer = LAYERS[ES.layer], A = $("imA"), B = $("imB"), msg = $("cmsg"); msg.textContent = L("e_loading"); msg.style.display = "grid";
    let ready = 0; const done = () => { if (++ready >= 2) msg.style.display = "none"; };
    const fail = () => { msg.textContent = L("e_fail"); msg.style.display = "grid"; };
    A.onload = done; B.onload = done; A.onerror = fail; B.onerror = fail;
    A.src = GIBS(layer, ES.a); B.src = GIBS(layer, ES.b);
    $("tgA").textContent = ES.a; $("tgB").textContent = ES.b; clip();
  };
  const clip = () => { $("imA").style.clipPath = `inset(0 ${100 - ES.pos}% 0 0)`; $("cmpR").value = ES.pos; };
  $("cmpR").addEventListener("input", (e) => { ES.pos = +e.target.value; clip(); });
  body.querySelectorAll("[data-l]").forEach((b) => b.addEventListener("click", () => { ES.layer = b.dataset.l; renderSpace(body); }));
  $("dA").addEventListener("change", (e) => { if (e.target.value) { ES.a = e.target.value; set(); } });
  $("dB").addEventListener("change", (e) => { if (e.target.value) { ES.b = e.target.value; set(); } });
  body.querySelectorAll("[data-y]").forEach((b) => b.addEventListener("click", () => {
    const y = b.dataset.y, which = ES.last === "a" ? "b" : "a"; ES.last = which; ES[which] = `${y}-08-15`;
    if (+ES.a.slice(0, 4) > +ES.b.slice(0, 4)) [ES.a, ES.b] = [ES.b, ES.a];
    renderSpace(body);
  }));
  set();
}

// ================= 3. sonido =================
let SS = null;
function stopSound() { if (sound) { sound.stop(); sound = null; } const b = $("sPlay"); if (b) b.textContent = L("s_play"); }
function renderSound(body) {
  const tempV = VARS.find((v) => v.id === "temp"), gV = VARS.find((v) => v.id === "ground");
  if (!SS) SS = { id: "temp" };
  const opts = [...VARS.map((v) => ({ id: v.id, label: nameOf(v) })), ...(tempV && gV ? [{ id: "both", label: L("s_both") }] : [])];
  body.innerHTML = `<p class="lp">${L("s_intro")}</p>
    <div class="lbl" style="margin:6px 0">${L("s_choose")}</div>
    <div class="chips">${opts.map((o) => `<button type="button" class="chip ${o.id === SS.id ? "on" : ""}" data-s="${o.id}">${o.label}</button>`).join("")}</div>
    <p class="lp small" id="sHow"></p>
    <div id="sChart"></div>
    <div class="splay"><button class="btn" id="sPlay">${L("s_play")}</button><div class="syear" id="sYear" aria-live="off">${L("s_ready")}</div></div>`;
  const voices = () => (SS.id === "both" ? [tempV, gV] : [VARS.find((v) => v.id === SS.id)]);
  const kind = (v) => (v.id === "temp" ? "pitch" : "water");
  $("sHow").textContent = SS.id === "both" ? L("s_both_h") : kind(voices()[0]) === "pitch" ? L("s_pitch") : L("s_water");
  const range = () => { const vs = voices(); return [Math.max(...vs.map((v) => v.annual[0][0])), Math.min(...vs.map((v) => v.annual[v.annual.length - 1][0]))]; };
  const draw = (cur) => {
    const vs = voices(), [y0, y1] = range(), W = 560, rowH = 70, H = rowH * vs.length + 22;
    $("sChart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="lchart" role="img" aria-label="${nameOf(vs[0])}">` + vs.map((v, k) => {
      const A = v.annual.filter((q) => q[0] >= y0 && q[0] <= y1), mn = Math.min(...A.map((q) => q[1])), mx = Math.max(...A.map((q) => q[1])), bw = (W - 20) / A.length;
      return A.map((q, i) => { const hgt = 8 + ((q[1] - mn) / (mx - mn || 1)) * (rowH - 20), on = q[0] === cur;
        return `<rect x="${10 + i * bw + bw * 0.12}" y="${k * rowH + rowH - hgt}" width="${bw * 0.76}" height="${hgt}" rx="3" fill="${on ? "#fbbf24" : k ? "rgba(125,211,252,.5)" : "rgba(255,179,138,.55)"}"/>`; }).join("");
    }).join("") + `<text x="10" y="${H - 4}" font-size="12" fill="rgba(255,255,255,.55)" font-family="Inter">${y0}</text><text x="${W - 10}" y="${H - 4}" text-anchor="end" font-size="12" fill="rgba(255,255,255,.55)" font-family="Inter">${y1}</text></svg>`;
  };
  draw(null);
  body.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => { stopSound(); SS.id = b.dataset.s; renderSound(body); }));
  $("sPlay").onclick = () => {
    if (sound) { stopSound(); $("sYear").textContent = L("s_ready"); return; }
    const ac = ctx.audio(); if (ac.state === "suspended") ac.resume();
    const out = ctx.out ? ctx.out() : ac.destination;
    const vs = voices(), [y0, y1] = range(), STEP = 0.26, notes = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], f0 = 220;
    const nodes = [], gains = {};
    vs.forEach((v) => { if (kind(v) === "water") {
      const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 0.9; const g = ac.createGain(); g.gain.value = 0;
      src.connect(bp).connect(g).connect(out); src.start(); gains[v.id] = { bp, g }; nodes.push(src);
    } });
    const norm = (v, yr) => { const A = v.annual, mn = Math.min(...A.map((q) => q[1])), mx = Math.max(...A.map((q) => q[1])), q = A.find((r) => r[0] === yr); return (q[1] - mn) / (mx - mn || 1); };
    let yr = y0, timer = null; $("sPlay").textContent = L("s_stop");
    const step = () => {
      const now = ac.currentTime;
      vs.forEach((v) => {
        const k = norm(v, yr);
        if (kind(v) === "pitch") {
          const f = f0 * Math.pow(2, notes[Math.round(k * (notes.length - 1))] / 12), o = ac.createOscillator(), g = ac.createGain();
          o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.12, now + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, now + STEP * 1.6);
          o.connect(g).connect(out); o.start(now); o.stop(now + STEP * 1.7);
        } else { const n = gains[v.id]; n.bp.frequency.setTargetAtTime(350 + 2800 * k, now, 0.05); n.g.gain.setTargetAtTime(0.02 + 0.34 * k, now, 0.05); }
      });
      const q = vs[0].annual.find((r) => r[0] === yr)[1], unit = ctx.unitT ? ctx.unitT(vs[0].unit) : vs[0].unit;
      $("sYear").textContent = L("s_now", { y: yr, t: vs.length > 1 ? "" : `${fmt(q, Math.abs(q) < 30 ? 1 : 0)} ${unit}` }).replace(/:\s*$/, "");
      draw(yr);
      if (yr >= y1) { timer = setTimeout(() => { stopSound(); }, STEP * 1000 + 250); return; }
      yr++; timer = setTimeout(step, STEP * 1000);
    };
    sound = { stop() { clearTimeout(timer); nodes.forEach((s) => { try { Object.values(gains).forEach((n) => n.g.gain.setTargetAtTime(0, ac.currentTime, 0.05)); s.stop(ac.currentTime + 0.3); } catch {} }); } };
    step();
  };
}

// ================= 4. tu zona =================
let ZS = null;
function renderZone(body) {
  if (!ZS) ZS = { res: null, name: "" };
  const active = window.ZONE, verd = { up: "up", down: "down", flat: "flat" };
  body.innerHTML = `<p class="lp">${L("z_intro")}</p>
    ${active ? `<div class="won"><b>${L("z_active", { n: (active.name || "—").replace(/[<>&]/g, "") })}</b> <button class="btn ghost sm" id="zBack" style="margin-left:8px">${L("z_back")}</button></div>` : ""}
    <ol class="zsteps">${S[getLang()].z_steps.map((x) => `<li>${x}</li>`).join("")}</ol>
    <p class="lp small">${L("z_vars")}</p>
    <div class="labact"><a class="btn ghost sm" href="https://giovanni.gsfc.nasa.gov/giovanni/" target="_blank" rel="noopener">${L("z_open")}</a> <button class="btn ghost sm" id="zDemo" type="button">${L("z_demo")}</button></div>
    <label class="zdrop" id="zDrop" tabindex="0"><input type="file" id="zFile" accept=".csv,text/csv" multiple hidden>${L("z_drop")}</label>
    <label class="zname">${L("z_name")} <input type="text" id="zName" maxlength="60" placeholder="${L("z_name_ph")}" value="${ZS.name.replace(/"/g, "&quot;")}"></label>
    <div id="zOut"></div><p class="lp small">${L("z_note")}</p>`;
  if (active) $("zBack").onclick = () => { try { localStorage.removeItem("dca-zone"); } catch {} location.reload(); };
  $("zName").addEventListener("input", (e) => { ZS.name = e.target.value; });
  const show = () => {
    const r = ZS.res; if (!r) { $("zOut").innerHTML = ""; return; }
    const ok = r.vars.map((v) => `<tr><td>${nameOf(v)}</td><td>${L("z_period", { a: v.start, b: v.end })}</td><td style="color:${COL[v.direction]}">${L(verd[v.direction])}</td><td>p = ${v.p < 0.001 ? "< 0.001" : fmt(v.p, 3)}</td></tr>`).join("");
    $("zOut").innerHTML = `${r.vars.length ? `<div class="lbl" style="margin-top:12px">${L("z_found")}</div><table class="ztab">${ok}</table>` : `<div class="warn">${L("z_none")}</div>`}
      ${r.skipped.length ? `<div class="lbl" style="margin-top:10px">${L("z_skip")}</div><ul class="zskip">${r.skipped.map((x) => `<li>${x.replace(/[<>&]/g, "")}</li>`).join("")}</ul>` : ""}
      ${r.vars.length ? `<div class="labact"><button class="btn" id="zPlay">${L("z_play")}</button></div>` : ""}`;
    if (r.vars.length) $("zPlay").onclick = () => {
      try { localStorage.setItem("dca-zone", JSON.stringify({ name: ZS.name.trim(), bbox: r.bbox || "", vars: r.vars })); } catch { alert("No se pudo guardar (almacenamiento lleno o bloqueado)."); return; }
      location.reload();
    };
  };
  const read = async (fileList) => {
    const files = []; for (const f of fileList) files.push({ name: f.name, text: await f.text() });
    $("zOut").innerHTML = `<p class="lp">…</p>`; await new Promise((r) => setTimeout(r, 30));
    ZS.res = buildCase(files); show();
  };
  $("zFile").addEventListener("change", (e) => read(e.target.files));
  $("zDemo").onclick = async () => {   // CSV reales de Giovanni (Rímac, -77.2,-12.1,-76.1,-11.4) incluidos en web/ejemplos/rimac
    const names = ["GPM_3IMERGM_07_precipitation.20000601-20251231", "M2TMNXSLV_5_12_4_T2M.19810101-20251231", "GLDAS_NOAH025_M_2_1_Qsb_acc.20000601-20251231", "GLDAS_NOAH025_M_2_1_Qs_acc.20000601-20251231"]
      .map((n) => `g4.areaAvgTimeSeries.${n}.77W_12S_76W_11S.csv`);
    $("zOut").innerHTML = `<p class="lp">…</p>`;
    try {
      const files = await Promise.all(names.map(async (name) => ({ name, text: await (await fetch(`ejemplos/rimac/${name}`)).text() })));
      $("zName").value = ZS.name = L("z_demo_name");
      ZS.res = buildCase(files); show();
    } catch (e) { $("zOut").innerHTML = `<div class="warn">${String(e.message || e).replace(/[<>&]/g, "")}</div>`; }
  };
  const drop = $("zDrop");
  ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", (e) => read(e.dataTransfer.files));
  drop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("zFile").click(); } });
  show();
}
