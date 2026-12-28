'use strict';
// Mazmorras de la Cueva Honda: contorno irregular, túneles que serpentean, 26 a 30 zonas y cuatro temas. Sin DOM.
// C.map: 0 roca, 1 zona, 2 túnel. C.zn: a qué zona pertenece cada baldosa (-1 ninguna). C.liq: charcos (de ahí sale C.agu, en cueva.js).
const TEMA=[
 {id:'gruta',n:'Gruta Musgosa',jefe:'sapo',sub:['setarey','golem'],m:[['babosa',3],['arana',2.4],['murcielago',2.4],['hongo',2],['escarabajo',1.5],['rana',1.4]],nido:['babosa','arana'],rec:[0,1]},
 {id:'cripta',n:'Cripta Olvidada',jefe:'enterrador',sub:['nodriza','golem'],m:[['esqueleto',3],['murcielago',2.2],['ahogado',2],['fatuo',1.2],['anima',1.4],['topo',1.4]],nido:['murcielago','esqueleto'],rec:[2]},
 {id:'cuarzo',n:'Caverna de Cuarzo',jefe:'reinacuarzo',sub:['colmillar','golem'],m:[['escorpion',2.4],['escarabajo',2],['anima',2],['tigre',1.8],['cobra',1.6],['arana',1.4]],nido:['escorpion','arana'],rec:[3,4]},
 {id:'fragua',n:'Fragua Hundida',jefe:'forjador',sub:['herrumbre','magmo'],m:[['salamandra',2.6],['diablillo',2.4],['caballero',1.8],['cangrejo',1.8],['fatuo',1.4],['escarabajo',1]],nido:['diablillo','salamandra'],rec:[5]},
 // fijo: no entra en la vuelta de las profundidades; se llega por su propia puerta
 {id:'corral',fijo:38,lug:'boveda',act:'Entrar a la Bóveda',ll:7,n:'La Bóveda de Juanchala',jefe:'gallinaoro',sub:['sargento','brujamayor'],m:[['cuidador',2.4],['gallinaninja',2],['gallinaescudo',2],['gallinabruja',1.4],['huevito',2],['huevopodrido',1.4],['huevodorado',.25]],nido:['huevito','huevopodrido'],rec:[9]},
 {id:'templo',fijo:22,lug:'templo',act:'Entrar al Templo',ll:8,trampas:1,n:'El Templo de las Trampas',jefe:'emplumada',sub:['granchaman','idolodoble'],m:[['lancero',2.4],['cerbatana',1.6],['chaman',1],['mascara',2],['estatua',1.2],['idolo',.7],['ranadardo',1.5],['espora',.9],['liana',1],['anaconda',.6]],nido:['ranadardo','mascara'],rec:[6]},
 {id:'prisma',fijo:32,lug:'gruta',act:'Entrar a la Gruta',ll:9,oscura:1,n:'La Gruta Sin Luz',jefe:'eclipse',sub:['nocturno','prismamayor'],m:[['acechador',2.6],['umbra',2.2],['devoraluz',.7],['aranavidrio',1.6],['erizo',1.6],['prismon',.6],['polilla',1.2],['bailarin',1]],nido:['umbra','aranavidrio'],rec:[7]},
 {id:'castillo',fijo:36,lug:'castillo',act:'Entrar al Castillo',ll:10,palancas:1,n:'El Castillo de Aldemar',jefe:'conde',sub:['verdugo','jinete'],m:[['siervo',3],['armadura',1.3],['escudero',1.4],['vampiro',1.1],['murcisangre',1.8],['fantasma',1.4],['perrohueso',1],['sincabeza',.28],['gargola',.22]],nido:['murcisangre','siervo'],rec:[8]}];
