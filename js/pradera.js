'use strict';
// La Pradera Vieja: mundo abierto. Usa la misma simulación de la cueva (cuevaPaso) sobre un mapa fijo con aldea,
// campamentos de monstruos, encargos y secretos. Sin DOM. Lo que se descubre queda en S.pra.
Object.assign(BICHO,{jabali:{n:'Jabalí rabioso',hp:.42,atk:1.2,v:2.7,r:.6,cd:1.6},mamut:{n:'El Viejo Colmillo',hp:6.5,atk:1.5,v:1.7,r:1.8,cd:1.2,big:1,boss:1}});
// Terrenos. Se camina por los que están en PISA.
const TE={pasto:0,camino:1,agua:2,arbol:3,roca:4,choza:5,puente:6,huerta:7,arena:8,ruina:9,cerco:10},PISA=[0,1,6,7,8];
// Lugares: rectángulo en baldosas, monstruos y dureza (multiplica vida y ataque)
const LUGAR=[
 {k:'aldea',n:'Aldea Terracota',d:'Aquí nadie te ataca. Descansa junto al fuego.',x0:22,y0:39,w:14,h:13},
 {k:'pelea',n:'La Huerta',d:'Las babosas se comen todo.',x0:10,y0:42,w:9,h:9,m:['babosa','babosa','babosa','babosa','babosa'],dur:.95},
 {k:'pelea',n:'Bosque Enredado',d:'Algo se mueve entre las ramas.',x0:43,y0:43,w:9,h:9,m:['arana','arana','arana','murcielago','arana'],w2:['arana','arana','murcielago'],dur:1.15},
 {k:'pelea',n:'La Orilla',d:'Hongos, barro y agua quieta.',x0:16,y0:32,w:8,h:7,m:['hongo','babosa','hongo','babosa'],dur:1.05},
 {k:'pelea',n:'Paso del Puente',d:'Territorio de jabalíes.',x0:25,y0:18,w:9,h:6,m:['jabali','jabali','jabali'],dur:1.25},
 {k:'pelea',n:'Ruinas del Primer Clan',d:'Nadie recuerda quién las levantó.',x0:42,y0:14,w:10,h:10,m:['escarabajo','murcielago','hongo','murcielago','escarabajo'],w2:['jabali','hongo'],dur:1.3},
 {k:'pelea',n:'Lomas del Este',d:'El viento huele a jabalí.',x0:44,y0:31,w:8,h:7,m:['jabali','arana','arana','jabali'],dur:1.25},
 {k:'pelea',n:'El Pedregal',d:'Una de esas piedras respira.',x0:37,y0:5,w:9,h:7,m:['golem','escarabajo'],dur:1.3},
 {k:'jefe',n:'Cementerio de Mamuts',d:'El último sigue de pie.',x0:6,y0:6,w:11,h:11,m:['mamut'],dur:1.3},
 {k:'boca',n:'Boca de la Cueva Honda',d:'De adentro sale aire frío.',x0:25,y0:5,w:7,h:5}];
const GENTE={
 greda:{n:'Abuela Greda',x:29,y:42,c:['Esta tierra tiene memoria. Las piedras altas también.','Come algo antes de salir. Las bayas rojas curan.']},
 pucho:{n:'Pucho, el cocinero',x:33,y:45,c:['Junto al fuego recuperas la vida y te lleno las calabazas de caldo.','El caldo sin sal es agua con tristeza.']},
 nina:{n:'Nina',x:25,y:47,c:['¡Hay doce muñequitos de barro escondidos! Yo escondí algunos. Los otros no sé quién.','Hay una pared rajada en las lomas del este. Suena hueca.']},
 bruno:{n:'Bruno, el cazador',x:24,y:42,c:['Vuelve cuando quieras: siempre hay bichos de sobra.']},
 trueque:{n:'Trueque, el mercader',x:34,y:49,c:['Todo usado, nada roto. O al revés.']},
 ramona:{n:'Ramona, la exploradora',x:31,y:9,c:['Cada vez que entro, la cueva cambia. Los mapas no sirven.']}};
