'use strict';
// Mundo abierto. Usa la misma simulación de la cueva (cuevaPaso) sobre un mapa de 637x637 baldosas que sale de una semilla:
// aldea fija en el centro, diez biomas en anillos (el décimo es una isla a la que solo se llega volando), lugares, caminos y secretos. Cada personaje conserva su mundo hasta que pide otro. Sin DOM. Todo queda en S.pra.
// Terrenos. Se camina por los que están en PISA.
const TE={pasto:0,camino:1,agua:2,arbol:3,roca:4,choza:5,puente:6,huerta:7,arena:8,ruina:9,cerco:10,lava:11},PISA=[0,1,6,7,8];
const PN=637,PC=318,PZ=13,PVX=PC-29,PVY=PC-45,PISR=62,PMAR=96,pidx=(x,y)=>y*PN+x; // lado del mapa, centro, lado de una zona de dibujo y de niebla, corrimiento de la aldea, radio de la isla y del mar que la rodea
// px: experiencia extra donde hay menos criaturas o tardan más en caer, para que todas las regiones rindan parecido.
// Biomas: nivel fijo de sus criaturas, de min a max (cerca de la aldea, lo más bajo; nunca siguen al jugador), densidad de árboles y rocas, desde qué valor del ruido hay agua (o lava), monstruos con su peso y nombres de lugares
const BIOMA=[
 {n:'Pradera',min:1,max:20,arb:.075,roc:.012,agua:.75,l:['Loma Ventosa','Campo de Tréboles','Los Tres Montículos','Prado del Zorzal','Hondonada Verde','Pastos Altos','Colina Pelada','El Bebedero','Vado de las Liebres','Llano del Trueno']},
 {n:'Bosque',min:20,max:40,arb:.27,roc:.02,agua:.8,l:['Claro de las Zarzas','Raíces Hondas','El Tronco Caído','Nido de Sombras','Hueco del Búho','Senda Torcida','Ramas Negras','El Musgal','Arboleda Muda','Cuna de Hiedra']},
 {n:'Pantano',min:40,max:60,arb:.12,roc:.015,agua:.6,l:['Charca Podrida','El Lodazal','Aguas Quietas','Junco Ahogado','Fango Viejo','Isla de Hongos','Barro Sin Fondo','La Ciénaga','Ojo de Sapo','Bruma Baja']},
 {n:'Nieve',min:80,max:100,arb:.13,roc:.035,agua:.77,l:['Ventisquero','Pinar Helado','Diente Blanco','Lago Dormido','Paso del Lobo','Cumbre Callada','La Grieta Azul','Nevada Eterna','Hielo Quebrado','Campo Mudo']},
 {n:'Desierto',min:60,max:80,px:1.2,arb:.03,roc:.03,agua:.88,l:['Dunas Rojas','Huesos al Sol','Pozo Seco','Mar de Arena','El Espejismo','Roca Partida','Valle del Alacrán','Sombra Escasa','Cañón Mudo','Columnas Caídas']},
 {n:'Volcán',min:100,max:125,arb:.045,roc:.1,agua:.68,l:['Campo de Ceniza','Boca de Humo','Río de Fuego','Yunque Negro','La Costra','Garganta Roja','Piedra Quemada','Lengua de Lava','El Rescoldo','Colmillo Negro']},
 {n:'Selva',min:70,max:90,px:1.2,arb:.3,roc:.02,agua:.74,rui:.012,l:['Templo Tapado','El Ídolo Verde','Lianas Bajas','Escalera Rota','La Boca de Jade','Río de Monos','Patio del Sol','Raíz de Piedra','El Altar Dormido','Hojas Gigantes']},
 {n:'Bosque de Cristal',min:150,max:175,arb:.13,roc:.03,agua:.78,rui:.02,l:['Aguja Violeta','El Prisma','Noche Quieta','Claro de Estrellas','La Geoda','Espejo Roto','Hongos de Luna','Canto de Vidrio','El Destello','Jardín Mineral']},
 {n:'Tierras Malditas',min:125,max:150,arb:.07,roc:.03,agua:.79,rui:.028,l:['Fosa Común','La Capilla Rota','Torre Sin Rey','El Cadalso','Cripta Abierta','Muro Caído','Campana Muda','Las Mil Cruces','Foso Seco','Puerta Sin Casa']},
 {n:'Isla de las Gallinas',min:175,max:200,px:1.65,arb:.06,roc:.012,agua:.86,rui:.022,l:['El Gran Ponedero','Reparto Atrasado','Granja Juanchala','El Corral Vacío','Nido Real','Ruta del Huevo','Pico y Pala','La Clara y la Yema','Cresta Roja','El Último Camión']}];
// Nombres de sobra para los lugares sin historia: "Loma" + "del Zorzal"
const BIONOM=[[['Loma','Prado','Vado','Arroyo','Cerco','Molino'],['del Zorzal','de la Liebre','del Trébol','de Barro','del Viento','del Abuelo','de las Moras','del Burro']],
 [['Claro','Senda','Arboleda','Tocón','Hueco','Cruce'],['del Búho','de la Zarza','del Hacha','de las Sombras','del Musgo','de la Bellota','del Lobo Viejo','de las Ramas']],
 [['Charca','Fango','Orilla','Bruma','Junco','Pozo'],['del Sapo','de la Víbora','de los Ahogados','de la Peste','del Barquero','de las Moscas','del Hongo','de la Raíz']],
 [['Cumbre','Paso','Pinar','Ventisca','Grieta','Risco'],['del Yeti','de la Escarcha','del Trineo','de los Lobos','del Silencio','de Hielo','del Búho Blanco','de la Avalancha']],
 [['Duna','Pozo','Cañón','Columna','Oasis','Osario'],['del Alacrán','de la Sed','del Faraón','de los Buitres','del Mediodía','de Arena','de la Cobra','del Camello']],
 [['Cráter','Yunque','Garganta','Humareda','Costra','Fragua'],['de Ceniza','del Diablo','de la Brasa','del Coloso','de Azufre','del Cangrejo','de la Chispa','de Hollín']],
 [['Templo','Ídolo','Escalera','Liana','Altar','Cascada'],['de Jade','del Mono','de la Serpiente','del Jaguar','de la Lluvia','del Tambor','de las Orquídeas','de la Luna Verde']],
 [['Aguja','Espejo','Geoda','Claro','Prisma','Jardín'],['de Luna','de las Estrellas','del Eco','de Vidrio','de la Noche','de los Hongos','del Destello','de Amatista']],
 [['Cripta','Fosa','Torre','Capilla','Muralla','Horca'],['del Conde','de los Olvidados','del Cuervo','de la Viuda','del Verdugo','de las Cruces','sin Nombre','de la Campana']],
 [['Gallinero','Nido','Corral','Granja','Depósito','Rampa'],['del Huevo','de la Cresta','del Maíz','de los Pollitos','del Gallo Tuerto','de las Plumas','del Reparto','de la Yema']]];
