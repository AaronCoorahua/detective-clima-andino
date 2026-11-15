// "Tu zona": lee CSV de NASA Giovanni (promedio de área, serie mensual) y reproduce en el navegador el mismo análisis
// que build_data.py (anomalías, Mann-Kendall con corrección de Hamed-Rao, pendiente de Sen) para generar window.CASE.
// Sin dependencias: se puede probar con Node (ver pruebas en el README del proyecto).

const VARS = {
  T2M: { id: "temp", order: 0, name: "Temperatura", station: "Estación del Glaciar", unit: "°C", perYear: false, noun: "la temperatura",
    more: "más calor", less: "menos calor", label: "Temperatura del aire a 2 m (MERRA-2)", conv: (v) => v - 273.15 },
  IMERGM: { id: "rain", order: 1, name: "Lluvia", station: "Estación de las Nubes", unit: "mm al año", perYear: true, noun: "la lluvia",
    more: "más lluvia", less: "menos lluvia", label: "Precipitación (GPM IMERG mensual)", conv: (v) => v * 24 },
  Qsb_acc: { id: "ground", order: 3, name: "Agua subterránea", station: "El Manantial", unit: "mm al año", perYear: true,
    noun: "el agua del subsuelo que llega al río", more: "más agua del subsuelo", less: "menos agua del subsuelo",
    label: "Escorrentía subterránea (GLDAS)", conv: (v) => v * 8 },
  Qs_acc: { id: "runoff", order: 4, name: "Agua de las tormentas", station: "El Puente", unit: "mm al año", perYear: true,
    noun: "el agua que baja tras las lluvias", more: "más agua de tormentas", less: "menos agua de tormentas",
    label: "Escorrentía superficial (GLDAS)", conv: (v) => v * 8 },
};
export const SUPPORTED = Object.keys(VARS);
const keyOf = (col) => Object.keys(VARS).sort((a, b) => b.length - a.length).find((k) => col.includes(k)) || null;

// ---------- utilidades numéricas ----------
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const median = (a) => { const s = [...a].sort((p, q) => p - q), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const erfc = (x) => { const z = Math.abs(x), t = 1 / (1 + 0.5 * z), r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? r : 2 - r; };
const zInv = (p) => { // inversa de la normal (Acklam), solo para el límite de confianza de la autocorrelación
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239],
    b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
    c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
    d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416], pl = 0.02425;
  if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - pl) return -zInv(1 - p);
  const q = p - 0.5, r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
};
function senSlope(x) {                  // pendiente de Theil-Sen con x = 0..n-1
  const s = []; for (let i = 0; i < x.length - 1; i++) for (let j = i + 1; j < x.length; j++) s.push((x[j] - x[i]) / (j - i));
  return median(s);
}
function ranks(x) {
  const idx = x.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = new Array(x.length);
  for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; const rk = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k][1]] = rk; i = j + 1; }
  return r;
}
export function hamedRao(x, alpha = 0.05) {
  const n = x.length; let S = 0;
  for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) S += Math.sign(x[j] - x[i]);
  const ties = {}; x.forEach((v) => { ties[v] = (ties[v] || 0) + 1; });
  let varS = (n * (n - 1) * (2 * n + 5) - Object.values(ties).reduce((s, c) => s + c * (c - 1) * (2 * c + 5), 0)) / 18;
  const sl = senSlope(x), xd = x.map((v, i) => v - (i + 1) * sl), rk = ranks(xd), m = mean(rk);
  const den = rk.reduce((s, v) => s + (v - m) ** 2, 0), lim = zInv(1 - alpha / 2) / Math.sqrt(n);
  let sni = 0;
  for (let k = 1; k < n - 1; k++) {
    let num = 0; for (let i = 0; i + k < n; i++) num += (rk[i] - m) * (rk[i + k] - m);
    const r = num / den;
    if (r > lim || r < -lim) sni += (n - k) * (n - k - 1) * (n - k - 2) * r;
  }
  varS *= 1 + (2 / (n * (n - 1) * (n - 2))) * sni;
  const z = varS > 0 ? (S - Math.sign(S)) / Math.sqrt(varS) : 0, p = erfc(Math.abs(z) / Math.SQRT2);
  return { S, p, z, h: p < alpha, trend: p < alpha ? (z > 0 ? "increasing" : "decreasing") : "no trend" };
}

// ---------- lectura del CSV de Giovanni ----------
export function parseGiovanni(text) {
  const lines = text.replace(/\r/g, "").split("\n"); let fill = null, start = -1;
  const head = {};
  lines.forEach((ln, i) => {
    if (start >= 0) return;
    if (ln.startsWith("Fill Value")) fill = parseFloat(ln.split(",").pop());
    const m = ln.match(/^([^:,]+):,(.*)$/); if (m) head[m[1].trim()] = m[2].replace(/^"|"$/g, "").trim();
    if (/^time,/i.test(ln)) start = i;
  });
  if (start < 0) throw new Error("No parece un CSV de Giovanni (no encontré la columna time).");
  const col = lines[start].split(",")[1].trim(), byMonth = new Map();
  for (let i = start + 1; i < lines.length; i++) {
    const ln = lines[i]; if (!ln.trim()) continue;
    const c = ln.indexOf(","); if (c < 0) continue;
    const key = ln.slice(0, 7), v = parseFloat(ln.slice(c + 1));
    if (!/^\d{4}-\d{2}$/.test(key) || !Number.isFinite(v)) continue;
    if (fill != null && (Math.abs(v - fill) <= 1e-6 * Math.max(1, Math.abs(fill)) || Math.abs(v) >= Math.abs(fill) * 0.999)) continue;
    const o = byMonth.get(key) || [0, 0]; o[0] += v; o[1]++; byMonth.set(key, o);
  }
  const months = [...byMonth.keys()].sort(), vals = months.map((k) => byMonth.get(k)[0] / byMonth.get(k)[1]);
  return { col, months, vals, header: head, url: (text.match(/URL to Reproduce Results:,"?([^"\n]+)/) || [])[1] || null };
}

