'use strict';
// Vocabulario de efectos que cambian la forma de pelear. Lo comparten talentos, objetos legendarios,
// bendiciones, mascotas, reliquias, familias de enemigos y jefes. combate.js implementa cada clave una sola vez.
// d: descripción a partir del valor. w: cuánto poder aporta cada unidad (lo usa la recomendación de equipo).
// q: 'o' ofensivo, 'd' defensivo, 'c' control o habilidades.
const FX={
 escudoIni:{d:v=>`Empiezas con un escudo de ${pc(v)} de tu vida.`,w:.9,q:'d'},
 guardaPega:{d:v=>`Después de bloquear, tu próximo golpe hace ${pc(v)} más.`,w:.12,q:'d'},
 thorn:{d:v=>`Devuelves ${pc(v)} de los golpes cuerpo a cuerpo.`,w:.7,q:'d'},
 healShield:{d:()=>'La curación que te sobra se vuelve escudo.',w:.08,q:'d'},
 muroPega:{d:v=>`Mientras tengas escudo, pegas ${pc(v)} más.`,w:.4,q:'d'},
 escudoExpl:{d:v=>`Cuando te rompen el escudo, estalla por ${pc(v)} de tu daño.`,w:.1,q:'d'},
 reflejoTele:{d:v=>`Una respuesta perfecta también golpea por ${pc(v)} de tu daño.`,w:.08,q:'d'},
 perfEsc:{d:v=>`Una respuesta perfecta te da un escudo de ${pc(v)} de tu vida.`,w:.5,q:'d'},
 air:{d:v=>`+${v} de aliento máximo.`,w:.06,q:'c'},
 segundo:{d:v=>`Una vez por pelea, al bajar del 30% de vida recuperas ${pc(v)}.`,w:.6,q:'d'},
 contraEsc:{d:v=>`Cada contraataque te da un escudo de ${pc(v)} de tu vida.`,w:.5,q:'d'},
 comboCrec:{d:v=>`Cada golpe seguido del mismo turno hace ${pc(v)} más.`,w:.5,q:'o'},
 dodgeCrit:{d:()=>'Después de esquivar, tu próximo golpe es crítico.',w:.08,q:'o'},
 contraDodge:{d:v=>`Al esquivar, respondes con un golpe de ${pc(v)}.`,w:.2,q:'o'},
 primerG:{d:v=>`Tu primer golpe de la pelea hace ${pc(v)} más.`,w:.08,q:'o'},
 critCd:{d:()=>'Una vez por turno, un crítico adelanta 1 turno tus habilidades.',w:.09,q:'c'},
 turboInicio:{d:v=>`Tus primeros ${v} turnos llegan mucho más rápido.`,w:.04,q:'o'},
 sangra:{d:v=>`Tus críticos abren una herida: ${pc(v)} de tu daño por turno, 3 turnos.`,w:.4,q:'o'},
 sangraMarca:{d:v=>`Pegas ${pc(v)} más a rivales que sangran.`,w:.35,q:'o'},
 ejecuta:{d:v=>`Pegas ${pc(v)} más a rivales con menos de 35% de vida.`,w:.35,q:'o'},
 dotAmp:{d:v=>`Quemaduras, venenos, abejas y heridas hacen ${pc(v)} más.`,w:.3,q:'o'},
 lowPower:{d:v=>`Con menos de 40% de vida, pegas ${pc(v)} más.`,w:.3,q:'o'},
 petAmp:{d:v=>`Tu mascota ayuda con ${pc(v)} más de fuerza.`,w:.25,q:'o'},
 petHaste:{d:v=>`Tu mascota actúa ${v} turno antes.`,w:.1,q:'o'},
 skillAmp:{d:v=>`Tus habilidades hacen ${pc(v)} más de daño.`,w:.45,q:'c'},
 reacAmp:{d:v=>`Las reacciones hacen ${pc(v)} más de daño.`,w:.15,q:'c'},
 reacRage:{d:v=>`Cada reacción te da ${v} de furia y 1 de aliento.`,w:.004,q:'c'},
 ahorro:{d:v=>`${pc(v)} de que una habilidad quede lista otra vez enseguida.`,w:.4,q:'c'},
 frioQuiebra:{d:v=>`Pegas ${pc(v)} más a rivales con frío.`,w:.3,q:'c'},
 ecoHab:{d:v=>`${pc(v)} de repetir una habilidad de daño a mitad de fuerza.`,w:.35,q:'c'},
 rageKeep:{d:v=>`Al desatar la furia conservas ${pc(v)} de la barra.`,w:.2,q:'c'},
 elemDoble:{d:()=>'Cuando tu arma activa su elemento, activa además otro al azar.',w:.14,q:'c'},
 ultiStun:{d:()=>'Tu furia aturde al rival.',w:.1,q:'c'},
 ultiHeal:{d:v=>`Tu furia te cura ${pc(v)} de la vida.`,w:.6,q:'d'},
 quemaAcum:{d:()=>'Tus quemaduras se suman en lugar de reemplazarse.',w:.1,q:'o'},
 venSin:{d:()=>'Tu veneno se acumula el doble, sin tope, y no se gasta.',w:.18,q:'o'},
 stunAmp:{d:v=>`Pegas ${pc(v)} más a rivales aturdidos o expuestos.`,w:.3,q:'c'},
 ragePain:{d:v=>`Ganas ${pc(v)} más de furia al recibir golpes.`,w:.1,q:'d'},
 costra:{d:v=>`Ningún golpe te quita más de ${pc(v)} de la vida.`,w:.25,q:'d'},
 desgaste:{d:v=>`Cada turno pierdes ${pc(v)} de la vida que te queda.`,w:-1.2,q:'o'}};
