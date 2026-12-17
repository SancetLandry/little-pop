// Exécute les vrais scripts du jeu avec un DOM/Canvas simulé. Node.js seul suffit.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const storage=new Map();
function makeGame(){
 let now=1000,frame=null,timers=[];
 const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 const elements=new Map();
 function node(){
  return {style:{},dataset:{},children:[],clientWidth:1300,clientHeight:660,checked:true,events:{},getContext:()=>ctx,
    getBoundingClientRect:()=>({left:0,top:0,width:1300,height:660}),addEventListener(k,f){this.events[k]=f},
    setPointerCapture(){},textContent:'',disabled:false,classList:{toggle(){},add(){}},setAttribute(){},focus(){},
    append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},
    querySelector(){return null},showModal(){this.open=true},close(){this.open=false;this.events.close?.()}};
 }
 function el(id){if(!elements.has(id))elements.set(id,node());return elements.get(id)}
 const document={getElementById:el,createElement:node,hidden:false,activeElement:null};
 const context={document,console,matchMedia:()=>({matches:false}),performance:{now:()=>now},devicePixelRatio:1,
   localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
   requestAnimationFrame:f=>(frame=f,1),cancelAnimationFrame(){},setTimeout:(f,ms)=>(timers.push({f,ms}),timers.length),clearTimeout:()=>{},
   ResizeObserver:class{observe(){}},addEventListener(){}};
 context.window=context;vm.createContext(context);
 for(const file of ['boards','catalog','save','sprites','effects','shop','game'])
   vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',file+'.js'),'utf8'),context,{filename:file+'.js'});
 function advance(ms){now+=ms;const f=frame;frame=null;if(f)f(now);}
 advance(1);
 const state=()=>JSON.parse(storage.get('little-pop.v1'));
 const canvas=el('board');
 const emit=(type,props)=>canvas.events[type]({clientX:650,clientY:330,button:0,buttons:1,pointerId:1,pointerType:'mouse',preventDefault(){},...props});
 function click(i){
   const s=state(), l=context.LittlePop.boards.layouts[s.layout], p=context.LittlePop.boards.cellsFor(s.layout)[i];
   const scale=Math.min(1.65,(1300-18)/(l.rows[0].length*54),(660-18)/(l.rows.length*54))*s.zoom;
   emit('pointerdown',{clientX:650+p.x*scale,clientY:330+p.y*scale});
 }
 return {state,advance,el,emit,click,context};
}
let g=makeGame();
const firstReward=g.state().gold.includes(0)?10:1;g.click(0);assert.equal(g.state().money,firstReward);g.click(0);assert.equal(g.state().money,firstReward);
g=makeGame();assert.deepEqual(g.state().popped,[0]);assert.equal(g.state().money,firstReward);
g.el('plus').onclick();assert.equal(g.state().zoom,1.25);
g.emit('pointerdown',{button:2,buttons:2});g.emit('pointermove',{clientX:750,clientY:430,buttons:2});g.emit('pointerup',{button:2,buttons:0});
assert.equal(g.state().money,firstReward);g.emit('wheel',{deltaY:-100,deltaMode:0});assert.ok(g.state().zoom>1.25);g.el('fit').onclick();assert.equal(g.state().zoom,1);
const seen=new Set();let last=-1,previousPalette=-1;
for(let round=1;round<=17;round++){
 const before=g.state();assert.equal(before.round,round);assert.notEqual(before.layout,last);assert.notEqual(before.palette,previousPalette);
 last=before.layout;previousPalette=before.palette;
 if(round<=8){assert.ok(!seen.has(last));seen.add(last)}
 const n=g.context.LittlePop.boards.cellsFor(before.layout).length;
 for(let i=0;i<n;i++)if(!before.popped.includes(i))g.click(i);
 assert.equal(g.state().money,before.money+n-before.popped.length+9*before.gold.filter(i=>!before.popped.includes(i)).length);
 assert.equal(g.state().popped.length,n);g.advance(181);assert.equal(g.state().round,round+1);
}
assert.equal(seen.size,8);
g.el('life').checked=false;g.el('life').onchange();assert.equal(g.state().life,false);
g.el('shake').checked=false;g.el('shake').onchange();assert.equal(g.state().shake,false);
g=makeGame();assert.equal(g.el('life').checked,false);assert.equal(g.el('shake').checked,false);
console.log('OK : 17 transitions, 8 formes distinctes par cycle initial, palettes, gains, sauvegarde, zoom et contrôle droit.');

