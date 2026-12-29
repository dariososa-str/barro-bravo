'use strict';
// Ventanas: subir de nivel, avisos y objetos destacados.
let opts=null,rolled=false;
const box=h=>{$('mbox').innerHTML=h;$('modal').hidden=false;$('modal').scrollTop=0;drawIcons($('mbox'));const b=$('mbox').querySelector('.hot:not(:disabled),button:not(:disabled)');if(b)b.focus({preventScroll:true})};
const hideBox=()=>{$('modal').hidden=true;$('modal').classList.remove('elige')};
function ask(t,d,yes,fn){box(`<h2>${t}</h2><p>${d}</p><div class="row"><button id="yes" class="hot">${yes}</button><button id="no">Cancelar</button></div>`);$('no').onclick=hideBox;$('yes').onclick=()=>{hideBox();fn()};$('no').focus()}
const note=t=>{if($('msg'))$('msg').textContent=t};
function levelUp(){opts=opts||choices(S);const l=S.lvl-S.pend+1,h=hechDe(S.cl)[HNIV.indexOf(l)];
 box(`<h2>Subiste al nivel ${l}</h2>${l>1&&h?`<p class="pow">Aprendes un hechizo nuevo: ${HECH[h].n}.</p>`:''}<p>Todos tus atributos ganan 1 punto. Elige además una mejora${S.pend>1?` (te quedan ${S.pend})`:''}.</p><div class="grid">${opts.map((c,i)=>`<button data-pick="${i}">${c.hz?ico(c.hz):''}<small>${c.h}</small><b>${c.n}</b><span>${c.d}</span></button>`).join('')}</div><p class="row"><button id="reroll" ${rolled||S.gold<rrCost(S)?'disabled':''}>${rolled?'Ya cambiaste estas opciones':`Ver otras por ${fmt(rrCost(S))} monedas`}</button>${S.pend>3?'<button id="autopick">Elegir todas por mí</button>':''}</p>`)}
// Al terminar de elegir se vuelve al juego. Sin partida en curso, es porque se estaba por bajar a una cueva
function subeFin(){opts=null;rolled=false;hideBox();if(CU)praderaSube();else{save();cuevaAbre()}}
// ---------- Avisos ----------
const tq=[];const toast=t=>{tq.push(t);if(tq.length>4)tq.splice(1,1);if(tq.length===1)showT()};
function showT(){const d=$('toast');d.hidden=!tq.length;if(!tq.length)return;d.textContent=tq[0];setTimeout(()=>{tq.shift();showT()},tq.length>1?1800:3000)}
const misVistas=new WeakSet();
function award(){for(const m of S.mis)if(m.p>=m.g&&!misVistas.has(m)){misVistas.add(m);toast(`Misión cumplida: ${MIS[m.k][0].toLowerCase()}. Cóbrala en el Campamento.`)}const n=checkAch(S);if(n.length){toast(`Logro: ${n.map(k=>ACH[k][0]).join(', ')}. Ganas ${n.length} ${n.length>1?'huesos':'hueso'}.`);[440,660,990].forEach((x,i)=>setTimeout(()=>snd(x,.2,'triangle',.1,x),i*120));save()}}
function reveal(t){box(`<div class="reveal"><small>Objeto legendario</small><div class="halo"><canvas data-ic="${t.i}"></canvas></div><h2>${iname(t)}</h2><p>${kinds(t.s)[t.k][0]}, nivel ${t.l}</p><p class="pow">${LEG[t.p].d}</p><div class="row mid"><button class="hot" data-wearnow="${t.i}">Ponérmelo</button><button id="shut">Seguir</button></div></div>`);
 [262,392,523,784,1046].forEach((x,i)=>setTimeout(()=>snd(x,.5,'triangle',.1,x),i*110));cheer(.4)}
const lootTxt=L=>[L.gold&&`${fmt(L.gold)} monedas`,L.xp&&`${fmt(L.xp)} de experiencia`,L.bones&&`${L.bones} ${L.bones>1?'huesos':'hueso'}`,L.items.length&&`${L.items.length} ${L.items.length>1?'objetos':'objeto'}`,L.joyas&&`${L.joyas} ${L.joyas>1?'joyas':'joya'}`,L.guard.some(n=>n)&&'Joya del Guardián'].filter(Boolean).join(', ')||'vacío';
