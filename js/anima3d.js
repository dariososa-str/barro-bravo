'use strict';
// Movimiento de las personas: correr, golpes encadenados y una pose por hechizo.
// Cada cuadro se arma la pose a la que hay que llegar y cada hueso va hacia ella con un resorte sin rebote:
// nunca salta, aunque el luchador cambie de acción a mitad de un golpe.

// Pose de un hechizo: t torso, c cabeza, y altura de la cadera, l paso ('corte' o 'bajo').
// D e I (brazo derecho e izquierdo): [x, y, z, codo, inclinación final del arma (0 vertical, 1.5 hacia adelante)].
// d dura, m entre qué partes del gesto pasa de la pose a a la b. g: vuelta entera del cuerpo.
const GESTO = {
  torbellino: { d: .5, a: { t: [.1, .9, 0], D: [-1.2, -.6, -.6, -.2, 1.5], I: [-1, 0, .9, -.4], l: 'bajo' }, b: { t: [.12, -.4, 0], D: [-1.4, .3, -.5, -.1, 1.5], I: [-1.1, 0, 1.2, -.3], l: 'bajo' } },
  carga: { d: .55, a: { t: [.55, .7, 0], c: [-.35, -.5, 0], D: [.5, 0, -.45, -.5, -1.1], I: [-1.25, 0, -.35, -1.3] }, b: { t: [.35, -.8, 0], c: [-.2, .5, 0], D: [-1.3, -.3, -.1, -.15, 1.5], I: [-.3, 0, .7, -.7] }, m: [.6, .85] },
  grito: { d: .85, a: { t: [.45, 0, 0], c: [.35, 0, 0], D: [-.9, 0, .1, -1.7, 0], I: [-.9, 0, -.1, -1.7], y: -.12, l: 'bajo' }, b: { t: [-.32, 0, 0], c: [-.5, 0, 0], D: [-.7, 0, -1.35, -.5, -.3], I: [-.7, 0, 1.35, -.5], l: 'bajo' }, m: [.1, .3] },
  salto: { d: .85, a: { t: [-.3, 0, 0], D: [-2.9, 0, -.1, -.4, -.9], I: [-2.8, 0, .1, -.5] }, b: { t: [.65, 0, 0], c: [-.3, 0, 0], D: [-.75, 0, -.1, -.2, 2.1], I: [-.75, 0, .1, -.4], y: -.26, l: 'bajo' }, m: [.5, .62] },
  muro: { d: .8, a: { t: [-.05, -.4, 0], D: [-1.9, 0, -.5, -1, 0], I: [-.6, 0, .6, -1.4] }, b: { t: [.2, .45, 0], c: [-.1, -.35, 0], D: [-1.25, .2, -.05, -1, 0], I: [-1.35, -.1, -.35, -1.15], y: -.14, l: 'bajo' }, m: [.1, .3] },
  terremoto: { d: .85, a: { t: [-.32, 0, 0], c: [-.15, 0, 0], D: [-2.9, 0, -.1, -.4, -.9], I: [-2.8, 0, .1, -.5], y: .03 }, b: { t: [.7, 0, 0], c: [-.35, 0, 0], D: [-.7, 0, -.1, -.2, 2.2], I: [-.7, 0, .1, -.4], y: -.28, l: 'bajo' }, m: [.12, .3] },
  bola: { d: .6, a: { t: [-.12, -.75, 0], c: [0, .55, 0], D: [-1.7, 0, -.6, -1.4, -.6], I: [-1.4, 0, .25, -.2] }, b: { t: [.28, .55, 0], c: [-.15, -.4, 0], D: [-1.5, 0, -.05, -.05, 1.25], I: [.35, 0, .55, -.5], l: 'corte' }, m: [.08, .3] },
  nova: { d: .75, a: { t: [-.1, 0, 0], D: [-2.3, 0, -.25, -.5, 0], I: [-2, 0, .5, -.6], y: .03 }, b: { t: [.4, 0, 0], c: [-.1, 0, 0], D: [-.95, 0, -.25, -.35, 0], I: [-.35, 0, 1.35, -.2], y: -.24, l: 'bajo' }, m: [.08, .26] },
  parpadeo: { d: .5, a: { t: [.35, 0, 0], c: [.25, 0, 0], D: [-1, 0, .25, -1.7, 0], I: [-1, 0, -.25, -1.7], y: -.1 }, b: { t: [-.12, 0, 0], c: [-.15, 0, 0], D: [-.5, 0, -1.2, -.3, 0], I: [-.5, 0, 1.2, -.3] }, m: [.15, .45] },
  cadena: { d: .65, a: { t: [-.1, .6, 0], c: [0, -.5, 0], D: [-2.7, 0, -.35, -.3, 0], I: [-2.2, 0, .5, -1.5] }, b: { t: [.12, -.5, 0], c: [0, .4, 0], D: [-2.6, 0, -.4, -.3, .1], I: [-1.55, 0, .02, -.04], l: 'corte' }, m: [.06, .24] },
  ventisca: { d: .95, a: { t: [-.2, -.35, 0], c: [-.35, 0, 0], D: [-2.75, 0, -.1, -.35, 0], I: [-2.75, 0, .1, -.35], y: .03 }, b: { t: [-.05, .35, 0], c: [-.25, 0, 0], D: [-1.75, 0, -1.05, -.2, 0], I: [-1.75, 0, 1.05, -.2] }, m: [.15, .7] },
  meteoro: { d: 1.2, a: { t: [-.3, 0, 0], c: [-.5, 0, 0], D: [-3, 0, -.15, -.05, -.05], I: [-2.6, 0, .55, -.25], y: .04 }, b: { t: [.45, .2, 0], c: [-.2, 0, 0], D: [-1.2, 0, -.05, -.1, 1.35], I: [-.2, 0, .9, -.4], y: -.16, l: 'bajo' }, m: [.6, .78] },
  abanico: { d: .65, a: { t: [0, -.95, 0], c: [0, .85, 0], D: [-1.45, -.05, -.2, -2.1, -.4], I: [-1.5, .72, .1, -.04, 0], l: 'corte' }, b: { t: [.05, -.35, 0], c: [0, .3, 0], D: [-1.25, 0, -1.25, -.35, -.4], I: [-1.5, .4, .25, -.04, 0], l: 'corte' }, m: [.06, .3] },
  atras: { d: .5, a: { t: [-.25, -.75, 0], c: [.1, .7, 0], D: [-1.35, 0, -.9, -.8, -.4], I: [-1.4, .72, .1, -.04, 0] }, b: { t: [.3, -.2, 0], D: [-.4, 0, -.7, -.5, 0], I: [-.7, 0, .7, -.4, 0], y: -.16, l: 'bajo' }, m: [.6, .85] },
  trampa: { d: .7, a: { t: [.35, .2, 0], D: [-.6, 0, -.2, -1.2, 0], I: [.1, 0, .5, -.6, 0], y: -.12, l: 'bajo' }, b: { t: [.95, .15, 0], c: [-.4, 0, 0], D: [-1.05, 0, -.05, -.05, 1], I: [.35, 0, .6, -.5, 0], y: -.34, l: 'bajo' }, m: [.05, .28] },
  perforante: { d: .85, a: { t: [-.05, -.95, 0], c: [0, .9, 0], D: [-1.45, -.15, -.25, -2.25, -.4], I: [-1.5, .9, .1, -.02, 0], y: -.1, l: 'bajo' }, b: { t: [-.22, -.75, 0], c: [.1, .7, 0], D: [-1.3, -.3, -1.2, -.25, -.4], I: [-1.62, .75, .1, -.02, -.1], y: -.1, l: 'bajo' }, m: [.05, .16] },
  lluvia: { d: .8, a: { t: [-.35, -.7, 0], c: [-.25, .6, 0], D: [-2.2, 0, -.25, -1.9, -.4], I: [-2.35, .72, .1, -.04, -.9], l: 'corte' }, b: { t: [-.3, -.6, 0], c: [-.35, .5, 0], D: [-2, 0, -1, -.6, -.4], I: [-2.4, .7, .1, -.04, -.9], l: 'corte' }, m: [.12, .3] },
  halcon: { d: .8, a: { t: [.1, .3, 0], D: [-1.4, 0, .25, -1.9, 0], I: [-.3, 0, .4, -.6, 0] }, b: { t: [-.18, -.2, 0], c: [-.45, .1, 0], D: [-2.85, 0, -.35, -.08, .2], I: [-.2, 0, .55, -.4, 0] }, m: [.12, .35] },
  esqueletos: { d: .95, a: { t: [.5, 0, 0], c: [.1, 0, 0], D: [-.5, 0, -.35, -.3, .3], I: [-.5, 0, .35, -.3], y: -.18, l: 'bajo' }, b: { t: [-.22, 0, 0], c: [-.35, 0, 0], D: [-1.75, 0, -.85, -.5, 0], I: [-1.95, 0, .85, -.75], y: .02 }, m: [.1, .55] },
  lanza: { d: .6, a: { t: [-.15, .75, 0], c: [0, -.6, 0], D: [-.7, 0, -.6, -.7, 0], I: [-2.2, 0, .55, -1.4] }, b: { t: [.3, -.55, 0], c: [-.15, .45, 0], D: [.1, 0, -.7, -.6, 0], I: [-1.5, 0, -.1, -.04], l: 'corte' }, m: [.06, .26] },
  drenar: { d: .85, a: { t: [.18, -.45, 0], c: [0, .35, 0], D: [-.4, 0, -.6, -.9, 0], I: [-1.6, 0, .02, -.03], l: 'corte' }, b: { t: [-.18, .35, 0], c: [-.2, -.25, 0], D: [-.5, 0, -.7, -.9, 0], I: [-.75, 0, .15, -2.1] }, m: [.35, .7] },
  nube: { d: .75, a: { t: [.05, -.7, 0], c: [0, .5, 0], D: [-.5, 0, -.5, -.9, 0], I: [-1.2, 0, -.6, -1.2] }, b: { t: [.05, .6, 0], c: [0, -.4, 0], D: [-.5, 0, -.6, -.9, 0], I: [-1.45, 0, 1.15, -.1] }, m: [.05, .5] },
  estallido: { d: .7, a: { t: [-.15, 0, 0], D: [-1.7, 0, -.3, -.8, 0], I: [-1.6, 0, .75, -.2] }, b: { t: [.35, .2, 0], D: [-.95, 0, -.25, -.35, 0], I: [-1.35, 0, .1, -1.75], y: -.16, l: 'bajo' }, m: [.08, .24] },
  liche: { d: 1.1, a: { t: [.45, 0, 0], c: [.4, 0, 0], D: [-.8, 0, 0, -1.6, 0], I: [-.8, 0, 0, -1.6], y: -.16, l: 'bajo' }, b: { t: [-.38, 0, 0], c: [-.45, 0, 0], D: [-1.1, 0, -1.4, -.25, 0], I: [-1.1, 0, 1.4, -.25], y: .06 }, m: [.15, .45] },
  paso: { d: .5, a: { t: [.2, .7, 0], c: [0, -.5, 0], D: [.6, 0, -.3, -1.7, 1.4], I: [-1, 0, -.1, -1, 1] }, b: { t: [.45, -.6, 0], c: [-.2, .5, 0], D: [-1.55, 0, .1, -.05, 1.5], I: [.4, 0, .5, -.8, 1], y: -.12, l: 'corte' }, m: [.04, .22] },
  cuchillas: { d: .5, g: 1, a: { t: [.3, 0, 0], D: [-1, 0, .3, -1.6, 1.4], I: [-1, 0, -.3, -1.6, 1.4], y: -.1 }, b: { t: [.05, 0, 0], D: [-.35, 0, -1.5, -.05, 1.3], I: [-.35, 0, 1.5, -.05, 1.3], y: -.06, l: 'bajo' }, m: [.02, .25] },
  humo: { d: .6, a: { t: [-.12, 0, 0], D: [-2.7, 0, -.2, -.6, 0], I: [-.4, 0, .5, -1, 1] }, b: { t: [.75, 0, 0], c: [-.2, 0, 0], D: [-.6, 0, -.05, -.1, 1.5], I: [-1.3, 0, -.4, -1.6, 0], y: -.32, l: 'bajo' }, m: [.05, .25] },
  veneno: { d: .8, a: { t: [.15, 0, 0], c: [.25, 0, 0], D: [-1.25, 0, .5, -1.1, .2], I: [-1.25, 0, -.5, -1.1, .2] }, b: { t: [-.05, 0, 0], c: [-.05, 0, 0], D: [-1.1, 0, -.9, -.5, .9], I: [-1.1, 0, .9, -.5, .9], l: 'corte' }, m: [.3, .6] },
  senuelo: { d: .65, a: { t: [.15, 0, 0], c: [.2, 0, 0], D: [-1.05, 0, .42, -1.45, 0], I: [-1.05, 0, -.42, -1.45, 0], l: 'corte' }, b: { t: [-.1, .4, 0], D: [-.6, 0, -.9, -.7, 1], I: [-.6, 0, .9, -.7, 1], y: -.1, l: 'bajo' }, m: [.4, .65] },
  _: { d: .5, a: { t: [-.12, 0, 0], c: [-.2, 0, 0], D: [-2.45, 0, -.35, -.3, 0], I: [-2.2, 0, .45, -.35] }, b: { t: [.1, 0, 0], D: [-1.3, 0, -.4, -.5, .4], I: [-1.2, 0, .5, -.6] }, m: [.3, .7] },
};

