'use strict';
// Las Tierras Malditas: vampiros, caballeros malditos, muertos, brujería, el Rey Muerto con su ejército, el Castillo de las palancas y las armas de sangre. Sin DOM ni Three.js.
// Palancas y cuadros: props k 'palanca' y 'cuadro', también en C.lum para que cualquier golpe los alcance (cristalEnciende los deriva a malditaToca).
// Rasgos nuevos: rev:2 se rearma siempre una vez, guardia (mientras viva uno de los suyos recibe la mitad), m.duro: hasta cuándo es de piedra.
// m.san, m.sanT: cargas de sangrado y cuánto les queda.
const malditaBebe=(C,m)=>{if(!vivo(m))return;m.hp=Math.min(m.max,m.hp+m.max*(BICHO[m.k].boss?.015:BICHO[m.k].sub?.015:.09));emit(C,'bebe',{x:C.h.x,z:C.h.z,x2:m.x,z2:m.z})};
Object.assign(BICHO,{
 vampiro:{n:'Noble vampiro',hp:.46,atk:1.05,v:3.7,r:.46,cd:1.6,b:[8],w:1.6,mo:'sigilo',at:['mordida','aparece'],da:malditaBebe,col:['#7a1428','#e8d8dc'],t:'Cada mordida lo cura. Esquívala y pégale mientras se acomoda la capa.'},
 murcisangre:{n:'Murciélago sangriento',hp:.2,atk:.8,v:4.2,r:.38,cd:1.6,fly:1,b:[8],w:1.7,mo:'ronda',at:['picada'],da:malditaBebe,col:['#a01830','#3a1420'],t:'Muerde y se cura. Uno solo no es nada: bájalos antes de que se junten.'},
 siervo:{n:'Sirviente hipnotizado',hp:.34,atk:.9,v:2.4,r:.42,cd:1.6,b:[8],w:1.7,mo:'acecha',at:['muerde','golpe'],col:['#8a8a9c','#ff5a7a'],t:'No sabe lo que hace. Viene en grupo: usa golpes de zona.'},
 sincabeza:{n:'Caballero sin cabeza',hp:1.45,atk:1.1,v:2.7,r:.85,cd:1.8,big:1,b:[8],w:.7,mo:'acecha',at:['cabezota','embestida','golpe'],col:['#3a3a4c','#6fe0c8'],t:'Tira la cabeza y la cabeza vuelve. No te quedes entre los dos.'},
 armadura:{n:'Armadura vacía',hp:.38,atk:1.05,v:2.2,r:.5,cd:1.7,rev:2,b:[8],w:1.6,mo:'acecha',at:['golpe','lanzazo'],col:['#8a90a0','#ffb04a'],t:'Se desarma y se vuelve a armar una vez. Espera junto a las piezas.'},
 escudero:{n:'Escudero maldito',hp:.36,atk:1.05,v:3,r:.44,cd:1.6,esc:1,b:[8],w:1.4,mo:'ronda',at:['lanzazo','jabalina'],col:['#5a5f78','#c0392b'],t:'Se cubre con el escudo. Rodéalo o usa golpes pesados.'},
 zombi:{n:'Muerto fresco',hp:.38,atk:1.1,v:1.8,r:.44,cd:1.8,b:[8],w:2,mo:'acecha',at:['entierra','muerde'],col:['#7f9a6a','#5a4a3e'],t:'Vuelve a la tierra y sale debajo de ti. Si desaparece, camina.'},
 sepulturero:{n:'Sepulturero',hp:1.3,atk:1.2,v:2,r:.75,cd:2,big:1,b:[8],w:.7,mo:'lejos',at:['exhuma','rocas','golpe'],col:['#5a4a3e','#9fc48a'],t:'Desentierra muertos sin parar. Ve primero por él.'},
 perrohueso:{n:'Sabueso de hueso',hp:.26,atk:1.05,v:4.5,r:.44,cd:1.4,b:[8],w:1.7,mo:'ronda',at:['salto','salto','grito'],col:['#efe6cd','#6fe0c8'],t:'Rápido y frágil. Su aullido apura a los demás.'},
 fantasma:{n:'Dama en pena',hp:.3,atk:1,v:2.8,r:.44,cd:1.9,fly:1,b:[8],w:1.4,mo:'lejos',at:['atraviesa','escupe'],col:['#bfe8e8','#6fa8b8'],t:'Atraviesa todo, tú incluido. Sal de la línea y pégale al otro lado.'},
 bruja:{n:'Bruja del caldero',hp:.36,atk:1,v:2.7,r:.42,cd:2,b:[8],w:1.3,mo:'lejos',at:['caldero','aparece','caldero'],col:['#5a3a7a','#9be04a'],t:'Tira calderos que dejan el suelo hirviendo. Acorrálala.'},
 gargola:{n:'Gárgola',hp:1.4,atk:1.1,v:2.9,r:.85,cd:1.8,big:1,fly:1,b:[8],w:.6,mo:'acecha',at:['picada','petrifica','aro'],col:['#8a8794','#ff5a3a'],t:'Cuando se vuelve de piedra casi no le entra nada. Espera a que se quiebre.'},
 cuervero:{n:'Espantapájaros maldito',hp:.4,atk:1,v:2,r:.46,cd:2,b:[8],w:1.3,mo:'lejos',at:['cuervos','golpe'],col:['#6b5a3a','#1f1a24'],t:'Suelta cuervos en abanico. Pasa entre dos y no le des respiro.'},
 ahorcado:{n:'Árbol de los ahorcados',hp:1.7,atk:1.2,v:0,r:.9,cd:1.9,big:1,quieto:1,b:[8],w:.6,mo:'quieto',at:['horca','raices','cuervos'],col:['#4a3f42','#b8a078'],t:'No camina, pero sus sogas te arrastran hasta él. Sal de los círculos.'},
 soldado:{n:'Soldado del Rey',hp:.17,atk:.8,v:2.9,r:.42,cd:1.7,b:[8],mo:'acecha',at:['golpe','muerde'],col:['#efe6cd','#6fe0c8'],t:'Mientras quede uno en pie, el Rey Muerto recibe la mitad del daño.'},
 condesa:{n:'La Condesa Carmesí',hp:3.8,atk:1,v:3.5,r:.7,cd:1.1,big:1,sub:1,b:[8],cria:['murcisangre',3],da:malditaBebe,fases:[['mordida','bandada','llama'],['sombra','mordida','niebla','bandada','llama']],col:['#c01838','#f4e4e8'],t:'Subjefa. Si te muerde, se cura. Sus charcos rojos también: sácala de ahí.'},
 verdugo:{n:'El Verdugo',hp:3.1,atk:.9,v:2.3,r:1,cd:1.15,big:1,sub:1,b:[],fases:[['guillotina','tajos','horca'],['guillotina','horca','onda','tajos']],col:['#3a2a30','#c8d0d8'],t:'Guardián. Primero te atrae con la soga y después baja el hacha. Rueda apenas te suelte.'},
 jinete:{n:'El Jinete Sin Cabeza',hp:2.9,atk:.82,v:3.6,r:1.1,cd:1.1,big:1,sub:1,b:[],fases:[['carga','cabezota','barrido'],['carga','cabezota','carga','onda']],col:['#2a2433','#ff8a2a'],t:'Guardián. Haz que se estrelle contra una pared: el caballo queda mareado.'},
 conde:{n:'El Conde Vólkar',hp:6.6,atk:.95,v:3.2,r:.95,cd:1.05,big:1,boss:1,b:[],cria:['murcisangre',3],da:malditaBebe,fases:[['bandada','mordida','sombra'],['niebla','mordida','bandada','llama','sombra'],['vuelo','niebla','espiral','mordida','corral','bandada']],col:['#5a0f20','#f0dfe2'],t:'Se cura con cada mordida y dentro de sus charcos. Quítale las dos cosas y se acaba.'},
 reymuerto:{n:'Aldemar, el Rey Muerto',hp:6.6,atk:.9,v:2.3,r:1.25,cd:1.1,big:1,boss:1,guardia:'soldado',muda:'reyespectro',b:[8],fases:[['tumbas','mandoble','orden','espadas'],['embate','tumbas','espadas','orden','mandoble','espiral']],col:['#8a90a0','#6fe0c8'],t:'Sus soldados lo protegen: elimínalos y recibirá el doble. A media vida deja la armadura.'}});
