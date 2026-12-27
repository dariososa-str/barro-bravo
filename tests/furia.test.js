'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),dt=1/60;
const arma=(cl,s=3)=>{G.setRnd(rng(s));const S=G.claseNueva(cl),C=G.praderaNueva(S),r=C.R.find(r=>r.k==='jefe');C.mon=[];C.R.forEach(r=>{r.m=null;r.pob=true;r.done=true});C.props=[];C.h.x=r.x;C.h.z=r.z;C.h.f.dodge=0;C.h.max=1e6;C.h.hp=5e5;C.h.rage=100;return C};
const pone=(C,k,x,z)=>{const m=G.cuevaMon(C,k,C.h.x+x,C.h.z+z,1,false);m.st='mareo';m.t=60;m.max=m.hp=1e8;return m};
test('furia: cada clase tiene la suya, golpea alrededor y no se recarga sola',()=>{
 const D={};for(const cl in G.CLASE){A.ok(G.FURIA[cl].n&&G.FURIA[cl].d);const C=arma(cl),h=C.h,l=[[2,0],[-2.5,.5],[0,3],[.5,-3]].map(([x,z])=>pone(C,'zorro',x,z));h.dir=Math.PI/2;G.cuevaPaso(C,{furia:true},dt);A.equal(C.fur.k,cl);A.equal(G.cuevaFuria(C),false,'no se encima');
  for(let i=0;i<60*5;i++)G.cuevaPaso(C,{},dt);A.equal(C.fur,null,cl);A.equal(h.st,'libre');A.ok(h.rage<30,`${cl}: ${h.rage}`);A.ok(l.filter(m=>m.hp<m.max).length>=3,cl);D[cl]=l.reduce((a,m)=>a+m.max-m.hp,0)/h.f.atk;A.ok(G.cuevaLibre(C,h.x,h.z,h.r))}
 const v=Object.values(D);A.ok(Math.max(...v)/Math.min(...v)<3.5,JSON.stringify(D));console.log('dano '+JSON.stringify(D))});
test('furia: rasgos de cada una',()=>{
 {const C=arma('mago'),a=pone(C,'lobo',5,2),b=pone(C,'mamut',5,-2),x=b.x;C.fur=null;const d=()=>Math.hypot(a.x-C.fur.x,a.z-C.fur.z);G.cuevaPaso(C,{furia:true,pun:{x:C.h.x+3,z:C.h.z}},dt);const d0=d();for(let i=0;i<60;i++)G.cuevaPaso(C,{},dt);A.ok(d()<d0-.8,'arrastra');A.equal(b.x,x,'al jefe no')}
 {const C=arma('nigromante');for(const x of[2,3,4])pone(C,'lobo',x,0);const v=C.h.hp;G.cuevaPaso(C,{furia:true},dt);for(let i=0;i<270;i++)G.cuevaPaso(C,{},dt);A.ok(C.h.hp>v)}
 {const C=arma('asesina');A.equal(G.cuevaFuria(C),false);A.equal(C.h.rage,100,'sin enemigos no se gasta')}
 {const C=arma('arquero'),h=C.h,x=h.x;pone(C,'lobo',4,0);G.cuevaPaso(C,{furia:true},dt);for(let i=0;i<30;i++)G.cuevaPaso(C,{x:-1,z:0},dt);A.ok(h.x<x-1,'se mueve mientras dispara')}G.setRnd()});
