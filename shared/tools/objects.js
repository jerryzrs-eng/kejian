/* =====================================================================
   v2 编辑器
   数据模型：每页 = 对象层 .layer（文本框/形状/图片，均为 .obj）
                  + 动画列表 data-anim（[{id,fx,with}]，只引用对象 id）
   删除动画不会删除对象；删除对象会同时删掉它的动画。
   章节嵌入内容支持动画和删除，通过生命周期接口保持交互。
   ===================================================================== */
var REVM=document.querySelector('meta[name="sjbz-rev"]'),REV=REVM?(+REVM.content||0):0;
var DKEY='sjbz_draft_'+DOC;
var TEXTK={text:1,rect:1,round:1,ellipse:1};
var KIND_NAME={text:'文本框',rect:'矩形',round:'圆角矩形',ellipse:'椭圆',line:'直线',arrow:'箭头',img:'图片',video:'视频'};
var FX_NAME=[['fade','淡入'],['appear','出现'],['rise','上浮'],['left','左侧飞入'],['zoom','放大']];
var TXT_COLORS=config.textColors||[['var(--ink)','正文'],['var(--ink2)','次要']];
var FILLS=config.fills||[['var(--paper)','纸色'],['var(--card)','卡片']];
var SIZES=Array.from(new Set([32,34,36].concat(config.sizes||[38,40,44,48,54,60,72,96]))).sort(function(a,b){return a-b;});
var slidesBox=$('#slides'),ribbon=$('#ribbon'),apane=$('#apane'),pop=$('#pop'),cm=$('#cmenu');
var ov=document.createElement('div');ov.id='ov';slidesBox.appendChild(ov);
/* 浏览器会为了显示光标而滚动容器，这里一律复位，避免画面错位 */
[stage,slidesBox,document.documentElement,document.body].forEach(function(el){el.addEventListener('scroll',function(){if(el.scrollLeft||el.scrollTop){el.scrollLeft=0;el.scrollTop=0;}},true);});
function unstore(k){try{localStorage.removeItem(k);}catch(e){}}
function escA(s){return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
var idc=0;
function newId(){var id;do{id='o'+(++idc).toString(36);}while(document.querySelector('[data-id="'+id+'"]'));return id;}
function newSid(){return 'p'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);}
function layerOf(i){var sl=slides[i==null?cur:i],l=null;for(var c=sl.firstElementChild;c;c=c.nextElementSibling) if(c.classList.contains('layer')){l=c;break;}
  if(!l){l=document.createElement('div');l.className='layer';sl.appendChild(l);}return l;}
function objs(i){return Array.prototype.slice.call(layerOf(i).children).filter(function(o){return o.classList.contains('obj');});}
function isLine(o){return o.dataset.kind==='line'||o.dataset.kind==='arrow';}
function isText(o){return !!TEXTK[o.dataset.kind];}
function txtOf(o){var t=null;for(var c=o.firstElementChild;c;c=c.nextElementSibling) if(c.classList.contains('txt')){t=c;break;}
  if(!t&&isText(o)){t=document.createElement('div');t.className='txt';o.appendChild(t);}return t;}

