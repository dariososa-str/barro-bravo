// Música original de Barro Bravo. Cada pieza se compone aquí, se calcula entera una sola vez y se repite
// en un bucle sin costura: como no depende de los cuadros del juego, no se corta aunque el equipo esté ocupado.
// makeMusic() -> { start(ac, salida), boss(sí/no), ready }
function makeMusic() {
  const RATE = 32000, hz = m => 440 * 2 ** ((m - 69) / 12);
  // [nota MIDI, duración en corcheas]; 0 = silencio
  const A1 = [[69, 3], [72, 1], [74, 2], [72, 2], [76, 3], [74, 1], [72, 2], [69, 2], [74, 3], [72, 1], [69, 2], [67, 2], [69, 6], [0, 2]];
  const A2 = [[69, 3], [72, 1], [74, 2], [76, 2], [79, 3], [76, 1], [74, 2], [72, 2], [74, 2], [76, 2], [72, 2], [67, 2], [69, 6], [0, 2]];
  const B1 = [[76, 2], [79, 2], [81, 4], [79, 2], [76, 2], [74, 4], [72, 2], [74, 2], [76, 3], [72, 1], [74, 6], [0, 2]];
  const B2 = [[76, 2], [79, 2], [81, 4], [79, 2], [76, 2], [74, 2], [72, 2], [69, 2], [72, 2], [74, 2], [67, 2], [69, 6], [0, 2]];
  const J1 = [[57, 1], [57, 1], [60, 2], [57, 1], [57, 1], [63, 1], [62, 1], [57, 1], [57, 1], [60, 2], [64, 2], [62, 1], [60, 1], [65, 3], [64, 1], [62, 2], [60, 2], [59, 2], [60, 2], [57, 4]];
  const J2 = [[69, 2], [68, 2], [69, 2], [72, 2], [71, 3], [69, 1], [68, 2], [64, 2], [65, 2], [69, 2], [68, 2], [65, 2], [64, 6], [0, 2]];
  const SONGS = {
    camino: { bpm: 96, mel: [A1, A2, B1, B2], bass: [45, 48, 43, 45, 45, 48, 43, 45, 45, 43, 48, 43, 45, 43, 43, 45], low: [0, 3, 6], high: [2, 5], boss: false },
    jefe: { bpm: 144, mel: [J1, J1, J2, J1], bass: [45, 45, 41, 40, 45, 45, 41, 40, 45, 40, 41, 40, 45, 45, 41, 40], low: [0, 2, 3, 5, 6], high: [4, 7], boss: true } };
  // Se calcula muestra por muestra. Las colas que pasan del final se suman al principio: así el bucle no tiene costura.
  async function render(s) {
    const e = Math.round(30 / s.bpm * RATE), steps = s.bass.length * 8, len = e * steps, out = new Float32Array(len), TAU = Math.PI * 2; // e = muestras por corchea
    let busy = performance.now(), seed = 7; const rest = async () => { if (performance.now() - busy > 7) { await new Promise(r => setTimeout(r)); busy = performance.now(); } };
    // parciales: [múltiplo, volumen]
    const TRI = [[1, 1], [3, -.11], [5, .04]], HORN = [1, 2, 3, 4, 5, 6].map(k => [k, .75 / k / (1 + (k / 4) ** 2)]), LOW = [[1, 1], [2, .25], [3, .1]], PURE = [[1, 1]];
    const tone = (t, m, d, parts, v, o = {}) => { const w = TAU * hz(m) / RATE, at = (o.at || .008) * RATE, rel = .09 * RATE, n = Math.round(d + (o.pluck ? 0 : rel)), k = 5 / n; let ph = 0;
      for (let i = 0; i < n; i++) { ph += w * (o.vib ? 1 + .006 * Math.min(1, i / 9000) * Math.sin(TAU * 5.2 * i / RATE) : 1); let g = Math.min(1, i / at) * v; if (o.pluck) g *= Math.exp(-i * k) * Math.min(1, (n - i) / 200); else if (i > d) g *= 1 - (i - d) / rel; else g *= 1 - .25 * i / d;
        let x = 0; for (const p of parts) x += Math.sin(ph * p[0]) * p[1]; out[(t + i) % len] += x * g; } };
    const drum = (t, f, v, d) => { const n = d * RATE; let ph = 0; for (let i = 0; i < n; i++) { ph += TAU * f * (1 + 1.2 * Math.exp(-i / 700)) / RATE; out[(t + i) % len] += Math.sin(ph) * v * Math.exp(-5 * i / n) * Math.min(1, i / 40) * Math.min(1, (n - i) / 200); } };
    const shake = (t, v) => { const n = .07 * RATE; let a = 0; for (let i = 0; i < n; i++) { seed = seed * 16807 % 2147483647; const x = seed / 1073741823 - 1; out[(t + i) % len] += (x - a) * .5 * v * Math.exp(-5 * i / n); a = x; } };
    let p = 0; for (const [m, n] of s.mel.flat()) { const t = p * e; if (m) { if (s.boss) { tone(t, m, n * e * .85, HORN, .15, { at: .02 }); tone(t, m - 12, n * e * .85, HORN, .08, { at: .02 }); } else { tone(t, m, n * e * .92, TRI, .24, { vib: true, at: .04 }); tone(t, m + 12, n * e * .8, PURE, .035, { at: .05 }); } } p += n; await rest(); }
    for (const [i, b] of s.bass.entries()) { const t = i * 8 * e; for (const q of s.boss ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 3, 6]) tone(t + q * e, b, e * (s.boss ? .9 : 2), LOW, .26, { pluck: true });
      if (!s.boss) for (const [q, k] of [12, 19, 24, 19, 12, 19, 24, 31].entries()) tone(t + q * e, b + k, e * 2, PURE, .085, { pluck: true }); await rest(); }
    for (let i = 0; i < steps; i++) { const q = i % 8, t = i * e, fill = i % 32 > 28; if (s.low.includes(q)) drum(t, s.boss ? 48 : 58, q ? .3 : .5, .3); if (s.high.includes(q) || fill) drum(t, fill ? 100 + (i % 32) * 2 : 135, .16, .15); shake(t, q % 4 === 2 ? .09 : .04); if (i % 8 === 0) await rest(); }
    for (let i = 0; i < len; i++) out[i] = Math.tanh(out[i] * 1.1) * .85;
    return out;
  }
  let nodes = null, wantBoss = false; const first = render(SONGS.camino), second = first.then(() => render(SONGS.jefe)), ready = Promise.all([first, second]);
  const api = { ready, async start(ac, dest) { if (nodes) return; nodes = {}; const a = await first; const play = (d, v) => { const buf = ac.createBuffer(1, d.length, RATE); buf.copyToChannel(d, 0); const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf; s.loop = true; g.gain.value = v; s.connect(g).connect(dest); s.start(); return { s, g, buf }; };
      nodes = { ac, dest, play, b: null, camino: play(a, 1), jefe: null }; second.then(b => { nodes.b = b; if (wantBoss) { wantBoss = false; api.boss(true); } }); },
    boss(on) { if (on === wantBoss) return; wantBoss = on; const n = nodes; if (!n || !n.b) return; const t = n.ac.currentTime; n.camino.g.gain.setTargetAtTime(on ? 0 : 1, t, on ? .15 : .5);
      if (on) { if (n.jefe) n.jefe.s.stop(); n.jefe = n.play(n.b, 0); n.jefe.g.gain.setTargetAtTime(1, t, .1); } else if (n.jefe) { n.jefe.g.gain.setTargetAtTime(0, t, .35); n.jefe.s.stop(t + 2.5); n.jefe = null; } } };
  return api;
}
