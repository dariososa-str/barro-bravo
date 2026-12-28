'use strict';
// La Selva con Ruinas: animales, tribu enmascarada, ruinas vivas, plantas, el Guerrero Jaguar, el Templo de las Trampas y el veneno que se contagia. Sin DOM ni Three.js.
// Rasgos nuevos: quieto (no camina ni lo empujan), da(C,m) lo que hace al acertar cuerpo a cuerpo, muda cambia de forma en su segunda fase.
// Zonas con dura: charcos que siguen dañando después de llenarse. m.pon, m.ponT: cargas de veneno y cuánto les queda.
Object.assign(BICHO,{
 jaguar:{n:'Jaguar acechador',hp:.46,atk:1.25,v:4.3,r:.55,cd:1.7,b:[6],w:2,mo:'sigilo',at:['salto','golpe'],col:['#e8a53a','#2a1a14'],t:'Da vueltas hasta quedar a tu espalda y salta. Míralo de frente y no se anima.'},
 mono:{n:'Mono ladrón',hp:.24,atk:.8,v:4.1,r:.38,cd:1.7,b:[6],w:1.9,mo:'lejos',at:['coco','robo','coco'],da:(C,m)=>selvaRoba(C,m),col:['#8a5a34','#f0c9a0'],t:'Tira cocos y te roba monedas. Atrápalo: devuelve lo robado y algo más.'},
 caiman:{n:'Caimán de río',hp:1,atk:1.4,v:2.3,r:.8,cd:1.9,big:1,b:[6],w:.8,mo:'acecha',at:['entierra','golpe'],col:['#3f6a4a','#d9cf8e'],t:'Se esconde en el agua de la selva. Si oyes un chapoteo que no es tuyo, sal a la orilla.'},
 ranadardo:{n:'Rana venenosa',hp:.2,atk:.85,v:3,r:.34,cd:1.5,ven:1,b:[6],w:1.7,mo:'brinca',at:['salto','escupe'],col:['#2f8fff','#ffd23e'],t:'Al morir deja un charco de veneno. Remátala lejos de donde estás parado.'},
 anaconda:{n:'Anaconda gigante',hp:1.7,atk:1.25,v:2.5,r:.9,cd:1.7,ven:1,big:1,b:[6],w:.7,mo:'acecha',at:['abrazo','golpe','escupe'],n3:1,da:C=>{C.h.slow=Math.max(C.h.slow||0,1.7)},col:['#5f8f3a','#e8d08a'],t:'Si te abraza, apenas puedes moverte. Rueda cuando levante la cabeza.'},
 lancero:{n:'Lancero de la tribu',hp:.46,atk:1.15,v:3,r:.44,cd:1.6,b:[6],w:1.9,mo:'ronda',at:['lanzazo','jabalina'],col:['#b5643c','#3fe0a0'],t:'Clava la lanza en línea recta. Muévete de costado, nunca hacia atrás.'},
 cerbatana:{n:'Cazador de cerbatana',hp:.3,atk:.9,v:3.1,r:.4,cd:1.9,ven:1,b:[6],w:1.5,mo:'lejos',at:['soplo'],col:['#a8583a','#ff5a4a'],t:'Dos dardos seguidos que te frenan. El segundo va adonde estás corriendo.'},
 chaman:{n:'Chamán enmascarado',hp:.46,atk:.9,v:2.2,r:.44,cd:2,b:[6],w:1,mo:'lejos',at:['totemes','grito','escupe'],col:['#7a4ab8','#3fe0a0'],t:'Planta tótems que curan a los demás. Rompe el tótem o ve directo por él.'},
 totemjade:{n:'Tótem de jade',hp:.3,atk:.7,v:0,r:.45,cd:2.4,quieto:1,b:[6],mo:'quieto',at:['pulso'],col:['#3fe0a0','#7d8468'],t:'Cura a la tribu con cada latido. No se mueve: rómpelo.'},
 idolo:{n:'Ídolo de piedra',hp:1.9,atk:1.4,v:1.5,r:1,cd:1.7,big:1,b:[6],w:.6,mo:'acecha',at:['golpe','rocas','aro'],col:['#8f9478','#3fe0a0'],t:'Parecía una estatua. Es lento: pégale y sal antes del pisotón.'},
 mascara:{n:'Máscara flotante',hp:.22,atk:.95,v:3.8,r:.42,cd:1.6,fly:1,b:[6],w:1.5,mo:'ronda',at:['picada','escupe'],n3:1,col:['#c0392b','#ffd447'],t:'Vuela en círculos y embiste. De frente escupe tres rayos: pasa entre dos.'},
 estatua:{n:'Estatua tiradardos',hp:.55,atk:.85,v:0,r:.6,cd:1.7,quieto:1,b:[6],w:.9,mo:'quieto',at:['dardos'],col:['#7d8468','#ffb02e'],t:'Dispara en cruz y después en equis. Acércate por el hueco.'},
 carnivora:{n:'Planta carnívora',hp:1.5,atk:1.4,v:0,r:.85,cd:1.5,big:1,quieto:1,b:[6],w:.6,mo:'quieto',at:['bocado','escupe'],n3:1,col:['#c8284a','#5fae3a'],t:'No camina, pero su cuello es largo. Pégale después del mordisco.'},
 liana:{n:'Liana trepadora',hp:.36,atk:.85,v:0,r:.45,cd:1.8,quieto:1,b:[6],w:1.2,mo:'quieto',at:['lazo','entierra','muerde'],col:['#4f8a3a','#ff8ad0'],t:'Su lazo te arrastra hasta ella. Sal del círculo, o úsalo para llegar más rápido.'},
 espora:{n:'Flor de esporas',hp:.34,atk:.75,v:0,r:.45,cd:2.1,quieto:1,ven:1,b:[6],w:1.2,mo:'quieto',at:['esporas'],col:['#ff8ad0','#d8ff6a'],t:'Llena el suelo de nubes que tardan en irse. Elimínala antes de quedarte sin lugar.'},
 anacondareina:{n:'La Madre de las Serpientes',hp:4,atk:1.2,v:2.8,r:1.1,cd:1.15,ven:1,big:1,sub:1,b:[6],cria:['ranadardo',2],da:C=>{C.h.slow=Math.max(C.h.slow||0,1.7)},fases:[['abrazo','ponzona','abanico'],['abrazo','abrazo','ponzona','barrido','llama']],col:['#3fae5a','#ffd447'],t:'Subjefa. Ensucia el suelo de veneno: pelea en los bordes y guarda una salida.'},
 granchaman:{n:'El Gran Chamán',hp:3.1,atk:1.15,v:2.3,r:.85,cd:1.15,big:1,sub:1,b:[],cria:['lancero',2],fases:[['totemes','abanico','llama'],['totemes','sombra','ponzona','abanico','llama']],col:['#7a4ab8','#3fe0a0'],t:'Guardián. Mientras haya un tótem en pie, se cura. Rómpelos primero.'},
 idolodoble:{n:'El Ídolo de Dos Caras',hp:3.8,atk:1.15,v:1.9,r:1.2,cd:1.15,big:1,sub:1,b:[],fases:[['tajos','lluvia','onda'],['cruz','tajos','onda','lluvia']],col:['#8f9478','#ffb02e'],t:'Guardián. Llévalo hasta una trampa: a él también lo aplasta la bola.'},
 emplumada:{n:'La Serpiente Emplumada',hp:7.4,atk:.95,v:2.6,r:1.4,cd:1.05,ven:1,big:1,boss:1,b:[],cria:['mascara',2],fases:[['vuelo','plumaje','ponzona'],['barrido','plumaje','vuelo','ponzona','llama'],['espiral','vuelo','plumaje','corral','ponzona','barrido']],col:['#2fbf8a','#ffcf3d'],t:'Sus plumas vienen en dos tandas: quédate quieto en la primera y corre al hueco en la segunda.'},
 jaguarpiedra:{n:'El Guerrero Jaguar',hp:7.2,atk:.9,v:3.5,r:.95,cd:1,big:1,boss:1,muda:'jaguarfuego',b:[6],fases:[['columnas','zarpazos','pilares','carga'],['columnas','zarpazos','brasas','zarpazos','espiral','pilares']],col:['#9ba085','#3fe0a0'],t:'Salta de columna en columna y cae sobre ti. Hazlo embestir una columna y quedará mareado. Cuidado cuando la piedra se parta.'}});
