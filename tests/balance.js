'use strict';
// Informe de balance en paralelo: node tests/balance.js [partidas] [peleas]. TUNE='{"span":60}' prueba otra curva sin tocar el código.
const{Worker,isMainThread,parentPort,workerData}=require('worker_threads'),{cargar}=require('./cargar'),J=require('./jugador');
const FL=[6,11,21,31,41,61,101];
if(!isMainThread){const{clan,tino,N,M,T}=workerData,r={},best=[],los=[],lv=[],tr=[];let ini=0,fin=0;
 for(let i=0;i<N;i++){const G=cargar();Object.assign(G.TUNE,T);const j=J(G,{clan,tino});while(j.log.fights<M)j.paso();best.push(j.S.best);lv.push(j.S.lvl);los.push(j.log.lost/j.log.fights);ini+=j.log.runs;fin+=j.log.fin;tr.push(j.log.turns/j.log.fights);for(const f of FL)if(j.log.first[f])(r[f]=r[f]||[]).push(j.log.first[f][0])}
 parentPort.postMessage({clan,tino,r,best,los,lv,tr,ini,fin})}
else{const N=+process.argv[2]||4,M=+process.argv[3]||300,T=JSON.parse(process.env.TUNE||'{}'),jobs=[];const med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN};
 for(const tino of[.55,.9])for(const clan of['mamut','zorro','colmillo','buho'])jobs.push({clan,tino,N,M,T});
 const go=()=>{const d=jobs.shift();if(!d)return;const w=new Worker(__filename,{workerData:d});w.on('error',e=>{console.error(e);process.exitCode=1});w.on('message',({clan,tino,r,best,los,lv,tr,ini,fin})=>{console.log(tino>.6?'atento':'auto  ',clan.padEnd(9),'piso',med(best),'nivel',med(lv),'derrotas',(med(los)*100).toFixed(0)+'%','turnos',med(tr).toFixed(1),'viajes',fin+'/'+ini,'| peleas hasta piso:',FL.filter(f=>r[f]).map(f=>`${f-1}→${med(r[f])}`).join(' '))});w.on('exit',go)};
 for(let i=0;i<Math.max(1,Math.min(6,require('os').cpus().length-2));i++)go()}
