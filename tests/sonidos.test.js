'use strict';
const test=require('node:test'),A=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),{cargar}=require('./cargar');
const G=cargar(),X=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','js','sonidos.js'),'utf8')+';({SON,SONF,SONH,SONE,SONR,sonHace})',{Math,Float32Array,Object});
test('sonidos: todas las criaturas, clases y hechizos tienen el suyo',()=>{
 for(const k in G.BICHO){A.ok(X.SONF[k],k);A.ok(X.SON['q_'+X.SONF[k]]&&X.SON['m_'+X.SONF[k]],k)}
 for(const k in G.HECH)A.ok(X.SON[X.SONH[k]],k);for(const k in X.SONE)A.ok(X.SON[X.SONE[k]],k);for(const c in G.CLASE)A.ok(X.SON['zas_'+c]&&X.SON['pega_'+c],c)});
test('sonidos: se oyen, no se rompen y terminan sin chasquido',()=>{
 for(const k in X.SON){const b=X.sonHace(k);let m=0,e=0;for(const y of b){A.ok(Number.isFinite(y),k);m=Math.max(m,Math.abs(y));e+=y*y}A.ok(m>.99&&m<=1.0001,k);A.ok(Math.sqrt(e/b.length)>.04,k);A.ok(b.length<X.SONR*6,k);
  if(k.startsWith('l_')){let s=0;for(let i=1;i<b.length;i++)s=Math.max(s,Math.abs(b[i]-b[i-1]));A.ok(Math.abs(b[0]-b[b.length-1])<=s,k+' bucle')}else A.ok(Math.abs(b[b.length-1])<.05,k)}});
test('sonidos: los nombres que usa el juego existen',()=>{
 const d=path.join(__dirname,'..','js','ui'),s=fs.readdirSync(d).map(f=>fs.readFileSync(path.join(d,f),'utf8')).join('\n'),l=[...s.matchAll(/\bson\('([a-z_A-Z0-9]+)'[,)]/g)].map(m=>m[1]);A.ok(l.length>20);for(const k of l)A.ok(X.SON[k],k)});
