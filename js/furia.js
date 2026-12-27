'use strict';
// La furia de cada clase (tecla F con la barra llena). C.fur guarda la que está en curso; mientras dura, pegar no carga la barra.
const FURIA={
 guerrero:{n:'Espada colosal',d:'Una espada de luz enorme barre todo a tu alrededor y los lanza lejos.'},
 mago:{n:'Agujero negro',d:'Se abre donde apuntas, arrastra a los enemigos y explota.'},
 arquero:{n:'Tormenta de flechas',d:'Durante 4 segundos disparas en todas direcciones sin dejar de moverte.'},
 nigromante:{n:'Marea de almas',d:'Te vuelves espectro y sueltas tres olas que dañan y te devuelven vida.'},
 asesina:{n:'Marca mortal',d:'Marca a todos los enemigos cercanos y los hace estallar a la vez, con golpe crítico.'}};
const FURR=6.4,FURMAR=10,FURHOYO=7,FUROLA=8.5; // alcances: espada, marca, agujero y ola
function cuevaFuria(C,I){const h=C.h,cl=FURIA[h.f.cl]?h.f.cl:'guerrero';if(h.rage<100||h.st==='caido'||C.fur)return false;
 const f={k:cl,t:0,dado:[],q:0,n:0};
 if(cl==='asesina'){f.l=cercanos(C,h,FURMAR*amp(h.f)).filter(m=>m.st!=='duerme'||near(m,h)<6).map(m=>m.i);if(!f.l.length){emit(C,'nada',{x:h.x,z:h.z});return false}}
 if(cl==='mago'){const p=clasePunto(C,I,8);f.x=p.x;f.z=p.z;h.dir=p.a;h.cast=.35;h.hech='meteoro';h.hechN=(h.hechN||0)+1}
 if(cl==='guerrero'){h.st='furia';h.T=h.t=.95;f.a0=h.dir-2.4;f.a=f.a0}
 if(cl==='nigromante'){h.espec=4.4;h.red=Math.max(h.red||0,4.4);h.redM=Math.max(h.redM||0,.35)}
 h.rage=0;h.inv=Math.max(h.inv,cl==='guerrero'?1.1:.7);C.fur=f;emit(C,'furia',{x:h.x,z:h.z,k:cl});return true}
function furPaso(C,dt){const f=C.fur,h=C.h;h.espec=Math.max(0,(h.espec||0)-dt);if(!f)return;if(h.st==='caido'||C.over){C.fur=null;return}f.t+=dt;const A=amp(h.f);
 if(f.k==='guerrero'){const u=Math.min(1,f.t/.85),a=f.a0+(1-Math.pow(1-u,1.7))*(Math.PI*2+2.4),R=FURR*A;
  for(const m of cercanos(C,h,R)){if(f.dado.includes(m.i))continue;const b=Math.atan2(m.x-h.x,m.z-h.z),d=((b-f.a)%6.2832+6.2832)%6.2832;if(d<=a-f.a+.12||near(m,h)<m.r+.7){f.dado.push(m.i);cuevaPega(C,m,3.5,{emp:10,stun:.9,pesado:1})}}
  for(let i=1;i<5;i++)claseRompe(C,h.x+Math.sin(a)*R*i/4.5,h.z+Math.cos(a)*R*i/4.5,.6);f.a=a;h.dir=a;if(f.t>=.95)C.fur=null;return}
 if(f.k==='asesina'){if(f.t<1.15)return;const l=C.mon.filter(m=>f.l.includes(m.i)&&alcanza(m));emit(C,'marcas',{l:l.map(m=>[m.x,m.z])});for(const m of l){cuevaPega(C,m,2.3,{emp:6,stun:.8,pesado:1,crit:1});for(const o of cercanos(C,m,1.7))if(o!==m)cuevaPega(C,o,.35,{fijo:1})}C.fur=null;return}
 if(f.k==='mago'){const R=FURHOYO*A;for(const m of cercanos(C,f,R)){const d=near(m,f),p=fisPeso(m);if(d>.7&&p){const v=Math.min(d/dt,(4+5*(1-d/(R+m.r)))*Math.min(1.2,.35+p));cuevaMueve(C,m,(f.x-m.x)/d*v*dt,(f.z-m.z)/d*v*dt)}}
  f.q-=dt;if(f.q<=0){f.q=.3;for(const m of cercanos(C,f,R*.6))cuevaPega(C,m,.22,{fijo:1})}
  if(f.t>=2.3){C.fur=null;claseExplota(C,f.x,f.z,4.6,2.6,{emp:9,stun:.8},'agujero')}return}
 if(f.k==='arquero'){f.q-=dt;while(f.q<=0&&f.t<4){f.q+=.1;f.n++;const a=f.n*.41;for(let i=0;i<3;i++)claseTiro(C,'flecha',a+i*2.0944,.42,{v:20,alc:9,r:.32,o:{emp:2,eco:1}});if(f.n%2)emit(C,'rafaga',{})}if(f.t>=4)C.fur=null;return}
 // nigromante: tres olas; cada una alcanza una sola vez a cada enemigo
 const i=Math.min(2,Math.floor(f.t/1.4));if(i>=f.n){f.n=i+1;f.dado=[];f.sana=0;f.ox=h.x;f.oz=h.z;emit(C,'ola',{x:h.x,z:h.z,r:FUROLA*A})}
 const u=Math.min(1,(f.t-i*1.4)/.9),o={x:f.ox,z:f.oz};for(const m of cercanos(C,o,FUROLA*A*(1-(1-u)*(1-u))))if(!f.dado.includes(m.i)){f.dado.push(m.i);emit(C,'alma',{x:m.x,z:m.z});cuevaPega(C,m,1.25,{emp:4,ox:o.x,oz:o.z});if(f.sana<.12){f.sana+=.04;cuevaCura(C,h.max*.04)}}
 if(f.t>=4.2)C.fur=null}
