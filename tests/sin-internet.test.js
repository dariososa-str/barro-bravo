'use strict';
// El juego se abre sin conexión: nada de lo que carga viene de afuera y todo lo que pide existe
const test=require('node:test'),A=require('node:assert/strict'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),lee=f=>fs.readFileSync(path.join(R,f),'utf8');
const lista=d=>fs.readdirSync(path.join(R,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?lista(d+'/'+e.name):[d+'/'+e.name]);
test('sin internet: ningún archivo del juego pide algo de afuera',()=>{for(const f of['index.html',...lista('js'),...lista('css')])A.doesNotMatch(lee(f).replaceAll('http://www.w3.org/',''),/(?:https?:)?\/\/[a-z0-9-]+\.[a-z]{2,}/i,f)});
test('sin internet: existe cada archivo que piden la página y los estilos',()=>{const p=[...lee('index.html').matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]);A.ok(p.includes('lib/three.min.js')&&p.includes('css/fuentes.css'));for(const f of p)A.ok(fs.existsSync(path.join(R,f)),f);
 const u=[...lee('css/fuentes.css').matchAll(/url\(([^)]+)\)/g)].map(m=>m[1]);A.equal(u.length,4);for(const f of u)A.equal(fs.readFileSync(path.join(R,'css',f)).toString('latin1',0,4),'wOF2',f)});
test('sin internet: Three.js es la r128 original y las licencias están',()=>{A.equal(require('crypto').createHash('sha256').update(fs.readFileSync(path.join(R,'lib/three.min.js'))).digest('hex'),'9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2');for(const f of['three-LICENSE.txt','fuentes/LilitaOne-OFL.txt','fuentes/Nunito-OFL.txt'])A.ok(lee('lib/'+f).length>900,f)});