function animaFigura({ PI, lerp, posa, POSE }) {
  const suave = (x, a, b) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, S = Math.sin, K = Math.cos;
  const HUESOS = ['torso', 'cabeza', 'brazoD', 'brazoI', 'anteD', 'anteI', 'manoD', 'manoI', 'piernaD', 'piernaI', 'pantD', 'pantI', 'cadera'];
  // El barrido del golpe: toma impulso un poco más atrás, cruza rápido y se pasa apenas antes de asentarse
  const barre = g => g < .3 ? -.12 * S(Math.max(0, g) / .3 * PI) : g < .54 ? 1.1 * suave(g, .3, .54) : 1 + .1 * (1 - suave(g, .54, .95));
  // e: { dt, corre, paso (m/s), golpe 0..1, n (0,1,2 de la cadena), hech y hechT (hechizo y segundos desde que salió),
  //      rueda 0..1, atras (la voltereta es de espaldas), caido 0..1, duele, aire, gira, vuela }
  function anima(f, t, e) { const h = f.h, k = f.k, dt = e.dt, on = e.golpe > 0, m = f.mov || (f.mov = { pre: {}, fase: 0, paso: 0, g: 1, n: 0, sin: 9 });
    if (dt === undefined) { m.paso = e.corre ? 1 : 0; m.sin = 9; } else { m.paso += ((e.corre ? 1 : 0) - m.paso) * (1 - Math.exp(-dt * 13)); m.fase += dt * Math.max(7, Math.min(14.5, (e.paso || 5) * 2.1)); }
    h.cadera.rotation.set(0, 0, 0); h.cadera.position.x = h.cadera.position.z = 0; posa(f, t, 0); let y = h.cadera.position.y; const c = m.paso, w = S(m.fase), v = K(m.fase);
    const mz = (b, X, Y, Z, p = 1) => { const r = h[b].rotation; r.set(lerp(r.x, X, p), lerp(r.y, Y, p), lerp(r.z, Z, p)); };
    // Correr: la rodilla se dobla al pasar la pierna, la cadera sube y baja y los hombros giran al revés que la cadera
    if (c > .004) { mz('piernaD', -w * .92 - .1, 0, -.05, c); mz('piernaI', w * .92 - .1, 0, .05, c); mz('pantD', .22 + 1.15 * Math.max(0, v) + .25 * Math.max(0, -w), 0, 0, c); mz('pantI', .22 + 1.15 * Math.max(0, -v) + .25 * Math.max(0, w), 0, 0, c); y -= (.02 + K(m.fase * 2) * -.035) * c; h.cadera.rotation.y = w * .13 * c; h.cadera.rotation.x = .06 * c; h.cadera.rotation.z = v * .035 * c;
      const P = POSE[k], T = h.torso.rotation; T.x += .2 * c; T.y = lerp(T.y, -w * .26, c); T.z = -v * .03 * c; h.cabeza.rotation.set(lerp(h.cabeza.rotation.x, -.17, c), lerp(h.cabeza.rotation.y, w * .13, c), 0); if (P) { h.brazoD.rotation.x += w * .5 * c; h.brazoI.rotation.x -= w * .85 * c; h.anteI.rotation.x -= (.35 + .25 * w) * c; h.anteD.rotation.x -= .12 * w * c; } }
    const paso = (p, s = 1) => { if (p <= 0) return; p *= 1 - c; mz('pierna' + (s > 0 ? 'D' : 'I'), -.6, 0, -.12 * s, p); mz('pierna' + (s > 0 ? 'I' : 'D'), .5, 0, .12 * s, p); mz('pant' + (s > 0 ? 'D' : 'I'), .62, 0, 0, p); mz('pant' + (s > 0 ? 'I' : 'D'), .2, 0, 0, p); y -= .07 * p; h.cadera.position.z += .06 * p; };
    const bajo = p => { p *= 1 - c; mz('piernaD', -.75, 0, -.32, p); mz('piernaI', -.45, 0, .34, p); mz('pantD', 1.15, 0, 0, p); mz('pantI', 1.05, 0, 0, p); };
    // ---------- Golpes: al terminar uno la pose queda sostenida un instante, así el siguiente sale desde ahí ----------
    if (on) { m.g = e.golpe; m.n = e.n; m.sin = 0; } else m.sin += dt || 0; if (e.rueda || e.caido) m.sin = 9;
    const W = on ? 1 : 1 - suave(m.sin, .07, .34), g = on ? m.g : 1; let gp = W;
    if (W > 0) { const s = m.n % 2 ? -1 : 1, H = m.n === 2, a = barre(g + .035), b = barre(g), d = barre(g - .035), tw = q => lerp(-1, 1, q) * s, cae = suave(g, .22, .5); // torso, brazo y mano, uno detrás del otro
      if (k === 'guerrero' || k === 'nigromante') {
        if (H) { mz('torso', lerp(-.36, .58, a), lerp(-.25, .1, a), 0, W); mz('brazoD', lerp(-2.95, -.78, b), 0, -.1, W); mz('brazoI', lerp(-2.85, -.75, b), 0, .1, W); mz('anteD', lerp(-.6, -.2, b), 0, 0, W); mz('anteI', lerp(-.75, -.4, b), 0, 0, W); mz('manoD', lerp(1.1, 2.7, d), 0, 0, W); mz('cabeza', lerp(.12, -.35, a), 0, 0, W); y += lerp(.03, -.1, cae) * W; paso(W * lerp(.35, 1, cae), 1); }
        else { mz('torso', .17, tw(a) * .86, -.07 * tw(a), W); mz('brazoD', -1.42 - .1 * S(b * PI), tw(b) * .42, -.12, W); mz('anteD', lerp(-.75, -.1, Math.min(1, b)), 0, 0, W); mz('manoD', 2.75, 0, tw(d) * .62, W); mz('brazoI', k === 'nigromante' ? -1.25 : -.45 + tw(a) * .35, 0, .5 + .15 * s * tw(a), W); mz('cabeza', -.08, -tw(a) * .68, 0, W); h.cadera.rotation.y += tw(a) * .22 * W; paso(W * lerp(.45, 1, cae), s); } }
      if (k === 'asesina') { const X = s > 0 ? 'D' : 'I', Y = s > 0 ? 'I' : 'D', q = s > 0 ? -1 : 1;
        if (H) { mz('torso', lerp(-.05, .55, a), 0, 0, W); for (const [Z, u] of [['D', -1], ['I', 1]]) { mz('brazo' + Z, lerp(-2.1, -1.1, b), 0, u * lerp(1.1, -.28, b), W); mz('ante' + Z, lerp(-1.1, -.12, b), 0, 0, W); mz('mano' + Z, lerp(1.6, 2.7, d), 0, 0, W); } mz('cabeza', lerp(0, -.35, a), 0, 0, W); y -= .08 * cae * W; }
        else { mz('torso', .3, lerp(.62, -.72, a) * -s, 0, W); mz('brazo' + X, lerp(.45, -1.55, b), 0, q * lerp(.35, .02, b), W); mz('ante' + X, lerp(-1.95, -.06, b), 0, 0, W); mz('mano' + X, 2.9, 0, 0, W); mz('brazo' + Y, lerp(-1.3, .3, a), 0, -q * .3, W); mz('ante' + Y, lerp(-.3, -1.75, a), 0, 0, W); mz('mano' + Y, 2.5, 0, 0, W); mz('cabeza', -.15, lerp(.62, -.72, a) * s * .8, 0, W); h.cadera.rotation.y += lerp(.2, -.24, a) * -s * W; }
        paso(W * lerp(.4, 1, cae), H ? 1 : s); }
      if (k === 'mago') { const u = H ? 1 : s;
        if (H) { mz('torso', lerp(-.25, .36, a), lerp(-.3, .2, a), 0, W); mz('brazoD', lerp(-2.85, -1.3, b), 0, -.15, W); mz('anteD', lerp(-.8, -.08, b), 0, 0, W); mz('manoD', lerp(.75, 1.95, d), 0, 0, W); mz('brazoI', lerp(-2.4, -.5, b), 0, lerp(.3, .95, b), W); mz('cabeza', lerp(-.2, -.2, a), 0, 0, W); }
        else { mz('torso', lerp(-.08, .22, a), lerp(-.62, .5, a) * u, 0, W); mz('brazoD', lerp(-1.75, -1.4, b), lerp(-.35, .22, b) * u, -.15, W); mz('anteD', lerp(-1.2, -.1, b), 0, 0, W); mz('manoD', lerp(.95, 1.9, d), 0, 0, W); mz('brazoI', lerp(-.5, -1.15, b), 0, lerp(.3, .55, b), W); mz('cabeza', -.08, -lerp(-.62, .5, a) * u * .75, 0, W); }
        mz('anteI', -.35, 0, 0, W); paso(W * lerp(.3, .8, cae), u); }
      if (k === 'arquero') { // tensa, suelta y va al carcaj; el brazo del arco no baja entre flecha y flecha
        const tira = suave(g, .04, .32) * (1 - suave(g, .42, .5)), sue = suave(g, .42, .5) * (1 - suave(g, .58, .72)), car = on ? suave(g, .58, .74) * (1 - suave(g, .84, 1)) : 0, H2 = H ? 1.25 : 1; mz('torso', -.05 * sue * H2, -.78, 0, W); mz('cabeza', 0, .72, 0, W); mz('brazoI', -1.5 - .1 * sue * H2, .72, .1, W); mz('anteI', -.04, 0, 0, W); mz('manoI', 1.52, 0, 0, W);
        mz('brazoD', lerp(lerp(-1.45, -1.3, sue), -2.75, car), lerp(.5, -.08, Math.min(1, tira * H2)) - .4 * sue, -.2 - .75 * sue, W); mz('anteD', lerp(lerp(lerp(-.7, -2.1, tira), -.7, sue), -2.2, car), 0, 0, W); mz('manoD', 3.1, 0, 0, W); paso(W * .85, 1); }
    }
    // ---------- Hechizos ----------
    const G = e.hech && e.hech !== 'danza' && (GESTO[e.hech] || GESTO._), ht = G ? e.hechT / G.d : 1; let gi = 0;
    if (ht < 1) { const p = (1 - suave(ht, .68, 1)) * (on ? 1 - suave(m.g, .05, .3) : 1), q = suave(ht, ...(G.m || [.1, .4])), P = POSE[k] || {}, A = G.a, B = G.b, x = (a, b, i) => lerp((a || [])[i] || 0, (b || a || [])[i] || 0, q);
      mz('torso', x(A.t, B.t, 0), x(A.t, B.t, 1), 0, p); mz('cabeza', x(A.c, B.c, 0), x(A.c, B.c, 1), 0, p);
      for (const L of ['D', 'I']) { const a = A[L], b = B[L], X = x(a, b, 0), co = x(a, b, 3), o = P['m' + L]; mz('brazo' + L, X, x(a, b, 1), x(a, b, 2), p); mz('ante' + L, co, 0, 0, p); if (o && a.length > 4) mz('mano' + L, x(a, b, 4) - X - co, o[1], o[2], p); }
      y += lerp(A.y || 0, B.y || 0, q) * p * (1 - c * .6); const pie = (n, p) => n === 'bajo' ? bajo(p) : n === 'corte' && paso(p, 1); pie(A.l, p * (1 - q)); pie(B.l, p * q); if (G.g) gi = suave(ht, 0, .62) * PI * 2 * G.g; }
    if (e.gira) { mz('torso', .12, 0, 0); mz('brazoD', -1.4, -.5, -.5); mz('anteD', -.1, 0, 0); mz('manoD', 2.9, 0, 0); mz('brazoI', -1.1, 0, 1.2); }
    if (e.duele) { mz('torso', -.38, .2, 0, .8); mz('cabeza', .35, 0, 0, .8); }
    if (e.aire) { mz('piernaD', -1.1, 0, -.15, .9); mz('piernaI', -.3, 0, .15, .9); mz('pantD', 1.5, 0, 0, .9); mz('pantI', 1.1, 0, 0, .9); }
    if (e.vuela && h.alas && h.alas.userData.D) { const u = h.alas.userData, w = .1 + S(t * (u.t === 'insecto' ? 34 : 9)) * .5; u.D.rotation.y = .28 + w; u.I.rotation.y = -.28 - w; }
    if (e.vuela && !on) { const p = e.vuela, b = S(t * 2.6) * .06; mz('torso', .42 * p + b, 0, 0); mz('cabeza', -.3 * p, 0, 0); mz('brazoD', .5 * p, 0, -.45 - b); mz('brazoI', .5 * p, 0, .45 + b); mz('piernaD', .5 * p + b, 0, -.06); mz('piernaI', .2 * p - b, 0, .06); mz('pantD', .55, 0, 0); mz('pantI', .85, 0, 0); }
    if (e.rueda) { const p = suave(e.rueda, 0, .07) * (1 - suave(e.rueda, .8, 1) * .75); for (const n of ['D', 'I']) { mz('pierna' + n, -1.9, 0, 0, p); mz('pant' + n, 2.1, 0, 0, p); mz('brazo' + n, -1.2, 0, n === 'D' ? .3 : -.3, p); mz('ante' + n, -1.7, 0, 0, p); } mz('torso', .75, 0, 0, p); mz('cabeza', .5, 0, 0, p); h.cadera.rotation.set(0, 0, 0); y = lerp(y, .52 + S(e.rueda * PI) * .18, p); }
    if (e.caido) { const p = suave(e.caido, 0, .8); mz('brazoD', -.3, 0, -1.3, p); mz('brazoI', -.2, 0, 1.4, p); mz('piernaD', -.25, 0, -.25, p); mz('piernaI', .1, 0, .3, p); mz('pantD', .6, 0, 0, p); mz('torso', 0, .15, 0, p); mz('cabeza', 0, .5, 0, p); y = lerp(y, .16, suave(e.caido, 0, .7)); }
    // ---------- Resortes: cada hueso conserva su velocidad al cambiar de pose ----------
    if (dt !== undefined) { const muelle = (o, i, x, w) => { const d = o[i] - x, u = o[i + 1], q = (u + w * d) * dt, ex = Math.exp(-w * dt); o[i + 1] = (u - w * q) * ex; return o[i] = x + (d + q) * ex; };
      const vo = e.rueda ? 45 + 30 * suave(e.rueda, 0, .15) : 0, rap = vo || (on ? 20 + 28 * suave(m.g, .05, .32) : ht < 1 ? 34 : 26), pier = vo || 32; // arranca blando y llega firme al impacto
      for (const b of HUESOS) { const r = h[b].rotation, o = m.pre[b], w = b[0] === 'p' || b === 'cadera' ? pier : rap; if (o) r.set(muelle(o, 0, r.x, w), muelle(o, 2, r.y, w), muelle(o, 4, r.z, w)); else m.pre[b] = [r.x, 0, r.y, 0, r.z, 0]; }
      const o = m.pre.y || (m.pre.y = [y, 0, h.cadera.position.z, 0]); y = muelle(o, 0, y, 30); h.cadera.position.z = muelle(o, 2, h.cadera.position.z, 24); }
    h.cadera.position.y = y; if (gi) h.cadera.rotation.y += gi;
    if (e.rueda) h.cadera.rotation.x += (e.rueda * .5 + suave(e.rueda, 0, 1) * .5) * PI * 2 * (e.atras ? -1 : 1); else if (e.caido) h.cadera.rotation.x -= 1.5 * suave(e.caido, 0, .7); }
  return anima;
}
