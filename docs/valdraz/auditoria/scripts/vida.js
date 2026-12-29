'use strict';
// node vida.js [semillas] [hasta: 0, 3 o 5] -> vida del equipo del nivel 1 al 200 en las 60 horas de la curva, sin combate (etapa D.2)
// Usa las reglas reales de botín, valoración, mejora y mochila. Los ritmos (RIT) son de una persona: la mitad de lo medido con regiones.js (supuesto).
// OBJH=39 es lo que juntaba el bot; en realidad caen de 61 a 106 por hora (D.3). Para tiempos de conjuntos y mejoras usar mejoras.js
const{G,rng,CL,med,prom}=require('./comun'),N=+process.argv[2]||3,HASTA=process.argv[3]===undefined?3:+process.argv[3];
let RN=Math.random;const OBJH=+process.env.OBJH||39,JOYH=+process.env.JOYH||30,RAR=(process.env.RAR||'5,58,22,14,1').split(',').map(Number),ORO=[[1,1500],[20,8000],[50,18000],[100,30000],[140,47000],[200,50000]];
const oroH=l=>{const i=Math.max(1,ORO.findIndex(r=>r[0]>=l)),a=ORO[i-1],b=ORO[i];return a[1]+(b[1]-a[1])*(l-a[0])/(b[0]-a[0])},rar=()=>{let x=RN()*RAR.reduce((a,b)=>a+b,0);for(let r=0;r<5;r++)if((x-=RAR[r])<=0)return r;return 1};
const TR=[[1,20],[20,50],[50,100],[100,150],[150,200]],tr=l=>TR.findIndex(t=>l<t[1]),R=TR.map(()=>({h:0,obj:0,util:0,rel:0,llena:0,vida:[],vidaN:[],up3:[],val:0,n:0,joy:0,oro:0,gJ:0,gO:0,sets:0}));
for(const cl of CL)for(let s=1;s<=N;s++){const az=rng(s*53+cl.length);RN=az;G.setRnd(az);const S=G.claseNueva(cl),puesta={};let t=0;for(const k in S.gear)puesta[k]=[0,1];
 const nota=()=>G.rateGear(S,S.gear);
 for(let l=1;l<200;l++){const q=R[tr(l)],min=G.minNivel(l);q.h+=min/60;const j=JOYH*G.joyNivel(l)*min/60,o=oroH(l)*min/60;S.joyas+=j;S.gold+=o;q.joy+=j;q.oro+=o;
  const n=Math.floor(OBJH*min/60+az());for(let i=0;i<n;i++){t+=min/60/n;q.obj++;const c=G.claseBotin(cl),x=G.mkItem(Math.max(1,l+G.ri(-3,3)),rar(),undefined,c);S.bag.push(x)
   // se prueba lo que ya se puede usar
   ;for(const y of S.bag.filter(y=>G.puede(S,y)))if(S.bag.includes(y)){// a igual mejora hasta +3, que se paga con lo que se junta; lo que pase de +3 se compara tal cual
    const ig=G.igualada(S,y),a=nota(),b=G.rateGear(S,{...S.gear,[y.s]:ig?{...y,up:Math.min(3,ig.up)}:y});if(b>a+.005){q.util+=y===x||!y.visto?1:0;if(b>a+.03)q.rel++;const p=puesta[y.s];if(p&&S.gear[y.s]){q.vida.push(t-p[0]);q.vidaN.push(l-p[1]);if((S.gear[y.s].up||0)>=3)q.up3.push(t-(S.gear[y.s].t3||p[0]))}const v=S.gear[y.s];G.wear(S,y);puesta[y.s]=[t,l];if(v)G.desmantela(S,v)||G.vende(S,v)}y.visto=1}
   // la mochila se vacía cuando se llena: se guarda solo lo que falta nivel para usar
   if(S.bag.length>=S.cap){q.llena++;for(const y of[...S.bag])if(!(G.KCL[y.k]===cl&&!G.puede(S,y)))G.desmantela(S,y)||G.vende(S,y)}}
  G.gainXp(S,G.need(S.lvl)-S.xp);while(S.pend){const c=G.choices(S);G.take(S,c[S.pend%c.length])}
  for(let u=0;u<HASTA;u++)for(const k in S.gear){const x=S.gear[k];while(x.up===u&&G.canUp(S,x)&&(u<3||l>=50)){const a=S.joyas,b=S.gold;G.mejora(S,x);if(x.up>=3&&!x.t3)x.t3=t;q.gJ+=a-S.joyas;q.gO+=b-S.gold}}
  q.val+=nota()*min;q.n+=min;if(G.setsOf(S.gear).some(x=>x.n>=3))q.sets+=min}}
const M=CL.length*N;console.log('mejora hasta +'+HASTA);TR.forEach((x,i)=>{const q=R[i];console.log(x.join('-').padEnd(8),'horas',(q.h/M).toFixed(1),'| objetos/h',(q.obj/q.h).toFixed(0),'útiles/h',(q.util/q.h).toFixed(1),'| min entre mejoras de 3% o más',(q.h*60/q.rel).toFixed(0),'| mochila llena cada',(q.h/q.llena*60).toFixed(0),'min | una pieza dura',med(q.vida).toFixed(1)+' h (p90 '+med(q.vida,.9).toFixed(1)+'),',med(q.vidaN),'niveles; ya en +3:',q.up3.length?med(q.up3).toFixed(1)+' h':'-','| con 3+ de un conjunto',(q.sets/q.n*100).toFixed(0)+'%','| poder medio',(q.val/q.n).toFixed(3),'| gasta joyas',(q.gJ/q.joy*100).toFixed(0)+'% oro',(q.gO/q.oro*100).toFixed(0)+'%')});
