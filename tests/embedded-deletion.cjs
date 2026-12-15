const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { manifests, ROOT } = require('../scripts/build.cjs');

async function check(browser, id) {
  let html = fs.readFileSync(path.join(ROOT, 'dist', id + '.html'), 'utf8');
  const errors = [];
  async function open() {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, offline: true });
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d => d.accept());
    await page.route('https://deck.invalid/', route => route.fulfill({ contentType: 'text/html', body: html }));
    await page.addInitScript(() => {
      window.showSaveFilePicker = async () => ({ name: 'test.html', createWritable: async () => ({
        write: async content => { window.saved = content; }, close: async () => {}
      }) });
    });
    await page.goto('https://deck.invalid/');
    return page;
  }
  let page = await open();
  const click = selector => page.locator(selector).evaluate(b => b.click());
  const command = name => click('#ribbon [data-c="'+name+'"]');
  const active = '.slide.active [data-course-embedded]';
  const host = active + ' > [data-lab]';
  async function goToLab() {
    await click('#bEdit');
    const index = await page.evaluate(() => Array.from(document.querySelectorAll('#slides > .slide'))
      .findIndex(sl => sl.querySelector('[data-course-embedded] > [data-lab]')));
    for(let i=0;i<index;i++) await command('pgNext');
    return index;
  }
  async function save() {
    await command('save');
    await page.waitForFunction(() => !!window.saved);
    html = await page.evaluate(() => window.saved);
    await page.close();
  }
  const index = await goToLab();
  // An independently authored chapter need not use a lab component.
  if(index < 0){await page.close();return;}
  const originalRows = await page.locator('#alist .arow').count();
  const originalObjects = await page.locator('.slide.active .layer .obj').count();
  const slider = page.locator(host + ' input[type=range]').first();
  if(await slider.isVisible()){
    const before = await slider.inputValue();
    await slider.click({position:{x:5,y:5}});
    assert.equal(await slider.inputValue(),before,'edit mode cannot change the experiment');
  }else await page.locator(host).click();
  assert(await page.locator('#ov .frm.part').isVisible());
  assert.equal(await page.locator('#ov .hdl').count(),0);
  for(const name of ['dup','front','back','bold']) assert(await page.locator('[data-c="'+name+'"]').isDisabled());
  // Add a pair to a live experiment. Its generated controls stay mounted.
  assert(await page.locator('[data-c=anim]').isEnabled());
  assert(await page.locator('.apbtns [data-a=add]').isEnabled());
  const mounted = await page.locator(host).elementHandle();
  await command('anim');
  const targetId = await page.locator(host).getAttribute('data-id');
  assert(targetId);
  assert(await mounted.evaluate(el=>el.isConnected));
  const rows = () => page.locator('#alist .arow');
  const entrance = () => rows().nth(originalRows);
  const exit = () => rows().nth(originalRows+1);
  await entrance().locator('[data-f=fx]').selectOption('zoom');
  await entrance().locator('[data-f=with]').selectOption('1');
  assert.equal(await entrance().locator('[data-f=with]').inputValue(),'1');
  await entrance().locator('[data-f=with]').selectOption('0');
  await click('.apbtns [data-a=add]');
  await command('anim');
  assert.equal(await rows().count(),originalRows+2);
  assert.equal(await page.locator('#alist .arow.sel').count(),2);
  assert.match(await exit().textContent(),/消失 · 交互对象/);
  if(id==='circuit'){
    const previous = rows().nth(originalRows-1);
    await entrance().locator('.a1').dragTo(previous.locator('.a1'));
    assert.match(await previous.textContent(),/出现 · 交互对象/);
    await command('undo');
    assert.match(await entrance().textContent(),/出现 · 交互对象/);
  }
  await exit().locator('[data-f=with]').selectOption('1');
  assert.equal(await exit().locator('[data-f=with]').inputValue(),'0');
  await exit().locator('[data-a=del]').click();
  assert.equal(await rows().count(),originalRows+1);
  await command('undo');
  assert.equal(await rows().count(),originalRows+2);
  await entrance().locator('[data-a=del]').click();
  await click('#mOk');
  assert.equal(await rows().count(),originalRows);
  assert.equal(await page.locator(host).count(),1);
  assert.equal(await page.locator(host).getAttribute('data-fx'),null);
  await command('undo');

  // Draft, copy and export must all bind the pair to the right experiment.
  await page.reload();
  await click('#nYes');
  await goToLab();
  assert.equal(await page.locator(host).getAttribute('data-id'),targetId);
  assert.equal(await entrance().locator('[data-f=fx]').inputValue(),'zoom');
  await command('pageMenu');await click('[data-p=dupPage]');
  const copyId = await page.locator(host).getAttribute('data-id');
  assert(copyId && copyId!==targetId);
  await save();
  page = await open();
  await goToLab();
  await click('.apbtns [data-a=play]');
  for(const expectedId of [targetId,copyId]){
    assert.equal(await page.locator(host).getAttribute('data-id'),expectedId);
    assert.equal(await page.locator(host).getAttribute('data-fx'),'zoom');
    const steps = await page.locator('#dots .dot').count();
    assert(steps>=2);
    const hidden = () => page.locator(host).evaluate(el=>el.classList.contains('a-hide'));
    for(let step=0;step<steps-1;step++){
      assert(await hidden());
      await click('#bNext');
    }
    assert(!await hidden());
    if(id==='circuit'){
      const resistance = page.locator(host+' .rv');
      const before = await resistance.textContent();
      await page.locator(host+' .sbtn[data-d="1"]').click();
      assert.notEqual(await resistance.textContent(),before,'shown experiment must be operable');
    }
    await click('#bNext');
    assert(await hidden());
    await click('#bPrev');
    assert(!await hidden());
    if(expectedId===targetId){await click('#bNext');await click('#bNext');}
  }
  await click('#bEdit');
  await command('pgPrev');
  await exit().locator('.aname').click();
  assert(await page.locator('#ov .frm.part').isVisible());
  await page.keyboard.press('Control+d');
  await page.keyboard.press('Delete');
  assert.equal(await page.locator(host).count(),0);
  assert.equal(await page.locator('.slide.active .layer .obj').count(),originalObjects);
  assert.doesNotMatch(await page.locator('#alist').textContent(),/揭晓结论|找不到对象|交互对象/);
  await command('undo');
  assert.equal(await page.locator(host).count(),1);
  assert.equal(await rows().count(),originalRows+2);
  await command('redo');
  assert.equal(await page.locator(host).count(),0);
  await page.reload();
  await click('#nYes');
  await click('#bEdit');
  for(let i=0;i<index;i++) await command('pgNext');
  assert.equal(await page.locator(host).count(),0);
  await command('pageMenu');await click('[data-p=dupPage]');
  assert.equal(await page.locator(host).count(),0);
  await save();
  page = await open();
  await click('#bEdit');
  for(let i=0;i<index;i++) await command('pgNext');
  for(let i=0;i<2;i++){
    assert.equal(await page.locator(active).count(),1);
    assert.equal(await page.locator(host).count(),0);
    await command('pgNext');
  }
  if(id==='circuit'){
    // An animated diagram generated at mount and a static caption share a page.
    while(!await page.locator('.slide.active #genSvg').count()){
      assert(await page.locator('[data-c=pgNext]').isEnabled());
      await command('pgNext');
    }
    const diagram=page.locator('.slide.active #genSvg');
    await page.locator('#alist .aname').filter({hasText:'N₁'}).click();
    await command('anim');
    assert.equal(await page.locator('#alist .aname').filter({hasText:'N₁'}).count(),2);
    await command('del');
    assert.equal(await diagram.locator('[data-id=n1]').count(),0);
    assert.equal(await diagram.locator('[data-id=n2]').count(),1);
    await page.locator('.slide.active .gcap').click({button:'right'});
    assert.deepEqual(await page.locator('#cmenu button').allTextContents(),['添加动画','删除交互对象']);
    await click('#cmenu [data-a=anim]');
    assert.match(await rows().last().textContent(),/消失 · 右侧 · 紫色虚线框/);
    await page.locator('.slide.active .gcap').click({button:'right'});
    await click('#cmenu [data-a=del]');
    assert.equal(await page.locator('.slide.active .gcap').count(),0);
    assert.equal(await diagram.locator('[data-id=n1]').count(),0);
    assert.doesNotMatch(await page.locator('#alist').textContent(),/找不到对象|N₁ 虚线框/);
  }
  await command('text');await page.keyboard.insertText('继续编辑');
  await save();
  assert(html.includes('继续编辑'));
  assert.deepEqual(errors,[]);
  console.log('PASS embedded animations, deletion, draft, duplicate, reopen and resave',id);
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  try {for(const {id} of manifests()) await check(browser,id);} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
