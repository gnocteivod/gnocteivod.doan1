'use strict';
const $=s=>document.querySelector(s);
const paths={
 plan:'M4 19V5a2 2 0 012-2h12a2 2 0 012 2v15H6a2 2 0 010-4h14M9 7h6M9 11h4M4 18v1a2 2 0 002 2',
 shock:'M13 2 4 14h7l-1 8 10-13h-8z',
 target:'M21 12a9 9 0 11-9-9m5 9a5 5 0 11-5-5m0 5 5-5V4l4-2v4l-4 1',
 help:'M22 12a10 10 0 11-20 0 10 10 0 1120 0M9 9a3 3 0 016 0c0 2-3 2-3 5m0 3v.1',
 reset:'M3 11a9 9 0 119 10 9 9 0 01-8-5M3 4v7h7',
 save:'M6 3h12a1 1 0 011 1v17l-7-5-7 5V4a1 1 0 011-1Z',
 sliders:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M8 4v4m10 2v4M6 16v4',
 laptop:'M4 16V5a1 1 0 011-1h14a1 1 0 011 1v11M2 16h20l-1 3H3Z',
 school:'M2 9l10-6 10 6-10 5zM6 12v6q6 4 12 0v-6m4-3v8',
 plane:'M10 10V4q2-5 4 0v6l8 5v2l-8-2v4l3 2v1l-5-1-5 1v-1l3-2v-4l-8 2v-2z',
 shield:'M12 2l8 4v6q0 6-8 10-8-4-8-10V6Z M9 12l2 2 4-5',
 case:'M3 7h18v13H3ZM8 7V4h8v3M3 12q9 4 18 0m-9 1v2',
 down:'m6 9 6 6 6-6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'m6 6 12 12M6 18 18 6',
 chart:'M3 3v18h18M6 15l5-6 4 3 6-8',
 table:'M3 4h18v16H3zM3 9h18M3 14h18M10 9v11',
 calc:'M5 2h14v20H5zM8 6h8v3H8zm0 7h.1m4 0h.1m4 0h.1M8 17h.1m4 0h.1m4 0h.1',
 compare:'M3 21V11h4v10zm7 0V3h4v18zm7 0V7h4v14Z',
 check:'M21 12a9 9 0 11-18 0 9 9 0 1118 0Zm-13 0 3 3 5-6',
 warn:'M12 3 2 21h20ZM12 10v4m0 3v.1',
 info:'M22 12a10 10 0 11-20 0 10 10 0 1120 0M12 11v5m0-9v.1',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 018 0v3m-4 5v2',
 calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2',
 wallet:'M20 10V7H5a2 2 0 110-4h12v4M3 5v14a2 2 0 002 2h15v-5m1-6h-5a3 3 0 000 6h5zm-5 3h.1',
 edit:'M3 21l4-1L21 6l-3-3L4 17ZM15 6l3 3',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
 file:'M4 4v16h16V4zM8 9h8M8 13h8M8 17h4'
};
const icon=(k,size=19)=>`<svg width="${size}" height="${size}" class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(v,dec=0)=>Number(v).toLocaleString('vi-VN',{maximumFractionDigits:dec}), money=v=>fmt(Math.round(v))+' ₫';
const hitText=h=>h===null?'Chưa đạt trong 600 tháng':h===0?'Đã đủ vốn':h+' tháng';
const tabs={plan:['plan','Lập kế hoạch'],shock:['shock','Thử bất ngờ'],goals:['target','Mục tiêu của tôi']};
const button=(action,label,ic='',style='ghost')=>`<button class="${style}" data-do="${action}">${ic?icon(ic,18):''}${label}</button>`;
const head=(ic,name)=>`<h2>${icon(ic,21)}${name}</h2>`;
const select=(id,list,value,ic='')=>`<div class="select">${ic?icon(ic,20):''}<select aria-label="${({preset:'Mục tiêu tiết kiệm',mode:'Cách tính khoản gửi',spread:'Biên độ so sánh',kind:'Điều gì xảy ra?'})[id]}" id="${id}">${list.map(([id,name])=>`<option value="${id}" ${id==value?'selected':''}>${esc(name)}</option>`).join('')}</select>${icon('down',17)}</div>`;
const $dialog=$('#dialog');
const newPlan=(i=0)=>({...preset(i),mode:"auto"});
let p=newPlan(), shock={kind:'expense',from:3,length:2,drop:30,cost:1500000,use:true};
let page,chartType='chart',real=false,goals=[],goalIndex=0,toastTimer,spread=20;
const key='smartSaveGoals-v1';
try{goals=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
function message(s){$('#toast').textContent=s;$('#toast').className='visible';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').className='',3200)}
function persist(list){try{localStorage.setItem(key,JSON.stringify(list));goals=list;return true}catch{message('Không thể lưu trên trình duyệt này. Hãy cho phép bộ nhớ cục bộ.');return false}}
function modal(title,content,wide=false){
  $dialog.className=wide?'wide':'';
  $dialog.innerHTML=`<div class="modalHead"><h2>${title}</h2><button class="iconbtn" aria-label="Đóng" data-do="close">${icon('close')}</button></div><div class="modalBody">${content}</div>`;
  if(!$dialog.open)$dialog.showModal();
  $dialog.scrollTop=0;
}
$('#privacy').innerHTML=icon('lock',15)+'Tính toán trên thiết bị của bạn. Kết quả mô phỏng theo giả định, không cam kết lợi nhuận.';
$('.help').innerHTML=icon('help')+'<span>Hướng dẫn</span>';$('.help').ariaLabel='Hướng dẫn';
function field(key,label,v,opt={}){
  const {unit='₫',min=0,max=unit==='₫'?1e12:100,tip='',range=0,step=1}=opt;
  const text=unit==='₫';
  return `<div class="field"><label for="${key}">${label}</label>
    <div class="input"><input id="${key}" data-min="${min}" data-max="${max}" ${text?'type="text" inputmode="numeric" placeholder="0" data-money':'type="number" min="'+min+'" max="'+max+'" step="'+step+'" inputmode="'+(step===1?'numeric':'decimal')+'"'} value="${text?fmt(v):v}" autocomplete="off"><span>${unit}</span></div>
    ${range?`<input type="range" aria-label="${label}" min="${min}" step="1" max="${range}" value="${v}" data-range="${key}" style="--at:${100*(v-min)/(range-min)}%"><div class="ends"><span>${min} tháng</span><span>${range} tháng</span></div>`:''}
    ${tip?`<small>${tip}</small>`:''}</div>`;
}
const labelText=(id,name,v)=>`<div class="field"><label for="${id}">${name}</label><div class="input"><input id="${id}" value="${esc(v)}" maxlength="50" autocomplete="off"></div></div>`;
const percent={unit:'%',step:.01};
function planForm(open=false){
 const manual=p.mode==='fixed',auto=p.mode==='auto';
 return `<section class="card form">${head('sliders','Thông tin kế hoạch')}
  <div class="field"><label for="preset">Mục tiêu tiết kiệm</label>${select('preset',Array.from({length:6},(_,i)=>[i,preset(i).name]),p.i,p.icon)}</div>
  ${p.i===5?labelText('name','Tên mục tiêu',p.name):''}
  ${field('goal','Số tiền mục tiêu',p.goal)}
  ${field('initial','Số tiền đã có',p.initial)}
  ${field('n','Thời hạn',p.n,{min:1,max:maxMonths,unit:'tháng',range:Math.max(36,p.n)})}
  ${auto||manual?`<div id="payfield">${field('pay',auto&&p.periods.length?'Gửi tháng đầu':'Gửi mỗi tháng',auto?allowance(p,incomeAt(p,1),minimumPayment(p)).suggested:p.pay)}</div>`:''}
  <div class="field method"><label for="mode">Cách tính khoản gửi</label>${select('mode',[['auto','Tự động theo gợi ý'],['fixed','Tự nhập số tiền cố định'],['budget','Thu nhập trừ chi tiêu'],['rate','Tỷ lệ thu nhập cố định'],['step','Tăng tỷ lệ khi thu nhập tăng']],p.mode)}
  <small id="modeNote"></small></div>
  ${['rate','step'].includes(p.mode)?field('rate','Tỷ lệ tiết kiệm',p.rate,percent):''}
  ${p.mode==='step'?`<div class="duo">${field('step','Bước tăng',p.step,{unit:'điểm %',step:.01})}${field('cap','Tỷ lệ tối đa',p.cap,percent)}</div><small>Khi tổng thu tăng so với tháng trước, tỷ lệ tăng một bước đến mức trần.</small>`:''}
  ${field('interest','Lãi suất năm',p.interest,percent)}
  <details id="more" ${open?'open':''}><summary>${icon('sliders',17)}Tùy chỉnh nâng cao ${icon('down',17)}</summary>
  ${field('reserve','Quỹ khẩn cấp riêng',p.reserve,{tip:'Quỹ riêng chỉ dùng cho khoản chi bất ngờ.'})}
  ${field('inflation','Lạm phát mỗi năm',p.inflation,{...percent,tip:'Xem ảnh hưởng đến sức mua ở biểu đồ.'})}
  <label class="tick"><input type="checkbox" id="indexed" ${p.indexed?'checked':''}>Tăng giá mục tiêu theo lạm phát</label>
  </details>
  <div class="formfoot">${icon('info',16)}<span id="assumptions"></span></div>
 </section>`;
}
function budgetForm(){
 return `<section id="budget" class="card budget">
  <div class="row">${head('wallet','Ngân sách tháng')}${button('periods',p.periods.length?'Lịch thu nhập ('+p.periods.length+')':'Lịch thu nhập','calendar','text')}</div>
  <div class="cashInputs">
    ${field('income','Thu nhập',p.income)}
    ${field('rent','Chi cố định',p.rent)}
    ${field('spend','Chi biến đổi',p.spend)}
  </div>
  <div id="advice" role="status" aria-atomic="true"></div>
 </section>`;
}
function showBudget(s){
 const row=s.rows[1],need=minimumPayment(p),left=row.available,amount=row.suggested;
 const auto=p.mode==='auto',scheduled=p.periods.length>0;
 const gap=need-amount;
 const atRisk=s.rows.slice(1,p.n+1).filter(r=>r.suggested<need).length;
 const note=!p.goal?'Nhập số tiền mục tiêu để tính mức gửi tối thiểu.':
  left<0?'Chi vượt thu '+money(-left)+'. Cần bù khoản thiếu trước khi tiết kiệm.':
  !need?'Vốn ban đầu và lãi dự kiến đã đủ cho mục tiêu khi đến hạn.':
  gap?'Cần thêm <b>'+money(gap)+'</b>'+(scheduled?' trong tháng đầu':' mỗi tháng')+' để gửi đủ '+money(need)+'.':
  left===need?'Vừa đủ để gửi mức tối thiểu '+money(need)+'.':
  'Sau khi gửi mức tối thiểu, bạn còn <b>'+money(left-need)+'</b>'+(scheduled?' trong tháng đầu.':' mỗi tháng.');
 const cal=scheduled?`<p class="scheduleNote">Tháng 1 thu ${money(row.income)}. Lịch thu nhập thay thế mức mặc định trong các tháng đã chọn.${atRisk?' Có '+atRisk+'/'+p.n+' tháng thiếu ngân sách cho mức tối thiểu.':''}</p>`:'';
 const active=auto?`<span class="used">${icon('check',15)}Đang áp dụng</span>`:button('auto','Dùng gợi ý','','primary');
 $('#advice').innerHTML=`${cal}
   <div class="cashResult ${gap||left<0?'tight':''}">
    <div class="cashValues">
     <div><span>${left<0?'Chi vượt thu':'Còn sau chi tiêu'}${scheduled?' · T1':''}</span><strong>${money(Math.abs(left))}</strong></div>
     <div><span>Gợi ý gửi ${scheduled?'tháng 1':'mỗi tháng'}</span><strong>${money(amount)}</strong></div>
     ${active}
    </div>
    <p>${note}${auto&&gap&&s.hit>p.n?' Với mức gửi gợi ý, dự kiến đạt mục tiêu vào <b>tháng '+s.hit+'</b>.':''}</p>
   </div>`;
 if(auto&&$('#pay')&&document.activeElement!==$('#pay'))$('#pay').value=fmt(amount);
 $('#modeNote').textContent=({
  auto:'Khoản gửi tự điều chỉnh theo mục tiêu và ngân sách. Sửa số tiền để chuyển sang tự nhập.',
  fixed:'Khoản gửi giữ nguyên khi thu chi thay đổi. Chọn “Dùng gợi ý” để tự điều chỉnh.',
  budget:'Gửi toàn bộ phần dư. Nếu chi vượt thu, phần thiếu sẽ trừ vào số dư.',
  rate:'Mức gửi bằng thu nhập nhân với tỷ lệ đã chọn.',
  step:'Mức gửi tăng theo tỷ lệ đã đặt khi thu nhập tăng.'
 })[p.mode];
}
function fitShock(){
 shock.from=Math.min(shock.from,p.n);
 shock.length=Math.min(shock.length,p.n-shock.from+1);
}
function shockForm(){
 fitShock();
 return `<section class="card form">${head('shock','Tình huống giả định')}
 <div class="hint">${icon(p.icon)}<b>${esc(p.name)}</b>${button('editplan','Sửa','edit','text')}</div>
 <div class="field"><label for="kind">Điều gì xảy ra?</label>${select('kind',[['expense','Chi đột xuất'],['income','Giảm thu nhập'],['both','Cả hai tình huống']],shock.kind)}</div>
 ${field('from','Tháng bắt đầu',shock.from,{min:1,max:p.n,unit:'tháng'})}
 ${shock.kind!=='expense'?field('drop','Mức giảm thu nhập',shock.drop,percent)+field('length','Thời gian giảm',shock.length,{min:1,max:p.n-shock.from+1,unit:'tháng'}):''}
 ${shock.kind!=='income'?field('cost','Khoản chi một lần',shock.cost,{tip:'Ví dụ bạn cần sửa laptop vào tháng đã chọn.'})+field('reserve','Quỹ khẩn cấp riêng',p.reserve)+'<label class="tick"><input type="checkbox" id="use" '+(shock.use?'checked':'')+'>Ưu tiên dùng quỹ khẩn cấp</label>':''}
 <p class="note">${shock.kind!=='expense'?(p.mode==='auto'?'Mức gửi gợi ý được tính lại theo thu nhập sau khi giảm. Nếu vẫn thiếu tiền sinh hoạt, bạn cần bù từ nguồn khác.':p.mode==='fixed'?'Tiền gửi giảm đúng bằng phần thu nhập bị mất, giả sử chi tiêu không đổi.':p.mode==='budget'?'Tiền gửi bằng thu nhập sau khi giảm trừ các khoản chi.':'Tỷ lệ tiết kiệm áp dụng trên thu nhập sau khi giảm.')+' ':''}${shock.kind!=='income'?'Phần chi chưa được quỹ bù sẽ trừ vào tiền gửi tháng đó.':''}</p>
 </section>`;
}
function pageRender(){
 page=location.hash.slice(1);if(!tabs[page])page='plan';
 $('nav').innerHTML=Object.entries(tabs).map(([k,[ic,label]])=>`<a href="#${k}" ${page===k?'aria-current="page"':''}>${icon(ic)}${label}</a>`).join('');
 const plan=page==='plan',events=page==='shock';
 const title=plan?'Lập kế hoạch tiết kiệm':tabs[page][1];
 $('#app').innerHTML=`<div class="title"><h1>${title}</h1><div class="actions">${plan||events?button('reset','Đặt lại','reset')+button(plan?'save':'editplan',plan?'Lưu<span class="long"> kế hoạch</span>':'Sửa kế hoạch',plan?'save':'edit','primary'):button('editplan','Lập kế hoạch','plus','primary')}</div></div>
 ${plan||events?`<div class="layout"><div id="settings">${plan?planForm():shockForm()}</div><div id="results"><div id="headline"></div>${plan?budgetForm():''}<div id="details"></div></div></div>`:'<section id="tracker"></section>'}`;
 if(plan||events){$('[data-do=reset]').ariaLabel='Đặt lại';update()}else tracker();
}
function warning(s){
 const msgs=[];
 if(s.over)msgs.push(`Chi vượt thu trong ${s.over} tháng.${p.mode==='auto'?' Phần thiếu cho sinh hoạt cần được bù từ nguồn khác.':''}`);
 if(s.short&&p.mode!=="auto")msgs.push(`Khoản gửi vượt ngân sách trong ${s.short} tháng. Số dư dự kiến giả định bạn có nguồn bù thêm.`);
 if(s.negative)msgs.push('Số âm biểu thị thiếu hụt, không tính lãi vay.');
 return msgs.length?`<div class="warning">${icon('warn')}<span>${msgs.join(' ')} ${button('budgetHelp','Xem ngân sách','','text')}</span></div>`:'';
}
function summary(s,baseline){
 const isShock=!!baseline;
 const status=!p.goal?'Chưa đặt mục tiêu':s.short||s.over?'Vượt ngân sách':s.ok?'Đúng tiến độ':(s.hit!==null&&s.hit>p.n?'Trễ '+(s.hit-p.n)+' tháng':'Chưa đủ tiền');
 return `<section class="hero">
  <div class="heroTitle">${isShock?'Số dư sau '+p.n+' tháng':'Mức gửi tối thiểu mỗi tháng'} ${button('formula',icon('info',16),'','iconbtn info')}</div>
  <div class="bigline"><strong>${money(isShock?s.end.b:minimumPayment(p))}</strong><span class="status ${s.ok&&!s.short&&!s.over&&p.goal?'':'late'}">${icon(s.ok&&!s.over&&!s.short&&p.goal?'check':'warn',15)}${status}</span></div>
  <div class="metrics">
  <div><span>${icon('calendar',16)}${s.hit===0||s.hit===null?'Thời điểm đạt':'Đạt mục tiêu sau'}</span><b>${p.goal?hitText(s.hit):'—'}</b></div>
  <div><span>${icon('wallet',16)}${isShock?'Chênh lệch số dư':'Số dư sau '+p.n+' tháng'}</span><b>${money(isShock?s.end.b-baseline.end.b:s.end.b)}</b></div>
  </div>
 </section>`;
}
function adjust(s){
 if(s.ok||!p.goal)return '';
 const possible=Math.floor(s.end.b/(p.indexed?inflate(p,p.n):1));
 return `<section class="card adjustments"><h2>${icon('warn')}Còn thiếu ${money(s.gap)} sau ${p.n} tháng</h2>${page==='shock'?'<p>Thử giảm khoản chi, bổ sung quỹ khẩn cấp hoặc điều chỉnh kế hoạch ban đầu.</p>':`<p>Chọn một cách điều chỉnh để tính lại kế hoạch.</p><div class="options">
 ${minimumPayment(p)<=1e12?button('raise','Gửi cố định <b>'+money(minimumPayment(p))+'/tháng</b>'+(s.rows.slice(1,p.n+1).some(x=>x.available<minimumPayment(p))?'<small>Cần thêm ngân sách</small>':''),'','choice'):button('budgetHelp','Xem ngân sách','','choice')}
 ${s.hit>p.n?button('extend','Lùi hạn đến <b>tháng '+s.hit+'</b>','','choice'):'<div class="choice">Lùi hạn<br><b>Chưa đạt trong 600 tháng</b></div>'}
 ${possible>0&&possible<=1e12?button('lower','Hạ mục tiêu còn <b>'+money(possible)+'</b>','','choice'):'<div class="choice">Hạ mục tiêu<br><b>Cần số dư dương</b></div>'}</div>`}</section>`;
}
const compact=v=>v===0?'0':Math.abs(v)>=1e6?fmt(v/1e6,2)+' tr':Math.abs(v)>=1000?fmt(v/1e3,1)+'k':fmt(v);
function plotCard(s,base){
 const legend=(type,name)=>`<span><i class="${type}"></i>${name}</span>`;
 return `<section class="card chartCard">
 <div class="row">${head('chart','Số dư dự kiến')}<div class="switch">${button('chart','Biểu đồ','chart',chartType==='chart'?'active':'')}${button('table','Bảng','table',chartType==='table'?'active':'')}</div></div>
 <div class="legend">${legend('blue',base?'Sau biến cố':'Số dư tích lũy')}${base?legend('grey','Bình thường'):''}${legend('coral','Mục tiêu')}${p.inflation?button('real',real?'Xem danh nghĩa':'Xem sức mua','','text'):''}</div>
 ${real&&p.inflation?'<small>Quy đổi số dư và mục tiêu về giá trị hôm nay.</small>':''}
 ${chartType==='chart'?'<div id="plot" tabindex="0" role="img" aria-label="Số dư từng tháng. Dùng phím trái phải để xem chi tiết."></div>':table(s,base)}
 <div class="chartFoot"><span>${icon('target',17)}${!p.goal?'Chưa đặt mục tiêu':(s.ok?'Dư '+money(Math.max(0,s.end.b-s.end.goal)):'Thiếu '+money(s.gap))+' khi đến hạn'}</span>${button('formula','Xem cách tính','calc','text')}</div></section>`;
}
function table(s,base){
 return `<div class="scroll"><table><thead><tr><th>Tháng</th><th>Gửi ròng</th><th>Tiền lãi</th>${base?'<th>Bình thường</th><th>Quỹ còn</th>':''}<th>Số dư</th><th>Mục tiêu</th><th>Thu nhập</th><th>Chi thường kỳ</th><th>Còn sau chi</th><th>Gợi ý gửi</th></tr></thead><tbody>${s.rows.slice(0,p.n+1).map((r,t)=>`<tr><td>${t}</td><td>${fmt(r.net)}</td><td>${fmt(r.interest)}</td>${base?'<td>'+fmt(real?base.rows[t].real:base.rows[t].b)+'</td><td>'+fmt(r.fund)+'</td>':''}<td><b>${fmt(real?r.real:r.b)}</b></td><td>${fmt(r.goal/(real?inflate(p,t):1))}</td><td>${t?fmt(r.income):'—'}</td><td>${t?fmt(p.rent+p.spend):'—'}</td><td>${t?fmt(r.available):'—'}</td><td>${t?fmt(r.suggested):'—'}</td></tr>`).join('')}</tbody></table></div><div class="row"><small>Đơn vị đồng. Thu chi, lãi và khoản gửi theo giá danh nghĩa. Gợi ý tính trước chi bất ngờ.</small>${button('export','Tải CSV','file','text')}</div>`;
}
function draw(s,base){
 const el=$('#plot'); if(!el)return;
 const w=el.clientWidth,h=el.clientHeight,n=p.n,small=w<450;
 const data=s.rows.slice(0,n+1),vals=data.map(v=>real?v.real:v.b),goals=data.map(v=>v.goal/(real?inflate(p,v.t):1)),normal=base?base.rows.slice(0,n+1).map(v=>real?v.real:v.b):[];
 let lo=Math.min(0,...vals,...normal),hi=Math.max(1,...vals,...goals,...normal);
 const rough=(hi-lo)/4,mag=10**Math.floor(Math.log10(rough));
 const step=[1,1.5,2,2.5,3,4,5,6,8,10].find(m=>m*mag>=rough)*mag||mag*10;
 const min=Math.floor(lo/step)*step,max=Math.ceil(hi/step-0.075)*step;
 const L=Math.max(38,Math.max(compact(max).length,compact(min).length)*7+13),R=w-16,T=19,B=h-30;
 const X=t=>L+(R-L)*t/n, Y=v=>B-(B-T)*(v-min)/(max-min);
 const path=arr=>arr.map((v,i)=>(i?'L':'M')+X(i)+','+Y(v)).join(' ');
 let svg='<defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#1c5bff" stop-opacity=".31"/><stop offset="1" stop-color="#5f9fff" stop-opacity=".025"/></linearGradient></defs>';
 for(let i=0;i<=Math.round((max-min)/step);i++){
  const v=min+i*step,y=Y(v);svg+=`<text x="${L-11}" y="${y+4}" text-anchor="end">${compact(v)}</text><path d="M${L} ${y}H${R}" stroke="#dce3f2" ${v?'stroke-dasharray="4 4"':''}/>`;
 }
 let count=Math.min(n,Math.max(2,Math.floor((R-L)/(n>99?62:small?43:41))));
 for(let c=count;c>=Math.max(3,count-2);c--)if(n%c===0){count=c;break}
 for(let i=0;i<=count;i++){
  const t=Math.round(i*n/count);
  svg+=`<text x="${X(t)}" y="${h-5}" text-anchor="${i===count&&n>=100?'end':'middle'}">${t?'T'+t:'T0'}</text>`;
 }
 svg+=`<path fill="url(#area)" d="${path(vals)} L${R} ${Y(0)} L${L} ${Y(0)}Z"/>
 <path stroke="#ff405d" stroke-width="2" stroke-dasharray="6 5" d="${path(goals)}"/>
 ${base?`<path d="${path(normal)}" stroke="#8594ad" stroke-width="2.4" stroke-dasharray="5 4"/>`:''}
 <path d="${path(vals)}" stroke="#2149e6" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
 vals.forEach((v,t)=>{if(n<=24||t===n||!t)svg+=`<circle cx="${X(t)}" cy="${Y(v)}" r="${t===n?5:3.65}" fill="${t===n?'#2149e6':'white'}" stroke="${t===n?'white':'#2149e6'}" stroke-width="2.25"/>`});
 svg+=`<g id="marker" opacity="0"><path d="M0 ${T}V${B}" stroke="#305df4" stroke-dasharray="4 3"/><circle id="focusdot" r="5.5" fill="#2149e6" stroke="white" stroke-width="2"/></g>`;
 el.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 ${w} ${h}" fill="none">${svg}</svg><div id="tip" hidden></div>`;
 const tip=$('#tip'),mark=$('#marker');let index=0;
 function show(i){
  index=Math.min(n,Math.max(i,0));const x=X(index),y=Y(vals[index]);
  mark.setAttribute('transform','translate('+x+',0)');mark.setAttribute('opacity',1);$('#focusdot').setAttribute('cy',y);
  tip.hidden=false;tip.innerHTML=`<small>${index?'Tháng '+index:'Ban đầu'}</small><strong>${money(vals[index])}</strong>${base?'Bình thường '+money(normal[index])+'<br>':''}Mục tiêu ${money(goals[index])}`;
  tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,x-tip.offsetWidth/2))+'px';tip.style.top=(y>tip.offsetHeight+16?y-tip.offsetHeight-12:y+14)+'px';
 }
 el.onpointermove=el.onpointerdown=e=>show(Math.round(n*(e.clientX-el.getBoundingClientRect().left-L)/(R-L)));
 el.onpointerleave=el.onblur=()=>{tip.hidden=true;mark.setAttribute('opacity',0)};
 el.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}};
}
function compare(s,base){
 if(base){
  return `<section class="card comparison">${head('compare','Tác động đến kế hoạch')}<div class="scroll"><table><thead><tr><th>Kịch bản</th><th>Đạt mục tiêu</th><th>Số dư khi đến hạn</th><th>Quỹ còn lại</th></tr></thead><tbody>${[base,s].map((v,i)=>`<tr><td>${i?'Có biến cố':'Bình thường'}</td><td>${hitText(v.hit)}</td><td>${money(v.end.b)}</td><td>${money(v.end.fund)}</td></tr>`).join('')}</tbody></table></div>
  <p class="note">Tháng ${shock.from}, tiền gửi ròng là ${money(s.rows[shock.from].net)}. ${s.end.fund<p.reserve?'Quỹ khẩn cấp đã bù '+money(p.reserve-s.end.fund)+'. ':''}${s.hit!==null&&base.hit!==null&&s.hit>base.hit?'Bạn cần thêm '+(s.hit-base.hit)+' tháng để đạt mục tiêu.':s.ok?'Bạn vẫn kịp hạn.':'Bạn còn thiếu '+money(s.gap)+' khi đến hạn.'}</p></section>`;
 }
 const first=Math.abs(s.rows[1].net);
 const diff=first?Math.min(first,Math.max(1,Math.round(first*spread/100))):100000;
 return `<section class="card comparison"><div class="row">${head('compare','So sánh mức tiết kiệm')}${first?select('spread',[10,20,30,50].map(v=>[v,'± '+v+'%']),spread):''}</div>
 <div class="options ${!first?'two':''}">${[-1,0,1].map((sign,i)=>{
   const model=sign===0?s:simulate(p,null,first?sign*diff:i*diff);if(!first&&i===1)return '';
   return `<div class="choice ${first?!sign?'current':'':i===0?'current':''}"><span>${!first?i?'Thử gửi thêm':'Hiện tại':['Giảm bớt','Hiện tại','Tăng thêm'][i]}</span><b>${money(model.rows[1].net)}</b><small>${hitText(model.hit)}</small>
   ${(p.mode==='fixed'||(p.mode==='auto'&&!p.periods.length))&&(first?sign:i)&&model.rows[1].net<=1e12?button('choose:'+model.rows[1].net,'Áp dụng','','text'):''}</div>`
 }).join('')}</div><small>${(p.mode==='fixed'||(p.mode==='auto'&&!p.periods.length))?'Mỗi mức được gửi đều vào cuối tháng.':'Hiển thị tiền gửi tháng đầu. Các tháng sau điều chỉnh cùng số tiền.'} ${!first?'Dùng mức tăng 200.000 đồng để minh họa vì khoản gửi ban đầu bằng 0.':''}</small>
 </section>`;
}
let latest;
function update(){
 if(p.n<1||!$('#results'))return;
 if(page==='shock')fitShock();
 const lengthField=$('#length');
 if(lengthField){
  lengthField.max=lengthField.dataset.max=p.n-shock.from+1;
  if(lengthField!==document.activeElement)lengthField.value=shock.length;
 }

 if($('#assumptions'))$('#assumptions').textContent='Lãi suất '+fmt(p.interest,2)+'%/năm · Lạm phát '+fmt(p.inflation,2)+'%/năm';
 if(!p.inflation)real=false;
 const base=page==='shock'?simulate(p):null,s=simulate(p,base?shock:null);
 latest=[s,base];
 $('#headline').innerHTML=summary(s,base);
 if(page==='plan')showBudget(s);
 $('#details').innerHTML=warning(s)+adjust(s)+plotCard(s,base)+(p.goal?compare(s,base):'');
 $('.info').ariaLabel='Giải thích cách tính';
 formatAmount();
 draw(s,base);
}
window.addEventListener('resize',()=>{if($('#plot'))draw(...latest)});
function formula(){
 const s=latest[0],r=monthly(p),n=p.n,a=s.rows[1],P=required(p);
 const fv=p.initial*(1+r)**n+P*(r?Math.expm1(n*Math.log1p(r))/r:n);
 modal('Cách tính kế hoạch',`<p>Tiền gửi vào <b>cuối tháng</b>. Lãi chỉ tính trên số dư dương từ đầu tháng. Các phép tính giữ số lẻ đến khi hiển thị.</p>
 <h3>Tháng đầu tiên</h3><div class="math">Bₜ = Bₜ₋₁ + max(0, Bₜ₋₁) × r + Sₜ</div>
 <p>${money(p.initial)} vốn ban đầu + ${money(a.interest)} lãi + (${money(a.net)}) gửi ròng = <b>${money(a.b)}</b>.</p>
 <p>Lãi suất tháng r = ${fmt(p.interest,2)}% ÷ 12 ≈ ${fmt(100*r,5)}%. Sₜ là khoản gửi theo gợi ý, tiền gửi cố định, thu trừ chi hoặc tỷ lệ tiết kiệm nhân với thu nhập. Chi bất ngờ còn lại sau khi dùng quỹ được trừ vào Sₜ.</p>
 <h3>Mức gửi đều cần thiết</h3><div class="math">${r?'P = [G − B₀(1 + r)ⁿ] × r / [(1 + r)ⁿ − 1]':'P = (G − B₀) / n'}</div>
 <p>Với G = ${money(s.end.goal)}, B₀ = ${money(p.initial)} và n = ${n} tháng, cần gửi đều <b>${money(Math.ceil(P-1e-7))}/tháng</b> (làm tròn lên, tối thiểu 0 đồng). Đây là mốc tham chiếu khi không có biến cố. Thay P chưa làm tròn vào công thức giá trị tương lai được ${money(fv)}.</p>
 <h3>Gợi ý theo ngân sách</h3>
 <p>Mỗi tháng lấy thu nhập trừ chi cố định và chi biến đổi. Gửi số nhỏ hơn giữa mức tối thiểu đã làm tròn lên và phần tiền còn lại. Nếu chi vượt thu, gợi ý gửi 0 đồng và cần bù chi phí sinh hoạt từ nguồn khác.</p>
 <div class="math">Tháng 1 · ${money(a.income)} − ${money(p.rent)} − ${money(p.spend)} = ${money(a.available)}</div>
 <p>Gợi ý tháng đầu là <b>${money(a.suggested)}</b>. Nếu có lịch thu nhập, ứng dụng tính riêng từng tháng. Mức tối thiểu là mốc gửi đều, không tự tăng để bù tháng thiếu. Chi bất ngờ được trừ sau khi tính khoản gửi.</p>
 <h3>Thời điểm và sức mua</h3><p>Tháng đầu tiên số dư đạt giá mục tiêu là tháng hoàn thành. Công cụ vẫn tính đến hạn, kể cả khi đạt sớm. Nếu cần, mô phỏng tiếp đến tháng 600, dùng thu nhập mặc định ngoài lịch đã nhập.</p>
 <p>Sức mua = số dư ÷ (1 + lạm phát năm)<sup>t/12</sup>. Sau ${n} tháng, ${money(s.end.b)} tương đương <b>${money(s.end.real)}</b> hôm nay. ${p.indexed?'Giá mục tiêu cũng tăng theo lạm phát.':'Giá mục tiêu đang được giữ cố định.'}</p>
 <p class="note">Theo mục 2.6 của báo cáo SmartSave. Công thức P được mở rộng để trừ giá trị tương lai của vốn ban đầu. Đây là mô phỏng theo giả định, không phải tư vấn đầu tư hay cam kết lợi nhuận.</p>
 ${button('proof','Xem kiểm chứng mô hình','calc','secondary')}`);
}
function proof(){
 const {rows,grid}=tests(),passed=a=>a.filter(x=>x.pass).length;
 modal('Kiểm chứng mô hình',`<p>Đối chiếu trực tiếp trên trình duyệt theo mục 2.7. Bộ số minh họa dưới đây được xây dựng riêng cho phiên bản web này vì Bảng 4.8 trong báo cáo v7 chưa điền tham số gốc.</p>
 <div class="duo"><div class="choice current"><b>${passed(rows)}/${rows.length} phép thử</b>Sai lệch tiền ≤ 1 đồng</div><div class="choice current"><b>${passed(grid)}/${grid.length} tổ hợp</b>Khớp tháng đạt mục tiêu</div></div>
 <h3>Gửi đều và các tình huống</h3><p class="note">Mẫu cơ sở có 1 triệu ban đầu, gửi 750.000 ₫/tháng trong 12 tháng, mục tiêu 12 triệu. Giá trị đối chiếu tính riêng, không lặp số dư từng tháng.</p><details><summary>Tham số của từng ca thử ${icon('down')}</summary><p class="note">Gửi đều không lãi. Các ca lãi kép, lạm phát và chi bất ngờ dùng 6%/năm, lãi 0,5% mỗi tháng. Giá tăng 4%/năm ở ca lạm phát. Ca chi đột xuất trừ 1 triệu cuối tháng 4.</p><p class="note">Ca giảm thu lấy 5 triệu trừ chi 4,15 triệu mỗi tháng, giảm 20% thu nhập tháng 4 và 5. Ca tăng dần chuyển từ gửi 15% của 5 triệu sang 17% của 6 triệu từ tháng 7.</p><p class="note">Các ca biên dùng lần lượt thu và chi bằng 0, thu 4 triệu với chi 4,15 triệu, kỳ 600 tháng, mục tiêu bằng 0, lãi bằng 0, vốn đủ 12 triệu, ngừng gửi, và chi 1 triệu tháng 4 với quỹ 400.000 đồng.</p><p class="note">Ca gợi ý dùng mục tiêu 12 triệu trong 10 tháng, vốn và lãi bằng 0, thu nhập 5 triệu, chi 3,8 triệu. Từng ca thay đổi một giả định. Ca có lãi 6% dùng mẫu cơ sở.</p></details><p class="note">Đơn vị là đồng, trừ số tháng và phép kiểm tra không đạt trong 600 tháng (1 là đúng).</p>
 <div class="scroll"><table><thead><tr><th>Phép thử</th><th>Mô phỏng</th><th>Đối chiếu</th><th>Đạt</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${x.label}</td><td>${fmt(x.actual,3)}</td><td>${fmt(x.expected,3)}</td><td>${x.pass?'✓':'✗'}</td></tr>`).join('')}</tbody></table></div>
 <h3>Kiểm tra thời gian đạt mục tiêu</h3><p class="note">5 mức mục tiêu × 3 số vốn × 5 mức gửi × 5 lãi suất. Đối chiếu tháng đạt bằng công thức logarit, làm tròn lên. Khi lãi bằng 0, lấy phần còn thiếu chia khoản gửi rồi làm tròn lên.</p>
 ${button('testcsv','Tải kết quả kiểm tra CSV','file','primary')}`,true);
}
function download(name,rows){
 const csv=rows.map(row=>row.map(c=>'"'+String(c).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download=name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function help(){
 modal('Hướng dẫn SmartSave · 1.5',`<h3>Lập kế hoạch</h3><p>Chọn một hồ sơ mẫu rồi sửa số tiền, thời hạn và mức gửi. Thử mục tiêu 12 triệu trong 10 tháng, vốn và lãi bằng 0. Nếu gửi 700.000 ₫/tháng, bạn cần 18 tháng. Để kịp hạn, hãy gửi 1.200.000 ₫/tháng.</p>
 ${button('demo','Dùng ví dụ 12 triệu','laptop','secondary')}
 <p>Trong <b>Ngân sách tháng</b>, nhập thu nhập thực nhận, chi cố định (tiền trọ, học phí) và chi biến đổi (ăn uống, đi lại). Xóa hết một ô số để đưa về mức thấp nhất. Ô tiền và tỷ lệ về 0, ô tháng về 1. Bạn gõ số mới ngay sau khi xóa. Chọn <b>Lịch thu nhập</b> nếu có thu nhập thay đổi hoặc làm thêm.</p><p>Ở chế độ tự động, khoản gửi không vượt quá phần dư và mức tối thiểu cần thiết. Tự sửa khoản gửi để thử mức cố định. Chọn <b>Dùng gợi ý</b> để bật lại tự động. Mở <b>Tùy chỉnh nâng cao</b> để đặt lạm phát và quỹ khẩn cấp. T0 là thời điểm bắt đầu. Chạm vào đồ thị hoặc mở bảng để xem chi tiết.</p>
 <h3>Vì sao thời hạn từ 1 đến ${maxMonths} tháng?</h3>
 <p>Tháng 0 là thời điểm bắt đầu. Khoản gửi đầu tiên vào cuối tháng 1. Khi lãi suất bằng 0, mức gửi đều bằng phần tiền còn thiếu chia cho số tháng nên thời hạn phải lớn hơn 0. Nếu đã đủ tiền, kết quả có thể báo đạt ngay từ tháng 0.</p>
 <p>Thanh trượt ban đầu trải từ 1 đến 36 tháng. Bạn có thể gõ kỳ hạn dài hơn trực tiếp. Mô phỏng dừng ở tháng ${maxMonths} (50 năm) để giới hạn thời gian tìm kiếm khi mục tiêu chưa đạt. Đây là giới hạn kỹ thuật của công cụ.</p>
 <h3>Thử bất ngờ</h3><p>Chọn chi bất ngờ, giảm thu nhập hoặc cả hai. Mô phỏng không làm thay đổi sổ nạp, rút thực tế.</p>
 <h3>Mục tiêu của tôi</h3><p>Lưu một kế hoạch để theo dõi. Ghi từng lần nạp, rút, kể cả lãi thực nhận nếu có. Dữ liệu chỉ lưu trên trình duyệt này. Xóa dữ liệu trang hoặc dùng cửa sổ riêng tư có thể làm mất bản lưu.</p>
 <details><summary>Vì sao có các tính năng này? ${icon('down')}</summary><p>Trong 558 phản hồi của báo cáo v7, 72,8% đánh giá cao việc dùng trên điện thoại, 69,2% cần nhập nhanh, 68,6% cần biểu đồ số dư và 61,6% muốn so sánh các mức gửi. Chi ngoài dự kiến là khó khăn thường gặp nhất (31,7%). Các hồ sơ là ví dụ minh họa theo nhóm mục tiêu tại Bảng 4.5.</p><p>Nguồn số liệu là Bảng 2.3 và Chương 4. Mẫu thuận tiện chỉ phản ánh nhóm khảo sát, chưa đo tác động của SmartSave đến hành vi thực tế.</p></details>
 ${button('proof','Kiểm chứng mô hình','calc','text')}`);
}
let draft;
function periods(){
 modal('Thu nhập theo giai đoạn',`<p>Thu nhập mặc định là ${money(p.income)}/tháng. Mỗi giai đoạn thay thế mức này, cộng thêm khoản làm thêm mỗi tháng. Đặt tháng đầu bằng tháng cuối để sửa riêng một tháng.</p>
 <form id="schedule">${draft.map((o,i)=>`<div class="period"><div class="row"><b>Giai đoạn ${i+1}</b>${button('removePeriod:'+i,'Xóa','trash','text')}</div>
 <div class="duo">${field('start'+i,'Từ tháng',o.from,{unit:'',min:1,max:maxMonths})}${field('end'+i,'Đến tháng',o.to,{unit:'',min:1,max:maxMonths})}</div>
 ${field('salary'+i,'Thu nhập chính',o.income)}${field('extra'+i,'Làm thêm',o.extra)}</div>`).join('')}
 <div class="row">${button('addPeriod','Thêm giai đoạn','plus','text')}${button('applyPeriods','Áp dụng','','primary')}</div></form>`);
 $dialog.querySelectorAll('button').forEach(b=>b.type='button');
}
function readDraft(){
 draft=draft.map((o,i)=>({from:num($('#start'+i)),to:num($('#end'+i)),income:num($('#salary'+i)),extra:num($('#extra'+i))}));
}
function formatAmount(){
 const amount=$('.bigline strong');
 if(amount)amount.classList.toggle('lengthy',amount.textContent.length>13);
}
function tracker(){
 if(!goals.length){
 $('#tracker').innerHTML=`<div class="card empty">${icon('target',55)}<h2>Bắt đầu theo dõi một mục tiêu</h2><p>Lưu kế hoạch hiện tại để ghi nạp, rút và so sánh số dư thực tế với kế hoạch.</p>${button('save','Lưu kế hoạch hiện tại','save','primary')}</div>`;return}
 const g=goals[goalIndex],now=new Date(),date=new Date(g.date),months=Math.max(0,(now.getFullYear()-date.getFullYear())*12+now.getMonth()-date.getMonth()-(now.getDate()<date.getDate()?1:0));
 const bal=balance(g),m=simulate(g.p),t=Math.min(g.p.n,months),expected=m.rows[t].b,targetNow=m.rows[t].goal,ratio=targetNow?Math.min(100,100*bal/targetNow):100;
 $('#tracker').innerHTML=`<div class="layout"><section class="card form">${head('save','Đã lưu trên thiết bị')}${goals.map((x,i)=>`<button class="saved ${i===goalIndex?'selected':''}" data-do="open:${i}">${icon(x.p.icon,22)}<span><b>${esc(x.name)}</b><small>${money(balance(x))} / ${money(x.p.goal)}</small></span></button>`).join('')}</section>
 <div class="track"><section class="hero goalHero"><div class="heroTitle">${esc(g.name)}</div><div class="bigline"><strong>${money(bal)}</strong></div>
 <div class="progress"><div style="width:${ratio}%"></div></div><div>${fmt(ratio,1)}% của ${money(targetNow)}</div></section>
 <section class="card book"><div class="row">${head('calendar','Tiến độ thực tế')}${button('load','Mở kế hoạch','edit','text')}</div>
 <p>Đã qua ${months} tháng kể từ ${date.toLocaleDateString('vi-VN')}. Theo kế hoạch, số dư tháng ${t} là <b>${money(expected)}</b>. Bạn đang ${Math.abs(bal-expected)<.5?'đúng tiến độ':(bal>expected?'cao hơn ':'thấp hơn ')+money(Math.abs(bal-expected))}.</p>
 <div class="actions">${button('deposit','Nạp tiền','plus','primary')}${button('withdraw','Rút tiền','minus','secondary')}</div>
 <h3>Lịch sử giao dịch</h3>${g.tx.slice().reverse().map(x=>`<div class="entry"><div><b>${esc(x.note)|| (x.v>0?'Nạp tiền':'Rút tiền')}</b><small>${new Date(x.date).toLocaleString('vi-VN')}</small></div><b class="${x.v>0?'positive':'negative'}">${x.v>0?'+':''}${money(x.v)}</b></div>`).join('')}
 <div class="entry"><div>Số dư ban đầu</div><b>${money(g.p.initial)}</b></div>
 <p class="note">Chỉ ghi nhận giao dịch bạn nhập. Hãy thêm khoản lãi khi thực nhận. Dữ liệu chỉ có trên trình duyệt này.</p>${button('delete','Xóa mục tiêu','trash','text danger')}</section></div></div>`;
 formatAmount();
}
const balance=g=>g.tx.reduce((a,x)=>a+x.v,g.p.initial);
function go(k){if(location.hash==='#'+k)pageRender();else location.hash=k;window.scrollTo(0,0)}
const num=el=>Number(el.hasAttribute('data-money')?el.value.replace(/\D/g,''):el.value);
function validate(el){
 const v=num(el);return !el.validity.badInput&&(el.value!==''||+el.dataset.min===0)&&v>=+el.dataset.min&&v<=+el.dataset.max&&(el.step==='0.01'?Math.abs(v*100-Math.round(v*100))<1e-6:Number.isInteger(v));
}
function validAll(scope){
 for(const el of scope.querySelectorAll('input[data-min]'))if(!validate(el)){
 el.setCustomValidity('Nhập từ '+fmt(+el.dataset.min)+' đến '+fmt(+el.dataset.max)+(el.step==='0.01'?', tối đa 2 chữ số thập phân.':', dùng số nguyên.'));el.reportValidity();return false;}
 return true
}
// Zero is an actual amount, including while the field is focused.
function editMoney(el){
 const raw=el.value;
 const digits=raw.replace(/\D/g,'');
 const clean=digits.replace(/^0+(?=\d)/,'')||'0';
 if(raw===clean)return;
 const removed=digits.length-clean.length;
 const offset=i=>Math.max(0,raw.slice(0,i).replace(/\D/g,'').length-removed);
 const start=offset(el.selectionStart),end=offset(el.selectionEnd);
 el.value=clean;
 el.setSelectionRange(start,end);
}
document.addEventListener('focusin',e=>{
 if(e.target.matches('input[data-money]'))editMoney(e.target);
});
// Mark only defaults restored by deletion. A user-typed 1 must still allow 12.
const restoredMinimum=new WeakSet();
document.addEventListener('beforeinput',e=>{
 const el=e.target;
 if(e.isComposing||!e.inputType?.startsWith('insert')||!el.matches('input[data-min]'))return;
 if(el.hasAttribute('data-money')&&el.value==='0')el.setSelectionRange(0,1);
 if(restoredMinimum.has(el)&&el.value===el.dataset.min)el.select();
});
document.addEventListener('focusout',e=>{
 const el=e.target;
 if(!el.matches('input[data-min]'))return;
 if(el.hasAttribute('data-money')){
  if(validate(el)){el.value=fmt(num(el));return}
 }
 if(!el.value&&!el.validity.badInput){inputUpdate(el);return}
 if(el.closest('dialog')||validate(el))return;
 const v=el.id==='pay'&&p.mode==='auto'?latest[0].rows[1].suggested:el.id in p?p[el.id]:shock[el.id];
 el.value=el.hasAttribute('data-money')?fmt(v):v;
 el.closest('.input').classList.remove('invalid');
 el.setCustomValidity('');
 message('Đã giữ giá trị trước. Vui lòng nhập từ '+fmt(+el.dataset.min)+' đến '+fmt(+el.dataset.max)+'.');
});
function inputUpdate(el){
 restoredMinimum.delete(el);
 if(el.type==='number'&&el.hasAttribute('data-min')&&el.value===''&&!el.validity.badInput){
  el.value=el.dataset.min;
  restoredMinimum.add(el);
  if(document.activeElement===el)el.select();
 }
 if(el.hasAttribute('data-money')){
  editMoney(el);
 }
 if(el.hasAttribute('data-min')){
  el.setCustomValidity('');el.closest('.input').classList.toggle('invalid',!validate(el));
  if(!validate(el)||el.closest('dialog'))return;
  const k=el.id;const v=num(el);
  if(k==='pay'&&p.mode==='auto'){
   p.mode='fixed';$('#mode').value='fixed';
   $('label[for="pay"]').textContent='Gửi mỗi tháng';
  }
  if(k in p)p[k]=v;else if(k in shock)shock[k]=v;
  if(k==='n'){
   const slide=$('[data-range]');slide.max=Math.max(36,p.n);slide.value=v;slide.style.setProperty('--at',100*(v-1)/(slide.max-1)+'%');$('.ends span:last-child').textContent=slide.max+' tháng';
  }
  if(k==='rate'&&p.rate>p.cap){p.cap=p.rate;if($('#cap'))$('#cap').value=p.cap}
  if(k==='cap'&&p.rate>p.cap){p.rate=p.cap;$('#rate').value=p.rate}
  update();
 }
}
document.addEventListener('compositionend',e=>{
 if(e.target.matches('input[data-min]'))inputUpdate(e.target);
});
document.addEventListener('input',e=>{
 if(e.isComposing && e.target.matches('input[data-min]'))return;
 const el=e.target;
 if(el.dataset.range){$('#n').value=el.value;inputUpdate($('#n'));return}
 if(el.id==='name'){p.name=el.value;return}
 if(el.tagName==='INPUT')inputUpdate(el);
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='preset'){p=newPlan(+el.value);shock.from=Math.min(3,p.n);pageRender();message('Đã áp dụng hồ sơ minh họa. Bạn có thể sửa từng thông số.')}
 if(el.id==='mode'){
  if(p.mode==='auto'&&el.value==='fixed')p.pay=latest[0].rows[1].suggested;
  p.mode=el.value;$('#settings').innerHTML=planForm($('#more').open);update();$('#mode').focus({preventScroll:true});
 }
 if(el.id==='kind'){shock.kind=el.value;pageRender()}
 if(el.id==='spread'){spread=+el.value;update()}
 if(el.id==='indexed'){p.indexed=el.checked;update()}
 if(el.id==='use'){shock.use=el.checked;update()}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b)return;e.preventDefault();
 const [act,arg]=b.dataset.do.split(':');
 if(!b.closest('dialog')&&$('#settings')&&!['reset','help','proof','close'].includes(act)&&!validAll($('.layout')))return;
 const g=goals[goalIndex];
 switch(act){
 case 'close':$dialog.close();break;
 case 'help':help();break;
 case 'proof':proof();break;
 case 'demo':$dialog.close();p=preset(5);p.name='Mua laptop';p.spend=1800000;go('plan');break;
 case 'formula':formula();break;
 case 'budgetHelp':if(page!=='plan')go('plan');setTimeout(()=>$('#budget')?.scrollIntoView({block:'center',behavior:'smooth'}),90);break;
 case 'auto':p.mode='auto';$('#settings').innerHTML=planForm($('#more').open);update();message('Đã áp dụng mức gửi tự động theo ngân sách.');break;
 case 'editplan':go('plan');break;
 case 'reset':
 if(page==='plan'){p=newPlan();spread=20}
 shock={kind:'expense',from:Math.min(3,p.n),length:1,drop:30,cost:1500000,use:true};
 chartType='chart';real=false;pageRender();message('Đã đặt lại thông số. Các mục tiêu đã lưu vẫn được giữ.');break;
 case 'chart':case 'table':chartType=act;update();break;
 case 'real':real=!real;update();break;
 case 'raise':p.mode='fixed';p.pay=minimumPayment(p);pageRender();break;
 case 'lower':p.goal=Math.floor(latest[0].end.b/(p.indexed?inflate(p,p.n):1));pageRender();break;
 case 'extend':p.n=latest[0].hit;pageRender();break;
 case 'choose':p.mode='fixed';p.pay=+arg;pageRender();break;
 case 'periods':draft=structuredClone(p.periods);if(!draft.length)draft.push({from:1,to:1,income:p.income,extra:0});periods();break;
 case 'removePeriod':readDraft();draft.splice(+arg,1);periods();break;
 case 'addPeriod':if(!validAll($dialog))return;readDraft();{const t=Math.min(maxMonths,1+Math.max(0,...draft.map(o=>o.to)));draft.push({from:t,to:t,income:p.income,extra:0})}periods();$dialog.scrollTop=$dialog.scrollHeight;break;
 case 'applyPeriods':if(!validAll($dialog))return;readDraft();for(const [i,o] of draft.entries())if(o.from>o.to||draft.some((other,j)=>i!==j&&o.from<=other.to&&o.to>=other.from)){
 const el=$('#start'+i);el.setCustomValidity('Tháng đầu phải trước hoặc bằng tháng cuối. Các giai đoạn không được trùng tháng.');el.reportValidity();el.setCustomValidity('');return}
 p.periods=draft;$dialog.close();$('#settings').innerHTML=planForm($('#more').open);$('#budget').outerHTML=budgetForm();update();break;
 case 'save':modal('Lưu kế hoạch',labelText('saveName','Tên mục tiêu',p.name)+`<p>Mục tiêu ${money(p.goal)} trong ${p.n} tháng. Số dư ban đầu ${money(p.initial)}.</p><p class="note">Kế hoạch chỉ lưu trên trình duyệt này. Bạn có thể ghi nạp, rút trong Mục tiêu của tôi.</p>`+button('saved','Lưu mục tiêu','save','primary'));break;
 case 'saved':{const name=$('#saveName').value.trim();if(!name){$('#saveName').focus();return}
 if(!persist([{name,p:structuredClone(p),date:Date.now(),tx:[]},...goals]))return;
 goalIndex=0;$dialog.close();go('goals');break}
 case 'open':goalIndex=+arg;tracker();break;
 case 'load':p=structuredClone(g.p);go('plan');break;
 case 'deposit':case 'withdraw':{
 const out=act==='withdraw';if(out&&!balance(g)){message('Mục tiêu chưa có số dư để rút.');break}
 modal(out?'Rút tiền':'Nạp tiền',field('tx','Số tiền',0,{min:0,max:out?balance(g):1e12})+labelText('memo','Ghi chú (tùy chọn)','')+'<p class="note">Số dư hiện tại '+money(balance(g))+'</p>'+button('record:'+(out?-1:1),'Xác nhận','','primary'));$('#tx').select();break}
 case 'record':if(!validAll($dialog))return;if(!num($('#tx'))){$dialog.close();message('Số tiền bằng 0 nên không ghi giao dịch.');return}{const list=structuredClone(goals);list[goalIndex].tx.push({date:Date.now(),note:$('#memo').value.trim(),v:+arg*num($('#tx'))});if(!persist(list))return;$dialog.close();tracker();break}
 case 'delete':modal('Xóa mục tiêu?',`<p>Bạn sẽ xóa “${esc(g.name)}” và toàn bộ lịch sử nạp, rút trên thiết bị này.</p><div class="actions">${button('close','Hủy')}${button('confirmed','Xóa mục tiêu','trash','primary')}</div>`);break;
 case 'confirmed':if(!persist(goals.filter((_,i)=>i!==goalIndex)))return;goalIndex=0;$dialog.close();tracker();break;
 case 'export':download('SmartSave-lich-theo-thang',[['Tháng','Thu nhập','Gửi ròng','Lãi','Số dư','Sức mua','Mục tiêu','Quỹ còn','Số dư cơ sở','Chi cố định','Chi biến đổi','Còn sau chi','Gợi ý gửi'],...latest[0].rows.slice(0,p.n+1).map(r=>[r.t,r.income,r.net,r.interest,r.b,r.real,r.goal,r.fund,latest[1]?.rows[r.t].b??r.b,r.t?p.rent:0,r.t?p.spend:0,r.available??0,r.suggested??0].map(Math.round))]);break;
 case 'testcsv':{const {rows,grid}=tests();download('SmartSave-kiem-chung',[['Ca thử','Mô phỏng','Đối chiếu','Sai lệch','Đơn vị','Đạt'],...rows.map(x=>[x.label,x.actual,x.expected,x.diff,x.unit,x.pass]),[],['Mục tiêu','Vốn','Khoản gửi','Lãi năm %','Tháng mô phỏng','Tháng đối chiếu','Đạt'],...grid.map(x=>Object.values(x))]);break}
 }
});
window.addEventListener('hashchange',()=>{$dialog.close();pageRender();window.scrollTo(0,0)});
pageRender();
