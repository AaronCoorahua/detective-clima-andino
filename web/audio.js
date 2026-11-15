// Música andina y efectos de sonido sintetizados en el navegador (sin archivos de audio).
// Quena (flauta), charango (cuerdas pulsadas con Karplus-Strong) y bombo, con reverberación de valle.

const N = { D3: 146.83, E3: 164.81, G3: 196, A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392, A4: 440, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880, B5: 987.77, E6: 1318.5 };

// Melodía de quena en mi menor pentatónica, compases de 2/4 ([nota, tiempos])
const MELODY_A = [
  [["B4", .5], ["A4", .25], ["G4", .25], ["E4", 1]], [["G4", .5], ["A4", .5], ["B4", 1]],
  [["D5", .5], ["B4", .25], ["A4", .25], ["G4", .5], ["A4", .5]], [["B4", 2]],
  [["E5", .5], ["D5", .25], ["B4", .25], ["A4", .5], ["G4", .5]], [["A4", .5], ["B4", .5], ["A4", .5], ["G4", .5]],
  [["E4", .5], ["G4", .5], ["A4", .5], ["G4", .25], ["E4", .25]], [["E4", 2]],
];
const MELODY_B = [
  [["E5", 1], ["D5", .5], ["E5", .5]], [["G5", .5], ["E5", .5], ["D5", 1]],
  [["B4", .5], ["D5", .5], ["E5", .5], ["D5", .5]], [["B4", 2]],
  [["A4", .5], ["B4", .5], ["D5", .5], ["B4", .5]], [["A4", .5], ["G4", .5], ["E4", 1]],
  [["G4", .5], ["A4", .25], ["G4", .25], ["E4", .5], ["D4", .5]], [["E4", 2]],
];
const CHORDS = { Em: ["E4", "G4", "B4"], G: ["G4", "B4", "D5"], D: ["D4", "Fs4", "A4"], Am: ["A3", "C4", "E4"] };
const BASS = { Em: "E3", G: "G3", D: "D3", Am: "A3" };
const PROG_A = ["Em", "G", "D", "Em", "Em", "Am", "G", "Em"];
const PROG_B = ["Em", "G", "G", "Em", "D", "Am", "Em", "Em"];
const PENTA_HI = ["E5", "G5", "A5", "B5", "D5"];

