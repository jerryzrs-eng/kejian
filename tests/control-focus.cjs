// Exercise the built HTML with actual mouse and keyboard input, including a hybrid display.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const { ROOT, manifests } = require('../scripts/build.cjs');

async function checkHover(page, button) {
  await page.mouse.move(0, 0);
  const shadow = () => button.evaluate(el => getComputedStyle(el).boxShadow);
  const idle = await shadow();
  await button.hover();
  assert.notEqual(await shadow(), idle, 'mouse hover must visibly change the button');
  await page.mouse.move(0, 0);
  await page.waitForFunction(([el, original]) => getComputedStyle(el).boxShadow === original,
    [await button.elementHandle(), idle]);
}
async function check(page, id) {
  await page.route('http://deck.test/', route => route.fulfill({
    path:path.join(ROOT,'dist',id+'.html'), contentType:'text/html;charset=utf-8'
  }));
  await page.goto('http://deck.test/');
  const pen = page.locator('#bPen');
  await checkHover(page,pen);
  await page.locator('#bSpot').focus();
  await page.keyboard.press('Tab');
  for (const [key,pressed] of [['Enter','true'],['Space','false']]) {
    assert(await pen.evaluate(el => el === document.activeElement && el.matches(':focus-visible') &&
      parseFloat(getComputedStyle(el).outlineWidth) >= 2));
    await page.keyboard.press(key);
    assert.equal(await pen.getAttribute('aria-pressed'),pressed);
    assert(await pen.evaluate(el => el === document.activeElement));
  }
  const index = await page.locator('#slides > .slide').evaluateAll(slides =>
    slides.findIndex(slide => slide.querySelector('.lab button:not(:disabled)')));
  if(index>=0){
    await page.locator('#bMore').click(); await page.locator('#tToc').click();
    await page.locator('#toc [data-i="'+index+'"]').click();
    await checkHover(page,page.locator('.slide.active .lab button:visible:not(:disabled)').first());
  }
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    for(const {id} of manifests()) for(const hasTouch of [false,true]){
      const page=await browser.newPage({hasTouch,viewport:{width:1280,height:720},reducedMotion:'reduce'});
      try { await check(page,id); console.log('PASS',id,hasTouch?'hybrid':'desktop'); }
      catch(error){throw new Error(id+': '+error.message,{cause:error});}
      finally {await page.close();}
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