BIOMA.forEach((b,i)=>b.m=criaDe(i));
// Lugares con papel en los encargos. b: biomas posibles; r: distancia a la aldea en baldosas. El orden es su número en C.R.
const LUGAR=[
 {id:'aldea',k:'aldea',n:'Aldea Terracota',d:'Aquí nadie te ataca. Descansa junto al fuego.',w:14,h:13},
 {id:'huerta',lo:1,k:'pelea',n:'La Huerta',d:'Las babosas se comen todo.',b:[0],r:[15,30],w:9,h:9,m:['babosa','babosa','babosa','babosa','babosa'],dur:.95},
 {id:'bosque',lo:20,k:'pelea',n:'Bosque Enredado',d:'Algo se mueve entre las ramas.',b:[1],r:[50,125],w:9,h:9,m:['arana','arana','arana','murcielago','arana'],w2:['arana','arana','murcielago'],dur:1.1},
 {id:'orilla',lo:4,k:'pelea',n:'La Orilla',d:'Hongos, barro y agua quieta.',b:[0],r:[16,42],w:8,h:7,m:['hongo','babosa','hongo','babosa'],dur:1},
 {id:'ruinas',lo:9,k:'pelea',n:'Ruinas del Primer Clan',d:'Nadie recuerda quién las levantó.',b:[0,1],r:[24,95],w:10,h:10,m:['esqueleto','murcielago','esqueleto','murcielago','topo'],w2:['jabali','hongo'],dur:1.1},
 {id:'secreto',k:'secreto',n:'Pared hueca',d:'Alguien escondió algo aquí.',b:[0,1],r:[18,60],w:3,h:3,cerco:1},
 {id:'cementerio',lo:JEFES[0].lv,k:'jefe',n:'Cementerio de Mamuts',d:'El último sigue de pie.',b:[0],r:[28,80],w:11,h:11,cerco:1,m:['mamut'],dur:1.1},
 {id:'boca',k:'boca',n:'Boca de la Cueva Honda',d:'De adentro sale aire frío.',b:[0,1],r:[18,48],w:7,h:5},
 {id:'rosal',cap:1,b:[1],r:[60,150],n:'El Rosal Negro',d:'Las espinas apuntan hacia adentro.'},{id:'fauces',cap:2,b:[2],r:[60,170],n:'La Poza de las Fauces',d:'El barro respira.'},{id:'nido',cap:4,b:[3],r:[110,260],n:'Nido de Ventisca',d:'Escarcha con forma de garras.'},{id:'coliseo',cap:3,b:[4],r:[110,260],n:'Coliseo de Bronce',d:'Algo hace tictac bajo la arena.'},{id:'abismo',cap:5,b:[5],r:[180,300],n:'Boca del Abismo',d:'El calor te dice que no.'},{id:'trono',cap:6,b:[5],r:[180,300],n:'Trono del Rey Hueco',d:'Silencio.'},{id:'gerencia',cap:7,b:[9],n:'La Gerencia',d:'Huele a billete nuevo.'},
 {id:'subavispa',sub:'reinavispa',b:[0],r:[26,80],n:'Colmena Alta',d:'Zumba hasta el suelo.',m:['reinavispa','avispa','avispa']},{id:'subarana',sub:'viudamadre',b:[1],r:[60,150],n:'Telar de la Viuda',d:'Hay capullos del tamaño de una persona.',m:['viudamadre','arana','arana']},{id:'subcapitan',sub:'capitan',b:[2],r:[60,170],n:'Naufragio Seco',d:'Nadie sabe cómo llegó un barco aquí.',m:['capitan','ahogado','ahogado']},{id:'sublobo',sub:'lobofiero',b:[3],r:[110,260],n:'Roca del Aullido',d:'La manada tiene dueño.',m:['lobofiero','lobo','lobo']},{id:'subfaraon',sub:'faraon',b:[4],r:[110,260],n:'Tumba Abierta',d:'La puerta se rompió desde adentro.',m:['faraon','esqueleto','esqueleto']},{id:'subyunque',sub:'yunque',b:[5],r:[180,300],n:'Playa de Escoria',d:'Pinzas marcadas en la piedra.',m:['yunque','cangrejo']},{id:'subcapataz',sub:'capataz',b:[9],n:'El Fichero',d:'Aquí se marca la entrada. Nadie marca la salida.',m:['capataz','cuidador','cuidador']},
 {id:'boveda',k:'boca',n:'La Bóveda',d:'Una puerta blindada debajo de un gallinero.',b:[9],w:7,h:5},
 {id:'patio',cap:8,b:[6],r:[120,290],n:'Patio del Jaguar',d:'Seis columnas y una estatua que respira.'},{id:'subanaconda',sub:'anacondareina',b:[6],r:[120,290],n:'Pozo de las Serpientes',d:'El suelo se mueve.',m:['anacondareina','ranadardo','ranadardo']},
 {id:'templo',k:'boca',n:'El Templo de las Trampas',d:'Una boca de piedra con colmillos de jade.',b:[6],r:[120,290],w:7,h:5},
 {id:'nidodragon',cap:9,b:[7],r:[200,310],n:'Nido de Aurora',d:'Un claro de cristal bajo un cielo sin luna.'},{id:'subhadas',sub:'reinahadas',b:[7],r:[200,310],n:'Corte de las Hadas',d:'Risitas, y ninguna es amable.',m:['reinahadas','hada','hada']},
 {id:'gruta',k:'boca',n:'La Gruta Sin Luz',d:'La oscuridad sale de adentro, como si respirara.',b:[7],r:[200,310],w:7,h:5},
 {id:'tronoroto',cap:10,b:[8],r:[200,310],n:'El Trono Roto',d:'Un rey sentado entre tumbas abiertas.'},{id:'subcondesa',sub:'condesa',b:[8],r:[200,310],n:'Jardín de la Condesa',d:'Las rosas beben de noche.',m:['condesa','murcisangre','murcisangre']},
 {id:'castillo',k:'boca',n:'El Castillo de Aldemar',d:'La puerta está abierta. Las velas también están encendidas.',b:[8],r:[200,310],w:7,h:5}];
for(const o of LUGAR){if(o.cap)Object.assign(o,{k:'jefe',w:11,h:11,cerco:1,lo:JEFES[o.cap].lv,m:[JEFES[o.cap].k],dur:JEFES[o.cap].lv<=100?1.25:1.6});if(o.sub)Object.assign(o,{k:'pelea',w:10,h:10,dur:1})}
const PLUG=1300,PLUGC=680,PSUEL=460,PCOF=260,PISLA=16; // topes de lugares, de lugares con nombre, de manadas sueltas y de cofres por mundo; mínimo de lugares en la isla
const GENTE={
 greda:{n:'Abuela Greda',x:PC,y:PC-3,c:['Esta tierra tiene memoria. Las piedras altas también.','Come algo antes de salir. Las bayas rojas curan.']},
 pucho:{n:'Pucho, el cocinero',x:PC+4,y:PC,c:['Junto al fuego recuperas la vida y te lleno las calabazas de caldo.','El caldo sin sal es agua con tristeza.']},
 nina:{n:'Nina',x:PC-4,y:PC+2,c:['¡Hay doce muñequitos de barro escondidos! Yo escondí algunos. Los otros no sé quién.','Hay una pared rajada {secreto} de aquí. Suena hueca.']},
 bruno:{n:'Bruno, el cazador',x:PC-5,y:PC-3,c:['Vuelve cuando quieras: siempre hay bichos de sobra.','{isla}, pasando el mar, hay una isla llena de gallinas. No hay puente: solo se llega volando.','{patio} está la selva. Los monos roban, el agua muerde y las estatuas miran.','{nidodragon} siempre es de noche. Si algo no se deja lastimar, pégale a un cristal: la luz hace el resto.','{tronoroto} está el cementerio más grande que vi. Los soldados cuidan al Rey: sácaselos de encima primero.']},
 trueque:{n:'Trueque, el mercader',x:PC+5,y:PC+4,c:['Todo usado, nada roto. O al revés.']},
 alma:{n:'Alma, la tejedora de alas',x:PC-1,y:PC+3,c:['Una esencia de guardián, algo de cada tierra y mucha paciencia. Así nace un par de alas.','Las alas no se compran ni se encuentran. Se merecen.','Los élites guardan los materiales raros. Búscalos por el aro de color.']},
 naira:{n:'Naira, la encantadora',x:PC+6,y:PC-3,c:['Cada objeto guarda un solo hueco para la magia. Lo que entra ahí no vuelve a salir.','Tráeme algo de la tierra donde nació la pieza. La magia reconoce su casa.']},
 borin:{n:'Borin, el herrero',x:PC+2,y:PC+5,c:['Pelear no gasta un buen acero. Morir, sí.','Una pieza gastada no se pierde: se queda dormida. Tráela y la despierto.','Si no te alcanza, reparo lo que puedas pagar.']},
 herrero:{n:'Herrero del camino',boca:1,c:['Aquí también hay fragua. Más chica, pero caliente.','El precio depende de la pieza y de cuánto la gastaste.']},
 ramona:{n:'Ramona, la exploradora',boca:1,c:['Cada vez que entro, la cueva cambia. Los mapas no sirven.']}};
