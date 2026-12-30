'use strict';
// Acabado de la imagen, materiales pintados y líquidos animados. makeLuz3D(kit) devuelve { calidad, efecto, tono, blanco, dibuja, suelo, mascara, tipos, pide, avanza, deja, tiempo }.
// Color: los materiales calculan en lineal y sin tope; el lienzo intermedio guarda ese exceso y una sola función (TONO) lo lleva a la pantalla. Con post 0 esa misma función corre dentro de cada material.
// Brillo: las piezas que emiten luz llevan opacidad mayor que 1 (sin transparencia). El lienzo intermedio guarda ese sobrante en el canal alfa y de ahí sale el resplandor.
function makeLuz3D(K) {
  const { T, R, gl } = K, tiempo = { value: 0 }, puede = R.capabilities.isWebGL2 && !!R.getContext().getExtension('EXT_color_buffer_float');
  let nivel = 2, oclu = 0, A = null, O = null, P = null, B = [], W = 0, H = 0;

  // ---------- Pasadas ----------
  const esc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), hoja = new T.Mesh(new T.PlaneGeometry(2, 2)); hoja.frustumCulled = false; esc.add(hoja);
  const pasa = (u, f) => new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f });
  const uB = { t: { value: null }, d: { value: new T.Vector2() } }, saca = pasa({ t: uB.t, d: uB.d }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec4 c=texture2D(t,v+d*vec2(i<2?-1.:1.,i==0||i==2?-1.:1.));s+=min(c.rgb,1.)*clamp(c.a-1.,0.,1.);}gl_FragColor=vec4(s*.25,1.);}');
  const borra = pasa({ t: uB.t, d: uB.d }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 s=texture2D(t,v).rgb*.227;s+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;s+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(s,1.);}');
  // ---------- Color final ----------
  // La luz y el color de cada momento los pone tono(): exposición, saturación y tinte de sombras y luces
  const uT = { expo: { value: 1 }, satu: { value: 1 }, tinS: { value: new T.Vector3(1, 1, 1) }, tinL: { value: new T.Vector3(1, 1, 1) } };
  // Hasta 0,72 el color queda como fue pintado; lo más claro se comprime hacia el blanco sin quemarse ni cambiar de tinte. Después, sombras frías, luces cálidas y un contraste suave
  const TONO = `uniform float expo,satu;uniform vec3 tinS,tinL;
vec3 aSrgb(vec3 c){c=max(c,0.);return mix(pow(c,vec3(.41666))*1.055-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));}
vec3 aLineal(vec3 c){return mix(pow(max(c,0.)*.9478672986+.0521327014,vec3(2.4)),c*.0773993808,vec3(lessThanEqual(c,vec3(.04045))));}
vec3 tonal(vec3 c){c*=expo;float p=max(c.r,max(c.g,c.b));const float a=.72;if(p>a){float d=1.-a,q=1.-d*d/(p+d-a);vec3 k=mix(c,1.-d*d/(max(c,a)+d-a),step(a,c));c=mix(c*q/p,k,.65);c=mix(c,vec3(q),1.-1./(.07*(p-q)+1.));}
 float l=dot(c,vec3(.2126,.7152,.0722));c*=mix(tinS,tinL,smoothstep(.015,.42,l));c=mix(vec3(l),c,satu);c=aSrgb(c);return mix(c,c*c*(3.-2.*c),.24);}`;
  function tono(o) { uT.expo.value = o.expo; uT.satu.value = o.satu; uT.tinS.value.fromArray(o.som); uT.tinL.value.fromArray(o.luz); }
  // Resplandor, oclusión, color final, bordes apenas oscuros y un grano invisible que evita franjas en los degradados
  const uF = { t: { value: null }, b0: { value: null }, b1: { value: null }, ao: { value: null }, aoK: { value: 0 }, brK: { value: 1 }, ...uT }, junta = pasa(uF, `uniform sampler2D t,b0,b1,ao;uniform float aoK,brK;${TONO}
void main(){vec4 o=texture2D(t,v);vec3 c=aLineal(o.rgb);if(aoK>0.){float k=mix(1.,texture2D(ao,v).r,aoK*(1.-clamp(o.a-1.,0.,1.)));c*=mix(vec3(k),vec3(1.),vec3(.0,.03,.09)*(1.-k));}
 vec3 b=texture2D(b0,v).rgb*.42+texture2D(b1,v).rgb*.75;c+=b*b*1.15*brK;c=tonal(c);vec2 q=v-.5;c*=1.-smoothstep(.2,.66,dot(q,q)*1.25)*.34;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`);

  // ---------- Oclusión ambiental ----------
  // A media resolución, a partir de la profundidad: cuánto tapan a cada punto las cosas a menos de RADO unidades. Asienta casas, rocas, árboles y figuras en el suelo
  const uA = { z: { value: null }, pr: { value: new T.Vector4() }, tam: { value: new T.Vector2() }, n: { value: 8 } }, ZV = 'uniform sampler2D z;uniform vec4 pr;float hz(vec2 u){float d=textureLod(z,u,0.).r*2.-1.;return 2.*pr.z*pr.w/(pr.w+pr.z-d*(pr.w-pr.z));}';
  const mira = pasa(uA, `uniform vec2 tam;uniform float n;${ZV}vec3 pv(vec2 u){float h=hz(u);return vec3((u*2.-1.)*pr.xy*h,-h);}
void main(){vec3 p=pv(v);vec2 e=1./tam;if(-p.z>pr.w*.95){gl_FragColor=vec4(1.);return;}vec3 r=pv(v+vec2(e.x,0.))-p,l=p-pv(v-vec2(e.x,0.)),a=pv(v+vec2(0.,e.y))-p,b=p-pv(v-vec2(0.,e.y));
 vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(a.z)<abs(b.z)?a:b));float R=.62,g=mod(dot(floor(mod(gl_FragCoord.xy,4.)),vec2(1.,4.))*7.,16.)/16.*6.2832,s=0.;vec2 k=R/(-p.z*pr.xy)*.5;
 for(float i=0.;i<n;i++){float t=(i+.6)/n,an=g+i*2.39996;vec3 d=pv(v+vec2(cos(an),sin(an))*k*t)-p;float q=dot(d,d);s+=max(0.,dot(d,N)-.035)/(q+.03)*max(0.,1.-q/(R*R*1.6));}
 gl_FragColor=vec4(vec3(clamp(1.-s*.62/n,0.,1.)),1.);}`);
  const uL = { t: { value: null }, z: uA.z, pr: uA.pr, tam: uA.tam }, alisa = pasa(uL, `uniform sampler2D t;uniform vec2 tam;${ZV}void main(){float h=hz(v),s=0.,w=0.;for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec2 u=v+(vec2(float(x),float(y))-1.5)/tam;float k=max(.001,1.-abs(hz(u)-h)*2.2);s+=textureLod(t,u,0.).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`);
  const lienzo = (w, h, ms) => { const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, type: ms ? T.HalfFloatType : T.UnsignedByteType, depthBuffer: !!ms, stencilBuffer: false, generateMipmaps: false }, t = ms ? new T.WebGLMultisampleRenderTarget(w, h, o) : new T.WebGLRenderTarget(w, h, o); if (ms) { t.samples = Math.min(4, R.capabilities.maxSamples || 4); t.texture.encoding = T.sRGBEncoding; if (oclu) { t.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); t.depthTexture.minFilter = t.depthTexture.magFilter = T.NearestFilter; } } return t; };
  function suelta() { if (A) { if (A.depthTexture) A.depthTexture.dispose(); A.dispose(); } for (const b of [...B, O, P]) if (b) b.dispose(); A = O = P = null; B = []; W = H = 0; }
  function mide(w, h) { if (A && w === W && h === H) return; suelta(); W = w; H = h; A = lienzo(w, h, true); for (const d of [4, 4, 8, 8]) B.push(lienzo(Math.max(1, w / d | 0), Math.max(1, h / d | 0))); if (oclu) { O = lienzo(Math.max(1, w >> 1), Math.max(1, h >> 1)); P = lienzo(O.width, O.height); } }
  const capa = (m, a, o, x, y) => { hoja.material = m; uB.t.value = a && a.texture; uB.d.value.set(x, y); R.setRenderTarget(o); R.render(esc, cam); };
  const activa = () => puede && nivel > 0;
  // Lo que trae cada nivel está en CALQ (ui/calidad.js). efecto() apaga o prende uno solo, para comparar y medir
  let Q = {}; const fuera = {}, val = k => fuera[k] ? 0 : Q[k] || 0;
  function aplica() { const o = val('ao'); nivel = Q.post; if (!!o !== !!oclu) suelta(); oclu = o; uA.n.value = o; uF.aoK.value = o ? 1 : 0; uF.brK.value = fuera.brillo ? 0 : 1; U.pinK.value = val('pincel'); U.rimK.value = val('borde'); U.somK.value = Math.max(1, Q.filtro || 1); U.velaK.value = fuera.vela ? 0 : 1; U.brumK.value = fuera.niebla ? 0 : 1; if (!activa()) suelta(); }
  function calidad(q) { Q = q; aplica(); }
  function efecto(k, si) { fuera[k] = !si; aplica(); }
  // Dónde se dibuja la escena: hace falta para compilar los materiales con la salida correcta
  const blanco = () => { if (!activa()) return null; mide(gl.width, gl.height); return A; };
  function dibuja(escena, camara) {
    altK.value.set(sobre === null ? 0 : 1, sobre || 0); holgura = sobre === null ? 0 : 2; try { capas(escena, camara); } finally { altK.value.set(0, 0); holgura = 0; } }
  const fon = new T.Color();
  function capas(escena, camara) {
    R.info.autoReset = false; R.info.reset(); const a = blanco(), f = escena.background; fon.copy(f); f.convertLinearToSRGB(); R.setRenderTarget(a); U.tonoD.value = a ? 0 : 1;
    if (!a) { R.setViewport(0, 0, gl.width, gl.height); R.render(escena, camara); U.tonoD.value = 0; f.copy(fon); R.info.autoReset = true; return; }
    R.render(escena, camara); f.copy(fon); const [p, q, r, s] = B; capa(saca, a, p, 1 / W, 1 / H); capa(borra, p, q, 1 / p.width, 0); capa(borra, q, p, 0, 1 / p.height); capa(borra, p, r, 2 / r.width, 0); capa(borra, r, s, 0, 2 / s.height); capa(borra, s, r, 1.6 / r.width, 1.6 / r.height);
    if (oclu) { const t = Math.tan(camara.fov * Math.PI / 360); uA.z.value = a.depthTexture; uA.pr.value.set(t * camara.aspect, t, camara.near, camara.far); uA.tam.value.set(O.width, O.height); hoja.material = mira; R.setRenderTarget(O); R.render(esc, cam); uL.t.value = O.texture; hoja.material = alisa; R.setRenderTarget(P); R.render(esc, cam); uF.ao.value = P.texture; }
    uF.t.value = a.texture; uF.b0.value = p.texture; uF.b1.value = r.texture; hoja.material = junta; R.setRenderTarget(null); R.setViewport(0, 0, gl.width, gl.height); R.render(esc, cam); R.info.autoReset = true; }

  // ---------- Materiales pintados ----------
  // Todos los materiales comparten estos valores. pinK: fuerza de la pincelada; rimK: luz de silueta; somK: suavidad de la sombra; vela: agujero por el que se ve al luchador detrás de algo alto; musgo: cuánto verde crece sobre la piedra
  const pinT = (() => { const n = 256, D = new Uint8Array(n * n * 4), az = (x, y, q) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(q, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const ru = (x, y, a, b, q) => { const X = x / n * a, Y = y / n * b, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), h = (c, d) => az((c + a) % a, (d + b) % b, q); return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t; };
    const celda = (x, y, a, q) => { const X = x / n * a, Y = y / n * a, i = Math.floor(X), j = Math.floor(Y); let m = 9, p = 9; for (let d = -1; d < 2; d++) for (let c = -1; c < 2; c++) { const I = (i + c + a) % a, J = (j + d + a) % a, l = Math.hypot(i + c + .1 + az(I, J, q) * .8 - X, j + d + .1 + az(I, J, q + 1) * .8 - Y); if (l < m) { p = m; m = l; } else if (l < p) p = l; } return [m, p - m]; };
    // rojo: manchas grandes; verde: trazos a lo largo; azul: grietas entre piedras; alfa: hojas y guijarros
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, m = ru(x, y, 4, 4, 1) * .42 + ru(x, y, 9, 9, 2) * .3 + ru(x, y, 21, 21, 3) * .18 + ru(x, y, 50, 50, 4) * .1, t = ru(x, y, 34, 4, 5) * .45 + ru(x, y, 71, 9, 6) * .35 + ru(x, y, 120, 26, 7) * .2, g = celda(x + (ru(x, y, 24, 24, 8) - .5) * 14, y + (ru(x, y, 24, 24, 9) - .5) * 14, 7, 10)[1], h = celda(x, y, 22, 12)[0]; D[i] = 255 * Math.max(0, Math.min(1, (m - .5) * 1.7 + .5)); D[i + 1] = 255 * Math.max(0, Math.min(1, (t - .5) * 1.6 + .5)); D[i + 2] = 255 * Math.min(1, g * 3.2); D[i + 3] = 255 * Math.max(0, 1 - h * 1.25); }
    const t = new T.DataTexture(D, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; })();
  const U = { pinT: { value: pinT }, pinK: { value: 1 }, rimK: { value: 1 }, somK: { value: 2 }, tonoD: { value: 0 }, velaK: { value: 1 }, vela: { value: new T.Vector4(0, 0, 1, 0) }, musgo: { value: 0 }, brumK: { value: 1 }, heroe: { value: new T.Vector3() }, ...uT };
  const CH = T.ShaderChunk;
  // La niebla se mezcla en lineal y antes del color final; así el horizonte y el cielo quedan del mismo color
  CH.tonemapping_fragment = `#ifdef USE_FOG
 {float nk=brumK*smoothstep(fogNear,fogFar,fogDepth);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,nk);}
#endif
#ifdef PINTADO
 if(tonoD>.5)gl_FragColor.rgb=aLineal(tonal(gl_FragColor.rgb));
#endif`; CH.fog_fragment = '';
  // Sombra suave: promedio parejo de 2, 4 o 6 puntos de lado, con los bordes pesados por la fracción para que no se note la cuadrícula
  { const a = CH.shadowmap_pars_fragment, i = a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), j = a.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )'); if (R.capabilities.isWebGL2 && i > 0 && j > i) CH.shadowmap_pars_fragment = 'uniform float somK;\n' + a.slice(0, i) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
   vec2 su=shadowCoord.xy*shadowMapSize-.5,sf=fract(su);su=(floor(su)+.5)/shadowMapSize;shadow=0.;for(float y=-somK;y<=somK;y++){float wy=y==-somK?1.-sf.y:y==somK?sf.y:1.;for(float x=-somK;x<=somK;x++)shadow+=wy*(x==-somK?1.-sf.x:x==somK?sf.x:1.)*step(shadowCoord.z,unpackRGBAToDepth(textureLod(shadowMap,su+vec2(x,y)/shadowMapSize,0.)));}shadow/=4.*somK*somK;
  ` + a.slice(j); }
  const PINF = `#define PINTADO
