'use strict';
// ---------- Dibujo ----------
const shade=(h,k)=>{const n=parseInt(h.slice(1),16);return'rgb('+[n>>16,n>>8&255,n&255].map(c=>Math.round(k<0?c*(1+k):c+(255-c)*k))+')'};
const INK='#2a1a20';
function P(c,fill,d,line=3){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(line){c.lineWidth=line;c.strokeStyle=INK;c.lineJoin=c.lineCap='round';c.stroke(p)}return p}
function E(c,fill,x,y,a,b=a,line=3){c.beginPath();c.ellipse(x,y,a,b,0,0,7);if(fill){c.fillStyle=fill;c.fill()}if(line){c.lineWidth=line;c.strokeStyle=INK;c.stroke()}}
function limb(c,col,w,...p){for(const[W,C]of[[w+5,INK],[w,col]]){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.lineWidth=W;c.strokeStyle=C;c.lineCap=c.lineJoin='round';c.stroke()}}
const WOOD='#a8713c',IRON='#8fa3ad';
// El arma apunta hacia arriba; la mano queda en 0,0.
const WD={
 cucharon(c,k){limb(c,k,5,0,12,0,-50);P(c,IRON,'M-17-66a17 17 0 0 0 34 0z');E(c,shade(IRON,.4),0,-66,17,5)},
 rodillo(c,k){limb(c,k,6,0,12,0,-78);P(c,WOOD,'M-11-66q0-5 5-5h12q5 0 5 5v44q0 5-5 5h-12q-5 0-5-5z');P(c,shade(WOOD,.35),'M-7-64h4v40h-4z',0)},
 tenedor(c,k){limb(c,k,5,0,14,0,-44);P(c,IRON,'M-15-82v26q0 14 15 14t15-14v-26h-6v24h-6v-24h-6v24h-6v-24z')},
 remo(c,k){limb(c,WOOD,6,0,18,0,-46);P(c,k,'M-6-42q-10-14-8-38q2-14 14-14t14 14q2 24-8 38z');P(c,'#fff','M-13-74h26v8h-26z',0)},
 cactus(c,k){limb(c,WOOD,6,0,12,0,-22);P(c,'#4f9a4a','M-12-20v-46q0-14 12-14t12 14v46z');limb(c,'#4f9a4a',8,12,-40,23,-44,23,-58);for(let i=0;i<5;i++)P(c,0,`M-4${-30-i*9}l-4-3M5${-34-i*8}l4-3`,2);E(c,k,0,-82,6)},
 pez(c,k){P(c,'#7cc4dd','M0 8q-18-30-12-56q4-18 12-26q8 8 12 26q6 26-12 56z');P(c,k,'M0 4l-14 14h28z');P(c,'#d8f3fb','M-5-56q-6 20 0 42q3-20 0-42z',0);E(c,'#fff',4,-56,4,4,2)},
 farol(c,k){limb(c,WOOD,6,0,14,0,-54);P(c,0,'M0-54q18-8 20 6',3);P(c,k,'M10-48h20l5 30h-30z');P(c,'#ffe27a','M14-42h12l3 18h-18z',2)},
 paraguas(c,k){limb(c,WOOD,4,0,16,0,-70);P(c,k,'M-30-46q2-34 30-38q28 4 30 38q-8-8-15 0q-7-8-15 0q-7-8-15 0q-7-8-15 0z');P(c,0,'M0-84v36',2)},
 llave(c,k){P(c,k,'M-6 14v-62q-14-8-10-26l10 10h12l10-10q4 18-10 26v62z');P(c,shade('#cccccc',.4),'M-3 8v-52h3v52z',0)},
 campana(c,k){limb(c,k,6,0,14,0,-46);P(c,'#e5b32c','M-24-42q8-6 8-24q2-20 16-20t16 20q0 18 8 24z');E(c,INK,0,-39,6,5);P(c,'#fff2ad','M-10-50q3-8 3-18q1-8 5-10',0)},
 hoz(c,k){limb(c,k,6,0,14,0,-40);P(c,'#dfe9ec','M-4-40q-10-30 14-46q16-8 32 2q-24 2-28 18q-2 14-6 26z')},
 ancla(c,k){limb(c,'#6d7f88',9,0,10,0,-74);P(c,'#6d7f88','M-32-52q4-30 32-34q28 4 32 34l-10-4q-6-16-22-18q-16 2-22 18z');limb(c,k,5,-12,-8,12,-8)},
 lanza(c,k){limb(c,'#c9a24a',5,0,32,0,-72);for(const y of[16,-20,-46])P(c,0,`M-3 ${y}h6`,2);P(c,'#e3ecee','M-8-72q-1-16 8-32q9 16 8 32l-8 7z');P(c,k,'M-6-70h12l5 14l-7-5l-4 9l-4-9l-7 5z',2)},
 facon(c,k){P(c,'#e3ecee','M-6-10q-3-30 5-52q9 20 7 52z');P(c,'#fff','M-1-14q-2-22 1-38v38z',0);P(c,'#e5b32c','M-12-12h24v6h-24z');limb(c,k,7,0,0,0,12)},
 hacha(c,k){limb(c,WOOD,6,0,16,0,-70);P(c,IRON,'M-7-66h14q14-2 24-16q12 26-1 50q-11-13-23-14h-14z');P(c,'#e3ecee','M31-80q10 24-1 46l-4-5q7-19 1-36z',0);P(c,k,'M-6-42h12v8h-12z',2)},
 mazo(c,k){limb(c,WOOD,6,0,16,0,-44);P(c,'#a9a39a','M-26-76l6-6h42l5 7v28l-6 6h-42l-5-7z');P(c,k,'M-6-82h12v41h-12z');P(c,0,'M-20-70l7 8l-4 9M14-74l5 9',2)},
 latigo(c,k){P(c,0,'M0-12q26-20 6-40t10-36q22-4 18 18q-4 12-14 4',7);c.strokeStyle='#d8b06a';c.lineWidth=4;c.stroke(new Path2D('M0-12q26-20 6-40t10-36q22-4 18 18q-4 12-14 4'));limb(c,k,8,0,12,0,-12)},
 boleadoras(c,k){limb(c,'#d8b06a',3,0,0,-20,-44);limb(c,'#d8b06a',3,0,0,5,-62);limb(c,'#d8b06a',3,0,0,27,-40);for(const p of[[-20,-46],[5,-66],[28,-42]]){E(c,k,p[0],p[1],11);E(c,'#fff8',p[0]+3,p[1]-4,3,3,0)}},
 machete(c,k){P(c,'#cfdadd','M-6-8l-3-52q2-14 20-20q7 34-1 72z');P(c,0,'M9-40l-4 3l4 4M10-56l-5 2l5 5',2);limb(c,k,8,0,-2,0,14)},
 guitarra(c,k){limb(c,WOOD,7,0,18,0,-28);P(c,k,'M-13-26q-15-14-1-28q-10-18 14-20q24 2 14 20q14 14-1 28z');E(c,INK,0,-46,6,6,0);P(c,0,'M0-46v70M14-70l-6 10l7 5',2)},
 pava(c,k){P(c,k,'M-20-14q-5-34 20-36q25 2 20 36z');limb(c,k,6,18,-28,32,-46);P(c,0,'M-14-44q14-26 28 0',4);E(c,INK,0,-52,4,4,0);limb(c,WOOD,6,0,10,0,-12);P(c,0,'M34-56q6-6 0-12q-6-6 0-12',2)},
 garrote(c,k){limb(c,WOOD,8,0,16,0,-44);P(c,'#a39c90','M-20-48q-8-24 12-34q22-6 28 14q4 20-10 28q-18 4-30-8z');P(c,0,'M-14-52l30-20M-10-74l24 24',4);limb(c,k,5,-6,-34,6,-34)},
 femur(c,k){limb(c,'#f1e7cc',10,0,14,0,-62);E(c,'#f1e7cc',-8,-70,10);E(c,'#f1e7cc',8,-70,10);E(c,'#f1e7cc',-5,18,7);E(c,'#f1e7cc',6,18,7);limb(c,k,5,-5,0,5,0)},
 colmillo(c,k){P(c,'#f6efd9','M-7 12q-12-60 34-92q-14 44-20 92z');P(c,k,'M-9 0h16v10h-16z')},
 honda(c,k){limb(c,WOOD,7,0,14,0,-26,-17,-56);limb(c,WOOD,7,0,-26,17,-56);P(c,0,'M-17-54q17 26 34 0',5);E(c,k,0,-40,7)}};
