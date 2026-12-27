'use strict';
// ---------- Arena ----------
const cv=$('cv'),cx=cv.getContext('2d');let gap=16,dpi=1,yaw=.45,spin=true,avg=16,W=800,H=400,K=1,bg=null,bgKey='',F=[],pose=[],parts=[],texts=[],shots=[],tw=[],shake=0,busy=false,last=0;
const SKY=[['#59c7c4','#c9f0dc','#e9b872','#3e9c99'],['#3f9a7c','#d2efb8','#a98a55','#1f6b52'],['#6f7f6a','#d9d7a8','#8d7f58','#4c5a48'],['#5a1f2c','#ff9a4a','#8a4636','#6b2630'],['#9fd4ee','#eefaff','#dfe9ee','#6ba6c4'],['#241a52','#7d5fc0','#7a6ba0','#3a2a78']];
// Región en la que ocurre la pelea que se está viendo
const curReg=()=>mode&&mode.reg!==undefined?mode.reg:regOf(busy&&F[1]?F[1].lvl:S.floor);
function backdrop(){const pal=SKY[curReg()];bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const c=bg.getContext('2d');c.scale(K,K);
 let g=c.createLinearGradient(0,0,0,270);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
 E(c,'#fff6cf',W*.72,120,38,38,0);
 c.fillStyle=shade(pal[3],.35);c.beginPath();c.moveTo(0,250);for(let x=0;x<=W;x+=20)c.lineTo(x,205+Math.sin(x/90)*22+Math.sin(x/37)*8);c.lineTo(W,300);c.lineTo(0,300);c.fill();
 for(const[x,s]of[[W*.1,1.15],[W*.5,.8],[W*.9,1.25]]){c.save();c.translate(x,292);c.scale(s,s);c.fillStyle=pal[3];c.fill(new Path2D('M-70 0q0-90 42-108v-42h56v42q42 18 42 108z'));c.fillStyle='#fff3';c.fill(new Path2D('M20-150h8v42q42 18 42 108h-20q0-80-30-108z'));c.fillStyle='#ff9d3c';c.fill(new Path2D('M-20 0v-28q0-20 20-20t20 20v28z'));c.restore()}
 for(let r=0;r<2;r++)for(let x=r*17-10;x<W+20;x+=34){const h=Math.sin(x*7.3+r)*4,k=shade(CLAYS[Math.abs(Math.floor(x*3.1+r*5))%CLAYS.length],r?-.12:-.35);c.fillStyle=k;c.fill(new Path2D(`M${x-13} ${300+r*14}v-20q0-${16+h} 13-${16+h}t13 ${16+h}v20z`));c.fillStyle='#fff';c.fillRect(x-6,281+r*14-h,4,4);c.fillRect(x+3,281+r*14-h,4,4)}
 c.fillStyle='#07302f';c.fillRect(0,304,W,14);
 c.fillStyle=pal[2];c.fillRect(0,316,W,H);c.fillStyle=shade(pal[2],.25);c.beginPath();c.ellipse(W/2,362,W*.42,26,0,0,7);c.fill();
 c.strokeStyle='#07302f';c.lineWidth=2;for(let s=0;s<2;s++){const a=s*W/2,b=a+W/2;c.beginPath();c.moveTo(a,84);c.quadraticCurveTo((a+b)/2,150,b,84);c.stroke();for(let i=1;i<10;i++){const t=i/10,x=a+(b-a)*t,y=84*(1-t)**2+300*t*(1-t)+84*t*t;c.fillStyle=COLS[(i+s)%6];c.beginPath();c.moveTo(x-9,y);c.lineTo(x+9,y);c.lineTo(x,y+20);c.fill()}}}
