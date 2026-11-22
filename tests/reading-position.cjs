// COURSEWARE_PROTOCOL=http uses offline HTTP fixtures when Chromium blocks file://.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { ROOT, manifests } = require('../scripts/build.cjs');

const protocol = process.env.COURSEWARE_PROTOCOL || 'file';
assert(['file', 'http'].includes(protocol));
const files = new Map();
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kejian-reading-'));
const executablePath = process.env.CHROMIUM_PATH || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const options = { executablePath, viewport: { width: 1920, height: 1080 }, offline: true, acceptDownloads: true };
const errors = [];
const snackbar = '#readingResume';
const activePage = '#slides > .slide.active';

function url(file) {
  if (protocol === 'file') return pathToFileURL(file).href;
  const address = 'http://courseware.invalid/' + encodeURIComponent(path.basename(file));
  files.set(address, file);
  return address;
}
async function prepare(context) {
  if (protocol === 'http') await context.route('http://courseware.invalid/**', route => {
    const file = files.get(route.request().url());
    return file ? route.fulfill({ contentType: 'text/html; charset=utf-8', path: file }) : route.abort();
  });
  await context.addInitScript(() => { window.showSaveFilePicker = undefined; });
  context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
  return context;
}
function course(id) { return url(path.join(ROOT, 'dist', `${id}.html`)); }
async function pageNumber(page, number) {
  const active = await page.locator(activePage).evaluateAll(nodes => nodes.map(n => Array.from(n.parentNode.querySelectorAll('.slide')).indexOf(n) + 1));
  assert.deepEqual(active, [number]);
  assert.match(await page.locator('#pg').textContent(), new RegExp(`^${number} / `));
}
async function position(page, id, sid) {
  const value = await page.evaluate(id => localStorage.getItem('sjbz_reading_position_' + id), id);
  assert.equal(value, sid === undefined ? await page.locator(activePage).getAttribute('data-sid') : sid);
}
async function thumbnail(page, number) {
  await page.locator('#bThumbs').click();
  await page.locator(`#thumbs button[data-i="${number-1}"]`).click();
  await pageNumber(page, number);
}
async function restored(page, number) {
  await pageNumber(page, number);
  assert.equal(await page.locator(`${snackbar} [role=status]`).textContent(), '已跳转到上次关闭页面');
}

async function allModules(context) {
  for (const { id } of manifests()) {
    const page = await context.newPage();
    await page.goto(course(id));
    await pageNumber(page, 1);
    assert.equal(await page.locator(snackbar).count(), 0);
    await position(page, id, null);
    const target = id === 'circuit' ? 3 : 10;
    await thumbnail(page, target);
    await position(page, id);
    await page.reload();
    await restored(page, target);
    const notice = await page.locator(snackbar).boundingBox();
    const slide = await page.locator('#slides').boundingBox();
    const toolbar = await page.locator('#bar').boundingBox();
    assert.deepEqual(slide, { x: 0, y: 0, width: 1920, height: 1008 });
    assert(Math.abs(notice.x + notice.width / 2 - 960) < 1);
    assert(toolbar.y - (notice.y + notice.height) >= 32, 'Snackbar leaves space above the navigation toolbar');
    const address = page.url();
    await page.getByRole('button', { name: '返回首页' }).click();
    await pageNumber(page, 1);
    await position(page, id);
    assert.equal(await page.locator(snackbar).count(), 0);
    assert.equal(page.url(), address);
    await page.reload();
    await restored(page, 1);
    console.log(`PASS ${id}: 首次打开、缩略图、第 ${target} 页恢复、位置及桌面布局、返回首页和再次恢复`);
    await page.close();
  }
}

