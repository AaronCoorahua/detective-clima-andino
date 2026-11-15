import * as THREE from "./vendor/three.module.js";
import { icon, glyph, avatar, portrait, COLORS } from "./icons.js";
import { t, vt, locale, toggleLang, onLang, applyStatic, getLang, unitT } from "./i18n.js";
import { initLab, openLab } from "./lab.js";
import { persona, personaLook, quechua } from "./personas.js";
import { makeCard } from "./card.js";
import { autoGloss } from "./glosario.js";
import { createAudio } from "./audio.js";
import { buildInti, buildCamelid, buildCondor, buildVizcacha, buildPuya, buildQuenua, buildTool, heartSprite, weave, buildVillager } from "./actors.js";
import { mergeGeometries, mergeVertices } from "./vendor/addons/utils/BufferGeometryUtils.js";

const CASE = window.CASE || { vars: [] };
// ---------------------------------------------------------------- textos del juego (ES / EN)
// Los textos compartidos con el explorador viven en i18n.js; aquí van los del mundo 3D.
const GT = {
  es: {
    intro: (p) => [
      "¡Hola, detective! Soy Inti, guardián del río Santa.",
      "Detrás de mí está la Cordillera Blanca. Sus glaciares dan agua a todo este valle.",
      "La gente dice que el río ya no es el mismo. ¿Será cierto o solo fueron años malos?",
      `La NASA mide este valle desde el espacio y dejó ${p.n} pistas a lo largo del río.`,
      "Toma este termómetro. Para medir en una pista tienes que llevar la herramienta en la mano.",
      "La brújula de arriba te marca el camino. Y explora: si ves un brillo dorado, acércate.",
    ],
    intro_zone: (p) => [
      "¡Hola, detective! Soy Inti, guardián del río.",
      "Hoy investigamos tu zona con los datos que cargaste desde NASA Giovanni.",
      `La NASA mide tu zona desde el espacio y dejó ${p.n} pistas a lo largo del río.`,
      "Toma este termómetro. Para medir en una pista tienes que llevar la herramienta en la mano.",
      "La brújula de arriba te marca el camino.",
    ],
    talk_first: "Mira la brújula de arriba: el ícono te marca hacia dónde ir y a cuántos metros.",
    talk_left: (p) => `¡Vas bien! Te falta${p.n > 1 ? "n" : ""} ${p.n} pista${p.n > 1 ? "s" : ""}.`,
    talk_gold: "Y si ves un brillo dorado, acércate: hay cosas por descubrir.",
    obj_inti: "Vuelve con Inti", obj_inti_hint: "Inti te espera para cerrar el caso.",
    obj_tool: (p) => `Busca ${p.the}`, obj_station: (p) => `Pista ${p.i} · ${p.station}`,
    obj_hint_tool: (p) => `Sigue el haz de luz. Al llegar, lleva ${p.the} en la mano para medir.`,
    obj_hint: "Sigue el haz de luz hasta la estación.",
    k_zone: "Pista · la brújula marca la zona", k_obj: "Objetivo · sigue la brújula",
    here: "aquí",
    p_equip: (p) => `Equipa ${p.the}`, p_measure: (p) => `Medir con ${p.the}`, p_need: (p) => `Necesitas ${p.the}`, p_take: (p) => `Tomar ${p.the}`,
    p_pet: (p) => `Acariciar a la ${p.a}`, p_bino: "Usar los binoculares", p_talk: (p) => `Hablar con ${p.name}`,
    k_new_tool: "Nueva herramienta", k_missing: "Te falta una herramienta", k_equip: "Llévala en la mano",
    equip_key: (p) => `Pulsa la tecla ${p.n} o haz clic en la barra de abajo.`, equip_touch: "Tócala en la barra de herramientas.",
    k_disc: (p) => `Descubrimiento ${p.n} de ${p.m} · +25`, k_seen: "Ya lo descubriste", v_thanks: "¡Gracias, detective! Ahora sí lo entiendo.",
    insp_key: "E · continuar", insp_touch: "Toca para continuar",
    bag: "Mochila", bag_tools: (p) => `Herramientas · ${p.n} de ${p.m}`, bag_disc: (p) => `Descubrimientos · ${p.n} de ${p.m}`,
    keep_exploring: "Sigue explorando el valle.", hot_empty: "Aún no la tienes",
    bino_key: "Arrastra para mirar · rueda del ratón para acercar · E para salir", bino_touch: "Arrastra para mirar · usa + y − para acercar", bino_exit: "Bajar los binoculares",
    measuring: (p) => `Midiendo con ${p.the}…`, measuring_sat: "Leyendo los datos del satélite…", comparing: (p) => `Comparando con ${p.n} años de datos de la NASA`,
    animals: { llama: "llama", alpaca: "alpaca" },
    zone_sign: "Datos de tu zona",
  },
  en: {
    intro: (p) => [
      "Hello, detective! I'm Inti, guardian of the Santa River.",
      "Behind me is the Cordillera Blanca. Its glaciers feed this whole valley.",
      "People say the river is not what it used to be. Is it true, or were they just bad years?",
      `NASA measures this valley from space and left ${p.n} clues along the river.`,
      "Take this thermometer. To measure at a clue you must hold the tool in your hand.",
      "The compass at the top shows the way. And explore: if you see a golden glow, go closer.",
    ],
    intro_zone: (p) => [
      "Hello, detective! I'm Inti, guardian of the river.",
      "Today we investigate your area with the data you loaded from NASA Giovanni.",
      `NASA measures your area from space and left ${p.n} clues along the river.`,
      "Take this thermometer. To measure at a clue you must hold the tool in your hand.",
      "The compass at the top shows the way.",
    ],
    talk_first: "Look at the compass at the top: the icon shows where to go and how many metres away.",
    talk_left: (p) => `Good job! ${p.n} clue${p.n > 1 ? "s" : ""} left.`,
    talk_gold: "And if you see a golden glow, go closer: there is a lot to discover.",
    obj_inti: "Go back to Inti", obj_inti_hint: "Inti is waiting to close the case.",
    obj_tool: (p) => `Find ${p.the}`, obj_station: (p) => `Clue ${p.i} · ${p.station}`,
    obj_hint_tool: (p) => `Follow the beam of light. When you arrive, hold ${p.the} to measure.`,
    obj_hint: "Follow the beam of light to the station.",
    k_zone: "Hint · the compass marks the area", k_obj: "Goal · follow the compass",
    here: "here",
    p_equip: (p) => `Equip ${p.the}`, p_measure: (p) => `Measure with ${p.the}`, p_need: (p) => `You need ${p.the}`, p_take: (p) => `Take ${p.the}`,
    p_pet: (p) => `Pet the ${p.a}`, p_bino: "Use the binoculars", p_talk: (p) => `Talk to ${p.name}`,
    k_new_tool: "New tool", k_missing: "A tool is missing", k_equip: "Hold it in your hand",
    equip_key: (p) => `Press key ${p.n} or click the bar below.`, equip_touch: "Tap it in the tool bar.",
    k_disc: (p) => `Discovery ${p.n} of ${p.m} · +25`, k_seen: "Already discovered", v_thanks: "Thank you, detective! Now I get it.",
    insp_key: "E · continue", insp_touch: "Tap to continue",
    bag: "Backpack", bag_tools: (p) => `Tools · ${p.n} of ${p.m}`, bag_disc: (p) => `Discoveries · ${p.n} of ${p.m}`,
    keep_exploring: "Keep exploring the valley.", hot_empty: "You don't have it yet",
    bino_key: "Drag to look · mouse wheel to zoom · E to leave", bino_touch: "Drag to look · use + and − to zoom", bino_exit: "Lower the binoculars",
    measuring: (p) => `Measuring with ${p.the}…`, measuring_sat: "Reading the satellite data…", comparing: (p) => `Comparing with ${p.n} years of NASA data`,
    animals: { llama: "llama", alpaca: "alpaca" },
    zone_sign: "Your area data",
  },
};
const g = (k, p) => { const L = GT[getLang()] || GT.es, v = L[k] ?? GT.es[k] ?? k; return typeof v === "function" ? v(p || {}) : v; };
const tr = (o) => (o && typeof o === "object" ? o[getLang()] ?? o.es : o);   // { es, en } -> texto del idioma actual

const VARS = CASE.vars;
const $ = (id) => document.getElementById(id);

// =====================================================================
// Ruido y relieve del valle (Cordillera Blanca al este, Negra al oeste)
// =====================================================================
function hash(i, j) {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vnoise(x, z) {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z) {
  let s = 0, a = 0.5, f = 1;
  for (let o = 0; o < 5; o++) { s += a * vnoise(x * f, z * f); f *= 2; a *= 0.5; }
  return s;
}
function ridged(x, z) {
  let s = 0, a = 0.55, f = 1, w = 1;
  for (let o = 0; o < 5; o++) {
    let n = 1 - Math.abs(vnoise(x * f + 11.3, z * f - 4.7) * 2 - 1);
    n *= n; n *= w; w = Math.min(1, n * 1.6);
    s += a * n; f *= 2.1; a *= 0.5;
  }
  return s;
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

const Z_MIN = -190, Z_MAX = 190;
const riverX = (z) => Math.sin(z * 0.012) * 18 + Math.sin(z * 0.031 + 1) * 5;
const riverDX = (z) => Math.cos(z * 0.012) * 0.216 + Math.cos(z * 0.031 + 1) * 0.155;
const floorY = (z) => 6 + (z - Z_MIN) * 0.015;

// Anchura del fondo del valle a cada lado del río: se abre en la pampa de las llamas,
// la quebrada de las queñuas, el pueblo y la terraza de la caseta.
const bump = (z, a, b, m = 14) => smooth(a - m, a, z) * (1 - smooth(b, b + m, z));
const eastW = (z) => 13 + 30 * bump(z, 52, 110) + 34 * bump(z, -12, 30);
const westW = (z) => 13 + 26 * smooth(118, 134, z) * (1 - smooth(182, 196, z)) + 22 * bump(z, -92, -56);

// Huascarán: el macizo más alto, con sus dos cumbres (Sur, la mayor, y Norte), frente al mirador
const HUAS = { x: Math.sin(166 * 0.012) * 18 + Math.sin(166 * 0.031 + 1) * 5 + 104, z: 166 };
function huascaran(x, z) {
  const dS = Math.hypot(x - HUAS.x, z - (HUAS.z + 9)), dN = Math.hypot(x - HUAS.x - 3, z - (HUAS.z - 10)), dc = Math.hypot(x - HUAS.x, z - HUAS.z);
  const peak = (d, h, r) => h * Math.pow(Math.max(0, 1 - d / r), 1.6);
  return Math.max(peak(dS, 82, 46), peak(dN, 70, 40)) + peak(dc, 28, 80);
}

function terrainH0(x, z) {
  const d = x - riverX(z), ad = Math.abs(d), f = floorY(z);
  let h = f + ad * 0.08 + fbm(x * 0.05, z * 0.05) * 1.4 * smooth(4, 12, ad);
  h -= 1.7 * Math.exp(-(d * d) / 18);
  if (d > 0) {
    const e0 = eastW(z), t = smooth(e0, e0 + 49, d);
    h += huascaran(x, z);
    h += t * (26 + 52 * ridged(x * 0.017, z * 0.017) + 9 * fbm(x * 0.06, z * 0.06));
  } else {
    const w0 = westW(z), t = smooth(w0, w0 + 42, -d);
    h += t * (12 + 17 * fbm(x * 0.025 + 7, z * 0.025));
  }
  h += smooth(198, 300, z) * (58 + 30 * fbm(x * 0.03 + 2, z * 0.03)) * (0.6 + 0.4 * smooth(0, 30, ad));
  return h;
}
// Laguna de origen glaciar en la ladera este: cuenco con su morrena (dique de piedras) del lado del valle
const LAKE = (() => { const z = -40, x = riverX(z) + 37; return { x, z, R: 8, rim: terrainH0(x, z) + 0.3 }; })();
function terrainH(x, z) {
  let h = terrainH0(x, z);
  const dl = Math.hypot(x - LAKE.x, z - LAKE.z);
  if (dl < LAKE.R) h = LAKE.rim - 2.2 * (1 - (dl / LAKE.R) ** 2);
  else if (dl < LAKE.R + 12) h = lerp(h, LAKE.rim, smooth(LAKE.R + 12, LAKE.R, dl));
  return h;
}
const WATER = (z) => floorY(z) - 0.75;

// Altitud real aproximada: el fondo del valle ≈ 3 300 m y las cumbres ≈ 6 700 m.
const toAlt = (y) => 3000 + y * 38;
const BASE_SNOW = 5000; // línea de nieve de referencia (m)

// =====================================================================
// Escena, cielo panorámico, luz y sombras
// =====================================================================
const canvas = $("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// Carga con barra de progreso (texturas, cielo y personaje)
const manager = new THREE.LoadingManager();
let loaded = false;
manager.onProgress = (_u, done, total) => {
  const pct = Math.round((done / Math.max(1, total)) * 100);
  const bar = $("loadBar"); if (bar) bar.style.width = `${pct}%`;
  const txt = $("loadTxt"); if (txt) txt.textContent = `Preparando el valle… ${pct}%`;
};
const ready = () => {
  if (loaded) return; loaded = true;
  $("loadBox")?.classList.add("hidden");
  $("startBtn").disabled = false; $("startBtn").classList.remove("hidden");
};
manager.onLoad = ready;
manager.onError = () => setTimeout(ready, 1500);
setTimeout(ready, 20000);   // nunca bloquear el juego si algo tarda demasiado
const texLoader = new THREE.TextureLoader(manager);

const scene = new THREE.Scene();
const FOG = new THREE.Color("#a9b6c9");
scene.fog = new THREE.Fog(FOG, 130, 560);
scene.background = new THREE.Color("#9fb6d4");
const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 2400);
camera.rotation.order = "YXZ";

scene.add(new THREE.HemisphereLight("#dcefff", "#5a4a38", 0.5));
const sun = new THREE.DirectionalLight("#fff0d8", 2.7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 480 });
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.5;
scene.add(sun, sun.target);
const SUN_DIR = new THREE.Vector3(-0.5, 0.78, 0.38).normalize();
function updateSun(cx, cz) {
  sun.target.position.set(cx, terrainH(cx, cz), cz);
  sun.position.copy(sun.target.position).addScaledVector(SUN_DIR, 220);
}

// Cielo: foto panorámica de 360° (proyección equirectangular) que envuelve toda la escena
const pmrem = new THREE.PMREMGenerator(renderer);
texLoader.load("assets/sky.jpg", (t) => {
  t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  scene.background = t;
  scene.environment = pmrem.fromEquirectangular(t).texture;
});

function tex(name, srgb = true) {
  const t = texLoader.load(`assets/tex/${name}.jpg`);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}
const TX = {
  grass: tex("grass"), dry: tex("dry"), rock: tex("rock"), rockN: tex("rock_n", false), snow: tex("snow"),
  wall: tex("wall"), wallN: tex("wall_n", false), roof: tex("roof"), roofN: tex("roof_n", false),
  bark: tex("bark"), barkN: tex("bark_n", false),
};

// ---------- terreno con texturas fotográficas mezcladas por altura y pendiente ----------
const TW = 600, TZ0 = -320, TZ1 = 360, TL = TZ1 - TZ0, SX = 330, SZ = 380;
const tGeo = new THREE.PlaneGeometry(TW, TL, SX, SZ);
tGeo.rotateX(-Math.PI / 2);
tGeo.translate(0, 0, (TZ0 + TZ1) / 2);
const pos = tGeo.attributes.position;
for (let i = 0; i < pos.count; i++) pos.setY(i, terrainH(pos.getX(i), pos.getZ(i)));
tGeo.computeVertexNormals();
const tint = new Float32Array(pos.count * 3), wts = new Float32Array(pos.count * 4);
tGeo.setAttribute("color", new THREE.BufferAttribute(tint, 3));
tGeo.setAttribute("aW", new THREE.BufferAttribute(wts, 4));

const terrainMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, envMapIntensity: 0.55 });
terrainMat.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, { tGrass: { value: TX.grass }, tDry: { value: TX.dry }, tRock: { value: TX.rock }, tSnow: { value: TX.snow } });
  sh.vertexShader = sh.vertexShader
    .replace("#include <common>", "#include <common>\nattribute vec4 aW; varying vec4 vW; varying vec3 vWP; varying vec3 vWN;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvW = aW; vWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);");
  sh.fragmentShader = sh.fragmentShader
    .replace("#include <common>", `#include <common>
      uniform sampler2D tGrass; uniform sampler2D tDry; uniform sampler2D tRock; uniform sampler2D tSnow;
      varying vec4 vW; varying vec3 vWP; varying vec3 vWN;
      vec3 tri(sampler2D t, vec3 p, vec3 n){ vec3 b = pow(abs(n), vec3(4.0)); b /= (b.x + b.y + b.z);
        return texture2D(t, p.zy).rgb * b.x + texture2D(t, p.xz).rgb * b.y + texture2D(t, p.xy).rgb * b.z; }`)
    .replace("#include <map_fragment>", `
      vec4 w = vW / max(1e-4, vW.x + vW.y + vW.z + vW.w);
      vec2 u1 = vWP.xz * 0.06, u2 = vWP.xz * 0.011;
      vec3 cg = mix(texture2D(tGrass, u1).rgb, texture2D(tGrass, u2).rgb, 0.5) * 1.15;
      vec3 cd = mix(texture2D(tDry, u1 * 1.4).rgb, texture2D(tDry, u2).rgb, 0.45);
      vec3 cr = mix(tri(tRock, vWP * 0.05, vWN), tri(tRock, vWP * 0.012, vWN), 0.4);
      vec3 cs = texture2D(tSnow, vWP.xz * 0.04).rgb * 1.08;
      diffuseColor.rgb *= cg * w.x + cd * w.y + cr * w.z + cs * w.w;`);
};
const terrain = new THREE.Mesh(tGeo, terrainMat);
terrain.receiveShadow = true;
scene.add(terrain);

const noiseCache = new Float32Array(pos.count);
for (let i = 0; i < pos.count; i++) noiseCache[i] = fbm(pos.getX(i) * 0.08 + 3, pos.getZ(i) * 0.08);
// Con datos de otra zona el paisaje se adapta a su clima medio, comparado con la cuenca del Santa:
// nieve según la temperatura, suelo según la lluvia y caudal según el agua subterránea o la escorrentía.
const ZCLIM = (() => {
  if (!window.ZONE || !window.CASE_DEFAULT) return null;
  const m = (vars, id) => { const v = vars.find((q) => q.id === id); return v && v.annual && v.annual.length ? v.annual.reduce((a, q) => a + q[1], 0) / v.annual.length : null; };
  const Z = window.CASE.vars, S = window.CASE_DEFAULT.vars, r = (id) => { const a = m(Z, id), b = m(S, id); return a != null && b ? a / b : null; };
  const tz = m(Z, "temp"), ts = m(S, "temp");
  return { dT: tz != null && ts != null ? tz - ts : 0, rain: r("rain"), water: r("ground") ?? r("runoff") ?? r("rain") };
})();
const SNOW0 = BASE_SNOW + (ZCLIM ? Math.max(-600, Math.min(4000, ZCLIM.dT * 154)) : 0);   // ~154 m por °C
const BASE_DRY = ZCLIM && ZCLIM.rain != null ? Math.max(0, Math.min(0.9, (1 - ZCLIM.rain) * 1.1)) : 0;
const RIVER_K = ZCLIM && ZCLIM.water != null ? Math.max(0.45, Math.min(1.25, Math.pow(ZCLIM.water, 0.5))) : 1;
let snowAlt = SNOW0;
let dryness = BASE_DRY;   // 0 = época de lluvias, 1 = época seca (pasto amarillento)

let lastPaint = "";
function paintTerrain() {
  const key = `${snowAlt.toFixed(1)}|${dryness}`; if (key === lastPaint) return; lastPaint = key;
  const nrm = tGeo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const alt = toAlt(y), n = noiseCache[i], steep = 1 - nrm.getY(i), ad = Math.abs(x - riverX(z));
    const dryT = smooth(3500, 4150, alt + (n - 0.5) * 300);
    let g = 1 - dryT, d = dryT, r = Math.max(smooth(4300, 4800, alt), smooth(0.36, 0.6, steep)), s = 0;
    g *= 1 - r; d *= 1 - r;
    { const gs = g * dryness; g -= gs; d += gs; }
    if (ad < 5 && y < WATER(z) + 1.0) { g = 0; d = 0.45; r = 0.55; }          // orilla pedregosa
    let tr = 1 + (n - 0.5) * 0.28, tg = tr, tb = tr;
    const line = snowAlt + (n - 0.5) * 260, base = SNOW0 + (n - 0.5) * 260;
    if (alt > line) { s = steep > 0.72 ? 0.45 : 1; r = 1 - s; g = d = 0; tr = tg = tb = 1; }
    else if (alt > base) { g = d = 0; r = 1; tr = 1.35; tg = 0.7; tb = 0.42; }  // nieve perdida
    else if (alt > line - 80) { s = 0.35; }
    wts.set([g, d, r, s], i * 4);
    tint[i * 3] = tr; tint[i * 3 + 1] = tg; tint[i * 3 + 2] = tb;
  }
  tGeo.attributes.aW.needsUpdate = true;
  tGeo.attributes.color.needsUpdate = true;
}
paintTerrain();

// ---------- río (refleja el cielo) ----------
let riverMesh = null, riverParams = null;
const waterTex = (() => {
  const c = document.createElement("canvas"); c.width = 64; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#2c6874"; g.fillRect(0, 0, 64, 256);
  for (let k = 0; k < 90; k++) {
    g.fillStyle = `rgba(220,245,250,${0.04 + Math.random() * 0.12})`;
    g.fillRect(Math.random() * 64, Math.random() * 256, 2 + Math.random() * 16, 1 + Math.random() * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 30); t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();
{
  const z0 = TZ0, z1 = 250, seg = 420, half = 4.6, verts = [], uvs = [], idx = [];
  for (let k = 0; k <= seg; k++) {
    const z = z0 + ((z1 - z0) * k) / seg, x = riverX(z), y = WATER(z);
    verts.push(x - half, y, z, x + half, y, z); uvs.push(0, k / seg, 1, k / seg);
    if (k < seg) { const a = k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx); g.computeVertexNormals();
  riverParams = { z0, z1, seg, half };
  const water = riverMesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: waterTex, color: "#b9dfe6", roughness: 0.06, metalness: 0.1,
    transparent: true, opacity: 0.9, envMapIntensity: 1.3 }));
  water.receiveShadow = true;
  scene.add(water);
}
// El río puede ensancharse o secarse (máquina del tiempo, época seca y datos de otra zona)
function setRiver(wf, drop) {
  if (!riverMesh) return;
  const p = riverMesh.geometry.attributes.position, { z0, z1, seg, half } = riverParams;
  for (let k = 0; k <= seg; k++) {
    const z = z0 + ((z1 - z0) * k) / seg, x = riverX(z), y = WATER(z) - drop, h = half * wf * RIVER_K;
    p.setXYZ(k * 2, x - h, y, z); p.setXYZ(k * 2 + 1, x + h, y, z);
  }
  p.needsUpdate = true; riverMesh.geometry.computeBoundingSphere();
}
if (RIVER_K !== 1) setRiver(1, (1 - Math.min(1, RIVER_K)) * 0.6);

// ---------- vegetación, rocas y pueblo ----------
function displace(geo, amt, freq, seed = 0, soft = false) {
  if (soft) { geo.deleteAttribute("uv"); geo.deleteAttribute("normal"); geo = mergeVertices(geo); }
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (vnoise(x * freq + seed, z * freq + y * freq) - 0.5) * amt;
    p.setXYZ(i, x * k, y * (1 + (k - 1) * 0.5), z * k);
  }
  geo.computeVertexNormals();
  return geo;
}
function eucalyptus() {   // copa alta y suelta, típica del valle de Huaraz
  const parts = [];
  [[0, 8.6, 0, 2.3], [1.4, 7.6, 0.6, 1.8], [-1.3, 7.8, -0.5, 1.9], [0.4, 10.2, -0.6, 1.7], [-0.6, 9.6, 1.1, 1.6], [1.0, 6.4, -1.0, 1.4], [-1.1, 6.6, 1.0, 1.3]]
    .forEach(([x, y, z, r], k) => { const b = displace(new THREE.IcosahedronGeometry(r, 3), 0.5, 1.1, k * 3.1, true); b.translate(x, y, z); parts.push(b); });
  return mergeGeometries(parts);
}
function pine() {         // pino de reforestación, por pisos
  const parts = [];
  [[3.0, 2.2, 3.4], [4.6, 1.8, 3.0], [6.0, 1.4, 2.6], [7.2, 1.0, 2.2], [8.2, 0.6, 1.8]]
    .forEach(([y, r, h], k) => { const c = displace(new THREE.ConeGeometry(r, h, 14, 3), 0.3, 1.6, k * 2.3, true); c.translate(0, y, 0); parts.push(c); });
  return mergeGeometries(parts);
}
function rockGeo() { return displace(new THREE.IcosahedronGeometry(1, 2), 0.55, 1.3, 4.2); }
function ichuTuft() {     // mata de ichu: hojas finas y largas que se abren desde la base
  const parts = [];
  for (let k = 0; k < 9; k++) {
    const blade = new THREE.ConeGeometry(0.05, 0.95 + (k % 3) * 0.15, 4).translate(0, 0.48, 0);
    blade.rotateZ(0.25 + (k % 4) * 0.08); blade.rotateY((k / 9) * Math.PI * 2);
    parts.push(blade);
  }
  return mergeGeometries(parts);
}

function scatter() {
  const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const bark = new THREE.MeshStandardMaterial({ map: TX.bark, normalMap: TX.barkN, roughness: 0.9 });
  const leaf = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85 });
  const N = { euc: 240, pine: 170, rock: 170, ichu: 900 };
  const mk = (geo, mat, n, shadow = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = shadow; m.receiveShadow = true; return m; };
  const eTrunk = mk(new THREE.CylinderGeometry(0.2, 0.42, 8, 7, 3).translate(0, 4, 0), bark, N.euc);
  const eCrown = mk(eucalyptus(), leaf, N.euc);
  const pTrunk = mk(new THREE.CylinderGeometry(0.14, 0.28, 4, 6).translate(0, 2, 0), bark, N.pine);
  const pCrown = mk(pine(), leaf, N.pine);
  const rockMat = new THREE.MeshStandardMaterial({ map: TX.rock, normalMap: TX.rockN, roughness: 0.95, color: "#f2ede6" });
  const rocks = mk(rockGeo(), rockMat, N.rock);
  const ichu = mk(ichuTuft(), new THREE.MeshStandardMaterial({ color: "#c7b06a", roughness: 1 }), N.ichu, false);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
  const n = { euc: 0, pine: 0, rock: 0, ichu: 0 };
  const free = (x, z) => !KEEP_CLEAR.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);
  for (let k = 0; k < 20000 && (n.euc < N.euc || n.pine < N.pine || n.rock < N.rock || n.ichu < N.ichu); k++) {
    const z = lerp(Z_MIN - 60, Z_MAX + 40, rnd()), d = (rnd() * 2 - 1) * 70, x = riverX(z) + d, y = terrainH(x, z), alt = toAlt(y);
    if (Math.abs(d) < 11 || !free(x, z)) continue;
    const roll = rnd();
    if (alt < 3750 && Math.abs(d) < 45 && roll < 0.45 && n.euc < N.euc) {
      const sc = 0.75 + rnd() * 0.6; q.setFromAxisAngle(up, rnd() * 6.28);
      m.compose(p.set(x, y - 0.2, z), q, s.set(sc, sc * (0.9 + rnd() * 0.35), sc));
      eTrunk.setMatrixAt(n.euc, m); eCrown.setMatrixAt(n.euc, m); addCircle(x, z, 0.45 * sc);
      eCrown.setColorAt(n.euc, col.setHSL(0.25 + rnd() * 0.06, 0.32 + rnd() * 0.12, 0.11 + rnd() * 0.05)); n.euc++;
    } else if (alt < 4000 && roll < 0.7 && n.pine < N.pine) {
      const sc = 0.7 + rnd() * 0.55; q.setFromAxisAngle(up, rnd() * 6.28);
      m.compose(p.set(x, y - 0.2, z), q, s.set(sc, sc, sc));
      pTrunk.setMatrixAt(n.pine, m); pCrown.setMatrixAt(n.pine, m); addCircle(x, z, 0.35 * sc);
      pCrown.setColorAt(n.pine, col.setHSL(0.3 + rnd() * 0.04, 0.38, 0.1 + rnd() * 0.04)); n.pine++;
    } else if (alt > 3700 && alt < 4700 && roll < 0.92 && n.ichu < N.ichu) {   // ichu: paja de la puna
      const sc = 0.6 + rnd() * 0.8; q.setFromAxisAngle(up, rnd() * 6.28);
      m.compose(p.set(x, y - 0.1, z), q, s.set(sc, sc * (0.8 + rnd() * 0.6), sc)); ichu.setMatrixAt(n.ichu++, m);
    } else if (n.rock < N.rock && alt < 4200 && Math.abs(d) < 45) {
      const sc = 0.4 + rnd() * 1.6; q.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 6, rnd() * 3));
      m.compose(p.set(x, y + sc * 0.15, z), q, s.set(sc * 1.4, sc * 0.8, sc * 1.1)); rocks.setMatrixAt(n.rock++, m); addCircle(x, z, sc * 1.15);
    }
  }
  eTrunk.count = eCrown.count = n.euc; pTrunk.count = pCrown.count = n.pine; rocks.count = n.rock; ichu.count = n.ichu;
  scene.add(eTrunk, eCrown, pTrunk, pCrown, rocks, ichu);
  HOUSES.forEach((h) => scene.add(h));
}

