'use strict';
let periodRunning142=false;
function assessmentPeriod142(c){let q=c&&assessmentInfo114(c);return !!q&&q.day>=0;}
function periodBlocked142(c){return !c||!!c.battle||!!c.pendingEvents?.length||assessmentPeriod142(c)||!!travel139(c)?.journey?.paused;}
function periodAdvance142(h){let c=char();if(![24,168,720,8760].includes(h)||periodRunning142||batching||busy130)return;if(periodBlocked142(c)){notice='학기평가 또는 중요 사건을 먼저 완료하세요.';render();return;}periodRunning142=true;try{advance(h);}finally{periodRunning142=false;if(char()===c&&(assessmentPeriod142(c)||c.pendingEvents?.length||c.battle||goalStop138)){pause130();save();render();}}}
const realmBefore142=realmUI;realmUI=function(c){let h=realmBefore142(c),left=Math.max(0,(energy(c).cool||0)-c.hour);return (left?`<div class="panel mini">경지 재도전까지 ${left}시간 남음 · 성공 및 실패 후 24시간 제한</div>`:'')+h;};