const fxText=o=>Object.entries(o||{}).map(([k,v])=>FX[k].d(v)).join(' ');
const modText=m=>[m.bon&&Object.keys(m.bon).length&&btxt(m.bon)+'.',m.fx&&fxText(m.fx)].filter(Boolean).join(' ');
// suma varias fuentes {bon,fx} en una sola
function mergeMods(list){const r={bon:{},fx:{}};for(const m of list){if(!m)continue;for(const k in m.bon||{})r.bon[k]=(r.bon[k]||0)+m.bon[k];for(const k in m.fx||{})r.fx[k]=k==='costra'&&r.fx[k]?Math.min(r.fx[k],m.fx[k]):(r.fx[k]||0)+m.fx[k]}return r}
const scaleMod=(m,n)=>({bon:Object.fromEntries(Object.entries(m.bon||{}).map(([k,v])=>[k,v*n])),fx:Object.fromEntries(Object.entries(m.fx||{}).map(([k,v])=>[k,v*n]))});

// ---------- Clanes: cada uno es una especialización con su árbol ----------
// t: escalón; max: rangos. Escalones 1 a 3 abiertos a todos; 4 y 5 solo para el clan propio.
const CLAN={
 mamut:{n:'Clan del Mamut',rol:'Muralla',lema:'Aguantan todo y no se mueven.',c:'#7f9fb8',bon:{hp:.12,block:.05},t:[
  {k:'piel',n:'Piel gruesa',t:1,max:3,m:{bon:{hp:.05}}},{k:'muro',n:'Muro de barro',t:1,max:2,m:{fx:{escudoIni:.07}}},
  {k:'reflejos',n:'Devolver el favor',t:2,max:2,m:{fx:{guardaPega:.25}}},{k:'puas',n:'Lomo de púas',t:2,max:2,m:{fx:{thorn:.07}}},
  {k:'replica',n:'Réplica',t:3,max:3,m:{bon:{con:.05}}},{k:'aguante',n:'Nada se desperdicia',t:3,max:1,m:{fx:{healShield:1,contraEsc:.04}}},
  {k:'peso',n:'Peso muerto',t:4,max:2,m:{fx:{muroPega:.14}}},{k:'derrumbe',n:'Avalancha interior',t:4,max:1,m:{fx:{escudoExpl:1}}},
  {k:'montana',n:'Montaña viva',t:5,max:1,m:{fx:{perfEsc:.12,reflejoTele:1.2,air:1}}}]},
 zorro:{n:'Clan del Zorro',rol:'Sombra',lema:'Pegan, se ríen y ya no están.',c:'#e08a4a',bon:{dodge:.05,combo:.06},t:[
  {k:'pies',n:'Pies de humo',t:1,max:3,m:{bon:{dodge:.02}}},{k:'ojo',n:'Punto débil',t:1,max:3,m:{bon:{crit:.03}}},
  {k:'rafaga',n:'Ráfaga',t:2,max:2,m:{fx:{comboCrec:.12}}},{k:'paso',n:'Paso lateral',t:2,max:1,m:{fx:{dodgeCrit:1}}},
  {k:'primero',n:'El que pega primero',t:3,max:2,m:{fx:{primerG:.5,turboInicio:1}}},{k:'racha',n:'No pares',t:3,max:3,m:{bon:{combo:.04}}},
  {k:'ritmo',n:'Ritmo propio',t:4,max:1,m:{fx:{critCd:1}}},{k:'filo',n:'Sangre fría',t:4,max:2,m:{bon:{critd:.2}}},
  {k:'sombra',n:'Sombra que golpea',t:5,max:1,m:{fx:{contraDodge:.7}}}]},
 colmillo:{n:'Clan del Colmillo',rol:'Cazador',lema:'Primero muerden, después preguntan.',c:'#c8405e',bon:{atk:.08,crit:.04},t:[
  {k:'garra',n:'Garra afilada',t:1,max:3,m:{bon:{atk:.04}}},{k:'herida',n:'Herida abierta',t:1,max:2,m:{fx:{sangra:.12}}},
  {k:'remate',n:'Olfato de presa',t:2,max:2,m:{fx:{ejecuta:.15}}},{k:'sorbo',n:'Sorbo caliente',t:2,max:2,m:{bon:{leech:.03}}},
  {k:'podrido',n:'Dientes sucios',t:3,max:2,m:{fx:{dotAmp:.15}}},{k:'jauria',n:'Jauría',t:3,max:3,m:{fx:{petAmp:.15}}},
  {k:'acorralado',n:'Bestia acorralada',t:4,max:1,m:{fx:{lowPower:.35}}},{k:'silbo',n:'Una sola voz',t:4,max:1,m:{fx:{petHaste:1}}},
  {k:'cazeria',n:'Olor a sangre',t:5,max:1,m:{fx:{sangraMarca:.25,segundo:.2}}}]},
 buho:{n:'Clan del Búho',rol:'Chamán',lema:'Esperan el momento justo.',c:'#8a6fd0',bon:{rage:.2,el:.05},t:[
  {k:'trueno',n:'Voz de trueno',t:1,max:3,m:{bon:{rage:.08}}},{k:'chispa',n:'Dedos con chispa',t:1,max:3,m:{bon:{el:.05}}},
  {k:'saber',n:'Saber antiguo',t:2,max:3,m:{fx:{skillAmp:.08}}},{k:'mezcla',n:'Mezcla peligrosa',t:2,max:2,m:{fx:{reacAmp:.3}}},
  {k:'memoria',n:'Memoria de barro',t:3,max:2,m:{fx:{ahorro:.12}}},{k:'frio',n:'Noche fría',t:3,max:2,m:{fx:{frioQuiebra:.12}}},
  {k:'eco',n:'Eco de la cueva',t:4,max:2,m:{fx:{ecoHab:.18}}},{k:'brasa',n:'Brasa que no se apaga',t:4,max:1,m:{fx:{rageKeep:.3}}},
  {k:'tormenta',n:'Tormenta de cuatro voces',t:5,max:1,m:{fx:{elemDoble:1,reacRage:18}}}]}};