// Casas andinas de adobe: zócalo de piedra, techo de tejas a dos aguas, puerta y ventanas
function scaleBoxUV(geo, w, h, d, tile) {
  const uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile); }
  return geo;
}
function gableRoof(w, d, rh, o) {
  const x0 = -w / 2 - o, x1 = w / 2 + o, z0 = -d / 2 - o, z1 = d / 2 + o, sl = Math.hypot(d / 2 + o, rh);
  const P = [], U = [];
  const quad = (a, b, c, e, len) => { P.push(...a, ...b, ...c, ...a, ...c, ...e); U.push(0, 0, (x1 - x0) / 2.2, 0, (x1 - x0) / 2.2, len / 2.2, 0, 0, (x1 - x0) / 2.2, len / 2.2, 0, len / 2.2); };
  quad([x0, 0, z1], [x1, 0, z1], [x1, rh, 0], [x0, rh, 0], sl);
  quad([x1, 0, z0], [x0, 0, z0], [x0, rh, 0], [x1, rh, 0], sl);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
  g.computeVertexNormals(); return g;
}
function gableEnds(w, d, rh) {
  const P = [-w / 2, 0, -d / 2, -w / 2, 0, d / 2, -w / 2, rh, 0, w / 2, 0, d / 2, w / 2, 0, -d / 2, w / 2, rh, 0];
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, d / 2.5, 0, d / 5, rh / 2.5, 0, 0, d / 2.5, 0, d / 5, rh / 2.5], 2));
  g.computeVertexNormals(); return g;
}
const HOUSES = [];
function buildHouses() {
  const rnd = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const roofM = new THREE.MeshStandardMaterial({ map: TX.roof, normalMap: TX.roofN, roughness: 0.8, color: "#e9b9a0", side: THREE.DoubleSide });
  const stoneM = new THREE.MeshStandardMaterial({ map: TX.rock, normalMap: TX.rockN, roughness: 0.95, color: "#f4efe8" });
  const woodM = new THREE.MeshStandardMaterial({ color: "#5b3a24", roughness: 0.8 });
  const frameM = new THREE.MeshStandardMaterial({ color: "#2f5f8a", roughness: 0.6 });
  const glassM = new THREE.MeshStandardMaterial({ color: "#1b2533", roughness: 0.2, metalness: 0.3 });
  const tints = ["#f3ece0", "#e9d2b4", "#f6f1ea", "#dcc0a0", "#efe3cf"];
  const spots = [];
  for (let k = 0; k < 15; k++) spots.push([136 + k * 2.9 + rnd() * 1.0, -(16 + (k % 3) * 8.5 + rnd() * 2)]);
  for (const [z, off] of spots) {
    const x = riverX(z) + off, w = 4 + rnd() * 2.2, d = 4 + rnd() * 1.6, two = rnd() < 0.35, h = two ? 5.2 : 2.8;
    const corners = [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].map(([a, b]) => terrainH(x + b, z + a));
    const y0 = Math.min(...corners) - 0.1, lift = Math.max(...corners) - y0;
    const g = new THREE.Group();
    const wallM = new THREE.MeshStandardMaterial({ map: TX.wall, normalMap: TX.wallN, roughness: 0.92, side: THREE.DoubleSide, color: tints[Math.floor(rnd() * tints.length)] });
    const plinthH = 0.55 + lift;
    const zocM = new THREE.MeshStandardMaterial({ map: TX.wall, normalMap: TX.wallN, roughness: 0.9, color: ["#9b4a32", "#2f5f8a", "#6b4a2f"][Math.floor(rnd() * 3)] });
    const plinth = new THREE.Mesh(scaleBoxUV(new THREE.BoxGeometry(w + 0.12, plinthH, d + 0.12), w, plinthH, d, 1.6), zocM); plinth.position.y = plinthH / 2;
    const walls = new THREE.Mesh(scaleBoxUV(new THREE.BoxGeometry(w, h, d), w, h, d, 2.4), wallM); walls.position.y = plinthH + h / 2 - 0.05;
    const rh = 1.1 + rnd() * 0.5;
    const roof = new THREE.Mesh(gableRoof(w, d, rh, 0.5), roofM); roof.position.y = plinthH + h - 0.05;
    const ends = new THREE.Mesh(gableEnds(w, d, rh), wallM); ends.position.y = roof.position.y;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.95, 0.1), woodM); door.position.set(-w * 0.18, plinthH + 0.97, d / 2 + 0.04);
    g.add(plinth, walls, roof, ends, door);
    const win = (wx, wy) => {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.08), frameM); f.position.set(wx, wy, d / 2 + 0.04);
      const gl = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.1), glassM); gl.position.set(wx, wy, d / 2 + 0.05);
      g.add(f, gl);
    };
    win(w * 0.22, plinthH + 1.45);
    if (two) {
      win(-w * 0.18, plinthH + 3.9); win(w * 0.22, plinthH + 3.9);
      const balc = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 0.14, 0.9), woodM); balc.position.set(0, plinthH + 2.95, d / 2 + 0.45);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 0.1, 0.1), woodM); rail.position.set(0, plinthH + 3.85, d / 2 + 0.85);
      g.add(balc, rail);
      for (let b = -3; b <= 3; b++) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), woodM); post.position.set(b * w * 0.1, plinthH + 3.4, d / 2 + 0.85); g.add(post); }
    }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    g.position.set(x, y0, z);
    g.rotation.y = Math.PI / 2 + (rnd() - 0.5) * 0.25;   // la fachada mira al río
    addBox(x, z, w / 2 + 0.15, d / 2 + 0.15, g.rotation.y);
    HOUSES.push(g);
  }
}

// =====================================================================
// Inti, el guardián del río (personaje ilustrado)
// =====================================================================
const INTI = buildInti();
const inti = INTI.group;
{
  const z = 168, x = riverX(z) + 7;
  inti.position.set(x, terrainH(x, z), z);
  inti.scale.setScalar(1.15); INTI.headTop *= 1.15;
  scene.add(inti);
}
const clouds = [];

// =====================================================================
// Colisiones y superficies caminables (puente, pisos de las casas)
// =====================================================================
const CELL = 10, GRID = new Map(), FLOORS = [], DYN = [];
const cellKey = (i, j) => (i * 73856093) ^ (j * 19349663);
function gridAdd(o, x, z, r) {
  for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++)
    for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
      const k = cellKey(i, j); if (!GRID.has(k)) GRID.set(k, []); GRID.get(k).push(o);
    }
}
function addCircle(x, z, r) { gridAdd({ x, z, r }, x, z, r); }
function addBox(cx, cz, hw, hd, rot) { gridAdd({ cx, cz, hw, hd, c: Math.cos(rot), s: Math.sin(rot), box: true }, cx, cz, Math.hypot(hw, hd)); }
function addFloor(cx, cz, hw, hd, rot, y) { FLOORS.push({ cx, cz, hw, hd, c: Math.cos(rot), s: Math.sin(rot), y }); }
const toLocal = (o, x, z) => { const dx = x - o.cx, dz = z - o.cz; return [dx * o.c - dz * o.s, dx * o.s + dz * o.c]; };
const insideBox = (o, x, z, m = 0) => { const [lx, lz] = toLocal(o, x, z); return Math.abs(lx) <= o.hw + m && Math.abs(lz) <= o.hd + m; };
function floorAt(x, z) { let y = -Infinity; for (const f of FLOORS) if (insideBox(f, x, z)) y = Math.max(y, f.y); return y; }
function groundHeight(x, z) { return Math.max(terrainH(x, z), floorAt(x, z)); }
// local -> mundo para un objeto girado en Y
const toWorld = (x, z, rot, lx, lz) => [x + lx * Math.cos(rot) + lz * Math.sin(rot), z - lx * Math.sin(rot) + lz * Math.cos(rot)];
function collide(p, r) {
  const list = GRID.get(cellKey(Math.floor(p.x / CELL), Math.floor(p.z / CELL)));
  for (const o of list ? list.concat(DYN) : DYN) {
    if (o.box) {
      const [lx, lz] = toLocal(o, p.x, p.z);
      const qx = clamp(lx, -o.hw, o.hw), qz = clamp(lz, -o.hd, o.hd);
      const dx = lx - qx, dz = lz - qz, d = Math.hypot(dx, dz);
      if (d >= r) continue;
      let px, pz;
      if (d > 1e-5) { px = (dx / d) * (r - d); pz = (dz / d) * (r - d); }
      else { const ox = o.hw - Math.abs(lx), oz = o.hd - Math.abs(lz); if (ox < oz) { px = Math.sign(lx || 1) * (ox + r); pz = 0; } else { px = 0; pz = Math.sign(lz || 1) * (oz + r); } }
      p.x += px * o.c + pz * o.s; p.z += -px * o.s + pz * o.c;
    } else {
      const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), m = o.r + r;
      if (d < m && d > 1e-5) { p.x += (dx / d) * (m - d); p.z += (dz / d) * (m - d); }
    }
  }
}

// =====================================================================
// Casas que se pueden abrir: paredes huecas, puerta automática e interior
// =====================================================================
function pictureTexture() {   // dibujo: el mismo nevado antes y ahora
  const c = document.createElement("canvas"); c.width = 512; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#6b4a2f"; g.fillRect(0, 0, 512, 256);
  [[16, 1990, 0.62], [264, 2024, 0.32]].forEach(([x0, year, cap]) => {
    const sky = g.createLinearGradient(0, 16, 0, 220); sky.addColorStop(0, "#7fb4e6"); sky.addColorStop(1, "#d8e8f5");
    g.fillStyle = sky; g.fillRect(x0, 16, 232, 200);
    g.fillStyle = "#7a6a5c"; g.beginPath(); g.moveTo(x0, 216); g.lineTo(x0 + 116, 46); g.lineTo(x0 + 232, 216); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(x0 + 116, 46);
    g.lineTo(x0 + 116 - 116 * cap, 46 + 170 * cap); g.lineTo(x0 + 116 + 116 * cap, 46 + 170 * cap); g.fill();
    g.fillStyle = "#5c8a3a"; g.fillRect(x0, 200, 232, 16);
    g.fillStyle = "#1b1b1b"; g.font = "bold 26px Inter, sans-serif"; g.fillText(String(year), x0 + 10, 244);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const OPEN_HOUSES = [];
function signTexture(line1, line2) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#6f4728"; g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`; g.fillRect(0, Math.random() * 256, 512, 2); }
  g.strokeStyle = "#f2e2c0"; g.lineWidth = 8; g.strokeRect(14, 14, 484, 228);
  g.textAlign = "center"; g.fillStyle = "#fff6e0"; g.font = "bold 54px 'Space Grotesk', Inter, sans-serif"; g.fillText(line1, 256, 112, 450);
  g.fillStyle = "#ffd166"; g.font = "bold 44px 'Space Grotesk', Inter, sans-serif"; g.fillText(line2, 256, 190, 450);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function screenTexture() {   // pantalla de la caseta: temperatura anual real del valle (MERRA-2)
  const c = document.createElement("canvas"); c.width = 512; c.height = 300;
  const g = c.getContext("2d");
  g.fillStyle = "#0b1626"; g.fillRect(0, 0, 512, 300);
  g.fillStyle = "#7dd3fc"; g.font = "bold 24px Inter, sans-serif"; g.fillText("Temperatura del valle · NASA", 22, 38);
  const v = VARS.find((x) => x.id === "temp");
  if (v) {
    const pts = v.annual, ys = pts.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
    const X = (i) => 30 + (i / (pts.length - 1)) * 452, Y = (y) => 250 - ((y - lo) / (hi - lo)) * 170;
    g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 1;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(30, 80 + k * 56); g.lineTo(482, 80 + k * 56); g.stroke(); }
    g.strokeStyle = "#ff7a59"; g.lineWidth = 4; g.lineJoin = "round"; g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(X(i), Y(p[1])) : g.moveTo(X(i), Y(p[1])))); g.stroke();
    g.fillStyle = "#cbd5e1"; g.font = "20px Inter, sans-serif"; g.fillText(String(v.start), 30, 284); g.textAlign = "right"; g.fillText(String(v.end), 482, 284);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function buildOpenHouse({ x, z, rot, w = 6, d = 5, h = 2.7, wall = "#f4efe6", zoc = "#9b4a32", name, disc, sign, kind = "home" }) {
  const T = 0.18, doorX = -w * 0.15, doorW = 1.3, doorH = 2.1;
  const L2W = (lx, lz) => toWorld(x, z, rot, lx, lz);
  const groundAt = (lx, lz) => terrainH(...L2W(lx, lz));
  const corners = [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].map(([a, b]) => groundAt(a, b));
  const floorY = Math.max(...corners) + 0.22, low = Math.min(...corners) - 0.3;
  const W3 = (lx, ly, lz) => { const [wx, wz] = L2W(lx, lz); return new THREE.Vector3(wx, floorY + ly, wz); };
  const g = new THREE.Group(); g.position.set(x, floorY, z); g.rotation.y = rot;
  const wallM = new THREE.MeshStandardMaterial({ map: TX.wall, normalMap: TX.wallN, roughness: 0.92, color: wall, side: THREE.DoubleSide });
  const zocM = new THREE.MeshStandardMaterial({ map: TX.wall, normalMap: TX.wallN, roughness: 0.9, color: zoc });
  const stone = new THREE.MeshStandardMaterial({ map: TX.rock, normalMap: TX.rockN, roughness: 0.95, color: "#e2dacf" });
  const wood = new THREE.MeshStandardMaterial({ color: "#7a5032", roughness: 0.8 }), darkWood = new THREE.MeshStandardMaterial({ color: "#4a2f1d", roughness: 0.8 });
  const baseH = floorY - low;
  const base = new THREE.Mesh(scaleBoxUV(new THREE.BoxGeometry(w + 0.3, baseH, d + 0.3), w, baseH, d, 1.6), zocM); base.position.y = -baseH / 2 - 0.02;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.04, d - 0.1), new THREE.MeshStandardMaterial({ color: "#8a5a36", roughness: 0.85 }));
  g.add(base, floor);
  const solids = [];
  const wallPiece = (cx, cz, sx, sz, sy = h, y0 = 0) => {
    const m = new THREE.Mesh(scaleBoxUV(new THREE.BoxGeometry(sx, sy, sz), sx, sy, sz, 2.4), wallM); m.position.set(cx, y0 + sy / 2, cz); g.add(m);
    if (y0 < 1) solids.push([cx, cz, sx / 2, sz / 2]);
  };
  wallPiece(0, -d / 2 + T / 2, w, T);
  wallPiece(-w / 2 + T / 2, 0, T, d); wallPiece(w / 2 - T / 2, 0, T, d);
  const aL = doorX - doorW / 2 + w / 2, bR = w / 2 - (doorX + doorW / 2);
  wallPiece(-w / 2 + aL / 2, d / 2 - T / 2, aL, T); wallPiece(doorX + doorW / 2 + bR / 2, d / 2 - T / 2, bR, T);
  wallPiece(doorX, d / 2 - T / 2, doorW, T, h - doorH, doorH);
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), new THREE.MeshStandardMaterial({ color: "#d9c7ab", roughness: 0.9 })); ceil.position.y = h;
  const rh = 1.3, roof = new THREE.Mesh(gableRoof(w, d, rh, 0.5), new THREE.MeshStandardMaterial({ map: TX.roof, normalMap: TX.roofN, roughness: 0.8, color: "#e9b9a0", side: THREE.DoubleSide }));
  roof.position.y = h; const ends = new THREE.Mesh(gableEnds(w, d, rh), wallM); ends.position.y = h;
  g.add(ceil, roof, ends);
  // puerta con bisagra (queda entreabierta para invitar a pasar) y farol encendido
  const hinge = new THREE.Group(); hinge.position.set(doorX - doorW / 2, 0, d / 2 - T / 2);
  const door = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.07), darkWood); door.position.set(doorW / 2, doorH / 2, 0);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: "#d9b25a", metalness: 0.8, roughness: 0.3 })); knob.position.set(doorW - 0.15, doorH / 2, 0.06);
  hinge.add(door, knob); g.add(hinge);
  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.2), new THREE.MeshStandardMaterial({ color: "#ffd27a", emissive: "#ffb347", emissiveIntensity: 2.2 }));
  lantern.position.set(doorX + doorW / 2 + 0.4, 2.0, d / 2 + 0.14);
  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.14, 4), darkWood); lanternCap.position.set(doorX + doorW / 2 + 0.4, 2.22, d / 2 + 0.14); lanternCap.rotation.y = Math.PI / 4;
  g.add(lantern, lanternCap);
  // ventanas exteriores
  const frameM = new THREE.MeshStandardMaterial({ color: "#2f5f8a", roughness: 0.6 }), glassM = new THREE.MeshStandardMaterial({ color: "#9cc4e6", roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.55 });
  for (const sx of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.95), frameM); f.position.set(sx * (w / 2 + 0.01), 1.45, -0.5);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 0.72), glassM); gl.position.set(sx * (w / 2 + 0.02), 1.45, -0.5);
    g.add(f, gl);
  }
  // escalera de piedra con barandas: se sube solo por el frente
  const sw = doorW / 2 + 0.35, landD = 1.2, run = 0.36, rise = 0.19;
  const slab = (zc, depth, topY) => {
    const bottom = Math.min(low, groundAt(doorX, zc) - 0.3), hgt = topY - bottom;
    const m = new THREE.Mesh(scaleBoxUV(new THREE.BoxGeometry(sw * 2, hgt, depth), sw * 2, hgt, depth, 1.8), stone); m.position.set(doorX, topY - floorY - hgt / 2, zc); g.add(m);
    const [wx, wz] = L2W(doorX, zc); addFloor(wx, wz, sw, depth / 2, rot, topY);
  };
  slab(d / 2 + landD / 2, landD, floorY);
  let steps = 0, zEnd = d / 2 + landD;
  for (; steps < 20; steps++) {
    const zc = zEnd + run / 2, top = floorY - (steps + 1) * rise;
    if (top <= groundAt(doorX, zc) + 0.08) break;
    slab(zc, run + 0.02, top); zEnd += run;
  }
  if (steps >= 2) {
    const yA = 0.95, yB = -steps * rise + 0.95, zA = d / 2 + landD, len = Math.hypot(zEnd - zA, yA - yB);
    for (const side of [-1, 1]) {
      const lx = doorX + side * (sw + 0.05);
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, landD), wood); top.position.set(lx, yA, d / 2 + landD / 2);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, len), wood); rail.position.set(lx, (yA + yB) / 2, (zA + zEnd) / 2); rail.rotation.x = Math.atan2(yA - yB, zEnd - zA);
      g.add(top, rail);
      for (const [pz, py] of [[d / 2 + 0.08, 0], [zA, 0], [(zA + zEnd) / 2, -steps * rise / 2], [zEnd, -steps * rise]]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.0, 0.09), wood); post.position.set(lx, py + 0.47, pz); g.add(post);
      }
      const [wx, wz] = L2W(lx, (d / 2 + zEnd) / 2); addBox(wx, wz, 0.07, (zEnd - d / 2) / 2, rot);
    }
  }
  // letrero de madera al pie de la escalera
  if (sign) {
    const sx = doorX + sw + 1.1, sz = zEnd + 0.4, gy = groundAt(sx, sz) - floorY;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.9, 8), darkWood); post.position.set(sx, gy + 0.95, sz);
    const tex = signTexture(sign[0], sign[1]);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 0.06), [wood, wood, wood, wood, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })]);
    board.position.set(sx, gy + 1.75, sz + 0.1);
    g.add(post, board);
    const [wx, wz] = L2W(sx, sz); addCircle(wx, wz, 0.2);
  }
  // interior
  const lamp = new THREE.PointLight("#ffd9a8", 7, 9, 1.6); lamp.position.set(0, h - 0.5, 0); g.add(lamp);
  const table = new THREE.Group(); table.position.set(w * 0.2, 0, -d / 2 + T + 0.55);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 0.8), wood); top.position.y = 0.78; table.add(top);
  for (const [lx, lz] of [[-0.67, -0.33], [0.67, -0.33], [-0.67, 0.33], [0.67, 0.33]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.07), wood); l.position.set(lx, 0.39, lz); table.add(l); }
  g.add(table); solids.push([table.position.x, table.position.z, 0.78, 0.44]);
  let look, itemSpot = null;
  if (kind === "home") {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.05, 1.6), wood); shelf.position.set(-w / 2 + T + 0.2, 1.5, -0.4); g.add(shelf);
    ["#b4532a", "#2f5f8a", "#d9b25a"].forEach((c, k) => { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.24, 14), new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })); pot.position.set(-w / 2 + T + 0.2, 1.65, -0.9 + k * 0.5); g.add(pot); });
    const px = -w * 0.2, pic = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.85), new THREE.MeshStandardMaterial({ map: pictureTexture(), roughness: 0.8 })); pic.position.set(px, 1.6, -d / 2 + T + 0.01); g.add(pic);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), new THREE.MeshStandardMaterial({ map: weave(["#c23b22"], [[40, 30, "#f2b632", "#1f6f4a"], [120, 30, "#2d2a6e", "#f6ead2"], [200, 30, "#f2b632", "#c23b22"]], 256, 256, 1), roughness: 1 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(-0.6, 0.025, 0.5); g.add(rug);
    // banca junto a la pared: debajo se esconde una herramienta
    const bx = w / 2 - T - 0.32, bz = 0.75, bench = new THREE.Group(); bench.position.set(bx, 0, bz);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 1.5), wood); seat.position.y = 0.5;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 1.5), wood); back.position.set(0.22, 0.8, 0);
    bench.add(seat, back);
    for (const lz of [-0.68, 0.68]) for (const lx of [-0.2, 0.2]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.06), wood); l.position.set(lx, 0.25, lz); bench.add(l); }
    g.add(bench);
    itemSpot = W3(bx - 0.36, 0.17, bz);
    look = { pos: W3(px, 0, -d / 2 + 1.2), focus: W3(px, 1.36, -d / 2 + T), from: W3(px, 1.5, -d / 2 + T + 1.6), label: { es: "Mirar el cuadro", en: "Look at the painting" } };
  } else {
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.88), new THREE.MeshBasicMaterial({ map: screenTexture() })); scr.position.set(table.position.x, 1.55, -d / 2 + T + 0.05);   // por delante del marco
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.0, 0.05), new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.4 })); bezel.position.set(table.position.x, 1.55, -d / 2 + T + 0.005);
    g.add(bezel, scr);
    [["#e8eef3", -0.5], ["#f2b632", -0.1], ["#2f5f8a", 0.35]].forEach(([c, ox]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.3), new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })); b.position.set(table.position.x + ox, 0.92, table.position.z); g.add(b); });
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.5, 14), wood); stool.position.set(-w * 0.22, 0.25, 0.1); g.add(stool); solids.push([stool.position.x, stool.position.z, 0.2, 0.2]);
    look = { pos: W3(table.position.x, 0, -d / 2 + 1.5), focus: W3(table.position.x, 1.32, -d / 2 + T), from: W3(table.position.x, 1.46, -d / 2 + T + 1.6), label: { es: "Revisar la pantalla", en: "Check the screen" } };
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = o !== floor; o.receiveShadow = true; } });
  scene.add(g);
  for (const [cx, cz, hw, hd] of solids) { const [wx, wz] = L2W(cx, cz); addBox(wx, wz, hw, hd, rot); }
  addFloor(x, z, w / 2 - 0.05, d / 2 - 0.05, rot, floorY);
  const P = (lx, lz) => { const [px, pz] = L2W(lx, lz); return { x: px, z: pz }; };
  const house = {
    name, disc, group: g, hinge, open: 0, target: 0, look, itemSpot, floorY, steps,
    door: P(doorX, d / 2), outside: P(doorX, zEnd + 1.8), inside: P(doorX, d / 2 - 1.3), center: { x, z },
    tagAnchor: new THREE.Vector3(x, floorY + h + rh + 0.9, z),
    inner: { cx: x, cz: z, hw: w / 2 - T, hd: d / 2 - T, c: Math.cos(rot), s: Math.sin(rot) },
  };
  OPEN_HOUSES.push(house);
  return house;
}
buildOpenHouse({ x: riverX(126) - 21, z: 126, rot: Math.PI / 2, name: "Casa de la familia Quispe", disc: "casa", sign: ["Familia Quispe", "¡Pase, está abierto!"], kind: "home" });
buildOpenHouse({ x: riverX(-74) - 27, z: -74, rot: Math.PI / 2, w: 5, d: 4.2, h: 2.6, wall: "#e3eaf0", zoc: "#2f5f8a", name: "Caseta de monitoreo", disc: "caseta", sign: ["Caseta de monitoreo", "Abierta · sube"], kind: "lab" });

// Lugares para explorar (se reservan antes de sembrar árboles)
const POI_AT = (dz, z) => ({ x: riverX(z) + dz, z });
const SPOTS = { puya: POI_AT(40, 84), quenua: POI_AT(36, 10), choza: POI_AT(-21, 96), mirador: POI_AT(-50, 158), hito: POI_AT(8, -100), rocas: POI_AT(3.3, -105) };