// Encargos: g es cuánto falta; kill cuenta monstruos; p son los premios (o y x multiplican monedas y experiencia de una victoria)
const ENCARGO={
 babosas:{de:'greda',n:'La huerta invadida',en:['huerta'],g:8,kill:['babosa','babosita'],t:'Las babosas se comen la huerta, {huerta} de la aldea. Aplasta ocho antes de que nos quedemos sin sopa.',s:'Elimina babosas en La Huerta',f:'¡Volvió a crecer el zapallo! Toma, te lo ganaste.',p:{o:5,x:3,item:1}},
 piedras:{de:'greda',req:'babosas',n:'Las tres piedras',en:['orilla','ruinas','bosque','cementerio'],g:1,t:'Tres piedras altas sellan el Cementerio de Mamuts: una en la Orilla, otra en las Ruinas y otra en el Bosque. Despiértalas y dale paz al Viejo Colmillo, {cementerio} de la aldea.',s:'Despierta las 3 piedras y vence al Viejo Colmillo',f:'Ya descansa. Tu nombre va a quedar en la pared de la cueva grande.',p:{o:14,x:8,item:3,bones:4}},
 olla:{de:'pucho',n:'La olla de la bisabuela',en:['ruinas'],g:1,t:'Perdí la olla de mi bisabuela en las Ruinas, {ruinas}. Sin ella el guiso no es guiso.',s:'Busca la olla en las Ruinas del Primer Clan',f:'¡Todavía huele a cebolla! Desde hoy te llevas tres caldos en lugar de dos.',p:{o:5,x:3,bones:1}},
 cachorro:{de:'nina',n:'Tita se perdió',en:['bosque'],g:1,t:'Mi cachorra Tita corrió al Bosque Enredado, {bosque}, y hay arañas. ¿La buscas?',s:'Encuentra a Tita en el Bosque Enredado',f:'¡Tita! Toma este huevo, lo encontré yo. Está tibio.',p:{o:3,x:3,eggs:1}},
 cueva:{de:'ramona',n:'Lo que ronca ahí abajo',en:['boca'],g:1,t:'Algo enorme ronca en el fondo de la cueva. Si vences al Tragabarro, te creo todo lo que cuentes.',s:'Vence al Tragabarro en la Cueva Honda',f:'¿Con la lengua y todo? Esto es para ti.',p:{o:8,x:5,item:2,bones:2}},
 caza:{de:'bruno',n:'Encargo de caza',g:6,rep:1,p:{o:4,x:3}}};
// Presas del cazador, de la más cercana a la más lejana. Avanza con cada encargo entregado y vuelve a empezar
const PRESA=[['jabali','jabalíes'],['avispa','avispones'],['topo','topos'],['cabra','cabras'],['arana','arañas'],['zorro','zorros'],['duende','duendes'],['rana','ranas'],['ahogado','ahogados'],['lobo','lobos'],['pinguino','pingüinos'],['escorpion','alacranes'],['esqueleto','guardias de hueso'],['salamandra','salamandras'],['cangrejo','cangrejos'],['caballero','caballeros de ceniza']];
const PIEDRA=['orilla','ruinas','bosque'],FIGURA=12; // dónde está cada piedra; muñecos
const CHOZA=[[24,40],[33,40],[22,44],[35,46],[26,50],[31,51]].map(([x,y])=>[x+PVX,y+PVY]);

// s semilla, q encargos, n cuentas, t piedras, f muñecos. De este mundo: m lugares vistos, u cofres abiertos, w tótems despiertos, v zonas exploradas
// Si cambia la forma de armar el mundo (tamaño, lugares), subir PGEN: el mapa guardado ya no serviría y se estrena otro, sin tocar encargos, piedras ni muñecos
// Solo para el dibujo: hacia dónde se camina en cada baldosa de puente, 1 a lo ancho del mapa y 2 a lo largo. Todo un puente comparte sentido, así los tablones no cambian de dirección a mitad de camino
function praPuentes(T,n){const R=new Uint8Array(n*n),moj=i=>T[i]===TE.agua||T[i]===TE.lava;for(let i=n;i<n*n-n;i++){if(T[i]!==TE.puente||R[i])continue;const l=[i];R[i]=1;let ho=0,x0=n,x1=0,y0=n,y1=0;
 for(const j of l){const x=j%n,y=(j-x)/n;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);ho+=moj(j-n)+moj(j+n)-moj(j-1)-moj(j+1);for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const k=j+q*n+p;if(T[k]===TE.puente&&!R[k]){R[k]=1;l.push(k)}}}
 if(ho<0||!ho&&y1-y0>x1-x0)for(const j of l)R[j]=2}return R}
const PGEN=1,PREFILL=3600; // segundos de juego en el mundo hasta que un cofre se llena otra vez
// s semilla, m lugares vistos, u cofres abiertos (segundo en que se abrió), w tótems, v niebla, r segundos jugados aquí, x e y baldosa donde quedaste, d hora del día en milésimas
const praNueva=()=>({g:PGEN,s:0,q:{},n:{},t:{},f:{},m:{},u:{},w:{},v:{},r:0,x:0,y:0,d:0}),praLista0=n=>[...Array(n).keys()];
function praLimpia(o,num){const p=praNueva();if(!o||typeof o!=='object')return p;const E=Object.keys(ENCARGO);p.s=Number.isInteger(o.s)&&o.s>0&&o.s<=1e9?o.s:0;p.q=num(o.q,E,2);p.n=num(o.n,[...E,'cazas','mamut','cofres'],1e6);p.t=num(o.t,praLista0(PIEDRA.length),1);p.f=num(o.f,praLista0(FIGURA),1);if((o.g===undefined?1:o.g)!==PGEN){p.s=0;return p}p.m=num(o.m,praLista0(PLUG),1);p.u=num(o.u,praLista0(PCOF),1e9);for(const[k,t]of[['r',1e9],['x',PN-1],['y',PN-1],['d',999]])p[k]=Number.isFinite(o[k])?clamp(Math.floor(o[k]),0,t):0;p.w=num(o.w,praLista0(PLUG),1);p.v=num(o.v,praLista0((PN/PZ)**2),1);return p}
function praRenueva(S){Object.assign(S.pra,{s:1+Math.floor(rnd()*1e9),m:{},u:{},w:{0:1},v:{},x:0,y:0,d:0})}
// Anota dónde está el luchador y qué hora es, para seguir desde ahí
function praSitua(S,C){if(!C.campo||C.over)return;S.pra.x=Math.floor(C.h.x/CQ);S.pra.y=Math.floor(C.h.z/CQ);S.pra.d=Math.floor(C.dia*1000)}
// Dónde aparecer al volver: en el mismo lugar, o en el tótem encendido más cercano si es agua, pared o tierra de monstruos
function praVuelta(S,C){const p={x:(S.pra.x+.5)*CQ,z:(S.pra.y+.5)*CQ},i=S.pra.y*PN+S.pra.x;
 if(C.map[i]&&!C.agu[i]&&cuevaLibre(C,p.x,p.z,.45)&&!C.R.some(r=>r.m&&Math.abs(p.x-r.x)<(r.w/2+1)*CQ&&Math.abs(p.z-r.z)<(r.h/2+1)*CQ))return p;
 const t=C.props.filter(q=>q.k==='totem'&&q.vivo).sort((a,b)=>near(p,a)-near(p,b))[0];return t?{x:t.x,z:t.z+2.4,totem:t.room}:null}
