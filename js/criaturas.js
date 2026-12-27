'use strict';
// Criaturas: 40 clases, sus formas de atacar, los recursos de cada zona y el bestiario. Sin DOM ni Three.js.
// Cada una combina un modo de moverse (mo) y una lista de ataques (at, claves de ATAQ). Las que no traen "at" usan su cerebro propio de cueva.js.
// b: biomas donde vive; w: qué tan común es; col: colores de sus salpicaduras; t: consejo.
// Rasgos: esc caparazón de frente, ven veneno que frena, rev se levanta una vez, parte se divide al morir, fly vuela, big élite.
Object.assign(BICHO,{
 jabali:{n:'Jabalí rabioso',hp:.42,atk:1.2,v:2.7,r:.6,cd:1.6,b:[0],w:2.4,col:['#7a5140','#54362c'],t:'Cuando raspa el suelo, sal de la línea roja. Si choca contra algo, queda mareado.'},
 mamut:{n:'El Viejo Colmillo',hp:6.5,atk:1.5,v:1.7,r:1.8,cd:1.2,big:1,boss:1,b:[0],col:['#7b4f35','#fff6df'],t:'Hazlo embestir contra las piedras: queda mareado y puedes pegarle.'},
 avispa:{n:'Avispón de ámbar',hp:.17,atk:.8,v:4,r:.38,cd:1.6,fly:1,b:[0],w:1.6,mo:'ronda',at:['picada'],col:['#f2b632','#3a2a20'],t:'Da vueltas y se lanza en línea recta. Pégale justo después de esquivarlo.'},
 topo:{n:'Topo excavador',hp:.36,atk:1.1,v:2.4,r:.5,cd:2.2,b:[0],w:1.5,mo:'acecha',at:['entierra','muerde'],col:['#6d5a50','#c98f86'],t:'Cava y sale bajo tus pies. Cuando desaparezca, no te quedes quieto.'},
 cabra:{n:'Cabra testaruda',hp:.34,atk:1.15,v:3.2,r:.5,cd:1.7,b:[0],w:1.5,mo:'ronda',at:['embestida','muerde'],col:['#e9e2d2','#8a7a68'],t:'Embiste sin mirar. Ponte delante de una roca y apártate.'},
 espanta:{n:'Espantapájaros vivo',hp:.4,atk:1,v:1.9,r:.48,cd:1.9,b:[0],w:1.2,mo:'lejos',at:['rafaga','golpe'],col:['#e2b45a','#7a4a2e'],t:'Lanza calabazas de a tres. De cerca golpea con la guadaña: entra y sal.'},
 zorro:{n:'Zorro de fuego fatuo',hp:.24,atk:.9,v:4.4,r:.42,cd:1.5,b:[1],w:2,mo:'ronda',at:['salto','aparece'],col:['#e2703a','#7fd8ff'],t:'Desaparece y salta por tu espalda. Date vuelta apenas se esfume.'},
 ciervo:{n:'Ciervo ancestral',hp:.62,atk:1.2,v:3,r:.62,cd:1.9,b:[1],w:1.2,mo:'ronda',at:['embestida','raices'],col:['#a86d42','#9affc0'],t:'Hace brotar raíces que te frenan y después embiste. Sal del círculo primero.'},
 duende:{n:'Duende bombero',hp:.26,atk:1,v:3.1,r:.4,cd:2,b:[1],w:1.7,mo:'lejos',at:['rocas','muerde'],col:['#6fae4a','#c8405e'],t:'Tira bombas a donde estás. Muévete siempre y acorrálalo.'},
 tocon:{n:'Tocón furioso',hp:1.7,atk:1.35,v:1.4,r:1,cd:1.7,big:1,b:[1],w:.7,mo:'acecha',at:['golpe','raices','aro'],col:['#6b4630','#6fb34c'],t:'Es lento. Pégale después del pisotón y aléjate cuando levante los brazos.'},
 rana:{n:'Rana lanzadardos',hp:.24,atk:.85,v:2.8,r:.42,cd:1.6,ven:1,b:[2],w:1.8,mo:'brinca',at:['escupe','salto'],n3:1,col:['#3fb8a0','#ffd23e'],t:'Sus dardos te frenan. Rueda hacia ella, no hacia atrás.'},
 vibora:{n:'Víbora de fango',hp:.25,atk:1,v:3.4,r:.42,cd:1.4,ven:1,b:[2],w:1.6,mo:'ronda',at:['salto'],col:['#6f8f3e','#d9cf8e'],t:'Muerde de lejos y su veneno te frena. Espera el salto y castígala.'},
 cocodrilo:{n:'Cocodrilo de ciénaga',hp:1.1,atk:1.5,v:2,r:.85,cd:1.9,big:1,b:[2],w:.9,mo:'acecha',at:['golpe','embestida'],col:['#55703f','#d9cf8e'],t:'Su mordida cubre todo lo que tiene delante. Atácalo por el costado.'},
 ahogado:{n:'Ahogado',hp:.42,atk:1.1,v:1.7,r:.46,cd:1.7,rev:1,b:[2],w:1.5,mo:'acecha',at:['golpe','muerde'],col:['#7fa08c','#4a6a5e'],t:'A veces se levanta de nuevo. No le des la espalda hasta que se deshaga.'},
 libelula:{n:'Libélula sable',hp:.18,atk:.95,v:4.6,r:.4,cd:1.5,fly:1,b:[2],w:1.3,mo:'ronda',at:['picada','picada','rafaga'],col:['#4aa3d8','#b8f2ff'],t:'Se lanza dos veces seguidas. Guarda aliento para la segunda.'},
 lodo:{n:'Masa de lodo',hp:.95,atk:1.2,v:1.6,r:.85,cd:1.8,big:1,parte:['babosa',2],b:[2],w:.8,mo:'brinca',at:['aro','escupe'],n3:1,col:['#5a4a34','#8f7a4e'],t:'Al morir suelta dos babosas. Deja un hechizo de zona para el final.'},
 lobo:{n:'Lobo de las cumbres',hp:.32,atk:1.05,v:4.1,r:.48,cd:1.5,b:[3],w:2.2,mo:'ronda',at:['salto','salto','grito'],col:['#6f7a8f','#d9dee8'],t:'El aullido cura y apura a la manada. Interrúmpelo aturdiéndolo.'},
 yeti:{n:'Yeti barbudo',hp:1.8,atk:1.4,v:1.9,r:1,cd:1.7,big:1,b:[3],w:.7,mo:'acecha',at:['rocas','golpe','aro'],col:['#e8f0f7','#6f9ac0'],t:'De lejos tira nieve y de cerca aplasta. Quédate a media distancia y entra tras el golpe.'},
 pinguino:{n:'Pingüino barrigón',hp:.3,atk:.95,v:2.2,r:.44,cd:1.5,b:[3],w:1.6,mo:'acecha',at:['embestida','muerde'],col:['#2d3a52','#f4f7fb'],t:'Se desliza de panza en línea recta. Si choca, queda patas arriba.'},
 buho:{n:'Búho de escarcha',hp:.26,atk:.9,v:3.4,r:.42,cd:1.8,fly:1,b:[3],w:1.4,mo:'lejos',at:['escupe','picada'],n3:1,col:['#dbe8f4','#7fb8e8'],t:'Dispara tres plumas en abanico. Pasa entre dos de ellas.'},
 anima:{n:'Ánima de hielo',hp:.3,atk:1,v:2.6,r:.42,cd:1.9,fly:1,b:[3],w:1.2,mo:'lejos',at:['aparece','rafaga'],col:['#9fdcf2','#ffffff'],t:'Aparece a tu lado y te ataca. Rueda en cuanto la veas desvanecerse.'},
 tigre:{n:'Dientes de sable',hp:.6,atk:1.35,v:3.8,r:.62,cd:1.5,b:[3],w:1,mo:'ronda',at:['salto','golpe','salto'],col:['#e0913a','#fff0d6'],t:'Salta largo y muerde fuerte. Muévete en círculo, no en línea recta.'},
 escorpion:{n:'Alacrán rojo',hp:.42,atk:1.25,v:2.6,r:.58,cd:1.6,ven:1,b:[4],w:2,mo:'ronda',at:['golpe','escupe'],col:['#b5412e','#ffb35c'],t:'Clava la cola donde estás y su veneno te frena. Apártate a un costado.'},
 esqueleto:{n:'Guardia de hueso',hp:.42,atk:1.2,v:2.1,r:.48,cd:1.7,esc:1,b:[4],w:1.5,mo:'acecha',at:['golpe','muerde'],col:['#e8e0c8','#7a5a4a'],t:'Su escudo frena los golpes de frente. Rodéalo o usa golpes pesados.'},
 buitre:{n:'Buitre carroñero',hp:.27,atk:1,v:3.9,r:.46,cd:1.7,fly:1,b:[4],w:1.5,mo:'ronda',at:['picada','grito'],col:['#4a3a3a','#e0a08a'],t:'Su graznido cura a los demás. Bájalo primero.'},
 gusano:{n:'Gusano de arena',hp:1.6,atk:1.5,v:1.8,r:.95,cd:1.8,big:1,b:[4],w:.7,mo:'acecha',at:['entierra','golpe','escupe'],n3:1,col:['#d99a6a','#7a3a3a'],t:'Se hunde y sale debajo de ti. Rueda cuando el círculo esté casi lleno.'},
 cactus:{n:'Cactus andante',hp:.45,atk:1,v:1.5,r:.48,cd:2.1,b:[4],w:1.4,mo:'acecha',at:['espinas','muerde'],col:['#4f9a4a','#ff8ab8'],t:'Dispara espinas en todas direcciones. Pasa por los huecos o aléjate.'},
 cobra:{n:'Cobra real',hp:.32,atk:1.1,v:2.7,r:.44,cd:1.6,ven:1,b:[4],w:1.3,mo:'lejos',at:['rafaga','salto'],col:['#c79a3a','#3a2a4a'],t:'Escupe de lejos y muerde de cerca. Usa las rocas para acercarte.'},
 salamandra:{n:'Salamandra ígnea',hp:.5,atk:1.2,v:2.6,r:.6,cd:1.8,b:[5],w:1.9,mo:'ronda',at:['aliento','salto'],col:['#e0482a','#ffb52e'],t:'Su aliento avanza en línea recta. Sal hacia el costado y pégale.'},
 diablillo:{n:'Diablillo burlón',hp:.27,atk:1.05,v:3.5,r:.4,cd:1.6,b:[5],w:1.7,mo:'lejos',at:['escupe','aparece'],n3:1,col:['#c8344a','#ffb35c'],t:'Aparece y desaparece sin parar. Ataca apenas se materialice.'},
 magmo:{n:'Coloso de magma',hp:2,atk:1.5,v:1.5,r:1.05,cd:1.7,big:1,b:[5],w:.6,mo:'acecha',at:['aro','rocas','aliento'],col:['#4a3a3e','#ff7a1f'],t:'Tres ataques distintos: círculo propio, rocas y fuego. Mira el suelo.'},
 fatuo:{n:'Chispa inestable',hp:.14,atk:1.7,v:4,r:.36,cd:.6,fly:1,b:[5],w:1.4,mo:'acecha',at:['explota'],col:['#ff7a1f','#ffd447'],t:'Explota junto a ti. Rómpela de lejos o haz que estalle entre sus amigos.'},
 cangrejo:{n:'Cangrejo de basalto',hp:.55,atk:1.3,v:2.3,r:.66,cd:1.7,esc:1,b:[5],w:1.6,mo:'ronda',at:['golpe','embestida'],col:['#54464e','#ff7a1f'],t:'El caparazón frena de frente. Hazlo chocar para pegarle tranquilo.'},
 guiverno:{n:'Guiverno esmeralda',hp:2.1,atk:1.45,v:2.8,r:1.05,cd:1.6,big:1,b:[5],w:.45,mo:'ronda',at:['aliento','salto','rocas'],col:['#2f8f6a','#f0c75a'],t:'Combina aliento, salto y fuego del cielo. Ataca después del aliento.'},
 caballero:{n:'Caballero de ceniza',hp:.7,atk:1.4,v:2.6,r:.52,cd:1.5,b:[5],w:1.1,mo:'acecha',at:['golpe','embestida','aro'],col:['#3a3440','#ff5a2a'],t:'Encadena tajo, carga y giro. Espera el giro para responder.'}});
{const x={babosa:[[0],2.6,'#a5673c','#7d4a2b'],hongo:[[2],1.8,'#c8405e','#ffe9c9'],arana:[[1],2,'#4d3d6b','#c79bff'],murcielago:[[1],1.7,'#6b4a86','#a06fb5'],escarabajo:[[4],1.8,'#2f7f8a','#7fdcd0'],golem:[[],0,'#8f887c','#7fffd4'],babosita:[[],0,'#a5673c','#c08250'],mimo:[[],0,'#8a5a34','#e5b32c'],sapo:[[],0,'#6f8f3e','#d9cf8e']};for(const k in x){const[b,w,...col]=x[k];Object.assign(BICHO[k],{b,w,col})}
 const t={babosa:'Las babosas se parten en dos. Junta a las babositas y remátalas de un golpe.',babosita:'Rápidas y frágiles. Un solo golpe de zona alcanza.',mimo:'Parece un cofre. Si tiene dientes, no es un cofre.',murcielago:'El murciélago se frena antes de lanzarse: rueda hacia un costado.',hongo:'El hongo escupe de lejos. Acércate rodando.',escarabajo:'El caparazón frena los golpes de frente. Esquiva su embestida: si choca, queda mareado.',arana:'Las arañas saltan juntas. No dejes que te rodeen.',golem:'El guardián tiene la llave. Sal del círculo rojo antes de que se llene.',sapo:'Cuando salta, corre fuera del círculo y pégale al caer.'};for(const k in t)BICHO[k].t=t[k]}
