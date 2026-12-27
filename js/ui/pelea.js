'use strict';
// Pelea: modos, ritmo, respuestas a ataques anunciados y animación de los sucesos del motor.
let mode=null,foe=null,eff=null,skip=false,paused=false,tally=null,comboN=0,comboW=-1,lastSum='';
const BANTER=['¡Te voy a hacer sopa!','¿Eso es un arma?','Mi abuela pega más fuerte.','¡Uga!','Hoy no desayuné.','¡Por la tribu!','Qué cejas más finas.','¡Al barro!','Traje a mi público.','Huelo miedo. O soy yo.'];
const note=t=>{if($('msg'))$('msg').textContent=t},log=t=>$('log').textContent=t;
// mode: null (camino) o {k:'diario'|'torneo'|'viaje', t, foe, eff, hp, reg}
function setup(){if(S.cl)return;const h=mode&&mode.k==='viaje'?runHero(S):hero(S);let e;
 if(mode)e=structuredClone(mode.foe);else{const key=S.floor+'|'+S.wild+'|'+S.oath;if(!foe||foe.key!==key)foe={key,e:enemy(S.floor,{wild:S.wild,oath:S.oath})};e=structuredClone(foe.e)}
 F=[h,e];eff=mode?mode.eff||null:effOf(S.floor);applyEff(F,eff);if(mode&&mode.hp)h.hp=Math.min(h.max,mode.hp);h.used={};pose=[np(),np()];
 F.forEach(f=>f.vis={hp:f.hp,sh:f.sh,dis:0,rage:f.rage});parts=[];shots=[];$('combo').hidden=true;$('tele').hidden=true;if(D3){D3.focus(null);if(!calm)D3.enter()}hud();topUI()}
function trackEv(e){const w=e.who;
 if(!w){if(e.t==='hit'&&!e.o.pet){if(e.cr)track(S,'crit');S.st.max=Math.max(S.st.max||0,e.n)}else if(['skill','pet','ulti'].includes(e.t))track(S,e.t);else if(e.t==='perfect'){track(S,'perf');tally.p++}}
 else if(e.t==='elem'||e.t==='reac')track(S,e.t);
 if(e.t==='hit'||e.t==='block'){tally.d[w]+=e.n;if(e.cr)tally.c[w]++}if(e.t==='heal')tally.h[w]+=e.n;if(e.t==='reac'){tally.d[1-w]+=e.n;if(w)tally.r++}}
function combo(w){if(w!==comboW){comboW=w;comboN=0}comboN++;const d=$('combo');d.hidden=comboN<2;if(comboN>1){d.textContent=`${comboN} golpes`;d.className=w?'big rr':'big';d.style.animation='none';d.offsetWidth;d.style.animation=''}}
async function versus(){const b=F[1],d=$('vs');d.innerHTML=`<b>${esc(b.name)}</b><span>${b.boss?`Jefe. Anuncia: ${b.mv.map(k=>MOVES[k].n).join(' y ')}`:b.elite?'Rival de élite. Mejor botín si ganas':mode?mode.t:''}</span>`;d.hidden=false;noise(120,.7,.5);snd(70,.6,'sawtooth',.1,140);if(D3)D3.kick(.8);await wait(1150);d.hidden=true}
// ---------- Responder a un ataque anunciado ----------
let answer=null;
const RKEY={guardia:'1',esquiva:'2',corte:'3'};
function teleUI(){const f=F[1],b=$('tele');if(!f||!f.tele||!busy){b.hidden=true;return}const M=MOVES[f.tele.k],T=TIPO[M.t],r=F[0].resp;b.hidden=false;b.style.setProperty('--c',T.c);b.innerHTML=`<b>${M.n}</b><span>${T.n}${r?`. Respuesta lista: ${RESP[r].n}`:''}</span>`}
// La pelea espera tu decisión. Si no eliges a tiempo, decide tu luchador (si está en automático).
function askResp(k){
 if(!S.tact||skip||!F[0].hp||F[0].air<1)return Promise.resolve();
 const T=TIPO[MOVES[k].t],p=$('resp'),learn=(S.st.perf||0)<3,ms=learn?12000:S.speed>1?2800:4000;
 p.innerHTML=`<p>Prepara ${{pesado:'un golpe pesado',rafaga:'una ráfaga de golpes',conjuro:'un conjuro'}[MOVES[k].t]}. <b>${RESP[T.r].n}</b> ${{pesado:'lo evita',rafaga:'la frena',conjuro:'lo corta'}[MOVES[k].t]}.</p><div class="row">${Object.keys(RESP).map(r=>`<button data-resp="${r}" class="${learn&&r===T.r?'hint':''}" ${F[0].air<RESP[r].cost?'disabled':''}><b>${RESP[r].n}</b><small>${RESP[r].cost} de aliento<span class="key"> · tecla ${RKEY[r]}</span></small></button>`).join('')}</div><div class="fuse"><i></i></div>`;
 if(!learn)p.firstChild.hidden=true;p.hidden=false;
 return new Promise(res=>{let left=ms,t0=performance.now();const bar=p.querySelector('.fuse i'),id=setInterval(()=>{const t=performance.now();if(!paused&&!document.hidden)left-=t-t0;t0=t;bar.style.width=Math.max(0,left/ms*100)+'%';if(left<=0||skip)answer(null)},50);
  answer=r=>{clearInterval(id);answer=null;p.hidden=true;F[0].resp=r;if(r)snd(520,.08,'triangle',.1,760);teleUI();res()}})}
