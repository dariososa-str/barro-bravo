'use strict';
// Acciones de los botones, teclado y arranque. Cada acción valida antes de cambiar la partida.
const bagOf=i=>S.bag.find(t=>t.i===+i),goTab=k=>{tab=k;try{history.replaceState(null,'','#'+k)}catch(e){}view()};
const DATA={
 pick:i=>{if(!opts||!opts[i])return;take(S,opts[i]);opts=null;rolled=false;save();view();topUI();if(S.pend)levelUp();else{hideBox();after()}},
 enc:i=>pickEnc(+i),resp:r=>{if(answer)answer(r)},
 grp:g=>{const l=GRP[g][1];goTab(l.find(badge)||l[0]);document.querySelector(`[data-grp=${g}]`).focus({preventScroll:true})},
 tab:k=>{if(document.activeElement)document.activeElement.blur();goTab(k);document.querySelector(`[data-tab=${k}]`).focus({preventScroll:true})},
 act:k=>{F[0].queue=F[0].queue===k?null:k;acts()},brew:k=>{F[0].brew=F[0].brew===k?null:k;acts()},
 look:v=>{const[k,i]=v.split(':');S[k]=+i;refresh()},ia:k=>{S.ia=k;refresh()},
 sk:k=>{const i=S.eq.indexOf(k);if(i<0){if(S.eq.length<4&&S.sk[k])S.eq.push(k)}else S.eq.splice(i,1);refresh()},
 tree:k=>{seeClan=k;view()},tal:v=>{const[c,k]=v.split('.');if(learnTal(S,c,k)){snd(420,.2,'triangle',.12,840);award();refresh()}},
 clan:k=>{const go=()=>{if(S.clan&&!spend(S,CLANCOST,'bones'))return;S.clan=k;S.tal={};seeClan=null;toast(`Ahora eres del ${CLAN[k].n}.`);cheer(.4);award();refresh()};go()},
 lead:k=>{S.pet=S.pet===k?null:k;refresh()},feed:k=>{const p=S.pets[k];if(p.l<PETMAX&&spend(S,petCost(k,p))){p.l++;snd(500,.15,'sine',.1,900);refresh()}},rank:k=>{if(rankPet(S,k)){toast(`${PETS[k].n} ahora es ${PRAR[S.pets[k].r][0].toLowerCase()}.`);cheer(.3);award();refresh()}},
 evo:v=>{const[k,s]=v.split(':');if(evolvePet(S,k,s)){toast(`${PETS[k].n}: ${PETS[k].sp[s][0]}.`);[330,495,660].forEach((x,i)=>setTimeout(()=>snd(x,.3,'triangle',.1,x),i*120));refresh()}},
 adopt:k=>{if(PETS[k].p&&!S.pets[k]&&spend(S,PETS[k].p)){addPet(S,k);S.pet=k;snd(600,.2,'sine',.1,1000);toast(`${PETS[k].n} ahora te acompaña.`);award();refresh()}},
 eq:i=>{const t=bagOf(i);if(t){wear(S,t);snd(500,.1);award();refresh()}},
 wearnow:(i,b)=>{const t=bagOf(i);if(t)wear(S,t);snd(500,.1);save();if(b.dataset.stay){b.disabled=true;b.textContent='Puesto';view()}else{hideBox();view();next()}},
 off:s=>{if(S.bag.length>=S.cap)return toast('La mochila está llena.');if(S.gear[s]){S.bag.push(S.gear[s]);delete S.gear[s];refresh()}},
 up:s=>{const t=S.gear[s];if(t&&canUp(S,t)){S.gold-=upCost(t);t.l++;snd(300,.15,'square',.08,900);refresh()}},
 sell:i=>{const t=bagOf(i);if(!t||t.f)return;const go=()=>{coins(S,isell(t));S.bag.splice(S.bag.indexOf(t),1);snd(900,.08);refresh()};t.r>3?ask(`¿Vender ${iname(t)}?`,`Es legendario. Recibes ${fmt(isell(t))} monedas.`,'Vender',go):go()},
 lock:i=>{const t=bagOf(i);if(t){t.f=t.f?0:1;refresh()}},buy:i=>{const t=S.shop.find(t=>t.i===+i);if(t&&S.bag.length<S.cap&&spend(S,bprice(t))){t.o=0;S.shop.splice(S.shop.indexOf(t),1);S.bag.push(t);snd(900,.1);toast(`Compraste: ${iname(t)}. Está en la mochila.`);refresh()}},
 bbuy:k=>{if((S.brew[k]||0)<BREWMAX&&spend(S,brewCost(S))){S.brew[k]=(S.brew[k]||0)+1;snd(700,.12,'sine',.1,400);refresh()}},
 fs:i=>{i=+i;const j=fsel.indexOf(i);if(j>=0)fsel.splice(j,1);else if(fsel.length<3)fsel.push(i);view()},
 inf:k=>{if(S.gear.arma&&spend(S,3,'bones')){S.gear.arma.e=k;snd(300,.4,'sine',.1,1100);toast(`Tu arma ahora es de ${ELEM[k][0]}.`);refresh()}},
 temper:s=>{const t=S.gear[s];if(t&&spend(S,rerollCost(t))){rollA(t);noise(3000,.3,.25,'highpass');refresh()}},gym:k=>{if(spend(S,gymCost(S,k))){S.gym[k]=(S.gym[k]||0)+1;S[k]+=2;snd(260,.15,'square',.07,520);refresh()}},
 rack:k=>{sel=k;view()},tot:k=>{const n=S.tot[k]||0;if(n<TOTMAX&&spend(S,totCost(n),'bones')){S.tot[k]=n+1;snd(140,.3,'triangle',.16,90);refresh()}},fog:k=>{if(buyFog(S,k)){snd(180,.5,'sine',.14,720);refresh()}},oath:k=>{oathSel=oathSel.includes(k)?oathSel.filter(x=>x!==k):[...oathSel,k];view()},
 rel:k=>{const i=S.relOn.indexOf(k);if(i>=0)S.relOn.splice(i,1);else if(S.relOn.length<relMax(S))S.relOn.push(k);refresh()},
 claim:i=>{const g=claim(S,+i);if(g){toast(`Misión cumplida: +${fmt(g)} monedas y 1 hueso.`);snd(700,.2,'triangle',.1,1050);award();refresh()}},skip:i=>{if(spend(S,25+S.best*4)){S.mis[i]=newMis(S);refresh()}},title:k=>{S.title=S.title===k?null:k;refresh()},
 cueva:()=>cuevaAbre(),cudon:k=>{if(CU&&cuevaDon(CU,k)){hideBox();cuK={};snd(400,.4,'sine',.1,1000)}},
 reto:k=>reto(k),tog:k=>{S[k]=!S[k];refresh()},save:i=>{S.sets[i]=Object.fromEntries(Object.entries(S.gear).filter(x=>x[1]).map(([k,t])=>[k,t.i]));toast(`Equipo ${+i+1} guardado.`);refresh()},
 use:i=>{let m=0;for(const[s,id]of Object.entries(S.sets[i])){if(S.gear[s]&&S.gear[s].i===id)continue;const t=bagOf(id);t?wear(S,t):m++}toast(m?`Equipo puesto. ${m} ${m>1?'piezas ya no las tienes':'pieza ya no la tienes'}.`:'Equipo puesto.');refresh()},
 floor:f=>{f=+f;if(!busy&&!S.run&&f>0&&f<=S.best){S.floor=f;refresh();scrollTo({top:0,behavior:calm?'auto':'smooth'})}},gfx:v=>{S.flat=v==='1';size();refresh()},
 run:v=>{const[k,i]=v.split(':');if(blocked())return;S.chain=false;if(startRun(S,k,+i,danSel||0)){noise(200,.5,.4);refresh();showRun()}},
 node:i=>{const k=enterNode(S,+i);if(k){snd(240,.12,'triangle',.1,360);save();showRun()}},opt:i=>{const r=takeOpt(S,+i);if(r){runMsg=r.txt||'';save();topUI();showRun()}},bend:i=>{if(takeBend(S,+i)){snd(400,.4,'sine',.1,1000);save();showRun()}},
 chest:i=>{const t=S.run&&S.run.chest[i],o=takeChest(S,+i);if(o){runEnd=o;save();if(t.p)[262,392,523,784].forEach((x,i)=>setTimeout(()=>snd(x,.5,'triangle',.1,x),i*110));setup();showRunEnd()}}};
