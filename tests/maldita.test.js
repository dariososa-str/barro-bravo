'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),{BICHO,CQ}=G,CL=Object.keys(G.CLASE);
const heroe=(cl,l=34)=>{G.setRnd(rng(5));const S=G.claseNueva(cl);while(S.lvl<l)G.gainXp(S,G.need(S.lvl));S.pend=0;return S};
const arma=cl=>Object.keys(G.ARMAC[cl]).find(k=>G.UNI[k]==='maldita'),conj=cl=>Object.keys(G.SETSD(cl)).find(k=>G.UNI[k]==='maldita');
const claro=S=>{const C=G.cuevaNueva(S,1,G.CASTILLO);C.mon=[];C.traps=[];C.props=C.props.filter(p=>p.k!=='lumbre');C.lum=[];C.R.forEach(r=>{r.done=true;r.live=false});C.h.hp=C.h.max=1e9;C.h.f.dodge=C.h.f.block=0;return C};
const pone=(C,k,dx=1.6,dz=0)=>{const m=G.cuevaMon(C,k,C.h.x+dx,C.h.z+dz,0,false);m.st='va';m.max=m.hp=1e9;return m};
const corre=(C,s,I={},f)=>{for(let i=0;i<s*60&&!C.over;i++){G.cuevaPaso(C,I,1/60);if(f)f();C.ev=[]}};

const viste=(S,cl)=>{for(const s of['cabeza','torso','manos','pies'])S.gear[s]={...G.mkItem(34,2,s,cl),k:conj(cl)}};
const trono=(S,s)=>{S.pra.s=s;const C=G.praderaNueva(S),r=C.R.find(r=>r.id==='tronoroto'),h=C.h;C.mon=[];C.R.forEach(q=>{q.pob=true;q.done=q!==r});h.x=r.x+3;h.z=r.z;const j=G.cuevaMon(C,'reymuerto',r.x,r.z,r.i,false);r.live=true;j.st='va';return{C,r,h,j}};

test('maldita: criaturas propias y sus lugares en todos los mundos',()=>{
 const l=G.criaDe(8).map(x=>x[0]);A.ok(l.length>=13);for(const k of l)A.deepEqual([...BICHO[k].b],[8],k);
 for(let s=1;s<=24;s++){const W=G.praMundo(s*911);for(const id of['tronoroto','subcondesa','castillo']){const r=W.L.find(r=>r.id===id);A.ok(r,s+' '+id);A.equal(r.b,8,s+' '+id)}}});
test('maldita: el Rey levanta tumbas, sus soldados lo protegen y a media vida es un espectro',()=>{
 for(const s of[911,1822,2733]){const S=heroe('guerrero'),{C,r,h,j}=trono(S,s);let tum=0,sol=0,mu=0,esp=0,pega=0;
  const mira=()=>{sol=Math.max(sol,C.mon.filter(m=>m.k==='soldado'&&m.hp>0).length);if(j.st==='espectro')esp++;else A.ok(G.cuevaLibre(C,j.x,j.z,.2),j.st);for(const e of C.ev){if(e.t==='tumba')tum++;if(e.t==='muda')mu++;if(e.t==='duele')pega++}h.hp=h.max;h.x=Math.min(r.x+8,Math.max(r.x-8,h.x));A.ok(Math.hypot(j.x-r.x,j.z-r.z)<17,'lejos '+j.st)};
  corre(C,40,{},mira);A.ok(tum>3&&sol>2&&sol<8&&pega>2,[tum,sol,pega]+'');A.equal(mu,0);
  const da=()=>{const a=j.hp;G.cuevaPega(C,j,1,{fijo:1});return a-j.hp};j.st='va';C.mon=[j];h.f.crit=0;let sin=0,con=0;for(let i=0;i<40;i++)sin+=da();G.cuevaMon(C,'soldado',h.x+3,h.z,r.i,false);for(let i=0;i<40;i++)con+=da();A.ok(con<sin*.65&&con>sin*.35,con/sin+'');
  j.hp=j.max*.49;corre(C,40,{},mira);A.equal(mu,1);A.equal(j.forma,'reyespectro');A.ok(esp>10);j.st='va';j.hp=1;C.mon=[j];for(let i=0;i<9&&j.hp>0;i++)G.cuevaPega(C,j,9);A.ok(j.hp<=0);A.ok(C.ev.some(e=>e.t==='jefeCae'))}});
