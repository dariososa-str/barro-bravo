'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),{BICHO,TE,PN}=G,CL=Object.keys(G.CLASE);
const heroe=(cl,l=40)=>{G.setRnd(rng(5));const S=G.claseNueva(cl);while(S.lvl<l)G.gainXp(S,G.need(S.lvl));S.pend=0;return S};
const arma=cl=>Object.keys(G.ARMAC[cl]).find(k=>G.UNI[k]==='isla'),conj=cl=>Object.keys(G.SETSD(cl)).find(k=>G.UNI[k]==='isla');
// Un claro sin nadie, con el luchador en el medio
const claro=(S,tm)=>{const C=G.cuevaNueva(S,1,tm);C.mon=[];C.traps=[];C.R.forEach(r=>{r.done=true;r.live=false});C.h.hp=C.h.max=1e9;return C};
const pone=(C,k,dx=1.6,dz=0)=>{const m=G.cuevaMon(C,k,C.h.x+dx,C.h.z+dz,0,false);m.st='va';m.max=m.hp=1e9;return m};
const corre=(C,s,I={},f)=>{for(let i=0;i<s*60&&!C.over;i++){G.cuevaPaso(C,I,1/60);if(f)f();if(!f)C.ev=[]}};

test('isla: tiene sus criaturas y sus tres lugares en todos los mundos',()=>{
 A.ok(G.criaDe(9).length>=8);for(const[k]of G.criaDe(9))A.deepEqual([...BICHO[k].b],[9],k);
 for(let s=1;s<=24;s++){const W=G.praMundo(s*911),R=W.L||W.R;for(const id of['isla','gerencia','subcapataz','boveda']){const r=R.find(r=>r.id===id);A.ok(r&&r.b===9,s+' '+id);if(id==='gerencia')A.equal(r.lo,195)}}});
test('isla: cada ataque nuevo termina y Juanchala pierde la cabeza a media vida',()=>{const S=heroe('guerrero'),C=claro(S,G.BOVEDA),j=pone(C,'juanchala',4);const vis=new Set();
 let raya=0,rabia=0,desp=0,pega=0;const mira=()=>{for(const z of C.zon)if(z.rayo)raya++;for(const s of C.shots)vis.add(s.ob);for(const z of C.zon)vis.add(z.ob);for(const e of C.ev){if(e.t==='rabia')rabia++;if(e.t==='dice'&&/DESPEDIDO|CALLE/.test(e.s))desp++;if(e.t==='duele')pega++}C.ev=[];C.h.hp=C.h.max};
 corre(C,30,{},mira);A.ok(vis.has('fajo'));A.equal(raya,0);A.equal(desp,0);j.hp=j.max*.49;corre(C,40,{},mira);A.equal(rabia,1);A.ok(raya>0&&desp>0&&pega>0);A.ok(Number.isFinite(j.x+j.z));A.ok(C.zon.length<80&&C.shots.length<80)});
test('isla: el despido echa a los cuidadores que llamó',()=>{const S=heroe('mago'),C=claro(S,G.BOVEDA),j=pone(C,'juanchala',5);const c=[1,2].map(i=>{const m=pone(C,'cuidador',3,i);m.cria=1;m.hp=m.max=50;return m});G.ATAQ.despido.f(C,j,{h:C.h,a:0,d:5,prepara:()=>{}});for(const m of c)A.ok(m.hp<=0);A.ok(j.hp>0);corre(C,3);A.ok(j.hp>0)});
test('isla: los huevos sueltan su sorpresa',()=>{const S=heroe('arquero'),C=claro(S,G.BOVEDA);let po=0,mo=0;for(let i=0;i<60;i++){const m=pone(C,'huevito');m.hp=0;const d=C.drops.length;G.cuevaMuere(C,m);if(C.drops.length>d+2)mo++}po=C.mon.filter(m=>m.k==='pollito').length;A.ok(po>10&&mo>3);const m=pone(C,'huevodorado');G.cuevaMuere(C,Object.assign(m,{hp:0}));A.ok(C.drops.some(d=>d.n==='r9'))});
test('isla: armas y conjunto únicos solo salen ahí',()=>{for(const cl of CL){A.ok(arma(cl)&&conj(cl),cl);const S=heroe(cl),C=claro(S,G.BOVEDA);for(let i=0;i<80;i++)A.ok(!G.UNI[G.mkItem(40,3,undefined,cl).k]);
 const a=G.islaObjeto(C,'arma',3),t=G.islaPieza(C);A.equal(a.k,arma(cl));A.equal(G.KCL[t.k],cl);A.ok(G.UNI[t.k]&&t.s!=='arma'&&t.r>=2);C.drops=[];G.islaBotin(C,{k:'juanchala',x:C.h.x,z:C.h.z},true);A.ok(C.drops.some(d=>d.n&&d.n.k===arma(cl))&&C.drops.length>=2);
 // se guardan y se cargan
 S.bag=[a,t];const T=G.clean(JSON.parse(JSON.stringify(S)));A.deepEqual([...T.bag].map(t=>t.k),[a.k,t.k])}});
