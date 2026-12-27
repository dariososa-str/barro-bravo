'use strict';
// Progresión: estado de la partida, niveles, talentos, misiones, logros, premios y ascenso.
const SAVEV=2;
const need=l=>18+l*15;
function newState(){const w=mkItem(1,0,'arma');w.k='garrote';const p=mkItem(1,0,'torso');p.k='pieles';p.c=5;
 return{v:SAVEV,name:'Gruk',clay:0,head:0,hair:7,hairC:1,beard:1,paint:0,cape:0,title:null,
  lvl:1,xp:0,gold:60,floor:1,best:1,top:1,cue:0,pra:praNueva(),str:6,agi:6,vit:6,spd:6,pend:0,sk:{cabezazo:1},eq:['cabezazo'],clan:null,tal:{},ia:'equilibrado',
  gear:{arma:w,torso:p},bag:[],shop:[],sets:[{},{},{}],cap:24,asell:-1,seen:['garrote'],mast:{},pity:0,
  his:hisNueva(),ala:{},bes:{},rec:{},pets:{},pet:null,eggs:0,bones:0,tot:{},rel:[],relOn:[],brew:{vida:1},gym:{},mis:[],ach:[],st:{},bk:{},hist:[],leg:[],
  boon:null,enc:null,wins:0,loss:0,streak:0,chest:0,gift:{d:0,n:0},daily:0,at:0,
  asc:0,ash:0,fog:{},oath:[],run:null,maz:{},dan:0,lore:{},
  wild:false,stay:false,stopB:false,auto:true,chain:false,tact:true,speed:1,mute:false,flat:false,music:true,vm:55,vs:80,cal:0,guide:false,tip:{}}}
// ---------- Talentos ----------
const talPts=S=>S.lvl<CLANLV?0:Math.floor((Math.min(S.lvl,95)-2)/3)+fogL(S,'talento');
const talUsed=S=>Object.values(S.tal).reduce((a,b)=>a+b,0),talLeft=S=>talPts(S)-talUsed(S);
const tk=(c,k)=>c+'.'+k,treeUsed=(S,c)=>CLAN[c].t.reduce((n,x)=>n+(S.tal[tk(c,x.k)]||0),0);
const belowUsed=(S,c,t)=>CLAN[c].t.reduce((n,x)=>n+(x.t<t?S.tal[tk(c,x.k)]||0:0),0);
function talWhy(S,c,k){const x=CLAN[c].t.find(x=>x.k===k),r=S.tal[tk(c,k)]||0;if(!x)return'No existe';if(!S.clan)return'Elige un clan primero';if(r>=x.max)return'Completo';if(x.t>3&&S.clan!==c)return`Solo para el ${CLAN[c].n}`;if(belowUsed(S,c,x.t)<TIER[x.t])return`Pide ${TIER[x.t]} puntos en escalones anteriores`;if(talLeft(S)<1)return'Sin puntos';return null}
function learnTal(S,c,k){if(talWhy(S,c,k))return false;S.tal[tk(c,k)]=(S.tal[tk(c,k)]||0)+1;return true}
// Quita lo que ya no cumple requisitos o sobra (cambio de clan, partidas viejas o editadas).
function fixTal(S){let ch=true;while(ch){ch=false;for(const c in CLAN)for(const x of[...CLAN[c].t].reverse()){const i=tk(c,x.k),r=S.tal[i];if(!r)continue;if(r>x.max||!S.clan||x.t>3&&S.clan!==c||belowUsed(S,c,x.t)<TIER[x.t]||talLeft(S)<0){if(r>x.max)S.tal[i]=x.max;else if(!--S.tal[i])delete S.tal[i];ch=true}}}return S}
const talMods=S=>Object.entries(S.tal).map(([i,n])=>{const[c,k]=i.split('.'),x=CLAN[c]&&CLAN[c].t.find(x=>x.k===k);return x?scaleMod(x.m,Math.min(n,x.max)):null}).filter(Boolean);
// ---------- El luchador del jugador ----------
const relMax=S=>RELMAX+fogL(S,'altar');
const mastL=(S,k)=>Math.min(10,Math.floor(Math.sqrt((S.mast[k]||0)/2)));
const heroMods=S=>[S.clan&&{bon:CLAN[S.clan].bon},...talMods(S),...S.relOn.map(k=>({bon:REL[k][1]})),S.gear.arma&&{bon:{atk:.02*mastL(S,S.gear.arma.k)}},...(S.run?S.run.bend.map(k=>BEND[k].m):[]),fogL(S,'pulmon')?{fx:{air:fogL(S,'pulmon')}}:null].filter(Boolean);
const hero=S=>{if(S.cl)return heroeClase(S);const F=1+.06*fogL(S,'fuego'),b=S.run?null:S.boon;return fighter({name:S.name,lvl:S.lvl,str:S.str,agi:S.agi,vit:S.vit,spd:S.spd,sk:S.sk,eq:S.eq,gear:S.gear,clay:S.clay,head:S.head,hair:S.hair,hairC:S.hairC,beard:S.beard,paint:S.paint,cape:S.cape,
 pet:S.pet&&S.pets[S.pet]?{k:S.pet,...S.pets[S.pet]}:null,title:S.title&&ACH[S.title]?ACH[S.title][0]:'',mods:heroMods(S),mul:1,hpMul:F*(1+tot(S,'vida'))*(1+(b?b.hp:0)),atkMul:F*(1+tot(S,'fuerza'))*(1+(b?b.atk:0)),rageM:1+tot(S,'furia'),
 healM:S.oath.includes('ayuno')?.5:1,ai:S.auto,ia:S.ia,ing:1,tino:.55})};