// =====================================================================
// Paisaje del agua: acequia y chacra, laguna glaciar, marcas del hielo, estación meteorológica,
// andenes, puente colgante y cartel de la cuenca
// =====================================================================
const ANIM = [];   // animaciones de estos objetos (se llaman en cada cuadro)
const woodM = new THREE.MeshStandardMaterial({ color: "#6b4a2f", roughness: 0.85 });
const ropeM = new THREE.MeshStandardMaterial({ color: "#a98a5a", roughness: 1 });
const whiteM = new THREE.MeshStandardMaterial({ color: "#f4f4ef", roughness: 0.6 });
const metalM = new THREE.MeshStandardMaterial({ color: "#7b8794", roughness: 0.45, metalness: 0.6 });
const shadowed = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
function plateTexture(text, sub, bg = "#1e3a5f") {   // placa pequeña con un texto grande (años, nombres)
  const c = document.createElement("canvas"); c.width = 256; c.height = 160;
  const x = c.getContext("2d");
  x.fillStyle = bg; x.fillRect(0, 0, 256, 160); x.strokeStyle = "#f2e2c0"; x.lineWidth = 6; x.strokeRect(8, 8, 240, 144);
  x.textAlign = "center"; x.fillStyle = "#ffffff"; x.font = "bold 70px 'Space Grotesk', Inter, sans-serif"; x.fillText(text, 128, sub ? 88 : 104, 225);
  if (sub) { x.fillStyle = "#ffd166"; x.font = "bold 26px Inter, sans-serif"; x.fillText(sub, 128, 132, 225); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Cinta que sigue un camino (para el canal): offsets laterales o0..o1 y altura y(x, z, i)
function ribbon(pts, o0, o1, yf, mat, vScale = 2) {
  const pos = [], uv = [], idx = []; let acc = 0;
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b.x - a.x, tz = b.z - a.z; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
    if (i) acc += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
    for (const [o, u] of [[o0, 0], [o1, 1]]) { const x = p.x + tz * o, z = p.z - tx * o; pos.push(x, yf(x, z, i, o), z); uv.push(u, acc / vScale); }
    if (i) { const q = (i - 1) * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}
// Superficie que copia el relieve entre dos distancias al río (d0..d1) y dos z (z0..z1)
function groundPatch(d0, d1, z0, z1, nu, nv, lift, colorAt) {
  const pos = [], col = [], idx = [], c = new THREE.Color();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const z = lerp(z0, z1, j / nv), x = riverX(z) + lerp(d0, d1, i / nu);
    pos.push(x, terrainH(x, z) + lift, z); colorAt(i, j, c); col.push(c.r, c.g, c.b);
    if (i < nu && j < nv) { const q = j * (nu + 1) + i; idx.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide })); m.receiveShadow = true; return m;
}
// Plantas de chacra instanciadas: papa (mata baja) y maíz (caña, hojas y espiga)
const PAPA = (() => { const g = new THREE.IcosahedronGeometry(0.34, 1); g.scale(1, 0.62, 1); g.translate(0, 0.17, 0); return g; })();
const FLOR = new THREE.SphereGeometry(0.06, 6, 5);
const MAIZ = (() => {
  const stalk = new THREE.CylinderGeometry(0.025, 0.04, 1.8, 5).translate(0, 0.9, 0);
  const leaf = (h, a) => new THREE.BoxGeometry(0.6, 0.012, 0.09).translate(0.3, 0, 0).rotateZ(-0.5).rotateY(a).translate(0, h, 0);
  return mergeGeometries([stalk, leaf(0.6, 0), leaf(0.95, 2.3), leaf(1.25, 4.4), leaf(1.5, 1.2)]);
})();
const ESPIGA = new THREE.ConeGeometry(0.06, 0.32, 5).translate(0, 1.95, 0);
const CROP_M = { papa: new THREE.MeshStandardMaterial({ color: "#3f6b2a", roughness: 0.9, flatShading: true }), flor: new THREE.MeshStandardMaterial({ color: "#f5f0ff", roughness: 0.6 }),
  maiz: new THREE.MeshStandardMaterial({ color: "#7a9a3a", roughness: 0.85 }), espiga: new THREE.MeshStandardMaterial({ color: "#e0b84a", roughness: 0.8 }) };
function plantCrops(kind, spots) {   // spots: [[x, y, z], ...]
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  let seed = spots.length * 7 + 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const parts = kind === "papa" ? [[PAPA, CROP_M.papa], [FLOR, CROP_M.flor]] : [[MAIZ, CROP_M.maiz], [ESPIGA, CROP_M.espiga]];
  const meshes = parts.map(([geo, mat]) => { const im = new THREE.InstancedMesh(geo, mat, spots.length); im.castShadow = true; im.receiveShadow = true; return im; });
  spots.forEach(([x, y, z], k) => {
    const sc = 0.8 + rnd() * 0.45; q.setFromAxisAngle(up, rnd() * 6.28);
    m.compose(p.set(x, y, z), q, s.set(sc, sc * (0.85 + rnd() * 0.3), sc)); meshes[0].setMatrixAt(k, m);
    if (kind === "papa") { m.compose(p.set(x + (rnd() - 0.5) * 0.3, y + 0.3 * sc, z + (rnd() - 0.5) * 0.3), q, s.set(1, 1, 1)); meshes[1].setMatrixAt(k, m); }
    else meshes[1].setMatrixAt(k, m);
  });
  meshes.forEach((im) => scene.add(im));
}

// ---------- posiciones (se reservan antes de sembrar árboles) ----------
const WP = {
  meteo: POI_AT(24, 116),
  sign: POI_AT(15, 161),
  bridgeZ: 146,
  ice: [{ year: 1990, ...POI_AT(21, -37) }, { year: 2005, ...POI_AT(28.5, -31.5) }, { year: 2025, ...POI_AT(47, -45) }],
  lakeSign: POI_AT(25.5, -29),
  terr: { z0: -12, z1: 10, d0: -15, depth: 3.4, n: 5 },
  fields: [{ kind: "papa", z0: -64, z1: -71.5 }, { kind: "maiz", z0: -73.5, z1: -81 }, { kind: "papa", z0: -83, z1: -89.5 }],
};
const ACQ = [];   // eje de la acequia: nace en la compuerta de la laguna glaciar, baja la morrena y sigue la ladera sobre la chacra
{
  const z0 = -45.5, z1 = -55, z2 = -91;
  for (let z = z0; z >= z1; z -= 0.6) ACQ.push({ z, d: lerp(27.6, 19, smooth(z0, z1, z)) + 0.7 * Math.sin(z * 1.1) * Math.sin(Math.PI * (z0 - z) / (z0 - z1)) });   // arroyo que serpentea
  for (let z = z1 - 1; z >= z2; z -= 1) ACQ.push({ z, d: 19 });
  ACQ.forEach((p) => { p.x = riverX(p.z) + p.d; });
}
const WATER_CLEAR = [
  [WP.meteo.x, WP.meteo.z, 5], [WP.sign.x, WP.sign.z, 4], [WP.lakeSign.x, WP.lakeSign.z, 3], [LAKE.x, LAKE.z, LAKE.R + 6],
  ...WP.ice.map((p) => [p.x, p.z, 2.5]),
  ...ACQ.filter((p, k) => k % 3 === 0).map((p) => [p.x, p.z, 2.2]),
  [riverX(WP.bridgeZ) - 9, WP.bridgeZ, 4], [riverX(WP.bridgeZ) + 9, WP.bridgeZ, 4],
];
for (let z = -63; z >= -90; z -= 4) for (let d = 9.5; d <= 18; d += 4) WATER_CLEAR.push([riverX(z) + d, z, 3.2]);
for (let z = WP.terr.z0 - 2; z <= WP.terr.z1 + 2; z += 3.5) for (let d = WP.terr.d0 + 1; d >= WP.terr.d0 - WP.terr.depth * WP.terr.n - 1; d -= 3.5) WATER_CLEAR.push([riverX(z) + d, z, 3]);

buildHouses();

// =====================================================================
// Estaciones de investigación (una por variable)
// =====================================================================
const LAYOUT = {
  temp: { side: 15, prop: "thermo" },
  rain: { side: -13, prop: "cloud" },
  snow: { side: 15, prop: "snow" },
  ground: { side: 12, prop: "well" },
  runoff: { side: 0, prop: "bridge" },
  elnino: { side: -13, prop: "buoy" },
};

// ---- Pista falsa: El Niño (usa la serie anual de lluvia ya cargada) ----
function median(a) { const q = [...a].sort((x, y) => x - y), m = q.length >> 1; return q.length % 2 ? q[m] : (q[m - 1] + q[m]) / 2; }
function senFit(pts) {   // pendiente de Sen e intercepto robusto de una serie [[año, valor], ...]
  const sl = [];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) sl.push((pts[j][1] - pts[i][1]) / (pts[j][0] - pts[i][0]));
  const m = median(sl);
  return { m, b: median(pts.map((q) => q[1] - m * q[0])) };
}
function ninoInfo() {
  const rain = VARS.find((v) => v.id === "rain");
  if (!rain || !rain.annual || rain.annual.length < 8) return null;
  const a = rain.annual, pk = a.reduce((x, y) => (y[1] > x[1] ? y : x));
  const w = pk[0] + 1, win = a.filter((q) => q[0] <= w);
  if (win.length < 5 || w >= a[a.length - 1][0]) return null;
  const f1 = senFit(win), f2 = senFit(a);
  if (!(f1.m > 0 && f2.m < 0)) return null;     // solo hay lección si el año extremo engaña a la tendencia
  const mean = a.reduce((x, q) => x + q[1], 0) / a.length;
  const low = a.filter((q) => q[0] > pk[0]).reduce((x, y) => (y[1] < x[1] ? y : x));
  return { a, win, w, f1, f2, peak: pk[0], mm: pk[1], pct: (pk[1] / mean - 1) * 100, first: a[0][0], last: a[a.length - 1][0], low: low[1], lowYear: low[0] };
}
const NINO = window.ZONE ? null : ninoInfo();   // la estación de El Niño es específica de la cuenca del Santa
const ELNINO = NINO ? { id: "elnino", kind: "elnino", name: "El Niño", station: "Estación del Niño", direction: "down", start: NINO.first, end: NINO.last, certainty: 3 } : null;
const ENTRIES = [];
VARS.forEach((v) => { ENTRIES.push(v); if (ELNINO && v.id === "rain") ENTRIES.push(ELNINO); });
// Posición de cada estación a lo largo del valle, de arriba hacia abajo; la última queda al fondo.
const STATION_Z = { temp: 122, rain: 70, elnino: 32, snow: -10, ground: -60, runoff: -140 };
const stations = [];
function beamMat(color) {   // haz de luz que se desvanece al tocar el suelo y hacia arriba
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: 0.16 } },
    vertexShader: "varying float vH; void main(){ vH = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 uColor; uniform float uOpacity; varying float vH; void main(){ float a = smoothstep(-35.0, -26.0, vH) * (1.0 - smoothstep(8.0, 35.0, vH)); gl_FragColor = vec4(uColor, a * uOpacity); }",
  });
}
const glow = (c, o = 0.25) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });

function buildProp(kind, color) {
  const g = new THREE.Group();
  const M = (c, e = 0) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, emissive: c, emissiveIntensity: e, roughness: 0.6 });
  const stone = new THREE.MeshStandardMaterial({ map: TX.rock, normalMap: TX.rockN, roughness: 0.95, color: "#cfc8bf" });
  if (kind === "thermo") {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.7, 0.8, 8), stone); base.position.y = 0.4;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 6, 16), new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.25, roughness: 0.05 }));
    tube.position.y = 4;
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 4.2, 12), M("#ff4d6d", 0.8)); liquid.position.y = 3.2;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), M("#ff4d6d", 0.9)); bulb.position.y = 1.35;
    g.add(base, tube, liquid, bulb);
    g.userData.anim = (t) => { liquid.scale.y = 0.85 + 0.15 * Math.sin(t * 1.5); liquid.position.y = 1.1 + 2.1 * liquid.scale.y; };
  } else if (kind === "cloud") {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 1, 8), stone); ped.position.y = 0.5;
    const cl = new THREE.Group();
    const wm = new THREE.MeshStandardMaterial({ color: "#eef6ff", flatShading: true, emissive: "#9cc9ff", emissiveIntensity: 0.25 });
    [[0, 0, 0, 1.6], [1.5, -0.2, 0.3, 1.2], [-1.5, -0.2, -0.2, 1.25], [0.6, 0.6, -0.5, 1.1], [-0.5, 0.5, 0.6, 1.0]]
      .forEach(([x, y, z, r]) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), wm); b.position.set(x, y, z); cl.add(b); });
    cl.position.y = 6.5;
    const drops = [];
    const dm = M("#60a5fa", 0.6);
    for (let k = 0; k < 18; k++) {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 4), dm);
      d.userData.o = Math.random(); d.position.set((Math.random() * 2 - 1) * 1.8, 0, (Math.random() * 2 - 1) * 1.2);
      drops.push(d); g.add(d);
    }
    g.add(ped, cl);
    g.userData.anim = (t) => {
      cl.position.y = 6.5 + Math.sin(t * 1.2) * 0.25;
      drops.forEach((d) => { const f = (t * 0.9 + d.userData.o) % 1; d.position.y = 5.6 - f * 4.6; });
    };
  } else if (kind === "well") {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.9, 1.1, 14, 1, true), stone); ring.position.y = 0.55;
    ring.material.side = THREE.DoubleSide;
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.2, 6, 18), stone); lip.rotation.x = Math.PI / 2; lip.position.y = 1.1;
    const water = new THREE.Mesh(new THREE.CircleGeometry(1.75, 20), M("#22d3ee", 0.9)); water.rotation.x = -Math.PI / 2; water.position.y = 0.8;
    const postM = M("#7a5536");
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3, 0.22), postM); p1.position.set(-1.6, 2, 0);
    const p2 = p1.clone(); p2.position.x = 1.6;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.3, 4), M("#b4532a")); roof.position.y = 4.1; roof.rotation.y = Math.PI / 4;
    g.add(ring, lip, water, p1, p2, roof);
    g.userData.anim = (t) => { water.material.emissiveIntensity = 0.7 + 0.3 * Math.sin(t * 2); };
  } else if (kind === "bridge") {
    const wood = M("#8b5e3c"), dark = M("#5c3d25");
    const deck = new THREE.Mesh(new THREE.BoxGeometry(13, 0.35, 3), wood); deck.position.y = 1.3;
    g.add(deck);
    for (const sx of [-6.2, -3, 0, 3, 6.2]) for (const sz of [-1.4, 1.4]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 0.2), dark); post.position.set(sx, 2.1, sz); g.add(post);
      if (Math.abs(sx) > 6) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3, 0.4), dark); leg.position.set(sx, -0.2, sz); g.add(leg); }
    }
    for (const sz of [-1.4, 1.4]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.16, 0.16), dark); rail.position.set(0, 2.75, sz); g.add(rail); }
    const gauge = new THREE.Group();
    for (let k = 0; k < 8; k++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.5, 0.12), M(k % 2 ? "#ffffff" : "#6d5dfc", k % 2 ? 0 : 0.6));
      b.position.y = k * 0.5; gauge.add(b);
    }
    gauge.position.set(2.2, -0.8, 2.2); g.add(gauge);
  } else if (kind === "buoy") {   // boya oceánica: El Niño nace en el mar
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 0.9, 10), stone); ped.position.y = 0.45;
    const fl = new THREE.Group(); fl.position.y = 2.2;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.15, 2, 18), new THREE.MeshStandardMaterial({ color: "#f97316", roughness: 0.5 }));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.45, 18), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 })); band.position.y = 0.15;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.6, 8), new THREE.MeshStandardMaterial({ color: "#e5e7eb", metalness: 0.5, roughness: 0.3 })); mast.position.y = 2.2;
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), M(color, 1.2)); lamp.position.y = 3.6;
    fl.add(body, band, mast, lamp); g.add(ped, fl);
    g.userData.anim = (tt) => { fl.rotation.z = Math.sin(tt * 1.3) * 0.07; fl.rotation.x = Math.cos(tt * 1.1) * 0.05; fl.position.y = 2.2 + Math.sin(tt * 1.8) * 0.15; lamp.scale.setScalar(1 + 0.15 * Math.sin(tt * 4)); };
  } else if (kind === "snow") {   // estaca de nieve sobre un montículo, con un copo que flota
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.6, 0.7, 10), stone); ped.position.y = 0.35;
    const mound = new THREE.Mesh(new THREE.SphereGeometry(1.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: TX.snow, roughness: 0.9, color: "#ffffff" })); mound.position.y = 0.7; mound.scale.y = 0.55;
    const stake = new THREE.Group(); stake.position.set(0.3, 0.7, 0);
    for (let k = 0; k < 8; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.45, 0.16), new THREE.MeshStandardMaterial({ color: k % 2 ? "#ffffff" : "#e11d48", roughness: 0.6 })); b.position.y = 0.225 + k * 0.45; stake.add(b); }
    const flake = new THREE.Group(); flake.position.y = 5.2;
    const fm = new THREE.MeshStandardMaterial({ color: "#eaf4ff", emissive: "#9cc9ff", emissiveIntensity: 0.9, roughness: 0.2 });
    for (let k = 0; k < 3; k++) { const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.16), fm); arm.rotation.z = (k * Math.PI) / 3; flake.add(arm);
      for (const sx of [-0.75, 0.75]) { const tip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.12), fm); tip.position.set(Math.cos((k * Math.PI) / 3) * sx, Math.sin((k * Math.PI) / 3) * sx, 0); tip.rotation.z = (k * Math.PI) / 3 + Math.PI / 4; flake.add(tip); } }
    g.add(ped, mound, stake, flake);
    g.userData.anim = (tt) => { flake.rotation.y = tt * 0.8; flake.position.y = 5.2 + Math.sin(tt * 1.6) * 0.25; };
  } else {
    const cr = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 0), M(color, 0.8)); cr.position.y = 3;
    g.add(cr); g.userData.anim = (t) => { cr.rotation.y = t; cr.position.y = 3 + Math.sin(t * 2) * 0.3; };
  }
  return g;
}

ENTRIES.forEach((v, i) => {
  const lay = LAYOUT[v.id] || { side: i % 2 ? -12 : 12, prop: "crystal" };
  const z = window.ZONE ? [122, 60, -10, -70, -140][i] ?? 122 - i * 60 : STATION_Z[v.id] ?? 122 - i * 50;
  const x = riverX(z) + lay.side;
  const color = (COLORS[v.id] || COLORS.sky)[1];
  const group = new THREE.Group();
  const prop = buildProp(lay.prop, color);
  let y = terrainH(x, z);
  if (lay.prop === "bridge") {
    y = WATER(z) - 0.2;
    const px = 1, pz = -riverDX(z);
    prop.rotation.y = Math.atan2(-pz, px);
  }
  group.position.set(x, y, z);
  group.add(prop);
  prop.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const ringGeo = new THREE.RingGeometry(3.6, 4.3, 72, 1); ringGeo.rotateX(-Math.PI / 2);
  const rp = ringGeo.attributes.position;
  for (let k = 0; k < rp.count; k++) rp.setY(k, lay.prop === "bridge" ? 1.55 : terrainH(x + rp.getX(k), z + rp.getZ(k)) - y + 0.12);
  const ring = new THREE.Mesh(ringGeo, glow(color, 0.5));
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.75, 70, 20, 1, true), beamMat(color));
  if (lay.prop === "bridge") addFloor(x, z, 6.5, 1.5, prop.rotation.y, y + 1.48);
  else addCircle(x, z, { thermo: 1.8, cloud: 1.6, well: 2.2, buoy: 1.6, snow: 1.7 }[lay.prop] || 1.5);
  beam.position.y = 35;
  group.add(ring, beam);
  scene.add(group);

  // Punto desde donde se mira la estación (más cerca del río)
  const toRiver = lay.side === 0 ? 1 : -Math.sign(lay.side);
  const sx = lay.side === 0 ? x + 7.5 : x + toRiver * 8, sz = lay.side === 0 ? z + 2.5 : z + 3;
  stations.push({ v, i, group, prop, ring, beam, color, pos: new THREE.Vector3(x, y, z), stand: new THREE.Vector2(sx, sz), solved: false, guess: null });
});

const VILLAGERS = [];
stations.forEach((s) => {
  const look = personaLook(s.v.id), who = persona(s.v.id);
  if (!look || !who) return;
  const v = buildVillager(look);
  // al lado de donde se para el jugador (no detrás de la estación) y siempre en tierra firme
  const dx = s.stand.x - s.pos.x, dz = s.stand.y - s.pos.z, d = Math.hypot(dx, dz) || 1;
  let fx = s.stand.x + (dx / d) * 1.2 + (dz / d) * 3.4, fz = s.stand.y + (dz / d) * 1.2 - (dx / d) * 3.4;
  const off = fx - riverX(fz); if (Math.abs(off) < 6.5) fx = riverX(fz) + Math.sign(off || 1) * 6.5;
  v.group.position.set(fx, terrainH(fx, fz), fz);
  scene.add(v.group); addCircle(fx, fz, 0.5);
  VILLAGERS.push({ v, s, id: s.v.id, x: fx, z: fz, yaw: Math.atan2(s.stand.x - fx, s.stand.y - fz), talked: false });
});

// Cartel con el nombre de la zona cuando se juega con datos propios
if (window.ZONE) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 192;
  const cx = c.getContext("2d");
  cx.fillStyle = "#5b3a24"; cx.fillRect(0, 0, 512, 192); cx.fillStyle = "#7a5233"; cx.fillRect(10, 10, 492, 172);
  cx.fillStyle = "#fde68a"; cx.textAlign = "center"; cx.font = "600 30px Inter, sans-serif"; cx.fillText(g("zone_sign"), 256, 62);
  let name = (window.ZONE.name || "").slice(0, 60), fs = 44; cx.fillStyle = "#ffffff";
  do { cx.font = `700 ${fs}px Inter, sans-serif`; fs -= 2; } while (cx.measureText(name).width > 470 && fs > 18);
  cx.fillText(name || "-", 256, 128);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: "#5b3a24" });
  const board = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.6, 0.12), [wood, wood, wood, wood, new THREE.MeshStandardMaterial({ map: tx }), wood]); board.position.y = 2.3;
  [-1.6, 1.6].forEach((x) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3, 6), new THREE.MeshStandardMaterial({ color: "#4a2f1d" })); p.position.set(x, 1.5, -0.1); sign.add(p); });
  sign.add(board);
  const sx = riverX(160) + 12, sz = 160;
  sign.position.set(sx, terrainH(sx, sz) - 0.1, sz); sign.rotation.y = 0.5;
  scene.add(sign); addCircle(sx, sz, 2.2);
}

const KEEP_CLEAR = [[riverX(173) + 8, 173, 22], ...VILLAGERS.map((q) => [q.x, q.z, 4]), [inti.position.x, inti.position.z, 16], ...HOUSES.map((h) => [h.position.x, h.position.z, 7]),
  ...stations.map((s) => [s.pos.x, s.pos.z, 16]), ...stations.map((s) => [s.stand.x, s.stand.y, 12]),
  ...OPEN_HOUSES.flatMap((h) => [[h.outside.x, h.outside.z, 8], [h.center.x, h.center.z, 8]]), ...Object.values(SPOTS).map((p) => [p.x, p.z, 9]),
  [SPOTS.quenua.x, SPOTS.quenua.z, 30], [SPOTS.mirador.x + 6, SPOTS.mirador.z, 12],
  [riverX(70) + 26, 70, 19], [riverX(96) + 26, 96, 19], ...WATER_CLEAR];   // la pampa de las llamas queda despejada
scatter();

// =====================================================================
// Vida del valle: herramientas, descubrimientos y animales
// =====================================================================
const TOOLS_T = {
  termometro: { icon: "temp", es: { name: "Termómetro", art: "el", desc: "Mide la temperatura del aire." }, en: { name: "Thermometer", desc: "Measures the air temperature." } },
  pluviometro: { icon: "rain", es: { name: "Pluviómetro", art: "el", desc: "Junta la lluvia para saber cuántos milímetros cayeron." }, en: { name: "Rain gauge", desc: "Collects rain to tell how many millimetres fell." } },
  sonda: { icon: "ground", es: { name: "Sonda de nivel", art: "la", desc: "Baja al pozo y mide a qué profundidad está el agua subterránea." }, en: { name: "Water level probe", desc: "Goes down the well and measures how deep the groundwater is." } },
  correntometro: { icon: "runoff", es: { name: "Correntómetro", art: "el", desc: "Su hélice gira con la corriente y mide cuánta agua pasa." }, en: { name: "Current meter", desc: "Its propeller spins with the current and measures how much water flows." } },
};
const TOOLS = new Proxy({}, {   // TOOLS[k] -> { name, desc, art, icon } en el idioma actual
  get: (_o, k) => (TOOLS_T[k] ? { icon: TOOLS_T[k].icon, ...(TOOLS_T[k][getLang()] || TOOLS_T[k].es) } : undefined),
  ownKeys: () => Reflect.ownKeys(TOOLS_T), getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
});
const SLOTS = Object.keys(TOOLS_T);
const the = (k) => (getLang() === "en" ? `the ${TOOLS[k].name.toLowerCase()}` : `${TOOLS[k].art || "el"} ${TOOLS[k].name.toLowerCase()}`);
const TOOL_FOR = { temp: "termometro", rain: "pluviometro", ground: "sonda", runoff: "correntometro" };
// Dónde está escondida cada herramienta: la pista apunta a la zona, no al objeto.
const HIDE = {
  termometro: { zone: () => inti.position, ico: "search", hint: { es: "Inti te lo entrega al empezar.", en: "Inti gives it to you at the start." } },
  pluviometro: { zone: () => OPEN_HOUSES[0].outside, ico: "home", hint: { es: "La familia Quispe guarda uno en casa. Busca el letrero y el farol encendido, y mira bajo la banca.", en: "The Quispe family keeps one at home. Look for the sign and the lit lantern, and check under the bench." } },
  sonda: { zone: () => SPOTS.quenua, ico: "leaf", hint: { es: "Un guardaparque la dejó colgada en el bosque de queñuas: los árboles de corteza roja, al fondo de la quebrada.", en: "A park ranger left it hanging in the queñua forest: the trees with red bark, at the end of the ravine." } },
  correntometro: { zone: () => SPOTS.rocas, ico: "runoff", hint: { es: "Se le cayó a un técnico al cruzar el río. Quedó atrapado entre las rocas de la orilla, junto al hito de piedra.", en: "A technician dropped it crossing the river. It got stuck between the rocks on the bank, next to the stone marker." } },
};
const inventory = new Set();

const DISC_T = [
  { id: "llama", ico: "paw", col: COLORS.temp, es: ["Llama", "Las llamas se domesticaron en los Andes hace miles de años. Todavía cargan bultos por los caminos de altura."],
    en: ["Llama", "Llamas were domesticated in the Andes thousands of years ago. They still carry loads along the high trails."] },
  { id: "alpaca", ico: "paw", col: COLORS.star, es: ["Alpaca", "La alpaca es más pequeña que la llama. Su fibra es una de las más finas y abrigadoras del mundo."],
    en: ["Alpaca", "The alpaca is smaller than the llama. Its fibre is one of the finest and warmest in the world."] },
  { id: "vizcacha", ico: "paw", col: COLORS.neutral, es: ["Vizcacha", "La vizcacha es pariente de la chinchilla. Vive entre las rocas y sale a tomar el sol por las mañanas."],
    en: ["Vizcacha", "The vizcacha is a relative of the chinchilla. It lives among the rocks and comes out to sunbathe in the morning."] },
  { id: "condor", ico: "bird", col: COLORS.sky, es: ["Cóndor andino", "Sus alas abiertas miden más de 3 metros. Planea casi sin aletear, aprovechando el aire caliente que sube por las laderas."],
    en: ["Andean condor", "Its open wings span more than 3 metres. It glides almost without flapping, riding the warm air that rises up the slopes."] },
  { id: "huascaran", ico: "mountain", col: COLORS.snow, es: ["Nevado Huascarán", "Con unos 6\u00a0768\u00a0m es la montaña más alta del Perú. Es parte del Parque Nacional Huascarán, Patrimonio de la Humanidad."],
    en: ["Huascarán", "At about 6\u00a0768\u00a0m it is the highest mountain in Peru. It is part of Huascarán National Park, a World Heritage Site."] },
  { id: "puya", ico: "leaf", col: COLORS.ok, es: ["Puya Raimondi", "La reina de los Andes puede tardar décadas en florecer. Lanza una espiga de unos 10 metros con miles de flores y luego muere."],
    en: ["Puya raimondii", "The queen of the Andes can take decades to bloom. It sends up a spike of about 10 metres with thousands of flowers and then dies."] },
  { id: "quenua", ico: "leaf", col: COLORS.ground, es: ["Bosque de queñuas", "Las queñuas están entre los árboles que crecen a mayor altitud en el mundo: viven por encima de los 4\u00a0000\u00a0m, donde casi ningún otro árbol sobrevive. Sus bosques guardan agua y protegen el suelo."],
    en: ["Queñua forest", "Queñuas are among the highest-growing trees in the world: they live above 4\u00a0000\u00a0m, where almost no other tree survives. Their forests store water and protect the soil."] },
  { id: "ichu", ico: "home", col: COLORS.star, es: ["Choza con techo de ichu", "El ichu es la paja de la puna. Alimenta al ganado y con él se techan las casas desde hace siglos."],
    en: ["Hut with an ichu roof", "Ichu is the grass of the high puna. It feeds livestock and has been used to thatch houses for centuries."] },
  { id: "rio", ico: "runoff", col: COLORS.rain, es: ["Río Santa", "El Santa baja hasta el Pacífico. Su agua mueve la central del Cañón del Pato y riega proyectos en la costa como Chavimochic."],
    en: ["Santa River", "The Santa flows down to the Pacific. Its water drives the Cañón del Pato power plant and irrigates coastal projects such as Chavimochic."] },
  { id: "casa", ico: "home", col: COLORS.temp, es: ["El cuadro del nevado", "La familia pintó el mismo nevado en 1990 y en 2024. Según el inventario de glaciares del INAIGEM, la Cordillera Blanca perdió más de un tercio de su hielo desde los años sesenta."],
    en: ["The painting of the peak", "The family painted the same snow peak in 1990 and in 2024. According to INAIGEM's glacier inventory, the Cordillera Blanca has lost more than a third of its ice since the 1960s."] },
  { id: "caseta", ico: "chart", col: COLORS.sky, es: ["La temperatura del valle", () => { const v = VARS.find((x) => x.id === "temp"); return v ? `La línea sube: el valle pasó de ${v.before.toFixed(1)} °C a ${v.now.toFixed(1)} °C en promedio entre ${v.start} y ${v.end}.` : "La línea muestra cómo cambió la temperatura del valle."; }],
    en: ["The valley's temperature", () => { const v = VARS.find((x) => x.id === "temp"); return v ? `The line rises: the valley went from ${v.before.toFixed(1)} °C to ${v.now.toFixed(1)} °C on average between ${v.start} and ${v.end}.` : "The line shows how the valley's temperature changed."; }] },
  { id: "meteo", ico: "temp", col: COLORS.temp, es: ["Estación meteorológica", "Mide en el suelo la temperatura, la lluvia y el viento. En el Perú estas estaciones las opera el SENAMHI, y sus registros sirven para comprobar lo que estiman los satélites y modelos como MERRA-2."],
    en: ["Weather station", "It measures temperature, rain and wind on the ground. In Peru these stations are run by SENAMHI, and their records are used to check what satellites and models such as MERRA-2 estimate."] },
  { id: "acequia", ico: "runoff", col: COLORS.rain, es: ["Acequia de riego", "Lleva agua del río a las chacras por una compuerta. En la época seca casi no llueve y el riego depende del agua que baja de los glaciares y del subsuelo. En el final del juego, cambia a época seca y mira cómo baja el canal."],
    en: ["Irrigation channel", "It carries river water to the fields through a sluice gate. In the dry season it hardly rains, so irrigation depends on water from the glaciers and the ground. At the end of the game, switch to the dry season and watch the channel drop."] },
  { id: "andenes", ico: "leaf", col: COLORS.ok, es: ["Andenes", "Terrazas de cultivo que los pueblos andinos construyen desde hace siglos. Frenan la erosión de las laderas y aprovechan mejor el agua de riego. En estos hay papa y maíz."],
    en: ["Andean terraces", "Farming terraces that Andean peoples have built for centuries. They stop slopes from eroding and make better use of irrigation water. These ones grow potatoes and maize."] },
  { id: "laguna", ico: "ground", col: COLORS.sky, es: ["Laguna de origen glaciar", "Se forma donde se retiró el hielo y crece cuando el glaciar retrocede. La laguna Palcacocha, sobre Huaraz, pasó de unos 0.08 km² en 1995 a 0.49 km² en 2018. En el final, mueve la máquina del tiempo y mira cómo cambia esta laguna."],
    en: ["Glacial lake", "It forms where the ice has retreated and grows as the glacier shrinks. Lake Palcacocha, above Huaraz, grew from about 0.08 km² in 1995 to 0.49 km² in 2018. At the end, move the time machine and watch this lake change."] },
  { id: "glaciar", ico: "snow", col: COLORS.snow, es: ["Hasta aquí llegaba el hielo", "Las piedras marcan dónde terminaba el glaciar en 1990, 2005 y 2025 (son ilustrativas). En la Ruta del Cambio Climático del nevado Pastoruri hay marcas así: entre 1980 y 2019 ese glaciar retrocedió más de 650 m."],
    en: ["The ice reached this far", "The stones mark where the glacier ended in 1990, 2005 and 2025 (they are illustrative). On the Climate Change Route at Pastoruri glacier there are markers like these: between 1980 and 2019 that glacier retreated more than 650 m."] },
];
const DISC = DISC_T.map((d) => ({ id: d.id, ico: d.ico, col: d.col,
  get name() { return (d[getLang()] || d.es)[0]; },
  get fact() { const f = (d[getLang()] || d.es)[1]; return typeof f === "function" ? f() : f; } }));
