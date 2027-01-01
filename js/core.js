/* ================= 공통 ================= */
const $ = id => document.getElementById(id);
let playerName = "게스트";
function rndOf(a){ return a[Math.floor(Math.random()*a.length)]; }
/* 사용자 입력을 innerHTML에 넣을 때는 꼭 esc()를 거친다 */
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
/* ---- 친구 셋의 성격 ----
   rate: 자기 차례에 틀릴 확률 / flubKind: 리듬 게임에서 틀리는 방식 (skip 멍때림 · extra 한 번 더)
   drink: 잡혀서 마실 때 / gloat: 내가 졌을 때 / wronged: 멀쩡한데 잡혔을 때 / missed: 틀렸는데 안 들켰을 때 */
const PERSONA = {
  funny: { name: "토리", rate: .16, flubKind: "extra",
    drink: "아 ㅋㅋㅋ 들켰네! 원샷~", gloat: "원샷! 원샷!", wronged: "억울하다 억울해 ㅋㅋㅋ", missed: "ㅋㅋㅋ 안 들켰지롱~" },
  scary: { name: "곰디", rate: .05, flubKind: null,
    drink: "...다음은 너다.", gloat: "크크크... 마셔.", wronged: "...나를 의심해?", missed: "크크... 몰랐지?" },
  sad:   { name: "나비", rate: .11, flubKind: "skip",
    drink: "흑... 마실게요", gloat: "괜찮아... 나도 같이 마실게...", wronged: "나 진짜 아닌데...", missed: "...아무도 모르네..." },
};
/* 성격대로 한마디: 말풍선 + 단톡방 */
function personaSay(p, kind, ms = 2500){
  if(!p || !p.persona) return;
  bubbleSay(p, p.persona[kind], ms);
  chatPost(p, p.persona[kind]);
}
const POSES = ["knee", "clap", "thumbL", "thumbR"];   // 박자 순서 = 쿵 짝 따봉 따봉
function pose(el, name){ POSES.forEach(n => el.classList.toggle("pose-" + n, n === name)); }
/* 친구가 뭔가 할 때 잠깐 손을 쓰게 (리듬 게임 밖에서) */
function flashPose(p){
  pose(p.el, rndOf(["clap", "thumbL", "thumbR"]));
  clearTimeout(p._pt); p._pt = setTimeout(() => pose(p.el, null), 380);
}
/* 1인칭 시점의 "내 손" (술상 끝에 올려둔 두 손) */
function handsSVG(){
  return `<svg viewBox="0 0 240 80" xmlns="http://www.w3.org/2000/svg">
    <ellipse class="shadow" cx="60" cy="78" rx="40" ry="12"/><ellipse class="shadow" cx="180" cy="78" rx="40" ry="12"/>
    <g class="rough hand-l">
      <g class="palm"><path class="fillp" d="M28 84 Q30 42 52 30 Q74 20 88 36 Q98 50 94 84"/>
        <path class="fillp" d="M88 42 Q102 34 107 45 Q109 56 94 59"/></g>
      <g class="fist"><path class="fillp" d="M84 44 Q78 14 88 6 Q98 2 102 14 L104 44"/>
        <path class="fillp" d="M32 84 Q30 46 48 38 Q70 32 96 40 Q108 46 106 62 Q104 78 96 84"/>
        <path class="thin" d="M62 50 Q94 46 104 54 M62 62 Q94 58 104 66 M64 74 Q92 70 100 78"/></g>
    </g>
    <g class="rough hand-r">
      <g class="palm"><path class="fillp" d="M212 84 Q210 42 188 30 Q166 20 152 36 Q142 50 146 84"/>
        <path class="fillp" d="M152 42 Q138 34 133 45 Q131 56 146 59"/></g>
      <g class="fist"><path class="fillp" d="M156 44 Q162 14 152 6 Q142 2 138 14 L136 44"/>
        <path class="fillp" d="M208 84 Q210 46 192 38 Q170 32 144 40 Q132 46 134 62 Q136 78 144 84"/>
        <path class="thin" d="M178 50 Q146 46 136 54 M178 62 Q146 58 136 66 M176 74 Q148 70 140 78"/></g>
    </g>
  </svg>`;
}
/* 자리: 0 = 나(손만 보임), 1 = 왼쪽, 2 = 맞은편, 3 = 오른쪽. 옆자리 친구는 나를 쳐다본다 */
const SEAT_LOOK = [
  null,
  { face: "funny", look:  1 },
  { face: "scary", look:  0 },   // 맞은편에서 정면으로 노려본다
  { face: "sad",   look: -1 },
];
let CUR_SEATS = [];   // 지금 판의 자리 (내가 졌을 때 친구들이 한마디씩 하려고)
function buildSeats(containerId){
  const names = [playerName, ...SEAT_LOOK.slice(1).map(l => PERSONA[l.face].name)];
  const table = $(containerId);
  /* 내 앞의 술상 */
  table.innerHTML = `<div class="pov-deco" aria-hidden="true"></div>`;
  return CUR_SEATS = names.map((name, idx) => {
    const seat = document.createElement("div");
    const look = SEAT_LOOK[idx];
    seat.className = `seat pos${idx}` + (idx===0 ? " me" : ` face-${look.face}`) + (idx && npcDrunk[look.face] >= 2 ? " npc-drunk" : "");
    seat.innerHTML = `<div class="bubble"></div>
      <div class="doodle">${idx===0 ? handsSVG() : doodleSVG(look.face, look.look)}</div>
      <div class="pname">${name}${idx===0?" (나)":""}</div>`;
    table.appendChild(seat);
    return { name, isHuman: idx===0, el: seat, persona: idx ? PERSONA[look.face] : null, face: look && look.face,
      bubble: seat.querySelector(".bubble"), doodle: seat.querySelector(".doodle") };
  });
}
/* ---- 친구 실수 잡기 (모든 엔진 공용) ----
   친구가 행동할 때 flubRoll로 틀릴지 정하고, 행동을 보여준 뒤 openCatch로 "걸렸다!" 버튼을 띄운다.
   버튼은 친구가 행동할 때마다 뜬다 (틀렸을 때만 뜨면 티가 나니까).
   h = { caught(p), wrong(p), missed(p) }: 잡았을 때 / 멀쩡한데 눌렀을 때 / 틀렸는데 못 잡았을 때 (각 엔진의 진행·패배) */
