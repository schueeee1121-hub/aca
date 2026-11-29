const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const html=fs.readFileSync('index.html','utf8');
const inline=html.slice(html.indexOf('<script>')+8,html.indexOf('</script>',html.indexOf('<script>')));
new vm.Script(inline,{filename:'index.html'});
new vm.Script(fs.readFileSync('v120.js','utf8'),{filename:'v120.js'});

function game(saved,fullRender=false) {
  const data=new Map(saved?[['academy.roguelike.v01',JSON.stringify(saved)]]:[]);
  const elements={};
  const document={
    hidden:true,head:{appendChild(){}},
    querySelector(){return {content:'1.2.0'}},
    getElementById(id){return elements[id]??={innerHTML:'',value:'',hidden:true,classList:{toggle(){}}}},
    createElement(){return {textContent:''}},addEventListener(){}
  };
  const localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const ctx=vm.createContext({document,window:{addEventListener(){},scrollTo(){}},navigator:{},location:{href:'https://example.test/aca/',protocol:'file:'},history:{replaceState(){}},localStorage,fetch:()=>Promise.reject(Error('offline')),setInterval(){},setTimeout(){},matchMedia:()=>({matches:false}),console,URL,crypto:require('node:crypto').webcrypto,Blob,Math,Number,String,Array,Set,Map,Date,Object,JSON,confirm:()=>true,alert(){},prompt:()=>''});
  vm.runInContext(inline,ctx,{filename:'index.html'});
  let extension=fs.readFileSync('v120.js','utf8');
  vm.runInContext(fullRender?extension:extension.replace(/\nrender\(\);\s*$/,'\n'),ctx,{filename:'v120.js'});
  if(!fullRender)vm.runInContext('render=()=>{};save=()=>true',ctx);
  return {eval:s=>vm.runInContext(s,ctx),data,ctx,elements};
}

const g=game();
g.eval("var testC={hour:0,age:15,baseYear120:721,calendarOffset120:0,academicOffset120:0,academy:{status:'student',entry:0,assess114:[]}};");
for(const [day,date,age,term,td] of [
  [0,'721년 1월 1일',15,0,0],[148,'721년 5월 29일',15,0,148],
  [149,'721년 5월 30일',15,0,149],[150,'721년 6월 1일',15,0,150],
  [180,'721년 7월 1일',15,1,0],[329,'721년 11월 30일',15,1,149],
  [330,'721년 12월 1일',15,1,150],[359,'721년 12월 30일',15,1,179],
  [360,'721년 12월 31일',15,1,180],[364,'721년 12월 35일',15,1,184],
  [365,'722년 1월 1일',16,2,0]
]) {
  g.eval(`testC.hour=${day}*24`);
  assert.ok(g.eval('date(testC)').includes(date),date);
  assert.equal(g.eval('age(testC)'),age);
  assert.equal(g.eval('termIndex120(testC)'),term);
  assert.equal(g.eval('termDay120(testC)'),td);
}
g.eval('testC.hour=0;testC.age=8;testC.baseYear120=714');
assert.ok(g.eval('date(testC)').includes('714년'));
g.eval('testC.hour=365*7*24');
assert.ok(g.eval('date(testC)').includes('721년'));
assert.equal(g.eval('storyDay120(testC)'),0);

g.eval("var legacy={slots:[{hour:360*24,age:15,academy:{status:'student',entry:0}},{hour:359*24,age:15,academy:{status:'student',entry:0}}]};migrateCalendar120(legacy)");
assert.ok(g.eval('date(legacy.slots[0])').includes('722년 1월 1일'));
assert.ok(g.eval('date(legacy.slots[1])').includes('721년 12월 30일'));
assert.equal(g.eval('termIndex120(legacy.slots[0])'),2);
assert.equal(g.eval('age(legacy.slots[0])'),16);
g.eval('testC.hour=360*24;testC.age=15;testC.baseYear120=721');
assert.equal(g.eval('academicPhase(testC).label'),'겨울방학');
assert.equal(g.eval('assessmentInfo114(testC).day'),-1);

