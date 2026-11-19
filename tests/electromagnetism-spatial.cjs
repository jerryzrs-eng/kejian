// Check geometry and classroom controls against the actual standalone lesson.
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
  try {
    const ctx = await browser.newContext({viewport:{width:1440,height:810},offline:true});
    const page = await ctx.newPage(), problems = [];
    const url = 'http://courseware.invalid/lesson';
    page.on('pageerror', e => problems.push(e.message));
    page.on('request', r => { if (r.url() !== url) problems.push(r.url()); });
    await page.route(url, route => route.fulfill({
      path:path.resolve(__dirname,'../dist/c3.13-electromagnetism.html'),contentType:'text/html;charset=utf-8'
    }));
    await page.goto(url);
    const slide=page.locator('#slides > .slide.active'), svg=slide.locator('.circ,[data-prism]');
    async function go(sid) {
      const i=await page.locator('#slides > .slide').evaluateAll((s,id)=>s.findIndex(p=>p.dataset.sid===id),sid);
      assert(i>=0);
      await page.locator('#bMore').click();
      await page.locator('#tToc').click();
      await page.locator('#toc [data-i="'+i+'"]').click();
    }
    const press=k=>slide.locator('button[data-k="'+k+'"]').click();
    const value=k=>slide.locator('[data-row="'+k+'"] .num').textContent().then(Number);
    async function setRange(v) {
      await slide.locator('input[type=range]').evaluate((n,v)=>{
        n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}));
      },v);
    }
    const model=()=>svg.innerHTML();
    async function orbit() {
      const r=await svg.boundingBox(),x=r.x+r.width*.71,y=r.y+r.height*.62;
      await page.mouse.move(x,y);await page.mouse.down();
      await page.mouse.move(x+48,y+28,{steps:5});await page.mouse.up();
    }
    for(const [sid,index] of [['p1',0],['ex-turn',14],['p22',33]]){
      await go(sid);
      await page.locator('#bThumbs').click();
      const visible=await page.locator('#thumbs').evaluate(nav=>{
        const clip=nav.getBoundingClientRect();
        return [...nav.children].filter(row=>{
          const r=row.getBoundingClientRect();
          return r.top>=clip.top-1 && r.bottom<=clip.bottom+1;
        }).map(row=>Number(row.querySelector('.tn').textContent));
      });
      assert.equal(visible.length,9,'Nine complete thumbnails at '+sid);
      assert(visible.includes(index+1));
      const next=visible.find(n=>n!==index+1);
      await page.locator('#thumbs .ti>button[data-i="'+(next-1)+'"]').click();
      assert.equal(await page.locator('#slides>.slide').nth(next-1).getAttribute('data-sid'),await slide.getAttribute('data-sid'));
    }
    for(const sid of ['p2','p6','p7','ex-loop','p8','p10','ex-turn','p12','p13','p14','p17']){
      await go(sid);
      const before=await model();await orbit();
      assert.notEqual(await model(),before,sid+' orbits');
      await svg.dblclick({position:{x:20,y:20}});
      assert.equal(await model(),before,sid+' restores its original view');
      const rows=await slide.locator('.num').allTextContents();
      await press('flat');assert(await svg.evaluate(n=>n.classList.contains('is-flat')));
      await press('flat');assert.deepEqual(await slide.locator('.num').allTextContents(),rows);
      assert.equal(await model(),before,sid+' switches without losing the experiment state');
    }

    await go('p2-rod');
    assert.equal(await page.locator('#dots .dot').count(),0);
    const rodPath=svg.locator('path.wr.thick').first(),rest=await rodPath.getAttribute('d');
    const restX=await rodPath.evaluate(p=>p.getPointAtLength(0).x);
    const rodMoves=direction=>page.waitForFunction(({x,direction})=>{
      const p=document.querySelector('.slide.active .circ path.wr.thick');
      return direction*(p.getPointAtLength(0).x-x)>25;
    },{x:restX,direction});
    await press('power');await rodMoves(1);
    await press('rev');await rodMoves(-1);
    await press('power');
    await page.waitForFunction(d=>document.querySelector('.slide.active .circ path.wr.thick').getAttribute('d')===d,rest);
    await orbit();assert.notEqual(await rodPath.getAttribute('d'),rest);

    await go('p2-wires');
    assert.equal(await page.locator('#dots .dot').count(),0);
    const waitForSpacing=direction=>page.waitForFunction(direction=>{
      const wires=[...document.querySelectorAll('.slide.active .circ path.wr.thick')];
      const x=wires.map(p=>p.getPointAtLength(p.getTotalLength()/2).x);
      const gap=x[1]-x[0],rest=wires[1].getPointAtLength(0).x-wires[0].getPointAtLength(0).x;
      return direction ? direction*(gap-rest)>40 : Math.abs(gap-rest)<.1;
    },direction);
    await press('power');await waitForSpacing(-1);
    await slide.locator('[data-tab="opposite"]').click();await waitForSpacing(1);
    await press('power');await waitForSpacing(0);

    // Compare the area of the displayed projection with its numerical reading, from two cameras.
    await go('ex-turn');
    async function projectionArea() {
      const d=await svg.locator('.space-shadow').getAttribute('d');
      const a=Array.from(d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g),m=>[+m[1],+m[2]]);
      assert.equal(a.length,4);
      return Math.abs(a.reduce((sum,[x,y],i)=>{const [u,v]=a[(i+1)%4];return sum+x*v-u*y;},0))/2;
    }
    for(let camera=0;camera<2;camera++){
      if(camera) await orbit();
      await press('0');const area=await projectionArea();assert(area>500);
      for(const [angle,expected] of [[0,1],[60,.5],[90,0]]){
        await press(String(angle));
        assert.equal(await value('Phi'),expected);assert.equal(await value('Sp'),expected);
        assert(Math.abs(await projectionArea()/area-expected)<.003,'projected area at '+angle);
      }
    }

    await go('ex-loop');
    await slide.locator('.bTags').click();
    // Hit-test the two visible crossings. The wire covers the back half and
    // the front half covers the wire, even when current reversal swaps N and S.
    for(let view=0;view<2;view++){
      if(view) await orbit();
      for(const reversed of [false,true]){
        if(reversed) await press('rev');
        const hits=await svg.evaluate(node=>{
          const wire=node.querySelector('.wr.thick');
          return [...node.querySelectorAll('.loop-pole')].map(pole=>{
            const [x1,y1,xt,yt,x2,y2]=pole.getAttribute('d').match(/-?[\d.]+/g).map(Number);
            const x0=(x1+x2)/2,y0=(y1+y2)/2,overlap=[];
            for(let i=0;i<=150;i++){
              const t=i/150,p=new DOMPoint(x0+t*(xt-x0),y0+t*(yt-y0));
              if(wire.isPointInStroke(p)&&pole.isPointInFill(p)) overlap.push(p);
            }
            if(!overlap.length) return 'missing crossing';
            const p=overlap[Math.floor(overlap.length/2)].matrixTransform(node.getScreenCTM());
            const top=document.elementsFromPoint(p.x,p.y).find(n=>n===wire||n===pole);
            return top===wire?'wire':top===pole?pole.classList[0]:'missing hit';
          });
        });
        assert.deepEqual(hits,['wire',reversed?'nS':'nN']);
      }
      await press('rev');
    }

    await go('p6');
    const toggleField=()=>slide.locator('.bTags').click();
    async function checkField(on){
      const elements=svg.locator('.fl,.tgo polygon');
      assert(await svg.locator('.fl').count()>0);
      assert(await svg.locator('.tgo polygon').count()>0);
      assert.equal(await elements.evaluateAll((nodes,on)=>nodes.every(n=>
        (getComputedStyle(n).visibility==='visible')===on),on),true);
      assert(await svg.locator('.cf,.cs').first().isVisible(),'current marker remains visible');
    }
    function checkRings(radii){
      assert.equal(radii.length,4);
      const gaps=radii.slice(1).map((r,i)=>r-radii[i]);
      assert(gaps[0]>0 && gaps[1]>gaps[0] && gaps[2]>gaps[1],'field lines thin out with radius');
    }
    const arcRadii=()=>svg.locator('path.fl').evaluateAll(paths=>paths.map(p=>p.getBBox().width/2));
    const arrowAngles=()=>svg.locator('.tgo polygon').evaluateAll(tips=>tips.map(p=>p.transform.baseVal.getItem(1).angle));
    for(const flat of [false,true]){
      if(flat) await press('flat');
      await checkField(false);await toggleField();await checkField(true);
      const arcs=await arcRadii();
      assert.equal(arcs.length,8);
      const radii=arcs.slice(0,4);
      checkRings(radii);
      assert.deepEqual(arcs.slice(4),radii);
      if(flat){
        const plan=await svg.locator('circle.fl').evaluateAll(c=>c.map(p=>p.r.baseVal.value));
        checkRings(plan);
        for(let i=0;i<4;i++) assert(Math.abs(radii[i]/radii[3]-plan[i]/plan[3])<.001);
      }
      const before=await arrowAngles();await press('rev');
      assert.deepEqual(await arcRadii(),arcs);
      const after=await arrowAngles();
      assert.equal(after.length,flat?12:8);
      after.forEach((angle,i)=>assert(Math.cos((angle-before[i])*Math.PI/180)<-.999,'field tangent reverses'));
      await checkField(true);await toggleField();await checkField(false);
    }
    await go('p7');
    for(const view of ['spatial','flat']){
      if(view==='flat') await press('flat');
      for(const tab of ['loop','sol']){
        await slide.locator('.tb[data-tab="'+tab+'"]').click();
        await checkField(false);await toggleField();await checkField(true);
        await press('rev');await checkField(true);
        await press('rev');await toggleField();await checkField(false);
      }
    }
    await press('flat');await toggleField();
    const poles=()=>svg.locator('text.tN').getAttribute('x');
    const n=Number(await poles());await press('rev');assert(Number(await poles())<n);
    await go('p8');await setRange(1);
    assert.equal(await value('F1'),.12);assert.equal(await value('F2'),.06);
    await setRange(5);assert.equal(await value('F1'),.6);assert.equal(await value('F2'),.3);
    await go('p13');await setRange(24);const at24=await value('Phi');await setRange(28);
    assert(await value('Phi')>at24,'insertion continues to change the flux inside the winding');
    await go('p14');await press('sw');
    await page.waitForFunction(()=>document.querySelector('.slide.active [data-row="I"] .num').textContent==='0.30');
    await page.waitForFunction(()=>document.querySelector('.slide.active [data-row="i"] .num').textContent==='无');
    await press('sw');
    await page.waitForFunction(()=>document.querySelector('.slide.active [data-row="i"] .num').textContent==='有');
    await page.waitForFunction(()=>document.querySelector('.slide.active [data-row="i"] .num').textContent==='无');

    await go('ex-prism');const before=await model();await orbit();assert.notEqual(await model(),before);
    for(let i=0;i<3;i++) await page.locator('#bNext').click();
    assert.equal(await svg.locator('.space-prism-selected').count(),1);
    assert.equal(await svg.locator('.space-shadow').count(),1);
    await go('p17');
    const curve=()=>svg.locator('path.rw:not(.sp)').first().getAttribute('d');
    const frozen=await curve(), wavelength=await slide.locator('[data-row="lam"] .num').textContent();
    await press('playing');
    await page.waitForFunction(d=>document.querySelector('.slide.active .circ path.rw:not(.sp)').getAttribute('d')!==d,frozen);
    await press('playing');const paused=await curve();await page.waitForTimeout(150);
    assert.equal(await curve(),paused);assert.equal(await slide.locator('[data-row="lam"] .num').textContent(),wavelength);
    assert.deepEqual(problems,[]);
    console.log('PASS camera and plane controls, field reversal, force, projected geometry, induction, prism and wave motion');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
