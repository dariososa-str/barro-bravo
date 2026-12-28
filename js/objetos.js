'use strict';
// Objetos: creación, poder, precio, conjuntos y forja. El azar pasa siempre por rnd para poder fijarlo en las pruebas.
let rnd=Math.random;
const setRnd=f=>{rnd=f||Math.random};
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[ri(0,a.length-1)];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const NUMMAX=1e15,safe=x=>Number.isFinite(x)?clamp(x,0,NUMMAX):x>0?NUMMAX:0; // ningún valor de juego sale de aquí
const NIVMAX=200,FLOORMAX=NIVMAX+5; // nivel máximo de personajes y criaturas; los objetos llegan a 5 más
// Identificador permanente: no se repite entre partidas ni entre PC. No usa rnd, para no mover el azar del juego
const IDP=Date.now().toString(36)+Math.random().toString(36).slice(2,8).padEnd(6,'0');let idN=0;
const idNuevo=()=>IDP+'-'+(idN++).toString(36),idVale=i=>typeof i==='string'&&/^[a-z0-9]{8,20}-[a-z0-9]{1,8}$/.test(i);
// Piezas de cada casilla y poderes legendarios. Los llena clases.js.
const KINDS={arma:{},cabeza:{},torso:{},manos:{},pies:{}},LEG={};
const kinds=s=>KINDS[s];
function rollRar(luck=0){const x=rnd()-luck;return x<.012?4:x<.07?3:x<.23?2:x<.55?1:0}
// Objeto de nivel l para la clase cl. r: rareza; s: casilla
function mkItem(l,r=rollRar(),s,cl='guerrero'){
 if(!s)s=pick(['arma','arma','arma','cabeza','torso','manos','pies','pies']);
 l=clamp(Math.floor(l)||1,1,FLOORMAX);
 const a=[];for(let i=0;i<Math.min(3,r);i++)a.push([pick(Object.keys(STAT)),rollStat(l)]);
 return{i:idNuevo(),s,k:pick(Object.keys(kinds(s)).filter(k=>KCL[k]===cl&&!UNI[k])),r,l,c:ri(0,COLS.length-1),a,e:s==='arma'&&r>0&&rnd()<.2+.12*r?pick(Object.keys(ELEM)):null,p:r===4?'h_'+pick(hechDe(cl)):null}}
const rollStat=l=>Math.max(1,Math.round((1+l*.22)*(.7+rnd()*.6)));
const iname=t=>t.p?`${kinds(t.s)[t.k][0]}: ${LEG[t.p].n}`:kinds(t.s)[t.k][0]+(t.e?' de '+ELEM[t.e][0]:'');
const ipow=t=>t.s==='arma'?(8+3.2*t.l)*RAR[t.r][2]*kinds('arma')[t.k][1]:(3+2*t.l)*RAR[t.r][2]*kinds(t.s)[t.k][1];
const iprice=t=>Math.round((18+t.l*11)*RAR[t.r][2]**2),isell=t=>Math.round(iprice(t)*.3);
const setsOf=g=>Object.entries(SETC).map(([k,x])=>{const n=Object.entries(x[1]).filter(([s,v])=>g[s]&&g[s].k===v).length;return{k,n,of:Object.keys(x[1]).length}}).filter(x=>x.n);
// Bonificaciones del equipo: conjuntos y alas
const gearMods=g=>{const l=[];for(const x of setsOf(g)){const q=SETC[x.k];if(x.n>1)l.push(q[2]);if(x.n===x.of)l.push(q[3])}if(g.alas)l.push(ALA[g.alas.k][1]);return l};
// ---------- Forja ----------
const forgeCost=a=>Math.round(a.reduce((s,t)=>s+iprice(t),0)*.35);
// Devuelve null si algo no cuadra. Los tres objetos tienen que ser distintos, estar en la mochila, sin proteger y de igual rareza.
function forgeCheck(S,ids){
 if(!Array.isArray(ids)||ids.length!==3)return'Elige 3 objetos.';
 if(new Set(ids).size!==3)return'Los 3 objetos tienen que ser distintos.';
 const a=ids.map(i=>S.bag.find(t=>t.i===i));
 if(a.some(t=>!t))return'Alguno ya no está en la mochila.';
 if(new Set(a).size!==3||S.bag.filter(t=>ids.includes(t.i)).length!==3)return'Hay objetos repetidos.';
 if(a.some(t=>t.f))return'Hay un objeto protegido.';
 if(a.some(t=>t.r!==a[0].r))return'Tienen que ser de la misma rareza.';
 if(a[0].r>3)return'No hay rareza mayor.';
 if(S.gold<forgeCost(a))return'No te alcanzan las monedas.';
 return null}
function forge(S,ids){
 if(forgeCheck(S,ids))return null;
 const a=ids.map(i=>S.bag.find(t=>t.i===i));
 S.gold-=forgeCost(a);S.bag=S.bag.filter(t=>!ids.includes(t.i));
 const t=mkItem(Math.max(...a.map(x=>x.l)),a[0].r+1,pick(a).s,S.cl);S.bag.push(t);track(S,'forge');return t}
