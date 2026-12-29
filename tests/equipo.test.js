'use strict';
// Etapa D: atributos de los objetos, botín de otras clases, nivel requerido, conjuntos y mejora +1 a +5
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),CL=Object.keys(G.CLASE),plain=x=>JSON.parse(JSON.stringify(x));
const pj=(cl,l)=>{const S=G.claseNueva(cl);S.lvl=l;return S};
const conjunto=(cl,k,l,r=2)=>{const x=G.SETC[k],g={};for(const s in x[1])g[s]={...G.mkItem(l,r,s,cl),k:x[1][s],a:[]};if(x[4])g.arma={...G.mkItem(l,r,'arma',cl),k:x[4],a:[]};return g};
const region=cl=>Object.keys(G.SETSD(cl)).find(k=>G.SETC[k][4]);

test('comparar: una pieza nueva sin mejorar se compara también a igual mejora',()=>{const S=pj('mago',60);S.gear.torso.up=3;const t=G.mkItem(60,2,'torso','mago');t.up=0;A.equal(G.igualada(S,t).up,3);A.equal(t.up,0,'no toca la pieza');A.equal(G.igualada(S,{...t,up:3}),null);A.ok(G.rateGear(S,{...S.gear,torso:G.igualada(S,t)})>G.rateGear(S,{...S.gear,torso:t}))});
test('objetos: atributos según la rareza, sin repetidos y de su casilla',()=>{G.setRnd(rng(1));for(let r=0;r<5;r++)for(const s of['arma','cabeza','torso','manos','pies'])for(let n=0;n<60;n++){const t=G.mkItem(100,r,s,'mago'),k=t.a.map(a=>a[0]);
 A.equal(k.length,[0,1,3,4,4][r]);A.equal(new Set(k).size,k.length);for(const[x,v]of t.a){if(x in G.STAT)continue;A.ok(G.afijosDe(s,'mago').includes(x),x+' en '+s);A.ok(v>=G.AFIJO[x][0]&&v<=G.AFIJO[x][1])}}
 for(const k of Object.keys(G.AFIJO))A.ok(G.MTXT[k],k)});
test('objetos: las bonificaciones cuentan para el luchador',()=>{const S=pj('mago',50),a=G.hero(S);S.gear.torso={...G.mkItem(50,0,'torso','mago'),a:[['hp',100]]};const b=G.hero(S);S.gear.torso.a=[];A.ok(b.max>G.hero(S).max*1.08&&a.max>0)});
test('botín: la mayoría es de tu clase y algo de las otras',()=>{G.setRnd(rng(2));const n={};for(let i=0;i<20000;i++){const c=G.claseBotin('mago');n[c]=(n[c]||0)+1}
 A.ok(Math.abs(n.mago/20000-.7)<.02);for(const c of CL)if(c!=='mago')A.ok(Math.abs(n[c]/20000-.075)<.01,c)});
test('botín ajeno: se guarda y sobrevive al cargar, pero no se puede poner',()=>{const S=pj('mago',30),t=G.mkItem(30,2,'arma','guerrero'),p=G.mkItem(60,2,'arma','mago'),o=S.gear.arma;S.bag=[t,p];
 A.equal(G.wear(S,t),false);A.equal(G.wear(S,p),false,'nivel alto');G.wearBest(S);A.equal(S.gear.arma,o);const R=G.clean(plain(S));A.equal(R.bag.length,2);
 const x=plain(S);x.gear.arma=plain(t);A.ok(!G.clean(x).gear.arma,'lo ajeno no queda puesto');p.l=35;A.ok(G.wear(S,p))});
