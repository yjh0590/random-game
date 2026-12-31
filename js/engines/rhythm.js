/* ---- 화면: 리듬 (딸기/과일/리버스/고래 공용) ---- */
addScreen(/*html*/ `
<div id="rhythm-screen" class="screen hidden">
  <button class="btn-small back-corner" data-menu>← 메뉴</button>
  <div id="r-title"></div>
  <div class="round-info"><div id="r-round"></div><div id="lyric"></div></div>
  <div id="table-r" class="seat-table"></div>
  <div id="beat-row"></div>
  <div id="r-msg" class="msg"></div>
  <button id="tap-btn" disabled>외쳐!</button>
  <div class="btn-row">
    <button id="r-restart" class="hidden btn-green">다시 하기</button>
  </div>
</div>
`);

/* ================= 리듬 엔진 (4–8박자 전환) ================= */
/* 리듬 게임은 js/games/에서 registerRhythmGame(설정, 리듬설정)으로 등록한다.
   리듬설정: { title, bpm, tap, word(i), pat(n), intro[16] } */
const RGAMES = {};
const RHYTHM_ENGINE = { start: k => startRhythm(k), stop: () => stopRhythm() };
/* 리듬 게임은 친구 실수를 버튼 대신 같은 탭 버튼으로 잡는다 (남의 차례에 탭 = 잡기) */
function registerRhythmGame(meta, cfg){
  meta.rules.push("친구도 틀려! 박자를 놓치거나 <b>한 번 더 외치면</b> 그 차례 안에 탭해서 <b>잡아!</b> 못 잡으면 너도 마셔");
  RGAMES[meta.key] = cfg; registerGame(meta, RHYTHM_ENGINE);
}
const BODY = ["무릎","박수","왼손","오른손"];
/* 1~4개: 4박자에서 ④박부터 역순 / 5~8개: 8박자 확장(앞4박 꽉 + ⑧박부터 역순) */
function patStd(n){
  if(n <= 4){ const a = Array(4).fill(0); for(let b=4-n;b<4;b++) a[b]=1; return a; }
  const a = Array(8).fill(0);
  for(let b=0;b<4;b++) a[b]=1;
  for(let b=8-(n-4);b<8;b++) a[b]=1;
  return a;
}
function nSeq(k){ const i = k % 14; return i < 8 ? i+1 : 15-i; }   // 1→8→1 왕복