uniform sampler2D pinT;uniform float pinK,rimK,tonoD,velaK,musgo,brumK;uniform vec4 vela;uniform vec3 heroe;varying vec3 vPin,vPnm;varying float vAlt;
${TONO}
vec4 tri(vec3 p,vec3 w){return texture2D(pinT,p.zy)*w.x+texture2D(pinT,p.xz)*w.y+texture2D(pinT,p.xy)*w.z;}
`;
  // Pincelada: manchas de color para todo, veta para madera, paja y cuero, grietas y musgo para la piedra, racimos para las hojas. El tipo sale del color de la pieza
  const PINC = `if(pinK>0.){vec3 d=diffuseColor.rgb,w=abs(vPnm);w=w*w*w;w/=w.x+w.y+w.z+1e-4;float mx=max(d.r,max(d.g,d.b))+1e-4,mn=min(d.r,min(d.g,d.b)),sa=(mx-mn)/mx,ve=smoothstep(.04,.3,(d.g-max(d.r*.94,d.b))/mx),gr=1.-smoothstep(.22,.5,sa),ca=smoothstep(.3,.65,(d.r-d.b)/mx)*(1.-ve);
#ifdef USE_INSTANCING
 float fu=pinK;vec4 a=tri(vPin*.31,w),b=tri(vPin*.83+.37,w);
#else
 float fu=pinK*FUERZA;vec4 a=tri(vPin*ESCALA,w),b=tri(vPin*ESCALA*2.7+.37,w);
#endif
 float ma=(a.r-.5)*.75+(b.r-.5)*.4;d*=1.+ma*fu*.75;d*=mix(vec3(1.),mix(vec3(.93,.97,1.09),vec3(1.06,1.01,.9),smoothstep(-.25,.25,ma)),fu*.8);
 d*=1.+(b.g-.5)*ca*fu*.95;d*=1.-(1.-smoothstep(.0,.3,a.b))*gr*fu*.4*step(.05,mx);d*=1.+(b.a-.42)*ve*fu*.55;
#ifdef USE_INSTANCING
 d=mix(d,vec3(.085,.115,.028)*(.7+b.r*.8),musgo*gr*fu*smoothstep(.35,.8,vPnm.y+(a.r-.5)*1.1)*.75*step(.08,mx));
#endif
 diffuseColor.rgb=d*mix(.66,1.,smoothstep(-.05,.62,vAlt));}
