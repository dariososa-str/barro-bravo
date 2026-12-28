'use strict';
// El archivo de guardado: todos los personajes juntos, para la carpeta sincronizada o una copia a mano. Sin DOM.
// Nunca se escribe sobre un archivo que no se entiende, y lo que se reemplaza aquí queda en KEY-antes-clase.
const ARCHJ='valdraz',ARCHBB='barro-bravo',ARCHN=ARCHJ+'.json',ARCHV=1,KEYBASE=KEY+'-base',keyAntes=cl=>KEY+'-antes-'+cl;
// Base: la fecha (at) de cada personaje la última vez que esta PC y el archivo estuvieron de acuerdo. Negativa: se borró aquí a propósito
const archBase=store=>{try{const o=JSON.parse(store.getItem(KEYBASE));return o&&typeof o==='object'?o:{}}catch(e){return{}}};
const archAnota=(store,o)=>{try{store.setItem(KEYBASE,JSON.stringify({...archBase(store),...o}))}catch(e){}};
const archBorrado=(store,S)=>archAnota(store,{[S.cl]:-S.at});
// Personajes de esta PC como texto, con su fecha. Solo se vuelve a leer el que cambió
const archMem={};
function archTextos(store){const r={};for(const k in CLASE){let t=null;try{t=store.getItem(keyDe(k))}catch(e){}if(!t)continue;let m=archMem[k];if(!m||m.t!==t){m={t,at:-1};try{const o=JSON.parse(t);if(o&&o.cl===k)m.at=+o.at||0}catch(e){}archMem[k]=m}if(m.at>=0)r[k]=m}return r}
const archArma=(textos,extra={},j=ARCHJ)=>`{"juego":"${j}","v":${ARCHV},"pjs":{${Object.entries({...extra,...textos}).map(([k,m])=>`"${k}":${m.t}`).join(',')}}}`;
// {pjs:{clase:{S,t,at}}} o {err}: 'roto' no se entiende, 'nuevo' lo hizo otra versión del juego, 'viejo' es de Barro Bravo y no se pidió con bb. Vacío cuenta como archivo sin personajes
function archLee(txt,bb){if(!String(txt).trim())return{pjs:{}};let o=null;try{o=JSON.parse(txt)}catch(e){}if(o&&o.juego===ARCHBB&&!bb)return{err:'viejo'};if(!o||o.juego!==ARCHJ&&o.juego!==ARCHBB||!o.pjs||typeof o.pjs!=='object')return{err:'roto'};if(o.v!==ARCHV)return{err:'nuevo'};
 const pjs={};for(const k in o.pjs){const S=clean(o.pjs[k]);if(!S||S.cl!==k)return{err:'nuevo'};pjs[k]={S,t:JSON.stringify(o.pjs[k]),at:S.at}}return{pjs}}
// Lo que hay que preguntar. No se pregunta si son iguales ni si el archivo solo tiene lo último que dejó esta PC, salvo que se pida todo
function archCompara(pjs,loc,base,todo){const l=[];for(const k in CLASE){const f=pjs[k],a=loc[k];if(!f||a&&a.at===f.at||!todo&&f.at&&Math.abs(base[k]||0)===f.at)continue;l.push({cl:k,aqui:a||null,arch:f.S,nuevo:!a||f.at>a.at})}return l}
// Personajes que están solo en el archivo: se conservan al escribir, menos los que se borraron aquí
const archExtra=(pjs,textos,base)=>Object.fromEntries(Object.entries(pjs).filter(([k,f])=>!textos[k]&&!(f.at&&base[k]===-f.at)));
// Trae un personaje. El volumen, la calidad y la cámara son de cada PC
function archTrae(store,n){const k=keyDe(n.cl);try{const a=store.getItem(k),o=leeSave(store,n.cl).S;if(a)store.setItem(keyAntes(n.cl),a);const s={...n};if(o)for(const p of PREF)s[p]=o[p];else s.cal=0;store.setItem(k,JSON.stringify(s));return true}catch(e){return false}}
// Trae personajes de Barro Bravo: primero la copia de cada original, después el personaje. Devuelve los que pudo
const viejaTrae=(store,l)=>l.filter(p=>viejaCopia(store,p.S.cl,p.t)&&archTrae(store,p.S));
const archAntes=store=>{const r={};for(const k in CLASE){let s=null;try{s=clean(JSON.parse(store.getItem(keyAntes(k))))}catch(e){}if(s&&s.cl===k)r[k]=s}return r};
// Devuelve el reemplazado y guarda en su lugar el que estaba. Lleva fecha nueva: es lo último que se eligió
function archRecupera(store,cl){const s=archAntes(store)[cl];if(!s)return false;s.at=Date.now();return archTrae(store,s)}
