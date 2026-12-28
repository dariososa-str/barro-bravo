'use strict';
// Ayudas comunes de la interfaz y estado global de la partida (S).
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=n=>Math.round(n).toLocaleString('es',{notation:n>=1e5?'compact':'standard'});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const loaded=loadSave(localStorage);
let S=loaded.S&&loaded.S.cl?loaded.S:newState();
const partidaLista=()=>{if(!S.shop.length)stock(S);fillMis(S)};if(S.cl)partidaLista();
// saveSale: la página se está por recargar o el juego se abrió en otra pestaña, ya no se escribe. saveSuc: hay algo nuevo para el archivo de la carpeta
let saveOk=true,saveSale=false,saveSuc=true;const recarga=()=>{saveSale=true;location.reload()};
const save=()=>{if(saveSale)return;saveSuc=true;if(CU&&CU.campo)praSitua(S,CU);S.at=Date.now();noteLeg(S);saveOk=writeSave(localStorage,S)};
let D3=null;try{if(window.THREE)D3=makeTaller3D($('gl'))}catch(e){D3=null}
$('gl').addEventListener('webglcontextlost',()=>{D3=null;save();box('<h2>Se perdió el dibujo 3D</h2><p>El navegador liberó la placa gráfica. Tu partida está guardada: recarga la página para seguir.</p>')});
