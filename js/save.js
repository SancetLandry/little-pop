/* Sauvegarde V3, clé stable. Migration des versions V1 et V2. */
'use strict';
LittlePop.save = (() => {
  const key='little-pop.v1', boards=LittlePop.boards, catalog=LittlePop.catalog, surprises=LittlePop.surprises, procedural=LittlePop.procedural,progress=LittlePop.progress;
  const validIndex=(v,max)=>Number.isInteger(v)&&v>=0&&v<max;
  const safeInt=(v,fallback,min=0)=>Number.isSafeInteger(v)&&v>=min?v:fallback;
  function initial(reduced) {
    return {version:3,money:0,round:1,layout:0,palette:0,bag:boards.shuffledBag(0).filter(i=>i!==0),popped:[],
      shake:!reduced,life:!reduced,zoom:1,ownedSkins:['classic'],ownedEffects:['classic'],skin:'classic',effect:'classic',
      ownedSounds:['classic'],sound:'classic',muted:false,volume:.65,
      ...catalog.freshSpecials(boards.cellsFor(0).length),event:null,generated:null,pattern:null,fragments:progress.cleanFragments(null,['classic']),stats:progress.cleanStats(null),zen:false};
  }
  function validOwned(type,value){
    return ['classic',...new Set(Array.isArray(value)?value.filter(id=>id!=='classic'&&catalog.get(type,id)):[])];
  }
  function load(reduced) {
    const base=initial(reduced);
    try {
      const raw=JSON.parse(localStorage.getItem(key));
      if(!raw||![1,2,3].includes(raw.version)) return base;
      const layout=validIndex(raw.layout,boards.layouts.length)?raw.layout:0;
      const palette=validIndex(raw.palette,boards.palettes.length)?raw.palette:0;
      const event=surprises.get(raw.event)&& (raw.event!=='secret'||layout===0)&&(!['giant','crystal','mega'].includes(raw.event)||layout===8)&&(raw.event!=='micro'||layout===19)?raw.event:null;
      const generated=raw.version===3&&!['secret','giant','crystal','mega','micro'].includes(event)?procedural.validate(raw.generated):null;
      const n=surprises.cellsFor(layout,event,generated).length;
      const clean=(arr)=>Array.isArray(arr)?[...new Set(arr.filter(i=>validIndex(i,n)))]:[];
      const popped=clean(raw.popped);
      let bag=Array.isArray(raw.bag)?[...new Set(raw.bag.filter(i=>validIndex(i,boards.layouts.length)&&(i!==layout||['giant','secret','crystal','mega','micro'].includes(event)||generated)))]:boards.shuffledBag(layout).filter(i=>i!==layout);
      // Insère les nouvelles planches dans la fin du cycle existant.
      if(raw.version<3&&Array.isArray(raw.bag)){
        const extra=boards.shuffledBag(layout).filter(i=>i>=8&&i!==layout&&!bag.includes(i));
        bag=[...bag,...extra];
      }
      const ownedSkins=validOwned('skin',raw.ownedSkins),ownedEffects=validOwned('effect',raw.ownedEffects),ownedSounds=validOwned('sound',raw.ownedSounds);
      let specials;
      if(raw.version===3){
        const gold=clean(raw.gold),diamond=clean(raw.diamond).filter(i=>!gold.includes(i)),
          explosive=clean(raw.explosive).filter(i=>!gold.includes(i)&&!diamond.includes(i));
        specials={gold,diamond,explosive};
      }else specials=catalog.freshSpecials(n,popped,raw.version===2&&Array.isArray(raw.gold)?clean(raw.gold):null);
      return {version:3,money:safeInt(raw.money,0),round:safeInt(raw.round,1,1),layout,palette,bag,popped,
        shake:typeof raw.shake==='boolean'?raw.shake:base.shake,
        life:typeof raw.life==='boolean'?raw.life:base.life,
        zoom:Number.isFinite(raw.zoom)?Math.max(.5,Math.min(12,raw.zoom)):1,
        ownedSkins,ownedEffects,ownedSounds,skin:ownedSkins.includes(raw.skin)?raw.skin:'classic',effect:ownedEffects.includes(raw.effect)?raw.effect:'classic',
        sound:ownedSounds.includes(raw.sound)?raw.sound:'classic',muted:raw.muted===true,volume:Number.isFinite(raw.volume)?Math.max(0,Math.min(1,raw.volume)):.65,
        ...specials,event,generated,pattern:surprises.validatePattern(raw.pattern,ownedSkins,event),fragments:progress.cleanFragments(raw.fragments,ownedSkins),stats:progress.cleanStats(raw.stats),zen:raw.zen===true};
    } catch { return base; }
  }
  function write(state) {
    try { localStorage.setItem(key,JSON.stringify(state)); return true; }
    catch { return false; }
  }
  return {load,write,key};
})();
