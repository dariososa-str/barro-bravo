'use strict';
// Jefes, subjefes y élites. Sin DOM ni Three.js. Usan las ayudas de criaturas.js y cueva.js.
// fases: lista de ataques por tramo de vida; al bajar de tramo se enfurecen y van más rápido. cria: [clave, cuántas a la vez].
// Rasgos: quieto no camina, frena sus golpes te hacen lento, sub subjefe (varios por mundo, sin guarida cerrada).
Object.assign(BICHO,{
 zarza:{n:'La Madre Zarza',hp:6.2,atk:1.35,v:0,r:1.6,cd:1.1,big:1,boss:1,quieto:1,frena:1,b:[1],cria:['brote',3],fases:[['corral','barrido','llama'],['lluvia','barrido','espiral','corral','llama']],col:['#c8284a','#4f8a3a'],t:'No camina, pero sus raíces sí. Sal del corral por el hueco antes de que se cierre.'},
 hidra:{n:'Tresfauces, la hidra',hp:6.8,atk:1.4,v:1.6,r:1.7,cd:1.1,big:1,boss:1,ven:1,b:[2],fases:[['abanico','tajos','barrido'],['entierra','abanico','lluvia','tajos'],['espiral','entierra','barrido','lluvia','tajos']],col:['#3f7a5a','#c8ff5a'],t:'Se hunde en el barro y sale bajo tus pies. Pégale cuando termine las tres mordidas.'},
 ventisca:{n:'Ventisca, la dragona blanca',hp:7.4,atk:1.25,v:2.3,r:1.6,cd:1.05,big:1,boss:1,frena:1,b:[3],fases:[['aliento','carga','lluvia'],['vuelo','onda','aliento','lluvia'],['vuelo','espiral','onda','barrido','carga']],col:['#dff2ff','#7fd0ff'],t:'Sus ondas dejan un anillo seguro: entra donde ya estalló. Si embiste una roca, queda mareada.'},
 bronce:{n:'El Coloso de Bronce',hp:7.8,atk:.95,v:1.6,r:1.6,cd:1,big:1,boss:1,b:[4],fases:[['tajos','onda','cruz'],['cruz','onda','carga','barrido'],['espiral','cruz','onda','tajos','barrido']],col:['#c98a3a','#ffd98a'],t:'La cruz de rayos se repite girada. Quédate entre dos brazos y muévete al siguiente hueco.'},
 ceniza:{n:'Ceniza, el señor del abismo',hp:7.6,atk:.8,v:2.6,r:1.3,cd:.95,big:1,boss:1,fuego:1,b:[5],cria:['diablillo',2],fases:[['lluvia','tajos','carga'],['llama','cruz','sombra','lluvia'],['espiral','sombra','cruz','tajos','onda','lluvia']],col:['#ff5a1f','#3a1a24'],t:'Aparece a tu lado y golpea en círculo. Rueda hacia afuera, no a través de él.'},
 rey:{n:'El Rey Hueco',riv:'final',hp:9,atk:.76,v:2.2,r:1.3,cd:.9,big:1,boss:1,b:[5],cria:['anima',2],fases:[['tajos','sombra','cruz'],['corral','espiral','onda','sombra','llama'],['cruz','corral','lluvia','espiral','onda','sombra','tajos']],col:['#8a5cff','#ffe08a'],t:'Usa todo lo que aprendiste de los otros seis. Guarda aliento: nunca hace un solo ataque.'},
 brote:{n:'Brote carnívoro',hp:.14,atk:.8,v:2.6,r:.36,cd:1.4,b:[1],mo:'acecha',at:['muerde'],col:['#4f8a3a','#c8284a'],t:'Nace de la Madre Zarza. Un golpe de zona los barre a todos.'},
 reinavispa:{n:'Reina Avispón',hp:3.6,atk:1.2,v:3.6,r:.8,cd:1.2,fly:1,big:1,sub:1,b:[0],cria:['avispa',3],fases:[['picada','abanico','llama'],['picada','picada','espinas','llama','abanico']],col:['#c04ae0','#ffd447'],t:'Subjefe. Llama a sus avispones: elimínalos primero o te rodean.'},
 viudamadre:{n:'La Viuda Madre',hp:4,atk:1.25,v:3,r:1,cd:1.2,frena:1,big:1,sub:1,b:[1],cria:['arana',3],fases:[['salto','lluvia','llama'],['corral','salto','lluvia','salto','llama']],col:['#a02a4a','#ffb0c8'],t:'Subjefe. Teje redes en el suelo que te frenan. No te quedes en los círculos.'},
 capitan:{n:'Capitán Ahogado',hp:3.7,atk:1.3,v:2.2,r:.8,cd:1.2,big:1,sub:1,b:[2],cria:['ahogado',2],fases:[['tajos','carga','aro'],['onda','tajos','llama','carga']],col:['#3f8a8a','#ffd98a'],t:'Subjefe. Golpea tres veces seguidas y después descansa: ese es tu momento.'},
 lobofiero:{n:'Colmillo Gris, el alfa',hp:3.8,atk:1.3,v:4.2,r:.85,cd:1.1,big:1,sub:1,b:[3],cria:['lobo',2],fases:[['salto','carga','grito'],['salto','salto','llama','carga','aro']],col:['#d9e6f2','#5a6a8a'],t:'Subjefe. Salta dos veces seguidas. Guarda aliento para el segundo.'},
 faraon:{n:'El Faraón sin Nombre',hp:4,atk:1.35,v:2,r:.8,cd:1.15,big:1,sub:1,b:[4],cria:['esqueleto',2],fases:[['abanico','sombra','tajos'],['espiral','llama','sombra','barrido']],col:['#ffd447','#2f5fb0'],t:'Subjefe. Se esfuma y sale a tu lado. Apártate en cuanto veas el círculo.'},
 yunque:{n:'Yunque, el cangrejo rey',hp:3.3,atk:1.1,v:2.4,r:1.2,cd:1.15,esc:1,big:1,sub:1,fuego:1,b:[5],fases:[['carga','onda','tajos'],['lluvia','onda','carga','tajos']],col:['#ff7a1f','#54464e'],t:'Subjefe. De frente casi no recibe daño. Hazlo chocar y pégale mareado.'}});