function size(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;cv.width=r.width*d;cv.height=r.height*d;K=cv.height/400;W=cv.width/K;bgKey='';$('gl').style.display=on3()?'':'none';if(D3)D3.size(cv.width*dpi,cv.height*dpi);if(bg&&F.length){backdrop();cx.setTransform(1,0,0,1,0,0);cx.drawImage(bg,0,0)}}
const ro=new ResizeObserver(size);ro.observe(cv);
const np=()=>({x:0,run:0,swing:0,lean:0,down:0,hurt:0,jump:0,ph:Math.random()*6,noW:false,px:0,pj:0});
const spd=()=>paused?0:S.speed*slow*(skip?25:1);
const tween=(o,to,ms)=>new Promise(res=>{const from={};for(const k in to)from[k]=o[k];tw.push({o,to,from,ms,e:0,res})});
const wait=ms=>tween({z:0},{z:1},ms);
const homeX=w=>W/2+(w?1:-1)*(on3()?178:Math.min(185,W*.29));
const reach=()=>homeX(1)-homeX(0)-(on3()?138:88);
const dust=(x,y,col,n=8)=>{if(!calm)for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*260,vy:-Math.random()*240,r:3+Math.random()*5,col,l:1})};
const say=(x,y,t,col,z=26)=>texts.push({x:Math.max(50,Math.min(W-50,x+(Math.random()-.5)*24)),y,t,col,z,l:1});
function draw3(now,raw,dt){const d=dt/1000;shake*=.85;if(shake<.5)shake=0;
 F.forEach((f,i)=>{pose[i].hurt=Math.max(0,pose[i].hurt-dt);const pf=c=>parts.push({x:homeX(i)+pose[i].x*(i?-1:1)+(Math.random()-.5)*60,y:200+Math.random()*120,vx:0,vy:-90,r:4,col:c,l:.7});if(!calm&&f.vis.hp){if(f.ven&&Math.random()<.15)pf('#7bd13a');if(f.frost>0&&Math.random()<.15)pf('#bdefff');if(f.el&&!f.vis.dis&&Math.random()<.12)parts.push({x:homeX(i)+pose[i].x*(i?-1:1)+(i?-55:55),y:250+Math.random()*30,vx:0,vy:-70,r:3.5,col:ELEM[f.el][1],l:.6});if(f.vis.rage>=100&&Math.random()<.3)pf('#ffb02e')}
  if(!calm&&f.sang&&f.vis.hp&&Math.random()<.12)parts.push({x:homeX(i)+pose[i].x*(i?-1:1)+(Math.random()-.5)*40,y:250,vx:0,vy:20,r:3.5,col:'#e0244f',l:.7});if(!calm&&f.burn&&f.vis.hp&&Math.random()<.25)parts.push({x:homeX(i)+pose[i].x*(i?-1:1)+(Math.random()-.5)*50,y:300,vx:0,vy:-170,r:6,col:Math.random()<.5?'#ff7a1f':'#ffd447',l:.8})});
 parts=parts.filter(q=>(q.l-=d*1.3)>0);for(const q of parts){q.x+=q.vx*d;q.y+=q.vy*d;q.vy+=620*d;if(q.y>360){q.y=360;q.vy*=-.35;q.vx*=.6}}
 const c=$('hero');if(c&&c.width&&c.getBoundingClientRect().top<innerHeight&&c.getBoundingClientRect().bottom>0){if(spin&&!calm)yaw+=raw/2600;D3.portrait(c,hero(S),yaw,now)}
 const xs=F.map((f,i)=>homeX(i)-W/2+pose[i].x*(i?-1:1));
 D3.render({F,pose,xs,petX:F.map((f,i)=>homeX(i)-W/2+(i?1:-1)*(38-pose[i].px)),shots,parts,dt,raw,now,shake,mid:W/2,theme:curReg(),boss:!!(F[1]&&F[1].boss),eff,calm});
 cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);texts=texts.filter(q=>(q.l-=d*.9)>0);cx.textAlign='center';cx.lineJoin='round';
 for(const q of texts){q.y-=d*50;const[a,b]=D3.project(q.x-W/2,q.y);cx.globalAlpha=Math.min(1,q.l*2.5);cx.font=`${q.z*K}px "Lilita One",sans-serif`;const m=cx.measureText(q.t).width/2+6,x=Math.max(m,Math.min(cv.width-m,a*cv.width)),y=Math.max(96*K,b*cv.height);cx.lineWidth=6*K;cx.strokeStyle='#07302f';cx.strokeText(q.t,x,y);cx.fillStyle=q.col;cx.fillText(q.t,x,y)}
 cx.globalAlpha=1;
 // una pausa larga es una pestaña oculta, no un equipo lento
 if(gap>0&&gap<200)avg+=(gap-avg)*.02;if(avg>30&&dpi>.5){dpi=dpi>.75?.75:.5;D3.lower();avg=18;size()}}
