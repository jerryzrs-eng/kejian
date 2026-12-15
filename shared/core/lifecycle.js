/* ================= 提示与确认框 ================= */
var toastT=0;
function toast(t){var el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){el.classList.remove('show');},3600);}
var modalOk=null;
function modalOpen(){return $('#modal').classList.contains('open');}
function confirmBox(title,text,okLabel,ok){$('#mTitle').textContent=title;$('#mText').textContent=text;$('#mOk').textContent=okLabel||'确定';modalOk=ok;$('#modal').classList.add('open');}
$('#mCancel').addEventListener('click',function(){$('#modal').classList.remove('open');modalOk=null;});
$('#mOk').addEventListener('click',function(){$('#modal').classList.remove('open');var f=modalOk;modalOk=null;if(f) f();});
$('#tSave').addEventListener('click',function(){closeTray();saveFile();});
$('#tEdit').addEventListener('click',function(){closeTray();enterEdit();});
$('#bEdit').addEventListener('click',enterEdit);

/* ================= 动画循环 ================= */
var lastT=0;
function loop(t){var dt=lastT?Math.min(0.05,(t-lastT)/1000):0;lastT=t;
  if(courseControls()&&!E.on) activities(cur).forEach(function(a){if(a.tick) a.tick(dt);});
  requestAnimationFrame(loop);}

/* ================= 键盘 ================= */
function edKey(e){var k=e.key,mod=e.ctrlKey||e.metaKey;
  if(inField(e.target)) return;
  if(mod&&(k==='z'||k==='Z')&&!e.shiftKey){e.preventDefault();edUndo();return;}
  if(mod&&(k==='y'||k==='Y'||((k==='z'||k==='Z')&&e.shiftKey))){e.preventDefault();edRedo();return;}
  if(E.ed){
    if(k==='Escape'){e.preventDefault();stopText(true);return;}
    if(mod&&(k==='b'||k==='B'||k==='i'||k==='I'||k==='u'||k==='U')){e.preventDefault();execRun(k.toLowerCase()==='b'?'bold':k.toLowerCase()==='i'?'italic':'underline');}
    return;}
  if(mod&&(k==='d'||k==='D')){e.preventDefault();dupSel();return;}
  if(mod&&(k==='a'||k==='A')){e.preventDefault();setSel(objs());return;}
  if(mod) return;
  if(k==='Delete'||k==='Backspace'){if(E.part||E.sel.length){e.preventDefault();delSel();}return;}
  if(/^Arrow/.test(k)&&E.sel.length){e.preventDefault();var d=e.shiftKey?10:1;nudge(k==='ArrowLeft'?-d:k==='ArrowRight'?d:0,k==='ArrowUp'?-d:k==='ArrowDown'?d:0);return;}
  if((k==='Enter'||k==='F2')&&E.sel.length===1&&isText(E.sel[0])){e.preventDefault();startText(E.sel[0],null,'end');return;}
  if(k==='PageDown'){e.preventDefault();go(cur+1,0);return;}
  if(k==='PageUp'){e.preventDefault();go(cur-1,0);return;}
  if(k==='Escape'){e.preventDefault();if(E.part||E.sel.length) setSel([]);return;}
}
window.addEventListener('keydown',function(e){
  var k=e.key;
  // F11 使用网页 Fullscreen API；在编辑框和弹窗中也可切换，长按不会来回切换。
  if(k==='F11'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat) toggleFull();return;}
  // Tab 聚焦的按钮用原生 Enter / Space 激活，鼠标点击仍 blur，以兼容翻页笔。
  var keyButton=e.target.closest?e.target.closest('button'):null;
  if(keyButton&&(k==='Enter'||k===' '||k==='Spacebar')){
    if(presentation.black){black(false);e.preventDefault();e.stopPropagation();return;}
    if((!modalOpen()||keyButton.closest('#modal'))&&(!fxOpen()||keyButton.closest('#fx'))) return;
    e.preventDefault();e.stopPropagation();return;
  }
  if(modalOpen()){if(k==='Escape'){$('#mCancel').click();e.preventDefault();}else if(k==='Enter'){$('#mOk').click();e.preventDefault();}else if(k!=='Tab'){e.preventDefault();}e.stopPropagation();return;}
  if(fxOpen()){if(k==='Escape'){$('#fxCancel').click();e.preventDefault();}else if(k==='Enter'){fxCommit();e.preventDefault();}return;}
  if(k==='Escape'&&(pop.classList.contains('open')||cm.classList.contains('open'))){closePop();hideMenu();e.preventDefault();return;}
  if((e.ctrlKey||e.metaKey)&&(k==='s'||k==='S')){e.preventDefault();saveFile();return;}
  if(E.on){edKey(e);return;}
  if(presentation.black){black(false);e.preventDefault();return;}
  if(inField(e.target)||e.target.isContentEditable||(e.target.closest&&e.target.closest('[data-course-keyboard=local]'))) return;
  if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='Z')){inkUndo();e.preventDefault();return;}
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  switch(k){
    case 'PageDown':case 'ArrowDown':case 'ArrowRight':case ' ':case 'Spacebar':case 'N':case 'n': next();break;
    case 'PageUp':case 'ArrowUp':case 'ArrowLeft':case 'Backspace': prev();break;
    case 'Home': go(0,0);break;
    case 'End': go(slides.length-1,'end');break;
    case 'F5':case 'f':case 'F': if(!e.repeat) toggleFull();break;
    case 'b':case 'B':case '.': black(true);break;
    case 'p':case 'P': setPen(!pen.on);break;
    case 'e':case 'E': if(!pen.on) setPen(true); setEraser(!pen.eraser);break;
    case 'h':case 'H': setBar($('#bar').classList.contains('hidden'));break;
    case 'Escape': closeTray();closeToc();closeThumbs();if(pen.on) setPen(false);if(spotOn) setSpot(false);break;
    default: return;
  }
  e.preventDefault();e.stopPropagation();
},true);

/* ================= 启动 ================= */
$$('.chip').forEach(function(c){if(c.querySelector('.fr,.sq')) c.classList.add('cb');}); /* chipfix */
chapter=(config.createChapter||function(){return {};})(Object.assign({$:$,$$:$$,go:go,indexOf:idxOf,addTool:addTool},Courseware.graphics||{}));
prepareContent();
slides.forEach(mountContent);
migrate();
$$('.obj[data-id]').forEach(function(o){var m=/^o([0-9a-z]+)$/.exec(o.dataset.id);if(m) idc=Math.max(idc,parseInt(m[1],36));});
var restoredReadingPage=restoreReadingPosition();
restoreInk();
applyTheme();
slides[cur].classList.add('active');
window.addEventListener('resize',fit);
window.addEventListener('resize',function(){if(E.on) drawOv();});
if(window.matchMedia){var mq=window.matchMedia('(prefers-color-scheme: dark)');if(mq.addEventListener) mq.addEventListener('change',applyTheme);}
fit();applyStep();requestAnimationFrame(loop);
syncFullUI();syncPresentation();
$$('button',stage).forEach(syncButtonState);
checkDraft();
if(restoredReadingPage!==null&&slides[cur]===restoredReadingPage) showReadingResume();
