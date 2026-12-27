'use strict';
// Cueva Honda: controles (teclado, ratón y táctil), marcador, mapa y avisos. Las reglas están en cueva.js.
let CU=null,CV3=null,cuK={},cuM={x:0,y:0,on:false,down:false,used:false},cuT=null,cuTap={},cuHit=0,cuAcc=0,cuPause=false,cuTxt=[],cuMsg=0,cuSkill=null,cuProf=null,cuVuelve=false;
const cuTouch=matchMedia('(pointer:coarse)').matches;
const CUTIP=Object.fromEntries(Object.keys(BICHO).map(k=>[k,BICHO[k].t]));
function cuevaPanel(){const m=cueMax(S);cuProf=clamp(cuProf||m,1,m);
 return`<h2>La Cueva Honda</h2><p>Aquí peleas tú. Recorre la cueva a pie, rompe todo, encuentra la llave y vence al Tragabarro. Cada entrada es un mapa distinto, con cofres, trampas, altares y un secreto detrás de una pared rajada.</p>
<div class="row"><span>Profundidad</span><button id="cumenos" ${dis(cuProf<2)} aria-label="Menos profundidad">−</button><b class="big danv">${cuProf}</b><button id="cumas" ${dis(cuProf>=m)} aria-label="Más profundidad">+</button><span>Monstruos de nivel ${cueNivel(S,cuProf)}. ${m<CUEMAX?`Vence al jefe en la ${m} para abrir la ${m+1}.`:''}</span></div>
<p><button class="hot" data-cueva="1" ${dis(busy)}>Entrar a la cueva</button></p>
<h3>Controles</h3><ul class="tips"><li><b>Moverte:</b> W A S D o flechas.</li><li><b>Pegar:</b> clic o J. El tercer golpe seguido es más fuerte.</li><li><b>Rodar:</b> Espacio. Atraviesa ataques y gasta aliento.</li><li><b>Habilidades:</b> 1 a 4, las que tengas equipadas. <b>Furia:</b> F. <b>Caldo:</b> Q. <b>Pausa:</b> Escape.</li><li>En el celular aparecen una palanca y botones.</li></ul>
<h3>Lo que cuenta de tu luchador</h3><p>Tu nivel, equipo, habilidades equipadas, mascota y los números de tus talentos valen aquí. Los efectos especiales de legendarios y talentos, por ahora, solo funcionan en la arena.</p>`}
function cuevaAbre(){
 if(CU||busy)return;if(S.pend)return levelUp();if(!on3())return toast('La cueva necesita el modo 3D. Actívalo en Partida.');
 if(!clase3D())return;if(!CV3)CV3=makeCueva3D(D3.kit);S.chain=false;save();cuEntra(cuevaNueva(S,cuProf||cueMax(S)));cuAviso('La Cueva Honda',`Profundidad ${CU.d}`)}
// Pasa la pantalla al modo acción, para la cueva o la Pradera
function cuEntra(C){CU=C;busy=true;cuK={};cuTap={};cuTxt=[];cuPause=false;cuHit=0;cuAcc=0;cuM.down=false;cuM.used=false;cuT=null;hideBox();music();
 document.body.classList.add('encueva');$('cue').hidden=false;scrollTo(0,0);size();CV3.build(CU);cuBotones();cuHud(true);cuMapa();if(document.activeElement)document.activeElement.blur()}