function shield(c,k,col){
 if(k==='tapa'){E(c,IRON,0,0,24);E(c,shade(IRON,.35),0,0,16,16,2);E(c,col,0,0,6)}
 if(k==='rodela'){E(c,'#d8b06a',0,0,23);for(const q of[17,11])E(c,0,0,0,q,q,2);P(c,0,'M-23 0h46M0-23v46M-16-16l32 32M16-16l-32 32',2);E(c,col,0,0,6)}
 if(k==='puerta'){P(c,'#59616b','M-20 26v-34q0-20 20-20t20 20v34z');P(c,'#ff9d3c','M-11 2v-9q0-9 11-9t11 9v9z',2);P(c,0,'M-4-15v17M4-15v17',2);limb(c,col,4,-10,14,10,14)}}
// Mascotas: pies en 0,0, miran a la derecha
const PD={
 carpincho(c){for(const x of[-18,-8,12,20])limb(c,'#7a4f2c',7,x,-10,x,-3);P(c,'#a87345','M-30-14q-4-26 24-27q14 0 20 6v-12q2-10 16-9q18 1 18 14q0 12-14 13q-6 20-22 21h-30q-10 0-12-6z');P(c,'#7a4f2c','M42-44q8 0 6 9q-4 5-9 2z',2);E(c,INK,30,-44,2.5,3,0);P(c,'#7a4f2c','M18-54q-1-8 7-7l1 7z',2);P(c,'#d81b60','M8-34l12 4l8 9l-7 5q-8-10-16-9z',2)},
 gallo(c){limb(c,'#e5a52c',3,-3,-14,-3,-2,5,-2);limb(c,'#e5a52c',3,8,-14,8,-2,16,-2);P(c,'#2b6f8a','M-14-26q-30-4-24-34q10 2 12 8q-4-18 8-20q12 10 14 30z');P(c,'#f3ead8','M-16-24q2 14 18 14q22 0 20-22l2-24q-4-10-14-6q-8 6-8 20q-8 10-18 18z');P(c,'#d81b60','M8-60q-4-10 3-10q2-8 7-1q7-5 6 6l-2 6z',2);P(c,'#e5a52c','M23-54l12 4l-12 4z',2);P(c,'#d81b60','M20-45q6 4 2 10q-6-2-5-9z',2);E(c,INK,17,-53,2.5,2.5,0);P(c,'#d99a5b','M-10-28q8 12 20 2q-4-8-12-8z',2)},
 armadillo(c){limb(c,'#a57f86',5,-28,-10,-42,-4);for(const x of[-14,12])limb(c,'#a57f86',7,x,-8,x,-3);P(c,'#c9a0a4','M22-24q16-6 24 12q-8 6-22 3z');P(c,'#c9a0a4','M26-24l3-13l6 12z',2);E(c,INK,36,-17,2.5,2.5,0);P(c,'#7f6f8f','M-32-8q0-34 30-34t30 34z');for(const x of[-16,-6,4,14])P(c,0,`M${x}-9q${x/4}-20 ${-x/5}-31`,2);P(c,'#a99abb','M-22-24q6-12 18-13q-10 5-14 15z',0)},
 zorro(c){P(c,'#7d8794','M-18-16q-26 4-30-18q-2-14 8-20q2 18 26 22z');P(c,'#f1ece0','M-46-42q-3-8 6-12q0 8 5 14z',2);for(const x of[-16,-8,10,16])limb(c,'#4d5560',5,x,-12,x,-3);P(c,'#7d8794','M-22-12q-4-18 16-20q16 0 22-4l8 14q-4 12-14 12z');P(c,'#95a0ad','M10-46l2-16l9 9h8l9-9l1 17q0 8 8 13q-10 12-24 9q-14-6-13-23z');P(c,'#f1ece0','M46-32q-8 11-20 9q2-9 10-10z',2);E(c,INK,47,-32,3,3,0);E(c,INK,28,-42,2.5,3,0)},
 yacare(c){P(c,'#5f8a4c','M-24-22q-24 0-36 16q22 2 40-2z');for(const x of[-18,12])limb(c,'#456b38',8,x,-10,x+3,-3);P(c,'#6f9e58','M-28-10q0-18 26-19q16 0 24 3q8-9 16-1l22 5q6 6 0 9l-32 4q-6 6-16 6h-30q-9 0-10-7z');P(c,'#fff','M36-13l3 6l4-7l3 6l4-7l3 5l3-7z',1.5);P(c,'#456b38','M-24-25l4-9l5 7l5-9l6 7l5-8l6 8l5-6l4 7z',2);E(c,'#fff6cf',31,-28,4,4,2);E(c,INK,32,-28,1.5,2.5,0)}};