for(const k of['murcisangre','fantasma','gargola'])BICHV.add(k);

// ---------- Ataques ----------
const ROJO='#e0244f';
const malditaCharco=(C,m,x,z,r,T,dura)=>selvaCharco(C,m,x,z,r,T,dura,.4,{tono:ROJO,san:1});
const malditaTropa=(C,m,k)=>C.mon.filter(o=>o.k===k&&vivo(o)&&o.room===m.room);
Object.assign(ATAQ,{
 mordida:{d:5.4,f:(C,m,e)=>{const T=.6*(e.q||1);recta(C,m,e,5.2,m.r*2,T);e.prepara(T,()=>{m.st='embiste';m.t=.56;m.pego=false;m.choq=false})}},
 cabezota:{d:10,min:2.4,f:(C,m,e)=>{const x=e.h.x+(e.h.ix||0)*.35,z=e.h.z+(e.h.iz||0)*.35,q=e.q||1,l=Math.hypot(x-m.x,z-m.z);obCae(C,m,x,z,1.45,.85*q,.9,'cabezota');zona(C,{k:'linea',x,z,a:Math.atan2(m.x-x,m.z-z),l,w:1.3,T:1.55*q,n:m.atk*.7,m,vuelve:1});m.dir=e.a;e.prepara(.55*q,()=>{m.gol=.25})}},
 exhuma:{d:13,f:(C,m,e)=>{if(malditaTropa(C,m,'zombi').filter(o=>o.cria).length>1)return ATAQ[e.d<m.r+2?'golpe':'rocas'].f(C,m,e);e.prepara(.8,()=>{m.gol=.25;for(let i=0;i<2;i++){const a=m.dir+(i?1:-1)*.9,x=m.x+Math.sin(a)*2,z=m.z+Math.cos(a)*2,p=cuevaLibre(C,x,z,.5)?[x,z]:[m.x,m.z];cuevaMon(C,'zombi',...p,m.room,false).cria=1;emit(C,'tumba',{x:p[0],z:p[1]})}})}},
 atraviesa:{d:8.5,f:(C,m,e)=>{m.st='espectro';m.nc=1;m.fa=0;m.t=0}},
 caldero:{d:9.5,min:2,f:(C,m,e)=>{const x=e.h.x+(e.h.ix||0)*.4,z=e.h.z+(e.h.iz||0)*.4;obCae(C,m,x,z,1.3,.9,.7,'caldero');selvaCharco(C,m,x,z,1.7,1.05,3.6,.45);e.prepara(.55,()=>{m.gol=.25})}},
 petrifica:{d:9,f:(C,m,e)=>{circ(C,m,m.x,m.z,m.r+2.4,1.9,1.1,{roca:1});m.fijo=true;m.duro=C.t+1.8;emit(C,'piedra',{x:m.x,z:m.z});e.prepara(1.9,()=>{m.gol=.25})}},
 cuervos:{d:10,min:1.5,f:(C,m,e)=>e.prepara(.6,()=>{m.gol=.25;emit(C,'escupe',{x:m.x,z:m.z});for(const[o,v]of[[-.45,7],[-.15,8.5],[.15,8.5],[.45,7]])obTiro(C,m,m.dir+o,v,'cuervo',.65)})},
 horca:{d:9.5,min:1.5,f:(C,m,e)=>{const h=e.h,q=e.q||1,g=rnd()*6.28;for(let i=0;i<3;i++){const d=i?2.7:0,x=h.x+Math.sin(g+i*3.14)*d,z=h.z+Math.cos(g+i*3.14)*d;circ(C,m,x,z,1.4,(.9+i*.12)*q,.6,{frena:1.1,tira:1,soga:1})}e.prepara(.95*q,()=>{m.gol=.25})}},
 guillotina:{d:9,f:(C,m,e)=>{const q=e.q||1,h=e.h;circ(C,m,h.x,h.z,2.1,.85*q,1.1);zona(C,{k:'linea',x:m.x,z:m.z,a:e.a,l:10,w:2,T:1.35*q,n:m.atk*.8,m,roca:1});m.dir=e.a;m.fijo=true;e.prepara(1.1*q,()=>{m.gol=.3;emit(C,'temblor',{x:m.x,z:m.z,chico:1})})}},
 bandada:{d:14,f:(C,m,e)=>{const q=e.q||1;e.prepara(.6*q,()=>{m.gol=.25;emit(C,'escupe',{x:m.x,z:m.z});const a=Math.atan2(e.h.x-m.x,e.h.z-m.z);for(let i=-2;i<3;i++)obTiro(C,m,a+i*.3,7.5,'murci',.65);for(let i=0;i<4;i++)obTiro(C,m,a+(i-1.5)*.3,4.8,'murci',.65)})}},
 niebla:{d:14,f:(C,m,e)=>{const q=e.q||1,h=e.h;for(let i=0;i<4;i++){const a=i*1.57+rnd(),d=i?2.4+rnd()*3:0;malditaCharco(C,m,h.x+Math.sin(a)*d,h.z+Math.cos(a)*d,1.7,(.95+i*.12)*q,4.5)}e.prepara(.9*q,()=>{m.gol=.25})}},
 // El Rey Muerto
 tumbas:{d:22,f:(C,m,e)=>{const q=e.q||1,n=malditaTropa(C,m,'soldado').length,l=[];if(n>2)return ATAQ.orden.f(C,m,e);for(let i=n;i<4;i++){const[x,z]=cuevaLugar(C,C.R[m.room],1,2.4);l.push([x,z]);circ(C,m,x,z,1.1,1*q,.6,{tumba:1})}m.fijo=true;emit(C,'grito',{x:m.x,z:m.z});e.prepara(1.02*q,()=>{m.gol=.3;for(const[x,z]of l){cuevaMon(C,'soldado',x,z,m.room,false).cria=1;emit(C,'tumba',{x,z})}})}},
 orden:{d:22,f:(C,m,e)=>{const l=malditaTropa(C,m,'soldado').filter(o=>['va','prepara'].includes(o.st));if(!l.length)return ATAQ.mandoble.f(C,m,e);emit(C,'orden',{x:m.x,z:m.z});for(const o of l){const a=Math.atan2(e.h.x-o.x,e.h.z-o.z);o.dir=a;o.fijo=true;C.zon=C.zon.filter(z=>z.m!==o);zona(C,{k:'linea',x:o.x,z:o.z,a,l:7.5,w:1,T:.9,n:0,m:o});o.st='prepara';o.t=o.T=.9;o.fn=()=>{o.st='embiste';o.t=.9;o.pego=false;o.choq=false}}m.dir=e.a;e.prepara(.8*(e.q||1),()=>{m.gol=.3})}},
 mandoble:{d:7,f:(C,m,e)=>{const q=e.q||1;for(const[o,T]of[[-.5,.75],[.5,1.15]])linJ(C,m,e.a+o,7.5,3,T*q,.85);cirJ(C,m,m.x+Math.sin(e.a)*3,m.z+Math.cos(e.a)*3,2.7,1.75*q,1.1);m.dir=e.a;m.fijo=true;e.prepara(1.75*q,()=>{m.gol=.3;emit(C,'temblor',{x:m.x,z:m.z,chico:1})})}},
 // filas de espadas que avanzan, cada una con un hueco
 espadas:{d:16,f:(C,m,e)=>{const q=e.q||1,s=Math.sin(e.a),c=Math.cos(e.a);let g=ri(-1,1);for(let i=0;i<5;i++){const d=2.6+i*2.3;g=clamp(g+ri(-1,1),-2,2);for(let j=-3;j<4;j++){if(j===g)continue;const x=m.x+s*d+c*j*2,z=m.z+c*d-s*j*2;if(!cuevaMuro(C,x,z))obCae(C,m,x,z,1.05,(.9+i*.24)*q,.7,'espada')}}m.dir=e.a;m.fijo=true;e.prepara(1.3*q,()=>{m.gol=.3})}},
 embate:{d:18,f:(C,m,e)=>{m.st='espectro';m.nc=4;m.fa=0;m.t=0}}});
