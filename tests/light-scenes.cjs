// 对 sc1.4 新的分步光学图示进行离线验证。旧版课件沿用 light-regression.cjs。
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const file = process.env.COURSEWARE_FILE || path.join(__dirname, '../dist/sc1.4-light.html');

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH ||
    (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)});
  try {
    const page = await browser.newPage({viewport:{width:1920,height:1080},hasTouch:true});
    const errors = [];
    const url = 'http://courseware.invalid/light';
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if (m.type()==='error') errors.push(m.text());});
    page.on('request',r=>{if (r.url()!==url) errors.push(r.url());});
    await page.context().setOffline(true);
    await page.route(url,route=>route.fulfill({path:file,contentType:'text/html;charset=utf-8'}));
    await page.goto(url);
    await page.addStyleTag({content:'*{animation:none!important;transition:none!important}'});
    const slide = page.locator('#slides > .slide.active');
    const lab = slide.locator('.lab');
    const next = () => page.keyboard.press('PageDown');
    const read = async () => (await lab.textContent()).replace(/[\s\u200b]/g,'');
    const check = async re => assert.match(await read(),re);
    const slider = lab.locator('input[type=range]');
    const adjust = x => slider.evaluate((input,value)=>{
      input.value=value;
      input.dispatchEvent(new Event('input',{bubbles:true}));
    },x);
    const choose = key => lab.locator('[data-choice="'+key+'"]').tap();
    const ids = await page.locator('#slides > .slide').evaluateAll(slides=>slides.map(s=>s.dataset.sid));
    async function go(sid,step=0) {
      await page.evaluate(i=>{
        document.querySelector('#tToc').click();
        document.querySelector('#tocList [data-i="'+i+'"]').click();
      }, ids.indexOf(sid));
      assert.equal(await slide.getAttribute('data-sid'),sid);
      for(let j=0;j<step;j++) await next();
    }
    assert.equal(ids.length,31);
    assert.equal(await page.locator('.labhost').count(),29);
    assert.equal(await page.locator('.ltable,.plot,.vgraph,.bSweep,.pdrawer').count(),0);
    for (const sid of ids.slice(1,-1)) {
      await go(sid);
      const last = await page.locator('#dots .dot').count();
      assert.equal(Number(await slide.locator('.labhost').getAttribute('data-steps')),last,sid);
      assert(await lab.locator('.opt-options,.opt-control').count()<=1,sid);
      for (let j=0;j<=last;j++) {
        if(j) await next();
        const issues=await slide.evaluate(el=>{
          const scene=el.querySelector('.optic'), out=[];
          if(!scene.childElementCount || /NaN|undefined|Infinity/.test(scene.outerHTML)) out.push('invalid scene');
          const screen=el.getBoundingClientRect(), box=scene.getBoundingClientRect();
          for(const obj of el.querySelectorAll('.obj:not(.a-hide),.opt-control,.opt-options,.opt-note,svg.optic text')) {
            const b=obj.getBoundingClientRect(), frame=obj.matches('text')?box:screen;
            if(b.width&&(b.left<frame.left-1 || b.right>frame.right+1 || b.top<frame.top-1 || b.bottom>frame.bottom+1))
              out.push(obj.textContent);
          }
          return out;
        });
        assert.deepEqual(issues,[],sid+' step '+j);
      }
      if(await slider.count()) {
        for(const edge of ['min','max']) {
          const v=await slider.getAttribute(edge);
          await adjust(v);
          assert.doesNotMatch(await lab.innerHTML(),/NaN|undefined|Infinity/,sid+' '+edge);
        }
      }
    }
    console.log('PASS 31 pages, matching steps, layouts, control limits and endpoints');
    await go('r1',1);
    assert.doesNotMatch(await read(),/1\.33/);
    await next(); await next();
    for(const a of [10,45,80]) {
      await adjust(a);
      const b=Math.asin(Math.sin(a*Math.PI/180)/1.33)*180/Math.PI;
      assert((await read()).includes('θ2='+b.toFixed(1)+'°'));
      await check(/1\.33/);
    }
    await go('r2',3);
    for(const [key,n] of [['water',1.33],['glass',1.5],['diamond',2.42]]) {
      await choose(key);
      assert((await read()).includes('v='+(3/n).toFixed(2)+'×108m/s'));
    }
    await go('r3',3); await adjust(60); await check(/35\.3°.*1\.50/);
    await go('ex-oil-a'); await check(/空桶/);
    assert.equal(await lab.locator('[aria-pressed=true]').textContent(),'空桶');
    await next(); assert.equal(await lab.locator('[aria-pressed=true]').textContent(),'半桶油');
    await go('ex-oil-b',2); await check(/45°/);
    await go('ex-tank',2); await check(/51\.4°/); assert.doesNotMatch(await read(),/103°/);
    await next(); await check(/103°/);
    await go('t1',2); assert.doesNotMatch(await read(),/临界角/);
    await go('t2',1); await check(/90°.*41\.8°/);
    await adjust(41.7); assert.doesNotMatch(await read(),/没有折射光|90°/);
    await adjust(41.9); await check(/没有折射光/);
    await go('ex-diver',3); await check(/97\.6°/);
    await go('t3',2); await check(/45°.*90°.*180°/);
    await go('ex-fiber',3); await check(/θ=C.*全反射/);
    await adjust(60); await check(/有光射出侧面/);
    await adjust(40); await check(/全反射/);
    console.log('PASS refraction, material speeds, pin method, oil, tank, critical angle, prism, cone and optical fiber');
    await go('i2',1);
    for(let m=0;m<=3;m+=.5) {
      await adjust(m);
      await check(Number.isInteger(m)?/加强.*亮条纹/:/削弱.*暗条纹/);
    }
    await go('ex-bright',2); await check(/750nm.*250nm.*250nm.*250nm.*500nm/);
    await go('i4',2); await check(/1\.75mm.*1\.60mm.*1\.25mm/);
    await go('i5',3); assert.equal(await lab.locator('[aria-pressed=true]').textContent(),'白光');
    await choose('yellow'); assert.equal(await lab.locator('[aria-pressed=true]').textContent(),'单色黄光');
    await go('m2',1); assert.equal(await slider.inputValue(),'1.13');
    await next(); assert.equal(await slider.inputValue(),'12.68');
    await page.keyboard.press('PageUp'); assert.equal(await slider.inputValue(),'1.13');
    await go('m3',2); await check(/11\.55mm.*2\.31mm/);
    assert.equal(await lab.locator('text').filter({hasText:/^Δx$/}).count(),5);
    await go('ex-dx');
    for(const dx of ['3.78','3.25','1.80']) {
      await next();
      const text=await read();
      assert(text.includes('2.70mm') && text.includes(dx+'mm'),text);
    }
    await choose('red'); await check(/3\.25mm/);
    console.log('PASS path differences, film, six-fringe readings and independent comparisons');
    await go('d1',2);
    // 从光屏中央向外找到第一暗纹，检查缝宽减半后两侧第一暗纹间距。
    for(const width of [.4,.2]) {
      await adjust(width);
      const span=await lab.locator('linearGradient').evaluate(g=>{
        const values=[...g.children].map(stop=>Number(stop.getAttribute('stop-opacity')));
        const center=(values.length-1)/2;
        let i=center;
        while(i<values.length-1&&values[i+1]<=values[i]) i++;
        return 2*(i-center)*10.5/(values.length-1);
      });
      assert(Math.abs(span-1.3/width)<.05,'central diffraction width '+span);
    }
    await go('d2',3); await check(/单缝.*双缝.*光栅/);
    await go('z2',3); await check(/无光透过/);
    for(let a=0;a<=180;a+=5) {
      await adjust(a);
      const intensity=await lab.locator('ellipse[cx="859"]').first().getAttribute('opacity');
      assert(Math.abs(Number(intensity)-Math.cos(a*Math.PI/180)**2)<1e-8);
    }
    await go('ex-lloyd',2); await check(/d=2a/);
    assert.deepEqual(errors,[]);
    console.log('PASS diffraction, polarization, Lloyd mirror and offline browser checks');
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
