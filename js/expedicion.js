'use strict';
// Expediciones y mazmorras: un viaje de pasos encadenados, con la vida que te queda y un morral que puedes perder.
const RUNMIN=6,RUNLEN=8,DANMAX=30;
// Cada paso: qué promete y qué arriesga.
const NODE={
 pelea:{n:'Rastro de pelea',d:'Rival normal. Ganas una bendición y botín.',c:'#c8405e'},
 elite:{n:'Huella enorme',d:'Rival de élite. Botín doble y mejor bendición a elegir.',c:'#8a2aa8'},
 fogata:{n:'Fogata',d:'Descansa o afila. No hay pelea.',c:'#e8902c'},
 suceso:{n:'Algo raro',d:'Una decisión con riesgo.',c:'#1e88a8'},
 tesoro:{n:'Grieta que brilla',d:'Tesoro con trampa: puedes perder vida.',c:'#c79a1a'},
 santuario:{n:'Piedra pintada',d:'Elige una bendición a cambio de 12% de tu vida.',c:'#5a9e3a'},
 jefe:{n:'Guarida del jefe',d:'El final del viaje.',c:'#7a1f3a'}};
const runRegs=S=>REG.map((_,i)=>i).filter(i=>S.top>i*10+5),mazOpen=(S,i)=>S.top>i*10+10;
// kind: 'exp' o 'maz'; dan: peligro 0..S.dan
function startRun(S,kind,reg,dan=0){
 if(S.run||S.best<RUNMIN||!REG[reg]||(kind==='maz'?!mazOpen(S,reg):!runRegs(S).includes(reg)))return false;
 dan=clamp(Math.floor(dan)||0,0,Math.min(S.dan,DANMAX));
 S.run={k:kind==='maz'?'maz':'exp',reg,dan,f:kind==='maz'?Math.max(reg*10+8,S.best):Math.max(5,S.best-1),step:0,hp:1,sharp:0,bend:[],opts:[],stage:'ruta',at:null,pick:null,loot:{gold:0,xp:0,bones:0,eggs:0,ash:0,items:[]},perf:0};
 nextNodes(S);return true}
const runLen=R=>R.k==='maz'?RUNLEN+2:RUNLEN;
function nextNodes(S){const R=S.run,n=runLen(R);R.stage='ruta';R.at=null;R.pick=null;
 if(R.step>=n-1){R.opts=['jefe'];return}
 if(R.k==='maz'&&R.step===4){R.opts=['jefe'];return}
 const w={pelea:4,elite:R.step>1?2.2:0,fogata:R.step>1?R.hp<.5?2.4:1.4:0,suceso:2,tesoro:R.step>0?1.3:0,santuario:R.step>0&&R.hp>.3?1.3:0},o=[];
 if(R.step===0){R.opts=['pelea','suceso'];return}
 if(R.step===n-2){R.opts=['fogata','elite'];return}
 while(o.length<3){const ks=Object.keys(w).filter(k=>w[k]&&!o.includes(k)),t=ks.reduce((a,k)=>a+w[k],0);let r=rnd()*t,k=ks[0];for(k of ks)if((r-=w[k])<=0)break;o.push(k)}
 if(!o.some(k=>k==='pelea'||k==='elite'))o[0]='pelea';R.opts=o}
// El Zorro no tiene escudo ni cura propia: en viajes largos lo compensa descansando mejor.
const FOXREST=.1;
const runRisk=R=>1+.22*R.dan+(R.k==='maz'?.35:0);
const runFloor=R=>Math.max(1,Math.round(R.f+R.step*.5+R.dan*2.2));
function runFoe(S){const R=S.run,f=runFloor(R),boss=R.at==='jefe',mid=boss&&R.step<runLen(R)-1,o=[...S.oath];if(R.dan>=8&&!o.includes('manada'))o.push('manada');
 return enemy(f,{plain:!boss,elite:R.at==='elite',reg:R.reg,bi:boss?REG[R.reg].bi[mid?0:1]:undefined,oath:o,hp:(boss?.74:.55)*(1+R.dan*.03),atk:(boss?.72:.56)*(1+R.dan*.03)})}
