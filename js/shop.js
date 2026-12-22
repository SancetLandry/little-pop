/* Boutique : prévisualisations gratuites, inventaire et équipement. */
'use strict';
LittlePop.shop=(()=>{
  function init({state,onChange,reduced}){
    const $=id=>document.getElementById(id);
    const dialog=$('shop'),items=$('shop-items'),msg=$('shop-message');
    const {catalog,sprites,audio,effects:fx}=LittlePop;
    let type='skin',previewFrames=new Set();
    const format=n=>n.toLocaleString('fr-FR');
    function stopPreviews(){previewFrames.forEach(id=>cancelAnimationFrame(id));previewFrames.clear()}
    function preview(canvas,item,category){
      const ctx=canvas.getContext('2d'),skin=category==='skin'?item:catalog.get('skin',state.skin);
      const sprite=sprites.get(skin.id,state.palette);
      const colors=skin.colors||LittlePop.boards.palettes[state.palette];
      const kind=category==='effect'?item.id:state.effect;
      const sound=category==='sound'?item.id:state.sound;
      let animation=0;
      function paint(now,start=null){
        ctx.clearRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=false;
        if(start===null){ctx.drawImage(sprite,22,10,52,52);return}
        const t=now-start;
        if(t>=fx.config.reward){ctx.drawImage(sprite,22,10,52,52);return}
        ctx.globalAlpha=.25;ctx.drawImage(sprites.empty,22,10,52,52);ctx.globalAlpha=1;
        fx.renderPop(ctx,now,{x:48,y:36,time:start,angle:.2,colors,kind,reward:1},reduced,true);
        animation=requestAnimationFrame(n=>{previewFrames.delete(animation);paint(n,start)});previewFrames.add(animation);
      }
      paint(0);
      return ()=>{if(animation){cancelAnimationFrame(animation);previewFrames.delete(animation)}const now=performance.now();paint(now,now);audio.play(sound,{volume:state.volume,muted:state.muted});if(state.muted||state.volume===0)msg.textContent='Active les sons et le volume dans les options pour écouter.'};
    }
    function render(){
      stopPreviews();items.replaceChildren();
      $('shop-money').textContent=format(state.money);
      $('tab-skin').setAttribute('aria-pressed',String(type==='skin'));
      $('tab-effect').setAttribute('aria-pressed',String(type==='effect'));
      $('tab-sound').setAttribute('aria-pressed',String(type==='sound'));
      $('tab-fragment').setAttribute('aria-pressed',String(type==='fragment'));
      $('shop-hint').textContent=type==='fragment'?'De rares bulles normales contiennent un fragment. Les skins se débloquent automatiquement, sans achat.':type==='sound'?'Clique sur une bulle pour écouter gratuitement le son.':'Clique sur une bulle pour essayer son effet. Les essais sont gratuits.';
      const category=type==='fragment'?'skin':type;
      const owned=catalog.owned(state,category),equipped=catalog.equipped(state,category);
      const products=type==='fragment'?catalog.fragmentSkins:catalog.items(type).filter(item=>!item.fragments);
      for(const item of products){
        const card=document.createElement('article');card.className='shop-card'+(equipped===item.id?' equipped':'');
        const button=document.createElement('button');button.type='button';button.className='shop-preview';
        button.setAttribute('aria-label',(type==='sound'?'Écouter ':'Essayer ')+item.name);
        const canvas=document.createElement('canvas');canvas.width=96;canvas.height=72;
        canvas.setAttribute('aria-hidden','true');button.append(canvas);
        button.onclick=preview(canvas,item,category);
        const name=document.createElement('h3');name.textContent=item.name;
        const price=document.createElement('span');price.className='price';
        price.textContent=equipped===item.id?'Équipé':owned.includes(item.id)?'Possédé':item.fragments?(state.fragments[item.id]||0)+' / '+item.fragments+' fragments':format(item.price)+' pièces';
        const buy=document.createElement('button');buy.type='button';buy.className='buy';buy.dataset.item=item.id;
        buy.textContent=equipped===item.id?'Équipé':owned.includes(item.id)?'Équiper':'Acheter et équiper';
        if(equipped===item.id)buy.disabled=true;
        else if(!owned.includes(item.id)&&item.fragments){buy.disabled=true;buy.classList.add('unaffordable');buy.textContent='À découvrir'}
        else if(!owned.includes(item.id)&&state.money<item.price){buy.disabled=true;buy.classList.add('unaffordable');buy.textContent='Pièces insuffisantes'}
        buy.onclick=()=>{
          const result=catalog.buyOrEquip(state,category,item.id);
          if(result.ok){onChange();msg.textContent=item.name+' équipé !';render();items.querySelector('[data-item="'+item.id+'"]')?.closest('article')?.querySelector('.shop-preview')?.focus()}
          else msg.textContent=result.reason;
        };
        card.append(button,name);if(type==='sound'){const detail=document.createElement('span');detail.className='sound-description';detail.textContent=item.description;card.append(detail)}card.append(price);if(item.fragments){const bar=document.createElement('progress');bar.className='fragment-progress';bar.max=item.fragments;bar.value=state.fragments[item.id]||0;bar.setAttribute('aria-label','Fragments de '+item.name);card.append(bar)}card.append(buy);items.append(card);
      }
    }
    function select(category){type=category;msg.textContent='';render()}
    function open(){msg.textContent='';render();dialog.showModal()}
    $('shop-open').onclick=open;
    $('shop-close').onclick=()=>dialog.close();
    $('tab-skin').onclick=()=>select('skin');
    $('tab-effect').onclick=()=>select('effect');
    $('tab-sound').onclick=()=>select('sound');
    $('tab-fragment').onclick=()=>select('fragment');
    dialog.addEventListener('close',()=>{stopPreviews();$('shop-open').focus()});
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
    return {isOpen:()=>dialog.open};
  }
  return {init};
})();
