'use strict';
// Varios jugadores en una misma simulación. Sin DOM ni red.
// C.J es la lista de jugadores. Lo que es de cada uno (JUGC) se lee en C como siempre (C.h, C.loot...): es un atajo a los datos del
// jugador activo, C.ja. Fuera del paso el activo es siempre el 0, el de esta PC, así que la pantalla no necesita saber de los demás.
// El mundo (monstruos, objetos, puertas, sucesos) es uno solo. Lo que cambia el mundo se guarda en la partida del jugador 0, el anfitrión.
const JUGC=['h','f','ref','luck','bes','rec','dueno','loot','dones','pick','mios','areas','siervos','tumbas','fur','caldos','room','cerca','zv','caT','caiman','cobrada'];
const JUGMAX=10,JUGCERCA=45,JUGACT=12; // JUGACT: segundos desde lo último que hizo para seguir contando en la pelea
const CAIDOT=60,LEVANTAT=3,LEVANTAR=1.8,LEVANTAV=.4; // caído: cuánto espera, cuánto tarda en levantarlo un compañero, desde qué distancia y con cuánta vida queda
const lootNuevo=()=>({gold:0,xp:0,bones:0,joyas:0,guard:GRADO.map(()=>0),items:[]});
const jugDatos=(S,f)=>{const F=hero(S);return{f,ref:cuevaRef(S,f),luck:luckOf(S),bes:S.bes||(S.bes={}),rec:S.rec||(S.rec={}),dueno:S,loot:lootNuevo(),dones:[],pick:null,mios:[],areas:[],siervos:[],tumbas:[],fur:null,caldos:2,room:0,cerca:null,
 h:{f:F,x:0,z:0,dir:Math.PI,hp:F.max,max:F.max,sh:0,air:3,airM:3,rage:0,caldo:2,st:'libre',t:0,n:0,chain:0,inv:0,hits:0,buff:0,buffM:1,red:0,redM:0,cd:{},r:.42,vx:0,vz:0,y:0,slow:0,saved:false,pet:F.pet?{k:F.pet.k,x:0,z:0,t:2}:null}}};