export function createAudio() {
  let ctx = null, master, musicBus, sfxBus, ambBus, reverb, river, wind, breath;
  let enabled = true, musicTimer = null, birdTimer = null;
  // Volúmenes graduables (se recuerdan entre visitas)
  const VOL = { master: 0.9, music: 0.55, amb: 0.7, sfx: 0.9, birds: true, muted: false };
  try { Object.assign(VOL, JSON.parse(localStorage.getItem("dca-audio2") || "{}")); } catch {}
  enabled = !VOL.muted;
  const cache = new Map();

  const now = () => ctx.currentTime;

  function noiseBuffer(sec, color = "white") {
    const len = Math.floor(ctx.sampleRate * sec), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (color === "pink") { b0 = 0.997 * b0 + w * 0.029591; b1 = 0.985 * b1 + w * 0.032534; b2 = 0.95 * b2 + w * 0.048056; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.6; }
      else if (color === "brown") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else d[i] = w;
    }
    return buf;
  }
  function impulse(sec, decay) {
    const len = Math.floor(ctx.sampleRate * sec), buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return buf;
  }
  function loopNoise(color, type, freq, q, vol) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(4, color); src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(ambBus); src.start();
    return { gain: g, filter: f };
  }

  // Cuerda pulsada (Karplus-Strong): suena a charango o guitarra
  function pluckBuffer(freq, dur, bright) {
    const key = `${freq.toFixed(1)}|${bright}|${dur}`;
    if (cache.has(key)) return cache.get(key);
    const sr = ctx.sampleRate, n = Math.floor(sr * dur), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
    const period = Math.max(2, Math.round(sr / freq)), ring = new Float32Array(period);
    for (let i = 0; i < period; i++) ring[i] = Math.random() * 2 - 1;
    const damp = 0.994 + bright * 0.005;
    let idx = 0;
    for (let i = 0; i < n; i++) {
      const a = ring[idx], b = ring[(idx + 1) % period];
      ring[idx] = (a + b) * 0.5 * damp; d[i] = a; idx = (idx + 1) % period;
    }
    cache.set(key, buf);
    return buf;
  }
  function pluck(freq, t, vol, bus = musicBus, bright = 0.5, dur = 1.6, pan = 0) {
    const s = ctx.createBufferSource(); s.buffer = pluckBuffer(freq, dur, bright);
    const g = ctx.createGain(); g.gain.value = vol;
    const p = ctx.createStereoPanner(); p.pan.value = pan;
    s.connect(g).connect(p).connect(bus); s.start(t);
  }
  // Quena: tono suave con vibrato que crece y un soplo de aire al inicio
  function quena(freq, t, dur, vol) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), env = ctx.createGain(), h2 = ctx.createGain();
    o.type = "sine"; o2.type = "triangle";
    o.frequency.setValueAtTime(freq * 0.982, t); o.frequency.linearRampToValueAtTime(freq, t + 0.07);
    o2.frequency.setValueAtTime(freq * 2 * 0.982, t); o2.frequency.linearRampToValueAtTime(freq * 2, t + 0.07);
    h2.gain.value = 0.12;
    const vib = ctx.createOscillator(), vg = ctx.createGain();
    vib.frequency.value = 5.3; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(freq * 0.007, t + Math.min(dur, 0.6));
    vib.connect(vg); vg.connect(o.frequency);
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(vol, t + 0.08);
    env.gain.setValueAtTime(vol * 0.85, t + Math.max(0.1, dur - 0.06)); env.gain.linearRampToValueAtTime(0, t + dur + 0.18);
    o.connect(env); o2.connect(h2).connect(env); env.connect(musicBus);
    const nb = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), bg = ctx.createGain();
    nb.buffer = breath; bf.type = "bandpass"; bf.frequency.value = freq * 2.2; bf.Q.value = 1.2;
    bg.gain.setValueAtTime(vol * 0.55, t); bg.gain.exponentialRampToValueAtTime(vol * 0.06, t + 0.22); bg.gain.linearRampToValueAtTime(0.0001, t + dur + 0.1);
    nb.connect(bf).connect(bg).connect(musicBus);
    const end = t + dur + 0.25;
    [o, o2, vib, nb].forEach((n) => { n.start(t); n.stop(end); });
  }
  function bombo(t, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.2);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(g).connect(musicBus); o.start(t); o.stop(t + 0.4);
  }

  // Programador de la música: agenda las notas un poco por adelantado
  const BPM = 98, beat = 60 / BPM;
  let nextBar = 0, barIndex = 0;
  function scheduleBar(t, i) {
    const section = Math.floor(i / 8) % 4;          // A, B, A, solo charango
    const bar = i % 8, prog = section === 1 ? PROG_B : PROG_A, chord = prog[bar];
    // charango: rasgueo con acento en el primer tiempo (aire de huayno)
    [[0, 0.11], [0.75, 0.06], [1, 0.08], [1.5, 0.06]].forEach(([b, v]) => {
      CHORDS[chord].forEach((nn, k) => pluck(N[nn], t + b * beat + k * 0.014, v, musicBus, 0.75, 1.2, -0.25 + k * 0.1));
    });
    pluck(N[BASS[chord]], t, 0.2, musicBus, 0.3, 1.8, 0.15);
    pluck(N[BASS[chord]], t + beat, 0.12, musicBus, 0.3, 1.4, 0.15);
    bombo(t, 0.22); bombo(t + beat, 0.09);
    if (section !== 3) {
      let b = 0;
      const mel = (section === 1 ? MELODY_B : MELODY_A)[bar];
      mel.forEach(([nn, len]) => { quena(N[nn], t + b * beat, len * beat * 0.92, 0.085); b += len; });
    }
  }
  function startMusic() {
    nextBar = now() + 0.3;
    musicTimer = setInterval(() => {
      while (nextBar < now() + 0.6) { scheduleBar(nextBar, barIndex++); nextBar += 2 * beat; }
    }, 120);
  }

  function burst(sec, type, f0, f1, q, vol, bus = sfxBus, rate = 1) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuffer(sec, "white"); s.playbackRate.value = rate;
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q; const t = now();
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + sec);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + sec);
    s.connect(f).connect(g).connect(bus); s.start(t);
  }
  function blip(f0, f1, sec, vol, type = "sine") {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = now();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + sec);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + sec);
    o.connect(g).connect(sfxBus); o.start(t); o.stop(t + sec + 0.02);
  }
  const save = () => { try { localStorage.setItem("dca-audio2", JSON.stringify(VOL)); } catch {} };
  // Pájaros de vez en cuando (trinos cortos que suben de tono), repartidos a izquierda y derecha
  function chirp() {
    if (!ctx || !enabled || !VOL.birds) return;
    const t0 = now() + 0.05, base = 2300 + Math.random() * 1900, count = 2 + Math.floor(Math.random() * 3);
    const pan = ctx.createStereoPanner(); pan.pan.value = Math.random() * 1.6 - 0.8; pan.connect(ambBus);
    for (let i = 0; i < count; i++) {
      const o = ctx.createOscillator(), gn = ctx.createGain(), st = t0 + i * 0.13, f = base * (1 + (i % 2) * 0.12);
      o.type = "sine"; o.frequency.setValueAtTime(f, st); o.frequency.exponentialRampToValueAtTime(f * 1.35, st + 0.07);
      gn.gain.setValueAtTime(0, st); gn.gain.linearRampToValueAtTime(0.045, st + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, st + 0.1);
      o.connect(gn).connect(pan); o.start(st); o.stop(st + 0.12);
    }
  }
  function birdLoop() { clearTimeout(birdTimer); if (!ctx || !enabled || !VOL.birds) return; birdTimer = setTimeout(() => { chirp(); birdLoop(); }, 5000 + Math.random() * 9000); }
  const notes = (list, gap, vol, bright = 0.85) => list.forEach((n, i) => pluck(N[n], now() + i * gap, vol, sfxBus, bright, 1.4));

  const api = {
    start() {
      if (ctx) return;
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = enabled ? VOL.master : 0; master.connect(ctx.destination);
      reverb = ctx.createConvolver(); reverb.buffer = impulse(2.8, 2.6);
      const wet = ctx.createGain(); wet.gain.value = 0.32; reverb.connect(wet).connect(master);
      musicBus = ctx.createGain(); musicBus.gain.value = VOL.music; musicBus.connect(master); musicBus.connect(reverb);
      sfxBus = ctx.createGain(); sfxBus.gain.value = VOL.sfx; sfxBus.connect(master);
      const sfxWet = ctx.createGain(); sfxWet.gain.value = 0.25; sfxBus.connect(sfxWet).connect(reverb);
      ambBus = ctx.createGain(); ambBus.gain.value = VOL.amb; ambBus.connect(master);
      breath = noiseBuffer(1.5, "white");
      wind = loopNoise("brown", "lowpass", 480, 0.7, 0.035);
      river = loopNoise("pink", "bandpass", 850, 0.55, 0);
      startMusic(); birdLoop();
    },
    setEnabled(on) { enabled = on; VOL.muted = !on; save(); if (master) master.gain.setTargetAtTime(on ? VOL.master : 0, now(), 0.1); birdLoop(); },
    get enabled() { return enabled; },
    get vol() { return { ...VOL }; },
    setVol(k, v) {
      VOL[k] = v; save();
      if (!ctx) return;
      const n = now();
      if (k === "master") master.gain.setTargetAtTime(enabled ? v : 0, n, 0.05);
      if (k === "music") musicBus.gain.setTargetAtTime(v, n, 0.05);
      if (k === "amb") ambBus.gain.setTargetAtTime(v, n, 0.05);
      if (k === "sfx") sfxBus.gain.setTargetAtTime(v, n, 0.05);
      if (k === "birds") birdLoop();
    },
    context() { api.start(); return ctx; },
    output() { api.start(); return master; },
    river(level) { if (ctx) river.gain.gain.setTargetAtTime(level * 0.32, now(), 0.25); },
    // efectos
    click() { if (ctx) pluck(N.E5, now(), 0.12, sfxBus, 0.8, 0.6); },
    type() { if (ctx) pluck(N[PENTA_HI[Math.floor(Math.random() * PENTA_HI.length)]] * 0.5, now(), 0.06, sfxBus, 0.35, 0.35); },
    open() { if (ctx) notes(["E4", "B4"], 0.07, 0.12); },
    reveal() { if (ctx) notes(["E4", "G4", "B4"], 0.09, 0.13); },
    win() { if (ctx) notes(["E5", "G5", "B5", "E6"], 0.09, 0.14); },
    miss() { if (ctx) notes(["B4", "G4", "E4"], 0.12, 0.1, 0.4); },
    pickup() { if (ctx) notes(["B4", "E5", "G5", "B5"], 0.06, 0.14); },
    discover() { if (ctx) { notes(["D5", "E5", "G5"], 0.11, 0.12); quena(N.B5, now() + 0.3, 0.5, 0.06); } },
    measure() { if (ctx) { blip(500, 1400, 0.9, 0.035, "triangle"); } },
    step(surface, run) {
      if (!ctx) return;
      if (surface === "water") { burst(0.18, "bandpass", 2400, 900, 1.4, run ? 0.2 : 0.14); blip(260, 520, 0.08, 0.04); }
      else if (surface === "wood") burst(0.06, "bandpass", 500, 300, 2, run ? 0.2 : 0.14);
      else burst(0.08, "bandpass", 900 + Math.random() * 300, 350, 0.9, run ? 0.13 : 0.08, sfxBus, 0.8 + Math.random() * 0.4);
    },
    splash() { if (ctx) { burst(0.55, "bandpass", 2800, 500, 0.9, 0.38); [0, 0.08, 0.17].forEach((d) => setTimeout(() => blip(300 + Math.random() * 200, 700, 0.1, 0.05), d * 1000)); } },
    door() { if (ctx) { blip(140, 95, 0.55, 0.035, "sawtooth"); burst(0.12, "lowpass", 400, 120, 0.8, 0.12); } },
    hum() { if (ctx) { blip(290, 250, 0.7, 0.05, "sine"); } },
    hop() { if (ctx) blip(700, 1200, 0.07, 0.03, "triangle"); },
    equip() { if (ctx) { burst(0.09, "bandpass", 1800, 700, 1.2, 0.1); pluck(N.B4, now() + 0.03, 0.09, sfxBus, 0.7, 0.5); } },
    zoom() { if (ctx) blip(900, 1100, 0.04, 0.02, "triangle"); },
  };
  return api;
}
