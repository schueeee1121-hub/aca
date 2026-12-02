// v1.2.0 additions. The persisted hour and legacy records stay untouched.
const YEAR120 = 365;
const DAYS120 = [30,30,30,30,30,30,30,30,30,30,30,35];
function calendarDay120(c) { return Math.floor(c.hour / 24) + (c.calendarOffset120 || 0); }
function calendarParts120(c) {
  let day = calendarDay120(c), year = Math.floor(day / YEAR120), within = day - year * YEAR120, month = 0;
  while (month < 11 && within >= DAYS120[month]) within -= DAYS120[month++];
  return {year: (c.baseYear120 ?? 721) + year, month: month + 1, day: within + 1};
}
function worldYear120(c) { return calendarParts120(c).year; }
function calendarMonthDay120(c) { let p = calendarParts120(c); return `${p.month}월 ${p.day}일`; }
function academicElapsed120(c, hour = c.hour) {
  let a = academy(c);
  return Math.floor(hour / 24) - Math.floor(a.entry / 24) + (c.academicOffset120 || 0);
}
function termIndex120(c, hour = c.hour) {
  let n = Math.max(0, academicElapsed120(c, hour)), year = Math.floor(n / YEAR120), within = n % YEAR120;
  return year * 2 + (within >= 180 ? 1 : 0);
}
function termDay120(c, hour = c.hour) {
  let n = Math.max(0, academicElapsed120(c, hour)) % YEAR120;
  return n >= 180 ? n - 180 : n;
}
function termStart120(term) { return Math.floor(term / 2) * YEAR120 + (term % 2 ? 180 : 0); }
function academicTargetHour120(c, elapsedDay) {
  return (Math.floor(academy(c).entry / 24) + elapsedDay - (c.academicOffset120 || 0)) * 24;
}
function nextAcademicTarget120(c) {
  let term = termIndex120(c), start = termStart120(term), day = termDay120(c);
  return start + (day < 150 ? 150 : term % 2 ? 185 : 180);
}
function migrateCalendar120(x) {
  let changed = false;
  for (const c of x.slots) {
    if (!c || Number.isFinite(c.calendarOffset120)) continue;
    let oldDay = Math.floor(c.hour / 24), a = c.academy;
    c.calendarOffset120 = Math.floor(oldDay / 360) * 5;
    c.baseYear120 = 721;
    c.academicOffset120 = a && Number.isFinite(a.entry) ? Math.floor(Math.max(0, oldDay - Math.floor(a.entry / 24)) / 360) * 5 : 0;
    changed = true;
  }
  return changed;
}
if (migrateCalendar120(db) && !storageBlocked) save();
age = function(c) { return c.age + Math.floor(calendarDay120(c) / YEAR120); };
date = function(c) { let p = calendarParts120(c); return `세계력 ${p.year}년 ${p.month}월 ${p.day}일 ${String(c.hour % 24).padStart(2,'0')}:00`; };
schoolDay = function(c) { let a = academy(c), d = Math.floor(c.hour / 24); return a.status === 'student' && c.hour >= a.entry && termDay120(c) < 150 && d % 7 < 5; };
academicPhase = function(c) {
  let a = academy(c);
  if (a.status !== 'student') return {vac:false,label:a.status === 'graduate' ? '졸업 이후' : '입학 전',count:'자유 생활'};
  let term = termIndex120(c), day = termDay120(c), vac = day >= 150;
  return {vac,label:vac ? (term % 2 ? '겨울방학' : '여름방학') : (term % 2 + 1) + '학기 진행 중',count:(vac ? '방학 ' : '학기 ') + (day - (vac ? 149 : 0)) + '일차'};
};
assessmentInfo114 = function(c) {
  let a = academy(c);
  if (a.status !== 'student' || !Number.isFinite(a.entry) || c.hour < a.entry) return null;
  let term = termIndex120(c), day = termDay120(c), evalDay = day === 148 ? 0 : day === 149 ? 1 : -1;
  let until = day < 148 ? 148 - day : evalDay >= 0 ? 0 : termStart120(term + 1) + 148 - academicElapsed120(c);
  return {term,day:evalDay,until};
};
academyClock = function(c, previousHour = c.hour) {
  let a = academy(c);
  if (a.status !== 'student' || !Number.isFinite(a.entry)) return;
  let first = Math.max(0, termIndex120(c, previousHour) - 1), last = termIndex120(c);
  for (let term = first; term <= last; term++) for (let day = 0; day < 2; day++) {
    let start = academicTargetHour120(c, termStart120(term) + 148 + day), finish = start + 17;
    if (previousHour < start && c.hour >= start) {
      let r = assessmentRecord114(c, term);
      r.started120 ??= [false,false];
      if (!r.started120[day]) {
        r.started120[day] = true;
        c.pendingEvents ??= [];
        c.pendingEvents.push({title:`학기평가 ${day + 1}일차`,body:day ? '전공 이론과 숙련 평가가 시작됩니다.' : '조별 학교 던전 평가가 시작됩니다.',rarity:1,fail:false});
      }
    }
    if (previousHour < finish && c.hour >= finish) assessmentStage114(c, term, day);
  }
};
function academicNotice120(c) {
  let q = assessmentInfo114(c);
  if (!q) return '';
  let day = termDay120(c), term = termIndex120(c), label, remaining;
  if (q.day >= 0) { label = `학기평가 ${q.day + 1}일차`; remaining = ''; }
  else if (day < 148) { label = '학기평가'; remaining = ` D-${148-day}`; }
  else if (day === 150) { label = '방학식'; remaining = ' 오늘'; }
  else if (day < 150) { label = '방학식'; remaining = ` D-${150-day}`; }
  else { label = '개강'; remaining = ` D-${(term % 2 ? 185 : 180)-day}`; }
  return label+remaining;
}
assessmentCountdown114 = function(c) {let label=academicNotice120(c);return label?`<div class="mini" style="color:#e8ca91">${label}</div>`:'';};
const assessmentUIBefore120=assessmentUI114;
assessmentUI114=function(c){let html=assessmentUIBefore120(c),label=academicNotice120(c);return label?html.replace(/<p>(?:평가 \d일차|평가까지 \d+일) · 학기 마지막 2일 · 08~17시<\/p>/,`<p>${label} · 학기 마지막 2일 · 08~17시</p>`):html;};

