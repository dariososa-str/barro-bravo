'use strict';
// El Sello Roto: siete jefes en cadena. La guarida de cada uno se abre con la llave del anterior; la primera, con las tres piedras.
// Después de JEFN vienen los jefes fuera de la cadena: su guarida está siempre abierta y su llave abre su propia mazmorra.
// S.his: k capítulos completos, v victorias por jefe, e esencias por jefe, f intentos sin esencia, d vueltas terminadas
const JEFES=[
 {k:'mamut',l:'cementerio',lv:20,ll:'Llave de Marfil',es:'Esencia de tierra',c:'#fff0c8',a:'El mamut más viejo de la pradera cuidaba la primera llave. Desde que el Rey Hueco le habla en sueños, pisa todo lo que se mueve.',z:'El Viejo Colmillo descansa. En su collar colgaba una llave de marfil, y una voz que no era suya dijo: "Uno menos".'},
 {k:'zarza',l:'rosal',lv:40,ll:'Llave de Raíz',es:'Esencia de savia',c:'#ff6a8a',a:'La Madre Zarza escondió su llave entre las raíces del bosque. Ahora el bosque entero le obedece, y no quiere visitas.',z:'Las espinas se aflojaron. La Abuela Greda recordó un nombre: el Rey no nació hueco, alguien lo vació.'},
 {k:'hidra',l:'fauces',lv:60,ll:'Llave de Fango',es:'Esencia de fango',c:'#c8ff5a',a:'Tres cabezas y un solo recuerdo: la llave que juró no entregar. El pantano se pudre a su alrededor.',z:'La última cabeza alcanzó a hablar: "Le quitamos el corazón para salvarlos a ustedes".'},
 {k:'bronce',l:'coliseo',lv:80,ll:'Llave de Sol',es:'Esencia de sol',c:'#ffd447',a:'Los antiguos construyeron un guardián que no sueña, para que el Rey no pudiera hablarle. Encontró otra manera.',z:'El Coloso se detuvo con un engranaje menos. En el pecho llevaba grabado: "Perdón, hermano".'},
 {k:'ventisca',l:'nido',lv:100,ll:'Llave de Escarcha',es:'Esencia de hielo',c:'#8fe0ff',a:'La dragona blanca duerme sobre la quinta llave. Cada suspiro suyo es una nevada.',z:'El hielo se partió con un suspiro de alivio. Allí adentro había una corona pequeña, de niño.'},
 {k:'ceniza',l:'abismo',lv:125,ll:'Llave de Fuego',es:'Esencia de fuego',c:'#ff7a2e',a:'Ceniza fue el primer amigo del Rey y el último en traicionarlo. Guarda la sexta llave y no piensa dejarte pasar.',z:'Ceniza se apagó riendo: "Ábrele. Ya verás que solo quería que alguien fuera a buscarlo".'},
 {k:'rey',l:'trono',lv:200,ll:'El sello entero',es:'Esencia del vacío',c:'#b48cff',a:'Las seis llaves abren el trono bajo el volcán. El Rey Hueco te espera sentado, desde hace mil años.',z:'El Rey se llenó de luz y volvió a tener rostro. La tierra respira. Pero el sello todavía tiembla...'},
 {k:'juanchala',l:'gerencia',lv:195,ll:'Llave de la Bóveda',es:'Esencia de gallinero',c:'#7fd07a',a:'Dicen que Juanchala compró una isla, la llenó de gallinas y nunca más pagó un sueldo en fecha.',z:'Juanchala se quedó sin billetes y sin empleados. La llave de la Bóveda es tuya. Las gallinas te miran con respeto.'},
 {k:'jaguarpiedra',l:'patio',lv:90,ll:'Llave de Jade',es:'Esencia de jade',c:'#3fe0a0',a:'Los constructores del templo dejaron a su mejor guerrero en la puerta, hecho piedra. Dicen que adentro algo sigue ardiendo.',z:'La piedra se enfrió por fin. En su puño quedó una llave verde: el templo te abre la puerta, y también las trampas.'},
 {k:'dragoncristal',l:'nidodragon',lv:175,ll:'Llave de Cristal',es:'Esencia de aurora',c:'#a88aff',a:'Aurora era la que encendía las estrellas. Una sombra le cerró el cielo y desde entonces no deja pasar a nadie.',z:'Entre las escamas rotas quedó una llave que brilla sola. Aurora mira hacia la gruta: ahí abajo está quien apagó la noche.'},
 {k:'reymuerto',l:'tronoroto',lv:150,ll:'Llave de la Corona',es:'Esencia de sangre',c:'#ff5a7a',a:'Aldemar murió defendiendo su castillo. Alguien le devolvió el cuerpo, pero no el descanso, y su ejército todavía espera órdenes.',z:'Aldemar bajó la espada y dio las gracias. En la corona había una llave: el castillo es suyo, pero adentro vive el Conde que lo levantó de la tumba.'}];