Object.assign(PD,{
 mamut(c){for(const x of[-20,-8,10,22])limb(c,'#5d3a26',9,x,-14,x,-4);P(c,'#7d4f33','M-34-12q-8-34 22-36q30-4 42 10q8 16-2 28z');P(c,'#8f5d3d','M10-44q4-20 24-16q18 6 12 26q-6 12-22 10q-14-4-14-20z');P(c,'#5d3a26','M14-58q6-12 18-6l-4 8z',2);limb(c,'#8f5d3d',8,44,-36,54,-22,50,-6);P(c,'#fff6dc','M40-28q16 6 18-8q2 16-14 16z',2);E(c,INK,36,-44,2.5,3,0)},
 diente(c){for(const x of[-18,-8,12,20])limb(c,'#b06a24',7,x,-12,x,-4);P(c,'#e0973f','M-28-14q-4-22 20-23h22q14 4 12 20q-4 10-14 10h-28q-10 0-12-7z');P(c,'#e0973f','M10-34q0-20 20-20q20 2 20 20q-2 14-20 14q-18 0-20-14z');P(c,'#f6e2bb','M28-30q18-4 20 4q-4 10-14 8q-8-4-6-12z',2);P(c,'#fff','M32-22l3 16l4-15zM42-22l2 14l4-15z',2);P(c,'#e0973f','M14-50l0-12l10 8zM38-54l8-9l2 12z',2);E(c,INK,34,-38,2.5,3,0);limb(c,'#e0973f',5,-28,-22,-42,-34)},
 ptero(c){P(c,'#5b8f9c','M-6-34q-30-30-50-12q14 2 14 12q12-6 16 6q10-4 22 4z');P(c,'#76abb8','M4-34q14-34 38-24q-10 6-8 16q-10-2-12 10z');P(c,'#5b8f9c','M-14-14q-2-20 14-24q16 0 16 14q-2 14-16 16q-10 0-14-6z');P(c,'#76abb8','M8-40q2-14 16-14q6 2 26 12q-18 4-26 10q-14 2-16-8z');P(c,'#d8633a','M10-48q-14-6-20-18q18 0 26 12z',2);E(c,INK,24,-45,2.5,2.5,0);limb(c,'#d8a24a',3,-2,-10,-4,-2,4,-2)}});
