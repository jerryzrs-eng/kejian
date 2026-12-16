const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'kejian-video-'));
const fixtures = path.join(__dirname, 'fixtures/videos');
const relative = './videos/demo.mp4';
const objectSelector = '.slide.active .obj[data-kind="video"]';
const protocol = process.env.COURSEWARE_PROTOCOL || 'file';
async function openDeck(page, file) {
  if (protocol === 'file') return page.goto(pathToFileURL(file).href);
  assert.equal(protocol, 'http');
  await page.route('http://courseware.invalid/**', route => {
    const resource = path.join(folder, new URL(route.request().url()).pathname);
    return fs.existsSync(resource) ? route.fulfill({path: resource}) : route.fulfill({status: 404});
  });
  await page.goto('http://courseware.invalid/' + path.basename(file));
}
async function command(page, name) {
  const button = page.locator('#ribbon [data-c="' + name + '"]');
  if (!(await button.isVisible())) await page.locator('#rMore0').click();
  await button.click();
}
async function insert(page, name) {
  await command(page, 'video');
  const dialog = page.locator('#videoDialog');
  await dialog.locator('[type=file]').setInputFiles(path.join(fixtures, name));
  if (name === 'hevc.mp4') await dialog.getByText(/此浏览器未报告 H.265/).waitFor();
  await dialog.locator('[type=submit]').click();
}
async function turnFromFullscreenVideo(page, player, key, destination) {
  const deckFullscreen = await page.evaluate(() => document.fullscreenElement === document.documentElement);
  const leaving = await player.elementHandle();
  await leaving.evaluate(async v => { await v.play(); await v.requestFullscreen(); });
  assert(await leaving.evaluate(v => v.getRootNode().fullscreenElement === v));
  await page.keyboard.press(key);
  assert.equal(parseInt(await page.locator('#pg').textContent(), 10), destination);
  assert(await leaving.evaluate(v => v.paused));
  await page.waitForFunction(full => document.fullscreenElement === (full ? document.documentElement : null),
    deckFullscreen, { timeout: 4000 });
  // A hidden fullscreen player can block real clicks even on visible, enabled buttons.
  await page.locator('#bMore').click();
  assert(await page.locator('#tray').isVisible());
  await page.locator('#bMore').click();
}
async function run(browser, id) {
  const deck = path.join(folder, id + '.html');
  fs.copyFileSync(path.join(__dirname, '../dist', id + '.html'), deck);
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  await context.addInitScript(() => {
    window.showSaveFilePicker = undefined;
    const probe = HTMLMediaElement.prototype.canPlayType;
    HTMLMediaElement.prototype.canPlayType = function(type) {
      return /hvc1|hev1/.test(type) ? '' : probe.call(this, type);
    };
  });
  const page = await context.newPage();
  await openDeck(page, deck);
  await page.locator('#bEdit').click();
  await insert(page, 'demo.mp4');
  const object = page.locator(objectSelector);
  const player = object.locator('video');
  assert.equal(await object.getAttribute('data-path'), relative);
  assert.equal(await player.evaluate(v => v.paused && v.inert && !v.controls), true);
  await object.click();
  assert(await player.evaluate(v => v.paused));
  const initial = await object.boundingBox();
  await page.mouse.move(initial.x + 16, initial.y + 16);
  await page.mouse.down();
  await page.mouse.move(initial.x + 60, initial.y + 40);
  await page.mouse.up();
  const before = await object.boundingBox();
  assert(before.x > initial.x + 20);
  assert.equal(await page.locator('#ov .hdl').count(), 4);
  const handle = await page.locator('#ov [data-h="nw"]').boundingBox();
  await page.mouse.move(handle.x + handle.width/2, handle.y + handle.height/2);
  await page.mouse.down(); await page.mouse.move(handle.x - 50, handle.y - 18); await page.mouse.up();
  const after = await object.boundingBox();
  assert(after.width > before.width);
  assert(Math.abs(after.width / after.height - before.width / before.height) < .02);
  await command(page, 'dup');
  assert.equal(await object.count(), 2);
  await command(page, 'del');
  await command(page, 'undo');
  assert.equal(await object.count(), 2);
  await command(page, 'redo');
  assert.equal(await object.count(), 1);
  await command(page, 'pageMenu');
  await page.locator('[data-p=dupPage]').click();
  assert.equal(await object.getAttribute('data-path'), relative);
  await command(page, 'exit');
  await player.evaluate(async v => { await v.play(); v.currentTime = 1; v.volume = .35; v.muted = true; });
  await page.waitForFunction(sel => document.querySelector(sel).shadowRoot.querySelector('video').currentTime > 1.15, objectSelector);
  await page.locator('#bMore').click(); await page.locator('#tBoard').click();
  assert(await player.evaluate(v => v.paused));
  await page.locator('#bBoardExit').click();
  await player.evaluate(v => v.play());
  await page.locator('#bEdit').click();
  assert(await player.evaluate(v => v.paused));
  await command(page, 'exit');
  await player.evaluate(v => v.play());
  const leaving = await player.elementHandle();
  await page.keyboard.press('Home');
  assert(await leaving.evaluate(v => v.paused));
  assert(await player.evaluate(v => v.paused));
  const steps = await page.locator('#dots .dot').count();
  for (let i = 0; i < steps; i++) await page.keyboard.press('PageDown');
  await turnFromFullscreenVideo(page, player, 'PageDown', 2);
  await page.keyboard.press('F11');
  await page.waitForFunction(() => document.fullscreenElement === document.documentElement);
  await turnFromFullscreenVideo(page, player, 'PageUp', 1);
  await page.keyboard.press('F11');
  await page.waitForFunction(() => !document.fullscreenElement);
  await page.locator('#bEdit').click();
  await insert(page, 'hevc.mp4');
  const hevc = page.locator(objectSelector + '[data-codec=hvc1]');
  await hevc.getByText(/视频播放失败/).waitFor();
  const download = page.waitForEvent('download');
  await command(page, 'save');
  const saved = path.join(folder, 'saved.html');
  await (await download).saveAs(saved);
  const html = fs.readFileSync(saved, 'utf8');
  assert(!/blob:(?:file|https?|null)|data:video\//i.test(html));
  assert(html.includes('data-path="' + relative + '"'));
  await context.close();
  const fresh = await browser.newContext();
  const reopened = await fresh.newPage();
  await openDeck(reopened, saved);
  const original = reopened.locator(objectSelector + '[data-path="' + relative + '"]');
  await original.locator('video').evaluate(v => v.play());
  await reopened.locator('#bEdit').click(); await original.dblclick({ position: {x: 4, y: 4} });
  assert.equal(await reopened.locator('#videoDialog [name=path]').inputValue(), relative);
  await reopened.locator('#videoDialog [name=path]').fill('blob:bad.mp4');
  await reopened.locator('#videoDialog [type=submit]').click();
  assert.equal(await reopened.locator('#videoDialog [name=path]').evaluate(v => v.validity.valid), false);
  await reopened.locator('#videoDialog [name=path]').fill('videos/demo.mp4');
  await reopened.locator('#videoDialog [type=submit]').click();
  await reopened.evaluate(() => { window.showSaveFilePicker = undefined; });
  const second = reopened.waitForEvent('download');
  await command(reopened, 'save'); await (await second).saveAs(saved);
  assert(fs.readFileSync(saved, 'utf8').includes('data-path="videos/demo.mp4"'));
  await fresh.close();
  console.log('PASS local video', protocol, id);
}
(async () => {
  fs.cpSync(fixtures, path.join(folder, 'videos'), { recursive: true });
  // Select the intact fixture for preview. The distributed copy is truncated
  // to exercise the native media error event regardless of platform HEVC support.
  fs.truncateSync(path.join(folder, 'videos/hevc.mp4'), 128);
  const executablePath = process.env.CHROMIUM_PATH || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
  const browser = await chromium.launch({ executablePath });
  try { for (const id of ['circuit', 'sc2.2']) await run(browser, id); }
  finally { await browser.close(); fs.rmSync(folder, { recursive: true, force: true }); }
})().catch(error => { console.error(error); process.exitCode = 1; });
