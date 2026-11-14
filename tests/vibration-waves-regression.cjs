// node tests/vibration-waves-regression.cjs
// 第二章《机械振动》、第三章《机械波》课件：启动、离线、物理数值、表征互斥、导出后再打开。
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), os = require('node:os');
const { chromium } = require('playwright');
const source = process.env.COURSEWARE_FILE || path.join(__dirname, '../modules/sc3.2-3-vibration-waves/机械振动与机械波课件_v1.0.html');
let exported = '';
const server = http.createServer((req, res) => { res.setHeader('Content-Type', 'text/html;charset=utf-8'); res.end(req.url.startsWith('/copy') ? exported : fs.readFileSync(source)); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const errors = [], external = [];
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, acceptDownloads: true });
  await ctx.addInitScript(() => { window.showSaveFilePicker = undefined; });
  const watch = pg => { pg.on('pageerror', e => errors.push(e.message)); pg.on('request', r => { if (!r.url().startsWith(url) && !r.url().startsWith('blob:')) external.push(r.url()); }); };
  const p = await ctx.newPage(); watch(p);
  const ok = n => console.log('PASS ' + n);
  const go = async (pg, sid) => { const i = await pg.locator('#slides > .slide').evaluateAll((s, sid) => s.findIndex(x => x.dataset.sid === sid), sid); assert(i >= 0, sid);
    await pg.locator('#bMore').click(); await pg.locator('#tToc').click(); await pg.locator(`#toc [data-i="${i}"]`).click(); };
  const setX = v => p.evaluate(v => { const r = document.querySelector('.slide.active input[type=range]'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  const txt = k => p.locator(`.slide.active tr[data-row="${k}"] .num`).textContent();
  const val = k => txt(k).then(t => parseFloat(t.replace('−', '-')));
  const tab = t => p.locator(`.slide.active .tb[data-tab="${t}"]`).click();

  await p.goto(url); assert.equal(await p.locator('#slides > .slide').count(), 47); ok('47 页，启动无报错');
  assert.equal(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--fs').trim()), '40px'); ok('正文字号 40px');

  await go(p, 'ex-read'); await setX(1.5); assert.equal(await val('x'), 7.1); assert.equal(await txt('v'), '沿负方向');
  await setX(2.5); assert.equal(await val('x'), -7.1); assert.equal(await txt('v'), '沿负方向');
  await setX(2); assert.equal(await val('x'), 0); assert.equal(await val('s'), 20); ok('读振动图像：1.5 s、2.5 s 的位置与方向，前 2 s 路程 20 cm');

  await go(p, 'v4'); await setX(0.5); assert.equal(await val('x'), 10); assert.equal(await val('f'), 0.5);
  await p.locator('.slide.active .bParam').click(); await p.locator('.slide.active .prow[data-k="A"] .pb[data-d="-1"]').click(); assert.equal(await val('x'), 5); assert.equal(await val('f'), 0.5); ok('振幅减半，周期和频率不变');

  await go(p, 'ex1b'); await setX(5); assert.equal(await val('s'), 2); assert.equal(await val('x'), 0.1);
  await setX(0.5); assert.equal(await val('x'), -0.1); assert.equal(await val('s'), 0.2); ok('例题：5 s 内路程 2 m，5 s 末位移 0.1 m');

  await go(p, 'v6'); await setX(6); assert.equal(await val('F'), -1.2); await setX(-7); assert.equal(await val('F'), 1.4); await setX(0); assert.equal(await val('F'), 0);
  await p.locator('.slide.active tr[data-row="F"] td.cell').click(); assert(await p.locator('.slide.active .vgraph').isVisible()); assert(!(await p.locator('.slide.active .vtable').isVisible())); ok('F = −kx：回复力与位移反向；数据表与函数图像互斥');

  await go(p, 'v7'); for (const t of [0, 0.3, 0.5, 1, 1.7]) { await setX(t); assert(Math.abs(await val('Ek') + await val('Ep') - 0.1) < 0.0011); assert.equal(await val('E'), 0.1); }
  await setX(0.5); assert.equal(await val('Ek'), 0.1); assert.equal(await val('Ep'), 0); ok('机械能守恒；平衡位置动能最大、势能为 0');

  await go(p, 'v8'); await setX(5); assert.equal(await txt('d'), '0.13 %'); await setX(30); assert.equal(await val('s'), 0.5); ok('小角度近似：5° 时 sin θ 与 θ 相差 0.13 %');

  await go(p, 'v10'); await setX(1); assert.equal(await val('T'), 2.01); await setX(0.25); assert.equal(await val('T'), 1.00);
  await p.locator('.slide.active .bParam').click(); await p.locator('.slide.active .prow[data-k="g"] .pb[data-d="-1"]').click(); await setX(1); assert.equal(await val('T'), 4.97); ok('T = 2π√(l/g)：摆长为 1/4 时周期减半；月球上周期变大');

  await go(p, 'v14'); await setX(1); assert.equal(await val('A'), 8); assert.equal(await val('f'), 1); await setX(0.5); const a1 = await val('A'); await setX(1.5); const a2 = await val('A'); assert(a1 < 8 && a2 < 8);
  await setX(1.3); assert.equal(await val('f'), 1.3); ok('受迫振动频率等于驱动力频率；f驱 = f0 时振幅最大');
  await go(p, 'v13'); assert.equal(await p.locator('.slide.active tr[data-row="A"]').isVisible(), false); ok('受迫振动页先不出现振幅行');

  await go(p, 'w5'); await setX(1); assert.equal(await val('lam'), 2); await setX(2); assert.equal(await val('lam'), 1); assert.equal(await val('v'), 2); assert.equal(await val('T'), 0.5); ok('v = fλ：频率加倍，波长减半，波速不变');

  await go(p, 'ex2a'); await setX(0.5); assert.equal(await val('dx'), 6); await go(p, 'ex2b'); await setX(0.5); assert.equal(await val('dx'), 18); ok('例题：0.5 s 内波形向左移动 6 cm，或向右移动 18 cm');

  await go(p, 'w7'); await setX(35); assert.equal(await val('r'), 35); await go(p, 'w7b'); await setX(40); assert((await val('r')) < 40); ok('反射角等于入射角；浅水区折射角小于入射角');

  await go(p, 'ex-node'); await setX(0.35); assert.equal(await val('A'), 0); await setX(0.85); assert.equal(await val('A'), 0); await setX(0.6); assert.equal(await val('A'), 2); await setX(0.1); assert.equal(await val('A'), 2); ok('振幅最小的点：距 A 点 0.35 m 和 0.85 m');

  await go(p, 'w12'); await setX(0); assert.equal(await val('fa'), 1); await setX(0.5); assert.equal(await val('fa'), 2); assert.equal(await val('fb'), 0.67); ok('多普勒效应：靠近时频率变大，远离时变小');

  await go(p, 'ex-meetb'); await setX(0.75); assert.equal(await val('s'), 0); await setX(1); assert.equal(await val('y'), 4); await setX(1.5); assert.equal(await val('s'), 12); assert.equal(await val('y'), -4); ok('两列波 0.75 s 相遇，M 振幅 4 cm，1.5 s 内路程 12 cm');

  await go(p, 'ex-multi'); await tab('b'); await setX(3); const m1 = await p.locator('.slide.active svg.circ circle.bdy').getAttribute('cx'); await setX(5); assert.equal(await p.locator('.slide.active svg.circ circle.bdy').getAttribute('cx'), m1); ok('可能的周期：3 s 与 5 s 时小球都在 M 点');

  await go(p, 'w4'); await tab('v'); assert.equal(await p.locator('.slide.active .tb.on').count(), 1); ok('波的图像与振动图像互斥切换');

  await p.locator('#bEdit').click(); const dl = p.waitForEvent('download'); await p.locator('#ribbon [data-c="save"]').click();
  const tmp = path.join(os.tmpdir(), 'vibration-' + Date.now() + '.html'); await (await dl).saveAs(tmp); exported = fs.readFileSync(tmp, 'utf8'); fs.unlinkSync(tmp);
  const q = await ctx.newPage(); watch(q); await q.goto(url + '/copy'); assert.equal(await q.locator('#slides > .slide').count(), 47);
  await go(q, 'v7'); assert.equal(await q.locator('.slide.active tr[data-row]').count(), 4); await go(q, 'p1'); assert.equal(await q.locator('.slide.active .secMap .sec').count(), 2); ok('保存的副本可再次打开，交互区完整');

  assert.deepEqual(errors, []); assert.deepEqual(external, []); ok('无脚本错误，无外部请求');
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
