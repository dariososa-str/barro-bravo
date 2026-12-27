'use strict';
// Guardado: versiones, migraciones y saneamiento. Una partida nunca se borra por no entenderla.
// barro-bravo-3 empieza de cero con las clases. Las partidas de las claves anteriores quedan en el navegador sin usarse.
const KEY='barro-bravo-3',KEYBAD='barro-bravo-rota';
// Cada migración lleva de la versión n a la n+1 sin modificar el original.
const MIGR={1:o=>{
 const n={...o,v:2,pets:{},fog:{},ash:0,asc:0,top:o.best,eggs:1,tal:{},oath:[],run:null};
 for(const k in o.pets||{})n.pets[k]={l:o.pets[k],r:0,sp:null,c:0};
 // Cada fuego daba +10% para siempre. Ahora cada nivel de Fuego interior da +6%: se convierte hacia arriba.
 const f=Math.max(0,Math.floor(+o.fire||0));if(f){n.fog={fuego:Math.min(FOGON.fuego.max,Math.ceil(f*10/6))};n.asc=1;n.ash=3}
 n.top=Math.max(+o.best||1,f*10);
 const leg=t=>t&&t.r>=4&&!t.p&&SLOTS[t.s]?{...t,p:legFor(t.s)[(Math.floor(+t.l)||0)%legFor(t.s).length]}:t;
 n.bag=(Array.isArray(o.bag)?o.bag:[]).map(leg);n.shop=(Array.isArray(o.shop)?o.shop:[]).map(t=>t&&t.r>3?{...t,r:3}:t);n.gear={};for(const s in o.gear||{})n.gear[s]=leg(o.gear[s]);
 delete n.fire;return n}};
