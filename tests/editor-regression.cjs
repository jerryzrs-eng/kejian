// Codex: Chromium integration regression tests. Requires Playwright (npm install --no-save playwright).
// Run: CHROMIUM_PATH=/usr/bin/chromium node tests/editor-regression.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const os=require('node:os');
const {chromium}=require('playwright');
const source=process.env.COURSEWARE_FILE||path.join(__dirname,'../circuit/闭合电路动态分析课件_v1.3.html');
let exported='';
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(req.url.startsWith('/copy')?exported:fs.readFileSync(source));});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
 const errors=[],external=[];const ctx=await browser.newContext({viewport:{width:1920,height:1080},acceptDownloads:true});
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(url))external.push(r.url());});
 const check=(name)=>console.log('PASS '+name);
 const active=()=>p.locator('.slide.active');
 async function edit(){await active().locator('.left').click({button:'right',position:{x:30,y:30}});await p.getByRole('button',{name:'编辑本页文字',exact:true}).click();}
 async function choose(selector){await p.locator(selector).click();}
 async function select(selector,collapse=false){await p.locator(selector).evaluate((el,collapse)=>{const r=document.createRange();r.selectNodeContents(el);r.collapse(collapse);if(!collapse)r.selectNodeContents(el);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);},collapse);await p.waitForTimeout(30);}
 async function goto(title){for(let k=0;k<60&&await p.locator('#ptitle').textContent()!==title;k++)await choose('#bNext');assert.equal(await p.locator('#ptitle').textContent(),title);}
 try{
 await p.goto(url);assert.equal(await p.locator('.slide').count(),8);check('课件启动，无外部运行依赖');
 await edit();assert(await p.locator('#edTools').isVisible());
 await select('.slide.active .lead');await choose('#edTools [data-cmd=italic]');assert(await active().locator('.lead').evaluate(el=>getComputedStyle(el.querySelector('i')||el).fontStyle==='italic'||!!el.querySelector('[style*="italic"]')));
 await choose('#edTools [data-act=undo]');await choose('#edTools [data-act=redo]');
 await select('.slide.active .lead');await choose('#edTools [data-cmd=italic]');
 assert(await active().locator('.lead').evaluate(el=>Array.from(el.childNodes).filter(n=>n.nodeType===3&&n.textContent.trim()).length>0||!!el.querySelector('[style*=normal]')));check('斜体开关与编辑撤销/重做');
 await select('.slide.active .kicker');await p.keyboard.insertText('2');await select('.slide.active .kicker');await choose('#edTools [data-act=circle]');assert.equal(await active().locator('.kicker .ed-circle').count(),1);
 await select('.slide.active .kicker .ed-circle');await choose('#edTools [data-act=circle]');assert.equal(await active().locator('.kicker .ed-circle').count(),0);check('圆形序号添加与取消');
 await select('.slide.active .kicker');await p.keyboard.insertText('上标');await select('.slide.active .kicker');await choose('#edTools [data-cmd=superscript]');assert.equal(await active().locator('.kicker sup').count(),1);check('上下标工具');
 await select('.slide.active .lead');await p.locator('[data-choice=chip]').selectOption('chip-dec');assert.equal(await active().locator('.lead .chip-dec').count(),1);
 await select('.slide.active .lead .chip-dec');await p.locator('[data-choice=chip]').selectOption('remove');assert.equal(await active().locator('.lead .chip-dec').count(),0);check('标签添加与取消');
 await select('.slide.active .lead');await p.locator('[data-choice=card]').selectOption('card');assert(await active().locator('.lead').evaluate(el=>el.classList.contains('card')));
 await choose('#edTools [data-act=paragraph]');await p.locator('[data-para=lineHeight]').selectOption('1.8');await p.locator('[data-para=indent]').selectOption('hang');assert(await active().locator('.lead').evaluate(el=>el.style.textIndent==='-2em'));
 await p.locator('[data-para=indent]').selectOption('none');assert(await active().locator('.lead').evaluate(el=>el.style.textIndent==='0px'));check('卡片、行距、悬挂及清除缩进');
 await choose('#edPanel [data-act=closePanel]');
 // End a paragraph with a label, then use real keyboard keys to exit and type outside it.
 await select('.slide.active .lead');await p.keyboard.insertText('递减');await select('.slide.active .lead');await p.locator('[data-choice=chip]').selectOption('chip-dec');
 await active().locator('.lead .chip-dec').evaluate(el=>{let r=document.createRange();r.selectNodeContents(el);r.collapse(false);let s=getSelection();s.removeAllRanges();s.addRange(r);});
 await p.keyboard.press('Enter');await p.keyboard.insertText('框外正文');assert.equal(await active().locator('.chip-dec').filter({hasText:'框外正文'}).count(),0);assert((await active().locator('.left').textContent()).includes('框外正文'));check('标签末尾 Enter 在框外输入');
 await choose('#edTools [data-act=done]');assert(!(await p.locator('#edPanel').isVisible()));assert.equal(await p.locator('#dots .dot').count(),2);check('完成编辑不根据正文空白自动删除步骤');
 await goto('电路二：最简并联');await edit();
 // Clear only step 2 body: the numbered wrapper is still present.
 await select('.slide.active .left [data-editor-id=s2] > div');await p.keyboard.press('Backspace');await choose('#edTools [data-act=done]');assert(!(await p.locator('#edPanel').isVisible()));assert.equal(await p.locator('#dots .dot').count(),5);await edit();await choose('#edTools [data-act=steps]');await p.locator('.edstep').nth(1).locator('[data-step-action=delete]').click();await choose('#edTools [data-act=done]');assert.equal(await p.locator('#dots .dot').count(),4);
 assert.equal(await active().getAttribute('data-tagstep'),'3');check('清空第二步后删除：五步变四步，揭晓时机同步');
 await edit();await choose('#edTools [data-act=steps]');await p.locator('.edstep').first().locator('[data-step-action=down]').click();assert.equal(JSON.parse(await active().getAttribute('data-editor-model')).order[0],'s3');assert.equal(await active().locator('.left [data-editor-id]').first().getAttribute('data-editor-id'),'s1');
 await choose('#edTools [data-act=undo]');assert.equal(await active().locator('.left [data-editor-id]').first().getAttribute('data-editor-id'),'s1');
 await p.locator('.edstep').first().locator('[data-step-action=insert]').click();assert.equal(await p.locator('.edstep').count(),5);
 await p.locator('.edstep').nth(1).locator('[data-step-action=delete]').click();assert.equal(await p.locator('.edstep').count(),4);check('新增、删除、重排步骤及结构撤销');
 await choose('#edTools [data-act=paragraph]');await select('.slide.active .left [data-editor-id=s1] > div');await choose('#edPanel [data-act=removeNumber]');assert.equal(await active().locator('[data-editor-id=s1] > .no').count(),0);check('移除原有序号及其占位');
 await choose('#edTools [data-act=done]');
 await p.reload();await goto('电路二：最简并联');assert.equal(await p.locator('#dots .dot').count(),4);assert.equal(await active().getAttribute('data-tagstep'),'3');check('自动暂存后刷新恢复');
 await edit();await select('.slide.active .left [data-editor-id=s1] > div');
 await active().locator('.left').evaluate(el=>{const dt=new DataTransfer();dt.setData('text/plain','粘贴正文');dt.setData('text/html','<img src="https://example.invalid/x"><b>粘贴正文</b>');el.dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:dt}));});
 assert.equal(await active().locator('.left img').count(),0);assert((await active().locator('.left').textContent()).includes('粘贴正文'));check('默认纯文本粘贴，不引入外部图片与样式');
 await p.keyboard.press('Control+z');assert(!(await active().locator('.left').textContent()).includes('粘贴正文'));await choose('#edTools [data-act=done]');
 await goto('归纳与推广'); // page with right-hand staged SVG
 await edit();await choose('#edTools [data-act=steps]');await p.locator('.edstep').nth(1).locator('[data-step-action=delete]').click();assert.equal(await active().locator('.right .nreg').first().getAttribute('data-step'),'2');assert.equal(await active().locator('.right .nreg').nth(1).getAttribute('data-step'),'2');assert.equal(await active().locator('.right .nreg').nth(2).getAttribute('data-step'),'3');
 await choose('#edTools [data-act=done]');
 const expected=await active().getAttribute('data-editor-model');
 await edit();const download= p.waitForEvent('download');await choose('#edTools [data-act=save]');const d=await download;const temp=path.join(os.tmpdir(),'codex-editor-'+Date.now()+'.html');await d.saveAs(temp);exported=fs.readFileSync(temp,'utf8');fs.unlinkSync(temp);assert(exported.includes('name="author" content="Codex"'));
 const fresh=await browser.newContext({viewport:{width:1280,height:720}});const q=await fresh.newPage();q.on('pageerror',e=>errors.push(e.message));await q.goto(url+'/copy');
 for(let k=0;k<60&&await q.locator('#ptitle').textContent()!=='归纳与推广';k++)await q.locator('#bNext').click();
 assert.equal(await q.locator('.slide.active').getAttribute('data-editor-model'),expected);assert.equal(await q.locator('.slide.active .right .nreg').first().getAttribute('data-step'),'2');
 assert.equal(await q.locator('#edTools').isVisible(),false);assert.equal(await q.locator('.slide.active .left').evaluate(el=>getComputedStyle(el).top),'44px');check('导出至全新浏览器上下文：步骤、右侧联动、课堂布局保留');
 await q.locator('.slide.active .left').click({button:'right',position:{x:30,y:30}});await q.getByRole('button',{name:'编辑本页文字',exact:true}).click();assert(await q.locator('#edTools').isVisible());
 const rect=await q.locator('#edTools').boundingBox(),left=await q.locator('.slide.active .left').boundingBox();assert(rect.y+rect.height<=left.y+2);check('1280×720 编辑工具栏不遮挡正文');
 await q.locator('#edTools [data-act=steps]').click();while(await q.locator('.edstep').count())await q.locator('.edstep').first().locator('[data-step-action=delete]').click();await q.locator('#edTools [data-act=done]').click();assert.equal(await q.locator('#dots .dot').count(),0);assert.equal(await q.locator('.slide.active .right .nreg:not(.on)').count(),0);check('删除全部步骤：无空白点击，右侧图示仍可见');
 const r=await fresh.newPage();r.on('pageerror',e=>errors.push(e.message));await r.goto(url);
 await r.locator('.slide.active .left').click({button:'right',position:{x:30,y:30}});await r.getByRole('button',{name:'编辑本页文字',exact:true}).click();await r.locator('#edTools [data-act=done]').click();assert.equal(await r.locator('#edPanel').isVisible(),false);await r.locator('#bNext').click();assert.equal(await r.locator('#edPanel').isVisible(),false);assert.equal(await r.locator('#dots .dot').count(),2);check('空白内容不决定步骤是否存在，课堂翻页不触发自动删步');
 await fresh.close();assert.deepEqual(errors,[]);assert.deepEqual(external,[]);check('全程无 JavaScript 运行错误或外部资源请求');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
