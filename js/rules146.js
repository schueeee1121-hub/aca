'use strict';
// v1.46 data: all balance constants are isolated from the save schema.
const CRAFT_FIELDS146=['연금술','대장술','공학'];
const NONCOMBAT146=SUBJECT145.map(x=>x[0]).filter(n=>!['무술','마법','정령술','신성술'].includes(n));
const MAJOR_SUBJECTS146={'기사학부':['무술'],'마법학부':['마법'],'암살학부':['무술'],'신성학부':['신성술'],'연금학부':['연금술'],'전략학부':['전략학'],'정령학부':['정령술'],'과학·공학학부':['과학','공학','대장술'],'정치·행정학부':['정치학','행정학','역사학','철학'],'경제·상업학부':['경제학']};
const THEORY_MAJORS146=new Set(['전략학부','과학·공학학부','정치·행정학부','경제·상업학부','연금학부']);
const RESEARCH_FEE146=.002,RESEARCH_HOURS146=8;
const SPIRIT_GRADES146=['최하급','하급','중하급','중급','중상급','상급','최상급','수호자','정령왕'];
const SPIRIT_SELF146=['경향성 자아','경향성 자아','약한 자아','약한 자아','약한 자아','자아','자아','자아와 강한 자아 사이','강한 자아'];
const SPIRIT_AMT146=[0,100,300,800,1800,4000,9000,20000,50000],SPIRIT_QUALITY146=[1,1.1,1.25,1.5,1.9,2.5,3.5,5,8],SPIRIT_EGO146=[0,10,25,40,60,100,160,250,400],SPIRIT_COST146=[.0002,.0003,.0005,.0008,.0012,.0018,.0025,.0035,.005],SPIRIT_REQ146=[10,18,28,42,60,85,120,170,250],SPIRIT_WEIGHTS146=[50,30,12,5,2,.8,.19,.01],SPIRIT_ELEMENTS146=['불','나무','물','흙','금','빛','어둠'];
const ACT146=Object.create(null);
for(const [j,n] of NONCOMBAT146.entries()){
 if(CRAFT_FIELDS146.includes(n)){for(const [suffix,type,label] of [['t','study',' 이론 공부'],['p','practice',' 실습'],['r','research',' 연구']])ACT146['a146_'+j+suffix]={n,type,label:n+label,craft:true};}
 else ACT146['a146_'+j+'t']={n,type:'lecture',label:n+' 공부',craft:false};
}
ACT146.a146_spirit={n:'정령술',type:'practice',label:'정령술 수련'};
// Existing NPC commission recipes are untouched. New personal recipes are abstract in-game data.
const CRAFT_RECIPES146={};
for(const [k,r] of Object.entries(RECIPES115))CRAFT_RECIPES146[k]={n:'연금술',mat:{...r.mat},need:10*(1+(ITEM_RANK113[k]||0))**2,difficulty:10*(1+(ITEM_RANK113[k]||0))**2,detail:'약제 조합'};
Object.assign(CRAFT_RECIPES146,{
 heal:{n:'연금술',mat:{vial:1,researchSupply146:1},need:1,difficulty:3,detail:'약제 조합'},
 mana:{n:'연금술',mat:{vial:1,researchSupply146:2},need:5,difficulty:8,detail:'약제 조합'},
 rest:{n:'연금술',mat:{vial:1,researchSupply146:1},need:3,difficulty:5,detail:'약제 조합'},
 coat:{n:'대장술',mat:{researchSupply146:3},need:5,difficulty:8,detail:'정밀 제작'},
 staff:{n:'공학',mat:{ore:1,researchSupply146:2},need:5,difficulty:8,detail:'제작'},
 ring:{n:'공학',mat:{ore:2,researchSupply146:3},need:12,difficulty:20,detail:'마도공학'},
 essence146:{n:'연금술',mat:{researchSupply146:3,vial:1},need:20,difficulty:25,detail:'물질 분석',research:true,insight:10},
 alloy146:{n:'대장술',mat:{researchSupply146:3,ore:2},need:20,difficulty:25,detail:'금속 가공',research:true,insight:10},
 core146:{n:'공학',mat:{researchSupply146:3,ore:1},need:20,difficulty:25,detail:'마도공학',research:true,insight:10}
});
function spiritSlots146(rank,insight){return ([1,1,1,1,1,2,3,4,5][Math.min(8,Math.max(0,rank))]||5)+[100,1000,10000].filter(v=>insight>=v).length;}
function spiritMult146(s){return 1+clamp(s.aff,0,100)/100;}
function spiritCost146(s,max){return Math.max(0,max)*SPIRIT_COST146[clamp(s.rank,0,8)];}
function spiritDrop146(rank,random=Math.random){return Math.max(0,rank-(random()<.9?1:2));}
function spiritScore146(rank,affinity,mp,aff,insight){return 10+5*clamp(rank,0,8)+.35*affinity+10*Math.log2(1+Math.max(0,mp)/50)+.2*aff+Math.log1p(Math.max(0,insight))*2;}
function spiritContractChance146(score,rank){return clamp(.5+.015*(score-SPIRIT_REQ146[rank]),.05,.95);}
