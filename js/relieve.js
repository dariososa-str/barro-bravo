'use strict';
// Relieve del mundo abierto. Es solo visual: las reglas siguen siendo planas y la placa de video sube cada punto lo que diga este mapa (ver luz3d.js).
// Una altura por baldosa, en bytes. Agua, puentes y sus orillas quedan a ras; aldea, guaridas y demás lugares, planos.
const RELB=.5,RELE=4.5; // el byte 0 es -RELB; RELE es el rango total en unidades del mundo
const RELT=1; // alto de cada terraza
const RELA=[2.5,2.7,1.1,3.1,2.8,2.9,2.9,2.6,2.2,2.3]; // cuánto sube cada bioma
function praRelieve(W){
 const M=Math,n=PN,N=n*n,D=new Float32Array(N).fill(99),H=new Float32Array(N),s=(W.s||0)%997,su=t=>t*t*(3-2*t);
 const red=(e,q)=>{const w=M.ceil(n/e)+2,G=new Float32Array(w*w),X=new Int32Array(n),U=new Float32Array(n);for(let y=0;y<w;y++)for(let x=0;x<w;x++)G[y*w+x]=praHash(x+s,y,q);for(let x=0;x<n;x++){X[x]=M.floor(x/e);U[x]=su(x/e-X[x])}return(x,y)=>{const i=X[y]*w+X[x],u=U[x],v=U[y];return(G[i]*(1-u)+G[i+1]*u)*(1-v)+(G[i+w]*(1-u)+G[i+w+1]*u)*v}},r1=red(11,71),r2=red(5.5,72);
 // distancia al agua, con dos barridos
 for(let i=0;i<N;i++){const k=W.T[i];if(k===TE.agua||k===TE.lava||k===TE.puente)D[i]=0}
 const baja=(i,j,c)=>{if(D[j]+c<D[i])D[i]=D[j]+c};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;if(x)baja(i,i-1,1);if(y)baja(i,i-n,1);if(x&&y)baja(i,i-n-1,1.41);if(y&&x<n-1)baja(i,i-n+1,1.41)}
 for(let y=n-1;y>=0;y--)for(let x=n-1;x>=0;x--){const i=y*n+x;if(x<n-1)baja(i,i+1,1);if(y<n-1)baja(i,i+n,1);if(x<n-1&&y<n-1)baja(i,i+n+1,1.41);if(y<n-1&&x)baja(i,i+n-1,1.41)}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,l=r1(x,y)*.7+r2(x,y)*.3,c=M.max(0,M.min(1,(l-.27)/.44));H[i]=su(c)*RELA[W.B[i]]}
 const suave=(A,t)=>{const t1=new Float32Array(N),o=new Float32Array(N),f=n-1;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;t1[i]=!x?(A[i]*2+A[i+1])/3:x===f?(A[i]*2+A[i-1])/3:(A[i-1]+A[i]*2+A[i+1])/4}for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;o[i]=!y?(t1[i]*2+t1[i+n])/3:y===f?(t1[i]*2+t1[i-n])/3:(t1[i-n]+t1[i]*2+t1[i+n])/4}return t>1?suave(o,t-1):o};
 // en terrazas: mesetas con bordes marcados se leen mejor desde arriba que una loma pareja
 let A=suave(H,2);for(let i=0;i<N;i++){const t=A[i]/RELT,f=M.floor(t);A[i]=(f+su(M.max(0,M.min(1,(t-f-.32)/.36))))*RELT}
 // cada lugar es una meseta a la altura de su centro
 for(const r of W.L){const cx=M.round(r.cx),cy=M.round(r.cy),z=A[M.max(0,M.min(n-1,cy))*n+M.max(0,M.min(n-1,cx))],rx=M.max(r.w/2,r.k==='jefe'||r.sub?6:3),ry=M.max(r.h/2,r.k==='jefe'||r.sub?6:3),bo=6;
  for(let y=M.max(0,M.floor(cy-ry-bo));y<=M.min(n-1,cy+ry+bo);y++)for(let x=M.max(0,M.floor(cx-rx-bo));x<=M.min(n-1,cx+rx+bo);x++){const d=M.hypot(M.max(0,M.abs(x-cx)-rx),M.max(0,M.abs(y-cy)-ry));if(d<bo){const m=1-su(d/bo),i=y*n+x;A[i]+=(z-A[i])*m}}}
 for(let i=0;i<N;i++)A[i]=(A[i]+.35+(W.T[i]===TE.roca?.5:W.T[i]===TE.camino?-.14:0))*su(M.min(1,M.max(0,(D[i]-1)/3.2)));
 // un camión volcado ocupa dos baldosas: el suelo a su alrededor queda parejo
 const cam=[];for(let i=n+1;i<N-n-3;i++)if(W.B[i]===9&&W.T[i]===TE.ruina&&W.T[i+1]===TE.ruina){let q=0;for(let y=-1;y<2;y++)for(let x=-1;x<3;x++)q+=A[i+y*n+x]/12;for(let y=-1;y<2;y++)for(let x=-1;x<3;x++)A[i+y*n+x]=q;cam.push(i)}
 A=suave(A,1);const B=new Uint8Array(N);for(let i=0;i<N;i++)B[i]=D[i]<=1?M.round(RELB/RELE*255):M.max(0,M.min(255,M.round((A[i]+RELB)/RELE*255)));
 for(const i of cam)B[i]=B[i+1]=(B[i]+B[i+1])>>1;return B}
// Altura en un punto del mundo: la misma cuenta que hace la placa
function relAlto(B,x,z){const n=PN,f=v=>Math.max(0,Math.min(n-1.001,v/CQ-.5)),X=f(x),Z=f(z),a=X|0,b=Z|0,u=X-a,v=Z-b,i=b*n+a;return((B[i]*(1-u)+B[i+1]*u)*(1-v)+(B[i+n]*(1-u)+B[i+n+1]*u)*v)/255*RELE-RELB}
