'use strict';
// Clases del mundo abierto: hechizos, pasivas, armas, conjuntos y alas. Sin DOM. La simulación (cueva.js) llama a clase*.
// per: segundos por golpe; alc: alcance del golpe; lejos: pelea a distancia. hp y atk multiplican los de un luchador común.
const CLASE={
 guerrero:{n:'Guerrero',rol:'Aguanta y pega fuerte de cerca',d:'Mucha vida, armadura pesada y golpes que tumban. Se mete en el medio y sale caminando.',hp:1.25,atk:1.3,per:.5,alc:3.2,c:'#b5313c',st:{str:8,agi:4,vit:8,spd:4}},
 mago:{n:'Maga',rol:'Magia de área a distancia',d:'Fuego, hielo y rayo desde lejos. Poca vida, pero nada llega a tocarla si sabes moverte.',hp:1.08,atk:1.1,per:.46,alc:10,lejos:1,c:'#3a3fa8',st:{str:8,agi:5,vit:5,spd:6}},
 arquero:{n:'Arquero',rol:'Tiros rápidos y trampas',d:'Dispara sin parar, se escapa de un salto y deja trampas en el camino. Lo acompaña un halcón.',hp:1.16,atk:1.34,per:.4,alc:11.5,lejos:1,c:'#3f7a45',st:{str:7,agi:7,vit:5,spd:5}},
 nigromante:{n:'Nigromante',rol:'Levanta muertos y roba vida',d:'Sus esqueletos pelean por él. Pudre, drena y hace estallar lo que ya cayó.',hp:1.12,atk:.94,per:.54,alc:3.4,c:'#4a3f6b',st:{str:7,agi:4,vit:7,spd:6}},
 asesina:{n:'Asesina',rol:'Rápida, letal por la espalda',d:'Desaparece, aparece atrás y remata. Pega más fuerte por la espalda.',hp:1.36,atk:1.11,per:.28,alc:2.8,c:'#d13a5c',st:{str:7,agi:8,vit:5,spd:4}}};
const HNIV=[1,2,4,7,11,16],HMAX=5,PAMAX=5; // nivel en que se aprende cada hechizo
// v(rango) declara los números; de ahí leen la simulación y el texto.
const X100=x=>Math.round(x*100)+'%';
const HECH={
 torbellino:{cl:'guerrero',n:'Torbellino',cd:7,v:r=>({m:.55+.08*r,r:3,dur:1.6}),d:v=>`Giras y golpeas a todos alrededor: ${X100(v.m)} de daño 6 veces. Puedes moverte.`},
 carga:{cl:'guerrero',n:'Carga',cd:6,v:r=>({m:1.3+.2*r,stun:.6+.08*r}),d:v=>`Embistes en línea: ${X100(v.m)} de daño y ${X100(v.stun)} de aturdir.`},
 grito:{cl:'guerrero',n:'Grito de guerra',cd:14,v:r=>({buff:.2+.05*r,sh:.1+.03*r,dur:7}),d:v=>`Durante ${v.dur} segundos pegas ${X100(v.buff)} más, y ganas un escudo de ${X100(v.sh)} de tu vida.`},
 salto:{cl:'guerrero',n:'Salto demoledor',cd:9,v:r=>({m:1.7+.25*r,r:3,stun:.7}),d:v=>`Saltas y caes sobre ellos: ${X100(v.m)} de daño en área y aturde.`},
 muro:{cl:'guerrero',n:'Muro de hierro',cd:14,v:r=>({red:.45+.05*r,dur:4,esp:.6+.15*r}),d:v=>`Durante ${v.dur} segundos recibes ${X100(v.red)} menos y devuelves ${X100(v.esp)} de tu ataque.`},
 terremoto:{cl:'guerrero',n:'Terremoto',cd:13,v:r=>({m:1.1+.18*r,n:5}),d:v=>`La tierra se abre delante de ti: ${v.n} grietas de ${X100(v.m)} que dejan lentos a los que tocan.`},
 bola:{cl:'mago',n:'Bola de fuego',cd:4,v:r=>({m:1.4+.22*r,r:2.4,burn:.4+.08*r}),d:v=>`Explota en área: ${X100(v.m)} de daño y quema.`},
 nova:{cl:'mago',n:'Nova de hielo',cd:8,v:r=>({m:.9+.15*r,r:4,stun:.35+.07*r}),d:v=>`Hielo a tu alrededor: ${X100(v.m)}, los deja lentos y puede congelarlos.`},
 parpadeo:{cl:'mago',n:'Parpadeo',cd:6,v:r=>({m:.7+.15*r,r:2.4,dist:6}),d:v=>`Apareces ${v.dist} metros más allá. Donde estabas explota: ${X100(v.m)}.`},
 cadena:{cl:'mago',n:'Rayo en cadena',cd:7,v:r=>({m:.95+.15*r,n:3+r}),d:v=>`Un rayo salta entre ${v.n} enemigos: ${X100(v.m)} a cada uno.`},
 ventisca:{cl:'mago',n:'Ventisca',cd:13,v:r=>({m:.3+.05*r,r:3.4,dur:6}),d:v=>`Tormenta de hielo de ${v.dur} segundos: ${X100(v.m)} cada medio segundo. Deja lentos.`},
 meteoro:{cl:'mago',n:'Meteoro',cd:16,v:r=>({m:3+.5*r,r:3.8,burn:.8}),d:v=>`Cae tras un segundo: ${X100(v.m)} de daño enorme y todo queda ardiendo.`},
 abanico:{cl:'arquero',n:'Abanico de flechas',cd:5,v:r=>({m:.6+.09*r,n:5+(r>3?2:0)}),d:v=>`${v.n} flechas a la vez, ${X100(v.m)} cada una.`},
 atras:{cl:'arquero',n:'Salto atrás',cd:6,v:r=>({m:.7+.12*r}),d:v=>`Te alejas de un salto y sueltas 3 flechas de ${X100(v.m)}. Nada te toca en el aire.`},
 trampa:{cl:'arquero',n:'Trampa dentada',cd:7,v:r=>({m:1.5+.25*r,r:2.2,stun:1}),d:v=>`Se cierra cuando la pisan: ${X100(v.m)} y aturde. Hasta 3 puestas.`},
 perforante:{cl:'arquero',n:'Tiro perforante',cd:8,v:r=>({m:2+.35*r}),d:v=>`Una flecha que atraviesa a todos: ${X100(v.m)}.`},
 lluvia:{cl:'arquero',n:'Lluvia de flechas',cd:12,v:r=>({m:.34+.05*r,r:3.4,dur:3}),d:v=>`Flechas sobre un área durante ${v.dur} segundos: ${X100(v.m)} cada cuarto de segundo.`},
 halcon:{cl:'arquero',n:'Halcón',cd:18,v:r=>({m:.45+.08*r,dur:14}),d:v=>`Un halcón caza contigo ${v.dur} segundos. Cada picada hace ${X100(v.m)}.`},
 esqueletos:{cl:'nigromante',n:'Levantar esqueletos',cd:11,v:r=>({m:.42+.07*r,n:r>3?4:r>1?3:2,dur:18,hp:.4+.08*r}),d:v=>`${v.n} esqueletos pelean por ti ${v.dur} segundos: ${X100(v.m)} por golpe. Atraen a los enemigos.`},
 lanza:{cl:'nigromante',n:'Lanza de hueso',cd:4.5,v:r=>({m:1.3+.22*r}),d:v=>`Atraviesa a todos en línea: ${X100(v.m)}.`},
 drenar:{cl:'nigromante',n:'Drenar vida',cd:8,v:r=>({m:.9+.15*r,n:3,cura:.5}),d:v=>`Le chupas la vida a ${v.n} enemigos: ${X100(v.m)}, y te curas la mitad.`},
 nube:{cl:'nigromante',n:'Nube pestilente',cd:10,v:r=>({m:.28+.05*r,r:3,dur:5}),d:v=>`Veneno en el suelo ${v.dur} segundos: ${X100(v.m)} cada medio segundo. Deja lentos.`},
 estallido:{cl:'nigromante',n:'Estallar cadáveres',cd:8,v:r=>({m:1.2+.2*r,r:2.8,n:5}),d:v=>`Explotan los caídos cerca de ti, hasta ${v.n}: ${X100(v.m)} cada uno. Sin caídos, explota la tierra bajo un enemigo.`},
 liche:{cl:'nigromante',n:'Forma de liche',cd:24,v:r=>({buff:.25+.06*r,leech:.1,dur:8}),d:v=>`Durante ${v.dur} segundos pegas ${X100(v.buff)} más, robas vida y cada golpe lanza un alma.`},
 paso:{cl:'asesina',n:'Paso sombrío',cd:6,v:r=>({m:1.5+.25*r,dist:9}),d:v=>`Apareces detrás de un enemigo y le das un crítico seguro de ${X100(v.m)}.`},
 cuchillas:{cl:'asesina',n:'Abanico de cuchillas',cd:6,v:r=>({m:.55+.09*r,n:12}),d:v=>`${v.n} cuchillas en círculo, ${X100(v.m)} cada una.`},
 humo:{cl:'asesina',n:'Bomba de humo',cd:13,v:r=>({dur:2.5+.3*r,bono:.8+.2*r}),d:v=>`Desapareces ${v.dur.toFixed(1)} segundos. Tu próximo golpe hace ${X100(v.bono)} más.`},
 veneno:{cl:'asesina',n:'Filo envenenado',cd:12,v:r=>({burn:.5+.12*r,dur:7}),d:v=>`Durante ${v.dur} segundos cada golpe envenena: ${X100(v.burn)} más de daño.`},
 senuelo:{cl:'asesina',n:'Señuelo',cd:12,v:r=>({m:1.4+.25*r,r:3,dur:4}),d:v=>`Una sombra los distrae ${v.dur} segundos y después explota: ${X100(v.m)}.`},
 danza:{cl:'asesina',n:'Danza mortal',cd:16,v:r=>({m:.75+.12*r,n:6+(r>3?2:0)}),d:v=>`Saltas entre enemigos ${v.n} veces, ${X100(v.m)} cada vez. Nada te toca mientras dura.`}};