// Encargos: g es cuánto falta; kill cuenta monstruos; p son los premios (o y x multiplican monedas y experiencia de una victoria)
const ENCARGO={
 babosas:{de:'greda',n:'La huerta invadida',g:8,kill:['babosa','babosita'],t:'Las babosas se comen la huerta, al oeste de la aldea. Aplasta ocho antes de que nos quedemos sin sopa.',s:'Elimina babosas en La Huerta',f:'¡Volvió a crecer el zapallo! Toma, te lo ganaste.',p:{o:5,x:3,item:1}},
 piedras:{de:'greda',req:'babosas',n:'Las tres piedras',g:1,t:'Tres piedras altas sellan el Cementerio de Mamuts: una en la Orilla, otra en las Ruinas y otra en el Bosque. Despiértalas y dale paz al Viejo Colmillo.',s:'Despierta las 3 piedras y vence al Viejo Colmillo',f:'Ya descansa. Tu nombre va a quedar en la pared de la cueva grande.',p:{o:14,x:8,item:3,bones:4}},
 olla:{de:'pucho',n:'La olla de la bisabuela',g:1,t:'Perdí la olla de mi bisabuela en las Ruinas, al noreste. Sin ella el guiso no es guiso.',s:'Busca la olla en las Ruinas del Primer Clan',f:'¡Todavía huele a cebolla! Desde hoy te llevas tres caldos en lugar de dos.',p:{o:5,x:3,bones:1}},
 cachorro:{de:'nina',n:'Tita se perdió',g:1,t:'Mi cachorra Tita corrió al Bosque Enredado, al sureste, y hay arañas. ¿La buscas?',s:'Encuentra a Tita en el Bosque Enredado',f:'¡Tita! Toma este huevo, lo encontré yo. Está tibio.',p:{o:3,x:3,eggs:1}},
 cueva:{de:'ramona',n:'Lo que ronca ahí abajo',g:1,t:'Algo enorme ronca en el fondo de la cueva. Si vences al Tragabarro, te creo todo lo que cuentes.',s:'Vence al Tragabarro en la Cueva Honda',f:'¿Con la lengua y todo? Esto es para ti.',p:{o:8,x:5,item:2,bones:2}},
 caza:{de:'bruno',n:'Encargo de caza',g:6,rep:1,p:{o:4,x:3}}};
const PRESA=[['jabali','jabalíes'],['arana','arañas'],['hongo','hongos escupidores'],['escarabajo','escarabajos'],['murcielago','murciélagos']];
const PIEDRA=[[19,33],[46,16],[47,44]],COFRE=[[55,34],[51,52],[52,6],[5,53],[8,20],[20,5],[38,27]];
const FIGURA=[[31,50],[12,43],[4,36],[19,25],[36,33],[50,46],[40,52],[53,24],[42,10],[35,6],[22,15],[11,22]];
const BAYA=[[21,44],[37,43],[27,34],[38,36],[18,29],[24,24],[36,20],[40,14],[49,29],[41,47],[14,39],[22,10]];
const SENDA=[[[29,45],[29,36],[29,21],[28,8]],[[29,45],[14,46]],[[29,45],[47,47]],[[29,36],[20,35]],[[29,36],[38,35],[47,34],[47,19]],[[29,21],[46,20]],[[29,15],[41,8]],[[29,21],[24,14],[19,11]]];
const CHOZA=[[24,40],[33,40],[22,44],[35,46],[26,50],[31,51]];