/* ---------- 启动时：把旧版“左栏 + data-step”转换为对象层 + 动画列表 ---------- */
function prepareContent(){ // 在章节挂载之前登记嵌入内容的动画，并保留干净模板供保存
  slides.forEach(function(sl,i){
    if(!sl.dataset.sid) sl.dataset.sid='p'+(i+1);
    var R=config.contentSelector?$(config.contentSelector,sl):null,steps=[];
    if(R) R.setAttribute('data-course-embedded','');
    if(R&&!sl.hasAttribute('data-anim')){
      $$('[data-step]',R).forEach(function(e){if(!e.dataset.id) e.dataset.id=newId();
        if(!e.dataset.name) e.dataset.name='右侧 · '+snippet(e);
        steps.push({id:e.dataset.id,step:+e.getAttribute('data-step'),ord:1,out:e.hasAttribute('data-out')?+e.getAttribute('data-out'):null});e.removeAttribute('data-step');e.removeAttribute('data-out');e.classList.remove('step');});
    }
    sl._legacy=steps;sl._initialTpl=sl._contentTpl=R?R.cloneNode(true):null;
  });
}
function isEmptyEl(n){return !n.textContent.replace(/[\s​ ]/g,'')&&!n.querySelector('img,svg,.fm,.fr,canvas');}
// Insert legacy exits into their existing click group, preserving every step number.
function expandExits(list){
  var steps=clicks(list),exits=new Map();
  list.forEach(function(a,i){
    if(a.id==='@tags'||!Number.isInteger(a.out)||a.out<=steps[i]||a.out>steps[steps.length-1]) return;
    if(!exits.has(a.out)) exits.set(a.out,[]);
    exits.get(a.out).push({id:a.id,kind:'exit',with:true});delete a.out;
  });
  if(!exits.size) return list;
  var result=[];
  list.forEach(function(a,i){
    result.push(a);
    if(steps[i]!==steps[i+1]&&exits.has(steps[i])) result.push.apply(result,exits.get(steps[i]));
  });
  return result;
}
function migrate(){
  slides.forEach(function(sl,i){
    if(sl.hasAttribute('data-anim')){try{sl._anim=JSON.parse(sl.getAttribute('data-anim'))||[];}catch(e){sl._anim=[];}
      sl._anim=expandExits(sl._anim);sl.removeAttribute('data-anim');objs(i).forEach(renderObj);return;}
    var steps=sl._legacy||[],L=config.legacyTextSelector?$(config.legacyTextSelector,sl):null,layer=layerOf(i);
    if(L){
      var oldD=sl.style.display,oldV=sl.style.visibility;sl.style.display='block';sl.style.visibility='hidden';L.scrollTop=0;
      Array.prototype.slice.call(L.childNodes).forEach(function(n){
        if(n.nodeType===3&&n.nodeValue.replace(/[\s​ ]/g,'')){var p=document.createElement('p');p.style.margin='0';L.replaceChild(p,n);p.appendChild(n);}
        else if(n.nodeType!==1) L.removeChild(n);});
      var sr=sl.getBoundingClientRect(),items=[];
      Array.prototype.slice.call(L.children).forEach(function(ch){if(isEmptyEl(ch)) return;var r=ch.getBoundingClientRect();items.push({ch:ch,x:r.left-sr.left,y:r.top-sr.top,w:r.width});});
      items.forEach(function(it){
        var o=mkObj('text',+it.x.toFixed(2),+it.y.toFixed(2),+it.w.toFixed(2)),ds=it.ch.getAttribute('data-step');
        if(ds!==null){steps.push({id:o.dataset.id,step:+ds,ord:0,out:it.ch.hasAttribute('data-out')?+it.ch.getAttribute('data-out'):null});it.ch.removeAttribute('data-step');it.ch.classList.remove('step');}
        txtOf(o).appendChild(it.ch);layer.appendChild(o);
        var r2=it.ch.getBoundingClientRect(),dx=it.x-(r2.left-sr.left),dy=it.y-(r2.top-sr.top);
        if(Math.abs(dx)>.01||Math.abs(dy)>.01){o.style.left=+(parseFloat(o.style.left)+dx).toFixed(2)+'px';o.style.top=+(parseFloat(o.style.top)+dy).toFixed(2)+'px';}
      });
      $$('[data-step]',layer).forEach(function(e){if(!e.dataset.id) e.dataset.id=newId();steps.push({id:e.dataset.id,step:+e.getAttribute('data-step'),ord:0,out:e.hasAttribute('data-out')?+e.getAttribute('data-out'):null});e.removeAttribute('data-step');e.removeAttribute('data-out');e.classList.remove('step');});
      L.parentNode.removeChild(L);sl.style.display=oldD;sl.style.visibility=oldV;
    }
    $$(config.contentSelector?config.contentSelector+' [data-step]':'[data-course-embedded] [data-step]',sl).forEach(function(e){if(!e.dataset.id) return;steps.push({id:e.dataset.id,step:+e.getAttribute('data-step'),ord:2,out:e.hasAttribute('data-out')?+e.getAttribute('data-out'):null});});
    if(sl.hasAttribute('data-tagstep')){steps.push({id:'@tags',step:+sl.getAttribute('data-tagstep'),ord:3});sl.removeAttribute('data-tagstep');}
    steps.sort(function(a,b){return a.step-b.step||a.ord-b.ord;});
    var anim=[],prevStep=null,click=0,byStep={};
    steps.forEach(function(s){if(s.step!==prevStep)click++;byStep[s.step]=click;prevStep=s.step;});
    prevStep=null;
    steps.forEach(function(s){var a={id:s.id,fx:'fade',with:s.step===prevStep};if(s.out!=null)a.out=byStep[s.out];anim.push(a);prevStep=s.step;});
    sl._anim=expandExits(anim);
  });
}

