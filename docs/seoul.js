'use strict';
// Seoul parking and rail legs only. Keep the island route map focused on Jeju.
(()=>{
Object.assign(P,{
park:['개화산역 공영주차장','서울 강서구 방화동 845',37.572,126.807],
ghs:['개화산역','5호선 개화산역',37.572,126.807],
gms:['김포공항역','5호선 김포공항역',37.562,126.801],
});
U.park='https://www.sisul.or.kr/open_content/parking/bbs/bbsMsgDetail.do?bcd=parking&msg_seq=33';
const seoulLegs={
  0:[
    ['09:55','park','개화산역 공영주차장 도착','서울 강서구 방화동 845. 차를 주차하고 구역 번호를 사진으로 남겨 두세요. 짐과 교통카드를 챙겨 5호선 개화산역으로 이동합니다.'],
    ['10:10','ghs','개화산역 → 김포공항역','5호선 마천·하남검단산 방면으로 한 정거장 이동하세요. 김포공항역에서 국내선 표지를 따라 엘리베이터와 무빙워크를 이용하세요.']
  ],
  3:[
    ['14:10','gmp','수하물 수령 후 지하철로 이동','짐을 찾으면 5호선 김포공항역 표지를 따라 이동하세요. 도착이 늦어지면 이후 일정도 그만큼 늦추세요.'],
    ['14:25','gms','김포공항역 → 개화산역','5호선 방화 방면으로 한 정거장 이동하세요. 개화산역에서 내려 공영주차장으로 돌아갑니다.'],
    ['14:35','park','개화산역 공영주차장 · 차 찾기','주차 위치 사진을 보고 차를 찾으세요. 환승 할인을 받으려면 하차 후 30분 안에 지하철에서 쓴 교통카드를 정산기에 찍어 결제하세요.'],
    ['14:45','park','자가용으로 귀가','짐을 싣고 주차장을 나와 집으로 출발하세요.']
  ]
};
const parkingTask=['parkcheck','출발 전','개화산역 공영주차장 확인','서울 강서구 방화동 845 · 24시간 운영. 3박 4일 주차 요금과 환승 할인 조건을 확인하고 교통카드를 준비하세요.','park'];

tasks.unshift(parkingTask);
function seoulRoute(){
 if(!seoulLegs[d])return '';
 const outbound=d===0;
 const steps=seoulLegs[d].map(([time,k,title])=>'<p><b>'+time+'</b> · '+title+'</p>').join('');
 return '<article class="box"><div class="label">서울 · 5호선 한 정거장 · 이동 시각은 목표</div><h3>'+(outbound?'개화산역 → 김포공항역':'김포공항역 → 개화산역')+'</h3><p><b>'+(outbound?'마천·하남검단산 방면':'방화 방면')+'</b> · '+(outbound?'김포공항역 하차 후 국내선 표지를 따라가세요.':'개화산역 하차 후 주차장으로 이동하세요.')+'</p>'+steps+(outbound?'<p><b>10:40</b> · 김포공항 국내선 도착</p>':'')+'<p>열차 대기와 도보를 포함한 계획입니다. 짐이 있으면 엘리베이터를 이용하세요.</p><div class="links">'+A(naver('ghs'),'개화산역')+A(naver('gms'),'김포공항역')+'</div><h3>개화산역 공영주차장</h3><p>서울 강서구 방화동 845 · 24시간 운영</p><p>환승 할인을 받으려면 하차 후 30분 이내에 지하철 이용 카드를 정산기에 찍어 결제하세요. 출발 전 요금과 할인 조건을 확인하세요.</p>'+links('park')+'</article>';
}

trip.days[0].title='개화산역에서 김포공항을 거쳐 성산으로';
trip.days[0].intro='09:55 공영주차장에 주차하고 5호선으로 김포공항까지 한 정거장 이동해요. '+trip.days[0].intro;
trip.days[3].title='폴스타 반납 후 개화산역에서 차 찾기';
trip.days[3].intro+=' 김포공항에서 5호선을 타고 개화산역에서 차를 찾아 귀가해요.';
const basePlan=plan, baseRoutes=routes;
plan=function(dayNumber,weatherMode,foodChoices){
 const items=basePlan(dayNumber,weatherMode,foodChoices);
 if(!seoulLegs[dayNumber])return items;
 const rail=seoulLegs[dayNumber].map(([time,k,title,note])=>({time,k,title,note,state:'목표'}));
 if(dayNumber===0){
   Object.assign(items[0],{from:'10:10',mode:'5호선·대기·도보',title:'김포공항 국내선 도착'});
   return rail.concat(items);
 }
 items[items.length-1].note='수하물 찾는 곳으로 이동하세요.';
 return items.concat(rail);
};
routes=function(){
 if(!seoulLegs[d])return baseRoutes();
 const all=rows;
 try{
   rows=all.filter(r=>!['park','ghs','gms'].includes(r.k));
   const jeju=baseRoutes().replace('<h2>오늘의 이동</h2>','<h2>제주 이동 경로</h2>');
   return d===0?jeju.replace('<h2>제주 이동 경로</h2>',seoulRoute()+'<h2>제주 이동 경로</h2>'):jeju+seoulRoute();
 }finally{rows=all;}
};
render();
})();