BICHV.add('mascara').add('caiman').add('emplumada');

// ---------- Ataques ----------
Object.assign(ATAQ,{
 coco:{d:10,min:2,f:(C,m,e)=>{obCae(C,m,e.h.x+(e.h.ix||0)*.5,e.h.z+(e.h.iz||0)*.5,1.15,.85,.8,'coco');e.prepara(.5,()=>{m.gol=.25})}},
 robo:{d:3.6,f:(C,m,e)=>e.prepara(.38,()=>{m.roba=1;e.salta(m.x+Math.sin(m.dir)*3.6,m.z+Math.cos(m.dir)*3.6,.32)})},
 abrazo:{d:5,f:(C,m,e)=>{recta(C,m,e,4.6,m.r*2,.6);e.prepara(.6,()=>{m.st='embiste';m.t=.5;m.pego=false;m.choq=true;m.corto=1})}},
 lanzazo:{d:4.2,f:(C,m,e)=>{recta(C,m,e,4.6,1.1,.55,m.atk);e.prepara(.55,()=>{m.gol=.25})}},
 jabalina:{d:10,min:3,f:(C,m,e)=>e.prepara(.55,()=>{m.gol=.25;emit(C,'escupe',{x:m.x,z:m.z});obTiro(C,m,m.dir,11,'lanza',.9)})},
 soplo:{d:10.5,f:(C,m,e)=>e.prepara(.5,()=>{const h=e.h,a=Math.atan2(h.x-m.x,h.z-m.z),q=near(m,h)/12;m.gol=.25;emit(C,'escupe',{x:m.x,z:m.z});obTiro(C,m,a,12,'dardo',.55);obTiro(C,m,Math.atan2(h.x+(h.ix||0)*q-m.x,h.z+(h.iz||0)*q-m.z),10,'dardo',.55)})},
 totemes:{d:14,f:(C,m,e)=>{const n=C.mon.filter(o=>o.k==='totemjade'&&vivo(o)&&o.room===m.room).length;if(n>1)return ATAQ.escupe.f(C,m,e);const a=e.a+Math.PI+(rnd()-.5)*2,x=m.x+Math.sin(a)*1.8,z=m.z+Math.cos(a)*1.8,p=cuevaLibre(C,x,z,.5)?[x,z]:[m.x,m.z];const t=cuevaMon(C,'totemjade',...p,m.room,false);t.cria=1;emit(C,'esfuma',{x:p[0],z:p[1]});e.prepara(.7,()=>{m.gol=.25})}},
 pulso:{d:14,f:(C,m,e)=>{circ(C,m,m.x,m.z,2.9,.9,.8);e.prepara(.9,()=>{emit(C,'latido',{x:m.x,z:m.z});for(const o of C.mon)if(vivo(o)&&o!==m&&o.room===m.room&&near(o,m)<8)o.hp=Math.min(o.max,o.hp+o.max*(BICHO[o.k].sub?.02:.08))})}},
 dardos:{d:11,f:(C,m,e)=>{m.fijo=true;e.prepara(.7,()=>{const g=m.gir=!m.gir;emit(C,'escupe',{x:m.x,z:m.z});for(let i=0;i<4;i++)obTiro(C,m,i*Math.PI/2+(g?Math.PI/4:0),8.5,'dardo',.75)})}},
 bocado:{d:4.4,f:(C,m,e)=>{recta(C,m,e,5,1.8,.7,m.atk,{frena:.9});e.prepara(.7,()=>{m.gol=.3})}},
 lazo:{d:9,min:2,f:(C,m,e)=>{circ(C,m,e.h.x,e.h.z,1.5,.85,.7,{frena:1.2,tira:1});e.prepara(.8,()=>{m.gol=.25})}},
 esporas:{d:10.5,f:(C,m,e)=>{selvaCharco(C,m,e.h.x,e.h.z,1.7,1,4.5,.6);e.prepara(.8,()=>{emit(C,'escupe',{x:m.x,z:m.z})})}},
 ponzona:{d:14,f:(C,m,e)=>{const q=e.q||1;emit(C,'escupe',{x:m.x,z:m.z});for(let i=0;i<4;i++){const a=rnd()*6.28,d=i?2+rnd()*4:0;selvaCharco(C,m,e.h.x+Math.sin(a)*d,e.h.z+Math.cos(a)*d,1.8,(.95+i*.12)*q,4,.5)}e.prepara(.9*q,()=>{m.gol=.25})}},
 plumaje:{d:14,f:(C,m,e)=>e.prepara(.65*(e.q||1),()=>{m.gol=.25;emit(C,'escupe',{x:m.x,z:m.z});for(let i=-3;i<4;i++)obTiro(C,m,m.dir+i*.25,8,'plumav',.7);for(let i=-4;i<4;i++)obTiro(C,m,m.dir+(i+.5)*.25,5,'plumav',.7)})},
 // El Guerrero Jaguar
 columnas:{d:20,f:(C,m,e)=>{m.st='columna';m.nc=m.forma?3:2;m.fa=0;selvaTrepa(C,m,e.h)}},
 zarpazos:{d:9,f:(C,m,e)=>{m.st='zarpa';m.nc=m.forma?4:3;m.fa=1;m.t=0}},
 pilares:{d:13,f:(C,m,e)=>{const q=e.q||1;for(const o of m.forma?[-.45,0,.45]:[-.3,.3])for(let i=0;i<5;i++){const d=2.2+i*2,x=m.x+Math.sin(e.a+o)*d,z=m.z+Math.cos(e.a+o)*d;if(!cuevaMuro(C,x,z))cirJ(C,m,x,z,1.25,(.6+i*.17)*q,.85,{roca:1})}m.dir=e.a;m.fijo=true;e.prepara(.9*q,()=>{m.gol=.25;emit(C,'temblor',{x:m.x,z:m.z,chico:1})})}},
 brasas:{d:10,f:(C,m,e)=>{const q=e.q||1;for(let i=-1;i<2;i++)zona(C,{k:'linea',x:m.x,z:m.z,a:e.a+i*.55,l:9,w:1.7,T:(.8+Math.abs(i)*.3)*q,n:m.atk*.9,m,fuego:1});for(let i=0;i<3;i++)selvaCharco(C,m,m.x+Math.sin(e.a+(i-1)*.55)*(3.5+i),m.z+Math.cos(e.a+(i-1)*.55)*(3.5+i),1.3,1.15*q,3,.45,{fuego:1});m.dir=e.a;m.fijo=true;e.prepara(1.1*q,()=>{m.gol=.3})}}});
