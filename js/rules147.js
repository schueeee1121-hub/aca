'use strict';
// v1.47: additive academic/divine rules. Tuning is provisional, separate from saved progress.
const MAJOR_ALIAS147=Object.freeze({'과학·공학학부':'이공계열','정치·행정학부':'실용사회계열','경제·상업학부':'실용사회계열','소환학부':'정령학부'});
const FACULTIES147=Object.freeze([
 ['기사학부',['무술'],[0,3],true],['마법학부',['마법'],[4,5],true],
 ['정령학부',['정령술'],[6],true],['암살학부',['암살술'],[1,2],true],
 ['신성학부',['신성술','의학'],[7,10],true],['연금학부',['연금술'],[8],true],
 ['이공계열',['과학','공학'],[10],true],['인문계열',['철학','역사학'],[10],true],
 ['실용사회계열',['정치학','행정학','경제학'],[10],false],['전략학부',['전략학'],[9],false]
]);
const LOCKED147=new Set(FACULTIES147.filter(r=>!r[3]).map(r=>r[0]));
const THEORY147=['과학','의학','정치학','경제학','행정학','역사학','철학','전략학'];
const PRAYER147='a147_prayer';
const DIVINE_TUNE147=Object.freeze({baseDays:365,minDays:90,dailyHours:3,showHours:10,serviceInterval:225,rankCooldownDays:30,faithLoss:1.5,baseRecovery:.08});
// The world document fixes the church-title convention and "추기경급"; the full list was not in v1.46.
// Provisional titles and thresholds are centralized for later replacement, not actual church positions.
const DIVINE_RANKS147=['미입문','수련사제급','사제급','고위사제급','주교급','대주교급','추기경급','교황급'];
const DIVINE_FAITH147=[0,0,400,850,1600,2800,4500,7000];
const DIVINE_GOOD147=[0,0,8,20,45,90,160,260];
const ASSASSIN_RANKS147=['초입','숙련','달인','무음','무영','무형','극의','초월'];
const ASSASSIN_THRESH147=[0,8,25,65,150,400,1000,2500];
const PHILOSOPHY_BONUS147=[0,.002,.005,.01,.02,.03,.05];
const PHILOSOPHY_LEVELS147=[0,1,5,20,80,300,1000];
const SERVICE_EVENTS147=[
 {title:'구호 활동 요청',body:'지역 공동체에서 생활 지원 활동에 참여할 사람을 찾고 있습니다.',options:[['자발적으로 돕는다',6,6,5],['보상을 받고 참여한다',0,4,3],['참여하지 않는다',0,0,0]]},
 {title:'공동체의 봉사 요청',body:'종교 공동체에서 도움이 필요한 이들을 위한 봉사 활동을 준비하고 있습니다.',options:[['자발적으로 참여한다',5,5,4],['참여하지 않는다',0,0,0]]},
 {title:'봉사 기록 확인',body:'공동체에서 활동 기록을 확인하고 있습니다.',options:[['기록을 사실대로 확인한다',4,2,2],['자신의 실적을 과장한다',-6,-4,0],['관여하지 않는다',0,0,0]]}
];
// Short, epistemically qualified worldbuilding records; no unrevealed story twist is invented.
const LORE147={
 철학:[{at:1,title:'자연에 관한 학설',text:'학자들은 자연의 구성 요소와 현상을 어떤 원리로 설명할 수 있는지 논쟁해 왔다.'},{at:5,title:'고대 엘프의 오원소설',text:'오래된 엘프 학설은 불·나무·물·흙·금을 자연의 기본 요소로 분류한다. 이는 학설이며 세계의 객관적 구성과 반드시 일치하지 않는다.'},{at:20,title:'자아와 자연에 관한 논쟁',text:'자아와 자연의 관계, 의지와 현상이 서로 어떤 관련을 갖는지는 철학의 근본 문제 가운데 하나다.'}],
 역사학:[{at:1,title:'문헌과 사료',text:'한 사건의 기록도 작성자의 시대와 관점에 따라 달라질 수 있다.'},{at:5,title:'오래된 엘프 문헌',text:'현존하는 오래된 엘프 문헌은 과거 자연 이해의 흔적을 담고 있으나, 선사시대에 관한 기록은 충분하지 않다.'},{at:20,title:'전승과 역사',text:'용사 일행에 관한 후대의 전승과 당대 기록은 구분하여 읽어야 한다.'}]
};
function finite147(x,f=0){return typeof x==='number'&&Number.isFinite(x)?x:f;}
function majorName147(n){return MAJOR_ALIAS147[n]||n;}
function playerMajor147(n){return FACULTIES147.some(r=>r[0]===n&&r[3]);}
function divineRequired147(d){return Math.max(DIVINE_TUNE147.minDays,DIVINE_TUNE147.baseDays-Math.max(0,Math.floor(finite147(d.reduction))));}
function divineTarget147(d,faithTrait=false){if(!d.unlocked)return 0;let f=d.faith*(faithTrait?1.05:1),target=1;for(let r=2;r<DIVINE_RANKS147.length;r++){if(f>=DIVINE_FAITH147[r]&&(d.goodTrend149??((d.innerTrend+d.outerTrend)/2))>=DIVINE_GOOD147[r])target=r;else break;}return target;}
function philosophyBonus147(k){return PHILOSOPHY_BONUS147[PHILOSOPHY_LEVELS147.reduce((i,x,j)=>k>=x?j:i,0)];}