const mazTema=d=>TEMA[(d-1)%4],BOVEDA=TEMA[4],TEMPLO=TEMA[5],GRUTA=TEMA[6],CASTILLO=TEMA[7],temaDe=id=>TEMA.find(t=>t.id===id),temaLv=(S,t)=>Math.max(t.fijo+HISN*S.his.d,S.lvl-1);
Object.assign(BICHO,{
 enterrador:{n:'El Enterrador',hp:6.8,atk:1.2,v:2.2,r:1.1,cd:1.1,big:1,boss:1,b:[],cria:['esqueleto',2],fases:[['tajos','abanico','llama'],['sombra','cruz','lluvia','tajos'],['corral','sombra','espiral','llama','cruz']],col:['#3f5a4a','#9affc0'],t:'Levanta a sus muertos. Elimínalos antes del corral o no tendrás por dónde salir.'},
 reinacuarzo:{n:'La Reina de Cuarzo',hp:7,atk:1.2,v:2.4,r:1.5,cd:1.1,big:1,boss:1,b:[],fases:[['barrido','onda','carga'],['lluvia','espiral','onda'],['cruz','carga','espiral','barrido','lluvia']],col:['#8a6cff','#bff4ff'],t:'Cuando embiste, ponte delante de una pared: el golpe la deja mareada.'},
 forjador:{n:'El Forjador',hp:7.4,atk:1.15,v:1.8,r:1.4,cd:1.05,big:1,boss:1,fuego:1,b:[],cria:['diablillo',2],fases:[['onda','tajos','lluvia'],['cruz','llama','onda','carga'],['espiral','cruz','tajos','onda','lluvia']],col:['#4a3a3e','#ffb02e'],t:'Martilla en anillos. Entra en el que acaba de estallar.'},
 setarey:{n:'El Rey Seta',hp:2.9,atk:1.15,v:1.6,r:.9,cd:1.2,ven:1,big:1,sub:1,b:[],cria:['hongo',2],fases:[['abanico','aro','llama'],['lluvia','abanico','aro','espinas']],col:['#c8344a','#ffe9c8'],t:'Guardián. Escupe en abanico: acércate de costado y pega entre disparos.'},
 nodriza:{n:'La Nodriza de Alas',hp:2.8,atk:1.15,v:3.4,r:.8,cd:1.15,fly:1,big:1,sub:1,b:[],cria:['murcielago',3],fases:[['picada','llama','abanico'],['picada','picada','onda','llama']],col:['#7a2a55','#ff9ec4'],t:'Guardián. Se lanza dos veces seguidas cuando está herida.'},
 colmillar:{n:'Colmillo de Cuarzo',hp:3,atk:1.2,v:3.8,r:.95,cd:1.1,big:1,sub:1,b:[],fases:[['salto','carga','aro'],['salto','salto','barrido','carga']],col:['#a88aff','#e8f8ff'],t:'Guardián. Hazlo chocar contra la roca y aprovecha el mareo.'},
 herrumbre:{n:'Herrumbre',hp:3,atk:1.2,v:2.6,r:1.1,cd:1.15,fuego:1,big:1,sub:1,b:[],cria:['salamandra',1],fases:[['aliento','aro','llama'],['aliento','lluvia','carga','aro']],col:['#c8501f','#ffd447'],t:'Guardián. Su fuego va en línea recta: muévete siempre de costado.'}});

