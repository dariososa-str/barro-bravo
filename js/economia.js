'use strict';
// Economía: monedas, tienda, costos y mascotas. Todo lo que gasta comprueba antes que alcance.
const tot=(S,k)=>(S.tot[k]||0)*TOT[k][2],totCost=n=>n+1;
const goldM=S=>(1+(S.pas.codicia||0)*.1)*(1+tot(S,'avaro')),luckOf=S=>tot(S,'suerte');
const coins=(S,n)=>{n=Math.max(0,Math.round(safe(n)));S.gold=safe(S.gold+n);return n};
const spend=(S,n,k='gold')=>{if(!(n>=0)||S[k]<n)return false;S[k]-=n;return true};
const give=(S,t)=>S.bag.length<S.cap?(S.bag.push(t),`Consigues: ${iname(t)} (${RAR[t.r][0].toLowerCase()}).`):(S.gold=safe(S.gold+isell(t)),`Mochila llena: vendes ${iname(t)} por ${isell(t)} monedas.`);
// Pasa los objetos del morral a la mochila. Vende los que no entran y los que elegiste vender solos (S.asell).
function guarda(S,l,o){for(const t of l)if(t.r>S.asell&&S.bag.length<S.cap){S.bag.push(t);o.items.push(t)}else{S.gold=safe(S.gold+isell(t));o.sold++}}
const winGold=f=>12+f*6,winXp=f=>14+f*9;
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