g.eval("testC.hour=148*24-1;testC.age=15;testC.baseYear120=721;testC.academy.assess114=[];testC.pendingEvents=[];testC.hour=148*24;academyClock(testC,148*24-1)");
assert.equal(g.eval('testC.pendingEvents.length'),1);
assert.equal(g.eval('testC.pendingEvents[0].title'),'학기평가 1일차');
g.eval('academyClock(testC,148*24-1)');
assert.equal(g.eval('testC.pendingEvents.length'),1);

g.eval("db.slots[0]=testC;active=0;screen='play';testC.academy.status='graduate';testC.pendingEvents=[];mapSelection120='forest'");
let map=g.eval('worldMap107()');
assert.ok(map.includes('정령의 숲'));
assert.ok(map.includes('regionConfirm120'));
assert.ok(map.includes('aria-label="중앙 아카데미"'));
assert.ok(!map.includes('숲 채집은 별도 메뉴'));
g.eval("regionConfirm120('forest')");
assert.equal(g.eval('testC.travel120'),'forest');
assert.equal(g.eval('testC.pendingEvents.at(-1).title'),'정령의 숲 도착');

assert.equal(JSON.parse(fs.readFileSync('version.json','utf8')).version,'1.2.0');
assert.ok(html.includes('<meta name="academy-version" content="1.2.0">'));
assert.ok(html.includes('<script src="./v120.js"></script>'));
assert.ok(fs.readFileSync('sw.js','utf8').includes("'v120.js'"));
const live=game(undefined,true);
assert.ok(live.elements.app.innerHTML.includes('아르카디아 아카데미'));
live.eval("active=0;screen='create';draft=makeDraft();draft.name='테스트';draft.traits=[];create()");
assert.ok(live.elements.app.innerHTML.includes('세계력 721년'));
live.eval("switchTab('other')");
assert.ok(live.elements.app.innerHTML.includes('정령의 숲'));
assert.ok(!live.elements.app.innerHTML.includes('정령의 숲 · 카르덴 왕국 남쪽</summary>'));
live.eval("switchTab('schedule')");
assert.ok(live.elements.app.innerHTML.includes('max="365"'));
live.eval("daysInput120='42';render()");
assert.ok(live.elements.app.innerHTML.includes('value="42"'));
live.eval("char().academy.status='student';char().academy.entry=0;planEdit70=true;scheduleTab04='term';render()");
assert.ok(live.elements.app.innerHTML.includes('교내 지도에서 시설을 선택'));
assert.ok(!live.elements.app.innerHTML.includes('id="editclock"'));
live.eval("scheduleTab04='vac';render()");
assert.ok(live.elements.app.innerHTML.includes('id="editclock"'));
live.eval("var person=char();person.academy.status='student';person.npc60={day:0,people:NPC60.map(n=>({score:n[3],aff:0,trust:0,rival:0,met:false,last:-1,lessons:0}))};person.npc60.people[0].met=true;collectDex104(person);dexTab104='people'");
const codex=live.eval('dexUI104()');
assert.ok(codex.includes('아벨 크로이츠'));
assert.ok(!codex.includes('세리아 루미나스'));
live.eval("person.hidden52={'숨은 검술':{rank:4,found:true}};person.talentSeen120=['숨은 검술'];tab='status';render()");
assert.ok(!live.elements.app.innerHTML.includes('talentUnread120'));
live.eval("person.hidden52['숨은 검술 2']={rank:5,found:true};render()");
assert.ok(live.elements.app.innerHTML.includes('talentUnread120'));
live.eval("talentOpen120({parentElement:{open:false},querySelector:()=>({remove(){}})})");
assert.ok(!live.eval("foundTalents120(person).some(n=>!person.talentSeen120.includes(n))"));
console.log('v1.2.0 calendar, migration, assessment, map and version tests passed');
