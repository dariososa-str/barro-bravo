'use strict';
// Un jugador simulado para la Cueva Honda: busca camino por baldosas, pelea, esquiva zonas y termina la mazmorra.
module.exports=(G,rnd=Math.random)=>{
 const{CQ}=G,cel=v=>Math.floor(v/CQ);
 // Camino más corto por el piso. abierto: ignora las puertas cerradas (para comprobar que el mapa está conectado)
 function ruta(C,x,z,abierto,hasta=-1,max=1e9){const CN=C.n,D=new Int32Array(CN*CN).fill(-1),q=[cel(z)*CN+cel(x)],shut=new Set(abierto?[]:C.doors.filter(d=>d.shut).flatMap(d=>[...d.cells]));D[q[0]]=0;for(let i=0;i<q.length;i++){const c=q[i];if(c===hasta||D[c]>=max)break;for(const n of[c+1,c-1,c+CN,c-CN])if(D[n]<0&&(C.map[n]||C.agu&&C.agu[n]===1)&&!shut.has(n)){D[n]=D[c]+1;q.push(n)}}return D}
 // En la cueva el mapa no cambia salvo por las puertas: el camino a un mismo destino se calcula una vez
 function memo(C,t,c){if(C.campo)return ruta(C,t.x,t.z,false,c);const k=cel(t.z)*C.n+cel(t.x)+'|'+C.doors.map(d=>+!!d.shut).join('');if(C.memK!==k){C.memK=k;C.memD=ruta(C,t.x,t.z)}return C.memD}
 function hacia(C,t){const CN=C.n,h=C.h,c=cel(h.z)*CN+cel(h.x),D=memo(C,t,c);if(D[c]<0)return null;if(D[c]<2)return{x:t.x-h.x,z:t.z-h.z};let b=c;for(const n of[c+1,c-1,c+CN,c-CN])if(D[n]>=0&&D[n]<D[b])b=n;const x=(b%CN+.5)*CQ,z=(Math.floor(b/CN)+.5)*CQ;return{x:x-h.x,z:z-h.z}}
 // tino: 0 a 1, qué tan seguido reacciona a los avisos
 function piensa(C,M,tino){const CN=C.n,h=C.h,I={x:0,z:0};
  const pel=C.zon.find(z=>z.n&&z.T-z.t<.55&&G.enZona(z,h,.6)),bala=C.shots.find(s=>Math.hypot(s.x-h.x,s.z-h.z)<1.6),bicho=C.mon.find(m=>m.hp>0&&['prepara','embiste'].includes(m.st)&&m.t<.25&&G.near(m,h)<3.4);
  const am=pel||bala||bicho,id=am&&(am.i+'|'+(am.pat||'')+am.st);if(am&&M.id!==id){M.id=id;M.ok=rnd()<tino}
  if(am&&M.ok&&h.air>=1){const a=Math.atan2(h.x-am.x,h.z-am.z)+(am===bala||am===bicho||am.k==='linea'?1.4:0);let k=0;while(k<6&&!G.cuevaLibre(C,h.x+Math.sin(a+k)*2,h.z+Math.cos(a+k)*2,.45))k++;I.x=Math.sin(a+k);I.z=Math.cos(a+k);I.rueda=true;return I}
  if(h.hp<h.max*.4)I.caldo=true;if(h.rage>=100)I.furia=true;
  const v=C.mon.filter(m=>m.hp>0&&m.st!=='duerme'&&!m.up).sort((a,b)=>G.near(a,h)-G.near(b,h))[0];
  if(v){for(const k of h.f.eq)if(!h.cd[k])I.hab=k;const d=G.near(v,h)-v.r;if(h.f.cl&&G.CLASE[h.f.cl].lejos){const ve=G.vista(C,h,v);if(ve&&d<9)I.golpe=true;if(ve&&d<4){const a=Math.atan2(h.x-v.x,h.z-v.z);let k=0;while(k<6&&!G.cuevaLibre(C,h.x+Math.sin(a+k),h.z+Math.cos(a+k),.45))k++;I.x=Math.sin(a+k);I.z=Math.cos(a+k)}else if(!ve||d>7){const p=hacia(C,v)||{x:v.x-h.x,z:v.z-h.z};I.x=p.x;I.z=p.z}return I}
   if(d<1.6)I.golpe=true;if(d>1){const p=hacia(C,v)||{x:v.x-h.x,z:v.z-h.z};I.x=p.x;I.z=p.z}return I}
  if(C.mon.some(m=>m.hp>0&&m.st==='dragon'&&m.room===C.room))return I; // en el aire no se la alcanza: esperar y esquivar
  // en la gruta se enciende lo que esté a mano
  if(!C.campo){const l=C.lum.find(l=>!(l.on>0)&&!l.rota&&G.near(l,h)<1.6);if(l){I.golpe=true;I.aim=Math.atan2(l.x-h.x,l.z-h.z);return I}}
  if(!C.campo&&M.t&&--M.n>0&&!M.t.used&&!M.t.rota&&!M.t.done&&(M.t.k!=='llave'||M.t.shut)&&G.near(M.t,h)>1&&!C.exit){const p=hacia(C,M.t);if(p){I.x=p.x;I.z=p.z;return I}}
  const D0=ruta(C,h.x,h.z,false,-1,C.campo?45:1e9),puedo=t=>D0[cel(t.z)*CN+cel(t.x)],obj=C.exit?[C.exit]:[...C.drops.filter(d=>(d.j==null||d.j===C.ja)&&(d.k!=='carne'||h.hp<h.max*.7)),...C.props.filter(p=>!p.used&&!p.rota&&p.k!=='vasija'&&p.k!=='cuadro'&&(p.k!=='lumbre'||!C.campo&&C.tema.oscura&&!(p.on>0))&&(p.k!=='fuente'||h.hp<h.max*.85||h.caldo<2)),...C.R.filter(r=>!r.done&&(r.k!=='jefe'||C.key)),...C.doors.filter(d=>d.k==='llave'&&d.shut&&C.key)].filter(t=>puedo(t)>=0).sort((a,b)=>(a.k==='jefe')-(b.k==='jefe')||puedo(a)-puedo(b));
  let t=obj[0];M.t=t;M.n=10;if(!t&&C.key){const d=C.doors.find(d=>d.k==='llave'&&d.shut);if(d){d.shut=false;const D=ruta(C,d.x,d.z);d.shut=true;const c=cel(h.z)*CN+cel(h.x);let b=c;for(const n of[c+1,c-1,c+CN,c-CN])if(D[n]>=0&&D[n]<D[b])b=n;I.x=(b%CN+.5)*CQ-h.x;I.z=(Math.floor(b/CN)+.5)*CQ-h.z;return I}}
  if(t){let p=hacia(C,t);if(!p){const r=C.R.find(r=>r.k==='jefe'),D=ruta(C,t.x,t.z,true),c=cel(h.z)*CN+cel(h.x);let b=c;for(const n of[c+1,c-1,c+CN,c-CN])if(D[n]>=0&&D[n]<D[b])b=n;p={x:(b%CN+.5)*CQ-h.x,z:(Math.floor(b/CN)+.5)*CQ-h.z}}I.x=p.x;I.z=p.z}
  return I}
 function juega(C,tino=.6,max=1500){const M={};let bad=0;while(!C.over&&C.t<max){if(C.pick){G.cuevaDon(C,C.pick[0]);continue}G.cuevaPaso(C,piensa(C,M,tino),1/30);C.ev.length=0;if(!Number.isFinite(C.h.x+C.h.hp)||!G.cuevaLibre(C,C.h.x,C.h.z,.2))bad++}return{over:C.over,t:C.t,hp:C.h.hp/C.h.max,bad}}
 return{ruta,juega,piensa}};
