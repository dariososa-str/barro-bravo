'use strict';
// Ayudas comunes de la interfaz y estado global de la partida (S).
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=n=>Math.round(n).toLocaleString('es',{notation:n>=1e5?'compact':'standard'});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const loaded=loadSave(localStorage);
let S=loaded.S&&loaded.S.cl?loaded.S:newState();if(!S.shop.length)stock(S);fillMis(S);
let saveOk=true;const save=()=>{S.at=Date.now();noteLeg(S);saveOk=writeSave(localStorage,S)};
// 3D: si el equipo no puede, queda la versión 2D
let D3=null,slow=1;try{if(window.THREE&&window.make3D)D3=make3D($('gl'))}catch(e){D3=null}
const on3=()=>D3&&!S.flat;
$('gl').addEventListener('webglcontextlost',()=>{D3=null;$('gl').hidden=true;$('gl').style.display='none';view()});
