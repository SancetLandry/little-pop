// Test de développement facultatif : nécessite Node.js, Playwright et Chromium.
// Démarrer préalablement un serveur local à la racine du jeu.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:8765');
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('little-pop.v1')));
 const coord=async(i)=>page.evaluate(i=>{
   const s=JSON.parse(localStorage.getItem('little-pop.v1')), b=LittlePop.boards, c=document.getElementById('board'),r=c.getBoundingClientRect(), l=LittlePop.surprises.layoutFor(s.layout,s.event,s.generated);
   const p=LittlePop.surprises.cellsFor(s.layout,s.event,s.generated)[i],sc=Math.min(s.event==='giant'?2.8:1.65,(r.width-18)/(l.rows[0].length*54),(r.height-18)/(l.rows.length*54))*s.zoom;
   return {x:r.left+r.width/2+p.x*sc,y:r.top+r.height/2+p.y*sc};
 },i);
 await page.locator('#settings-open').click();
 await page.locator('#life').uncheck();
 await page.locator('#shake').uncheck();
 await page.locator('#settings-close').click();
 await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('little-pop.v1'));s.gold=[];s.diamond=[];s.explosive=[];localStorage.setItem('little-pop.v1',JSON.stringify(s))});await page.reload();const firstReward=1;const a=await coord(0);await page.mouse.click(a.x,a.y);
 assert.equal((await state()).money,firstReward); await page.mouse.click(a.x,a.y);assert.equal((await state()).money,firstReward);
 await page.reload();assert.equal((await state()).money,firstReward);assert.deepEqual((await state()).popped,[0]);assert.equal(await page.locator('#life').isChecked(),false);
 await page.locator('#plus').click();assert.equal(await page.locator('#fit').innerText(),'125%');
 await page.mouse.move(650,450);await page.mouse.down({button:'right'});await page.mouse.move(700,500,{steps:5});await page.mouse.up({button:'right'});assert.equal((await state()).money,firstReward);
 await page.mouse.wheel(0,-100);assert.ok((await state()).zoom>1.25);
 await page.locator('#fit').click();assert.equal((await state()).zoom,1);
 // Cycle complet, puis le début du suivant; aucun doublon de forme avant la fin d'un cycle.
 const seen=new Set();let last=-1,previousPalette=-1;
 for(let r=1;r<=9;r++){
  const before=await state();
  assert.equal(before.round,r);
  if(!before.generated&&!['secret','giant'].includes(before.event)){assert.ok(!seen.has(before.layout));seen.add(before.layout)}
  assert.notEqual(before.palette,previousPalette);
  last=before.layout;previousPalette=before.palette;

  await page.locator('#fit').click();
  const n=await page.evaluate(s=>LittlePop.surprises.cellsFor(s.layout,s.event,s.generated).length,before);
  for(let i=0;i<n;i++){const current=await state();if(current.round!==r)break;if(current.popped.includes(i))continue;const p=await coord(i);await page.mouse.click(p.x,p.y)}
  await page.waitForFunction(r=>JSON.parse(localStorage.getItem('little-pop.v1')).round===r+1,r);
  assert.equal((await state()).money,before.money+n-before.popped.length+9*before.gold.filter(i=>!before.popped.includes(i)).length+49*before.diamond.filter(i=>!before.popped.includes(i)).length);
 }
 assert.ok(seen.size>=1);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight),false);
 await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('little-pop.v1'));s.money=1000;localStorage.setItem('little-pop.v1',JSON.stringify(s))});await page.reload();
 await page.locator('#shop-open').click();
 await page.locator('.shop-preview').nth(1).click();assert.equal((await state()).money,1000);
 await page.locator('[data-item="strawberry"]').click();assert.equal((await state()).money,850);
 assert.equal((await state()).skin,'strawberry');
 await page.locator('#tab-effect').click();await page.locator('[data-item="sparkles"]').click();assert.equal((await state()).money,600);
 await page.locator('#tab-sound').click();await page.locator('[data-item="soap"]').click();assert.equal((await state()).money,450);assert.equal((await state()).sound,'soap');
 await page.locator('#shop-close').click();await page.locator('#settings-open').click();await page.locator('#zen').click();
 assert.equal(await page.locator('.topbar').isVisible(),false);assert.equal((await state()).zen,true);
 await page.keyboard.press('Escape');assert.equal((await state()).zen,false);
 assert.deepEqual(errors,[]);
 await page.evaluate(()=>localStorage.clear());await page.reload();
 await page.screenshot({path:process.env.SCREENSHOT||'desktop.png'});
 const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 await phone.goto(process.env.TEST_URL||'http://127.0.0.1:8765');
 assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight),false);
 await phone.evaluate(()=>{const s=JSON.parse(localStorage.getItem('little-pop.v1'));s.gold=[];s.diamond=[];s.explosive=[];localStorage.setItem('little-pop.v1',JSON.stringify(s))});await phone.reload();
 const box=await phone.locator('#board').boundingBox();
 const s=Math.min(1.65,(box.width-18)/324,(box.height-18)/324);
 const phoneReward=1;
 await phone.touchscreen.tap(box.x+box.width/2-135*s,box.y+box.height/2-135*s);
 assert.equal(await phone.locator('#money').innerText(),String(phoneReward));
 await phone.screenshot({path:process.env.MOBILE_SCREENSHOT||'mobile.png'});
 console.log('OK : 9 transitions, formes ordinaires uniques et surprises possibles, palettes distinctes, compteur, sauvegarde, zoom, déplacement, tactile, aucun débordement ni erreur JS.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
