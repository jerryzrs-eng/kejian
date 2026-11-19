#!/usr/bin/env node
'use strict';
// Build contracts and an independently scaffolded chapter. No chapter-specific
// layout, graph, table, physics variable or numerical model is required here.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { pathToFileURL } = require('node:url');
const { execFileSync, spawnSync } = require('node:child_process');
const { chromium } = require('playwright');
const { ROOT, manifests, render, build } = require('../scripts/build.cjs');
const { inspectHTML } = require('../scripts/validate.cjs');
const { options, createModule } = require('../scripts/new-module.cjs');
const ids = ['circuit', 'sc3.1-momentum-conservation', 'sc3.2-3-vibration-waves', 'sc3.4-light', 'c3.13-electromagnetism'];
const pass = name => console.log('PASS ' + name);
const git = args => execFileSync('git', args, { cwd: ROOT, maxBuffer: 128 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });

function preservedOriginals() {
  const tracked = git(['ls-tree', '-r', '-z', '--name-only', 'HEAD']).toString('utf8').split('\0').filter(Boolean);
  const files = tracked.filter(file => file.startsWith('references/') || (file.startsWith('modules/') && file.endsWith('.html') && !file.includes('/src/')));
  assert(files.filter(file => file.startsWith('references/')).length >= 13, '教材参考资料缺失');
  assert(files.filter(file => file.endsWith('.html')).length >= 11, '历史 HTML 缺失');
  for (const file of files) assert(fs.readFileSync(path.join(ROOT, file)).equals(git(['show', `HEAD:${file}`])), `历史文件被修改：${file}`);
  pass('所有已跟踪的历史 HTML 与教材参考资料逐字节保留');
}

function staticContracts() {
  const all = manifests();
  for (const id of ids) assert(all.some(manifest => manifest.id === id), `缺少模块：${id}`);
  const outputs = build('all');
  const snapshots = new Map();
  for (const manifest of all) {
    const file = path.join(ROOT, 'dist', manifest.id + '.html');
    const html = fs.readFileSync(file, 'utf8');
    assert.equal(html, render(manifest));
    assert.equal(render(manifest), render(manifest), `构建不可复现：${manifest.id}`);
    assert(inspectHTML(html, manifest.id));
    snapshots.set(file, html);
    const inputs = manifest.standalone ? [] : [manifest.template, ...manifest.styles, ...manifest.scripts];
    for (const input of inputs) {
      assert(input.startsWith('shared/') || input.startsWith('modules/' + manifest.id + '/src/'), `构建读取历史原件：${input}`);
      assert.notEqual(input, manifest.original);
    }
  }
  assert.equal(outputs.length, all.length);
  build('all');
  for (const [file, html] of snapshots) assert.equal(fs.readFileSync(file, 'utf8'), html);
  pass('全部模块单文件构建，无外部资源，重复构建逐字节一致');
  const single = build('sc3.4-light');
  assert.deepEqual(single, [path.join(ROOT, 'dist/sc3.4-light.html')]);
  for (const [file, html] of snapshots) assert.equal(fs.readFileSync(file, 'utf8'), html);
  pass('可单独构建一章，其他产物不受影响');

  const html = body => `<!DOCTYPE html><html><head></head><body>${body}<script>void 0;</script></body></html>`;
  assert.throws(() => inspectHTML(html('<img src="https://example.invalid/a.png">')), /resource/i);
  assert.throws(() => inspectHTML(html('<img src="local.png">')), /resource/i);
  assert.throws(() => inspectHTML(html('<style>@import "x.css";</style>')), /dependency/i);
  assert.throws(() => inspectHTML(html('<style>p{background:url(https://example.invalid/a.png)}</style>')), /resource/i);
  assert.throws(() => inspectHTML(html('<script src="chapter.js"></script>')), /dependency/i);
  assert.throws(() => inspectHTML(html('<svg><image href="https://example.invalid/a.svg"/></svg>')), /resource/i);
  assert.doesNotThrow(() => inspectHTML(html('<img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="><svg><use href="#local"/></svg>')));
  assert.throws(() => options(['../escape']));
  assert.throws(() => options(['shared']));
  assert.throws(() => options(['sc9.9-demo', '--with', 'unknown']));
  pass('验证器拒绝运行时外部资源，初始化器拒绝路径覆盖与未知组件');
}

