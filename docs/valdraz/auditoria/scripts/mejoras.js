'use strict';
// node mejoras.js conjunto|camino [clase] [repeticiones] -> cada cuánto aparece una mejora y cuánto tarda el conjunto elegido (etapa D.3). Sin combate.
// Horas de una persona. Ritmo de objetos y rarezas por nivel: OBJ, medido con regiones.js (la mitad del simulador, supuesto de la auditoría). El objeto sale de las reglas reales
const{G,rng,med,prom,CL}=require('./comun'),[,,que='conjunto',cla,rep]=process.argv;
// nivel: [objetos por hora de una persona, tiempo relativo por experiencia (comunes equivalentes por hora), % de cada rareza]
const OBJ=JSON.parse(require('fs').readFileSync(process.env.OBJ||require('path').join(__dirname,'botin-medido.json'),'utf8'));
const NV=Object.keys(OBJ).map(Number).sort((a,b)=>a-b),dato=(l,i)=>{const k=NV.findIndex(n=>n>=l);if(k<0)return OBJ[NV.at(-1)][i];if(!k)return OBJ[NV[0]][i];const a=NV[k-1],b=NV[k],q=(l-a)/(b-a);return OBJ[a][i]*(1-q)+OBJ[b][i]*q};
const RZ=OBJ[NV[0]][2].map((_,r)=>prom(NV.map(n=>OBJ[n][2][r]))),rar=()=>{let x=G.rnd()*RZ.reduce((a,b)=>a+b,0);return RZ.findIndex(p=>(x-=p)<0)};
const TR=[[1,19],[20,49],[50,99],[100,149],[150,189],[190,199],[200,200]],min=x=>Math.round(x*60),r2=x=>+x.toFixed(2);
const cae=(S,L,af)=>{const cl=G.claseBotin(S.cl);return G.mkItem(Math.max(1,Math.min(205,L+Math.floor(G.rnd()*5)-2)),rar(),undefined,cl,cl===S.cl?af:null)},espera=l=>-Math.log(1-G.rnd())/dato(l,0);
if(que==='conjunto'){const N=+rep||1500;G.setRnd(rng(7));
 // funcional: las cuatro prendas del conjunto elegido, usables, con la calidad habitual del tramo. perfecto: las cuatro épicas o mejores con tiradas de 60% o más
 for(const[a,b]of TR){const L=Math.round((a+b)/2),q=L<20?0:L<50?1:L<150?2:3,H=[],U=[],D=[],PF=[];for(let i=0;i<N;i++){const cl=CL[i%5],S={cl},fam=G.comunesDe(cl,'torso',L)[0],x=G.SETC[fam],t={},p={};let h=0,ul=0,pr=0,du=0,f=0,n=0;while(n<4||que&&i<N/10&&Object.keys(p).length<4&&h<2000){h+=espera(L);const o=cae(S,L,L<20&&!Object.keys(t).length?null:fam);if(o.k!==x[1][o.s]||o.s==='arma')continue;if(n<4){if(o.r>=q){if(t[o.s])du++;else{t[o.s]=1;n++;if(n===3)pr=h;if(n===4){f=h;ul=h-pr}}}}if(o.r>=3&&G.calidadDe(o)>=.6)p[o.s]=1}H.push(f);U.push(ul);D.push(du);if(i<N/10)PF.push(h)}
  console.log(JSON.stringify({niveles:a+'-'+b,calidad:G.RAR[q][0]+'+',mediana:r2(med(H)),p90:r2(med(H,.9)),p95:r2(med(H,.95)),ultimaPieza:r2(med(U)),duplicadas:r2(prom(D)),perfecto:Math.round(med(PF))}))}}
else{const N=+rep||3,cls=cla&&cla!=='todas'?cla.split(','):CL,T=TR.map(()=>({h:0,m5:0,m3:0,m0:0,o:0,ub:[]}));let Hs=0;const rel=l=>G.need(l)/(G.winXp(l)*dato(l,1));let K=0;for(let l=1;l<200;l++)K+=rel(l);K=60/K;
 for(const cl of cls)for(let s=1;s<=N;s++){G.setRnd(rng(s*13+cl.length));const S=G.claseNueva(cl);S.guardado=1;const puesto={};let h=0,sig=espera(1);
  for(let L=1;L<=200;L++){if(L>1)G.gainXp(S,G.need(S.lvl)-S.xp);while(S.pend){const c=G.choices(S);G.take(S,c[S.pend%c.length])}if(L===20)G.eligeEspec(S,G.especDe(cl)[s%G.especDe(cl).length]);
   const k=TR.findIndex(t=>L<=t[1]),fin=h+(L<200?rel(L)*K:15);T[k].h+=fin-h;while(sig<fin){h=sig;sig+=espera(L);const t=cae(S,L,G.afinDe(S));T[k].o++;if(G.KCL[t.k]!==cl||!G.puede(S,t))continue;const x=G.rateGear(S,S.gear);S.bag.push(t);const g=G.bestGear(S),q=Math.exp((G.rateGear(S,g)-x)/2)-1;if(q>1e-6){for(const c in g)if(S.gear[c]!==g[c]){if(puesto[c]!==undefined)T[k].ub.push(h-puesto[c]);puesto[c]=h;G.wear(S,g[c])}T[k].m0++;if(q>=.005)T[k].m5++;if(q>=.03)T[k].m3++}
    if(S.bag.length>16)S.bag=S.bag.sort((a,b)=>G.isell(b)-G.isell(a)).slice(0,14)}h=fin}}
 T.forEach((t,i)=>console.log(JSON.stringify({niveles:TR[i].join('-'),horas:r2(t.h/N/cls.length),objetosH:Math.round(t.o/t.h),mejoraMin:min(t.h/t.m0),util05:min(t.h/Math.max(1,t.m5)),grande3:min(t.h/Math.max(1,t.m3)),usoMedianaH:t.ub.length?r2(med(t.ub)):null,usoP90H:t.ub.length?r2(med(t.ub,.9)):null})))}