// Los cofres abiertos hace mucho se llenan de nuevo, si no los tienes a la vista
function praCofres(S,C){for(const p of C.props)if(p.k==='cofre'&&p.used&&S.pra.r-(S.pra.u[p.id]||0)>=PREFILL&&near(C.h,p)>40){p.used=false;delete S.pra.u[p.id]}}
const praHash=(x,y,s=0)=>{const v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
const praCuenta=o=>Object.keys(o).length,praMeta=id=>ENCARGO[id].g,praHecho=(S,id)=>id==='cueva'?Math.min(1,S.cue||0):Math.min(praMeta(id),S.pra.n[id]||0);
const praPresa=S=>PRESA[(S.pra.n.cazas||0)%PRESA.length];
const praTexto=(S,id)=>id==='caza'?`Caza ${ENCARGO.caza.g} ${praPresa(S)[1]}`:ENCARGO[id].s;

// ---------- Mapa ----------
// Todo sale de la semilla, con su propio azar: no toca el del juego. PRAT guarda el último mundo hecho.
let PRAT=null;
function praMundo(seed){
 if(PRAT&&PRAT.s===seed)return PRAT;let z=seed>>>0;const M=Math;
 const al=()=>{z=z+0x6D2B79F5|0;let t=M.imul(z^z>>>15,1|z);t=t+M.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ent=(a,b)=>a+M.floor(al()*(b-a+1)),mez=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ent(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
 const T=new Uint8Array(PN*PN),B=new Uint8Array(PN*PN),libre=new Uint8Array(PN*PN),so=seed%977,h=(x,y,s)=>praHash(x+so,y-so*2,s),en=(x,y)=>x>=0&&y>=0&&x<PN&&y<PN,liq=k=>k===TE.agua||k===TE.lava;
 const ru=(x,y,s)=>{const a=M.floor(x),b=M.floor(y);let u=x-a,v=y-b;u*=u*(3-2*u);v*=v*(3-2*v);const p=h(a,b,s),q=h(a,b+1,s);return(p+(h(a+1,b,s)-p)*u)*(1-v)+(q+(h(a+1,b+1,s)-q)*u)*v};
 // el mismo ruido, con la grilla calculada de antemano
 const red=(e,s)=>{const w=M.ceil(PN/e)+2,G=new Float32Array(w*w);for(let y=0;y<w;y++)for(let x=0;x<w;x++)G[y*w+x]=h(x,y,s);return(x,y)=>{x/=e;y/=e;const a=x|0,b=y|0,i=b*w+a;let u=x-a,v=y-b;u*=u*(3-2*u);v*=v*(3-2*v);return(G[i]+(G[i+1]-G[i])*u)*(1-v)+(G[i+w]+(G[i+w+1]-G[i+w])*u)*v}},n1=red(13,1),n2=red(13,2),n3=red(11,3),n4=red(4.5,4),n9=red(5,9),pn=PN,pc=PC,agu=BIOMA.map(b=>b.agua),pasa=new Uint8Array(12);for(const k of PISA)pasa[k]=1;
 // Tres anillos de regiones alrededor de la pradera central y, en una esquina, la isla con su mar
 const REG=[{x:PC,y:PC,b:0,p:22}],a0=al()*6.28,IX=PC+(al()<.5?-1:1)*(PC-92),IY=PC+(al()<.5?-1:1)*(PC-92),ai=M.atan2(IY-PC,IX-PC),anillo=(l,a,paso,R,jr,ja)=>mez(l).forEach((b,i)=>{const q=a+i*paso+(al()-.5)*ja,d=R+(al()-.5)*jr;REG.push({x:PC+M.cos(q)*d,y:PC+M.sin(q)*d,b,p:0})});
 anillo([0,1,2,1,2],a0,1.2566,88,10,.35);anillo([3,3,4,4,6,6,1,2,0],a0+.5,.6981,166,16,.2);anillo([5,5,5,7,7,7,8,8,8,6,3,4],ai+.62,.4585,256,20,.12);
 const RIO=[[22,8],[125,40],[215,40]].map(([d,v])=>{const p=al()*6.28;return[M.cos(p),M.sin(p),d+al()*v,al()*6]}),rio=(dx,dy)=>{for(const[cr,sr,dr,f]of RIO){const w=dy*cr-dx*sr-dr;if(w>11.6||w<-11.6)continue;const u=dx*cr+dy*sr,q=w-7*M.sin(u/19+f)-3*M.sin(u/7);if(q<1.5&&q>-1.5)return true}return false};
 const isla=(x,y)=>M.sqrt((x-IX)*(x-IX)+(y-IY)*(y-IY)),sx=M.sign(IX-PC),sy=M.sign(IY-PC),nr=REG.length;
 for(let y=0;y<pn;y++)for(let x=0;x<pn;x++){const i=y*pn+x,X=x+(n1(x,y)-.5)*24,Y=y+(n2(x,y)-.5)*24;
  const di=isla(X,Y),n=n3(x,y)*.68+n4(x,y)*.32;if(di<PMAR||(x-IX)*sx>0&&(y-IY)*sy>0){B[i]=9;if(di>PISR||n>agu[9]&&di<PISR-14)T[i]=2;continue}
  let m=1e9,b=0;for(let k=0;k<nr;k++){const r=REG[k],ex=X-r.x,ey=Y-r.y;if(k&&(ex>m||ex<-m||ey>m||ey<-m))continue;const d=M.sqrt(ex*ex+ey*ey)-r.p;if(d<m){m=d;b=r.b}}B[i]=b;
  if((n>agu[b]||rio(x-pc,y-pc))&&(x-pc)*(x-pc)+(y-pc)*(y-pc)>225)T[i]=b===5?11:2}
 REG.push({x:IX,y:IY,b:9,p:0});
 // lugares: rectángulos que no se tocan
 // se guardan por cuadros de 26 baldosas para comparar solo con los vecinos
 const L=[],CU2=26,cz=v=>M.floor(v/CU2),cuad=new Map(),suma=r=>{r.i=L.length;L.push(r);const k=cz(r.y0)*99+cz(r.x0),l=cuad.get(k);l?l.push(r):cuad.set(k,[r]);return r};suma({...LUGAR[0],x0:PC-7,y0:PC-6,b:0});
 const cabe=(r,m)=>{if(!(r.x0>8+m&&r.y0>8+m&&r.x0+r.w<PN-8-m&&r.y0+r.h<PN-8-m))return false;const a=cz(r.x0),b=cz(r.y0);for(let y=b-1;y<b+2;y++)for(let x=a-1;x<a+2;x++)for(const o of cuad.get(y*99+x)||[])if(r.x0-m<o.x0+o.w+m&&o.x0-m<r.x0+r.w+m&&r.y0-m<o.y0+o.h+m&&o.y0-m<r.y0+r.h+m)return false;return true};
 const seco=r=>{let n=0;for(let y=-1;y<=r.h;y+=2)for(let x=-1;x<=r.w;x+=2)if(liq(T[pidx(r.x0+x,r.y0+y)]))n++;return n<3};
 // va probando y afloja: primero sin bioma exacto, después sin distancia
 const busca=(o,bs,r1,r2,cx=PC,cy=PC,sep=4)=>{for(let t=0;t<3000;t++){const a=al()*6.28,d=t<2600?r1+al()*(r2-r1):r1+al()*(r2-r1)*1.4,r={...o,x0:M.round(cx+M.cos(a)*d-o.w/2),y0:M.round(cy+M.sin(a)*d-o.h/2)};if(!cabe(r,t<2700?sep:3))continue;r.b=B[pidx(r.x0+(r.w>>1),r.y0+(r.h>>1))];if(t<(o.cap||o.sub?2900:2500)&&!bs.includes(r.b)||(r.b===9)!==bs.includes(9)||(t<2700||r.b===9)&&!seco(r)||M.hypot(r.x0-PC,r.y0-PC)<13)continue;return suma(r)}return null};
 for(const o of LUGAR.slice(1))o.b[0]===9?busca(o,o.b,18,PISR-12,IX,IY):busca(o,o.b,...o.r);
 const cre=BIOMA.map(()=>0);REG.slice(1).forEach(g=>busca({k:'refugio',id:g.b===9?'isla':undefined,n:`${['Refugio','Segundo refugio','Tercer refugio'][cre[g.b]++]||'Refugio lejano'} ${['de la Pradera','del Bosque','del Pantano','de la Nieve','del Desierto','del Volcán','de la Selva','de Cristal','Maldito','de las Gallinas'][g.b]}`,d:'Un fuego de viajeros. Descansa y sigue.',w:5,h:5,viaje:1},[g.b],0,g.b===9?16:26,g.x,g.y));
 const nom=BIOMA.map((b,i)=>[...mez(BIONOM[i][0].flatMap(x=>[...BIONOM[i][1],'del Norte','del Sur','del Este','del Oeste','de Arriba','de Abajo'].map(y=>x+' '+y))),...mez(b.l)]);let falla=0;
 const criaDeBioma=(Z,n)=>{const g=()=>{let v=al()*Z.m.reduce((a,x)=>a+x[1],0);for(const x of Z.m)if((v-=x[1])<=0)return x[0];return Z.m[0][0]},l=[];let big=0,t=0;while(l.length<n&&t++<99){const k=g();if(BICHO[k].big&&(n<4||big++))continue;l.push(k);if(BICHO[k].big)n=M.max(2,n-2)}return l};
 const TIERRA=[0,1,2,3,4,5,6,7,8],alAzar=(o,m)=>{for(let t=0;t<60;t++){const r={...o,x0:ent(10,PN-20),y0:ent(10,PN-20)};if(!cabe(r,m))continue;r.b=B[pidx(r.x0+(r.w>>1),r.y0+(r.h>>1))];if(r.b===9||!seco(r)||M.hypot(r.x0-PC,r.y0-PC)<13)continue;return suma(r)}return null};
 for(let ni=0;L.length<PLUGC&&falla<40;ni++){const w=ent(8,10),o={k:'pelea',n:'',w,h:ent(7,10)},r=ni<PISLA?busca(o,[9],0,PISR-10,IX,IY,2):ni<PISLA+16?busca(o,TIERRA,16,70,PC,PC,2):alAzar(o,2);if(!r){falla++;continue}
  const Z=BIOMA[r.b];
  r.n=nom[r.b].pop()||`${Z.n}: tierra sin nombre`;r.d=`Territorio salvaje.`;const cer=M.hypot(r.x0+r.w/2-PC,r.y0+r.h/2-PC)<38;r.m=criaDeBioma(Z,cer?3:ent(5,7));if(!cer&&al()<.35)r.w2=criaDeBioma(Z,ent(3,4));r.dur=cer?.8:.8+al()*.2}
 const ubica=r=>{r.cx=r.x0+(r.w>>1);r.cy=r.y0+(r.h>>1);r.px=r.cx;r.py=r.cy;if(r.cerco){r.lado=r.cx>PC?-1:1;r.gx=r.lado<0?r.x0-1:r.x0+r.w;r.px=r.gx+r.lado*2;r.py=r.cy}};L.forEach(ubica);
 // caminos: árbol mínimo entre todos los lugares, con curvas. Sobre agua o lava queda puente
 let enIsla=false;const pisa=(x,y,k)=>{if(x<5||y<5||x>PN-6||y>PN-6||(enIsla?isla(x,y)>PISR-6:isla(x,y)<PISR+16))return;const i=pidx(x,y),t=T[i];T[i]=liq(t)||t===TE.puente?TE.puente:k;libre[i]=1};
 const via=(a,b)=>{const dx=b.px-a.px,dy=b.py-a.py,l=M.hypot(dx,dy)||1,n=M.ceil(l*2.2),am=M.min(7,l*.16)*(al()<.5?-1:1),s=al()*99;for(let i=0;i<=n;i++){const t=i/n,o=M.sin(t*M.PI)*(am+(ru(t*l/9,s,6)-.5)*7*M.min(1,l/25)),x=M.floor(a.px+dx*t-dy/l*o),y=M.floor(a.py+dy*t+dx/l*o);pisa(x,y,TE.camino);pisa(x+1,y,TE.camino);pisa(x,y+1,TE.camino);pisa(x+1,y+1,TE.camino)}};
 // la isla tiene sus propios caminos: nada la une a tierra firme. Entre dos lugares se evita cruzar su mar
 const lejIsla=(a,b)=>{const dx=b.px-a.px,dy=b.py-a.py,t=M.max(0,M.min(1,((IX-a.px)*dx+(IY-a.py)*dy)/(dx*dx+dy*dy||1)));return isla(a.px+dx*t,a.py+dy*t)};
 for(const l of[L.filter(r=>r.b!==9),L.filter(r=>r.b===9)]){enIsla=l[0].b===9;const n=l.length,dis=(a,b)=>{const d=M.hypot(a.px-b.px,a.py-b.py);return!enIsla&&d>20&&lejIsla(a,b)<PISR+26?d+1e4:d},de=new Uint8Array(n),mj=l.map(r=>dis(l[0],r)),mk=new Int32Array(n);de[0]=1;for(let c=1;c<n;c++){let k=-1;for(let i=0;i<n;i++)if(!de[i]&&(k<0||mj[i]<mj[k]))k=i;de[k]=1;via(l[mk[k]],l[k]);for(let i=0;i<n;i++)if(!de[i]){const e=M.abs(l[i].px-l[k].px);if(e<mj[i]){const d=dis(l[k],l[i]);if(d<mj[i]){mj[i]=d;mk[i]=k}}}}}
 // cada lugar despeja su terreno; los que tienen cerco dejan una vuelta libre alrededor
 const limpia=(x,y)=>{const i=pidx(x,y);if(liq(T[i])||T[i]===TE.puente)T[i]=TE.arena;libre[i]=1};
 for(const r of L){const m=r.cerco?3:r.k==='boca'?3:1;for(let y=-m;y<r.h+m;y++)for(let x=-m;x<r.w+m;x++)limpia(r.x0+x,r.y0+y);
  if(r.id==='huerta')for(let y=1;y<r.h-1;y++)for(let x=1;x<r.w-1;x++)T[pidx(r.x0+x,r.y0+y)]=TE.huerta;
  if(r.k==='pelea'&&r.id!=='huerta')for(let j=ent(2,4);j--;){const x=ent(0,r.w-1),y=ent(0,r.h-1);if(M.abs(x-(r.w>>1))>1&&M.abs(y-(r.h>>1))>1)T[pidx(r.x0+x,r.y0+y)]=r.id==='ruinas'||al()<(r.b>5?.6:.25)?TE.ruina:al()<.5?TE.roca:TE.arbol}
  if(r.id==='ruinas')for(const[x,y]of[[1,1],[r.w-2,1],[1,r.h-2],[r.w-2,r.h-2],[r.w-1,3]])T[pidx(r.x0+x,r.y0+y)]=TE.ruina;
  if(r.cerco){for(let y=-1;y<=r.h;y++)for(let x=-1;x<=r.w;x++)if(x<0||y<0||x===r.w||y===r.h)T[pidx(r.x0+x,r.y0+y)]=TE.roca;for(const y of[r.cy-1,r.cy])T[pidx(r.gx,y)]=TE.camino}
  if(r.id==='patio')for(const[x,y]of PATIOC)T[pidx(r.cx+x,r.cy+y)]=TE.ruina;
  if(r.k==='boca')for(let y=-2;y<0;y++)for(let x=-2;x<r.w+2;x++)T[pidx(r.x0+x,r.y0+y)]=TE.roca}
 for(const[x,y]of CHOZA)for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])T[pidx(x+a,y+b)]=TE.choza;
 // orillas, vegetación y borde del mundo
 for(let y=0;y<pn;y++)for(let x=0;x<pn;x++){const i=y*pn+x;if(x>3&&y>3&&x<pn-4&&y<pn-4&&T[i])continue;const b=M.min(x,y,pn-1-x,pn-1-y),O=BIOMA[B[i]];if(b<4){if(!liq(T[i]))T[i]=h(x,y,7)<.7&&B[i]!==4?TE.arbol:TE.roca;continue}
  if(T[i]!==TE.pasto)continue;if((B[i]<4||B[i]===6||B[i]===9)&&(liq(T[i+1])||liq(T[i-1])||liq(T[i+PN])||liq(T[i-PN]))&&h(x,y,8)<.75){T[i]=TE.arena;continue}
  if(libre[i])continue;const g=.35+1.5*n9(x,y),v=h(x,y,10);if(v<O.arb*g)T[i]=TE.arbol;else if(v>1-O.roc*g)T[i]=TE.roca;else if(O.rui&&v>.5&&v<.5+O.rui){T[i]=TE.ruina;if(B[i]===9&&T[i+1]===TE.pasto&&!libre[i+1]&&x<pn-6)T[i+1]=TE.ruina}}
 // lo que quedó aislado se rellena; "abre" es lo que se alcanza con las puertas cerradas
 const pi0=id=>{const r=L.find(r=>r.id===id);return pidx(r.cx,r.cy)},llena=cor=>{const D=new Uint8Array(PN*PN),q=[pidx(PC,PC),pi0('isla')];D[q[0]]=D[q[1]]=1;while(q.length){const c=q.pop();for(let k=0;k<4;k++){const n=c+(k<1?1:k<2?-1:k<3?pn:-pn);if(!D[n]&&pasa[T[n]]&&!cor.has(n)){D[n]=1;q.push(n)}}}return D};
 const pu=r=>[[r.gx,r.cy-1],[r.gx,r.cy]],D=llena(new Set());for(let i=0;i<pn*pn;i++)if(!D[i]&&pasa[T[i]])T[i]=B[i]===4||B[i]===5||B[i]>6?TE.roca:TE.arbol;
 const abre=llena(new Set(L.filter(r=>r.cerco).flatMap(r=>pu(r).map(c=>pidx(...c))))),uso=new Set();
 const hueco=(cx,cy,r1,r2)=>{for(let t=0;t<400;t++){const a=al()*6.28,d=r1+al()*(r2-r1+t/40),x=M.round(cx+M.cos(a)*d),y=M.round(cy+M.sin(a)*d);if(!en(x,y)||uso.has(pidx(x,y)))continue;let ok=1;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)if(!abre[pidx(x+p,y+q)])ok=0;if(ok&&T[pidx(x,y)]!==TE.puente){for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)uso.add(pidx(x+p,y+q));return[x,y]}}return null};
 // manadas sueltas entre los lugares: no despejan terreno ni tienen camino
 for(let t=0,n=0;t<22000&&n<PSUEL;t++){const w=ent(5,6),r={k:'pelea',suelto:1,w,h:w,x0:ent(10,PN-17),y0:ent(10,PN-17)},d=M.hypot(r.x0-PC,r.y0-PC);if(d<22||!cabe(r,1)||B[pidx(r.x0+(w>>1),r.y0+(w>>1))]===9&&isla(r.x0+(w>>1),r.y0+(w>>1))>PISR)continue;let ok=0;for(let y=0;y<w;y++)for(let x=0;x<w;x++)ok+=abre[pidx(r.x0+x,r.y0+y)];if(ok<w*w*.75||!abre[pidx(r.x0+(w>>1),r.y0+(w>>1))])continue;
  r.b=B[pidx(r.x0+(w>>1),r.y0+(w>>1))];r.n='Manada suelta';r.d='';r.m=criaDeBioma(BIOMA[r.b],d<34?2:ent(3,4));r.dur=.75;suma(r);ubica(r);n++}
 praNiveles(L);
 // cosas: lo que no encuentra lugar cae cerca de la aldea
 const O=[],pone=(k,c,o={})=>{O.push({k,c:c||hueco(PC,PC,12,40)||[PC,PC+4],...o})},id=n=>L.find(r=>r.id===n),lej=mez(L.filter(r=>r.k==='pelea'&&!r.suelto||r.k==='refugio').filter(r=>r.b!==9&&M.hypot(r.cx-PC,r.cy-PC)<170));
 PIEDRA.forEach((n,i)=>{const r=id(n);pone('piedra',hueco(r.cx,r.cy,1,3),{id:i,room:r.i})});pone('olla',hueco(id('ruinas').cx,id('ruinas').cy,1,4),{room:id('ruinas').i});pone('cachorro',hueco(id('bosque').cx,id('bosque').cy,2,4),{room:id('bosque').i});
 {const r=id('boca');pone('ramona',[r.x0+5,r.y0+3])}
 for(const r of L){if(r.k==='refugio'||r.k==='aldea'||r.k==='boca'){const c=r.k==='aldea'?[PC+2,PC-3]:r.k==='boca'?[r.x0+1,r.y0+2]:[r.cx,r.cy-1];pone('totem',c,{room:r.i});if(r.k==='refugio'){pone('fogata',[r.cx,r.cy+1]);uso.add(pidx(r.cx,r.cy))}}}
 let nc=1;pone('cofre',[id('secreto').cx,id('secreto').cy],{id:0,rare:true,r:.6});for(const r of L)if(r.k==='pelea'&&!r.id&&!r.suelto&&al()<.4&&nc<PCOF)pone('cofre',hueco(r.cx,r.cy,2,4),{id:nc++,r:.6,rare:r.b>2&&al()<.3});
 for(let i=0;i<FIGURA;i++){const r=lej[i%lej.length];pone('figura',hueco(r.cx,r.cy,6,10),{id:i})}
 for(const r of L)if(r.k==='pelea'&&!r.suelto||r.k==='aldea')for(let j=ent(1,4)+(r.k==='aldea'?1:0);j--;){const c=hueco(r.cx,r.cy,3,5);if(c)pone('vasija',c,{r:.4,v:ent(0,2),t:fisTipo(ent(0,2))})}
 for(let i=0;i<460;i++){const c=i<30?hueco(PC,PC,14,60):hueco(ent(12,PN-13),ent(12,PN-13),0,3);if(c&&[0,1,2,6,9].includes(B[pidx(...c)]))pone('baya',c)}
 return PRAT={s:seed,T,B,L,O,REG,A:aguaHace(PN,i=>liq(T[i]),i=>T[i]===TE.lava)}}