const praNueva=()=>({q:{},n:{},c:{},t:{},f:{},m:{}});
function praLimpia(o,num){const p=praNueva();if(!o||typeof o!=='object')return p;const E=Object.keys(ENCARGO);p.q=num(o.q,E,2);p.n=num(o.n,[...E,'cazas','mamut'],1e6);p.c=num(o.c,COFRE.map((_,i)=>i),1);p.t=num(o.t,PIEDRA.map((_,i)=>i),1);p.f=num(o.f,FIGURA.map((_,i)=>i),1);p.m=num(o.m,LUGAR.map((_,i)=>i),1);return p}
const praHash=(x,y,s=0)=>{const v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
const praCuenta=o=>Object.keys(o).length,praMeta=id=>ENCARGO[id].g,praHecho=(S,id)=>id==='cueva'?Math.min(1,S.cue||0):Math.min(praMeta(id),S.pra.n[id]||0);
const praPresa=S=>PRESA[(S.pra.n.cazas||0)%PRESA.length];
const praTexto=(S,id)=>id==='caza'?`Caza ${ENCARGO.caza.g} ${praPresa(S)[1]}`:ENCARGO[id].s;

// ---------- Mapa ----------
// El mapa es siempre el mismo: el mundo se aprende. praHash reparte árboles y piedras sin tocar el azar del juego.
let PRAT=null;
function praTerreno(){
 if(PRAT)return PRAT;const T=new Uint8Array(CN*CN),en=(x,y)=>x>=0&&y>=0&&x<CN&&y<CN,get=(x,y)=>en(x,y)?T[cidx(x,y)]:TE.arbol,set=(x,y,k)=>{if(en(x,y))T[cidx(x,y)]=k},libre=new Set();
 const linea=(a,b,fn)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2)||1;for(let i=0;i<=n;i++)fn(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)};
 for(let y=0;y<CN;y++)for(let x=0;x<CN;x++){const lago=((x-8.5)/6)**2+((y-27)/5.2)**2+praHash(x>>1,y>>1,3)*.25;if(lago<1)set(x,y,TE.agua);else if(lago<1.45)set(x,y,TE.arena)}
 for(let x=13;x<CN;x++){const y=28+Math.round(1.6*Math.sin(x/5));set(x,y,TE.agua);set(x,y+1,TE.agua);for(const q of[y-1,y+2])if(get(x,q)===TE.pasto&&praHash(x,q)<.6)set(x,q,TE.arena)}
 for(const s of SENDA)for(let i=1;i<s.length;i++)linea(s[i-1],s[i],(x,y)=>{const w=Math.sin(y*.55+x*.3)*.55;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const p=Math.floor(x+w*.6)+a,q=Math.floor(y+w*.4)+b,k=get(p,q);set(p,q,k===TE.agua||k===TE.puente?TE.puente:TE.camino)}});
 LUGAR.forEach(r=>{for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++){const p=r.x0+x,q=r.y0+y;libre.add(cidx(p,q));if(r.n==='La Huerta'&&x>0&&y>0&&x<r.w-1&&y<r.h-1)set(p,q,TE.huerta)}});
 const fijo=[...PIEDRA,...COFRE,...FIGURA,...BAYA,...Object.values(GENTE).map(g=>[g.x,g.y])];
 // cercos y casas
 for(const[x,y]of CHOZA)for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])set(x+a,y+b,TE.choza);
 for(const[x,y]of[[44,17],[49,17],[44,21],[49,22],[51,15],[43,14]])set(x,y,TE.ruina);
 for(let i=5;i<=17;i++)for(const[x,y]of[[i,5],[i,17],[5,i],[17,i]])set(x,y,TE.roca);for(const y of[11,12])set(17,y,TE.camino);
 for(let y=30;y<38;y++)set(53,y,TE.roca);for(let y=32;y<37;y++)for(let x=54;x<57;x++)set(x,y,TE.roca);for(let y=33;y<36;y++)for(let x=54;x<56;x++){set(x,y,TE.pasto);libre.add(cidx(x,y))}for(const y of[33,34])set(53,y,TE.pasto);
 for(let x=23;x<35;x++)for(let y=3;y<5;y++)set(x,y,TE.roca);
 // ramal libre hasta cada secreto, para que ningún árbol lo tape
 const guia=[[20,35],[47,20],[47,47],[54,34],[47,47],[46,10],[12,49],[14,20],[24,8],[38,33],[29,47],[14,46],[13,41],[24,22],[36,35],[47,47],[41,46],[47,20],[41,8],[32,8],[24,14],[14,20]];
 [...PIEDRA,...COFRE,...FIGURA].forEach((p,i)=>linea(p,guia[i],(x,y)=>{x=Math.floor(x);y=Math.floor(y);for(const a of[0,1])libre.add(cidx(x+a,y))}));linea([14,20],[24,20],(x,y)=>{libre.add(cidx(Math.floor(x),Math.floor(y)));libre.add(cidx(Math.floor(x),Math.floor(y)+1))});
 for(const[x,y]of fijo)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)libre.add(cidx(x+a,y+b));
 for(let y=0;y<CN;y++)for(let x=0;x<CN;x++){const i=cidx(x,y),b=Math.min(x,y,CN-1-x,CN-1-y);if(b<3&&T[i]!==TE.agua&&!(T[i]===TE.roca)&&!(x>53&&y>32&&y<36&&x<56)){T[i]=praHash(x,y)<.8?TE.arbol:TE.roca;continue}
  if(T[i]!==TE.pasto||libre.has(i))continue;const bos=x>38&&y>38?.38:x<22&&y>38?.13:y<27?.17:.1,gr=praHash(x>>2,y>>2,5)*.16;if(praHash(x,y,1)<bos*.75+gr)T[i]=praHash(x,y,2)<(y<27?.35:.12)?TE.roca:TE.arbol}
 // lo que quedó aislado se vuelve monte
 const D=new Uint8Array(CN*CN),q=[cidx(29,45)];D[q[0]]=1;while(q.length){const c=q.pop();for(const n of[c+1,c-1,c+CN,c-CN])if(n>=0&&n<T.length&&!D[n]&&PISA.includes(T[n])){D[n]=1;q.push(n)}}
 for(let i=0;i<T.length;i++)if(!D[i]&&PISA.includes(T[i]))T[i]=TE.arbol;
 return PRAT=T}

