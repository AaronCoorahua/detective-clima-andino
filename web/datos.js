import { icon, glyph, COLORS } from "./icons.js";
import { t, vt, unitT, locale, getLang, onLang, applyStatic, toggleLang } from "./i18n.js";
const tr = t;   // alias: varias funciones de este archivo usan `t` como parámetro (tiempo)

const VARS = (window.CASE || { vars: [] }).vars;
const $ = (id) => document.getElementById(id);
let MES = t("months_s"), MES_L = t("months_l");
const MES_ALL_S = [["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"], ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]];
const MES_ALL_L = [["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"], ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]];
const fmt = (x, d = 1) => x.toLocaleString(locale(), { minimumFractionDigits: d, maximumFractionDigits: d });
const signed = (x, d = 1) => (x > 0 ? "+" : x < 0 ? "−" : "") + fmt(Math.abs(x), d);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// ------------------------------------------------------------------ datos
function prep(v) {
  const dec = v.id === "temp" ? 1 : 0;
  const monthly = v.monthly.map(([d, y, a]) => {
    const yr = +d.slice(0, 4), m = +d.slice(5, 7);
    return { t: yr + (m - 0.5) / 12, yr, m, y, a, key: d };
  });
  const roll = (arr, f) => arr.map((_, i) => {
    let s = 0, n = 0;
    for (let k = i - 6; k <= i + 5; k++) if (k >= 0 && k < arr.length) { s += f(arr[k]); n++; }
    return n >= 8 ? s / n : null;
  });
  monthly.forEach((p, i, arr) => { p.ry = null; p.ra = null; });
  const ry = roll(monthly, (p) => p.y), ra = roll(monthly, (p) => p.a);
  monthly.forEach((p, i) => { p.ry = ry[i]; p.ra = ra[i]; });
  const annual = v.annual.map(([yr, y]) => ({ t: yr + 0.5, yr, y, key: String(yr) }));
  const perYear = v.per_year ?? v.unit_year !== "°C";
  const level = monthly.reduce((s, p) => s + p.y, 0) / monthly.length;
  const hi = monthly.reduce((a, b) => (b.y > a.y ? b : a)), lo = monthly.reduce((a, b) => (b.y < a.y ? b : a));
  return { v, dec, monthly, annual, perYear, level, hi, lo };
}
const DATA = Object.fromEntries(VARS.map((v) => [v.id, prep(v)]));

// ------------------------------------------------------------------ estado (en la URL)
const S = { id: VARS[0]?.id, view: "month", season: "raw", range: null, q: "", sort: { key: "t", dir: 1 }, rows: 60, pin: null };
function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (DATA[h.get("v")]) S.id = h.get("v");
  if (["month", "year"].includes(h.get("view"))) S.view = h.get("view");
  if (["raw", "anom"].includes(h.get("season"))) S.season = h.get("season");
  if (h.get("q")) S.q = h.get("q");
  const f = parseFloat(h.get("from")), to = parseFloat(h.get("to"));
  if (isFinite(f) && isFinite(to) && to > f) S.range = [f, to];
}
function writeHash() {
  const h = new URLSearchParams({ v: S.id, view: S.view, season: S.season });
  if (S.q) h.set("q", S.q);
  if (S.range) { h.set("from", S.range[0].toFixed(2)); h.set("to", S.range[1].toFixed(2)); }
  history.replaceState(null, "", "#" + h.toString());
}

// ------------------------------------------------------------------ serie según la vista
function current() {
  const D = DATA[S.id], v = D.v;
  const k = D.perYear ? 1 / 12 : 1;
  if (S.view === "year") {
    return { D, pts: D.annual.map((p) => ({ ...p, val: p.y })), line: null, unit: v.unit_year, kind: "year",
      trend: [v.before, v.now], dec: D.dec };
  }
  const anom = S.season === "anom";
  const pts = D.monthly.map((p) => ({ ...p, val: anom ? p.a : p.y, smooth: anom ? p.ra : p.ry }));
  const off = anom ? D.level : 0;
  return { D, pts, unit: anom ? `diferencia, ${v.unit_month}` : v.unit_month, kind: anom ? "anom" : "month",
    trend: v.trend_month ? [v.trend_month[0] - (anom ? off : 0), v.trend_month[1] - (anom ? off : 0)]
      : [v.before * k - off, v.now * k - off], dec: D.dec };
}
const fullDomain = (c) => [c.pts[0].t - (c.kind === "year" ? 0.5 : 1 / 24), c.pts[c.pts.length - 1].t + (c.kind === "year" ? 0.5 : 1 / 24)];
const label = (p, kind) => (kind === "year" ? String(p.yr) : `${MES_L[p.m - 1]} ${p.yr}`);

