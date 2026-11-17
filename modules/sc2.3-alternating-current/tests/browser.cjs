// CHROMIUM_PATH=/usr/bin/chromium node modules/sc2.3-alternating-current/tests/browser.cjs
// Uses an offline HTTP document fixture; does not claim file:// verification.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),out=path.join(root,'test-results/ac-preview');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1920,height:1080},colorScheme:'light'});
 await context.setOffline(true);
 await context.route('http://ac-preview.local/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:fs.readFileSync(path.join(root,'dist/sc2.3-alternating-current.html'))}));
 const page=await context.newPage(),errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url()!=='http://ac-preview.local/')external.push(r.url());});
 await page.goto('http://ac-preview.local/');
 const active=page.locator('#slides>.slide.active'),host=active.locator('.labhost'),slider=active.locator('input[type=range]');
 async function go(i){await page.locator('#bThumbs').click();await page.locator(`#thumbs button[data-i="${i}"]`).click();}
 async function set(v){await slider.evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));},v);}
 async function reveal(){for(let j=0,n=await page.locator('#dots .dot').count();j<n;j++)await page.locator('#bNext').click();await page.waitForTimeout(400);}
 const collisions=[];
 for(let i=0;i<5;i++){
  await go(i);assert.equal(await active.locator('.a-hide:visible').count(),0);
  await page.screenshot({path:path.join(out,`p${i+1}-initial.png`)});
  await reveal();
  const metrics=await active.locator('.obj').evaluateAll(els=>els.map(e=>({x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight,font:parseFloat(getComputedStyle(e).fontSize)})));
  for(const box of metrics){assert(box.x+box.w<=896);assert(box.y+box.h<=990);assert(box.font>=36);}
  for(let j=1;j<metrics.length;j++)assert(metrics[j].y>=metrics[j-1].y+metrics[j-1].h-1,'text blocks do not overlap');
  await page.screenshot({path:path.join(out,`p${i+1}.png`)});
  if(i===0){
   assert.equal(await active.locator('.tb.on').innerText(),'交流挡');
   const ac=await active.locator('path.ac-curve').getAttribute('d');await active.locator('.tb[data-tab=battery]').click();
   const dc=await active.locator('path.ac-curve').getAttribute('d');assert.notEqual(ac,dc);
   await set(100);await active.locator('.sbtn[data-d="1"]').click();assert.equal(await slider.inputValue(),'100');
  }else{
   for(const angle of [0,45,90,135,180,225,270,315,360]){
    await set(angle);const sign=Number(await host.getAttribute('data-current-sign'));
    assert.equal(sign,angle%180===0?0:angle<180?1:-1);
    const labels=await active.locator('svg.circ text').evaluateAll(els=>els.filter(e=>e.getClientRects().length).map(e=>{const r=e.getBBox();return {text:e.textContent,x:r.x,y:r.y,w:r.width,h:r.height};}));
    const height=Number((await active.locator('svg.circ').getAttribute('viewBox')).split(' ')[3]);
    for(const r of labels){assert(r.x>=0&&r.y>=0&&r.x+r.w<=960&&r.y+r.h<=height+1,`page ${i+1} angle ${angle}: clipped label ${JSON.stringify(r)}`);}
    for(let a=0;a<labels.length;a++)for(let b=a+1;b<labels.length;b++){
     const A=labels[a],B=labels[b];if(Math.min(A.x+A.w,B.x+B.w)-Math.max(A.x,B.x)>2&&Math.min(A.y+A.h,B.y+B.h)-Math.max(A.y,B.y)>2)collisions.push({page:i+1,angle,a:A.text,b:B.text});
    }
    if(i>=2&&[0,90,180,270].includes(angle))await page.screenshot({path:path.join(out,`p${i+1}-${angle}.png`)});
   }
   await set(360);await active.locator('.sbtn[data-d="1"]').click();assert.equal(await slider.inputValue(),'360');
   await set(0);await active.locator('.sbtn[data-d="-1"]').click();assert.equal(await slider.inputValue(),'0');
  }
  await active.locator('.bX[data-k=reset]').click();assert.equal(Number(await slider.inputValue()),i>=2&&i!==3?45:0);
  await active.locator('.bSweep').click();await page.waitForTimeout(250);assert(Number(await slider.inputValue())>0);
  await active.locator('.bSweep').click();const paused=await slider.inputValue();await page.waitForTimeout(120);assert.equal(await slider.inputValue(),paused);
  if(i>=2){
   const svg=active.locator('svg.circ'),before=await svg.innerHTML(),r=await svg.boundingBox();
   await page.mouse.move(r.x+r.width*.5,r.y+r.height*.5);await page.mouse.down();await page.mouse.move(r.x+r.width*.5+75,r.y+r.height*.5+40,{steps:6});await page.mouse.up();
   assert.notEqual(await svg.innerHTML(),before,'view drag changes projection');
   await active.locator('.bX[data-k=reset]').click();
   const fields=await svg.locator('.field-line').evaluateAll(els=>els.map(e=>({y:e.dataset.y,z:e.dataset.z,d:e.firstChild.getAttribute('d')})));
   assert.equal(new Set(fields.map(f=>f.y)).size,4);assert(fields.every(f=>f.z==='-36'));
  }
 }
 await go(3);for(let i=0;i<4;i++){await active.locator('.tb').nth(i).click();assert.equal(Number(await slider.inputValue()),i*90);}
 await active.locator('.bTags').click();assert(await active.locator('.ac-state').innerText());
 await go(4);assert.equal(await active.locator('.ac-curve').count(),0,'curve hidden before derivation');
 await reveal();assert.equal(await active.locator('.ac-curve').count(),1);
 await active.locator('.tb[data-tab=i]').click();assert.match(await active.locator('.ac-plot').innerHTML(),/>i<\/text>/);
 await active.locator('.bSweep').click();await go(0);const value=await page.locator('[data-lab=sinusoid] input[type=range]').inputValue();await page.waitForTimeout(180);assert.equal(await page.locator('[data-lab=sinusoid] input[type=range]').inputValue(),value,'leaving slide stops rotation');
 // The reference courseware's optional current animation remains available.
 await go(2);await reveal();await page.locator('#bMore').click();await page.locator('#tFlow').click();await page.locator('#bMore').click();
 await page.waitForTimeout(100);const particle=active.locator('.ac-particle').first();assert(await particle.isVisible());
 const before=await particle.getAttribute('cx');await page.waitForTimeout(150);assert.notEqual(await particle.getAttribute('cx'),before);
 await page.locator('#bMore').click();await page.locator('#tFlow').click();await page.locator('#bMore').click();assert.equal(await particle.isVisible(),false);
 // Shared control geometry is unchanged from c3.13.
 const controls=await active.evaluate(sl=>{const btn=sl.querySelector('.sbtn'),tab=sl.querySelector('.tg2');return {minus:[btn.offsetWidth,btn.offsetHeight],toggle:[tab.offsetHeight,parseFloat(getComputedStyle(tab).fontSize)]};});
 assert.deepEqual(controls,{minus:[58,58],toggle:[46,24]});
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('LABEL COLLISIONS',JSON.stringify(collisions));
 assert.deepEqual(collisions,[],'teaching labels do not overlap at cardinal and intermediate angles');
 await browser.close();console.log('PASS AC browser: teaching reveals, controls, reset, pause, directions, projections, layout, labels and offline resources');
})().catch(e=>{console.error(e);process.exit(1);});