function praPuebla(C,r){const L=LUGAR[r.i];r.done=!L.m;r.live=false;r.wave=L.w2?[...L.w2]:null;(L.m||[]).forEach((k,i)=>{const p=BICHO[k].big?[r.x,r.z]:cuevaLugar(C,r);const m=cuevaMon(C,k,...p,r.i);m.max=m.hp=Math.round(m.hp*L.dur);m.atk*=L.dur})}
// donde: 'aldea' o 'cueva' (al volver de la cueva)
function praderaNueva(S,donde='aldea'){
 const T=praTerreno(),C=cuevaBase(S,cueNivel(S,1),1);Object.assign(C,{campo:true,terr:T,map:T.map(k=>PISA.includes(k)?1:0),dia:.12,cerca:null,marca:{},tm:0});
 LUGAR.forEach((L,i)=>{const r={i,k:L.k,n:L.n,d:0,nb:[],x0:L.x0,y0:L.y0,w:L.w,h:L.h,tx:L.x0+(L.w>>1),ty:L.y0+(L.h>>1),seen:!!S.pra.m[i]};r.x=(L.x0+L.w/2)*CQ;r.z=(L.y0+L.h/2)*CQ;C.R.push(r)});
 const puerta=(k,cs,shut)=>C.doors.push({k,room:-1,cells:cs.map(([x,y])=>cidx(x,y)),hor:true,shut,hp:3,x:(cs[0][0]+.5)*CQ,z:(cs[0][1]+1)*CQ});
 puerta('sello',[[17,11],[17,12]],praCuenta(S.pra.t)<3);puerta('rajada',[[53,33],[53,34]],!S.pra.c[0]);
 const P=(k,p,o={})=>{const q={k,x:(p[0]+.5)*CQ,z:(p[1]+.5)*CQ,r:.5,room:-1,...o};C.props.push(q);return q};
 COFRE.forEach((p,i)=>{if(!S.pra.c[i])P('cofre',p,{id:i,rare:i===0,r:.6})});FIGURA.forEach((p,i)=>{if(!S.pra.f[i])P('figura',p,{id:i})});BAYA.forEach(p=>P('baya',p,{hay:true}));
 PIEDRA.forEach((p,i)=>P('piedra',p,{id:i,on:!!S.pra.t[i],act:'Despertar la piedra',room:[3,5,2][i]}));
 for(const id in GENTE)P('gente',[GENTE[id].x,GENTE[id].y],{id,act:'Hablar'});
 P('fogata',[29,46]);P('boca',[28,5],{act:'Entrar a la cueva',r:1.4});if(!S.pra.n.olla)P('olla',[45,22],{act:'Recoger la olla',room:5});if(!S.pra.n.cachorro)P('cachorro',[49,49],{act:'Llamar a Tita',room:2});
 // vasijas para romper en la aldea y las ruinas
 for(const[x,y,v]of[[27,42,0],[34,43,1],[23,49,2],[43,16,0],[50,20,1],[46,23,2],[48,15,0],[26,7,1],[31,6,2]])P('vasija',[x,y],{r:.4,v});
 const at=donde==='cueva'?[28.5,8]:[29,48];C.h.x=at[0]*CQ;C.h.z=at[1]*CQ;C.h.dir=donde==='cueva'?0:Math.PI;if(C.h.pet){C.h.pet.x=C.h.x-1.2;C.h.pet.z=C.h.z}C.room=donde==='cueva'?9:0;C.h.caldo=C.caldos=S.pra.q.olla===2?3:2;
 for(const r of C.R)praPuebla(C,r);praMarcas(S,C);return C}

