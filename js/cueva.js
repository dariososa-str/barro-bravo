'use strict';
// La Cueva Honda: mazmorra de acción en tiempo real. Sin DOM: genera el mapa, avanza la simulación
// con cuevaPaso(C, entrada, dt) y deja en C.ev los sucesos para que la pantalla los anime.
const CQ=2,CN=128; // metros por baldosa y lado del mapa de la cueva, en baldosas
const CUEMAX=50;
// hp y atk son proporciones de un rival normal de ese nivel; v: metros por segundo; r: radio; cd: pausa entre ataques
const BICHO={
 babosa:{n:'Babosa de barro',hp:.34,atk:1,v:2.1,r:.55,cd:1.3},
 babosita:{n:'Babosita',hp:.12,atk:.6,v:3,r:.34,cd:1},
 murcielago:{n:'Murciélago colmilludo',hp:.2,atk:.95,v:3.6,r:.42,cd:1.7,fly:1},
 hongo:{n:'Hongo escupidor',hp:.28,atk:.95,v:1.3,r:.5,cd:2.1},
 escarabajo:{n:'Escarabajo acorazado',hp:.5,atk:1.6,v:1.7,r:.7,cd:1.9},
 arana:{n:'Araña saltarina',hp:.17,atk:.8,v:3.9,r:.42,cd:1.2},
 mimo:{n:'Cofre mordedor',hp:.8,atk:1.4,v:3.2,r:.6,cd:1.1},
 golem:{n:'Guardián de piedra',hp:2.4,atk:1.5,v:1.7,r:1,cd:1.5,big:1},
 sapo:{n:'El Tragabarro',hp:7.5,atk:1.45,v:1.4,r:1.75,cd:1.1,big:1,boss:1}};
const DONES={
 brasa:{n:'Puños de brasa',d:'Tus golpes queman: 45% de daño extra en 3 segundos.',c:'#e8632c'},
 estela:{n:'Rodada sísmica',d:'Al terminar de rodar, el suelo explota a tu alrededor.',c:'#a8713c'},
 piel:{n:'Piel de roca',d:'Recibes 25% menos de daño.',c:'#7d8790'},
 sed:{n:'Hambre vieja',d:'Cada monstruo vencido te cura 5% de la vida.',c:'#c8405e'},
 largo:{n:'Brazos largos',d:'Tus golpes llegan 35% más lejos.',c:'#1e88a8'},
 mazazo:{n:'Remate bestial',d:'El tercer golpe seguido hace 70% más de daño.',c:'#8a2aa8'},
 viento:{n:'Pies de viento',d:'Corres 18% más rápido y el aliento vuelve antes.',c:'#5a9e3a'},
 ira:{n:'Sangre hirviendo',d:'La furia se carga 70% más rápido.',c:'#d81b60'},
 rayo:{n:'Tormenta en la mano',d:'Cada cuarto golpe salta como un rayo a otros 3 monstruos.',c:'#c79a1a'},
 corazon:{n:'Corazón de mamut',d:'25% más de vida máxima, y te cura esa cantidad.',c:'#b84700'},
 eco:{n:'Eco de la cueva',d:'Tus habilidades se recargan 35% más rápido.',c:'#7747b5'},
 filo:{n:'Ojo de cazador',d:'20% más de golpes críticos.',c:'#2f8a57'}};
const cidx=(x,y)=>y*CN+x,ctile=v=>Math.floor(v/CQ);
// Con clase, la cueva acompaña tu nivel: cada profundidad suma vida y daño (cuevaMon)
// Cada profundidad tiene su nivel fijo: de 1 a 200 en 50 profundidades. Se entra por la que sigue, sin alejarse más de dos de la que va con tu nivel
const cueNivel=(S,d)=>Math.round(1+(d-1)*(NIVMAX-1)/(CUEMAX-1)),cueProf=l=>1+Math.floor((l-1)*(CUEMAX-1)/(NIVMAX-1));
const cueMax=S=>Math.min(CUEMAX,clamp((S.cue||0)+1,cueProf(S.lvl),cueProf(S.lvl)+2));

// El mapa y el armado de cada mazmorra están en mazmorra.js
// Botín del nivel de la zona. La mayor parte sale de tu clase; propio: premios que siempre son para ti
// Región de la que sale lo que cae aquí; -1 si no se sabe
const origenDe=C=>C.campo?C.bio?C.bio[pidx(clamp(Math.floor(C.h.x/CQ),0,PN-1),clamp(Math.floor(C.h.z/CQ),0,PN-1))]:-1:C.tema&&C.tema.rec?C.tema.rec[0]:-1;
const botin=(C,r,propio)=>{const mia=C.h.f.cl,cl=propio?mia:claseBotin(mia);return{...mkItem(C.f,r,undefined,cl,cl===mia?afinDe(C.dueno):null),b:origenDe(C)}};
// Joyas de mejora y Joyas del Guardián: van directo al morral de quien las gana
function cuevaJoyas(C,m){const B=BICHO[m.k];if(m.cria)return;const n=(B.boss?JOYJEFE:B.sub?JOYSUB:(B.big||m.eli)&&rnd()<JOYELI?1:0)*joyNivel(m.lvl),g=B.boss&&rnd()<GUARDP;
 if(n){C.loot.joyas+=n;emit(C,'joya',{x:m.x,z:m.z,n})}if(g){C.loot.guard[gradoG(m.lvl)]++;emit(C,'joya',{x:m.x,z:m.z,n:1,guard:1})}}
// Estado común a la cueva y al mundo abierto: luchador, referencias de monstruos y listas vacías.
const cuevaRef=(S,f)=>{const[max,atk,def]=refNivel(f);return{max:max*(1.45+.004*Math.min(f,50)),atk:atk*1.45,def:def*.7}};
function cuevaBase(S,f,d){
 return jugArma({d,R:[],E:[],map:null,doors:[],mon:[],shots:[],zon:[],drops:[],props:[],traps:[],ev:[],t:0,key:false,over:null,uid:1,kills:0,lum:[],n:CN,total:0},S,f)}
