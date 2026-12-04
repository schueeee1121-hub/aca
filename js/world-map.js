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
tick=function(c,h){let result=tickBefore120(c,h);return result;};

let style120=document.createElement('style');
style120.textContent='.glow120{box-shadow:0 0 0 2px #efbe54,0 0 17px #efbe54;animation:pulse120 1.8s ease-in-out infinite}@keyframes pulse120{50%{box-shadow:0 0 0 2px #fff0b3,0 0 27px #efbe54}}.worldRegion120{cursor:pointer;outline:none}.worldRegion120:hover,.worldRegion120:focus-visible,.worldRegion120.selected{stroke:#fff1ad;stroke-width:5;filter:brightness(1.15)}@media(prefers-reduced-motion:reduce){.glow120{animation:none}}';
document.head.appendChild(style120);

