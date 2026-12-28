'use strict';
// Servidor local mínimo para jugar o probar: npm start, y abrir http://localhost:8124
const http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2'};
http.createServer((q,r)=>{const p=path.normalize(path.join(root,decodeURIComponent(q.url.split('?')[0])));const f=p.endsWith(path.sep)?p+'index.html':p;if(!f.startsWith(root+path.sep)||f.includes(path.sep+'.git'))return r.writeHead(403).end();fs.readFile(f,(e,d)=>e?r.writeHead(404).end('No existe'):r.writeHead(200,{'content-type':(T[path.extname(f)]||'application/octet-stream')+';charset=utf-8','cache-control':'no-store'}).end(d))}).listen(8124,'127.0.0.1',()=>console.log('http://localhost:8124'));
