'use strict';
// La Cueva Honda: mazmorra de acción en tiempo real. Sin DOM: genera el mapa, avanza la simulación
// con cuevaPaso(C, entrada, dt) y deja en C.ev los sucesos para que la pantalla los anime.
const CQ=2,CPASO=14,CLADO=4,CN=CLADO*CPASO+2; // metros por baldosa, baldosas por casilla, casillas por lado, lado del mapa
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
const cueNivel=(S,d)=>Math.min(FLOORMAX,Math.max(1,S.best)+(d-1)*2);
const cueMax=S=>Math.min(CUEMAX,(S.cue||0)+1);

// ---------- Mapa ----------
function cuevaMapa(){
 const at={},R=[],E=[],key=(x,y)=>x+','+y,free=r=>[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[r.sx+a,r.sy+b]).filter(([x,y])=>x>=0&&y>=0&&x<CLADO&&y<CLADO&&!at[key(x,y)]);
 const add=(x,y,from)=>{const r={i:R.length,sx:x,sy:y,k:'pelea',d:from?from.d+1:0,nb:[]};R.push(r);at[key(x,y)]=r;if(from){r.nb.push(from.i);from.nb.push(r.i);E.push({a:from.i,b:r.i,k:'libre'})}return r};
 add(ri(0,CLADO-1),CLADO-1,null);
 // Crece como un árbol, con preferencia por las puntas: da pasillos largos y no un cuadrado lleno.
 while(R.length<9){const c=R.filter(r=>free(r).length&&r.nb.length<3),r=rnd()<.6?c[c.length-1]:pick(c);add(...pick(free(r)),r)}
 // El jefe cuelga de la sala más lejana que tenga lugar al lado.
 const far=R.filter(r=>r.i&&free(r).length).sort((a,b)=>b.d-a.d)[0];if(!far)return cuevaMapa();
 const boss=add(...pick(free(far)),far);boss.k='jefe';E[E.length-1].k='llave';
 // Un secreto detrás de una pared rajada.
 const sec=R.filter(r=>r.i&&r!==boss&&r!==far&&free(r).length);if(!sec.length)return cuevaMapa();
 {const o=pick(sec),s=add(...pick(free(o)),o);s.k='secreto';E[E.length-1].k='rajada'}
 // Un atajo entre dos salas comunes vecinas, para que explorar no sea solo ir y volver.
 const com=R.filter(r=>r.k==='pelea');
 loop:for(const a of com)for(const b of com)if(a.i<b.i&&Math.abs(a.sx-b.sx)+Math.abs(a.sy-b.sy)===1&&!a.nb.includes(b.i)){a.nb.push(b.i);b.nb.push(a.i);E.push({a:a.i,b:b.i,k:'libre'});break loop}
 R[0].k='inicio';
 // La llave, en la punta más lejana al jefe; el resto se reparte.
 const dist=cuevaDist(R,boss.i),rest=com.filter(r=>r.i&&r!==far).sort((a,b)=>(b.nb.length===1)-(a.nb.length===1)||dist[b.i]-dist[a.i]);
 rest.shift().k='llave';const mid=rest.sort(()=>rnd()-.5);
 for(const k of['santuario','trampas','tesoro','santuario'])if(mid.length>2)mid.pop().k=k;
 return{R,E}}
function cuevaDist(R,from){const d=R.map(()=>99),q=[from];d[from]=0;while(q.length){const i=q.shift();for(const j of R[i].nb)if(d[j]>d[i]+1){d[j]=d[i]+1;q.push(j)}}return d}

// Botín del nivel de la zona y, si hay clase, solo de tu clase
const botin=(C,r)=>mkItem(C.f,r,undefined,C.h.f.cl);
const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
// Estado común a la cueva y al mundo abierto: luchador, referencias de monstruos y listas vacías.
const cuevaRef=(S,f)=>{const ref=[...Array(9)].map(()=>enemy(f,{plain:true}));return{max:med(ref.map(e=>e.max))*(S.cl?1.45+.004*Math.min(f,50):1),atk:med(ref.map(e=>e.atk))*(S.cl?1.45:1),def:med(ref.map(e=>e.def))*.7}};
function cuevaBase(S,f,d){
 const ref=cuevaRef(S,f),h=hero(S);
 return{d,f,luck:luckOf(S),R:[],E:[],map:null,doors:[],mon:[],shots:[],zon:[],drops:[],props:[],traps:[],ev:[],t:0,key:false,over:null,room:0,uid:1,kills:0,dones:[],pick:null,bes:S.bes||(S.bes={}),rec:S.rec||(S.rec={}),mios:[],areas:[],siervos:[],tumbas:[],
  ref,n:CN,loot:{gold:0,xp:0,bones:0,items:[]},total:0,
  h:{f:h,x:0,z:0,dir:Math.PI,hp:h.max,max:h.max,sh:h.sh||0,air:3,airM:3,rage:Math.min(100,h.rage),caldo:2,st:'libre',t:0,n:0,chain:0,inv:0,hits:0,buff:0,buffM:1,red:0,redM:0,cd:{},r:.42,vx:0,vz:0,y:0,slow:0,saved:false,pet:h.pet?{k:h.pet.k,x:0,z:0,t:2}:null}}}