// ---------- Ataques de jefe. e.q: qué tan rápido (baja con cada fase) ----------
const linJ=(C,m,a,l,w,T,q=1)=>zona(C,{k:'linea',x:m.x,z:m.z,a,l,w,T,n:m.atk*q,m,fuego:BICHO[m.k].fuego,frena:BICHO[m.k].frena?1.4:0});
const cirJ=(C,m,x,z,r,T,q=1,o={})=>circ(C,m,x,z,r,T,q,{frena:BICHO[m.k].frena?1.4:0,...o});
Object.assign(ATAQ,{
 tajos:{d:4.2,f:(C,m,e)=>{const q=e.q||1,R=m.r+1;[-.55,.55,0].forEach((o,i)=>cirJ(C,m,m.x+Math.sin(e.a+o)*(R+i*.4),m.z+Math.cos(e.a+o)*(R+i*.4),R+i*.25,(.7+i*.38)*q,.85));m.dir=e.a;m.fijo=true;e.prepara(1.45*q,()=>{m.gol=.25})}},
 abanico:{d:12,f:(C,m,e)=>e.prepara(.65*(e.q||1),()=>{emit(C,'escupe',{x:m.x,z:m.z});const a=Math.atan2(e.h.x-m.x,e.h.z-m.z);for(let i=-3;i<4;i++)lanza(C,m,a+i*.26,6.2)})},
 barrido:{d:12,f:(C,m,e)=>{const q=e.q||1,s=m.pat%2?1:-1;for(let i=0;i<5;i++)linJ(C,m,e.a+(i-2)*.42*s,12,2,(.75+i*.24)*q,.9);m.dir=e.a;m.fijo=true;e.prepara(1.75*q,()=>{m.gol=.25})}},
 cruz:{d:12,f:(C,m,e)=>{const q=e.q||1;for(let j=0;j<2;j++)for(let i=0;i<4;i++)linJ(C,m,e.a+i*Math.PI/2+j*Math.PI/4,13,1.5,(.95+j*.95)*q,.8);m.fijo=true;e.prepara(1.9*q,()=>{m.gol=.25})}},
 onda:{d:10,f:(C,m,e)=>{const q=e.q||1;[[0,3.4],[3.4,6.4],[6.4,9.4]].forEach(([r0,r],i)=>zona(C,{k:'aro',x:m.x,z:m.z,r0,r,T:(.95+i*.6)*q,n:m.atk,m,frena:BICHO[m.k].frena?1.4:0}));m.fijo=true;e.prepara(1*q,()=>{m.gol=.25;emit(C,'temblor',{x:m.x,z:m.z})})}},
 lluvia:{d:14,f:(C,m,e)=>{const q=e.q||1,B=BICHO[m.k];emit(C,'escupe',{x:m.x,z:m.z});for(let i=0;i<9;i++){const a=rnd()*6.28,d=i<2?rnd()*1.2:2+rnd()*5;cirJ(C,m,e.h.x+Math.sin(a)*d,e.h.z+Math.cos(a)*d,1.45,(.95+i*.13)*q,.7,{roca:B.frena?0:1})}e.prepara(1*q,()=>{})}},
 // un anillo de golpes con un hueco: hay que salir antes del golpe del centro
 corral:{d:13,f:(C,m,e)=>{const q=e.q||1,a0=rnd()*6.28,x=e.h.x,z=e.h.z;for(let i=0;i<8;i++)cirJ(C,m,x+Math.sin(a0+i*.698)*3.7,z+Math.cos(a0+i*.698)*3.7,1.4,1.05*q,.7);cirJ(C,m,x,z,2.4,2*q,1.1);e.prepara(1.4*q,()=>{m.gol=.25})}},
 llama:{d:20,f:(C,m,e)=>{const c=BICHO[m.k].cria,r=C.R[m.room];if(!c)return;const n=C.mon.filter(o=>vivo(o)&&o!==m&&o.room===m.room&&near(o,m)<20).length;for(let i=n;i<c[1];i++){const[x,z]=cuevaLugar(C,r,1,3);cuevaMon(C,c[0],x,z,m.room,false).cria=1;emit(C,'esfuma',{x,z})}emit(C,'grito',{x:m.x,z:m.z});e.prepara(.7,()=>{})}},
 vuelo:{d:16,min:2,f:(C,m,e)=>{const T=1.05*(e.q||1);cirJ(C,m,e.h.x,e.h.z,3,T);const z=C.zon[C.zon.length-1];e.salta(e.h.x,e.h.z,T);z.x=m.ex;z.z=m.ez;m.cd=T+BICHO[m.k].cd}},
 carga:{d:13,min:2,f:(C,m,e)=>{const T=.9*(e.q||1);recta(C,m,e,14,m.r*1.8,T);e.prepara(T,()=>{m.st='embiste';m.t=1.55;m.pego=false;m.choq=true})}},
 espiral:{d:14,f:(C,m,e)=>e.prepara(.6,()=>{m.st='espiral';m.nr=22;m.t=0;m.an=m.dir})},
 sombra:{d:16,f:(C,m,e)=>{const h=e.h,a0=rnd()*6.28;emit(C,'esfuma',{x:m.x,z:m.z});for(let i=0;i<8;i++){const x=h.x+Math.sin(a0+i*.8)*2.5,z=h.z+Math.cos(a0+i*.8)*2.5;if(cuevaLibre(C,x,z,Math.min(m.r,.85))&&vista(C,{x,z},h)){m.x=x;m.z=z;break}}m.dir=Math.atan2(h.x-m.x,h.z-m.z);m.fijo=true;emit(C,'esfuma',{x:m.x,z:m.z});const T=.8*(e.q||1);cirJ(C,m,m.x,m.z,m.r+2.3,T);e.prepara(T,()=>{m.gol=.25})}}});