// Charco que queda en el suelo: se llena como cualquier zona y después daña mientras lo pises
const selvaCharco=(C,m,x,z,r,T,dura,q,o={})=>circ(C,m,x,z,r,T,q,{dura,...o});
function selvaCharca(C,z){if(!z.hecho){z.hecho=1;z.ut=0;emit(C,'charca',{x:z.x,z:z.z,r:z.r,fuego:z.fuego,san:z.san})}
 if(z.t>z.T+z.dura){z.fin=true;return}if(C.t<z.ut)return;z.ut=C.t+.6;if(z.san&&z.m&&vivo(z.m)&&enZona(z,z.m,z.m.r))z.m.hp=Math.min(z.m.max,z.m.hp+z.m.max*.004);jugCada(C,()=>{const h=C.h;if(enZona(z,h,h.r)&&!(h.y>.5)&&!h.vuela)cuevaDuele(C,z.n,z.x,z.z,{suelo:1,frena:z.fuego?0:.7});for(const s of C.siervos)if(!s.vuela&&enZona(z,s,s.r))cuevaDanoAliado(C,s,z.n*.5)})}
// El lazo arrastra al luchador hasta quien lo tiró
function selvaTira(C,m){const h=C.h;if(!m)return;const d=near(h,m),v=Math.min(38,Math.max(0,d-m.r-h.r-.5)*9),a=Math.atan2(m.x-h.x,m.z-h.z);h.vx=Math.sin(a)*v;h.vz=Math.cos(a)*v;emit(C,'lazo',{x:h.x,z:h.z,x2:m.x,z2:m.z})}
// El mono se lleva parte de lo que juntaste (o de tu bolsa) y huye
function selvaRoba(C,m){if(!m.roba)return;m.roba=0;if(m.bolsa)return;const tope=winGold(C.f)*.8;let n=Math.min(tope,C.loot.gold*.3);C.loot.gold-=n;if(n<tope*.25&&C.dueno){const q=Math.floor(Math.min(tope-n,C.dueno.gold*.03));C.dueno.gold-=q;n+=q}
 m.huye=6;if(n<1)return emit(C,'dice',{x:m.x,z:m.z,s:'¿Nada? ¡Pobre!'});m.bolsa=n;emit(C,'roba',{x:m.x,z:m.z,n:Math.round(n)})}

