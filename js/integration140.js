'use strict';
// v1.40 integration. Loaded after travel and before the final layout render.
const clone140=x=>JSON.parse(JSON.stringify(x));
const object140=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const PLAN_KEYS140=['pre','weekday119','weekend','vac'];
const AUTO_DEFAULT140={mana:true,status:true,breakthrough:false};
const PRESET_LIMIT140={plan:10,creation:5,backup:10};
function auto140(c){let p=plan(c);if(!object140(p.auto140))p.auto140={...AUTO_DEFAULT140};for(const [k,v] of Object.entries(AUTO_DEFAULT140))if(typeof p.auto140[k]!=='boolean')p.auto140[k]=v;return p.auto140;}
function migrate140(x){
 if(!object140(x))return false;let changed=false;
 for(const k of ['planPresets140','creationPresets140','backups140'])if(!Array.isArray(x[k])){x[k]=[];changed=true;}
 if(x.update140!==1){for(const d of Object.values(x.drafts||{}))if(object140(d)){
  d.gpLegacy140??={};for(const t of d.gpTraits||[])if(['허약','단명'].includes(t))d.gpLegacy140[t]=t==='단명'?25:20;
  const invalid=(d.rpTraits||[]).filter(t=>!TRAITS[t]?.rp);if(invalid.length){d.legacyRpTraits140=invalid;d.rpTraits=d.rpTraits.filter(t=>TRAITS[t]?.rp>0);}
 }x.update140=1;changed=true;}
 return changed;
}
// New choices must be legal at selection AND at creation. Existing paid characters are untouched.
function creationTraitAllowed140(d,t){return traitAvailable140(t)&&!(highElf140(d)&&['자연 친화력','정령 친화력'].includes(t));}
const toggleBefore140=toggleTrait;toggleTrait=function(t,k){let d=draft;if(!d||!['gpTraits','rpTraits'].includes(k)||!Array.isArray(d[k]))return;if(!d[k].includes(t)&&(k==='gpTraits'?!penaltyAllowed140(t,d):!creationTraitAllowed140(d,t)))return;const old=d[k].includes(t);toggleBefore140(t,k);if(old&&!d[k].includes(t)&&d.gpLegacy140&&k==='gpTraits'){delete d.gpLegacy140[t];persistDraft();render();}};
const createBefore140=create;create=function(){let d=draft;if(!d)return;if((d.gpTraits||[]).some(t=>!penaltyAllowed140(t,{gpTraits:[]})||!traitAvailable140(t)||d.traits.includes(t))||(d.rpTraits||[]).some(t=>!TRAITS[t]?.rp||!creationTraitAllowed140(d,t)||d.traits.includes(t)||speciesTraits137(d).includes(t))||new Set([...d.gpTraits,...d.rpTraits]).size!==d.gpTraits.length+d.rpTraits.length||[...new Set([...allTraits137(d),...(d.gpTraits||[]),...(d.rpTraits||[])])].some(t=>traitConflict137(d,t))){notice='특성 조합 또는 선택 조건을 확인하세요.';render();return;}return createBefore140();};
// Existing merchant lives retain their old management. New merchant-family lives keep ordinary trade and support only.
const merchantUIBefore140=merchantUI119;merchantUI119=c=>c.created140?'':merchantUIBefore140(c);
const merchantBefore140=merchant119;merchant119=function(...a){if(!char()?.created140)return merchantBefore140(...a);};
// Track real completed activities, not inactivity or elapsed travel. Nested and parallel training share one hourly context.
let activity140=null;
function withActivity140(c,flags,fn){if(!c)return fn();if(activity140?.c===c){Object.assign(activity140.flags,flags);return fn();}let old=activity140;activity140={c,flags:{...flags}};try{return fn();}finally{activity140=old;}}
function mark140(c,k){if(activity140?.c===c)activity140.flags[k]=1;}
function flagsForAction140(k){let a=PLACES116[k]?.action||k,kind=actionKind140(a);if(kind==='neutral')return a==='rest'?{rest:1}:{};let flags={routine:1,focus:1};if(kind==='physical')flags.physical=1;if(kind==='mana')flags.mana=1;if(a==='intellect')flags.explore=1;if(a==='locHoly')flags.faith=1;return flags;}
function activityBlock140(c,kind){if(!c||!statusBlocks140(c,kind))return false;if(!batching){notice='현재 상태에서는 활동하기 어렵습니다. 상태창에서 회복 방법을 확인하세요.';render();}return true;}
const statBefore140=statGrowth135;statGrowth135=function(c,i,b){let m=statusGrowth140(c,i);return m?statBefore140(c,i,b)*m:0;};
const fieldBefore140=fieldGrowth135;fieldGrowth135=function(c,i,b){let m=statusGrowth140(c,i,true);return m?fieldBefore140(c,i,b)*m:0;};
const trainBefore140=train;train=function(i,h=2){let c=char();if(!c||!ACTIVE.includes(i))return;let kind=isPhysical140(i)?'physical':isMana140(i)?'mana':'other';if(activityBlock140(c,kind))return;return withActivity140(c,flagsForAction140('s'+i),()=>trainBefore140(i,h));};
const comboBefore140=comboTrain;comboTrain=function(c,k,secondary=false){if(activityBlock140(c,actionKind140(k)))return;return withActivity140(c,flagsForAction140(k),()=>comboBefore140(c,k,secondary));};
const restBefore140=rest;rest=function(h=8){let c=char();return withActivity140(c,{rest:1},()=>restBefore140(h));};
function classKind140(c,k){if(['common','elective'].includes(k))return 'other';let m=majorForKey154(academy(c),k);return ['기사학부','암살학부'].includes(m)?'physical':['마법학부','정령학부','신성학부'].includes(m)?'mana':'other';}
const classBefore140=classAction;classAction=function(k,...a){let c=char();if(!c)return false;let kind=classKind140(c,k);if(activityBlock140(c,kind))return false;let f={routine:1,focus:1,explore:1};if(kind==='physical')f.physical=1;if(kind==='mana')f.mana=1;if((k==='major'||k==='second'||k==='practice'||extraKey154(k))&&majorForKey154(academy(c),k)==='신성학부')f.faith=1;let prior=activity140?.c===c?{...activity140.flags}:null,oldHour=c.hour;let ok=withActivity140(c,f,()=>classBefore140(k,...a));if(prior&&c.hour===oldHour&&!ok&&activity140?.c===c)activity140.flags=prior;return ok;};
const knowledgeBefore140=studyKnowledge137;studyKnowledge137=function(i){let c=char();if(activityBlock140(c,'other'))return;return withActivity140(c,{routine:1,focus:1,explore:1},()=>knowledgeBefore140(i));};
const craftBefore140=selfCraft137;selfCraft137=function(k){let c=char();if(activityBlock140(c,'other'))return;return withActivity140(c,{routine:1,focus:1,craft:1},()=>craftBefore140(k));};
const npcBefore140=npcAction60;npcAction60=function(i,k){let c=char();if(activityBlock140(c,'other'))return;return withActivity140(c,{social:1,...(k==='study'||k==='lesson'?{focus:1,explore:1,routine:1}:{})},()=>npcBefore140(i,k));};
const studyBefore140=study;study=function(i){let c=char();if(activityBlock140(c,'other'))return;return withActivity140(c,{focus:1,explore:1},()=>studyBefore140(i));};
const useSkillBefore140=useSkill;useSkill=function(i){let c=char();if(!c||!SKILLS[i]||activityBlock140(c,'mana'))return;return withActivity140(c,{routine:1,focus:1,mana:1},()=>useSkillBefore140(i));};
const extraTrainBefore140=trainExtraRealm137;trainExtraRealm137=function(k){let c=char();if(activityBlock140(c,k==='spirit'?'physical':'mana'))return;return withActivity140(c,{routine:1,focus:1,[k==='spirit'?'physical':'mana']:1},()=>extraTrainBefore140(k));};
const spiritBefore140=receiveSpirit137;receiveSpirit137=function(){let c=char();if(activityBlock140(c,'physical'))return;return withActivity140(c,{focus:1,physical:1},()=>spiritBefore140());};
const illegalBefore140=illegalLearn118;illegalLearn118=function(i){let c=char();if(activityBlock140(c,'mana'))return;return withActivity140(c,{focus:1,explore:1,mana:1},()=>illegalBefore140(i));};
const gatherBefore140=gather115;gather115=function(k){let c=char();if(activityBlock140(c,'physical'))return;return withActivity140(c,{physical:1},()=>gatherBefore140(k));};
// The existing tick path still owns time, school, economy, NPCs, story, world and reincarnation.
const tickBefore140=tick;tick=function(c,h){let old=c.hour,flags=activity140?.c===c?{...activity140.flags}:{};if(activity140?.c===c)activity140.flags={};let ok=tickBefore140(c,h);if(ok&&c.hour>old){let elapsed=c.hour-old;statusTick140(c,elapsed,flags,old);let exp={};for(const [k,v] of Object.entries(flags))if(v&&k!=='rest'&&k!=='mana')exp[k]=elapsed;if(!flags.rest)recordExperience140(c,exp,elapsed);}return ok;};
// Explicit abandonment/fulfillment of a long goal; merely being idle never counts against traits.
const checkGoalsBefore140=checkGoals138;checkGoals138=function(c){let before=c?new Set(goals138(c).filter(g=>g.done).map(g=>g.id)):new Set();checkGoalsBefore140(c);if(!c||char()!==c||screen!=='play')return;for(const g of goals138(c))if(g.done&&!before.has(g.id)&&Number.isFinite(g.registered140)&&c.hour-g.registered140>=168)recordExperience140(c,{longGoal:24,challenge:24},24);};
const addGoalBefore140=addGoal138;addGoal138=function(){let c=char(),ids=c?new Set(goals138(c).map(g=>g.id)):new Set();addGoalBefore140();if(c&&char()===c){for(const g of goals138(c))if(!ids.has(g.id))g.registered140=c.hour;save();}};
const removeGoalBefore140=removeGoal138;removeGoal138=function(i){let c=char(),g=c&&goals138(c)[i];if(!g)return;if(!g.done&&Number.isFinite(g.registered140)&&c.hour-g.registered140>=168){if(!confirm('진행 중인 장기 목표를 포기하시겠습니까?'))return;recordExperience140(c,{abandonGoal:24,avoidChallenge:24},24);}return removeGoalBefore140(i);};
// Existing battle wound model remains unchanged. Carry only its resulting abstract condition into daily life.
const finishBefore140=finish91;finish91=function(c,b,...a){if(b.type!=='dummy'){let w=Math.max(0,...(b.wounds||[]));let s=state140(c);if(w>=2){s.severe=Math.max(s.severe||0,STATUS_TUNE140.severeTreatment);delete s.minor;}else if(w>=1&&!s.severe)s.minor=Math.max(s.minor||0,STATUS_TUNE140.minorHours);}statusInstant140(c);return finishBefore140(c,b,...a);};
const itemBefore140=item50;item50=function(k){let c=char();if(!c)return;let before=economy50(c).bag[k]||0;itemBefore140(k);if(char()!==c||(economy50(c).bag[k]||0)>=before)return;let s=state140(c);if(k==='heal'){if(s.severe){s.severe--;if(s.severe<=0)delete s.severe;}if(s.minor)delete s.minor;}statusInstant140(c);save();render();};
const canStudyBefore140=canStudy137;canStudy137=c=>canStudyBefore140(c)&&!statusBlocks140(c,'other');
const canTrainBefore140=canTrainExtra137;canTrainExtra137=(c,k,h)=>canTrainBefore140(c,k,h)&&!statusBlocks140(c,k==='spirit'?'physical':'mana');
function readyRealms140(c){if(!c||c.fatigue>70||c.battle||inJourney139(c)||academy(c).status==='student'&&freeHours61(c)<4)return [];const e=energy(c);let a=[];for(const k of ['a','m']){let q=req(c,k);if(!statusBlocks140(c,k==='a'?'physical':'mana')&&c.hour>=(e.cool||0)&&e[k+'p']>=q.progress&&maxMana(c)>=q.mana&&c.stats[k==='a'?2:8]>=q.stat)a.push(k+':'+e[k]);}for(const k of ['spirit','chain'])if(canExtraBreak137(c,k))a.push(k+':'+(e[k==='spirit'?'spirit137':'chain137']||0));return a;}
const breakBefore140=breakthrough;breakthrough=function(k){let c=char();if(activityBlock140(c,k==='a'?'physical':'mana'))return;return breakBefore140(k);};
function stopFor140(c,title,body){goalStop138=true;pause130();(c.pendingEvents??=[]).push({title,body,rarity:0,fail:false});}
const scheduledBefore140=scheduledHour;scheduledHour=function(c,k){
 if(inJourney139(c)){return withActivity140(c,travelTask139(c.hour)==='rest'?{rest:1}:{},()=>scheduledBefore140(c,k));}
 const p=plan(c),auto=auto140(c),b=currentBlock(c),campus=atCampus139(c),school=campus&&(b?.type==='class'||assessmentHour114(c)),key=k||b?.activity||'free';
 // Away from school, the established v1.39 branch uses the vacation plan.
 let actual=academy(c).status==='student'&&!campus?(k||customPlan(c,'vac')[c.hour%24]||'free'):key;
 let kind=actionKind140(actual);let s=statusInstant140(c);
 if(school){let h=c.hour%24,a=academy(c),assess=assessmentHour114(c),q=assess?assessmentInfo114(c):null,ck=assess?(q?.day===0?'physical':'other'):classKind140(c,h<10?'common':h<12?'major':h<15?(a.second&&Math.floor(c.hour/24)%2===0?plannedMajorKey154(a,Math.floor(c.hour/24)):'elective'):'practice');if(statusBlocks140(c,ck)){if(q?.day===0)team114(c,assessmentRecord114(c,q.term));p.missed=(p.missed||0)+1;return rest(1);}return withActivity140(c,{},()=>scheduledBefore140(c,k));}
 // Do not replace normal rest or free time with a trait penalty; recovery precedes other optional work.
 const restPlanned=!k&&b?.type==='rest'||actual==='rest'||PLACES116[actual]?.action==='rest';
 if(!restPlanned&&kind!=='neutral'){
  if(c.fatigue>=p.threshold||c.hp<=35||auto.mana&&kind==='mana'&&manaRatio140(c)<.2)return rest(1);
  if(statusBlocks140(c,kind)){if(auto.status){if(s.severe&&kind==='physical'){stopFor140(c,'치료 필요','중상 상태입니다. 치유 물약으로 치료한 뒤 진행하세요.');return;}return rest(1);}stopFor140(c,'활동 제한','현재 상태로 예정된 활동을 진행할 수 없습니다. 휴식하거나 치료하세요.');return;}
 }
 if(auto.breakthrough&&!restPlanned){let ready=readyRealms140(c);let old=Array.isArray(p.breakSeen140)?p.breakSeen140:[];p.breakSeen140=old.filter(x=>ready.includes(x));let fresh=ready.filter(x=>!p.breakSeen140.includes(x));if(fresh.length){p.breakSeen140.push(...fresh);const labels={a:'무술',m:'마법',spirit:'투기',chain:'체인'};stopFor140(c,'경지 돌파 가능',fresh.map(x=>labels[x.split(':')[0]]).join(', ')+'의 돌파 조건을 충족했습니다.');return;}}
 if(actual==='work'&&!restPlanned){if(academy(c).status==='student'&&!campus)missSchool139(c);return workHour141(c);}
 return withActivity140(c,['power','ap','mp'].includes(actual)?flagsForAction140(actual):{},()=>scheduledBefore140(c,k));
};
// An explicit one-hour choice is distinct from neutral free time, illness, travel, or normal recovery.
function maySkip140(c){if(!c||c.battle||c.pendingEvents?.length||inJourney139(c)||assessmentHour114(c)||c.fatigue>=plan(c).threshold||c.hp<=35)return false;let b=currentBlock(c);if(!b||!['train','class'].includes(b.type)||b.type==='class'&&!atCampus139(c))return false;return !statusBlocks140(c,b.type==='class'?classKind140(c,'major'):actionKind140(b.activity));}
function skipPlanned140(){let c=char();if(!maySkip140(c)||!confirm('예정된 수련 또는 수업을 1시간 건너뛰시겠습니까?'))return;let b=currentBlock(c),a=PLACES116[b.activity]?.action||b.activity;pause130();if(b.type==='class')plan(c).voluntaryMissed=(plan(c).voluntaryMissed||0)+1;let old=inScheduledHour;inScheduledHour=true;try{withActivity140(c,{avoidDuty:1,...(b.type==='class'||['intellect','magic','locArcane','locHoly'].includes(a)?{avoidStudy:1}:{})},()=>tick(c,1));}finally{inScheduledHour=old;}if(char()===c){save();render();}}
function setAuto140(k,v){let c=char();if(!c||!Object.hasOwn(AUTO_DEFAULT140,k))return;pause130();auto140(c)[k]=!!v;if(k==='breakthrough'&&!v)delete plan(c).breakSeen140;save();render();}
function autoUI140(c){let a=auto140(c);return `<div class="auto141"><h4>자동 대응</h4><label>피로 자동 휴식 기준 <select onchange="setPlan('threshold',Number(this.value))">${[50,60,70,75,80,90].map(v=>`<option value="${v}" ${plan(c).threshold===v?'selected':''}>${v}%</option>`).join('')}</select></label>${[['mana','마나가 부족하면 휴식'],['status','상태이상으로 활동 제한 시 휴식 또는 치료 알림'],['breakthrough','경지 돌파 가능 시 정지']].map(([k,n])=>`<label><input type="checkbox" ${a[k]?'checked':''} onchange="setAuto140('${k}',this.checked)"> ${n}</label>`).join('')}<button onclick="skipPlanned140()" ${maySkip140(c)?'':'disabled'}>예정 활동 1시간 건너뛰기</button></div>`;}
// Shared 10-slot plan presets. Legacy per-life/type lists stay accessible and never get silently discarded.
function planSnapshot140(c){let p=plan(c),activities=Object.fromEntries(PLAN_KEYS140.map(k=>[k,customPlan(c,k).slice()]));if(academy(c).status==='applicant'){activities.vac=activities.pre.slice();}return {activities,auto:{...auto140(c)},threshold:p.threshold,parallel:secondList138(c).slice()};}
function validActivity140(v){return typeof v==='string'&&(PLAN_OPTIONS.some(x=>x[0]===v)||Object.hasOwn(PLACES116,v));}
function validPlanData140(x){return object140(x)&&object140(x.activities)&&PLAN_KEYS140.every(k=>Array.isArray(x.activities[k])&&x.activities[k].length===24&&x.activities[k].every((v,i)=>validActivity140(v)||k==='weekday119'&&v==='class'&&((i>=8&&i<12)||(i>=13&&i<17))))&&object140(x.auto)&&Object.keys(AUTO_DEFAULT140).every(k=>typeof x.auto[k]==='boolean')&&Number.isFinite(x.threshold)&&x.threshold>=0&&x.threshold<=100&&Array.isArray(x.parallel)&&x.parallel.every(validSecond137);}
function applyPlan140(c,x){if(!validPlanData140(x))return false;let p=plan(c);pause130();p.custom41??={};for(const k of PLAN_KEYS140)p.custom41[k]=x.activities[k].slice();p.auto140={...x.auto};p.threshold=x.threshold;p.second137='';p.parallel138=x.parallel.slice(0,parallelSlots138(c));delete p.breakSeen140;return true;}
function name140(id){return String($(id)?.value||'').trim().slice(0,30);}
function savePlan140(){let c=char(),name=name140('planName140');if(!c||!name||db.planPresets140.length>=10)return;let data=planSnapshot140(c);if(!validPlanData140(data)){notice='현재 계획에 저장할 수 없는 활동이 있습니다.';render();return;}db.planPresets140.push({name,data});save();render();}
function loadPlan140(i){let c=char(),x=db.planPresets140[i];if(c&&x&&applyPlan140(c,x.data)){save();render();}}
function loadPrePlan156(i){let c=char(),x=db.planPresets140[i];if(!c||!x||!validPlanData140(x.data)||!confirm('저장된 입학 전 시간표를 방학 시간표에 적용하시겠습니까?'))return;pause130();plan(c).custom41??={};plan(c).custom41.vac=x.data.activities.pre.slice();save();render();}
function deletePlan140(i){if(!db.planPresets140[i]||!confirm('이 생활계획 프리셋을 삭제하시겠습니까?'))return;db.planPresets140.splice(i,1);save();render();}
function legacyPlanList140(c){let a=plan(c).presets130||{};return PLAN_KEYS140.flatMap(k=>(Array.isArray(a[k])?a[k]:[]).map((x,i)=>({k,i,name:x?.name||'이름 없음'})));}
function presetUI130legacy140(c,k){let list=legacyPlanList140(c).filter(x=>x.k===k);return list.length?`<details class="panel"><summary>이전 저장 계획 (${list.length})</summary>${list.map(x=>`<div class="row"><span>${esc(x.name)}</span><button onclick="loadPreset130('${k}',${x.i})">이전 계획 적용</button><button onclick="deletePreset130('${k}',${x.i})">삭제</button></div>`).join('')}</details>`:'';}
presetUI130=()=>''; // 보존된 구버전 프리셋은 표시하지 않음
// Prevent stale markup or console calls from creating new per-type presets.
savePreset130=function(){savePlan140();};
const scheduleUIBefore140=scheduleUI;scheduleUI=function(c){
 let html=scheduleUIBefore140(c),start=html.indexOf('<details class="panel plan101"');
 if(start<0)return html;
 let depth=0,end=start;
 for(let m of html.slice(start).matchAll(/<details\b[^>]*>|<\/details>/g)){depth+=m[0][1]==='/'?-1:1;if(!depth){end=start+m.index+m[0].length;break;}}
 if(end===start)return html;
 let planHtml=html.slice(start,end),rest=html.slice(0,start)+html.slice(end);
 let presets=`<div class="panel planGroup155"><h3>생활계획 프리셋 · ${db.planPresets140.length}/10</h3><input id="planName140" maxlength="30" placeholder="프리셋 이름"><button onclick="savePlan140()" ${db.planPresets140.length>=10?'disabled':''}>전체 시간표 및 조건 저장</button>${db.planPresets140.map((x,i)=>`<div class="row"><span>${esc(x.name)}</span><button onclick="loadPlan140(${i})">적용</button><button onclick="loadPrePlan156(${i})">입학 전 계획 → 방학</button><button onclick="deletePlan140(${i})">삭제</button></div>`).join('')}</div>`;
 let summaryEnd=planHtml.indexOf('</summary>')+10;
 planHtml=planHtml.slice(0,summaryEnd)+'<div class="panel planGroup155"><h3>시간표 관리</h3>'+planHtml.slice(summaryEnd,-10)+'</div><div class="panel planGroup155">'+autoUI140(c)+'</div>'+presets+'</details>';
 return planHtml+rest;
};
// Character presets save selectable choices, never reroll or copy the random innate trait/seed.
function validCreationData140(x){return object140(x)&&Object.hasOwn(RACES,x.race)&&typeof x.origin==='string'&&x.origin.length<=80&&['gpTraits','rpTraits','custom95'].every(k=>Array.isArray(x[k])&&x[k].length<=100&&x[k].every(v=>typeof v==='string'&&v.length<=100));}
function creationSnapshot140(d){return {race:d.race,origin:d.origin,gpTraits:d.gpTraits.slice(),rpTraits:d.rpTraits.slice(),custom95:(d.custom95||[]).slice()};}
function saveCreationPreset140(){let name=name140('creationName140');if(!draft||!name||db.creationPresets140.length>=5)return;db.creationPresets140.push({name,data:creationSnapshot140(draft)});persistDraft();render();}
function loadCreationPreset140(i){let x=db.creationPresets140[i]?.data;if(!draft||!validCreationData140(x))return;let d=clone140(draft),oldRace=d.race;d.race=x.race;d.origin=x.origin;d.gpTraits=x.gpTraits.slice();d.rpTraits=x.rpTraits.slice();d.custom95=x.custom95.slice();delete d.gpLegacy140;if(oldRace!==d.race)rerollRace135(d);
 let bad=!origins119(d).includes(d.origin)||d.race==='용족'||d.race==='마족'&&!rpUnlocked()||d.gpTraits.some(t=>!penaltyAllowed140(t,{gpTraits:[]})||!traitAvailable140(t)||d.traits.includes(t))||d.rpTraits.some(t=>!TRAITS[t]?.rp||!creationTraitAllowed140(d,t)||d.traits.includes(t))||new Set([...d.gpTraits,...d.rpTraits]).size!==d.gpTraits.length+d.rpTraits.length||d.custom95.some(id=>!catalog95().some(x=>x.id===id&&!x.rules.some(r=>r.key==='uncap'||EXTRA_RULE138[r.key]?.[5])))||[...allTraits137(d),...d.gpTraits,...d.rpTraits].some(t=>traitConflict137(d,t));
 if(bad||costs(d).gp<0||costs(d).rp>db.rp){notice='현재 생애의 해금, 재능, GP 또는 RP 조건과 맞지 않는 프리셋입니다. 현재 선택은 유지됩니다.';render();return;}draft=d;persistDraft();render();}
