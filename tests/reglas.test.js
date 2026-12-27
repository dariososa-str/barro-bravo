'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar'),J=require('./jugador');
const G=cargar();const plain=x=>JSON.parse(JSON.stringify(x));
// Un muñeco neutro para medir números exactos: sin azar en el daño, sin esquivas ni bloqueos.
function duelo(sk={},o={}){const base={name:'x',lvl:10,str:20,agi:20,vit:400,spd:20,gear:{},mods:[],ai:false};
 const a=G.fighter({...base,sk,eq:Object.keys(sk).filter(k=>G.SK[k].cd),...o}),b=G.fighter({...base,sk:{},eq:[],...(o.rival||{})});
 for(const f of[a,b]){f.crit=0;f.block=0;f.combo=0;f.con=0;f.des=0;f.dodge=-1}a.t=-99;b.t=99;return[a,b]}
const conAzar=(v,fn)=>{G.setRnd(()=>v);try{return fn()}finally{G.setRnd()}};
const usar=(P,k)=>{P[0].queue=k;P[0].t=-99;return G.turn(P)};

test('forja: rechaza identificadores repetidos y no toca nada',()=>{
 const S=G.newState();S.gold=1e6;S.bag=[G.mkItem(5,1,'arma'),G.mkItem(5,1,'pies')];const[a,b]=S.bag;
 for(const ids of[[a.i,a.i,a.i],[a.i,a.i,b.i],[a.i,b.i],[a.i,b.i,999999],null,[]]){A.equal(G.forge(S,ids),null);A.ok(G.forgeCheck(S,ids))}
 A.equal(S.bag.length,2);A.equal(S.gold,1e6);
 const c={...G.mkItem(5,1,'pies'),i:a.i};S.bag.push(c);A.equal(G.forge(S,[a.i,b.i,c.i]),null)});
test('forja: funde tres distintos, respeta rareza, protección y monedas',()=>{
 const S=G.newState();S.gold=1e6;S.bag=[1,2,3].map(()=>G.mkItem(7,3,'arma'));const ids=S.bag.map(t=>t.i);
 S.bag[0].f=1;A.equal(G.forge(S,ids),null);S.bag[0].f=0;S.gold=0;A.equal(G.forge(S,ids),null);S.gold=1e6;
 const t=G.forge(S,ids);A.equal(t.r,4);A.ok(G.LEG[t.p]);A.equal(S.bag.length,1);A.ok(S.gold<1e6)});

test('habilidades de daño: lo que dice la descripción es lo que ocurre',()=>{
 for(const k of['cabezazo','tejas','pisoton','remolino','lanzar','manotazo','mordisco','petardo'])for(const r of[1,3,5])conAzar(.5,()=>{
  const P=duelo({[k]:r}),v=G.sv(k,r);P[1].desR=1;const ev=usar(P,k).filter(e=>e.t==='hit'),d=P[0].atk*v.m*(1-P[1].def/(P[1].def+130));
  A.equal(ev.length,v.hits||1,k);for(const e of ev)A.ok(Math.abs(e.n-d)<=1.5,`${k} r${r}: ${e.n} en vez de ${d}`);A.equal(P[0].cd[k],G.SK[k].cd+1)})});
test('estados: quemadura, abejas, frío y debilidad duran y pegan lo prometido',()=>{
 for(const[k,s,val]of[['brasa','burn','burn'],['abejas','bees','bees']])for(const r of[1,5])conAzar(.5,()=>{const P=duelo({[k]:r}),v=G.sv(k,r);usar(P,k);A.equal(P[1][s].n,v.n);A.ok(Math.abs(P[1][s].d/P[0].atk-v[val])<.001);
  let n=0;for(let i=0;i<8;i++){P[1].t=-99;P[0].t=99;n+=G.turn(P).filter(e=>e.t==='dot').length}A.equal(n,v.n)});
 conAzar(.5,()=>{const P=duelo({rugido:3});usar(P,'rugido');A.equal(P[1].weak,3);A.ok(Math.abs(P[1].weakM-(1-G.sv('rugido',3).weak))<1e-9);for(let i=0;i<3;i++){P[1].t=-99;P[0].t=99;G.turn(P)}A.equal(P[1].weak,0)});
 conAzar(.5,()=>{const P=duelo({pregon:2});usar(P,'pregon');let n=0;while(P[0].buff){usar(P,null);n++}A.equal(n,3)})});
