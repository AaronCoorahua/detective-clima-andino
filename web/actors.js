// Personajes y objetos del valle: Inti, animales, plantas andinas y herramientas de medición.
import * as THREE from "./vendor/three.module.js";
import { mergeGeometries, mergeVertices } from "./vendor/addons/utils/BufferGeometryUtils.js";

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
const shadowAll = (g) => { g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

export function weave(colors, stripes, w = 256, h = 256, repeat = 3) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d");
  g.fillStyle = colors[0]; g.fillRect(0, 0, w, h);
  stripes.forEach(([y, hh, color, zig]) => {
    g.fillStyle = color; g.fillRect(0, y, w, hh);
    if (zig) { g.fillStyle = zig; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x + 8, y); g.lineTo(x + 16, y + hh); g.closePath(); g.fill(); } }
  });
  for (let k = 0; k < 2200; k++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.07})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.x = repeat;
  return t;
}

// ---------------------------------------------------------------- Inti (estilo ilustrado)
export function buildInti() {
  const root = new THREE.Group();
  const skin = M("#c08457", { roughness: 0.6 }), hairM = M("#1c120c", { roughness: 0.5 }), dark = M("#24160e", { roughness: 0.4 });
  const ponchoTex = weave(["#c23b22"], [[18, 10, "#f2b632"], [28, 20, "#1f6f4a", "#f6ead2"], [48, 10, "#f2b632"], [160, 10, "#f2b632"], [170, 26, "#2d2a6e", "#f6ead2"], [196, 10, "#f2b632"]], 256, 256, 1);
  const hatTex = weave(["#5b2d8e"], [[40, 18, "#f2b632", "#d63a4a"], [96, 22, "#ffffff", "#1f7a4d"], [150, 16, "#d63a4a"], [200, 18, "#f2b632", "#2d6fb3"]], 256, 256, 2);

  // piernas y ojotas
  const legs = [];
  for (const sx of [-0.11, 0.11]) {
    const hip = new THREE.Group(); hip.position.set(sx, 0.62, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.42, 6, 12), M("#3a2c25")); leg.position.y = -0.27;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.06, 0.24), M("#5a3a22")); foot.position.set(0, -0.58, 0.05);
    hip.add(leg, foot); root.add(hip); legs.push(hip);
  }
  // poncho cuadrado (4 caras planas) con flecos
  const ponchoGeo = new THREE.CylinderGeometry(0.2, 0.56, 0.78, 4, 3, true);
  ponchoGeo.rotateY(Math.PI / 4);
  const pp = ponchoGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) {   // panza suave y hombros redondeados
    const y = pp.getY(i), k = 1 + 0.08 * Math.sin(((y + 0.39) / 0.78) * Math.PI);
    pp.setX(i, pp.getX(i) * k); pp.setZ(i, pp.getZ(i) * k);
  }
  ponchoGeo.computeVertexNormals();
  const poncho = new THREE.Mesh(ponchoGeo, new THREE.MeshStandardMaterial({ map: ponchoTex, roughness: 0.95, side: THREE.DoubleSide }));
  poncho.position.y = 0.98;
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.205, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: ponchoTex, roughness: 0.95 }));
  shoulders.scale.set(1, 0.45, 1); shoulders.position.y = 1.37;
  const fringe = [];
  const cr = 0.56 * Math.SQRT1_2, corners = [[cr, cr], [cr, -cr], [-cr, -cr], [-cr, cr]];   // esquinas del poncho girado 45°
  for (let c = 0; c < 4; c++) {
    const [ax, az] = corners[c], [bx, bz] = corners[(c + 1) % 4];
    for (let k = 0; k <= 10; k++) {
      const f = new THREE.CylinderGeometry(0.008, 0.008, 0.09, 3);
      f.translate(ax + (bx - ax) * (k / 10), 0.555, az + (bz - az) * (k / 10)); fringe.push(f);
    }
  }
  const fringeMesh = new THREE.Mesh(mergeGeometries(fringe), M("#f2b632", { roughness: 1 }));
  // brazos (con pivote en el hombro) que salen por debajo del poncho
  const arms = [];
  for (const sx of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(0.21 * sx, 1.28, 0.02);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.36, 6, 10), new THREE.MeshStandardMaterial({ map: ponchoTex, roughness: 0.95 })); arm.position.y = -0.22;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), skin); hand.position.y = -0.47;
    sh.add(arm, hand); sh.rotation.z = 0.16 * sx; root.add(sh); arms.push(sh);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 12), skin); neck.position.y = 1.42;

  // cabeza grande y expresiva
  const head = new THREE.Group(); head.position.y = 1.68;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.27, 40, 28), skin); skull.scale.set(1, 0.96, 0.95);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.282, 36, 20, Math.PI * 0.85, Math.PI * 1.3, 0, Math.PI * 0.62), hairM);
  const bangs = new THREE.Mesh(new THREE.SphereGeometry(0.276, 30, 12, Math.PI * 0.15, Math.PI * 0.7, 0, Math.PI * 0.33), hairM);
  bangs.rotation.y = Math.PI; bangs.position.y = 0.0;
  const eyes = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: "#fbf7f0", roughness: 0.25 });
  const iris = new THREE.MeshStandardMaterial({ color: "#3b2414", roughness: 0.2 });
  const shine = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  for (const sx of [-0.095, 0.095]) {
    const e = new THREE.Group(); e.position.set(sx, 0.01, 0.235);
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), white); s.scale.set(0.9, 1.1, 0.45);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.034, 18, 12), iris); ir.position.z = 0.016; ir.scale.set(1, 1.1, 0.5);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), shine); hl.position.set(0.012, 0.016, 0.034);
    e.add(s, ir, hl); eyes.add(e);
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.05, 4, 6), hairM);
    brow.rotation.z = Math.PI / 2 + (sx > 0 ? -0.15 : 0.15); brow.position.set(sx, 0.085, 0.236); head.add(brow);
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.04, 20), new THREE.MeshBasicMaterial({ color: "#ff8a8a", transparent: true, opacity: 0.45, depthWrite: false }));
    cheek.position.set(sx * 1.65, -0.07, 0.205); cheek.rotation.y = sx > 0 ? 0.6 : -0.6; head.add(cheek);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), M("#a96d45")); nose.position.set(0, -0.04, 0.262);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.009, 8, 20, Math.PI), dark); smile.rotation.z = Math.PI; smile.position.set(0, -0.1, 0.24);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), M("#5a1f1a")); mouth.position.set(0, -0.11, 0.238); mouth.scale.set(1.1, 0.2, 0.4);
  head.add(skull, hair, bangs, eyes, nose, smile, mouth);
  // chullo con orejeras, borlas y pompón
  const knit = new THREE.MeshStandardMaterial({ map: hatTex, roughness: 1, side: THREE.DoubleSide });
  const pts = [[0.262, 0.115], [0.272, 0.16], [0.258, 0.24], [0.205, 0.32], [0.12, 0.385], [0.04, 0.415], [0, 0.42]].map(([r, y]) => new THREE.Vector2(r, y));
  const dome = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), knit);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.022, 8, 40), M("#f2b632", { roughness: 1 })); brim.rotation.x = Math.PI / 2; brim.position.y = 0.115;
  const pom = new THREE.Mesh(displaceSoft(new THREE.IcosahedronGeometry(0.075, 3), 0.25, 9), M("#f2b632", { roughness: 1 })); pom.position.y = 0.47;
  head.add(dome, brim, pom);
  for (const sx of [-1, 1]) {
    const flap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), knit);
    flap.scale.set(0.42, 1.5, 0.8); flap.rotation.z = Math.PI; flap.position.set(0.262 * sx, 0.125, -0.03);
    const braid = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.2, 4, 8), M("#d63a4a", { roughness: 1 })); braid.position.set(0.27 * sx, -0.14, -0.03);
    const tassel = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), M("#f2b632", { roughness: 1 })); tassel.position.set(0.27 * sx, -0.27, -0.03);
    head.add(flap, braid, tassel);
  }
  root.add(poncho, shoulders, fringeMesh, neck, head);
  root.position.y = 0;
  shadowAll(root);
  root.traverse((o) => { if (o.material?.depthWrite === false) o.castShadow = false; });

  let blink = 2 + Math.random() * 2, talkT = 0;
  return {
    group: root, headTop: 2.22, head,
    update(dt, t, { talking = false, waving = false, walking = false } = {}) {
      const breathe = Math.sin(t * 2.2) * 0.012;
      poncho.scale.set(1 + breathe, 1, 1 + breathe);
      head.position.y = 1.68 + breathe * 0.6;
      // parpadeo
      blink -= dt; const closing = blink < 0.12 && blink > 0;
      eyes.scale.y = closing ? 0.12 : 1;
      if (blink < 0) blink = 2.5 + Math.random() * 3;
      // boca al hablar y gestos
      talkT += dt;
      mouth.scale.y = talking ? 0.2 + Math.abs(Math.sin(talkT * 14)) * 0.9 : 0.2;
      smile.visible = !talking;
      head.rotation.x = talking ? Math.sin(talkT * 3.1) * 0.07 : Math.sin(t * 0.8) * 0.03;
      head.rotation.z = Math.sin(t * 0.6) * 0.05;
      const wantR = waving ? 2.5 + Math.sin(t * 9) * 0.35 : talking ? 0.45 + Math.sin(talkT * 2.4) * 0.3 : 0.16;
      arms[1].rotation.z += (wantR - arms[1].rotation.z) * Math.min(1, dt * 6);
      arms[1].rotation.x = waving ? 0 : talking ? -0.5 : 0;
      arms[0].rotation.z += ((talking ? -0.35 : -0.16) - arms[0].rotation.z) * Math.min(1, dt * 4);
      const swing = walking ? Math.sin(t * 9) * 0.5 : 0;
      legs[0].rotation.x = swing; legs[1].rotation.x = -swing;
    },
  };
}
function displaceSoft(geo, amt, freq) {
  geo.deleteAttribute("uv"); geo.deleteAttribute("normal"); geo = mergeVertices(geo);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + (Math.sin(x * freq * 7.1) * Math.sin(y * freq * 6.3 + 1) * Math.sin(z * freq * 5.7 + 2)) * amt;
    p.setXYZ(i, x * k, y * k, z * k);
  }
  geo.computeVertexNormals(); return geo;
}

