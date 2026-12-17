/* Progression indépendante : l'ancienne sauvegarde V3 reste lisible par la V0.4. */
'use strict';
LittlePop.talents=(()=>{
  const key='popit.talents.v1';
  const branches=[
    {id:'dex',name:'Dextérité',color:'#368f98',nodes:[
      {id:'slide1',name:'Pop glissé',effect:'3 pops max. par maintien · Recharge 1 s'},
      {id:'slide2',name:'Glissement II',effect:'4 pops max. par maintien · Recharge 1 s'},
      {id:'slide3',name:'Glissement III',effect:'5 pops max. par maintien · Recharge 1 s'}]},
    {id:'impact',name:'Impact',color:'#bc841f',nodes:[
      {id:'double1',name:'Double pop',effect:'5 % de chance de pop une voisine normale'},
      {id:'double2',name:'Double pop II',effect:'10 % de chance de pop une voisine normale'},
      {id:'double3',name:'Dynamique',effect:'15 % de chance de pop une voisine normale'}]},
    {id:'fortune',name:'Fortune',color:'#57894f',nodes:[
      {id:'gold1',name:'Chance dorée',effect:'Or : 1,1 % au lieu de 1 %'},
      {id:'diamond1',name:'Diamant',effect:'Diamant : 0,17 % au lieu de 0,15 %'},
      {id:'bonus1',name:'Fortune',effect:'+5 % sur les pièces des bulles normales'}]}
  ];
  const nodes=branches.flatMap(b=>b.nodes.map((n,i)=>({...n,branch:b.id,requires:i?b.nodes[i-1].id:null})));
  const get=id=>nodes.find(n=>n.id===id);
  const initial=()=>({version:1,xp:0,unlocked:[],disabled:[],bonusCarry:0});
  function threshold(level){const n=Math.max(0,level-1);return 25*n*(n+3)}
  function level(xp){
    // Le seuil de chaque niveau vaut 100, 250, 450... XP.
    return Math.max(1,1+Math.floor((Math.sqrt(9+4*Math.max(0,xp)/25)-3)/2));
  }
  function stats(s){
    const lv=level(s.xp),start=threshold(lv),target=threshold(lv+1);
    return {level:lv,points:Math.max(0,lv-1-s.unlocked.length),progress:s.xp-start,needed:target-start,total:s.xp};
  }
  function load(){
    const base=initial();
    try{
      const data=JSON.parse(localStorage.getItem(key));
      if(!data||data.version!==1)return base;
      const xp=Number.isSafeInteger(data.xp)&&data.xp>=0?data.xp:0;
      const unlocked=[],wanted=new Set(Array.isArray(data.unlocked)?data.unlocked:[]);
      for(const node of nodes)if(wanted.has(node.id)&&(!node.requires||unlocked.includes(node.requires))&&unlocked.length<level(xp)-1)unlocked.push(node.id);
      const disabled=Array.isArray(data.disabled)?[...new Set(data.disabled.filter(id=>unlocked.includes(id)))]:[];
      return {version:1,xp,unlocked,disabled,bonusCarry:Number.isInteger(data.bonusCarry)&&data.bonusCarry>=0&&data.bonusCarry<20?data.bonusCarry:0};
    }catch{return base}
  }
  function write(s){try{localStorage.setItem(key,JSON.stringify(s));return true}catch{return false}}
  function active(s,id){
    const n=get(id);
    return !!n&&s.unlocked.includes(id)&&!s.disabled.includes(id)&&(!n.requires||active(s,n.requires));
  }
  function canUnlock(s,id){
    const n=get(id);return !!n&&!s.unlocked.includes(id)&&stats(s).points>0&&(!n.requires||s.unlocked.includes(n.requires));
  }
  function unlock(s,id){if(!canUnlock(s,id))return false;s.unlocked.push(id);return true}
  function toggle(s,id){
    if(!s.unlocked.includes(id))return false;
    if(s.disabled.includes(id))s.disabled=s.disabled.filter(x=>x!==id);else s.disabled.push(id);
    return true;
  }
  function reset(s){s.unlocked=[];s.disabled=[]}
  function bonuses(s){
    return {slide:active(s,'slide3')?5:active(s,'slide2')?4:active(s,'slide1')?3:0,
      double:active(s,'double3')?.15:active(s,'double2')?.10:active(s,'double1')?.05:0,
      goldChance:active(s,'gold1')?.011:.01,diamondChance:active(s,'diamond1')?.0017:.0015,
      fortune:active(s,'bonus1')};
  }
  function normalReward(s){
    if(!bonuses(s).fortune)return 1;
    s.bonusCarry++;
    if(s.bonusCarry>=20){s.bonusCarry-=20;return 2}
    return 1;
  }
  return {key,branches,nodes,get,threshold,level,stats,load,write,active,canUnlock,unlock,toggle,reset,bonuses,normalReward};
})();
