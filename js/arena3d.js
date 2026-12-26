// Barro Bravo en 3D. Todo se modela aquí con formas simples; no hay archivos externos de modelos.
// Medidas de los modelos: "píxeles" del juego 2D (un luchador mide unos 140), con el frente hacia +z.
// El juego llama a make3D(canvas) y recibe { render, project, icon, petIcon, portrait, size, ... }.
function make3D(gl) {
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
  const crack = [0, 1, 2, 3].map(l => paint(256, (c, n) => { // golpes: tierra, raspones y moretones
    c.fillStyle = '#fff'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 90; i++) { c.fillStyle = i % 2 ? '#00000008' : '#8a3b1c0c'; c.beginPath(); c.arc(Math.random() * n, Math.random() * n, 2 + Math.random() * 5, 0, 7); c.fill(); }
    for (let i = 0; i < l * 7; i++) { const x = Math.random() * n, y = Math.random() * n, s = 8 + Math.random() * 14; if (i % 2) { const g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, '#6a3f5e88'); g.addColorStop(1, '#6a3f5e00'); c.fillStyle = g; c.fillRect(x - s, y - s, s * 2, s * 2); } else { c.strokeStyle = '#8c3a2c'; c.lineWidth = 1.6; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(x + j * 5, y); c.lineTo(x + j * 5 + 7, y + s); c.stroke(); } } }
  }));
  const glowTex = paint(64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#fff6'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });

  // ---------- Piezas (geometrías y materiales se reutilizan) ----------
  const geos = {}, mats = {};
  const geo = (k, fn) => geos[k] || (geos[k] = fn());
  const mat = (col, o = {}) => { const k = col + JSON.stringify(o); return mats[k] || (mats[k] = new T.MeshStandardMaterial({ color: C(col), roughness: o.r ?? .8, metalness: o.m || 0, emissive: o.e ? C(o.e) : C('#000'), emissiveIntensity: o.ei || 1, bumpMap: o.m ? null : bump, bumpScale: .035, side: T.DoubleSide })); };
  const metal = c => mat(c, { m: .12, r: .32 }), M = c => typeof c === 'string' ? (c === IRON || c === GOLD ? metal(c) : mat(c)) : c;
  const mesh = (g, c, x = 0, y = 0, z = 0) => { const m = new T.Mesh(g, M(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
  const sp = (r, c, x, y, z, sx = 1, sy = sx, sz = sx) => { const m = mesh(geo('s', () => new T.SphereGeometry(1, 20, 14)), c, x, y, z); m.scale.set(r * sx, r * sy, r * sz); return m; };
  const cy = (a, b, h, c, x, y, z, n = 20, open = false) => mesh(geo('c' + [a, b, h, n, open], () => new T.CylinderGeometry(a, b, h, n, 1, open)), c, x, y, z);
  const co = (r, h, c, x, y, z, n = 14) => cy(0, r, h, c, x, y, z, n);
  const bx = (w, h, d, c, x, y, z) => mesh(geo('b' + [w, h, d], () => new T.BoxGeometry(w, h, d)), c, x, y, z);
  const to = (r, t, c, x, y, z, arc = PI * 2) => mesh(geo('t' + [r, t, arc], () => new T.TorusGeometry(r, t, 8, 22, arc)), c, x, y, z);
  const la = (pts, c, y = 0) => mesh(geo('l' + pts, () => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 28)), c, 0, y, 0);
  const ex = (pts, d, c, z = 0) => mesh(geo('e' + pts + d, () => { const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))), g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .8, bevelThickness: .8, bevelSegments: 2 }); g.translate(0, 0, -d / 2); return g; }), c, 0, 0, z);
  const G = (...a) => { const g = new T.Group(); a.flat().forEach(o => o && g.add(o)); return g; };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; }, rot = (o, x, y, z) => { o.rotation.set(x, y, z); return o; };
  const UP = new T.Vector3(0, 1, 0);
  function rod(a, b, r, c) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), l = d.length(), m = cy(1, 1, 1, c, 0, 0, 0, 12); m.scale.set(r, l, r); m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return G(m, sp(r, c, ...a), sp(r, c, ...b)); }
  const tube = (pts, r, c) => mesh(geo('u' + pts + r, () => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 30, r, 8)), c);

  // ---------- Armas: la mano en 0,0 y la punta hacia +y ----------
  const W3 = {
    cucharon: k => [rod([0, -12, 0], [0, 54, 0], 2.8, k), sp(17, IRON, 0, 66, 0, 1, 1, .6), sp(13, '#5d6f78', 0, 67, 6, 1, 1, .5)],
    rodillo: k => [rod([0, -14, 0], [0, 80, 0], 3.4, k), cy(11, 11, 48, WOOD, 0, 44, 0), cy(11.6, 11.6, 3, tint(WOOD, -.35), 0, 28, 0), cy(11.6, 11.6, 3, tint(WOOD, -.35), 0, 60, 0), sp(5, k, 0, 80, 0), sp(5, k, 0, -14, 0)],
    tenedor: k => [rod([0, -16, 0], [0, 50, 0], 3, k), rod([-13, 54, 0], [13, 54, 0], 3, IRON), ...[-13, 0, 13].flatMap(x => [rod([x, 54, 0], [x, 80, 0], 2.4, IRON), co(3.4, 12, IRON, x, 86, 0)])],
    remo: k => [rod([0, -20, 0], [0, 50, 0], 3.2, WOOD), sp(14, k, 0, 68, 0, 1, 1.9, .28), bx(24, 7, 9, '#fff', 0, 70, 0)],
    cactus: k => [rod([0, -14, 0], [0, 20, 0], 3.6, WOOD), sp(13, '#4f9a4a', 0, 48, 0, 1, 2.4, 1), rod([0, 42, 0], [21, 46, 0], 5, '#4f9a4a'), rod([21, 46, 0], [22, 62, 0], 5, '#4f9a4a'), ...[...Array(18)].map((_, i) => { const a = i * 2.4, m = co(1.1, 7, '#f7f0cf', Math.cos(a) * 13, 26 + i * 2.5, Math.sin(a) * 13, 6); return rot(m, Math.sin(a) * 1.5, 0, -Math.cos(a) * 1.5); }), sp(5, k, 0, 82, 0)],
    pez: k => [sp(13, '#7cc4dd', 0, 42, 0, 1, 2.6, .7), sp(10, '#d8f3fb', -5, 40, 0, .9, 2.5, .72), ex([[0, 14], [-15, -8], [0, -3], [15, -8]], 3, k), ex([[8, 52], [21, 40], [9, 30]], 2, k), sp(3.6, '#fff', 4, 62, 7), sp(2, INK, 4.5, 62.5, 10), sp(3.6, '#fff', 4, 62, -7), sp(2, INK, 4.5, 62.5, -10)],
    farol: k => [rod([0, -14, 0], [0, 60, 0], 3, WOOD), rod([0, 60, 0], [20, 58, 0], 2, INK), cy(9, 12, 24, mat('#ffe27a', { e: '#ffb52e', ei: .9 }), 20, 36, 0, 6), cy(4, 13, 7, k, 20, 51, 0, 6), cy(13, 13, 4, k, 20, 23, 0, 6)],
    paraguas: k => [rod([0, -16, 0], [0, 84, 0], 2.2, WOOD), cy(1, 32, 24, k, 0, 66, 0, 8, true), cy(1.4, 32.4, 23, tint(k, -.3), 0, 65, 0, 8, true), co(2.5, 12, IRON, 0, 86, 0), rot(to(6, 2.2, WOOD, 6, -16, 0, PI), 0, 0, PI)],
    llave: k => [bx(9, 66, 7, metal(k), 0, 18, 0), ex([[-7, 46], [-19, 60], [-17, 82], [-7, 72], [-5, 64], [6, 64], [9, 72], [18, 80], [19, 60], [7, 46]], 8, metal(k)), cy(9, 9, 8, metal(k), 0, -16, 0)],
    campana: k => [rod([0, -16, 0], [0, 52, 0], 3.4, k), la([[25, 0], [20, 6], [17, 24], [12, 34], [0, 38]], GOLD, 44), sp(6, INK, 0, 45, 0)],
    hoz: k => [rod([0, -16, 0], [0, 44, 0], 3.4, k), ex([[-4, 42], [-7, 60], [2, 80], [20, 90], [42, 84], [24, 80], [12, 70], [7, 56], [5, 42]], 2.4, IRON)],
    ancla: k => [rod([0, -12, 0], [0, 78, 0], 4.5, '#6d7f88'), rot(to(25, 4.5, '#6d7f88', 0, 54, 0, PI), 0, 0, 0), rot(co(8, 15, '#6d7f88', -26, 48, 0), 0, 0, PI), rot(co(8, 15, '#6d7f88', 26, 48, 0), 0, 0, PI), rod([-13, 10, 0], [13, 10, 0], 3, k), to(7, 2.4, '#6d7f88', 0, -18, 0)],
    lanza: k => [rod([0, -34, 0], [0, 74, 0], 2.8, '#c9a24a'), ...[-18, 12, 42].map(y => cy(3.6, 3.6, 2.4, tint('#c9a24a', -.35), 0, y, 0)), ex([[-7, 74], [-7, 88], [0, 108], [7, 88], [7, 74], [0, 68]], 3, IRON), cy(5, 5, 9, k, 0, 68, 0), ...[-5, 5].map(x => rod([x, 66, 0], [x * 1.6, 52, 0], 1.5, k))],
    facon: k => [ex([[-5, 6], [-6, 38], [0, 60], [6, 38], [5, 6]], 2, IRON), bx(24, 5, 8, GOLD, 0, 5, 0), rod([0, 2, 0], [0, -14, 0], 3.8, k), sp(4.6, GOLD, 0, -17, 0)],
    hacha: k => [rod([0, -18, 0], [0, 72, 0], 3.4, WOOD), ex([[-7, 48], [-7, 64], [8, 65], [22, 76], [32, 80], [36, 58], [31, 36], [21, 44], [8, 48]], 6, IRON), cy(4.6, 4.6, 12, k, 0, 36, 0)],
    mazo: k => [rod([0, -18, 0], [0, 48, 0], 3.8, WOOD), bx(54, 38, 34, '#a9a39a', 0, 62, 0), bx(13, 40, 36, k, 0, 62, 0), bx(4, 40, 35.5, tint('#a9a39a', -.2), -20, 62, 0)],
    latigo: k => [rod([0, -14, 0], [0, 14, 0], 4.6, k), tube([[0, 14, 0], [14, 26, 0], [6, 46, 5], [-4, 62, 0], [12, 82, -5], [30, 74, 0], [24, 58, 0]], 2.4, ROPE), sp(3.4, INK, 24, 58, 0)],
    boleadoras: k => [[-20, 46, 6], [5, 66, -6], [28, 42, 4]].flatMap(p => [rod([0, 0, 0], p, 1.4, ROPE), sp(11, k, ...p), to(11.3, 1, INK, ...p)]),
    machete: k => [ex([[-6, 8], [-9, 60], [-4, 74], [11, 80], [16, 58], [9, 32], [6, 8]], 2.6, IRON), rod([0, 6, 0], [0, -14, 0], 4.2, k), sp(1.6, GOLD, 0, -2, 4), sp(1.6, GOLD, 0, -10, 4)],
    guitarra: k => [rod([0, -22, 0], [0, 28, 0], 3.6, WOOD), rot(cy(19, 19, 12, k, 0, 40, 0), PI / 2, 0, 0), rot(cy(15, 15, 12, k, 0, 62, 0), PI / 2, 0, 0), rot(cy(6, 6, 1, INK, 0, 50, 6.8), PI / 2, 0, 0), bx(14, 3, 3, INK, 0, 34, 7), ...[-2, 0, 2].map(x => bx(.6, 70, .6, '#fff', x, 18, 7)), rot(bx(10, 14, 13, INK, 14, 68, 0), 0, 0, .5)],
    pava: k => [rod([0, -14, 0], [0, 16, 0], 3.6, WOOD), la([[0, 0], [21, 0], [24, 12], [19, 28], [9, 36], [0, 37]], metal(k), 16), sp(4, INK, 0, 55, 0), rod([19, 28, 0], [36, 48, 0], 4, metal(k)), to(18, 2.2, INK, 0, 48, 0, PI)],
    garrote: k => [rod([0, -18, 0], [0, 50, 0], 4.6, WOOD), mesh(geo('roca', () => new T.DodecahedronGeometry(1, 0)), '#a39c90', 0, 62, 0), rot(to(17, 1.8, ROPE, 0, 62, 0), 0, .5, 0), rot(to(17, 1.8, ROPE, 0, 62, 0), 0, -.8, 0), cy(6, 6, 8, k, 0, 36, 0)].map((o, i) => { if (i === 1) o.scale.set(18, 17, 16); return o; }),
    femur: k => [rod([0, -14, 0], [0, 62, 0], 5.4, BONE), sp(10, BONE, -7, 69, 0), sp(10, BONE, 8, 67, 0), sp(7, BONE, -5, -17, 0), sp(7, BONE, 5, -17, 0), cy(6.6, 6.6, 14, k, 0, 4, 0)],
    colmillo: k => [...[...Array(11)].map((_, i) => { const t = i / 10; return rod([Math.sin(t * 1.5) * 20 - 3, -10 + t * 88, 0], [Math.sin((t + .1) * 1.5) * 20 - 3, -10 + (t + .1) * 88, 0], 7.2 * (1 - t * .88), i % 2 ? BONE : '#f8f1dc'); }), cy(8, 8, 14, k, 0, 2, 0)],
    honda: k => [rod([0, -16, 0], [0, 24, 0], 4.4, WOOD), rod([0, 24, 0], [-18, 54, 0], 4, WOOD), rod([0, 24, 0], [18, 54, 0], 4, WOOD), tube([[-18, 53, 0], [-6, 42, -12], [6, 42, -12], [18, 53, 0]], 2, INK), sp(7, k, 0, 42, -12)],
  };
  const weapon = t => G(W3[t.k](COLS[t.c]));

  // ---------- Ropa ----------
  const BODY = [[0, 38], [17, 38], [25, 48], [27, 62], [22, 80], [13, 91], [0, 92]];
  const shell = (n, from = 0, to2 = 7) => BODY.slice(from, to2).map(p => [p[0] ? p[0] + n : 0, p[1]]);
  const flat = o => { o.scale.z *= .82; return o; };
  function garment(k, col) {
    const L = tint(col, .5), D = tint(col, -.35);
    if (k === 'poncho') return G([flat(la([[42, 44], [36, 60], [24, 82], [13, 93]], col)), flat(la([[39.6, 54], [37, 60]], L)), flat(la([[34.5, 65], [31.5, 70]], D)), ...[...Array(14)].map((_, i) => { const a = i / 14 * PI * 2; return rod([Math.cos(a) * 41, 44, Math.sin(a) * 34], [Math.cos(a) * 42, 37, Math.sin(a) * 35], 1.5, L); })]);
    if (k === 'chaleco') return G([flat(mesh(geo('chal', () => new T.LatheGeometry(shell(2, 1, 6).map(p => new T.Vector2(...p)), 24, .35, PI * 2 - .7)), col)), ...[52, 64].map(y => sp(2.6, GOLD, 9, y, 24)), rod([-10, 90, 9], [-14, 72, 21], 2, D), rod([10, 90, 9], [14, 72, 21], 2, D)]);
    if (k === 'overol') return G([flat(la(shell(2, 0, 4), col)), bx(26, 20, 4, col, 0, 70, 21), bx(14, 10, 3, L, 0, 69, 24), ...[-1, 1].flatMap(s => [tube([[s * 11, 79, 22], [s * 15, 90, 10], [s * 15, 90, -8], [s * 9, 66, -23]], 2.4, D), sp(2.4, GOLD, s * 11, 78, 24)])]);
    const tuft = (n, y, rad, c, len = 10) => [...Array(n)].map((_, i) => { const a = i / n * PI * 2, m = co(4.6, len + i % 3 * 3, i % 2 ? c : tint(c, -.14), Math.cos(a) * rad, y, Math.sin(a) * rad * .82, 6); m.rotation.set(PI - Math.sin(a) * .25, 0, Math.cos(a) * -.25); return m; });
    const fur = '#' + new T.Color(FUR).lerp(new T.Color(col), .22).getHexString(), pale = tint(fur, .4);
    if (k === 'pieles') return G([flat(la(shell(3, 0, 6), fur)), ...tuft(20, 36, 23, fur, 13), ...tuft(14, 88, 19, pale, 11), sp(15, pale, 21, 84, 0, 1.1, .6, 1.15), rod([-19, 80, 17], [20, 52, 25], 2.6, col), sp(4, BONE, 1, 66, 25)]);
    if (k === 'huesos') return G([flat(la(shell(1.5), D)), rod([0, 86, 19], [0, 46, 25], 3.4, BONE), ...[0, 1, 2, 3].flatMap(i => [-1, 1].map(s => tube([[0, 82 - i * 10, 21 + i], [s * 16, 84 - i * 10, 19], [s * (27 - i * .4), 79 - i * 10, 3], [s * 22, 77 - i * 10, -14]], 2.5, BONE))), ...[-1, 1].flatMap(s => [sp(13, BONE, s * 27, 85, 0, 1, .7, 1), rot(co(4, 17, '#d9c79c', s * 37, 94, 0, 8), 0, 0, -s * .8)]), ...tuft(16, 37, 20, FUR, 11)]);
    if (k === 'tapas') return G([flat(la(shell(2), D)), ...[[-12, 74, 20], [12, 74, 20], [0, 58, 25], [-19, 54, 18], [19, 54, 18], [-12, 70, -20], [12, 70, -20], [0, 54, -24]].flatMap(p => { const s = p[2] > 0 ? 1 : -1; return [sp(10, IRON, ...p, 1, 1, .35), sp(3, col, p[0], p[1], p[2] + s * 3)]; })]);
    if (k === 'tunica') return G([flat(la([[34, 26], [29, 48], [28, 64], [23, 82], [14, 92]], col)), ...[...Array(15)].map((_, i) => { const a = i * 2.4, y = 32 + i * 3.6, r = y < 60 ? 30.5 : 28 - (y - 62) * .25; return sp(3.6, L, Math.cos(a) * r, y, Math.sin(a) * r * .82, 1, 1, .6); })]);
    if (k === 'laminas') return G([...[0, 1, 2, 3].map(i => flat(cy([27, 30.5, 30, 25][i] - 3, [30, 32, 28, 23][i], 13, i % 2 ? metal(col) : metal(tint(col, .2)), 0, 79 - i * 11, 0, 24, true))), flat(la(shell(1), D)), ...[-1, 1].map(s => sp(14, metal(L), s * 26, 84, 0, 1, .75, 1)), sp(5, GOLD, 0, 74, 25)]);
    return G([flat(la(shell(3), col)), ...[48, 58, 68, 78].map(y => flat(rot(to(y > 70 ? 25 : 29, 1.1, D, 0, y, 0), PI / 2, 0, 0))), flat(cy(29.5, 28.5, 8, D, 0, 47, 0, 24)), bx(12, 11, 4, GOLD, 0, 47, 24)]);
  }
  function hat(k, col) { // 0 = coronilla
    const D = tint(col, -.3);
    if (k === 'ala') return G([rot(cy(40, 42, 3, col, 0, -4, 0, 30), .06, 0, 0), la([[24, -4], [22, 14], [14, 23], [0, 22]], col), cy(24.5, 25, 6, D, 0, 1, 0)]);
    if (k === 'olla') return G([la([[29, -16], [28, 12], [24, 17], [0, 18]], IRON), rot(to(28, 2, IRON, 0, -16, 0), PI / 2, 0, 0), rod([28, -2, 0], [50, 2, 0], 4, col), rod([-28, -2, 0], [-36, -2, 0], 3, col)]);
    if (k === 'lana') return G([sp(28.5, col, 0, -8, 0, 1, .95, 1), rot(to(27, 5, D, 0, -9, 0), PI / 2, 0, 0), sp(8, '#fff', 0, 23, 0)]);
    if (k === 'corona') return G([cy(27, 23, 13, GOLD, 0, 0, 0, 24, true), ...[...Array(7)].flatMap((_, i) => { const a = i / 7 * PI * 2 + PI / 2, x = Math.cos(a) * 26, z = Math.sin(a) * 26; return [co(6, 16, GOLD, x, 13, z, 4), sp(3, col, x * 1.03, 0, z * 1.03)]; })]);
    if (k === 'vincha') return G([cy(28.5, 28.8, 9, col, 0, -14, 0, 26), rot(bx(7, 28, 2, col, -6, -24, -30), .5, 0, .25), rot(bx(7, 24, 2, D, 5, -23, -30), .6, 0, -.3)]);
    if (k === 'craneo') return G([mesh(geo('yel', () => new T.SphereGeometry(31, 26, 14, 0, PI * 2, 0, PI * .55)), BONE, 0, -16, 0), bx(24, 11, 16, BONE, 0, -13, 29), ...[-1, 1].flatMap(s => [sp(5.6, INK, s * 11, -6, 27, 1, 1.1, .5), sp(1.8, INK, s * 4, -13, 37), ...[0, 1, 2, 3, 4].map(i => { const t = i / 4.5, q = (i + 1) / 4.5; return rod([s * (25 + 25 * Math.sin(t * 1.7)), 0 + t * 34, 0], [s * (25 + 25 * Math.sin(q * 1.7)), q * 34, 0], 6 * (1 - t * .8), i % 2 ? '#d9c79c' : '#c8b286'); })]), ...[-9, -3, 3, 9].map(x => rot(co(1.8, 7, '#fff', x, -21, 35, 5), PI, 0, 0))]);
    if (k === 'yelmo') return G([mesh(geo('yel', () => new T.SphereGeometry(31, 26, 14, 0, PI * 2, 0, PI * .55)), IRON, 0, -16, 0), cy(31.6, 31.6, 6, metal(D), 0, -14, 0, 26, true), ...[-1, 1].map(s => bx(5, 26, 20, IRON, s * 28, -30, 3)), bx(5, 17, 4, IRON, 0, -24, 30), ...[0, 1, 2, 3, 4].map(i => sp(7, col, 0, 15 - i * i * 1.4, 8 - i * 9, .55, 1.2, 1))]);
    return G([cy(28.5, 28.5, 9, D, 0, -12, 0, 24), ...[-2, -1, 0, 1, 2].map(i => at(rot(G(sp(8, i % 2 ? col : tint(col, .45), 0, 22, 0, .75, 3, .28)), -.15, 0, -i * .36), i * 8, -8, 8))]);
  }
  const shield = (k, col) => k === 'tapa' ? G([sp(25, IRON, 0, 0, 0, 1, 1, .28), rot(to(24, 2, IRON, 0, 0, 0), 0, 0, 0), sp(6, col, 0, 0, 9)])
    : k === 'rodela' ? G([sp(24, ROPE, 0, 0, 0, 1, 1, .22), ...[9, 15, 21].map(r => to(r, 1.6, tint(ROPE, -.3), 0, 0, 5.4 - r * .16)), ...[0, 1, 2, 3].map(i => rot(bx(44, 2, 2, tint(ROPE, -.4), 0, 0, 4), 0, 0, i * PI / 4)), sp(6, col, 0, 0, 6)])
    : G([bx(42, 50, 6, '#59616b', 0, 0, 0), bx(24, 24, 3, mat('#ff9d3c', { e: '#ff6a00', ei: .7 }), 0, 6, 3.4), ...[-6, 0, 6].map(x => bx(2.4, 26, 3, '#363c44', x, 6, 5)), rod([-13, -16, 6], [13, -16, 6], 2.4, col)]);
  function hand(g, clay) { const c = g ? COLS[g.c] : null; if (!g) return G(sp(8.5, clay, 0, 0, 0));
    return { guantes: () => G([sp(11.5, c, 0, 0, 0), sp(5, c, 7, 4, 4), cy(9, 8, 7, tint(c, .4), 0, 10, 0)]), vendas: () => G([sp(9, c, 0, 0, 0), ...[-3, 1, 5, 10, 14].map(y => rot(to(y > 6 ? 7 : 8.6, 1, '#fff', 0, y, 0), PI / 2, .2, 0))]),
      munequeras: () => G([sp(8.5, clay, 0, 0, 0), cy(9, 9, 11, c, 0, 12, 0), ...[0, 1, 2, 3, 4].map(i => { const a = i * 1.26; return rot(co(2.4, 8, IRON, Math.cos(a) * 11, 12, Math.sin(a) * 11, 6), Math.sin(a) * 1.57, 0, -Math.cos(a) * 1.57); })]),
      guanteletes: () => G([sp(10, IRON, 0, 0, 0), cy(12, 9, 17, metal(c), 0, 13, 0), bx(15, 4, 6, IRON, 0, 2, 7)]) }[g.k](); }
  function boot(g, clay) { const c = g ? COLS[g.c] : null, foot = (col, h = 1) => sp(10, col, 0, 6, 5, .95, .65 * h, 1.45); if (!g) return G([foot(clay), ...[-5, 0, 5].map(x => sp(2.8, clay, x, 4, 19))]);
    return { botas: () => G([foot(c, 1.1), cy(10.5, 9.5, 20, c, 0, 16, 0), rot(to(10, 2, tint(c, .4), 0, 26, 0), PI / 2, 0, 0), bx(17, 3, 28, INK, 0, 1.5, 5)]), zuecos: () => G([foot(WOOD, 1.2), co(6, 12, WOOD, 0, 9, 19), sp(3.4, c, 0, 13, 13)]),
      patines: () => G([foot(c, 1.2), cy(9, 9, 10, c, 0, 12, 0), bx(9, 2, 28, IRON, 0, 1, 5), ...[-6, 2, 10, 17].map(z => rot(cy(3.6, 3.6, 4, '#fff', 0, -1, z), 0, 0, PI / 2))]),
      peludas: () => G([foot(FUR, 1.15), cy(11.5, 10, 20, c, 0, 17, 0), ...[...Array(10)].map((_, i) => { const a = i / 10 * PI * 2; return rot(co(3.6, 9, tint(c, .3), Math.cos(a) * 11, 25, Math.sin(a) * 11, 6), PI, 0, 0); }), ...[10, 18].map(y => rot(to(11.6, 1.2, ROPE, 0, y, 0), PI / 2, .15, 0))]),
      grebas: () => G([foot(IRON, 1.1), cy(11, 9, 24, metal(c), 0, 19, 0), sp(8, IRON, 0, 31, 5, 1, 1, .6)]) }[g.k](); }
  function hair(k, col, covered) { // origen: centro de la cabeza
    const L = tint(col, .2), cap = () => mesh(geo('cap', () => new T.SphereGeometry(29, 24, 14, 0, PI * 2, 0, PI * .5)), col, 0, 0, 0);
    if (covered && [1, 4, 5, 8].includes(k)) k = 2;
    const back = rot(cap(), -.42, 0, 0), spike = (x, y, z, h, r = 9, c = col) => { const v = new T.Vector3(x, y, z).normalize(), m = co(r, h, c, v.x * (26 + h * .3), v.y * (26 + h * .3), v.z * (26 + h * .3), 8); m.quaternion.setFromUnitVectors(UP, v); return m; };
    if (k === 1) return G([back, ...[[0, 1, .1], [-.6, .9, .2], [.6, .9, .2], [-1, .4, -.1], [1, .4, -.1], [0, .8, -.8], [-.6, .5, -.9], [.6, .5, -.9], [0, .1, -1], [-.35, .9, .7], [.35, .9, .7]].map((v, i) => spike(...v, 22 + i % 3 * 5, 10, i % 3 ? col : L))]);
    if (k === 2) return G([back, ...[-18, -9, 0, 9, 18].map((x, i) => sp(7, i % 2 ? L : col, x, 15 - Math.abs(x) * .12, 22 - Math.abs(x) * .4, .9, 1.5, .8)), ...[-1, 1].map(s => sp(8, col, s * 27, 0, 2, .6, 1.7, 1))]);
    if (k === 3) return G([back, to(6, 3, '#d81b60', 0, 16, -28), ...[0, 1, 2, 3, 4].map(i => sp(11 - i * 1.5, i % 2 ? L : col, 0, 14 - i * 9, -36 - Math.sin(i * .8) * 9)), ...[-12, 0, 12].map(x => sp(8, col, x, 18, 19, 1.1, .9, .8))]);
    if (k === 4) return G([0, 1, 2, 3, 4, 5].map(i => { const a = .75 - i * .42; return spike(0, Math.cos(a), Math.sin(a), 26 - Math.abs(i - 2) * 2, 9, i % 2 ? L : col); }));
    if (k === 5) return G([back, ...[...Array(20)].map((_, i) => { const y = 1 - i / 19 * .95, q = Math.sqrt(1 - y * y), a = i * 2.4; return Math.sin(a) * q > .75 ? null : sp(10, i % 3 ? col : L, Math.cos(a) * q * 28, y * 26 + 4, Math.sin(a) * q * 27); })]);
    if (k === 6) return G([back, ...[-1, 1].flatMap(s => [...[0, 1, 2, 3, 4].map(i => sp(7.5 - i * .6, i % 2 ? L : col, s * (29 + i), 2 - i * 11, 2)), sp(4.5, '#d81b60', s * 33, -47, 2)]), ...[-11, 11].map(x => sp(9, col, x, 18, 18, 1.4, .8, .8))]);
    if (k === 7) return G([back, ...[...Array(13)].map((_, i) => { const a = PI * (.93 + i / 12 * 1.14); return rot(sp(8.5, i % 2 ? L : col, Math.cos(a) * 25, -7 - i % 3 * 4, Math.sin(a) * 23, .9, 2.7, .8), Math.sin(a) * -.2, 0, Math.cos(a) * .18); }), ...[-15, -5, 6, 16].map((x, i) => rot(sp(8, i % 2 ? L : col, x, 18, 20 - Math.abs(x) * .3, 1, .9, .8), 0, 0, x * -.03))]);
    if (k === 8) return G([back, sp(14, col, 0, 33, -7, 1, .95, 1), sp(9, L, 4, 38, -3), rot(to(9, 2.6, FUR, 0, 24, -6), PI / 2, 0, 0), rod([-23, 37, -7], [23, 31, -7], 2.6, BONE), ...[-1, 1].flatMap(s => [sp(4, BONE, s * 24, 34 - s * 3 + 3, -7), sp(4, BONE, s * 24, 34 - s * 3 - 3, -7)])]);
    if (k === 9) return G([back, ...[...Array(15)].map((_, i) => { const a = PI * (.92 + i / 14 * 1.16), x = Math.cos(a), z = Math.sin(a), l = 34 + i % 3 * 8; return G([rod([x * 25, 9, z * 24], [x * 31, 9 - l * .5, z * 30], 4.2, i % 2 ? L : col), rod([x * 31, 9 - l * .5, z * 30], [x * 29, 9 - l, z * 28], 3.6, i % 2 ? L : col), i % 4 === 0 ? sp(4.6, BONE, x * 30, 9 - l * .75, z * 29) : null]); }), ...[-10, 0, 10].map(x => sp(7, col, x, 20, 17, 1.1, .7, .8))]);
    return G();
  }

  // ---------- Luchador ----------
  // Cara: arco de cejas saliente, nariz ancha y quijada fuerte. Cada tipo cambia las proporciones.
  const FACES = [{ j: 1, b: 6, n: 6.6, k: 1 }, { j: 1.2, b: 5, n: 6.4, k: .95 }, { j: .96, b: 5, n: 9, k: 1 }, { j: 1.1, b: 4.2, n: 5.8, k: .97 }, { j: .92, b: 5.6, n: 7.2, k: 1.03 }];
  function headG(f, skin) { // origen: cuello
    const q = FACES[f.head] || FACES[0], hc = HCOL[f.hairC || 0], hl = tint(hc, .15), dark = tint(CLAYS[f.clay], -.3), covered = f.gear.cabeza && f.gear.cabeza.k !== 'vincha', o = [], eyes = [];
    o.push(cy(12, 15, 14, skin, 0, 1, -2), sp(25, skin, 0, 24, -2, 1, .93 * q.k, 1), sp(20, skin, 0, 9, 4, q.j, .68, .98), rod([-13 * q.j, 27, 19], [13 * q.j, 27, 19], q.b, skin), sp(q.n, skin, 0, 16, 25.5, 1.15, .8, 1), rod([0, 25, 21], [0, 18, 26], q.n * .55, skin));
    for (const s of [-1, 1]) {
      o.push(sp(6.5, skin, s * 25, 20, -2, .5, 1.1, .9), sp(3, dark, s * 27, 20, -1, .5, 1.1, .9), sp(7, skin, s * 14, 13, 17, 1.1, .8, .8), sp(1.7, dark, s * q.n * .5, 13.6, 25.5 + q.n * .72));
      const e = G([sp(5.2, mat('#fff', { r: .25 }), 0, 0, 0, 1, .95, .6), sp(2.9, mat(['#5a3517', '#2f6b52', '#33262e'][f.clay % 3], { r: .15 }), -s * .6, -.2, 2.2, 1, 1, .5), sp(1.5, mat(INK, { r: .1 }), -s * .6, -.2, 3.2, 1, 1, .5), sp(.8, mat('#fff', { e: '#fff' }), .8, 1.3, 3.8)]); at(e, s * 9.6, 20.5, 21.2); e.rotation.y = s * .28; eyes.push(e); o.push(e);
      o.push(...[0, 1, 2].map(i => sp(4, hl, s * (4.5 + i * 4.8), 30 + (i === 1 ? 1.4 : 0) - (i === 2 ? 1 : 0), 23.4 - i * 1.5, 1, .62, .7)));
      if (f.paint === 1) for (const y of [10, 14.5]) o.push(rot(bx(9, 2.2, 1.6, '#d81b60', s * 16.5, y, 21.6), 0, s * .75, 0));
      if (f.paint === 3) for (const p of [[17, 15, 21.5], [13, 11.5, 23], [19, 10.5, 19.5]]) o.push(sp(1.8, '#fff', ...p.map((v, i) => i ? v : v * s)));
    }
    if (f.paint === 2) o.push(cy(26, 25.6, 10, '#17676b', 0, 20, -1.4, 28, true));
    if (f.head === 4) o.push(...[0, 1].map(i => bx(17 - i * 5, .9, 1, dark, 0, 36 + i * 3.6, 20.4 - i * 1.9)), rot(bx(1.6, 15, 1.2, '#e9b9a0', 13, 16, 23.2), 0, .5, .3));
    o.push(rot(to(7, 1.5, '#5b2430', 0, 2.4, 22.9, PI * .7), -.15, 0, PI * .15), ...[-1, 1].map(s => co(1.7, 5, '#fff6df', s * 4, 9.4, 24, 6))); // boca y colmillos de abajo
    const bd = f.beard || 0, chin = () => [-3, -2, -1, 0, 1, 2, 3].map(i => sp(7.5, i % 2 ? hl : hc, i * 6 * q.j, -1 + Math.abs(i) * Math.abs(i) * 1.5, 20 - Math.abs(i) * 3.6, 1, 1.25, .8));
    if (bd === 1 || bd === 2 || bd === 4) o.push(...chin());
    if (bd === 2) o.push(...[-2, -1, 0, 1, 2].flatMap(i => [rot(sp(7, i % 2 ? hl : hc, i * 6, -13, 21 - Math.abs(i) * 2, 1, 2 - Math.abs(i) * .3, .75), .1, 0, i * -.12)]), sp(5, hl, 0, -24, 21, 1, 1.6, .7));
    if (bd === 4) o.push(...[-1, 1].flatMap(s => [...[0, 1, 2, 3].map(i => sp(5 - i * .4, i % 2 ? hl : hc, s * (7 + i * .6), -9 - i * 7, 21)), rot(to(4, 1.6, BONE, s * 9, -33, 21), PI / 2, 0, 0), sp(3, hc, s * 9, -37, 21)]));
    if (bd >= 2) o.push(...[-1, 1].flatMap(s => [rot(sp(6, hc, s * 6, 10.6, 25, 1.4, .55, .6), 0, 0, -s * .3), ...(bd === 3 ? [rot(sp(4, hl, s * 14, 7, 21.5, 1.2, .7, .6), 0, s * .5, -s * .8)] : [])]));
    if (f.hair) { const x = at(hair(f.hair, hc, covered), 0, 23, -1.5); x.scale.setScalar(.9); o.push(x); }
    if (f.gear.cabeza) o.push(at(hat(f.gear.cabeza.k, COLS[f.gear.cabeza.c]), 0, 46, -1));
    return { g: G(o), eyes };
  }
  const HEAVY = ['rodillo', 'cactus', 'llave', 'campana', 'ancla', 'hacha', 'mazo', 'guitarra', 'pava', 'cucharon', 'garrote', 'femur'], POKE = ['tenedor', 'lanza', 'facon', 'paraguas'];
  const capeMat = i => mats['capa' + i] || (mats['capa' + i] = new T.MeshStandardMaterial({ color: C(COLS[i - 1]), roughness: .95, side: T.DoubleSide }));
  function buildFighter(f, near) {
    const base = CLAYS[f.clay], clay = new T.MeshStandardMaterial({ color: C(base), roughness: .66, map: crack[0] }), g = f.gear, m = { f, near, clay };
    const hc = HCOL[f.hairC || 0], bare = !g.torso, skirt = [flat(la([[25, 27], [23.5, 40], [23, 49]], FUR)), ...[...Array(16)].map((_, i) => { const a = i / 16 * PI * 2; return rot(co(4.6, 12 + i % 3 * 3, i % 2 ? FUR : tint(FUR, .18), Math.cos(a) * 24, 25, Math.sin(a) * 19.5, 6), PI, 0, 0); }), flat(rot(to(24, 2.4, ROPE, 0, 48, 0), PI / 2, 0, 0))];
    m.torso = G(flat(la(BODY, clay)), ...[-1, 1].flatMap(s => [sp(14, clay, s * 11, 73, 12, 1, .72, .72), sp(12, clay, s * 13, 88, -5, 1.2, .7, 1)]), bare && [...[-1, 1].flatMap(s => [sp(1.8, tint(base, -.35), s * 12, 70, 22), ...[56, 63].map(y => sp(6, clay, s * 6, y, 18, 1, .6, .6))]), ...[...Array(7)].map((_, i) => sp(2.6, hc, (i % 3 - 1) * 5, 80 - i * 2.4, 21.4, 1, .7, .4))], (bare || !['tunica', 'pieles', 'huesos', 'overol'].includes(g.torso.k)) && skirt, g.torso && garment(g.torso.k, COLS[g.torso.c])); m.torso.scale.x = 1.14;
    const h = headG(f, clay); m.eyes = h.eyes; m.stars = G([0, 1, 2, 3].map(i => sp(4, mat('#ffd447', { e: '#ffb52e' }), Math.cos(i * PI / 2) * 34, 0, Math.sin(i * PI / 2) * 34))); m.stars.position.y = 58; m.head = at(G(h.g, m.stars), 0, 90, 5);
    const leg = s => at(G(rod([0, 0, 0], [0, -17, 0], 10, clay), rod([0, -17, 1], [0, -31, 0], 7.6, clay), at(boot(g.pies, clay), 0, -38, 0)), s * 12.5, 38, 0);
    m.legs = [leg(-1), leg(1)];
    const arm = s => { const fore = at(G(rod([0, 0, 0], [0, -20, 0], 6.4, clay), sp(8.8, clay, 0, -7, 0, 1, 1.35, 1), at(hand(g.manos, clay), 0, -23, 0)), 0, -19, 0), a = at(G(sp(11.5, clay, 0, 0, 0), rod([0, 0, 0], [0, -19, 0], 6.8, clay), sp(8.6, clay, 0, -11, 2, 1, 1.2, 1), fore), s * 31, 82, 0); a.fore = fore; return a; };
    m.arm = arm(near); m.off = arm(-near); m.off.rotation.z = -near * .35; m.arm.rotation.z = near * .42;
    if (g.arma) { m.wp = at(new T.Group(), 0, -23, 0); const w = weapon(g.arma); w.rotation.y = -PI / 2; m.wp.add(w); if (g.arma.r > 2 || g.arma.e) { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: C(g.arma.e ? ELEM[g.arma.e][1] : g.arma.r > 3 ? '#ff9a2e' : '#c06bff'), transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false })); s.scale.set(75, 110, 1); s.position.y = 45; m.wp.add(s); m.glow = s; } m.arm.fore.add(m.wp); }
    if (g.escudo) { const s = at(shield(g.escudo.k, COLS[g.escudo.c]), -near * 7, -17, 4); s.rotation.set(1.15, -near * .5, 0); m.off.fore.add(s); }
    m.style = !g.arma ? 'poke' : HEAVY.includes(g.arma.k) ? 'slam' : POKE.includes(g.arma.k) ? 'poke' : 'slash';
    if (f.cape) { const c = new T.Mesh(geo('cape', () => new T.CylinderGeometry(23, 38, 62, 18, 3, true, PI * .6, PI * .8)), capeMat(f.cape)); c.position.y = -31; c.castShadow = true; m.cape = at(G(c, flat(rot(to(24, 4, FUR, 0, 0, 0), PI / 2, 0, 0))), 0, 91, -4); m.torso.add(m.cape); }
    m.body = G(m.torso, m.head, m.legs, m.arm, m.off); m.root = G(m.body);

    const bub = sp(1, new T.MeshStandardMaterial({ color: C('#bfefff'), transparent: true, opacity: .28, roughness: .1, depthWrite: false }), 0, 74, 0, 58, 84, 58); bub.castShadow = bub.receiveShadow = false; m.bub = bub; m.root.add(bub);
    const aura = new T.Mesh(geo('aura', () => new T.RingGeometry(38, 50, 40)), new T.MeshBasicMaterial({ color: C(f.elite ? '#ffc52e' : '#ff3d86'), transparent: true, opacity: .7, depthWrite: false })); aura.rotation.x = -PI / 2; aura.position.y = 2; m.aura = aura; m.root.add(aura);
    const tr = new T.Mesh(geo('trail', () => { const g = new T.RingGeometry(62, 104, 30, 1, -.5, 2.7); return g; }), new T.MeshBasicMaterial({ color: C(g.arma && g.arma.e ? ELEM[g.arma.e][1] : '#ffffff'), transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); tr.rotation.y = -PI / 2; tr.position.set(near * 30, 74, 0); tr.visible = false; m.trail = tr; m.root.add(tr);
    return m;
  }
  function freeFighter(m) { m.trail.material.dispose(); m.clay.dispose(); m.bub.material.dispose(); m.aura.material.dispose(); if (m.glow) m.glow.material.dispose(); if (m.root.parent) m.root.parent.remove(m.root); }
  const mix = (a, b, k) => a + (b - a) * k;
  function poseFighter(m, p, now, calm) {
    const br = calm ? 0 : Math.sin(now / 420 + (p.ph || 0)), sw = p.swing, d = p.down, A = m.arm, w = m.wp, s = m.style, up = Math.min(1, sw / .4), hit = Math.max(0, (sw - .4) / .6);
    m.torso.scale.y = 1 + br * .012; m.head.position.y = 90 + br * 1.4; m.head.rotation.set(p.hurt > 0 ? -.35 : br * .03, 0, p.hurt > 0 ? .2 : 0);
    m.eyes.forEach(e => e.scale.y = p.hurt > 0 || d > 0 ? .22 : !calm && now % 3400 < 110 ? .1 : 1);
    m.legs.forEach((l, i) => l.rotation.x = p.run ? Math.sin(now / 55 + i * PI) * .95 : (i ? -.12 : .12)); m.body.position.y = p.jump * .8 + (p.run ? Math.abs(Math.sin(now / 55)) * 5 : 0);
    m.body.rotation.set(.09 + (p.lean || 0) * 1.3 + p.run * .22 + hit * .16 * (1 - d) - up * (1 - hit) * .12, 0, 0);
    let a = -.2 + br * .04, e = -.85, wr = 2.2, tw = 0;
    if (s === 'slam') { a = mix(mix(a, -2.75, up), -.95, hit); e = mix(mix(e, -.5, up), -.15, hit); wr = mix(mix(wr, 1.9, up), 2.55, hit); }
    else if (s === 'poke') { a = mix(mix(a, .75, up), -1.5, hit); e = mix(mix(e, -1.9, up), -.05, hit); wr = mix(mix(wr, 2.7, up), 3.1, hit); tw = mix(up * .5, -.35, hit); }
    else { a = mix(mix(a, -2.1, up), -1.05, hit); e = mix(mix(e, -.9, up), -.1, hit); wr = mix(mix(wr, 1.6, up), 2.8, hit); tw = mix(up * .75, -.8, hit); }
    A.rotation.x = a; A.fore.rotation.x = e; if (w) w.rotation.x = wr; m.body.rotation.y = tw * m.near * -1 * (sw > 0 ? 1 : 0);
    m.off.rotation.x = p.run ? -Math.sin(now / 55) * .8 : -.35 - br * .04; m.off.fore.rotation.x = -1.1;
    if (p.dance && !d) { const q = calm ? 0 : Math.sin(now / 130) * .22; A.rotation.x = -2.8 + q; A.fore.rotation.x = -.25; m.off.rotation.x = -2.8 - q; m.off.fore.rotation.x = -.25; if (w) w.rotation.x = 3.1; m.body.rotation.y = q; }
    if (m.cape) m.cape.rotation.x = .1 + p.run * .5 + br * .03 + hit * .25;
    m.trail.visible = s !== 'poke' && hit > 0 && hit < 1 && !d; if (m.trail.visible) m.trail.material.opacity = Math.sin(hit * PI) * .32;
    // caída: cae de espaldas y ve estrellas
    if (d > 0) { m.body.rotation.x = -1.5 * d; m.body.position.y = 19 * d; A.rotation.x = mix(A.rotation.x, -.3, d); m.off.rotation.x = mix(m.off.rotation.x, -.2, d); m.legs[0].rotation.x = -.5 * d; m.legs[1].rotation.x = -.15 * d; }
    A.rotation.z = m.near * mix(.3, 1.3, d); m.off.rotation.z = -m.near * mix(.28, 1.2, d); m.stars.visible = d > .85 || !!(m.f.stun || m.f.exp > 0) && !!m.f.vis; m.stars.rotation.y = now / 260;
  }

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

  // ---------- Escenario ----------
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 2, .1, 80), hemi = new T.HemisphereLight(0xffffff, 0xffffff, .62), sun = new T.DirectionalLight(0xffffff, .95), rim = new T.DirectionalLight(0xffffff, .35), flash = new T.PointLight(C('#ff8a2b'), 0, 9, 1.6);
  sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4, near: 1, far: 26 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.position.set(-4, 9, 6); rim.position.set(3, 4, -7);
  const world = new T.Group(), props = new T.Group(); scene.add(hemi, sun, rim, flash, world, props);
  const px = .01; // 1 unidad 3D = 100 píxeles del juego
  const THEMES = [ // cielo arriba, cielo abajo, piso, tarima, hornos, luz, fuerza del sol
    { n: 'pradera', a: '#3fb3bb', b: '#d6f3df', g: '#a9a04c', p: '#e9bf83', k: '#3e9c99', l: '#fff3d6', s: 1 },
    { n: 'selva', a: '#2f8d76', b: '#d8f0b4', g: '#4f7f42', p: '#c39a63', k: '#1f6b52', l: '#f4ffd0', s: .92 },
    { n: 'pantano', a: '#66785f', b: '#dcd9a6', g: '#6b6a40', p: '#a08a5c', k: '#4c5a48', l: '#fbeec0', s: .82 },
    { n: 'crater', a: '#5a1f2c', b: '#ff9a4a', g: '#5b2f2c', p: '#a4614a', k: '#5b2a30', l: '#ffc08a', s: .95 },
    { n: 'nieve', a: '#8cc5e4', b: '#f2fbff', g: '#c9dbe4', p: '#eef6f9', k: '#5f96b5', l: '#ffffff', s: .9 },
    { n: 'caverna', a: '#1d1547', b: '#7a5cc4', g: '#4a3f78', p: '#9c8cc8', k: '#3a2a78', l: '#dccfff', s: .82 }];
  const ground = new T.Mesh(new T.CircleGeometry(30, 48), new T.MeshStandardMaterial({ roughness: 1, bumpMap: bump, bumpScale: .02 })); ground.rotation.x = -PI / 2; ground.position.y = -.32; ground.receiveShadow = true;
  const stageM = new T.MeshStandardMaterial({ roughness: .9, bumpMap: bump, bumpScale: .02 }), edgeM = new T.MeshStandardMaterial({ roughness: .8 }), stage = new T.Mesh(new T.CylinderGeometry(3.9, 4.15, .34, 56), [edgeM, stageM, edgeM]); stage.position.y = -.17; stage.receiveShadow = stage.castShadow = true;
  world.add(ground, stage, G([...Array(24)].map((_, i) => { const a = i / 24 * PI * 2; return sp(.11, i % 2 ? '#d81b60' : '#ffd447', Math.cos(a) * 4.04, -.14, Math.sin(a) * 4.04); })));
  // público: vasijas que saltan
  const seats = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 24 + r * 4; i++) { const n = 23 + r * 4, a = PI * (1.06 + i / n * .88); seats.push([Math.cos(a) * (5.1 + r * .75), -.3 + r * .34, Math.sin(a) * (5.1 + r * .75), Math.random() * 7, .85 + Math.random() * .35]); }
  const potG = new T.LatheGeometry([[0, 0], [.17, 0], [.25, .2], [.22, .38], [.12, .47], [.15, .55], [0, .54]].map(p => new T.Vector2(...p)), 12), folkG = new T.LatheGeometry([[0, 0], [.24, 0], [.27, .16], [.2, .27], [.09, .3], [.17, .37], [.2, .48], [.15, .6], [0, .66]].map(p => new T.Vector2(...p)), 12), hairs = new T.InstancedMesh(new T.DodecahedronGeometry(.215, 1), new T.MeshStandardMaterial({ roughness: 1 }), seats.length), pelts = new T.InstancedMesh(new T.CylinderGeometry(.24, .32, .26, 10), new T.MeshStandardMaterial({ roughness: 1 }), seats.length), crowd = new T.InstancedMesh(folkG, new T.MeshStandardMaterial({ roughness: .85 }), seats.length), eyes = new T.InstancedMesh(new T.SphereGeometry(.035, 6, 5), new T.MeshBasicMaterial({ color: 0xffffff }), seats.length * 2), dum = new T.Object3D();
  seats.forEach((s, i) => crowd.setColorAt(i, C(tint(CLAYS[i * 5 % CLAYS.length], (i % 3 - 1) * .15)))); seats.forEach((s, i) => { hairs.setColorAt(i, C(['#33262e', '#5a3420', '#7a3f22', '#a8713c', '#2a2226', '#cfc4b0'][i * 5 % 6])); pelts.setColorAt(i, C(['#7a5233', '#b08350', '#5a4436', '#c9a878', '#8c3f3a', '#3f6a70'][i * 7 % 6])); }); crowd.frustumCulled = eyes.frustumCulled = hairs.frustumCulled = pelts.frustumCulled = false; world.add(crowd, eyes, hairs, pelts);
  const tiers = G([0, 1, 2, 3].map(r => { const m = new T.Mesh(new T.CylinderGeometry(5.5 + r * .75, 5.5 + r * .75, .34, 48, 1, false, PI * .5 - .1, PI + .2), mat(r % 2 ? '#8a5a3a' : '#9d6a45')); m.position.y = -.47 + r * .34; m.receiveShadow = true; return m; })); // gradas
  tiers.children.forEach((m, r) => { m.geometry.dispose(); m.geometry = new T.RingGeometry(4.75 + r * .75, 5.5 + r * .75, 48, 1, 0, PI); m.rotation.x = -PI / 2; m.position.y = -.3 + r * .34; }); world.add(tiers);
  [0, 1, 2, 3].forEach(r => { const m = new T.Mesh(new T.CylinderGeometry(4.75 + r * .75, 4.75 + r * .75, .34, 48, 1, true, PI / 2, PI), mat(r % 2 ? '#7a4d31' : '#6b4229')); m.position.y = -.47 + r * .34; world.add(m); });
  // guirnaldas
  const flags = G(); for (let s = 0; s < 2; s++) { const A = new T.Vector3(s ? 0 : -7, 4, -5.5), B = new T.Vector3(s ? 7 : 0, 4, -5.5), pts = [...Array(13)].map((_, i) => { const v = A.clone().lerp(B, i / 12); v.y -= Math.sin(i / 12 * PI) * .75; return v; }); flags.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, .02, 5), mat(INK))); pts.slice(1, -1).forEach((v, i) => { const f = new T.Mesh(geo('flag', () => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.17, 0, 0, 0, -.42, 0, .17, 0, 0], 3)); g.computeVertexNormals(); return g; }), mat(COLS[(i + s) % 6])); f.position.copy(v); flags.add(f); }); }
  for (const s of [-1, 1]) world.add(tube([[s * 4.7, -.3, -2.6], [s * 5.5, 1.2, -2.8], [s * 5.2, 2.6, -2.8], [s * 4, 3.3, -2.8]], .17, BONE), at(G([cy(.05, .08, 1.5, WOOD, 0, .75, 0), sp(.17, mat('#ff9d3c', { e: '#ff6a00', ei: 1.3 }), 0, 1.6, 0, 1, 1.5, 1), sp(.09, mat('#ffe27a', { e: '#ffd447', ei: 1.3 }), 0, 1.58, .1, 1, 1.5, 1)]), s * 3.1, 0, -3));
  world.add(flags, ...[-7, 7].map(x => { const c = cy(.07, .09, 5, WOOD, x, 1.8, -5.6); return c; }));
  function kilnG(x, z, s, c) { const g = G([la([[1, 0], [1.05, .5], [.9, 1.1], [.5, 1.7], [.42, 2.6], [.5, 2.7], [.34, 2.7]], c), sp(.42, mat('#ff9d3c', { e: '#ff6a00', ei: 1.2 }), 0, .3, .88, 1, 1.1, .4), to(.44, .09, tint(c, -.35), 0, .3, .98, PI), rot(to(.98, .06, tint(c, -.3), 0, 1, 0), PI / 2, 0, 0)]); at(g, x, -.3, z); g.scale.setScalar(s); g.traverse(o => o.castShadow = false); return g; }
  const skyC = document.createElement('canvas'); skyC.width = 4; skyC.height = 256; const skyT = new T.CanvasTexture(skyC); skyT.encoding = T.sRGBEncoding; scene.background = skyT;
  // clima: nieve, luciérnagas o brasas
  const N = 160, wp = new Float32Array(N * 3).map((_, i) => i % 3 === 1 ? Math.random() * 6 : (Math.random() - .5) * 14), wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(wp, 3)); const wm = new T.PointsMaterial({ size: .09, map: glowTex, transparent: true, depthWrite: false }), weather = new T.Points(wg, wm); weather.frustumCulled = false; world.add(weather);
  let effKey = '', effTheme = '', themeKey = '', cur = THEMES[0];
  function setTheme(i, boss) {
    const key = i + '|' + boss; if (key === themeKey) return; themeKey = key; const t = cur = THEMES[i], c = skyC.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 200);
    g.addColorStop(0, t.a); g.addColorStop(1, t.b); c.fillStyle = g; c.fillRect(0, 0, 4, 256); skyT.needsUpdate = true;
    scene.fog = new T.Fog(C(t.b), 13, 34); ground.material.color = C(t.g); stageM.color = C(tint(t.p, boss ? -.3 : -.16)); edgeM.color = C(boss ? '#8f1f3f' : '#17676b');
    sun.color = C(t.l); sun.intensity = t.s; hemi.color = C(tint(t.b, .35)); hemi.groundColor = C(tint(t.g, .1)); hemi.intensity = t.n === 'caverna' ? .8 : .62; rim.color = C(t.a);
    while (props.children.length) props.remove(props.children[0]);
    props.add(kilnG(-8.5, -11, 1.9, t.k), kilnG(8.8, -11.5, 2.1, t.k), boss ? kilnG(0, -12.5, 3, '#8f2f3f') : kilnG(1.2, -14, 1.5, t.k));
    for (let j = 0; j < 7; j++) { const h = sp(1, tint(t.k, .3 + j % 2 * .12), -15 + j * 5, -1.4, -20, 4.2, 2.6 + j % 3, 2); h.castShadow = false; props.add(h); }
    const lamp = (x, y, z, c2) => sp(.17, mat(c2, { e: c2, ei: 1.1 }), x, y, z, 1, 1.25, 1);
    const glow = (c2, ei = 1) => mat(c2, { e: c2, ei }), two = fn => { for (const s of [-1, 1]) props.add(fn(s)); };
    if (t.n === 'pradera') two(s => at(G([cy(.05, 1.5, .9, s > 0 ? '#d81b60' : '#f2b71f', 0, 2.5, 0, 10), cy(1.2, 1.2, 1.8, '#fff4dc', 0, 1.2, 0, 10), sp(.12, '#fff', 0, 3, 0)]), s * 5.9, -.3, -8.2));
    if (t.n === 'selva') for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, q = i % 4; props.add(at(G([cy(.13, .22, 4.2, '#6b4a2c', 0, 1.6, 0), ...[...Array(7)].map((_, j) => { const a = j / 7 * PI * 2; return rot(sp(1, j % 2 ? '#2f8a57' : '#3fa566', Math.cos(a) * .8, 3.7, Math.sin(a) * .8, .95, .13, .38), 0, -a, -.35 * Math.sign(Math.cos(a) || 1)); }), sp(.2, '#e8632c', .2, 3.45, .2)]), s * (4.6 + q * 1.3), .2 - q % 2 * .5, -7.2 - q % 3)); }
    if (t.n === 'pantano') { for (let i = 0; i < 5; i++) two(s => tube([[s * .6, -.2, -8.5 - i * .5], [s * (3.4 - i * .2), .6, -8.4 - i * .5], [s * (3.6 - i * .25), 3 - i * .1, -8.4 - i * .5], [s * .9, 4.6 - i * .2, -8.4 - i * .5]], .17, BONE)); two(s => at(G([sp(1.1, BONE, 0, .7, 0, 1, .9, 1.1), sp(.3, INK, -.35, .8, .95), sp(.3, INK, .35, .8, .95)]), s * 6.2, .2, -7.4)); }
    if (t.n === 'crater') { for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, q = i % 4; props.add(at(G([co(.9 + q % 2 * .4, 2.6 + q * .5, '#4a2427', 0, 1, 0, 7), sp(.28, glow('#ff6a1f', 1.3), 0, 2.2 + q * .25, 0), sp(.16, glow('#ffb03a', 1.3), .45, .7, .6)]), s * (4.7 + q * 1.2), -.2, -7.4 - q % 3)); } props.add(sp(5, glow('#ff7a2b', .55), 0, -4.1, -13, 2.4, 1, .6)); }
    if (t.n === 'caverna') { for (let i = 0; i < 12; i++) { const s = i < 6 ? -1 : 1, q = i % 6, c2 = ['#b58bff', '#7fdcff', '#ff8ad0'][i % 3]; props.add(rot(at(new T.Mesh(geo('crys', () => new T.ConeGeometry(.42, 2.4, 6)), glow(c2, .55)), s * (4 + q * .85), .9 + q % 3 * .35, -6.8 - q % 3 * .8), 0, q, s * (.12 + q % 2 * .2))); } for (let i = 0; i < 9; i++) props.add(rot(co(.5, 2.4 + i % 3, '#33265f', -6 + i * 1.5, 6.2, -9, 7), PI, 0, 0)); }
    if (t.n === 'nieve') for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1; props.add(at(G([cy(.13, .16, .8, '#6b4a33', 0, .3, 0), ...[0, 1, 2].map(j => co(.95 - j * .22, 1.1, j % 2 ? '#5b8f80' : '#4f8274', 0, 1 + j * .65, 0, 9)), co(.4, .5, '#fff', 0, 2.75, 0, 9)]), s * (5 + i % 3 * 1.5), .4, -7.4 - i % 3)); }
    wm.color = C({ nieve: '#ffffff', caverna: '#d9c2ff', crater: '#ff9a4a', selva: '#d8ff9a' }[t.n] || '#fff2c9'); wm.size = t.n === 'nieve' ? .12 : .07; wm.opacity = ['pradera', 'pantano'].includes(t.n) ? .45 : 1;
  }

  // ---------- Partículas, proyectiles y ondas ----------
  const PN = 160, bitsM = new T.InstancedMesh(new T.DodecahedronGeometry(1), new T.MeshStandardMaterial({ roughness: .9 }), PN); bitsM.castShadow = true; bitsM.frustumCulled = false; bitsM.setColorAt(0, C('#fff')); scene.add(bitsM);
  const cc = {}, colr = c => cc[c] || (cc[c] = C(c)), fly = new Map(), rings = [];
  function shotMesh(q) { let g;
    if (q.k === 'teja') g = G(mesh(geo('teja', () => new T.CylinderGeometry(15, 15, 30, 12, 1, true, 0, PI)), '#d2553a'));
    else if (q.k === 'fuego') g = G([sp(20, mat('#ff7a1f', { e: '#ff5a00', ei: 1.4 }), 0, 0, 0), sp(12, mat('#ffe27a', { e: '#ffd447', ei: 1.4 }), 8, 0, 8), sp(12, mat('#ff7a1f', { e: '#ff5a00', ei: 1.4 }), -20, 4, 0), sp(7, mat('#ff7a1f', { e: '#ff5a00', ei: 1.4 }), -36, 6, 0)]);
    else if (q.k === 'ola') g = G([...Array(7)].map((_, i) => rot(co(14 + i % 3 * 5, 44 + i % 2 * 22, i % 2 ? '#a5643c' : '#8a5030', (i - 3) * 6, 8, (i - 3) * 15, 5), 0, i, (i % 3 - 1) * .35)));
    else if (q.k === 'bolas') g = weapon({ k: 'boleadoras', c: 5 });
    else if (q.k === 'petardo') g = G([la([[0, -16], [12, -16], [18, -2], [13, 12], [9, 15], [0, 14]], '#c96a3f'), rod([0, 14, 0], [5, 24, 0], 1.6, ROPE), sp(5, mat('#ffd447', { e: '#ffb52e', ei: 1.5 }), 6, 27, 0)]);
    else if (q.k === 'roca') g = G([mesh(geo('roca', () => new T.DodecahedronGeometry(1, 0)), '#8f877b', 0, 0, 0)].map(o => { o.scale.set(26, 23, 25); return o; }));
    else if (q.k === 'hielo') g = G([...Array(9)].map((_, i) => rot(co(5, 30, mat('#bdefff', { r: .15, e: '#3f9fd0', ei: .35 }), (i % 3 - 1) * 9, (Math.floor(i / 3) - 1) * 9, i % 2 * 8, 5), 0, i, -PI / 2 * q.dir)));
    else g = q.g ? weapon(q.g) : G(sp(8, '#c96a3f', 0, 0, 0));
    g.scale.setScalar(px * 1.25); scene.add(g); return g; }
  function ring(x, y, col) { if (rings.length > 7) return; const m = new T.Mesh(geo('ring', () => new T.RingGeometry(.75, 1, 40)), new T.MeshBasicMaterial({ color: C(col), transparent: true, side: T.DoubleSide, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x, .03, .1); m.l = 0; scene.add(m); rings.push(m); }

  // ---------- Cámara y cuadro ----------
  let models = [], pets = [], aspect = 2, zoom = 0, orbit = 0, intro = 0, focus = null, slow = 0, frames = 0, low = false; const look = new T.Vector3(0, 1.05, 0), want = new T.Vector3();
  function size(w, h) { R.setSize(w, h, false); aspect = w / h; cam.aspect = aspect; cam.updateProjectionMatrix(); }
  // s: { F, pose, xs (posición x en píxeles desde el centro), petX, shots, parts, dt, raw, now, shake, theme, boss, calm }
  function render(s) {
    setTheme(s.theme, s.boss);
    s.F.forEach((f, i) => { if (models[i] && models[i].f === f) return; if (models[i]) freeFighter(models[i]); if (pets[i]) { scene.remove(pets[i]); pets[i] = null; }
      const m = models[i] = buildFighter(f, i ? 1 : -1); m.lv = 0; scene.add(m.root); if (f.pet) { pets[i] = buildPet(f.pet.k); pets[i].scale.setScalar(px * (1.12 + .14 * petStage(f.pet))); scene.add(pets[i]); } });
    s.F.forEach((f, i) => { const m = models[i], p = s.pose[i], v = f.vis, k = px * (f.boss ? 1.42 : 1.25); m.root.scale.setScalar(k); m.root.position.set(s.xs[i] * px, 0, 0); m.root.rotation.y = (i ? -1 : 1) * (p.run || p.swing ? 1.35 : 1.02); poseFighter(m, p, s.now, s.calm);
      const lv = Math.min(3, Math.floor((1 - v.hp / f.max) * 3.99)); if (lv !== m.lv) { m.clay.map = crack[lv]; m.lv = lv; } if (m.wp) m.wp.visible = !(p.noW || v.dis > 0); m.bub.visible = v.sh > 0 && !p.down; m.aura.visible = !!(f.buff > 0 || f.dust > 0 || p.enr || f.elite || p.tele) && !p.down; { const c2 = p.tele || (f.elite ? '#ffc52e' : '#ff3d86'); if (m.ac !== c2) { m.ac = c2; m.aura.material.color = C(c2); } m.aura.scale.setScalar(p.tele ? 1.5 + Math.sin(s.now / 90) * .2 : 1); } if (p.enr) m.aura.scale.setScalar(1.25 + Math.sin(s.now / 160) * .12); m.aura.rotation.z = s.now / 500; if (m.glow) m.glow.material.opacity = .4 + Math.sin(s.now / 250) * .15;
      const q = pets[i]; if (q) { q.position.set(s.petX[i] * px, (p.pj + (s.calm ? 0 : Math.abs(Math.sin(s.now / 300 + i)) * 2.5)) * px, .95); q.rotation.y = (i ? -1 : 1) * 1.05; } });
    // público
    const cheer = s.shake > 1 || focus !== null ? 1 : .25; if (!s.calm || !frames) { seats.forEach((q, i) => { const j = s.calm ? 0 : Math.abs(Math.sin(s.now / 210 + q[3])) * .16 * cheer, a = Math.atan2(-q[0], -q[2]); dum.position.set(q[0], q[1] + j, q[2]); dum.rotation.set(0, a, 0); dum.scale.setScalar(q[4]); dum.updateMatrix(); crowd.setMatrixAt(i, dum.matrix); dum.position.y += .13 * q[4]; dum.updateMatrix(); pelts.setMatrixAt(i, dum.matrix); dum.position.set(q[0] - Math.sin(a) * .06, q[1] + j + .53 * q[4], q[2] - Math.cos(a) * .06); dum.rotation.x = -.25; dum.updateMatrix(); hairs.setMatrixAt(i, dum.matrix); for (const e of [0, 1]) { const o = e ? .075 : -.075; dum.position.set(q[0] + Math.cos(a) * o + Math.sin(a) * .19 * q[4], q[1] + j + .46 * q[4], q[2] - Math.sin(a) * o + Math.cos(a) * .19 * q[4]); dum.scale.setScalar(1); dum.updateMatrix(); eyes.setMatrixAt(i * 2 + e, dum.matrix); } }); hairs.instanceMatrix.needsUpdate = pelts.instanceMatrix.needsUpdate = crowd.instanceMatrix.needsUpdate = eyes.instanceMatrix.needsUpdate = true; }
    if (s.eff !== effKey || themeKey !== effTheme) { effKey = s.eff; effTheme = themeKey; const q = { lluvia: ['#bfe6ff', .06, 1], trueno: ['#bfe6ff', .06, 1], viento: ['#8fd16a', .1, 1], luna: ['#e3c9ff', .11, 1], ceniza: ['#8f8a88', .1, 1], helada: ['#e8fbff', .12, 1], lodo: ['#a5743f', .09, 1] }[s.eff]; if (q) { wm.color = C(q[0]); wm.size = q[1]; wm.opacity = q[2]; } else { const t = cur.n; wm.color = C({ nieve: '#ffffff', caverna: '#d9c2ff', crater: '#ff9a4a', selva: '#d8ff9a' }[t] || '#fff2c9'); wm.size = t === 'nieve' ? .12 : .07; wm.opacity = ['pradera', 'pantano'].includes(t) ? .45 : 1; } }
    if (s.eff === 'trueno' && !s.calm && Math.random() < s.raw / 5200) { flash.color = C('#cfe4ff'); flash.position.set((Math.random() - .5) * 6, 4, 1); flash.intensity = 4; }
    if (!s.calm) { const rain = s.eff === 'lluvia' || s.eff === 'trueno', gust = s.eff === 'viento' ? 3.2 * s.raw / 1000 : 0, dir = rain ? -9 : gust ? -.5 : cur.n === 'nieve' ? -.8 : cur.n === 'crater' ? .5 : .12; for (let i = 0; i < N; i++) { let y = wp[i * 3 + 1] + dir * s.raw / 1000; if (y < -.2) y = 6; if (y > 6) y = -.2; wp[i * 3 + 1] = y; wp[i * 3] += gust + Math.sin(s.now / 900 + i) * .002; if (wp[i * 3] > 7) wp[i * 3] = -7; } wg.attributes.position.needsUpdate = true; }
    // proyectiles
    flash.intensity = Math.max(0, flash.intensity - s.raw / 120);
    for (const q of s.shots) { let g = fly.get(q); if (!g) { g = shotMesh(q); fly.set(q, g); } const x = (q.x - s.mid) * px, y = (358 - q.y) * px; g.position.set(x, q.k === 'ola' ? 0 : y, .15); if (['arma', 'teja', 'bolas', 'petardo', 'roca'].includes(q.k)) g.rotation.z = -q.x / 28; if (q.k === 'fuego') { g.rotation.y = q.dir < 0 ? PI : 0; flash.color = C('#ff8a2b'); flash.position.set(x, y, .8); flash.intensity = 2.4; } }
    for (const [q, g] of fly) if (!s.shots.includes(q)) { if (q.k === 'petardo') { flash.position.copy(g.position); flash.intensity = 6; ring(g.position.x, 0, '#ff9d3c'); } scene.remove(g); fly.delete(q); }
    let n = 0; for (const q of s.parts) { if (n >= PN) break; if (q.z === undefined) { q.z = (Math.random() - .5) * 60; q.vz = (Math.random() - .5) * 240; } q.z += q.vz * s.dt / 1000; dum.position.set((q.x - s.mid) * px, Math.max(.03, (362 - q.y) * px), q.z * px); dum.rotation.set(q.x / 20, q.y / 20, 0); dum.scale.setScalar(Math.max(.001, q.r * q.l * px * 1.1)); dum.updateMatrix(); bitsM.setMatrixAt(n, dum.matrix); bitsM.setColorAt(n, colr(q.col)); n++; } bitsM.count = n; bitsM.instanceMatrix.needsUpdate = true; bitsM.instanceColor.needsUpdate = true;
    for (const m of [...rings]) { m.l += s.dt / 420; m.scale.setScalar(.2 + m.l * 2); m.material.opacity = 1 - m.l; if (m.l >= 1) { scene.remove(m); m.material.dispose(); rings.splice(rings.indexOf(m), 1); } }
    // cámara
    const e = Math.min(1, s.raw / 260), tan = Math.tan(cam.fov * PI / 360); zoom *= Math.exp(-s.raw / 420); intro = Math.max(0, intro - s.raw / 1100);
    let dist = Math.max(3.3 / (2 * tan), (aspect < 1.5 ? 5.7 : 6.5) / (2 * tan * aspect)), ang = s.calm ? .05 : Math.sin(s.now / 5200) * .13, act = s.pose.findIndex(p => p.swing > 0 || p.run); want.set(0, 1.12, 0);
    if (!s.calm) { if (act >= 0 && focus === null) { want.x = (s.xs[0] + s.xs[1]) / 2 * px * .55; dist *= .93; ang += act ? -.12 : .12; } if (focus !== null) { slow += s.raw; want.x = s.xs[focus] * px * .8; dist *= .8; ang += (focus ? -1 : 1) * Math.min(.55, slow / 2200); } dist *= 1 - zoom * .2; ang += intro * intro * .9; dist *= 1 + intro * .25; }
    look.lerp(want, e); orbit += (ang - orbit) * e; dist = cam.d = (cam.d || dist) + (dist - (cam.d || dist)) * Math.min(1, e * 1.6);
    const q = s.calm ? 0 : s.shake * .0035; cam.position.set(look.x + Math.sin(orbit) * dist + (Math.random() - .5) * q, look.y + .62 + dist * .09 + (Math.random() - .5) * q, Math.cos(orbit) * dist); cam.lookAt(look.x, look.y, 0);
    R.setScissorTest(false); R.setViewport(0, 0, gl.width, gl.height); R.render(scene, cam); frames++;
  }
  const v3 = new T.Vector3();
  function project(x, y) { v3.set(x * px, (358 - y) * px, .2).project(cam); return [(v3.x + 1) / 2, (1 - v3.y) / 2]; }

  // ---------- Iconos y retrato: se dibujan en una esquina del mismo lienzo y se copian ----------
  const mini = new T.Scene(), mcam = new T.PerspectiveCamera(28, 1, .1, 100), hold = new T.Group(); { const k = new T.DirectionalLight(0xffffff, .85); k.position.set(-3, 5, 6); mini.add(new T.HemisphereLight(0xffffff, C('#d9b79a'), .72), k, hold); }
  function snap(cv, w, h, n) { n = Math.min(n, gl.width, gl.height); R.setScissorTest(true); R.setScissor(0, 0, n, n); R.setViewport(0, 0, n, n); R.setClearColor(0, 0); R.clear(); R.render(mini, mcam); R.setScissorTest(false); const c = cv.getContext('2d'), k = Math.min(w, h); c.imageSmoothingQuality = 'high'; c.drawImage(gl, 0, gl.height - n, n, n, (w - k) / 2, (h - k) / 2, k, k); }
  function shot(cv, g, tilt, yaw) { while (hold.children.length) hold.remove(hold.children[0]); g.rotation.set(.12, yaw, tilt); const b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()), w = G(g); g.position.sub(c); w.scale.setScalar(1.85 / Math.max(z.x, z.y)); hold.add(w); hold.position.set(0, 0, 0); mcam.position.set(0, 0, 4.9); mcam.lookAt(0, 0, 0); cv.width = cv.height = 192; snap(cv, 192, 192, 256); hold.remove(w); }
  const memo = new Map();
  function cached(cv, key, fn) { let c = memo.get(key); if (!c) { c = document.createElement('canvas'); fn(c); if (gl.width >= 192) { memo.set(key, c); if (memo.size > 260) memo.delete(memo.keys().next().value); } } cv.width = cv.height = 192; cv.getContext('2d').drawImage(c, 0, 0); }
  function icon(cv, t) { cached(cv, t.s + t.k + t.c, c => { const col = COLS[t.c], z = '#c96a3f';
    if (t.s === 'arma') shot(c, weapon(t), -.6, .35); else if (t.s === 'cabeza') shot(c, hat(t.k, col), 0, .35); else if (t.s === 'torso') shot(c, garment(t.k, col), 0, .4); else if (t.s === 'escudo') shot(c, shield(t.k, col), 0, .45);
    else { const f = () => t.s === 'manos' ? hand(t, z) : boot(t, z); shot(c, G(at(f(), -13, 0, 0), at(f(), 13, 0, 0)), 0, .6); } }); }
  const petIcon = (cv, k) => cached(cv, 'pet' + k, c => shot(c, buildPet(k), 0, .85));
  let pm = null, pk = '';
  function portrait(cv, f, yaw, now) { const key = JSON.stringify([f.gear, f.clay, f.head, f.hair, f.hairC, f.beard, f.paint, f.cape]); if (key !== pk) { if (pm) freeFighter(pm); pm = buildFighter(f, -1); pm.bub.visible = pm.aura.visible = false; pk = key; }
    poseFighter(pm, { swing: 0, down: 0, run: 0, hurt: 0, jump: 0, lean: 0 }, now, false); while (hold.children.length) hold.remove(hold.children[0]); pm.root.rotation.y = yaw; pm.root.scale.setScalar(.0135); hold.add(pm.root); hold.position.set(0, -1, 0); mcam.position.set(0, .35, 5.1); mcam.lookAt(0, 0, 0);
    const c = cv.getContext('2d'), w = cv.width, h = cv.height; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#59c7c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9b872'; c.beginPath(); c.ellipse(w / 2, h * .9, h * .42, h * .075, 0, 0, 7); c.fill(); snap(cv, w, h, 640); hold.remove(pm.root); }

  // Lo que necesita la cueva para dibujar su propia escena con el mismo taller de piezas
  const kit = { T, R, gl, C, mat, mesh, geo, sp, cy, co, bx, to, la, rod, tube, rot, at, G, tint, paint, bump, glowTex, weapon, buildFighter, freeFighter, poseFighter, buildPet, aspect: () => aspect };
  return { kit, render, project, icon, petIcon, portrait, size, ring: (x, col) => ring(x * px, 0, col), burst: (x, col) => { flash.color = C(col); flash.position.set(x * px, 1.2, 1.4); flash.intensity = 4; }, kick: k => zoom = Math.max(zoom, k), focus: w => { focus = w; slow = 0; }, enter: () => intro = 1,
    lower() { if (low) return false; low = true; sun.shadow.mapSize.set(512, 512); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } return true; } };
}
