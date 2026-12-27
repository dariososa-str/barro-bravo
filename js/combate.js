'use strict';
// Motor de combate. Sin DOM: recibe dos luchadores, resuelve un turno y devuelve los sucesos para animar.
const MAXTURNS=300,TIRED=22; // pasado TIRED turnos propios, el cansancio sube el daño de ambos
const petStage=p=>p.l>=EVOLV[1]?2:p.l>=EVOLV[0]?1:0;
const petF=p=>(1+.05*(p.l-1))*PRAR[p.r||0][2]*(1+.12*petStage(p));

// o: name, lvl, str, agi, vit, spd, sk, eq, gear, mods:[{bon,fx}], mul, hpMul, atkMul, rageM, ai, ia, ing, tino
function fighter(o){
 const st={str:o.str,agi:o.agi,vit:o.vit,spd:o.spd};let def=0;
 for(const s in o.gear){const t=o.gear[s];if(!t)continue;for(const[k,n]of t.a)st[k]+=n;if(s!=='arma')def+=ipow(t)}
 const M=mergeMods([...gearMods(o.gear),...(o.mods||[])]),b=M.bon,sk=o.sk,V=(k,p)=>sk[k]?sv(k,sk[k])[p]:0;
 const w=o.gear.arma,W=w?kinds('arma')[w.k]:['Puños',1,.8,.12,0,.05],X=W[6]||{},m=o.mul||1;
 const max=Math.max(1,Math.round(safe((72+st.vit*11+o.lvl*12)*m*(o.hpMul||1)*(1+(b.hp||0))))),ini=st.spd+V('madruga','ini');
 const{mods,...rest}=o;
 return{...rest,...st,bon:b,fx:M.fx,def:def*(1+(b.def||0)),max,hp:max,sh:Math.round(max*(M.fx.escudoIni||0)),
  atk:safe((5+st.str*1.2+(w?ipow(w):5))*m*(o.atkMul||1)*(1+(b.atk||0))),el:w&&w.e||null,tag:w&&WTAG[w.k]||null,
  rage:Math.min(100,Math.round(100*(b.start||0))),rageM:(o.rageM||1)*(1+(b.rage||0)),critM:1.7+(b.critd||0)+V('sangre','critd'),elp:.26+(b.el||0),
  leech:(b.leech||0)+V('absorber','leech'),dodge:(b.dodge||0)+V('ligeros','dodge'),slow:W[2],combo:Math.min(.75,W[3]+(b.combo||0)+V('racha','combo')),
  block:Math.min(.6,W[4]+(b.block||0)+(o.gear.escudo?.1:0)+V('escudero','block')),con:.02+(b.con||0)+(X.con||0)+V('rebote','con'),des:.01+(X.des||0)+V('manotas','des'),desR:V('muneca','dis'),
  pre:(b.pre||0)+(X.pre||0)+V('muneca','pre'),crit:clamp(W[5]+.03+(b.crit||0)+V('ojo','crit'),0,.65),red:V('cocida','red'),low:V('terco','low'),petS:V('amigo','pet'),save:V('chispa','save'),
  thorn:V('espinas','thorn')+(M.fx.thorn||0),ini,t:-ini/(ini+60)*.9,cd:{},n:0,pt:0,stun:0,sres:0,frost:0,exp:0,burn:null,bees:null,ven:null,sang:null,weak:0,weakM:1,buff:0,buffM:1,dust:0,dustM:0,dis:0,
  air:3+(M.fx.air||0),airM:3+(M.fx.air||0),healM:o.healM||1,first:true,tele:null,resp:null,queue:null,brew:null,ulti:false,saved:false,second:false}}