const hechDe=cl=>Object.keys(HECH).filter(k=>HECH[k].cl===cl);
// ---------- Bonificaciones: las mismas claves sirven para pasivas, conjuntos y alas ----------
const MTXT={hp:'vida',atk:'daño',crit:'crítico',critd:'daño crítico',def:'defensa',leech:'robo de vida',dodge:'esquiva',block:'bloqueo',rage:'furia ganada',vatk:'velocidad de ataque',vel:'velocidad al correr',cdr:'recarga más rápida',area:'área y alcance',regen:'vida por segundo',ejec:'daño a malheridos',gig:'daño a jefes y gigantes',kheal:'vida por cada monstruo vencido',air:'aliento recuperado',sierv:'daño de tus aliados',thorn:'daño devuelto',red:'menos daño recibido',gold:'monedas',save:'vida al sobrevivir un golpe mortal',escu:'escudo al usar un hechizo',recu:'recarga',vigia:'luz de guardia',vibora:'veneno',reflejo:'reflejo',sangre:'murciélagos'};
const modTxt=m=>Object.entries(m).map(([k,v])=>k==='recu'?`el tercer golpe adelanta tus hechizos ${v.toFixed(1).replace('.',',')} s`:k==='vigia'?`al rodar dejas una luz de guardia que quema y resta ${X100(VIGL.red)} al daño que recibes dentro`:k==='reflejo'?'al rodar dejas un reflejo que distrae y estalla':k==='sangre'?'al rodar te vuelves murciélagos: atraviesas, haces sangrar y te curas':k==='vibora'?'al rodar dejas un charco de veneno que se contagia':`+${(v*100).toFixed(v<.01||v*100%1>.05?1:0).replace('.',',')}% de ${MTXT[k]}`).join(', ');
const PASIVA={
 vigor:['Vigor',{hp:.06}],fuerza:['Fuerza bruta',{atk:.05}],ojo:['Ojo certero',{crit:.03}],ferocidad:['Ferocidad',{critd:.14}],piel:['Piel dura',{def:.1}],temple:['Temple',{red:.03}],
 sanguijuela:['Sanguijuela',{leech:.012}],regenera:['Sangre nueva',{regen:.004}],reflejos:['Reflejos',{dodge:.03}],prisa:['Manos rápidas',{vatk:.05}],ligero:['Pies ligeros',{vel:.04}],sabio:['Mente clara',{cdr:.05}],
 alcance:['Largo alcance',{area:.06}],verdugo:['Verdugo',{ejec:.12}],gigantes:['Matagigantes',{gig:.08}],hambre:['Hambre de batalla',{kheal:.015}],aliento:['Pulmones hondos',{air:.12}],espinas:['Espinas',{thorn:.1}],
 codicia:['Codicia',{gold:.1}],furia:['Sangre caliente',{rage:.12}]};
