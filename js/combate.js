'use strict';
// Números de pelea que comparten la cueva y el mundo abierto: el luchador del jugador, la defensa y el rival de referencia.
const petStage=p=>p.l>=18?2:p.l>=8?1:0,petF=p=>(1+.05*(p.l-1))*PRAR[p.r||0][2]*(1+.12*petStage(p));
// Parte del daño que pasa la defensa de b
const mit=(a,b)=>1-b.def/(b.def+30+10*a.lvl);
// o: name, lvl, str, agi, vit, spd, gear, mods (listas de bonificaciones), hpMul, atkMul, rageM, pet
function fighter(o){
 const st={str:o.str,agi:o.agi,vit:o.vit,spd:o.spd},b={};let def=0;
 for(const s in o.gear){const t=o.gear[s];if(!t)continue;for(const[k,n]of t.a){if(k in st)st[k]+=n;else b[k]=(b[k]||0)+n/1000}if(s!=='arma')def+=ipow(t)}
 for(const m of[...gearMods(o.gear,o.lvl),...o.mods])for(const k in m)b[k]=(b[k]||0)+m[k];
 // la Rapidez que supera a la natural de tu nivel (equipo y entrenamiento) acelera los golpes; después, los límites
 b.vatk=(b.vatk||0)+RAPVATK*Math.max(0,st.spd-o.lvl-5)/(10+1.2*o.lvl);for(const k in b)b[k]=k==='block'||k==='crit'?b[k]:limita(k,b[k]);
 const w=o.gear.arma,W=w?kinds('arma')[w.k]:['Puños',1,.8,0,0,.05],{mods,hpMul,atkMul,...rest}=o;
 return{...rest,...st,bon:b,def:def*(1+(b.def||0)),max:Math.max(1,Math.round(safe((72+st.vit*11+o.lvl*12)*hpMul*(1+(b.hp||0))))),atk:safe((5+st.str*1.2+(w?ipow(w):5))*atkMul*(1+(b.atk||0))),el:w&&w.e||null,
  rageM:o.rageM*(1+(b.rage||0)),critM:1.7+(b.critd||0),leech:b.leech||0,dodge:b.dodge||0,slow:W[2],block:limita('block',W[4]+(b.block||0)),crit:limita('crit',W[5]+.03+(b.crit||0)+st.agi*AGICRIT)}}
// Rival de referencia por nivel: vida, ataque y defensa. Cada criatura toma una parte (BICHO). Entre niveles se interpola.
const REFN=[[1,107,17.9,4.75],[2,128,22.7,8.7],[3,160,28.7,14],[4,228,41,19.4],[5,260,48.4,26.8],[7,355,66.6,43.5],[10,522,98.2,77.3],[15,871,145,155],[20,1315,226,209],[25,1770,300,265],[30,2340,407,327],[35,2760,453,393],[40,3320,567,463],[45,3970,676,525],[50,4700,742,603],[60,6330,959,742],[75,8570,1340,956],[100,15000,1970,1310],[125,22700,2690,1670],[150,30900,3510,2040],[175,39500,4250,2400],[200,49300,5340,2780],[220,56695,6034,3058]];
function refNivel(f){f=clamp(f,1,NIVMAX+20);let i=REFN.findIndex(r=>r[0]>f);if(i<0)i=REFN.length-1;const a=REFN[i-1],b=REFN[i],q=Math.log(f/a[0])/Math.log(b[0]/a[0]);return[1,2,3].map(j=>a[j]*(b[j]/a[j])**q)}
