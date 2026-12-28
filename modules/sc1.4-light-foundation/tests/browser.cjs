// npm run check -- sc1.4-light-foundation 后执行。只拦截文档请求，不启动服务器。
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const dist = path.resolve(__dirname, '../../../dist');
const file = path.join(dist, 'sc1.4-light-foundation.html');
const url = 'http://courseware.invalid/light-foundation.html';
const lesson = [
  ['r1', 'fish', 3], ['r-angles', 'angles', 3], ['r-data', 'samples', 3],
  ['r-law', 'law', 3], ['r2', 'nidx', 3],
  ['ex-index-pair', 'indexPair', 3], ['ex-index-vacuum', 'indexVacuum', 3],
  ['r3', 'pins', 3], ['r-measure', 'slab', 3],
  ['ex-oil-a', 'oil', 2], ['ex-oil-b', 'oilCalc', 4], ['ex-tank', 'tank', 3]
];

async function checkDeck(page) {
  // 比较挂载前的原始页面。编辑器启动时会改写正文，SVG 也会生成新的渐变 ID。
  const [main, branch] = await page.evaluate(files => files.map(html => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const slides = [...doc.querySelectorAll('#slides > .slide')];
    return slides.slice(slides.findIndex(s => s.dataset.sid === 't1')).map(s => s.outerHTML);
  }), [path.join(dist, 'sc1.4-light.html'), file].map(f => fs.readFileSync(f, 'utf8')));
  assert.equal(main.length, 24);
  assert.deepEqual(branch, main, '第 2 节至本章小结应与主线相同');
  assert.match(await page.title(), /基础支线/);
  assert.match(await page.locator('meta[name=sjbz-doc]').getAttribute('content'), /light-foundation/);
  const slides = page.locator('#slides > .slide');
  assert.equal(await slides.count(), 37);
  const labs = await slides.evaluateAll((nodes, count) => nodes.slice(1, 1 + count).map(s => {
    const host = s.querySelector('.labhost');
    return [s.dataset.sid, host.dataset.lab, Number(host.dataset.steps)];
  }), lesson.length);
  assert.deepEqual(labs, lesson);
}

function inspectFrame(slide) {
  const svg = slide.querySelector('svg.optic');
  const issues = [];
  if (!svg?.childElementCount || /NaN|Infinity|undefined/.test(slide.innerHTML)) issues.push('图示或数值异常');
  const screen = slide.getBoundingClientRect();
  const parts = '.obj:not(.a-hide), .opt-control, .opt-options, .opt-note, .lab button, svg.optic, svg.optic text';
  for (const el of slide.querySelectorAll(parts)) {
    const frame = el.matches('text') ? svg.getBoundingClientRect() : screen;
    const box = el.getBoundingClientRect();
    if (box.width && (box.left < frame.left - 1 || box.top < frame.top - 1 ||
        box.right > frame.right + 1 || box.bottom > frame.bottom + 1)) {
      issues.push(el.textContent.trim().slice(0, 48) || el.tagName);
    }
  }
  return {
    sid: slide.dataset.sid, step: document.querySelectorAll('#dots .dot.on').length,
    last: document.querySelectorAll('#dots .dot').length, issues
  };
}

async function walk(page) {
  const slide = page.locator('#slides > .slide.active');
  await page.locator('#bThumbs').tap();
  const visible = await page.locator('#thumbs').evaluate(panel => {
    const frame=panel.getBoundingClientRect();
    return Array.from(panel.querySelectorAll('.ti')).filter(tile=>{
      const r=tile.getBoundingClientRect();
      return r.top>=frame.top && r.bottom<=frame.bottom;
    }).length;
  });
  assert.equal(visible, 9);
  await page.locator('#bThumbs').tap();
  await slide.locator('.secMap [data-sid=r1]').tap();
  const frames = lesson.flatMap(([sid, , last]) =>
    Array.from({length: last + 1}, (_, step) => ({sid, step, last, issues: []})));
  for (const expected of frames) {
    assert.deepEqual(await slide.evaluate(inspectFrame), expected);
    const read = await slide.locator('.lab').textContent();
    if (expected.sid === 'r1' && [1, 2].includes(expected.step)) {
      assert.match(read, /反射光线/);
      if (expected.step === 2) assert.match(read, /法线/);
      assert.match(read, /折射光线/);
    } else {
      assert.doesNotMatch(read, /反射/, expected.sid + ' ' + expected.step);
    }
    if (expected.sid === 'r1' && expected.step === 3) assert.match(read, /视位置|虚像|看到的位置/);
    await page.keyboard.press('PageDown');
  }
  assert.equal(await slide.getAttribute('data-sid'), 't1');
  for (const expected of frames.reverse()) {
    await page.keyboard.press('PageUp');
    assert.deepEqual(await slide.evaluate(inspectFrame), expected);
  }
  await page.keyboard.press('Home');
}

