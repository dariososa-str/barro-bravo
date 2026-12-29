'use strict';
// Valores de balance del equipo, el botín, los conjuntos y la forja, todos juntos. Aquí se ajustan; las fórmulas están en objetos.js, clases.js y combate.js.
// Cómo se eligió cada uno: docs/valdraz/auditoria/COMPARACION_D.md
// ---------- Límites ----------
// [desde, tope]. Hasta "desde" cada punto cuenta entero; después rinde cada vez menos y nunca pasa del tope. Suma pasivas, equipo, conjuntos y alas
const LIMITE={atk:[.8,1.6],hp:[.8,1.6],def:[.8,1.6],crit:[.5,.75],critd:[1,2],vatk:[.35,.6],vel:[.25,.4],cdr:[.3,.45],area:[.35,.6],red:[.2,.4],dodge:[.2,.5],block:[.25,.5],
 leech:[.06,.1],regen:[.02,.035],kheal:[.08,.12],ejec:[.7,1.1],gig:[.6,1],sierv:[.6,1.1],thorn:[.6,1],rage:[.7,1.2],air:[.6,1],escu:[.12,.2],recu:[.5,.8],save:[.5,.7]};
const limita=(k,x)=>{const L=LIMITE[k];if(!L||!(x>L[0]))return x;const m=L[1]-L[0];return L[0]+m*(1-Math.exp(-(x-L[0])/m))};
const RECMIN=.45;   // ningún hechizo se recarga en menos de esta parte de su tiempo, sume lo que sume
const DANOMIN=.1;   // siempre se recibe al menos esta parte del golpe
const ROBOSEG=.1;   // robo de vida: máximo por segundo, en parte de la vida
const AGICRIT=.001,RAPVATK=.1; // crítico por punto de Agilidad; velocidad de ataque por la Rapidez que supera a la de tu nivel
// ---------- Botín ----------
const BOTINPROPIA=.7;   // parte del equipo de clase que sale para la tuya; el resto, en partes iguales para las otras cuatro
const REQDIF=5;         // un objeto se puede usar hasta estos niveles antes del suyo
// Durabilidad: una pieza nueva tiene DUR puntos y solo pierde al morir de verdad (DURMUERTE cada pieza puesta; pelear no gasta). En 0 no se rompe:
// pierde atributos, mejora, elemento, poder y conjunto, y conserva su daño o defensa de base hasta que la reparen
const DUR=100,DURMUERTE=5,REPARA=1; // REPARA: lo que cuesta reparar una pieza de 0 a DUR, en veces su precio (que ya crece con el nivel y la rareza)
// [atributos principales, bonificaciones] según la rareza
const NAFIJOS=[[0,0],[1,0],[2,1],[2,2],[3,1]];
// Cuánto da cada atributo principal en una tirada, frente a los demás: así ninguno vale el doble que otro (conjuntos.js)
const STATF={str:.95,agi:1.25,vit:.65,spd:1.4};
// Bonificaciones, en milésimas (35 = 3,5%): mínimo y máximo de una tirada
const AFIJO={atk:[14,30],crit:[10,24],critd:[35,85],vatk:[14,30],gig:[28,63],ejec:[35,77],leech:[3,6],hp:[20,50],def:[28,63],regen:[1,2],dodge:[7,18],cdr:[14,32],area:[18,40],vel:[14,28],block:[14,36],sierv:[35,77]};
// Qué puede salir en cada casilla, y lo que suma cada clase: así ninguna tirada es inútil
const AFCAS={arma:['atk','crit','critd','vatk','gig','ejec','leech'],cabeza:['cdr','crit','area','hp','critd'],torso:['hp','def','regen','atk','leech'],manos:['atk','vatk','crit','critd','ejec'],pies:['vel','dodge','hp','def','gig']};
const AFCLA={guerrero:{torso:['block'],manos:['block']},nigromante:{arma:['sierv'],cabeza:['sierv']}};
// ---------- Conjuntos ----------
// Especializaciones: [clase, nombre, identidad, familia de conjunto propia]. Se eligen desde el nivel ESPNIV. Sus árboles de habilidades todavía no existen:
// por ahora elegir una no cambia el combate, solo inclina el botín hacia su conjunto (AFIN)
const ESPNIV=20,ESPEC={
 berserker:['guerrero','Berserker','Ataca sin descanso y remata a los malheridos.','furiaroja'],paladin:['guerrero','Paladín','Pelea en primera línea, se cura y sostiene al grupo.','juramento'],bastion:['guerrero','Bastión','Bloquea, aguanta y castiga a quien lo golpea.','baluarte'],
 arcanista:['mago','Arcanista','Daño mágico en grandes áreas.','astrolabio'],hierofante:['mago','Hierofante','Escudos y curación para resistir y proteger.','santuario'],
 sombra:['asesina','Sombra','Armas dobles, críticos y golpes por la espalda.','umbral'],shinobi:['asesina','Shinobi','Movilidad, shurikens y ritmo constante.','loto'],
 tirador:['arquero','Tirador','Pocos disparos, enormes, contra los objetivos más duros.','certero'],vendaval:['arquero','Vendaval','Lluvia de flechas sin dejar de moverse.','vendaval'],
 huestes:['nigromante','Señor de las Huestes','Un ejército de muertos pelea por ti.','huestes'],segador:['nigromante','Segador de Almas','Drena la vida de grupos enteros.','segador']};