function hairD(c,k,col,hat){const L=shade(col,.25);if(k>6)k=[2,3,6][k-7];if(hat&&(k===1||k===5))k=2;if(hat&&k===4)return;
 if(k===1){P(c,col,'M-28-100q-13-8-8-22q-3-14 9-18l-3-13l15 6l8-14l8 12l15-7l-3 14q14 4 13 22l-9-6l-7 8l-8-9l-9 9l-8-8l-7 14z');P(c,L,'M-14-138l8 3l6-8l2 8l-10 6z',0)}
 if(k===2){P(c,col,'M-28-96q-8-42 27-45q35 0 31 37l-10-14l-9 9l-8-10l-10 12l-9-7z');P(c,L,'M-16-130q10-8 22-6q-12 2-18 10z',0)}
 if(k===3){P(c,col,'M-18-134q-34-8-36 34q10-9 17-3q-2-16 23-17z');E(c,'#d81b60',-21,-129,5);P(c,col,'M-28-106q-2-34 29-35q29 1 28 30q-20-1-26-12q-10 15-31 17z')}
 if(k===4){P(c,col,'M-14-130q-14-20-3-34l7 9l5-15l9 12l11-10q6 22-7 38z');P(c,L,'M-6-138q-4-8 0-14l5 6z',0)}
 if(k===5){for(const p of[[-26,-108],[28,-114],[-24,-124],[24,-128],[-12,-136],[12,-138],[0,-128],[0,-142]])E(c,col,p[0],p[1],11,11,2.5);E(c,L,-3,-144,4,3,0)}
 if(k===6){for(const s of[-1,1]){for(let i=0;i<4;i++)E(c,col,s*(29+i),-104+i*11,7,7,2.5);E(c,'#d81b60',s*32,-61,4,4,2)}P(c,col,'M-28-106q-2-34 28-35q30 1 29 33q-22-4-29-18q-8 16-28 20z')}}
