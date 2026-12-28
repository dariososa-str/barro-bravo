'use strict';
// Costo por paso según criaturas activas, repetibilidad y tamaño del estado que habría que enviar por red.
const zlib=require('zlib'),{G,X,rng,nivel,viste}=require('./comun');
const arma=(n,seed=3)=>{G.setRnd(rng(seed));const S=viste(nivel('mago',30),'promedio'),C=G.praderaNueva(S,'aldea');C.map.fill(1);C.agu.fill(0);C.props=[];C.doors=[];C.mon=[];C.R=[{...C.R[0],live:true,done:false,m:null}];C.ref=G.cuevaRef(S,30);C.f=30;const K=['lobo','jabali','rana','duende'];for(let i=0;i<n;i++){const a=i*2.4,r=6+Math.sqrt(i)*3;G.cuevaMon(C,K[i%4],C.h.x+Math.sin(a)*r,C.h.z+Math.cos(a)*r,0,false)}return C};
for(const n of[6,30,60,120,240]){const C=arma(n);let t=0,N=240,mx=0;for(let i=0;i<N;i++){C.h.hp=C.h.max;C.h.inv=1;const a=performance.now();G.cuevaPaso(C,{x:0,z:0},1/60);const d=performance.now()-a;t+=d;if(i>30)mx=Math.max(mx,d);C.ev.length=0}console.log('criaturas activas',n,'ms por paso',(t/N).toFixed(3),'máximo',mx.toFixed(2))}
// mismo azar y misma entrada: ¿mismo resultado? ¿y con otro paso?
const corre=(dt,T=8)=>{const C=arma(8,9);G.setRnd(rng(77));const n=Math.round(T/dt);for(let i=0;i<n;i++){const t=i*dt;C.h.hp=C.h.max;G.cuevaPaso(C,{x:Math.sin(t),z:Math.cos(t),golpe:true},dt);C.ev.length=0}return[C.h.x,C.h.z,C.kills,C.mon.reduce((a,m)=>a+Math.max(0,m.hp),0)].map(v=>+v.toFixed(3))};
console.log('60 Hz',corre(1/60),'repetido',corre(1/60),'| 30 Hz',corre(1/30),'| 144 Hz',corre(1/144));
// estado dinámico de una pelea
const R=(v)=>Math.round(v*100)/100,pq=o=>{const r={};for(const k in o){const v=o[k];if(k==='f')continue;r[k]=typeof v==='number'?R(v):v}return r};
for(const n of[8,40]){const C=arma(n,4),B=X(2),M={};let foto=0,z=0,ev=0,c=0;for(let i=0;i<300;i++){C.h.hp=C.h.max;G.cuevaPaso(C,B.piensa(C,M,.6),1/30);ev+=JSON.stringify(C.ev).length;C.ev.length=0;if(i%3===0){const s=JSON.stringify({h:pq(C.h),mon:C.mon.filter(m=>m.hp>0).map(pq),shots:C.shots.map(pq),zon:C.zon.map(z=>pq({...z,m:z.m&&z.m.i})),drops:C.drops.map(pq),mios:C.mios.map(q=>pq({...q,o:0})),areas:C.areas.map(pq)});foto+=s.length;z+=zlib.deflateRawSync(s).length;c++}}
 const min=C.mon.length*12+20;console.log('criaturas',n,'foto JSON',Math.round(foto/c),'B, comprimida',Math.round(z/c),'B; a 10 Hz',(z/c*10/1024).toFixed(1),'KB/s por invitado; sucesos',(ev/10/1024).toFixed(1),'KB/s')}