test('conjuntos: cada tramo suma, los de una región llegan a 5 y las piezas flojas rinden poco',()=>{for(const cl of CL){const k=region(cl),S=pj(cl,100),g=conjunto(cl,k,100),orden=['cabeza','torso','manos','pies','arma'];
 A.equal(G.setsOf(g)[0].n,5);A.equal(G.setTramos(k).length,4);let antes=0;for(let n=1;n<=5;n++){const parte=Object.fromEntries(orden.slice(0,n).map(s=>[s,g[s]])),m=G.gearMods(parte,100);A.equal(m.length,n-1,cl+' '+n);A.ok(m.length>=antes);antes=m.length}
 const suma=l=>G.gearMods(conjunto(cl,k,l),100).reduce((a,m)=>a+Object.entries(m).filter(([x])=>!G.SETFIJO.includes(x)).reduce((s,[,v])=>s+v,0),0);
 A.ok(suma(25)<suma(100)*.3);A.equal(suma(100),suma(140),'no suben por encima de tu nivel');const flags=G.gearMods(conjunto(cl,k,1),100).flatMap(m=>Object.entries(m).filter(([x])=>G.SETFIJO.includes(x)));for(const[,v]of flags)A.equal(v,1);S.gear=g;A.ok(G.hero(S).atk>0)}});
test('mejora: probabilidades, costos y qué pasa al fallar',()=>{const S=pj('guerrero',100);S.gold=1e9;S.joyas=1e9;const t=G.mkItem(100,2,'torso','guerrero');
 A.deepEqual([...G.UPEX],[1,.9,.8,.65,.5]);const prueba=(up,azar,guard,protege)=>{t.up=up;S.guard=[0,guard,0,0];G.setRnd(()=>azar);const x=G.mejora(S,t,protege);G.setRnd();return[x.ok,t.up,S.guard[1]]};
 A.deepEqual(prueba(0,.999,0),[true,1,0]);A.deepEqual(prueba(3,.99,0),[false,3,0]);A.deepEqual(prueba(4,.99,0),[false,3,0]);A.deepEqual(prueba(4,.99,1,true),[false,4,0],'protegida');A.deepEqual(prueba(2,.99,1,true),[false,2,1],'no se gasta antes del último');A.deepEqual(prueba(4,.1,0),[true,5,0]);
 t.up=5;A.equal(G.mejora(S,t),null);t.up=0;S.joyas=0;A.equal(G.mejora(S,t),null);S.joyas=9;S.gold=0;A.equal(G.mejora(S,t),null);A.equal(S.joyas,9);
 const base=G.ipow({...t,up:0});A.ok(Math.abs(G.ipow({...t,up:5})/base-G.UPP[5])<1e-9);A.ok(G.upCost({...t,l:10}).gold<G.upCost({...t,l:100}).gold/5);A.ok(G.upCost({...t,l:200}).joyas>G.upCost({...t,l:50}).joyas)});
test('mejora: con las cinco piezas cuenta solo el tramo mayor',()=>{const g={};for(const s of['arma','cabeza','torso','manos','pies'])g[s]={...G.mkItem(20,0,s,'mago'),up:3};
 A.equal(G.upConjunto(g).atk,G.UPSET[1][1]);g.pies.up=1;A.equal(G.upConjunto(g),null);for(const s in g)g[s].up=5;A.equal(G.upConjunto(g).atk,G.UPSET[0][1]);delete g.pies;A.equal(G.upConjunto(g),null)});
test('desmantelar: devuelve parte de las joyas y respeta lo protegido',()=>{const S=pj('mago',20),t={...G.mkItem(20,3,'pies','mago'),up:3},c=G.mkItem(20,0,'pies','mago');S.bag=[t,c];
 A.equal(G.desmantela(S,c),0);t.f=1;A.equal(G.desmantela(S,t),0);t.f=0;A.equal(G.desmantela(S,t),2+Math.floor(.7*4));A.equal(S.joyas,4);A.equal(S.bag.length,1)});
