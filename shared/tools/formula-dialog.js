/* ================= 公式：对话框 ================= */
var fxRange=null,fxTarget=null,fxBlock=false,fxObj=null;
var FX_TPL=[['分式 /','{|}/{}'],['下标 _','_{|}'],['上标 ^','^{|}'],['根号 √','√{|}'],['括号 ( )','(|)'],['正体 " "','"|"']];
var FX_GREEK='α β γ δ ε θ λ μ ρ σ τ φ ω Δ Φ Ω'.split(' ');
var FX_SYM='↑ ↓ → ⇒ ⇔ ≠ ≥ ≤ ≡ ≈ ± × · ∝ ′ °'.split(' ');
function fxPalette(){
  function row(label,items,isTpl){return '<div class="fxrow"><span class="tl">'+label+'</span>'+items.map(function(it){
    return isTpl?'<button data-t="'+fxEsc(it[1])+'">'+fxEsc(it[0])+'</button>':'<button data-t="'+it+'|">'+it+'</button>';}).join('')+'</div>';}
  $('#fxPal').innerHTML=row('结构',FX_TPL,true)+row('希腊',FX_GREEK)+row('符号',FX_SYM);
  $$('#fxPal button').forEach(function(b){
    b.addEventListener('mousedown',function(e){e.preventDefault();});
    b.addEventListener('click',function(){fxInsertTpl(b.getAttribute('data-t'));});});
}
function fxInsertTpl(t){var inp=$('#fxIn'),a=inp.selectionStart||0,b=inp.selectionEnd||0,v=inp.value,sel=v.slice(a,b);
  var parts=t.split('|'),ins;
  if(sel&&parts[0].charAt(parts[0].length-1)==='{'&&t.indexOf('/')>0){ins=parts[0]+sel+'}/{';var pos=a+ins.length;inp.value=v.slice(0,a)+ins+'}'+v.slice(b);inp.setSelectionRange(pos,pos);}
  else{ins=parts[0]+sel;var after=parts[1]||'';inp.value=v.slice(0,a)+ins+after+v.slice(b);var c=a+ins.length;inp.setSelectionRange(c,c);}
  inp.focus();fxPreview();}
function fxOpen(){return $('#fx').classList.contains('open');}
function fxPreview(){var v=$('#fxIn').value;$('#fxPv').innerHTML=v.trim()?'<span class="fm">'+fxHTML(v,true)+'</span>':'<span class="fxempty">在上方输入公式，这里实时显示效果</span>';}
function fxSetBlock(on){fxBlock=on;$('#fxBlock').classList.toggle('on',on);}
function openFx(target){
  if(!E.on) return;hideMenu();closePop();fxTarget=target||null;fxRange=null;fxObj=E.ed||null;
  if(fxObj&&!fxTarget){var r=curRange();if(r) fxRange=r.cloneRange();}
  $('#fxIn').value=fxTarget?(fxTarget.getAttribute('data-src')||''):'';
  fxSetBlock(fxTarget?fxTarget.classList.contains('eq'):false);
  $('#fxTitle').textContent=fxTarget?'修改公式':(fxObj?'插入公式（到光标处）':'插入公式（新建文本框）');$('#fxOk').textContent=fxTarget?'更新':'插入';
  $('#fx').classList.add('open');fxPreview();var i=$('#fxIn');i.focus();i.setSelectionRange(i.value.length,i.value.length);
}
function closeFx(){$('#fx').classList.remove('open');$('#fxIn').blur();}
function fxInsertRange(root){
  var ok=fxRange&&root.contains(fxRange.commonAncestorContainer),r=ok?fxRange.cloneRange():document.createRange();
  if(!ok){r.selectNodeContents(root);r.collapse(false);}
  var el=r.commonAncestorContainer;if(el.nodeType!==1) el=el.parentElement;
  var math=el.closest('.fm,.fr,.sq');
  if(r.collapsed&&math===r.startContainer){if(r.startOffset===0) r.setStartBefore(math);else if(r.startOffset===math.childNodes.length) r.setStartAfter(math);r.collapse(true);}
  if(!r.collapsed&&math&&root.contains(math)){var before=document.createRange(),after=document.createRange();
    before.selectNodeContents(math);before.setEnd(r.startContainer,r.startOffset);after.selectNodeContents(math);after.setStart(r.endContainer,r.endOffset);
    if(!before.toString()&&!after.toString()) r.selectNode(math);}
  return r;
}
function fxCommit(){
  var src=$('#fxIn').value.trim(),tgt=fxTarget,o=fxObj;closeFx();fxTarget=null;fxObj=null;
  if(!src||!E.on) return;
  var html='<span class="fm'+(fxBlock?' eq':'')+'" contenteditable="false" data-src="'+fxEsc(src)+'">'+fxHTML(src,false)+'</span>';
  var tmp=document.createElement('div');tmp.innerHTML=html;var nw=tmp.firstChild;
  if(tgt&&tgt.parentNode){['style','data-font-style','data-script'].forEach(function(k){if(tgt.hasAttribute(k)) nw.setAttribute(k,tgt.getAttribute(k));});
    tgt.parentNode.replaceChild(nw,tgt);if(E.ed) txtOf(E.ed).focus({preventScroll:true});commit();drawOv();return;}
  if(!o||!o.isConnected){if(E.ed) stopText(true);var p=place(600,60);o=mkObj('text',p.x,p.y,600);txtOf(o).appendChild(nw);addObj(o);setSel([o]);commit();return;}
  if(E.ed!==o) startText(o,null,'end');
  var t=txtOf(o),range=fxInsertRange(t);range.deleteContents();range.insertNode(nw);
  var caret=document.createTextNode(fxBlock?'':'​');nw.parentNode.insertBefore(caret,nw.nextSibling);
  t.focus({preventScroll:true});var sel=window.getSelection(),r2=document.createRange();r2.setStart(caret,caret.length);r2.collapse(true);sel.removeAllRanges();sel.addRange(r2);
  commit();drawOv();
}
fxPalette();
$('#fxIn').addEventListener('input',fxPreview);
$('#fxBlock').addEventListener('click',function(){fxSetBlock(!fxBlock);});
$('#fxCancel').addEventListener('click',function(){closeFx();fxTarget=null;if(E.ed) txtOf(E.ed).focus({preventScroll:true});});
$('#fxOk').addEventListener('click',fxCommit);