// ---------- Pasar de lado a lado ----------
// Marca una línea y la cruza sin que nada lo frene. nc: cuántas veces. fa: 0 apunta, 1 espera, 2 cruza
function malditaEstado(C,m,h){const B=BICHO[m.k],r=C.R[m.room];
 if(m.fa===0){const a=Math.atan2(h.x+(h.ix||0)*.25-m.x,h.z+(h.iz||0)*.25-m.z);let q=near(m,h)+(B.boss?5:3.6);const ok=()=>{const x=m.x+Math.sin(a)*q,z=m.z+Math.cos(a)*q;return cuevaLibre(C,x,z,Math.min(m.r,.85))&&(!B.boss||Math.hypot(x-r.x,z-r.z)<9)&&vista(C,{x,z},h)};while(q>.5&&!ok())q-=.4;
  if(q<=.5){m.st='va';m.cd=.6;return}m.dir=a;m.sx=m.x;m.sz=m.z;m.ex=m.x+Math.sin(a)*q;m.ez=m.z+Math.cos(a)*q;const T=B.boss?.62:.7;zona(C,{k:'linea',x:m.x,z:m.z,a,l:q,w:m.r*2+.3,T:T+.08,n:m.atk*(B.boss?.85:1),m,alma:1});m.fa=1;m.t=m.T=T;return}
 if(m.t>0){if(m.fa===2){const q=clamp(1-m.t/m.T,0,1);m.x=m.sx+(m.ex-m.sx)*q;m.z=m.sz+(m.ez-m.sz)*q;m.mov=true}return}
 if(m.fa===1){m.fa=2;m.t=m.T=.2;emit(C,'esfuma',{x:m.x,z:m.z});return}
 m.x=m.ex;m.z=m.ez;if(--m.nc>0){m.fa=0;m.t=.12;return}m.st=B.boss?'mareo':'va';m.t=B.boss?1.3:0;m.cd=B.cd}
