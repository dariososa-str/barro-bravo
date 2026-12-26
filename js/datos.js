'use strict';
// Datos estáticos: rarezas, aspecto, armas, ropa, conjuntos y habilidades. Sin DOM ni estado.
const RAR=[['Común','#55706f',1],['Buena','#2b7a3f',1.18],['Rara','#1f62b8',1.4],['Épica','#8a2aa8',1.7],['Legendaria','#b84700',2.1]];
const COLS=['#d81b60','#1e88a8','#f2b71f','#5a9e3a','#7747b5','#e8632c','#2f4a7d','#e9e4d8'];
const CLAYS=['#c98a5e','#8d5a3b','#e0ab80','#6b4430','#b5764a','#f0c6a0','#54362a']; // tonos de piel
const HEADS=['Cejuda','Quijada ancha','Narigona','Redonda','Curtida'],HAIRS=['Sin pelo','Púas','Flequillo','Coleta','Cresta','Rulos','Trenzas','Melena','Rodete con hueso','Rastas'],BEARDS=['Sin barba','Corta','Larga','Bigote','Trenzada'],PAINTS=['Sin pintura','Rayas','Antifaz','Lunares'];
const HCOL=['#33262e','#7a3f22','#e8b23a','#d81b60','#2f7fa8','#f1ece0','#6a43a0'];
// daño, lentitud, combo, bloqueo, crítico
const WEAPONS={
 cucharon:['Cucharón de sopa',.95,.92,.1,.04,.05],rodillo:['Rodillo de amasar',1.16,1,.06,.06,.05],
 tenedor:['Tenedor de gigante',1,.95,.08,0,.14],remo:['Remo de río',1.18,1.08,.04,.12,.04],
 cactus:['Garrote de cactus',1.26,1.08,.05,0,.1],pez:['Pez congelado',.79,.82,.2,0,.06],
 farol:['Farol con cadena',1.02,.95,.12,0,.08],paraguas:['Paraguas blindado',.85,.95,.05,.24,.05],
 llave:['Llave de caldera',1.34,1.18,.03,.04,.07],campana:['Campana en palo',1.62,1.3,0,.05,.06],
 hoz:['Hoz de luna',.88,.88,.1,0,.18],ancla:['Ancla oxidada',1.82,1.48,0,.08,.08],
 lanza:['Lanza de tacuara',1,.98,.05,.03,.07,{con:.14}],facon:['Facón',.56,.72,.2,0,.12,{pre:.06}],
 hacha:['Hacha de monte',1.4,1.2,.02,0,.12],mazo:['Mazo de adoquín',1.76,1.4,0,.05,.08,{des:.06}],
 latigo:['Látigo de soga',.88,.95,.08,0,.06,{des:.14}],boleadoras:['Boleadoras',.95,.98,.1,0,.06,{des:.1,pre:.05}],
 machete:['Machete mellado',0.97,.94,.1,.02,.1],guitarra:['Guitarra rota',1.1,1.04,.08,.08,.06,{con:.06}],
 pava:['Pava hirviendo',.87,.9,.1,.1,.08],garrote:['Garrote de piedra',1.2,1.12,.05,.04,.08],femur:['Fémur gigante',1.04,1,.1,.06,.06],
 colmillo:['Colmillo de mamut',.98,.92,.08,0,.14,{con:.05}],honda:['Horqueta con honda',.79,.86,.12,0,.12,{pre:.12}]};
// nombre, peso de defensa
const CLOTHES={
 cabeza:{ala:['Sombrero de ala',.7],olla:['Casco de olla',1.1],lana:['Gorro de lana',.6],corona:['Corona de lata',.9],plumas:['Penacho de plumas',.7],vincha:['Vincha de pelea',.6],yelmo:['Yelmo de chapa',1.3],craneo:['Cráneo con cuernos',1.2]},
 torso:{poncho:['Poncho rayado',1.1],chaleco:['Chaleco de feria',1],overol:['Overol de taller',1.2],tapas:['Coraza de tapas',1.6],tunica:['Túnica de lunares',.95],laminas:['Armadura de láminas',1.75],acolchado:['Peto acolchado',1.35],pieles:['Piel de mamut',1.15],huesos:['Armadura de huesos',1.65]},
 manos:{guantes:['Guantes de horno',.6],vendas:['Vendas de lino',.5],munequeras:['Muñequeras de púas',.7],guanteletes:['Guanteletes de chapa',.9]},
 pies:{botas:['Botas de lluvia',.7],zuecos:['Zuecos de madera',.6],patines:['Patines viejos',.5],grebas:['Grebas de chapa',.95],peludas:['Botas de piel',.75]},
 escudo:{tapa:['Tapa de cacerola',.8],rodela:['Rodela de mimbre',.65],puerta:['Puerta de horno',1.15]}};
