'use strict';
// La Pradera: entrar y salir, charlas, encargos, mapa y avisos. El control y el marcador son los de ui/cueva.js.
let prHabla=null,prMapa=null,prT=0;
function praderaPanel(){const P=S.pra,l=[['Lugares',praCuenta(P.m),LUGAR.length],['Muñecos de barro',praCuenta(P.f),FIGURA.length],['Cofres',praCuenta(P.c),COFRE.length],['Piedras despiertas',praCuenta(P.t),PIEDRA.length]];
 return`<h2>La Pradera Vieja</h2><p>Un mundo abierto para recorrer a pie: una aldea con gente que necesita ayuda, campamentos de monstruos, un río, un bosque, ruinas y secretos. Si caes, vuelves a la aldea sin perder nada.</p><p><button class="hot" data-pra="abre" ${dis(busy)}>Explorar la Pradera</button></p>
<div class="st">${l.map(([a,b,c])=>`<div><b>${b} de ${c}</b>${a}</div>`).join('')}</div><h3>Encargos</h3>${praLista(S).length?`<ul class="tips">${praLista(S).map(k=>`<li><b>${ENCARGO[k].n}.</b> ${praTexto(S,k)} (${praHecho(S,k)} de ${ENCARGO[k].g})</li>`).join('')}</ul>`:'<p>No tienes encargos en curso. Habla con la gente de la aldea.</p>'}
<h3>Controles</h3><p>Los mismos de la cueva. Además, <b>E</b> habla con la gente y usa lo que tengas cerca.</p>`}
function praderaAbre(donde){
 if(CU||busy)return;if(S.pend)return levelUp();if(!on3())return toast('La Pradera necesita el modo 3D. Actívalo en Partida.');
 const C=praderaNueva(S,donde);cuVuelve=false;if(!CV3)CV3=makeCueva3D(D3.kit);S.chain=false;save();prHabla=null;prT=0;prMapa=null;cuEntra(C);if(donde!=='cueva'){S.pra.m[0]=1;cuAviso('La Pradera Vieja',praCuenta(S.pra.q)?LUGAR[0].d:'La Abuela Greda te espera junto a su choza. Acércate y pulsa '+(cuTouch?'Hablar.':'E.'),4600)}}
function praderaGuarda(){const C=CU,o=praderaCobra(S,C);save();if(o){if(o.items.length&&!S.tip.praeq){S.tip.praeq=1;cuAviso('Tienes un objeto nuevo','Pulsa Pausa y elige Equipo para ponértelo.',4200)}if(o.sold)toast('Mochila llena: vendiste lo que no entraba.');noteLeg(S);award()}return o}
function praderaSale(){if(!CU||!CU.campo)return;praderaGuarda();CU=null;busy=false;cuPause=false;document.body.classList.remove('encueva');$('cue').hidden=true;$('cuusa').hidden=true;if(MU)MU.boss(false);hideBox();foe=null;size();setup();save();view();topUI();acts()}
function praderaSube(){hideBox();cuK={};praderaHeroe(S,CU);cuBotones();save();CV3.wave(CU.h.x,CU.h.z,3,'#ffd447');[392,523,659,784].forEach((x,i)=>setTimeout(()=>snd(x,.25,'triangle',.11,x),i*90))}
function praderaPausa(){cuPause=true;cuK={};cuM.down=false;box(`<h2>Pausa</h2>${praLista(S).length?`<ul class="tips">${praLista(S).map(k=>`<li><b>${ENCARGO[k].n}.</b> ${praTexto(S,k)} (${praHecho(S,k)} de ${ENCARGO[k].g})</li>`).join('')}</ul>`:'<p>No tienes encargos en curso.</p>'}<p>Muñecos de barro: <b>${praCuenta(S.pra.f)} de ${FIGURA.length}</b>. Cofres: <b>${praCuenta(S.pra.c)} de ${COFRE.length}</b>.</p><p class="fine">Todo se guarda solo.</p><p class="row"><button class="hot" id="cusigue">Seguir</button><button id="praequipo">Equipo</button><button id="prasale">Salir de la Pradera</button></p>`)}
function praderaEquipo(){cuPause=true;const l=S.bag.slice(-12).reverse();box(`<h2>Equipo</h2><p>Lo último que juntaste. Para vender o mejorar, usa las secciones del campamento.</p><p class="row"><button id="prabest" class="hot">Ponerme lo mejor</button><button id="cusigue">Volver a la Pradera</button></p><div class="grid">${l.map(t=>card(t,`<button data-prawear="${t.i}">Ponérmelo</button>`,1)).join('')||'<p>Tu mochila está vacía.</p>'}</div>`)}

