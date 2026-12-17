/* Sauvegarde V2, même clé que la V0.2. Migration sans perte de progression. */
'use strict';
LittlePop.save = (() => {
  const key='little-pop.v1', boards=LittlePop.boards, catalog=LittlePop.catalog;
  const validIndex=(v,max)=>Number.isInteger(v)&&v>=0&&v<max;
  const safeInt=(v,fallback,min=0)=>Number.isSafeInteger(v)&&v>=min?v:fallback;
  function initial(reduced) {
    return {version:2,money:0,round:1,layout:0,palette:0,bag:boards.shuffledBag(0).filter(i=>i!==0),popped:[],
      shake:!reduced,life:!reduced,zoom:1,ownedSkins:['classic'],ownedEffects:['classic'],skin:'classic',effect:'classic',gold:catalog.freshGold(boards.cellsFor(0).length),zen:false};
  }
  function validOwned(type,value){
    return ['classic',...new Set(Array.isArray(value)?value.filter(id=>id!=='classic'&&catalog.get(type,id)):[])];
  }
  function load(reduced) {
    const base=initial(reduced);
    try {
      const raw=JSON.parse(localStorage.getItem(key));
      if(!raw||![1,2].includes(raw.version)) return base;
      const layout=validIndex(raw.layout,boards.layouts.length)?raw.layout:0;
      const palette=validIndex(raw.palette,boards.palettes.length)?raw.palette:0;
      const n=boards.cellsFor(layout).length;
      const popped=Array.isArray(raw.popped)?[...new Set(raw.popped.filter(i=>validIndex(i,n)))]:[];
      const bag=Array.isArray(raw.bag)?[...new Set(raw.bag.filter(i=>validIndex(i,boards.layouts.length)&&i!==layout))]:boards.shuffledBag(layout).filter(i=>i!==layout);
      const ownedSkins=validOwned('skin',raw.ownedSkins),ownedEffects=validOwned('effect',raw.ownedEffects);
      const gold=raw.version===2&&Array.isArray(raw.gold)?[...new Set(raw.gold.filter(i=>validIndex(i,n)))]:catalog.freshGold(n,popped);
      return {version:2,money:safeInt(raw.money,0),round:safeInt(raw.round,1,1),layout,palette,bag,popped,
        shake:typeof raw.shake==='boolean'?raw.shake:base.shake,
        life:typeof raw.life==='boolean'?raw.life:base.life,
        zoom:Number.isFinite(raw.zoom)?Math.max(.5,Math.min(3,raw.zoom)):1,
        ownedSkins,ownedEffects,skin:ownedSkins.includes(raw.skin)?raw.skin:'classic',effect:ownedEffects.includes(raw.effect)?raw.effect:'classic',
        gold,zen:raw.zen===true};
    } catch { return base; }
  }
  function write(state) {
    try { localStorage.setItem(key,JSON.stringify(state)); return true; }
    catch { return false; }
  }
  return {load,write,key};
})();