// ---------- El Guerrero Jaguar: columnas, zarpazos y la forma de fuego ----------
const PATIOC=[[-3,-3],[3,-3],[-3,3],[3,3],[0,-4],[0,4]],JAGY=2.3; // columnas del patio, en baldosas desde el centro; altura a la que se posa
const selvaColumnas=(C,m)=>{const r=C.R[m.room];if(r.id==='patio')return PATIOC.map(([x,y])=>[(r.x0+(r.w>>1)+x+.5)*CQ,(r.y0+(r.h>>1)+y+.5)*CQ]);const l=PATIOC.map(([x,y])=>[r.x+x*1.6,r.z+y*1.6]).filter(([x,z])=>cuevaLibre(C,x,z,.6));return l.length?l:[[r.x,r.z]]};
function selvaVa(m,x,z,T,y1){m.sx=m.x;m.sz=m.z;m.y0=m.y||0;m.y1=y1;m.ex=x;m.ez=z;m.t=m.T=T;m.dir=Math.atan2(x-m.x,z-m.z)}
function selvaTrepa(C,m,h){const l=selvaColumnas(C,m).filter(([x,z])=>{const d=Math.hypot(x-m.x,z-m.z);return d>1.5&&d<19}).sort((a,b)=>Math.hypot(b[0]-h.x,b[1]-h.z)-Math.hypot(a[0]-h.x,a[1]-h.z)),p=l.length?l[ri(0,Math.min(2,l.length-1))]:[m.x,m.z];m.fa=0;m.up=true;selvaVa(m,p[0],p[1],.42,JAGY)}
function selvaEstado(C,m,h){
 if(m.st==='columna'){const q=clamp(1-m.t/m.T,0,1);
  if(m.fa!==1){m.x=m.sx+(m.ex-m.sx)*q;m.z=m.sz+(m.ez-m.sz)*q;m.y=m.y0+(m.y1-m.y0)*q+Math.sin(q*Math.PI)*(m.fa?.9:1.6);m.up=true}
  if(m.t>0){if(m.fa===1)m.dir=Math.atan2(h.x-m.x,h.z-m.z);return}
  if(m.fa===0){m.fa=1;const T=m.forma?.34:.46;m.t=m.T=T;let x=h.x+(h.ix||0)*.22,z=h.z+(h.iz||0)*.22;if(!cuevaLibre(C,x,z,.85)){x=h.x;z=h.z}m.px=x;m.pz=z;circ(C,m,x,z,2.5,T+.3,1);C.zon[C.zon.length-1].salto=1;emit(C,'posa',{x:m.x,z:m.z})}
  else if(m.fa===1){m.fa=2;selvaVa(m,m.px,m.pz,.3,0)}
  else{m.y=0;m.up=false;emit(C,'temblor',{x:m.x,z:m.z,chico:1});if(!cuevaLibre(C,m.x,m.z,.85)){m.x=h.x;m.z=h.z}if(m.forma)selvaCharco(C,m,m.x,m.z,1.7,.5,2.2,.4,{fuego:1});if(--m.nc>0)selvaTrepa(C,m,h);else{m.st='va';m.cd=1.7}}
  return}
 // zarpa: tres o cuatro cortes seguidos, cada uno apunta de nuevo
 if(m.t>0){if(m.fa===2){const v=15,x=Math.sin(m.dir)*v,z=Math.cos(m.dir)*v;m.mov=true;cuevaMueve(C,m,x*C.dtm,z*C.dtm)}return}
 if(m.fa===2){m.gol=.2;if(--m.nc<=0){m.st='va';m.cd=1.3;return}m.fa=1}
 if(m.fa===1){const T=m.forma?.34:.44,a=Math.atan2(h.x-m.x,h.z-m.z);m.dir=a;zona(C,{k:'linea',x:m.x,z:m.z,a,l:5.2,w:2.1,T,n:m.atk*.8,m,fuego:m.forma?1:0});m.fa=3;m.t=m.T=T;return}
 m.fa=2;m.t=m.T=.24}