// ---------------------------------------------------------------- llamas y alpacas
export function buildCamelid({ alpaca = false, color = "#e9e1d3", accent = null } = {}) {
  const g = new THREE.Group();
  const fur = M(color, { roughness: 1 }), dark = M("#1b1410", { roughness: 0.4 });
  const legLen = alpaca ? 0.46 : 0.62, bodyR = alpaca ? 0.34 : 0.3, bodyY = legLen + bodyR * 0.75;
  const body = new THREE.Mesh(displaceSoft(new THREE.CapsuleGeometry(bodyR, alpaca ? 0.55 : 0.75, 8, 18), alpaca ? 0.06 : 0.03, 3), fur);
  body.rotation.x = Math.PI / 2; body.position.y = bodyY;
  const legs = [];
  for (const [sx, sz] of [[-0.15, 0.32], [0.15, 0.32], [-0.15, -0.32], [0.15, -0.32]]) {
    const hip = new THREE.Group(); hip.position.set(sx, bodyY - bodyR * 0.4, sz * (alpaca ? 0.85 : 1));
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, legLen * 0.85, 4, 8), fur); leg.position.y = -legLen * 0.5;
    const hoof = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), dark); hoof.position.y = -legLen + 0.05; hoof.scale.y = 0.6;
    hip.add(leg, hoof); g.add(hip); legs.push(hip);
  }
  const neck = new THREE.Group(); neck.position.set(0, bodyY + 0.1, alpaca ? 0.36 : 0.45);
  const neckM = new THREE.Mesh(displaceSoft(new THREE.CapsuleGeometry(alpaca ? 0.12 : 0.1, alpaca ? 0.35 : 0.55, 6, 12), alpaca ? 0.07 : 0.02, 4), fur);
  neckM.position.y = alpaca ? 0.24 : 0.36; neck.add(neckM);
  const head = new THREE.Group(); head.position.y = alpaca ? 0.48 : 0.7; neck.add(head);
  const skull = new THREE.Mesh(new THREE.CapsuleGeometry(alpaca ? 0.11 : 0.1, 0.12, 6, 12), fur); skull.rotation.x = Math.PI / 2; skull.position.z = 0.06;
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), M(accent || color, { roughness: 1 })); snout.position.set(0, -0.03, 0.18); snout.scale.set(1, 0.85, 1.2);
  head.add(skull, snout);
  for (const sx of [-0.06, 0.06]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.03, alpaca ? 0.1 : 0.16, 8), fur); ear.position.set(sx, 0.12, -0.02); ear.rotation.z = sx > 0 ? -0.25 : 0.25;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), dark); eye.position.set(sx * 1.4, 0.03, 0.1);
    head.add(ear, eye);
  }
  if (alpaca) { const top = new THREE.Mesh(displaceSoft(new THREE.IcosahedronGeometry(0.1, 3), 0.25, 8), fur); top.position.set(0, 0.1, 0.03); head.add(top); }
  if (!alpaca && accent) {  // borlas de colores en las orejas, como en las llamas de carga
    for (const sx of [-0.06, 0.06]) { const tas = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M(accent, { roughness: 1 })); tas.position.set(sx * 1.3, 0.2, -0.02); head.add(tas); }
  }
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), fur); tail.position.set(0, bodyY + 0.05, -0.62); tail.scale.set(0.8, 1.2, 0.8);
  g.add(body, neck, tail);
  shadowAll(g);
  return {
    group: g, height: bodyY + (alpaca ? 0.95 : 1.2),
    update(dt, t, { moving = false, grazing = 0 } = {}) {
      const sw = moving ? Math.sin(t * 7) * 0.45 : 0;
      legs[0].rotation.x = sw; legs[3].rotation.x = sw; legs[1].rotation.x = -sw; legs[2].rotation.x = -sw;
      neck.rotation.x = 0.15 + grazing * 1.25 + Math.sin(t * 1.3) * 0.03;
      head.rotation.x = -grazing * 0.4;
    },
  };
}

