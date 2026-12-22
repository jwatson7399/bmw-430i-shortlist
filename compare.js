/* Monthly cost bars and head to head, for the BMW 430i shortlist page.
   Load it after the page's main script: <script src="compare.js"></script>
   It reads the cars the page loaded from cars.json, so new cars appear on their own.
   Optional fields a car may carry: inService ("2026-02"), blackTrim ("Yes" / "No"), alert ("text"). */
(function(){
'use strict';
if(window.__cmpLoaded)return;window.__cmpLoaded=true;
/* cars.json loads after the page does, so wait until the cards are drawn */
var tries=0;
(function wait(){
  if(window.__data&&window.__data.length&&document.querySelector('#track .slide'))start(window.__data);
  else if(++tries<400)setTimeout(wait,50);
})();
function start(CARS){

/* Baseline: a new car to measure the shortlist against. It has a bar and a head to head, but no card.
   Price is a 2027 430i xDrive Gran Coupe built on BMW's site ($59,700).
   Out the door uses the page's method: plus an $800 doc fee, 6.625% tax, 0.4% luxury surcharge and about $200. */
var BASE={id:'new-430i',source:'new',status:'clean',year:2027,title:'New 2027 BMW 430i xDrive Gran Coupe',dealer:'Any BMW dealer',location:'New, ordered or in stock',distance:'Your choice of dealer',
  miles:0,mpg:29,ext:'Black Sapphire',int:'Your choice of',asking:59700,otd:64950,inService:'2027-02',blackTrim:'Yes',mSport:'Yes',harmanKardon:'Not listed',
  packages:[],history:['No accidents, new car','No previous owners','Never used'],
  flags:['Baseline only. The price is a $59,700 build on the BMW site, not a quote. It assumes the build includes M Sport and black trim. New cars often qualify for a lower BMW loan rate than the one used here.'],photos:[]};
CARS=CARS.concat([BASE]);

var POS={};
/* Facts the listings leave out. Trim color was read from the listing photos. A field on the car itself wins over this list. */
var EXTRA={
  'tulley-2025':{inService:'2025-04',blackTrim:'No',hud:'Yes'},
  'wideworld-2024':{inService:'2024-04',blackTrim:'Yes'},
  'turnersville-2026':{inService:'2026-02',blackTrim:'Yes'},
  'reading-2026':{blackTrim:'No',color:'Skyscraper Grey'},
  'passport-2024':{blackTrim:'No'},
  'brooklyn-2024':{blackTrim:'No'},
  'atlanticcity-2024':{blackTrim:'No'},
  'tenafly-2024':{blackTrim:'No'},
  'allentown-2026':{blackTrim:'No'}
};
/* CarEdge averages for the 4 Series Coupe by year of age: chance of a major repair, and yearly maintenance plus repairs. */
var RISK=[.0436,.0717,.0811,.1437,.2061,.2329,.2499,.3297,.3573,.4408,.6611,.8224];
var CARE=[599,696,883,1132,1371,1801,1997,2091,2178,2261,2417,2638];
var START=[2027,2];                      /* planned purchase month */
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var DEF={down:10000,apr:6.89,term:60,miles:10000,gas:3.9,ins:380};
var LIM={down:[0,60000],apr:[0,25],term:[12,84],miles:[1000,40000],gas:[1,12],ins:[0,2000]};
var KEY='bmw430i.compare.v1';
var S={set:Object.assign({},DEF),a:null,b:null,mode:'open',shut:false};
try{var sv=JSON.parse(localStorage.getItem(KEY)||'{}');
  Object.keys(DEF).forEach(function(k){var n=sv.set&&Number(sv.set[k]);if(isFinite(n)&&n>=LIM[k][0]&&n<=LIM[k][1])S.set[k]=n;});
  if(find(sv.a))S.a=sv.a;if(find(sv.b)&&sv.b!==sv.a)S.b=sv.b;S.shut=!!sv.shut;}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify({set:S.set,a:S.a,b:S.b,shut:S.shut}));}catch(e){}}

function find(id){for(var i=0;i<CARS.length;i++)if(CARS[i].id===id)return CARS[i];return null;}
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function usd(n){return '$'+Math.round(n).toLocaleString('en-US');}
function num(n){return Math.round(n).toLocaleString('en-US');}
function ex(c,k){return c[k]!=null&&c[k]!=='Not listed'?c[k]:((EXTRA[c.id]||{})[k]!=null?EXTRA[c.id][k]:c[k]);}
function place(c){return String(c.location||'').split(',')[0].replace(/^Delivered.*/,'')||String(c.dealer||'').split(' ')[0];}
function shortName(c){return c===BASE?'New 430i':c.source==='carvana'?'Carvana '+c.year:({'Marlow Heights':'Passport','Spring Valley':'Wide World','Egg Harbor Township':'Atlantic City','Huntington Station':'Huntington','Saint James':'Smithtown','Manchester':'Tulley'}[place(c)]||place(c))+' '+c.year;}
function when(m){var k=START[1]-1+Math.round(m);return MON[((k%12)+12)%12]+' '+(START[0]+Math.floor(k/12));}