async function play(ev){
 let close=null;const go=async w=>{if(close===w)return;if(close!==null)await back();const p=pose[w];p.run=1;await tween(p,{x:reach()},230);p.run=0;close=w};
 const back=async()=>{if(close===null)return;const p=pose[close];close=null;p.run=1;await tween(p,{x:0},220);p.run=0};
 for(const e of ev){const w=e.who,p=pose[w],q=pose[1-w],cy=230;
  if(e.t==='hit')combo(w);
  const X=i=>homeX(i)+pose[i].x*(i?-1:1),upd=()=>{F.forEach((f,i)=>f.vis={hp:e.hp[i],sh:e.sh[i],dis:e.dis[i],rage:e.rage[i]});hud()};
  if(e.t==='ulti'){await back();upd();say(X(w),175,'Rugido ancestral','#ff7a1f',44);log(`${F[w].name} desata su furia.`);snd(90,.7,'sawtooth',.16,260);shake=12;dust(X(w),330,'#ffb02e',26);if(D3){D3.ring(X(w)-W/2,'#ff7a1f');D3.burst(X(w)-W/2,'#ff7a1f');D3.kick(1)}await tween(p,{jump:24,lean:-.3},260);await tween(p,{jump:0,lean:0},120)}
  else if(e.t==='boss'||e.t==='phase'){await back();upd();say(e.t==='boss'?X(w):W/2,180,e.n,e.t==='boss'?'#ff9dbb':'#ffd447',e.t==='boss'?34:40);log(`${F[w].name}: ${e.n}.`);snd(e.t==='boss'?150:70,.5,'sawtooth',.13,e.t==='boss'?70:140);if(D3){D3.burst(X(w)-W/2,'#d81b60');D3.ring(X(w)-W/2,'#d81b60')}shake=10;if(e.t==='phase')p.enr=true;await tween(p,{lean:-.3},200);await tween(p,{lean:0},160);await wait(180)}
  else if(e.t==='elem'){upd();const c=ELEM[e.k][1];dust(X(w),cy,c,14);if(D3)D3.burst(X(w)-W/2,c);say(X(w),140,{fuego:'Quemado',hielo:'Congelado',veneno:'Envenenado',rayo:'Descarga '+fmt(e.n)}[e.k],c,24);snd({fuego:240,hielo:1200,veneno:180,rayo:1600}[e.k],.18,'sawtooth',.05);await wait(120)}
  else if(e.t==='tele'){await back();upd();const M=MOVES[e.k],T=TIPO[M.t];p.tele=T.c;log(`${F[w].name} prepara: ${M.n}. ${T.n}.`);snd(110,.5,'sawtooth',.1,220);if(D3)D3.ring(X(w)-W/2,T.c);teleUI();await tween(p,{lean:-.35},200);await askResp(e.k)}
  else if(e.t==='move'){await back();p.tele=null;teleUI();const M=MOVES[e.k];say(X(w),150,M.n,TIPO[M.t].c,28);if(e.r&&!e.perf)say(X(1-w),170,RESP[e.r].n,'#fff',22);snd(150,.35,'sawtooth',.12,70);if(D3)D3.burst(X(w)-W/2,TIPO[M.t].c);await tween(p,{lean:.1},120);await tween(p,{lean:0},90)}
  else if(e.t==='perfect'){upd();say(X(w),120,'¡'+{guardia:'Cubierto',esquiva:'Esquivado',corte:'Interrumpido'}[e.r]+'!','#9df5a6',38);dust(X(w),cy,'#9df5a6',18);[620,930].forEach((x,i)=>setTimeout(()=>snd(x,.16,'triangle',.12,x),i*80));cheer(.3);if(D3){D3.ring(X(w)-W/2,'#9df5a6');D3.kick(.6)}if(e.r==='esquiva'){await tween(p,{jump:48},120);await tween(p,{jump:0},130)}else await wait(200)}
  else if(e.t==='cut'){upd();p.tele=null;teleUI();say(X(w),130,'Ataque cortado','#9df5a6',28);await wait(140)}
  else if(e.t==='reac'){upd();const R=REAC[e.k];p.hurt=260;say(X(w),110,R.n+(e.n?' '+fmt(e.n):''),R.c,38);dust(X(w),cy,R.c,28);shake=16;thud(1.3,1);snd(300,.3,'sawtooth',.1,60);if(D3){D3.ring(X(w)-W/2,R.c);D3.ring(X(w)-W/2,'#ffffff');D3.burst(X(w)-W/2,R.c);D3.kick(.8)}await wait(230)}
  else if(e.t==='second'){upd();say(X(w),130,'Segundo aliento','#9df5a6',30);snd(260,.5,'sine',.1,900);await wait(260)}
  else if(e.t==='burst'){upd();p.hurt=200;say(X(w),150,'Estalla el escudo '+fmt(e.n),'#bfe9ff',26);dust(X(w),cy,'#bfe9ff',20);noise(2200,.3,.3,'highpass');if(D3)D3.ring(X(w)-W/2,'#bfe9ff');await wait(180)}
  else if(e.t==='echo'){say(X(w),150,'Eco','#d9b3ff',26);snd(520,.2,'sine',.08,300);await wait(140)}
  else if(e.t==='daze'){upd();say(X(w),150,'Aturdido','#ffd447',24);await wait(90)}
  else if(e.t==='wound'){dust(X(w),cy,'#e0244f',12);say(X(w),165,'Herida','#ff7d98',22);await wait(60)}
  else if(e.t==='clean'){say(X(w),150,'Limpio','#9df5a6',24);await wait(100)}
  else if(e.t==='skill'){await back();say(X(w),165,SK[e.k].n,'#ffd447',24);log(`${F[w].name} usa ${SK[e.k].n}.`);snd(420,.2,'square',.05,800);await tween(p,{jump:16},120);await tween(p,{jump:0},120)}
  else if(e.t==='hit'||e.t==='dodge'||e.t==='block'){
   const r=e.o&&e.o.ranged,pt=e.o&&e.o.pet;
   if(pt){await back();tween(p,{pj:26},110).then(()=>tween(p,{pj:0},100));await tween(p,{px:homeX(1)-homeX(0)+20},220)}
   else if(r){await back();p.swing=.01;await tween(p,{swing:.7},150);const s={k:r,dir:w?-1:1,g:F[w].gear.arma,x:X(w),y:r==='ola'?335:r==='roca'?150:250};if(r==='arma')p.noW=true;shots.push(s);await tween(s,{x:X(1-w),y:r==='roca'?260:s.y},r==='teja'?140:r==='roca'?200:260);shots.splice(shots.indexOf(s),1);p.noW=false}
   else{await go(w);if(e.o&&e.o.ulti){await tween(p,{swing:.4,jump:70},220)}await tween(p,{swing:.4,jump:0},90);await tween(p,{swing:1},80)}
   if(e.t==='dodge'){say(X(1-w),170,'Esquiva','#fff',22);snd(700,.08,'sine',.06,1100);await tween(q,{jump:42,lean:-.25},90);await tween(q,{jump:0,lean:0},110)}
   else{upd();q.hurt=260;dust(X(1-w),cy,'#d9b98a',e.cr?16:8);shake=e.o&&e.o.ulti?26:e.cr?14:6;if(D3&&e.o&&e.o.ulti)for(const c of['#ff7a1f','#ffffff'])D3.ring(X(1-w)-W/2,c);if(D3){D3.kick(e.cr?1:.35);if(e.cr)D3.ring(X(1-w)-W/2,'#ffffff')}say(X(1-w),175,(e.t==='block'?'Bloqueo ':'')+fmt(e.n)+(e.cr?'!':''),e.t==='block'?'#bfe9ff':e.cr?'#ffd447':'#fff',e.cr?40:28);snd(e.cr?130:200,.1,'square',.05,50);thud(F[w].slow,e.cr);if(e.cr)cheer(.16);
    await tween(q,{lean:-.22},60);await tween(q,{lean:0},90)}
   await tween(p,pt?{px:0}:{swing:0},pt?200:70)}
  else if(e.t==='heal'){upd();say(X(w),150,'+'+fmt(e.n),'#9df5a6',24);snd(500,.15,'sine',.07,900);await wait(140)}
  else if(e.t==='dot'){upd();p.hurt=200;{const[a,c]={burn:['Quema ','#ffab5e'],bees:['Abejas ','#ffe27a'],ven:['Veneno ','#9be05a'],sang:['Herida ','#ff7d98']}[e.k];dust(X(w),cy,c);say(X(w),170,a+fmt(e.n),c,24)};snd(160,.1,'sawtooth',.05);await wait(260)}
  else if(e.t==='stun'){say(X(w),160,'Aturdido','#ffd447');await wait(380)}
  else if(e.t==='save'){upd();say(X(w),140,'Última chispa','#ffab5e',30);snd(300,.4,'sine',.1,1200);await wait(380)}
  else if(e.t==='pet'){await back();say(X(w)+(w?70:-70),250,PETS[e.k].n,'#fff',20);await tween(p,{pj:18},100);await tween(p,{pj:0},100)}
  else if(e.t==='disarm'){upd();say(X(w),145,'Desarmado','#ff9dbb',26);const g=F[w].gear.arma,s={k:'arma',g,x:X(w),y:240};shots.push(s);snd(900,.12,'square',.05,300);await tween(s,{x:X(w)+(w?150:-150),y:120},260);shots.splice(shots.indexOf(s),1)}
  else if(e.t==='counter'){close=null;tween(q,{x:0},1);say(X(w),150,'Contraataque','#bfe9ff');await wait(120)}
  else if(e.t==='thorn'){upd();p.hurt=160;say(X(w),190,'Púas '+fmt(e.n),'#f1e7cc',20);await wait(80)}
  else if(e.t==='weak'){dust(X(w),cy,'#b58be0',14);say(X(w),150,'Debilitado','#d9b3ff',24);cheer(.15);await wait(240)}
  else if(e.t==='brew'){await back();dust(X(w),200,BREW[e.k][2],20);say(X(w),130,BREW[e.k][0],'#fff',26);snd(500,.3,'sine',.1,260);await wait(300)}
  else if(e.t==='shield'||e.t==='buff'||e.t==='bees'){upd();if(e.t==='bees')dust(X(w),cy,'#ffd447',20);if(e.t==='buff')dust(X(w),cy,'#d81b60',16);await wait(240)}
  else if(e.t==='ko'){upd();shake=16;snd(110,.5,'sawtooth',.12,30);thud(1.5,1);cheer(.35);if(on3()){D3.kick(1);slow=calm?1:.4/Math.sqrt(S.speed)}await tween(p,{down:1},on3()?620:380);slow=1;dust(X(w),340,'#d9b98a',24);await wait(300)}}
 await back()}
