'use strict';
// Dónde van los nombres, las barras de vida y los números de la pelea para que no se tapen entre sí ni con el marcador. Sin DOM: rectángulos {x,y,w,h} en píxeles, x e y arriba a la izquierda.
const rotToca=(a,b,m=0)=>a.x<b.x+b.w+m&&b.x<a.x+a.w+m&&a.y<b.y+b.h+m&&b.y<a.y+a.h+m;
const rotEntra=(v,l,W,m)=>Math.max(m,Math.min(W-l-m,v));
// El lugar libre más cercano a r dentro de una pantalla de W por H, o null si no hay ninguno a menos de lejos. ocu: lo ocupado; m: aire alrededor
function rotLugar(r,ocu,W,H,m=4,lejos=1e9){
 const w=r.w,h=r.h,x=rotEntra(r.x,w,W,m),y=rotEntra(r.y,h,H,m),e=m-.01;
 // columnas posibles: la propia y las que quedan al ras de algo ocupado, de la más cercana a la más lejana
 const l=[],X=[x];for(const o of ocu)if(o.x<r.x+w+lejos+m&&o.x+o.w>r.x-lejos-m&&o.y<r.y+h+lejos+m&&o.y+o.h>r.y-lejos-m){l.push(o);X.push(rotEntra(o.x-w-m,w,W,m),rotEntra(o.x+o.w+m,w,W,m))}
 if(l.length)X.sort((a,b)=>Math.abs(a-r.x)-Math.abs(b-r.x));
 let mejor=null,q=lejos;
 for(const u of X){const dx=Math.abs(u-r.x);if(dx>q)break;
  // en cada columna se sube y se baja saltando lo ocupado hasta el primer hueco
  for(const s of[-1,1]){let v=y,sigue=true;while(sigue){sigue=false;if(v<m-.001||v+h>H-m+.001||Math.hypot(dx,v-r.y)>q){v=null;break}for(const o of l)if(u<o.x+o.w+e&&o.x<u+w+e&&v<o.y+o.h+e&&o.y<v+h+e){v=s<0?o.y-h-m:o.y+o.h+m;sigue=true;break}}
   if(v!==null){const d=Math.hypot(dx,v-r.y);if(!mejor||d<q){mejor={x:u,y:v,w,h};q=d}}}}
 return mejor}
