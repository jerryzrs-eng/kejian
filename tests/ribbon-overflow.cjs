'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {manifests}=require('../scripts/build.cjs');
const documents=new Map(),protocol=process.env.COURSEWARE_PROTOCOL||'file';
function lessonURL(file){if(protocol==='file')return pathToFileURL(file).href;const url='http://courseware.invalid/'+encodeURIComponent(file);documents.set(url,file);return url;}
async function routeDocuments(context){await context.setOffline(true);if(protocol==='http')await context.route('http://courseware.invalid/**',route=>route.fulfill({contentType:'text/html;charset=utf-8',body:fs.readFileSync(documents.get(route.request().url()))}));}
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
 const output=fs.mkdtempSync(path.join(os.tmpdir(),'kejian-ribbon-'));
 try{for(const manifest of manifests()){
  const context=await browser.newContext({viewport:{width:1920,height:1080},acceptDownloads:true,hasTouch:true});
  await routeDocuments(context);await context.addInitScript(()=>{window.showSaveFilePicker=undefined;});
  const page=await context.newPage(),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!documents.has(r.url()))requests.push(r.url());});
  page.on('dialog',d=>d.accept());
  await page.goto(lessonURL(path.resolve('dist',manifest.id+'.html')));
  await page.locator('#bEdit').click();
  assert.deepEqual(await page.locator('#rColors [data-c="color"]').evaluateAll(buttons=>buttons.map(b=>b.title)),['黑（正文）','红']);
  for(const viewport of [{width:1920,height:1080},{width:1366,height:768},{width:1280,height:720},{width:960,height:540},{width:800,height:1280}]){
   await page.setViewportSize(viewport);
   for(const fontSize of [21,26,32]){
    await page.addStyleTag({content:`#ribbon button{font-size:${fontSize}px}`});
    // A real ribbon resize also covers embedding in a narrower editor container.
    await page.locator('#ribbon').evaluate(el=>{el.style.width='99.9%';});
    await page.waitForTimeout(80);
    assert(await page.locator('#ribbon .rrow').evaluateAll(rows=>rows.every(r=>r.scrollWidth<=r.clientWidth+1)),'No clipped controls '+manifest.id+' '+fontSize);
    const row=page.locator('#ribbon .rrow').nth(1),more=row.locator('.r-more');
    if(await more.isVisible()){
     await more.click();assert.equal(await more.getAttribute('aria-expanded'),'true');
     const bounds=await page.locator('#rOverflow').boundingBox();assert(bounds.x>=0&&bounds.x+bounds.width<=viewport.width+1&&bounds.y+bounds.height<=viewport.height+1);
     await page.keyboard.press('Escape');assert.equal(await more.getAttribute('aria-expanded'),'false');
    }
   }
  }
  await page.setViewportSize({width:1920,height:1080});
  await page.addStyleTag({content:'#ribbon button{font-size:21px}'});
  await page.locator('#ribbon').evaluate(el=>{el.style.width='1500px';});await page.waitForTimeout(80);
  await page.locator('#ribbon [data-c="text"]').click();await page.keyboard.insertText('更多菜单持久化验证');
  await page.locator('#ribbon').evaluate(el=>{el.style.width='1200px';});await page.waitForTimeout(80);
  await page.locator('.slide.active .obj.editing .txt').evaluate(el=>{const range=document.createRange();range.setStart(el.firstChild,0);range.setEnd(el.firstChild,2);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);});
  await page.locator('#rMore1').click();await page.locator('#rOverflow [data-c="sup"]').click();
  assert.equal(await page.locator('.slide.active .obj.editing sup').textContent(),'更多','Menu preserves the text selection');
  await page.keyboard.press('Escape');
  const more=page.locator('#rMore1');await more.focus();await page.keyboard.press('Enter');
  await page.locator('#rOverflow [data-c="dup"]').click();
  assert.equal(await page.locator('.slide.active .obj').filter({hasText:'更多菜单持久化验证'}).count(),2,'Duplicate works from overflow');
  await more.click();await page.locator('#rOverflow [data-c="del"]').click();
  assert.equal(await page.locator('.slide.active .obj').filter({hasText:'更多菜单持久化验证'}).count(),1,'Delete works from overflow');
  // No selection: the original disabled state must be respected in the menu.
  await page.keyboard.press('Escape');await more.click();assert(await page.locator('#rOverflow [data-c="del"]').isDisabled());await page.keyboard.press('Escape');
  await page.locator('#ribbon').evaluate(el=>{el.style.width='';});await page.waitForTimeout(80);
  await page.locator('#ribbon [data-c="text"]').click();await page.keyboard.insertText('颜色验证');await page.keyboard.press('Escape');
  await page.locator('#rColors [data-c="colorMenu"]').click();
  assert.equal(await page.locator('#pop [data-p="color"]').count(),6);
  assert.equal(await page.locator('#pop [data-p=color][title=紫]').count(),1);
  await page.locator('#pop [data-p="color"][title="蓝"]').click();
  assert(await page.locator('.slide.active .obj').filter({hasText:'颜色验证'}).locator('[style*="color: var(--dec)"]').count()>0,'Collapsed colors apply to selected text');
  await page.locator('#rColors [data-c="colorMenu"]').click();
  await page.locator('#pop [data-p="color"][title="白"]').click();
  const colorObject=page.locator('.slide.active .obj').filter({hasText:'颜色验证'});
  assert.equal(await colorObject.locator('[style*="color"]').last().evaluate(el=>getComputedStyle(el).color),'rgb(255, 255, 255)','White is applied to text');
  await page.locator('html').evaluate(el=>el.setAttribute('data-theme','dark'));
  assert.equal(await colorObject.locator('[style*="color"]').last().evaluate(el=>getComputedStyle(el).color),'rgb(255, 255, 255)','White stays white across themes');
  // A submenu must anchor to the visible More button, including touch activation.
  await page.locator('#ribbon').evaluate(el=>{el.style.width='900px';});await page.waitForTimeout(80);
  await page.locator('#rMore0').tap();await page.locator('#rOverflow [data-c="shapeMenu"]').tap();
  assert(await page.locator('#pop').isVisible());await page.locator('#pop [data-p="shape"][data-v="rect"]').tap();
  assert(await page.locator('.slide.active .obj[data-kind="rect"]').count()>0);
  await page.locator('#ribbon').evaluate(el=>{el.style.width='';});await page.waitForTimeout(80);
  // Save/reopen in a fresh context: no menu DOM or layout mutation is serialized.
  const download=page.waitForEvent('download');await page.locator('#ribbon [data-c="save"]').click();
  const saved=path.join(output,manifest.id+'.html');await (await download).saveAs(saved);
  const fresh=await browser.newContext();await routeDocuments(fresh);const copy=await fresh.newPage();await copy.goto(lessonURL(saved));await copy.locator('#bEdit').click();
  assert.equal(await copy.locator('.slide.active .obj').filter({hasText:'颜色验证'}).locator('[style*="color"]').last().evaluate(el=>getComputedStyle(el).color),'rgb(255, 255, 255)','White text survives saving and reopening');
  assert.equal(await copy.locator('#rMore1').count(),1);assert.equal(await copy.locator('.slide.active .obj').filter({hasText:'更多菜单持久化验证'}).count(),1);
  await copy.locator('#ribbon').evaluate(el=>{el.style.width='1200px';});await copy.waitForTimeout(80);await copy.locator('#rMore1').click();assert(await copy.locator('#rOverflow button').count()>0);await fresh.close();
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log('PASS '+manifest.id+': viewport/font/container overflow, keyboard, duplicate/delete, disabled state, offline save/reopen');
  await context.close();
 }}finally{await browser.close();}
 console.log('Ribbon artifacts: '+output);
})().catch(e=>{console.error(e);process.exitCode=1;});