const TIER=[0,0,2,4,7,10],CLANLV=5;

// ---------- Poderes legendarios: s = casilla ----------
const LEG={
 rompe:{n:'Rompemontañas',s:'arma',m:{fx:{escudoExpl:1.2,muroPega:.2}}},eterno:{n:'Colmillo Eterno',s:'arma',m:{fx:{sangra:.25,sangraMarca:.12}}},
 jaula:{n:'Tormenta Enjaulada',s:'arma',m:{bon:{el:.1},fx:{elemDoble:1}}},palabra:{n:'Última Palabra',s:'arma',m:{fx:{ejecuta:.4}}},
 hambre:{n:'Hambre Vieja',s:'arma',m:{bon:{leech:.08,atk:.12},fx:{desgaste:.04}}},
 rey:{n:'Cráneo del Primer Rey',s:'cabeza',m:{fx:{rageKeep:.3,ultiHeal:.12}}},lucero:{n:'Corona de Luciérnagas',s:'cabeza',m:{fx:{reacAmp:.6,reacRage:12}}},vigia:{n:'Ojos del Vigía',s:'cabeza',m:{fx:{critCd:1,air:1}}},
 dormido:{n:'Piel del Mamut Dormido',s:'torso',m:{fx:{costra:.22}}},costillar:{n:'Costillar que Late',s:'torso',m:{fx:{segundo:.35,lowPower:.2}}},manto:{n:'Manto de Brasas',s:'torso',m:{bon:{el:.06},fx:{quemaAcum:1,dotAmp:.25}}},
 ceniza:{n:'Manos de Pantano',s:'manos',m:{fx:{venSin:1,dotAmp:.15}}},rio:{n:'Puños del Río',s:'manos',m:{bon:{combo:.08},fx:{comboCrec:.2}}},
 zorro:{n:'Pasos del Zorro Blanco',s:'pies',m:{fx:{dodgeCrit:1,contraDodge:.4}}},raices:{n:'Raíces Caminantes',s:'pies',m:{fx:{healShield:1,escudoIni:.12}}},estampida:{n:'Estampida',s:'pies',m:{fx:{turboInicio:2,primerG:.8}}},
 espejo:{n:'Espejo de Obsidiana',s:'escudo',m:{fx:{reflejoTele:1.6,thorn:.1}}},muralla:{n:'Muralla Andante',s:'escudo',m:{fx:{guardaPega:.5,contraEsc:.06}}}};
