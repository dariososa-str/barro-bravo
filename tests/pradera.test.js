'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),X=require('./explorador')(G,rng(7)),{PN,CQ}=G;
const nueva=(seed=1,f)=>{G.setRnd(rng(seed));const S=G.claseNueva('guerrero');if(f)f(S);return[S,G.praderaNueva(S)]};
// Un héroe de clase con equipo de su nivel, como llega un jugador de verdad
const equipa=(S,lv,cl)=>{Object.assign(S,G.claseNueva(cl),{pra:S.pra});while(S.lvl<lv)G.gainXp(S,G.need(S.lvl));while(S.pend){const c=G.choices(S);G.take(S,c[S.pend%c.length])}for(const q of['arma','cabeza','torso','manos','pies'])S.gear[q]=G.mkItem(Math.max(1,lv-1),1,q,cl)};
const pasa=(S,C,t,I={})=>{for(let i=0;i<t*30;i++)G.praderaPaso(S,C,typeof I==='function'?I():I,1/30)};
const va=(S,C,x,z)=>{C.h.x=x;C.h.z=z;pasa(S,C,.1)},lug=(C,id)=>C.R.find(r=>r.id===id);

const revisa=(seed,n)=>{for(let s=seed;s<seed+n;s++){const[S,C]=nueva(s),D=X.ruta(C,C.h.x,C.h.z,true),E=X.ruta(C,C.h.x,C.h.z),en=(M,o)=>M[Math.floor(o.z/CQ)*PN+Math.floor(o.x/CQ)];
  const b=new Set(C.R.filter(r=>r.m).map(r=>r.b));A.equal(b.size,10,`mundo ${s}: faltan biomas`);A.ok(C.R.length>900,`mundo ${s}: ${C.R.length} lugares`);A.ok(C.R.filter(r=>r.k==='refugio').length>=24);const IS=C.R.find(r=>r.id==='isla'),DI=X.ruta(C,IS.x,IS.z,true),bio=o=>C.bio[Math.floor(o.z/CQ)*PN+Math.floor(o.x/CQ)];A.ok(C.R.filter(r=>r.b===9&&r.m).length>=8,`mundo ${s}: isla vacía`);for(const L of G.LUGAR)A.ok(lug(C,L.id),`mundo ${s}: falta ${L.n}`);
  const cerrado=o=>o.id==='cementerio'||!!o.cap&&o.cap<G.JEFN||o.id==='secreto'||o.k==='cofre'&&o.id===0;for(const o of[...C.R,...C.props]){const p=o.k==='boca'&&o.act?{x:o.x,z:o.z+4}:o;if(o.b===9||bio(o)===9&&en(D,p)<0){A.ok(en(DI,p)>=0,`mundo ${s}: isla ${o.k} ${o.n||o.id}`);A.ok(en(D,p)<0,`mundo ${s}: la isla no tiene puente`);continue}A.ok(en(D,p)>=0,`mundo ${s}: ${o.k} ${o.n||o.id}`);A.equal(en(E,p)<0,cerrado(o),`mundo ${s}: puerta de ${o.k} ${o.n||o.id}`)}}G.setRnd()};
