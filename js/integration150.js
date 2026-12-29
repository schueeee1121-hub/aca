'use strict';
// v1.50 trial rules. Keep legacy skill indices, circles, slots, RP, and dex entries.
const TUNE150=Object.freeze({multiExponent:.75,foundation:.15,spiritControl:8,divineCost:3,regrowthDays:90});
const DIVINE_TECH150=[['divine:healing:basic','초급 치유','healing'],['divine:blessing:strength','근력 축복','blessing'],['divine:attack:spear','신성창','attack']];
const ASSASSIN_TECH150=[['assassin:stealth','은신','stealth']];
Object.assign(TECH148,{
 'divine:healing':{name:'치유술',parent:null,field:'신성술'},
 'divine:blessing':{name:'축복술',parent:null,field:'신성술'},
 'divine:attack':{name:'신성 공격술',parent:null,field:'신성술'},
 'assassin:stealth':{name:'은신술',parent:null,field:'암살술'},
 'assassin:disrupt':{name:'교란술',parent:null,field:'암살술'},
 'assassin:ambush':{name:'기습술',parent:null,field:'암살술'}
});
for(const [k,name,parent] of DIVINE_TECH150)TECH148[k]={name,parent:'divine:'+parent,grade:0,field:'신성술'};
TECH148['assassin:stealth:basic']={name:'은신',parent:'assassin:stealth',grade:0,field:'암살술'};
function sys150(c){let s=c.system150;if(!s||typeof s!=='object'||Array.isArray(s))s=c.system150={};s.spiritMagic??={};s.divineTech??={};s.assassinTech??={};s.circles??={};s.divineRegrowth=Number.isFinite(s.divineRegrowth)?Math.max(0,s.divineRegrowth):0;return s;}
function circleTypes150(c){let s=state148(c),e=energy(c);return {magic:e.m>0||!!s.magicEntered150,aura:!!s.aura};}
function circleRate150(c,k){let types=circleTypes150(c),n=Number(types.magic)+Number(types.aura)+(types[k]?0:1);if(!n)return 1;let e=energy(c),mine=k==='magic'?e.m:e.a,highest=Math.max(types.magic?e.m:0,types.aura?e.a:0);return Math.pow(n,-TUNE150.multiExponent)*(1+TUNE150.foundation*Math.max(0,highest-mine));}
function circleGrowth150(c,k,g){return g*circleRate150(c,k);}
function abandonCircle150(k){let c=char();if(!c||!['magic','aura'].includes(k)||c.battle||c.pendingEvents?.length)return;let types=circleTypes150(c);if(!types[k]||!confirm((k==='magic'?'일반 마법':'오러')+' 서클을 완전히 포기합니까? 경지와 수련 진척은 잃고 지식·기술 숙련은 보존됩니다.'))return;let e=energy(c),s=state148(c);rewardCircle151(c,k==='magic'?'m':'a',k==='magic'?e.m:e.a);let a=academic145(c)[k==='magic'?'마법':'무술'];a.realms={0:0};if(k==='magic'){e.m=0;e.mp=0;s.magicEntered150=false;}else{e.a=0;e.ap=0;s.aura=null;s.auraMastery=0;}e.mana=Math.min(e.mana,maxMana(c));log(c,(k==='magic'?'일반 마법':'오러')+' 서클 포기');save();render();}
const acquireBefore150=acquireAura148;acquireAura148=function(c,key){let result=acquireBefore150(c,key);if(result){let s=state148(c);s.circles150??={};s.circles150.aura=key;}return result;};
const realmBefore150=applyRealm145;applyRealm145=function(c,k,r,q,relax){let result=realmBefore150(c,k,r,q,relax);if(k==='m'&&!activeRealm145(c,k).extra)state148(c).magicEntered150=true;return result;};
function martialStage150(c){let s=state148(c),v=Object.entries(s.tech).filter(([k])=>TECH148[k]&&(!TECH148[k].field||TECH148[k].field==='무술')).reduce((m,[k,x])=>Math.max(m,STAGES148.indexOf(stage148(x,c,k))),-1);return v;}
function martialStanding150(c){let r=energy(c).a,s=martialStage150(c);if(!state148(c).aura||r<1)return state148(c).entered?'무술 입문 · 오러 서클 미보유':'미입문';let need=r===1?0:r<=3?1:r<=5?2:r===6?3:r===7?4:5;if(s<need)return '술법 성취 부족';if(r===1)return '소드 비기너';if(r===2)return '소드 유저 초입';if(r===3)return '소드 유저 숙련';if(r<=6)return '소드 익스퍼트 '+['','', '', '', '하급','중급','상급'][r];if(r===7)return '소드 마스터';if(r<=9)return '그랜드 소드 마스터 '+(r===8?'초입':'숙련');if(r>=10)return '그랜드 소드 마스터 숙련 · 상위 질적 성취 판정 보류';return '그랜드 소드 마스터 숙련';}
const realmLabelBefore150=realmLabel145;realmLabel145=function(k,r,extra){return k==='a'&&!extra?r+'서클':k==='m'&&!extra&&r>=12?r+'서클 · 초월자':realmLabelBefore150(k,r,extra);};
const realmSlotBefore150=realmSlot143;realmSlot143=function(c,k){let h=realmSlotBefore150(c,k);return k==='a'?h.replace('무술 · '+energy(c).a+'서클','오러 · '+energy(c).a+'서클'):h;};
// A divine rank can fall with faith or goodness. Recovery is earned through continued prayer.
const targetBefore150=divineTarget147;divineTarget147=function(d,faithTrait=false){let target=targetBefore150(d,faithTrait);return d.regrowth150>0?Math.min(target,d.rank):target;};
const finalizeBefore150=finalizePrayerDay147;finalizePrayerDay147=function(c,d){let before=d.rank,prayed=d.todayPrayer>=DIVINE_TUNE147.dailyHours||d.excused;d.regrowth150=Number.isFinite(d.regrowth150)?Math.max(0,d.regrowth150):0;if(prayed&&d.good149>=0)d.regrowth150=Math.max(0,d.regrowth150-1);let result=finalizeBefore150(c,d);if(d.rank<before)d.regrowth150+=TUNE150.regrowthDays;sys150(c).divineRegrowth=d.regrowth150;return result;};
function spiritKey150(id){return 'magic:'+id+':ball';}
function spiritPracticeCost156(c){return Math.max(1,2/(1+Math.max(0,c.stats[8])/50));}
function spiritPracticeReason156(c,j,id,scheduled=false){
 let sp=sys146(c).spirits[j],row=ELEMENTS149.find(x=>x[0]===id);
 if(!sp||!row||sp.element!==row[1])return '해당 속성의 계약 정령 필요';
 if(storageBlocked)return '저장 상태 확인 필요';
 if(c.battle||c.pendingEvents?.length||inJourney139(c))return '전투·사건·여행 진행 중';
 if(energy(c).mana<=0)return '마나 고갈';
 if(c.stats[8]<TUNE150.spiritControl)return '마나제어력 '+TUNE150.spiritControl+' 이상 필요';
 if(!Number.isFinite(sp.reserve))sp.reserve=spiritForceMax146(sp);
 if(sp.reserve<spiritPracticeCost156(c))return '정령력 부족 · 필요 '+fmt(spiritPracticeCost156(c));
 if(statusBlocks140(c,'other'))return '상태이상으로 수련 불가';
 if(scheduled?(c.fatigue>=plan(c).threshold||c.hp<=35):c.fatigue>85)return '휴식 필요';
 if(!scheduled&&academy(c).status==='student'&&freeHours61(c)<1)return '연속 자유시간 1시간 필요';
 return '';
}
function spiritCan150(c,j,id){return !spiritPracticeReason156(c,j,id);}
function learnSpirit150(j,id){let c=char();if(!c||!spiritCan150(c,j,id))return;let key=spiritKey150(id),s=sys150(c);if(Object.hasOwn(s.spiritMagic,key))return;manualActivity(()=>{s.spiritMagic[key]=0;revealTech148(c,'spirit:magic');revealTech148(c,'magic:'+id);revealTech148(c,key);log(c,'정령마법 · '+TECH148[key].name+' 습득');tick(c,1);},1);}
function practiceSpiritHour156(c,j,id){
 let key=spiritKey150(id),sp=sys146(c).spirits[j],control=Math.max(0,c.stats[8]);
 sp.reserve=Math.max(0,sp.reserve-spiritPracticeCost156(c));
 gainMode151(c,'spiritMagic',key,.12*(RATE[subjectRank145(c,'정령술')]||1)*(1+Math.log1p(control)/10)*(1+sp.aff/200),true);
 sp.mastery+=.03;academic145(c)['정령술'].mastery+=.03;c.fatigue=clamp(c.fatigue+4,0,100);log(c,'정령마법 · '+TECH148[key].name+' 연습');return tick(c,1);
}
function practiceSpirit150(j,id){let c=char(),key=spiritKey150(id);if(!c||!spiritCan150(c,j,id)||!Object.hasOwn(sys150(c).spiritMagic,key))return;manualActivity(()=>practiceSpiritHour156(c,j,id),1);}
// Old buttons from an already open panel must not raise ordinary spell mastery.
practiceSpiritMagic146=function(j,i){let c=char(),sp=c&&sys146(c).spirits[j],row=sp&&ELEMENTS149.find(x=>x[1]===sp.element);if(!row||skillElement146(Number(i))!==sp.element)return;let id=row[0],key=spiritKey150(id);return Object.hasOwn(sys150(c).spiritMagic,key)?practiceSpirit150(j,id):learnSpirit150(j,id);};
const oldSpiritPanel150=spiritPanel146;spiritPanel146=function(c){let h=oldSpiritPanel150(c);h=h.replace(/<div class="row"><span>정령마법 · [^<]*<\/span><button onclick="practiceSpiritMagic146\([^)]*\)"[^>]*>연습 1h<\/button><\/div>/g,'');let list=sys146(c).spirits,known=sys150(c).spiritMagic,rows=list.map((sp,j)=>{let row=ELEMENTS149.find(x=>x[1]===sp.element);if(!row)return '';let [id,,name]=row,k=spiritKey150(id),has=Object.hasOwn(known,k);let reason=spiritPracticeReason156(c,j,id);return `<div class="spiritPractice156"><div class="row"><span>${esc(spiritName146(sp))} · ${esc(name)}${has?' · '+modeStage151(c,'spiritMagic',k,known[k])+' · 숙련 '+fmt(known[k]):''}</span><button onclick="${has?'practiceSpirit150':'learnSpirit150'}(${j},'${id}')" ${reason?'disabled':''}>${has?'연습':'습득'} 1h</button></div>${reason?`<small>${esc(reason)}</small>`:''}</div>`;}).join('');return h+`<details class="panel"><summary>정령마법 · ${Object.keys(known).length}/7</summary><p class="mini">정령의 자연력과 마나 제어력으로 발현합니다. 일반 마법 서클과 숙련도는 사용하지 않습니다.</p>${rows||'<p>계약한 정령이 없습니다.</p>'}</details>`;};
function divineCan150(c,k){let d=divine147(c);return !!d.unlocked&&d.rank>=1&&DIVINE_TECH150.some(x=>x[0]===k);}
function learnDivine150(k){let c=char();if(!c||!divineCan150(c,k)||Object.hasOwn(sys150(c).divineTech,k)||!canManual146(c,2))return;manualActivity(()=>{let s=sys150(c);s.divineTech[k]=0;revealTech148(c,TECH148[k].parent);revealTech148(c,k);log(c,TECH148[k].name+' 습득');tick(c,2);},2);}
function useDivine150(k){let c=char(),d=c&&divine147(c),s=c&&sys150(c);if(!c||!Object.hasOwn(s.divineTech,k)||!divineCan150(c,k)||d.current<TUNE150.divineCost||!canManual146(c,1))return;manualActivity(()=>{d.current-=TUNE150.divineCost;let gained=gainMode151(c,'divineTech',k,.12*(RATE[d.compatibility]||1)*divineInsight147(c),true);academic145(c)['신성술'].mastery+=gained*.25;if(k==='divine:healing:basic')c.hp=Math.max(c.hp,Math.min(maxHP138(c),c.hp+8+Math.sqrt(s.divineTech[k])));if(k==='divine:blessing:strength'){s.blessingUntil=c.hour+3;s.blessingStrength=3+Math.floor(Math.sqrt(s.divineTech[k]));}c.fatigue=clamp(c.fatigue+3,0,100);log(c,TECH148[k].name+(k==='divine:attack:spear'?' 연습':' 사용'));tick(c,1);},1);}
const divinePanelBefore150=divinePanel147;divinePanel147=function(c){let h=divinePanelBefore150(c),d=divine147(c);if(!d.unlocked)return h;let s=sys150(c);return h.replace('</details>',`<p class="mini">성선은 서클과 독립합니다. 퇴보 후 재성장 부담 ${fmt(d.regrowth150||0)}일</p></details>`)+`<details class="panel"><summary>신성술 기술</summary>${DIVINE_TECH150.map(([k,n])=>{let has=Object.hasOwn(s.divineTech,k);return `<div class="row"><span>${n}${has?' · '+modeStage151(c,'divineTech',k,s.divineTech[k])+' · 숙련 '+fmt(s.divineTech[k]):''}</span><button onclick="${has?'useDivine150':'learnDivine150'}('${k}')" ${divineCan150(c,k)&&(has?d.current>=TUNE150.divineCost&&canManual146(c,1):canManual146(c,2))?'':'disabled'}>${has?k==='divine:attack:spear'?'연습 1h':'사용 1h':'습득 2h'}</button></div>`;}).join('')}<p class="mini">신성창의 전투 판정은 수치 확정 후 적용됩니다.</p></details>`;};
const entryBefore151=entered146;entered146=function(c,n){if(n==='암살술'&&Object.keys(sys150(c).assassinTech).length)return true;return entryBefore151(c,n);};
function assassinCan150(c){return !!c&&academic145(c)['암살술'].knowledge>=1&&canManual146(c,2);}
function learnAssassin150(){let c=char();if(!assassinCan150(c)||Object.hasOwn(sys150(c).assassinTech,'assassin:stealth:basic'))return;manualActivity(()=>{sys150(c).assassinTech['assassin:stealth:basic']=0;revealTech148(c,'assassin:stealth');revealTech148(c,'assassin:stealth:basic');log(c,'은신 습득');tick(c,2);},2);}
function practiceAssassin150(){let c=char(),s=c&&sys150(c);if(!c||!Object.hasOwn(s.assassinTech,'assassin:stealth:basic')||!canManual146(c,1))return;manualActivity(()=>{gainMode151(c,'assassinTech','assassin:stealth:basic',.12*(RATE[subjectRank145(c,'암살술')]||1),true);academic145(c)['암살술'].mastery+=.03;c.fatigue=clamp(c.fatigue+4,0,100);log(c,'은신 연습');tick(c,1);},1);}
const assassinRankBefore150=assassinRank147;assassinRank147=function(c){let values=Object.values(sys150(c).assassinTech).filter(Number.isFinite);if(!values.length)return assassinRankBefore150(c);let a=academic145(c),v=a['암살술'],related=Object.entries(a).filter(([n])=>n!=='암살술').map(([,x])=>Math.sqrt(Math.max(0,x.knowledge+x.mastery))).sort((x,y)=>y-x).slice(0,3).reduce((x,y)=>x+y,0),legacy=knownAssassin147(c).reduce((t,i)=>t+Math.sqrt(energy(c).skills[i]),0)*2,score=v.mastery+v.knowledge*.5+legacy+values.reduce((t,x)=>t+Math.sqrt(Math.max(0,x)+1),0)*2+related;return ASSASSIN_THRESH147.reduce((r,x,i)=>score>=x?i:r,0);};
const assassinPanelBefore150=assassinPanel147;assassinPanel147=function(c){let h=assassinPanelBefore150(c).replace('<summary>암살술 ·','<summary>암살 ·').replace('습득 기술 '+knownAssassin147(c).length+'개','습득 기술 '+(knownAssassin147(c).length+Object.keys(sys150(c).assassinTech).length)+'개'),s=sys150(c),has=Object.hasOwn(s.assassinTech,'assassin:stealth:basic');return h+`<details class="panel"><summary>암살술 · 은신술·교란술·기습술</summary><p class="mini">암살 학문의 종합 경지와 암살술의 개별 숙련은 별도로 성장합니다.</p><div class="row"><span>은신${has?' · '+stage148(s.assassinTech['assassin:stealth:basic'],c,'assassin:stealth:basic'):''}</span><button onclick="${has?'practiceAssassin150':'learnAssassin150'}()" ${has?canManual146(c,1)?'':'disabled':assassinCan150(c)?'':'disabled'}>${has?'연습 1h':'습득 2h'}</button></div></details>`;};
const publicTalentsBefore150=publicTalents52;publicTalents52=function(c){return publicTalentsBefore150(c).replace(/암살술/g,'암살');};
const knowledgeBefore150=knowledgeUI137;knowledgeUI137=function(c){return knowledgeBefore150(c).replace(/암살술/g,'암살');};
const realmUIBefore150=realmUI;realmUI=function(c){let e=energy(c),types=circleTypes150(c),h=realmUIBefore150(c);return h+`<details class="panel"><summary>서클 성질 · 무술 종합 경지</summary><p>일반 마법 ${types.magic?e.m+'서클':'미보유'} · 오러 ${types.aura?e.a+'서클':'미보유'} · 성선 ${DIVINE_RANKS147[divine147(c).rank]}</p><p>무술 종합 경지: ${martialStanding150(c)} · 술법 성취와 오러 서클을 함께 평가</p><p class="mini">서클 성장 배율: 마법 ${fmt(circleRate150(c,'magic'))} · 오러 ${fmt(circleRate150(c,'aura'))}. 성선은 복합 부담에서 제외됩니다.</p>${types.magic?'<button class="danger" onclick="abandonCircle150(\'magic\')">마법 서클 완전 포기</button>':''}${types.aura?'<button class="danger" onclick="abandonCircle150(\'aura\')">오러 서클 완전 포기</button>':''}</details>`;};
const actionBefore150=action91;action91=function(c,k,i){let a=actionBefore150(c,k,i),s=sys150(c);if(a&&s.blessingUntil>c.hour){let base=a.s;a.s=j=>base(j)+(j===0?(s.blessingStrength||0):0);}return a;};
const useBefore150=useSkill;useSkill=function(i){let c=char(),row=SKILLS[Number(i)];if(c&&TECH148['legacy:'+i]?.aura&&(!state148(c).aura||energy(c).a<(row?.[2]||1)))return;if(c&&row?.[1]==='m'&&!forbidden118.includes(Number(i))&&!DIVINE_SKILLS147.has(Number(i))&&energy(c).m<row[2])return;return useBefore150(i);};
const skillActionBefore150=action91;action91=function(c,k,i){if(k==='skill'){let row=SKILLS[Number(i)];if(TECH148['legacy:'+i]?.aura&&(!state148(c).aura||energy(c).a<(row?.[2]||1)))return null;if(row?.[1]==='m'&&!forbidden118.includes(Number(i))&&!DIVINE_SKILLS147.has(Number(i))&&energy(c).m<row[2])return null;}return skillActionBefore150(c,k,i);};
const collectBefore150=collectDex104;collectDex104=function(c){let changed=collectBefore150(c);if(!c)return changed;let d=dexState148(),s=sys150(c);if(Object.keys(s.spiritMagic).length&&!d.tech148.includes('spirit:magic')){d.tech148.push('spirit:magic');changed=true;}for(const k of [...Object.keys(s.spiritMagic),...Object.keys(s.divineTech),...Object.keys(s.assassinTech)]){if(!TECH148[k])continue;for(let p=k;p;p=TECH148[p]?.parent){if(!d.tech148.includes(p)){d.tech148.push(p);changed=true;}}}return changed;};
for(const c of db.slots||[])if(c){sys150(c);state148(c);}