// Agua y lava. C.agu por baldosa: 1 agua clara, 2 agua honda, 3 lava clara, 4 lava honda. Lo claro se pisa; lo hondo solo se cruza con alas.
// Honda es la que tiene líquido en los cuatro costados, igual que el color oscuro del dibujo.
function aguaHace(n,moja,lava){const A=new Uint8Array(n*n);for(let y=4;y<n-4;y++)for(let x=4;x<n-4;x++){const i=y*n+x;if(moja(i))A[i]=(moja(i+1)&&moja(i-1)&&moja(i+n)&&moja(i-n)?2:1)+(lava(i)?2:0)}return A}
// Qué líquido hay, para el dibujo: 0 seco, 1 agua, 2 lava. Lo seco y los puentes toman el del líquido más cercano, así la orilla y lo que se ve entre tablones nunca cambian de líquido.
// k(a,b) da el líquido real de una baldosa. Devuelve w*h valores desde la baldosa x0,y0; con 0 donde no hay líquido a menos de dos baldosas
const LIQV=[];for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)if(a||b)LIQV.push([a,b,a*a+b*b]);LIQV.sort((p,q)=>p[2]-q[2]);
function liqTipos(k,x0,y0,w,h){const R=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let t=k(x0+x,y0+y);if(!t){let d=9,n=[0,0,0];for(const[a,b,q]of LIQV){if(q>d)break;const u=k(x0+x+a,y0+y+b);if(u){d=q;n[u]++}}t=n[1]>n[2]?1:n[2]?2:0}R[y*w+x]=t}return R}
const aguaEn=(C,x,z)=>C.agu&&C.agu[ctile(z)*C.n+ctile(x)]||0,AGUAV=.72;
// Lo que frena tiros y miradas: paredes y puertas, pero no el agua
const cuevaMuro=(C,x,z)=>cuevaSolid(C,x,z,true);
const cuevaSolid=(C,x,z,al)=>{const a=ctile(x),b=ctile(z);if(a<0||b<0||a>=C.n||b>=C.n)return true;const i=b*C.n+a;const q=C.agu?C.agu[i]:0;return!C.map[i]&&!(q&&(al||q%2))||C.doors.some(d=>d.shut&&d.cells.includes(i))};
const cuevaLibre=(C,x,z,r,al)=>!cuevaSolid(C,x-r,z-r,al)&&!cuevaSolid(C,x+r,z-r,al)&&!cuevaSolid(C,x-r,z+r,al)&&!cuevaSolid(C,x+r,z+r,al);
function cuevaLugar(C,r,m=1,lejos=0){for(let i=0;i<60;i++){const x=(r.x0+m+rnd()*(r.w-2*m))*CQ,z=(r.y0+m+rnd()*(r.h-2*m))*CQ;if((!C.zn||C.zn[ctile(z)*C.n+ctile(x)]===r.i)&&!aguaEn(C,x,z)&&cuevaLibre(C,x,z,.75)&&(!lejos||Math.hypot(x-C.h.x,z-C.h.z)>lejos))return[x,z]}return[r.x,r.z]}
function cuevaMon(C,k,x,z,room,asleep=true){const B=BICHO[k],hp=Math.max(1,Math.round(C.ref.max*B.hp)),m={i:C.uid++,k,x,z,hx:x,hz:z,room,hp,max:hp,atk:C.ref.atk*B.atk,def:C.ref.def,lvl:C.f,r:B.r,dir:rnd()*6.28,st:asleep?'duerme':'nace',t:asleep?0:.7,cd:.5+rnd()*B.cd,y:0,kx:0,kz:0,burn:0,burnN:0,cold:0,a:rnd()*6.28,side:rnd()<.5?1:-1,pat:0},R=rivalDe(C,m);if(R)m.max=m.hp=Math.max(1,Math.round(hp*rivalVida(R,m.lvl)));C.mon.push(m);return m}

// ---------- Simulación ----------
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),emit=(C,t,o={})=>C.ev.push(C.J.length>1?{t,j:C.ja,...o}:{t,...o}),don=(C,k)=>C.dones.includes(k);
const giro=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// Mueve resbalando contra las paredes. Devuelve true si algo lo frenó.
function cuevaMueve(C,o,dx,dz,r=o.r){const R=Math.min(r,.85),n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.4));let hit=false;for(let i=0;i<n;i++){if(cuevaLibre(C,o.x+dx/n,o.z,R,o.al))o.x+=dx/n;else hit=true;if(cuevaLibre(C,o.x,o.z+dz/n,R,o.al))o.z+=dz/n;else hit=true}return hit}
const vivo=m=>m.hp>0,alcanza=m=>vivo(m)&&m.st!=='nace'&&!m.up;
// Con varios jugadores, cada objeto del piso es de uno (d.j) y solo él lo junta
function cuevaDrop(C,x,z,k,n){const a=rnd()*6.28;C.drops.push({i:C.uid++,k,x,z,vx:Math.cos(a)*2.4,vz:Math.sin(a)*2.4,n,t:0,...C.J.length>1&&k!=='llave'?{j:C.ja}:null})}
function cuevaCura(C,n){const h=C.h,v=Math.round(Math.min(h.max-h.hp,n));if(v>0){h.hp+=v;jugActua(C);emit(C,'cura',{x:h.x,z:h.z,n:v})}return v}
// Daño del jugador a un monstruo. mult: proporción del ataque; o: {emp, stun, burn, frost, pesado, fijo}
function cuevaPega(C,m,mult,o={}){
 const h=C.h,F=h.f;if(!alcanza(m))return 0;m.por=C.ja;jugHace(C);if(C.J.length>1)jugEscala(C,m);
 const cr=o.crit||!o.fijo&&rnd()<F.crit+(don(C,'filo')?.2:0);
 let n=F.atk*mult*mit(F,m)*(cr?F.critM:1)*(.92+rnd()*.16)*(h.buff>0&&!o.aliado?h.buffM:1)*claseFuerza(C,m,o)*(1+BESM*besRango(C.bes&&C.bes[m.k])),block=false;
 if(m.st==='duerme'||m.st==='vuelve')cuevaDespierta(C,C.R[m.room]);
 // El caparazón frena de frente: hay que rodearlo, aturdirlo o usar un golpe pesado.
 if((m.k==='escarabajo'||BICHO[m.k].esc)&&m.st!=='mareo'&&!o.pesado&&!o.fijo&&Math.abs(giro(m.dir,Math.atan2(h.x-m.x,h.z-m.z)))<1){n*=.2;block=true}
 if(eliTiene(m,'petreo'))n*=.67;if(BICHO[m.k].muda&&!m.forma)n*=.8;if(BICHO[m.k].guardia&&malditaGuardia(C,m)||m.duro>C.t){n*=m.duro>C.t?.25:.5;if(!o.zona)block=true}if(BICHO[m.k].sombra){const q=cristalSombra(C,m);n*=q;if(q<1&&!o.zona)block=true}n=Math.max(1,Math.round(safe(n)));m.uh=C.t;m.hp-=n;m.hurt=.16;if(C.J.length>1){m.odio=m.odio||{};m.odio[C.ja]=(m.odio[C.ja]||0)+n}emit(C,'golpe',{x:m.x,z:m.z,n,cr,block,i:m.i,h:BICHO[m.k].big?2.4:1.2,fijo:o.fijo});
 if(!o.fijo){const e=o.ox!==undefined&&Math.hypot(m.x-o.ox,m.z-o.oz)>.3,a=e?Math.atan2(m.x-o.ox,m.z-o.oz):Math.atan2(m.x-h.x,m.z-h.z);fisEmpuja(m,a,o.emp||3);if(!o.zona)m.imp=Math.min(3,mult);
  {const l=F.leech+(h.liche>0?h.licheL:0);if(l){if(!(h.robT>C.t-1)){h.robT=C.t;h.robN=0}const q=Math.min(n*l*(o.zona?.25:.5),h.max*ROBOSEG-h.robN);if(q>0){h.robN+=q;cuevaCura(C,q)}}}
  if(!o.zona){if(h.filo>0){m.burn=3;m.burnN=Math.max(m.burnN,F.atk*mit(F,m)*h.filoN);m.ven=1}if(F.el&&!o.eco&&vivo(m)&&rnd()<.22){o={...o,...ELQ[F.el]};if(F.el==='rayo'){emit(C,'rayo',{x:h.x,z:h.z,x2:m.x,z2:m.z});cuevaPega(C,m,.5,{fijo:1})}}}if(!C.fur)h.rage=Math.min(100,h.rage+3.2*F.rageM*(don(C,'ira')?1.7:1));
  if(don(C,'brasa')&&!o.eco){m.burn=3;m.burnN=n*.15}if(o.burn){m.burn=3;m.burnN=Math.max(m.burnN,F.atk*mit(F,m)*o.burn)}if(o.frost)m.cold=3.5;if(o.pon)selvaEnvenena(C,m,o.pon);if(o.san)malditaSangra(C,m,o.san);if(!o.zona&&UNI[F.wk]==='maldita')malditaSangra(C,m,1);if(!o.zona&&UNI[F.wk]==='selva')selvaEnvenena(C,m,1);if(!o.zona&&!o.eco&&UNI[F.wk]==='cristal'&&rnd()<.3)cristalRebote(C,m);
  if(o.stun&&!BICHO[m.k].boss&&rnd()<o.stun&&vivo(m)){m.st='mareo';m.t=1.3;m.y=0}}
 if(eliTiene(m,'espinoso')&&!o.fijo&&!o.zona&&vivo(m)&&near(m,h)<m.r+2.4&&!(m.esp>C.t)){m.esp=C.t+1.2;cuevaDuele(C,m.atk*.3,m.x,m.z,{suelo:1})}
 rivalCarne(C,m);mecanica(C,m,'herido',n);if(m.hp<=0)cuevaMuere(C,m);return n}
