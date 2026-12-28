'use strict';
// Guardado en una carpeta de la PC (Chrome y Edge): se elige una vez y el juego mantiene ahí valdraz.json. También copias a mano, comparar y recuperar.
// CAR.e: 'no' el navegador no puede, 'nada' sin carpeta, 'permiso' falta volver a permitirla, 'bien', 'choque' cambió desde otra PC, 'mal' no se pudo leer o escribir, 'roto', 'nuevo' o 'viejo' el archivo no se puede usar
const CAR={e:'nada',dir:null,txt:null,extra:{},at:0,ocu:false},carPuede=()=>!!(window.showDirectoryPicker&&window.indexedDB);
const carPlazo=(p,ms)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(Error('demora')),ms))]);
// El navegador solo deja recordar una carpeta en IndexedDB
const carDB=(modo,f)=>new Promise((si,no)=>{const q=indexedDB.open('valdraz',1);q.onupgradeneeded=()=>q.result.createObjectStore('c');q.onerror=()=>no(q.error);q.onsuccess=()=>{const t=q.result.transaction('c',modo),r=f(t.objectStore('c'));t.oncomplete=()=>{q.result.close();si(r.result)};t.onerror=()=>no(t.error)}});
const carFecha=at=>at?new Date(at).toLocaleString('es',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'sin fecha';
const carDonde=()=>`${esc(CAR.dir.name)}/${ARCHN}`;
const carArchivo=()=>CAR.dir.getFileHandle(ARCHN,{create:true});
const carMotivo=()=>({mal:'No se pudo usar tu carpeta. Puede estar desconectada, movida o sin permiso.',choque:'El archivo cambió desde otra PC. Compara antes de seguir guardando en la carpeta.',roto:`El archivo ${ARCHN} de esa carpeta está dañado o no es de este juego. No lo tocamos.`,nuevo:'El archivo lo guardó otra versión del juego. Recarga la página con Ctrl+F5 para actualizar. No lo tocamos.',viejo:`El archivo ${ARCHN} de esa carpeta es de Barro Bravo. No lo tocamos.`})[CAR.e]||'';
function carFalla(e){if(CAR.e===e)return;CAR.e=e;toast(carMotivo()+' Tu partida sigue guardada en este navegador.');carVe()}
const carVe=()=>{if(clMenu&&tab==='partida')view()};
// ---------- Escribir ----------
async function carEscribe(){if(!['bien','mal'].includes(CAR.e)||CAR.txt===null||CAR.ocu||!saveSuc)return;CAR.ocu=true;
 try{const fh=await carArchivo(),hay=await(await fh.getFile()).text();if(hay&&hay!==CAR.txt)return carFalla('choque');
  saveSuc=false;const t=archTextos(localStorage),n=archArma(t,CAR.extra);if(n!==hay){const w=await fh.createWritable();await w.write(n);await w.close()}CAR.txt=n;archAnota(localStorage,Object.fromEntries(Object.entries({...CAR.extra,...t}).map(([k,m])=>[k,m.at])));CAR.at=Date.now();if(CAR.e!=='bien'){CAR.e='bien';toast('Tu carpeta volvió a funcionar.')}carVe()}
 catch(e){saveSuc=true;carFalla('mal')}finally{CAR.ocu=false}}
// ---------- Leer y comparar ----------
// ir: qué hacer al terminar. Sin juego en curso se carga lo traído sin recargar la página, para no perder el permiso
async function carLee(ir,todo){let t;box('<h2>Leyendo tu carpeta</h2><p>Si está en la nube, puede tardar unos segundos.</p>');
 try{t=await carPlazo((async()=>(await(await carArchivo()).getFile()).text())(),12000)}catch(e){CAR.txt=null;CAR.e='';carFalla('mal');return ir()}
 const L=archLee(t);if(L.err){CAR.txt=null;CAR.e='';carFalla(L.err);return ir()}
 const l=archCompara(L.pjs,personajes(localStorage),archBase(localStorage),todo),fin=async tr=>{const x=archTextos(localStorage);CAR.extra=archExtra(L.pjs,x,archBase(localStorage));CAR.txt=t;CAR.e='bien';saveSuc=true;await carEscribe();if(tr.length)carUsa(tr,ir);else ir()};
 if(!l.length)return fin([]);carElige(l,fin,()=>{CAR.txt=null;CAR.e='choque';ir()})}
function carUsa(tr,ir){if(!S.cl)try{localStorage.setItem(KEYCUAL,tr.sort((a,b)=>b.at-a.at)[0].cl)}catch(e){}if(CU)return recarga();const n=loadSave(localStorage).S;if(n&&n.cl){S=n;partidaLista();vol();calPon(S.cal||1)}clSel=null;ir()}
let carSel=null;
// otro: de dónde viene lo que se compara, si no es del archivo. trae(personajes) lo guarda y devuelve los que pudo
function carElige(l,fin,luego,otro={}){carSel={...otro,l,s:Object.fromEntries(l.map(r=>[r.cl,r.nuevo])),fin,luego};carPinta()}
const carFicha=(s,t,n)=>s?`<small>${t}${n?' · el más reciente':''}</small><b>${esc(s.name)}, nivel ${s.lvl}</b><span>Jugado: ${carFecha(s.at)}<br>${fmt(s.gold)} monedas. Mapa explorado: ${Math.round(praCuenta(s.pra.v)/(PN/PZ)**2*100)}%</span>`:`<small>${t}</small><b>No está</b><span>No traerlo.</span>`;
function carPinta(){const{l,s,bb}=carSel;box(`<h2>¿Con cuál te quedas?</h2><p>${bb?'Elige qué personajes pasan a Valdraz. Tus partidas de Barro Bravo no cambian y antes de traer cada una guardamos una copia.':'El archivo no coincide con lo que hay en esta PC. Elige en cada uno.'}</p>${l.map(r=>`<h3>${CLASE[r.cl].n}</h3><div class="grid">${[[0,r.aqui,bb?'En Valdraz':'En esta PC',r.aqui&&!r.nuevo],[1,r.arch,bb?'En Barro Bravo':'En el archivo',r.aqui&&r.nuevo]].map(([v,q,t,n])=>`<button data-carsel="${r.cl}:${v}" aria-pressed="${+s[r.cl]===v}">${carFicha(q,t,n)}</button>`).join('')}</div>`).join('')}<p class="fine">Lo que reemplaces se puede recuperar en Campamento, Partida.</p><p class="row"><button class="hot" data-car="listo">Continuar</button><button data-car="luego">Decidir después</button></p>`)}
function carListo(){const{l,s,fin}=carSel,tr=[];for(const r of l)if(s[r.cl]){if(!(carSel.bb?viejaTrae(localStorage,[carSel.bb[r.cl]]).length:archTrae(localStorage,r.arch))){toast('No hay lugar en el navegador para traer todos los personajes. No se perdió nada.');break}tr.push(r.arch)}
 if(tr.length<l.filter(r=>s[r.cl]).length)return carSel.luego();fin(tr)}
// ---------- Botones ----------
const carVuelve=()=>{hideBox();if(CU){if(clMenu)refresh()}else S.cl?claseEntra():claseElegir()};
async function carCarpeta(){let d;try{d=await showDirectoryPicker({id:'valdraz',mode:'readwrite'})}catch(e){if(e.name!=='AbortError')toast('El navegador no dejó usar esa carpeta. Prueba con otra.');return}
 if(S.cl)save();CAR.dir=d;try{await carDB('readwrite',o=>o.put(d,'dir'))}catch(e){}carLee(carVuelve,true)}
async function carPide(ir){let p='';try{p=await CAR.dir.requestPermission({mode:'readwrite'})}catch(e){}if(p!=='granted'){toast('Sin permiso no se puede usar la carpeta. Tu partida se guarda en este navegador.');return ir()}if(S.cl)save();carLee(ir)}
function carBaja(bb){if(!bb&&S.cl)save();const a=document.createElement('a'),d=new Date();a.href=URL.createObjectURL(new Blob([bb?archArma(viejas(localStorage),{},ARCHBB):archArma(archTextos(localStorage),CAR.extra)],{type:'application/json'}));a.download=`${bb?ARCHBB:ARCHJ}-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}
// Barro Bravo: se comparan sus personajes con los de Valdraz y se elige cada uno
function carViejas(){const bb=viejas(localStorage);if(S.cl)save();const l=archCompara(bb,personajes(localStorage),{},true);if(!l.length)return toast('Tus personajes de Barro Bravo ya están en Valdraz.');
 carElige(l,async tr=>{saveSuc=true;await carEscribe();tr.length?carUsa(tr,carVuelve):carVuelve()},carVuelve,{bb})}
const carHayBB=()=>Object.keys(viejas(localStorage)).length>0;
function carSube(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{let L;try{L=archLee(await i.files[0].text(),true)}catch(e){L={err:'roto'}}if(L.err)return toast({nuevo:'Ese archivo lo hizo otra versión del juego.'}[L.err]||'Ese archivo no es una partida de Valdraz.');if(S.cl)save();
  const l=archCompara(L.pjs,personajes(localStorage),{},true);if(!l.length)return toast(Object.keys(L.pjs).length?'Ese archivo es igual a lo que ya tienes.':'Ese archivo no tiene personajes.');
  carElige(l,async tr=>{saveSuc=true;await carEscribe();tr.length?carUsa(tr,carVuelve):carVuelve()},carVuelve)};i.click()}
Object.assign(DATA,{carsel:v=>{const[k,n]=v.split(':');carSel.s[k]=n==='1';carPinta();$('mbox').querySelector(`[data-carsel="${v}"]`).focus({preventScroll:true})},
 car:v=>({elige:carCarpeta,listo:carListo,luego:()=>carSel.luego(),baja:()=>carBaja(),sube:carSube,bbtrae:carViejas,bbbaja:()=>carBaja(true),conecta:()=>carPide(carVuelve),juega:()=>carPide(carVuelve),sin:carVuelve,compara:()=>{save();carLee(carVuelve)},
  deja:()=>ask('¿Dejar de usar la carpeta?','El archivo queda como está. Tus personajes siguen guardados en este navegador.','Dejar de usarla',()=>{carDB('readwrite',o=>o.delete('dir')).catch(()=>0);Object.assign(CAR,{e:'nada',dir:null,txt:null,extra:{}});refresh()}),
  mundo:()=>ask('¿Empezar un mapa nuevo?','Cambian los caminos, los lugares y los cofres, y tienes que explorarlo de nuevo. Conservas tu nivel, equipo, llaves, encargos y muñecos de barro. El mapa de ahora se pierde.','Mapa nuevo',()=>{CU=null;praRenueva(S);save();recarga()})})[v](),
 carrec:k=>{const n=archAntes(localStorage)[k],a=personajes(localStorage)[k];if(!n)return;ask(`¿Recuperar a ${esc(n.name)}?`,`${CLASE[k].n} de nivel ${n.lvl}, jugado ${carFecha(n.at)}. ${a?`Cambia de lugar con ${esc(a.name)}, de nivel ${a.lvl}, que también podrás recuperar.`:''}`,'Recuperar',()=>{save();if(!archRecupera(localStorage,k))return toast('No se pudo recuperar.');recarga()})}});
// ---------- Dónde se ve ----------
const carEntrada=()=>`${carHayBB()?'<p>Encontramos tus personajes de Barro Bravo en este navegador. Puedes traerlos con todo lo que tenían o empezar de cero.</p>':''}<p class="row">${carHayBB()?'<button class="hot" data-car="bbtrae">Traer mis personajes</button>':''}${carPuede()&&CAR.e!=='bien'?'<button data-car="elige">Traer mi carpeta de guardado</button>':''}<button data-car="sube">Cargar un archivo</button></p>`;
function carPanel(){const e=CAR.e,A=archAntes(localStorage),B=(v,t,h)=>`<button data-car="${v}"${h?' class="hot"':''}>${t}</button>`;
 return`<h3 class="gap">Tu mapa</h3><p>Este personaje conserva su mapa: lo explorado, los tótems encendidos y el lugar donde quedaste. Los cofres se llenan otra vez después de una hora de juego.</p><div class="row">${B('mundo','Empezar un mapa nuevo')}</div>
<h3 class="gap">Guardar en una carpeta</h3>${!carPuede()?'<p>Este navegador no puede guardar solo en una carpeta. Usa Chrome o Edge en la PC, o descarga una copia.</p>':e==='bien'?`<p>Todos tus personajes se guardan solos en <b>${carDonde()}</b>. ${CAR.at?`Última vez: ${carFecha(CAR.at)}.`:''}</p>`:e==='permiso'?`<p>Falta permiso para usar <b>${carDonde()}</b>.</p>`:e==='nada'?'<p>Elige una carpeta una sola vez y el juego guarda ahí a todos tus personajes mientras juegas. Para seguir en otra PC, usa una carpeta de OneDrive, Drive o Dropbox y elígela también allá.</p>':`<p><b>${carMotivo()}</b></p>`}
<div class="row">${!carPuede()?'':e==='nada'?B('elige','Elegir carpeta',1):(e==='permiso'?B('conecta','Volver a conectar',1):e==='bien'?'':B('compara',e==='choque'?'Comparar ahora':'Probar otra vez',1))+B('elige','Cambiar de carpeta')+B('deja','Dejar de usarla')}${B('baja','Descargar una copia')}${B('sube','Cargar un archivo')}<button data-pjs>Cambiar de personaje</button></div>
${Object.keys(A).length?`<h3 class="gap">Personajes reemplazados</h3><div class="row">${Object.values(A).map(s=>`<button data-carrec="${s.cl}">Recuperar a ${esc(s.name)}, ${CLASE[s.cl].n.toLowerCase()} de nivel ${s.lvl}</button>`).join('')}</div>`:''}
${carHayBB()?`<h3 class="gap">Partidas de Barro Bravo</h3><p>Siguen guardadas en este navegador, sin cambios. Puedes traer sus personajes o descargar una copia.</p><div class="row">${B('bbtrae','Traer personajes')}${B('bbbaja','Descargar copia de Barro Bravo')}</div>`:''}
<details><summary>Pasar un personaje con un código</summary><p>El código lleva solo el personaje con el que juegas. Cópialo y cárgalo en la otra PC.</p><textarea id="code" aria-label="Código de partida" spellcheck="false"></textarea><div class="row gap8"><button id="copy">Copiar mi código</button><button id="load">Cargar código</button></div><p id="msg" aria-live="polite"></p></details>`}
// ---------- Arranque y guardado solo ----------
async function carArranca(ir){if(!carPuede()){CAR.e='no';return ir()}let d=null,p='';try{d=await carPlazo(carDB('readonly',o=>o.get('dir')),1500);if(d)p=await d.queryPermission({mode:'readwrite'})}catch(e){}if(!d)return ir();CAR.dir=d;if(p==='granted')return carLee(ir);
 CAR.e='permiso';box(`<h2>Conecta tu carpeta</h2><p>El navegador pide permiso otra vez para usar <b>${esc(d.name)}</b>. Si te deja elegir, marca que lo permita en cada visita y no volverá a preguntar.</p><p class="row"><button class="hot" data-car="juega">Conectar y jugar</button><button data-car="sin">Jugar sin la carpeta</button></p>`)}
setInterval(()=>{if(saveSale||!S.cl)return;if(CU&&CU.campo&&!CU.over&&!cuPause&&!CU.pelea)save();carEscribe()},20000);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.cl&&CU){save();carEscribe()}});
addEventListener('pagehide',()=>{if(!S.cl||!CU||saveSale)return;if(CU.campo&&!CU.over)praderaCobra(S,CU);save()});
// Con el juego abierto dos veces, la pestaña vieja deja de guardar para no pisar a la nueva
addEventListener('storage',e=>{if(saveSale||!S.cl||e.key!==keyDe(S.cl)||!e.newValue)return;saveSale=true;cuPause=true;box('<h2>El juego se abrió en otra pestaña</h2><p>Aquí ya no se guarda nada, para no pisar tu partida.</p><p class="row"><button class="hot" id="otravez">Jugar aquí</button></p>');$('otravez').onclick=()=>location.reload()});