function migrate(o){if(!o||typeof o!=='object'||!Number.isInteger(o.v)||o.v<1||o.v>SAVEV)return null;while(o.v<SAVEV)o=MIGR[o.v](o);return o}
function clean(raw){
 const o=migrate(raw);if(!o)return null;
 const b=newState(),n=(x,d,lo=0,hi=NUMMAX)=>Number.isFinite(+x)&&x!==null&&x!==''?clamp(Math.floor(+x),lo,hi):d,arr=x=>Array.isArray(x)?x:[],has=(t,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(t,k);
 // Los identificadores se renuevan siempre: aunque la partida traiga repetidos, aquí salen únicos.
 const ids={},it=t=>{if(!t||!has(KINDS,t.s)||!has(kinds(t.s),t.k))return null;const r=n(t.r,0,0,4),i=uid++;if(ids[t.i]===undefined)ids[t.i]=i;
  return{i,f:t.f?1:0,o:t.o?1:0,s:t.s,k:t.k,r,l:n(t.l,1,1,FLOORMAX),c:n(t.c,0,0,COLS.length-1),a:arr(t.a).filter(a=>Array.isArray(a)&&has(STAT,a[0])).slice(0,4).map(a=>[a[0],n(a[1],1,1,1e6)]),e:t.s==='arma'&&has(ELEM,t.e)?t.e:null,p:r!==4||t.s==='alas'?null:KCL[t.k]?has(LEG,t.p)&&LEG[t.p].h&&HECH[LEG[t.p].h].cl===KCL[t.k]?t.p:'h_'+hechDe(KCL[t.k])[0]:has(LEG,t.p)&&LEG[t.p].s===t.s?t.p:legFor(t.s)[0]}};
 const list=(a,m)=>arr(a).map(it).filter(Boolean).slice(0,m);
 const s={...b,name:String(o.name||b.name).slice(0,16)};
 for(const k of['lvl','floor','best','top'])s[k]=n(o[k],b[k],1,FLOORMAX);for(const k of['str','agi','vit','spd'])s[k]=n(o[k],b[k],1,1e7);
 for(const k of['xp','gold','pend','wins','loss','bones','ash','asc','eggs','pity','streak','chest','at','daily'])s[k]=n(o[k],b[k]);s.pend=Math.min(s.pend,9999);
 s.top=Math.max(s.top,s.best);s.floor=Math.min(s.floor,s.best);s.xp=Math.min(s.xp,need(s.lvl)*50);
 for(const[k,m]of[['clay',CLAYS.length-1],['head',4],['hair',HAIRS.length-1],['hairC',HCOL.length-1],['beard',4],['paint',3],['cape',COLS.length]])s[k]=n(o[k],b[k],0,m);
 for(const k of['auto','chain','mute','flat','wild','stay','stopB','guide','music','tact'])s[k]=o[k]===undefined?b[k]:!!o[k];
 s.speed=[1,2,4].includes(o.speed)?o.speed:1;s.vm=n(o.vm,55,0,100);s.cal=n(o.cal,0,0,3);s.vs=n(o.vs,80,0,100);s.ia=has(STY,o.ia)?o.ia:'equilibrado';
 s.cap=24+6*Math.floor((n(o.cap,24,24,CAPMAX)-24)/6);s.asell=n(o.asell,-1,-1,2);s.bag=list(o.bag,CAPMAX);s.shop=list(o.shop,6);
 s.cl=has(CLASE,o.cl)?o.cl:null;s.hz={};s.pas={};if(s.cl){for(const k of hechDe(s.cl)){const v=o.hz&&n(o.hz[k],0,0,HMAX);if(v)s.hz[k]=v}for(const k in PASIVA){const v=o.pas&&n(o.pas[k],0,0,PAMAX);if(v)s.pas[k]=v}claseAprende(s);s.sk={};s.eq=[]}
 s.gear={};for(const k in{...SLOTS,...SLOTC}){const t=it(o.gear&&o.gear[k]);if(t&&t.s===k)s.gear[k]=t}
 s.sets=[0,1,2].map(i=>{const x={};for(const k in SLOTS){const v=o.sets&&o.sets[i]&&ids[o.sets[i][k]];if(v)x[k]=v}return x});
 if(!s.cl){s.sk={};for(const k in SK)if(o.sk&&o.sk[k])s.sk[k]=n(o.sk[k],1,1,MAXR);s.eq=[...new Set(arr(o.eq))].filter(k=>has(SK,k)&&s.sk[k]&&SK[k].cd).slice(0,4);}
 s.clan=has(CLAN,o.clan)?o.clan:null;s.tal={};for(const c in CLAN)for(const x of CLAN[c].t){const v=o.tal&&n(o.tal[tk(c,x.k)],0,0,x.max);if(v)s.tal[tk(c,x.k)]=v}
 s.pets={};for(const k in PETS){const p=o.pets&&o.pets[k];if(p&&typeof p==='object')s.pets[k]={l:n(p.l,1,1,PETMAX),r:n(p.r,0,0,3),sp:has(PETS[k].sp,p.sp)&&n(p.l,1)>=EVOLV[0]?p.sp:null,c:n(p.c,0,0,1e6)}}s.pet=has(s.pets,o.pet)?o.pet:null;
 const num=(src,keys,hi)=>{const r={};for(const k of keys){const v=src&&n(src[k],0,0,hi);if(v)r[k]=v}return r};
 s.tot=num(o.tot,Object.keys(TOT),TOTMAX);s.fog={};for(const k in FOGON){const v=o.fog&&n(o.fog[k],0,0,FOGON[k].max);if(v)s.fog[k]=v}
 s.mast=num(o.mast,Object.keys(WEAPONS));s.gym=num(o.gym,Object.keys(STAT),1e4);s.bk=num(o.bk,BOSSES.map((_,i)=>i));s.maz=num(o.maz,REG.map((_,i)=>i));s.dan=n(o.dan,0,0,DANMAX);s.cue=n(o.cue,0,0,CUEMAX);s.pra=praLimpia(o.pra,num);s.his=hisLimpia(o.his,num,s.pra);s.ala=num(o.ala,Object.keys(ALA),1);if(s.gear.alas)s.ala[s.gear.alas.k]=1;s.bag=s.bag.filter(t=>t.s!=='alas'||!(s.ala[t.k]=1));s.bes=num(o.bes,Object.keys(BICHO),1e6);s.rec=num(o.rec,Object.keys(REC),9999);s.lore=num(o.lore,Object.keys(FAM));
 s.brew=o.brew?num(o.brew,Object.keys(BREW),BREWMAX):b.brew;s.st=num(o.st,[...Object.keys(MIS),'claim','max','streak','tour','daily','wildb','runs','egg']);
 s.seen=Object.keys(WEAPONS).filter(k=>arr(o.seen).includes(k));s.leg=Object.keys(LEG).filter(k=>arr(o.leg).includes(k));s.oath=Object.keys(OATH).filter(k=>arr(o.oath).includes(k));
 s.rel=Object.keys(REL).filter(k=>arr(o.rel).includes(k));s.relOn=s.rel.filter(k=>arr(o.relOn).includes(k)).slice(0,relMax(s));
 s.ach=Object.keys(ACH).filter(k=>arr(o.ach).includes(k));s.title=s.ach.includes(o.title)?o.title:null;
 s.mis=arr(o.mis).filter(m=>m&&has(MIS,m.k)).slice(0,3).map(m=>({k:m.k,p:n(m.p,0),g:n(m.g,1,1)}));
 s.enc=Number.isInteger(o.enc)&&ENC[o.enc]?o.enc:null;s.boon=o.boon&&Number.isFinite(+o.boon.hp)&&Number.isFinite(+o.boon.atk)?{hp:clamp(+o.boon.hp,-.5,.5),atk:clamp(+o.boon.atk,-.5,.5)}:null;
 if(o.gift)s.gift={d:n(o.gift.d,0),n:n(o.gift.n,0,0,7)};s.tip={};for(const k in o.tip||{})if(/^[a-z]{1,12}$/.test(k))s.tip[k]=1;
 s.hist=arr(o.hist).filter(x=>x&&x.n).slice(0,12).map(x=>({n:String(x.n).slice(0,40),f:n(x.f,1),w:!!x.w,t:n(x.t,0),d:n(x.d,0),m:String(x.m||'').slice(0,12)}));
 // Expedición en curso
 const R=o.run;if(R&&REG[R.reg]&&['exp','maz'].includes(R.k)&&['ruta','elige','bendicion','pelea','cofre'].includes(R.stage)){const L=R.loot||{},fr=x=>Number.isFinite(+x)?clamp(+x,0,1):0;
  const r={k:R.k,reg:n(R.reg,0),dan:n(R.dan,0,0,DANMAX),f:n(R.f,5,1,FLOORMAX),step:n(R.step,0,0,RUNLEN+1),hp:Math.max(.02,fr(R.hp)),sharp:fr(R.sharp),bend:[...new Set(arr(R.bend))].filter(k=>has(BEND,k)),opts:arr(R.opts).filter(k=>has(NODE,k)).slice(0,3),stage:R.stage,at:has(NODE,R.at)?R.at:null,ev:n(R.ev,0,0,EVEN.length-1),pick:R.pick?arr(R.pick).filter(k=>has(BEND,k)).slice(0,4):null,perf:n(R.perf,0),
   loot:{gold:n(L.gold,0),xp:n(L.xp,0),bones:n(L.bones,0,0,1e4),eggs:n(L.eggs,0,0,100),ash:n(L.ash,0,0,100),items:list(L.items,40)}};
  if(R.stage==='cofre')r.chest=list(R.chest,3);
  s.run=r;if(r.stage==='ruta'&&!r.opts.length||r.stage==='bendicion'&&!(r.pick&&r.pick.length)||r.stage==='cofre'&&!r.chest.length||['pelea','elige'].includes(r.stage)&&!r.at)nextNodes(s)}
 fixTal(s);noteLeg(s);return s}
const encode=S=>btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function decode(t){try{return clean(JSON.parse(decodeURIComponent(escape(atob(String(t).trim())))))}catch(e){return null}}
// Lee la partida nueva; si no hay, migra la vieja (que se deja intacta como respaldo).
function loadSave(store){
 for(const k of[KEY]){let t=null;try{t=store.getItem(k)}catch(e){return{S:null}}if(!t)continue;
  let s=null;try{s=clean(JSON.parse(t))}catch(e){}
  if(s)return{S:s,from:SAVEV};
  try{store.setItem(KEYBAD,t)}catch(e){}
  if(k===KEY)return{S:null,bad:true}}
 return{S:null}}
const writeSave=(store,S)=>{try{store.setItem(KEY,JSON.stringify(S));return true}catch(e){return false}};
