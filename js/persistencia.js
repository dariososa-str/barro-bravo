'use strict';
// Guardado y saneamiento. Una partida nunca se borra por no entenderla: queda una copia en KEYBAD.
// Lo que ya no existe (la arena por turnos: pisos, clanes, reliquias, expediciones) se ignora al cargar.
const KEY='barro-bravo-3',KEYBAD='barro-bravo-rota';
function clean(o){
 if(!o||typeof o!=='object'||o.v!==SAVEV)return null;
 const b=newState(),n=(x,d,lo=0,hi=NUMMAX)=>Number.isFinite(+x)&&x!==null&&x!==''?clamp(Math.floor(+x),lo,hi):d,arr=x=>Array.isArray(x)?x:[],has=(t,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(t,k);
 const num=(src,keys,hi)=>{const r={};for(const k of keys){const v=src&&n(src[k],0,0,hi);if(v)r[k]=v}return r};
 // Los identificadores se renuevan siempre: aunque la partida traiga repetidos, aquí salen únicos.
 const it=t=>{if(!t||!has(KINDS,t.s)||!has(kinds(t.s),t.k))return null;const r=n(t.r,0,0,4),c=KCL[t.k];
  return{i:uid++,f:t.f?1:0,o:t.o?1:0,s:t.s,k:t.k,r,l:n(t.l,1,1,FLOORMAX),c:n(t.c,0,0,COLS.length-1),a:arr(t.a).filter(a=>Array.isArray(a)&&has(STAT,a[0])).slice(0,4).map(a=>[a[0],n(a[1],1,1,1e6)]),e:t.s==='arma'&&has(ELEM,t.e)?t.e:null,p:r!==4||t.s==='alas'?null:has(LEG,t.p)&&HECH[LEG[t.p].h].cl===c?t.p:'h_'+hechDe(c)[0]}};
 const s={...b,cl:has(CLASE,o.cl)?o.cl:null,name:String(o.name||'').slice(0,16)},mia=t=>t&&(t.s==='alas'||KCL[t.k]===s.cl),list=(a,m)=>arr(a).map(it).filter(mia).slice(0,m);
 s.lvl=n(o.lvl,1,1,FLOORMAX);for(const k of['str','agi','vit','spd'])s[k]=n(o[k],b[k],1,1e7);for(const k of['xp','gold','pend','bones','eggs','at'])s[k]=n(o[k],b[k]);
 s.pend=Math.min(s.pend,9999);s.xp=Math.min(s.xp,need(s.lvl)*50);s.cap=24+6*Math.floor((n(o.cap,24,24,CAPMAX)-24)/6);s.asell=n(o.asell,-1,-1,2);
 for(const k of['mute','music'])s[k]=o[k]===undefined?b[k]:!!o[k];s.vm=n(o.vm,55,0,100);s.vs=n(o.vs,80,0,100);s.cal=n(o.cal,0,0,3);s.cam=n(o.cam,100,60,130);
 if(s.cl){for(const k of hechDe(s.cl)){const v=o.hz&&n(o.hz[k],0,0,HMAX);if(v)s.hz[k]=v}s.ord=[...new Set(arr(o.ord))].filter(k=>typeof k==='string'&&hechDe(s.cl).includes(k)&&s.hz[k]);s.pas=num(o.pas,Object.keys(PASIVA),PAMAX);claseAprende(s)}
 s.bag=list(o.bag,CAPMAX+60);s.shop=list(o.shop,6);for(const k in SLOTC){const t=it(o.gear&&o.gear[k]);if(mia(t)&&t.s===k)s.gear[k]=t}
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
// Un personaje por clase, cada uno en KEY-clase. KEYCUAL dice con cuál se juega ('nada' si se borró). KEY a secas es la partida única de antes: se lee y no se toca.
const KEYCUAL=KEY+'-cual',PREF=['mute','music','vm','vs','cal','cam'],keyDe=cl=>KEY+'-'+cl;
const leeSave=(store,k,mala)=>{let t=null;try{t=store.getItem(k)}catch(e){}if(!t)return{S:null};let s=null;try{s=clean(JSON.parse(t))}catch(e){}if(s)return{S:s};try{store.setItem(mala,t)}catch(e){}return{S:null,bad:true}};
function loadSave(store){
 let c=null;try{c=store.getItem(KEYCUAL)}catch(e){}
 if(!c)return leeSave(store,KEY,KEYBAD);
 return Object.prototype.hasOwnProperty.call(CLASE,c)?leeSave(store,keyDe(c),KEYBAD+'-'+c):{S:null}}
const writeSave=(store,S)=>{if(!S.cl)return true;try{store.setItem(keyDe(S.cl),JSON.stringify(S));store.setItem(KEYCUAL,S.cl);return true}catch(e){return false}};
// Personajes guardados, por clase
const personajes=store=>{const r={};for(const k in CLASE){const s=leeSave(store,keyDe(k),KEYBAD+'-'+k).S;if(s&&s.cl===k)r[k]=s}return r};
const borraSave=(store,cl)=>{try{if(store.getItem(KEYCUAL)===cl)store.setItem(KEYCUAL,'nada');store.removeItem(keyDe(cl));return true}catch(e){return false}};