// Keep the existing world simulation values, with the new month boundary.
worldTick80 = function(c) {
  let w = world80(c), day = calendarDay120(c), year = Math.floor(day / YEAR120), month = year * 12 + Math.min(11, Math.floor((day % YEAR120) / 30));
  while (w.month < month) {
    w.month++;
    let war = storyData70(c).war?.includes('전쟁 발발');
    for (let n of w.nations) {
      n.econ = clamp(n.econ + (Math.random()-.46)*3 - (war?.3:0),0,100);
      n.mil = clamp(n.mil + (Math.random()-.5)*3 + (war?.4:0),0,100);
      n.tech = clamp(n.tech + Math.random()*.4,0,100);
      n.stable = clamp(n.stable + (Math.random()-.48)*2 - (war?.5:0),0,100);
      n.pop = Math.max(1,n.pop*(1+(war?-.001:.0005)));
    }
    for (let r of w.relations) r[2] = clamp(r[2]+(Math.random()-.5)*4-(war && r[1]===4 ? 2 : 0),-100,100);
    for (let i=0;i<w.people.length;i++) {
      let p=w.people[i];p.age=(i===4?12:15)+Math.floor(w.month/12);
      if (w.month>=72 && p.job==='학생') p.job=['기사','성직자','전략관','기사','마법사','정령술사','암살자','연금술사'][i];
      if (p.age>=p.life) p.alive=false;
    }
    if (w.month%12===0) { let n=w.nations[0];w.news.unshift(`세계력 ${(c.baseYear120 ?? 721)+Math.floor(w.month/12)}년 · 제국 경제 ${Math.round(n.econ)} · 안정 ${Math.round(n.stable)}`);w.news=w.news.slice(0,6); }
    if (w.org) w.org.members+=Math.floor(w.org.rep/20);
  }
};
function storyDay120(c) { return calendarDay120(c) - (721 - (c.baseYear120 ?? 721)) * YEAR120; }

