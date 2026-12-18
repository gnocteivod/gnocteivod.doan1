'use strict';
const maxMonths=600;
function preset(i=0) {
  const [name,icon,goal,n,initial,pay]=[
    ['Mua laptop','laptop',12000000,12,2000000,850000],
    ['Đóng học phí','school',6000000,6,1000000,750000],
    ['Đi du lịch','plane',4500000,6,500000,700000],
    ['Quỹ khẩn cấp','shield',3000000,3,0,750000],
    ['Sau tốt nghiệp','case',24000000,24,1500000,900000],
    ['Mục tiêu riêng','target',12000000,10,0,700000]
  ][i];
  return {i,name,icon,goal,n,initial,pay,interest:i===0?5:0,inflation:0,indexed:false,mode:'fixed',income:5000000,rent:2000000,spend:2150000,rate:15,step:2,cap:30,reserve:0,periods:[]};
}
const monthly=p=>p.interest/1200;
const inflate=(p,t)=>Math.pow(1+p.inflation/100,t/12);
const target=(p,t)=>p.goal*(p.indexed?inflate(p,t):1);
function required(p) {
  const r=monthly(p), f=r?Math.expm1(p.n*Math.log1p(r)):0;
  const val=r?(target(p,p.n)-p.initial*(1+f))*r/f:(target(p,p.n)-p.initial)/p.n;
  return Math.max(0,val);
}
function incomeAt(p,t) {
  const row=p.periods.find(o=>o.from<=t&&o.to>=t);
  return row?row.income+row.extra:p.income;
}
// The deadline determines the minimum. Cash flow limits what can actually be set aside.
function minimumPayment(p){
  return Math.max(0, Math.ceil(required(p)-1e-7));
}
function allowance(p,income,minimum){
  const left=income-p.rent-p.spend;
  return {left, suggested:Math.min(minimum,Math.max(0,left))};
}
function simulate(p,shock=null,delta=0) {
  const r=monthly(p), minimum=minimumPayment(p);
  let b=p.initial, fund=p.reserve, rate=p.rate, prev=p.income, hit=b>=p.goal?0:null, over=0,short=0,negative=0;
  const rows=[{t:0,b,fund,goal:p.goal,real:b,interest:0,net:0,draw:0,income:0,cost:0}];
  for(let t=1;t<=maxMonths;t++) {
    const base=incomeAt(p,t);
    const active=shock&&t>=shock.from&&t<shock.from+shock.length;
    const reduction=active&&shock.kind!=='expense'?base*shock.drop/100:0;
    const cost=shock&&t===shock.from&&shock.kind!=='income'?shock.cost:0;
    const draw=shock&&shock.use?Math.min(fund,cost):0;
    fund-=draw;
    const income=base-reduction;
    if(p.mode==='step'&&income>prev)rate=Math.min(rate+p.step,p.cap);
    prev=income;
    const {left:available,suggested}=allowance(p,income,minimum);
    let planned=p.mode==='auto'?suggested:p.mode==='fixed'?p.pay-reduction:p.mode==='budget'?available:income*rate/100;
    planned+=delta;
    const net=planned-cost+draw, interest=Math.max(b,0)*r;
    b+=interest+net;
    const goal=target(p,t);
    if(t<=p.n){
      if(available-cost+draw<0)over++;
      if(planned>available+0.000001)short++;
      if(b<0)negative++;
    }
    rows.push({t,b,goal,real:b/inflate(p,t),income,interest,draw,cost,net,fund,rate,available,suggested});
    if(hit===null&&b>=goal-1e-6)hit=t;
    if(t>=p.n&&hit!==null)break;
  }
  const end=rows[p.n], gap=Math.max(0,end.goal-end.b);
  return {rows,hit,end,gap,ok:gap<1e-6,over,short,negative};
}
function tests(){
  const rows=[];
  function check(label,actual,expected,unit='đ'){
    const diff=Math.abs(actual-expected);
    rows.push({label,actual,expected,unit,diff,pass:Number.isFinite(diff)&&diff<=(unit==='đ'?1:0)});
  }
  const p={...preset(5),goal:12000000,n:12,pay:750000,initial:1000000};
  let m=simulate(p);
  check('Gửi đều · số dư',m.end.b,10000000);
  check('Gửi đều · số tháng',m.hit,15,'tháng');
  const q={...p,interest:6}, r=0.005, fv=t=>1e6*(1+r)**t+750000*((1+r)**t-1)/r;
  check('Lãi kép · tháng 6',simulate(q).rows[6].b,fv(6));
  check('Lãi kép · tháng 12',simulate(q).end.b,fv(12));
  const a={...q,inflation:4,indexed:true};
  check('Lạm phát · sức mua',simulate(a).end.real,fv(12)/1.04);
  check('Lạm phát · mục tiêu',simulate(a).end.goal,12e6*1.04);
  const shock={from:4,kind:'expense',cost:1e6,drop:20,length:2,use:true};
  check('Chi đột xuất · tháng 4',simulate(q,shock).rows[4].b,fv(4)-1e6);
  check('Chi đột xuất · tháng 12',simulate(q,shock).end.b,fv(12)-1e6*1.005**8);
  const h=simulate({...p,mode:'budget'},{...shock,kind:'income'});
  check('Giảm thu · tháng 4',h.rows[4].net,-150000);
  check('Giảm thu · tháng 12',h.end.b,1e6+850000*12-2e6);
  const g=simulate({...p,mode:'step',periods:[{from:7,to:12,income:6000000,extra:0}]});
  check('Tăng dần · tháng 7',g.rows[7].net,1020000);
  check('Tăng dần · tháng 12',g.end.b,1e6+6*750000+6*1020000);
  check('Thu bằng 0',simulate({...p,mode:'budget',income:0,rent:0,spend:0}).end.b,1e6);
  check('Chi vượt thu',simulate({...p,mode:'budget',income:4e6}).end.b,-800000);
  check('Kỳ dài · 600 tháng',simulate({...p,n:600}).end.b,451e6);
  check('Mục tiêu bằng 0',simulate({...p,goal:0}).hit,0,'tháng');
  check('Lãi bằng 0',required(p),11e6/12);
  check('Đã đủ vốn',required({...p,initial:12e6}),0);
  check('Không gửi thêm',simulate({...p,pay:0}).hit===null?1:0,1,'đúng');
  check('Dùng quỹ riêng',simulate({...p,reserve:4e5},shock).end.b,9400000);
  const demo={...preset(5),mode:'auto',income:5e6,rent:2e6,spend:18e5};
  check('Gợi ý · 12 triệu trong 10 tháng',minimumPayment(demo),1200000);
  check('Gợi ý · gửi vừa đủ khi dư tiền',simulate({...demo,income:7e6}).rows[1].net,1200000);
  check('Gợi ý · trừ hai khoản chi',simulate({...demo,income:45e5}).end.b,7e6);
  check('Gợi ý · lùi hạn khi thiếu ngân sách',simulate({...demo,rent:25e5}).hit,18,'tháng');
  check('Gợi ý · không gửi khi chi vượt thu',simulate({...demo,spend:4e6}).rows[1].net,0);
  check('Gợi ý · đã đủ tiền',simulate({...demo,initial:12e6}).rows[1].net,0);
  check('Gợi ý · làm tròn lên',minimumPayment({...demo,n:7}),1714286);
  check('Gợi ý · lương giảm trong hai tháng',simulate({...demo,periods:[{from:2,to:3,income:4e6,extra:1e5}]}).end.b,10200000);
  check('Gợi ý · mất 20% thu nhập tháng 4 và 5',simulate(demo,{...shock,kind:'income'}).end.b,1e7);
  check('Gợi ý · lãi 6% một năm',minimumPayment(q),Math.ceil((12e6-1e6*1.005**12)*.005/(1.005**12-1)));
  const grid=[];
  for(const goal of [3e6,5e6,8e6,12e6,20e6])for(const initial of [0,5e5,2e6])for(const pay of [2e5,5e5,7e5,1e6,15e5])for(const interest of [0,2,4,6,8]){
    const r=interest/1200, expected=Math.ceil((r?Math.log((goal*r+pay)/(initial*r+pay))/Math.log(1+r):(goal-initial)/pay)-1e-9);
    const actual=simulate({...p,goal,initial,pay,interest}).hit;
    grid.push({goal,initial,pay,interest,actual,expected,pass:actual===expected});
  }
  return {rows,grid};
}