function jugArma(C,S,f){C.J=[jugDatos(S,f)];C.ja=0;for(const k of JUGC)Object.defineProperty(C,k,{get(){return this.J[this.ja][k]},set(v){this.J[this.ja][k]=v},enumerable:true,configurable:true});return C}
const jugVarios=C=>C.J.length>1,jugPie=j=>!j.fuera&&j.h.st!=='caido';
// Hace algo en nombre de un jugador y vuelve al que estaba
function jugCon(C,j,f){const a=C.ja;C.ja=j;try{return f(j)}finally{C.ja=a}}
// Lo mismo con cada uno que está en pie. Con un solo jugador es siempre él, aunque acabe de caer
function jugCada(C,f,caidos){if(C.J.length<2)return void f(0);for(let j=0;j<C.J.length;j++)if(caidos?!C.J[j].fuera:jugPie(C.J[j]))jugCon(C,j,f)}
const jugLista=C=>C.J.length<2?[0]:C.J.map((_,j)=>j).filter(j=>jugPie(C.J[j]));
// El más cercano a un punto, entre los que están en pie, y a qué distancia está
function jugCerca(C,p){let b=C.ja,d=1e9;for(const j of jugLista(C)){const q=near(C.J[j].h,p);if(q<d){d=q;b=j}}return b}
const jugDist=(C,p)=>C.J.length<2?near(C.h,p):Math.min(1e9,...jugLista(C).map(j=>near(C.J[j].h,p)));
// Quiénes cobran por algo que pasó en un punto: el que lo hizo y los que están cerca y participaron (pegaron, curaron o recibieron golpes hace poco)
const jugCobran=(C,p)=>C.J.length<2?[0]:C.J.map((_,j)=>j).filter(j=>j===C.ja||!C.J[j].fuera&&C.t-(C.J[j].act??-1e9)<JUGACT&&(!C.campo||near(C.J[j].h,p)<JUGCERCA));
const jugActua=C=>{C.J[C.ja].act=C.t};
// Lo que hace a propósito contra un rival: pegar, lanzar un hechizo (también los que curan o protegen) o levantar a un compañero. Recibir golpes o curarse solo no alcanza, así nadie sube la vida del jefe por estar parado
const jugHace=(C,j=C.ja)=>{C.J[j].act=C.J[j].hizo=C.t};
// ---------- Vida según el grupo ----------
// Cuántos participan contra un rival: quien pegó, lanzó un hechizo o levantó a alguien hace poco cerca de él, y quien cayó peleando. Quien se fue o mira sin hacer nada no cuenta, y las invocaciones tampoco
const jugParte=(C,m)=>Math.max(1,C.J.filter(J=>!J.fuera&&C.t-(J.hizo??-1e9)<(J.h.st==='caido'?PARTE.t+CAIDOT:PARTE.t)&&near(J.h,m)<JUGCERCA).length);
// Ajusta la vida máxima de jefes, subjefes y élites sin cambiar qué parte les queda: ni se curan ni pierden vida porque alguien entre o salga
function jugEscala(C,m){if(!m.np&&!rivalDe(C,m)||!vivo(m))return;const n=jugParte(C,m);if(n===(m.np||1))return;const q=m.hp/m.max;if(!m.base)m.base=m.max;m.np=n;m.max=Math.round(m.base*escalaVida(n));m.hp=m.max*q}
// A quién ataca un monstruo: pesa la distancia y el daño que le hizo cada uno, y no cambia de idea a cada rato. Deja activo al jugador elegido
function jugBlanco(C,m){if(C.J.length<2)return claseBlanco(C,m);let b=null,bj=C.ja,bp=1e18;const o=m.odio||{},mx=Math.max(1,...Object.values(o));
 for(const j of jugLista(C)){const h=C.J[j].h,s=jugCon(C,j,()=>claseBlanco(C,m)),p=(near(m,s)+.5+(h.oculto>0&&s===(h.visto||h)?40:0))/(1+2*(o[j]||0)/mx)*(m.bl===j?.8:1);if(p<bp){bp=p;b=s;bj=j}}
 m.bl=bj;C.ja=bj;return b||C.h}