const IDS={
 go:()=>fight(),chain:()=>{S.chain=!S.chain;save();topUI();if(S.chain&&!busy)fight()},speed:()=>{S.speed=S.speed===4?1:S.speed*2;save();topUI()},auto:()=>{S.auto=!S.auto;save();topUI();acts();rageUI()},tact:()=>{S.tact=!S.tact;save();topUI();if(!S.tact&&answer)answer(null)},
 mute:()=>{S.mute=!S.mute;save();topUI();music()},music:()=>{S.music=!S.music;save();topUI();music()},prev:()=>{S.floor=Math.max(1,S.floor-1);refresh()},next:()=>{S.floor=Math.min(S.best,S.floor+1);refresh()},rage:()=>{F[0].ulti=!F[0].ulti;rageUI()},pause:()=>{paused=!paused;topUI()},skip:()=>{skip=true;paused=false;topUI()},spy:()=>scout(),stay:()=>{S.stay=!S.stay;save();topUI()},
 cueva:()=>cuevaAbre(),cuotra:()=>{hideBox();cuevaAbre()},cupausa:()=>cuevaPausa(),cusigue:()=>cuevaSigue(),cusalir:()=>{cuPause=false;cuevaSale('salida')},cumenos:()=>{cuProf--;view()},cumas:()=>{cuProf++;view()},
 guide:()=>guide(),close:()=>{hideBox();S.guide=true;save()},cont:()=>{hideBox();next()},encok:()=>{hideBox();next()},reroll:()=>{if(spend(S,rrCost(S))){opts=choices(S);rolled=true;save();topUI();levelUp()}},
 autopick:()=>{while(S.pend){const c=choices(S);take(S,c.find(x=>x.k&&S.eq.includes(x.k))||c.find(x=>x.k)||c[0])}opts=null;hideBox();refresh();after()},
 best:()=>{const n=wearBest(S);toast(n?`Cambiaste ${n} ${n>1?'piezas':'pieza'}.`:'Ya llevas lo que mejor te va.');award();refresh()},junk:()=>{const j=S.bag.filter(t=>t.r<2&&!t.f);coins(S,j.reduce((a,t)=>a+isell(t),0));S.bag=S.bag.filter(t=>!j.includes(t));refresh()},cap:()=>{if(S.cap<CAPMAX&&spend(S,capCost(S))){S.cap+=6;refresh()}},restock:()=>{if(spend(S,stockCost(S))){stock(S);refresh()}},
 forge:()=>{const t=forge(S,fsel);fsel=[];if(t){[180,260,520].forEach((x,i)=>setTimeout(()=>snd(x,.16,'square',.09,x*1.4),i*130));award();refresh();if(t.p)reveal({item:t},true);else toast(`De la forja sale: ${iname(t)} (${RAR[t.r][0].toLowerCase()}).`)}else view()},unsel:()=>{fsel=[];view()},
 hatch:()=>{const r=hatch(S);if(!r)return;award();refresh();const P=PETS[r.k];box(`<div class="reveal"><small>${r.dup?'Ya la conocías':'Mascota nueva'}</small><div class="halo"><canvas data-pet="${r.k}"></canvas></div><h2>${P.n}</h2><p class="pow">${r.dup?`+${r.dup} huellas para subir su rareza.`:P.d}</p><div class="row mid"><button class="hot" id="shut">Seguir</button></div></div>`);[330,440,660].forEach((x,i)=>setTimeout(()=>snd(x,.3,'triangle',.1,x),i*120))},shut:hideBox,
 respec:()=>ask('¿Olvidar tus habilidades?',`Cuesta ${respecCost} huesos. Recuperas cada rango como una mejora para elegir de nuevo.`,'Olvidar todo',()=>{if(!spend(S,respecCost,'bones'))return;S.pend+=Object.values(S.sk).reduce((a,b)=>a+b,0);S.sk={};S.eq=[];opts=null;refresh();levelUp()}),taloff:()=>{S.tal={};refresh()},chclan:()=>box(`<h2>Cambiar de clan</h2><p>Cuesta ${CLANCOST} huesos y reinicia tus talentos.</p>${clanCards()}<p><button id="shut">Volver</button></p>`),
 chest:()=>{const o=openChest(S);if(!o)return;[392,523,659,784].forEach((x,i)=>setTimeout(()=>snd(x,.2,'triangle',.1,x),i*90));award();refresh();toast(`Cofre del piso ${o.n}: ${fmt(o.g)} monedas, 1 hueso y 1 huevo. ${o.txt}`);if(o.t.p&&S.bag.includes(o.t))reveal({item:o.t},true)},gift:()=>{const t=takeGift(S);if(t){toast(t);snd(600,.25,'triangle',.1,900)}refresh()},
 danm:()=>{danSel--;view()},danp:()=>{danSel++;view()},resume:()=>showRun(),runfight:()=>runBout(),later:()=>{hideBox();view()},leave:()=>ask('¿Volver a casa?','Te llevas todo el morral, pero pierdes el cofre del jefe y las bendiciones.','Volver',()=>{if(S.run&&canLeave(S.run)){runEnd=endRun(S,'salida');setup();showRunEnd()}}),
 ascend:()=>ask('¿Ascender?',`Ganas ${ascGain(S)} ascuas y empiezas de nuevo.${oathSel.length?` Juras: ${oathSel.map(k=>OATH[k].n).join(', ')}.`:''} Esto no se puede deshacer.`,'Ascender',()=>{const n=ascend(S,oathSel);if(!n)return;S=n;foe=null;oathSel=[];award();[131,196,262,392,523].forEach((x,i)=>setTimeout(()=>snd(x,.8,'sine',.12,x),i*150));refresh();goTab('ascenso');toast(`Ascenso ${S.asc}. Tienes ${S.ash} ascuas para gastar en el Fogón.`)}),
 reset:()=>ask('¿Borrar la partida?','Se pierde todo el progreso y no se puede recuperar.','Borrar todo',()=>{S=newState();stock(S);fillMis(S);foe=null;opts=null;refresh();guide()}),
 copy:()=>{const c=encode(S);$('code').value=c;$('code').select();navigator.clipboard.writeText(c).then(()=>note('Código copiado.'),()=>note('Selecciona el código y cópialo a mano.'))},
 load:()=>{const n=decode($('code').value);if(!n)return note('Ese código no es válido. Revisa que esté completo.');ask('¿Cargar esta partida?',`${esc(n.name)}, nivel ${n.lvl}, piso ${n.best}. Reemplaza la que tienes ahora.`,'Cargar',()=>{S=n;S.chain=false;foe=null;opts=null;if(!S.shop.length)stock(S);fillMis(S);refresh();next()})}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.id&&IDS[b.id])return IDS[b.id]();for(const k in b.dataset)if(DATA[k]&&k!=='stay')return DATA[k](b.dataset[k],b)});