// ---------- Subir de nivel ----------
function gainXp(S,n){n=Math.round(safe(n)*(1+tot(S,'sabio'))*(1+.08*fogL(S,'saber')));S.xp=safe(S.xp+n);let ups=0;while(S.xp>=need(S.lvl)&&S.lvl<FLOORMAX){S.xp-=need(S.lvl);S.lvl++;S.pend++;ups++;for(const k in STAT)S[k]++;if(S.cl){S.best=S.top=Math.max(S.best,S.lvl);claseAprende(S);stock(S)}}return{n,ups}}
function choices(S){if(S.cl)return claseElige(S);const out=[],tags=S.eq.map(k=>SK[k].tag).filter(Boolean),can=Object.keys(SK).filter(k=>(S.sk[k]||0)<MAXR&&(S.pet||(k!=='silbido'&&k!=='amigo')));
 // las que ya usas y las que combinan con tu equipo aparecen un poco más
 const w=k=>rnd()*(S.eq.includes(k)?1.35:1)*(S.sk[k]?1.15:1)*(SK[k].tag&&tags.includes(SK[k].tag)?1.1:1);
 for(const k of can.map(k=>[w(k),k]).sort((a,b)=>b[0]-a[0]).slice(0,2).map(x=>x[1])){const r=S.sk[k]||0;out.push({k,n:SK[k].n,h:r?`Sube a rango ${r+1}`:SK[k].cd?'Habilidad nueva':'Pasiva nueva',d:sdesc(k,r+1)})}
 for(const s of Object.keys(STAT).sort(()=>rnd()-.5).slice(0,3-out.length))out.push({s,n:`+4 de ${STAT[s].toLowerCase()}`,h:'Entrenamiento',d:{str:'Pegas más fuerte.',agi:'Esquivas más y fallas menos.',vit:'Aguantas más golpes.',spd:'Actúas más seguido.'}[s]});
 return out}
