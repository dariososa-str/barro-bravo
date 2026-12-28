'use strict';
// El Bosque de Cristal: siempre de noche. Animales de luz, seres de cristal, hadas, sombras, la dragona Aurora, la Gruta Sin Luz y la luz que rebota. Sin DOM ni Three.js.
// Cristales de luz: props k 'lumbre', también en C.lum. on: segundos encendido (Infinity en la gruta, salvo donde está el jefe). Se encienden a golpes.
// Rasgos nuevos: sombra (débil cerca de un cristal encendido, dura en lo oscuro), refleja (devuelve disparos de frente).
Object.assign(BICHO,{
 ciervoluz:{n:'Ciervo de luna',hp:.95,atk:1.35,v:3.7,r:.75,cd:1.9,big:1,b:[7],w:.8,mo:'ronda',at:['embestida','aro'],col:['#7f9cff','#e8f6ff'],t:'Baja la cornamenta antes de embestir. Hazlo chocar contra un árbol.'},
 zorroluz:{n:'Zorro centella',hp:.3,atk:1.05,v:4.4,r:.42,cd:1.6,b:[7],w:1.7,mo:'ronda',at:['aparece','salto'],col:['#ffb45a','#fff3c8'],t:'Se vuelve luz y sale a tu espalda. Gira en cuanto desaparezca.'},
 loboluz:{n:'Lobo del alba',hp:.44,atk:1.15,v:4.2,r:.5,cd:1.6,b:[7],w:1.7,mo:'ronda',at:['salto','golpe'],col:['#6fd8e8','#f0fbff'],t:'Caza en grupo. Pelea con un árbol a tu espalda.'},
 polilla:{n:'Polilla lunar',hp:.34,atk:.85,v:3.1,r:.55,cd:2.1,fly:1,b:[7],w:1.5,mo:'lejos',at:['destello','escupe'],da:C=>{const h=C.h;h.slow=Math.max(h.slow||0,1);emit(C,'ciega',{x:h.x,z:h.z})},col:['#c9b8ff','#8ff0ff'],t:'Su destello te encandila. Sal del círculo antes de que abra las alas.'},
 prismon:{n:'Gólem de prisma',hp:1.8,atk:1.4,v:1.6,r:1,cd:1.8,big:1,refleja:1,b:[7],w:.6,mo:'acecha',at:['golpe','triluz','aro'],col:['#a88aff','#8fe8ff'],t:'Devuelve los disparos de frente. Rodéalo o usa golpes pesados.'},
 erizo:{n:'Erizo de vidrio',hp:.4,atk:1,v:2.8,r:.45,cd:2,b:[7],w:1.6,mo:'acecha',at:['esquirlas','embestida'],col:['#8fb8ff','#ff9ae8'],t:'Se hincha y suelta ocho esquirlas. Quédate entre dos.'},
 aranavidrio:{n:'Araña de vidrio',hp:.28,atk:1,v:3.7,r:.45,cd:1.5,b:[7],w:1.6,mo:'ronda',at:['salto','raices'],col:['#7fe8e0','#d8b8ff'],t:'Casi no se ve. Fíjate en los ojos.'},
 hada:{n:'Hada traviesa',hp:.2,atk:.75,v:3.8,r:.35,cd:2,fly:1,b:[7],w:1.6,mo:'lejos',at:['hechizo','escupe'],da:C=>{C.h.lio=1.6;emit(C,'lio',{x:C.h.x,z:C.h.z})},col:['#ff9ae8','#fff3a8'],t:'Si te hechiza, caminas al revés un momento. Es lo que más le divierte.'},
 farolero:{n:'Duende farolero',hp:.38,atk:1.05,v:3,r:.42,cd:1.9,b:[7],w:1.5,mo:'lejos',at:['farol','aparece'],col:['#5aa86a','#ffd447'],t:'Tira faroles que dejan fuego en el suelo. No lo pises.'},
 bailarin:{n:'Hongo bailarín',hp:.34,atk:.9,v:3.1,r:.45,cd:1.8,b:[7],w:1.4,mo:'brinca',at:['baile','salto'],col:['#ff6ac8','#8ff0ff'],t:'Cuando baila, los demás atacan más rápido. Córtale la música.'},
 acechador:{n:'Acechador nocturno',hp:.5,atk:1.25,v:3.9,r:.5,cd:1.6,sombra:1,b:[7],w:1.7,mo:'sigilo',at:['aparece','golpe'],col:['#2a2348','#ff5a8a'],t:'En lo oscuro casi no lo lastimas. Enciende un cristal y pelea a su lado.'},
 devoraluz:{n:'Devoraluces',hp:1.5,atk:1.3,v:2.3,r:.9,cd:1.8,sombra:1,big:1,b:[7],w:.6,mo:'acecha',at:['apaga','golpe'],col:['#1f1a38','#8a5cff'],t:'Se come la luz de los cristales. Vuelve a encenderlos en cuanto termine.'},
 umbra:{n:'Umbra',hp:.26,atk:.95,v:3.9,r:.42,cd:1.7,sombra:1,fly:1,b:[7],w:1.5,mo:'ronda',at:['picada','escupe'],col:['#3a2f5a','#c79bff'],t:'Una sombra con alas. La luz la deja lenta.'},
 reinahadas:{n:'Titania, la reina de las hadas',hp:3.8,atk:1,v:3.3,r:.8,cd:1.15,fly:1,big:1,sub:1,b:[7],cria:['hada',3],da:C=>{C.h.lio=1.4;emit(C,'lio',{x:C.h.x,z:C.h.z})},fases:[['hechizo','abanico','llama'],['sombra','hechizo','espiral','abanico','llama']],col:['#ff7ad8','#ffe98a'],t:'Subjefa. Sus círculos rosas te marean: sal de ellos antes que de cualquier otra cosa.'},
 prismamayor:{n:'El Prisma Viviente',hp:3.6,atk:1.15,v:1.8,r:1.15,cd:1.15,big:1,sub:1,refleja:1,b:[],fases:[['tajos','triluz','onda'],['prismas','triluz','tajos','onda']],col:['#a88aff','#ffd0ff'],t:'Guardián. Devuelve lo que le tiras de frente. Pégale de costado.'},
 nocturno:{n:'El Nocturno',hp:3.2,atk:1.2,v:3.1,r:.85,cd:1.1,big:1,sub:1,sombra:1,b:[],cria:['umbra',2],fases:[['apaga','sombra','tajos'],['sombra','apaga','abanico','tajos','llama']],col:['#1f1a38','#ff5a8a'],t:'Guardián. Apaga los cristales para volverse duro. Enciéndelos otra vez.'},
 eclipse:{n:'Eclipse, la Reina de la Noche',hp:6.6,atk:.95,v:2.7,r:1.3,cd:1.05,fly:1,big:1,boss:1,sombra:1,b:[],cria:['umbra',2],fases:[['apaga','abanico','sombra'],['vuelo','lluvia','apaga','sombra','llama'],['espiral','apaga','vuelo','corral','sombra','lluvia']],col:['#2a1f4a','#ffd98a'],t:'A oscuras recibe la mitad del daño. Golpea los cristales de su sala y quédate cerca de ellos.'},
 dragoncristal:{n:'Aurora, la dragona de cristal',hp:7.4,atk:.78,v:2.5,r:1.6,cd:1.05,fly:1,big:1,boss:1,muda:'dragonluz',b:[7],fases:[['soplo','coletazo','aire','prismas'],['aire','soplo','prismas','coletazo','cruz','aire','espiral']],col:['#8a7cff','#8ff0ff'],t:'Mientras vuela no la alcanzas: esquiva los rayos. Cuando cae en picada queda en el suelo, y ese es tu momento.'}});