// ------------------------------------------------------------------ búsqueda
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
function parseQuery(q) {
  q = norm(q.trim());
  if (!q) return null;
  let year = null, month = null;
  const ym = q.match(/\b((?:19|20)\d{2})-(\d{1,2})\b/);
  if (ym) { year = +ym[1]; month = +ym[2]; }
  const y = q.match(/\b(19|20)\d{2}\b/); if (!year && y) year = +y[0];
  if (!month) for (let i = 0; i < 12; i++) for (let L = 0; L < 2; L++) if (q.includes(MES_ALL_L[L][i]) || new RegExp(`\\b${MES_ALL_S[L][i]}\\b`).test(q)) month = month || i + 1;
  if (!year && !month) return { bad: true };
  return { year, month, test: (p) => (!year || p.yr === year) && (!month || !p.m || p.m === month) };
}

// ------------------------------------------------------------------ escalas y ejes
function niceTicks(lo, hi, n = 5) {
  const span = hi - lo || 1, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n) || 10 * mag;
  const out = []; for (let t = Math.ceil(lo / step) * step; t <= hi + 1e-9; t += step) out.push(+t.toFixed(10));
  return { ticks: out, step };
}
function yearTicks(r0, r1, width) {
  const span = r1 - r0, max = Math.max(2, Math.floor(width / 70));
  const step = [1, 2, 5, 10, 20].find((s) => span / s <= max) || 20;
  const out = []; for (let y = Math.ceil(r0 / step) * step; y <= r1; y += step) out.push(y);
  return out;
}

// ------------------------------------------------------------------ gráfico principal
const focusEl = $("focus"), tip = $("tip");
let F = null;   // geometría del último dibujo (para el puntero)

