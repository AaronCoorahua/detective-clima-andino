// Íconos propios en SVG con estilo "glass" (sin emojis).

const G = {
  temp: `<path d="M27 15a5 5 0 0 1 10 0v19.2a9 9 0 1 1-10 0Z" fill="none" stroke="#fff" stroke-width="3.2" stroke-linejoin="round"/>
         <path d="M32 24v15" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="32" cy="41.5" r="5" fill="#fff"/>`,
  rain: `<path d="M21 36a8 8 0 0 1 1.2-15.9A11 11 0 0 1 43 22.5a7 7 0 0 1 .5 13.5Z" fill="#fff"/>
         <path d="M24 42l-2.5 6M33 42l-2.5 6M42 42l-2.5 6" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>`,
  ground: `<path d="M32 12c6 8 10 13.5 10 18.5a10 10 0 0 1-20 0C22 25.5 26 20 32 12Z" fill="#fff"/>
           <path d="M14 46h36M19 52h26" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".9"/>`,
  runoff: `<path d="M12 25c5-5 9-5 13 0s8 5 13 0 9-5 14 0M12 37c5-5 9-5 13 0s8 5 13 0 9-5 14 0" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>`,
  snow: `<g stroke="#fff" stroke-width="3.2" stroke-linecap="round" fill="none"><path d="M32 14v36M16.4 23l31.2 18M16.4 41l31.2-18"/><path d="M27 17l5 4 5-4M27 47l5-4 5 4"/></g>`,
  star: `<path d="M32 13l5.6 11.6 12.7 1.8-9.2 9 2.2 12.6L32 42l-11.3 6 2.2-12.6-9.2-9 12.7-1.8Z" fill="#fff"/>`,
  search: `<circle cx="28" cy="28" r="11" fill="none" stroke="#fff" stroke-width="3.6"/><path d="M36.5 36.5l11 11" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/>`,
  info: `<circle cx="32" cy="20" r="3.2" fill="#fff"/><path d="M32 29v17" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/>`,
  up: `<path d="M32 47V18M20 30l12-12 12 12" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  down: `<path d="M32 17v29M20 34l12 12 12-12" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  flat: `<path d="M18 26h28M18 38h28" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round"/>`,
  sound: `<path d="M15 26h7l10-8v28l-10-8h-7Z" fill="#fff"/><path d="M39 24c3 4.5 3 11.5 0 16M44.5 19c5.5 7.5 5.5 18.5 0 26" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
  mute: `<path d="M15 26h7l10-8v28l-10-8h-7Z" fill="#fff"/><path d="M40 26l10 12M50 26L40 38" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>`,
  trophy: `<path d="M22 14h20v10a10 10 0 0 1-20 0Z" fill="#fff"/><path d="M22 18h-6a6 6 0 0 0 6 8M42 18h6a6 6 0 0 1-6 8" stroke="#fff" stroke-width="3" fill="none"/>
           <path d="M32 35v8M24 48h16" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>`,
  go: `<path d="M16 32h30M35 21l11 11-11 11" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  check: `<path d="M18 33l9 9 19-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  close: `<path d="M21 21l22 22M43 21L21 43" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/>`,
  mountain: `<path d="M7 48l17-26 8 11 7-9 18 24Z" fill="#fff"/><path d="M24 22l5.5 8.4-3.6-1.6-3.4 2.6-3.6-1.2Z" fill="#9cc9ff"/>`,
  replay: `<path d="M46 32a14 14 0 1 1-4.1-9.9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M44 13v10H34" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  science: `<path d="M26 14h12M28 14v12L17 46a4 4 0 0 0 3.6 5.8h22.8A4 4 0 0 0 47 46L36 26V14" fill="none" stroke="#fff" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>
            <path d="M21 40h22" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  chart: `<path d="M14 48h36" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="M17 40l9-11 8 6 12-15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  paw: `<circle cx="20" cy="26" r="5.5" fill="#fff"/><circle cx="30" cy="17" r="5.5" fill="#fff"/><circle cx="42" cy="18" r="5.5" fill="#fff"/><circle cx="49" cy="29" r="5" fill="#fff"/><path d="M33 31c8 0 14 8 14 14 0 6-5 7-9 6-3-1-3-2-5-2s-2 1-5 2c-4 1-9 0-9-6 0-6 6-14 14-14Z" fill="#fff"/>`,
  bird: `<path d="M6 30c9-7 18-8 26-4 8-4 17-3 26 4-9-1-15 1-19 5l-7 9-7-9c-4-4-10-6-19-5Z" fill="#fff"/>`,
  leaf: `<path d="M15 49C15 27 29 14 50 14c0 21-13 35-35 35Z" fill="#fff"/><path d="M16 48l22-22" stroke="#7fb37a" stroke-width="3" stroke-linecap="round"/>`,
  home: `<path d="M11 32L32 14l21 18" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 30v19h28V30" fill="#fff"/><rect x="28" y="36" width="8" height="13" rx="1.5" fill="#7a9cc6"/>`,
  bag: `<rect x="11" y="33" width="7" height="15" rx="3.5" fill="#fff"/><rect x="46" y="33" width="7" height="15" rx="3.5" fill="#fff"/><path d="M19 27c0-8 6-13 13-13s13 5 13 13v21a6 6 0 0 1-6 6H25a6 6 0 0 1-6-6Z" fill="#fff"/><path d="M19 31c4 4 8.5 5.5 13 5.5S41 35 45 31" fill="none" stroke="#c8a14a" stroke-width="3"/><rect x="27" y="41" width="10" height="8" rx="2.5" fill="#c8a14a"/>`,
  elnino: `<circle cx="32" cy="23" r="7.5" fill="#fff"/><path d="M12 38c5-5 9-5 13 0s8 5 13 0 9-5 14 0M12 49c5-5 9-5 13 0s8 5 13 0 9-5 14 0" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>`,
  flask: `<path d="M26 12h12M28 12v13L16 46a5 5 0 0 0 4.4 7.4h23.2A5 5 0 0 0 48 46L36 25V12" fill="none" stroke="#fff" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M21 40c5 3 9-2 13 0s7 1 9-1v4l3 4H18Z" fill="#fff" opacity=".9"/>`,
  help: `<circle cx="32" cy="32" r="17" fill="none" stroke="#fff" stroke-width="3.6"/><path d="M26.5 27a5.5 5.5 0 1 1 8.2 4.8c-1.8 1-2.7 2.1-2.7 4" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><circle cx="32" cy="42" r="2.4" fill="#fff"/>`,
  download: `<path d="M32 13v24M22 28l10 10 10-10" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 44v5h34v-5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  time: `<circle cx="32" cy="32" r="16" fill="none" stroke="#fff" stroke-width="3.6"/><path d="M32 23v10l7 5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`,
};

