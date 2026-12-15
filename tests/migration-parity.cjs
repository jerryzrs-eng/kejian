// CHROMIUM_PATH=/usr/bin/chromium node tests/migration-parity.cjs [module-id ...]
// Compare teaching output with the preserved HTML at every page/reveal step.
// HTTP routes serve only local files and the browser remains offline: this is
// reproducible browser parity coverage, not a claim of direct file:// coverage.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createHash } = require('node:crypto');
const { chromium } = require('playwright');
const { ROOT, manifests } = require('../scripts/build.cjs');

const requested = process.argv.slice(2);
// Pin the published lessons that match the pre-editor-update teaching content.
// Older originals still run independently in the legacy regression suite.
const releases = {
  'c3.13-electromagnetism': '电磁感应与电磁波初步课件_v1.3.14.html',
  circuit: '闭合电路动态分析课件_v2.0.8.html',
  'sc1.1-momentum-conservation': '动量守恒定律课件_v1.1.4.html',
  'sc1.2-3-vibration-waves': 'sc1.2-3-vibration-waves_v1.0.1.html',
  'sc1.4-light': 'sc1.4-light_v1.0.1.html',
  'sc2.1-magnetic-forces': 'sc2.1-magnetic-forces_v1.1.3.html',
  'sc2.2': 'sc2.2_v1.0.3.html',
  'sc2.3-alternating-current': '交变电流课件_v1.1.3.html',
  'sc2.4-electromagnetic-oscillations': '电磁振荡与电磁波课件_v1.1.3.html',
  'sc3.1-molecular-kinetic-theory': 'sc3.1-molecular-kinetic-theory_v1.0.html'
};
const candidates = manifests().filter(item => releases[item.id] || item.original);
for (const id of requested) assert(candidates.some(item => item.id === id), 'No preserved original for ' + id);
const modules = requested.length ? candidates.filter(item => requested.includes(item.id)) : candidates;
assert(modules.length, 'No migrated modules with preserved originals found');
const diagnostics = fs.mkdtempSync(path.join(os.tmpdir(), 'kejian-parity-'));
const digest = buffer => createHash('sha256').update(buffer).digest('hex');

async function rasterDifference(page, original, built) {
  return page.evaluate(async ([a, b]) => {
    const load = source => new Promise((resolve, reject) => {
      const image = new Image(); image.onload = () => resolve(image); image.onerror = reject; image.src = source;
    });
    const [first, second] = await Promise.all([load(a), load(b)]);
    if (first.width !== second.width || first.height !== second.height) return { pixels: Infinity, channelDelta: Infinity };
    const canvas = document.createElement('canvas'); canvas.width = first.width; canvas.height = first.height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(first, 0, 0); const x = context.getImageData(0, 0, canvas.width, canvas.height).data;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(second, 0, 0); const y = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let pixels = 0, channelDelta = 0;
    for (let i = 0; i < x.length; i += 4) {
      let difference = 0;
      for (let c = 0; c < 4; c++) difference = Math.max(difference, Math.abs(x[i + c] - y[i + c]));
      if (difference) pixels++;
      channelDelta = Math.max(channelDelta, difference);
    }
    return { pixels, channelDelta };
  }, [original, built].map(buffer => 'data:image/png;base64,' + buffer.toString('base64')));
}

async function contextFor(browser, file, issues) {
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1,
    colorScheme: 'light', reducedMotion: 'reduce'
  });
  // Autonomous chapter animation must see the same elapsed time on both pages.
  // Control RAF callbacks rather than weakening generated-SVG comparisons.
  await context.addInitScript(() => {
    let nextId = 0, time = 1;
    const pending = new Map();
    const browserFrame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = callback => { const id = ++nextId; pending.set(id, callback); return id; };
    window.cancelAnimationFrame = id => pending.delete(id);
    window.__coursewareParityFrame = () => {
      time += 16;
      const frame = [...pending.values()]; pending.clear();
      frame.forEach(callback => callback(time));
    };
    // Let the compositor paint the controlled state without advancing physics.
    window.__coursewareParityPaint = () => new Promise(resolve => browserFrame(() => browserFrame(resolve)));
  });
  await context.setOffline(true);
  await context.route('http://courseware.invalid/**', route => {
    if (route.request().url() === 'http://courseware.invalid/lesson')
      return route.fulfill({ contentType: 'text/html;charset=utf-8', body: fs.readFileSync(file) });
    issues.external.push(route.request().url());
    return route.abort();
  });
  const page = await context.newPage();
  page.on('pageerror', error => issues.errors.push(error.message));
  page.on('request', request => {
    if (/^(?:https?|wss?):/i.test(request.url()) && request.url() !== 'http://courseware.invalid/lesson')
      issues.external.push(request.url());
  });
  await page.goto('http://courseware.invalid/lesson');
  await page.locator('#slides > .slide.active').waitFor();
  // Remove transition timing from comparison without changing any final state.
  await page.addStyleTag({ content: '* { animation:none!important; transition:none!important; caret-color:transparent!important }' });
  return { page, context };
}