const FLUB_RULE = "친구도 틀려! 틀린 순간 <b>걸렸다!</b>로 잡으면 친구가 마셔. 못 잡거나 멀쩡한 친구를 잡으면 네가 마셔";
let CATCH = null, caughtCount = 0;
/* 실수 확률 = 성격 기본값 × mult × 친구 취기(마실수록 +40%) × 오늘의 룰(친구 만취면 2배) */
function flubRoll(seatIdx, mult = 1){
  const l = SEAT_LOOK[seatIdx]; if(!l) return false;
  return Math.random() < Balance.chance(PERSONA[l.face].rate,mult,npcDrunk[l.face],rule("drunkNpc"));
}
function openCatch(p, flub, h){ CATCH = { p, flub, h }; $("catch-btn").classList.remove("hidden"); }
function cancelCatch(){ CATCH = null; $("catch-btn").classList.add("hidden"); }
/* 다음 진행 직전에 부른다. 틀렸는데 못 잡았으면 missed를 부르고 true (호출한 쪽은 진행을 멈춘다) */
function closeCatch(){
  const c = CATCH; cancelCatch();
  if(c && c.flub){ c.h.missed(c.p); return true; }
  return false;
}
/* 엔진 공용 기본 처리: 잡으면 msgId에 "걸렸다" 표시 후 resume, 아니면 fail(이유) */
function catchStd(msgId, fail, resume = () => {}){
  return {
    caught: p => {   // 원래 안내("가만히!" 등)는 남겨두고 잠깐 위에 붙였다 뗀다
      const note = document.createElement("span");
      note.className = "caught-note"; note.innerHTML = `<b class="drink">${p.name}</b> 걸렸다! 마셔~`;
      $(msgId).prepend(note); setTimeout(() => note.remove(), 1600);
      resume();
    },
    wrong:  p => { fail(`${p.name}는 멀쩡했는데 잡았다!`); personaSay(p, "wronged"); },
    missed: p => { fail(`${p.name}가 틀렸는데 못 잡았다!`); personaSay(p, "missed"); },
  };
}
/* 잡힌 친구: 잠깐 부들부들 + 성격대로 한마디 */
function npcDrinks(p){
  caughtCount++; click('clink'); setTimeout(() => click('clink'), 90); shakeSeat(p);
  reactAtTable(p);
  stamp("걸렸다!"); combo++; npcGetsDrunk(p);
  setTimeout(() => p.doodle.classList.remove("shake"), 1500);
  personaSay(p, "drink", 1800);
}
$("catch-btn").addEventListener("click", () => {
  const c = CATCH; if(!c) return;
  cancelCatch();
  if(c.flub){ npcDrinks(c.p); c.h.caught(c.p); }
  else c.h.wrong(c.p);
});
/* 걸렸을 때: 부들부들. 나라면 손이 떨리고 화면도 흔들린다 */
function shakeSeat(p){
  p.doodle.classList.remove("shake"); void p.doodle.offsetWidth; p.doodle.classList.add("shake");
  if(p.isHuman){
    const sc = p.el.closest(".screen");
    if(sc){ sc.classList.remove("shaking"); void sc.offsetWidth; sc.classList.add("shaking"); }
  }
}
function reactAtTable(loser){ window.friendResult?.(loser);
  for(const s of CUR_SEATS){
    if(s.isHuman) continue;
    clearTimeout(s._moodTimer);
    s.el.dataset.mood = s===loser || s.face==="sad" ? "startled" : "delighted";
    s._moodTimer = setTimeout(()=>delete s.el.dataset.mood,1450);
  }
}
function bubbleSay(p, text, ms=900){
  p.bubble.textContent = text; p.bubble.classList.add("show");
  clearTimeout(p._bt); p._bt = setTimeout(() => p.bubble.classList.remove("show"), ms);
}
/* 통통 튀기. 내가 해낸 거면(praiseIt) 칭찬 글자와 콤보도 띄운다 */
function hop(p, praiseIt = true){
  p.doodle.classList.remove("beat-hop"); void p.doodle.offsetWidth; p.doodle.classList.add("beat-hop");
  if(p.isHuman && praiseIt) praise(p);
  if(!p.isHuman && !(typeof R !== "undefined" && R)) flashPose(p);
}