// A media vida la piedra se parte: onda alrededor y sale el jaguar de fuego
function selvaMuda(C,m){m.forma=BICHO[m.k].muda;m.st='mareo';m.t=.9;m.y=0;m.up=false;m.vel=1.18;C.zon=C.zon.filter(z=>z.m!==m);if(!cuevaLibre(C,m.x,m.z,.85)){const r=C.R[m.room];m.x=r.x;m.z=r.z}
 circ(C,m,m.x,m.z,4.6,1,1,{fuego:0,roca:m.k==='jaguarpiedra'?1:0,luz:m.k==='dragoncristal'?1:0,alma:m.k==='reymuerto'?1:0});emit(C,'muda',{x:m.x,z:m.z,i:m.i,k:m.k})}

// ---------- Veneno de la serpiente: se acumula, se contagia y pasa a otros al morir ----------
const PONMAX=6,PONM=.045,PONR=2.4;
function selvaEnvenena(C,m,n=1){if(!vivo(m)||m.st==='nace')return;m.pon=Math.min(PONMAX,(m.pon||0)+n);m.ponT=4.5}
// Un paso del veneno. Devuelve true si lo mató
function selvaVeneno(C,m,dt){m.ponT-=dt;if(m.ponT<=0){m.pon=0;return false}m.pt=(m.pt||0)+dt;if(m.pt<.5)return false;m.pt-=.5;const F=C.h.f,n=Math.max(1,Math.round(F.atk*mit(F,m)*PONM*m.pon));m.hp-=n;m.uh=C.t;emit(C,'quema',{x:m.x,z:m.z,n,pon:1});
 if(m.hp<=0){cuevaMuere(C,m);return true}
 if((m.pq=(m.pq||0)+1)%2===0)for(const o of cercanos(C,m,PONR))if(o!==m&&(o.pon||0)<m.pon-1&&o.st!=='duerme'){selvaEnvenena(C,o,1);emit(C,'contagia',{x:m.x,z:m.z,x2:o.x,z2:o.z})}
 return false}
