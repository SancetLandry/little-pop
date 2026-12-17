/* Sprites pixel art d'origine, mis en cache à leur résolution native. */
'use strict';
LittlePop.sprites = (() => {
  const shape=[[12,2],[30,2],[30,6],[35,6],[35,11],[39,11],[39,30],[35,30],[35,35],[30,35],[30,39],[12,39],[12,35],[7,35],[7,30],[3,30],[3,12],[7,12],[7,7],[12,7]];
  const layers=[
    [[12,4],[30,4],[30,8],[34,8],[34,13],[37,13],[37,29],[32,29],[32,34],[28,34],[28,36],[13,36],[13,33],[9,33],[9,29],[5,29],[5,13],[9,13],[9,8],[12,8]],
    [[12,5],[29,5],[29,9],[33,9],[33,13],[35,13],[35,26],[31,26],[31,30],[26,30],[26,33],[13,33],[13,29],[9,29],[9,25],[7,25],[7,13],[11,13],[11,9],[12,9]],
    [[13,7],[27,7],[27,10],[31,10],[31,14],[33,14],[33,23],[29,23],[29,27],[24,27],[24,29],[13,29],[13,25],[10,25],[10,20],[9,20],[9,14],[12,14],[12,9],[13,9]],
    [[13,9],[22,9],[22,12],[16,12],[16,17],[11,17],[11,13],[13,13]]
  ];
  function poly(ctx,points,color) {
    ctx.fillStyle=color; ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.fill();
  }
  function make(palette,id) {
    const canvas=document.createElement('canvas');canvas.width=canvas.height=42;
    const ctx=canvas.getContext('2d');
    poly(ctx,shape,palette?'#293f46':'#d9d4b8');
    if(palette) {
      layers.forEach((points,i)=>poly(ctx,points,palette[i]));
      ctx.fillStyle=palette[3];ctx.fillRect(11,20,3,3);
      if(id==='galaxy') {
        ctx.fillRect(27,12,2,7);ctx.fillRect(24,15,8,2);ctx.fillRect(18,24,2,5);ctx.fillRect(16,26,6,1);
        ctx.fillRect(29,25,2,2);
      }
      if(id==='diamond'){
        poly(ctx,[[21,10],[31,20],[21,32],[11,20]],'#d2f9ff');
        poly(ctx,[[21,10],[25,20],[21,32],[17,20]],'#ffffff');
        ctx.fillStyle='#73cde6';ctx.fillRect(15,19,3,2);ctx.fillRect(25,19,3,2);
      }
      if(id==='explosive'){
        poly(ctx,[[24,9],[12,23],[21,23],[17,33],[31,18],[23,18]],'#ffe696');
      }
      if(id==='lava') {
        poly(ctx,[[9,19],[15,19],[15,23],[21,23],[21,19],[27,19],[27,23],[32,23],[32,27],[25,27],[25,29],[17,29],[17,26],[10,26]],'#ffce64');
        ctx.fillStyle='#ffed9b';ctx.fillRect(22,21,3,2);
      }
    }
    return canvas;
  }
  const cache=LittlePop.boards.palettes.map(p=>make(p)), empty=make(null);
  const customs=Object.fromEntries(LittlePop.catalog.skins.filter(s=>s.colors).map(s=>[s.id,make(s.colors,s.id)]));
  const gold=make(LittlePop.catalog.goldColors),diamond=make(LittlePop.catalog.diamondColors,'diamond'),explosive=make(LittlePop.catalog.explosiveColors,'explosive');
  function get(id,palette){return customs[id]||cache[palette]}
  return {cache,empty,customs,gold,diamond,explosive,get};
})();
