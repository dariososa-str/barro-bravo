'use strict';
// Objetos: creación, poder, precio, conjuntos y forja. El azar pasa siempre por rnd para poder fijarlo en las pruebas.
let rnd=Math.random;
const setRnd=f=>{rnd=f||Math.random};
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[ri(0,a.length-1)];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const NUMMAX=1e15,safe=x=>Number.isFinite(x)?clamp(x,0,NUMMAX):x>0?NUMMAX:0; // ningún valor de juego sale de aquí
const FLOORMAX=1e5;
let uid=1;
// Todo lo que existe, incluidas las piezas de clase que agrega clases.js. mkItem sin clase usa solo las de siempre.
const KINDS={arma:{...WEAPONS}};for(const s in CLOTHES)KINDS[s]={...CLOTHES[s]};
const kinds=s=>KINDS[s];
// El filo y el golpe del arma deciden con qué estados reacciona al dar un crítico.
const WTAG={};for(const k of['rodillo','remo','cactus','llave','campana','ancla','mazo','garrote','femur','guitarra','pez'])WTAG[k]='golpe';for(const k of['tenedor','hoz','lanza','facon','hacha','machete','colmillo'])WTAG[k]='filo';
function rollRar(luck=0){const x=rnd()-luck;return x<.012?4:x<.07?3:x<.23?2:x<.55?1:0}
function mkItem(l,r=rollRar(),s,cl){
 if(!s)s=pick(['arma','arma','arma','cabeza','torso','manos','pies',cl?'pies':'escudo']);
 l=clamp(Math.floor(l)||1,1,FLOORMAX);
 const a=[];for(let i=0;i<Math.min(3,r);i++)a.push([pick(Object.keys(STAT)),rollStat(l)]);
 return{i:uid++,s,k:pick(cl?Object.keys(kinds(s)).filter(k=>KCL[k]===cl):Object.keys(s==='arma'?WEAPONS:CLOTHES[s])),r,l,c:ri(0,COLS.length-1),a,e:s==='arma'&&r>0&&rnd()<.2+.12*r?pick(Object.keys(ELEM)):null,p:r===4?cl?'h_'+pick(hechDe(cl)):pick(legFor(s)):null}}
const rollStat=l=>Math.max(1,Math.round((1+l*.22)*(.7+rnd()*.6)));
const iname=t=>t.p?LEG[t.p].h?`${kinds(t.s)[t.k][0]}: ${LEG[t.p].n}`:LEG[t.p].n:kinds(t.s)[t.k][0]+(t.e?' de '+ELEM[t.e][0]:'');
const ipow=t=>t.s==='arma'?(8+3.2*t.l)*RAR[t.r][2]*kinds('arma')[t.k][1]:(3+2*t.l)*RAR[t.r][2]*kinds(t.s)[t.k][1];
const iprice=t=>Math.round((18+t.l*11)*RAR[t.r][2]**2),isell=t=>Math.round(iprice(t)*.3);
const setsOf=g=>Object.entries({...SETS,...SETC}).map(([k,x])=>{const n=Object.entries(x[1]).filter(([s,v])=>g[s]&&g[s].k===v).length;return{k,n,of:Object.keys(x[1]).length}}).filter(x=>x.n);
// todo lo que aporta el equipo además de sus números: conjuntos y poderes legendarios
const gearMods=g=>{const l=[];for(const x of setsOf(g)){const q=SETS[x.k]||SETC[x.k];if(x.n>1)l.push({bon:q[2]});if(x.n===x.of)l.push({bon:q[3]})}if(g.alas)l.push({bon:ALA[g.alas.k][1]});for(const s in g)if(g[s]&&g[s].p)l.push(LEG[g[s].p].m);return l};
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
