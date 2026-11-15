import * as THREE from "./vendor/three.module.js";
import { icon, glyph, avatar, COLORS } from "./icons.js";
import { t, vt, locale, toggleLang, onLang, applyStatic, getLang, unitT } from "./i18n.js";
import { initLab, openLab } from "./lab.js";
import { persona, quechua } from "./personas.js";
import { makeCard } from "./card.js";
import { autoGloss } from "./glosario.js";
import { GLTFLoader } from "./vendor/addons/loaders/GLTFLoader.js";
import { mergeGeometries, mergeVertices } from "./vendor/addons/utils/BufferGeometryUtils.js";

const CASE = window.CASE || { vars: [] };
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

const Z_MIN = -150, Z_MAX = 190;
const riverX = (z) => Math.sin(z * 0.012) * 18 + Math.sin(z * 0.031 + 1) * 5;
const riverDX = (z) => Math.cos(z * 0.012) * 0.216 + Math.cos(z * 0.031 + 1) * 0.155;
const floorY = (z) => 6 + (z - Z_MIN) * 0.015;

function terrainH(x, z) {
  const d = x - riverX(z), ad = Math.abs(d), f = floorY(z);
  let h = f + ad * 0.08 + fbm(x * 0.05, z * 0.05) * 1.4 * smooth(4, 12, ad);
  h -= 1.7 * Math.exp(-(d * d) / 18);
  if (d > 0) {
    const t = smooth(13, 62, d);
    h += t * (26 + 52 * ridged(x * 0.017, z * 0.017) + 9 * fbm(x * 0.06, z * 0.06));
  } else {
    const town = smooth(118, 134, z) * (1 - smooth(182, 196, z)), w0 = 13 + 26 * town;
    const t = smooth(w0, w0 + 42, -d);
    h += t * (12 + 17 * fbm(x * 0.025 + 7, z * 0.025));
  }
  h += smooth(198, 300, z) * (58 + 30 * fbm(x * 0.03 + 2, z * 0.03)) * (0.6 + 0.4 * smooth(0, 30, ad));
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
let loadPct = 0;
const manager = new THREE.LoadingManager();
let loaded = false;
manager.onProgress = (_u, done, total) => {
  const pct = Math.round((done / Math.max(1, total)) * 100);
  const bar = $("loadBar"); if (bar) bar.style.width = `${pct}%`;
  loadPct = pct; const txt = $("loadTxt"); if (txt) txt.textContent = t("loading", { pct });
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
// El relieve sigue siendo ilustrativo (el mismo valle andino).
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

// El río puede ensancharse o secarse (máquina del tiempo y época seca/lluvias)
function setRiver(wf, drop) {
  if (!riverMesh) return;
  const p = riverMesh.geometry.attributes.position, { z0, z1, seg, half } = riverParams;
  for (let k = 0; k <= seg; k++) {
    const z = z0 + ((z1 - z0) * k) / seg, x = riverX(z), y = WATER(z) - drop, h = half * wf * RIVER_K;
    p.setXYZ(k * 2, x - h, y, z); p.setXYZ(k * 2 + 1, x + h, y, z);
  }
  p.needsUpdate = true; riverMesh.geometry.computeBoundingSphere();
}

if (RIVER_K !== 1) setRiver(1, (1 - Math.min(1, RIVER_K)) * 0.6);   // caudal de otra zona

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
      eTrunk.setMatrixAt(n.euc, m); eCrown.setMatrixAt(n.euc, m);
      eCrown.setColorAt(n.euc, col.setHSL(0.25 + rnd() * 0.06, 0.32 + rnd() * 0.12, 0.11 + rnd() * 0.05)); n.euc++;
    } else if (alt < 4000 && roll < 0.7 && n.pine < N.pine) {
      const sc = 0.7 + rnd() * 0.55; q.setFromAxisAngle(up, rnd() * 6.28);
      m.compose(p.set(x, y - 0.2, z), q, s.set(sc, sc, sc));
      pTrunk.setMatrixAt(n.pine, m); pCrown.setMatrixAt(n.pine, m);
      pCrown.setColorAt(n.pine, col.setHSL(0.3 + rnd() * 0.04, 0.38, 0.1 + rnd() * 0.04)); n.pine++;
    } else if (alt > 3700 && alt < 4700 && roll < 0.92 && n.ichu < N.ichu) {   // ichu: paja de la puna
      const sc = 0.6 + rnd() * 0.8; q.setFromAxisAngle(up, rnd() * 6.28);
      m.compose(p.set(x, y - 0.1, z), q, s.set(sc, sc * (0.8 + rnd() * 0.6), sc)); ichu.setMatrixAt(n.ichu++, m);
    } else if (n.rock < N.rock && alt < 4200 && Math.abs(d) < 45) {
      const sc = 0.4 + rnd() * 1.6; q.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 6, rnd() * 3));
      m.compose(p.set(x, y + sc * 0.15, z), q, s.set(sc * 1.4, sc * 0.8, sc * 1.1)); rocks.setMatrixAt(n.rock++, m);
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
    HOUSES.push(g);
  }
}