const legFor=s=>Object.keys(LEG).filter(k=>LEG[k].s===s);

// ---------- Bendiciones: solo duran una expedición ----------
const BEND={
 raiz:{n:'Raíz de hierro',c:'mamut',m:{bon:{hp:.15},fx:{escudoIni:.1}}},puas:{n:'Abrojos',c:'mamut',m:{fx:{thorn:.18}}},eco:{n:'Barro pesado',c:'mamut',m:{fx:{muroPega:.25,healShield:1}}},espejo:{n:'Cara a cara',c:'mamut',m:{fx:{reflejoTele:1.5,perfEsc:.08}}},costra:{n:'Costra',c:'mamut',m:{fx:{costra:.25}}},
 humo:{n:'Humo en los pies',c:'zorro',m:{bon:{dodge:.07},fx:{dodgeCrit:1}}},cascada:{n:'Cascada de golpes',c:'zorro',m:{bon:{combo:.12},fx:{comboCrec:.15}}},salto:{n:'Salto del puma',c:'zorro',m:{fx:{primerG:1.2,turboInicio:2}}},filo:{n:'Filo doble',c:'zorro',m:{bon:{crit:.08,critd:.25}}},burla:{n:'Burla',c:'zorro',m:{fx:{contraDodge:.6}}},
 tajo:{n:'Tajo hondo',c:'colmillo',m:{bon:{crit:.05},fx:{sangra:.25}}},presa:{n:'Presa marcada',c:'colmillo',m:{fx:{ejecuta:.35}}},fiebre:{n:'Fiebre',c:'colmillo',m:{bon:{atk:.25},fx:{desgaste:.05}}},manada:{n:'Manada',c:'colmillo',m:{fx:{petAmp:.5,petHaste:1}}},peste:{n:'Peste',c:'colmillo',m:{fx:{dotAmp:.4,venSin:1}}},
 canto:{n:'Canto largo',c:'buho',m:{bon:{rage:.4},fx:{rageKeep:.2}}},reloj:{n:'Sol y sombra',c:'buho',m:{fx:{ahorro:.25}}},alquimia:{n:'Alquimia',c:'buho',m:{fx:{reacAmp:.7,reacRage:15}}},doble:{n:'Voz doble',c:'buho',m:{fx:{ecoHab:.35}}},trueno:{n:'Mazazo del cielo',c:'buho',m:{fx:{ultiStun:1,ultiHeal:.1}}}};