// Entra otro jugador, junto a uno que ya está. Devuelve su número
function jugEntra(C,S){if(C.J.filter(j=>!j.fuera).length>=JUGMAX)return-1;const J=jugDatos(S,C.campo?S.lvl:C.f),h=C.J[0].h;J.room=C.J[0].room;J.caldos=J.h.caldo=C.J[0].caldos;C.J.push(J);const j=C.J.length-1;jugJunto(C,j,h);jugCon(C,j,()=>emit(C,'entra',{x:J.h.x,z:J.h.z}));return j}
// Se va: no se quita de la lista para que nadie cambie de número. Irse estando caído cuenta como muerte. Antes hay que cobrarle el morral
function jugSale(C,j){if(!j||!C.J[j]||C.J[j].fuera)return false;if(C.J[j].h.st==='caido'&&!C.over)jugCon(C,j,()=>jugMuere(C));C.J[j].fuera=true;C.J[j].mios=[];C.J[j].areas=[];C.J[j].siervos=[];C.drops=C.drops.filter(d=>d.j!==j);jugTodos(C);return true}
function jugJunto(C,j,o){const J=C.J[j],h=J.h;let x=o.x,z=o.z;for(let i=0;i<16;i++){const a=(j*2.4+i)*.785,d=1.3+(i>>3)*.8,u=o.x+Math.sin(a)*d,v=o.z+Math.cos(a)*d;if(cuevaLibre(C,u,v,h.r)&&vista(C,o,{x:u,z:v})){x=u;z=v;break}}h.x=x;h.z=z;h.vx=h.vz=0;if(h.pet){h.pet.x=x;h.pet.z=z}for(const s of J.siervos){s.x=x;s.z=z}}
// ---------- Caer y levantarse ----------
// Cayó el activo. Si queda alguien en pie, espera ayuda; si no, se termina
function jugCae(C){const h=C.h;h.st='caido';h.caeT=CAIDOT;h.ayuda=0;C.fur=null;if(jugVarios(C)&&C.J.some(jugPie))return emit(C,'derriba',{x:h.x,z:h.z});jugTodos(C)}
function jugTodos(C){if(C.over||C.J.some(jugPie))return;C.over='caida';C.J.forEach((J,j)=>{if(!J.fuera)jugCon(C,j,()=>jugMuere(C))});emit(C,'fin',{why:'caida'})}
// Muerte definitiva del activo: nadie lo levantó. Es lo único que gasta el equipo; si algo quedó en 0, deja de contar desde ya
function jugMuere(C){const S=C.dueno;if(!S||!S.cl)return;const o=gastaMuerte(S);if(o.cero.length){const h=C.h,f=hero(S),q=f.max/h.f.max;h.f=f;h.max=Math.max(1,Math.round(h.max*q));h.hp=Math.min(h.hp,h.max)}if(o.n)emit(C,'gasta',{n:o.n,cero:o.cero.map(iname)})}
function jugLevanta(C,v=LEVANTAV){const h=C.h;Object.assign(h,{st:'libre',t:0,hp:Math.max(1,Math.round(h.max*v)),inv:2,vx:0,vz:0,ayuda:0,caeT:0});emit(C,'levanta',{x:h.x,z:h.z})}
// Los caídos: los levanta un compañero quieto al lado y sin que le peguen. En el mundo abierto, si nadie llega, despiertan en un tótem; en la mazmorra, en la entrada, o antes si el grupo despeja la zona. Nadie sigue caído más de CAIDOT
function jugCaidos(C,dt){if(!jugVarios(C)||C.over)return;C.J.forEach((J,j)=>{if(J.fuera||J.h.st!=='caido')return;const h=J.h;h.caeT-=dt;
  const a=C.J.find(o=>o!==J&&jugPie(o)&&near(o.h,h)<LEVANTAR&&!o.h.mov&&o.h.st==='libre'&&!(o.h.hurt>0));h.ayuda=a?h.ayuda+dt:0;if(a)jugHace(C,C.J.indexOf(a));
  jugCon(C,j,()=>{if(h.ayuda>=LEVANTAT)jugLevanta(C);else if(h.caeT<=0){jugMuere(C);if(C.campo)praLevanta(C);else{const r=C.R.find(r=>r.k==='inicio');jugJunto(C,j,r);J.room=r.i;jugLevanta(C)}}})})}
// ---------- Paso fijo ----------
// La simulación avanza siempre de a PASO. acumula: {r: lo que sobró}. paso(primero) hace uno. Devuelve qué parte del siguiente ya pasó, para suavizar el dibujo
const PASO=1/60,PASOMAX=6;
function pasoFijo(A,dt,paso){A.r=(A.r||0)+Math.max(0,dt);let n=Math.floor(A.r/PASO+1e-9);A.r=Math.max(0,A.r-n*PASO);n=Math.min(n,PASOMAX);A.n=n;for(let i=0;i<n;i++)if(paso(i===0)===false){A.r=0;break}return Math.min(1,A.r/PASO)}
// Posiciones antes del último paso; pasoMezcla las pone entre las dos para dibujar y devuelve cómo dejarlas igual. Un salto grande (viaje, parpadeo) no se suaviza
const pasoCosas=C=>[...C.J.flatMap(j=>[j.h,j.h.pet,...j.mios,...j.siervos]),...C.mon,...C.shots,...C.drops,...C.props.filter(p=>p.mv)].filter(Boolean);
const pasoFoto=C=>pasoCosas(C).map(o=>[o,o.x,o.z,o.y,o.ay]);
function pasoMezcla(F,q){const v=[];for(const[o,x,z,y,ay]of F){const X=o.x,Z=o.z,Y=o.y,A=o.ay;if(X===x&&Z===z&&Y===y&&A===ay||(X-x)**2+(Z-z)**2>2)continue;v.push([o,X,Z,Y,A]);o.x=x+(X-x)*q;o.z=z+(Z-z)*q;if(Y!==undefined&&y!==undefined)o.y=y+(Y-y)*q;if(A!==undefined&&ay!==undefined)o.ay=ay+(A-ay)*q}
 return()=>{for(const[o,x,z,y,a]of v){o.x=x;o.z=z;o.y=y;o.ay=a}}}
