/* Sauvegarde locale versionnée. Aucune connexion ni donnée personnelle. */
'use strict';
LittlePop.save = (() => {
  const key='little-pop.v1';
  const boards=LittlePop.boards;
  const validIndex=(v,max)=>Number.isInteger(v)&&v>=0&&v<max;
  const safeInt=(v,fallback,min=0)=>Number.isSafeInteger(v)&&v>=min?v:fallback;
  function initial(reduced) {
    return {version:1,money:0,round:1,layout:0,palette:0,bag:boards.shuffledBag(0).filter(i=>i!==0),popped:[],shake:!reduced,life:!reduced,zoom:1};
  }
  function load(reduced) {
    const base=initial(reduced);
    try {
      const raw=JSON.parse(localStorage.getItem(key));
      if(!raw||raw.version!==1) return base;
      const layout=validIndex(raw.layout,boards.layouts.length)?raw.layout:0;
      const palette=validIndex(raw.palette,boards.palettes.length)?raw.palette:0;
      const n=boards.cellsFor(layout).length;
      const popped=Array.isArray(raw.popped)?[...new Set(raw.popped.filter(i=>validIndex(i,n)))]:[];
      const bag=Array.isArray(raw.bag)?[...new Set(raw.bag.filter(i=>validIndex(i,boards.layouts.length)&&i!==layout))]:boards.shuffledBag(layout).filter(i=>i!==layout);
      return {version:1,money:Math.max(popped.length,safeInt(raw.money,0)),round:safeInt(raw.round,1,1),layout,palette,bag,popped,
        shake:typeof raw.shake==='boolean'?raw.shake:base.shake,
        life:typeof raw.life==='boolean'?raw.life:base.life,
        zoom:Number.isFinite(raw.zoom)?Math.max(.5,Math.min(3,raw.zoom)):1};
    } catch { return base; }
  }
  function write(state) {
    try { localStorage.setItem(key,JSON.stringify(state)); return true; }
    catch { return false; }
  }
  return {load,write,key};
})();