// El Rey con su tropa en pie: la mitad del daño
const malditaGuardia=(C,m)=>malditaTropa(C,m,BICHO[m.k].guardia).length>0;

// ---------- Sangre: el sangrado lastima de a poco y le devuelve vida al luchador ----------
const SANMAX=5,SANM=.04,SANCURA=.14;
function malditaSangra(C,m,n=1){if(!vivo(m)||m.st==='nace')return;m.san=Math.min(SANMAX,(m.san||0)+n);m.sanT=4}
// Un paso del sangrado. Devuelve true si lo mató
function malditaSangrado(C,m,dt){m.sanT-=dt;if(m.sanT<=0){m.san=0;return false}m.sd=(m.sd||0)+dt;if(m.sd<.5)return false;m.sd-=.5;const F=C.h.f,n=Math.max(1,Math.round(F.atk*mit(F,m)*SANM*m.san));m.hp-=n;m.uh=C.t;emit(C,'quema',{x:m.x,z:m.z,n,san:1});malditaCura(C,n*SANCURA);if(m.hp<=0){cuevaMuere(C,m);return true}return false}
// Cura callada: junta gotas y las muestra de vez en cuando
function malditaCura(C,n){const h=C.h;h.gota=(h.gota||0)+n;if(h.gota<h.max*.01||h.st==='caido')return;const g=h.gota;h.gota=0;cuevaCura(C,g)}
function malditaArma(C,H,a){const h=C.h,k=h.f.wk;if(!H)return;
 if(k==='guerrero_regio')claseTiro(C,'medialuna',a,.6,{v:14,alc:9,r:.95,perf:1,o:{san:2,emp:3}});
 if(k==='arquero_nocturno')for(const o of[-.3,.3]){claseTiro(C,'murcielin',a+o,.42,{v:13,alc:14,r:.36,perf:1,o:{san:1,eco:1,emp:1}});C.mios[C.mios.length-1].reb=3}
 if(k==='nigromante_carmesi'){const l=C.siervos.filter(s=>s.k==='murcisangre');if(l.length<3)claseAliado(C,'murcisangre',h.x+Math.sin(a),h.z+Math.cos(a),{vida:13,mult:.36,cada:.8,hp:1,max:1,vuela:1});else l.forEach(s=>s.vida=Math.max(s.vida,8))}
 if(k==='asesina_condesa'){const m=cercanos(C,h,2.8).sort((a,b)=>(b.san||0)-(a.san||0))[0];if(m&&m.san>1){const n=m.san;m.san=0;emit(C,'desangra',{x:m.x,z:m.z,n});cuevaPega(C,m,.24*n,{eco:1,zona:1,emp:4});cuevaCura(C,h.max*.006*n)}}}
