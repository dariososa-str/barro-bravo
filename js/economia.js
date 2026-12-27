'use strict';
// Economía: monedas, tienda, costos y fuentes de ingreso. Todo lo que gasta comprueba antes que alcance.
const fogL=(S,k)=>S.fog[k]||0,tot=(S,k)=>(S.tot[k]||0)*TOT[k][2],totCost=n=>n+1;
const goldM=S=>(1+(S.cl?(S.pas.codicia||0)*.1:0)+(S.sk.bolsillo?sv('bolsillo',S.sk.bolsillo).gold:0))*(1+tot(S,'avaro'))*(1+.08*fogL(S,'olfato'));
const luckOf=S=>tot(S,'suerte')+.004*fogL(S,'olfato');
const coins=(S,n)=>{n=Math.max(0,Math.round(safe(n)));S.gold=safe(S.gold+n);return n};
const spend=(S,n,k='gold')=>{if(!(n>=0)||S[k]<n)return false;S[k]-=n;return true};
const give=(S,t)=>S.bag.length<S.cap?(S.bag.push(t),`Consigues: ${iname(t)} (${RAR[t.r][0].toLowerCase()}).`):(S.gold=safe(S.gold+isell(t)),`Mochila llena: vendes ${iname(t)} por ${isell(t)} monedas.`);
const winGold=f=>12+f*6,winXp=f=>14+f*9;
const brewCost=S=>30+S.best*7,gymCost=(S,k)=>{const n=S.gym[k]||0;return Math.round(40*(n+1)*(1+n*.15))};
const respecCost=4,capCost=S=>150+((S.cap-24)/6)**2*350+(S.cap-24)*40,CAPMAX=60;
// Un objeto no puede pasar de tu piso récord + 5: así el equipo nuevo sigue importando.
const upCost=t=>Math.round(iprice(t)*.45),upCap=S=>S.best+5,canUp=(S,t)=>t.l<upCap(S)&&S.gold>=upCost(t);
const rerollCost=t=>Math.round(iprice(t)*.3),rollA=t=>{t.a=t.a.map(()=>[pick(Object.keys(STAT)),rollStat(t.l)])};
const bprice=t=>t.o?Math.round(iprice(t)*.6):iprice(t),stockCost=S=>15+S.best*5,rrCost=S=>15+S.lvl*5;
const stock=S=>{S.shop=Array.from({length:6},()=>{const r=Math.min(3,rollRar(.03+luckOf(S)));return mkItem(Math.max(1,S.best+ri(-1,1)),r,undefined,S.cl)});S.shop[ri(0,5)].o=1};
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const giftN=S=>S.gift.d===today()-1?S.gift.n%7+1:1;
function takeGift(S){const d=today();if(S.gift.d>=d)return null;const n=giftN(S);S.gift={d,n};const g=coins(S,40+n*25+S.best*n*4);
 if(n===7){S.bones+=3;S.eggs++;return`Día 7: ${g} monedas, 3 huesos y un huevo. ${give(S,mkItem(S.best,3))}`}
 if(n%2===0)S.bones++;return`Día ${n}: ${g} monedas${n%2===0?' y 1 hueso de jefe':''}.`}
function tribe(S,now){const h=S.at?clamp((now-S.at)/36e5,0,8):0;return h<.15?0:Math.floor(h*(8+S.best*5))}
const chestsLeft=S=>Math.max(0,Math.floor((S.best-1)/10)-S.chest);
function openChest(S){if(!chestsLeft(S))return null;S.chest++;const n=S.chest,g=coins(S,120+n*140),t=mkItem(n*10,n%5===0?4:3);S.bones++;S.eggs++;return{n:n*10,g,t,txt:give(S,t)}}
const tourCost=S=>50+S.best*12;
// ---------- Mascotas ----------
const petCost=(k,p)=>Math.round((PETS[k].p||500)*(.4+p.l*.35));
const addPet=(S,k)=>{if(S.pets[k]){S.pets[k].c+=4;return{k,dup:4}}S.pets[k]={l:1,r:0,sp:null,c:0};if(!S.pet)S.pet=k;return{k}};
function hatch(S){if(S.eggs<1)return null;S.eggs--;S.st.egg=(S.st.egg||0)+1;const w=Object.keys(PETS).map(k=>[k,PETS[k].p?S.pets[k]?1:2:S.pets[k]?1.5:3]),n=w.reduce((a,x)=>a+x[1],0);let r=rnd()*n;for(const[k,x]of w)if((r-=x)<=0)return addPet(S,k);return addPet(S,w[0][0])}
function rankPet(S,k){const p=S.pets[k];if(!p||p.r>2||p.c<PRCOST[p.r])return false;p.c-=PRCOST[p.r];p.r++;return true}
function evolvePet(S,k,sp){const p=S.pets[k];if(!p||p.l<EVOLV[0]||!PETS[k].sp[sp]||p.sp===sp)return false;if(p.sp&&!spend(S,3,'bones'))return false;p.sp=sp;return true}