// v1.51 compatibility and regression repairs. Keep canonical saved IDs.
function circleGrowthSafe151(c,k,g){return typeof circleGrowth150==='function'?circleGrowth150(c,k,g):g;}
function rewardCircle151(c,k,r){let s=sys150(c),a=academic145(c)[k==='m'?'마법':'무술'];s.rewardedCircle151??={};let old=s.rewardedCircle151[k];if(!Number.isFinite(old))old=Math.max(0,energy(c)[k]||0,...Object.keys(a.realms).map(Number).filter(Number.isFinite));s.rewardedCircle151[k]=Math.max(old,r||0);return old;}
const applyBefore151=applyRealm145;applyRealm145=function(c,k,r,q,relax){let t=activeRealm145(c,k);if(!t.extra)rewardCircle151(c,k,t.level);return applyBefore151(c,k,r,q,relax);};
// Mode-specific mastery maps remain canonical for save compatibility; groups are derived, not duplicated.
TECH148['spirit:magic']={name:'정령마법',parent:null,field:'정령술'};
TECH148['assassin:arts']={name:'암살술',parent:null,field:'암살술'};
for(const k of ['assassin:stealth','assassin:disrupt','assassin:ambush'])TECH148[k].parent='assassin:arts';
function groupMode151(mode,k){return mode==='spiritMagic'?'spirit:magic':TECH148[k]?.parent;}
function groupsMode151(c,mode){let out={},map=sys150(c)[mode];for(const [k,v] of Object.entries(map)){if(!TECH148[k]||!Number.isFinite(v))continue;let p=groupMode151(mode,k),weight=.5;while(p){out[p]=(out[p]||0)+v*weight;weight*=.5;p=TECH148[p]?.parent;}}return out;}
function modeStage151(c,mode,k,v){return mode!=='assassinTech'?STAGES148[THRESH148.reduce((n,x,i)=>v>=x?i:n,0)]:stage148(v,c,k);}
function modeName151(k){return k==='spirit:magic'?'정령마법':TECH148[k]?.name||k;}
function gainMode151(c,mode,k,base,direct=false){let s=sys150(c),map=s[mode];if(!map||!Object.hasOwn(map,k)||!Number.isFinite(base)||base<=0)return 0;let pref=s.focus151?.[mode]||{},groups=groupsMode151(c,mode),p=groupMode151(mode,k),chain=[];while(p){chain.push(p);p=TECH148[p]?.parent;}let focus=pref.focus===k,path=chain.includes(pref.path),rate=direct||focus&&path?1:focus?.8:path?.6:.2;let bonus=1+chain.reduce((n,x)=>n+Math.min(.5,(groups[x]||0)/((groups[x]||0)+500)),0),g=base*rate*bonus;map[k]+=g;return g;}
function setModeFocus151(mode,k,v){let c=char();if(!c||!['spiritMagic','divineTech','assassinTech'].includes(mode)||!['path','focus'].includes(k))return;let s=sys150(c),valid=k==='path'?groupsMode151(c,mode):s[mode];if(v&&!Object.hasOwn(valid,v))return;s.focus151??={};s.focus151[mode]??={};s.focus151[mode][k]=v;save();render();}
function modeFocusUI151(c,mode){let s=sys150(c),map=s[mode],groups=groupsMode151(c,mode),pref=s.focus151?.[mode]||{};if(!Object.keys(map).length)return '';let options=(obj,selected)=>'<option value="">균형</option>'+Object.keys(obj).map(k=>`<option value="${esc(k)}" ${selected===k?'selected':''}>${esc(modeName151(k))}</option>`).join('');return `<details class="panel"><summary>기술 성장 경로</summary><label>메인 성장 경로<select onchange="setModeFocus151('${mode}','path',this.value)">${options(groups,pref.path)}</select></label><label>주요 성장 기술<select onchange="setModeFocus151('${mode}','focus',this.value)">${options(map,pref.focus)}</select></label>${Object.entries(groups).map(([k,v])=>`<p>${esc(modeName151(k))} · ${modeStage151(c,mode,k,v)} · ${fmt(v)}</p>`).join('')}</details>`;}
const fieldBefore151=fieldGrowth135;fieldGrowth135=function(c,i,b){let n=lessonSubject146&&context145?.type==='lecture'?lessonSubject146:context145?.subject||subjectName145(i),before=academic145(c)[n]?.mastery||0,g=fieldBefore151(c,i,b),delta=Math.max(0,(academic145(c)[n]?.mastery||0)-before),mode=({정령술:'spiritMagic',신성술:'divineTech',암살술:'assassinTech'})[n];if(mode&&delta>0&&!['study','research','real'].includes(context145?.type)){let keys=Object.keys(sys150(c)[mode]).filter(k=>TECH148[k]&&(mode!=='divineTech'||divineCan150(c,k))&&(mode!=='spiritMagic'||sys146(c).spirits.some(sp=>ELEMENTS149.some(([id,el])=>sp.element===el&&spiritKey150(id)===k))));for(const k of keys)gainMode151(c,mode,k,delta/keys.length);}return g;};
const spiritPanelBefore151=spiritPanel146;spiritPanel146=c=>spiritPanelBefore151(c)+modeFocusUI151(c,'spiritMagic');
const divinePanelBefore151=divinePanel147;divinePanel147=c=>divinePanelBefore151(c)+modeFocusUI151(c,'divineTech');
const assassinPanelBefore151=assassinPanel147;assassinPanel147=c=>assassinPanelBefore151(c)+modeFocusUI151(c,'assassinTech');
for(const c of db.slots||[])if(c){rewardCircle151(c,'a',energy(c).a);rewardCircle151(c,'m',energy(c).m);}