// ---------- Una pelea completa ----------
async function bout(){
 busy=true;skip=paused=false;tally={d:[0,0],c:[0,0],h:[0,0],n:0,p:0,r:0};comboW=-1;setup();music();if(MU)MU.boss(!!F[1].boss);save();topUI();acts();const m=mode,b=F[1];
 log((m?m.t:`Piso ${S.floor}`)+`: ${b.name} entra en la arena.`+(!m&&S.boon?' Llevas un efecto de tu último encuentro.':''));
 if(b.boss||b.elite||m&&m.k!=='viaje')await versus();else if(Math.random()<.35){const i=Math.floor(Math.random()*2);say(homeX(i),120,BANTER[Math.floor(Math.random()*BANTER.length)],'#fff',20);await wait(650)}else await wait(300);
 while(F[0].hp&&F[1].hp&&tally.n++<MAXTURNS){F[0].ai=S.auto;const ev=turn(F);for(const e of ev){trackEv(e);if(e.t==='brew'&&!e.who){S.brew[e.k]=Math.max(0,(S.brew[e.k]||0)-1);F[0].used[e.k]=1}}if(skip)continue;acts();await play(ev);acts();rageUI();await wait(70)}
 const win=F[0].hp>=F[1].hp&&F[0].hp>0;$('tele').hidden=$('resp').hidden=true;
 if(skip){texts=[];shots=[];F.forEach((f,i)=>{f.vis={hp:f.hp,sh:f.sh,dis:f.dis,rage:f.rage};Object.assign(pose[i],{x:0,swing:0,run:0,jump:0,lean:0,down:f.hp?0:1,noW:false,tele:null})});hud()}
 paused=false;if(D3&&(!F[0].hp||!F[1].hp))D3.focus(F[0].hp?0:1);$('combo').hidden=true;pose[win?0:1].dance=1;cheer(win?.5:.2);if(MU&&b.boss)MU.boss(false);
 if(win&&!calm)for(let i=0;i<70;i++)parts.push({x:W/2+(Math.random()-.5)*460,y:60+Math.random()*90,vx:(Math.random()-.5)*160,vy:-Math.random()*140,r:3+Math.random()*4,col:COLS[i%COLS.length],l:1.6});
 lastSum=`Daño ${fmt(tally.d[0])}, recibido ${fmt(tally.d[1])}, críticos ${tally.c[0]}, curado ${fmt(tally.h[0])}, reacciones ${tally.r}, respuestas perfectas ${tally.p}, ${tally.n} turnos.`;
 S.hist.unshift({n:b.name,f:b.lvl,w:win,t:tally.n,d:Math.round(tally.d[0]),m:m?m.k:''});S.hist.length=Math.min(12,S.hist.length);if(win&&b.fam)S.lore[b.fam]=(S.lore[b.fam]||0)+1;
 say(W/2,185,win?'¡Victoria!':'Derrota',win?'#ffd447':'#ff9dbb',48);if(win)[520,660,880].forEach((x,i)=>setTimeout(()=>snd(x,.18,'triangle',.1,x),i*110));return win}
