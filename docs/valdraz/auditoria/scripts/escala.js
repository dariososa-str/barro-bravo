'use strict';
// node escala.js k -> genera un mundo k veces más ancho cambiando las constantes SOLO en memoria. Mide tiempo, memoria y costo por paso.
const fs=require('fs'),path=require('path'),RAIZ=path.join(__dirname,'../../../..'),k=+process.argv[2]||1,leer=fs.readFileSync;
const cambia=(t,a,b)=>{const n=t.split(a).length-1;if(n<1)throw Error('no está: '+a);return t.split(a).join(b)};
fs.readFileSync=(f,...o)=>{let t=leer(f,...o);if(k>1&&String(f).endsWith('pradera.js')){
 t=cambia(t,'PN=637,PC=318',`PN=${637*k},PC=${Math.floor(637*k/2)}`);t=cambia(t,'PLUG=1300,PLUGC=680,PSUEL=460',`PLUG=${1300*k*k},PLUGC=${680*k*k},PSUEL=${460*k*k}`);t=cambia(t,'PCOF=260',`PCOF=${260*k*k}`);
 t=cambia(t,'a0,1.2566,88,10',`a0,1.2566,${88*k},10`);t=cambia(t,'.6981,166,16',`.6981,${166*k},16`);t=cambia(t,'.4585,256,20',`.4585,${256*k},20`);t=cambia(t,'t<22000&&',`t<${22000*k*k}&&`);
 t=cambia(t,'*99+','*9999+');t=cambia(t,'...o.r)',`...o.r.map(v=>v*${k}))`)}return t};
const{cargar,rng}=require(path.join(RAIZ,'tests/cargar.js')),G=cargar();G.setRnd(rng(1));
const mb=()=>{global.gc&&gc();const m=process.memoryUsage();return(m.heapUsed+m.arrayBuffers)/1048576},m0=mb();let t=performance.now();const W=G.praMundo(12345),gen=performance.now()-t;t=performance.now();G.praRelieve(W);const rel=performance.now()-t;
const S=G.claseNueva('guerrero');S.pra.s=12345;t=performance.now();const C=G.praderaNueva(S,'aldea'),nue=performance.now()-t,m1=mb();
const paso=(n=600)=>{const t=performance.now();for(let i=0;i<n;i++){G.praderaPaso(S,C,{x:0,z:0},1/60);C.ev.length=0}return(performance.now()-t)/n};paso(200);const p=paso();
const nb=(637*k/13)**2;S.pra.v={};for(let i=0;i<nb;i++)S.pra.v[i]=1;for(let i=0;i<C.R.length;i++)S.pra.m[i]=1;const b={};for(const x of W.B)b[x]=(b[x]||0)+1;
console.log(JSON.stringify({k,superficie:'x'+k*k,lado_km:+(637*k*2/1000).toFixed(2),generar_s:+(gen/1000).toFixed(2),relieve_s:+(rel/1000).toFixed(2),entrar_s:+(nue/1000).toFixed(2),memoria_MB:Math.round(m1-m0),lugares:C.R.length,cosas:C.props.length,paso_quieto_ms:+p.toFixed(3),guardado_explorado_KB:Math.round(JSON.stringify(S).length/1024)}));
// Qué bucle pesa: se vacía una lista por vez
const guard=[C.props,C.R];C.props=[];const sinCosas=paso();C.props=guard[0];C.R=C.R.slice(0,1);const sinLugares=paso();C.R=guard[1];console.log(JSON.stringify({k,sin_cosas_ms:+sinCosas.toFixed(3),sin_lugares_ms:+sinLugares.toFixed(3)}));