// Criaturas que aparecen en cada bioma: [clave, frecuencia]
// Las tierras nuevas toman criaturas prestadas hasta tener las suyas
const CRIAP={7:['anima','buho','fatuo','escarabajo','zorro','libelula','murcielago','guiverno'],8:['esqueleto','caballero','ahogado','murcielago','buitre','diablillo','anima','gusano']};
const criaVive=(k,b)=>(BICHO[k].b||[]).includes(b)||(CRIAP[b]||[]).includes(k);
const criaDe=b=>Object.keys(BICHO).filter(k=>BICHO[k].w&&criaVive(k,b)).map(k=>[k,BICHO[k].w]);

// Las que vuelan: el agua no las frena ni las hunde
const BICHV=new Set(['avispa','libelula','buho','buitre','murcielago','anima','fatuo','reinavispa']);

// ---------- Recursos: uno común y uno raro por bioma ----------
const REC={c0:['Cuero curtido','#b5764a'],r0:['Colmillo dorado','#ffd447'],c1:['Savia dulce','#e8a13a'],r1:['Corazón de roble','#6fe07a'],c2:['Baba espesa','#8fcf4a'],r2:['Perla de fango','#d8b8ff'],c3:['Pelaje blanco','#e8f2fb'],r3:['Cristal de escarcha','#7fe0ff'],c4:['Quitina','#d99a4a'],r4:['Ojo de ámbar','#ff9a2e'],c5:['Ceniza viva','#a08a90'],r5:['Núcleo de magma','#ff5a2a'],c6:['Fibra de liana','#6fbf4a'],r6:['Ídolo de jade','#3fe0a0'],c7:['Polvo de cristal','#a99cff'],r7:['Lágrima de luna','#8ff0ff'],c8:['Hueso maldito','#b8b0a0'],r8:['Rubí de sangre','#e0244f'],c9:['Pluma suave','#fff1dc'],r9:['Huevo de oro','#ffcf3d']};
function criaBotin(C,m){const B=BICHO[m.k];if(!C.campo&&!C.tema||m.k==='babosita'||m.cria)return;const b=C.tema?pick(C.tema.rec):C.bio?C.bio[pidx(clamp(Math.floor(m.x/CQ),0,PN-1),clamp(Math.floor(m.z/CQ),0,PN-1))]:0;
 for(let i=B.boss?8:B.sub?5:B.big?C.campo?1:2:m.eli?C.campo?2:3:rnd()<(C.campo?.28:.6)?1:0;i--;)cuevaDrop(C,m.x,m.z,'recurso','c'+b);if(rnd()<(B.boss||B.sub?1:m.eli?C.campo?.25:.4:B.big?C.campo?.12:.25:C.campo?.02:.05))cuevaDrop(C,m.x,m.z,'recurso','r'+b);if(b===9&&m.k!=='juanchala')islaBotin(C,m);if(b===6&&m.k!=='jaguarpiedra')selvaBotin(C,m)}

