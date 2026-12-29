'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="\.\/([^\"]+)"/g)].map(x=>x[1]).filter(x=>x!=='js/layout.js');
const data=new Map();
function element(){return {hidden:true,style:{},appendChild(){},setAttribute(){},getAttribute(){return ''},querySelectorAll(){return []},addEventListener(){},remove(){},classList:{add(){},remove(){}},innerHTML:'',textContent:'',value:'',content:'1.56'};}
const nodes=new Map();
const document={title:'Arcadia',hidden:false,head:element(),body:element(),createElement:element,addEventListener(){},querySelector(q){return q==='meta[name="academy-version"]'?{content:'1.56'}:element()},querySelectorAll(){return []},getElementById(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)}};
const ctx=vm.createContext({console,document,performance:{now:()=>0},window:{addEventListener(){}},navigator:{},location:{pathname:'/aca-test/',href:'http://localhost/aca-test/',protocol:'http:',assign(){}},history:{replaceState(){}},localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},URL,Request,Response,crypto:require('node:crypto').webcrypto,fetch:async()=>({ok:true,json:async()=>({version:'1.56'})}),setInterval(){},setTimeout(){},clearTimeout(){},matchMedia(){return {matches:false}},confirm(){return true},alert(){}});
for(const file of scripts){try{vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file})}catch(e){console.error('Load failed:',file);throw e}}
function run(code){return vm.runInContext(code,ctx)}
function check(name,fn){fn();console.log('PASS',name)}