// =====================================================================
// Inti, el guardián del río: personaje animado con chullo y poncho tejidos
// =====================================================================
function weave(colors, stripes, w = 256, h = 256) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d");
  g.fillStyle = colors[0]; g.fillRect(0, 0, w, h);
  stripes.forEach(([y, hh, color, zig]) => {
    g.fillStyle = color; g.fillRect(0, y, w, hh);
    if (zig) { g.fillStyle = zig; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x + 8, y); g.lineTo(x + 16, y + hh); g.closePath(); g.fill(); } }
  });
  for (let k = 0; k < 1800; k++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = 3;
  return t;
}
const inti = new THREE.Group();
const INTI = { mixer: null, agree: null, head: null, spine: null, hat: null, poncho: null, qHead: null, qSpine: null };
{
  const z = 168, x = riverX(z) + 7;
  inti.position.set(x, terrainH(x, z), z);
  scene.add(inti);
  const ponchoTex = weave(["#b8321f"], [[30, 14, "#f2b632"], [44, 22, "#1f7a4d", "#f2e6c9"], [66, 14, "#f2b632"], [150, 12, "#f2b632"], [162, 26, "#3b2a6b", "#f2e6c9"], [188, 12, "#f2b632"]]);
  const hatTex = weave(["#5b2d8e"], [[60, 18, "#f2b632", "#d63a4a"], [120, 20, "#ffffff", "#1f7a4d"], [180, 16, "#d63a4a"]]);
  const lathe = (pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 28), mat);
  INTI.poncho = lathe([[0.1, 0.06], [0.2, 0.02], [0.33, -0.08], [0.4, -0.3], [0.44, -0.56], [0.45, -0.66]],
    new THREE.MeshStandardMaterial({ map: ponchoTex, roughness: 0.95, side: THREE.DoubleSide }));
  const hat = new THREE.Group();
  const knit = new THREE.MeshStandardMaterial({ map: hatTex, roughness: 1, side: THREE.DoubleSide });
  const dome = lathe([[0.122, 0.0], [0.128, 0.06], [0.118, 0.14], [0.09, 0.21], [0.05, 0.26], [0.0, 0.28]], knit);
  const flapGeo = new THREE.PlaneGeometry(0.075, 0.13);
  const f1 = new THREE.Mesh(flapGeo, knit); f1.position.set(-0.122, -0.06, 0.0); f1.rotation.y = Math.PI / 2;
  const f2 = f1.clone(); f2.position.x = 0.122;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), new THREE.MeshStandardMaterial({ color: "#f2b632", roughness: 1 })); pom.position.y = 0.3;
  hat.add(dome, f1, f2, pom);
  INTI.hat = hat;
  // Cara simple que sigue a la cabeza: ojos, cejas y sonrisa
  const face = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: "#f6f1ea", roughness: 0.4 }), dark = new THREE.MeshStandardMaterial({ color: "#1a120c", roughness: 0.5 });
  for (const sx of [-0.036, 0.036]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 10), white); eye.position.set(sx, 0.1, 0.124); eye.scale.z = 0.55;
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), dark); pupil.position.set(sx, 0.099, 0.134);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.007, 0.008), dark); brow.position.set(sx, 0.128, 0.126); brow.rotation.z = sx > 0 ? -0.12 : 0.12;
    face.add(eye, pupil, brow);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0045, 6, 16, Math.PI), dark); smile.position.set(0, 0.052, 0.128); smile.rotation.z = Math.PI;
  face.add(smile);
  INTI.face = face; scene.add(face);
  [INTI.poncho, ...hat.children].forEach((o) => { o.castShadow = true; });
  scene.add(INTI.poncho, hat);
  new GLTFLoader(manager).load("assets/models/Xbot.glb", (g) => {
    const model = g.scene;
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true;
      o.material = new THREE.MeshStandardMaterial(/Joints/i.test(o.material.name) ? { color: "#2b2433", roughness: 0.85 } : { color: "#8d5b3c", roughness: 0.6 });
    });
    inti.add(model);
    inti.updateMatrixWorld(true);
    const find = (re) => { let r = null; model.traverse((o) => { if (!r && o.isBone && re.test(o.name)) r = o; }); return r; };
    INTI.head = find(/Head$/); INTI.spine = find(/Spine2$/);
    const qInv = (b) => b.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(inti.getWorldQuaternion(new THREE.Quaternion()));
    INTI.qHead = qInv(INTI.head); INTI.qSpine = qInv(INTI.spine);
    INTI.mixer = new THREE.AnimationMixer(model);
    const clip = (n) => g.animations.find((a) => a.name === n);
    INTI.mixer.clipAction(clip("idle")).play();
    const agree = clip("agree").clone(); THREE.AnimationUtils.makeClipAdditive(agree);
    INTI.agree = INTI.mixer.clipAction(agree); INTI.agree.setEffectiveWeight(0); INTI.agree.play();
  });
}
const _v = new THREE.Vector3(), _q = new THREE.Quaternion();
function updateInti(dt, talking) {
  if (!INTI.mixer) return;
  INTI.agree.setEffectiveWeight(lerp(INTI.agree.getEffectiveWeight(), talking ? 1 : 0, Math.min(1, dt * 4)));
  INTI.mixer.update(dt);
  inti.updateMatrixWorld(true);
  INTI.head.getWorldPosition(_v); INTI.hat.quaternion.copy(INTI.head.getWorldQuaternion(_q).multiply(INTI.qHead));
  INTI.hat.position.copy(_v).add(new THREE.Vector3(0, 0.1, 0.01).applyQuaternion(INTI.hat.quaternion));
  INTI.face.quaternion.copy(INTI.hat.quaternion); INTI.face.position.copy(_v);
  INTI.spine.getWorldPosition(_v); INTI.poncho.quaternion.copy(INTI.spine.getWorldQuaternion(_q).multiply(INTI.qSpine));
  INTI.poncho.position.copy(_v).add(new THREE.Vector3(0, 0.12, 0).applyQuaternion(INTI.poncho.quaternion));
}
const clouds = [];
buildHouses();

// =====================================================================
// Estaciones de investigación (una por variable)
// =====================================================================
const LAYOUT = {
  temp: { side: 15, prop: "thermo" },
  rain: { side: -13, prop: "cloud" },
  snow: { side: 15, prop: "crystal" },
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
  if (!(f1.m > 0 && f2.m < 0)) return null;     // solo hay lección si el año extremo "engaña" a la tendencia
  const mean = a.reduce((x, q) => x + q[1], 0) / a.length;
  const low = a.filter((q) => q[0] > pk[0]).reduce((x, y) => (y[1] < x[1] ? y : x));
  return { a, win, w, f1, f2, peak: pk[0], mm: pk[1], pct: (pk[1] / mean - 1) * 100, first: a[0][0], last: a[a.length - 1][0], low: low[1], lowYear: low[0] };
}
const NINO = window.ZONE ? null : ninoInfo();   // la estación de El Niño es específica de la cuenca del Santa
const ELNINO = NINO ? { id: "elnino", kind: "elnino", name: "El Niño", station: "Estación del Niño", direction: "down", start: NINO.first, end: NINO.last, certainty: 3 } : null;
const ENTRIES = [];
VARS.forEach((v) => { ENTRIES.push(v); if (ELNINO && v.id === "rain") ENTRIES.push(ELNINO); });
const stations = [];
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
  } else if (kind === "buoy") {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 0.9, 8), stone); ped.position.y = 0.45;
    const fl = new THREE.Group(); fl.position.y = 2.2;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.15, 2, 14), M("#f97316", 0.5));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.45, 14), M("#ffffff", 0.2)); band.position.y = 0.15;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.6, 8), M("#e5e7eb")); mast.position.y = 2.2;
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), M(color, 1.2)); lamp.position.y = 3.6;
    fl.add(body, band, mast, lamp); g.add(ped, fl);
    g.userData.anim = (tt) => { fl.rotation.z = Math.sin(tt * 1.3) * 0.07; fl.rotation.x = Math.cos(tt * 1.1) * 0.05; fl.position.y = 2.2 + Math.sin(tt * 1.8) * 0.15; lamp.scale.setScalar(1 + 0.15 * Math.sin(tt * 4)); };
  } else {
    const cr = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 0), M(color, 0.8)); cr.position.y = 3;
    g.add(cr); g.userData.anim = (t) => { cr.rotation.y = t; cr.position.y = 3 + Math.sin(t * 2) * 0.3; };
  }
  return g;
}

ENTRIES.forEach((v, i) => {
  const lay = LAYOUT[v.id] || { side: i % 2 ? -12 : 12, prop: "crystal" };
  const z = 122 - i * (240 / Math.max(1, ENTRIES.length - 1 || 1)) * (ENTRIES.length > 1 ? 1 : 0);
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
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.6, 4.3, 48), glow(color, 0.5));
  ring.rotation.x = -Math.PI / 2; ring.position.y = lay.prop === "bridge" ? 1.55 : 0.15;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.75, 70, 20, 1, true), glow(color, 0.16));
  beam.position.y = 35;
  group.add(ring, beam);
  scene.add(group);

  // Punto desde donde se mira la estación (más cerca del río)
  const toRiver = lay.side === 0 ? 1 : -Math.sign(lay.side);
  const sx = lay.side === 0 ? x + 8 : x + toRiver * 8, sz = lay.side === 0 ? z + 7 : z + 3;
  stations.push({ v, i, group, prop, ring, beam, color, pos: new THREE.Vector3(x, y, z), stand: new THREE.Vector2(sx, sz), solved: false, guess: null });
});


