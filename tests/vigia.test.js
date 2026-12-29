'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),{BICHO,TE,PN}=G,CL=Object.keys(G.CLASE);
const heroe=(cl,l=40)=>{G.setRnd(rng(5));const S=G.claseNueva(cl);while(S.lvl<l)G.gainXp(S,G.need(S.lvl));S.pend=0;return S};
const arma=cl=>Object.keys(G.ARMAC[cl]).find(k=>G.UNI[k]==='vigia'),conj=cl=>Object.keys(G.SETSD(cl)).find(k=>G.UNI[k]==='vigia');
// El Vigía Ancestral: armas, conjunto y paso de las piezas de gallina de partidas viejas
const claro=(S,tm)=>{const C=G.cuevaNueva(S,1,tm);C.mon=[];C.traps=[];C.R.forEach(r=>{r.done=true;r.live=false});C.h.hp=C.h.max=1e9;return C};
const pone=(C,k,dx=1.6,dz=0)=>{const m=G.cuevaMon(C,k,C.h.x+dx,C.h.z+dz,0,false);m.st='va';m.max=m.hp=1e9;return m};
const corre=(C,s,I={},f)=>{for(let i=0;i<s*60&&!C.over;i++){G.cuevaPaso(C,I,1/60);if(f)f();if(!f)C.ev=[]}};
test('vigía: sus armas y su conjunto solo salen en su región',()=>{for(const cl of CL){A.ok(arma(cl)&&conj(cl),cl);const S=heroe(cl),C=claro(S,G.BOVEDA);for(let i=0;i<80;i++)A.ok(!G.UNI[G.mkItem(40,3,undefined,cl).k]);
 const a=G.islaObjeto(C,'arma',3,'vigia'),t=G.islaPieza(C,'vigia');A.equal(G.UNI[a.k],'vigia');A.equal(a.b,G.VIGR);A.ok(G.UNI[t.k]==='vigia'&&t.s!=='arma'&&t.r>=2);C.drops=[];G.islaBotin(C,{k:'juanchala',x:C.h.x,z:C.h.z},true);A.ok(C.drops.some(d=>d.n&&d.n.k===arma(cl))&&C.drops.length>=2);
 // se guardan y se cargan
 S.bag=[a,t];const T=G.clean(JSON.parse(JSON.stringify(S)));A.deepEqual([...T.bag].map(t=>t.k),[a.k,t.k])}});
test('vigía: cada arma hace lo suyo en el tercer golpe',()=>{for(const cl of CL){const S=heroe(cl);S.gear.arma={...G.mkItem(40,3,'arma',cl),k:arma(cl),e:null};const C=claro(S,G.BOVEDA),h=C.h,m=pone(C,'gallinagorda',2),v={ev:new Set(),mios:new Set(),ar:new Set(),si:0,ma:0};h.dir=Math.PI/2;
 if(cl==='guerrero')G.cuevaTiro(C,{...m,x:h.x+2.2,z:h.z,r:0},-Math.PI/2,.1);
 corre(C,4,{golpe:true,aim:Math.PI/2},()=>{for(const e of C.ev)v.ev.add(e.t);C.ev=[];for(const s of C.mios)v.mios.add(s.k);for(const a of C.areas)v.ar.add(a.k);v.si=Math.max(v.si,C.siervos.length);if(m.st==='mareo')v.ma++;m.x=h.x+2;m.z=h.z});
 if(cl==='guerrero'){A.ok(v.ev.has('campana')&&v.ma>0);A.ok(v.mios.has('devuelto'))}if(cl==='mago')A.ok(v.mios.has('brasa')&&v.ar.has('hoguera'));if(cl==='arquero')A.ok(v.mios.has('saeta'));if(cl==='nigromante')A.ok(v.si>0&&v.si<=3);if(cl==='asesina')A.ok(v.ar.has('cortes'));A.ok(m.hp<m.max,cl)}});
test('vigía: el conjunto completo deja una luz de guardia que quema y protege',()=>{for(const cl of CL){const S=heroe(cl),k=conj(cl);for(const s of['cabeza','torso','manos'])S.gear[s]={...G.mkItem(40,2,s,cl),k};A.ok(!G.hero(S).M.vigia);S.gear.pies={...G.mkItem(40,2,'pies',cl),k};const h=G.hero(S);A.equal(h.M.vigia,1);A.match(G.modTxt(h.M?{vigia:1}:{}),/luz de guardia/);
 const C=claro(S,G.BOVEDA),m=pone(C,'gallinagorda',1.2),luces=()=>C.areas.filter(a=>a.k==='guardia').length;corre(C,.05,{rueda:true},()=>{});A.equal(luces(),1,cl);A.equal(G.vigiaGuarda(C),1-G.VIGL.red);corre(C,1.2,{},()=>{});A.ok(m.hp<m.max,'quema');G.vigiaLuz(C);A.equal(luces(),1,'una sola a la vez');
 const x=C.h.x;C.h.x+=9;A.equal(G.vigiaGuarda(C),1,'afuera no protege');C.h.x=x;corre(C,G.VIGL.dur+.5,{},()=>{});A.equal(luces(),0)}});
test('vigía: las piezas de gallina de partidas viejas pasan a ser del Vigía y conservan todo lo demás',()=>{const{arma:AR,pieza:PI}=G.VIGMIGRA;for(const k in AR)A.ok(!G.KINDS.arma[k]&&G.UNI[AR[k]]==='vigia'&&AR[k].split('_')[0]===k.split('_')[0]);for(const k in PI)for(const s of['cabeza','torso','manos','pies'])A.ok(!G.KINDS[s][k]&&G.UNI[PI[k]]==='vigia'&&G.KINDS[s][PI[k]]);A.equal(Object.keys(AR).length+Object.keys(PI).length,10);
 for(const cl of CL){const S=heroe(cl),it=(s,k,o)=>({...G.mkItem(190,3,s,cl),k,...o}),va=Object.keys(AR).find(k=>k.startsWith(cl)),vp=Object.keys(PI).find(k=>G.KCL[PI[k]]===cl);S.lvl=200;const o=JSON.parse(JSON.stringify(S));o.v=6;delete o.esp;
  o.gear={arma:it('arma',va,{up:4,rt:2,e:'fuego'}),torso:it('torso',vp,{up:2,du:80,b:9}),pies:it('pies',vp)};o.bag=[it('cabeza',vp,{f:1,r:4,p:'h_'+G.hechDe(cl)[1]}),it('manos',vp)];o.shop=[it('manos',vp,{v:1,o:1})];const antes=JSON.parse(JSON.stringify(o)),R=JSON.parse(JSON.stringify(G.clean(o)));
  A.deepEqual(JSON.parse(JSON.stringify(o)),antes,'no toca la original');const par=[...['arma','torso','pies'].map(s=>[antes.gear[s],R.gear[s]]),...antes.bag.map((t,i)=>[t,R.bag[i]]),[antes.shop[0],R.shop[0]]];
  for(const[a,b]of par){A.ok(b,cl+' '+a.s);for(const k in a)if(k!=='k')A.deepEqual(b[k],a[k],k);A.equal(b.k,a.s==='arma'?AR[va]:PI[vp])}A.equal(G.setsOf(R.gear)[0].n,3,'el arma cuenta como quinta pieza');A.deepEqual(JSON.parse(JSON.stringify(G.clean(R))),R,'volver a cargar no cambia nada')}});
