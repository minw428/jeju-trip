'use strict';
const $=s=>document.querySelector(s),views=['일정','식당','교통','지역','준비'],icons=['M6 3v4M18 3v4M3 10h18M4 5h16q1 0 1 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 1-2M8 15h2M14 15h2','M4 3v6q0 3 3 3t3-3V3M7 3v18M18 21V3q-5 3-4 11h4','M3 16v-5l3-7h12l3 7v5q0 2-2 2H5q-2 0-2-2M4 10h16M6 14h2M16 14h2M5 18v3M19 18v3','M3 5v15M21 20v-7q0-3-3-3h-6v6M3 16h18M9 11a2 2 0 1 1-4 0a2 2 0 0 1 4 0','M8 5H4v16h16V5h-4M9 3h6v4H9zM8 14l3 3 5-6'];
const dateNow=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:trip.timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let dayIndex=Math.max(0,trip.days.findIndex(d=>d.date===dateNow())),tab=0,gen=0,zoom=0,focusPin=-1,origin;
const storeKey='east-jeju-public.',mem={},save=(k,v)=>{mem[k]=v;try{localStorage.setItem(storeKey+k,JSON.stringify(v))}catch{}},get=(k,def)=>{try{return JSON.parse(localStorage.getItem(storeKey+k))??mem[k]??def}catch{return mem[k]??def}};
let w,day,rows,choices,stops=[],d;
const A=(url,label)=>'<a href="'+url+'" target="_blank" rel="noopener">'+label+'</a>';
const art=n=>'./art/'+n+'.jpg', img=(n,alt,cls='')=>'<img class="'+cls+'" src="'+art(n)+'" alt="'+alt+'">';
const button=(html,fn,on=false,attr='')=>'<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="'+fn+'" '+attr+'>'+html+'</button>';
const query=k=>encodeURIComponent(P[k][1].replace(' 1층',''));
const naver=k=>'https://map.naver.com/p/search/'+query(k);
const gmap=k=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(P[k][0]+' 제주')+(R[k]?'&query_place_id='+R[k][4]:'');
const phone=k=>P[k]?.[4]?A('tel:'+P[k][4],P[k][4]):'';
const links=k=>'<div class="links">'+(P[k]?A(naver(k),'네이버 지도'):'')+(R[k]?A(gmap(k),'구글 리뷰'):'')+(U[k]?A(U[k],R[k]?'메뉴·정보':'이용 안내'):'')+phone(k)+'</div>';
function tip(txt,warn=false){return '<div class="tip '+(warn?'warn':'')+'">'+txt+'</div>'}
function summary(){return '<div class="bar"><span class="eyebrow">DAY 0'+(d+1)+' &nbsp; / &nbsp; '+day.area+'</span>'+(tab===1?'':'<div class="tog">'+button('기본','weather(0)',!w)+button('비·강풍','weather(1)',!!w)+'</div>')+'</div>'}
function events(){return summary()+'<h2>'+day.title+'</h2><p>'+(w?['노면과 주문 마감을 확인하세요.','오전은 카페, 오후는 아쿠아플라넷에서 보냅니다.','숲 대신 해녀박물관에서 제주의 해녀 문화를 만납니다.','08:30에 출발해 10:30 반납을 준비하세요. 반납 시각은 센터와 협의 전입니다.'][d]:day.intro)+'</p><figure>'+img(day.art[w],day.caption[w]+' 일러스트')+'<figcaption>'+day.caption[w]+'</figcaption></figure>'+tip('<b>날씨에 따라</b>'+day.rule,d===3)+'<section class="timeline">'+rows.map((r,i)=>'<article class="event"><time>'+r.time+'</time><div><h3>'+r.title+' <span class="wx" id="wx'+i+'"></span></h3><div class="meta"><span class="pill '+(r.state==='선택'||r.state==='시각 미정'?'opt':'')+'">'+r.state+'</span> '+(r.from?r.from+' 출발 · '+r.mode+' '+duration(r)+'분 배정':'')+'</div><p>'+r.note+'</p><div class="links">'+(r.k?A(naver(r.k),'지도'):'')+(R[r.k]?'<button onclick="popup(\''+r.k+'\')">메뉴와 전화</button>':(U[r.k]?A(U[r.k],'이용 안내'):''))+(r.k==='pol'&&['10:30','14:50'].includes(r.time)?phone('pol'):'')+(r.k===null&&d===2||d===3&&r.time==='12:30'?A(U.jc,'제주항공'):'')+'</div></div></article>').join('')+'</section><div id="forecast" class="muted"></div>'+tip('걷는 시간을 줄이려면 선택 표시가 붙은 곳을 생략하세요.')}
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3)),duration=r=>minute(r.time)-minute(r.from);
function rating(k){return '★ '+R[k][2]+' / 5 · 구글 '+R[k][3].toLocaleString('ko-KR')+'건'}
function food(k,i){
let r=R[k],yes=k===choices[i];return '<article class="card '+(yes?'chosen':'')+'"><div class="food" onclick="popup(\''+k+'\',event)"><div class="crop">'+img(r[0],r[1]+' 일러스트')+'</div><div class="copy"><button>'+P[k][0]+'</button><p>'+r[1]+'</p><p>'+r[5]+'</p><div class="rating">'+rating(k)+'<span data-dist="'+k+'"></span></div></div></div><div class="choice"><div class="links">'+A(naver(k),'지도')+A(gmap(k),'리뷰')+A('tel:'+P[k][4],'전화')+'</div><button onclick="pick('+i+',\''+k+'\')">'+(yes?'✓ 일정에 포함':'일정에 넣기')+'</button></div></article>'}
function dining(){return summary()+'<h2>오늘의 식탁</h2>'+tip(morning[d])+(d===3?'<div class="box"><h3>마지막 날</h3><p>아침을 간단히 먹고 여유 있게 이동하세요.</p></div>':'<p>식당을 누르면 메뉴 조합과 영업시간이 보여요. 끼니별로 한 곳을 선택하면 일정과 교통에도 반영됩니다.</p>')+meals[d].map((m,i)=>[m,i]).sort((a,b)=>d===1&&w?([1,0,2][a[1]]-[1,0,2][b[1]]):0).map(([[name,t,...ks],i])=>'<h3 class="section">'+(w&&d===1&&i===1?'11:00':t)+' · '+name+'<small>'+ks.length+'곳 중 택 1</small></h3><div class="grid">'+ks.map(k=>food(k,i)).join('')+'</div>').join('')+(d===3?'':'<details><summary>식당 기준과 거리 표시</summary><p>2026.12.13 조회한 구글 지점별 평점 4.3 이상, 리뷰 300건 이상. 세 끼를 먹는 성산에서는 동선이 가까운 후보가 겹쳐요. 선택은 방문 계획이며 예약은 별도입니다. 영업시간·가격은 바뀔 수 있습니다. 위치를 허용하면 좌표를 확인한 매장까지 직선거리를 표시합니다. 거리를 누르면 도보 경로가 열립니다.</p></details>')}
function popup(k,ev){if(ev?.target.closest('a'))return;origin=document.activeElement;let r=R[k];$('#inside').innerHTML=(r?img(r[0],r[1]+' 일러스트','big'):'')+'<div class="pad"><span class="label">'+(r?rating(k):'방문 장소')+'</span><h2>'+P[k][0]+'</h2><p>'+P[k][1]+'</p>'+(r?'<h3>'+r[1]+'</h3>'+tip(r[7])+'<p>'+r[5]+'</p><p>'+r[6]+'</p><p>'+r[8]+'</p>':'')+links(k)+'<button class="cta" autofocus onclick="document.getElementById(\'details\').close()">닫기</button></div>';$('#details').showModal();$('#details').scrollTop=0}
$('#details').onclick=e=>{if(e.target===$('#details'))$('#details').close()};$('#details').onclose=()=>origin?.focus({preventScroll:true});
function pick(i,k){save('meal.'+d+'.'+i,k);render();$('#announce').textContent=P[k][0]+' 선택 완료'}
function hotels(){return '<h2>동쪽의 세 풍경</h2>'+[['sea','광치기해변','주차장 가까이에서 일출봉을 감상하세요.'],['bi','비자림','입구만 20~30분 걷고 돌아오는 코스입니다.'],['wo','월정리','바닷가 카페에서 차와 함께 쉬어 가세요.']].map(([k,t,n],i)=>'<div class="box"><figure>'+img(['sea','forest','wol'][i],t)+'</figure><h3>'+t+'</h3><p>'+n+'</p>'+links(k)+'</div>').join('')}
function prep(){let count=tasks.filter(t=>get('check.'+t[0],false)).length;return '<div class="eyebrow">CHECKLIST &nbsp; / &nbsp; '+count+' OF '+tasks.length+'</div><h2>여행 준비</h2><progress value="'+count+'" max="'+tasks.length+'"></progress>'+tip('여행자의 기기에만 체크 상태가 저장됩니다.')+tasks.map(([id,date,title,n,...ks])=>'<div class="todo"><input aria-label="'+title+'" id="c'+id+'" type="checkbox" onchange="checkTask(\''+id+'\',this.checked)" '+(get('check.'+id,false)?'checked':'')+'><div><label for="c'+id+'"><div class="label">'+date+'</div><h3>'+title+'</h3><p>'+n+'</p></label>'+ks.map(k=>'<div class="links">'+A(U[k]||naver(k),P[k]?.[0]||'제주항공')+phone(k)+'</div>').join('')+'</div></div>').join('')+'<details><summary>휴대폰에서 쓰는 방법</summary><p>날씨 분기, 식당 선택과 준비 체크는 이 브라우저에만 저장됩니다. 내려받은 HTML은 내부 그림과 일정을 바로 열 수 있어요. 지도 바탕, 길찾기, 예보는 인터넷이 필요합니다. HTTPS 배포판을 연 경우 Android는 브라우저 설치 메뉴, iPhone은 Safari 공유 → 홈 화면에 추가를 사용하세요.</p></details>'}
function checkTask(k,v){save('check.'+k,v);render();$('#c'+k).focus({preventScroll:true})}
function routes(){
stops=rows.filter(r=>r.k&&r.k!=='gmp').filter((r,i,x)=>!i||r.k!==x[i-1].k);
const drive=stops.map((r,i)=>{if(!i)return '';let prev=stops[i-1],k=r.k;if(d===0&&prev.k==='pol')return '<article class="box"><div class="label">15:20 출발 → '+(w?'16:45':'16:35')+' 성산 도착 목표</div><h3>2. 폴스타 핸드오버 제주 → 성산 → 3. '+P[k][0]+'</h3><p>성산에서 잠시 쉬고 18:30까지 식당으로 이동하세요.</p><p>'+P[k][1]+'</p>'+links(k)+'</article>';return '<article class="box"><div class="label">'+r.from+' 출발 → '+r.time+' 도착 목표 · '+r.mode+' '+duration(r)+'분</div><h3>'+i+'. '+P[prev.k][0]+' → '+(i+1)+'. '+P[k][0]+'</h3><p>'+P[k][1]+'</p><p>'+(k==='pol'?(d===0?'14:50 차량 픽업 목표. 운전면허증과 폴스타 키를 준비하세요.':'10:30 차량 반납 목표 · 시각 미정. 사전에 센터에 연락하세요.'):k==='air'?'10:45 택시 출발 목표. 국내선 출발층에서 내리세요.':k==='dr'?'성산갑문 → 종달리 해안도로 방향. 전망대 오르막은 생략해요.':R[k]?R[k][8]:r.note)+'</p>'+links(k)+'</article>'}).join('');
return summary()+'<h2>오늘의 이동</h2><div id="map" class="map" aria-label="방문 순서 지도"></div><div class="pair"><small>실선은 순서, 점선은 선택 구간</small><button class="link" onclick="drawMap(-1)">전체 보기</button></div><div class="nums">'+stops.map((r,i)=>'<button onclick="drawMap('+i+')"><b>'+(i+1)+'</b>'+P[r.k][0]+'</button>').join('')+'</div><p class="meta">장소를 누르면 확대되고 핀을 누르면 길찾기가 열립니다. 위치는 개략적이며 월정리 핀은 지역 표시용입니다. 실제 운전은 주소로 안내를 받으세요.</p>'+tip(day.rule)+(!d||d===3?'<div class="box"><span class="label">항공 · 확정</span><h3>'+(!d?'KE1103 · 김포 12:40 → 제주 13:55':'7C154 · 제주 12:30 → 김포 13:45')+'</h3><p>양쪽 모두 국내선 터미널입니다. 공항과 폴스타 사이 택시 1대 예산은 세 명 합계 1만~2만원, 1인 약 3,300~6,700원입니다. 실제 요금은 교통 상황에 따라 달라집니다.</p>'+links(!d?'air':'jc')+'</div>':'')+'<p>표시한 시간은 승하차와 주차 여유를 더한 계획값입니다. 실시간 교통 정보는 당일 내비게이션으로 확인하세요.</p>'+drive}
function drawMap(idx=-1){
let el=$('#map');if(!el)return;focusPin=idx;
let width=el.clientWidth,height=el.clientHeight,coords=stops.map(({k})=>{let [, ,y,x]=P[k];return [(x+180)/360,(1-Math.asinh(Math.tan(y*Math.PI/180))/Math.PI)/2]});
let x=coords.map(v=>v[0]),y=coords.map(v=>v[1]),lo=Math.min(...x),hi=Math.max(...x),top=Math.min(...y),btm=Math.max(...y);
let center=idx===-1?[(lo+hi)/2,(top+btm)/2]:coords[idx],z=idx===-1?Math.min(14,Math.floor(Math.log2(Math.min((width-80)/(hi-lo),(height-90)/(btm-top))/256))):15;
let size=256*2**z,x0=center[0]*size-width/2,y0=center[1]*size-height/2;
let dots=coords.map(([a,b])=>[a*size-x0,b*size-y0]),pins=[],out='',line='';
for(let i=Math.floor(x0/256);i<=Math.floor((x0+width)/256);i++)for(let j=Math.floor(y0/256);j<=Math.floor((y0+height)/256);j++)out+='<img alt="" referrerpolicy="strict-origin-when-cross-origin" onerror="this.remove()" src="https://tile.openstreetmap.org/'+z+'/'+i+'/'+j+'.png" style="left:'+(256*i-x0)+'px;top:'+(256*j-y0)+'px">';
dots.forEach(([a,b],i)=>{if(i){let [f,g]=dots[i-1];line+='<path d="M'+f+' '+g+'L'+a+' '+b+'" stroke="#0b6b66" stroke-width="3.2" '+(stops[i].state==='선택'||stops[i-1].state==='선택'?'stroke-dasharray="5 5"':'')+'/>'}
if(a<-12||b<-12||a>width+12||b>height+12)return;
let u=a,v=b;for(let n=0;n<80&&pins.some(p=>Math.hypot(u-p[0],v-p[1])<32);n++){u=a+Math.cos(n*2.4)*(34+n*.9);v=b+Math.sin(n*2.4)*(34+n*.9);u=Math.min(width-17,Math.max(17,u));v=Math.min(height-18,Math.max(29,v))}
pins.push([u,v,i]);line+='<path d="M'+a+' '+b+' L'+u+' '+v+'" stroke="#203b49"/><circle cx="'+a+'" cy="'+b+'" r="3" fill="#142e43"/>'});
el.innerHTML=out+'<svg width="100%" height="100%">'+line+'</svg>'+pins.map(([a,b,i])=>'<button class="pin '+(stops[i].state==='선택'?'alt':'')+'" style="left:'+a+'px;top:'+b+'px" aria-label="'+(i+1)+' '+P[stops[i].k][0]+'" onclick="popup(\''+stops[i].k+'\')">'+(i+1)+'</button>').join('')+'<span class="mapnote">'+(idx<0?'북 ↑ · 방문 순서':'북 ↑ · '+(idx+1)+'번 주변')+'</span><span class="credit">'+A('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')+'</span>';
}
window.addEventListener('resize',()=>{if(tab===2)drawMap(focusPin)});
function distances(epoch){if(!navigator.geolocation||!$('#content [data-dist]'))return;
navigator.geolocation.getCurrentPosition(({coords:c})=>{if(gen!==epoch||tab!==1)return;let rad=Math.PI/180;
document.querySelectorAll('[data-dist]').forEach(s=>{let k=s.dataset.dist;if(!geoSources[k])return;let [,,y,x]=P[k];let v=Math.sin((c.latitude-y)*rad/2)**2+Math.cos(c.latitude*rad)*Math.cos(y*rad)*Math.sin((c.longitude-x)*rad/2)**2;
let m=10*Math.round(1274200*Math.asin(Math.min(1,Math.sqrt(v))));s.innerHTML=A('https://www.google.com/maps/dir/?api=1&destination='+y+','+x+'&travelmode=walking',m+'m')})},()=>{},{timeout:12000,maximumAge:0})}
function forecasts(){$('#forecast').innerHTML=A('https://www.weather.go.kr/','기상청에서 지역 예보 확인')}
function weather(v){save('weather.'+d,v);render()}
function change(i,swipe=false){
if(i<0||i>3)return;
let diff=i-dayIndex,old=$('#content'),move=diff&&swipe&&!matchMedia('(prefers-reduced-motion: reduce)').matches,ghost;
if(move){ghost=old.cloneNode(true);ghost.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));ghost.removeAttribute('id');ghost.className='ghost';ghost.inert=true;old.after(ghost)}
dayIndex=i;if(tab>2)tab=0;render();
if(move){const step=Math.sign(diff)*Math.min(innerWidth,780);ghost.animate([{transform:'none'},{transform:'translateX('+(-step)+'px)'}],{duration:220,easing:'ease-out'}).finished.finally(()=>ghost.remove());old.animate([{transform:'translateX('+step+'px)'},{transform:'none'}],{duration:220,easing:'ease-out'})}
up()}
function up(){if(scrollY>=$('header').offsetHeight)scrollTo(0,$('header').offsetHeight)}
function navigate(t){tab=t;render();up()}
function render(){
gen++;d=dayIndex;day=trip.days[d];w=get('weather.'+d,0);
choices=meals[d].map((m,i)=>{let k=get('meal.'+d+'.'+i,null);return m.slice(2).includes(k)?k:m[2]});
rows=plan(d,w,choices);
$('#dates').innerHTML=trip.days.map((x,i)=>button(x.label,'change('+i+')',d===i)).join('');$('#dates .on').scrollIntoView({block:'nearest',inline:'nearest'});
$('#tabs').innerHTML=views.map((name,i)=>button('<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" d="'+icons[i]+'"/></svg>'+name,'navigate('+i+')',tab===i)).join('');
$('#content').innerHTML=[events,dining,routes,hotels,prep][tab]();$('#announce').textContent=(tab<3?day.label:'전체')+' '+views[tab];
if(tab===2)drawMap();if(tab===1)distances(gen);if(!tab)forecasts(gen)}
let start;const panel=$('main');panel.addEventListener('touchstart',e=>{start=tab<3&&e.touches.length===1&&!e.target.closest('a,button,input,.food,.map,dialog,summary')?e.touches[0]:null},{passive:true});panel.addEventListener('touchcancel',()=>start=null);panel.addEventListener('touchend',e=>{if(!start)return;let a=e.changedTouches[0].clientX-start.clientX,b=e.changedTouches[0].clientY-start.clientY;start=null;if(Math.abs(a)>=80&&Math.abs(a)>=1.8*Math.abs(b))change(d-Math.sign(a),true)},{passive:true});
if('serviceWorker' in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();let b=$('#install');b.hidden=false;b.onclick=()=>{e.prompt();b.hidden=true}})}
render();
