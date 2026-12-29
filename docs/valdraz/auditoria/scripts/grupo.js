'use strict';
// node grupo.js nivel repeticiones -> el mismo jefe con 1, 2 y 4 jugadores (equipo conjunto +3). La vida del jefe todavía no crece con el grupo (etapa E en adelante)
const{G,X,rng,med,prom,CL,nivel}=require('./comun'),L=+process.argv[2]||100,N=+process.argv[3]||6;
const pj=(cl,s)=>{const S=nivel(cl,L),C=Object.values(G.SETSD(cl))[s%3][1];S.gear={arma:{...G.mkItem(L,2,'arma',cl),up:3}};for(const k in C)S.gear[k]={...G.mkItem(L,2,k,cl),k:C[k],up:3};return S};
for(const n of[1,2,4]){const T=[],J=[],D=[],V=[];let gana=0;for(let s=1;s<=N;s++){G.setRnd(rng(s*71+L));const P=Array.from({length:n},(_,i)=>pj(CL[(s+i)%5],s+i)),C=G.praderaNueva(P[0],'aldea');for(const S of P.slice(1))G.jugEntra(C,S);C.mon=[];C.map.fill(1);if(C.agu)C.agu.fill(0);C.props=[];C.doors=[];C.R=[{...C.R[0],live:true,done:false,m:null}];C.ref=G.cuevaRef(P[0],L);C.f=L;C.room=0;const m=G.cuevaMon(C,'rey',C.h.x,C.h.z+8,0,false);m.max=m.hp=Math.round(m.hp*1.3);m.atk*=1.3;
  const B=X(s),M=P.map(()=>({}));let d=0;while(!C.over&&C.t<200&&C.mon.some(m=>m.hp>0)){G.cuevaPaso(C,n>1?P.map((_,j)=>G.jugCon(C,j,()=>B.piensa(C,M[j],.6))):B.piensa(C,M[0],.6),1/30);for(const e of C.ev)if(e.t==='duele')d+=e.n/C.J[e.j||0].h.max;C.ev.length=0;C.drops=[]}
  if(!C.over&&!C.mon.some(m=>m.hp>0)){gana++;T.push(C.t)}D.push(d/n);J.push(prom(C.J.map(j=>j.loot.joyas)));V.push(C.J.filter(j=>j.loot.joyas>0).length/n)}
 console.log(JSON.stringify({jugadores:n,nivel:L,gana:gana/N,segundos:+med(T).toFixed(1),sufreCadaUno:+prom(D).toFixed(2),joyasCadaUno:+prom(J).toFixed(1),cobran:+prom(V).toFixed(2)}))}