// Prayer is the existing divine practice route; no new schedule action is introduced.
const prayerBefore151=divinePrayerHour147;divinePrayerHour147=function(c){let before=academic145(c)['신성술'].mastery,result=prayerBefore151(c),delta=Math.max(0,academic145(c)['신성술'].mastery-before),keys=Object.keys(sys150(c).divineTech).filter(k=>divineCan150(c,k));if(delta>0)for(const k of keys)gainMode151(c,'divineTech',k,delta/keys.length);return result;};

// v1.56: per-spell life plans use the same resource and growth function as manual practice.
const SPIRIT_PLAN156=Object.fromEntries(ELEMENTS149.map(([id,el,name])=>['spiritPractice156_'+id,{id,el,name}]));
for(const [key,x] of Object.entries(SPIRIT_PLAN156)){
 ACT146[key]={n:'정령술',type:'spellPractice156',label:'정령마법 수련 · '+x.name,desc:'개별 정령마법·정령술 및 개별 정령 숙련도 성장',craft:false};
 PLAN_OPTIONS.push([key,ACT146[key].label]);TRAIN_DESC51[key]=ACT146[key].desc;ACTIVITY_COLORS141[key]='#6fc4ac';
}
const spiritAllowedBefore156=activityAllowed146;
activityAllowed146=function(c,key){let x=SPIRIT_PLAN156[key];return x?Object.hasOwn(sys150(c).spiritMagic,spiritKey150(x.id))&&sys146(c).spirits.some(sp=>sp.element===x.el):spiritAllowedBefore156(c,key);};
const academicBefore156=academicHour146;
academicHour146=function(c,key){
 let x=SPIRIT_PLAN156[key];if(!x)return academicBefore156(c,key);
 if(!activityAllowed146(c,key))return tick(c,1);
 let candidates=sys146(c).spirits.map((sp,j)=>({sp,j})).filter(({sp,j})=>sp.element===x.el&&!spiritPracticeReason156(c,j,x.id,true)).sort((a,b)=>b.sp.reserve-a.sp.reserve||b.sp.rank-a.sp.rank);
 if(!candidates.length){let matching=sys146(c).spirits.findIndex(sp=>sp.element===x.el),reason=spiritPracticeReason156(c,matching,x.id,true);warnActivity146(c,key,'정령마법 수련 중단 · '+reason);return rest(1);}
 if(academy(c).status==='student'&&!atCampus139(c))missSchool139(c);
 return withActivity140(c,{routine:1,focus:1,mana:1},()=>practiceSpiritHour156(c,candidates[0].j,x.id));
};