function cuevaSale(why){
 const C=CU;if(!C)return;const o=cuevaCierra(S,C,why);CU=null;busy=false;cuPause=false;$('cue').hidden=true;if(MU)MU.boss(false);foe=null;size();setup();save();view();topUI();acts();
 const min=Math.floor(o.t/60),seg=String(Math.floor(o.t%60)).padStart(2,'0');
 box(`<h2>${why==='fin'?'¡El Tragabarro cayó!':why==='salida'?'De vuelta a la luz':'La cueva te ganó'}</h2><p>${why==='caida'?`${cap1(CUTIP[C.ult]||'Rodar atraviesa cualquier ataque: guarda aliento.')} Conservas el 60% de las monedas, el 80% de la experiencia y la mitad de los objetos.`:`Venciste a ${o.kills} monstruos en ${min}:${seg}.`}${o.nueva?` <b>Se abre la profundidad ${C.d+1}.</b>`:''}</p>
 <div class="st">${[['Monedas',o.gold],['Experiencia',o.xp],['Huesos',o.bones],['Monstruos',o.kills]].filter(x=>x[1]).map(([a,b])=>`<div><b>${a==='Monstruos'?'':'+'}${fmt(b)}</b>${a}</div>`).join('')}</div>${o.items.length?`<div class="grid">${o.items.map(t=>card(t,`<button data-wearnow="${t.i}" data-stay="1">Ponérmelo</button>`,1)).join('')}</div>`:''}${o.sold?`<p>${o.sold} ${o.sold>1?'objetos no entraban y se vendieron':'objeto no entraba y se vendió'}.</p>`:''}<p class="row"><button class="hot" id="cuotra">${why==='fin'&&o.nueva?'Bajar más':'Entrar otra vez'}</button>${cuVuelve?'<button id="pravuelve">Salir a la Pradera</button>':'<button id="pravuelve">Salir a la Pradera</button>'}</p>`);cuProf=null;award()}
function cuevaPausa(){if(!CU||CU.over||CU.pick||!$('modal').hidden)return;if(CU.campo)return praderaPausa();cuPause=true;cuK={};cuM.down=false;box(`<h2>Pausa</h2><p><b>Morral:</b> ${lootTxt({...CU.loot,eggs:0,ash:0})}.</p>${CU.dones.length?`<ul class="tips">${CU.dones.map(k=>`<li><b>${DONES[k].n}.</b> ${DONES[k].d}</li>`).join('')}</ul>`:''}<p class="fine">Si sales ahora te llevas todo el morral, pero pierdes el cofre del jefe. Si cierras la página, este viaje se pierde.</p><p class="row"><button class="hot" id="cusigue">Seguir</button><button id="cusalir">Salir de la cueva</button></p>`)}
function cuevaSigue(){hideBox();cuPause=false;cuK={}}
const cuAviso=(t,d='',ms=2300)=>{const b=$('cuaviso');b.innerHTML=`<b>${t}</b>${d?`<span>${d}</span>`:''}`;b.hidden=false;b.style.animation='none';b.offsetWidth;b.style.animation='';clearTimeout(cuMsg);cuMsg=setTimeout(()=>b.hidden=true,ms)};
const cuSay=(x,z,t,col,s=22,y=1.7)=>{if(cuTxt.length>40)cuTxt.shift();cuTxt.push({x:x+(Math.random()-.5)*.7,z,y,t,col,s,l:1})};

// ---------- Marcador ----------
function cuBotones(){const h=CU.h.f,b=(id,t,k,c='')=>`<button data-cu="${id}" class="${c}"><span>${t}</span>${cuTouch?'':`<small>${k}</small>`}<i></i></button>`;
 $('cubot').innerHTML=h.eq.map((k,i)=>`<button data-cu="h:${k}" aria-label="${(HECH[k]||SK[k]).n}" title="${(HECH[k]||SK[k]).n}">${ico(k)}${cuTouch?'':`<small>${i+1}</small>`}<i></i></button>`).join('')+b('caldo','Caldo','Q','txt')+b('furia','Furia','F','txt fur')+b('rueda','Rodar','Espacio','txt')+(cuTouch?b('golpe','Pegar','','txt gol'):'')+(CU.campo?b('usar','Hablar','E','txt usa'):'')}