// Lo que pasa cuando muere una criatura: veneno que salta, bolsa del mono, charcos y esporas
function selvaMuere(C,m){
 if(m.pon>0){for(const o of cercanos(C,m,3.2))if(o!==m){selvaEnvenena(C,o,Math.ceil(m.pon/2)+1);emit(C,'contagia',{x:m.x,z:m.z,x2:o.x,z2:o.z})}
  if(C.h.f.wk==='nigromante_cobra'){const l=C.siervos.filter(s=>s.k==='sierpe');if(l.length<3){const hp=Math.round(C.h.max*.28);claseAliado(C,'sierpe',m.x,m.z,{vida:12,mult:.4,cada:.8,hp,max:hp})}else l.forEach(s=>s.vida=Math.max(s.vida,8))}}
 if(m.bolsa){for(let i=0;i<5;i++)cuevaDrop(C,m.x,m.z,'moneda',m.bolsa*.3);emit(C,'dice',{x:m.x,z:m.z,s:'¡Monedas recuperadas!'})}
 if(m.k==='ranadardo')selvaCharco(C,m,m.x,m.z,1.4,.7,3,.5,{estalla:1})}

// ---------- Objetos únicos de la selva ----------
const selvaObjeto=(C,s,r)=>islaObjeto(C,s,r,'selva'),selvaPieza=C=>islaPieza(C,'selva'),selvaBotin=(C,m,una)=>uniBotin(C,m,una,'selva','jaguarpiedra','emplumada');
// Tercer golpe de cada arma. Todas envenenan con cualquier golpe (cuevaPega)
function selvaArma(C,H,a){const h=C.h,k=h.f.wk;if(!H)return;
 if(k==='guerrero_colmillo')claseArea(C,'dentellada',h.x+Math.sin(a)*1.9,h.z+Math.cos(a)*1.9,{r:2,T:.12,mult:.45,o:{pon:2,emp:3}});
 if(k==='arquero_vibora')for(const o of[-.2,.2])claseTiro(C,'colmillo',a+o,.45,{v:19,alc:11,r:.34,perf:1,o:{pon:2,emp:1}});
 if(k==='nigromante_cobra')for(const m of cercanos(C,h,3.2*amp(h.f)))selvaEnvenena(C,m,1);
 if(k==='asesina_colmillos'){const m=cercanos(C,h,2.8).sort((a,b)=>(b.pon||0)-(a.pon||0))[0];if(m&&m.pon>1){const n=m.pon,x=m.x,z=m.z;m.pon=1;emit(C,'detona',{x,z,n});cuevaPega(C,m,.24*n,{eco:1,zona:1,emp:4});for(const o of cercanos(C,{x,z},3))if(o!==m)selvaEnvenena(C,o,2)}}}
const selvaEstalla=(C,s)=>{if(s.k==='viborea')selvaPozo(C,s.x,s.z,1.9,3)};
// Charco del jugador: el del báculo y el que deja el conjunto completo al rodar
const selvaPozo=(C,x,z,r,dur)=>claseArea(C,'ponzona',x,z,{r,cada:.5,dur,mult:.14,o:{pon:1,emp:0}});

