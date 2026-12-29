'use strict';
// node perfiles.js clase nivel repeticiones [poder de +1..+5 en %, separado por comas] [bono de todo el equipo en +2,+3,+5 en %] -> una línea JSON por tipo de equipo (etapa D.2)
// Enemigos del mismo nivel, en campo abierto. manada: cuatro comunes; elite: uno; jefe: el Rey con el refuerzo de su guarida. t: segundos (mediana de las ganadas); sufre: daño recibido, en vidas
const{G,X,rng,med,prom,nivel}=require('./comun'),[,,cl,l,n,up,us]=process.argv,L=+l,N=+n||4;
if(up)up.split(',').forEach((x,i)=>G.UPP[i+1]=1+x/100);if(us)us.split(',').forEach((x,i)=>G.UPSET[2-i][1]=x/100);
const PZ=['cabeza','torso','manos','pies'],SS=Object.entries(G.SETSD(cl)),com=SS.filter(([,x])=>!x[4]).map(([,x])=>x),reg=SS.filter(([,x])=>x[4]).map(([,x])=>x);
// comun: gris, 90% del nivel, suelto. promedio: rara, 2 piezas. conjunto: rara, 4 piezas. optimo: legendaria, nivel + 5, conjunto de región con su arma y alas, +5
const EQ={comun:[0,.9,0],promedio:[2,1,0],conjunto:[2,1,0],conjunto3:[2,1,3],conjunto5:[2,1,5],optimo:[4,1,5]};
function viste(S,q){const[r,f,u]=EQ[q],l=q==='optimo'?L+5:Math.max(1,Math.round(L*f)),it=(s,k)=>({...G.mkItem(l,r,s,cl),up:u,...k?{k}:null}),C=com[S.str%com.length];S.gear={};
 PZ.forEach((s,i)=>S.gear[s]=it(s,q==='optimo'?reg[S.str%reg.length][1][s]:q.startsWith('conj')?C[1][s]:q==='promedio'&&i<2?com[0][1][s]:com[i%com.length][1][s]));
 S.gear.arma=it('arma',q==='optimo'?reg[S.str%reg.length][4]:null);if(q==='optimo')S.gear.alas={i:0,s:'alas',k:'dragon',r:0,l:L,c:0,a:[],e:null,p:null};return S}
function pelea(S,que,s){G.setRnd(rng(s));const C=G.praderaNueva(S,'aldea'),h=C.h,x0=h.x,z0=h.z;C.mon=[];C.map.fill(1);if(C.agu)C.agu.fill(0);C.props=[];C.doors=[];C.R=[{...C.R[0],live:true,done:false,m:null}];C.ref=G.cuevaRef(S,L);C.f=L;C.room=0;h.hp=h.max;
 const ks=que==='manada'?['lobo','jabali','esqueleto','arana']:que==='elite'?['lobo']:['rey'];ks.forEach((k,i)=>{const a=i/ks.length*6.28,m=G.cuevaMon(C,k,x0+Math.sin(a)*8,z0+Math.cos(a)*8,0,false);m.t=.1;if(que==='elite')G.criaElite(C,m);if(que==='jefe'){m.max=m.hp=Math.round(m.hp*1.3);m.atk*=1.3}});
 const B=X(s),M={};let d=0;while(!C.over&&C.t<240&&C.mon.some(m=>m.hp>0)){if(C.pick){C.pick=null;continue}G.cuevaPaso(C,B.piensa(C,M,.6),1/30);for(const e of C.ev)if(e.t==='duele')d+=e.n;C.ev.length=0;C.drops=[]}
 return{g:+(!C.over&&!C.mon.some(m=>m.hp>0)),t:C.t,d:d/h.max}}
const poder=S=>{const h=G.hero(S),M=h.M;return{d:h.atk*(1+h.crit*(h.critM-1))/h.slow*(1+M.vatk),e:h.max/G.mit({lvl:L},h)/(1-h.red)/(1-G.esquivaDe(h))/(1-h.block*.6)}};
for(const q of(process.env.EQ?process.env.EQ.split(','):Object.keys(EQ))){const R={manada:[],elite:[],jefe:[]},P=[],D=[],E=[];for(let s=1;s<=N;s++){G.setRnd(rng(s*97+L));const S=viste(nivel(cl,L),q),p=poder(S),z=poder({...S,gear:{}});P.push(p.d*p.e/(z.d*z.e));D.push(p.d);E.push(p.e);if(!process.env.SOLO)for(const k in R)R[k].push(pelea(S,k,s+k.length*500))}
 const o={};for(const k in R)if(R[k].length)o[k]={gana:+prom(R[k].map(x=>x.g)).toFixed(2),t:+med(R[k].filter(x=>x.g).map(x=>x.t)).toFixed(1),sufre:+prom(R[k].map(x=>x.d)).toFixed(2)};
 console.log(JSON.stringify({cl,L,q,poder:+prom(P).toFixed(2),dano:Math.round(prom(D)),aguante:Math.round(prom(E)),...o}))}