// Cuánto vale cada criatura común: en el mundo hay muchas más, así que cada una deja menos. Jefes y subjefes no cambian
const comun=(C,B)=>B.boss||B.sub?1:C.campo?1/3:.5;
// Lo que deja un monstruo a cada uno que cobra
function cuevaPremio(C,m,w){cuevaJoyas(C,m);const B=BICHO[m.k],px=C.campo&&C.R[m.room]&&BIOMA[C.R[m.room].b]?BIOMA[C.R[m.room].b].px||1:1;C.loot.xp=safe(C.loot.xp+winXp(m.lvl)*.16*w*comun(C,B)*px*xpDif(C.dueno?C.dueno.lvl:m.lvl,m.lvl));for(let i=0;i<(B.boss?14:B.sub?9:B.big?C.campo?4:6:m.eli?C.campo?3:5:m.cria?0:m.k==='babosita'?C.campo?0:1:C.campo?+(rnd()<.7):2);i++)cuevaDrop(C,m.x,m.z,'moneda',winGold(C.f)*.07*(B.boss?2:1));
 if(don(C,'sed'))cuevaCura(C,C.h.max*.05);if(C.h.f.cl){if(C.h.f.M.kheal)cuevaCura(C,C.h.max*C.h.f.M.kheal);if(C.h.f.cl==='nigromante')C.tumbas.push({x:m.x,z:m.z,t:12})}if(rnd()<(B.big?1:C.campo?.08:.13))cuevaDrop(C,m.x,m.z,'carne',.16)}
const cuevaCuenta=(C,m)=>{if(C.bes)C.bes[m.k]=(C.bes[m.k]||0)+1;criaBotin(C,m)},cuevaMimo=(C,m)=>{if(m.k==='mimo')for(const r of[2,1])cuevaDrop(C,m.x,m.z,'objeto',botin(C,r))};
function cuevaMuere(C,m){
 {const B=BICHO[m.k];if(B.rev&&!m.rev&&(B.rev>1||rnd()<.6)){m.rev=1;m.hp=Math.ceil(m.max*.4);m.st='nace';m.t=.7;m.burn=0;C.zon=C.zon.filter(z=>z.m!==m);emit(C,'revive',{x:m.x,z:m.z});return}}
 m.hp=0;m.st='muerto';fisMuere(C,m);mecanica(C,m,'muere');C.kills++;C.zon=C.zon.filter(z=>z.m!==m||z.estalla);const cob=jugCobran(C,m),otros=f=>{for(const j of cob)if(j!==C.ja)jugCon(C,j,f)};cuevaCuenta(C,m);islaSorpresa(C,m);selvaMuere(C,m);const B=BICHO[m.k],w=rivalDe(C,m)?rivalDe(C,m).w*(m.eli&&B.big?1.2:1):B.big?4:m.cria?.3:m.k==='babosita'?.3:1;emit(C,'muere',{x:m.x,z:m.z,k:m.k,i:m.i,big:B.big,eli:m.eli,...C.J.length>1?{cob}:null});if(eliTiene(m,'volatil'))circ(C,m,m.x,m.z,2.5,1,1,{estalla:1});
 cuevaPremio(C,m,w);otros(()=>{cuevaCuenta(C,m);cuevaPremio(C,m,w);cuevaMimo(C,m)});
 if(m.k==='babosa')for(const s of[-1,1]){const b=cuevaMon(C,'babosita',m.x,m.z,m.room,false);b.t=.25;b.kx=s*5;b.kz=(rnd()-.5)*5}
 if(B.parte)for(let i=0;i<B.parte[1];i++){const b=cuevaMon(C,B.parte[0],m.x,m.z,m.room,false);b.t=.25;b.kx=i%2?-5:5}
 cuevaMimo(C,m);
 if(B.boss){for(const o of C.mon)if(vivo(o)&&o.room===m.room){o.hp=0;o.st='muerto';fisMuere(C,o);emit(C,'muere',{x:o.x,z:o.z,k:o.k,i:o.i})}cuevaLimpia(C,m.room);if(!C.campo)C.props.push({k:'cofre',x:C.R[m.room].x,z:C.R[m.room].z,room:m.room,r:.7,final:true});emit(C,'jefeCae',{x:m.x,z:m.z})}
 const r=C.R[m.room];if(r.live&&!C.mon.some(o=>o.room===m.room&&vivo(o))){
  if(r.wave){const w2=r.wave;r.wave=null;emit(C,'oleada');w2.forEach(k=>cuevaMon(C,k,...cuevaLugar(C,r,1,3),r.i,false))}
  else{r.live=false;r.done=true;C.doors.forEach(d=>{if(d.k==='reja'&&d.room===r.i)d.shut=false});cuevaLimpia(C,r.i);emit(C,'limpia',{room:r.i});if(!C.campo)C.J.forEach((J,j)=>{if(J.h.st==='caido'&&!J.fuera&&jugVarios(C))jugCon(C,j,()=>jugLevanta(C))});jugCada(C,()=>{if(!C.campo||near(C.h,m)<JUGCERCA)cuevaCura(C,C.h.max*.06)});
   if(r.k==='sub'){C.med++;C.pend=3;if(C.med>=C.subs)cuevaDrop(C,m.x,m.z,'llave',1);else emit(C,'media',{n:C.med,de:C.subs})}
   if(r.k==='trampas')C.props.push({k:'cofre',x:r.x,z:r.z,room:r.i,r:.6})}}}
// Borra las zonas y los tiros de una pelea que terminó. Con varios jugadores puede haber otra en curso en otro lado
function cuevaLimpia(C,room){if(!jugVarios(C)){C.zon=[];C.shots=[];return}const de=o=>o.m&&o.m.room!==room;C.zon=C.zon.filter(de);C.shots=C.shots.filter(de)}
function cuevaDespierta(C,r){if(r.live||r.done)return;const l=C.mon.filter(m=>m.room===r.i&&vivo(m));if(!l.length){r.done=true;return}
 r.live=true;l.forEach(m=>{if(m.st==='duerme'||m.st==='vuelve'){m.st='va';m.cd=.5+rnd()*1.2}});C.doors.forEach(d=>{if(d.k==='reja'&&d.room===r.i)d.shut=true});
 // nadie queda aplastado por la reja: si el luchador está en el umbral, entra
 const h=C.h;for(let i=0;i<20&&!cuevaLibre(C,h.x,h.z,h.r,h.al);i++){const a=Math.atan2(r.x-h.x,r.z-h.z);h.x+=Math.sin(a)*.3;h.z+=Math.cos(a)*.3}
 if(h.pet){h.pet.x=h.x;h.pet.z=h.z}
 // en la mazmorra se cierran las rejas: el grupo entra junto
 if(!C.campo&&jugVarios(C))C.J.forEach((J,j)=>{if(j!==C.ja&&!J.fuera&&!(C.zn&&C.zn[ctile(J.h.z)*C.n+ctile(J.h.x)]===r.i)){jugJunto(C,j,h);J.room=r.i}});
 emit(C,r.k==='jefe'?'jefe':C.campo?'alerta':'cierra',{room:r.i})}
