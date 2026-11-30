/* ===== start-up (last file: every module is defined) ===== */
Object.assign(act,SYACT);
migrate();save();render();const H0=document.querySelector('.home');if(H0)H0.classList.add('pre');
/* H3: never auto-login – the account picker opens under the logo animation */
ui.lg={step:'pick'};lgRender();
/* test hooks (headless checks) */
window.RB={get S(){return S},set S(v){S=v},G,planFull,rateInfo,checkGame,fmtOK,gType,isF,isDum,isStrong,powerSet,schedOnce,planCtx,fullSlots,save,render,act,ui,migrate,fullIds,get LAST(){return LASTPLAN},ratings,counts,sendCourt,erSave,snapList,snapTake,dataOnly,scoreErr,gp,get SY(){return SY},syncNow,vStat,allCalc,rebels,vRebels,impText,VIEW,GM,ADMIN,replaceAll,undoRestore,canUndo,fpSync,AUTH,get ACC(){return ACC},lockApp,enterAs,lgPassword,remember,lhash,sha256,liveUrl,benchRows,rotCourts,subsPoll,lclPoll,hKey,get ui(){return ui},planLive,nextFor,saveGame,justPlayed,onCourt,clashOf,fpDone,fpCur,qOf,assignGame,waLive,TODAY,autoNext,rebelUpdate,rebelCheck,rbTimes,inOT,fullMin,bookStart,
  /* v25 */cpTimes,cpTargets,cpReport,rbThink,get RBM(){return RBM},rbH,addCourt,courtRate,courtEnd,courtStart,rbAheadOpts,rbAddBonus,rbSpare,rbBlink,get RC(){return RC},rbSync,footRender,chatRender,rbReact,lgPassword,lgAfter,get SPR(){return SPR},rbSnap};
/* v27 test hooks */Object.assign(window.RB,{shOf,shLab,pbInit,pbFill,pbOut,pbErr,pbType,PB,entries,entSave,cpb,othPb,shuttlePrice});/* v26.1 test hooks */Object.assign(window.RB,{lrnEdit,plv,lrnPair,lrnMix,lrnReset,lrnSummary,plvNotes,resAdj,geSave,benchPlayed,idleFrom,recordOverride,running,TODAY,tms,hm,rebelNotes});
