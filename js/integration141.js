'use strict';
// Away from campus, show the same vacation timetable the hourly engine executes.
const regularBefore141=regularSchedule114;regularSchedule114=function(c){if(academy(c).status!=='student'||atCampus139(c))return regularBefore141(c);return customPlan(c,'vac').map((v,h)=>({s:h,e:h+1,type:v==='rest'?'rest':v==='free'?'free':'train',name:PLAN_OPTIONS.find(x=>x[0]===v)?.[1]||v,activity:v})).reduce((a,b)=>{let z=a.at(-1);if(z&&z.activity===b.activity)z.e=b.e;else a.push(b);return a},[]);};
const scheduleBefore141=schedule;schedule=function(c){return academy(c).status==='student'&&!atCampus139(c)?regularSchedule114(c):scheduleBefore141(c);};
const advanceBefore141=advance;advance=function(hours,activity){if(!Number.isInteger(hours)||hours<1||hours>8760||batching||busy130||storageBlocked)return;let c=char();if(!c)return;let speed=speed130;try{return advanceBefore141(hours,activity);}finally{lastWall130=performance.now();elapsed130=0;if(char()===c&&screen==='play'&&!c.pendingEvents?.length&&!c.battle&&!goalStop138&&!(periodRunning142&&assessmentPeriod142(c))&&!blocked130()){speed130=speed;updateSpeed130();}}};
// The user's explicit age decision applies to all unfinished drafts, not existing lives.
const createBefore141=create;create=function(){if(draft)draft.age=10;return createBefore141();};
const editBefore141=edit;edit=function(k,v){if(k==='age')return;return editBefore141(k,v);};
for(const d of Object.values(db.drafts||{}))if(d&&typeof d==='object')d.age=10;
// Legacy settlements may store a plan selection in their old location map. Keep existing options readable.
if(!storageBlocked)save();