// ---------- Decisiones ----------
// Convierte cada habilidad lista en "golpes equivalentes" y elige la que más rinde en esta situación.
const STY={agresivo:{daño:1.25,control:1.05,estado:1,cura:.75,escudo:.7,mejora:1.1,mascota:1},equilibrado:{},paciente:{daño:.95,control:1.15,estado:1.25,cura:1.3,escudo:1.3,mejora:1.1,mascota:1.1}};
const reacOf=(b,tag)=>tag&&Object.keys(REAC).find(k=>REAC[k].tag===tag&&(REAC[k].st==='frost'?b.frost>0:b[REAC[k].st]))||null;
const mit=(a,b,p=0)=>{const df=b.def*(1-p);return 1-df/(df+30+10*a.lvl)};
const petAct1=k=>['gallo','zorro','yacare','mamut','diente','ptero'].includes(k);
function scoreSkill(A,B,k){
 const s=SK[k],v=sv(k,A.sk[k]),hit=Math.max(1,A.atk*mit(A,B)),left=(B.hp+B.sh)/hit,inHits=x=>x*A.max/hit;
 let x=(v.m||0)*(v.hits||1);
 if(k==='avalancha')x*=2-B.hp/B.max;if(v.pierce)x*=1.2;if(k==='mordisco')x+=.35*(1-A.hp/A.max);
 if(reacOf(B,s.tag))x+=.7;
 if(x>=left)x+=3; // remata
 if(v.stun)x+=B.sres||B.boss&&!B.tele?.2:v.stun*(B.tele?2:1);
 if(v.dis)x+=B.gear.arma&&!B.dis?.22*v.dis*(B.boss?.8:1):-.3;
 if(v.frost)x+=B.frost?0:.45;
 if(v.burn)x+=B.burn&&!A.fx.quemaAcum?0:v.burn*Math.min(v.n,left);
 if(v.bees)x+=B.bees?-1:(v.bees+.1)*Math.min(v.n,left);
 if(v.heal){const miss=1-A.hp/A.max;x=inHits(Math.min(miss,v.heal)*A.healM)*(miss>.6?1.3:.9);if(miss<.25)x*=.3}
 if(v.sh)x=A.sh>A.max*.08?0:inHits(v.sh)*.8*(B.tele?1.25:1);
 if(v.buff)x=A.buff?0:v.buff*Math.min(v.n,left)*1.35;
 if(v.dust)x=A.dust?0:v.dust*v.n*B.atk*mit(B,A)/hit*1.1;
 if(v.weak)x=B.weak?0:v.weak*v.n*B.atk*mit(B,A)/hit*(B.tele?1.3:1);
 if(v.pet)x=A.pet?v.pet*.45*petF(A.pet)*(1+v.amp):0;
 return x*(STY[A.ia||'equilibrado'][s.uso]||1)}
const ready=(A,k)=>A.eq.includes(k)&&!(A.cd[k]>0);
function choose(A,B){
 const noise=1-(A.ing===undefined?1:A.ing);let best=null,bx=1+A.combo*.9;
 for(const k of A.eq){if(!ready(A,k))continue;const x=scoreSkill(A,B,k)*(1+(rnd()-.5)*1.6*noise);if(x>bx){bx=x;best=k}}
 return best}
// La furia rinde más sobre un rival expuesto, con reacción posible, o cuando la pelea se define.
const wantUlti=(A,B)=>B.exp>0||reacOf(B,'golpe')||A.hp<A.max*.45||B.hp+B.sh<A.atk*mit(A,B)*2.6||B.tele&&A.fx.ultiStun||rnd()<.4;
function autoResp(D,tipo){
 if(!D.ai)return null;const good=TIPO[tipo].r;
 if(rnd()<(D.tino===undefined?.55:D.tino))return D.air>=RESP[good].cost?good:D.air>=1?'guardia':null;
 return D.air>=1&&rnd()<.4?'guardia':null}