test('curación, escudo, última chispa y piel cocida usan sus porcentajes',()=>{conAzar(.5,()=>{
 let P=duelo({fresco:3});P[0].hp=1;usar(P,'fresco');A.ok(Math.abs(P[0].hp-1-P[0].max*G.sv('fresco',3).heal)<2);
 P=duelo({endurecer:2});usar(P,'endurecer');A.ok(Math.abs(P[0].sh-P[0].max*G.sv('endurecer',2).sh)<2);
 P=duelo({chispa:2});P[0].hp=1;P[1].t=-99;P[0].t=99;G.turn(P);A.equal(P[0].hp,Math.round(P[0].max*G.sv('chispa',2).save));
 const a=duelo({}),b=duelo({cocida:5});for(const Q of[a,b]){Q[1].t=-99;Q[0].t=99;G.turn(Q)}const da=a[0].max-a[0].hp,db=b[0].max-b[0].hp;A.ok(Math.abs(db/da-.75)<.02)})});
test('muñeca firme a rango 5 impide todo desarme',()=>{for(let i=0;i<200;i++){const P=duelo({manotazo:5},{rival:{sk:{muneca:5},gear:{arma:G.mkItem(5,0,'arma')}}});usar(P,'manotazo');A.equal(P[1].dis,0)}});
test('toda habilidad, efecto, bendición y legendario tiene texto y valor válido',()=>{
 for(const k in G.SK)for(let r=1;r<=5;r++){const t=G.sdesc(k,r);A.ok(t.length>10&&!/undefined|NaN/.test(t),k)}
 const src=require('fs').readFileSync(__dirname+'/../js/combate.js','utf8');for(const k in G.FX)A.ok(src.includes(k),`el combate no implementa ${k}`);
 const mods=[...Object.values(G.LEG),...Object.values(G.BEND),...Object.values(G.FAM),...Object.values(G.BOSSES),...Object.values(G.CLAN).flatMap(c=>c.t)].map(x=>x.m);
 for(const m of mods){for(const k in m.fx||{})A.ok(G.FX[k],k);for(const k in m.bon||{})A.ok(G.BONUS[k],k);A.ok(!/undefined|NaN/.test(G.modText(m)))}
 for(const s in G.SLOTS)A.ok(G.legFor(s).length>=2,s);for(const f of Object.values(G.FAM)){A.ok(f.w.length);for(const m of f.mv)A.ok(G.MOVES[m])}});

test('ataques anunciados: la respuesta correcta evita, la equivocada no',()=>{
 for(const k in G.MOVES){const M=G.MOVES[k],good=G.TIPO[M.t].r,dmg={};
  for(const r of['nada','guardia','esquiva','corte'])conAzar(.5,()=>{const P=duelo({});P[1].tele={k};P[1].hp=Math.round(P[1].max*.5);const h1=P[1].hp;P[0].resp=r==='nada'?null:r;P[0].t=99;P[1].t=-99;const ev=G.turn(P);dmg[r]=P[0].max-P[0].hp;A.equal(ev.find(e=>e.t==='move').perf,r===good);if(r===good){A.ok(P[1].exp>0);A.equal(P[0].air,3-G.RESP[r].cost)}if(M.t==='conjuro'&&r==='corte'){A.equal(P[1].hp,h1);A.equal(P[1].buff,0);A.equal(P[1].sh,0)}});
  if(M.m){A.ok(dmg[good]<dmg.nada*.3,k);A.ok(dmg.nada>0)}}});
test('sin aliento no hay respuesta',()=>conAzar(.5,()=>{const P=duelo({});P[0].air=0;P[1].tele={k:'mazazo'};P[0].resp='esquiva';P[0].t=99;P[1].t=-99;G.turn(P);A.ok(P[0].hp<P[0].max)}));
test('aturdir corta un ataque anunciado y no se puede encadenar sin fin',()=>conAzar(.1,()=>{const P=duelo({cabezazo:5});P[1].tele={k:'mazazo'};const ev=usar(P,'cabezazo');A.ok(ev.some(e=>e.t==='cut'));A.equal(P[1].tele,null);P[1].t=-99;P[0].t=99;G.turn(P);P[0].cd={};usar(P,'cabezazo');A.equal(P[1].stun,0)}));
test('reacciones: cada una consume su estado',()=>{for(const k in G.REAC){const R=G.REAC[k];conAzar(.5,()=>{const P=duelo({cabezazo:1,remolino:1,petardo:1});const b=P[1];if(R.st==='frost')b.frost=3;else b[R.st]={d:20,n:3};
 let ev;if(R.tag==='rayo'){P[0].el='rayo';P[0].elp=1;P[0].fx={};ev=usar(P,null)}else ev=usar(P,{golpe:'cabezazo',filo:'remolino',fuego:'petardo'}[R.tag]);
 A.ok(ev.some(e=>e.t==='reac'&&e.k===k),k);A.ok(R.st==='frost'?!b.frost:!b[R.st])})}});