async function catalog(page) {
  return page.locator('#slides > .slide').evaluateAll(slides => slides.map(slide => ({
    sid: slide.dataset.sid, title: slide.getAttribute('data-title')
  })));
}

async function go(page, index) {
  // Exercise the existing catalog event handlers, without exposing closure state.
  await page.locator('#bMore').evaluate(button => button.click());
  await page.locator('#tToc').evaluate(button => button.click());
  await page.locator(`#toc [data-i="${index}"]`).evaluate(button => button.click());
}

async function snapshot(page) {
  return page.evaluate(() => {
    const slide = document.querySelector('#slides > .slide.active');
    const stage = document.querySelector('#stage').getBoundingClientRect();
    const scale = stage.width / 1920;
    const normalized = text => text.replace(/[\s\u200b\u00a0]+/g, ' ').trim();
    const number = value => Math.round(value * 100) / 100;
    const rect = node => {
      const box = node.getBoundingClientRect();
      return [number((box.x - stage.x) / scale), number((box.y - stage.y) / scale),
        number(box.width / scale), number(box.height / scale)];
    };
    const style = element => {
      const css = getComputedStyle(element);
      return { fontSize: css.fontSize, lineHeight: css.lineHeight, fontFamily: css.fontFamily,
        fontWeight: css.fontWeight, color: css.color, visibility: css.visibility, opacity: css.opacity };
    };
    const objects = [...slide.querySelectorAll('.layer > .obj')].map(object => {
      const textGeometry = [];
      const walker = document.createTreeWalker(object, NodeFilter.SHOW_TEXT);
      let text;
      while ((text = walker.nextNode())) {
        if (!normalized(text.textContent)) continue;
        const range = document.createRange();
        range.selectNodeContents(text);
        textGeometry.push({ text: normalized(text.textContent), bounds: rect(range), style: style(text.parentElement) });
      }
      return { kind: object.dataset.kind, text: normalized(object.textContent), bounds: rect(object),
        style: style(object), hidden: object.classList.contains('a-hide'), textGeometry };
    });
    return {
      sid: slide.dataset.sid, title: slide.getAttribute('data-title'),
      step: document.querySelectorAll('#dots .dot.on').length,
      steps: document.querySelectorAll('#dots .dot').length,
      teachingText: normalized([...slide.querySelectorAll('.layer')].map(node => node.textContent).join(' ')),
      objects,
      staticGraphics: [...slide.querySelectorAll('svg')].filter(svg => !svg.closest('.labhost,.layer')).map(svg => ({
        html: svg.outerHTML,
        elements: [svg, ...svg.querySelectorAll('*')].map(element => {
          const css = getComputedStyle(element);
          return { tag: element.tagName, bounds: rect(element), fill: css.fill, stroke: css.stroke,
            strokeWidth: css.strokeWidth, dash: css.strokeDasharray, transform: css.transform,
            opacity: css.opacity, visibility: css.visibility };
        })
      })),
      // Solver output, generated diagrams and graphs, with no physics-specific assumptions.
      experiments: [...slide.querySelectorAll('.labhost')].map(host => ({
        key: host.getAttribute('data-lab'), bounds: rect(host),
        // The new optional graph component omits legacy empty SVG placeholders.
        svgs: [...host.querySelectorAll('svg')].filter(svg => svg.childElementCount).map(svg => svg.outerHTML),
        rows: [...host.querySelectorAll('tr[data-row]')].map(row => ({
          key: row.getAttribute('data-row'), text: normalized(row.textContent),
          hidden: row.classList.contains('hid'), bounds: rect(row)
        })),
        inputs: [...host.querySelectorAll('input[type=range]')].map(input => ({ min: input.min, max: input.max, step: input.step, value: input.value }))
      }))
    };
  });
}

