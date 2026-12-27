'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),X=require('./explorador')(G,rng(99));
const nueva=(seed,d=1,f)=>{G.setRnd(rng(seed));const S=G.newState();S.cue=50;if(f)f(S);return[S,G.cuevaNueva(S,d)]};
const quieto=(C,t,I={})=>{for(let i=0;i<t*60;i++)G.cuevaPaso(C,I,1/60)};

test('cueva: 200 mazmorras conectadas, de 25 a 30 zonas, y nadie nace en la roca',()=>{
 for(let s=1;s<=200;s++){const[,C]=nueva(s,1+s%4),n=k=>C.R.filter(r=>r.k===k).length,m=`mapa ${s}`;
  A.ok(C.R.length>=25&&C.R.length<=30,`${m}: ${C.R.length} zonas`);A.deepEqual(['inicio','jefe','sub'].map(n),[1,1,2]);A.ok(n('secreto')>=1&&n('fuente')>=1&&n('santuario')>=1&&n('tesoro')>=1,m);
  const D=X.ruta(C,C.h.x,C.h.z,true),cel=o=>Math.floor(o.z/G.CQ)*G.CN+Math.floor(o.x/G.CQ);
  for(const r of C.R)A.ok(D[cel(r)]>=0,`${m}: zona ${r.k} aislada`);for(const o of[...C.mon,...C.props,...C.traps])A.ok(D[cel(o)]>=0,`${m}: ${o.k} en la roca`);
  for(const o of C.mon)A.equal(C.zn[cel(o)],o.room,`${m}: ${o.k} fuera de su zona`);
  // los guardianes se alcanzan sin llave; el jefe y los secretos, no
  const E=X.ruta(C,C.h.x,C.h.z);for(const r of C.R)A.equal(E[cel(r)]>=0,!['jefe','secreto'].includes(r.k),`${m}: ${r.k}`)}G.setRnd()});
test('mazmorra: el contorno es irregular y cada tema trae lo suyo',()=>{
 A.equal(G.TEMA.length,4);A.equal(new Set(G.TEMA.map(t=>t.jefe)).size,4);
 G.TEMA.forEach((t,i)=>{const[S,C]=nueva(70+i,i+1);A.equal(C.tema,t);for(const k of[t.jefe,...t.sub,...t.nido,...t.m.map(x=>x[0])])A.ok(G.BICHO[k]&&G.BICHO[k].t,k);A.ok(C.mon.some(m=>m.k===t.jefe));
  for(const r of C.R)A.ok(r.cel.length<r.w*r.h*.93,'zona casi rectangular');
  // recursos: solo los de las tierras de ese tema
  const m=C.mon.find(m=>m.k===t.sub[0]);G.criaBotin(C,m);const l=C.drops.filter(d=>d.k==='recurso');A.ok(l.length>0);A.ok(l.every(d=>t.rec.includes(+d.n[1])))});G.setRnd()});
test('mazmorra: los dos guardianes juntan la llave y la fuente cura una vez',()=>{
 const[,C]=nueva(12),h=C.h,ev=[];const G2=C.R.filter(r=>r.k==='sub');h.f.crit=0;
 G2.forEach((r,i)=>{h.x=r.x+1;h.z=r.z+1;h.inv=9;G.cuevaPaso(C,{},1/60);A.ok(r.live);for(let j=0;j<60&&!r.done;j++){h.inv=9;for(const m of C.mon)if(m.room===r.i&&m.hp>0)G.cuevaPega(C,m,1e6,{fijo:1});G.cuevaPaso(C,{},1/60)}A.ok(r.done);A.equal(C.med,i+1);A.equal(C.drops.some(d=>d.k==='llave')||!!C.key,i===1);C.pick=null});
 const p=C.props.find(p=>p.k==='fuente');h.hp=1;h.caldo=0;h.x=p.x+1.2;h.z=p.z;G.cuevaPaso(C,{},1/60);A.ok(p.used);A.ok(h.hp>h.max*.5);A.equal(h.caldo,2);G.setRnd()});
