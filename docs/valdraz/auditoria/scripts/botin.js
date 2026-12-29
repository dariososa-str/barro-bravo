'use strict';
// Botín y forja: usa mkItem y rollRar reales. Sin combate.
const{G,rng,med,prom}=require('./comun'),N=2e5;G.setRnd(rng(1));
const cl='guerrero',L=50,pc=(f,n=N)=>{const h=[0,0,0,0,0];for(let i=0;i<n;i++)h[f()]++;return h.map(x=>+(x/n*100).toFixed(2))};
console.log('rareza % [comun,buena,rara,epica,legendaria]');console.log(' lugar limpio',pc(()=>Math.min(3,G.rollRar(.04))));console.log(' elite o gigante',pc(()=>Math.max(1,Math.min(3,G.rollRar(.08)))));console.log(' subjefe',pc(()=>Math.max(2,Math.min(3,G.rollRar(.08)))));console.log(' jefe repetido',pc(()=>Math.max(1,Math.min(4,G.rollRar(.1)))));console.log(' cofre del mundo',pc(()=>Math.max(1,Math.min(3,G.rollRar(.08)))));console.log(' cofre final prof. 3',pc(()=>Math.max(3,Math.min(4,G.rollRar(.13)))));
// Objetos necesarios hasta reunir un conjunto
const juntar=(que,n=4000)=>{const a=[];for(let i=0;i<n;i++){const t={};let k=0,ok=false;while(!ok&&k<5000){k++;const o=G.mkItem(L,1,undefined,cl);if(!o.k.startsWith('c_'))continue;const z=t[o.k]=t[o.k]||new Set();z.add(o.s);ok=que==='cualquiera'?z.size===4:t.c_leon&&t.c_leon.size===4}a.push(k)}return[med(a),med(a,.9),+prom(a).toFixed(1)]};
console.log('objetos hasta un conjunto cualquiera [mediana,p90,media]',juntar('cualquiera'),' uno elegido',juntar('leon'));
// Mejora útil: objeto de tu nivel que supera al puesto en la misma casilla
for(const r of[1,2,3]){let u=0;const n=4000,S=G.claseNueva(cl);while(S.lvl<L)G.gainXp(S,G.need(S.lvl)-S.xp);for(const s of['arma','cabeza','torso','manos','pies'])S.gear[s]=G.mkItem(L,r,s,cl);const base=G.rateGear(S,S.gear);for(let i=0;i<n;i++){const t=G.mkItem(L,Math.min(3,G.rollRar(.04)),undefined,cl);if(G.rateGear(S,{...S.gear,[t.s]:t})>base+1e-9)u++}console.log('con equipo de rareza',r,': % de botines de lugar que mejoran algo',+(u/n*100).toFixed(1))}
// Pieza única: sin garantía por intentos
for(const[n,p]of[['jefe de bioma, arma 30%',.3],['subjefe, pieza 40%',.4],['élite, pieza 5%',.05],['gigante, pieza 2%',.02],['Joya del Guardián propuesta 5%',.05],['1% hipotético',.01]])console.log(n,'mediana',Math.ceil(Math.log(.5)/Math.log(1-p)),'p90',Math.ceil(Math.log(.1)/Math.log(1-p)),'P(nada en 20)',+((1-p)**20*100).toFixed(1)+'%');
// Esencias de jefe con la suerte creciente actual y sin ella
{const a=[],b=[];for(let i=0;i<2e4;i++){let f=0,n=1;while(Math.random()>=.3+.2*f){f++;n++}a.push(n);n=1;while(Math.random()>=.3)n++;b.push(n)}console.log('esencia: con suerte creciente',med(a),med(a,.9),' sin ella',med(b),med(b,.9))}
// Forja propuesta +1..+5
const P=[1,.95,.85,.7,.5];const f=(joya,n=1e5)=>{const I=[],J=[],T=[0,0,0,0,0];for(let i=0;i<n;i++){let k=0,t=0,j=0;while(k<5){t++;T[k]++;if(k===4&&joya)j++;if(Math.random()<P[k])k++;else if(k===4&&!joya)k=3}I.push(t);J.push(j)}return{intentos:[+prom(I).toFixed(2),med(I),med(I,.9)],joyas:+prom(J).toFixed(2),porTramo:T.map(x=>+(x/n).toFixed(2))}};
console.log('forja sin joya [media,mediana,p90]',JSON.stringify(f(false)),'con joya',JSON.stringify(f(true)));
// Costos actuales
for(const l of[1,10,20,35,50,100,150,200]){const t=r=>({s:'torso',k:'c_leon',r,l,a:[]});console.log('nivel',l,'subir 1 nivel rara',G.upCost(t(2)),'epica',G.upCost(t(3)),'legend.',G.upCost(t(4)),'| retemplar epica',G.retCosto({...t(3),b:0}).gold,'| fundir 3 raras',G.forgeCost([t(2),t(2),t(2)]),'| vender comun/rara',G.isell(t(0)),G.isell(t(2)),'| oro por victoria',G.winGold(l))}