const found = new Set();

const PICKUPS = [];
function placePickup(kind, x, y, z) {
  const mesh = buildTool(kind); mesh.position.set(x, y, z);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.4, 32), new THREE.MeshBasicMaterial({ color: "#fbbf24", transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide }));
  halo.rotation.x = -Math.PI / 2; halo.position.set(x, y - 0.17, z);
  scene.add(mesh, halo);
  const p = { kind, mesh, halo, x, y, z, taken: false }; PICKUPS.push(p); return p;
}
const rockDecor = new THREE.MeshStandardMaterial({ map: TX.rock, normalMap: TX.rockN, roughness: 0.95, color: "#f2ede6" });
// 1) pluviómetro: bajo la banca de la casa Quispe
{ const s = OPEN_HOUSES[0].itemSpot; const p = placePickup("pluviometro", s.x, s.y + 0.02, s.z); p.mesh.scale.setScalar(0.9); p.mesh.rotation.z = Math.PI / 2; p.flat = true; }
// 2) sonda: colgada de una rama en el bosque de queñuas (el bosque se construye abajo)
// 3) correntómetro: atrapado entre rocas en la orilla del río
{
  const { x, z } = SPOTS.rocas, y = WATER(z);
  [[1.1, 0.5, 0.85], [-1.0, 0.6, 0.7], [0.15, -1.15, 0.95]].forEach(([dx, dz, sc], k) => {
    const r = new THREE.Mesh(rockGeo(), rockDecor); r.position.set(x + dx, y + sc * 0.25, z + dz); r.scale.set(sc * 1.2, sc * 0.8, sc); r.rotation.set(k, k * 2.1, k * 0.7);
    r.castShadow = r.receiveShadow = true; scene.add(r); addCircle(x + dx, z + dz, sc * 0.75);
  });
  const p = placePickup("correntometro", x, y + 0.42, z); p.mesh.rotation.z = 0.9; p.flat = true;
}

// Marcadores dorados sobre lo que se puede descubrir
const MARKERS = [];
function marker(id, x, y, z) {
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshStandardMaterial({ color: "#fbbf24", emissive: "#fbbf24", emissiveIntensity: 0.9, roughness: 0.3 }));
  m.position.set(x, y, z); scene.add(m); MARKERS.push({ id, m, y });
}
// Cosas que se pueden inspeccionar de cerca (la cámara se acerca y muestra la ficha)
const LOOKS = [];
// Puya Raimondi
{ const { x, z } = SPOTS.puya, y = terrainH(x, z); const p = buildPuya(); p.scale.setScalar(1.75); p.position.set(x, y - 0.3, z); scene.add(p); addCircle(x, z, 2.6); marker("puya", x - 4, y + 2.4, z + 3);
  LOOKS.push({ id: "puya", pos: { x: x - 4, z: z + 3 }, r: 4.5, label: { es: "Observar la Puya Raimondi", en: "Look at the Puya raimondii" }, focus: new THREE.Vector3(x, y + 7.5, z), dist: 18, up: 1.2 }); }
// Bosque de queñuas (con la sonda colgada de una rama)
{
  const { x, z } = SPOTS.quenua;
  const spots = [[0, 0], [11, 3.5], [-9, 8], [-10, -7.5], [5, -12], [16, -7.5], [-17, 2], [6.5, 15], [-4.5, -18], [17, 11]];
  spots.forEach(([dx, dz], k) => { const qx = x + dx, qz = z + dz, sc = 2.1 + (k % 3) * 0.25; const q = buildQuenua(k + 1); q.scale.setScalar(sc); q.rotation.y = k * 1.9; q.position.set(qx, terrainH(qx, qz) - 0.15, qz); scene.add(q); addCircle(qx, qz, 0.7 * sc); });
  // una rama baja del primer árbol, con la sonda colgada de una cuerda
  const hx = x + 3.2, hz = z + 1.7, gy = terrainH(hx, hz), bark = new THREE.MeshStandardMaterial({ color: "#b0552e", roughness: 1 });
  const from = new THREE.Vector3(x + 0.6, terrainH(x, z) + 2.6, z + 0.3), to = new THREE.Vector3(hx + 0.5, gy + 2.7, hz + 0.3), dir = new THREE.Vector3().subVectors(to, from);
  const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, dir.length(), 8), bark);
  branch.position.copy(from).addScaledVector(dir, 0.5); branch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); branch.castShadow = true; scene.add(branch);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 5), new THREE.MeshStandardMaterial({ color: "#3b2a1a" })); rope.position.set(hx, gy + 2.15, hz); scene.add(rope);
  const p = placePickup("sonda", hx, gy + 1.5, hz); p.halo.position.y = gy + 0.12; p.extra = [rope];
  marker("quenua", x + 8, terrainH(x + 8, z + 8) + 2.4, z + 8);
  // vista desde el suelo, mirando hacia arriba: así se siente lo altos que son
  const lg = terrainH(x + 13, z + 13);
  LOOKS.push({ id: "quenua", pos: { x: x + 8, z: z + 8 }, r: 5, label: { es: "Observar las queñuas", en: "Look at the queñuas" },
    from: new THREE.Vector3(x + 13, lg + 0.9, z + 13), focus: new THREE.Vector3(x + 3, lg + 7, z + 3) });
}
// Choza de piedra con techo de ichu
{
  const { x, z } = SPOTS.choza, R = 2.05, g = new THREE.Group();
  // el muro baja hasta el punto más bajo del terreno: así no queda flotando en la ladera
  let lo = Infinity, hi = -Infinity;
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, h = terrainH(x + Math.cos(a) * R, z + Math.sin(a) * R); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  const base = lo - 0.6, top = hi + 1.9, H = top - base;
  const adobeTex = TX.wall.clone(); adobeTex.repeat.set(4, Math.max(1, H / 2)); adobeTex.needsUpdate = true;
  const adobeN = TX.wallN.clone(); adobeN.repeat.copy(adobeTex.repeat); adobeN.needsUpdate = true;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 40, 1, true), new THREE.MeshStandardMaterial({ map: adobeTex, normalMap: adobeN, roughness: 1, color: "#d6b48e", side: THREE.DoubleSide }));
  wall.position.y = base + H / 2;
  const thatchTex = TX.dry.clone(); thatchTex.repeat.set(5, 2); thatchTex.needsUpdate = true;
  const thatch = new THREE.MeshStandardMaterial({ map: thatchTex, roughness: 1, color: "#e2c27a" });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 2.5, 32, 4, true), thatch); roof.position.y = top + 1.05;
  const eave = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.95, 0.22, 32, 1, true), thatch); eave.position.y = top - 0.18;   // borde grueso de paja
  const under = new THREE.Mesh(new THREE.CircleGeometry(2.85, 32), new THREE.MeshStandardMaterial({ color: "#6b5434", roughness: 1 }));
  under.rotation.x = Math.PI / 2; under.position.y = top - 0.2;
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), thatch); knot.position.y = top + 2.3; knot.scale.y = 1.4;
  // puerta con marco de madera, mirando al río
  const ground = terrainH(x + R, z), wood = new THREE.MeshStandardMaterial({ color: "#6b4a2f", roughness: 0.85 });
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.45, 0.85), new THREE.MeshStandardMaterial({ color: "#2a1d14" })); door.position.set(R + 0.03, ground + 0.72, 0);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 1.15), wood); lintel.position.set(R + 0.08, ground + 1.52, 0);
  const jambs = [-0.5, 0.5].map((dz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.5, 0.12), wood); m.position.set(R + 0.08, ground + 0.75, dz); return m; });
  const sill = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 1.1), new THREE.MeshStandardMaterial({ map: TX.rock, roughness: 1, color: "#d8d0c4" })); sill.position.set(R + 0.2, ground + 0.02, 0);
  g.add(wall, roof, eave, under, knot, door, lintel, sill, ...jambs);
  g.position.set(x, 0, z);   // la puerta (+x) mira hacia el río
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(g); addCircle(x, z, R + 0.25); marker("ichu", x, top + 3.4, z);
  LOOKS.push({ id: "ichu", pos: SPOTS.choza, r: 5, label: { es: "Mirar el techo de ichu", en: "Look at the ichu roof" }, focus: new THREE.Vector3(x, top + 0.9, z), dist: 7.5, up: 0.8 });
}
// Hito del río Santa
{
  const { x, z } = SPOTS.hito, y = terrainH(x, z);
  const stone = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.3, 0.5), rockDecor);
  stone.position.set(x, y + 0.6, z); stone.rotation.y = -0.9;
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.03), new THREE.MeshStandardMaterial({ color: "#2f5f8a", roughness: 0.5 }));
  plate.position.set(x + Math.sin(-0.9) * 0.27, y + 0.95, z + Math.cos(-0.9) * 0.27); plate.rotation.y = -0.9;
  [stone, plate].forEach((m) => { m.castShadow = true; scene.add(m); }); addCircle(x, z, 0.6); marker("rio", x, y + 2.6, z);
  LOOKS.push({ id: "rio", pos: SPOTS.hito, r: 3.4, label: { es: "Leer el hito del río", en: "Read the river marker" }, focus: new THREE.Vector3(x, y + 0.9, z), from: new THREE.Vector3(x + Math.sin(-0.9) * 2.4, y + 1.3, z + Math.cos(-0.9) * 2.4) });
}
// ---------- construcción (se llama después de sembrar árboles) ----------
let lakeWater = null, acqWater = null, acqLevel = 1, ACQ_CH = ACQ;
function buildWaterLandscape() {
  const rot = (z) => Math.atan2(riverDX(z), 1);   // eje local x perpendicular al río

  // 1) Acequia con compuerta, y la chacra de Doña Felicia
  {
    // el agua baja de la laguna por la morrena como un arroyo natural entre piedras; abajo la toma (bocatoma) la pasa al canal de piedra
    const nC = ACQ.findIndex((p) => p.z <= -55), CR = ACQ.slice(0, nC + 1), CH = ACQ.slice(nC); ACQ_CH = CH;
    const yc = CH.map((p) => terrainH(p.x, p.z));
    const ys = yc.map((_, i) => { let s = 0, n = 0; for (let k = -3; k <= 3; k++) { const v = yc[i + k]; if (v != null) { s += v; n++; } } return s / n; });
    for (let i = 1; i < ys.length; i++) ys[i] = Math.min(ys[i], ys[i - 1] + 0.02);   // el agua siempre baja
    CH.forEach((p, i) => { p.y = Math.max(ys[i], terrainH(p.x, p.z) - 0.15); });
    const bed = ribbon(CH, -0.42, 0.42, (x, z, i) => CH[i].y + 0.02, new THREE.MeshStandardMaterial({ color: "#6d6256", roughness: 1, side: THREE.DoubleSide }));
    const wallsGeo = [];
    for (const o of [-0.46, 0.46]) {   // paredes de piedra del canal (cara vertical)
      const pos = [], idx = [], uv = []; let acc = 0;
      CH.forEach((p, i) => {
        const a = CH[Math.max(0, i - 1)], b = CH[Math.min(CH.length - 1, i + 1)];
        let tx = b.x - a.x, tz = b.z - a.z; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
        if (i) acc += Math.hypot(p.x - CH[i - 1].x, p.z - CH[i - 1].z);
        const x = p.x + tz * o, z = p.z - tx * o;
        pos.push(x, p.y - 0.25, z, x, p.y + 0.32, z); uv.push(acc / 1.5, 0, acc / 1.5, 0.4);
        if (i) { const q = (i - 1) * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
      });
      const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g2.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g2.setIndex(idx); g2.computeVertexNormals();
      wallsGeo.push(g2);
    }
    const walls = new THREE.Mesh(mergeGeometries(wallsGeo), new THREE.MeshStandardMaterial({ map: TX.rock, normalMap: TX.rockN, roughness: 0.95, color: "#d9d0c4", side: THREE.DoubleSide }));
    const capM = rockDecor.clone(); capM.side = THREE.DoubleSide;
    const cap = ribbon(CH, 0.42, 0.62, (x, z, i) => CH[i].y + 0.32, capM), cap2 = ribbon(CH, -0.62, -0.42, (x, z, i) => CH[i].y + 0.32, capM);
    [bed, walls, cap, cap2].forEach((m) => { m.receiveShadow = true; scene.add(m); });
    const tex = waterTex.clone(); tex.repeat.set(1, 1); tex.needsUpdate = true;
    const wmat = new THREE.MeshStandardMaterial({ map: tex, color: "#b9dfe6", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.88, side: THREE.DoubleSide });
    acqWater = { mat: wmat, tex, mesh: null };
    setAcequia(1);
    ANIM.push((t, dt) => { tex.offset.y += dt * (0.25 + 0.55 * acqLevel); });

    // arroyo: lecho de grava húmeda, agua que sigue el relieve y piedras en las orillas y dentro del cauce
    const creekY = (x, z) => terrainH(x, z) + 0.06;
    const gravel = ribbon(CR, -0.62, 0.62, (x, z) => terrainH(x, z) + 0.025, new THREE.MeshStandardMaterial({ color: "#5d564c", roughness: 1, side: THREE.DoubleSide }));
    const creek = ribbon(CR, -0.3, 0.3, creekY, wmat, 1.2);
    gravel.receiveShadow = creek.receiveShadow = true; scene.add(gravel, creek);
    let seed = 91; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const stones = [];
    CR.forEach((p, i) => {
      const a = CR[Math.max(0, i - 1)], b = CR[Math.min(CR.length - 1, i + 1)];
      let tx = b.x - a.x, tz = b.z - a.z; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
      for (const side of [-1, 1]) if (rnd() < 0.85) { const o = side * (0.62 + rnd() * 0.45); stones.push([p.x + tz * o, p.z - tx * o, 0.2 + rnd() * 0.32]); }
      if (i % 3 === 1) { const o = (rnd() - 0.5) * 0.35; stones.push([p.x + tz * o, p.z - tx * o, 0.12 + rnd() * 0.1]); }
    });
    const st = new THREE.InstancedMesh(rockGeo(), rockDecor, stones.length), m5 = new THREE.Matrix4(), q5 = new THREE.Quaternion(), s5 = new THREE.Vector3(), p5 = new THREE.Vector3();
    stones.forEach(([x, z, sc], k) => { q5.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 6, rnd() * 3)); m5.compose(p5.set(x, terrainH(x, z) + sc * 0.3, z), q5, s5.set(sc * 1.3, sc * 0.85, sc * 1.1)); st.setMatrixAt(k, m5); });
    st.castShadow = st.receiveShadow = true; scene.add(st);

    // compuerta en la toma, donde el arroyo entra al canal: dos pilares de piedra, la tabla de metal levantada y el volante rojo
    const gi = 2, gp = CH[gi], gn = CH[gi + 1], ga = Math.atan2(gn.x - gp.x, gn.z - gp.z);
    const gate = new THREE.Group(); gate.position.set(gp.x, gp.y, gp.z); gate.rotation.y = ga;
    for (const s of [-1, 1]) { const pil = new THREE.Mesh(scaleBoxUV(new THREE.BoxGeometry(0.35, 1.5, 0.45), 0.35, 1.5, 0.45, 1), rockDecor); pil.position.set(s * 0.64, 0.5, 0); gate.add(pil); }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.16, 0.3), rockDecor); beam.position.y = 1.32; gate.add(beam);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.05), new THREE.MeshStandardMaterial({ color: "#4b5563", roughness: 0.5, metalness: 0.5 })); plate.position.y = 0.72; gate.add(plate);
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), metalM); screw.position.y = 1.4; gate.add(screw);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 8, 20), new THREE.MeshStandardMaterial({ color: "#c0392b", roughness: 0.5 })); wheel.rotation.x = Math.PI / 2; wheel.position.y = 1.78; gate.add(wheel);
    for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.03, 0.03), metalM); sp.position.y = 1.78; sp.rotation.y = (k * Math.PI) / 3; gate.add(sp); }
    scene.add(shadowed(gate)); addBox(gp.x + Math.cos(ga) * 0.64, gp.z - Math.sin(ga) * 0.64, 0.2, 0.25, ga); addBox(gp.x - Math.cos(ga) * 0.64, gp.z + Math.sin(ga) * 0.64, 0.2, 0.25, ga);
    marker("acequia", gp.x, gp.y + 2.6, gp.z);
    LOOKS.push({ id: "acequia", pos: { x: gp.x - 1.5, z: gp.z + 1.5 }, r: 4, label: { es: "Revisar la acequia", en: "Check the irrigation channel" }, focus: new THREE.Vector3(gp.x, gp.y + 0.8, gp.z), dist: 5.5, up: 0.6 });

    // chacra: tres parcelas con surcos, pirca de piedra hacia el río y plantas
    WP.fields.forEach((f) => {
      const nu = 16, nv = Math.round(Math.abs(f.z1 - f.z0) * 2);
      const patch = groundPatch(9.6, 17.6, f.z0, f.z1, nu, nv, 0.05, (i, j, c) => c.set(i % 2 ? "#6a4a32" : "#8a6440").multiplyScalar(0.92 + ((j * 7) % 5) * 0.02));
      scene.add(patch);
      const spots = [];
      for (let d = 10.2; d <= 17.1; d += 0.98) for (let z = f.z0 - 0.5; z >= f.z1 + 0.4; z -= f.kind === "papa" ? 0.85 : 0.75) { const x = riverX(z) + d; spots.push([x, terrainH(x, z) + 0.04, z]); }
      plantCrops(f.kind, spots);
    });
    const rocksN = 46, rocks = new THREE.InstancedMesh(rockGeo(), rockDecor, rocksN), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(), p4 = new THREE.Vector3();
    for (let k = 0; k < rocksN; k++) {
      const z = -62.5 - k * 0.62, x = riverX(z) + 9.1, sc = 0.32 + ((k * 37) % 10) * 0.02;
      q4.setFromEuler(new THREE.Euler(k, k * 2.3, k * 0.7)); m4.compose(p4.set(x, terrainH(x, z) + sc * 0.35, z), q4, s4.set(sc * 1.3, sc, sc)); rocks.setMatrixAt(k, m4);
    }
    rocks.castShadow = rocks.receiveShadow = true; scene.add(rocks);
  }

  // 2) Laguna de origen glaciar, con su cartel
  {
    const mat = new THREE.MeshStandardMaterial({ color: "#3fb3c4", roughness: 0.06, metalness: 0.15, transparent: true, opacity: 0.9, envMapIntensity: 1.4 });
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), mat); mesh.receiveShadow = true;
    scene.add(mesh); lakeWater = mesh; setLake(1);
    addCircle(LAKE.x, LAKE.z, LAKE.R - 0.6);
    const { x, z } = WP.lakeSign, y = terrainH(x, z), sign = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.95, 0.07), [woodM, woodM, woodM, woodM, new THREE.MeshStandardMaterial({ map: signTexture("Laguna glaciar", "Nace del deshielo"), roughness: 0.8 }), woodM]);
    board.position.y = 1.45; sign.add(board);
    for (const s of [-0.75, 0.75]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.6, 6), woodM); post.position.set(s, 0.8, -0.05); sign.add(post); }
    sign.position.set(x, y - 0.05, z); sign.rotation.y = -Math.PI / 2;   // mira hacia el río (oeste)
    scene.add(shadowed(sign)); addCircle(x, z, 1.1);
    marker("laguna", x, y + 2.8, z);
    LOOKS.push({ id: "laguna", pos: { x: x - 1.5, z }, r: 4.5, label: { es: "Mirar la laguna", en: "Look at the lake" }, focus: new THREE.Vector3(LAKE.x, LAKE.rim + 1, LAKE.z), dist: 17, up: 5 });
  }

  // 3) Marcas de piedra: hasta dónde llegaba el hielo
  WP.ice.forEach((p, k) => {
    const y = terrainH(p.x, p.z), g = new THREE.Group();
    const stone = new THREE.Mesh(scaleBoxUV(new THREE.BoxGeometry(0.45, 1.5, 0.35), 0.45, 1.5, 0.35, 1), rockDecor); stone.position.y = 0.55; g.add(stone);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.39), new THREE.MeshStandardMaterial({ map: plateTexture(String(p.year), "hielo · ice", "#1e3a5f"), roughness: 0.7 }));
    plate.position.set(0, 1.12, 0.181); g.add(plate);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.1, 0.37), new THREE.MeshStandardMaterial({ color: "#e8eef3", roughness: 0.5 })); band.position.y = 1.36; g.add(band);
    g.position.set(p.x, y - 0.2, p.z); g.rotation.y = -Math.PI / 2;   // la placa mira al río
    scene.add(shadowed(g)); if (k < 2) addCircle(p.x, p.z, 0.4);
  });
  {
    const a = WP.ice[0], ya = terrainH(a.x, a.z);
    marker("glaciar", a.x, ya + 2.5, a.z);
    LOOKS.push({ id: "glaciar", pos: { x: a.x - 1.2, z: a.z }, r: 3.6, label: { es: "Leer la marca del hielo", en: "Read the ice marker" },
      focus: new THREE.Vector3(WP.ice[1].x + 4, terrainH(WP.ice[1].x, WP.ice[1].z) + 1.5, (WP.ice[1].z + WP.ice[2].z) / 2), from: new THREE.Vector3(a.x - 3.5, ya + 2.4, a.z + 1.2) });
  }

  // 4) Estación meteorológica junto a la pista de temperatura
  {
    const { x, z } = WP.meteo, y = terrainH(x, z), g = new THREE.Group(), ra = rot(z);
    // caseta blanca de persianas (abrigo meteorológico) sobre patas
    for (const [lx, lz] of [[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.06), whiteM); leg.position.set(lx, 0.5, lz); g.add(leg); }
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.5), whiteM); box.position.y = 1.27; g.add(box);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 0.62), whiteM); roof.position.y = 1.58; roof.rotation.x = 0.08; g.add(roof);
    for (let k = 0; k < 5; k++) { const lv = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.02, 0.02), new THREE.MeshStandardMaterial({ color: "#c9ccd1" })); lv.position.set(0, 1.08 + k * 0.09, 0.26); lv.rotation.x = 0.5; g.add(lv); }
    // mástil con veleta, anemómetro y panel solar
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 3.8, 8), metalM); mast.position.set(1.15, 1.9, 0); g.add(mast);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.42), new THREE.MeshStandardMaterial({ color: "#1e3a8a", roughness: 0.3, metalness: 0.4 })); panel.position.set(1.15, 2.2, 0.28); panel.rotation.x = -0.7; g.add(panel);
    const vane = new THREE.Group(); vane.position.set(1.15, 3.85, 0);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.8), metalM);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.26), metalM); fin.position.z = -0.38;
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 8), metalM); head.rotation.x = Math.PI / 2; head.position.z = 0.44;
    vane.add(shaft, fin, head); g.add(vane);
    const cups = new THREE.Group(); cups.position.set(1.15, 3.45, 0);
    for (let k = 0; k < 3; k++) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.02), metalM); arm.position.x = 0.21; const cup = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), metalM);
      cup.rotation.z = Math.PI / 2; cup.position.x = 0.42; const a = new THREE.Group(); a.add(arm, cup); a.rotation.y = (k * Math.PI * 2) / 3; cups.add(a);
    }
    g.add(cups);
    // pluviómetro sobre un poste corto
    const rpost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), woodM); rpost.position.set(-0.95, 0.45, 0.5);
    const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.42, 14), whiteM); gauge.position.set(-0.95, 1.1, 0.5); g.add(rpost, gauge);
    // cerco de alambre y cartel
    const fenceH = 1.05, hw = 1.9;
    for (const [lx, lz] of [[-hw, -hw], [hw, -hw], [-hw, hw], [hw, hw], [0, -hw], [-hw, 0], [hw, 0]]) { const fp = new THREE.Mesh(new THREE.BoxGeometry(0.08, fenceH, 0.08), woodM); fp.position.set(lx, fenceH / 2, lz); g.add(fp); }
    for (const h of [0.45, 0.9]) for (const [lx, lz, len, ry] of [[0, -hw, hw * 2, 0], [-hw, 0, hw * 2, Math.PI / 2], [hw, 0, hw * 2, Math.PI / 2], [-hw * 0.55, hw, hw * 0.9, 0], [hw * 0.55, hw, hw * 0.9, 0]]) {
      const wire = new THREE.Mesh(new THREE.BoxGeometry(len, 0.015, 0.015), metalM); wire.position.set(lx, h, lz); wire.rotation.y = ry; g.add(wire);
    }
    const sign = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.05), [woodM, woodM, woodM, woodM, new THREE.MeshStandardMaterial({ map: signTexture("Estación", "meteorológica"), roughness: 0.8 }), woodM]);
    sign.position.set(-hw + 0.7, 0.75, hw + 0.06); g.add(sign);
    g.position.set(x, y - 0.05, z); g.rotation.y = ra - Math.PI / 2;   // el cartel (frente +z) mira al río
    scene.add(shadowed(g)); addBox(x, z, hw + 0.1, hw + 0.1, g.rotation.y);
    ANIM.push((t) => { cups.rotation.y = t * 5.5; vane.rotation.y = Math.sin(t * 0.25) * 0.7 + Math.sin(t * 1.9) * 0.06; });
    const fx = x + Math.sin(g.rotation.y) * (hw + 1.6), fz = z + Math.cos(g.rotation.y) * (hw + 1.6);
    marker("meteo", x, y + 4.8, z);
    LOOKS.push({ id: "meteo", pos: { x: fx, z: fz }, r: 4.5, label: { es: "Ver la estación meteorológica", en: "Look at the weather station" }, focus: new THREE.Vector3(x, y + 1.6, z), dist: 6.5, up: 0.8 });
  }

  // 5) Andenes en la ladera oeste (papa y maíz)
  {
    const T = WP.terr, segL = 2.75, nSeg = Math.round((T.z1 - T.z0) / segL);
    const fieldM = [new THREE.MeshStandardMaterial({ map: TX.dry, color: "#9aa452", roughness: 1 }), new THREE.MeshStandardMaterial({ map: TX.dry, color: "#c2a35a", roughness: 1 })];
    const wallM = new THREE.MeshStandardMaterial({ map: TX.rock, normalMap: TX.rockN, roughness: 0.95, color: "#d8cfc2" });
    let prevH = -Infinity, firstH = 0, midH = 0;
    for (let k = 0; k < T.n; k++) {
      const dF = T.d0 - k * T.depth, dM = dF - T.depth / 2, dB = dF - T.depth;
      let sum = 0; for (let s = 0; s < nSeg; s++) { const zc = T.z0 + (s + 0.5) * segL; sum += terrainH(riverX(zc) + dB, zc); }
      const H = Math.max(sum / nSeg + 0.2, prevH + 1.0); prevH = H; if (!k) firstH = H; if (k === 2) midH = H;
      const crops = [];
      for (let s = 0; s < nSeg; s++) {
        const zc = T.z0 + (s + 0.5) * segL, ra = rot(zc), cx = riverX(zc) + dM;
        let lo = Infinity; for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const [wx, wz] = toWorld(cx, zc, ra, lx * T.depth / 2, lz * segL / 2); lo = Math.min(lo, terrainH(wx, wz)); }
        const bottom = lo - 0.6, hgt = H - bottom;
        const geo = scaleBoxUV(new THREE.BoxGeometry(T.depth, hgt, segL + 0.02), T.depth, hgt, segL, 1.4);
        const blk = new THREE.Mesh(geo, [wallM, wallM, fieldM[k % 2], wallM, wallM, wallM]);
        blk.position.set(cx, bottom + hgt / 2, zc); blk.rotation.y = ra; blk.castShadow = blk.receiveShadow = true; scene.add(blk);
        addFloor(cx, zc, T.depth / 2, segL / 2 + 0.01, ra, H);
        for (let r = -1; r <= 1; r++) for (let c2 = 0; c2 < 3; c2++) {
          const [wx, wz] = toWorld(cx, zc, ra, r * 0.95, -segL / 2 + 0.45 + c2 * (segL / 3));
          crops.push([wx, Math.max(H, terrainH(wx, wz)), wz]);
        }
      }
      plantCrops(k % 2 ? "maiz" : "papa", crops);
    }
    const zc = (T.z0 + T.z1) / 2, lx = riverX(zc) + T.d0 + 2.2;
    marker("andenes", lx, firstH + 2.4, zc);
    LOOKS.push({ id: "andenes", pos: { x: lx, z: zc }, r: 4.5, label: { es: "Observar los andenes", en: "Look at the terraces" }, focus: new THREE.Vector3(riverX(zc) + T.d0 - T.depth * 2.5, midH + 1, zc), dist: 15, up: 4 });
  }

  // 6) Puente colgante de cuerda y tablas, entre el pueblo y la otra orilla
  {
    const z = WP.bridgeZ, a = rot(z), cx = riverX(z), half = 8.6;
    const [wx, wz] = toWorld(cx, z, a, -half, 0), [ex, ez] = toWorld(cx, z, a, half, 0);
    const yDeck = Math.max(terrainH(wx, wz), terrainH(ex, ez), WATER(z) + 1.1) + 0.12;
    const g = new THREE.Group(); g.position.set(cx, yDeck, z); g.rotation.y = a;
    const sag = (x) => -0.16 * (1 - (x / half) ** 2);
    const plankM = new THREE.MeshStandardMaterial({ color: "#8a6440", roughness: 0.9 });
    for (let x = -half + 0.25; x <= half - 0.2; x += 0.56) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 1.3), plankM); p.position.set(x, sag(x) - 0.04, 0); p.rotation.z = Math.sin(x * 3.1) * 0.015; g.add(p); }
    for (const sz of [-0.7, 0.7]) {
      const rail = new THREE.CatmullRomCurve3([-half - 0.3, -half / 2, 0, half / 2, half + 0.3].map((x) => new THREE.Vector3(x, 1.25 + sag(x) * 2.2, sz)));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(rail, 40, 0.035, 6), ropeM));
      const low = new THREE.CatmullRomCurve3([-half, 0, half].map((x) => new THREE.Vector3(x, sag(x) - 0.02, sz)));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(low, 30, 0.03, 6), ropeM));
      for (let x = -half + 0.8; x < half; x += 1.1) { const top = 1.25 + sag(x) * 2.2, bot = sag(x); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, top - bot, 4), ropeM); h.position.set(x, (top + bot) / 2, sz); g.add(h); }
      for (const ex2 of [-half - 0.3, half + 0.3]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.4, 7), woodM); post.position.set(ex2, 0.4, sz); g.add(post);
        const stone = new THREE.Mesh(rockGeo(), rockDecor); stone.scale.set(0.5, 0.35, 0.5); stone.position.set(ex2, -0.65, sz); g.add(stone);
      }
    }
    scene.add(shadowed(g));
    addFloor(cx, z, half + 0.6, 0.72, a, yDeck - 0.04);
    for (const sx of [-1, 1]) for (const sz of [-0.7, 0.7]) { const [px, pz] = toWorld(cx, z, a, sx * (half + 0.3), sz); addCircle(px, pz, 0.18); }
  }

  // 7) Cartel de la cuenca a la entrada del valle (solo con los datos del Santa)
  if (!window.ZONE) {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 560;
    const k = c.getContext("2d");
    k.fillStyle = "#5b3a24"; k.fillRect(0, 0, 1024, 560);
    for (let n = 0; n < 90; n++) { k.fillStyle = `rgba(0,0,0,${Math.random() * 0.1})`; k.fillRect(0, Math.random() * 560, 1024, 2 + Math.random() * 3); }
    k.strokeStyle = "#f2e2c0"; k.lineWidth = 10; k.strokeRect(18, 18, 988, 524);
    k.textAlign = "center"; k.fillStyle = "#fff6e0"; k.font = "bold 150px 'Space Grotesk', Inter, sans-serif"; k.fillText("RÍO SANTA", 512, 200, 940);
    k.fillStyle = "#ffd166"; k.font = "bold 50px Inter, sans-serif"; k.fillText("Callejón de Huaylas · Áncash, Perú", 512, 290, 940);
    k.fillStyle = "#f2e2c0"; k.fillRect(90, 330, 844, 4);
    k.font = "bold 44px Inter, sans-serif"; k.fillStyle = "#fff6e0";
    k.textAlign = "left"; k.fillText("← Cordillera Negra", 70, 410); k.textAlign = "right"; k.fillText("Cordillera Blanca →", 954, 410);
    k.textAlign = "center"; k.fillStyle = "#cfe8ff"; k.font = "600 40px Inter, sans-serif"; k.fillText("Huaraz · 3 052 m s. n. m.", 512, 490, 940);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const { x, z } = WP.sign, y = terrainH(x, z), g = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.5, 0.12), [woodM, woodM, woodM, woodM, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 }), woodM]); board.position.y = 2.75;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.12, 0.5), woodM); roof.position.set(0, 4.08, 0.05);
    g.add(board, roof);
    for (const s of [-1.95, 1.95]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 4.2, 8), woodM); post.position.set(s, 2.05, -0.1); g.add(post);
      const base = new THREE.Mesh(rockGeo(), rockDecor); base.scale.set(0.45, 0.3, 0.45); base.position.set(s, 0.05, -0.1); g.add(base); addCircle(x + s * 0.8, z, 0.3); }
    const sx = riverX(173) + 8, sz = 173;
    g.position.set(x, y - 0.1, z); g.rotation.y = Math.atan2(sx - x, sz - z);
    scene.add(shadowed(g)); addCircle(x, z, 0.4);
  }
}
// El canal se llena o se vacía con la época (lluvias = 1, seca ≈ 0.3)
function setAcequia(level) {
  if (!acqWater) return;
  acqLevel = level;
  if (acqWater.mesh) { scene.remove(acqWater.mesh); acqWater.mesh.geometry.dispose(); }
  const w = 0.12 + 0.28 * level, h = 0.06 + 0.2 * level;
  acqWater.mesh = ribbon(ACQ_CH, -w, w, (x, z, i) => ACQ_CH[i].y + 0.02 + h, acqWater.mat, 1.6);
  acqWater.mesh.receiveShadow = true; scene.add(acqWater.mesh);
}
// La laguna crece a medida que el glaciar retrocede (frac: 0 = primer año de la serie, 1 = hoy)
function setLake(frac) {
  if (!lakeWater) return;
  const level = LAKE.rim - 0.15 - 0.85 * (1 - frac), r = LAKE.R * Math.sqrt(Math.max(0.05, 1 - (LAKE.rim - level) / 2.2));
  lakeWater.position.set(LAKE.x, level, LAKE.z); lakeWater.scale.set(r, 1, r);
}
buildWaterLandscape();