test('cooperativo: cada participante gana sus joyas y su botín; quien no participa, nada',()=>{G.setRnd(rng(5));const S=pj('mago',20),C=G.cuevaNueva(S,3);for(const cl of['guerrero','arquero'])G.jugEntra(C,pj(cl,20));
 const m=G.cuevaMon(C,Object.keys(G.BICHO).find(k=>G.BICHO[k].boss),C.h.x,C.h.z,0,false);C.t=100;C.J[1].act=99;C.J[2].act=10;G.cuevaMuere(C,m);
 A.deepEqual(plain(C.J.map(j=>j.loot.joyas)),[3,3,0]);A.ok(C.J[0].loot!==C.J[1].loot&&C.J[0].loot.items!==C.J[1].loot.items)});

// ---------- Etapa D.2 ----------
const todos=S=>[...S.bag,...S.shop,...Object.values(S.gear)];
test('límites: rinden cada vez menos, nunca bajan ni pasan del tope',()=>{for(const k in G.LIMITE){const[a,b]=G.LIMITE[k];A.ok(k in G.MTXT,k);A.equal(G.limita(k,a*.5),a*.5);let x=0;for(let v=0;v<b*6;v+=b/20){const y=G.limita(k,v);A.ok(y>=x&&y<=b,k);x=y}}
 for(const cl of CL){const S=pj(cl,200);S.agi=S.spd=1e6;S.pas=Object.fromEntries(Object.keys(G.PASIVA).map(k=>[k,99]));const h=G.hero(S);A.ok(h.crit<=.75&&h.block<=.5&&h.M.vatk<=.6&&h.M.red<=.4&&h.leech<=.1&&h.M.cdr<=.45&&G.esquivaDe(h)<=.35,cl)}});
test('límites: ni hechizos sin espera, ni inmunidad, ni curación sin fin',()=>{G.setRnd(rng(3));const S=pj('guerrero',100);G.claseAprende(S);S.pas={sabio:99};S.gear.arma={...G.mkItem(100,4,'arma','guerrero'),p:'h_muro'};
 const C=G.praderaNueva(S,'aldea'),h=C.h;C.dones=['eco'];G.claseHabil(C,'muro',{});const v=G.hv(h.f,'muro');A.ok(h.cd.muro>=G.HECH.muro.cd*G.RECMIN-1e-9&&h.cd.muro>v.dur,'el muro no puede ser permanente');
 h.f.def=1e9;h.red=5;h.redM=.99;h.f.dodge=0;h.f.block=0;h.sh=0;h.inv=0;const a=h.hp;h.max=h.hp=1e6;G.cuevaDuele(C,1e5,h.x+1,h.z);A.ok(1e6-h.hp>=1e5*G.DANOMIN*.9);
 h.hp=1;h.f.leech=1;const m=G.cuevaMon(C,'lobo',h.x+1,h.z,0,false);m.hp=m.max=1e12;for(let i=0;i<30;i++)G.cuevaPega(C,m,50);A.ok(h.hp<=1+h.max*G.ROBOSEG*1.01)});
