'use strict';
// Taller 3D: el lienzo, los materiales y las piezas simples con las que se arma todo, y los retratos de las mascotas.
// makeTaller3D(canvas) devuelve { kit, petIcon, size }. No hay modelos externos.
function makeTaller3D(gl) {
  const T = THREE, PI = Math.PI;
  const R = new T.WebGLRenderer({ canvas: gl, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setPixelRatio(1);
  const C = h => new T.Color(h).convertSRGBToLinear();
  const tint = (h, k) => { const c = new T.Color(h); return '#' + (k < 0 ? c.multiplyScalar(1 + k) : c.lerp(new T.Color('#fff'), k)).getHexString(); };
  const INK = '#2a1a20', WOOD = '#a8713c', IRON = '#c3d3da', GOLD = '#e5b32c', ROPE = '#d8b06a', BONE = '#f1e7cc', FUR = '#7a5233';

  // ---------- Texturas dibujadas ----------
  function paint(n, fn, srgb = true) { const c = document.createElement('canvas'); c.width = c.height = n; fn(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.encoding = T.sRGBEncoding; return t; }
  const bump = paint(256, (c, n) => { // huellas de dedos en el barro
    c.fillStyle = '#808080'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 26; i++) { const x = Math.random() * n, y = Math.random() * n; for (let r = 4; r < 26; r += 4) { c.strokeStyle = r % 8 ? '#8d8d8d' : '#727272'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, r, r * .7, i, 0, 5); c.stroke(); } }
  }, false);
  const glowTex = paint(64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#fff6'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });

  // ---------- Piezas (geometrías y materiales se reutilizan) ----------
  const geos = {}, mats = {};
  const geo = (k, fn) => geos[k] || (geos[k] = fn());
  const mat = (col, o = {}) => { const k = col + JSON.stringify(o); return mats[k] || (mats[k] = new T.MeshStandardMaterial({ color: C(col), roughness: o.r ?? .8, metalness: o.m || 0, emissive: o.e ? C(o.e) : C('#000'), emissiveIntensity: o.ei || 1, opacity: o.e ? 1 + Math.min(1, (o.ei || 1) * .55) : 1, bumpMap: o.m ? null : bump, bumpScale: .035, side: T.DoubleSide })); };
  const metal = c => mat(c, { m: .12, r: .32 }), M = c => typeof c === 'string' ? (c === IRON || c === GOLD ? metal(c) : mat(c)) : c;
  const mesh = (g, c, x = 0, y = 0, z = 0) => { const m = new T.Mesh(g, M(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
  const sp = (r, c, x, y, z, sx = 1, sy = sx, sz = sx) => { const m = mesh(geo('s', () => new T.SphereGeometry(1, 20, 14)), c, x, y, z); m.scale.set(r * sx, r * sy, r * sz); return m; };
  const cy = (a, b, h, c, x, y, z, n = 20, open = false) => mesh(geo('c' + [a, b, h, n, open], () => new T.CylinderGeometry(a, b, h, n, 1, open)), c, x, y, z);
  const co = (r, h, c, x, y, z, n = 14) => cy(0, r, h, c, x, y, z, n);
  const bx = (w, h, d, c, x, y, z) => mesh(geo('b' + [w, h, d], () => new T.BoxGeometry(w, h, d)), c, x, y, z);
  const to = (r, t, c, x, y, z, arc = PI * 2) => mesh(geo('t' + [r, t, arc], () => new T.TorusGeometry(r, t, 8, 22, arc)), c, x, y, z);
  const la = (pts, c, y = 0) => mesh(geo('l' + pts, () => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 28)), c, 0, y, 0);
  const G = (...a) => { const g = new T.Group(); a.flat().forEach(o => o && g.add(o)); return g; };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; }, rot = (o, x, y, z) => { o.rotation.set(x, y, z); return o; };
  const UP = new T.Vector3(0, 1, 0);
  function rod(a, b, r, c) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), l = d.length(), m = cy(1, 1, 1, c, 0, 0, 0, 12); m.scale.set(r, l, r); m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return G(m, sp(r, c, ...a), sp(r, c, ...b)); }
  const tube = (pts, r, c) => mesh(geo('u' + pts + r, () => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 30, r, 8)), c);
  const flat = o => { o.scale.z *= .82; return o; };
  // ---------- Mascotas ----------
  const eyeP = (x, y, z, r = 2.6) => [-1, 1].map(s => sp(r, mat(INK, { r: .15 }), s * x, y, z)), feet = (c, x, zs, h, r = 4) => zs.flatMap(z => [-1, 1].map(s => rod([s * x, h, z], [s * x, 3, z], r, c)));
  const P3 = {
    carpincho: () => { const c = '#a87345', d = '#7a4f2c'; return [sp(18, c, 0, 26, -4, 1, .95, 1.55), sp(13, c, 0, 42, 24, .95, .95, 1), bx(19, 17, 20, c, 0, 40, 36), sp(10, d, 0, 41, 45, .95, .85, .4), ...eyeP(9.5, 47, 32), ...[-1, 1].map(s => sp(4, d, s * 9, 54, 20)), ...feet(d, 10, [-20, 12], 14, 4.6), rot(to(13, 3.4, '#d81b60', 0, 36, 16), .5, 0, 0)]; },
    gallo: () => { const o = '#e5a52c', w = '#f3ead8'; return [sp(15, w, 0, 27, 0, .85, .95, 1.15), rod([0, 34, 8], [0, 50, 13], 7, w), sp(8.5, w, 0, 54, 14), rot(co(3.6, 10, o, 0, 53, 26), PI / 2, 0, 0), ...[0, 1, 2].map(i => sp(4, '#d81b60', 0, 63 + (i === 1 ? 2 : 0), 19 - i * 5, .5, 1.2, 1)), sp(3.4, '#d81b60', 0, 45, 21, .6, 1.3, .7), ...eyeP(7, 56, 18, 2), ...[-1, 1].flatMap(s => [sp(10, '#d99a5b', s * 12, 28, -1, .35, .8, 1.2), rod([s * 5, 16, 0], [s * 5, 2, 1], 1.8, o), rod([s * 5, 2, 1], [s * 5, 2, 9], 1.8, o)]), ...[0, 1, 2, 3].map(i => rot(sp(5, i % 2 ? '#2b6f8a' : '#3a8fae', (i - 1.5) * 4, 44, -20, .6, 3.4, 1), -.5 - i * .12, 0, 0))]; },
    armadillo: () => { const c = '#c9a0a4', s = '#7f6f8f'; return [sp(21, s, 0, 19, -3, .95, .95, 1.4), ...[-20, -11, -2, 7, 16].map(z => to(Math.sqrt(1 - ((z) / 30) ** 2) * 20.5, 1.8, tint(s, .3), 0, 19, z - 3)), sp(9, c, 0, 17, 29, .9, .9, 1.2), rot(co(5.5, 16, c, 0, 14, 43), PI / 2, 0, 0), ...eyeP(6.6, 20, 35, 2), ...[-1, 1].map(q => sp(4, c, q * 5, 29, 26, .6, 1.7, .5)), rot(co(5, 24, c, 0, 11, -38), -PI / 2, 0, 0), ...feet(c, 11, [-16, 14], 9, 4)]; },
    mamut: () => { const c = '#7d4f33', d = '#5d3a26', w = '#fff6dc'; return [sp(20, c, 0, 30, -6, 1, 1, 1.35), sp(15, c, 0, 44, 20, 1, 1.05, .95), sp(9, d, 0, 60, 18, 1.1, .7, 1), ...eyeP(8, 48, 33, 2.4), rod([0, 42, 32], [0, 24, 42], 5.4, c), rod([0, 24, 42], [0, 10, 40], 4.2, c), rod([0, 10, 40], [0, 6, 48], 3.4, c), ...[-1, 1].flatMap(s => [rod([s * 8, 34, 32], [s * 11, 24, 44], 2.6, w), rod([s * 11, 24, 44], [s * 8, 30, 54], 2, w), sp(8, d, s * 16, 46, 14, .3, 1.1, .9)]), ...[...Array(10)].map((_, i) => { const a = i / 10 * PI * 2; return rot(co(4, 13, d, Math.cos(a) * 17, 17, -6 + Math.sin(a) * 23, 5), PI, 0, 0); }), ...feet(d, 11, [-22, 8], 18, 6)]; },
    diente: () => { const c = '#e0973f', d = '#b06a24', w = '#f6e2bb'; return [sp(14, c, 0, 25, -6, .95, .92, 1.6), sp(14, c, 0, 40, 20, 1.08, .92, .95), sp(8, w, 0, 35, 31, 1.15, .75, .8), sp(2.6, INK, 0, 39, 37.5), ...eyeP(7, 44, 31, 2.4), ...[-1, 1].flatMap(s => [rot(co(2.3, 15, '#fff', s * 4.5, 24, 35, 7), PI, 0, 0), sp(5, c, s * 10, 54, 17, 1, 1, .5), sp(3, w, s * 10, 54, 19.4, 1, 1, .4)]), ...[-20, -10, 0].map(z => flat(to(12.6 - Math.abs(z + 8) * .06, 1.7, d, 0, 25.5, z))), rod([0, 30, -26], [0, 42, -40], 3.6, c), sp(4.6, d, 0, 44, -42), ...feet(d, 8, [-20, 10], 17, 4.4)]; },
    ptero: () => { const c = '#5b8f9c', l = '#76abb8', o = '#d8633a'; return [sp(12, c, 0, 30, -2, .9, 1, 1.3), sp(8, '#d9e6dc', 0, 27, 6, .9, 1, .9), rod([0, 36, 8], [0, 48, 16], 5, c), sp(8, l, 0, 52, 18, .9, .9, 1.1), rot(co(4.4, 26, '#e0b060', 0, 50, 36), PI / 2, 0, 0), rot(co(4, 20, o, 0, 59, 6), -1.15, 0, 0), ...eyeP(6, 55, 23, 2.1), ...[-1, 1].flatMap(s => [rod([s * 9, 36, 0], [s * 34, 50, -6], 2.6, c), rot(at(sp(1, l, 0, 0, 0, 17, 1.4, 13), s * 22, 40, -8), 0, 0, s * .45), rod([s * 5, 20, 0], [s * 5, 3, 2], 2, '#e0b060'), rod([s * 5, 3, 2], [s * 5, 2, 10], 2, '#e0b060')])]; },
    zorro: () => { const c = '#8b96a3', w = '#f1ece0', d = '#4d5560'; return [sp(13, c, 0, 26, -4, .9, .9, 1.7), sp(9, w, 0, 24, 12, .9, 1, .9), sp(13, c, 0, 42, 20, 1.05, .9, .95), rot(co(7, 17, w, 0, 39, 35), PI / 2, 0, 0), sp(2.6, INK, 0, 39, 44), ...eyeP(6.5, 45, 30, 2.2), ...[-1, 1].flatMap(s => [co(5.5, 17, c, s * 8, 57, 17, 8), co(3, 10, w, s * 8, 55, 19.6, 8)]), ...feet(d, 7, [-18, 11], 18, 3.4), rod([0, 30, -24], [0, 40, -38], 7, c), sp(10, c, 0, 44, -42, .9, 1.4, .9), sp(6.5, w, 0, 58, -44)]; },
    yacare: () => { const c = '#6f9e58', d = '#456b38'; return [sp(16, c, 0, 15, -6, 1.1, .7, 1.8), sp(12, '#d9dba4', 0, 11, -4, 1.1, .6, 2), sp(11, c, 0, 19, 24, 1, .75, 1), bx(16, 5, 30, c, 0, 18, 42), bx(14, 4, 28, d, 0, 11, 41), ...[0, 1, 2, 3, 4].flatMap(i => [-1, 1].map(s => rot(co(1.5, 5, '#fff', s * 7, 14, 32 + i * 5.4, 5), PI, 0, 0))), ...[-1, 1].flatMap(s => [sp(4.6, c, s * 6, 27, 25), sp(3.2, '#ffe27a', s * 7, 28, 28), sp(1.6, INK, s * 7.4, 28, 30.6), sp(1.6, INK, s * 3, 21, 56)]), ...[-28, -19, -10, -1, 8].map(z => co(3.6, 9, d, 0, 28 - Math.abs(z + 7) * .2, z, 5)), rot(co(10, 42, c, 0, 11, -50), -PI / 2, 0, 0), ...feet(d, 16, [-20, 9], 9, 4.6)]; },
  };
  const buildPet = k => G(P3[k]());

  // ---------- Retratos: se dibujan en una esquina del mismo lienzo y se copian ----------
  const mini = new T.Scene(), mcam = new T.PerspectiveCamera(28, 1, .1, 100), hold = new T.Group(); { const k = new T.DirectionalLight(0xffffff, .85); k.position.set(-3, 5, 6); mini.add(new T.HemisphereLight(0xffffff, C('#d9b79a'), .72), k, hold); }
  function shot(cv, g, yaw) { g.rotation.set(.12, yaw, 0); const b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()), w = G(g), n = Math.min(256, gl.width, gl.height); g.position.sub(c); w.scale.setScalar(1.85 / Math.max(z.x, z.y)); hold.add(w); mcam.position.set(0, 0, 4.9); mcam.lookAt(0, 0, 0);
    R.setScissorTest(true); R.setScissor(0, 0, n, n); R.setViewport(0, 0, n, n); R.setClearColor(0, 0); R.clear(); R.render(mini, mcam); R.setScissorTest(false); cv.width = cv.height = 192; const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(gl, 0, gl.height - n, n, n, 0, 0, 192, 192); hold.remove(w); }
  const memo = {};
  function petIcon(cv, k) { let c = memo[k]; if (!c) { c = document.createElement('canvas'); shot(c, buildPet(k), .85); if (gl.width >= 192) memo[k] = c; } cv.width = cv.height = 192; cv.getContext('2d').drawImage(c, 0, 0); }
  let aspect = 2; const size = (w, h) => { R.setSize(w, h, false); aspect = w / h; };
  // Roca tallada: una bola cortada por planos, con aristas marcadas. La usan el mundo y las mazmorras
  const penasco = () => geo('penasco', () => { const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new T.Vector3(), L = [[.9, .3, .3, .78], [-.7, .5, .5, .8], [.1, 1, .1, .74], [.2, .35, -.95, .8], [-.5, .2, -.8, .82], [-.95, -.1, .1, .84], [.35, .5, .85, .77], [.75, -.3, -.6, .85], [-.3, -.2, .95, .86], [.6, .75, -.35, .84], [-.55, .85, -.15, .8]].map(([x, y, z, h]) => [new T.Vector3(x, y, z).normalize(), h]); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [n, h] of L) { const d = v.dot(n) - h; if (d > 0) v.addScaledVector(n, -d * .92); } p.setXYZ(i, v.x * 1.12, v.y * 1.12, v.z * 1.12); } g.computeVertexNormals(); return g; });
  // zum: distancia de la cámara elegida (1 es la normal). De ahí sale cuánto mundo se arma y se dibuja
  const kit = { T, R, gl, C, mat, mesh, geo, sp, cy, co, bx, to, la, rod, tube, rot, at, G, tint, paint, bump, glowTex, penasco, buildPet, aspect: () => aspect, zum: 1 };
  kit.luz = makeLuz3D(kit);
  return { kit, petIcon, size };
}
