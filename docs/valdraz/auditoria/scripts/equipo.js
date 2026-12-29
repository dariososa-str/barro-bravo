'use strict';
// node equipo.js -> botín, conjuntos y mejora +1 a +5 con las reglas reales. Sin combate.
// Ritmos de una persona (la mitad del simulador, supuesto de la auditoría), medidos con regiones.js
const{G,rng,med,prom}=require('./comun');const OBJH=39,JOYH=+process.env.JOYH||31,ORO=[[20,8000],[50,18000],[100,30000],[140,47000],[200,50000]];
const oroH=l=>{const i=Math.max(1,ORO.findIndex(r=>r[0]>=l)),a=ORO[i-1],b=ORO[i];return a[1]+(b[1]-a[1])*(Math.max(l,a[0])-a[0])/(b[0]-a[0])};
G.setRnd(rng(1));
// ---------- Botín ----------
{const N=1e5;let propio=0,arma=0,pz=0;for(let i=0;i<N;i++){const c=G.claseBotin('mago'),t=G.mkItem(50,1,undefined,c);if(c==='mago'){propio++;if(t.s==='arma')arma++;else pz++}}
 console.log('de tu clase %',+(propio/N*100).toFixed(1),' | tus armas',+(arma/N*100).toFixed(1),' tus prendas',+(pz/N*100).toFixed(1))}
// Objetos y horas (una persona) hasta juntar las 4 prendas de un conjunto elegido
for(const[n,propia]of[['con 100% propio (antes)',1],['con 60% propio',.6]]){const a=[];for(let i=0;i<4000;i++){const t=new Set();let k=0;while(t.size<4){k++;const c=propia===1?'mago':G.claseBotin('mago'),o=G.mkItem(50,1,undefined,c);if(o.k==='c_arcano')t.add(o.s)}a.push(k)}
 console.log('conjunto elegido,',n,': objetos mediana',med(a),'p90',med(a,.9),'| horas',+(med(a)/OBJH).toFixed(1),'p90',+(med(a,.9)/OBJH).toFixed(1))}
// ---------- Mejora ----------
// Monedas, joyas e intentos para llevar una pieza de +0 a +hasta
function sube(l,r,hasta,guard){const S={gold:1e12,joyas:1e9,guard:guard?1e9:0,st:{},mis:[]},t={s:'torso',k:'c_arcano',r,l,a:[],up:0};let n=0;while(t.up<hasta){G.mejora(S,t,guard);n++}return{oro:1e12-S.gold,joyas:1e9-S.joyas,int:n,g:(guard?1e9:0)-S.guard}}
console.log('\nnivel rareza hasta | intentos | monedas (media / p90) | joyas | horas de monedas | horas de joyas');
for(const l of[20,50,100,150,200])for(const[h,r]of[[3,2],[5,2],[5,3]]){const a=Array.from({length:4000},()=>sube(l,r,h)),oro=a.map(x=>x.oro),j=a.map(x=>x.joyas);
 console.log(l,G.RAR[r][0],'+'+h,'|',+prom(a.map(x=>x.int)).toFixed(1),'|',Math.round(prom(oro)),'/',med(oro,.9),'|',+prom(j).toFixed(0),'|',+(prom(oro)/oroH(l)).toFixed(2),'|',+(prom(j)/JOYH).toFixed(2))}
{const a=Array.from({length:4000},()=>sube(200,3,5,true));console.log('con Joya del Guardián (200, épica, +5): intentos',+prom(a.map(x=>x.int)).toFixed(1),'joyas',Math.round(prom(a.map(x=>x.joyas))),'del Guardián gastadas',+prom(a.map(x=>x.g)).toFixed(1),'= jefes necesarios',Math.round(prom(a.map(x=>x.g))/G.GUARDP))}
// ---------- Vida útil: cuántos niveles tarda una pieza sin mejorar en igualar a la mejorada ----------
console.log('\nniveles que dura la ventaja (pieza rara)');for(const l of[10,50,100,200]){const base=up=>G.ipow({s:'torso',k:'c_arcano',r:2,l,up});console.log(' nivel',l,[1,3,5].map(u=>{let n=l;while(G.ipow({s:'torso',k:'c_arcano',r:2,l:n,up:0})<base(u))n++;return'+'+u+': '+(n-l)}).join('  '))}