// Probabilidad real de que un golpe no te toque
const esquivaDe=F=>Math.min(.35,(F.dodge||0)*.6);
function cuevaDuele(C,n,x,z,o={}){
 const h=C.h,F=h.f;if(h.inv>0||C.over||h.st==='caido')return false;jugActua(C);
 if(!o.suelo&&rnd()<esquivaDe(F)){emit(C,'esquiva',{x:h.x,z:h.z});h.inv=.3;return false}
 n=n*Math.max(DANOMIN,mit({lvl:C.f},F)*(1-(F.red||0))*(don(C,'piel')?.75:1)*(h.red>0?1-h.redM:1)*vigiaGuarda(C))*(.92+rnd()*.16);if(!o.suelo&&rnd()<F.block)n*=.4;
 n=Math.max(1,Math.round(safe(n)));const s=Math.min(h.sh,n);h.sh-=s;h.hp-=n-s;h.inv=.55;h.hurt=.25;h.rage=Math.min(100,h.rage+5);
 const a=Math.atan2(h.x-x,h.z-z);if(!o.suelo){const B=o.m&&BICHO[o.m.k],e=B?B.boss?11:B.big?9:6:6;h.vx+=Math.sin(a)*e;h.vz+=Math.cos(a)*e}emit(C,'duele',{x:h.x,z:h.z,n});
 const V=o.de||o.m;if(V&&BICHO[V.k]&&(BICHO[V.k].ven||eliTiene(V,'helado')))h.slow=Math.max(h.slow||0,1.1);if(V&&eliTiene(V,'vampiro')){const q=C.mon.find(m=>m.i===V.i);if(q&&vivo(q))rivalCura(C,q,.08)}if(o.frena)h.slow=Math.max(h.slow||0,o.frena);if(o.m&&BICHO[o.m.k]&&BICHO[o.m.k].da)BICHO[o.m.k].da(C,o.m);
 const pu=(F.thorn||0)+(h.espejo>0?h.espejoM:0);if(o.m&&pu&&vivo(o.m))cuevaPega(C,o.m,pu,{fijo:1});
 if(h.hp<=0&&F.save&&!h.saved){h.saved=true;h.hp=Math.round(h.max*F.save);h.inv=1.5;emit(C,'chispa',{x:h.x,z:h.z})}
 if(h.hp<=0){h.hp=0;jugCae(C)}return true}
// Los aliados reciben los golpes en proporción a la defensa del luchador
function cuevaDanoAliado(C,s,n){n=Math.max(1,Math.round(n*mit({lvl:C.f},C.h.f)));s.hp-=n;s.hurt=.2;emit(C,'aliadoDuele',{x:s.x,z:s.z,n});return true}
const zona=(C,o)=>{C.zon.push({i:C.uid++,k:'circ',t:0,T:.8,...o})};
const enZona=(z,p,r)=>{const dx=p.x-z.x,dz=p.z-z.z;if(z.k==='circ')return Math.hypot(dx,dz)<z.r+r*.5;if(z.k==='aro'){const d=Math.hypot(dx,dz);return d<z.r&&d>=z.r0};const s=Math.sin(z.a),c=Math.cos(z.a),al=dx*s+dz*c,la=Math.abs(dx*c-dz*s);return al>-r&&al<z.l&&la<z.w/2+r*.6};
function cuevaTiro(C,m,a,v=6.5,r=.26){C.shots.push({i:C.uid++,x:m.x+Math.sin(a)*(m.r+.2),z:m.z+Math.cos(a)*(m.r+.2),vx:Math.sin(a)*v,vz:Math.cos(a)*v,r,n:m.atk,l:3,m})}
function cuevaVasija(C,p){p.rota=true;emit(C,'rompe',{x:p.x,z:p.z});const q=rnd();if(q<.62)for(let i=0;i<2;i++)cuevaDrop(C,p.x,p.z,'moneda',winGold(C.f)*.06);else if(q<.76)cuevaDrop(C,p.x,p.z,'carne',.12)}
function cuevaRaja(C,d){if(C.t<(d.pausa||0))return;d.pausa=C.t+.15;d.hp--;emit(C,'pared',{x:d.x,z:d.z});if(d.hp<=0){d.shut=false;emit(C,'secreto',{x:d.x,z:d.z})}}
// Golpe en abanico frente al luchador
function cuevaTajo(C,dir,reach,arc,mult,o={}){const h=C.h;let n=0;
 for(const m of C.mon)if(alcanza(m)){const d=near(h,m)-m.r;if(d<reach&&(d<.35||Math.abs(giro(dir,Math.atan2(m.x-h.x,m.z-h.z)))<arc)){if(cuevaPega(C,m,mult,o))n++}}
 for(const p of C.props)if(!p.rota&&p.k==='vasija'&&near(h,p)<reach+.5&&Math.abs(giro(dir,Math.atan2(p.x-h.x,p.z-h.z)))<arc+.4)fisObjeto(C,p,Math.atan2(p.x-h.x,p.z-h.z),o.pesado?11:8);
 for(const l of C.lum)if(near(h,l)<reach+.6&&Math.abs(giro(dir,Math.atan2(l.x-h.x,l.z-h.z)))<arc+.4)cristalEnciende(C,l);
 for(const d of C.doors)if(d.k==='rajada'&&d.shut&&near(h,d)<reach+1.6)cuevaRaja(C,d);
 if(n&&don(C,'rayo')&&!o.eco){h.hits++;if(h.hits%4===0){const l=C.mon.filter(m=>alcanza(m)&&near(m,h)<8).sort((a,b)=>near(b,h)-near(a,h)).slice(0,3);l.forEach(m=>{emit(C,'rayo',{x:h.x,z:h.z,x2:m.x,z2:m.z});cuevaPega(C,m,.7,{eco:1,emp:1})})}}
 return n}
function cuevaDones(C,n=3){const l=Object.keys(DONES).filter(k=>!C.dones.includes(k)),o=[];while(o.length<Math.min(n,l.length)){const k=pick(l);if(!o.includes(k))o.push(k)}C.pick=o.length?o:null;if(o.length)emit(C,'elige')}
function cuevaDon(C,k){if(!C.pick||!C.pick.includes(k))return false;C.pick=null;C.dones.push(k);if(k==='corazon'){const x=Math.round(C.h.max*.25);C.h.max+=x;C.h.hp+=x}return true}

// Con alas y VUELAT segundos sin pelear, el luchador vuela: va más rápido y pasa por encima de todo. Pelear lo baja.
// A pie, lo claro lo frena y la lava quema de a poco, sin llegar a matar.
// Si deja de volar sobre lo hondo, sigue en el aire hasta tocar suelo.
const VUELAT=3,VUELAV=1.1;
function aguaPaso(C,dt){const h=C.h;if(!C.agu)return;
 const quieto=h.f.gear&&h.f.gear.alas&&!C.R.some(r=>r.live)&&h.st!=='golpe'&&h.st!=='caido'&&!(h.hurt>0)&&!(h.cast>0);h.paz=quieto?(h.paz||0)+dt:0;
 const v=h.paz>=VUELAT;if(v!==!!h.vuela){h.vuela=v;emit(C,v?'vuela':'aterriza',{x:h.x,z:h.z})}h.al=v||!cuevaLibre(C,h.x,h.z,h.r);h.en=h.al||h.y>.1?0:aguaEn(C,h.x,h.z);if(!h.en){h.lat=0;return}
 h.lat=(h.lat||0)+dt;if(h.lat<.4)return;h.lat=0;if(h.en>2&&h.st!=='caido'){const n=Math.min(h.hp-1,Math.max(1,Math.round(h.max*.018)));if(n>0){h.hp-=n;emit(C,'lava',{x:h.x,z:h.z,n})}}else if(h.mov||h.st==='rueda')emit(C,'chapoteo',{x:h.x,z:h.z})}
