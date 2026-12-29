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
// i: identidad; up: mejora; rt: atributo retemplado (0, ninguno; si no, su lugar más 1); du: durabilidad; b: región de donde salió (-1, sin dato); v: 1 si lo vendió un mercader
// af: familia de conjunto con más probabilidad (afinDe)
function mkItem(l,r=rollRar(),s,cl='guerrero',af){
 if(!s)s=pick(['arma','arma','arma','cabeza','torso','manos','pies','pies']);
 l=clamp(Math.floor(l)||1,1,FLOORMAX);
 const a=rollAfijos(s,r,l,cl);
 return{i:idNuevo(),up:0,rt:0,du:DUR,b:-1,s,k:elegirPieza(cl,s,l,af),r,l,c:ri(0,COLS.length-1),a,e:s==='arma'&&r>0&&rnd()<.2+.12*r?pick(Object.keys(ELEM)):null,p:r===4?'h_'+pick(hechDe(cl)):null}}
// Piezas del botín común de una clase en ese nivel: sin las únicas y solo de las familias de ese tramo (de iniciación hasta CONJINI; de especialización desde ESPNIV)
const comunesDe=(cl,s,l)=>Object.keys(kinds(s)).filter(k=>KCL[k]===cl&&!UNI[k]&&(!FAMK[k]||FAMK[k].desde<=l&&l<=FAMK[k].hasta));
function elegirPieza(cl,s,l,af){const o=comunesDe(cl,s,l),m=af&&SETC[af]&&SETC[af][1][s];return m&&o.includes(m)&&rnd()<(FAMK[af].hasta===CONJINI?AFINI:AFIN)?m:pick(o)}
// Familia hacia la que se inclina el botín propio: la de la especialización elegida o, si no hay, la que más piezas puestas tiene (se decide antes de los 20 también)
const afinDe=S=>{if(!S)return null;if(S.esp&&ESPEC[S.esp])return'c_'+ESPEC[S.esp][3];const q=setsOf(S.gear).filter(x=>!UNI[SETC[x.k][1].torso]).sort((a,b)=>b.n-a.n)[0];return q?q.k:null};
// Elige o cambia la especialización. Mientras no haya árboles es gratis y se puede cambiar cuando quieras
const especDe=cl=>Object.keys(ESPEC).filter(k=>ESPEC[k][0]===cl);
function eligeEspec(S,k){if(!S.cl||S.lvl<ESPNIV||!especDe(S.cl).includes(k)||S.esp===k)return false;S.esp=k;return true}
const statBase=(k,l)=>(1+l*.22)*STATF[k],rollStat=(k,l)=>Math.max(1,Math.round(statBase(k,l)*(.7+rnd()*.6)));
// Lo mínimo y lo máximo que puede salir de cada atributo en un objeto de nivel l
const rangoAfijo=(k,l)=>STAT[k]?[.7,1.3].map(x=>Math.max(1,Math.round(statBase(k,l)*x))):AFIJO[k];
// Qué tan buena fue la tirada de una pieza: 0 la peor posible, 1 perfecta. null si no tiene atributos
const calidadDe=t=>{if(!t.a.length)return null;return t.a.reduce((n,[k,v])=>{const[a,b]=rangoAfijo(k,t.l);return n+(b>a?clamp((v-a)/(b-a),0,1):1)},0)/t.a.length};
const afijosDe=(s,cl)=>[...AFCAS[s]||[],...(AFCLA[cl]||{})[s]||[]];
// Atributos extra según la rareza (NAFIJOS). Primero los principales; ninguno se repite
function rollAfijos(s,r,l,cl){const[na,nb]=NAFIJOS[r],a=[],A=Object.keys(STAT),B=afijosDe(s,cl),saca=x=>x.splice(ri(0,x.length-1),1)[0];
 for(let i=0;i<na;i++){const k=saca(A);a.push([k,rollStat(k,l)])}
 for(let i=0;i<nb&&B.length;i++){const k=saca(B);a.push([k,ri(AFIJO[k][0],AFIJO[k][1])])}
 return a}
