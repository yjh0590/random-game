// Short percussive effects. The same graph is used for playback and the offline preview.
function createTableSounds(ctx,destination=ctx.destination){
 const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.3),ctx.sampleRate);
 const data=noise.getChannelData(0);
 let seed=517;
 for(let i=0;i<data.length;i++){seed=(seed*16807)%2147483647;data[i]=seed/1073741824-1}
 const out=ctx.createGain(),channels={};
 out.gain.value=.78;
 out.connect(destination);
 for(const id of ['beat','friends','action']){
  channels[id]=ctx.createGain();channels[id].connect(out)
 }
 function level(id,v){(id==='master'?out:channels[id]).gain.setTargetAtTime(v,ctx.currentTime,.006)}
 const old={knee:[150,'sine',.09],clap:[650,'triangle',.06],thumb:[980,'triangle',.05],word:[1300,'square',.05],fail:[90,'sawtooth',.35],clink:[2350,'sine',.22]};
 function fire(type,t=ctx.currentTime,classic=false){
  const friend=['funny','scary','sad'].includes(type);
  const channel=friend?'friends':['knee','clap','thumb','right'].includes(type)?'beat':'action';
  const dst=channels[channel];
  const key=friend||['perfect','great','good'].includes(type)?'word':type==='right'?'thumb':type;
  function shape(src,time,dur,vol,attack=.002){
   const gain=ctx.createGain(),env=gain.gain;
   if(attack){env.setValueAtTime(0,time);env.linearRampToValueAtTime(vol,time+attack)}
   else env.setValueAtTime(vol,time);
   env.exponentialRampToValueAtTime(attack ? .0001 : .001,time+dur);
   src.connect(gain).connect(dst)
  }
  function pop(start,end,dur,vol,delay=0,wave='sine',attack=.002){
   const src=ctx.createOscillator(),at=t+delay;src.type=wave;
   src.frequency.setValueAtTime(start,at);
   if(end!==start)src.frequency.exponentialRampToValueAtTime(end,at+dur*.55);
   shape(src,at,dur,vol,attack);src.start(at);src.stop(at+dur)
  }
  function tap(freq,dur,vol,delay=0,q=.85){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),at=t+delay;
   src.buffer=noise;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;
   shape(src.connect(filter),at,dur,vol,.001);
   src.start(at,(delay*3)%.08);src.stop(at+dur)
  }
  if(classic){const [f,w,d]=old[key];pop(f,f,d,key==='word' ? .12 : .22,0,w,0);return}
  switch(type){
   case 'knee':pop(195,72,.22,.265);tap(420,.075,.19);break;
   case 'clap':for(const d of [0,.008,.019])tap(1420,.065,.69,d);tap(950,.17,.44,.025);break;
   case 'thumb':case 'right':pop(type==='thumb'?690:835,280,.085,.27);tap(2650,.042,.22);break;
   case 'funny':pop(520,1420,.135,.29);tap(1800,.035,.14);break;
   case 'scary':pop(345,158,.155,.38,0,'triangle');pop(776,483,.068,.15);tap(780,.062,.2);break;
   case 'sad':pop(1210,665,.17,.22);pop(2240,1580,.09,.09);break;
   case 'perfect':case 'great':case 'good':case 'word':
    pop(830,375,.102,.29);tap(2850,.032,.15);
    if(type==='perfect'||type==='great')pop(1570,1470,.165,.13,.008);
    if(type==='perfect')pop(2490,2460,.24,.095,.014);
    break;
   case 'fail':pop(260,75,.285,.31,0,'triangle');tap(420,.15,.19);break;
   case 'clink':pop(1800,1790,.26,.19);pop(2890,2850,.18,.1);tap(3500,.04,.14);break;
  }
 }
 return {fire,level}
}