// ---------- Trampas del templo: también lastiman a los monstruos ----------
// dardo: sale de la pared cuando cruzas su línea. piso: cede al pisarlo. bola: rueda de pared a pared.
const TRAMON={dardo:1.5,piso:2.6,bola:3,puas:1.3};
const trampaMon=(C,m,k)=>{if(m.trT>C.t)return;m.trT=C.t+.9;const B=BICHO[m.k];cuevaPega(C,m,TRAMON[k]*(B.boss?.5:1),{fijo:1,eco:1});if(vivo(m)&&!B.boss&&k!=='dardo'&&k!=='puas'){m.st='mareo';m.t=B.big?.7:1.3;m.y=0;m.up=false}};
const enPiso=(t,o)=>Math.abs(o.x-t.x)<CQ/2&&Math.abs(o.z-t.z)<CQ/2;
function trampaPaso(C,t,dt){const h=C.h,D=Math.hypot(h.x-t.x,h.z-t.z);if(D>26&&!t.s)return;const suelo=!(h.y>.5)&&!h.vuela;
 if(t.k==='dardo'){t.cd=Math.max(0,t.cd-dt);if(t.av>0){t.av-=dt;if(t.av<=0){if(t.n===3)emit(C,'escupe',{x:t.x,z:t.z});C.shots.push({i:C.uid++,x:t.x+Math.sin(t.a)*.4,z:t.z+Math.cos(t.a)*.4,vx:Math.sin(t.a)*12,vz:Math.cos(t.a)*12,r:.22,n:C.ref.atk*.6,l:t.l/12,tr:1,ob:'dardo'});if(--t.n>0)t.av=.16;else t.cd=2.2}return}
  if(t.cd>0||D>t.l+1)return;const dx=h.x-t.x,dz=h.z-t.z,al=dx*Math.sin(t.a)+dz*Math.cos(t.a),la=Math.abs(dx*Math.cos(t.a)-dz*Math.sin(t.a));if(al>0&&al<t.l&&la<.9){t.av=.42;t.n=3;emit(C,'clic',{x:t.x,z:t.z})}return}
 if(t.k==='piso'){const pisa=[];for(const m of C.mon)if(alcanza(m)&&!BICHO[m.k].fly&&!BICHO[m.k].quieto&&m.st!=='duerme'&&m.st!=='salta'&&m.st!=='columna'&&enPiso(t,m))pisa.push(m);const yo=suelo&&enPiso(t,h);
  if(!t.s){if(yo||pisa.length){t.s=1;t.t=.75;emit(C,'cruje',{x:t.x,z:t.z})}return}t.t-=dt;
  if(t.s===1){if(t.t<=0){t.s=2;t.t=2.6;emit(C,'hunde',{x:t.x,z:t.z})}else return}
  if(t.s===2){if(yo&&h.st!=='rueda'&&cuevaDuele(C,C.ref.atk*.9,t.x,t.z,{suelo:1,frena:.7})){const a=Math.atan2(h.x-t.x,h.z-t.z);h.vx=Math.sin(a)*11;h.vz=Math.cos(a)*11}for(const m of pisa)trampaMon(C,m,'piso');if(t.t<=0){t.s=3;t.t=1}return}
  if(t.t<=0)t.s=0;return}
 // bola
 if(!t.s){t.cd-=dt;if(t.cd<=0&&C.room===t.room){t.s=1;t.t=1;emit(C,'rueda2',{x:t.x,z:t.z})}return}
 if(t.s===1){t.t-=dt;if(t.t<=0){t.s=2;t.d=0}return}
 t.d+=dt*7.8;const w=t.ida?t.a:t.a+Math.PI,x0=t.ida?t.x:t.x2,z0=t.ida?t.z:t.z2;t.bx=x0+Math.sin(w)*t.d;t.bz=z0+Math.cos(w)*t.d;const p={x:t.bx,z:t.bz};
 if(!(h.y>.9)&&!h.vuela&&near(p,h)<TRABOLA+h.r*.7&&cuevaDuele(C,C.ref.atk*1.1,p.x,p.z,{suelo:1})){const a=Math.atan2(h.x-p.x,h.z-p.z);h.vx=Math.sin(a)*13;h.vz=Math.cos(a)*13}
 for(const m of C.mon)if(alcanza(m)&&!BICHO[m.k].fly&&near(p,m)<TRABOLA+m.r*.7){if(!(m.trT>C.t))fisEmpuja(m,Math.atan2(m.x-p.x,m.z-p.z),9);trampaMon(C,m,'bola')}
 for(const q of C.props)if(q.k==='vasija'&&!q.rota&&near(p,q)<TRABOLA+.3)cuevaVasija(C,q);
 if(t.d>=t.l){t.s=0;t.cd=3.4;t.ida=!t.ida;emit(C,'temblor',{x:t.bx,z:t.bz,chico:1})}}