test('atributos: la Agilidad y la Rapidez del equipo sirven en todos los niveles',()=>{for(const l of[10,100,200]){const S=pj('arquero',l);for(const k in G.STAT)S[k]+=l-1;S.gear.torso.a=[];const a=G.hero(S);const media=k=>{const r=G.rangoAfijo(k,l);return[k,Math.round((r[0]+r[1])/2)]};S.gear.torso.a=[media('agi'),media('spd')];const b=G.hero(S);A.ok(b.crit>a.crit,'crítico '+l);A.ok(b.M.vatk>a.M.vatk+.01,'velocidad '+l)}});
test('atributos: rango visible, calidad y bonificaciones propias de la clase',()=>{G.setRnd(rng(8));const v=new Set();for(let i=0;i<4000;i++){const cl=CL[i%5],t=G.mkItem(1+i%205,i%5,undefined,cl);for(const[k,n]of t.a){const[a,b]=G.rangoAfijo(k,t.l);A.ok(n>=a&&n<=b,k+' '+n);if(k==='sierv')v.add(cl);if(k==='block')A.equal(cl,'guerrero')}const q=G.calidadDe(t);A.ok(q===null?!t.a.length:q>=0&&q<=1)}A.deepEqual([...v],['nigromante'])});
test('familias: aparecen por nivel y solo para su especialización; una nueva es una línea',()=>{const g=cargar();g.creaFamilia('prueba',{cl:'guerrero',de:'de Prueba',rol:'escudo',esp:'paladin',tramo:1});
 const hay=(l,e)=>g.comunesDe('guerrero','torso',l,e).includes('c_prueba');A.ok(!hay(49,'paladin'));A.ok(hay(50,'paladin')&&hay(200,'paladin'));A.ok(!hay(60)&&!hay(60,'berserker'));A.equal(g.setTramos('c_prueba').length,3);
 A.equal(Object.keys(G.ESPEC).length,11);A.equal(G.TRAMOF.length,6);for(const k in G.CONJ){const r=G.ROL[G.CONJROL[k]];A.ok(r,k);for(const m of r.slice(1))for(const x in m)A.ok(x in G.MTXT,k+' '+x)}for(const e in G.ESPEC)A.ok(G.CLASE[G.ESPEC[e][0]])});
test('conjuntos: 2 + 3 piezas de dos conjuntos suman los tramos de cada uno',()=>{const k=region('mago'),x=G.SETC[k],y=G.SETC.c_arcano,it=(s,v)=>({...G.mkItem(100,2,s,'mago'),k:v,a:[]}),g={cabeza:it('cabeza',y[1].cabeza),torso:it('torso',y[1].torso),manos:it('manos',x[1].manos),pies:it('pies',x[1].pies),arma:it('arma',x[4])};
 A.deepEqual(plain(G.setsOf(g).map(q=>q.n)).sort(),[2,3]);A.equal(G.gearMods(g,100).length,3)});
test('conjuntos: el escudo no se acumula y la recarga adelanta los hechizos',()=>{const S=pj('mago',50);G.claseAprende(S);const C=G.praderaNueva(S,'aldea'),h=C.h;h.f.M.escu=.1;G.claseHabil(C,'nova',{});const s=h.sh;A.ok(s>0);h.cd={};h.st='libre';G.claseHabil(C,'nova',{});A.equal(h.sh,s);h.f.M.recu=.4;const c=h.cd.nova;G.claseGolpe(C,true);A.ok(Math.abs(h.cd.nova-(c-.4))<1e-9)});
test('Joya del Guardián: por grado, y solo la gasta el intento de +5',()=>{const S=pj('mago',200);S.gold=S.joyas=1e12;const t=G.mkItem(180,2,'torso','mago');t.up=4;S.guard=[9,9,9,0];A.equal(G.guardDe(S,t),-1);G.setRnd(()=>.99);G.mejora(S,t,true);A.equal(t.up,3,'las de grado menor no protegen');t.up=4;S.guard=[0,0,0,1];G.mejora(S,t,true);A.equal(t.up,4);A.deepEqual(plain(S.guard),[0,0,0,0]);
 const b=G.mkItem(20,2,'torso','mago');S.guard=[1,0,0,1];A.equal(G.guardDe(S,b),0,'primero la de menor grado');G.setRnd();A.ok(G.upMult(200)/G.joyNivel(200)>G.upMult(20)/G.joyNivel(20))});