// "al norte", "al sureste"... visto desde la aldea
const praRumbo=r=>['al este','al sureste','al sur','al suroeste','al oeste','al noroeste','al norte','al noreste'][(Math.round(Math.atan2(r.cy-PC,r.cx-PC)/(Math.PI/4))+8)%8];
const praDi=t=>t.replace(/\{(\w+)\}/g,(_,k)=>PRAT?praRumbo(PRAT.L.find(r=>r.id===k)):'lejos');

function praPuebla(S,C,r){const g=[C.ref,C.f];r.pob=true;r.done=!r.m;r.live=false;r.wave=r.w2?[...r.w2]:null;if(!r.m)return;r.niv=praNivel(S,r);C.ref=r.ref=cuevaRef(S,r.niv);C.f=r.niv;r.m.forEach(k=>{const p=BICHO[k].big?[r.x,r.z]:cuevaLugar(C,r);const m=cuevaMon(C,k,...p,r.i);m.max=m.hp=Math.round(m.hp*r.dur);m.atk*=r.dur});criaSortea(C,C.mon.filter(m=>m.room===r.i),r.id?r.sub||r.k==='jefe'?0:.12:r.suelto?.05:.16+.05*S.his.d);[C.ref,C.f]=g}
// Nivel fijo de cada lugar: el mismo para cualquier jugador
const praNivel=(S,r)=>r.lo;
// Reparte los niveles de cada región entre sus lugares, del más cercano a la aldea al más lejano. Los subjefes van al final de su región
function praNiveles(L){BIOMA.forEach((b,i)=>{const l=L.filter(r=>r.b===i&&!r.lo).map(r=>({r,d:Math.hypot(r.cx-PC,r.cy-PC)})).sort((a,b)=>a.d-b.d||a.r.i-b.r.i);l.forEach(({r},j)=>r.lo=r.sub?b.max-2:Math.round(b.min+(b.max-b.min)*(l.length>1?j/(l.length-1):0)))})}
// Nivel de la zona donde está alguien: el del lugar más cercano
const praZona=(C,h)=>{let n=1,m=1e9;for(const r of C.R){const d=(r.x-h.x)**2+(r.z-h.z)**2;if(d<m){m=d;n=r.lo}}return n};
// Solo existen los monstruos de los lugares cercanos. También descubre la niebla del mapa
function praCerca(S,C){for(const r of C.R){const d=jugDist(C,r);if(!r.pob&&d<46)praPuebla(S,C,r);else if(r.pob&&r.m&&!r.live&&d>66){C.mon=C.mon.filter(m=>m.room!==r.i);if(!r.done)r.pob=false}}
 jugCada(C,j=>praMira(praDueno(S,C,j),C),true)}
