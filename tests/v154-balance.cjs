'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="\.\/([^\"]+)"/g)].map(x=>x[1]).filter(x=>x!=='js/layout.js');
function element(){return {hidden:true,style:{},appendChild(){},setAttribute(){},getAttribute(){return ''},querySelectorAll(){return []},addEventListener(){},remove(){},classList:{add(){},remove(){}},innerHTML:'',textContent:'',value:'',content:'1.54'};}
const document={title:'Arcadia',hidden:false,head:element(),body:element(),createElement:element,addEventListener(){},querySelector(){return {content:'1.54'}},getElementById:element};
const context=vm.createContext({console,document,performance:{now:()=>0},window:{addEventListener(){}},navigator:{},location:{pathname:'/test/',href:'http://localhost/test/',protocol:'http:',assign(){}},history:{replaceState(){}},localStorage:{getItem(){return null},setItem(){}},URL,Request,Response,crypto:require('node:crypto').webcrypto,fetch:async()=>({ok:true,json:async()=>({version:'1.54'})}),setInterval(){},setTimeout(){},clearTimeout(){},matchMedia(){return {matches:false}},confirm(){return true},alert(){}});
for(const file of scripts)vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
const run=code=>vm.runInContext(code,context);
run('render=()=>{};save=()=>true;pause130=()=>{}');
let seed=154;
context.random154=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
run('Math.random=random154');
const results=[];
for(const years of [1,3,6])for(const stat of [10,20,30,50]){
  let cleared=0,turns=0,stage=[0,0,0],unfinished=0;
  for(let trial=0;trial<20;trial++){
    context.trialStat154=stat;context.trialYear154=years;
    run('var sim154={id:"sim-"+trialYear154+"-"+trialStat154+"-"+Math.random(),name:"모의 학생",race:"인간",origin:"평민",sex:"여성",age:16,hour:(trialYear154-1)*365*24+24*10,stats:Array(9).fill(trialStat154),talents:Array(9).fill(5),fields:Array(FIELDS.length).fill(5),traits:[],known:[],log:[],impact:[],capBonus:Array(9).fill(0),life:80,hp:100,fatigue:0,pendingEvents:[]};db.slots[0]=sim154;active=0;screen="play";var a=academy(sim154);a.status="student";a.major="기사학부";a.entry=sim154.hour-(trialYear154-1)*365*24-24*5;basicState153(sim154).learned.attack=true;selected152(sim154).slots[0]="basic|attack";system152(sim154).mode="direct";var r=assessmentRecord114(sim154,0);r.attendance[0]=9;startAssessment153(sim154,0)');
    let t=0;while(run('!!sim154.battle')&&t++<200)run('battleAction(sim154.battle.dist>2?"approach":"attack")');
    const floor=run('r.dungeon153.cleared');assert.ok(floor>=0&&floor<=10);assert.equal(run('new Set(r.team.flat()).size'),run('r.team.flat().length'));assert.equal(run('r.practical[8]'),floor*10);if(run('!!sim154.battle'))unfinished++;cleared+=floor;turns+=t;if(floor>=4)stage[0]++;if(floor>=7)stage[1]++;if(floor>=10)stage[2]++;
  }
  results.push({years,stat,trials:20,pass4:stage[0],pass7:stage[1],pass10:stage[2],meanFloors:Math.round(cleared/20*10)/10,meanTurns:Math.round(turns/20*10)/10,unfinished});
}
console.log(JSON.stringify(results,null,2));
