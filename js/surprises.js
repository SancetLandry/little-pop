/* Tirage exclusif et sans incidence sur l'ordre des planches ordinaires. */
'use strict';
LittlePop.surprises=(()=>{
  const events=[
    {id:'rainbow',name:'Arc-en-ciel',chance:.05},
    {id:'golden',name:'Trésor doré',chance:.001},
    {id:'giant',name:'Bulles géantes',chance:.02},
    {id:'diamond',name:'Cristallerie',chance:.005},
    {id:'explosive',name:'Feu d’artifice',chance:.01},
    {id:'secret',name:'Le chat secret',chance:.01}
  ];
  const get=id=>events.find(e=>e.id===id);
  function roll(random=Math.random){
    let r=random();for(const e of events){if(r<e.chance)return e.id;r-=e.chance}return null;
  }
  // 36 bulles : même nombre que le carré (compatibilité de sauvegarde V3).
  const secret={name:'Le chat secret',rows:['1100011','1110111','1111111','1111111','1111111','0111110']};
  function layoutFor(index,event,generated=null){return event==='secret'?secret:event==='giant'?LittlePop.boards.layouts[8]:generated?LittlePop.procedural.layout(generated):LittlePop.boards.layouts[index]}
  function cellsFor(index,event,generated=null){
    const {rows}=layoutFor(index,event,generated),cols=rows[0].length,step=LittlePop.boards.step,cells=[];
    rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')cells.push({x:(x-(cols-1)/2)*step,y:(y-(rows.length-1)/2)*step})}));
    return cells;
  }
  function specials(n,event,rates,random=Math.random){
    const cat=LittlePop.catalog;
    if(event==='golden')return {gold:Array.from({length:n},(_,i)=>i),diamond:[],explosive:[]};
    const result=cat.freshSpecials(n,[],null,rates);
    if(!['diamond','explosive'].includes(event))return result;
    const target=result[event],occupied=new Set([...result.gold,...result.diamond,...result.explosive]);
    const choices=Array.from({length:n},(_,i)=>i).filter(i=>!occupied.has(i));
    const minimum=Math.min(n,Math.max(1,Math.ceil(n*(event==='diamond'?.06:.14))));
    while(choices.length&&target.length<minimum){
      target.push(choices.splice(Math.floor(random()*choices.length),1)[0]);
    }
    return result;
  }
  return {events,get,roll,layoutFor,cellsFor,specials};
})();
