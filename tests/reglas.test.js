'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),CL=Object.keys(G.CLASE),plain=x=>JSON.parse(JSON.stringify(x)),nuevo=(cl='guerrero')=>{const S=G.claseNueva(cl);G.stock(S);G.fillMis(S);return S};

test('forja: rechaza identificadores repetidos y no toca nada',()=>{
 const S=nuevo();S.gold=1e6;S.bag=[G.mkItem(5,1,'arma'),G.mkItem(5,1,'pies')];const[a,b]=S.bag;
 for(const ids of[[a.i,a.i,a.i],[a.i,a.i,b.i],[a.i,b.i],[a.i,b.i,999999],null,[]]){A.equal(G.forge(S,ids),null);A.ok(G.forgeCheck(S,ids))}
 A.equal(S.bag.length,2);A.equal(S.gold,1e6);
 const c={...G.mkItem(5,1,'pies'),i:a.i};S.bag.push(c);A.equal(G.forge(S,[a.i,b.i,c.i]),null)});
test('forja: funde tres distintos, respeta rareza, protección y monedas',()=>{
 for(const cl of CL){const S=nuevo(cl);S.gold=1e6;S.bag=[1,2,3].map(()=>G.mkItem(7,3,'arma',cl));const ids=S.bag.map(t=>t.i);
 S.bag[0].f=1;A.equal(G.forge(S,ids),null);S.bag[0].f=0;S.gold=0;A.equal(G.forge(S,ids),null);S.gold=1e6;
 const t=G.forge(S,ids);A.equal(t.r,4);A.equal(G.KCL[t.k],cl);A.ok(G.LEG[t.p]);A.equal(S.bag.length,1);A.ok(S.gold<1e6)}});
test('recomendación: nunca empeora, no pierde objetos y arma los conjuntos',()=>{
 for(let s=1;s<=25;s++){G.setRnd(rng(s));const cl=CL[s%5],S=nuevo(cl);S.lvl=30;S.bag=Array.from({length:20},()=>G.mkItem(30,undefined,undefined,cl));const a=G.rateHero(S,G.hero(S));G.wearBest(S);const b=G.rateHero(S,G.hero(S));A.ok(b>=a-1e-9);A.equal(G.wearBest(S),0);A.equal(new Set([...S.bag,...Object.values(S.gear)].map(t=>t.i)).size,S.bag.length+Object.values(S.gear).length)}G.setRnd();
 const S=nuevo('mago'),[k,o]=Object.keys(G.SETSD('mago'));S.bag=['cabeza','torso','manos','pies'].flatMap((s,i)=>[k,i%2?o:k].map(k=>({...G.mkItem(5,1,s,'mago'),k,a:[]})));G.wearBest(S);A.equal(G.setsOf(S.gear).find(x=>x.k===k).n,4)});
