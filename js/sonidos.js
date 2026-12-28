'use strict';
// Sonidos fabricados por código: cada uno es una lista de capas. sonHace(nombre, semilla) devuelve las muestras. Sin audio del navegador: se prueba con node.
// Capas: r ruido filtrado, t tono, v voz con dos formantes, g granos sueltos.
//  d duración, en: cuándo empieza, a: ataque, f: recorrido de frecuencia, n: nivel
const SONR=24000;
const SON=(()=>{
 const R=(tipo,d,f,n,o)=>({c:'r',tipo,d,f,n,...o}),T=(onda,d,f,n,o)=>({c:'t',onda,d,f,n,...o}),V=(d,f,form,n,o)=>({c:'v',d,f,form,n,...o}),G=(cant,d,f,n,o)=>({c:'g',cant,d,f,n,...o});
 // La primera cifra es el volumen final
 return{
 // Arma al aire y al pegar, por clase
 zas_guerrero:[.3,R('bp',.24,[500,1900,600],1,{a:.09,q:1.6})],zas_asesina:[.22,R('bp',.13,[2200,5200,2600],1,{a:.04,q:2.2})],zas_nigromante:[.26,R('bp',.28,[380,1300,420],1,{a:.1,q:2}),T('sin',.3,[210,150],.25,{a:.08})],
 zas_mago:[.2,T('sin',.2,[700,1500],.7,{vib:[28,.05]}),R('hp',.16,[4000,7000],.3,{a:.03})],zas_arquero:[.3,T('tri',.13,[330,180],.9,{fm:[2.7,1.2]}),R('bp',.16,[2600,1200],.5,{a:.02})],
 pega_guerrero:[.6,R('lp',.16,[2600,240],1),T('sin',.18,[150,55],1),T('cua',.09,[1900,1500],.1,{fm:[1.41,2]})],pega_asesina:[.42,R('hp',.07,[3800,2600],1),T('tri',.08,[900,300],.5),R('lp',.09,[900,200],.6)],pega_nigromante:[.5,R('lp',.18,[1500,200],1),T('sin',.22,[190,70],.8),G(5,.14,[900,2200],.4)],
 pega_mago:[.42,T('sin',.16,[1300,420],.8,{fm:[1.5,1.5]}),R('bp',.12,[3200,900],.6)],pega_arquero:[.5,R('lp',.07,[3200,500],1),T('tri',.12,[260,110],1),R('bp',.05,[1700,1500],.5,{en:.03})],
 critico:[.5,R('lp',.3,[4200,160],1),T('sin',.32,[190,38],1),T('sin',.4,[1760,1740],.16,{fm:[2.76,1.4]})],bloqueo:[.4,T('sin',.38,[1240,1210],.8,{fm:[2.41,2.2]}),R('hp',.04,[5000,3000],.8)],
 recibe:[.7,R('lp',.2,[1400,150],1),T('sin',.24,[170,48],1),R('bp',.1,[2300,900],.5)],rueda:[.3,R('bp',.26,[300,900,260],1,{a:.08,q:.9}),G(7,.24,[250,900],.35)],
 // Explosiones por elemento
 fuego:[.75,R('lp',.75,[2600,130],1,{a:.012}),T('sin',.5,[120,36],.9),G(22,.7,[700,3600],.4)],meteoro:[1,R('lp',1.5,[3400,70],1,{a:.008}),T('sin',1.1,[95,24],1),G(40,1.3,[400,2800],.45),R('bp',.9,[500,110],.6,{en:.12,a:.1})],
 hielo:[.6,G(26,.6,[2400,8200],.9,{q:9}),R('hp',.2,[3500,6500],.55),T('sin',.5,[2300,1900],.18,{fm:[1.73,1.6]}),T('sin',.55,[3100,3000],.12,{en:.07})],
 arcano:[.5,T('sin',.55,[340,980,260],.8,{fm:[1.5,2.4]}),R('bp',.4,[900,2600],.4,{a:.05,q:2}),T('sin',.35,[110,50],.7)],tierra:[.8,R('lp',.7,[700,70],1,{a:.01}),T('sin',.6,[85,28],1),G(18,.6,[140,900],.7,{l:.03})],
 alma:[.5,V(.8,[240,130],[500,1300],.9,{a:.08,vib:[7,.05]}),R('bp',.6,[1200,400],.4,{a:.1,q:3}),T('sin',.4,[120,45],.6)],filo:[.5,R('hp',.08,[3000,5000],1),T('sin',.3,[1700,1650],.5,{fm:[2.3,2]}),R('lp',.1,[900,200],.8)],
 sombra:[.42,R('bp',.45,[2400,260],1,{a:.02,q:1.2}),T('sin',.4,[260,70],.6)],impacto:[.6,R('lp',.3,[1600,120],1),T('sin',.3,[130,42],1)],trueno:[.75,G(16,.12,[1800,7500],1,{l:.012}),R('hp',.07,[2600,1500],1),R('lp',.9,[1800,90],.75,{en:.03,a:.01}),T('sie',.12,[900,90],.35)],
 // Lanzamientos
 fuegoL:[.4,R('lp',.42,[400,2200,700],1,{a:.14}),G(9,.4,[900,3000],.3)],arcanoL:[.36,T('sin',.42,[380,1300],.8,{a:.05,fm:[2,1.6]}),T('sin',.4,[570,1950],.3,{en:.05,vib:[18,.03]})],viento:[.42,R('bp',2.4,[500,1300,700,1100,400],1,{a:.5,q:2.4}),R('hp',2.2,[3500,5200,3000],.18,{a:.6})],
 almaL:[.42,V(.9,[95,150,80],[420,900],1,{a:.15,r:.3}),T('sin',.8,[190,285],.35,{a:.2,vib:[5,.03]})],huesos:[.42,G(13,.42,[500,1900],1,{q:12,l:.022}),R('lp',.25,[500,150],.4)],drena:[.4,V(.7,[320,120],[700,1500],.8,{a:.1,vib:[11,.09]}),R('bp',.6,[1500,350],.5,{a:.1,q:4})],
 burbuja:[.4,...[0,.09,.16,.27,.34].map((en,i)=>T('sin',.1,[260+i*60,620+i*90],.8,{en})),R('lp',.5,[700,300],.3,{a:.1})],sombraL:[.36,R('bp',.34,[300,2600],1,{a:.2,q:1.6}),T('sin',.3,[90,240],.5,{a:.1})],cuchillas:[.38,...[0,.05,.1].map(en=>R('bp',.12,[3000,6200,3200],.8,{en,a:.03,q:2.4})),T('sin',.35,[2600,2550],.2,{fm:[1.6,1.8]})],
 cuerda:[.42,T('tri',.2,[290,150],1,{fm:[3.1,1.4]}),...[0,.03,.06].map(en=>R('bp',.18,[2900,1200],.5,{en,a:.02}))],cuerdaG:[.5,T('tri',.34,[190,90],1,{fm:[2.6,2]}),R('bp',.4,[4200,900],.7,{a:.03,q:2})],muelle:[.4,T('cua',.05,[1100,700],.5),T('sin',.22,[520,900],.5,{en:.04,vib:[34,.12]}),R('hp',.05,[3000,4000],.6,{en:.03})],
 giro:[.42,...[0,.17,.34].map(en=>R('bp',.24,[420,1800,500],.9,{en,a:.09,q:1.6}))],empuje:[.45,R('bp',.4,[260,1500],1,{a:.2,q:1.1}),T('sin',.3,[80,150],.6,{a:.08})],acero:[.42,T('sin',.8,[620,612],.8,{fm:[2.41,2.6]}),T('sin',.6,[930,925],.3,{fm:[1.7,1.6]}),R('lp',.12,[900,200],.8)],grito:[.55,V(.7,[150,230,160],[720,1250],1,{a:.05,r:.35}),R('bp',.6,[900,700],.3,{a:.05})],
 furia:[.85,R('lp',.9,[3000,80],1,{a:.01}),T('sin',.8,[130,28],1),V(.8,[120,260,110],[650,1200],.6,{a:.06,r:.5}),T('sie',.5,[90,360],.25,{a:.1})],
 // Criaturas: queja (q_) y muerte (m_) por familia, más el rugido de los jefes. El tamaño cambia el tono al sonar
 q_blando:[.4,R('lp',.14,[1200,400],.7),T('sin',.16,[330,560,280],1)],m_blando:[.5,T('sin',.35,[480,90],1,{vib:[16,.14]}),R('lp',.3,[1500,250],.8),G(6,.25,[300,900],.5,{l:.03})],
 q_insecto:[.26,V(.13,[620,820,540],[2100,3900],1,{vib:[62,.12]}),G(4,.1,[2600,5200],.5)],m_insecto:[.36,V(.36,[760,240],[2000,3600],1,{vib:[44,.18]}),G(10,.3,[1500,4200],.6)],
 q_ave:[.26,T('sie',.13,[1500,2300,1300],.4,{vib:[40,.05]}),R('bp',.12,[2800,2000],.3,{q:3})],m_ave:[.34,T('sie',.36,[2100,700],.4,{vib:[24,.1]}),R('bp',.3,[1400,500],.5,{a:.05})],
 q_bestia:[.4,V(.2,[250,320,190],[640,1500],1,{r:.3})],m_bestia:[.5,V(.55,[300,340,95],[620,1300],1,{r:.35,vib:[9,.05]})],
 q_piedra:[.4,G(7,.14,[260,1300],1,{q:5,l:.02}),T('sin',.13,[130,70],.7)],m_piedra:[.6,G(26,.65,[160,1100],1,{q:4,l:.035}),R('lp',.55,[700,90],.7),T('sin',.4,[90,32],.8)],
 q_hueso:[.36,G(5,.12,[800,2300],1,{q:13,l:.02}),V(.13,[180,140],[500,1700],.35,{r:.5})],m_hueso:[.5,G(20,.6,[500,2200],1,{q:12,l:.024}),V(.4,[170,70],[450,1200],.5,{r:.5})],
 q_espectro:[.3,V(.26,[430,620,380],[900,1700],.8,{a:.04,vib:[9,.07]}),R('bp',.22,[1700,900],.3,{a:.05,q:4})],m_espectro:[.42,V(.8,[640,760,170],[850,1500],.9,{a:.05,vib:[8,.09]}),R('bp',.7,[2200,400],.4,{a:.1,q:4})],
 q_reptil:[.32,R('hp',.2,[3600,5600,3200],1,{a:.02}),V(.14,[170,120],[520,1400],.6,{r:.5})],m_reptil:[.42,V(.45,[210,75],[560,1250],1,{r:.6}),R('hp',.5,[4600,2600],.6,{a:.03})],
 q_planta:[.36,G(7,.16,[300,1500],1,{q:7,l:.018}),V(.16,[130,105],[380,900],.6,{r:.3})],m_planta:[.5,G(20,.5,[220,1500],1,{q:7,l:.025}),V(.5,[150,60],[380,850],.7,{r:.35}),R('hp',.4,[2600,1800],.2,{a:.05})],
 q_gallina:[.3,V(.07,[620,760],[1100,2300],1,{r:.25}),V(.16,[700,1050,640],[1200,2500],1,{en:.09,a:.01,r:.25})],m_gallina:[.42,...[0,.09,.18].map(en=>V(.07,[600,720],[1100,2300],.8,{en,r:.25})),V(.42,[760,1180,420],[1200,2500],1,{en:.27,a:.02,r:.3,vib:[13,.05]})],
 q_huevo:[.34,G(5,.08,[2200,4200],1,{q:9}),T('sin',.08,[700,1000],.6)],m_huevo:[.45,G(14,.2,[1600,4600],1,{q:8}),R('lp',.22,[1300,250],.8,{en:.04}),T('sin',.12,[420,160],.5,{en:.05})],
 q_humano:[.36,V(.17,[190,235,150],[680,1300],1,{r:.2})],m_humano:[.46,V(.5,[230,270,95],[700,1200],1,{r:.25,vib:[6,.04]})],
 q_igneo:[.36,R('lp',.2,[1500,500],.8),G(6,.18,[1200,3800],.6),V(.14,[200,150],[600,1200],.5,{r:.5})],m_igneo:[.55,R('lp',.6,[2400,150],1,{a:.02}),G(20,.6,[900,3800],.6),V(.4,[230,70],[600,1100],.5,{r:.5})],
 rugido:[.8,V(1.4,[85,150,120,52],[520,1050],1,{a:.14,r:.55,vib:[6,.05]}),R('lp',1.2,[500,900,200],.45,{a:.2}),T('sin',1.2,[62,38],.5,{a:.15})],alerta:[.3,V(.24,[260,400],[700,1600],1,{a:.02,r:.2})],escupe:[.34,R('bp',.14,[700,2200],1,{a:.03}),T('sin',.13,[260,520],.7)],
 // Mundo
 cae:[.75,R('lp',.5,[900,80],1),T('sin',.45,[95,30],1),G(9,.4,[160,900],.6,{l:.03})],vasija:[.45,G(17,.32,[1400,5200],1,{q:9}),R('hp',.06,[2500,1800],.8)],chapoteo:[.24,R('bp',.18,[900,1900,700],1,{a:.02,q:1.2}),T('sin',.08,[420,900],.3,{en:.05})],quema:[.2,R('hp',.16,[2600,4200],.6),G(6,.16,[1600,4200],.8)],
 vuelo:[.42,...[0,.2,.4].map((en,i)=>R('lp',.22,[350,1300+i*150,300],.9,{en,a:.09}))],moneda:[.17,T('sin',.22,[1980,1975],.8,{fm:[2.8,.9]}),T('sin',.2,[2640,2635],.5,{en:.05})],
 // Ambiente
 pajaro:[.12,...[0,.13,.23,.4].map((en,i)=>T('sin',.09,i%2?[2900,3700]:[3900,3000],.9,{en,a:.015}))],pajaro2:[.1,T('sin',.5,[2300,2700,2250],1,{a:.05,vib:[17,.07]})],grillo:[.07,...[0,.06,.12,.3,.36,.42].map(en=>T('sin',.04,[4300,4250],1,{en,a:.01}))],buho:[.2,T('sin',.22,[390,360],1,{a:.05}),T('sin',.5,[380,330],1,{en:.36,a:.07})],
 rana:[.14,...[0,.16].map(en=>V(.12,[120,150],[640,1700],1,{en,vib:[38,.25]}))],cuervo:[.12,...[0,.34].map(en=>V(.22,[430,360],[1050,1900],1,{en,r:.7}))],brasa:[.13,G(8,.5,[700,3000],1)],gota:[.16,T('sin',.09,[900,1500],1),T('sin',.09,[900,1480],.3,{en:.17}),T('sin',.09,[900,1460],.12,{en:.34})],crujido:[.13,G(9,.4,[180,700],1,{q:9,l:.03})],
 l_viento:[1,R('bp',5,[240,400,270,460,240],1,{q:2.6,bucle:1})],l_agua:[1,R('bp',4,[700,1100,800,1300,700],.8,{q:.7,bucle:1}),R('hp',4,[3200,3200],.12,{bucle:1})],l_lava:[1,R('lp',5,[130,210,120,240,130],1,{bucle:1})],l_cueva:[1,R('lp',5,[110,160,100,150,110],1,{bucle:1}),T('sin',5,[55,55],.12,{bucle:1})]}})();
