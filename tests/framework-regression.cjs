// CHROMIUM_PATH=/usr/bin/chromium node tests/framework-regression.cjs [module-dir ...]
// Test the shared controls through file://, without a server or application globals.
// COURSEWARE_PROTOCOL=http is an explicit fallback for managed browsers that block file://.
// The fallback fulfills documents from local files while the context stays offline;
// it exercises the app but does not count as validation of direct file:// navigation.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
const { chromium } = require('playwright');

const defaultModules = [
  'circuit', 'sc1.1-momentum-conservation', 'sc1.2-3-vibration-waves',
  'sc1.4-light', 'c3.13-electromagnetism', 'sc2.1-magnetic-forces'
];
const modules = process.argv.slice(2).length ? process.argv.slice(2) : defaultModules;
const dist = path.resolve(process.env.COURSEWARE_DIST || path.join(__dirname, '../dist'));
const output = fs.mkdtempSync(path.join(os.tmpdir(), 'kejian-framework-'));
const failures = [];
const protocol = process.env.COURSEWARE_PROTOCOL || 'file';
assert(['file', 'http'].includes(protocol), 'COURSEWARE_PROTOCOL must be file or http');
const documents = new Map();

function coursewareURL(file) {
  if (protocol === 'file') return pathToFileURL(file).href;
  const url = 'http://courseware.invalid/' + encodeURIComponent(file);
  documents.set(url, file);
  return url;
}

function watch(page, issues) {
  page.on('pageerror', e => issues.errors.push(e.message));
  page.on('request', request => {
    if (/^(?:https?|wss?):/i.test(request.url()) && !documents.has(request.url())) issues.external.push(request.url());
  });
  // The editor intentionally warns about unsaved work when reloading a draft.
  page.on('dialog', dialog => dialog.type() === 'beforeunload' ? dialog.accept() : dialog.dismiss());
}

async function makeContext(browser, issues, options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }, colorScheme: 'light',
    acceptDownloads: true, ...options
  });
  await context.setOffline(true);
  if (protocol === 'http') await context.route('http://courseware.invalid/**', route => {
    const file = documents.get(route.request().url());
    return file ? route.fulfill({ contentType: 'text/html;charset=utf-8', body: fs.readFileSync(file) }) : route.abort();
  });
  await context.addInitScript(() => { window.showSaveFilePicker = undefined; });
  context.on('page', page => watch(page, issues));
  return context;
}

async function state(page) {
  return page.evaluate(() => ({
    sid: document.querySelector('#slides > .slide.active').dataset.sid,
    step: document.querySelectorAll('#dots .dot.on').length,
    steps: document.querySelectorAll('#dots .dot').length,
    count: document.querySelectorAll('#slides > .slide').length
  }));
}

async function go(page, index) {
  await page.locator('#bMore').click();
  await page.locator('#tToc').click();
  assert.equal(await page.locator('#toc [data-i]').count(), (await state(page)).count);
  await page.locator(`#toc [data-i="${index}"]`).click();
  const expected = await page.locator('#slides > .slide').nth(index).getAttribute('data-sid');
  assert.equal((await state(page)).sid, expected);
}

async function inkSnapshot(page) {
  const value = await page.locator('#ink').evaluate(canvas => {
    const rgba = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    let pixels = 0;
    for (let i = 3; i < rgba.length; i += 4) if (rgba[i]) pixels++;
    return { pixels, image: canvas.toDataURL() };
  });
  return { pixels: value.pixels, hash: createHash('sha256').update(value.image).digest('hex') };
}

async function draw(page, y) {
  const box = await page.locator('#ink').boundingBox();
  await page.mouse.move(box.x + box.width * .2, box.y + box.height * y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .4, box.y + box.height * y, { steps: 12 });
  await page.mouse.up();
}

async function pen(page, on) {
  if ((await page.locator('#bPen').getAttribute('aria-pressed') === 'true') !== on)
    await page.locator('#bPen').click();
}

async function storageSnapshot(page) {
  return page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
}

async function waitForStorageChange(page, previous) {
  await page.waitForFunction(value => JSON.stringify(Object.entries(localStorage).sort()) !== value, previous);
}

