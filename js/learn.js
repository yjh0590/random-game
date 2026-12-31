(() => {
  addScreen(`
  <section id="lesson-screen" class="screen learn hidden">
    <div class="sheet">
      <header><button data-home>← 홈</button>
        <div class="game-picker"><span id="lesson-icon"></span><select id="lesson-game" aria-label="게임 선택"></select></div>
        <button id="live">실전</button>
      </header>
      <nav id="steps">
        <button>도입부</button><button>손동작</button><button>시범</button><button>내 차례</button>
      </nav>
      <div class="options">
        <select id="segment" aria-label="연습 구간">
          <option value="0">전체 16박</option><option value="1">앞 8박</option><option value="2">뒤 8박</option>
        </select>
        <select id="amount" aria-label="외칠 개수"></select>
        <select id="tempo" aria-label="재생 속도">
          <option value=".5">0.5배</option><option value=".75" selected>0.75배</option><option value="1">1배</option>
        </select>
        <label><input id="repeat" type="checkbox"> 반복</label>
        <label><input id="voice" type="checkbox" checked> 음성</label>
      </div>
      <div id="stage">
        <div id="teacher" class="doodle face-funny"></div>
        <div><strong id="cue"></strong><p id="move"></p></div>
      </div>
      <div id="bars"></div>
      <p id="hint" role="status"></p>
      <button id="strike" class="primary" disabled>외칠 때마다 탭</button>
      <div class="actions"><button id="play">재생</button><button id="advance">다음</button></div>
      <div id="track">
        <span id="track-name"></span>
        <label>내 녹음 선택<input id="recording" type="file" accept="audio/*"></label>
        <button id="restore">기본 음성</button>
        <p>첫 박부터 16박 길이의 녹음만 골라 줘.<br>파일은 이 창에서만 사용해.</p>
      </div>
    </div>
  </section>`);



  for(const id of ["start-screen","menu-screen"]){
    const host = document.createElement("div");
    host.className = "doodle greeter";
    host.innerHTML = doodleSVG(id==="start-screen"?"scary":"funny");
    $(id).prepend(host);
  }
  const game = $("lesson-game"), amount = $("amount"), segment = $("segment");
  const steps = [...$("steps").children];
  for(const [key,cfg] of Object.entries(RGAMES)) game.add(new Option(cfg.title,key));
  for(let i=1;i<=8;i++) amount.add(new Option(i+"개",i));
  const recordings = new Map();
  let mode = 0, run, beats, taps, expected, offset, cells, repeatTimer;
  const instructions = [
    "강조된 말을 박자에 맞춰 따라 해 봐.",
    "무릎을 치고 박수! 왼쪽, 오른쪽 엄지를 번갈아 들어.",
    "노란 칸에서만 외쳐. 쉬는 동안에도 손동작은 계속해.",
    "준비 4박 뒤, 외칠 때마다 아래 버튼을 눌러."
  ];
  function stop(){
    clearTimeout(repeatTimer);
    run?.stop();
    run = null;
    $("strike").disabled = true;
    $("play").textContent = mode===3 ? "연습 시작" : "재생";
    pose($("teacher"),null);
    $("teacher").classList.remove("singing");
  }
  function reset(){
    stop();
    const cfg = RGAMES[game.value];
    $("lesson-icon").innerHTML = gameIcon(game.value);
    const guide = {ddalgi:"funny",fruit:"scary",reverse:"sad",whale:"scary"}[game.value];
    if($("teacher").dataset.face!==guide){
      $("teacher").dataset.face = guide;
      $("teacher").innerHTML = doodleSVG(guide);
    }
    const count = Number(amount.value);
    offset = segment.value==="2" ? 8 : 0;
    beats = mode===0 ? cfg.intro.slice(offset,offset+(segment.value==="0"?16:8))
      : mode===1 ? Lesson.moves : Lesson.pattern(cfg,count);
    expected = cfg.pat(count);
    taps = beats.map(() => 0);
    steps.forEach((btn,i) => btn.setAttribute("aria-pressed",i===mode));
    segment.hidden = $("track").hidden = mode!==0;
    amount.hidden = mode<2;
    $("strike").hidden = mode!==3;
    $("repeat").parentElement.hidden = mode===3;
    $("play").classList.toggle("primary",mode!==3);
    $("cue").textContent = mode<2 ? steps[mode].textContent : count+"개";
    $("move").textContent = beats.length+"박";
    $("hint").textContent = instructions[mode];
    if(mode>=2 && expected.includes(2)) $("hint").textContent += " 고래고래는 두 번!";
    $("advance").textContent = ["손동작 익히기","시범 보기","직접 해보기",count===8?"실전 도전":(count+1)+"개 연습"][mode];
    const file = recordings.get(game.value);
    $("track-name").textContent = file?.name || "합성 음성";
    $("restore").hidden = !file;
    $("bars").replaceChildren();
    cells = beats.map((word,i) => {
      const cell = document.createElement("div");
      const rest = !word || word==="·";
      cell.classList.toggle("call",mode>=2 && !rest);
      cell.innerHTML = `<small>${i+1}</small><b>${rest?"쉬기":word}</b>` +
        (mode===3 ? "<span>–</span>" : "");
      $("bars").append(cell);
      return cell;
    });
  }
  function beat(i){
    const move = (i+4)%4;
    pose($("teacher"),POSES[move]);
    $("teacher").classList.toggle("singing",i>=0 && !!beats[i] && beats[i]!=="·" && $("voice").checked);
    $("cue").textContent = i<0 ? "준비 "+(-i) : beats[i] && beats[i]!=="·" ? beats[i] : "쉬기";
    $("move").textContent = ["무릎","박수","왼쪽 엄지","오른쪽 엄지"][move];
    cells.forEach((cell,j) => cell.classList.toggle("now",j===i));
  }
  function finish(){
    stop();
    cells.forEach(cell => cell.classList.remove("now"));
    $("move").textContent = "";
    if(mode===3){
      const ok = expected.every((need,i) => taps[i]===need);
      cells.forEach((cell,i) => {
        cell.lastElementChild.textContent = taps[i]+"회";
        cell.classList.add(taps[i]===expected[i]?"correct":"wrong");
      });
      $("cue").textContent = ok ? "성공!" : "다시 해볼까?";
      $("hint").textContent = Lesson.score(expected,taps);
      $("play").textContent = "다시 연습";
    } else {
      $("cue").textContent = "한 번 더?";
      if($("repeat").checked) repeatTimer = setTimeout(start,500);
    }
  }
  async function start(){
    reset();
    if($("voice").checked && typeof GUIDE_PCM==="undefined" && !(mode===0 && recordings.has(game.value))){
      audio();
      const pending = {stop(){}, current:()=>-1};
      run = pending;
      $("cue").textContent = "음성 준비 중";
      $("play").textContent = "취소";
      const ready = await ensureGuide();
      if(run!==pending) return;
      if(!ready) $("hint").textContent = "음성을 불러오지 못해 박자만 재생해요.";
    }
    const cfg = RGAMES[game.value];
    const recording = mode===0 && $("voice").checked && recordings.get(game.value)?.buffer;
    const slot = recording ? recording.duration/16 : 60/cfg.bpm;
    $("play").textContent = "정지";
    $("strike").disabled = mode!==3;
    const speed = Number($("tempo").value);
    run = Lesson.play({beats,interval:slot/speed,speed,offset,recording,
      voice:$("voice").checked,countIn:mode===3?4:0,onBeat:beat,onEnd:finish});
  }
  function open(key,step){
    game.value = key;
    mode = step;
    amount.value = "1";
    segment.value = "0";
    $("repeat").checked = false;
    ensureGuide();
    showScreen("lesson-screen");
    reset();
  }
  function live(){
    reset();
    openRules(game.value);
  }
  $("strike").onpointerdown = e => { if(e.isPrimary && e.button===0) tap(); };
  $("strike").onclick = e => { if(e.detail===0) tap(); };
  function tap(){
    if(!run || mode!==3) return;
    const i = Math.min(run.current(),beats.length-1);
    if(i<0) return;
    cells[i].lastElementChild.textContent = (++taps[i])+"회";
    click("word");
  }
  $("play").onclick = () => run ? reset() : start();
  $("live").onclick = live;
  steps.forEach((btn,i) => btn.onclick = () => { mode=i; reset(); });
  $("advance").onclick = () => {
    if(mode<3) mode++;
    else if(amount.value==="8") return live();
    else amount.selectedIndex++;
    reset();
  };
  game.onchange = () => open(game.value,mode);
  for(const el of [amount,segment,$("tempo"),$("voice")]) el.onchange = reset;
  $("repeat").onchange = () => clearTimeout(repeatTimer);
  $("restore").onclick = () => { recordings.delete(game.value); reset(); };
  $("recording").onchange = async e => {
    const file = e.target.files[0], key = game.value;
    if(!file) return;
    e.target.value = "";
    reset();
    try{
      const ctx = audio();
      const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
      if(buffer.duration<2 || buffer.duration>40){
        $("track-name").textContent = "16박 구간만 잘라서 골라 줘 (2~40초).";
        return;
      }
      recordings.set(key,{name:file.name,buffer});
      if(game.value===key && mode===0) reset();
    }catch{
      $("track-name").textContent = "파일을 읽을 수 없어. 다른 녹음을 골라 줘.";
    }
  };
  document.addEventListener("visibilitychange",() => { if(document.hidden && run) reset(); });
  document.querySelectorAll("[data-home]").forEach(b => b.onclick = () => {
    stop();
    showScreen("home-screen");
  });
  $("listen").onclick = () => { open("ddalgi",0); start(); };
  $("party").onclick = () => showScreen("start-screen");
  $("rule-learn").onclick = () => {
    const key = pendingGame;
    $("rule-x").click();
    open(key,0);
  };
  $("library").onclick = () => $("menu-pick").click();
  $("home-rank").onclick = () => $("menu-rank").click();
})();