/* ---- 타격감: 칭찬 글자 · 콤보 · 도장 · 반짝이 ---- */
let combo = 0;
const PRAISE = ["좋아!", "나이스!", "캬~", "오~", "깔끔!"];
function praise(p, text = rndOf(PRAISE)){
  combo++;
  if(rule("combo") && combo % 5 === 0 && drinks > 0){ setDrunk(drinks - 1); stamp("콤보 해장!", "rule"); chatPost("sys", `${combo}콤보! 취기 -1`); }
  const d = document.createElement("div");
  d.className = "praise" + (combo >= 5 ? " hot" : "");
  d.textContent = combo >= 3 ? `${text} ×${combo}` : text;
  p.el.appendChild(d); setTimeout(() => d.remove(), 800);
}
/* 화면 가운데에 쾅 찍히는 글자 */
function stamp(text, cls = ""){
  const d = document.createElement("div");
  d.className = "stamp " + cls; d.textContent = text;
  document.body.appendChild(d); setTimeout(() => d.remove(), 900);
}
/* 게임 화면 버튼을 누르면 손끝에서 반짝이가 튄다 */
document.addEventListener("pointerdown", e => {
  if(!e.target.closest(".screen button, #catch-btn") || e.target.closest("[data-menu]")) return;
  for(let i = 0; i < 6; i++){
    const s = document.createElement("span");
    s.className = "spark"; s.textContent = rndOf(["✦", "✧", "•"]);
    const a = Math.random() * Math.PI * 2, r = 30 + Math.random()*30;
    s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px";
    s.style.setProperty("--dx", Math.cos(a)*r + "px"); s.style.setProperty("--dy", Math.sin(a)*r + "px");
    document.body.appendChild(s); setTimeout(() => s.remove(), 500);
  }
});

/* ---- 취기 게이지 ----
   틀려도 바로 끝나지 않는다: 한 잔 마시고(취기 +1) 같은 게임을 처음부터 이어서. 주량(maxDrinks, 오늘의 룰에 따라 2·4·6잔)에 진짜 끝.
   취할수록 화면이 흐려지고 흔들리고 버튼이 비틀거린다 (css의 body.drunk-N). 기록은 이어 한 판들의 합계 */
