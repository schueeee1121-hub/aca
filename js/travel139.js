'use strict';
// v1.39: graph-based text travel. Distances and rates are provisional design data.
const CITIES139={
 capital:['아우렐리아','중앙부','제국의 수도. 황궁과 중앙행정부가 자리한다.',360,245],
 valteria:['발테리아','서부','서쪽 국경을 지키는 군사도시.',133,151],
 lumiere:['루미에르','서부','학술과 마법 연구가 발달한 도시.',187,246],
 academy:['아르카디아','서부','아카데미 중심 학술도시. 학생·교직원 및 허가받은 방문자만 출입한다.',105,302],
 norvel:['노르벨','북부','북부 구릉의 광물 교역도시. 호수로 연결되는 부두가 있다.',280,130],
 lacvel:['라크벨','북부 호수 연안','거대한 호수의 수운과 교역을 담당하는 항구도시.',474,145],
 edelheim:['에델하임','중부','비옥한 평야의 식량 생산과 유통 거점.',360,357],
 silvania:['실바니아','남서부','삼림의 목재와 약재가 모이는 도시.',190,420],
 mercadia:['메르카디아','동부','상업과 금융의 중심지. 호수 동쪽 수로와 이어진다.',556,263],
 portena:['포르테나','동부 해안','해상무역과 선박이 모이는 항구도시.',625,372],
 solanis:['솔라니스','남부','남부 초원의 농업·목축 거점.',320,470],
 cardion:['카르디온','남동부','동부 왕국과의 육상 교역이 발달한 도시.',515,437]
};
const LEGACY139={empire:['제국 내 기존 위치','제국','수도로 이동할 수 있다.',315,210],forest:['정령의 숲','제국 외부','정령의 숨결과 순수한 물을 채집할 수 있는 숲.',65,445],north:['미개척 지역','기존 지역','이전 생애의 위치.',270,35],belos:['벨로스 왕국','기존 지역','이전 생애의 위치.',30,150],demon:['마족 영토','기존 지역','이전 생애의 위치.',40,80],lunar:['루나르 왕국','기존 지역','이전 생애의 위치.',40,500],karden:['카르덴 왕국','기존 지역','이전 생애의 위치.',675,445]};
const NODES139={...CITIES139,...LEGACY139};
CITIES139.desert148=NODES139.desert148=['남부 대사막','남부','오크를 만날 수 있는 외부 지역.',340,495];
const BIRTH139=Object.keys(CITIES139).filter(k=>!['academy','desert148'].includes(k));
// [endpoints, km, terrain]. Old external locations are exit-only except forest.
const ROADS139=[['capital','norvel',100,'road'],['capital','lumiere',90,'road'],['capital','lacvel',120,'road'],['capital','edelheim',70,'plain'],['capital','mercadia',125,'road'],['valteria','norvel',105,'road'],['valteria','lumiere',75,'road'],['lumiere','academy',55,'road'],['lumiere','silvania',110,'forest'],['academy','silvania',80,'forest'],['edelheim','silvania',95,'forest'],['edelheim','solanis',70,'plain'],['edelheim','cardion',105,'road'],['lacvel','norvel',80,'lake'],['lacvel','mercadia',95,'lake'],['mercadia','portena',70,'road'],['mercadia','cardion',100,'road'],['portena','cardion',75,'road'],['solanis','cardion',110,'plain'],['silvania','solanis',100,'plain'],['silvania','forest',85,'forest'],['empire','capital',25,'road',true],['north','norvel',120,'road',true],['belos','valteria',100,'road',true],['demon','valteria',130,'road',true],['lunar','silvania',100,'forest',true],['karden','cardion',95,'road',true]];
ROADS139.push(['solanis','desert148',100,'plain']);
const MODES139={foot:['도보',4,0],cart:['마차',8,3],boat:['선박',12,5]}; // km/hour, copper/hour
const TERRAIN139={road:['도로',1],plain:['평야',1],forest:['삼림',.75],lake:['호수 수로',1]};
const MEAL139=8, BED139=12, RISK139={lake:.12,forest:.1}; // copper; per traversed segment
const cityName139=k=>NODES139[k]?.[0]||'알 수 없는 지역';
function edge139(a,b,km,terrain,preferred){let mode=terrain==='lake'?'boat':preferred;let hours=Math.max(1,Math.ceil(km/(MODES139[mode][1]*TERRAIN139[terrain][1])));return {a,b,km,terrain,mode,hours};}
function route139(from,to,preferred='foot',allowed=()=>true){if(!NODES139[from]||!NODES139[to]||!['foot','cart'].includes(preferred))return null;if(from===to)return [];let dist={[from]:0},paths={[from]:[]},seen=new Set();while(true){let k=Object.keys(dist).filter(x=>!seen.has(x)).sort((a,b)=>dist[a]-dist[b])[0];if(!k)return null;if(k===to)return paths[k];seen.add(k);for(let [a,b,km,t,exit] of ROADS139){let next=a===k?b:!exit&&b===k?a:null;if(!next||!allowed(next)||seen.has(next))continue;let e=edge139(k,next,km,t,preferred),cost=dist[k]+e.hours;if(dist[next]===undefined||cost<dist[next]){dist[next]=cost;paths[next]=[...paths[k],e]}}}}
function travelTask139(hour){let h=((hour%24)+24)%24;return h>=22||h<6?'rest':h===12||h===18?'meal':'move';}
function quote139(edges,hour,progress=0,delay=0){let time=0,coins=0,transport=0,food=0,rest=0;for(let i=0;i<edges.length;i++){let e=edges[i],remaining=e.hours-(i===0?progress:0);while(remaining>0||delay>0){let task=travelTask139(hour+time);if(task==='rest'){if((hour+time)%24===22){coins+=BED139;rest+=BED139}}else if(task==='meal'){coins+=MEAL139;food+=MEAL139}else if(delay>0){delay--}else{remaining--;coins+=MODES139[e.mode][2];transport+=MODES139[e.mode][2]}time++;if(time>20000)throw Error('여행 경로가 너무 깁니다.')}}return {time,coins,transport,food,rest};}
function duration139(h){return [Math.floor(h/24)?Math.floor(h/24)+'일':'',h%24?h%24+'시간':''].filter(Boolean).join(' ')||'0시간';}
function freshTravel139(place,birth=null){return {place,birth,journey:null,visited:[place],history:[],permit:false};}
function validEdge139(e){return e&&NODES139[e.a]&&NODES139[e.b]&&MODES139[e.mode]&&TERRAIN139[e.terrain]&&Number.isInteger(e.hours)&&e.hours>0&&e.hours<=1000&&ROADS139.some(([a,b,km,t,exit])=>t===e.terrain&&(a===e.a&&b===e.b||!exit&&a===e.b&&b===e.a)&&edge139(e.a,e.b,km,t,e.mode==='cart'?'cart':'foot').hours===e.hours&&((t==='lake')===(e.mode==='boat')));}
function validJourney139(j,place){return j&&Array.isArray(j.edges)&&j.edges.length>0&&j.edges.length<=30&&j.edges.every(validEdge139)&&j.edges[0].a===place&&j.edges.every((e,i)=>!i||j.edges[i-1].b===e.a)&&NODES139[j.destination]&&j.edges.at(-1).b===j.destination&&Number.isInteger(j.progress)&&j.progress>=0&&j.progress<=j.edges[0].hours&&Number.isInteger(j.delay)&&j.delay>=0&&j.delay<=24&&['foot','cart'].includes(j.preferred);}
