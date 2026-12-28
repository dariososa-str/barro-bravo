'use strict';
// Curva de 60 horas de farmeo efectivo, tiempo real, fuentes de experiencia, clases y grupos.
// MEDIDO: ritmo del jugador simulado y proporción de caminata (farmeo.js). SUPUESTO: todo lo marcado con S.
const{G}=require('./comun'),META=60,HUM=.5; // S: una persona rinde la mitad que el simulador
const RIT=[[1,3400],[5,3400],[20,2900],[50,1340],[200,1340]],rit=l=>{const i=Math.max(1,RIT.findIndex(r=>r[0]>=l)),a=RIT[i-1],b=RIT[i];return HUM*(a[1]+(b[1]-a[1])*(l-a[0])/(b[0]-a[0]))};
const xpB=l=>G.winXp(l)*.16/3,f0=l=>1.2+.168*l;let s=0;for(let l=1;l<200;l++)s+=f0(l);const min=l=>f0(l)*META*60/s,nec=l=>Math.round(rit(l)*xpB(l)*min(l)/60);
let a=0,h=0,hoy=0;const hs={};for(let l=1;l<200;l++){a+=nec(l);hoy+=G.need(l);h+=min(l)/60;hs[l+1]=h;if([1,9,19,49,99,124,149,174,199].includes(l))console.log('nivel',l+1,'| pide el anterior',nec(l),'(hoy',G.need(l)+')','| acumulado',a,'(hoy',hoy+')','| min',min(l).toFixed(1),'| h',h.toFixed(1),'| comunes eq.',Math.round(nec(l)/xpB(l)))}
let mm=0;for(let l=1;l<200;l++)mm+=min(l)*min(l);const pesado=mm/(META*60);console.log('minutos del nivel promedio, ponderado por tiempo',pesado.toFixed(1));
for(const hu of[.35,.5,.7])console.log('si la persona rinde',hu,'del simulador: horas efectivas',(META*HUM/hu).toFixed(0));
// Tiempo real. caminata/efectivo: medido .89 en el simulador a 50+; una persona pelea al doble de tiempo, así que la mitad
const real=(n,cam,inv,fab,mue,otro)=>{const m=mue*(1+pesado*.25),t=META*(1+cam+(inv+fab+m+otro)/60);console.log(n,'caminata',(META*cam).toFixed(0),'inventario',META*inv/60,'fabricar',META*fab/60,'caídas',(META*m/60).toFixed(1),'otros',META*otro/60,'TOTAL',t.toFixed(0))};
real('bajo ',.30,3,2,.5,2);real('medio',.45,5,4,1,4);real('alto ',.58,7,8,2,8);
console.log('una caída cuesta en promedio',(pesado*.25).toFixed(1),'min de farmeo; a nivel 150',(min(150)*.25).toFixed(1));
for(const l of[20,50,100,150,199])console.log('nivel',l,'valor de 1 min de farmeo efectivo:',Math.round(nec(l)/min(l)),'XP;  secundaria (10)',Math.round(nec(l)/min(l)*10),' principal (20)',Math.round(nec(l)/min(l)*20),' mazmorra normal (12)',Math.round(nec(l)/min(l)*12),' = % del nivel',[10,20,12].map(m=>Math.round(m/min(l)*100)).join('/'));
// Clases: ritmo relativo medido
for(const[c,r]of[['guerrero',.84],['mago',1.24],['nigromante',1.01],['asesina',1.07],['arquero',.83]])console.log(c,'horas efectivas',(META/r).toFixed(0));
// Grupos (modelo, no medición). S: vida x(1+.75(n-1)), eficiencia 1-.03(n-1)
const META_G={1:1,2:1.1,3:1.13,4:1.15,5:1.18,6:1.2,8:1.22,10:1.25},CAM=.45;for(const n in META_G){const H=1+.75*(n-1),v=e=>1.45/(1/(n*e/H)+CAM),e=1-.03*(n-1),x=META_G[n]/v(e);console.log('grupo',n,'vida x'+H.toFixed(2),'ritmo sin bono',v(e).toFixed(2),'bono de XP x'+x.toFixed(2),'horas de campo por persona',(META*1.45/META_G[n]).toFixed(0),'| ritmo con eficiencia -20%/+15%',(v(e*.8)*x).toFixed(2),(v(e*1.15)*x).toFixed(2))}
// Botín y forja con la nueva curva
const lapso=(l,hs)=>{let t=0,n=0;while(t<hs*60&&l+n<200)t+=min(l+n++);return n};for(const l of[20,50,100,150])console.log('conjunto elegido, 40 objetos a 20/h (2 h) y 3,3 h con 60% propio: niveles que pasan desde',l,':',lapso(l,2),lapso(l,3.3));
for(const[l,n]of[[10,2.8],[50,11.5],[100,22.5],[150,33.5]]){let t=0;for(let i=0;i<n;i++)t+=min(l+i)*Math.min(1,n-i);console.log('+5 a nivel',l,'dura',(t/60).toFixed(1),'h')}
