(()=>{
 const $=id=>document.getElementById(id);
 const friends=SEAT_LOOK.slice(1);
 const scenes=[
  ['look','눈치 보기',['누구 차례지?','집중해.','나… 아니지?']],
  ['yay','응원',['완전 잘해!','제법인데?','와, 해냈어!']],
  ['oops','당황',['앗, 한 번 더!','…내가?','한 박 놓쳤어!']],
  ['joke','장난',['메롱~','다 봤다.','풉… 미안!']]
 ];
 addScreen(`<section class="screen hidden" id="friends-screen">
  <main id="studio">
   <header><button id="toLobby">← 홈</button><h1>우리 과 친구들</h1><button id="motionSwitch" aria-pressed="false">동작 멈춤</button></header>
   <div id="cast">${friends.map(({face,look})=>`<article class="friend face-${face}" data-face="${face}"><p></p>${doodleSVG(face,look)}<h2>${PERSONA[face].name}</h2></article>`).join('')}</div>
   <nav aria-label="표정 고르기">${scenes.map(([key,label])=>`<button data-scene="${key}">${label}</button>`).join('')}</nav>
   <footer><button id="playParty">실전 술자리 입장 <span aria-hidden="true">›</span></button></footer>
  </main></section>`);
 const studio=$('studio'),lab=$('friends-screen'),table=$('table-r');
 const paths=(d,fill="none",w=4)=>`<path d="${d}" fill="${fill}" stroke-width="${w}"/>`;
 const ellipse=(x,y,rx,ry,c='#36223c',w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke-width="${w}"/>`;
 const both=s=>s+'<g transform="translate(140 0) scale(-1 1)">'+s+'</g>';
 const eye=(x,y)=>ellipse(x,y,5.6,7.5)+ellipse(x+1.6,y-2,1.8,2.2,'white');
 const glint=paths('M0 -10 Q2 -2 9 0 Q2 2 0 11 Q-2 2 -9 0 Q-2 -2 0 -10Z','#ffdf59',2.4);
 const spark= (x,y,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${glint}</g>`;
 const heart=paths('M0 8C-27 -7 -6 -17 0 -7C6 -17 27 -7 0 8Z','#ff657f',2.6);
 const smile=paths('M56 80Q70 86 84 80Q82 101 70 101Q58 101 56 80Z','#b62d58',3.5)+ellipse(70,95,7,3.9,'#ff91ac');
 const happy=both(paths('M37 71 Q45 56 53 71','none',5));
 const nose=paths('M63 78Q70 76 77 78L70 83Z','#36223c',2);
 const muzzle=ellipse(70,85,21,16,'#fff2ca')+nose;
 const bashful=both(paths('M31 86l3 -5M39 86l3 -5M47 86l3 -5','none',2)).replaceAll('<path','<path stroke="#eb5865"');
 const whiteEyes=both(ellipse(46,68,10,11,'#fffefa',3.2)+ellipse(46,69,3,4));
 const dotEyes=both(eye(46,69));
 const earsUp=both(paths('M36 54Q41 47 51 50','none',3.5));
 const fear=paths('M59 93Q70 85 81 93','none',3.5);

 const tears=both(paths('M36 73Q21 93 35 93Q44 93 36 73Z','#89e9ff',2.5));
 const drop=paths('M106 43Q92 62 106 65Q119 65 106 43Z','#80daf8',2.7)+ellipse(104,56,2,3,'white');
 const wink=paths('M101 60L87 67L101 72','none',5);
 const faces={
  funny:{
   look:dotEyes+paths('M60 82Q70 92 80 82')+earsUp,
   yay:both(ellipse(46,69,10,11)+spark(46,69,.77))+smile,
   oops:whiteEyes+earsUp+ellipse(70,90,8,10,'#cc4368',3)+drop,
   joke:eye(45,68)+wink+paths('M54 81Q66 91 84 79')+paths('M66 86Q67 108 79 100Q84 98 79 83Z','#ff6380',3)+paths('M74 87L75 91','none',2)
  },
  scary:{
   look:dotEyes+paths('M37 54L54 59M85 58L102 53')+muzzle+paths('M70 83V88Q64 94 58 87M70 88Q76 94 82 87','none',3),
   yay:happy+muzzle+paths('M60 85Q70 91 80 85Q70 108 60 85Z','#e35159',3),
   oops:whiteEyes+earsUp+muzzle+paths('M60 91H80','none',3)+drop,
   joke:paths('M35 56L54 60M86 53Q95 44 101 51M37 66H55M86 66H102')+both(ellipse(47,69,5,4.5))+muzzle+paths('M57 87Q76 95 85 82','none',3.3)
  },
  sad:{
   look:dotEyes+paths('M36 56L50 51M89 51L103 56')+nose+fear,
   yay:happy+nose+smile+both(ellipse(34,75,4,3,'#74dfff',1.7)),
   oops:both(paths('M37 63Q50 62 53 67Q47 75 36 72','none',4))+nose+fear+tears,
   joke:both(paths('M38 62L52 68L38 72','none',4.6))+nose+paths('M57 86Q64 94 70 83Q76 94 83 86','none',3)+bashful
  }
 };
 function marks(face,m){
  if(m==='look')return '';
  if(m==='oops')return paths('M6 22L-1 5L10 12L15 -2L22 19','#ffe964',3);
  if(m==='yay')return spark(4,48)+spark(132,26,.83)+spark(142,45,.55);
  if(face==='funny')return '<g transform="translate(125 26) rotate(20)">'+heart+'</g>';
  if(face==='scary')return spark(103,65,.9);
  return paths('M125 54L137 44M129 64L144 62M132 73L141 78','none',4);
 }
 function rig(el,face){
  const svg=el.querySelector('.mascot');
  if(!svg||svg.classList.contains('rig'))return;
  svg.classList.add('rig');
  el.dataset.face=face;
  const gaze=svg.querySelector('.gaze');
  for(const [m,art] of Object.entries(faces[face])){
   gaze.insertAdjacentHTML('beforeend','<g class="emotion '+m+'">'+(m==='look'?'<g class="sidelong">'+art+'</g>':art)+'</g>');
   svg.querySelector('.nod').insertAdjacentHTML('beforeend','<g class="accent '+m+'">'+marks(face,m)+'</g>');
  }
 }
 const actors=[...studio.querySelectorAll('article')];
 actors.forEach(el=>rig(el,el.dataset.face));
 let current='joke';
 function preview(key){
  const [,,speech]=scenes.find(s=>s[0]===key);
  current=key;
  studio.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scene===key));
  actors.forEach((el,i)=>{
   el.querySelector('p').textContent=speech[i];
   delete el.dataset.act;void el.offsetWidth;el.dataset.act=key;
   pose(el,key==='yay'?['thumbL','clap','thumbR'][i]:key==='joke'?['thumbR','thumbL',null][i]:null)
  });
 }
 studio.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>preview(b.dataset.scene));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function pause(on){
  document.body.classList.toggle('quietFriends',on);
  $('motionSwitch').setAttribute('aria-pressed',on);
  $('motionSwitch').textContent=on?'동작 재생':'동작 멈춤';
 }
 function respectMotion(){ $('motionSwitch').disabled=reduced.matches;pause(reduced.matches);if(reduced.matches)$('motionSwitch').textContent='동작 줄임' }
 respectMotion();reduced.addEventListener('change',respectMotion);
 $('motionSwitch').onclick=()=>pause(!document.body.classList.contains('quietFriends'));
 function gallery(){showScreen('friends-screen');preview(current)}
 $('playParty').onclick=()=>showScreen('start-screen');
 $('toLobby').onclick=()=>showScreen('home-screen');
 const again=document.createElement('button');
 again.id='meetAgain';again.textContent='표정 다시 보기';again.onclick=gallery;
 $('entry').querySelector('header').append(again);
 function seats(){return [...table.querySelectorAll('.seat:not(.me)')]}
 function setup(){
  for(const el of seats()){
   const who=friends.find(({face})=>el.classList.contains('face-'+face));
   if(who)rig(el,who.face)
  }
 }
 new MutationObserver(setup).observe(table,{childList:true});
 const timers=new WeakMap();
 function act(el,key,duration){
  clearTimeout(timers.get(el));
  el.dataset.act=key;
  timers.set(el,setTimeout(()=>delete el.dataset.act,duration));
 }
 // Only celebrate a complete, judged player turn. An NPC's pending error stays secret.
 new MutationObserver(()=>{
  if(!R||R.failed||!R.curTurn?.isHuman||!R.events.length||!R.events.every(e=>e.done)||R.rewardShown===R.turnIdx)return;
  R.rewardShown=R.turnIdx;
  for(const el of seats())act(el,'yay',Math.min(780,R.iv*1.28))
 }).observe($('beat-row'),{subtree:true,attributeFilter:['class']});
 window.friendResult=loser=>{
  if(!R||!table.contains(loser.el))return;
  for(const el of seats())act(el,el===loser.el?'oops':'joke',1400)
 };
 const state=window.render_game_to_text;
 window.render_game_to_text=()=>JSON.stringify({...JSON.parse(state()),expressions:(lab.classList.contains('hidden')?seats():actors).map(el=>[el.dataset.face,el.dataset.act||'idle'])});

})();