// Dentro de las casas: el cuadro y la pantalla
OPEN_HOUSES.forEach((h) => LOOKS.push({ id: h.disc, pos: h.look.pos, r: 2.3, label: h.look.label, focus: h.look.focus, from: h.look.from }));

// Mirador en la ladera oeste, con binoculares hacia la Cordillera Blanca
const MIRADOR = { x: 0, z: 0, y: 0, eye: new THREE.Vector3() };
const PEAKS = [];
{
  const { x, z } = SPOTS.mirador, hw = 1.9;
  const deckY = Math.max(terrainH(x - hw, z - hw), terrainH(x + hw, z - hw), terrainH(x - hw, z + hw), terrainH(x + hw, z + hw)) + 0.15;
  const wood = new THREE.MeshStandardMaterial({ color: "#7a5032", roughness: 0.85 }), dark = new THREE.MeshStandardMaterial({ color: "#4a2f1d", roughness: 0.85 });
  const g = new THREE.Group(); g.position.set(x, deckY, z);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, 0.16, hw * 2), wood); deck.position.y = -0.08; g.add(deck);
  for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const hgt = deckY - terrainH(x + px * (hw - 0.1), z + pz * (hw - 0.1)) + 0.6;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, hgt, 0.16), dark); leg.position.set(px * (hw - 0.1), -hgt / 2, pz * (hw - 0.1)); g.add(leg);
  }
  // barandas al este (hacia la vista) y a los lados; se entra por atrás, donde la ladera llega al nivel del piso
  const rail = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az), r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.08), wood);
    r.position.set((ax + bx) / 2, 0.95, (az + bz) / 2); r.rotation.y = -Math.atan2(bz - az, bx - ax); g.add(r);
    for (const k of [0, 0.5, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.08), wood); p.position.set(ax + (bx - ax) * k, 0.47, az + (bz - az) * k); g.add(p); }
    addBox(x + (ax + bx) / 2, z + (az + bz) / 2, Math.abs(bx - ax) / 2 + 0.06, Math.abs(bz - az) / 2 + 0.06, 0);
  };
  rail(hw, -hw, hw, hw); rail(-0.4, -hw, hw, -hw); rail(-0.4, hw, hw, hw);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.25, 8), new THREE.MeshStandardMaterial({ color: "#333", metalness: 0.5, roughness: 0.4 })); post.position.set(hw - 0.45, 0.62, 0);
  const bino = new THREE.Group(); bino.position.set(hw - 0.45, 1.35, 0); bino.rotation.z = 0.22;
  for (const sz of [-0.11, 0.11]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.42, 14), new THREE.MeshStandardMaterial({ color: "#1f2937", metalness: 0.4, roughness: 0.4 })); b.rotation.z = -Math.PI / 2; b.position.z = sz; bino.add(b); }
  g.add(post, bino);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(g); addFloor(x, z, hw, hw, 0, deckY); addCircle(x + hw - 0.45, z, 0.25);
  marker("huascaran", x, deckY + 3.4, z);
  Object.assign(MIRADOR, { x, z, y: deckY, use: { x: x + hw - 1.1, z } });
  MIRADOR.eye.set(x + hw - 0.9, deckY + 1.75, z);
  // Cumbres visibles desde el mirador: las más altas de la cordillera este, con nombres reales (relieve ilustrativo)
  const cand = [];
  for (let zz = 10; zz <= 236; zz += 4) for (let dx = 50; dx <= 170; dx += 4) { const xx = riverX(zz) + dx; cand.push([terrainH(xx, zz), xx, zz]); }
  cand.sort((a, b) => b[0] - a[0]);
  const visible = (px, py, pz) => { for (let k = 1; k < 40; k++) { const t = k / 40, sx = lerp(MIRADOR.eye.x, px, t), sz = lerp(MIRADOR.eye.z, pz, t); if (terrainH(sx, sz) > lerp(MIRADOR.eye.y, py, t) + 0.5) return false; } return true; };
  const picked = [];
  for (const [hh, xx, zz] of cand) { if (picked.length >= 5) break; if (picked.some((p) => Math.hypot(p[1] - xx, p[2] - zz) < 46)) continue; if (visible(xx, hh, zz)) picked.push([hh, xx, zz]); }
  picked.sort((a, b) => Math.hypot(a[1] - HUAS.x, a[2] - HUAS.z) - Math.hypot(b[1] - HUAS.x, b[2] - HUAS.z));   // la más cercana al macizo es el Huascarán
  const top = picked[0], north = picked.slice(1).filter((p) => p[2] < top[2]).sort((a, b) => b[2] - a[2]), south = picked.slice(1).filter((p) => p[2] >= top[2]).sort((a, b) => a[2] - b[2]);
  const put = (p, name, alt, main) => PEAKS.push({ name, alt, main: !!main, pos: new THREE.Vector3(p[1], p[0], p[2]) });
  if (top) put([terrainH(HUAS.x, HUAS.z + 9), HUAS.x, HUAS.z + 9], "Huascarán", "6 768 m", true);
  [["Huandoy", "6 395 m"], ["Santa Cruz", "6 259 m"], ["Alpamayo", "5 947 m"], ["Champará", "5 735 m"]].forEach((n, k) => north[k] && put(north[k], ...n));
  [["Chopicalqui", "6 354 m"], ["Hualcán", "6 122 m"], ["Copa", "6 188 m"], ["Tocllaraju", "6 034 m"]].forEach((n, k) => south[k] && put(south[k], ...n));
}

// Llamas y alpacas que pastan en la pampa del este
const ANIMALS = [];
const PASTURE = { z0: 58, z1: 106, d0: 12, d1: 38 };
function spawnCamelid(alpaca, color, accent, k) {
  const a = buildCamelid({ alpaca, color, accent });
  const z = lerp(PASTURE.z0, PASTURE.z1, (k * 0.37) % 1), x = riverX(z) + lerp(PASTURE.d0, PASTURE.d1, (k * 0.61) % 1);
  a.group.position.set(x, terrainH(x, z), z); scene.add(a.group);
  const st = { a, kind: alpaca ? "alpaca" : "llama", x, z, yaw: k * 2.1, tx: x, tz: z, wait: 1 + k, graze: 0, col: { x, z, r: alpaca ? 0.55 : 0.65 } };
  DYN.push(st.col); ANIMALS.push(st);
}
[["#f1ebe0", "#d63a4a"], ["#7a5a3e", "#f2b632"], ["#2b2420", "#1f7a4d"], ["#e9e1d3", "#2d6fb3"]].forEach(([c, a], k) => spawnCamelid(false, c, a, k));
[["#efe3c8"], ["#c9a77c"], ["#ffffff"]].forEach(([c], k) => spawnCamelid(true, c, null, k + 4));
// Vizcachas entre las rocas
const VIZ = [];
for (let k = 0; k < 3; k++) {
  const z = -30 + k * 19, x = riverX(z) + 22 + (k % 2) * 3, v = buildVizcacha();
  v.group.position.set(x, terrainH(x, z), z); scene.add(v.group);
  VIZ.push({ v, x, z, hop: null, yaw: 0 });
}
// Cóndores planeando sobre la cordillera
const CONDORS = [0, 1].map((k) => { const c = buildCondor(); scene.add(c.group); return { c, r: 55 + k * 22, h: 82 + k * 14, sp: 0.07 - k * 0.018, ph: k * 2.4, cx: riverX(40) + 62, cz: 40 }; });
const hearts = [], heartMat = heartSprite();
function puffHearts(x, y, z) {
  for (let k = 0; k < 4; k++) { const s = new THREE.Sprite(heartMat.clone()); s.scale.setScalar(0.35); s.position.set(x + (Math.random() - 0.5) * 0.6, y, z + (Math.random() - 0.5) * 0.6); scene.add(s); hearts.push({ s, t: -k * 0.12 }); }
}
// Ondas en el agua al pisar el río
const ripples = [];
function ripple(x, z, size) {
  const r = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.4, 32), new THREE.MeshBasicMaterial({ color: "#e8fbff", transparent: true, opacity: 0.7, depthWrite: false }));
  r.rotation.x = -Math.PI / 2; r.position.set(x, WATER(z) + 0.04, z); scene.add(r); ripples.push({ r, t: 0, size });
}

// =====================================================================
// Jugador: caminar, correr, agua, colisiones y cámara
// =====================================================================
const player = { x: riverX(173) + 8, z: 173, yaw: 0, pitch: -0.05, y: 0, bob: 0, step: 0, inWater: false, moving: false };
player.yaw = Math.atan2(player.x - inti.position.x, player.z - inti.position.z);
const keys = new Set();
let mode = "title";           // title | cine | dialog | explore | clue | finale | look | inspect
let cine = null;              // vuelo de cámara
let aim = null;               // giro suave de la cámara hacia un objetivo
const audio = createAudio(), sfx = audio;
const WALK = 3.3, RUN = 6.6, RIVER_W = 4.3, EYE = 1.75;
const coarse = matchMedia("(pointer: coarse)").matches;
const inRiver = (x, z) => Math.abs(x - riverX(z)) < RIVER_W && z < 245 && !(floorAt(x, z) > WATER(z));
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

function placeCamera(dt, moving) {
  const target = groundHeight(player.x, player.z) + (player.inWater ? EYE - 0.15 : EYE);
  player.y = player.y ? lerp(player.y, target, Math.min(1, dt * 10)) : target;
  camera.position.set(player.x, player.y + (moving ? Math.sin(player.bob) * 0.04 : 0), player.z);
  camera.rotation.set(player.pitch, player.yaw, 0);
}
function clampToValley() {
  player.z = clamp(player.z, Z_MIN + 12, Z_MAX - 4);
  const rx = riverX(player.z);
  player.x = clamp(player.x, rx - westW(player.z) - 18, rx + eastW(player.z) + 18);
}
// Girar la cámara con suavidad hacia un punto (pistas, Inti)
function aimAt(p, y) {
  const dx = p.x - player.x, dz = p.z - player.z, dist = Math.hypot(dx, dz);
  const ty = y ?? groundHeight(p.x, p.z) + 1.4, eye = groundHeight(player.x, player.z) + EYE;
  aim = { yaw: Math.atan2(-dx, -dz), pitch: clamp(Math.atan2(ty - eye, Math.max(1, dist)), -0.6, 0.6) };
}
function updateAim(dt) {
  if (!aim) return;
  const k = Math.min(1, dt * 5), dy = angDiff(aim.yaw, player.yaw);
  player.yaw += dy * k; player.pitch += (aim.pitch - player.pitch) * k;
  if (Math.abs(dy) < 0.008 && Math.abs(aim.pitch - player.pitch) < 0.008) aim = null;
}

// Mirar arrastrando (ratón o dedo)
let drag = null;
canvas.addEventListener("pointerdown", (e) => {
  if (mode === "dialog") return advanceDialog();
  if (mode === "explore") { drag = { x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch {} }
});
canvas.addEventListener("pointermove", (e) => {
  if (!drag || mode !== "explore") return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY };
  player.yaw -= dx * 0.0045; player.pitch = clamp(player.pitch - dy * 0.0035, -1.1, 0.9);
  aim = null;
});
const endDrag = () => { drag = null; };
canvas.addEventListener("pointerup", endDrag); canvas.addEventListener("pointercancel", endDrag);
canvas.addEventListener("wheel", (e) => { if (mode !== "explore") return; e.preventDefault(); cycleTool(Math.sign(e.deltaY)); }, { passive: false });

window.addEventListener("keydown", (e) => {
  if (e.target instanceof Element && e.target.closest("input, textarea, select")) return;   // las flechas mueven el slider, no al jugador
  if (!$("tut").classList.contains("hidden")) return;
  const k = e.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift"].includes(k)) keys.add(k);
  if (mode === "inspect") { if (["e", " ", "enter", "escape"].includes(k)) { e.preventDefault(); endInspect(); } return; }
  if (mode === "look") { if (["e", " ", "escape"].includes(k)) { e.preventDefault(); endLook(); } else if (k === "+" || k === "=") zoomLook(-1); else if (k === "-") zoomLook(1); return; }
  if (k === "e" && mode === "explore") interact();
  if (k === "q" && mode === "explore") $("next").click();
  const dg = /^Digit([1-4])$/.exec(e.code) || /^Numpad([1-4])$/.exec(e.code);
  if (mode === "explore" && dg) equip(SLOTS[+dg[1] - 1]);
  if ((k === "b" || k === "i") && (mode === "explore" || mode === "finale")) toggleBag();
  if ((k === " " || k === "enter") && mode === "dialog") { e.preventDefault(); advanceDialog(); }
  if (k === "escape") {
    if (!$("science").classList.contains("hidden")) closeScience();
    else if (!$("bag").classList.contains("hidden")) toggleBag(false);
    else if (mode === "clue" && $("panel").dataset.phase !== "measure") closePanel();
  }
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());

// Joystick táctil (celulares)
const joy = { x: 0, y: 0, active: false };
{
  const base = $("joy"), knob = $("joyKnob");
  let id = null;
  const move = (e) => {
    const r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2); const m = Math.hypot(dx, dy);
    if (m > 1) { dx /= m; dy /= m; }
    joy.x = dx; joy.y = dy; knob.style.transform = `translate(${dx * 34}px, ${dy * 34}px)`;
  };
  base.addEventListener("pointerdown", (e) => { id = e.pointerId; try { base.setPointerCapture(id); } catch {} joy.active = true; move(e); });
  base.addEventListener("pointermove", (e) => { if (e.pointerId === id) move(e); });
  const end = () => { id = null; joy.active = false; joy.x = joy.y = 0; knob.style.transform = ""; };
  base.addEventListener("pointerup", end); base.addEventListener("pointercancel", end);
}

function updatePlayer(dt) {
  let f = 0, s = 0;
  if (keys.has("w") || keys.has("arrowup")) f += 1;
  if (keys.has("s") || keys.has("arrowdown")) f -= 1;
  if (keys.has("d")) s += 1;
  if (keys.has("a")) s -= 1;
  if (joy.active) { f -= joy.y; s += joy.x; }
  if (keys.has("arrowleft")) { player.yaw += dt * 1.8; aim = null; }
  if (keys.has("arrowright")) { player.yaw -= dt * 1.8; aim = null; }
  updateAim(dt);
  const water = inRiver(player.x, player.z);
  const run = keys.has("shift") || (joy.active && Math.hypot(joy.x, joy.y) > 0.92);
  let moving = false, speed = 0;
  if (Math.hypot(f, s) > 0.12) {
    speed = (run ? RUN : WALK) * (water ? 0.5 : 1);
    const len = Math.max(1, Math.hypot(f, s)), sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
    player.x += ((-sin * f + cos * s) / len) * speed * dt;
    player.z += ((-cos * f - sin * s) / len) * speed * dt;
    moving = true;
  }
  if (water && moving) player.z -= 0.9 * dt;      // la corriente empuja río abajo
  collide(player, 0.38);
  clampToValley();
  const nowWater = inRiver(player.x, player.z);
  if (nowWater && !player.inWater) { sfx.splash(); ripple(player.x, player.z, 1.8); }
  player.inWater = nowWater; player.moving = moving;
  if (moving) {
    const fast = speed > WALK * 1.15, rate = (fast ? 2.9 : 1.9) * (nowWater ? 0.8 : 1);
    player.step += dt * rate; player.bob += dt * rate * Math.PI;
    if (player.step >= 1) {
      player.step -= 1;
      const surface = nowWater ? "water" : floorAt(player.x, player.z) > terrainH(player.x, player.z) + 0.15 ? "wood" : "grass";
      sfx.step(surface, fast);
      if (nowWater) ripple(player.x, player.z, 0.9);
    }
  }
  placeCamera(dt, moving);
}

// =====================================================================
// Herramienta en la mano (como en Minecraft): barra inferior + modelo en primera persona
// =====================================================================
let equipped = null;
const handScene = new THREE.Scene(), handCam = new THREE.PerspectiveCamera(50, 1, 0.01, 10);
handScene.add(new THREE.HemisphereLight("#ffffff", "#6b5a45", 1.6));
{ const l = new THREE.DirectionalLight("#fff4e0", 2.2); l.position.set(-1, 2, 2); handScene.add(l); }
const hand = { kind: null, want: null, k: 0, use: 0, pivot: new THREE.Group(), model: null };
{
  // Mano en primera persona: palma, cuatro dedos que rodean el mango y pulgar por delante.
  const skin = new THREE.MeshStandardMaterial({ color: "#c58a5c", roughness: 0.55 }), skin2 = new THREE.MeshStandardMaterial({ color: "#b67a4f", roughness: 0.6 });
  const sleeve = new THREE.MeshStandardMaterial({ color: "#2f5f8a", roughness: 0.9 }), cuffM = new THREE.MeshStandardMaterial({ color: "#f2e6c9", roughness: 0.9 });
  hand.grip = new THREE.Group(); hand.pivot.add(hand.grip);
  hand.build = (R) => {   // R: radio del mango que se sujeta
    hand.grip.clear();
    const T = 0.0125, ring = R + T * 0.9;
    // dedos: arcos que salen de los nudillos (lado derecho), rodean el mango por detrás y asoman por delante
    [[0.031, 1], [0.008, 1.02], [-0.015, 0.98], [-0.036, 0.86]].forEach(([y, k]) => {
      const tube = T * k, arc = 3.55;
      const f = new THREE.Mesh(new THREE.TorusGeometry(ring, tube, 10, 24, arc), skin);
      f.rotation.x = -Math.PI / 2; f.position.y = y; hand.grip.add(f);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(tube, 12, 10), skin2);
      tip.position.set(Math.cos(arc) * ring, y, -Math.sin(arc) * ring); hand.grip.add(tip);
      const knuckle = new THREE.Mesh(new THREE.SphereGeometry(tube * 1.12, 12, 10), skin);
      knuckle.position.set(ring, y, 0); hand.grip.add(knuckle);
    });
    // palma y dorso de la mano, del lado derecho del mango
    const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), skin);
    palm.scale.set(0.03, 0.052, 0.034); palm.position.set(ring + 0.016, -0.004, -0.004); hand.grip.add(palm);
    // pulgar: cruza por delante del mango, por encima de los dedos
    const thumbBase = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), skin);
    thumbBase.scale.set(0.022, 0.026, 0.02); thumbBase.position.set(ring * 0.75, 0.018, ring * 0.72); hand.grip.add(thumbBase);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(T * 1.02, 0.03, 6, 12), skin);
    thumb.rotation.z = Math.PI / 2 - 0.35; thumb.position.set(ring * 0.05, 0.038, ring + T * 0.65); hand.grip.add(thumb);
    const thumbTip = new THREE.Mesh(new THREE.SphereGeometry(T * 1.02, 12, 10), skin2);
    thumbTip.position.set(-ring * 0.55, 0.046, ring * 0.82); hand.grip.add(thumbTip);
    // muñeca, puño de la camisa y manga
    const wrist = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.03, 6, 12), skin);
    wrist.position.set(ring + 0.02, -0.068, 0.004); wrist.rotation.z = 0.28; hand.grip.add(wrist);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.032, 18), cuffM);
    cuff.position.set(ring + 0.038, -0.105, 0.006); cuff.rotation.z = 0.28; hand.grip.add(cuff);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.32, 6, 14), sleeve);
    arm.position.set(ring + 0.09, -0.29, 0.02); arm.rotation.z = 0.28; hand.grip.add(arm);
  };
  hand.pivot.visible = false; handScene.add(hand.pivot);
}
// Por dónde se sujeta cada herramienta (en unidades del modelo) y el grosor del mango
const GRIP = { termometro: { y: -0.08, r: 0.04 }, pluviometro: { y: -0.1, r: 0.1 }, sonda: { y: 0.075, r: 0.03 }, correntometro: { y: 0.16, r: 0.03 } };
function updateHand(dt) {
  if (hand.kind !== hand.want) {
    hand.k = Math.max(0, hand.k - dt * 7);
    if (hand.k === 0) {
      if (hand.model) hand.pivot.remove(hand.model);
      hand.kind = hand.want; hand.model = null;
      if (hand.kind) {
        const S = 0.34, gp = GRIP[hand.kind];
        hand.model = buildTool(hand.kind); hand.model.scale.setScalar(S); hand.model.position.y = -gp.y * S;
        hand.model.traverse((o) => { o.castShadow = false; }); hand.pivot.add(hand.model);
        hand.build(gp.r * S);
      }
      hand.pivot.visible = !!hand.kind;
    }
  } else if (hand.kind) hand.k = Math.min(1, hand.k + dt * 4.5);
  hand.use = Math.max(0, hand.use - dt * 1.4);
  const e = 1 - (1 - hand.k) * (1 - hand.k), hh = Math.tan((handCam.fov * Math.PI) / 360) * 0.6, hw = hh * handCam.aspect;
  const bob = player.moving ? Math.sin(player.bob) * 0.008 : 0, use = Math.sin(hand.use * Math.PI);
  hand.pivot.position.set(hw * (0.6 - use * 0.35), -hh * 0.42 - (1 - e) * 0.4 + bob + use * 0.05, -0.6 - use * 0.12);
  hand.pivot.rotation.set(-0.12 + (1 - e) * 1.1 - use * 0.5, -0.62, 0.1);
  hand.pivot.scale.setScalar(handCam.aspect < 1 ? 0.72 : 1);
  if (hand.model?.userData.spin) hand.model.userData.spin.rotation.y += dt * 8;
}
function renderHotbar(pulse) {
  $("hotbar").innerHTML = SLOTS.map((k, i) => {
    const has = inventory.has(k), t = TOOLS[k];
    return `<button class="hslot${has ? "" : " empty"}${equipped === k ? " on" : ""}${pulse === k ? " pulse" : ""}" data-k="${k}" aria-label="${has ? t.name : g("hot_empty")}" title="${has ? t.name : g("hot_empty")}">
      ${has ? icon(t.icon, COLORS[t.icon], 40) : ""}<i>${i + 1}</i></button>`;
  }).join("");
  $("hotLabel").textContent = equipped ? TOOLS[equipped].name : "";
}
function equip(kind, silent) {
  if (!kind || !inventory.has(kind)) { if (!silent) sfx.miss(); return; }
  equipped = equipped === kind ? null : kind;
  hand.want = equipped; sfx.equip(); renderHotbar(); near = undefined;
}
function cycleTool(dir) {
  const list = [null, ...SLOTS.filter((k) => inventory.has(k))];
  if (list.length < 2) return;
  const next = list[(list.indexOf(equipped) + dir + list.length) % list.length];
  if (next) equip(next); else if (equipped) equip(equipped);
}
$("hotbar").addEventListener("click", (e) => { const b = e.target.closest(".hslot"); if (b && mode === "explore") equip(b.dataset.k); });

// =====================================================================
// Interfaz: HUD, brújula con objetivo, etiquetas, diálogo, tarjetas y mochila
// =====================================================================
let score = 0;
const MYTH_PTS = 20;
const byId = (id) => VARS.find((v) => v.id === id);
const MYTHS = [
  byId("temp") && byId("temp").direction === "up" && { id: "temp", truth: "true" },
  byId("snow") && { id: "glacier", truth: "false" },
  byId("runoff") && byId("runoff").direction === "flat" && { id: "runoff", truth: "unk" },
  NINO && { id: "nino", truth: "false" },
  byId("rain") && byId("rain").direction === "down" && { id: "rain", truth: "true" },
].filter(Boolean);
if (MYTHS.length < 3) MYTHS.length = 0;       // sin suficientes datos para la ronda, se omite
const MAX = 100 * stations.length + 100 + 25 * DISC.length + MYTH_PTS * MYTHS.length;

$("titleLogo").innerHTML = icon("mountain", COLORS.sky, 88);
$("startGly").innerHTML = glyph("go", 22);
$("scoreIco").innerHTML = icon("star", COLORS.star, 34);
$("sciBtn").innerHTML = glyph("info", 24);
$("labBtn").innerHTML = glyph("flask", 24);
$("helpBtn").innerHTML = glyph("help", 24);
$("dataBtn").innerHTML = glyph("chart", 24);
$("sndBtn").innerHTML = glyph("sound", 24);
$("bagBtn").innerHTML = glyph("bag", 24) + '<span class="badge hidden" id="bagBadge"></span>';
$("dlgAvatar").innerHTML = avatar(64);
$("dlgMore").innerHTML = glyph("go", 18);
$("bubbleMore").innerHTML = glyph("go", 14);
$("tracker").innerHTML = stations.map((s) => `<span class="slot" data-i="${s.i}" title="${vt(s.v, "name")}">${icon(s.v.id, COLORS[s.v.id], 34)}</span>`).join("");
renderHotbar();

