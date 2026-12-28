'use strict';
// Física propia: peso, vuelo y choques de los monstruos, caída de los cuerpos, inercia del luchador y objetos que se empujan. Sin motor externo.
// m.kx, m.kz: velocidad del empujón. m.ay, m.vy: altura y velocidad vertical (aparte de m.y, que usan los saltos). m.imp: fuerza del golpe que lo lanzó.
const FISG=18,FISV=4.5; // gravedad; desde qué velocidad un choque duele
const fisPeso=m=>{const B=BICHO[m.k];return B.boss||B.quieto?0:B.big?.15:B.sub?.3:clamp(Math.pow(.5/B.r,1.1),.6,1.5)*(m.tam>1?.75:1)};
// Empuja en una dirección. Con fuerza suficiente, lo levanta del suelo
function fisEmpuja(m,a,emp){const k=Math.min(11,emp*fisPeso(m));m.kx+=Math.sin(a)*k;m.kz+=Math.cos(a)*k;const v=Math.hypot(m.kx,m.kz);if(v>12){m.kx*=12/v;m.kz*=12/v}
 if(k>=FISV&&!BICHO[m.k].big&&!(m.ay>0)&&!['salta','embiste','bajo'].includes(m.st))m.vy=Math.min(5,k*.5);return k}
function fisCae(o,dt,rebote=0){if(!(o.vy||o.ay>0))return false;o.vy=(o.vy||0)-FISG*dt;o.ay=(o.ay||0)+o.vy*dt;if(o.ay>0)return false;o.ay=0;const v=-o.vy;o.vy=rebote&&v>1.6?v*rebote:0;return!o.vy}
// Mueve con la velocidad (kx, kz) y rebota. Devuelve 'muro' si chocó con algo macizo, 'borde' si lo frenó el agua honda
function fisDesliza(C,o,dt,freno,r=o.r){const x=o.x,z=o.z,dx=o.kx*dt,dz=o.kz*dt;if(!cuevaMueve(C,o,dx,dz,r)){const k=Math.exp(-dt*freno);o.kx*=k;o.kz*=k;return''}
 const v=Math.hypot(o.kx,o.kz)||1,q=Math.min(r,.85)+.35,ux=Math.sign(o.kx)*q,uz=Math.sign(o.kz)*q,muro=cuevaMuro(C,x+o.kx/v*q,z+o.kz/v*q)||cuevaMuro(C,x+ux,z)&&Math.abs(o.kx)>v*.3||cuevaMuro(C,x,z+uz)&&Math.abs(o.kz)>v*.3;
 if(Math.abs(o.x-x)<Math.abs(dx)*.6)o.kx*=-.35;if(Math.abs(o.z-z)<Math.abs(dz)*.6)o.kz*=-.35;return muro?'muro':'borde'}
// Un paso del empujón de un monstruo vivo. Devuelve true si el choque lo mató
function fisMon(C,m,dt){fisCae(m,dt);if(!m.kx&&!m.kz){m.imp=0;return false}
 const v=Math.hypot(m.kx,m.kz),ang=Math.atan2(m.kx,m.kz),q=fisDesliza(C,m,dt,m.ay>0?1.2:8);if(Math.abs(m.kx)+Math.abs(m.kz)<.05)m.kx=m.kz=0;
 if(v<FISV||!m.imp)return false;const f=m.imp*.3;
 if(q==='muro'){m.imp=0;emit(C,'estampa',{x:m.x,z:m.z,v});cuevaPega(C,m,f,{fijo:1,eco:1});if(!vivo(m))return true;fisAturde(C,m,.8);return false}
 for(const p of C.props)if(p.k==='vasija'&&!p.rota&&near(m,p)<m.r+.35)fisObjeto(C,p,ang,v);
 for(const o of C.mon)if(o!==m&&alcanza(o)&&near(m,o)<m.r+o.r){m.imp=0;m.kx*=.35;m.kz*=.35;emit(C,'estampa',{x:(m.x+o.x)/2,z:(m.z+o.z)/2,v});fisEmpuja(o,Math.atan2(o.x-m.x,o.z-m.z),v*.7);cuevaPega(C,o,f,{fijo:1,eco:1});cuevaPega(C,m,f,{fijo:1,eco:1});return!vivo(m)}
 return false}