const escala=(m,n)=>Object.fromEntries(Object.entries(m).map(([k,v])=>[k,v*n]));
// ---------- Armas y conjuntos: solo caen para su clase ----------
// nombre, daño, lentitud, combo, bloqueo, crítico. El orden decide el modelo.
const ARMAC={
 guerrero:{espadon:['Espadón',1.1,1,0,.06,.05],hacha:['Hacha doble',1.26,1.14,0,0,.08],martillo:['Martillo de guerra',1.42,1.3,0,.08,.03],sable:['Sable ancho',.92,.84,0,.03,.1],campana:['Campana de Guardia',1.36,1.12,0,.12,.05,'Devuelve los proyectiles que golpea. El tercer golpe tañe y aturde a todos alrededor.','vigia'],colmillo:['Mandoble de Colmillos',1.24,1.04,0,.06,.07,'Sus golpes envenenan, y el veneno salta a los enemigos cercanos. El tercero muerde a todos los que tienes delante.','selva'],prisma:['Espada Prisma',1.23,1,0,.06,.08,'Sus golpes sueltan rayos que saltan entre enemigos. El tercero lanza tres rayos que rebotan en las paredes.','cristal'],regio:['Mandoble del Rey Muerto',1.22,1.02,0,.06,.07,'Sus golpes hacen sangrar, y esa sangre te cura. El tercero lanza una media luna roja que atraviesa a todos.','maldita']},
 mago:{baston:['Bastón de cristal',1.1,1,0,0,.05],cetro:['Cetro solar',.94,.86,0,0,.07],luna:['Báculo lunar',1.24,1.12,0,0,.05],raiz:['Vara de raíz viva',1.06,1,0,.08,.04],brasero:['Báculo del Brasero',1.24,1,0,0,.06,'El tercer golpe lanza una brasa que deja una hoguera donde cae.','vigia'],sierpe:['Báculo de la Serpiente',1.16,1,0,0,.07,'Sus golpes envenenan, y el veneno salta a los enemigos cercanos. El tercero deja un charco de ponzoña.','selva'],estelar:['Báculo Estelar',1.16,.98,0,0,.08,'Sus golpes sueltan rayos que saltan entre enemigos. El tercero es una estrella que estalla en cuatro rayos.','cristal'],caliz:['Báculo del Cáliz',1.14,.98,0,0,.08,'Sus golpes hacen sangrar, y esa sangre te cura. El tercero bebe un poco de cada enemigo que alcanza.','maldita']},
 arquero:{largo:['Arco largo',1.1,1,0,0,.07],cuerno:['Arco de cuerno',.92,.84,0,0,.08],alado:['Arco alado',1,.94,0,0,.13],ballesta:['Ballesta pesada',1.42,1.3,0,0,.07],almena:['Arco de la Almena',1.18,.94,0,0,.1,'El tercer disparo suelta además cuatro saetas que atraviesan.','vigia'],vibora:['Arco Víbora',1.12,.94,0,0,.12,'Sus flechas envenenan, y el veneno salta a los enemigos cercanos. El tercer disparo suma dos colmillos.','selva'],espejo:['Arco Espejo',1.12,.94,0,0,.12,'Sus flechas sueltan rayos que saltan entre enemigos. El tercer disparo suma dos rayos que rebotan en las paredes.','cristal'],nocturno:['Arco de los Murciélagos',1.1,.94,0,0,.12,'Sus flechas hacen sangrar, y esa sangre te cura. El tercer disparo suelta dos murciélagos que buscan presa.','maldita']},
 nigromante:{guadana:['Guadaña',1.1,1,0,0,.07],segadora:['Segadora doble',1.26,1.14,0,0,.08],craneo:['Báculo de cráneo',.94,.86,0,.04,.05],farol:['Farol de ánimas',1.06,1,0,.08,.04],candil:['Cetro del Último Candil',1.2,1,0,.04,.06,'El tercer golpe llama a un centinela caído que pelea por ti. Hasta tres.','vigia'],cobra:['Cetro de la Cobra',1.14,1,0,0,.08,'Sus golpes envenenan, y el veneno salta a los enemigos cercanos. Los envenenados que caen se levantan como serpientes tuyas.','selva'],lunar:['Cetro Lunar',1.14,.98,0,0,.09,'Sus golpes sueltan rayos que saltan entre enemigos. El tercero llama a una luciérnaga que pelea por ti. Hasta tres.','cristal'],carmesi:['Guadaña Carmesí',1.14,.98,0,0,.09,'Sus golpes hacen sangrar, y esa sangre te cura. El tercero llama a un murciélago que muerde para ti. Hasta tres.','maldita']},
 asesina:{dagas:['Dagas gemelas',1.05,1,0,0,.14],garras:['Garras',.9,.84,0,0,.13],sais:['Sais',1.02,1,0,.1,.1],curvas:['Hojas curvas',1.2,1.12,0,0,.16],relevo:['Hojas del Relevo',1.18,.94,0,0,.16,'El tercer golpe desata una ráfaga de cortes sobre el enemigo.','vigia'],colmillos:['Colmillos Gemelos',1.12,.94,0,0,.18,'Sus golpes envenenan, y el veneno salta a los enemigos cercanos. El tercero hace estallar el veneno acumulado.','selva'],vidrio:['Dagas de Vidrio',1.12,.92,0,0,.19,'Sus golpes sueltan rayos que saltan entre enemigos. El tercero siempre suelta uno, y llega a cinco.','cristal'],condesa:['Colmillos de la Condesa',1.12,.92,0,0,.19,'Sus golpes hacen sangrar, y esa sangre te cura. El tercero hace estallar el sangrado y te devuelve más.','maldita']}};
