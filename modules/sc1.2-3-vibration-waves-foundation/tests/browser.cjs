// Run after building this chapter. The browser stays offline, with no companion videos.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const file = path.resolve(__dirname, '../../../dist/sc1.2-3-vibration-waves-foundation.html');
const url = 'https://deck.invalid/foundation.html';
const videos = [
  './merged.mp4', './高中物理选修一：测量小球振动的周期.mp4',
  './探究单摆周期与摆长的关系.mp4', './实验：用单摆测量重力加速度的大小.mp4'
];

async function open(browser, html, errors) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, offline: true });
  page.on('pageerror', error => errors.push(error.message));
  await page.route(url, route => route.fulfill({ contentType: 'text/html', body: html }));
  await page.addInitScript(() => { window.showSaveFilePicker = undefined; });
  await page.goto(url);
  assert.deepEqual(errors, []);
  assert.match(await page.title(), /支线/);
  assert.equal(await page.locator('meta[name=sjbz-doc]').getAttribute('content'), path.basename(file, '.html'));
  const paths = await page.locator('.slide [data-kind=video]').evaluateAll(
    nodes => nodes.map(node => decodeURIComponent(node.dataset.path))
  );
  assert.deepEqual(paths, videos);
  return page;
}

async function go(page, number) {
  await page.locator('#tToc').evaluate(button => button.click());
  await page.locator(`#toc [data-i="${number-1}"]`).click();
}
const command = (page, name) => page.locator(`#ribbon [data-c="${name}"]`).evaluate(b => b.click());

async function saveAndReopen(page, browser, errors) {
  const download = page.waitForEvent('download');
  await command(page, 'save');
  const html = fs.readFileSync(await (await download).path(), 'utf8');
  await page.close();
  return open(browser, html, errors);
}

async function checkPlayer(page, scene) {
  const panel = page.locator(`.slide.active [data-scene="${scene}"] .experiment`);
  const range = panel.locator('input[type=range]');
  const play = panel.locator('button.play');
  const free = panel.locator('[data-mode=free]');
  const drive = panel.locator('[data-mode=drive]');
  assert.equal(await range.inputValue(), '0');
  assert.equal(await drive.getAttribute('aria-pressed'), String(scene === 'resonance'));
  const playing = () => page.waitForFunction(() => {
    const progress = +document.querySelector('.slide.active .experiment input[type=range]').value;
    return progress > 0 && progress < 1000;
  });
  await play.click();
  await playing();
  await play.click();
  const paused = await range.inputValue();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await range.inputValue(), paused);
  assert(+paused > 0 && +paused < 1000);
  if (scene === 'resonance') {
    await free.click();
    assert.equal(await range.inputValue(), '0');
    assert.equal(await free.getAttribute('aria-pressed'), 'true');
    await range.press('End');
    assert.equal(await range.inputValue(), '1000');
  }
  await drive.click();
  assert.equal(await drive.getAttribute('aria-pressed'), 'true');
  assert.equal(await range.inputValue(), '0');
  await range.press('End');
  assert.equal(await range.inputValue(), '1000');
  if (scene === 'driven') {
    const labels = await panel.locator('svg').textContent();
    assert.equal((labels.match(/3\s*次/g) || []).length, 2);
  } else {
    const compare = panel.locator('.compare');
    await compare.click();
    assert.equal(await compare.getAttribute('aria-pressed'), 'true');
    assert(await panel.locator('.length-guide').isVisible());
  }
  await play.click();
  await playing();
  await panel.locator('.rewind').click();
  assert.equal(await range.inputValue(), '0');
}

async function checkEditing(page) {
  await page.locator('#bEdit').click();
  const panel = page.locator('.slide.active .experiment');
  const rows = page.locator('#alist .arow');
  const initial = await rows.count();
  // Pick the control strip and then the diagram. They must select the same object.
  await panel.locator('button.play').click();
  await command(page, 'anim');
  assert.equal(await rows.count(), initial + 1);
  assert(await panel.getAttribute('data-id'));
  await command(page, 'undo');
  assert.equal(await rows.count(), initial);
  await panel.locator('.figure').click();
  await page.keyboard.press('Delete');
  assert.equal(await page.locator('.slide.active .figure, .slide.active .movie').count(), 0);
  await command(page, 'undo');
  assert.equal(await panel.locator('.movie').count(), 1);
  assert.equal(await panel.locator('.figure').count(), 1);
}

(async () => {
  const executablePath = process.env.CHROMIUM_PATH || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
  const browser = await chromium.launch({ executablePath });
  const errors = [];
  try {
    let page = await open(browser, fs.readFileSync(file, 'utf8'), errors);
    assert.equal(await page.locator('#slides > .slide').count(), 50);
    await go(page, 32);
    await checkPlayer(page, 'driven');
    await checkEditing(page);
    await page.locator('.apbtns [data-a=play]').click();
    // The presenter keys alone should expose the observations in teaching order.
    await page.keyboard.press('PageDown');
    assert.equal(await page.locator('.slide.active [data-mode=drive]').getAttribute('aria-pressed'), 'true');
    await page.keyboard.press('PageDown');
    assert.equal(await page.locator('.slide.active .movie input').inputValue(), '1000');
    await page.keyboard.press('PageDown');
    await checkPlayer(page, 'resonance');
    await checkEditing(page);
    await command(page, 'pageMenu');
    await page.locator('[data-p=dupPage]').click();
    page = await saveAndReopen(page, browser, errors);
    assert.equal(await page.locator('#slides > .slide').count(), 51);
    await go(page, 34);
    await checkPlayer(page, 'resonance');
    await page.locator('#bEdit').click();
    await page.locator('#rTitle').fill('共振副本');
    await page.locator('#rTitle').press('Enter');
    page = await saveAndReopen(page, browser, errors);
    await go(page, 34);
    assert.equal(await page.locator('#ptitle').textContent(), '共振副本');
    await go(page, 33);
    assert.notEqual(await page.locator('#ptitle').textContent(), '共振副本');
    await checkPlayer(page, 'resonance');
    await page.keyboard.press('PageDown');
    assert(await page.locator('.slide.active .length-guide').isVisible());
    assert.deepEqual(errors, []);
    console.log('PASS foundation scenes, grouped editing, page copy, repeated save/reopen and MP4 paths');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