function take(S,c){if(S.pend<1)return;if(c.hz)S.hz[c.hz]=Math.min(HMAX,(S.hz[c.hz]||0)+1);else if(c.pa)S.pas[c.pa]=Math.min(PAMAX,(S.pas[c.pa]||0)+1);else if(c.k){S.sk[c.k]=Math.min(MAXR,(S.sk[c.k]||0)+1);if(SK[c.k].cd&&!S.eq.includes(c.k)&&S.eq.length<4)S.eq.push(c.k)}else S[c.s]+=4;S.pend--}
// ---------- Equipo recomendado ----------
// Valora daño y aguante reales del luchador resultante y suma los efectos que de verdad aprovecha su estilo.
const tree=S=>{const t={};for(const c in CLAN)t[c]=treeUsed(S,c)+(S.clan===c?3:0);return t};
function rateHero(S,h){const L=Math.max(S.lvl,S.best),m=1-Math.min(.9,h.def/(h.def+30+10*L)),t=tree(S),n=Object.values(t).reduce((a,b)=>a+b,0)||1,off=1+.35*((t.zorro+t.colmillo)/n-(t.mamut/n)),def=2-off;
 const dps=h.atk*(1+h.crit*(h.critM-1))*(1/(1-Math.min(.75,h.combo)))/h.slow*(.6+.8*h.spd/(h.spd+L*1.2+10))*(1+h.con*.6),ehp=h.max/m/(1-h.red)/(1-clamp(.06+h.dodge,0,.45))/(1-h.block*.65)*(1+h.leech*3);
 let x=off*Math.log(dps)+def*Math.log(ehp)+(h.el?h.elp*.35:0);
 const F=h.fx,eq=h.M?[]:h.eq,dots=!!h.el&&h.el!=='hielo'||F.sangra||eq.some(k=>['brasa','abejas'].includes(k)),reac=(h.el||F.sangra||eq.some(k=>SK[k].uso==='estado'||k==='pisoton'))&&(h.tag||eq.some(k=>SK[k].tag)),sh=F.escudoIni||F.healShield||F.contraEsc||F.perfEsc||eq.includes('endurecer');
 for(const k in F){let w=FX[k].w*F[k];
  if(['petAmp','petHaste'].includes(k)&&!h.pet)w=0;if(k==='elemDoble'&&!h.el)w=0;if(k==='quemaAcum'&&h.el!=='fuego'&&!h.eq.includes('brasa'))w=0;if(k==='venSin'&&h.el!=='veneno'&&!F.elemDoble)w=0;if(k==='dotAmp'&&!dots)w=0;if(['reacAmp','reacRage'].includes(k)&&!reac)w=0;
  if(['muroPega','escudoExpl'].includes(k)&&!sh)w*=.15;if(k==='sangraMarca'&&!F.sangra)w=0;if(k==='frioQuiebra'&&h.el!=='hielo'&&!h.eq.includes('pisoton'))w*=.3;if(['critCd','sangra'].includes(k))w*=clamp(h.crit/.2,.4,2);if(k==='comboCrec')w*=clamp(h.combo/.15,.3,2.5);if(['skillAmp','ecoHab','ahorro','critCd'].includes(k))w*=Math.min(1,h.eq.length/3);
  x+=w*({o:off,d:def,c:1+.4*t.buho/n}[FX[k].q])}
 if(h.M){const M=h.M;x+=Math.log((1+M.vatk)*(1+M.cdr*.6)*(1+M.area*.4)*(1+M.gig*.3)*(1+M.ejec*.25)*(1+M.sierv*(S.cl==='nigromante'?.35:.08))*(1+M.vel*.5)*(1+M.rage*.1))+Math.log(1+M.regen*18+M.kheal*5+M.thorn*.1)+.13*Object.keys(h.pot).length}
 return x}
const rateGear=(S,g)=>rateHero(S,hero({...S,gear:g}));
// Busca la mejor combinación completa: parte de lo puesto y también de cada conjunto posible, y mejora casilla por casilla.
function bestGear(S){
 const all=[...Object.values(S.gear).filter(Boolean),...S.bag],by=s=>all.filter(t=>t.s===s),starts=[{...S.gear}];
 const SS=SETSD(S.cl);for(const k in SS){const g={...S.gear};let n=0;for(const[s,v]of Object.entries(SS[k][1])){const t=by(s).filter(t=>t.k===v).sort((a,b)=>ipow(b)-ipow(a))[0];if(t){g[s]=t;n++}}if(n>1)starts.push(g)}
 let best=null,bx=-1/0;
 for(const st of starts){let g=st,x=rateGear(S,g),ch=true,n=0;while(ch&&n++<6){ch=false;for(const s in S.cl?SLOTC:SLOTS)for(const t of by(s)){if(g[s]===t)continue;const h={...g,[s]:t},y=rateGear(S,h);if(y>x+1e-9){g=h;x=y;ch=true}}}if(x>bx){bx=x;best=g}}
 return best}
