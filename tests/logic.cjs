// Exécute les vrais scripts du jeu avec un DOM/Canvas simulé. Node.js seul suffit.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const storage=new Map();
function makeGame(event=null,generate=false){
 let now=1000,frame=null,timers=[];
 const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 const elements=new Map();
 function node(){
  return {style:{setProperty(){}},dataset:{},children:[],clientWidth:1300,clientHeight:660,checked:true,events:{},getContext:()=>ctx,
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
 for(const file of ['boards','catalog','progress','procedural','surprises','save','sprites','effects','audio','shop','talents','talent-ui','game'])
   {vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',file+'.js'),'utf8'),context,{filename:file+'.js'});
   if(file==='procedural'){context.LittlePop.procedural.shouldGenerate=()=>generate;context.LittlePop.procedural.classicIndex=()=>0;}
   if(file==='surprises'){context.LittlePop.surprises.originalRoll=context.LittlePop.surprises.roll;context.LittlePop.surprises.roll=()=>event;}}
 function advance(ms){now+=ms;const f=frame;frame=null;if(f)f(now);}
 advance(1);
 const state=()=>JSON.parse(storage.get('little-pop.v1'));
 const canvas=el('board');
 const emit=(type,props)=>canvas.events[type]({clientX:650,clientY:330,button:0,buttons:1,pointerId:1,pointerType:'mouse',preventDefault(){},...props});
 function click(i){
   const s=state(), l=context.LittlePop.surprises.layoutFor(s.layout,s.event,s.generated), p=context.LittlePop.surprises.cellsFor(s.layout,s.event,s.generated)[i];
   const scale=Math.min(s.event==='mega'?4.2:s.event==='giant'?2.8:1.65,(1300-18)/(l.rows[0].length*54),(660-18)/(l.rows.length*54))*s.zoom;
   emit('pointerdown',{clientX:650+p.x*scale,clientY:330+p.y*scale});
 }
 return {state,advance,el,emit,click,context};
}
let g=makeGame();
const initial=g.state();initial.gold=[];initial.diamond=[];initial.explosive=[];storage.set('little-pop.v1',JSON.stringify(initial));g=makeGame();
const firstReward=1;g.click(0);assert.equal(g.state().money,firstReward);g.click(0);assert.equal(g.state().money,firstReward);
g=makeGame();assert.deepEqual(g.state().popped,[0]);assert.equal(g.state().money,firstReward);
g.el('plus').onclick();assert.equal(g.state().zoom,1.25);
g.emit('pointerdown',{button:2,buttons:2});g.emit('pointermove',{clientX:750,clientY:430,buttons:2});g.emit('pointerup',{button:2,buttons:0});
assert.equal(g.state().money,firstReward);g.emit('wheel',{deltaY:-100,deltaMode:0});assert.ok(g.state().zoom>1.25);g.el('fit').onclick();assert.equal(g.state().zoom,1);
const seen=new Set();let last=-1,previousPalette=-1;
const totalLayouts=g.context.LittlePop.boards.layouts.length;
for(let round=1;round<=totalLayouts+1;round++){
 const before=g.state();assert.equal(before.round,round);assert.notEqual(before.layout,last);assert.notEqual(before.palette,previousPalette);
 last=before.layout;previousPalette=before.palette;
 if(round<=totalLayouts){assert.ok(!seen.has(last));seen.add(last)}
 const n=g.context.LittlePop.boards.cellsFor(before.layout).length;
 for(let i=0;i<n;i++)if(!before.popped.includes(i))g.click(i);
 assert.equal(g.state().money,before.money+n-before.popped.length+9*before.gold.filter(i=>!before.popped.includes(i)).length+49*before.diamond.filter(i=>!before.popped.includes(i)).length);
 assert.equal(g.state().popped.length,n);g.advance(441);assert.equal(g.state().round,round+1);
}
assert.equal(seen.size,totalLayouts);
g.el('life').checked=false;g.el('life').onchange();assert.equal(g.state().life,false);
g.el('shake').checked=false;g.el('shake').onchange();assert.equal(g.state().shake,false);
g=makeGame();assert.equal(g.el('life').checked,false);assert.equal(g.el('shake').checked,false);
console.log('OK : cycle complet et +1 transition, 20 formes distinctes, palettes, gains, sauvegarde, zoom et contrôle droit.');

// Migration V0.2 : mêmes données, objets gratuits et gold uniquement sur bulles intactes.
const old={version:1,money:1250,round:4,layout:0,palette:0,bag:[1,2],popped:[0,1],shake:true,life:true,zoom:1};
storage.set('little-pop.v1',JSON.stringify(old));g=makeGame();
assert.equal(g.state().version,3);assert.equal(g.state().money,1250);
assert.deepEqual(g.state().popped,[0,1]);assert.equal(g.state().round,4);
assert.ok(!g.state().gold.includes(0)&&!g.state().gold.includes(1));
// Tests de l'économie sur la véritable fonction du catalogue.
const s=g.state(),cat=g.context.LittlePop.catalog;
assert.equal(cat.buyOrEquip(s,'skin','strawberry').ok,true);assert.equal(s.money,1100);
assert.equal(cat.buyOrEquip(s,'skin','strawberry').ok,true);assert.equal(s.money,1100);
assert.equal(cat.buyOrEquip(s,'effect','lightning').ok,false);assert.equal(s.money,1100);
s.money+=850;assert.equal(cat.buyOrEquip(s,'effect','confetti').ok,true);assert.equal(s.money,350);
assert.equal(cat.buyOrEquip(s,'skin','classic').ok,true);assert.equal(s.money,350);
s.gold=[2];s.diamond=[];s.explosive=[];storage.set('little-pop.v1',JSON.stringify(s));g=makeGame();
assert.equal(g.state().effect,'confetti');assert.deepEqual(g.state().ownedEffects,['classic','confetti']);
g.click(2);assert.equal(g.state().money,360);g.click(2);assert.equal(g.state().money,360);
g=makeGame();assert.deepEqual(g.state().gold,[2]);g.click(2);assert.equal(g.state().money,360);
g.el('zen').onclick();assert.equal(g.state().zen,true);g.click(3);assert.equal(g.state().money,361);
g=makeGame();assert.equal(g.state().zen,true);g.el('zen-exit').onclick();assert.equal(g.state().zen,false);
// Dépenser tout son solde ne doit pas régénérer les pièces des bulles déjà éclatées.
const empty=g.state();empty.money=0;storage.set('little-pop.v1',JSON.stringify(empty));g=makeGame();assert.equal(g.state().money,0);
// Générateur de rareté déterministe pour vérifier le seuil de 1 % et les exclusions.
vm.runInContext('Math.random=()=>0.009',g.context);
assert.deepEqual(Array.from(g.context.LittlePop.catalog.freshSpecials(4,[1,3]).gold),[0,2]);
vm.runInContext('Math.random=()=>0.01',g.context);
assert.deepEqual(Array.from(g.context.LittlePop.catalog.freshSpecials(4).gold),[]);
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

// V2 intacte, puis réaction en chaîne avec deux explosives, or et diamant.
const legacy={...g.state(),version:2,layout:0,palette:0,round:7,money:501,popped:[35],gold:[0],ownedSkins:['classic','strawberry'],skin:'strawberry'};
storage.set('little-pop.v1',JSON.stringify(legacy));g=makeGame();
assert.equal(g.state().money,501);assert.equal(g.state().skin,'strawberry');assert.deepEqual(g.state().popped,[35]);assert.deepEqual(g.state().gold,[0]);
const chain=g.state();chain.popped=[];chain.gold=[0];chain.diamond=[14];chain.explosive=[7,8];chain.money=0;chain.zoom=1;
storage.set('little-pop.v1',JSON.stringify(chain));g=makeGame();
g.click(7);assert.equal(g.state().popped.length,12);assert.equal(g.state().money,70);
g.click(8);g.click(0);assert.equal(g.state().money,70);
g=makeGame();g.click(14);assert.equal(g.state().money,70);
assert.deepEqual(g.state().explosive,[7,8]);
const cfg=g.context.LittlePop.catalog;
for(const [r,type] of [[.009,'gold'],[.0101,'diamond'],[.012,'explosive']]){
 vm.runInContext('Math.random=()=>'+r,g.context);const special=cfg.freshSpecials(4,[1]);
 assert.deepEqual(Array.from(special[type]),[0,2,3]);
 assert.equal(special.gold.length+special.diamond.length+special.explosive.length,3);
}
// Toutes les formes ont la bonne taille, aucun doublon de coordonnées.
const boards=g.context.LittlePop.boards;
const sizes=boards.layouts.map((l,i)=>{assert.ok(l.rows.every(r=>r.length===l.rows[0].length));const cells=boards.cellsFor(i);assert.equal(new Set(cells.map(p=>p.x+','+p.y)).size,cells.length);return cells.length});
assert.equal(Math.max(...sizes),300);assert.ok(Math.min(...sizes)>=15);
console.log('OK : migration V2, réaction en chaîne, 70 pièces uniques, trois raretés exclusives et planches jusqu’à 300.');
// Vérification des signaux sonores : 6 packs x 4 variations, normalisation et fin sans clic.
const audio=g.context.LittlePop.audio,signatures=new Set();
for(const pack of cfg.sounds){
 for(let variant=0;variant<4;variant++){
  const a=audio.samples(pack.id,variant,44100);
  assert.ok(a.length>2000&&a.length<8000);
  assert.equal(a[0],0);assert.equal(a[a.length-1],0);
  assert.ok(a.every(Number.isFinite));
  assert.ok(Math.max(...a.map(Math.abs))<=.641);
  const energy=Math.sqrt(a.reduce((sum,v)=>sum+v*v,0)/a.length);assert.ok(energy>.015&&energy<.45);
  signatures.add(Array.from(a.slice(10,25)).join(','));
 }
}
assert.equal(signatures.size,24);
// Achat et équipement du son depuis son onglet.
const u=g.state();u.money=150;storage.set('little-pop.v1',JSON.stringify(u));g=makeGame();
g.el('shop-open').onclick();g.el('tab-sound').onclick();cards=g.el('shop-items').children;assert.equal(cards.length,6);
cards[1].children[0].onclick();assert.equal(g.state().money,150);
cards[1].children[4].onclick();assert.equal(g.state().money,0);assert.equal(g.state().sound,'soap');
g.el('shop-close').onclick();
g.el('sound-enabled').checked=false;g.el('sound-enabled').onchange();assert.equal(g.state().muted,true);
g.el('volume').value='35';g.el('volume').oninput();assert.equal(g.state().volume,.35);
g=makeGame();assert.equal(g.state().sound,'soap');assert.equal(g.state().volume,.35);assert.equal(g.state().muted,true);
console.log('OK : 24 signaux distincts sans écrêtage, onglet sons, achat, équipement, volume et mute persistants.');
let starts=0,resumes=0;
class AudioMock{
 constructor(){this.sampleRate=44100;this.state='suspended';this.currentTime=1;this.destination={}}
 createGain(){return {gain:{value:1},connect(){},disconnect(){}}}
 createDynamicsCompressor(){return {threshold:{},knee:{},ratio:{},attack:{},release:{},connect(){}}}
 createBuffer(c,n){const data=new Float32Array(n);return {getChannelData:()=>data}}
 createBufferSource(){return {playbackRate:{},connect(){},disconnect(){},start(){starts++},stop(){this.onended?.()}}}
 resume(){this.state='running';resumes++;return Promise.resolve()}
}
g.context.AudioContext=AudioMock;
g.context.LittlePop.audio.play('classic',{volume:.65,count:20});assert.equal(starts,4);assert.equal(resumes,1);
g.context.LittlePop.audio.play('classic',{muted:true});assert.equal(starts,4);
g.context.LittlePop.audio.play('paper',{volume:.4});assert.equal(starts,5);
console.log('OK : déclenchement audio, limitation des voix en chaîne et mute.');

// V0.8.2 : migration XP / remboursement, pouvoirs équipables permanents.
const t=g.context.LittlePop.talents,ts=()=>JSON.parse(storage.get(t.key));
storage.delete(t.key);storage.set(t.oldKey,JSON.stringify({version:1,xp:450,unlocked:['slide1','double1','gold1'],disabled:[],bonusCarry:0}));
const baselinePower=g.state();Object.assign(baselinePower,{layout:0,event:null,generated:null,popped:[],gold:[],diamond:[],explosive:[],zoom:1,money:0,round:1});
storage.set('little-pop.v1',JSON.stringify(baselinePower));g=makeGame();
assert.equal(ts().xp,450);assert.deepEqual(ts().unlocked,[]);assert.equal(t.stats(ts()).points,3);
assert.equal(t.level(99),1);assert.equal(t.level(100),2);assert.equal(t.level(250),3);
g.el('talents-open').onclick();g.el('talent-action').onclick();assert.deepEqual(ts().unlocked,['wave']);assert.equal(ts().equipped,'wave');
g.el('talents-close').onclick();
function coord(i){
 const s=g.state(),b=g.context.LittlePop.surprises,l=b.layoutFor(s.layout,s.event,s.generated),p=b.cellsFor(s.layout,s.event,s.generated)[i];
 const sc=Math.min(s.event==='mega'?4.2:s.event==='giant'?2.8:1.65,(1300-18)/(l.rows[0].length*54),(660-18)/(l.rows.length*54))*s.zoom;
 return {clientX:650+p.x*sc,clientY:330+p.y*sc};
}
g.click(0);g.emit('pointermove',coord(5));g.advance(500);assert.equal(g.state().money,2);
g.click(0);assert.equal(g.state().money,2);
g.click(8);assert.equal(g.state().money,5);assert.equal(ts().xp,455);
g=makeGame();assert.equal(ts().equipped,'wave');
g.click(20);assert.equal(g.state().money,8);assert.equal(ts().xp,458);
assert.equal(JSON.parse(storage.get(t.oldKey)).xp,458);
const rich={version:2,xp:10000,unlocked:[],disabled:[],equipped:null,charge:0,bonusCarry:0};
assert.equal(t.unlock(rich,'cross'),false);for(const n of t.nodes)assert.equal(t.unlock(rich,n.id),true);
assert.equal(t.bonuses(rich).power,'line');
assert.equal(t.bonuses(rich).goldChance,.011);assert.equal(t.bonuses(rich).diamondChance,.0017);
assert.equal(Array.from({length:20},()=>t.normalReward(rich)).reduce((a,b)=>a+b),21);
t.toggle(rich,'nova');assert.equal(t.bonuses(rich).power,'nova');t.toggle(rich,'nova');assert.equal(t.bonuses(rich).power,null);
storage.set(t.key,JSON.stringify({...rich,legacy:undefined,unlocked:[...rich.unlocked,'echo','recharge'],equipped:'cross',charge:25}));
const migrated=t.load();assert.equal(migrated.xp,10000);assert.equal(migrated.equipped,'cross');
assert.deepEqual(Array.from(migrated.unlocked),rich.unlocked);
assert.equal(t.stats(migrated).points,t.level(rich.xp)-1-rich.unlocked.length);
const grid=Array.from({length:49},(_,i)=>({x:(i%7)*54,y:Math.floor(i/7)*54}));
for(const [id,expected] of [['wave',[24,23,25]],['cross',[24,23,25,31,30,32]],['nova',[24,17,23,25,31,16,18,30,32]],['line',[24,23,25,17,31,16,18,30,32,22,26,15,19,29,33]]]){
 assert.deepEqual(Array.from(t.targets(grid,new Set(),24,{power:id})),expected);
 const popped=new Set(expected.slice(1));
 const plan=t.plan(grid,popped,new Set(),24,{power:id});
 assert.deepEqual(Array.from(plan.direct),[24]);assert.equal(plan.footprint.length,expected.length);
 assert.equal(plan.ready,true);assert.equal(plan.activated,false);
}
for(const [id,n] of [['wave',3],['cross',6],['nova',9],['line',15]]){
 storage.set('little-pop.v1',JSON.stringify(baselinePower));
 storage.set(t.key,JSON.stringify({...rich,equipped:id,disabled:['bonus1'],charge:0}));g=makeGame();
 g.click(14);assert.equal(g.state().money,n);
 assert.equal(g.state().popped.length,n);g.advance(300);
 g.emit('pointermove',coord(4));assert.equal(g.state().money,n);
 const previous=g.state();
 const c=g.context.LittlePop.surprises.cellsFor(0,null,null);
 const next=t.plan(c,new Set(previous.popped),new Set(),0,{power:id});
 g.click(0);assert.equal(g.state().money,n+next.chain.length);
}
storage.set('little-pop.v1',JSON.stringify({...baselinePower,explosive:[7]}));
storage.set(t.key,JSON.stringify({...rich,equipped:'wave',charge:0}));g=makeGame();
g.click(7);assert.equal(g.state().popped.length,9);
storage.set('little-pop.v1',JSON.stringify({...baselinePower,popped:Array.from({length:35},(_,i)=>i)}));
storage.set(t.key,JSON.stringify({...rich,equipped:'wave'}));g=makeGame();
g.click(35);g.advance(441);assert.equal(ts().equipped,'wave');
g.el('talents-open').onclick();g.el('talent-action').onclick();assert.equal(ts().equipped,null);g.el('talents-close').onclick();
const beforeSingle=g.state();const singleton=g.context.LittlePop.surprises.cellsFor(beforeSingle.layout,beforeSingle.event,beforeSingle.generated);
const singleIndex=singleton.findIndex((_,i)=>!beforeSingle.explosive.includes(i));
g.click(singleIndex);assert.equal(g.state().popped.length,1);
g.el('talents-open').onclick();g.el('talent-reset').onclick();assert.deepEqual(ts().unlocked,[]);assert.equal(ts().equipped,null);
console.log('OK : XP conservée, points rendus, quatre motifs permanents et exclusifs, aucun effet au maintien, reprise, pop simple et redistribution.');

// V0.6 : tirage exclusif et seuils exacts, planches événementielles et rechargement.
const sp=g.context.LittlePop.surprises;
let offset=0;
for(const event of sp.events){
 assert.equal(sp.originalRoll(()=>offset+event.chance/2),event.id);offset+=event.chance;
}
assert.equal(sp.originalRoll(()=>.999),null);
const baseline=g.state();
Object.assign(baseline,{layout:0,event:null,popped:Array.from({length:35},(_,i)=>i),gold:[],diamond:[],explosive:[],money:0,round:1,zoom:1});
for(const event of sp.events){
 storage.set('little-pop.v1',JSON.stringify(baseline));storage.delete(t.key);g=makeGame(event.id);
 g.click(35);assert.equal(g.state().money,1);assert.equal(g.state().round,1);
 g.advance(400);assert.equal(g.state().round,1);
 g.advance(41);const state=g.state();assert.equal(state.round,2);assert.equal(state.event,event.id);
 const n=g.context.LittlePop.surprises.cellsFor(state.layout,state.event,state.generated).length;
 assert.equal(new Set([...state.gold,...state.diamond,...state.explosive]).size,state.gold.length+state.diamond.length+state.explosive.length);
 if(event.id==='golden')assert.equal(state.gold.length,n);
 if(event.id==='diamond')assert.ok(state.diamond.length>=Math.ceil(n*.06));
 if(event.id==='explosive')assert.ok(state.explosive.length>=Math.ceil(n*.14));
 if(event.id==='secret')assert.equal(n,36);
 if(event.id==='giant')assert.equal(n,16);
 if(event.id==='mega'){assert.equal(n,9);assert.equal(state.zoom,1)}
 if(event.id==='crystal'){assert.equal(n,16);assert.equal(state.diamond.length,n)}
 if(event.id==='micro'){assert.equal(n,300);assert.equal(state.zoom,1)}
 if(event.id==='pixel'){assert.ok(state.generated);assert.equal(state.pattern.kind,'pixel')}
 if(event.id==='rainbow'){assert.ok(state.pattern);assert.ok(state.pattern.colors.some(c=>c.skin==='strawberry'))}
 g=makeGame();assert.deepEqual(g.state(),state);
 g.click(0);assert.ok(g.state().money>1);assert.ok(g.state().popped.includes(0));
 if(event.id==='crystal')assert.equal(g.state().money,51);
}
const endSound=audio.finishSamples(44100);
assert.equal(endSound[0],0);assert.equal(endSound[endSound.length-1],0);assert.ok(endSound.every(Number.isFinite));
assert.ok(Math.max(...endSound.map(Math.abs))<.35);
console.log('OK : 10 surprises exclusives, gains, sauvegarde/reprise, animation 440 ms, son de transition doux.');

// V0.7 : plusieurs milliers de formes testées, limites et sauvegarde exacte.
const proc=g.context.LittlePop.procedural;
let seed=24711;
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const signatures2=new Set(),kinds=new Set();
for(const completed of [0,16,40,85,160,300,999]){
 const [min,max]=proc.limits(completed);
 for(let i=0;i<180;i++){
  const shape=proc.generate(completed,rand),n=shape.rows.join('').replace(/0/g,'').length;
  assert.ok(proc.validate(shape));assert.ok(n>=min&&n<=max||completed>=20&&n>=20&&n<=40);
  assert.ok(shape.rows[0].includes('1')&&shape.rows.at(-1).includes('1'));
  assert.ok(shape.rows.some(r=>r[0]==='1')&&shape.rows.some(r=>r.at(-1)==='1'));
  signatures2.add(shape.rows.join('/'));kinds.add(shape.kind);
 }
}
assert.equal(kinds.size,8);assert.ok(signatures2.size>1100);
assert.equal(proc.target(300,()=>.99999),1000);
assert.equal(proc.target(300,()=>0),20);
assert.equal(proc.validate({kind:'ring',rows:['11111','xx000']}),null);
const huge=JSON.parse(JSON.stringify(proc.generate(300,()=>.99999)));assert.equal(huge.rows.join('').replace(/0/g,'').length,1000);
const beforeHuge={...baseline,round:202,event:null,generated:huge,layout:19,popped:[],gold:[],diamond:[],explosive:[],zoom:1};
storage.set('little-pop.v1',JSON.stringify(beforeHuge));storage.delete(t.key);g=makeGame(null,true);
assert.equal(g.el('count').textContent,'0 / 1000');assert.deepEqual(g.state().generated,huge);
g.el('plus').onclick();g.el('fit').onclick();
g.click(0);assert.equal(g.state().money,1);g=makeGame(null,true);assert.deepEqual(g.state().popped,[0]);assert.deepEqual(g.state().generated,huge);
// Complete a generated board, preserving actual mask and generating a new one.
for(let i=1;i<1000;i++)g.click(i);
assert.equal(g.state().money,1000);assert.equal(g.state().popped.length,1000);
g.advance(441);assert.equal(g.state().round,203);assert.ok(g.state().generated);assert.notDeepEqual(g.state().generated,huge);
g=makeGame(null,true);assert.ok(g.state().generated);assert.equal(g.state().money,1000);
console.log('OK : 1260 générations, 8 familles, 1000 bulles réelles, gains exacts, nouvelle planche et rechargement.');

// V0.8.2 : survol = prévision exacte de la cascade et motif fixe même avec des trous.
for(const power of ['wave','cross','nova','line']){
 const model={...baselinePower,popped:[8,9,13,15,20],explosive:[16],gold:[],diamond:[],money:0};
 storage.set('little-pop.v1',JSON.stringify(model));
 storage.set(t.key,JSON.stringify({...rich,equipped:power,disabled:['bonus1'],charge:0}));g=makeGame();
 const before=g.state(),beforeXP=ts().xp;
 const c=g.context.LittlePop.surprises.cellsFor(0,null,null);
 const plan=t.plan(c,new Set(before.popped),new Set(before.explosive),14,t.bonuses(ts()),54);
 g.emit('pointermove',coord(14));g.advance(160);
 assert.ok(g.el('power-status').textContent.includes(plan.chain.length+' cible'));
 assert.deepEqual(g.state(),before);assert.equal(ts().xp,beforeXP);
 g.click(14);
 assert.deepEqual(g.state().popped,[...before.popped,...plan.chain]);assert.equal(ts().xp,beforeXP+plan.chain.length);
 assert.equal(g.state().money,plan.chain.length);
}
const sparse=Array.from({length:25},(_,i)=>({x:(i%5)*54,y:Math.floor(i/5)*54}));
const holes=new Set([11,13,16,17,18]);
const crossPlan=t.plan(sparse,holes,new Set(),12,{power:'cross'});
assert.deepEqual(Array.from(crossPlan.direct),[12]);assert.equal(crossPlan.footprint.length,6);assert.equal(crossPlan.activated,false);
const absent=sparse.filter((_,i)=>!holes.has(i));
const center=absent.findIndex(p=>p.x===108&&p.y===108);
assert.deepEqual(Array.from(t.plan(absent,new Set(),new Set(),center,{power:'cross'}).direct),[center]);
assert.equal(t.plan(sparse,new Set(),new Set(),0,{power:'nova'}).direct.length,4);
// Conditions du dernier pouvoir et continuité de la sauvegarde V0.8.2.
const early={...rich,xp:1000,unlocked:['wave','cross','nova'],equipped:'nova'};
assert.equal(t.canUnlock(early,'line'),false);
assert.equal(t.canUnlock({...early,xp:t.threshold(18)},'line'),true);
const previousTree={...rich,legacy:undefined,xp:1000,unlocked:['wave','cross','line'],equipped:'line'};
storage.set(t.key,JSON.stringify(previousTree));
assert.equal(t.load().equipped,'line');assert.deepEqual(Array.from(t.load().unlocked),previousTree.unlocked);

storage.set('little-pop.v1',JSON.stringify({...baselinePower,popped:Array.from({length:35},(_,i)=>i)}));
storage.set(t.key,JSON.stringify({...rich,equipped:'nova',charge:0}));g=makeGame();
g.emit('pointermove',coord(35));assert.ok(g.el('power-status').textContent.includes('1 cible'));g.click(35);
g.emit('pointerleave',{});assert.ok(g.el('power-status').textContent.includes('Actif'));
console.log('OK : aperçu exact des quatre motifs, trous physiques et bulles éclatées, bords, chaînes et aucun gain au survol.');

// V0.8.4 : clic dans l'interstice diagonal, ancre vide, spam sans doublons.
storage.set('little-pop.v1',JSON.stringify(baselinePower));
storage.set(t.key,JSON.stringify({...rich,equipped:'nova',disabled:['bonus1']}));
g=makeGame();
const gapA=coord(7),gapB=coord(14);
const gap={clientX:(gapA.clientX+gapB.clientX)/2+0.1,clientY:(gapA.clientY+gapB.clientY)/2+0.1};
g.emit('pointermove',gap);
assert.ok(g.el('power-status').textContent.includes('9 cibles'));
assert.equal(g.state().money,0);
g.emit('pointerdown',gap);
assert.equal(g.state().money,9);
assert.ok(g.state().popped.includes(14));
g.emit('pointerdown',gap);assert.equal(g.state().money,9);
// Ancre déjà éclatée, mais une autre partie du carré est intacte.
g.emit('pointermove',coord(15));assert.ok(g.el('power-status').textContent.includes('3 cibles'));
g.click(15);assert.equal(g.state().money,12);
g.emit('pointermove',coord(17));assert.equal(g.state().money,12); // maintien = aucun pop
g.emit('pointerdown',{clientX:0,clientY:0});assert.equal(g.state().money,12);
// Une case n'existant pas sur une planche à trous peut être une ancre.
const holeCells=[{x:-54,y:0},{x:54,y:0},{x:0,y:54},{x:108,y:0}];
const holePlan=t.plan(holeCells,new Set(),new Set(),{x:0,y:0},{power:'nova'});
assert.deepEqual(Array.from(holePlan.direct),[0,1,2]);assert.equal(holePlan.footprint.length,9);
// Sans pouvoir les clics dans les interstices restent sans effet.
storage.set('little-pop.v1',JSON.stringify(baselinePower));
storage.set(t.key,JSON.stringify({...rich,equipped:null,disabled:['bonus1']}));
g=makeGame();g.emit('pointerdown',gap);assert.equal(g.state().money,0);
g.click(14);assert.equal(g.state().money,1);g.click(14);assert.equal(g.state().money,1);
console.log('OK : interstices, ancre éclatée/absente, spam, pas de double gain, clic individuel inchangé.');

// V0.8.6 : motifs sauvegardés, couleurs acquises uniquement, réactions visuelles sans gains.
const mosaic=g.context.LittlePop.surprises;
assert.equal(mosaic.get('rainbow').chance,.10);
assert.ok(Math.abs(['crystal','micro','mega','pixel'].reduce((sum,id)=>sum+mosaic.get(id).chance,0)-.003)<1e-10);
const owned=['classic','mint','galaxy'];
const layout0=g.context.LittlePop.boards.layouts[0],grid0=g.context.LittlePop.boards.cellsFor(0);
const foundKinds=new Set();
for(let i=0;i<200;i++){
 const pat=mosaic.makePattern(owned,rand);
 foundKinds.add(pat.kind);assert.ok(pat.colors.some(c=>c.skin!=='classic'));
 assert.ok(pat.colors.every(c=>owned.includes(c.skin)));
 assert.equal(JSON.stringify(mosaic.validatePattern(pat,owned,'rainbow')),JSON.stringify(pat));
 const choices=grid0.map(c=>mosaic.colorAt(pat,c,layout0));
 assert.ok(new Set(choices.map(c=>c.skin+':'+c.palette)).size>=2);
 assert.ok(choices.every(c=>pat.colors.includes(c)));
}
assert.equal(foundKinds.size,4);
const locked=mosaic.makePattern(['classic','lava'],()=>.1);
assert.equal(mosaic.validatePattern(locked,['classic'],'rainbow'),null);
assert.equal(mosaic.validatePattern(locked,['classic','lava'],null),null);
const mosaicSaved={...baselinePower,ownedSkins:owned,skin:'classic',event:'rainbow',pattern:mosaic.makePattern(owned,rand),life:true};
storage.set('little-pop.v1',JSON.stringify(mosaicSaved));storage.set(t.key,JSON.stringify({...rich,equipped:null,disabled:['bonus1']}));
g=makeGame();
const originalPattern=g.state().pattern;
let ripplesSeen=0;
const fx86=g.context.LittlePop.effects,transform86=fx86.idleTransform;
fx86.idleTransform=(ctx,now,idle)=>{if(idle.type===4)ripplesSeen++;transform86(ctx,now,idle)};
g.click(14);g.advance(80);
assert.equal(ripplesSeen,8);assert.equal(g.state().money,1);assert.deepEqual(g.state().popped,[14]);
g.advance(250);assert.equal(ripplesSeen,8);
g=makeGame();assert.deepEqual(g.state().pattern,originalPattern);assert.equal(g.state().money,1);
g.el('life').checked=false;g.el('life').onchange();
let disabledRipples=0;g.context.LittlePop.effects.idleTransform=()=>{disabledRipples++};
g.click(15);g.advance(80);assert.equal(disabledRipples,0);assert.equal(g.state().money,2);
console.log('OK : 4 mosaïques, skins acquis uniquement, couleur stable, raretés, réaction limitée sans pop supplémentaire.');

// V0.8.7 : progression connue, fragments exclusifs, statistiques sans double gain.
const progressBase={...baselinePower,ownedSkins:['classic'],skin:'classic',stats:null,fragments:null,event:null,pattern:null,generated:null,layout:0,round:7,popped:[],money:0,gold:[0],diamond:[1],explosive:[],zoom:1};
storage.set('little-pop.v1',JSON.stringify(progressBase));
storage.set(t.key,JSON.stringify({...rich,xp:1000,equipped:null,disabled:['bonus1']}));
storage.delete(t.oldKey);
g=makeGame();
const p87=g.context.LittlePop.progress,cat87=g.context.LittlePop.catalog;
assert.equal(p87.chance,.0035);assert.equal(g.state().stats.pops,1000);assert.equal(g.state().stats.boards,6);
assert.equal(g.state().stats.coins,0);
const blocked=g.state();blocked.money=100000;
assert.equal(cat87.buyOrEquip(blocked,'skin','aurora').ok,false);
assert.equal(blocked.money,100000);
vm.runInContext('Math.random=()=>0',g.context);
g.click(0);g.click(1);assert.equal(g.state().stats.gold,1);assert.equal(g.state().stats.diamond,1);assert.equal(g.state().stats.fragments,0);
for(let i=2;i<7;i++)g.click(i);
let current=g.state();
assert.equal(current.fragments.aurora,5);assert.ok(current.ownedSkins.includes('aurora'));assert.equal(current.skin,'classic');
assert.equal(current.stats.fragments,5);assert.equal(current.stats.coins,65);assert.equal(current.stats.pops,1007);assert.equal(current.stats.clicks,7);
g.click(6);assert.deepEqual(g.state(),current);
assert.ok(g.el('fragment-toast').textContent.includes('débloqué'));
g=makeGame();assert.deepEqual(g.state(),current);
g.el('shop-open').onclick();g.el('tab-fragment').onclick();
cards=g.el('shop-items').children;assert.equal(cards.length,3);assert.equal(cards[0].children.at(-1).disabled,false);assert.equal(cards[1].children.at(-1).disabled,true);
cards[0].children.at(-1).onclick();assert.equal(g.state().skin,'aurora');assert.equal(g.state().money,65);
g.el('shop-close').onclick();
g.el('stats-open').onclick();assert.ok(!g.el('settings-dialog').open);assert.equal(g.el('stats-dialog').open,true);assert.equal(g.el('stats-gold').textContent,'1');assert.equal(g.el('stats-coins').textContent,'65');g.el('stats-close').onclick();
vm.runInContext('Math.random=()=>0',g.context);
for(let i=7;i<36;i++)g.click(i);
current=g.state();assert.equal(current.stats.fragments,34);assert.equal(current.stats.pops,1036);assert.equal(current.stats.boards,7);assert.equal(current.stats.maxBoard,36);assert.equal(current.stats.maxChain,1);
assert.deepEqual(current.fragments,{aurora:5,candy:10,sunset:19});assert.ok(!current.ownedSkins.includes('sunset'));
g=makeGame();assert.equal(g.state().stats.boards,7);assert.equal(g.state().round,8);assert.equal(g.state().stats.fragments,34);
// Test de seuil exact et de chaîne : les récompenses ne sont comptées qu'une fois.
const dummy={ownedSkins:['classic'],fragments:p87.cleanFragments(null,['classic']),stats:p87.cleanStats(null)};
assert.equal(p87.collect(dummy,()=>.0035),null);assert.ok(p87.collect(dummy,()=>.00349));
storage.set('little-pop.v1',JSON.stringify({...progressBase,round:1,gold:[],diamond:[],stats:null,explosive:[7]}));
storage.set(t.key,JSON.stringify({...rich,equipped:null,disabled:['bonus1']}));
g=makeGame();g.click(7);assert.equal(g.state().stats.explosive,1);assert.equal(g.state().stats.maxChain,9);assert.equal(g.state().stats.coins,9);
console.log('OK : fragments exclusifs, équipement gratuit, progression connue, statistiques, chaînes, fin de planche et rechargement sans doublon.');

// V0.8.8 : paliers réels, coûts croissants, anciens achats non pénalisés.
const freshTree={xp:0,unlocked:[],legacy:[],disabled:[],equipped:null};
const milestone=[['wave',2,100,1],['cross',5,700,2],['nova',10,2700,3],['line',18,8500,5]];
for(const [id,level,xp,price] of milestone){
 assert.equal(t.threshold(level),xp);assert.equal(t.cost(freshTree,id),price);
 freshTree.xp=xp-1;assert.equal(t.canUnlock(freshTree,id),false);
 freshTree.xp=xp;assert.equal(t.unlock(freshTree,id),true);
}
for(const id of ['gold1','diamond1','bonus1'])assert.equal(t.unlock(freshTree,id),true);
assert.equal(t.stats(freshTree).points,0);
const previous={version:2,xp:450,unlocked:['wave','cross','nova'],equipped:'nova',disabled:[]};
storage.delete(t.oldKey);storage.set(t.key,JSON.stringify(previous));
const grandfather=t.load();assert.equal(grandfather.equipped,'nova');assert.equal(t.stats(grandfather).points,0);
t.reset(grandfather);assert.equal(t.stats(grandfather).points,3);
for(const id of previous.unlocked){assert.equal(t.cost(grandfather,id),1);assert.equal(t.unlock(grandfather,id),true)}
assert.equal(t.stats(grandfather).points,0);
const p88=g.context.LittlePop.progress,finalFragmentState={...current,fragments:{...current.fragments},ownedSkins:[...current.ownedSkins],stats:{...current.stats}};
assert.equal(p88.collect(finalFragmentState,()=>0).unlocked,true);
assert.equal(finalFragmentState.stats.fragments,35);assert.equal(p88.collect(finalFragmentState,()=>0),null);
assert.equal(proc.limits(299)[1],450);assert.equal(proc.limits(300)[1],1000);
console.log('OK : seuils de niveau, coûts cumulés, 17 points au niveau 18, anciens droits conservés après redistribution, 35 fragments et planches progressive.');
