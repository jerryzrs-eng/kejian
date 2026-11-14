// Codex — right-side scene integration tests; no solver internals are modified.
// CHROMIUM_PATH=/usr/bin/chromium node tests/scene-regression.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const source=process.env.COURSEWARE_FILE||path.join(__dirname,'../modules/circuit/闭合电路动态分析课件_v1.3.html');
const version=path.basename(source).match(/v(\d+\.\d+)/)[1];
let copy='';
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html;charset=utf-8');res.end(req.url.startsWith('/copy')?copy:fs.readFileSync(source));});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true});
 const ctx=await browser.newContext({viewport:{width:1920,height:1080},acceptDownloads:true});
 const p=await ctx.newPage(),errors=[],outside=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url());});
 const active=()=>p.locator('.slide.active');
 const config=async()=>JSON.parse(await active().getAttribute('data-editor-model')).scene;
 const check=name=>console.log('PASS '+name);
 async function go(title){for(let i=0;i<60&&await p.locator('#ptitle').textContent()!==title;i++)await p.locator('#bNext').click();assert.equal(await p.locator('#ptitle').textContent(),title);}
 async function open(){await p.locator('#bMore').click();await p.locator('#tScene').click();assert(await p.locator('#scInspector').isVisible());}
 async function action(name){await p.locator('#scInspector [data-sc='+name+']').click();}
 async function add(type){await p.locator('#scInsert').selectOption(type);await action('add');return (await config()).objects.at(-1);}
 async function drag(selector,dx,dy){const b=await p.locator(selector).boundingBox();assert(b);await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();await p.mouse.move(b.x+b.width/2+dx,b.y+b.height/2+dy,{steps:4});await p.mouse.up();}
 try{
 await p.goto(url);await go('电路一：最简串联');
 const circuit=await active().locator('svg.circ').evaluate(el=>({html:el.innerHTML,box:[el.getBoundingClientRect().width,el.getBoundingClientRect().height]}));
 const numbers=await active().locator('.ltable .num').allTextContents(),elementCount=await active().locator('svg.circ .el').count();
 await open();assert.equal(await active().locator('.right [contenteditable]').count(),0);
 await drag('.slide.active svg.circ',80,30);await p.keyboard.press('Delete');
 const still=await active().locator('svg.circ').evaluate(el=>({html:el.innerHTML,box:[el.getBoundingClientRect().width,el.getBoundingClientRect().height]}));
 assert.deepEqual(still,circuit);assert.deepEqual(await active().locator('.ltable .num').allTextContents(),numbers);check('原电路不能拖动、删除或编辑，求解器数据不变');
 const text=await add('text');await p.locator('#scText').fill('讲解标注');
 await drag('.slide.active [data-object="'+text.id+'"]',96,42);
 let moved=(await config()).objects.find(o=>o.id===text.id);assert(Math.abs(moved.x-.25)<.01&&Math.abs(moved.y-.25)<.01);
 await drag('.slide.active [data-object="'+text.id+'"] .sc-handle',96,42);
 moved=(await config()).objects.find(o=>o.id===text.id);assert(Math.abs(moved.w-.4)<.01&&Math.abs(moved.h-.28)<.01);assert.equal(moved.anchor,'circuit-0');check('独立讲解层按电路坐标拖动、缩放并锚定');
 await p.locator('[data-rule=show]').selectOption('s2');await p.locator('[data-rule=hide]').selectOption('s4');await p.locator('[data-rule=effect]').selectOption('fade');
 await action('preview');await p.locator('#scStep').selectOption('start');await active().locator('[data-object="'+text.id+'"]').waitFor({state:'hidden'});
 await p.locator('#scStep').selectOption('s2');await active().locator('[data-object="'+text.id+'"]').waitFor({state:'visible'});
 await p.locator('#scStep').selectOption('s4');await active().locator('[data-object="'+text.id+'"]').waitFor({state:'hidden'});
 await p.locator('#scStep').selectOption('s3');await active().locator('[data-object="'+text.id+'"]').waitFor({state:'visible'});
 await p.locator('#scStep').selectOption('s1');await active().locator('[data-object="'+text.id+'"]').waitFor({state:'hidden'});check('第2步出现、第4步消失，倒退和跳转重建状态');
 await action('preview');await p.locator('#scSelection').selectOption('circuit-0');await p.locator('[data-rule=show]').selectOption('s1');
 await action('preview');await p.locator('#scStep').selectOption('start');assert.equal(await active().locator('svg.circ').isVisible(),false);
 await p.locator('#scStep').selectOption('s1');assert.equal(await active().locator('svg.circ').isVisible(),true);check('允许控制整张电路显隐，不单独隐藏计算元件');
 await action('preview');await p.locator('#scSelection').selectOption(text.id);await action('copy');assert.equal((await config()).objects.length,2);
 const copied=(await config()).objects.at(-1);await action('back');assert.equal((await config()).objects[0].id,copied.id);await action('front');assert.equal((await config()).objects.at(-1).id,copied.id);
 await action('delete');assert.equal((await config()).objects.length,1);await action('undo');assert.equal((await config()).objects.length,2);await action('redo');assert.equal((await config()).objects.length,1);check('复制、删除、层级和撤销重做');
 for(const type of ['formula','label','card','circle','arrow','line','box','resistor','source','ammeter','voltmeter']){let o=await add(type);assert.equal(await active().locator('[data-object="'+o.id+'"]').count(),1);}
 assert.deepEqual(await active().locator('.ltable .num').allTextContents(),numbers);assert.equal(await active().locator('svg.circ .el').count(),elementCount);check('十二种讲解元素可插入，不进入求解器');
 // Data views reuse the original lab so graph/table cannot be simultaneously active.
 await p.locator('#scStep').selectOption('s2');await p.locator('#scView').selectOption('graph');await p.locator('#scRow').selectOption('R0');await p.locator('#scQuantity').selectOption('U');await action('setView');
 await p.locator('#scStep').selectOption('start');assert.equal(await active().locator('.vgraph').isVisible(),false);assert.equal(await active().locator('.vtable').isVisible(),true);
 await p.locator('#scStep').selectOption('s2');assert.equal(await active().locator('.vgraph').isVisible(),true);assert.equal(await active().locator('.vtable').isVisible(),false);
 await p.locator('#scStep').selectOption('s3');await p.locator('#scView').selectOption('table');await action('setView');check('步骤切换原数据表／指定元件单量函数图，保持互斥');
 await p.locator('#scRow').selectOption('T');assert(await p.locator('#scQuantity option[value=I]').isDisabled());assert(await p.locator('#scQuantity option[value=P]').isDisabled());assert.equal(await p.locator('#scQuantity').inputValue(),'U');check('路端电压仅提供电压曲线，屏蔽无效物理量');
 // Step identity, rather than its ordinal, owns scene actions.
 await action('textMode');await p.locator('#edTools [data-act=steps]').click();await p.locator('.edstep').nth(1).locator('[data-step-action=up]').click();
 assert.equal(JSON.parse(await active().getAttribute('data-editor-model')).order[0],'s2');
 await p.locator('#edTools [data-act=scene]').click();await p.locator('#scSelection').selectOption('circuit-0');await action('resetRule');await p.locator('#scStep').selectOption('s2');await action('preview');await active().locator('[data-object="'+text.id+'"]').waitFor({state:'visible'});
 await action('textMode');await p.locator('#edTools [data-act=steps]').click();await p.locator('.edstep').first().locator('[data-step-action=delete]').click();
 assert.equal((await config()).objects.find(o=>o.id===text.id).rule.show,'s1');assert.equal((await config()).views.find(v=>v.mode==='graph').step,'s1');check('步骤重排按稳定标识跟随，删除后联动迁移');
 await p.locator('#edTools [data-act=done]').click();
 // Overlay hit testing must not intercept the original circuit interaction.
 assert.equal(await active().locator('.sc-object').first().evaluate(el=>getComputedStyle(el).pointerEvents),'none');
 await active().locator('input[type=range]').fill('10');
 const after=await active().locator('.ltable .num').allTextContents();assert.notDeepEqual(after,numbers);
 assert.equal(Number(await active().locator('tr[data-row=R0] td[data-q=I] .num').textContent()),0.4);check('课堂标注不截获点击，调阻后计算值仍正确');
 await p.reload();await go('电路一：最简串联');assert.equal((await config()).objects.length,12);check('刷新恢复讲解元素及规则');
 await open();const dl=p.waitForEvent('download');await action('save');const downloaded=await dl;assert.equal(downloaded.suggestedFilename(),'闭合电路动态分析课件_v'+version+'-副本.html');copy=fs.readFileSync(await downloaded.path(),'utf8');
 const fresh=await browser.newContext({viewport:{width:1280,height:720}}),q=await fresh.newPage();q.on('pageerror',e=>errors.push(e.message));await q.goto(url+'/copy');
 while(await q.locator('#ptitle').textContent()!=='电路一：最简串联')await q.locator('#bNext').click();
 assert.equal(JSON.parse(await q.locator('.slide.active').getAttribute('data-editor-model')).scene.objects.length,12);
 await q.locator('#bMore').click();await q.locator('#tScene').click();await q.locator('#scSelection').selectOption(text.id);
 const box=await q.locator('.slide.active [data-object="'+text.id+'"]').boundingBox(),anchor=await q.locator('.slide.active svg.circ').boundingBox();
 assert(Math.abs((box.x-anchor.x)/anchor.width-moved.x)<.01);assert(Math.abs(box.width/anchor.width-moved.w)<.01);
 await q.screenshot({path:path.join(require('node:os').tmpdir(),'courseware-v'+version+'-editor.png')});check('导出后在全新上下文、1280×720 恢复锚定位置和规则');
 await q.locator('#scInspector [data-sc=done]').click();while(await q.locator('#ptitle').textContent()!=='归纳与推广')await q.locator('#bNext').click();await q.locator('#bMore').click();await q.locator('#tScene').click();await q.locator('#scSelection').selectOption('region-0');await q.locator('[data-rule=show]').selectOption('s1');await q.locator('#scInspector [data-sc=preview]').click();await q.locator('#scStep').selectOption('s1');assert(await q.locator('.slide.active .nreg').first().isVisible());
 await q.locator('#scInspector [data-sc=done]').click();while(await q.locator('#ptitle').textContent()!=='结论与适用条件')await q.locator('#bNext').click();await q.locator('#bMore').click();await q.locator('#tScene').click();await q.locator('#scSelection').selectOption('power-0');await q.locator('[data-rule=show]').selectOption('s1');await q.locator('#scInspector [data-sc=preview]').click();await q.locator('#scStep').selectOption('s1');assert(await q.locator('.slide.active #sp-pr').isVisible());check('原有虚线框及功率图可提前出现，覆盖原生步骤时机');
 await fresh.close();assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);check('无运行异常或外部资源请求');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