async function navigateAndTime(browser) {
  const context = await prepare(await browser.newContext(options));
  const first = await context.newPage(), second = await context.newPage();
  const wave = 'sc1.2-3-vibration-waves', electromagnetic = 'sc2.4-electromagnetic-oscillations';
  await first.goto(course(wave));
  await first.keyboard.press('End');
  await position(first, wave);
  await second.goto(course(electromagnetic));
  await second.locator('#slides > .slide.active [data-target="scope"]').click();
  await position(second, electromagnetic, 'scope');
  await second.reload();
  await restored(second, 2);
  const experiment = second.locator(`${activePage} .labhost .tb[data-tab="source"]`);
  await experiment.click();
  assert.equal(await experiment.getAttribute('aria-pressed'), 'true');
  await second.locator('#bNext').click();
  assert.equal(await second.locator('#dots .dot.on').count(), 1);
  await second.locator('#bPrev').click();
  await second.locator('#bPrev').click();
  await pageNumber(second, 1);
  await position(second, electromagnetic);
  await second.locator('#bMore').click();
  await second.locator('#tToc').click();
  await second.locator('#toc [data-i="4"]').click();
  await pageNumber(second, 5);
  await position(second, electromagnetic);
  for (const key of ['End', 'Home', 'End', 'Home']) await second.keyboard.press(key);
  await position(second, electromagnetic);
  assert.equal(await second.locator(snackbar).count(), 1);
  await first.reload();
  await restored(first, 47);
  await position(first, wave);
  await first.close();

  await second.bringToFront();
  await second.reload();
  const timing = await second.locator(snackbar).evaluate(notice => new Promise(resolve => {
    const [animation, countdown] = notice.getAnimations({ subtree: true });
    const progress = notice.querySelector('.reading-resume-progress');
    const remaining = () => new DOMMatrixReadOnly(getComputedStyle(progress, '::after').transform).a;
    let middle, nearEnd, finished;
    notice.addEventListener('animationend', event => {
      if (event.target === notice) finished = {
        duration: event.elapsedTime, progress: remaining(), visibility: getComputedStyle(notice).visibility,
        sharedStart: animation.startTime === countdown.startTime
      };
    }, true);
    function sample() {
      const elapsed = animation.currentTime;
      if (middle === undefined && elapsed >= 4900) middle = remaining();
      if (nearEnd === undefined && elapsed >= 9750) nearEnd = remaining();
      if (notice.isConnected) requestAnimationFrame(sample);
    }
    const observer = new MutationObserver(() => {
      if (notice.isConnected) return;
      observer.disconnect();
      resolve({ middle, nearEnd, elapsed: document.timeline.currentTime-animation.startTime, finished });
    });
    observer.observe(notice.parentNode, { childList: true });
    requestAnimationFrame(sample);
  }));
  assert(timing.middle > .46 && timing.middle < .54, JSON.stringify(timing));
  assert(timing.nearEnd > 0 && timing.nearEnd < .04, JSON.stringify(timing));
  assert.deepEqual(timing.finished, { duration: 10, progress: 0, visibility: 'hidden', sharedStart: true });
  assert(timing.elapsed >= 9999 && timing.elapsed < 11500, JSON.stringify(timing));
  console.log(`PASS 键盘、按钮、目录、章节 api.go、双课件隔离和实验/分步。提示和进度条在 10 秒同帧结束，DOM 在 ${Math.round(timing.elapsed)} ms 移除`);
  await context.close();
}

async function noticeClearance(browser) {
  const context = await prepare(await browser.newContext(options));
  for (const [id, pageNumber, caption] of [
    ['sc2.1-magnetic-forces', 9, 'B = 0.50 T'],
    ['sc2.2', 5, '感应电流（俯视）'],
    ['sc1.2-3-vibration-waves', 25, '驱动力频率等于固有频率']
  ]) {
    const page = await context.newPage();
    await page.goto(course(id));
    await thumbnail(page, pageNumber);
    await page.reload();
    await restored(page, pageNumber);
    const clear = await page.evaluate(caption => {
      const slide = document.querySelector('#slides > .slide.active');
      const notice = document.querySelector('#readingResume').getBoundingClientRect();
      const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
      const matches = [];
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        if (!text.textContent.includes(caption)) continue;
        const range = document.createRange();
        range.selectNodeContents(text);
        matches.push(...Array.from(range.getClientRects(), r => (
          r.right <= notice.left || r.left >= notice.right || r.bottom <= notice.top || r.top >= notice.bottom
        )));
      }
      return matches.length > 0 && matches.every(Boolean);
    }, caption);
    assert(clear, `${id} 第 ${pageNumber} 页的底部说明保持可见`);
    await page.close();
  }
  await context.close();
  console.log('PASS 磁场、电磁感应和机械波课件的底部说明与 Snackbar 互不遮挡');
}

