'use strict';
// Arma el archivo de personajes de prueba de G.1. Uso: node docs/valdraz/auditoria/scripts/personajes_prueba.js
// Bruno: guerrero de nivel 10, para la aldea y la Pradera. Lía: maga de nivel 200 con todos los tótems encendidos, las guaridas abiertas y las llaves de las mazmorras, para recorrer regiones y mazmorras.
// Son inventados: no salen de ninguna partida. Se cargan desde el juego con "Cargar un archivo".
const fs=require('fs'),path=require('path'),{G,nivel,viste}=require('./comun.js'),SAL=path.join(__dirname,'../prueba_g1/valdraz-prueba.json');
function arma(cl,nombre,L,q,at){const S=viste(nivel(cl,L),q);S.name=nombre;S.gold=winG(L);S.pra.s=777;S.pra.w={0:1};S.at=at;return S}
const winG=L=>G.winGold(L)*40,A=Date.UTC(2026,11,29);
const a=arma('guerrero','Bruno',10,'promedio',A+1),b=arma('mago','Lía',200,'promedio',A);
b.pra.t={0:1,1:1,2:1};b.his.k=G.JEFN;G.JEFES.forEach((_,i)=>b.his.v[i]=1);b.cue=G.CUEMAX;b.ala={aurora:1};G.alaPone(b,'aurora');G.eligeEspec(b,'arcanista');
for(const o of G.praMundo(777).O)if(o.k==='totem')b.pra.w[o.room]=b.pra.m[o.room]=1;
const pjs={};for(const S of[a,b]){const s=G.clean(JSON.parse(JSON.stringify(S)));if(!s||s.cl!==S.cl)throw Error('personaje inválido: '+S.name);pjs[S.cl]={t:JSON.stringify(s)}}
const txt=G.archArma(pjs),L=G.archLee(txt);if(L.err||Object.keys(L.pjs).length!==2)throw Error('archivo inválido');
fs.writeFileSync(SAL,txt+'\n');
for(const k in L.pjs){const s=L.pjs[k].S,h=G.heroeClase(s);console.log(s.name,s.cl,s.lvl,'vida',Math.round(h.max||h.hp||h.vida),'hechizos',Object.keys(s.hz).length,'equipo',Object.keys(s.gear).join(' '),'tótems',Object.keys(s.pra.w).length,'pend',s.pend)}
