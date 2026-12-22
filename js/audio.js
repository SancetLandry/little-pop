/* Sons originaux, synthèse hors ligne dans des buffers Web Audio.
   Pas de téléchargement, ni musique, ni demande de permission. */
'use strict';
LittlePop.audio=(()=>{
  // Impulsion de membrane : bruit filtré, résonances amorties et chute de pression.
  // Aucun son externe ; les variantes sont originales et générées à partir de ces profils.
  const profiles={
    classic:{duration:.085,f:245,decay:.010,noise:.72,edge:.14,body:.68},
    soap:{duration:.075,f:495,decay:.008,noise:.60,edge:.50,body:.40},
    paper:{duration:.065,f:760,decay:.006,noise:1.0,edge:.84,body:.17},
    silicone:{duration:.105,f:150,decay:.016,noise:.36,edge:.08,body:.94},
    jelly:{duration:.125,f:315,decay:.022,noise:.32,edge:.10,body:.84},
    cork:{duration:.095,f:190,decay:.014,noise:.55,edge:.20,body:.73},
    gold:{duration:.11,f:510,decay:.018,noise:.36,edge:.28,body:.65},
    diamond:{duration:.13,f:830,decay:.024,noise:.20,edge:.36,body:.66},
    explosive:{duration:.145,f:115,decay:.031,noise:.98,edge:.23,body:.72}
  };
  function samples(id,variant=0,rate=44100){
    const p=profiles[id]||profiles.classic;
    const length=Math.floor(rate*p.duration*(.96+.025*variant)),out=new Float32Array(length);
    let phase=0,phase2=0,low=0,mid=0,seed=(variant+1)*12493+id.length*8137,peak=0;
    const tune=[.93,1.02,1.07,.98][variant%4],lowCoeff=Math.min(.9,440/rate*2*Math.PI),midCoeff=Math.min(.95,3000/rate*2*Math.PI);
    for(let i=0;i<length;i++){
      const t=i/rate,ratio=i/(length-1);
      const f=p.f*tune*(.84+.54*Math.exp(-t/.005));
      phase+=2*Math.PI*f/rate;phase2+=2*Math.PI*f*1.63/rate;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const white=seed/2147483648-1;
      low+=lowCoeff*(white-low);
      mid+=midCoeff*(white-mid);
      const burst=(mid-low)*1.6+p.edge*(white-mid);
      const impulse=Math.exp(-t/.0045)*burst*p.noise;
      const body=(Math.sin(phase)+.27*Math.sin(phase2+.3))*Math.exp(-t/p.decay)*p.body;
      const attack=Math.min(1,t/.0009),tail=Math.min(1,(1-ratio)*12);
      const val=Math.tanh((impulse+body)*1.1)*attack*tail;
      out[i]=val;peak=Math.max(peak,Math.abs(val));
    }
    const gain=.62/Math.max(.001,peak);
    for(let i=0;i<length;i++)out[i]*=gain;
    out[0]=0;out[length-1]=0;
    return out;
  }
  function finishSamples(rate=44100){
    const out=new Float32Array(Math.floor(rate*.34)),notes=[[0,392,.16],[.09,523.25,.13]];
    for(let i=0;i<out.length;i++){
      const t=i/rate;
      for(const [offset,freq,amp] of notes){
        const q=t-offset;if(q<0)continue;
        out[i]+=amp*Math.min(1,q/.008)*Math.exp(-q/.063)*(Math.sin(q*freq*2*Math.PI)+.15*Math.sin(q*freq*4*Math.PI));
      }
      out[i]*=Math.min(1,(out.length-1-i)/(rate*.025));
    }
    out[0]=0;out[out.length-1]=0;return out;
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
      const sample=id==='finish'?finishSamples(ctx.sampleRate):samples(id,variant,ctx.sampleRate);
      const b=ctx.createBuffer(1,sample.length,ctx.sampleRate);
      b.getChannelData(0).set(sample);buffers.set(key,b);
    }
    return buffers.get(key);
  }
  function play(id,{volume=.65,count=1,special='normal',muted=false,stagger=.018}={}){
    if(muted||volume<=0||!ensure())return;
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const now=ctx.currentTime;
    const variant=(lastVariant+1+Math.floor(Math.random()*3))%4;lastVariant=variant;
    // Au plus 4 sons courts dans une réaction en chaîne, volume contrôlé.
    const n=Math.min(stagger>.018?6:4,Math.max(1,count));
    for(let i=0;i<n;i++){
      try{
        while(voices.length>=12){const old=voices.shift();try{old.stop()}catch{}}
        const source=ctx.createBufferSource(),gain=ctx.createGain();
        source.buffer=buffer(special!=='normal'&&i===0?special:id,(variant+i)%4);
        const ratio=special==='diamond'?1.12:special==='gold'?1.05:special==='explosive'?.88:1;
        source.playbackRate.value=ratio*(1+i*.025);
        gain.gain.value=Math.max(0,Math.min(1,volume))*(i===0?1:.48)/Math.sqrt(n>1?1.4:1);
        source.connect(gain);gain.connect(master);voices.push(source);
        source.onended=()=>{voices=voices.filter(v=>v!==source);try{source.disconnect();gain.disconnect()}catch{}};
        source.start(now+i*stagger);
      }catch{ /* Le jeu continue si l'audio est indisponible. */ }
    }
  }
  function finish({volume=.65,muted=false,delay=0}={}){
    if(muted||volume<=0||!ensure())return;
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    try{
      const source=ctx.createBufferSource(),gain=ctx.createGain();
      source.buffer=buffer('finish',0);gain.gain.value=volume*.55;
      source.connect(gain);gain.connect(master);
      source.onended=()=>{try{source.disconnect();gain.disconnect()}catch{}};
      source.start(ctx.currentTime+.075+delay/1000);
    }catch{}
  }
  return {samples,finishSamples,play,finish,profiles};
})();