for(const k of['polilla','hada','umbra','reinahadas','eclipse','dragoncristal'])BICHV.add(k);

// ---------- Cristales de luz ----------
const LUMR=5.5,LUMT=18; // hasta dónde llega la luz y cuánto dura encendido un cristal que se apaga solo
const enLuz=(C,p)=>C.lum.some(l=>l.on>0&&near(l,p)<LUMR);
const cristalPone=(C,x,z,room,fijo)=>{const l={k:'lumbre',x,z,room,r:.5,on:0,dur:fijo?Infinity:LUMT,c:ri(0,2)};C.props.push(l);C.lum.push(l);return l};
function cristalEnciende(C,l){if(l.k!=='lumbre')return malditaToca(C,l);if(l.on>l.dur-1)return;const era=l.on>0;l.on=l.dur;if(era)return;emit(C,'enciende',{x:l.x,z:l.z});for(const m of C.mon)if(vivo(m)&&BICHO[m.k].sombra&&!BICHO[m.k].boss&&!BICHO[m.k].sub&&m.st!=='duerme'&&alcanza(m)&&near(m,l)<LUMR){m.st='mareo';m.t=1;m.y=0}cristalAbre(C)}
// Golpear cerca de un cristal lo enciende
const cristalToca=(C,p,r)=>{for(const l of C.lum)if(near(l,p)<r)cristalEnciende(C,l)};
const cristalApaga=(C,p,r)=>{let n=0;for(const l of C.lum)if(l.on>0&&near(l,p)<r){l.on=0;n++;emit(C,'apagon',{x:l.x,z:l.z})}return n};
// Una puerta sellada con luz abre cuando todos los cristales de una de sus dos zonas están encendidos. Ya no vuelve a cerrar
function cristalAbre(C){for(const d of C.doors)if(d.k==='luz'&&d.shut&&d.entre.some(i=>{const l=C.lum.filter(l=>l.room===i);return l.length&&l.every(l=>l.on>0)})){d.shut=false;emit(C,'sello',{x:d.x,z:d.z})}}
function cristalPaso(C,dt){for(const l of C.lum)if(l.on>0){l.on-=dt;if(!(l.on>0)){l.on=0;emit(C,'apagon',{x:l.x,z:l.z,solo:1})}}
 for(const d of C.doors)if(d.k==='luz'&&d.shut&&jugDist(C,d)<2.4&&!(d.msg>C.t)){d.msg=C.t+5;emit(C,'sellada',{x:d.x,z:d.z})}}
