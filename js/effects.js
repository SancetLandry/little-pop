/* Animations du prototype, indépendantes du jeu et de la sauvegarde. */
'use strict';
LittlePop.effects = (() => {
  const config={pop:180,reward:320,shake:50,shakeAmount:.8,transition:180,appear:110,idleMax:7};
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
  }
  function renderPop(ctx,now,r,reduced) {
    const t=Math.max(0,now-r.time);
    if(t>=config.reward) return;
    if(t<config.pop&&!reduced) {
      const q=t/config.pop,ease=1-(1-q)**2;
      ctx.save();ctx.translate(r.x,r.y);
      ctx.globalAlpha=(1-q)*.8;ctx.strokeStyle=r.colors[0];ctx.lineWidth=1.6*(1-q)+.35;
      ctx.beginPath();ctx.arc(0,0,15+13*ease,0,Math.PI*2);ctx.stroke();
      ctx.globalAlpha=(1-q)*.32;ctx.lineWidth=.9;
      ctx.beginPath();ctx.arc(0,0,11+10*ease,0,Math.PI*2);ctx.stroke();
      for(let j=0;j<7;j++){
        const a=r.angle+j*Math.PI*2/7,d=13+17*ease+(j%3)*1.5;
        ctx.globalAlpha=(1-q)*.85;ctx.fillStyle=r.colors[j%3];
        const s=(j%2?2:2.8)*(1-q*.65);
        ctx.fillRect(Math.round(Math.cos(a)*d),Math.round(Math.sin(a)*d),s,s);
      }
      ctx.restore();
    }
    const q=t/config.reward;
    ctx.save();ctx.globalAlpha=Math.min(1,(1-q)*2.5);
    ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.lineWidth=2.5;ctx.strokeStyle='#f9edce';ctx.fillStyle='#b17b22';
    const y=r.y-9-(reduced?0:14*q);
    ctx.strokeText('+1',r.x,y);ctx.fillText('+1',r.x,y);ctx.restore();
  }
  return {config,shake,idleTransform,renderPop};
})();