const PIEZA={guerrero:['Diadema','Coraza','Guanteletes','Grebas'],mago:['Sombrero','Túnica','Brazales','Botines'],arquero:['Capucha','Jubón','Muñequeras','Botas'],nigromante:['Capucha ósea','Sudario','Mitones','Escarpines'],asesina:['Máscara','Peto','Guantes','Botas']};
// nombre, colores (tela, metal, adorno, oscuro), bono con 2 piezas, bono con 4
const CONJ={
 leon:['guerrero','del León',['#b5313c','#c9ced8','#e3b04b','#3a3f52'],{hp:.08},{atk:.1,rage:.25}],dragon:['guerrero','del Dragón',['#2a2530','#5a2f35','#ff8a2b','#1d1a24'],{atk:.07},{ejec:.25,leech:.03}],glaciar:['guerrero','del Glaciar',['#3f7fb5','#e4f1fa','#7fdcff','#27415f'],{def:.12},{red:.08,thorn:.3}],
 arcano:['mago','Arcano',['#3a3fa8','#6fc7ff','#f0c75a','#22245e'],{cdr:.06},{cdr:.1,atk:.08}],solar:['mago','Solar',['#d9552b','#ffd447','#fff0c8','#7a2418'],{atk:.07},{area:.18,critd:.25}],marea:['mago','de la Marea',['#1f8a8a','#a8fff0','#e8f4f0','#124a56'],{hp:.08},{vatk:.12,regen:.006}],
 bosque:['arquero','del Bosque',['#3f7a45','#7a5233','#d8b56a','#2b4a33'],{vel:.05},{crit:.08,dodge:.05}],aguila:['arquero','del Águila',['#c9a36a','#5b6f8f','#f3ead6','#4a3a2c'],{crit:.05},{vatk:.12,area:.1}],ocaso:['arquero','del Ocaso',['#5a2f6b','#2f2438','#ff9a5a','#33203f'],{atk:.07},{gig:.18,critd:.25}],
 tumba:['nigromante','de la Tumba',['#2d2740','#5bff9a','#e8e0c8','#17131f'],{sierv:.15},{sierv:.3,cdr:.08}],peste:['nigromante','de la Peste',['#5a6a2a','#d6ff4a','#d8cfa0','#2b3318'],{area:.08},{atk:.1,kheal:.02}],sangre:['nigromante','de Sangre',['#6b1524','#ff4a5a','#f0d9c8','#2f0b14'],{hp:.08},{leech:.05,regen:.005}],
 noche:['asesina','de la Noche',['#33304a','#d13a5c','#c9ced8','#1f1c2e'],{crit:.05},{critd:.4,vel:.06}],escorpion:['asesina','del Escorpión',['#7a4a22','#ffb52e','#f0d9a0','#3a2414'],{vatk:.06},{ejec:.25,leech:.03}],escarcha:['asesina','de Escarcha',['#d8e6f2','#4fb7ff','#8fa3c0','#51657f'],{dodge:.05},{cdr:.12,dodge:.05}],
 // Los de las especializaciones (ESPEC): se usan desde el nivel 20 y reemplazan a los de iniciación en el botín
 furiaroja:['guerrero','de la Furia Roja',['#7a1f1c','#5a5358','#ff6a3a','#2a1412'],{atk:.07},{ejec:.25,vatk:.06},0,'berserker'],juramento:['guerrero','del Juramento',['#e8e2d0','#d9b45a','#7fb8ff','#4a4a5c'],{hp:.08},{atk:.06,regen:.005,leech:.02},0,'paladin'],baluarte:['guerrero','del Baluarte',['#4a5a52','#9aa4a8','#d8a860','#262d2c'],{def:.12},{red:.07,thorn:.3,atk:.05},0,'bastion'],
 astrolabio:['mago','del Astrolabio',['#4a2f8a','#d9b45a','#8fe0ff','#221640'],{area:.08},{atk:.11,area:.1},0,'arcanista'],santuario:['mago','del Santuario',['#efe8d8','#d9b45a','#8fe8c0','#7a6a5a'],{hp:.08},{escu:.06,def:.1,atk:.06},0,'hierofante'],
 certero:['arquero','del Ojo Certero',['#2f4a5a','#b9a27a','#ff7a5a','#1c2a34'],{atk:.07},{gig:.2,critd:.25},0,'tirador'],vendaval:['arquero','del Vendaval',['#5a9a9a','#e8f4f0','#ffd98a','#2c5054'],{vel:.05},{vatk:.12,atk:.05},0,'vendaval'],
 huestes:['nigromante','de las Huestes',['#3a4a6a','#c8c0a8','#6fd0ff','#1c2434'],{sierv:.16},{sierv:.32,cdr:.07},0,'huestes'],segador:['nigromante','del Segador',['#241c2c','#8a92a0','#c06aff','#120e18'],{hp:.08},{leech:.04,atk:.07},0,'segador'],
 umbral:['asesina','del Umbral',['#2a2436','#7a6a9a','#ff4a8a','#15121c'],{crit:.06},{critd:.4,atk:.04},0,'sombra'],loto:['asesina','del Loto Negro',['#23262f','#c03a4a','#f0d9a0','#14161c'],{vatk:.06},{crit:.07,dodge:.06,atk:.04},0,'shinobi'],
 // Los del Vigía Ancestral salen en la región de VIGR (vigia.js)
 vigiag:['guerrero','del Vigía Ancestral',['#3f5a5c','#b9c0c4','#ffc25a','#22302f'],{atk:.07},{vigia:1,block:.08},'vigia'],vigiam:['mago','del Vigía Ancestral',['#5c4a3a','#c9a86a','#ff9a3a','#2c2219'],{cdr:.06},{vigia:1,area:.1},'vigia'],vigiaa:['arquero','del Vigía Ancestral',['#5a6440','#a8a08a','#ffc25a','#2c3220'],{vel:.05},{vigia:1,vatk:.08},'vigia'],vigian:['nigromante','del Vigía Ancestral',['#33403f','#9aa8a4','#8fffc8','#182020'],{sierv:.15},{vigia:1,sierv:.2},'vigia'],vigias:['asesina','del Vigía Ancestral',['#2c3440','#b0a890','#ffb04a','#171c24'],{crit:.05},{vigia:1,critd:.25},'vigia'],
 // Los de la serpiente solo salen en la Selva con Ruinas
 coatl:['guerrero','del Coatl',['#2f7a5a','#d9b04a','#3fe0a0','#1c3a30'],{hp:.08},{vibora:1,red:.06},'selva'],sierpe:['mago','de la Sierpe',['#4a7a2f','#d8c07a','#c8ff5a','#223a1c'],{cdr:.06},{vibora:1,area:.1},'selva'],vibora:['arquero','de la Víbora',['#8a7a2f','#3a4a2a','#ff8a4a','#4a4220'],{crit:.05},{vibora:1,vatk:.08},'selva'],cobra:['nigromante','de la Cobra',['#2f2a4a','#ffcf3d','#c8ff5a','#18142a'],{sierv:.15},{vibora:1,sierv:.2},'selva'],colmillo:['asesina','del Colmillo',['#1f3a34','#fff1dc','#ff4a6a','#10201d'],{crit:.05},{vibora:1,vatk:.08},'selva'],
 // Los de la luz solo salen en el Bosque de Cristal
 diamante:['guerrero','de Diamante',['#4a5ab8','#d8f0ff','#8ff0ff','#23284f'],{def:.1},{reflejo:1,red:.06},'cristal'],astral:['mago','Astral',['#2a2468','#ffe08a','#c79bff','#17133a'],{cdr:.06},{reflejo:1,area:.1},'cristal'],farol:['arquero','de la Luciérnaga',['#2f5a5a','#ffd447','#c8ff8a','#1a3436'],{vel:.05},{reflejo:1,vatk:.08},'cristal'],eclipse:['nigromante','del Eclipse',['#1c1830','#ffb45a','#ffe9b8','#0f0d1c'],{sierv:.15},{reflejo:1,sierv:.2},'cristal'],vitral:['asesina','del Vitral',['#5a2f8a','#8ff0ff','#ff7ad8','#2a1844'],{crit:.05},{reflejo:1,critd:.25},'cristal'],
 // Los de sangre solo salen en las Tierras Malditas
 reymuerto:['guerrero','del Rey Muerto',['#4a5064','#c8a24a','#6fe0c8','#23262f'],{hp:.08},{sangre:1,red:.06},'maldita'],lunaroja:['mago','de la Luna de Sangre',['#5a1428','#e8d8dc','#ff3a5a','#2a0a14'],{cdr:.06},{sangre:1,area:.1},'maldita'],cazador:['arquero','del Cazador Nocturno',['#3a2f2a','#b8c0c8','#e0344c','#1c1714'],{crit:.05},{sangre:1,vatk:.08},'maldita'],panteon:['nigromante','del Panteón',['#23202f','#e8e0c8','#e0244f','#121018'],{sierv:.15},{sangre:1,sierv:.2},'maldita'],condesa:['asesina','de la Condesa',['#8a1230','#f4e4e8','#ffcf5a','#3a0814'],{crit:.05},{sangre:1,critd:.25},'maldita']};
// Alas: nombre visible y bonificación. Las recetas están en alas.js; el modelo, en figura3d.js.
const ALA={angel:['Guardián del alba',{hp:.1,regen:.006}],cuervo:['Cuervo de medianoche',{crit:.06,vel:.05}],fenix:['Fénix',{atk:.08,save:.35}],serafin:['Serafín dorado',{hp:.08,def:.12,cdr:.06}],dragon:['Dragón carmesí',{atk:.1,gig:.12}],murcielago:['Vampiro',{leech:.04,vel:.05}],demonio:['Señor del abismo',{atk:.12,critd:.2}],escarcha:['Dragón de escarcha',{red:.06,def:.1}],mariposa:['Monarca',{vel:.08,gold:.15}],luna:['Polilla lunar',{cdr:.1,regen:.004}],hada:['Hada del bosque',{vel:.08,air:.3}],cristal:['Prisma eterno',{area:.12,cdr:.06}],hueso:['Osario',{sierv:.25,thorn:.25}],engranaje:['Autómata',{vatk:.1,def:.08}],hoja:['Corazón del bosque',{hp:.08,kheal:.02}],espadas:['Mil espadas',{critd:.35,ejec:.15}],gallina:['Gallina con suerte',{gold:.25,vel:.06,save:.3}],quetzal:['Serpiente emplumada',{atk:.06,vel:.06,ejec:.15}],aurora:['Aurora boreal',{cdr:.08,area:.1,crit:.05}],manto:['Manto del Rey Muerto',{leech:.04,hp:.08,gig:.08}]};
const SLOTC={arma:'Arma',cabeza:'Cabeza',torso:'Torso',manos:'Manos',pies:'Pies',alas:'Alas'};
const FAMK={}; // de qué familia es cada pieza: {fam, desde, hasta, esp, rol}. desde y hasta: niveles de objeto en que cae
const KCL={},SETC={},UNI={}; // UNI: piezas únicas y de qué grupo son (vigia, selva, cristal, maldita); fuera del botín común
KINDS.alas={};
// El id lleva la clase delante: hay nombres que se repiten entre clases
for(const cl in ARMAC)ARMAC[cl]=Object.fromEntries(Object.entries(ARMAC[cl]).map(([k,x])=>[cl+'_'+k,x]));
for(const cl in ARMAC)for(const k in ARMAC[cl]){KINDS.arma[k]=ARMAC[cl][k];KCL[k]=cl;if(ARMAC[cl][k][7])UNI[k]=ARMAC[cl][k][7]}
// Papel de cada conjunto: decide sus tramos de 3 y 5 piezas
const CONJROL={leon:'sostenido',dragon:'explosivo',glaciar:'bloqueo',arcano:'recursos',solar:'explosivo',marea:'escudo',bosque:'movilidad',aguila:'sostenido',ocaso:'gigantes',tumba:'invoca',peste:'hechizo',sangre:'cura',noche:'critico',escorpion:'explosivo',escarcha:'movilidad',
 furiaroja:'explosivo',juramento:'cura',baluarte:'bloqueo',astrolabio:'hechizo',santuario:'escudo',certero:'gigantes',vendaval:'sostenido',huestes:'invoca',segador:'cura',umbral:'critico',loto:'movilidad',
 vigiag:'bloqueo',vigiam:'hechizo',vigiaa:'movilidad',vigian:'invoca',vigias:'critico',coatl:'aguante',sierpe:'recursos',vibora:'sostenido',cobra:'invoca',colmillo:'sostenido',diamante:'bloqueo',astral:'escudo',farol:'sostenido',eclipse:'invoca',vitral:'critico',reymuerto:'aguante',lunaroja:'hechizo',cazador:'critico',panteon:'invoca',condesa:'explosivo'};
