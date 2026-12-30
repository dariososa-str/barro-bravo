'use strict';
// Carga las reglas del juego en un contexto aislado, sin navegador. rng(semilla) hace repetible cualquier prueba.
const fs=require('fs'),path=require('path'),vm=require('vm');
const FILES=['datos','balance','objetos','clases','combate','economia','progresion','jugadores','cueva','fisica','furia','criaturas','jefes','isla','selva','cristal','maldita','vigia','historia','mazmorra','alas','pradera','relieve','persistencia','archivo','rotulos'];
function cargar(){
 const c=vm.createContext({console,Math,Date,structuredClone,btoa,atob,escape,unescape,encodeURIComponent,decodeURIComponent});
 const src=FILES.map(f=>fs.readFileSync(path.join(__dirname,'..','js',f+'.js'),'utf8'));
 src.forEach((s,i)=>vm.runInContext(s,c,{filename:FILES[i]+'.js'}));
 // los mundos ya hechos se guardan: muchas pruebas usan la misma semilla
 vm.runInContext('{const f=praMundo,m=new Map();praMundo=s=>{const v=m.get(s);if(v)return PRAT=v;const W=f(s);if(m.size>7)m.delete(m.keys().next().value);m.set(s,W);return W}}',c);
 const names=[...new Set(src.join('\n').split('\n').flatMap(l=>/^(const|let|function)/.test(l)?[...l.matchAll(/(?:^(?:const|let|function)\s+|[,;]\s*)([A-Za-z_$][\w$]*)(?=\s*(?:=(?!=)|\())/g)].map(m=>m[1]):[]))];
 const ok=names.filter(n=>{try{vm.runInContext(n,c);return true}catch(e){return false}});
 const g=vm.runInContext('({'+ok.join(',')+'})',c);g.run=t=>vm.runInContext(t,c);return g}
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
module.exports={cargar,rng,FILES};
