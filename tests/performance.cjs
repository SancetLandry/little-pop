// Mesure reproductible du CPU JavaScript et du nombre d'appels Canvas (pas les FPS du navigateur).
// node tests/performance.cjs [dossier-version-précédente]
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const root=path.join(__dirname,'..');
function engine(dir){
 const v=vm.createContext({LittlePop:{},performance});
 vm.runInContext(fs.readFileSync(path.join(dir,'js/talents.js'),'utf8'),v);
 vm.runInContext(`
 const t=LittlePop.talents,cells=Array.from({length:1000},(_,i)=>({x:i%40*54,y:Math.floor(i/40)*54}));
 const popped=new Set(cells.map((_,i)=>i).filter(i=>i%3===0)),explosive=new Set(cells.map((_,i)=>i).filter(i=>i%31===0));
 const bonus={power:'line'};
 function batch(n){let checksum=0;for(let i=0;i<n;i++){const p=t.plan(cells,popped,explosive,(i*37)%1000,bonus);checksum+=p.chain.length}return checksum}
 function snapshot(){return JSON.stringify(cells.map((_,i)=>t.plan(cells,popped,explosive,i,bonus)))}
 `,v);
 vm.runInContext('batch(2000)',v);
 const samples=[];
 for(let i=0;i<5;i++){const start=performance.now();vm.runInContext('batch(10000)',v);samples.push(performance.now()-start)}
 return {median:samples.sort((a,b)=>a-b)[2],snapshot:vm.runInContext('snapshot()',v)};
}
function renderCalls(dir){
 // Utilise le même DOM/Canvas simulé que les tests fonctionnels, en comptant les appels natifs.
 const script=fs.readFileSync(path.join(dir,'tests/logic.cjs'),'utf8').split('let g=makeGame();')[0]
 .replace('const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});',
   'const metric={};const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>{metric[k]=(metric[k]||0)+1}),set:(o,k,v)=>(o[k]=v,true)});')
 .replace('return {state,advance,el,emit,click,context};','return {state,advance,el,emit,click,context,metric};');
 const v=vm.createContext({require,console,__dirname:path.join(dir,'tests')});
 vm.runInContext(script+`
 let g0=makeGame();const seed=g0.state();
 const generated={kind:'pebble',rows:Array.from({length:25},()=> '1'.repeat(40))};
 // Le générateur de la version fournit un identifiant valide de famille.
 generated.kind=g0.context.LittlePop.procedural.kinds[0].id;
 storage.set('little-pop.v1',JSON.stringify({...seed,round:202,layout:19,generated,popped:[],gold:[5],diamond:[],explosive:[],zoom:1}));
 const measured=makeGame();
 for(const k in measured.metric)delete measured.metric[k];
 measured.advance(16);
 globalThis.result=measured.metric;globalThis.total=measured.state().generated.rows.join('').length;
 `,v);
 assert.equal(v.total,1000);return v.result;
}
const current=engine(root),calls=renderCalls(root);
console.log('Version actuelle :',current.median.toFixed(1),'ms / 10 000 plans ; Canvas :',calls);
if(process.argv[2]){
 const old=path.resolve(process.argv[2]),before=engine(old),oldCalls=renderCalls(old);
 assert.equal(before.snapshot,current.snapshot,'Les plans et l’ordre de propagation doivent rester identiques.');
 console.log('Version précédente :',before.median.toFixed(1),'ms / 10 000 plans ; Canvas :',oldCalls);
 console.log('Accélération du ciblage : ×'+(before.median/current.median).toFixed(2));
 console.log('Réduction des save/restore Canvas : '+(100*(1-((calls.save||0)+(calls.restore||0))/((oldCalls.save||0)+(oldCalls.restore||0)))).toFixed(1)+' %');
}