// Personajes locales en 3D (figuras de pocos polígonos junto a cada estación). No aparecen con datos de otra zona.
const FIGS = [];
const FIG_LOOK = {   // sombrero, vestido, poncho/chal, pelo
  temp: { hat: "#7c3a2a", body: "#fb923c", top: "#7f1d1d", skirt: true, hair: "#1b1210", brim: 0.5 },
  rain: { hat: "#a07a4b", body: "#6b4f3a", top: "#38bdf8", skirt: false, hair: "#2a2018", brim: 0.7 },
  elnino: { hat: null, body: "#334155", top: "#fbbf24", skirt: false, hair: "#1b1a18", brim: 0 },
  snow: { hat: "#1e3a8a", body: "#1d4ed8", top: "#93c5fd", skirt: false, hair: "#2a2018", brim: 0.35 },
  ground: { hat: "#e5e7eb", body: "#be185d", top: "#2dd4bf", skirt: true, hair: "#14110f", brim: 0.6 },
};
function buildFigure(id) {
  const L = FIG_LOOK[id] || FIG_LOOK.temp, g = new THREE.Group();
  const M = (c) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85 });
  const skin = M("#c68e63");
  const legs = L.skirt
    ? new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.78, 1.0, 10), M(L.body))
    : new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 1.0, 8), M(L.body));
  legs.position.y = 0.5;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, 0.8, 10), M(L.top)); torso.position.y = 1.4;
  const shawl = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.55, 10), M(L.top)); shawl.position.y = 1.65;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), skin); head.position.y = 2.1;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), M(L.hair)); hair.position.y = 2.14; hair.rotation.x = -0.25;
  const armG = new THREE.CylinderGeometry(0.1, 0.1, 0.8, 6);
  const armL = new THREE.Mesh(armG, M(L.top)), armR = new THREE.Mesh(armG, M(L.top));
  armL.position.set(-0.5, 1.45, 0); armR.position.set(0.5, 1.45, 0);
  armR.geometry = armG;
  g.add(legs, torso, shawl, head, hair, armL, armR);
  if (L.hat) {
    const hat = new THREE.Group();
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.3 + L.brim, 0.3 + L.brim, 0.05, 14), M(L.hat));
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.3, 12), M(L.hat)); crown.position.y = 0.17;
    hat.add(brim, crown); hat.position.y = 2.33; g.add(hat);
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { armR, armL, head };
  return g;
}
stations.forEach((s) => {
  if (!persona(s.v.id)) return;
  const f = buildFigure(s.v.id);
  const dx = s.stand.x - s.pos.x, dz = s.stand.y - s.pos.z, d = Math.hypot(dx, dz) || 1;
  const fx = s.pos.x + (dx / d) * 4.6 + (dz / d) * 1.6, fz = s.pos.z + (dz / d) * 4.6 - (dx / d) * 1.6;
  f.position.set(fx, terrainH(fx, fz), fz);
  f.rotation.y = Math.atan2(s.stand.x - fx, s.stand.y - fz);   // mira hacia donde se para el jugador
  f.scale.setScalar(1.05);
  scene.add(f); FIGS.push({ f, s, ph: Math.random() * 6 });
});
function animFigures(t) {
  for (const { f, s, ph } of FIGS) {
    const near = Math.hypot(player.x - f.position.x, player.z - f.position.z) < 14;
    f.userData.armR.rotation.z = near ? -2.2 + Math.sin(t * 5 + ph) * 0.35 : -0.15 + Math.sin(t * 1.2 + ph) * 0.04;   // saluda si estás cerca
    f.userData.armR.position.y = near ? 1.85 : 1.45;
    f.userData.armR.position.x = near ? 0.75 : 0.5;
    f.userData.head.rotation.y = Math.sin(t * 0.8 + ph) * 0.25;
    f.position.y = terrainH(f.position.x, f.position.z) + (s.solved ? Math.abs(Math.sin(t * 3 + ph)) * 0.06 : 0);
  }
}

const KEEP_CLEAR = [[riverX(176) + 8, 176, 22], [inti.position.x, inti.position.z, 16], ...HOUSES.map((h) => [h.position.x, h.position.z, 7]),
  ...stations.map((s) => [s.pos.x, s.pos.z, 16]), ...stations.map((s) => [s.stand.x, s.stand.y, 12])];
scatter();

// =====================================================================
// Jugador y cámara
// =====================================================================
const player = { x: riverX(176) + 8, z: 176, yaw: 0, pitch: -0.05, y: 0, bob: 0 };
player.yaw = Math.atan2(player.x - inti.position.x, player.z - inti.position.z);

// Cartel con el nombre de la zona cuando se juega con datos propios
if (window.ZONE) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 192;
  const g = c.getContext("2d");
  g.fillStyle = "#5b3a24"; g.fillRect(0, 0, 512, 192); g.fillStyle = "#7a5233"; g.fillRect(10, 10, 492, 172);
  g.fillStyle = "#fde68a"; g.textAlign = "center"; g.font = "600 30px Inter, sans-serif"; g.fillText(t("zone_data"), 256, 62);
  let name = (window.ZONE.name || "").slice(0, 60), fs = 44; g.fillStyle = "#ffffff";
  do { g.font = `700 ${fs}px Inter, sans-serif`; fs -= 2; } while (g.measureText(name).width > 470 && fs > 18);
  g.fillText(name || "—", 256, 128);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.6, 0.12), [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: "#5b3a24" })).concat([new THREE.MeshStandardMaterial({ map: tex }), new THREE.MeshStandardMaterial({ color: "#5b3a24" })]));
  board.position.y = 2.3;
  const postM = new THREE.MeshStandardMaterial({ color: "#4a2f1d", roughness: 0.9 });
  [-1.6, 1.6].forEach((x) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3, 6), postM); p.position.set(x, 1.5, -0.1); sign.add(p); });
  sign.add(board);
  const fx = player.x - Math.sin(player.yaw) * 9 + Math.cos(player.yaw) * 3, fz = player.z - Math.cos(player.yaw) * 9 - Math.sin(player.yaw) * 3;
  sign.position.set(fx, terrainH(fx, fz) - 0.1, fz); sign.rotation.y = player.yaw;
  sign.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  scene.add(sign);
}
const keys = new Set();
let mode = "title";           // title | cine | dialog | explore | clue | finale
let auto = null;              // caminata automática hacia una estación
let cine = null;              // vuelo de cámara

function placeCamera(dt, moving) {
  const ground = terrainH(player.x, player.z);
  const target = ground + 1.75;
  player.y = player.y ? lerp(player.y, target, Math.min(1, dt * 10)) : target;
  if (moving) player.bob += dt * 9;
  camera.position.set(player.x, player.y + Math.sin(player.bob) * 0.06, player.z);
  camera.rotation.set(player.pitch, player.yaw, 0);
}

function clampToValley() {
  player.z = clamp(player.z, Z_MIN + 12, Z_MAX - 4);
  const rx = riverX(player.z);
  player.x = clamp(player.x, rx - 26, rx + 30);
}

// Mirar arrastrando (ratón o dedo)
let drag = null;
canvas.addEventListener("pointerdown", (e) => { if (mode === "dialog") return advanceDialog(); if (mode === "explore") { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } });
canvas.addEventListener("pointermove", (e) => {
  if (!drag || mode !== "explore") return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY };
  player.yaw -= dx * 0.0045; player.pitch = clamp(player.pitch - dy * 0.0035, -1.1, 0.9);
  auto = null;
});
const endDrag = () => { drag = null; };
// Tocar o hacer clic (sin arrastrar) en una estación o en Inti: el detective camina hasta allí
let tap = null;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
canvas.addEventListener("pointerdown", (e) => { tap = mode === "explore" ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; });
canvas.addEventListener("pointerup", (e) => {
  if (!tap || mode !== "explore") return;
  const moved = Math.hypot(e.clientX - tap.x, e.clientY - tap.y), dt = performance.now() - tap.t; tap = null;
  if (moved > 10 || dt > 450) return;
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects([...stations.map((st) => st.group), inti], true)[0];
  if (!hit) return;
  let o = hit.object; while (o && o !== inti && !stations.some((st) => st.group === o)) o = o.parent;
  if (o === inti) goInti(); else { const st = stations.find((q) => q.group === o); if (st) walkTo(st); }
  syncChrome();
});
canvas.addEventListener("pointerup", endDrag); canvas.addEventListener("pointercancel", endDrag);

