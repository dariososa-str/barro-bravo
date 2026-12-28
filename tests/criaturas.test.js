'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),{BICHO,ATAQ}=G,TODAS=Object.keys(BICHO),campo=(cl='guerrero',s=1)=>{G.setRnd(rng(s));const S=G.claseNueva(cl),C=G.praderaNueva(S);C.mon=[];C.R.forEach(r=>{r.m=null;r.pob=true;r.done=true});return[S,C]};
const libre=C=>{const r=C.R.find(r=>r.k==='jefe');return[r.x,r.z]};

test('criaturas: 40 clases o más, con datos completos y repartidas en los seis biomas',()=>{
 A.ok(TODAS.length>=40);for(const k of TODAS){const B=BICHO[k];A.match(k,/^[a-z]{3,13}$/);A.ok(B.n&&B.t&&B.col.length>1&&B.hp>0&&B.atk>0&&(B.v>0||B.quieto)&&B.r>0&&B.cd>0,k);for(const q of[...(B.at||[]),...(B.fases||[]).flat()])A.ok(ATAQ[q],`${k}: ${q}`);if(B.parte)A.ok(BICHO[B.parte[0]])}
 for(let b=0;b<10;b++){const l=G.criaDe(b);A.ok(l.length>=6,`bioma ${b}: ${l.length}`);A.ok(b===0||l.some(([k])=>BICHO[k].big))}
 A.ok(new Set(TODAS.flatMap(k=>BICHO[k].at||[])).size>=12);for(const p of G.PRESA)A.ok(BICHO[p[0]].w)});
for(let P=0;P<4;P++)test(`criaturas: todas atacan, hacen daño y se quedan en piso libre (${P+1} de 4)`,()=>{
 for(const k of TODAS.filter((_,i)=>i%4===P))for(const s of[1,2]){const[S,C]=campo('guerrero',s),[x,z]=libre(C),h=C.h;h.x=x;h.z=z;h.f.dodge=0;h.f.block=0;const m=G.cuevaMon(C,k,x+3,z,1,false);m.max=m.hp=1e9;let dano=0;const h0=h.max;for(let i=0;i<30*24&&vivoAun(m);i++){h.hp=h0;h.sh=0;G.cuevaPaso(C,{},1/30);dano+=h0-h.hp;C.over=null;if(h.st==='caido')h.st='libre';A.ok(Number.isFinite(m.x+m.z+h.x),k);A.ok(m.hp<=0||m.st==='columna'||m.st==='dragon'||m.st==='espectro'||G.cuevaLibre(C,m.x,m.z,.2),`${k} en la pared`)}A.ok(dano>0||BICHO[k].mo==="huye",`${k} no hace daño`)}G.setRnd()});
const vivoAun=m=>m.hp>0;
test('criaturas: rasgos especiales',()=>{
 {const[S,C]=campo(),h=C.h,m=G.cuevaMon(C,'lodo',h.x+2,h.z,1,false);m.st='va';m.hp=1;G.cuevaPega(C,m,5);A.equal(C.mon.filter(o=>o.k==='babosa'&&o.hp>0).length,2)}
 {let r=0;for(let s=1;s<20;s++){const[S,C]=campo('guerrero',s),m=G.cuevaMon(C,'ahogado',C.h.x+2,C.h.z,1,false);m.st='va';m.hp=1;G.cuevaPega(C,m,9);if(m.hp>0){r++;m.st='va';m.hp=1;G.cuevaPega(C,m,9);A.ok(m.hp<=0)}}A.ok(r>4&&r<18)}
 {const[S,C]=campo(),h=C.h;h.f.dodge=0;const m=G.cuevaMon(C,'vibora',h.x+1,h.z,1,false);h.inv=0;G.cuevaDuele(C,5,m.x,m.z,{m});A.ok(h.slow>0)}
 {const[S,C]=campo(),h=C.h,[x,z]=libre(C);h.x=x;h.z=z;const m=G.cuevaMon(C,'gusano',x+5,z,1,false);m.st='va';m.t=0;let bajo=0;for(let i=0;i<300;i++){h.hp=h.max;G.cuevaPaso(C,{},1/30);C.over=null;if(m.st==='bajo'){bajo++;A.equal(G.cuevaPega(C,m,1),0)}}A.ok(bajo>10)}
 {const[S,C]=campo(),h=C.h,m=G.cuevaMon(C,'fatuo',h.x+1,h.z,1,false);m.st='va';m.cd=0;for(let i=0;i<120&&m.hp>0;i++){h.hp=h.max;G.cuevaPaso(C,{},1/30);C.over=null}A.ok(m.hp<=0)}G.setRnd()});
test('recursos y bestiario: caen por zona, se guardan y dan ventaja',()=>{
 const[S,C]=campo(),h=C.h;for(let i=0;i<60;i++){const m=G.cuevaMon(C,'jabali',h.x+1,h.z,1,false);m.st='va';m.hp=1;G.cuevaPega(C,m,9)}for(let i=0;i<200;i++)G.cuevaPaso(C,{},1/30);
 A.equal(S.bes.jabali,60);A.ok(S.rec.c0>8);A.ok(Object.keys(S.rec).every(k=>k[1]==='0'));A.equal(G.besRango(60),2);
 const D=G.clean(JSON.parse(JSON.stringify(S)));A.deepEqual({...D.bes},{...S.bes});A.deepEqual({...D.rec},{...S.rec});const v=JSON.parse(JSON.stringify(S));v.rec={c0:-4,zz:9,r1:'x'};v.bes={nadie:3};const w=G.clean(v);A.equal(Object.keys(w.rec).length+Object.keys(w.bes).length,0);
 const pega=n=>{G.setRnd(rng(5));S.bes.cabra=n;const m=G.cuevaMon(C,'cabra',h.x+1,h.z,1,false);m.st='va';m.hp=m.max=1e9;h.f.crit=0;G.setRnd(rng(9));return G.cuevaPega(C,m,1)};A.ok(pega(200)>pega(0)*1.1);G.setRnd()});
