// CHROMIUM_PATH=/usr/bin/chromium node tests/presentation-tools.cjs
// Exercise real presenter/editor controls against local HTML fulfilled over HTTP.
// All browser contexts stay offline; this does not claim file:// coverage.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const dist = path.resolve(process.env.COURSEWARE_DIST || path.join(__dirname, '../dist'));
const failures = [];

async function lesson(browser, module, check) {
  const file = path.join(dist, module + '.html');
  assert(fs.existsSync(file), 'Missing build: ' + file);
  const url = 'http://courseware.invalid/lesson';
  const issues = { errors: [], external: [] };
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, colorScheme: 'light' });
  await context.setOffline(true);
  await context.route('**/*', route => route.request().url() === url
    ? route.fulfill({ contentType: 'text/html;charset=utf-8', body: fs.readFileSync(file) })
    : route.abort());
  const page = await context.newPage();
  page.on('pageerror', error => issues.errors.push(error.message));
  page.on('request', request => { if (request.url() !== url) issues.external.push(request.url()); });
  page.on('dialog', dialog => dialog.type() === 'beforeunload' ? dialog.accept() : dialog.dismiss());
  try {
    await page.goto(url);
    await page.locator('#slides > .slide.active').waitFor();
    await check(page);
    assert.deepEqual(issues.errors, [], 'No browser script errors');
    assert.deepEqual(issues.external, [], 'No external resource requests');
  } finally { await context.close(); }
}

async function fullscreenState(page, expected, trigger) {
  try {
    await page.waitForFunction(value => !!(document.fullscreenElement || document.webkitFullscreenElement) === value, expected, { timeout: 4000 });
  } catch (error) {
    const diagnostic = await page.evaluate(() => ({
      enabled: document.fullscreenEnabled,
      hasRequest: typeof document.documentElement.requestFullscreen,
      active: !!document.fullscreenElement,
      toast: document.querySelector('#toast').textContent,
      busy: document.querySelector('#tFull').getAttribute('aria-busy')
    }));
    throw new Error(trigger + ': browser failed to ' + (expected ? 'enter' : 'exit') + ' real fullscreen; ' + JSON.stringify(diagnostic), { cause: error });
  }
  assert.equal(await page.locator('#tFull').getAttribute('aria-pressed'), String(expected));
  assert.match(await page.locator('#tFull').getAttribute('aria-label'), expected ? /退出全屏/ : /进入全屏/);
}

async function checkInk(page) {
  await page.locator('#bPen').click();
  const result = await page.locator('#ink').evaluate(async canvas => {
    const box = canvas.getBoundingClientRect(), ctx = canvas.getContext('2d');
    function send(type, [x, y], id = 1, batch) {
      const event = new PointerEvent(type, {pointerId: id, pointerType: id === 1 ? 'touch' : 'pen',
        clientX: box.left + x, clientY: box.top + y, bubbles: true, cancelable: true});
      if (batch) event.getCoalescedEvents = () => batch.map(([x, y]) => ({clientX: box.left + x, clientY: box.top + y}));
      canvas.dispatchEvent(event);
    }
    // Repeatable slow stroke in screen pixels, with quantisation noise and a single bad reading.
    send('pointerdown', [100, 100]);
    const samples = Array.from({length: 100}, (_, i) => [101 + i, 100 + (i === 49 ? 16 : [1, -2, 2, -1][i % 4])]);
    samples.push([202, 100]);
    send('pointermove', samples.at(-1), 1, samples);
    await new Promise(requestAnimationFrame);
    const preview = canvas.toDataURL();
    const tipVisible = ctx.getImageData(199, 100, 1, 1).data[3] > 0;
    send('pointerup', samples.at(-1));
    const samePath = canvas.toDataURL() === preview;

    send('pointerdown', [100, 180]);
    for (const dx of [0, 1, -1, 1, 0]) send('pointermove', [100 + dx, 180]);
    send('pointerup', [100, 180]);

    // Interleave a fast right-angle pen stroke and a short touch stroke.
    send('pointerdown', [100, 220], 2);
    send('pointermove', [150, 220], 2);
    send('pointerdown', [100, 300]);
    send('pointermove', [150, 260], 2);
    send('pointermove', [104, 300]);
    await new Promise(requestAnimationFrame);
    const historyVisible = ctx.getImageData(130, 100, 1, 1).data[3] > 0;
    const multiPreview = canvas.toDataURL();
    send('pointerup', [150, 260], 2);
    send('pointerup', [104, 300]);
    const stableTips = canvas.toDataURL() === multiPreview;

    // A spike can span a paint frame and return only on release.
    send('pointerdown', [100, 340]);
    send('pointermove', [100, 370]);
    await new Promise(requestAnimationFrame);
    const flash = ctx.getImageData(100, 360, 1, 1).data[3] > 0;
    send('pointerup', [101, 340]);
    const doc = document.querySelector('meta[name="sjbz-doc"]').content;
    const sid = document.querySelector('.slide.active').dataset.sid;
    const strokes = JSON.parse(localStorage.getItem('sjbz_ink_' + doc)).pages['s' + sid];
    const points = strokes.map(s => s.pts.map(([x,y]) => [x * box.width / 1920, y * box.height / 1008]));
    return {tipVisible, samePath, historyVisible, stableTips, flash, points};
  });
  const [line, dot, corner, short, lift] = result.points;
  const maxError = Math.max(...line.map(([,y]) => Math.abs(y - 100)));
  assert(maxError < 1.5, 'isolated spike and jitter filtered, max deviation ' + maxError);
  assert(result.tipVisible && result.samePath, 'live curve reaches the pen and matches the released stroke');
  assert.equal(dot.length, 1, 'stationary touch stays a dot');
  assert(result.historyVisible, 'previous ink remains visible during multi-pointer input');
  assert(result.stableTips, 'short strokes and corners do not shift on release');
  assert(!result.flash && lift.length === 1, 'no stray line on screen or in storage when lifting');
  assert(corner.some(([x,y]) => Math.hypot(x - 150, y - 220) < 1), 'preserve fast corner');
  assert(Math.abs(corner.at(-1)[1] - 260) < 1 && Math.abs(short.at(-1)[0] - 104) < 1, 'independent tips');
}