function cuevaNueva(S,d=1){
 d=clamp(Math.floor(d)||1,1,cueMax(S));
 const{R,E}=cuevaMapa(),map=new Uint8Array(CN*CN),C=Object.assign(cuevaBase(S,cueNivel(S,d),d),{R,E,map});
 for(const r of R){const big=r.k==='jefe';r.w=big?11:ri(8,10);r.h=big?11:ri(8,10);if(r.k==='secreto')r.w=r.h=6;
  const cx=r.sx*CPASO+8,cy=r.sy*CPASO+8;r.x0=cx-(r.w>>1);r.y0=cy-(r.h>>1);r.tx=cx;r.ty=cy;r.x=cx*CQ;r.z=cy*CQ;
  for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++)map[cidx(r.x0+x,r.y0+y)]=1;
  if(['pelea','llave','trampas'].includes(r.k)){const p=ri(0,3),w=r.w,g=r.h; // columnas de roca
   if(p===1)for(const[x,y]of[[1,1],[w-2,1],[1,g-2],[w-2,g-2]])map[cidx(r.x0+x,r.y0+y)]=0;
   if(p===2)for(const[x,y]of[[0,0],[1,0],[0,1],[w-1,0],[w-2,0],[w-1,1],[0,g-1],[1,g-1],[0,g-2],[w-1,g-1],[w-2,g-1],[w-1,g-2]])map[cidx(r.x0+x,r.y0+y)]=0;
   if(p===3)for(const[x,y]of[[2,2],[w-3,g-3]])map[cidx(r.x0+x,r.y0+y)]=0}}
 // Pasillos de dos baldosas. Cada sala tiene su reja; el jefe suma una puerta con llave.
 for(const e of E){let a=R[e.a],b=R[e.b];if(a.sx>b.sx||a.sy>b.sy)[a,b]=[b,a];const hor=a.sy===b.sy,cells=[];
  for(let i=hor?a.x0+a.w:a.y0+a.h;i<(hor?b.x0:b.y0);i++){const c=hor?[[i,a.ty-1],[i,a.ty]]:[[a.tx-1,i],[a.tx,i]];c.forEach(([x,y])=>map[cidx(x,y)]=2);cells.push(c)}
  const door=(c,k,room)=>C.doors.push({k,room,cells:c.map(([x,y])=>cidx(x,y)),hor,shut:k!=='reja',hp:3,x:(c[0][0]+c[1][0]+1)/2*CQ,z:(c[0][1]+c[1][1]+1)/2*CQ});
  door(cells[0],'reja',a.i);door(cells[cells.length-1],'reja',b.i);if(e.k!=='libre')door(cells[cells.length>>1],e.k,-1)}
 for(const r of R)cuevaLlena(C,r);
 const s=R[0];C.h.x=s.x;C.h.z=s.z;if(C.h.pet){C.h.pet.x=s.x-1.2;C.h.pet.z=s.z}s.seen=s.done=true;C.total=C.R.filter(r=>r.k!=='secreto').length;
 return C}
const cuevaSolid=(C,x,z)=>{const a=ctile(x),b=ctile(z);if(a<0||b<0||a>=C.n||b>=C.n)return true;const i=b*C.n+a;return!C.map[i]||C.doors.some(d=>d.shut&&d.cells.includes(i))};
const cuevaLibre=(C,x,z,r)=>!cuevaSolid(C,x-r,z-r)&&!cuevaSolid(C,x+r,z-r)&&!cuevaSolid(C,x-r,z+r)&&!cuevaSolid(C,x+r,z+r);
function cuevaLugar(C,r,m=1,lejos=0){for(let i=0;i<60;i++){const x=(r.x0+m+rnd()*(r.w-2*m))*CQ,z=(r.y0+m+rnd()*(r.h-2*m))*CQ;if(cuevaLibre(C,x,z,.75)&&(!lejos||Math.hypot(x-C.h.x,z-C.h.z)>lejos))return[x,z]}return[r.x,r.z]}
function cuevaMon(C,k,x,z,room,asleep=true){const B=BICHO[k],s=1+.05*(C.d-1),hp=Math.max(1,Math.round(C.ref.max*B.hp*s)),m={i:C.uid++,k,x,z,hx:x,hz:z,room,hp,max:hp,atk:C.ref.atk*B.atk*s,def:C.ref.def,lvl:C.f,r:B.r,dir:rnd()*6.28,st:asleep?'duerme':'nace',t:asleep?0:.7,cd:.5+rnd()*B.cd,y:0,kx:0,kz:0,burn:0,burnN:0,cold:0,a:rnd()*6.28,side:rnd()<.5?1:-1,pat:0};C.mon.push(m);return m}
const grupo=(C,n)=>{const g=[['babosa',3],['arana',3],['murcielago',C.f>1||C.d>1?2.5:1.5],['hongo',2],['escarabajo',1.6]],o=[];while(n>0){let r=rnd()*g.reduce((a,x)=>a+x[1],0),k=g[0][0];for(const x of g)if((r-=x[1])<=0){k=x[0];break}if(k==='arana'){o.push('arana','arana');n-=1.4}else{o.push(k);n--}}return o};
function cuevaLlena(C,r){
 const put=(k,...p)=>cuevaMon(C,k,...(p.length?p:cuevaLugar(C,r)),r.i);
 if(r.k==='pelea'){grupo(C,3+Math.min(3,Math.floor(r.d/2))).forEach(k=>put(k));if(C.d>1)criaSortea(C,C.mon.filter(m=>m.room===r.i),.15);if(r.d>1&&rnd()<.6)r.wave=grupo(C,2+Math.min(2,Math.floor(r.d/3)))}
 if(r.k==='llave'){put('golem',r.x,r.z);grupo(C,2).forEach(k=>put(k))}
 if(r.k==='jefe')put('sapo',r.x,r.z);
 if(r.k==='trampas'){grupo(C,2).forEach(k=>put(k));for(let y=1;y<r.h-1;y++)for(let x=1;x<r.w-1;x++)if((x+y)%3===0&&C.map[cidx(r.x0+x,r.y0+y)])C.traps.push({x:(r.x0+x+.5)*CQ,z:(r.y0+y+.5)*CQ,ph:x*.32,up:false})}
 if(r.k==='tesoro'||r.k==='secreto'){C.props.push({k:'cofre',x:r.x,z:r.z,room:r.i,r:.6,fake:r.k==='tesoro'&&rnd()<.35,rare:r.k==='secreto'})}
 if(r.k==='santuario')C.props.push({k:'altar',x:r.x,z:r.z,room:r.i,r:.8});
 if(r.k!=='jefe'&&r.k!=='inicio')for(let i=ri(2,4);i--;){const[x,z]=cuevaLugar(C,r,.6);if(!C.props.some(p=>Math.hypot(p.x-x,p.z-z)<1.6))C.props.push({k:'vasija',x,z,room:r.i,r:.4,v:ri(0,2)})}}

