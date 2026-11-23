const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { ROOT, manifests } = require('../scripts/build.cjs');

(async () => {
  const executablePath = process.env.CHROMIUM_PATH || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
  const browser = await chromium.launch({executablePath});
  try {
    for (const { id } of manifests()) {
      const page = await browser.newPage({viewport: {width: 1920, height: 1080}});
      const file = path.join(ROOT, 'dist', id + '.html');
      let url = pathToFileURL(file).href;
      if (process.env.COURSEWARE_PROTOCOL === 'http') {
        url = 'http://deck.invalid/' + id;
        await page.route(url, route => route.fulfill({path:file, contentType:'text/html'}));
      }
      await page.goto(url);
      const state = async () => [await page.locator('#pg').innerText(), await page.locator('#dots').innerHTML()];
      const flow = page.locator('#tFlow');
      if (await flow.count()) assert.equal(await flow.evaluate(button => button.previousElementSibling.textContent), '动画');
      const initial = await state();
      await page.keyboard.press('PageDown');
      const next = await state();
      assert.notDeepEqual(next, initial);
      await page.keyboard.press('Home');
      const wheel = deltaY => page.locator('.slide.active').dispatchEvent('wheel', {deltaY});
      await wheel(100);
      assert.deepEqual(await state(), next);
      await wheel(-100);
      assert.deepEqual(await state(), initial);
      await page.locator('#bEdit').click();
      await page.locator('#rPg').click();
      await page.locator('#tocList [data-i="3"]').click();
      assert.match(await page.locator('#rPg').innerText(), /^4 \/ /);
      assert(await page.locator('#stage.edit-mode').count());
      assert.equal(await page.locator('#toc').isVisible(), false);
      assert.equal(await page.locator('[data-c=video]').textContent(), '视频');
      await page.close();
      console.log('PASS navigation', id);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