// Reparte los cristales de una zona de la gruta, separados entre sí
function cristalLlena(C,r){if(r.k==='secreto')return;const n=r.k==='jefe'?5:r.k==='tesoro'||r.k==='santuario'?1:r.ra>5?3:2,l=[];
 for(let t=0;t<90&&l.length<n;t++){const[x,z]=cuevaLugar(C,r,.8);if(Math.hypot(x-r.x,z-r.z)<2.2||t<60&&l.some(p=>Math.hypot(p.x-x,p.z-z)<4.5)||C.props.some(p=>Math.hypot(p.x-x,p.z-z)<1.5))continue;l.push(cristalPone(C,x,z,r.i,r.k!=='jefe'))}
 if(!l.length)cristalPone(C,r.x+1.4,r.z,r.i,r.k!=='jefe')}
// Puertas selladas: los tesoros y los santuarios
const cristalSella=(C,puerta)=>{for(const e of C.E)for(const[i,p]of[[e.a,e.pa],[e.b,e.pb]])if(['tesoro','santuario'].includes(C.R[i].k)&&e.k==='libre'){puerta(p,'luz',-1);C.doors[C.doors.length-1].entre=[e.a,e.b]}};
// En el mundo: dos o tres cristales en cada lugar del bosque
function cristalCampo(C){for(const r of C.R){if(r.b!==7||!r.m)continue;const E=[[1.6,1.6],[r.w-1.6,r.h-1.6],[r.w-1.6,1.6],[1.6,r.h-1.6]].slice(0,r.cap?4:2+(r.i%2));for(const[a,b]of E){const x=(r.x0+a)*CQ,z=(r.y0+b)*CQ;if(cuevaLibre(C,x,z,.5)&&!aguaEn(C,x,z))cristalPone(C,x,z,r.i,false)}}}
// Cuánto daño recibe una criatura de sombra según dónde está parada
const cristalSombra=(C,m)=>{const B=BICHO[m.k];return enLuz(C,m)?B.boss||B.sub?1.15:1.4:B.boss||B.sub?.5:.6};

