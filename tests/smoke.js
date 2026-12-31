/* 스모크 테스트 (브라우저 쪽) — tests/run.js가 index.html에 끼워 넣어 실행한다.
   모든 게임을 하나씩 시작 → 6초(가상 시간) 진행 → 그 화면의 "← 메뉴" 버튼 클릭.
   중간에 난 JS 오류와 이상 동작을 모아 <pre id="SMOKE">에 적는다. */
(() => {
  const errs = [];
  let cur = "load";
  window.addEventListener("error", e => {
    errs.push(`${cur}: ${e.message} @${(e.filename || "").split("/").pop()}:${e.lineno}`);
  });
  const visibleScreen = () => [...document.querySelectorAll(".screen")].find(s => !s.classList.contains("hidden"));

  async function checkLessons(){
    const check = (ok,msg) => { if(!ok) errs.push("연습: " + msg); };
    check(visibleScreen().id==="home-screen","첫 화면");
    check($("teachers").children.length===3 && !$("home-screen").getAnimations({subtree:true}).length,"정적 메인");
    $("library").click();
    const catalog=$("explain-screen").shadowRoot.getElementById("results");
    check(catalog.querySelectorAll("[data-key]").length===GAMES.length && catalog.scrollWidth<=catalog.clientWidth,"게임 선택 목록");
    check(document.querySelectorAll("#explain-list .game-icon:not(:empty)").length===GAMES.length,"게임별 아이콘 누락");
    check($("explain-list").scrollWidth <= $("explain-list").clientWidth,"목록 가로 넘침");
    $("explain-screen").querySelector("[data-menu]").click();
    check(visibleScreen().id==="home-screen","목록에서 홈 복귀");
    const frame=$("demo").querySelector("iframe");
    const loaded=new Promise(resolve=>frame.addEventListener("load",resolve,{once:true}));
    $("begin").click();
    await loaded;
    check($("demo").open && frame.contentDocument.getElementById("pad"),"바로 배우기");
    $("leave").click();
    $("listen").click();
    check(visibleScreen().id==="lesson-screen","도입부 따라 부르기");
    check(await ensureGuide(),"음성 파일 로딩");
    $("play").click();
    check($("teacher").querySelectorAll(".limb").length===2,"시범 캐릭터 양팔");
    for(const name of POSES){
      pose($("teacher"),name);
      check($("teacher").classList.contains("pose-"+name),name+" 동작");
    }
    for(const [key,cfg] of Object.entries(RGAMES)){
      $("lesson-game").value = key;
      $("lesson-game").onchange();
      check($("bars").children.length===16,key+" 도입부");
      $("segment").value = "2";
      $("segment").onchange();
      check($("bars").children.length===8,key+" 구간 선택");
      for(let count=1;count<=8;count++){
        const words = Lesson.pattern(cfg,count);
        check(words.length===(count<=4?4:8),key+" 박자 수");
        for(const word of [...words,...cfg.intro,...Lesson.moves]){
          if(word && word!=="·") check(GUIDE_PCM[word.replace(/[!~]/g,"")],word+" 음성 누락");
        }
      }
    }
    $("lesson-game").value = "ddalgi";
    $("lesson-game").onchange();
    $("play").click();
    $("play").click();
    const recording = audio().createBuffer(1,32000,16000);
    const preview = Lesson.play({beats:RGAMES.ddalgi.intro.slice(8), interval:.25,
      speed:.5, voice:true, recording, offset:8, countIn:0, onBeat(){}, onEnd(){}});
    preview.stop();
    $("advance").click();
    $("advance").click();
    $("advance").click();
    check(getComputedStyle($("track")).display==="none","도입부 외 녹음 UI");
    check($("bars").children.length===4,"1개 연습");
    // 실제 시간 대신 마지막 박을 주입해서 성공과 미입력 피드백을 확인한다.
    const play = Lesson.play;
    let end;
    try{
      Lesson.play = opts => {
        end = opts.onEnd;
        opts.onBeat(3);
        return {current:()=>3,stop(){}};
      };
      $("play").click();
      $("strike").click();
      end();
      check($("cue").textContent==="성공!","정답 판정");
      $("play").click();
      end();
      check($("hint").textContent.includes("4박"),"놓친 박자 피드백");
      $("advance").click();
      check($("amount").value==="2","1개 다음 2개 연습");
    }finally{ Lesson.play = play; }
    $("lesson-screen").querySelector("[data-home]").click();
  }

  function checkLiveTable(){
    const check = (ok,msg) => { if(!ok) errs.push("실전: "+msg); };
    const open = () => !$("chat").classList.contains("hidden");
    check(!open(),"채팅 초기 상태");
    $("chat-toggle").click();
    check(open(),"수동 채팅");
    $("chat-toggle").click();
    let answer;
    askChat("테스트",text=>{ answer = text; });
    check(open() && $("chat-toggle").disabled,"채팅 답변 모드");
    $("chat-input").value = "정답";
    $("chat-send").click();
    check(!open() && answer==="정답","제출 후 채팅 닫기");
    setupTurn(0,performance.now(),16);
    check(!$("tap-btn").disabled && R.curTurn.isHuman,"내 차례");
    setupTurn(3,performance.now(),28);
    check($("tap-btn").textContent==="실수 잡기" && $("lyric").textContent.includes("다음"),"친구 차례");
    reactAtTable(CUR_SEATS[2]);
    check(CUR_SEATS[2].el.dataset.mood==="startled" && CUR_SEATS[1].el.dataset.mood==="delighted","실수 반응");
    stopRhythm();
    startRhythm("ddalgi");
  }

  window.addEventListener("load", async () => {
    try{ await checkLessons(); }catch(e){ errs.push("연습: "+e.stack); }
    try{ $("name-input").value = "테<b>스트"; enter(); }catch(e){ errs.push("enter: " + e.message); }
    const keys = GAMES.map(g => g.key);
    let i = 0;
    setTimeout(function next(){
      if(i > 0){
        const sc = visibleScreen();
        const back = sc && sc.querySelector("[data-menu]");
        if(!back) errs.push(`${cur}: 메뉴 버튼 없음 (보이는 화면: ${sc && sc.id})`);
        else {
          back.click();
          if($("menu-screen").classList.contains("hidden")) errs.push(`${cur}: 메뉴로 안 돌아감`);
          if(!$("chat-toggle").classList.contains("hidden") || chatAsk) errs.push(`${cur}: 채팅 상태 미정리`);
        }
      }
      if(i >= keys.length) return report(keys.length);
      cur = keys[i++];
      try{
        launchGame(cur);
        if(cur==="ddalgi") checkLiveTable();
        const sc = visibleScreen();
        if(!sc || sc.id === "menu-screen") errs.push(`${cur}: 게임 화면이 안 열림`);
        const linePick = sc && sc.querySelector("[data-line]");   // 지하철: 노선 고르기
        if(linePick) linePick.click();
      }catch(e){ errs.push(`${cur} 시작: ${e.message}`); }
      setTimeout(next, 6000);
    }, 4000);
  });

  function report(n){
    if(/[<>]/.test(playerName)) errs.push(`이름에 태그 문자가 남음: ${playerName}`);
    const out = document.createElement("pre");
    out.id = "SMOKE";
    out.textContent = [`GAMES=${n} SCREENS=${document.querySelectorAll(".screen").length}`,
      `ERRORS=${errs.length}`, ...errs].join("\n");
    document.body.appendChild(out);
  }
})();