export const COLORS = {
  temp: ["#ffb36b", "#ff4d6d"],
  rain: ["#7dd3fc", "#3b6cff"],
  ground: ["#5eead4", "#0e8fb3"],
  runoff: ["#c4b5fd", "#6d5dfc"],
  snow: ["#f0f7ff", "#8ab8ff"],
  star: ["#ffe27a", "#ff9f1c"],
  ok: ["#86efac", "#16a34a"],
  ko: ["#fda4af", "#e11d48"],
  neutral: ["#cbd5e1", "#64748b"],
  elnino: ["#fcd34d", "#f97316"],
  sky: ["#a5f3fc", "#2563eb"],
};

let uid = 0;

/** Ícono glass: cuadrado redondeado con degradado, brillo superior y glifo blanco. */
export function icon(name, colors = COLORS.sky, size = 56) {
  const [c1, c2] = colors;
  const id = `i${++uid}`;
  return `<svg class="ico" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">
    <defs>
      <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
      <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <filter id="${id}s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-color="#000" flood-opacity=".28"/></filter>
    </defs>
    <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#${id}g)"/>
    <rect x="2" y="2" width="60" height="30" rx="18" fill="url(#${id}h)"/>
    <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="17.25" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>
    <g filter="url(#${id}s)">${G[name] || ""}</g>
  </svg>`;
}

/** Glifo suelto (sin fondo), para botones e insignias pequeñas. */
export function glyph(name, size = 22, color = "#fff") {
  const body = (G[name] || "").replaceAll("#fff", color);
  return `<svg class="gly" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${body}</svg>`;
}