// ---------- Ataques ----------
const rayoJ=(C,m,x,z,a,l,w,T,q=.85)=>zona(C,{k:'linea',x,z,a,l,w,T,n:m.atk*q,m,luz:1});
Object.assign(ATAQ,{
 destello:{d:6,f:(C,m,e)=>{circ(C,m,m.x,m.z,3.6,.95,.6,{luz:1});m.fijo=true;e.prepara(.95,()=>{m.gol=.25})}},
 hechizo:{d:12,f:(C,m,e)=>{const h=e.h,q=e.q||1;circ(C,m,h.x,h.z,1.6,.9*q,.55,{hada:1});if(BICHO[m.k].sub)for(let i=0;i<4;i++){const a=i*1.57+rnd();circ(C,m,h.x+Math.sin(a)*3.2,h.z+Math.cos(a)*3.2,1.5,(1.15+i*.12)*q,.55,{hada:1})}e.prepara(.7*q,()=>{m.gol=.25})}},
 triluz:{d:9,f:(C,m,e)=>{const q=e.q||1;for(let i=-1;i<2;i++)rayoJ(C,m,m.x,m.z,e.a+i*.5,9,1.2,(.85+Math.abs(i)*.3)*q);m.dir=e.a;m.fijo=true;e.prepara(1.2*q,()=>{m.gol=.25})}},
 esquirlas:{d:5.5,f:(C,m,e)=>e.prepara(.7,()=>{m.gol=.25;emit(C,'escupe',{x:m.x,z:m.z});for(let i=0;i<8;i++)obTiro(C,m,m.dir+(i+.5)*Math.PI/4,7,'esquirla',.7)})},
 farol:{d:9,min:2,f:(C,m,e)=>{const x=e.h.x+(e.h.ix||0)*.4,z=e.h.z+(e.h.iz||0)*.4;obCae(C,m,x,z,1.3,.9,.8,'farol',{luz:1});selvaCharco(C,m,x,z,1.3,1.05,3,.45,{fuego:1});e.prepara(.55,()=>{m.gol=.25})}},
 baile:{d:7,f:(C,m,e)=>{circ(C,m,m.x,m.z,2.2,.8,.8);e.prepara(.8,()=>{m.gol=.25;emit(C,'baile',{x:m.x,z:m.z});for(const o of C.mon)if(o!==m&&vivo(o)&&o.room===m.room&&near(o,m)<8){o.cd=Math.min(o.cd,.4);o.hp=Math.min(o.max,o.hp+o.max*.04)}})}},
 apaga:{d:14,f:(C,m,e)=>{const B=BICHO[m.k],R=B.big?9:6,q=e.q||1;if(!C.lum.some(l=>l.on>0&&near(l,m)<R))return ATAQ[B.boss||B.sub?'abanico':e.d<m.r+2?'golpe':'escupe'].f(C,m,e);circ(C,m,m.x,m.z,m.r+2.4,1.1*q,.9);m.fijo=true;e.prepara(1.1*q,()=>{m.gol=.25;emit(C,'grito',{x:m.x,z:m.z});cristalApaga(C,m,R)})}},
 // Aurora
 soplo:{d:14,f:(C,m,e)=>{const q=e.q||1,s=m.pat%2?1:-1;for(let i=0;i<6;i++)rayoJ(C,m,m.x,m.z,e.a+(i-2.5)*.34*s,14,1.9,(.8+i*.17)*q,.85);m.dir=e.a;m.fijo=true;e.prepara(1.8*q,()=>{m.gol=.3})}},
 coletazo:{d:6,f:(C,m,e)=>{const q=e.q||1;circ(C,m,m.x,m.z,m.r+3,.95*q,1);m.fijo=true;e.prepara(.95*q,()=>{m.gol=.25;emit(C,'temblor',{x:m.x,z:m.z,chico:1});for(let i=0;i<10;i++)obTiro(C,m,m.dir+i*.628,6.5,'esquirla',.6)})}},
 prismas:{d:16,f:(C,m,e)=>{const q=e.q||1,h=e.h,g=rnd()<.5?0:Math.PI/4;for(let i=0;i<4;i++){const a=i*1.57+rnd(),d=i?3+rnd()*2.5:0,x=h.x+Math.sin(a)*d,z=h.z+Math.cos(a)*d;if(cuevaMuro(C,x,z))continue;obCae(C,m,x,z,1.3,(.9+i*.1)*q,.8,'prisma');for(let j=0;j<4;j++)rayoJ(C,m,x,z,g+j*Math.PI/2,5.5,.9,(1.9+i*.12)*q,.75)}e.prepara(1.3*q,()=>{m.gol=.25})}},
 aire:{d:30,f:(C,m,e)=>{m.st='dragon';m.fa=0;m.t=m.T=.8;m.nb=m.forma?5:4;m.up=true;const r=C.R[m.room];m.an=Math.atan2(m.x-r.x,m.z-r.z);emit(C,'despega',{x:m.x,z:m.z})}}});