// 用实际指针从物体中心拖出，覆盖舞台缩放、SVG 重绘和指针捕获。
async function drag(page, target, dx, whileHeld) {
  const box = await target.boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  try {
    await page.mouse.move(x + dx, y, {steps: 6});
    if (whileHeld) await whileHeld();
  } finally {
    await page.mouse.up();
  }
}

async function dragPins(page, lab, slider) {
  const pin = name => lab.locator(`[data-pin="${name}"]`);
  const initial = Number(await slider.inputValue());
  await drag(page, pin('A').locator('rect'), 32);
  const smaller = Number(await slider.inputValue());
  assert(smaller < initial, '向右拖 A 应减小入射角');
  await drag(page, pin('B').locator('rect'), -32);
  const angle = Number(await slider.inputValue());
  assert(angle > smaller, '向左拖 B 应增大入射角');

  // 圆窗中各针头的水平位移。只应有被拖的一根错开，松手后恢复遮挡。
  const offsets = () => lab.locator('g[clip-path] > g').evaluateAll(
    nodes => nodes.map(node => node.transform.baseVal.getItem(0).matrix.e));
  const aligned = [0, 0, 0, 0];
  assert.deepEqual(await offsets(), aligned);
  for (const [name, index] of [['C', 2], ['D', 3]]) {
    const origin = await pin(name).getAttribute('transform');
    await drag(page, pin(name).locator('rect'), 36, async () => {
      const moved = await offsets();
      assert(moved[index] > 0, name + ' 在圆窗中应向右偏移');
      assert.deepEqual(moved.filter((_, i) => i !== index), [0, 0, 0]);
      assert.notEqual(await pin(name).getAttribute('transform'), origin);
    });
    assert.deepEqual(await offsets(), aligned);
    assert.equal(await pin(name).getAttribute('transform'), origin);
    assert.equal(Number(await slider.inputValue()), angle);
  }
}

