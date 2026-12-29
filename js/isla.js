'use strict';
// La Isla de las Gallinas: criaturas, Juanchala, la Bóveda, armas únicas y el conjunto que pone huevos. Sin DOM ni Three.js.
// ob: qué se ve volar en un tiro o en una zona (grano, huevo, botella, pluma, fajo). de: desde dónde sale lo que cae en la zona.
Object.assign(BICHO,{
 cuidador:{n:'Cuidador de gallinas',hp:.62,atk:.85,v:2.5,r:.42,cd:1.7,b:[9],w:2.4,mo:'lejos',at:['alimento','huevazo','botella'],col:['#ff8a2a','#fff1dc'],t:'Tira lo que tenga a mano. Las botellas van rápido y derecho: muévete de costado.'},
 gallinaninja:{n:'Gallina ninja',hp:.34,atk:1,v:4.2,r:.4,cd:1.5,b:[9],w:2,mo:'ronda',at:['plumazo','aparece','salto'],col:['#3a3450','#ff3a5a'],t:'Desaparece y sale por tu espalda. Cuando se esfume, rueda.'},
 gallinaescudo:{n:'Gallina legionaria',hp:.7,atk:1,v:2.7,r:.45,cd:1.6,esc:1,b:[9],w:2,mo:'va',at:['golpe','embestida'],col:['#fff1dc','#c0392b'],t:'De frente, el escudo para todo. Rodéala o usa un golpe pesado.'},
 gallinabruja:{n:'Gallina bruja',hp:.42,atk:.95,v:2.3,r:.42,cd:1.8,b:[9],w:1.5,mo:'lejos',at:['raices','huevazo','grito'],col:['#8a4ab8','#9aff6a'],t:'Cura a las demás con su cacareo. Que sea la primera en caer.'},
 gallinagorda:{n:'Gallina aplastadora',hp:2,atk:1.25,v:1.8,r:1,cd:1.6,big:1,b:[9],w:.8,mo:'va',at:['aplasta','aro','aplasta'],col:['#f0d9b0','#e0344c'],t:'Salta y cae sentada. Mira la sombra del suelo, no a la gallina.'},
 huevito:{n:'Huevo con patas',hp:.26,atk:.8,v:3,r:.36,cd:1.5,b:[9],w:2,mo:'brinca',at:['embestida','salto'],col:['#fff6e4','#ffd447'],t:'Al romperse sale una sorpresa: un pollito, monedas o algo peor.'},
 huevopodrido:{n:'Huevo podrido',hp:.3,atk:1.1,v:3.2,r:.36,cd:1.4,ven:1,b:[9],w:1.2,mo:'va',at:['explota'],col:['#a8c84a','#5a7a2a'],t:'Corre hacia ti y estalla. Aléjate, o úsalo contra las gallinas.'},
 huevodorado:{n:'Huevo dorado',hp:.6,atk:.5,v:4.6,r:.36,cd:2.4,b:[9],w:.25,mo:'huye',at:['salto'],col:['#ffcf3d','#fff3b0'],t:'No quiere pelear: quiere escaparse. Vale una fortuna.'},
 pollito:{n:'Pollito furioso',hp:.12,atk:.6,v:3.6,r:.26,cd:1.3,b:[9],mo:'acecha',at:['muerde'],col:['#ffe05a','#ff9a2e'],t:'Nace de los huevos rotos. Chiquito, pero no perdona.'},
 capataz:{n:'El Capataz del Gallinero',hp:4,atk:1.25,v:2.4,r:.8,cd:1.15,big:1,sub:1,b:[9],cria:['cuidador',2],fases:[['botellas','alimento','llama'],['botellas','granizo','carga','llama']],col:['#ff8a2a','#3a2a20'],t:'Subjefe. Tira las botellas de a cinco: pasa entre medio.'},
 sargento:{n:'La Sargento Pluma',hp:3.2,atk:1.15,v:3,r:.95,cd:1.15,esc:1,big:1,sub:1,b:[],cria:['gallinaescudo',1],fases:[['carga','tajos','aro'],['carga','carga','abanico','tajos']],col:['#fff1dc','#ffd447'],t:'Guardiana. Hazla chocar contra la pared: mareada no usa el escudo.'},
 brujamayor:{n:'La Gran Clueca',hp:3,atk:1.15,v:2.4,r:.85,cd:1.15,big:1,sub:1,b:[],cria:['pollito',4],fases:[['granizo','llama','corral'],['granizo','sombra','llama','corral','abanico']],col:['#8a4ab8','#9aff6a'],t:'Guardiana. Sus pollitos no paran de salir: barre el suelo y vuelve a ella.'},
 gallinaoro:{n:'La Gallina de los Huevos de Oro',hp:7.6,atk:.95,v:2.1,r:1.6,cd:1.05,big:1,boss:1,b:[],cria:['huevito',3],fases:[['aplasta','granizo','llama'],['aplasta','aplasta','onda','granizo'],['espiral','aplasta','corral','granizo','llama']],col:['#ffcf3d','#fff3b0'],t:'Salta varias veces seguidas. Pégale cuando se quede acomodando las plumas.'},
 juanchala:{n:'Juanchala, el patrón',hp:7.8,atk:.8,v:2.7,r:.75,cd:1,big:1,boss:1,b:[9],cria:['cuidador',2],fases:[['fajos','aguinaldo','llama','fajos','corral'],['despido','rayos','fajos','cruz','aguinaldo','rayos']],col:['#2f6fd0','#7fd07a'],t:'Paga con golpes de billetes. A media vida pierde la cabeza: despide a todos y empieza a tirar rayos.'}});

