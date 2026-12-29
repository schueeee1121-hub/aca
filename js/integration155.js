'use strict';
// v1.55 UI and interactive events; no changes to the existing growth, tuition, or exam formulas.
function activityDesc155(v){return PLACES116[v]?.desc||TRAIN_DESC51[v]||ACT146[v]?.desc||'';}
const statusBefore155=status04;
status04=function(c){return '<div class="panel"><h3>기본 정보</h3><div class="grid"><p>종족 · '+esc(c.race)+'</p><p>출신 · '+esc(originLabel143(c.race,c.origin))+'</p></div></div>'+statusBefore155(c);};

function majorProgress155(c){
 let a=academy(c),s=academyState153(c),term=termIndex120(c),l=s.termCredits[String(term)];
 return '<section class="panel majorProgress155"><h3>전공별 학점</h3>'+['major','second',...(a.extraMajors154||[]).map((_,i)=>'extra:'+i)].filter(k=>k==='major'||k==='second'&&a.second||extraKey154(k)).map(k=>{
  let major=majorForKey154(a,k),cap=COURSE[k==='major'?'major':'second'].cap,earned=Math.max(0,l?.earned?.[k]||0),possible=Math.max(0,Number.isFinite(l?.possible?.[k])?l.possible[k]:TUNE153.termMajorCredits),pass=!possible||earned/possible+1e-9>=TUNE153.probationRate;
  return '<div class="panel"><b>'+esc(major)+'</b><div class="row"><span>누적 졸업 학점</span><b>'+fmt(a.credits[k]||0)+' / '+cap+'</b></div><progress max="'+cap+'" value="'+Math.min(cap,a.credits[k]||0)+'"></progress><div class="row"><span>이번 학기 이수</span><b>'+fmt(earned)+' / '+fmt(possible)+'</b></div><progress max="'+Math.max(1,possible)+'" value="'+Math.min(possible,earned)+'"></progress><small>'+(pass?'최소 이수 기준 충족':'최소 이수 기준 미달')+' · 30%'+(term<s.probationStartTerm?' · 이번 학기 미달 판정 유예':'')+'</small></div>';
 }).join('')+'</section>';
}
// Keep one result list. The assessment panel retains the player's detailed scores;
// the rank panel retains the entire cohort and scholarships.
const assessmentBefore155=assessmentUI114;
assessmentUI114=function(c){
 let h=assessmentBefore155(c),r=academy(c).assess114?.filter(x=>x.rows).at(-1);
 if(!r||!h)return h;
 let own=r.rows.find(x=>x.i===8),start=h.indexOf('<p>최근 성적:');
 if(start<0)return h;
 let from=h.indexOf('</p>',start)+4,end=from;
 while(h.startsWith('<div class="row">',end)){let close=h.indexOf('</div>',end);if(close<0)break;end=close+6;}
 let detail=own?'<div class="row"><span>내 평가 성적</span><small>실전 '+fmt(own.practical)+' · 이론 '+fmt(own.theory)+' · 숙련 '+fmt(own.skill)+'</small></div>':'';
 return h.slice(0,from)+detail+h.slice(end);
};
const rankBefore155=npcUI60;npcUI60=function(c,part='both'){
 let h=rankBefore155(c,part),r=academy(c).assess114?.filter(x=>x.rows).at(-1);
 if(part==='social'||!r)return h;
 return h.replace('최근 학기 평가 총점(300점 만점) 기준입니다.','최근 학기 평가 환산 총점 기준 · 300점 만점');
};
// Added skill/technique entries use the existing discovered-only search, filters and cards.
const dexRowsBefore155=dexRows138;
dexRows138=function(k){
 let d=dexState148(),a=dexRowsBefore155(k);if(k!=='skills')return a;
 return a.concat([...new Set(d.aura148)].filter(k=>AURAS148[k]).map(k=>{
 let x=AURAS148[k];return {name:x.name,kind:'오러',desc:'계통: '+x.kind+' · '+x.values.map((v,i)=>ASPECT148[i]+' '+v+'/100').join(' · ')+' · '+x.desc};
 }),[...new Set(d.tech148)].filter(k=>TECH148[k]).map(k=>{let x=TECH148[k];return {name:x.name,kind:'기술',desc:(x.grade==null?'':GRADES148[x.grade]+' · ')+(x.desc||'발견한 기술')};}));
};
const dexTotalBefore155=dexTotal140,dexCountBefore155=dexCount140;
dexTotal140=k=>dexTotalBefore155(k)+(k==='skills'?Object.keys(AURAS148).length+Object.keys(TECH148).length:0);
dexCount140=k=>dexCountBefore155(k)+(k==='skills'?new Set(dexState148().aura148.filter(k=>AURAS148[k])).size+new Set(dexState148().tech148.filter(k=>TECH148[k])).size:0);
dexUI104=oldDexUI148;