function nextActor(P){return P[0].t<=P[1].t?0:1}
// Un turno completo. Modifica P y devuelve los sucesos.
function turn(P){
 const who=nextActor(P),A=P[who],B=P[1-who],ev=[];A.n++;let critUsed=false,melee=false;
 const put=(t,o)=>ev.push({t,who,hp:[P[0].hp,P[1].hp],sh:[P[0].sh,P[1].sh],dis:[P[0].dis,P[1].dis],rage:[P[0].rage,P[1].rage],...o});
 const ix=X=>X===P[0]?0:1,fx=(X,k)=>X.fx[k]||0;
 const rate=(.6+.8*A.spd/(A.spd+B.spd))*(A.frost>0?.7:1)*(A.n<=fx(A,'turboInicio')?1.6:1);
 const time=k=>{A.t+=A.slow/rate*k};
 // --- primitivas ---
 const hurt=(X,n)=>{
  let d=Math.max(1,Math.round(safe(n)));const s=Math.min(X.sh,d);X.sh-=s;X.hp-=d-s;if(s&&!X.sh&&fx(X,'escudoExpl'))X.brk=true;
  if(X.hp<=0&&X.save&&!X.saved){X.saved=true;X.hp=Math.max(1,Math.round(X.max*X.save));X.spark=true}
  X.hp=Math.max(0,X.hp);return d};
 const shield=(X,n,t='shield')=>{X.sh=Math.round(Math.min(X.max,Math.max(X.sh,n)));put(t,{who:ix(X)})};
 const heal=(X,n)=>{n=Math.round(n*X.healM);const h=Math.min(X.max-X.hp,n);if(h>0){X.hp+=h;put('heal',{who:ix(X),n:h})}if(fx(X,'healShield')&&n>h){X.sh=Math.round(Math.min(X.max*.35,X.sh+n-h));put('shield',{who:ix(X),q:1})}};
 // consecuencias pendientes de perder vida: salvarse, segundo aliento y escudo que estalla
 const settle=(X,Y)=>{
  if(X.spark){X.spark=false;put('save',{who:ix(X)})}
  if(X.hp>0&&!X.second&&fx(X,'segundo')&&X.hp<X.max*.3){X.second=true;put('second',{who:ix(X)});heal(X,X.max*fx(X,'segundo'))}
  if(X.brk){X.brk=false;if(Y.hp>0){const z=hurt(Y,X.atk*fx(X,'escudoExpl')*mit(X,Y));put('burst',{who:ix(Y),n:z});if(Y.spark)settle(Y,X)}}};
 const stun=X=>{if(X.sres>0||!X.hp)return false;if(X.boss&&!X.tele&&rnd()<.5){X.exp=Math.max(X.exp,1);return false}X.stun=1;if(X.tele){X.tele=null;put('cut',{who:ix(X)})}return true};
 const dot=(a,b,k,m,n)=>{const d=a.atk*m*(1+fx(a,'dotAmp'))*(b.boss?.8:1),o=b[k];
  if(k==='ven')b.ven={d:fx(a,'venSin')?(o?o.d:0)+d*2:Math.min(a.atk*.32*(1+fx(a,'dotAmp')),(o?o.d:0)+d),n,k:!!fx(a,'venSin')};
  else if(k==='burn'&&fx(a,'quemaAcum')&&o)b.burn={d:Math.min(a.atk*1.2,o.d+d),n};
  else if(!o||o.d*o.n<=d*n)b[k]={d,n}};
 // Un golpe con etiqueta consume el estado que le corresponde.
 const react=(a,b,tag,d)=>{
  const k=reacOf(b,tag);if(!k||!b.hp)return;const R=REAC[k],s=b[R.st],amp=(1+fx(a,'reacAmp'));let n=0;
  if(k==='estallido')n=s.d*s.n*1.25*amp;else if(k==='nube')n=s.d*Math.min(s.n,4)*amp;else if(k==='desgarro')n=s.d*s.n*1.25*amp;else if(k==='quiebre')n=d*.6*amp;else if(k==='descarga')n=d*.8*amp;
  if(R.st==='frost')b.frost=0;else b[R.st]=null;
  n=n?hurt(b,Math.min(n,a.atk*4)):0;put('reac',{who:ix(b),k,n});
  if(k==='quiebre')b.exp=Math.max(b.exp,2);if(k==='nube'){b.weak=Math.max(b.weak,2);b.weakM=Math.min(b.weakM||1,.75)}if(k==='humareda'&&stun(b))put('daze',{who:ix(b)});if(k==='desgarro'&&a.hp>0)heal(a,n*.5);
  if(fx(a,'reacRage')){a.rage=Math.min(100,a.rage+fx(a,'reacRage'));a.air=Math.min(a.airM,a.air+1)}
  settle(b,a)};
 const element=(a,b,el,d)=>{let z=0;
  if(el==='fuego')dot(a,b,'burn',.16,3);else if(el==='hielo')b.frost=Math.max(b.frost,2);else if(el==='veneno')dot(a,b,'ven',.09,4);else z=hurt(b,d*.35);
  put('elem',{who:ix(b),k:el,n:z});settle(b,a);if(el==='fuego'&&!(b.ven||b.bees))return;if(el==='fuego'||el==='rayo')react(a,b,el,d)};
 // o: sure (no se esquiva ni bloquea), ranged, pet, pierce, tag, bite, ulti, contra (golpe de respuesta), h (número de golpe del turno)
 const strike=(a,b,m,o={})=>{
  if(!a.hp||!b.hp)return 0;if(o.contra&&fx(a,"contraEsc"))shield(a,a.sh+a.max*fx(a,"contraEsc"));if(a===A&&!o.ranged&&!o.pet&&!o.contra)melee=true;const w=ix(a),pw=.06+.3*(b.agi-a.agi)/(b.agi+a.agi)+(a.bees?.15:0)+(b.dust>0?b.dustM:0)+b.dodge-a.pre;
  if(!o.sure&&rnd()<clamp(pw,.02,.45)){put('dodge',{who:w,o});if(fx(b,'dodgeCrit'))b.sureCrit=true;if(fx(b,'contraDodge')&&!o.contra&&!o.pet&&!b.stun){put('counter',{who:1-w});strike(b,a,fx(b,'contraDodge'),{contra:1})}return 0}
  const cr=!o.pet&&a.sureCrit||rnd()<a.crit;if(!o.pet)a.sureCrit=false;const bl=!o.ranged&&!o.sure&&rnd()<b.block;
  let up=1;if(!o.pet){if(a.first){up+=fx(a,'primerG');a.first=false}if(a.guarded){up+=fx(a,'guardaPega');a.guarded=false}up+=fx(a,'comboCrec')*(o.h||0)}
  if(a.sh>0)up+=fx(a,'muroPega');if(b.sang)up+=fx(a,'sangraMarca');if(b.hp<b.max*.35)up+=fx(a,'ejecuta');if(a.hp<a.max*.4)up+=fx(a,'lowPower');if(b.frost>0)up+=fx(a,'frioQuiebra');if(b.stun||b.exp>0)up+=fx(a,'stunAmp');
  const adv=a.el&&b.el&&!o.pet&&!a.dis?ADV[a.el]===b.el?1.2:ADV[b.el]===a.el?.87:1:1;
  let d=a.atk*m*up*(.88+rnd()*.24)*(cr?a.critM:1)*(a.weak>0?a.weakM:1)*adv*(bl?.35:1)*(a.buff>0?a.buffM:1)*(a.dis>0?.7:1)*(1+a.low*(1-a.hp/a.max))*(1+Math.min(20,Math.max(0,a.n-TIRED)*.08))*(b.exp>0?1.25:1)*mit(a,b,o.pierce||0)*(1-b.red);
  if(fx(b,'costra'))d=Math.min(d,b.max*fx(b,'costra'));
  d=hurt(b,d);put(bl?'block':'hit',{who:w,n:d,cr,o});if(bl)b.guarded=true;settle(b,a);
  if(b.hp){if(o.tag)react(a,b,o.tag,d);else if(cr&&a.tag&&!o.pet&&!o.ranged&&!a.dis)react(a,b,a.tag,d)}
  if(cr&&!o.pet&&b.hp&&fx(a,'sangra')){dot(a,b,'sang',fx(a,'sangra'),3);put('wound',{who:1-w})}
  if(cr&&fx(a,'critCd')&&a===A&&!critUsed&&!o.pet){critUsed=true;for(const k in a.cd)if(a.cd[k]>1)a.cd[k]--}
  if(b.hp&&!o.ranged&&!o.pet&&b.gear.arma&&!b.dis&&rnd()<a.des*(1-b.desR)){b.dis=2;put('disarm',{who:1-w})}
  if(b.thorn&&!o.pet&&!o.ranged&&a.hp>1){const z=hurt(a,Math.min(a.hp+a.sh-1,d*b.thorn));put('thorn',{who:w,n:z});settle(a,b)}
  const lee=(o.bite||0)+(o.pet?0:a.leech);if(lee&&a.hp>0)heal(a,d*lee);
  if(!o.pet){a.rage=Math.min(100,a.rage+(o.ulti?0:10)*a.rageM);b.rage=Math.min(100,b.rage+(6+80*Math.min(1,d/b.max))*b.rageM*(1+fx(b,'ragePain')))}
  if(a.el&&!a.dis&&!o.pet&&b.hp&&(!o.ranged||o.ranged==='arma')&&rnd()<a.elp){element(a,b,a.el,d);if(fx(a,'elemDoble')&&b.hp)element(a,b,pick(Object.keys(ELEM).filter(k=>k!==a.el)),d)}
  return d};
 const pet=(m=1)=>{const p=A.pet;if(!p||!B.hp||!A.hp)return;const f=petF(p)*(1+A.petS+fx(A,'petAmp'))*m,s=p.sp,g=petStage(p)>1?1.5:1;put('pet',{k:p.k});
  const hit=(x,o={})=>strike(A,B,x*f,{pet:1,...o});let d;
  switch(p.k){
   case'carpincho':{const h=A.max*Math.min(.16,.035*f);heal(A,h);if(s==='abrazo')shield(A,A.sh+h*.5*g);if(s==='manantial'&&(A.burn||A.ven||A.bees||A.sang)){A.burn=A.ven=A.bees=A.sang=null;put('clean')}break}
   case'armadillo':shield(A,A.max*Math.min(.24,.05*f*(s==='roca'?1.5:1)));if(s==='bola')hit(.22*g,{tag:'golpe'});break;
   case'gallo':for(let i=0;i<2;i++){d=hit(.17);if(d&&s==='amanecer')A.rage=Math.min(100,A.rage+9*g);if(d&&s==='espolon'&&B.hp)dot(A,B,'sang',.07*f*g,3)}break;
   case'zorro':d=hit(.28*(s==='emboscada'&&(B.stun||B.exp||B.frost)?2:1));if(d&&B.hp&&B.gear.arma&&!B.dis&&rnd()<(s==='ladron'?.4:.15)*(1-B.desR)){B.dis=2;put('disarm',{who:1-who})}if(d&&s==='ladron')A.air=Math.min(A.airM,A.air+1);break;
   case'yacare':d=hit(.52);if(d&&B.hp&&s==='giro'&&rnd()<.3*g&&stun(B))put('daze',{who:1-who});if(d&&B.hp&&s==='pantano')dot(A,B,'ven',.08*f*g,4);break;
   case'mamut':d=hit(.42,{sure:1,tag:'golpe'});if(s==='topetazo'&&B.tele){B.tele=null;put('cut',{who:1-who})}if(s==='barrito'){A.buff=Math.max(A.buff,3);A.buffM=Math.max(A.buffM,1+.2*g);put('buff')}break;
   case'diente':d=hit(.36*(s==='acecho'&&B.hp<B.max*.35?3:1+.8*(1-B.hp/B.max)),{tag:'filo'});if(d&&B.hp&&s==='zarpazo'){dot(A,B,'sang',.16*f*g,3);put('wound',{who:1-who})}break;
   case'ptero':d=hit(.26,{pierce:.5,ranged:0});if(d&&B.hp&&s==='vendaval')B.frost=Math.max(B.frost,2);if(d&&s==='rapto'){const r=Math.min(B.rage,15*g);B.rage-=r;A.rage=Math.min(100,A.rage+r)}}};
 const end=()=>{if(A.buff>0&&!--A.buff)A.buffM=1;if(A.dust>0)A.dust--;if(A.dis>0)A.dis--;if(A.weak>0&&!--A.weak)A.weakM=1;if(!B.hp)put('ko',{who:1-who});else if(!A.hp)put('ko');return ev};

 // --- comienzo del turno: estados ---
 if(A.exp>0)A.exp--;
 A.air=Math.min(A.airM,A.air+.35);
 if(fx(A,'desgaste')&&A.hp>1)A.hp=Math.max(1,Math.round(A.hp*(1-fx(A,'desgaste'))));
 for(const k of['burn','bees','ven','sang'])if(A[k]){const d=hurt(A,A[k].d);if(--A[k].n<=0&&!A[k].k)A[k]=null;put('dot',{n:d,k});settle(A,B);if(!A.hp){put('ko');return ev}if(!B.hp){put('ko',{who:1-who});return ev}}
 for(const k in A.cd)if(A.cd[k]>0)A.cd[k]--;
 if(A.boss&&!A.enr&&A.hp<A.max*.5){A.enr=true;const F=BOSSES[A.bi].fase;A.atk*=1.1*(F.atk||1);put('phase',{n:BOSSES[A.bi].p});if(F.sh)shield(A,A.max*F.sh);if(F.dust){A.dust=5;A.dustM=F.dust}if(F.heal)heal(A,A.max*F.heal)}
 const cold=A.frost>0;if(cold)A.frost--;
 if(A.sres>0)A.sres--;
 if(A.stun){A.stun=0;A.sres=3;time(1);put('stun');return end()}

 // --- resolver un ataque anunciado ---
 if(A.tele){const k=A.tele.k,M=MOVES[k],r=B.stun?null:B.resp||autoResp(B,M.t);A.tele=null;B.resp=null;time(1);
  const paid=r&&B.air>=RESP[r].cost?r:null;if(paid)B.air-=RESP[paid].cost;const pass=paid?PASA[M.t][paid]:1,perf=paid===TIPO[M.t].r;
  put('move',{k,r:paid,perf});B.stats=B.stats||{ok:0,all:0};B.stats.all++;if(perf)B.stats.ok++;
  const cancel=M.t==='conjuro'&&paid==='corte';
  if(M.own&&!cancel){const o=M.own;if(o.heal)heal(A,A.max*o.heal);if(o.sh)shield(A,A.max*o.sh);if(o.buff){A.buff=4;A.buffM=1+o.buff;put('buff')}}
  if(M.m&&pass&&!cancel){let hit=0;for(let i=0;i<(M.h||1)&&B.hp;i++)hit+=strike(A,B,M.m*pass*(A.teleM||1),{sure:1,ranged:M.t==='pesado'?0:M.t==='rafaga'?'roca':'ola',mv:k});
   const s=M.st;if(s&&hit&&B.hp&&pass>.3){if(s.stun&&rnd()<s.stun&&stun(B))put('daze',{who:1-who});if(s.sang)dot(A,B,'sang',s.sang,3);if(s.ven)dot(A,B,'ven',s.ven*2,4);if(s.burn)dot(A,B,'burn',s.burn,3);if(s.bees){dot(A,B,'bees',s.bees,4);put('bees',{who:1-who})}if(s.frost)B.frost=Math.max(B.frost,s.frost);if(s.exp)B.exp=Math.max(B.exp,s.exp);if(s.weak){B.weak=s.weak;B.weakM=.75;put('weak',{who:1-who})}if(s.drain)B.rage=Math.max(0,B.rage-s.drain)}}
  if(perf&&A.hp){A.exp=Math.max(A.exp,2);B.rage=Math.min(100,B.rage+15);put('perfect',{who:1-who,r:paid});if(fx(B,'perfEsc'))shield(B,Math.max(B.sh,B.max*fx(B,'perfEsc')));if(fx(B,'reflejoTele'))strike(B,A,fx(B,'reflejoTele'),{sure:1,contra:1,tag:'golpe'})}
  return end()}
 // --- anunciar ---
 if(A.mv&&A.mv.length&&A.n>1&&(A.n+(A.off||0))%(A.boss?3:4)===0){
  const opts=A.mv.filter(k=>!(MOVES[k].own&&MOVES[k].own.heal&&A.hp>A.max*.85));
  if(opts.length){const k=A.boss?opts[(A.mi=(A.mi||0)+1)%opts.length]:pick(opts);A.tele={k};B.resp=null;time(.55);put('tele',{k});return end()}}
 time(1);
 if(A.brew){const k=A.brew;A.brew=null;put('brew',{k});if(k==='vida')heal(A,A.max*.3);else if(k==='furia')A.rage=Math.min(100,A.rage+60);else shield(A,A.max*.25)}

 // --- acción ---
 const s=A.queue&&ready(A,A.queue)?A.queue:A.ai?choose(A,B):null;A.queue=null;
 if(A.rage>=100&&(A.ulti||A.ai&&wantUlti(A,B))){A.rage=Math.round(100*Math.min(.6,fx(A,'rageKeep')));A.ulti=false;put('ulti');strike(A,B,2.3,{sure:1,ulti:1,tag:'golpe'});if(B.hp){B.frost=Math.max(B.frost,2);if(fx(A,'ultiStun')&&stun(B))put('daze',{who:1-who})}if(fx(A,'ultiHeal')&&A.hp)heal(A,A.max*fx(A,'ultiHeal'))}
 else if(s){A.cd[s]=fx(A,'ahorro')&&rnd()<fx(A,'ahorro')?1:SK[s].cd+1;put('skill',{k:s});skill(s,1);if(fx(A,'ecoHab')&&sv(s,1).m&&B.hp&&A.hp&&rnd()<fx(A,'ecoHab')){put('echo',{k:s});skill(s,.5)}}
 else{let h=0;do strike(A,B,1,{h});while(B.hp&&A.hp&&++h<5&&rnd()<A.combo);}
 if(melee&&B.hp&&A.hp&&!B.stun&&rnd()<B.con){put('counter',{who:1-who});strike(B,A,.7,{contra:1})}
 function skill(k,pw){const v=sv(k,A.sk[k]),amp=pw*(1+fx(A,'skillAmp')),tag=SK[k].tag,st=(m,o={})=>strike(A,B,m*amp,{tag,...o});
  switch(k){
   case'cabezazo':if(st(v.m)&&rnd()<v.stun&&stun(B))put('daze',{who:1-who});break;
   case'tejas':for(let i=0;i<v.hits&&B.hp;i++)st(v.m,{ranged:'teja'});break;
   case'fresco':heal(A,A.max*v.heal);break;
   case'pisoton':st(v.m,{sure:1,ranged:'ola'});if(B.hp)B.frost=Math.max(B.frost,v.frost);break;
   case'brasa':if(st(v.m,{ranged:'fuego'})&&B.hp)dot(A,B,'burn',v.burn,v.n);break;
   case'remolino':for(let i=0;i<v.hits&&B.hp&&A.hp;i++)st(v.m,{h:i});break;
   case'endurecer':shield(A,A.max*v.sh);break;
   case'pregon':A.buff=v.n+1;A.buffM=1+v.buff;put('buff');break;
   case'lanzar':st(v.m,{ranged:'arma'});break;
   case'boleada':if(st(v.m,{ranged:'bolas'})&&rnd()<v.stun&&stun(B))put('daze',{who:1-who});break;
   case'manotazo':if(st(v.m)&&B.hp&&B.gear.arma&&rnd()>=B.desR){B.dis=v.dis;put('disarm',{who:1-who})}break;
   case'petardo':st(v.m,{ranged:'petardo',pierce:v.pierce});break;
   case'mordisco':st(v.m,{bite:v.bite});break;
   case'rugido':B.weak=v.n;B.weakM=1-v.weak;put('weak',{who:1-who});break;
   case'avalancha':st(v.m*(2-B.hp/B.max));break;
   case'polvo':A.dust=v.n+1;A.dustM=v.dust;put('buff');break;
   case'silbido':for(let i=0;i<v.pet;i++)pet(1+v.amp);break;
   case'abejas':dot(A,B,'bees',v.bees,v.n);put('bees',{who:1-who})}}
 if(A.pet&&A.hp&&B.hp&&++A.pt%Math.max(1,PETS[A.pet.k].cd-fx(A,'petHaste'))===0)pet();
 return end()}