// ---------- Ataques ----------
const obTiro=(C,m,a,v,ob,n=.75)=>{cuevaTiro(C,{...m,atk:m.atk*n},a,v);C.shots[C.shots.length-1].ob=ob};
const obCae=(C,m,x,z,r,T,q,ob,o={})=>circ(C,m,x,z,r,T,q,{ob,de:{x:m.x,z:m.z},...o});
const dice=(C,m,l)=>emit(C,'dice',{x:m.x,z:m.z,s:pick(l)});
Object.assign(ATAQ,{
 alimento:{d:6.5,f:(C,m,e)=>e.prepara(.5,()=>{emit(C,'escupe',{x:m.x,z:m.z});for(let i=-2;i<3;i++)obTiro(C,m,m.dir+i*.17,6+rnd(),'grano',.45)})},
 huevazo:{d:10,f:(C,m,e)=>{obCae(C,m,e.h.x,e.h.z,1.35,.9,.85,'huevo',{frena:1.1});e.prepara(.6,()=>{m.gol=.25})}},
 botella:{d:10,min:2,f:(C,m,e)=>e.prepara(.6,()=>{m.gol=.25;emit(C,'escupe',{x:m.x,z:m.z});obTiro(C,m,m.dir,10.5,'botella',.9)})},
 botellas:{d:13,f:(C,m,e)=>e.prepara(.65*(e.q||1),()=>{m.gol=.25;emit(C,'escupe',{x:m.x,z:m.z});for(let i=-2;i<3;i++)obTiro(C,m,m.dir+i*.3,8.5,'botella',.85)})},
 plumazo:{d:8,min:2,f:(C,m,e)=>e.prepara(.42,()=>{for(const o of[-.16,0,.16])obTiro(C,m,m.dir+o,8,'pluma',.6)})},
 aplasta:{d:8,f:(C,m,e)=>{const T=.95*(e.q||1);cirJ(C,m,e.h.x,e.h.z,m.r+1.5,T);const z=C.zon[C.zon.length-1];e.salta(e.h.x,e.h.z,T);z.x=m.ex;z.z=m.ez;m.cd=T+BICHO[m.k].cd}},
 granizo:{d:14,f:(C,m,e)=>{const q=e.q||1;emit(C,'escupe',{x:m.x,z:m.z});for(let i=0;i<8;i++){const a=rnd()*6.28,d=i<2?rnd():1.8+rnd()*5;obCae(C,m,e.h.x+Math.sin(a)*d,e.h.z+Math.cos(a)*d,1.4,(.95+i*.13)*q,.7,'huevo')}e.prepara(1*q,()=>{})}},
 // Juanchala: fajos en abanico, dos tandas; la segunda cubre los huecos de la primera
 fajos:{d:13,f:(C,m,e)=>e.prepara(.6*(e.q||1),()=>{m.gol=.25;emit(C,'fajo',{x:m.x,z:m.z});if(rnd()<.35)dice(C,m,['¡Cóbrate esto!','¡Toma, tu sueldo!','¡Quédate con el vuelto!']);for(let i=-3;i<4;i++)obTiro(C,m,m.dir+i*.27,7.5,'fajo',.75);for(let i=-3;i<3;i++)obTiro(C,m,m.dir+(i+.5)*.27,5,'fajo',.75)})},
 aguinaldo:{d:14,f:(C,m,e)=>{const q=e.q||1;emit(C,'fajo',{x:m.x,z:m.z});if(rnd()<.35)dice(C,m,['¡Aguinaldo para todos!','¡Llueve plata!']);for(let i=0;i<10;i++){const a=rnd()*6.28,d=i<2?rnd():1.8+rnd()*5.5;obCae(C,m,e.h.x+Math.sin(a)*d,e.h.z+Math.cos(a)*d,1.35,(.9+i*.12)*q,.7,'fajo')}e.prepara(1*q,()=>{})}},
 // Echa a sus propios empleados, que salen volando, y después al jugador: anillos con hueco
 despido:{d:15,f:(C,m,e)=>{const q=e.q||1;dice(C,m,['¡ESTÁS DESPEDIDO!','¡DESPEDIDOS TODOS!','¡A LA CALLE!']);emit(C,'grito',{x:m.x,z:m.z});for(const o of C.mon)if(o!==m&&o.cria&&vivo(o)&&o.room===m.room){fisEmpuja(o,Math.atan2(o.x-m.x,o.z-m.z),14);circ(C,o,o.x,o.z,2.2,.8,1,{estalla:1});emit(C,'dice',{x:o.x,z:o.z,s:'¿Yo también?'});o.solo=1;cuevaMuere(C,o)}
  [[0,3.4],[3.4,6.4],[6.4,9.4]].forEach(([r0,r],i)=>zona(C,{k:'aro',x:m.x,z:m.z,r0,r,T:(.95+i*.6)*q,n:m.atk,m}));m.fijo=true;e.prepara(1*q,()=>{m.gol=.25;emit(C,'temblor',{x:m.x,z:m.z})})}},
 rayos:{d:16,f:(C,m,e)=>{const q=e.q||1,h=e.h;if(rnd()<.4)dice(C,m,['¡Nadie se va temprano!','¡Horas extra!','¡JAJAJA!']);for(let i=0;i<4;i++){const f=i*.4;cirJ(C,m,h.x+(h.ix||0)*f,h.z+(h.iz||0)*f,1.6,(.85+i*.3)*q,.85,{rayo:1})}for(let i=0;i<5;i++){const a=rnd()*6.28,d=3+rnd()*4;cirJ(C,m,h.x+Math.sin(a)*d,h.z+Math.cos(a)*d,1.5,(1+i*.2)*q,.85,{rayo:1})}e.prepara(1.1*q,()=>{m.gol=.25})}}});