// ---------- Mascotas ----------
const PRAR=[['Común','#55706f',1],['Rara','#1f62b8',1.25],['Épica','#8a2aa8',1.55],['Ancestral','#b84700',1.95]],PRCOST=[8,20,45],EVOLV=[8,18];
// n, precio (0 = solo por huevo), cada cuántos turnos, descripción; sp: dos caminos al evolucionar
const PETS={
 carpincho:{n:'Carpincho',p:150,cd:3,d:'Cura a su dueño.',sp:{manantial:['Manantial','Su ayuda también apaga fuego, veneno, abejas y heridas.'],abrazo:['Abrazo de barro','La mitad de lo que cura se suma como escudo.']}},
 gallo:{n:'Gallo de riña',p:220,cd:2,d:'Da dos picotazos rápidos.',sp:{amanecer:['Amanecer','Cada picotazo que acierta te da 9 de furia.'],espolon:['Espolones','Sus picotazos abren heridas.']}},
 armadillo:{n:'Armadillo',p:320,cd:3,d:'Presta su caparazón como escudo.',sp:{bola:['Bola de hueso','Además rueda contra el rival.'],roca:['Roca viva','Su escudo es un 50% más grande.']}},
 zorro:{n:'Zorro gris',p:450,cd:2,d:'Muerde y a veces desarma.',sp:{ladron:['Ladrón','Desarma mucho más seguido y te da 1 de aliento.'],emboscada:['Emboscada','Pega el doble a rivales aturdidos, expuestos o con frío.']}},
 yacare:{n:'Yacaré',p:700,cd:3,d:'Lento, pero muerde fuerte.',sp:{giro:['Giro mortal','30% de aturdir.'],pantano:['Boca de pantano','Su mordida envenena.']}},
 mamut:{n:'Mamutito',p:0,cd:3,d:'Embiste sin que lo puedan esquivar.',sp:{topetazo:['Topetazo','Interrumpe cualquier ataque anunciado.'],barrito:['Barrito','Su grito te da un 20% más de daño por 2 turnos.']}},
 diente:{n:'Dientón',p:0,cd:3,d:'Un tigrecito con más colmillos que cuerpo. Pega más a rivales heridos.',sp:{zarpazo:['Zarpazo','Abre una herida profunda.'],acecho:['Acecho','Contra rivales con menos de 35% de vida, pega el triple.']}},
 ptero:{n:'Aletudo',p:0,cd:2,d:'Se lanza en picada e ignora media defensa.',sp:{vendaval:['Vendaval','Deja al rival con frío.'],rapto:['Pico largo','Le roba 15 de furia al rival y te la da.']}}};

// ---------- Ascenso: progresión permanente ----------
// c(l): costo en ascuas del nivel l+1
const FOGON={
 fuego:{n:'Fuego interior',max:300,c:l=>1+Math.floor(l/3),d:l=>`+${6*l}% de vida y daño.`},
 memoria:{n:'Memoria del camino',max:10,c:l=>2+l,d:l=>l?`Después de ascender empiezas en el piso ${l*5+1}.`:'Empiezas más adelante después de ascender.'},
 herencia:{n:'Herencia',max:3,c:l=>5+l*6,d:l=>`Al ascender conservas ${l} ${l===1?'pieza':'piezas'} de tu equipo, las de mayor rareza.`},
 talento:{n:'Sangre antigua',max:6,c:l=>4+l*2,d:l=>`+${l} ${l===1?'punto':'puntos'} de talento.`},
 pulmon:{n:'Pulmón de montaña',max:1,c:()=>10,d:l=>`+${l} de aliento máximo.`},
 altar:{n:'Altar de reliquias',max:2,c:l=>8+l*8,d:l=>`Llevas ${l} ${l===1?'reliquia':'reliquias'} más.`},
 saber:{n:'Cuentos del abuelo',max:10,c:l=>1+l,d:l=>`+${8*l}% de experiencia.`},
 olfato:{n:'Olfato de tesoro',max:10,c:l=>2+l,d:l=>`+${8*l}% de monedas y +${(l*.4).toFixed(1).replace('.0','').replace('.',',')} puntos de suerte.`}};
const OATH={
 salvaje:{n:'Juramento salvaje',d:'Rivales con 25% más de vida y 20% más de daño.',r:.3},
 mudo:{n:'Juramento mudo',d:'Los ataques anunciados pegan un 40% más.',r:.2},
 ayuno:{n:'Juramento de ayuno',d:'Toda curación vale la mitad.',r:.2},
 manada:{n:'Juramento de la manada',d:'Cada rival suma un rasgo extra.',r:.3}};