// El orbe del cáliz bebe de todos los que alcanza
const malditaEstalla=(C,s)=>{if(s.k!=='sangria')return;const l=cercanos(C,s,s.ex+.6).slice(0,4);for(const m of l){malditaSangra(C,m,2);emit(C,'bebe',{x:m.x,z:m.z,x2:C.h.x,z2:C.h.z,mio:1})}if(l.length)cuevaCura(C,C.h.max*.01*l.length)};
// Conjunto completo: rodar es volverse una bandada que atraviesa y muerde
function malditaRueda(C){const h=C.h;h.murci=h.t=.42;h.inv=Math.max(h.inv,.46);h.mord=[];emit(C,'murcis',{x:h.x,z:h.z})}
function malditaBandada(C,dt){const h=C.h;h.murci-=dt;if(h.st!=='rueda')h.murci=0;for(const m of cercanos(C,h,1.5))if(!h.mord.includes(m.i)){h.mord.push(m.i);cuevaPega(C,m,.6,{eco:1,zona:1,emp:2,san:2});if(h.mord.length<5)cuevaCura(C,h.max*.012)}if(!(h.murci>0))emit(C,'murcisfin',{x:h.x,z:h.z})}

const malditaBotin=(C,m,una)=>uniBotin(C,m,una,'maldita','reymuerto','conde');