// ---------- Bestiario: conocer a una criatura da ventaja contra ella ----------
const BESR=[10,40,120],besRango=n=>BESR.filter(x=>(n||0)>=x).length,BESM=.05;

// ---------- Ataques ----------
// d: distancia máxima; min: mínima. f recibe (C, m, e) con las ayudas de cuevaIA: h objetivo, d distancia, a ángulo, prepara, salta
const circ=(C,m,x,z,r,T,q=1,o={})=>zona(C,{x,z,r,T,n:m.atk*q,m,...o});
const lanza=(C,m,a,v)=>cuevaTiro(C,{...m,atk:m.atk*.75},a,v);
const recta=(C,m,e,l,w,T,n=0,o={})=>{m.dir=e.a;m.fijo=true;zona(C,{k:'linea',x:m.x,z:m.z,a:e.a,l,w,T,n,m,...o})};
const ATAQ={
 muerde:{d:1.9,f:(C,m,e)=>e.prepara(.42,()=>e.salta(m.x+Math.sin(m.dir)*2.1,m.z+Math.cos(m.dir)*2.1,.3))},
 salto:{d:4.4,f:(C,m,e)=>e.prepara(.42,()=>e.salta(m.x+Math.sin(m.dir)*3.7,m.z+Math.cos(m.dir)*3.7,.34))},
 picada:{d:5.8,f:(C,m,e)=>e.prepara(.48,()=>{m.st='embiste';m.t=.62;m.pego=false;m.choq=false})},
 embestida:{d:7.5,min:2,f:(C,m,e)=>{recta(C,m,e,7,m.r*2,.62);e.prepara(.62,()=>{m.st='embiste';m.t=.95;m.pego=false;m.choq=true})}},
 escupe:{d:9.5,f:(C,m,e)=>e.prepara(.55,()=>{emit(C,'escupe',{x:m.x,z:m.z});(BICHO[m.k].n3?[-.28,0,.28]:[0]).forEach(o=>lanza(C,m,m.dir+o))})},
 rafaga:{d:9.5,min:2,f:(C,m,e)=>e.prepara(.5,()=>{m.st='rafaga';m.nr=3;m.t=0})},
 golpe:{d:2.6,f:(C,m,e)=>{const r=m.r+1.1,q=m.r+.7;circ(C,m,m.x+Math.sin(e.a)*q,m.z+Math.cos(e.a)*q,r,BICHO[m.k].big?.8:.6);m.dir=e.a;m.fijo=true;e.prepara(BICHO[m.k].big?.8:.6,()=>{m.gol=.25})}},
 aro:{d:2.4,f:(C,m,e)=>{circ(C,m,m.x,m.z,m.r+2.2,.85);e.prepara(.85,()=>{m.gol=.25})}},
 rocas:{d:10,min:2.5,f:(C,m,e)=>{const n=BICHO[m.k].big?4:2;for(let i=0;i<n;i++)circ(C,m,e.h.x+(i?(rnd()-.5)*4.4:0),e.h.z+(i?(rnd()-.5)*4.4:0),1.3,.95+i*.2,.75,{roca:1});emit(C,'escupe',{x:m.x,z:m.z});e.prepara(.8,()=>{})}},
 raices:{d:9,min:2,f:(C,m,e)=>{circ(C,m,e.h.x,e.h.z,1.6,.85,.6,{frena:1.6});e.prepara(.7,()=>{})}},
 espinas:{d:5.5,f:(C,m,e)=>e.prepara(.65,()=>{emit(C,'escupe',{x:m.x,z:m.z});for(let i=0;i<8;i++)lanza(C,m,m.dir+i*Math.PI/4,5)})},
 aliento:{d:5.6,f:(C,m,e)=>{recta(C,m,e,6.6,2,.78,m.atk,{fuego:1});e.prepara(.78,()=>{m.gol=.3})}},
 entierra:{d:10,f:(C,m,e)=>e.prepara(.4,()=>{m.st='bajo';m.up=true;m.t=.75;m.sale=0;emit(C,'cava',{x:m.x,z:m.z})})},
 aparece:{d:9,min:2.4,f:(C,m,e)=>e.prepara(.4,()=>{const a0=e.h.dir+Math.PI;emit(C,'esfuma',{x:m.x,z:m.z});for(const o of[0,.8,-.8,1.6,-1.6,3.1]){const x=e.h.x+Math.sin(a0+o)*2,z=e.h.z+Math.cos(a0+o)*2;if(cuevaLibre(C,x,z,Math.min(m.r,.85))&&vista(C,{x,z},e.h)){m.x=x;m.z=z;break}}m.dir=Math.atan2(e.h.x-m.x,e.h.z-m.z);emit(C,'esfuma',{x:m.x,z:m.z});m.cd=.12;m.prox='muerde'})},
 explota:{d:1.5,f:(C,m,e)=>{circ(C,m,m.x,m.z,2.3,.75,1,{estalla:1});e.prepara(.75,()=>{m.hp=0;m.solo=1;for(const o of C.mon)if(o!==m&&alcanza(o)&&!BICHO[o.k].boss&&near(o,m)<2.3)cuevaPega(C,o,1.2,{fijo:1});cuevaMuere(C,m)})}},
 grito:{d:9,f:(C,m,e)=>e.prepara(.9,()=>{emit(C,'grito',{x:m.x,z:m.z});for(const o of C.mon)if(vivo(o)&&o.room===m.room&&near(o,m)<9){o.hp=Math.min(o.max,o.hp+o.max*.12);o.cd=Math.min(o.cd,.35)}})}};