// The previous manual forest/roam chances are the initial *hourly* values.
// Forest terrain on a journey qualifies as forest; every other location uses roam.
const SPIRIT_CHANCE155=Object.freeze({roam:.00001,forest:.02});
function spiritSource155(c){let w=travel139(c);return w.journey?w.journey.edges?.[0]?.terrain==='forest'?'forest':'roam':w.place==='forest'?'forest':'roam';}
function spiritChance155(c,source){return clamp(SPIRIT_CHANCE155[source]*(.5+spiritAffinity115(c)/100),0,1);}
let spiritAct155=null,eventResolving155=false;
const canManualBefore155=canManual146;
canManual146=function(c,h=2){return spiritAct155===c?!!c&&!c.battle&&c.fatigue<=85&&!storageBlocked&&!statusBlocks140(c,'other'):canManualBefore155(c,h);};
function spiritAction155(c,h,fn){
 if(spiritAct155!==c||!c||c.battle)return; // only the event can act on an encountered spirit
 // Travel route/progress stays unchanged. Time is spent interacting, not moving;
 // scheduled class time remains missed, as with other interruptions.
 for(let i=0;i<h;i++){let old=c.hour;try{c.hour+=i;missSchool139(c);}finally{c.hour=old;}}
 fn();
}
function pushEvent155(c,e){(c.pendingEvents??=[]).push(e);pause130();}
function spiritEvent155(c){
 let sp=sys146(c).encounter;if(!sp)return false;let queue=c.pendingEvents??=[];
 let old=queue.find(e=>e.kind155==='spirit'||e.title==='정령과 조우');
 if(old){if(old.kind155==='spirit'&&old.spiritId!==sp.id){queue.splice(queue.indexOf(old),1);return spiritEvent155(c);}
  old.kind155='spirit';old.spiritId=sp.id;old.body=spiritName146(sp)+'을 만났습니다.';return true;}
 if(queue.length||c.battle)return false;
 pushEvent155(c,{kind155:'spirit',spiritId:sp.id,title:'정령과 조우',body:spiritName146(sp)+'을 만났습니다.',rarity:Math.min(7,sp.rank)});return true;
}
function withSpirit155(c,fn){let before=spiritAct155;spiritAct155=c;try{return fn();}finally{spiritAct155=before;}}
function chooseSpirit155(choice){
 let c=char(),sp=c&&sys146(c).encounter,e=c?.pendingEvents?.[0];
 if(!c||c.battle||!sp||e?.kind155!=='spirit'||e.spiritId!==sp.id||eventResolving155)return;
 if(choice==='leave'){c.pendingEvents.shift();sys146(c).encounter=null;log(c,'정령과의 조우 종료');save();render();return;}
 let allowed=withSpirit155(c,()=>choice==='approach'?canManual146(c,4):choice==='contract'&&canContract146(c));
 if(!allowed)return;
 pause130();c.pendingEvents.shift();eventResolving155=true;let oldBatch=batching;batching=true;
 try{withSpirit155(c,()=>choice==='approach'?approachSpirit146():contractSpirit146());}
 finally{batching=oldBatch;eventResolving155=false;}
 if(char()===c){refreshEvents155(c);save();}render();
}
function examYear155(c){return calendarParts120(c).year;}
function examAttempted155(c){return Math.floor(c.hour/24)-(academy(c).attemptDay??-Infinity)<30;}
function examAvailable155(c){
 return !!c&&academy(c).status==='applicant'&&examDate148(c)&&atCampus139(c)&&!examAttempted155(c)&&c.examDeclined155!==examYear155(c);
}
function queueExam155(c){
 if(!c||c.battle||academy(c).status!=='applicant'||!examDate148(c)||examAttempted155(c)||c.examDeclined155===examYear155(c))return false;
 let year=examYear155(c),queue=c.pendingEvents??=[],old=queue.find(e=>e.kind155==='exam'||e.title==='정기 입학시험');
 if(old){old.kind155='exam';old.year155=year;old.body='정기 입학시험일입니다.';return true;}
 if(queue.length)return false;
 if(examAvailable155(c)){pushEvent155(c,{kind155:'exam',year155:year,title:'정기 입학시험',body:'정기 입학시험이 시작되었습니다.',rarity:0});return true;}
 if(c.examAway155!==year){c.examAway155=year;pushEvent155(c,{title:'입학시험일',body:'오늘은 2월 1일입니다. 아르카디아 학술도시에 당일 도착하면 응시할 수 있습니다.',rarity:0});return true;}
 return false;
}
const enterExamBefore155=enterExam;
// Old entry points may no longer bypass the location/permit restriction (including special exams).
enterExam=function(){let c=char();if(!c||!examAvailable155(c)||c.battle||storageBlocked){notice='아르카디아 현지에서 입학시험일에만 응시할 수 있습니다.';render();return;}if(eventResolving155)return enterExamBefore155();queueExam155(c);save();render();};
function chooseExamMajor155(v){let c=char();if(c?.pendingEvents?.[0]?.kind155==='exam'&&examAvailable155(c)&&playerMajor147(v)&&Object.hasOwn(MAJORS,v)){academy(c).major=v;save();render();}}
function examEarlyBlocked156(c){if(age(c)>=15)return false;let a=academy(c),g=admissionGate153(c);if(!g.eligible)return true;let r=admissionScore(c);return a.major==='암살학부'?g.talent<TUNE153.talentS:r.talent<TUNE153.talentS||r.practice<75||r.theory<65;}
function examName156(c){return academy(c).major==='암살학부'?(age(c)<15?'암살학부 조기 특별평가':'암살학부 특별평가'):age(c)<15?'특별 조기 입학시험':'정기 입학시험';}
function chooseExam155(choice){
 let c=char(),e=c?.pendingEvents?.[0];if(!c||e?.kind155!=='exam'||eventResolving155||c.battle)return;
 if(choice==='decline'){if(examAvailable155(c))c.examDeclined155=examYear155(c);else c.examAway155=examYear155(c);c.pendingEvents.shift();save();render();return;}
 if(choice!=='take'||!examAvailable155(c)||storageBlocked||!playerMajor147(academy(c).major)||examEarlyBlocked156(c))return;
 let a=academy(c),before=a.attemptDay,examName=examName156(c),oldBatch=batching;pause130();c.pendingEvents.shift();eventResolving155=true;batching=true;
 try{enterExamBefore155();}
 finally{eventResolving155=false;batching=oldBatch;}
 if(char()===c){
  if(a.attemptDay!==before&&a.exam){let r=a.exam;c.pendingEvents=c.pendingEvents.filter(e=>!['아카데미 합격','입학 불합격'].includes(e.title));let resultName=examName==='정기 입학시험'?'입학시험':examName;pushEvent155(c,{title:resultName+(r.pass?' 합격':' 불합격'),body:r.score+'점 · '+(r.rank===999?'순위 없음':r.rank+'위')+' · 장학금 '+(r.pass?a.scholarship:0)+'%'+(r.reason?' · '+r.reason:'')+(r.pass?'':' · 다음 해 2월 1일 재응시'),rarity:r.pass?Math.min(7,Math.floor(r.score/15)):0,fail:!r.pass});}
  refreshEvents155(c);save();
 }render();
}
function refreshEvents155(c){
 if(!c||c.battle||eventResolving155)return;
 // Prioritize the dated exam, then an unresolved encounter. Preserve other queued events.
 queueExam155(c);spiritEvent155(c);
}
const tickBefore155=tick;
tick=function(c,h){
 let before=c.hour,source=spiritSource155(c),result=tickBefore155(c,h);
 if(!result||c.hour<=before||char()!==c)return result;
 if(!eventResolving155){queueExam155(c);
  if(!c.battle&&!state148(c).blockExternal&&!sys146(c).encounter&&Math.random()<1-Math.pow(1-spiritChance155(c,source),c.hour-before))discoverSpirit146(c,source);
  spiritEvent155(c);
 }
 return result;
};
const eventBefore155=eventUI;
eventUI=function(c){
 let e=c.pendingEvents?.[0];if(!e)return eventBefore155(c);
 if(e.kind155==='spirit'){
  let sp=sys146(c).encounter;if(!sp||sp.id!==e.spiritId)return eventBefore155(c);
  let a=withSpirit155(c,()=>canManual146(c,4)),k=withSpirit155(c,()=>canContract146(c));
  let buttons='<p>호감도 '+fmt(sp.aff)+' / 100 · '+esc(SPIRIT_SELF146[sp.rank])+'</p><p class="mini">'+(sp.aff<30?'호감도 30 이상 필요':k?'계약 시도 가능':'계약 역량·마나·계약 가능 수 또는 상태 조건 미충족')+'</p><div class="actionrow"><button onclick="chooseSpirit155(\'approach\')" '+(a?'':'disabled')+'>관계 형성 · 4시간</button><button onclick="chooseSpirit155(\'contract\')" '+(k?'':'disabled')+'>계약 시도 · 2시간</button><button onclick="chooseSpirit155(\'leave\')">떠나기</button></div>';
  return card111(e,'dismissEvent()').replace('<button onclick="dismissEvent()">확인</button>',buttons);
 }
 if(e.kind155==='exam'){
  let can=examAvailable155(c),a=academy(c),blocked=examEarlyBlocked156(c);e.title=examName156(c);
  let body=can?'<label>지원 학부<select onchange="chooseExamMajor155(this.value)">'+Object.keys(MAJORS).filter(playerMajor147).map(m=>'<option '+(a.major===m?'selected':'')+'>'+esc(m)+'</option>').join('')+'</select></label>'+admissionOverview153(c)+'<div class="actionrow"><button class="primary" onclick="chooseExam155(\'take\')" '+(playerMajor147(a.major)&&!blocked?'':'disabled')+'>'+(a.major==='암살학부'?'특별평가':'시험 응시')+' · 4시간</button><button onclick="chooseExam155(\'decline\')">이번 시험 포기</button></div>':'<p>아르카디아 현지에 도착해야 응시할 수 있습니다.</p><button onclick="chooseExam155(\'decline\')">확인</button>';
  return card111(e,'dismissEvent()').replace('<button onclick="dismissEvent()">확인</button>',body);
 }
 return eventBefore155(c);
};
const dismissBefore155=dismissEvent;
dismissEvent=function(){let c=char(),e=c?.pendingEvents?.[0];if(e?.kind155==='spirit')return chooseSpirit155('leave');if(e?.kind155==='exam')return chooseExam155('decline');return dismissBefore155();};
const academyBefore155=academyUI;
academyUI=function(c){
 let a=academy(c),h=academyBefore155(c);if(a.status!=='applicant')return h+(a.exam?'<div class="panel"><h3>최근 입학시험</h3><p>'+a.exam.score+'점 · '+(a.exam.pass?'합격':'불합격')+' · '+(a.exam.rank===999?'순위 없음':(a.exam.rank??admissionRank118(a.exam.score))+'위')+' · 장학금 '+(a.exam.pass?a.scholarship:0)+'%</p></div>':'');
 h=h.replace(/<button[^>]*onclick="enterExam\(\)"[^>]*>[^<]*<\/button>/g,'')
  .replace(/<p><small>[^<]*매년 2월 1일 응시 필수[^<]*<\/small><\/p>/,'')
  .replace(/<p>최근 시험:[^<]*<\/p>/,'')
  .replace(/<b>입학시험: 매년 2월 1일<\/b>(?:<p>오늘은 입학시험일입니다\.<\/p>)?/,'').replace(/<div class="panel"><\/div>/g,'');
 if(!h.includes('aria-label="입학 자격"'))h+=admissionOverview153(c);
 return h+'<div class="panel"><h3>입학시험</h3><p>매년 2월 1일 · 아르카디아 현지 이벤트 응시</p>'+(a.exam?'<p>최근 시험: '+a.exam.score+'점 · '+(a.exam.pass?'합격':'불합격')+(a.exam.rank===999?' · 순위 없음':' · '+(a.exam.rank??admissionRank118(a.exam.score))+'위')+'</p>':'')+'</div>';
};
// Ensure newly loaded legacy encounters and arrival on exam day cannot be missed.
// Refresh before layout renders, not after the event dialog has already been constructed.
const renderBefore155=render;
render=function(){if(!batching&&!eventResolving155&&screen==='play'&&char()){let c=char(),before=c.pendingEvents?.length||0;refreshEvents155(c);if((c.pendingEvents?.length||0)!==before)save();}return renderBefore155();};
