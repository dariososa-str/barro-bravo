'use strict';
// Economía: monedas, tienda, costos y mascotas. Todo lo que gasta comprueba antes que alcance.
const tot=(S,k)=>(S.tot[k]||0)*TOT[k][2],totCost=n=>n+1;
const goldM=S=>(1+(S.pas.codicia||0)*.1)*(1+tot(S,'avaro')),luckOf=S=>tot(S,'suerte');
const coins=(S,n)=>{n=Math.max(0,Math.round(safe(n)));S.gold=safe(S.gold+n);return n};
const spend=(S,n,k='gold')=>{if(!(n>=0)||S[k]<n)return false;S[k]-=n;return true};
// Guarda un objeto. Con la mochila llena se vende lo menos valioso sin proteger, que puede ser el nuevo; nunca un legendario.
// Si todo lo guardado es legendario o está protegido, un legendario nuevo entra igual. Devuelve lo vendido o null.
function mete(S,t){S.bag.push(t);if(S.bag.length<=S.cap)return null;const v=S.bag.filter(x=>!x.f&&x.r<4).sort((a,b)=>a.r-b.r||isell(a)-isell(b))[0];if(!v)return null;S.bag.splice(S.bag.indexOf(v),1);S.gold=safe(S.gold+isell(v));return v}
const give=(S,t)=>{const v=mete(S,t),c=`Consigues: ${iname(t)} (${RAR[t.r][0].toLowerCase()}).`;return!v?c:`${v===t?'':c+' '}Mochila llena: vendiste ${iname(v)} por ${isell(v)} monedas.`};
// Pasa los objetos del morral a la mochila. o.lleno: lo vendido por falta de lugar; o.solo: lo que elegiste vender solo (S.asell).
function guarda(S,l,o){o.lleno=o.lleno||[];o.solo=o.solo||[];for(const t of l){if(t.r<=S.asell&&t.r<4){S.gold=safe(S.gold+isell(t));o.solo.push(t);continue}const v=mete(S,t);if(v)o.lleno.push(v);if(v!==t)o.items.push(t)}o.items=o.items.filter(t=>S.bag.includes(t));o.sold=o.lleno.length+o.solo.length}
const ventaTxt=o=>[['Mochila llena: vendiste',o.lleno],['Venta automática:',o.solo]].filter(([,l])=>l&&l.length).map(([a,l])=>`${a} ${l.length>2?`${l.length} objetos`:l.map(iname).join(' y ')} por ${l.reduce((n,t)=>n+isell(t),0)} monedas.`).join(' ');
const winGold=f=>12+f*6,winXp=f=>14+f*9;
// Parte de la experiencia que da una criatura de nivel f a alguien de nivel l: completa hasta 5 niveles de diferencia, después 10% menos por nivel
const xpDif=(l,f)=>clamp(1-.1*(Math.abs(l-f)-5),.1,1);
const capCost=S=>150+((S.cap-24)/6)**2*350+(S.cap-24)*40,CAPMAX=60;
// Un objeto no puede pasar de tu nivel + 5: así el equipo nuevo sigue importando.
const upCost=t=>Math.round(iprice(t)*.45),upCap=S=>S.lvl+5,canUp=(S,t)=>t.l<upCap(S)&&S.gold>=upCost(t);
const rerollCost=t=>Math.round(iprice(t)*.3),rollA=t=>{t.a=t.a.map(()=>[pick(Object.keys(STAT)),rollStat(t.l)])};
const bprice=t=>t.o?Math.round(iprice(t)*.6):iprice(t),stockCost=S=>15+S.lvl*5,rrCost=S=>15+S.lvl*5;
const stock=S=>{S.shop=Array.from({length:6},()=>{const r=Math.min(3,rollRar(.03+luckOf(S)));return mkItem(Math.max(1,S.lvl+ri(-1,1)),r,undefined,S.cl)});S.shop[ri(0,5)].o=1};
// ---------- Mascotas ----------
const petCost=(k,p)=>Math.round((PETS[k].p||500)*(.4+p.l*.35));
const addPet=(S,k)=>{if(S.pets[k]){S.pets[k].c+=4;return{k,dup:4}}S.pets[k]={l:1,r:0,c:0};if(!S.pet)S.pet=k;return{k}};
function hatch(S){if(S.eggs<1)return null;S.eggs--;S.st.egg=(S.st.egg||0)+1;const w=Object.keys(PETS).map(k=>[k,PETS[k].p?S.pets[k]?1:2:S.pets[k]?1.5:3]),n=w.reduce((a,x)=>a+x[1],0);let r=rnd()*n;for(const[k,x]of w)if((r-=x)<=0)return addPet(S,k);return addPet(S,w[0][0])}
function rankPet(S,k){const p=S.pets[k];if(!p||p.r>2||p.c<PRCOST[p.r])return false;p.c-=PRCOST[p.r];p.r++;return true}
