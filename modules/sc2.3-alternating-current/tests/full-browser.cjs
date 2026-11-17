// Offline HTTP fixture: managed Chromium blocks file://. This does not verify double-click launch.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),out=path.join(root,'test-results/ac-full');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const html=fs.readFileSync(path.join(root,'dist/sc2.3-alternating-current.html'),'utf8');
 const preview=fs.readFileSync(path.join(__dirname,'../交变电流课件_前5页_v1.0.html'),'utf8');
 const sections=s=>[...s.matchAll(/<section class="slide"[\s\S]*?<\/section>/g)].map(m=>m[0]);
 assert.deepEqual(sections(html).slice(0,5),sections(preview),'approved five pages remain unchanged');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1920,height:1080},colorScheme:'light'});
 await context.setOffline(true);await context.route('http://ac-full.local/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
 const page=await context.newPage(),errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url()!=='http://ac-full.local/')requests.push(r.url());});
 await page.goto('http://ac-full.local/');
 const active=page.locator('#slides>.slide.active'),slider=active.locator('input[type=range]'),lab=active.locator('.lab');
 async function go(i){await page.locator('#bMore').click();await page.locator('#tToc').click();await page.locator(`#toc [data-i="${i-1}"]`).click();}
 async function set(v){await slider.evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},v);}
 async function reveal(){for(let j=0,n=await page.locator('#dots .dot').count();j<n;j++)await page.locator('#bNext').click();await page.waitForTimeout(320);}
 async function data(key){return Number(await lab.getAttribute('data-'+key));}
 async function labels(){
  const issues=await active.evaluate(sl=>{
   const bad=[],svg=sl.querySelector('svg.circ'),h=svg.viewBox.baseVal.height;
   const ts=[...svg.querySelectorAll('text')].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>{const r=e.getBBox();return {text:e.textContent,x:r.x,y:r.y,w:r.width,h:r.height};});
   for(const a of ts)if(a.x<0||a.y<0||a.x+a.w>960||a.y+a.h>h+1)bad.push(['bounds',a]);
   for(let a=0;a<ts.length;a++)for(let b=a+1;b<ts.length;b++){const A=ts[a],B=ts[b];if(Math.min(A.x+A.w,B.x+B.w)-Math.max(A.x,B.x)>3&&Math.min(A.y+A.h,B.y+B.h)-Math.max(A.y,B.y)>3)bad.push(['overlap',A.text,B.text]);}
   return bad;
  });assert.deepEqual(issues,[],await active.getAttribute('data-title'));
 }
 assert.equal(await page.locator('#slides>.slide').count(),36);
 for(let i=6;i<=36;i++){
  await go(i);assert.equal(await active.locator('.ac-answer:visible').count(),0,'answers hidden before reveal');await reveal();
  const objs=await active.locator('.obj').evaluateAll(es=>es.map(e=>({x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight,font:parseFloat(getComputedStyle(e).fontSize)})));
  for(let j=0;j<objs.length;j++){const a=objs[j];assert(a.x+a.w<=896&&a.y+a.h<=990&&a.font>=36,`page ${i} body bounds`);if(j)assert(objs[j-1].y+objs[j-1].h<=a.y+1,`page ${i} body overlap`);}
  await labels();await page.screenshot({path:path.join(out,`p${i}.png`)});
  if(await slider.count()){
   const min=Number(await slider.getAttribute('min')),max=Number(await slider.getAttribute('max')),initial=await slider.inputValue();
   for(const v of [min,(min+max)/2,max]){await set(v);await labels();}
   await active.locator('.sbtn[data-d="1"]').click();assert.equal(Number(await slider.inputValue()),max);
   await set(min);await active.locator('.sbtn[data-d="-1"]').click();assert.equal(Number(await slider.inputValue()),min);
   await active.locator('.bX[data-k=reset]').click();assert.equal(await slider.inputValue(),initial);
   if(await active.locator('.bSweep').count()){
    if(i===17||i===18)await active.locator('[data-tab=ac]').click();
    const before=await active.locator('svg.circ').innerHTML();await active.locator('.bSweep').click();await page.waitForTimeout(200);assert.notEqual(await active.locator('svg.circ').innerHTML(),before);
    await active.locator('.bSweep').click();const paused=await slider.inputValue();await page.waitForTimeout(100);assert.equal(await slider.inputValue(),paused);
    await active.locator('.bX[data-k=reset]').click();
   }
  }
  for(const tab of await active.locator('.tb').all()){await tab.click();await labels();}
 }
 // Waveform, heating and RMS examples are grounded in the book's values.
 await go(6);const sine=await active.locator('svg').innerHTML();await active.locator('[data-tab=triangle]').click();assert.notEqual(await active.locator('svg').innerHTML(),sine);
 await go(11);await set(1);assert.equal(await active.locator('svg text').filter({hasText:/^2.8 J$/}).count(),2);
 await go(12);await set(1);assert.equal(await active.locator('svg text').filter({hasText:/^2 J$/}).count(),2);
 await go(14);await reveal();assert.match(await active.locator('svg').textContent(),/12.7/);
 // Generator geometry and labels at intermediate angles in both machine types.
 await go(7);await reveal();for(const tab of ['armature','field']){await active.locator(`[data-tab=${tab}]`).click();for(let a=0;a<=360;a+=15){await set(a);await labels();}}
 // The formula drawer changes amplitude and period, and both resets restore defaults.
 await go(15);await reveal();await active.locator('.bParam').click();
 const frequency=active.locator('.prow[data-k=f]');await frequency.locator('[data-d="1"]').click();assert.equal(await frequency.locator('.pv').textContent(),'55');assert.match(await active.locator('svg').textContent(),/55 Hz/);
 for(let i=0;i<20;i++)await frequency.locator('[data-d="1"]').click();assert.equal(await frequency.locator('.pv').textContent(),'100');
 await active.locator('.pClose').click();await active.locator('[data-k=reset]').click();assert.match(await active.locator('svg').textContent(),/50 Hz/);
 // L/C comparisons: DC behavior and opposite responses to frequency.
 for(const [p,increases] of [[17,false],[18,true]]){
  await go(p);const lamp=()=>active.locator('svg circle[fill-opacity]');await active.locator('[data-tab=dc]').click();const dc=Number(await lamp().getAttribute('fill-opacity'));
  await active.locator('[data-tab=ac]').click();await set(10);const low=Number(await lamp().getAttribute('fill-opacity'));await set(100);const high=Number(await lamp().getAttribute('fill-opacity'));
  assert(increases?high>low:high<low);assert(increases?dc<low:dc>low);
 }
 // Transformer experiment readings stay within the textbook's low-voltage range.
 for(const p of [20,21]){
  await go(p);for(const n of p===20?[200,600,1000]:[400,600,1200]){await set(n);const u=await data('u2');assert(u<=12);assert(Math.abs(u-(p===20?n/100:3600/n))<1e-9);await active.locator('[data-k=record]').click();}
  assert.equal(await active.locator('svg text[y="742"]').count(),3,'three recorded rows');await labels();
  await active.locator('[data-k=reset]').click();assert.equal(await active.locator('svg text[y="638"]').count(),0);
 }
 await go(23);await set(20);assert.equal(await data('i1'),6);await set(100);assert.equal(await data('i1'),1.2);
 await go(25);await set(100);const i0=await data('load-current'),u0=await data('user-voltage');await set(20);assert(await data('load-current')>i0);assert(await data('user-voltage')<u0);
 await go(27);await set(100);assert.equal(await data('loss'),1000);
 await go(28);await active.locator('[data-tab=half-r]').click();assert.equal(await data('ratio'),.5);await active.locator('[data-tab=half-i]').click();assert.equal(await data('ratio'),.25);
 await go(29);await active.locator('[data-tab=low]').click();const low=await data('current');await active.locator('[data-tab=high]').click();assert(Math.abs(low/(await data('current'))-1000)<1e-9);
 await go(30);await active.locator('[data-tab=low]').click();const drop=await data('drop');await active.locator('[data-tab=high]').click();assert(Math.abs(drop/(await data('drop'))-10)<1e-9);
 // Leaving a running extension stops its animation.
 await go(7);await active.locator('[data-k=reset]').click();await active.locator('.bSweep').click();await go(8);
 const old=page.locator('#slides>.slide[data-sid=machines] input');const stopped=await old.inputValue();await page.waitForTimeout(180);assert.equal(await old.inputValue(),stopped);
 // Nine full-size thumbnail rows fit the navigation at the main teaching resolution.
 await page.locator('#bThumbs').click();const count=await page.locator('#thumbs').evaluate(e=>{e.scrollTop=0;const r=e.getBoundingClientRect();return [...e.querySelectorAll('.ti')].filter(t=>{const b=t.getBoundingClientRect();return b.top>=r.top&&b.bottom<=r.bottom;}).length;});assert.equal(count,9);await page.locator('#bThumbs').click();
 await go(35);await reveal();await page.locator('#bMore').click();await page.locator('#tTheme').click();await page.locator('#bMore').click();await page.screenshot({path:path.join(out,'dark.png')});
 await page.setViewportSize({width:1280,height:720});await page.screenshot({path:path.join(out,'1280.png')});
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);await browser.close();
 console.log('PASS full AC: 36 pages; approved preview preserved; controls, experiments, bounds, heating, transformer, transmission, dark theme, offline resources and nine thumbnails');
})().catch(e=>{console.error(e);process.exit(1);});
