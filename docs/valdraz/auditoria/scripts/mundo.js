'use strict';
// node mundo.js clase nivel minutos -> ritmo por hora del jugador simulado recorriendo lugares de su nivel, equipo promedio.
const{G,X,rng,nivel,viste}=require('./comun'),[,,cl,l,mn]=process.argv,L=+l,MIN=+mn||10,{CQ}=G;
G.setRnd(rng(L*7+cl.length));const S=viste(nivel(cl,L),'promedio'),C=G.praderaNueva(S,'aldea'),B=X(L),h=C.h,M={},ap=C.R.filter(r=>r.m&&r.k==='pelea'&&r.lo<=L),tope=Math.max(...ap.map(r=>r.lo)),R=ap.filter(r=>r.lo>=Math.min(L-8,tope-4));
let viaje=0,cae=0,quieto=0,px=h.x,pz=h.z,sitios=0,cuenta={eli:0,big:0,comun:0};
const va=()=>{const r=R.filter(r=>!r.done&&!r.live).sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z))[0];if(!r){viaje+=60;return}viaje+=Math.hypot(r.x-h.x,r.z-h.z)*1.3/5.2;h.x=r.x;h.z=r.z;h.hp=Math.min(h.max,h.hp+h.max*.25);sitios++};
va();while(C.t+viaje<MIN*60){const I=C.mon.some(m=>m.hp>0&&m.st!=='duerme'&&G.near(m,h)<30)||C.drops.some(d=>G.near(d,h)<12)?B.piensa(C,M,.6):{x:0,z:0};G.praderaPaso(S,C,I,1/30);
 for(const e of C.ev)if(e.t==='muere')cuenta[e.eli?'eli':e.big?'big':'comun']++;C.ev.length=0;
 if(C.over){cae++;G.praderaRevive(S,C);viaje+=30;va();continue}
 const pel=C.R.some(r=>r.live);if(Math.hypot(h.x-px,h.z-pz)>1||pel&&quieto<900){px=h.x;pz=h.z;quieto=pel?quieto+1:0}else quieto++;if(!pel&&quieto>45||quieto>1500){quieto=0;va()}}
const H=60/MIN,r=k=>C.loot.items.filter(t=>t.r===k).length*H;console.log(JSON.stringify({cl,L,enemigo:Math.max(...R.map(r=>r.niv||0)),xpH:Math.round(C.loot.xp*H),nivH:+(C.loot.xp*H/G.need(L)).toFixed(2),oroH:Math.round(C.loot.gold*H),bajasH:Math.round((cuenta.comun+cuenta.big+cuenta.eli)*H),eliH:cuenta.eli*H,bigH:cuenta.big*H,objH:C.loot.items.length*H,rar:[0,1,2,3,4].map(r),caidasH:cae*H,sitiosH:sitios*H}));
