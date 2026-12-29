'use strict';
// Etapa D: atributos de los objetos, botín de otras clases, nivel requerido, conjuntos y mejora +1 a +5
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),CL=Object.keys(G.CLASE),plain=x=>JSON.parse(JSON.stringify(x));
const pj=(cl,l)=>{const S=G.claseNueva(cl);S.lvl=l;return S};
const conjunto=(cl,k,l,r=2)=>{const x=G.SETC[k],g={};for(const s in x[1])g[s]={...G.mkItem(l,r,s,cl),k:x[1][s],a:[]};if(x[4])g.arma={...G.mkItem(l,r,'arma',cl),k:x[4],a:[]};return g};
const region=cl=>Object.keys(G.SETSD(cl)).find(k=>G.SETC[k][4]);

test('objetos: atributos según la rareza, sin repetidos y de su casilla',()=>{G.setRnd(rng(1));for(let r=0;r<5;r++)for(const s of['arma','cabeza','torso','manos','pies'])for(let n=0;n<60;n++){const t=G.mkItem(100,r,s,'mago'),k=t.a.map(a=>a[0]);
 A.equal(k.length,[0,1,3,4,4][r]);A.equal(new Set(k).size,k.length);for(const[x,v]of t.a){if(x in G.STAT)continue;A.ok(G.AFCAS[s].includes(x),x+' en '+s);A.ok(v>=G.AFIJO[x][0]&&v<=G.AFIJO[x][1])}}
 for(const k of Object.keys(G.AFIJO))A.ok(G.MTXT[k],k)});
test('objetos: las bonificaciones cuentan para el luchador',()=>{const S=pj('mago',50),a=G.hero(S);S.gear.torso={...G.mkItem(50,0,'torso','mago'),a:[['hp',100]]};const b=G.hero(S);S.gear.torso.a=[];A.ok(b.max>G.hero(S).max*1.08&&a.max>0)});
test('botín: la mayoría es de tu clase y algo de las otras',()=>{G.setRnd(rng(2));const n={};for(let i=0;i<20000;i++){const c=G.claseBotin('mago');n[c]=(n[c]||0)+1}
 A.ok(Math.abs(n.mago/20000-.6)<.02);for(const c of CL)if(c!=='mago')A.ok(Math.abs(n[c]/20000-.1)<.01,c)});
test('botín ajeno: se guarda y sobrevive al cargar, pero no se puede poner',()=>{const S=pj('mago',30),t=G.mkItem(30,2,'arma','guerrero'),p=G.mkItem(60,2,'arma','mago'),o=S.gear.arma;S.bag=[t,p];
 A.equal(G.wear(S,t),false);A.equal(G.wear(S,p),false,'nivel alto');G.wearBest(S);A.equal(S.gear.arma,o);const R=G.clean(plain(S));A.equal(R.bag.length,2);
 const x=plain(S);x.gear.arma=plain(t);A.ok(!G.clean(x).gear.arma,'lo ajeno no queda puesto');p.l=35;A.ok(G.wear(S,p))});
test('conjuntos: cada tramo suma, los de una región llegan a 5 y las piezas flojas rinden poco',()=>{for(const cl of CL){const k=region(cl),S=pj(cl,100),g=conjunto(cl,k,100),orden=['cabeza','torso','manos','pies','arma'];
 A.equal(G.setsOf(g)[0].n,5);A.equal(G.setTramos(k).length,4);let antes=0;for(let n=1;n<=5;n++){const parte=Object.fromEntries(orden.slice(0,n).map(s=>[s,g[s]])),m=G.gearMods(parte,100);A.equal(m.length,n-1,cl+' '+n);A.ok(m.length>=antes);antes=m.length}
 const suma=l=>G.gearMods(conjunto(cl,k,l),100).reduce((a,m)=>a+Object.entries(m).filter(([x])=>!G.SETFIJO.includes(x)).reduce((s,[,v])=>s+v,0),0);
 A.ok(suma(25)<suma(100)*.3);A.equal(suma(100),suma(140),'no suben por encima de tu nivel');const flags=G.gearMods(conjunto(cl,k,1),100).flatMap(m=>Object.entries(m).filter(([x])=>G.SETFIJO.includes(x)));for(const[,v]of flags)A.equal(v,1);S.gear=g;A.ok(G.hero(S).atk>0)}});
test('mejora: probabilidades, costos y qué pasa al fallar',()=>{const S=pj('guerrero',100);S.gold=1e9;S.joyas=1e9;const t=G.mkItem(100,2,'torso','guerrero');
 A.deepEqual([...G.UPEX],[1,.95,.85,.7,.5]);const prueba=(up,azar,guard,protege)=>{t.up=up;S.guard=guard;G.setRnd(()=>azar);const x=G.mejora(S,t,protege);G.setRnd();return[x.ok,t.up,S.guard]};
 A.deepEqual(prueba(0,.999,0),[true,1,0]);A.deepEqual(prueba(3,.99,0),[false,3,0]);A.deepEqual(prueba(4,.99,0),[false,3,0]);A.deepEqual(prueba(4,.99,1,true),[false,4,0],'protegida');A.deepEqual(prueba(2,.99,1,true),[false,2,1],'no se gasta antes del último');A.deepEqual(prueba(4,.1,0),[true,5,0]);
 t.up=5;A.equal(G.mejora(S,t),null);t.up=0;S.joyas=0;A.equal(G.mejora(S,t),null);S.joyas=9;S.gold=0;A.equal(G.mejora(S,t),null);A.equal(S.joyas,9);
 const base=G.ipow({...t,up:0});A.ok(Math.abs(G.ipow({...t,up:5})/base-1.22)<1e-9);A.ok(G.upCost({...t,l:10}).gold<G.upCost({...t,l:100}).gold/5);A.ok(G.upCost({...t,l:200}).joyas>G.upCost({...t,l:50}).joyas)});
test('mejora: con las cinco piezas cuenta solo el tramo mayor',()=>{const g={};for(const s of['arma','cabeza','torso','manos','pies'])g[s]={...G.mkItem(20,0,s,'mago'),up:3};
 A.equal(G.upConjunto(g).atk,.04);g.pies.up=1;A.equal(G.upConjunto(g),null);for(const s in g)g[s].up=5;A.equal(G.upConjunto(g).atk,.06);delete g.pies;A.equal(G.upConjunto(g),null)});
test('desmantelar: devuelve parte de las joyas y respeta lo protegido',()=>{const S=pj('mago',20),t={...G.mkItem(20,3,'pies','mago'),up:3},c=G.mkItem(20,0,'pies','mago');S.bag=[t,c];
 A.equal(G.desmantela(S,c),0);t.f=1;A.equal(G.desmantela(S,t),0);t.f=0;A.equal(G.desmantela(S,t),2+Math.floor(.7*4));A.equal(S.joyas,4);A.equal(S.bag.length,1)});
test('cooperativo: cada participante gana sus joyas y su botín; quien no participa, nada',()=>{G.setRnd(rng(5));const S=pj('mago',20),C=G.cuevaNueva(S,3);for(const cl of['guerrero','arquero'])G.jugEntra(C,pj(cl,20));
 const m=G.cuevaMon(C,Object.keys(G.BICHO).find(k=>G.BICHO[k].boss),C.h.x,C.h.z,0,false);C.t=100;C.J[1].act=99;C.J[2].act=10;G.cuevaMuere(C,m);
 A.deepEqual(plain(C.J.map(j=>j.loot.joyas)),[3,3,0]);A.ok(C.J[0].loot!==C.J[1].loot&&C.J[0].loot.items!==C.J[1].loot.items)});
