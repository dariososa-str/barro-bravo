'use strict';
// Acciones de los botones. El arranque está en clases.js. Cada acción valida antes de cambiar la partida.
const bagOf=i=>S.bag.find(t=>t.i===i),piezaDe=i=>bagOf(i)||Object.values(S.gear).find(t=>t&&t.i===i),goTab=k=>{tab=k;try{history.replaceState(null,'','#'+k)}catch(e){}view()};
function mejoraUI(s,protege){const t=S.gear[s],x=t&&mejora(S,t,protege);if(!x)return;
 if(x.ok){[520,780].forEach((f,i)=>setTimeout(()=>snd(f,.18,'triangle',.1,f*1.3),i*110));toast(`¡Salió! Ahora es ${iname(t)}.`)}else{snd(180,.3,'square',.08,90);toast(x.despues<x.antes?`Falló: ${iname(t)} bajó de +${x.antes} a +${x.despues}.`:`Falló: ${iname(t)} se queda como estaba.`)}
 award();refresh()}
const DATA={
 pick:i=>{if(!opts||!opts[i])return;take(S,opts[i]);opts=null;rolled=false;save();topUI();if(S.pend)levelUp();else subeFin()},
 grp:g=>{const l=GRP[g][1];goTab(l.find(badge)||l[0]);document.querySelector(`[data-grp=${g}]`).focus({preventScroll:true})},
 tab:k=>{hzSel=null;yaw=.32;spin=false;if(document.activeElement)document.activeElement.blur();goTab(k);document.querySelector(`[data-tab=${k}]`).focus({preventScroll:true})},
 lead:k=>{S.pet=S.pet===k?null:k;refresh()},feed:k=>{const p=S.pets[k];if(p.l<PETMAX&&spend(S,petCost(k,p))){p.l++;snd(500,.15,'sine',.1,900);refresh()}},rank:k=>{if(rankPet(S,k)){toast(`${PETS[k].n} ahora es ${PRAR[S.pets[k].r][0].toLowerCase()}.`);cheer(.3);award();refresh()}},
 adopt:k=>{if(PETS[k].p&&!S.pets[k]&&spend(S,PETS[k].p)){addPet(S,k);S.pet=k;snd(600,.2,'sine',.1,1000);toast(`${PETS[k].n} ahora te acompaña.`);award();refresh()}},
 eq:i=>{const t=bagOf(i);if(t&&wear(S,t)){snd(500,.1);award();refresh()}},
 wearnow:(i,b)=>{const t=bagOf(i);if(t)wear(S,t);snd(500,.1);save();view();if(b.dataset.stay){b.disabled=true;b.textContent='Puesto'}else hideBox()},
 alave:k=>{alVe=k;yaw=2.75;spin=false;view();document.querySelector('main').scrollTop=0},alahaz:k=>{if(!alaCerca(CU)||!alaFabrica(S,k))return;alVe=k;[392,523,659,784,1046].forEach((x,i)=>setTimeout(()=>snd(x,.5,'triangle',.1,x),i*110));cheer(.4);toast(`¡Tejiste ${ALA[k][0]}! Ya las llevas puestas.`);praMarcas(S,CU);award();refresh()},alapon:k=>{if(alaPone(S,k)){snd(500,.1);refresh()}},
 slot:s=>{filt=filt===s?'':s;view()},
 off:s=>{if(s==='alas'){alaPone(S,null);return refresh()}if(S.bag.length>=S.cap)return toast('La mochila está llena.');if(S.gear[s]){S.bag.push(S.gear[s]);delete S.gear[s];refresh()}},
 up:s=>mejoraUI(s),upg:s=>mejoraUI(s,true),
 desm:i=>{const t=bagOf(i);if(!t||t.f)return;const go=()=>{const n=desmantela(S,t);if(n){toast(`Desmantelaste ${iname(t)}: +${n} ${n>1?'joyas':'joya'}.`);snd(300,.2,'square',.08,700);refresh()}};t.r>3||t.up?ask(`¿Desmantelar ${iname(t)}?`,`Se pierde la pieza y recibes ${joyasDe(t)} joyas de mejora.`,'Desmantelar',go):go()},
 sell:i=>{const t=bagOf(i);if(!t||t.f)return;const go=()=>{if(!vende(S,t))return;snd(900,.08);refresh()};t.r>3?ask(`¿Vender ${iname(t)}?`,`Es legendario. Recibes ${fmt(isell(t))} monedas.`,'Vender',go):go()},
 lock:i=>{const t=bagOf(i);if(t){t.f=t.f?0:1;refresh()}},buy:i=>{const t=S.shop.find(t=>t.i===i);if(t&&S.bag.length<S.cap&&spend(S,bprice(t))){t.o=0;S.shop.splice(S.shop.indexOf(t),1);S.bag.push(t);snd(900,.1);toast(`Compraste: ${iname(t)}. Está en la mochila.`);refresh()}},
 fs:i=>{const j=fsel.indexOf(i);if(j>=0)fsel.splice(j,1);else if(fsel.length<3)fsel.push(i);view()},
 inf:k=>{if(S.gear.arma&&spend(S,3,'bones')){S.gear.arma.e=k;snd(300,.4,'sine',.1,1100);toast(`Tu arma ahora es de ${ELEM[k][0]}.`);refresh()}},
 espec:k=>{if(eligeEspec(S,k)){[392,523,784].forEach((x,i)=>setTimeout(()=>snd(x,.25,'triangle',.1,x),i*100));toast(`Ahora eres ${ESPEC[k][1]}.`);refresh()}},
 temper:i=>{const t=piezaDe(i);if(t&&!t.rt)naiElige(t)},
 naira:v=>{const[i,n]=v.split(':'),t=piezaDe(i);if(!t||!retPuede(S,t))return;const k=afNom(t.a[+n][0]);ask('¿Seguro?',`${iname(t)} pierde ${k.toLowerCase()} +${afVal(...t.a[+n])} y recibe otro atributo al azar. Es irreversible y este objeto no se podrá retemplar nunca más. Cuesta ${recTxt(retCosto(t))}.`,'Cambiarlo para siempre',()=>{const x=retempla(S,t,+n);if(!x)return;noise(3000,.3,.25,'highpass');toast(`${k} cambió por ${afNom(x.nuevo[0]).toLowerCase()} +${afVal(...x.nuevo)}.`);if(CU&&CU.campo)praderaHeroe(S,CU);refresh()})},
 tot:k=>{const n=S.tot[k]||0;if(n<TOTMAX&&spend(S,totCost(n),'bones')){S.tot[k]=n+1;snd(140,.3,'triangle',.16,90);refresh()}},
 claim:i=>{const g=claim(S,+i);if(g){toast(`Misión cumplida: +${fmt(g)} monedas y 1 hueso.`);snd(700,.2,'triangle',.1,1050);award();refresh()}},skip:i=>{if(spend(S,misCambio(S))){S.mis[i]=newMis(S);refresh()}},
 pra:v=>praderaOpcion(v),prabuy:i=>{DATA.buy(i);praderaTienda()},prawear:(i,b)=>{const t=bagOf(i);if(t){wear(S,t);snd(500,.1);save();praderaHeroe(S,CU);b.disabled=true;b.textContent='Puesto'}},cudon:k=>{if(CU&&cuevaDon(CU,k)){hideBox();cuK={};snd(400,.4,'sine',.1,1000)}},cal:v=>calElige(v)};
