/* ---------- 进入 / 退出编辑 ---------- */
function enterEdit(){if(E.on||!courseControls()) return;setPen(false);if(spotOn) setSpot(false);closeTray();closeToc();closeThumbs();black(false);$('#bEdit').setAttribute('aria-pressed','true');
  E.on=true;syncVideoControls();stage.classList.add('edit-mode');edLayout();edEnterSlide();applyStep();layoutRibbon();}
function exitEdit(){if(!E.on) return;if(E.ed) stopText(true);commit();setSel([]);closePop();hideMenu();$('#bEdit').setAttribute('aria-pressed','false');
  closeToc();hideRibbonTip();closeRibbonMore(false);E.on=false;syncVideoControls();stage.classList.remove('edit-mode');slidesBox.style.transform='';ov.innerHTML='';st=0;applyStep();}
function edLayout(){var pw=E.pane?440:0,top=112,aw=1920-pw-48,ah=1080-top-28,k=Math.min(aw/1920,ah/1008);E.k=k;
  slidesBox.style.transformOrigin='0 0';slidesBox.style.transform='translate('+Math.round(24+(aw-1920*k)/2)+'px,'+Math.round(top+14+(ah-1008*k)/2)+'px) scale('+k+')';
  apane.classList.toggle('show',E.pane);$('#rPane').classList.toggle('on',E.pane);drawOv();}
function edEnterSlide(){E.base=snap();setSel([]);applyStep();renderPane();syncRibbon();$('#rTitle').value=slides[cur].getAttribute('data-title')||'';}
function edLeaveSlide(){if(E.ed) stopText(true);commit();setSel([]);closePop();hideRibbonTip();closeRibbonMore(false);}

/* ---------- 选择与覆盖层 ---------- */
function setSel(a,part){E.part=part||null;E.sel=a.filter(function(o){return o&&o.isConnected;});drawOv();syncRibbon();markPane();}
function drawOv(){if(!E.on){ov.innerHTML='';return;}var h='',k=E.k||1;
  if(E.part){
    var bounds=slidesBox.getBoundingClientRect(),rect=E.part.getBoundingClientRect(),scale=1920/bounds.width;
    h+='<div class="frm part" style="left:'+((rect.left-bounds.left)*scale-4)+'px;top:'+((rect.top-bounds.top)*scale-4)+'px;width:'+(rect.width*scale+8)+'px;height:'+(rect.height*scale+8)+'px"></div>';
  }
  E.sel.forEach(function(o){if(!o.isConnected) return;
    if(isLine(o)){h+='<div class="hdl pt" data-h="p1" style="left:'+o.dataset.x1+'px;top:'+o.dataset.y1+'px"></div><div class="hdl pt" data-h="p2" style="left:'+o.dataset.x2+'px;top:'+o.dataset.y2+'px"></div>';return;}
    var b=box(o);h+='<div class="frm'+(o===E.ed?' ed':'')+'" style="left:'+(b.x-4)+'px;top:'+(b.y-4)+'px;width:'+(b.w+8)+'px;height:'+(b.h+8)+'px"></div>';});
  if(E.sel.length===1&&!isLine(E.sel[0])&&E.sel[0]!==E.ed){var o=E.sel[0],b=box(o),hs=o.dataset.kind==='text'&&!isTable(o)?['w','e']:o.dataset.kind==='video'?['nw','ne','sw','se']:['nw','n','ne','e','se','s','sw','w'];
    hs.forEach(function(d){var x=d.indexOf('w')>=0?b.x-4:d.indexOf('e')>=0?b.x+b.w+4:b.x+b.w/2,y=d.indexOf('n')>=0?b.y-4:d.indexOf('s')>=0?b.y+b.h+4:b.y+b.h/2;
      h+='<div class="hdl" data-h="'+d+'" style="left:'+x+'px;top:'+y+'px;cursor:'+(d.length===2?(d==='nw'||d==='se'?'nwse':'nesw'):(d==='n'||d==='s'?'ns':'ew'))+'-resize"></div>';});}
  var list=animOf(cur),cs=clicks(list),sr=slidesBox.getBoundingClientRect(),seen={};
  list.forEach(function(a,i){if(a.id==='@tags'||seen[a.id]) return;seen[a.id]=1;var el=byId(slides[cur],a.id);if(!el) return;var x,y;
    if(el.classList.contains('obj')){var b=box(el);x=b.x;y=b.y;}else{var r=el.getBoundingClientRect();x=(r.left-sr.left)*1920/sr.width;y=(r.top-sr.top)*1008/sr.height;}
    h+='<div class="bdg'+(cs[i]===0?' auto':'')+'" style="left:'+Math.max(16,x-22)+'px;top:'+Math.max(16,y+4)+'px">'+(cs[i]===0?'自动':cs[i])+'</div>';});
  E.guides.forEach(function(g){h+=g.v!=null?'<div class="gd" style="left:'+g.v+'px;top:0;width:'+(2/k)+'px;height:1008px"></div>':'<div class="gd" style="top:'+g.h+'px;left:0;height:'+(2/k)+'px;width:1920px"></div>';});
  if(E.mq) h+='<div class="mq" style="left:'+E.mq.x+'px;top:'+E.mq.y+'px;width:'+E.mq.w+'px;height:'+E.mq.h+'px"></div>';
  ov.innerHTML=h;}
function flash(el){var sr=slidesBox.getBoundingClientRect(),r=el.getBoundingClientRect(),f=document.createElement('div');f.className='flash';
  f.style.left=((r.left-sr.left)*1920/sr.width-6)+'px';f.style.top=((r.top-sr.top)*1008/sr.height-6)+'px';f.style.width=(r.width*1920/sr.width+12)+'px';f.style.height=(r.height*1008/sr.height+12)+'px';
  ov.appendChild(f);setTimeout(function(){if(f.parentNode) f.parentNode.removeChild(f);},1300);}

/* ---------- 鼠标/触屏：选择、移动、缩放、框选 ---------- */
function pt(e){var r=slidesBox.getBoundingClientRect();return {x:(e.clientX-r.left)*1920/r.width,y:(e.clientY-r.top)*1008/r.height};}
function drag(e,move,up){var id=e.pointerId;
  function mv(ev){if(ev.pointerId!==id) return;ev.preventDefault();move(ev);}
  function u(ev){if(ev.pointerId!==id) return;window.removeEventListener('pointermove',mv,true);window.removeEventListener('pointerup',u,true);window.removeEventListener('pointercancel',u,true);up(ev);}
  window.addEventListener('pointermove',mv,true);window.addEventListener('pointerup',u,true);window.addEventListener('pointercancel',u,true);}
