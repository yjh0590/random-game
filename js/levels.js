const Balance=(()=>{
 const presets={
 easy:{name:'입문',duration:1.3,step:.03,cap:1.5,rate:.7,max:.32,tip:'제한 시간 +30% · 친구 실수 적게 · 일반 룰'},
 base:{name:'기존',duration:1,step:.06,cap:2,rate:1,max:1,tip:'원래 속도와 실수 확률 · 매 판 무작위 룰'},
 fast:{name:'도전',duration:.9,step:.06,cap:2,rate:1.15,max:.55,tip:'제한 시간 −10% · 친구 실수 자주 · 일반 룰'}
 };
 let mode='easy';
 const current=()=>presets[mode];
 const info={
 g31:['쉬움','숫자 고르기','1~3개 중 골라서 31을 피하세요. 내 차례에는 시간제한이 없고, 설정에 따라 친구가 생각하는 시간만 바뀌어요.'],
 ddalgi:['쉬움','박자 맞히기','첫 차례는 4박 중 마지막 한 번만 탭하세요. 친구가 틀렸을 때도 같은 버튼으로 잡아요.'],
 fruit:['보통','과일 순서','노란 칸마다 한 번씩 눌러요. 발음은 채점하지 않아요.'],
 reverse:['어려움','거꾸로 말하기','기딸, 근당 순서로 말하며 노란 칸을 탭해요. 판정은 탭으로만 해요.'],
 whale:['어려움','두 번 탭','분홍 칸은 한 박에 두 번, 노란 칸은 한 번 눌러요.'],
 eomok:['보통','단어 선택','내 이름이 불리면 범주에 맞는 단어를 눌러요. 이미 쓴 단어는 피하세요.'],
 gongsan:['보통','채팅 명령','수령이면 채팅에 친구 이름과 명령을 함께 입력하세요. 이름을 빼면 무작위로 지목해요.'],
 hoppang:['어려움','글자·반응','다음 글자를 누르고 조합에 따라 내 차례에만 으악을 눌러요.'],
 shoot:['쉬움','인원 세기','목표 인원에 한 명이 부족할 때만 일어나기를 눌러요.'],
 subway:['보통','역 이름 입력','노선을 고르고 아직 나오지 않은 역 이름을 입력하세요.'],
 hunmin:['보통','초성 입력','제시된 두 초성으로 시작하는 단어를 채팅에 쓰세요.'],
 apart:['쉬움','사람 맞히기','게임에서 알려 준 친구부터 1층으로 세고, 마지막 층에 걸릴 사람을 누르세요.'],
 gongchil:['보통','순서·반응','빵을 맞은 사람 양옆만 으악을 눌러요.'],
 banny:['보통','지목·반응','친구를 눌러 넘겨요. 지목된 사람의 양옆이라면 당근당근을 눌러요.'],
 orange:['보통','길게 누르기','버튼이나 스페이스바를 길게 눌러 노란 선을 넘긴 뒤, 끝에 닿기 전에 떼세요.'],
 chulseok:['쉬움','이름 확인','화면에 나온 이름이 내 이름일 때만 네! 버튼을 눌러요.'],
 janchigi:['보통','연타','버튼이나 스페이스바를 1~3번 연속으로 치고 잠깐 멈추면 횟수가 확정돼요.'],
 janchigi2:['어려움','빠른 연타','제한 시간 안에 1~3번 연타하세요. 마지막 입력 뒤 잠깐 멈추면 확정돼요.'],
 pado:['쉬움','방향 선택','왼쪽이나 오른쪽으로 쓸거나 방향키를 누르세요.'],
 namu:['어려움','지목·반응','지목받거나 양옆이면 휘이 하아를 눌러요. 지목받았다면 그다음 친구도 고르세요.'],
 sam69:['쉬움','숫자·박수','말하기는 엔터, 박수는 스페이스바예요. 33은 두 번 쳐요.'],
 ultra69:['어려움','음절·박수','한 음절씩 넘겨요. 여섯은 두 음절 모두 박수예요.'],
 mecanderv:['보통','동작 선택','선창자가 보여준 동작과 다른 버튼을 눌러요.'],
 egamyeon:['어려움','기억·채팅','기존 목록을 순서대로 입력한 뒤 새 물건 하나를 띄어쓰기로 붙여요.'],
 hongsam:['보통','동시 지목','이름이 불리면 친구를 누르세요. 두 사람이 같은 친구를 고르면 그 친구가 리더예요.'],
 doublemotion:['어려움','동작·지목','동작 두 개를 고르고 다음 친구를 눌러요.'],
 deathgame:['어려움','경로 예측','술래면 숫자를 고르고, 다른 사람이 술래면 화살표를 따라가서 마지막 사람을 맞히세요.'],
 pado2:['보통','방향·길게 누르기','방향 지시는 쓸기나 방향키로, 전체 원샷은 길게 눌러 노란 선을 넘긴 뒤 떼세요.'],
 record:['쉬움','제목 입력','앞에서 나오지 않은 노래 제목을 채팅에 입력하세요.']
 };
 function set(value){
  if(!presets[value])return;
  mode=value;
  REC_KEY=recordKey(mode);
  for(const key of Object.keys(REC)) delete REC[key];
  try{Object.assign(REC,JSON.parse(localStorage.getItem(REC_KEY)||'{}'))}catch{}
  document.querySelector('#rank-screen h1').textContent=current().name+' 기록';
  const lib=document.getElementById('explain-screen')?.shadowRoot;
  lib?.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
  if(lib)lib.getElementById('mode-tip').textContent=current().tip;

 }
 function chance(rate,mult,drunk,party){return Math.min(current().max,rate*mult*(1+.4*drunk)*(party?2:1)*current().rate)}
 return {info,current,set,chance,get id(){return mode},delay:v=>v*current().duration,speed:t=>Math.min(current().cap,1+current().step*t)}
})();
function recordKey(mode){return mode==="base"?"random-game-rec":"random-game-rec-"+mode}