test('legendarios: cada poder cambia el resultado de una pelea',()=>{
 // con la misma semilla, equipar solo el efecto tiene que alterar los sucesos
 const all={...Object.fromEntries(Object.entries(G.FX).map(([k])=>[k,1]))};
 const val={escudoIni:.3,thorn:.2,costra:.1,desgaste:.05,segundo:.3,petHaste:1,air:-3,turboInicio:3,rageKeep:.4,ultiHeal:.2,reacRage:18,contraEsc:.1};
 const inertes=[];for(const fx in all){let dif=false;for(let s=1;s<=60&&!dif;s++){const r=[0,1].map(on=>{G.setRnd(rng(s));const mk=(m,o={})=>G.fighter({name:'a',lvl:20,str:40,agi:30,vit:90,spd:30,sk:{brasa:3,cabezazo:3,pisoton:3,endurecer:3},eq:['brasa','cabezazo','pisoton','endurecer'],gear:{arma:{...{i:1,s:'arma',k:'colmillo',r:2,l:20,c:0,a:[],e:s%2?'veneno':'fuego',p:null}}},mods:m,ai:true,ing:1,tino:.6,pet:{k:'carpincho',l:10,r:1,sp:null},mv:['mazazo','puas'],...o});
   const P=[mk(on?[{bon:{combo:.3,leech:.1,block:.15,con:.5,dodge:.08,crit:.1},fx:{escudoIni:.2,sangra:.3,[fx]:val[fx]||.5}}]:[{bon:{combo:.3,leech:.1,block:.15,con:.5,dodge:.08,crit:.1},fx:{escudoIni:.2,sangra:.3}}]),mk([])];const out=[];let n=0;while(P[0].hp&&P[1].hp&&n++<200)out.push(...G.turn(P));return JSON.stringify(out)});dif=r[0]!==r[1]}if(!dif)inertes.push(fx)}G.setRnd();A.deepEqual(inertes,[],"efectos que no hacen nada")});

test('talentos: requisitos, exclusividad de clan y puntos',()=>{const S=G.newState();S.lvl=95;A.ok(G.talWhy(S,'mamut','piel'));S.clan='mamut';A.ok(!G.learnTal(S,'mamut','peso'));
 for(let i=0;i<60;i++)for(const x of G.CLAN.mamut.t)G.learnTal(S,'mamut',x.k);A.equal(G.treeUsed(S,'mamut'),G.CLAN.mamut.t.reduce((a,x)=>a+x.max,0));
 for(let i=0;i<60;i++)for(const x of G.CLAN.buho.t)G.learnTal(S,'buho',x.k);A.equal(S.tal['buho.eco'],undefined);A.ok(G.talLeft(S)>=0);
 S.clan='buho';G.fixTal(S);A.equal(S.tal['mamut.montana'],undefined);S.lvl=5;G.fixTal(S);A.ok(G.talLeft(S)>=0)});
test('recomendación: nunca empeora, completa conjuntos y valora sinergias',()=>{
 for(let s=1;s<=25;s++){G.setRnd(rng(s));const S=G.newState();S.lvl=S.best=30;S.clan=Object.keys(G.CLAN)[s%4];S.bag=Array.from({length:20},()=>G.mkItem(30));const a=G.rateHero(S,G.hero(S));G.wearBest(S);const b=G.rateHero(S,G.hero(S));A.ok(b>=a-1e-9);A.equal(G.wearBest(S),0);A.equal(new Set([...S.bag,...Object.values(S.gear)].map(t=>t.i)).size,S.bag.length+Object.values(S.gear).length)}G.setRnd();
 const S=G.newState();S.lvl=S.best=30;const it=(p,e)=>({i:900+Math.random(),s:'manos',k:'vendas',r:4,l:30,c:0,a:[],e:null,p});S.gear.arma={i:1,s:'arma',k:'facon',r:2,l:30,c:0,a:[],e:'veneno',p:null};S.bag=[it('ceniza')];const con=G.rateGear(S,{...S.gear,manos:S.bag[0]}),sin=G.rateGear(S,{...S.gear,manos:{...S.bag[0],p:null}});A.ok(con>sin);S.gear.arma.e=null;const con2=G.rateGear(S,{...S.gear,manos:S.bag[0]}),sin2=G.rateGear(S,{...S.gear,manos:{...S.bag[0],p:null}});A.ok(con2-sin2<con-sin)});