// ---------- Simulación ----------
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),emit=(C,t,o={})=>C.ev.push({t,...o}),don=(C,k)=>C.dones.includes(k);
const giro=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// Mueve resbalando contra las paredes. Devuelve true si algo lo frenó.
function cuevaMueve(C,o,dx,dz,r=o.r){const R=Math.min(r,.85),n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.4));let hit=false;for(let i=0;i<n;i++){if(cuevaLibre(C,o.x+dx/n,o.z,R))o.x+=dx/n;else hit=true;if(cuevaLibre(C,o.x,o.z+dz/n,R))o.z+=dz/n;else hit=true}return hit}
const vivo=m=>m.hp>0,alcanza=m=>vivo(m)&&m.st!=='nace'&&!m.up;
function cuevaDrop(C,x,z,k,n){const a=rnd()*6.28;C.drops.push({i:C.uid++,k,x,z,vx:Math.cos(a)*2.4,vz:Math.sin(a)*2.4,n,t:0})}
function cuevaCura(C,n){const h=C.h,v=Math.round(Math.min(h.max-h.hp,n*(h.f.healM||1)));if(v>0){h.hp+=v;emit(C,'cura',{x:h.x,z:h.z,n:v})}return v}
// Daño del jugador a un monstruo. mult: proporción del ataque; o: {emp, stun, burn, frost, pesado, fijo}
function cuevaPega(C,m,mult,o={}){
 const h=C.h,F=h.f;if(!alcanza(m))return 0;
 const cr=o.crit||!o.fijo&&rnd()<F.crit+(don(C,'filo')?.2:0),low=1+(F.low+(F.fx.lowPower||0))*(1-h.hp/h.max);
 let n=F.atk*mult*mit(F,m)*(cr?F.critM:1)*(.92+rnd()*.16)*(o.fijo?1:low)*(h.buff>0&&!o.aliado?h.buffM:1)*(F.cl?claseFuerza(C,m,o):1)*(1+BESM*besRango(C.bes&&C.bes[m.k])),block=false;
 if(m.st==='duerme'||m.st==='vuelve')cuevaDespierta(C,C.R[m.room]);
 // El caparazón frena de frente: hay que rodearlo, aturdirlo o usar un golpe pesado.
 if((m.k==='escarabajo'||BICHO[m.k].esc)&&m.st!=='mareo'&&!o.pesado&&!o.fijo&&Math.abs(giro(m.dir,Math.atan2(h.x-m.x,h.z-m.z)))<1){n*=.2;block=true}
 if(eliTiene(m,'petreo'))n*=.67;n=Math.max(1,Math.round(safe(n)));m.uh=C.t;m.hp-=n;m.hurt=.16;emit(C,'golpe',{x:m.x,z:m.z,n,cr,block,i:m.i,h:BICHO[m.k].big?2.4:1.2,fijo:o.fijo});
 if(!o.fijo){const a=Math.atan2(m.x-h.x,m.z-h.z),k=(o.emp||3)*(BICHO[m.k].boss?0:BICHO[m.k].big?.15:1);m.kx+=Math.sin(a)*k;m.kz+=Math.cos(a)*k;
  {const l=F.leech+(h.liche>0?h.licheL:0);if(l)cuevaCura(C,n*l*(o.zona?.25:.5))}
  if(F.cl&&!o.zona){if(h.filo>0){m.burn=3;m.burnN=Math.max(m.burnN,F.atk*mit(F,m)*h.filoN);m.ven=1}if(F.el&&!o.eco&&vivo(m)&&rnd()<.22){o={...o,...ELQ[F.el]};if(F.el==='rayo'){emit(C,'rayo',{x:h.x,z:h.z,x2:m.x,z2:m.z});cuevaPega(C,m,.5,{fijo:1})}}}h.rage=Math.min(100,h.rage+3.2*(F.rageM||1)*(don(C,'ira')?1.7:1));
  if(don(C,'brasa')&&!o.eco){m.burn=3;m.burnN=n*.15}if(o.burn){m.burn=3;m.burnN=Math.max(m.burnN,F.atk*mit(F,m)*o.burn)}if(o.frost)m.cold=3.5;
  if(o.stun&&!BICHO[m.k].boss&&rnd()<o.stun&&vivo(m)){m.st='mareo';m.t=1.3;m.y=0}}
 if(eliTiene(m,'espinoso')&&!o.fijo&&!o.zona&&vivo(m)&&near(m,h)<m.r+2.4&&!(m.esp>C.t)){m.esp=C.t+1.2;cuevaDuele(C,m.atk*.3,m.x,m.z,{suelo:1})}
 if(m.hp<=0)cuevaMuere(C,m);return n}