// Pelea entera sin animación. Devuelve true si gana P[0].
function simulate(P,cap=MAXTURNS){let n=0;while(P[0].hp&&P[1].hp&&n++<cap)turn(P);P.turns=n;return P[0].hp>0&&(P[1].hp<=0||P[0].hp/P[0].max>P[1].hp/P[1].max)}

// ---------- Rivales ----------
const N1=['Gruk','Urga','Moko','Tarra','Brunda','Ñak','Okka','Zumba','Grom','Dorga','Petra','Ulk','Rasca','Bumbo','Lirka','Tuk'];
const ELN=['el Bravo','la Leyenda','Mil Batallas','Puño de Oro'],ROMAN=['','II','III','IV','V','VI','VII','VIII','IX'];
// Crecimiento polinómico y con tope: el poder del rival nunca se vuelve infinito.
const TUNE={base:.74,span:30,exp:1.6,boss:1.45,bossA:1.08,elite:1.25,eliteA:1.08};
const enemyMul=f=>TUNE.base*(1+Math.min(f,FLOORMAX)/TUNE.span)**TUNE.exp;
// q: bi (jefe fijo), elite, plain (nunca jefe ni élite al azar), wild, oath:[], fam, reg, hp, atk
function enemy(f,q={}){
 f=clamp(Math.floor(f)||1,1,FLOORMAX);const O=q.oath||[],has=k=>O.includes(k);
 const boss=!q.plain&&(q.bi!==undefined||isBoss(f)),elite=!boss&&!!(q.elite||(!q.plain&&f>3&&rnd()<.1)),g=k=>Math.max(3,Math.round((5+f*k)*(.85+rnd()*.3))),sk={},eq=[];
 const fams=REG[q.reg!==undefined?q.reg:regOf(f)].f,fk=q.fam||pick(fams),fam=FAM[fk],mods=[],extra=[];
 if(!boss)mods.push(fam.m);
 if(elite){const k=pick(Object.keys(FAM).filter(x=>x!==fk));mods.push(FAM[k].m);extra.push(k)}
 if(has('manada')){const k=pick(Object.keys(FAM).filter(x=>x!==fk&&!extra.includes(x)));mods.push(FAM[k].m);extra.push(k)}
 let n=Math.min(9,Math.floor((f+2)/4)+(boss?1:0));const pet=f>5&&(boss||rnd()<.35)?{k:pick(Object.keys(PETS)),l:Math.min(PETMAX,1+Math.floor(f/6)),r:Math.min(3,Math.floor(f/35)),sp:null}:null;
 if(pet&&pet.l>=EVOLV[0])pet.sp=pick(Object.keys(PETS[pet.k].sp));
 const ks=Object.keys(SK).filter(k=>k!=='bolsillo'&&(pet||(k!=='silbido'&&k!=='amigo')));
 while(n-->0&&ks.length){const k=ks.splice(ri(0,ks.length-1),1)[0];if(SK[k].cd){if(eq.length>3)continue;eq.push(k)}sk[k]=Math.min(MAXR,1+Math.floor(f/14))}
 const gear={};for(const s in SLOTS)if(s==='arma'||rnd()<Math.min(.95,.2+f*.05)){gear[s]=mkItem(f,Math.min(3,Math.floor(rnd()*(1+f/14))),s)}
 if(!boss){gear.arma.k=pick(fam.w);if(fam.e)gear.arma.e=fam.e}
 const bi=q.bi!==undefined?q.bi:bossOf(f),B=boss?BOSSES[bi]:null,cyc=boss&&q.bi===undefined?vuelta(f):0;
 if(B){mods.push(B.m);for(const s in B.g){gear[s]=gear[s]||mkItem(f,1,s);gear[s].k=B.g[s];if(s==='arma')gear[s].e=B.e||null}}
 const wild=q.wild||has('salvaje');
 return fighter({name:B?B.n+(cyc?' '+(ROMAN[cyc]||cyc+1):''):`${pick(N1)}${elite?' '+pick(ELN):''}, ${fam.n.toLowerCase()}`,boss,elite,bi,fam:boss?null:fk,extra,cape:boss?bi%COLS.length+1:elite?3:rnd()<.15?ri(1,8):0,lvl:f,str:g(1.6),agi:g(1.3),vit:g(1.6),spd:g(1.2),sk,eq,gear,
  clay:ri(0,CLAYS.length-1),head:ri(0,4),hair:ri(0,HAIRS.length-1),beard:rnd()<.4?0:ri(1,4),hairC:ri(0,HCOL.length-1),paint:ri(0,3),pet,...(B?B.look:{}),mods,mul:enemyMul(f),
  hpMul:(boss?TUNE.boss:elite?TUNE.elite:1)*(f<4?.85:1)*(wild?1.25:1)*(q.hp||1),atkMul:(boss?TUNE.bossA:elite?TUNE.eliteA:1)*(f<4?.85:1)*(wild?1.2:1)*(q.atk||1),rageM:boss?.9:.6,
  ai:true,ia:boss?'equilibrado':fam.ia,ing:Math.min(1,.25+f/40),mv:f<2?[]:B?B.mv:fam.mv,off:ri(0,2),teleM:has('mudo')?1.4:1,healM:has('ayuno')?.5:1})}