const IDS={
 mute:()=>{S.mute=!S.mute;save();topUI();music()},music:()=>{S.music=!S.music;save();topUI();music()},shut:hideBox,
 pravuelve:()=>{hideBox();praderaAbre(cuBov?cuBov.lug:'cueva')},prano:()=>{hideBox();cuK={}},pracueva:()=>{praderaSale();cuevaAbre()},cuotra:()=>{hideBox();cuevaAbre()},cupausa:()=>cuevaPausa(),cusigue:()=>cuevaSigue(),cusalir:()=>{cuPause=false;cuevaSale('salida')},
 calmedir:()=>calMedir(),calcopia:()=>calCopia(),reroll:()=>{if(spend(S,rrCost(S))){opts=choices(S);rolled=true;save();topUI();levelUp()}},
 autopick:()=>{while(S.pend){const c=choices(S);take(S,c.find(x=>x.hz)||c[0])}subeFin()},
 best:()=>{const n=wearBest(S);toast(n?`Cambiaste ${n} ${n>1?'piezas':'pieza'}.`:'Ya llevas lo que mejor te va.');award();refresh()},junk:()=>{const j=S.bag.filter(t=>t.r<2&&!t.f);j.forEach(t=>vende(S,t));refresh()},cap:()=>{if(S.cap<CAPMAX&&spend(S,capCost(S))){S.cap+=6;refresh()}},restock:()=>{if(spend(S,stockCost(S))){stock(S);refresh()}},
 forge:()=>{const t=forge(S,fsel);fsel=[];if(!t)return view();[180,260,520].forEach((x,i)=>setTimeout(()=>snd(x,.16,'square',.09,x*1.4),i*130));award();refresh();if(t.p)reveal(t);else toast(`De la forja sale: ${iname(t)} (${RAR[t.r][0].toLowerCase()}).`)},unsel:()=>{fsel=[];view()},
 hatch:()=>{const r=hatch(S);if(!r)return;award();refresh();const P=PETS[r.k];box(`<div class="reveal"><small>${r.dup?'Ya la conocías':'Mascota nueva'}</small><div class="halo"><canvas data-pet="${r.k}"></canvas></div><h2>${P.n}</h2><p class="pow">${r.dup?`+${r.dup} huellas para subir su rareza.`:P.d}</p><div class="row mid"><button class="hot" id="shut">Seguir</button></div></div>`);[330,440,660].forEach((x,i)=>setTimeout(()=>snd(x,.3,'triangle',.1,x),i*120))},
 copy:()=>{const c=encode(S);$('code').value=c;$('code').select();navigator.clipboard.writeText(c).then(()=>note('Código copiado.'),()=>note('Selecciona el código y cópialo a mano.'))}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.id&&IDS[b.id])return IDS[b.id]();for(const k in b.dataset)if(DATA[k]&&k!=='stay')return DATA[k](b.dataset[k],b)});
document.addEventListener('change',e=>{const i=e.target.id;if(i==='sort')sortK=e.target.value;else if(i==='filt')filt=e.target.value;else if(i==='asell'){S.asell=+e.target.value;save()}else if(i==='nm'){S.name=e.target.value.trim().slice(0,16)||CLASE[S.cl].n;e.target.blur();return refresh()}else return;view()});
document.addEventListener('input',e=>{if('cam'in e.target.dataset)return camPon(+e.target.value);const k=e.target.dataset&&e.target.dataset.vol;if(k){S[k]=+e.target.value;vol();save();if(k==='vs')thud(1)}});
let grab=null;document.addEventListener('pointerdown',e=>{if(e.target.id==='hero'){grab=e.clientX;spin=false}});addEventListener('pointermove',e=>{if(grab!==null){yaw+=(e.clientX-grab)/90;grab=e.clientX}});for(const t of['pointerup','pointercancel'])addEventListener(t,()=>grab=null);