// Lo que sale de un huevo con patas al romperse
function islaSorpresa(C,m){if(m.k==='huevodorado'){for(let i=0;i<8;i++)cuevaDrop(C,m.x,m.z,'moneda',winGold(C.f)*.12);cuevaDrop(C,m.x,m.z,'recurso','r9');return emit(C,'dice',{x:m.x,z:m.z,s:'¡Huevo de oro!'})}
 if(m.k!=='huevito')return;const x=rnd();if(x<.5){for(let i=0;i<(x<.12?3:1);i++){const b=cuevaMon(C,'pollito',m.x,m.z,m.room,false);b.cria=1;b.t=.25;b.kx=(rnd()-.5)*8;b.kz=(rnd()-.5)*8}emit(C,'dice',{x:m.x,z:m.z,s:'¡Pío!'})}
 else if(x<.7)for(let i=0;i<3;i++)cuevaDrop(C,m.x,m.z,'moneda',winGold(C.f)*.06);else if(x<.82)cuevaDrop(C,m.x,m.z,'carne',.16);else if(x<.92)circ(C,m,m.x,m.z,2,.8,1,{estalla:1})}

// ---------- Objetos únicos: solo salen en la isla ----------
const UNICOS=(cl,s,fam='isla')=>Object.keys(KINDS[s]).filter(k=>UNI[k]===fam&&KCL[k]===cl);
function islaObjeto(C,s,r,fam='isla',propio){const cl=propio?C.h.f.cl:claseBotin(C.h.f.cl);return{...mkItem(C.f,r,s,cl),b:{isla:9,selva:6,cristal:7,maldita:8}[fam],k:pick(UNICOS(cl,s,fam))}}
const islaPieza=(C,fam)=>islaObjeto(C,pick(['cabeza','torso','manos','pies']),Math.max(2,rollRar(.12+C.luck)),fam);
// Jefe del bioma (J): el arma es segura la primera vez. El de su mazmorra (M) siempre deja una pieza del conjunto
const islaBotin=(C,m,una)=>uniBotin(C,m,una,'isla','juanchala','gallinaoro');
function uniBotin(C,m,una,fam,J,M){const B=BICHO[m.k],da=t=>cuevaDrop(C,m.x,m.z,'objeto',t);
 if(m.k===J){if(una||rnd()<.3)da(islaObjeto(C,'arma',Math.max(3,rollRar(.15+C.luck)),fam,una));if(una||rnd()<.5)da(islaPieza(C,fam))}
 else if(m.k===M){da(islaPieza(C,fam));if(rnd()<.35)da(islaPieza(C,fam));if(rnd()<.2)da(islaObjeto(C,'arma',Math.max(3,rollRar(.1+C.luck)),fam))}
 else if(rnd()<(B.sub?.4:m.eli?.05:B.big?.02:0))da(islaPieza(C,fam))}