function drawFocus() {
  const c = current(), W = focusEl.clientWidth, H = W < 560 ? 260 : 340;
  const m = { l: 52, r: 78, t: 14, b: 26 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
  const [d0, d1] = fullDomain(c), [r0, r1] = S.range || [d0, d1];
  const vis = c.pts.filter((p) => p.t >= r0 && p.t <= r1);
  const X = (t) => m.l + ((t - r0) / (r1 - r0)) * iw;
  const tAt = (t) => c.trend[0] + (c.trend[1] - c.trend[0]) * ((t - c.pts[0].t) / (c.pts[c.pts.length - 1].t - c.pts[0].t));
  const vals = vis.map((p) => p.val).concat([tAt(r0), tAt(r1)]).concat(c.kind === "anom" ? [0] : []);
  let lo = Math.min(...vals), hi = Math.max(...vals); const pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad;
  const { ticks } = niceTicks(lo, hi, H < 300 ? 4 : 5);
  lo = Math.min(lo, ticks[0]); hi = Math.max(hi, ticks[ticks.length - 1]);
  const Y = (y) => m.t + ih - ((y - lo) / (hi - lo)) * ih;
  const path = (arr, f) => { let d = "", pen = false; for (const p of arr) { const y = f(p); if (y == null) { pen = false; continue; } d += `${pen ? "L" : "M"}${X(p.t).toFixed(1)} ${Y(y).toFixed(1)}`; pen = true; } return d; };
  const q = parseQuery(S.q), hits = q && !q.bad ? vis.filter(q.test) : [];

  let s = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${t("d_series_of", { name: vt(DATA[S.id].v, "name") })}">
    <defs><clipPath id="clipF"><rect x="${m.l}" y="${m.t - 4}" width="${iw}" height="${ih + 8}"/></clipPath></defs>
    <g class="grid">${ticks.map((t) => `<line x1="${m.l}" x2="${m.l + iw}" y1="${Y(t)}" y2="${Y(t)}"/>`).join("")}</g>
    <g class="axis">${ticks.map((t) => `<text x="${m.l - 8}" y="${Y(t) + 4}" text-anchor="end">${fmt(t, Math.abs(t) < 10 && ticks.some((u) => u % 1) ? 1 : 0)}</text>`).join("")}
      ${yearTicks(r0, r1, iw).map((y) => `<text x="${X(y)}" y="${H - 6}" text-anchor="middle">${y}</text>`).join("")}</g>
    ${c.kind === "anom" ? `<line x1="${m.l}" x2="${m.l + iw}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--text-muted)" stroke-width="1"/>` : ""}
    <g clip-path="url(#clipF)">`;
  if (c.kind === "year") {
    s += `<path d="${path(vis, (p) => p.val)}" fill="none" stroke="var(--series)" stroke-width="2" stroke-linejoin="round"/>`;
    s += vis.map((p) => `<circle cx="${X(p.t)}" cy="${Y(p.val)}" r="4" fill="var(--series)" stroke="var(--surface-1)" stroke-width="2"/>`).join("");
  } else {
    s += `<path d="${path(vis, (p) => p.val)}" fill="none" stroke="var(--series-soft)" stroke-width="1.2" stroke-linejoin="round"/>`;
    s += `<path d="${path(vis, (p) => p.smooth)}" fill="none" stroke="var(--series)" stroke-width="2.4" stroke-linejoin="round"/>`;
  }
  s += `<line x1="${X(r0)}" x2="${X(r1)}" y1="${Y(tAt(r0))}" y2="${Y(tAt(r1))}" stroke="var(--trend)" stroke-width="2" stroke-dasharray="7 6"/>`;
  s += hits.map((p) => `<circle cx="${X(p.t)}" cy="${Y(p.val)}" r="6.5" fill="none" stroke="var(--focus)" stroke-width="2.2"/>`).join("");
  s += `</g>
    <text x="${m.l + iw + 8}" y="${Y(tAt(r1)) + 4}" fill="var(--text-secondary)" font-size="12" font-family="Inter">${t("d_leg_trend")}</text>
    <g id="xh" style="display:none"><line id="xhl" y1="${m.t}" y2="${m.t + ih}" stroke="rgba(255,255,255,.45)" stroke-width="1"/>
      <circle id="xhd" r="5" fill="var(--series)" stroke="#fff" stroke-width="2"/></g>
    <rect x="${m.l}" y="${m.t}" width="${iw}" height="${ih}" fill="transparent" id="hit"/>
  </svg>`;
  focusEl.querySelectorAll("svg").forEach((n) => n.remove());
  focusEl.insertAdjacentHTML("afterbegin", s);
  F = { c, vis, X, Y, m, iw, ih, r0, r1, W };
  const hit = focusEl.querySelector("#hit");
  hit.addEventListener("pointermove", (e) => { const r = hit.getBoundingClientRect(); showAt(r0 + ((e.clientX - r.left) / r.width) * (r1 - r0)); });
  hit.addEventListener("pointerleave", () => { if (S.pin == null) hideTip(); });
  if (S.pin != null) showAt(S.pin); else hideTip();

  // leyenda (marcas reales del gráfico)
  const key = (stroke, w, dash = "", op = 1) => `<svg width="22" height="10"><line x1="1" x2="21" y1="5" y2="5" stroke="${stroke}" stroke-width="${w}" stroke-dasharray="${dash}" opacity="${op}"/></svg>`;
  $("legend").innerHTML = (c.kind === "year"
    ? `<span>${key("var(--series)", 2)}${t("d_leg_year")}</span>`
    : `<span>${key("var(--series-soft)", 1.5)}${t("d_leg_month")}</span><span>${key("var(--series)", 2.4)}${t("d_leg_12")}</span>`)
    + `<span>${key("var(--trend)", 2, "5 4")}${t("d_leg_trend")}</span>`;
  $("chartTitle").innerHTML = `${icon(S.id, COLORS[S.id], 30)}<span>${vt(DATA[S.id].v, "name")} <span class="unit">· ${unitT(c.unit)}</span></span>`;
  $("reset").hidden = !S.range;
  $("rangeLabel").textContent = `${Math.floor(r0)} – ${Math.min(Math.floor(r1), DATA[S.id].v.end)}`;
}

function showAt(t) {
  if (!F || !F.vis.length) return;
  const p = F.vis.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a));
  const x = F.X(p.t), y = F.Y(p.val);
  const xh = focusEl.querySelector("#xh"); xh.style.display = "";
  focusEl.querySelector("#xhl").setAttribute("x1", x); focusEl.querySelector("#xhl").setAttribute("x2", x);
  const dot = focusEl.querySelector("#xhd"); dot.setAttribute("cx", x); dot.setAttribute("cy", y);
  const c = F.c, u = unitT(c.kind === "anom" ? DATA[S.id].v.unit_month : c.kind === "year" ? DATA[S.id].v.unit_year : DATA[S.id].v.unit_month);
  tip.replaceChildren();
  const when = document.createElement("div"); when.className = "when"; when.textContent = label(p, c.kind); tip.appendChild(when);
  const row = (val, txt, stroke) => {
    const r = document.createElement("div"); r.className = "row";
    if (stroke) r.insertAdjacentHTML("beforeend", `<svg width="14" height="8"><line x1="1" x2="13" y1="4" y2="4" stroke="${stroke}" stroke-width="2.5"/></svg>`);
    const b = document.createElement("b"); b.textContent = val; const sp = document.createElement("span"); sp.textContent = txt;
    r.append(b, sp); tip.appendChild(r);
  };
  if (c.kind === "year") row(`${fmt(p.val, c.dec)}`, u, "var(--series)");
  else if (c.kind === "anom") { row(`${signed(p.val, c.dec)}`, tr("d_vs_normal", { m: MES_L[p.m - 1] }), "var(--series)"); row(`${fmt(p.y, c.dec)}`, tr("d_measured", { u })); }
  else { row(`${fmt(p.val, c.dec)}`, u, "var(--series)"); row(`${signed(p.a, c.dec)}`, tr("d_vs_normal", { m: MES_L[p.m - 1] })); }
  tip.style.opacity = 1;
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  let left = x + 14; if (left + tw > F.W - 4) left = x - tw - 14;
  tip.style.left = `${clamp(left, 0, F.W - tw)}px`; tip.style.top = `${clamp(y - th - 12, 0, 1e4)}px`;
  F.cur = F.vis.indexOf(p);
}
function hideTip() { tip.style.opacity = 0; const xh = focusEl.querySelector("#xh"); if (xh) xh.style.display = "none"; }
focusEl.addEventListener("keydown", (e) => {
  if (!F || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
  e.preventDefault();
  let i = F.cur ?? F.vis.length - 1;
  i = e.key === "Home" ? 0 : e.key === "End" ? F.vis.length - 1 : clamp(i + (e.key === "ArrowRight" ? 1 : -1), 0, F.vis.length - 1);
  showAt(F.vis[i].t);
});
focusEl.addEventListener("blur", () => { if (S.pin == null) hideTip(); });

// ------------------------------------------------------------------ vista general con zoom (brush)
const ctxEl = $("context");
function drawContext() {
  const c = current(), W = ctxEl.clientWidth, H = 64, m = { l: 52, r: 78, t: 6, b: 6 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
  const [d0, d1] = fullDomain(c), X = (t) => m.l + ((t - d0) / (d1 - d0)) * iw, T = (x) => d0 + ((x - m.l) / iw) * (d1 - d0);
  const f = c.kind === "year" ? (p) => p.val : (p) => p.smooth;
  const vals = c.pts.map(f).filter((y) => y != null), lo = Math.min(...vals), hi = Math.max(...vals);
  const Y = (y) => m.t + ih - ((y - lo) / (hi - lo || 1)) * ih;
  let d = "", pen = false; for (const p of c.pts) { const y = f(p); if (y == null) { pen = false; continue; } d += `${pen ? "L" : "M"}${X(p.t).toFixed(1)} ${Y(y).toFixed(1)}`; pen = true; }
  const [s0, s1] = S.range || [d0, d1];
  ctxEl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" aria-hidden="true">
    <rect x="${m.l}" y="0" width="${iw}" height="${H}" rx="8" fill="rgba(255,255,255,.03)"/>
    <path d="${d}" fill="none" stroke="var(--series)" stroke-width="1.5" opacity=".9"/>
    ${S.range ? `<rect class="brush-sel" x="${X(s0)}" y="1" width="${Math.max(2, X(s1) - X(s0))}" height="${H - 2}" rx="6"/>
      <rect class="brush-handle" x="${X(s0) - 4}" y="${H / 2 - 12}" width="8" height="24" rx="4"/>
      <rect class="brush-handle" x="${X(s1) - 4}" y="${H / 2 - 12}" width="8" height="24" rx="4"/>` : ""}
    <rect id="bhit" x="${m.l}" y="0" width="${iw}" height="${H}" fill="transparent" style="cursor:crosshair"/>
  </svg>`;
  const svg = ctxEl.querySelector("svg"), hit = ctxEl.querySelector("#bhit");
  const toX = (e) => { const r = svg.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * W; };
  let drag = null;
  hit.addEventListener("pointerdown", (e) => {
    const x = toX(e), [a, b] = S.range || [d0, d1], xa = X(a), xb = X(b);
    if (S.range && Math.abs(x - xa) < 10) drag = { mode: "a" };
    else if (S.range && Math.abs(x - xb) < 10) drag = { mode: "b" };
    else if (S.range && x > xa && x < xb) drag = { mode: "move", off: T(x) - a, len: b - a };
    else drag = { mode: "new", start: T(x) };
    hit.setPointerCapture(e.pointerId);
  });
  hit.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const t = clamp(T(toX(e)), d0, d1);
    let [a, b] = S.range || [d0, d1];
    if (drag.mode === "a") a = Math.min(t, b - 1);
    else if (drag.mode === "b") b = Math.max(t, a + 1);
    else if (drag.mode === "move") { a = clamp(t - drag.off, d0, d1 - drag.len); b = a + drag.len; }
    else { a = Math.min(drag.start, t); b = Math.max(drag.start, t); if (b - a < 1) return; }
    S.range = [a, b]; S.pin = null; render(["focus", "context", "table"]);
  });
  const end = () => { drag = null; writeHash(); };
  hit.addEventListener("pointerup", end); hit.addEventListener("pointercancel", end);
}

