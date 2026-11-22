// node tests/momentum-regression.cjs
// 第一章《动量守恒定律》课件：启动、离线、守恒量数值、导出后再打开。
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), os = require('node:os');
const { chromium } = require('playwright');
const source = process.env.COURSEWARE_FILE || path.join(__dirname, '../modules/sc3.1-momentum-conservation/动量守恒定律课件_v1.0.html');
const markup = fs.readFileSync(source, 'utf8');
const revised = /content="sc31-momentum-1\.1(?:\.\d+)?"/.test(markup);
const groupedResults = markup.includes('resetTagsOnTab:true');
const expectedPages = revised ? 47 : 32;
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
  const val = k => p.locator(`.slide.active tr[data-row="${k}"] .num`).textContent().then(t => parseFloat(t.replace('−', '-')));

  await p.goto(url); assert.equal(await p.locator('#slides > .slide').count(), expectedPages); ok(expectedPages + ' 页，启动无报错');

  if (revised) {
    const entries = ['p2', 'intro-dock', 'intro-curling', 'p11', 'intro-energy', 'intro-recoil'];
    for (const [i, sid] of entries.entries()) {
      await go(p, 'p1');
      await p.locator('.slide.active .secMap button').nth(i).click();
      assert.equal(await p.locator('.slide.active').getAttribute('data-sid'), sid);
    }
    for (const sid of ['ex-tramp', 'ex-sand', 'ex-range', 'ex-boat']) {
      assert.match(await p.locator('section[data-sid="' + sid + '"] .kicker').textContent(), /（进阶选讲）/);
    }
    assert.equal(await p.locator('section.recap').count(), 6);
    await go(p, 'p3');
    const active = p.locator('.slide.active');
    const rows = active.locator('tr[data-row]');
    const answer = rows.first().locator('.num');
    assert.equal(await answer.isVisible(), false);
    await p.keyboard.press('PageDown');
    await p.keyboard.press('PageDown');
    if (groupedResults) {
      const check = active.getByRole('button', { name: '核对计算' });
      const shownRelations = active.locator('.rel:visible');
      const trials = active.locator('button[data-tab]');
      const play = active.locator('.bX[data-k="go"]');
      const commonSpeed = active.locator('svg.circ text').filter({ hasText: /v′\s*=/ });
      assert.equal(await answer.isVisible(), false);
      assert.equal(await shownRelations.count(), 0);
      for (let trial = 0; trial < 3; trial++) {
        await trials.nth(trial).click();
        assert.equal(await answer.isVisible(), false);
        assert.equal(await shownRelations.count(), 0);
        assert.equal(await commonSpeed.count(), 0);
        await check.click();
        assert(await answer.isVisible());
        assert.equal(await commonSpeed.count(), 0);
        assert.deepEqual(await shownRelations.allTextContents(), ['基本不变', '减少']);
        assert.deepEqual(await shownRelations.evaluateAll(labels => labels.map(label => label.closest('td').rowSpan)), [2, 2]);
        assert.deepEqual(await active.locator('.val-unit:visible').allTextContents(), ['kg·m/s', 'kg·m/s', 'J', 'J']);
        assert.equal(await val('pa'), [0.326, 0.34, 0.411][trial]);
        await play.click();
        assert.equal(await commonSpeed.count(), 0);
        await commonSpeed.waitFor();
        const expectedSpeed = ['0.307', '0.265', '0.321'][trial];
        assert((await commonSpeed.textContent()).endsWith("v′ = " + expectedSpeed + " m/s"));
      }
      await play.click();
      assert.equal(await commonSpeed.count(), 0);
      for (let i = 0; i < 4; i++) {
        await rows.nth(i).locator('.hb').click();
        assert.deepEqual(await shownRelations.allTextContents(), [i < 2 ? '减少' : '基本不变']);
        await active.getByRole('button', { name: '全部显示' }).click();
        assert.deepEqual(await shownRelations.allTextContents(), ['基本不变', '减少']);
      }
      await trials.nth(2).click();
      assert.equal(await answer.isVisible(), false);
      assert.equal(await shownRelations.count(), 0);
      await trials.first().click();
      await check.click();
    }
    assert(await answer.isVisible());
    assert.equal(await val('pa'), 0.326);
    assert.equal(await val('pb'), 0.319);
    assert.equal(await val('ea'), 0.102);
    assert.equal(await val('eb'), 0.049);
    await go(p, 'p17');
    for (const ratio of [10, 50, 200]) {
      await setX(ratio);
      assert.equal(await val('v1'), 3);
      assert(Math.abs(await val('v2') + 3 / ratio) <= 0.0051);
      assert.equal(await val('sum'), 0);
    }
    ok('六节入口、小结、选讲标记、小车数据揭示与滑板反冲');
  }

  await go(p, 'p8');
  for (const t of [0, 1.45, 1.5, 1.55, 1.6, 2.5, 4]) { await setX(t); assert.equal(await val('sum'), 7); assert(Math.abs(await val('pA') + await val('pB') - 7) < 0.011); }
  assert.equal(await val('pA'), 7.5); assert.equal(await val('pB'), -0.5); ok('碰撞全过程动量之和不变，弹性碰撞末态正确');

  await go(p, 'ex-truck'); await setX(4); assert.equal(await val('v1'), 0.9); assert.equal(await val('v2'), 0.9); assert.equal(await val('sum'), 3.6); ok('例题 1：共同速度 0.9 m/s');

  await go(p, 'p14'); await setX(4); assert.equal(await val('ek'), 2); await p.locator('.slide.active .bX').click(); assert.equal(await val('ek'), 1); assert.equal(await val('sum'), 2); ok('弹性碰撞动能不变，粘连后动能减半');

  await go(p, 'ex-range'); await setX(0.6); assert.equal(await p.locator('.slide.active tr[data-row="ok"] .num').textContent(), '不可能');
  await setX(0.4); assert.equal(await p.locator('.slide.active tr[data-row="ok"] .num').textContent(), '可能');
  await setX(0.2); assert.equal(await p.locator('.slide.active tr[data-row="ok"] .num').textContent(), '不可能'); ok('B 球速度的可能范围 0.25v ~ 0.5v');

  await go(p, 'p4'); await setX(-3); assert.equal(await val('p'), -6); assert.equal(await val('ek'), 9);
  await p.locator('.slide.active tr[data-row="p"] td.cell').click(); assert(await p.locator('.slide.active .vgraph').isVisible()); assert(!(await p.locator('.slide.active .vtable').isVisible())); ok('动量为负、动能为正；数据表与函数图像互斥');

  await go(p, 'p9'); const init = await p.locator('.slide.active svg.circ').innerHTML();
  await p.locator('.slide.active .bX[data-k="go"]').click(); await p.waitForTimeout(3600); assert.equal(await val('p2'), 2);
  await p.locator('.slide.active .bX[data-k="reset"]').click(); assert.equal(await p.locator('.slide.active svg.circ').innerHTML(), init); assert.equal(await val('p2'), 0); ok('复位回到弹簧压缩、细线未烧断');

  await p.locator('#bEdit').click(); const dl = p.waitForEvent('download'); await p.locator('#ribbon [data-c="save"]').click();
  const tmp = path.join(os.tmpdir(), 'momentum-' + Date.now() + '.html'); await (await dl).saveAs(tmp); exported = fs.readFileSync(tmp, 'utf8'); fs.unlinkSync(tmp);
  const q = await ctx.newPage(); watch(q); await q.goto(url + '/copy'); assert.equal(await q.locator('#slides > .slide').count(), expectedPages);
  await go(q, 'p9'); assert.equal(await q.locator('.slide.active tr[data-row]').count(), 3); ok('保存的副本可再次打开，交互区完整');

  assert.deepEqual(errors, []); assert.deepEqual(external, []); ok('无脚本错误，无外部请求');
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
