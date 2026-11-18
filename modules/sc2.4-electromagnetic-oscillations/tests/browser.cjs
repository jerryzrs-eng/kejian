'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const context = await browser.newContext({viewport:{width:1920,height:1080},offline:true});
    const page = await context.newPage();
    const errors = [], remote = [];
    page.on('pageerror',error=>errors.push(error.message));
    const file = path.resolve(__dirname,'../../../dist/sc2.4-electromagnetic-oscillations.html');
    const mock = process.env.COURSEWARE_PROTOCOL === 'http';
    const url = mock ? 'http://courseware.invalid/deck' : pathToFileURL(file).href;
    page.on('request',request=>{if(request.url() !== url) remote.push(request.url());});
    if (mock) await page.route(url,r=>r.fulfill({path:file,contentType:'text/html;charset=utf-8'}));
    await page.goto(url);
    const active = page.locator('#slides > .slide.active');
    const inside = selector=>active.locator(selector);
    const goto = async target=>{
      const index=await page.locator('#slides > .slide').evaluateAll((els,sid)=>els.findIndex(e=>e.dataset.sid===sid),target);
      await page.locator('#bThumbs').click();
      await page.locator('#thumbs button[data-i="'+index+'"]').click();
      assert.equal(await active.getAttribute('data-sid'),target);
    };
    const slider = inside('input[type=range]');
    const reset = inside('[data-k=reset]');
    const svg = inside('.circ');
    async function charges() {return svg.locator('.charge').allTextContents();}
    async function currentSign() {
      const shaft = svg.locator('g.amps > path').first();
      if (!await shaft.count()) return 0;
      const d = await shaft.getAttribute('d');
      const [from,,to] = d.match(/-?[\d.]+/g).map(Number);
      return Math.sign(to-from);
    }
    assert.equal(await page.locator('#slides > .slide').count(),29);
    for (const target of ['scope','induction','open-circuit','sun']) {
      await inside('[data-target="'+target+'"]').click();
      assert.equal(await active.getAttribute('data-sid'),target);
      await page.keyboard.press('Home');
    }
    await goto('scope');
    const source = inside('[data-tab=source]'), coil = inside('[data-tab=coil]');
    assert(await coil.isDisabled());
    await source.click();
    assert.deepEqual(await charges(),['+','−']);
    assert(!(await coil.isDisabled()));
    await coil.click();
    await page.waitForFunction(()=>+document.querySelector('.active input[type=range]').value >= 2);
    await inside('.bSweep').click();
    const paused = await slider.inputValue();
    await page.waitForTimeout(160);
    assert.equal(await slider.inputValue(),paused);
    await slider.fill('13');
    assert.deepEqual(await charges(),['−','+']);
    await reset.click();
    assert(await coil.isDisabled());
    assert.deepEqual(await charges(),[]);

    for (const lab of ['discharge','recharge']) {
      await goto(lab);
      await slider.fill('50');
      const original = await svg.innerHTML();
      const box = await svg.boundingBox();
      await page.mouse.move(box.x+box.width/2,box.y+box.height/3);
      await page.mouse.down();
      await page.mouse.move(box.x+box.width*0.7,box.y+box.height*0.4,{steps:5});
      await page.mouse.up();
      assert.notEqual(await svg.innerHTML(),original);
      assert.equal(await slider.inputValue(),'50');
      assert.equal(await currentSign(),-1);
      await inside('.bTags').click();
      assert(await svg.locator('text.magnetic').isVisible());
      assert(await svg.locator('text.electric').isVisible());
      await slider.fill('100');
      assert.deepEqual(await charges(),lab==='discharge'?[]:['−','+']);
      assert.equal(await currentSign(),lab==='discharge'?-1:0);
      await inside('.sbtn[data-d="1"]').click();
      assert.equal(await slider.inputValue(),'100');
      await reset.click();
      assert.equal(await slider.inputValue(),'0');
      assert.equal(await currentSign(),lab==='discharge'?0:-1);
      await slider.fill('50');
      assert.equal(await svg.innerHTML(),original,'reset restores the original projection');
    }

    await goto('cycle');
    const signs = [0,-1,0,1,0], chargeSigns = [['+','−'],[],['−','+'],[],['+','−']];
    for (const [k,letter] of [...'abcde'].entries()) {
      await inside('[data-tab="'+letter+'"]').click();
      assert.equal(+await slider.inputValue(),25*k);
      assert.equal(await currentSign(),signs[k]);
      assert.deepEqual(await charges(),chargeSigns[k]);
      const points = await svg.locator('circle.amps,circle.electric').evaluateAll(nodes=>nodes.map(el=>[+el.getAttribute('cx'),+el.getAttribute('cy')]));
      const currentY = [354,417,354,291,354][k], chargeY = [478,541,604,541,478][k];
      assert.deepEqual(points,[[115+179*k,currentY],[115+179*k,chargeY]]);
    }
    await inside('.bSweep').click();
    await page.waitForFunction(()=>+document.querySelector('.active input[type=range]').value>0);
    await page.keyboard.press('Home');
    const inactive = page.locator('#slides > [data-sid=cycle] input[type=range]');
    const stopped = await inactive.inputValue();
    await page.waitForTimeout(180);
    assert.equal(await inactive.inputValue(),stopped);
    await page.locator('#bThumbs').click();
    const visible=await page.locator('#thumbs').evaluate(t=>{
      const box=t.getBoundingClientRect();
      return [...t.querySelectorAll('.ti')].filter(el=>{const r=el.getBoundingClientRect();return r.top>=box.top && r.bottom<=box.bottom;}).length;
    });
    assert.equal(visible,7);
    await page.locator('#bThumbs').click();

    await goto('period');
    await slider.fill('60');
    const readout=()=>inside('svg .em-measure').allTextContents();
    assert((await readout()).some(t=>t.includes('0.267 μs')));
    await inside('[data-tab="60"]').click();
    assert((await readout()).some(t=>t.includes('0.377 μs')));
    await goto('frequency');
    await slider.fill('1.2');
    assert((await readout()).includes('f = 26.5 MHz'));
    await slider.fill('270');
    assert((await readout()).includes('f = 1.77 MHz'));
    await goto('induction');
    await inside('[data-k=removeLoop]').click();
    assert(!(await svg.textContent()).includes('导线环'));
    await inside('[data-tab=steady]').click();
    assert.equal(await svg.locator('.em-fieldline.electric').count(),0);
    await reset.click();
    assert((await svg.textContent()).includes('导线环'));
    await goto('wave');
    await inside('[data-tab=b]').click();
    assert.equal(await svg.locator('path.trace.electric').count(),0);
    await goto('tuning');
    await slider.fill('756');
    const lengths=await svg.locator('.meter-fill').evaluateAll(nodes=>nodes.map(n=>n.getTotalLength()));
    assert(lengths[1]>lengths[0]&&lengths[1]>lengths[2]);
    await goto('spectrum');
    await svg.locator('[data-select-tab=gamma]').click();
    assert((await svg.textContent()).includes('放射治疗'));
    await goto('order');
    for(const k of [3,2,1,0])await inside('[data-choice="'+k+'"]').click();
    await inside('[data-action=check]').click();
    assert((await inside('.sort-result').textContent()).includes('再比较'));
    await inside('[data-action=reset]').click();
    for(const k of [0,1,2,3])await inside('[data-choice="'+k+'"]').click();
    await inside('[data-action=undo]').click();
    assert(await inside('[data-action=check]').isDisabled());
    await inside('[data-choice="3"]').click();
    await inside('[data-action=check]').click();
    assert((await inside('.sort-result').textContent()).includes('顺序正确'));
    assert.deepEqual(errors,[]);
    assert.deepEqual(remote,[]);
    console.log('PASS full chapter navigation, LC frequency, wave views, resonance, spectrum and sorting, switching, playback, state signs, model rotation, trace positions, reset and leave-page pause');
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