test('retemplar: un atributo, una vez, con materiales de su región',()=>{G.setRnd(rng(4));for(const cl of CL)for(let r=1;r<5;r++){const S=pj(cl,100);S.gold=1e9;const t={...G.mkItem(100,r,'torso',cl),up:3,b:6};S.bag=[t];A.equal(G.retempla(S,t,0),null,'sin materiales');S.rec={c6:100,r6:100};const o=plain(t),i=t.a.length-1;A.equal(G.retempla(S,t,9),null);A.equal(S.rec.c6,100,'un pedido inválido no cobra');
 const x=G.retempla(S,t,i);A.ok(x);A.equal(S.rec.c6,100-G.RETC[r]);A.equal(S.rec.r6,100-G.RETR[r]);A.notEqual(t.a[i][0],o.a[i][0]);A.equal(o.a[i][0]in G.STAT,t.a[i][0]in G.STAT);A.equal(new Set(t.a.map(a=>a[0])).size,t.a.length);A.deepEqual({...plain(t),a:0,rt:0},{...o,a:0,rt:0});A.deepEqual(plain(t.a.slice(0,i)),o.a.slice(0,i));
 A.equal(t.rt,i+1);const c=plain(S);A.equal(G.retempla(S,t,0),null,'nunca dos veces');A.deepEqual(plain(S),c);A.equal(G.clean(c).bag[0].rt,i+1,'queda guardado');G.mejora(S,t);A.equal(t.rt,i+1)}});
test('economía: comprar, fundir y desmantelar no fabrica recursos',()=>{G.setRnd(rng(9));for(const l of[1,20,60,100,200]){const S=pj('mago',l);G.stock(S);for(const t of S.shop){A.ok(G.isell(t)<G.bprice(t));A.equal(G.joyasDe(t),0)}
 for(const r of[2,3]){const S=pj('mago',l);S.gold=1e12;S.bag=[0,1,2].map(()=>G.mkItem(l,r,undefined,'mago'));const j=S.bag.reduce((n,t)=>n+G.joyasDe(t),0),v=S.bag.reduce((n,t)=>n+G.isell(t),0),t=G.forge(S,S.bag.map(t=>t.i));A.ok(G.joyasDe(t)<j&&G.isell(t)<v)}
 const t=G.mkItem(l,3,'torso','mago'),b=G.joyasDe(t);let j=0;for(let u=0;u<5;u++){t.up=u;j+=G.upCost(t).joyas;t.up=u+1;A.ok(G.joyasDe(t)-b<j)}}
 const S=pj('mago',200);S.gold=1e12;S.bag=[200,1,1].map(l=>G.mkItem(l,2,'torso','mago'));A.equal(G.forge(S,S.bag.map(t=>t.i)).l,67,'dos piezas de nivel 1 no fabrican una de 200')});
test('objetos: identidad y datos se conservan; una copia exacta no se duplica',()=>{G.setRnd(rng(10));const S=pj('mago',50),t={...G.mkItem(50,3,'torso','mago'),up:4,rt:2,du:80,b:7},w=G.mkItem(50,3,'arma','mago');S.gear.torso=t;S.bag=[plain(t),w,plain(w),{...G.mkItem(50,2,'pies','mago'),i:w.i}];const R=G.clean(plain(S));
 for(const k in t)A.deepEqual(plain(R.gear.torso)[k],plain(t)[k],k);A.equal(R.bag.length,2,'se van las dos copias');A.equal(new Set(todos(R).map(x=>x.i)).size,todos(R).length);const n=S=>todos(S).map(x=>x.i).sort().join();S.bag=[w];const a=n(S);G.wear(S,w);A.equal(n(S),a);A.equal(G.vende(S,w),0,'lo puesto no se vende');const v=S.bag[0];A.ok(G.vende(S,v)>0);A.equal(G.vende(S,v),0);A.equal(G.desmantela(S,v),0);
 const f=G.aspectoDe(t);A.equal(f.up,4);A.equal(f.rareza,3);A.ok(G.SETC[f.familia])});
test('Naira: está en la aldea, en piso libre y es a quien se le habla al acercarse',()=>{for(let s=1;s<=5;s++){const S=pj('mago',5);S.pra.s=s*77;const C=G.praderaNueva(S,'aldea'),p=C.props.find(p=>p.id==='naira');A.ok(p&&G.cuevaLibre(C,p.x,p.z,.4));A.ok(!C.props.some(q=>q!==p&&G.near(p,q)<2.5),'separada, semilla '+s)}});