const createBefore120 = create;
create = function() {
  let slot=active, startingAge=draft?.age;
  createBefore120();
  let c=db.slots[slot];
  if (c && !Number.isFinite(c.calendarOffset120)) {
    c.calendarOffset120=0;c.academicOffset120=0;c.baseYear120=721-(15-startingAge);
    save();render();
  }
};
const worldBefore120=world80;
world80=function(c){let freshWorld=!c.world80,w=worldBefore120(c);if(freshWorld){let offset=(c.baseYear120??721)-721;for(let i=0;i<w.people.length;i++)w.people[i].age=Math.max(0,(i===4?12:15)+offset);}return w;};

let daysInput120 = '';
const scheduleBefore120 = scheduleUI;
scheduleUI = function(c) {
  let html=scheduleBefore120(c), input=`<label for="days41">직접 일수</label><div class="days-row53"><input id="days41" type="number" inputmode="numeric" min="1" max="365" step="1" placeholder="1~365일" value="${esc(daysInput120)}" oninput="daysInput120=this.value;updateDays53()"><button id="daysGo53" onclick="runDays53()">진행</button></div>`;
  html=html.replace(/<label for="days41">직접 일수<\/label><div class="days-row53">.*?<\/div>/,input);
  if (!html.includes('id="days41"')) html=html.replace(/<\/details>$/,input+'</details>');
  return html;
};
updateDays53 = function() {
  let input=$('days41'),button=$('daysGo53');if(!input||!button)return;
  daysInput120=input.value;
  let n=Number(input.value),valid=input.value.trim()!==''&&Number.isInteger(n)&&n>=1&&n<=365;
  button.disabled=!valid;button.classList.toggle('days-ready53',valid);
};
runDays53 = function() {let value=$('days41')?.value??daysInput120,n=Number(value);if(String(value).trim()!==''&&Number.isInteger(n)&&n>=1&&n<=365){daysInput120=String(value);advance(n*24);}};

// Semester planning is location first; other phases keep a full 24-hour dial.
function planBounds120(start) {
  editStart = clamp(Number(start),0,23);
  editEnd = clamp(editEnd,editStart+1,24);
  render();
}
function planEnd120(end) { editEnd=clamp(Number(end),editStart+1,24);render(); }
planEditor = function(c,k) {
  let term=['weekday119','weekend'].includes(k);
  if (term) return `<p>시간 범위를 정하고 교내 지도에서 시설을 선택하세요.${k==='weekday119'?' 정규수업·점심·야간 휴식은 고정됩니다.':''}</p><div class="schedulegrid"><label>시작 시각<select onchange="planBounds120(this.value)">${Array.from({length:24},(_,h)=>`<option value="${h}" ${h===editStart?'selected':''}>${h}:00</option>`).join('')}</select></label><label>종료 시각<select onchange="planEnd120(this.value)">${Array.from({length:24-editStart},(_,i)=>`<option value="${i+editStart+1}" ${i+editStart+1===editEnd?'selected':''}>${i+editStart+1}:00</option>`).join('')}</select></label></div>${campusMap116(c,k)}`;
  return `<p>24시간 시간표 · 파란 시작 시침 / 보라 종료 시침을 직접 끌어 조절하세요.</p><svg id="editclock" viewBox="0 0 300 300" style="width:100%;max-width:400px;display:block;margin:auto;touch-action:none" onpointerdown="clockDrag(event,'down')" onpointermove="clockDrag(event,'move')" onpointerup="clockDrag(event,'up')" onpointercancel="clockDrag(event,'up')"></svg><select onchange="editActivity=this.value">${editorOpts.map(([v,n])=>`<option value="${v}" ${v===editActivity?'selected':''}>${n}</option>`).join('')}</select><button class="primary" onclick="applyPlan41()">확정</button>`;
};
editorDraw = function() {
  let svg=$('editclock');if(!svg||!char())return;
  let a=customPlan(char(),editorKey()),path=h=>`M${point119(h,112)} A112 112 0 0 1 ${point119(h+1,112)} L${point119(h+1,73)} A73 73 0 0 0 ${point119(h,73)} Z`;
  let hand=(h,r,col,key)=>{let tip=point119(h,r),left=point119(h-.25,12),right=point119(h+.25,12),tail=point119(h+12,17);return `<path d="M${left} L${tip} L${right} L${tail} Z" fill="${col}" stroke="#18202e" stroke-width="1.5"/><circle data-handle="${key}" cx="${tip[0]}" cy="${tip[1]}" r="13" fill="${col}" opacity=".8"/>`;};
  svg.innerHTML=Array.from({length:24},(_,h)=>`<path d="${path(h)}" fill="${editorColors[a[h]]||'#78959a'}" stroke="#20242c"/>${h>=editStart&&h<editEnd?`<path d="${path(h)}" fill="white" opacity=".28"/>`:''}<text x="${point119(h,132)[0]}" y="${point119(h,132)[1]+3}" text-anchor="middle" font-size="10" fill="white">${h}</text>`).join('')+hand(editStart,96,'#60a5fa','start')+hand(editEnd,117,'#b58aee','end')+`<circle cx="150" cy="150" r="52" fill="#252a34"/><text x="150" y="146" text-anchor="middle" font-size="16" fill="white">${editStart}:00–${editEnd}:00</text><text x="150" y="166" text-anchor="middle" font-size="12" fill="white">${editEnd-editStart}시간</text>`;
};

