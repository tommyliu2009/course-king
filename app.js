(function(){
'use strict';
var D=window.COURSE_DATA||{meta:{},courses:[]};
var ALL=D.courses.slice();
var TODAY=new Date(Date.now()+8*3600e3).toISOString().slice(0,10);
var GRPS=['在職','職前','青年','其他部會'];
var GCOL={'在職':'var(--c1)','職前':'var(--c2)','青年':'var(--c3)','其他部會':'var(--c4)'};
var STS=['開放報名中','尚未開放報名','已截止','請見官網'];
var F={q:'',plan:'',grp:'',city:'',theme:'',status:'',m1:'',m2:'',src:''};
var sortK='ts',sortD=1,page=1,PS=25,monthMode='ts';
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fmt(n){return Number(n).toLocaleString('zh-TW')}
function sd(s){return s?s.replace(/-/g,'/'):''}
function status(c){
  if(!c.rs||!c.re){return (c.ts&&c.ts<TODAY)?'已截止':'請見官網'}
  if(TODAY<c.rs)return '尚未開放報名';
  if(TODAY<=c.re)return '開放報名中';
  return '已截止';
}
function prep(c){c.st=status(c);c.city=c.city||'';c.cityL=c.city||'未註明';c.themes=c.themes&&c.themes.length?c.themes:['其他'];
  c.hay=[c.name,c.org,c.addr,c.city,c.dist,c.plan,c.job,c.target].join(' ').toLowerCase();return c}
ALL.forEach(prep);
function ym(d){return d?d.slice(0,7):''}
function match(c,skip){
  if(F.q){var ws=F.q.toLowerCase().split(/\s+/).filter(Boolean);for(var i=0;i<ws.length;i++)if(c.hay.indexOf(ws[i])<0)return false}
  if(skip!=='plan'&&F.plan&&c.plan!==F.plan)return false;
  if(skip!=='grp'&&F.grp&&c.grp!==F.grp)return false;
  if(skip!=='city'&&F.city&&c.cityL!==F.city)return false;
  if(skip!=='theme'&&F.theme&&c.themes.indexOf(F.theme)<0)return false;
  if(skip!=='status'&&F.status&&c.st!==F.status)return false;
  if(skip!=='month'){if(F.m1&&ym(c.ts)<F.m1)return false;if(F.m2&&ym(c.ts)>F.m2)return false}
  if(skip!=='src'&&F.src&&c.src!==F.src)return false;
  return true;
}
function count(arr,fn){var m={};arr.forEach(function(c){var k=fn(c);(Array.isArray(k)?k:[k]).forEach(function(x){m[x]=(m[x]||0)+1})});return m}
function uniq(fn){var m={};ALL.forEach(function(c){var k=fn(c);(Array.isArray(k)?k:[k]).forEach(function(x){if(x)m[x]=(m[x]||0)+1})});return Object.keys(m).sort(function(a,b){return m[b]-m[a]})}
function fillSel(id,opts,allLabel){var s=$(id),v=s.value;s.innerHTML='<option value="">'+allLabel+'</option>'+opts.map(function(o){var val=Array.isArray(o)?o[0]:o,lb=Array.isArray(o)?o[1]:o;return '<option value="'+esc(val)+'">'+esc(lb)+'</option>'}).join('');s.value=v}
function months(){var m={};ALL.forEach(function(c){if(c.ts)m[ym(c.ts)]=1});return Object.keys(m).sort()}
function mlabel(k){var y=k.slice(2,4),mo=k.slice(5,7);return y+'/'+mo}
function buildSelects(){
  fillSel('f-plan',uniq(function(c){return c.plan}),'全部計畫');
  fillSel('f-grp',GRPS.filter(function(g){return ALL.some(function(c){return c.grp===g})}),'全部對象');
  var cs=uniq(function(c){return c.city}).concat(ALL.some(function(c){return !c.city})?['未註明']:[]);
  fillSel('f-city',cs,'全部縣市');
  fillSel('f-theme',uniq(function(c){return c.themes}),'全部主題');
  fillSel('f-status',STS,'全部狀態');
  var ms=months().map(function(k){return [k,k.replace('-','/')]});
  fillSel('f-m1',ms,'不限');fillSel('f-m2',ms,'不限');
  fillSel('f-src',uniq(function(c){return c.src}),'全部來源');
  $('navPlan').textContent=uniq(function(c){return c.plan}).length;
}
function hbars(el,cnt,key,sel,limit){
  var ks=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]});if(limit)ks=ks.slice(0,limit);
  var mx=Math.max.apply(null,ks.map(function(k){return cnt[k]}).concat([1]));
  el.innerHTML=ks.length?ks.map(function(k){return '<div class="hb'+(sel===k?' on':(sel?' dim':''))+'" data-k="'+esc(k)+'" role="button" tabindex="0" title="'+esc(k)+'：'+cnt[k]+' 筆"><span class="lb">'+esc(k)+'</span><span class="tr"><span class="br" style="width:'+(cnt[k]/mx*100).toFixed(1)+'%"></span></span><span class="n">'+fmt(cnt[k])+'</span></div>'}).join(''):'<div class="empty">沒有資料</div>';
  el.onclick=function(e){var b=e.target.closest('.hb');if(!b)return;F[key]=F[key]===b.dataset.k?'':b.dataset.k;syncSel();render()};
  el.onkeydown=function(e){if(e.key==='Enter'){var b=e.target.closest('.hb');if(b)b.click()}};
}
function syncSel(){$('q').value=F.q;['plan','grp','city','theme','status','m1','m2','src'].forEach(function(k){$('f-'+k).value=F[k]})}
function render(){
  var R=ALL.filter(function(c){return match(c)});
  var active=['q','plan','grp','city','theme','status','m1','m2','src'].filter(function(k){return F[k]}).length;
  $('fcount').textContent=active;
  $('fstate').textContent=active?('已設定 '+active+' 個條件，符合 '+fmt(R.length)+' 筆'):('未設定條件，顯示全部 '+fmt(ALL.length)+' 筆');
  var open=R.filter(function(c){return c.st==='開放報名中'&&c.ts>=TODAY}).length;
  var openAll=R.filter(function(c){return c.st==='開放報名中'}).length;
  var soon=R.filter(function(c){return c.st==='尚未開放報名'}).length;
  var cities=Object.keys(count(R,function(c){return c.city})).filter(Boolean).length;
  $('k1').textContent=fmt(R.length)+' 筆';$('k1s').textContent='符合課程・全部 '+fmt(ALL.length);
  $('k2').textContent=fmt(open)+' 筆';$('k3').textContent=fmt(soon)+' 筆';$('k4').textContent=cities+' 個';
  $('statusTxt').textContent='符合 '+fmt(R.length)+' 筆・開放報名中 '+fmt(openAll)+' 筆';
  $('navRes').textContent=fmt(R.length);$('resCount').textContent=fmt(R.length);
  hbars($('planBars'),count(ALL.filter(function(c){return match(c,'plan')}),function(c){return c.plan}),'plan',F.plan);
  hbars($('themeBars'),count(ALL.filter(function(c){return match(c,'theme')}),function(c){return c.themes}),'theme',F.theme);
  var cc=count(ALL.filter(function(c){return match(c,'city')}),function(c){return c.cityL});
  hbars($('cityBars'),cc,'city',F.city);$('cityCount').textContent=Object.keys(cc).filter(function(k){return k!=='未註明'}).length;
  monthChart(R);pivot();table(R);
}
function monthChart(R){
  var key=monthMode,m={};
  R.forEach(function(c){var k=ym(c[key]);if(!k)return;m[k]=m[k]||{};m[k][c.grp]=(m[k][c.grp]||0)+1});
  var ks=Object.keys(m).sort();
  var tot=ks.map(function(k){return GRPS.reduce(function(s,g){return s+(m[k][g]||0)},0)});
  var mx=Math.max.apply(null,tot.concat([1]));
  $('legend').innerHTML=GRPS.map(function(g){return '<span><i style="background:'+GCOL[g]+'"></i>'+g+'</span>'}).join('');
  var el=$('monthChart');
  el.innerHTML=ks.length?ks.map(function(k,i){return '<div class="vc" data-i="'+i+'"><span class="tot">'+tot[i]+'</span><div class="stack" style="height:'+(tot[i]/mx*200).toFixed(1)+'px">'+GRPS.map(function(g){var v=m[k][g]||0;return v?'<span style="height:'+(v/tot[i]*100)+'%;background:'+GCOL[g]+'"></span>':''}).join('')+'</div><span class="ml">'+mlabel(k)+'</span></div>'}).join(''):'<div class="empty" style="width:100%">'+(key==='rs'?'沒有報名日期資料':'沒有資料')+'</div>';
  var tip=$('tip');
  el.onmousemove=function(e){var v=e.target.closest('.vc');if(!v){tip.style.display='none';return}var i=+v.dataset.i,k=ks[i];
    tip.innerHTML='<b>'+k.replace('-','/')+'（'+(key==='ts'?'開課':'開放報名')+'）</b><br>'+GRPS.map(function(g){return '<span style="color:'+GCOL[g]+'">●</span> '+g+'：'+(m[k][g]||0)}).join('<br>')+'<br>合計：'+tot[i]+' 筆';
    tip.style.display='block';var x=Math.min(e.clientX+14,window.innerWidth-170);tip.style.left=x+'px';tip.style.top=(e.clientY+14)+'px'};
  el.onmouseleave=function(){tip.style.display='none'};
}
function pivot(){
  var R=ALL.filter(function(c){var a=F.city,b=F.plan;F.city='';F.plan='';var ok=match(c);F.city=a;F.plan=b;return ok});
  var plans=Object.keys(count(R,function(c){return c.plan})).sort(function(a,b){return R.filter(function(c){return c.plan===b}).length-R.filter(function(c){return c.plan===a}).length});
  var cc=count(R,function(c){return c.cityL});var cities=Object.keys(cc).sort(function(a,b){return cc[b]-cc[a]});
  var m={},mx=1;R.forEach(function(c){var k=c.cityL+'|'+c.plan;m[k]=(m[k]||0)+1;if(m[k]>mx)mx=m[k]});
  function short(p){return p.replace('產業人才投資方案','產投').replace('分署自辦在職訓練','自辦在職').replace('金融研訓院課程（金管會）','金融研訓院').replace('產業新尖兵計畫','新尖兵').replace('區域產業據點','產業據點').replace('青年職訓專班','青年專班')}
  var h='<table class="pivot"><thead><tr><th class="rh">縣市</th>'+plans.map(function(p){return '<th title="'+esc(p)+'">'+esc(short(p))+'</th>'}).join('')+'</tr></thead><tbody>';
  cities.forEach(function(ci){h+='<tr><th class="rh">'+esc(ci)+'</th>';plans.forEach(function(p){var v=m[ci+'|'+p]||0;var a=v?(0.15+0.85*v/mx):0;var on=F.city===ci&&F.plan===p;
    h+=v?'<td data-c="'+esc(ci)+'" data-p="'+esc(p)+'" class="'+(on?'on':'')+'" style="background:rgba(var(--heat),'+a.toFixed(2)+');color:'+(a>(document.documentElement.dataset.theme?.5:.7)?'#fff':'var(--tx)')+';font-weight:'+(v?600:400)+'" title="'+esc(ci)+' × '+esc(p)+'：'+v+' 筆">'+v+'</td>':'<td class="z">0</td>'});h+='</tr>'});
  h+='</tbody></table>';var el=$('pivot');el.innerHTML=cities.length?h:'<div class="empty">沒有資料</div>';
  el.onclick=function(e){var td=e.target.closest('td[data-c]');if(!td)return;if(F.city===td.dataset.c&&F.plan===td.dataset.p){F.city='';F.plan=''}else{F.city=td.dataset.c;F.plan=td.dataset.p}syncSel();render()};
}
var CUR=[];
function sorted(R){var k=sortK;return R.slice().sort(function(a,b){var x=a[k]||'',y=b[k]||'';if(k==='city'){x=a.cityL;y=b.cityL}if(!x&&y)return 1;if(x&&!y)return -1;return (x<y?-1:x>y?1:0)*sortD||(a.ts<b.ts?-1:1)})}
function stPill(s){var c={'開放報名中':'open','尚未開放報名':'soon','已截止':'closed','請見官網':'unk'}[s];return '<span class="st '+c+'">'+(s==='開放報名中'?'● ':'')+s+'</span>'}
function table(R){
  CUR=sorted(R);var pages=Math.max(1,Math.ceil(CUR.length/PS));if(page>pages)page=pages;
  var rows=CUR.slice((page-1)*PS,page*PS);
  $('tbody').innerHTML=rows.length?rows.map(function(c){
    var loc=c.addr||c.dist||'';
    return '<tr><td class="nm"><a href="'+esc(c.url)+'" target="_blank" rel="noopener">'+esc(c.name)+' ↗</a><small>'+esc(c.org)+(c.hours?'・'+esc(c.hours)+' 小時':'')+(c.fee?'・學員負擔 '+fmt(c.fee)+' 元':'')+'</small></td>'+
    '<td class="nw">'+esc(c.cityL)+'</td><td class="ad2">'+esc(loc)+'</td>'+
    '<td class="nw">'+(c.rs?sd(c.rs)+'<br><small class="muted">至 '+sd(c.re)+'</small>':'<span class="muted">見官網</span>')+'</td>'+
    '<td class="nw">'+sd(c.ts)+(c.te?'<br><small class="muted">至 '+sd(c.te)+'</small>':'')+'</td>'+
    '<td>'+esc(c.plan)+'</td><td>'+esc(c.target)+'</td><td>'+stPill(c.st)+'</td></tr>'}).join(''):'<tr><td colspan="8" class="empty">沒有符合條件的課程，試試清除條件或換個關鍵字</td></tr>';
  ['pageInfo','pageInfo2'].forEach(function(id){$(id).textContent=page+' / '+pages});
  ['prev','prev2'].forEach(function(id){$(id).disabled=page<=1});['next','next2'].forEach(function(id){$(id).disabled=page>=pages});
  document.querySelectorAll('#tbl th').forEach(function(th){th.classList.toggle('s',th.dataset.k===sortK);th.classList.toggle('d',th.dataset.k===sortK&&sortD<0)});
}
var COLS=[['課程名稱','name'],['訓練單位','org'],['縣市','cityL'],['上課地點','addr'],['報名開始','rs'],['報名截止','re'],['開課日期','ts'],['結訓日期','te'],['訓練計畫','plan'],['對象','target'],['狀態','st'],['時數','hours'],['學員負擔','fee'],['課程主題',function(c){return c.themes.join('、')}],['資料來源','src'],['官網連結','url']];
function rowsOut(){return CUR.map(function(c){return COLS.map(function(x){return typeof x[1]==='function'?x[1](c):(c[x[1]]||'')})})}
function toast(t){var d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},2200)}
$('copyBtn').onclick=function(){var t=[COLS.map(function(x){return x[0]})].concat(rowsOut()).map(function(r){return r.map(function(v){return String(v).replace(/[\t\n\r]+/g,' ')}).join('\t')}).join('\n');
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('已複製 '+CUR.length+' 筆，可直接貼到 Excel')},function(){var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();toast('已複製 '+CUR.length+' 筆')})};
$('csvBtn').onclick=function(){var t=[COLS.map(function(x){return x[0]})].concat(rowsOut()).map(function(r){return r.map(function(v){v=String(v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}).join(',')}).join('\r\n');
  var b=new Blob(['\ufeff'+t],{type:'text/csv;charset=utf-8'});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='台灣課程網_'+TODAY.replace(/-/g,'')+'.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)};
// 篩選事件
var qt;$('q').oninput=function(){clearTimeout(qt);var v=this.value;qt=setTimeout(function(){F.q=v.trim();page=1;render()},180)};
['plan','grp','city','theme','status','m1','m2','src'].forEach(function(k){$('f-'+k).onchange=function(){F[k]=this.value;page=1;render()}});
function clearAll(){Object.keys(F).forEach(function(k){F[k]=''});page=1;syncSel();render()}
$('clearBtn').onclick=clearAll;$('clearBtn2').onclick=function(){clearAll();closeSide()};
document.querySelectorAll('.seg button').forEach(function(b){b.onclick=function(){document.querySelectorAll('.seg button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');monthMode=b.dataset.mm;render()}});
document.querySelectorAll('#tbl th').forEach(function(th){th.onclick=function(){var k=th.dataset.k;if(sortK===k)sortD=-sortD;else{sortK=k;sortD=1}page=1;render()}});
function go(d){page+=d;render();$('sec-results').scrollIntoView({behavior:'smooth'})}
$('prev').onclick=$('prev2').onclick=function(){go(-1)};$('next').onclick=$('next2').onclick=function(){go(1)};
// 配色
var THEMES=['','navy','obsidian'],TN={'':'職訓明亮','navy':'深海藍','obsidian':'曜石黑'};
function cycle(){var cur=document.documentElement.dataset.theme||'';var nx=THEMES[(THEMES.indexOf(cur)+1)%3];if(nx)document.documentElement.dataset.theme=nx;else delete document.documentElement.dataset.theme;try{localStorage.setItem('ck-theme-v2',nx)}catch(e){}render();toast('配色：'+TN[nx])}
$('themeBtn').onclick=cycle;$('themeBtn2').onclick=cycle;
// 手機選單
function closeSide(){$('side').classList.remove('open');$('scrim').classList.remove('open')}
$('menuBtn').onclick=function(){$('side').classList.add('open');$('scrim').classList.add('open')};
$('scrim').onclick=closeSide;document.querySelectorAll('.side nav a').forEach(function(a){a.addEventListener('click',closeSide)});
// 上傳 CSV（只在瀏覽器內處理）
function parseCSV(t){var rows=[],r=[],f='',q=false;for(var i=0;i<t.length;i++){var ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=ch}else if(ch==='"')q=true;else if(ch===','){r.push(f);f=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(f);rows.push(r);r=[];f=''}else f+=ch}if(f||r.length){r.push(f);rows.push(r)}return rows.filter(function(x){return x.some(function(v){return v.trim()})})}
function nd(s){s=(s||'').trim();var m=s.match(/(\d{2,4})[\/\-.年](\d{1,2})[\/\-.月](\d{1,2})/)||s.match(/^(\d{4})(\d{2})(\d{2})/);if(!m)return '';var y=+m[1];if(y<1911)y+=1911;return y+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[3]).slice(-2)}
$('csvFile').onchange=function(){var f=this.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){var t=String(rd.result).replace(/^\ufeff/,'');var rows=parseCSV(t);if(rows.length<2){toast('CSV 沒有資料');return}
  var hd=rows[0].map(function(h){return h.trim()});function col(){var ks=Array.prototype.slice.call(arguments);for(var i=0;i<ks.length;i++){for(var j=0;j<hd.length;j++){if(hd[j].indexOf(ks[i])>=0)return j}}return -1}
  var ci={name:col('課程名稱','班別','name','課程'),org:col('訓練單位','開課單位','單位'),city:col('縣市','上課地區'),addr:col('上課地點','地址','地點'),rs:col('報名開始','開放報名','報名起'),re:col('報名截止','報名迄','報名結束'),ts:col('開課日期','開訓日期','開課','訓練起'),te:col('結訓日期','結束日期','訓練迄'),plan:col('訓練計畫','計畫'),target:col('對象'),url:col('官網連結','網址','url','連結')};
  if(ci.name<0){toast('找不到「課程名稱」欄位');return}
  var add=rows.slice(1).map(function(r,i){function g(k){return ci[k]>=0?(r[ci[k]]||'').trim():''}var city=g('city').replace(/台/g,'臺');
    return prep({id:'up-'+i,src:'上傳 CSV：'+f.name,plan:g('plan')||'上傳資料',grp:'其他部會',target:g('target')||'未註明',name:g('name'),org:g('org'),city:/[縣市]$/.test(city)?city:'',dist:'',addr:g('addr'),rs:nd(g('rs')),re:nd(g('re')),ts:nd(g('ts')),te:nd(g('te')),url:/^https?:/.test(g('url'))?g('url'):'#',themes:themesOf(g('name'))})}).filter(function(c){return c.name});
  ALL=ALL.filter(function(c){return c.src.indexOf('上傳 CSV')!==0}).concat(add);
  $('upNote').textContent='已載入 '+add.length+' 筆（'+f.name+'），只存在這個分頁，重新整理就會清除';buildSelects();render();toast('已合併 '+add.length+' 筆 CSV 資料');closeSide()};rd.readAsText(f,'utf-8')};
var TH=[['AI／生成式AI',/AI|人工智慧|生成式|GPT/i],['程式開發',/Python|Java|程式|軟體|APP|全端|網頁/i],['數據分析／Excel',/數據|資料分析|Excel|Power ?BI/i],['設計／繪圖／建模',/設計|繪圖|CAD|3D|建模/i],['行銷／影音／電商',/行銷|電商|社群|影音|剪輯/],['餐飲／烘焙',/餐飲|烘焙|麵包|料理|咖啡/],['語文',/英語|日語|英文|日文|語/]];
function themesOf(n){var r=TH.filter(function(t){return t[1].test(n)}).map(function(t){return t[0]});return r.length?r:['其他']}
// 來源說明
var M=D.meta||{};
$('srcLine').textContent='資料來源：勞動部勞動力發展署在職訓練網、產業新尖兵計畫網、政府資料開放平臺等官方公開資料，共 '+fmt(ALL.length)+' 筆；開課日期 '+sd(M.ts_min||'')+' ~ '+sd(M.ts_max||'')+'。更新：'+(M.updated||'')+'（台北時間）';
if(M.updated)$('buildDate').textContent=M.updated.slice(0,10).replace(/-/g,'/');
buildSelects();render();
})();
