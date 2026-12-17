/* Sons originaux, synthèse hors ligne dans des buffers Web Audio.
   Pas de téléchargement, ni musique, ni demande de permission. */
'use strict';
LittlePop.audio=(()=>{
  // durée, fréquence haute/basse, résonance, bruit, résonance secondaire
  const profiles={
    classic:{duration:.115,hi:590,lo:210,decay:.023,noise:.18,noiseDecay:.009,bright:.28,second:.19},
    soap:{duration:.09,hi:1050,lo:540,decay:.016,noise:.34,noiseDecay:.012,bright:.63,second:.12},
    paper:{duration:.075,hi:820,lo:290,decay:.012,noise:.66,noiseDecay:.007,bright:.83,second:.14},
    silicone:{duration:.125,hi:360,lo:135,decay:.034,noise:.12,noiseDecay:.009,bright:.17,second:.20},
    jelly:{duration:.15,hi:690,lo:175,decay:.039,noise:.10,noiseDecay:.010,bright:.22,second:.36},
    cork:{duration:.13,hi:510,lo:160,decay:.026,noise:.29,noiseDecay:.012,bright:.35,second:.22}
  };
  function samples(id,variant=0,rate=44100){
    const p=profiles[id]||profiles.classic;
    const length=Math.floor(rate*p.duration*(.95+.035*variant)),out=new Float32Array(length);
    let phase=0,phase2=0,lp=0,lp2=0,seed=(variant+1)*12345+id.length*2341,peak=0;
    const tune=[.94,1.015,1.06,.98][variant%4];
    for(let i=0;i<length;i++){
      const t=i/rate,ratio=Math.min(1,t/p.duration);
      const f=(p.lo+(p.hi-p.lo)*Math.exp(-t/(id==='jelly'?.025:.013)))*tune;
      phase+=2*Math.PI*f/rate;phase2+=2*Math.PI*(f*1.79+45)/rate;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const white=seed/2147483648-1;
      lp+=.15*(white-lp);lp2+=.035*(white-lp2);
      const noise=(p.bright*white+(1-p.bright)*lp-lp2*.7);
      const attack=Math.min(1,t/.0018),tail=Math.min(1,(1-ratio)*10);
      let resonant=(Math.sin(phase)*.76+Math.sin(phase2)*p.second)*Math.exp(-t/p.decay);
      if(id==='jelly')resonant*=.8+.2*Math.cos(t*92);
      const transient=noise*p.noise*Math.exp(-t/p.noiseDecay);
      const val=Math.tanh((resonant+transient)*1.25)*attack*tail;
      out[i]=val;peak=Math.max(peak,Math.abs(val));
    }
    const gain=.64/Math.max(.001,peak);
    for(let i=0;i<length;i++)out[i]*=gain;
    out[0]=0;out[length-1]=0;
    return out;
  }
  let ctx=null,master=null,buffers=new Map(),voices=[],lastVariant=-1;
  function ensure(){
    if(ctx)return true;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return false;
    try{
      ctx=new Audio();master=ctx.createGain();master.gain.value=.78;
      const limiter=ctx.createDynamicsCompressor();
      limiter.threshold.value=-16;limiter.knee.value=18;limiter.ratio.value=5;limiter.attack.value=.002;limiter.release.value=.09;
      master.connect(limiter);limiter.connect(ctx.destination);
      return true;
    }catch{ctx=null;return false}
  }
  function buffer(id,variant){
    const key=id+':'+variant;
    if(!buffers.has(key)){
      const sample=samples(id,variant,ctx.sampleRate);
      const b=ctx.createBuffer(1,sample.length,ctx.sampleRate);
      b.getChannelData(0).set(sample);buffers.set(key,b);
    }
    return buffers.get(key);
  }
  function play(id,{volume=.65,count=1,special='normal',muted=false}={}){
    if(muted||volume<=0||!ensure())return;
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const now=ctx.currentTime;
    const variant=(lastVariant+1+Math.floor(Math.random()*3))%4;lastVariant=variant;
    // Au plus 4 sons courts dans une réaction en chaîne, volume contrôlé.
    const n=Math.min(4,Math.max(1,count));
    for(let i=0;i<n;i++){
      try{
        while(voices.length>=12){const old=voices.shift();try{old.stop()}catch{}}
        const source=ctx.createBufferSource(),gain=ctx.createGain();
        source.buffer=buffer(id,(variant+i)%4);
        const ratio=special==='diamond'?1.12:special==='gold'?1.05:special==='explosive'?.88:1;
        source.playbackRate.value=ratio*(1+i*.025);
        gain.gain.value=Math.max(0,Math.min(1,volume))*(i===0?1:.48)/Math.sqrt(n>1?1.4:1);
        source.connect(gain);gain.connect(master);voices.push(source);
        source.onended=()=>{voices=voices.filter(v=>v!==source);try{source.disconnect();gain.disconnect()}catch{}};
        source.start(now+i*.018);
      }catch{ /* Le jeu continue si l'audio est indisponible. */ }
    }
  }
  return {samples,play,profiles};
})();