// ---------- Forma ----------
// Intenta una mazmorra; devuelve null si algo no cerró y se prueba otra vez
function mazForma(NS=2){
 const N=CN,map=new Uint8Array(N*N),id=new Int16Array(N*N).fill(-1),R=[],E=[],DIR=[[1,0],[-1,0],[0,1],[0,-1]],en=(x,y)=>x>2&&y>2&&x<N-3&&y<N-3;
 // Una zona: círculo deformado por ondas. Devuelve sus baldosas o null si no cabe
 const mancha=(cx,cy,r)=>{const p=[2,3,5].map(k=>[k,(.05+rnd()*.1)*(k===5?.6:1),rnd()*6.28]),l=[],R2=Math.ceil(r*1.4);for(let y=-R2;y<=R2;y++)for(let x=-R2;x<=R2;x++){const a=Math.atan2(y,x),q=r*p.reduce((s,[k,w,f])=>s+w*Math.sin(k*a+f),1);if(Math.hypot(x,y)<=q){if(!en(cx+x,cy+y))return null;l.push(cidx(cx+x,cy+y))}}return l};
 const cabe=(l,m,ok)=>{for(const i of l){const x=i%N,y=(i-x)/N;for(let b=-m;b<=m;b++)for(let a=-m;a<=m;a++){const j=cidx(x+a,y+b);if(map[j]&&!(ok&&ok(id[j],j)))return false}}return true};
 // Túnel de dos baldosas: sale recto de cada zona (allí van las puertas) y se retuerce en el medio
 const tunel=(A,B,largo)=>{const dx=B.tx-A.tx,dy=B.ty-A.ty,ej=(x,y,otro)=>{const h=Math.abs(x)>Math.abs(y),m=Math.min(Math.abs(x),Math.abs(y))/Math.max(Math.abs(x),Math.abs(y),1);return h!==(otro&&m>.55)?[Math.sign(x)||1,0]:[0,Math.sign(y)||1]};
  const u=ej(dx,dy,rnd()<.5),v=ej(-dx,-dy,rnd()<.5),suyo=(Z,[a,b])=>(i=>Z.set.has(i)),boca=(Z,d,n)=>{let x=Z.tx,y=Z.ty,k=0;while(k++<14){const c=d[0]?[[x,y-1],[x,y]]:[[x-1,y],[x,y]];if(!c.some(([a,b])=>Z.set.has(cidx(a,b))))break;x+=d[0];y+=d[1]}const o=[];for(let i=0;i<n;i++)o.push([x+d[0]*i,y+d[1]*i]);return o};
  const pa=boca(A,u,4),pb=boca(B,v,largo+1),P=pa[pa.length-1],Q=pb[pb.length-1],me=[],l=Math.hypot(Q[0]-P[0],Q[1]-P[1]),w=(rnd()-.5)*l*.9,nx=-(Q[1]-P[1])/(l||1),ny=(Q[0]-P[0])/(l||1);
  let x=P[0],y=P[1];const n=Math.max(4,Math.ceil(l*1.6));for(let i=1;i<=n;i++){const t=i/n,s=Math.sin(t*Math.PI)*w,gx=Math.round(P[0]+(Q[0]-P[0])*t+nx*s),gy=Math.round(P[1]+(Q[1]-P[1])*t+ny*s);let g=0;while((x!==gx||y!==gy)&&g++<40){if(x!==gx&&(y===gy||rnd()<.5))x+=Math.sign(gx-x);else y+=Math.sign(gy-y);me.push([x,y])}}
  const br=l=>l.flatMap(([a,b])=>[cidx(a,b),cidx(a-1,b),cidx(a,b-1),cidx(a-1,b-1)]),col=(p,d)=>d[0]?[cidx(p[0],p[1]-1),cidx(p[0],p[1])]:[cidx(p[0]-1,p[1]),cidx(p[0],p[1])];
  if([...pa,...me,...pb].some(([a,b])=>!en(a,b)))return null;
  const ra=pa.flatMap(p=>col(p,u)),rb=pb.flatMap(p=>col(p,v)),mid=br(me.slice(1,-1).length?me:[P]);for(const p of me)if(rnd()<.22)for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(Math.abs(a)+Math.abs(b)<2||rnd()<.4)mid.push(cidx(p[0]+a,p[1]+b));
  // el medio no puede rozar ninguna zona; las bocas, solo la suya
  if(mid.some(i=>{const X=i%N,Y=(i-X)/N;return!en(X,Y)}))return null;if(!cabe(mid,1)||!cabe(ra,1,q=>q===A.i)||!cabe(rb,1,q=>q===B.i))return null;
  const S1=new Set(mid),cor=(p,d)=>{const c=d[0]?[[p[0],p[1]-2],[p[0],p[1]+1]]:[[p[0]-2,p[1]],[p[0]+1,p[1]]];return c.every(([a,b])=>{const i=cidx(a,b);return!S1.has(i)&&!A.set.has(i)&&!B.set.has(i)})};
  if(!cor(pa[1],u)||!cor(pb[1],v)||largo>3&&!cor(pb[3],v)||col(pa[1],u).concat(col(pb[1],v),largo>3?col(pb[3],v):[]).some(i=>S1.has(i)))return null;
  return{cel:[...new Set([...ra,...mid,...rb])],pa:{c:col(pa[1],u),hor:!!u[0]},pb:{c:col(pb[1],v),hor:!!v[0]},pm:largo>3?{c:col(pb[3],v),hor:!!v[0]}:{c:col(pb[1],v),hor:!!v[0]}}};
 const pone=r=>{r.i=R.length;R.push(r);for(const i of r.cel){map[i]=1;id[i]=r.i}},une=(a,b,t,k)=>{const e={a:a.i,b:b.i,k,...t};E.push(e);a.nb.push(b.i);b.nb.push(a.i);for(const i of t.cel)if(!map[i])map[i]=2};
 const zonaDe=(x,y,r)=>{const l=mancha(x,y,r);return l&&{tx:x,ty:y,ra:r,cel:l,set:new Set(l),nb:[],k:'pelea',d:0}};
 const crece=(A,r,k='libre',largo=3,n=14)=>{while(n--){const a=rnd()*6.28,D=A.ra+r+8+rnd()*5+(largo>3?2:0),x=Math.round(A.tx+Math.cos(a)*D),y=Math.round(A.ty+Math.sin(a)*D),B=zonaDe(x,y,r);if(!B||!cabe(B.cel,2))continue;
   B.i=R.length;for(const i of B.cel){map[i]=1;id[i]=B.i}const t=tunel(A,B,largo);if(!t){for(const i of B.cel){map[i]=0;id[i]=-1}continue}B.d=A.d+1;pone(B);une(A,B,t,k);return B}return null};
 pone(zonaDe(N>>1,N-14,4.2));R[0].k='inicio';const META=ri(22,26);let fallo=0;
 while(R.length<META&&fallo<160){const ab=R.filter(r=>r.nb.length<4),A=rnd()<.62?ab[ab.length-1-Math.min(ab.length-1,ri(0,2))]:pick(ab);if(!crece(A,R.length%6===4?6:3.9+rnd()*1.5))fallo++}
 if(R.length<META)return null;
 // el jefe, detrás de la puerta con llave, lo más lejos posible
 let J=null;for(const A of R.slice(1).sort((a,b)=>b.d-a.d).slice(0,9))if(J=crece(A,7.2,'llave',5,26))break;if(!J)return null;J.k='jefe';
 let sec=0;for(let i=0;i<20*NS&&sec<NS;i++){const A=pick(R.filter(r=>r.i&&r.k==='pelea'&&r!==R[E[E.length-1].a])),B=crece(A,2.9,'rajada',3,5);if(B){B.k='secreto';sec++}}if(!sec)return null;
 // atajos: para que explorar no sea solo ir y volver
 const com=R.filter(r=>r.k==='pelea'||r.k==='inicio');let at=0;for(const[a,b]of com.flatMap((a,i)=>com.slice(i+1).map(b=>[a,b])).filter(([a,b])=>!a.nb.includes(b.i)&&Math.hypot(a.tx-b.tx,a.ty-b.ty)<a.ra+b.ra+17).sort(()=>rnd()-.5)){if(at>3)break;const t=tunel(a,b,3);if(t){une(a,b,t,'libre');at++}}
 // reparto: los dos guardianes en zonas grandes y alejadas entre sí
 const gr=R.filter(r=>r.k==='pelea'&&r.ra>=6);if(gr.length<2)return null;let me=null,md=-1;for(const a of gr){const d=cuevaDist(R,a.i);for(const b of gr)if(b!==a){const q=d[b.i]+Math.min(a.d,b.d)*.6;if(q>md){md=q;me=[a,b]}}}me.forEach(r=>r.k='sub');
 const ord=R.filter(r=>r.k==='pelea').sort(()=>rnd()-.5);for(const k of['santuario','fuente','tesoro','trampas','nido','embos','santuario','fuente','trampas','embos','nido','tesoro','embos','trampas','embos','nido']){const i=ord.findIndex(r=>!(r.d<2&&k!=='santuario')&&!r.nb.some(j=>R[j].k===k));if(ord.length>5&&i>=0)ord.splice(i,1)[0].k=k}
 return{R,E,map,id}}