// ---------- Charlas ----------
const praPremio=k=>{const p=ENCARGO[k].p;return['monedas','experiencia',p.item?`un objeto de calidad ${RAR[p.item][0].toLowerCase()}`:'',p.bones?`${p.bones} ${p.bones>1?'huesos':'hueso'}`:'',p.eggs?'un huevo':''].filter(Boolean).join(', ')};
const praBox=(t,ops)=>box(`<div class="charla"><h2>${GENTE[prHabla].n}</h2><p>${t}</p><p class="row">${ops}</p></div>`);
function praderaToca(){const C=CU;if(!C||!C.campo||C.over||cuPause||!$('modal').hidden)return;const r=praderaUsa(S,C);if(!r)return;cuK={};cuM.down=false;
 if(r.habla){prHabla=r.habla;snd(300,.08,'triangle',.1,420);setTimeout(()=>snd(380,.1,'triangle',.1,300),90);return praderaCharla()}
 if(r.cueva)box(`<h2>La Cueva Honda</h2><p>De adentro llega un ronquido. Puedes bajar hasta la profundidad ${cueMax(S)}.</p><p class="row"><button class="hot" id="pracueva">Bajar</button><button id="prano">Todavía no</button></p>`)}
function praderaCharla(){const id=prHabla,q=praDe(S,id),chau='<button id="prano">Hasta luego</button>',tienda=id==='trueque'?'<button class="hot" data-pra="tienda">Ver qué vendes</button>':'';
 if(!q)return praBox(pick(GENTE[id].c),tienda+chau);const[k,e]=q,E=ENCARGO[k];
 if(e==='nuevo')return praBox(`${k==='caza'?`Los ${praPresa(S)[1]} están bravos. Si cazas ${E.g}, te pago.`.replace('Los arañas están bravos','Las arañas están bravas'):E.t}<br><small>Premio: ${praPremio(k)}.</small>`,`<button class="hot" data-pra="si:${k}">Cuenta conmigo</button><button id="prano">Ahora no</button>`);
 if(e==='listo')return praBox(k==='caza'?'¡Buen trabajo! Ya se respira más tranquilo.':E.f,`<button class="hot" data-pra="cobra:${k}">Recibir el premio</button>`);
 praBox(`${praTexto(S,k)}. Llevas ${praHecho(S,k)} de ${E.g}.<br><small>${pick(GENTE[id].c)}</small>`,chau)}