const JEFN=7,hisNueva=()=>({k:0,v:{},e:{},f:{},d:0}),hisJefe=k=>JEFES.findIndex(j=>j.k===k);
function hisLimpia(o,num,pra){const h=hisNueva();if(o&&typeof o==='object'){const K=JEFES.map((_,i)=>i),e=(x,m)=>Number.isInteger(x)?clamp(x,0,m):0;h.k=e(o.k,JEFN);h.d=e(o.d,9);h.v=num(o.v,K,1e6);h.e=num(o.e,K,9999);h.f=num(o.f,K,99)}
 if(!h.k&&!h.d&&pra.n.mamut){h.k=1;h.v[0]=h.v[0]||pra.n.mamut}return h}
const hisAbierta=(S,i)=>i>=JEFN||(i===0?praCuenta(S.pra.t)>=3:S.his.k>=i);
// Un jefe cae: llave la primera vez, esencia siempre la primera y después con suerte creciente
function hisVence(S,C,i,x,z){const H=S.his,una=!H.v[i],o={i,x,z,una,llave:i<JEFN?H.k===i:una,esencia:false};H.v[i]=(H.v[i]||0)+1;
 if(o.llave&&i<JEFN){H.k=i+1;for(const d of C.doors)if(d.cap===i+1)d.shut=false}
 if(una||rnd()<.3+.2*(H.f[i]||0)){H.e[i]=(H.e[i]||0)+1;H.f[i]=0;o.esencia=true}else H.f[i]=(H.f[i]||0)+1;
 cuevaDrop(C,x,z,'objeto',botin(C,una?3:Math.max(1,Math.min(4,rollRar(.1+C.luck))),una));if(una)cuevaDrop(C,x,z,'objeto',botin(C,2,true));if(i>=JEFN)[islaBotin,selvaBotin,cristalBotin,malditaBotin][i-JEFN](C,{k:JEFES[i].k,x,z},una);emit(C,'trofeo',o);return o}
// Otra vuelta: vuelve a cerrarse la cadena y todo el mundo sube de nivel
const HISN=12,hisLv=(S,l)=>Math.min(NIVMAX,l+HISN*S.his.d);
function hisVuelta(S){if(S.his.k<JEFN||S.his.d>=9)return false;S.his.k=0;S.his.d++;return true}
// Lo que dice la Abuela Greda cuando no hay encargos: a dónde ir ahora
function hisGuia(S){const n=S.his.k,j=JEFES[n];if(n>=JEFN)return'El Rey volvió a tener rostro. Pero el sello todavía tiembla: si quieres romperlo otra vez, míralo en tu diario.'+(S.his.v[JEFN]?'':' Y si te sobran alas, cruza el mar: hay una isla que huele a gallina.')+(S.his.v[8]?'':' En la selva, además, una estatua de jaguar sigue de guardia frente a un templo.')+(S.his.v[9]?'':' Y donde siempre es de noche, una dragona de cristal no deja dormir a nadie.')+(S.his.v[10]?'':' Y en las Tierras Malditas, un rey muerto sigue pasando lista a sus soldados.');
 if(!hisAbierta(S,n))return'Las piedras altas guardan el primer paso. Despierta las tres.';const l=LUGAR.find(l=>l.id===j.l),lv=hisLv(S,j.lv);
 return`${n?`Con la ${JEFES[n-1].ll} puedes entrar a: `:'Ya puedes entrar a: '}${l.n}, en ${BIOMA[l.b[0]].n}. ${BICHO[j.k].n} te espera.${S.lvl<lv-1?` Todavía eres joven para eso: vuelve cerca del nivel ${lv}.`:' Estás a la altura.'}`}