test('maldita: el vampiro se cura al morder, la armadura se rearma una vez y la gárgola de piedra aguanta',()=>{
 {const S=heroe('guerrero'),C=claro(S),m=pone(C,'vampiro',1);m.hp=m.max/2;C.h.inv=0;G.cuevaDuele(C,5,m.x,m.z,{m});A.ok(m.hp>m.max/2)}
 {const S=heroe('guerrero'),C=claro(S),m=pone(C,'armadura');m.hp=1;G.cuevaPega(C,m,9);A.ok(m.hp>0);m.st='va';m.hp=1;G.cuevaPega(C,m,9);A.ok(m.hp<=0)}
 {const S=heroe('guerrero'),C=claro(S),m=pone(C,'gargola');C.h.f.crit=0;const da=()=>{let n=0;for(let i=0;i<30;i++){const a=m.hp;G.cuevaPega(C,m,1,{fijo:1});n+=a-m.hp}return n},a=da();m.duro=C.t+9;A.ok(da()<a*.35)}});
test('sangre: el sangrado hace daño, cura y se corta solo',()=>{const S=heroe('guerrero'),C=claro(S),h=C.h,m=pone(C,'erizo',5);m.cd=1e9;m.st='mareo';m.t=99;h.hp=h.max*.5;G.malditaSangra(C,m,9);A.equal(m.san,G.SANMAX);const v=h.hp;corre(C,3);A.ok(m.hp<m.max);A.ok(h.hp>=v);corre(C,3);A.equal(m.san,0);const q=m.hp;corre(C,2);A.equal(m.hp,q)});
test('sangre: las cinco armas hacen sangrar y cada una tiene lo suyo',()=>{for(const cl of CL){const S=heroe(cl);S.gear.arma={...G.mkItem(34,3,'arma',cl),k:arma(cl),e:null};A.ok(!G.hero(S).M.sangre);const C=claro(S),h=C.h,m=pone(C,'erizo',2),v={},mios=new Set();let max=0,san=0;
  corre(C,7,{golpe:true,aim:Math.PI/2},()=>{for(const e of C.ev)v[e.t]=(v[e.t]||0)+1;for(const s of C.mios)mios.add(s.k);max=Math.max(max,C.mios.length);san=Math.max(san,m.san||0);m.x=h.x+2;m.z=h.z;m.cd=1e9;m.st='va';h.hp=Math.min(h.hp,h.max*.5)});
  A.ok(san>1&&v.quema>2,cl);A.ok(max<40,cl);if(cl==='guerrero')A.ok(mios.has('medialuna'));if(cl==='mago')A.ok(mios.has('sangria')&&v.bebe>0);if(cl==='arquero')A.ok(mios.has('murcielin'));if(cl==='nigromante')A.ok(C.siervos.some(s=>s.k==='murcisangre'));if(cl==='asesina')A.ok(v.desangra>0);
  C.mon=[];corre(C,3);A.equal(C.mios.length,0,cl)}});
