// Codex — v1.2: create a scene step and an ammeter without leaving right-side editing.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const source=path.join(__dirname,'../circuit/闭合电路动态分析课件_v1.3.html');
let copy='';
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html;charset=utf-8');res.end(req.url.startsWith('/copy')?copy:fs.readFileSync(source));});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true});
 const ctx=await browser.newContext({viewport:{width:1280,height:720},acceptDownloads:true});
 const p=await ctx.newPage(),errors=[],outside=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url());});
 const active=()=>p.locator('.slide.active');
 const model=async()=>JSON.parse(await active().getAttribute('data-editor-model'));
 const check=s=>console.log('PASS '+s);
 async function action(a){await p.locator('#scInspector [data-sc='+a+']').click();}
 async function step(id){await p.locator('#scStepStrip [data-step-id="'+id+'"]').click();}
 async function menu(a){await p.locator('#scStepMenu>summary').click();await action(a);}
 try{
 await p.goto(url);while(await p.locator('#ptitle').textContent()!=='电路一：最简串联')await p.locator('#bNext').click();
 const original=(await model()).order.slice(),left=await active().locator('.left').innerHTML();
 await p.locator('#bMore').click();await p.locator('#tScene').click();await step('s2');
 await action('nextStep');let m=await model(),sceneId=m.order[2];assert.equal(m.order.length,5);assert.equal(await p.locator('#scStep').inputValue(),sceneId);assert(m.sceneSteps.includes(sceneId));assert(await p.locator('#scInspector').isVisible());
 assert.equal(await active().locator('.left [data-editor-id="'+sceneId+'"]').count(),0);
 await p.locator('#scInsert').selectOption('ammeter');await action('add');m=await model();const ammeter=m.scene.objects[0];assert.equal(ammeter.rule.show,sceneId);assert.equal(m.stepTitles[sceneId],'显示电流表');assert.equal(m.order.length,5);check('第2步后直接新增第3步并插入电流表，自动绑定且无左侧占位');
 await p.locator('#scInsert').selectOption('arrow');await action('add');assert.equal((await model()).order.length,5);assert.equal((await model()).scene.objects[1].rule.show,sceneId);assert.equal(await p.locator('#scInsert').inputValue(),'arrow');check('连续插入复用当前步骤，并记住元素类型');
 await p.locator('#scInsert').selectOption('text');await p.locator('.sc-insert-row summary').click();await action('addNext');m=await model();const shortcutId=m.order[3];assert.equal(m.order.length,6);assert.equal(m.scene.objects.at(-1).rule.show,shortcutId);assert.equal(m.scene.objects.length,3);
 await action('undo');assert.equal((await model()).order.length,5);assert.equal((await model()).scene.objects.length,2);assert.equal(await p.locator('#scStep').inputValue(),sceneId);
 await action('redo');assert.equal((await model()).order.length,6);assert.equal(await p.locator('#scStep').inputValue(),shortcutId);check('新增下一步并插入，一次撤销同时撤销步骤和元素，选中步骤正确恢复');
 await p.locator('#scSelection').selectOption(ammeter.id);await action('hideHere');assert.equal((await model()).scene.objects[0].rule.hide,shortcutId);
 await step('s2');await action('showHere');assert.equal((await model()).scene.objects[0].rule.show,'s2');
 await action('preview');await step('s1');await active().locator('[data-object="'+ammeter.id+'"]').waitFor({state:'hidden'});await step('s2');await active().locator('[data-object="'+ammeter.id+'"]').waitFor({state:'visible'});await step(shortcutId);await active().locator('[data-object="'+ammeter.id+'"]').waitFor({state:'hidden'});check('步骤条点击切换与本步出现／消失一键生效');
 await action('preview');await step(sceneId);await action('showHere');
 await p.locator('#scStepMenu>summary').click();await p.locator('#scStepName').fill('电流表示数');await action('renameStep');assert.equal((await model()).stepTitles[sceneId],'电流表示数');assert((await p.locator('#scStep').textContent()).includes('电流表示数'));
 await menu('stepUp');assert.equal((await model()).order[1],sceneId);assert.equal((await model()).scene.objects[0].rule.show,sceneId);await menu('stepDown');assert.equal((await model()).order[2],sceneId);check('同模式重命名、前后移动，元素联动跟随步骤');
 await menu('copyStep');m=await model();const duplicated=m.order[3];assert.equal(m.stepTitles[duplicated],'电流表示数（时序副本）');assert.equal(m.scene.objects.filter(o=>(o.rule.events||[]).some(e=>e.step===duplicated&&e.action==='show')).length,2);assert.equal(await active().locator('svg.circ .el').count(),4);assert.equal(m.scene.objects.length,3);
 await menu('deleteStep');m=await model();assert(!m.order.includes(duplicated));assert(!m.sceneSteps.includes(duplicated));assert(!m.stepTitles[duplicated]);check('复制／删除步骤可在原界面完成，不复制计算电路');
 // Restore duplication before exporting so exported cues and metadata are covered.
 await action('undo');await step(sceneId);await p.locator('#scSelection').selectOption(ammeter.id);await action('done');assert.equal(await p.locator('#edPanel').isVisible(),false);assert.equal(await p.locator('#scInspector').isVisible(),false);check('仅右侧演示步骤无需填写正文，完成时不弹空步骤警告');
 await p.reload();while(await p.locator('#ptitle').textContent()!=='电路一：最简串联')await p.locator('#bNext').click();assert.equal((await model()).stepTitles[sceneId],'电流表示数');assert((await model()).sceneSteps.includes(sceneId));check('刷新保留步骤名称、右侧步骤及联动');
 await p.locator('#bMore').click();await p.locator('#tScene').click();await step(sceneId);await p.locator('#scSelection').selectOption(ammeter.id);
 const previewDir=path.resolve(__dirname,'../../previews');fs.mkdirSync(previewDir,{recursive:true});await p.screenshot({path:path.join(previewDir,'courseware-v1.2-timeline.png')});
 const download=p.waitForEvent('download');await action('save');const d=await download;assert.equal(d.suggestedFilename(),'闭合电路动态分析课件_v1.3-副本.html');copy=fs.readFileSync(await d.path(),'utf8');
 const fresh=await browser.newContext(),q=await fresh.newPage();q.on('pageerror',e=>errors.push(e.message));await q.goto(url+'/copy');while(await q.locator('#ptitle').textContent()!=='电路一：最简串联')await q.locator('#bNext').click();
 let saved=JSON.parse(await q.locator('.slide.active').getAttribute('data-editor-model'));assert.equal(saved.stepTitles[sceneId],'电流表示数');assert(saved.sceneSteps.includes(sceneId));assert.equal(saved.scene.objects.find(o=>o.id===ammeter.id).rule.show,sceneId);check('独立副本在全新浏览器上下文恢复新编排');
 // An intentionally created scene step remains valid even before adding an object.
 await q.locator('#bMore').click();await q.locator('#tScene').click();await q.locator('#scInspector [data-sc=nextStep]').click();await q.locator('#scInspector [data-sc=done]').click();assert.equal(await q.locator('#edPanel').isVisible(),false);check('先创建右侧演示步骤，后添加元素，不强制清除空步骤');
 await q.locator('#bMore').click();await q.locator('#tScene').click();await q.locator('#scStepStrip [data-step-id=s1]').click();const initialBodies=await q.locator('.slide.active .left [data-editor-id=s1]').count();await q.locator('#scStepMenu>summary').click();await q.locator('[data-sc=copyStep]').click();saved=JSON.parse(await q.locator('.slide.active').getAttribute('data-editor-model'));const nativeCopy=saved.order[saved.order.indexOf('s1')+1];assert.equal(await q.locator('.slide.active .left [data-editor-id="'+nativeCopy+'"]').count(),0);assert.equal(Object.values(saved.contentRules).filter(r=>(r.events||[]).some(e=>e.step===nativeCopy&&e.action==='show')).length,initialBodies);assert.equal(await q.locator('.slide.active svg.circ .el').count(),4);check('复制已有步骤只复制显隐关联，正文和电路均不复制');
 await fresh.close();assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);check('无脚本错误或外部资源请求');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
