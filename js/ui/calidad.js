'use strict';
// Calidad gráfica: niveles, ajuste automático y prueba de rendimiento. S.cal: 0 automática, 1 alta, 2 media, 3 baja.
const CALN=['Automática','Alta','Media','Baja'];
// tope: píxeles por punto de pantalla; som: lado del mapa de sombras; lejos: a qué distancia una figura pasa a su versión liviana; pasto: cuánto se dibuja; celda: detalle de las figuras cercanas (0 completo); post: resplandor y color final (0 sin él)
const CALQ=[null,{tope:2,som:1024,lejos:10.5,pasto:1,hoja:2,lamps:3,celda:0,post:2},{tope:1.25,som:1024,lejos:7.5,pasto:.6,hoja:1,lamps:3,celda:.014,post:1},{tope:.8,som:0,lejos:5,pasto:.35,hoja:1,lamps:1,celda:.02,post:0}];
let calNivel=1,calLento=0,calPrueba=null;
const calTope=()=>Math.min(devicePixelRatio||1,CALQ[calNivel].tope)/Math.min(2,devicePixelRatio||1);
function calPon(n){calNivel=clamp(n,1,3);calLento=0;dpi=calTope();avg=16;if(CV3)CV3.calidad(CALQ[calNivel]);size()}
// Distancia de la cámara, en porcentaje de la normal. Se elige en Partida o con la rueda del mouse
const CAMMIN=60,CAMMAX=130;let camT=0;
function camPon(v){v=clamp(Math.round(v),CAMMIN,CAMMAX);if(v===S.cam)return;S.cam=v;if(CV3)CV3.lejania(v/100);if($('camv'))$('camv').textContent=v+'%';clearTimeout(camT);camT=setTimeout(save,400)}
function calElige(v){S.cal=clamp(+v||0,0,3);save();calPon(S.cal||1);refresh()}
// Una vez por cuadro. Si el equipo no llega a unos 42 cuadros por segundo durante tres segundos seguidos, baja un nivel
function calCuadro(){if(calPrueba)return calMide();// una pausa larga es una pestaña oculta, no un equipo lento
 if(S.cal||gap<=0||gap>1500)return;const g=Math.min(gap,250);avg+=(g-avg)*.05;calLento=avg>24?calLento+g:0;if(calLento<3000)return;
 if(calNivel<3){calPon(calNivel+1);toast(`Bajé la calidad gráfica a ${CALN[calNivel].toLowerCase()} para que vaya fluido.`)}else if(dpi>.5){dpi=.5;calLento=0;avg=16;size()}}

// ---------- Prueba de rendimiento ----------
// Recorre los tres niveles en el lugar donde estés, con el juego en pausa, y arma un informe para copiar
function calMedir(){if(!CU||CU.over)return toast('Entra al mundo o a la cueva para medir.');if(clMenu)menuCierra();hideBox();cuPause=true;cuK={};cuM.down=false;calPrueba={n:0,t:0,l:[],out:[],de:calNivel,C:CU};cuAviso('Midiendo','Unos 15 segundos. No cambies de ventana.',15000);calPon(1)}
function calMide(){const P=calPrueba;if(CU!==P.C||document.hidden){calPrueba=null;CV3.mide(false);calPon(P.de);cuPause=false;$('cuaviso').hidden=true;return toast('La prueba se cortó.')}
 P.t+=gap;P.n++;if(!P.on&&(P.t<1200||P.n<20))return;if(!P.on){P.on=1;P.t=1200;P.l=[];CV3.mide(true)}P.l.push(gap);if(P.t<5000)return;
 const l=P.l.sort((a,b)=>a-b),i=CV3.info(),g=CV3.mide(false);P.out.push({n:calNivel,fps:1000/(l.reduce((a,b)=>a+b,0)/l.length),peor:l[Math.floor(l.length*.98)],gpu:g,ll:i.llamadas,tr:i.triangulos,w:$('gl').width,h:$('gl').height});
 P.t=P.n=P.on=0;if(calNivel<3)return calPon(calNivel+1);calPrueba=null;calPon(P.de);$('cuaviso').hidden=true;calInforme(P.out)}
function calInforme(o){const f=(x,d=1)=>x===null?'sin dato':x.toFixed(d),lu=CU.campo?CU.R[CU.room].n||'Pradera':CU.tema.n,tx=`Barro Bravo, ${lu}\n${CV3.placa()}\n`+o.map(r=>`${CALN[r.n]}: ${f(r.fps,0)} cuadros/s, peor cuadro ${f(r.peor)} ms, placa ${r.gpu===null?'sin dato':f(r.gpu)+' ms'}, ${r.w}x${r.h}, ${r.ll} llamadas, ${Math.round(r.tr/1000)} mil triángulos`).join('\n');
 const ok=o.find(r=>r.fps>=50);box(`<h2>Prueba de rendimiento</h2><p>${ok?`A tu equipo le sobra con la calidad <b>${CALN[ok.n].toLowerCase()}</b>.`:'Tu equipo anda justo: usa la calidad <b>baja</b>.'}</p><div class="scroll"><table><tr><th>Calidad</th><th>Cuadros por segundo</th><th>Peor cuadro</th><th>Trabajo de la placa</th></tr>${o.map(r=>`<tr><td>${CALN[r.n]}</td><td>${f(r.fps,0)}</td><td>${f(r.peor)} ms</td><td>${r.gpu===null?'sin dato':f(r.gpu)+' ms'}</td></tr>`).join('')}</table></div><textarea id="caltx" readonly aria-label="Informe" rows="5">${esc(tx)}</textarea><p class="row"><button class="hot" id="calcopia">Copiar informe</button><button id="cusigue">Seguir</button></p>`)}
function calPanel(){return`<h3 class="gap">Distancia de la cámara</h3><div class="row"><label>Cerca <input type="range" data-cam min="${CAMMIN}" max="${CAMMAX}" step="5" value="${S.cam}" aria-label="Distancia de la cámara"> Lejos</label><b id="camv">${S.cam}%</b></div><p>También puedes cambiarla mientras juegas, con la rueda del mouse. Más cerca va más fluido.</p><h3 class="gap">Calidad gráfica</h3><div class="row gap8">${CALN.map((n,i)=>`<button data-cal="${i}" ${(S.cal||0)===i?'class="on" aria-pressed="true"':'aria-pressed="false"'}>${n}</button>`).join('')}<button id="calmedir">Medir rendimiento</button></div><p>${S.cal?'Fija: no cambia aunque vaya lento.':`Ahora usa la ${CALN[calNivel].toLowerCase()}. Baja sola si el juego va lento.`}</p>`}
function calCopia(){const t=$('caltx');t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).catch(()=>document.execCommand('copy')).then(()=>toast('Informe copiado.'))}
