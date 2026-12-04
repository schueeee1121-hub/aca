'use strict';
// Confirmed classification; numerical tuning is provisional. Keys of existing traits never change.
const TRAIT_ROWS137=[
[0,'나태','수련 효율 -15%',{mul:.85}],[0,'충동적','판단 관련 활동 (후속)',{},true],[0,'소심함','낯선 환경 적응 (후속)',{},true],[0,'산만함','학문 성장 -15%',{study:.85}],[0,'건망증','학문 성장 -20%',{study:.8}],[0,'느린 회복','휴식 회복 -20%',{recovery:.8}],[0,'병약','질병 저항 (후속)',{},true],[0,'허약','기존 신체 수련 감소'],[0,'단명','기존 수명 감소'],
[1,'근면','기존 수련 효율'],[1,'냉정','기존 정신 수련 효율'],[1,'탐구심','학문 성장 +15%',{study:1.15}],[1,'인내심','수련 피로 -10%',{fatigue:.9}],[1,'도전 정신','학문 성장 +10%',{study:1.1}],[1,'사교적','교류 친밀도 상승 +20%',{social:1.2}],[1,'신실함','신성술 학문 성장 +20%',{fields:{7:1.2}}],[1,'유연한 신체','민첩 성장 +15%',{stats:{1:1.15}}],[1,'균형 감각','민첩·감각 성장 +10%',{stats:{1:1.1,4:1.1}}],[1,'지구력','수련 피로 -15%',{fatigue:.85}],[1,'건강한 체질','질병 저항 (후속)',{},true],
[2,'강인한 육체','기존 신체 수련 효율'],[2,'빠른 회복','휴식 회복 +25%',{recovery:1.25}],[2,'예민한 감각','감각 성장 +20%',{stats:{4:1.2}}],[2,'정교한 손놀림','정밀 제작 성장 +20%',{fields:{8:1.2,16:1.2,17:1.2}}],[2,'집중력','수련·학문 성장 +15%',{mul:1.15,study:1.15}],[2,'논리적 사고','이론 학습 성장 +20%',{fields:{10:1.2,11:1.2,14:1.2,15:1.2}}],[2,'창의적 사고','창조·연구 성장 +20%',{fields:{13:1.2,14:1.2,15:1.2}}],[2,'정신적 강인함','의지력 성장 +20%',{stats:{5:1.2}}],[2,'빠른 판단','판단 기능 (후속)',{},true],[2,'자연 친화력','자연 활동 및 정령술 성장 +20%',{fields:{6:1.2,8:1.1}}],[2,'구조적 사고','공학·물리학 성장 +25%',{fields:{14:1.25,15:1.25}}],[2,'제작 감각','연금술·대장술·제작 성장 +25%',{fields:{8:1.25,16:1.25,17:1.25}}],[2,'마나 감응','감각·마나 제어 성장 +15%',{stats:{4:1.15,8:1.15}}],[2,'마나 부적합','마나 능력·마법 성장 -20%',{magic:.8,fields:{4:.8,5:.8,18:.8}}],[2,'조숙','성숙 시점 단축 (후속)',{},true],[2,'왕성한 생명력','최대 생명력 개편 시 적용',{},true],
[3,'완전기억','기존 기억·학문 성장'],[3,'마나 친화','기존 마나 성장'],[3,'천성적인 괴력','근력 성장 +35%',{stats:{0:1.35}}],[3,'통찰력','이해·학문 성장 +25%',{study:1.25}],[3,'오라 친화력','오라 학문 성장 +40%',{fields:{3:1.4}}],[3,'정령 친화력','정령술 성장 +40%',{fields:{6:1.4}}],[3,'신성 친화력','신성술 성장 +40%',{fields:{7:1.4}}],[3,'흑마법 적성','흑마법 성장 +40%',{fields:{18:1.4}}],[3,'물질 감응','연금술 성장 +40%',{fields:{8:1.4}}],[3,'마나 순환','휴식 마나 회복 +40%',{manaRecovery:1.4}],[3,'장수','기본 수명 +20%',{lifeExtra:.2}],
[4,'직관','이해·응용 성장 +40%',{fields:{11:1.4,12:1.4}}],[4,'마나 정밀 제어','마나 제어 성장 +40%',{stats:{8:1.4}}],[4,'원소 친화력','원소마법 성장 +40%',{fields:{4:1.4}}],[4,'공간 감각','공간 마법 성장 +50%',{fields:{5:1.5}}],[4,'대기만성','수명 절반 이후 성장 효율 +30%',{late:1.3}],[4,'불굴의 정신','의지력 성장 +50%',{stats:{5:1.5}}],
[5,'노화 저항','노화 시작 +10%p',{delay:.1}],[5,'천부적 이해','학문 성장 +60%',{study:1.6}],
[6,'투기 적성','투기 입문 자격 (종족 또는 전수)',{},true],[6,'마체','신체·마나·마법 성장 +30%',{physical:1.3,magic:1.3,fields:{4:1.3,5:1.3,18:1.3}},true],[6,'초감각','전투 개편에서 독자 기능 추가',{},true],[6,'다중사고','동일 시간대에 두 훈련 진행',{}],
[7,'무한의 그릇','노화에 의한 성장 저하 및 사망 제거',{}]
];
const SPECIES137={오크:['강인한 신체','투기 적성'],마족:['마체'],엘프:['자연 친화력','정령 친화력']};
const TRAIT_ODDS137=[65,24,8,1.8,1,.15,.045,.005];
const RESULT_ODDS137=[50,30,12,5,2,.9,.099,.001], RESULT_MULT137=[1,1.2,1.5,2,3,5,10,20];
const REALM_LIFE137={a:[0,.02,.05,.1,.2,.4,.75,1.25],m:[0,.01,.03,.06,.1,.18,.3,.45,.7,1,1.5]};
const REALM_DELAY137={a:[0,.01,.02,.04,.06,.09,.13,.18],m:[0,.005,.01,.02,.03,.05,.07,.09,.12,.15,.2]};
const CIRCLE_TEXT137=['미입문','기초 원소마법 입문','모든 기초 원소마법','계통별 원소마법 발전','계통별 원소마법 발전','계통별 원소마법 발전','특정 원소 숙련가','특정 원소 대가','원소마법 심화·비기·초월마법 입문','비기 숙련·특정 원소 정통·초월마법 사용','고유 마법 창조 및 기타 학문 활동'];
const SPIRIT_RANK137=['미입문','최하','하','중하','중','중상','상','최상','수호자','정령왕'];
function registerTraits137(t){for(const [r,n,desc,fx={},pending=false] of TRAIT_ROWS137){if(!t[n])t[n]={gp:null,rp:pending?0:[100,200,400,1000,3000,8000,20000,100000][r],desc,...fx};Object.assign(t[n],{rank137:r,pending137:pending});if(n==='완전기억')t[n].study=1.5;if(n==='마나 친화')t[n].fields={4:1.5,5:1.5,18:1.5};if(n==='무한의 그릇'){t[n].desc=desc;delete t[n].unlimited;}}t['강인한 신체']={gp:null,rp:0,desc:'오크 종족 특성 · 신체 성장 +20%',physical:1.2,rank137:2};}
function speciesTraits137(c){return SPECIES137[c.race]||[]}
function allTraits137(c){return [...new Set([...(c.traits||[]),...speciesTraits137(c)])]}
function hasTrait137(c,n){return allTraits137(c).includes(n)}
function growthTraits137(c){let a=allTraits137(c);return a.includes('강인한 신체')?a.filter(n=>n!=='강인한 육체'):a}
function traitFx137(c,key,i){let v=1;for(const n of growthTraits137(c)){let f=TRAITS[n]?.[key];if(i!==undefined)f=f?.[i];if(Number.isFinite(f))v*=f}return v}
function traitAdd137(c,key){return allTraits137(c).reduce((s,n)=>s+(TRAITS[n]?.[key]||0),0)}
function weighted137(w,u=Math.random()){let x=u*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){x-=w[i];if(x<0)return i}return w.length-1}
function randomTrait137(){let r=weighted137(TRAIT_ODDS137);let a=TRAIT_ROWS137.filter(x=>x[0]===r&&!x[4]&&!['투기 적성','마체'].includes(x[1]));while(!a.length&&r>0){r--;a=TRAIT_ROWS137.filter(x=>x[0]===r&&!x[4])}return a[Math.floor(Math.random()*a.length)][1]}
function ageless137(c){return hasTrait137(c,'무한의 그릇')}
function realmValue137(table,k,n){let a=table[k];return a[Math.min(a.length-1,Math.max(0,Math.floor(n||0)))]+(k==='m'?Math.max(0,n-10)*(table===REALM_LIFE137?.35:.015):Math.max(0,n-7)*(table===REALM_LIFE137?.35:.015))}
function effectiveLife137(c){let e=c.energy||{};return Math.max(1,Math.round(c.life*(1+realmValue137(REALM_LIFE137,'a',Math.max(e.a||0,e.spirit137||0))+realmValue137(REALM_LIFE137,'m',e.m||0)+traitAdd137(c,'lifeExtra'))))}
function ageOnset137(c){let e=c.energy||{};return Math.min(.85,.5+realmValue137(REALM_DELAY137,'a',Math.max(e.a||0,e.spirit137||0))+realmValue137(REALM_DELAY137,'m',e.m||0)+traitAdd137(c,'delay'))}
let resultScope137=null;
function growthResult137(c){if(!resultScope137||resultScope137.c!==c)return 1;if(resultScope137.rank===null){let r=weighted137(RESULT_ODDS137);resultScope137.rank=r;let a=c.results137??=Array(8).fill(0);a[r]++}return RESULT_MULT137[resultScope137.rank]}
function withResult137(c,fn){if(resultScope137)return fn();let old=resultScope137;resultScope137={c,rank:null};try{return fn()}finally{resultScope137=old}}
function resultSummary137(c,before){return (c.results137||Array(8).fill(0)).map((n,i)=>[n-(before?.[i]||0),i]).filter(([n])=>n>0).map(([n,i])=>ranks111[i][0]+' '+n+'회').join(' · ')}
function traitConflict137(d,t){const a=[...allTraits137(d),...(d.gpTraits||[]),...(d.rpTraits||[])];return [['장수','단명'],['근면','나태'],['강인한 육체','허약'],['빠른 회복','느린 회복'],['집중력','산만함'],['완전기억','건망증'],['마나 친화','마나 부적합']].some(([x,y])=>t===x&&a.includes(y)||t===y&&a.includes(x))}
function validSecond137(k){return typeof k==='string'&&!k.startsWith('loc')&&Object.hasOwn(COMBO,k)}
function dualCombo137(c,key){let second=plan(c).second137;if(hasTrait137(c,'다중사고')&&validSecond137(second)&&second!==key&&c.fatigue<plan(c).threshold){let old=resultScope137;resultScope137=null;try{withResult137(c,()=>comboTrain(c,second,true))}finally{resultScope137=old}}comboTrain(c,key)}

function traitAcademic137(c){let v=1;for(const n of allTraits137(c)){let x=TRAITS[n];v*=x?.study??x?.mul??1}return v}

// Unconfirmed numerical threshold intentionally unset; A-rank is the active confirmed entry route.
const SPIRIT_STRENGTH137=null;
function spiritEligibility137(c){return c.race==='오크'||c.talents?.[0]>=5||(Number.isFinite(SPIRIT_STRENGTH137)&&c.stats?.[0]>=SPIRIT_STRENGTH137)}
function martialName137(n){return n>7?REALMS[7]+' '+(n-6)+'단계':REALMS[n]||REALMS[0]}
function forbiddenRank137(c,i){return SKILLS[i]?.[1]==='m'?(energy(c).chain137||0):energy(c).a}
