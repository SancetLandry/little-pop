/* Formes procédurales : masques sauvegardés, nombre exact de bulles, sans dépendance. */
'use strict';
LittlePop.procedural=(()=>{
  const tiers=[[0,25,50],[11,40,100],[26,70,150],[51,100,250],[101,150,500],[201,200,1000]];
  const kinds=[
    {id:'ellipse',name:'Le galet'},
    {id:'diamond',name:'Le losange'},
    {id:'petals',name:'La fleur sauvage'},
    {id:'ring',name:'L’anneau'},
    {id:'wave',name:'La vague libre'},
    {id:'islands',name:'L’archipel'},
    {id:'spiral',name:'La spirale libre'},
    {id:'butterfly',name:'Le papillon sauvage'}
  ];
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function limits(completed){
    let t=tiers[0];for(const item of tiers)if(completed>=item[0])t=item;return [t[1],t[2]];
  }
  function target(completed,random=Math.random){
    if(completed>=20&&random()<.12)return 20+Math.floor(random()*21);
    const [min,max]=limits(completed);return min+Math.floor(random()*(max-min+1));
  }
  function classicIndex(bag,completed){const max=limits(completed)[1];return bag.findIndex(i=>LittlePop.boards.cellsFor(i).length<=max)}
  function shouldGenerate(completed,random=Math.random){return random()<(completed>=50?.90:.80)}
  function generate(completed,random=Math.random,previousKind=null){
    const count=target(completed,random);
    const available=kinds.filter(k=>k.id!==previousKind),kind=available[Math.floor(random()*available.length)];
    const aspect=.72+random()*1.04,side=Math.sqrt(count);
    // Une enveloppe plus grande permet de choisir exactement le nombre demandé.
    const cols=clamp(Math.ceil(side*1.65*Math.sqrt(aspect)),5,60),rows=clamp(Math.ceil(side*1.65/Math.sqrt(aspect)),5,60);
    const phase=random()*Math.PI*2,lobes=3+Math.floor(random()*3),bend=.28+random()*.2;
    const points=[];
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const u=(x-(cols-1)/2)/(cols/2),v=(y-(rows-1)/2)/(rows/2),r=Math.hypot(u,v),a=Math.atan2(v,u);
      let score;
      switch(kind.id){
        case 'diamond':score=Math.abs(u)+Math.abs(v);break;
        case 'petals':score=r/(.78+.22*Math.cos(lobes*a+phase));break;
        case 'ring':score=Math.abs(r-.59)+.15*Math.max(0,r-.87);break;
        case 'wave':score=Math.abs(v-bend*Math.sin(u*3.5+phase))+.23*Math.abs(u);break;
        case 'islands':score=Math.min(Math.hypot(u+.43,v+.27),Math.hypot(u-.43,v-.27),Math.hypot(u+.47,v-.42)*1.1);break;
        case 'spiral':{
          // Distance angulaire radiale à une spirale à deux tours.
          const turn=((r*1.85-(a+Math.PI)/(2*Math.PI)+phase/(2*Math.PI))%1+1)%1;
          score=Math.min(turn,1-turn)+.17*r+.5*Math.max(0,r-.9);break;
        }
        case 'butterfly':score=Math.min(Math.hypot((Math.abs(u)-.43)/.56,(v+.27)/.64),Math.hypot((Math.abs(u)-.35)/.48,(v-.33)/.54),Math.hypot(u*3,v*.8));break;
        default:score=r;break;
      }
      points.push({x,y,score:score+random()*.00001});
    }
    points.sort((a,b)=>a.score-b.score);
    const grid=Array.from({length:rows},()=>Array(cols).fill('0'));
    for(const {x,y} of points.slice(0,count))grid[y][x]='1';
    const used=points.slice(0,count),xmin=Math.min(...used.map(p=>p.x)),xmax=Math.max(...used.map(p=>p.x)),ymin=Math.min(...used.map(p=>p.y)),ymax=Math.max(...used.map(p=>p.y));
    return {kind:kind.id,rows:grid.slice(ymin,ymax+1).map(row=>row.slice(xmin,xmax+1).join(''))};
  }
  function validate(raw){
    if(!raw||!kinds.some(k=>k.id===raw.kind)||!Array.isArray(raw.rows)||!raw.rows.length||raw.rows.length>60)return null;
    const w=typeof raw.rows[0]==='string'?raw.rows[0].length:0;
    if(w<1||w>60||raw.rows.some(r=>typeof r!=='string'||r.length!==w||!/^[01]+$/.test(r)))return null;
    const count=raw.rows.reduce((n,r)=>n+(r.match(/1/g)||[]).length,0);
    if(count<20||count>1000)return null;
    return {kind:raw.kind,rows:[...raw.rows]};
  }
  function layout(raw){return {name:kinds.find(k=>k.id===raw.kind)?.name||'La planche libre',rows:raw.rows}}
  return {tiers,kinds,limits,target,classicIndex,shouldGenerate,generate,validate,layout};
})();
