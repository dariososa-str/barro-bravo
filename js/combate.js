'use strict';
// Números de pelea que comparten la cueva y el mundo abierto: el luchador del jugador, la defensa y el rival de referencia.
const petStage=p=>p.l>=18?2:p.l>=8?1:0,petF=p=>(1+.05*(p.l-1))*PRAR[p.r||0][2]*(1+.12*petStage(p));
// Parte del daño que pasa la defensa de b
const mit=(a,b)=>1-b.def/(b.def+30+10*a.lvl);
// o: name, lvl, str, agi, vit, spd, gear, mods (listas de bonificaciones), hpMul, atkMul, rageM, pet
function fighter(o){
 const st={str:o.str,agi:o.agi,vit:o.vit,spd:o.spd},b={};let def=0;
 for(const s in o.gear){const t=o.gear[s];if(!t)continue;for(const[k,n]of t.a)st[k]+=n;if(s!=='arma')def+=ipow(t)}
 for(const m of[...gearMods(o.gear),...o.mods])for(const k in m)b[k]=(b[k]||0)+m[k];
 const w=o.gear.arma,W=w?kinds('arma')[w.k]:['Puños',1,.8,0,0,.05],{mods,hpMul,atkMul,...rest}=o;
 return{...rest,...st,bon:b,def:def*(1+(b.def||0)),max:Math.max(1,Math.round(safe((72+st.vit*11+o.lvl*12)*hpMul*(1+(b.hp||0))))),atk:safe((5+st.str*1.2+(w?ipow(w):5))*atkMul*(1+(b.atk||0))),el:w&&w.e||null,
  rageM:o.rageM*(1+(b.rage||0)),critM:1.7+(b.critd||0),leech:b.leech||0,dodge:b.dodge||0,slow:W[2],block:Math.min(.6,W[4]+(b.block||0)),crit:clamp(W[5]+.03+(b.crit||0),0,.65)}}
// Rival de referencia por nivel: vida, ataque y defensa. Cada criatura toma una parte (BICHO). Entre niveles se interpola.
const REFN=[[1,107,17.9,4.75],[2,128,22.7,8.7],[3,160,28.7,14],[4,228,41,19.4],[5,260,48.4,26.8],[7,355,66.6,43.5],[10,522,98.2,77.3],[15,871,145,155],[20,1315,226,209],[25,1907,340,265],[30,2598,475,327],[35,3414,740,393],[40,4458,980,463],[45,5782,1144,525],[50,7159,1390,603],[60,9961,1815,742],[80,18602,3579,1029],[100,30493,7300,1308],[150,77877,16370,2037],[200,153733,31111,2775],[300,411642,79749,4203]];
function refNivel(f){f=clamp(f,1,FLOORMAX);let i=REFN.findIndex(r=>r[0]>f);if(i<0)i=REFN.length-1;const a=REFN[i-1],b=REFN[i],q=Math.log(f/a[0])/Math.log(b[0]/a[0]);return[1,2,3].map(j=>a[j]*(b[j]/a[j])**q)}