// Qué clase de rival es (RIVAL en balance.js; BICHO.riv o m.riv la fijan) o null si es una criatura común
const rivalDe=(C,m)=>{const B=BICHO[m.k];return RIVAL[m.riv||B.riv]||(m.eli?RIVAL.elite:B.sub?RIVAL.sub:!B.boss?null:C.campo?RIVAL.regional:C.tema&&C.tema.fijo>=MAXIMA?RIVAL.maxima:RIVAL.mazmorra)};
// Lo que se cura un rival por turno: en partes de su vida de antes de RIVAL y del grupo, para que tener más vida no lo haga curarse más
const rivalCura=(C,m,q)=>{const R=rivalDe(C,m);m.hp=Math.min(m.max,m.hp+(m.base||m.max)*q/(R?rivalVida(R,m.lvl):1))};
// Comida que suelta un jefe a medida que pierde vida: una porción cada tanto, para cada uno que participa
function rivalCarne(C,m){const R=rivalDe(C,m);if(!R||!R.carne)return;const n=Math.min(R.carne,Math.floor((1-m.hp/m.max)*(R.carne+1)+1e-9));while((m.carne||0)<n){m.carne=(m.carne||0)+1;for(const j of jugCobran(C,m))jugCon(C,j,()=>cuevaDrop(C,m.x,m.z,'carne',.15))}}
// Mecánicas propias de un encuentro, sin tocar jefeIA. MECANICA[criatura]={...}, todas opcionales:
//  fase(C,m,f): entró en la fase f; si devuelve true reemplaza lo que pasa siempre. paso(C,m,dt,e): en cada paso; si devuelve true ese paso no se mueve ni ataca.
//  vuelta(C,m): terminó una vuelta de ataques y empieza el respiro. herido(C,m,n): recibió n de daño. muere(C,m): cayó.
//  e: {d: distancia, a: ángulo, h: a quién mira, ir, mira, prepara, salta}. m.np: cuántos participan, para lo cooperativo. Los avisos van con zona, circ o recta y T segundos
const MECANICA={},mecanica=(C,m,q,...a)=>{const M=MECANICA[m.k];return M&&M[q]?M[q](C,m,...a):undefined};
// Terminó una vuelta de ataques (m.resp): descansa. Devuelve si lo hizo
function jefeDescansa(C,m){if(!m.resp)return false;const R=rivalDe(C,m);m.resp=false;m.cd=R?R.respiro:0;emit(C,'respiro',{x:m.x,z:m.z,i:m.i,T:m.cd});mecanica(C,m,'vuelta');return true}
function jefeIA(C,m,dt,e){const B=BICHO[m.k],F=B.fases,{d,a,v,ir,mira,h}=e,f=Math.min(F.length-1,Math.floor((1-m.hp/m.max)*F.length));
 if(f>(m.fase||0)){m.fase=f;m.cd=.7;m.pat=0;m.resp=false;m.pri=1+f*.15;emit(C,'rabia',{x:m.x,z:m.z,k:m.k});if(mecanica(C,m,'fase',f)===true)return;if(B.muda){selvaMuda(C,m);return}}
 if(mecanica(C,m,'paso',dt,e)===true)return;
 m.gol=Math.max(0,(m.gol||0)-dt);mira(B.boss?2.8:5);if(!B.quieto&&d>m.r+1.5){ir(a);m.mov=true}
 if(m.cd>0)return;const l=F[f];if(jefeDescansa(C,m))return;for(let i=0;i<l.length;i++){const k=l[(m.pat+i)%l.length],A=ATAQ[k],q=d-m.r;if(q<A.d&&d>=(A.min||0)&&(k!=='llama'||C.mon.filter(o=>o.cria&&vivo(o)&&o.room===m.room).length<B.cria[1])){const vu=Math.floor(m.pat/l.length);m.pat+=i+1;m.resp=Math.floor(m.pat/l.length)>vu;m.fijo=false;A.f(C,m,{...e,q:1-f*.1});return}}}