// El luchador entra con la vida que trae del viaje y el filo de la última fogata.
function runHero(S){const R=S.run,h=hero(S);h.hp=Math.max(1,Math.round(h.max*R.hp));h.atk*=1+R.sharp;return h}
const runEff=R=>R.step%3===2?REG[R.reg].clim[R.step%2]:null;
function enterNode(S,i){const R=S.run,k=R&&R.stage==='ruta'&&R.opts[i];if(!k)return null;R.at=k;
 if(k==='fogata'||k==='suceso'){R.stage='elige';R.ev=k==='suceso'?ri(0,EVEN.length-1):null}
 else if(k==='tesoro'){R.stage='elige'}
 else if(k==='santuario'){R.hp=Math.max(.05,R.hp-.12);offerBend(S,3)}
 else R.stage='pelea';
 return k}
const addLoot=(R,k,n)=>{n=Math.round(n*runRisk(R));R.loot[k]=safe(R.loot[k]+n);return n};
const lootItem=(R,r)=>{const t=mkItem(runFloor(R),r);R.loot.items.push(t);return t};
// Tres bendiciones: al menos una del clan más usado, para poder armar una combinación.
function offerBend(S,n=3){const R=S.run,left=Object.keys(BEND).filter(k=>!R.bend.includes(k));if(!left.length){advance(S);return}
 const c={};R.bend.forEach(k=>c[BEND[k].c]=(c[BEND[k].c]||0)+1);const fav=Object.keys(c).sort((a,b)=>c[b]-c[a])[0]||S.clan,a=left.filter(k=>BEND[k].c===fav),o=a.length?[pick(a)]:[];
 while(o.length<Math.min(n,left.length)){const k=pick(left);if(!o.includes(k))o.push(k)}R.pick=o;R.stage='bendicion'}
function takeBend(S,i){const R=S.run;if(!R||R.stage!=='bendicion'||!R.pick[i])return false;R.bend.push(R.pick[i]);advance(S);return true}
function advance(S){const R=S.run;R.step++;track(S,'node');nextNodes(S)}
// Resultado de una pelea del viaje. Devuelve {end:true,...} si se terminó.
function runFight(S,win,hpLeft,perf=0){const R=S.run;if(!R||R.stage!=='pelea')return null;
 if(!win)return endRun(S,'caida');
 R.hp=clamp(hpLeft+(S.oath.includes("ayuno")?.05:.11)+Math.min(.08,perf*.02)+(S.clan==="zorro"?FOXREST:0),.02,1);R.perf+=perf;R.sharp=0;const f=runFloor(R),el=R.at==='elite',boss=R.at==='jefe',last=boss&&R.step>=runLen(R)-1;
 S.wins++;track(S,'win');if(S.gear.arma)S.mast[S.gear.arma.k]=(S.mast[S.gear.arma.k]||0)+1;if(el)track(S,'elite');if(boss){track(S,'boss');const b=REG[R.reg].bi[last?1:0];S.bk[b]=(S.bk[b]||0)+1}
 const o={gold:addLoot(R,'gold',winGold(f)*(boss?3:el?2:1.1)*goldM(S)),xp:addLoot(R,'xp',winXp(f)*(boss?2:el?1.4:1)*.9)};
 if(el||rnd()<.35)o.item=lootItem(R,Math.max(el?2:1,Math.min(3,rollRar(luckOf(S)+.02*R.dan))));
 if(el&&rnd()<.35){R.loot.bones++;o.bones=1}
 if(boss){R.loot.bones+=2+Math.floor(R.dan/2);o.bones=2+Math.floor(R.dan/2)}
 if(last){R.loot.eggs++;if(S.asc||S.top>=ASCMIN)R.loot.ash+=1+Math.floor(R.dan/3)+(R.k==='maz'?1:0);o.last=true;R.stage='cofre';R.pick=null;R.chest=chest(S);return o}
 offerBend(S,el?4:3);return o}
// Cofre final: eliges 1 de 3. La mazmorra y el peligro acercan los legendarios.
function chest(S){const R=S.run,f=runFloor(R),p=.12+(R.k==='maz'?.25:0)+R.dan*.04+S.pity*.03,out=[],used=[];
 for(let i=0;i<3;i++){let t,n=0;do t=mkItem(f,rnd()<p?4:3);while(t.p&&used.includes(t.p)&&++n<9);if(t.p)used.push(t.p);out.push(t)}
 S.pity=out.some(t=>t.r===4)?0:S.pity+1;return out}
