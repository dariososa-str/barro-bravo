'use strict';
// Guardado y saneamiento. Una partida nunca se borra por no entenderla: queda una copia en KEYBAD.
// Lo que ya no existe (la arena por turnos: pisos, clanes, reliquias, expediciones) se ignora al cargar.
// Las partidas de Barro Bravo (claves barro-bravo-*, versión 2) nunca se escriben ni se borran: se traen con viejaTrae, si la persona quiere.
const KEY='valdraz',KEYBAD=KEY+'-rota',KEYBB='barro-bravo-3',SAVEV0=2;
// MIGRA[n] recibe una partida de la versión n y devuelve la misma en la n+1. Nunca se borra un paso: así cualquier partida llega a la versión actual
const MIGRA={
 // Las armas y prendas de gallina pasan a ser del Vigía Ancestral: misma pieza en todo lo demás
 6:o=>{if(o.gear&&typeof o.gear==='object')for(const s in o.gear)o.gear[s]=vigiaMigra(o.gear[s]);for(const k of['bag','shop'])if(Array.isArray(o[k]))o[k]=o[k].map(vigiaMigra);return o},
 2:o=>o, // de Barro Bravo a Valdraz: mismos datos; clean() pone los identificadores permanentes
 // El Coloso de Bronce (antes 4) y Ventisca (antes 3) cambian de lugar en la cadena. Con una sola de esas llaves se conserva la victoria, pero toca vencer al Coloso
 // La Joya del Guardián pasa a tener grado: las que había quedan en el del nivel del personaje
 5:o=>{if(!Array.isArray(o.guard)){const g=GRADO.map(()=>0),n=Math.floor(+o.guard);if(n>0)g[gradoG(+o.lvl||1)]=n;o.guard=g}return o},
 4:o=>o, // mejora +1 a +5 y joyas: clean() las pone en cero
 3:o=>{const h=o.his;if(h&&typeof h==='object'){for(const k of['v','e','f']){const m=h[k];if(m&&typeof m==='object'){const a=m[3],b=m[4];delete m[3];delete m[4];if(b!==undefined)m[3]=b;if(a!==undefined)m[4]=a}}if(h.k===4)h.k=3}return o}
};
function saveSube(o,a=SAVEV,pasos=MIGRA){
 if(!o||typeof o!=='object'||!Number.isInteger(o.v)||o.v<SAVEV0||o.v>a)return null;
 if(o.v===a)return o;o=JSON.parse(JSON.stringify(o));
 while(o.v<a){const v=o.v;if(!pasos[v])return null;o=pasos[v](o);if(!o)return null;o.v=v+1}return o}