// Con las rejas y puertas cerradas cada una debe tapar de verdad: nadie rodea al jefe
function mazCierra(F){const{R,E,map}=F,N=CN,llena=(i0,tapa)=>{const v=new Set([i0]),q=[i0];while(q.length){const i=q.pop();for(const j of[i+1,i-1,i+N,i-N])if(map[j]&&!v.has(j)&&!tapa.has(j)){v.add(j);q.push(j)}}return v},c=r=>cidx(r.tx,r.ty);
 for(const e of E){const t=new Set(E.filter(x=>x.a===e.b||x.b===e.b).map(x=>x.b===e.b?x.pb:x.pa).flatMap(p=>p.c)),v=llena(c(R[e.b]),t);if(R.some(r=>r.i!==e.b&&v.has(c(r))))return false}
 for(const e of E)if(e.k!=='libre'){const v=llena(c(R[0]),new Set(e.pm.c));if(v.has(c(R[e.b])))return false}
 const v=llena(c(R[0]),new Set());return R.every(r=>v.has(c(r)))}
function mazMapa(n){for(;;){const F=mazForma(n);if(F&&mazCierra(F))return F}}
function cuevaDist(R,from){const d=R.map(()=>99),q=[from];d[from]=0;while(q.length){const i=q.shift();for(const j of R[i].nb)if(d[j]>d[i]+1){d[j]=d[i]+1;q.push(j)}}return d}

