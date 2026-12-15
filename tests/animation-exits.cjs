const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { manifests, ROOT } = require('../scripts/build.cjs');

const objects = ['A','B'].map((id,i) =>
  '<div class="obj" data-kind="text" data-id="'+id+'" style="left:100px;top:'+(100+150*i)+'px;width:300px"><div class="txt">'+id+'</div></div>').join('');
function fixture(anim) {
  return '<section class="slide blank" data-sid="pair-test" data-anim=\''+JSON.stringify(anim)+'\'><div class="layer">'+objects+'</div></section>';
}
async function check(browser,id) {
  const original = fs.readFileSync(path.join(ROOT,'dist',id+'.html'),'utf8');
  let html = original.replace(/<section\b/,fixture([])+'<section');
  const url='https://deck.invalid/'+id;
  const page=await browser.newPage({viewport:{width:1920,height:1080}});
  await page.route(url,r=>r.fulfill({contentType:'text/html',body:html}));
  await page.addInitScript(()=>{window.showSaveFilePicker=async()=>({name:'test.html',createWritable:async()=>({write:async h=>{window.saved=h;},close:async()=>{}})});});
  const click=selector=>page.locator(selector).evaluate(b=>b.click());
  const rows=page.locator('#alist .arow');
  await page.goto(url);
  await click('#bEdit');
  await page.locator('.slide.active [data-id=A]').click();
  await click('[data-c=anim]');
  await page.locator('.slide.active [data-id=B]').click();
  await click('.apbtns [data-a=add]');
  await page.locator('.slide.active [data-id=A]').click();
  await click('.apbtns [data-a=add]');
  await click('.apbtns [data-a=add]');
  assert.equal(await rows.count(),3);
  const labels=()=>rows.locator('.aname').allTextContents();
  const dragRow=(i,j)=>rows.nth(i).locator('.a1').dragTo(rows.nth(j).locator('.a1'));
  const originalLabels=await labels();
  await dragRow(2,0);
  assert.deepEqual(await labels(),originalLabels,'exit cannot precede its entrance');
  await dragRow(1,0);
  assert.deepEqual(await labels(),[originalLabels[1],originalLabels[0],originalLabels[2]]);
  await click('[data-c=undo]');
  assert.deepEqual(await labels(),originalLabels);
  await click('[data-c=redo]');
  await dragRow(0,2);
  assert.deepEqual(await labels(),[originalLabels[0],originalLabels[2],originalLabels[1]]);
  await dragRow(2,1);
  assert.deepEqual(await labels(),originalLabels);
  const rowButton=(i,action)=>rows.nth(i).locator('[data-a='+action+']');
  await rowButton(2,'up').click();
  assert(await rowButton(1,'up').isDisabled());
  assert(await rowButton(0,'down').isDisabled());
  await rows.nth(1).locator('[data-f=with]').selectOption('1');
  assert.equal(await rows.nth(1).locator('[data-f=with]').inputValue(),'0');
  await rowButton(1,'down').click();
  await rowButton(2,'del').click();
  assert.equal(await rows.count(),2);
  await click('[data-c=undo]');assert.equal(await rows.count(),3);
  await click('[data-c=redo]');assert.equal(await rows.count(),2);
  await click('[data-c=undo]');
  await rowButton(0,'del').click();await click('#mCancel');
  assert.equal(await rows.count(),3);
  await rowButton(0,'del').click();await click('#mOk');
  assert.equal(await rows.count(),1);
  assert.equal(await page.locator('.slide.active .obj').count(),2);
  await click('[data-c=undo]');assert.equal(await rows.count(),3);
  await click('[data-c=pageMenu]');await click('[data-p=dupPage]');
  assert.equal(await rows.count(),3);
  await click('#ribbon [data-c=save]');
  await page.waitForFunction(()=>!!window.saved);
  html=await page.evaluate(()=>window.saved);
  await page.reload();
  await page.keyboard.press('Home');
  async function visible() {
    return page.locator('.slide.active .obj').evaluateAll(nodes=>nodes.map(n=>!n.classList.contains('a-hide')));
  }
  for(let i=0;i<2;i++){
    assert.deepEqual(await visible(),[false,false]);
    for(const expected of [[true,false],[true,true],[false,true]]){
      await page.keyboard.press('PageDown');assert.deepEqual(await visible(),expected);
    }
    await page.keyboard.press('PageUp');assert.deepEqual(await visible(),[true,true]);
    await page.keyboard.press('PageDown');await page.keyboard.press('PageDown');
  }
  html=original.replace(/<section\b/,fixture([{id:'A',out:2},{id:'B'}])+'<section');
  await page.reload();await page.keyboard.press('Home');
  await page.keyboard.press('PageDown');assert.deepEqual(await visible(),[true,false]);
  await page.keyboard.press('PageDown');assert.deepEqual(await visible(),[false,true]);
  await click('#bEdit');assert.equal(await rows.count(),3);
  await page.close();console.log('PASS animation pairs',id);
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
  try {for(const {id} of manifests()) await check(browser,id);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
