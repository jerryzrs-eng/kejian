// CHROMIUM_PATH=/usr/bin/chromium node tests/basic-vibration-waves.cjs
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const id = 'sc1.2-3-vibration-waves-basic';

async function run(browser){
  const page=await browser.newPage({viewport:{width:1280,height:720}, reducedMotion:'reduce',offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const url='http://deck.test/';
  page.on('request',r=>{if (r.url()!==url && /^https?:/.test(r.url()))errors.push(r.url());});
  await page.route(url,r=>r.fulfill({path:path.resolve(__dirname,'../dist',id+'.html'),contentType:'text/html;charset=utf-8'}));
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
  const all=page.locator('#slides > .slide');
  const active=page.locator('#slides > .slide.active');
  const slider=active.locator('input[type=range]');
  const go=async n=>{
    await page.evaluate(n=>{
      document.querySelector('#tToc').click();
      document.querySelectorAll('#tocList button')[n-1].click();
    },n);
    assert.equal(await active.getAttribute('data-sid'),await all.nth(n-1).getAttribute('data-sid'));
  };
  const seek=async u=>slider.evaluate((s,u)=>{s.value=String(Math.round(u*10000));s.dispatchEvent(new Event('input'))},u);
  assert.equal(await all.count(),36);
  const order=await all.evaluateAll(ss=>ss.slice(1).map(s=>s.dataset.section));
  assert.deepEqual(order.filter((v,i)=>i===0||v!==order[i-1]),['2.1','2.2','2.3','2.4','2.5','2.6','3.1','3.2','3.3','3.4','3.5','复习']);
  assert.equal(await all.locator('.movie').count(),5);
  assert.equal(await all.locator('.labhost,.pdrawer').count(),0);
  for (let n=1;n<=36;n++){
    await go(n);
    await page.evaluate(()=>{for(const item of document.querySelectorAll('#dots .dot'))document.querySelector('#bNext').click()});
    const issues=await active.evaluate(sl=>{
      const rows=[...sl.querySelectorAll('.obj')];
      const bad=rows.filter((o,i)=>o.offsetTop+o.offsetHeight>1008 || o.scrollWidth>o.offsetWidth+4 ||
        (i>0 && rows[i-1].offsetTop+rows[i-1].offsetHeight > o.offsetTop+2)).map(o=>o.innerText);
      const host=sl.querySelector('.figure');
      if (!host.firstElementChild || host.scrollHeight>host.clientHeight+2)bad.push('figure');
      if ([...host.querySelectorAll('img')].some(img=>!img.naturalWidth))bad.push('image');
      const cap=sl.querySelector('.caption');
      if (cap && cap.offsetTop+cap.offsetHeight>1008)bad.push('caption');
      return bad;
    });
    assert.deepEqual(issues,[], 'layout on page '+n+': '+issues);
  }
  await go(4);
  await active.locator('.rewind').click();
  for(let k=0;k<=8;k++){
    await active.locator('.increment').click();
    const dots=await active.locator('[data-spr-record]').evaluateAll(items=>items.filter(e=>e.getAttribute('opacity')==='1').map(e=>[e.cx.baseVal.value,e.cy.baseVal.value]));
    assert.equal(dots.length,k+1);
    assert.equal(dots[k][0],104+102*k);
    assert(Math.abs(dots[k][1]-(447-140*Math.sin(Math.PI*k/4)))<.01);
  }
  await active.locator('.increment').click();
  assert.equal(await active.locator('#spr-curve').getAttribute('opacity'),'1');
  await go(16);
  for(const [i,u] of [0,.23,.46,.69,1].entries()){
    await seek(u);
    assert.equal(await active.locator('[data-pen=entry][visibility=visible]').count(),i+1);
    assert.equal(await active.locator('[data-pen=current]').getAttribute('cy'),String(107+i*105));
  }
  await go(20);
  const xs=[];
  for(const u of [1/7,3/7,5/7,1]){
    await seek(u);
    const x=await active.evaluate(s=>['[data-bead="4"]','[data-crest]'].map(sel=>s.querySelector(sel).transform.baseVal.getItem(0).matrix.e));
    assert.equal(x[0],368);
    xs.push(x[1]);
  }
  assert(xs.every((v,i)=>!i||v>xs[i-1]));
  await go(26);
  for(const u of [0,.5,1,.1667,.89,.23,0]){
    await seek(u);
    const pair=await active.locator('[data-stylus] circle').evaluateAll(cs=>cs.map(c=>c.cy.baseVal.value));
    const y=80*Math.sin(3*Math.PI*u);
    assert(Math.abs(pair[0]+y-163)<.01 && Math.abs(pair[1]+y-491)<.01);
  }
  await go(33);
  await seek(1);
  assert.deepEqual(await active.locator('[data-track] text:last-child').allTextContents(),['9 个','12 个','18 个']);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await go(4);
  await active.locator('.rewind').click();
  await active.locator('.increment').click();
  await page.waitForFunction(()=>document.querySelector('.slide.active .play').textContent==='继续',null,{timeout:8000});
  assert.equal(await slider.inputValue(),'727');
  await active.locator('.play').click();
  await page.waitForFunction(()=>+document.querySelector('.slide.active input').value>800);
  await active.locator('.play').click();
  const paused=await slider.inputValue();
  await go(5);await go(4);
  assert.equal(await slider.inputValue(),paused);
  assert.deepEqual(errors,[]);
  console.log('PASS 36 pages, 11 sections, 5 films, geometry, sample points, counters, playback and rewind (offline HTTP mock)');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{await run(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