/* ---------- the numbers ---------- */
function calc(c){
  var s=S.set,otd=c.otd||(c.otdLow+c.otdHigh)/2,loan=Math.max(0,otd-s.down),r=s.apr/1200,n=s.term;
  var pay=loan?(r?loan*r/(1-Math.pow(1+r,-n)):loan/n):0;
  var known=ex(c,'inService'),p=(known||c.year+'-06').split('-');
  var age=Math.max(0,(START[0]-p[0])*12+(START[1]-p[1]));         /* months in service at purchase */
  var left4=48-age,left50=(50000-c.miles)/(s.miles/12);
  var fac=Math.max(0,Math.min(left4,left50)),cpo=c.source==='cpo'?12:0,cov=fac+cpo;
  var care=0,bare=0,ok=1,m,y;
  for(m=0;m<n;m++){y=Math.min(RISK.length-1,Math.floor((age+m)/12));care+=CARE[y]/12;
    var part=Math.max(0,Math.min(1,m+1-cov));
    if(part){bare+=CARE[y]/12*part;ok*=Math.pow(1-RISK[y],part/12);}}
  var mpg=c.mpg||(c.year>=2025?29:27),fuel=s.miles/mpg*s.gas/12,up=care/n;
  return {otd:otd,loan:loan,pay:pay,ins:s.ins,fuel:fuel,up:up,all:pay+s.ins+fuel+up,interest:pay*n-loan,
    paid:pay*n+Math.min(s.down,otd),fac:fac,cpo:cpo,cov:cov,gap:Math.max(0,n-cov),risk:1-ok,bare:bare,byMiles:left50<left4,
    known:!!known,endMiles:c.miles+s.miles*n/12,plan:Math.max(0,Math.min(36-age,(36000-c.miles)/(s.miles/12)))};
}
var PARTS=[['pay','Loan','#5aa9ff'],['ins','Insurance','#b18cff'],['fuel','Fuel','#f6b73c'],['up','Upkeep','#43d19e']];