function cuevaMuere(C,m){
 {const B=BICHO[m.k];if(B.rev&&!m.rev&&rnd()<.6){m.rev=1;m.hp=Math.ceil(m.max*.4);m.st='nace';m.t=.7;m.burn=0;C.zon=C.zon.filter(z=>z.m!==m);emit(C,'revive',{x:m.x,z:m.z});return}}
 m.hp=0;m.st='muerto';C.kills++;C.zon=C.zon.filter(z=>z.m!==m||z.estalla);if(C.bes)C.bes[m.k]=(C.bes[m.k]||0)+1;criaBotin(C,m);const B=BICHO[m.k],w=B.boss?12:B.sub?7:B.big?4:m.eli?3.5:m.cria?.3:m.k==='babosita'?.3:1;emit(C,'muere',{x:m.x,z:m.z,k:m.k,i:m.i,big:B.big,eli:m.eli});if(eliTiene(m,'volatil'))circ(C,m,m.x,m.z,2.5,1,1,{estalla:1});
 C.loot.xp=safe(C.loot.xp+winXp(C.f)*.16*w);for(let i=0;i<(B.boss?14:B.sub?9:B.big?6:m.eli?5:m.cria?0:m.k==='babosita'?1:2);i++)cuevaDrop(C,m.x,m.z,'moneda',winGold(C.f)*.07*(B.boss?2:1));
 if(don(C,'sed'))cuevaCura(C,C.h.max*.05);if(C.h.f.cl){if(C.h.f.M.kheal)cuevaCura(C,C.h.max*C.h.f.M.kheal);if(C.h.f.cl==='nigromante')C.tumbas.push({x:m.x,z:m.z,t:12})}if(rnd()<(B.big?1:.13))cuevaDrop(C,m.x,m.z,'carne',.16);
 if(m.k==='babosa')for(const s of[-1,1]){const b=cuevaMon(C,'babosita',m.x,m.z,m.room,false);b.t=.25;b.kx=s*5;b.kz=(rnd()-.5)*5}
 if(B.parte)for(let i=0;i<B.parte[1];i++){const b=cuevaMon(C,B.parte[0],m.x,m.z,m.room,false);b.t=.25;b.kx=i%2?-5:5}
 if(m.k==='golem'&&!C.campo){cuevaDrop(C,m.x,m.z,'llave',1);C.pend=3}
 if(m.k==='mimo')for(const r of[2,1])cuevaDrop(C,m.x,m.z,'objeto',botin(C,r));
 if(B.boss){for(const o of C.mon)if(vivo(o)&&o.room===m.room){o.hp=0;o.st='muerto';emit(C,'muere',{x:o.x,z:o.z,k:o.k,i:o.i})}C.zon=[];C.shots=[];if(!C.campo)C.props.push({k:'cofre',x:C.R[m.room].x,z:C.R[m.room].z,room:m.room,r:.7,final:true});emit(C,'jefeCae',{x:m.x,z:m.z})}
 const r=C.R[m.room];if(r.live&&!C.mon.some(o=>o.room===m.room&&vivo(o))){
  if(r.wave){const w2=r.wave;r.wave=null;emit(C,'oleada');w2.forEach(k=>cuevaMon(C,k,...cuevaLugar(C,r,1,3),r.i,false))}
  else{r.live=false;r.done=true;C.doors.forEach(d=>{if(d.k==='reja'&&d.room===r.i)d.shut=false});C.zon=C.zon.filter(z=>z.mio);C.shots=[];emit(C,'limpia',{room:r.i});cuevaCura(C,C.h.max*.06)
   if(r.k==='trampas')C.props.push({k:'cofre',x:r.x,z:r.z,room:r.i,r:.6})}}}
function cuevaDespierta(C,r){if(r.live||r.done)return;const l=C.mon.filter(m=>m.room===r.i&&vivo(m));if(!l.length){r.done=true;return}
 r.live=true;l.forEach(m=>{if(m.st==='duerme'||m.st==='vuelve'){m.st='va';m.cd=.5+rnd()*1.2}});C.doors.forEach(d=>{if(d.k==='reja'&&d.room===r.i)d.shut=true});
 // nadie queda aplastado por la reja: si el luchador está en el umbral, entra
 const h=C.h;for(let i=0;i<20&&!cuevaLibre(C,h.x,h.z,h.r);i++){const a=Math.atan2(r.x-h.x,r.z-h.z);h.x+=Math.sin(a)*.3;h.z+=Math.cos(a)*.3}
 if(h.pet){h.pet.x=h.x;h.pet.z=h.z}emit(C,r.k==='jefe'?'jefe':C.campo?'alerta':'cierra',{room:r.i})}
function cuevaDuele(C,n,x,z,o={}){
 const h=C.h,F=h.f;if(h.inv>0||C.over)return false;
 if(!o.suelo&&rnd()<Math.min(.35,(F.dodge||0)*.6)){emit(C,'esquiva',{x:h.x,z:h.z});h.inv=.3;return false}
 n=n*mit({lvl:C.f},F)*(1-(F.red||0))*(don(C,'piel')?.75:1)*(h.red>0?1-h.redM:1)*(.92+rnd()*.16);if(!o.suelo&&rnd()<F.block)n*=.4;
 n=Math.max(1,Math.round(safe(n)));const s=Math.min(h.sh,n);h.sh-=s;h.hp-=n-s;h.inv=.55;h.hurt=.25;h.rage=Math.min(100,h.rage+5);
 const a=Math.atan2(h.x-x,h.z-z);if(!o.suelo){h.vx+=Math.sin(a)*6;h.vz+=Math.cos(a)*6}emit(C,'duele',{x:h.x,z:h.z,n});
 const V=o.de||o.m;if(V&&BICHO[V.k]&&(BICHO[V.k].ven||eliTiene(V,'helado')))h.slow=Math.max(h.slow||0,1.1);if(V&&eliTiene(V,'vampiro')){const q=C.mon.find(m=>m.i===V.i);if(q&&vivo(q))q.hp=Math.min(q.max,q.hp+q.max*.08)}if(o.frena)h.slow=Math.max(h.slow||0,o.frena);
 const pu=(F.thorn||0)+(h.espejo>0?h.espejoM:0);if(o.m&&pu&&vivo(o.m))cuevaPega(C,o.m,pu,{fijo:1});
 if(h.hp<=0&&F.save&&!h.saved){h.saved=true;h.hp=Math.round(h.max*F.save);h.inv=1.5;emit(C,'chispa',{x:h.x,z:h.z})}
 if(h.hp<=0){h.hp=0;h.st='caido';C.over='caida';emit(C,'fin',{why:'caida'})}return true}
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
 for(const p of C.props)if(!p.rota&&p.k==='vasija'&&near(h,p)<reach+.5&&Math.abs(giro(dir,Math.atan2(p.x-h.x,p.z-h.z)))<arc+.4)cuevaVasija(C,p);
 for(const d of C.doors)if(d.k==='rajada'&&d.shut&&near(h,d)<reach+1.6)cuevaRaja(C,d);
 if(n&&don(C,'rayo')&&!o.eco){h.hits++;if(h.hits%4===0){const l=C.mon.filter(m=>alcanza(m)&&near(m,h)<8).sort((a,b)=>near(b,h)-near(a,h)).slice(0,3);l.forEach(m=>{emit(C,'rayo',{x:h.x,z:h.z,x2:m.x,z2:m.z});cuevaPega(C,m,.7,{eco:1,emp:1})})}}
 return n}