// ---------- Élites: una criatura común con uno a tres poderes ----------
const ELITE={
 veloz:{n:'Veloz',c:'#7fe8ff',d:'Corre y ataca más rápido.',ini:m=>{m.vel=1.35;m.pri=1.4}},
 gigante:{n:'Gigante',c:'#e8b06a',d:'Más grande y con mucha más vida.',ini:m=>{m.max=m.hp=Math.round(m.hp*1.5);m.tam*=1.25;m.r*=1.15}},
 vampiro:{n:'Vampiro',c:'#ff3a5a',d:'Se cura con cada golpe que acierta.'},
 helado:{n:'Helado',c:'#a8e4ff',d:'Sus golpes te frenan.'},
 volatil:{n:'Volátil',c:'#ff9a2e',d:'Explota al morir: aléjate.'},
 espinoso:{n:'Espinoso',c:'#8fd13a',d:'Pegarle de cerca lastima.'},
 petreo:{n:'Pétreo',c:'#b8b0a0',d:'Recibe un tercio menos de daño.'},
 invocador:{n:'Invocador',c:'#c79bff',d:'Llama a otros de su clase.'},
 igneo:{n:'Ígneo',c:'#ff5a1f',d:'Deja fuego por donde pasa.'},
 furioso:{n:'Furioso',c:'#ff2f4f',d:'Con poca vida pega mucho más.'},
 eterno:{n:'Eterno',c:'#6fe07a',d:'Se regenera si dejas de pegarle.'},
 tormenta:{n:'Tormenta',c:'#ffe45a',d:'Hace caer rayos donde estás.'}};