// ---------- Lo que hacen las armas únicas en el tercer golpe (H) ----------
function islaArma(C,H,a){const h=C.h,F=h.f,k=F.wk;
 // la sartén devuelve los proyectiles en cualquier golpe y aturde en el tercero
 if(k==='guerrero_sarten'){let n=0;for(const s of C.shots)if(s.l>0&&near(s,h)<3&&Math.abs(giro(a,Math.atan2(s.x-h.x,s.z-h.z)))<1.5){s.l=0;s.mudo=1;n++;if(n<9)claseTiro(C,'devuelto',Math.atan2(-s.vx,-s.vz),.45,{v:15,alc:11,r:.35})}
  C.shots=C.shots.filter(s=>!s.mudo);if(H){for(const m of cercanos(C,h,3.2*amp(F)))if(!BICHO[m.k].boss){m.st='mareo';m.t=BICHO[m.k].big?.7:1.3;m.y=0}}if(H||n)emit(C,'gong',{x:h.x,z:h.z,H})}
 if(!H)return;
 if(k==='arquero_plumas')for(const o of[-.42,-.21,.21,.42])claseTiro(C,'plumon',a+o,.42,{v:18,alc:10,r:.3,perf:1,o:{emp:1}});
 if(k==='nigromante_pata'){const l=C.siervos.filter(s=>s.k==='gallinaz');if(l.length<3){const hp=Math.round(h.max*.3);claseAliado(C,'gallinaz',h.x+Math.sin(a)*1.4,h.z+Math.cos(a)*1.4,{vida:12,mult:.42,cada:.8,hp,max:hp})}else l.forEach(s=>s.vida=Math.max(s.vida,8))}
 if(k==='asesina_crestas'){const m=cercanos(C,h,2.8)[0];if(m)claseArea(C,'picoteo',m.x,m.z,{r:1.1,cada:.12,dur:.6,mult:.2,o:{emp:.3}})}}
const islaFrie=(C,s)=>{if(s.k==='huevofrito')claseArea(C,'fritura',s.x,s.z,{r:1.9,cada:.5,dur:3,mult:.24,o:{burn:.2,emp:0}})};
// Conjunto del corral completo: cada vuelta deja un huevo que estalla
const islaHuevo=C=>claseArea(C,'huevobomba',C.h.x,C.h.z,{r:2.3,T:.7,mult:1.2,o:{stun:.35,emp:6}});
