'use strict';
// Atributos medios (40 personajes por clase), curva de experiencia actual y propuesta, y vida útil de una mejora.
const{G,rng,NIV,CL,prom,nivel,viste}=require('./comun');
for(const L of NIV)console.log('nivel',L,['basico','promedio','optimo'].map(q=>{const v=[],a=[],m=[];for(const cl of CL)for(let s=1;s<=40;s++){G.setRnd(rng(s*131+L+cl.length*7919+cl.charCodeAt(0)));const f=G.hero(viste(nivel(cl,L),q));v.push(f.max);a.push(f.atk);m.push(1-G.mit({lvl:L},f))}return q+' vida '+Math.round(prom(v))+' atk '+Math.round(prom(a))+' reduce '+Math.round(prom(m)*100)+'%'}).join(' | '),'| enemigo vida/atk',G.cuevaRef({},L).max.toFixed(0),G.cuevaRef({},L).atk.toFixed(0));
// Propuesta ANTERIOR (100 h, 400 bajas por hora); la vigente está en balance60.js. Supuestos: 400 bajas comunes equivalentes por hora y minutos(L) = 2 + 0,28 L
const KH=400,min=l=>2+.28*l,xpB=l=>G.winXp(l)*.16/3,nec=l=>Math.round(KH*xpB(l)*min(l)/60);let a=0,b=0,h=0;
for(let l=1;l<200;l++){a+=G.need(l);b+=nec(l);h+=min(l)/60;if([1,19,49,99,149,174,199].includes(l))console.log('hasta nivel',l+1,'| ultimo nivel hoy',G.need(l),'propuesto',nec(l),'| acumulado hoy',a,'propuesto',b,'| horas',h.toFixed(1),'| bajas del ultimo nivel',Math.round(nec(l)/xpB(l)))}
for(const kh of[200,400,800])console.log('si el ritmo real es',kh,'bajas/h: horas a 200 =',(h*KH/kh).toFixed(0));
// Una mejora de b% equivale a un arma de tantos niveles más
for(const l of[10,50,100,150,195])console.log('nivel',l,'niveles que tarda en igualarla una pieza igual sin mejorar:',[.03,.06,.1,.15,.22].map((b,i)=>'+'+(i+1)+': '+((8+3.2*l)*b/3.2).toFixed(1)).join('  '));
