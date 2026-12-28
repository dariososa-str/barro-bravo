'use strict';
// node farmeo.js clase nivel minutos semilla -> separa farmeo efectivo (pelear y juntar) de caminata. Enemigos del nivel del personaje, equipo promedio.
// Usar con REF=nuevo. "comunes" son bajas comunes equivalentes: experiencia ganada dividida por la de una criatura común de ese nivel.
const{G,X,rng,nivel,viste}=require('./comun'),[,,cl,l,mn,se]=process.argv,L=+l,MIN=+mn||4,s=+se||1;
G.setRnd(rng(L*7+s*101+cl.charCodeAt(1)));const S=viste(nivel(cl,L),'promedio'),C=G.praderaNueva(S,'aldea'),B=X(L+s),h=C.h,M={};
for(const r of C.R)if(r.m)r.lo=L; // nivel fijo igual al del personaje, como en una zona adecuada
const zona=L<20?[0,1]:L<50?[2,3]:[3,4,5,8],R=C.R.filter(r=>r.m&&r.k==='pelea'&&!r.sub&&zona.includes(r.b));
let camina=0,cae=0,q=0,px=0,pz=0,sit=0,bajas=0;const va=()=>{const r=R.filter(r=>!r.done&&!r.live).sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z))[0];if(!r)return camina+=30;if(sit++)camina+=Math.hypot(r.x-h.x,r.z-h.z)*1.3/5.2;h.x=r.x;h.z=r.z;h.hp=Math.min(h.max,h.hp+h.max*.25)};
va();let I={x:0,z:0},n=0;while(C.t<MIN*60){if(n++%3)I={...I,rueda:false,hab:null,caldo:false,furia:false};else I=C.mon.some(m=>m.hp>0&&m.st!=='duerme'&&G.near(m,h)<30)||C.drops.some(d=>G.near(d,h)<12)?B.piensa(C,M,.6):{x:0,z:0}; // decide 10 veces por segundo
 G.praderaPaso(S,C,I,1/30);for(const e of C.ev)if(e.t==='muere')bajas++;C.ev.length=0;
 if(C.over){cae++;G.praderaRevive(S,C);camina+=30;va();continue}
 const pel=C.R.some(r=>r.live);if(Math.hypot(h.x-px,h.z-pz)>1){px=h.x;pz=h.z;if(!pel)q=0}else q++;if(!pel&&q>30||q>1200){q=0;va()}}
const H=C.t/3600,eq=C.loot.xp/(G.winXp(L)*.16/3);console.log(JSON.stringify({cl,L,s,comunesH:Math.round(eq/H),bajasH:Math.round(bajas/H),camina:+(camina/(camina+C.t)).toFixed(2),oroH:Math.round(C.loot.gold/H),objH:+(C.loot.items.length/H).toFixed(0),caeH:+(cae/H).toFixed(1),sitH:Math.round(sit/H)}));