// ---------- Botín de otras clases ----------
function claseBotin(cl){if(rnd()<BOTINPROPIA)return cl;return pick(Object.keys(CLASE).filter(k=>k!==cl))}
// Nivel que hay que tener para usar una pieza y si este personaje puede ponérsela
const reqNivel=t=>Math.max(1,t.l-REQDIF,FAMK[t.k]&&FAMK[t.k].desde>1?FAMK[t.k].desde:1);
const puede=(S,t)=>t.s==='alas'||KCL[t.k]===S.cl&&S.lvl>=reqNivel(t);
const iname=t=>(t.p?`${kinds(t.s)[t.k][0]}: ${LEG[t.p].n}`:kinds(t.s)[t.k][0]+(t.e?' de '+ELEM[t.e][0]:''))+(t.up?' +'+t.up:'');
const ipow=t=>(t.s==='arma'?(8+3.2*t.l)*RAR[t.r][2]*kinds('arma')[t.k][1]:(3+2*t.l)*RAR[t.r][2]*kinds(t.s)[t.k][1])*UPP[t.up||0];
const iprice=t=>Math.round((18+t.l*11)*RAR[t.r][2]**2),isell=t=>Math.round(iprice(t)*.3);
// ---------- Durabilidad ----------
const gastada=t=>!!t&&t.s!=='alas'&&(t.du??DUR)<=0;
// Lo puesto como cuenta para pelear: una pieza gastada solo da su daño o defensa de base
const gearVale=g=>Object.values(g).some(gastada)?Object.fromEntries(Object.entries(g).map(([s,t])=>[s,gastada(t)?{...t,a:[],e:null,p:null,up:0}:t])):g;
// Una muerte definitiva gasta lo que llevas puesto. Devuelve cuántas piezas perdieron y cuáles llegaron a 0
function gastaMuerte(S){const o={n:0,cero:[]};for(const s in S.gear){const t=S.gear[s];if(!t||s==='alas'||gastada(t))continue;t.du=Math.max(0,(t.du??DUR)-DURMUERTE);o.n++;if(gastada(t))o.cero.push(t)}return o}
const repPunto=t=>iprice(t)*REPARA/DUR,repCosto=t=>t.s==='alas'?0:Math.ceil((DUR-(t.du??DUR))*repPunto(t)-1e-9);
const repLista=S=>[...Object.values(S.gear),...S.bag].filter(t=>t&&repCosto(t)>0);
// Repara una pieza. Si no alcanza el oro, repara lo que se pueda pagar. Devuelve los puntos recuperados
function repara(S,t){const f=DUR-(t.du??DUR);if(!repLista(S).includes(t))return 0;const n=S.gold>=repCosto(t)?f:Math.min(f,Math.floor(S.gold/repPunto(t)));if(n<1)return 0;S.gold=Math.max(0,S.gold-Math.ceil(n*repPunto(t)-1e-9));t.du=DUR-f+n;return n}
// Todo lo que lo necesita, primero lo puesto y lo más gastado
const reparaTodo=S=>repLista(S).sort((a,b)=>(S.gear[b.s]===b)-(S.gear[a.s]===a)||a.du-b.du).reduce((n,t)=>n+repara(S,t),0);
// Piezas puestas de cada conjunto. Los de una región suman su arma como quinta pieza. lv: niveles de las puestas, de mayor a menor
const setsOf=g=>Object.entries(SETC).map(([k,x])=>{const l=Object.entries(x[1]).filter(([s,v])=>g[s]&&g[s].k===v&&!gastada(g[s])).map(([s])=>g[s].l);if(x[4]&&g.arma&&g.arma.k===x[4]&&!gastada(g.arma))l.push(g.arma.l);
 return{k,n:l.length,of:Object.keys(x[1]).length+(x[4]?1:0),lv:l.sort((a,b)=>b-a)}}).filter(x=>x.n);
// Un tramo del conjunto vale según su pieza más floja de las que lo forman: piezas muy por debajo de tu nivel dan poco
const setFactor=(lv,n,L)=>L?clamp(lv[n-1]/L,SETMIN,1):1;
const setEscala=(m,f)=>Object.fromEntries(Object.entries(m).map(([k,v])=>[k,SETFIJO.includes(k)?v:v*f]));
// Los tramos que da un conjunto: [piezas, bonificación]
const setTramos=k=>{const x=SETC[k],R=ROL[x[5].rol],l=[[2,x[2]],[3,R[2]],[4,x[3]]];if(x[4])l.push([5,R[4]]);return l};
// Bonificaciones del equipo: conjuntos, mejora de todo el equipo y alas. L: nivel de quien lo lleva
let SINCONJ=false; // solo para medir: quita los bonos de conjunto
const gearMods=(g,L)=>{const l=[];if(!SINCONJ)for(const x of setsOf(g))for(const[n,m]of setTramos(x.k))if(x.n>=n)l.push(setEscala(m,setFactor(x.lv,n,L)));
 const u=upConjunto(g);if(u)l.push(u);if(g.alas)l.push(ALA[g.alas.k][1]);return l};
