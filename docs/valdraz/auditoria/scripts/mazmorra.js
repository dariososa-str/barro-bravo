'use strict';
// node mazmorra.js clase nivel profundidad -> una mazmorra completa del jugador simulado, equipo promedio.
const{G,X,rng,nivel,viste}=require('./comun'),[,,cl,l,p]=process.argv,L=+l,d=+p||3;
for(let s=1;s<=2;s++){G.setRnd(rng(L*11+s));const S=viste(nivel(cl,L),'promedio');S.cue=d-1;const xp0=S.xp,C=G.cuevaNueva(S,d),o=X(s).juega(C,.6,1200),L0={...C.loot},it=C.loot.items.length,xp=(C.loot.xp+(o.over==='fin'?G.winXp(C.f)*2:0))*(o.over==='caida'?.8:1);
console.log(JSON.stringify({cl,L,d,f:C.f,fin:o.over||'tiempo',min:+(o.t/60).toFixed(1),xp:Math.round(xp),niv:+(xp/G.need(L)).toFixed(2),oro:Math.round(L0.gold),obj:it,rar:[0,1,2,3,4].map(r=>C.loot.items.filter(t=>t.r===r).length)}))}
