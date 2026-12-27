'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),dt=1/60;
const arma=(cl='guerrero',s=3)=>{G.setRnd(rng(s));const S=G.claseNueva(cl),C=G.praderaNueva(S),r=C.R.find(r=>r.k==='jefe');C.mon=[];C.R.forEach(r=>{r.m=null;r.pob=true;r.done=true});C.props=[];C.h.x=r.x;C.h.z=r.z;C.h.f.dodge=0;C.h.max=C.h.hp=1e7;return[S,C]};
const bicho=(C,k,dx,dz=0,hp=1e7)=>{const m=G.cuevaMon(C,k,C.h.x+dx,C.h.z+dz,1,false);m.st='mareo';m.t=9;m.max=m.hp=hp;return m};
const corre=(C,t,fn)=>{for(let i=0;i<t/dt;i++){G.cuevaPaso(C,{},dt);if(fn)fn()}};
const muroA=(C,m)=>{for(let d=0;d<60;d+=.1)if(G.cuevaMuro(C,m.x+d,m.z))return d;return 0};
test('física: lo liviano vuela, lo grande apenas se mueve y los jefes nada',()=>{
 const D={};for(const k of['avispa','jabali','yeti','mamut']){const[,C]=arma(),m=bicho(C,k,1.5),x=m.x;let alto=0;G.cuevaPega(C,m,1,{emp:8});corre(C,.9,()=>alto=Math.max(alto,m.ay||0));D[k]=[m.x-x,alto];A.ok(G.cuevaLibre(C,m.x,m.z,Math.min(m.r,.85)),k)}
 A.ok(D.avispa[0]>D.jabali[0]&&D.jabali[0]>D.yeti[0]&&D.yeti[0]<.6,JSON.stringify(D));A.ok(D.avispa[1]>.3);A.equal(D.yeti[1],0);A.ok(Math.abs(D.mamut[0])<.01)});
test('física: chocar contra la pared daña una vez y aturde sin encadenarse',()=>{
 const[,C]=arma(),m=bicho(C,'lobo',1.5);m.x+=muroA(C,m)-1.2;C.h.x=m.x-1.3;m.st='va';m.cd=99;const v=[];const mide=()=>{for(const e of C.ev)if(e.t==='estampa')v.push(e);C.ev=[]};
 G.cuevaPega(C,m,1,{emp:8});const hp=m.hp;corre(C,.6,mide);A.equal(v.length,1);A.ok(m.hp<hp);A.equal(m.st,'mareo');const est=m.est;G.cuevaPega(C,m,1,{emp:8});corre(C,.5,mide);A.equal(m.est,est)});
test('física: un monstruo lanzado golpea a otro',()=>{
 const[,C]=arma(),a=bicho(C,'lobo',1.4),b=bicho(C,'zorro',2.9),x=b.x;G.cuevaPega(C,a,1,{emp:8});corre(C,.7);A.ok(b.hp<b.max);A.ok(b.x>x+.3)});
test('física: los cuerpos caen al suelo, quedan en piso libre y desaparecen',()=>{
 for(const k of Object.keys(G.BICHO)){const[,C]=arma('guerrero',5),m=bicho(C,k,1.5);m.rev=1;m.hp=1;G.cuevaPega(C,m,9,{emp:8});A.ok(m.hp<=0,k);corre(C,.8);A.ok((m.ay||0)<1&&Number.isFinite(m.x+m.z+m.ay),k);A.ok(G.cuevaLibre(C,m.x,m.z,Math.min(m.r,.85)),k);corre(C,.6);A.ok(!C.mon.includes(m),k)}});
test('física: el luchador responde rápido y frena cerca',()=>{
 const[,C]=arma(),h=C.h,x=h.x,I={x:1,z:0};for(let i=0;i<6;i++)G.cuevaPaso(C,I,dt);A.ok(h.x-x>.2,'arranca');for(let i=0;i<40;i++)G.cuevaPaso(C,I,dt);const y=h.x;corre(C,.6);A.ok(h.x-y>.05&&h.x-y<.6,`frena en ${h.x-y}`);A.equal(h.ix,0)});
test('física: barriles y cajas se empujan, se lanzan y se rompen contra algo',()=>{
 for(const t of['barril','caja']){{const[,C]=arma(),h=C.h,p={k:'vasija',t,x:h.x+1,z:h.z,r:.4,room:-1,v:0};C.props=[p];const x=p.x;for(let i=0;i<30;i++)G.cuevaPaso(C,{x:1,z:0},dt);A.ok(p.x>x+.5&&!p.rota,t)}
  {const[,C]=arma(),h=C.h,p={k:'vasija',t,x:h.x+1,z:h.z,r:.4,room:-1,v:0},m=bicho(C,'lobo',2.8);C.props=[p];G.fisObjeto(C,p,Math.PI/2,11);corre(C,.8);A.ok(p.rota,t);A.ok(m.hp<m.max,t)}
  {const[,C]=arma(),h=C.h,p={k:'vasija',t,x:h.x+1,z:h.z,r:.4,room:-1,v:0};p.x+=muroA(C,p)-1.2;C.props=[p];G.fisObjeto(C,p,Math.PI/2,11);corre(C,.8);A.ok(p.rota,t+' en la pared')}}
 {const[,C]=arma(),p={k:'vasija',t:'barril',x:C.h.x+1,z:C.h.z,r:.4,room:-1,v:0};C.props=[p];G.fisObjeto(C,p,0,1);corre(C,1);A.ok(!p.rota);G.fisObjeto(C,p,0,1);A.ok(p.rota,'no absorbe golpes para siempre')}
 G.setRnd()});