// Migration V0.2 : mêmes données, objets gratuits et gold uniquement sur bulles intactes.
const old={version:1,money:1250,round:4,layout:0,palette:0,bag:[1,2],popped:[0,1],shake:true,life:true,zoom:1};
storage.set('little-pop.v1',JSON.stringify(old));g=makeGame();
assert.equal(g.state().version,2);assert.equal(g.state().money,1250);
assert.deepEqual(g.state().popped,[0,1]);assert.equal(g.state().round,4);
assert.ok(!g.state().gold.includes(0)&&!g.state().gold.includes(1));
// Tests de l'économie sur la véritable fonction du catalogue.
const s=g.state(),cat=g.context.LittlePop.catalog;
assert.equal(cat.buyOrEquip(s,'skin','strawberry').ok,true);assert.equal(s.money,1100);
assert.equal(cat.buyOrEquip(s,'skin','strawberry').ok,true);assert.equal(s.money,1100);
assert.equal(cat.buyOrEquip(s,'effect','lightning').ok,false);assert.equal(s.money,1100);
assert.equal(cat.buyOrEquip(s,'effect','confetti').ok,true);assert.equal(s.money,350);
assert.equal(cat.buyOrEquip(s,'skin','classic').ok,true);assert.equal(s.money,350);
s.gold=[2];storage.set('little-pop.v1',JSON.stringify(s));g=makeGame();
assert.equal(g.state().effect,'confetti');assert.deepEqual(g.state().ownedEffects,['classic','confetti']);
g.click(2);assert.equal(g.state().money,360);g.click(2);assert.equal(g.state().money,360);
g=makeGame();assert.deepEqual(g.state().gold,[2]);g.click(2);assert.equal(g.state().money,360);
g.el('zen').onclick();assert.equal(g.state().zen,true);g.click(3);assert.equal(g.state().money,361);
g=makeGame();assert.equal(g.state().zen,true);g.el('zen-exit').onclick();assert.equal(g.state().zen,false);
// Dépenser tout son solde ne doit pas régénérer les pièces des bulles déjà éclatées.
const empty=g.state();empty.money=0;storage.set('little-pop.v1',JSON.stringify(empty));g=makeGame();assert.equal(g.state().money,0);
// Générateur de rareté déterministe pour vérifier le seuil de 1 % et les exclusions.
vm.runInContext('Math.random=()=>0.009',g.context);
assert.deepEqual(Array.from(g.context.LittlePop.catalog.freshGold(4,[1,3])),[0,2]);
vm.runInContext('Math.random=()=>0.01',g.context);
assert.deepEqual(Array.from(g.context.LittlePop.catalog.freshGold(4)),[]);
console.log('OK : migration V1, achats et équipement, pas de double débit, solde nul, gold +10, rareté 1 %, persistance et Zen.');

// Tester les contrôles de boutique et les prévisualisations sans débit.
const ui=g.state();ui.money=150;ui.ownedSkins=['classic'];ui.skin='classic';storage.set('little-pop.v1',JSON.stringify(ui));g=makeGame();
g.el('shop-open').onclick();assert.equal(g.el('shop').open,true);
let cards=g.el('shop-items').children;assert.equal(cards.length,6);
assert.equal(cards[1].children[3].disabled,false);
const prior=g.state().money;
cards[1].children[0].onclick();assert.equal(g.state().money,prior);
cards[1].children[3].onclick();assert.equal(g.state().skin,'strawberry');assert.equal(g.state().money,0);
cards=g.el('shop-items').children;assert.equal(cards[1].children[3].disabled,true);
g.el('tab-effect').onclick();cards=g.el('shop-items').children;assert.equal(cards.length,6);
assert.equal(cards[1].children[3].disabled,true);
g.el('shop-close').onclick();assert.equal(g.el('shop').open,false);
console.log('OK : boutique, catégories, aperçu gratuit, achat réel via bouton, état équipé et solde insuffisant.');

g.el('settings-open').onclick();assert.equal(g.el('settings-dialog').open,true);
g.el('settings-close').onclick();assert.equal(g.el('settings-dialog').open,false);
g.el('settings-open').onclick();g.el('zen').onclick();
assert.equal(g.state().zen,true);assert.equal(g.el('settings-dialog').open,false);
g.el('zen-exit').onclick();assert.equal(g.state().zen,false);
console.log('OK : roue crantée, ouverture/fermeture du panneau et mode Zen depuis les options.');
