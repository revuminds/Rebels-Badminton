/* v27 #1: shared "Paid by" on every expense. Runs inside the app page (window.RB): python3 tests/v261_test.py v27_check.js */
(function(){const R=window.RB,out=[],ok=(name,c,msg)=>out.push({name,ok:!!c,msg:c?'ok':msg,info:''});
try{if(!R.ACC.admin)R.remember('admin','admin','testpw1','');R.enterAs('admin','admin')}catch(e){}
Object.assign(R.ui,{scr:'app',tab:'finance',fsub:'kitty',ks:{m:'session'}});
const S=R.S,d='2026-11-22',fut='2027-01-10';
S.players=[{id:'r',name:'Raj',lv:2,sx:'m'},{id:'s',name:'Siraj',lv:2,sx:'m'},{id:'p1',name:'P One',lv:2,sx:'m'}];S.orgs=['r','s'];
S.days={};S.games={};S.fin={};S.ent=[];S.eid=1;S.def=Object.assign(S.def||{},{spt:12});
S.days[d]={sch:1,time:'10:00',loc:'T',courts:[{n:'C1',h:2}],on:{p1:true},att:{}};
const all=()=>R.rebels({m:'all'}).o,near=(a,b)=>Math.abs(a-b)<.01;
/* 1. shared 1900 shuttle stock, equal split → 950 each in Put in */
const ui=R.ui;ui.ent={t:'stock',d:'2026-11-20',amt:'1900',tubes:'25',note:'',by:'r',pb:R.pbInit('r',null)};
R.act.pbt('s','ent');let pb=ui.ent.pb;
ok('Tick 2nd organizer → equal split 950 / 950',pb.ids.join()==='r,s'&&pb.amt.r==='950'&&pb.amt.s==='950',JSON.stringify(pb));
R.entSave();let o=all();ok('Shared 1900 → each 950 shuttles in Put in',near(o.r.shut,950)&&near(o.s.shut,950),JSON.stringify([o.r.shut,o.s.shut]));
ok('Shuttle price unchanged (1900 ÷ 300 = 6.33)',near(R.shuttlePrice(),1900/300),R.shuttlePrice());
/* 2. uneven 1000 / 900 by typing Siraj's amount */
R.act.entedit(R.S.ent[0].id);pb=ui.ent.pb;R.pbType('ent','s','1000');
ok('Typing Siraj 1000 re-fills Raj 900',pb.amt.r==='900'&&pb.amt.s==='1000',JSON.stringify(pb.amt));
R.entSave();o=all();ok('Uneven split → Siraj 1000 · Raj 900 in Put in',near(o.s.shut,1000)&&near(o.r.shut,900),JSON.stringify([o.r.shut,o.s.shut]));
const lab=R.shLab(R.S.ent[0].by,R.S.ent[0].sh,R.S.ent[0].amt);ok('Entry label "Raj 900 · Siraj 1,000"',/Siraj 1,000/.test(lab)&&/Raj 900/.test(lab),lab);
ok('Entries list shows the split',R.entries({m:'all'}).some(x=>/Siraj 1,000/.test(x.wl||'')),JSON.stringify(R.entries({m:'all'}).map(x=>x.wl)));
/* 3. bad split refused */
pb=R.pbInit('r',null);pb.ids.push('s');pb.amt={r:'1000',s:'800'};ok('Amounts not adding up → error with difference',/difference AED 100/.test(R.pbErr(pb,1900)),R.pbErr(pb,1900));
R.act.entedit(R.S.ent[0].id);R.act.pbeq('','ent');ok('Split equally resets',ui.ent.pb.amt.r==='950'&&ui.ent.pb.amt.s==='950',JSON.stringify(ui.ent.pb.amt));ui.ent=null;
/* 4. old single-payer entry unchanged */
R.S.ent.push({id:'old1',t:'oth',d:'2026-11-01',amt:200,by:'r',note:'nets'});o=all();ok('Old single Paid by → 100% to Raj',near(o.r.oth,200)&&near(o.s.oth,0),JSON.stringify([o.r.oth,o.s.oth]));
/* 5. session court + other expense shared, court package shared */
R.S.fin[d]={court:'220',cby:'r',csh:{r:120,s:100},fee:'25',used:10,paid:{p1:{m:'cash',by:'s'}},oth:[{lab:'Water',amt:30,by:'s',sh:{s:15,r:15}}]};
R.S.ent.push({id:'pk1',t:'pkg',d:'2026-11-01',amt:400,by:'s',sh:{s:200,r:200},loc:'T',nc:1,hrs:2,dates:[fut]});
R.S.days[fut]={sch:1,time:'10:00',loc:'T',courts:[{n:'C1',h:2}],on:{},att:{}};
o=all();ok('Court booking 120/100 + package 200/200 → courts Raj 320 · Siraj 300',near(o.r.courts,320)&&near(o.s.courts,300),JSON.stringify([o.r.courts,o.s.courts]));
ok('Other 15/15 + old 200 → Raj 215 · Siraj 15',near(o.r.oth,215)&&near(o.s.oth,15),JSON.stringify([o.r.oth,o.s.oth]));
/* 6. balances add up to kitty; payback moves balance */
let A=R.rebels({m:'all'}),sp=Object.values(A.o).reduce((a,x)=>a+x.pos,0);ok('Σ organizer balances = kitty balance',near(sp,A.bal),sp+' vs '+A.bal);
R.S.ent.push({id:'pb1',t:'pay',d:'2026-11-25',amt:50,from:'s',to:'r'});const b2=all();ok('Payback Siraj → Raj 50 moves balances',near(b2.r.pos-A.o.r.pos,50)&&near(b2.s.pos-A.o.s.pos,-50),'');
/* 7. Kitty court editor saves at once; changing court price re-splits */
ui.fsel=d;ui.cpb=null;R.pbType('cby','r','150');ok('Kitty court: type Raj 150 → Siraj 70, saved',R.S.fin[d].csh.r===150&&R.S.fin[d].csh.s===70,JSON.stringify(R.S.fin[d].csh));
R.act.pbt('s','cby');ok('Untick Siraj → single payer, no shares',!R.S.fin[d].csh&&R.S.fin[d].cby==='r',JSON.stringify(R.S.fin[d]));
/* 8. Kitty "Other" add with two payers */
const n0=R.S.fin[d].oth.length;ui.opb=R.pbInit('r',null);R.act.pbt('s','oth');ui.oamt='40';ui.olab='Tape';R.render();
const oi=document.querySelector('#oamt');if(oi)oi.value='40';const li=document.querySelector('#olab');if(li)li.value='Tape';
if(oi)R.act.addoth();const ad=R.S.fin[d].oth[n0];ok('Other expense "Tape" 40 shared 20/20',oi&&ad&&ad.sh&&ad.sh.r===20&&ad.sh.s===20,JSON.stringify(ad||null)+' oamt '+!!oi);
/* 9. screens render without errors */
let err='';try{R.vRebels()}catch(e){err=String(e)}ok('Rebels tab renders',!err,err);
ui.bk=null;R.act.bkedit(d);R.act.pbt('s','bk');err='';let h='';try{h=R.render()||document.body.innerHTML}catch(e){err=String(e)}
ok('Court booking dialog shows 2 share boxes',!err&&document.querySelectorAll('[data-i="pb_bk"]').length===2,err||String(document.querySelectorAll('[data-i="pb_bk"]').length));
ui.bk=null;R.render();
window.__SCHED=out})();