function cuHud(){if(CU.campo)praderaHud();const C=CU,h=C.h,set=(i,p,v)=>{const e=$(i);if(e.dataset.v!==String(v)){e.dataset.v=v;e.style[p]=v}},txt=(i,v)=>{if($(i).textContent!==v)$(i).textContent=v};
 set('cuhp','width',Math.max(0,h.hp/h.max*100)+'%');set('cush','width',Math.min(100,h.sh/h.max*100)+'%');txt('cuvida',`${fmt(h.hp)}/${fmt(h.max)}`);txt('cunom',S.name);
 const a=[0,1,2].map(i=>`<i style="--f:${Math.round(clamp(h.air-i,0,1)*20)*5}%"></i>`).join('');if($('cuair').dataset.v!==a){$('cuair').dataset.v=a;$('cuair').innerHTML=a}
 const l=C.loot,x=C.campo?`<span>${fmt(S.gold+l.gold)} monedas</span><span>Nivel ${S.lvl}</span>`:`<span>${fmt(l.gold)} monedas</span><span>${l.items.length} ${l.items.length===1?'objeto':'objetos'}</span>${C.key?'<span class="kk">Tienes la llave</span>':''}`;if($('cubol').dataset.v!==x){$('cubol').dataset.v=x;$('cubol').innerHTML=x}
 const dn=C.campo?praderaLista():C.dones.map(k=>`<i style="background:${DONES[k].c}" title="${DONES[k].d}">${DONES[k].n}</i>`).join('');if($('cudon').dataset.v!==dn){$('cudon').dataset.v=dn;$('cudon').innerHTML=dn}
 for(const b of $('cubot').children){const k=b.dataset.cu;let p=0,off=false;if(k.startsWith('h:')){const q=k.slice(2);p=(h.cd[q]||0)/(HECH[q]?HECH[q].cd:SK[q].cd*1.15);off=p>0}else if(k==='caldo'){off=!h.caldo;b.firstChild.textContent=`Caldo ${h.caldo}`}else if(k==='furia'){p=1-h.rage/100;off=h.rage<100}else if(k==='rueda')off=h.air<1;b.classList.toggle('no',off);b.classList.toggle('ya',k==='furia'&&!off);b.lastChild.style.height=Math.min(100,p*100)+'%'}
 const B=C.mon.find(m=>m.hp>0&&BICHO[m.k].big&&m.st!=='duerme'&&m.room===C.room),bb=$('cujefe');bb.hidden=!B;if(B){txt('cujn',BICHO[B.k].n);set('cujh','width',B.hp/B.max*100+'%')}
 $('cue').classList.toggle('mal',h.hp>0&&h.hp<h.max*.3)}
// Mapa: solo se dibuja lo que viste, y las salas vecinas como un signo de pregunta
function cuMapa(){if(CU.campo)return praderaMapa();const C=CU,c=$('cumap'),x=c.getContext('2d'),n=c.width/CLADO;x.clearRect(0,0,c.width,c.height);const see=r=>r.seen||r.nb.some(j=>C.R[j].seen&&!C.E.some(e=>e.k==='rajada'&&(e.a===r.i&&e.b===j||e.b===r.i&&e.a===j)&&C.doors.some(d=>d.k==='rajada'&&d.shut)));
 const P=r=>[(r.sx+.5)*n,(r.sy+.5)*n];x.lineWidth=n*.2;for(const e of C.E){const a=C.R[e.a],b=C.R[e.b];if(!(a.seen||b.seen)||e.k==='rajada'&&C.doors.some(d=>d.k==='rajada'&&d.shut))continue;x.strokeStyle=e.k==='llave'?'#ffd447':'#7fa3a3';x.beginPath();x.moveTo(...P(a));x.lineTo(...P(b));x.stroke()}
 x.textAlign='center';x.textBaseline='middle';x.font=`${n*.42}px "Lilita One",sans-serif`;for(const r of C.R)if(see(r)){const[a,b]=P(r),s=n*.36,cur=r.i===C.room;x.fillStyle=!r.seen?'#2f5557':r.k==='jefe'?'#d81b60':r.done?'#8fd1c6':'#f0a35c';x.beginPath();x.rect(a-s,b-s,s*2,s*2);x.fill();if(cur){x.strokeStyle='#ffd447';x.lineWidth=n*.1;x.stroke()}
  x.fillStyle=r.seen?'#07302f':'#d5eee8';const t=!r.seen?(r.k==='jefe'?'!':'?'):r.k==='santuario'&&C.props.some(p=>p.room===r.i&&p.k==='altar'&&!p.used)?'A':C.props.some(p=>p.room===r.i&&p.k==='cofre'&&!p.used)?'C':'';if(t)x.fillText(t,a,b+1)}}

