(()=>{
 const el=id=>document.getElementById(id);
 const beats=['knee','clap','thumb','right'];
 const who=['funny','scary','sad'];
 const labels=['무릎','박수','왼손','오른손'];
 const names=['뿅!','톡!','뽀롱!'];
 const icon='<svg aria-hidden="true" viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 13H2v6h4l8 6V7L5 13Z" fill="currentColor"/><path d="M20 11q5 5 0 10M25 6q9 10 0 20"/></svg>';
 const effects=[['perfect','딱 맞음'],['fail','실패'],['clink','실수 잡기']];
 addScreen(`<section class="screen hidden" id="sound-screen">
 <main id="mixer">
 <header><button id="soundBack">← 홈</button><h1>리듬 연습실</h1><button id="mixOpen" aria-label="효과음 설정">${icon} 설정</button></header>
 <div id="players">${who.map((face,i)=>`<button data-fx="${face}" class="sampler face-${face}"><span>${names[i]}</span>${doodleSVG(face,1-i)}<b>${PERSONA[face].name}</b></button>`).join('')}</div>
 <article>
 <div class="compare"><div id="ab"><button id="classic" aria-pressed="false">기존 소리</button><button id="newTone" aria-pressed="true">새 소리</button></div>
 <div id="demos">${effects.map(([id,s])=>`<button data-fx="${id}">${s}</button>`).join('')}</div></div>
 <div id="pads">${beats.map((k,i)=>`<button data-fx="${k}"><small>${i+1}박</small><b>${labels[i]}</b></button>`).join('')}</div>
 <p id="readout" role="status">친구나 박자 칸을 눌러 소리를 들어보세요.</p>
 <div id="hitLine"><button id="strikePad">4박 연습 시작 <kbd>Space</kbd></button><button id="cancelBeat" hidden>중단</button></div>
 <button id="takeSeat">실전 술자리로 가기 ›</button>
 </article></main></section>`);
 const options=document.createElement('dialog');options.id='soundsDialog';
 options.innerHTML='<h2>리듬 게임 효과음</h2>'+[['beat','박자'],['friends','친구들'],['action','내 입력과 판정']].map(([id,label])=>`<label>${label}<input aria-label="${label}" type="range" value="85" data-channel="${id}"><output>85%</output></label>`).join('')+'<div><button id="silence" aria-pressed="false">모두 끄기</button><button id="mixDone">완료</button></div>';
 document.body.append(options);
 const screen=el('sound-screen'),pad=el('strikePad'),out=el('readout'),stop=el('cancelBeat');
 const cards=[...el('pads').children],friends=[...el('players').children];
 const inputs=[...options.querySelectorAll('input')];
 let classic=false,muted=false,bank,round=null,raf=0;
 const sync=()=>{
  if(!bank)return;
  bank.level('master',muted?0:.78);
  for(const input of inputs)bank.level(input.dataset.channel,(input.valueAsNumber/100)**2)
 };
 function sound(k){
  try{const ctx=audio();if(!bank){bank=createTableSounds(ctx);sync()}bank.fire(k,ctx.currentTime,classic)}
  catch{if(!screen.classList.contains('hidden'))out.textContent='소리를 재생할 수 없어 화면으로 박자를 표시해요.'}
 }
 window.tableEffect=sound;
 el('mixOpen').onclick=()=>options.showModal();
 el('mixDone').onclick=()=>options.close();
 el('silence').onclick=()=>{
  muted=!muted;sync();el('silence').setAttribute('aria-pressed',muted);
  el('silence').textContent=muted?'소리 켜기':'모두 끄기';
  el('mixOpen').innerHTML=muted?'음소거':icon+' 설정';
  if(!muted)sound('clap')
 };
 for(const input of inputs){
  input.oninput=()=>{input.nextElementSibling.value=input.value+'%';sync()};
  input.onchange=()=>sound(({beat:'clap',friends:'funny',action:'perfect'})[input.dataset.channel])
 }
 let last='funny';
 const pulses=new WeakMap();
 function pulse(node){
  clearTimeout(pulses.get(node));node.classList.remove('thump');void node.offsetWidth;node.classList.add('thump');
  pulses.set(node,setTimeout(()=>node.classList.remove('thump'),235))
 }
 function sample(btn){
  if(round)return;
  clear();
  last=btn.dataset.fx;sound(last);pulse(btn);
  const i=beats.indexOf(last);
  if(i>=0)friends.forEach(f=>pose(f,POSES[i]));
  const label=[...btn.children].filter(c=>c.tagName!=='svg').map(c=>c.textContent).join(' ')||btn.textContent.trim();out.textContent=label+' · '+(muted?'음소거':classic?'기존 소리':'새 소리')
 }
 const samples=[...screen.querySelectorAll('[data-fx]')];
 for(const btn of samples)btn.onclick=()=>sample(btn);
 for(const btn of [el('classic'),el('newTone')])btn.onclick=()=>{
  classic=btn.id==='classic';el('classic').setAttribute('aria-pressed',classic);el('newTone').setAttribute('aria-pressed',!classic);
  sample(samples.find(b=>b.dataset.fx===last))
 };
 function lock(on){
  for(const b of [...samples,el('mixOpen'),el('classic'),el('newTone')])b.disabled=on;
  stop.hidden=!on;
 }
 function clear(){
  cards.forEach((card,i)=>{card.className='';card.firstChild.textContent=(i+1)+'박';card.lastChild.textContent=labels[i]});
  friends.forEach(f=>pose(f,null))
 }
 function end(finished=false){
  if(!round)return;
  cancelAnimationFrame(raf);lock(false);
  const taps=round.taps;round=null;
  if(!finished){clear();out.textContent='준비되면 다시 시작하세요.'}
  else{
   taps.forEach((v,i)=>{if(v===null){cards[i].classList.add('miss');cards[i].lastChild.textContent='놓침'}});
   const hits=taps.filter(v=>v!==null);
   const mean=hits.length?Math.round(hits.reduce((s,v)=>s+Math.abs(v),0)/hits.length):0;
   out.textContent=hits.length+' / 4박 성공'+(hits.length?' · 평균 오차 '+mean+'ms':' · 무릎부터 한 번씩 눌러요.');
   if(hits.length<4)sound('fail')
  }
  cards.forEach(c=>c.classList.remove('on'));
  pad.innerHTML='다시 연습 <kbd>Space</kbd>'
 }
 const iv=625;
 function draw(){
  if(!round)return;
  const t=performance.now()-round.t0;
  if(t>=7.5*iv){end(true);return}
  const beat=Math.floor(t/iv);
  if(beat>=0&&round.index!==beat){
   round.index=beat;
   const i=beat%4;
   cards.forEach((c,j)=>c.classList.toggle('on',j===i));
   friends.forEach(f=>pose(f,POSES[i]));
   sound(beats[i]);
   if(beat<4)pad.textContent='준비 '+(4-beat);
   else if(beat===4&&!round.taps.some(v=>v!==null))out.textContent='한 박에 한 번씩 눌러요.'
  }
  if(beat>=4&&pad.textContent!=='지금 탭!')pad.textContent='지금 탭!';
  raf=requestAnimationFrame(draw)
 }
 function hit(){
  if(options.open||screen.classList.contains('hidden'))return;
  if(!round){
   try{audio()}catch{}clear();lock(true);pad.focus({preventScroll:true});pad.textContent='준비 4';
   out.textContent='4박을 듣고, 다음 4박에 맞춰 눌러요.';
   round={t0:performance.now()+290,index:-1,taps:[null,null,null,null]};draw();return
  }
  const elapsed=performance.now()-round.t0-4*iv,i=Math.round(elapsed/iv);
  if(i<0||i>3||round.taps[i]!==null)return;
  const delta=Math.round(elapsed-i*iv),dist=Math.abs(delta);
  round.taps[i]=delta;
  const rank=dist<iv*.15?'perfect':dist<iv*.3?'great':'good';
  sound(rank);pulse(pad);
  const txt=dist<16?'정확해요':dist+'ms '+(delta<0?'빨라요':'늦어요');
  cards[i].classList.add('got');cards[i].lastChild.textContent=(delta>0?'+':'')+delta+'ms';
  out.textContent=(i+1)+'박 · '+txt
 }
 pad.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();hit()}};
 pad.onclick=e=>{if(e.detail===0)hit()};
 document.addEventListener('keydown',e=>{
  if(screen.classList.contains('hidden')||options.open||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='Escape'){end();return}
  if((e.code==='Space'||e.code==='Enter')&&(e.target===document.body||e.target===pad)){
   e.preventDefault();if(!e.repeat)hit()
  }
 });
 stop.onclick=()=>{end();pad.focus()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)end()});
 el('soundBack').onclick=()=>{end();showScreen('home-screen')};
 el('takeSeat').onclick=()=>{end();showScreen('start-screen')};
 const revisit=document.createElement('button');revisit.id='tune';revisit.textContent='리듬 연습과 소리 설정';
 revisit.onclick=()=>showScreen('sound-screen');el('entry').append(revisit);
 window.strikeFeedback=(rank,delta)=>{
  pulse(el('tap-btn'));const live=el('r-round');
  let msg=el('offsetLabel');if(!msg){msg=document.createElement('span');msg.id='offsetLabel';live.append(msg)}
  msg.textContent=' '+(delta>0?'+':'')+Math.round(delta)+'ms';msg.className=rank;
 };
 const state=window.render_game_to_text;
 window.render_game_to_text=()=>screen.classList.contains('hidden')?state():JSON.stringify({classic,muted,beat:round?.index,taps:round?.taps,notice:out.textContent,last});

})();
