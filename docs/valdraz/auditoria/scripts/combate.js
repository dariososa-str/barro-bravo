'use strict';
// node combate.js clase peleas [nivel] -> una línea JSON por nivel y equipo. Enemigos del MISMO nivel que el personaje.
const{G,X,rng,NIV,med,prom,nivel,viste}=require('./comun'),cl=process.argv[2],N=+process.argv[3]||10;
const MANADA=['lobo','jabali','esqueleto','arana']; // cuatro comunes de cuerpo a cuerpo
function pelea(S,L,ks,seed,max){G.setRnd(rng(seed));const C=G.praderaNueva(S,'aldea'),h=C.h,x0=h.x,z0=h.z;C.mon=[];C.map.fill(1);if(C.agu)C.agu.fill(0);C.props=[];C.doors=[];C.drops=[];C.R=[{...C.R[0],live:true,done:false,m:null}];C.ref=G.cuevaRef(S,L);C.f=L;C.room=0;h.hp=h.max;
 // la manada deja espacio al luchador en un campo abierto
 ks.forEach((k,i)=>{const a=i/ks.length*6.28,m=G.cuevaMon(C,k,x0+Math.sin(a)*8,z0+Math.cos(a)*8,0,false);m.t=.1});const vida=C.mon.reduce((s,m)=>s+m.max,0),B=X(seed),M={};let dano=0,cura=0;
 while(!C.over&&C.t<max&&C.mon.some(m=>m.hp>0)){if(C.pick){C.pick=null;continue}G.cuevaPaso(C,B.piensa(C,M,.6),1/30);for(const e of C.ev){if(e.t==='duele')dano+=e.n;if(e.t==='cura')cura+=e.n}C.ev.length=0;C.drops=[]}
 return{g:!C.over&&!C.mon.some(m=>m.hp>0),t:C.t,dano:dano/h.max,cura:cura/h.max,dps:vida/C.t}}
for(const L of process.argv[4]?[+process.argv[4]]:NIV)for(const q of process.env.EQ?[process.env.EQ]:['basico','promedio','optimo']){const u=[],m=[],j=[];let f;for(let s=1;s<=N;s++){G.setRnd(rng(s*97+L));const S=viste(nivel(cl,L),q);f=G.hero(S);u.push(pelea(S,L,['lobo'],s,60));m.push(pelea(S,L,MANADA,s+500,90));j.push(pelea(S,L,['rey'],s+900,300))}
 const o=(a)=>({gana:prom(a.map(x=>+x.g)),t:+med(a.filter(x=>x.g).map(x=>x.t)).toFixed(1),dano:+prom(a.map(x=>x.dano)).toFixed(2),cura:+prom(a.map(x=>x.cura)).toFixed(2)});
 const ref=G.cuevaRef({his:{d:0}},L);console.log(JSON.stringify({cl,L,q,vida:f.max,atk:Math.round(f.atk),def:Math.round(f.def),mit:+(1-G.mit({lvl:L},f)).toFixed(2),crit:+f.crit.toFixed(2),lobo:o(u),manada:o(m),rey:o(j)}))}