for(const i of[0,1,2,3])test(`mundo: 50 semillas donde se llega a todo (${i+1} de 4)`,()=>revisa(1+i*50,50));
test('mundo: es el mismo al volver, sigue donde quedaste y solo cambia si lo pides',()=>{const[S,C]=nueva(3),s=S.pra.s,cof=D=>D.props.find(p=>p.k==='cofre'&&p.id===2),copia=()=>G.clean(JSON.parse(JSON.stringify(S)));
 G.praSitua(S,C);S.pra.u[2]=1;S.pra.v[7]=1;C.dia=.6;C.h.x+=4*CQ;A.ok(G.cuevaLibre(C,C.h.x,C.h.z,.45));G.praSitua(S,C);const T=copia(),D=G.praderaNueva(T);A.equal(T.pra.s,s);A.equal(D.terr,C.terr);A.ok(D.sigue);A.ok(G.near(D.h,C.h)<CQ);A.equal(D.dia,.6);A.ok(T.pra.v[7]);A.ok(cof(D).used);A.ok(G.cuevaLibre(D,D.h.x,D.h.z,.4));
 const E=G.praderaNueva(T,'cueva');A.equal(T.pra.s,s);A.ok(!E.sigue);
 const r=C.R.find(r=>r.k==='pelea'),w=C.R.find(r=>r.k==='refugio');T.pra.w[w.i]=1;T.pra.x=Math.floor(r.x/CQ);T.pra.y=Math.floor(r.z/CQ);const F=G.praderaNueva(T);A.ok(F.props.some(p=>p.k==='totem'&&p.vivo&&G.near(p,F.h)<3),'entre monstruos se vuelve al tótem');
 T.pra.r=G.PREFILL+2;A.ok(!cof(G.praderaNueva(T)).used);A.ok(!T.pra.u[2]);
 const v=JSON.parse(JSON.stringify(S));v.pra.g=G.PGEN+1;v.pra.q={babosas:2};const V=G.clean(v);A.equal(V.pra.s,0);A.equal(V.pra.x,0);A.equal(V.pra.q.babosas,2);A.deepEqual({...V.pra.u},{});delete v.pra.g;A.equal(G.clean(v).pra.s,s,'las partidas de antes conservan el mapa');
 G.praRenueva(S);const H=G.praderaNueva(S);A.notEqual(S.pra.s,s);A.ok(!H.sigue&&!cof(H).used);
 const a=G.praMundo(77),b=(G.praMundo(78),G.praMundo(77));A.deepEqual(a.T,b.T);A.equal(JSON.stringify(a.O),JSON.stringify(b.O));G.setRnd()});
test('mundo: un cofre abierto se llena de nuevo después de una hora, sin que lo veas',()=>{const[S,C]=nueva(5),p=C.props.find(p=>p.k==='cofre'&&p.id===3);p.used=true;S.pra.u[3]=1;S.pra.r=G.PREFILL+5;C.h.x=p.x+5;C.h.z=p.z;G.praCofres(S,C);A.ok(p.used);C.h.x=p.x+80;S.pra.r=G.PREFILL-9;G.praCofres(S,C);A.ok(p.used);S.pra.r=G.PREFILL+5;G.praCofres(S,C);A.ok(!p.used&&!S.pra.u[3]);G.setRnd()});
test('mundo: tótems, viaje y niveles por zona',()=>{const[S,C]=nueva(4),r=C.R.find(r=>r.k==='refugio'),a=C.R.filter(r=>r.k==='pelea');A.ok(!G.praderaViaja(S,C,r.i));va(S,C,r.x,r.z);A.ok(S.pra.w[r.i]);va(S,C,...[G.PC*CQ,(G.PC+3)*CQ]);A.ok(S.pra.w[0]);A.ok(G.praderaViaja(S,C,r.i));A.ok(G.cuevaLibre(C,C.h.x,C.h.z,.4));A.ok(G.near(C.h,r)<5);
 const v=a.find(r=>r.b===5);A.ok(v.lo>=100);va(S,C,v.x,v.z);A.ok(v.live&&v.niv===v.lo&&C.f===v.lo);A.ok(!G.praderaViaja(S,C,0),'en pelea no se viaja');S.lvl=99;A.equal(G.praNivel(S,v),v.lo);A.ok(C.mon.length<60);G.setRnd()});
test('pradera: encargo completo, una sola paga',()=>{
 const[S,C]=nueva();va(S,C,lug(C,'huerta').x+18,lug(C,'huerta').z);A.equal(G.praDe(S,'greda')[1],'nuevo');A.equal(G.praEntrega(S,C,'babosas'),null);A.ok(G.praAcepta(S,C,'babosas'));A.ok(!G.praAcepta(S,C,'babosas'));
 for(const m of C.mon.filter(m=>m.k==='babosa')){m.st='va';C.h.f.atk=1e9;C.ev.length=0;G.cuevaMuere(C,m)}
 const l=C.ev.splice(0);A.ok(l.length);const p=G.cuevaPaso;for(let i=0;i<8;i++)G.praSuma(S,C,'babosas');
 A.equal(C.marca.greda,'listo');const g=S.gold,o=G.praEntrega(S,C,'babosas');A.ok(S.gold>g&&o.item);A.equal(G.praEntrega(S,C,'babosas'),null);A.equal(G.praDe(S,'greda')[0],'piedras')});