/* ---------- 对象 ---------- */
function mkObj(kind,x,y,w,h){var o=document.createElement('div');o.className='obj';o.dataset.kind=kind;o.dataset.id=newId();
  o.style.left=x+'px';o.style.top=y+'px';if(w!=null) o.style.width=w+'px';if(h!=null) o.style.height=h+'px';if(isText(o)) txtOf(o);return o;}
function renderObj(o){var k=o.dataset.kind;if(isLine(o)){renderLine(o);return;}if(k==='video'){renderVideo(o);return;}if(k==='img') return;
  var f=o.dataset.fill,s=o.dataset.stroke,w=+(o.dataset.sw||3),d=o.dataset.dash==='1';
  o.style.background=f&&f!=='none'?f:'';
  o.style.border=s&&s!=='none'?(w+'px '+(d?'dashed':'solid')+' '+s):'';
  o.style.borderRadius=k==='round'?'24px':k==='ellipse'?'50%':'';}
function renderLine(o){
  var x1=+o.dataset.x1,y1=+o.dataset.y1,x2=+o.dataset.x2,y2=+o.dataset.y2,c=o.dataset.stroke||'var(--ink)',w=+(o.dataset.sw||4),pad=Math.max(16,w*4);
  if(c==='none') c='var(--ink)';
  var L=Math.min(x1,x2)-pad,T=Math.min(y1,y2)-pad,W=Math.abs(x2-x1)+2*pad,H=Math.abs(y2-y1)+2*pad;
  o.style.left=L+'px';o.style.top=T+'px';o.style.width=W+'px';o.style.height=H+'px';
  var a=x1-L,b=y1-T,cx=x2-L,cy=y2-T,ex=cx,ey=cy,head='',len=Math.hypot(cx-a,cy-b)||1,ux=(cx-a)/len,uy=(cy-b)/len;
  if(o.dataset.kind==='arrow'){var hl=Math.min(len*.6,Math.max(18,w*4)),hw=hl*.55,bx=cx-ux*hl,by=cy-uy*hl;ex=bx+ux*1.5;ey=by+uy*1.5;
    head='<polygon points="'+cx+','+cy+' '+(bx-uy*hw)+','+(by+ux*hw)+' '+(bx+uy*hw)+','+(by-ux*hw)+'" style="fill:'+c+'"/>';}
  var dash=o.dataset.dash==='1'?';stroke-dasharray:'+(w*3)+' '+(w*2.4):'';
  o.innerHTML='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><line class="hitl" x1="'+a+'" y1="'+b+'" x2="'+cx+'" y2="'+cy+'" style="stroke-width:'+(w+22)+'"/>'+
    '<line x1="'+a+'" y1="'+b+'" x2="'+ex+'" y2="'+ey+'" style="fill:none;stroke:'+c+';stroke-width:'+w+';stroke-linecap:'+(dash?'butt':'round')+dash+'"/>'+head+'</svg>';}
function box(o){if(isLine(o)){var x1=+o.dataset.x1,y1=+o.dataset.y1,x2=+o.dataset.x2,y2=+o.dataset.y2;return {x:Math.min(x1,x2),y:Math.min(y1,y2),w:Math.abs(x2-x1),h:Math.abs(y2-y1)};}
  return {x:o.offsetLeft,y:o.offsetTop,w:o.offsetWidth,h:o.offsetHeight};}
function snippet(el){var t=(el.textContent||'').replace(/[\s​ ]+/g,' ').trim();return t.length>18?t.slice(0,18)+'…':t;}
function nameOf(id){if(id==='@tags') return '右侧：揭晓结论';var el=byId(slides[cur],id);if(!el) return '（找不到对象）';
  if(el.dataset.name) return el.dataset.name;
  if(partOf(el)) return '交互对象 '+(el._partIndex+1)+' · '+(el.getAttribute('aria-label')||slides[cur].dataset.title||snippet(el)||id);
  if(el.classList.contains('obj')){var s=isText(el)?snippet(el):'';return s||KIND_NAME[el.dataset.kind]||'对象';}return snippet(el)||'对象';}

