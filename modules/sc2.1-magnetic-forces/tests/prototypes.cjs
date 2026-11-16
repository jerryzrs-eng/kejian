'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../../..');
const current=path.join(root,'dist/sc2.1-magnetic-forces.html');
const original=path.join(__dirname,'../sc2.1-magnetic-forces_v1.1.html');
const light=path.join(root,'dist/sc3.4-light.html');
const protocol=process.env.COURSEWARE_PROTOCOL||'file';
assert(['http','file'].includes(protocol));
const output=process.env.MAGNETIC_ARTIFACTS||fs.mkdtempSync(path.join(os.tmpdir(),'sc21-prototypes-'));
fs.mkdirSync(output,{recursive:true});
const documents=new Map(),errors=[],external=[],layoutFailures=[];
const targets={ 'amp-size':'force',radius:'radius',mass:'mass' };
function url(file){if(protocol==='file')return pathToFileURL(file).href;const u='http://prototype.invalid/'+encodeURIComponent(file);documents.set(u,file);return u;}
async function context(browser,options={}){
 const c=await browser.newContext({viewport:{width:1920,height:1080},colorScheme:'light',acceptDownloads:true,...options});
 await c.setOffline(true);if(protocol==='http')await c.route('http://prototype.invalid/**',r=>{const f=documents.get(r.request().url());return f?r.fulfill({contentType:'text/html;charset=utf-8',body:fs.readFileSync(f)}):r.abort();});
 await c.addInitScript(()=>{window.showSaveFilePicker=undefined;});
 c.on('page',p=>{p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url())&&!documents.has(r.url()))external.push(r.url());});p.on('dialog',d=>d.type()==='beforeunload'?d.accept():d.dismiss());});return c;
}
async function go(p,sid){const i=await p.locator('#slides>.slide').evaluateAll((ss,sid)=>ss.findIndex(s=>s.dataset.sid===sid),sid);assert(i>=0,sid+' exists');await goIndex(p,i);}
async function goIndex(p,i){await p.locator('#bMore').click();await p.locator('#tToc').click();await p.locator(`#toc [data-i="${i}"]`).click();}
async function revealSteps(p){const n=await p.locator('#dots .dot').count();for(let i=0;i<n;i++)await p.keyboard.press('ArrowRight');}
async function set(p,key,value){await p.locator(`.slide.active [data-k="${key}"]`).evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));},value);}
async function result(p){return p.locator('.slide.active .result').innerText();}
async function save(p,name){const download=p.waitForEvent('download');await p.locator('#ribbon [data-c=save]').click();const f=path.join(output,name+'.html');await(await download).saveAs(f);return f;}
async function layout(p,label){
 const issues=await p.locator('.slide.active [data-visual]').evaluate(host=>{
  const bad=[],r=host.getBoundingClientRect(),scale=r.width/900;
  for(const e of host.querySelectorAll('svg.scene,.controls,.slider,.slider>*,.result,.lab-note,.mv-legend,.crow,.srow,.view')){
   if(!e.getClientRects().length)continue;const a=e.getBoundingClientRect();if(a.width&&a.height&&(a.left<r.left-2||a.top<r.top-2||a.right>r.right+2||a.bottom>r.bottom+2))bad.push('outside interaction: '+e.className);
   if(!(e instanceof SVGElement)&&e.scrollWidth>e.clientWidth+2)bad.push('horizontal overflow: '+e.className);
  }
  for(const e of host.querySelectorAll('.result,.slider>span,.slider strong,.nm,.num'))if(parseFloat(getComputedStyle(e).fontSize)<38)bad.push('small core quantity '+e.className);
  for(const e of host.querySelectorAll('[data-role=secondary]'))if(parseFloat(getComputedStyle(e).fontSize)<30)bad.push('small secondary '+e.className);
  const labels=[...host.querySelectorAll('svg.scene text,svg.circ text')].filter(e=>getComputedStyle(e).visibility!=='hidden'&&parseFloat(getComputedStyle(e).opacity)>0);
  for(const t of labels){const a=t.getBoundingClientRect(),v=t.ownerSVGElement.getBoundingClientRect();if(a.left<v.left-2||a.top<v.top-2||a.right>v.right+2||a.bottom>v.bottom+2)bad.push('clipped SVG text: '+t.textContent);}
  for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++){const a=labels[i].getBoundingClientRect(),b=labels[j].getBoundingClientRect();if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>3*scale&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>3*scale)bad.push('overlapping SVG labels: '+labels[i].textContent+'/'+labels[j].textContent);}
  const blocks=[...host.querySelectorAll(':scope>.scene,:scope>.controls,:scope>.result,:scope>.lab-note')];for(let i=0;i<blocks.length;i++)for(let j=i+1;j<blocks.length;j++){const a=blocks[i].getBoundingClientRect(),b=blocks[j].getBoundingClientRect();if(a.width&&a.height&&b.width&&b.height&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2*scale)bad.push('overlapping reading groups');}
  return bad;
 });if(issues.length){layoutFailures.push({label,issues});console.error(label,issues);}
}
async function exercise(p,sid){
 if(sid==='amp-size'){
  const panel=p.locator('.slide.active .shared-inquiry');
  for(const [theta,force] of [[0,0],[30,.25],[90,.5],[180,0]]){await panel.locator('input[type=range]').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},theta);assert(Math.abs(parseFloat(await panel.locator('.num').innerText())-force)<.001,'F at theta '+theta);await layout(p,sid+' theta '+theta);}
  await panel.locator('.bTags').click();assert.match(await panel.locator('.rel').innerText(),/sin/);await layout(p,'force revealed');await panel.locator('input[type=range]').evaluate(e=>{e.value=90;e.dispatchEvent(new Event('input',{bubbles:true}));});await panel.locator('.bParam').click();await panel.locator('.pReset').click();assert.equal(parseFloat(await panel.locator('.num').innerText()),.5,'perpendicular default force');
  for(const [key,steps]of [['B',5],['I',10]])for(let n=0;n<steps;n++)await panel.locator(`.prow[data-k=${key}] .pb[data-d="-1"]`).click();
  assert.equal(parseFloat(await panel.locator('.num').innerText()),0,'zero field/current yields zero force');assert.match(await panel.locator('.mv-conditions').innerText(),/B = 0.00 T.*I = 0.0 A/,'conditions follow parameters');
  await panel.locator('.pReset').click();assert.match(await panel.locator('.mv-conditions').innerText(),/B = 0.50 T.*I = 2.0 A/,'conditions reset with parameters');await panel.locator('.pClose').click();await panel.locator('[data-tab=graph]').click();await layout(p,'force graph');assert(await panel.locator('.plot .cv').count());await panel.locator('[data-tab=table]').click();
 }else if(sid==='radius'){
  for(const v of [2,3,4])for(const B of [.15,.2,.3]){await set(p,'v',v);await set(p,'B',B);const expected=1.67e-27*v*1e5/(1.6e-19*B)*100;assert.equal(await p.locator('.slide.active [data-reading=radius]').innerText(),expected.toFixed(2),'radius output');assert.match(await result(p),/cm/,'radius unit');await layout(p,'radius '+v+'/'+B);}
  assert(!/T\s*=/.test(await result(p)),'radius result is focused on radius');
  for(const [v,B]of [[2,.3],[4,.15]]){await set(p,'v',v);await set(p,'B',B);await p.locator('.slide.active [data-action=play]').click();const before=await p.locator('.slide.active .scene').innerHTML();for(let phase=1;phase<=8;phase++){await p.waitForTimeout(2*Math.PI/(1.2*B/.2)/8*1000);await layout(p,`radius moving ${v}/${B} phase ${phase}/8`);}assert.notEqual(await p.locator('.slide.active .scene').innerHTML(),before,'radius particle moves');await p.locator('.slide.active [data-action=play]').click();}
  await p.locator('.slide.active [data-action=reset]').click();assert.equal(await p.locator('.slide.active [data-k=v]').inputValue(),'3');assert.equal(await p.locator('.slide.active [data-action=play]').getAttribute('aria-pressed'),'false');
 }else{
  for(const mass of [20,22,40])for(const U of [500,1000,1500]){await set(p,'mass',mass);await set(p,'U',U);const m=mass*1.66054e-27,q=1.6e-19,d=2*Math.sqrt(2*m*U/q)/.2*100;assert.equal(await p.locator('.slide.active [data-reading=distance]').innerText(),d.toFixed(2),'mass distance');assert.match(await result(p),/cm/,'distance unit');await layout(p,'mass '+mass+'/'+U);assert(await p.locator('.slide.active .scene').evaluate(svg=>{const v=svg.viewBox.baseVal;return [...svg.querySelectorAll('.mv-selected,.mv-reference')].every(e=>{const r=e.getBBox();return r.x>=v.x-1&&r.y>=v.y-1&&r.x+r.width<=v.x+v.width+1&&r.y+r.height<=v.y+v.height+1;});}),'both mass trajectories fit the viewBox');}
  assert(!/所选离子/.test(await result(p)),'mass input is not repeated as a result');await p.locator('.slide.active [data-action=reset]').click();assert.equal(await p.locator('.slide.active [data-k=mass]').inputValue(),'22');assert.equal(await p.locator('.slide.active [data-k=U]').inputValue(),'1000');
 }
}
async function visualSignature(p){await p.bringToFront();await p.mouse.move(10,10);await p.locator('.slide.active').evaluate(async s=>{await Promise.all(s.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})));await new Promise(requestAnimationFrame);});return p.locator('.slide.active').evaluate(s=>[...s.querySelectorAll('.layer,.obj,.txt,.txt>*,.interaction,.lab,.scene,.scene text,.sbtn,.tb,.tg2,.slider,.slider>*,.result,.lab-note,.crow,.srow,.ltable,.rel,.rval')].map(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();const props=['fontSize','fontFamily','lineHeight','fontWeight','color','backgroundColor','borderRadius','borderWidth','padding','gap','display','position'];return {tag:e.tagName,text:e.textContent,rect:[r.x,r.y,r.width,r.height].map(x=>Math.round(x*10)/10),style:Object.fromEntries(props.map(k=>[k,c[k]]))};}));}
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const c=await context(browser),p=await c.newPage();await p.goto(url(current));assert.equal(await p.locator('#slides>.slide').count(),46);
 for(const [sid,variant]of Object.entries(targets)){await go(p,sid);assert.equal(await p.locator('.slide.active [data-visual]').getAttribute('data-visual'),variant);await layout(p,sid+' initial');await revealSteps(p);await exercise(p,sid);}
 for(const viewport of [{width:1280,height:720},{width:1536,height:864},{width:1280,height:800}]){await p.setViewportSize(viewport);for(const sid of Object.keys(targets)){await go(p,sid);await layout(p,sid+' scaled '+viewport.width+'x'+viewport.height);}}await p.setViewportSize({width:1920,height:1080});
 // Compare all other pages to the preserved v1.1, including computed control styles.
 const baselineContext=await context(browser),baseline=await baselineContext.newPage();await baseline.goto(url(original));
 const sids=await p.locator('#slides>.slide').evaluateAll(ss=>ss.map(s=>s.dataset.sid));
 for(const sid of sids.filter(s=>!targets[s])){await go(p,sid);await go(baseline,sid);await revealSteps(p);await revealSteps(baseline);assert.deepEqual(await visualSignature(p),await visualSignature(baseline),'unchanged page '+sid);}
 // Shared button style is validated against the mature light panel, not redefined in the test.
 const reference=await baselineContext.newPage();await reference.goto(url(light));await go(reference,'r1');await go(p,'amp-size');
 const buttonStyle=async(page,sel)=>page.locator(sel).first().evaluate(e=>{const c=getComputedStyle(e);return {font:c.fontSize,radius:c.borderRadius,padding:c.padding,background:c.backgroundColor};});
 assert.deepEqual(await buttonStyle(p,'.slide.active .sbtn'),await buttonStyle(reference,'.slide.active .sbtn'),'shared nudge retains mature appearance');
 assert.deepEqual(await buttonStyle(p,'.slide.active .tb:not(.on)'),await buttonStyle(reference,'.slide.active .tb:not(.on)'),'shared tab retains mature appearance');
 await baselineContext.close();
 // Each variant must survive duplication, export in a new context, editing and a second export.
 for(const [sid,variant]of Object.entries(targets)){
  const editContext=await context(browser),edit=await editContext.newPage();await edit.goto(url(current));await go(edit,sid);await edit.locator('#bEdit').click();await edit.locator('#ribbon [data-c=pageMenu]').click();await edit.locator('#pop [data-p=dupPage]').click();
  const duplicateIndex=await edit.locator('#slides>.slide').evaluateAll(ss=>ss.findIndex(s=>s.classList.contains('active')));assert.equal(await edit.locator('.slide.active [data-visual]').getAttribute('data-visual'),variant);
  const first=await save(edit,sid+'-copied');await editContext.close();
  const fresh=await context(browser),copy=await fresh.newPage();await copy.goto(url(first));await goIndex(copy,duplicateIndex);assert.equal(await copy.locator('.slide.active [data-visual]').getAttribute('data-visual'),variant);await exercise(copy,sid);
  await copy.locator('#bEdit').click();await copy.locator('#ribbon [data-c=text]').click();const marker='样板再编辑 '+sid;await copy.keyboard.insertText(marker);await copy.keyboard.press('Escape');const second=await save(copy,sid+'-edited');await fresh.close();
  const reopenedContext=await context(browser),reopened=await reopenedContext.newPage();await reopened.goto(url(second));await goIndex(reopened,duplicateIndex);assert.match(await reopened.locator('.slide.active .layer').innerText(),new RegExp(marker));assert.equal(await reopened.locator('.slide.active [data-visual]').getAttribute('data-visual'),variant);await layout(reopened,sid+' re-exported');await reopenedContext.close();
 }
 await c.close();await browser.close();assert.deepEqual(layoutFailures,[],'prototype layouts');assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('PASS: three prototypes, numerical endpoints, reveal/graph, playback/reset, scaled layout, 43 unchanged pages, shared CSS parity, per-variant copy/export/edit/re-export');console.log(protocol==='file'?'file:// verified.':'HTTP offline interception; file:// unverified.');console.log('Artifacts: '+output);
})().catch(e=>{console.error(e);process.exit(1);});
