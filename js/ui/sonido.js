'use strict';
// ---------- Sonido ----------
let ac;function snd(f,d=.08,type='triangle',v=.12,to=f*.6){if(S.mute||!audio())return;try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(sfxG);o.start(t);o.stop(t+d)}catch(e){}}
// ---------- Música y sonido: la música vive en musica.js como un bucle continuo ----------
let MU=null,musG=null,sfxG=null,nb=null;try{if(window.makeMusic)MU=makeMusic()}catch(e){}
function audio(){if(!ac)try{ac=new AudioContext();musG=ac.createGain();sfxG=ac.createGain();musG.gain.value=0;musG.connect(ac.destination);{const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.attack.value=.002;c.release.value=.16;sfxG.connect(c).connect(ac.destination)}}catch(e){ac=null;return false}if(ac.state!=='running'&&!document.hidden)ac.resume();return true}
function vol(){if(!ac)return;musG.gain.setTargetAtTime(S.music&&!S.mute?S.vm/100:0,ac.currentTime,.08);sfxG.gain.setTargetAtTime(S.mute?0:S.vs/80,ac.currentTime,.02)}
function music(){if(!audio())return;if(MU)MU.start(ac,musG).catch(()=>{MU=null});vol()}
function noise(f,d,v,type='lowpass',at=.004){if(S.mute||!ac)return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=rnd()*2-1}const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=nb;b.type=type;b.frequency.value=f;b.Q.value=type==='bandpass'?.7:1;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(sfxG);s.start(t,rnd()*.3);s.stop(t+d)}
const thud=(w,cr)=>noise(w>1.2?320:w>.9?620:1500,w>1.2?.22:.12,cr?.5:.3),cheer=v=>noise(950,1.1,v,'bandpass',.25);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
for(const t of['pointerdown','keydown'])addEventListener(t,()=>music());
// ---------- Sonidos de sonidos.js: se fabrican de a poco al cargar, y suenan según la distancia y el lado ----------
const sonB={},sonT={};let sonN=0,sonQ=0;
{const l=Object.keys(SON).sort((a,b)=>b.startsWith('l_')-a.startsWith('l_')),sig=()=>{const k=l.shift();if(!k)return;if(!sonB[k])sonB[k]=sonHace(k);setTimeout(sig,25)};setTimeout(sig,300)}
function sonBuf(k){let b=sonB[k]||(sonB[k]=sonHace(k));if(b instanceof Float32Array){const q=ac.createBuffer(1,b.length,SONR);q.copyToChannel(b,0);b=sonB[k]=q}return b}
// v: volumen, p: tono, en: demora en segundos. Sin x ni z suena en el centro
function son(k,x,z,v=1,p=1,en=0){if(S.mute||!SON[k]||!audio()||ac.state!=='running'||sonN>26)return;const t=ac.currentTime+en;if(t-(sonT[k]||-1)<.05)return;
 let pan=0;if(x!==undefined&&CU){const dx=x-CU.h.x,d=Math.hypot(dx,z-CU.h.z);if(d>30)return;v/=1+(d/9)*(d/9);pan=Math.max(-.7,Math.min(.7,dx/14))}
 sonT[k]=t;try{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=sonBuf(k);s.playbackRate.value=p*(.94+Math.random()*.12);g.gain.value=v*SON[k][0]*.62;let o=s.connect(g);if(pan&&ac.createStereoPanner){const q=ac.createStereoPanner();q.pan.value=pan;o=o.connect(q)}o.connect(sfxG);sonN++;s.onended=()=>sonN--;s.start(t)}catch(e){}}
// Voz de una criatura: q queja, m muerte. Las grandes suenan más graves
const sonTono=k=>Math.max(.5,Math.min(1.45,Math.pow(.52/BICHO[k].r,.55)));
function sonBicho(q,k,x,z){if(!BICHO[k])return;const t=performance.now();if(q==='q'){if(t-sonQ<150)return;sonQ=t}son(q+'_'+SONF[k],x,z,1,sonTono(k));if(q==='m'&&(BICHO[k].boss||BICHO[k].sub))son('rugido',x,z,1,sonTono(k)*1.15)}
// ---------- Ambiente: viento, agua, lava y cueva de fondo; aves e insectos sueltos ----------
const amb={};let ambT=0,ambS=3000;
const ambVa=(k,v)=>{if(!amb[k]){if(v<.004)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=sonBuf(k);s.loop=true;g.gain.value=0;s.connect(g).connect(sfxG);s.start();amb[k]=g}amb[k].gain.setTargetAtTime(v,ac.currentTime,.7)};
const AMBV=[.05,.06,.035,.13,.11,.05,.05,.04,.1,.09],AMBD=[['pajaro','pajaro2','pajaro'],['pajaro2','pajaro','crujido'],['rana','rana','crujido'],['cuervo'],['cuervo','grillo'],['brasa','brasa','crujido'],['pajaro2','rana','pajaro','pajaro2'],['buho','grillo'],['cuervo','buho','crujido'],['pajaro','pajaro','crujido']],AMBN=[['grillo','grillo','buho'],['buho','grillo','crujido'],['rana','grillo'],['buho'],['grillo'],['brasa','crujido'],['rana','grillo','buho'],['buho','grillo'],['cuervo','buho','crujido'],['grillo','grillo']];
function ambiente(C,raw){ambT+=raw;if(ambT<350)return;const p=ambT;ambT=0;if(S.mute||!ac||ac.state!=='running')return;const h=C.h,b=C.campo?C.bio[ctile(h.z)*C.n+ctile(h.x)]||0:-1,cie=C.tema&&C.tema.k,noche=C.campo&&(b===7||C.dia>.62&&C.dia<.98);let a=0,l=0;
 if(C.agu){const X=ctile(h.x),Z=ctile(h.z);for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const q=C.agu[(Z+j)*C.n+X+i];if(q){const f=1/(1+(i*i+j*j)*.14);if(q>2)l=Math.max(l,f);else a=Math.max(a,f)}}}
 ambVa('l_viento',b<0?0:AMBV[b]*(h.vuela?2:1));ambVa('l_cueva',b<0?.1:0);ambVa('l_agua',a*.075);ambVa('l_lava',l*.2);
 if((ambS-=p)<0){ambS=2200+Math.random()*5200;if(C.R.some(r=>r.live))return;const L=b<0?['gota','gota','crujido']:(noche?AMBN:AMBD)[b],u=Math.random()*6.28,d=5+Math.random()*8;son(L[Math.floor(Math.random()*L.length)],h.x+Math.sin(u)*d,h.z+Math.cos(u)*d,1.3,.9+Math.random()*.25)}}
