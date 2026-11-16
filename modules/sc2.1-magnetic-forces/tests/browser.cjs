'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const os=require('node:os');const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=path.resolve(__dirname,'../../../dist/sc2.1-magnetic-forces.html');
const fallback=process.env.COURSEWARE_PROTOCOL==='http';
const url=fallback?'http://magnetic-courseware.invalid/':pathToFileURL(file).href;
const output=process.env.MAGNETIC_ARTIFACTS||fs.mkdtempSync(path.join(os.tmpdir(),'magnetic-courseware-'));
async function goto(page,sid){await page.locator('#bMore').click();await page.locator('#tToc').click();const i=await page.locator('#slides>.slide').evaluateAll((ss,sid)=>ss.findIndex(s=>s.dataset.sid===sid),sid);await page.locator(`#toc [data-i="${i}"]`).click();}
async function set(page,key,val){await page.locator(`.slide.active .lab [data-k="${key}"]`).evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));},val);}
async function content(page){return page.locator('.slide.active .result').innerText();}
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const context=await browser.newContext({viewport:{width:1920,height:1080},colorScheme:'light'});await context.setOffline(true);
 if(fallback)await context.route(url,r=>r.fulfill({contentType:'text/html',body:fs.readFileSync(file)}));
 const page=await context.newPage();const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&r.url()!==url)external.push(r.url());});
 await page.goto(url);await page.locator('.slide.active').waitFor();
 const sids=await page.locator('#slides>.slide').evaluateAll(ss=>ss.map(s=>s.dataset.sid));assert.equal(sids.length,46);
 const layouts=[];
 for(const sid of sids){await goto(page,sid);const steps=await page.locator('#dots .dot').count();for(let n=0;n<steps;n++)await page.keyboard.press('ArrowRight');await page.waitForTimeout(480);
 const issues=await page.locator('.slide.active').evaluate(s=>{
  const bad=[],bounds=s.getBoundingClientRect(),scale=bounds.width/1920,objects=[...s.querySelectorAll('.obj')];
  for(const o of objects){const r=o.getBoundingClientRect();if(r.left<bounds.left-1||r.right>bounds.right+1||r.bottom>bounds.bottom-12*scale)bad.push('object bounds '+o.dataset.id);if(o.scrollWidth>o.clientWidth+2)bad.push('text overflow '+o.dataset.id);}
  for(let i=0;i<objects.length;i++)for(let j=i+1;j<objects.length;j++){const a=objects[i].getBoundingClientRect(),b=objects[j].getBoundingClientRect();if(a.left<b.right-3&&b.left<a.right-3&&a.top<b.bottom-3&&b.top<a.bottom-3)bad.push('overlap '+objects[i].dataset.id+' '+objects[j].dataset.id);}
  for(const e of s.querySelectorAll('.obj .txt *')){if(e.closest('sub,sup'))continue;if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<38)bad.push('small teaching text '+e.textContent);}
  const host=s.querySelector('.lab');if(host&&host.scrollHeight>host.clientHeight+2)bad.push('lab overflow '+host.scrollHeight);if(host&&host.scrollWidth>host.clientWidth+2)bad.push('lab horizontal overflow '+host.scrollWidth);
  const interaction=s.querySelector('.interaction');if(interaction){const r=interaction.getBoundingClientRect();for(const el of interaction.querySelectorAll('.lab,.controls,.slider,.slider>*')){const c=el.getBoundingClientRect();if(c.left<r.left-1||c.right>r.right+1)bad.push('interaction horizontal overflow '+el.className);}}
  // Conditions and legends have a different reading role from the measured quantity.
  for(const el of s.querySelectorAll('.lab .result,.lab .lab-note,.lab .slider>span,.lab .slider>strong,.shared-inquiry .rel,.shared-inquiry .nm,.shared-inquiry .num')){const minimum=el.closest('[data-role=secondary]')?30:38;if(parseFloat(getComputedStyle(el).fontSize)<minimum)bad.push('small '+(minimum===38?'teaching readout ':'secondary text ')+el.className);}
  for(const t of s.querySelectorAll('.scene text')){const r=t.getBoundingClientRect(),v=t.ownerSVGElement.getBoundingClientRect();if(r.left<v.left-1||r.top<v.top-1||r.right>v.right+1||r.bottom>v.bottom+1)bad.push('svg label out of bounds '+t.textContent);}
  return bad;
 });layouts.push({sid,issues});
 if(['amp-size','radius','mass-formula','cyclotron','summary'].includes(sid))await page.screenshot({path:path.join(output,sid+'.png')});
 }
 fs.writeFileSync(path.join(output,'layout.json'),JSON.stringify(layouts,null,2));assert.deepEqual(layouts.filter(x=>x.issues.length),[],'all page bounds / font sizes / object overlaps');
 // All ranges and dropdowns: explore endpoints and an interior value. Inputs must remain local.
 const labSids=await page.locator('#slides>.slide').evaluateAll(ss=>ss.filter(s=>s.querySelector('.lab')).map(s=>s.dataset.sid));
 for(const sid of labSids){await goto(page,sid);const input=page.locator('.slide.active .lab input[type=range]');for(let j=0;j<await input.count();j++){const {min,max}=await input.nth(j).evaluate(e=>({min:+e.min,max:+e.max}));for(const v of [min,(min+max)/2,max]){await input.nth(j).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},v);assert(!/NaN|Infinity/.test(await page.locator('.slide.active .lab').innerHTML()),sid+' finite UI');}}
 const sels=page.locator('.slide.active .lab select');for(let j=0;j<await sels.count();j++){const vals=await sels.nth(j).locator('option').evaluateAll(es=>es.map(e=>e.value));for(const val of vals)await sels.nth(j).selectOption(val);}
 }
 await goto(page,'amp-size');const panel=page.locator('.slide.active .shared-inquiry');await panel.locator('input').evaluate(e=>{e.value=90;e.dispatchEvent(new Event('input',{bubbles:true}));});await panel.locator('.sbtn[data-d="-1"]').click();assert.equal(await panel.locator('input').inputValue(),'89');await panel.locator('.bParam').click();await panel.locator('.prow[data-k=B] .pb[data-d="1"]').click();await panel.locator('.pReset').click();assert.equal(await panel.locator('.prow[data-k=B] .pv').innerText(),'0.5');await panel.locator('.pClose').click();await panel.locator('[data-tab=graph]').click();assert(await panel.locator('svg.plot path.cv').count());await panel.locator('[data-tab=table]').click();await panel.locator('.bTags').click();assert.match(await panel.locator('.rel').innerText(),/sin/);await panel.locator('.hb').click();await panel.locator('.all').click();
 assert.equal(await panel.locator('.lab').evaluate(e=>e.scrollWidth<=e.clientWidth+2),true,'revealed table fits');
 const wirePoint=await panel.locator('.circ .el path').first().evaluate(e=>{const p=e.getPointAtLength(e.getTotalLength()/2),q=new DOMPoint(p.x,p.y).matrixTransform(e.getScreenCTM());return{x:q.x,y:q.y};});await page.mouse.click(wirePoint.x,wirePoint.y);assert(await panel.locator('tr.focus').count(),'clicking the conductor highlights data');
 await panel.locator('.bSweep').click();const sweepBefore=await panel.locator('input').inputValue();await page.waitForTimeout(300);assert.notEqual(await panel.locator('input').inputValue(),sweepBefore,'continuous change advances');await panel.locator('.sbtn[data-d="-1"]').click();assert.match(await panel.locator('.bSweep').innerText(),/连续变化/);
 for(const [value,dir] of [[0,-1],[180,1]]){await panel.locator('input').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},value);await panel.locator('.sbtn[data-d="'+dir+'"]').click();assert.equal(+await panel.locator('input').inputValue(),value,'shared nudge clamps at boundary');}
 await goto(page,'perpendicular');await page.locator('.slide.active .bTags').click();assert.equal(await page.locator('.slide.active .lab').evaluate(e=>e.scrollWidth<=e.clientWidth+2),true,'observation tag fits');
 await goto(page,'decompose');for(const [value,dir] of [[0,-1],[90,1]]){await set(page,'theta',value);await page.locator('.slide.active [data-nudge=theta][data-d="'+dir+'"]').click();assert.equal(+await page.locator('.slide.active input').inputValue(),value,'custom nudge clamps at boundary');}

 await goto(page,'rod-observe');await page.locator('.slide.active [data-action=reset]').click();assert.match(await content(page),/先预测/);await page.locator('.slide.active [data-action=energize]').click();await page.locator('.slide.active [data-action=reveal]').click();assert.match(await content(page),/向上/);await set(page,'sign',-1);assert.match(await content(page),/向下/);await page.locator('.slide.active [data-action=reset]').click();assert.match(await content(page),/先预测/);
 await goto(page,'beam-discovery');await page.locator('.slide.active [data-action=reset]').click();assert.equal(await page.locator('.slide.active input').inputValue(),'0');await page.locator('.slide.active [data-nudge=B][data-d="1"]').click();assert.equal(await page.locator('.slide.active input').inputValue(),'0.5');await page.locator('.slide.active [data-action=reveal]').click();assert(!/半径|r =/.test(await content(page)),'discovery must not preteach radius');
 await page.locator('.slide.active [data-action=play]').click();await set(page,'B',1);assert.equal(await page.locator('.slide.active [data-action=play]').getAttribute('aria-pressed'),'false','manual adjustment pauses playback');
 await goto(page,'amp-direction');await set(page,'B',1);await set(page,'sign',1);assert.match(await content(page),/向上/);await set(page,'sign',-1);assert.match(await content(page),/向下/);await set(page,'B',-1);assert.match(await content(page),/向上/);
 await goto(page,'lorentz-direction');await set(page,'B',1);await set(page,'sign',-1);assert.match(await content(page),/向下/);
 await goto(page,'beam');await set(page,'B',0);await page.locator('.slide.active [data-action=play]').click();const beamBefore=await page.locator('.slide.active svg').innerHTML();await page.waitForTimeout(300);assert.notEqual(await page.locator('.slide.active svg').innerHTML(),beamBefore,'zero-field electron still moves');
 await goto(page,'selector');await set(page,'v',3);await set(page,'sign',1);assert.match(await content(page),/不偏转/);await set(page,'sign',-1);assert.match(await content(page),/不偏转/);await set(page,'v',5);assert.match(await content(page),/向下/);
 await goto(page,'radius');await set(page,'B',.2);await set(page,'v',2);const before=await page.locator('.slide.active [data-reading=radius]').innerText();await set(page,'v',4);const after=await page.locator('.slide.active [data-reading=radius]').innerText();assert.equal(before,'1.04');assert.equal(after,'2.09');assert.match(await content(page),/cm/);
 await page.locator('.slide.active [data-action=play]').click();const one=await page.locator('.slide.active svg').innerHTML();await page.waitForTimeout(300);assert.notEqual(await page.locator('.slide.active svg').innerHTML(),one);await goto(page,'period');assert.equal(await page.locator('[data-sid=radius] [data-action=play]').getAttribute('aria-pressed'),'false');
 // Period independence belongs to the period page; the radius prototype presents only r.
 await set(page,'B',.2);await set(page,'v',2);const slowPeriod=(await content(page)).split('\n')[1];await set(page,'v',4);const fastPeriod=(await content(page)).split('\n')[1];assert(slowPeriod&&/T/.test(slowPeriod),'period page exposes T');assert.equal(slowPeriod,fastPeriod,'period is independent of speed');
 await goto(page,'quadrant-q');await page.locator('.slide.active [data-action=construction]').click();assert.match(await content(page),/120°/);await page.waitForTimeout(480);await page.screenshot({path:path.join(output,'quadrant-construction.png')});
 await goto(page,'strip-q');await page.locator('.slide.active [data-action=construction]').click();assert.equal(await page.locator('.slide.active .result .fr').count(),1);await page.waitForTimeout(480);await page.screenshot({path:path.join(output,'strip-construction.png')});
 await goto(page,'cyclotron');await page.locator('.slide.active [data-action=reset]').click();for(let n=2;n<=12;n++)await page.locator('.slide.active [data-action=pass]').click();assert.match(await content(page),/12.0 keV/);await page.screenshot({path:path.join(output,'cyclotron-12.png')});await page.locator('.slide.active [data-action=reset]').click();assert.match(await content(page),/1.0 keV/);
 await goto(page,'mhd');await set(page,'build',100);assert.match(await content(page),/ℰ = Bdv/);
 await page.locator('#bThumbs').click();const full=await page.locator('#thumbs').evaluate(e=>{const r=e.getBoundingClientRect();return [...e.children].filter(t=>{const x=t.getBoundingClientRect();return x.top>=r.top&&x.bottom<=r.bottom;}).length;});assert.equal(full,11,'eleven complete thumbnails');await page.keyboard.press('Escape');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await browser.close();
 console.log('PASS: 46 layouts, ≥38px teaching text, all control boundaries, charge signs, playback, geometry, resets, 11 thumbnails, no external requests');console.log((fallback?'HTTP mock; file:// unverified. ':'file:// verified. ')+'Artifacts: '+output);
})().catch(e=>{console.error(e);process.exit(1);});