/** Retrato de un vecino del valle, con su sombrero o chullo (mismo estilo que el de Inti). */
export function portrait(L, size = 52) {
  const id = `p${++uid}`, skin = "#c58a5c", hair = L.age ? "#bdb6ac" : L.hair || "#1c120c";
  const hat = L.hat === "sombrero"
    ? `<ellipse cx="32" cy="22" rx="20" ry="4.5" fill="${L.hatColor}"/><path d="M22 22c0-9 3-13 10-13s10 4 10 13Z" fill="${L.hatColor}"/><rect x="22" y="17.5" width="20" height="3.5" fill="${L.band}"/>`
    : L.hat === "chullo"
      ? `<path d="M19 27c0-10 6-16 13-16s13 6 13 16Z" fill="${L.hatColor}"/><path d="M19.5 24h25" stroke="${L.accent}" stroke-width="2.6"/><path d="M20 20.5h24" stroke="${L.band}" stroke-width="2" stroke-dasharray="3 2"/><circle cx="32" cy="10" r="3.2" fill="${L.accent}"/>`
      : L.hat === "casco"
        ? `<path d="M19 27c0-9 6-14 13-14s13 5 13 14Z" fill="${L.hatColor}"/><rect x="17" y="25.5" width="30" height="3" rx="1.5" fill="${L.hatColor}"/>`
        : `<path d="M20 31c0-11 5-16 12-16s12 5 12 16c-3-5-7-7-12-7s-9 2-12 7Z" fill="${hair}"/>`;
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">
    <defs><clipPath id="${id}c"><circle cx="32" cy="32" r="30"/></clipPath></defs>
    <circle cx="32" cy="32" r="30" fill="${L.bg}"/>
    <g clip-path="url(#${id}c)">
      ${L.braids ? `<rect x="17" y="30" width="5" height="22" rx="2.5" fill="${hair}"/><rect x="42" y="30" width="5" height="22" rx="2.5" fill="${hair}"/>` : ""}
      <path d="M8 64c2-12 12-18 24-18s22 6 24 18Z" fill="${L.top}"/>
      ${L.shawl ? `<path d="M12 60c4-8 11-12 20-12s16 4 20 12" fill="none" stroke="${L.shawl}" stroke-width="6"/>` : `<path d="M14 56h36" stroke="${L.accent}" stroke-width="3"/>`}
      <ellipse cx="32" cy="34" rx="12" ry="13" fill="${skin}"/>
      <circle cx="27.5" cy="34" r="1.8" fill="#2b1a10"/><circle cx="36.5" cy="34" r="1.8" fill="#2b1a10"/>
      <path d="M27.5 40c2.6 2.4 6.4 2.4 9 0" stroke="#2b1a10" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      ${L.age ? `<path d="M28 38.6h8" stroke="#e5e0d8" stroke-width="2.2" stroke-linecap="round"/>` : ""}
      ${hat}
    </g>
    <circle cx="32" cy="32" r="30" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
  </svg>`;
}

/** Retrato de Inti, el guardián del río (chullo andino). */
export function avatar(size = 64) {
  const id = `a${++uid}`;
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">
    <defs>
      <linearGradient id="${id}bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#3b6cff"/></linearGradient>
      <clipPath id="${id}c"><circle cx="32" cy="32" r="30"/></clipPath>
    </defs>
    <circle cx="32" cy="32" r="30" fill="url(#${id}bg)"/>
    <g clip-path="url(#${id}c)">
      <path d="M8 64c2-12 12-18 24-18s22 6 24 18Z" fill="#c2410c"/>
      <path d="M14 56h36" stroke="#fbbf24" stroke-width="3"/><path d="M12 61h40" stroke="#16a34a" stroke-width="3"/>
      <ellipse cx="32" cy="34" rx="12" ry="13" fill="#b9774a"/>
      <circle cx="27.5" cy="34" r="1.8" fill="#2b1a10"/><circle cx="36.5" cy="34" r="1.8" fill="#2b1a10"/>
      <path d="M27.5 40c2.6 2.4 6.4 2.4 9 0" stroke="#2b1a10" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M19 31c0-11 6-18 13-18s13 7 13 18Z" fill="#7c3aed"/>
      <path d="M19.5 27h25" stroke="#fbbf24" stroke-width="2.6"/><path d="M20 23h24" stroke="#f472b6" stroke-width="2" stroke-dasharray="3 2"/>
      <path d="M19 30l-2 12 4-1 1-10ZM45 30l2 12-4-1-1-10Z" fill="#7c3aed"/>
      <circle cx="32" cy="11" r="3.4" fill="#fbbf24"/>
    </g>
    <circle cx="32" cy="32" r="30" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
  </svg>`;
}