function frame(now){gap=now-last;const raw=Math.max(0,Math.min(50,now-last||16));last=now;const dt=raw*spd();
 for(const t of[...tw]){t.e+=dt;const k=Math.min(1,t.e/t.ms),s=k*k*(3-2*k);for(const p in t.to)t.o[p]=t.from[p]+(t.to[p]-t.from[p])*s;if(k===1){tw.splice(tw.indexOf(t),1);t.res()}}
 if(clMenu||!CU){const c=$('hero');if(clMenu&&c&&c.width&&RET){const r=c.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){if(spin&&!calm)yaw+=raw/2600;RET.retrato(c,alHeroe(),yaw,now)}}requestAnimationFrame(frame);return}
 if(CU&&CV3){cuevaCuadro(now,raw);requestAnimationFrame(frame);return}
 if(on3()){draw3(now,raw,dt);requestAnimationFrame(frame);return}
 const key=curReg()+'|'+cv.width+'|'+cv.height;if(!busy&&key!==bgKey||!bg||bg.width!==cv.width){backdrop();bgKey=key}
 cx.setTransform(1,0,0,1,0,0);cx.drawImage(bg,0,0);cx.setTransform(K,0,0,K,0,0);
 if(shake>0&&!calm){cx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.85;if(shake<.5)shake=0}
 F.map((f,i)=>i).sort((a,b)=>pose[a].swing-pose[b].swing).forEach(i=>{const f=F[i],p=pose[i],x=homeX(i)+p.x*(i?-1:1),s=f.boss?1.5:1.25;p.hurt=Math.max(0,p.hurt-dt);
  cx.fillStyle='#07302f55';cx.beginPath();cx.ellipse(x,360,44*s,9,0,0,7);cx.fill();
  cx.save();cx.translate(x,358);cx.scale(i?-s:s,s);drawF(cx,f,f.vis&&f.vis.dis>0?{...p,noW:true}:p,now);cx.restore();
  if(f.pet){const px=x+(i?1:-1)*(Math.min(88,W*.125)-p.px)-p.x*(i?-1:1),j=p.pj+(calm?0:Math.abs(Math.sin(now/300+i))*3);cx.fillStyle='#07302f55';cx.beginPath();cx.ellipse(px,376,30,6,0,0,7);cx.fill();cx.save();cx.translate(px,376-j);cx.scale(i?-1:1,1);PD[f.pet.k](cx);cx.restore()}
  if(f.vis&&f.vis.sh>0){cx.strokeStyle='#ffffffcc';cx.lineWidth=5;cx.beginPath();cx.ellipse(x,358-70*s,56*s,82*s,0,0,7);cx.stroke()}});
 for(const q of shots){cx.save();cx.translate(q.x,q.y);if(q.k==='teja')cx.rotate(q.x/30),P(cx,'#d2553a','M-14-8q14-10 28 0v14q-14-10-28 0z');
  else if(q.k==='fuego'){E(cx,'#ff7a1f',0,0,24,18,0);E(cx,'#ffd447',4,0,13,10,0)}else if(q.k==='roca'||q.k==='hielo'){E(cx,q.k==='roca'?'#a39c90':'#bdefff',0,0,22,20)}else if(q.k==='bolas'){cx.rotate(q.x/25);WD.boleadoras(cx,'#8a5a3a')}else if(q.k==='petardo'){cx.rotate(q.x/60);P(cx,'#c96a3f','M-14-10q-10 26 14 28q24-2 14-28z');limb(cx,'#d8b06a',4,0,-12,8,-22);E(cx,'#ffd447',9,-25,6,6,0)}else if(q.k==='ola')P(cx,'#a5643c','M-30 30q10-50 34-54q-8 20 20 54z');
  else{cx.rotate(q.x/40);WD[q.g.k](cx,COLS[q.g.c])}cx.restore()}
 const d=dt/1000;parts=parts.filter(q=>(q.l-=d*1.6)>0);for(const q of parts){q.x+=q.vx*d;q.y=Math.min(362,q.y+q.vy*d);q.vy+=600*d;E(cx,q.col,q.x,q.y,q.r*q.l,q.r*q.l,0)}
 texts=texts.filter(q=>(q.l-=d*.9)>0);cx.textAlign='center';cx.lineJoin='round';for(const q of texts){q.y-=d*50;cx.globalAlpha=Math.min(1,q.l*2.5);cx.font=`${q.z}px "Lilita One",sans-serif`;cx.lineWidth=6;cx.strokeStyle='#07302f';cx.strokeText(q.t,q.x,q.y);cx.fillStyle=q.col;cx.fillText(q.t,q.x,q.y)}
 cx.globalAlpha=1;if(!calm&&(eff==='lluvia'||eff==='trueno')){cx.strokeStyle='#d8f0ff99';cx.lineWidth=2;cx.beginPath();for(let i=0;i<40;i++){const x=(i*97+now*.12)%W,y=(i*53+now*.7)%H;cx.moveTo(x,y);cx.lineTo(x-4,y+16)}cx.stroke()}requestAnimationFrame(frame)}
