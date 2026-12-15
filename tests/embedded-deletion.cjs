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
  for(const name of ['dup','anim','front','back','bold']) assert(await page.locator('[data-c="'+name+'"]').isDisabled());
  await page.keyboard.press('Control+d');
  await page.keyboard.press('Delete');
  assert.equal(await page.locator(host).count(),0);
  assert.equal(await page.locator('.slide.active .layer .obj').count(),originalObjects);
  assert.doesNotMatch(await page.locator('#alist').textContent(),/揭晓结论/);
  await command('undo');
  assert.equal(await page.locator(host).count(),1);
  assert.equal(await page.locator('#alist .arow').count(),originalRows);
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
    await command('del');
    assert.equal(await diagram.locator('[data-id=n1]').count(),0);
    assert.equal(await diagram.locator('[data-id=n2]').count(),1);
    await page.locator('.slide.active .gcap').click({button:'right'});
    assert.deepEqual(await page.locator('#cmenu button').allTextContents(),['删除交互对象']);
    await click('#cmenu [data-a=del]');
    assert.equal(await page.locator('.slide.active .gcap').count(),0);
    assert.equal(await diagram.locator('[data-id=n1]').count(),0);
    assert.doesNotMatch(await page.locator('#alist').textContent(),/找不到对象|N₁ 虚线框/);
  }
  await command('text');await page.keyboard.insertText('继续编辑');
  await save();
  assert(html.includes('继续编辑'));
  assert.deepEqual(errors,[]);
  console.log('PASS embedded deletion, draft, duplicate, reopen and resave',id);
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
  try {for(const {id} of manifests()) await check(browser,id);} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
