/* V0.8 : choix d'un pouvoir, recharge par clics manuels et talents passifs. */
'use strict';
LittlePop.talents=(()=>{
  const key='popit.talents.v2',oldKey='popit.talents.v1';
  const branches=[
    {id:'impact',name:'Impact',color:'#bc841f',nodes:[
      {id:'wave',name:'Onde de choc',effect:'Jusqu’à 3 bulles au total · 25 clics',power:true},
      {id:'cross',name:'Croix',effect:'Jusqu’à 5 en croix, même avec des trous · 25 clics',power:true},
      {id:'nova',name:'Nova',effect:'Jusqu’à 9 autour du clic, même avec des trous · 25 clics',power:true}]},
    {id:'mastery',name:'Maîtrise',color:'#368f98',nodes:[
      {id:'line',name:'Balayage',effect:'Jusqu’à 7 bulles en ligne, même avec des trous · 25 clics',power:true,requires:'cross'},
      {id:'echo',name:'Écho',effect:'Ajoute jusqu’à 2 voisines au pouvoir équipé'},
      {id:'recharge',name:'Recharge',effect:'Recharge en 20 clics au lieu de 25'}]},
    {id:'fortune',name:'Fortune',color:'#57894f',nodes:[
      {id:'gold1',name:'Chance dorée',effect:'Or : 1,1 % au lieu de 1 %'},
      {id:'diamond1',name:'Diamant',effect:'Diamant : 0,17 % au lieu de 0,15 %'},
      {id:'bonus1',name:'Fortune',effect:'+5 % sur les pièces des bulles normales'}]}
  ];
  const nodes=branches.flatMap(b=>b.nodes.map((n,i)=>({...n,branch:b.id,requires:n.requires||(i?b.nodes[i-1].id:null)})));
  const get=id=>nodes.find(n=>n.id===id);
  const initial=()=>({version:2,xp:0,unlocked:[],disabled:[],equipped:null,charge:0,bonusCarry:0});
  function threshold(level){const n=Math.max(0,level-1);return 25*n*(n+3)}
  function level(xp){return Math.max(1,1+Math.floor((Math.sqrt(9+4*Math.max(0,xp)/25)-3)/2))}
  function stats(s){const lv=level(s.xp),start=threshold(lv),target=threshold(lv+1);return {level:lv,points:Math.max(0,lv-1-s.unlocked.length),progress:s.xp-start,needed:target-start,total:s.xp}}
  const validXP=x=>Number.isSafeInteger(x)&&x>=0?x:0;
  function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
  function load(){
    const base=initial(),old=read(oldKey),data=read(key);
    base.xp=old?.version===1?validXP(old.xp):0;
    if(data?.version!==2)return base;
    base.xp=Math.max(base.xp,validXP(data.xp));
    const wanted=new Set(Array.isArray(data.unlocked)?data.unlocked:[]);
    for(const node of nodes)if(wanted.has(node.id)&&(!node.requires||base.unlocked.includes(node.requires))&&base.unlocked.length<level(base.xp)-1)base.unlocked.push(node.id);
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
  function canUnlock(s,id){const n=get(id);return !!n&&!s.unlocked.includes(id)&&stats(s).points>0&&(!n.requires||s.unlocked.includes(n.requires))}
  function unlock(s,id){if(!canUnlock(s,id))return false;s.unlocked.push(id);if(get(id).power)s.equipped=id;return true}
  function toggle(s,id){
    if(!s.unlocked.includes(id))return false;
    if(get(id).power){s.equipped=s.equipped===id?null:id;return true}
    if(s.disabled.includes(id))s.disabled=s.disabled.filter(x=>x!==id);else s.disabled.push(id);return true;
  }
  function reset(s){s.unlocked=[];s.disabled=[];s.equipped=null;s.charge=0}
  function bonuses(s){
    return {power:get(s.equipped)?.power&&s.unlocked.includes(s.equipped)?s.equipped:null,
      need:active(s,'recharge')?20:25,echo:active(s,'echo'),
      goldChance:active(s,'gold1')?.011:.01,diamondChance:active(s,'diamond1')?.0017:.0015,
      fortune:active(s,'bonus1')};
  }
  function normalReward(s){
    if(!bonuses(s).fortune)return 1;
    s.bonusCarry++;if(s.bonusCarry>=20){s.bonusCarry-=20;return 2}return 1;
  }
  // Ordre de proximité déterministe ; pas de doublon ni de bulles déjà poppées.
  function targets(cells,popped,i,bonus,step=54){
    if(i<0||i>=cells.length||popped.has(i))return [];
    const p=cells[i],near=cells.map((c,index)=>({index,dx:(c.x-p.x)/step,dy:(c.y-p.y)/step})).filter(c=>c.index!==i&&!popped.has(c.index));
    near.sort((a,b)=>Math.hypot(a.dx,a.dy)-Math.hypot(b.dx,b.dy)||a.index-b.index);
    let chosen=[];
    // Un rayon peut sauter un trou ou un emplacement déjà éclaté :
    // il garde sa direction, sa portée et son nombre maximal de cibles.
    const ray=(dx,dy,reach)=>near.find(c=>Array.from({length:reach},(_,k)=>k+1).some(k=>c.dx===dx*k&&c.dy===dy*k));
    const cardinal=[[0,-1],[-1,0],[1,0],[0,1]];
    const diagonal=[[-1,-1],[1,-1],[-1,1],[1,1]];
    if(bonus.power==='wave')chosen=near.filter(c=>Math.abs(c.dx)<=2&&Math.abs(c.dy)<=2).slice(0,2);
    if(bonus.power==='cross')chosen=cardinal.map(([dx,dy])=>ray(dx,dy,3)).filter(Boolean);
    if(bonus.power==='nova')chosen=[...cardinal,...diagonal].map(([dx,dy])=>ray(dx,dy,2)).filter(Boolean);
    if(bonus.power==='line')chosen=[...near.filter(c=>c.dy===0&&c.dx<0&&c.dx>=-5).slice(0,3),...near.filter(c=>c.dy===0&&c.dx>0&&c.dx<=5).slice(0,3)];
    chosen.sort((a,b)=>Math.hypot(a.dx,a.dy)-Math.hypot(b.dx,b.dy)||a.index-b.index);
    const list=[i,...chosen.map(c=>c.index)];
    if(bonus.echo)list.push(...near.filter(c=>!list.includes(c.index)&&Math.abs(c.dx)<=2&&Math.abs(c.dy)<=2).slice(0,2).map(c=>c.index));
    return list;
  }
  function plan(cells,popped,explosive,i,bonus,charge,step=54){
    if(i<0||i>=cells.length||popped.has(i))return {ready:false,activated:false,direct:[],chain:[]};
    const ready=!!bonus.power&&charge>=bonus.need;
    const direct=ready?targets(cells,popped,i,bonus,step):[i];
    const activated=ready&&direct.length>1;
    const chain=[],seen=new Set(popped);
    for(const index of direct)if(!seen.has(index)){seen.add(index);chain.push(index)}
    for(let k=0;k<chain.length;k++){
      const index=chain[k];if(!explosive.has(index))continue;
      const p=cells[index];
      for(let j=0;j<cells.length;j++)if(!seen.has(j)&&Math.abs(cells[j].x-p.x)<=step+.001&&Math.abs(cells[j].y-p.y)<=step+.001){seen.add(j);chain.push(j)}
    }
    return {ready,activated,direct,chain};
  }
  return {key,oldKey,branches,nodes,get,threshold,level,stats,load,write,active,canUnlock,unlock,toggle,reset,bonuses,normalReward,targets,plan};
})();