// Con las cinco casillas mejoradas: solo cuenta el tramo mayor
function upConjunto(g){const m=Math.min(...['arma','cabeza','torso','manos','pies'].map(s=>g[s]?g[s].up||0:0)),x=UPSET.find(u=>m>=u[0]);return x?{atk:x[1],hp:x[1]}:null}
// ---------- Mejora +1 a +5 ----------
// Los números están en balance.js
// Joya del Guardián que se usaría con esta pieza: la de menor grado que alcanza. -1 si no hay
const guardDe=(S,t)=>{for(let g=gradoG(t.l);g<GRADO.length;g++)if(S.guard[g]>0)return g;return-1};
const guardCobra=(S,g)=>g.forEach((n,i)=>{S.guard[i]=safe(S.guard[i]+n)});
function upCost(t){const u=t.up||0;return{gold:Math.max(5,Math.round(iprice(t)*UPG[u]*clamp(t.l/100,.2,1))),joyas:UPJ[u]*upMult(t.l)}}
const canUp=(S,t)=>{if(!t||t.s==='alas'||(t.up||0)>=UPMAX)return false;const c=upCost(t);return S.gold>=c.gold&&S.joyas>=c.joyas};
// Un intento. Nunca destruye la pieza. El único que baja es fallar el +5 (vuelve a +3); la Joya del Guardián lo evita y se gasta en ese intento
// La pieza como quedaría con la misma mejora que la puesta: para que una nueva en +0 no parezca peor solo por no estar mejorada
const igualada=(S,t)=>{const o=S.gear[t.s];return o&&(o.up||0)>(t.up||0)&&t.s!=='alas'?{...t,up:o.up}:null};
function mejora(S,t,protege){if(!canUp(S,t))return null;const u=t.up||0,c=upCost(t),g=protege&&u===4?guardDe(S,t):-1,p=g>=0;
 S.gold-=c.gold;S.joyas-=c.joyas;if(p)S.guard[g]--;const ok=rnd()<UPEX[u];
 t.up=ok?u+1:u===4&&!p?3:u;track(S,'mejora');return{ok,antes:u,despues:t.up,protegido:p}}
// Joyas que devuelve desmantelar: algo por la rareza y la mayor parte de las gastadas en sus mejoras
// Lo que vendió un mercader no da joyas por su rareza: si no, se podrían comprar con monedas
const joyasDe=t=>(t.v?0:DESJ[t.r]*joyNivel(t.l))+Math.floor(UPVUELVE*UPJ.slice(0,t.up||0).reduce((a,b)=>a+b,0)*upMult(t.l));
function desmantela(S,t){const i=S.bag.indexOf(t);if(i<0||t.f||!joyasDe(t))return 0;const n=joyasDe(t);S.bag.splice(i,1);S.joyas=safe(S.joyas+n);return n}
// Vende una pieza de la mochila. Devuelve lo que pagaron, 0 si no se pudo
function vende(S,t){const i=S.bag.indexOf(t);if(i<0||t.f)return 0;S.bag.splice(i,1);return coins(S,isell(t))}
// ---------- Retemplado: cambia un solo atributo, una sola vez en la vida del objeto ----------
// Región cuyos materiales pide: la de origen o, si no se sabe, la de su nivel
const biomaDe=t=>{if(t.b>=0&&BIOMA[t.b])return t.b;const o=BIOMA.map((_,i)=>i).sort((a,b)=>BIOMA[a].min-BIOMA[b].min);return o.filter(i=>BIOMA[i].min<=t.l).pop()||0};
const retCosto=t=>{const b=biomaDe(t);return{gold:Math.max(5,Math.round(iprice(t)*RETORO)),rec:{['c'+b]:RETC[t.r],['r'+b]:RETR[t.r]}}};
const retPuede=(S,t)=>{if(!t||t.rt||!t.a.length)return false;const c=retCosto(t);return S.gold>=c.gold&&Object.entries(c.rec).every(([k,n])=>(S.rec[k]||0)>=n)};
// Lo que puede salir en lugar del atributo i: otro del mismo tipo que la pieza no tenga
const retOpciones=(t,i)=>{const k=t.a[i]&&t.a[i][0];if(!k)return[];return(STAT[k]?Object.keys(STAT):afijosDe(t.s,KCL[t.k])).filter(x=>!t.a.some(a=>a[0]===x))};
function retempla(S,t,i){if(!retPuede(S,t))return null;const o=retOpciones(t,i);if(!o.length)return null;const c=retCosto(t),antes=t.a[i],k=pick(o);
 S.gold-=c.gold;for(const x in c.rec)S.rec[x]-=c.rec[x];t.a[i]=[k,STAT[k]?rollStat(k,t.l):ri(AFIJO[k][0],AFIJO[k][1])];t.rt=i+1;return{antes,nuevo:t.a[i]}}
// Lo que el dibujo necesita saber de una pieza (los brillos de la mejora llegan con la etapa gráfica)
const aspectoDe=t=>({k:t.k,s:t.s,c:t.c,up:t.up||0,rareza:t.r,elemento:t.e||null,familia:Object.keys(SETC).find(k=>SETC[k][1][t.s]===t.k||SETC[k][4]===t.k)||null});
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
 S.gold-=forgeCost(a);for(const t of a)if(t.up)S.joyas=safe(S.joyas+joyasDe({...t,v:1}));S.bag=S.bag.filter(t=>!ids.includes(t.i));
 const t=mkItem(Math.round(a.reduce((n,x)=>n+x.l,0)/3),a[0].r+1,pick(a).s,S.cl,afinDe(S));t.b=biomaDe(a[0]);if(a.some(x=>x.v))t.v=1;S.bag.push(t);track(S,'forge');return t}