async function rest(){const p=pose[F[0].hp?0:1],t=skip?450:1100;if(!calm){for(let i=0;i<2;i++){await tween(p,{jump:26},t*.2);await tween(p,{jump:0},t*.2)}}else await wait(t)}
const blocked=()=>{if(busy)return true;if(S.pend){levelUp();return true}if(S.enc!==null){showEnc();return true}return false};
async function fight(){
 if(blocked())return;if(S.run)return showRun();mode=null;const f=S.floor;busy=true;const win=await bout(),had=S.leg.length,o=reward(S,win,f,F[1].elite);foe=null;
 log(win?`Victoria en el piso ${f}. ${lastSum}`:f>1?`Derrota. Bajas al piso ${S.floor} para recuperar ritmo. ${adviceLoss()}`:`Derrota. ${adviceLoss()}`);
 prize(o);await finish(()=>o.item&&o.item.p&&!o.sold||o.rel?reveal(o,had<S.leg.length):null)}
// Un consejo concreto según cómo se perdió
function adviceLoss(){const b=F[1];if(S.st.perf===undefined||tally.p===0&&b.mv.length)return'No respondiste a tiempo ningún ataque anunciado: ahí está la diferencia.';if(S.clan&&talLeft(S)>0)return'Tienes puntos de talento sin usar.';if(Object.values(S.gear).some(t=>canUp(S,t)))return'Puedes mejorar tu equipo.';if(b.fam)return FAM[b.fam].nota;return'Prueba otras habilidades o una expedición.'}
async function finish(show){award();save();topUI();view();await rest();busy=false;mode=null;topUI();rageUI();if(show&&!S.chain&&show())return;next()}
function next(){if(S.pend)levelUp();else after()}
function after(){if(S.enc!==null)return showEnc();if(S.run||runEnd)return showRun();
 if(S.chain&&S.stopB&&isBoss(S.floor)){S.chain=false;save();setup();acts();return toast('Te detuviste antes del jefe.')}
 if(S.chain)fight();else{setup();acts()}}