// Cada habilidad equipada se traduce a acción a partir de sus propios números.
function cuevaHabil(C,k,I){
 if(C.h.f.cl)return claseHabil(C,k,I);
 const h=C.h,F=h.f;if(!F.eq.includes(k)||h.cd[k]>0||h.st==='caido')return false;const s=SK[k],v=sv(k,F.sk[k]);
 h.cd[k]=s.cd*1.15*(don(C,'eco')?.65:1);emit(C,'habil',{k,x:h.x,z:h.z});
 if(v.heal)cuevaCura(C,h.max*v.heal);if(v.sh)h.sh=Math.max(h.sh,Math.round(h.max*v.sh));if(v.buff){h.buff=v.n*2.5;h.buffM=1+v.buff}
 if(v.dust||v.weak){h.red=v.n*2;h.redM=Math.min(.6,(v.dust||v.weak)*1.4)}
 if(v.pet){const p=h.pet;if(p){const l=C.mon.filter(m=>alcanza(m)&&near(m,h)<9).sort((a,b)=>near(a,h)-near(b,h)).slice(0,v.pet);l.forEach(m=>cuevaPega(C,m,.8*petF(F.pet)*(1+v.amp),{emp:4}))}}
 const mult=(v.m||0)*(v.hits||1)+(v.bees?v.bees*v.n*.8:0);
 if(mult){const far=['tejas','lanzar','boleada','petardo','abejas','brasa'].includes(k),R=far?7:3.4;let l=C.mon.filter(m=>alcanza(m)&&near(m,h)-m.r<R).sort((a,b)=>near(a,h)-near(b,h));
  if(k==='lanzar'||k==='boleada'||k==='mordisco')l=l.slice(0,2);
  emit(C,'onda',{x:h.x,z:h.z,r:R,k});for(const m of l){const n=cuevaPega(C,m,mult*(k==='avalancha'?2-m.hp/m.max:1)*(far?.75:.9),{emp:6,pesado:1,stun:v.stun,burn:v.burn,frost:v.frost});if(v.bite)cuevaCura(C,n*v.bite)}
  cuevaTajo(C,h.dir,far?0:R,4,0,{eco:1})}
 return true}
function cuevaFuria(C){const h=C.h;if(h.rage<100||h.st==='caido')return false;h.rage=0;h.inv=.9;h.st='furia';h.t=.75;emit(C,'furia',{x:h.x,z:h.z});for(const m of C.mon)if(alcanza(m)&&near(m,h)-m.r<5.2)cuevaPega(C,m,3.2,{emp:9,stun:.9,pesado:1});return true}
function cuevaDones(C,n=3){const l=Object.keys(DONES).filter(k=>!C.dones.includes(k)),o=[];while(o.length<Math.min(n,l.length)){const k=pick(l);if(!o.includes(k))o.push(k)}C.pick=o.length?o:null;if(o.length)emit(C,'elige')}
function cuevaDon(C,k){if(!C.pick||!C.pick.includes(k))return false;C.pick=null;C.dones.push(k);if(k==='corazon'){const x=Math.round(C.h.max*.25);C.h.max+=x;C.h.hp+=x}return true}

