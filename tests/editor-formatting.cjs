'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {manifests}=require('../scripts/build.cjs');
const documents=new Map(),protocol=process.env.COURSEWARE_PROTOCOL||'file';
function url(file){if(protocol==='file')return pathToFileURL(file).href;const value='http://courseware.invalid/'+encodeURIComponent(file);documents.set(value,file);return value;}
async function contextFor(browser){
 const context=await browser.newContext({viewport:{width:1920,height:1080},acceptDownloads:true});
 await context.setOffline(true);await context.addInitScript(()=>{window.showSaveFilePicker=undefined;});
 if(protocol==='http')await context.route('http://courseware.invalid/**',route=>route.fulfill({contentType:'text/html;charset=utf-8',body:fs.readFileSync(documents.get(route.request().url()))}));
 context.on('page',page=>page.on('dialog',dialog=>dialog.accept()));return context;
}
async function command(page,name){
 const button=page.locator('#ribbon [data-c="'+name+'"]');
 if(!await button.isVisible())await page.locator('#rMore1').click();
 await button.click();
}
// Exercise the browser's editing path and measure unscaled layout pixels.
async function checkLeadingEnter(page){
 await command(page,'text');
 const root=page.locator('.slide.active .obj.editing > .txt');
 for(const html of ['首行测试','<p>首行测试</p>','<h2 class="title">首行测试</h2>','<div class="card key"><b>首行测试</b></div>']){
  const original=await root.evaluate((t,html)=>{
   t.innerHTML=html;
   const text=document.createTreeWalker(t,NodeFilter.SHOW_TEXT).nextNode();
   getSelection().collapse(text,0);
   return {height:t.offsetHeight,line:parseFloat(getComputedStyle(text.parentElement).lineHeight)};
  },html);
  for(let i=1;i<=2;i++){
   await page.keyboard.press('Enter');
   const height=await root.evaluate(t=>t.offsetHeight);
   assert(Math.abs(height-original.height-i*original.line)<=1,html+' must grow by one line per Enter');
  }
  await page.keyboard.press('Backspace');
  assert.equal(await root.locator('br').count(),1);
  await page.keyboard.insertText('新');
  assert.equal(await root.textContent(),'新首行测试');
  assert.equal(await root.evaluate(t=>t.innerText),'\n新首行测试');
 }
 await page.keyboard.press('Escape');
 await page.keyboard.press('Delete');
}
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
 const output=fs.mkdtempSync(path.join(os.tmpdir(),'kejian-formatting-'));
 try{for(const manifest of manifests()){
  const context=await contextFor(browser),page=await context.newPage(),errors=[],requests=[];
  page.on('pageerror',error=>errors.push(error.message));page.on('request',request=>{if(/^https?:/.test(request.url())&&!documents.has(request.url()))requests.push(request.url());});
  try{
   await page.goto(url(path.resolve('dist',manifest.id+'.html')));await page.locator('#bEdit').click();
   if(manifest.id==='c3.13-electromagnetism'){
    await command(page,'pgNext');
    for(const viewport of [{width:1920,height:1080},{width:1280,height:720}]){
     await page.setViewportSize(viewport);await page.locator('.slide.active .item > div').first().click();
     assert.match(await page.locator('#rSize').textContent(),/^40/,'Page 2 body reads 40px, not the 30px number, at '+viewport.width);
    }
    await page.locator('.slide.active .obj.editing .txt').evaluate(root=>{const range=document.createRange();range.selectNodeContents(root);getSelection().removeAllRanges();getSelection().addRange(range);});
    await page.waitForFunction(()=>document.querySelector('#rSize').textContent.startsWith('40'));
    await page.setViewportSize({width:1920,height:1080});await command(page,'pgPrev');
   }
   const count=await page.locator('#slides > .slide').count();let checked=0;
   for(let i=0;i<count;i++){
    // Select real numbered body objects on every page using the editor pointer path.
    const failures=await page.locator('.slide.active .obj').evaluateAll(objects=>{
     const failures=[];let checked=0;
     for(const object of objects){
      if(!object.querySelector('.no'))continue;
      const walker=document.createTreeWalker(object.querySelector('.txt'),NodeFilter.SHOW_TEXT);let body;
      while(body=walker.nextNode()){if(body.textContent.trim()&&!body.parentElement.closest('.no'))break;}
      if(!body)continue;
      const rect=body.parentElement.getBoundingClientRect(),init={bubbles:true,button:0,pointerId:42,clientX:rect.x+3,clientY:rect.y+3};
      body.parentElement.dispatchEvent(new PointerEvent('pointerdown',init));window.dispatchEvent(new PointerEvent('pointerup',init));
      const actual=parseInt(document.querySelector('#rSize').textContent),expected=Math.round(parseFloat(getComputedStyle(body.parentElement).fontSize));
      checked++;if(actual!==expected)failures.push({text:body.textContent,actual,expected});
     }
     return {checked,failures};
    });
    assert.deepEqual(failures.failures,[],manifest.id+' page '+(i+1));checked+=failures.checked;
    if(i<count-1)await command(page,'pgNext');
   }
   // Alternating-current lessons have no numbered body objects in the editor layer.
   if(manifest.id!=='sc2.3-alternating-current')assert(checked>0);
   await checkLeadingEnter(page);
   await command(page,'text');await page.keyboard.insertText('字号回归');await page.keyboard.press('Escape');
   const object=page.locator('.slide.active .obj').filter({hasText:'字号回归'});
   // Leading whitespace and element-boundary selections must read styled content.
   await object.locator('.txt').evaluate(root=>{root.innerHTML='\n  <span style="font-size:34px">字号回归</span>';});
   await object.dblclick();
   await object.locator('.txt').evaluate(root=>{const range=document.createRange();range.setStart(root,0);range.collapse(true);getSelection().removeAllRanges();getSelection().addRange(range);});
   await page.waitForFunction(()=>document.querySelector('#rSize').textContent.startsWith('34'));
   await page.keyboard.press('Escape');assert.match(await page.locator('#rSize').textContent(),/^34/);
   await command(page,'sizeMenu');
   const sizes=await page.locator('#pop [data-p="size"]').evaluateAll(buttons=>buttons.map(b=>+b.dataset.v));
   assert.deepEqual(sizes,[32,34,36,38,40,44,48,54,60,72,96]);
   await page.locator('#pop [data-p="size"][data-v="36"]').click();
   // The first node is whitespace; inspect the actual content instead.
   const contentSize=()=>object.locator('.txt span').last().evaluate(el=>getComputedStyle(el).fontSize);
   assert.equal(await contentSize(),'36px');assert.match(await page.locator('#rSize').textContent(),/^36/);
   await command(page,'fsDn');assert.equal(await contentSize(),'34px');await command(page,'fsDn');assert.equal(await contentSize(),'32px');
   await command(page,'fsUp');assert.equal(await contentSize(),'34px');await command(page,'fsUp');assert.equal(await contentSize(),'36px');
   await page.locator('#ribbon').evaluate(el=>{el.style.width='1200px';});await page.waitForTimeout(80);
   for(const [name,label,alignment] of [['alL','左齐','left'],['alC','居中','center'],['alR','右齐','right'],['clear','清除格式',null]]){
    const button=page.locator('#ribbon [data-c="'+name+'"]');
    assert.equal(await button.locator('svg').count(),1);assert.equal((await button.textContent()).trim(),'');assert.equal(await button.getAttribute('aria-label'),label);
    if(!await button.isVisible())await page.locator('#rMore1').click();
    await button.hover();assert.equal(await page.locator('#rTip:visible').textContent(),label);
    const tip=await page.locator('#rTip').boundingBox();assert(tip.x>=0&&tip.x+tip.width<=1920&&tip.y+tip.height<=1080);
    await button.focus();await page.mouse.move(0,300);assert.equal(await page.locator('#rTip:visible').textContent(),label,'Focus preserves tooltip');
    await page.keyboard.press('Enter');
    if(alignment)assert.equal(await object.locator('.txt').evaluate(el=>getComputedStyle(el).textAlign),alignment);
   }
   await page.locator('#ribbon').evaluate(el=>{el.style.width='';});await page.waitForTimeout(80);
   // Formatting actions must still work after changing their visual controls.
   assert.equal(await object.locator('.txt').evaluate(el=>el.style.textAlign),'');
   await command(page,'sizeMenu');await page.locator('#pop [data-p="size"][data-v="32"]').click();
   assert.match(await page.locator('#rSize').textContent(),/^32/);
   assert.equal(await page.locator('button[aria-label="行距"] svg').count(),1);
   await command(page,'spacingMenu');await page.locator('#pop [data-p=spacing][data-v="1.75"]').click();
   const lineRatio=el=>parseFloat(getComputedStyle(el).lineHeight)/parseFloat(getComputedStyle(el).fontSize);
   assert.equal(await object.locator('.txt').evaluate(lineRatio),1.75);
   await command(page,'undo');assert.notEqual(await object.locator('.txt').evaluate(lineRatio),1.75);
   await command(page,'redo');
   await object.dblclick();
   await page.keyboard.press('Control+Home');
   const beforeBreak=await object.evaluate(o=>o.offsetHeight);
   await page.keyboard.press('Enter');
   // The 32px span may be larger than its editing host. A normal line uses
   // the taller of the inline text and the parent's line box.
   const lineHeight=await object.locator('.txt').evaluate(t=>Math.max(parseFloat(getComputedStyle(t).lineHeight),parseFloat(getComputedStyle(t.querySelector('span')).lineHeight)));
   assert(Math.abs(await object.evaluate(o=>o.offsetHeight)-beforeBreak-lineHeight)<=1);
   await page.keyboard.press('Escape');
   await command(page,'undo');
   assert.equal(await object.evaluate(o=>o.offsetHeight),beforeBreak);
   await command(page,'redo');
   assert.equal(await object.locator('br').count(),1);
   const download=page.waitForEvent('download');await command(page,'save');const saved=path.join(output,manifest.id+'.html');await(await download).saveAs(saved);
   const fresh=await contextFor(browser),copy=await fresh.newPage();await copy.goto(url(saved));await copy.locator('#bEdit').click();
   for(let i=1;i<count;i++)await command(copy,'pgNext');
   const restored=copy.locator('.slide.active .obj').filter({hasText:'字号回归'});await restored.click();assert.match(await copy.locator('#rSize').textContent(),/^32/);
   assert.equal(await restored.locator('.txt').evaluate(lineRatio),1.75);
   assert.equal(await restored.locator('br').count(),1);
   assert(Math.abs(await restored.evaluate(o=>o.offsetHeight)-beforeBreak-lineHeight)<=1);
   await command(copy,'sizeMenu');await copy.locator('#pop [data-p="size"][data-v="34"]').click();
   const secondDownload=copy.waitForEvent('download');await command(copy,'save');const savedAgain=path.join(output,manifest.id+'-again.html');await(await secondDownload).saveAs(savedAgain);
   const second=await contextFor(browser),reopened=await second.newPage();await reopened.goto(url(savedAgain));await reopened.locator('#bEdit').click();
   for(let i=1;i<count;i++)await command(reopened,'pgNext');
   await reopened.locator('.slide.active .obj').filter({hasText:'字号回归'}).click();assert.match(await reopened.locator('#rSize').textContent(),/^34/);
   await second.close();await fresh.close();assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
   console.log('PASS '+manifest.id+': '+count+' pages, '+checked+' numbered objects; font sizes, leading Enter, SVG/hover/focus actions, save/reopen/edit/save');
  }finally{await context.close();}
 }}finally{await browser.close();}
 console.log('Formatting artifacts: '+output);
})().catch(error=>{console.error(error);process.exitCode=1;});
