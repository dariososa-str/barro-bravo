'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),X=require('./explorador')(G,rng(5)),CL=Object.keys(G.CLASE);
const heroe=(cl,lvl=1,r=1)=>{const S=G.claseNueva(cl);while(S.lvl<lvl)G.gainXp(S,G.need(S.lvl));while(S.pend)G.take(S,G.choices(S)[S.pend%3]);if(lvl>1){for(let i=0;i<24;i++)S.bag.push(G.mkItem(lvl,r,undefined,cl));G.wearBest(S);S.bag=[]}return S};
const campo=(cl,lvl)=>{const S=heroe(cl,lvl),C=G.praderaNueva(S);C.mon=[];return[S,C]};
const pasa=(C,t,I={})=>{for(let i=0;i<t*60;i++)G.cuevaPaso(C,I,1/60)};

test('clases: cada una tiene 6 hechizos, 4 armas, 3 conjuntos de iniciación, uno por especialización y 4 únicos, y hay 20 alas y 20 pasivas',()=>{
 for(const c of CL){A.equal(G.hechDe(c).length,6);A.equal(Object.keys(G.ARMAC[c]).length,8);A.equal(Object.keys(G.SETSD(c)).length,7+G.especDe(c).length)}A.equal(Object.keys(G.ALA).length,20);A.equal(Object.keys(G.PASIVA).length,20);
 for(const t of[G.PASIVA,G.ALA])for(const k in t)for(const m in t[k][1])A.ok(G.MTXT[m],m);for(const k in G.CONJ)for(const o of G.CONJ[k].slice(3,5))for(const m in o)A.ok(G.MTXT[m],m);
 for(const k in G.HECH)for(let r=1;r<=5;r++)A.doesNotMatch(G.HECH[k].d(G.HECH[k].v(r)),/undefined|NaN/,k)});
test('clases: el botín solo es de tu clase',()=>{G.setRnd(rng(1));for(const c of CL)for(let i=0;i<300;i++){const t=G.mkItem(5,i%5,undefined,c);A.equal(G.KCL[t.k],c);A.ok(!G.UNI[t.k]);A.ok(t.s!=='escudo'&&t.s!=='alas');A.ok(G.iname(t)&&G.ipow(t)>0);if(t.r===4)A.equal(G.HECH[G.LEG[t.p].h].cl,c)}G.setRnd()});
test('clases: los hechizos se aprenden por nivel y todos hacen algo sin romper números',()=>{G.setRnd(rng(2));
 for(const c of CL){A.equal(Object.keys(heroe(c,1).hz).length,1);A.equal(Object.keys(heroe(c,16).hz).length,6);
  for(const k of G.hechDe(c)){const[S,C]=campo(c,20),h=C.h;S.hz[k]=5;h.f=G.hero(S);h.f.dodge=0;h.hp=Math.round(h.max*.5);h.dir=0;const l=[2.2,3].map(z=>{const m=G.cuevaMon(C,'babosa',h.x,h.z+z,1,false);m.st='mareo';m.t=99;m.atk=0;m.hp=m.max=1e7;return m}),v=h.hp;C.tumbas.push({x:h.x,z:h.z+2,t:5});
   A.ok(G.claseHabil(C,k,{}),k);A.equal(G.claseHabil(C,k,{}),false,k);pasa(C,k==='trampa'?.1:4.5);if(k==='trampa'){C.areas[0].x=l[0].x;C.areas[0].z=l[0].z;pasa(C,.6)}
   if(['humo','veneno'].includes(k)){h.st='libre';A.ok(k==='humo'?h.cd.humo>0:h.filo>0)}else A.ok(l.some(m=>m.hp<m.max)||h.sh>0||h.red>0||h.espejo>=0&&k==='muro'||h.hp>v||h.buff>0,`${k} no hace nada`);
   A.ok(Number.isFinite(h.hp+h.x+h.z+l[0].hp),k);A.ok(G.cuevaLibre(C,h.x,h.z,.3),k);A.equal(h.st,'libre',k)}}G.setRnd()});