test('cueva: el bot termina viajes completos sin trabarse ni atravesar paredes',()=>{
 let fin=0;for(let s=1;s<=10;s++){const[S,C]=nueva(s),r=X.juega(C,.7);A.ok(r.over,`viaje ${s} sin final`);A.equal(r.bad,0);if(r.over==='fin')fin++;const o=G.cuevaCierra(S,C,r.over);A.ok(o.gold>=0&&Number.isFinite(o.xp));A.equal(G.cuevaCierra(S,C,r.over),null)}
 A.ok(fin>=6,`solo ${fin} de 10`);G.setRnd()});
test('cueva: rodar evita el daño y quedarse quieto no',()=>{
 const[,C]=nueva(4),h=C.h;h.f.dodge=0;A.ok(G.cuevaDuele(C,50,h.x+1,h.z));A.ok(h.hp<h.max);h.inv=0;const v=h.hp;G.cuevaPaso(C,{rueda:true,x:1,z:0},1/60);A.equal(G.cuevaDuele(C,50,h.x+1,h.z),false);A.equal(h.hp,v);A.ok(h.air<3)});
test('cueva: el escarabajo frena de frente, pero no de espaldas',()=>{
 const[,C]=nueva(4),h=C.h;h.f.crit=0;const m=G.cuevaMon(C,'escarabajo',h.x+1.5,h.z,C.R[0].i,false);m.st='va';m.hp=m.max=1e6;const a=Math.atan2(h.x-m.x,h.z-m.z);
 m.dir=a;const f=G.cuevaPega(C,m,1);m.dir=a+Math.PI;const b=G.cuevaPega(C,m,1);A.ok(b>f*2.5,`${f} contra ${b}`)});
test('cueva: la puerta del jefe solo abre con la llave',()=>{
 const[,C]=nueva(8),d=C.doors.find(d=>d.k==='llave');C.h.x=d.x+(d.hor?-2:0);C.h.z=d.z+(d.hor?0:-2);G.cuevaPaso(C,{},1/60);A.ok(d.shut);C.key=true;G.cuevaPaso(C,{},1/60);A.ok(!d.shut)});
test('cueva: cada habilidad activa funciona sin romper números',()=>{
 for(const k of Object.keys(G.SK).filter(k=>G.SK[k].cd)){const[,C]=nueva(5,1,S=>{S.sk={[k]:3};S.eq=[k];S.pet='gallo';S.pets.gallo={l:3,r:0,sp:null,c:0}});C.h.hp=Math.round(C.h.max/2);const m=G.cuevaMon(C,'golem',C.h.x+2.5,C.h.z,0,false);m.st='va';const v=C.h.hp,w=m.hp;
  A.ok(G.cuevaHabil(C,k),k);A.equal(G.cuevaHabil(C,k),false);A.ok(m.hp<w||C.h.hp>v||C.h.sh>0||C.h.buff>0||C.h.red>0,`${k} no hace nada`);A.ok(Number.isFinite(C.h.hp+m.hp))}G.setRnd()});
test('cueva: premios, profundidad y guardado',()=>{
 const S=G.newState();A.equal(G.cueMax(S),1);const C=G.cuevaNueva(S,9);A.equal(C.d,1);C.loot.gold=100;C.loot.items=[1,2,3].map(()=>G.mkItem(1,1));const g=S.gold;
 const o=G.cuevaCierra(S,C,'caida');A.equal(o.items.length,2);A.equal(S.gold,g+60);A.equal(S.cue,0);
 const D=G.cuevaNueva(S,1);G.cuevaCierra(S,D,'fin');A.equal(S.cue,1);A.equal(G.cueMax(S),2);
 A.equal(G.clean(JSON.parse(JSON.stringify(S))).cue,1);const old=JSON.parse(JSON.stringify(S));delete old.cue;A.equal(G.clean(old).cue,0)});