async function compareModule(browser, manifest) {
  const issues = { errors: [], external: [] };
  const source = releases[manifest.id]
    ? path.join(ROOT, 'modules', manifest.id, releases[manifest.id])
    : path.join(ROOT, manifest.original);
  const built = path.join(ROOT, 'dist', manifest.id + '.html');
  assert(fs.existsSync(built), 'Build the module first: ' + built);
  const original = await contextFor(browser, source, issues);
  const migrated = await contextFor(browser, built, issues);
  let checks = 0, images = 0, rasterRounding = 0, rasterRetries = 0;
  try {
    const pages = await catalog(original.page);
    assert.deepEqual(await catalog(migrated.page), pages, 'Page order, stable IDs and titles');
    for (let index = 0; index < pages.length; index++) {
      await Promise.all([go(original.page, index), go(migrated.page, index)]);
      const maximum = (await snapshot(original.page)).steps;
      for (let step = 0; step <= maximum; step++) {
        await Promise.all([original.page, migrated.page].map(page => page.evaluate(() => {
          window.__coursewareParityFrame(); window.__coursewareParityFrame();
        })));
        const [expected, actual] = await Promise.all([snapshot(original.page), snapshot(migrated.page)]);
        const name = `${manifest.id}-${index + 1}-${step}`;
        try {
          assert.equal(actual.step, step, 'Migrated reveal step');
          assert.deepEqual(actual, expected);
        } catch (error) {
          fs.writeFileSync(path.join(diagnostics, name + '-original.json'), JSON.stringify(expected, null, 2));
          fs.writeFileSync(path.join(diagnostics, name + '-built.json'), JSON.stringify(actual, null, 2));
          throw new Error(`${manifest.id} page ${index + 1} (${pages[index].sid}) step ${step}: teaching DOM/geometry differs; see ${diagnostics}`, { cause: error });
        }
        checks++;
        if (step === 0 || step === maximum) {
          for (let attempt = 0; attempt < 3; attempt++) {
            await Promise.all([original.page, migrated.page].map(page => page.evaluate(() => window.__coursewareParityPaint())));
            // Retrying a raster sample must never bypass a changed document.
            if (attempt) {
              assert.deepEqual(await snapshot(original.page), expected, 'Original stays at the controlled frame during raster retries');
              assert.deepEqual(await snapshot(migrated.page), expected, 'Migrated document stays identical during raster retries');
            }
            const [a, b] = await Promise.all([
              original.page.locator('#slides').screenshot({ animations: 'disabled' }),
              migrated.page.locator('#slides').screenshot({ animations: 'disabled' })
            ]);
            if (digest(a) === digest(b)) break;
            const difference = await rasterDifference(migrated.page, a, b);
            // Chromium occasionally rounds a few antialiased circle-edge pixels
            // differently. Both a tiny area AND tiny color delta are required;
            // this cannot hide a changed glyph, layout, or broad color change.
            if (difference.pixels <= 32 && difference.channelDelta <= 8) { rasterRounding++; break; }
            // A same-original-vs-original control reproduced SVG circle-edge
            // compositor jitter. Repaint and resample, with unchanged tolerance.
            if (attempt < 2) {
              rasterRetries++;
              console.log(`RETRY ${manifest.id} page ${index + 1} step ${step}: raster sample ${JSON.stringify(difference)}`);
            } else {
              fs.writeFileSync(path.join(diagnostics, name + '-original.png'), a);
              fs.writeFileSync(path.join(diagnostics, name + '-built.png'), b);
              throw new Error(`${manifest.id} page ${index + 1} (${pages[index].sid}) step ${step}: teaching area pixels differ (${JSON.stringify(difference)}); see ${diagnostics}`);
            }
          }
          images++;
        }
        if (step < maximum) await Promise.all([
          original.page.keyboard.press('PageDown'), migrated.page.keyboard.press('PageDown')
        ]);
      }
    }
    assert.deepEqual(issues.errors, [], 'No script errors');
    assert.deepEqual(issues.external, [], 'No external requests');
    console.log(`PASS ${manifest.id}: ${pages.length} pages, ${checks} reveal snapshots, ${images} matching teaching-area screenshots (${rasterRounding} with tiny raster rounding; ${rasterRetries} raster retries)`);
    return { pages: pages.length, checks, images };
  } finally {
    await original.context.close();
    await migrated.context.close();
  }
}

(async () => {
  const executablePath = process.env.CHROMIUM_PATH || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  const failures = [];
  try {
    for (const manifest of modules) {
      try { await compareModule(browser, manifest); }
      catch (error) { failures.push(error); console.error('FAIL ' + error.message); if (error.cause) console.error(error.cause.message.slice(0, 2500)); }
    }
  } finally { await browser.close(); }
  if (failures.length) throw new Error(`${failures.length} module parity check(s) failed; diagnostics: ${diagnostics}`);
  fs.rmSync(diagnostics, { recursive: true });
})().catch(error => { console.error(error.message); process.exitCode = 1; });