async function reto(k){
 if(blocked())return;if(S.run)return showRun();scrollTo({top:0,behavior:calm?'auto':'smooth'});S.chain=false;
 if(k==='diario'){const x=dailyFoe(S);busy=true;mode={k,t:'Desafío del día',foe:x.e,eff:x.eff};
  if(await bout()){S.daily=today();const g=coins(S,100+S.best*35);S.bones+=3;S.st.daily=(S.st.daily||0)+1;prize({win:true,gold:g,xp:0,bones:3});log(`Desafío superado. ${lastSum}`)}else log('El desafío te ganó. Puedes intentarlo otra vez hoy.')}
 else{if(!spend(S,tourCost(S)))return;busy=true;let hp=0,r=0;for(;r<4;r++){mode={k,t:`Torneo, ronda ${r+1} de 4`,foe:tourFoe(S,r),hp};if(!await bout())break;hp=Math.min(F[0].max,F[0].hp+F[0].max*.35);if(r<3)await rest()}
  const x=gainXp(S,r*(8+S.best*4));
  if(r===4){S.st.tour=(S.st.tour||0)+1;const g=coins(S,200+S.best*40),t=mkItem(S.best,rnd()<.2?4:3);S.bones+=4;const s=give(S,t);prize({win:true,gold:g,xp:x.n,bones:4,item:t});log(`¡Ganaste el torneo! ${s}`)}else{const g=coins(S,r*(25+S.best*6));prize({win:false,gold:g,xp:x.n});log(`Caíste en la ronda ${r+1}.`)}}
 await finish()}
