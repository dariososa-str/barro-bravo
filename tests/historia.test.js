'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),{BICHO,ATAQ,JEFES,LUGAR,ELITE}=G,X=require('./explorador')(G,rng(7));
const campo=(cl='guerrero',s=1,f)=>{G.setRnd(rng(s));const S=G.claseNueva(cl);if(f)f(S);return[S,G.praderaNueva(S)]};
const vacia=C=>{C.mon=[];C.R.forEach(r=>{r.m=null;r.pob=true;r.done=true})};
const nivel=(S,lv,cl)=>{while(S.lvl<lv)G.gainXp(S,G.need(S.lvl));while(S.pend){const c=G.choices(S);G.take(S,c[S.pend%c.length])}G.hechDe(cl).forEach((q,i)=>{if(lv>=G.HNIV[i])S.hz[q]=Math.min(5,1+Math.floor(lv/8))});for(const q of['arma','cabeza','torso','manos','pies'])S.gear[q]=G.mkItem(Math.max(1,lv-1),Math.min(3,1+Math.floor(lv/8)),q,cl)};

test('historia: siete jefes cada vez más fuertes, con guarida, fases y un subjefe por bioma',()=>{
 A.equal(G.JEFN,7);JEFES.slice(0,7).forEach((j,i)=>{const B=BICHO[j.k],L=LUGAR.find(l=>l.id===j.l);A.ok(B.boss&&L&&L.m[0]===j.k&&L.cerco,j.k);A.ok(j.ll&&j.es&&j.a&&j.z);if(i){A.ok(j.lv>JEFES[i-1].lv);A.equal(L.lo,j.lv);A.ok(B.fases.length>=2);A.ok(new Set(B.fases.flat()).size>=4)}});
 A.equal(BICHO.rey.fases.length,3);for(let b=0;b<6;b++)A.ok(LUGAR.some(l=>l.sub&&l.b[0]===b&&BICHO[l.sub].sub));
 for(const k in BICHO)for(const q of(BICHO[k].fases||[]).flat())A.ok(ATAQ[q],k+' '+q)});
test('historia: cada mundo tiene todas las guaridas y subjefes en su bioma',()=>{for(let s=1;s<=25;s++){const L=G.praMundo(s*97).L;for(const o of LUGAR)if(o.cap||o.sub){const r=L.find(r=>r.id===o.id);A.ok(r&&o.b.includes(r.b),`${s} ${o.id}`)}}});
test('historia: la cadena de llaves es estricta y cada jefe abre solo la guarida siguiente',()=>{
 const[S,C]=campo(),ab=()=>C.doors.filter(d=>d.cap&&d.cap<G.JEFN).sort((a,b)=>a.cap-b.cap).map(d=>d.shut?0:1).join('');vacia(C);const h=C.h;A.equal(ab(),'000000');
 G.hisVence(S,C,3,h.x,h.z);A.equal(ab(),'000000');A.equal(S.his.k,0);
 for(let i=0;i<7;i++){A.equal(G.hisAbierta(S,i),i>0);const m=G.cuevaMon(C,JEFES[i].k,h.x+2,h.z,1,false);m.st='va';m.hp=1;m.burn=3;m.burnN=9;m.burnT=0;for(let q=0;q<90&&S.his.k===i;q++){h.hp=h.max;C.over=null;G.praderaPaso(S,C,{},1/60);C.ev.length=0}A.equal(S.his.k,i+1,JEFES[i].k);A.equal(ab(),'1'.repeat(Math.min(6,i+1)).padEnd(6,'0'));A.ok(S.his.e[i]>=1)}
 const D=G.clean(JSON.parse(JSON.stringify(S)));for(const q of['k','d','v','e'])A.equal(JSON.stringify(D.his[q]),JSON.stringify(S.his[q]));A.ok(G.hisGuia(S));
 A.ok(G.hisVuelta(S));A.equal(S.his.k,0);A.equal(S.his.d,1);A.ok(!G.hisVuelta(S));S.pra.t={0:1,1:1,2:1};const E=G.praderaNueva(S);A.equal(E.R.find(r=>r.id==='rosal').lo,JEFES[1].lv+G.HISN);G.setRnd()});