slidesBox.addEventListener('pointerdown',function(e){
  if(!E.on||e.button===2) return;closePop();hideMenu();
  var hd=e.target.closest('.hdl');if(hd){e.preventDefault();e.stopPropagation();startResize(e,hd.getAttribute('data-h'));return;}
  var o=e.target.closest('.obj');if(o&&!layerOf().contains(o)) o=null;
  if(E.ed){if(o===E.ed) return;stopText(true);}
  if(o){e.preventDefault();
    if(e.shiftKey||e.ctrlKey||e.metaKey){var a=E.sel.slice(),k=a.indexOf(o);if(k>=0) a.splice(k,1);else a.push(o);setSel(a);return;}
    var was=E.sel.length===1&&E.sel[0]===o;if(!was&&E.sel.indexOf(o)<0) setSel([o]);startMove(e,was&&isText(o)?o:null);return;}
  e.preventDefault();if(!(e.shiftKey||e.ctrlKey)) setSel([]);startMarquee(e);
});
function others(){return objs().filter(function(o){return E.sel.indexOf(o)<0;});}
function snapMove(bb,dx,dy){var tol=8/(E.k||1),xs=[0,960,1920],ys=[0,504,1008],g=[],bx=null,by=null;
  others().forEach(function(o){var b=box(o);xs.push(b.x,b.x+b.w/2,b.x+b.w);ys.push(b.y,b.y+b.h/2,b.y+b.h);});
  var ex=[bb.x+dx,bb.x+dx+bb.w/2,bb.x+dx+bb.w],ey=[bb.y+dy,bb.y+dy+bb.h/2,bb.y+dy+bb.h];
  xs.forEach(function(c){ex.forEach(function(v){var d=c-v;if(Math.abs(d)<tol&&(bx===null||Math.abs(d)<Math.abs(bx.d))) bx={d:d,c:c};});});
  ys.forEach(function(c){ey.forEach(function(v){var d=c-v;if(Math.abs(d)<tol&&(by===null||Math.abs(d)<Math.abs(by.d))) by={d:d,c:c};});});
  if(bx) g.push({v:bx.c});if(by) g.push({h:by.c});return {dx:bx?bx.d:0,dy:by?by.d:0,g:g};}
function selBox(){var x1=1e9,y1=1e9,x2=-1e9,y2=-1e9;E.sel.forEach(function(o){var b=box(o);x1=Math.min(x1,b.x);y1=Math.min(y1,b.y);x2=Math.max(x2,b.x+b.w);y2=Math.max(y2,b.y+b.h);});return {x:x1,y:y1,w:x2-x1,h:y2-y1};}
function moveBy(it,dx,dy){var o=it.o;if(isLine(o)){o.dataset.x1=Math.round(it.l[0]+dx);o.dataset.y1=Math.round(it.l[1]+dy);o.dataset.x2=Math.round(it.l[2]+dx);o.dataset.y2=Math.round(it.l[3]+dy);renderLine(o);}
  else{o.style.left=Math.round(it.x+dx)+'px';o.style.top=Math.round(it.y+dy)+'px';}}
function grab(){return E.sel.map(function(o){return {o:o,x:o.offsetLeft,y:o.offsetTop,l:isLine(o)?[+o.dataset.x1,+o.dataset.y1,+o.dataset.x2,+o.dataset.y2]:null};});}
function startMove(e,clickEdit){var p0=pt(e),items=grab(),bb=selBox(),moved=false;
  drag(e,function(ev){var p=pt(ev),dx=p.x-p0.x,dy=p.y-p0.y;if(!moved&&Math.hypot(dx,dy)<4) return;moved=true;
    if(ev.shiftKey){if(Math.abs(dx)>Math.abs(dy)) dy=0;else dx=0;}
    var s=ev.altKey?{dx:0,dy:0,g:[]}:snapMove(bb,dx,dy);if(ev.shiftKey){if(dy===0) s.dy=0;if(dx===0) s.dx=0;}
    E.guides=s.g;items.forEach(function(it){moveBy(it,dx+s.dx,dy+s.dy);});drawOv();},
  function(ev){E.guides=[];if(moved) commit();else if(clickEdit&&ev.type==='pointerup') startText(clickEdit,ev);drawOv();});}
function startResize(e,h){var o=E.sel[0];if(!o) return;
  if(isLine(o)){var n=h==='p1'?'1':'2',m=h==='p1'?'2':'1';
    drag(e,function(ev){var p=pt(ev),ax=+o.dataset['x'+m],ay=+o.dataset['y'+m];
      if(ev.shiftKey){var ang=Math.round(Math.atan2(p.y-ay,p.x-ax)/(Math.PI/4))*(Math.PI/4),len=Math.hypot(p.x-ax,p.y-ay);p={x:ax+Math.cos(ang)*len,y:ay+Math.sin(ang)*len};}
      o.dataset['x'+n]=Math.round(p.x);o.dataset['y'+n]=Math.round(p.y);renderLine(o);drawOv();},function(){commit();drawOv();});return;}
  var b=box(o),ar=b.w/Math.max(1,b.h),table=isTable(o),isTxt=o.dataset.kind==='text'&&!table;
  drag(e,function(ev){var p=pt(ev),L=b.x,T=b.y,R=b.x+b.w,B=b.y+b.h;
    if(h.indexOf('w')>=0) L=Math.min(p.x,R-30);if(h.indexOf('e')>=0) R=Math.max(p.x,L+30);
    if(!isTxt){if(h.indexOf('n')>=0) T=Math.min(p.y,B-20);if(h.indexOf('s')>=0) B=Math.max(p.y,T+20);
      if(h.length===2&&(o.dataset.kind==='video'||(o.dataset.kind==='img')!==ev.shiftKey)){var w=R-L,hh=w/ar;if(h.indexOf('n')>=0) T=B-hh;else B=T+hh;}}
    o.style.left=Math.round(L)+'px';
    if(!isTxt) o.style.top=Math.round(T)+'px';
    if(table) sizeTable(o,Math.round(R-L),Math.round(B-T));
    else{
      o.style.width=Math.round(R-L)+'px';
      if(!isTxt) o.style.height=Math.round(B-T)+'px';
    }
    drawOv();},
  function(){commit();drawOv();});}
function startMarquee(e){var p0=pt(e),base=E.sel.slice(),moved=false;
  drag(e,function(ev){var p=pt(ev);if(!moved&&Math.hypot(p.x-p0.x,p.y-p0.y)<5) return;moved=true;
    var m={x:Math.min(p.x,p0.x),y:Math.min(p.y,p0.y),w:Math.abs(p.x-p0.x),h:Math.abs(p.y-p0.y)};E.mq=m;
    var inside=objs().filter(function(o){var b=box(o);return b.x>=m.x&&b.y>=m.y&&b.x+b.w<=m.x+m.w&&b.y+b.h<=m.y+m.h;});
    setSel(base.concat(inside.filter(function(o){return base.indexOf(o)<0;})));},
  function(){E.mq=null;drawOv();});}
slidesBox.addEventListener('dblclick',function(e){if(!E.on) return;
  var f=e.target.closest('.fm');if(E.ed&&f&&E.ed.contains(f)){openFx(f);return;}
  var o=e.target.closest('.obj');if(o&&o.dataset.kind==='video'){openVideoDialog(o);return;}if(o&&layerOf().contains(o)&&isText(o)&&o!==E.ed) startText(o,e);});

