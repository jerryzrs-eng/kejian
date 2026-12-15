// CHROMIUM_PATH=/usr/bin/chromium node tests/electromagnetism-examples-regression.cjs
// Exercise the offline courseware through its public controls and rendered DOM.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

const source = process.env.COURSEWARE_FILE || path.join(__dirname, '../modules/c3.13-electromagnetism/电磁感应与电磁波初步课件_v1.1_Codex.html');
const full = ['ex-b', 'ex-prism', 'ex-area', 'ex-microwave', 'ex-space', 'ex-energy', 'ex-laser'];
const interactive = ['ex-loop', 'ex-turn', 'ex-frame'];
const examples = [...full, ...interactive];
let exported = '';
const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html;charset=utf-8');
  res.end(req.url.startsWith('/copy') ? exported : fs.readFileSync(source));
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true });
  const errors = [], external = [];
  const observe = page => {
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (!r.url().startsWith(url) && !r.url().startsWith('blob:')) external.push(r.url()); });
  };
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, colorScheme: 'light', acceptDownloads: true });
  // A headless browser has no native save dialog; use the application's download fallback.
  await ctx.addInitScript(() => { window.showSaveFilePicker = undefined; });
  const p = await ctx.newPage();
  observe(p);
  const active = page => page.locator('#slides > .slide.active');
  const check = name => console.log('PASS ' + name);
  async function go(page, sid) {
    const index = await page.locator('#slides > .slide').evaluateAll((slides, sid) => slides.findIndex(sl => sl.dataset.sid === sid), sid);
    assert(index >= 0, 'Missing page ' + sid);
    await page.locator('#bMore').click();
    await page.locator('#tToc').click();
    await page.locator(`#toc [data-i="${index}"]`).click();
    assert.equal(await active(page).getAttribute('data-sid'), sid);
  }
  async function range(page, value) {
    await active(page).locator('input[type="range"]').evaluate((el, value) => {
      el.value = String(value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  }
  const cell = (page, row) => active(page).locator(`tr[data-row="${row}"] .num`);
  const hidden = page => active(page).locator('.layer [data-fx].a-hide').evaluateAll(nodes => nodes.map(n => n.dataset.id).sort());
  async function assertBounds(page, sid) {
    const issues = await active(page).evaluate(sl => {
      const b = sl.getBoundingClientRect(), scale = b.width / 1920;
      return [...sl.querySelectorAll('.layer > .obj')].flatMap(el => {
        const r = el.getBoundingClientRect();
        const v = { x: (r.left - b.left) / scale, y: (r.top - b.top) / scale, w: r.width / scale, h: r.height / scale };
        return v.x < -1 || v.y < -1 || v.x + v.w > 1921 || v.y + v.h > 1009 ? [{ text: el.textContent.trim().slice(0, 60), ...v }] : [];
      });
    });
    assert.deepEqual(issues, [], sid + ' content outside 1920×1008');
  }
  async function checkTurn(page, tableOnly, withReset) {
    await go(page, 'ex-turn');
    assert(await active(page).locator('.vtable').isVisible());
    assert.equal(await active(page).locator('.vgraph').isVisible(), false);
    for (const [angle, expected] of [[0, 1], [60, .5], [90, 0]]) {
      await active(page).locator(`.bX[data-k="${angle}"]`).click();
      assert.equal(Number(await cell(page, 'Phi').textContent()), expected, 'Phi ratio at ' + angle);
      assert.equal(Number(await cell(page, 'Sp').textContent()), expected, 'Projected area at ' + angle);
    }
    if(tableOnly){
      assert.equal(await active(page).locator('.vgraph,button[data-tab="graph"]').count(),0);
      await active(page).locator('tr[data-row="Phi"] td.cell').click();
      assert(await active(page).locator('.vtable').isVisible());
      for(const toggle of ['.bX[data-k="flat"]','.bTags','.bSweep']){
        const button=active(page).locator(toggle);
        await button.click();await button.click();
      }
      assert.equal(await active(page).locator('button[data-k="reset"]').count(),withReset?1:0);
      const aligned=await active(page).locator('.crow').evaluate((row,expectedCount)=>{
        const bounds=row.getBoundingClientRect();
        const buttons=[...row.querySelectorAll('button')].map(b=>b.getBoundingClientRect());
        return buttons.length===expectedCount && buttons.every((b,i)=>Math.abs(b.top-buttons[0].top)<1 &&
          b.left>=bounds.left-1 && b.right<=bounds.right+1 && (!i||b.left>=buttons[i-1].right));
      },withReset?7:6);
      assert(aligned,'All angle and display controls share one row without overlap');
      return;
    }
    await active(page).locator('tr[data-row="Phi"] td.cell').click();
    assert(await active(page).locator('.vgraph').isVisible());
    assert.equal(await active(page).locator('.vtable').isVisible(), false);
    assert.match(await active(page).locator('.gtitle').textContent(), /磁通量/);
    assert.equal(await active(page).locator('.vgraph .cv').count(), 1);
    assert.equal(Number(await active(page).locator('.vgraph .pv').textContent()), 0);
    await active(page).locator('.tb[data-tab="table"]').click();
    await active(page).locator('tr[data-row="Sp"] td.cell').click();
    assert.match(await active(page).locator('.gtitle').textContent(), /投影面积/);
    assert.equal(await active(page).locator('.vgraph .cv').count(), 1);
    await active(page).locator('.tb[data-tab="table"]').click();
  }

  try {
    await p.goto(url);
    assert.equal(await p.locator('meta[name="author"]').getAttribute('content'), 'OpenAI Codex');
    const release = await p.evaluate(() => document.querySelector('meta[name="courseware-release"]')?.content || 'v1.1');
    const family = /^v(\d+\.\d+)(?:\.\d+)?$/.exec(release);
    assert(family, 'Expected a numbered lesson release');
    assert.equal(await p.locator('meta[name="courseware-version"]').getAttribute('content'), 'em13-' + family[1] + '-codex');
    assert.equal(await p.locator('meta[name="sjbz-doc"]').getAttribute('content'), 'em13-courseware-v1.1-codex');
    const sids = await p.locator('#slides > .slide').evaluateAll(nodes => nodes.map(n => n.dataset.sid));
    // The current build includes three lessons added after the 34-page edition.
    const current = path.resolve(source) === path.resolve(__dirname, '../dist/c3.13-electromagnetism.html');
    const atLeast = version => release.localeCompare(version,'en',{numeric:true}) >= 0;
    const pageCount = current || atLeast('v1.3.14') ? 37 : atLeast('v1.3.12') ? 36 : atLeast('v1.3') ? 34 : 32;
    if(pageCount>=34) assert.deepEqual(sids.slice(1,5),['p2','p2-rod','p2-wires','p3']);
    if(pageCount>=36){
      assert.equal(sids[sids.indexOf('p16')-1],'hydro-generator');
      assert.equal(sids[sids.indexOf('p19')-1],'mobile-signal');
    }
    if(pageCount===37) assert.equal(sids[sids.indexOf('p17')-1],'rope-wave');
    assert.equal(sids.length, pageCount);
    assert.equal(new Set(sids).size, pageCount);
    for (let i = 1; i <= 22; i++) assert(sids.includes('p' + i));
    for (const sid of examples) assert(sids.includes(sid));
    for (const sid of ['p2', 'p8', 'p11', 'p16', 'p19']) {
      await go(p, 'p1');
      await active(p).locator(`.secMap .sec[data-sid="${sid}"]`).click();
      assert.equal(await active(p).getAttribute('data-sid'), sid);
    }
    check('原22页及新增10页标识唯一，封面五节跳转正确');

    for (const sid of examples) {
      await go(p, sid);
      const slide = active(p);
      assert(await slide.locator('.title').isVisible(), sid + ' title');
      const leads = slide.locator('.layer .lead');
      assert(await leads.count() > 0, sid + ' has problem statement');
      for (const lead of await leads.all()) assert(await lead.isVisible(), sid + ' problem statement visible');
      const steps = await p.locator('#dots .dot').count();
      assert(steps >= 2, sid + ' has staged solution');
      const snapshots = [await hidden(p)];
      assert(snapshots[0].length > 0, sid + ' answers initially hidden');
      for (let step = 1; step <= steps; step++) {
        await p.locator('#bNext').click();
        assert.equal(await active(p).getAttribute('data-sid'), sid);
        assert.equal(await p.locator('#dots .dot.on').count(), step);
        const current = await hidden(p);
        assert(current.length < snapshots[step - 1].length, sid + ' reveals answer at step ' + step);
        snapshots.push(current);
      }
      assert.deepEqual(snapshots.at(-1), [], sid + ' all answers revealed');
      await assertBounds(p, sid);
      for (let step = steps - 1; step >= 0; step--) {
        await p.locator('#bPrev').click();
        assert.equal(await active(p).getAttribute('data-sid'), sid);
        assert.deepEqual(await hidden(p), snapshots[step], sid + ' reverse rebuild step ' + step);
      }
      if (full.includes(sid)) {
        assert(await slide.evaluate(el => el.classList.contains('blank')));
        assert.equal(await slide.locator('.right').count(), 0);
        assert.equal(await slide.evaluate(el => getComputedStyle(el, '::after').display), 'none');
      } else assert.equal(await slide.locator('.right .lab').count(), 1);
    }
    check('题干默认显示、答案逐步揭示且倒退复原；七个整页无中线，新增页内容在画布内');

    if(release.localeCompare('v1.3.10','en',{numeric:true})>=0){
      await go(p,'p10');
      for(let step=0;step<await p.locator('#dots .dot').count();step++) await p.locator('#bNext').click();
      const card=active(p).locator('.layer .card');
      const equation=card.locator('.eq').last();
      assert.equal(await card.evaluate(el=>getComputedStyle(el).textAlign),'justify');
      assert.equal((await equation.textContent()).trim(),'B = ΦS');
      assert.deepEqual(await equation.evaluate(el=>{
        const style=getComputedStyle(el);
        return [style.display,style.textAlign,style.whiteSpace];
      }),['block','center','nowrap']);
      await assertBounds(p,'p10');
      await active(p).locator('button[data-formula="sin"]').click();
      await assertBounds(p,'p10 线面式');
      check('磁通量页正文两端对齐，B 的分式独立居中，两种公式模式均在画布内');
    }

    const tableOnly=release.localeCompare('v1.3.1','en',{numeric:true})>=0;
    const withReset=release.localeCompare('v1.3.3','en',{numeric:true})>=0;
    await checkTurn(p,tableOnly,withReset);
    check('0°／60°／90°磁通量与投影比正确，例题控件与当前版本一致');

    await go(p, 'ex-loop');
    await active(p).locator('.bTags').click();
    const before = await active(p).locator('svg.circ').innerHTML();
    assert.match(await active(p).locator('svg.circ').textContent(), /逆时针/);
    assert.match(await active(p).locator('svg.circ .tgo').textContent(), /N 极朝向观察者/);
    assert.equal(await active(p).locator('svg.circ .tgo .xm').count(), 0);
    await active(p).locator('.bX[data-k="rev"]').click();
    assert.notEqual(await active(p).locator('svg.circ').innerHTML(), before);
    assert.match(await active(p).locator('svg.circ').textContent(), /顺时针/);
    assert.match(await active(p).locator('svg.circ .tgo').textContent(), /N 极背向观察者/);
    assert.equal(await active(p).locator('svg.circ .tgo .xm').count(), 1);
    await active(p).locator('.bX[data-k="rev"]').click();
    assert.equal(await active(p).locator('svg.circ').innerHTML(), before);
    check('环形电流反向同步改变磁场符号、方向及磁针结论');

    await go(p, 'ex-frame');
    assert.equal(await active(p).locator('input[type="range"]').getAttribute('min'), '0');
    assert.equal(await active(p).locator('input[type="range"]').getAttribute('max'), '100');
    for (const position of [0, 50, 100]) {
      await range(p, position);
      await p.waitForTimeout(850);
      assert.equal((await cell(p, 'i').textContent()).trim(), '无', 'Stationary current at ' + position);
      assert.equal(Number(await cell(p, 'Phi').textContent()), position === 50 ? 1 : 0);
    }
    async function movingCurrent(start, end) {
      await range(p, start);
      await p.waitForTimeout(850);
      let seen = false;
      for (let position = start + 1; position <= end; position++) {
        await range(p, position);
        await p.waitForTimeout(45);
        seen ||= (await cell(p, 'i').textContent()).trim() === '有';
      }
      assert(seen, 'Induced current while moving ' + start + '→' + end);
    }
    await movingCurrent(8, 28);
    await range(p, 40);
    await p.waitForTimeout(850);
    for (let position = 41; position <= 55; position++) {
      await range(p, position);
      await p.waitForTimeout(35);
      assert.equal((await cell(p, 'i').textContent()).trim(), '无', 'No current moving entirely inside');
    }
    await movingCurrent(65, 85);
    if (fs.readFileSync(source, 'utf8').includes('frameWidth:100')) {
      for (const positions of [[86, 90, 95, 100], [0, 5, 10, 15]]) {
        for (const position of positions) {
          await range(p, position);
          await p.waitForTimeout(45);
          assert.equal(Number(await cell(p, 'Phi').textContent()), 0);
          assert.equal((await cell(p, 'i').textContent()).trim(), '无', 'No current moving outside at ' + position);
        }
      }
    }
    check('线圈进入和离开时产生电流，完全场内平移及场内外静止时无电流');

    if(await active(p).evaluate(sl=>sl.classList.contains('frame-example'))){
      const frameBox=()=>active(p).locator('svg.circ rect.acs').evaluate(rect=>
        ['x','y','width','height'].map(name=>Number(rect.getAttribute(name))));
      const positions=[0,20,40,80,100], example=[];
      for(const position of positions){
        await range(p,position);
        example.push({box:await frameBox(),ratio:Number(await cell(p,'Phi').textContent())});
      }
      await go(p,'p15');
      for(const [i,position] of positions.entries()){
        await range(p,position*0.575);
        assert.deepEqual(await frameBox(),example[i].box);
        assert(Math.abs(Number(await cell(p,'Phi').textContent())/5-example[i].ratio)<0.01);
      }
      await movingCurrent(8,18);
      await movingCurrent(38,48);
      for(const position of [50,54,57.5,0,3,8]){
        await range(p,position);
        await p.waitForFunction(()=>document.querySelector('.slide.active [data-row="i"] .num').textContent==='无');
        assert.equal(Number(await cell(p,'Phi').textContent()),0);
      }
      check('第 22、23 页线框和轨迹一致，磁通量读数与感应电流判定一致');
    }

    await p.setViewportSize({ width: 1280, height: 720 });
    for (const sid of examples) {
      await go(p, sid);
      const stage = await p.locator('#stage').boundingBox();
      assert(Math.abs(stage.width - 1280) < 1 && Math.abs(stage.height - 720) < 1);
      const count = await p.locator('#dots .dot').count();
      for (let n = 0; n < count; n++) await p.locator('#bNext').click();
      await assertBounds(p, sid);
    }
    check('1280×720等比缩放，例题内容保持在画布内');

    await go(p, 'ex-b');
    await p.locator('#bEdit').click();
    const statement = active(p).locator('.obj').filter({ has: p.locator('.lead') }).first();
    await statement.dblclick();
    const editor = statement.locator('.txt[contenteditable="true"]');
    await editor.waitFor();
    await editor.press('Control+End');
    await p.keyboard.insertText(' 课堂验算');
    const download = p.waitForEvent('download');
    await p.locator('#ribbon [data-c="save"]').click();
    exported = fs.readFileSync(await (await download).path(), 'utf8');
    assert(exported.includes('课堂验算'));
    const fresh = await browser.newContext({ viewport: { width: 1280, height: 720 }, colorScheme: 'light' });
    const q = await fresh.newPage();
    observe(q);
    await q.goto(url + '/copy');
    assert.equal(await q.locator('#slides > .slide').count(), pageCount);
    for (const sid of full) {
      await go(q, sid);
      assert(await active(q).evaluate(el => el.classList.contains('blank')));
      assert.equal(await active(q).evaluate(el => getComputedStyle(el, '::after').display), 'none');
      assert((await hidden(q)).length > 0, sid + ' exported answer initially hidden');
    }
    await go(q, 'ex-b');
    assert.match(await active(q).locator('.lead').textContent(), /课堂验算/);
    await checkTurn(q,tableOnly,withReset);
    await go(q, 'ex-loop');
    await active(q).locator('.bX[data-k="rev"]').click();
    assert.match(await active(q).locator('svg.circ .tgo').textContent(), /背向观察者/);
    await go(q, 'ex-frame');
    await range(q, 50);
    assert.equal(Number(await cell(q, 'Phi').textContent()), 1);
    await fresh.close();
    check('编辑整页后导出，新上下文保留整页样式、修改、步骤和三种交互');

    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    check('全程无脚本错误及外部资源请求');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