// in: {x,z: dirección de movimiento, aim: ángulo o null, golpe, rueda, caldo, furia, hab: clave}
function cuevaPaso(C,I,dt){
 if(C.over||C.pick)return;C.t+=dt;const h=C.h,F=h.f;
 for(const k of['inv','hurt','buff','red','slow'])h[k]=Math.max(0,(h[k]||0)-dt);for(const k in h.cd)h.cd[k]=Math.max(0,h.cd[k]-dt);
 h.air=Math.min(h.airM,h.air+dt*(don(C,'viento')?.95:.65)*(1+(F.M?F.M.air:0)));h.rage=Math.min(100,h.rage);
 let mx=I.x||0,mz=I.z||0;const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml}const mov=ml>.15;
 const sp=(4.7+Math.min(1.1,F.spd/(F.spd+60)*1.6))*(don(C,'viento')?1.18:1)*(h.slow>0?.55:1)*(F.M?1+F.M.vel+(h.oculto>0?.25:0):1);
 if(F.cl)clasePaso(C,dt);if(I.hab)cuevaHabil(C,I.hab,I);if(I.furia)cuevaFuria(C);
 if(I.caldo&&h.caldo>0&&h.hp<h.max){h.caldo--;cuevaCura(C,h.max*.4);emit(C,'caldo')}
 // rodar corta cualquier golpe: la respuesta siempre está disponible si queda aliento
 if(I.rueda&&h.air>=1&&(h.st==='libre'||h.st==='golpe')){h.air--;h.st='rueda';h.t=.34;h.inv=Math.max(h.inv,.36);if(mov)h.dir=Math.atan2(mx,mz);h.chain=0;emit(C,'rueda',{x:h.x,z:h.z})}
 const K=F.cl&&CLASE[F.cl],per=K?K.per*F.slow/(1+F.M.vatk):clamp(.4*F.slow,.3,.62),heavy=()=>h.chain%3===2;
 if(h.st==='libre'&&I.golpe){
  let a=I.aim!==undefined&&I.aim!==null?I.aim:mov?Math.atan2(mx,mz):h.dir,best=null,bd=K&&K.lejos?16:9; // ayuda de puntería hacia el más cercano en esa dirección
  for(const m of C.mon)if(alcanza(m)){const d=near(h,m)-m.r,g=Math.abs(giro(a,Math.atan2(m.x-h.x,m.z-h.z)));const L=K?K.alc:3.2;if(d<L&&(g<(K&&K.lejos?I.aim==null?1.5:.35:1.1)||d<(K&&K.lejos?L:1)&&I.aim==null)&&(K&&K.lejos?m.st!=='duerme'||g<.5:1)&&d+g*(K&&K.lejos?3:1)<bd&&(!(K&&K.lejos)||vista(C,h,m))){bd=d+g;best=m}}
  if(best)a=Math.atan2(best.x-h.x,best.z-h.z);if(h.last===undefined||C.t-h.last>.9)h.chain=0;h.dir=a;h.st='golpe';h.T=per*(heavy()?1.35:1);h.t=h.T;h.did=false;emit(C,'zas',{pesado:heavy()})}
 if(h.st==='golpe'){h.t-=dt;const q=1-h.t/h.T;const lj=K&&K.lejos;if(!lj&&q>.3&&q<.6)cuevaMueve(C,h,Math.sin(h.dir)*3.4*dt,Math.cos(h.dir)*3.4*dt);else if(mov)cuevaMueve(C,h,mx*sp*(lj?.6:.4)*dt,mz*sp*(lj?.6:.4)*dt);
  if(!h.did&&q>=.45){h.did=true;const H=heavy();if(K)claseGolpe(C,H);else cuevaTajo(C,h.dir,(H?2.3:1.95)*(don(C,'largo')?1.35:1),H?1.5:1.05,(H?1.55*(don(C,'mazazo')?1.7:1):1)*per/.4,{pesado:H,emp:H?7:3})}
  if(h.t<=0){h.st='libre';h.chain++;h.last=C.t}}
 else if(h.st==='rueda'){h.t-=dt;cuevaMueve(C,h,Math.sin(h.dir)*11.5*dt,Math.cos(h.dir)*11.5*dt);if(h.t<=0){h.st='libre';if(don(C,'estela')){emit(C,'onda',{x:h.x,z:h.z,r:2.4});for(const m of C.mon)if(alcanza(m)&&near(m,h)-m.r<2.4)cuevaPega(C,m,.8,{emp:6,pesado:1})}}}
 else if(K&&claseEstado(C,dt)){}
 else if(h.st==='furia'){h.t-=dt;if(h.t<=0)h.st='libre'}
 else if(mov){cuevaMueve(C,h,mx*sp*dt,mz*sp*dt);h.dir+=giro(h.dir,Math.atan2(mx,mz))*Math.min(1,dt*16)}
 h.mov=mov&&h.st==='libre';if(h.vx||h.vz){cuevaMueve(C,h,h.vx*dt,h.vz*dt);const k=Math.exp(-dt*9);h.vx*=k;h.vz*=k;if(Math.abs(h.vx)+Math.abs(h.vz)<.05)h.vx=h.vz=0}
 // sala actual
 for(const r of C.R){const x=h.x/CQ-r.x0,z=h.z/CQ-r.y0;if(x>.25&&z>.25&&x<r.w-.25&&z<r.h-.25){C.room=r.i;if(!r.seen){r.seen=true;emit(C,'sala',{room:r.i})}if(!r.done&&!r.live&&x>.7&&z>.7&&x<r.w-.7&&z<r.h-.7)cuevaDespierta(C,r);break}}
 for(const d of C.doors)if(d.k==='llave'&&d.shut&&near(h,d)<2.6){if(C.key){d.shut=false;emit(C,'abre',{x:d.x,z:d.z})}else if(!(d.msg>C.t)){d.msg=C.t+4;emit(C,'cerrada')}}
 for(const m of[...C.mon])if(vivo(m))cuevaIA(C,m,dt);
 C.mon=C.mon.filter(m=>vivo(m)||(m.fade=(m.fade||0)+dt)<.5);
 // objetos del piso
 for(const p of C.props){if(p.rota||p.used||near(h,p)>p.r+1)continue;
  if(p.k==='cofre'){p.used=true;if(p.fake){p.rota=true;const m=cuevaMon(C,'mimo',p.x,p.z,p.room,false);m.t=.35;const r=C.R[p.room];r.done=false;r.live=false;m.st='duerme';cuevaDespierta(C,r);m.st='nace';emit(C,'mimo',{x:p.x,z:p.z})}
   else{emit(C,'cofre',{x:p.x,z:p.z,final:p.final,id:p.id});const lot=p.final?[Math.min(4,rollRar(.1+C.luck+.01*C.d)),2]:[p.rare?2:Math.min(3,rollRar(.08+C.luck))];lot.forEach((r,i)=>cuevaDrop(C,p.x,p.z,'objeto',botin(C,p.final&&!i?Math.max(3,r):p.rare?Math.max(2,r):Math.max(1,r))));for(let i=0;i<(p.final?16:7);i++)cuevaDrop(C,p.x,p.z,'moneda',winGold(C.f)*.1);if(p.final){C.loot.bones+=1+Math.floor(C.d/3);C.exit={x:p.x,z:p.z+4,t:0}}}}
  else if(p.k==='altar'&&!C.R[p.room].live){p.used=true;cuevaDones(C)}}
 if(C.pend){C.pend=0;cuevaDones(C)}
 for(const d of C.drops){d.t+=dt;const k=Math.exp(-dt*5);if(Math.abs(d.vx)+Math.abs(d.vz)>.1)cuevaMueve(C,d,d.vx*dt,d.vz*dt,.2);d.vx*=k;d.vz*=k;const l=near(h,d);if(d.t>.45){if(l<(d.k==='carne'&&h.hp>=h.max?0:2.6)){const s=(9+d.t*2)*dt/Math.max(l,.1);d.x+=(h.x-d.x)*Math.min(1,s);d.z+=(h.z-d.z)*Math.min(1,s)}
   if(l<.65&&!(d.k==='carne'&&h.hp>=h.max)){d.fin=true;if(d.k==='recurso'&&C.rec)C.rec[d.n]=Math.min(9999,(C.rec[d.n]||0)+1);if(d.k==='moneda')C.loot.gold=safe(C.loot.gold+d.n);if(d.k==='carne')cuevaCura(C,h.max*d.n);if(d.k==='llave')C.key=true;if(d.k==='objeto')C.loot.items.push(d.n);emit(C,'toma',{k:d.k,n:d.n,x:d.x,z:d.z})}}}
 C.drops=C.drops.filter(d=>!d.fin);
 for(const z of C.zon){z.t+=dt;if(z.t>=z.T){z.fin=true;emit(C,'revienta',{x:z.x,z:z.z,r:z.r||1,k:z.k,a:z.a,l:z.l,roca:z.roca,fuego:z.fuego,rayo:z.rayo,r0:z.r0});if(z.n){if(enZona(z,h,h.r)&&!(h.y>.5))cuevaDuele(C,z.n,z.x,z.z,{m:z.m,frena:z.frena});for(const s of C.siervos)if(!s.vuela&&enZona(z,s,s.r))cuevaDanoAliado(C,s,z.n)}}}C.zon=C.zon.filter(z=>!z.fin);
 for(const s of C.shots){s.l-=dt;s.x+=s.vx*dt;s.z+=s.vz*dt;const al=C.siervos.find(a=>!a.vuela&&near(a,s)<s.r+a.r);if(cuevaSolid(C,s.x,s.z))s.l=0;else if(al){s.l=0;cuevaDanoAliado(C,al,s.n)}else if(Math.hypot(s.x-h.x,s.z-h.z)<s.r+h.r&&h.inv<=0){s.l=0;cuevaDuele(C,s.n,s.x,s.z,{de:s.m})}if(s.l<=0)emit(C,'plaf',{x:s.x,z:s.z})}C.shots=C.shots.filter(s=>s.l>0);
 for(const t of C.traps){const q=(C.t*.55+t.ph)%2;t.up=q>1.35;t.warn=q>1&&!t.up;if(t.up&&Math.abs(h.x-t.x)<.85&&Math.abs(h.z-t.z)<.85)cuevaDuele(C,C.ref.atk*.7,t.x,t.z,{suelo:1})}
 if(h.pet){const p=h.pet;p.t-=dt;const tgt=C.mon.filter(m=>alcanza(m)&&m.st!=='duerme'&&near(m,h)<7).sort((a,b)=>near(a,p)-near(b,p))[0],go=p.t<=0&&tgt?tgt:null,ox=go?go.x:h.x-Math.sin(h.dir)*1.2+Math.cos(h.dir)*.7,oz=go?go.z:h.z-Math.cos(h.dir)*1.2-Math.sin(h.dir)*.7,l=Math.hypot(ox-p.x,oz-p.z);
  if(go&&l<go.r+.6){cuevaPega(C,go,.55*petF(F.pet)*(1+(F.petS||0)),{emp:2,eco:1});p.t=1.8;emit(C,'mascota')}else if(l>.25){const v=Math.min(l/dt,go?8.5:Math.min(9,l*4));p.x+=(ox-p.x)/l*v*dt;p.z+=(oz-p.z)/l*v*dt;p.dir=Math.atan2(ox-p.x,oz-p.z)}p.mov=l>.4}
 if(C.exit&&!C.over){C.exit.t+=dt;if(C.exit.t>1.5&&near(h,C.exit)<1.2){C.over='fin';emit(C,'fin',{why:'fin'})}}}