window.addEventListener("keydown", (e) => {
  if (e.target instanceof Element && e.target.closest("input, textarea, select")) return;   // las flechas mueven el slider, no al jugador
  const k = e.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift"].includes(k)) { keys.add(k); if (mode === "explore" && k !== "shift") auto = null; }
  if (k === "e" && mode === "explore") interact();
  if ((k === " " || k === "enter") && mode === "dialog") { e.preventDefault(); advanceDialog(); }
  if (k === "escape") { if (!$("science").classList.contains("hidden")) closeScience(); else if (mode === "clue") closePanel(); }
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());

function updatePlayer(dt) {
  let f = 0, s = 0;
  if (keys.has("w") || keys.has("arrowup")) f += 1;
  if (keys.has("s") || keys.has("arrowdown")) f -= 1;
  if (keys.has("d")) s += 1;
  if (keys.has("a")) s -= 1;
  if (keys.has("arrowleft")) player.yaw += dt * 1.8;
  if (keys.has("arrowright")) player.yaw -= dt * 1.8;
  if (joy.on) { f += joy.f; s += joy.s; }
  let moving = false;
  if (Math.abs(f) > 0.05 || Math.abs(s) > 0.05) {
    const len = Math.hypot(f, s), sp = (keys.has("shift") || len > 0.97 && joy.on && joy.run ? 22 : 11) * dt * Math.min(1, len);
    const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
    player.x += ((-sin * f + cos * s) / len) * sp;
    player.z += ((-cos * f - sin * s) / len) * sp;
    moving = true;
  } else if (auto) {
    const dx = auto.x - player.x, dz = auto.z - player.z, d = Math.hypot(dx, dz);
    const want = d > 1.5 ? Math.atan2(-dx, -dz) : auto.face;
    player.yaw += angDiff(want, player.yaw) * Math.min(1, dt * 4);
    player.pitch = lerp(player.pitch, -0.08, Math.min(1, dt * 3));
    if (d > 0.4) {
      const sp = Math.min(d, (d > 25 ? 26 : 14) * dt);
      player.x += (dx / d) * sp; player.z += (dz / d) * sp; moving = true;
    } else if (Math.abs(angDiff(auto.face, player.yaw)) < 0.03) {
      const st = auto.station; auto = null;
      if (st && !st.solved) openClue(st);
    }
  }
  clampToValley();
  placeCamera(dt, moving);
}
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

function walkTo(st) {
  const face = Math.atan2(st.stand.x - st.pos.x, st.stand.y - st.pos.z);
  auto = { x: st.stand.x, z: st.stand.y, face, station: st };
  sfx.click();
}

// =====================================================================
// Interfaz: HUD, etiquetas, diálogo
// =====================================================================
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
let score = 0;
const MAX = 100 * stations.length + 100 + MYTH_PTS * MYTHS.length;

$("titleLogo").innerHTML = icon("mountain", COLORS.sky, 88);
if (window.ZONE) {
  const zb = document.createElement("div"); zb.className = "zonebadge";
  const draw = () => { zb.innerHTML = `<b>${t("zone_data")}</b>${window.ZONE.name ? `: ${window.ZONE.name.replace(/[<>&]/g, "")}` : ""} <button type="button" id="zoneBack">${t("zone_back")}</button>`;
    zb.querySelector("#zoneBack").onclick = () => { try { localStorage.removeItem("dca-zone"); } catch {} location.reload(); }; };
  draw(); onLang(draw); document.querySelector("#title p").after(zb);
}
$("startGly").innerHTML = glyph("go", 22);
$("brandIco").innerHTML = icon("search", COLORS.sky, 34);
$("scoreIco").innerHTML = icon("star", COLORS.star, 34);
$("sciBtn").innerHTML = glyph("science", 24);
$("labBtn").innerHTML = glyph("search", 24);
$("dataBtn").innerHTML = glyph("chart", 24);
$("sndBtn").innerHTML = glyph("sound", 24);
$("nextGly").innerHTML = glyph("go", 20);
$("dlgAvatar").innerHTML = avatar(64);
$("dlgMore").innerHTML = glyph("go", 18);
$("tracker").innerHTML = stations.map((s) => `<span class="slot" data-i="${s.i}" title="${vt(s.v, "name")}">${icon(s.v.id, COLORS[s.v.id], 34)}</span>`).join("");

const tagLayer = $("tags");
const quechuaTag = (id) => { const q = quechua(id); return q ? ` <span class="qu">${q.word}</span>` : ""; };
const tagHTML = (s) => `${icon(s.v.id, COLORS[s.v.id], 40)}<div><div class="t">${vt(s.v, "station")}${quechuaTag(s.v.id)}</div><div class="s">${t(s.solved ? "tag_done" : "tag_todo", { n: s.i + 1 })}</div></div>`;
const tags = stations.map((s) => {
  const el = document.createElement("div");
  el.className = "tag glass";
  el.innerHTML = tagHTML(s);
  tagLayer.appendChild(el);
  return { el, anchor: s.pos.clone().add(new THREE.Vector3(0, s.v.id === "runoff" ? 7 : 10.5, 0)), s };
});
const intiTag = document.createElement("div");
intiTag.className = "tag glass";
intiTag.innerHTML = `${avatar(38)}<div><div class="t">Inti</div><div class="s" data-i18n="inti_role">guardián del río</div></div>`;
tagLayer.appendChild(intiTag);
tags.push({ el: intiTag, anchor: inti.position.clone().add(new THREE.Vector3(0, 2.75, 0)), s: null });
tags.forEach((tg) => tg.el.addEventListener("click", () => { if (mode !== "explore") return; tg.s ? walkTo(tg.s) : goInti(); syncChrome(); }));

const vtmp = new THREE.Vector3();
function updateTags() {
  const show = mode === "explore" || mode === "dialog";
  const wv = innerWidth, hv = innerHeight;
  const dialogOpen = !$("dialog").classList.contains("hidden");
  const hudBottom = $("hud").getBoundingClientRect().bottom + 12;
  const bottomSafe = dialogOpen ? hv - 200 : hv - 180;   // deja libre diálogo, indicador y botones
  // Primero se mide todo (lecturas) y al final se escribe cada estilo una sola vez:
  // mezclar escrituras y lecturas reiniciaba la transición de opacidad en cada cuadro.
  const cand = [];
  for (const t of tags) {
    t.show = false;
    if (!show) continue;
    const dist = camera.position.distanceTo(t.anchor);
    vtmp.copy(t.anchor).project(camera);
    if (vtmp.z >= 1 || dist > 170 || dist < 3) continue;
    const x = (vtmp.x * 0.5 + 0.5) * wv, y = (-vtmp.y * 0.5 + 0.5) * hv;
    const sc = clamp(28 / dist, 0.55, 1.05);
    const w = t.el.offsetWidth * sc, h = t.el.offsetHeight * sc;
    const box = { l: x - w / 2, r: x + w / 2, t: y - h, b: y };
    if (box.t < hudBottom || box.b > bottomSafe || box.l < 8 || box.r > wv - 8) continue;
    cand.push({ t, dist, box, x, y, sc });
  }
  // De la más cercana a la más lejana: si un cartel tapa a otro, se oculta el lejano.
  cand.sort((a, b) => a.dist - b.dist);
  const placed = [];
  // Inti cuenta como obstáculo: ningún cartel lejano le tapa la cara.
  const top = inti.position.clone().add(new THREE.Vector3(0, 2.35, 0)).project(camera);
  const bot = inti.position.clone().project(camera);
  if (show && top.z < 1 && bot.z < 1) {
    const yt = (-top.y * 0.5 + 0.5) * hv, yb = (-bot.y * 0.5 + 0.5) * hv, xc = (bot.x * 0.5 + 0.5) * wv, hw = (yb - yt) * 0.32;
    const intiDist = camera.position.distanceTo(inti.position);
    placed.push({ l: xc - hw, r: xc + hw, t: yt, b: yb, dist: intiDist, inti: true });
  }
  for (const c of cand) {
    if (placed.some((p) => (!p.inti || (c.t.s !== null && p.dist < c.dist)) && c.box.l < p.r + 6 && c.box.r > p.l - 6 && c.box.t < p.b + 6 && c.box.b > p.t - 6)) continue;
    placed.push(c.box);
    c.t.show = true;
    c.t.el.style.transform = `translate(${c.x}px, ${c.y}px) translate(-50%, -100%) scale(${c.sc})`;
  }
  for (const t of tags) {
    const o = t.show ? "1" : "0";
    if (t.el.style.opacity !== o) t.el.style.opacity = o;
    const pe = t.show ? "auto" : "none";   // un cartel invisible no debe atrapar clics
    if (t.el.style.pointerEvents !== pe) t.el.style.pointerEvents = pe;
  }
}

// ---------- diálogo con escritura progresiva ----------
let dlg = null;
function say(lines, done) {
  dlg = { lines, i: 0, shown: 0, done, typing: true, tick: 0 };
  $("dialog").classList.remove("hidden");
  $("dlgLine").textContent = "";
  mode = "dialog";
  syncChrome();
}
function advanceDialog() {
  if (!dlg) return;
  const line = dlg.lines[dlg.i];
  if (dlg.shown < line.length) { dlg.shown = line.length; $("dlgLine").textContent = line; return; }
  dlg.i++; dlg.shown = 0;
  sfx.click();
  if (dlg.i >= dlg.lines.length) {
    const done = dlg.done; dlg = null;
    $("dialog").classList.add("hidden");
    mode = "explore"; syncChrome();
    done && done();
  }
}
function updateDialog(dt) {
  if (!dlg) return;
  const line = dlg.lines[dlg.i];
  if (dlg.shown < line.length) {
    dlg.shown = Math.min(line.length, dlg.shown + dt * 42);
    $("dlgLine").textContent = line.slice(0, Math.floor(dlg.shown));
    dlg.tick += dt; if (dlg.tick > 0.07) { dlg.tick = 0; sfx.type(); }
  }
}
$("dialog").addEventListener("click", advanceDialog);

// ---------- elementos que dependen del modo ----------
function syncChrome() {
  const exploring = mode === "explore";
  $("hud").classList.toggle("hidden", mode === "title" || mode === "cine");
  const left = stations.filter((s) => !s.solved);
  $("next").classList.toggle("hidden", !exploring || auto !== null);
  $("nextText").textContent = left.length ? t("next_go", { n: left[0].i + 1 }) : t("next_back");
  if (!exploring) $("prompt").classList.add("hidden");
  const solvedN = stations.filter((q) => q.solved).length;
  $("prog").textContent = left.length ? t("prog", { i: Math.min(solvedN + 1, stations.length), n: stations.length }) : t("prog_done");
  $("joy").classList.toggle("hidden", !(exploring && TOUCH));
  if (!exploring) { joy.on = false; joy.f = joy.s = 0; $("joyKnob").style.transform = ""; }
}

let hintTimer = null;
function showHint() {
  if (matchMedia("(pointer: coarse)").matches) return;
  $("hint").classList.remove("hidden"); $("hint").style.opacity = 1;
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => { $("hint").style.opacity = 0; setTimeout(() => $("hint").classList.add("hidden"), 1000); }, 12000);
}