const CONJINI=24; // los conjuntos de iniciación caen en objetos hasta este nivel (se usan desde el 19 o antes). Los que ya tienes siguen sirviendo
// Parte del botín de tu clase que sale del conjunto de tu especialización o, si no elegiste, del que más piezas llevas puesto. No mira qué te falta ni cuenta intentos
// Los de iniciación duran menos de una hora de juego, así que se inclinan más
const AFIN=.1,AFINI=.8;
// Probabilidad de un objeto al despejar un lugar del mundo, según su nivel. Las manadas sueltas no dan nada hasta el final, donde casi no hay lugares con nombre
const SUELTA=(l,suelta)=>(suelta?0:.18)+.3*Math.max(0,Math.min(1,(l-172)/8));
// Desde qué nivel aparece cada familia de una especialización. Una vez que aparece, sigue cayendo
const TRAMOF=[20,50,75,100,135,170];
// Papel de un conjunto: qué da con 2, 3, 4 y 5 piezas. Los conjuntos con nombre propio cambian el 2 y el 4
const ROL={
 sostenido:['Daño sostenido',{atk:.06},{vatk:.05,atk:.03},{vatk:.1,leech:.02},{atk:.06,vatk:.05}],
 explosivo:['Daño explosivo',{atk:.06},{critd:.14,atk:.04},{ejec:.2,critd:.2},{atk:.06,ejec:.16}],
 critico:['Críticos',{crit:.05},{crit:.04,critd:.1},{critd:.3},{crit:.05,critd:.14}],
 aguante:['Supervivencia',{hp:.08},{hp:.06,def:.06},{red:.06,regen:.004},{hp:.08,red:.03}],
 bloqueo:['Bloqueo',{def:.1},{block:.07,hp:.04},{red:.06,thorn:.3},{block:.08,hp:.06}],
 movilidad:['Movilidad',{vel:.05},{vatk:.04,dodge:.04},{crit:.06,dodge:.05},{vel:.04,atk:.05,dodge:.05}],
 recursos:['Recarga',{cdr:.06},{cdr:.06,atk:.05},{cdr:.08,recu:.3},{recu:.4,atk:.05}],
 cura:['Curación',{hp:.06},{regen:.003,hp:.05},{leech:.03,regen:.004},{regen:.004,hp:.08}],
 escudo:['Escudos',{hp:.06},{escu:.03,hp:.04},{escu:.06,def:.08},{escu:.06,hp:.06}],
 invoca:['Invocaciones',{sierv:.15},{sierv:.12,hp:.05},{sierv:.25,cdr:.06},{sierv:.2,hp:.06}],
 hechizo:['Área',{area:.07},{area:.06,atk:.04},{atk:.08,area:.08},{atk:.06,area:.08}],
 gigantes:['Contra jefes',{atk:.06},{gig:.1,atk:.03},{gig:.16,critd:.2},{gig:.12,atk:.05}]};