// La partida de cada jugador. La del 0 es la del mundo
const praDueno=(S,C,j)=>j?C.J[j].dueno:S;
// Lo que ve cada uno: el nivel de su pelea, el mapa que destapa (solo el del anfitrión, que es el del mundo) y las puertas cerradas
function praMira(S,C){const h=C.h;let viva=null;for(const r of C.R)if(r.live&&(!viva||!jugVarios(C)||near(h,r)<near(h,viva)))viva=r;if(viva&&jugVarios(C)&&near(h,viva)>60)viva=null;
 const a=Math.floor(h.x/CQ/PZ),b=Math.floor(h.z/CQ/PZ),N=PN/PZ,k=b*N+a;if(h.zk!==k){h.zk=k;h.zn=praZona(C,h)}C.f=viva?viva.niv:h.zn;if(viva)C.ref=viva.ref;if(!C.ja&&C.zv!==k){C.zv=k;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)if(Math.abs(x)+Math.abs(y)<4&&a+x>=0&&b+y>=0&&a+x<N&&b+y<N)S.pra.v[(b+y)*N+a+x]=1}
 for(const d of C.doors)if(d.cap&&d.shut&&near(h,d)<3.4&&!(d.msg>C.t)){d.msg=C.t+6;emit(C,'cerrojo',{i:d.cap})}
 for(const d of C.doors)if(d.k==='sello'&&d.shut&&near(h,d)<3.4&&!(d.msg>C.t)){d.msg=C.t+6;emit(C,'sellado',{n:praCuenta(S.pra.t)})}}