let R = null;
function startRhythm(gameKey){
  showScreen("rhythm-screen");
  $("table-r").classList.remove("singing");
  const cfg = RGAMES[gameKey];
  $("r-title").innerHTML = gameIcon(gameKey) + cfg.title;
  $("tap-btn").textContent = "함께 따라 해 봐";
  $("r-restart").classList.add("hidden");
  $("r-msg").textContent = "";
  R = { key: gameKey, cfg,
    baseIv: 60000 / cfg.bpm * speedK(), iv: 60000 / cfg.bpm * speedK(), speed: 1,   // 오늘의 룰 "스피드"면 빨라짐
    seats: buildSeats("table-r"), startSeat: 0,
    gb: -4, nextT: 0, countIn: 4,
    introBeats: continuing ? 0 : 16, turnIdx: -1,   // 한 잔 마시고 이어 할 땐 도입부 생략 turnStartGb: 16, curBeats: 4,
    events: [], failed: false, raf: 0, flub: null };
  buildBeatRow(8);
  $("r-round").innerHTML = "준비~";
  $("lyric").innerHTML = "&nbsp;";
  $("tap-btn").disabled = true;
  R.nextT = performance.now() + 600;
  R.raf = requestAnimationFrame(rLoop);
}
function stopRhythm(){ haltState(R); R = null; }
function buildBeatRow(beats){
  const row = $("beat-row"); row.innerHTML = "";
  for(let b=0;b<beats;b++){
    const d = document.createElement("div");
    d.className = "beat-dot";
    d.innerHTML = `${b+1}<span class="body-icon">${BODY[b%4]}</span>`;
    row.appendChild(d);
  }
}
function rLoop(now){
  if(!R) return;
  while(!R.failed && now >= R.nextT){
    const st = R.nextT;
    fireBeat(R.gb, st);
    if(!R || R.failed) return;
    R.gb++;
    R.nextT = st + R.iv;
  }
  if(!R.failed && R.curTurn && R.curTurn.isHuman){
    for(const ev of R.events){
      if(!ev.done && !ev.missed && now > ev.t + R.iv*0.55){
        ev.missed = true; markDot(ev.beat, "oops");
        return failRhythm(R.seats[0], "박자를 놓쳤어!");
      }
    }
  }
  R.raf = requestAnimationFrame(rLoop);
}
function fireBeat(gb, st){
  if(gb < 0){
    click(gb % 2 === 0 ? 'knee' : 'clap');
    poseAll(POSES[(gb + R.countIn) % 4]);
    $("lyric").textContent = ["쿵","짝","따","따"][(gb + R.countIn) % 4] || "";
    return;
  }
  /* 인트로 */
  if(gb < R.introBeats){
    const local = gb % 8;
    click(local % 4 === 0 ? 'knee' : local % 4 === 1 ? 'clap' : local%4===3?'right':'thumb');
    poseAll(POSES[local % 4]);
    pulseDot(local);
    $("r-round").innerHTML = "다 같이~";
    $("lyric").textContent = R.cfg.intro[gb] === "·" ? "" : R.cfg.intro[gb];
    $("table-r").classList.toggle("singing",!!$("lyric").textContent);
    R.seats.forEach(p => hop(p, false));
    return;
  }
  /* 턴: 가변 길이 (4 또는 8박자) */
  if(gb >= R.turnStartGb + R.curBeats || R.turnIdx < 0){
    setupTurn(R.turnIdx + 1, st, gb);
    if(R.failed) return;
  }
  const local = gb - R.turnStartGb;
  click(local % 4 === 0 ? 'knee' : local % 4 === 1 ? 'clap' : local%4===3?'right':'thumb');
  poseAll(POSES[local % 4]);
  pulseDot(local);
  const evs = R.events.filter(e => e.beat === local);
  if(R.curTurn && !R.curTurn.isHuman){
    for(const ev of evs){
      ev.done = true;
      if(ev.flub) R.flub = R.curTurn;
      if(ev.flub === "skip"){ bubbleSay(R.curTurn, "어…?", R.iv*0.9); continue; }   // 멍때려서 박자를 놓침
      const said = ev.flub === "extra" ? [...ev.words, ev.words[ev.words.length-1]] : ev.words;   // 한 번 더 외침
      bubbleSay(R.curTurn, said.join(""), R.iv*0.9);
      const active=R, face=R.curTurn.face; said.forEach((_,i)=>setTimeout(()=>{if(R===active && !R.failed && R.events.includes(ev)) tableEffect(face)},i*R.iv*.28));
      markDot(ev.beat, "hit");
    }
    if(evs.length) hop(R.curTurn);
  }
}
function setupTurn(turnIdx, st, gb){
  $("table-r").classList.remove("singing");
  if(R.flub){ const p = R.flub; failRhythm(R.seats[0], `${p.name}가 틀렸는데 못 잡았다!`); return personaSay(p, "missed"); }
  R.turnIdx = turnIdx;
  R.turnStartGb = gb;
  R.speed = Balance.speed(turnIdx);   // 턴당 6% 가속, 최대 2배
  R.iv = R.baseIv / R.speed;
  const n = nSeq(turnIdx);
  const pat = R.cfg.pat(n);
  if(pat.length !== R.curBeats){ R.curBeats = pat.length; buildBeatRow(R.curBeats); }
  const seatIdx = (R.startSeat + turnIdx) % R.seats.length;
  R.curTurn = R.seats[seatIdx];
  $("tap-btn").disabled = false;
  $("tap-btn").textContent = R.curTurn.isHuman ? R.cfg.tap : "실수 잡기";
  R.seats.forEach((s,i) => s.el.classList.toggle("turn", i === seatIdx));
  let wi = 0;
  R.events = [];
  pat.forEach((need, b) => {
    if(need > 0){
      const words = [];
      for(let c=0;c<need;c++) words.push(R.cfg.word(wi++));
      R.events.push({ beat:b, need, got:0, words, done:false, missed:false, t: st + b * R.iv });
    }
  });
  if(R.events.length && flubRoll(seatIdx, R.speed))
    rndOf(R.events).flub = R.curTurn.persona.flubKind || rndOf(["skip", "extra"]);   // 재밌는 애는 오버, 슬픈 애는 멍때림
  const spd = R.speed > 1.02 ? ` <span class="who">x${R.speed.toFixed(2)}</span>` : "";
  $("r-round").innerHTML = `${R.curTurn.isHuman?"내":R.curTurn.name} 차례 · ${n}개${spd}`;
  $("lyric").textContent = seatIdx===R.seats.length-1 ? "다음은 나!" : "";
  document.querySelectorAll(".beat-dot").forEach((d,b) => {
    d.classList.remove("req","req2","hit","oops");
    const ev = R.events.find(e => e.beat === b);
    if(ev) d.classList.add(ev.need === 2 ? "req2" : "req");
  });
}
/* 모두(나 포함) 박자대로 쿵 짝 따봉 따봉 */
function poseAll(name){ R.seats.forEach(s => pose(s.el, name)); }
function pulseDot(local){
  document.querySelectorAll(".beat-dot").forEach((d,b) => d.classList.toggle("now", b === local));
}
function markDot(beat, cls){
  const d = document.querySelectorAll(".beat-dot")[beat];
  if(d) d.classList.add(cls);
}
function playerTap(){
  if(!R || R.failed || $("tap-btn").disabled) return;
  if(!R.curTurn) return;
  if(!R.curTurn.isHuman && R.flub) return catchFlub();
  if(!R.curTurn.isHuman){

    bubbleSay(R.seats[0], "앗...!", 1500);
    return failRhythm(R.seats[0], "",
      `남의 차례에 손이 나갔다! <b class="drink">병x샷 병x샷 병x샷은 두잔~</b>`);
  }
  const now = performance.now();
  let best = null, bestDist = Infinity;
  for(const ev of R.events){
    if(ev.done || ev.missed) continue;
    const d = Math.abs(now - ev.t);
    if(d < bestDist){ bestDist = d; best = ev; }
  }
  if(!best || bestDist > R.iv * 0.5){

    return failRhythm(R.seats[0], "박자에 없는 외침!");
  }
  best.got++;
  const word = best.words[Math.min(best.got, best.words.length) - 1];
  bubbleSay(R.seats[0], best.words.slice(0, best.got).join(""), R.iv*0.9);
  const rank=bestDist<R.iv*.15?'perfect':bestDist<R.iv*.3?'great':'good';tableEffect(rank);strikeFeedback(rank,now-best.t);
  $("lyric").textContent = word;
  hop(R.seats[0], false);
  praise(R.seats[0], bestDist < R.iv*0.15 ? "PERFECT!" : bestDist < R.iv*0.3 ? "GREAT" : "GOOD");
  if(best.got >= best.need){ best.done = true; markDot(best.beat, "hit"); }
}
$("tap-btn").addEventListener("pointerdown", e => { if(e.isPrimary && e.button===0){ e.preventDefault(); playerTap(); } });
$("tap-btn").addEventListener("click",e=>{if(e.detail===0)playerTap()});document.addEventListener("keydown", e => {
  if(e.repeat && e.target===$("tap-btn")){e.preventDefault();return} if(e.repeat||e.defaultPrevented||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||e.target.closest("button:not(#tap-btn), input, select")) return;
  if((e.code === "Space" || e.code === "Enter") && R && !$("rhythm-screen").classList.contains("hidden")){
    e.preventDefault(); playerTap();
  }
});
/* 틀린 친구를 잡음: 친구가 마시는 동안 잠깐 쉬고, 다음 사람 차례부터 이어서 */
function catchFlub(){
  $("tap-btn").disabled = true;
  $("tap-btn").textContent = "다음 차례 준비";
  const p = R.flub; R.flub = null;
  npcDrinks(p);
  bubbleSay(R.seats[0], "걸렸다!", 1000);
  $("r-round").innerHTML = `<b class="drink">${p.name}</b> 걸렸다! 마셔~`;
  R.events = [];
  R.gb = R.turnStartGb + R.curBeats;
  R.nextT = performance.now() + 1600;
}
function failRhythm(p, why, customHtml){
  if(!R || R.failed) return;
  R.failed = true;
  $("r-round").textContent = "잠깐!";
  $("lyric").textContent = "";
  $("table-r").classList.remove("singing");
  cancelAnimationFrame(R.raf);
  poseAll(null);
  $("tap-btn").disabled = true;
  showLose({ key: R.key, val: Math.max(0, R.turnIdx), loser: p, msgId: "r-msg", restartId: "r-restart",
    why, html: customHtml, extra: ` · 최고x${R.speed.toFixed(2)}` });
}
$("r-restart").addEventListener("click", () => { const k = R ? R.key : null; stopRhythm(); if(k) startRhythm(k); });
