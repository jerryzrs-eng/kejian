const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
async function openDeck(page, filename) {
  const url = 'https://deck.invalid/' + path.basename(filename);
  await page.route(url, route => route.fulfill({ contentType: 'text/html', path: filename }));
  await page.goto(url);
}
const { chromium } = require('playwright');
const { ROOT, manifests } = require('../scripts/build.cjs');

async function check(browser, id, directory) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const click = selector => page.locator(selector).evaluate(button => button.click());
  const table = page.locator('.slide.active .obj[data-name="表格"]');
  const cells = table.locator('td');
  const savedPath = path.join(directory, id + '.html');
  await page.addInitScript(() => { window.showSaveFilePicker = undefined; });
  async function save() {
    const download = page.waitForEvent('download');
    await click('[data-c=save]');
    await (await download).saveAs(savedPath);
  }
  await openDeck(page, path.join(ROOT, 'dist', id + '.html'));
  await click('#bEdit');
  await click('[data-c=pageMenu]');
  await click('[data-p=addPage]');
  const insert = page.locator('[data-c=tableMenu]');
  if (!await insert.isVisible()) await page.locator('#rMore0').click();
  await insert.click();
  await page.locator('[data-p=table][data-v="3x4"]').click();
  assert.equal(await cells.count(), 12);
  await click('[data-c=undo]');
  assert.equal(await table.count(), 0);
  await click('[data-c=redo]');
  await cells.first().dblclick();
  await page.keyboard.insertText('测量值');
  await page.keyboard.press('Escape');
  await cells.first().click();
  await click('[data-c=anim]');
  await click('.apbtns [data-a=add]');
  const slideIndex = await table.evaluate(el => Array.from(document.querySelectorAll('#slides > .slide')).indexOf(el.closest('.slide')));
  await save();
  await page.close();
  const reopened = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await reopened.addInitScript(() => { window.showSaveFilePicker = undefined; });
  await openDeck(reopened, savedPath);
  await reopened.keyboard.press('Home');
  const slide = reopened.locator('#slides > .slide').nth(slideIndex);
  for (let step = 0; step < 100 && !(await slide.evaluate(el => el.classList.contains('active'))); step++) {
    await reopened.keyboard.press('PageDown');
  }
  const restored = slide.locator('.obj[data-name="表格"]');
  assert.equal(await restored.locator('td').first().textContent(), '测量值');
  for (const [key, hidden] of [[null,true], ['PageDown',false], ['PageDown',true], ['PageUp',false]]) {
    if (key) await reopened.keyboard.press(key);
    assert.equal(await restored.evaluate(el => el.classList.contains('a-hide')), hidden);
  }
  await reopened.locator('#bEdit').evaluate(button => button.click());
  await restored.locator('td').nth(1).dblclick();
  await reopened.keyboard.insertText('单位');
  const download = reopened.waitForEvent('download');
  await reopened.locator('[data-c=save]').evaluate(button => button.click());
  await (await download).saveAs(savedPath);
  assert(fs.readFileSync(savedPath, 'utf8').includes('单位</td>'));
  await reopened.close();
  console.log('PASS table editing, file save and steps', id);
}

(async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'courseware-tables-'));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined) });
  try {
    for (const { id } of manifests()) await check(browser, id, directory);
  } finally {
    await browser.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