function wear(S,t){const i=S.bag.indexOf(t);if(i<0)return false;const o=S.gear[t.s];S.bag.splice(i,1);if(o)S.bag.push(o);S.gear[t.s]=t;return true}
function wearBest(S){const g=bestGear(S);let n=0;for(const s in g)if(g[s]&&S.gear[s]!==g[s]&&wear(S,g[s]))n++;return n}
// ---------- Encuentros del camino ----------
const boon=(S,hp,atk)=>{S.boon={hp,atk}};
const ENC=[
 {t:'Una fogata encendida',d:'No hay nadie cerca. El fuego todavía calienta.',o:[
  ['Descansar','+20% de vida en la próxima pelea.',()=>true,S=>{boon(S,.2,0);return'Duermes como una piedra.'}],
  ['Revisar las cenizas','60%: monedas. 40%: te quemas y peleas con 15% menos de vida.',()=>true,(S,f)=>{if(rnd()<.6)return`Encuentras ${coins(S,30+f*9)} monedas.`;boon(S,-.15,0);return'¡Ay! Había brasas debajo.'}]]},
 {t:'La mercadera tuerta',d:'Abre su manta y te guiña el único ojo que tiene.',o:[
  ['Comprar a ciegas','Un objeto raro o mejor.',(S,f)=>S.gold>=40+f*14,(S,f)=>{S.gold-=40+f*14;return give(S,mkItem(Math.max(1,S.best),Math.max(2,rollRar(.08))))},f=>`Cuesta ${40+f*14} monedas.`],
  ['Contarle un chiste','Se ríe y te da unas monedas.',()=>true,(S,f)=>`Te tira ${coins(S,8+f*3)} monedas.`]]},
 {t:'Una cueva oscura',d:'Algo brilla al fondo. Algo también respira.',o:[
  ['Entrar','55%: objeto raro o mejor. 45%: peleas con 20% menos de vida.',()=>true,S=>{if(rnd()<.55)return give(S,mkItem(Math.max(1,S.best),Math.max(2,rollRar(.05))));boon(S,-.2,0);return'Lo que respiraba era un oso. Sales corriendo.'}],
  ['Gritar y escuchar el eco','Aprendes algo: experiencia segura.',()=>true,(S,f)=>`Ganas ${gainXp(S,10+f*5).n} de experiencia.`]]},
 {t:'Un cachorro con hambre',d:'Te mira y mueve la cola.',o:[
  ['Compartir la comida','Tu mascota sube un nivel. Sin mascota, el cachorro te trae un hueso.',(S,f)=>S.gold>=20+f*6,(S,f)=>{S.gold-=20+f*6;const p=S.pet&&S.pets[S.pet];if(p&&p.l<PETMAX){p.l++;return`${PETS[S.pet].n} sube al nivel ${p.l}.`}S.bones++;return'Te trae un hueso de jefe.'},f=>`Cuesta ${20+f*6} monedas.`],
  ['Rascarle la oreja','+10% de vida en la próxima pelea.',()=>true,S=>{boon(S,.1,0);return'Te vas de buen humor.'}]]},
 {t:'La piedra que zumba',d:'Tiene marcas talladas y está tibia.',o:[
  ['Apoyar la frente','+25% de daño en la próxima pelea.',()=>true,S=>{boon(S,0,.25);return'Sientes la fuerza de los abuelos.'}],
  ['Partirla','50%: 2 huesos de jefe. 50%: nada.',()=>true,S=>{if(rnd()<.5){S.bones+=2;return'Adentro había 2 huesos de jefe.'}return'Era solo una piedra.'}]]},
 {t:'La apuesta de la tribu',d:'Dos caracoles corren una carrera muy lenta.',o:[
  ['Apostar por el gordo','50%: ganas lo apostado. 50%: lo pierdes.',S=>S.gold>=20,S=>{const n=Math.round(S.gold*.2);if(rnd()<.5){coins(S,n);return`¡Llega primero! Ganas ${n} monedas.`}S.gold-=n;return`Se durmió. Pierdes ${n} monedas.`},(f,S)=>`Apuestas ${Math.round(S.gold*.2)} monedas.`],
  ['Vender agua al público','Monedas seguras.',()=>true,(S,f)=>`Juntas ${coins(S,10+f*4)} monedas.`]]}];