// ---------------------------------------------------------------- cóndor andino
export function buildCondor() {
  const g = new THREE.Group();
  const black = M("#141414", { roughness: 0.6 }), white = M("#f1efe9", { roughness: 0.9 }), grey = M("#8a6f62");
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.9, 6, 12), black); body.rotation.x = Math.PI / 2;
  const ruff = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.09, 8, 16), white); ruff.position.z = 0.55;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), grey); head.position.set(0, 0.04, 0.78);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 8), M("#d9c9a8")); beak.rotation.x = Math.PI / 2; beak.position.set(0, 0, 0.95);
  const wings = [];
  for (const sx of [-1, 1]) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.35); shape.lineTo(1.6, 0.42); shape.lineTo(2.9, 0.25);
    for (let k = 0; k < 6; k++) { shape.lineTo(3.2 - k * 0.12, 0.05 - k * 0.12); shape.lineTo(3.05 - k * 0.14, -0.05 - k * 0.12); }
    shape.lineTo(1.4, -0.45); shape.lineTo(0, -0.35); shape.lineTo(0, 0.35);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2); if (sx < 0) geo.scale(-1, 1, 1);
    const wing = new THREE.Group(); wing.position.set(0.15 * sx, 0.08, 0.05);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.7, side: THREE.DoubleSide }));
    const band = new THREE.Mesh(geo.clone().scale(0.55, 1, 0.6).translate(0.7 * sx, 0.03, 0), white);
    wing.add(mesh, band); g.add(wing); wings.push(wing);
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 4), black); tail.rotation.x = -Math.PI / 2; tail.position.z = -0.75; tail.scale.y = 0.3;
  g.add(body, ruff, head, beak, tail);
  g.scale.setScalar(1.8);
  shadowAll(g);
  return {
    group: g,
    update(dt, t, flap) {
      const a = flap ? Math.sin(t * 5) * 0.45 : Math.sin(t * 0.7) * 0.05;
      wings[0].rotation.z = -a; wings[1].rotation.z = a;
    },
  };
}