function hat(c,k,col){const d=shade(col,-.3);
 if(k==='ala'){E(c,col,0,-2,38,8);P(c,col,'M-19-4q0-26 19-26t19 26z');P(c,d,'M-19-10h38v6h-38z',2)}
 if(k==='olla'){P(c,IRON,'M-24 4v-26q0-6 24-6t24 6v26z');limb(c,col,4,24,-12,40,-16);P(c,shade(IRON,.45),'M-18-20h5v18h-5z',0)}
 if(k==='lana'){P(c,col,'M-23 2q0-32 23-32t23 32z');P(c,d,'M-25-4h50v10h-50z');E(c,'#fff',0,-32,8)}
 if(k==='corona'){P(c,'#f2c230','M-22 2l-4-28l13 12l13-18l13 18l13-12l-4 28z');E(c,col,0,-7,5,5,2)}
 if(k==='vincha'){P(c,col,'M-27 6h54v9h-54z');P(c,col,'M-26 8l-16-5l4 9l-7 7l20-2z')}
 if(k==='craneo'){P(c,'#efe4c6','M-26 14v-20q0-26 26-26t26 26v20l-12-6h-28z');for(const s of[-1,1])P(c,'#d9c79c',`M${s*22}-14q${s*24}-2 ${s*22}-30q${s*4} 14 ${-s*24} 14z`);E(c,INK,-8,-6,5,6,0);E(c,INK,10,-6,5,6,0)}
 if(k==='yelmo'){P(c,IRON,'M-28 24v-24q0-28 28-28t28 28v24l-9-3v-14h-38v14z');P(c,d,'M-28-4h56v7h-56z',2);P(c,col,'M-4-26q-8-20-26-14q4 12 18 18z');P(c,shade(IRON,.5),'M-20-10q2-10 12-13q-6 7-7 13z',0)}
 if(k==='plumas'){[-34,-17,0,17,34].forEach((a,i)=>{c.save();c.rotate(a*Math.PI/180);P(c,i%2?col:shade(col,.45),'M0 0q-11-24 0-44q11 20 0 44z');c.restore()});P(c,d,'M-23-4h46v9h-46z')}}
function garment(c,k,col){const L=shade(col,.55),D=shade(col,-.35);
 const V='M-20-88h40q11 14 7 30q-3 14-11 22h-32q-8-8-11-22q-4-16 7-30z';
 if(k==='poncho'){P(c,col,'M-19-90h38l16 48l-12-3l-11 9l-12-8l-12 8l-11-9l-12 3z');P(c,L,'M-28-64h56l3 8h-62z',0);P(c,D,'M-31-54h62l2 5h-66z',0)}
 if(k==='chaleco'){P(c,col,'M-20-88h12l8 26v26h-16q-8-8-11-22q-4-16 7-30z');P(c,D,'M20-88h-12l-8 26v26h16q8-8 11-22q4-16-7-30z');E(c,'#ffd447',-5,-52,3,3,1)}
 if(k==='overol'){P(c,col,'M-14-76h28v14h13q-2 16-11 26h-32q-9-10-11-26h13z');limb(c,D,3,-12,-76,-17,-88);limb(c,D,3,12,-76,17,-88);P(c,L,'M-8-60h16v11h-16z',2)}
 if(k==='tapas'){P(c,D,V);[[-11,-75],[11,-75],[0,-56],[-16,-52],[16,-52]].forEach(p=>{E(c,IRON,p[0],p[1],11);E(c,col,p[0],p[1],3,3,1)})}
 if(k==='pieles'){P(c,col,'M-22-88l34-4l18 30l2 28l-8-5l-6 8l-7-7l-7 8l-7-8l-7 7l-6-8l-7 5l2-30z');P(c,L,'M-22-88l34-4l5 10l-9 5l-6-4l-7 6l-7-4l-8 4z')}
 if(k==='huesos'){P(c,D,V);for(let i=0;i<4;i++)limb(c,'#f1e7cc',5,-21,-78+i*11,21,-78+i*11);limb(c,'#f1e7cc',6,0,-84,0,-40)}
 if(k==='laminas'){P(c,D,V);for(let i=0;i<4;i++)P(c,i%2?col:shade(col,.2),`M${-24-(i>1?3:i*2)} ${-82+i*12}h${48+(i>1?6:i*4)}l-3 12h${-42-(i>1?6:i*4)}z`,2.5);for(const s of[-1,1])P(c,L,`M${s*14}-92q${s*24}-2 ${s*24} 20l${-s*20}-3z`);E(c,'#e5b32c',0,-72,5,5,2)}
 if(k==='acolchado'){P(c,col,V);P(c,0,'M-24-74l22-13M-28-58l40-28M-24-44l48-34M-10-37l38-27M24-74l-22-13M28-58l-40-28M24-44l-48-34M10-37l-38-27',2);P(c,D,'M-28-50h56v8h-56z');P(c,'#e5b32c','M-6-52h12v12h-12z',2)}
 if(k==='tunica'){P(c,col,'M-20-88h40q13 26 13 62h-66q0-36 13-62z');[[-10,-74],[9,-66],[-14,-50],[4,-46],[19,-40],[-20,-34]].forEach(p=>E(c,L,p[0],p[1],4,4,0))}}