function fresh(extra=''){
 run(`db.slots[0]={id:'v155',name:'테스트',race:'인간',origin:'평민',sex:'남성',age:15,hour:8,stats:Array(9).fill(30),talents:Array(9).fill(6),fields:Array(FIELDS.length).fill(6),traits:[],known:[],log:[],impact:[],capBonus:Array(9).fill(0),life:80,hp:80,fatigue:0,gold:100,pendingEvents:[]};active=0;screen='play';var c155=char();c155.travel139=freshTravel139('forest','forest');Math.random=()=>.5;${extra}`);
}
check('v1.56 home and state/schedule UI',()=>{
 fresh('plan(c155).presets130={pre:[{name:"old",activities:Array(24).fill("free")}]};planEdit70=true;scheduleOpen53=true');
 let h=run('scheduleUI(c155)');assert.ok(h.indexOf('생활 계획')<h.indexOf('자동 대응'));assert.ok(h.indexOf('자동 대응')<h.indexOf('생활계획 프리셋'));assert.doesNotMatch(h,/이전 저장 계획/);assert.match(h,/시간표 관리/);assert.match(h,/creation-desc/);assert.equal(run('plan(c155).presets130.pre[0].name'),'old');
 assert.match(run('status04(c155)'),/종족 · 인간/);assert.match(run('status04(c155)'),/traits155/);assert.doesNotMatch(run('avatar52(economy50(c155))'),/색이 있는 부위/);assert.match(run('economyUI50(c155)'),/경제/);
});
check('spirit chances use simulated location and existing affinity',()=>{
 fresh();assert.ok(run('spiritChance155(c155,"forest")')>run('spiritChance155(c155,"roam")'));
 assert.equal(run('spiritSource155(c155)'),'forest');run('Math.random=()=>0;tick(c155,1);Math.random=()=>.5');
 assert.ok(run('!!sys146(c155).encounter'));assert.equal(run('c155.pendingEvents.filter(e=>e.kind155==="spirit").length'),1);
 assert.doesNotMatch(run('spiritPanel146(c155)'),/주변 정령 탐색|정령의 숲 탐색|관계 형성 1h/);
});
check('relationship event consumes four hours once; leave clears and no duplicates',()=>{
 fresh('discoverSpirit146(c155,"forest");refreshEvents155(c155);refreshEvents155(c155)');
 assert.equal(run('c155.pendingEvents.length'),1);assert.match(run('eventUI(c155)'),/관계 형성 · 4시간/);let h=run('c155.hour'),aff=run('sys146(c155).encounter.aff');
 run('render=()=>{};chooseSpirit155("approach")');assert.equal(run('c155.hour'),h+4);assert.ok(run('sys146(c155).encounter.aff')>aff);assert.equal(run('c155.pendingEvents.filter(e=>e.kind155==="spirit").length'),1);run('chooseSpirit155("leave")');assert.equal(run('sys146(c155).encounter'),null);assert.equal(run('c155.pendingEvents.length'),0);
});
check('encounter migration and saved pending event round trip',()=>{
 fresh('discoverSpirit146(c155,"roam");c155.pendingEvents=[];refreshEvents155(c155);db.slots[0]=JSON.parse(JSON.stringify(c155));c155=char();refreshEvents155(c155)');
 assert.equal(run('c155.pendingEvents.filter(e=>e.kind155==="spirit").length'),1);assert.equal(run('c155.pendingEvents[0].spiritId'),run('sys146(c155).encounter.id'));assert.equal(run('validate(db)'),true);
});
check('exam day outside academy alerts once, campus arrival queues actionable event',()=>{
 fresh('c155.hour=30*24+8;refreshEvents155(c155);refreshEvents155(c155)');
 assert.equal(run('c155.pendingEvents.length'),1);assert.equal(run('examAvailable155(c155)'),false);
 run('enterExam();c155.pendingEvents=[];refreshEvents155(c155)');assert.equal(run('academy(c155).exam'),null);assert.equal(run('c155.pendingEvents.length'),0);
 run('travel139(c155).place="academy";travel139(c155).permit=true;refreshEvents155(c155);refreshEvents155(c155)');
 assert.equal(run('c155.pendingEvents.length'),1);assert.equal(run('c155.pendingEvents[0].kind155'),'exam');assert.match(run('eventUI(c155)'),/시험 응시 · 4시간/);assert.doesNotMatch(run('academyUI(c155)'),/onclick="enterExam/);
 let hour=run('c155.hour');run('chooseExamMajor155("기사학부");chooseExam155("take")');
 assert.equal(run('c155.hour'),hour+4);assert.equal(run('academy(c155).status'),'student');assert.ok(run('c155.pendingEvents.some(e=>e.title==="입학시험 합격")'));run('chooseExam155("take")');assert.equal(run('c155.hour'),hour+4);
});
check('decline is persistent and next year can reoffer',()=>{
 fresh('c155.hour=30*24+8;travel139(c155).place="academy";refreshEvents155(c155);chooseExam155("decline");refreshEvents155(c155)');
 assert.equal(run('c155.pendingEvents.length'),0);run('c155.hour+=365*24;refreshEvents155(c155)');assert.equal(run('c155.pendingEvents[0].kind155'),'exam');
});
check('assassin cannot start exam away from campus',()=>{
 fresh('c155.hour=30*24+8;academy(c155).major="암살학부";enterExam()');
 assert.equal(run('academy(c155).exam'),null);assert.equal(run('academy(c155).status'),'applicant');
});
check('discovered technique and aura share searchable cards',()=>{
 fresh('var dex155=dexState148();dex155.aura148=[Object.keys(AURAS148)[0]];dex155.tech148=[Object.keys(TECH148)[0]];dexTab104="skills"');
 assert.ok(run('dexRows138("skills").some(x=>x.kind==="오러")'));assert.ok(run('dexRows138("skills").some(x=>x.kind==="기술")'));assert.match(run('dexUI104()'),/dexQuery138/);
});

check('successful contract consumes two hours, persists spirit and does not reopen encounter',()=>{
 fresh('discoverSpirit146(c155,"forest");var sp155=sys146(c155).encounter;sp155.rank=0;sp155.aff=80;energy(c155).mana=maxMana(c155);refreshEvents155(c155)');
 assert.equal(run('withSpirit155(c155,()=>canContract146(c155))'),true);
 let hour=run('c155.hour');run('Math.random=()=>0;chooseSpirit155("contract");Math.random=()=>.5');
 assert.equal(run('c155.hour'),hour+2);assert.equal(run('sys146(c155).spirits.length'),1);assert.equal(run('sys146(c155).encounter'),null);assert.ok(run('c155.pendingEvents.some(e=>e.title==="정령술 입문")'));
});
check('failed contract preserves encounter and can reopen after result',()=>{
 fresh('discoverSpirit146(c155,"forest");var sp155=sys146(c155).encounter;sp155.rank=0;sp155.aff=80;energy(c155).mana=maxMana(c155);refreshEvents155(c155)');
 let hour=run('c155.hour');run('Math.random=()=>.999;chooseSpirit155("contract");Math.random=()=>.5');
 assert.equal(run('c155.hour'),hour+2);assert.equal(run('sys146(c155).spirits.length'),0);assert.ok(run('!!sys146(c155).encounter'));assert.equal(run('c155.pendingEvents[0].title'),'정령 계약 실패');
 run('dismissEvent();refreshEvents155(c155)');assert.equal(run('c155.pendingEvents[0].kind155'),'spirit');
});
check('travel encounter spends time without advancing route',()=>{
 fresh('startTravel139("capital","foot");c155.pendingEvents=[];discoverSpirit146(c155,"roam");refreshEvents155(c155)');
 assert.equal(run('inJourney139(c155)'),true);let progress=run('travel139(c155).journey.progress'),hour=run('c155.hour'),route=run('JSON.stringify(travel139(c155).journey.edges)');
 run('chooseSpirit155("approach")');assert.equal(run('c155.hour'),hour+4);assert.equal(run('travel139(c155).journey.progress'),progress);assert.equal(run('JSON.stringify(travel139(c155).journey.edges)'),route);
});
check('failed admission keeps existing gate and takes four hours',()=>{
 fresh('c155.hour=30*24+8;travel139(c155).place="academy";c155.stats.fill(1);refreshEvents155(c155)');
 let h=run('c155.hour');run('chooseExam155("take")');assert.equal(run('c155.hour'),h+4);assert.equal(run('academy(c155).status'),'applicant');assert.equal(run('academy(c155).exam.pass'),false);assert.equal(run('examAvailable155(c155)'),false);
});
console.log('v1.56 UI and event regression checks completed');

check('ordinary event grade is hidden; actual life-plan grade remains',()=>{
 fresh();assert.doesNotMatch(run('card111({title:"정령과 조우",body:"상급 불의 정령",rarity:5},"dismissEvent()")'),/class="rank111"|class="star111"/);
 assert.match(run('card111({title:"정령과 조우",body:"상급 불의 정령",rarity:5},"dismissEvent()")'),/상급 불의 정령/);
 assert.match(run('card111({title:"생활 활동 결과",body:"수련 결과",rarity:3,graded156:true},"dismissEvent()")'),/class="rank111"/);
 assert.doesNotMatch(run('card111({title:"생활 활동 결과",body:"일반 행동",rarity:3,graded156:false},"dismissEvent()")'),/class="rank111"/);
});
check('status layout uses independent stacks and retains inventory and traits',()=>{
 fresh();let h=run('statusColumns156(c155)');assert.equal((h.match(/class="statusStack156"/g)||[]).length,2);assert.match(h,/능력치/);assert.match(h,/특성/);assert.match(h,/장비 착용 상태/);assert.match(h,/소지품/);
 assert.match(fs.readFileSync(path.join(root,'css/style.css'),'utf8'),/\.statusStack156\{display:flex/);
});
check('spirit magic plan unlocks only known matching spell and shares growth and cost',()=>{
 fresh('sys146(c155).spirits=[{id:"fire",rank:0,element:"불",aff:40,quality:1,amount:0,ego:0,mastery:0,reserve:10}];sys146(c155).entered["정령술"]=true;energy(c155).mana=maxMana(c155)');
 assert.equal(run('activityAllowed146(c155,"spiritPractice156_fire")'),false);
 run('sys150(c155).spiritMagic["magic:fire:ball"]=0;c155.pendingEvents=[]');
 assert.equal(run('activityAllowed146(c155,"spiritPractice156_fire")'),true);assert.equal(run('activityAllowed146(c155,"spiritPractice156_water")'),false);
 assert.ok(run('planOptions130(c155,"pre").some(([k])=>k==="spiritPractice156_fire")'));
 let hour=run('c155.hour'),before=run('sys146(c155).spirits[0].reserve');
 run('scheduledHour(c155,"spiritPractice156_fire")');
 assert.equal(run('c155.hour'),hour+1);assert.ok(run('sys150(c155).spiritMagic["magic:fire:ball"]')>0);assert.ok(run('sys146(c155).spirits[0].reserve')<before);assert.equal(run('state148(c155).tech["magic:fire:ball"]'),undefined);
 run('c155.pendingEvents=[];c155.stats[8]=1');assert.match(run('spiritPracticeReason156(c155,0,"fire")'),/마나제어력/);assert.match(run('spiritPanel146(c155)'),/마나제어력 8 이상 필요/);
 run('c155.stats[8]=30;sys146(c155).spirits[0].reserve=0');assert.match(run('spiritPracticeReason156(c155,0,"fire")'),/정령력 부족/);
});
check('spirit pool recovers on actual paid supply and capacity is shown',()=>{
 fresh('sys146(c155).spirits=[{id:"fire",rank:0,element:"불",aff:40,quality:1,amount:0,ego:0,mastery:0,reserve:0}];energy(c155).mana=maxMana(c155)');
 run('spiritHour146(c155,c155.hour)');assert.ok(run('sys146(c155).spirits[0].reserve')>0);assert.match(run('spiritPanel146(c155)'),/정령력 .* \/ /);
 run('energy(c155).mana=0;var reserve156=sys146(c155).spirits[0].reserve;spiritHour146(c155,c155.hour+1)');assert.equal(run('sys146(c155).spirits[0].reserve'),run('reserve156'));
});
check('special admission eligibility stays in event without losing time',()=>{
 fresh('c155.age=10;c155.hour=30*24+8;travel139(c155).place="academy";c155.stats.fill(1);refreshEvents155(c155)');
 assert.match(run('eventUI(c155)'),/특별 조기 입학시험/);let h=run('c155.hour');run('chooseExam155("take")');assert.equal(run('c155.hour'),h);assert.equal(run('c155.pendingEvents[0].kind155'),'exam');
 run('c155.stats.fill(45);c155.fields.fill(8);c155.talents.fill(8);chooseExam155("take")');assert.equal(run('c155.hour'),h+4);assert.equal(run('academy(c155).status'),'student');assert.equal(run('c155.pendingEvents.filter(e=>/합격/.test(e.title)).length'),1);
});
check('pre-admission snapshot copies pre schedule to vacation; explicit older vacation retained on normal apply',()=>{
 fresh('plan(c155).custom41={pre:Array(24).fill("body")};var p156=planSnapshot140(c155)');
 assert.equal(run('p156.activities.vac.every(v=>v==="body")'),true);run('academy(c155).status="student";p156.activities.vac=Array(24).fill("mind");applyPlan140(c155,p156)');
 assert.equal(run('customPlan(c155,"vac")[8]'),'mind');run('db.planPresets140=[{name:"older",data:p156}];loadPrePlan156(0)');assert.equal(run('customPlan(c155,"vac")[8]'),'body');
});
check('RP settlement deduplicates keyed achievements and ignores invalid contributions',()=>{
 fresh('c155.impact=[{id:"one",base:10,scope:2,contribution:1,duration:1,novelty:1},{id:"one",base:10,scope:2,contribution:1,duration:1,novelty:1},{id:"two",base:3,scope:1,contribution:1,duration:1,novelty:1},{id:"bad",base:NaN,scope:1,contribution:1,duration:1,novelty:1}]');
 assert.equal(run('lifeRP156(c155)'),23);
 run('db.paid=[];db.history=[];db.rp=0;endLife(c155,"검증")');assert.equal(run('db.rp'),23);run('endLife(c155,"검증")');assert.equal(run('db.rp'),23);
});
check('legacy numeric skill IDs and discovered technique records restore consistently',()=>{
 fresh('dex104().skills=[0,"0"];state148(c155).discovered=[Object.keys(TECH148)[0]];dexState148().tech148=[];collectDex104(c155)');
 assert.equal(run('dex104().skills.length'),1);assert.equal(run('dexState148().tech148.includes(Object.keys(TECH148)[0])'),true);
 assert.equal(run('dexRows138("skills").length'),run('dexCount140("skills")'));
});