// ------------------------------------------------------------------ resumen (periodo completo)
function drawStats() {
  const D = DATA[S.id], v = D.v, dec = D.dec, u = unitT(v.unit_year);
  const change = v.direction === "flat" ? t("d_nochange") : v.id === "temp" ? `${signed(v.change, 1)} °C` : `${signed(v.change_pct, 0)} %`;
  const certL = t("cert_labels")[v.certainty];
  const p = v.p < 0.001 ? t("d_lt01") : `${fmt(v.p * 100, 1)} %`;
  const hiName = t("d_hi")[v.id] || t("d_hi").other;
  const loName = t("d_lo")[v.id] || t("d_lo").other;
  $("stats").innerHTML = `
    <div class="card stat"><div class="k">${t("d_k_before")}</div><div class="v">${fmt(v.before, dec)} → ${fmt(v.now, dec)}</div><div class="s">${u} · ${v.start} → ${v.end}</div></div>
    <div class="card stat"><div class="k">${t("d_k_change")}</div><div class="v">${change}</div><div class="s">${t("d_per_dec")} ${signed(v.per_decade, v.id === "temp" ? 2 : 1)} ${u}</div></div>
    <div class="card stat"><div class="k">${t("d_k_cert")}</div><div class="v"><span class="dots">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= v.certainty ? "on" : ""}"></i>`).join("")}</span>${certL}</div><div class="s">${t("d_chance")} ${p}</div></div>
    <div class="card stat"><div class="k">${t("d_k_rec")}</div>
      <button class="link" data-t="${D.hi.t}">${hiName}: ${MES[D.hi.m - 1]} ${D.hi.yr} · ${fmt(D.hi.y, dec)}</button><br>
      <button class="link" data-t="${D.lo.t}">${loName}: ${MES[D.lo.m - 1]} ${D.lo.yr} · ${fmt(D.lo.y, dec)}</button></div>`;
  $("stats").querySelectorAll("button.link").forEach((b) => b.addEventListener("click", () => focusMonth(+b.dataset.t)));
}
function focusMonth(t) {
  S.view = "month"; S.range = [t - 2, t + 2]; S.pin = t;
  render(); writeHash(); focusEl.scrollIntoView({ behavior: "smooth", block: "center" });
}

// ------------------------------------------------------------------ resultados de búsqueda
function drawResults() {
  const box = $("results"), q = parseQuery(S.q);
  box.replaceChildren();
  if (!q) return;
  if (q.bad) { box.textContent = t("d_badq"); return; }
  const c = current(), hits = c.pts.filter(q.test);
  const n = document.createElement("span");
  n.textContent = hits.length ? t("d_found", { n: hits.length, year: c.kind === "year" }) : t("d_none");
  box.appendChild(n);
  hits.slice(0, 10).forEach((p) => {
    const b = document.createElement("button"); b.className = "chip"; b.textContent = label(p, c.kind);
    b.addEventListener("click", () => focusMonth(p.t)); box.appendChild(b);
  });
  if (hits.length > 10) { const more = document.createElement("span"); more.textContent = t("d_more_n", { n: hits.length - 10 }); box.appendChild(more); }
}

// ------------------------------------------------------------------ comparación: pequeños múltiplos
let MULTI = [];
function drawMulti() {
  const box = $("multi");
  const g0 = Math.min(...VARS.map((v) => v.start)), g1 = Math.max(...VARS.map((v) => v.end)) + 1;
  box.innerHTML = VARS.map((v) => `<div class="card mini" data-id="${v.id}" role="button" tabindex="0" aria-label="${t("d_aria_view", { name: vt(v, "name") })}">
      <h4>${icon(v.id, COLORS[v.id], 26)}<span>${vt(v, "name")}</span></h4><div class="read" data-read></div><div class="plot" data-plot></div></div>`).join("");
  MULTI = [...box.querySelectorAll(".mini")].map((el) => {
    const D = DATA[el.dataset.id], plot = el.querySelector("[data-plot]"), W = plot.clientWidth || 400, H = 120;
    const m = { l: 40, r: 10, t: 8, b: 20 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
    const pts = D.monthly.filter((p) => p.ra != null);
    const vals = pts.map((p) => p.ra), ext = Math.max(...vals.map(Math.abs)) * 1.1 || 1;
    const X = (t) => m.l + ((t - g0) / (g1 - g0)) * iw, Y = (y) => m.t + ih / 2 - (y / ext) * (ih / 2);
    const d = pts.map((p, i) => `${i ? "L" : "M"}${X(p.t).toFixed(1)} ${Y(p.ra).toFixed(1)}`).join("");
    plot.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" aria-hidden="true">
      <line x1="${m.l}" x2="${m.l + iw}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--text-muted)" stroke-width="1"/>
      <g class="axis"><text x="${m.l - 6}" y="${Y(ext * 0.7) + 4}" text-anchor="end">${signed(ext * 0.7, D.dec)}</text>
        <text x="${m.l - 6}" y="${Y(-ext * 0.7) + 4}" text-anchor="end">${signed(-ext * 0.7, D.dec)}</text>
        ${yearTicks(g0, g1, iw).map((y) => `<text x="${X(y)}" y="${H - 4}" text-anchor="middle">${y}</text>`).join("")}</g>
      <path d="${d}" fill="none" stroke="var(--series)" stroke-width="2"/>
      <line data-x y1="${m.t}" y2="${m.t + ih}" stroke="rgba(255,255,255,.45)" style="display:none"/>
      <rect x="${m.l}" y="${m.t}" width="${iw}" height="${ih}" fill="transparent" data-hit/></svg>`;
    const read = el.querySelector("[data-read]");
    const verdict = t("d_verdict")[D.v.direction];
    read.textContent = t("d_trend", { v: verdict });
    const item = { el, D, X, pts, read, verdict, g0, g1, iw, m, plot };
    const hit = plot.querySelector("[data-hit]");
    hit.addEventListener("pointermove", (e) => { const r = hit.getBoundingClientRect(); syncMulti(g0 + ((e.clientX - r.left) / r.width) * (g1 - g0)); });
    hit.addEventListener("pointerleave", () => syncMulti(null));
    const pick = () => { S.id = D.v.id; S.range = null; S.pin = null; render(); writeHash(); window.scrollTo({ top: 0, behavior: "smooth" }); };
    el.addEventListener("click", pick);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    return item;
  });
}
function syncMulti(t) {
  for (const it of MULTI) {
    const line = it.plot.querySelector("[data-x]");
    if (t == null) { line.style.display = "none"; it.read.textContent = tr("d_trend", { v: it.verdict }); continue; }
    const p = it.pts.length ? it.pts.reduce((a, b) => (Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a)) : null;
    if (!p || Math.abs(p.t - t) > 0.6) { line.style.display = "none"; it.read.textContent = `${Math.floor(t)}: ${tr("d_nodata")}`; continue; }
    line.style.display = ""; line.setAttribute("x1", it.X(p.t)); line.setAttribute("x2", it.X(p.t));
    it.read.textContent = `${MES[p.m - 1]} ${p.yr}: ${signed(p.ra, it.D.dec)} ${unitT(it.D.v.unit_month)} ${tr("d_vs_usual")}`;
  }
}