// ---------- Misiones y logros ----------
const MIS={win:['Gana peleas',5,12],crit:['Da golpes críticos',8,20],skill:['Usa habilidades',10,25],ulti:['Desata tu furia',3,6],boss:['Vence jefes',1,2],pet:['Haz actuar a tu mascota',8,18],elite:['Vence rivales de élite',2,4],elem:['Activa el elemento de tu arma',5,12],forge:['Funde objetos en la forja',1,2],coin:['Gana monedas peleando',0,0],perf:['Consigue respuestas perfectas',3,8],reac:['Provoca reacciones',4,10],node:['Avanza pasos en expediciones',4,9]};
function newMis(S){const has=S.mis.map(m=>m.k),ks=Object.keys(MIS).filter(k=>!has.includes(k)&&(k!=='pet'||S.pet)&&(k!=='node'||S.best>=RUNMIN)&&(k!=='elem'||(S.gear.arma&&S.gear.arma.e)));const k=pick(ks);return{k,p:0,g:k==='coin'?100+S.best*45:ri(MIS[k][1],MIS[k][2])}}
const fillMis=S=>{while(S.mis.length<3)S.mis.push(newMis(S))};
const track=(S,k,n=1)=>{S.st[k]=safe((S.st[k]||0)+n);for(const m of S.mis)if(m.k===k)m.p=Math.min(m.g,m.p+n)};
const misGold=S=>60+S.best*22;
function claim(S,i){const m=S.mis[i];if(!m||m.p<m.g)return 0;const g=coins(S,misGold(S));S.bones++;S.st.claim=(S.st.claim||0)+1;S.mis.splice(i,1);S.mis.splice(i,0,newMis(S));return g}
const st=(S,k)=>S.st[k]||0;
const ACH={
 primera:['Rompehielos','Gana tu primera pelea.',S=>S.wins>=1],diez:['Pie de Piedra','Llega al piso 10.',S=>S.top>=10],treinta:['Trepamontañas','Llega al piso 30.',S=>S.top>=30],sesenta:['Tocanubes','Llega al piso 60.',S=>S.top>=60],
 jefes:['Cazajefes','Vence a 10 jefes.',S=>st(S,'boss')>=10],critico:['Mano Pesada','Da 100 golpes críticos.',S=>st(S,'crit')>=100],furia:['Trueno con Patas','Desata tu furia 25 veces.',S=>st(S,'ulti')>=25],
 forja:['Come Chispas','Funde objetos 10 veces.',S=>st(S,'forge')>=10],armas:['Dueño del Arsenal','Descubre 20 armas.',S=>S.seen.length>=20],zoo:['Voz de las Bestias','Reúne 5 mascotas.',S=>Object.keys(S.pets).length>=5],
 set:['Bien Vestido','Completa un conjunto.',S=>setsOf(S.gear).some(x=>x.n===x.of)],misiones:['Cumplidor','Cobra 15 misiones.',S=>st(S,'claim')>=15],terco:['Cabeza Dura','Pierde 25 peleas y sigue.',S=>S.loss>=25],elite:['Cazaleyendas','Vence a 15 rivales de élite.',S=>st(S,'elite')>=15],racha:['Imparable','Gana 15 peleas seguidas.',S=>st(S,'streak')>=15],torneo:['Rey del Barro','Gana un torneo.',S=>st(S,'tour')>=1],torneo5:['Dueño de la Arena','Gana 5 torneos.',S=>st(S,'tour')>=5],diario:['Puntual','Vence 5 desafíos del día.',S=>st(S,'daily')>=5],reliquias:['Bolsillo Mágico','Encuentra 6 reliquias.',S=>S.rel.length>=6],maestro:['Una Sola Arma','Lleva un arma a maestría 5.',S=>Object.keys(S.mast).some(k=>mastL(S,k)>=5)],clan:['Con los Míos','Únete a un clan.',S=>!!S.clan],salvaje:['Sin Miedo','Vence a un jefe en modo salvaje.',S=>st(S,'wildb')>=1],cien:['Leyenda del Barro','Llega al piso 100.',S=>S.top>=100],horno:['Dos Veces Cocido','Asciende por primera vez.',S=>S.asc>0],
 perfecto:['Nervios de Piedra','Consigue 50 respuestas perfectas.',S=>st(S,'perf')>=50],alquimia:['Manos Químicas','Provoca 100 reacciones.',S=>st(S,'reac')>=100],cima:['Punta del Árbol','Aprende un talento del último escalón.',S=>Object.keys(S.tal).some(i=>{const[c,k]=i.split('.');return CLAN[c].t.find(x=>x.k===k).t===5})],explorador:['Pies Curtidos','Completa 5 expediciones.',S=>st(S,'runs')>=5],mazmorras:['Rey de las Cuevas','Limpia las 6 mazmorras.',S=>Object.keys(S.maz).length>=REG.length],leyendas:['Museo Propio','Descubre 8 poderes legendarios.',S=>S.leg.length>=8],bestia:['Compañía Ancestral','Lleva una mascota a rareza ancestral.',S=>Object.values(S.pets).some(p=>p.r>2)],ascuas:['Brasero Lleno','Asciende 5 veces.',S=>S.asc>=5],peligro:['Al Borde','Completa una expedición con peligro 5.',S=>S.dan>5]};