/* ---------- 文字编辑 ---------- */
function startText(o,ev,where){if(!isText(o)||E.ed===o) return;if(E.ed) stopText(true);commit();
  setSel([o]);var t=txtOf(o);
  // Separate editing hosts keep Backspace and double-click selection inside a cell.
  if(isTable(o)){
    var cells=$$('td',t);
    cells.forEach(function(cell){cell.setAttribute('contenteditable','true');});
    var cell=ev&&ev.target.closest&&ev.target.closest('td');
    t=cell&&t.contains(cell)?cell:cells[0];
  }else t.setAttribute('contenteditable','true');
  o.classList.add('editing');E.ed=o;t.focus({preventScroll:true});
  try{document.execCommand('styleWithCSS',false,false);}catch(x){}
  var s=window.getSelection(),r=null;
  if(ev){if(document.caretRangeFromPoint) r=document.caretRangeFromPoint(ev.clientX,ev.clientY);
    else if(document.caretPositionFromPoint){var cp=document.caretPositionFromPoint(ev.clientX,ev.clientY);if(cp){r=document.createRange();r.setStart(cp.offsetNode,cp.offset);}}}
  if(!r||!t.contains(r.startContainer)){r=document.createRange();r.selectNodeContents(t);if(where!=='all') r.collapse(false);}
  s.removeAllRanges();s.addRange(r);drawOv();syncRibbon();}
function isBlankTxt(t){return !t.textContent.replace(/[\s​ ]/g,'')&&!t.querySelector('img,svg,.fm,.fr,table');}
function stopText(keepSel){var o=E.ed;if(!o) return;E.ed=null;var t=txtOf(o);
  if(isTable(o)) $$('td',t).forEach(function(cell){cell.removeAttribute('contenteditable');});
  else t.removeAttribute('contenteditable');
  o.classList.remove('editing');
  var s=window.getSelection();if(s) s.removeAllRanges();
  if(o.dataset.kind==='text'&&isBlankTxt(t)){removeObjs([o]);}
  commit();if(!keepSel) setSel([]);else setSel(E.sel);}
// At the start of a paragraph, native Enter clones the whole block, including
// heading margins and card padding. Use a line break inside the styled block.
slidesBox.addEventListener('beforeinput',function(e){
  if(e.inputType!=='insertParagraph'||!e.cancelable||e.defaultPrevented||e.isComposing||!E.ed||isTable(E.ed)) return;
  var r=curRange();if(!r||!r.collapsed) return;
  var node=r.startContainer,el=node.nodeType===3?node.parentElement:node;
  var block=el.closest('p,div,h1,h2,h3,h4,h5,h6,li,blockquote');
  if(!block||!txtOf(E.ed).contains(block)||isBlankTxt(block)) return;
  var prefix=r.cloneRange();prefix.setStart(block,0);
  if(!isBlankTxt(prefix.cloneContents())) return;
  if(document.execCommand('insertLineBreak')) e.preventDefault();
});
slidesBox.addEventListener('input',function(){if(!E.ed) return;commitSoon();drawOv();});
document.addEventListener('selectionchange',function(){if(E.ed) syncSize();});

/* 把一个样式套到选区里的每段文字上（或整个文本框） */
function curRange(){if(!E.ed) return null;var s=window.getSelection();if(!s.rangeCount) return null;var r=s.getRangeAt(0),t=txtOf(E.ed);return t.contains(r.commonAncestorContainer)||r.commonAncestorContainer===t?r:null;}
function eachTarget(fn){ // fn(range, txtRoot, wholeBox)
  if(E.ed){var r=curRange();if(!r) return false;fn(r,txtOf(E.ed),false);return true;}
  var any=false;E.sel.filter(isText).forEach(function(o){var t=txtOf(o),r=document.createRange();r.selectNodeContents(t);fn(r,t,true);any=true;});return any;}
function splitBounds(r){var sc=r.startContainer,so=r.startOffset,ec=r.endContainer,eo=r.endOffset;
  if(ec.nodeType===3&&eo>0&&eo<ec.length) ec.splitText(eo);
  if(sc.nodeType===3&&so>0&&so<sc.length){var nn=sc.splitText(so);if(ec===sc){ec=nn;eo=eo-so;}sc=nn;so=0;}
  r.setStart(sc,so);r.setEnd(ec,eo);}
function textNodes(r,root){var out=[],w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n;
  while((n=w.nextNode())){if(!n.nodeValue.length||!r.intersectsNode(n)) continue;
    if(n===r.startContainer&&r.startOffset>=n.length) continue;if(n===r.endContainer&&r.endOffset===0) continue;out.push(n);}return out;}
function styleRun(prop,val){var done=eachTarget(function(r,root,whole){
    if(r.collapsed) return;splitBounds(r);var units=[];
    textNodes(r,root).forEach(function(n){var u=n,p=n.parentNode;
      for(var a=p;a&&a!==root;a=a.parentNode){if(a.classList&&a.classList.contains('fm')){u=a;break;}if(prop==='font-size'&&(a.nodeName==='SUB'||a.nodeName==='SUP')) u=a;}
      if(units.indexOf(u)<0) units.push(u);});
    units.forEach(function(u){var p=u.parentNode;
      if(u.nodeType===3&&p!==root&&p.nodeName==='SPAN'&&!p.className&&p.childNodes.length===1){p.style.setProperty(prop,val);return;}
      var sp=document.createElement('span');sp.style.setProperty(prop,val);p.insertBefore(sp,u);sp.appendChild(u);});
    if(prop==='font-size') units.forEach(function(u){if(u.nodeType===1) $$('[style*="font-size"]',u).forEach(function(x){x.style.removeProperty('font-size');});});
    if(!whole&&units.length){var nr=document.createRange();
      var outer=function(u){var p=u.parentNode;return p&&p!==root&&p.nodeName==='SPAN'&&p.childNodes.length===1?p:u;};
      nr.setStartBefore(outer(units[0]));nr.setEndAfter(outer(units[units.length-1]));var s=window.getSelection();s.removeAllRanges();s.addRange(nr);}
  });
  if(!done) toast('请先选中文本框，或在文本框里选中文字');else{commit();drawOv();syncSize();}}
function execRun(cmd){
  if(E.ed){document.execCommand(cmd,false,null);commit();drawOv();return;}
  var ts=E.sel.filter(isText);if(!ts.length){toast('请先选中文本框，或在文本框里选中文字');return;}
  ts.forEach(function(o){var t=txtOf(o);t.setAttribute('contenteditable','true');t.focus({preventScroll:true});var r=document.createRange();r.selectNodeContents(t);var s=window.getSelection();s.removeAllRanges();s.addRange(r);
    document.execCommand(cmd,false,null);t.removeAttribute('contenteditable');s.removeAllRanges();});
  commit();drawOv();}
// Sample visible text, not whitespace or a paragraph's smaller number marker.
function fontText(root,skipMarker,last){
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),node,found=null;
  while((node=walker.nextNode())){
    if(!node.nodeValue.replace(/[\s\u200b]/g,'')||(skipMarker&&node.parentElement.closest('.no'))) continue;
    found=node;if(!last) break;
  }
  return found;
}
function fontBoundary(node,offset){
  if(node.nodeType===3) return node;
  var child,i;
  for(i=offset;i<node.childNodes.length;i++){
    child=node.childNodes[i];if(child.nodeType!==3) return fontText(child,false,false)||child;
    if(child.nodeValue.trim()) return child;
  }
  for(i=offset-1;i>=0;i--){
    child=node.childNodes[i];if(child.nodeType!==3) return fontText(child,false,true)||child;
    if(child.nodeValue.trim()) return child;
  }
  return node;
}
function sizeAt(){var node=null;
  if(E.ed){var range=curRange();
    if(range){if(range.collapsed) node=fontBoundary(range.startContainer,range.startOffset);
      else{var nodes=textNodes(range,txtOf(E.ed)).filter(function(n){return n.nodeValue.replace(/[\s\u200b]/g,'');});
        node=nodes.find(function(n){return !n.parentElement.closest('.no');})||nodes[0];}}
  }else if(E.sel[0]&&isText(E.sel[0])){var text=txtOf(E.sel[0]);node=fontText(text,true,false)||fontText(text,false,false)||text;}
  if(!node) return null;if(node.nodeType===3) node=node.parentElement;
  return Math.round(parseFloat(getComputedStyle(node).fontSize));}