// ------------------------------------------------------------------ tabla
function tableRows() {
  const c = current(), [d0, d1] = fullDomain(c), [r0, r1] = S.range || [d0, d1], q = parseQuery(S.q);
  let rows = c.pts.filter((p) => p.t >= r0 && p.t <= r1);
  if (q && !q.bad) rows = rows.filter(q.test);
  const k = S.sort.key, dir = S.sort.dir;
  rows = rows.slice().sort((a, b) => ((k === "t" ? a.t - b.t : k === "y" ? a.y - b.y : (a.a ?? 0) - (b.a ?? 0)) * dir));
  return { c, rows };
}
function drawTable() {
  const { c, rows } = tableRows(), D = DATA[S.id], v = D.v, year = c.kind === "year";
  const cols = year ? [["t", t("d_col_year")], ["y", t("d_col_val", { u: unitT(v.unit_year) })]] : [["t", t("d_col_month")], ["y", t("d_col_val", { u: unitT(v.unit_month) })], ["a", t("d_col_vs")]];
  $("thead").innerHTML = cols.map(([k, l], i) => `<th class="${i ? "num" : ""}" aria-sort="${S.sort.key === k ? (S.sort.dir > 0 ? "ascending" : "descending") : "none"}"><button data-k="${k}">${l}${S.sort.key === k ? (S.sort.dir > 0 ? " ▲" : " ▼") : ""}</button></th>`).join("");
  $("thead").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    S.sort = { key: b.dataset.k, dir: S.sort.key === b.dataset.k ? -S.sort.dir : 1 }; drawTable();
  }));
  const q = parseQuery(S.q), body = $("tbody");
  body.replaceChildren();
  for (const p of rows.slice(0, S.rows)) {
    const tr = document.createElement("tr");
    if (q && !q.bad && q.test(p)) tr.className = "hit";
    const cells = year ? [String(p.yr), fmt(p.y, D.dec)] : [`${MES[p.m - 1]} ${p.yr}`, fmt(p.y, D.dec), signed(p.a, D.dec)];
    cells.forEach((txt, i) => { const td = document.createElement("td"); td.textContent = txt; if (i) td.className = "num"; tr.appendChild(td); });
    body.appendChild(tr);
  }
  $("tableN").textContent = t("d_rows", { n: rows.length, year, range: !!S.range, q: !!(q && !q.bad) });
  $("more").hidden = rows.length <= S.rows;
  $("giovanni").href = v.url || "https://giovanni.gsfc.nasa.gov/giovanni/";
  $("giovanni").textContent = vt(v, "url_label") || t("d_giovanni");
}
$("more").addEventListener("click", () => { S.rows += 120; drawTable(); });
$("csv").addEventListener("click", () => {
  const { c, rows } = tableRows(), D = DATA[S.id], year = c.kind === "year";
  const head = year ? `${t("d_csv_year")},${t("d_csv_val")}_${D.v.unit_year.replace(/\s+/g, "_")}` : `${getLang() === "en" ? "month" : "mes"},${t("d_csv_val")}_${D.v.unit_month.replace(/\s+/g, "_")},${t("d_csv_diff")}`;
  const lines = rows.map((p) => (year ? `${p.yr},${p.y}` : `${p.key},${p.y},${p.a}`));
  const blob = new Blob([head + "\n" + lines.join("\n") + "\n"], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = `${D.v.id}_${year ? t("d_csv_a") : t("d_csv_m")}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

// ------------------------------------------------------------------ controles
function syncControls() {
  $("varSeg").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === S.id));
  $("viewSeg").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === S.view));
  $("seasonSeg").querySelectorAll("button").forEach((b) => { b.setAttribute("aria-pressed", b.dataset.v === S.season); b.disabled = S.view === "year"; });
  $("rangeSeg").querySelectorAll("button").forEach((b) => {
    const c = current(), [d0, d1] = fullDomain(c);
    const on = b.dataset.v === "all" ? !S.range : S.range && Math.abs(S.range[1] - d1) < 0.01 && Math.abs(S.range[1] - S.range[0] - +b.dataset.v) < 0.01;
    b.setAttribute("aria-pressed", !!on);
  });
  if ($("q").value !== S.q) $("q").value = S.q;
}
$("varSeg").innerHTML = VARS.map((v) => `<button data-v="${v.id}" title="${vt(v, "name")}">${icon(v.id, COLORS[v.id], 22)}<span class="lbl">${vt(v, "name")}</span></button>`).join("");
$("varSeg").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; S.id = b.dataset.v; S.range = null; S.pin = null; S.rows = 60; render(); writeHash(); });
$("viewSeg").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; S.view = b.dataset.v; S.pin = null; render(); writeHash(); });
$("seasonSeg").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; S.season = b.dataset.v; S.pin = null; render(); writeHash(); });
$("rangeSeg").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const [d0, d1] = fullDomain(current());
  S.range = b.dataset.v === "all" ? null : [Math.max(d0, d1 - +b.dataset.v), d1]; S.pin = null;
  render(); writeHash();
});
let qt = null;
$("q").addEventListener("input", (e) => { clearTimeout(qt); qt = setTimeout(() => { S.q = e.target.value; S.rows = 60; render(["focus", "results", "table"]); writeHash(); }, 160); });
$("reset").addEventListener("click", () => { S.range = null; S.pin = null; render(); writeHash(); });
$("logo").innerHTML = icon("search", COLORS.sky, 46);
$("back").innerHTML = `${glyph("replay", 18)}<span>${t("d_back")}</span>`;
$("searchIco").innerHTML = glyph("search", 18, "#8794aa");

function render(parts = ["stats", "focus", "context", "results", "table"]) {
  syncControls();
  if (parts.includes("stats")) drawStats();
  if (parts.includes("focus")) drawFocus();
  if (parts.includes("context")) drawContext();
  if (parts.includes("results")) drawResults();
  if (parts.includes("table")) drawTable();
  const dv = DATA[S.id].v;
  $("foot").innerHTML = dv.foot ? `${vt(dv, "foot")}${vt(dv, "note") ? " " + vt(dv, "note") : ""}` : t("d_foot", { source: vt(dv, "source") });
}

function relang() {
  MES = t("months_s"); MES_L = t("months_l");
  applyStatic(); $("back").innerHTML = `${glyph("replay", 18)}<span>${t("d_back")}</span>`;
  $("varSeg").innerHTML = VARS.map((v) => `<button data-v="${v.id}" title="${vt(v, "name")}">${icon(v.id, COLORS[v.id], 22)}<span class="lbl">${vt(v, "name")}</span></button>`).join("");
  render(); drawMulti();
}
document.querySelectorAll(".js-lang").forEach((b) => b.addEventListener("click", toggleLang));
onLang(relang);
applyStatic();
readHash();
render();
drawMulti();
let rz = null;
new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => { render(["focus", "context"]); drawMulti(); }, 120); }).observe(document.body);
window.__datos = { S, render };