const SLOTS={arma:'Arma',cabeza:'Cabeza',torso:'Torso',manos:'Manos',pies:'Pies',escudo:'Escudo'};
const STAT={str:'Fuerza',agi:'Agilidad',vit:'Vida',spd:'Rapidez'};
const pc=x=>Math.round(x*100)+'%';

const MAXR=5,PETMAX=30;
// Cada habilidad declara sus números una sola vez en v(rango). El combate y la descripción leen de ahí.
// tag: con qué reacciona (golpe, filo, fuego). uso: qué le interesa a la IA.
const SK={
 cabezazo:{n:'Cabezazo de horno',cd:4,tag:'golpe',uso:'control',v:r=>({m:1.5+.15*r,stun:.25+.05*r}),d:v=>`Golpe de ${pc(v.m)} con ${pc(v.stun)} de aturdir.`},
 tejas:{n:'Lluvia de tejas',cd:5,uso:'daño',v:r=>({m:.45+.05*r,hits:4}),d:v=>`${v.hits} tejas a distancia, ${pc(v.m)} de daño cada una.`},
 fresco:{n:'Barro fresco',cd:6,uso:'cura',v:r=>({heal:.16+.04*r}),d:v=>`Recupera ${pc(v.heal)} de la vida.`},
 pisoton:{n:'Pisotón sísmico',cd:5,tag:'golpe',uso:'control',v:r=>({m:1.2+.12*r,frost:3}),d:v=>`Daño de ${pc(v.m)} que no se esquiva. Deja al rival con frío ${v.frost} turnos.`},
 brasa:{n:'Aliento de brasa',cd:5,tag:'fuego',uso:'estado',v:r=>({m:.5,burn:.28+.06*r,n:3}),d:v=>`Daño de ${pc(v.m)} y quema ${v.n} turnos: ${pc(v.burn)} del daño por turno.`},
 remolino:{n:'Remolino',cd:4,tag:'filo',uso:'daño',v:r=>({m:.6+.06*r,hits:3}),d:v=>`${v.hits} golpes de filo de ${pc(v.m)}.`},
 endurecer:{n:'Endurecer',cd:6,uso:'escudo',v:r=>({sh:.16+.04*r}),d:v=>`Escudo de ${pc(v.sh)} de la vida máxima.`},
 pregon:{n:'Pregón de guerra',cd:6,uso:'mejora',v:r=>({buff:.25+.07*r,n:3}),d:v=>`Sube el daño ${pc(v.buff)} durante ${v.n} turnos.`},
 lanzar:{n:'Arma voladora',cd:5,tag:'filo',uso:'daño',v:r=>({m:1.8+.2*r}),d:v=>`Lanza el arma: ${pc(v.m)} de daño a distancia.`},
 abejas:{n:'Panal roto',cd:6,uso:'estado',v:r=>({bees:.2+.04*r,n:4}),d:v=>`Abejas ${v.n} turnos: ${pc(v.bees)} del daño por turno y 15% más de fallar.`},
 boleada:{n:'Tiro de boleadoras',cd:6,uso:'control',v:r=>({m:.4+.1*r,stun:.5+.08*r}),d:v=>`A distancia: ${pc(v.m)} de daño y ${pc(v.stun)} de enredar al rival un turno.`},
 manotazo:{n:'Manotazo',cd:5,uso:'control',v:r=>({m:.9+.1*r,dis:1+Math.ceil(r/2)}),d:v=>`Golpe de ${pc(v.m)} que desarma ${v.dis} turnos.`},
 petardo:{n:'Vasija con pólvora',cd:7,tag:'fuego',uso:'daño',v:r=>({m:1.3+.15*r,pierce:.5}),d:v=>`Explosión de ${pc(v.m)} que ignora ${pc(v.pierce)} de la defensa.`},
 polvo:{n:'Cortina de polvo',cd:6,uso:'escudo',v:r=>({dust:.15+.04*r,n:3}),d:v=>`Esquivas ${pc(v.dust)} más durante ${v.n} turnos.`},
 silbido:{n:'Silbido',cd:5,uso:'mascota',v:r=>({pet:r>2?3:2,amp:.1*r}),d:v=>`Tu mascota actúa ${v.pet} veces seguidas, con ${pc(v.amp)} más de fuerza.`},
 mordisco:{n:'Mordisco',cd:5,tag:'filo',uso:'daño',v:r=>({m:1+.12*r,bite:.5}),d:v=>`Muerde por ${pc(v.m)} y recupera ${pc(v.bite)} del daño.`},
 rugido:{n:'Rugido feroz',cd:6,uso:'escudo',v:r=>({weak:.2+.04*r,n:3}),d:v=>`El rival pega ${pc(v.weak)} menos durante ${v.n} turnos.`},
 avalancha:{n:'Avalancha',cd:6,tag:'golpe',uso:'daño',v:r=>({m:1.1+.1*r}),d:v=>`Golpe de ${pc(v.m)}, hasta el doble si el rival está malherido.`},
 muneca:{n:'Muñeca firme',v:r=>({pre:.03*r,dis:.2*r}),d:v=>`${pc(v.pre)} más de precisión y ${pc(v.dis)} menos de que te desarmen.`},
 madruga:{n:'Madrugador',v:r=>({ini:30*r}),d:v=>`Empiezas antes: +${v.ini} de iniciativa.`},
 amigo:{n:'Amigo fiel',v:r=>({pet:.15*r}),d:v=>`Tu mascota ayuda con ${pc(v.pet)} más de fuerza.`},
 escudero:{n:'Escudero',v:r=>({block:.04*r}),d:v=>`${pc(v.block)} más de bloquear.`},
 terco:{n:'Terco',v:r=>({low:.1*r}),d:v=>`Pegas más cuanto más herido estás, hasta ${pc(v.low)}.`},
 manotas:{n:'Dedos rápidos',v:r=>({des:.04*r}),d:v=>`${pc(v.des)} más de desarmar al golpear.`},
 cocida:{n:'Piel cocida',v:r=>({red:.05*r}),d:v=>`Recibes ${pc(v.red)} menos de daño.`},
 ligeros:{n:'Pies ligeros',v:r=>({dodge:.04*r}),d:v=>`Esquivas ${pc(v.dodge)} más.`},
 racha:{n:'Racha',v:r=>({combo:.07*r}),d:v=>`${pc(v.combo)} más de golpear otra vez.`},
 rebote:{n:'Rebote',v:r=>({con:.08*r}),d:v=>`${pc(v.con)} de devolver un golpe.`},
 chispa:{n:'Última chispa',v:r=>({save:.08*r}),d:v=>`Una vez por pelea, sobrevives con ${pc(v.save)} de vida.`},
 absorber:{n:'Barro sediento',v:r=>({leech:.04*r}),d:v=>`Recuperas ${pc(v.leech)} del daño que haces.`},
 ojo:{n:'Ojo de alfarero',v:r=>({crit:.05*r}),d:v=>`${pc(v.crit)} más de golpe crítico.`},
 espinas:{n:'Púas de hueso',v:r=>({thorn:.05*r}),d:v=>`Devuelves ${pc(v.thorn)} de cada golpe cuerpo a cuerpo.`},
 sangre:{n:'Sangre fría',v:r=>({critd:.15*r}),d:v=>`Tus críticos hacen ${pc(v.critd)} más de daño.`},
 bolsillo:{n:'Bolsillo hondo',v:r=>({gold:.12*r}),d:v=>`Ganas ${pc(v.gold)} más monedas.`}};
