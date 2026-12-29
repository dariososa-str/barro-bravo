'use strict';
// El Vigía Ancestral: la guardia que encendía los fuegos de las atalayas. Armas, conjunto y lo que hacen. Sin DOM ni Three.js.
// No depende de ningún lugar: hoy sus piezas salen en la región de nivel 175 a 200 (la isla), y pueden pasar a otra cambiando solo VIGR.
const VIGR=9; // región de donde sale hoy (índice de BIOMA)
// Las piezas y armas de gallina que reemplaza, y a cuál pasan. Se usa al cargar partidas de la versión 6 o anterior: nunca quitar
const VIGMIGRA={arma:{guerrero_sarten:'guerrero_campana',mago_huevo:'mago_brasero',arquero_plumas:'arquero_almena',nigromante_pata:'nigromante_candil',asesina_crestas:'asesina_relevo'},
 pieza:{c_gallo:'c_vigiag',c_huevo:'c_vigiam',c_plumero:'c_vigiaa',c_clueca:'c_vigian',c_cresta:'c_vigias'}};
// Conserva todo lo del objeto (identidad, rareza, nivel, atributos, mejora, retemplado, durabilidad, protección): solo cambia qué pieza es
const vigiaMigra=t=>{if(!t||typeof t!=='object'||typeof t.k!=='string')return t;const m=VIGMIGRA[t.s==='arma'?'arma':'pieza'];return Object.prototype.hasOwnProperty.call(m,t.k)?{...t,k:m[t.k]}:t};
// ---------- Tercer golpe (H) de cada arma ----------
function vigiaArma(C,H,a){const h=C.h,F=h.f,k=F.wk;
 // la campana devuelve los proyectiles en cualquier golpe y aturde en el tercero
 if(k==='guerrero_campana'){let n=0;for(const s of C.shots)if(s.l>0&&near(s,h)<3&&Math.abs(giro(a,Math.atan2(s.x-h.x,s.z-h.z)))<1.5){s.l=0;s.mudo=1;n++;if(n<9)claseTiro(C,'devuelto',Math.atan2(-s.vx,-s.vz),.45,{v:15,alc:11,r:.35})}
  C.shots=C.shots.filter(s=>!s.mudo);if(H){for(const m of cercanos(C,h,3.2*amp(F)))if(!BICHO[m.k].boss){m.st='mareo';m.t=BICHO[m.k].big?.7:1.3;m.y=0}}if(H||n)emit(C,'campana',{x:h.x,z:h.z,H})}
 if(!H)return;
 if(k==='arquero_almena')for(const o of[-.42,-.21,.21,.42])claseTiro(C,'saeta',a+o,.42,{v:18,alc:10,r:.3,perf:1,o:{emp:1}});
 if(k==='nigromante_candil'){const l=C.siervos.filter(s=>s.k==='centinela');if(l.length<3){const hp=Math.round(h.max*.3);claseAliado(C,'centinela',h.x+Math.sin(a)*1.4,h.z+Math.cos(a)*1.4,{vida:12,mult:.42,cada:.8,hp,max:hp})}else l.forEach(s=>s.vida=Math.max(s.vida,8))}
 if(k==='asesina_relevo'){const m=cercanos(C,h,2.8)[0];if(m)claseArea(C,'cortes',m.x,m.z,{r:1.1,cada:.12,dur:.6,mult:.2,o:{emp:.3}})}}
// La brasa del báculo deja una hoguera donde cae
const vigiaEstalla=(C,s)=>{if(s.k==='brasa')claseArea(C,'hoguera',s.x,s.z,{r:1.9,cada:.5,dur:3,mult:.24,o:{burn:.2,emp:0}})};
// ---------- Conjunto completo: cada vuelta deja una luz de guardia ----------
// Quema a los enemigos y protege a quien esté adentro, también a los compañeros. Hay una sola por jugador
const VIGL={r:2.4,dur:3,cada:.5,mult:.2,red:.1};
const vigiaLuz=C=>{C.areas=C.areas.filter(a=>a.k!=='guardia');claseArea(C,'guardia',C.h.x,C.h.z,{r:VIGL.r,cada:VIGL.cada,dur:VIGL.dur,mult:VIGL.mult,o:{burn:.1,emp:.5}})};
const vigiaGuarda=C=>C.J.some(J=>J.areas.some(a=>a.k==='guardia'&&near(a,C.h)<a.r))?1-VIGL.red:1;