function praderaTienda(){prHabla='trueque';box(`<h2>Trueque, el mercader</h2><p>Tienes ${fmt(S.gold)} monedas. Lo que compras va a tu mochila.</p><p class="row"><button id="prano">Hasta luego</button></p><div class="grid">${S.shop.slice(0,6).map(t=>card(t,`<button class="hot" data-prabuy="${t.i}" ${dis(S.gold<bprice(t)||S.bag.length>=S.cap)}>Comprar por ${fmt(bprice(t))}</button>`,1)).join('')||'<p>Agotado. Vuelve otro día.</p>'}</div>`)}
function praderaOpcion(v){const[a,k]=v.split(':');if(a==='abre')return praderaAbre();if(!CU)return;if(a==='tienda'){praderaGuarda();return praderaTienda()}
 if(a==='si'&&praAcepta(S,CU,k)){hideBox();cuAviso(ENCARGO[k].n,praTexto(S,k),4200);snd(440,.2,'triangle',.1,660);save();cuMapa()}
 if(a==='cobra'){const o=praEntrega(S,CU,k);if(!o)return;save();award();cheer(.35);[392,523,659,784].forEach((x,i)=>setTimeout(()=>snd(x,.3,'triangle',.11,x),i*100));cuMapa();
  box(`<h2>Encargo cumplido</h2><div class="st">${[['Monedas',o.gold],['Experiencia',o.xp],['Huesos',o.bones],['Huevos',o.eggs]].filter(x=>x[1]).map(([a,b])=>`<div><b>+${fmt(b)}</b>${a}</div>`).join('')}</div>${o.item?`<div class="grid">${card(o.item,S.bag.includes(o.item)?`<button data-prawear="${o.item.i}">Ponérmelo</button>`:'',1)}</div>`:''}${o.eggs?'<p>El huevo se incuba en Luchador, Mascotas.</p>':''}<p class="row"><button class="hot" id="prano">Seguir</button></p>`)}}

// ---------- Marcador, mapa y avisos ----------
const praVerbo=p=>p.k==='gente'?`Hablar con ${GENTE[p.id].n.split(',')[0]}`:p.act;
function praderaHud(){const p=CU.cerca,u=$('cuusa'),b=$('cubot').querySelector('.usa'),t=p?praVerbo(p)+(cuTouch?'':' · E'):'';if(u.hidden===!!p)u.hidden=!p;if(p&&u.textContent!==t)u.textContent=t;if(b){b.hidden=!p;const x=!p||p.k==='gente'?'Hablar':'Usar';if(b.firstChild.textContent!==x)b.firstChild.textContent=x}}
const praderaLista=()=>praLista(S).map(k=>{const n=praHecho(S,k),g=ENCARGO[k].g;return`<i class="enc ${n>=g?'ok':''}">${n>=g?`Vuelve con ${GENTE[ENCARGO[k].de].n.split(',')[0]}`:praTexto(S,k)+(g>1?` ${n}/${g}`:'')}</i>`}).join('');
function praderaLugar(i){const r=LUGAR[i];cuAviso(r.n,r.d,2800);snd(330,.35,'sine',.08,440)}
function praderaMapa(){const C=CU,c=$('cumap'),x=c.getContext('2d'),n=c.width/CN;if(!prMapa){prMapa=document.createElement('canvas');prMapa.width=prMapa.height=c.width;const m=prMapa.getContext('2d'),col=['#7fae4a','#cda06a','#4fb7c4','#4d7d34','#7f796f','#c0603a','#9a6a3f','#7a4f33','#e2c98c','#b8ac94','#7f796f'];for(let i=0;i<CN*CN;i++){m.fillStyle=col[C.terr[i]];m.fillRect(i%CN*n,Math.floor(i/CN)*n,n+.6,n+.6)}}
 x.clearRect(0,0,c.width,c.height);x.drawImage(prMapa,0,0);x.textAlign='center';x.textBaseline='middle';
 for(const r of C.R){if(S.pra.m[r.i]&&r.i)continue;if(r.i){x.fillStyle='#1c2a1fb8';x.beginPath();x.arc((r.x/CQ)*n,(r.z/CQ)*n,Math.max(r.w,r.h)*.62*n,0,7);x.fill();x.fillStyle='#d5eee8';x.font='26px "Lilita One",sans-serif';x.fillText('?',r.x/CQ*n,r.z/CQ*n)}}
 const pt=(p,col,s=6)=>{x.fillStyle='#1a0f1c';x.beginPath();x.arc(p.x/CQ*n,p.z/CQ*n,s+2.5,0,7);x.fill();x.fillStyle=col;x.beginPath();x.arc(p.x/CQ*n,p.z/CQ*n,s,0,7);x.fill()};
 for(const p of C.props){if(p.k==='gente'&&['nuevo','listo'].includes(C.marca[p.id]))pt(p,'#ffd447');if(p.k==='piedra'&&S.pra.m[p.room])pt(p,p.on?'#7fffd4':'#c9c3d6',5);if(p.k==='boca'&&S.pra.m[9])pt(p,'#8a5cd6',7)}
 for(const r of C.R)if(r.live)pt(r,'#ff3d5a',7);const h=C.h,X=h.x/CQ*n,Y=h.z/CQ*n;x.save();x.translate(X,Y);x.rotate(-h.dir);x.fillStyle='#fff';x.strokeStyle='#1a0f1c';x.lineWidth=4;x.beginPath();x.moveTo(0,13);x.lineTo(-9,-9);x.lineTo(0,-4);x.lineTo(9,-9);x.closePath();x.stroke();x.fill();x.restore()}
