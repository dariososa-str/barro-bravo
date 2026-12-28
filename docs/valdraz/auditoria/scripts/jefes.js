'use strict';
// node jefes.js clase repeticiones [equipo] -> cada jefe de la historia a su nivel, contra un personaje de ese nivel. Campo abierto, sin ayuda.
const{G,X,rng,med,prom,nivel,viste}=require('./comun'),[,,cl,n,eq]=process.argv,N=+n||3,o={},du=j=>(G.LUGAR.find(l=>l.id===j.l)||{}).dur||1.3; // refuerzo de cada guarida
for(const j of G.JEFES){const r=[];for(let s=1;s<=N;s++){G.setRnd(rng(s*131+j.lv));const S=viste(nivel(cl,j.lv),eq||'promedio'),C=G.praderaNueva(S,'aldea'),h=C.h;C.mon=[];C.map.fill(1);if(C.agu)C.agu.fill(0);C.props=[];C.doors=[];C.R=[{...C.R[0],live:true,done:false,m:null}];C.ref=G.cuevaRef(S,j.lv);C.f=j.lv;C.room=0;
 const m=G.cuevaMon(C,j.k,h.x,h.z+8,0,false);m.max=m.hp=Math.round(m.hp*du(j));m.atk*=du(j);const B=X(s),M={};while(!C.over&&C.t<240&&C.mon.some(m=>m.hp>0)){if(C.pick){C.pick=null;continue}G.cuevaPaso(C,B.piensa(C,M,.6),1/30);C.ev.length=0;C.drops=[]}
 r.push({g:+(!C.over&&!C.mon.some(m=>m.hp>0)),t:C.t})}o[j.k]=[j.lv,+prom(r.map(x=>x.g)).toFixed(2),Math.round(med(r.map(x=>x.t)))]}
console.log(JSON.stringify({cl,o}));