const sv=(k,r)=>SK[k].v(r),sdesc=(k,r)=>SK[k].d(sv(k,r));
const ACT=Object.keys(SK).filter(k=>SK[k].cd);
const ELEM={fuego:['fuego','#ff6a1f','Puede quemar durante 3 turnos.'],hielo:['hielo','#7fdcff','Puede dejar con frío al rival.'],veneno:['veneno','#7bd13a','El veneno se acumula con cada golpe.'],rayo:['rayo','#ffe14a','Puede soltar una descarga extra.']};
const ADV={fuego:'hielo',hielo:'rayo',rayo:'veneno',veneno:'fuego'};
// Reacciones: un golpe con la etiqueta correcta consume el estado del rival.
const REAC={
 estallido:{n:'Estallido',tag:'golpe',st:'burn',c:'#ff8a3c',d:'Golpe fuerte sobre un rival en llamas: toda la quemadura restante explota de una vez.'},
 quiebre:{n:'Quiebre',tag:'golpe',st:'frost',c:'#a8e4ff',d:'Golpe fuerte sobre un rival con frío: 60% de daño extra y queda expuesto.'},
 nube:{n:'Nube tóxica',tag:'fuego',st:'ven',c:'#9be05a',d:'Fuego sobre veneno: el veneno restante estalla y debilita al rival.'},
 humareda:{n:'Humareda',tag:'fuego',st:'bees',c:'#ffd447',d:'Fuego sobre abejas: el humo aturde al rival un turno.'},
 desgarro:{n:'Desgarro',tag:'filo',st:'sang',c:'#ff5a7a',d:'Filo sobre una herida abierta: sale todo el sangrado y te cura la mitad.'},
 descarga:{n:'Descarga helada',tag:'rayo',st:'frost',c:'#ffe14a',d:'Rayo sobre frío: 80% de daño extra que no se bloquea.'}};
