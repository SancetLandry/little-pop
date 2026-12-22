/* Catalogue cosmétique et économie : les prix se changent ici. */
'use strict';
LittlePop.catalog = (() => {
  const skins=[
    {id:'classic',name:'Classique',price:0,colors:null,description:'Les six couleurs de planches d’origine.'},
    {id:'strawberry',name:'Fraise',price:150,colors:['#a53260','#ed668a','#ff97ad','#fff1d9']},
    {id:'lemon',name:'Citron',price:350,colors:['#b58523','#f4c34e','#ffe17f','#fff8ce']},
    {id:'mint',name:'Menthe',price:800,colors:['#39845b','#63c88c','#a5eeb0','#efffd9']},
    {id:'galaxy',name:'Galaxie',price:2200,colors:['#503681','#9272cf','#b19ae6','#fff1ff']},
    {id:'lava',name:'Lave',price:5000,colors:['#aa4528','#f27b46','#ffaf50','#fff1ab']},
    {id:'aurora',name:'Aurore boréale',fragments:5,colors:['#356a86','#3fc5b2','#8cebbd','#eaffea']},
    {id:'candy',name:'Bonbon néon',fragments:10,colors:['#872d91','#ed53c9','#ff9ce2','#fff0ff']},
    {id:'sunset',name:'Crépuscule',fragments:20,colors:['#9b3b78','#f46b83','#ffc27d','#fff3bd']}
  ];
  const effects=[
    {id:'classic',name:'Onde classique',price:0,description:'Le pop d’origine.'},
    {id:'sparkles',name:'Étincelles',price:250,description:'Petites étoiles dorées.'},
    {id:'hearts',name:'Petits cœurs',price:900,description:'Une pluie de cœurs roses.'},
    {id:'confetti',name:'Confettis',price:1600,description:'Des pixels multicolores.'},
    {id:'cosmic',name:'Onde cosmique',price:3500,description:'Une onde violette et des étoiles.'},
    {id:'lightning',name:'Éclair',price:7500,description:'Des minuscules éclairs dorés.'}
  ];
  const sounds=[
    {id:'classic',name:'Pop classique',price:0,description:'Un plop doux et rond.'},
    {id:'soap',name:'Bulle de savon',price:150,description:'Un éclat léger et aérien.'},
    {id:'paper',name:'Papier bulle',price:400,description:'Un petit claquement sec.'},
    {id:'silicone',name:'Silicone',price:900,description:'Un pop mat et tactile.'},
    {id:'jelly',name:'Gelée',price:1800,description:'Un ploc moelleux et rebondi.'},
    {id:'cork',name:'Bouchon',price:4000,description:'Un plop boisé et doux.'}
  ];
  const diamondColors=['#32658f','#62cfe5','#a6f1f8','#f4ffff'];
  const explosiveColors=['#a74342','#ec775c','#ffab79','#fff0ad'];
  const goldColors=['#a16a1f','#efb830','#ffdc65','#fff8d7'];
  const goldChance=.01, goldReward=10, diamondChance=.0015, diamondReward=50, explosiveChance=.006;
  const items=type=>type==='skin'?skins:type==='effect'?effects:type==='sound'?sounds:[];
  const get=(type,id)=>items(type).find(i=>i.id===id);
  function freshSpecials(n,excluded=[],previousGold=null,rates={}){
    const gChance=Number.isFinite(rates.goldChance)?Math.max(goldChance,Math.min(.011,rates.goldChance)):goldChance;
    const dChance=Number.isFinite(rates.diamondChance)?Math.max(diamondChance,Math.min(.0017,rates.diamondChance)):diamondChance;
    const gold=previousGold===null?[]:[...previousGold],diamond=[],explosive=[];
    const excludedSet=new Set([...excluded,...gold]);
    for(let i=0;i<n;i++){
      if(excludedSet.has(i))continue;
      const r=Math.random();
      if(previousGold===null&&r<gChance)gold.push(i);
      else if(r<(previousGold===null?gChance:0)+dChance)diamond.push(i);
      else if(r<(previousGold===null?gChance:0)+dChance+explosiveChance)explosive.push(i);
    }
    return {gold,diamond,explosive};
  }
  function owned(state,type){return type==='skin'?state.ownedSkins:type==='effect'?state.ownedEffects:state.ownedSounds}
  function equipped(state,type){return type==='skin'?state.skin:type==='effect'?state.effect:state.sound}
  // Chaîne déterministe : voisins directs et diagonaux, sans double récompense.
  function chain(cells,popped,explosives,i,step=54){
    if(i<0||i>=cells.length||popped.has(i))return [];
    const result=[],queue=[i],seen=new Set(popped);seen.add(i);
    for(let k=0;k<queue.length;k++){
      const index=queue[k];result.push(index);
      if(!explosives.has(index))continue;
      const p=cells[index];
      for(let j=0;j<cells.length;j++){
        if(seen.has(j))continue;const q=cells[j];
        if(Math.abs(q.x-p.x)<=step+.001&&Math.abs(q.y-p.y)<=step+.001){seen.add(j);queue.push(j)}
      }
    }
    return result;
  }
  function buyOrEquip(state,type,id){
    const item=get(type,id);
    if(!item)return {ok:false,reason:'Objet inconnu.'};
    const collection=owned(state,type);
    if(!collection.includes(id)){
      if(item.fragments)return {ok:false,reason:'Ce skin se débloque uniquement avec des fragments.'};
      if(state.money<item.price)return {ok:false,reason:'Pas assez de pièces.'};
      state.money-=item.price;collection.push(id);
    }
    if(type==='skin')state.skin=id;else if(type==='effect')state.effect=id;else state.sound=id;
    return {ok:true};
  }
  return {skins,fragmentSkins:skins.filter(s=>s.fragments),effects,sounds,goldColors,diamondColors,explosiveColors,goldChance,goldReward,diamondChance,diamondReward,explosiveChance,get,items,freshSpecials,chain,owned,equipped,buyOrEquip};
})();
