'use strict';
// El mundo: regiones, familias de enemigos, ataques anunciados, jefes y climas.
// Tipos de ataque anunciado y la respuesta que los vence.
const TIPO={pesado:{n:'Golpe pesado',r:'esquiva',c:'#ff8a3c'},rafaga:{n:'Ráfaga',r:'guardia',c:'#7fc7ff'},conjuro:{n:'Conjuro',r:'corte',c:'#c98bff'}};
const RESP={guardia:{n:'Cubrirse',cost:1,d:'Frena casi toda una ráfaga.'},esquiva:{n:'Rodar',cost:2,d:'Evita un golpe pesado.'},corte:{n:'Interrumpir',cost:2,d:'Corta un conjuro.'}};
// parte del daño que pasa según la respuesta
const PASA={pesado:{guardia:.65,esquiva:0,corte:1},rafaga:{guardia:.2,esquiva:.7,corte:1},conjuro:{guardia:.75,esquiva:.9,corte:0}};
// t: tipo, m: daño por golpe, h: golpes, st: estados que deja si pega, own: qué se hace a sí mismo
const MOVES={
 mazazo:{n:'Mazazo desde el cielo',t:'pesado',m:2.1},embestida:{n:'Embestida',t:'pesado',m:1.8,st:{stun:.5}},salto:{n:'Salto al cuello',t:'pesado',m:1.7,st:{sang:.25}},tronco:{n:'Tronco rodante',t:'pesado',m:1.9,st:{exp:2}},aplastar:{n:'Aplastar',t:'pesado',m:2.5},
 pedrada:{n:'Lluvia de piedras',t:'rafaga',m:.52,h:4},zarpas:{n:'Tormenta de zarpas',t:'rafaga',m:.4,h:5,st:{sang:.12}},puas:{n:'Lluvia de púas',t:'rafaga',m:.42,h:4,st:{ven:.09}},brasas:{n:'Lluvia de brasas',t:'rafaga',m:.4,h:4,st:{burn:.18}},cristales:{n:'Cristales voladores',t:'rafaga',m:.5,h:4},
 sanar:{n:'Canto de curación',t:'conjuro',own:{heal:.22}},maldicion:{n:'Mal de ojo',t:'conjuro',m:1,st:{weak:3}},ventisca:{n:'Ventisca',t:'conjuro',m:1.2,st:{frost:3}},enjambre:{n:'Llamar al enjambre',t:'conjuro',m:.5,st:{bees:.24}},grito:{n:'Grito de guerra',t:'conjuro',own:{buff:.35}},volcan:{n:'Despertar el volcán',t:'conjuro',m:1.6,st:{burn:.26}},apagar:{n:'Apagar el fuego',t:'conjuro',m:.9,st:{drain:60}},coraza:{n:'Coraza de piedra',t:'conjuro',own:{sh:.22}}};