function checkAch(S){const n=Object.keys(ACH).filter(k=>!S.ach.includes(k)&&ACH[k][2](S));for(const k of n){S.ach.push(k);S.bones++}return n}
const noteLeg=S=>{for(const t of[...S.bag,...Object.values(S.gear)])if(t&&t.p&&!S.leg.includes(t.p))S.leg.push(t.p);for(const t of[...S.bag,S.gear.arma])if(t&&t.s==='arma'&&!S.seen.includes(t.k))S.seen.push(t.k)};
// ---------- Premio de una pelea del camino ----------
const streakM=S=>1+Math.min(.45,.03*S.streak);
const oathM=S=>S.oath.reduce((a,k)=>a+OATH[k].r,0);
// Los jefes acumulan suerte hasta soltar un legendario.
function legRoll(S,base){if(rnd()<base+S.pity*.05){S.pity=0;return true}S.pity++;return false}
function reward(S,win,f,elite){
 const boss=isBoss(f),first=f>=S.best,w=S.wild?1.5:1,o={win,f,boss,xp:0,gold:0,item:null,ups:0,bones:0,eggs:0};S.boon=null;
 if(win){
  S.wins++;S.streak++;S.st.streak=Math.max(st(S,'streak'),S.streak);track(S,'win');if(elite)track(S,'elite');if(S.gear.arma)S.mast[S.gear.arma.k]=(S.mast[S.gear.arma.k]||0)+1;
  o.xp=winXp(f)*(first?1:.8)*(elite?1.4:1)*(boss?1.5:1);o.gold=winGold(f)*(boss?2.5:1)*goldM(S)*streakM(S)*(elite?2:1)*w;
  let leg=false;
  if(boss){track(S,'boss');if(S.wild)S.st.wildb=st(S,'wildb')+1;const bi=bossOf(f);S.bk[bi]=(S.bk[bi]||0)+1;o.bones=(first?3:1)+(S.wild?1:0);if(first&&f%10===0||rnd()<.12)o.eggs=1;leg=legRoll(S,first?f%10===0?.2:.08:.02);
   const left=Object.keys(REL).filter(k=>!S.rel.includes(k));if(first&&left.length&&rnd()<.6){o.rel=pick(left);S.rel.push(o.rel);if(S.relOn.length<relMax(S))S.relOn.push(o.rel)}}
  else if(f>3&&rnd()<.14)S.enc=ri(0,ENC.length-1);
  if(boss||elite||rnd()<.42){const t=mkItem(f,leg?4:Math.max(boss||elite?2:0,rollRar(luckOf(S))));o.item=t;if(t.r<=S.asell||S.bag.length>=S.cap){o.sold=true;o.full=t.r>S.asell;S.gold=safe(S.gold+isell(t))}else S.bag.push(t)}
  if(first){S.best=f+1;S.top=Math.max(S.top,S.best);o.record=true;stock(S)}
  S.floor=S.stay?f:Math.min(f+1,S.best);S.bones+=o.bones;S.eggs+=o.eggs}
 else{S.loss++;S.streak=0;o.xp=5+f*2;o.gold=3+f;S.floor=Math.max(1,f-1)}
 const x=gainXp(S,o.xp*w);o.xp=x.n;o.ups=x.ups;o.gold=coins(S,o.gold);if(win)track(S,'coin',o.gold);noteLeg(S);return o}
