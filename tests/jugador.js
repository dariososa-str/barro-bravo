'use strict';
// Un jugador simulado: equipa, mejora, reparte talentos y pelea como lo haría una persona atenta.
module.exports=function(G,{clan='colmillo',tino=.55,exp=true,manual=false}={}){
 const S=G.newState();S.shop=[];G.stock(S);G.fillMis(S);const log={fights:0,secs:0,lost:0,first:{},runs:0,fin:0,turns:0,stuck:0,ascAt:[]};
 function cuidar(){
  while(S.pend){const c=G.choices(S);c.sort((a,b)=>v(b)-v(a));G.take(S,c[0])}
  if(S.lvl>=G.CLANLV&&!S.clan)S.clan=clan;
  while(S.clan&&G.talLeft(S)>0){const o=[];for(const c in G.CLAN)for(const x of G.CLAN[c].t)if(!G.talWhy(S,c,x.k))o.push([(c===S.clan?10:0)+x.t+Math.random(),c,x.k]);if(!o.length)break;o.sort((a,b)=>b[0]-a[0]);G.learnTal(S,o[0][1],o[0][2])}
  while(S.eggs)G.hatch(S);const p=Object.keys(S.pets).sort((a,b)=>S.pets[b].l*2+S.pets[b].r*9-S.pets[a].l*2-S.pets[a].r*9)[0];if(p)S.pet=p;
  for(const k in S.pets){while(G.rankPet(S,k));if(S.pets[k].l>=G.EVOLV[0]&&!S.pets[k].sp)G.evolvePet(S,k,Object.keys(G.PETS[k].sp)[0])}
  if(!Object.keys(S.pets).length&&S.gold>400){S.gold-=150;G.addPet(S,'carpincho')}
  for(let i=0;i<3;i++)G.claim(S,i);G.takeGift(S);while(G.openChest(S));G.checkAch(S);
  for(const k of['fuerza','vida','furia','sabio','avaro'])while((S.tot[k]||0)<G.TOTMAX&&S.bones>=G.totCost(S.tot[k]||0)&&(S.tot[k]||0)<=Math.min(...['fuerza','vida'].map(k=>S.tot[k]||0))+0){S.bones-=G.totCost(S.tot[k]||0);S.tot[k]=(S.tot[k]||0)+1}
  G.wearBest(S);
  for(const t of S.shop.slice())if(S.gold>G.bprice(t)*1.2&&G.ipow(t)>(S.gear[t.s]?G.ipow(S.gear[t.s])*1.15:0)){S.gold-=G.bprice(t);S.shop.splice(S.shop.indexOf(t),1);S.bag.push(t);G.wearBest(S)}
  for(let n=0;n<40;n++){const t=Object.values(S.gear).filter(t=>G.canUp(S,t)).sort((a,b)=>a.l-b.l)[0];if(!t)break;S.gold-=G.upCost(t);t.l++}
  for(const r of[1,2,3]){const b=S.bag.filter(t=>t.r===r&&!t.f);if(b.length>=3)G.forge(S,b.slice(0,3).map(t=>t.i))}
  if(S.bag.length>S.cap-8)S.bag=S.bag.filter(t=>t.r>2||(S.gold+=G.isell(t),0));
  const k=Object.keys(G.STAT).sort((a,b)=>(S.gym[a]||0)-(S.gym[b]||0))[0];if(S.gold>G.gymCost(S,k)*3){S.gold-=G.gymCost(S,k);S.gym[k]=(S.gym[k]||0)+1;S[k]+=2}}
 const v=c=>c.k?(S.eq.includes(c.k)?5:G.SK[c.k].cd&&S.eq.length<4?6:3)+Math.random():3.5+Math.random();
 function pelear(h,e,eff){h.tino=tino;h.ai=true;if(eff)G.applyEff([h,e],eff);const w=G.simulate([h,e]);log.fights++;const n=Math.ceil(h.n+e.n);log.turns+=n;log.secs+=n*1.1+4;if(!w)log.lost++;h.win=w;for(const m of S.mis)if(['skill','crit','ulti','elem','reac','perf','pet'].includes(m.k))m.p=Math.min(m.g,m.p+2);return w}
 let pasos=0;function paso(){if(pasos++%2===0||S.pend)cuidar();if(S.enc!==null){const E=G.ENC[S.enc];S.enc=null;const o=E.o.find(o=>o[2](S,S.floor));if(o)o[3](S,S.floor)}
  if(exp&&S.best>=G.RUNMIN&&log.fights-(log.lastRun||0)>22&&!S.run){log.lastRun=log.fights;return viaje(Math.max(0,S.dan-1))}
  const f=S.floor,e=G.enemy(f,{wild:S.wild,oath:S.oath}),h=G.hero(S),w=pelear(h,e,G.effOf(f)),o=G.reward(S,w,f,e.elite);if(w&&o.record&&!log.first[f+1])log.first[f+1]=[log.fights,Math.round(log.secs/60)];return w}
 function viaje(dan=0){const regs=G.runRegs(S),i=regs[regs.length-1];const mz=G.REG.map((_,i)=>i).find(i=>G.mazOpen(S,i)&&!S.maz[i]);if(!(mz!==undefined?G.startRun(S,'maz',mz,dan):G.startRun(S,'exp',i,dan)))return;log.runs++;
  for(let n=0;n<60&&S.run;n++){const R=S.run;if(R.stage==='ruta'){const o=R.opts,p=k=>o.indexOf(k);let c=R.hp<.5&&p('fogata')>=0?p('fogata'):R.hp>.7&&p('elite')>=0?p('elite'):p('pelea')>=0?p('pelea'):0;G.enterNode(S,c)}
   else if(R.stage==='elige')G.takeOpt(S,R.at==='tesoro'?2:0);else if(R.stage==='bendicion')G.takeBend(S,0);
   else if(R.stage==='pelea'){const h=G.runHero(S),e=G.runFoe(S),w=pelear(h,e,G.runEff(R));const r=G.runFight(S,w,h.hp/h.max);if(r&&r.end)return r}
   else if(R.stage==='cofre'){log.fin++;return G.takeChest(S,0)}}}
 return{get S(){return S},log,paso,viaje,cuidar,ascender(o=[]){const n=G.ascend(S,o);if(!n)return false;log.ascAt.push([log.fights,S.best]);for(const k in S)delete S[k];Object.assign(S,n);while(['fuego','talento','memoria'].some(k=>G.buyFog(S,k)));return true}}};
