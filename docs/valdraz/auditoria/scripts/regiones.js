'use strict';
// node regiones.js clase nivel minutos semilla [equipo] -> farmeo en lugares reales del nivel del personaje (etapa C). Una línea JSON.
// fuera: caídas ante criaturas de más de 5 niveles por encima (entró a una región vecina).
// caenH, rarC: objetos que cayeron, los haya juntado o no (el simulador se va antes de juntarlos todos); objH, rar: los que juntó.
// comunesH: bajas comunes equivalentes por hora efectiva. caeH: caídas por hora efectiva. mata: qué lo derribó.
const{G,X,rng,nivel,viste}=require('./comun'),[,,cl,l,mn,se,eq]=process.argv,L=+l,MIN=+mn||3,s=+se||1;
G.setRnd(rng(L*7+s*101+cl.charCodeAt(1)));const S=viste(nivel(cl,L),eq||'promedio'),C=G.praderaNueva(S,'aldea'),B=X(L+s),h=C.h,M={},mata={};
const T=C.R.filter(r=>r.m&&r.k==='pelea'&&!r.sub),R=[...T].sort((a,b)=>Math.abs(a.lo-L)-Math.abs(b.lo-L)||a.i-b.i).slice(0,26);
const todo=C.props; // para medir rápido solo existen los objetos cercanos al lugar
const TINO=+process.env.TINO||.6; // qué tan seguido esquiva un ataque avisado
let camina=0,cae=0,q=0,px=0,pz=0,sit=0,bajas=0,sufre=0;const va=()=>{const r=R.filter(r=>!r.done&&!r.live).sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z))[0];if(!r)return camina+=30;if(sit++)camina+=Math.hypot(r.x-h.x,r.z-h.z)*1.3/5.2;h.x=r.x;h.z=r.z;C.props=todo.filter(p=>p.k==='totem'||Math.abs(p.x-r.x)<60&&Math.abs(p.z-r.z)<60);h.hp=Math.min(h.max,h.hp+h.max*.25)};
va();const caen=new Map();let I={x:0,z:0},n=0,ult='',lv=0,fuera=0;while(C.t<MIN*60){if(n++%3)I={...I,rueda:false,hab:null,caldo:false,furia:false};else I=C.mon.some(m=>m.hp>0&&m.st!=='duerme'&&G.near(m,h)<30)||C.drops.some(d=>G.near(d,h)<12)?B.piensa(C,M,TINO):{x:0,z:0};
 G.praderaPaso(S,C,I,1/30);for(const e of C.ev){if(e.t==='muere')bajas++;if(e.t==='duele')sufre+=e.n/h.max}C.ev.length=0;for(const d of C.drops)if(d.k==='objeto')caen.set(d.n.i,d.n);
 const c=C.mon.filter(m=>m.hp>0&&m.st!=='duerme').sort((a,b)=>G.near(a,h)-G.near(b,h))[0];if(c){ult=c.k+(c.eli?'*':'');lv=c.lvl}
 if(C.over){cae++;if(lv>L+5)fuera++;mata[ult]=(mata[ult]||0)+1;G.praderaRevive(S,C);camina+=30;va();continue}
 const pel=C.R.some(r=>r.live);if(Math.hypot(h.x-px,h.z-pz)>1){px=h.x;pz=h.z;if(!pel)q=0}else q++;if(!pel&&q>30||q>1200){q=0;va()}}
const H=C.t/3600,ref=G.winXp(L)*.16/3;console.log(JSON.stringify({cl,L,s,z:G.BIOMA[R[0].b].n,comunesH:Math.round(C.loot.xp/ref/H),bajasH:Math.round(bajas/H),min:+(C.t/60).toFixed(2),cae,fuera,caeH:+(cae/H).toFixed(1),sufreMin:+(sufre/H/60).toFixed(2),camina:+(camina/(camina+C.t)).toFixed(2),oroH:Math.round(C.loot.gold/H),joyasH:Math.round((C.loot.joyas||0)/H),guardH:+(C.loot.guard.reduce((a,b)=>a+b,0)/H).toFixed(2),rar:[0,1,2,3,4].map(r=>C.loot.items.filter(t=>t.r===r).length),difN:+(C.loot.items.reduce((a,t)=>a+t.l-L,0)/(C.loot.items.length||1)).toFixed(1),recH:Math.round(Object.entries(C.rec).filter(x=>x[0][0]==='c').reduce((a,x)=>a+x[1],0)/H),raroH:Math.round(Object.entries(C.rec).filter(x=>x[0][0]==='r').reduce((a,x)=>a+x[1],0)/H),objH:Math.round(C.loot.items.length/H),caenH:Math.round(caen.size/H),rarC:[0,1,2,3,4].map(r=>[...caen.values()].filter(t=>t.r===r).length),mata}));
