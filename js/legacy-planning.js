// Semester planning is location first; other phases keep a full 24-hour dial.
function planBounds120(start) {
  editStart = clamp(Number(start),0,23);
  editEnd = clamp(editEnd,editStart+1,24);
  render();
}
function planEnd120(end) { editEnd=clamp(Number(end),editStart+1,24);render(); }
planEditor = function(c,k) {
  let term=['weekday119','weekend'].includes(k);
  if (term) return `<p>시간 범위를 정하고 교내 지도에서 시설을 선택하세요.${k==='weekday119'?' 정규수업·점심·야간 휴식은 고정됩니다.':''}</p><div class="schedulegrid"><label>시작 시각<select onchange="planBounds120(this.value)">${Array.from({length:24},(_,h)=>`<option value="${h}" ${h===editStart?'selected':''}>${h}:00</option>`).join('')}</select></label><label>종료 시각<select onchange="planEnd120(this.value)">${Array.from({length:24-editStart},(_,i)=>`<option value="${i+editStart+1}" ${i+editStart+1===editEnd?'selected':''}>${i+editStart+1}:00</option>`).join('')}</select></label></div>${campusMap116(c,k)}`;
  return `<p>24시간 시간표 · 파란 시작 시침 / 보라 종료 시침을 직접 끌어 조절하세요.</p><svg id="editclock" viewBox="0 0 300 300" style="width:100%;max-width:400px;display:block;margin:auto;touch-action:none" onpointerdown="clockDrag(event,'down')" onpointermove="clockDrag(event,'move')" onpointerup="clockDrag(event,'up')" onpointercancel="clockDrag(event,'up')"></svg><select onchange="editActivity=this.value">${editorOpts.map(([v,n])=>`<option value="${v}" ${v===editActivity?'selected':''}>${n}</option>`).join('')}</select><button class="primary" onclick="applyPlan41()">확정</button>`;
};
editorDraw = function() {
  let svg=$('editclock');if(!svg||!char())return;
  let a=customPlan(char(),editorKey()),path=h=>`M${point119(h,112)} A112 112 0 0 1 ${point119(h+1,112)} L${point119(h+1,73)} A73 73 0 0 0 ${point119(h,73)} Z`;
  let hand=(h,r,col,key)=>{let tip=point119(h,r),left=point119(h-.25,12),right=point119(h+.25,12),tail=point119(h+12,17);return `<path d="M${left} L${tip} L${right} L${tail} Z" fill="${col}" stroke="#18202e" stroke-width="1.5"/><circle data-handle="${key}" cx="${tip[0]}" cy="${tip[1]}" r="13" fill="${col}" opacity=".8"/>`;};
  svg.innerHTML=Array.from({length:24},(_,h)=>`<path d="${path(h)}" fill="${editorColors[a[h]]||'#78959a'}" stroke="#20242c"/>${h>=editStart&&h<editEnd?`<path d="${path(h)}" fill="white" opacity=".28"/>`:''}<text x="${point119(h,132)[0]}" y="${point119(h,132)[1]+3}" text-anchor="middle" font-size="10" fill="white">${h}</text>`).join('')+hand(editStart,96,'#60a5fa','start')+hand(editEnd,117,'#b58aee','end')+`<circle cx="150" cy="150" r="52" fill="#252a34"/><text x="150" y="146" text-anchor="middle" font-size="16" fill="white">${editStart}:00–${editEnd}:00</text><text x="150" y="166" text-anchor="middle" font-size="12" fill="white">${editEnd-editStart}시간</text>`;
};