const TRABOLA=.95;
// Reparte trampas en una zona de la mazmorra. n: cuántas clases distintas
function selvaTrampas(C,r,l){const N=CN,X=i=>i%N,Y=i=>Math.floor(i/N),bo=C.E.flatMap(e=>e.a===r.i?e.pa.c:e.b===r.i?e.pb.c:[]),lib=i=>C.map[i]&&C.zn[i]===r.i,c=i=>[(X(i)+.5)*CQ,(Y(i)+.5)*CQ],DIR=[[0,1,0],[1,0,Math.PI/2],[0,-1,Math.PI],[-1,0,-Math.PI/2]];
 const largo=(i,[a,b])=>{let n=0,x=X(i),y=Y(i);while(lib(cidx(x,y))&&n<30){n++;x+=a;y+=b}return n};
 for(const k of l){
  if(k==='dardo'){const op=[];for(const i of r.cel)if(lib(i))for(const d of DIR){const at=cidx(X(i)-d[0],Y(i)-d[1]);if(!C.map[at]&&!C.liq[at]&&largo(i,d)>=5)op.push([i,d])}for(let n=r.ra>5?4:3;n--&&op.length;){const[i,d]=op.splice(ri(0,op.length-1),1)[0],[x,z]=c(i);if(C.traps.some(t=>t.k==='dardo'&&Math.hypot(t.x-x,t.z-z)<4.5)){n++;continue}C.traps.push({k,x:x-d[0]*.85,z:z-d[1]*.85,a:d[2],l:largo(i,d)*CQ,cd:rnd(),av:0,n:0,room:r.i})}}
  if(k==='piso'){const op=r.cel.filter(i=>lib(i)&&Math.hypot(X(i)-r.tx,Y(i)-r.ty)>1.5&&!bo.some(b=>Math.hypot(X(b)-X(i),Y(b)-Y(i))<2.6));if(op.length)for(let g=r.ra>5?3:2;g--;){const i=pick(op);for(const j of[i,i+1,i+N,i+N+1])if(op.includes(j)&&rnd()<.85&&!C.traps.some(t=>t.k==='piso'&&t.i===j)){const[x,z]=c(j);C.traps.push({k,x,z,i:j,s:0,t:0,room:r.i})}}}
  if(k==='bola'){let me=null,ml=0;for(let j=0;j<14;j++){const i=pick(r.cel),d=DIR[j%2];if(!lib(i))continue;let x=X(i),y=Y(i);while(lib(cidx(x-d[0],y-d[1]))){x-=d[0];y-=d[1]}const q=cidx(x,y),n=largo(q,d);if(n>ml){ml=n;me=[q,d]}}if(me&&ml>4){const[x,z]=c(me[0]),d=me[1],L=(ml-1)*CQ;C.traps.push({k,x,z,x2:x+d[0]*L,z2:z+d[1]*L,bx:x,bz:z,a:d[2],l:L,ida:true,s:0,t:0,d:0,cd:1+rnd()*2,room:r.i})}}}
 // las púas no comparten lugar con una losa ni con el surco de la bola
 C.traps=C.traps.filter(t=>t.k||!C.traps.some(o=>o.k==='piso'?enPiso(o,t):o.k==='bola'&&Math.abs((t.x-o.x)*Math.cos(o.a)-(t.z-o.z)*Math.sin(o.a))<1.2&&o.room===r.i&&Math.hypot(t.x-(o.x+o.x2)/2,t.z-(o.z+o.z2)/2)<o.l/2+1.5))}

// ---------- El agua de la selva: quien la vadea a pie puede despertar a un caimán ----------
function selvaAgua(S,C,dt){const h=C.h,i=Math.floor(h.z/CQ)*C.n+Math.floor(h.x/CQ);if(C.caT>C.t||h.vuela||!h.en||C.bio[i]!==6)return;C.caiman=(C.caiman||0)+dt;if(C.caiman<2.4)return;C.caiman=0;C.caT=C.t+16;
 C.mon=C.mon.filter(m=>!m.rio||near(m,h)<45);if(C.mon.some(m=>m.rio&&vivo(m)))return;
 for(let t=0;t<24;t++){const a=rnd()*6.28,d=2.8+rnd()*2.5,x=h.x+Math.sin(a)*d,z=h.z+Math.cos(a)*d;if(!aguaEn(C,x,z)||!cuevaLibre(C,x,z,.8))continue;const g=C.ref,f=clamp(S.lvl,BIOMA[6].min+HISN*S.his.d,BIOMA[6].min+HISN*S.his.d+8);C.ref=cuevaRef(S,f);const m=cuevaMon(C,'caiman',x,z,C.room,false);C.ref=g;m.rio=1;m.cd=.2;m.prox='golpe';emit(C,'emerge',{x,z});return}}
