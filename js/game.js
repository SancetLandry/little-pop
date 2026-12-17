/* Little Pop – caméra, contrôles et boucle de jeu. */
'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const c=$('board'),ctx=c.getContext('2d');
  const {boards,save,sprites,catalog,audio,talents,effects:fx}=LittlePop;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state=save.load(reduced);
  const talentState=talents.load();let talentUI=null,held=null,slideReadyAt=0;
  const slideCooldown=1000;
  const popped=new Set(state.popped);
  let gold=new Set(state.gold),diamond=new Set(state.diamond),explosive=new Set(state.explosive);
  let cells=boards.cellsFor(state.layout),w=1,h=1,z=state.zoom,x=0,y=0;
  let down=null,drag=false,complete=null,born=null,raf=0,shakeAt=-1000,effects=[],idles=new Map(),idleTimer=0;
  let keyboardIndex=-1;
  $('shake').checked=state.shake;
  $('life').checked=state.life;
  $('sound-enabled').checked=!state.muted;$('volume').value=Math.round(state.volume*100);
  function persist(){
    state.popped=[...popped];state.gold=[...gold];state.diamond=[...diamond];state.explosive=[...explosive];state.zoom=z;
    const baseOK=save.write(state),talentsOK=talents.write(talentState);
    $('save-status').textContent=baseOK&&talentsOK?'':'Sauvegarde locale indisponible sur ce navigateur.';
  }
  function updateHUD(){
    $('money').textContent=state.money.toLocaleString('fr-FR');
    $('round').textContent='PLANCHE N° '+String(state.round).padStart(2,'0');
    $('count').textContent=popped.size+' / '+cells.length;
    $('board-name').textContent=boards.layouts[state.layout].name;
    $('fit').textContent=Math.round(z*100)+'%';
    const progression=talents.stats(talentState);
    $('hud-level').textContent='Niv. '+progression.level;
    $('hud-talent-points').hidden=!progression.points;
    $('hud-talent-points').textContent=progression.points;talentUI?.progress();updateSlideStatus(performance.now());
    $('minus').disabled=z<=.5;$('plus').disabled=z>=3;
  }
  function next(now){
    if(!state.bag.length)state.bag=boards.shuffledBag(state.layout);
    state.layout=state.bag.shift();state.palette=boards.nextPalette(state.palette);
    state.round++;finishSlide();popped.clear();complete=null;born=now;idles.clear();
    cells=boards.cellsFor(state.layout);const specials=catalog.freshSpecials(cells.length,[],null,talents.bonuses(talentState));gold=new Set(specials.gold);diamond=new Set(specials.diamond);explosive=new Set(specials.explosive);x=0;y=0;keyboardIndex=-1;
    // Le zoom est conservé; la caméra se recentre sur la nouvelle forme.
    if(down){down.x=0;down.y=0;down.a=down.lastA;down.b=down.lastB;}
    persist();updateHUD();
  }
  function baseScale(){
    const layout=boards.layouts[state.layout];
    // Ajuste la planche à l'écran, avec des bulles un peu plus grandes sur ordinateur.
    return Math.max(.01,Math.min(1.65,(w-18)/(layout.rows[0].length*boards.step),(h-18)/(layout.rows.length*boards.step)));
  }
  const scale=()=>baseScale()*z;
  function scheduleIdle(){
    clearTimeout(idleTimer);
    idleTimer=setTimeout(()=>{
      if(state.life&&complete===null&&!drag&&!document.hidden){
        const s=scale();
        const choices=cells.map((_,i)=>i).filter(i=>!popped.has(i)&&!idles.has(i)&&Math.abs(cells[i].x*s+x)<w/2-12&&Math.abs(cells[i].y*s+y)<h/2-12);
        const n=Math.min(choices.length,Math.max(0,fx.config.idleMax-idles.size),2+Math.floor(Math.random()*3));
        for(let j=0;j<n;j++){
          const i=choices.splice(Math.floor(Math.random()*choices.length),1)[0];
          idles.set(i,{time:performance.now()+Math.random()*240,duration:700+Math.random()*550,type:Math.floor(Math.random()*4)});
        }
        if(n)requestDraw();
      }
      scheduleIdle();
    },350+Math.random()*600);
  }
  function requestDraw(){if(!raf)raf=requestAnimationFrame(draw)}
  function draw(now){
    raf=0;
    if(complete!==null&&now-complete>=fx.config.transition)next(now);
    updateSlideStatus(now);
    for(const [i,a] of idles){if(now-a.time>=a.duration||popped.has(i))idles.delete(i)}
    const s=scale();
    const shake=fx.shake(now,shakeAt,state.shake&&!drag);
    ctx.setTransform(c.width/w,0,0,c.height/h,0,0);ctx.clearRect(0,0,w,h);
    ctx.imageSmoothingEnabled=false;
    const appearing=born!==null&&!reduced&&now-born<fx.config.appear;
    let shimmer=false;
    ctx.save();ctx.translate(w/2+x+shake.x,h/2+y+shake.y);ctx.scale(s,s);
    cells.forEach((cell,i)=>{
      // Ne pas dessiner les bulles complètement hors du cadre.
      if(Math.abs(cell.x*s+x)>w/2+40*s||Math.abs(cell.y*s+y)>h/2+40*s)return;
      ctx.save();ctx.translate(cell.x,cell.y);
      if(popped.has(i)){
        ctx.globalAlpha=.25;ctx.drawImage(sprites.empty,-26.25,-26.25,52.5,52.5);
      }else{
        if(appearing)ctx.globalAlpha=Math.max(0,Math.min(1,(now-born)/fx.config.appear));
        if(idles.has(i))fx.idleTransform(ctx,now,idles.get(i));
        ctx.drawImage(gold.has(i)?sprites.gold:diamond.has(i)?sprites.diamond:explosive.has(i)?sprites.explosive:sprites.get(state.skin,state.palette),-26.25,-26.25,52.5,52.5);
        if((gold.has(i)||diamond.has(i)||explosive.has(i))&&!reduced){
          shimmer=true;
          const sparkle=.5+.5*Math.sin(now/280+i*1.9);
          ctx.globalAlpha=.5+.5*sparkle;ctx.fillStyle=diamond.has(i)?'#f4ffff':explosive.has(i)?'#fff0ad':'#ffed9b';
          fx.star(ctx,17,-16,3.8+1.2*sparkle);
          ctx.globalAlpha=1;
        }
      }
      ctx.restore();
      if(keyboardIndex===i&&document.activeElement===c&&!popped.has(i)){
        ctx.strokeStyle='#b17b22';ctx.lineWidth=1.5;ctx.setLineDash([3,3]);
        ctx.strokeRect(cell.x-25,cell.y-25,50,50);ctx.setLineDash([]);
      }
    });
    effects=effects.filter(r=>now-r.time<fx.config.reward);
    effects.forEach(r=>fx.renderPop(ctx,now,r,reduced,state.zen));
    ctx.restore();
    if(complete!==null||appearing||shake.active||idles.size||effects.length||shimmer||now<slideReadyAt)requestDraw();
  }
  function resize(){
    w=Math.max(1,c.clientWidth);h=Math.max(1,c.clientHeight);
    const d=Math.min(3,window.devicePixelRatio||1);
    c.width=Math.max(1,Math.round(w*d));c.height=Math.max(1,Math.round(h*d));
    requestDraw();
  }
  function zoom(v,px=w/2,py=h/2){
    const nz=Math.min(3,Math.max(.5,v)),r=nz/z;
    x=px-w/2-(px-w/2-x)*r;y=py-h/2-(py-h/2-y)*r;z=nz;
    persist();updateHUD();requestDraw();
  }
  function pos(e){const r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  function hit(a,b){
    const gx=(a-w/2-x)/scale(),gy=(b-h/2-y)/scale();
    return cells.findIndex(cell=>Math.hypot(gx-cell.x,gy-cell.y)<25);
  }
  function pop(i){
    if(i<0||popped.has(i)||complete!==null)return;
    const now=performance.now(),chain=catalog.chain(cells,popped,explosive,i,boards.step);
    if(!chain.length)return;
    const bonus=talents.bonuses(talentState);
    const normal=index=>!gold.has(index)&&!diamond.has(index)&&!explosive.has(index);
    if(chain.length===1&&normal(i)&&bonus.double>0&&Math.random()<bonus.double){
      const neighbors=cells.map((cell,index)=>({cell,index})).filter(({cell,index})=>index!==i&&!popped.has(index)&&normal(index)&&Math.hypot(cell.x-cells[i].x,cell.y-cells[i].y)<=boards.step*1.42);
      if(neighbors.length)chain.push(neighbors[Math.floor(Math.random()*neighbors.length)].index);
    }
    talentState.xp+=chain.length;
    shakeAt=now;
    let soundSpecial='normal';
    const normalColors=catalog.get('skin',state.skin).colors||boards.palettes[state.palette];
    for(const index of chain){
      popped.add(index);idles.delete(index);
      const special=gold.has(index)?'gold':diamond.has(index)?'diamond':explosive.has(index)?'explosive':'normal';
      if(index===i)soundSpecial=special;
      const reward=special==='gold'?catalog.goldReward:special==='diamond'?catalog.diamondReward:special==='normal'?talents.normalReward(talentState):1;
      const colors=special==='gold'?catalog.goldColors:special==='diamond'?catalog.diamondColors:special==='explosive'?catalog.explosiveColors:normalColors;
      effects.push({...cells[index],time:now,angle:Math.random()*Math.PI*2,colors:colors.slice(0,3),kind:state.effect,special,golden:special==='gold',reward});
      state.money+=reward;
    }
    audio.play(state.sound,{volume:state.volume,muted:state.muted,count:chain.length,special:soundSpecial});
    if(popped.size===cells.length)complete=now;
    persist();updateHUD();requestDraw();return true;
  }
  function updateSlideStatus(now){
    const status=$('slide-status'),limit=talents.bonuses(talentState).slide;
    status.hidden=!limit;
    if(!limit)return;
    const remaining=Math.max(0,slideReadyAt-now);
    const label=remaining>0?'Glissé · '+(Math.ceil(remaining/100)/10).toFixed(1).replace('.',',')+' s':
      held?held.remaining===0?'Glissé · Relâche le clic':'Glissé · '+held.remaining+'/'+limit:'Glissé · Prêt';
    if(status.textContent!==label)status.textContent=label;
  }
  function startCooldown(){
    slideReadyAt=performance.now()+slideCooldown;
    if(held)held.cooldownStarted=true;
    updateSlideStatus(performance.now());requestDraw();
  }
  function finishSlide(){
    if(held?.usedSlide&&!held.cooldownStarted)startCooldown();
    held=null;updateSlideStatus(performance.now());requestDraw();
  }
  // Chaque maintien autorise 3/4/5 pops manuels, sans délai entre eux.
  function slideTo(a,b){
    if(!held||held.remaining<=0||complete!==null)return;
    if(!talents.bonuses(talentState).slide){finishSlide();return}
    const s=scale(),ax=held.a,ay=held.b,dx=a-ax,dy=b-ay;
    held.a=a;held.b=b;
    if(dx*dx+dy*dy<.01)return;
    const hits=[];
    for(let i=0;i<cells.length;i++){
      if(popped.has(i))continue;
      const cx=w/2+x+cells[i].x*s,cy=h/2+y+cells[i].y*s;
      const t=Math.max(0,Math.min(1,((cx-ax)*dx+(cy-ay)*dy)/(dx*dx+dy*dy)));
      if(Math.hypot(ax+t*dx-cx,ay+t*dy-cy)<25*s)hits.push({i,t});
    }
    hits.sort((a,b)=>a.t-b.t);
    for(const {i} of hits){
      if(!held.remaining||complete!==null)break;
      if(pop(i)){
        held.remaining--;held.usedSlide=true;
        if(!held.remaining)startCooldown();
      }
    }
    updateSlideStatus(performance.now());
  }
  function cursor(a,b){const i=hit(a,b);c.style.cursor=i>=0&&!popped.has(i)?'pointer':'default'}
  c.addEventListener('pointerdown',e=>{
    const [a,b]=pos(e);
    keyboardIndex=-1;
    if(e.button===2||e.pointerType==='touch'){
      if(down)return;
      finishSlide();e.preventDefault();down={a,b,lastA:a,lastB:b,x,y,id:e.pointerId,touch:e.pointerType==='touch'};
      drag=e.button===2;c.setPointerCapture(e.pointerId);if(drag)c.style.cursor='grabbing';
    }else if(e.button===0&&!drag){e.preventDefault();
      const hitPop=pop(hit(a,b)),limit=talents.bonuses(talentState).slide;
      if(limit&&performance.now()>=slideReadyAt&&!held){
        held={id:e.pointerId,a,b,remaining:limit-(hitPop?1:0),usedSlide:false,cooldownStarted:false};
        c.setPointerCapture(e.pointerId);
      }
      cursor(a,b);updateSlideStatus(performance.now());
    }
    requestDraw();
  });
  c.addEventListener('pointermove',e=>{
    const [a,b]=pos(e);
    if(down&&down.id===e.pointerId){
      down.lastA=a;down.lastB=b;
      if(!down.touch&&!(e.buttons&2)){cancel();return}
      if(down.touch&&Math.hypot(a-down.a,b-down.b)>5)drag=true;
      if(drag){x=down.x+a-down.a;y=down.y+b-down.b;c.style.cursor='grabbing';requestDraw()}
    }else{
      if(held&&held.id===e.pointerId){
        if(!(e.buttons&1)||(e.buttons&2))finishSlide();
        else slideTo(a,b);
      }
      cursor(a,b);
    }
  });
  c.addEventListener('pointerup',e=>{
    if(held&&held.id===e.pointerId)finishSlide();
    if(!down||down.id!==e.pointerId)return;
    const [a,b]=pos(e);if(down.touch&&!drag)pop(hit(a,b));
    cancel();cursor(a,b);requestDraw();
  });
  function cancel(){finishSlide();down=null;drag=false;c.style.cursor='default'}
  c.addEventListener('pointercancel',cancel);c.addEventListener('lostpointercapture',cancel);
  window.addEventListener('blur',cancel);
  document.addEventListener?.('visibilitychange',()=>{if(document.hidden)cancel()});
  c.addEventListener('contextmenu',e=>e.preventDefault());
  c.addEventListener('wheel',e=>{
    e.preventDefault();
    const [a,b]=pos(e);const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?h:1);
    zoom(z*Math.exp(-delta*.0015),a,b);
  },{passive:false});
  // Une approche clavier alternative, sans changer les contrôles souris.
  c.addEventListener('keydown',e=>{
    if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','Enter',' '].includes(e.key)){
      e.preventDefault();const remaining=cells.map((_,i)=>i).filter(i=>!popped.has(i));
      if(!remaining.length)return;
      const at=remaining.indexOf(keyboardIndex);
      if(e.key==='Enter'||e.key===' '){pop(at<0?remaining[0]:keyboardIndex);keyboardIndex=-1}
      else {const back=e.key==='ArrowLeft'||e.key==='ArrowUp';keyboardIndex=remaining[at<0?(back?remaining.length-1:0):(at+(back?-1:1)+remaining.length)%remaining.length]}
      requestDraw();
    }
  });
  c.addEventListener('blur',()=>{keyboardIndex=-1;requestDraw()});
  $('plus').onclick=()=>zoom(z*1.25);
  $('minus').onclick=()=>zoom(z/1.25);
  $('fit').onclick=()=>{z=1;x=0;y=0;persist();updateHUD();requestDraw()};
  $('shake').onchange=()=>{state.shake=$('shake').checked;persist();requestDraw()};
  $('life').onchange=()=>{state.life=$('life').checked;if(!state.life)idles.clear();persist();requestDraw()};
  $('sound-enabled').onchange=()=>{state.muted=!$('sound-enabled').checked;persist();if(!state.muted)audio.play(state.sound,{volume:state.volume})};
  $('volume').oninput=()=>{state.volume=Math.max(0,Math.min(1,Number($('volume').value)/100));$('volume-value').textContent=Math.round(state.volume*100)+'%';persist()};
  $('volume').onchange=()=>audio.play(state.sound,{volume:state.volume,muted:state.muted});
  $('volume-value').textContent=Math.round(state.volume*100)+'%';
  function setZen(enabled){
    state.zen=enabled;$('game').classList.toggle('zen',enabled);
    $('zen').setAttribute('aria-pressed',String(enabled));persist();requestDraw();
  }
  const settingsDialog=$('settings-dialog');
  const settingsOpen=$('settings-open');
  function openSettings(){
    settingsDialog.showModal();
    settingsOpen.setAttribute('aria-expanded','true');
  }
  function closeSettings(){
    if(settingsDialog.open)settingsDialog.close();
  }
  settingsOpen.onclick=openSettings;
  $('settings-close').onclick=closeSettings;
  settingsDialog.addEventListener('close',()=>{
    settingsOpen.setAttribute('aria-expanded','false');
    if(!state.zen)settingsOpen.focus();
  });
  settingsDialog.addEventListener('click',e=>{
    if(e.target!==settingsDialog)return;
    const r=settingsDialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSettings();
  });
  $('zen').onclick=()=>{setZen(true);closeSettings();$('zen-exit').focus()};
  $('zen-exit').onclick=()=>setZen(false);
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.zen)setZen(false)});
  talentUI=LittlePop.talentUI.init({state:talentState,onChange:()=>{finishSlide();persist();updateHUD();requestDraw()}});
  LittlePop.shop.init({state,reduced,onChange:()=>{persist();updateHUD();requestDraw()}});
  $('game').classList.toggle('zen',state.zen);$('zen').setAttribute('aria-pressed',String(state.zen));
  new ResizeObserver(resize).observe(c);
  if(popped.size===cells.length)next(performance.now());
  updateHUD();persist();resize();scheduleIdle();
})();