// piezas; bono con 2; bono con todas
const SETS={
 cazador:['Cazador de mamuts',{torso:'pieles',pies:'peludas',arma:'colmillo'},{hp:.08},{atk:.12}],
 osario:['Osario viviente',{torso:'huesos',cabeza:'craneo',arma:'femur'},{crit:.05},{leech:.06}],
 chapa:['Guardia de chapa',{cabeza:'yelmo',torso:'laminas',manos:'guanteletes',pies:'grebas'},{def:.12},{block:.1}],
 cocina:['Cocina de guerra',{cabeza:'olla',torso:'tapas',manos:'guantes',escudo:'tapa'},{hp:.08},{con:.12}],
 feria:['Fiesta del pueblo',{cabeza:'ala',torso:'poncho',manos:'vendas',pies:'zuecos'},{dodge:.04},{combo:.12}]};
const BONUS={hp:'vida',atk:'daño',crit:'crítico',leech:'robo de vida',def:'defensa',block:'bloqueo',con:'contraataque',dodge:'esquiva',combo:'multigolpe',rage:'furia ganada',pre:'precisión',critd:'daño crítico',el:'probabilidad del elemento',start:'furia inicial'};
const btxt=o=>Object.entries(o).map(([a,v])=>`${v<0?'':'+'}${pc(v)} de ${BONUS[a]}`).join(', ');
const REL={muela:['Muela de mamut',{atk:.08},'#f1e7cc','M12 13q8-5 16 0q2 8-2 17l-4-8h-4l-4 8q-4-9-2-17z'],concha:['Concha dura',{def:.15},'#e8a0b4','M20 10q12 4 10 17l-10 4l-10-4q-2-13 10-17zM20 11v18M14 15l4 14M26 15l-4 14'],pluma:['Pluma de cóndor',{dodge:.05},'#9fb4c9','M28 9q-16 2-17 21M28 9q2 12-14 14M17 19l5 1'],ojo:['Ojo de ámbar',{crit:.06},'#f2a52b','M8 20q12-13 24 0q-12 13-24 0zM20 16v8'],tambor:['Tambor roto',{start:.35},'#c9764a','M11 13h18l-2 16H13zM11 13l14 16M29 13L15 29'],raiz:['Raíz amarga',{leech:.05},'#7ea35a','M20 8v12M20 20l-8 10M20 20l8 10M20 15l7-3M20 18l-7-3'],garra:['Garra de puma',{critd:.3},'#d7d2e6','M12 9q-2 12 4 21M20 8q-2 13 3 23M28 9q0 11 2 19'],piedra:['Piedra del río',{hp:.1},'#8fb8bd','M11 24q-1-10 9-12q11 1 10 12q-9 7-19 0zM15 19q4-4 8-2'],ceniza:['Bolsa de ceniza',{el:.15},'#b9a89a','M14 13h12l-3 4q9 8 4 14H13q-5-6 4-14zM18 24h4'],espejo:['Espejo de agua',{con:.1},'#7fd0e6','M20 8q10 8 0 18q-10-10 0-18zM20 26v7M15 33h10']},RELMAX=3;
const BREW={vida:['Caldo de hueso','Cura un 30% de tu vida.','#e0527a'],furia:['Jugo picante','Suma 60 de furia.','#ff9b2e'],piedra:['Barro espeso','Escudo de un 25% de tu vida.','#8fa3ad']},BREWMAX=5;
const TOT={fuerza:['Tótem del mamut','daño',.05],vida:['Tótem de la montaña','vida',.06],furia:['Tótem del trueno','furia ganada',.1],sabio:['Tótem del búho','experiencia',.08],avaro:['Tótem de la urraca','monedas',.1],suerte:['Tótem del trébol','suerte al encontrar objetos',.01]},TOTMAX=10;
