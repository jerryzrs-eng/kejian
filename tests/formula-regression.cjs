// Browser regression for formula layout, editor insertion, persistence, and offline export.
// Run: CHROMIUM_PATH=/usr/bin/chromium node tests/formula-regression.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const source=process.env.COURSEWARE_FILE||path.join(__dirname,'../circuit/闭合电路动态分析课件_v1.3.html');
let copy='';
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html;charset=utf-8');res.end(req.url.startsWith('/copy')?copy:fs.readFileSync(source));});
const cases=[
 ['I=E/(R_p+R_0+r)',1,2,0,0],['I = E / (R_p + R_0 + r)',1,2,0,0],['I=E/{R_p+R_0+r}',1,2,0,0],
 ['U=IR',0,0,0,0],['R_p=R_1R_2/(R_1+R_2)',1,5,0,0],['P=I^2R',0,0,1,0],['P=U^2/R',1,0,1,0],
 ['I_{总}=I_1+I_2',0,3,0,0],['x_{max}=v_0^2/(2g)',1,2,1,0],['U=ER_1/(R_1+r+rR_1/R)',2,3,0,0],
 ['R=1/(1/R_1+1/R_2)',3,2,0,0],['(a+b)/(c+d)',1,0,0,0],['(a/b)/(c/d)',3,0,0,0],
 ['a/b/c',2,0,0,0],['v=√{2gh}',0,0,0,1],['x=√(a/b)',1,0,0,1],['R_12=12.5',0,1,0,0],
 ['α+β=γ',0,0,0,0],['η=P_{输出}/P_{输入}',1,2,0,0],['U=3"V"',0,0,0,0],
 ['a>=b=>c!=d',0,0,0,0],['a<=b<=>c~=d',0,0,0,0],['F=ma*2+-1',0,0,0,0],
 ['R_{p}^2+R_0',0,2,1,0]
];
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 const ctx=await browser.newContext({viewport:{width:1920,height:1080},acceptDownloads:true});const p=await ctx.newPage(),errors=[],external=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!r.url().startsWith(url))external.push(r.url());});
 const active=()=>p.locator('.slide.active');const check=s=>console.log('PASS '+s);
 async function go(q,index){await q.locator('#bMore').click();await q.locator('#tToc').click();await q.locator(`#tocList [data-i="${index}"]`).click();}
 async function edit(){await p.locator('#bMore').click();await p.locator('#tEdit').click();}
 async function select(el){await el.evaluate(e=>{const r=document.createRange();r.selectNodeContents(e);const s=getSelection();s.removeAllRanges();s.addRange(r);});}
 async function formula(src,block=false){await p.locator('#edTools [data-act=formula]').click();await p.locator('#fxIn').fill(src);if(block)await p.locator('#fxBlock').click();return p.locator('#fxPv .fm').innerHTML();}
 async function layout(el){await el.evaluate(e=>{const near=(a,b)=>Math.abs(a-b)<2;for(const f of e.querySelectorAll('.fr')){if(f.children.length!==2)throw Error('fraction lost its numerator/denominator');const n=f.children[0],d=f.children[1],nr=n.getBoundingClientRect(),dr=d.getBoundingClientRect();if(!(nr.bottom<=dr.top+1&&dr.width>0&&getComputedStyle(n).borderBottomStyle==='solid'))throw Error('invalid fraction layout');const ops=Array.from(d.children).filter(x=>x.classList.contains('mo'));if(ops.length>1&&!ops.every(x=>near(x.getBoundingClientRect().top,ops[0].getBoundingClientRect().top)))throw Error('denominator operators stacked vertically');}});}
 try{
 await p.goto(url);await go(p,2);await edit();
 // This exact selection used to make insertHTML strip the formula wrapper and split its fraction.
 const legacy=active().locator('.eq .fr').first();await select(legacy);const expected=await formula(cases[0][0]);await p.locator('#fxOk').click();
 let inserted=active().locator('.fm').filter({hasText:'I'}).filter({has:p.locator('.fr')}).first();
 assert.equal(await inserted.count(),1,'inserting over a legacy fraction must preserve the formula node');
 assert.equal(await inserted.getAttribute('data-src'),cases[0][0]);assert.equal(await inserted.innerHTML(),expected);assert.equal(await inserted.locator('..').getAttribute('class'),'eq');await layout(inserted);check('替换原有分式，结构和横线完整、分母不堆叠');
 await p.locator('#edTools [data-act=undo]').click();assert.equal(await active().locator('.fm[data-src="I=E/(R_p+R_0+r)"]').count(),0);
 await p.locator('#edTools [data-act=redo]').click();inserted=active().locator('.fm[data-src="I=E/(R_p+R_0+r)"]');assert.equal(await inserted.innerHTML(),expected);check('公式插入可撤销、重做');
 // Replace the complete line each time, as a teacher editing an existing derivation would.
 const line=active().locator('.eq').first();
 for(const [src,fr,sub,sup,sq] of cases){await select(line);const preview=await formula(src);assert.equal(await p.locator('#fxPv .fr').count(),fr,src);assert.equal(await p.locator('#fxPv sub').count(),sub,src);assert.equal(await p.locator('#fxPv sup').count(),sup,src);assert.equal(await p.locator('#fxPv .sq').count(),sq,src);await layout(p.locator('#fxPv .fm'));await p.locator('#fxOk').click();const f=line.locator('.fm');assert.equal(await f.innerHTML(),preview,src);assert.equal(await f.getAttribute('data-src'),src);await layout(f);}
 check(`${cases.length} 种常见公式：预览与正文一致，分式、嵌套分式、上下标、根号、希腊字母及快捷符号`);
 await line.locator('.fm').dblclick();await p.locator('#fxIn').fill(cases[0][0]);await p.locator('#fxBlock').click();await p.locator('#fxOk').click();assert(await line.locator('.fm.eq').count());await layout(line);check('双击修改公式与独立居中');
 // Real text entry after an inline formula must remain outside its non-editable node.
 await select(line);await formula(cases[0][0]);await p.locator('#fxOk').click();await p.keyboard.insertText('公式后正文');assert(!(await line.locator('.fm').textContent()).includes('公式后正文'));assert((await line.textContent()).includes('公式后正文'));check('公式后可以继续输入正文');
 await p.locator('#edTools [data-act=done]').click();await p.reload();await go(p,2);await layout(active().locator('.eq').first());assert.equal(await active().locator('.eq .fm').first().getAttribute('data-src'),cases[0][0]);check('刷新恢复公式');
 await edit();const download=p.waitForEvent('download');await p.locator('#edTools [data-act=save]').click();copy=fs.readFileSync(await (await download).path(),'utf8');
 const fresh=await browser.newContext({viewport:{width:1280,height:720}}),q=await fresh.newPage();q.on('pageerror',e=>errors.push(e.message));await q.goto(url+'/copy');await go(q,2);const saved=q.locator('.slide.active .eq .fm').first();assert.equal(await saved.getAttribute('data-src'),cases[0][0]);await layout(saved);await q.emulateMedia({colorScheme:'dark'});await layout(saved);await fresh.close();check('保存副本在新上下文恢复，缩放及深色模式正常');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);check('无脚本错误、无外部网络依赖');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