test('criaturas: la referencia por nivel crece siempre y es finita',()=>{let a=G.refNivel(1);for(let f=1;f<400;f++){const b=G.refNivel(f+1);b.forEach((v,i)=>A.ok(Number.isFinite(v)&&v>a[i],`nivel ${f}`));a=b}for(const f of[0,-5,1e5,1e9])A.ok(G.refNivel(f).every(Number.isFinite))});
test('números finitos con cualquier nivel o monedas',()=>{const S=nuevo();S.gold=G.NUMMAX;G.coins(S,1e300);A.ok(S.gold<=G.NUMMAX);G.gainXp(S,Infinity);A.ok(Number.isFinite(S.xp)&&S.lvl<=G.FLOORMAX);const h=G.hero(S);for(const k of['max','atk','def','crit'])A.ok(Number.isFinite(h[k]),k)});
test('tótems y mascotas cambian al luchador',()=>{const S=nuevo(),a=G.hero(S);S.tot={fuerza:5,vida:5,furia:5};const b=G.hero(S);A.ok(b.atk>a.atk*1.2&&b.max>a.max*1.2&&b.rageM>a.rageM*1.4);A.ok(G.petF({l:18,r:2})>G.petF({l:7,r:2})*1.5)});
test('compras: nunca dejan recursos en negativo',()=>{const S=nuevo();A.equal(G.hatch(S),null);A.equal(G.spend(S,1e9),false);A.equal(G.spend(S,NaN),false);A.equal(S.gold,60);S.eggs=1;A.ok(G.hatch(S));S.pets.carpincho={l:8,r:0,c:8};A.ok(G.rankPet(S,'carpincho'));A.equal(S.pets.carpincho.c,0);A.equal(G.rankPet(S,'carpincho'),false)});
test('mochila: lo que no entra o elegiste vender se vuelve monedas',()=>{const S=nuevo(),o={items:[],sold:0};S.asell=1;const g=S.gold;G.guarda(S,[0,1,2,3].map(r=>G.mkItem(5,r)),o);A.equal(o.sold,2);A.equal(S.bag.length,2);A.ok(S.gold>g);S.bag=Array.from({length:S.cap},()=>G.mkItem(1,0));G.guarda(S,[G.mkItem(5,3)],o);A.equal(o.sold,3);A.equal(S.bag.length,S.cap)});
test('misiones: se cumplen, pagan una vez y se renuevan sin repetirse',()=>{G.setRnd(rng(4));const S=nuevo();for(let i=0;i<60;i++){A.equal(new Set(S.mis.map(m=>m.k)).size,3);const m=S.mis[0];A.equal(G.claim(S,0),0);G.track(S,m.k,1e6);A.equal(m.p,m.g);const b=S.bones;A.ok(G.claim(S,0)>0);A.equal(S.bones,b+1)}A.equal(S.st.claim,60);G.setRnd()});
test('logros: ninguno viene dado y todos se pueden cumplir',()=>{const S=nuevo();A.deepEqual([...G.checkAch(S)],[]);const T=nuevo();T.lvl=30;T.cue=5;T.his.k=7;for(const k of[...Object.keys(G.MIS),'claim'])T.st[k]=1000;for(let i=0;i<12;i++)T.pra.f[i]=1;for(const k in G.BICHO)T.bes[k]=1;for(const k in G.ALA)T.ala[k]=1;T.leg=Object.keys(G.LEG).slice(0,4);for(const k in G.PETS)T.pets[k]={l:1,r:3,c:0};const k=Object.keys(G.SETSD('guerrero'))[0];for(const s of['cabeza','torso','manos','pies'])T.gear[s]={...G.mkItem(1,0,s),k};A.equal(G.checkAch(T).length,Object.keys(G.ACH).length)});

// Partida guardada antes de quitar la arena: trae campos que ya no existen
const vieja=()=>({...plain(nuevo('arquero')),name:'Pepa',lvl:22,xp:100,gold:5000,floor:3,best:22,top:22,bones:11,pend:1,cap:30,vm:20,asell:1,clan:null,tal:{},sk:{},eq:[],ia:'equilibrado',rel:['muela'],relOn:['muela'],mast:{hoz:30},bk:{0:3},brew:{vida:1},run:null,fog:{fuego:2},ash:3,asc:1,hist:[],title:'primera',flat:true,speed:4,sets:[{},{},{}],pets:{zorro:{l:9,r:1,sp:'ladron',c:3}},pet:'zorro',st:{boss:9,crit:44,forge:2},ach:['primera','torneo'],mis:[{k:'win',p:2,g:5},{k:'forge',p:1,g:2}],bes:{babosa:20},rec:{c0:7},cue:2});
test('guardado: una partida de cuando había arena carga y conserva lo que sirve',()=>{const o=vieja(),c=plain(o),S=G.clean(o);A.deepEqual(o,c);
 for(const k of['cl','name','lvl','xp','gold','bones','pend','cap','vm','asell','pet','cue','bes','rec'])A.deepEqual(plain(S[k]),plain(o[k]),k);A.deepEqual(plain(S.pets.zorro),{l:9,r:1,c:3});A.deepEqual(plain(S.ach),['primera']);A.deepEqual(plain(S.mis),[{k:'forge',p:1,g:2}]);A.equal(S.st.crit,44);
 for(const k of['clan','floor','best','run','fog','rel','brew','flat'])A.ok(!(k in S),k);G.fillMis(S);A.equal(S.mis.length,3);A.ok(G.hero(S).max>0)});