let near = null;
const promptLabel = (b) => t(b === "inti" ? "prompt_inti" : b.solved ? "prompt_again" : "prompt_inv");
function updatePrompt() {
  if (mode !== "explore" || auto) { $("prompt").classList.add("hidden"); near = null; return; }
  let best = null, bd = 12;
  for (const s of stations) { const d = Math.hypot(s.pos.x - player.x, s.pos.z - player.z); if (d < bd) { bd = d; best = s; } }
  const dInti = Math.hypot(inti.position.x - player.x, inti.position.z - player.z);
  if (!best && dInti < 7) best = "inti";
  if (best !== near) {
    near = best;
    if (!best) $("prompt").classList.add("hidden");
    else {
      $("promptText").textContent = promptLabel(best);
      const p = $("prompt"); p.classList.add("hidden"); void p.offsetWidth; p.classList.remove("hidden");
    }
  }
}
$("prompt").addEventListener("click", () => interact());
function interact() {
  if (!near) return;
  if (near === "inti") return talkToInti();
  openClue(near);
}
$("next").addEventListener("click", () => {
  const left = stations.filter((s) => !s.solved);
  if (left.length) walkTo(left[0]);
  else goInti();
  syncChrome();
});
function goInti() { auto = { x: inti.position.x + 3, z: inti.position.z - 6, face: Math.atan2(3, -6), station: null, inti: true }; sfx.click(); }

function talkToInti() {
  const left = stations.filter((s) => !s.solved).length;
  if (!left) return finale();
  say([left === stations.length ? t("talk_first") : t("talk_left", { n: left })]);
}

function toast(text, ico) {
  const t = document.createElement("div");
  t.className = "toast glass"; t.innerHTML = `${ico}<span>${text}</span>`;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2300);
}
function addScore(n) {
  score += n; $("scoreVal").textContent = score;
  const el = $("score"); el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
}

// =====================================================================
// Panel de pista: predecir -> revelar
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
  if (mode === "clue") return;
  mode = "clue"; auto = null; syncChrome();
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
    setTimeout(() => (MYTHS.length ? say([t("all_clues"), t("myth_intro")], openMyths) : say([t("all_clues"), t("fly_over")], finale)), 300);
  }
}

