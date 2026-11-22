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
    const views={p2:'俯视图',p6:'俯视图',p7:'主视图','ex-loop':'主视图',p8:'主视图',
      p10:'主视图','ex-turn':'主视图',p12:'俯视图',p13:'主视图',p14:'主视图',p17:'主视图'};
    async function checkRailGrid(flat){
      const grid=await svg.evaluate((n,flat)=>{
        const [right,left,other]=[...n.querySelector('.rail-guide').getAttribute('d')
          .matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(m=>[+m[1],+m[2]]);
        const [ux,uy]=[right[0]-left[0],right[1]-left[1]];
        const [vx,vy]=[other[0]-left[0],other[1]-left[1]];
        const det=ux*vy-uy*vx;
        return [...n.querySelectorAll('.rail-field')].map((line,i)=>{
          const box=line.getBBox();
          const p=flat?{x:box.x+box.width/2,y:box.y+box.height/2}:line.getPointAtLength(line.getTotalLength());
          if(!flat){
            const crossing=n.querySelectorAll('.rail-crossing')[i];
            if(Math.hypot(p.x-crossing.cx.baseVal.value,p.y-crossing.cy.baseVal.value)>.11)
              throw new Error('Field shaft misses the rail plane marker');
          }
          const x=p.x-left[0],y=p.y-left[1];
          return [(x*vy-y*vx)/det,(ux*y-uy*x)/det];
        });
      },flat);
      assert.equal(grid.length,27);
      for(const [i,[along,across]] of grid.entries()){
        assert(Math.abs(along-(i%9+1)*60/550)<.002);
        assert(Math.abs(across-(Math.floor(i/9)+1)/4)<.002);
      }
    }
    for(const [sid,view] of Object.entries(views)){
      await go(sid);
      assert.equal(await slide.locator('[data-k="flat"]').textContent(),view);
      const before=await model();await orbit();
      assert.notEqual(await model(),before,sid+' orbits');
      if(sid==='p12') await checkRailGrid(false);
      await svg.dblclick({position:{x:20,y:20}});
      assert.equal(await model(),before,sid+' restores its original view');
      const rows=await slide.locator('.num').allTextContents();
      for(const flat of [false,true]){
        if(flat){
          await press('flat');assert(await svg.evaluate(n=>n.classList.contains('is-flat')));
          assert.equal(await slide.locator('[data-k="flat"]').textContent(),'立体图');
        }
        if(sid==='p12') await checkRailGrid(flat);
        if(sid==='p14'){
          assert(await svg.evaluate(n=>{
            const red=getComputedStyle(n.querySelector('.space-inner')).stroke;
            const strokes=[...n.querySelectorAll('.circuit-a .wr,.circuit-a .varr line')];
            const fills=[...n.querySelectorAll('.circuit-a .ink,.circuit-a .varr polygon')];
            return strokes.length>=5 && fills.length===3 &&
              strokes.every(el=>getComputedStyle(el).stroke===red) &&
              fills.every(el=>getComputedStyle(el).fill===red) &&
              getComputedStyle(n.querySelector('.space-wire-front')).stroke!==red;
          }),'A leads, battery, switch and rheostat use the A winding colour');
        }
      }
      await press('flat');assert.deepEqual(await slide.locator('.num').allTextContents(),rows);
      assert.equal(await model(),before,sid+' switches without losing the experiment state');
    }

    for(const sid of ['p10','ex-turn']){
      await go(sid);
      assert.deepEqual(await slide.locator('.flux-switch button').allTextContents(),['法线式','线面式']);
      const initial=await model(),readings=await slide.locator('.num').allTextContents();
      assert.equal(await slide.locator('.vgraph,[data-tab="graph"]').count(),0);
      const marks=svg.locator('[data-el="Phi"] circle.fa');
      const normalButton=slide.locator('.flux-normal-toggle'), normal=svg.locator('.flux-normal');
      const choose=mode=>slide.locator('button[data-formula="'+mode+'"]').click();
      const hitRows=()=>marks.evaluateAll(nodes=>[...new Set(nodes.map(n=>Number(n.dataset.fieldY)))].sort((a,b)=>a-b));
      assert.equal(await normal.count(),0);
      await normalButton.click();assert.equal(await normal.count(),1);
      await normalButton.click();
      for(const [theta,count] of [[0,5],[36,5],[37,3],[66,3],[67,1],[90,0]]){
        await setRange(theta);
        const rows=await hitRows();
        assert.equal(rows.length,count,sid+' spatial rows at '+theta);
        assert.equal(await marks.count(),count*3,'Three depths in each intersected row');
        assert.equal(await normal.count(),theta===0?0:1);
        assert.equal(await normalButton.isDisabled(),theta!==0);
        await press('flat');
        assert.deepEqual(await hitRows(),rows);
        assert.equal(await marks.count(),count,'One field line per row in the cross section');
        assert.equal(await normal.count(),theta===0?0:1);
        await press('flat');
      }
      if(sid==='p10'){
        // Check the field itself after changing both physical parameters.
        await slide.locator('.bParam').click();
        await slide.locator('.prow[data-k="B"] [data-d="1"]').click();
        await slide.locator('.prow[data-k="S"] [data-d="1"]').click();
        await slide.locator('.pClose').click();
        await setRange(37);
        const spatialRows=await hitRows();
        assert.equal(spatialRows.length,5);
        const segments=svg.locator('path.space-field');
        assert(await segments.evaluateAll(paths=>{
          const directions=paths.map(p=>{
            const a=p.getPointAtLength(0),b=p.getPointAtLength(p.getTotalLength());
            return Math.atan2(b.y-a.y,b.x-a.x);
          });
          return directions.every(d=>Math.abs(d-directions[0])<.015);
        }),'Uniform field lines remain straight and parallel');
        await press('flat');
        assert.deepEqual(await hitRows(),spatialRows);
        const heights=await svg.locator(':scope > path.fl').evaluateAll(paths=>paths.map(p=>p.getPointAtLength(0).y));
        const spacing=heights[1]-heights[0];
        assert(heights.length>=5 && heights.every((y,i)=>Math.abs(y-heights[0]-i*spacing)<.2));
        await press('flat');
        await slide.locator('.bParam').click();await slide.locator('.pReset').click();await slide.locator('.pClose').click();
      }
      await setRange(37);
      const cosValues=await slide.locator('.num').allTextContents();
      await choose('sin');
      assert.equal(await normal.count(),0);
      assert(await normalButton.isEnabled());
      await slide.locator('.bTags').click();
      for(const flat of [false,true]){
        if(flat) await press('flat');
        assert.equal(await svg.locator('.flux-angle').textContent(),'α = 53°');
        assert.equal(await slide.locator('input[type=range]').inputValue(),'37');
        assert.match(await slide.locator('.rval').textContent(),/θ/);
        assert.match(await slide.locator('[data-row="Phi"] .rel').textContent(),/sin α/);
        assert.deepEqual(await slide.locator('.num').allTextContents(),cosValues);
        await normalButton.click();assert.equal(await normal.count(),1);
        await normalButton.click();assert.equal(await normal.count(),0);
        await choose('cos');assert(await normalButton.isDisabled());assert.equal(await normal.count(),1);
        assert.equal(await svg.locator('.flux-angle').textContent(),'θ');
        await choose('sin');assert.equal(await normal.count(),0);
      }
      await normalButton.click();await setRange(90);
      assert.equal(await svg.locator('.flux-angle').textContent(),'α = 0°');
      assert.equal(await normal.count(),1);
      await setRange(0);assert.equal(await svg.locator('.flux-angle').textContent(),'α = 90°');
      await slide.locator('.bTags').click();await press('reset');
      assert.equal(await slide.locator('button[data-formula="cos"]').getAttribute('aria-pressed'),'true');
      assert.equal(await model(),initial);

      const points=()=>svg.locator('.space-face').getAttribute('d').then(d=>d.match(/-?[\d.]+/g).map(Number));
      const original=await points();
      const r=await svg.boundingBox(),scale=r.width/960;
      for(const axis of ['yaw','pitch']){
        const x=r.x+60,y=r.y+8;
        const distance=(Math.PI/2)*scale/(axis==='yaw'?.005:.004);
        let previous=original;
        for(let quarter=0;quarter<4;quarter++){
          await page.mouse.move(x,y);await page.mouse.down();
          await page.mouse.move(x+(axis==='yaw'?distance:0),y+(axis==='pitch'?distance:0),{steps:6});
          await page.mouse.up();
          const next=await points();
          assert(next.some((v,i)=>Math.abs(v-previous[i])>10),sid+' rotates through each quadrant');
          previous=next;
        }
        assert(previous.every((v,i)=>Math.abs(v-original[i])<4),sid+' full '+axis+' orbit');
        assert.deepEqual(await slide.locator('.num').allTextContents(),readings);
        await press('reset');
      }
      await setRange(90);
      assert.equal(await marks.count(),0);
      assert.equal(await value('Phi'),0);
      await orbit();await press('flat');await slide.locator('.bSweep').click();await press('reset');
      assert.equal(await slide.locator('input[type=range]').inputValue(),'0');
      assert.equal(await slide.locator('.bSweep.on,.circ.is-flat').count(),0);
      assert.deepEqual(await slide.locator('.num').allTextContents(),readings);
      assert.equal(await model(),initial);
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
    const spatialRadii=(await arcRadii()).slice(0,4);
    for(const flat of [false,true]){
      if(flat) await press('flat');
      await checkField(false);await toggleField();await checkField(true);
      const arcs=await arcRadii();
      assert.equal(arcs.length,flat?0:8);
      checkRings(spatialRadii);
      if(!flat) assert.deepEqual(arcs.slice(4),spatialRadii);
      if(flat){
        const plan=await svg.locator('circle.fl').evaluateAll(c=>c.map(p=>p.r.baseVal.value));
        checkRings(plan);
        for(let i=0;i<4;i++) assert(Math.abs(spatialRadii[i]/spatialRadii[3]-plan[i]/plan[3])<.001);
      }
      const before=await arrowAngles();await press('rev');
      assert.deepEqual(await arcRadii(),arcs);
      const after=await arrowAngles();
      assert.equal(after.length,8);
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
    await slide.locator('.bParam').click();
    await slide.locator('.prow[data-k="l"] [data-d="-1"]').click();
    await slide.locator('.pClose').click();await setRange(.5);
    for(const flat of [false,true]){
      if(flat) await press('flat');
      const lengths=[];
      for(const key of ['F1','F2']){
        const length=await svg.locator('[data-el="'+key+'"]').evaluate(g=>{
          const arrow=g.querySelector('polygon'),[tip,left,right]=Array.from(arrow.points);
          const stem=g.querySelector('path'),start=stem.getPointAtLength(0),end=stem.getPointAtLength(stem.getTotalLength());
          if(Math.abs(tip.x-end.x)>.1 || !(tip.y<end.y && end.y<=left.y) || right.x-left.x<12) return 0;
          return start.y-tip.y;
        });
        assert(length>=20,'Visible arrowhead on the end of the weakest force vector');
        lengths.push(length);
      }
      assert(Math.abs(lengths[0]/lengths[1]-2)<.02);
    }
    for(const sid of ['p8','p10','p12','p13','p14','p15','p17','p20']){
      await go(sid);
      const units=slide.locator('.val-unit');
      assert(await units.count()>0,sid+' has physical readings');
      assert.equal(await slide.locator('.reading-unit').count(),0);
      assert(await units.evaluateAll(nodes=>nodes.every(unit=>{
        const row=unit.closest('tr'),b=unit.getBoundingClientRect(),num=unit.previousElementSibling;
        return num.matches('.num') && !row.querySelector('.nm').textContent.includes(' / ')
          && b.left>=num.getBoundingClientRect().right-1
          && b.right<=unit.closest('td').getBoundingClientRect().right
          && parseFloat(getComputedStyle(unit).fontSize)<parseFloat(getComputedStyle(num).fontSize);
      })),sid+' units appear once, smaller and within the value cell');
    }
    const highlightedPages=await page.locator('#slides>.slide').evaluateAll(pages=>pages
      .filter(sl=>sl.querySelector('.chip .fr,.chip sup')).map(sl=>sl.dataset.sid));
    assert(highlightedPages.includes('ex-area'));
    for(const sid of highlightedPages){
      await go(sid);
      const steps=await page.locator('#dots .dot').count();
      for(let i=0;i<steps;i++) await page.locator('#bNext').click();
      assert(await slide.locator('.layer .chip:has(.fr,sup)').evaluateAll(chips=>chips.every(chip=>{
        const outer=chip.getBoundingClientRect();
        return [...chip.querySelectorAll('.fr>span,sup')].every(n=>{
          const b=n.getBoundingClientRect();
          return b.top>=outer.top && b.bottom<=outer.bottom && b.left>=outer.left && b.right<=outer.right;
        });
      })),sid+' answer background encloses fractions and exponents');
    }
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