function takeChest(S,i){const R=S.run;if(!R||R.stage!=='cofre'||!R.chest[i])return null;R.loot.items.push(R.chest[i]);return endRun(S,'fin')}
const canLeave=R=>R.stage==='ruta'&&R.step>0;
// why: 'fin' (completa), 'salida' (te retiras con todo), 'caida' (pierdes el 60% y un objeto de cada dos)
function endRun(S,why){const R=S.run,L=R.loot,part=why==='caida'?.4:1,out={end:true,why,reg:R.reg,k:R.k,step:R.step,dan:R.dan,items:[],sold:0};
 S.run=null;out.gold=coins(S,L.gold*part);const x=gainXp(S,L.xp*(why==='caida'?.7:1));out.xp=x.n;out.bones=Math.floor(L.bones*part);out.eggs=why==='fin'?L.eggs:0;out.ash=why==='fin'?L.ash:0;S.bones+=out.bones;S.eggs+=out.eggs;S.ash+=out.ash;
 L.items.forEach((t,i)=>{if(why==='caida'&&i%2)return;if(S.bag.length<S.cap){S.bag.push(t);out.items.push(t)}else{S.gold=safe(S.gold+isell(t));out.sold++}});
 if(why==='caida')S.loss++;
 if(why==='fin'){S.st.runs=st(S,'runs')+1;if(R.k==='maz'){out.first=!S.maz[R.reg];S.maz[R.reg]=(S.maz[R.reg]||0)+1;if(out.first){S.bones+=5;out.bones+=5}}if(R.dan>=S.dan&&S.dan<DANMAX){S.dan=R.dan+1;out.newDan=S.dan}}
 noteLeg(S);return out}
const hurtRun=(R,n)=>{R.hp=Math.max(.03,R.hp-n)};
const healRun=(S,n)=>{S.run.hp=Math.min(1,S.run.hp+n*(S.oath.includes('ayuno')?.5:1))};
// Opciones de los pasos sin pelea: [título, descripción, efecto(S) => texto o null si abre otra cosa]
const FIRE=[
 ['Dormir junto al fuego','Recuperas 40% de la vida.',S=>{healRun(S,.4);return'Despiertas entero.'}],
 ['Afilar y calentar','La próxima pelea haces 30% más de daño.',S=>{S.run.sharp=.3;return'El filo canta.'}],
 ['Contar historias','Recuperas 15% de la vida y ganas experiencia.',S=>{healRun(S,.15);const n=addLoot(S.run,'xp',winXp(runFloor(S.run)));return`+${n} de experiencia al morral.`}]];
const TREAS=[
 ['Meter el brazo','Objeto raro o mejor. 50% de perder 20% de la vida.',S=>{const t=lootItem(S.run,Math.max(2,Math.min(3,rollRar(.12+luckOf(S)))));const h=rnd()<.5;if(h)hurtRun(S.run,.2);return`${iname(t)} al morral.${h?' Algo te mordió.':''}`}],
 ['Meter medio cuerpo','Dos objetos raros o mejores. Pierdes 25% de la vida seguro.',S=>{const a=[0,1].map(()=>lootItem(S.run,Math.max(2,Math.min(3,rollRar(.1+luckOf(S))))));hurtRun(S.run,.25);return`${a.map(iname).join(' y ')} al morral.`}],
 ['Tirar una piedra y juntar lo que caiga','Monedas, sin riesgo.',S=>`+${addLoot(S.run,'gold',winGold(runFloor(S.run))*1.6)} monedas al morral.`]];