let drinks = 0, sessionScore = 0, continuing = false, loseToken = 0;
function setDrunk(n){
  drinks = n;
  const lv = Math.min(4, Math.ceil(n / maxDrinks() * 4));   // 주량 대비 취한 정도 → 화면 효과 1~4단계
  for(let i = 1; i <= 4; i++) document.body.classList.toggle("drunk-" + i, i === lv);
  $("drunk-gauge").innerHTML = `취기 ${n} / ${maxDrinks()}<small>${RULE.name}</small>`;
}
/* 새로 시작(메뉴에서 고름 · 다시 하기 · 메뉴로 나감): 취기·점수·콤보 초기화 */
function resetSession(){ loseToken++; sessionScore = 0; caughtCount = 0; combo = 0; setDrunk(0); }
document.addEventListener("click", e => {
  if(!e.target.closest('[id*="restart"]')) return;
  resetSession(); pickRule(); setTimeout(announceRule, 300);   // 다시 하기 = 새 판 = 새 룰
}, true);
/* class="screen"인 화면 중 id 하나만 보이게. 화면을 추가해도 목록을 고칠 필요 없음 */
function showScreen(id){
  if(id==="explain-screen" || id==="rank-screen"){
    const home = !$("home-screen").classList.contains("hidden");
    const back = $(id).querySelector("[data-menu]");
    back.dataset.menu = home ? "home-screen" : "menu-screen";
    back.textContent = home ? "← 홈" : "← 메뉴";
  }
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("hidden", s.id !== id));
}
/* 등록된 모든 엔진을 멈춘다 (같은 엔진을 쓰는 게임이 여럿이어도 한 번씩) */
function stopAll(){ cancelCatch(); new Set(Object.values(ENGINE_OF)).forEach(e => e.stop()); }

/* ---- 오디오 ---- */
let AC = null;
/* 클릭 전에 만들어지면(소리 미리 준비할 때) 멈춘 상태라서, 부를 때마다 깨운다 */
function audio(){
  if(!AC) AC = new (window.AudioContext||window.webkitAudioContext)();
  if(AC.state === "suspended") AC.resume();
  return AC;
}
function click(type){ if(window.tableEffect && R && !$("rhythm-screen").classList.contains("hidden"))return tableEffect(type);
  try{
    const ctx = audio();
    const o = ctx.createOscillator(), g = ctx.createGain();
    const conf = { knee:[150,'sine',.09], clap:[650,'triangle',.06],
      thumb:[980,'triangle',.05], word:[1300,'square',.05], fail:[90,'sawtooth',.35], clink:[2350,'sine',.22] }[type];
    o.frequency.value = conf[0]; o.type = conf[1];
    g.gain.setValueAtTime(type==='word'?0.12:0.22, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + conf[2]);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + conf[2]);
  }catch(e){}
}

/* ---- 랭킹 (localStorage에 저장, 실패하면 메모리만) ---- */
let REC_KEY = recordKey(Balance.id);
const REC = (() => { try{ return JSON.parse(localStorage.getItem(REC_KEY)) || {}; }catch(e){ return {}; } })();   // { key: { val, label } }
function saveRec(key, val, labelFn){
  if(!REC[key] || val > REC[key].val){
    REC[key] = { val, label: labelFn(val) };
    try{ localStorage.setItem(REC_KEY, JSON.stringify(REC)); }catch(e){}
  }
}

/* ---- 엔진 공통 ---- */
/* 판 상태 정리: over 표시 → 루프·타이머 취소. 이미 예약된 콜백은 over를 보고 멈춘다 */
function haltState(S){
  if(!S) return;
  S.over = true;
  cancelAnimationFrame(S.raf); clearTimeout(S.timer);
  if(S.timers) S.timers.forEach(clearTimeout);
}
/* 걸렸을 때 공통 처리: 효과음·흔들기·기록 저장·"마셔~" 메시지·재시작 버튼
   html을 주면 기본 메시지 대신 그걸 쓰고, extra는 기록 줄 뒤에 붙는다 */