// Registra una familia de conjuntos: sus cuatro prendas, sus bonos y dónde sale. Lo que no se indica lo pone su papel (ROL).
// f: {cl, de: apellido, rol, b2, b4, u: región única, esp: especialización, tramo: 0 a 5 en TRAMOF}. Una familia nueva es una línea; su figura va en figura3d.js
function creaFamilia(k,f){const{cl,de,rol,u}=f,R=ROL[rol],desde=f.tramo===undefined?1:TRAMOF[f.tramo],hasta=u||f.esp||f.tramo!==undefined?FLOORMAX:CONJINI,a=f.b2||R[1],b=f.b4||R[3],id='c_'+k,p={};['cabeza','torso','manos','pies'].forEach((s,i)=>{KINDS[s][id]=[`${PIEZA[cl][i]} ${de}`,[.9,1.5,.7,.8][i]*(cl==='guerrero'?1.15:cl==='mago'?.9:1)];p[s]=id});KCL[id]=cl;if(u)UNI[id]=u;FAMK[id]={fam:id,desde,hasta,esp:f.esp||null,rol};SETC[id]=[`Conjunto ${de}`,p,a,b,null,FAMK[id]]}
for(const k in CONJ){const[cl,de,,b2,b4,u,esp]=CONJ[k];creaFamilia(k,{cl,de,rol:CONJROL[k],b2,b4,u,esp,...esp?{tramo:0}:null})}
// El arma única de cada región es la quinta pieza de su conjunto
for(const k in SETC){const u=UNI[SETC[k][1].torso];if(u)SETC[k][4]=Object.keys(ARMAC[KCL[k]]).find(a=>UNI[a]===u)||null}
// Efectos que no se escalan con el nivel de las piezas
const SETFIJO=['vigia','vibora','reflejo','sangre'];
for(const k in ALA)KINDS.alas[k]=['Alas: '+ALA[k][0],.8];
// Legendario de clase: potencia un hechizo
const PDAN=1.45,PCD=.75;for(const k in HECH)LEG['h_'+k]={n:HECH[k].n,h:k,d:`${HECH[k].n}: ${X100(PDAN-1)} más de fuerza y se recarga ${X100(1-PCD)} antes.`};
const SETSD=cl=>Object.fromEntries(Object.entries(SETC).filter(([k])=>KCL[k]===cl));
// ---------- Personaje ----------
function claseNueva(cl,nombre){const S=newState();S.cl=cl;S.name=String(nombre||CLASE[cl].n).slice(0,16);Object.assign(S,CLASE[cl].st);
 const it=(s,k)=>({...mkItem(1,0,s,cl),k});S.gear={arma:it('arma',Object.keys(ARMAC[cl])[0]),torso:it('torso',Object.keys(SETSD(cl))[0])};claseAprende(S);return S}
// Hechizos aprendidos en el orden que eligió el jugador (S.ord); los que nunca movió van detrás, en el orden de la clase
const hechOrden=S=>{const l=hechDe(S.cl).filter(k=>S.hz[k]),o=(S.ord||[]).filter(k=>l.includes(k));return[...o,...l.filter(k=>!o.includes(k))]};
// Cambia dos hechizos de lugar
function hechCambia(S,a,b){const l=hechOrden(S),i=l.indexOf(a),j=l.indexOf(b);if(i<0||j<0||i===j)return false;l[i]=b;l[j]=a;S.ord=l;return true}
function claseAprende(S){const n=[];hechDe(S.cl).forEach((k,i)=>{if(S.lvl>=HNIV[i]&&!S.hz[k]){S.hz[k]=1;n.push(k)}});return n}
function heroeClase(S){if(S.gear.alas)S.gear.alas.l=S.lvl;const gear=gearVale(S.gear),c=CLASE[S.cl],mods=Object.entries(S.pas).map(([k,n])=>escala(PASIVA[k][1],n));
 const f=fighter({name:S.name,lvl:S.lvl,str:S.str,agi:S.agi,vit:S.vit,spd:S.spd,eq:hechOrden(S),gear,mods,hpMul:c.hp*(1+tot(S,'vida')),atkMul:c.atk*(1+tot(S,'fuerza')),rageM:1+tot(S,'furia'),pet:S.pet&&S.pets[S.pet]?{k:S.pet,...S.pets[S.pet]}:null});
 const M=f.M={};for(const k in MTXT)M[k]=f.bon[k]||0;f.cl=S.cl;f.wk=gear.arma&&!gastada(gear.arma)&&gear.arma.k;f.hz=S.hz;f.red=M.red;f.save=M.save;f.thorn=M.thorn;
 f.pot={};for(const s in gear){const t=gear[s];if(t&&t.p)f.pot[LEG[t.p].h]=1}return f}
function claseElige(S){const h=Object.keys(S.hz).filter(k=>S.hz[k]<HMAX).sort(()=>rnd()-.5),p=Object.keys(PASIVA).filter(k=>(S.pas[k]||0)<PAMAX).sort(()=>rnd()-.5),o=[];
 if(h[0]){const k=h[0],r=S.hz[k]+1;o.push({hz:k,n:HECH[k].n,h:`Hechizo a rango ${r}`,d:HECH[k].d(HECH[k].v(r))})}
 for(const k of p.slice(0,3-o.length)){const r=(S.pas[k]||0)+1;o.push({pa:k,n:PASIVA[k][0],h:r>1?`Pasiva a rango ${r}`:'Pasiva nueva',d:modTxt(escala(PASIVA[k][1],r))+(r>1?' en total.':'.')})}
 for(const s of Object.keys(STAT).slice(0,3-o.length))o.push({s,n:`+4 de ${STAT[s].toLowerCase()}`,h:'Entrenamiento',d:'Un poco más de todo lo que ya haces bien.'});return o}
