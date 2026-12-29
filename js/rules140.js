'use strict';
// v1.40: character/life rules. All tuning below is provisional except the approved GP table.
const GP140=[5,10,20,30,50,80,120,200];
const PENALTIES140={
 '느린 회복':{rank:1,recovery:.8,desc:'회복 효율 감소'},'산만함':{rank:1,study:.85,desc:'학습 효율 감소'},
 '충동적':{rank:1,disabled:true,desc:'판단 관련 불이익'},'소심함':{rank:1,social:.8,desc:'관계 형성 효율 감소'},
 '허약':{rank:2,physical:.75,desc:'신체 성장 효율 감소'},'건망증':{rank:2,desc:'지식 습득 효율 감소'},
 '나태':{rank:2,mul:.8,desc:'수련 효율 감소'},'단명':{rank:3,life:.75,desc:'기준 수명 감소'},
 '마나 부적합':{rank:3,magic:.6,fields:{4:.6,5:.6,6:.6,7:.6,18:.6},desc:'마나 관련 성장 효율 감소'},
 '병약':{rank:3,desc:'질병에 걸리기 쉬움'}
};
const FIRST_PENALTIES140=['허약','단명'];
const SPECIES_NAMES140=new Set(['강인한 신체','투기 적성','마체','자연 친화력','정령 친화력','왕혈의 가호']);
for(const [name,rule] of Object.entries(PENALTIES140)){
 const t=TRAITS[name];if(!t)throw Error('누락 특성: '+name);
 const {rank,disabled,...fx}=rule;Object.assign(t,fx,{rank137:rank,gp:-GP140[rank],rp:0,pending137:!!disabled,penalty140:true});
}
// These effects have their own specific hooks. Avoid applying the previous generic study multiplier twice.
delete TRAITS['건망증'].study;
// Natural affinity contributes separately to nature/alchemy; spirit growth itself is 1.4x for ordinary elves.
TRAITS['자연 친화력'].fields={8:1.1};TRAITS['자연 친화력'].desc='자연 친화력 및 연금술 성장 향상';
TRAITS['왕혈의 가호']={rank137:6,gp:null,rp:0,fields:{6:1.8,8:1.2},lifeBirth140:5,desc:'왕가의 혈통이 자연 친화력과 정령술 재능을 강화하고 긴 수명을 부여한다.'};
function traitAvailable140(n){return Object.hasOwn(TRAITS,n)&&(!TRAITS[n].pending137||['투기 적성','마체'].includes(n));}
function highElf140(c){return c?.race==='엘프'&&c.origin==='하이엘프';}
const speciesBefore140=speciesTraits137;
speciesTraits137=function(c){return highElf140(c)?['왕혈의 가호']:speciesBefore140(c);};
const allTraitsBefore140=allTraits137;
allTraits137=function(c){let a=allTraitsBefore140(c);return highElf140(c)?a.filter(n=>!['자연 친화력','정령 친화력'].includes(n)):a;};
baseLife136=function(d){return RACES[d.race]||80;};
birthLife136=function(d){const base=baseLife136(d),u=lifeRoll136(d),ts=[...(d.traits||[]),...(d.gpTraits||[]),...(d.rpTraits||[])],royal=speciesTraits137(d).reduce((m,n)=>m*(TRAITS[n].lifeBirth140||1),1);return Math.max(1,Math.round(base*royal*(1+LIFE136.variation*(2*u-1))*(ts.includes('단명')?.75:1)));};
// Stored life already includes birth multipliers (including old high elves). Do not multiply again.
const affinityBefore140=spiritAffinity115;spiritAffinity115=c=>affinityBefore140(c)+(highElf140(c)?30:0);
const multBefore140=mult95;mult95=function(c,k){let m=multBefore140(c,k);return k==='knowledge'&&hasTrait137(c,'건망증')?m*.75:m;};
// Preserve v1.39 custom designs targeting old RP-purchasable penalties. New editor choices remain restricted.
const targetBefore140=validTarget138;validTarget138=function(r){return targetBefore140(r)||r?.key==='trait'&&['나태','산만함','건망증','느린 회복','마나 부적합'].includes(r.target);};
// New creation choices exclude unavailable traits; the existing random draw still includes active penalties.
randomTrait137=function(){let r=weighted137(TRAIT_ODDS137);const eligible=Object.keys(TRAITS).filter(t=>traitAvailable140(t)&&!SPECIES_NAMES140.has(t));let pool=eligible.filter(t=>TRAITS[t].rank137===r);while(!pool.length&&r>0){r--;pool=eligible.filter(t=>TRAITS[t].rank137===r);}if(!pool.length){let first=Math.min(...eligible.map(t=>TRAITS[t].rank137));pool=eligible.filter(t=>TRAITS[t].rank137===first);}return pool[Math.floor(Math.random()*pool.length)]||'근면';};
const conflictBefore140=traitConflict137;
traitConflict137=function(c,t){const a=[...allTraits137(c),...(c.gpTraits||[]),...(c.rpTraits||[])];return conflictBefore140(c,t)||[['사교적','소심함'],['건강한 체질','병약']].some(([x,y])=>t===x&&a.includes(y)||t===y&&a.includes(x));};
function penaltyAllowed140(t,d){return !!PENALTIES140[t]&&(d?.gpTraits?.includes(t)||traitAvailable140(t)&&(FIRST_PENALTIES140.includes(t)||(db.dex104?.traits||[]).includes(t)));}
function penaltyCredit140(d,t){let v=d.gpLegacy140?.[t];return t==='단명'&&v===25||t==='허약'&&v===20?v:-TRAITS[t].gp;}
const costsBefore140=costs;costs=function(d){let v=costsBefore140(d);for(const t of d.gpTraits||[])if(PENALTIES140[t])v.gp+=penaltyCredit140(d,t)+TRAITS[t].gp;return v;};
// Acquisition origins are separate from rarity. Existing unknown origins are protected rather than guessed.
const ACQUIRED140={
 '근면':{gain:['routine'],loss:['avoidDuty'],need:360},'집중력':{gain:['focus'],loss:['avoidStudy'],need:520},
 '탐구심':{gain:['explore'],loss:['avoidStudy'],need:260},'인내심':{gain:['longGoal'],loss:['abandonGoal'],need:100},
 '정교한 손놀림':{gain:['craft'],loss:[],need:160},'강인한 육체':{gain:['physical'],loss:[],need:650},
 '사교적':{gain:['social'],loss:[],need:140},'신실함':{gain:['faith'],loss:[],need:480},
 '나태':{gain:['avoidDuty'],loss:['routine'],need:100},'소심함':{gain:['avoidChallenge'],loss:['challenge'],need:120},'허약':{gain:[],loss:['physical'],need:650},
 '산만함':{gain:['avoidStudy'],loss:['focus'],need:140}
};
const EXPERIENCE140={interval:24,lossFactor:1.5,gpLossFactor:3,prob:.12,cooldown:720};
function traitHistory140(c){let t=c.trait140;if(!t||typeof t!=='object'||Array.isArray(t))t=c.trait140={source:{},xp:{},loss:{},cool:{},next:{},last:{}};for(const k of ['source','xp','loss','cool','next','last'])if(!t[k]||typeof t[k]!=='object'||Array.isArray(t[k]))t[k]={};for(const n of c.traits||[])if(!Object.hasOwn(t.source,n))t.source[n]='legacy';return t;}
function initBirth140(c,d){let t=traitHistory140(c);for(const n of d.traits||[])t.source[n]='innate';for(const n of d.gpTraits||[])t.source[n]='gp';for(const n of d.rpTraits||[])t.source[n]='rp';for(const x of c.custom95||[])for(const r of x.rules||[])if(['species','trait'].includes(r.key)&&r.target)t.source[r.target]??='custom';c.created140=true;}
function traitSource140(c,n){if(speciesTraits137(c).includes(n))return 'species';return traitHistory140(c).source[n]||'legacy';}
function recordExperience140(c,flags,h){
 if(!c||!flags||h<=0)return;const d=traitHistory140(c);
 for(const [n,r] of Object.entries(ACQUIRED140)){
  const has=hasTrait137(c,n),src=traitSource140(c,n),key=has?'loss':'xp';
  if(has&&!['acquired','gp'].includes(src))continue;
  const types=has?r.loss:r.gain;
  let inc=0;for(const k of types)if(flags[k])inc=Math.max(inc,Math.min(h,Number(flags[k])||0));
  if(!inc)continue;
  // A deliberate contrary activity is required for loss; unrelated hours never decay traits.
  if(c.hour<(d.cool[n]||0))continue;
  d[key][n]=(d[key][n]||0)+inc;
  if(!has&&['근면','집중력','탐구심','신실함'].includes(n)){d.days149??={};let rec=d.days149[n]??={first:Math.floor((c.hour-h)/24),last:-1,count:0};let first=Math.floor(Math.max(0,c.hour-h)/24),end=Math.floor(Math.max(0,c.hour-1)/24);for(let day=Math.max(first,rec.last+1);day<=end;day++){rec.count++;rec.last=day;}if(rec.count<365||c.hour<(rec.first+365)*24)continue;}
  const need=r.need*(has?src==='gp'?EXPERIENCE140.gpLossFactor:EXPERIENCE140.lossFactor:1);
  if(d[key][n]<need||c.hour<(d.next[n]||0))continue;
  d.next[n]=c.hour+EXPERIENCE140.interval;
  if(Math.random()>=EXPERIENCE140.prob)continue;
  if(has){c.traits=c.traits.filter(x=>x!==n);d.source[n]='lost';if(d.days149)delete d.days149[n];d.loss[n]=0;d.xp[n]=0;d.cool[n]=c.hour+EXPERIENCE140.cooldown;log(c,'특성 상실 · '+n);(c.pendingEvents??=[]).push({title:'특성 상실',body:n+' 특성을 극복하거나 상실했습니다.',rarity:traitRank116(n),fail:false});}
  else if(traitAvailable140(n)&&!traitConflict137(c,n)){
   c.traits.push(n);d.source[n]='acquired';d.xp[n]=0;d.loss[n]=0;d.cool[n]=c.hour+EXPERIENCE140.cooldown;collectDex104(c);log(c,'특성 발견 · '+n);const ev=c.pendingEvents?.at(-1);if(ev?.title==='특성 발견')ev.rarity=traitRank116(n);
  }
 }
}
// Statuses are independent of the old transient battle statuses; wounds transfer on battle completion.
const STATUS140={
 exhaustion:['탈진','활동을 계속하기 어렵습니다.','휴식으로 피로를 낮추세요.'],
 minor:['경미한 부상','신체 수련 효율이 낮아집니다.','휴식 또는 치유 물약으로 회복합니다.'],
 severe:['중상','신체 활동을 하기 어렵습니다.','치유 물약으로 치료합니다.'],
 cold:['감기','전반적인 성장 효율이 낮아집니다.','휴식하거나 시간이 지나면 회복합니다.'],
 depleted:['마나 고갈','마나 사용 활동이 제한됩니다.','휴식 또는 마나 물약으로 회복합니다.'],
 overload:['마나 과부하','마나 관련 성장 효율이 낮아집니다.','휴식으로 회복합니다.']
};
const STATUS_TUNE140={exhaustOn:95,exhaustOff:55,depletedOn:.05,depletedOff:.2,minorHours:12,severeTreatment:2,coldHours:72,overloadHours:8,coldChance:.0008,sicklyMult:2};
function state140(c){if(!c.status140||typeof c.status140!=='object'||Array.isArray(c.status140))c.status140={};return c.status140;}
function manaRatio140(c){return energy(c).mana/Math.max(1,maxMana(c));}
function statusInstant140(c){let s=state140(c),q=STATUS_TUNE140;
 if(c.fatigue>=q.exhaustOn)s.exhaustion=true;else if(c.fatigue<=q.exhaustOff)delete s.exhaustion;
 if(manaRatio140(c)<=q.depletedOn)s.depleted=true;else if(manaRatio140(c)>=q.depletedOff)delete s.depleted;
 return s;
}
function statusTick140(c,h,flags,oldHour){let s=statusInstant140(c),q=STATUS_TUNE140,resting=!!flags.rest;
 if(resting&&s.minor){s.minor=Math.max(0,s.minor-h);if(!s.minor)delete s.minor;}
 if(s.cold){s.cold=Math.max(0,s.cold-h*(resting?2:1));if(!s.cold)delete s.cold;}
 if(resting&&s.overload){s.overload=Math.max(0,s.overload-h);if(!s.overload)delete s.overload;}
 if(flags.mana&&c.fatigue>=90&&!resting)s.overload=Math.max(s.overload||0,q.overloadHours);
 let first=Math.floor(oldHour/24)+1,last=Math.floor(c.hour/24);for(let day=first;day<=last;day++)if(!s.cold&&Math.random()<q.coldChance*(hasTrait137(c,'병약')?q.sicklyMult:1))s.cold=q.coldHours;
}
function isPhysical140(i,field=false){return field?[0,1,2,3].includes(i):[0,1,2,4].includes(i);}
function isMana140(i,field=false){return field?[4,5,6,7,18].includes(i):[3,8].includes(i);}
function statusGrowth140(c,i,field=false){let s=state140(c),m=s.cold?.8:1;if(s.exhaustion)return 0;if(isPhysical140(i,field)){if(s.severe)return 0;if(s.minor)m*=.8;}if(isMana140(i,field)){if(s.depleted)return 0;if(s.overload)m*=.6;}return m;}
function activeStatus140(c){let s=statusInstant140(c);return Object.keys(STATUS140).filter(k=>!!s[k]);}
function statusBlocks140(c,kind){let s=statusInstant140(c);return !!(s.exhaustion||kind==='physical'&&s.severe||kind==='mana'&&s.depleted);}
function actionKind140(k){k=PLACES116[k]?.action||k;if(['body','move','endurance','sense','martial','locPhysical','locStealth','ap','s0','s1','s2','s4'].includes(k))return 'physical';if(['magic','mana','control','locArcane','locHoly','locSpecialTrain','power','mp','s3','s8'].includes(k))return 'mana';return ['free','rest',undefined,null].includes(k)?'neutral':'other';}