// El golpe contra la pared aturde, pero no se puede encadenar
function fisAturde(C,m,t){const B=BICHO[m.k];if(B.boss||B.big||B.sub||m.est>C.t||['salta','bajo','nace'].includes(m.st))return;m.st='mareo';m.t=t;m.y=0;m.est=C.t+3}

// ---------- Cuerpos ----------
const FISF=1.2; // segundos que un cuerpo queda a la vista
function fisMuere(C,m){const B=BICHO[m.k],h=C.h;let v=Math.hypot(m.kx,m.kz);if(v<2&&!B.boss){const a=Math.atan2(m.x-h.x,m.z-h.z);m.kx=Math.sin(a)*2.4;m.kz=Math.cos(a)*2.4;v=2.4}
 m.ay=Math.max(m.ay||0,m.y||0);m.y=0;m.vy=B.boss?0:Math.min(6,2.2+v*.4)*(B.big?.45:1);if(v>.5)m.dir=Math.atan2(-m.kx,-m.kz);m.vuelta=v>6&&!B.big?1:0}
function fisCuerpo(C,m,dt){fisCae(m,dt,.42);if(m.kx||m.kz)fisDesliza(C,m,dt,m.ay>0?.6:5)}

// ---------- Luchador: arranca y frena con un poco de inercia ----------
function fisAnda(C,h,vx,vz,mov,dt){const k=1-Math.exp(-dt*(h.vuela?5:mov?16:13));h.ix=(h.ix||0)+(vx-(h.ix||0))*k;h.iz=(h.iz||0)+(vz-(h.iz||0))*k;if(!mov&&Math.hypot(h.ix,h.iz)<.15){h.ix=h.iz=0;return}if(cuevaMueve(C,h,h.ix*dt,h.iz*dt)&&!mov)h.ix=h.iz=0}

// ---------- Objetos: vasijas (se rompen al tocarlas), barriles y cajas (salen despedidos y se rompen al chocar o al segundo golpe) ----------
const fisTipo=v=>['','barril','caja'][v%3];
function fisObjeto(C,p,a,v){if(p.rota)return;p.por=C.ja;if(!p.t||p.gol){cuevaVasija(C,p);return}v=Math.min(12,v)*(p.t==='caja'?.8:1);p.kx=Math.sin(a)*v;p.kz=Math.cos(a)*v;p.vy=1.5+v*.25;p.gol=p.lanz=1;p.mv=1;emit(C,'patea',{x:p.x,z:p.z})}
function fisProps(C,dt){const uno=!jugVarios(C);for(const p of C.props){if(p.k!=='vasija'||p.rota)continue;if(!uno)C.ja=jugCerca(C,p);const h=C.h,dx=p.x-h.x,dz=p.z-h.z,cerca=Math.abs(dx)<1&&Math.abs(dz)<1;if(!cerca&&!p.mv)continue;
  // caminar contra un objeto lo corre
  if(cerca&&!p.lanz&&!(h.y>.6)&&!h.vuela){const d=Math.hypot(dx,dz),w=p.r+h.r*.8;if(d<w){const q=d>.02?1/d:0,ux=q?dx*q:Math.sin(h.dir),uz=q?dz*q:Math.cos(h.dir);cuevaMueve(C,p,ux*(w-d),uz*(w-d),.3);p.mv=1;if(p.t==='barril'){p.kx=ux*2.5;p.kz=uz*2.5}}}
  if(!p.mv)continue;if(!uno)C.ja=p.por||0;fisCae(p,dt,.3);const v=Math.hypot(p.kx||0,p.kz||0);if(v<.2&&!(p.ay>0)&&!p.vy){p.kx=p.kz=0;p.lanz=0;p.mv=cerca?1:0;continue}
  p.kx=p.kx||0;p.kz=p.kz||0;const q=fisDesliza(C,p,dt,p.ay>0?.4:p.t==='barril'?1.6:5,.3);if(!p.lanz)continue;
  if(q==='muro'&&v>3.5){cuevaVasija(C,p);continue}
  if(v>3.5)for(const m of C.mon)if(alcanza(m)&&near(m,p)<m.r+.4){cuevaVasija(C,p);cuevaPega(C,m,.7,{emp:5,eco:1,ox:p.x-p.kx*.1,oz:p.z-p.kz*.1});break}}C.ja=0}
