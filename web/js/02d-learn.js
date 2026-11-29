/* ===== v26.1 (2): smarter Rebel – learns how Raj groups and adapts the plans (soft preferences only – nothing is ever blocked) =====
   S.lrn (saved, backed up and synced with everything else):
     lv[id]  = {v,n}      learned playing-level offset from Raj's team-balance changes (±1.5) – his level labels are never changed
     pr[a|b] = {w,d,n}    pair habit: w>0 Raj splits them as partners (avoid), w<0 he pairs them (prefer); d = last session it was seen
     mix     = {w,d,n}    level-mix style: w>0 strong+weak partners, w<0 equal partners
   Weights grow with repetition (+1 the first time in a session, +0.3 for repeats the same session) and fade ×0.85 per week when not repeated.
   Not learned: one-off overrides (7th game), swaps forced by someone leaving / not here / on court. Reset: Settings → Learned rules. */
const LRN=()=>{const L=S.lrn=S.lrn||{};L.lv=L.lv||{};L.pr=L.pr||{};L.mix=L.mix||{w:0,d:'',n:0};return L};
const lrnWk=(d,to)=>d?Math.max(0,(Date.parse(to||TODAY())-Date.parse(d))/(7*864e5)):0;
const lrnDec=(d,to)=>Math.pow(.85,lrnWk(d,to));
function lrnPair(a,b){const L=S.lrn;if(!L||!L.pr||!a||!b)return 0;const x=L.pr[k2(a,b)];return x?Math.max(-4,Math.min(4,x.w*lrnDec(x.d))):0}
function lrnMix(){const x=S.lrn&&S.lrn.mix;return x&&x.w?Math.max(-1,Math.min(1,x.w*lrnDec(x.d)/3)):0}
const lrnLv=id=>{const x=S.lrn&&S.lrn.lv&&S.lrn.lv[id];return x?x.v||0:0};
/* results: wins + score margin from every saved game, shrunk toward even (±1 max) */
let RAc=null,RAk='';
function resAdj(){const k=S.savedAt+'|'+S.players.length;if(RAc&&RAk===k)return RAc;const n={},w={},sh={};
  Object.values(S.games||{}).forEach(g=>(g.hist||[]).forEach(h=>{if(!h.ids||!h.ids.every(Boolean))return;const sa=+h.sa||0,sb=+h.sb||0,t=sa+sb;if(!t)return;
    h.ids.forEach((id,i)=>{const own=i<2?sa:sb;n[id]=(n[id]||0)+1;if(sa!==sb&&(i<2)===(sa>sb))w[id]=(w[id]||0)+1;sh[id]=(sh[id]||0)+own/t-.5})}));
  const r={};Object.keys(n).forEach(id=>{r[id]=Math.max(-1,Math.min(1,(((w[id]||0)+2)/(n[id]+4)-.5)*1.2+(sh[id]/(n[id]+4))*2.4))});RAc=r;RAk=k;return r}
/* hidden playing level = Raj's label + results + learned from his swaps; the planner balances teams on this */
const plv=id=>lvOf(id)+(resAdj()[id]||0)+lrnLv(id);
/* repeat avoidance strength from players per target game: 1 court + 9 players → weak (repeats OK, spread evenly), 20+ players → strong */
const lrnRF=(N,T)=>Math.max(0,Math.min(1,((N-1)/Math.max(1,T)-1)/2));
function lrnBump(x,s,day){const w0=(x.w||0)*lrnDec(x.d,day),first=x.d!==day;x.w=Math.max(-5,Math.min(5,w0+s*(first?1:.3)));x.d=day;x.n=(x.n||0)+1}
function lrnNudge(id,s){const L=LRN(),x=L.lv[id]=L.lv[id]||{v:0,n:0};x.v=Math.round(Math.max(-1.5,Math.min(1.5,x.v+s))*1000)/1000;x.n++}
/* one manual change of a planned game: a = what Rebel planned (or the last version), m = Raj's version */
function lrnEdit(g,a,m,day){if(!g||!a||!m||!a.every(Boolean)||!m.every(Boolean)||a.join()===m.join())return false;const d=g.d,oc=onCourt(g),out=a.filter(x=>!m.includes(x));
  if(out.some(id=>leftAt(d,id)||oc.has(id)||(running(g)&&!arrived(d,id))))return false;     /* forced swap – not learned */
  day=day||TODAY();const L=LRN(),same=out.length===0,pt=q=>[k2(q[0],q[1]),k2(q[2],q[3])],pa=pt(a),pm=pt(m),both=k=>k.split('|').every(id=>m.includes(id));
  pa.forEach(k=>{if(!pm.includes(k)&&both(k))lrnBump(L.pr[k]=L.pr[k]||{},1,day)});                     /* split as partners → avoid */
  pm.forEach(k=>{if(!pa.includes(k))lrnBump(L.pr[k]=L.pr[k]||{},same?-.6:-.3,day)});                  /* paired by Raj → prefer */
  if(same){const gap=q=>Math.abs(plv(q[0])-plv(q[1]))+Math.abs(plv(q[2])-plv(q[3])),dg=gap(m)-gap(a);if(Math.abs(dg)>=.75)lrnBump(L.mix,Math.sign(dg),day)}
  /* Raj's final teams are what he sees as even → nudge playing levels toward that (full weight for a team re-balance, half for a swap-in) */
  const r=m.map(plv),D=(r[0]+r[1])-(r[2]+r[3]);if(Math.abs(D)>.3){const s=Math.max(-.15,Math.min(.15,D*.12))*(same?1:.5);lrnNudge(m[0],-s);lrnNudge(m[1],-s);lrnNudge(m[2],s);lrnNudge(m[3],s)}
  RAc=null;RTc=null;return true}
/* short summary for Rebel's notes / Settings */
function lrnSummary(max){const L=S.lrn;if(!L)return[];const out=[],nm=k=>k.split('|').map(nameOf).join(' & ');
  const P=Object.keys(L.pr||{}).map(k=>({k,w:lrnPair(...k.split('|'))})).filter(x=>Math.abs(x.w)>=.8).sort((a,b)=>Math.abs(b.w)-Math.abs(a.w));
  P.slice(0,max||3).forEach(x=>out.push(x.w>0?'you split '+nm(x.k):'you pair '+nm(x.k)));
  const mx=lrnMix();if(Math.abs(mx)>=.3)out.push(mx>0?'you pair strong + weak':'you keep partners at the same level');return out}
function plvNotes(ids){const LV=typeof LVN!=='undefined'?LVN:['Beginner','Beginner +','Intermediate','Intermediate +','Advanced'];
  return ids.filter(id=>P(id)).map(id=>{const v=plv(id),l=lvOf(id),r=Math.max(0,Math.min(4,Math.round(v)));return r!==l&&Math.abs(v-l)>=.75?nameOf(id)+' plays like '+LV[r]:null}).filter(Boolean)}
function lrnReset(id){const L=LRN();if(!id){S.lrn={lv:{},pr:{},mix:{w:0,d:'',n:0}}}else{delete L.lv[id];Object.keys(L.pr).forEach(k=>{if(k.split('|').includes(id))delete L.pr[k]})}
  RAc=null;RTc=null;Object.values(S.games).forEach(g=>{if(!g.st)g.psig=''})}