function syncSize(){var v=sizeAt();$('#rSize').textContent=(v||'—')+' ▾';}
function stepSize(dir){var c=sizeAt()||40,i,v=c;if(dir>0){for(i=0;i<SIZES.length;i++) if(SIZES[i]>c){v=SIZES[i];break;}}else{for(i=SIZES.length-1;i>=0;i--) if(SIZES[i]<c){v=SIZES[i];break;}}styleRun('font-size',v+'px');}
function spacingMenu(btn){
  var value=txtOf(E.ed||E.sel.find(isText)).style.getPropertyValue('--editor-spacing');
  openPop(btn,'<div class="pt">文本框行距</div><div class="pr">'+['',1,1.15,1.25,1.5,1.75,2,2.5,3].map(function(v){
    return '<button data-p="spacing" data-v="'+v+'" aria-pressed="'+(String(v)===value)+'">'+(v?v+' 倍':'默认')+'</button>';
  }).join('')+'</div>');
}
function setSpacing(value){
  E.sel.filter(isText).forEach(function(o){
    txtOf(o).style.setProperty('--editor-spacing',value);
  });
  commit();drawOv();
}
function align(v){var ok=eachTarget(function(r,root,whole){if(whole){root.style.textAlign=v;$$('[style*="text-align"]',root).forEach(function(x){x.style.removeProperty('text-align');});return;}
    var blocks=[];textNodes(r,root).forEach(function(n){var b=n.parentNode.closest('p,div,h1,h2,h3,li');if(!b||!root.contains(b)||b===root) b=root;if(blocks.indexOf(b)<0) blocks.push(b);});
    if(!blocks.length){var b=(r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentNode).closest('p,div,h1,h2,h3,li');blocks.push(b&&root.contains(b)?b:root);}
    blocks.forEach(function(b){b.style.textAlign=v;});});
  if(!ok) toast('请先选中文本框');else{commit();drawOv();}}
function chip(cls){if(!E.ed){toast('请先双击进入文本框，选中要加标签的文字');return;}var r=curRange();if(!r||r.collapsed){toast('请先选中文字');return;}
  var frag=r.extractContents();$$('.chip-inc,.chip-dec,.chip-self',frag).forEach(unwrap);
  var sp=document.createElement('span');sp.className=cls;sp.appendChild(frag);r.insertNode(sp);var nr=document.createRange();nr.selectNodeContents(sp);var s=window.getSelection();s.removeAllRanges();s.addRange(nr);commit();drawOv();}
function unwrap(e){var p=e.parentNode;while(e.firstChild) p.insertBefore(e.firstChild,e);p.removeChild(e);}
function unchip(){var ok=eachTarget(function(r,root){var hit=[];$$('.chip-inc,.chip-dec,.chip-self',root).forEach(function(c){if(r.intersectsNode(c)) hit.push(c);});
    var a=(r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentNode).closest('.chip-inc,.chip-dec,.chip-self');if(a&&root.contains(a)&&hit.indexOf(a)<0) hit.push(a);hit.forEach(unwrap);});
  if(ok){commit();drawOv();}}
function clearFmt(){var ok=eachTarget(function(r,root,whole){
    if(!whole){document.execCommand('removeFormat',false,null);r=curRange()||r;}
    $$('span,b,i,u,strong,em,font',root).forEach(function(e){if(!r.intersectsNode(e)) return;if(e.closest('.fm')||e.classList.contains('fr')||e.closest('.fr')&&e.parentNode.classList.contains('fr')) return;
      if(e.nodeName==='SPAN'&&e.className) {e.removeAttribute('style');return;}
      if(e.nodeName==='SPAN'||e.nodeName==='FONT'||(whole&&/^(B|I|U|STRONG|EM)$/.test(e.nodeName)&&!e.className)) unwrap(e);});
    if(whole){root.style.textAlign='';root.style.removeProperty('--editor-spacing');}});
  if(!ok) toast('请先选中文本框，或在文本框里选中文字');else{commit();drawOv();}}

/* ---------- 插入 ---------- */
function place(w,h){E.cascade=(E.cascade+1)%8;return {x:Math.round(960-w/2+E.cascade*24),y:Math.round(420-h/2+E.cascade*24)};}
function addObj(o){layerOf().appendChild(o);renderObj(o);return o;}
function insertText(){if(E.ed) stopText(true);var p=place(600,50),o=mkObj('text',p.x,p.y,600);txtOf(o).textContent='文本';addObj(o);startText(o,null,'all');}
function insertShape(kind){if(E.ed) stopText(true);var o;
  if(kind==='line'||kind==='arrow'){var p=place(360,0);o=mkObj(kind,0,0);o.dataset.x1=p.x;o.dataset.y1=p.y;o.dataset.x2=p.x+360;o.dataset.y2=p.y;o.dataset.stroke='var(--ink)';o.dataset.sw='4';}
  else{var q=place(320,180);o=mkObj(kind,q.x,q.y,320,kind==='ellipse'?200:180);o.dataset.stroke='var(--ink)';o.dataset.sw='3';o.dataset.fill='none';}
  addObj(o);setSel([o]);commit();}