// Sin donde, sigue en el lugar guardado (o en la aldea si el mundo es nuevo); 'aldea', en la aldea; 'cueva', junto a la boca; 'boveda' o 'templo', junto a la puerta de esa mazmorra
function praderaNueva(S,donde){
 const fij=donde&&TEMA.find(t=>t.lug===donde);if(fij)donde='cueva';if(!S.pra.s)praRenueva(S);const W=praMundo(S.pra.s),C=cuevaBase(S,S.lvl,1);Object.assign(C,{campo:true,n:PN,terr:W.T,bio:W.B,mundo:W,map:W.T.map(k=>PISA.includes(k)?1:0),agu:W.A,dia:.12,cerca:null,marca:{},tm:0});
 for(const L of W.L)C.R.push({...L,d:0,lo:hisLv(S,L.lo),txt:L.d,nb:[],tx:L.cx,ty:L.cy,seen:!!S.pra.m[L.i],x:(L.x0+L.w/2)*CQ,z:(L.y0+L.h/2)*CQ,done:!L.m,live:false,pob:false});
 const lug=k=>C.R.find(r=>r.id===k),puerta=(k,r,shut)=>C.doors.push({k,room:-1,cells:[pidx(r.gx,r.cy-1),pidx(r.gx,r.cy)],hor:true,shut,hp:3,x:(r.gx+.5)*CQ,z:r.cy*CQ});
 puerta('sello',lug('cementerio'),praCuenta(S.pra.t)<3);puerta('rajada',lug('secreto'),!S.pra.u[0]);for(const r of C.R)if(r.cap){puerta('guarida',r,!hisAbierta(S,r.cap));C.doors[C.doors.length-1].cap=r.cap}
 const P=(k,p,o={})=>{const q={k,x:(p[0]+.5)*CQ,z:(p[1]+.5)*CQ,r:.5,room:-1,...o};C.props.push(q);return q},boca=(fij&&W.L.find(r=>r.id===fij.lug))||lug('boca');
 for(const{k,c,...o}of W.O){if(k==='cofre'){if(S.pra.r-S.pra.u[o.id]>=PREFILL)delete S.pra.u[o.id];P(k,c,{...o,used:!!S.pra.u[o.id]})}else if(k==='figura'){if(!S.pra.f[o.id])P(k,c,o)}else if(k==='baya')P(k,c,{hay:true});
  else if(k==='piedra')P(k,c,{...o,on:!!S.pra.t[o.id],act:'Despertar la piedra'});else if(k==='olla'){if(!S.pra.n.olla)P(k,c,{...o,act:'Recoger la olla'})}else if(k==='cachorro'){if(!S.pra.n.cachorro)P(k,c,{...o,act:'Llamar a Tita'})}
  else if(k==='totem')P(k,c,{...o,act:'Viajar',vivo:!!S.pra.w[o.room]});else if(k==='ramona')P('gente',c,{id:'ramona',act:'Hablar'});else P(k,c,o)}
 for(const id in GENTE)if(!GENTE[id].boca)P('gente',[GENTE[id].x,GENTE[id].y],{id,act:'Hablar'});
 // un herrero en cada refugio, en el primer lugar libre junto al fuego
 for(const r of C.R)if(r.k==='refugio'){const c=[[2,0],[-2,0],[2,1],[-2,1],[1,2],[-1,2],[2,-1],[-2,-1]].map(([a,b])=>[r.cx+a,r.cy+b]).find(c=>{const q={x:(c[0]+.5)*CQ,z:(c[1]+.5)*CQ};return cuevaLibre(C,q.x,q.z,.5)&&!C.props.some(p=>near(p,q)<2)});if(c)P('gente',c,{id:'herrero',room:r.i,act:'Hablar'})}
 P('fogata',[PC,PC+1]);P('boca',[boca.x0+3,boca.y0],{act:'Entrar a la cueva',r:1.4});for(const t of TEMA)if(t.lug){const b=lug(t.lug);P('boca',[b.x0+3,b.y0],{act:t.act,r:1.4,bov:t.id})}C.fuegos=C.props.filter(p=>p.k==='fogata');
 const at=donde==='cueva'?[boca.x0+3.5,boca.y0+3]:[PC,PC+3];C.h.x=at[0]*CQ;C.h.z=at[1]*CQ;C.h.dir=donde==='cueva'?0:Math.PI;if(C.h.pet){C.h.pet.x=C.h.x-1.2;C.h.pet.z=C.h.z}C.room=donde==='cueva'?boca.i:0;if(S.pra.x)C.dia=S.pra.d/1000;const v=!donde&&S.pra.x?praVuelta(S,C):null;if(v){C.h.x=v.x;C.h.z=v.z;C.h.dir=0;C.sigue=true;if(v.totem!==undefined)C.room=v.totem;if(C.h.pet){C.h.pet.x=v.x-1.2;C.h.pet.z=v.z}}C.h.caldo=C.caldos=S.pra.q.olla===2?3:2;
 cristalCampo(C);praCerca(S,C);C.ev=[];praMarcas(S,C);return C}

// ---------- Encargos ----------
// Lugares que piden los encargos en curso; los cumplidos señalan a quien paga
const praMetas=(S,C)=>{const o=new Set();for(const k of praLista(S)){const e=ENCARGO[k];if(praHecho(S,k)>=e.g){o.add(C.props.find(p=>p.k==='gente'&&p.id===e.de));continue}(e.en||[]).forEach(id=>{const i=PIEDRA.indexOf(id);if(k==='piedras'&&(i>=0?S.pra.t[i]:praCuenta(S.pra.t)<3))return;o.add(C.R.find(r=>r.id===id))})}if(hisAbierta(S,0)&&S.his.k+S.his.d>0&&S.his.k<JEFN)o.add(C.R.find(r=>r.id===JEFES[S.his.k].l));return o};
const praLista=S=>Object.keys(ENCARGO).filter(k=>S.pra.q[k]===1);
function praDe(S,quien){for(const k in ENCARGO){const e=ENCARGO[k];if(e.de!==quien||S.pra.q[k]===2||e.req&&S.pra.q[e.req]!==2)continue;return[k,!S.pra.q[k]?'nuevo':praHecho(S,k)>=e.g?'listo':'sigue']}return null}
const praMarcas=(S,C)=>{for(const id in GENTE){const q=praDe(S,id);C.marca[id]=q?q[1]:id==='alma'&&alasListas(S).length?'listo':null}};
function praAcepta(S,C,k){const e=ENCARGO[k],q=praDe(S,e.de);if(!q||q[0]!==k||q[1]!=='nuevo')return false;S.pra.q[k]=1;praMarcas(S,C);return true}
function praEntrega(S,C,k){const e=ENCARGO[k],q=praDe(S,e.de);if(!q||q[0]!==k||q[1]!=='listo')return null;const o={gold:coins(S,winGold(S.lvl)*e.p.o*goldM(S)),bones:e.p.bones||0,eggs:e.p.eggs||0,item:null,txt:''},x=gainXp(S,winXp(S.lvl)*e.p.x);o.xp=x.n;o.ups=x.ups;S.bones+=o.bones;S.eggs+=o.eggs;track(S,'coin',o.gold);
 if(e.p.item){o.item=botin(C,e.p.item);o.txt=give(S,o.item)}
 if(e.rep){S.pra.n.cazas=(S.pra.n.cazas||0)+1;delete S.pra.q[k];delete S.pra.n[k]}else S.pra.q[k]=2;if(k==='olla'){C.caldos=3;C.h.caldo=3}praMarcas(S,C);return o}
function praSuma(S,C,k,n=1){const e=ENCARGO[k],a=S.pra.n[k]||0;if(a>=e.g)return;S.pra.n[k]=a+n;emit(C,'encargo',{k,n:a+n,g:e.g,id:k});praMarcas(S,C)}
// Usa lo que está cerca. Devuelve {habla:id}, {cueva:true}, {boveda: tema} o null.
function praderaUsa(S,C){const p=C.cerca;if(!p||C.over)return null;
 if(p.k==='gente')return{habla:p.id};if(p.k==='boca')return p.bov?{boveda:p.bov}:{cueva:true};if(p.k==='totem')return{viaje:true};
 const r=C.R[p.room];if(r&&!r.done){emit(C,'ocupado',{n:r.n});cuevaDespierta(C,r);return null}
 if(p.k==='piedra'&&!p.on){p.on=true;S.pra.t[p.id]=1;const n=praCuenta(S.pra.t);emit(C,'piedra',{x:p.x,z:p.z,n});if(n>=3){C.doors.find(d=>d.k==='sello').shut=false;emit(C,'sello')}}
 if(p.k==='olla'||p.k==='cachorro'){p.rota=true;emit(C,p.k,{x:p.x,z:p.z});praSuma(S,C,p.k)}return null}