function boot(c,x,y,g,clay){const col=g?COLS[g.c]:shade(clay,-.2);P(c,g&&g.k==='zuecos'?WOOD:col,`M${x-9} ${y-(g&&g.k==='botas'?18:9)}h14v${g&&g.k==='botas'?8:0}q14 1 13 10h-27z`);if(g&&g.k==='peludas'){P(c,col,`M${x-11} ${y-6}l2-20h15l3 20l-4 4l-4-4l-4 4l-4-4z`)}if(g&&g.k==='grebas'){P(c,IRON,`M${x-9} ${y-9}v-17q8-5 15 0v17z`);P(c,col,`M${x-9} ${y-18}h15v4h-15z`,2)}if(g&&g.k==='zuecos')E(c,col,x+7,y-5,3,3,1);if(g&&g.k==='patines'){E(c,'#fff',x-4,y+3,4);E(c,'#fff',x+11,y+3,4)}}
function hand(c,x,y,g,clay){E(c,g?COLS[g.c]:clay,x,y,g&&g.k==='guantes'?11:9);if(g&&g.k==='munequeras')P(c,'#fff',`M${x-10} ${y-3}l-7-3l5 7z`,2);if(g&&g.k==='guanteletes'){P(c,IRON,`M${x-11} ${y-9}h17l5 9l-5 9h-17z`);P(c,0,`M${x-3} ${y-9}v18`,2)}if(g&&g.k==='vendas')P(c,0,`M${x-7} ${y-2}h14M${x-6} ${y+3}h12`,2)}
function headD(c,t,clay,o){const D=shade(clay,-.28),jw=[24,28,23,26,22][t],hc=o.hc,d=`M-24-118q0-20 24-20t25 20q3 12 0 20q-3 14-${jw} 14t-${jw}-12q-4-10-${50-2*jw+1}-22z`;
 E(c,clay,-20,-108,6,9);const p=P(c,clay,'M-25-114q0-24 25-24t26 24l2 16q-2 '+(jw-10)+'-26 '+(jw-10)+'t-26-'+(jw-10)+'z');c.save();c.clip(p);c.fillStyle=D;c.beginPath();c.ellipse(-28,-100,18,46,.15,0,7);c.fill();
 if(o.paint===1){c.fillStyle='#d81b60';for(const y of[-103,-97])c.fillRect(-16,y,9,3)}if(o.paint===2){c.fillStyle='#17676b';c.fillRect(-40,-120,80,15)}if(o.paint===3)for(const q of[[-14,-100],[-8,-95],[22,-98]])E(c,'#fff',q[0],q[1],2.5,2.5,0);c.restore();
 if(o.beard&&o.beard!==3){P(c,hc,`M-20-102q2 12 14 8q8-6 22 0l10-6q2 20-10 ${o.beard===1?26:44}q-6 6-12 0q-24-14-24-${o.beard===1?28:46}z`)}
 if(o.hurt)P(c,0,'M-3-113l8 6m0-6l-8 6M14-113l8 6m0-6l-8 6',3);else{for(const x of[2,19]){E(c,'#fff',x,-109,5,5,2);E(c,INK,x+1.5,-108.5,2.4,2.8,0)}}
 P(c,hc,'M-9-114q8-8 17-3q9-5 19 2l-1 5q-9-5-18-1q-9-4-16 1z',2);P(c,clay,t===2?'M9-108q14 6 10 14q-8 5-14-1z':'M9-107q10 5 7 10q-7 4-11 0z',2);P(c,0,'M2-90q8-4 16 0',3);P(c,'#fff','M4-91l2-5l2 5z',1);if(o.beard===3)P(c,hc,'M10-94q-14-2-18 8q12 2 18-3q8 5 18 2q-4-9-18-7z',2)}
