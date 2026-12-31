(()=>{
 const lib=$('explain-screen').shadowRoot;

 for(const [title,id] of [['친구들 표정','friends-screen'],['리듬 연습과 소리','sound-screen']]){
  document.getElementById('open-'+id).onclick=()=>showScreen(id)
 }

 lib.querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>Balance.set(button.dataset.mode));
 Balance.set('easy');
 const rewrite=(key,lines)=>gamesByKey[key].rules=lines;
 rewrite('apart',['1층인 친구부터 나 → 왼쪽 → 맞은편 → 오른쪽 순으로 한 층씩 세세요.','시간 안에 마지막 층의 주인을 고르세요. 내 자리라면 나! 버튼이나 ↓ 키를 누르세요.','맞히면 손이 빠지는 순서를 보여주고 다음 라운드로 넘어가요.']);
 rewrite('deathgame',['내가 술래면 숫자를 골라요. 그만큼 따라가서 내게 돌아오면 벌칙이에요.','친구가 술래면 그 친구부터 화살표를 따라가 마지막 사람을 맞히세요. 내 자리면 나! 버튼을 누르세요.']);
 gamesByKey.orange.rules[1]='노란 선을 넘겨야 성공해요. 게이지 끝을 넘기거나 늦게 떼면 실패해요.';
 gamesByKey.gongsan.rules[1]='수령이 되면 채팅으로 이름과 명령을 입력하세요.';
 gamesByKey.janchigi.rules[1]='연타가 끝나면 횟수에 따라 다음 친구가 정해져요.';
 gamesByKey.pado2.rules[1]='친구가 내린 지시는 방향을 맞추거나 버튼을 길게 눌러 수행해요.';
 for(const k of Object.keys(RGAMES))gamesByKey[k].rules=gamesByKey[k].rules.map(s=>s.replace('걸렸다!','실수 잡기'));
 const render=window.render_game_to_text;
 window.render_game_to_text=()=>JSON.stringify({...JSON.parse(render()),difficulty:Balance.id});

 $('chat-input').addEventListener('focus',e=>{e.currentTarget.maxLength=GX?.key==='egamyeon'&&chatAsk?1024:60});

 showScreen('home-screen');

})();
function loadScriptFile(src){
 return new Promise((resolve,reject)=>{const tag=document.createElement('script');tag.src=src;tag.onload=resolve;tag.onerror=reject;document.head.append(tag)});
}
async function localRecording(){await loadScriptFile('sounds/local-chant.js');return window.localChant}
let guideReady;
function ensureGuide(){
 return guideReady ??= loadScriptFile('sounds/guide.js').then(()=>true,()=>{
   guideReady=null;
   return false;
 });
}

window.homeReady=true;
if(window.pendingHome)document.getElementById(window.pendingHome)?.click();