// ---------- Aurora en el aire: sube, da vueltas tirando rayos, marca una línea y cae ----------
const AURY=3.4;
function cristalEstado(C,m,h){const r=C.R[m.room],dt=C.dtm,mir=()=>{m.dir+=giro(m.dir,Math.atan2(h.x-m.x,h.z-m.z))*Math.min(1,dt*5)};
 if(m.fa===0){m.y=AURY*(1-Math.max(0,m.t)/m.T);if(m.t<=0){m.fa=1;m.t=.5}return}
 if(m.fa===1){m.y=AURY;m.an+=dt*.8*m.side;const x=r.x+Math.sin(m.an)*7,z=r.z+Math.cos(m.an)*7,k=Math.min(1,dt*2.2);m.x+=(x-m.x)*k;m.z+=(z-m.z)*k;mir();if(m.t>0)return;
  if(m.nb-->0){const a=Math.atan2(h.x+(h.ix||0)*.35-m.x,h.z+(h.iz||0)*.35-m.z),l=near(m,h)+5;for(const o of m.forma?[-.22,.22]:[0])rayoJ(C,m,m.x,m.z,a+o,l,1.9,.8,.8);m.gol=.3;m.t=m.forma?.85:1.05;return}
  const d=near(m,h),a=Math.atan2(h.x-m.x,h.z-m.z);let q=d+4;while(q>0&&!cuevaLibre(C,m.x+Math.sin(a)*q,m.z+Math.cos(a)*q,.85))q-=.4;
  if(q<=0){m.ex=r.x;m.ez=r.z}else{m.ex=m.x+Math.sin(a)*q;m.ez=m.z+Math.cos(a)*q}const c=Math.hypot(m.ex-r.x,m.ez-r.z);if(c>8){m.ex=r.x+(m.ex-r.x)*8/c;m.ez=r.z+(m.ez-r.z)*8/c;if(!cuevaLibre(C,m.ex,m.ez,.85)){m.ex=r.x;m.ez=r.z}}m.dir=Math.atan2(m.ex-m.x,m.ez-m.z);m.sx=m.x;m.sz=m.z;const l=Math.hypot(m.ex-m.x,m.ez-m.z);zona(C,{k:'linea',x:m.x,z:m.z,a:m.dir,l:l+1,w:3.2,T:1.15,n:m.atk*1.1,m});m.fa=2;m.t=.85;return}
 if(m.fa===2){if(m.t<=0){m.fa=3;m.t=m.T=.34;emit(C,'picada',{x:m.x,z:m.z})}return}
 const q=clamp(1-m.t/m.T,0,1);m.x=m.sx+(m.ex-m.sx)*q;m.z=m.sz+(m.ez-m.sz)*q;m.y=AURY*(1-q);if(m.t>0)return;
 m.x=m.ex;m.z=m.ez;m.y=0;m.up=false;m.st='mareo';m.t=m.forma?2.2:2.8;m.cd=.9;emit(C,'aterrizo',{x:m.x,z:m.z})}