// Pelea de una expedición
async function runBout(){if(busy||!S.run||S.run.stage!=='pelea')return;const R=S.run;$('modal').hidden=true;scrollTo({top:0,behavior:calm?'auto':'smooth'});
 busy=true;mode={k:'viaje',t:`${R.k==='maz'?REG[R.reg].maz:'Expedición'}, paso ${R.step+1}`,foe:runFoe(S),eff:runEff(R),reg:R.reg};const win=await bout();
 const o=runFight(S,win,F[0].hp/F[0].max,tally.p);if(o.end)runEnd=o;else prize({win:true,...o,bag:true});log(win?`Paso superado. ${lastSum}`:'Caíste en el camino.');await finish()}
function scout(){
 const base=F.map(f=>({...f,vis:null})),run=t=>{let w=0;for(let i=0;i<120;i++){const P=structuredClone(base);P[0].ai=true;P[0].tino=t;if(simulate(P))w++}return w/120},a=F[0],b=F[1],lo=run(.55),hi=run(1),row=(t,x,y,g=fmt)=>`<tr><th>${t}</th><td class="${x>=y?'up':''}">${g(x)}</td><td class="${y>x?'dn':''}">${g(y)}</td></tr>`;
 box(`<h2>${esc(b.name)}</h2><p>${lo>.75?'Lo tienes fácil':lo>.5?'Pelea pareja, vas arriba':hi>.4?'Difícil, pero respondiendo bien se puede':'Mejor prepárate antes'}. Ganas <b>${pc(lo)}</b> en automático y <b>${pc(hi)}</b> si respondes bien a todo.</p>
 ${b.fam?`<p><b>${FAM[b.fam].n}.</b> ${FAM[b.fam].nota}${b.extra.map(k=>`<br><b>Además, ${FAM[k].n.toLowerCase()}.</b> ${FAM[k].nota}`).join('')}</p>`:''}
 ${b.mv.length?`<h3>Lo que anuncia</h3><ul class="tips">${b.mv.map(k=>`<li><b style="color:var(--ink)">${MOVES[k].n}</b>: ${TIPO[MOVES[k].t].n.toLowerCase()}. Se vence con <b>${RESP[TIPO[MOVES[k].t].r].n}</b>.</li>`).join('')}</ul>`:''}
 <table><tr><th></th><td>Tú</td><td>Rival</td></tr>${row('Vida',a.max,b.max)}${row('Daño',a.atk,b.atk)}${row('Defensa',a.def,b.def)}${row('Rapidez',a.spd,b.spd)}${row('Crítico',a.crit,b.crit,pc)}</table>
 <p>Arma: ${b.gear.arma?iname(b.gear.arma):'puños'}. ${a.el&&b.el?ADV[a.el]===b.el?'Tu elemento le gana: +20% de daño.':ADV[b.el]===a.el?'Su elemento le gana al tuyo: -13% de daño.':'':''}<br>Habilidades: ${Object.keys(b.sk).map(k=>SK[k].n).join(', ')||'ninguna'}.${b.pet?`<br>Mascota: ${PETS[b.pet.k].n}, nivel ${b.pet.l}.`:''}</p><button class="hot" id="close">Cerrar</button>`)}