// Bajo tierra: sigue al objetivo, avisa con un círculo y sale. rafaga: tres tiros seguidos
function criaEstado(C,m,h,B){
 if(m.st==='rafaga'){if(m.t<=0){const a=Math.atan2(h.x-m.x,h.z-m.z);m.dir=a;lanza(C,m,a,7);emit(C,'escupe',{x:m.x,z:m.z});m.t=.22;if(--m.nr<=0)m.st='va'}return}
 if(m.st==='espiral'){if(m.t<=0){m.an+=.42;for(const o of[0,Math.PI])cuevaTiro(C,{...m,atk:m.atk*.55},m.an+o,5.2,.28);m.t=.1;if(--m.nr<=0){m.st='va';m.cd=BICHO[m.k].cd}}return}
 if(m.t>0)return;if(!m.sale){const R=Math.min(m.r,.85);if(cuevaLibre(C,h.x,h.z,R)){m.x=h.x;m.z=h.z}m.sale=1;m.t=.75;circ(C,m,m.x,m.z,m.r+.95,.75);emit(C,'cava',{x:m.x,z:m.z})}
 else{m.up=false;m.st='nace';m.t=.3;emit(C,'temblor',{x:m.x,z:m.z,chico:!B.big})}}
function criaIA(C,m,dt,e){const B=BICHO[m.k],{d,a,v,ir,mira,h}=e,mo=B.mo;mira(mo==='acecha'?5:8);m.gol=Math.max(0,(m.gol||0)-dt);
 if(rnd()<dt*.4)m.side*=-1;
 m.huye=Math.max(0,(m.huye||0)-dt);
 if(mo==='quieto'){}
 else if(mo==='sigilo'){m.aco=(m.aco||0)+dt;const es=Math.abs(giro(h.dir||0,a+Math.PI))>1.7;if(d>8||es&&d>3)ir(a);else if(!es||m.cd>.3)ir(a+m.side*(d<4.4?1.9:1.4),v*.85);m.mov=true;if(!es&&d<8&&m.aco<3.5)return;if(m.cd<=0)m.aco=0}
 else if(mo==='huye'||m.huye>0){if(d<9){ir(a+Math.PI+m.side*.5);m.mov=true}}
 else if(mo==='lejos'){if(d<3.8){ir(a+Math.PI,v*.8);m.mov=true}else if(d>7){ir(a);m.mov=true}else{ir(a+m.side*1.5,v*.5);m.mov=true}}
 else if(mo==='ronda'&&m.cd>.25){if(d>4.2)ir(a);else if(d<2.4)ir(a+Math.PI,v*.6);else ir(a+m.side*1.45,v*.65);m.mov=true}
 else if(d>m.r+h.r+.35){ir(a,mo==='brinca'?v*(.45+.9*Math.max(0,Math.sin(C.t*6+m.i))):v);m.mov=true}
 if(m.cd>0)return;const l=B.at,n=l.length,ok=k=>d-m.r*.8<ATAQ[k].d&&d>=(ATAQ[k].min||0);let k=m.prox;m.prox=null;
 if(!k||!ok(k)){k=null;for(let i=0;i<n;i++){const q=l[(m.pat+i)%n];if(ok(q)){k=q;m.pat+=i+1;break}}}
 if(k){m.fijo=false;ATAQ[k].f(C,m,e)}}