// Rasgos: cada familia pelea distinto. nota: lo que el jugador debería saber.
const FAM={
 brutos:{n:'Bruto',ia:'agresivo',mv:['mazazo'],w:['garrote','mazo','remo'],m:{bon:{atk:.06}},nota:'Pega fuerte y anuncia mazazos. Guarda aliento para rodar.'},
 recolector:{n:'Recolector',ia:'equilibrado',mv:['pedrada'],w:['honda','rodillo','cucharon'],m:{bon:{pre:.05}},nota:'Tira de lejos. Cúbrete cuando junte piedras.'},
 curandera:{n:'Curandera',ia:'paciente',mv:['sanar'],w:['campana','farol'],m:{fx:{healShield:1}},nota:'Se cura si la dejas cantar. Interrúmpela.'},
 trepador:{n:'Trepador',ia:'agresivo',mv:['zarpas'],w:['facon','tenedor','hoz'],m:{bon:{dodge:.06,combo:.08}},nota:'Esquiva mucho y pega seguido. La precisión ayuda.'},
 espinoso:{n:'Espinoso',ia:'paciente',mv:['puas'],w:['cactus','lanza'],m:{fx:{thorn:.18}},nota:'Te lastima cuando lo golpeas. Usa ataques a distancia y estados.'},
 flechero:{n:'Cazador verde',ia:'equilibrado',mv:['salto'],w:['honda','boleadoras','lanza'],e:'veneno',m:{bon:{crit:.05}},nota:'Envenena de a poco. No alargues la pelea.'},
 sanguijuela:{n:'Chupasangre',ia:'agresivo',mv:['maldicion'],w:['hoz','colmillo'],m:{bon:{leech:.14}},nota:'Vive de lo que te quita. Escudos y esquiva lo secan.'},
 huesudo:{n:'Huesudo',ia:'equilibrado',mv:['tronco'],w:['femur','colmillo'],m:{fx:{segundo:.3}},nota:'Se levanta cuando parece vencido. Guarda daño para el final.'},
 embarrado:{n:'Embarrado',ia:'paciente',mv:['coraza'],w:['pala','remo','rodillo'],m:{fx:{escudoIni:.2,healShield:1}},nota:'Capas y capas de barro. Interrumpe su coraza.'},
 fogonero:{n:'Fogonero',ia:'agresivo',mv:['brasas'],w:['farol','llave','garrote'],e:'fuego',m:{fx:{quemaAcum:1}},nota:'Sus quemaduras se suman. Cúbrete o apágalas.'},
 picapiedra:{n:'Rompelava',ia:'agresivo',mv:['aplastar'],w:['mazo','ancla','llave'],m:{fx:{lowPower:.35}},nota:'Herido es más peligroso. Remátalo rápido.'},
 cenizo:{n:'Cenizo',ia:'equilibrado',mv:['apagar'],w:['pala','campana'],m:{fx:{dotAmp:.25}},nota:'Te roba la furia con su conjuro. Úsala antes.'},
 helado:{n:'Barbahelada',ia:'paciente',mv:['ventisca'],w:['pez','ancla'],e:'hielo',m:{fx:{frioQuiebra:.2}},nota:'Con frío actúas más lento y te pega más.'},
 mamutero:{n:'Mamutero',ia:'equilibrado',mv:['embestida'],w:['lanza','colmillo','remo'],m:{bon:{hp:.12}},nota:'Mucha vida y una embestida que aturde.'},
 aullador:{n:'Aullador',ia:'agresivo',mv:['grito'],w:['femur','guitarra','campana'],m:{bon:{rage:.4}},nota:'Junta furia muy rápido. Aturde o interrumpe.'},
 cristalino:{n:'Cristalino',ia:'paciente',mv:['cristales'],w:['hoz','paraguas'],m:{fx:{costra:.2}},nota:'Ningún golpe le quita mucho. Conviene pegar muchas veces.'},
 luminoso:{n:'Hongo andante',ia:'equilibrado',mv:['enjambre'],w:['cactus','cucharon'],e:'rayo',m:{fx:{elemDoble:1}},nota:'Mezcla elementos. Las reacciones también te pegan a ti.'},
 sombrio:{n:'Sombrío',ia:'agresivo',mv:['salto','maldicion'],w:['facon','hoz'],m:{fx:{contraDodge:.5},bon:{dodge:.05}},nota:'Contraataca al esquivar. Usa golpes que no fallan.'}};
for(const k in FAM)FAM[k].w=FAM[k].w.filter(x=>WEAPONS[x]);
// 10 pisos por región: guardián en el 5, jefe en el 10. bi: índices en BOSSES
const REG=[
 {k:'pradera',n:'Pradera del Barro',d:'Pasto alto, fogones y peleas por comida.',f:['brutos','recolector','curandera'],bi:[5,0],clim:['viento','lodo'],maz:'Cueva del Primer Fuego',c:'#7fb35a'},
 {k:'selva',n:'Selva Tupida',d:'Todo lo que se mueve, muerde.',f:['trepador','espinoso','flechero'],bi:[6,3],clim:['lluvia','lodo'],maz:'Templo de las Raíces',c:'#2f8a57'},
 {k:'pantano',n:'Pantano de los Huesos',d:'Los gigantes vinieron a morir aquí.',f:['sanguijuela','huesudo','embarrado'],bi:[9,8],clim:['lodo','luna'],maz:'Costillas del Gigante',c:'#8b8a5c'},
 {k:'crater',n:'Cráter Rojo',d:'El suelo respira y quema.',f:['fogonero','picapiedra','cenizo'],bi:[7,1],clim:['ceniza','trueno'],maz:'Garganta de Lava',c:'#c4512d'},
 {k:'cumbres',n:'Cumbres Heladas',d:'El viento trae aullidos.',f:['helado','mamutero','aullador'],bi:[10,4],clim:['helada','viento'],maz:'Palacio de Hielo',c:'#6fa9cf'},
 {k:'caverna',n:'Caverna de Cristal',d:'La luz sale de las piedras.',f:['cristalino','luminoso','sombrio'],bi:[11,2],clim:['luna','trueno'],maz:'Corazón de Cristal',c:'#8b62c9'}];
