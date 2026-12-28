'use strict';
// De dónde sale el poder: se quita una fuente por vez. dps y aguante sin contar hechizos.
const{G,rng,NIV,CL,nivel,viste,prom}=require('./comun');
const val=S=>{const h=G.hero(S),M=h.M;return{d:h.atk*(1+h.crit*(h.critM-1))/h.slow*(1+M.vatk),e:h.max/G.mit({lvl:S.lvl},h)/(1-h.red)}};
const R=(a,b)=>+(a/b).toFixed(2);
for(const L of NIV){const out={};for(const q of['promedio','optimo']){const z={conj:[],conjE:[],pas:[],pasE:[],atr:[],atrE:[],eq:[],eqE:[],rar:[],m40:[],nivel:[]};
 for(const cl of CL)for(let s=1;s<=20;s++){G.setRnd(rng(s*31+L));const S=viste(nivel(cl,L),q),A=val(S),sin=(f)=>{const T=structuredClone(S);f(T);return val(T)};let B;
  B=sin(T=>{for(const k in T.gear)if(!['arma','alas'].includes(k)){const x=Object.values(G.SETSD(cl))[['cabeza','torso','manos','pies'].indexOf(k)%4];T.gear[k].k=x[1][k]}});z.conj.push(A.d/B.d);z.conjE.push(A.e/B.e);
  B=sin(T=>T.pas={});z.pas.push(A.d/B.d);z.pasE.push(A.e/B.e);
  B=sin(T=>{for(const k in T.gear)T.gear[k].a=[]});z.rar.push(A.d/B.d);
  B=sin(T=>Object.assign(T,G.CLASE[cl].st));z.atr.push(A.d/B.d);z.atrE.push(A.e/B.e);
  B=sin(T=>T.gear={});z.eq.push(A.d/B.d);z.eqE.push(A.e/B.e);
  B=sin(T=>T.str+=40);z.m40.push(B.d/A.d);}
 out[q]=Object.fromEntries(Object.entries(z).filter(x=>x[1].length).map(([k,a])=>[k,+prom(a).toFixed(2)]))}
 G.setRnd(rng(L));const S=nivel('guerrero',L);console.log(JSON.stringify({L,...out,pasivas:Object.values(S.pas).reduce((a,b)=>a+b,0),rangos:Object.values(S.hz).reduce((a,b)=>a+b,0),str:S.str}))}