// in: {x,z: dirección de movimiento, aim: ángulo o null, golpe, rueda, caldo, furia, hab: clave}
// Con un jugador, I es su entrada. Con varios, una lista: I[j] es la del jugador j. En grupo elegir un don no detiene a nadie
function cuevaPaso(C,I,dt){
 const uno=!jugVarios(C);if(C.over||uno&&C.pick)return;C.t+=dt;
 if(uno)cuevaJugador(C,I,dt);else{const N={x:0,z:0};jugCada(C,j=>C.h.st==='caido'?clasePaso(C,dt):cuevaJugador(C,I&&I[j]||N,dt),true);jugCaidos(C,dt)}
 cuevaMundo(C,dt)}
function cuevaJugador(C,I,dt){
 const h=C.h,F=h.f;
 for(const k of['inv','hurt','buff','red','slow','lio'])h[k]=Math.max(0,(h[k]||0)-dt);for(const k in h.cd)h.cd[k]=Math.max(0,h.cd[k]-dt);
 aguaPaso(C,dt);h.air=Math.min(h.airM,h.air+dt*(don(C,'viento')?.95:.65)*(1+F.M.air));h.rage=Math.min(100,h.rage);
 let mx=I.x||0,mz=I.z||0;const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}if(h.lio>0){mx=-mx;mz=-mz}const mov=ml>.15;
 const sp=(4.7+Math.min(1.1,F.spd/(F.spd+60)*1.6))*(don(C,'viento')?1.18:1)*(h.slow>0?.55:1)*(h.en?AGUAV:1)*(h.vuela?VUELAV:1)*(1+F.M.vel+(h.oculto>0?.25:0));
 clasePaso(C,dt);if(I.hab)claseHabil(C,I.hab,I);if(I.furia)cuevaFuria(C,I);furPaso(C,dt);
 if(I.caldo&&h.caldo>0&&h.hp<h.max){h.caldo--;cuevaCura(C,h.max*.4);emit(C,'caldo')}
 // rodar corta cualquier golpe: la respuesta siempre está disponible si queda aliento
 if(I.rueda&&h.air>=1&&(h.st==='libre'||h.st==='golpe')){h.air--;h.st='rueda';h.t=.34;h.inv=Math.max(h.inv,.36);if(mov)h.dir=Math.atan2(mx,mz);h.chain=0;emit(C,'rueda',{x:h.x,z:h.z});if(h.f.M&&h.f.M.vigia)vigiaLuz(C);if(h.f.M&&h.f.M.vibora)selvaPozo(C,h.x,h.z,1.8,3);if(h.f.M&&h.f.M.reflejo)cristalReflejo(C);if(h.f.M&&h.f.M.sangre)malditaRueda(C)}
 const K=CLASE[F.cl],per=K.per*F.slow/(1+F.M.vatk),heavy=()=>h.chain%3===2;
 if(h.st==='libre'&&I.golpe){
  let a=I.aim!==undefined&&I.aim!==null?I.aim:mov?Math.atan2(mx,mz):h.dir,best=null,bd=K.lejos?16:9; // ayuda de puntería hacia el más cercano en esa dirección
  for(const m of C.mon)if(alcanza(m)){const d=near(h,m)-m.r,g=Math.abs(giro(a,Math.atan2(m.x-h.x,m.z-h.z)));const L=K.alc;if(d<L&&(g<(K.lejos?I.aim==null?1.5:.35:1.1)||d<(K.lejos?L:1)&&I.aim==null)&&(K.lejos?m.st!=='duerme'||g<.5:1)&&d+g*(K.lejos?3:1)<bd&&(!K.lejos||vista(C,h,m))){bd=d+g;best=m}}
  if(best)a=Math.atan2(best.x-h.x,best.z-h.z);if(h.last===undefined||C.t-h.last>.9)h.chain=0;h.dir=a;h.st='golpe';h.T=per*(heavy()?1.35:1);h.t=h.T;h.did=false;emit(C,'zas',{pesado:heavy()})}
 if(h.st==='golpe'){h.t-=dt;const q=1-h.t/h.T;const lj=K.lejos;if(!lj&&q>.3&&q<.6)cuevaMueve(C,h,Math.sin(h.dir)*3.4*dt,Math.cos(h.dir)*3.4*dt);else if(mov)cuevaMueve(C,h,mx*sp*(lj?.6:.4)*dt,mz*sp*(lj?.6:.4)*dt);
  if(!h.did&&q>=.45){h.did=true;const H=heavy();if(K)claseGolpe(C,H);else cuevaTajo(C,h.dir,(H?2.3:1.95)*(don(C,'largo')?1.35:1),H?1.5:1.05,(H?1.55*(don(C,'mazazo')?1.7:1):1)*per/.4,{pesado:H,emp:H?7:3})}
  if(h.t<=0){h.st='libre';h.chain++;h.last=C.t}}
 else if(h.st==='rueda'){h.t-=dt;cuevaMueve(C,h,Math.sin(h.dir)*(h.murci>0?14:11.5)*dt,Math.cos(h.dir)*(h.murci>0?14:11.5)*dt);if(h.t<=0){h.st='libre';if(don(C,'estela')){emit(C,'onda',{x:h.x,z:h.z,r:2.4});for(const m of C.mon)if(alcanza(m)&&near(m,h)-m.r<2.4)cuevaPega(C,m,.8,{emp:6,pesado:1})}}}
 else if(K&&claseEstado(C,dt)){}
 else if(h.st==='furia'){h.t-=dt;if(h.t<=0)h.st='libre'}
 else{fisAnda(C,h,mx*sp,mz*sp,mov,dt);if(mov)h.dir+=giro(h.dir,Math.atan2(mx,mz))*Math.min(1,dt*16)}
 if(h.st!=='libre'){const q=h.st==='rueda'?sp:0;h.ix=Math.sin(h.dir)*q;h.iz=Math.cos(h.dir)*q}
 h.mov=mov&&h.st==='libre';if(h.vx||h.vz){cuevaMueve(C,h,h.vx*dt,h.vz*dt);const k=Math.exp(-dt*9);h.vx*=k;h.vz*=k;if(Math.abs(h.vx)+Math.abs(h.vz)<.05)h.vx=h.vz=0}
 // sala actual
 if(C.zn){const i=C.zn[ctile(h.z)*C.n+ctile(h.x)];if(i>=0){const r=C.R[i];C.room=i;if(!r.seen){r.seen=true;emit(C,'sala',{room:i})}if(!r.done&&!r.live)cuevaDespierta(C,r)}}
 else for(const r of C.R){const x=h.x/CQ-r.x0,z=h.z/CQ-r.y0;if(x>.25&&z>.25&&x<r.w-.25&&z<r.h-.25){C.room=r.i;if(!r.seen){r.seen=true;emit(C,'sala',{room:r.i})}if(!r.done&&!r.live&&x>.7&&z>.7&&x<r.w-.7&&z<r.h-.7)cuevaDespierta(C,r);break}}}
