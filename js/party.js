(()=>{
const by=id=>document.getElementById(id);
const lobby=by('start-screen'), live=by('rhythm-screen');
const entry=document.createElement('section');
entry.id='entry';document.body.append(entry);
entry.innerHTML='<header><h1>오늘의 술자리</h1></header><div id="guests"></div><label for="name-input">친구들이 뭐라고 부르면 될까?</label><footer><button id="quick">딸기 게임 바로 시작</button></footer>';
entry.querySelector('header').prepend(lobby.querySelector('[data-home]'));
entry.querySelector('footer').before(by('name-input'));
entry.querySelector('footer').append(by('start-btn'));
by('start-btn').textContent='입장 구호부터 시작';
by('name-input').placeholder='이름 입력 · 생략하면 게스트';
lobby.replaceChildren(entry);
const comments={funny:'한 번씩 더 외쳐',scary:'실수가 드물어',sad:'한 박씩 놓쳐'};
for(const {face,look} of SEAT_LOOK.slice(1)){
 const guest=document.createElement('article');
 guest.className='pose-'+({funny:'thumbL',scary:'clap',sad:'thumbR'}[face]);
 guest.innerHTML=doodleSVG(face,look)+'<div><strong>'+PERSONA[face].name+'</strong><span>'+comments[face]+'</span></div>';
 by('guests').append(guest)
}
by('quick').onclick=()=>{playerName=by('name-input').value.replace(/[<>&"']/g,'').trim()||'게스트';launchGame('ddalgi')};

const box=document.createElement('section');box.id='booth';
const top=document.createElement('header');
top.append(live.querySelector('[data-menu]'),by('r-title'));
const info=live.querySelector('.round-info');
const next=document.createElement('span');next.id='upNext';
const skip=document.createElement('button');skip.textContent='도입부 건너뛰기';skip.id='skipIntro';
info.append(next,skip);
box.append(top,by('table-r'),info,by('beat-row'),by('r-msg'),by('tap-btn'),live.querySelector('.btn-row'));
live.append(box);
const chat=by('chat-toggle'), gauge=by('drunk-gauge');
const syncHeader=()=>{
 if(live.classList.contains('hidden')){if(chat.parentNode===top)document.body.append(chat,gauge)}
 else if(chat.parentNode!==top){top.insertBefore(chat,by('r-title'));top.append(gauge)}
};
new MutationObserver(syncHeader).observe(live,{attributes:true,attributeFilter:['class']});
function update(){
 if(!R)return;
 skip.hidden=R.introBeats===0||R.turnIdx>=0||R.failed;
 next.textContent='';
 if(R.failed)return;
 if(R.turnIdx<0){if(skip.hidden)next.textContent='첫 차례 · 나';return}
 const following=R.seats[(R.startSeat+R.turnIdx+1)%R.seats.length];
 next.textContent='다음  →  '+(following.isHuman?'나':following.name);
 if(!R.curTurn.isHuman)by('lyric').textContent='';
 if(!by('tap-btn').disabled)by('tap-btn').textContent=R.curTurn.isHuman?R.cfg.tap:'실수 잡기';
}
new MutationObserver(update).observe(by('r-round'),{childList:true});
skip.onclick=()=>{
 if(!R||R.failed||R.turnIdx>=0)return;
 R.introBeats=0;R.gb=-4;R.nextT=performance.now()+350;
 by('table-r').classList.remove('singing');
 by('r-round').textContent='준비 4박';by('lyric').textContent='';
 buildBeatRow(4);skip.blur()
};
const old=window.render_game_to_text;
window.render_game_to_text=()=>R?JSON.stringify({screen:'rhythm',game:R.key,beat:R.gb,turn:R.curTurn?.name,next:next.textContent,round:by('r-round').textContent,action:by('tap-btn').textContent,failed:R.failed}):old();

})();