function quechuaLine(id) {
  const q = quechua(id); if (!q) return "";
  return `<div class="quline"><b>${q.word}</b> <span>${q.gloss}</span>${q.pending ? `<em title="${t("qu_pending")}">*</em>` : ""}</div>`;
}
function personaCard(id) {
  const p = persona(id); if (!p) return "";
  return `<div class="persona"><div class="pav" style="background:${p.color}">${p.initials}</div>
    <div><div class="pwho"><b>${p.name}</b> <span>${p.role}</span></div><div class="pq">“${p.q}”</div></div></div>`;
}
function personaAnswer(id) {
  const p = persona(id); if (!p) return "";
  return `<div class="pans"><div class="pav sm" style="background:${p.color}">${p.initials}</div><div>${p.a}</div></div>`;
}
function header(st) {
  return `<button class="close" aria-label="${t("close")}" id="pClose">${glyph("close", 18)}</button>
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
    renderReveal(st, true);
  }));
}

function renderReveal(st, fresh) {
  if (st.v.kind === "elnino") return renderNinoReveal(st, fresh);
  const v = st.v, p = $("panel"); p.dataset.phase = "reveal"; panelRe = () => renderReveal(st, false);
  const h = headline(v), ok = st.guess === v.direction;
  const allRight = fresh && stations.every((s) => s.solved) && stations.every((s) => s.guess === s.v.direction);
  const dots = [1, 2, 3, 4, 5].map((k) => `<i class="${k <= v.certainty ? "on" : ""}" style="animation-delay:${0.5 + k * 0.08}s"></i>`).join("");
  const certLabel = t("cert_labels")[v.certainty];
  const extra = v.direction === "flat" && v.years_needed != null
    ? `<div class="sub" style="font-size:.98rem">${t("years_more", { n: v.years_needed })}</div>` : "";
  p.innerHTML = `${header(st)}
    <div class="result">
      <div class="viz">${v.id === "temp" ? thermoSVG(v) : tankSVG(v)}</div>
      <div>
        <div class="big ${h.cls}">${h.big}</div>
        <div class="sub">${h.sub}</div>
        ${extra}
        ${vt(v, "note") ? `<div class="sub" style="font-size:.9rem;opacity:.85">${vt(v, "note")}</div>` : ""}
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
    <div class="srcline">${t("test_line", { p: v.p < 0.001 ? "< 0.001" : fmt(v.p, 3), s: `${signed(v.per_decade, Math.abs(v.per_decade) < 10 ? 2 : 0)} ${unitT(v.unit)}` })}</div>
    ${personaAnswer(v.id)}
    <div class="panel-actions"><a class="btn ghost sm" href="datos.html#v=${v.id}" target="_blank" rel="noopener">${glyph("chart", 20)} ${t("explore_data")}</a>${v.url ? `<a class="btn ghost sm" href="${v.url}" target="_blank" rel="noopener">${glyph("science", 20)} ${t("src_btn")}</a>` : ""}<button class="btn" id="pGo">${stations.every((s) => s.solved) ? t("close_case") : t("keep")} ${glyph("go", 20)}</button></div>`;
  $("pClose").onclick = closePanel; $("pGo").onclick = closePanel;
  if (fresh) revealEffects(st, ok, allRight);
}
// efectos al resolver una pista: puntos, marcador, estación iluminada
function revealEffects(st, ok, allRight) {
  sfx.reveal();
  setTimeout(() => (ok ? sfx.win() : sfx.miss()), 900);
  if (ok) setTimeout(() => addScore(100), 950);
  $("tracker").querySelector(`[data-i="${st.i}"]`).classList.add("done"); syncChrome();
  tags[st.i].el.classList.add("done");
  tags[st.i].el.querySelector(".s").textContent = t("tag_done", { n: st.i + 1 });
  st.ring.material.color.set("#4ade80"); st.beam.material.color.set("#4ade80");
  if (allRight) setTimeout(() => addScore(100), 1600);
}

// ---------- Pista falsa: El Niño ----------
const ninoParams = () => ({ peak: NINO.peak, mm: fmt(NINO.mm), pct: fmt(NINO.pct), w: NINO.w, first: NINO.first, last: NINO.last,
  s1: signed(NINO.f1.m, 0), s2: signed(NINO.f2.m, 0) });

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
    <div class="sub" style="font-size:.95rem">${t("nino_note")}</div>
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
  mode = "clue"; auto = null; syncChrome();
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
    p.innerHTML = `${head}<div class="mythq">“${claim}”</div>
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
    p.innerHTML = `${head}<div class="mythq">“${claim}”</div>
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
  mode = "finale"; auto = null; syncChrome();
  $("hint").classList.add("hidden");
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
  const rest = VARS.filter((v) => v.direction === "flat");
  return [...sig, ...rest].slice(0, 3);
}
async function downloadCard(btn) {
  const old = btn.innerHTML; btn.disabled = true;
  try {
    const blob = await makeCard({ rank: rankOf(), points: t("f_points", { s: score, m: MAX }), findings: topFindings().map((v) => ({ big: plain(short(v)), dir: v.direction, name: vt(v, "name"), sub: `${v.start}–${v.end}  ·  ${t("certainty")} ${v.certainty}/5` })),
      txt: { kicker: t("card_kicker"), brand: t("brand"), rankLabel: t("card_rank_label"), findings: t("card_findings"), cta: t("card_cta"), foot: t("card_foot") } }), file = new File([blob], "detective-clima-andino.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
      try { await navigator.share({ files: [file], title: t("brand") }); btn.disabled = false; return; } catch {}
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
  const rank = rankOf();
  const keepYr = $("tm") ? +$("tm").value : null;
  const f = $("finale");
  f.innerHTML = `
    <div class="stamp ok" style="position:static;display:inline-block;transform:rotate(-4deg)">${t("f_stamp")}</div>
    <h2 class="display">${title}</h2>
    <p>${t("f_p")}</p>
    <div class="chain">${VARS.map((v, k) => `<div class="n" style="animation-delay:${0.2 + k * 0.12}s">${icon(v.id, COLORS[v.id], 44)}
      <div class="v ${v.direction}">${short(v)}</div><div class="l">${vt(v, "name")}</div></div>`).join("")}</div>
    ${SKIPPED ? `<p class="skipnote">${t("skip_note")}</p>` : `<div class="scorebox">${icon("trophy", COLORS.star, 52)}<div><div class="rank">${rank}</div><div class="pts">${t("f_points", { s: score, m: MAX })}</div></div></div>`}
    ${temp ? `<div class="timebox">
      <div class="row">${icon("time", COLORS.snow, 40)}<div><div class="kicker" style="font-size:.74rem;letter-spacing:.12em;color:var(--muted);text-transform:uppercase">${t("f_time")}</div>
      <div class="yr" id="tmYear">${temp.start}</div></div></div>
      <input type="range" id="tm" min="${temp.start}" max="${temp.end}" value="${temp.start}" step="1" aria-label="${t("f_year")}">
      <div class="info" id="tmInfo"></div>
      ${GROUND && GS ? `<div class="info" id="riverInfo" style="margin-top:8px"></div>
      <div class="seasons" role="group" aria-label="${t("f_season")}"><button type="button" data-s="wet">${t("f_wet")}</button><button type="button" data-s="dry">${t("f_dry")}</button></div>
      <div class="info" id="seaInfo"></div>` : ""}</div>` : ""}
    <div class="actions">
      <a class="btn ghost" href="datos.html" target="_blank" rel="noopener">${glyph("chart", 20)} ${t("f_data")}</a>
      <button class="btn ghost" id="fSci">${glyph("science", 20)} ${t("f_sci")}</button>
      <button class="btn" id="fAgain">${glyph("replay", 20)} ${t("f_again")}</button>
      <button class="btn wide" id="fCard">${glyph("chart", 20)} ${t("card_btn")}</button>
      <button class="btn ghost wide" id="fLab">${glyph("search", 20)} ${t("f_lab")}</button>
    </div>`;
  f.classList.remove("hidden");
  $("fSci").onclick = openScience;
  $("fAgain").onclick = () => location.reload();
  $("fCard").onclick = (e) => downloadCard(e.currentTarget);
  $("fLab").onclick = () => openLab(0);
  if (temp) {
    const tm = $("tm");
    if (!animate && keepYr != null) tm.value = keepYr;
    const upd = () => {
      const yr = +tm.value, frac = (yr - temp.start) / Math.max(1, temp.end - temp.start);
      const dT = (temp.now - temp.before) * frac;
      snowAlt = SNOW0 + dT * 154;     // ~154 m por °C (gradiente de 6.5 °C/km)
      paintTerrain();
      $("tmYear").textContent = yr;
      $("tmInfo").innerHTML = t("f_info", { dT: signed(dT, 1), m: fmt(dT * 154) });
      if (GROUND && GS) {
        riverYr = yr; applyWater();
        $("riverInfo").innerHTML = yr < GROUND.annual[0][0] ? t("f_river_nodata", { y: GROUND.annual[0][0] }) : t("f_river", { yr, g: fmt(groundAt(yr)) });
      }
    };
    if (GROUND && GS) {
      const seaUpd = () => {
        document.querySelectorAll(".seasons button").forEach((b) => b.classList.toggle("on", b.dataset.s === season));
        const o = GS[season], oo = GS[season === "dry" ? "wet" : "dry"];
        $("seaInfo").innerHTML = t(season === "dry" ? "f_sea_dry" : "f_sea_wet", { m: fmt(o.mean, 1), m2: fmt(oo.mean, 1), c: fmt(Math.abs(o.chg)), c2: fmt(Math.abs(oo.chg)),
          rc: RS ? fmt(Math.abs(RS[season].chg)) : "", rc2: RS ? fmt(Math.abs(RS[season === "dry" ? "wet" : "dry"].chg)) : "" });
        applyWater();
      };
      document.querySelectorAll(".seasons button").forEach((b) => b.addEventListener("click", () => { season = b.dataset.s; seaUpd(); }));
      seaUpd();
    }
    let tmRaf = 0;   // repintar el terreno (126 000 vértices) como máximo una vez por fotograma
    const updSoon = () => { if (!tmRaf) tmRaf = requestAnimationFrame(() => { tmRaf = 0; upd(); }); };
    tm.addEventListener("input", updSoon); upd();
    if (animate) {
      let yr = temp.start;   // pequeña animación automática al entrar
      finalePlay = setInterval(() => { yr += 1; if (yr > temp.end) return clearInterval(finalePlay); tm.value = yr; upd(); }, 70);
      const stopPlay = () => clearInterval(finalePlay);   // el jugador toma el control con ratón, dedo o teclado
      ["pointerdown", "keydown", "focus"].forEach((ev) => tm.addEventListener(ev, stopPlay, { once: true }));
    }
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
    <ul>${t("s_c").map((x) => `<li>${x}</li>`).join("")}</ul>`;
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
  audio, out: audioOut, unitT, vt,
  modalOn: () => { $("veil").classList.remove("hidden"); document.body.classList.add("modal"); },
  modalOff: () => { if (mode !== "clue") { $("veil").classList.add("hidden"); document.body.classList.remove("modal"); } },
  win: () => sfx.win(),
});
$("labBtn").onclick = () => openLab(0);
$("veil").addEventListener("click", () => { if (!$("science").classList.contains("hidden")) closeScience(); });

