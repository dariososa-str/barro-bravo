'use strict';
// Acabado de la imagen y líquidos animados. makeLuz3D(kit) devuelve { calidad, blanco, dibuja, suelo, mascara, pide, avanza, deja, tiempo }.
// Brillo: las piezas que emiten luz llevan opacidad mayor que 1 (sin transparencia). El lienzo intermedio guarda ese sobrante en el canal alfa y de ahí sale el resplandor.
function makeLuz3D(K) {
  const { T, R, gl } = K, tiempo = { value: 0 }, puede = R.capabilities.isWebGL2 && !!R.getContext().getExtension('EXT_color_buffer_float');
  let nivel = 2, A = null, B = [], W = 0, H = 0;

  // ---------- Pasadas ----------
  const esc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), hoja = new T.Mesh(new T.PlaneGeometry(2, 2)); hoja.frustumCulled = false; esc.add(hoja);
  const pasa = (u, f) => new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f });
  const uB = { t: { value: null }, d: { value: new T.Vector2() } }, saca = pasa({ t: uB.t, d: uB.d }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec4 c=texture2D(t,v+d*vec2(i<2?-1.:1.,i==0||i==2?-1.:1.));s+=min(c.rgb,1.)*clamp(c.a-1.,0.,1.);}gl_FragColor=vec4(s*.25,1.);}');
  const borra = pasa({ t: uB.t, d: uB.d }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 s=texture2D(t,v).rgb*.227;s+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;s+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(s,1.);}');
  // Color final: resplandor, sombras frías y luces cálidas, contraste suave, color más vivo y bordes apenas oscuros
  const uF = { t: { value: null }, b0: { value: null }, b1: { value: null } }, junta = pasa(uF, `uniform sampler2D t,b0,b1;void main(){vec3 c=min(texture2D(t,v).rgb,1.);c+=(texture2D(b0,v).rgb*.4+texture2D(b1,v).rgb*.6)*(1.-c*.7);
 float l=dot(c,vec3(.3,.59,.11));c+=mix(vec3(-.018,-.006,.03),vec3(.022,.01,-.022),smoothstep(.12,.8,l));c=mix(c,c*c*(3.-2.*c),.3);l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.07);
 vec2 q=v-.5;c*=1.-smoothstep(.22,.62,dot(q,q)*1.25)*.42;gl_FragColor=vec4(c,1.);}`);
  const lienzo = (w, h, ms) => { const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, type: ms ? T.HalfFloatType : T.UnsignedByteType, depthBuffer: !!ms, stencilBuffer: false, generateMipmaps: false }, t = ms ? new T.WebGLMultisampleRenderTarget(w, h, o) : new T.WebGLRenderTarget(w, h, o); if (ms) { t.samples = Math.min(4, R.capabilities.maxSamples || 4); t.texture.encoding = T.sRGBEncoding; } return t; };
  function suelta() { if (A) A.dispose(); B.forEach(b => b.dispose()); A = null; B = []; W = H = 0; }
  function mide(w, h) { if (A && w === W && h === H) return; suelta(); W = w; H = h; A = lienzo(w, h, true); for (const d of [4, 4, 8, 8]) B.push(lienzo(Math.max(1, w / d | 0), Math.max(1, h / d | 0))); }
  const capa = (m, a, o, x, y) => { hoja.material = m; uB.t.value = a && a.texture; uB.d.value.set(x, y); R.setRenderTarget(o); R.render(esc, cam); };
  const activa = () => puede && nivel > 0;
  function calidad(q) { nivel = q.post; if (!activa()) suelta(); }
  // Dónde se dibuja la escena: hace falta para compilar los materiales con la salida correcta
  const blanco = () => { if (!activa()) return null; mide(gl.width, gl.height); return A; };
  function dibuja(escena, camara) {
    altK.value.set(sobre === null ? 0 : 1, sobre || 0); holgura = sobre === null ? 0 : 2; try { capas(escena, camara); } finally { altK.value.set(0, 0); holgura = 0; } }
  function capas(escena, camara) {
    R.info.autoReset = false; R.info.reset(); const a = blanco(); R.setRenderTarget(a); if (!a) { R.setViewport(0, 0, gl.width, gl.height); R.render(escena, camara); R.info.autoReset = true; return; }
    R.render(escena, camara); const [p, q, r, s] = B; capa(saca, a, p, 1 / W, 1 / H); capa(borra, p, q, 1 / p.width, 0); capa(borra, q, p, 0, 1 / p.height); capa(borra, p, r, 2 / r.width, 0); capa(borra, r, s, 0, 2 / s.height); capa(borra, s, r, 1.6 / r.width, 1.6 / r.height);
    uF.t.value = a.texture; uF.b0.value = p.texture; uF.b1.value = r.texture; hoja.material = junta; R.setRenderTarget(null); R.setViewport(0, 0, gl.width, gl.height); R.render(esc, cam); R.info.autoReset = true; }

  // ---------- Relieve ----------
  // Todos los materiales suben cada punto según el mapa de alturas de relieve.js. Se resta la altura bajo la cámara, así cámara y luces siguen trabajando a ras del suelo.
  // Las instancias suben enteras, para que un árbol en una ladera no se deforme; con defines.PEGADO siguen el suelo punto por punto.
  // Un material con onBeforeCompile propio debe llamar antes a T.Material.prototype.onBeforeCompile(s)
  const plana = new T.DataTexture(new Uint8Array([0]), 1, 1, T.LuminanceFormat), altT = { value: plana }, altK = { value: new T.Vector2() }, vista = { value: new T.Matrix4() }, vistaS = { value: null }, pisa = { value: new T.Vector3() }; let mapa = null, sobre = 0, holgura = 0; plana.needsUpdate = true;
  const ALZA = `uniform sampler2D altT;uniform vec2 altK;uniform mat4 altV;float alzaY=0.;float alza(vec2 p){return altK.x*(texture2D(altT,p/${(PN * CQ).toFixed(1)}).r*${RELE.toFixed(2)}-${RELB.toFixed(2)}-altK.y);}\n`;
  T.Material.prototype.onBeforeCompile = function (s) { if (s.uniforms.altT) return; s.uniforms.altT = altT; s.uniforms.altK = altK; s.uniforms.altV = this && this.isMeshDepthMaterial ? vistaS : vista;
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
  function terreno(B) { if (altT.value !== plana) altT.value.dispose(); const t = altT.value = new T.DataTexture(mapa = B, PN, PN, T.LuminanceFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; }
  const alto = (x, z) => sobre === null || !mapa ? 0 : relAlto(mapa, x, z) - sobre;
  // Antes de cada cuadro: x, z es lo que mira la cámara, o null bajo tierra; h, el luchador, que aplasta el pasto
  function relieve(x, z, camara, sol, h) { sobre = x === null || !mapa ? null : relAlto(mapa, x, z); vista.value = camara.matrixWorldInverse; vistaS.value = sol.shadow.camera.matrixWorldInverse; pisa.value.set(h.x, h.vuela ? 0 : 1, h.z); }

  // ---------- Líquidos ----------
  // Agua y lava van en el mismo material del suelo. Máscara: rojo dónde hay líquido, verde cuán lejos está la orilla, azul lo hondo.
  const vacia = (() => { const t = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, T.RGBAFormat); t.needsUpdate = true; return t; })();
  const ta = {}, taller = (k, w) => { const x = ta[k] || (ta[k] = document.createElement('canvas').getContext('2d')); if (x.canvas.width !== w) x.canvas.width = x.canvas.height = w; x.globalCompositeOperation = 'source-over'; x.imageSmoothingEnabled = true; return x; };
  function mascara(n, px, pinta) { // px: puntos por baldosa; pinta.todo(bola) y pinta.hondo(bola) dibujan con dos baldosas de margen para que las zonas encajen
    const M = Math.ceil(px * 2), N = n + M * 2, plano = (k, fn, col) => { const x = taller(k, N); x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.fillStyle = col; x.beginPath(); fn((a, b, r) => { const X = M + a * px, Y = M + b * px; x.moveTo(X + r * px, Y); x.arc(X, Y, r * px, 0, 7); }); x.fill(); return x.canvas; };
    const o = document.createElement('canvas'); o.width = o.height = n; const x = o.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'lighter'; x.drawImage(plano('a', pinta.todo, '#f00'), -M, -M); x.drawImage(plano('b', pinta.hondo, '#00f'), -M, -M);
    const v = plano('a', pinta.todo, '#0f0'), w = Math.round(N / px / .4), c = taller('c', w), D = px * .34; c.drawImage(v, 0, 0, w, w); for (const [a, b, k] of [[0, 0, .24], [1, 0, .12], [-1, 0, .12], [0, 1, .12], [0, -1, .12], [1, 1, .07], [-1, 1, .07], [1, -1, .07], [-1, -1, .07]]) { x.globalAlpha = k; x.drawImage(c.canvas, a * D - M, b * D - M, N, N); }
    const t = new T.CanvasTexture(o); t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t; }
  // Las máscaras se hacen de a una por cuadro, después de armar la zona: juntas daban tirones
  const cola = []; const pide = fn => { const u = { value: vacia, fn }; cola.push(u); return u; }, avanza = todas => { do { const u = cola.shift(); if (!u) return; if (u.fn) u.value = u.fn() || vacia; u.fn = null; } while (todas); }, deja = u => { u.fn = null; if (u.value !== vacia) u.value.dispose(); };
  const FUN = `uniform sampler2D masc;uniform float tiempo;varying vec2 vPiso;
 float az(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1.,0.)),f.x),mix(az(i+vec2(0.,1.)),az(i+vec2(1.,1.)),f.x),f.y);}
 float malla(vec2 p,float t){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),q=i+g;vec2 o=.5+.42*sin(t+6.283*vec2(az(q),az(q+17.3)));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}`;
  const AGUA = `vec3 lavaE=vec3(0.);float brilla=0.;
 {vec4 mk=texture2D(masc,vUv);float moj=smoothstep(.35,.65,mk.r);if(moj>.01){float t=tiempo;vec2 p=vPiso;vec3 base=diffuseColor.rgb;float on=ru(p*.9+t*.35)-.5,oril=mk.g+on*.1,hon=smoothstep(.35,.65,mk.b+on*.25);
 if(base.r>base.b*1.8&&base.r>base.g*1.25){ // lava: placas oscuras sobre un río encendido
  vec2 w=p*.5+vec2(ru(p*.45+t*.05),ru(p*.45-t*.04))*1.8;float f=malla(w,t*.18),v=ru(p*1.1-t*.2),gr=smoothstep(.2,.0,f-(v-.5)*.12),ri=ru(p*.7+vec2(t*.22,-t*.15))*.6+ru(p*1.9-t*.3)*.4;
  vec3 pla=mix(vec3(.05,.008,.006),vec3(.16,.022,.01),v),raj=mix(vec3(.75,.07,.005),vec3(1.,.36,.03),gr);vec3 cl=mix(pla,raj,gr);
  vec3 ho=mix(vec3(.62,.06,.004),vec3(1.,.25,.012),smoothstep(.3,.62,ri));ho=mix(ho,vec3(1.,.56,.1),smoothstep(.6,.8,ri+gr*.12));ho=mix(ho,pla*2.5,smoothstep(.36,.2,ri)*.7);
  lavaE=mix(cl,ho,hon);float bor=1.-smoothstep(.5,.6,oril);lavaE=mix(lavaE,vec3(1.,.4,.04),bor*.8);brilla=(mix(gr*.55,.22+.3*smoothstep(.5,.8,ri),hon)+bor*.3)*moj;lavaE*=moj;diffuseColor.rgb*=1.-moj;
 }else{vec3 cla=base*vec3(.92,1.,1.),osc=base*vec3(.16,.38,.55);vec3 c=mix(cla,osc,hon);vec2 z=p*.42+vec2(ru(p*.8+t*.2),ru(p*.8+9.-t*.17))*.9;float m=malla(z,t*.55),m2=malla(z*1.9+4.,-t*.5);
  c+=(vec3(.5,.62,.6)*(smoothstep(.2,.0,m)*.3+smoothstep(.07,.0,m)*.14)+smoothstep(.16,.0,m2)*.07)*mix(1.,.3,hon)*(.35+dot(base,vec3(.6)));c*=.93+.14*ru(p*.35+t*.12);
  float es=1.-smoothstep(.47,.55,oril+sin(t*1.1+on*5.)*.025),ph=fract(t*.16+ru(p*.12)*2.),an=.6+ph*.32,ola=smoothstep(.035,.0,abs(oril-an))*(1.-ph)*smoothstep(.3,.5,ru(p*1.4));c=mix(c,vec3(.86,.96,.95),clamp(es*.9+ola*.6,0.,1.));
  float ch=smoothstep(.93,.985,ru(p*3.6+vec2(t*.5,-t*.4))*(.72+.4*ru(p*.6-t*.2)));c+=ch*.45*(1.-es);diffuseColor.rgb=mix(base,c,moj);}}}`;
  // Las laderas que miran al sol se aclaran, las otras se oscurecen y se enfrían; las cimas quedan apenas más claras
  const LOMA = `{float cu=dot(vAlto.xz,vec2(-.77,.64)),es=clamp(cu*2.3,-.8,.5);vec3 so=mix(vec3(1.),vec3(.52,.6,.78),max(-es,0.)),lu=vec3(1.)+vec3(.62,.5,.24)*max(es,0.);float ba=smoothstep(.2,.42,length(vAlto.xz));diffuseColor.rgb*=mix(vec3(1.),vec3(.8,.72,.66),ba);diffuseColor.rgb*=so*lu*(.9+.15*smoothstep(.0,2.6,vAlto.y*2.));}
`;
  // Le agrega los líquidos al material de un suelo. masc: lo que devuelve pide()
  function suelo(m, masc) { m.onBeforeCompile = s => { T.Material.prototype.onBeforeCompile(s); s.uniforms.masc = masc; s.uniforms.tiempo = tiempo; s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec2 vPiso;varying vec3 vAlto;void main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vPiso=(modelMatrix*vec4(position,1.)).xz;vAlto=vec3(alza(vPiso-vec2(1.,0.))-alza(vPiso+vec2(1.,0.)),alza(vPiso)+altK.x*altK.y,alza(vPiso-vec2(0.,1.))-alza(vPiso+vec2(0.,1.)))*.5;');
      s.fragmentShader = 'varying vec3 vAlto;' + FUN + '\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + LOMA + AGUA).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=lavaE;').replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', 'gl_FragColor = vec4( outgoingLight, diffuseColor.a+brilla );'); }; m.customProgramCacheKey = () => 'suelo'; return m; }
  return { calidad, blanco, dibuja, suelo, mascara, pide, avanza, deja, tiempo, terreno, relieve, alto, pisa };
}
