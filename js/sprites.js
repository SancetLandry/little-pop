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
  function make(palette) {
    const canvas=document.createElement('canvas');canvas.width=canvas.height=42;
    const ctx=canvas.getContext('2d');
    poly(ctx,shape,palette?'#293f46':'#d9d4b8');
    if(palette) {
      layers.forEach((points,i)=>poly(ctx,points,palette[i]));
      ctx.fillStyle=palette[3];ctx.fillRect(11,20,3,3);
    }
    return canvas;
  }
  const cache=LittlePop.boards.palettes.map(make), empty=make(null);
  return {cache,empty};
})();