// =====================================================================
// Sonido (sintetizado, sin archivos)
// =====================================================================
// ---- audio: volumen graduable y ambiente natural (viento suave, río y pájaros) ----
const AUD = { master: 0.8, amb: 0.45, sfx: 0.8, mode: "nature", muted: false };
try { Object.assign(AUD, JSON.parse(localStorage.getItem("dca-audio") || "{}")); } catch {}
let AC = null, master = null, ambBus = null, sfxBus = null, mix = null, birdTimer = null;
$("sndBtn").innerHTML = glyph(AUD.muted ? "mute" : "sound", 24);
const saveAud = () => { try { localStorage.setItem("dca-audio", JSON.stringify(AUD)); } catch {} };
function noiseBuffer(ac, sec) {            // ruido rosa (más suave que el blanco)
  const buf = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
    d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
  }
  const f = Math.floor(ac.sampleRate * 0.25);   // empalme suave para que el bucle no haga clic
  for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[d.length - f + i] * (1 - k); }
  return buf;
}
function lfo(ac, hz, depth, target) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz; g.gain.value = depth; o.connect(g).connect(target); o.start(); }
function buildAmbience(ac) {
  const noise = noiseBuffer(ac, 8), src = (off) => { const n = ac.createBufferSource(); n.buffer = noise; n.loop = true; n.start(0, off); return n; };
  mix = { wind: ac.createGain(), river: ac.createGain() };
  // viento: grave, con ráfagas lentas
  const wl = ac.createBiquadFilter(); wl.type = "lowpass"; wl.frequency.value = 420; wl.Q.value = 0.4;
  const wg = ac.createGain(); wg.gain.value = 0.32;
  src(0).connect(wl).connect(wg).connect(mix.wind); lfo(ac, 0.07, 0.2, wg.gain); lfo(ac, 0.05, 160, wl.frequency);
  // río: banda media con brillo que cambia despacio
  const rb = ac.createBiquadFilter(); rb.type = "bandpass"; rb.frequency.value = 950; rb.Q.value = 0.55;
  const rg = ac.createGain(); rg.gain.value = 0.2;
  src(3).connect(rb).connect(rg).connect(mix.river); lfo(ac, 0.23, 0.05, rg.gain); lfo(ac, 0.11, 220, rb.frequency);
  const rh = ac.createBiquadFilter(); rh.type = "highpass"; rh.frequency.value = 2800;
  const hg = ac.createGain(); hg.gain.value = 0.03;
  src(5).connect(rh).connect(hg).connect(mix.river); lfo(ac, 0.7, 0.015, hg.gain);
  mix.wind.connect(ambBus); mix.river.connect(ambBus);
}
function chirp() {
  if (!AC || AUD.muted || AUD.mode !== "nature") return;
  const t0 = AC.currentTime + 0.05, base = 2300 + Math.random() * 1900, notes = 2 + Math.floor(Math.random() * 3), pan = AC.createStereoPanner ? AC.createStereoPanner() : null;
  if (pan) { pan.pan.value = Math.random() * 1.6 - 0.8; pan.connect(ambBus); }
  for (let i = 0; i < notes; i++) {
    const o = AC.createOscillator(), g = AC.createGain(), st = t0 + i * 0.13, f = base * (1 + (i % 2) * 0.12);
    o.type = "sine"; o.frequency.setValueAtTime(f, st); o.frequency.exponentialRampToValueAtTime(f * 1.35, st + 0.07);
    g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(0.05, st + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, st + 0.1);
    o.connect(g).connect(pan || ambBus); o.start(st); o.stop(st + 0.12);
  }
}
function birdLoop() { clearTimeout(birdTimer); if (AUD.mode !== "nature" || AUD.muted) return; birdTimer = setTimeout(() => { chirp(); birdLoop(); }, 5000 + Math.random() * 9000); }
function applyAudio() {
  saveAud();
  $("sndBtn").innerHTML = glyph(AUD.muted ? "mute" : "sound", 24);
  if (!AC) return;
  const n = AC.currentTime;
  master.gain.setTargetAtTime(AUD.muted ? 0 : AUD.master, n, 0.05);
  ambBus.gain.setTargetAtTime(AUD.amb * 0.55, n, 0.05); sfxBus.gain.setTargetAtTime(AUD.sfx, n, 0.05);
  mix.wind.gain.setTargetAtTime(AUD.mode === "off" ? 0 : 1, n, 0.4); mix.river.gain.setTargetAtTime(AUD.mode === "nature" ? 1 : 0, n, 0.4);
  birdLoop();
}
function audio() {
  if (!AC) {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.connect(AC.destination);
    ambBus = AC.createGain(); ambBus.connect(master); sfxBus = AC.createGain(); sfxBus.connect(master);
    buildAmbience(AC); applyAudio();
  }
  return AC;
}
function audioOut() { audio(); return master; }
function tone(f, dur = 0.12, type = "sine", vol = 0.07, when = 0) {
  if (AUD.muted || !AC) return;
  const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(sfxBus); o.start(t); o.stop(t + dur + 0.02);
}
const sfx = {
  click: () => tone(720, 0.07, "triangle", 0.05),
  type: () => tone(1100, 0.025, "square", 0.012),
  open: () => { tone(440, 0.12, "triangle", 0.06); tone(660, 0.16, "triangle", 0.05, 0.08); },
  reveal: () => [392, 523, 659].forEach((f, i) => tone(f, 0.2, "triangle", 0.06, i * 0.09)),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, "triangle", 0.07, i * 0.1)),
  miss: () => { tone(330, 0.2, "sawtooth", 0.03); tone(247, 0.3, "sawtooth", 0.03, 0.12); },
};

// panel de sonido (volumen, ambiente, silencio)
const audPanel = document.createElement("div");
audPanel.id = "audPanel"; audPanel.className = "glass hidden"; document.body.appendChild(audPanel);
function renderAudPanel() {
  const sl = (k, label) => `<label class="aslider"><span>${label}</span><input type="range" min="0" max="100" value="${Math.round(AUD[k] * 100)}" data-k="${k}" aria-label="${label}"><b>${Math.round(AUD[k] * 100)}</b></label>`;
  audPanel.innerHTML = `<div class="atitle">${t("aud_title")}</div>
    ${sl("master", t("aud_master"))}${sl("amb", t("aud_amb"))}${sl("sfx", t("aud_sfx"))}
    <div class="amodes" role="group" aria-label="${t("aud_mode")}">${[["nature", "aud_nature"], ["wind", "aud_wind"], ["off", "aud_off"]].map(([m, k]) => `<button type="button" data-m="${m}" class="${AUD.mode === m ? "on" : ""}">${t(k)}</button>`).join("")}</div>
    <button type="button" class="btn ghost sm" id="audMute">${glyph(AUD.muted ? "sound" : "mute", 18)} ${t(AUD.muted ? "aud_unmute" : "aud_mute")}</button>`;
  audPanel.querySelectorAll("input[type=range]").forEach((r) => r.addEventListener("input", () => { AUD[r.dataset.k] = r.value / 100; r.nextElementSibling.textContent = r.value; audio(); applyAudio(); }));
  audPanel.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => { AUD.mode = b.dataset.m; audio(); applyAudio(); renderAudPanel(); }));
  $("audMute").onclick = () => { AUD.muted = !AUD.muted; audio(); applyAudio(); renderAudPanel(); };
}
$("sndBtn").onclick = () => {
  audio(); renderAudPanel(); audPanel.classList.toggle("hidden");
};
document.addEventListener("pointerdown", (e) => { if (!audPanel.classList.contains("hidden") && !audPanel.contains(e.target) && !$("sndBtn").contains(e.target)) audPanel.classList.add("hidden"); });