// ---------- Barra superior de la pelea ----------
const chips=i=>{const f=F[i],v=f.vis,x=[];if(!v||!v.hp)return'';for(const[c,t,n]of[['#ff8a3c','Quema',f.burn&&f.burn.n],['#8fdc4f','Veneno',f.ven&&(f.ven.k?1:f.ven.n)],['#ffd447','Abejas',f.bees&&f.bees.n],['#ff7d98','Herida',f.sang&&f.sang.n],['#a8e4ff','Frío',f.frost],['#ffe9a0','Aturdido',f.stun],['#fff','Expuesto',f.exp],['#d9b3ff','Débil',f.weak],['#ff9dbb','Sin arma',v.dis],['#ffb1cf','Fuerza',f.buff],['#e6d6b8','Polvo',f.dust]])if(n>0)x.push(`<i style="background:${c}">${t}${n>1?' '+n:''}</i>`);return x.join('')};
function hud(){rageUI();F.forEach((f,i)=>{const v=f.vis;$('n'+i).textContent=f.name+(f.title?', '+f.title:'');$('r'+i).style.width=v.rage+'%';$('g'+i).style.width=$('h'+i).style.width=v.hp/f.max*100+'%';const c=chips(i),q=$('c'+i);if(q.innerHTML!==c)q.innerHTML=c;$('s'+i).style.width=Math.min(100,v.sh/f.max*100)+'%';$('t'+i).textContent=`Nivel ${f.lvl} · ${fmt(v.hp)}/${fmt(f.max)}${v.sh?' +'+fmt(v.sh):''}`});
 const a=F[0],h=[...Array(a.airM)].map((_,i)=>`<i style="--f:${clamp(a.air-i,0,1)*100}%"></i>`).join('');if($('air').innerHTML!==h)$('air').innerHTML=h;$('air').setAttribute('aria-label',`Aliento ${Math.floor(a.air)} de ${a.airM}`);
 $('arena').classList.toggle('low',busy&&F[0].vis.hp>0&&F[0].vis.hp<F[0].max*.25);info()}
function rageUI(){const f=F[0],v=f.vis?f.vis.rage:0,b=$('rage');b.disabled=!busy||S.auto||f.rage<100;b.style.setProperty('--p',v+'%');b.setAttribute('aria-pressed',!!f.ulti);b.firstChild.textContent=f.ulti?'¡Ya sale!':v>=100?'¡Furia!':'Furia '+Math.round(v)+'%'}
const info=()=>{const b=F[1],x=[];if(eff)x.push(`<b>${EFF[eff][0]}.</b> ${EFF[eff][1]}`);if(b&&b.fam&&(S.lore[b.fam]||0)<3)x.push(`<b>${FAM[b.fam].n}.</b> ${FAM[b.fam].nota}`);if(b&&b.elite)x.push('<b>Rival de élite.</b> Doble de monedas');if(S.streak>1)x.push(`<b>Racha de ${S.streak}.</b> +${pc(streakM(S)-1)} de monedas`);if(S.wild)x.push('<b>Modo salvaje</b>');if(!saveOk)x.push('<b>No se pudo guardar.</b> Copia tu código en Partida');const h=x.map(t=>`<span>${t}</span>`).join('');if($('info').innerHTML!==h)$('info').innerHTML=h};
function acts(){const h=F[0];if(!h)return;$('acts').innerHTML=Object.keys(BREW).filter(k=>S.brew[k]).map(k=>{const u=h.used&&h.used[k];return`<button data-brew="${k}" aria-pressed="${h.brew===k}" ${!busy||u?'disabled':''}><i class="dot" style="margin:0;background:${BREW[k][2]}"></i><span>${BREW[k][0]}<small>${u?'Ya tomado':h.brew===k?'Preparado':`Tienes ${S.brew[k]}`}</small></span></button>`}).join('')+h.eq.map(k=>{const c=h.cd[k]||0,r=busy&&!c&&F[1].hp&&reacOf(F[1],SK[k].tag);return`<button data-act="${k}" aria-pressed="${h.queue===k}" class="${r?'syn':''}" ${!busy||c||S.auto?'disabled':''}>${ico(k)}<span>${SK[k].n}<small>${r?`¡Provoca ${REAC[r].n}!`:c?`Lista en ${c} ${c>1?'turnos':'turno'}`:h.queue===k?'Preparada':'Lista'}</small></span></button>`}).join('')}