test('clases: el golpe normal alcanza a su distancia',()=>{G.setRnd(rng(3));for(const c of CL){const[,C]=campo(c,5),h=C.h,z=G.CLASE[c].lejos?7:1.8,m=G.cuevaMon(C,'babosa',h.x,h.z-z,1,false);m.st='mareo';m.t=99;m.hp=m.max=1e7;pasa(C,2,{golpe:true,aim:Math.PI});A.ok(m.hp<m.max,c)}G.setRnd()});
test('clases: esconderse y los aliados desvían los ataques',()=>{G.setRnd(rng(4));const[,C]=campo('asesina',16),h=C.h,m=G.cuevaMon(C,'babosa',h.x+3,h.z,1,false);m.st='va';A.equal(G.claseBlanco(C,m),h);G.claseHabil(C,'humo',{});A.ok(G.claseBlanco(C,m).fant);G.cuevaPega(C,m,.01);A.equal(h.oculto,0);A.equal(G.claseBlanco(C,m),h);G.claseHabil(C,'senuelo',{});A.equal(G.claseBlanco(C,m).k,'senuelo');
 const[,D]=campo('nigromante',16);G.claseHabil(D,'esqueletos',{});const e=D.siervos[0],v=e.hp;G.cuevaDanoAliado(D,e,D.ref.atk);A.ok(e.hp<v);A.ok(D.siervos.length>=2);pasa(D,25);A.equal(D.siervos.length,0);G.setRnd()});
test('clases: conjuntos, alas y legendarios se notan',()=>{const S=heroe('mago',10),b=G.hero(S);S.gear={};const n=G.hero(S),k=Object.keys(G.SETSD('mago'))[0];for(const s of['cabeza','torso','manos','pies'])S.gear[s]={...G.mkItem(10,0,s,'mago'),k};const c=G.hero(S);A.ok(c.M.cdr>n.M.cdr+.15);
 S.gear.alas={i:999,s:'alas',k:'cristal',r:3,l:1,c:0,a:[],e:null,p:null};A.ok(G.hero(S).M.area>c.M.area+.1);S.gear.arma={...G.mkItem(10,4,'arma','mago'),p:'h_bola'};A.equal(G.hero(S).pot.bola,1);A.ok(b.max>0)});
test('clases: la partida se guarda completa y resiste datos rotos',()=>{G.setRnd(rng(6));for(const c of CL){const S=heroe(c,18,4);S.gear.alas={i:999,s:'alas',k:'fenix',r:3,l:1,c:0,a:[],e:null,p:null};S.pas.vigor=3;const Z=G.clean(JSON.parse(JSON.stringify(S)));for(const k of['cl','hz','pas'])A.deepEqual(JSON.parse(JSON.stringify(Z[k])),JSON.parse(JSON.stringify(S[k])),k);A.equal(Z.gear.alas.k,'fenix');A.equal(G.hero(Z).max,G.hero(S).max);
  const R=G.clean({...JSON.parse(JSON.stringify(S)),hz:{bola:99,x:3},pas:'no',gear:{arma:{s:'arma',k:'nada'}}});A.ok(Object.values(R.hz).every(v=>v<=5));A.ok(G.hero(R).max>0)}
 A.equal(G.clean({...G.newState(),cl:'constructor'}).cl,null);G.setRnd()});
test('clases: subir de nivel ofrece un hechizo y pasivas, y el tope se respeta',()=>{G.setRnd(rng(8));const S=G.claseNueva('arquero');for(let i=0;i<250;i++){S.pend=1;const o=G.choices(S);A.equal(o.length,3);G.take(S,o[i%3])}A.ok(Object.values(S.hz).every(v=>v<=5)&&Object.values(S.pas).every(v=>v<=5));A.equal(S.pend,0);G.setRnd()});
for(const c of CL)test(`clases: el bot juega cueva y Pradera con ${c}`,()=>{let ok=0;for(let s=1;s<=3;s++){G.setRnd(rng(s*7));const S=heroe(c,6),C=G.cuevaNueva(S,1),r=X.juega(C,.7);A.ok(r.over,'sin final');A.equal(r.bad,0);if(r.over==='fin')ok++;
  const T=heroe(c,6),P=G.praderaNueva(T),R=P.R.filter(r=>r.k==='pelea'&&r.lo<=6)[s],M={};P.h.x=R.x;P.h.z=R.z;while(!P.over&&!R.done&&P.t<200){G.praderaPaso(T,P,X.piensa(P,M,.7),1/30);P.ev.length=0;A.ok(G.cuevaLibre(P,P.h.x,P.h.z,.2));A.ok(Number.isFinite(P.h.hp))}if(R.done)ok++}G.setRnd();A.ok(ok>=3,`${ok} de 6`)});