// ---------- objetivo actual y brújula ----------
function objective() {
  const st = stations.find((s) => !s.solved);
  if (!st) return { key: "inti", label: g("obj_inti"), pos: inti.position, ico: "search", col: COLORS.sky, hint: g("obj_inti_hint") };
  const tool = TOOL_FOR[st.v.id], t = TOOLS[tool];
  if (tool && !inventory.has(tool)) {
    const h = HIDE[tool];
    return { key: "tool-" + tool, label: g("obj_tool", { the: the(tool) }), pos: h.zone(), ico: h.ico, col: COLORS.star, hint: tr(h.hint), zone: true };
  }
  return { key: "st-" + st.i, label: g("obj_station", { i: st.i + 1, station: vt(st.v, "station") }), pos: st.pos, ico: st.v.id, col: COLORS[st.v.id],
    hint: t ? g("obj_hint_tool", { the: the(tool) }) : g("obj_hint") };
}
const PXD = 3;   // píxeles por grado en la brújula
{
  const names = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
  let h = "";
  for (let d = 0; d <= 1080; d += 45) h += `<span class="${d % 90 ? "minor" : "major"}" style="left:${d * PXD}px">${names[(d / 45) % 8]}</span>`;
  $("compassStrip").innerHTML = h;
  $("compassStrip").style.width = `${1080 * PXD}px`;
}
const navState = { key: null, label: "", dist: "" };
function updateNav() {
  if (mode !== "explore") return;
  const half = $("compass").clientWidth / 2;
  const deg = (((-player.yaw * 180) / Math.PI) % 360 + 360) % 360;
  $("compassStrip").style.transform = `translateX(${half - (deg + 360) * PXD}px)`;
  const o = objective(), dx = o.pos.x - player.x, dz = o.pos.z - player.z, dist = Math.hypot(dx, dz);
  const bearing = (Math.atan2(dx, -dz) * 180) / Math.PI;
  const diff = ((bearing - deg + 540) % 360) - 180, lim = half - 16, x = clamp(diff * PXD, -lim, lim);
  const mark = $("compassMark");
  mark.style.transform = `translateX(${x}px)`;
  mark.classList.toggle("left", diff * PXD < -lim); mark.classList.toggle("right", diff * PXD > lim);
  mark.classList.toggle("ahead", Math.abs(diff) < 6);
  if (navState.key !== o.key) { navState.key = o.key; mark.innerHTML = icon(o.ico, o.col, 26); const n = $("next"); n.classList.remove("flash"); void n.offsetWidth; n.classList.add("flash"); }
  $("next").classList.toggle("near", dist < 15);   // ya llegaste: queda solo la brújula
  if (navState.label !== o.label) { navState.label = o.label; $("nextText").textContent = o.label; }
  const dTxt = dist < 6 ? g("here") : `${Math.round(dist / 5) * 5} m`;
  if (navState.dist !== dTxt) { navState.dist = dTxt; $("objDist").textContent = dTxt; }
  // puntos dorados: cosas por descubrir cerca
  const dots = $("compassDots").children; let n = 0;
  for (const l of NEARBY) {
    if (n >= dots.length) break;
    if (l.when && !l.when()) continue;
    const p = l.pos(), ddx = p.x - player.x, ddz = p.z - player.z, dd = Math.hypot(ddx, ddz);
    if (dd > 75 || dd < 4) continue;
    const df = (((Math.atan2(ddx, -ddz) * 180) / Math.PI - deg + 540) % 360) - 180;
    if (Math.abs(df * PXD) > lim) continue;
    dots[n].style.transform = `translateX(${df * PXD}px)`; dots[n].style.opacity = clamp(1.3 - dd / 75, 0.35, 1); n++;
  }
  for (; n < dots.length; n++) dots[n].style.opacity = 0;
}
function layoutNav() {
  const nav = $("nav"), hud = $("hud");
  if (hud.classList.contains("hidden")) { nav.style.top = "16px"; nav.style.left = "50%"; return; }
  const L = hud.firstElementChild.getBoundingClientRect(), R = hud.lastElementChild.getBoundingClientRect(), w = nav.offsetWidth || 380;
  if (R.left - L.right >= w + 24 && Math.abs(L.top - R.top) < 20) {
    nav.style.top = "14px"; nav.style.left = `${clamp(innerWidth / 2, L.right + 12 + w / 2, R.left - 12 - w / 2)}px`;
  } else { nav.style.top = `${Math.max(L.bottom, R.bottom) + 8}px`; nav.style.left = "50%"; }
}
$("next").addEventListener("click", () => {
  const o = objective();
  aimAt(o.pos, o.key === "inti" ? inti.position.y + INTI.headTop - 0.4 : undefined); sfx.click();
  showCard({ ico: icon(o.ico, o.col, 48), kicker: o.zone ? g("k_zone") : g("k_obj"), title: o.label, text: o.hint, ms: 9000 });
});

// ---------- etiquetas flotantes en el mundo ----------
const tagLayer = $("tags");
const tags = stations.map((s) => {
  const el = document.createElement("div");
  el.className = "tag glass";
  el.classList.add("only"); el.innerHTML = icon(s.v.id, COLORS[s.v.id], 44);
  tagLayer.appendChild(el);
  return { el, anchor: s.pos.clone().add(new THREE.Vector3(0, s.v.id === "runoff" ? 7 : 10.5, 0)), s, max: 170, when: () => !stationLocked(s) };
});
function addTag(html, anchor, max, extra = {}) {
  const el = document.createElement("div"); el.className = "tag glass"; el.innerHTML = html; tagLayer.appendChild(el);
  const t = { el, anchor, s: null, max, ...extra }; tags.push(t); return t;
}
const intiTagEntry = addTag(`${avatar(38)}<div><div class="t">Inti</div><div class="s" data-i18n="inti_role">${t("inti_role")}</div></div>`, new THREE.Vector3(), 170, { inti: true });
OPEN_HOUSES.forEach((h) => { h.tag = addTag(icon("home", COLORS.star, 44), h.tagAnchor, 70); h.tag.el.classList.add("only"); });
addTag(icon("mountain", COLORS.snow, 44), new THREE.Vector3(MIRADOR.x, MIRADOR.y + 3.6, MIRADOR.z), 90).el.classList.add("only");

const vtmp = new THREE.Vector3();
function updateTags() {
  const show = mode === "explore" || mode === "dialog";
  const wv = innerWidth, hv = innerHeight;
  const navB = $("nav").classList.contains("hidden") ? 0 : $("nav").getBoundingClientRect().bottom;
  const hudBottom = Math.max($("hud").getBoundingClientRect().bottom, navB) + 12;
  const bottomSafe = hv - 190;   // deja libre indicador, barra de herramientas y joystick
  intiTagEntry.anchor.copy(inti.position).add(new THREE.Vector3(0, INTI.headTop + 0.45, 0));
  // Primero se mide todo (lecturas) y al final se escribe cada estilo una sola vez.
  const cand = [];
  for (const t of tags) {
    t.show = false;
    if (!show || (t.inti && dlg) || (t.when && !t.when())) continue;
    const dist = camera.position.distanceTo(t.anchor);
    vtmp.copy(t.anchor).project(camera);
    if (vtmp.z >= 1 || dist > t.max || dist < 3) continue;
    const x = (vtmp.x * 0.5 + 0.5) * wv, y = (-vtmp.y * 0.5 + 0.5) * hv;
    const sc = clamp(28 / dist, 0.55, 1.05);
    const w = t.el.offsetWidth * sc, h = t.el.offsetHeight * sc;
    const box = { l: x - w / 2, r: x + w / 2, t: y - h, b: y };
    if (box.t < hudBottom || box.b > bottomSafe || box.l < 8 || box.r > wv - 8) continue;
    cand.push({ t, dist, box, x, y, sc });
  }
  cand.sort((a, b) => a.dist - b.dist);
  const placed = [];
  const top = inti.position.clone().add(new THREE.Vector3(0, INTI.headTop, 0)).project(camera);
  const bot = inti.position.clone().project(camera);
  if (show && top.z < 1 && bot.z < 1) {   // Inti cuenta como obstáculo: ningún cartel lejano le tapa la cara
    const yt = (-top.y * 0.5 + 0.5) * hv, yb = (-bot.y * 0.5 + 0.5) * hv, xc = (bot.x * 0.5 + 0.5) * wv, hw = (yb - yt) * 0.32;
    placed.push({ l: xc - hw, r: xc + hw, t: yt, b: yb, dist: camera.position.distanceTo(inti.position), inti: true });
  }
  for (const id of ["bubble", "card"]) {   // el globo y la tarjeta también son obstáculos para los carteles
    const el = $(id); if (el.classList.contains("hidden")) continue;
    const r = el.getBoundingClientRect(); placed.push({ l: r.left, r: r.right, t: r.top, b: r.bottom });
  }
  for (const c of cand) {
    if (placed.some((p) => (!p.inti || (!c.t.inti && p.dist < c.dist)) && c.box.l < p.r + 6 && c.box.r > p.l - 6 && c.box.t < p.b + 6 && c.box.b > p.t - 6)) continue;
    placed.push(c.box); c.t.show = true;
    c.t.el.style.transform = `translate(${c.x}px, ${c.y}px) translate(-50%, -100%) scale(${c.sc})`;
  }
  for (const t of tags) { const o = t.show ? "1" : "0"; if (t.el.style.opacity !== o) t.el.style.opacity = o; }
}

// ---------- diálogo: globo sobre la cabeza de Inti (o cuadro abajo si no se le ve) ----------
let dlg = null;
const INTI_SPK = { obj: INTI, get name() { return "Inti"; } };
function say(lines, done, speaker = INTI_SPK) {
  dlg = { lines, i: 0, shown: 0, done, tick: 0, spk: speaker };
  setDialogText("");
  $("bubbleWho").textContent = speaker.name; $("dlgWho").textContent = speaker === INTI_SPK ? t("inti_who") : speaker.name;
  $("dlgAvatar").innerHTML = speaker.portrait ? speaker.portrait(64) : avatar(64);
  mode = "dialog";
  const o = speaker.obj.group.position;
  aimAt(o, o.y + speaker.obj.headTop * speaker.obj.group.scale.y - 0.35);   // mirarle a la cara
  syncChrome();
}
function setDialogText(txt) { $("dlgLine").textContent = txt; $("bubbleText").textContent = txt; }
function advanceDialog() {
  if (!dlg) return;
  const line = dlg.lines[dlg.i];
  if (dlg.shown < line.length) { dlg.shown = line.length; setDialogText(line); return; }
  dlg.i++; dlg.shown = 0;
  sfx.click();
  if (dlg.i >= dlg.lines.length) {
    const done = dlg.done; dlg = null;
    $("dialog").classList.add("hidden"); $("bubble").classList.add("hidden");
    mode = "explore"; syncChrome();
    done && done();
  }
}
function updateDialog(dt) {
  if (!dlg) return;
  const line = dlg.lines[dlg.i];
  if (dlg.shown < line.length) {
    dlg.shown = Math.min(line.length, dlg.shown + dt * 38);
    setDialogText(line.slice(0, Math.floor(dlg.shown)));
    dlg.tick += dt; if (dlg.tick > 0.11) { dlg.tick = 0; sfx.type(); }
  }
}
function positionBubble() {
  const bubble = $("bubble"), box = $("dialog");
  if (!dlg) { bubble.classList.add("hidden"); box.classList.add("hidden"); return; }
  const so = dlg.spk.obj, anchor = so.group.position.clone(); anchor.y += so.headTop * so.group.scale.y + 0.3;
  const dist = camera.position.distanceTo(anchor);
  vtmp.copy(anchor).project(camera);
  let ok = vtmp.z < 1 && dist < 32, x = 0, y = 0;
  if (ok) {
    x = (vtmp.x * 0.5 + 0.5) * innerWidth; y = (-vtmp.y * 0.5 + 0.5) * innerHeight;
    const w = bubble.offsetWidth || 340, h = bubble.offsetHeight || 110;
    const hudB = $("hud").getBoundingClientRect().bottom + 12;
    if (x < -40 || x > innerWidth + 40) ok = false;
    x = clamp(x, w / 2 + 12, innerWidth - w / 2 - 12);
    y = Math.max(y, hudB + h);
    if (y > innerHeight - 30) ok = false;
  }
  bubble.classList.toggle("hidden", !ok); box.classList.toggle("hidden", ok);
  if (ok) bubble.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
}
$("dialog").addEventListener("click", advanceDialog);
$("bubble").addEventListener("click", advanceDialog);

// ---------- elementos que dependen del modo ----------
function syncChrome() {
  const exploring = mode === "explore";
  $("hud").classList.toggle("hidden", ["title", "cine", "look", "inspect"].includes(mode));
  $("nav").classList.toggle("hidden", !exploring);
  $("hotbar").classList.toggle("hidden", !exploring);
  $("joy").classList.toggle("hidden", !exploring || !coarse);
  $("hint").style.visibility = exploring ? "" : "hidden";   // la ayuda de teclas solo se ve al explorar
  if (!exploring) $("prompt").classList.add("hidden");
  if (exploring) updateNav();
  layoutNav();
}

let hintTimer = null;
function showHint() {
  if (coarse) return;
  $("hint").classList.remove("hidden"); $("hint").style.opacity = 1;
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => { $("hint").style.opacity = 0; setTimeout(() => $("hint").classList.add("hidden"), 1000); }, 16000);
}

// ---------- todo lo que se puede usar al acercarse ----------
// Las pistas se desbloquean en orden: solo se ve e investiga la siguiente (y las ya resueltas).
const stationLocked = (s) => stations.some((x) => x.i < s.i && !x.solved);
function stationNeed(s) {
  const tool = TOOL_FOR[s.v.id];
  if (s.solved || !tool) return "ok";
  if (!inventory.has(tool)) return "missing";
  return equipped === tool ? "ok" : "equip";
}
function useStation(s) {
  const need = stationNeed(s), tool = TOOL_FOR[s.v.id], t = TOOLS[tool];
  if (need === "missing") {
    sfx.miss();
    return showCard({ ico: icon(t.icon, COLORS.ko, 48), kicker: g("k_missing"), title: g("p_need", { the: the(tool) }), text: tr(HIDE[tool].hint), ms: 8000 });
  }
  if (need === "equip") {
    sfx.miss(); renderHotbar(tool);
    return showCard({ ico: icon(t.icon, COLORS[t.icon], 48), kicker: g("k_equip"), title: g("p_equip", { the: the(tool) }), text: coarse ? g("equip_touch") : g("equip_key", { n: SLOTS.indexOf(tool) + 1 }), ms: 6000 });
  }
  openClue(s);
}
const INTERACT = [];
stations.forEach((s) => INTERACT.push({ pos: () => s.pos, r: s.v.id === "runoff" ? 11 : 9, act: () => useStation(s), when: () => !stationLocked(s),
  key: () => (stationNeed(s) === "equip" && !coarse ? String(SLOTS.indexOf(TOOL_FOR[s.v.id]) + 1) : "E"),
  label: () => { const n = stationNeed(s), k = TOOL_FOR[s.v.id]; return s.solved ? t("prompt_again") : !k ? t("prompt_inv") : n === "missing" ? g("p_need", { the: the(k) }) : n === "equip" ? g("p_equip", { the: the(k) }) : g("p_measure", { the: the(k) }); } }));
INTERACT.push({ pos: () => inti.position, r: 4.2, label: () => t("prompt_inti"), act: () => talkToInti(), inti: true });
VILLAGERS.forEach((q) => INTERACT.push({ pos: () => q.v.group.position, r: 3.4, label: () => g("p_talk", { name: persona(q.id).name }), act: () => talkTo(q), who: q }));
PICKUPS.forEach((p) => INTERACT.push({ pos: () => p, r: 2.4, when: () => !p.taken, label: () => g("p_take", { the: the(p.kind) }), act: () => takeTool(p) }));
ANIMALS.forEach((a) => INTERACT.push({ pos: () => a.a.group.position, r: 3.2, label: () => g("p_pet", { a: g("animals")[a.kind] }), act: () => pet(a) }));
LOOKS.forEach((l) => INTERACT.push({ pos: () => l.pos, r: l.r, label: () => tr(l.label), act: () => inspect(l) }));
INTERACT.push({ pos: () => MIRADOR.use, r: 2.4, label: () => g("p_bino"), act: () => binoculars() });
// Lo que aparece como punto dorado en la brújula cuando estás cerca
const NEARBY = [
  ...LOOKS.map((l) => ({ pos: () => l.pos, when: () => !found.has(l.id) })),
  { pos: () => MIRADOR.use, when: () => !found.has("huascaran") },
  ...PICKUPS.map((p) => ({ pos: () => p, when: () => !p.taken && Math.hypot(p.x - player.x, p.z - player.z) < 25 })),
];

let near = null;
function updatePrompt() {
  if (mode !== "explore") { $("prompt").classList.add("hidden"); near = null; return; }
  let best = null, bk = 1;
  for (const it of INTERACT) {
    if (it.when && !it.when()) continue;
    const p = it.pos(), k = Math.hypot(p.x - player.x, p.z - player.z) / it.r;
    if (k < bk) { bk = k; best = it; }
  }
  if (best !== near) {
    near = best;
    const p = $("prompt");
    if (!best) p.classList.add("hidden");
    else { p.classList.add("hidden"); void p.offsetWidth; p.classList.remove("hidden"); }
  }
  if (near) {
    const txt = near.label(), key = near.key ? near.key() : "E";
    if ($("promptText").textContent !== txt) $("promptText").textContent = txt;
    if ($("promptKey").textContent !== key) $("promptKey").textContent = key;
  }
}
$("prompt").addEventListener("click", () => interact());
function interact() { if (near) near.act(); }

function talkToInti() {
  const left = stations.filter((s) => !s.solved).length;
  if (!left) return finale();
  const o = objective();
  say([left === stations.length ? g("talk_first") : g("talk_left", { n: left }), o.zone ? o.hint : g("talk_gold")]);
}
// Los vecinos cuentan su duda; cuando su pista está resuelta, agradecen y repiten lo que dicen los datos.
function talkTo(q) {
  const p = persona(q.id); if (!p) return;
  const spk = { obj: q.v, name: p.name, portrait: (n) => portrait(personaLook(q.id), n) };
  q.talking = true;
  const done = () => { q.talking = false; };
  if (q.s.solved) { const a = p.a.replace(/^(Para|For) [^:]+:\s*/, ""); say([g("v_thanks"), a.charAt(0).toUpperCase() + a.slice(1)], done, spk); }
  else say([p.q], done, spk);
}
// Inti se acerca para la conversación final
function bringInti() {
  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
  const x = player.x + fx * 4.2, z = player.z + fz * 4.2;
  inti.position.set(x, groundHeight(x, z), z);
}

// ---------- tarjetas (descubrimientos, herramientas, avisos) ----------
let cardTimer = null;
function showCard({ ico, kicker, title, text, ms = 8000 }) {
  const c = $("card");
  c.innerHTML = `${ico}<div class="ct"><div class="k">${kicker}</div><b>${title}</b><p>${text}</p></div><button class="x" aria-label="Cerrar">${glyph("close", 14)}</button>`;
  const navB = $("nav").classList.contains("hidden") ? 0 : $("nav").getBoundingClientRect().bottom;
  c.style.top = `${Math.max($("hud").getBoundingClientRect().bottom, navB) + 10}px`;
  c.classList.remove("hidden"); c.classList.remove("in"); void c.offsetWidth; c.classList.add("in");
  clearTimeout(cardTimer); cardTimer = setTimeout(() => c.classList.add("hidden"), ms);
  c.querySelector(".x").onclick = () => c.classList.add("hidden");
}
function addScore(n) {
  score += n; $("scoreVal").textContent = score;
  const el = $("score"); el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
}
let bagNew = 0;
function bagBadge(n = 1) { bagNew += n; const b = $("bagBadge"); b.textContent = bagNew; b.classList.toggle("hidden", !bagNew); }
function giveTool(kind) {
  inventory.add(kind); bagBadge(); sfx.pickup(); renderHotbar(kind);
  showCard({ ico: icon(TOOLS[kind].icon, COLORS[TOOLS[kind].icon], 48), kicker: g("k_new_tool"), title: TOOLS[kind].name,
    text: TOOLS[kind].desc });
}
function takeTool(p) {
  if (p.taken) return;
  p.taken = true; scene.remove(p.mesh, p.halo, ...(p.extra || []));
  giveTool(p.kind);
}
// Marca un descubrimiento. Devuelve true si es nuevo.
function markFound(id) {
  if (found.has(id) || !DISC.some((x) => x.id === id)) return false;
  found.add(id); addScore(25); bagBadge();
  MARKERS.filter((m) => m.id === id).forEach((m) => scene.remove(m.m));
  return true;
}
function discover(id) {
  if (!markFound(id)) return;
  const d = DISC.find((x) => x.id === id); sfx.discover();
  showCard({ ico: icon(d.ico, d.col, 48), kicker: g("k_disc", { n: found.size, m: DISC.length }), title: d.name, text: d.fact, ms: 10000 });
}
function pet(a) {
  const p = a.a.group.position;
  puffHearts(p.x, p.y + a.a.height, p.z); sfx.hum();
  a.wait = 3; a.look = 3;
  aimAt(p, p.y + a.a.height * 0.7);
  discover(a.kind);
}
function toggleBag(force) {
  const bag = $("bag"), open = force ?? bag.classList.contains("hidden");
  if (!open) { bag.classList.add("hidden"); if (mode !== "clue") { $("veil").classList.add("hidden"); document.body.classList.remove("modal"); } return; }
  bagNew = 0; bagBadge(0);
  const tools = SLOTS.map((k) => { const t = TOOLS[k]; return `<div class="slotc ${inventory.has(k) ? "" : "off"}">${icon(t.icon, inventory.has(k) ? COLORS[t.icon] : COLORS.neutral, 46)}
      <div><b>${t.name}</b><span>${inventory.has(k) ? t.desc : tr(HIDE[k].hint)}</span></div></div>`; }).join("");
  const disc = DISC.map((d) => found.has(d.id)
    ? `<div class="slotc">${icon(d.ico, d.col, 40)}<div><b>${d.name}</b><span>${d.fact}</span></div></div>`
    : `<div class="slotc off">${icon("search", COLORS.neutral, 40)}<div><b>???</b><span>${g("keep_exploring")}</span></div></div>`).join("");
  bag.innerHTML = `<button class="close" id="bClose" aria-label="${t("close")}">${glyph("close", 18)}</button>
    <div class="head" style="display:flex;gap:14px;align-items:center">${icon("bag", COLORS.star, 52)}<h2 class="display">${g("bag")}</h2></div>
    <h3>${g("bag_tools", { n: inventory.size, m: SLOTS.length })}</h3><div class="grid2">${tools}</div>
    <h3>${g("bag_disc", { n: found.size, m: DISC.length })}</h3><div class="grid2">${disc}</div>`;
  bag.classList.remove("hidden"); $("veil").classList.remove("hidden"); document.body.classList.add("modal");
  $("bClose").onclick = () => toggleBag(false);
}
$("bagBtn").onclick = () => toggleBag();

// ---------- inspección: la cámara se acerca al objeto y aparece su ficha ----------
let insp = null;
function inspect(l) {
  if (mode !== "explore") return;
  const d = DISC.find((x) => x.id === l.id), isNew = markFound(l.id);
  mode = "inspect"; aim = null; syncChrome(); $("card").classList.add("hidden");
  const far = camera.aspect < 1 ? clamp(1.1 / camera.aspect, 1, 2.2) : 1;
  let from = l.from && (l.id === "quenua" ? l.from.clone() : l.focus.clone().add(l.from.clone().sub(l.focus).multiplyScalar(far)));
  if (!from) {   // acercarse desde el lado donde está el jugador
    const dx = player.x - l.focus.x, dz = player.z - l.focus.z, m = Math.hypot(dx, dz) || 1, dist = l.dist * Math.min(far, 1.5);
    from = new THREE.Vector3(l.focus.x + (dx / m) * dist, 0, l.focus.z + (dz / m) * dist);
    from.y = Math.max(groundHeight(from.x, from.z) + 1.2, l.focus.y - 2 + (l.up || 0));
  }
  insp = { ready: false };
  flyTo(from.clone(), l.focus, 1.0, () => { if (insp) insp.ready = true; });
  isNew ? sfx.discover() : sfx.open();
  $("inspIco").innerHTML = icon(d.ico, d.col, 54);
  $("inspKicker").textContent = isNew ? g("k_disc", { n: found.size, m: DISC.length }) : g("k_seen");
  $("inspTitle").textContent = d.name; $("inspText").textContent = d.fact;
  $("inspKey").textContent = coarse ? g("insp_touch") : g("insp_key");
  const el = $("inspect"); el.classList.remove("hidden"); el.classList.remove("in"); void el.offsetWidth; el.classList.add("in");
}
function endInspect() {
  if (!insp) return;
  insp = null; $("inspect").classList.add("hidden");
  const eye = new THREE.Vector3(player.x, groundHeight(player.x, player.z) + EYE, player.z);
  const cp = Math.cos(player.pitch), fwd = new THREE.Vector3(-Math.sin(player.yaw) * cp, Math.sin(player.pitch), -Math.cos(player.yaw) * cp);
  flyTo(eye, eye.clone().add(fwd), 0.6, () => { mode = "explore"; syncChrome(); });
}
$("inspect").addEventListener("click", endInspect);

// ---------- binoculares del mirador: mirar, acercar y reconocer los nevados ----------
let look = null;
const peakEls = PEAKS.map((p) => { const el = document.createElement("div"); el.className = "plabel" + (p.main ? " main" : ""); el.innerHTML = `<b></b><span></span>`; el.querySelector("b").textContent = p.name; el.querySelector("span").textContent = p.alt; $("binocLabels").appendChild(el); return el; });
function binoculars() {
  if (mode !== "explore") return;
  mode = "look"; aim = null; syncChrome(); $("card").classList.add("hidden");
  const main = PEAKS.find((p) => p.main) || { pos: new THREE.Vector3(MIRADOR.eye.x + 100, MIRADOR.eye.y + 40, MIRADOR.eye.z) };
  const dx = main.pos.x - MIRADOR.eye.x, dz = main.pos.z - MIRADOR.eye.z;
  look = { fov0: camera.fov, fov: 26, cur: 26, yaw: Math.atan2(-dx, -dz) + 0.22, pitch: Math.atan2(main.pos.y - MIRADOR.eye.y, Math.hypot(dx, dz)) - 0.05, held: 0, drag: null };
  layoutBinoc();
  $("binoc").classList.remove("hidden");
  $("binocHint").textContent = coarse ? g("bino_touch") : g("bino_key"); $("binocExit").textContent = g("bino_exit");
}
function layoutBinoc() {
  const W = innerWidth, H = innerHeight, single = W < H * 0.9;
  const r = single ? Math.min(W * 0.46, H * 0.3) : Math.min(W * 0.26, H * 0.4), cy = H / 2, c1 = single ? W / 2 : W / 2 - r * 0.78, c2 = single ? W / 2 : W / 2 + r * 0.78;
  if (look) Object.assign(look, { r, c1, c2, cy });
  $("binocSvg").setAttribute("viewBox", `0 0 ${W} ${H}`);
  const blur = Math.max(6, r * 0.07), rr = r - blur * 0.6;
  $("binocSvg").innerHTML = `<defs><filter id="bf" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${blur}"/></filter>
    <mask id="bm"><rect width="${W}" height="${H}" fill="#fff"/><g filter="url(#bf)"><circle cx="${c1}" cy="${cy}" r="${rr}" fill="#000"/><circle cx="${c2}" cy="${cy}" r="${rr}" fill="#000"/></g></mask></defs>
    <rect width="${W}" height="${H}" fill="#05070c" mask="url(#bm)"/>
    <g stroke="rgba(255,255,255,.75)" stroke-width="1.5"><line x1="${W / 2 - 14}" y1="${cy}" x2="${W / 2 - 4}" y2="${cy}"/><line x1="${W / 2 + 4}" y1="${cy}" x2="${W / 2 + 14}" y2="${cy}"/><line x1="${W / 2}" y1="${cy - 14}" x2="${W / 2}" y2="${cy - 4}"/><line x1="${W / 2}" y1="${cy + 4}" x2="${W / 2}" y2="${cy + 14}"/></g>`;
}
function zoomLook(dir) { if (!look) return; look.fov = clamp(look.fov * (dir > 0 ? 1.18 : 0.85), 7, 38); sfx.zoom(); }
function updateLook(dt) {
  look.cur += (look.fov - look.cur) * Math.min(1, dt * 8);
  camera.fov = look.cur; camera.updateProjectionMatrix();
  camera.position.copy(MIRADOR.eye);
  camera.rotation.set(look.pitch, look.yaw, 0);
  camera.updateMatrixWorld();
  const W = innerWidth, H = innerHeight;
  let best = null, bd = look.r * 0.3;
  PEAKS.forEach((p, i) => {
    const el = peakEls[i];
    vtmp.copy(p.pos).project(camera);
    const x = (vtmp.x * 0.5 + 0.5) * W, y = (-vtmp.y * 0.5 + 0.5) * H;
    const inside = vtmp.z < 1 && (Math.hypot(x - look.c1, y - look.cy) < look.r * 0.9 || Math.hypot(x - look.c2, y - look.cy) < look.r * 0.9);
    el.style.opacity = inside ? 1 : 0;
    if (!inside) return;
    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    const d = Math.hypot(x - W / 2, y - look.cy); if (d < bd) { bd = d; best = i; }
  });
  peakEls.forEach((el, i) => el.classList.toggle("focus", i === best));
  look.held = best != null && PEAKS[best].main ? look.held + dt : 0;
  if (look.held > 0.6 && !found.has("huascaran")) discover("huascaran");
}
function endLook() {
  if (!look) return;
  camera.fov = look.fov0; camera.updateProjectionMatrix();
  player.yaw = look.yaw; player.pitch = clamp(look.pitch, -0.3, 0.5);
  look = null; $("binoc").classList.add("hidden"); mode = "explore"; syncChrome();
}
{
  const b = $("binoc");
  b.addEventListener("pointerdown", (e) => { if (!look || e.target.closest("button")) return; look.drag = { x: e.clientX, y: e.clientY }; try { b.setPointerCapture(e.pointerId); } catch {} });
  b.addEventListener("pointermove", (e) => {
    if (!look?.drag) return;
    const k = (look.cur / 60) * 0.0042, dx = e.clientX - look.drag.x, dy = e.clientY - look.drag.y; look.drag = { x: e.clientX, y: e.clientY };
    look.yaw -= dx * k; look.pitch = clamp(look.pitch - dy * k, -0.5, 1.2);
  });
  const up = () => { if (look) look.drag = null; };
  b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
  b.addEventListener("wheel", (e) => { e.preventDefault(); zoomLook(Math.sign(e.deltaY)); }, { passive: false });
  $("binocIn").addEventListener("click", () => zoomLook(-1));
  $("binocOut").addEventListener("click", () => zoomLook(1));
  $("binocExit").addEventListener("click", endLook);
}