function drawF(c,f,p,time){ // origen en los pies, mira a la derecha
 const clay=CLAYS[f.clay],D=shade(clay,-.25),g=f.gear,bob=calm||p.down?0:Math.sin(time/260+(p.ph||0))*2,st=p.run*Math.sin(time/45)*15;
 c.save();c.rotate(-p.down*1.45);c.translate(0,-(p.jump||0));c.rotate((p.lean||0));
 const sw=p.swing,rot=sw<.4?.4-sw/.4*1.6:-1.2+(sw-.4)/.6*3,arm=sw<.4?.25-sw/.4*2.2:-1.95+(sw-.4)/.6*2.3;
 limb(c,D,11,-20,-78+bob,-32,-62+bob,-22,-50+bob);hand(c,-22,-50+bob,g.manos,D);if(g.escudo){c.save();c.translate(-31,-54+bob);shield(c,g.escudo.k,COLS[g.escudo.c]);c.restore()}
 limb(c,D,13,-10,-40,-13+st,-8);boot(c,-13+st,0-Math.max(0,st)*.3,g.pies,clay);
 limb(c,clay,13,10,-40,13-st,-8);boot(c,13-st,0-Math.max(0,-st)*.3,g.pies,clay);
 c.save();c.translate(0,bob);if(f.cape)P(c,COLS[f.cape-1],'M-14-90q-22 34-28 74q12 8 26 2l14-70z');
 const tr='M-18-90h36q13 14 9 32q-3 14-12 22h-30q-9-8-12-22q-4-18 9-32z',q=P(c,clay,tr);c.save();c.clip(q);c.fillStyle=D;c.beginPath();c.ellipse(-26,-60,18,40,0,0,7);c.fill();c.restore();P(c,0,tr);
 if(g.torso)garment(c,g.torso.k,COLS[g.torso.c]);
 headD(c,f.head,clay,{hat:g.cabeza&&g.cabeza.k!=='vincha',hair:f.hair,beard:f.beard,hc:HCOL[f.hairC||0],paint:f.paint,hurt:p.hurt>0||p.down>.3});
 if(f.hair)hairD(c,f.hair,HCOL[f.hairC||0],g.cabeza&&g.cabeza.k!=='vincha');
 if(g.cabeza){c.save();c.translate(0,-133);hat(c,g.cabeza.k,COLS[g.cabeza.c]);c.restore()}
 const hx=20+Math.cos(arm)*30,hy=-76+Math.sin(arm)*30;
 if(g.arma&&!p.noW){c.save();c.translate(hx,hy);c.rotate(rot);WD[g.arma.k](c,COLS[g.arma.c]);c.restore()}
 limb(c,clay,11,20,-78,hx,hy);hand(c,hx,hy,g.manos,clay);
 c.restore();c.restore()}
function icon(cv,t){if((KCL[t.k]||t.s==='alas')&&clase3D())return RET.icono(cv,t);if(on3())return D3.icon(cv,t);const c=cv.getContext('2d');cv.width=cv.height=128;c.scale(2,2);const col=COLS[t.c];
 if(t.s==='arma'){c.translate(18,50);c.scale(.5,.5);c.rotate(.6);WD[t.k](c,col)}
 else if(t.s==='escudo'){c.translate(32,33);shield(c,t.k,col)}
 else if(t.s==='cabeza'){c.translate(32,44);c.scale(.75,.75);hat(c,t.k,col)}
 else if(t.s==='torso'){c.translate(32,85);c.scale(.85,.85);garment(c,t.k,col)}
 else if(t.s==='manos'){c.scale(1.5,1.5);hand(c,14,23,t,'#c96a3f');hand(c,29,19,t,'#c96a3f')}
 else{c.scale(1.05,1.05);boot(c,14,34,t,'#c96a3f');boot(c,32,44,t,'#c96a3f')}}