async function saveCopy(page, name) {
  const pending = page.waitForEvent('download');
  await page.locator('#ribbon [data-c="save"]').click();
  const download = await pending;
  const file = path.join(output, name + '.html');
  await download.saveAs(file);
  assert(fs.statSync(file).size > 1000, 'export contains a standalone HTML document');
  return coursewareURL(file);
}

async function restoreDraft(page) {
  await page.locator('#notice.show').waitFor();
  await page.locator('#nYes').click();
  assert.equal(await page.locator('#notice').isVisible(), false);
}

async function checkFit(page, viewport, dpr) {
  const metrics = await page.evaluate(() => {
    const stage = document.querySelector('#stage').getBoundingClientRect();
    const canvas = document.querySelector('#ink');
    const ink = canvas.getBoundingClientRect();
    return { x: stage.x, y: stage.y, width: stage.width, height: stage.height,
      canvasWidth: canvas.width, inkWidth: ink.width, dpr: devicePixelRatio,
      overflowX: document.documentElement.scrollWidth > innerWidth };
  });
  const scale = Math.min(viewport.width / 1920, viewport.height / 1080);
  assert(Math.abs(metrics.width - 1920 * scale) < 1, 'stage fits viewport width');
  assert(Math.abs(metrics.height - 1080 * scale) < 1, 'stage fits viewport height');
  assert(metrics.x >= -.5 && metrics.y >= -.5, 'stage stays inside viewport');
  assert(metrics.x + metrics.width <= viewport.width + .5);
  assert(metrics.y + metrics.height <= viewport.height + .5);
  assert.equal(metrics.overflowX, false);
  assert.equal(metrics.dpr, dpr);
  assert(Math.abs(metrics.canvasWidth - metrics.inkWidth * dpr) <= 1, 'ink backing store follows display scaling');
  const button = await page.locator('#bNext').boundingBox();
  assert(button && button.x >= 0 && button.y >= 0 && button.x + button.width <= viewport.width + 1);
}

