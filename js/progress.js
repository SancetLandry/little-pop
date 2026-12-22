/* Fragments et statistiques locales ; aucune dépendance au rendu. */
'use strict';
LittlePop.progress=(()=>{
  const {catalog}=LittlePop;
  const chance=.0035;
  const keys=['pops','boards','coins','gold','diamond','explosive','fragments','clicks','maxChain','maxBoard','specialBoards'];
  const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
  function cleanStats(raw){return Object.fromEntries(keys.map(k=>[k,count(raw?.[k])]))}
  function cleanFragments(raw,owned){
    return Object.fromEntries(catalog.fragmentSkins.map(s=>[s.id,owned.includes(s.id)?s.fragments:Math.min(count(raw?.[s.id]),s.fragments-1)]));
  }
  function reconcile(state,xp,finished){
    state.stats.pops=Math.max(state.stats.pops,xp);
    state.stats.boards=Math.max(state.stats.boards,finished);
  }
  function recordClick(state,n){state.stats.clicks++;state.stats.pops+=n;state.stats.maxChain=Math.max(state.stats.maxChain,n)}
  function recordPop(state,special,reward){
    state.stats.coins+=reward;
    if(special==='gold'||special==='diamond'||special==='explosive')state.stats[special]++;
  }
  function recordBoard(state,n){state.stats.boards++;state.stats.maxBoard=Math.max(state.stats.maxBoard,n);if(state.event)state.stats.specialBoards++}
  function collect(state,random=Math.random){
    if(random()>=chance)return null;
    const item=catalog.fragmentSkins.find(s=>!state.ownedSkins.includes(s.id));
    if(!item)return null;
    const collected=state.fragments[item.id]=Math.min(item.fragments,(state.fragments[item.id]||0)+1);
    state.stats.fragments++;
    const unlocked=collected===item.fragments;
    if(unlocked)state.ownedSkins.push(item.id);
    return {item,collected,unlocked};
  }
  return {chance,cleanStats,cleanFragments,reconcile,recordClick,recordPop,recordBoard,collect};
})();