// ---------- Luz que rebota ----------
// Un rayo salta de m a otros enemigos cercanos. n: cuántos saltos
function cristalRebote(C,m,n=2,mult=.35){const ya=[m.i];let a={x:m.x,z:m.z};while(n-->0){const o=cercanos(C,a,6).find(o=>!ya.includes(o.i)&&o.st!=='duerme'&&vista(C,a,o));if(!o)break;ya.push(o.i);emit(C,'rebote',{x:a.x,z:a.z,x2:o.x,z2:o.z});a={x:o.x,z:o.z};cuevaPega(C,o,mult,{eco:1,zona:1,emp:1});mult*=.9}return ya.length-1}
const cristalRayo=(C,x,z,a,mult,reb=4)=>{claseTiro(C,'rayoluz',a,mult,{v:19,alc:13,r:.34,perf:1,o:{eco:1,emp:1}});const s=C.mios[C.mios.length-1];s.reb=reb;s.x=x;s.z=z;return s};
// Contra una pared: rebota como en un espejo. Devuelve false si se quedó sin rebotes
function cristalPared(C,s,px,pz){if(!(s.reb>0))return false;s.reb--;const X=cuevaMuro(C,s.x,pz),Z=cuevaMuro(C,px,s.z);if(X||!Z)s.vx*=-1;if(Z||!X)s.vz*=-1;s.x=px;s.z=pz;s.a=Math.atan2(s.vx,s.vz);emit(C,'destella',{x:px,z:pz});return true}
// Después de un golpe: cambia de rumbo hacia otro enemigo
function cristalSalta(C,s){s.reb--;const o=cercanos(C,s,7).find(o=>!s.dado.includes(o.i)&&o.st!=='duerme'&&vista(C,s,o));if(!o)return;const v=Math.hypot(s.vx,s.vz);s.a=Math.atan2(o.x-s.x,o.z-s.z);s.vx=Math.sin(s.a)*v;s.vz=Math.cos(s.a)*v;s.l=Math.max(s.l,.45);emit(C,'destella',{x:s.x,z:s.z})}
// Los monstruos de prisma devuelven de frente lo que les tiran. Devuelve true si lo hizo
function cristalDevuelve(C,m,s){const h=C.h;if(!BICHO[m.k].refleja||m.st==='mareo'||s.o.pesado||m.ref>C.t||Math.abs(giro(m.dir,Math.atan2(h.x-m.x,h.z-m.z)))>1)return false;m.ref=C.t+.8;obTiro(C,m,Math.atan2(h.x-m.x,h.z-m.z),9,'esquirla',.5);emit(C,'refleja',{x:m.x,z:m.z});return true}
function cristalArma(C,H,a){const h=C.h,k=h.f.wk;if(!H)return;
 if(k==='guerrero_prisma')for(const o of[-.3,0,.3])cristalRayo(C,h.x,h.z,a+o,.42,3);
 if(k==='arquero_espejo')for(const o of[-.16,.16])cristalRayo(C,h.x,h.z,a+o,.45,5);
 if(k==='nigromante_lunar'){const l=C.siervos.filter(s=>s.k==='luciernaga');if(l.length<3)claseAliado(C,'luciernaga',h.x+Math.sin(a),h.z+Math.cos(a),{vida:13,mult:.34,cada:.85,hp:1,max:1,vuela:1});else l.forEach(s=>s.vida=Math.max(s.vida,8))}
 if(k==='asesina_vidrio'){const m=cercanos(C,h,2.8)[0];if(m)cristalRebote(C,m,5,.5)}}
const cristalEstalla=(C,s)=>{if(s.k==='estrella'){const g=rnd()*6.28;for(let i=0;i<4;i++)cristalRayo(C,s.x-Math.sin(s.a)*.6,s.z-Math.cos(s.a)*.6,g+i*Math.PI/2,.36,3)}};
// Conjunto completo: al rodar queda un reflejo que distrae y estalla. Uno a la vez
function cristalReflejo(C){const h=C.h;for(const s of C.siervos)if(s.k==='reflejo')s.vida=Math.min(s.vida,.01);const hp=Math.round(h.max*.4);claseAliado(C,'reflejo',h.x,h.z,{vida:1.8,mult:.95,ex:2.6,hp,max:hp,nace:0})}

const cristalBotin=(C,m,una)=>uniBotin(C,m,una,'cristal','dragoncristal','eclipse');