// =====================================================================
// Panel de pista: predecir -> medir -> revelar
// =====================================================================
const fmt = (x, d = 0) => x.toLocaleString(locale(), { minimumFractionDigits: d, maximumFractionDigits: d });
const signed = (x, d = 0) => (x > 0 ? "+" : x < 0 ? "−" : "") + fmt(Math.abs(x), d);

function headline(v) {
  if (v.direction === "flat") return { big: t("flat_big"), sub: t("flat_sub"), cls: "flat" };
  const what = vt(v, v.direction === "up" ? "more" : "less");
  if (v.id === "temp") return { big: `${signed(v.change, 1)}&nbsp;°C`, sub: t("than_in", { what, start: v.start }), cls: v.direction };
  return { big: `${signed(v.change_pct)}&nbsp;%`, sub: t("than_in", { what, start: v.start }), cls: v.direction };
}
const short = (v) => (v.direction === "flat" ? t("opt_flat").toLowerCase() : v.id === "temp" ? `${signed(v.change, 1)}&nbsp;°C` : `${signed(v.change_pct)}&nbsp;%`);
const valueText = (v, x) => (v.id === "temp" ? `${fmt(x, 1)}&nbsp;°C` : v.id === "snow" ? `${fmt(x)}&nbsp;%` : `${fmt(x)}&nbsp;mm`);

function openClue(st) {
  if (mode !== "explore") return;
  mode = "clue"; aim = null; hand.use = 1; syncChrome();
  $("card").classList.add("hidden");
  $("veil").classList.remove("hidden"); document.body.classList.add("modal");
  const p = $("panel");
  p.classList.remove("hidden");
  st.solved ? renderReveal(st, false) : renderAsk(st);
  sfx.open();
}
function closePanel() {
  $("panel").classList.add("hidden"); $("veil").classList.add("hidden"); document.body.classList.remove("modal");
  panelRe = null;
  mode = "explore"; syncChrome();
  if (stations.every((s) => s.solved) && !closePanel.done) {
    closePanel.done = true;
    setTimeout(() => { bringInti(); MYTHS.length ? say([t("all_clues"), t("myth_intro")], openMyths) : say([t("all_clues"), t("fly_over")], finale); }, 300);
  }
}

function quechuaLine(id) {
  const q = quechua(id); if (!q) return "";
  return `<div class="quline"><b>${q.word}</b> <span>${q.gloss}</span>${q.pending ? `<em title="${t("qu_pending")}">*</em>` : ""}</div>`;
}
function personaCard(id) {
  const p = persona(id), L = personaLook(id); if (!p || !L) return "";
  return `<div class="persona">${portrait(L, 48)}<div><div class="pwho"><b>${p.name}</b> <span>${p.role}</span></div><div class="pq">${p.q}</div></div></div>`;
}
function personaAnswer(id) {
  const p = persona(id), L = personaLook(id); if (!p || !L) return "";
  return `<div class="pans">${portrait(L, 36)}<div>${p.a}</div></div>`;
}
function header(st, closable = true) {
  return `${closable ? `<button class="close" aria-label="${t("close")}" id="pClose">${glyph("close", 18)}</button>` : ""}
    <div class="head">${icon(st.v.id, COLORS[st.v.id], 68)}
      <div><div class="kicker">${t("clue_kicker", { i: st.i + 1, n: stations.length, station: vt(st.v, "station") })}</div>
      <h2 class="display">${vt(st.v, "name")}</h2>${quechuaLine(st.v.id)}</div></div>`;
}

let panelRe = null;   // vuelve a dibujar el panel abierto (al cambiar de idioma)
function renderAsk(st) {
  if (st.v.kind === "elnino") return renderNinoAsk(st);
  const p = $("panel"); p.dataset.phase = "ask"; panelRe = () => renderAsk(st);
  const opts = [["up", t("opt_up"), COLORS.temp], ["down", t("opt_down"), COLORS.rain], ["flat", t("opt_flat"), COLORS.neutral]];
  p.innerHTML = `${header(st)}
    ${personaCard(st.v.id)}
    <div class="q">${t("ask_q", { start: st.v.start, noun: vt(st.v, "noun") })}</div>
    <div class="choices">${opts.map(([k, l, c]) => `<button class="choice" data-k="${k}">${icon(k, c, 58)}<span>${l}</span></button>`).join("")}</div>`;
  $("pClose").onclick = closePanel;
  p.querySelectorAll(".choice").forEach((b) => b.addEventListener("click", () => {
    st.guess = b.dataset.k; st.solved = true;
    renderMeasure(st);
  }));
}
function renderMeasure(st) {
  const p = $("panel"); p.dataset.phase = "measure"; panelRe = null;
  const k = TOOL_FOR[st.v.id];
  p.innerHTML = `${header(st, false)}
    <div class="measure"><div class="spin" aria-hidden="true"></div>
      <div style="flex:1;min-width:0"><div class="q" style="margin:0 0 12px">${k ? g("measuring", { the: the(k) }) : g("measuring_sat")}</div>
      <div class="mbar"><div></div></div>
      <div class="sub" style="font-size:.95rem;margin-top:10px">${g("comparing", { n: st.v.end - st.v.start + 1 })}</div></div></div>`;
  sfx.measure();
  setTimeout(() => { if ($("panel").dataset.phase === "measure") renderReveal(st, true); }, 1500);
}

function renderReveal(st, fresh) {
  if (st.v.kind === "elnino") return renderNinoReveal(st, fresh);
  const v = st.v, p = $("panel"); p.dataset.phase = "reveal"; panelRe = () => renderReveal(st, false);
  const h = headline(v), ok = st.guess === v.direction;
  const allRight = fresh && stations.every((s) => s.solved) && stations.every((s) => s.guess === s.v.direction);
  const dots = [1, 2, 3, 4, 5].map((k) => `<i class="${k <= v.certainty ? "on" : ""}" style="animation-delay:${0.5 + k * 0.08}s"></i>`).join("");
  const certLabel = t("cert_labels")[v.certainty];
  const extra = v.direction === "flat" && v.years_needed != null ? `<div class="sub" style="font-size:.98rem">${t("years_more", { n: v.years_needed })}</div>` : "";
  const note = vt(v, "note") ? `<div class="sub" style="font-size:.9rem;opacity:.85">${vt(v, "note")}</div>` : "";
  p.innerHTML = `${header(st)}
    <div class="result">
      <div class="viz">${v.id === "temp" ? thermoSVG(v) : tankSVG(v)}</div>
      <div>
        <div class="big ${h.cls}">${h.big}</div>
        <div class="sub">${h.sub}</div>
        ${extra}${note}
        ${v.direction === "flat" ? "" : `<div class="ba">
          <div><div class="y">${v.start}</div><div class="v">${valueText(v, v.before)}</div></div>
          ${glyph("go", 22, "rgba(255,255,255,.6)")}
          <div><div class="y">${v.end}</div><div class="v">${valueText(v, v.now)}</div></div>
        </div>`}
      </div>
      ${sparkSVG(v, st.color)}
    </div>
    <div class="meta">
      <div class="cert">${t("certainty")} <span class="dots">${dots}</span> <b style="color:#fff">${certLabel}</b></div>
      <div class="stamp ${v.direction === "flat" || v.evidence ? "no" : "ok"}">${v.direction === "flat" ? t("stamp_none") : v.evidence ? (t("evidence")[v.evidence] || v.evidence.toUpperCase()) : t("stamp_ok")}</div>
    </div>
    ${st.guess ? `<div class="verdict ${ok ? "ok" : "ko"}">${icon(ok ? "check" : "search", ok ? COLORS.ok : COLORS.ko, 40)}
       <div><b>${ok ? t("v_ok") : t("v_ko")}</b>${allRight ? ` <span style="color:var(--gold);font-weight:700">${t("v_all")}</span>` : ""}</div></div>` : ""}
    ${personaAnswer(v.id)}
    <div class="srcline">${t("test_line", { p: v.p < 0.001 ? "< 0.001" : `= ${fmt(v.p, 3)}`, s: `${signed(v.per_decade, Math.abs(v.per_decade) < 10 ? 2 : 0)} ${unitT(v.unit)}` })}</div>
    <div class="panel-actions"><a class="btn ghost sm" href="datos.html#v=${v.id}" target="_blank" rel="noopener">${glyph("chart", 20)} ${t("explore_data")}</a>${v.url ? `<a class="btn ghost sm" href="${v.url}" target="_blank" rel="noopener">${glyph("science", 20)} ${t("src_btn")}</a>` : ""}<button class="btn" id="pGo">${stations.every((s) => s.solved) ? t("close_case") : t("keep")} ${glyph("go", 20)}</button></div>`;
  $("pClose").onclick = closePanel; $("pGo").onclick = closePanel;
  if (fresh) revealEffects(st, ok, allRight);
}
// efectos al resolver una pista: puntos, marcador, estación iluminada
function revealEffects(st, ok, allRight) {
  sfx.reveal();
  setTimeout(() => (ok ? sfx.win() : sfx.miss()), 900);
  if (ok) setTimeout(() => addScore(100), 950);
  $("tracker").querySelector(`[data-i="${st.i}"]`).classList.add("done");
  tags[st.i].el.classList.add("done");
  st.ring.material.color.set("#4ade80"); st.beam.material.uniforms.uColor.value.set("#4ade80");
  if (allRight) setTimeout(() => addScore(100), 1600);
}

// ---------- Pista falsa: El Niño ----------
const ninoParams = () => ({ peak: NINO.peak, mm: fmt(NINO.mm), pct: fmt(NINO.pct), w: NINO.w, first: NINO.first, last: NINO.last, s1: signed(NINO.f1.m, 0), s2: signed(NINO.f2.m, 0) });
function barsSVG({ pts, lines = [], animate = false }) {
  const N = NINO, w = 440, h = 150, pl = 8, pr = 8, top = 18, bot = 24;
  const ymax = Math.max(...N.a.map((q) => q[1])) * 1.08, n = N.last - N.first + 1, bw = (w - pl - pr) / n;
  const X = (yr) => pl + (yr - N.first) * bw, Y = (v) => h - bot - (v / ymax) * (h - bot - top);
  const lbl = (yr, hot) => `<text x="${X(yr) + bw / 2}" y="${h - 7}" text-anchor="middle" font-size="12" font-family="Inter" fill="${hot ? "#fb923c" : "rgba(255,255,255,.55)"}" ${hot ? 'font-weight="700"' : ""}>${yr}</text>`;
  const bars = pts.map((q) => {
    const late = animate && q[0] > N.w, hot = q[0] === N.peak;
    return `<rect x="${(X(q[0]) + bw * 0.12).toFixed(1)}" y="${Y(q[1]).toFixed(1)}" width="${(bw * 0.76).toFixed(1)}" height="${(h - bot - Y(q[1])).toFixed(1)}" rx="3" fill="${hot ? "#fb923c" : "rgba(125,211,252,.5)"}"${late ? ' opacity="0"' : ""}>${late ? `<animate attributeName="opacity" from="0" to="1" dur=".4s" begin="${(0.3 + (q[0] - N.w) * 0.1).toFixed(2)}s" fill="freeze"/>` : ""}</rect>`;
  }).join("");
  const ls = lines.map((l, k) => `<line x1="${(X(l.xa) + bw / 2).toFixed(1)}" y1="${Y(l.m * l.xa + l.b).toFixed(1)}" x2="${(X(l.xb) + bw / 2).toFixed(1)}" y2="${Y(l.m * l.xb + l.b).toFixed(1)}" stroke="${l.color}" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"${animate ? ' opacity="0"' : ""}>${animate ? `<animate attributeName="opacity" from="0" to="1" dur=".5s" begin="${(0.2 + k * 1.4).toFixed(1)}s" fill="freeze"/>` : ""}</line>`).join("");
  return `<svg class="bars" viewBox="0 0 ${w} ${h}" aria-hidden="true"><line x1="${pl}" x2="${w - pr}" y1="${h - bot}" y2="${h - bot}" stroke="rgba(255,255,255,.25)"/>${bars}${ls}${lbl(N.first)}${lbl(N.last)}${lbl(N.peak, true)}</svg>`;
}
function renderNinoAsk(st) {
  const p = $("panel"); p.dataset.phase = "ask"; panelRe = () => renderNinoAsk(st);
  const P = ninoParams(), opts = [["up", t("nino_opt_up"), COLORS.temp], ["down", t("nino_opt_down"), COLORS.rain]];
  p.innerHTML = `${header(st)}
    ${personaCard("elnino")}
    <div class="q" style="margin:20px 0 2px">${t("nino_q", P)}</div>
    <div class="legrow"><span>${t("nino_chart_ask", P)}</span></div>
    ${barsSVG({ pts: NINO.win })}
    <div class="choices two">${opts.map(([k, l, c]) => `<button class="choice txt" data-k="${k}">${icon(k, c, 52)}<span>${l}</span></button>`).join("")}</div>`;
  $("pClose").onclick = closePanel;
  p.querySelectorAll(".choice").forEach((b) => b.addEventListener("click", () => { st.guess = b.dataset.k; st.solved = true; renderNinoReveal(st, true); }));
}
function renderNinoReveal(st, fresh) {
  const p = $("panel"); p.dataset.phase = "reveal"; panelRe = () => renderNinoReveal(st, false);
  const ok = st.guess === "down", P = ninoParams();
  const allRight = fresh && stations.every((s) => s.solved) && stations.every((s) => s.guess === s.v.direction);
  const lines = [{ ...NINO.f1, xa: NINO.first, xb: NINO.w, color: "#fbbf24" }, { ...NINO.f2, xa: NINO.first, xb: NINO.last, color: "#ffffff" }];
  p.innerHTML = `${header(st)}
    <div class="big flat" style="margin-top:14px">${t("nino_big")}</div>
    <div class="sub">${t("nino_sub", P)}</div>
    ${barsSVG({ pts: NINO.a, lines, animate: fresh })}
    <div class="legrow"><span><i class="sq" style="background:#fb923c"></i>${t("nino_leg_peak")}</span>
      <span><i style="border-color:#fbbf24"></i>${t("nino_leg_a", P)}</span><span><i style="border-color:#fff"></i>${t("nino_leg_b", P)}</span></div>
    <div class="meta" style="justify-content:flex-end;margin-top:8px"><div class="stamp no">${t("nino_stamp")}</div></div>
    <div class="verdict ${ok ? "ok" : "ko"}">${icon(ok ? "check" : "search", ok ? COLORS.ok : COLORS.ko, 40)}
      <div><b>${ok ? t("v_ok") : t("nino_ko")}</b>${allRight ? ` <span style="color:var(--gold);font-weight:700">${t("v_all")}</span>` : ""}</div></div>
    ${personaAnswer("elnino")}
    <div class="panel-actions"><button class="btn" id="pGo">${stations.every((s) => s.solved) ? t("close_case") : t("keep")} ${glyph("go", 20)}</button></div>`;
  $("pClose").onclick = closePanel; $("pGo").onclick = closePanel;
  if (fresh) revealEffects(st, ok, allRight);
}

// ---------- ¿Dato o mito? ----------
let mythState = null;
const MYTH_LABEL = { true: "myth_true", false: "myth_false", unk: "myth_unk" };
function mythParams(id) {
  const v = byId(id === "glacier" ? "snow" : id === "nino" ? "rain" : id);
  if (id === "temp") return { pd: fmt(Math.abs(v.per_decade), 2), chg: fmt(Math.abs(v.change), 1), start: v.start };
  if (id === "rain") return { start: v.start, end: v.end, pct: fmt(Math.abs(v.change_pct)) };
  if (id === "glacier") return { before: fmt(v.before, 1), now: fmt(v.now, 1) };
  if (id === "nino") return { peak: NINO.peak, mm: fmt(NINO.mm), low: fmt(NINO.low), lowYear: NINO.lowYear };
  if (id === "runoff") return { p: fmt(v.p * 100), yrs: v.years_needed };
  return {};
}
function openMyths() {
  mode = "clue"; syncChrome();
  $("veil").classList.remove("hidden"); document.body.classList.add("modal");
  $("panel").classList.remove("hidden");
  mythState = { i: 0, right: 0, answer: null };
  renderMyth(); sfx.open();
}
const mythHeader = (kicker) => `<button class="close" aria-label="${t("close")}" id="pClose">${glyph("close", 18)}</button>
  <div class="head">${icon("search", COLORS.sky, 68)}<div><div class="kicker">${kicker}</div><h2 class="display">${t("myth_title")}</h2></div></div>`;
function renderMyth() {
  const p = $("panel"), S = mythState; p.dataset.phase = "myth"; panelRe = renderMyth;
  if (S.i >= MYTHS.length) return renderMythEnd();
  const m = MYTHS[S.i], P = mythParams(m.id), claim = t("claim_" + m.id, P);
  const head = mythHeader(t("myth_kicker", { i: S.i + 1, n: MYTHS.length }));
  if (S.answer == null) {
    const opts = [["true", "check", COLORS.ok], ["false", "close", COLORS.ko], ["unk", "info", COLORS.neutral]];
    p.innerHTML = `${head}<div class="mythq">${claim}</div>
      <div class="choices">${opts.map(([k, ic, c]) => `<button class="choice" data-k="${k}">${icon(ic, c, 58)}<span>${t(MYTH_LABEL[k])}</span></button>`).join("")}</div>`;
    p.querySelectorAll(".choice").forEach((b) => b.addEventListener("click", () => {
      S.answer = b.dataset.k;
      const good = S.answer === m.truth;
      if (good) { S.right++; addScore(MYTH_PTS); }
      sfx.reveal(); setTimeout(() => (good ? sfx.win() : sfx.miss()), 300);
      renderMyth();
    }));
  } else {
    const good = S.answer === m.truth, last = S.i === MYTHS.length - 1;
    p.innerHTML = `${head}<div class="mythq">${claim}</div>
      <div class="verdict ${good ? "ok" : "ko"}" style="animation-delay:0s">${icon(good ? "check" : "search", good ? COLORS.ok : COLORS.ko, 40)}
        <div><b>${good ? t("myth_right", { pts: MYTH_PTS }) : t("myth_wrong", { ans: t(MYTH_LABEL[m.truth]) })}</b></div></div>
      <div class="mythexp">${t("expl_" + m.id, P)}</div>
      <div class="panel-actions"><button class="btn" id="mNext">${t(last ? "myth_result" : "myth_next")} ${glyph("go", 20)}</button></div>`;
    $("mNext").onclick = () => { S.i++; S.answer = null; sfx.click(); renderMyth(); };
  }
  $("pClose").onclick = closeMyths;
}
function renderMythEnd() {
  const p = $("panel"), S = mythState;
  p.innerHTML = `${mythHeader(t("myth_title"))}
    <div class="big flat" style="margin-top:24px">${t("myth_score", { k: S.right, n: MYTHS.length })}</div>
    <div class="mythexp">${t("myth_sum")}</div>
    <div class="panel-actions"><button class="btn" id="mDone">${t("close_case")} ${glyph("go", 20)}</button></div>`;
  $("pClose").onclick = $("mDone").onclick = closeMyths;
}
function closeMyths() {
  $("panel").classList.add("hidden"); $("veil").classList.add("hidden"); document.body.classList.remove("modal");
  panelRe = null; mythState = null;
  mode = "explore"; syncChrome();
  say([t("fly_over")], finale);
}

// ---------- visualizaciones ----------
function thermoSVG(v) {
  const lo = Math.floor(v.before - 1), hi = Math.ceil(v.now + 1);
  const yOf = (t) => 150 - ((t - lo) / (hi - lo)) * 110;
  const y0 = yOf(v.before), y1 = yOf(v.now);
  return `<svg viewBox="0 0 160 200" width="180" height="225" aria-hidden="true">
    <defs><linearGradient id="thg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff4d6d"/><stop offset="1" stop-color="#ffb36b"/></linearGradient></defs>
    <rect x="62" y="22" width="36" height="140" rx="18" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.45)" stroke-width="2"/>
    <circle cx="80" cy="168" r="24" fill="url(#thg)" stroke="rgba(255,255,255,.5)" stroke-width="2"/>
    <rect x="71" width="18" rx="9" fill="url(#thg)" y="${y0}" height="${170 - y0}">
      <animate attributeName="y" from="${y0}" to="${y1}" dur="1.6s" begin=".3s" fill="freeze" calcMode="spline" keySplines=".2 .8 .2 1"/>
      <animate attributeName="height" from="${170 - y0}" to="${170 - y1}" dur="1.6s" begin=".3s" fill="freeze" calcMode="spline" keySplines=".2 .8 .2 1"/>
    </rect>
    <rect x="66" y="28" width="6" height="120" rx="3" fill="rgba(255,255,255,.35)"/>
    <line x1="100" x2="116" y1="${y0}" y2="${y0}" stroke="rgba(255,255,255,.55)" stroke-width="2"/>
    <text x="120" y="${y0 + 5}" fill="rgba(255,255,255,.75)" font-size="13" font-family="Space Grotesk">${v.start}</text>
    <line x1="100" x2="116" y1="${y1}" y2="${y1}" stroke="#ffb38a" stroke-width="2.5"/>
    <text x="120" y="${y1 + 5}" fill="#ffb38a" font-size="13" font-weight="700" font-family="Space Grotesk">${v.end}</text>
  </svg>`;
}

function tankSVG(v) {
  const top = 34, bottom = 170, H = bottom - top;
  const r0 = 0.82, r1 = v.direction === "flat" ? r0 : clamp(r0 * (v.now / v.before), 0.08, 0.98);
  const y0 = bottom - H * r0, y1 = bottom - H * r1;
  const [c1, c2] = COLORS[v.id] || COLORS.rain;
  const wave = (y) => `M24 ${y} q 14 -6 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 t 28 0 V ${bottom + 4} H 24 Z`;
  return `<svg viewBox="0 0 180 200" width="190" height="211" aria-hidden="true">
    <defs><linearGradient id="tkg${v.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
    <clipPath id="tkc${v.id}"><rect x="30" y="${top}" width="120" height="${H}" rx="22"/></clipPath></defs>
    <rect x="30" y="${top}" width="120" height="${H}" rx="22" fill="rgba(255,255,255,.08)"/>
    <g clip-path="url(#tkc${v.id})">
      <path d="${wave(y0)}" fill="url(#tkg${v.id})" opacity=".95">
        <animate attributeName="d" from="${wave(y0)}" to="${wave(y1)}" dur="1.8s" begin=".3s" fill="freeze" calcMode="spline" keySplines=".2 .8 .2 1"/>
        <animateTransform attributeName="transform" type="translate" values="0 0; -28 0; 0 0" dur="3s" repeatCount="indefinite"/>
      </path>
    </g>
    <line x1="22" x2="158" y1="${y0}" y2="${y0}" stroke="rgba(255,255,255,.7)" stroke-width="2" stroke-dasharray="5 5"/>
    <text x="90" y="${y0 - 8}" text-anchor="middle" fill="rgba(255,255,255,.85)" font-size="13" font-family="Space Grotesk">${v.start}</text>
    <rect x="30" y="${top}" width="120" height="${H}" rx="22" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2"/>
    <rect x="40" y="${top + 10}" width="8" height="${H - 30}" rx="4" fill="rgba(255,255,255,.25)"/>
  </svg>`;
}

function sparkSVG(v, color) {
  const pts = v.annual, w = 440, h = 120, pad = 10;
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]).concat([v.before, v.now]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), lo = Math.min(...ys), hi = Math.max(...ys);
  const X = (x) => pad + ((x - x0) / Math.max(1, x1 - x0)) * (w - 2 * pad);
  const Y = (y) => h - 22 - ((y - lo) / Math.max(1e-9, hi - lo)) * (h - 36);
  const d = pts.map((p, k) => `${k ? "L" : "M"}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(" ");
  const tc = v.direction === "flat" ? "rgba(255,255,255,.55)" : "#fbbf24";
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true">
    <path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"
      pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur="2.2s" begin=".2s" fill="freeze"/></path>
    <line x1="${X(x0)}" y1="${Y(v.before)}" x2="${X(x1)}" y2="${Y(v.now)}" stroke="${tc}" stroke-width="3" stroke-dasharray="7 6" opacity="0">
      <animate attributeName="opacity" from="0" to="1" dur=".6s" begin="1.6s" fill="freeze"/></line>
    <text x="${pad}" y="${h - 4}" fill="rgba(255,255,255,.55)" font-size="13" font-family="Inter">${v.start}</text>
    <text x="${w - pad}" y="${h - 4}" fill="rgba(255,255,255,.55)" font-size="13" font-family="Inter" text-anchor="end">${v.end}</text>
  </svg>`;
}

// =====================================================================
// Final: vista aérea, veredicto y máquina del tiempo
// =====================================================================
let finalePlay = null;
function finale() {
  mode = "finale"; aim = null; syncChrome();
  $("hint").classList.add("hidden");
  $("card").classList.add("hidden"); toggleBag(false);
  const fz = 30, look = new THREE.Vector3(riverX(fz) + 45, 40, fz - 30);
  flyTo(new THREE.Vector3(riverX(fz) - 60, 92, fz + 70), look, 3.2, () => {});
  sfx.win();
  renderFinale(true);
}
// ---------- época seca vs. lluvias (promedios mensuales) y río según el año ----------
const GROUND = VARS.find((v) => v.id === "ground"), RAIN = VARS.find((v) => v.id === "rain");
const SEASONS = { dry: [5, 6, 7, 8, 9], wet: [12, 1, 2, 3] };
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
function seasonStats(v) {
  if (!v || !v.monthly) return null;
  const rows = {};
  v.monthly.forEach(([d, x]) => { const y = +d.slice(0, 4), m = +d.slice(5, 7); (rows[m] = rows[m] || {})[y] = x; });
  const out = { all: avg(Object.values(rows).map((r) => avg(Object.values(r)))) };
  for (const k in SEASONS) {
    const ms = SEASONS[k];
    const ys = Object.keys(rows[ms[0]] || {}).map(Number).filter((y) => ms.every((m) => rows[m] && rows[m][y] != null)).sort((a, b) => a - b);
    const ser = ys.map((y) => avg(ms.map((m) => rows[m][y])));
    const a = avg(ser.slice(0, 5));
    out[k] = { mean: avg(ser), chg: a ? (100 * (avg(ser.slice(-5)) - a)) / a : 0 };
  }
  return out;
}
const GS = seasonStats(GROUND), RS = seasonStats(RAIN);
let season = "wet", riverYr = null;
const groundAt = (yr) => {
  if (!GROUND) return null;
  const a = GROUND.annual, y = clamp(yr, a[0][0], a[a.length - 1][0]);
  return a.find((q) => q[0] === y)[1];
};
function applyWater() {
  setAcequia(season === "dry" ? 0.3 : 1);
  if (!GROUND || !GS) return;
  const gMean = avg(GROUND.annual.map((q) => q[1])), yrF = (riverYr == null ? gMean : groundAt(riverYr)) / gMean;
  const seaF = (season === "dry" ? GS.dry.mean : GS.wet.mean) / GS.all, ref = (GS.wet.mean / GS.all) * 1.15;
  const wf = clamp(0.4 + 0.6 * Math.pow((yrF * seaF) / ref, 0.6), 0.4, 1.05);
  setRiver(wf, (1 - Math.min(1, wf)) * 0.9);
  const want = Math.max(BASE_DRY, season === "dry" ? 0.85 : 0);
  if (dryness !== want) { dryness = want; paintTerrain(); }
}
const plain = (h) => String(h).replace(/&nbsp;/g, " ").replace(/<[^>]+>/g, "");
function rankOf() { const pct = score / MAX, ranks = t("ranks"); return pct >= 0.8 ? ranks[2] : pct >= 0.5 ? ranks[1] : ranks[0]; }