// ---------- Paso ----------
const praLejos=(C,r)=>jugDist(C,r);
function praCalma(C,r){r.live=false;for(const m of C.mon)if(m.room===r.i&&m.hp>0){m.st='vuelve';m.t=12;m.y=0;m.up=false;m.odio=null}cuevaLimpia(C,r.i);emit(C,'calma',{room:r.i,jefe:r.k==='jefe'})}
function praderaPaso(S,C,I,dt){
 if(C.over)return;const n=C.ev.length;praCerca(S,C);cuevaPaso(C,I,dt);jugCada(C,j=>selvaAgua(praDueno(S,C,j),C,dt));C.dia=(C.dia+dt/480)%1;S.pra.r+=dt;if((C.tm+=dt)>5){C.tm=0;praCofres(S,C)}
 for(const e of C.ev.slice(n)){
  // encargos, botín del lugar e historia son de cada uno que cobra
  if(e.t==='muere')for(const w of e.cob||[e.j||0])jugCon(C,w,()=>{const H=S;{const S=praDueno(H,C,w);for(const k of praLista(S)){const q=ENCARGO[k],l=k==='caza'?[praPresa(S)[0]]:q.kill;if(l&&l.includes(e.k))praSuma(S,C,k)}
   if((BICHO[e.k].big||e.eli)&&!BICHO[e.k].boss&&(BICHO[e.k].sub||e.eli||rnd()<.45))cuevaDrop(C,e.x,e.z,'objeto',botin(C,Math.max(BICHO[e.k].sub?2:1,Math.min(3,rollRar(.08+C.luck)))));
   const j=hisJefe(e.k);if(j>=0)hisVence(S,C,j,e.x,e.z);if(j===0){S.pra.n.mamut=(S.pra.n.mamut||0)+1;praSuma(S,C,'piedras')}}});
  if(e.t==='sala')S.pra.m[e.room]=1;
  if(e.t==='cofre'&&e.id!==undefined){S.pra.u[e.id]=Math.floor(S.pra.r)+1;S.pra.n.cofres=(S.pra.n.cofres||0)+1}
  if(e.t==='limpia'){const r=C.R[e.room];r.tz=C.t;const so=SUELTA(r.niv||r.lo||1,r.suelto);if(r.suelto&&!so)continue;for(const w of jugCobran(C,r))jugCon(C,w,()=>{const h=C.h;for(let i=r.suelto?5:0;i<5;i++)cuevaDrop(C,h.x,h.z-1,'moneda',winGold(C.f)*.08);if(rnd()<so)cuevaDrop(C,h.x,h.z-1,'objeto',botin(C,Math.min(3,rollRar(.04+C.luck))))})}}
 if(C.over)return;
 const casa=C.R[0],enCasa=h=>h.x>casa.x0*CQ&&h.x<(casa.x0+casa.w)*CQ&&h.z>casa.y0*CQ&&h.z<(casa.y0+casa.h)*CQ,ahi=jugLista(C).map(j=>C.J[j].h);
 for(const r of C.R){if(r.live&&ahi.every(h=>enCasa(h)||near(h,r)>Math.max(r.w,r.h)+13))praCalma(C,r);
  else if(r.done&&r.tz&&C.t-r.tz>240&&praLejos(C,r)>34&&r.k==='pelea'){r.tz=0;r.done=r.pob=false}}
 C.pelea=C.R.some(r=>r.live);jugCada(C,j=>praAhi(S,C,dt,praDueno(S,C,j)))}
// Lo que cada uno tiene a mano: fuegos, cosas para usar, tótems, figuras y bayas. S es la partida del mundo; D, la del jugador
function praAhi(S,C,dt,D){const h=C.h;
 // el fuego de la aldea y el de los refugios cura y llena las calabazas
 if(!C.pelea){if(C.fuegos.some(f=>near(h,f)<4.5)){if(h.hp<h.max)h.hp=Math.min(h.max,h.hp+h.max*.16*dt);if(h.caldo<C.caldos){h.caldo=C.caldos;emit(C,'caldo')}}}
 C.cerca=null;let bd=2.3;for(const p of C.props){if(p.rota||Math.abs(p.x-h.x)>6||Math.abs(p.z-h.z)>6)continue;const d=near(h,p)-(p.k==='boca'?2:0);
  if(p.act&&!p.on&&d<bd){bd=d;C.cerca=p}
  if(p.k==='totem'&&!p.vivo&&d<5&&!C.pelea){p.vivo=true;S.pra.w[p.room]=1;emit(C,'totem',{x:p.x,z:p.z,n:C.R[p.room].n})}
  if(p.k==='figura'&&d<1.1){p.rota=true;S.pra.f[p.id]=1;const n=praCuenta(S.pra.f),o={x:p.x,z:p.z,n,g:coins(D,winGold(C.f)*2)};if(n===4){D.bones+=2;o.p='2 huesos de jefe'}if(n===8){D.eggs++;o.p='1 huevo'}if(n===12){D.bones+=5;o.p='5 huesos de jefe';cuevaDrop(C,p.x,p.z,'objeto',botin(C,3))}emit(C,'figura',o)}
  if(p.k==='baya'){if(!p.hay&&C.t>p.vuelve)p.hay=true;if(p.hay&&d<1.3&&h.hp<h.max*.95){p.hay=false;p.vuelve=C.t+75;cuevaCura(C,h.max*.18);emit(C,'baya',{x:p.x,z:p.z})}}}}
// Pasa el morral a la partida. En el mundo abierto no se pierde nada al caer.
function praderaCobra(S,C){const L=C.loot;if(!L.gold&&!L.xp&&!L.items.length&&!L.joyas&&!L.guard.some(n=>n))return null;S.joyas=safe(S.joyas+L.joyas);guardCobra(S,L.guard);const o={gold:coins(S,L.gold*goldM(S)),items:[],sold:0},x=gainXp(S,L.xp);o.xp=x.n;o.ups=x.ups;guarda(S,L.items,o);C.loot=lootNuevo();if(o.gold)track(S,'coin',o.gold);noteLeg(S);return o}
function praderaRevive(S,C){C.over=null;C.R.forEach(r=>{if(r.live)praCalma(C,r)});let n;jugCada(C,j=>{const q=praLevanta(C);if(!j)n=q},true);return n}
// El activo despierta entero en el tótem encendido más cercano. Devuelve dónde
function praLevanta(C){const h=C.h,p=C.props.filter(p=>p.k==='totem'&&p.vivo).sort((a,b)=>near(h,a)-near(h,b))[0];Object.assign(h,{x:p.x,z:p.z+2.4,hp:h.max,sh:0,st:'libre',t:0,inv:2,vx:0,vz:0,air:h.airM,caldo:C.caldos,saved:false,chain:0,dir:0});if(h.pet){h.pet.x=h.x-1;h.pet.z=h.z}C.room=p.room;return C.R[p.room].n}
// Viaje rápido a un tótem despierto
function praderaViaja(S,C,i){const h=C.h,p=C.props.find(p=>p.k==='totem'&&p.room===i);if(!p||!S.pra.w[i]||C.pelea||C.over||h.st!=='libre')return false;Object.assign(h,{x:p.x,z:p.z+2.4,vx:0,vz:0,dir:0});if(h.pet){h.pet.x=h.x-1;h.pet.z=h.z}for(const s of C.siervos){s.x=h.x;s.z=h.z}if(!jugVarios(C))C.shots=[];C.mios=[];C.areas=[];C.room=i;return true}
// Vuelve a calcular al luchador (nivel o equipo nuevos) sin perder la posición ni la proporción de vida
function praderaHeroe(S,C){const h=C.h,q=h.hp/h.max,f=hero(S);h.f=f;h.max=f.max;h.hp=Math.max(1,Math.round(f.max*q));for(const k in h.cd)if(!f.eq.includes(k))delete h.cd[k];C.rehace=true}
