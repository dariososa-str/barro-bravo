'use strict';
// Progresión: estado de la partida, niveles, equipo recomendado, misiones y logros.
// Versión del guardado. La 3 es la primera de Valdraz (la 2 era Barro Bravo). Al subirla, agrega el paso en MIGRA y una partida de ejemplo en tests/partidas
// La 4 trae niveles fijos por región, tope 200 y el Coloso de Bronce antes que Ventisca
// La 6 trae el origen, la durabilidad y el retemplado único de cada objeto, y grados en la Joya del Guardián
// La 5 trae la mejora +1 a +5 (up en cada objeto), las joyas y objetos de otras clases en la mochila
const SAVEV=7;
// Experiencia para pasar del nivel l al siguiente. La curva suma 60 horas de farmeo efectivo del 1 al 200: cada nivel pide 1,2 minutos más 10 segundos por nivel.
// RITMO: criaturas comunes que vence por hora el jugador simulado con equipo promedio; una persona, la mitad. Si cambia la dificultad hay que volver a medirlo
// (docs/valdraz/auditoria/scripts/regiones.js)
const RITMO=[[1,2850],[50,2800],[65,2200],[200,2200]],HORAS=60;
const ritmo=l=>{const i=Math.max(1,RITMO.findIndex(r=>r[0]>=l)),a=RITMO[i-1],b=RITMO[i];return(a[1]+(b[1]-a[1])*(l-a[0])/(b[0]-a[0]))/2};
const minNivel=l=>(1.2+.168*l)*HORAS/59.7,need=l=>Math.round(ritmo(Math.min(l,NIVMAX))*winXp(l)*.16/3*minNivel(l)/60);
// Partida sin personaje: claseNueva (clases.js) la completa.
function newState(){return{v:SAVEV,id:idNuevo(),cl:null,esp:null,name:'',lvl:1,xp:0,gold:60,joyas:0,guard:GRADO.map(()=>0),pend:0,str:6,agi:6,vit:6,spd:6,hz:{},ord:[],pas:{},
  gear:{},bag:[],shop:[],cap:24,asell:-1,leg:[],pets:{},pet:null,eggs:0,bones:0,tot:{},cue:0,pra:praNueva(),his:hisNueva(),ala:{},bes:{},rec:{},
  mis:[],ach:[],st:{},tip:{},at:0,mute:false,music:true,vm:55,vs:80,cal:0,cam:100}}
const hero=S=>heroeClase(S);
// ---------- Subir de nivel ----------
function gainXp(S,n){n=Math.round(safe(n)*(1+tot(S,'sabio')));S.xp=safe(S.xp+n);let ups=0;while(S.xp>=need(S.lvl)&&S.lvl<NIVMAX){S.xp-=need(S.lvl);S.lvl++;S.pend++;ups++;for(const k in STAT)S[k]++;claseAprende(S)}if(S.lvl>=NIVMAX)S.xp=0;if(ups)stock(S);return{n,ups}}
const choices=S=>claseElige(S);
function take(S,c){if(S.pend<1)return;if(c.hz)S.hz[c.hz]=Math.min(HMAX,(S.hz[c.hz]||0)+1);else if(c.pa)S.pas[c.pa]=Math.min(PAMAX,(S.pas[c.pa]||0)+1);else S[c.s]+=4;S.pend--}
// ---------- Equipo recomendado ----------
// Valora daño y aguante reales del luchador resultante, y las bonificaciones que aprovecha su clase.
function rateHero(S,h){const L=S.lvl,M=h.M,m=1-Math.min(.9,h.def/(h.def+30+10*L));
 const dps=h.atk*(1+h.crit*(h.critM-1))/h.slow,ehp=h.max/m/(1-h.red)/(1-esquivaDe(h))/(1-h.block*.6)*(1+h.leech*3);
 return Math.log(dps)+Math.log(ehp)+(h.el?.09:0)+Math.log((1+M.vatk)*(1+M.cdr*.6)*(1+M.area*.4)*(1+M.gig*.3)*(1+M.ejec*.25)*(1+M.sierv*(S.cl==='nigromante'?.35:.08))*(1+M.vel*.5)*(1+M.rage*.1)*(1+M.escu*1.2)*(1+M.recu*.18))+Math.log(1+M.regen*18+M.kheal*5+M.thorn*.1)+.13*Object.keys(h.pot).length}
const rateGear=(S,g)=>rateHero(S,hero({...S,gear:g}));
// Busca la mejor combinación completa: parte de lo puesto y también de cada conjunto posible, y mejora casilla por casilla.
function bestGear(S){
 const all=[...Object.values(S.gear).filter(Boolean),...S.bag.filter(t=>puede(S,t))],by=s=>all.filter(t=>t.s===s),starts=[{...S.gear}];
 const SS=SETSD(S.cl);for(const k in SS){const g={...S.gear};let n=0;for(const[s,v]of[...Object.entries(SS[k][1]),...SS[k][4]?[['arma',SS[k][4]]]:[]]){const t=by(s).filter(t=>t.k===v).sort((a,b)=>ipow(b)-ipow(a))[0];if(t){g[s]=t;n++}}if(n>1)starts.push(g)}
 let best=null,bx=-1/0;
 for(const st of starts){let g=st,x=rateGear(S,g),ch=true,n=0;while(ch&&n++<6){ch=false;for(const s in SLOTC)for(const t of by(s)){if(g[s]===t)continue;const h={...g,[s]:t},y=rateGear(S,h);if(y>x+1e-9){g=h;x=y;ch=true}}}if(x>bx){bx=x;best=g}}
 return best}