function showLose({ key, val, loser, msgId, restartId, why = "", html, drink = "마셔~ 마셔~", extra = "" }){
  cancelCatch();
  click('fail'); shakeSeat(loser); combo = 0;
  cancelAsk();
  reactAtTable(loser);
  const gl = rndOf(CUR_SEATS.filter(s => s.persona && s!==loser));
  if(gl) personaSay(gl,"gloat",1600);
  const spared = rule("shield") && !shieldUsed;   // 오늘의 룰: 첫 잔은 봐줌
  if(spared){ shieldUsed = true; stamp("봐줌!", "rule"); chatPost("sys", "첫 잔은 봐줬다! 다음은 없어"); }
  else { chatPost("sys", `${CUR_SEATS[0] ? CUR_SEATS[0].name : "나"} ${drinks + 1}잔째`); setDrunk(drinks + 1); }
  sessionScore += val;
  const g = gamesByKey[key];
  const head = html !== undefined ? html : `${why} <b class="drink">${loser.name}</b> ${drink}`;
  /* 아직 버틸 만하면: 잠깐 쉬고 같은 게임을 이어서 */
  if(!spared) stamp("원샷!", "red");
  if(drinks < maxDrinks()){
    $(msgId).innerHTML = `${spared ? why + " <b>이번만 봐준다!</b>" : head}
      <span class="record-line">${drinks}잔째... ${maxDrinks()}잔이면 끝! 정신 차리고 다시~</span>`;
    const tok = loseToken;
    const go = () => {
      if(tok !== loseToken) return;   // 그 사이 메뉴로 나갔거나 새로 시작함
      continuing = true; stopAll(); ENGINE_OF[key].start(key); continuing = false;
    };
    /* 가끔 이어 하기 전에 해장 이벤트 */
    setTimeout(() => { if(tok === loseToken) (!spared && Math.random() < 0.6 ? hangover(go) : go()); }, 1800);
    return;
  }
  /* 만취: 진짜 끝 */
  if(caughtCount) extra += ` · 잡은 친구 ${caughtCount}명`;
  saveRec(key, sessionScore, g.recLabel);
  $(msgId).innerHTML = `${head} <b>만취!</b>
    <span class="record-line">이번 판 합계: ${g.recLabel(sessionScore)}${extra} · 최고 기록 ${REC[key].label}</span>`;
  $(restartId).classList.remove("hidden");
}

