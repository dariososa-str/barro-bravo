'use strict';
// ---------- Sonido ----------
let ac;function snd(f,d=.08,type='triangle',v=.12,to=f*.6){if(S.mute||!audio())return;try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(sfxG);o.start(t);o.stop(t+d)}catch(e){}}
// ---------- Música y sonido: la música vive en musica.js como un bucle continuo ----------
let MU=null,musG=null,sfxG=null,nb=null;try{if(window.makeMusic)MU=makeMusic()}catch(e){}
function audio(){if(!ac)try{ac=new AudioContext();musG=ac.createGain();sfxG=ac.createGain();musG.gain.value=0;musG.connect(ac.destination);sfxG.connect(ac.destination)}catch(e){ac=null;return false}if(ac.state!=='running'&&!document.hidden)ac.resume();return true}
function vol(){if(!ac)return;musG.gain.setTargetAtTime(S.music&&!S.mute?S.vm/100:0,ac.currentTime,.08);sfxG.gain.setTargetAtTime(S.mute?0:S.vs/80,ac.currentTime,.02)}
function music(){if(!audio())return;if(MU)MU.start(ac,musG).catch(()=>{MU=null});vol()}
function noise(f,d,v,type='lowpass',at=.004){if(S.mute||!ac)return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=rnd()*2-1}const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=nb;b.type=type;b.frequency.value=f;b.Q.value=type==='bandpass'?.7:1;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(sfxG);s.start(t,rnd()*.3);s.stop(t+d)}
const thud=(w,cr)=>noise(w>1.2?320:w>.9?620:1500,w>1.2?.22:.12,cr?.5:.3),cheer=v=>noise(950,1.1,v,'bandpass',.25);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
for(const t of['pointerdown','keydown'])addEventListener(t,()=>music());