function insertImageFile(file){if(!file||!/^image\//.test(file.type)) return;var fr=new FileReader();
  fr.onload=function(){var img=new Image();img.onload=function(){var w=img.naturalWidth,h=img.naturalHeight,src=fr.result;
      if(file.size>700*1024||w>1800){var k=Math.min(1,1600/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
        var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);src=c.toDataURL('image/jpeg',.88);}
      var s=Math.min(1,900/w,640/h),W=Math.round(w*s),H=Math.round(h*s),p=place(W,H),o=mkObj('img',p.x,p.y,W,H);
      o.innerHTML='<img alt="" draggable="false" src="'+src+'">';if(E.ed) stopText(true);addObj(o);setSel([o]);commit();};img.src=fr.result;};
  fr.readAsDataURL(file);}
$('#imgFile').addEventListener('change',function(){var f=this.files&&this.files[0];if(f) insertImageFile(f);this.value='';});
function removeObjs(list){if(!list.length) return;var ids={};
  list.forEach(function(o){ids[o.dataset.id]=1;$$('[data-id]',o).forEach(function(x){ids[x.dataset.id]=1;});if(o.parentNode) o.parentNode.removeChild(o);});
  slides[cur]._anim=removeAnimations(animOf(cur),function(a){return ids[a.id];});
  E.sel=E.sel.filter(function(o){return o.isConnected;});renderPane();}
function delSel(){if(E.part){deletePart();return;}if(!E.sel.length) return;removeObjs(E.sel.slice());setSel([]);commit();}
function copySel(){E.clip=E.sel.map(function(o){var c=o.cloneNode(true);c.classList.remove('editing','a-hide');c.removeAttribute('data-fx');return c.outerHTML;});E.clipMark='[课件对象 '+Date.now()+']';}
function pasteClip(){if(!E.clip||!E.clip.length) return;var box2=document.createElement('div'),added=[];
  E.clip.forEach(function(h){box2.innerHTML=h;var o=box2.firstElementChild;if(!o) return;
    o.dataset.id=newId();$$('[data-id]',o).forEach(function(x){x.dataset.id=newId();});
    if(isLine(o)){['x1','x2','y1','y2'].forEach(function(k){o.dataset[k]=(+o.dataset[k])+30;});}else{o.style.left=(parseFloat(o.style.left)+30)+'px';o.style.top=(parseFloat(o.style.top)+30)+'px';}
    addObj(o);added.push(o);});
  E.clip=added.map(function(o){return o.outerHTML;});setSel(added);commit();}
function dupSel(){if(!E.sel.length) return;copySel();pasteClip();}
function zSel(front){var L=layerOf();var a=objs().filter(function(o){return E.sel.indexOf(o)>=0;});
  if(front) a.forEach(function(o){L.appendChild(o);});else a.reverse().forEach(function(o){L.insertBefore(o,L.firstChild);});commit();drawOv();}
function nudge(dx,dy){grab().forEach(function(it){moveBy(it,dx,dy);});drawOv();commitSoon();}
function textBoxFromPlain(text){var p=place(700,60),o=mkObj('text',p.x,p.y,700);
  txtOf(o).innerHTML=text.split(/\r?\n/).map(function(l){return fxEsc(l)||'<br>';}).join('<br>');addObj(o);setSel([o]);commit();}

/* ---------- 形状格式 ---------- */
function shapeSet(key,val){var targets=E.sel.filter(function(o){return o.dataset.kind!=='img'&&o.dataset.kind!=='video'&&!(key==='fill'&&isLine(o));});
  if(!targets.length){toast(key==='fill'?'请先选中文本框或形状':'请先选中对象');return;}
  targets.forEach(function(o){if(key==='stroke'&&val!=='none'&&!o.dataset.sw) o.dataset.sw=isLine(o)?'4':'3';
    if(key==='sw'&&(!o.dataset.stroke||o.dataset.stroke==='none')) o.dataset.stroke='var(--ink)';
    if(key==='dash'&&(!o.dataset.stroke||o.dataset.stroke==='none')) o.dataset.stroke='var(--ink)';
    o.dataset[key]=val;renderObj(o);});commit();drawOv();}

/* ---------- 页面 ---------- */
function makeBlank(sid){var sl=document.createElement('section');sl.className='slide blank';sl.dataset.sid=sid||newSid();sl.setAttribute('data-title','新页面');
  var l=document.createElement('div');l.className='layer';sl.appendChild(l);sl._anim=[];sl._contentTpl=null;slidesBox.insertBefore(sl,ov);return sl;}
function addPage(){if(E.ed) stopText(true);commit();var sl=makeBlank();slides[cur].parentNode.insertBefore(sl,slides[cur].nextSibling);slides=$$('.slide',slidesBox);
  var i=slides.indexOf(sl);go(i,0);var o=mkObj('text',76,44,1700);txtOf(o).innerHTML='<h2 class="title">单击此处输入标题</h2>';addObj(o);E.base=snap();saveDraft();markDirty();setSel([o]);toast('已新建空白页');}
function dupPage(){if(E.ed) stopText(true);commit();var src=slides[cur],sl=document.createElement('section'),map={};
  applyPageAttributes(sl,pageAttributes(src));sl.dataset.sid=newSid();sl.setAttribute('data-title',src.getAttribute('data-title')||'');
  var l=document.createElement('div');l.className='layer';l.innerHTML=cleanHTML(layerOf(cur));sl.appendChild(l);
  var tpl=src._contentTpl?src._contentTpl.cloneNode(true):null;
  src.parentNode.insertBefore(sl,src.nextSibling);
  $$('[data-id]',l).concat(tpl?$$('[data-id]',tpl):[]).forEach(function(e){var n=newId();map[e.dataset.id]=n;e.dataset.id=n;});
  sl._anim=animOf(cur).map(function(a){return Object.assign({},a,{id:map[a.id]||a.id});});
  sl._contentTpl=tpl;if(tpl) sl.appendChild(tpl.cloneNode(true));
  slides=$$('.slide',slidesBox);mountContent(sl);var i=slides.indexOf(sl);objs(i).forEach(renderObj);
  go(i,0);E.base=snap();saveDraft();markDirty();toast('已复制本页，现在是第 '+(i+1)+' 页');}
function makeDup(x){var sl=makeBlank(x.sid),t=document.createElement('div');if(!x.blank) sl.classList.remove('blank');
  applyPageAttributes(sl,x.attrs);t.innerHTML=x.right;sl._contentTpl=t.firstElementChild;sl.appendChild(sl._contentTpl.cloneNode(true));mountContent(sl);return sl;}
function movePage(d){var j=cur+d;if(j<0||j>=slides.length) return;if(E.ed) stopText(true);commit();var a=slides[cur],b=slides[j];
  if(d<0) a.parentNode.insertBefore(a,b);else a.parentNode.insertBefore(b,a);slides=$$('.slide',slidesBox);cur=slides.indexOf(a);renderFooter();syncRibbon();markDirty();}
function delPage(){if(slides.length<=1){toast('至少要保留一页');return;}if(E.ed) stopText(true);commit();
  confirmBox('删除第 '+(cur+1)+' 页？','“'+(slides[cur].getAttribute('data-title')||'')+'”这一页及上面的全部内容都会删除，不能撤销。','删除本页',function(){
    var sl=slides[cur],sid=sl.dataset.sid;activities(cur).forEach(disposeActivity);sl.parentNode.removeChild(sl);slides=$$('.slide',slidesBox);
    E.hist=E.hist.filter(function(h){return h.sid!==sid;});E.fut=E.fut.filter(function(h){return h.sid!==sid;});
    cur=Math.min(cur,slides.length-1);slides[cur].classList.add('active');st=0;rememberReadingPosition();applyStep();drawInk();if(E.on) edEnterSlide();markDirty();});}

/* ---------- 动画窗格 ---------- */
function validSequence(list){
  var steps=clicks(list),entered=new Map();
  return list.every(function(a,i){
    if(a.kind==='exit') return entered.has(a.id)&&entered.get(a.id)<steps[i];
    entered.set(a.id,steps[i]);return true;
  });
}
function movedSequence(list,i,j){
  if(j<0||j>=list.length) return null;
  var next=list.slice();next.splice(j,0,next.splice(i,1)[0]);
  return validSequence(next)?next:null;
}
// If removing another object's click merged an entrance and exit, retain a click for the exit.
function removeAnimations(list,predicate){
  var next=list.filter(function(a){return !predicate(a);}),entered=new Map(),step=0;
  next.forEach(function(a){
    if(a.kind==='exit'&&a.with&&entered.get(a.id)===step) a.with=false;
    if(!a.with) step++;
    if(a.kind!=='exit') entered.set(a.id,step);
  });
  return next;
}
function renderPane(){if(!E.on) return;var list=animOf(cur),cs=clicks(list),h='';
  list.forEach(function(a,i){var nm=(a.kind==='exit'?'消失 · ':'出现 · ')+nameOf(a.id),num=cs[i]===0?'<span class="anum auto">自动</span>':(a.with&&i>0?'<span class="anum same" title="与上一项同时">'+cs[i]+'</span>':'<span class="anum">'+cs[i]+'</span>');
    h+='<div class="arow" data-i="'+i+'"><div class="a1" title="拖动调整动画顺序"><span class="grip" aria-hidden="true">⠿</span>'+num+'<span class="aname" title="'+escA(nm)+'">'+fxEsc(nm)+'</span></div><div class="a2">'+
      (a.kind==='exit'||a.id==='@tags'?'<span class="fl" style="color:var(--ink2);font-size:18px">—</span>':'<select class="fl" data-f="fx">'+FX_NAME.map(function(f){return '<option value="'+f[0]+'"'+(f[0]===(a.fx||'fade')?' selected':'')+'>'+f[1]+'</option>';}).join('')+'</select>')+
      '<select data-f="with"><option value="0"'+(a.with?'':' selected')+'>单击时</option><option value="1"'+(a.with?' selected':'')+'>与上一项同时</option></select>'+
      '<button data-a="up" '+(movedSequence(list,i,i-1)?'':'disabled')+' title="上移">▲</button><button data-a="down" '+(movedSequence(list,i,i+1)?'':'disabled')+' title="下移">▼</button><button data-a="del" class="adel" title="删除这条动画（对象保留）">✕</button></div></div>';});
  $('#alist').innerHTML=h||'<div class="aempty">本页还没有动画，所有内容一开始就显示。<br><br>选中一个或多个对象，再点上方“+动画”。</div>';
  markPane();drawOv();}
function markPane(){if(!E.on) return;var ids=E.part?[E.part.dataset.id]:E.sel.map(function(o){return o.dataset.id;}),list=animOf(cur);
  $$('#alist .arow').forEach(function(r){var a=list[+r.getAttribute('data-i')];r.classList.toggle('sel',!!a&&ids.indexOf(a.id)>=0);});
  var b=$('.apbtns [data-a="add"]',apane);if(b) b.disabled=!E.part&&!E.sel.length;}
function addAnim(){
  var ids=E.part?[ensurePartId(E.part)]:objs().filter(function(o){return E.sel.includes(o);}).map(function(o){return o.dataset.id;});
  if(!ids.length){toast('请先选中要加动画的对象');return;}
  var list=animOf(cur),n=0;
  ids.forEach(function(id){
    var existing=list.filter(function(a){return a.id===id;});
    if(existing.length>=2||existing.some(function(a){return a.out!=null;})) return;
    list.push(existing.length?{id:id,kind:'exit',with:n>0}:{id:id,fx:'fade',with:n>0});n++;
  });
  if(!n){toast('所选对象已有出现和消失动画');return;}
  commit();applyStep();renderPane();
  if(!E.pane){E.pane=true;edLayout();}
  $('#alist').lastElementChild.scrollIntoView({block:'nearest'});
  toast('已添加动画：放映时第 '+maxStep(cur)+' 次单击触发');
}
function moveAnimation(i,j){
  if(i===j) return;
  var next=movedSequence(animOf(cur),i,j);
  if(!next){toast('消失步骤必须晚于出现步骤');return;}
  slides[cur]._anim=next;commit();applyStep();renderPane();
  $('#alist').children[j].scrollIntoView({block:'nearest'});
}
$('#alist').addEventListener('pointerdown',function(e){
  var row=e.target.closest('.arow');
  if(!row||e.button!==0||!e.isPrimary||e.target.closest('button,select')) return;
  var list=this,rows=$$('.arow',list),from=+row.dataset.i,to=from,frame=0,y=e.clientY;
  function clearTarget(){rows[to].classList.remove('drop-before','drop-after','invalid');}
  function locate(){
    var bounds=list.getBoundingClientRect(),edge=38*S;
    var delta=y<bounds.top+edge?-10:y>bounds.bottom-edge?10:0;
    if(delta) list.scrollTop+=delta;
    var target=rows.findIndex(function(r){return y<r.getBoundingClientRect().bottom;});
    if(target<0) target=rows.length-1;
    if(target!==to){
      clearTarget();to=target;
      if(to!==from){
        rows[to].classList.add(to<from?'drop-before':'drop-after');
        rows[to].classList.toggle('invalid',!movedSequence(animOf(cur),from,to));
      }
    }
    if(delta&&row.isConnected) frame=requestAnimationFrame(locate);
  }
  drag(e,function(ev){
    if(!row.isConnected||!E.on) return;
    y=ev.clientY;
    if(!row.classList.contains('dragging')){
      if(Math.abs(y-e.clientY)<5) return;
      row.classList.add('dragging');row.setPointerCapture(e.pointerId);
    }
    cancelAnimationFrame(frame);locate();
  },function(ev){
    cancelAnimationFrame(frame);clearTarget();row.classList.remove('dragging');
    if(ev.type==='pointerup'&&row.isConnected&&E.on&&E.pane) moveAnimation(from,to);
  });
});
apane.addEventListener('mousedown',function(e){if(!e.target.closest('select')) e.preventDefault();});
apane.addEventListener('click',function(e){var b=e.target.closest('button');var row=e.target.closest('.arow'),list=animOf(cur);
  if(b&&b.dataset.a==='close'){E.pane=false;edLayout();return;}
  if(b&&b.dataset.a==='add'){addAnim();return;}
  if(b&&b.dataset.a==='play'){exitEdit();go(cur,0);return;}
  if(!row) return;var i=+row.getAttribute('data-i');
  if(b){
    var item=list[i];
    if(b.dataset.a==='del'){
      function remove(){slides[cur]._anim=removeAnimations(list,function(a){return a===item||(item.kind!=='exit'&&a.id===item.id&&a.kind==='exit');});
        commit();applyStep();renderPane();}
      if(item.kind!=='exit'&&list.some(function(a){return a.id===item.id&&a.kind==='exit';}))
        confirmBox('删除出现动画？','将同时删除该对象配对的消失动画。','删除两行动画',remove);
      else remove();
    }else if(b.dataset.a==='up'||b.dataset.a==='down'){
      moveAnimation(i,i+(b.dataset.a==='up'?-1:1));
    }
    return;
  }
  if(e.target.closest('select')) return;
  var a=list[i];if(!a||a.id==='@tags') return;var el=byId(slides[cur],a.id);if(!el) return;
  var part=partOf(el);if(part) selectPart(part);
  else if(el.classList.contains('obj')&&layerOf().contains(el)){if(E.ed) stopText(true);setSel([el]);}else{setSel([]);flash(el);}});
apane.addEventListener('change',function(e){var s=e.target.closest('select'),row=e.target.closest('.arow');if(!s||!row) return;var a=animOf(cur)[+row.getAttribute('data-i')];if(!a) return;
  if(s.dataset.f==='fx') a.fx=s.value;else{
    var previous=a.with;a.with=s.value==='1';
    if(!validSequence(animOf(cur))){a.with=previous;renderPane();toast('消失步骤必须晚于出现步骤');return;}
  }commit();applyStep();renderPane();});

/* ---------- 功能区 ---------- */
var RIBBON_COLORS=[TXT_COLORS.find(function(c){return c[0]==='var(--ink)';})||['var(--ink)','黑（正文）'],
  TXT_COLORS.find(function(c){return c[1]==='红';})||['#c0262d','红']];
var EXTRA_TEXT_COLORS=TXT_COLORS.filter(function(c){return !RIBBON_COLORS.some(function(primary){return primary[0]===c[0];});});
if(!EXTRA_TEXT_COLORS.some(function(c){return c[1]==='紫';})) EXTRA_TEXT_COLORS.push(['#6b4fbb','紫']);
// White is a literal text color, independent of the current paper/theme color.
if(!EXTRA_TEXT_COLORS.some(function(c){return /^(?:#fff(?:fff)?|white)$/i.test(c[0]);})) EXTRA_TEXT_COLORS.push(['#ffffff','白']);
(function(){var h='<span class="rl">颜色</span>';RIBBON_COLORS.forEach(function(c){h+='<button class="sw2" data-c="color" data-v="'+escA(c[0])+'" data-need="text" title="'+escA(c[1])+'" style="background:'+escA(c[0])+'"></button>';});
  if(EXTRA_TEXT_COLORS.length) h+='<button data-c="colorMenu" data-need="text" title="更多文字颜色" aria-label="展开更多文字颜色"><span aria-hidden="true">▾</span></button>';
  $('#rColors').innerHTML=h;})();
var ribbonTip=$('#rTip'),ribbonTipButton=null;
function hideRibbonTip(){ribbonTip.hidden=true;ribbonTipButton=null;}
function showRibbonTip(button){
  if(!button||!E.on) return;var label=button.getAttribute('data-tip');if(!label) return;
  ribbonTipButton=button;ribbonTip.textContent=label;ribbonTip.hidden=false;
  var rect=button.getBoundingClientRect(),bounds=stage.getBoundingClientRect();
  var x=(rect.left-bounds.left)/S+(rect.width/S-ribbonTip.offsetWidth)/2,y=(rect.bottom-bounds.top)/S+8;
  ribbonTip.style.left=Math.max(8,Math.min(x,1920-ribbonTip.offsetWidth-8))+'px';
  ribbonTip.style.top=Math.max(8,Math.min(y,1080-ribbonTip.offsetHeight-8))+'px';
}
ribbon.addEventListener('pointerover',function(event){showRibbonTip(event.target.closest('button[data-tip]'));});
ribbon.addEventListener('pointerout',function(event){
  if(ribbonTipButton&&!ribbonTipButton.contains(event.relatedTarget)&&document.activeElement!==ribbonTipButton) hideRibbonTip();
});
ribbon.addEventListener('focusin',function(event){showRibbonTip(event.target.closest('button[data-tip]'));});
ribbon.addEventListener('focusout',hideRibbonTip);
ribbon.addEventListener('click',hideRibbonTip,true);
document.addEventListener('pointerdown',function(event){if(!event.target.closest('#ribbon')) hideRibbonTip();});
window.addEventListener('resize',hideRibbonTip);
window.addEventListener('keydown',function(event){if(event.key==='Escape') hideRibbonTip();});
function syncRibbon(){if(!E.on) return;var hasSel=E.sel.length>0,txt=!!E.ed||E.sel.some(isText),shp=E.sel.some(function(o){return o.dataset.kind!=='img'&&o.dataset.kind!=='video'&&!isLine(o);}),ln=E.sel.some(function(o){return o.dataset.kind!=='img'&&o.dataset.kind!=='video';});
  $$('[data-need]',ribbon).forEach(function(b){var n=b.getAttribute('data-need');b.disabled=n==='sel'?!(hasSel||E.part&&(b.dataset.c==='del'||b.dataset.c==='anim')):n==='text'?!txt:n==='shape'?!shp:!ln;});
  $('[data-c="undo"]',ribbon).disabled=!E.hist.length&&same(E.base,snap());$('[data-c="redo"]',ribbon).disabled=!E.fut.length;
  $('#rPg').textContent=(cur+1)+' / '+slides.length;$('[data-c="pgPrev"]',ribbon).disabled=cur===0;$('[data-c="pgNext"]',ribbon).disabled=cur===slides.length-1;
  if(document.activeElement!==$('#rTitle')) $('#rTitle').value=slides[cur].getAttribute('data-title')||'';
  $('[data-c="tableMenu"]',ribbon).textContent=selectedTable()?'表格尺寸 ▾':'表格 ▾';
  if(txt) syncSize();else $('#rSize').textContent='— ▾';}
ribbon.addEventListener('mousedown',function(e){if(e.target.id!=='rTitle') e.preventDefault();});
pop.addEventListener('mousedown',function(e){if(!e.target.closest('form')) e.preventDefault();});
cm.addEventListener('mousedown',function(e){e.preventDefault();});
$('#rTitle').addEventListener('change',function(){slides[cur].setAttribute('data-title',this.value.trim()||'未命名');commit();renderFooter();});
$('#rTitle').addEventListener('keydown',function(e){if(e.key==='Enter'){this.blur();}});
ribbon.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.disabled) return;run(b.getAttribute('data-c'),b.getAttribute('data-v'),b);});
function run(c,v,btn){
  switch(c){
    case 'pgPrev':go(cur-1,0);break;case 'pgNext':go(cur+1,0);break;
    case 'pageMenu':openPop(btn,'<button class="wide" data-p="addPage">＋ 在后面新建空白页</button><button class="wide" data-p="dupPage">⧉ 复制本页到下一页</button><button class="wide" data-p="pgUp">本页前移</button><button class="wide" data-p="pgDown">本页后移</button><button class="wide" data-p="delPage" style="color:var(--inc)">删除本页…</button>');break;
    case 'text':insertText();break;
    case 'tableMenu':tableMenu(btn);break;
    case 'shapeMenu':openPop(btn,'<div class="pr">'+['rect','round','ellipse','line','arrow'].map(function(k){return '<button data-p="shape" data-v="'+k+'">'+KIND_NAME[k]+'</button>';}).join('')+'</div>');break;
    case 'video':openVideoDialog(null);break;
    case 'image':if(E.ed) stopText(true);$('#imgFile').click();break;
    case 'formula':openFx(null);break;
    case 'front':zSel(true);break;case 'back':zSel(false);break;case 'dup':dupSel();break;case 'del':delSel();break;
    case 'undo':edUndo();break;case 'redo':edRedo();break;
    case 'pane':E.pane=!E.pane;edLayout();if(E.pane) renderPane();break;
    case 'play':exitEdit();go(cur,0);break;
    case 'save':saveFile();break;case 'exit':exitEdit();break;
    case 'fsDn':stepSize(-1);break;case 'fsUp':stepSize(1);break;
    case 'sizeMenu':openPop(btn,'<div class="pt">字号（像素）</div><div class="pr">'+SIZES.map(function(s){return '<button data-p="size" data-v="'+s+'">'+s+'</button>';}).join('')+'</div>');break;
    case 'bold':execRun('bold');break;case 'italic':execRun('italic');break;case 'underline':execRun('underline');break;
    case 'sup':execRun('superscript');break;case 'sub':execRun('subscript');break;
    case 'color':styleRun('color',v);break;
    case 'colorMenu':openPop(btn,'<div class="pt">更多文字颜色</div><div class="pr">'+EXTRA_TEXT_COLORS.map(function(c){return '<button class="sw3" data-p="color" data-v="'+escA(c[0])+'" title="'+escA(c[1])+'" style="background:'+escA(c[0])+'"></button>';}).join('')+'</div>');break;
    case 'hlMenu':openPop(btn,'<div class="pt">文字底色</div><div class="pr"><button data-p="hl" data-v="transparent">无</button>'+FILLS.slice(2,8).map(function(f){return '<button class="sw3" data-p="hl" data-v="'+f[0]+'" title="'+f[1]+'" style="background:'+f[0]+'"></button>';}).join('')+
      '</div><div class="pt">标签（圆角色块，需先选中文字）</div><div class="pr"><button data-p="chip" data-v="chip-inc"><span class="chip-inc">红标签</span></button><button data-p="chip" data-v="chip-dec"><span class="chip-dec">蓝标签</span></button><button data-p="chip" data-v="chip-self"><span class="chip-self">紫标签</span></button><button data-p="unchip">去掉标签</button></div>');break;
    case 'spacingMenu':spacingMenu(btn);break;
    case 'alL':align('left');break;case 'alC':align('center');break;case 'alR':align('right');break;
    case 'clear':clearFmt();break;
    case 'fillMenu':openPop(btn,'<div class="pt">填充颜色</div><div class="pr"><button data-p="fill" data-v="none">无填充</button>'+FILLS.map(function(f){return '<button class="sw3" data-p="fill" data-v="'+f[0]+'" title="'+f[1]+'" style="background:'+f[0]+'"></button>';}).join('')+'</div>');break;
    case 'lineMenu':openPop(btn,'<div class="pt">边框 / 线条颜色</div><div class="pr"><button data-p="stroke" data-v="none">无边框</button>'+TXT_COLORS.map(function(f){return '<button class="sw3" data-p="stroke" data-v="'+f[0]+'" title="'+f[1]+'" style="background:'+f[0]+'"></button>';}).join('')+
      '</div><div class="pt">粗细</div><div class="pr">'+[1,2,3,4,6,8].map(function(w){return '<button data-p="sw" data-v="'+w+'">'+w+'</button>';}).join('')+'</div><div class="pt">线型</div><div class="pr"><button data-p="dash" data-v="0">实线</button><button data-p="dash" data-v="1">虚线</button></div>');break;
    case 'anim':addAnim();break;
  }
}
function openPop(btn,html){if(pop.classList.contains('open')&&pop._btn===btn){closePop();return;}pop.innerHTML=html;pop._btn=btn;pop.classList.add('open');
  var r=btn.getBoundingClientRect(),s=stage.getBoundingClientRect(),x=(r.left-s.left)/S,y=(r.bottom-s.top)/S+6;pop.style.left=Math.min(x,1920-pop.offsetWidth-10)+'px';pop.style.top=y+'px';}
function closePop(){pop.classList.remove('open');pop._btn=null;}
pop.addEventListener('click',function(e){var b=e.target.closest('button[data-p]');if(!b||b.disabled) return;var p=b.getAttribute('data-p'),v=b.getAttribute('data-v');closePop();
  switch(p){case 'table':var size=v.split('x');insertTable(+size[0],+size[1]);break;case 'addPage':addPage();break;case 'dupPage':dupPage();break;case 'pgUp':movePage(-1);break;case 'pgDown':movePage(1);break;case 'delPage':delPage();break;
    case 'spacing':setSpacing(v);break;
    case 'color':styleRun('color',v);break;case 'shape':insertShape(v);break;case 'size':styleRun('font-size',v+'px');break;case 'hl':styleRun('background-color',v);break;
    case 'chip':chip(v);break;case 'unchip':unchip();break;
    case 'fill':shapeSet('fill',v);break;case 'stroke':shapeSet('stroke',v);break;case 'sw':shapeSet('sw',v);break;case 'dash':shapeSet('dash',v);break;}});
document.addEventListener('pointerdown',function(e){if(!e.target.closest) return;if(!e.target.closest('#pop')&&!(pop._btn&&pop._btn.contains(e.target))) closePop();if(!e.target.closest('#cmenu')) hideMenu();},true);

/* ---------- 右键菜单 ---------- */
function hideMenu(){cm.classList.remove('open');}
function showMenu(e,o){var items=E.part?[['anim','添加动画'],['-'],['del','删除交互对象']]:o?(isText(o)?[['edit','编辑文字']]:[]).concat([['copy','复制'],['cut','剪切'],['paste','粘贴'],['del','删除'],['-'],['front','置于顶层'],['back','置于底层'],['-'],['anim','添加动画']])
    :[['paste','粘贴'],['text','插入文本框'],['all','全选']];
  cm.innerHTML=items.map(function(it){return it[0]==='-'?'<div class="sep"></div>':'<button data-a="'+it[0]+'">'+it[1]+'</button>';}).join('');
  var r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/S,y=(e.clientY-r.top)/S;cm.classList.add('open');
  cm.style.left=Math.min(x,1920-280)+'px';cm.style.top=Math.max(10,Math.min(y,1080-cm.offsetHeight-10))+'px';}
cm.addEventListener('click',function(e){var b=e.target.closest('button');if(!b) return;var a=b.getAttribute('data-a');hideMenu();
  if(a==='edit'&&E.sel[0]) startText(E.sel[0],null,'end');else if(a==='copy') copySel();else if(a==='cut'){copySel();delSel();}else if(a==='paste') pasteClip();
  else if(a==='del') delSel();else if(a==='front') zSel(true);else if(a==='back') zSel(false);else if(a==='anim') addAnim();else if(a==='text') insertText();else if(a==='all') setSel(objs());});
document.addEventListener('contextmenu',function(e){
  if(E.on&&E.ed&&E.ed.contains(e.target)) return;
  if(E.on&&e.target.closest('[data-course-embedded]')){
    e.preventDefault();selectPart(partOf(e.target));if(E.part) showMenu(e);return;
  }
  if(e.target.closest&&e.target.closest('input,#rTitle')) return;
  e.preventDefault();if(!E.on) return;
  var o=e.target.closest&&e.target.closest('.obj');if(o&&!layerOf().contains(o)) o=null;
  if(!e.target.closest||!e.target.closest('#slides')) return;
  if(E.ed) stopText(true);if(E.part) setSel([]);if(o&&E.sel.indexOf(o)<0) setSel([o]);showMenu(e,o);});

/* ---------- 剪贴板 ---------- */
function inField(t){return t&&t.closest&&t.closest('input,textarea,select,#fx');}
document.addEventListener('copy',function(e){if(!E.on||E.ed||!E.sel.length||inField(e.target)) return;copySel();e.preventDefault();e.clipboardData.setData('text/plain',E.clipMark);});
document.addEventListener('cut',function(e){if(!E.on||E.ed||!E.sel.length||inField(e.target)) return;copySel();e.preventDefault();e.clipboardData.setData('text/plain',E.clipMark);delSel();});
document.addEventListener('paste',function(e){if(!E.on||inField(e.target)) return;var dt=e.clipboardData;if(!dt) return;
  var file=null;for(var i=0;i<(dt.items||[]).length;i++){var it=dt.items[i];if(it.kind==='file'&&/^image\//.test(it.type)){file=it.getAsFile();break;}}
  var text=dt.getData('text/plain');e.preventDefault();
  if(file){insertImageFile(file);return;}
  if(E.ed){if(text) document.execCommand('insertText',false,text);return;}
  if(text&&text===E.clipMark){pasteClip();return;}
  if(text&&text.trim()){textBoxFromPlain(text);return;}
  pasteClip();});

