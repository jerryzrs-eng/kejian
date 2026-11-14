// Codex — v1.3: context entry, quarter turns with upright meter labels, and card height controls.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const file=path.join(__dirname,'../modules/circuit/闭合电路动态分析课件_v1.3.html');let copy='';
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html;charset=utf-8');res.end(req.url.startsWith('/copy')?copy:fs.readFileSync(file));});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true});const ctx=await browser.newContext({viewport:{width:1280,height:720},acceptDownloads:true,colorScheme:'light'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
const active=()=>p.locator('.slide.active'),model=async()=>JSON.parse(await active().getAttribute('data-editor-model'));
const selected=async()=>{const id=await p.locator('#scSelection').inputValue();return (await model()).scene.objects.find(o=>o.id===id);};
const action=async a=>p.locator('#scInspector [data-sc='+a+']').click();const check=s=>console.log('PASS '+s);
async function add(type){await p.locator('#scInsert').selectOption(type);await action('add');return selected();}
async function drag(selector,dx,dy){const b=await p.locator(selector).boundingBox();assert(b);await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();await p.mouse.move(b.x+b.width/2+dx,b.y+b.height/2+dy,{steps:5});await p.mouse.up();}
try{
await p.goto(url);while(await p.locator('#ptitle').textContent()!=='电路一：最简串联')await p.locator('#bNext').click();
const circuit=await active().locator('svg.circ').innerHTML(),numbers=await active().locator('.ltable .num').allTextContents();
await active().locator('svg.circ').click({button:'right',position:{x:300,y:150}});await p.getByRole('button',{name:'编辑元素',exact:true}).click();assert(await p.locator('#scInspector').isVisible());assert.equal(await p.locator('#scSelection').inputValue(),'circuit-0');assert.equal(await p.locator('#scInspector [data-sc=rotate90]').count(),0);check('右侧右键直接进入编辑模式，原电路仍锁定');
const ids={};for(const type of ['line','arrow','resistor','source','voltmeter','ammeter']){
 let o=await add(type);ids[type]=o.id;assert.equal(o.color,'black');assert.equal(await active().locator('[data-object="'+o.id+'"]').evaluate(el=>getComputedStyle(el).color),'rgb(0, 0, 0)');
 for(const angle of [90,180,270,0]){await action('rotate90');o=await selected();assert.equal(o.angle,angle);
 const matrix=await active().locator('[data-object="'+o.id+'"]').evaluate(el=>{const m=new DOMMatrix(getComputedStyle(el).transform);return {a:m.a,b:m.b,c:m.c,d:m.d};});const rad=angle*Math.PI/180;assert(Math.abs(matrix.a-Math.cos(rad))<1e-5);assert(Math.abs(matrix.b-Math.sin(rad))<1e-5);
 if(type==='voltmeter'||type==='ammeter'){const geometry=await active().locator('[data-object="'+o.id+'"] .sc-meter-label text').evaluate(el=>{const m=el.getScreenCTM(),b=el.getBBox(),p=new DOMPoint(b.x+b.width/2,60).matrixTransform(m),circle=el.closest('svg').querySelector('circle'),c=new DOMPoint(150,60).matrixTransform(circle.getScreenCTM());return {a:m.a,b:m.b,c:m.c,d:m.d,dx:p.x-c.x,dy:p.y-c.y,text:el.textContent};});assert(Math.abs(geometry.b)<1e-4&&Math.abs(geometry.c)<1e-4&&geometry.a>0&&geometry.d>0);assert.equal(geometry.text,type==='ammeter'?'A':'V');assert(Math.abs(geometry.dx)<2&&Math.abs(geometry.dy)<2);}
 }
}
check('六种元素每次旋转90°，四次复原；A／V始终正向居中');check('新增元素默认纯黑色');
await action('rotate90');await action('undo');assert.equal((await selected()).angle,0);await action('redo');assert.equal((await selected()).angle,90);check('旋转支持撤销重做');
// Right mouse button on an editable object must not start a drag before the menu opens.
let meter=await selected();await active().locator('[data-object="'+meter.id+'"]').click({button:'right'});await p.getByRole('button',{name:'编辑元素',exact:true}).click();assert.equal(await p.locator('#scSelection').inputValue(),meter.id);assert.equal((await selected()).x,meter.x);check('编辑状态右键选中元素，无误拖动');
// Resize the top-most meter so other inserted fixtures do not cover the grip.
const rotatedBefore=await selected();await drag('.slide.active [data-object="'+rotatedBefore.id+'"] .sc-handle',0,80);const rotatedAfter=await selected();assert(rotatedAfter.w>rotatedBefore.w+.1);assert(Math.abs(rotatedAfter.h-rotatedBefore.h)<.01);check('旋转后的元素可按自身方向继续缩放');
let card=await add('card');const cardId=card.id;assert.equal(card.anchor,'page');const w=card.w,h=card.h;
await drag('.slide.active [data-object="'+cardId+'"] .sc-height-handle',0,100);card=await selected();assert(card.h>h+.1);assert.equal(card.w,w);let before=card.h;
await drag('.slide.active [data-object="'+cardId+'"] .sc-handle',30,50);card=await selected();assert(card.h>before);assert(card.w>w);check('卡片底部高度柄及角部缩放均可拉高');
await p.locator('#scText').fill('第一行\n第二行\n第三行\n第四行\n第五行\n第六行');await action('fitCard');
let metrics=await active().locator('[data-object="'+cardId+'"] .sc-card').evaluate(el=>({h:el.clientHeight,scroll:el.scrollHeight,overflow:getComputedStyle(el).overflowY,content:el.querySelector('.sc-card-content').scrollHeight}));assert.equal(metrics.overflow,'hidden');assert(metrics.scroll<=metrics.h+1);assert(metrics.h>metrics.content);check('多行卡片适应文字高度，内部不再出现滚动条');
// Retain circuit anchoring while allowing card height to extend below that anchor.
await p.locator('[data-prop=anchor]').selectOption('circuit-0');await p.locator('[data-prop=h]').fill('140');card=await selected();assert(card.h>1);await drag('.slide.active [data-object="'+cardId+'"] .sc-height-handle',0,40);card=await selected();assert(card.h>1.4);assert(card.y>=0);check('锚定电路的卡片可越过图框向下扩展到右侧可用高度');
before=card.h;await action('undo');assert((await selected()).h<before);await action('redo');assert.equal((await selected()).h,before);check('卡片调整高度支持撤销重做');
await p.locator('#scText').fill('新增卡片应使用黑色。');await action('fitCard');const shortH=(await selected()).h;await p.locator('#scText').fill('卡片自动增长\n第二行\n第三行\n第四行\n第五行');assert((await selected()).h>shortH);check('正文增加时卡片自动增高');
assert.equal(await active().locator('svg.circ').innerHTML(),circuit);assert.deepEqual(await active().locator('.ltable .num').allTextContents(),numbers);check('编辑工具不改变原电路或计算结果');
await p.locator('#scSelection').selectOption(ids.ammeter);const dl=p.waitForEvent('download');await action('save');const d=await dl;copy=fs.readFileSync(await d.path(),'utf8');assert.equal(d.suggestedFilename(),'闭合电路动态分析课件_v1.3-副本.html');
const fresh=await browser.newContext({viewport:{width:1920,height:1080},colorScheme:'light'}),q=await fresh.newPage();q.on('pageerror',e=>errors.push(e.message));await q.goto(url+'/copy');while(await q.locator('#ptitle').textContent()!=='电路一：最简串联')await q.locator('#bNext').click();let saved=JSON.parse(await q.locator('.slide.active').getAttribute('data-editor-model'));assert.equal(saved.scene.objects.find(o=>o.id===ids.ammeter).angle,90);assert.equal(saved.scene.objects.find(o=>o.id===cardId).color,'black');assert.equal(saved.scene.objects.find(o=>o.id===cardId).text,'卡片自动增长\n第二行\n第三行\n第四行\n第五行');check('导出后新上下文恢复旋转、颜色和卡片高度');
await q.emulateMedia({colorScheme:'dark'});assert.notEqual(await q.locator('.slide.active [data-object="'+ids.ammeter+'"]').evaluate(el=>getComputedStyle(el).color),'rgb(0, 0, 0)');check('黑色元素在深色模式中保持可读');
await fresh.close();assert.deepEqual(errors,[]);check('全程无脚本错误');
}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
