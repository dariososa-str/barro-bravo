'use strict';
// El lienzo y el cuadro: tamaño, resolución y a quién le toca dibujar (el mundo o el retrato del campamento).
// gl: escena 3D. cv: textos y barras de vida por encima. dpi: parte de la resolución que usa el 3D; avg: milisegundos por cuadro.
const cv=$('cv'),cx=cv.getContext('2d');let gap=16,dpi=1,avg=16,last=0,yaw=.32,spin=false;
function size(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;cv.width=r.width*d;cv.height=r.height*d;if(D3)D3.size(cv.width*dpi,cv.height*dpi)}
new ResizeObserver(size).observe(cv);
function frame(now){requestAnimationFrame(frame);gap=now-last;const raw=Math.max(0,Math.min(50,gap||16));last=now;if(!D3)return;
 if(CU&&!clMenu)return cuevaCuadro(now,raw);
 const c=$('hero');if(!clMenu||!c||!c.width)return;const r=c.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){if(spin&&!calm)yaw+=raw/2600;RET.retrato(c,alHeroe(),yaw,now)}}
