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
  assert.equal(await all.count(),37);
  const order=await all.evaluateAll(ss=>ss.slice(1).map(s=>s.dataset.section));
  assert.deepEqual(order.filter((v,i)=>i===0||v!==order[i-1]),['2.1','2.2','2.3','2.4','2.5','2.6','3.1','3.2','3.3','3.4','3.5','复习']);
  assert.equal(await all.locator('.movie').count(),5);
  assert.equal(await all.locator('.labhost,.pdrawer').count(),0);
  for (let n=1;n<=37;n++){
    await go(n);
    await page.evaluate(()=>{for(const item of document.querySelectorAll('#dots .dot'))document.querySelector('#bNext').click()});
    const issues=await active.evaluate(sl=>{
      const rows=[...sl.querySelectorAll('.obj')];
      const bad=rows.filter((o,i)=>o.offsetTop+o.offsetHeight>1008 || o.scrollWidth>o.offsetWidth+4 ||
        (i>0 && rows[i-1].offsetTop+rows[i-1].offsetHeight > o.offsetTop+2)).map(o=>o.innerText);
      const host=sl.querySelector('.figure');
      if (!host.firstElementChild || host.scrollHeight>host.clientHeight+2)bad.push('figure');
      if ([...host.querySelectorAll('img')].some(img=>!img.naturalWidth))bad.push('image');
      const right=sl.querySelector('.right');
      if (right.offsetLeft!==sl.clientWidth/2 || right.offsetWidth!==sl.clientWidth/2 ||
        rows.some(o=>o.offsetLeft+o.offsetWidth>right.offsetLeft))bad.push('halves');
      if (rows.some(o=>o.innerText.includes('÷') || o.innerText.replaceAll('m/s','').includes('/')))bad.push('inline division');
      for(const fraction of sl.querySelectorAll('.fr')){
        const [numerator,denominator]=fraction.children;
        if (!denominator || numerator.getBoundingClientRect().bottom>denominator.getBoundingClientRect().top+.5 ||
          !parseFloat(getComputedStyle(numerator).borderBottomWidth)) bad.push('fraction layout');
      }
      if (host.scrollWidth>host.clientWidth+2) bad.push('horizontal figure overflow');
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
  assert.equal(await active.locator('#spr-tip').getAttribute('opacity'),'1');
  // During the 4 s trace, the ball, ruler and changing end of the path
  // display the same displacement even if the presenter scrubs backwards.
  for (const t of [0.01,.5,1,1.5,2,1.35,1.02,.73,.13,2]) {
    await seek((18+2*t)/22);
    const a=await active.evaluate(sl=>{
      const get=id=>sl.querySelector('#spr-'+id);
      const curve=get('curve'),tip=get('tip'),end=curve.getPointAtLength(curve.getTotalLength());
      return [+sl.querySelector('input').value,get('sphere').transform.baseVal[0].matrix.e,
        get('pointer').cx.baseVal.value,tip.cx.baseVal.value,tip.cy.baseVal.value,end.x,end.y];
    });
    const stamp=(22*a[0]/10000-18)/2, dx=140*Math.sin(Math.PI*stamp);
    [510+dx,510+dx,104+408*stamp,447-dx,104+408*stamp,447-dx].forEach((v,i)=>
      assert(Math.abs(a[i+1]-v)<.05,'spring sync '+stamp+' s, coordinate '+i));
  }

  await go(7);
  const periodBar=active.locator('.period-controls');
  await periodBar.locator('.later').click();
  assert.equal(await slider.inputValue(),'0.1');
  await periodBar.locator('.earlier').click();
  assert.equal(await slider.inputValue(),'0');
  const drag=async (x,y,delta)=>{
    const [a,b]=await active.locator('.figure svg').evaluate((svg,[x,y,delta])=>
      [x,x+delta].map(px=>{
        const p=new DOMPoint(px,y).matrixTransform(svg.getScreenCTM());
        return [p.x,p.y];
      }),[x,y,delta]);
    await page.mouse.move(...a);
    await page.mouse.down();
    await page.mouse.move(...b,{steps:8});
    await page.mouse.up();
  };
  // Move the arrow, then the two cursors.
  await drag(314,92,198);
  assert(Math.abs(+await slider.inputValue()-1)<=.01);
  await drag(314,214,99);
  assert(Math.abs(+await slider.inputValue()-1.5)<=.02);
  await drag(809,274,-198);
  assert(Math.abs(+await slider.inputValue()-.5)<=.02);
  const faults=await active.evaluate(sl=>{
    const range=sl.querySelector('input'), bad=[];
    for(let n=0;n<=200;n++) {
      const t=n/100;
      range.valueAsNumber=t;
      range.dispatchEvent(new Event('input'));
      const [a,b]=[...sl.querySelectorAll('[data-mark]')].map(m=>m.getCTM());
      const start=sl.querySelector('[data-window]').transform.baseVal[0].matrix.e;
      const y=sl.querySelector('[data-mark]').transform.baseVal[0].matrix.f;
      const text=sl.querySelector('[data-state]').textContent;
      const nums=[...sl.querySelectorAll('[data-stamp]')].map(el=>parseFloat(el.textContent));
      if(Math.abs(a.f-b.f)>.001 || Math.abs((b.e-a.e)/a.a-396)>.01 ||
        Math.abs(start-(116+198*t))>.01 || Math.abs(y-(326-133*Math.sin(Math.PI*t)))>.01 ||
        nums[0]!==t || Math.abs(nums[1]-t-2)>.001 ||
        ((n%100===50)!==text.includes('速度均为零'))) bad.push(t);
    }
    return bad;
  });
  assert.deepEqual(faults,[]);
  assert(await periodBar.locator('.later').isDisabled());
  await periodBar.locator('.rewind').click();
  assert.equal(await slider.inputValue(),'0');

  await go(13);
  assert.equal(await slider.inputValue(),'5');
  for (const deg of [20,0,5]){
    await active.locator('[data-degree="'+deg+'"]').click();
    assert.equal(await slider.inputValue(),String(deg));
    assert.equal(await active.locator('[data-deg]').textContent(),deg+'°');
  }
  const angleErrors=await active.evaluate(sl=>{
    const range=sl.querySelector('input'), bad=[];
    const read=k=>sl.querySelector('[data-'+k+']');
    for(let n=0;n<=200;n++) {
      range.valueAsNumber=n/10;
      range.dispatchEvent(new Event('input'));
      const r=n*Math.PI/1800, s=Math.sin(r);
      if(Math.abs(+read('radian').textContent-r)>.0000051 || Math.abs(+read('sine').textContent-s)>.0000051 ||
         (r>s && r-s<1e-5 ? read('gap').textContent!=='< 0.00001' :
           Math.abs(+read('gap').textContent-(r-s))>.0000051) ||
         Math.abs(read('ball').cx.baseVal.value-162-420*s)>.001 ||
         Math.abs(read('ball').cy.baseVal.value-61-420*Math.cos(r))>.001 ||
         Math.abs(read('radbar').width.baseVal.value-478*n/200)>.001 ||
         Math.abs(read('sinbar').width.baseVal.value-478*s/(Math.PI/9))>.001
      ) bad.push(n/10);
    }
    return bad;
  });
  assert.deepEqual(angleErrors,[]);
  await go(17);
  for(const [i,u] of [0,.23,.46,.69,1].entries()){
    await seek(u);
    assert.equal(await active.locator('[data-pen=entry][visibility=visible]').count(),i+1);
    assert.equal(await active.locator('[data-pen=current]').getAttribute('cy'),String(107+i*105));
  }
  await go(21);
  const xs=[];
  for(const u of [1/7,3/7,5/7,1]){
    await seek(u);
    const x=await active.evaluate(s=>['[data-bead="4"]','[data-crest]'].map(sel=>s.querySelector(sel).transform.baseVal.getItem(0).matrix.e));
    assert.equal(x[0],368);
    xs.push(x[1]);
  }
  assert(xs.every((v,i)=>!i||v>xs[i-1]));
  await go(27);
  for(const u of [0,.5,1,.1667,.89,.23,0]){
    await seek(u);
    const pair=await active.locator('[data-stylus] circle').evaluateAll(cs=>cs.map(c=>c.cy.baseVal.value));
    const y=80*Math.sin(3*Math.PI*u);
    assert(Math.abs(pair[0]+y-163)<.01 && Math.abs(pair[1]+y-491)<.01);
  }
  await go(34);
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
  console.log('PASS 37 pages, 11 sections, 5 films, equal panels, fractions, synchronized sampling, movable period, 201 angles, counters, playback and rewind (offline HTTP mock)');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{await run(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
