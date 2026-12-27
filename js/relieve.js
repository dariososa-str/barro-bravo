'use strict';
// Relieve del mundo abierto. Es solo visual: las reglas siguen siendo planas y la placa de video sube cada punto lo que diga este mapa (ver luz3d.js).
// Una altura por baldosa, en bytes. Agua, puentes y sus orillas quedan a ras; aldea, guaridas y demás lugares, planos.
const RELB=.5,RELE=4.5; // el byte 0 es -RELB; RELE es el rango total en unidades del mundo
const RELT=1; // alto de cada terraza
const RELA=[2.5,2.7,1.1,3.1,2.8,2.9]; // cuánto sube cada bioma
function praRelieve(W){
 const n=PN,N=n*n,D=new Float32Array(N).fill(99),H=new Float32Array(N),s=(W.s||0)%997,su=t=>t*t*(3-2*t);
 const ruido=(x,y,e,q)=>{x/=e;y/=e;const a=Math.floor(x),b=Math.floor(y),u=su(x-a),v=su(y-b),g=(i,j)=>praHash(a+i+s,b+j,q);return(g(0,0)*(1-u)+g(1,0)*u)*(1-v)+(g(0,1)*(1-u)+g(1,1)*u)*v};
 // distancia al agua, con dos barridos
 for(let i=0;i<N;i++){const k=W.T[i];if(k===TE.agua||k===TE.lava||k===TE.puente)D[i]=0}
 const baja=(i,j,c)=>{if(D[j]+c<D[i])D[i]=D[j]+c};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;if(x)baja(i,i-1,1);if(y)baja(i,i-n,1);if(x&&y)baja(i,i-n-1,1.41);if(y&&x<n-1)baja(i,i-n+1,1.41)}
 for(let y=n-1;y>=0;y--)for(let x=n-1;x>=0;x--){const i=y*n+x;if(x<n-1)baja(i,i+1,1);if(y<n-1)baja(i,i+n,1);if(x<n-1&&y<n-1)baja(i,i+n+1,1.41);if(y<n-1&&x)baja(i,i+n-1,1.41)}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,k=W.T[i],l=ruido(x,y,11,71)*.7+ruido(x,y,5.5,72)*.3,c=Math.max(0,Math.min(1,(l-.27)/.44));H[i]=su(c)*RELA[W.B[i]]}
 const suave=(A,t)=>{const o=new Float32Array(N);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let q=0,m=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=n||Y>=n)continue;const p=(a?1:2)*(b?1:2);q+=A[Y*n+X]*p;m+=p}o[y*n+x]=q/m}return t>1?suave(o,t-1):o};
 // en terrazas: mesetas con bordes marcados se leen mejor desde arriba que una loma pareja
 let A=suave(H,2);for(let i=0;i<N;i++){const t=A[i]/RELT,f=Math.floor(t);A[i]=(f+su(Math.max(0,Math.min(1,(t-f-.32)/.36))))*RELT}
 // cada lugar es una meseta a la altura de su centro
 for(const r of W.L){const cx=Math.round(r.cx),cy=Math.round(r.cy),z=A[Math.max(0,Math.min(n-1,cy))*n+Math.max(0,Math.min(n-1,cx))],rx=Math.max(r.w/2,r.k==='jefe'||r.sub?6:3),ry=Math.max(r.h/2,r.k==='jefe'||r.sub?6:3),bo=6;
  for(let y=Math.max(0,Math.floor(cy-ry-bo));y<=Math.min(n-1,cy+ry+bo);y++)for(let x=Math.max(0,Math.floor(cx-rx-bo));x<=Math.min(n-1,cx+rx+bo);x++){const d=Math.hypot(Math.max(0,Math.abs(x-cx)-rx),Math.max(0,Math.abs(y-cy)-ry));if(d<bo){const m=1-su(d/bo),i=y*n+x;A[i]+=(z-A[i])*m}}}
 for(let i=0;i<N;i++)A[i]=(A[i]+.35+(W.T[i]===TE.roca?.5:W.T[i]===TE.camino?-.14:0))*su(Math.min(1,Math.max(0,(D[i]-1)/3.2)));
 A=suave(A,1);const B=new Uint8Array(N);for(let i=0;i<N;i++)B[i]=D[i]<=1?Math.round(RELB/RELE*255):Math.max(0,Math.min(255,Math.round((A[i]+RELB)/RELE*255)));return B}
// Altura en un punto del mundo: la misma cuenta que hace la placa
function relAlto(B,x,z){const n=PN,f=v=>Math.max(0,Math.min(n-1.001,v/CQ-.5)),X=f(x),Z=f(z),a=X|0,b=Z|0,u=X-a,v=Z-b,i=b*n+a;return((B[i]*(1-u)+B[i+1]*u)*(1-v)+(B[i+n]*(1-u)+B[i+n+1]*u)*v)/255*RELE-RELB}