// ---------- Cerebro de los monstruos ----------
function cuevaIA(C,m,dt){
 const h=C.h.f.cl?claseBlanco(C,m):C.h,B=BICHO[m.k];m.hurt=Math.max(0,(m.hurt||0)-dt);
 if(m.burn>0){m.burn-=dt;m.bt=(m.bt||0)+dt;if(m.bt>.5){m.bt=0;m.hp-=Math.max(1,Math.round(m.burnN/2));emit(C,'quema',{x:m.x,z:m.z,n:Math.max(1,Math.round(m.burnN/2))});if(m.hp<=0)return cuevaMuere(C,m)}}
 m.cold=Math.max(0,m.cold-dt);const sl=m.cold>0?.55:1;
 if(m.kx||m.kz){cuevaMueve(C,m,m.kx*dt,m.kz*dt);const k=Math.exp(-dt*8);m.kx*=k;m.kz*=k;if(Math.abs(m.kx)+Math.abs(m.kz)<.05)m.kx=m.kz=0}
 if(m.st==='duerme')return;
 if(m.st==='vuelve'){m.up=false;m.y=0;m.t-=dt;m.hp=Math.min(m.max,m.hp+m.max*.25*dt);const b=Math.atan2(m.hx-m.x,m.hz-m.z);m.dir=b;m.mov=true;cuevaMueve(C,m,Math.sin(b)*4*dt,Math.cos(b)*4*dt);if(Math.hypot(m.hx-m.x,m.hz-m.z)<.7||m.t<=0){m.x=m.hx;m.z=m.hz;m.hp=m.max;m.st='duerme';m.mov=false}return}
 const d=near(m,h),a=Math.atan2(h.x-m.x,h.z-m.z),v=B.v*sl*(m.vel||1),ir=(ang,s=v)=>cuevaMueve(C,m,Math.sin(ang)*s*dt,Math.cos(ang)*s*dt),mira=(k=7)=>{m.dir+=giro(m.dir,a)*Math.min(1,dt*k)};m.mov=false;
 // no se amontonan
 for(const o of C.mon)if(o!==m&&vivo(o)&&!B.boss){const q=near(m,o),w=m.r+o.r;if(q<w&&q>.01)cuevaMueve(C,m,(m.x-o.x)/q*(w-q)*4*dt,(m.z-o.z)/q*(w-q)*4*dt)}
 m.t-=dt*(m.st==='mareo'?1:sl);m.cd-=dt*sl*(m.pri||1);if(m.eli)eliPaso(C,m,h,dt);
 if(m.st==='nace'){if(m.t<=0){m.st='va';m.cd=.4+rnd()*.8}return}
 if(m.st==='mareo'){if(m.t<=0)m.st='va';return}
 if(m.st==='bajo'||m.st==='rafaga'||m.st==='espiral')return criaEstado(C,m,h,B);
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
  if(m.cd<=0){const l=rabia?['carrera','carrera','pisoton','rocas','colmillo','carrera','rocas']:['colmillo','carrera','pisoton','carrera','rocas'];let p=l[m.pat++%l.length];if(p==='colmillo'&&d>5)p='carrera';emit(C,'croa',{p});
   if(p==='carrera'){m.dir=a;zona(C,{k:'linea',x:m.x,z:m.z,a,l:15,w:3,T:.95*f,n:0,m});prepara(.95*f,()=>{m.st='embiste';m.t=1.75;m.pego=false;m.cd=.9*f})}
   else if(p==='pisoton'){zona(C,{x:m.x,z:m.z,r:4.6,T:1*f,n:m.atk,m});if(rabia)for(let i=0;i<6;i++)zona(C,{x:m.x+Math.sin(i*1.047)*6.4,z:m.z+Math.cos(i*1.047)*6.4,r:1.7,T:1.5,n:m.atk*.7});prepara(1*f,()=>{emit(C,'temblor',{x:m.x,z:m.z});m.cd=1.3*f})}
   else if(p==='colmillo'){zona(C,{x:m.x+Math.sin(a)*2.6,z:m.z+Math.cos(a)*2.6,r:2.5,T:.7*f,n:m.atk*.9,m});prepara(.7*f,()=>{m.cd=.9*f})}
   else{const r=C.R[m.room];for(let i=0;i<8;i++){const[x,z]=i<3?[h.x+(rnd()-.5)*i*3,h.z+(rnd()-.5)*i*3]:cuevaLugar(C,r);zona(C,{x,z,r:1.4,T:.9+i*.14,n:m.atk*.7,roca:1})}prepara(.9,()=>{m.cd=1.1*f})}}}
 else if(m.k==='sapo'){
  const rabia=m.hp<m.max*.5;if(rabia&&!m.rabia){m.rabia=true;m.cd=.6;emit(C,'rabia',{x:m.x,z:m.z})}
  mira(2.4);if(d<m.r+h.r+.05&&m.cd<.4)toca(0);
  if(m.cd<=0){const l=rabia?['salto','lluvia','lengua','cria','salto','escupe']:['salto','lengua','escupe','salto','cria'],p=l[m.pat++%l.length],f=rabia?.78:1;emit(C,'croa',{p});
   if(p==='salto'){const x=h.x,z=h.z,T=1.05*f;zona(C,{x,z,r:3,T,n:m.atk,m});salta(x,z,T);C.zon[C.zon.length-1].x=m.ex;C.zon[C.zon.length-1].z=m.ez;m.cd=T+1.2*f}
   else if(p==='lengua'){m.dir=a;zona(C,{k:'linea',x:m.x,z:m.z,a,l:10,w:1.5,T:.75*f,n:m.atk*.85,m,lengua:1});prepara(.75*f,()=>{m.lame=.3});m.cd=1.7*f}
   else if(p==='escupe')prepara(.6*f,()=>{emit(C,'escupe',{x:m.x,z:m.z});const n=rabia?11:7;for(let i=0;i<n;i++)cuevaTiro(C,{...m,atk:m.atk*.65},m.dir+(i-(n-1)/2)*.24,5.6,.34);m.cd=1.6*f});
   else if(p==='lluvia'){const r=C.R[m.room];for(let i=0;i<9;i++){const[x,z]=i<2?[h.x+(rnd()-.5)*2,h.z+(rnd()-.5)*2]:cuevaLugar(C,r);zona(C,{x,z,r:1.4,T:.95+i*.13,n:m.atk*.7,roca:1})}prepara(1,()=>{m.cd=.9})}
   else{const n=C.mon.filter(o=>vivo(o)&&o!==m).length;if(n<4)for(let i=0;i<2+(rabia?1:0);i++)cuevaMon(C,rabia?'arana':'babosa',...cuevaLugar(C,C.R[m.room],1,3),m.room,false);prepara(.7,()=>{m.cd=1.2*f})}}
  m.lame=Math.max(0,(m.lame||0)-dt)}}

