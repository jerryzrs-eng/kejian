// CHROMIUM_PATH=/usr/bin/chromium node tests/vibration-waves-reset.cjs
// Defaults to direct file://; COURSEWARE_PROTOCOL=http explicitly selects offline document interception.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const source = path.resolve(process.env.COURSEWARE_FILE || path.join(__dirname, '../dist/sc3.2-3-vibration-waves.html'));
const protocol = process.env.COURSEWARE_PROTOCOL || 'file';
assert(['file', 'http'].includes(protocol));

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const output = fs.mkdtempSync(path.join(os.tmpdir(), 'vibration-reset-'));
  try {
    const errors = [], external = [], documents = new Map();
    const urlFor = file => {
      if (protocol === 'file') return pathToFileURL(file).href;
      const url = 'http://courseware.invalid/' + encodeURIComponent(file); documents.set(url, file); return url;
    };
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, acceptDownloads: true, hasTouch: true });
    await context.setOffline(true);
    if (protocol === 'http') await context.route('http://courseware.invalid/**', route => {
      const file = documents.get(route.request().url());
      return file ? route.fulfill({ contentType: 'text/html;charset=utf-8', body: fs.readFileSync(file) }) : route.abort();
    });
    await context.addInitScript(() => { window.showSaveFilePicker = undefined; });
    context.on('page', page => {
      page.on('pageerror', e => errors.push(e.message));
      page.on('request', r => { if (/^(https?|wss?):/.test(r.url()) && !documents.has(r.url())) external.push(r.url()); });
    });
    const p = await context.newPage();
    await p.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
    await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
    await p.goto(urlFor(source));
    const go = async (page, sid) => {
      const i = await page.locator('#slides > .slide').evaluateAll((s, sid) => s.findIndex(x => x.dataset.sid === sid), sid);
      assert(i >= 0, sid); await page.locator('#bMore').click(); await page.locator('#tToc').click();
      await page.locator(`#toc [data-i="${i}"]`).click();
    };
    const active = '.slide.active ';
    const reset = p.locator(active + '.bX[data-k="reset"]');
    const run = p.locator(active + '.bX[data-k="run"]');
    const svg = () => p.locator(active + 'svg.circ').innerHTML();
    const setX = v => p.locator(active + 'input[type=range]').evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, v);

    assert.deepEqual(await p.locator('#slides > .slide').evaluateAll(slides => slides.filter(s => s.querySelector('.bX[data-k="reset"]')).map(s => s.dataset.sid)), ['v5', 'v9', 'w12']);
    await go(p, 'v5'); await setX(0.5); const phaseStart = await svg();
    await run.click(); await p.clock.runFor(600); assert.notEqual(await svg(), phaseStart);
    await reset.focus(); await p.keyboard.press('Enter'); assert.equal(await svg(), phaseStart);
    assert.equal(await run.textContent(), '▶ 播放'); assert.equal(await run.evaluate(el => el.classList.contains('on')), false);
    assert.equal(await p.locator(active + 'input[type=range]').inputValue(), '0.5');
    await p.clock.runFor(600); assert.equal(await svg(), phaseStart, 'phase stays paused after reset');
    await reset.click(); await run.click(); await p.clock.runFor(600); assert.notEqual(await svg(), phaseStart, 'phase can replay');
    await run.click(); await reset.click(); assert.equal(await svg(), phaseStart, 'reset also works when paused');
    assert.equal(await p.locator('#slides > .slide.active').getAttribute('data-sid'), 'v5');
    console.log('PASS 相位：运行/暂停后复位、保留相位差、同步播放按钮、键盘激活与再次播放');

    await go(p, 'v9'); await p.locator(active + '.tb[data-tab="l"]').click(); const pendulumStart = await svg();
    await p.locator(active + '.bX[data-k="go"]').click(); await p.clock.runFor(700); assert.notEqual(await svg(), pendulumStart);
    await reset.click(); assert.equal(await svg(), pendulumStart); await p.clock.runFor(600); assert.equal(await svg(), pendulumStart);
    assert.equal(await p.locator(active + '.tb.on').getAttribute('data-tab'), 'l');
    console.log('PASS 已有单摆复位：恢复释放前状态，保留比较条件');

    await go(p, 'w12'); await p.locator(active + '.bTags').click(); await p.locator(active + 'tr[data-row="fa"] td.nm').click();
    assert.equal(await run.textContent(), '■ 暂停'); assert.equal(await run.getAttribute('aria-pressed'), 'true');
    assert.equal(await p.locator(active + '.bSweep').count(), 0, 'Doppler has no automatic speed scan');
    const step = p.locator(active + '.bX[data-k="step"]');
    assert.equal(await step.getAttribute('title'), '每次前进 0.1 s');
    const sourceX = () => p.locator(active + 'svg.circ > circle.acf').getAttribute('cx').then(Number);
    for (const speed of [0, 0.5, 0.8]) {
      await setX(speed); await reset.click(); const start = await svg();
      await p.clock.runFor(1200); assert.notEqual(await svg(), start);
      await reset.tap(); assert.equal(await svg(), start, 'clears emitted fronts and returns the source to its start');
      assert.equal(await p.locator(active + 'input[type=range]').inputValue(), String(speed));
      assert.equal(await p.locator(active + '.bTags').evaluate(el => el.classList.contains('on')), true);
      assert.equal(await p.locator(active + 'tr[data-row="fa"]').evaluate(el => el.classList.contains('focus')), true);
      await p.clock.runFor(300); assert.notEqual(await svg(), start, 'automatic emission resumes');
    }
    console.log('PASS 多普勒：静止/移动/最大速度复位，保留参数与揭晓/高亮，无连续变化，触屏可用');

    await setX(0.5); await reset.click(); const dopplerStart = await svg();
    await p.clock.runFor(900); const moving = await svg(); assert.notEqual(moving, dopplerStart);
    await run.tap(); assert.equal(await run.textContent(), '▶ 继续'); assert.equal(await run.getAttribute('aria-pressed'), 'false');
    await p.clock.runFor(900); assert.equal(await svg(), moving, 'pause freezes the source and all wavefronts');
    assert.equal(await p.locator(active + 'input[type=range]').inputValue(), '0.5');
    assert.equal(await p.locator(active + '.bTags').evaluate(el => el.classList.contains('on')), true);
    assert.equal(await p.locator(active + 'tr[data-row="fa"]').evaluate(el => el.classList.contains('focus')), true);
    await run.focus(); await p.keyboard.press('Enter'); assert.equal(await svg(), moving, 'continue keeps the elapsed time');
    assert.equal(await run.getAttribute('aria-pressed'), 'true'); await p.clock.runFor(600); assert.notEqual(await svg(), moving);
    await run.click(); await setX(0.8); const changedWhilePaused = await svg(); await p.clock.runFor(600);
    assert.equal(await svg(), changedWhilePaused, 'manual speed changes do not resume animation');
    assert.equal(await p.locator(active + 'input[type=range]').inputValue(), '0.8'); await setX(0.5);
    await reset.click(); assert.equal(await svg(), dopplerStart); assert.equal(await run.textContent(), '■ 暂停');
    await p.clock.runFor(600); assert.notEqual(await svg(), dopplerStart, 'reset resumes automatic emission');
    console.log('PASS 多普勒暂停：画面冻结，触屏/键盘继续保持进度，调速保持暂停，复位恢复播放');

    await reset.click();
    for (let n = 1; n <= 3; n++) {
      await step.click(); assert.equal(await sourceX(), 230 + n * 5.5, '0.1 s advances a source moving at 0.5 wave speed by 5.5 SVG units');
      assert.equal(await run.textContent(), '▶ 继续'); const snapshot = await svg();
      await p.clock.runFor(600); assert.equal(await svg(), snapshot, 'each step remains paused');
    }
    await run.click(); await p.clock.runFor(600); const beforeStep = await sourceX();
    await step.tap(); assert(Math.abs(await sourceX() - beforeStep - 5.5) < .11, 'stepping during playback first pauses, then advances 0.1 s');
    const afterStep = await svg(); await p.clock.runFor(600); assert.equal(await svg(), afterStep);
    await setX(0.8); await reset.click(); await step.evaluate((button, count) => { for (let n = 0; n < count; n++) button.click(); }, 53);
    assert.equal(await sourceX(), 696.4); await step.click(); assert.equal(await sourceX(), 230, 'step shares the automatic animation boundary restart');
    assert.equal(await run.textContent(), '▶ 继续');
    console.log('PASS 多普勒步进：每次 0.1 s，连点及播放中步进均保持暂停，越界规则与自动动画一致');

    for (const viewport of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }, { width: 1366, height: 768 }]) {
      await p.setViewportSize(viewport);
      for (const scheme of ['light', 'dark']) {
        await p.emulateMedia({ colorScheme: scheme });
        for (const sid of ['v5', 'v9', 'w12']) {
          await go(p, sid);
          assert(await reset.isVisible());
          assert(await p.locator(active + '.crow').evaluate(row => {
            const bounds = row.getBoundingClientRect(), buttons = [...row.querySelectorAll('button')].map(b => b.getBoundingClientRect());
            return buttons.every(b => b.left >= bounds.left - 1 && b.right <= bounds.right + 1 && b.top >= bounds.top - 1 && b.bottom <= bounds.bottom + 1) &&
              buttons.every((b, i) => buttons.slice(i + 1).every(c => b.right <= c.left + 1 || c.right <= b.left + 1));
          }), sid + ' controls fit on one row');
        }
      }
    }
    console.log('PASS 仅三页提供复位；三种分辨率、深浅色按钮均无重叠/换行/溢出');

    await p.locator('#bEdit').click(); const pending = p.waitForEvent('download');
    await p.locator('#ribbon [data-c="save"]').click();
    const copy = path.join(output, 'saved.html'); await (await pending).saveAs(copy);
    const q = await context.newPage(); await q.goto(urlFor(copy)); await go(q, 'v5');
    assert.equal(await q.locator(active + '.bX[data-k="reset"]').count(), 1);
    await q.locator(active + '.bX[data-k="reset"]').click();
    assert.equal(await q.locator(active + '.bX[data-k="run"]').textContent(), '▶ 播放');
    await go(q, 'w12'); await q.locator(active + '.bX[data-k="reset"]').click();
    assert.equal(await q.locator(active + 'tr[data-row="fa"] .num').textContent(), '1.00');
    const savedRun = q.locator(active + '.bX[data-k="run"]');
    assert.equal(await savedRun.textContent(), '■ 暂停'); await savedRun.click();
    assert.equal(await savedRun.textContent(), '▶ 继续'); assert.equal(await savedRun.getAttribute('aria-pressed'), 'false');
    assert.equal(await q.locator(active + '.bSweep').count(), 0);
    await q.locator(active + '.bX[data-k="step"]').click(); assert.equal(await savedRun.textContent(), '▶ 继续');
    assert.deepEqual(errors, []); assert.deepEqual(external, []);
    console.log('PASS 导出副本重开后复位可用，无脚本错误/外部请求；protocol=' + protocol);
  } finally {
    await browser.close(); fs.rmSync(output, { recursive: true, force: true });
  }
})().catch(e => { console.error(e); process.exit(1); });
