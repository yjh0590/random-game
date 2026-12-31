// 실전과 같은 pat/word를 사용한다. 한 칸은 한 박, 한 줄은 네 박.
const Lesson = (() => {
  const moves = ["무릎", "박수", "왼손", "오른손"];
  const clips = new Map();

  function pattern(cfg, count){
    let i = 0;
    return cfg.pat(count).map(n => Array.from({length:n}, () => cfg.word(i++)).join(""));
  }

  function score(expected, taps){
    const wrong = expected.findIndex((n,i) => n !== taps[i]);
    if(wrong < 0) return "정확해! 모든 박자를 맞혔어.";
    const need = expected[wrong], got = taps[wrong];
    const hint = need === 0 ? "쉬는 박자야." : need + "번 눌러야 해.";
    return (wrong+1) + "박은 " + hint + " " + got + "번 눌렀어.";
  }

  function cue(ctx, word){
    const key = word.replace(/[!~]/g,"");
    if(typeof GUIDE_PCM==="undefined"||!GUIDE_PCM[key]) return;
    if(!clips.has(key)){
      const raw = atob(GUIDE_PCM[key]);
      const pcm = new Int16Array(Uint8Array.from(raw,c => c.charCodeAt(0)).buffer);
      const buf = ctx.createBuffer(1,pcm.length,16000);
      buf.copyToChannel(Float32Array.from(pcm,x => x/32768),0);
      clips.set(key,buf);
    }
    return clips.get(key);
  }

  // 느린 속도에서도 녹음의 음높이를 유지한다. 같은 파일의 반복 재생은 변환을 재사용한다.
  const versions = new WeakMap();
  function atSpeed(ctx, original, speed){
    if(speed===1) return original;
    if(!versions.has(original)) versions.set(original,new Map());
    const cache = versions.get(original);
    if(!cache.has(speed)){
      const rate = 16000;
      const mono = new Float32Array(Math.round(original.duration*rate));
      for(let ch=0;ch<original.numberOfChannels;ch++){
        const data = original.getChannelData(ch);
        for(let i=0;i<mono.length;i++){
          mono[i] += data[Math.floor(i*original.sampleRate/rate)]/original.numberOfChannels;
        }
      }
      const buf = ctx.createBuffer(1,Math.round(mono.length/speed),rate);
      buf.copyToChannel(wsola(mono,buf.length,rate),0);
      cache.set(speed,buf);
    }
    return cache.get(speed);
  }

  // AudioContext 시간을 소리, 화면, 탭 판정에 공통으로 사용.
  function play({beats, interval, voice, recording, speed, offset, countIn, onBeat, onEnd}){
    const ctx = audio();
    if(recording) recording = atSpeed(ctx,recording,speed);
    const start = ctx.currentTime + .09 + countIn * interval;
    const sources = [];
    let frame, previous, scheduled = -countIn;
    function say(buf,t,rate,from=0,duration=buf.duration){
      const source = ctx.createBufferSource();
      source.buffer = buf;
      source.playbackRate.value = rate;
      source.connect(bus());
      source.start(t,from,duration);
      sources.push(source);
    }
    if(voice && recording){
      const slot = recording.duration / 16;
      say(recording,start,slot/interval,offset*slot,beats.length*slot);
    }
    function tick(){
      const now = ctx.currentTime;
      const index = Math.floor((now-start)/interval);
      if(index >= beats.length) return onEnd();
      while(scheduled < beats.length && start+scheduled*interval <= now+.10){
        const b = scheduled++, t = start+b*interval;
        if(t < now-.08) continue;
        const m = (b+4)%4;
        if(m===0) sKick(t,.58);
        else if(m===1) sClap(t,.32);
        else sHat(t,.16);
        if(voice && !recording && b>=0){
          const buf = cue(ctx,beats[b]);
          if(buf) say(buf,t,Math.max(1,buf.duration/(interval*.96)));
        }
      }
      if(index >= -countIn && index !== previous){
        previous = index;
        onBeat(index);
      }
      frame = requestAnimationFrame(tick);
    }
    tick();
    return {
      current: () => Math.floor((ctx.currentTime-start)/interval + .25),
      stop(){
        cancelAnimationFrame(frame);
        sources.forEach(s => s.stop());
      }
    };
  }
  return {moves,pattern,score,play};
})();
