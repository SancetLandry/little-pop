// Exécute les vrais scripts du jeu avec un DOM/Canvas simulé. Node.js seul suffit.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const storage=new Map();
function makeGame(){
 let now=1000,frame=null,timers=[];
 const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 const elements=new Map();
 function el(id){
  if(!elements.has(id))elements.set(id,{style:{},clientWidth:1300,clientHeight:660,checked:true,events:{},getContext:()=>ctx,
    getBoundingClientRect:()=>({left:0,top:0,width:1300,height:660}),addEventListener(k,f){this.events[k]=f},
    setPointerCapture(){},textContent:'',disabled:false});
  return elements.get(id);
 }
 const document={getElementById:el,createElement:()=>({getContext:()=>ctx}),hidden:false,activeElement:null};
 const context={document,console,matchMedia:()=>({matches:false}),performance:{now:()=>now},devicePixelRatio:1,
   localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
   requestAnimationFrame:f=>(frame=f,1),setTimeout:(f,ms)=>(timers.push({f,ms}),timers.length),clearTimeout:()=>{},
   ResizeObserver:class{observe(){}},addEventListener(){}};
 context.window=context;vm.createContext(context);
 for(const file of ['boards','save','sprites','effects','game'])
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
g.click(0);assert.equal(g.state().money,1);g.click(0);assert.equal(g.state().money,1);
g=makeGame();assert.deepEqual(g.state().popped,[0]);assert.equal(g.state().money,1);
g.el('plus').onclick();assert.equal(g.state().zoom,1.25);
g.emit('pointerdown',{button:2,buttons:2});g.emit('pointermove',{clientX:750,clientY:430,buttons:2});g.emit('pointerup',{button:2,buttons:0});
assert.equal(g.state().money,1);g.emit('wheel',{deltaY:-100,deltaMode:0});assert.ok(g.state().zoom>1.25);g.el('fit').onclick();assert.equal(g.state().zoom,1);
const seen=new Set();let last=-1,previousPalette=-1;
for(let round=1;round<=17;round++){
 const before=g.state();assert.equal(before.round,round);assert.notEqual(before.layout,last);assert.notEqual(before.palette,previousPalette);
 last=before.layout;previousPalette=before.palette;
 if(round<=8){assert.ok(!seen.has(last));seen.add(last)}
 const n=g.context.LittlePop.boards.cellsFor(before.layout).length;
 for(let i=0;i<n;i++)if(!before.popped.includes(i))g.click(i);
 assert.equal(g.state().money,before.money+n-before.popped.length);
 assert.equal(g.state().popped.length,n);g.advance(181);assert.equal(g.state().round,round+1);
}
assert.equal(seen.size,8);
g.el('life').checked=false;g.el('life').onchange();assert.equal(g.state().life,false);
g.el('shake').checked=false;g.el('shake').onchange();assert.equal(g.state().shake,false);
g=makeGame();assert.equal(g.el('life').checked,false);assert.equal(g.el('shake').checked,false);
console.log('OK : 17 transitions, 8 formes distinctes par cycle initial, palettes, gains, sauvegarde, zoom et contrôle droit.');