// ---------- Cierre ----------
// why: 'fin' (venciste al jefe), 'salida' (te fuiste) o 'caida' (conservas 60% de monedas, 80% de experiencia y la mitad de los objetos)
function cuevaCierra(S,C,why){if(C.cobrada)return null;C.cobrada=true;const L=C.loot,q=why==='caida',o={why,d:C.d,kills:C.kills,items:[],sold:0,t:C.t,salas:C.R.filter(r=>r.done).length};
 o.gold=coins(S,L.gold*(q?.6:1)*goldM(S));const x=gainXp(S,(L.xp+(why==='fin'?winXp(C.f)*2:0))*(q?.8:1));o.xp=x.n;o.ups=x.ups;o.bones=why==='fin'?L.bones:0;S.bones+=o.bones;
 (q?L.items.slice(0,Math.ceil(L.items.length/2)):L.items).forEach(t=>{if(S.bag.length<S.cap){S.bag.push(t);o.items.push(t)}else{S.gold=safe(S.gold+isell(t));o.sold++}});
 if(why==='fin'&&C.d>(S.cue||0)){S.cue=Math.min(CUEMAX,C.d);o.nueva=S.cue<CUEMAX}
 if(o.gold)track(S,'coin',o.gold);if(why==='fin')track(S,'boss');noteLeg(S);return o}