// ---------- Sucesos: sonido, partículas y textos ----------
const SANGRE=Object.fromEntries(Object.keys(BICHO).map(k=>[k,BICHO[k].col]));
const CUEV={
 zas:e=>noise(e.pesado?700:1500,.12,.14,'bandpass'),
 golpe:e=>{const m=CU.mon.find(m=>m.i===e.i);cuSay(e.x,e.z,e.block?`${fmt(e.n)} ¡Tac!`:fmt(e.n)+(e.cr?'!':''),e.block?'#b8d6dd':e.cr?'#ffd447':'#fff',e.cr?34:23,e.h);CV3.burst(e.x,e.z,e.block?'#d9e6dc':m?SANGRE[m.k]:'#fff',e.cr?12:6,e.cr?5:3.4);if(!e.fijo){thud(e.cr?1.3:1,e.cr);CV3.shake(e.cr?.3:.12);cuHit=Math.max(cuHit,e.cr?75:32)}},
 quema:e=>{cuSay(e.x,e.z,fmt(e.n),'#ff9d4a',17);CV3.burst(e.x,e.z,['#ff7a1f','#ffd447'],3,2.4)},
 muere:e=>{CV3.burst(e.x,e.z,SANGRE[e.k],e.big?46:18,e.big?8:5.5,.7,e.big?.17:.11);CV3.wave(e.x,e.z,e.big?4:1.6,'#ffe2b8');noise(e.big?160:380,e.big?.7:.22,.45);snd(e.big?90:240,.2,'square',.07,60);CV3.shake(e.big?.7:.16)},
 duele:e=>{CU.ult=(CU.mon.filter(m=>m.hp>0).sort((a,b)=>near(a,CU.h)-near(b,CU.h))[0]||{}).k;cuSay(e.x,e.z,'-'+fmt(e.n),'#ff6b8a',30,2);CV3.burst(e.x,e.z,'#e0244f',9);CV3.shake(.45);thud(1.3,1);cuHit=Math.max(cuHit,60);const f=$('cuflash');f.style.animation='none';f.offsetWidth;f.style.animation='cudolor .4s';if(navigator.vibrate&&cuTouch)navigator.vibrate(40)},
 cura:e=>{if(e.n>=CU.h.max*.03)cuSay(e.x,e.z,'+'+fmt(e.n),'#8ff0a4',22,2)},caldo:()=>{snd(500,.25,'sine',.12,900);CV3.wave(CU.h.x,CU.h.z,1.8,'#8ff0a4')},
 esquiva:e=>cuSay(e.x,e.z,'Esquiva','#bfe6ff',22,2),chispa:e=>{cuSay(e.x,e.z,'¡De pie!','#ffd447',34,2);CV3.wave(e.x,e.z,4,'#ffd447')},
 rueda:e=>{noise(420,.2,.22);CV3.burst(e.x,e.z,'#c9a27a',5,2.6,.1)},furia:e=>{CV3.wave(e.x,e.z,5.4,'#ff3d86');CV3.light(e.x,e.z,'#ff3d86',5);CV3.shake(.8);snd(110,.7,'sawtooth',.16,300);noise(200,.8,.5);track(S,'ulti')},
 habil:e=>{cuSay(e.x,e.z,SK[e.k].n,'#ffe27a',24,2.5);snd(330,.2,'triangle',.12,620);track(S,'skill')},onda:e=>{CV3.wave(e.x,e.z,e.r,'#ffd447');CV3.shake(.3);noise(260,.35,.35)},rayo:e=>{CV3.ray(e.x,e.z,e.x2,e.z2);snd(1400,.12,'sawtooth',.05,300)},
 rompe:e=>{CV3.burst(e.x,e.z,['#c96a3f','#b5764a','#f1e7cc'],12,4,.4);noise(2200,.18,.3,'highpass')},pared:e=>{CV3.burst(e.x,e.z,'#8a6f78',14,4,1);CV3.shake(.3);noise(240,.3,.5)},secreto:e=>{CV3.burst(e.x,e.z,'#8a6f78',40,6,1,.2);cuAviso('Un pasadizo secreto');[523,659,784,1046].forEach((x,i)=>setTimeout(()=>snd(x,.2,'triangle',.1,x),i*90));cuMapa()},
 cierra:()=>{noise(150,.4,.5);snd(120,.25,'square',.08,70);CV3.shake(.25);const l=[...new Set(CU.mon.filter(m=>m.room===CU.room&&CUTIP[m.k]&&!(S.tip['c'+m.k])).map(m=>m.k))][0];if(l){S.tip['c'+l]=1;cuAviso(BICHO[l].n,CUTIP[l],4600)}cuMapa()},
 jefe:()=>{if(MU)MU.boss(true);const k=CU.campo?'mamut':'sapo';cuAviso(BICHO[k].n,CUTIP[k],4200);noise(90,1.4,.7);snd(70,1.2,'sawtooth',.16,45);CV3.shake(1);cuMapa()},rabia:e=>{cuAviso(`¡${CU.campo?BICHO.mamut.n:'El Tragabarro'} se enfurece!`);CV3.wave(e.x,e.z,7,'#ff2f4f');CV3.shake(1);snd(60,1,'sawtooth',.18,130)},
 jefeCae:()=>{if(MU)MU.boss(false);cuHit=420;CV3.shake(1.4);cheer(.5);cuAviso('¡Victoria!',CU.campo?'Cuéntaselo a la Abuela Greda.':'Abre el cofre y sal por el portal.',4200);[262,392,523,784].forEach((x,i)=>setTimeout(()=>snd(x,.5,'triangle',.12,x),i*130))},
 oleada:()=>{cuAviso('¡Vienen más!','',1500);snd(180,.4,'sawtooth',.09,320)},limpia:()=>{cuAviso(CU.campo?'Lugar despejado':'Sala limpia','',1400);[523,784].forEach((x,i)=>setTimeout(()=>snd(x,.2,'triangle',.1,x),i*100));cuMapa()},sala:e=>{if(CU.campo)praderaLugar(e.room);cuMapa()},
 abre:e=>{cuAviso('La puerta del jefe está abierta');CV3.wave(e.x,e.z,3,'#ffd447');snd(200,.5,'square',.09,90)},cerrada:()=>{cuAviso('Está cerrada','Busca al guardián de piedra: él tiene la llave.',3400);snd(160,.15,'square',.07,120)},
 mimo:e=>{cuAviso('¡El cofre muerde!');CV3.shake(.5);snd(300,.4,'sawtooth',.14,80)},cofre:e=>{CV3.burst(e.x,e.z,['#ffd447','#fff6cf'],26,5,.8);CV3.light(e.x,e.z,'#ffd447',4);[392,523,659,784].forEach((x,i)=>setTimeout(()=>snd(x,.22,'triangle',.11,x),i*80));cuMapa()},
 toma:e=>{if(e.k==='moneda')snd(980+Math.random()*200,.06,'sine',.06,1500);else if(e.k==='carne')snd(420,.15,'sine',.1,700);else if(e.k==='recurso'){const[n,c]=REC[e.n],r=e.n[0]==='r';cuSay(e.x,e.z,(r?'¡':'+1 ')+n+(r?'!':''),c,r?24:16,1.8);snd(r?880:620,r?.3:.08,'triangle',.08,r?1500:800)}else if(e.k==='llave'){cuAviso('Tienes la llave','La puerta del jefe es el camino amarillo del mapa.',3600);[659,880,1318].forEach((x,i)=>setTimeout(()=>snd(x,.2,'triangle',.11,x),i*90))}else{cuSay(e.x,e.z,iname(e.n),['#fff','#8fe39b','#8cc4ff','#e0a3ff','#ffb35c'][e.n.r],22,2.2);snd(700,.2,'triangle',.1,1100)}},
 revienta:e=>{if(e.fuego){for(let i=1;i<7;i++)CV3.burst(e.x+Math.sin(e.a)*i*1.05,e.z+Math.cos(e.a)*i*1.05,['#ff7a1f','#ffd447'],7,3.6,.8);noise(420,.4,.35)}if(e.k==='circ'){CV3.wave(e.x,e.z,e.r,'#ff6b4a');CV3.burst(e.x,e.z,e.roca?['#8f877b','#6d675e']:'#c9a27a',e.roca?9:12,4,.2);if(e.r>1.9)CV3.shake(.45);noise(e.roca?300:170,.3,.35)}},temblor:e=>{if(e.chico){CV3.burst(e.x,e.z,['#8a6a4a','#b5906a'],18,5);CV3.shake(.3);return noise(140,.3,.4)}CV3.wave(e.x,e.z,4.4,'#ffe2b8');CV3.shake(.95);noise(90,.6,.7)},choca:e=>{CV3.burst(e.x,e.z,'#d9e6dc',12);CV3.shake(.35);cuSay(e.x,e.z,'¡Mareado!','#ffd447',22);noise(260,.25,.5)},
 cava:e=>{CV3.burst(e.x,e.z,['#8a6a4a','#b5906a'],16,4.5,.7);noise(220,.35,.3)},esfuma:e=>{CV3.burst(e.x,e.z,['#c79bff','#7fe0ff'],12,3.4);snd(900,.16,'sine',.06,300)},grito:e=>{CV3.wave(e.x,e.z,6,'#8fe39b');snd(320,.5,'sawtooth',.07,520)},revive:e=>{CV3.burst(e.x,e.z,['#7fffb0','#4a6a5e'],16,4);cuSay(e.x,e.z,'¡Se levanta!','#9affc0',22);snd(140,.4,'triangle',.1,300)},
 escupe:()=>snd(260,.14,'square',.06,520),plaf:e=>CV3.burst(e.x,e.z,'#9be04a',5,2.4,.6),croa:()=>snd(85,.4,'sawtooth',.13,55),mascota:()=>{snd(620,.08,'triangle',.05,820);track(S,'pet')},
 elige:()=>{const C=CU;cuK={};cuM.down=false;setTimeout(()=>{if(CU!==C||!C.pick)return;box(`<h2>Elige un don</h2><p>Dura hasta que salgas de la cueva.</p><div class="grid">${C.pick.map((k,i)=>`<button data-cudon="${k}" class="node" style="--c:${DONES[k].c}"><b>${DONES[k].n}</b><span>${DONES[k].d}</span></button>`).join('')}</div>`)},220)},
 fin:e=>{const C=CU;if(e.why==='caida'){cuAviso('Caíste');snd(200,1,'sawtooth',.12,50)}setTimeout(()=>{if(CU!==C)return;if(C.campo){const n=praderaRevive(S,C);cuAviso('Te rescataron',`Despiertas en ${n}. No perdiste nada.`,4200)}else cuevaSale(e.why)},e.why==='caida'?1500:250)}};