// ---------------------------------------------------------------- vizcacha
export function buildVizcacha() {
  const g = new THREE.Group();
  const fur = M("#a39a8c", { roughness: 1 }), dark = M("#2a2420");
  const body = new THREE.Mesh(displaceSoft(new THREE.SphereGeometry(0.2, 16, 12), 0.05, 6), fur); body.scale.set(0.9, 0.85, 1.15); body.position.y = 0.2;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), fur); head.position.set(0, 0.36, 0.17);
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 16, Math.PI * 1.2), M("#4a3f36")); tail.position.set(0, 0.24, -0.3); tail.rotation.y = Math.PI / 2;
  g.add(body, head, tail);
  for (const sx of [-0.05, 0.05]) {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.14, 4, 6), fur); ear.position.set(sx, 0.5, 0.13); ear.rotation.z = sx > 0 ? -0.2 : 0.2;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), dark); eye.position.set(sx * 1.4, 0.38, 0.26);
    g.add(ear, eye);
  }
  shadowAll(g);
  return { group: g };
}

// ---------------------------------------------------------------- plantas andinas
export function buildPuya() {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 1.6, 12), M("#4b3f2f", { roughness: 1 })); trunk.position.y = 0.8;
  const leaves = [];
  for (let k = 0; k < 90; k++) {
    const l = new THREE.ConeGeometry(0.05, 1.8, 4); l.translate(0, 0.9, 0);
    l.rotateX(0.35 + (k % 9) * 0.13); l.rotateY((k / 90) * Math.PI * 2 * 7.3);
    l.translate(0, 1.55, 0); leaves.push(l);
  }
  const rosette = new THREE.Mesh(mergeGeometries(leaves), M("#7f9a86", { roughness: 0.8 }));
  const spikeGeo = new THREE.CylinderGeometry(0.22, 0.55, 7.5, 18, 30);
  const sp = spikeGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) { const k = 1 + (Math.sin(i * 1.7) * 0.5 + 0.5) * 0.35; sp.setX(i, sp.getX(i) * k); sp.setZ(i, sp.getZ(i) * k); }
  spikeGeo.computeVertexNormals();
  const spike = new THREE.Mesh(spikeGeo, M("#a3a46a", { roughness: 1 })); spike.position.y = 1.6 + 3.75;
  g.add(trunk, rosette, spike);
  return shadowAll(g);
}
export function buildQuenua(seed = 1) {
  // Queñua (Polylepis): tronco grueso y retorcido de corteza rojiza que se pela, copa ancha y baja.
  const g = new THREE.Group();
  const bark = M("#b0552e", { roughness: 1 }), peel = M("#d9875a", { roughness: 1 }), leaf = M("#3b5a34", { roughness: 0.9 }), leaf2 = M("#4d6b3c", { roughness: 0.9 });
  const rnd = (k) => Math.sin(seed * 12.9898 + k * 78.233) * 0.5 + 0.5;
  const limb = (from, to, r0, r1, mat) => {
    const d = new THREE.Vector3().subVectors(to, from), len = d.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 9, 4), mat);
    const p = m.geometry.attributes.position;
    for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setX(k, p.getX(k) + Math.sin(y * 3 + seed) * 0.05); p.setZ(k, p.getZ(k) + Math.cos(y * 2.4 + seed) * 0.05); }
    m.geometry.computeVertexNormals();
    m.position.copy(from).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    g.add(m); return m;
  };
  const base = new THREE.Vector3(0, 0, 0), fork = new THREE.Vector3((rnd(1) - 0.5) * 0.8, 3.2, (rnd(2) - 0.5) * 0.8);
  limb(base, fork, 0.62, 0.42, bark);
  const tips = [];
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + rnd(k + 3) * 1.2, out = 2.2 + rnd(k + 7) * 1.6;
    const tip = new THREE.Vector3(fork.x + Math.cos(a) * out, 5.6 + rnd(k + 11) * 1.8, fork.z + Math.sin(a) * out);
    limb(fork, tip, 0.36, 0.16, k % 2 ? bark : peel); tips.push(tip);
  }
  // pedazos de corteza que se desprenden
  for (let k = 0; k < 6; k++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.03), peel);
    const a = rnd(k + 20) * Math.PI * 2, y = 0.6 + rnd(k + 30) * 2.2, r = 0.56 - y * 0.05;
    s.position.set(Math.cos(a) * r + fork.x * (y / 3.2), y, Math.sin(a) * r + fork.z * (y / 3.2)); s.rotation.set(0.3, -a, 0.2); g.add(s);
  }
  for (const [k, tip] of tips.entries()) {
    for (let c = 0; c < 3; c++) {
      const blob = new THREE.Mesh(displaceSoft(new THREE.IcosahedronGeometry(1.5 + rnd(k * 3 + c) * 0.8, 3), 0.2, 3), c % 2 ? leaf : leaf2);
      blob.position.set(tip.x + (rnd(k * 5 + c) - 0.5) * 2.2, tip.y + 0.3 + c * 0.35, tip.z + (rnd(k * 7 + c) - 0.5) * 2.2); blob.scale.y = 0.62; g.add(blob);
    }
  }
  const crown = new THREE.Mesh(displaceSoft(new THREE.IcosahedronGeometry(2.6, 3), 0.18, 2.5), leaf2);
  crown.position.set(fork.x, 7.4, fork.z); crown.scale.y = 0.55; g.add(crown);
  return shadowAll(g);
}