// ---------- Acción: proyectiles, áreas y aliados propios ----------
const hv=(F,k)=>HECH[k].v(F.hz[k]||1),pot=(F,k)=>F.pot[k]?PDAN:1,amp=F=>1+(F.M?F.M.area:0);
const vista=(C,a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.25);for(let i=1;i<n;i++)if(cuevaMuro(C,a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true};
const cercanos=(C,p,R)=>C.mon.filter(m=>alcanza(m)&&near(m,p)-m.r<R).sort((a,b)=>near(a,p)-near(b,p));
// Rompe vasijas y paredes rajadas cerca de un punto
function claseRompe(C,x,z,r){const o={x,z};cristalToca(C,o,r+.6);for(const p of C.props)if(!p.rota&&p.k==='vasija'&&near(o,p)<r+.4)fisObjeto(C,p,near(o,p)>.1?Math.atan2(p.x-x,p.z-z):C.h.dir,5+r*2);for(const d of C.doors)if(d.k==='rajada'&&d.shut&&near(o,d)<r+1.2)cuevaRaja(C,d)}
function claseTiro(C,k,a,mult,o={}){const h=C.h,v=o.v||16;C.mios.push({i:C.uid++,k,x:h.x+Math.sin(a)*.5,z:h.z+Math.cos(a)*.5,a,vx:Math.sin(a)*v,vz:Math.cos(a)*v,r:o.r||.3,l:(o.alc||12)*amp(h.f)/v,mult,o:o.o||{},perf:o.perf,ex:o.ex,dado:[]})}
function claseExplota(C,x,z,r,mult,o={},k='golpe'){r*=amp(C.h.f);emit(C,'estalla',{x,z,r,k});for(const m of cercanos(C,{x,z},r))cuevaPega(C,m,mult,{emp:5,pesado:1,ox:x,oz:z,...o});claseRompe(C,x,z,r)}
const claseArea=(C,k,x,z,o)=>C.areas.push({i:C.uid++,k,x,z,t:0,T:0,n:0,...o,r:o.r*amp(C.h.f)});
function claseAliado(C,k,x,z,o){const h=C.h;if(!cuevaLibre(C,x,z,.35)){x=h.x;z=h.z}C.siervos.push({i:C.uid++,k,x,z,dir:h.dir,r:.4,cd:.3+rnd()*.4,siervo:1,nace:.5,...o})}
// Punto al que apunta el hechizo: el cursor, el enemigo más cercano o el frente
function clasePunto(C,I,R){const h=C.h;let p=I&&I.pun;if(!p){const m=cercanos(C,h,R).find(m=>m.st!=='duerme'&&vista(C,h,m))||cercanos(C,h,R).find(m=>vista(C,h,m));p=m||{x:h.x+Math.sin(h.dir)*3.5,z:h.z+Math.cos(h.dir)*3.5}}
 let d=Math.hypot(p.x-h.x,p.z-h.z);const a=d>.05?Math.atan2(p.x-h.x,p.z-h.z):h.dir;d=Math.min(d,R);let q=d;while(q>.3&&cuevaSolid(C,h.x+Math.sin(a)*q,h.z+Math.cos(a)*q))q-=.4;return{x:h.x+Math.sin(a)*q,z:h.z+Math.cos(a)*q,a,d:q}}
// Golpe normal, distinto en cada clase. H: tercer golpe de la cadena
function claseGolpe(C,H){const h=C.h,F=h.f;if(H&&F.M.recu)for(const k in h.cd)h.cd[k]=Math.max(0,h.cd[k]-F.M.recu);const a=h.dir,A=amp(F),largo=don(C,'largo')?1.3:1,mz=H&&don(C,'mazazo')?1.7:1;
 if(F.cl==='guerrero')cuevaTajo(C,a,(H?2.6:2.2)*A*largo,H?1.75:1.15,(H?1.6:1)*mz,{pesado:H,emp:H?8:3});
 if(F.cl==='mago')claseTiro(C,H?F.wk==='mago_brasero'?'brasa':F.wk==='mago_sierpe'?'viborea':F.wk==='mago_estelar'?'estrella':F.wk==='mago_caliz'?'sangria':'orbe':'chispa',a,(H?1.25:.82)*mz,{v:15,alc:10*largo,r:H?.42:.3,ex:H?1.8:0,o:{pesado:H,emp:2}});
 if(F.cl==='arquero')claseTiro(C,H?'flechon':'flecha',a,(H?1.24:.8)*mz,{v:22,alc:12*largo,r:H?.36:.26,perf:H,o:{pesado:H,emp:H?5:1.5}});
 if(F.cl==='nigromante'){cuevaTajo(C,a,(H?2.8:2.5)*A*largo,H?1.9:1.45,(H?1.3:.95)*mz,{pesado:H,emp:H?5:2.5});if(H||h.liche>0)claseTiro(C,'alma',a,.7,{v:11,alc:7,r:.6,perf:1,o:{emp:1}})}
 if(F.cl==='asesina')cuevaTajo(C,a,(H?2.2:1.85)*A*largo,H?1.4:1,(H?1.05:.6)*mz,{pesado:H,emp:H?4:1});
 if(UNI[F.wk])({vigia:vigiaArma,selva:selvaArma,cristal:cristalArma,maldita:malditaArma})[UNI[F.wk]](C,H,a)}
function claseHabil(C,k,I){
 const h=C.h,F=h.f,s=HECH[k];if(!s||!F.eq.includes(k)||h.cd[k]>0||!['libre','golpe'].includes(h.st))return false;const v=hv(F,k),q=pot(F,k),R={bola:11,cadena:9,ventisca:9.5,meteoro:10,lluvia:11,nube:9,salto:7,paso:v.dist,estallido:9,drenar:8,parpadeo:v.dist}[k]||9,p=clasePunto(C,I,R),dir=(k==='parpadeo'||k==='carga')&&(I&&(I.x||I.z))&&!(I&&I.pun)?Math.atan2(I.x,I.z):p.a;
 if(k==='paso'){const l=cercanos(C,h,v.dist).filter(m=>vista(C,h,m)),m=I&&I.pun?l.sort((a,b)=>near(a,p)-near(b,p))[0]:l[0];if(!m){emit(C,'nada',{x:h.x,z:h.z});return false}
  const a=m.dir+Math.PI;let ok=false;for(const e of[0,.8,-.8,1.6,-1.6,3.1]){const x=m.x+Math.sin(a+e)*(m.r+.65),z=m.z+Math.cos(a+e)*(m.r+.65);if(cuevaLibre(C,x,z,h.r)&&vista(C,m,{x,z})){emit(C,'sombra',{x:h.x,z:h.z});h.x=x;h.z=z;ok=true;break}}h.dir=Math.atan2(m.x-h.x,m.z-h.z);h.inv=Math.max(h.inv,.55);if(ok)emit(C,'sombra',{x:h.x,z:h.z});cuevaPega(C,m,v.m*q,{crit:1,espalda:ok,pesado:1,emp:2})}
 h.cd[k]=s.cd*Math.max(RECMIN,(1-F.M.cdr)*(F.pot[k]?PCD:1)*(don(C,'eco')?.65:1));if(F.M.escu)h.sh=Math.max(h.sh,Math.round(h.max*F.M.escu));if(C.J.length>1)jugHace(C);h.st='libre';h.cast=.35;h.hech=k;h.hechN=(h.hechN||0)+1;if(!['nova','torbellino','grito','muro','cuchillas','humo','veneno','liche','esqueletos','halcon','paso'].includes(k))h.dir=dir;emit(C,'hechizo',{k,x:h.x,z:h.z});
 const m=(v.m||0)*q,A=(k2,o)=>claseArea(C,k2,p.x,p.z,o);
 switch(k){
  case'torbellino':claseArea(C,k,h.x,h.z,{r:v.r,cada:v.dur/6,dur:v.dur,mult:m,sigue:1,o:{emp:1.5}});h.giro=v.dur;break;
  case'carga':h.st='carga';h.T=h.t=.36;h.inv=Math.max(h.inv,.42);h.gol={m,o:{stun:v.stun,emp:9,pesado:1},dado:[]};break;
  case'grito':h.buff=v.dur;h.buffM=1+v.buff;h.sh=Math.max(h.sh,Math.round(h.max*v.sh*q));emit(C,'onda',{x:h.x,z:h.z,r:4});for(const e of cercanos(C,h,4))e.cold=2;break;
  case'salto':h.st='salto';h.T=h.t=.5;h.inv=Math.max(h.inv,.6);h.gol={vx:(p.x-h.x)/.5,vz:(p.z-h.z)/.5,m,r:v.r,o:{stun:v.stun,emp:6}};break;
  case'muro':h.red=v.dur;h.redM=v.red;h.espejo=v.dur;h.espejoM=v.esp*q;break;
  case'terremoto':for(let i=0;i<v.n;i++){const d=1.6+i*1.75,x=h.x+Math.sin(dir)*d,z=h.z+Math.cos(dir)*d;if(cuevaSolid(C,x,z))break;claseArea(C,'fisura',x,z,{r:1.55,T:.12+i*.11,mult:m,o:{frost:1,emp:5}})}break;
  case'bola':claseTiro(C,'bola',p.a,m,{v:14,alc:12,r:.4,ex:v.r,o:{burn:v.burn,emp:4,pesado:1}});break;
  case'nova':claseExplota(C,h.x,h.z,v.r,m,{frost:1,stun:v.stun,emp:3},'hielo');break;
  case'parpadeo':claseExplota(C,h.x,h.z,v.r,m,{},'arcano');h.inv=Math.max(h.inv,.55);cuevaMueve(C,h,Math.sin(dir)*v.dist,Math.cos(dir)*v.dist);emit(C,'sombra',{x:h.x,z:h.z,k:'arcano'});break;
  case'cadena':{let a=h,l=[],n=v.n;while(n--){const b=cercanos(C,a===h?{x:p.x,z:p.z}:a,a===h?4:5).find(e=>!l.includes(e)&&(a!==h||near(e,h)<R+1))||(a===h?cercanos(C,h,R)[0]:null);if(!b||l.includes(b))break;l.push(b);emit(C,'rayo',{x:a.x,z:a.z,x2:b.x,z2:b.z});a={x:b.x,z:b.z};cuevaPega(C,b,m,{emp:1,pesado:1})}break}
  case'ventisca':A(k,{r:v.r,cada:.5,dur:v.dur,mult:m,o:{frost:1,emp:0}});break;
  case'meteoro':A(k,{r:v.r,T:1,mult:m,o:{burn:v.burn,emp:8,stun:.5}});break;
  case'abanico':for(let i=0;i<v.n;i++)claseTiro(C,'flecha',p.a+(i-(v.n-1)/2)*.16,m,{v:20,alc:10,o:{emp:3}});break;
  case'atras':for(let i=-1;i<2;i++)claseTiro(C,'flecha',p.a+i*.14,m,{v:21,alc:10,o:{emp:4}});h.st='salto';h.T=h.t=.38;h.inv=Math.max(h.inv,.62);h.gol={vx:-Math.sin(p.a)*13,vz:-Math.cos(p.a)*13};break;
  case'trampa':{const l=C.areas.filter(a=>a.k==='trampa');if(l.length>2)l[0].fin=true;claseArea(C,k,h.x,h.z,{r:v.r,trampa:1,dur:30,mult:m,o:{stun:v.stun,emp:2}});break}
  case'perforante':claseTiro(C,k,p.a,m,{v:28,alc:16,r:.5,perf:1,o:{pesado:1,emp:7}});break;
  case'lluvia':A(k,{r:v.r,T:.35,cada:.25,dur:v.dur,mult:m,o:{emp:.5}});break;
  case'halcon':C.siervos=C.siervos.filter(a=>a.k!==k);claseAliado(C,k,h.x,h.z,{vuela:1,vida:v.dur,mult:m,cada:.75,hp:1,max:1});break;
  case'esqueletos':C.siervos=C.siervos.filter(a=>a.k!=='esqueleto');for(let i=0;i<v.n;i++){const a=h.dir+(i-(v.n-1)/2)*.9,hp=Math.round(h.max*v.hp);claseAliado(C,'esqueleto',h.x+Math.sin(a)*1.6,h.z+Math.cos(a)*1.6,{vida:v.dur,mult:m,cada:1,hp,max:hp})}break;
  case'lanza':claseTiro(C,k,p.a,m,{v:19,alc:11,r:.42,perf:1,o:{pesado:1,emp:4}});break;
  case'drenar':for(const e of cercanos(C,h,R).slice(0,v.n)){emit(C,'drena',{x:h.x,z:h.z,x2:e.x,z2:e.z});cuevaCura(C,Math.min(h.max*.12,cuevaPega(C,e,m,{emp:0})*v.cura))}break;
  case'nube':A(k,{r:v.r,cada:.5,dur:v.dur,mult:m,o:{frost:1,emp:0}});break;
  case'estallido':{const l=C.tumbas.filter(t=>near(t,h)<9).slice(-v.n);C.tumbas=C.tumbas.filter(t=>!l.includes(t));if(l.length)for(const t of l)claseExplota(C,t.x,t.z,v.r,m,{},'hueso');else claseExplota(C,p.x,p.z,v.r,m,{},'hueso');break}
  case'liche':h.buff=h.liche=v.dur;h.buffM=1+v.buff*q;h.licheL=v.leech;break;
  case'cuchillas':for(let i=0;i<v.n;i++)claseTiro(C,'cuchilla',h.dir+i*Math.PI*2/v.n,m,{v:15,alc:6,perf:1,o:{emp:2}});break;
  case'humo':h.oculto=v.dur;h.bono=v.bono*q;h.visto={x:h.x,z:h.z,r:.4,fant:1};break;
  case'veneno':h.filo=v.dur;h.filoN=v.burn*q;break;
  case'senuelo':C.siervos=C.siervos.filter(a=>a.k!==k);claseAliado(C,k,h.x,h.z,{vida:v.dur,mult:m,ex:v.r,hp:Math.round(h.max*.8),max:Math.round(h.max*.8)});h.visto=null;break;
  case'danza':h.st='danza';h.T=h.t=v.n*.13;h.inv=Math.max(h.inv,h.t+.2);h.gol={m,n:v.n,q:0,ult:null};break}
 return true}
// Avanza estados propios del luchador. Devuelve true si el estado es de clase.
function claseEstado(C,dt){const h=C.h,g=h.gol;if(!['carga','salto','danza'].includes(h.st))return false;h.t-=dt;
 if(h.st==='carga'){const f=cuevaMueve(C,h,Math.sin(h.dir)*20*dt,Math.cos(h.dir)*20*dt);for(const m of cercanos(C,h,1))if(!g.dado.includes(m.i)){g.dado.push(m.i);cuevaPega(C,m,g.m,g.o)}claseRompe(C,h.x,h.z,.5);if(f&&h.t<h.T-.06)h.t=0;if(h.t<=0){h.st='libre';emit(C,'onda',{x:h.x,z:h.z,r:2})}}
 else if(h.st==='salto'){cuevaMueve(C,h,g.vx*dt,g.vz*dt);h.y=Math.sin(clamp(1-h.t/h.T,0,1)*Math.PI)*(g.m?2.2:1);if(h.t<=0){h.y=0;h.st='libre';if(g.m)claseExplota(C,h.x,h.z,g.r,g.m,g.o,'tierra')}}
 else{g.q-=dt;if(g.q<=0&&g.n>0){g.q=.13;g.n--;const l=cercanos(C,h,8).filter(m=>vista(C,h,m)),m=l.filter(m=>m.i!==g.ult).sort((a,b)=>(a.dz||0)-(b.dz||0))[0]||l[0];if(!m){h.t=0}else{const a=rnd()*6.28;for(let i=0;i<6;i++){const x=m.x+Math.sin(a+i)*(m.r+.6),z=m.z+Math.cos(a+i)*(m.r+.6);if(cuevaLibre(C,x,z,h.r)&&vista(C,m,{x,z})){emit(C,'sombra',{x:h.x,z:h.z});h.x=x;h.z=z;break}}g.ult=m.i;m.dz=(m.dz||0)+1;h.dir=Math.atan2(m.x-h.x,m.z-h.z);cuevaPega(C,m,g.m,{emp:1,pesado:1})}}if(h.t<=0||!g.n&&g.q<=0){h.st='libre';h.inv=Math.max(h.inv,.25)}}
 return true}
function clasePaso(C,dt){const h=C.h,F=h.f,M=F.M;
 for(const k of['oculto','espejo','filo','liche','cast','giro'])h[k]=Math.max(0,(h[k]||0)-dt);
 if(M.regen&&h.hp<h.max&&h.st!=='caido')h.hp=Math.min(h.max,h.hp+h.max*M.regen*dt);
 for(const t of C.tumbas)t.t-=dt;C.tumbas=C.tumbas.filter(t=>t.t>0).slice(-14);
 for(const s of C.mios){s.l-=dt;const n=Math.max(1,Math.ceil(Math.hypot(s.vx,s.vz)*dt/.3));for(let i=0;i<n&&!s.fin;i++){const px=s.x,pz=s.z;s.x+=s.vx*dt/n;s.z+=s.vz*dt/n;
   if(cuevaMuro(C,s.x,s.z)){if(cristalPared(C,s,px,pz))break;claseRompe(C,s.x,s.z,.4);s.fin=true;break}
   for(const p of C.props)if(p.k==='vasija'&&!p.rota&&near(s,p)<s.r+.4){fisObjeto(C,p,s.a,9);if(!s.perf)s.fin=true}
   if(C.lum.length)cristalToca(C,s,s.r+.6);
   for(const m of C.mon)if(alcanza(m)&&!s.dado.includes(m.i)&&near(s,m)<s.r+m.r){s.dado.push(m.i);if(cristalDevuelve(C,m,s)){s.fin=true;break}if(s.ex){s.fin=true;break}cuevaPega(C,m,s.mult*(s.perf?Math.max(.55,1-.1*(s.dado.length-1)):1),s.o);if(s.reb>0){cristalSalta(C,s);break}if(!s.perf){s.fin=true;break}}}
  if(s.l<=0)s.fin=true;if(s.fin){if(s.ex){claseExplota(C,s.x,s.z,s.ex,s.mult,s.o,s.k);vigiaEstalla(C,s);selvaEstalla(C,s);cristalEstalla(C,s);malditaEstalla(C,s)}else emit(C,'choque',{x:s.x,z:s.z,k:s.k})}}C.mios=C.mios.filter(s=>!s.fin);
 for(const a of C.areas){a.t+=dt;if(a.sigue){a.x=h.x;a.z=h.z}if(a.fin)continue;
  if(a.trampa){if(a.t>.4&&cercanos(C,a,.5).length){a.fin=true;claseExplota(C,a.x,a.z,a.r/amp(F),a.mult,a.o,'trampa')}else if(a.t>a.dur)a.fin=true}
  else if(!a.cada){if(a.t>=a.T){a.fin=true;claseExplota(C,a.x,a.z,a.r/amp(F),a.mult,a.o,a.k)}}
  else{while(a.t>=a.T+a.n*a.cada&&a.n*a.cada<a.dur-.001){a.n++;for(const m of cercanos(C,a,a.r))cuevaPega(C,m,a.mult,{zona:1,...a.o});claseRompe(C,a.x,a.z,a.r-.5)}if(a.t>a.T+a.dur)a.fin=true}}C.areas=C.areas.filter(a=>!a.fin);
 for(const s of C.siervos){s.vida-=dt;s.cd-=dt;s.nace=Math.max(0,s.nace-dt);if(s.vida<=0||s.hp<=0){s.fin=true;if(s.ex)claseExplota(C,s.x,s.z,s.ex,s.mult,{stun:.4},s.k==='reflejo'?'estrella':'sombra');else emit(C,'sombra',{x:s.x,z:s.z,k:s.k});continue}
  if(s.k==='senuelo'||s.k==='reflejo'||s.nace)continue;if(near(s,h)>13){s.x=h.x;s.z=h.z}
  const m=cercanos(C,h,9).filter(m=>m.st!=='duerme'&&m.st!=='vuelve').sort((a,b)=>near(a,s)-near(b,s))[0],o=m||{x:h.x-Math.sin(h.dir+(s.i%3-1)*.9)*1.8,z:h.z-Math.cos(h.dir+(s.i%3-1)*.9)*1.8,r:0},d=near(s,o),q=m?m.r+s.r+.35:.3;s.mov=d>q;
  if(d>q){const w=Math.min(d/dt,s.vuela?m&&s.cd<=.2?14:7:5.4),x=(o.x-s.x)/d*w*dt,z=(o.z-s.z)/d*w*dt;if(s.vuela){s.x+=x;s.z+=z}else{const t=C.siervos.find(b=>b!==s&&!b.vuela&&near(b,s)<.7);cuevaMueve(C,s,x+(t?(s.x-t.x)*2*dt:0),z+(t?(s.z-t.z)*2*dt:0),.35)}s.dir=Math.atan2(o.x-s.x,o.z-s.z)}
  if(m&&d<=q+.1&&s.cd<=0){s.cd=s.cada/(1+M.vatk);s.gol=.3;s.dir=Math.atan2(m.x-s.x,m.z-s.z);cuevaPega(C,m,s.mult*(1+M.sierv),{fijo:1,aliado:1});if(s.k==='sierpe')selvaEnvenena(C,m,1);if(s.k==='murcisangre'){malditaSangra(C,m,1);cuevaCura(C,h.max*.006)}if(s.k==='luciernaga')cristalRebote(C,m,1,.3*(1+M.sierv));emit(C,'aliado',{x:m.x,z:m.z,k:s.k})}s.gol=Math.max(0,(s.gol||0)-dt)}C.siervos=C.siervos.filter(s=>!s.fin)}
// A quién ataca un monstruo: el luchador, un aliado cercano o el último lugar donde lo vio
function claseBlanco(C,m){const h=C.h;let b=h.oculto>0?h.visto||h:h,d=h.oculto>0?1e9:near(m,h);for(const s of C.siervos)if(!s.vuela&&s.hp>0){const q=near(m,s)*(s.k==='senuelo'||s.k==='reflejo'?.25:.8);if(q<d&&q<9){d=q;b=s}}return b}
// Multiplicadores de daño de la clase
function claseFuerza(C,m,o){const h=C.h,F=h.f,M=F.M;let x=1;if(m.hp<m.max*.35)x+=M.ejec;if(BICHO[m.k].big)x+=M.gig;
 if(!o.fijo){if(F.cl==='asesina'&&!o.zona&&(o.espalda||Math.abs(giro(m.dir,Math.atan2(h.x-m.x,h.z-m.z)))>1.9))x*=1.45;if(h.oculto>0){x*=1+h.bono;h.oculto=0}}return x}
const ELQ={fuego:{burn:.5},veneno:{burn:.65},hielo:{frost:1},rayo:{}};