async function scaffoldContract() {
  const id = `sc9.9-framework-test-${process.pid}`;
  const directory = path.join(ROOT, 'modules', id), output = path.join(ROOT, 'dist', id + '.html');
  // Never clean or replace paths not created by this test invocation.
  assert(!fs.existsSync(directory) && !fs.existsSync(output), '临时测试模块已存在，请先检查');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'kejian-new-module-'));
  let created = false, browser;
  try {
    createModule({ id, title: '独立新章 <自由布局>', components: [] });
    created = true;
    const manifest = JSON.parse(fs.readFileSync(path.join(directory, 'src/module.json'), 'utf8'));
    assert.equal(manifest.config.legacyTextSelector, null);
    assert.deepEqual(manifest.scripts, [`modules/${id}/src/chapter.js`]);
    assert(!manifest.original);
    const templateFile = path.join(directory, 'src/content.html');
    // A future chapter may style and identify a page in its own way. These
    // attributes must survive duplication, draft recovery and repeated export.
    fs.writeFileSync(templateFile, fs.readFileSync(templateFile, 'utf8').replace(
      '<section class="slide" data-sid="intro"',
      '<section class="slide free-page" id="free-layout-intro" style="--page-note: 7; background-color: rgb(242, 242, 242)" data-layout="wide free" data-chapter-token="unit-a" aria-label="自由全幅页面" data-sid="intro"'));
    fs.writeFileSync(templateFile, fs.readFileSync(templateFile, 'utf8').replace(
      /<div data-course-content class="custom-content">/g,
      '$&<div data-navigation><button data-go="1">指定步骤</button><button data-go="99">大步骤</button><button data-go="-5">负步骤</button><button data-go="0.7">小数步骤</button><button data-go="end">最后一步</button></div>'));
    fs.writeFileSync(path.join(directory, 'src/chapter.js'), `Courseware.chapters[${JSON.stringify(id)}] = function(api) {
      function log(type,sid,state) {
        var entries=JSON.parse(document.body.dataset.lifecycle||'[]');
        entries.push({type:type,sid:sid,state:state});
        document.body.dataset.lifecycle=JSON.stringify(entries);
      }
      return {mount:function(slide){
        var sid=slide.dataset.sid, controls=api.$('[data-navigation]',slide);
        function navigate(event) {
          var button=event.target.closest('[data-go]');
          if(button) api.go(api.indexOf('explore'),button.dataset.go==='end'?'end':Number(button.dataset.go));
        }
        if(controls) controls.addEventListener('click',navigate);
        log('mount',sid);
        return [{
          stop:function(){log('stop',sid);},
          onStep:function(state){log('step',sid,state);},
          dispose:function(){if(controls)controls.removeEventListener('click',navigate);log('dispose',sid);}
        }];
      }};
    };`);
    const before = fs.readFileSync(templateFile, 'utf8');
    const duplicate = spawnSync(process.execPath, [path.join(ROOT, 'scripts/new-module.cjs'), id], { cwd: ROOT, encoding: 'utf8' });
    assert.notEqual(duplicate.status, 0, '重复初始化应拒绝覆盖');
    assert.equal(fs.readFileSync(path.join(directory, 'src/content.html'), 'utf8'), before);
    build(id);
    const built = fs.readFileSync(output, 'utf8');
    assert(!built.includes('Courseware.createLabPanel'), '普通正文新章不应加载实验组件');
    assert(!built.includes('function plot('), '普通正文新章不应加载图像工具');
    pass('无需复制历史课件即可初始化与构建新章，按需组件默认不加载');

    const executablePath = process.env.CHROMIUM_PATH || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
    browser = await chromium.launch({ executablePath, headless: true });
    const errors = [], external = [];
    const fileMode = process.argv.includes('--file');
    const documents = new Map();
    function documentURL(file) {
      if (fileMode) return pathToFileURL(file).href;
      const url = 'http://127.0.0.1/courseware/' + encodeURIComponent(path.basename(file));
      documents.set(url, file);
      return url;
    }
    async function context() {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, acceptDownloads: true });
      await context.setOffline(true);
      // Managed Chromium may prohibit file:// entirely. The default check serves
      // only these known HTML documents through Playwright interception while
      // the context remains offline; --file is the strict direct-open check.
      if (!fileMode) await context.route('http://127.0.0.1/courseware/**', route => {
        const file = documents.get(route.request().url());
        return file ? route.fulfill({ contentType: 'text/html; charset=utf-8', body: fs.readFileSync(file) }) : route.abort();
      });
      await context.addInitScript(() => { window.showSaveFilePicker = undefined; });
      context.on('page', page => {
        page.on('pageerror', error => errors.push(error.message));
        page.on('dialog', dialog => dialog.type() === 'beforeunload' ? dialog.accept() : dialog.dismiss());
        page.on('request', request => { if (!/^(file:|blob:|data:)/.test(request.url()) && !documents.has(request.url())) external.push(request.url()); });
      });
      return context;
    }
    async function checkLayout(page, count) {
      const layouts = page.locator('#slides > .slide[data-layout="wide free"]');
      assert.equal(await layouts.count(), count, '自由布局页面数量应保留');
      for (const layout of await layouts.all()) {
        assert(await layout.evaluate(el => el.classList.contains('free-page')), '章节自有 class 应保留');
        assert.equal(await layout.getAttribute('id'), 'free-layout-intro');
        assert.equal(await layout.getAttribute('style'), '--page-note: 7; background-color: rgb(242, 242, 242)');
        assert.equal(await layout.getAttribute('data-chapter-token'), 'unit-a');
        assert.equal(await layout.getAttribute('aria-label'), '自由全幅页面');
        assert.equal(await layout.evaluate(el => getComputedStyle(el).getPropertyValue('--page-note').trim()), '7');
      }
    }
    const journal = page => page.evaluate(() => JSON.parse(document.body.dataset.lifecycle || '[]'));
    async function stepState(page) { return (await journal(page)).filter(entry => entry.type === 'step').at(-1).state; }
    async function deleteCurrent(page) {
      await page.locator('#ribbon [data-c="pageMenu"]').click();
      await page.locator('#pop [data-p="delPage"]').click();
      await page.locator('#mOk').click();
    }
    const first = await context(), p = await first.newPage();
    await p.goto(documentURL(output));
    await checkLayout(p, 1);
    assert.equal(await p.locator('#slides > .slide').count(), 2);
    assert.equal(await p.locator('.slide.active').getAttribute('data-sid'), 'intro');
    assert.equal(await p.locator('.left,.right,.ltable,.vgraph,svg.circ').count(), 0, '新章不应隐含双栏或实验结构');
    assert.equal(await p.locator('.slide.active h1').textContent(), '独立新章 <自由布局>');
    await p.keyboard.press('PageDown');
    assert.equal(await p.locator('.slide.active').getAttribute('data-sid'), 'explore');
    assert(!(await p.locator('[data-id="o3"]').isVisible()));
    await p.keyboard.press('ArrowRight');
    await p.locator('[data-id="o3"]').waitFor({state:'visible'});
    assert(await p.locator('[data-id="o3"]').isVisible());
    await p.keyboard.press('Home');
    assert.equal(await p.locator('.slide.active').getAttribute('data-sid'), 'intro');
    pass(`新章${fileMode ? '直接 file://' : '离线文档拦截'}打开，自由页面、翻页和分步揭示正常`);
    assert.deepEqual(await stepState(p), {page:'intro',index:0,step:0,editing:false});
    for (const [requested, expected] of [['1',1],['-5',0],['99',1],['0.7',0],['end',1]]) {
      await p.locator(`.slide.active [data-go="${requested}"]`).click();
      assert.deepEqual(await stepState(p), {page:'explore',index:1,step:expected,editing:false});
      const reveal = p.locator('[data-id="o3"]');
      await reveal.waitFor({state:expected ? 'visible' : 'hidden'});
    }
    assert((await journal(p)).some(entry => entry.type === 'stop' && entry.sid === 'intro'));
    assert.equal((await journal(p)).filter(entry => entry.type === 'dispose').length,0, '普通导航不能永久释放页面');
    await p.keyboard.press('Home');
    pass('章节活动收到稳定分步通知，数字导航取整并限制范围，支持 end，翻页仅暂停');

    await p.locator('.slide.active [data-go="1"]').click();
    await p.reload();
    assert.equal(await p.locator('.slide.active').getAttribute('data-sid'), 'explore');
    assert.equal(await p.locator('#readingResume [role="status"]').textContent(), '已跳转到上次关闭页面');
    await p.getByRole('button', { name: '返回首页' }).click();
    assert.equal(await p.locator('.slide.active').getAttribute('data-sid'), 'intro');
    pass('新章自动保存章节 API 导航位置，并可从恢复提示返回首页');

    async function insert(page, text) {
      await page.locator('#bEdit').click();
      await page.locator('#ribbon [data-c="text"]').click();
      await page.keyboard.insertText(text);
      await page.keyboard.press('Escape');
    }
    async function save(page, filename) {
      const downloading = page.waitForEvent('download');
      await page.locator('#ribbon [data-c="save"]').click();
      await (await downloading).saveAs(filename);
      assert(inspectHTML(fs.readFileSync(filename, 'utf8'), filename));
    }
    await insert(p, '新章编辑与副本检查');
    await p.locator('#ribbon [data-c="pageMenu"]').click();
    await p.locator('#pop [data-p="dupPage"]').click();
    assert.equal(await p.locator('#slides > .slide').count(), 3);
    assert.notEqual(await p.locator('.slide.active').getAttribute('data-sid'), 'intro', '副本需生成独立页面标识');
    await checkLayout(p, 2);
    assert.equal((await stepState(p)).editing,true,'编辑模式应在分步通知中显式可见');
    await p.locator('#ribbon [data-c="pageMenu"]').click();
    await p.locator('#pop [data-p="dupPage"]').click();
    const removedSid=await p.locator('.slide.active').getAttribute('data-sid');
    await checkLayout(p,3);
    await deleteCurrent(p);
    assert.equal(await p.locator('#slides > .slide').count(),3);
    await checkLayout(p,2);
    const removalLog=(await journal(p)).filter(entry=>entry.sid===removedSid);
    assert.equal(removalLog.filter(entry=>entry.type==='dispose').length,1,'永久删除需释放活动一次');
    assert.equal(removalLog.at(-2).type,'stop');
    assert.equal(removalLog.at(-1).type,'dispose');
    await p.reload();
    await p.locator('#notice.show').waitFor();
    await p.locator('#nYes').click();
    assert.equal(await p.locator('#slides > .slide').count(), 3);
    await checkLayout(p, 2);
    await p.locator('#bEdit').click();
    pass('自由页面 class/id/style/data/aria 属性在编辑复制及草稿恢复后保留');
    const copy = path.join(temp, 'copy.html');
    await save(p, copy);
    const second = await context(), q = await second.newPage();
    await q.goto(documentURL(copy));
    await checkLayout(q, 2);
    assert.equal(await q.locator('#slides > .slide').count(), 3);
    assert.equal(await q.locator('.slide.active .obj .txt').filter({ hasText: '新章编辑与副本检查' }).count(), 1);
    assert.equal(await q.locator('.slide.active [data-course-content]').count(), 1, '自由嵌入内容应导出保留');
    await insert(q, '副本可再次编辑');
    await q.locator('#ribbon [data-c="pgNext"]').click();
    await q.locator('#ribbon [data-c="pgNext"]').click();
    assert.equal(await q.locator('.slide.active').getAttribute('data-sid'),'explore');
    await deleteCurrent(q);
    assert.equal(await q.locator('#slides > .slide').count(),2);
    await q.reload();
    await q.locator('#notice.show').waitFor();
    await q.locator('#nYes').click();
    assert.equal(await q.locator('#slides > .slide').count(),2);
    await checkLayout(q,2);
    const draftRemoval=(await journal(q)).filter(entry=>entry.sid==='explore');
    assert.equal(draftRemoval.filter(entry=>entry.type==='dispose').length,1,'恢复草稿剔除页面需释放活动');
    assert.equal(draftRemoval.at(-2).type,'stop');
    assert.equal(draftRemoval.at(-1).type,'dispose');
    await q.locator('#bEdit').click();
    pass('编辑删除与草稿剔除页面均先暂停，再永久释放活动');
    const recopy = path.join(temp, 'recopy.html');
    await save(q, recopy);
    const third = await context(), r = await third.newPage();
    await r.goto(documentURL(recopy));
    await checkLayout(r, 2);
    assert.equal(await r.locator('#slides > .slide').count(), 2);
    assert.equal(await r.locator('.slide.active .obj .txt').filter({ hasText: '副本可再次编辑' }).count(), 1);
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    pass('新章编辑、布局属性、导出、全新离线上下文重开和再次编辑保存均正常');
  } finally {
    if (browser) await browser.close();
    if (created) {
      fs.rmSync(directory, { recursive: true });
      fs.rmSync(output, { force: true });
    }
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

// Exercise optional components independently, so the baseline free-layout
// chapter cannot accidentally become dependent on either component's DOM.
async function componentContracts() {
  const variants = [
    {
      name: 'plot', components: ['plot'],
      markup: '<svg class="plot" data-demo-plot viewBox="0 0 960 330" style="height:330px"></svg>',
      chapter: id => `Courseware.chapters[${JSON.stringify(id)}] = function(api) {
        return { mount: function(slide) {
          var svg = api.$('[data-demo-plot]', slide);
          if (svg) api.plot(svg, {h:330,x0:-2,x1:2,cur:1,xl:'u',yl:'v',f:api.f1,fn:function(x){return x*x;}});
          return [];
        }};
      };`
    },
    {
      name: 'lab', components: ['lab-panel'],
      markup: '<div data-demo-lab></div>',
      chapter: id => `Courseware.chapters[${JSON.stringify(id)}] = function(api) {
        var panels = Courseware.createLabPanel({helpers:api,definitions:{position:{
          h:420,noSweep:true,
          x:{min:0,max:10,step:1,def:2,dec:0,name:'位置',unit:''},
          svg:function(L){return '<circle data-demo-point cx="'+(100+40*L.x)+'" cy="200" r="24" fill="currentColor"/>';}
        }}});
        return {mount:function(slide){
          var host = api.$('[data-demo-lab]',slide);
          return host ? [panels.activity(panels.mount(host,'position'))] : [];
        }};
      };`
    }
  ];
  const executablePath = process.env.CHROMIUM_PATH || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
  const browser = await chromium.launch({executablePath, headless:true});
  try {
    for (const variant of variants) {
      const id = `sc9.9-component-${variant.name}-${process.pid}`;
      const directory = path.join(ROOT,'modules',id), output = path.join(ROOT,'dist',id+'.html');
      assert(!fs.existsSync(directory) && !fs.existsSync(output), '临时组件模块已存在，请先检查');
      let created = false, context;
      try {
        createModule({id,title:'可选组件独立测试',components:variant.components});
        created = true;
        const manifest = JSON.parse(fs.readFileSync(path.join(directory,'src/module.json'),'utf8'));
        assert.equal(manifest.scripts.includes('shared/ui/lab-panel.js'), variant.name === 'lab');
        assert.equal(manifest.scripts.includes('shared/graphics/plot.js'), variant.name === 'plot');
        assert.equal(manifest.styles.includes('shared/ui/lab-panel.css'), variant.name === 'lab');
        assert.equal(manifest.styles.includes('shared/graphics/plot.css'), variant.name === 'plot');
        const template = path.join(directory,'src/content.html');
        fs.writeFileSync(template,fs.readFileSync(template,'utf8').replace(
          '<p>这里可以放置本章独立的模拟、图像或交互。</p>',variant.markup));
        fs.appendFileSync(path.join(directory,'src/styles.css'),'\n.custom-content { inset:330px 96px 40px; }\n');
        fs.writeFileSync(path.join(directory,'src/chapter.js'),variant.chapter(id));
        build(id);
        const html = fs.readFileSync(output,'utf8');
        assert.equal(html.includes('Courseware.createLabPanel'),variant.name === 'lab');
        assert.equal(html.includes('function plot('),variant.name === 'plot');
        const errors = [], external = [], fileMode = process.argv.includes('--file');
        const url = fileMode ? pathToFileURL(output).href : 'http://127.0.0.1/components/'+id+'.html';
        context = await browser.newContext({viewport:{width:1280,height:720}});
        await context.setOffline(true);
        if (!fileMode) await context.route(url,route=>route.fulfill({contentType:'text/html; charset=utf-8',body:html}));
        const page = await context.newPage();
        page.on('pageerror',error=>errors.push(error.message));
        page.on('request',request=>{if(request.url()!==url&&!/^(blob:|data:)/.test(request.url()))external.push(request.url());});
        await page.goto(url);
        if (variant.name === 'plot') {
          assert.equal(await page.locator('.slide.active .plot').count(),1);
          assert.equal(await page.locator('.lab,.ltable,.pdrawer').count(),0);
          const curve = await page.locator('.slide.active .plot .cv').evaluate(el=>({
            path:el.getAttribute('d'),stroke:getComputedStyle(el).stroke,fill:getComputedStyle(el).fill,
            width:getComputedStyle(el).strokeWidth
          }));
          assert(curve.path.startsWith('M') && curve.path.includes(' L'), '单独选用的图像工具应实际绘制曲线');
          assert.notEqual(curve.stroke,'none','新章图像曲线应有可见默认线色');
          assert.equal(curve.fill,'none');
          assert.equal(curve.width,'5px','plot.css 应加载');
          assert.equal(await page.locator('.plot .pv').textContent(),'1.0');
        } else {
          assert.equal(await page.locator('.slide.active .lab').count(),1);
          assert.equal(await page.locator('.plot,.ltable,.vgraph,.pdrawer,.bParam,.bSweep').count(),0,
            '无 rows/graph/defs 的独立实验不应生成表格、图像或参数抽屉');
          assert.equal(await page.locator('[data-demo-point]').getAttribute('cx'),'180');
          const range = page.locator('.slide.active input[type=range]');
          await range.fill('6');
          assert.equal(await page.locator('[data-demo-point]').getAttribute('cx'),'340');
          assert.equal(await page.locator('.slide.active .rv').textContent(),'6');
        }
        assert.deepEqual(errors,[]);
        assert.deepEqual(external,[]);
        pass(variant.name === 'plot'
          ? '独立选用 plot：加载必要样式与绘图能力，无实验表格或布局要求'
          : '独立选用 lab-panel：滑块驱动自有图形，无数据表、图像或参数抽屉要求');
      } finally {
        if (context) await context.close();
        if (created) {
          fs.rmSync(directory,{recursive:true});
          fs.rmSync(output,{force:true});
        }
      }
    }
  } finally { await browser.close(); }
}

(async () => {
  if (!process.argv.includes('--scaffold')) {
    preservedOriginals();
    staticContracts();
  }
  await scaffoldContract();
  await componentContracts();
})().catch(error => { console.error(error); process.exitCode = 1; });
