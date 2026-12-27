'use strict';
const test=require('node:test'),A=require('node:assert/strict'),{cargar,rng}=require('./cargar');
const G=cargar(),K=Object.keys(G.RECETA),J=x=>JSON.parse(JSON.stringify(x));
const rico=(S,k)=>{const p=G.alaPide(k);S.his.e[p.j]=1;S.rec['c'+p.z]=p.c;S.rec['r'+p.z]=p.r;S.gold=p.oro};
test('alas: hay 16 recetas, una por diseño, con materiales de una zona y esencia de su jefe',()=>{
 A.deepEqual([...K].sort(),Object.keys(G.ALA).sort());for(const k of K){const p=G.alaPide(k);A.ok(p.c>=12&&p.r>=2&&p.oro>0,k);A.ok(G.JEFES[p.j]&&G.REC['c'+p.z]&&G.REC['r'+p.z]);A.ok(G.LUGAR.find(l=>l.id===G.JEFES[p.j].l).b.includes(p.z),k)}
 for(let j=0;j<7;j++)A.ok(K.some(k=>G.RECETA[k][0]===j),'jefe sin alas: '+j)});
test('alas: se fabrican solo con todo, gastan lo justo, quedan puestas y no se pierden',()=>{
 for(const k of K){const S=G.claseNueva('arquero');A.ok(!G.alaFabrica(S,k));for(const q of[0,1,2,3]){rico(S,k);const p=G.alaPide(k);if(q===0)S.his.e[p.j]=0;if(q===1)S.rec['c'+p.z]--;if(q===2)S.rec['r'+p.z]--;if(q===3)S.gold--;A.ok(!G.alaFabrica(S,k),k+q)}
  rico(S,k);const d0=G.hero(S).def;A.deepEqual([...G.alasListas(S)],K.filter(q=>G.alaLista(S,q)));A.ok(G.alaFabrica(S,k));A.equal(S.gold,0);A.equal(S.gear.alas.k,k);A.ok(G.hero(S).def>d0);for(const m in G.ALA[k][1])A.ok(G.hero(S).M[m]>=G.ALA[k][1][m]-1e-9);
  rico(S,k);A.ok(!G.alaFabrica(S,k),'dos veces');A.ok(G.alaPone(S,null));A.ok(!S.gear.alas);A.ok(G.alaPone(S,k));G.wearBest(S);A.equal(S.gear.alas.k,k);
  const D=G.clean(J(S));A.deepEqual(J(D.ala),J(S.ala));A.equal(D.gear.alas.k,k)}A.ok(!G.alaPone(G.claseNueva('mago'),'fenix'))});
test('alas: datos rotos, y la tejedora está en un lugar accesible de la aldea',()=>{
 const S=J(G.claseNueva('mago'));S.ala={fenix:5,nada:1,hoja:-2};const D=G.clean(S);A.deepEqual(J(D.ala),{fenix:1});delete S.ala;A.deepEqual(J(G.clean(S).ala),{});
 for(let s=1;s<6;s++){G.setRnd(rng(s));const S=G.claseNueva('mago'),C=G.praderaNueva(S),p=C.props.find(p=>p.id==='alma');A.ok(p);A.ok(G.alaCerca(C));A.ok([[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]].some(([x,z])=>G.cuevaLibre(C,p.x+x,p.z+z,.45)));A.equal(C.marca.alma,null);rico(S,'hada');A.equal(G.praderaNueva(S).marca.alma,'listo')}G.setRnd()});
