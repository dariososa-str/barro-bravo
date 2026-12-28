'use strict';
// Ayudantes de la auditoría. Solo leen las reglas del juego: no escriben nada en él.
const path=require('path'),RAIZ=path.join(__dirname,'../../../..'),{cargar,rng}=require(path.join(RAIZ,'tests/cargar.js'));
const G=cargar(),X=s=>require(path.join(RAIZ,'tests/explorador.js'))(G,rng(s));
const NIV=[1,20,50,100,150,175,200],CL=Object.keys(G.CLASE);
const med=(a,q=.5)=>{if(!a.length)return NaN;const b=[...a].sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.floor(q*b.length))]},prom=a=>a.reduce((x,y)=>x+y,0)/a.length;
// Personaje de nivel L que elige una de las tres mejoras al azar en cada nivel, como permite el juego
function nivel(cl,L){const S=G.claseNueva(cl);while(S.lvl<L)G.gainXp(S,G.need(S.lvl)-S.xp);while(S.pend){const c=G.choices(S);G.take(S,c[S.pend%c.length])}return S}
// Equipo de referencia (supuesto de la auditoría):
// basico: rareza Buena, 85% del nivel, piezas sueltas. promedio: Rara, del nivel, 2 piezas de conjunto. optimo: Legendaria, nivel + 5, conjunto completo y alas
function viste(S,q){const cl=S.cl,L=S.lvl,sets=Object.values(G.SETSD(cl)).slice(0,3).map(x=>x[1]),l=q==='basico'?Math.max(1,Math.round(L*.85)):q==='promedio'?L:L+5,r={basico:1,promedio:2,optimo:4}[q];
 const it=(s,k)=>({...G.mkItem(l,r,s,cl),k});S.gear={};['cabeza','torso','manos','pies'].forEach((s,i)=>{S.gear[s]=it(s,sets[q==='optimo'?0:q==='promedio'?(i<2?0:i-1):i%3][s])});
 S.gear.arma=G.mkItem(l,r,'arma',cl);if(q==='optimo')S.gear.alas={i:0,s:'alas',k:'dragon',r:0,l:L,c:0,a:[],e:null,p:null};return S}
module.exports={G,X,rng,NIV,CL,med,prom,nivel,viste};
// REF=nuevo prueba en memoria la referencia de enemigos propuesta: igual hasta el nivel 50 y más suave después.
// Factores [nivel, vida, ataque]; se interpolan sobre los nodos de REFN. No cambia ningún archivo del juego.
const FAC=[[50,1,1],[100,.78,.72],[150,.62,.56],[175,.55,.5],[200,.48,.46],[300,.48,.46]];
if(process.env.REF==='nuevo'){const R=G.run('REFN'),v0=[60,80,100,125,150,175,200].map(l=>[l,...G.refNivel(l)]),fac=l=>{let i=FAC.findIndex(f=>f[0]>=l);if(i<1)return[1,1];const a=FAC[i-1],b=FAC[i],q=(l-a[0])/(b[0]-a[0]);return[1,2].map(j=>a[j]*(b[j]/a[j])**q)};
 const n=v0.map(([l,h,a,d])=>{const f=fac(l);return[l,Math.round(h*f[0]),Math.round(a*f[1]),Math.round(d)]});R.splice(R.findIndex(r=>r[0]===60),R.length,...n,[300,n[6][1]*2,n[6][2]*2,n[6][3]*1.5]);module.exports.REFN=R}