// ---------- tarjeta para compartir ----------
function topFindings() {
  const sig = VARS.filter((v) => v.direction !== "flat").sort((a, b) => b.certainty - a.certainty || Math.abs(b.change_pct || 0) - Math.abs(a.change_pct || 0));
  return [...sig, ...VARS.filter((v) => v.direction === "flat")].slice(0, 3);
}
async function downloadCard(btn) {
  const old = btn.innerHTML; btn.disabled = true;
  try {
    const blob = await makeCard({ rank: rankOf(), points: t("f_points", { s: score, m: MAX }), findings: topFindings().map((v) => ({ big: plain(short(v)), dir: v.direction, name: vt(v, "name"), sub: `${v.start}–${v.end}  ·  ${t("certainty")} ${v.certainty}/5` })),
      txt: { kicker: t("card_kicker"), brand: t("brand"), rankLabel: t("card_rank_label"), findings: t("card_findings"), cta: t("card_cta"), foot: t("card_foot") } });
    const file = new File([blob], "detective-clima-andino.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
      try { await navigator.share({ files: [file], title: t("brand") }); return; } catch {}
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "detective-clima-andino.png";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } finally { btn.disabled = false; btn.innerHTML = old; }
}

function renderFinale(animate) {
  clearInterval(finalePlay);
  const temp = VARS.find((v) => v.id === "temp");
  const water = VARS.filter((v) => v.id !== "temp" && v.direction === "down");
  const title = temp && temp.direction === "up" && water.length ? t("f_title_yes") : t("f_title_no");
  const keepYr = $("tm") ? +$("tm").value : null;
  const f = $("finale");
  f.innerHTML = `
    <div class="stamp ok" style="position:static;display:inline-block;transform:rotate(-4deg)">${t("f_stamp")}</div>
    <h2 class="display">${title}</h2>
    <p>${t("f_p")}</p>
    <div class="chain">${VARS.map((v, k) => `<div class="n" style="animation-delay:${0.2 + k * 0.12}s">${icon(v.id, COLORS[v.id], 44)}
      <div class="v ${v.direction}">${short(v)}</div><div class="l">${vt(v, "name")}</div></div>`).join("")}</div>
    <div class="scorebox">${icon("trophy", COLORS.star, 52)}<div><div class="rank">${rankOf()}</div><div class="pts">${t("f_points", { s: score, m: MAX })}</div></div></div>
    ${temp ? `<div class="timebox">
      <div class="row">${icon("time", COLORS.snow, 40)}<div><div class="kicker" style="font-size:.74rem;letter-spacing:.12em;color:var(--muted);text-transform:uppercase">${t("f_time")}</div>
      <div class="yr" id="tmYear">${temp.start}</div></div></div>
      <input type="range" id="tm" min="${temp.start}" max="${temp.end}" value="${temp.start}" step="1" aria-label="${t("f_year")}">
      <div class="info" id="tmInfo"></div>
      ${GROUND && GS ? `<div class="seasons" role="group" aria-label="${t("f_season")}"><button type="button" data-s="wet">${t("f_wet")}</button><button type="button" data-s="dry">${t("f_dry")}</button></div>
      <div class="info" id="seaInfo"></div>` : ""}</div>` : ""}
    <div class="actions">
      <a class="btn ghost" href="datos.html" target="_blank" rel="noopener">${glyph("chart", 20)} ${t("f_data")}</a>
      <button class="btn ghost" id="fSci">${glyph("science", 20)} ${t("f_sci")}</button>
      <button class="btn" id="fAgain">${glyph("replay", 20)} ${t("f_again")}</button>
      <button class="btn wide" id="fCard">${glyph("download", 20)} ${t("card_btn")}</button>
      <button class="btn ghost wide" id="fLab">${glyph("flask", 20)} ${t("f_lab")}</button>
    </div>`;
  f.classList.remove("hidden");
  $("fSci").onclick = openScience;
  $("fAgain").onclick = () => location.reload();
  $("fCard").onclick = (e) => downloadCard(e.currentTarget);
  $("fLab").onclick = () => openLab(0);
  if (!temp) return;
  const tm = $("tm");
  if (!animate && keepYr != null) tm.value = keepYr;
  const upd = () => {
    const yr = +tm.value, frac = (yr - temp.start) / Math.max(1, temp.end - temp.start);
    const dT = (temp.now - temp.before) * frac;
    snowAlt = SNOW0 + dT * 154;     // ~154 m por °C (gradiente de 6.5 °C/km)
    paintTerrain();
    setLake(frac);
    $("tmYear").textContent = yr;
    $("tmInfo").innerHTML = t("f_info", { dT: signed(dT, 1), m: fmt(dT * 154) });
    if (GROUND && GS) { riverYr = yr; applyWater(); }
  };
  if (GROUND && GS) {
    const seaUpd = () => {
      document.querySelectorAll(".seasons button").forEach((b) => b.classList.toggle("on", b.dataset.s === season));
      const o = GS[season], oo = GS[season === "dry" ? "wet" : "dry"];
      $("seaInfo").innerHTML = t(season === "dry" ? "f_sea_dry" : "f_sea_wet", { m: fmt(o.mean, 1), m2: fmt(oo.mean, 1), c: fmt(Math.abs(o.chg)), c2: fmt(Math.abs(oo.chg)),
        rc: RS ? fmt(Math.abs(RS[season].chg)) : "", rc2: RS ? fmt(Math.abs(RS[season === "dry" ? "wet" : "dry"].chg)) : "" });
      applyWater();
    };
    document.querySelectorAll(".seasons button").forEach((b) => b.addEventListener("click", () => { season = b.dataset.s; sfx.click(); seaUpd(); }));
    seaUpd();
  }
  let tmRaf = 0;   // repintar el terreno como máximo una vez por fotograma
  tm.addEventListener("input", () => { if (!tmRaf) tmRaf = requestAnimationFrame(() => { tmRaf = 0; upd(); }); }); upd();
  if (animate) {
    let yr = temp.start;   // pequeña animación automática al entrar
    finalePlay = setInterval(() => { yr += 1; if (yr > temp.end) return clearInterval(finalePlay); tm.value = yr; upd(); }, 70);
    ["pointerdown", "keydown", "focus"].forEach((ev) => tm.addEventListener(ev, () => clearInterval(finalePlay), { once: true }));
  }
}

function flyTo(posTo, lookAt, dur, done) {
  const from = camera.position.clone(), q0 = camera.quaternion.clone();
  const m = new THREE.Matrix4().lookAt(posTo, lookAt, new THREE.Vector3(0, 1, 0));
  const q1 = new THREE.Quaternion().setFromRotationMatrix(m);
  cine = { t: 0, dur, from, to: posTo, q0, q1, done };
}
function updateCine(dt) {
  if (!cine) return false;
  cine.t += dt;
  const k = clamp(cine.t / cine.dur, 0, 1), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  camera.position.lerpVectors(cine.from, cine.to, e);
  camera.quaternion.slerpQuaternions(cine.q0, cine.q1, e);
  if (k >= 1) { const d = cine.done; cine = null; d && d(); }
  return true;
}

// =====================================================================
// Ciencia (para el jurado)
// =====================================================================
function openScience() {
  const s = $("science");
  s.innerHTML = `<button class="close" id="sClose" aria-label="${t("close")}">${glyph("close", 18)}</button>
    <div class="head" style="display:flex;gap:14px;align-items:center">${icon("science", COLORS.sky, 52)}<h2 class="display">${t("s_title")}</h2></div>
    <h3>${t("s_data")}</h3>
    <ul>${VARS.map((v) => `<li>${t("s_each", { name: vt(v, "name"), source: vt(v, "source"), start: v.start, end: v.end })}</li>`).join("")}</ul>
    <p>${t("s_dl")}</p>
    <h3>${t("s_method")}</h3>
    <ul>${t("s_m").map((x) => `<li>${x.replace("0.1 %", "0.1&nbsp;%").replace("5 %", "5&nbsp;%")}</li>`).join("")}</ul>
    <h3>${t("s_care")}</h3>
    <ul>${t("s_c").map((x) => `<li>${x}</li>`).join("")}${getLang() === "en" ? "<li>The game's relief, houses and the location of the named peaks are illustrative too.</li>" : "<li>El relieve del juego, sus casas y la ubicación de los nevados con nombre también son ilustrativos.</li>"}</ul>`;
  s.classList.remove("hidden");
  $("veil").classList.remove("hidden"); document.body.classList.add("modal");
  $("sClose").onclick = closeScience;
}
function closeScience() {
  $("science").classList.add("hidden");
  if (mode !== "clue") { $("veil").classList.add("hidden"); document.body.classList.remove("modal"); }
}
$("sciBtn").onclick = openScience;
initLab({
  audio: () => audio.context(), out: () => audio.output(), unitT, vt,
  modalOn: () => { $("veil").classList.remove("hidden"); document.body.classList.add("modal"); },
  modalOff: () => { if (mode !== "clue") { $("veil").classList.add("hidden"); document.body.classList.remove("modal"); } },
  win: () => sfx.win(),
});
$("labBtn").onclick = () => openLab(0);
$("veil").addEventListener("click", () => { if (!$("science").classList.contains("hidden")) closeScience(); });

// =====================================================================
// Sonido (música andina y efectos sintetizados en audio.js)
// =====================================================================
const audPanel = $("audPanel");
const SND_T = { es: { title: "Sonido", master: "Volumen general", music: "Música", amb: "Río y viento", sfx: "Efectos", birds: "Pájaros", mute: "Silenciar todo", unmute: "Activar sonido" },
  en: { title: "Sound", master: "Master volume", music: "Music", amb: "River and wind", sfx: "Effects", birds: "Birds", mute: "Mute all", unmute: "Turn sound on" } };
function renderAudPanel() {
  const T = SND_T[getLang()] || SND_T.es, V = audio.vol;
  const sl = (k) => `<label class="aslider"><span>${T[k]}</span><input type="range" min="0" max="100" value="${Math.round(V[k] * 100)}" data-k="${k}" aria-label="${T[k]}"><b>${Math.round(V[k] * 100)}</b></label>`;
  audPanel.innerHTML = `<div class="atitle">${T.title}</div>${sl("master")}${sl("music")}${sl("amb")}${sl("sfx")}
    <label class="acheck"><input type="checkbox" id="audBirds" ${V.birds ? "checked" : ""}><span>${T.birds}</span></label>
    <button type="button" class="btn ghost sm" id="audMute">${glyph(audio.enabled ? "mute" : "sound", 18)} ${audio.enabled ? T.mute : T.unmute}</button>`;
  audPanel.querySelectorAll("input[type=range]").forEach((r) => r.addEventListener("input", () => { audio.start(); audio.setVol(r.dataset.k, r.value / 100); r.nextElementSibling.textContent = r.value; }));
  $("audBirds").onchange = (e) => audio.setVol("birds", e.target.checked);
  $("audMute").onclick = () => { audio.start(); audio.setEnabled(!audio.enabled); $("sndBtn").innerHTML = glyph(audio.enabled ? "sound" : "mute", 24); renderAudPanel(); };
}
$("sndBtn").innerHTML = glyph(audio.enabled ? "sound" : "mute", 24);
$("sndBtn").onclick = () => { renderAudPanel(); audPanel.classList.toggle("hidden"); };
document.addEventListener("pointerdown", (e) => { if (!audPanel.classList.contains("hidden") && !audPanel.contains(e.target) && !$("sndBtn").contains(e.target)) audPanel.classList.add("hidden"); });

// =====================================================================
// Tutorial de 3 pasos (se muestra una vez; el botón de ayuda lo vuelve a abrir)
// =====================================================================
const TUT = {
  es: { title: ["Cómo moverte", "Cómo investigar", "Qué significa la certeza"],
    key: ["Camina con <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>, corre con <kbd>Shift</kbd> y mira arrastrando el ratón. La brújula de arriba marca tu objetivo y cuántos metros faltan. Pulsa <kbd>Q</kbd> para ver la pista.",
      "Cada pista necesita una herramienta: llévala en la mano con las teclas <kbd>1</kbd> a <kbd>4</kbd> y pulsa <kbd>E</kbd> en la estación. Primero apuestas si la variable subió, bajó o no cambió; luego ves qué dicen los datos de la NASA.",
      "Cada resultado trae una <b>certeza de 1 a 5</b> según una prueba estadística. 5 es casi total; 3 es alta; 1 quiere decir que los datos no permiten afirmarlo. Toca las palabras subrayadas para ver qué significan."],
    touch: ["Muévete con el joystick y mira arrastrando el dedo. La brújula de arriba marca tu objetivo y cuántos metros faltan; tócala para ver la pista.",
      "Cada pista necesita una herramienta: tócala en la barra para llevarla en la mano y toca el botón de la estación. Primero apuestas si la variable subió, bajó o no cambió; luego ves qué dicen los datos de la NASA.",
      "Cada resultado trae una <b>certeza de 1 a 5</b> según una prueba estadística. 5 es casi total; 3 es alta; 1 quiere decir que los datos no permiten afirmarlo. Toca las palabras subrayadas para ver qué significan."] },
  en: { title: ["How to move", "How to investigate", "What certainty means"],
    key: ["Walk with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>, run with <kbd>Shift</kbd> and look by dragging the mouse. The compass at the top marks your goal and how far it is. Press <kbd>Q</kbd> to see the hint.",
      "Each clue needs a tool: hold it with keys <kbd>1</kbd> to <kbd>4</kbd> and press <kbd>E</kbd> at the station. First you bet whether the variable rose, fell or stayed the same; then you see what NASA data say.",
      "Each result has a <b>certainty from 1 to 5</b> based on a statistical test. 5 is almost total; 3 is high; 1 means the data cannot confirm it. Tap the underlined words to see what they mean."],
    touch: ["Move with the joystick and look by dragging your finger. The compass at the top marks your goal and how far it is; tap it to see the hint.",
      "Each clue needs a tool: tap it in the bar to hold it and tap the station button. First you bet whether the variable rose, fell or stayed the same; then you see what NASA data say.",
      "Each result has a <b>certainty from 1 to 5</b> based on a statistical test. 5 is almost total; 3 is high; 1 means the data cannot confirm it. Tap the underlined words to see what they mean."] },
};
let tutPrev = null, tutStep = 0;
function openTutorial(i = 0) {
  tutStep = i;
  if (tutPrev === null) { tutPrev = mode; mode = "tut"; syncChrome(); }
  const T = TUT[getLang()] || TUT.es, n = 3, body = coarse ? T.touch : T.key;
  const cert = i === 2 ? `<div class="tcert">${[1, 2, 3, 4, 5].map((k) => `<span><b>${k}</b>${t("cert_labels")[k]}</span>`).join("")}</div>` : "";
  $("tut").innerHTML = `<div class="tcard glass">
    <div class="tstep">${t("tut_step", { i: i + 1, n })}</div>
    <div class="tdots">${[0, 1, 2].map((k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div>
    <h2 class="display" id="tutTitle">${T.title[i]}</h2>
    <p>${body[i]}</p>${cert}
    <div class="tact"><button type="button" class="btn ghost sm" id="tutSkip">${t("tut_skip")}</button>
      <button type="button" class="btn" id="tutNext">${i < n - 1 ? t("tut_next") : t("tut_go")} ${glyph("go", 20)}</button></div></div>`;
  $("tut").classList.remove("hidden");
  $("tutNext").onclick = () => (i < n - 1 ? openTutorial(i + 1) : closeTutorial());
  $("tutSkip").onclick = closeTutorial;
}
function closeTutorial() {
  $("tut").classList.add("hidden");
  try { localStorage.setItem("dca-tut2", "1"); } catch {}
  if (tutPrev !== null) { mode = tutPrev === "tut" ? "explore" : tutPrev; tutPrev = null; syncChrome(); }
  sfx.click();
}
function maybeTutorial() {
  let seen = false; try { seen = localStorage.getItem("dca-tut2") === "1"; } catch {}
  if (seen) showHint(); else openTutorial(0);
}
$("helpBtn").onclick = () => { if (mode === "explore") openTutorial(0); };
document.addEventListener("keydown", (e) => { if (!$("tut").classList.contains("hidden") && (e.key === "Escape" || e.key === "Enter")) { e.preventDefault(); e.key === "Escape" ? closeTutorial() : $("tutNext").click(); } });
autoGloss(["#panel", "#science", "#lab", "#finale", "#tut"]);

// =====================================================================
// Flujo principal
// =====================================================================
// Insignia en la portada cuando se juega con los datos de otra zona
if (window.ZONE) {
  const zb = document.createElement("div"); zb.className = "zonebadge";
  const draw = () => { zb.innerHTML = `<b>${t("zone_data")}</b>${window.ZONE.name ? `: ${window.ZONE.name.replace(/[<>&]/g, "")}` : ""} <button type="button" id="zoneBack">${t("zone_back")}</button>`;
    zb.querySelector("#zoneBack").onclick = () => { try { localStorage.removeItem("dca-zone"); } catch {} location.reload(); }; };
  draw(); onLang(draw); document.querySelector("#title p").after(zb);
}

$("startBtn").addEventListener("click", () => {
  audio.start(); sfx.click();
  $("title").classList.add("hidden");
  mode = "cine"; syncChrome();
  const eye = new THREE.Vector3(player.x, groundHeight(player.x, player.z) + EYE, player.z);
  const face = inti.position.clone().add(new THREE.Vector3(0, INTI.headTop - 0.35, 0));
  player.pitch = Math.atan2(face.y - eye.y, Math.hypot(face.x - eye.x, face.z - eye.z));
  flyTo(eye, face, 3.0, () => {
    say(g(window.ZONE ? "intro_zone" : "intro", { n: stations.length }), () => { giveTool("termometro"); syncChrome(); maybeTutorial(); });
  });
});

// Cámara de portada: vuelo lento sobre el valle
let titleT = 0;
function titleCam(dt) {
  titleT += dt * 0.05;
  const cz = 40 + Math.sin(titleT) * 60, cx = riverX(cz) - 55 + Math.cos(titleT * 0.7) * 10;
  camera.position.set(cx, 70, cz + 40);
  camera.lookAt(riverX(cz - 30) + 40, 38, cz - 40);
}

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  if (!look) camera.fov = w < 700 ? 78 : 68;
  camera.updateProjectionMatrix();
  handCam.aspect = w / h; handCam.updateProjectionMatrix();
  if (look) layoutBinoc();
  layoutNav();
}
addEventListener("resize", resize); resize();

function relabel() {
  applyStatic();
  $("tracker").querySelectorAll(".slot").forEach((el, k) => { el.title = vt(stations[k].v, "name"); });
  navState.key = navState.label = navState.dist = null;
  renderHotbar(); syncChrome();
  near = undefined;
  if (!$("panel").classList.contains("hidden") && panelRe) panelRe();
  if (!$("science").classList.contains("hidden")) openScience();
  if (!$("bag").classList.contains("hidden")) toggleBag(true);
  if (!$("tut").classList.contains("hidden")) openTutorial(tutStep);
  if (!audPanel.classList.contains("hidden")) renderAudPanel();
  if (look) $("binocHint").textContent = coarse ? g("bino_touch") : g("bino_key");
  if (mode === "finale") renderFinale(false);
}
document.querySelectorAll(".js-lang").forEach((b) => b.addEventListener("click", toggleLang));
onLang(relabel);
applyStatic();

// ---------- vida del valle en cada cuadro ----------
function updateAnimals(dt, t) {
  for (const a of ANIMALS) {
    const g = a.a.group;
    const dp = Math.hypot(player.x - a.x, player.z - a.z);
    let moving = false;
    if (a.look > 0 || dp < 3) {            // se queda mirando al detective
      a.look = Math.max(0, (a.look || 0) - dt);
      a.yaw += angDiff(Math.atan2(player.x - a.x, player.z - a.z), a.yaw) * Math.min(1, dt * 3);
      a.graze = Math.max(0, a.graze - dt * 2);
    } else if (a.wait > 0) {
      a.wait -= dt; a.graze = Math.min(1, a.graze + dt * 0.8);
    } else {
      const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz);
      a.graze = Math.max(0, a.graze - dt * 2);
      if (d < 0.4) {
        a.wait = 2 + Math.random() * 6;
        const z = lerp(PASTURE.z0, PASTURE.z1, Math.random()); a.tz = z; a.tx = riverX(z) + lerp(PASTURE.d0, PASTURE.d1, Math.random());
      } else {
        const want = Math.atan2(dx, dz); a.yaw += angDiff(want, a.yaw) * Math.min(1, dt * 2.5);
        if (Math.abs(angDiff(want, a.yaw)) < 0.6) { a.x += Math.sin(a.yaw) * 0.9 * dt; a.z += Math.cos(a.yaw) * 0.9 * dt; moving = true; }
      }
    }
    a.col.x = a.x; a.col.z = a.z;
    g.position.set(a.x, terrainH(a.x, a.z), a.z); g.rotation.y = a.yaw;
    a.a.update(dt, t, { moving, grazing: a.graze });
  }
  for (const v of VIZ) {
    const dp = Math.hypot(player.x - v.x, player.z - v.z);
    if (!v.hop && dp < 7 && mode === "explore") {
      const ax = (v.x - player.x) / (dp || 1), az = (v.z - player.z) / (dp || 1);
      const tz = clamp(v.z + az * 6, Z_MIN + 20, Z_MAX - 20), tx = clamp(v.x + ax * 6, riverX(tz) + 14, riverX(tz) + 34);
      v.hop = { t: 0, x0: v.x, z0: v.z, x1: tx, z1: tz }; v.yaw = Math.atan2(ax, az); sfx.hop();
      if (!found.has("vizcacha")) discover("vizcacha");
    }
    let y = terrainH(v.x, v.z);
    if (v.hop) {
      v.hop.t += dt / 0.7; const k = Math.min(1, v.hop.t);
      v.x = lerp(v.hop.x0, v.hop.x1, k); v.z = lerp(v.hop.z0, v.hop.z1, k);
      y = terrainH(v.x, v.z) + Math.sin(k * Math.PI) * 1.2;
      if (k >= 1) v.hop = null;
    }
    v.v.group.position.set(v.x, y, v.z); v.v.group.rotation.y = v.yaw;
  }
  for (const c of CONDORS) {
    const a = t * c.sp + c.ph, x = c.cx + Math.cos(a) * c.r, z = c.cz + Math.sin(a) * c.r, y = c.h + Math.sin(t * 0.3 + c.ph) * 6;
    c.c.group.position.set(x, y, z);
    c.c.group.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0); c.c.group.rotateZ(0.32);   // inclinado hacia el centro del giro
    c.c.update(dt, t, Math.sin(t * 0.25 + c.ph) > 0.85);
    // descubrir al cóndor al mirarlo un momento
    if ((mode === "explore" || mode === "look") && !found.has("condor")) {
      vtmp.set(x, y, z).sub(camera.position); const dist = vtmp.length(); vtmp.normalize();
      const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      c.seen = fwd.dot(vtmp) > (mode === "look" ? 0.995 : 0.985) && dist < 320 ? (c.seen || 0) + dt : 0;
      if (c.seen > 0.7) discover("condor");
    }
  }
  for (let k = hearts.length - 1; k >= 0; k--) {
    const h = hearts[k]; h.t += dt;
    if (h.t < 0) continue;
    h.s.position.y += dt * 0.8; h.s.material.opacity = Math.max(0, 1 - h.t / 1.3);
    if (h.t > 1.3) { scene.remove(h.s); hearts.splice(k, 1); }
  }
  for (let k = ripples.length - 1; k >= 0; k--) {
    const r = ripples[k]; r.t += dt;
    r.r.scale.setScalar(1 + r.t * 3 * r.size); r.r.material.opacity = Math.max(0, 0.7 * (1 - r.t));
    if (r.t > 1) { scene.remove(r.r); ripples.splice(k, 1); }
  }
  for (const m of MARKERS) { m.m.position.y = m.y + Math.sin(t * 2 + m.y) * 0.25; m.m.rotation.y = t * 1.5; }
  for (const f of ANIM) f(t, dt);
  for (const p of PICKUPS) if (!p.taken) {
    if (!p.flat) { p.mesh.rotation.y = t * 1.2; p.mesh.position.y = p.y + Math.sin(t * 2.4) * 0.06; }
    p.halo.material.opacity = 0.45 + 0.3 * Math.sin(t * 3); p.halo.scale.setScalar(1 + 0.15 * Math.sin(t * 3));
    if (p.mesh.userData.spin) p.mesh.userData.spin.rotation.y = t * 6;
  }
  // puertas: entreabiertas de lejos, se abren del todo al acercarse
  for (const h of OPEN_HOUSES) {
    const want = Math.hypot(player.x - h.door.x, player.z - h.door.z) < 3.6 ? 1 : 0;
    if (want !== h.target) { h.target = want; sfx.door(); }
    h.open += (h.target - h.open) * Math.min(1, dt * 4);
    h.hinge.rotation.y = -(0.22 + h.open * 1.4);
    if (!h.visited && insideBox(h.inner, player.x, player.z)) { h.visited = true; h.tag.el.classList.add("done"); }
  }
  // el río suena más cerca de la orilla
  audio.river(smooth(26, 3, Math.abs(player.x - riverX(player.z))) * (player.z < 245 ? 1 : 0));
}

const clock = new THREE.Clock();
// Calidad automática: si el equipo no da abasto (p. ej. gráficos integrados), baja resolución y luego sombras.
const perf = { t: 0, n: 0, level: 0 };
function adaptQuality(rawDt) {
  perf.t += rawDt; perf.n++;
  if (perf.t < 2.5) return;
  const fps = perf.n / perf.t; perf.t = 0; perf.n = 0;
  if (fps < 32 && perf.level === 0) { perf.level = 1; renderer.setPixelRatio(1); resize(); }
  else if (fps < 26 && perf.level === 1) { perf.level = 2; sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; renderer.setPixelRatio(0.8); resize(); }
  else if (fps < 20 && perf.level === 2) { perf.level = 3; renderer.shadowMap.enabled = false; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); }
}
function frame() {
  const raw = clock.getDelta(), dt = Math.min(raw, 0.05), t = clock.elapsedTime;
  if (mode !== "title" || loaded) adaptQuality(raw);
  if (mode === "title") titleCam(dt);
  else if (mode === "look") updateLook(dt);
  else if (!updateCine(dt)) {
    if (mode === "explore") updatePlayer(dt);
    else if (mode === "dialog") { updateAim(dt); placeCamera(dt, false); }
    else if (mode === "clue") placeCamera(dt, false);
  }
  if (mode === "cine" && !cine) mode = "explore";
  updateDialog(dt);
  updatePrompt();
  updateAnimals(dt, t);
  updateNav();

  waterTex.offset.y -= dt * 0.35;
  updateSun(camera.position.x, camera.position.z);
  for (const s of stations) {
    s.prop.userData.anim && s.prop.userData.anim(t);
    const locked = stationLocked(s);
    s.ring.visible = !locked; s.beam.visible = !locked && !s.solved;   // solo brilla la próxima pista
    s.ring.material.opacity = 0.35 + 0.2 * Math.sin(t * 3 + s.i);
    s.beam.material.uniforms.uOpacity.value = (0.14 + 0.06 * Math.sin(t * 2 + s.i)) * smooth(10, 45, camera.position.distanceTo(s.pos));
  }
  const talking = !!dlg && dlg.shown < dlg.lines[dlg.i].length;
  const waving = (mode === "explore" && near?.inti) || (!!dlg && dlg.i === 0 && dlg.shown < 18);
  inti.position.y = groundHeight(inti.position.x, inti.position.z);
  inti.rotation.y = Math.atan2(camera.position.x - inti.position.x, camera.position.z - inti.position.z);
  INTI.update(dt, t, { talking: talking && dlg.spk === INTI_SPK, waving });
  for (const q of VILLAGERS) {   // los vecinos miran al detective cuando se acerca y saludan
    const dp = Math.hypot(player.x - q.x, player.z - q.z), want = dp < 12 ? Math.atan2(player.x - q.x, player.z - q.z) : q.yaw;
    q.v.group.rotation.y += angDiff(want, q.v.group.rotation.y) * Math.min(1, dt * 3);
    const speaking = !!dlg && dlg.spk.obj === q.v;
    q.v.update(dt, t, { talking: speaking && dlg.shown < dlg.lines[dlg.i].length, waving: !speaking && mode === "explore" && near?.who === q });
  }

  renderer.render(scene, camera);
  // la herramienta en la mano se dibuja encima del mundo, en una pasada aparte
  if (mode === "explore" || mode === "clue") {
    updateHand(dt);
    if (hand.pivot.visible && mode === "explore") {
      handScene.environment = scene.environment;
      renderer.autoClear = false; renderer.clearDepth(); renderer.render(handScene, handCam); renderer.autoClear = true;
    }
  }
  positionBubble();
  updateTags();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Ganchos para pruebas automáticas
window.__game = {
  get mode() { return mode; }, VILLAGERS, MYTHS, NINO, openMyths, setLang: (l) => { if (getLang() !== l) toggleLang(); }, get equipped() { return equipped; }, get score() { return score; }, get aim() { return aim; },
  stations, player, inti, INTI, camera, inventory, found, PICKUPS, OPEN_HOUSES, ANIMALS, SPOTS, MIRADOR, PEAKS, LOOKS, hand,
  tp: (x, z, yaw) => { player.x = x; player.z = z; if (yaw != null) player.yaw = yaw; player.y = 0; },
  skipDialog: () => { while (dlg) { dlg.shown = 1e9; advanceDialog(); } },
  // captura de una vista fija (para revisar el escenario en pruebas automáticas)
  snap: (e, l) => { camera.position.set(...e); camera.lookAt(...l); updateSun(l[0], l[2]); renderer.render(scene, camera); return renderer.domElement.toDataURL("image/jpeg", 0.82); },
  setLake: (f) => setLake(f), setAcequia: (v) => setAcequia(v),
  objective, interact, finale, discover, equip, groundHeight, terrainH, riverX,
};
