'use strict';
// node conjuntos.js [nivel] -> valor de cada conjunto, de las combinaciones 2 + 3 y de una tirada media de cada atributo, sin combate (etapa D.2)
// daño: contra un jefe, con hechizos, malheridos y aliados según la valoración del juego (rateHero); aguante: vida efectiva con esquiva y bloqueo. Todo relativo a las mismas piezas sin conjunto
const{G,rng,CL,nivel,prom}=require('./comun'),L=+process.argv[2]||100,PZ=['cabeza','torso','manos','pies'],N=8;
const v=S=>{const h=G.hero(S);return{x:Math.exp(G.rateHero(S,h)),e:h.max/G.mit({lvl:L},h)/(1-h.red)/(1-G.esquivaDe(h))/(1-h.block*.6)}};
const f=x=>'×'+x.toFixed(2);
for(const cl of CL){const SS=Object.entries(G.SETSD(cl)),R=[],gm=G.gearMods;for(let s=1;s<=N;s++){G.setRnd(rng(s*31+L));const S=nivel(cl,L),pz=Object.fromEntries([...PZ,'arma'].map(k=>[k,G.mkItem(L,2,k,cl)]));
  const mide=g=>{const con=v({...S,gear:g});G.run('SINCONJ=true');const sin=v({...S,gear:g});G.run('SINCONJ=false');return[con.x/sin.x,con.e/sin.e]};
  SS.forEach(([k,x],i)=>{const g={...pz};PZ.forEach(p=>g[p]={...pz[p],k:x[1][p]});if(x[4])g.arma={...pz.arma,k:x[4]};(R[i]=R[i]||[]).push(mide(g))});
  // la mejor 2 + 3: tres prendas (o dos y el arma) de uno y dos del otro
  let b=0,q='';for(const[k,x]of SS)if(x[4])for(const[j,y]of SS)if(j!==k){const g={cabeza:{...pz.cabeza,k:x[1].cabeza},torso:{...pz.torso,k:x[1].torso},arma:{...pz.arma,k:x[4]},manos:{...pz.manos,k:y[1].manos},pies:{...pz.pies,k:y[1].pies}},m=mide(g)[0];if(m>b){b=m;q=k+'+'+j}}(R.mix=R.mix||[]).push(b)}
 console.log(cl,'| 4 piezas:',SS.map(([k,x],i)=>[k,x,i]).filter(([,x])=>!x[4]).map(([k,x,i])=>`${k.slice(2)} (${x[5].rol}) ${f(prom(R[i].map(m=>m[0])))} aguante ${f(prom(R[i].map(m=>m[1])))}`).join(', '),'\n   5 piezas:',SS.map(([k,x],i)=>[k,x,i]).filter(([,x])=>x[4]).map(([k,x,i])=>`${k.slice(2)} (${x[5].rol}) ${f(prom(R[i].map(m=>m[0])))} aguante ${f(prom(R[i].map(m=>m[1])))}`).join(', '),'\n   mejor 2+3:',f(prom(R.mix)))}
console.log('\ntirada media de cada atributo: cuánto sube el poder total, en % (promedio de clases)');
{const D={};for(const cl of CL)for(let s=1;s<=N;s++){G.setRnd(rng(s*17+L));const S=nivel(cl,L);for(const k of[...PZ,'arma'])S.gear[k]={...G.mkItem(L,2,k,cl)};const a=v(S).x,a0=S.gear.torso.a;for(const k of[...Object.keys(G.STAT),...Object.keys(G.AFIJO)]){if(k==='sierv'&&cl!=='nigromante'||k==='block'&&cl!=='guerrero')continue;const r=G.rangoAfijo(k,L);S.gear.torso.a=[...a0,[k,Math.round((r[0]+r[1])/2)]];(D[k]=D[k]||[]).push(v(S).x/a-1)}S.gear.torso.a=a0}
 console.log(Object.entries(D).map(([k,a])=>[k,prom(a)*100]).sort((a,b)=>b[1]-a[1]).map(([k,x])=>(G.STAT[k]||G.MTXT[k])+' '+x.toFixed(1)).join(' | '))}