/* ---------- features ---------- */
function has(c,re){return re.test((c.packages||[]).filter(function(x){return !/^no |not listed|unconfirmed|\(not /i.test(x);}).join(' | ')+' | '+c.title);}
function trim(c){var t=ex(c,'blackTrim');return t||(has(c,/shadowline/i)?'Yes':'Not listed');}
function yn(b){return b?'Yes':'Not listed';}
var FEAT=[
  ['Factory black trim',trim],
  ['M Sport package',function(c){return ex(c,'mSport')||'Not listed';}],
  ['Harman Kardon sound',function(c){return /^no/i.test(c.harmanKardon||'')?'No':has(c,/hi-?fi/i)&&c.harmanKardon!=='Yes'?'No':c.harmanKardon||'Not listed';}],
  ['Head-up display',function(c){return ex(c,'hud')||yn(has(c,/head-up|\bHUD\b/i));}],
  ['Premium Package',function(c){return yn(has(c,/premium package/i));}],
  ['Driving Assistance',function(c){return yn(has(c,/driving assistance/i));}],
  ['Parking Assistance',function(c){return yn(has(c,/parking assistance/i));}],
  ['Heated steering wheel',function(c){return yn(has(c,/heated steering/i));}],
  ['Newer front-end refresh (2025 on)',function(c){return c.year>=2025?'Yes':'No';}]
];
function color(c){return ex(c,'color')||c.ext;}
function fit(c){
  var k=color(c)||'',bl=/black/i.test(k),sk=/skyscraper/i.test(k),t=trim(c),r=t==='Yes'?(bl?1:sk?2:0):(sk?3:bl?4:0);
  if(!r)return {n:9,t:'Outside the four color choices'};
  return {n:r+(c.year<2025?4:0),t:['Black, black trim','Skyscraper Grey, black trim','Skyscraper Grey, standard trim','Black, '+(t==='No'?'standard trim':'trim not confirmed')][r-1]+' (choice '+r+' of 4)'+(c.year<2025?', but older than 2025':'')};
}

/* ---------- styles ---------- */
var st=document.createElement('style');
st.textContent=
'.mc{flex:none;margin:0 14px 8px;background:var(--panel);border:1px solid var(--line);border-radius:16px;overflow:hidden}'+
'.mch{display:flex;align-items:center;gap:8px;padding:8px 8px 6px 12px}'+
'.mch h2{font-size:14px;flex:1;min-width:0;line-height:1.25}.mch h2 span{display:block;font-size:12px;font-weight:500;color:var(--mut)}'+
'.mcb{flex:none;border:1px solid var(--line);background:var(--panel2);border-radius:10px;min-height:36px;padding:0 11px;font-size:13px;font-weight:600}'+
'.mc .seg button{padding:5px 10px;min-height:34px}'+
'.mcs{display:flex;gap:2px;overflow-x:auto;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;padding:0 8px 6px;scrollbar-width:thin;scrollbar-color:var(--line) transparent;cursor:grab}'+
'.mcs.drag{cursor:grabbing;user-select:none}'+
'.mcc{flex:1 0 78px;max-width:120px;border:1px solid transparent;background:transparent;border-radius:12px;padding:4px 2px 5px;display:flex;flex-direction:column;align-items:center}'+
'.mcc.base{position:sticky;left:0;z-index:1;background:var(--panel);border-radius:0;border-right:1px solid var(--line);margin-right:4px}.mcc.base .stk{outline:1px dashed var(--mut);outline-offset:2px}.mcc.base .mcv{margin-bottom:6px}'+
'.mcc.now{background:var(--panel2)}.mcc.pick{border-color:var(--gold);background:#2a2412}'+
'.mcc:focus-visible,.mcb:focus-visible,.h2h select:focus-visible,.mcf input:focus-visible{outline:2px solid var(--acc);outline-offset:-2px}'+
'.mcp{height:112px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;width:100%;border-bottom:1px solid var(--line)}'+
'.mcv{font-size:13px;font-weight:800;margin-bottom:3px}'+
'.stk{display:flex;flex-direction:column-reverse;width:36px;border-radius:5px 5px 0 0;overflow:hidden}.stk i{display:block}'+
'.mcn{font-size:12px;line-height:1.2;margin-top:5px;font-weight:600;color:var(--mut);text-align:center}.mcc.now .mcn,.mcc.pick .mcn{color:var(--tx)}'+
'.key{display:flex;flex-wrap:wrap;gap:3px 12px;font-size:12px;color:var(--mut);padding:0 12px 8px;align-items:center}.key i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px}'+
'.key button{border:0;background:transparent;color:var(--acc);font-size:12px;font-weight:700;padding:4px 0;margin-left:auto}'+
'.mc.shut .mcs,.mc.shut .key,.mc.shut .seg{display:none}.mc.shut .mch{padding-bottom:8px}'+
'.h2h{position:absolute;inset:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 14px 28px}'+
'.h2h>div{max-width:760px;margin:0 auto}'+
'.vs{position:sticky;top:0;z-index:3;background:var(--bg);display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:2px 0 8px}'+
'.vs>div{min-width:0}.vs select{width:100%;min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--panel2);color:var(--tx);font-family:inherit;font-size:16px;font-weight:700;padding:0 8px}'+
'.vp{display:grid;grid-template-columns:1fr 1fr;gap:10px}.vpc{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--panel);min-width:0}.vpc>button{flex:1;display:flex;flex-direction:column;align-items:stretch;padding:0;border:0;background:none;text-align:left;min-width:0}'+
'.hg{position:relative}.hgt{display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;background:#0a0e13}.hgt::-webkit-scrollbar{display:none}.hgt:focus-visible{outline:2px solid var(--blue,#5aa9ff);outline-offset:-2px}'+
'.hgt{width:100%;aspect-ratio:3/2}.hgs{flex:0 0 100%;width:100%;height:100%;overflow:hidden;scroll-snap-align:center;scroll-snap-stop:always;cursor:zoom-in}.vp .hgs img{display:block;width:100%;height:100%;aspect-ratio:auto;object-fit:cover}'+
'.vp .hgc{position:absolute;left:8px;top:8px;padding:3px 8px;border-radius:99px;background:rgba(5,8,11,.72);color:#fff;font-size:12px;font-weight:700;pointer-events:none}'+
'.hgn{position:absolute;top:50%;transform:translateY(-50%);width:36px;height:48px;border:0;background:rgba(5,8,11,.55);color:#fff;font-size:26px;line-height:1;display:flex;align-items:center;justify-content:center;padding:0 0 4px}.hgn.l{left:0;border-radius:0 10px 10px 0}.hgn.r{right:0;border-radius:10px 0 0 10px}'+
'.vp img,.vp .np{display:flex;align-items:center;justify-content:center;width:100%;aspect-ratio:3/2;object-fit:cover;background:#0a0e13;color:var(--mut);font-size:13px}'+
'.vp span{display:block;padding:8px 10px;font-size:13px;line-height:1.35;color:var(--mut)}.vp b{color:var(--tx);display:block;font-size:14px}'+
'.say{margin:14px 0 0;font-size:18px;line-height:1.35;font-weight:700;text-wrap:balance}.say small{display:block;font-size:14px;font-weight:500;color:var(--mut);margin-top:4px;line-height:1.45}'+
'.hs{margin-top:22px}.hs h3{font-size:16px;margin-bottom:8px}.hs .fine{line-height:1.5}'+
'.duo{display:grid;grid-template-columns:1fr 1fr;gap:10px;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 8px 0;border-bottom-left-radius:0;border-bottom-right-radius:0}'+
'.duo>div{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:236px}.duo .mcv{font-size:20px}.duo .stk{width:min(84px,60%)}'+
'.duo .stk i{font-size:12px;line-height:1;font-weight:700;font-style:normal;color:#0b1420;display:flex;align-items:center;justify-content:center}'+
'.duo+.key{background:var(--panel);border:1px solid var(--line);border-top:0;border-radius:0 0 14px 14px;padding-top:10px;margin-bottom:10px}'+
'.rw{display:grid;grid-template-columns:1fr 1fr;gap:0 10px;padding:8px 0;border-bottom:1px solid var(--line)}'+
'.rw em{grid-column:1/-1;font-style:normal;font-size:13px;color:var(--mut);margin-bottom:3px}.rw>div{font-weight:650;font-size:15px;line-height:1.35;overflow-wrap:anywhere;min-width:0}'+
'.rw>div.win{color:var(--ok)}.rw>div.win>b:after{content:" \\2713"}.rw b{font-weight:inherit}.rw>div.dim{color:var(--mut);font-weight:500}.rw small{display:block;font-weight:500;font-size:12.5px;color:var(--mut)}'+
'.cvr{margin-bottom:12px}.cvr p{font-size:14px;font-weight:650;margin-bottom:4px}.cvr p span{color:var(--mut);font-weight:500}'+
'.cvb{display:flex;height:26px;border-radius:7px;overflow:hidden;background:var(--panel2)}.cvb i{display:block}.cvb .g{background:repeating-linear-gradient(135deg,#6b2b33,#6b2b33 6px,#4a2026 6px,#4a2026 12px)}'+
'.h2h .callout{margin-top:8px}'+
'.mcf{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}.mcf label{font-size:13px;color:var(--mut)}.mcf input{width:100%;min-height:44px;margin-top:4px;border-radius:10px;border:1px solid var(--line);background:#0b1016;color:var(--tx);font-size:16px;padding:0 10px}'+
'#mcSheet>div{max-height:92vh;overflow:auto}'+
'@media (max-width:480px){.titlerow{gap:6px}.titlerow>div:first-child{flex:1;min-width:0}.titlerow h1{font-size:16px;white-space:nowrap}.titlerow .seg button{padding:7px 7px}.mch{gap:6px}.mc .seg button{padding:5px 8px}}'+
'@media (min-width:760px) and (min-height:900px){.mcp{height:150px}.stk{width:44px}}';
document.head.appendChild(st);

/* ---------- chart ---------- */
var box=document.createElement('section');box.className='mc';box.setAttribute('aria-label','Monthly cost by car');
box.innerHTML='<div class="mch"><h2>Monthly cost<span id="mcHint"></span></h2><div class="seg" role="group" aria-label="What tapping a bar does"><button type="button" id="mcOpen">Open car</button><button type="button" id="mcTwo">Compare two</button></div><button type="button" class="mcb" id="mcShut"></button></div><div class="mcs" id="mcStrip"></div><div class="key" id="mcKey"></div>';
var main=document.querySelector('main.stage-wrap');main.parentNode.insertBefore(box,main);
var h2h=document.createElement('div');h2h.className='h2h';h2h.id='h2h';h2h.hidden=true;main.appendChild(h2h);
var vBtn=document.createElement('button');vBtn.type='button';vBtn.id='vCmp';vBtn.textContent='Compare';$('vList').parentNode.appendChild(vBtn);
var sheet=document.createElement('div');sheet.className='cbox';sheet.id='mcSheet';sheet.hidden=true;document.body.appendChild(sheet);

function keyHTML(btn){return PARTS.map(function(p){return '<span><i style="background:'+p[2]+'"></i>'+p[1]+'</span>';}).join('')+(btn?'<button type="button" data-mc="sheet">Assumptions</button>':'');}
function stack(t,h,labels){return '<div class="stk">'+PARTS.map(function(p){var x=t[p[0]]*h;return '<i style="height:'+x.toFixed(1)+'px;background:'+p[2]+'">'+(labels&&x>14?usd(t[p[0]]):'')+'</i>';}).join('')+'</div>';}
function passed(){try{return JSON.parse(localStorage.getItem('bmw430i.shortlist.v1')||'{}').passed||{};}catch(e){return {};}}
function nowId(){var n=parseInt($('count').textContent,10),s=document.querySelectorAll('#track .slide');return s[n-1]?s[n-1].getAttribute('data-id'):null;}

function draw(){
  var out=passed(),rows=CARS.filter(function(c){return !out[c.id];}).map(function(c){return {c:c,t:calc(c)};}).sort(function(x,y){return (y.c===BASE)-(x.c===BASE)||x.t.all-y.t.all;});
  var max=Math.max.apply(null,rows.map(function(r){return r.t.all;}).concat(1));
  var H=(matchMedia('(min-width:760px) and (min-height:900px)').matches?150:112)-22,strip=$('mcStrip'),keep=strip.scrollLeft;
  strip.innerHTML=rows.map(function(r){var pick=(S.mode==='two'||comparing)&&(S.a===r.c.id||S.b===r.c.id);
    return '<button type="button" class="mcc'+(r.c===BASE?' base':'')+(pick?' pick':'')+'" data-car="'+esc(r.c.id)+'" aria-label="'+esc(shortName(r.c)+', about '+usd(r.t.all)+' a month')+'"'+(S.mode==='two'?' aria-pressed="'+pick+'"':'')+'><div class="mcp"><div class="mcv">'+usd(r.t.all)+'</div>'+stack(r.t,H/max)+'</div><div class="mcn">'+esc(shortName(r.c))+'</div></button>';}).join('');
  strip.scrollLeft=keep;
  $('mcKey').innerHTML=keyHTML(true);
  box.classList.toggle('shut',S.shut);
  $('mcShut').textContent=S.shut?'Show chart':'\u2303';$('mcShut').setAttribute('aria-expanded',!S.shut);$('mcShut').setAttribute('aria-label',S.shut?'Show chart':'Hide chart');
  $('mcOpen').classList.toggle('on',S.mode==='open');$('mcTwo').classList.toggle('on',S.mode==='two');
  $('mcHint').textContent=S.shut?'Estimates, lowest to highest':S.mode==='open'?'Tap a bar to open that car':S.a&&!S.b?shortName(find(S.a))+' picked. Tap one more.':'Tap two bars to compare';
  mark(false);
}
var last=null;
function mark(move){
  var id=comparing?null:nowId();
  Array.prototype.forEach.call($('mcStrip').children,function(b){var on=b.getAttribute('data-car')===id;b.classList.toggle('now',on);
    if(on&&move&&id!==last){var s=$('mcStrip');s.scrollTo({left:b.offsetLeft-s.offsetLeft-(s.clientWidth-b.offsetWidth)/2,behavior:'smooth'});}});
  last=id;
}
function small(){return window.innerHeight<900&&window.innerWidth<760;}
function openCar(id){
  if(id===BASE.id){S.a=nowId()||S.a;S.b=id;if(!S.a||S.a===id)S.a=null;enter();return;}
  leave();
  function at(){var s=document.querySelectorAll('#track .slide');for(var i=0;i<s.length;i++)if(s[i].getAttribute('data-id')===id)return i;return -1;}
  var i=at(),p;
  if(i<0){p=document.querySelector('.pill[data-f="'+(passed()[id]?'passed':'all')+'"]');if(p)p.click();i=at();}
  var row=document.querySelectorAll('#list .row')[i];if(!row)return;
  if(small()){S.shut=true;save();draw();}
  row.click();
  var sc=document.querySelectorAll('#track .slide .scroll')[i];if(sc)sc.scrollTop=0;
}

/* ---------- head to head ---------- */
var comparing=false;
function enter(){
  if(!S.a&&!S.b)S.b=BASE.id;
  if(!S.a||!S.b){var out=passed(),l=CARS.filter(function(c){return !out[c.id]&&c!==BASE;}).sort(function(x,y){return fit(x).n-fit(y).n;});if(l.length<2)l=CARS;
    if(!S.a)S.a=(l[0].id===S.b?l[1]:l[0]).id;if(!S.b)S.b=(l[0].id===S.a?l[1]:l[0]).id;}
  comparing=true;S.mode='two';if(small())S.shut=true;save();
  $('track').hidden=true;$('list').hidden=true;$('bar').hidden=true;h2h.hidden=false;
  $('vCard').classList.remove('on');$('vList').classList.remove('on');vBtn.classList.add('on');
  h2h.scrollTop=0;duel();draw();
}
function leave(){if(!comparing)return;comparing=false;h2h.hidden=true;vBtn.classList.remove('on');S.mode='open';draw();}
function row(label,a,b,win,na,nb){return '<div class="rw"><em>'+label+'</em><div class="'+(win===1?'win':'')+(/^Not listed/.test(a)?' dim':'')+'"><b>'+a+'</b>'+(na?'<small>'+na+'</small>':'')+'</div><div class="'+(win===2?'win':'')+(/^Not listed/.test(b)?' dim':'')+'"><b>'+b+'</b>'+(nb?'<small>'+nb+'</small>':'')+'</div></div>';}
function low(x,y,slack){return Math.abs(x-y)<=(slack||0)?0:x<y?1:2;}
function hist(c,re,skip){return (c.history||[]).filter(function(x){return re.test(x)&&!(skip&&skip.test(x));}).map(esc).join('. ')||'Not listed';}
function list(a){return a.length<2?a.join(''):a.length===2?a.join(' and '):a.slice(0,-1).join(', ')+', and '+a[a.length-1];}
function mos(n){n=Math.round(n);return n+(n===1?' month':' months');}
function duel(){
  var A=find(S.a),B=find(S.b);if(!A||!B)return;
  var x=calc(A),y=calc(B),na=esc(shortName(A)),nb=esc(shortName(B)),s=S.set,d=Math.abs(x.all-y.all),lo=x.all<y.all,yrs=s.term/12;
  function opts(id){return CARS.map(function(c){return '<option value="'+esc(c.id)+'"'+(c.id===id?' selected':'')+'>'+esc(shortName(c))+'</option>';}).join('');}
  function pic(c){var ps=c.photos||[],n=ps.length,k=Math.min(POS[c.id]||0,Math.max(0,n-1));
    var top=n?'<div class="hg" data-id="'+esc(c.id)+'" data-i="'+k+'" data-n="'+n+'"><div class="hgt" tabindex="0" role="group" aria-label="'+esc(shortName(c))+' photos, swipe to see more">'+ps.map(function(p,q){return '<div class="hgs" data-hg="full"><img alt="'+esc(p.alt||shortName(c)+' photo '+(q+1))+'" data-src="'+esc(p.src)+'" draggable="false"></div>';}).join('')+'</div><span class="hgc">'+(k+1)+' / '+n+'</span>'+(n>1?'<button type="button" class="hgn l" data-hg="prev" aria-label="Previous '+esc(shortName(c))+' photo">&lsaquo;</button><button type="button" class="hgn r" data-hg="next" aria-label="Next '+esc(shortName(c))+' photo">&rsaquo;</button>':'')+'</div>'
      :'<div class="np">'+(c===BASE?'New car baseline':'No photo')+'</div>';
    return '<div class="vpc">'+top+'<button type="button" data-mc="car" data-id="'+esc(c.id)+'"><span><b>'+esc(color(c))+'</b>'+(c===BASE?'Baseline, no card':esc(c.int)+' interior, '+num(c.miles)+' mi<br>See full details')+'</span></button></div>';}
  var hh=196/Math.max(x.all,y.all);
  var gain=[],other=lo?B:A,o=lo?y:x,ch=lo?A:B,q=lo?x:y;     /* what the dearer car gives back */
  if(trim(other)==='Yes'&&trim(ch)!=='Yes')gain.push('factory black trim');
  if(ex(other,'mSport')==='Yes'&&ex(ch,'mSport')!=='Yes')gain.push('M Sport');
  if(other.year>ch.year)gain.push('a '+other.year+' instead of a '+ch.year);
  if(ch.miles-other.miles>1500)gain.push(num(ch.miles-other.miles)+' fewer miles');
  if(o.cov-q.cov>=2)gain.push(mos(o.cov-q.cov)+' more warranty');
  var say=d<8?'These two cost about the same each month.':esc(shortName(ch))+' costs about '+usd(d)+' less a month.';
  var sub=(d<8?'':'Over '+(yrs%1?yrs.toFixed(1):yrs)+' years, '+esc(shortName(other))+' adds up to about '+usd(d*s.term)+' more. ')+(gain.length?'It gives you '+list(gain)+'.':d<8?'':'It has no clear advantage in the listed details.');
  function cover(c,t,n){var T=s.term,f=Math.min(T,t.fac),p=Math.min(T-f,t.cpo),g=Math.max(0,T-f-p);
    return '<div class="cvr"><p>'+n+' <span>'+(t.cov>0?'covered to about '+when(t.cov):'no factory cover left')+'</span></p><div class="cvb" role="img" aria-label="'+mos(f)+' factory, '+mos(p)+' certified, '+mos(g)+' not covered"><i style="width:'+f/T*100+'%;background:#5aa9ff"></i><i style="width:'+p/T*100+'%;background:#43d19e"></i><i class="g" style="width:'+g/T*100+'%"></i></div></div>';}
  var al=[A,B].map(function(c){var l=(ex(c,'alert')?[ex(c,'alert')]:[]).concat(c.flags||[]);return l.length?'<div class="callout"><b>'+esc(shortName(c))+'</b><ul>'+l.map(function(f){return '<li>'+esc(f)+'</li>';}).join('')+'</ul></div>':'';}).join('');
  var fa=fit(A),fb=fit(B);
  h2h.innerHTML='<div><div class="vs"><div><select id="hA" aria-label="First car">'+opts(A.id)+'</select></div><div><select id="hB" aria-label="Second car">'+opts(B.id)+'</select></div></div>'+
  '<div class="vp">'+pic(A)+pic(B)+'</div><p class="say">'+say+'<small>'+sub+'</small></p>'+
  (al?'<section class="hs"><h3>Check first</h3>'+al+'</section>':'')+
  '<section class="hs"><h3>Cost</h3><div class="duo"><div><div class="mcv">'+usd(x.all)+'</div>'+stack(x,hh,1)+'</div><div><div class="mcv">'+usd(y.all)+'</div>'+stack(y,hh,1)+'</div></div><div class="key">'+keyHTML(true)+'</div>'+
    row('Asking price',usd(A.asking),usd(B.asking),low(A.asking,B.asking))+
    row('Out the door in NJ',usd(x.otd),usd(y.otd),low(x.otd,y.otd))+
    row('Loan after '+usd(s.down)+' down',usd(x.loan),usd(y.loan),low(x.loan,y.loan))+
    row('Interest over the loan',usd(x.interest),usd(y.interest),low(x.interest,y.interest))+
    row('Down payment plus every loan payment',usd(x.paid),usd(y.paid),low(x.paid,y.paid))+
    row('Everything over '+(yrs%1?yrs.toFixed(1):yrs)+' years',usd(x.all*s.term+s.down),usd(y.all*s.term+s.down),low(x.all,y.all),'with insurance, fuel and upkeep','with insurance, fuel and upkeep')+'</section>'+
  '<section class="hs"><h3>Warranty across the '+s.term+'-month loan</h3>'+cover(A,x,na)+cover(B,y,nb)+
    '<div class="key" style="padding:0 0 6px"><span><i style="background:#5aa9ff"></i>Factory</span><span><i style="background:#43d19e"></i>BMW certified year</span><span><i style="background:#6b2b33"></i>Not covered</span></div>'+
    row('Loan months with no warranty',mos(x.gap),mos(y.gap),low(x.gap,y.gap,.9))+
    row('Factory cover ends',when(x.fac),when(y.fac),low(-x.fac,-y.fac,.9),(x.byMiles?'50,000-mile limit comes first':'4-year limit')+(x.known?'':', start date assumed'),(y.byMiles?'50,000-mile limit comes first':'4-year limit')+(y.known?'':', start date assumed'))+
    row('Chance of a major repair while not covered',Math.round(x.risk*100)+'%',Math.round(y.risk*100)+'%',low(x.risk,y.risk,.01))+
    row('Upkeep and repairs while not covered',usd(x.bare),usd(y.bare),low(x.bare,y.bare,60))+
    row('Free BMW maintenance left',x.plan?'about '+mos(x.plan):'None',y.plan?'about '+mos(y.plan):'None',low(-x.plan,-y.plan,.9))+
    row('Miles when the loan ends',num(x.endMiles),num(y.endMiles),low(x.endMiles,y.endMiles))+'</section>'+
  '<section class="hs"><h3>Features</h3>'+row('Match to the wish list',esc(fa.t),esc(fb.t),low(fa.n,fb.n))+
    FEAT.map(function(f){var a=f[1](A),b=f[1](B);return row(f[0],esc(a),esc(b),a==='Yes'&&b!=='Yes'?1:b==='Yes'&&a!=='Yes'?2:0);}).join('')+
    '<p class="fine">Not listed means the ad does not say. Ask for the window sticker before counting it out.</p></section>'+
  '<section class="hs"><h3>History and seller</h3>'+
    row('Miles now',num(A.miles),num(B.miles),low(A.miles,B.miles))+
    row('Accidents and damage',hist(A,/accident|damage/i),hist(B,/accident|damage/i),0)+
    row('Owners',hist(A,/owner/i),hist(B,/owner/i),0)+
    row('Past use',hist(A,/use|lease|fleet|rental/i),hist(B,/use|lease|fleet|rental/i),0)+
    row('Seller',esc(A.dealer),esc(B.dealer),0,esc(A.location),esc(B.location))+
    row('Distance',esc(A.distance),esc(B.distance),0)+'</section>'+
  '<p class="fine" style="margin-top:18px;line-height:1.5">Estimates, not quotes. Uses '+usd(s.down)+' down, '+s.apr+'% for '+s.term+' months, '+num(s.miles)+' miles a year and '+usd(s.ins)+' a month for insurance on every car. The card payment figures use a simpler $20 per $1,000 rule, so they differ a little. Repair chance and upkeep are CarEdge averages for the 4 Series Coupe by age. Purchase month is '+when(0)+'. Start dates marked assumed use June of the model year.</p></div>';
  hgInit();
}
/* Head to head photos: swipe, arrows, tap for full screen. The place in each car's set is kept while comparing. */
function hgLoad(g,k){var im=g.querySelectorAll('.hgt img');for(var q=k-1;q<=k+2;q++)if(im[q]&&!im[q].getAttribute('src'))im[q].src=im[q].getAttribute('data-src');}
function hgSet(g,k){g.setAttribute('data-i',k);POS[g.getAttribute('data-id')]=k;g.querySelector('.hgc').textContent=(k+1)+' / '+g.getAttribute('data-n');hgLoad(g,k);}
function hgGo(g,k,smooth){var t=g.querySelector('.hgt'),n=+g.getAttribute('data-n'),wrap=k<0||k>=n;k=(k+n)%n;hgLoad(g,k);t.scrollTo({left:k*t.clientWidth,behavior:smooth&&!wrap?'smooth':'auto'});if(!smooth||wrap)hgSet(g,k);}
function hgInit(){[].forEach.call(h2h.querySelectorAll('.hg'),function(g){
  g.__setPhoto=function(k){hgGo(g,k,false);};
  hgGo(g,+g.getAttribute('data-i'),false);
  var raf=0,t=g.querySelector('.hgt');
  /* a swipe that starts on an arrow should still turn the photo */
  [].forEach.call(g.querySelectorAll('.hgn'),function(b){var p=null;
    b.addEventListener('touchstart',function(e){p=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
    b.addEventListener('touchend',function(e){if(!p)return;var q=e.changedTouches[0],dx=q.clientX-p[0],dy=q.clientY-p[1];p=null;if(Math.abs(dx)>24&&Math.abs(dx)>Math.abs(dy)){e.preventDefault();hgGo(g,+g.getAttribute('data-i')+(dx<0?1:-1),true);}});
  });
  t.addEventListener('scroll',function(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;if(!t.clientWidth)return;var k=Math.max(0,Math.min(+g.getAttribute('data-n')-1,Math.round(t.scrollLeft/t.clientWidth)));if(k!==+g.getAttribute('data-i'))hgSet(g,k);});},{passive:true});
});}
h2h.addEventListener('click',function(e){var el=e.target.closest('[data-hg]');if(!el)return;var g=el.closest('.hg'),i=+g.getAttribute('data-i'),a=el.getAttribute('data-hg');
  if(a==='full'){if(window.__openLightbox)window.__openLightbox(g.getAttribute('data-id'),g);}else hgGo(g,i+(a==='next'?1:-1),true);});
window.addEventListener('resize',function(){[].forEach.call(h2h.querySelectorAll('.hg'),function(g){hgGo(g,+g.getAttribute('data-i'),false);});});
h2h.addEventListener('change',function(e){var t=e.target;if(t.id!=='hA'&&t.id!=='hB')return;
  var k=t.id==='hA'?'a':'b',o=k==='a'?'b':'a',old=S[k];S[k]=t.value;if(S[o]===S[k])S[o]=old;save();duel();draw();var f=$(t.id);if(f)f.focus({preventScroll:true});});

/* ---------- assumptions ---------- */
var FIELDS=[['down','Down payment ($)',500],['apr','Loan rate (%)',.01],['term','Loan length (months)',12],['miles','Miles a year',500],['ins','Insurance a month ($)',5],['gas','Premium gas ($ a gallon)',.05]];
function openSheet(){
  sheet.innerHTML='<div role="dialog" aria-modal="true" aria-label="Cost assumptions"><h3>Cost assumptions</h3><p class="fine">Used for every car. Saved on this device only.</p><div class="mcf">'+FIELDS.map(function(f){return '<label>'+f[1]+'<input id="as_'+f[0]+'" type="number" inputmode="decimal" min="'+LIM[f[0]][0]+'" max="'+LIM[f[0]][1]+'" step="'+f[2]+'" value="'+S.set[f[0]]+'"></label>';}).join('')+'</div><div class="r"><button type="button" data-mc="reset">Reset</button><button type="button" data-mc="done" style="background:var(--acc);color:#04121f">Done</button></div></div>';
  sheet.hidden=false;
}
function redo(){save();draw();if(comparing){var y=h2h.scrollTop;duel();h2h.scrollTop=y;}}
sheet.addEventListener('input',function(e){var k=e.target.id.slice(3),n=parseFloat(e.target.value);if(!(k in DEF)||!isFinite(n)||n<LIM[k][0]||n>LIM[k][1])return;S.set[k]=k==='term'?Math.round(n):n;redo();});
sheet.addEventListener('click',function(e){if(e.target===sheet)sheet.hidden=true;});

/* ---------- events ---------- */
document.addEventListener('click',function(e){
  var el=e.target.closest&&e.target.closest('[data-mc]');
  if(el){var a=el.getAttribute('data-mc');
    if(a==='sheet')openSheet();else if(a==='done')sheet.hidden=true;else if(a==='reset'){S.set=Object.assign({},DEF);redo();openSheet();}else if(a==='car'&&el.getAttribute('data-id')!==BASE.id)openCar(el.getAttribute('data-id'));return;}
  if(e.target.closest&&e.target.closest('[data-act=pass],[data-act=undo]'))setTimeout(draw,0);
  if(comparing&&e.isTrusted&&e.target.closest&&e.target.closest('.pill')){$('vCard').click();}
});
$('vCard').addEventListener('click',leave);$('vList').addEventListener('click',leave);vBtn.addEventListener('click',enter);
$('mcOpen').addEventListener('click',function(){S.mode='open';if(comparing)$('vCard').click();draw();});
$('mcTwo').addEventListener('click',function(){S.mode='two';if(!comparing){S.a=S.b=null;}draw();});
$('mcShut').addEventListener('click',function(){S.shut=!S.shut;save();draw();});
var strip=$('mcStrip'),dr=null,moved=false;
strip.addEventListener('pointerdown',function(e){moved=false;if(e.pointerType==='mouse'&&e.button===0)dr={x:e.clientX,l:strip.scrollLeft};});
window.addEventListener('pointermove',function(e){if(!dr)return;var d=e.clientX-dr.x;if(Math.abs(d)>5){moved=true;strip.classList.add('drag');}if(moved)strip.scrollLeft=dr.l-d;});
window.addEventListener('pointerup',function(){dr=null;strip.classList.remove('drag');});
strip.addEventListener('click',function(e){
  var b=e.target.closest('.mcc');if(!b)return;if(moved){moved=false;return;}
  var id=b.getAttribute('data-car');
  if(S.mode==='open'){openCar(id);return;}
  if(S.a&&S.b){S.a=id;S.b=null;draw();return;}
  if(S.a===id){S.a=null;draw();return;}
  if(!S.a){S.a=id;draw();return;}
  S.b=id;enter();
});
document.addEventListener('keydown',function(e){
  if(!sheet.hidden){if(e.key==='Escape')sheet.hidden=true;e.stopImmediatePropagation();return;}
  if((comparing||(e.target.closest&&e.target.closest('.mc')))&&/^Arrow(Left|Right)$/.test(e.key))e.stopImmediatePropagation();
},true);
new MutationObserver(function(){mark(true);}).observe($('count'),{childList:true,characterData:true,subtree:true});
window.addEventListener('resize',function(){draw();});
draw();
window.dispatchEvent(new Event('resize'));   /* lets the card track re-center in its new height */
}
})();