// =====================================================================
// Ayudas: tutorial, guía hacia la siguiente pista, joystick, saltar al resultado, glosario
// =====================================================================
const TOUCH = matchMedia("(pointer: coarse)").matches;
const joy = { on: false, f: 0, s: 0, run: false };
{
  const pad = $("joy"), knob = $("joyKnob"); let id = null;
  const move = (e) => {
    const r = pad.getBoundingClientRect(), R = r.width / 2;
    let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R); const d = Math.hypot(dx, dy), m = Math.min(d, R * 0.62);
    if (d > 0) { dx = (dx / d) * m; dy = (dy / d) * m; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    joy.s = dx / (R * 0.62); joy.f = -dy / (R * 0.62); joy.run = d > R * 0.9; auto = null;
  };
  pad.addEventListener("pointerdown", (e) => { id = e.pointerId; try { pad.setPointerCapture(id); } catch {} joy.on = true; move(e); e.preventDefault(); });
  pad.addEventListener("pointermove", (e) => { if (e.pointerId === id) move(e); });
  const end = (e) => { if (e.pointerId !== id) return; id = null; joy.on = false; joy.f = joy.s = 0; knob.style.transform = ""; };
  pad.addEventListener("pointerup", end); pad.addEventListener("pointercancel", end);
}

// Flecha que apunta a la siguiente pista (o a Inti) y hace latir su columna de luz
function guideTarget() {
  const left = stations.filter((q) => !q.solved);
  if (left.length) return { x: left[0].pos.x, z: left[0].pos.z, label: t("guide", { n: left[0].i + 1, m: 0 }), st: left[0] };
  return closePanel.done ? null : { x: inti.position.x, z: inti.position.z, inti: true };
}
function updateGuide(time) {
  const g = $("guide"), tg = mode === "explore" ? guideTarget() : null;
  stations.forEach((q) => { if (!q.solved) q.beam.material.opacity = tg && tg.st === q ? 0.2 + 0.14 * Math.sin(time * 4) : 0.16; });
  const dx = tg ? tg.x - player.x : 0, dz = tg ? tg.z - player.z : 0, d = Math.hypot(dx, dz);
  const show = !!tg && d > 14;
  if (g.classList.contains("hidden") === show) g.classList.toggle("hidden", !show);
  if (!show) return;
  const rel = angDiff(Math.atan2(-dx, -dz), player.yaw);
  $("guideArrow").style.transform = `rotate(${-rel}rad)`;
  const txt = tg.inti ? t("guide_inti", { m: Math.round(d) }) : t("guide", { n: tg.st.i + 1, m: Math.round(d) });
  if ($("guideText").textContent !== txt) $("guideText").textContent = txt;
}

// Tutorial de 3 pasos (se muestra una vez; el botón ? lo vuelve a abrir)
let tutPrev = null, tutStep = 0;
function openTutorial(i = 0) {
  tutStep = i;
  if (tutPrev === null) { tutPrev = mode; mode = "tut"; syncChrome(); }
  const n = 3, body = t(TOUCH ? "tut_body_touch" : "tut_body_key");
  const cert = i === 2 ? `<div class="tcert">${[1, 2, 3, 4, 5].map((k) => `<span><b>${k}</b>${t("cert_labels")[k]}</span>`).join("")}</div>` : "";
  $("tut").innerHTML = `<div class="tcard glass">
    <div class="tstep">${t("tut_step", { i: i + 1, n })}</div>
    <div class="tdots">${[0, 1, 2].map((k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div>
    <h2 class="display" id="tutTitle">${t("tut_title")[i]}</h2>
    <p>${body[i]}</p>${cert}
    <div class="tact"><button type="button" class="btn ghost sm" id="tutSkip">${t("tut_skip")}</button>
      <button type="button" class="btn" id="tutNext">${i < n - 1 ? t("tut_next") : t("tut_go")} ${glyph("go", 20)}</button></div></div>`;
  $("tut").classList.remove("hidden");
  $("tutNext").onclick = () => (i < n - 1 ? openTutorial(i + 1) : closeTutorial());
  $("tutSkip").onclick = closeTutorial;
  $("tutNext").focus();
}
function closeTutorial() {
  $("tut").classList.add("hidden");
  try { localStorage.setItem("dca-tut", "1"); } catch {}
  if (tutPrev !== null) { mode = tutPrev === "tut" ? "explore" : tutPrev; tutPrev = null; syncChrome(); }
  sfx.click();
}
function maybeTutorial() {
  let seen = false; try { seen = localStorage.getItem("dca-tut") === "1"; } catch {}
  if (seen) showHint(); else openTutorial(0);
}
$("helpBtn").onclick = () => openTutorial(0);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("tut").classList.contains("hidden")) closeTutorial(); });

let SKIPPED = false;   // (el botón "Ver solo los resultados" se quitó; el docente usa el explorador de datos)

autoGloss(["#panel", "#science", "#lab", "#finale", "#tut"]);
onLang(() => { if (!$("tut").classList.contains("hidden")) openTutorial(tutStep); if (mode !== "title") syncChrome(); });

// =====================================================================
// Flujo principal
// =====================================================================

$("startBtn").addEventListener("click", () => {
  audio(); sfx.click();
  $("title").classList.add("hidden");
  mode = "cine"; syncChrome();
  const eye = new THREE.Vector3(player.x, terrainH(player.x, player.z) + 1.75, player.z);
  const look = inti.position.clone().add(new THREE.Vector3(0, 1.55, 0));
  player.pitch = Math.atan2(look.y - eye.y, Math.hypot(look.x - eye.x, look.z - eye.z));
  flyTo(eye, look, 3.0, () => {
    say(t("intro", { n: stations.length }), () => { syncChrome(); maybeTutorial(); });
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
  camera.fov = w < 700 ? 78 : 68; camera.updateProjectionMatrix();
}
addEventListener("resize", resize); resize();

// =====================================================================
// Idioma (ES / EN)
// =====================================================================
function relabel() {
  applyStatic();
  if ($("loadTxt")) $("loadTxt").textContent = t("loading", { pct: loadPct });
  $("tracker").querySelectorAll(".slot").forEach((el, k) => { el.title = vt(stations[k].v, "name"); });
  tags.forEach((tg) => { if (tg.s) tg.el.innerHTML = tagHTML(tg.s); });
  syncChrome();
  if (near) $("promptText").textContent = promptLabel(near);
  if (!$("panel").classList.contains("hidden") && panelRe) panelRe();
  if (!$("science").classList.contains("hidden")) openScience();
  if (mode === "finale") renderFinale(false);
}
document.querySelectorAll(".js-lang").forEach((b) => b.addEventListener("click", toggleLang));
onLang(relabel);
applyStatic();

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
  else if (!updateCine(dt)) {
    if (mode === "explore") updatePlayer(dt);
    else if (mode === "dialog" || mode === "clue") placeCamera(dt, false);
  }
  if (mode === "cine" && !cine) mode = "explore";
  updateDialog(dt);
  updatePrompt();
  updateTags();
  updateGuide(t);
  if (mode === "explore" && $("next").classList.contains("hidden") !== (auto !== null)) syncChrome();

  animFigures(t);
  waterTex.offset.y -= dt * 0.35;
  updateSun(camera.position.x, camera.position.z);
  for (const s of stations) {
    s.prop.userData.anim && s.prop.userData.anim(t);
    s.ring.rotation.z = t * 0.6;
    s.ring.material.opacity = 0.35 + 0.2 * Math.sin(t * 3 + s.i);
    s.beam.material.opacity = (0.12 + 0.06 * Math.sin(t * 2 + s.i)) * smooth(10, 45, camera.position.distanceTo(s.pos));   // se desvanece al acercarse
  }
  const wave = mode === "dialog" || (mode === "explore" && near === "inti");
  inti.position.y = terrainH(inti.position.x, inti.position.z);
  inti.rotation.y = Math.atan2(camera.position.x - inti.position.x, camera.position.z - inti.position.z);
  updateInti(dt, wave);

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Ganchos para pruebas automáticas
window.__game = {
  get mode() { return mode; }, stations, player, inti, INTI, camera,
  figs: () => FIGS.length, walkTo: (i) => walkTo(stations[i]), open: (i) => openClue(stations[i]),
  skipDialog: () => { while (dlg) { dlg.shown = 1e9; advanceDialog(); } },
  endCine: () => { if (cine) cine.t = cine.dur; },
  finale, openMyths, MYTHS, NINO,
};