test('guardado: cargar y volver a guardar no cambia nada',()=>{const lim=x=>JSON.stringify(G.clean(plain(x)),(k,v)=>k==='i'?undefined:v),a=G.clean(vieja());A.equal(lim(G.decode(G.encode(a))),lim(a));for(const cl of CL){const S=nuevo(cl);A.equal(lim(G.clean(plain(S))),lim(S));A.equal(G.hero(G.clean(plain(S))).max,G.hero(S).max)}});
test('guardado: partidas rotas o ajenas nunca rompen ni se pierden',()=>{for(const x of[null,1,'x',{},{v:99},{v:0},{v:1.5},{v:1},[]])A.equal(G.clean(x),null);A.equal(G.decode('basura'),null);
 const vals=[null,-1,NaN,1e400,'abc',{},[],true,'__proto__','constructor'];G.setRnd(rng(3));const base=vieja();for(let i=0;i<1500;i++){const o=plain(base);for(let n=0;n<4;n++){const ks=Object.keys(o).filter(k=>k!=='v');o[ks[Math.floor(G.run('rnd()')*ks.length)]]=vals[Math.floor(G.run('rnd()')*vals.length)]}const s=G.clean(o);A.ok(s);if(s.cl)A.ok(Number.isFinite(G.hero(s).max));A.ok(Object.keys(s.gear).every(k=>s.gear[k]))}G.setRnd();
 const m={},st={getItem:k=>m[k]||null,setItem:(k,v)=>{m[k]=v}};m['barro-bravo-2']='{}';let r=G.loadSave(st);A.equal(r.S,null);A.equal(m['barro-bravo-2'],'{}','la partida vieja no se toca');m[G.KEY]='{rota';r=G.loadSave(st);A.ok(r.bad);A.equal(m[G.KEYBAD],'{rota')});
test('mochila llena: se va lo menos valioso, nunca lo protegido ni un legendario',()=>{const S=nuevo(),o={items:[],sold:0};S.asell=-1;S.bag=Array.from({length:S.cap},(_,i)=>G.mkItem(5,i<2?0:2));S.bag[0].f=1;const p=S.bag[0],q=S.bag[1],L=G.mkItem(5,4);
 G.guarda(S,[L],o);A.ok(S.bag.includes(L)&&S.bag.includes(p)&&!S.bag.includes(q));A.equal(S.bag.length,S.cap);A.match(G.ventaTxt(o),/Mochila llena: vendiste .+ por \d+ monedas/);
 const c=G.mkItem(5,1),o2={items:[],sold:0};G.guarda(S,[c],o2);A.equal(o2.lleno[0],c);A.equal(o2.items.length,0);
 S.bag.forEach(t=>t.f=1);const M=G.mkItem(5,4);G.guarda(S,[M],{items:[],sold:0});A.ok(S.bag.includes(M));A.equal(G.clean(JSON.parse(JSON.stringify(S))).bag.length,S.cap+1);
 const o3={items:[],sold:0};S.bag=[];S.asell=1;G.guarda(S,[G.mkItem(5,0)],o3);A.match(G.ventaTxt(o3),/^Venta automática/)});
test('un personaje por clase: conviven, la partida única de antes sigue y borrar uno no toca a los demás',()=>{const m={},st={getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}};
 const g=nuevo('guerrero');g.lvl=12;g.name='Uno';m[G.KEY]=JSON.stringify(g);const antes=m[G.KEY],S=G.loadSave(st).S;A.equal(S.name,'Uno');A.ok(G.writeSave(st,S));
 const a=nuevo('mago');a.name='Dos';G.writeSave(st,a);A.equal(G.loadSave(st).S.name,'Dos');let P=G.personajes(st);A.deepEqual(Object.keys(P).sort(),['guerrero','mago']);A.equal(P.guerrero.lvl,12);
 A.ok(G.writeSave(st,G.newState()));A.equal(G.loadSave(st).S.name,'Dos','sin clase no se guarda nada');
 G.borraSave(st,'guerrero');A.equal(G.loadSave(st).S.name,'Dos');G.borraSave(st,'mago');A.equal(G.loadSave(st).S,null,'no resucita la partida vieja');A.equal(Object.keys(G.personajes(st)).length,0);A.equal(m[G.KEY],antes);
 m[G.keyDe('mago')]='{rota';m[G.KEYCUAL]='mago';A.ok(G.loadSave(st).bad);A.equal(m[G.KEYBAD+'-mago'],'{rota');
 const lleno={...st,setItem(){throw Error('sin lugar')}};A.equal(G.writeSave(lleno,a),false)});