test('la IA elige mejor que una elección al azar',()=>{G.setRnd(rng(7));let w=0;const N=1500;for(let i=0;i<N;i++){const f=30,a=G.enemy(f,{plain:true}),b=structuredClone(a);a.ing=1;b.ing=-8;const P=i%2?[a,b]:[b,a];P[0].t-=.001;const r=G.simulate(P);if(r===(P[0]===a))w++}G.setRnd();A.ok(w/N>.55,`gana ${w/N}`)});

test('números finitos en cualquier piso',()=>{for(const f of[1,2,60,1e3,1e5,1e9,Infinity,NaN,-5]){const e=G.enemy(f,{oath:Object.keys(G.OATH),wild:true});for(const k of['max','atk','def','ini','t'])A.ok(Number.isFinite(e[k])&&Math.abs(e[k])<=G.NUMMAX,`${f} ${k}`);A.ok(e.max>=1)}
 const S=G.newState();S.gold=G.NUMMAX;G.coins(S,1e300);A.ok(S.gold<=G.NUMMAX);G.gainXp(S,Infinity);A.ok(Number.isFinite(S.xp)&&S.lvl<=G.FLOORMAX);A.ok(G.enemy(200,{plain:true}).max>G.enemy(100,{plain:true}).max)});

const vieja=()=>({v:1,name:'Pepa',clay:2,head:1,hair:3,hairC:2,beard:0,paint:1,pets:{zorro:9,gallo:3},pet:'zorro',seen:['garrote','hoz'],lvl:44,xp:100,gold:5000,floor:41,best:43,str:80,agi:70,vit:75,spd:66,sk:{cabezazo:5,brasa:3,ojo:2},eq:['cabezazo','brasa'],gear:{arma:{i:7,s:'arma',k:'hoz',r:4,l:40,c:1,a:[['str',9]],e:'fuego'}},bag:[{i:7,s:'arma',k:'pez',r:1,l:9,c:1,a:[],e:null},{i:7,s:'pies',k:'botas',r:0,l:9,c:1,a:[],e:null}],shop:[],pend:1,wins:200,loss:50,fire:6,auto:false,bones:11,tot:{fuerza:3},mis:[{k:'win',p:2,g:5}],ach:['primera'],title:'primera',st:{boss:9},clan:'buho',rel:['muela'],relOn:['muela'],mast:{hoz:30},bk:{0:3,4:1},cap:30,sets:[{arma:7},{},{}],vm:20,guide:true});
test('migración: una partida vieja conserva su progreso y no se modifica el original',()=>{const o=vieja(),c=plain(o),S=G.clean(o);A.deepEqual(o,c);A.equal(S.v,G.SAVEV);
 for(const k of['name','lvl','gold','best','floor','str','wins','bones','clan','pet','title','cap','pend','vm','auto'])A.deepEqual(S[k],o[k],k);A.equal(S.pets.zorro.l,9);A.equal(S.sk.cabezazo,5);A.equal(S.gear.arma.p&&G.LEG[S.gear.arma.p].s,'arma');A.equal(S.bk[4],1);
 A.ok(1+.06*S.fog.fuego>=1+.1*o.fire);A.equal(S.top,60);const all=[...S.bag,...Object.values(S.gear)].map(t=>t.i);A.equal(new Set(all).size,all.length)});
test('guardar y cargar es idempotente, incluso en medio de una expedición',()=>{const j=J(G);while(j.log.fights<60)j.paso();const S=j.S;S.run=null;A.ok(G.startRun(S,'exp',0,0));G.enterNode(S,0);if(S.run.stage==='pelea')G.runFight(S,true,.6);
 const lim=x=>JSON.stringify(x,(k,v)=>k==='i'||k==='sets'?undefined:v),a=G.clean(plain(S)),b=G.decode(G.encode(a));A.equal(lim(b),lim(a));A.equal(a.lvl,S.lvl);A.deepEqual(plain(a.tal),plain(S.tal));A.equal(a.run.bend.length,S.run.bend.length)});