/* ================= ① 입장 → ② 구호 → ③ 메뉴 ================= */
$("start-btn").addEventListener("click", enter);
$("name-input").addEventListener("keydown", e => { if(e.key==="Enter") enter(); });
function enter(){
  audio();
  playerName = $("name-input").value.replace(/[<>&"']/g, "").trim() || "게스트";   // 이름은 여러 곳의 innerHTML에 들어가므로 HTML 특수문자 제거
  showScreen("chant-screen");
  const crowd = $("chant-crowd"); crowd.innerHTML = "";
  ["funny", "scary", "sad"].forEach((face, i) => {
    const d = document.createElement("div");
    d.className = `doodle bounce face-${face}`;
    d.style.animationDuration = (60 / CHANT_BPM * 2) + "s";   // 구호 박자에 맞춰 들썩
    d.style.animationDelay = (i * 0.12) + "s";
    d.innerHTML = doodleSVG(face); crowd.appendChild(d);
  });
  /* 구호 박자에 맞춰 다 같이 아이엠 그라운드 손동작 */
  let beat = 0;
  clearInterval(enter.poseTimer);
  enter.poseTimer = setInterval(() => {
    if($("chant-screen").classList.contains("hidden")) return clearInterval(enter.poseTimer);
    const name = POSES[beat++ % 4];
    crowd.querySelectorAll(".doodle").forEach(d => pose(d, name));
  }, 60000 / CHANT_BPM);
  const el = $("chant-text");
  playChant(playerName, text => {
    el.textContent = text;
    el.classList.remove("chant-pop"); void el.offsetWidth; el.classList.add("chant-pop");
  }, () => {
    if($("chant-screen").classList.contains("hidden")) return;
    showScreen("menu-screen"); nagGameStart();
  });
}
/* "← 메뉴" 버튼: 게임 화면은 나중에 addScreen으로 붙으므로 document에서 위임 처리 */
document.addEventListener("click", e => {
  if(!e.target.closest("[data-menu]")) return;
  stopAll(); resetSession(); chatStop(); $("drunk-gauge").classList.add("hidden");
  document.body.classList.remove("fog"); $("event-modal").classList.add("hidden");
  showScreen(e.target.closest("[data-menu]").dataset.menu || "menu-screen"); $("slot-box").innerHTML = "&nbsp;";
});

/* ================= 게임 등록 =================
   각 게임 파일(js/games/*.js)이 registerGame(설정, 엔진)으로 자기를 등록한다.
   - 설정: key, nm, tg, intro, rules, recLabel (메뉴·룰·랭킹에 쓰임)
   - 엔진: { start(key), stop() }
   GAMES 순서 = index.html에서 게임 파일을 불러오는 순서 = 메뉴에 보이는 순서 */
const GAMES = [], gamesByKey = {}, ENGINE_OF = {};
/* 게임·엔진 파일이 자기 화면 HTML을 붙인다. 파일 맨 위에서 불러야 아래 코드가 그 화면을 찾을 수 있다 */
function addScreen(html){ $("rule-modal").insertAdjacentHTML("beforebegin", html); }
function registerGame(meta, engine){
  if(gamesByKey[meta.key]) console.error(`[랜덤게임] 게임 key 중복: ${meta.key}`);
  if(meta.flub) meta.rules.push(FLUB_RULE);
  GAMES.push(meta); gamesByKey[meta.key] = meta; ENGINE_OF[meta.key] = engine;
}

/* ================= 메뉴 동작 ================= */
let pendingGame = null;
function openRules(key){
  const g = gamesByKey[key];
  pendingGame = key; const [tier,control,hint]=Balance.info[key]; $("rule-note").innerHTML="<b>"+Balance.current().name+" 설정 · "+control+"</b>"+hint; $("rule-body").scrollTop=0;
  $("rule-learn").classList.toggle("hidden", !RGAMES[key]);
  $("rule-title").innerHTML = `${gameIcon(g.key)} ${g.nm}`;
  $("rule-intro").textContent = `"${g.intro}"`;
  $("rule-list").innerHTML = g.rules.map(l => `<li>${l}</li>`).join("");
  $("rule-start").style.display = "inline-block"; $("rule-start").textContent=Balance.current().name+" 시작";
  $("rule-modal").classList.remove("hidden");
}
$("rule-x").addEventListener("click", () => { $("rule-modal").classList.add("hidden"); pendingGame = null; });
$("rule-start").addEventListener("click", () => {
  $("rule-modal").classList.add("hidden");
  const k = pendingGame; pendingGame = null;
  if(k) launchGame(k);
});
function launchGame(k){
  stopAll(); resetSession(); pickRule(); $("drunk-gauge").classList.remove("hidden");
  chatStart();
  ENGINE_OF[k].start(k);
  announceRule();
}
/* 랜덤게임 시작: 슬롯 연출 후 룰 모달 → 시작 */
$("menu-random").addEventListener("click", () => {
  const btn = $("menu-random");
  if(btn.disabled) return;
  btn.disabled = true;
  let step = 0, total = 12 + Math.floor(Math.random()*8), delay = 70;
  let i = Math.floor(Math.random()*GAMES.length);
  (function spin(){
    const g = GAMES[i % GAMES.length];
    $("slot-box").innerHTML = `${gameIcon(g.key)} ${g.nm}`;
    click('thumb');
    step++;
    if(step < total){ i++; delay *= 1.14; setTimeout(spin, delay); }
    else {
      click('word');
      $("slot-box").innerHTML = `${gameIcon(g.key)} ${g.nm}!`;
      setTimeout(() => {
        btn.disabled = false;
        if(!$("menu-screen").classList.contains("hidden")) openRules(g.key);
      }, 500);
    }
  })();
});
/* 게임 설명 목록 */
$("menu-explain").addEventListener("click", () => { renderExplain(); showScreen("explain-screen"); });
function renderExplain(){
  const list = $("explain-list"); list.innerHTML = "";
  GAMES.forEach(g => {
    const b = document.createElement("button");
    b.innerHTML = `<span>${gameIcon(g.key)} ${g.nm}</span><span class="tg">${RGAMES[g.key] ? "연습 가능" : g.tg}</span>`;
    b.addEventListener("click", () => openRules(g.key));
    list.appendChild(b);
  });
}
/* 게임 골라서 하기 = 설명 목록 재활용 */
$("menu-pick").addEventListener("click", () => { renderExplain(); showScreen("explain-screen"); });
/* 랭킹 */
$("menu-rank").addEventListener("click", () => {
  const t = $("rank-table");
  t.innerHTML = GAMES.map(g => {
    const r = REC[g.key];
    return `<tr><td>${gameIcon(g.key)} ${g.nm}</td><td>${r ? r.label : "—"}</td></tr>`;
  }).join("");
  showScreen("rank-screen");
});