// ---------- Cuadro ----------
function cuEntrada(){const k=cuK,I={x:(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0),z:(k.s||k.arrowdown?1:0)-(k.w||k.arrowup?1:0),golpe:!!(k.j||cuM.down||cuTap.gol),rueda:!!cuTap.rueda,furia:!!cuTap.furia,caldo:!!cuTap.caldo,hab:cuTap.hab||null,aim:null};
 if(cuT){I.x=cuT.x;I.z=cuT.z}if(cuM.mv){const[x,z]=CV3.ground(cuM.x,cuM.y);I.pun={x,z}}if(cuM.used&&cuM.down){const[x,z]=CV3.ground(cuM.x,cuM.y);I.aim=Math.atan2(x-CU.h.x,z-CU.h.z)}return I}
function cuevaCuadro(now,raw){
 const C=CU,quiet=cuPause||!!C.pick||document.hidden||C.campo&&!$('modal').hidden;let dt=0;if(!quiet){let k=1;if(cuHit>0){cuHit-=raw;k=C.R[C.room].k==='jefe'&&cuHit>120?.25:.12}dt=raw/1000*k;if(calm)dt=raw/1000;
  cuAcc=Math.min(.1,cuAcc+dt);while(cuAcc>=1/90&&!C.over&&!C.pick){const s=Math.min(cuAcc,1/60);C.campo?praderaPaso(S,C,cuEntrada(),s):cuevaPaso(C,cuEntrada(),s);cuAcc-=s;for(const q in cuTap)if(q!=='gol')delete cuTap[q]}}
 const ev=C.ev;C.ev=[];for(const e of ev)if(CUEV[e.t])CUEV[e.t](e);if(C.campo)praderaCuadro(raw,quiet);if(CU!==C)return;
 const room=C.room;if(room!==C.vr){C.vr=room;cuMapa()}
 CV3.frame(C,{raw,dt,now,calm});cuHud();
 const w=cv.width,h=cv.height,z=h/760*Math.max(1,Math.min(1.35,w/h));cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,w,h);cx.textAlign='center';cx.lineJoin='round';
 if(!quiet)cuTxt=cuTxt.filter(t=>(t.l-=raw/850)>0);for(const t of cuTxt){const[a,b]=CV3.project(t.x,t.y+(1-t.l)*1.1,t.z),s=t.s*z*(1+Math.max(0,t.l-.85)*3);cx.globalAlpha=Math.min(1,t.l*2.6);cx.font=`${s}px "Lilita One",sans-serif`;cx.lineWidth=5*z;cx.strokeStyle='#1a0f1c';cx.strokeText(t.t,a*w,b*h);cx.fillStyle=t.col;cx.fillText(t.t,a*w,b*h)}cx.globalAlpha=1;
 // barritas de vida de los heridos
 for(const m of C.mon)if(m.hp>0&&m.hp<m.max&&!BICHO[m.k].big&&m.st!=='bajo'){const[a,b]=CV3.project(m.x,CV3.alto(m.k)+.25+(m.y||0),m.z),l=44*z;cx.fillStyle='#1a0f1c';cx.fillRect(a*w-l/2-2,b*h-2,l+4,8*z);cx.fillStyle='#ff5a7a';cx.fillRect(a*w-l/2,b*h,l*m.hp/m.max,8*z-4)}
 if(gap>0&&gap<200)avg+=(gap-avg)*.02;if(avg>30&&dpi>.5){dpi=dpi>.75?.75:.5;D3.lower();avg=18;size()}}