test('partidas rotas o ajenas: nunca rompen ni se pierden',()=>{for(const x of[null,1,'x',{},{v:99},{v:0},{v:1.5},[]])A.equal(G.clean(x),null);A.equal(G.decode('basura'),null);
 const vals=[null,-1,NaN,1e400,'abc',{},[],true,'__proto__','constructor'];G.setRnd(rng(3));const base=plain(G.clean(vieja()));for(let i=0;i<1500;i++){const o=plain(base);for(let n=0;n<4;n++){const ks=Object.keys(o).filter(k=>k!=='v');o[ks[Math.floor(G.run('rnd()')*ks.length)]]=vals[Math.floor(G.run('rnd()')*vals.length)]}const s=G.clean(o);A.ok(s);A.ok(Number.isFinite(G.hero(s).max));A.ok(Object.keys(s.gear).every(k=>s.gear[k]))}G.setRnd();
 const m={};const st={getItem:k=>m[k]||null,setItem:(k,v)=>{m[k]=v}};m['barro-bravo-2']=JSON.stringify(vieja());let r=G.loadSave(st);A.equal(r.S,null,'el progreso empieza de cero');A.ok(m['barro-bravo-2'],'la partida vieja no se borra');m[G.KEY]='{rota';r=G.loadSave(st);A.ok(r.bad);A.equal(m[G.KEYBAD],'{rota')});

test('expediciones: 400 viajes al azar terminan bien y respetan el morral',()=>{G.setRnd(rng(11));const j=J(G);while(j.log.fights<120)j.paso();const S=j.S;S.top=200;let fin=0,cae=0,sale=0;for(let i=0;i<400;i++){S.run=null;S.dan=5;A.ok(G.startRun(S,i%2?'maz':'exp',i%6,i%6));let r=null,n=0;while(S.run&&n++<80){const R=S.run;A.ok(R.hp>0&&R.hp<=1);if(R.stage==='ruta'){if(G.canLeave(R)&&G.run('rnd()')<.04){r=G.endRun(S,'salida');break}G.enterNode(S,G.ri(0,R.opts.length-1))}else if(R.stage==='elige'){A.ok(G.takeOpt(S,G.ri(0,G.nodeOpts(S).o.length-1)))}else if(R.stage==='bendicion')A.ok(G.takeBend(S,0));else if(R.stage==='pelea')r=G.runFight(S,G.run('rnd()')<.93,G.run('rnd()'));else r=G.takeChest(S,1)}A.equal(S.run,null);A.ok(r.end);({fin:()=>fin++,caida:()=>cae++,salida:()=>sale++})[r.why]();A.ok(S.bag.length<=S.cap);S.bag=[]}G.setRnd();A.ok(fin>60&&cae>60&&sale>20,[fin,cae,sale].join())});
test('ascenso: conserva lo permanente, reinicia lo demás y paga ascuas',()=>{const j=J(G);while(j.S.best<25)j.paso();const S=j.S,g=G.ascGain(S);S.fog.herencia=2;S.fog.memoria=2;const n=G.ascend(S,['salvaje']);A.equal(n.ash,S.ash+g);A.equal(n.asc,1);A.equal(n.best,11);A.deepEqual(n.sk,S.sk);A.deepEqual(n.oath,['salvaje']);A.ok(G.talLeft(n)>=0);A.ok(G.clean(plain(n)));S.best=5;A.equal(G.ascend(S),null)});
test('compras: nunca dejan recursos en negativo',()=>{const S=G.newState();A.equal(G.hatch(S),null);A.equal(G.buyFog(S,'fuego'),false);A.equal(G.spend(S,1e9),false);A.equal(G.spend(S,NaN),false);A.equal(S.gold,60);S.eggs=1;A.ok(G.hatch(S));S.pets.carpincho={l:8,r:0,sp:null,c:8};A.ok(G.rankPet(S,'carpincho'));A.equal(S.pets.carpincho.c,0);A.ok(G.evolvePet(S,'carpincho','manantial'));A.equal(G.evolvePet(S,'carpincho','abrazo'),false)});
test('pisos: el mundo cubre cualquier piso con región, familias y jefes',()=>{for(let f=1;f<400;f++){A.ok(G.REG[G.regOf(f)]);if(G.isBoss(f))A.ok(G.BOSSES[G.bossOf(f)])}A.equal(new Set(Array.from({length:12},(_,i)=>G.bossOf((i+1)*5))).size,12)});
