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