async function checkCopiedLab(page) {
  const lab = page.locator('#slides > .slide.active .lab').first();
  assert(await lab.count(), 'copied page retains its chapter interaction');
  const slider = lab.locator('input[type="range"]').first();
  if (!await slider.count()) return;
  const change = async value => {
    await slider.evaluate((input, value) => {
      input.value = String(value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
    return lab.evaluate(el => [...el.querySelectorAll('svg,.num')].map(x => x.outerHTML).join(''));
  };
  const bounds = await slider.evaluate(input => ({ min: +input.min, max: +input.max }));
  // Periodic models can have identical states at both endpoints; also sample inside.
  const snapshots = [];
  for (const value of [bounds.min, bounds.min + (bounds.max - bounds.min) * .37, bounds.max]) snapshots.push(await change(value));
  assert(new Set(snapshots).size > 1, 'copied chapter simulation still responds to input');
}

async function checkLocalKeyboard(page) {
  await page.evaluate(() => {
    const fixture = document.createElement('div');
    fixture.id = 'framework-local-inputs';
    fixture.style.cssText = 'position:fixed;left:0;top:0;z-index:1000;background:white;color:black';
    const input = document.createElement('input');
    input.value = '课堂输入框';
    const textarea = document.createElement('textarea');
    textarea.value = '课堂多行输入';
    const editable = document.createElement('div');
    editable.contentEditable = 'true';
    editable.textContent = '课堂可编辑文字';
    const local = document.createElement('div');
    local.dataset.courseKeyboard = 'local';
    const child = document.createElement('span');
    child.tabIndex = 0;
    child.textContent = '章节独立键盘控件';
    local.appendChild(child);
    fixture.append(input, textarea, editable, local);
    fixture._keys = [];
    fixture.addEventListener('keydown', event => fixture._keys.push({ key: event.key, prevented: event.defaultPrevented }));
    document.body.appendChild(fixture);
  });
  try {
    const before = await state(page);
    for (const selector of ['input', 'textarea', '[contenteditable="true"]', '[data-course-keyboard="local"] span']) {
      const target = page.locator('#framework-local-inputs ' + selector);
      for (const key of ['PageDown', 'PageUp', 'ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'b', 'p', 'e', 'h', 'Space', 'n']) {
        await target.press(key);
        assert.deepEqual(await state(page), before, selector + ' owns ' + key);
        assert.equal(await page.locator('#black').isVisible(), false);
        assert.equal(await page.locator('#bPen').getAttribute('aria-pressed'), 'false');
        assert.equal(await page.locator('#bar').evaluate(el => el.classList.contains('hidden')), false);
      }
    }
    const events = await page.locator('#framework-local-inputs').evaluate(el => el._keys);
    assert.equal(events.length, 56, 'all focused controls received their keyboard events');
    assert.deepEqual(events.filter(event => event.prevented), [], 'presenter hotkeys leave local keyboard defaults intact');
  } finally {
    await page.locator('#framework-local-inputs').evaluate(el => el.remove());
  }
}

async function checkLiteralTitle(page, index, title) {
  await page.locator('#bMore').click();
  await page.locator('#tToc').click();
  const entry = page.locator(`#toc [data-i="${index}"]`);
  assert.equal(await entry.textContent(), (index + 1) + '　' + title);
  assert.equal(await entry.locator('*').count(), 0, 'contents render the title as text');
  await entry.click();
  assert.equal(await page.locator('#ptitle').textContent(), title);
  await page.locator('#bThumbs').click();
  const thumbnail = page.locator(`#thumbs button[data-i="${index}"]`);
  assert.equal(await thumbnail.getAttribute('title'), title);
  assert.equal(await thumbnail.locator('*').count(), 0, 'thumbnail title does not create HTML');
  assert.equal(await page.locator('[href="//x.invalid"],[src="//x.invalid"]').count(), 0,
    'literal title creates no external link or image');
  await thumbnail.click();
}

async function checkModule(browser, module) {
  const file = path.join(dist, module + '.html');
  assert(fs.existsSync(file), 'missing build: ' + file);
  const issues = { errors: [], external: [] };
  const context = await makeContext(browser, issues);
  const page = await context.newPage();
  const check = label => console.log(`PASS ${module}: ${label}`);
  try {
    await page.goto(coursewareURL(file));
    await page.locator('#slides > .slide.active').waitFor();
    const original = await state(page);
    assert(original.count > 2);
    assert.equal((await inkSnapshot(page)).pixels, 0);

    await page.keyboard.press('Home');
    const first = await state(page);
    for (const [forward, backward] of [['PageDown', 'PageUp'], ['ArrowRight', 'ArrowLeft'], ['ArrowDown', 'ArrowUp']]) {
      await page.keyboard.press(forward);
      assert.notDeepEqual(await state(page), first, forward + ' advances a page or reveal step');
      await page.keyboard.press(backward);
      assert.deepEqual(await state(page), first, backward + ' restores previous reveal state');
    }
    await page.keyboard.press('End');
    const last = await state(page);
    assert.equal(last.sid, await page.locator('#slides > .slide').last().getAttribute('data-sid'));
    assert.equal(last.step, last.steps);
    await page.keyboard.press('Home');
    assert.deepEqual(await state(page), first);
    await go(page, 2);
    await page.keyboard.press('Home');
    await page.locator('#bThumbs').click();
    assert.equal(await page.locator('#thumbs button[data-i]').count(), first.count);
    await page.locator('#thumbs button[data-i="1"]').click();
    assert.equal((await state(page)).sid, await page.locator('#slides > .slide').nth(1).getAttribute('data-sid'));
    await page.keyboard.press('Home');
    check(`${protocol === 'file' ? 'file://' : 'HTTP mock (file:// unverified)'} offline launch, presenter keys, reveals, contents and thumbnails`);

    const penButton = page.locator('#bPen');
    await penButton.focus();
    await page.keyboard.press('Enter');
    assert.equal(await penButton.getAttribute('aria-pressed'), 'true');
    assert(await penButton.evaluate(el => document.activeElement === el && el.matches(':focus-visible')));
    await page.keyboard.press('Space');
    assert.equal(await penButton.getAttribute('aria-pressed'), 'false');
    assert(await penButton.evaluate(el => document.activeElement === el));
    check('keyboard activation preserves visible focus and toggle state');

    await checkLocalKeyboard(page);
    check('classroom input, textarea, contenteditable and local widgets own their keyboard controls');

    await page.keyboard.press('b');
    assert(await page.locator('#black').isVisible());
    await page.keyboard.press('PageDown');
    assert.equal(await page.locator('#black').isVisible(), false);
    assert.deepEqual(await state(page), first, 'first presenter input exits black screen');
    await page.locator('#bMore').click();
    await page.locator('#tTheme').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.keyboard.press('h');
    assert(await page.locator('#bar').evaluate(el => el.classList.contains('hidden')));
    assert(await page.locator('#miniNav').isVisible());
    await page.locator('#handle').click();
    assert.equal(await page.locator('#bar').evaluate(el => el.classList.contains('hidden')), false);
    await page.locator('#bMore').click();
    await page.locator('#tBoard').click();
    assert(await page.locator('#stage').evaluate(el => el.classList.contains('board-mode')));
    assert.equal(await page.locator('#slides > .slide').count(), first.count);
    await draw(page, .4);
    assert((await inkSnapshot(page)).pixels > 0);
    await page.keyboard.press('PageDown');
    const board = await state(page);
    assert.equal(board.sid, first.sid, 'whiteboard retains the current course page');
    assert.equal(board.count, first.count);
    await page.locator('#bBoardExit').click();
    assert.equal((await inkSnapshot(page)).pixels, 0, 'whiteboard ink stays separate from slide ink');
    assert.deepEqual(await state(page), first);
    check('black screen, theme, hidden toolbar and independent whiteboard');

    await pen(page, true);
    await draw(page, .3);
    const one = await inkSnapshot(page);
    assert(one.pixels > 0);
    await draw(page, .5);
    assert((await inkSnapshot(page)).pixels > one.pixels);
    await page.locator('#bUndo').click();
    assert.deepEqual(await inkSnapshot(page), one, 'undo removes only the latest stroke');
    await page.locator('#bEraser').click();
    await draw(page, .3);
    assert.equal((await inkSnapshot(page)).pixels, 0, 'eraser removes the touched stroke');
    await page.locator('#bEraser').click();
    await draw(page, .3);
    await page.locator('#bClear').click();
    assert.equal((await inkSnapshot(page)).pixels, 0);
    const beforeInk = await storageSnapshot(page);
    await draw(page, .35);
    const savedInk = await inkSnapshot(page);
    await waitForStorageChange(page, beforeInk);
    await pen(page, false);
    await go(page, 1);
    assert.equal((await inkSnapshot(page)).pixels, 0, 'slide annotations are isolated by page');
    await page.keyboard.press('Home');
    assert.deepEqual(await inkSnapshot(page), savedInk);
    await page.reload();
    assert.deepEqual(await inkSnapshot(page), savedInk, 'annotations survive reload');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    check('pointer ink, eraser, undo, clear, per-page isolation and reload persistence');

    const interactiveIndex = await page.locator('#slides > .slide').evaluateAll(slides => slides.findIndex(slide => slide.querySelector('.lab')));
    assert(interactiveIndex >= 0, 'chapter has an interactive page to exercise copying');
    await go(page, interactiveIndex);
    await page.locator('#bEdit').click();
    const literalTitle = '<b>标题</b><a href="//x.invalid">链接</a>';
    await page.locator('#rTitle').fill(literalTitle);
    await page.locator('#rTitle').press('Enter');
    await page.locator('#ribbon [data-c="text"]').click();
    const marker = '共享框架回归：' + module;
    await page.keyboard.insertText(marker);
    await page.keyboard.press('Escape');
    await page.locator('#ribbon [data-c="pageMenu"]').click();
    await page.locator('#pop [data-p="dupPage"]').click();
    const duplicate = await state(page);
    const duplicateSid = duplicate.sid;
    assert.equal(duplicate.count, original.count + 1);
    assert.equal(await page.locator('#slides > .slide.active .layer .txt').filter({ hasText: marker }).count(), 1);
    await page.locator('#ribbon [data-c="exit"]').click();
    await checkCopiedLab(page);
    await checkLiteralTitle(page, interactiveIndex + 1, literalTitle);
    check('literal HTML-like titles stay text in footer, contents and thumbnails without external links');
    await page.reload();
    await restoreDraft(page);
    assert.equal((await state(page)).count, original.count + 1);
    const duplicateIndex = await page.locator('#slides > .slide').evaluateAll((slides, sid) => slides.findIndex(slide => slide.dataset.sid === sid), duplicateSid);
    assert.equal(duplicateIndex, interactiveIndex + 1);
    await go(page, duplicateIndex);
    await checkCopiedLab(page);
    assert.equal(await page.locator('#slides > .slide.active .layer .txt').filter({ hasText: marker }).count(), 1);
    await page.locator('#bEdit').click();
    const copyURL = await saveCopy(page, module + '-copy');
    check('object editing, page duplication, draft recovery and copied simulation');

    const fresh = await makeContext(browser, issues);
    try {
      const copy = await fresh.newPage();
      await copy.goto(copyURL);
      assert.equal((await state(copy)).count, original.count + 1);
      assert.equal(await copy.locator('#notice').isVisible(), false, 'export opens without the old local draft');
      assert((await inkSnapshot(copy)).pixels > 0, 'export embeds annotations for a fresh browser context');
      await go(copy, duplicateIndex);
      await checkCopiedLab(copy);
      await checkLiteralTitle(copy, duplicateIndex, literalTitle);
      await copy.locator('#bEdit').click();
      const object = copy.locator('#slides > .slide.active .layer .obj').filter({ hasText: marker });
      await object.dblclick();
      const editor = object.locator('.txt[contenteditable="true"]');
      await editor.waitFor();
      await editor.press('Control+End');
      await copy.keyboard.insertText('，副本可继续编辑');
      await copy.keyboard.press('Escape');
      assert.match(await object.textContent(), /副本可继续编辑/);
      const secondURL = await saveCopy(copy, module + '-copy-edited');
      const second = await makeContext(browser, issues);
      try {
        const reopened = await second.newPage();
        await reopened.goto(secondURL);
        await go(reopened, duplicateIndex);
        assert.match(await reopened.locator('#slides > .slide.active .layer').textContent(), /副本可继续编辑/);
      } finally { await second.close(); }
    } finally { await fresh.close(); }
    check('exported annotations and duplicated pages reopen offline and remain editable');

    for (const scenario of [
      { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 },
      { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25 },
      { viewport: { width: 800, height: 1280 }, deviceScaleFactor: 2, hasTouch: true }
    ]) {
      const display = await makeContext(browser, issues, scenario);
      try {
        const screen = await display.newPage();
        await screen.goto(coursewareURL(file));
        await checkFit(screen, scenario.viewport, scenario.deviceScaleFactor);
        const menuButton = screen.locator('#bMore');
        const idleShadow = await menuButton.evaluate(el => getComputedStyle(el).boxShadow);
        await menuButton.hover();
        assert.notEqual(await menuButton.evaluate(el => getComputedStyle(el).boxShadow), idleShadow,
          'mouse hover is visible even when touch is the primary input');
        await screen.mouse.move(0, 0);
        await screen.waitForFunction(shadow => getComputedStyle(document.querySelector('#bMore')).boxShadow === shadow, idleShadow);
        if (scenario.hasTouch) {
          const before = await state(screen);
          await screen.locator('#bNext').tap();
          assert.notDeepEqual(await state(screen), before, 'touch activates navigation');
          await screen.locator('#bPrev').tap();
          assert.deepEqual(await state(screen), before);
          await screen.locator('#bPen').tap();
          await screen.locator('#ink').tap({ position: { x: 80, y: 80 } });
          assert((await inkSnapshot(screen)).pixels > 0, 'native touch produces a pointer annotation');
          await screen.locator('#bClear').tap();
          assert.equal((await inkSnapshot(screen)).pixels, 0);
        }
      } finally { await display.close(); }
    }
    check('1280×720, 125%/150% display scaling, portrait viewport and native touch');
    assert.deepEqual(issues.errors, [], 'no browser script errors');
    assert.deepEqual(issues.external, [], 'no external runtime resource requests, even while offline');
    check('all contexts remain offline without external requests or script errors');
  } catch (error) {
    await page.screenshot({ path: path.join(output, module + '-failure.png') }).catch(() => {});
    throw error;
  } finally { await context.close(); }
}

(async () => {
  const browser = await chromium.launch({
    headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
  });
  try {
    for (const module of modules) {
      try { await checkModule(browser, module); }
      catch (error) { failures.push(module); console.error(`FAIL ${module}:`, error); }
    }
  } finally { await browser.close(); }
  console.log('Framework regression artifacts: ' + output);
  if (failures.length) throw new Error('Framework regression failed: ' + failures.join(', '));
})().catch(error => { console.error(error); process.exitCode = 1; });