// ---------- Entradas ----------
const cuPulsa=k=>{if(k==='usar')praderaToca();else if(k.startsWith('h:'))cuTap.hab=k.slice(2);else if(k==='golpe')cuTap.gol=true;else cuTap[k]=true};
addEventListener('keydown',e=>{if(!CU||clMenu||e.ctrlKey||e.altKey||e.metaKey)return;const k=e.key.toLowerCase();
 if(!$('modal').hidden){if(CU.pick&&/^[1-3]$/.test(k)){const b=$('mbox').querySelectorAll('[data-cudon]')[k-1];if(b)b.click()}else if(k==='escape'&&cuPause)cuevaSigue();else if(CU.campo&&(k==='escape'||k==='e')&&!e.repeat){const b=$('prano')||$('shut')||$('close')||$('no');if(b)b.click()}return}
 if(k==='escape'||k==='p'){e.preventDefault();return cuevaPausa()}
 if(/^(w|a|s|d|j|arrow\w+)$/.test(k)){cuK[k]=true;if(k==='j')cuM.used=cuM.mv=false;e.preventDefault()}else if(!e.repeat){if(k===' ')cuTap.rueda=true;else if(k==='f')cuTap.furia=true;else if(k==='q')cuTap.caldo=true;else if(k==='e'&&CU.campo){praderaToca();e.preventDefault()}else if(/^[1-6]$/.test(k)&&CU.h.f.eq[k-1])cuTap.hab=CU.h.f.eq[k-1]}if(k===' ')e.preventDefault()});