// ---------- Armado ----------
const REJAS=['jefe','sub','embos','trampas'];
function cuevaNueva(S,d=1,tm){
 d=clamp(Math.floor(d)||1,1,cueMax(S));const F=mazMapa(tm&&tm.palancas?4:2),{R,E,map}=F,N=CN,C=Object.assign(cuevaBase(S,tm?temaLv(S,tm):cueNivel(S,d),d),{R,E,map,zn:F.id,liq:new Uint8Array(N*N),tema:tm||mazTema(d),med:0});
 for(const r of R){const X=r.cel.map(i=>i%N),Y=r.cel.map(i=>Math.floor(i/N));r.x0=Math.min(...X);r.y0=Math.min(...Y);r.w=Math.max(...X)-r.x0+1;r.h=Math.max(...Y)-r.y0+1;r.x=(r.tx+.5)*CQ;r.z=(r.ty+.5)*CQ;mazAdorna(C,r)}C.agu=aguaHace(N,i=>C.liq[i]===1,()=>C.tema.id==='fragua');
 const puerta=(p,k,room)=>{const q=p.c.map(i=>[i%N,Math.floor(i/N)]);C.doors.push({k,room,cells:p.c,hor:p.hor,shut:k!=='reja',hp:3,x:(q[0][0]+q[1][0]+1)/2*CQ,z:(q[0][1]+q[1][1]+1)/2*CQ})};
 for(const e of E){if(REJAS.includes(R[e.a].k))puerta(e.pa,'reja',e.a);if(REJAS.includes(R[e.b].k))puerta(e.pb,'reja',e.b);if(e.k!=='libre')puerta(e.pm,e.k,-1)}
 if(C.tema.oscura)cristalSella(C,puerta);if(C.tema.palancas)malditaSella(C,puerta);
 for(const r of R)cuevaLlena(C,r);
 const s=R[0];C.h.x=s.x;C.h.z=s.z;if(C.h.pet){C.h.pet.x=s.x-1.2;C.h.pet.z=s.z}s.seen=s.done=true;C.total=R.filter(r=>r.k!=='secreto').length;C.subs=R.filter(r=>r.k==='sub').length;return C}