// Familia de voz de cada criatura
const SONF={};for(const[f,l]of Object.entries({blando:'zombi ranadardo babosa babosita lodo hongo gusano rana sapo ahogado',insecto:'aranavidrio polilla avispa arana libelula escorpion escarabajo reinavispa viudamadre nodriza mimo',ave:'murcisangre buho buitre murcielago pinguino pollito',gallina:'gallinaninja gallinaescudo gallinabruja gallinagorda sargento brujamayor gallinaoro',huevo:'huevito huevopodrido huevodorado',humano:'vampiro siervo sepulturero bruja condesa verdugo conde farolero reinahadas lancero cerbatana chaman granchaman cuidador capataz juanchala',bestia:'perrohueso ciervoluz zorroluz loboluz jaguar mono jabali topo cabra zorro ciervo duende lobo yeti tigre lobofiero mamut colmillar diablillo capitan',piedra:'gargola armadura prismon erizo prismamayor totemjade idolo estatua idolodoble jaguarpiedra golem bronce yunque reinacuarzo herrumbre cangrejo',hueso:'soldado sincabeza escudero jinete reymuerto esqueleto caballero faraon enterrador rey',espectro:'fantasma cuervero hada acechador devoraluz umbra nocturno eclipse mascara anima ventisca espanta',reptil:'dragoncristal caiman anaconda anacondareina emplumada vibora cocodrilo cobra hidra guiverno',planta:'ahorcado bailarin carnivora liana espora tocon cactus zarza brote setarey',igneo:'magmo fatuo salamandra ceniza forjador'}))l.split(' ').forEach(k=>SONF[k]=f);
const SONH={torbellino:'giro',carga:'empuje',grito:'grito',salto:'empuje',muro:'acero',terremoto:'empuje',bola:'fuegoL',nova:'arcanoL',parpadeo:'arcanoL',cadena:'trueno',ventisca:'viento',meteoro:'fuegoL',abanico:'cuerda',atras:'cuerda',trampa:'muelle',perforante:'cuerdaG',lluvia:'cuerda',halcon:'q_ave',esqueletos:'huesos',lanza:'huesos',drenar:'drena',nube:'burbuja',estallido:'almaL',liche:'almaL',paso:'sombraL',cuchillas:'cuchillas',humo:'sombraL',veneno:'burbuja',senuelo:'sombraL',danza:'giro'};
const SONE={bola:'fuego',meteoro:'meteoro',hielo:'hielo',arcano:'arcano',orbe:'arcano',tierra:'tierra',fisura:'tierra',hueso:'alma',trampa:'filo',sombra:'sombra',golpe:'impacto',agujero:'meteoro'};
function sonHace(nombre,sem=1){
 const capas=SON[nombre].slice(1),N=Math.ceil(Math.max(...capas.map(c=>(c.en||0)+c.d))*SONR),o=new Float32Array(N),w=2*Math.PI/SONR;let s=(sem*7919+nombre.length*104729+nombre.charCodeAt(nombre.length-1)*31)>>>0||1;
 const az=()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296},ru=()=>az()*2-1;
 // recorrido de frecuencia en escala musical
 const camino=(f,j)=>{const l=f.map(x=>Math.log(x*j)),n=l.length-1;return u=>{const p=u*n,i=Math.min(n-1,p|0);return Math.exp(l[i]+(l[i+1]-l[i])*(p-i))}};
 const filtro=()=>{let a=0,b=0;return(x,f,q,m)=>{const g=Math.min(1.2,2*Math.sin(Math.PI*Math.min(f,SONR/6.5)/SONR));a+=g*b;const h=x-a-b/q;b+=g*h;return m==='lp'?a:m==='hp'?h:b}};
 for(const c of capas){const n=Math.floor(c.d*SONR),i0=Math.floor((c.en||0)*SONR),j=1+ru()*(c.bucle?0:.05),at=(c.a||.003)*SONR,env=i=>c.bucle?1:(i<at?i/at:Math.exp(-4.5*(i-at)/(n-at)))*Math.min(1,(n-i)/240);
  if(c.c==='g'){for(let k=0;k<c.cant;k++){const t=i0+Math.floor(Math.pow(az(),1.8)*n*.92),f=c.f[0]*Math.pow(c.f[1]/c.f[0],az()),l=Math.floor((c.l||.014)*SONR*(.6+az())),F=filtro(),v=c.n*(.35+az()*.65)*(1-.6*(t-i0)/n);for(let i=0;i<l&&t+i<N;i++)o[t+i]+=F(i<30?ru()*2:ru()*.25,f,c.q||4,'bp')*v*Math.exp(-5*i/l)*Math.min(1,(l-i)/40)}continue}
  const f=camino(c.f,j),F=filtro(),F2=filtro(),cola=c.bucle?Math.floor(n*.12):0;let p=0,pm=0,r=0,lento=0;const val=u=>{let y;const fr=f(Math.min(1,u))*(c.vib?1+Math.sin(u*c.d*c.vib[0]*6.283)*c.vib[1]:1);
    if(c.c==='r')y=F(ru(),fr,c.q||.9,c.tipo)*(c.tipo==='lp'?Math.min(4,Math.sqrt(3000/fr)):1);
    else{if(c.c==='v'){lento+=(ru()-lento)*.02;r=lento*(c.r||0)*6}p+=w*fr*(1+r*.25);if(c.fm){pm+=w*fr*c.fm[0];y=Math.sin(p+Math.sin(pm)*c.fm[1]*(1-u*.7))}else{const q=p/6.28318%1;y=c.c==='v'||c.onda==='sie'?q*2-1:c.onda==='cua'?(q<.5?1:-1):c.onda==='tri'?Math.abs(q*4-2)-1:Math.sin(p)}
     if(c.c==='v'){y=y*(1-(c.r||0)*.35*az());y=F(y,c.form[0],5,'bp')+F2(y,c.form[1],6,'bp')*.55+y*.12}}return y};
  if(cola){const b=new Float32Array(n+cola);for(let i=0;i<n+cola;i++)b[i]=val((i%n)/n);for(let i=0;i<n;i++){const k=i<cola?i/cola:1;o[i]+=(b[i]*Math.sqrt(k)+(i<cola?b[n+i]*Math.sqrt(1-k):0))*c.n}}
  else for(let i=0;i<n&&i0+i<N;i++)o[i0+i]+=val(i/n)*env(i)*c.n}
 let m=0;for(let i=0;i<N;i++){o[i]=Math.tanh(o[i]*1.1);m=Math.max(m,Math.abs(o[i]))}m=m||1;for(let i=0;i<N;i++)o[i]/=m;return o}