// Lo que es de todos: puertas, monstruos, objetos, zonas y tiros
function cuevaMundo(C,dt){
 for(const d of C.doors)if(d.k==='llave'&&d.shut&&jugDist(C,d)<2.6){if(C.key){d.shut=false;emit(C,'abre',{x:d.x,z:d.z})}else if(!(d.msg>C.t)){d.msg=C.t+4;emit(C,'cerrada')}}
 for(const m of[...C.mon])if(vivo(m))cuevaIA(C,m,dt);else fisCuerpo(C,m,dt);C.ja=0;fisProps(C,dt);
 C.mon=C.mon.filter(m=>vivo(m)||(m.fade=(m.fade||0)+dt)<FISF);
 // objetos del piso
 jugCada(C,()=>{const h=C.h;for(const p of C.props){if(p.rota||p.used||near(h,p)>p.r+1)continue;
  if(p.k==='cofre'){p.used=true;if(p.fake){p.rota=true;const m=cuevaMon(C,'mimo',p.x,p.z,p.room,false);m.t=.35;const r=C.R[p.room];r.done=false;r.live=false;m.st='duerme';cuevaDespierta(C,r);m.st='nace';emit(C,'mimo',{x:p.x,z:p.z})}
   else{emit(C,'cofre',{x:p.x,z:p.z,final:p.final,id:p.id});const lot=p.final?[Math.min(4,rollRar(.1+C.luck+.01*C.d)),2]:[p.rare?2:Math.min(3,rollRar(.08+C.luck))];const da=()=>{lot.forEach((r,i)=>cuevaDrop(C,p.x,p.z,'objeto',botin(C,p.final&&!i?Math.max(3,r):p.rare?Math.max(2,r):Math.max(1,r))));for(let i=0;i<(p.final?16:7);i++)cuevaDrop(C,p.x,p.z,'moneda',winGold(C.f)*.1);if(p.final)C.loot.bones+=1+Math.floor(C.d/3);C.loot.joyas+=JOYCOF*joyNivel(C.f)};da();
    // el cofre es de todos los que están cerca: cada uno recibe lo suyo
    if(jugVarios(C)){const yo=C.ja;C.J.forEach((J,j)=>{if(j!==yo&&!J.fuera&&(!C.campo||near(J.h,p)<JUGCERCA))jugCon(C,j,da)})}if(p.final)C.exit={x:p.x,z:p.z+4,t:0}}}
  else if(p.k==='fuente'&&!C.R[p.room].live&&(h.hp<h.max*.9||h.caldo<2)){p.used=true;cuevaCura(C,h.max*.6);h.caldo=Math.max(h.caldo,2);emit(C,'fuente',{x:p.x,z:p.z})}
  else if(p.k==='altar'&&!C.R[p.room].live){p.used=true;jugCada(C,()=>cuevaDones(C),true)}}});
 if(C.pend){C.pend=0;jugCada(C,()=>cuevaDones(C),true)}
 for(const d of C.drops){d.t+=dt;if(jugVarios(C)){C.ja=d.j===undefined?jugCerca(C,d):d.j;if(C.h.st==='caido'&&d.t>.45)continue}const h=C.h;const k=Math.exp(-dt*5);if(Math.abs(d.vx)+Math.abs(d.vz)>.1)cuevaMueve(C,d,d.vx*dt,d.vz*dt,.2);d.vx*=k;d.vz*=k;const l=near(h,d);if(d.t>.45){if(l<(d.k==='carne'&&h.hp>=h.max?0:2.6)){const s=(9+d.t*2)*dt/Math.max(l,.1);d.x+=(h.x-d.x)*Math.min(1,s);d.z+=(h.z-d.z)*Math.min(1,s)}
   if(l<.65&&!(d.k==='carne'&&h.hp>=h.max)){d.fin=true;if(d.k==='recurso'&&C.rec)C.rec[d.n]=Math.min(9999,(C.rec[d.n]||0)+1);if(d.k==='moneda')C.loot.gold=safe(C.loot.gold+d.n);if(d.k==='carne')cuevaCura(C,h.max*d.n);if(d.k==='llave')C.key=true;if(d.k==='objeto')C.loot.items.push(d.n);emit(C,'toma',{k:d.k,n:d.n,x:d.x,z:d.z})}}}
 C.ja=0;C.drops=C.drops.filter(d=>!d.fin);
 for(const z of C.zon){z.t+=dt;if(z.t>=z.T&&z.dura)selvaCharca(C,z);else if(z.t>=z.T){z.fin=true;emit(C,'revienta',{x:z.x,z:z.z,r:z.r||1,k:z.k,a:z.a,l:z.l,roca:z.roca,fuego:z.fuego,rayo:z.rayo,luz:z.luz,hada:z.hada,alma:z.alma,vuelve:z.vuelve,soga:z.soga,tumba:z.tumba,r0:z.r0,ob:z.ob});if(z.n)jugCada(C,()=>{const h=C.h;if(enZona(z,h,h.r)&&!(h.y>.5)&&cuevaDuele(C,z.n,z.x,z.z,{m:z.m,frena:z.frena,zona:1})&&z.tira)selvaTira(C,z.m);for(const s of C.siervos)if(!s.vuela&&enZona(z,s,s.r))cuevaDanoAliado(C,s,z.n)})}}C.zon=C.zon.filter(z=>!z.fin);
 for(const s of C.shots){s.l-=dt;s.x+=s.vx*dt;s.z+=s.vz*dt;let al;for(const j of jugLista(C)){C.ja=j;al=C.siervos.find(a=>!a.vuela&&near(a,s)<s.r+a.r);if(al)break}if(cuevaMuro(C,s.x,s.z))s.l=0;else if(al){s.l=0;cuevaDanoAliado(C,al,s.n)}else if(s.tr&&(s.q=C.mon.find(m=>alcanza(m)&&near(m,s)<s.r+m.r))){s.l=0;trampaMon(C,s.q,'dardo')}else jugCada(C,()=>{const h=C.h;if(s.l&&Math.hypot(s.x-h.x,s.z-h.z)<s.r+h.r&&h.inv<=0){s.l=0;cuevaDuele(C,s.n,s.x,s.z,{de:s.m})}});C.ja=0;if(s.l<=0)emit(C,'plaf',{x:s.x,z:s.z,ob:s.ob})}C.shots=C.shots.filter(s=>s.l>0);
 for(const t of C.traps){if(t.k){jugCon(C,jugCerca(C,t.s===2&&t.bx!==undefined?{x:t.bx,z:t.bz}:t),()=>trampaPaso(C,t,dt));continue}const q=(C.t*.55+t.ph)%2;t.up=q>1.35;t.warn=q>1&&!t.up;if(t.up)jugCada(C,()=>{if(Math.abs(C.h.x-t.x)<.85&&Math.abs(C.h.z-t.z)<.85)cuevaDuele(C,C.ref.atk*.7,t.x,t.z,{suelo:1})});if(t.up&&C.tema&&C.tema.trampas)for(const m of C.mon)if(alcanza(m)&&!BICHO[m.k].fly&&Math.abs(m.x-t.x)<.85&&Math.abs(m.z-t.z)<.85)trampaMon(C,m,'puas')}
 jugCada(C,()=>{const h=C.h,F=h.f;if(h.pet){const p=h.pet;p.t-=dt;const tgt=C.mon.filter(m=>alcanza(m)&&m.st!=='duerme'&&near(m,h)<7).sort((a,b)=>near(a,p)-near(b,p))[0],go=p.t<=0&&tgt?tgt:null,ox=go?go.x:h.x-Math.sin(h.dir)*1.2+Math.cos(h.dir)*.7,oz=go?go.z:h.z-Math.cos(h.dir)*1.2-Math.sin(h.dir)*.7,l=Math.hypot(ox-p.x,oz-p.z);
  if(go&&l<go.r+.6){cuevaPega(C,go,.55*petF(F.pet),{emp:2,eco:1});p.t=1.8;emit(C,'mascota')}else if(l>.25){const v=Math.min(l/dt,go?8.5:Math.min(9,l*4));p.x+=(ox-p.x)/l*v*dt;p.z+=(oz-p.z)/l*v*dt;p.dir=Math.atan2(ox-p.x,oz-p.z)}p.mov=l>.4}});
 if(C.lum.length){cristalPaso(C,dt);if(!C.campo)jugCon(C,jugCerca(C,C.h),()=>malditaPaso(C,dt))}jugCada(C,()=>{if(C.h.murci>0)malditaBandada(C,dt)});
 if(C.exit&&!C.over){C.exit.t+=dt;if(C.exit.t>1.5&&jugDist(C,C.exit)<1.2&&(!jugVarios(C)||jugLista(C).every(j=>near(C.J[j].h,C.exit)<4))){C.over='fin';emit(C,'fin',{why:'fin'})}}}