function deleteCreationPreset140(i){if(!db.creationPresets140[i]||!confirm('이 생성 프리셋을 삭제하시겠습니까?'))return;db.creationPresets140.splice(i,1);save();render();}
function creationPresetUI140(d){return `<details class="panel"><summary>캐릭터 생성 프리셋 · ${db.creationPresets140.length}/5</summary><p>종족, 출신, 선택 특성을 저장합니다. 타고난 재능과 무작위 선천 특성은 현재 생애의 값을 유지합니다.</p><input id="creationName140" maxlength="30" placeholder="프리셋 이름"><button onclick="saveCreationPreset140()" ${db.creationPresets140.length>=5?'disabled':''}>현재 구성 저장</button>${db.creationPresets140.map((x,i)=>`<div class="row"><span>${esc(x.name)} · ${esc(x.data.race)} / ${esc(x.data.origin)}</span><button onclick="loadCreationPreset140(${i})">적용</button><button onclick="deleteCreationPreset140(${i})">삭제</button></div>`).join('')}</details>`;}
// Discoveries remain permanent; visible rows are separate from fixed completion denominators.
const dexRowsBefore140=dexRows138;
function dexTotal140(k){if(k==='traits')return Object.keys(TRAITS).filter(traitAvailable140).length;if(k==='items')return Object.keys(ITEMS50).length;if(k==='skills')return SKILLS.length;if(k==='people')return NPC60.length;return 0;}
function dexCount140(k){const d=dex104();if(k==='traits')return [...new Set(d.traits)].filter(traitAvailable140).length;if(k==='items')return [...new Set(d.items)].filter(x=>Object.hasOwn(ITEMS50,x)).length;if(k==='skills')return [...new Set(d.skills.map(Number))].filter(i=>SKILLS[i]).length;if(k==='people')return [...new Set(d.people.map(Number))].filter(i=>NPC60[i]).length;return 0;}
const TABS140=[['people','인물'],['items','아이템'],['skills','기술'],['traits','특성']];
const categoryBefore140=traitCategory138;traitCategory138=t=>SPECIES_NAMES140.has(t)?'종족 특성':categoryBefore140(t);
dexRows138=function(k){if(!TABS140.some(([id])=>id===k))return [];if(k!=='traits')return dexRowsBefore140(k).filter(r=>r.discovered!==false);let d=dex104();return [...new Set(d.traits)].filter(t=>Object.hasOwn(TRAITS,t)).map(t=>({name:t,kind:traitCategory138(t),rank:traitRank116(t),desc:traitAvailable140(t)?naturalDesc138(TRAITS[t].desc):'발견한 특성',discovered:true})).concat(d.custom.filter(valid95).map(x=>({name:x.name,kind:'고유 특성',rank:impact138(x).rank,desc:x.desc+' · '+x.rules.map(r=>effectDesc138(r)).join(' · '),discovered:true})));};
dexUI104=function(){if(!TABS140.some(([k])=>k===dexTab104))dexTab104='items';let rows=dexRows138(dexTab104),st=dexState138[dexTab104]??={q:'',kind:'',rank:''};st.discovery='found';let kinds=[...new Set(rows.map(r=>r.kind))];if(st.kind&&!kinds.includes(st.kind))st.kind='';return `<button onclick="goHome()">홈으로 나가기</button><h2>도감</h2><div class="actionrow">${TABS140.map(([k,n])=>`<button class="${k===dexTab104?'primary':''}" onclick="dexTab104='${k}';render()">${n} · ${dexCount140(k)}/${dexTotal140(k)}</button>`).join('')}</div><div class="panel"><label>검색<input id="dexQuery138" type="search" placeholder="이름, 분류, 설명 검색" value="${esc(st.q)}" oninput="dexFilter138()"></label><label>분류<select id="dexKind138" onchange="dexFilter138()"><option value="">전체</option>${kinds.map(k=>`<option value="${esc(k)}" ${st.kind===k?'selected':''}>${esc(k)}</option>`).join('')}</select></label>${['items','traits'].includes(dexTab104)?`<label>등급<select id="dexRank138" onchange="dexFilter138()"><option value="">전체</option>${ranks111.map(([n],i)=>`<option value="${i}" ${st.rank===String(i)?'selected':''}>${n}</option>`).join('')}</select></label>`:''}${dexTab104==='traits'?`<p class="mini">고유 특성 ${dCustomCount140()}개 · 완성도 집계 제외</p>`:''}</div><div id="dexRows138" class="bag052">${dexCards138(rows,st)}</div>`;};
function dCustomCount140(){return dex104().custom.filter(valid95).length;}
const SOURCE_LABEL140={species:'종족',innate:'선천',acquired:'후천',gp:'선택 패널티',rp:'선택',custom:'고유 특성 유래',legacy:'기존 특성',lost:'상실'};
traitPanel104=function(c){return `<h3>특성</h3><div class="traits110">${allTraits137(c).filter(t=>Object.hasOwn(TRAITS,t)).map(t=>`<details class="trait104"><summary style="color:${ranks111[traitRank116(t)][1]}">${esc(t)} · ${ranks111[traitRank116(t)][0]}</summary><p>${esc(SOURCE_LABEL140[traitSource140(c,t)]||'특성')} · ${esc(traitAvailable140(t)?naturalDesc138(TRAITS[t].desc):'보유 특성')}</p></details>`).join('')}${traitStatus95(c)}${!allTraits137(c).length&&!c.custom95?.length?'<p>보유 특성 없음</p>':''}</div>`;};
function statusUI140(c){let a=activeStatus140(c);return a.length?`<div class="panel"><h3>현재 상태</h3>${a.map(k=>`<details><summary>${STATUS140[k][0]}</summary><p>${STATUS140[k][1]} ${STATUS140[k][2]}</p>${k==='severe'?`<button onclick="item50('heal')" ${!economy50(c).bag.heal||c.battle?'disabled':''}>치유 물약 사용</button>`:''}</details>`).join('')}</div>`:'';}
const statusBefore140=status04;status04=c=>statusUI140(c)+statusBefore140(c);
const hudBefore140=hudUI;hudUI=function(c){let s=activeStatus140(c);return hudBefore140(c)+(s.length?`<div class="panel mini"><button onclick="switchTab('status')">${s.map(k=>STATUS140[k][0]).join(' · ')}</button></div>`:'');};
birthPreview136=function(d){let life=birthLife136(d),c={age:d.age,hour:0,life,race:d.race,origin:d.origin,traits:[...(d.traits||[]),...(d.gpTraits||[]),...(d.rpTraits||[])]};return `<p class="mini">기준 수명 ${highElf140(d)?1500:baseLife136(d)}년 · 예상 수명 ${ageless137(c)?'노화 없음':effectiveLife137(c)+'년'}</p>`;};
lifePanel136=function(c){let w=travel139(c);return `<div class="grid lifeBirth1542"><div class="panel"><h3>생애 및 노화</h3><p>${lifeStage136(c)} · ${age(c)}세 / 수명 ${ageless137(c)?'노화 없음':fmt(effectiveLife137(c))+'년'}</p></div><div class="panel"><h3>출생지</h3><p>${w?.birth?esc(cityName139(w.birth)):'출생지 기록 없음'}</p></div></div>`;};
// Managed backups. Every snapshot excludes the backup container. Commit to storage before changing the active UI.
function snapshot140(x=db){const {backups140,...data}=x;return clone140(data);}
function validNamed140(x,valid){return object140(x)&&typeof x.name==='string'&&x.name.trim().length>0&&x.name.length<=30&&valid(x.data);}
const validateBefore140=validate;
function validateSnapshot140(x){if(!validateBefore140(x)||!object140(x.drafts)||Object.hasOwn(x,'backups140'))return false;
 if(x.planPresets140!==undefined&&(!Array.isArray(x.planPresets140)||x.planPresets140.length>10||!x.planPresets140.every(p=>validNamed140(p,validPlanData140))))return false;
 if(x.creationPresets140!==undefined&&(!Array.isArray(x.creationPresets140)||x.creationPresets140.length>5||!x.creationPresets140.every(p=>validNamed140(p,validCreationData140))))return false;
 if(x.dex104!==undefined&&(!object140(x.dex104)||['items','traits','custom','skills','people'].some(k=>x.dex104[k]!==undefined&&!Array.isArray(x.dex104[k]))))return false;
 if(x.catalog95!==undefined&&(!Array.isArray(x.catalog95)||!x.catalog95.every(valid95)))return false;
 for(const c of x.slots)if(c){if(!Object.hasOwn(RACES,c.race)||!Number.isFinite(c.age)||c.age<0||!Number.isFinite(c.gold)||c.hour<0||c.life<=0||c.fatigue<0||c.fatigue>100||c.hp<0||!c.fields.every(v=>Number.isInteger(v)&&v>=0&&v<GR.length)||!c.traits.every(t=>Object.hasOwn(TRAITS,t)))return false;if(c.custom95!==undefined&&(!Array.isArray(c.custom95)||!c.custom95.every(valid95)))return false;if(c.travel139?.journey&&!validJourney139(c.travel139.journey,c.travel139.place))return false;}
 for(const [i,d] of Object.entries(x.drafts)){if(!/^[0-9]$/.test(i)||!object140(d)||!Object.hasOwn(RACES,d.race)||!['stats','talents','bonus','rpBonus','capBonus','boost'].every(k=>Array.isArray(d[k])&&d[k].length===9&&d[k].every(Number.isFinite))||!['traits','gpTraits','rpTraits'].every(k=>Array.isArray(d[k])&&d[k].every(t=>Object.hasOwn(TRAITS,t))))return false;}
 return true;
}
function validBackup140(b){return object140(b)&&typeof b.name==='string'&&b.name.trim().length>0&&b.name.length<=30&&typeof b.date==='string'&&Number.isFinite(Date.parse(b.date))&&validateSnapshot140(b.data);}
function validateFull140(x){if(!object140(x))return false;let {backups140,...data}=x;return validateSnapshot140(data)&&(backups140===undefined||Array.isArray(backups140)&&backups140.length<=10&&backups140.every(validBackup140));}
function writeDB140(next,home=false){if(!validateFull140(next)){notice='저장 데이터의 형식 또는 제한을 확인하세요.';render();return false;}try{localStorage.setItem(KEY,JSON.stringify(next));}catch(e){notice='저장 공간이 부족하거나 저장할 수 없습니다. 기존 데이터는 유지됩니다.';render();return false;}db=next;storageBlocked=false;notice='';if(home){pause130();draft=null;active=-1;screen='home';last=null;}render();return true;}
function addBackup140(){if(storageBlocked||db.backups140.length>=10)return;let name=name140('backupName140')||'백업 '+(db.backups140.length+1);syncDex104();let next=clone140(db);next.backups140.push({name,date:new Date().toISOString(),data:snapshot140(db)});if(writeDB140(next))notice='백업을 저장했습니다.';render();}
function restoreBackup140(i){let b=db.backups140[i];if(!validBackup140(b)||!confirm('현재 생애 슬롯, RP, 도감, 특성, 프리셋을 이 백업 시점으로 복원할까요?'))return;let next=clone140(b.data);next.backups140=clone140(db.backups140);migrateCalendar120(next);migrate140(next);if(writeDB140(next,true)){notice='백업을 복원했습니다.';render();}}
function deleteBackup140(i){if(!db.backups140[i]||!confirm('이 백업을 삭제하시겠습니까?'))return;let next=clone140(db);next.backups140.splice(i,1);writeDB140(next);}
function download140(x,name){let u=URL.createObjectURL(new Blob([JSON.stringify(x,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);}
function exportBackup140(i){let b=db.backups140[i];if(validBackup140(b))download140(b.data,'academy-backup-'+(i+1)+'.json');}
async function importBackup140(e){try{let file=e.target.files?.[0];if(!file||db.backups140.length>=10)return;let x=JSON.parse(await file.text());if(!validateFull140(x))throw Error();let next=clone140(db);next.backups140.push({name:file.name.replace(/\.json$/i,'').slice(0,30)||'가져온 백업',date:new Date().toISOString(),data:snapshot140(x)});writeDB140(next);}catch(err){alert('유효한 저장 파일이 아닙니다. 기존 데이터는 유지됩니다.');}finally{if(e.target)e.target.value='';}}
importSave=async function(e){try{let file=e.target.files?.[0];if(!file)return;let x=JSON.parse(await file.text());if(!validateFull140(x))throw Error();if(!confirm('현재 모든 생애 슬롯과 공유 데이터를 가져온 파일로 교체합니까?'))return;migrateCalendar120(x);migrate140(x);if(writeDB140(x,true)){notice='저장 파일을 가져왔습니다.';render();}}catch(err){alert('유효한 저장 파일이 아닙니다. 기존 데이터는 유지됩니다.');}finally{if(e.target)e.target.value='';}};
function backupUI140(){let list=db.backups140;return `<details class="panel"><summary>관리형 백업 · ${list.length}/10</summary><p>모든 생애, RP, 도감 및 프리셋의 현재 상태를 저장합니다.</p><input id="backupName140" maxlength="30" placeholder="백업 이름"><button onclick="addBackup140()" ${storageBlocked||list.length>=10?'disabled':''}>현재 저장 백업</button><label>파일을 백업 목록에 추가 <input type="file" accept=".json,application/json" onchange="importBackup140(event)" ${list.length>=10?'disabled':''}></label>${list.map((b,i)=>`<div class="panel"><b>${esc(b.name)}</b><p class="mini">${esc(new Date(b.date).toLocaleString('ko-KR'))}</p><div class="actionrow"><button onclick="restoreBackup140(${i})">복원</button><button onclick="exportBackup140(${i})">내보내기</button><button onclick="deleteBackup140(${i})">삭제</button></div></div>`).join('')}</details>`;}
// Migrate optional metadata without touching slot IDs, paid RP, discovery IDs or existing travel history.
migrate140(db);
if(!storageBlocked)save();
