'use strict';
// First systems update. Keep legacy integer-hour simulation and save keys.
const SPEEDS130=[0,1,2,3,4,5];
let speed130=0, elapsed130=0, busy130=false, lastWall130=performance.now(), learningTab130='realm';
const portrait130=()=>matchMedia('(orientation: portrait)').matches;
function pause130(){speed130=0;elapsed130=0;limited143=false;lastWall130=performance.now();updateSpeed130();}
function blocked130(){let c=screen==='play'?char():null;return !c||document.hidden||portrait130()||!!c.battle||!!c.pendingEvents?.length||!!travel139(c)?.journey?.paused||planEdit70||pwaApplying||storageBlocked;}
function updateSpeed130(){document.querySelectorAll('[data-speed130]').forEach(b=>{b.classList.toggle('primary',Number(b.dataset.speed130)===speed130);b.setAttribute('aria-pressed',String(Number(b.dataset.speed130)===speed130));});let e=document.getElementById('speedStatus130');if(e)e.textContent=typeof SPEED_LABEL143!=='undefined'?rateStatus143():'일시정지';}
function setSpeed130(n){if(!SPEEDS130.includes(n))return;if(n&&planEdit70)planEdit70=false;let c=screen==='play'?char():null;if(n&&(blocked130()||assessmentPeriod142(c)&&n>1)){pause130();notice='중요 사건 또는 학기평가를 먼저 완료하세요.';render();return;}goalStop138=false;speed130=n;elapsed130=0;limited143=false;lastWall130=performance.now();render();updateSpeed130();}
const advanceBefore130=advance;
advance=function(...args){return advanceBefore130.apply(this,args);};
const actBefore130=act;act=function(...args){if(!busy130)pause130();return actBefore130.apply(this,args);};
const openSlotBefore130=openSlot;openSlot=function(...args){pause130();return openSlotBefore130.apply(this,args);};
const goHomeBefore130=goHome;goHome=function(...args){pause130();return goHomeBefore130.apply(this,args);};
// Use the SAME scheduledHour/tick path as manual advance. Never call tick twice.
let lastDraw143=0, lastSave143=0, limited143=false;
function rateStatus143(){return SPEED_LABEL143[speed130]+(speed130===5&&limited143?' · 처리 성능에 따라 느리게 진행 중':'');}
function pulse130(){const now=performance.now(),dt=Math.min(500,Math.max(0,now-lastWall130));lastWall130=now;if(blocked130()){if(speed130){pause130();render();}return;}if(!speed130||busy130||batching)return;const target=elapsed130+dt*RATE143[speed130]/1000;elapsed130=Math.min(target,144);let n=Math.min(144,Math.floor(elapsed130));if(!n)return;let c=char(),beforeAssessment=assessmentPeriod142(c),done=0,stop=false;busy130=true;batching=true;try{for(let i=0;i<n;i++){if(char()!==c||blocked130()||!speed130||goalStop138){stop=true;break;}let old=c.hour;inScheduledHour=true;try{scheduledHour(c)}finally{inScheduledHour=false;}if(c.hour!==old+1){stop=true;if(!goalStop138&&!c.pendingEvents?.length)notice='시간 진행 중단: 행동 시간을 확인하세요.';break;}done++;if(!beforeAssessment&&assessmentPeriod142(c)){notice='학기평가 시작 · 자동 진행 정지';stop=true;break;}if(blocked130()||goalStop138){stop=true;break;}if(performance.now()-now>=10)break;}}catch(e){stop=true;notice='시간 진행 오류: '+e.message;console.error(e);}finally{batching=false;busy130=false;}elapsed130=Math.max(0,elapsed130-done);limited143=target>144||done<n||elapsed130>=72;if(stop||blocked130()||char()!==c){pause130();stop=true;}if(char()===c&&screen==='play'&&(stop||now-lastSave143>=1000)){lastSave143=now;save();}if(stop||now-lastDraw143>=(speed130===5?650:400)){lastDraw143=now;render();}}
setInterval(pulse130,100);
document.addEventListener('visibilitychange',()=>{pause130();if(document.hidden&&!batching&&!storageBlocked)save();});
document.addEventListener('focusin',e=>{if(e.target.matches?.('input,select,textarea')&&!e.target.closest?.('.speed130'))pause130();});
window.addEventListener('pagehide',()=>{pause130();if(!batching&&!storageBlocked)save();});
window.addEventListener('resize',()=>{if(portrait130())pause130();});