const petIcon=(cv,k,off)=>{if(on3())return D3.petIcon(cv,k);const c=cv.getContext('2d');cv.width=cv.height=240;c.scale(2,2);c.translate(58,98);c.scale(1.05,1.05);if(off)c.filter='brightness(0) opacity(.45)';PD[k](c)};
// Iconos propios de habilidades: medallones de barro con un trazo claro
const IC={cabezazo:'M10 25a9 9 0 1 1 13 0zM28 12l5-4M29 18h6',tejas:'M9 12q5-4 10 0M21 17q5-4 10 0M10 24q5-4 10 0M22 30q4-4 9 0',fresco:'M20 8q-11 13-8 19q8 9 16 0q3-6-8-19M20 19v8M16 23h8',pisoton:'M16 8v13h10q3 4 0 6H14V8zM9 32h22M9 26l-2 3',brasa:'M20 32q-12-6-5-15q2 4 4 3q-2-8 5-13q-1 7 4 11q5 10-8 14',remolino:'M20 20q4-3 5 2q-2 7-9 5q-7-5-2-13q8-7 16 0q5 9-2 17',endurecer:'M20 8l11 4q1 14-11 20q-12-6-11-20zM20 14v12',pregon:'M9 17v7h5l12 6V11l-12 6zM30 16q3 4 0 9',lanzar:'M9 31l17-17M20 10l11-1l-1 11zM9 21l5-5M18 32l5-5',abejas:'M13 9h8l4 7l-4 7h-8l-4-7zM25 23l6 1l2 5l-3 4h-6l-2-5z',boleada:'M20 20L11 11M20 20l10-8M20 20v9M11 11h.1M30 12h.1M20 31h.1',manotazo:'M13 30V17M17 28V11M21 28V10M25 28V13M29 24v-6M13 30q8 5 16-6',petardo:'M12 18q-4 13 8 14q12-1 8-14zM15 14h10M20 14q0-6 6-5M29 7l3-2M30 11h4',polvo:'M9 27q-2-7 5-7q1-8 9-6q7 0 6 7q5 1 3 6zM12 32h6M23 32h6',silbido:'M9 17h16v5a7 7 0 1 1-14 0zM25 17h7M20 9v3M27 9l-1 3',muneca:'M14 9v10l-3 5v8h16v-8l-3-5V9M11 24h16',madruga:'M11 26a9 9 0 0 1 18 0M7 30h26M20 8v5M8 14l3 3M32 14l-3 3',amigo:'M20 31q-9 0-7-6q3-6 7-6t7 6q2 6-7 6M11 18h.1M17 12h.1M24 12h.1M30 18h.1',escudero:'M20 9a11 11 0 1 0 .1 0M20 16a4 4 0 1 0 .1 0',terco:'M10 12l7 4M30 12l-7 4M12 30q8-7 16 0M14 21h.1M26 21h.1',manotas:'M9 22l8-8l6 5l8-9M24 10h7v7M10 30h18',cocida:'M9 11h22v18H9zM9 17h22M9 23h22M17 11v6M24 17v6M16 23v6',ligeros:'M12 9v14q12 0 17 7H12zM7 15h2M5 21h4',racha:'M10 10l7 10l-7 10M18 10l7 10l-7 10M26 10l6 10l-6 10',rebote:'M30 12H16q-7 0-7 7t7 7h13M24 21l6 5l-6 5',chispa:'M22 7l-10 15h8l-3 11l12-16h-8z',absorber:'M20 8q-12 14-8 19q8 9 16 0q4-5-8-19M14 23q6-4 12 0',ojo:'M7 20q13-15 26 0q-13 15-26 0M20 17a3 3 0 1 0 .1 0',mordisco:'M9 14q11 8 22 0M12 16v5M17 18v5M23 18v5M28 16v5M11 29q9-6 18 0',rugido:'M10 20q6-10 12-8v16q-6 2-12-8zM27 14q3 6 0 12M31 11q5 9 0 18',avalancha:'M10 11l6 8M20 8v12M30 11l-6 8M10 31h20M14 25l6 5l6-5',espinas:'M20 8l3 8l8-3l-4 7l6 5l-8 1l-1 8l-4-6l-5 6v-8l-8-1l6-5l-4-7l8 3z',sangre:'M20 7q-9 12-7 18q7 9 14 0q2-6-7-18M16 22l8 4M24 19l-8 5',bolsillo:'M10 12h20v11q-10 14-20 0zM10 17h20M20 21v5'};
const icoSK=k=>`<svg class="ic" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1q18 0 19 18q0 19-19 20Q1 38 1 20Q2 2 20 1z" fill="${SK[k].cd?'#d81b60':'#17676b'}"/><path d="${IC[k]}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
