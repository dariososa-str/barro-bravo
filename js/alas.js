'use strict';
// Alas: recetas, fábrica y colección. Sin DOM. S.ala guarda las que ya tienes (para siempre, sin ocupar mochila); la puesta va en S.gear.alas.
// receta: [jefe que da la esencia (índice de JEFES), zona de los recursos, comunes, raros]
const RECETA={
 mariposa:[0,0,12,2],hada:[0,0,18,3],angel:[0,0,24,5],
 hoja:[1,1,15,3],luna:[1,1,20,4],cuervo:[1,1,25,5],
 hueso:[2,2,18,3],murcielago:[2,2,24,5],
 escarcha:[4,3,20,4],cristal:[4,3,26,5],
 engranaje:[3,4,20,4],espadas:[3,4,25,5],serafin:[3,4,30,6],
 fenix:[5,5,22,4],dragon:[5,5,30,6],demonio:[6,5,35,8],
 gallina:[7,9,30,6],quetzal:[8,6,28,6],aurora:[9,7,30,7],manto:[10,8,32,8]};
const alaPide=k=>{const[j,z,c,r]=RECETA[k];return{j,z,c,r,oro:winGold(JEFES[j].lv)*10}};
// Lo que pide y lo que tienes: [nombre, color, tienes, pide, dónde]
function alaFalta(S,k){const p=alaPide(k),B=BIOMA[p.z].n;return[
 [JEFES[p.j].es,JEFES[p.j].c,S.his.e[p.j]||0,1,`La suelta ${BICHO[JEFES[p.j].k].n}. Segura la primera vez; después, con suerte creciente.`],
 [...REC['c'+p.z],S.rec['c'+p.z]||0,p.c,`Criaturas de ${B}.`],
 [...REC['r'+p.z],S.rec['r'+p.z]||0,p.r,`Élites, gigantes y subjefes de ${B}. A veces, cualquier criatura.`],
 ['Monedas','#ffd447',S.gold,p.oro,'']]}
const alaLista=(S,k)=>!S.ala[k]&&alaFalta(S,k).every(x=>x[2]>=x[3]),alasListas=S=>Object.keys(RECETA).filter(k=>alaLista(S,k));
const alaCerca=C=>{const r=C&&C.campo&&C.R.find(r=>r.k==='aldea');return!!r&&near(C.h,r)<14*CQ};
// La fuerza de las alas crece con tu nivel (heroeClase le pone el nivel)
function alaPone(S,k){if(k&&!S.ala[k])return false;if(k)S.gear.alas={i:idNuevo(),f:0,o:0,s:'alas',k,r:3,l:S.lvl,c:0,a:[],e:null,p:null};else delete S.gear.alas;return true}
function alaFabrica(S,k){if(!RECETA[k]||!alaLista(S,k))return false;const p=alaPide(k);S.his.e[p.j]--;S.rec['c'+p.z]-=p.c;S.rec['r'+p.z]-=p.r;S.gold-=p.oro;S.ala[k]=1;return alaPone(S,k)}