// ---------- El castillo: palancas, pasadizos y cuadros ----------
const PALC=['#e0344c','#3f8fe0','#ffc53a','#5fd07a'],PALN=['roja','azul','dorada','verde'];
// Zonas a las que se llega desde la entrada sin abrir nada
function malditaLlega(C,cerr,sin=[]){const v=new Set([0]),q=[0];while(q.length){const i=q.pop();for(const e of C.E){if(e.k!=='libre'||sin.includes(e)||cerr.has(e.a)||cerr.has(e.b))continue;const j=e.a===i?e.b:e.b===i?e.a:-1;if(j>=0&&!v.has(j)){v.add(j);q.push(j)}}}return v}
// Cierra tesoros y santuarios con rastrillos o puentes, cada uno con su palanca en otra zona, y tapa atajos con paredes falsas
function malditaSella(C,puerta){const R=C.R,cerr=new Set(R.filter(r=>r.k==='tesoro'||r.k==='santuario').map(r=>r.i)),v=malditaLlega(C,cerr),usadas=[];let n=0;
 for(const i of cerr){for(const e of C.E)if(e.k==='libre')for(const[j,p]of[[e.a,e.pa],[e.b,e.pb]])if(j===i){puerta(p,n%2?'puente':'rastrillo',-1);C.doors[C.doors.length-1].pal=n}
  const l=[...v].filter(j=>R[j].k!=='inicio'&&!usadas.includes(j)),j=pick(l.length?l:[...v]);usadas.push(j);R[j].pal=[...(R[j].pal||[]),n++]}
 const sin=[],todo=malditaLlega(C,new Set()).size,REJ=j=>['jefe','sub','embos','trampas'].includes(R[j].k);for(const e of[...C.E].sort(()=>rnd()-.5)){if(sin.length>1)break;if(e.k!=='libre'||cerr.has(e.a)||cerr.has(e.b)||REJ(e.a)||malditaLlega(C,cerr,[...sin,e]).size<v.size||malditaLlega(C,new Set(),[...sin,e]).size<todo)continue;sin.push(e);puerta(e.pa,'rajada',-1);C.doors[C.doors.length-1].falsa=1}
 for(const d of C.doors)if(d.k==='rajada'){d.falsa=1;d.hp=1}}