async function checkFullscreen(page) {
  await page.locator('#tFull').click();
  await fullscreenState(page, true, 'Fullscreen button');
  await page.keyboard.press('F11');
  await fullscreenState(page, false, 'F11');
  await page.keyboard.press('F11');
  await fullscreenState(page, true, 'F11');
  await page.locator('#tFull').click();
  await fullscreenState(page, false, 'Fullscreen button');
}

async function checkSpotlight(page) {
  await page.locator('#bSpot').click();
  assert.equal(await page.locator('#bSpot').getAttribute('aria-pressed'), 'true');
  const overlay = await page.locator('#spotlight').boundingBox();
  assert(overlay, 'Spotlight overlay is visible');
  const start = { x: overlay.x + overlay.width * .2, y: overlay.y + overlay.height * .2 };
  const end = { x: overlay.x + overlay.width * .6, y: overlay.y + overlay.height * .7 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(end.x, end.y, { steps: 10 });
  await page.mouse.up();
  const rectangle = await page.locator('#spotRect').boundingBox();
  assert(rectangle, 'Dragging creates a visible spotlight rectangle');
  for (const [property, expected] of Object.entries({ x: start.x, y: start.y, width: end.x - start.x, height: end.y - start.y }))
    assert(Math.abs(rectangle[property] - expected) < 2, 'Spotlight rectangle follows pointer ' + property);
  await page.locator('#bSpot').click();
  assert.equal(await page.locator('#bSpot').getAttribute('aria-pressed'), 'false');
  assert.equal(await page.locator('#spotlight').isVisible(), false);
  assert.equal(await page.locator('#spotRect').isVisible(), false);
}

async function firstTextStyle(object) {
  return object.evaluate(element => {
    const text = document.createTreeWalker(element.querySelector('.txt'), NodeFilter.SHOW_TEXT).nextNode();
    const style = getComputedStyle(text.parentElement);
    return { size: parseFloat(style.fontSize), weight: Number(style.fontWeight) };
  });
}

async function checkEditor(page) {
  await page.locator('#bEdit').click();
  const previousCount = await page.locator('.slide.active .obj').count();
  await page.locator('#ribbon [data-c="text"]').click();
  const marker = '工具验证：字号与公式';
  await page.keyboard.insertText(marker);
  await page.keyboard.press('Escape');
  const object = page.locator('.slide.active .obj').filter({ hasText: marker });
  assert.equal(await object.count(), 1);
  assert.equal(await page.locator('.slide.active .obj').count(), previousCount + 1);
  const initial = await firstTextStyle(object);
  await page.locator('#ribbon [data-c="fsUp"]').click();
  assert((await firstTextStyle(object)).size > initial.size, 'Increase size changes the actual text');
  await page.locator('#ribbon [data-c="fsDn"]').click();
  assert.equal((await firstTextStyle(object)).size, initial.size, 'Decrease size restores the preceding size');
  await page.locator('#ribbon [data-c="bold"]').click();
  assert((await firstTextStyle(object)).weight >= 700, 'Bold affects the actual text');
  await page.locator('#ribbon [data-c="bold"]').click();
  assert.equal((await firstTextStyle(object)).weight, initial.weight, 'Second bold click restores normal weight');
  await object.dblclick();
  await object.locator('[contenteditable="true"]').press('Control+End');
  await page.locator('#ribbon [data-c="formula"]').click();
  await page.locator('#fxIn').fill('v=s/t');
  await page.locator('#fxOk').click();
  const formula = object.locator('.fm[data-src="v=s/t"]');
  assert.equal(await formula.count(), 1, 'Formula is inserted into the existing text object');
  assert.equal(await formula.locator('.fr').count(), 1, 'Formula renders a fraction');
  assert.match(await formula.textContent(), /v.*s.*t/);
  assert.match(await object.textContent(), new RegExp(marker));
  await page.keyboard.press('Escape');
  await page.locator('#ribbon [data-c="exit"]').click();
}

async function navigate(page, index) {
  await page.locator('#bMore').click();
  await page.locator('#tToc').click();
  await page.locator('#toc [data-i="' + index + '"]').click();
}

async function frames(page, count = 5) {
  await page.evaluate(count => new Promise(resolve => {
    function next() { if (--count <= 0) resolve(); else requestAnimationFrame(next); }
    requestAnimationFrame(next);
  }), count);
}

async function flowPainted(flow) {
  // A vertical SVG path has a zero-width geometry box, so Playwright's generic
  // isVisible() can return false even while its 8px stroke is painted.
  return flow.evaluate(element => {
    const style = getComputedStyle(element), svg = element.closest('svg').getBoundingClientRect();
    return style.display !== 'none' && style.visibility === 'visible' &&
      style.stroke !== 'none' && parseFloat(style.strokeWidth) > 0 && svg.width > 0 && svg.height > 0;
  });
}

async function checkFlow(page) {
  const index = await page.locator('#slides > .slide').evaluateAll(slides => slides.findIndex(slide => slide.querySelector('.lab .flow')));
  assert(index >= 0, 'Chapter contains a current-animation experiment');
  await navigate(page, index);
  const slider = page.locator('.slide.active .lab input[type="range"]').first();
  // The EM experiment starts at zero current. Native range keys select a nonzero
  // current without reaching into its model; circuit parameters also stay valid.
  await slider.focus();
  await slider.press('End');
  const flow = page.locator('.slide.active .lab .flow').first();
  assert.equal(await flowPainted(flow), false, 'Current animation starts disabled');
  await page.locator('#bMore').click();
  await page.locator('#tFlow').click();
  assert.equal(await page.locator('#tFlow').getAttribute('aria-pressed'), 'true');
  assert.equal(await flowPainted(flow), true);
  const offset = await flow.evaluate(element => getComputedStyle(element).strokeDashoffset);
  await page.waitForFunction(before => {
    const element = document.querySelector('.slide.active .lab .flow');
    return getComputedStyle(element).strokeDashoffset !== before;
  }, offset, { timeout: 3000 });
  await page.locator('#tFlow').click();
  assert.equal(await flowPainted(flow), false);
  const stopped = await flow.evaluate(element => getComputedStyle(element).strokeDashoffset);
  await frames(page);
  assert.equal(await flow.evaluate(element => getComputedStyle(element).strokeDashoffset), stopped, 'Switching animation off stops its tick updates');
  await page.locator('#tFlow').click();
  assert.equal(await flowPainted(flow), true);
  await page.locator('#tBoard').click();
  assert.equal(await page.locator('#stage').evaluate(element => element.classList.contains('board-mode')), true);
  assert.equal(await page.locator('#tFlow').isDisabled(), true, 'Chapter current control is disabled on the whiteboard');
  const boardOffset = await flow.evaluate(element => getComputedStyle(element).strokeDashoffset);
  await frames(page);
  assert.equal(await flow.evaluate(element => getComputedStyle(element).strokeDashoffset), boardOffset, 'Whiteboard pauses chapter animation');
  await page.locator('#bBoardExit').click();
  assert.equal(await page.locator('#tFlow').isDisabled(), false);
  assert.equal(await page.locator('#tFlow').getAttribute('aria-pressed'), 'true', 'Returning from whiteboard retains the selected animation');
  assert.equal(await flowPainted(flow), true);
  await page.waitForFunction(before => getComputedStyle(document.querySelector('.slide.active .lab .flow')).strokeDashoffset !== before, boardOffset, { timeout: 3000 });
}

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  try {
    for (const [module, label, check] of [
      ['sc1.4-light', 'touch and pen ink at 1920×1080', checkInk],
      ['circuit', 'touch and pen ink at 960×540', async page => {
        await page.setViewportSize({width: 960, height: 540});
        await checkInk(page);
      }],
      ['sc1.4-light', 'real fullscreen button and F11 enter/exit', checkFullscreen],
      ['sc1.4-light', 'pointer-drawn rectangular spotlight and close', checkSpotlight],
      ['sc1.4-light', 'text size, bold toggle and rendered formula insertion', checkEditor],
      ['circuit', 'current animation ticks, toggles and whiteboard pause/resume', checkFlow],
      ['c3.13-electromagnetism', 'current animation ticks, toggles and whiteboard pause/resume', checkFlow]
    ]) {
      try { await lesson(browser, module, check); console.log('PASS ' + module + ': ' + label + '; offline, no external requests or script errors'); }
      catch (error) { failures.push(module + ': ' + label); console.error('FAIL ' + module + ': ' + label + '\n' + error.stack); }
    }
  } finally { await browser.close(); }
  if (failures.length) throw new Error(failures.length + ' presentation tool check(s) failed: ' + failures.join('; '));
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