// ---------- Ascenso ----------
const ASCMIN=20,ascGain=S=>S.best<ASCMIN?0:Math.floor((1+(S.best/10)**1.35)*(1+oathM(S)));
const fogCost=(S,k)=>FOGON[k].c(fogL(S,k));
function buyFog(S,k){if(!FOGON[k]||fogL(S,k)>=FOGON[k].max||!spend(S,fogCost(S,k),'ash'))return false;S.fog[k]=fogL(S,k)+1;return true}
const KEEP=['his','ala','bes','rec','cue','pra','name','clay','head','hair','hairC','beard','paint','cape','title','sk','eq','clan','pets','pet','eggs','seen','leg','mast','bones','tot','rel','relOn','brew','mis','ach','st','bk','hist','gift','daily','cap','asell','wins','loss','top','maz','dan','lore','fog','ia','speed','mute','flat','music','vm','vs','cal','auto','tact','stopB','guide','tip'];
function ascend(S,oath=[]){
 if(S.best<ASCMIN)return null;const n=newState(),g=ascGain(S);for(const k of KEEP)n[k]=S[k];
 n.asc=S.asc+1;n.ash=S.ash+g;n.oath=oath.filter(k=>OATH[k]);
 const keep=Object.values(S.gear).filter(Boolean).sort((a,b)=>b.r-a.r||b.l-a.l).slice(0,fogL(S,'herencia')),m=fogL(S,'memoria'),f=m*5+1;
 n.floor=n.best=f;n.chest=Math.floor((f-1)/10);
 if(m){n.lvl=f;for(const k in STAT)n[k]+=2*(f-1);n.gold=60+f*60;for(const s in SLOTS)n.gear[s]=mkItem(f,1,s)}
 for(const t of keep){t.l=Math.max(1,Math.min(t.l,f+4));t.a=t.a.map(([s,x])=>[s,Math.min(x,Math.ceil((1+t.l*.22)*1.3))]);n.gear[t.s]=t}
 fixTal(n);stock(n);fillMis(n);return n}
// ---------- Retos ----------
function dailyFoe(S){const d=today(),bi=d%BOSSES.length;return{e:enemy(Math.max(5,S.best),{bi,oath:S.oath}),eff:Object.keys(EFF)[d*3%Object.keys(EFF).length]}}
const tourFoe=(S,r)=>enemy(Math.max(1,S.best-3+r),{elite:r===3,plain:true,oath:S.oath});
