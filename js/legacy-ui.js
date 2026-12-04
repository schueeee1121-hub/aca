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