// ---------- Cerebro de los monstruos ----------
function cuevaIA(C,m,dt){
 if(jugVarios(C))C.ja=m.por||0;let h=C.h.f.cl?claseBlanco(C,m):C.h;const B=BICHO[m.k];m.hurt=Math.max(0,(m.hurt||0)-dt);
 if(C.J.length>1)jugEscala(C,m);
 if(m.burn>0){m.burn-=dt;m.bt=(m.bt||0)+dt;if(m.bt>.5){m.bt=0;m.hp-=Math.max(1,Math.round(m.burnN/2));emit(C,'quema',{x:m.x,z:m.z,n:Math.max(1,Math.round(m.burnN/2))});if(m.hp<=0)return cuevaMuere(C,m)}}
 if(m.pon>0&&selvaVeneno(C,m,dt)||m.san>0&&malditaSangrado(C,m,dt))return;C.dtm=dt;
 m.cold=Math.max(0,m.cold-dt);const sl=(m.cold>0?.55:1)*(B.sombra&&enLuz(C,m)?.7:1);
 if((m.kx||m.kz||m.vy||m.ay)&&fisMon(C,m,dt))return;
 // lo que ya tenía encima corre por cuenta de quien se lo puso; desde aquí actúa contra su blanco
 if(jugVarios(C))h=jugBlanco(C,m);
 if(m.st==='duerme')return;
 if(m.st==='vuelve'){m.up=false;m.y=0;m.t-=dt;m.hp=Math.min(m.max,m.hp+m.max*.25*dt);const b=Math.atan2(m.hx-m.x,m.hz-m.z);m.dir=b;m.mov=true;cuevaMueve(C,m,Math.sin(b)*4*dt,Math.cos(b)*4*dt);if(Math.hypot(m.hx-m.x,m.hz-m.z)<.7||m.t<=0){m.x=m.hx;m.z=m.hz;m.hp=m.max;m.st='duerme';m.mov=false}return}
 const d=near(m,h),a=Math.atan2(h.x-m.x,h.z-m.z),v=B.v*sl*(m.vel||1)*((m.en=aguaEn(C,m.x,m.z))&&!BICHV.has(m.k)?AGUAV:1),ir=(ang,s=v)=>!(m.ay>0)&&cuevaMueve(C,m,Math.sin(ang)*s*dt,Math.cos(ang)*s*dt),mira=(k=7)=>{m.dir+=giro(m.dir,a)*Math.min(1,dt*k)};m.mov=false;
 // no se amontonan
 for(const o of C.mon)if(o!==m&&vivo(o)&&!B.boss){const q=near(m,o),w=m.r+o.r;if(q<w&&q>.01)cuevaMueve(C,m,(m.x-o.x)/q*(w-q)*4*dt,(m.z-o.z)/q*(w-q)*4*dt)}
 m.t-=dt*(m.st==='mareo'?1:sl);m.cd-=dt*sl*(m.pri||1);if(m.eli)eliPaso(C,m,h,dt);
 if(m.st==='nace'){if(m.t<=0){m.st='va';m.cd=.4+rnd()*.8}return}
 if(m.st==='mareo'){if(m.t<=0)m.st='va';return}
 if(m.st==='bajo'||m.st==='rafaga'||m.st==='espiral')return criaEstado(C,m,h,B);
 if(m.st==='columna'||m.st==='zarpa')return selvaEstado(C,m,h);if(m.st==='dragon')return cristalEstado(C,m,h);if(m.st==='espectro')return malditaEstado(C,m,h);
 const prepara=(t,fn)=>{m.st='prepara';m.t=m.T=t;m.fn=fn},toca=(ex=.2)=>d<m.r+h.r+ex&&(h.fant?false:h.siervo?cuevaDanoAliado(C,h,m.atk):cuevaDuele(C,m.atk,m.x,m.z,{m}));
 if(m.st==='prepara'){if(m.k!=='escarabajo'&&m.k!=='jabali'&&!B.boss&&!m.fijo)mira(4);if(m.t<=0){m.st='va';m.cd=B.cd*(.8+rnd()*.5);m.fn()}return}
 if(m.st==='salta'){const q=Math.min(1,1-m.t/m.T);m.x=m.sx+(m.ex-m.sx)*q;m.z=m.sz+(m.ez-m.sz)*q;m.y=Math.sin(q*Math.PI)*(B.boss?4.2:1.1);m.up=!!B.boss&&q>.12&&q<.88;if(!B.boss&&!m.pego&&toca(.05))m.pego=true;if(q>=1){m.y=0;m.up=false;m.st='va';if(!B.boss){if(!m.pego)toca(.25)}else emit(C,'temblor',{x:m.x,z:m.z})}return}
 if(m.st==='embiste'){const w=ir(m.dir,B.big?9:8.5);m.mov=true;if(!m.pego&&toca(.15))m.pego=true;if(m.k==='murcielago'||B.at&&!m.choq?m.t<=0:w){m.st='va';if(m.k==='escarabajo'||m.k==='jabali'||m.k==='mamut'||m.choq){m.st='mareo';m.t=B.boss?2.4:1.7;emit(C,'choca',{x:m.x,z:m.z})}}else if(m.t<=0)m.st='va';return}
 const salta=(x,z,T)=>{const p={x:m.x,z:m.z};let ok=1;for(let q=1;q>=.1;q-=.1)if(cuevaLibre(C,p.x+(x-p.x)*q,p.z+(z-p.z)*q,Math.min(m.r,.85))){ok=q;break}else ok=0;m.sx=p.x;m.sz=p.z;m.ex=p.x+(x-p.x)*ok;m.ez=p.z+(z-p.z)*ok;m.st='salta';m.pego=false;m.t=m.T=T};
 if(m.k==='babosa'||m.k==='babosita'||m.k==='mimo'){mira();if(d>m.r+h.r+.1){ir(a,v*(.45+.9*Math.max(0,Math.sin(C.t*6+m.i))));m.mov=true}if(m.cd<=0&&d<m.r+1.7)prepara(.42,()=>salta(m.x+Math.sin(m.dir)*2.1,m.z+Math.cos(m.dir)*2.1,.3))}
 else if(m.k==='arana'){mira(10);if(d>3){ir(a);m.mov=true}else{ir(a+m.side*1.45,v*.75);m.mov=true;if(rnd()<dt*.7)m.side*=-1}if(m.cd<=0&&d<4.2)prepara(.36,()=>salta(m.x+Math.sin(m.dir)*3.4,m.z+Math.cos(m.dir)*3.4,.32))}
 else if(m.k==='murcielago'){mira(9);const want=d>4.2?a:d<3?a+Math.PI:a+m.side*1.57;ir(want);m.mov=true;if(m.cd<=0&&d<5.5)prepara(.5,()=>{m.st='embiste';m.t=.62;m.pego=false})}
 else if(m.k==='hongo'){mira(5);if(d<3.6){ir(a+Math.PI);m.mov=true}else if(d>8){ir(a);m.mov=true}if(m.cd<=0&&d<10)prepara(.55,()=>{emit(C,'escupe',{x:m.x,z:m.z});const n=C.d>2?[-.28,0,.28]:[0];n.forEach(o=>cuevaTiro(C,m,m.dir+o))})}
 else if(m.k==='escarabajo'){mira(2.2);if(d>2){ir(m.dir);m.mov=true}if(m.cd<=0&&d<8&&Math.abs(giro(m.dir,a))<.35){m.dir=a;zona(C,{k:'linea',x:m.x,z:m.z,a,l:6.5,w:1.4,T:.7,n:0,m});prepara(.7,()=>{m.st='embiste';m.t=1.1;m.pego=false})}}
 else if(m.k==='golem'){mira(3);if(d>2){ir(a);m.mov=true}if(m.cd<=0){m.pat++;if(d<3.6){const x=m.x+Math.sin(a)*1.6,z=m.z+Math.cos(a)*1.6;zona(C,{x,z,r:2.2,T:.85,n:m.atk,m});prepara(.85,()=>{})}else if(m.pat%2){for(let i=0;i<3;i++)zona(C,{x:h.x+(i?(rnd()-.5)*4:0),z:h.z+(i?(rnd()-.5)*4:0),r:1.35,T:1+i*.22,n:m.atk*.75,roca:1});prepara(.9,()=>{})}else{m.dir=a;zona(C,{k:'linea',x:m.x,z:m.z,a,l:8,w:2,T:.8,n:0,m});prepara(.8,()=>{m.st='embiste';m.t=.85;m.pego=false})}}}
 else if(m.k==='jabali'){mira(4);if(d>5){ir(a);m.mov=true}else if(d<2.6){ir(a+Math.PI,v*.7);m.mov=true}else{ir(a+m.side*1.5,v*.6);m.mov=true}if(m.cd<=0&&d<7.5){m.dir=a;zona(C,{k:'linea',x:m.x,z:m.z,a,l:7,w:1.2,T:.6,n:0,m});prepara(.6,()=>{m.st='embiste';m.t=.95;m.pego=false})}}
 else if(B.fases)jefeIA(C,m,dt,{h,d,a,v,ir,mira,prepara,salta});
 else if(B.at)criaIA(C,m,dt,{h,d,a,v,ir,mira,prepara,salta});
 else if(m.k==='mamut'){
  const rabia=m.hp<m.max*.5;if(rabia&&!m.rabia){m.rabia=true;m.cd=.6;emit(C,'rabia',{x:m.x,z:m.z})}const f=rabia?.78:1;
  mira(2);if(d>m.r+1.6){ir(a);m.mov=true}
  if(m.cd<=0&&!jefeDescansa(C,m)){const l=rabia?['carrera','carrera','pisoton','rocas','colmillo','carrera','rocas']:['colmillo','carrera','pisoton','carrera','rocas'];let p=l[m.pat++%l.length];m.resp=m.pat%l.length===0;if(p==='colmillo'&&d>5)p='carrera';emit(C,'croa',{p});
   if(p==='carrera'){m.dir=a;zona(C,{k:'linea',x:m.x,z:m.z,a,l:15,w:3,T:.95*f,n:0,m});prepara(.95*f,()=>{m.st='embiste';m.t=1.75;m.pego=false;m.cd=.9*f})}
   else if(p==='pisoton'){zona(C,{x:m.x,z:m.z,r:4.6,T:1*f,n:m.atk,m});if(rabia)for(let i=0;i<6;i++)zona(C,{x:m.x+Math.sin(i*1.047)*6.4,z:m.z+Math.cos(i*1.047)*6.4,r:1.7,T:1.5,n:m.atk*.7});prepara(1*f,()=>{emit(C,'temblor',{x:m.x,z:m.z});m.cd=1.3*f})}
   else if(p==='colmillo'){zona(C,{x:m.x+Math.sin(a)*2.6,z:m.z+Math.cos(a)*2.6,r:2.5,T:.7*f,n:m.atk*.9,m});prepara(.7*f,()=>{m.cd=.9*f})}
   else{const r=C.R[m.room];for(let i=0;i<8;i++){const[x,z]=i<3?[h.x+(rnd()-.5)*i*3,h.z+(rnd()-.5)*i*3]:cuevaLugar(C,r);zona(C,{x,z,r:1.4,T:.9+i*.14,n:m.atk*.7,roca:1})}prepara(.9,()=>{m.cd=1.1*f})}}}
 else if(m.k==='sapo'){
  const rabia=m.hp<m.max*.5;if(rabia&&!m.rabia){m.rabia=true;m.cd=.6;emit(C,'rabia',{x:m.x,z:m.z})}
  mira(2.4);if(d<m.r+h.r+.05&&m.cd<.4)toca(0);
  if(m.cd<=0&&!jefeDescansa(C,m)){const l=rabia?['salto','lluvia','lengua','cria','salto','escupe']:['salto','lengua','escupe','salto','cria'],p=l[m.pat++%l.length],f=rabia?.78:1;m.resp=m.pat%l.length===0;emit(C,'croa',{p});
   if(p==='salto'){const x=h.x,z=h.z,T=1.05*f;zona(C,{x,z,r:3,T,n:m.atk,m});salta(x,z,T);C.zon[C.zon.length-1].x=m.ex;C.zon[C.zon.length-1].z=m.ez;m.cd=T+1.2*f}
   else if(p==='lengua'){m.dir=a;zona(C,{k:'linea',x:m.x,z:m.z,a,l:10,w:1.5,T:.75*f,n:m.atk*.85,m,lengua:1});prepara(.75*f,()=>{m.lame=.3});m.cd=1.7*f}
   else if(p==='escupe')prepara(.6*f,()=>{emit(C,'escupe',{x:m.x,z:m.z});const n=rabia?11:7;for(let i=0;i<n;i++)cuevaTiro(C,{...m,atk:m.atk*.65},m.dir+(i-(n-1)/2)*.24,5.6,.34);m.cd=1.6*f});
   else if(p==='lluvia'){const r=C.R[m.room];for(let i=0;i<9;i++){const[x,z]=i<2?[h.x+(rnd()-.5)*2,h.z+(rnd()-.5)*2]:cuevaLugar(C,r);zona(C,{x,z,r:1.4,T:.95+i*.13,n:m.atk*.7,roca:1})}prepara(1,()=>{m.cd=.9})}
   else{const n=C.mon.filter(o=>vivo(o)&&o!==m).length;if(n<4)for(let i=0;i<2+(rabia?1:0);i++)cuevaMon(C,rabia?'arana':'babosa',...cuevaLugar(C,C.R[m.room],1,3),m.room,false);prepara(.7,()=>{m.cd=1.2*f})}}
  m.lame=Math.max(0,(m.lame||0)-dt)}}

