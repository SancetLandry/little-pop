/* Micro-animations, effets cosmétiques et récompenses. */
'use strict';
LittlePop.effects = (() => {
  const config={pop:180,reward:320,shake:50,shakeAmount:.8,transition:440,appear:110,idleMax:7};
  function shake(now,last,enabled) {
    const t=now-last;
    if(!enabled||t<0||t>=config.shake) return {x:0,y:0,active:false};
    const d=1-t/config.shake;
    return {x:Math.cos(t*.16)*config.shakeAmount*d,y:Math.sin(t*.16)*config.shakeAmount*d,active:true};
  }
  function idleTransform(ctx,now,idle) {
    const q=Math.max(0,Math.min(1,(now-idle.time)/idle.duration));
    const p=Math.sin(q*Math.PI),v=Math.sin(q*Math.PI*2)*p;
    if(idle.type===0)ctx.scale(1+.065*p,1+.085*p);
    if(idle.type===1)ctx.scale(1+.085*v,1-.085*v);
    if(idle.type===2){ctx.translate(0,-3.125*p);ctx.rotate(.055*v)}
    if(idle.type===3){ctx.translate(2.25*v,-1.5*p);ctx.rotate(.09*v);ctx.scale(1+.025*p,1+.025*p)}
    if(idle.type===4){ctx.translate(idle.dx*2.2*v,idle.dy*2.2*v);ctx.scale(1+.045*p,1-.045*p)}
  }
  function star(ctx,x,y,s){
    ctx.beginPath();ctx.moveTo(x,y-s);ctx.lineTo(x+s*.25,y-s*.25);ctx.lineTo(x+s,y);
    ctx.lineTo(x+s*.25,y+s*.25);ctx.lineTo(x,y+s);ctx.lineTo(x-s*.25,y+s*.25);
    ctx.lineTo(x-s,y);ctx.lineTo(x-s*.25,y-s*.25);ctx.closePath();ctx.fill();
  }
  function heart(ctx,x,y,s){
    ctx.beginPath();ctx.moveTo(x,y+s*.8);ctx.bezierCurveTo(x-s*2,y-s*.5,x-s*.6,y-s*1.6,x,y-s*.45);
    ctx.bezierCurveTo(x+s*.6,y-s*1.6,x+s*2,y-s*.5,x,y+s*.8);ctx.fill();
  }
  function bolt(ctx,x,y,s){
    ctx.beginPath();ctx.moveTo(x+s*.3,y-s);ctx.lineTo(x-s*.7,y+s*.1);ctx.lineTo(x,y+s*.1);
    ctx.lineTo(x-s*.2,y+s);ctx.lineTo(x+s*.8,y-s*.2);ctx.lineTo(x+s*.1,y-s*.2);ctx.closePath();ctx.fill();
  }
  function renderPop(ctx,now,r,reduced,hideReward=false) {
    if(now<r.time)return;
    const t=Math.max(0,now-r.time);
    if(t>=config.reward) return;
    if(t<config.pop&&!reduced) {
      const q=t/config.pop,ease=1-(1-q)**2;
      const kind=r.special&&r.special!=='normal'?r.special:r.golden?'gold':(r.kind||'classic');
      const colors=kind==='gold'||kind==='sparkles'||kind==='lightning'?['#b88622','#efb830','#fff1a1']:
        kind==='diamond'?['#32658f','#62cfe5','#f4ffff']:kind==='explosive'?['#a74342','#ec775c','#ffe696']:kind==='hearts'?['#a53260','#ed668a','#ff97ad']:
        kind==='cosmic'?['#503681','#9272cf','#d7bbff']:
        kind==='confetti'?['#36b9ce','#ed668a','#76b96b','#f4c34e']:r.colors;
      ctx.save();ctx.translate(r.x,r.y);
      if(['classic','cosmic','gold','diamond','explosive'].includes(kind)){
        ctx.globalAlpha=(1-q)*.8;ctx.strokeStyle=colors[0];ctx.lineWidth=1.6*(1-q)+.35;
        ctx.beginPath();ctx.arc(0,0,15+(kind==='explosive'?41:13)*ease,0,Math.PI*2);ctx.stroke();
        ctx.globalAlpha=(1-q)*.32;ctx.lineWidth=.9;
        ctx.beginPath();ctx.arc(0,0,11+10*ease,0,Math.PI*2);ctx.stroke();
      }
      for(let j=0;j<7;j++){
        const a=r.angle+j*Math.PI*2/7,d=13+17*ease+(j%3)*1.5;
        const x=Math.round(Math.cos(a)*d),y=Math.round(Math.sin(a)*d);
        ctx.globalAlpha=(1-q)*.85;ctx.fillStyle=colors[j%colors.length];
        const s=(j%2?2:2.8)*(1-q*.65);
        if(['cosmic','gold','sparkles','diamond'].includes(kind))star(ctx,x,y,s*1.5);
        else if(kind==='hearts')heart(ctx,x,y,s*1.25);
        else if((kind==='lightning'||kind==='explosive'))bolt(ctx,x,y,s*1.8);
        else if(kind==='confetti'){ctx.save();ctx.translate(x,y);ctx.rotate(a+q);ctx.fillRect(-s,-s/2,s*2,s);ctx.restore()}
        else ctx.fillRect(x,y,s,s);
      }
      ctx.restore();
    }
    if(hideReward)return;
    const q=t/config.reward,label='+'+(r.reward||1);
    ctx.save();ctx.globalAlpha=Math.min(1,(1-q)*2.5);
    ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.lineWidth=2.5;ctx.strokeStyle='#f9edce';ctx.fillStyle=r.special==='diamond'?'#32658f':r.special==='explosive'?'#a74342':r.golden?'#9d692c':'#b17b22';
    const y=r.y-9-(reduced?0:14*q);
    ctx.strokeText(label,r.x,y);ctx.fillText(label,r.x,y);ctx.restore();
  }
  function completionProgress(elapsed,i,count){
    // L'onde parcourt la planche dans l'ordre de lecture, puis se dissipe.
    return Math.max(0,Math.min(1,(elapsed-(i/Math.max(1,count-1))*170)/260));
  }
  function renderCompletion(ctx,q,colors){
    if(q<=0||q>=1)return;
    const ease=1-(1-q)**2;
    ctx.globalAlpha=Math.sin(Math.PI*q)*.38;
    ctx.strokeStyle=colors[1];ctx.lineWidth=1.5;
    ctx.beginPath();ctx.arc(0,0,15+12*ease,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=colors[2];
    for(let j=0;j<3;j++){
      const a=j*2.094+1,d=20+14*ease;
      ctx.fillRect(Math.cos(a)*d,Math.sin(a)*d,2.4*(1-q),2.4*(1-q));
    }
  }
  function renderPowerPreview(ctx,cells,preview,elapsed,reduced,s,w,h,x,y){
    if(!preview.direct.length)return;
    const q=reduced?1:Math.min(1,elapsed/150),ease=1-(1-q)**3;
    const direct=new Set(preview.direct),center=preview.footprint[0];
    const visible=p=>Math.abs(p.x*s+x)<w/2+40*s&&Math.abs(p.y*s+y)<h/2+40*s;
    ctx.save();
    // Les cases manquantes matérialisent le motif sans promettre de pop.
    const live=new Set(preview.direct.map(i=>cells[i].x+':'+cells[i].y));
    ctx.save();ctx.globalAlpha=.36*ease;ctx.strokeStyle='#875e13';ctx.lineWidth=1.5;
    ctx.setLineDash([4,5]);
    for(const p of preview.footprint){
      if(!visible(p)||live.has(p.x+':'+p.y))continue;
      ctx.beginPath();ctx.arc(p.x,p.y,25.4,0,Math.PI*2);ctx.stroke();
    }
    ctx.restore();
    for(const i of preview.chain){
      const p=cells[i];if(!visible(p))continue;
      const primary=direct.has(i),main=p.x===center.x&&p.y===center.y;
      const dark=primary?'#875e13':'#286e83',light=primary?'#ffe59c':'#a8e8f4';
      ctx.globalAlpha=(main?.95:.82)*ease;ctx.strokeStyle=dark;ctx.lineWidth=main?3.4:2.6;
      ctx.beginPath();ctx.arc(p.x,p.y,25.4,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle=light;ctx.lineWidth=1.6;
      ctx.beginPath();ctx.arc(p.x,p.y,25.4,0,Math.PI*2);ctx.stroke();
      if(main&&preview.activated){ctx.fillStyle=light;star(ctx,p.x+19,p.y-19,4.5*ease)}
    }
    ctx.restore();
  }
  return {config,shake,idleTransform,renderPop,star,completionProgress,renderCompletion,renderPowerPreview};
})();
