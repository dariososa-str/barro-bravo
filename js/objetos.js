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
 const a=rollAfijos(s,r,l);
 return{i:idNuevo(),up:0,s,k:pick(Object.keys(kinds(s)).filter(k=>KCL[k]===cl&&!UNI[k])),r,l,c:ri(0,COLS.length-1),a,e:s==='arma'&&r>0&&rnd()<.2+.12*r?pick(Object.keys(ELEM)):null,p:r===4?'h_'+pick(hechDe(cl)):null}}
const rollStat=l=>Math.max(1,Math.round((1+l*.22)*(.7+rnd()*.6)));
// Atributos extra según la rareza: [atributos, bonificaciones]. Primero los atributos; ninguno se repite
const NAFIJOS=[[0,0],[1,0],[2,1],[2,2],[3,1]];
function rollAfijos(s,r,l){const[na,nb]=NAFIJOS[r],a=[],A=Object.keys(STAT),B=[...AFCAS[s]||[]],saca=x=>x.splice(ri(0,x.length-1),1)[0];
 for(let i=0;i<na;i++)a.push([saca(A),rollStat(l)]);
 for(let i=0;i<nb&&B.length;i++){const k=saca(B);a.push([k,ri(AFIJO[k][0],AFIJO[k][1])])}
 return a}
// ---------- Botín de otras clases ----------
const BOTINPROPIA=.6; // parte del botín que sale para la clase de quien lo gana; el resto se reparte entre las otras, para intercambiar
function claseBotin(cl){if(rnd()<BOTINPROPIA)return cl;return pick(Object.keys(CLASE).filter(k=>k!==cl))}
// Nivel que hay que tener para usar una pieza y si este personaje puede ponérsela
const reqNivel=t=>Math.max(1,t.l-5);
const puede=(S,t)=>t.s==='alas'||KCL[t.k]===S.cl&&S.lvl>=reqNivel(t);
const iname=t=>(t.p?`${kinds(t.s)[t.k][0]}: ${LEG[t.p].n}`:kinds(t.s)[t.k][0]+(t.e?' de '+ELEM[t.e][0]:''))+(t.up?' +'+t.up:'');
const ipow=t=>(t.s==='arma'?(8+3.2*t.l)*RAR[t.r][2]*kinds('arma')[t.k][1]:(3+2*t.l)*RAR[t.r][2]*kinds(t.s)[t.k][1])*UPP[t.up||0];
const iprice=t=>Math.round((18+t.l*11)*RAR[t.r][2]**2),isell=t=>Math.round(iprice(t)*.3);
// Piezas puestas de cada conjunto. Los de una región suman su arma como quinta pieza. lv: niveles de las puestas, de mayor a menor
const setsOf=g=>Object.entries(SETC).map(([k,x])=>{const l=Object.entries(x[1]).filter(([s,v])=>g[s]&&g[s].k===v).map(([s])=>g[s].l);if(x[4]&&g.arma&&g.arma.k===x[4])l.push(g.arma.l);
 return{k,n:l.length,of:Object.keys(x[1]).length+(x[4]?1:0),lv:l.sort((a,b)=>b-a)}}).filter(x=>x.n);
// Un tramo del conjunto vale según su pieza más floja de las que lo forman: piezas muy por debajo de tu nivel dan poco
const setFactor=(lv,n,L)=>L?clamp(lv[n-1]/L,.25,1):1;
const setEscala=(m,f)=>Object.fromEntries(Object.entries(m).map(([k,v])=>[k,SETFIJO.includes(k)?v:v*f]));
// Los tramos que da un conjunto: [piezas, bonificación]
const setTramos=k=>{const x=SETC[k],l=[[2,x[2]],[3,SET3],[4,x[3]]];if(x[4])l.push([5,SET5]);return l};
// Bonificaciones del equipo: conjuntos, mejora de todo el equipo y alas. L: nivel de quien lo lleva
const gearMods=(g,L)=>{const l=[];for(const x of setsOf(g))for(const[n,m]of setTramos(x.k))if(x.n>=n)l.push(setEscala(m,setFactor(x.lv,n,L)));
 const u=upConjunto(g);if(u)l.push(u);if(g.alas)l.push(ALA[g.alas.k][1]);return l};
// Con las cinco casillas mejoradas: solo cuenta el tramo mayor
const UPSET=[[5,.06],[3,.04],[2,.02]];
function upConjunto(g){const m=Math.min(...['arma','cabeza','torso','manos','pies'].map(s=>g[s]?g[s].up||0:0)),x=UPSET.find(u=>m>=u[0]);return x?{atk:x[1],hp:x[1]}:null}
// ---------- Mejora +1 a +5 ----------
// Todo por nivel de mejora (0 a 4 es el intento de subir a 1..5): poder total, probabilidad, joyas y parte del precio de la pieza que cuesta en monedas
const UPMAX=5,UPP=[1,1.03,1.06,1.10,1.15,1.22],UPEX=[1,.95,.85,.7,.5],UPJ=[1,1,2,3,4],UPG=[.5,.8,1.2,2,3],UPVUELVE=.7;
const upMult=l=>1+Math.floor(l/100); // a niveles altos cada intento pide más joyas
function upCost(t){const u=t.up||0;return{gold:Math.max(5,Math.round(iprice(t)*UPG[u]*clamp(t.l/100,.2,1))),joyas:UPJ[u]*upMult(t.l)}}
const canUp=(S,t)=>{if(!t||t.s==='alas'||(t.up||0)>=UPMAX)return false;const c=upCost(t);return S.gold>=c.gold&&S.joyas>=c.joyas};
// Un intento. Nunca destruye la pieza. El único que baja es fallar el +5 (vuelve a +3); la Joya del Guardián lo evita y se gasta en ese intento
function mejora(S,t,protege){if(!canUp(S,t))return null;const u=t.up||0,c=upCost(t),p=!!protege&&u===4&&S.guard>0;
 S.gold-=c.gold;S.joyas-=c.joyas;if(p)S.guard--;const ok=rnd()<UPEX[u];
 t.up=ok?u+1:u===4&&!p?3:u;track(S,'mejora');return{ok,antes:u,despues:t.up,protegido:p}}
// Joyas que devuelve desmantelar: algo por la rareza y la mayor parte de las gastadas en sus mejoras
const DESJ=[0,0,1,2,4];
const joyasDe=t=>DESJ[t.r]+Math.floor(UPVUELVE*UPJ.slice(0,t.up||0).reduce((a,b)=>a+b,0)*upMult(t.l));
function desmantela(S,t){const i=S.bag.indexOf(t);if(i<0||t.f||!joyasDe(t))return 0;const n=joyasDe(t);S.bag.splice(i,1);S.joyas=safe(S.joyas+n);return n}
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
 S.gold-=forgeCost(a);for(const t of a)if(t.up)S.joyas=safe(S.joyas+joyasDe(t)-DESJ[t.r]);S.bag=S.bag.filter(t=>!ids.includes(t.i));
 const t=mkItem(Math.max(...a.map(x=>x.l)),a[0].r+1,pick(a).s,S.cl);S.bag.push(t);track(S,'forge');return t}