// Charcos y columnas dentro de una zona, sin cortarla ni tapar el centro
function mazAdorna(C,r){if(['inicio','secreto','santuario','fuente','tesoro'].includes(r.k))return;const N=CN,M=C.map,bo=C.E.flatMap(e=>e.a===r.i?e.pa.c:e.b===r.i?e.pb.c:[]).map(i=>[i%N,Math.floor(i/N)]);
 for(let n=r.k==='jefe'?ri(2,3):r.k==='sub'?ri(1,3):ri(1,4);n--;){const i=pick(r.cel),x=i%N,y=Math.floor(i/N),agua=rnd()<.5&&r.k!=='trampas',q=agua?1.1+rnd()*.9:rnd()<.5?.5:1.05;
  const l=r.cel.filter(j=>M[j]&&Math.hypot(j%N-x,Math.floor(j/N)-y)<=q);if(l.some(j=>Math.hypot(j%N-r.tx,Math.floor(j/N)-r.ty)<(r.k==='jefe'?3.4:2.3)||bo.some(b=>Math.hypot(b[0]-j%N,b[1]-Math.floor(j/N))<3.6)))continue;
  l.forEach(j=>M[j]=0);const v=new Set([cidx(r.tx,r.ty)]),c=[...v];while(c.length){const j=c.pop();for(const k of[j+1,j-1,j+N,j-N])if(M[k]&&r.set.has(k)&&!v.has(k)){v.add(k);c.push(k)}}
  if(v.size<r.cel.filter(j=>M[j]).length)l.forEach(j=>M[j]=1);else if(agua)l.forEach(j=>C.liq[j]=1)}}
const mazGrupo=(C,n,l=C.tema.m)=>{const o=[];while(n>0){let r=rnd()*l.reduce((a,x)=>a+x[1],0),k=l[0][0];for(const x of l)if((r-=x[1])<=0){k=x[0];break}o.push(k);n-=BICHO[k].hp>.45?1.3:.9}return o};
function cuevaLlena(C,r){
 const put=(k,...p)=>cuevaMon(C,k,...(p.length?p:cuevaLugar(C,r)),r.i),prof=Math.min(3,Math.floor(r.d/3)),T=C.tema;
 if(r.k==='pelea')mazGrupo(C,2.6+prof).forEach(k=>put(k));
 if(r.k==='embos'){mazGrupo(C,2.6+prof).forEach(k=>put(k));r.wave=mazGrupo(C,2+prof*.7)}
 if(r.k==='nido'){const k=pick(T.nido);for(let i=5+prof;i--;){const m=put(k);m.hp=m.max=Math.max(1,Math.round(m.max*.6))}}
 if(r.k==='sub'){const n=C.R.filter(q=>q.k==='sub'&&q.i<r.i).length;const m=put(T.sub[n%T.sub.length],r.x,r.z);m.max=m.hp=Math.round(m.hp*(BICHO[m.k].sub?1:1.3))}
 if(r.k==='jefe')put(T.jefe,r.x,r.z);
 if(['pelea','embos','trampas'].includes(r.k))criaSortea(C,C.mon.filter(m=>m.room===r.i),Math.min(.4,.14+.02*C.d));
 if(r.k==='trampas'){mazGrupo(C,2).forEach(k=>put(k));for(const i of r.cel){const x=i%CN,y=Math.floor(i/CN);if((x+y)%3===0&&C.map[i]&&Math.hypot(x-r.tx,y-r.ty)<r.ra-.8)C.traps.push({x:(x+.5)*CQ,z:(y+.5)*CQ,ph:x*.32,up:false})}}
 if(C.tema.trampas&&['pelea','embos','trampas','nido','tesoro'].includes(r.k)){const l=['dardo','piso','bola'].sort(()=>rnd()-.5);selvaTrampas(C,r,r.k==='trampas'?l:l.slice(0,r.ra>5||r.k==='embos'?2:1))}
 if(r.k==='tesoro'||r.k==='secreto')C.props.push({k:'cofre',x:r.x,z:r.z,room:r.i,r:.6,fake:r.k==='tesoro'&&rnd()<.35,rare:r.k==='secreto'});
 if(r.k==='santuario')C.props.push({k:'altar',x:r.x,z:r.z,room:r.i,r:.8});if(r.k==='fuente')C.props.push({k:'fuente',x:r.x,z:r.z,room:r.i,r:1});
 if(C.tema.oscura)cristalLlena(C,r);if(C.tema.palancas)malditaLlena(C,r);
 if(r.k!=='jefe'&&r.k!=='inicio')for(let i=ri(2,4);i--;){const[x,z]=cuevaLugar(C,r,.6);if(!C.props.some(p=>Math.hypot(p.x-x,p.z-z)<1.9))C.props.push({k:'vasija',x,z,room:r.i,r:.4,v:ri(0,2),t:fisTipo(ri(0,2))})}}