const regOf=f=>Math.floor((Math.max(1,f)-1)/10)%REG.length,vuelta=f=>Math.floor((Math.max(1,f)-1)/(10*REG.length));
const isBoss=f=>f%5===0,bossOf=f=>REG[regOf(f)].bi[f%10===0?1:0];
// El orden de los primeros 5 no cambia: las partidas viejas guardan sus victorias por índice.
const BOSSES=[
 {n:'Mamá Barranco',mv:['mazazo','coraza'],p:'Se cubre de piedra',fase:{sh:.18},m:{fx:{muroPega:.2}},look:{clay:3,head:1,hair:6,hairC:5,beard:0,paint:3},g:{cabeza:'vincha',torso:'pieles',arma:'mazo'}},
 {n:'Don Ceniza',mv:['volcan','brasas'],p:'Arde de rabia',fase:{atk:1.12},m:{fx:{quemaAcum:1}},look:{clay:6,head:4,hair:4,hairC:2,beard:2,paint:1},g:{torso:'huesos',arma:'farol'},e:'fuego'},
 {n:'Luna Rota',mv:['salto','apagar'],p:'Se esconde en la noche',fase:{dust:.18},m:{fx:{contraDodge:.6}},look:{clay:5,head:2,hair:7,hairC:5,beard:0,paint:2},g:{cabeza:'plumas',torso:'tunica',arma:'hoz'},e:'rayo'},
 {n:'Tía Avispa',mv:['enjambre','puas'],p:'Bebe miel y se cura',fase:{heal:.16},m:{fx:{venSin:1}},look:{clay:0,head:3,hair:8,hairC:6,beard:0,paint:1},g:{torso:'acolchado',arma:'lanza'},e:'veneno'},
 {n:'Abuelo Escarcha',mv:['ventisca','aplastar'],p:'Se envuelve en hielo',fase:{sh:.18},m:{fx:{frioQuiebra:.25}},look:{clay:2,head:0,hair:9,hairC:5,beard:4,paint:0},g:{cabeza:'craneo',torso:'laminas',arma:'ancla'},e:'hielo'},
 {n:'Tronco Viejo',mv:['tronco','pedrada'],p:'Echa raíces',fase:{heal:.12},m:{bon:{hp:.05}},look:{clay:1,head:4,hair:0,hairC:1,beard:2,paint:3},g:{torso:'chaleco',arma:'garrote'}},
 {n:'Doña Colmillos',mv:['zarpas','salto'],p:'Huele tu sangre',fase:{atk:1.15},m:{bon:{crit:.06},fx:{sangra:.15}},look:{clay:4,head:2,hair:9,hairC:3,beard:0,paint:2},g:{cabeza:'plumas',torso:'pieles',arma:'colmillo'}},
 {n:'El Fundidor',mv:['mazazo','brasas'],p:'Se le derrite la paciencia',fase:{atk:1.15},m:{fx:{lowPower:.25}},look:{clay:6,head:1,hair:0,hairC:0,beard:3,paint:1},g:{cabeza:'yelmo',torso:'overol',manos:'guantes',arma:'llave'},e:'fuego'},
 {n:'Reina Sanguijuela',mv:['maldicion','zarpas'],p:'Tiene más sed',fase:{heal:.14},m:{bon:{leech:.15}},look:{clay:5,head:3,hair:7,hairC:6,beard:0,paint:3},g:{cabeza:'corona',torso:'tunica',arma:'hoz'},e:'veneno'},
 {n:'Cuentahuesos',mv:['tronco','grito'],p:'Se arma de nuevo',fase:{heal:.18},m:{fx:{thorn:.12}},look:{clay:2,head:4,hair:0,hairC:5,beard:4,paint:0},g:{cabeza:'craneo',torso:'huesos',arma:'femur'}},
 {n:'Nieve Negra',mv:['embestida','ventisca'],p:'Llama a la tormenta',fase:{atk:1.1},m:{bon:{block:.08}},look:{clay:6,head:1,hair:1,hairC:0,beard:1,paint:1},g:{cabeza:'lana',torso:'acolchado',escudo:'puerta',arma:'lanza'},e:'hielo'},
 {n:'El Ciego de Cristal',mv:['cristales','apagar'],p:'Te escucha respirar',fase:{sh:.15},m:{fx:{costra:.22}},look:{clay:5,head:0,hair:0,hairC:5,beard:2,paint:2},g:{cabeza:'vincha',torso:'laminas',arma:'campana'},e:'rayo'}];
const EFF={lluvia:['Lluvia','Todos aciertan menos.',x=>x.pre-=.08],viento:['Viento a favor','Más golpes seguidos.',x=>x.combo+=.1],luna:['Luna llena','Más golpes críticos.',x=>x.crit+=.1],trueno:['Tormenta','La furia se carga más rápido.',x=>x.rageM*=1.7],lodo:['Lodo hasta las rodillas','Cuesta mucho esquivar.',x=>x.dodge-=.12],ceniza:['Lluvia de ceniza','Quemaduras, venenos y heridas duelen más.',x=>x.fx.dotAmp=(x.fx.dotAmp||0)+.4],helada:['Helada','Todos empiezan con frío.',x=>x.frost=Math.max(x.frost,3)]};
const effOf=f=>{if(f<6||isBoss(f))return null;const h=(f*7919+f*f*31)%97;return h<42?REG[regOf(f)].clim[h%2]:null};
const applyEff=(P,k)=>{if(k)P.forEach(EFF[k][2])};
const famOf=(f,r)=>{const l=REG[regOf(f)].f;return l[Math.floor(r*l.length)]};