`;
  // Lo alto que queda entre la cámara y el luchador se abre con una trama, sin apagarse de golpe
  const VELA = `if(velaK*vela.w>0.&&vAlt>.55&&1./gl_FragCoord.w<vela.w){float q=length((gl_FragCoord.xy-vela.xy)*vec2(1.,.86))/vela.z;if(q<1.){vec2 g=floor(gl_FragCoord.xy),e=floor(g*.5);float m=fract(e.x*.5+e.y*e.y*.75)*.25+fract(g.x*.5+g.y*g.y*.75);if(m+.03>smoothstep(.42,1.,q)*.92+.08)discard;}}
`;
  const PINV = 'varying vec3 vPin,vPnm;varying float vAlt;\n', PINP = `
#if defined(USE_INSTANCING)
 {vec4 q=instanceMatrix*vec4(transformed,1.);vPin=(modelMatrix*q).xyz;vAlt=vPin.y;vPnm=normalize(mat3(instanceMatrix)*PNOR);}
#else
 vPin=PINL;vAlt=(modelMatrix*vec4(transformed,1.)).y;vPnm=PNOR;
#endif
`;
  // Se suma a cualquier material. Las figuras usan su propia medida, para que la textura no resbale al moverse; lo fijo usa la del mundo
  function pinta(s, solo) { const F = s.fragmentShader, no = /vNormal/.test(s.vertexShader); if (!F.includes('#include <tonemapping_fragment>')) return; Object.assign(s.uniforms, U);
    s.vertexShader = (PINV + s.vertexShader).replace('#include <project_vertex>', PINP.split('PNOR').join(no ? 'objectNormal' : 'vec3(0.,1.,0.)').replace('PINL', '\n#ifdef FIJO\n(modelMatrix*vec4(transformed,1.)).xyz\n#else\ntransformed\n#endif\n') + '#include <project_vertex>');
   const toon = F.includes('#define TOON') && !solo;
    s.fragmentShader = PINF + '#ifdef FIJO\n#define ESCALA .31\n#define FUERZA 1.\n#else\n#define ESCALA 1.15\n#define FUERZA .5\n#endif\n' + F.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n#if defined(USE_INSTANCING)||defined(FIJO)\n' + VELA + '#endif').replace('#include <color_fragment>', '#include <color_fragment>\n' + (toon ? PINC : '')); }

  // ---------- Relieve ----------
  // Todos los materiales suben cada punto según el mapa de alturas de relieve.js. Se resta la altura bajo la cámara, así cámara y luces siguen trabajando a ras del suelo.
  // Las instancias suben enteras, para que un árbol en una ladera no se deforme; con defines.PEGADO siguen el suelo punto por punto.
  // Un material con onBeforeCompile propio debe llamar antes a T.Material.prototype.onBeforeCompile(s)
  const plana = new T.DataTexture(new Uint8Array([0]), 1, 1, T.LuminanceFormat), altT = { value: plana }, altK = { value: new T.Vector2() }, vista = { value: new T.Matrix4() }, vistaS = { value: null }, pisa = { value: new T.Vector3() }; let mapa = null, sobre = 0, holgura = 0; plana.needsUpdate = true;
  const ALZA = `uniform sampler2D altT;uniform vec2 altK;uniform mat4 altV;float alzaY=0.;float alza(vec2 p){return altK.x*(texture2D(altT,p/${(PN * CQ).toFixed(1)}).r*${RELE.toFixed(2)}-${RELB.toFixed(2)}-altK.y);}\n`;
  T.Material.prototype.onBeforeCompile = function (s, solo) { if (s.uniforms.altT) return; if (!s.uniforms.pinT) pinta(s, solo === 'suelo'); s.uniforms.altT = altT; s.uniforms.altK = altK; s.uniforms.altV = this && this.isMeshDepthMaterial ? vistaS : vista;
    s.vertexShader = ALZA + s.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
 mvPosition=instanceMatrix*mvPosition;
#endif
#if defined(USE_INSTANCING)&&!defined(PEGADO)
 alzaY=alza((modelMatrix*instanceMatrix[3]).xz);
#else
 alzaY=alza((modelMatrix*mvPosition).xz);
#endif
 mvPosition=modelViewMatrix*mvPosition+altV*vec4(0.,alzaY,0.,0.);gl_Position=projectionMatrix*mvPosition;`).replace('#include <worldpos_vertex>', T.ShaderChunk.worldpos_vertex.replace('worldPosition = modelMatrix * worldPosition;', 'worldPosition = modelMatrix * worldPosition; worldPosition.y+=alzaY;')).replace('vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );', 'vec4 mvPosition=modelViewMatrix*vec4(0.,0.,0.,1.)+altV*vec4(0.,alza(modelMatrix[3].xz),0.,0.);'); };
  // Lo que sube o baja no debe desaparecer antes de tiempo en los bordes de la pantalla
  T.Frustum.prototype.intersectsSphere = function (e) { for (const p of this.planes) if (p.distanceToPoint(e.center) < -e.radius - holgura) return false; return true; };
  const ojo = new T.Vector3(), tmp = new T.Vector3();
  function terreno(B) { if (altT.value !== plana) altT.value.dispose(); const t = altT.value = new T.DataTexture(mapa = B, PN, PN, T.LuminanceFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; }
  const alto = (x, z) => sobre === null || !mapa ? 0 : relAlto(mapa, x, z) - sobre;
  // Antes de cada cuadro: x, z es lo que mira la cámara, o null bajo tierra; h, el luchador, que aplasta el pasto
  function relieve(x, z, camara, sol, h) { sobre = x === null || !mapa ? null : relAlto(mapa, x, z); vista.value = camara.matrixWorldInverse; vistaS.value = sol.shadow.camera.matrixWorldInverse; pisa.value.set(h.x, h.vuela ? 0 : 1, h.z); U.heroe.value.set(h.x, 0, h.z);
    ojo.set(h.x, 1 + (h.y || 0) + alto(h.x, h.z), h.z); const d = -tmp.copy(ojo).applyMatrix4(camara.matrixWorldInverse).z; tmp.copy(ojo).project(camara); const w = activa() && A ? A.width : gl.width, a = activa() && A ? A.height : gl.height; U.vela.value.set((tmp.x + 1) * .5 * w, (tmp.y + 1) * .5 * a, 1.75 / (d * Math.tan(camara.fov * Math.PI / 360)) * a * .5, d - 1.35); }

  // ---------- Líquidos ----------
  // Agua y lava van en el mismo material del suelo y salen de dos texturas distintas, para no confundir qué es con cómo se funde:
  // - máscara: solo formas suaves. Verde, cuán adentro del líquido está el punto (la orilla es 0,5); azul, cuán hondo es.
  // - tipo: un punto por baldosa, sacado del mapa (liqTipos en cueva.js). Color, el del agua de esa región; alfa, 1 si es lava. El color del suelo nunca decide.
  const vacia = (() => { const t = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, T.RGBAFormat); t.needsUpdate = true; return t; })();
  const ta = {}, taller = (k, w) => { const x = ta[k] || (ta[k] = document.createElement('canvas').getContext('2d')); if (x.canvas.width !== w) x.canvas.width = x.canvas.height = w; x.globalCompositeOperation = 'source-over'; x.imageSmoothingEnabled = true; return x; };
  function mascara(n, px, pinta, tipo) { // px: puntos por baldosa; pinta.todo(bola) y pinta.hondo(bola) dibujan con dos baldosas de margen para que las zonas encajen; tipo: lo que devuelve tipos()
    const M = Math.ceil(px * 2), N = n + M * 2, plano = (k, fn, col) => { const x = taller(k, N); x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.fillStyle = col; x.beginPath(); fn((a, b, r) => { const X = M + a * px, Y = M + b * px; x.moveTo(X + r * px, Y); x.arc(X, Y, r * px, 0, 7); }); x.fill(); return x.canvas; };
    const o = document.createElement('canvas'); o.width = o.height = n; const x = o.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'lighter'; const w = Math.round(N / px / .4);
    for (const [fn, col, d] of [[pinta.todo, '#0f0', .34], [pinta.hondo, '#00f', .46]]) { const c = taller('c', w), D = px * d; c.drawImage(plano('a', fn, col), 0, 0, w, w); for (const [a, b, k] of [[0, 0, .24], [1, 0, .12], [-1, 0, .12], [0, 1, .12], [0, -1, .12], [1, 1, .07], [-1, 1, .07], [1, -1, .07], [-1, -1, .07]]) { x.globalAlpha = k; x.drawImage(c.canvas, a * D - M, b * D - M, N, N); } }
    const t = new T.CanvasTexture(o); t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.tipo = tipo; return t; }
  // Textura de tipos de una zona de n baldosas de lado, con una de margen: k(a, b) es el líquido real (0, 1 agua, 2 lava) y color(a, b) el del agua ahí
  function tipos(n, x0, y0, k, color) { const w = n + 2, R = liqTipos(k, x0 - 1, y0 - 1, w, w), D = new Uint8Array(w * w * 4), c = new T.Color(); for (let i = 0; i < w * w; i++) { if (R[i] === 2) { D[i * 4 + 3] = 255; continue; } c.set(color(x0 - 1 + i % w, y0 - 1 + Math.floor(i / w))); D[i * 4] = c.r * 255; D[i * 4 + 1] = c.g * 255; D[i * 4 + 2] = c.b * 255; }
    const t = new T.DataTexture(D, w, w, T.RGBAFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; }
  // Las máscaras se hacen de a una por cuadro, después de armar la zona: juntas daban tirones
  const cola = []; const pide = fn => { const u = { value: vacia, fn, tipo: { value: vacia }, lado: { value: 1 } }; cola.push(u); return u; }, avanza = todas => { do { const u = cola.shift(); if (!u) return; if (u.fn) { u.value = u.fn() || vacia; u.tipo.value = u.value.tipo || vacia; u.lado.value = u.tipo.value.image.width; } u.fn = null; } while (todas); }, deja = u => { u.fn = null; for (const t of [u, u.tipo]) if (t.value !== vacia) { t.value.dispose(); t.value = vacia; } };
  const otono = { value: 0 };
  const FUN = `uniform sampler2D masc,liqT;uniform float liqN;uniform float tiempo;varying vec2 vPiso;
 float az(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1.,0.)),f.x),mix(az(i+vec2(0.,1.)),az(i+vec2(1.,1.)),f.x),f.y);}
 float malla(vec2 p,float t){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),q=i+g;vec2 o=.5+.42*sin(t+6.283*vec2(az(q),az(q+17.3)));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}`;
  // La orilla es una sola línea (oril = 0,5): de ahí salen el borde, la espuma y las olas, y por eso acompañan la misma curva
  const AGUA = `vec3 lavaE=vec3(0.);float brilla=0.;
 {vec4 mk=texture2D(masc,vUv);vec2 p=vPiso;float t=tiempo,oril=mk.g+(ru(p*1.7+3.)-.5)*.07,moj=smoothstep(.47,.53,oril);vec3 base=diffuseColor.rgb*mix(1.,.72,smoothstep(.36,.47,oril)); // la arena mojada se oscurece
 if(moj>.003){float on=ru(p*.9+t*.35)-.5;vec4 tip=texture2D(liqT,(vec2(vUv.x,1.-vUv.y)*(liqN-2.)+1.)/liqN);float esL=tip.a+(ru(p*2.3)-.5)*.3;
 if(esL>.5){ // lava: placas oscuras sobre un río encendido
  float hon=smoothstep(.35,.65,mk.b+on*.2);vec2 w=p*.5+vec2(ru(p*.45+t*.05),ru(p*.45-t*.04))*1.8;float f=malla(w,t*.18),v=ru(p*1.1-t*.2),gr=smoothstep(.2,.0,f-(v-.5)*.12),ri=ru(p*.7+vec2(t*.22,-t*.15))*.6+ru(p*1.9-t*.3)*.4;
  vec3 pla=mix(vec3(.05,.008,.006),vec3(.16,.022,.01),v),raj=mix(vec3(.75,.07,.005),vec3(1.,.36,.03),gr);vec3 cl=mix(pla,raj,gr);
  vec3 ho=mix(vec3(.62,.06,.004),vec3(1.,.25,.012),smoothstep(.3,.62,ri));ho=mix(ho,vec3(1.,.56,.1),smoothstep(.6,.8,ri+gr*.12));ho=mix(ho,pla*2.5,smoothstep(.36,.2,ri)*.7);
  lavaE=mix(cl,ho,hon);float bor=1.-smoothstep(.53,.61,oril),fri=smoothstep(.72,.5,esL)*step(tip.a,.98);lavaE=mix(lavaE,vec3(1.,.4,.04),bor*.8);lavaE=mix(lavaE,vec3(.03,.012,.012),fri);
  brilla=(mix(gr*.55,.22+.3*smoothstep(.5,.8,ri),hon)+bor*.3)*moj*(1.-fri);lavaE*=moj;base*=1.-moj;
 }else{vec3 col=mapTexelToLinear(vec4(tip.rgb/max(1.-tip.a,.05),1.)).rgb;float hon=smoothstep(.12,.88,mk.b+on*.12),baj=smoothstep(.5,.78,oril);
  vec3 cla=mix(mix(base,col,.55)*vec3(.72,.86,.86),col*vec3(.92,1.,1.),baj),osc=col*vec3(.16,.38,.55);vec3 c=mix(cla,osc,hon);vec2 z=p*.42+vec2(ru(p*.8+t*.2),ru(p*.8+9.-t*.17))*.9;float m=malla(z,t*.55),m2=malla(z*1.9+4.,-t*.5);
  c+=(vec3(.5,.62,.6)*(smoothstep(.2,.0,m)*.3+smoothstep(.07,.0,m)*.14)+smoothstep(.16,.0,m2)*.07)*mix(1.,.3,hon)*(.35+dot(col,vec3(.6)))*mix(.45,1.,baj);c*=.93+.14*ru(p*.35+t*.12);
  float es=smoothstep(.0,.03,.565+on*.03+sin(t*1.1+on*5.)*.012-oril),ph=fract(t*.16+ru(p*.12)*2.),an=.6+ph*.32,ola=smoothstep(.03,.0,abs(oril-an))*(1.-ph)*smoothstep(.3,.5,ru(p*1.4))*(1.-hon);c=mix(c,vec3(.86,.96,.95),clamp(es*.62+ola*.45,0.,1.));
  float ch=smoothstep(.93,.985,ru(p*3.6+vec2(t*.5,-t*.4))*(.72+.4*ru(p*.6-t*.2)));c+=ch*.45*(1.-es);c=mix(c,vec3(.035,.03,.035),smoothstep(.28,.5,esL)*step(.02,tip.a));base=mix(base,c,moj);}}
 diffuseColor.rgb=base;}`;
  // Las laderas que miran al sol se aclaran, las otras se oscurecen y se enfrían; las cimas quedan apenas más claras
  const LOMA = `{float cu=dot(vAlto.xz,vec2(-.77,.64)),es=clamp(cu*2.3,-.8,.5);vec3 so=mix(vec3(1.),vec3(.52,.6,.78),max(-es,0.)),lu=vec3(1.)+vec3(.62,.5,.24)*max(es,0.);float ba=smoothstep(.2,.42,length(vAlto.xz));diffuseColor.rgb*=mix(vec3(1.),vec3(.8,.72,.66),ba);diffuseColor.rgb*=so*lu*(.9+.15*smoothstep(.0,2.6,vAlto.y*2.));}
`;
  // El dibujo del suelo es de pocos puntos por baldosa: aquí se le rompen los bordes redondos y se le pintan hierba, tierra, piedritas y hojas caídas, con el detalle de la pantalla
  // Hoja pintada a pinceladas que se repite sin cortes. Rojo: hierba, briznas cortas en todas direcciones; verde: tierra apisonada con grava suelta
  const pasT = (() => { const n = 512, hace = fn => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); let q = 7; const az = () => { q = Math.imul(q ^ q >>> 15, 1 | q) + 0x6D2B79F5 | 0; const t = Math.imul(q ^ q >>> 13, 61 | q); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; x.fillStyle = '#808080'; x.fillRect(0, 0, n, n); x.lineCap = 'round'; fn(x, az, (a, b, m, f) => { for (const X of [0, -n, n]) for (const Y of [0, -n, n]) if (a + X > -m && a + X < n + m && b + Y > -m && b + Y < n + m) f(a + X, b + Y); }); return x.getImageData(0, 0, n, n).data; }, gr = v => { v = Math.max(0, Math.min(255, v | 0)); return `rgb(${v},${v},${v})`; };
    const A = hace((x, az, rep) => { for (let i = 0; i < 260; i++) { const r = 14 + az() * 34, v = 128 + (az() - .5) * 60; x.globalAlpha = .28; x.fillStyle = gr(v); rep(az() * n, az() * n, r, (a, b) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }); } for (let i = 0; i < 5200; i++) { const t = i / 5200, l = 6 + az() * 11, d = -Math.PI / 2 + (az() - .5) * 2.3, v = 70 + t * 105 + (az() - .5) * 60, g = (az() - .5) * 5, w = 1.1 + az() * 1.5; x.globalAlpha = .5; x.strokeStyle = gr(v); x.lineWidth = w; rep(az() * n, az() * n, 20, (a, b) => { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(d) * l * .5 + g, b + Math.sin(d) * l * .5, a + Math.cos(d) * l, b + Math.sin(d) * l); x.stroke(); }); } });
    const B = hace((x, az, rep) => { for (let i = 0; i < 900; i++) { const r = 5 + az() * 26, v = 128 + (az() - .5) * 58, e = .35 + az() * .5, g = (az() - .5) * .7; x.globalAlpha = .2; x.fillStyle = gr(v); rep(az() * n, az() * n, r, (a, b) => { x.beginPath(); x.ellipse(a, b, r, r * e, g, 0, 7); x.fill(); }); } for (let i = 0; i < 1500; i++) { x.globalAlpha = .4; x.fillStyle = gr(90 + az() * 90); rep(az() * n, az() * n, 3, (a, b) => x.fillRect(a, b, 1 + az() * 2, 1 + az())); } for (let i = 0; i < 95; i++) { const r = 2.5 + az() * az() * 7, e = .6 + az() * .3, g = az() * 3, v = 140 + az() * 45; rep(az() * n, az() * n, 14, (a, b) => { x.globalAlpha = .45; x.fillStyle = gr(48); x.beginPath(); x.ellipse(a + r * .3, b + r * .35, r * 1.12, r * e * 1.12, g, 0, 7); x.fill(); x.globalAlpha = .85; x.fillStyle = gr(v); x.beginPath(); x.ellipse(a, b, r, r * e, g, 0, 7); x.fill(); x.fillStyle = gr(v + 38); x.beginPath(); x.ellipse(a - r * .22, b - r * .22, r * .55, r * e * .5, g, 0, 7); x.fill(); }); } });
    const D = new Uint8Array(n * n * 4); for (let i = 0; i < D.length; i += 4) { D[i] = A[i]; D[i + 1] = B[i]; D[i + 3] = 255; } const t = new T.DataTexture(D, n, n, T.RGBAFormat); t.flipY = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; })();
  // El dibujo del suelo es de pocos puntos por baldosa: aquí se le rompen los bordes redondos y se le pintan hierba, tierra, grava y hojas caídas, con el detalle de la pantalla
  const TIERRA = `if(pinK>0.){vec2 p=vPiso;vec4 a=texture2D(pinT,p*.053),b=texture2D(pinT,p*.19+.4),c=texture2D(pinT,p*.47+.15);vec2 bo=min(vUv,1.-vUv),du=(vec2(a.r,b.r)-.5)*.034+(vec2(b.g,c.r)-.5)*.018,q=vec2(p.x,-p.y);float bk=smoothstep(.0,.03,min(bo.x,bo.y))*pinK;du*=bk;
 vec4 t1=texture2D(pasT,q*.17),t2=texture2D(pasT,vec2(q.x*.94+q.y*.34,q.y*.94-q.x*.34)*.117+.37);vec2 pe=(mix(t1.rg,t2.rg,smoothstep(.35,.65,b.r))-.5)*2.;
 vec3 d=mix(mapTexelToLinear(texture2D(map,vUv+du+vec2(pe.x,-pe.x)*.0035*bk)).rgb,mapTexelToLinear(texture2D(map,vUv+du*.45+(c.rg-.5)*.012*bk)).rgb,.4);
 float mx=max(d.r,max(d.g,d.b))+1e-4,ve=smoothstep(.0,.2,(d.g-max(d.r*.97,d.b))/mx),ag=smoothstep(.0,.2,(min(d.b,d.g)-d.r)/mx),ti=(1.-ve)*(1.-ag);
 float ma=(a.r-.5)*.8+(b.r-.5)*.5;d*=1.+ma*.55*pinK;d*=mix(vec3(1.),mix(vec3(.9,.99,1.05),vec3(1.1,1.,.84),smoothstep(-.3,.3,ma+(texture2D(pinT,p*.021).r-.5))),.75*pinK*(1.-ag));
 d*=1.+pe.x*.95*ve*pinK;d=mix(d,d*vec3(1.22,1.16,.88),smoothstep(.15,.6,pe.x)*ve*.6*pinK);d*=1.+pe.y*.62*ti*pinK;
 if(otono>0.){vec2 g=p*1.3,i=floor(g);float z=fract(sin(dot(i,vec2(12.98,78.23)))*43758.54);if(z<.1*otono*(1.-ag)){float an=z*171.;vec2 o=fract(g)-.5-(vec2(fract(z*913.),fract(z*517.))-.5)*.5;o=mat2(cos(an),-sin(an),sin(an),cos(an))*o;float r=length(o),t=atan(o.y,o.x),h=(.1+.05*fract(z*331.))*(.5+.5*pow(abs(cos(t*2.5)),1.4));float m=1.-smoothstep(h-.02,h+.012,r);d*=1.-.35*(1.-smoothstep(h,h+.06,length(o-vec2(.02,.03))));d=mix(d,mix(vec3(.26,.075,.02),vec3(.36,.18,.04),fract(z*77.))*(.8+b.r*.4),m*.9);}}
 diffuseColor.rgb*=d;}else{diffuseColor.rgb*=mapTexelToLinear(texture2D(map,vUv)).rgb;}
`;
  // Le agrega los líquidos al material de un suelo. masc: lo que devuelve pide()
  function suelo(m, masc) { m.onBeforeCompile = s => { T.Material.prototype.onBeforeCompile(s, 'suelo'); s.uniforms.masc = masc; s.uniforms.liqT = masc.tipo; s.uniforms.liqN = masc.lado; s.uniforms.tiempo = tiempo; s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vPiso;varying vec3 vAlto;void main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vPiso=(modelMatrix*vec4(position,1.)).xz;vAlto=vec3(alza(vPiso-vec2(1.,0.))-alza(vPiso+vec2(1.,0.)),alza(vPiso)+altK.x*altK.y,alza(vPiso-vec2(0.,1.))-alza(vPiso+vec2(0.,1.)))*.5;');
      s.uniforms.otono = otono; s.uniforms.pasT = { value: pasT }; s.fragmentShader = 'varying vec3 vAlto;uniform float otono;uniform sampler2D pasT;' + FUN + '\n' + s.fragmentShader.replace('#include <map_fragment>', TIERRA + LOMA + AGUA).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=lavaE;').replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', 'gl_FragColor = vec4( outgoingLight, diffuseColor.a+brilla );'); }; m.customProgramCacheKey = () => 'suelo'; return m; }
  return { calidad, efecto, tono, U, otono, blanco, dibuja, suelo, mascara, tipos, pide, avanza, deja, tiempo, terreno, relieve, alto, pisa };
}