test('historia: la esencia llega siempre, a más tardar al quinto intento; datos rotos se limpian',()=>{
 for(let s=1;s<30;s++){const[S,C]=campo('guerrero',s);vacia(C);let sin=0;for(let i=0;i<30;i++){G.hisVence(S,C,1,C.h.x,C.h.z);sin=S.his.f[1]?sin+1:0;A.ok(sin<=4)}A.ok(S.his.e[1]>6)}
 const S=G.claseNueva('mago'),v=JSON.parse(JSON.stringify(S));v.his={k:99,d:-3,v:{0:'x',99:4},e:[],f:null};const w=G.clean(v).his;A.equal(w.k,7);A.equal(w.d,0);A.equal(Object.keys(w.v).length,0);delete v.his;v.pra.n={mamut:2};A.equal(G.clean(v).his.k,1);G.setRnd()});
test('jefes: todos los ataques terminan, nunca salen del piso y las tres fases aparecen',()=>{
 for(const k in BICHO)if(BICHO[k].fases){const[S,C]=campo('guerrero',3);vacia(C);const r=C.R.find(r=>r.k==='jefe'),h=C.h;h.x=r.x+3;h.z=r.z+3;const m=G.cuevaMon(C,k,r.x,r.z,r.i,false);m.max=m.hp=1e7;let d=0;const F=new Set();for(let i=0;i<30*50;i++){if(i===500)m.hp=m.max*.6;if(i===1000)m.hp=m.max*.2;h.hp=h.max;h.sh=0;C.over=null;if(h.st==='caido')h.st='libre';G.cuevaPaso(C,{},1/30);C.ev.length=0;d+=h.max-h.hp;F.add(m.fase||0);A.ok(Number.isFinite(m.x+m.z+h.hp),k);A.ok(m.st==='bajo'||G.cuevaLibre(C,m.x,m.z,.2),k)}A.ok(d>0,k);A.equal(F.size,BICHO[k].fases.length,k);A.ok(C.mon.length<20,k+' '+C.mon.length)}G.setRnd()});
test('jefes: con equipo de su nivel se pueden vencer',()=>{
 let g=0;const mal=[];for(const[k,cl]of[['zarza','guerrero'],['hidra','asesina'],['ventisca','nigromante'],['bronce','guerrero'],['ceniza','nigromante'],['rey','nigromante']]){let ok=0;for(let s=1;s<=2&&!ok;s++){const[S,C]=campo(cl,s*31+7,S=>{S.his.k=7}),R=C.R.find(r=>r.m&&r.m[0]===k);nivel(S,R.lo,cl);G.praderaHeroe(S,C);C.h.hp=C.h.max;C.h.x=R.x+3;C.h.z=R.z+4;const M={};while(!C.over&&!R.done&&C.t<200){G.praderaPaso(S,C,X.piensa(C,M,.65),1/30);C.ev.length=0}if(R.done)ok=1}g+=ok;if(!ok)mal.push(k)}A.ok(g>=5,'perdió: '+mal);G.setRnd()});
test('élites: cada poder funciona y aparecen en el mundo',()=>{
 for(const k in ELITE){const[S,C]=campo('guerrero',4);vacia(C);const h=C.h,r=C.R.find(r=>r.k==='jefe');h.x=r.x;h.z=r.z;const m=G.criaElite(C,G.cuevaMon(C,'jabali',h.x+3,h.z,r.i,false),1);m.eli=[k];const base=m.max;m.hp=m.max*.3;for(let i=0;i<400;i++){h.hp=h.max;C.over=null;G.cuevaPaso(C,{},1/30);C.ev.length=0;A.ok(Number.isFinite(m.hp+m.x),k)}if(k==='eterno')A.ok(m.hp>base*.35);if(k==='furioso')A.ok(m.fur);if(k==='invocador')A.ok(C.mon.length>1);A.ok(C.mon.length<=4);if(k==='volatil'){C.zon.length=0;m.st='va';m.hp=1;G.cuevaPega(C,m,9);A.ok(C.zon.length)}}
 let n=0,t=0;for(let s=1;s<=3;s++){const[S,C]=campo('guerrero',s);for(const r of C.R.filter(r=>r.m&&!r.id).slice(0,30)){C.h.x=r.x;C.h.z=r.z;C.h.hp=C.h.max;C.over=null;G.praderaPaso(S,C,{},1/60);t++;if(C.mon.some(m=>m.room===r.i&&m.eli))n++}}A.ok(n/t>.1&&n/t<.5,`${n}/${t}`);G.setRnd()});