function wear(S,t){const i=S.bag.indexOf(t);if(i<0||!puede(S,t))return false;const o=S.gear[t.s];S.bag.splice(i,1);if(o)S.bag.push(o);S.gear[t.s]=t;return true}
function wearBest(S){const g=bestGear(S);let n=0;for(const s in g)if(g[s]&&S.gear[s]!==g[s]&&wear(S,g[s]))n++;return n}
const noteLeg=S=>{for(const t of[...S.bag,...Object.values(S.gear)])if(t&&t.p&&!S.leg.includes(t.p))S.leg.push(t.p)};
// ---------- Misiones ----------
// texto, mínimo y máximo que piden. S.st guarda las cuentas de toda la partida.
const MIS={mata:['Vence criaturas',25,50],elite:['Vence criaturas de élite',2,4],jefe:['Vence jefes o guardianes',1,2],hech:['Usa hechizos',40,80],crit:['Da golpes críticos',40,80],ulti:['Desata tu furia',3,6],pet:['Haz atacar a tu mascota',15,30],forge:['Funde objetos en la forja',1,2],coin:['Junta monedas',0,0],maz:['Termina una mazmorra',1,1]};
function newMis(S){const has=S.mis.map(m=>m.k),k=pick(Object.keys(MIS).filter(k=>!has.includes(k)&&(k!=='pet'||S.pet)));return{k,p:0,g:k==='coin'?100+S.lvl*60:ri(MIS[k][1],MIS[k][2])}}
const fillMis=S=>{while(S.mis.length<3)S.mis.push(newMis(S))};
const track=(S,k,n=1)=>{S.st[k]=safe((S.st[k]||0)+n);for(const m of S.mis)if(m.k===k)m.p=Math.min(m.g,m.p+n)};
const misGold=S=>60+S.lvl*22,misCambio=S=>25+S.lvl*4;
function claim(S,i){const m=S.mis[i];if(!m||m.p<m.g)return 0;const g=coins(S,misGold(S));S.bones++;S.st.claim=(S.st.claim||0)+1;S.mis.splice(i,1);S.mis.splice(i,0,newMis(S));return g}
// ---------- Logros ----------
const cta=(S,k)=>S.st[k]||0;
const ACH={
 primera:['Rompehielos','Vence a tu primera criatura.',S=>cta(S,'mata')>=1],diez:['Pie de Piedra','Llega al nivel 10.',S=>S.lvl>=10],treinta:['Trepamontañas','Llega al nivel 30.',S=>S.lvl>=30],mil:['Escoba de la Pradera','Vence a 1.000 criaturas.',S=>cta(S,'mata')>=1000],
 llave:['La primera llave','Vence al primer jefe de la historia.',S=>S.his.k>=1],rey:['Fin del cuento','Vence a los siete jefes de la historia.',S=>S.his.k>=JEFN],jefes:['Cazajefes','Vence a 10 jefes o guardianes.',S=>cta(S,'jefe')>=10],elite:['Cazaleyendas','Vence a 15 criaturas de élite.',S=>cta(S,'elite')>=15],
 critico:['Mano Pesada','Da 500 golpes críticos.',S=>cta(S,'crit')>=500],furia:['Trueno con Patas','Desata tu furia 25 veces.',S=>cta(S,'ulti')>=25],forja:['Come Chispas','Funde objetos 10 veces.',S=>cta(S,'forge')>=10],misiones:['Cumplidor','Cobra 15 misiones.',S=>cta(S,'claim')>=15],
 mazmorras:['Rey de las Cuevas','Termina 5 mazmorras.',S=>cta(S,'maz')>=5],peligro:['Al Borde','Termina una mazmorra de profundidad 5.',S=>S.cue>=5],explorador:['Pies Curtidos','Encuentra los 12 muñecos de barro.',S=>Object.keys(S.pra.f).length>=FIGURA],bichos:['Naturalista','Vence a 30 clases de criaturas.',S=>Object.keys(S.bes).length>=30],
 vuelo:['Primer Vuelo','Teje tus primeras alas.',S=>Object.keys(S.ala).length>=1],plumas:['Ropero de Plumas','Teje 8 alas distintas.',S=>Object.keys(S.ala).length>=8],set:['Bien Vestido','Completa un conjunto.',S=>setsOf(S.gear).some(x=>x.n>=4)],leyendas:['Museo Propio','Descubre 4 poderes legendarios.',S=>S.leg.length>=4],
 zoo:['Voz de las Bestias','Reúne 5 mascotas.',S=>Object.keys(S.pets).length>=5],bestia:['Compañía Ancestral','Lleva una mascota a rareza ancestral.',S=>Object.values(S.pets).some(p=>p.r>2)]};
function checkAch(S){const n=Object.keys(ACH).filter(k=>!S.ach.includes(k)&&ACH[k][2](S));for(const k of n){S.ach.push(k);S.bones++}return n}
