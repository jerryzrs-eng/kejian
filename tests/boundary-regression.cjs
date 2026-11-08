// Regression for editable inline boundaries. Run: CHROMIUM_PATH=/usr/bin/chromium node tests/boundary-regression.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const source=process.env.COURSEWARE_FILE||path.join(__dirname,'../circuit/闭合电路动态分析课件_v1.3.html');
const fixtures=new Map();let copy='';
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html;charset=utf-8');let html=fs.readFileSync(source,'utf8');if(req.url.startsWith('/copy'))html=copy;else {const fixture=fixtures.get(req.url);if(fixture)html=html.replace(/(<meta name="sjbz-doc" content=")[^"]+/,`$1boundary-${req.url.slice(1)}`).replace(/<p class="lead">[\s\S]*?<\/p>/,'<p class="lead">'+fixture+'</p>');}res.end(html);});
const samples=[
 ['红色标签','<span class="chip-inc">同向变化</span>','mouse'],
 ['蓝色标签','<span class="chip-dec">反向变化</span>','End'],
 ['紫色标签','<span class="chip-self">自身变化</span>','ArrowRight'],
 ['嵌套粗体斜体','<b><span class="chip-inc"><i>同向变化</i></span></b>','mouse'],
 ['嵌套键盘退出','<b><span class="chip-inc"><i>同向变化</i></span></b>','ArrowRight'],
 ['旧式背景色','<span style="background-color:rgba(192,38,45,.13);color:rgb(192,38,45);font-weight:700">同向变化</span>','ArrowRight'],
 ['圆形序号','<span class="ed-circle">1</span>','mouse'],
 ['正文字色','<span style="color:var(--inc)">红字</span>','mouse'],
 ['粗体','<b>粗字</b>','End'],['斜体','<i>U</i>','mouse'],
 ['上标','<sup>2</sup>','ArrowRight'],['下标','<sub>p</sub>','ArrowRight'],
 ['公式','<span class="fm" contenteditable="false" data-src="U"><i>U</i></span>','mouse'],
 ['换行标签','<span class="chip-inc">'+('同向变化'.repeat(9))+'</span>','mouse'],
 ['标签前端','<span class="chip-inc">同向变化</span>','ArrowLeft'],
 ['嵌套标签前端','<b><span class="chip-inc"><i>同向变化</i></span></b>','Home'],
 ['框外另起一段','<b><span class="chip-inc"><i>同向变化</i></span></b>','Enter'],
 ['触屏点击框外','<span class="chip-inc">同向变化</span>','touch'],
 ['段落末尾','<span class="chip-inc">同向变化</span>','Control+End']
];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}`;
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined}),errors=[],external=[];
 let counter=0;
 async function fixture(content,viewport={width:1920,height:1080}){const endpoint='/case'+counter++;fixtures.set(endpoint,content);const ctx=await b.newContext({viewport,hasTouch:true,acceptDownloads:true}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(url))external.push(r.url());});await p.goto(url+endpoint);await p.locator('#bMore').click();await p.locator('#tEdit').click();return {ctx,p,endpoint,lead:p.locator('.slide.active .lead')};}
 async function edge(el,after=true){await el.evaluate((e,after)=>{const r=document.createRange();r.selectNodeContents(e);r.collapse(!after);const s=getSelection();s.removeAllRanges();s.addRange(r);},after);}
 async function outside(p,el,touch=false){const rect=await el.evaluate(e=>{const a=e.getClientRects(),r=a[a.length-1];return {x:r.right+18,y:(r.top+r.bottom)/2};});if(touch)await p.touchscreen.tap(rect.x,rect.y);else await p.mouse.click(rect.x,rect.y);}
 try{
 for(const [name,html,key] of samples){const {ctx,p,lead}=await fixture('正文'+html),label=lead.locator(':scope>*').first();const original=await label.textContent();if(key==='mouse'||key==='touch')await outside(p,label,key==='touch');else {await edge(label,key!=='ArrowLeft'&&key!=='Home');await p.keyboard.press(key);}await p.keyboard.insertText('框外正文');assert.equal(await label.textContent(),original,name);const typed=await p.locator('.slide.active .left').evaluate(e=>{const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);while(w.nextNode())if(w.currentNode.data.includes('框外正文')){const p=w.currentNode.parentElement,s=getComputedStyle(p);return {parent:p.tagName,color:s.color,weight:s.fontWeight,italic:s.fontStyle};}});assert(typed,name);assert.notEqual(typed.parent,'SPAN',name);assert.equal(typed.weight,'400',name);assert.equal(typed.italic,'normal',name);console.log('PASS '+name);await ctx.close();}
 // A partially selected label and a click inside its padding must still edit the label.
 let {ctx,p,lead}=await fixture('正文<span class="chip-inc">同向变化</span>');let label=lead.locator('.chip-inc'),rect=await label.boundingBox();await p.mouse.click(rect.x+rect.width-3,rect.y+rect.height/2);await p.keyboard.insertText('内');assert((await label.textContent()).includes('内'));await edge(label);await p.keyboard.press('Shift+ArrowLeft');assert.equal(await p.evaluate(()=>getSelection().toString()),'内');await p.keyboard.insertText('改');assert((await label.textContent()).includes('改'));console.log('PASS 框内仍可编辑，Shift方向键正常选择');await ctx.close();
 // Exit a label before existing text and retain that following text.
 ({ctx,p,lead}=await fixture('正文<span class="chip-inc">同向变化</span>原有后文'));label=lead.locator('.chip-inc');await edge(label);await p.keyboard.press('ArrowRight');await p.keyboard.insertText('框外正文');assert.equal(await label.textContent(),'同向变化');assert((await lead.textContent()).endsWith('框外正文原有后文'));console.log('PASS 标签后已有正文仍完整');await ctx.close();
 // Snapshot, undo/redo, reload, and standalone export retain the real boundary behavior.
 let state=await fixture('正文<b><span class="chip-inc"><i>同向变化</i></span></b>',{width:1280,height:720});({ctx,p,lead}=state);label=lead.locator('b');await outside(p,label);await p.keyboard.insertText('框外正文');await p.locator('#edTools [data-act=undo]').click();assert(!(await lead.textContent()).includes('框外正文'));await p.locator('#edTools [data-act=redo]').click();assert((await lead.textContent()).includes('框外正文'));await p.locator('#edTools [data-act=done]').click();if(await p.locator('#edPanel [data-act=keepEmpty]').isVisible())await p.locator('#edPanel [data-act=keepEmpty]').click();await p.reload();assert((await lead.textContent()).includes('框外正文'));await p.locator('#bMore').click();await p.locator('#tEdit').click();const dl=p.waitForEvent('download');await p.locator('#edTools [data-act=save]').click();copy=fs.readFileSync(await (await dl).path(),'utf8');await ctx.close();ctx=await b.newContext({viewport:{width:1280,height:720}});p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url+'/copy');lead=p.locator('.slide.active .lead');assert.equal(await lead.locator('.chip-inc').textContent(),'同向变化');assert((await lead.textContent()).includes('框外正文'));await p.locator('#bMore').click();await p.locator('#tEdit').click();await edge(lead.locator('b'));await p.keyboard.press('ArrowRight');await p.keyboard.insertText('副本框外');assert.equal(await lead.locator('.chip-inc').textContent(),'同向变化');assert((await lead.textContent()).includes('副本框外'));await p.emulateMedia({colorScheme:'dark'});await ctx.close();console.log('PASS 撤销重做、暂存、导出副本与缩放后仍可退出');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('PASS 无运行错误或外部依赖');
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
