// node tests/light-regression.cjs
// 第四章《光》课件：启动、离线、物理数值、表征互斥、导出后再打开。
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), os = require('node:os');
const { chromium } = require('playwright');
const source = process.env.COURSEWARE_FILE || path.join(__dirname, '../modules/sc3.4-light/光课件_v1.0.html');
let exported = '';
const server = http.createServer((req, res) => { res.setHeader('Content-Type', 'text/html;charset=utf-8'); res.end(req.url.startsWith('/copy') ? exported : fs.readFileSync(source)); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const errors = [], external = [];
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, acceptDownloads: true });
  await ctx.addInitScript(() => { window.showSaveFilePicker = undefined; });
  const watch = pg => { pg.on('pageerror', e => errors.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    pg.on('request', r => { if (!r.url().startsWith(url) && !r.url().startsWith('blob:')) external.push(r.url()); }); };
  const p = await ctx.newPage(); watch(p);
  const ok = n => console.log('PASS ' + n);
  const go = async (pg, sid) => { const i = await pg.locator('#slides > .slide').evaluateAll((s, sid) => s.findIndex(x => x.dataset.sid === sid), sid); assert(i >= 0, sid);
    await pg.locator('#bMore').click(); await pg.locator('#tToc').click(); await pg.locator(`#toc [data-i="${i}"]`).click(); };
  const setX = v => p.evaluate(v => { const r = document.querySelector('.slide.active input[type=range]'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  const txt = k => p.locator(`.slide.active tr[data-row="${k}"] .num`).textContent();
  const val = k => txt(k).then(t => parseFloat(t.replace('−', '-')));
  const param = (k, d) => p.locator(`.slide.active .prow[data-k="${k}"] .pb[data-d="${d}"]`).click();

  await p.goto(url); assert.equal(await p.locator('#slides > .slide').count(), 31); ok('31 页，启动无报错');
  assert.equal(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--fs').trim()), '40px'); ok('正文字号 40px');

  await go(p, 'r1'); for (const a of [10, 45, 80]) { await setX(a); assert.equal(await val('k'), 1.33); }
  await setX(45); assert.equal(await val('t2'), 32.1);
  await p.locator('.slide.active tr[data-row="t2"] td.cell').click(); assert(await p.locator('.slide.active .vgraph').isVisible()); assert(!(await p.locator('.slide.active .vtable').isVisible())); ok('折射定律：sin θ1 / sin θ2 不变；数据表与函数图像互斥');

  await go(p, 'r2'); await setX(1.5); assert.equal(await val('v'), 2); await setX(1); assert.equal(await val('t2'), 60); assert.equal(await val('v'), 3);
  await setX(1.73); assert.equal(await val('t2'), 30); ok('n = c / v；n = √3、入射角 60° 时折射角 30°');

  await go(p, 'r3'); await setX(60); assert.equal(await val('k'), 1.5); assert.equal(await val('t2'), 35.3); ok('玻璃砖：n = 1.50');

  await go(p, 'ex-oil-b'); assert.equal(await val('s'), 0.25); await go(p, 'ex-oil-a'); assert.equal(await val('s'), 0); await setX(0.5); assert.equal(await val('s'), 0.25); ok('例题：油深为桶高一半时看到距 B 点 d/4 的 C 点');

  await go(p, 'ex-tank'); await setX(51.4); assert.equal(await txt('st'), '能进入坦克'); assert.equal(await val('x'), 12); await setX(51.6); assert.equal(await txt('st'), '被孔壁挡住');
  await p.locator('.slide.active .tb[data-tab="e"]').click(); await setX(30.9); assert.equal(await txt('st'), '能进入坦克'); await setX(31.1); assert.equal(await txt('st'), '被孔壁挡住'); ok('坦克观察孔：装玻璃时最大入射角 51.4°，不装玻璃时只有 31°');

  await go(p, 't2'); assert.equal(await val('C'), 41.8); await setX(41); assert((await val('r')) > 75); await setX(42); assert.equal(await txt('r'), '—'); await setX(80); assert.equal(await txt('r'), '—');
  await p.locator('.slide.active .bParam').click(); for (let i = 0; i < 9; i++) await param('n', 1); assert.equal(await val('C'), 24.6); ok('临界角：n = 1.5 时 41.8°，超过后没有折射光；n = 2.4 时 24.6°');
  await go(p, 't1'); assert.equal(await p.locator('.slide.active tr[data-row="C"]').isVisible(), false); ok('全反射页先不出现临界角行');

  await go(p, 'ex-diver'); await setX(89); assert.equal(await val('t2'), 48.7); await setX(0); assert.equal(await val('t2'), 0); ok('例题：折射角不超过 48.8°');

  await go(p, 't4'); await setX(89); assert.equal(await txt('st'), '全反射');
  await p.locator('.slide.active .bParam').click(); await param('n', -1); await param('n', -1); await setX(89); assert.equal(await txt('st'), '有光漏出'); await setX(40); assert.equal(await txt('st'), '全反射'); ok('光导纤维：n ≥ √2 时任意入射角都全反射；n = 1.3 时入射角过大有光漏出');

  await go(p, 'i2'); for (const d of [-2, 0, 1, 3]) { await setX(d); assert.equal(await val('I'), 1); } for (const d of [-1.5, 0.5, 2.5]) { await setX(d); assert.equal(await val('I'), 0); } ok('路程差为波长整数倍最亮，半波长奇数倍最暗');

  await go(p, 'i4'); await setX(630); assert.equal(await val('dx'), 1.75); await setX(450); assert.equal(await val('dx'), 1.25);
  await p.locator('.slide.active .bParam').click(); await param('d', -1); assert.equal(await val('dx'), 2.5); await param('l', 1); assert.equal(await val('dx'), 3); ok('Δx = lλ/d：波长越长、屏越远、双缝越近，条纹越宽');

  await go(p, 'ex-dx'); assert.equal(await val('dx'), 2.7); await setX(650); assert.equal(await val('dx'), 3.25); await p.locator('.slide.active .bParam').click(); await param('d', 1); assert.equal(await val('dx'), 2.17); ok('练习：换红光条纹变宽，双缝间距增大条纹变窄');

  await go(p, 'm2'); await p.locator('.slide.active .bX[data-k="12.68"]').click(); assert.equal(await p.locator('.slide.active .rv').textContent(), '12.68'); ok('测量头：对齐第 6 条亮纹读数 12.68 mm');

  await go(p, 'd1'); await setX(0.8); const w1 = await val('w'); await setX(0.2); assert.equal(await val('w'), 6.5); assert(w1 < 2); ok('单缝衍射：缝越窄，中央亮条纹越宽');

  await go(p, 'z2'); await setX(0); assert.equal(await val('I'), 1); await setX(90); assert.equal(await val('I'), 0); await setX(180); assert.equal(await val('I'), 1); ok('偏振片：透振方向平行时最强，垂直时为 0');

  await go(p, 'd2'); await p.locator('.slide.active .tb[data-tab="g"]').click(); assert.equal(await p.locator('.slide.active .tb.on').count(), 1); ok('双缝、单缝、光栅图样互斥切换');

  await p.locator('#bEdit').click(); const dl = p.waitForEvent('download'); await p.locator('#ribbon [data-c="save"]').click();
  const tmp = path.join(os.tmpdir(), 'light-' + Date.now() + '.html'); await (await dl).saveAs(tmp); exported = fs.readFileSync(tmp, 'utf8'); fs.unlinkSync(tmp);
  const q = await ctx.newPage(); watch(q); await q.goto(url + '/copy'); assert.equal(await q.locator('#slides > .slide').count(), 31);
  await go(q, 'r1'); assert.equal(await q.locator('.slide.active tr[data-row]').count(), 3); await go(q, 'p1'); assert.equal(await q.locator('.slide.active .secMap .sec').count(), 6); ok('保存的副本可再次打开，交互区完整');

  assert.deepEqual(errors, []); assert.deepEqual(external, []); ok('无脚本错误，无外部请求');
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
