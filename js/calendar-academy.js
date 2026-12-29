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
  if (a.status !== 'student') return {vac:false,label:a.status === 'graduate' ? '졸업 이후' : a.status === 'expelled' ? '퇴출 이후' : '입학 전',count:'자유 생활'};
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