// ---------- Encargos ----------
const praLista=S=>Object.keys(ENCARGO).filter(k=>S.pra.q[k]===1);
function praDe(S,quien){for(const k in ENCARGO){const e=ENCARGO[k];if(e.de!==quien||S.pra.q[k]===2||e.req&&S.pra.q[e.req]!==2)continue;return[k,!S.pra.q[k]?'nuevo':praHecho(S,k)>=e.g?'listo':'sigue']}return null}
const praMarcas=(S,C)=>{for(const id in GENTE){const q=praDe(S,id);C.marca[id]=q?q[1]:null}};
function praAcepta(S,C,k){const e=ENCARGO[k],q=praDe(S,e.de);if(!q||q[0]!==k||q[1]!=='nuevo')return false;S.pra.q[k]=1;praMarcas(S,C);return true}
function praEntrega(S,C,k){const e=ENCARGO[k],q=praDe(S,e.de);if(!q||q[0]!==k||q[1]!=='listo')return null;const o={gold:coins(S,winGold(C.f)*e.p.o*goldM(S)),bones:e.p.bones||0,eggs:e.p.eggs||0,item:null,txt:''},x=gainXp(S,winXp(C.f)*e.p.x);o.xp=x.n;o.ups=x.ups;S.bones+=o.bones;S.eggs+=o.eggs;track(S,'coin',o.gold);
 if(e.p.item){o.item=mkItem(C.f,e.p.item);o.txt=give(S,o.item)}
 if(e.rep){S.pra.n.cazas=(S.pra.n.cazas||0)+1;delete S.pra.q[k];delete S.pra.n[k]}else S.pra.q[k]=2;if(k==='olla'){C.caldos=3;C.h.caldo=3}praMarcas(S,C);return o}
function praSuma(S,C,k,n=1){const e=ENCARGO[k],a=S.pra.n[k]||0;if(a>=e.g)return;S.pra.n[k]=a+n;emit(C,'encargo',{k,n:a+n,g:e.g,id:k});praMarcas(S,C)}
// Usa lo que está cerca. Devuelve {habla:id}, {cueva:true} o null.
function praderaUsa(S,C){const p=C.cerca;if(!p||C.over)return null;
 if(p.k==='gente')return{habla:p.id};if(p.k==='boca')return{cueva:true};
 const r=C.R[p.room];if(r&&!r.done){emit(C,'ocupado',{n:r.n});cuevaDespierta(C,r);return null}
 if(p.k==='piedra'&&!p.on){p.on=true;S.pra.t[p.id]=1;const n=praCuenta(S.pra.t);emit(C,'piedra',{x:p.x,z:p.z,n});if(n>=3){C.doors.find(d=>d.k==='sello').shut=false;emit(C,'sello')}}
 if(p.k==='olla'||p.k==='cachorro'){p.rota=true;emit(C,p.k,{x:p.x,z:p.z});praSuma(S,C,p.k)}return null}