function praderaCuadro(raw,quiet){prT+=raw;if(prT<400)return;prT=0;cuMapa();const C=CU;if(quiet||C.over||C.pelea||C.h.st==='golpe')return;if(C.loot.gold||C.loot.xp||C.loot.items.length){if(!C.drops.length)praderaGuarda()}if(S.pend&&!C.mon.some(m=>m.hp>0&&!['duerme','vuelve'].includes(m.st))){cuK={};cuM.down=false;levelUp()}}
Object.assign(CUEV,{
 alerta:()=>{snd(200,.25,'square',.07,320);const l=[...new Set(CU.mon.filter(m=>m.room===CU.room&&CUTIP[m.k]&&!S.tip['c'+m.k]).map(m=>m.k))][0];if(l&&l!=='golem'){S.tip['c'+l]=1;cuAviso(BICHO[l].n,CUTIP[l],4600)}cuMapa()},
 calma:e=>{if(e.jefe&&MU)MU.boss(false)},ocupado:e=>cuAviso('Todavía hay monstruos',`Despeja primero: ${e.n}.`,2600),
 encargo:e=>{const k=e.id,E=ENCARGO[k];if(e.n>=E.g){cuAviso(E.n,`Vuelve con ${GENTE[E.de].n.split(',')[0]} para cobrar.`,3800);[523,784].forEach((x,i)=>setTimeout(()=>snd(x,.2,'triangle',.1,x),i*110))}cuMapa()},
 piedra:e=>{CV3.wave(e.x,e.z,4,'#7fffd4');CV3.light(e.x,e.z,'#7fffd4',5);CV3.burst(e.x,e.z,'#7fffd4',20,4,1.4);cuAviso('Una piedra despierta',e.n<3?`Llevas ${e.n} de 3.`:'',3000);[262,392,587].forEach((x,i)=>setTimeout(()=>snd(x,.6,'sine',.13,x),i*160));save()},
 sello:()=>{setTimeout(()=>{if(CU&&CU.campo){cuAviso('El Cementerio de Mamuts se abrió','Está al noroeste.',4600);CV3.shake(1);noise(90,1.2,.6)}},1700)},
 olla:e=>{CV3.burst(e.x,e.z,['#c79a4a','#fff6cf'],16,4)},cachorro:e=>{CV3.burst(e.x,e.z,['#ff7fa8','#fff'],22,4,1);cuSay(e.x,e.z,'¡Guau!','#ffd447',34,2);snd(520,.1,'square',.08,700);setTimeout(()=>snd(560,.1,'square',.08,760),140)},
 figura:e=>{CV3.burst(e.x,e.z,['#c96a3f','#ffd447'],18,4);cuAviso(`Muñeco de barro ${e.n} de ${FIGURA.length}`,`+${fmt(e.g)} monedas${e.p?` y ${e.p}`:''}`,3000);[659,880].forEach((x,i)=>setTimeout(()=>snd(x,.2,'triangle',.1,x),i*90));save()},
 baya:e=>{CV3.burst(e.x,e.z,'#e0244f',10,3);snd(600,.12,'sine',.1,900)}});
