/* Catalogue cosmétique et économie : les prix se changent ici. */
'use strict';
LittlePop.catalog = (() => {
  const skins=[
    {id:'classic',name:'Classique',price:0,colors:null,description:'Les six couleurs de planches d’origine.'},
    {id:'strawberry',name:'Fraise',price:150,colors:['#a53260','#ed668a','#ff97ad','#fff1d9']},
    {id:'lemon',name:'Citron',price:250,colors:['#b58523','#f4c34e','#ffe17f','#fff8ce']},
    {id:'mint',name:'Menthe',price:400,colors:['#39845b','#63c88c','#a5eeb0','#efffd9']},
    {id:'galaxy',name:'Galaxie',price:800,colors:['#503681','#9272cf','#b19ae6','#fff1ff']},
    {id:'lava',name:'Lave',price:1250,colors:['#aa4528','#f27b46','#ffaf50','#fff1ab']}
  ];
  const effects=[
    {id:'classic',name:'Onde classique',price:0,description:'Le pop d’origine.'},
    {id:'sparkles',name:'Étincelles',price:250,description:'Petites étoiles dorées.'},
    {id:'hearts',name:'Petits cœurs',price:500,description:'Une pluie de cœurs roses.'},
    {id:'confetti',name:'Confettis',price:750,description:'Des pixels multicolores.'},
    {id:'cosmic',name:'Onde cosmique',price:1000,description:'Une onde violette et des étoiles.'},
    {id:'lightning',name:'Éclair',price:1500,description:'Des minuscules éclairs dorés.'}
  ];
  const goldColors=['#a16a1f','#efb830','#ffdc65','#fff8d7'];
  const goldChance=.01, goldReward=10;
  const items=type=>type==='skin'?skins:type==='effect'?effects:[];
  const get=(type,id)=>items(type).find(i=>i.id===id);
  function freshGold(n,excluded=[]){
    const out=[];
    for(let i=0;i<n;i++)if(!excluded.includes(i)&&Math.random()<goldChance)out.push(i);
    return out;
  }
  function owned(state,type){return type==='skin'?state.ownedSkins:state.ownedEffects}
  function equipped(state,type){return type==='skin'?state.skin:state.effect}
  function buyOrEquip(state,type,id){
    const item=get(type,id);
    if(!item)return {ok:false,reason:'Objet inconnu.'};
    const collection=owned(state,type);
    if(!collection.includes(id)){
      if(state.money<item.price)return {ok:false,reason:'Pas assez de pièces.'};
      state.money-=item.price;collection.push(id);
    }
    if(type==='skin')state.skin=id;else state.effect=id;
    return {ok:true};
  }
  return {skins,effects,goldColors,goldChance,goldReward,get,items,freshGold,owned,equipped,buyOrEquip};
})();