const eliN=lv=>1+(lv>=12)+(lv>=26),eliTiene=(m,k)=>!!m.eli&&m.eli.includes(k);
function criaElite(C,m,n=eliN(C.f)){const l=Object.keys(ELITE);m.eli=[];while(m.eli.length<n){const k=pick(l);if(!m.eli.includes(k))m.eli.push(k)}m.tam=1.3;m.max=m.hp=Math.round(m.hp*2.4*rivalVida(RIVAL.elite,m.lvl));m.atk*=1.15;m.r*=1.15;for(const k of m.eli)if(ELITE[k].ini)ELITE[k].ini(m);return m}
// Elige, a veces, a uno del grupo. Los lugares altos y las vueltas siguientes tienen más
function criaSortea(C,l,p){const c=l.filter(m=>!BICHO[m.k].big&&m.k!=='babosita');if(c.length&&rnd()<p)criaElite(C,pick(c))}
function eliPaso(C,m,h,dt){const T=k=>eliTiene(m,k);m.et=(m.et||0)+dt;
 if(T('eterno')&&C.t-(m.uh||0)>2.5&&m.hp<m.max)rivalCura(C,m,.03*dt);
 if(T('furioso')&&!m.fur&&m.hp<m.max*.4){m.fur=1;m.atk*=1.45;m.vel=(m.vel||1)*1.2;emit(C,'esfuma',{x:m.x,z:m.z})}
 if(T('igneo')&&m.mov&&C.t-(m.ui||0)>1){m.ui=C.t;circ(C,m,m.x,m.z,1.05,1.1,.5,{fuego:1})}
 if(T('tormenta')&&C.t-(m.ur||0)>4&&near(m,h)<11){m.ur=C.t;circ(C,m,h.x,h.z,1.5,1,.8,{rayo:1})}
 if(T('invocador')&&m.uv===undefined)m.uv=C.t-5;
 if(T('invocador')&&C.t-m.uv>8&&near(m,h)<11&&C.mon.filter(o=>o.cria===m.i&&vivo(o)).length<2){m.uv=C.t;const o=cuevaMon(C,m.k,m.x,m.z,m.room,false);o.cria=m.i;o.kx=5*m.side;emit(C,'esfuma',{x:m.x,z:m.z})}}