// Shared person codex: the encounter or a previous conversation is evidence.
const dexBefore120=dex104;
dex104=function(){let d=dexBefore120();if(!Array.isArray(d.people))d.people=[];return d;};
function discoverPerson120(c,i) {let d=dex104();if(!NPC60[i]||d.people.includes(i))return false;d.people.push(i);npcData60(c).people[i].met=true;return true;}
const collectBefore120=collectDex104;
collectDex104=function(c){let changed=collectBefore120(c);if(c?.npc60?.people)for(let i=0;i<c.npc60.people.length;i++)if(c.npc60.people[i].met&&discoverPerson120(c,i))changed=true;return changed;};
const encounterBefore120=encounter118;
encounter118=function(c,k){let ids=NPC60.map((_,i)=>i).filter(i=>npcPlace118(c,i)===k),changed=false;for(let i of ids)if(discoverPerson120(c,i))changed=true;if(changed)save();return encounterBefore120(c,k);};
const dexUIBefore120=dexUI104;
dexUI104=function(){let html=dexUIBefore120(),people=[...new Set(dex104().people)].filter(i=>NPC60[i]);
  html=html.replace('</div><div class="bag052">',`<button class="${dexTab104==='people'?'primary':''}" onclick="dexTab104='people';render()">인물 · ${people.length}</button></div><div class="bag052">`);
  if(dexTab104!=='people')return html;
  let cards=people.map(i=>{let n=NPC60[i],place=PLACES116[HOME118[i]]?.name||'교수동';return `<details class="panel dex104"><summary class="npcHead118">${portrait118(i)}<span><b>${esc(n[0])}</b><small>${esc(n[1])} · ${esc(place)}</small></span></summary><p>${esc(n[2])}</p></details>`;}).join('')||'<p>아직 만난 인물이 없습니다.</p>';
  return html.replace(/<div class="bag052">[\s\S]*$/,`<div class="bag052">${cards}</div>`);
};
const socialBefore120=npcUI60;
npcUI60=function(c,part='both'){
  if(part==='rank')return socialBefore120(c,part);
  if(academy(c).status!=='student')return '';
  let discovered=[...new Set(dex104().people)].filter(i=>NPC60[i]), glow=c.notice120?.people?' glow120':'';
  let index=`<details class="panel${glow}" ${npcOpen60?'open':''}><summary onclick="npcOpen120(this)">주요 인물 및 출현 장소</summary><p class="mini">시설에서 실제 만난 인물을 기록합니다.</p>${discovered.map(i=>`<div class="npcHead118">${portrait118(i)}<div><b>${esc(NPC60[i][0])}</b><small>${esc(NPC60[i][1])} · ${esc(PLACES116[HOME118[i]]?.name||'교수동')}</small></div></div>`).join('')||'<p>아직 만난 인물이 없습니다.</p>'}</details>`;
  return part==='social'?index:index+socialBefore120(c,'rank');
};
function npcOpen120(el){npcOpen60=!el.parentElement.open;let c=char();if(c?.notice120?.people){c.notice120.people=false;save();}render();}
const examBefore120=enterExam;
enterExam=function(){let c=char(),before=academy(c).status;examBefore120();if(before!=='student'&&c&&academy(c).status==='student'){c.notice120={academy:true,people:true};save();render();}};
const navBefore120=nav108;
nav108=function(){let html=navBefore120(),c=char();return c?.notice120?.academy?html.replace(/(<button class=")([^"]*)(" onclick="switchTab\('academy'\)")/,(_,a,b,d)=>a+b+' glow120'+d):html;};
const switchBefore120=switchTab;
switchTab=function(t){let c=char();if(t==='academy'&&c?.notice120?.academy){c.notice120.academy=false;save();}switchBefore120(t);};

// Map selection uses the existing national borders and adds the forest south of Karden.
const REGIONS120={north:['미개척 지역','대륙 북부의 미개척 지역'],belos:['벨로스 왕국','대륙 서부의 왕국'],empire:['아르카디아 제국','대륙 중앙의 제국'],demon:['마족 영토','대륙 동부의 영토'],lunar:['루나르 왕국','대륙 남서부의 왕국'],karden:['카르덴 왕국','대륙 남동부의 왕국'],forest:['정령의 숲','카르덴 왕국 남쪽. 정령의 숨결과 순수한 물을 채집할 수 있습니다.'],academy:['중앙 아카데미','아르카디아 제국 중앙의 아카데미']};
let mapSelection120=null;
function regionSelect120(k){if(REGIONS120[k]){mapSelection120=k;render();}}
function regionConfirm120(k){let c=char();if(!c||!REGIONS120[k]||mapSelection120!==k||c.battle||c.pendingEvents?.length)return;
  if(k!=='academy'&&academy(c).status==='student'&&!academicPhase(c).vac){notice='학기 중에는 교외로 이동할 수 없습니다.';render();return;}
  if((c.travel120||'academy')===k)return;
  c.travel120=k;notice='';
  if(k==='forest'){c.pendingEvents??=[];c.pendingEvents.push({title:'정령의 숲 도착',body:'카르덴 왕국 남쪽의 정령의 숲에 도착했습니다. 숲에서 재료를 채집할 수 있습니다.',rarity:2,fail:false});}
  save();render();
}
const worldMapBefore120=worldMap107;
worldMap107=function(){let c=char(),html=worldMapBefore120().replace('role="img" aria-label="대륙','role="group" aria-label="대륙'),keys=['north','belos','empire','demon','lunar','karden'];
  let i=0;html=html.replace(/<path fill="(#[0-9a-f]{6})" d="/g,(m,color)=>{let k=keys[i++];return k?`<path class="worldRegion120 ${mapSelection120===k?'selected':''}" role="button" tabindex="0" aria-label="${REGIONS120[k][0]}" onclick="regionSelect120('${k}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();regionSelect120('${k}')}" fill="${color}" d="`:m;});
  html=html.replace('viewBox="0 0 660 510"','viewBox="0 0 660 560"').replace('</g><g fill="#fff6de"',`<path class="worldRegion120 ${mapSelection120==='forest'?'selected':''}" role="button" tabindex="0" aria-label="정령의 숲" onclick="regionSelect120('forest')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();regionSelect120('forest')}" fill="#39846b" d="M465 470 L550 415 580 500 535 530 430 520 400 485 Z"/></g><g pointer-events="none" fill="#fff6de"`);
  html=html.replace('<text x="466" y="394">카르덴 왕국</text>','<text x="466" y="394">카르덴 왕국</text><text x="490" y="501" font-size="17">정령의 숲</text>');
  html=html.replace('<circle cx="397" cy="249" r="8"',`<circle role="button" tabindex="0" aria-label="중앙 아카데미" onclick="regionSelect120('academy')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();regionSelect120('academy')}" cx="397" cy="249" r="10"`);
  html=html.replace('y="490">대륙 개략도','y="545">대륙 개략도').replace('<text x="470" y="487" fill="#94df9e" font-size="16">정령의 숲</text>','');
  let selection=REGIONS120[mapSelection120],current=REGIONS120[c?.travel120]||['중앙 아카데미',''];
  let details=`<p class="mini">현재 지역: ${current[0]} · 지도를 눌러 상세 정보를 확인하세요.</p>${selection?`<div class="panel"><b>${selection[0]}</b><p>${selection[1]}</p><button class="primary" onclick="regionConfirm120('${mapSelection120}')" ${mapSelection120!=='academy'&&academy(c).status==='student'&&!academicPhase(c).vac?'disabled':''}>이 지역으로 이동 확정</button></div>`:''}${c?.travel120==='forest'?forestUI115(c):''}`;
  html=html.replace(/<p class="mini">국가 국경[\s\S]*?<\/p><\/details>$/,details+'</details>');return html;
};
const gatherBefore120=gather115;
gather115=function(k){if(char()?.travel120!=='forest'){notice='정령의 숲으로 이동한 뒤 채집할 수 있습니다.';render();return;}gatherBefore120(k);};
const forestBefore120=forestUI115;
forestUI115=function(c){return c?.travel120==='forest'?forestBefore120(c).replace('현재 숲 이동은 별도 여행시간 없이 채집 활동으로 처리됩니다.','지도에서 도착한 뒤 채집할 수 있습니다.'):'';};
const towerLore120=towerUI115;
const worldUIBefore120=worldUI80;
worldUI80=function(c){let html=worldUIBefore120(c);return html.replace(/<\/details>$/,towerLore120()+'</details>');};

const tickBefore120=tick;
tick=function(c,h){let result=tickBefore120(c,h);if(result&&c.travel120&&academy(c).status==='student'&&!academicPhase(c).vac)c.travel120='academy';return result;};

let style120=document.createElement('style');
style120.textContent='.glow120{box-shadow:0 0 0 2px #efbe54,0 0 17px #efbe54;animation:pulse120 1.8s ease-in-out infinite}@keyframes pulse120{50%{box-shadow:0 0 0 2px #fff0b3,0 0 27px #efbe54}}.worldRegion120{cursor:pointer;outline:none}.worldRegion120:hover,.worldRegion120:focus-visible,.worldRegion120.selected{stroke:#fff1ad;stroke-width:5;filter:brightness(1.15)}@media(prefers-reduced-motion:reduce){.glow120{animation:none}}';
document.head.appendChild(style120);

// The map and the calendar are both restored from the same saved game.
function foundTalents120(c){return Object.entries(c?.hidden52||{}).filter(([,v])=>v?.found).map(([name])=>name);}
function initTalentSeen120(c){if(c&&!Array.isArray(c.talentSeen120))c.talentSeen120=foundTalents120(c);}
function talentOpen120(el){let c=char();if(!c||el.parentElement.open)return;c.talentSeen120=foundTalents120(c);save();el.querySelector('.talentUnread120')?.remove();}
const statusBefore120=status04;
status04=function(c){let html=statusBefore120(c),unread=foundTalents120(c).some(name=>!c.talentSeen120?.includes(name));return unread?html.replace('세부 재능 및 적성 확인</summary>','세부 재능 및 적성 확인<span class="talentUnread120" hidden></span></summary>'):html;};
document.addEventListener('click',e=>{let el=e.target.closest?.('summary');if(el?.textContent?.trim()==='세부 재능 및 적성 확인')talentOpen120(el);});
style120.textContent+='.stats101+details:has(.talentUnread120)>summary{box-shadow:0 0 0 2px #efbe54,0 0 17px #efbe54;animation:pulse120 1.8s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.stats101+details:has(.talentUnread120)>summary{animation:none}}';
const renderBefore120=render;
render=function(){if(screen==='play')initTalentSeen120(char());renderBefore120();if(screen==='play'&&tab==='schedule')updateDays53();};
render();