document.addEventListener('change',e=>{const i=e.target.id;if(i==='sort')sortK=e.target.value;else if(i==='filt')filt=e.target.value;else if(i==='asell'){S.asell=+e.target.value;save()}else if(i==='nm'){S.name=e.target.value.trim().slice(0,16)||'Gruk';e.target.blur();return refresh()}else return;view()});
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.vol;if(k){S[k]=+e.target.value;vol();save();if(k==='vs')thud(1)}});
addEventListener('keydown',e=>{if(CU||e.ctrlKey||e.altKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();
 if(!$('modal').hidden){if(k==='escape'){const b=$('close')||$('no')||$('shut')||$('later');if(b)b.click()}return}
 if(answer&&/^[1-3]$/.test(k)){const b=$('resp').querySelectorAll('[data-resp]')[k-1];e.preventDefault();b.click();return}
 const id={f:'rage',p:'pause',s:'skip',v:'speed',c:'chain',e:'spy'}[k],b=k===' '&&e.target.tagName!=='BUTTON'?$('go'):id?$(id):/^[1-4]$/.test(k)?$('acts').querySelectorAll('[data-act]')[k-1]:null;if(b){e.preventDefault();b.click()}});
let grab=null;document.addEventListener('pointerdown',e=>{if(e.target.id==='hero'&&on3()){grab=e.clientX;spin=false}});addEventListener('pointermove',e=>{if(grab!==null){yaw+=(e.clientX-grab)/90;grab=e.clientX}});for(const t of['pointerup','pointercancel'])addEventListener(t,()=>grab=null);
// ---------- Arranque ----------
S.chain=false;size();setup();view();acts();log('Pulsa Pelear. Cuando el rival anuncie un ataque, elige cómo responder.');requestAnimationFrame(frame);
{const g=tribe(S,Date.now());if(g){coins(S,g);toast(`Tu tribu juntó ${fmt(g)} monedas mientras no estabas.`)}}
award();save();topUI();
if(loaded.bad)toast('No pudimos leer tu partida. Guardamos una copia y empezamos otra.');
if(loaded.from===1)box(`<h2>Barro Bravo creció</h2><p>Tu partida sigue aquí: nivel ${S.lvl}, piso ${S.best}, con todo tu equipo.</p><ul class="tips"><li>Los rivales <b>anuncian</b> ataques y tú respondes.</li><li>Hay clanes con <b>talentos</b>, seis regiones, mazmorras y expediciones.</li><li>Tus legendarios tienen <b>poderes</b>. Tus mascotas evolucionan.</li>${S.fog.fuego?`<li>Tus fuegos del horno ahora son <b>Fuego interior nivel ${S.fog.fuego}</b>, igual o más fuertes que antes.</li>`:''}</ul><button class="hot" id="cont">Seguir</button>`);
else if(S.pend)levelUp();else if(S.enc!==null)showEnc();else if(!S.guide&&!S.wins&&!S.loss)guide();