test('pradera: las tres piedras abren el cementerio y el mundo lo recuerda',()=>{
 const[S,C]=nueva();for(const p of C.props.filter(p=>p.k==='piedra')){C.R[p.room].pob||G.praPuebla(S,C,C.R[p.room]);C.cerca=p;G.praderaUsa(S,C);A.ok(!p.on,'con monstruos cerca no despierta');C.R[p.room].done=true;C.R[p.room].live=false;C.cerca=p;G.praderaUsa(S,C);A.ok(p.on)}
 A.ok(!C.doors.find(d=>d.k==='sello').shut);S.pra.f[3]=1;const Z=G.clean(JSON.parse(JSON.stringify(S))),D=G.praderaNueva(Z);A.ok(!D.doors.find(d=>d.k==='sello').shut);A.ok(!D.props.some(p=>p.k==='figura'&&p.id===3));
 const v=JSON.parse(JSON.stringify(S));delete v.pra;A.deepEqual(JSON.stringify(G.clean(v).pra),JSON.stringify(G.praNueva()));v.pra={q:{babosas:99,x:1},t:'no'};A.equal(G.clean(v).pra.q.babosas,2)});
test('pradera: los monstruos vuelven a su lugar si huyes y la aldea es segura',()=>{
 const[S,C]=nueva(),r=lug(C,'huerta');va(S,C,r.x,r.z);A.ok(r.live);va(S,C,G.PC*CQ,(G.PC+3)*CQ);A.ok(!r.live);C.h.hp=10;C.h.caldo=0;pasa(S,C,15);A.equal(C.h.caldo,2);A.ok(C.h.hp===C.h.max);
 A.ok(C.mon.filter(m=>m.room===1).every(m=>m.st==='duerme'&&m.hp===m.max))});
for(const P of[1,3])test(`pradera: el bot limpia campamentos y vence al Viejo Colmillo (${P+1>>1} de 2)`,()=>{
 let gana=0,n=0;for(let s=P;s<=P+1;s++)for(let j=1;j<=8;j++){const[S,C]=nueva(s*10+j),i=[...['huerta','bosque','orilla','ruinas','cementerio'].map(k=>lug(C,k).i),...C.R.filter(r=>r.k==='pelea'&&!r.id).map(r=>r.i)][j-1];equipa(S,C.R[i].lo,['guerrero','asesina','guerrero','asesina'][s-1]);G.praderaHeroe(S,C);C.h.hp=C.h.max;C.doors.forEach(d=>d.shut=false);const r=C.R[i],M={};C.h.x=r.x+(C.R[i].k==='jefe'?5:0);C.h.z=r.z+(C.R[i].k==='jefe'?5:0);while(!C.over&&!r.done&&C.t<240){G.praderaPaso(S,C,X.piensa(C,M,.75),1/30);C.ev.length=0;A.ok(G.cuevaLibre(C,C.h.x,C.h.z,.2));A.ok(Number.isFinite(C.h.hp))}
  n++;if(r.done)gana++;else if(process.env.VER)console.log(r.n,s,C.over,C.t.toFixed(0),C.mon.filter(m=>m.room===i).map(m=>m.k+(m.hp/m.max).toFixed(2)).join());if(process.env.VER)console.log(r.n,C.t.toFixed(0),(C.h.hp/C.h.max).toFixed(2));if(C.over){G.praderaRevive(S,C);A.equal(C.over,null);A.equal(C.h.hp,C.h.max)}const o=G.praderaCobra(S,C);if(r.done)A.ok(o.xp>0);A.equal(G.praderaCobra(S,C),null)}A.ok(gana>=n*.7,`${gana} de ${n}`);G.setRnd()});
