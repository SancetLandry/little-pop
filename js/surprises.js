/* Tirage exclusif et sans incidence sur l'ordre des planches ordinaires. */
'use strict';
LittlePop.surprises=(()=>{
  const events=[
    {id:'rainbow',name:'Mosaïque',chance:.10},
    {id:'golden',name:'Trésor doré',chance:.001},
    {id:'giant',name:'Bulles géantes',chance:.02},
    {id:'diamond',name:'Cristallerie',chance:.005},
    {id:'explosive',name:'Feu d’artifice',chance:.01},
    {id:'secret',name:'Le chat secret',chance:.01},
    {id:'crystal',name:'Le trésor de diamant',chance:.0005},
    {id:'micro',name:'Les microbulles',chance:.001},
    {id:'mega',name:'Les bulles XXL',chance:.0005},
    {id:'pixel',name:'Le champignon pixel',chance:.001}
  ];
  const get=id=>events.find(e=>e.id===id);
  function roll(random=Math.random){
    let r=random();for(const e of events){if(r<e.chance)return e.id;r-=e.chance}return null;
  }
  // 36 bulles : même nombre que le carré (compatibilité de sauvegarde V3).
  const secret={name:'Le chat secret',rows:['1100011','1110111','1111111','1111111','1111111','0111110']};
  // Masque original de champignon, stocké au format procédural compatible.
  const pixelRows=['000111000','001111100','011111110','111111111','111111111','000111000','000111000','000111000','000111000'];
  function pixelShape(){return {kind:'ellipse',rows:[...pixelRows]}}
  const patternKinds=['stripes','diagonal','rings','spiral'];
  const paletteCount=()=>LittlePop.boards.palettes.length;
  function makePattern(owned,random=Math.random,pixel=false){
    // Six couleurs classiques gratuites + uniquement les skins effectivement acquis.
    const pool=Array.from({length:paletteCount()},(_,palette)=>({skin:'classic',palette}));
    const customs=[...new Set(owned)].filter(id=>id!=='classic'&&LittlePop.catalog.get('skin',id)?.colors).map(skin=>({skin,palette:0}));
    pool.push(...customs);
    const colors=[];
    if(customs.length){
      const chosen=customs[Math.floor(random()*customs.length)];colors.push(chosen);pool.splice(pool.indexOf(chosen),1);
    }
    const count=pixel?3:3+Math.floor(random()*3);
    while(colors.length<count&&pool.length)colors.push(pool.splice(Math.floor(random()*pool.length),1)[0]);
    return {kind:pixel?'pixel':patternKinds[Math.floor(random()*patternKinds.length)],colors,phase:Math.floor(random()*6)};
  }
  function validatePattern(raw,owned,event){
    if(!['rainbow','pixel'].includes(event)||!raw||!['pixel',...patternKinds].includes(raw.kind)||((event==='pixel')!==(raw.kind==='pixel'))||!Array.isArray(raw.colors)||raw.colors.length<3||raw.colors.length>5)return null;
    const colors=[];
    for(const c of raw.colors){
      if(!c||!owned.includes(c.skin)||!Number.isInteger(c.palette)||c.palette<0||c.palette>=paletteCount()||!LittlePop.catalog.get('skin',c.skin))return null;
      colors.push({skin:c.skin,palette:c.palette});
    }
    if(new Set(colors.map(c=>c.skin+':'+c.palette)).size!==colors.length)return null;
    return {kind:raw.kind,colors,phase:Number.isInteger(raw.phase)&&raw.phase>=0&&raw.phase<6?raw.phase:0};
  }
  function colorAt(pattern,cell,layout,step=54){
    const x=cell.x/step,y=cell.y/step,cols=layout.rows[0].length,rows=layout.rows.length;
    const c=Math.round(x+(cols-1)/2),r=Math.round(y+(rows-1)/2);
    const n=pattern.colors.length,b=Math.max(1,Math.floor(Math.min(cols,rows)/n));
    let k;
    switch(pattern.kind){
      case 'diagonal':k=Math.floor((c+r)/b);break;
      case 'rings':k=Math.floor(Math.hypot(x,y)/b);break;
      case 'spiral':k=Math.floor(Math.hypot(x,y)/b+(Math.atan2(y,x)+Math.PI)*n/(2*Math.PI));break;
      case 'pixel':k=r>=5?2:(r===1&&c===4||r===3&&(c===2||c===6)||r===4&&c===4)?1:0;break;
      default:k=Math.floor((pattern.phase%2?c:r)/b);
    }
    return pattern.colors[(k+(pattern.kind==='pixel'?0:pattern.phase))%n];
  }
  const mega={name:'Les bulles XXL',rows:['111','111','111']};
  function layoutFor(index,event,generated=null){return event==='secret'?secret:event==='mega'?mega:event==='giant'?LittlePop.boards.layouts[8]:generated?LittlePop.procedural.layout(generated):LittlePop.boards.layouts[index]}
  function cellsFor(index,event,generated=null){
    const {rows}=layoutFor(index,event,generated),cols=rows[0].length,step=LittlePop.boards.step,cells=[];
    rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')cells.push({x:(x-(cols-1)/2)*step,y:(y-(rows.length-1)/2)*step})}));
    return cells;
  }
  function specials(n,event,rates,random=Math.random){
    const cat=LittlePop.catalog;
    if(event==='golden')return {gold:Array.from({length:n},(_,i)=>i),diamond:[],explosive:[]};
    if(event==='crystal')return {gold:[],diamond:Array.from({length:n},(_,i)=>i),explosive:[]};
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
  return {events,get,roll,layoutFor,cellsFor,specials,pixelShape,makePattern,validatePattern,colorAt};
})();