// ---------- Paso ----------
const praLejos=(C,r)=>Math.hypot(C.h.x-r.x,C.h.z-r.z);
function praCalma(C,r){r.live=false;for(const m of C.mon)if(m.room===r.i&&m.hp>0){m.st='vuelve';m.t=12;m.y=0;m.up=false}C.zon=[];C.shots=[];emit(C,'calma',{room:r.i,jefe:r.k==='jefe'})}
function praderaPaso(S,C,I,dt){
 if(C.over)return;const n=C.ev.length,h=C.h;cuevaPaso(C,I,dt);C.dia=(C.dia+dt/480)%1;
 for(const e of C.ev.slice(n)){
  if(e.t==='muere'){for(const k of praLista(S)){const q=ENCARGO[k],l=k==='caza'?[praPresa(S)[0]]:q.kill;if(l&&l.includes(e.k))praSuma(S,C,k)}
   if(e.k==='golem')cuevaDrop(C,e.x,e.z,'objeto',mkItem(C.f,Math.max(1,Math.min(3,rollRar(.08+C.luck)))));
   if(e.k==='mamut'){const una=!S.pra.n.mamut;S.pra.n.mamut=(S.pra.n.mamut||0)+1;cuevaDrop(C,e.x,e.z,'objeto',mkItem(C.f,una?3:Math.max(1,Math.min(4,rollRar(.08+C.luck)))));praSuma(S,C,'piedras')}}
  if(e.t==='sala')S.pra.m[e.room]=1;
  if(e.t==='cofre'&&e.id!==undefined)S.pra.c[e.id]=1;
  if(e.t==='limpia'){const r=C.R[e.room];r.tz=C.t;for(let i=0;i<5;i++)cuevaDrop(C,h.x,h.z-1,'moneda',winGold(C.f)*.08);if(rnd()<.35)cuevaDrop(C,h.x,h.z-1,'objeto',mkItem(C.f,Math.min(3,rollRar(.04+C.luck))))}}
 if(C.over)return;
 const casa=C.R[0],enCasa=h.x>casa.x0*CQ&&h.x<(casa.x0+casa.w)*CQ&&h.z>casa.y0*CQ&&h.z<(casa.y0+casa.h)*CQ;
 for(const r of C.R){if(r.live&&(enCasa||praLejos(C,r)>Math.max(r.w,r.h)+13))praCalma(C,r);
  else if(r.done&&r.tz&&C.t-r.tz>240&&praLejos(C,r)>34&&r.k==='pelea'){r.tz=0;praPuebla(C,r)}}
 C.pelea=C.R.some(r=>r.live);
 // el fuego de la aldea cura y llena las calabazas
 if(enCasa&&!C.pelea){const f=C.props.find(p=>p.k==='fogata');if(near(h,f)<4.5){if(h.hp<h.max)h.hp=Math.min(h.max,h.hp+h.max*.16*dt);if(h.caldo<C.caldos){h.caldo=C.caldos;emit(C,'caldo')}}}
 C.cerca=null;let bd=2.3;for(const p of C.props){if(p.rota)continue;const d=near(h,p)-(p.k==='boca'?2:0);
  if(p.act&&!p.on&&d<bd){bd=d;C.cerca=p}
  if(p.k==='figura'&&d<1.1){p.rota=true;S.pra.f[p.id]=1;const n=praCuenta(S.pra.f),o={x:p.x,z:p.z,n,g:coins(S,winGold(C.f)*2)};if(n===4){S.bones+=2;o.p='2 huesos de jefe'}if(n===8){S.eggs++;o.p='1 huevo'}if(n===12){S.bones+=5;o.p='5 huesos de jefe';cuevaDrop(C,p.x,p.z,'objeto',mkItem(C.f,3))}emit(C,'figura',o)}
  if(p.k==='baya'){if(!p.hay&&C.t>p.vuelve)p.hay=true;if(p.hay&&d<1.3&&h.hp<h.max*.95){p.hay=false;p.vuelve=C.t+75;cuevaCura(C,h.max*.18);emit(C,'baya',{x:p.x,z:p.z})}}}}
// Pasa el morral a la partida. En el mundo abierto no se pierde nada al caer.
function praderaCobra(S,C){const L=C.loot;if(!L.gold&&!L.xp&&!L.items.length)return null;const o={gold:coins(S,L.gold*goldM(S)),items:[],sold:0},x=gainXp(S,L.xp);o.xp=x.n;o.ups=x.ups;L.items.forEach(t=>{if(S.bag.length<S.cap){S.bag.push(t);o.items.push(t)}else{S.gold=safe(S.gold+isell(t));o.sold++}});C.loot={gold:0,xp:0,bones:0,items:[]};if(o.gold)track(S,'coin',o.gold);noteLeg(S);return o}
function praderaRevive(S,C){const h=C.h;C.over=null;C.R.forEach(r=>{if(r.live)praCalma(C,r)});Object.assign(h,{x:29*CQ,z:48*CQ,hp:h.max,sh:0,st:'libre',t:0,inv:2,vx:0,vz:0,air:h.airM,caldo:C.caldos,saved:false,chain:0,dir:Math.PI});if(h.pet){h.pet.x=h.x-1;h.pet.z=h.z}C.room=0}
// Vuelve a calcular al luchador (nivel o equipo nuevos) sin perder la posición ni la proporción de vida
function praderaHeroe(S,C){const h=C.h,q=h.hp/h.max,f=hero(S);h.f=f;h.max=f.max;h.hp=Math.max(1,Math.round(f.max*q));for(const k in h.cd)if(!f.eq.includes(k))delete h.cd[k];C.rehace=true}
