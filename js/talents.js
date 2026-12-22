/* V0.8 : pouvoir permanent, motifs fixes et talents passifs. */
'use strict';
LittlePop.talents=(()=>{
  const key='popit.talents.v2',oldKey='popit.talents.v1';
  const branches=[
    {id:'impact',name:'Impact',color:'#bc841f',nodes:[
      {id:'wave',name:'Bande',minLevel:2,cost:1,effect:'3 cases horizontales à chaque clic',power:true},
      {id:'cross',name:'Rectangle',minLevel:5,cost:2,effect:'Rectangle de 3 × 2 cases, à partir de la rangée cliquée',power:true},
      {id:'nova',name:'Carré',minLevel:10,cost:3,effect:'Carré de 3 × 3 cases à chaque clic',power:true}]},
    {id:'mastery',name:'Maîtrise',color:'#368f98',nodes:[
      {id:'line',name:'Grande bande',effect:'Rectangle de 5 × 3 cases à chaque clic',power:true,requires:'nova',minLevel:18,cost:5}]},
    {id:'fortune',name:'Fortune',color:'#57894f',nodes:[
      {id:'gold1',name:'Chance dorée',minLevel:3,cost:1,effect:'Or : 1,1 % au lieu de 1 %'},
      {id:'diamond1',name:'Diamant',minLevel:7,cost:2,effect:'Diamant : 0,17 % au lieu de 0,15 %'},
      {id:'bonus1',name:'Fortune',minLevel:12,cost:3,effect:'+5 % sur les pièces des bulles normales'}]}
  ];
  const nodes=branches.flatMap(b=>b.nodes.map((n,i)=>({...n,branch:b.id,requires:n.requires||(i?b.nodes[i-1].id:null)})));
  const get=id=>nodes.find(n=>n.id===id);
  const initial=()=>({version:2,xp:0,unlocked:[],legacy:[],disabled:[],equipped:null,charge:0,bonusCarry:0});
  function threshold(level){const n=Math.max(0,level-1);return 25*n*(n+3)}
  function level(xp){return Math.max(1,1+Math.floor((Math.sqrt(9+4*Math.max(0,xp)/25)-3)/2))}
  const isLegacy=(s,id)=>Array.isArray(s.legacy)&&s.legacy.includes(id);
  const cost=(s,id)=>isLegacy(s,id)?1:get(id)?.cost||1;
  const minimum=(s,id)=>isLegacy(s,id)?1:get(id)?.minLevel||1;
  const prereq=(s,id)=>id==='line'&&isLegacy(s,id)?'cross':get(id)?.requires;
  function stats(s){const lv=level(s.xp),start=threshold(lv),target=threshold(lv+1);return {level:lv,points:Math.max(0,lv-1-s.unlocked.reduce((sum,id)=>sum+cost(s,id),0)),progress:s.xp-start,needed:target-start,total:s.xp}}
  const validXP=x=>Number.isSafeInteger(x)&&x>=0?x:0;
  function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
  function load(){
    const base=initial(),old=read(oldKey),data=read(key);
    base.xp=old?.version===1?validXP(old.xp):0;
    if(data?.version!==2)return base;
    base.xp=Math.max(base.xp,validXP(data.xp));
    const wanted=new Set(Array.isArray(data.unlocked)?data.unlocked:[]);
    // Les talents déjà acquis avant le rééquilibrage gardent leur coût et leurs droits.
    base.legacy=[...new Set((Array.isArray(data.legacy)?data.legacy:[...wanted]).filter(id=>get(id)))];
    for(const node of nodes){
      const requirement=prereq(base,node.id);
      if(wanted.has(node.id)&&(!requirement||base.unlocked.includes(requirement))&&stats(base).points>=cost(base,node.id))base.unlocked.push(node.id);
    }
    base.disabled=Array.isArray(data.disabled)?[...new Set(data.disabled.filter(id=>base.unlocked.includes(id)&&!get(id)?.power))]:[];
    base.equipped=get(data.equipped)?.power&&base.unlocked.includes(data.equipped)?data.equipped:null;
    base.charge=Number.isInteger(data.charge)?Math.max(0,Math.min(25,data.charge)):0;
    base.bonusCarry=Number.isInteger(data.bonusCarry)&&data.bonusCarry>=0&&data.bonusCarry<20?data.bonusCarry:0;
    return base;
  }
  function write(s){
    try{
      localStorage.setItem(key,JSON.stringify(s));
      // Synchronise uniquement l'XP pour un retour à V0.7 ; ses propres talents restent distincts.
      const old=read(oldKey);if(old?.version===1)localStorage.setItem(oldKey,JSON.stringify({...old,xp:s.xp}));
      else localStorage.setItem(oldKey,JSON.stringify({version:1,xp:s.xp,unlocked:[],disabled:[],bonusCarry:0}));
      return true;
    }catch{return false}
  }
  function active(s,id){const n=get(id);return !!n&&s.unlocked.includes(id)&&(n.power?s.equipped===id:!s.disabled.includes(id)&&(!n.requires||get(n.requires)?.power||active(s,n.requires)))}
  function canUnlock(s,id){const n=get(id);return !!n&&!s.unlocked.includes(id)&&stats(s).points>=cost(s,id)&&level(s.xp)>=minimum(s,id)&&(!prereq(s,id)||s.unlocked.includes(prereq(s,id)))}
  function unlock(s,id){if(!canUnlock(s,id))return false;if(!Array.isArray(s.legacy))s.legacy=[];s.unlocked.push(id);if(get(id).power)s.equipped=id;return true}
  function toggle(s,id){
    if(!s.unlocked.includes(id))return false;
    if(get(id).power){s.equipped=s.equipped===id?null:id;return true}
    if(s.disabled.includes(id))s.disabled=s.disabled.filter(x=>x!==id);else s.disabled.push(id);return true;
  }
  function reset(s){s.unlocked=[];s.disabled=[];s.equipped=null;s.charge=0}
  function bonuses(s){
    return {power:get(s.equipped)?.power&&s.unlocked.includes(s.equipped)?s.equipped:null,
      goldChance:active(s,'gold1')?.011:.01,diamondChance:active(s,'diamond1')?.0017:.0015,
      fortune:active(s,'bonus1')};
  }
  function normalReward(s,fortune=active(s,'bonus1')){
    if(!fortune)return 1;
    s.bonusCarry++;if(s.bonusCarry>=20){s.bonusCarry-=20;return 2}return 1;
  }
  // Motifs ancrés sur la case cliquée : aucun remplacement, même aux bords.
  const patterns={
    wave:[[0,0],[-1,0],[1,0]],
    cross:[[0,0],[-1,0],[1,0],[0,1],[-1,1],[1,1]],
    nova:[[0,0],[0,-1],[-1,0],[1,0],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]],
    line:[[0,0],[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1],[-2,0],[2,0],[-2,-1],[2,-1],[-2,1],[2,1]]
  };
  // L'ancre est une case de la grille, existante ou non, jamais une bulle de remplacement.
  function anchorAt(cells,i,bonus){
    if(typeof i==='number')return Number.isInteger(i)&&i>=0&&i<cells.length?cells[i]:null;
    return bonus.power&&i&&Number.isFinite(i.x)&&Number.isFinite(i.y)?i:null;
  }
  function snap(gx,gy,cols,rows,step=54){
    // Même origine que boards.cellsFor(), y compris les dimensions paires.
    const ox=-(cols-1)/2,oy=-(rows-1)/2;
    return {x:(Math.round(gx/step-ox)+ox)*step,y:(Math.round(gy/step-oy)+oy)*step};
  }
  function footprint(cells,i,bonus,step=54){
    const p=anchorAt(cells,i,bonus);if(!p)return [];
    return (patterns[bonus.power]||[[0,0]]).map(([dx,dy])=>({x:p.x+dx*step,y:p.y+dy*step}));
  }
  // L'index est créé une seule fois par planche et libéré automatiquement à sa disparition.
  const indexes=new WeakMap();
  function indexFor(cells){
    let index=indexes.get(cells);
    if(!index){
      index=new Map();
      for(let i=0;i<cells.length;i++){const p=cells[i];index.set(p.x+':'+p.y,i)}
      indexes.set(cells,index);
    }
    return index;
  }
  function lookup(cells,x,y){return indexFor(cells).get(x+':'+y)??-1}
  function collect(cells,popped,area){
    const index=indexFor(cells),direct=[];
    for(const p of area){const j=index.get(p.x+':'+p.y);if(j!==undefined&&!popped.has(j))direct.push(j)}
    return direct;
  }
  function targets(cells,popped,i,bonus,step=54){
    return collect(cells,popped,footprint(cells,i,bonus,step));
  }
  function plan(cells,popped,explosive,i,bonus,step=54){
    const area=footprint(cells,i,bonus,step);
    const direct=collect(cells,popped,area);
    const ready=!!bonus.power&&direct.length>0;
    const activated=ready&&direct.length>1;
    const chain=direct.slice(),seen=new Set(direct),index=indexFor(cells);
    for(let k=0;k<chain.length;k++){
      const i=chain[k];if(!explosive.has(i))continue;
      const p=cells[i],near=[];
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const j=index.get((p.x+dx*step)+':'+(p.y+dy*step));
        if(j!==undefined&&!seen.has(j)&&!popped.has(j))near.push(j);
      }
      // Même ordre de propagation que le parcours historique de la planche.
      near.sort((a,b)=>a-b);
      for(const j of near){seen.add(j);chain.push(j)}
    }
    return {ready,activated,direct,chain,footprint:area};
  }
  return {key,oldKey,branches,nodes,get,cost,minimum,prereq,threshold,level,stats,load,write,active,canUnlock,unlock,toggle,reset,bonuses,normalReward,snap,lookup,targets,plan};
})();