test('bandada: rodar con el conjunto atraviesa, muerde y termina en piso libre',()=>{for(const cl of CL){const S=heroe(cl);A.ok(conj(cl),cl);viste(S,cl);A.equal(G.hero(S).M.sangre,1);A.match(G.modTxt({sangre:1}),/murci|bandada/);const C=claro(S),h=C.h,m=pone(C,'erizo',1.5);m.cd=1e9;m.st='mareo';m.t=9;const x=h.x;corre(C,.05,{rueda:true,x:1,z:0});A.ok(h.murci>0,cl);corre(C,.6,{x:1,z:0});A.ok(!(h.murci>0));A.ok(m.hp<m.max&&m.san>0,cl);A.ok(h.x>x+2,cl);A.ok(G.cuevaLibre(C,h.x,h.z,.2))}});
test('maldita: armas y conjunto únicos solo salen ahí',()=>{for(const cl of CL){const S=heroe(cl),C=claro(S);for(let i=0;i<80;i++)A.ok(!G.UNI[G.mkItem(34,3,undefined,cl).k]);C.drops=[];G.malditaBotin(C,{k:'reymuerto',x:C.h.x,z:C.h.z},true);for(let i=0;i<20;i++)G.malditaBotin(C,{k:'conde',x:C.h.x,z:C.h.z});const l=C.drops.map(d=>d.n.k);A.ok(l.includes(arma(cl)));A.ok(l.every(k=>G.UNI[k]==='maldita'))}});
test('castillo: cada palanca está al alcance sin abrir nada y abre lo suyo; hay pasadizos y cuadros',()=>{const S=heroe('guerrero'),B=require('./explorador')(G);let sec=0,cua=0,rej=0;for(let s=1;s<=30;s++){G.setRnd(rng(s));const C=G.cuevaNueva(S,1,G.CASTILLO);A.equal(C.tema.id,'castillo');A.ok(C.mon.some(m=>m.k==='conde'));const D=B.ruta(C,C.h.x,C.h.z),en=p=>D[Math.floor(p.z/CQ)*C.n+Math.floor(p.x/CQ)];
  const pal=C.lum.filter(p=>p.k==='palanca'),pu=C.doors.filter(d=>d.pal!==undefined);cua+=C.lum.filter(p=>p.k==='cuadro').length;sec+=C.doors.filter(d=>d.falsa).length;rej+=pu.length;
  for(const d of pu){A.ok(d.pal<4,s+' color');A.ok(d.shut);A.equal(pal.filter(p=>p.pal===d.pal).length,1,s+' palanca '+d.pal)}
  for(const p of pal){A.ok(en(p)>=0,s+' palanca lejos');A.ok(G.cuevaLibre(C,p.x,p.z,.2));G.malditaToca(C,p);A.ok(pu.every(d=>d.pal!==p.pal||!d.shut))}
  const E=B.ruta(C,C.h.x,C.h.z);for(const r of C.R)if(!['secreto','jefe'].includes(r.k))A.ok(E[Math.floor(r.z/CQ)*C.n+Math.floor(r.x/CQ)]>=0,s+' sin paso a '+r.k)}
 A.ok(sec>60&&cua>200&&rej>60,[sec,cua,rej]+'')});
test('castillo: los cuadros miran, tiran y se rompen a golpes',()=>{const S=heroe('guerrero'),C=claro(S),h=C.h,p={k:'cuadro',x:h.x,z:h.z-3,r:.5,v:0,mira:0,cd:0,on:0,room:0};C.props.push(p);C.lum.push(p);let tiro=0;corre(C,4,{},()=>{tiro=Math.max(tiro,C.shots.filter(s=>s.ob==='mirada').length)});A.ok(tiro>0);p.z=h.z-1.3;corre(C,1.2,{golpe:true,aim:Math.PI});A.ok(p.rota);const n=C.shots.length;corre(C,4);A.equal(C.shots.length,0,n+'')});
test('castillo: la llave de la corona lo abre y se vuelve junto a su puerta',()=>{const S=heroe('asesina');S.pra.s=77;const C=G.praderaNueva(S),h=C.h,b=C.props.find(p=>p.bov==='castillo');C.cerca=b;const o=G.hisVence(S,C,10,h.x,h.z);A.ok(o.llave&&o.esencia);A.deepEqual({...G.praderaUsa(S,C)},{boveda:'castillo'});const D=G.praderaNueva(S,'castillo'),r=D.R.find(r=>r.id==='castillo');A.ok(Math.hypot(D.h.x-r.x,D.h.z-r.z)<12)});
