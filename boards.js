/* Formes et palettes : modifiables sans toucher au moteur. */
'use strict';
window.LittlePop = window.LittlePop || {};
LittlePop.boards = (() => {
  const layouts = [
    {name:'Le carré',rows:['111111','111111','111111','111111','111111','111111']},
    {name:'Le cœur',rows:['0110110','1111111','1111111','1111111','0111110','0011100','0001000']},
    {name:'Le diamant',rows:['0001000','0011100','0111110','1111111','0111110','0011100','0001000']},
    {name:'La fleur',rows:['0011100','0111110','1111111','1111111','1111111','0111110','0011100']},
    {name:'Le rectangle',rows:['11111111','11111111','11111111','11111111']},
    {name:'Le papillon',rows:['1100011','1110111','1111111','0111110','1111111','1101011']},
    {name:'La croix',rows:['0011100','0011100','1111111','1111111','1111111','0011100','0011100']},
    {name:'La lune',rows:['0011100','0111000','1110000','1110000','1111000','0111110','0011100']}
  ];
  const palettes = [
    ['#24899d','#36b9ce','#65d7df','#e1fff2'],
    ['#ad526d','#df7994','#f2a5b6','#fff0e7'],
    ['#b28a29','#e6b645','#f8d77a','#fff7cb'],
    ['#487c49','#76b96b','#a5d68b','#efffcd'],
    ['#785ca6','#a18ad1','#c4b1eb','#f5eaff'],
    ['#b35f40','#e28a58','#f7b17d','#fff0c8']
  ];
  const step = 54;
  function cellsFor(index) {
    const {rows} = layouts[index], cols = rows[0].length, cells = [];
    rows.forEach((row,r) => [...row].forEach((value,c) => {
      if(value === '1') cells.push({x:(c-(cols-1)/2)*step,y:(r-(rows.length-1)/2)*step});
    }));
    return cells;
  }
  function shuffledBag(last) {
    const bag = layouts.map((_,i)=>i);
    for(let i=bag.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1)); [bag[i],bag[j]]=[bag[j],bag[i]];
    }
    if(bag[0]===last) [bag[0],bag[1]]=[bag[1],bag[0]];
    return bag;
  }
  function nextPalette(last) {
    const choices=palettes.map((_,i)=>i).filter(i=>i!==last);
    return choices[Math.floor(Math.random()*choices.length)];
  }
  return {layouts,palettes,step,cellsFor,shuffledBag,nextPalette};
})();
