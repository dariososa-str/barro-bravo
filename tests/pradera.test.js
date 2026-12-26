'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),X=require('./explorador')(G,rng(7)),{CN,CQ}=G;
const nueva=(seed=1,f)=>{G.setRnd(rng(seed));const S=G.newState();if(f)f(S);return[S,G.praderaNueva(S)]};
const pasa=(S,C,t,I={})=>{for(let i=0;i<t*30;i++)G.praderaPaso(S,C,typeof I==='function'?I():I,1/30)};
const va=(S,C,x,z)=>{C.h.x=x;C.h.z=z;pasa(S,C,.1)};

test('pradera: se llega a pie a todos los lugares, secretos y personas',()=>{
 const[,C]=nueva(),D=X.ruta(C,C.h.x,C.h.z,true),en=o=>D[Math.floor(o.z/CQ)*CN+Math.floor(o.x/CQ)];
 for(const r of C.R)A.ok(en(r)>0,r.n);for(const o of[...C.props,...C.mon])if(o.k!=='boca')A.ok(en(o)>=0,`${o.k} ${o.id} en ${o.x/CQ|0},${o.z/CQ|0}`);
 const E=X.ruta(C,C.h.x,C.h.z),ce=o=>E[Math.floor(o.z/CQ)*CN+Math.floor(o.x/CQ)];
 A.ok(ce(C.R[8])<0,'el cementerio debe estar sellado');A.ok(ce(C.props.find(p=>p.k==='cofre'&&p.id===0))<0,'el secreto debe estar tapado');
 for(const r of C.R)if(r.i!==8)A.ok(ce(r)>=0,r.n);for(const o of C.props)if(o.k!=='boca'&&!(o.k==='cofre'&&o.id===0))A.ok(ce(o)>=0,`${o.k} ${o.id}`)});
test('pradera: encargo completo, una sola paga',()=>{
 const[S,C]=nueva();A.equal(G.praDe(S,'greda')[1],'nuevo');A.equal(G.praEntrega(S,C,'babosas'),null);A.ok(G.praAcepta(S,C,'babosas'));A.ok(!G.praAcepta(S,C,'babosas'));
 for(const m of C.mon.filter(m=>m.k==='babosa')){m.st='va';C.h.f.atk=1e9;C.ev.length=0;G.cuevaMuere(C,m)}
 const l=C.ev.splice(0);A.ok(l.length);const p=G.cuevaPaso;for(let i=0;i<8;i++)G.praSuma(S,C,'babosas');
 A.equal(C.marca.greda,'listo');const g=S.gold,o=G.praEntrega(S,C,'babosas');A.ok(S.gold>g&&o.item);A.equal(G.praEntrega(S,C,'babosas'),null);A.equal(G.praDe(S,'greda')[0],'piedras')});
test('pradera: las tres piedras abren el cementerio y el mundo lo recuerda',()=>{
 const[S,C]=nueva();for(const p of C.props.filter(p=>p.k==='piedra')){C.cerca=p;G.praderaUsa(S,C);A.ok(!p.on,'con monstruos cerca no despierta');C.R[p.room].done=true;C.R[p.room].live=false;C.cerca=p;G.praderaUsa(S,C);A.ok(p.on)}
 A.ok(!C.doors.find(d=>d.k==='sello').shut);S.pra.f[3]=1;const Z=G.clean(JSON.parse(JSON.stringify(S))),D=G.praderaNueva(Z);A.ok(!D.doors.find(d=>d.k==='sello').shut);A.ok(!D.props.some(p=>p.k==='figura'&&p.id===3));
 const v=JSON.parse(JSON.stringify(S));delete v.pra;A.deepEqual(JSON.stringify(G.clean(v).pra),JSON.stringify(G.praNueva()));v.pra={q:{babosas:99,x:1},t:'no'};A.equal(G.clean(v).pra.q.babosas,2)});
test('pradera: los monstruos vuelven a su lugar si huyes y la aldea es segura',()=>{
 const[S,C]=nueva(),r=C.R[1];va(S,C,r.x,r.z);A.ok(r.live);va(S,C,29*CQ,48*CQ);A.ok(!r.live);C.h.hp=10;C.h.caldo=0;pasa(S,C,15);A.equal(C.h.caldo,2);A.ok(C.h.hp===C.h.max);
 A.ok(C.mon.filter(m=>m.room===1).every(m=>m.st==='duerme'&&m.hp===m.max))});
test('pradera: el bot limpia campamentos y vence al Viejo Colmillo',()=>{
 let gana=0,n=0;for(let s=1;s<=4;s++)for(const i of[1,2,3,4,5,6,7,8]){const[S,C]=nueva(s*10+i);C.doors.forEach(d=>d.shut=false);const r=C.R[i],M={};C.h.x=r.x+(i===8?5:0);C.h.z=r.z+(i===8?5:0);while(!C.over&&!r.done&&C.t<240){G.praderaPaso(S,C,X.piensa(C,M,.75),1/30);C.ev.length=0;A.ok(G.cuevaLibre(C,C.h.x,C.h.z,.2));A.ok(Number.isFinite(C.h.hp))}
  n++;if(r.done)gana++;else if(process.env.VER)console.log(r.n,s,C.over,C.t.toFixed(0),C.mon.filter(m=>m.room===i).map(m=>m.k+(m.hp/m.max).toFixed(2)).join());if(process.env.VER)console.log(r.n,C.t.toFixed(0),(C.h.hp/C.h.max).toFixed(2));if(C.over){G.praderaRevive(S,C);A.equal(C.over,null);A.equal(C.h.hp,C.h.max)}const o=G.praderaCobra(S,C);if(r.done)A.ok(o.xp>0);A.equal(G.praderaCobra(S,C),null)}A.ok(gana>=n*.7,`${gana} de ${n}`);G.setRnd()});
