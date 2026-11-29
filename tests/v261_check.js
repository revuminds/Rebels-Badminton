/* v26.1: learning from Raj's grouping (2), repeat avoidance (2a), bench time of manual games (4). Runs inside the app page (window.RB). */
(function(){const R=window.RB,out=[],ok=(name,c,msg)=>out.push({name,ok:!!c,msg:c?'ok':msg,info:''});
function mk(spec,nC,d){const S=R.S;S.players=[];S.dum={};S.lrn={};S.savedAt=Date.now()+Math.random();const ids=[];let k=0;
  spec.forEach(([nm,sx,lv,dm])=>{const id='v'+(++k);S.players.push({id,name:nm,lv,sx});ids.push(id);if(dm)S.dum[id]=1});d=d||'2026-12-06';S.days={};S.games={};
  S.days[d]={sch:1,time:'10:00',loc:'Test',courts:Array.from({length:nC||2},(_,i)=>({n:'Court '+(i+1),h:2})),on:Object.fromEntries(ids.map(i=>[i,true])),att:{}};return{d,ids}}
const by=n=>R.S.players.find(p=>p.name===n).id;
function plan(d){const g=R.G(d);delete g.fp;g.psig='';R.S.savedAt=Date.now()+Math.random();R.planFull(g,false);return g.fp.filter(x=>x.q.every(Boolean))}
function partnerCount(fp,a,b){return fp.filter(x=>{const q=x.q;return (q[0]===a&&q[1]===b)||(q[1]===a&&q[0]===b)||(q[2]===a&&q[3]===b)||(q[3]===a&&q[2]===b)}).length}
function reps(fp){const p={};let r=0;fp.forEach(x=>{[[0,1],[2,3]].forEach(([i,j])=>{const k=[x.q[i],x.q[j]].sort().join();p[k]=(p[k]||0)+1;if(p[k]>1)r++})});return{r,p}}
const L=[1,2,3,2,1,3,2,4,1,2,0,3];
const base=n=>Array.from({length:n},(_,i)=>['P'+(i+1),i%5===4?'f':'m',L[i%12]]);
/* 1. Raj keeps splitting Kia & Joseph as partners (3 sessions) → next plans avoid them as partners */
{const spec=[['Kia','m',2],['Joseph','m',2]].concat(Array.from({length:6},(_,i)=>['M'+(i+1),'m',2]));let before=0,after=0;
 for(let t=0;t<6;t++){const {d}=mk(spec,1);before+=partnerCount(plan(d),by('Kia'),by('Joseph'))}
 const {d}=mk(spec,1),g=R.G(d),K=by('Kia'),J=by('Joseph');
 ['2026-11-15','2026-11-22','2026-11-29'].forEach((dd,i)=>{const a=by('M'+(1+i*2)),b=by('M'+(2+i*2));R.lrnEdit(g,[K,J,a,b],[K,a,J,b],dd);R.lrnEdit(g,[J,K,b,a],[J,a,K,b],dd)});
 const keep=JSON.stringify(R.S.lrn);for(let t=0;t<6;t++){mk(spec,1);R.S.lrn=JSON.parse(keep);after+=partnerCount(plan(d),K,J)}
 ok('Split pair learned → Kia & Joseph rarely partners (before '+before+', after '+after+' in 6 plans)',after<before&&after<=1,'before '+before+' after '+after);
 ok('Rebel’s notes summary shows the split',R.lrnSummary(3).some(s=>/split Kia & Joseph/.test(s)),JSON.stringify(R.lrnSummary(3)))}
/* 2. Raj keeps treating X (label Beginner) as strong in team balance → playing level goes up, label unchanged */
{const spec=[['X','m',0],['A4','m',4],['A3','m',3],['B1','m',1],['B0','m',0],['C2','m',2],['C3','m',3],['C1','m',1]];const {d}=mk(spec,1),g=R.G(d),X=by('X');const v0=R.plv(X);
 for(let i=0;i<8;i++){const dd='2026-11-'+(10+i);R.lrnEdit(g,[X,by('B0'),by('A4'),by('B1')],[X,by('B1'),by('A4'),by('B0')],dd);R.lrnEdit(g,[X,by('A3'),by('B1'),by('B0')],[X,by('B0'),by('A3'),by('B1')],dd)}
 const v1=R.plv(X);ok('Moved up → X plays stronger ('+v0.toFixed(2)+' → '+v1.toFixed(2)+'), label stays',v1>v0+.4&&R.S.players.find(p=>p.id===X).lv===0,'v0 '+v0+' v1 '+v1);
 ok('Playing-level note (info only)',R.plvNotes([X]).length===1,JSON.stringify(R.plvNotes([X])))}
/* 3. level-mix style: Raj rearranges equal teams into strong+weak partners */
{const {d}=mk([['S1','m',4],['S2','m',4],['W1','m',0],['W2','m',0]],1),g=R.G(d),[a,b,c,e]=['S1','S2','W1','W2'].map(by);
 ['2026-11-22','2026-11-29'].forEach(dd=>R.lrnEdit(g,[a,b,c,e],[a,c,b,e],dd));ok('Mix style learned (strong+weak)',R.lrnMix()>0&&R.lrnSummary(5).some(s=>/strong \+ weak/.test(s)),'mix '+R.lrnMix())}
/* 4. forced swaps are not learned (player left) */
{const {d,ids}=mk(base(8),1);const g=R.G(d);R.S.days[d].att[ids[0]]={a:1,l:Date.now()};const r=R.lrnEdit(g,ids.slice(0,4),[ids[4],ids[1],ids[2],ids[3]]);ok('Forced swap (left) not learned',r===false&&!Object.keys(R.S.lrn.pr||{}).length,'learned')}
/* 5. reset */
{R.lrnReset();ok('Reset clears learning',!R.lrnSummary(5).length&&!Object.keys(R.S.lrn.lv).length,'not cleared')}
/* 6. repeat avoidance: 24 players / 4 courts → ~0 partner repeats, all 6 · 9 players / 1 court → repeats spread evenly */
{let tot=0,bad6=0;for(let t=0;t<3;t++){const {d,ids}=mk(Array.from({length:24},(_,i)=>['P'+(i+1),'m',L[i%12]]),4);const fp=plan(d),c={};fp.forEach(x=>x.q.forEach(id=>c[id]=(c[id]||0)+1));
   tot+=reps(fp).r;const v=ids.map(id=>c[id]||0);bad6=Math.max(bad6,Math.max(...v)-Math.min(...v))}
 ok('24 players / 4 courts: partner repeats '+tot+' in 3 plans, games equal (spread '+bad6+')',tot<=1&&bad6<=1,'repeats '+tot+', spread '+bad6)}
{let mx=0,worst=0;for(let t=0;t<3;t++){const {d,ids}=mk(Array.from({length:9},(_,i)=>['P'+(i+1),'m',L[i]]),1);const fp=plan(d),{p}=reps(fp);mx=Math.max(mx,...Object.values(p));
   const per={};Object.entries(p).forEach(([k,v])=>{if(v>1)k.split(',').forEach(id=>per[id]=(per[id]||0)+v-1)});const vs=ids.map(id=>per[id]||0);worst=Math.max(worst,Math.max(...vs)-Math.min(...vs))}
 ok('9 players / 1 court: same partner ≤2×, repeats spread (max pair '+mx+', spread '+worst+')',mx<=2&&worst<=2,'max pair '+mx+' spread '+worst)}
/* 7. item 4: manually entered, back-dated game resets bench / idle */
{const d=R.TODAY();const {ids}=mk(base(8),1,d);const g=R.G(d),now=Date.now();g.st=now-60*60e3;g.en=0;R.S.days[d].time=R.hm(g.st);ids.forEach(id=>{R.S.days[d].att[id]={a:g.st}});
 if(!R.running(g))ok('Item 4 setup',false,'session not running');else{ids.forEach(id=>g.since[id]=now-40*60e3);
  const st=new Date(now-25*60e3),z=n=>String(n).padStart(2,'0');R.ui.ge={d,i:-1,ids:ids.slice(0,4),sa:'21',sb:'15',c:1,st:z(st.getHours())+':'+z(st.getMinutes()),du:'12',w:''};R.geSave();
  const h=g.hist[0],idle=ids.slice(0,4).map(id=>Math.round((Date.now()-R.idleFrom(g,id))/60e3)),other=Math.round((Date.now()-R.idleFrom(g,ids[5]))/60e3);
  ok('Manual back-dated game → idle = now − game end ('+idle.join(',')+' min; bench player '+other+' min)',h&&idle.every(m=>Math.abs(m-Math.round((Date.now()-h.at)/60e3))<=1)&&other>=39,'idle '+idle+' end '+(h&&Math.round((Date.now()-h.at)/60e3)));
  ok('Bench time before the game kept',Math.abs((g.btot[ids[0]]||0)/60-(40-25))<1.5,'btot '+(g.btot[ids[0]]||0)/60)}}
window.__SCHED=out})();