addEventListener('keyup',e=>{delete cuK[e.key.toLowerCase()]});addEventListener('blur',()=>{cuK={};cuM.down=false;if(CU&&!CU.over&&!CU.pick&&!cuPause&&$('modal').hidden)cuevaPausa()});
const cuPos=e=>{const r=cv.getBoundingClientRect();cuM.x=(e.clientX-r.left)/r.width;cuM.y=(e.clientY-r.top)/r.height};
$('cue').addEventListener('pointerdown',e=>{if(!CU)return;const b=e.target.closest('[data-cu]');if(b){e.preventDefault();b.setPointerCapture(e.pointerId);b.dataset.hold='1';return cuPulsa(b.dataset.cu)}if(e.target.closest('button'))return;e.preventDefault();
 if(e.pointerType==='mouse'){if(e.button===0){cuPos(e);cuM.down=cuM.used=true}else if(e.button===2)cuTap.rueda=true}else if(!cuT){cuT={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,z:0};const s=$('custick');s.hidden=false;s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.firstChild.style.transform=''}});
addEventListener('pointermove',e=>{if(!CU)return;if(e.pointerType==='mouse'){cuPos(e);cuM.mv=true}else if(cuT&&e.pointerId===cuT.id){let x=e.clientX-cuT.ox,y=e.clientY-cuT.oy;const l=Math.hypot(x,y),m=46;if(l>m){x*=m/l;y*=m/l}cuT.x=x/m;cuT.z=y/m;$('custick').firstChild.style.transform=`translate(${x}px,${y}px)`}});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerType==='mouse')cuM.down=false;delete cuTap.gol;if(cuT&&e.pointerId===cuT.id){cuT=null;$('custick').hidden=true}});
$('cue').addEventListener('contextmenu',e=>e.preventDefault());