// ---------- análisis de una variable ----------
const daysIn = (ym) => new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0).getDate();
function certainty(p) { for (const [lv, cut] of [[5, 0.001], [4, 0.01], [3, 0.05], [2, 0.2]]) if (p < cut) return lv; return 1; }
export function analyze(parsed) {
  const key = keyOf(parsed.col); if (!key) return { skip: `No reconozco la variable «${parsed.col}». Variables compatibles: temperatura T2M (MERRA-2), precipitación GPM IMERG mensual, y escorrentía GLDAS Noah (Qs_acc, Qsb_acc).` };
  const V = VARS[key], k = V.perYear ? 365.25 : 1, s = parsed.vals.map(V.conv), months = parsed.months, n = s.length;
  if (n < 120) return { skip: `«${V.name}»: solo ${n} meses; hacen falta al menos 120 (10 años).` };
  const moOf = months.map((m) => +m.slice(5, 7)), sums = Array(13).fill(0), cnt = Array(13).fill(0);
  s.forEach((v, i) => { sums[moOf[i]] += v; cnt[moOf[i]]++; });
  const clim = sums.map((x, i) => (cnt[i] ? x / cnt[i] : 0)), a = s.map((v, i) => v - clim[moOf[i]]);
  const hr = hamedRao(a), slope = senSlope(a), perDec = slope * 120, m = slope, tc = (n - 1) / 2;
  const level = mean(s) + median(a.map((v, t) => v - m * (t - tc)));
  const before = (level + m * (0 - tc)) * k, now = (level + m * (n - 1 - tc)) * k;
  const byYear = {}; months.forEach((mm, i) => { const y = +mm.slice(0, 4); (byYear[y] = byYear[y] || []).push(s[i]); });
  const need = V.perYear ? 12 : 9;
  const annual = Object.keys(byYear).filter((y) => byYear[y].length >= need).map((y) => [+y, Math.round(mean(byYear[y]) * k * 1000) / 1000]);
  const monthly = months.map((mm, i) => { const d = V.perYear ? daysIn(mm) : 1; return [mm, Math.round(s[i] * d * 1000) / 1000, Math.round((s[i] - clim[moOf[i]]) * d * 1000) / 1000]; });
  let yn = null;
  if (!hr.h) {
    const t = a.map((_, i) => i), mt = mean(t), ma = mean(a);
    const b = t.reduce((q, ti, i) => q + (ti - mt) * (a[i] - ma), 0) / t.reduce((q, ti) => q + (ti - mt) ** 2, 0), c = ma - b * mt;
    const res = a.map((v, i) => v - (b * i + c)), sd = Math.sqrt(res.reduce((q, v) => q + v * v, 0) / (n - 2));
    const x0 = res.slice(0, -1), x1 = res.slice(1), mx0 = mean(x0), mx1 = mean(x1);
    let r1 = x0.reduce((q, v, i) => q + (v - mx0) * (x1[i] - mx1), 0) / Math.sqrt(x0.reduce((q, v) => q + (v - mx0) ** 2, 0) * x1.reduce((q, v) => q + (v - mx1) ** 2, 0));
    r1 = Math.min(0.95, Math.max(0, r1));
    if (b !== 0) { const nreq = Math.cbrt(12 * (1.96 * sd / Math.abs(b)) ** 2 * (1 + r1) / (1 - r1)); yn = Math.round(Math.max(0, (nreq - n) / 12)); }
  }
  const r2 = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
  return { v: {
    key, id: V.id, order: V.order, name: V.name, station: V.station, unit: V.unit, noun: V.noun, more: V.more, less: V.less,
    source: V.label, start: +months[0].slice(0, 4), end: +months[n - 1].slice(0, 4),
    before: r2(before, 2), now: r2(now, 2), change: r2(now - before, 2), change_pct: before ? r2((100 * (now - before)) / before, 1) : null,
    per_decade: r2(perDec * k, 4), p: hr.p, significant: hr.h, direction: hr.h ? (hr.z > 0 ? "up" : "down") : "flat",
    certainty: certainty(hr.p), years_needed: yn, annual, monthly, url: parsed.url,
    unit_month: V.perYear ? "mm en el mes" : "°C", unit_year: V.perYear ? "mm al año" : "°C", per_year: V.perYear,
  } };
}

/** files: [{ name, text }] -> { vars, skipped:[mensajes], bbox } */
export function buildCase(files) {
  const vars = [], skipped = []; let bbox = null;
  for (const f of files) {
    try {
      const p = parseGiovanni(f.text), r = analyze(p);
      if (r.skip) skipped.push(`${f.name}: ${r.skip}`);
      else { vars.push(r.v); bbox = bbox || p.header["User Bounding Box"] || null; }
    } catch (e) { skipped.push(`${f.name}: ${e.message}`); }
  }
  const seen = new Set(), out = vars.filter((v) => (seen.has(v.id) ? false : seen.add(v.id))).sort((a, b) => a.order - b.order);
  return { vars: out, skipped, bbox };
}
