'use strict';
// Install after legacy overrides, before final layout renders.
const scheduledBefore137=scheduledHour;
scheduledHour=function(c,k){return withResult137(c,()=>scheduledBefore137(c,k))};
const actBefore137=act;
act=function(fn){const c=char();return c?withResult137(c,()=>actBefore137(fn)):actBefore137(fn)};
const rankBefore137=lifeRank116;
lifeRank116=function(){return resultScope137?.rank??rankBefore137()};
function setSecond137(k){let c=char();if(!c||!hasTrait137(c,'다중사고')||k&&!validSecond137(k))return;pause130();plan(c).second137=k;save();render()}
const scheduleBefore137=scheduleUI;
scheduleUI=function(c){return scheduleBefore137(c);};
const realmBefore137=realmUI;
realmUI=function(c){let e=energy(c),desc=CIRCLE_TEXT137[Math.min(10,e.m)]||CIRCLE_TEXT137[0];if(e.m>10)desc='고유 마법의 지속적 질적 발전';return realmBefore137(c)+`<div class="panel"><h3>경지와 생애</h3><p>${e.m}서클 · ${esc(desc)}</p><p>기준 수명 ${fmt(c.life)}년 · 경지·특성 반영 ${ageless137(c)?'노화 없음':fmt(effectiveLife137(c))+'년'}</p><p>투기: ${hasTrait137(c,'투기 적성')?'입문 자격 보유':c.talents[0]>=5?'전수 자격 충족 · 전수자 필요':'전수 자격 미충족'}</p><details><summary>학문 경지 기준</summary><p>흑마법: 체인</p><p>정령술: ${SPIRIT_RANK137.slice(1).join(' → ')}</p><p>신성술: 교회 직급에 대응 · 성녀 별도 · 성기사와 성마법사는 복합 경지 병기</p><p>연금술·과학·공학·전략·정치·행정·경제·상업: 개인 경지 없음, 지식·숙련·연구로 평가</p></details></div>`};
// Reconcile the direct learning wrapper: do not hide the separate realm description.
const learningBefore137=learningUI130;
learningUI130=function(c){return learningBefore137(c)};
// Non-combat knowledge and crafting use the existing alchemy recipes and inventory keys.
const KNOWLEDGE137=[['연금술',8],['물리학',14],['과학·공학',15],['대장술',16],['제작',17],['전략',9],['정치·행정',10],['경제·상업',10]];
function knowledge137(c){return c.knowledge137??={}}
function canStudy137(c){return !!c&&!c.battle&&!c.pendingEvents?.length&&c.fatigue<=85&&(academy(c).status!=='student'||freeHours61(c)>=2)}
function studyKnowledge137(i){let c=char(),row=KNOWLEDGE137[i];if(!row||!canStudy137(c))return;manualActivity(()=>{let v=fieldGrowth135(c,row[1],2)*mult95(c,'knowledge');let k=knowledge137(c);k[row[0]]=(k[row[0]]||0)+v;c.fatigue=clamp(c.fatigue+10*traitFx137(c,'fatigue'),0,100);log(c,row[0]+' 학습 · 지식 +'+fmt(v));tick(c,2)},2)}
function canSelfCraft137(c,k){let r=RECIPES115[k],need=10*(1+(ITEM_RANK113[k]??0))**2;return !!(r&&canStudy137(c)&&(knowledge137(c)['연금술']||0)>=need&&Object.entries(r.mat).every(([m,n])=>(economy50(c).bag[m]||0)>=craftNeed138(c,n)))}
function selfCraft137(k){let c=char();if(!canSelfCraft137(c,k))return;manualActivity(()=>{let b=economy50(c).bag;for(const [m,n] of Object.entries(RECIPES115[k].mat))b[m]-=craftNeed138(c,n);b[k]=(b[k]||0)+1+sum138(c,'craftCount');c.fatigue=clamp(c.fatigue+10*traitFx137(c,'fatigue'),0,100);c.pendingEvents??=[];c.pendingEvents.push({title:'연금술 제작 완료',rarity:ITEM_RANK113[k]??0,body:ITEMS50[k][0]+' ×'+(1+sum138(c,'craftCount')),fail:false});tick(c,2)},2)}
function knowledgeUI137(c){return `<div class="panel"><h3>비무력 학문 · 지식</h3><p class="mini">분야별 지식을 축적합니다.</p>${KNOWLEDGE137.map(([n],i)=>`<div class="row"><span>${n} · ${fmt(knowledge137(c)[n]||0)}</span><button onclick="studyKnowledge137(${i})" ${canStudy137(c)?'':'disabled'}>학습 2h</button></div>`).join('')}</div>`}
function craftUI137(c){return `<details class="panel"><summary>제작 · 연금술</summary>${Object.entries(RECIPES115).map(([k,r])=>`<p><b style="color:${ranks111[ITEM_RANK113[k]??0][1]}">${esc(ITEMS50[k][0])} · ${ranks111[ITEM_RANK113[k]??0][0]}</b><br><small>${(knowledge137(c)['연금술']||0)>=10*(1+(ITEM_RANK113[k]??0))**2?'지식 조건 충족':'연금술 지식 부족'} · ${Object.entries(r.mat).map(([m,n])=>esc(ITEMS50[m]?.[0]||m)+' ×'+craftNeed138(c,n)).join(' + ')}</small><br><button onclick="selfCraft137('${k}')" ${canSelfCraft137(c,k)?'':'disabled'}>제작 2h</button></p>`).join('')}</details>`}
learningUI130=function(c){return learningBefore137(c)+knowledgeUI137(c)};
const scheduleWithPeriods137=scheduleUI;
scheduleUI=function(c){return scheduleWithPeriods137(c)+craftUI137(c)};
// Prototype transmission encounter, kept separate from the canonical named NPC roster.
function spiritMentorAvailable137(c){return !!c&&academy(c).status==='student'&&!c.battle&&!c.pendingEvents?.length&&freeHours61(c)>=2&&['locCourt','locProf','locArena','locBody'].includes(location118(c))&&c.fatigue<=85}
function receiveSpirit137(){let c=char();if(!spiritMentorAvailable137(c)||hasTrait137(c,'투기 적성')||!spiritEligibility137(c))return;manualActivity(()=>{c.traits=[...new Set([...c.traits,'투기 적성'])];c.spiritMentor137={source:'오크 투기 전수자',hour:c.hour};log(c,'특성 발견 · 오크 투기 전수자에게 투기 적성을 전수받았다.');tick(c,2)},2)}
function extraRealmReq137(c,k){let e=energy(c),r=(e[k==='spirit'?'spirit137':'chain137']||0)+1;return {progress:Math.ceil(10*r*r*(k==='chain'?1+.12*(r-1):1)),mana:20+5*r*r,stat:8+3*r}}
function canTrainExtra137(c,k,h){if(!c||c.battle||c.pendingEvents?.length||c.fatigue>85)return false;if(academy(c).status==='student'&&freeHours61(c)<h)return false;if(k==='spirit')return hasTrait137(c,'투기 적성');return k==='chain'&&qualified118(c)&&location118(c)==='locSpecial'}
function trainExtraRealm137(k){let c=char();if(!['spirit','chain'].includes(k)||!canTrainExtra137(c,k,2))return;manualActivity(()=>{let e=energy(c),p=k==='spirit'?'spiritProgress137':'chainProgress137',g=fieldGrowth135(c,k==='spirit'?3:18,2)*mult95(c,'realmGrowth')*mult95(c,'adapt');if(k==='spirit'&&typeof circleGrowth150==='function')g=circleGrowth150(c,'aura',g);e[p]=(e[p]||0)+g;c.fatigue=clamp(c.fatigue+10*traitFx137(c,'fatigue'),0,100);log(c,(k==='spirit'?'투기':'체인')+' 수련 · +'+fmt(g));tick(c,2)},2)}
function canExtraBreak137(c,k){if(!canTrainExtra137(c,k,4)||c.fatigue>70)return false;let e=energy(c),q=extraRealmReq137(c,k),p=k==='spirit'?'spiritProgress137':'chainProgress137';return (e[p]||0)>=q.progress&&maxMana(c)>=q.mana&&c.stats[k==='spirit'?0:8]>=q.stat&&c.hour>=(e.cool||0)}
function breakExtra137(k){let c=char();if(!['spirit','chain'].includes(k)||!canExtraBreak137(c,k))return;manualActivity(()=>{let e=energy(c),q=extraRealmReq137(c,k),p=k==='spirit'?'spiritProgress137':'chainProgress137',r=k==='spirit'?'spirit137':'chain137';e.cool=c.hour+28;if(Math.random()<breakChance138(c,q)){e[r]=(e[r]||0)+1;e[p]-=q.progress;log(c,(k==='spirit'?'투기 · '+martialName137(e[r]):e[r]+'체인')+' 돌파 성공 · 24시간 재시도 제한')}else{e[p]*=.9;e.cool=c.hour+28;log(c,'경지 돌파 실패 · 진척도 10% 감소 · 24시간 재시도 제한')};c.fatigue=clamp(c.fatigue+20,0,100);tick(c,4)},4)}
function extraRealmUI137(c){let e=energy(c);return `<div class="panel"><h3>투기 및 체인</h3>${hasTrait137(c,'투기 적성')?'':`<p>오크 투기 전수자 · 근력 재능 A 이상 필요</p><button onclick="receiveSpirit137()" ${spiritMentorAvailable137(c)&&spiritEligibility137(c)?'':'disabled'}>전수받기 2h</button><p class="mini">학생의 자유시간 · 중앙 광장/교수동/대련장/육체단련실에서 만날 수 있습니다.</p>`}${[['spirit','투기'],['chain','흑마법']].map(([k,n])=>{let q=extraRealmReq137(c,k),r=e[k==='spirit'?'spirit137':'chain137']||0,p=e[k==='spirit'?'spiritProgress137':'chainProgress137']||0;return `<details><summary>${n} · ${k==='spirit'?martialName137(r):r+'체인'}</summary><p>${p>=q.progress?'수련 조건 충족':'수련이 더 필요함'} · ${maxMana(c)>=q.mana?'마나 조건 충족':'마나 부족'} · ${c.stats[k==='spirit'?0:8]>=q.stat?'관련 능력 충족':'관련 능력 부족'}</p><button onclick="trainExtraRealm137('${k}')" ${canTrainExtra137(c,k,2)?'':'disabled'}>수련 2h</button><button onclick="breakExtra137('${k}')" ${canExtraBreak137(c,k)?'':'disabled'}>돌파 4h</button></details>`}).join('')}<p class="mini">투기와 오라는 높은 쪽의 경지 수명 효과를 사용합니다. 체인 수련은 기존 특수 단련실의 출입 제한을 유지합니다.</p></div>`}
const oldRealmDetail137=realmUI;
realmUI=function(c){return oldRealmDetail137(c).replace('체인, 정령 계약, 교회 직급과 투기 전수는 후속 학문 시스템에서 실제 구현 예정.','정령 계약 및 교회 직급의 실제 성장·승급은 후속 학문 시스템에서 구현 예정.')+extraRealmUI137(c)};
// Grade counts remain visible even when an important event interrupts long progress.
const periodSchedule137=scheduleUI;
scheduleUI=function(c){return periodSchedule137(c)};
// Include the full proposed trait catalogue without awarding unimplemented effects.
const baseTraitPanel137=traitPanel104;
traitPanel104=function(c){return baseTraitPanel137(c)+`<details class="panel"><summary>특성 목록 · 60종</summary>${ranks111.map(([n,col],i)=>`<h4 style="color:${col}">${n}</h4>${TRAIT_ROWS137.filter(r=>r[0]===i).map(([_,name,desc,fx,pending])=>`<p><b>${esc(name)}</b> · ${esc(TRAITS[name].desc)}${pending&&!['투기 적성','마체'].includes(name)?' · 효과 후속 구현':''}</p>`).join('')}`).join('')}</details>`};