function malditaLlena(C,r){const pone=o=>{const p={room:r.i,on:0,...o};C.props.push(p);C.lum.push(p)};
 for(const pal of r.pal||[]){let p=null;for(let i=0;i<60&&!p;i++){const[x,z]=cuevaLugar(C,r,.8);if(Math.hypot(x-r.x,z-r.z)>1.8&&!C.props.some(q=>Math.hypot(q.x-x,q.z-z)<1.6))p=[x,z]}p=p||[r.x+1.4+pal,r.z];pone({k:'palanca',x:p[0],z:p[1],r:.4,pal})}
 if(!['pelea','embos','trampas','tesoro','nido'].includes(r.k))return;
 // contra la pared del fondo, mirando hacia la zona
 const l=r.cel.filter(i=>C.map[i]===1&&!C.map[i-CN]&&!C.liq[i-CN]&&C.map[i-1]&&C.map[i+1]&&C.map[i+CN]).sort(()=>rnd()-.5);let n=r.ra>5?2:1;
 for(const i of l){if(!n)break;const x=(i%CN+.5)*CQ,z=Math.floor(i/CN)*CQ+.3;if(C.props.some(q=>Math.hypot(q.x-x,q.z-z)<2))continue;n--;pone({k:'cuadro',x,z,r:.5,v:ri(0,3),mira:0,cd:0})}}
// Un golpe: baja la palanca o rompe el cuadro
function malditaToca(C,p){if(p.used||p.rota)return;
 if(p.k==='palanca'){p.used=true;p.on=Infinity;for(const d of C.doors)if(d.pal===p.pal)d.shut=false;emit(C,'palanca',{x:p.x,z:p.z,pal:p.pal})}
 else{p.rota=true;emit(C,'cuadro',{x:p.x,z:p.z});for(let i=0;i<3;i++)cuevaDrop(C,p.x,p.z+.6,'moneda',winGold(C.f)*.07)}}
const CUAM=1.5; // segundos que aguanta la mirada un cuadro antes de atacar
function malditaPaso(C,dt){const h=C.h;for(const p of C.lum)if(p.k==='cuadro'&&!p.rota){p.cd=Math.max(0,p.cd-dt);const ve=!p.cd&&near(p,h)<7.5&&h.z>p.z+.4&&!(h.oculto>0)&&vista(C,{x:p.x,z:p.z+.5},h);
  if(!ve){p.mira=Math.max(0,p.mira-dt*1.5);continue}if(!p.mira)emit(C,'mirada',{x:p.x,z:p.z});p.mira+=dt;if(p.mira<CUAM)continue;p.mira=0;p.cd=3.8;const a=Math.atan2(h.x-p.x,h.z-p.z-.4);C.shots.push({i:C.uid++,x:p.x,z:p.z+.4,vx:Math.sin(a)*7.5,vz:Math.cos(a)*7.5,r:.3,n:C.ref.atk*.4,l:1.6,ob:'mirada'});emit(C,'escupe',{x:p.x,z:p.z})}
 for(const d of C.doors)if(d.pal!==undefined&&d.shut&&near(h,d)<2.4&&!(d.msg>C.t)){d.msg=C.t+5;emit(C,'trabada',{x:d.x,z:d.z,pal:d.pal})}}