// ---------------------------------------------------------------- herramientas de medición
export function buildTool(kind) {
  const g = new THREE.Group();
  const metal = M("#c9d2dc", { metalness: 0.6, roughness: 0.3 }), red = M("#e0413c", { emissive: "#e0413c", emissiveIntensity: 0.25 });
  if (kind === "termometro") {
    const tube = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.42, 6, 12), new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.5 }));
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.3, 8), red); liquid.position.y = -0.05;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), red); bulb.position.y = -0.24;
    g.add(tube, liquid, bulb);
  } else if (kind === "pluviometro") {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.4, 20), M("#e8eef3", { roughness: 0.4 }));
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.12, 20, 1, true), metal); funnel.position.y = 0.26;
    const scale = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.3, 0.005), M("#2f5f8a")); scale.position.set(0, 0, 0.1);
    g.add(body, funnel, scale);
  } else if (kind === "sonda") {
    const reel = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 10, 24), M("#f2b632")); reel.position.y = 0.2;
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.35, 6), M("#222")); cable.position.y = 0.0;
    const probe = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.14, 4, 8), metal); probe.position.y = -0.22;
    g.add(reel, cable, probe);
  } else {   // correntómetro: hélice en una vara
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 8), metal);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M("#6d5dfc")); hub.position.y = -0.3;
    const blades = new THREE.Group(); blades.position.y = -0.3;
    for (let k = 0; k < 3; k++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.01, 0.05), M("#6d5dfc")); bl.rotation.y = (k / 3) * Math.PI * 2; bl.position.set(Math.cos((k / 3) * Math.PI * 2) * 0.08, 0, -Math.sin((k / 3) * Math.PI * 2) * 0.08); blades.add(bl); }
    g.add(rod, hub, blades); g.userData.spin = blades;
  }
  g.scale.setScalar(1.6);
  return shadowAll(g);
}