function clean(o){
 try{o=saveSube(o)}catch(e){o=null}if(!o)return null;
 const b=newState(),n=(x,d,lo=0,hi=NUMMAX)=>Number.isFinite(+x)&&x!==null&&x!==''?clamp(Math.floor(+x),lo,hi):d,arr=x=>Array.isArray(x)?x:[],has=(t,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(t,k);
 const num=(src,keys,hi)=>{const r={};for(const k of keys){const v=src&&n(src[k],0,0,hi);if(v)r[k]=v}return r};
 // Los identificadores se conservan. Se renueva el que falta o no vale; si dos objetos distintos comparten uno, el segundo estrena. Una copia exacta es un duplicado y se descarta.
 const ids=new Map(),idDe=i=>{if(!idVale(i)||ids.has(i))i=idNuevo();return i},igual=(a,b)=>a.s===b.s&&a.k===b.k&&a.l===b.l&&a.r===b.r&&JSON.stringify(a.a)===JSON.stringify(b.a);
 const it=t=>{const x=itLee(t);if(!x)return null;const y=ids.get(x.i);if(y&&t.s!=='alas'&&igual(x,y))return null;x.i=idDe(x.i);ids.set(x.i,x);return x},itLee=t=>{if(!t||!has(KINDS,t.s)||!has(kinds(t.s),t.k))return null;const r=n(t.r,0,0,4),c=KCL[t.k];
  return{i:t.i,rt:n(t.rt,0,0,4),du:n(t.du,DUR,0,DUR),b:n(t.b,-1,-1,BIOMA.length-1),...t.v?{v:1}:null,up:t.s==='alas'?0:n(t.up,0,0,UPMAX),f:t.f?1:0,o:t.o?1:0,s:t.s,k:t.k,r,l:n(t.l,1,1,FLOORMAX),c:n(t.c,0,0,COLS.length-1),a:arr(t.a).filter(a=>Array.isArray(a)&&(has(STAT,a[0])||has(AFIJO,a[0]))).slice(0,4).map(a=>[a[0],n(a[1],1,1,1e6)]),e:t.s==='arma'&&has(ELEM,t.e)?t.e:null,p:r!==4||t.s==='alas'?null:has(LEG,t.p)&&HECH[LEG[t.p].h].cl===c?t.p:'h_'+hechDe(c)[0]}};
 const s={...b,id:idVale(o.id)?o.id:b.id,cl:has(CLASE,o.cl)?o.cl:null,name:String(o.name||'').slice(0,16)},mia=t=>t&&(t.s==='alas'||KCL[t.k]===s.cl),list=(a,m)=>arr(a).map(it).filter(mia).slice(0,m);
 s.lvl=n(o.lvl,1,1,NIVMAX);s.esp=s.cl&&s.lvl>=ESPNIV&&has(ESPEC,o.esp)&&ESPEC[o.esp][0]===s.cl?o.esp:null;for(const k of['str','agi','vit','spd'])s[k]=n(o[k],b[k],1,1e7);for(const k of['xp','gold','joyas','pend','bones','eggs','at'])s[k]=n(o[k],b[k]);
 s.guard=GRADO.map((_,i)=>n(arr(o.guard)[i],0));s.pend=Math.min(s.pend,9999);s.xp=s.lvl<NIVMAX?Math.min(s.xp,need(s.lvl)):0;s.cap=24+6*Math.floor((n(o.cap,24,24,CAPMAX)-24)/6);s.asell=n(o.asell,-1,-1,2);
 for(const k of['mute','music'])s[k]=o[k]===undefined?b[k]:!!o[k];s.vm=n(o.vm,55,0,100);s.vs=n(o.vs,80,0,100);s.cal=n(o.cal,0,0,4);s.cam=n(o.cam,100,60,130);
 if(s.cl){for(const k of hechDe(s.cl)){const v=o.hz&&n(o.hz[k],0,0,HMAX);if(v)s.hz[k]=v}s.ord=[...new Set(arr(o.ord))].filter(k=>typeof k==='string'&&hechDe(s.cl).includes(k)&&s.hz[k]);s.pas=num(o.pas,Object.keys(PASIVA),PAMAX);claseAprende(s)}
 // en la mochila caben objetos de otras clases; en la tienda y puestos, solo los propios
 for(const k in SLOTC){const t=it(o.gear&&o.gear[k]);if(mia(t)&&t.s===k)s.gear[k]=t}s.bag=arr(o.bag).map(it).filter(t=>t&&s.cl).slice(0,CAPMAX+60);s.shop=list(o.shop,6);
 for(const k in PETS){const p=o.pets&&o.pets[k];if(p&&typeof p==='object')s.pets[k]={l:n(p.l,1,1,PETMAX),r:n(p.r,0,0,3),c:n(p.c,0,0,1e6)}}s.pet=has(s.pets,o.pet)?o.pet:null;
 s.tot=num(o.tot,Object.keys(TOT),TOTMAX);s.cue=n(o.cue,0,0,CUEMAX);s.pra=praLimpia(o.pra,num);s.his=hisLimpia(o.his,num,s.pra);
 s.ala=num(o.ala,Object.keys(ALA),1);if(s.gear.alas)s.ala[s.gear.alas.k]=1;s.bag=s.bag.filter(t=>t.s!=='alas'||!(s.ala[t.k]=1));
 s.bes=num(o.bes,Object.keys(BICHO),1e6);s.rec=num(o.rec,Object.keys(REC),9999);s.st=num(o.st,[...Object.keys(MIS),'claim','egg']);
 s.leg=Object.keys(LEG).filter(k=>arr(o.leg).includes(k));s.ach=Object.keys(ACH).filter(k=>arr(o.ach).includes(k));
 s.mis=arr(o.mis).filter(m=>m&&has(MIS,m.k)).slice(0,3).map(m=>({k:m.k,p:n(m.p,0),g:n(m.g,1,1)}));
 for(const k in o.tip||{})if(/^[a-z]{1,12}$/.test(k))s.tip[k]=1;
 noteLeg(s);return s}
const encode=S=>btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function decode(t){try{return clean(JSON.parse(decodeURIComponent(escape(atob(String(t).trim())))))}catch(e){return null}}
// Un personaje por clase, cada uno en KEY-clase. KEYCUAL dice con cuál se juega ('nada' si se borró).
const KEYCUAL=KEY+'-cual',PREF=['mute','music','vm','vs','cal','cam'],keyDe=cl=>KEY+'-'+cl,keyPrevia=cl=>KEY+'-previa-'+cl;
// Antes de convertir una partida de otra versión queda una copia tal cual en keyPrevia. futura: la hizo un juego más nuevo que este
const leeSave=(store,cl)=>{const k=keyDe(cl),mala=KEYBAD+'-'+cl;let t=null;try{t=store.getItem(k)}catch(e){}if(!t)return{S:null};let s=null,o=null;try{o=JSON.parse(t);s=clean(o)}catch(e){}if(s){if(o.v!==SAVEV)try{store.setItem(keyPrevia(cl),t)}catch(e){}return{S:s}}try{store.setItem(mala,t)}catch(e){}return{S:null,bad:true,futura:!!o&&o.v>SAVEV}};
function loadSave(store){
 let c=null;try{c=store.getItem(KEYCUAL)}catch(e){}
 return c&&Object.prototype.hasOwnProperty.call(CLASE,c)?leeSave(store,c):{S:null}}
const writeSave=(store,S)=>{if(!S.cl)return true;try{store.setItem(keyDe(S.cl),JSON.stringify(S));store.setItem(KEYCUAL,S.cl);return true}catch(e){return false}};
// Personajes guardados, por clase
const personajes=store=>{const r={};for(const k in CLASE){const s=leeSave(store,k).S;if(s&&s.cl===k)r[k]=s}return r};
const borraSave=(store,cl)=>{try{if(store.getItem(KEYCUAL)===cl)store.setItem(KEYCUAL,'nada');store.removeItem(keyDe(cl));return true}catch(e){return false}};
// ---------- Partidas de Barro Bravo ----------
// {clase:{S,t,at}} con lo que se entiende. Primero un personaje por clase; después, la partida única de antes si su clase está libre
const viejas=store=>{const r={},lee=k=>{try{const t=store.getItem(k),S=t?clean(JSON.parse(t)):null;return S&&S.cl?{S,t,at:S.at}:null}catch(e){return null}};
 for(const k in CLASE){const p=lee(KEYBB+'-'+k);if(p&&p.S.cl===k)r[k]=p}const u=lee(KEYBB);if(u&&!r[u.S.cl])r[u.S.cl]=u;return r};
// Copia de la original en keyPrevia, comprobada. Sin esa copia no se trae nada
const viejaCopia=(store,cl,t)=>{try{store.setItem(keyPrevia(cl),t);return store.getItem(keyPrevia(cl))===t}catch(e){return false}};