async function changedPagesAndExport(browser) {
  const id = 'sc1.4-light';
  const file = path.join(profile, 'revised.html');
  const original = fs.readFileSync(path.join(ROOT, 'dist', `${id}.html`), 'utf8');
  const section = original.match(/<section\b[^>]*data-sid="ex-diver"[^>]*>[\s\S]*?<\/section>/)[0];
  fs.writeFileSync(file, original);
  const context = await prepare(await browser.newContext(options));
  const page = await context.newPage();
  await page.goto(url(file));
  await thumbnail(page, 10);
  await position(page, id, 'ex-diver');
  fs.writeFileSync(file, original.replace(section, '').replace(/<section class="slide"/, section + '\n<section class="slide"'));
  await page.reload();
  await restored(page, 1);
  await position(page, id, 'ex-diver');

  fs.writeFileSync(file, original.replace(section, ''));
  await page.reload();
  await pageNumber(page, 1);
  assert.equal(await page.locator(snackbar).count(), 0);
  await page.evaluate(() => localStorage.setItem('sjbz_reading_position_sc1.4-light', '{broken'));
  await page.reload();
  await pageNumber(page, 1);
  assert.equal(await page.locator(snackbar).count(), 0);

  await thumbnail(page, 6);
  await page.reload();
  await restored(page, 6);
  const pending = page.waitForEvent('download');
  await page.keyboard.press('Control+s');
  const copy = path.join(profile, 'saved.html');
  await (await pending).saveAs(copy);
  const cleanContext = await prepare(await browser.newContext(options));
  const copyPage = await cleanContext.newPage();
  await copyPage.goto(url(copy));
  await pageNumber(copyPage, 1);
  assert.equal(await copyPage.locator(snackbar).count(), 0);
  await position(copyPage, id, null);
  await cleanContext.close();
  await context.close();

  const denied = await prepare(await browser.newContext(options));
  await denied.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Unavailable', 'SecurityError'); } });
  });
  const deniedPage = await denied.newPage();
  await deniedPage.goto(course(id));
  await thumbnail(deniedPage, 10);
  await deniedPage.reload();
  await pageNumber(deniedPage, 1);
  assert.equal(await deniedPage.locator(snackbar).count(), 0);
  await denied.close();
  console.log('PASS 页面重排、删除、损坏记录、禁用存储、导出副本的新浏览器隔离');
}

async function restartBrowser() {
  const id = 'sc2.2';
  const userData = path.join(profile, 'chromium');
  const address = course(id);
  for (const reopening of [false, true]) {
    const context = await prepare(await chromium.launchPersistentContext(userData, options));
    try {
      const page = context.pages()[0];
      await page.goto(address);
      if (reopening) await restored(page, 18);
      else await thumbnail(page, 18);
      await position(page, id, 'blv');
    } finally { await context.close(); }
  }
  console.log('PASS sc2.2: 完全关闭 Chromium 并以相同配置文件重开，恢复第 18 页');
}

(async () => {
  const browser = await chromium.launch({ executablePath });
  try {
    const context = await prepare(await browser.newContext(options));
    await allModules(context);
    await context.close();
    await noticeClearance(browser);
    await navigateAndTime(browser);
    await changedPagesAndExport(browser);
    await restartBrowser();
    assert.deepEqual(errors, []);
    console.log(`PASS 阅读位置回归 (${protocol === 'file' ? 'file://' : '离线 HTTP，未验证 file://'})`);
  } finally {
    await browser.close();
    fs.rmSync(profile, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