// Corazones que suben al acariciar un animal
export function heartSprite() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const x = c.getContext("2d"); x.fillStyle = "#ff5d7a";
  x.beginPath(); x.moveTo(32, 54); x.bezierCurveTo(4, 34, 10, 8, 32, 22); x.bezierCurveTo(54, 8, 60, 34, 32, 54); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false });
}

// ---------------------------------------------------------------- vecinos del valle (mismo estilo que Inti)
// look: { skin, hair, top, accent, band, bottom, skirt, hat: "sombrero"|"chullo"|"casco"|null, hatColor, braids, shawl, age }
export function buildVillager(look) {
  const L = { skin: "#c58a5c", hair: "#1c120c", top: "#2f5f8a", accent: "#f2b632", bottom: "#3a2c25", skirt: false, hat: null, hatColor: "#3b2a20", band: "#d63a4a", braids: false, shawl: null, age: 0, ...look };
  const root = new THREE.Group();
  const skin = M(L.skin, { roughness: 0.6 }), hairM = M(L.hair, { roughness: 0.5 }), dark = M("#24160e", { roughness: 0.4 });
  const cloth = new THREE.MeshStandardMaterial({ map: weave([L.top], [[60, 10, L.accent], [70, 14, L.band, L.accent], [84, 10, L.accent]], 256, 256, 2), roughness: 0.95 });
  // pollera o pantalón
  if (L.skirt) {
    const pts = [[0.22, 1.08], [0.3, 0.95], [0.44, 0.6], [0.52, 0.32], [0.53, 0.28]].map(([r, y]) => new THREE.Vector2(r, y));
    const skirtTex = weave([L.bottom], [[200, 18, L.accent], [222, 10, L.band]], 256, 256, 3);
    root.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 36), new THREE.MeshStandardMaterial({ map: skirtTex, roughness: 0.95, side: THREE.DoubleSide })));
    for (const sx of [-0.1, 0.1]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.2, 6, 10), skin); leg.position.set(sx, 0.17, 0);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.2), M("#2a1d14")); shoe.position.set(sx, 0.03, 0.04);
      root.add(leg, shoe);
    }
  } else {
    for (const sx of [-0.11, 0.11]) {
      const hip = new THREE.Group(); hip.position.set(sx, 0.62, 0);
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.42, 6, 12), M(L.bottom)); leg.position.y = -0.27;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.06, 0.24), M("#2a1d14")); foot.position.set(0, -0.58, 0.05);
      hip.add(leg, foot); root.add(hip);
    }
  }
  // torso, manta y brazos
  const prof = [[0.01, 0.6], [0.19, 0.6], [0.22, 0.68], [0.215, 0.9], [0.235, 1.16], [0.25, 1.3], [0.2, 1.39], [0.1, 1.44], [0.01, 1.45]].map(([r, y]) => new THREE.Vector2(r, y));
  const torso = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), cloth); torso.scale.set(1, 1, 0.78);   // chompa: hombros anchos, cintura
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.03, 8, 20), new THREE.MeshStandardMaterial({ color: L.accent, roughness: 0.9 })); collar.rotation.x = Math.PI / 2; collar.position.y = 1.43;
  root.add(torso, collar);
  if (L.shawl) {   // lliclla: manta tejida sobre los hombros
    const lt = weave([L.shawl], [[40, 22, L.accent, L.band], [120, 22, L.band, L.accent], [200, 22, L.accent, L.band]], 256, 256, 2);
    const ll = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.33, 0.34, 28, 1, true), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.95, side: THREE.DoubleSide }));
    ll.position.y = 1.24; ll.scale.z = 0.85; root.add(ll);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), M(L.band)); knot.position.set(0, 1.18, 0.27); root.add(knot);
  }
  const arms = [];
  for (const sx of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(0.26 * sx, 1.33, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.36, 6, 10), cloth); arm.position.y = -0.22;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), skin); hand.position.y = -0.47;
    sh.add(arm, hand); sh.rotation.z = 0.12 * sx; root.add(sh); arms.push(sh);
  }
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 12), skin); neck.position.y = 1.42; root.add(neck);
  // cabeza grande y expresiva, como la de Inti
  const head = new THREE.Group(); head.position.y = 1.68;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.27, 40, 28), skin); skull.scale.set(1, 0.96, 0.95);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.284, 36, 20, Math.PI * 0.85, Math.PI * 1.3, 0, Math.PI * (L.skirt ? 0.7 : 0.6)), hairM);
  const bangs = new THREE.Mesh(new THREE.SphereGeometry(0.278, 30, 12, Math.PI * 0.15, Math.PI * 0.7, 0, Math.PI * 0.3), hairM); bangs.rotation.y = Math.PI;
  const eyes = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: "#fbf7f0", roughness: 0.25 }), iris = new THREE.MeshStandardMaterial({ color: "#3b2414", roughness: 0.2 }), shine = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  for (const sx of [-0.095, 0.095]) {
    const e = new THREE.Group(); e.position.set(sx, 0.01, 0.235);
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.046, 20, 14), white); s.scale.set(0.9, 1.05, 0.45);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.031, 18, 12), iris); ir.position.z = 0.016; ir.scale.set(1, 1.1, 0.5);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), shine); hl.position.set(0.011, 0.015, 0.032);
    e.add(s, ir, hl); eyes.add(e);
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.05, 4, 6), hairM);
    brow.rotation.z = Math.PI / 2 + (sx > 0 ? -0.12 : 0.12); brow.position.set(sx, 0.082, 0.236); head.add(brow);
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.038, 20), new THREE.MeshBasicMaterial({ color: "#ff8a8a", transparent: true, opacity: 0.4, depthWrite: false }));
    cheek.position.set(sx * 1.65, -0.07, 0.205); cheek.rotation.y = sx > 0 ? 0.6 : -0.6; head.add(cheek);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), M("#a96d45")); nose.position.set(0, -0.04, 0.262);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.009, 8, 20, Math.PI), dark); smile.rotation.z = Math.PI; smile.position.set(0, -0.1, 0.24);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), M("#5a1f1a")); mouth.position.set(0, -0.11, 0.238); mouth.scale.set(1.1, 0.2, 0.4);
  head.add(skull, hair, bangs, eyes, nose, smile, mouth);
  if (L.age) {   // canas y bigote para los mayores
    const grey = M("#bdb6ac", { roughness: 0.6 }); hair.material = grey; bangs.material = grey;
    const mus = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.08, 4, 8), M("#d8d2c8")); mus.rotation.z = Math.PI / 2; mus.position.set(0, -0.075, 0.25); head.add(mus);
  }
  if (L.braids) for (const sx of [-1, 1]) {
    const br = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.5, 6, 10), hairM); br.position.set(0.17 * sx, -0.3, -0.13); br.rotation.z = 0.08 * sx;
    const tie = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), M(L.band)); tie.position.set(0.19 * sx, -0.58, -0.13);
    head.add(br, tie);
  }
  if (L.hat === "sombrero") {   // sombrero de paño andino: copa alta y ala ancha
    const felt = M(L.hatColor, { roughness: 0.9 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.025, 40), felt); brim.position.y = 0.17;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.3, 32), felt); crown.position.y = 0.33;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.05, 32), M(L.band)); band.position.y = 0.21;
    head.add(brim, crown, band);
  } else if (L.hat === "chullo") {
    const tex = weave([L.hatColor], [[40, 18, L.accent, L.band], [110, 20, "#ffffff", L.band], [190, 16, L.accent]], 256, 256, 2);
    const pts = [[0.262, 0.115], [0.272, 0.16], [0.258, 0.24], [0.205, 0.32], [0.12, 0.385], [0, 0.42]].map(([r, y]) => new THREE.Vector2(r, y));
    const dome = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), new THREE.MeshStandardMaterial({ map: tex, roughness: 1, side: THREE.DoubleSide }));
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), M(L.accent)); pom.position.y = 0.46;
    head.add(dome, pom);
  } else if (L.hat === "casco") {   // casco de seguridad (operador de la central)
    const plastic = M(L.hatColor, { roughness: 0.35 });
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.29, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), plastic); shell.position.y = 0.06;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.02, 8, 36), plastic); rim.rotation.x = Math.PI / 2; rim.position.y = 0.06;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.12), plastic); visor.position.set(0, 0.06, 0.32);
    head.add(shell, rim, visor);
  }
  root.add(head);
  root.traverse((o) => { if (o.isMesh) { o.castShadow = o.material.depthWrite !== false; o.receiveShadow = true; } });
  let blink = 1 + Math.random() * 3, talkT = 0;
  return {
    group: root, headTop: L.hat === "sombrero" ? 2.18 : 2.12, head,
    update(dt, t, { talking = false, waving = false } = {}) {
      const breathe = Math.sin(t * 2) * 0.01;
      torso.scale.set(1 + breathe, 1, 0.78 + breathe);
      head.position.y = 1.68 + breathe * 0.6;
      blink -= dt; eyes.scale.y = blink < 0.12 && blink > 0 ? 0.12 : 1; if (blink < 0) blink = 2.5 + Math.random() * 3;
      talkT += dt;
      mouth.scale.y = talking ? 0.2 + Math.abs(Math.sin(talkT * 13)) * 0.9 : 0.2; smile.visible = !talking;
      head.rotation.x = talking ? Math.sin(talkT * 3) * 0.06 : 0;
      head.rotation.z = Math.sin(t * 0.7) * 0.04;
      const wantR = waving ? 2.5 + Math.sin(t * 9) * 0.35 : talking ? 0.45 + Math.sin(talkT * 2.4) * 0.3 : 0.12;
      arms[1].rotation.z += (wantR - arms[1].rotation.z) * Math.min(1, dt * 6);
      arms[1].rotation.x = waving ? 0 : talking ? -0.5 : 0;
    },
  };
}