// ---------- Cierre ----------
// why: 'fin' (venciste al jefe), 'salida' (te fuiste) o 'caida' (conservas 60% de monedas, 80% de experiencia y la mitad de los objetos)
function cuevaCierra(S,C,why){if(C.cobrada)return null;C.cobrada=true;const L=C.loot,q=why==='caida',o={why,d:C.d,kills:C.kills,items:[],sold:0,t:C.t,salas:C.R.filter(r=>r.done).length};
 o.gold=coins(S,L.gold*(q?.6:1)*goldM(S));const x=gainXp(S,(L.xp+(why==='fin'?winXp(C.f)*2*xpDif(S.lvl,C.f):0))*(q?.8:1));o.xp=x.n;o.ups=x.ups;o.bones=why==='fin'?L.bones:0;S.bones+=o.bones;
 guarda(S,q?L.items.slice(0,Math.ceil(L.items.length/2)):L.items,o);o.joyas=L.joyas;o.guard=L.guard.reduce((a,b)=>a+b,0);S.joyas=safe(S.joyas+L.joyas);guardCobra(S,L.guard);
 if(why==='fin'&&!C.tema.fijo&&C.d>(S.cue||0)){S.cue=Math.min(CUEMAX,C.d);o.nueva=S.cue<CUEMAX}
 if(o.gold)track(S,'coin',o.gold);if(why==='fin')track(S,'maz');noteLeg(S);return o}
