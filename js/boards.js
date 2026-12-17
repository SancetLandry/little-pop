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
  // Les huit premiers indices restent identiques pour les anciennes sauvegardes.
  function mask(name,cols,rows,fn){
    return {name,rows:Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>fn(x,y,cols,rows)?'1':'0').join(''))};
  }
  const rectangle=(name,c,r)=>mask(name,c,r,()=>true);
  layouts.push(
    rectangle('Le mini carré',4,4),
    rectangle('La grande bande',12,4),
    mask('Le donut',9,9,(x,y)=>{const d=Math.hypot(x-4,y-4);return d<=4.4&&d>=2.1}),
    {name:'La spirale',rows:['1111111','0000001','1111101','1000101','1011101','1000001','1111111']},
    {name:'L’étoile',rows:['0001000','0001000','1111111','0111110','0011100','0110110','0100010']},
    mask('Le damier',9,9,(x,y)=>(x+y)%2===0),
    mask('La vague',13,9,(x,y)=>Math.abs(y-(4+2.6*Math.sin(x*.67)))<1.6),
    mask('La rosace',11,11,(x,y)=>Math.hypot(x-5,y-5)<=2.1||[[5,2],[8,5],[5,8],[2,5]].some(([a,b])=>Math.hypot(x-a,y-b)<2.7)),
    mask('Le grand cœur',13,12,(x,y)=>{const a=(x-6)/6,b=(5-y)/5;return (a*a+b*b-1)**3-a*a*b*b*b<=0}),
    rectangle('Le rectangle XL',12,8),
    mask('Le grand diamant',15,15,(x,y)=>Math.abs(x-7)+Math.abs(y-7)<=7),
    rectangle('La planche géante',20,15)
  );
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