async function interactions(page) {
  const slide = page.locator('#slides > .slide.active');
  const lab = slide.locator('.lab');
  const slider = lab.locator('input[type=range]');
  const read = async () => (await lab.textContent()).replace(/[\s\u200b]/g, '');
  const next = () => page.keyboard.press('PageDown');
  async function go(sid, step = 0) {
    const index = lesson.findIndex(row => row[0] === sid) + 1;
    await page.locator('#bMore').tap();
    await page.locator('#tToc').tap();
    await page.locator(`#tocList [data-i="${index}"]`).tap();
    assert.equal(await slide.getAttribute('data-sid'), sid);
    for (let i = 0; i < step; i++) await next();
  }
  async function adjust(angle) {
    await slider.evaluate((el, x) => {
      el.value = x;
      el.dispatchEvent(new Event('input', {bubbles: true}));
    }, angle);
    assert.equal(await slider.inputValue(), String(angle));
    assert.deepEqual((await slide.evaluate(inspectFrame)).issues, [], '入射角 ' + angle);
  }
  async function choose(value) {
    await lab.locator(`button[data-choice="${value}"]`).tap();
    assert.equal(await lab.locator('[data-choice][aria-pressed=true]').getAttribute('data-choice'), value);
    assert.deepEqual((await slide.evaluate(inspectFrame)).issues, [], value);
  }
  await go('r-angles');
  assert.equal(await slider.inputValue(), '45');
  await drag(page, lab.locator('[data-emitter]'), -70);
  assert(Number(await slider.inputValue()) > 45, '拖动激光笔应改变入射角');
  await lab.locator('button[data-reset]').tap();
  assert.equal(await slider.inputValue(), '45');
  await slider.tap();
  assert.notEqual(await slider.inputValue(), '45');
  await next();
  assert.equal(await page.locator('#dots .dot.on').count(), 1, '触控后应能立即用翻页笔继续');
  await next();
  await adjust(60);
  assert.match(await read(), /40\.6°/);
  await next();
  assert.equal(await slider.inputValue(), '0');
  for (const angle of [0, 45, 80]) await adjust(angle);

  await go('r-data');
  assert.equal(await lab.locator('tbody tr').count(), 1);
  await next();
  assert.equal(await lab.locator('tbody tr').count(), 4);
  assert.equal(await lab.locator('th').count(), 2);
  await next();
  assert.equal(await lab.locator('th').count(), 3);
  await next();
  assert.equal(await lab.locator('th').count(), 4);
  await adjust(0);
  assert.deepEqual(await lab.locator('tbody tr:last-child td').allTextContents(), ['0°','0°','—','—']);
  for (const angle of [0, 30, 80, 60]) await adjust(angle);
  assert.match(await read(), /40\.6°/);
  assert.match(await read(), /1\.33/);
  await go('r-law', 3);
  assert.equal(await lab.locator('[aria-pressed=true]').getAttribute('data-choice'),'reverse');
  assert.match(await read(), /0\.75/);
  await choose('forward');
  assert.match(await read(), /1\.33/);
  await choose('reverse');
  await go('r2', 3);
  for (const [material, n] of [['water', 1.33], ['glass', 1.5], ['diamond', 2.42]]) {
    await choose(material);
    assert((await read()).includes((3 / n).toFixed(2) + '×108m/s'), material);
  }

  for (const [sid, directions, sines, answers] of [
    ['ex-index-pair', ['forward','reverse','reverse','reverse'], [.8,.6], ['4/3','3/4','2.00']],
    ['ex-index-vacuum', ['reverse','reverse','forward','forward'], [Math.SQRT1_2,.5], ['√2','√2/2','√2']]
  ]) {
    await go(sid);
    const visible = slide.locator('.obj:not(.a-hide)');
    const results = visible.locator('.results');
    assert.equal(await lab.locator('[data-emitter]').count(), 0);
    for (const [step, direction] of directions.entries()) {
      if (step) await next();
      assert.equal(await visible.locator('.item').count(), Math.min(step+1,3));
      assert.equal(await results.count(), step===3 ? 1 : 0);
      assert.equal(await lab.locator('[aria-pressed=true]').getAttribute('data-choice'), direction);
      // 由入射光线的实际起点核对光源一侧和角度。
      const start = await lab.locator('svg.optic > g > path.wr').evaluate(p => {
        const {x,y} = p.getPointAtLength(0);
        return {below:y>340, sine:Math.abs(x-480)/p.getTotalLength()};
      });
      assert.equal(start.below, direction==='reverse');
      assert(Math.abs(start.sine-sines[Number(start.below)])<.001);
    }
    const values = await results.locator(':scope > span').evaluateAll(rows => rows.map(row => {
      const fraction = row.querySelector('.fr');
      return fraction ? Array.from(fraction.children, part => part.textContent).join('/')
        : row.lastChild.textContent;
    }));
    assert.deepEqual(values, answers);
    await page.keyboard.press('PageUp');
    await choose(directions[0]);
    await choose(directions[3]);
    assert.equal(await results.count(),0);
  }

  await go('r3');
  for (const count of [2, 3, 4]) {
    await next();
    assert.equal(await lab.locator('[data-pin]').count(), count);
  }
  const paperFont = async () => lab.locator('.optic text').evaluateAll(labels =>
    labels.every(el => getComputedStyle(el).fontFamily.includes('Lab Notes')));
  assert.equal(await paperFont(), false, '插针页沿用原字体');
  await dragPins(page, lab, slider);
  for (const angle of [10, 70, 60]) await adjust(angle);
  await next();
  assert.equal(await slide.getAttribute('data-sid'), 'r-measure');
  assert.equal(await slider.inputValue(), '60');
  await next();
  assert.doesNotMatch(await read(), /35\.3°|1\.50/);
  await next();
  assert.match(await read(), /35\.3°/);
  assert.doesNotMatch(await read(), /1\.50/);
  await next();
  assert.match(await read(), /1\.50/);
  assert(await paperFont(), '第 10 页纸上的标注和读数应使用手写体');
  assert(await page.evaluate(async () => {
    const faces = await document.fonts.load('38px "Lab Notes"', 'θ = 28.1°');
    return faces.length === 1 && faces[0].status === 'loaded';
  }), '断网时应能加载内嵌手写字形');
  for (const angle of [10, 70]) await adjust(angle);
  await lab.locator('button[data-reset]').tap();
  assert.equal(await slider.inputValue(), '45');

  await go('ex-oil-a');
  const selected = lab.locator('[aria-pressed=true]');
  assert.equal(await selected.textContent(), '空桶');
  await next();
  assert.equal(await selected.textContent(), '半桶油');
  await choose('empty');
  await choose('half');
  await go('ex-oil-b', 2);
  assert.match(await read(), /45°/);
  await go('ex-tank', 2);
  assert.match(await read(), /51\.4°/);
  assert.doesNotMatch(await read(), /103°/);
  await next();
  assert.match(await read(), /103°/);
}

(async () => {
  const executablePath = process.env.CHROMIUM_PATH || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
  const browser = await chromium.launch({executablePath});
  try {
    const errors = [];
    const page = await browser.newPage({viewport: {width: 1920, height: 1080}, hasTouch: true, offline: true});
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('request', req => { if (req.url() !== url) errors.push(req.url()); });
    await page.route(url, route => route.fulfill({path: file, contentType: 'text/html;charset=utf-8'}));
    await page.goto(url);
    await page.addStyleTag({content: '*{animation:none!important;transition:none!important}'});
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(errors, []);
    await checkDeck(page);
    await walk(page);
    await page.setViewportSize({width: 1280, height: 800});
    await page.emulateMedia({colorScheme: 'dark'});
    await walk(page);
    await interactions(page);
    assert.deepEqual(errors, []);
    console.log('PASS 37 页、后 24 页与主线一致、折射全步骤双向放映、布局、触控、激光笔和四针拖动及离线 HTTP 拦截验证');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