const SETMIN=.25; // lo menos que rinde un tramo cuando su pieza más floja es de nivel muy bajo
// ---------- Forja ----------
// Cada lista va por nivel de mejora. Poder: lo que suma la pieza a su daño o defensa. Las demás son del intento de subir de 0 a 1, de 1 a 2...
const UPMAX=5,UPP=[1,1.03,1.07,1.11,1.16,1.21],UPEX=[1,.9,.8,.65,.5],UPJ=[1,1,2,3,4],UPG=[.5,.8,1.2,2,3],UPVUELVE=.7;
const UPSET=[[5,.03],[3,.02],[2,.01]]; // con las cinco casillas mejoradas; solo cuenta el tramo mayor
const JOYJEFE=3,JOYSUB=2,JOYELI=.2,JOYCOF=1; // joyas de jefe, subjefe, probabilidad de una en élites y gigantes, y de cofre
const DESJ=[0,0,1,2,4]; // joyas por desmantelar, según la rareza
// Lo que cae y lo que se pide crecen con el nivel, así que los enemigos bajos no sirven para mejorar equipo alto
const joyNivel=l=>1+Math.floor(l/50),upMult=l=>Math.max(1,Math.round(joyNivel(l)*(1+l/125)));
const GUARDP=.15; // Joya del Guardián: una tirada por jefe y por participante
// Grado de una Joya del Guardián, según el nivel del jefe: protege piezas de su grado o menores
const GRADO=[['I',50],['II',100],['III',150],['IV',205]],gradoG=l=>{const i=GRADO.findIndex(g=>l<=g[1]);return i<0?GRADO.length-1:i};
// ---------- Retemplado ----------
// Una vez por objeto. Monedas (parte del precio) y materiales de la región de donde salió: comunes y raros, según la rareza
const RETORO=.6,RETC=[0,10,20,30,40],RETR=[0,1,2,3,5];
// ---------- Encuentros ----------
// Cuánto dura cada clase de rival. vida: veces la vida de su ficha (BICHO.hp); el daño no cambia. respiro: segundos sin atacar después de cada vuelta de
// ataques, que es el momento de pegar o curarse. carne: porciones que suelta, para cada jugador, a lo largo de la pelea. w: experiencia, en veces la de una criatura
const RIVAL={
 elite:{vida:2.5,respiro:0,carne:0,w:8},
 sub:{vida:3.4,respiro:1.6,carne:3,w:14},
 regional:{vida:3,respiro:2,carne:8,w:26},
 mazmorra:{vida:7,respiro:2.2,carne:12,w:38},
 maxima:{vida:7,respiro:2.4,carne:18,w:80},
 final:{vida:9,respiro:2.6,carne:26,w:130}};
// Al empezar no hay equipo que alcance: la vida extra entra de a poco, de 40% en el nivel 1 a completa en el 20
const rivalVida=(R,l)=>1+(R.vida-1)*Math.min(1,.4+.6*(l-1)/19);
const MAXIMA=150; // una mazmorra con nivel propio desde este es de máxima dificultad
// Vida según cuántos participan: 1 + PARTE.k por cada uno después del primero. Participa quien pegó, lanzó un hechizo o levantó a alguien hace menos de PARTE.t segundos
// cerca del rival; quien está caído sigue contando. Mascotas e invocaciones no cuentan. Al cambiar, el rival conserva la misma parte de su vida
const PARTE={k:.7,t:25},escalaVida=n=>1+PARTE.k*(Math.max(1,n)-1);
