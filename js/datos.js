'use strict';
// Datos estáticos: rarezas, atributos, elementos, tótems y mascotas. Sin DOM ni estado.
const RAR=[['Común','#55706f',1],['Buena','#2b7a3f',1.18],['Rara','#1f62b8',1.4],['Épica','#8a2aa8',1.7],['Legendaria','#b84700',2.1]];
const COLS=['#d81b60','#1e88a8','#f2b71f','#5a9e3a','#7747b5','#e8632c','#2f4a7d','#e9e4d8'];
const STAT={str:'Fuerza',agi:'Agilidad',vit:'Vida',spd:'Rapidez'};
const pc=x=>Math.round(x*100)+'%';
// Bonificaciones sueltas de los objetos, en milésimas (35 = 3,5%). Las claves son las mismas de MTXT (combate.js). Mínimo y máximo de una tirada
const AFIJO={atk:[14,30],crit:[10,24],critd:[35,85],vatk:[14,30],gig:[28,63],ejec:[35,77],leech:[3,6],hp:[20,50],def:[28,63],regen:[1,2],dodge:[7,18],cdr:[14,32],area:[18,40],vel:[14,28]};
// Qué puede salir en cada casilla: así cada pieza tiene su papel
const AFCAS={arma:['atk','crit','critd','vatk','gig','ejec','leech'],cabeza:['cdr','crit','area','hp','critd'],torso:['hp','def','regen','atk','leech'],manos:['atk','vatk','crit','critd','ejec'],pies:['vel','dodge','hp','def','gig']};
// Lo que hace cada elemento del arma está en ELQ (clases.js)
const ELEM={fuego:['fuego','#ff6a1f','Algunos golpes dejan ardiendo al monstruo durante 3 segundos.'],hielo:['hielo','#7fdcff','Algunos golpes lo dejan lento.'],veneno:['veneno','#7bd13a','Algunos golpes lo envenenan: es el daño por segundo más alto.'],rayo:['rayo','#ffe14a','Algunos golpes sueltan una descarga extra.']};
// nombre, qué mejora, cuánto por nivel
const TOT={fuerza:['Tótem del mamut','daño',.05],vida:['Tótem de la montaña','vida',.06],furia:['Tótem del trueno','furia ganada',.1],sabio:['Tótem del búho','experiencia',.08],avaro:['Tótem de la urraca','monedas',.1],suerte:['Tótem del trébol','suerte al encontrar objetos',.01]},TOTMAX=10;

// ---------- Mascotas ----------
// n, precio (0 = solo por huevo) y descripción. La que llevas ataca sola; su fuerza sale de petF (combate.js).
const PETMAX=30,PRCOST=[8,20,45],PRAR=[['Común','#55706f',1],['Rara','#1f62b8',1.25],['Épica','#8a2aa8',1.55],['Ancestral','#b84700',1.95]];
const PETS={
 carpincho:{n:'Carpincho',p:150,d:'Tranquilo hasta que tocan a su dueño.'},
 gallo:{n:'Gallo de riña',p:220,d:'Pica primero y pregunta después.'},
 armadillo:{n:'Armadillo',p:320,d:'Se hace bola y rueda contra lo que sea.'},
 zorro:{n:'Zorro gris',p:450,d:'Muerde y se escapa riendo.'},
 yacare:{n:'Yacaré',p:700,d:'Parece dormido. No lo está.'},
 mamut:{n:'Mamutito',p:0,d:'Embiste sin mirar.'},
 diente:{n:'Dientón',p:0,d:'Un tigrecito con más colmillos que cuerpo.'},
 ptero:{n:'Aletudo',p:0,d:'Se lanza en picada sobre los monstruos.'}};