test('isla: cada arma única hace lo suyo en el tercer golpe',()=>{for(const cl of CL){const S=heroe(cl);S.gear.arma={...G.mkItem(40,3,'arma',cl),k:arma(cl),e:null};const C=claro(S,G.BOVEDA),h=C.h,m=pone(C,'gallinagorda',2),v={ev:new Set(),mios:new Set(),ar:new Set(),si:0,ma:0};h.dir=Math.PI/2;
 if(cl==='guerrero')G.cuevaTiro(C,{...m,x:h.x+2.2,z:h.z,r:0},-Math.PI/2,.1);
 corre(C,4,{golpe:true,aim:Math.PI/2},()=>{for(const e of C.ev)v.ev.add(e.t);C.ev=[];for(const s of C.mios)v.mios.add(s.k);for(const a of C.areas)v.ar.add(a.k);v.si=Math.max(v.si,C.siervos.length);if(m.st==='mareo')v.ma++;m.x=h.x+2;m.z=h.z});
 if(cl==='guerrero'){A.ok(v.ev.has('gong')&&v.ma>0);A.ok(v.mios.has('devuelto'))}if(cl==='mago')A.ok(v.mios.has('huevofrito')&&v.ar.has('fritura'));if(cl==='arquero')A.ok(v.mios.has('plumon'));if(cl==='nigromante')A.ok(v.si>0&&v.si<=3);if(cl==='asesina')A.ok(v.ar.has('picoteo'));A.ok(m.hp<m.max,cl)}});
test('isla: el conjunto completo deja un huevo que estalla al rodar',()=>{for(const cl of CL){const S=heroe(cl),k=conj(cl);for(const s of['cabeza','torso','manos'])S.gear[s]={...G.mkItem(40,2,s,cl),k};A.ok(!G.hero(S).M.huevo);S.gear.pies={...G.mkItem(40,2,'pies',cl),k};const h=G.hero(S);A.equal(h.M.huevo,1);A.match(G.modTxt(h.M?{huevo:1}:{}),/huevo que explota/);
 const C=claro(S,G.BOVEDA),m=pone(C,'huevito',.9);let hu=0,es=0;corre(C,.05,{rueda:true},()=>{});hu=C.areas.filter(a=>a.k==='huevobomba').length;A.equal(hu,1,cl);corre(C,1.2,{},()=>{for(const e of C.ev)if(e.t==='estalla'&&e.k==='huevobomba')es++;C.ev=[]});A.equal(es,1);A.ok(m.hp<m.max)}});
test('isla: Juanchala está fuera de la cadena y su llave abre la Bóveda',()=>{const S=heroe('asesina');S.pra.s=77;const C=G.praderaNueva(S),h=C.h,b=C.props.find(p=>p.bov);A.ok(b);C.cerca=b;A.deepEqual({...G.praderaUsa(S,C)},{boveda:'corral'});A.ok(G.hisAbierta(S,7));A.equal(C.doors.find(d=>d.cap===7).shut,false);
 const o=G.hisVence(S,C,7,h.x,h.z);A.ok(o.una&&o.llave&&o.esencia);A.equal(S.his.k,0);A.equal(S.his.v[7],1);A.ok(!G.hisVence(S,C,7,h.x,h.z).llave);S.his.k=7;A.ok(!G.hisGuia(S).includes('undefined'));A.equal(G.hisVence(S,C,7,h.x,h.z).llave,false);A.equal(S.his.k,7);A.ok(G.hisVuelta(S));
 const B=G.cuevaNueva(S,1,G.BOVEDA);A.equal(B.tema.id,'corral');A.ok(B.f>=38);A.ok(B.mon.some(m=>m.k==='gallinaoro'));A.equal(B.mon.filter(m=>BICHO[m.k].sub).length,B.subs);const cue=S.cue;G.cuevaCierra(S,B,'fin');A.equal(S.cue,cue);const V=G.praderaNueva(S,'boveda');A.ok(V.R[V.room].id==='boveda'&&Math.hypot(V.h.x-b.x,V.h.z-b.z)<14);A.equal(V.mundo.B,C.mundo.B);for(let d=1;d<9;d++)A.ok(!G.mazTema(d).fijo)});