const EVEN=[
 {t:'Un viejo juega con huesos',d:'«Tira conmigo. Si sale mamut, ganas.»',o:[
  ['Jugar lo del morral','50%: duplicas las monedas del morral. 50%: pierdes la mitad.',S=>{const L=S.run.loot;if(rnd()<.5){L.gold=safe(L.gold*2);return'¡Mamut! El morral pesa el doble.'}L.gold=Math.floor(L.gold/2);return'Salió rana. El viejo se ríe.'}],
  ['Jugar tu sangre','60%: 2 huesos de jefe. 40%: pierdes 20% de la vida.',S=>{if(rnd()<.6){S.run.loot.bones+=2;return'+2 huesos al morral.'}hurtRun(S.run,.2);return'Pierdes. Duele.'}],
  ['Compartir comida con él','Recuperas 12% de la vida.',S=>{healRun(S,.12);return'Te cuenta cómo era el mundo antes.'}]]},
 {t:'Hongos que brillan',d:'Huelen a trueno y a fruta.',o:[
  ['Comer uno rojo','60%: 45% más de daño en la próxima pelea. 40%: pierdes 15% de la vida.',S=>{if(rnd()<.6){S.run.sharp=.45;return'Ves los golpes antes de darlos.'}hurtRun(S.run,.15);return'Mala idea.'}],
  ['Comer uno azul','Recuperas 25% de la vida, pero olvidas tu última bendición.',S=>{healRun(S,.25);const k=S.run.bend.pop();return k?`Olvidas «${BEND[k].n}».`:'No tenías nada que olvidar.'}],
  ['Juntar para vender','Monedas seguras.',S=>`+${addLoot(S.run,'gold',winGold(runFloor(S.run)))} monedas al morral.`]]},
 {t:'Un cazador atrapado',d:'Un tronco le aprieta la pierna. Se escuchan pasos cerca.',o:[
  ['Levantar el tronco','Pierdes 15% de la vida. Te enseña una bendición.',S=>{hurtRun(S.run,.15);offerBend(S,3);return null}],
  ['Revisarle la bolsa','Un objeto bueno o mejor.',S=>`${iname(lootItem(S.run,Math.max(1,Math.min(3,rollRar(.06)))))} al morral. No te sientes bien con eso.`],
  ['Seguir de largo','Llegas descansado: recuperas 8% de la vida.',S=>{healRun(S,.08);return'No miras atrás.'}]]},
 {t:'El nido enorme',d:'Hay un huevo tibio. La madre no está. Todavía.',o:[
  ['Robar el huevo','55%: un huevo. 45%: la madre vuelve y pierdes 30% de la vida.',S=>{if(rnd()<.55){S.run.loot.eggs++;return'+1 huevo al morral.'}hurtRun(S.run,.3);return'Ella corre más rápido que tú.'}],
  ['Juntar plumas','Monedas seguras.',S=>`+${addLoot(S.run,'gold',winGold(runFloor(S.run))*.9)} monedas al morral.`]]},
 {t:'Pintura fresca en la pared',d:'Alguien pintó tu cara. Hoy.',o:[
  ['Terminar el dibujo','Cambias una bendición al azar por otra elegida.',S=>{if(S.run.bend.length)S.run.bend.splice(ri(0,S.run.bend.length-1),1);offerBend(S,3);return null}],
  ['Romper la pared','Experiencia, y pierdes 10% de la vida.',S=>{hurtRun(S.run,.1);return`+${addLoot(S.run,'xp',winXp(runFloor(S.run))*2)} de experiencia al morral.`}]]},
 {t:'El río crecido',d:'Del otro lado hay humo de comida.',o:[
  ['Cruzar nadando','50%: recuperas 35% de la vida. 50%: pierdes 18%.',S=>{if(rnd()<.5){healRun(S,.35);return'Te reciben con guiso.'}hurtRun(S.run,.18);return'Tragas medio río.'}],
  ['Construir una balsa','Usas 1 objeto del morral. Recuperas 30% de la vida.',S=>{const t=S.run.loot.items.pop();if(!t)return'Sin materiales, das la vuelta larga.';healRun(S,.3);return`Usas ${iname(t)} de remo.`}]]}];
const nodeOpts=S=>{const R=S.run;return R.at==='fogata'?{t:'Fogata',d:'Un rato de calma. Solo alcanza el tiempo para una cosa.',o:FIRE}:R.at==='tesoro'?{t:'Grieta que brilla',d:'Entra un brazo. Con esfuerzo, medio cuerpo.',o:TREAS}:EVEN[R.ev]||EVEN[0]};
function takeOpt(S,i){const R=S.run;if(!R||R.stage!=='elige')return null;const x=nodeOpts(S).o[i];if(!x)return null;const t=x[2](S);if(t===null)return{txt:null};advance(S);return{txt:t}}