test('agua: lo claro se pisa, lo hondo solo con alas y la lava quema sin matar',()=>{
 let vio=0;for(let s=1;s<=6;s++){const[S,C]=nueva(s),h=C.h,busca=k=>{for(let i=0;i<C.agu.length;i++)if(C.agu[i]===k&&C.bio[i]!==9&&(k%2||[1,-1,PN,-PN].every(d=>C.agu[i+d]===k)))return[(i%PN+.5)*CQ,(Math.floor(i/PN)+.5)*CQ];return null},pon=p=>{C.mon=[];C.over=null;[h.x,h.z]=p;h.hp=h.max;h.vx=h.vz=0;h.st='libre';G.cuevaPaso(C,{},1/30)};
  const c=busca(1),d=busca(2),l=busca(3),q=busca(4);A.ok(c&&l,'todo mundo tiene agua y lava claras');A.ok(!G.cuevaSolid(C,...c));A.ok(!G.cuevaMuro(C,...c));pon(c);A.equal(h.en,1);
  if(d){vio++;A.ok(G.cuevaSolid(C,...d));A.ok(!G.cuevaSolid(C,...d,true));A.ok(!G.cuevaMuro(C,...d))}
  pon(l);C.R.forEach(r=>r.m=null);for(let i=0;i<30*60;i++){C.mon=[];G.cuevaPaso(C,{},1/30)}A.ok(h.hp>=1&&h.hp<h.max*.2);A.equal(C.over,null);
  h.f.gear={...h.f.gear,alas:{k:'hada'}};C.R.forEach(r=>r.live=false);pon(l);A.ok(!h.vuela,'recién después de 3 segundos');for(let i=0;i<30*3.2;i++)G.cuevaPaso(C,{},1/30);A.ok(h.vuela);pon(q||l);const v=h.hp;for(let i=0;i<60;i++)G.cuevaPaso(C,{},1/30);A.ok(h.hp>=v);A.equal(h.en,0);
  {G.cuevaPaso(C,{golpe:true},1/30);G.cuevaPaso(C,{},1/30);A.ok(!h.vuela,'pelear lo baja');h.paz=9;h.st='libre'}
  if(d){pon(d);const x=h.x;delete h.f.gear.alas;for(let i=0;i<30*40&&G.cuevaSolid(C,h.x,h.z);i++)G.cuevaPaso(C,{x:1},1/30);A.ok(!G.cuevaSolid(C,h.x,h.z),'sin alas sobre lo hondo se puede salir')}}
 A.ok(vio>=3);G.setRnd()});
test('mundo: el agua no saltea ninguna puerta y hay muchas más criaturas',()=>{let n=0;for(let s=1;s<=20;s++){const[S,C]=nueva(s),V=Uint8Array.from(C.map,(x,i)=>x||C.agu[i]?1:0),E=X.ruta({...C,map:V},C.h.x,C.h.z);for(const r of C.R)if(r.cap&&r.cap<G.JEFN||r.id==='secreto'||r.id==='cementerio')A.ok(E[Math.floor(r.z/CQ)*PN+Math.floor(r.x/CQ)]<0,`mundo ${s}: ${r.n}`);
 n+=C.R.reduce((a,r)=>a+(r.m?r.m.length:0)+(r.w2?r.w2.length:0),0);for(const r of C.R)if(r.suelto){G.praPuebla(S,C,r);A.ok(C.mon.filter(m=>m.room===r.i).every(m=>C.map[Math.floor(m.z/CQ)*PN+Math.floor(m.x/CQ)]))}}A.ok(n/20>3800&&n/20<6500,`${n/20} criaturas`);G.setRnd()});

test('el relieve deja a ras el agua y los puentes, planos los lugares y sin escalones',()=>{for(const s of [5,4242]){const g=cargar(),W=g.praMundo(s),B=g.praRelieve(W),n=g.PN,cero=B[W.T.findIndex(k=>k===g.TE.agua)];let max=0,salto=0;
 for(let i=0;i<n*n;i++){if([g.TE.agua,g.TE.lava,g.TE.puente].includes(W.T[i]))A.equal(B[i],cero);max=Math.max(max,B[i]);if(i%n<n-1)salto=Math.max(salto,Math.abs(B[i]-B[i+1]));if(i+n<n*n)salto=Math.max(salto,Math.abs(B[i]-B[i+n]))}
 const u=g.RELE/255;A.ok(max*u-g.RELB>1.5,'hay lomas');A.ok(salto*u<1.5,'escalón de '+salto*u);
 const v=W.L.find(r=>r.k==='aldea'),L=[];for(let y=-3;y<4;y++)for(let x=-3;x<4;x++){const i=(Math.round(v.cy)+y)*n+Math.round(v.cx)+x;if(W.T[i]!==g.TE.agua)L.push(B[i]*u)}A.ok(Math.max(...L)-Math.min(...L)<.25,'la aldea es plana')}});
