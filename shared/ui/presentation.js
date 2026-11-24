/* ================= 工具栏 ================= */
function closeTray(){$('#tray').classList.remove('open');$('#bMore').classList.remove('on');}
function closeThumbs(){var t=$('#thumbs');if(!t.classList.contains('open')) return;t.classList.remove('open');t.innerHTML='';$('#bThumbs').classList.remove('on');}
function openThumbs(){if(!courseControls()||E.on) return;closeTray();closeToc();var t=$('#thumbs');t.innerHTML='';
  slides.forEach(function(sl,i){var d=document.createElement('div'),b=document.createElement('button'),c=sl.cloneNode(true);d.className='ti';b.setAttribute('data-i',i);b.title=sl.getAttribute('data-title')||'';if(i===cur){b.className='cur';d.className='ti cur';}
    c.classList.remove('active');c.removeAttribute('data-sid');
    $$('.a-hide',c).forEach(function(e){e.classList.remove('a-hide');});$$('.pdrawer',c).forEach(function(e){e.classList.remove('open');});
    d.innerHTML='<span class="tn">'+(i+1)+'</span><span class="tv"></span>';d.lastChild.appendChild(c);d.appendChild(b);t.appendChild(d);});
  t.classList.add('open');$('#bThumbs').classList.add('on');
  var k=t.children[cur];if(k) t.scrollTop=k.offsetTop-(t.clientHeight-k.offsetHeight)/2;}
$('#bThumbs').addEventListener('click',function(){if($('#thumbs').classList.contains('open')) closeThumbs();else openThumbs();});
$('#thumbs').addEventListener('click',function(e){var b=e.target.closest('button');if(!b) return;var i=+b.getAttribute('data-i');closeThumbs();go(i,0);});
function closeToc(){$('#toc').classList.remove('open');}
var fullPending=false;
function fullElement(){return document.fullscreenElement||document.webkitFullscreenElement;}
function syncFullUI(){var on=!!fullElement(),b=$('#tFull');
  $('path',b).setAttribute('d',on?'M3 8h5V3M16 3v5h5M21 16h-5v5M8 21v-5H3':'M8 3H3v5M16 3h5v5M21 16v5h-5M3 16v5h5');b.setAttribute('aria-pressed',String(on));
  b.title=(on?'退出全屏':'进入全屏')+'（F11）';b.setAttribute('aria-label',b.title);requestAnimationFrame(fit);
}
function setFullPending(on){fullPending=on;var b=$('#tFull');
  if(on){b.setAttribute('aria-busy','true');b.setAttribute('aria-disabled','true');}
  else{b.removeAttribute('aria-busy');b.removeAttribute('aria-disabled');}
}
async function toggleFull(){
  if(fullPending) return;closeTray();
  var on=!!fullElement(),target=on?document:root,method=on?(document.exitFullscreen||document.webkitExitFullscreen):(root.requestFullscreen||root.webkitRequestFullscreen);
  var enabled='fullscreenEnabled' in document?document.fullscreenEnabled:document.webkitFullscreenEnabled;
  if(!method||(!on&&enabled===false)){toast('当前窗口不允许网页全屏，请在浏览器中直接打开课件后重试');return;}
  setFullPending(true);
  try{await method.call(target);}
  catch(err){toast('无法切换网页全屏，请在浏览器中直接打开课件后重试');}
  finally{setFullPending(false);syncFullUI();}
}
document.addEventListener('fullscreenchange',syncFullUI);
document.addEventListener('webkitfullscreenchange',syncFullUI);
function setBar(show){presentationAction('bar',show);}
function black(on){presentationAction('black',on);}
function exitWhiteboard(){presentationAction('exitBoard');}
function toggleWhiteboard(){if(courseControls()) presentationAction('enterBoard');else exitWhiteboard();}
function syncPresentation(){
  var board=!courseControls();
  stage.classList.toggle('board-mode',board);stage.classList.toggle('pen-on',pen.on);stage.classList.toggle('eraser',pen.eraser);
  $('#black').classList.toggle('show',presentation.black);$('#slides').inert=board;
  $('#bar').classList.toggle('hidden',!presentation.bar);$('#bar').inert=!presentation.bar;
  $('#miniNav').hidden=presentation.bar;$('#handle').setAttribute('aria-expanded',String(presentation.bar));
  $('#bBoardExit').hidden=!board;$('#tBoard').classList.toggle('on',board);$('#tBoard').setAttribute('aria-pressed',String(board));
  ['#bSpot','#bEdit','#tEdit','#tToc','#bThumbs'].forEach(function(id){$(id).disabled=board;});
  $('#bPen').classList.toggle('on',pen.on);$('#bPen').setAttribute('aria-pressed',String(pen.on));
  $('#bPen').title=pen.on?'结束笔迹标记（P）':'笔迹标记（P）';$('#bPen').setAttribute('aria-label',$('#bPen').title);
  $('#bEraser').classList.toggle('on',pen.eraser);$('#bEraser').setAttribute('aria-pressed',String(pen.eraser));
  $('#bWidth').classList.toggle('thick',pen.w!==4);$('#bWidth').title=pen.w===4?'线条粗细（当前：细线）':'线条粗细（当前：粗线）';$('#bWidth').setAttribute('aria-label',$('#bWidth').title);
  $$('.sw').forEach(function(b){b.classList.toggle('sel',b.getAttribute('data-c')===pen.color);b.style.backgroundColor=colorOf(b.getAttribute('data-c'));});
  $$('[data-course-tool]',stage).forEach(function(b){b.disabled=board&&b.dataset.courseTool==='course';});
  renderFooter();
}
function presentationAction(action,value){
  var r=presentation.returnTo;
  switch(action){
    case 'enterBoard':
      if(!courseControls()||E.on) return;endInkInput();
      presentation.returnTo={cur:cur,st:st,bar:presentation.bar,black:presentation.black,pen:Object.assign({},pen),spot:spotOn,spotBox:spotBox&&Object.assign({},spotBox)};
      pauseSlideVideos();
      presentation.mode='board';presentation.black=false;presentation.bar=true;setSpot(false);pen.on=true;pen.eraser=false;
      closeTray();closeToc();closeThumbs();hideMenu();break;
    case 'exitBoard':
      if(courseControls()||!r) return;endInkInput();presentation.mode='course';cur=r.cur;st=r.st;
      presentation.black=r.black;presentation.bar=r.bar;Object.assign(pen,r.pen);setSpot(r.spot);
      if(r.spotBox) showSpot({x:r.spotBox.x,y:r.spotBox.y},{x:r.spotBox.x+r.spotBox.w,y:r.spotBox.y+r.spotBox.h});
      presentation.returnTo=null;closeTray();break;
    case 'black':endInkInput();presentation.black=!!value;break;
    case 'bar':presentation.bar=courseControls()?!!value:true;if(!presentation.bar) closeTray();break;
    case 'pen':if(value) setSpot(false);pen.on=!!value;if(!value) pen.eraser=false;break;
    case 'eraser':pen.eraser=!!value;break;
  }
  syncPresentation();drawInk();
}
function openToc(){if(!courseControls()) return;var h='';slides.forEach(function(s,i){h+='<button data-i="'+i+'" class="'+(i===cur?'cur':'')+'">'+(i+1)+'　'+fxEsc(s.getAttribute('data-title')||'')+'</button>';});
  $('#tocList').innerHTML=h;$$('#tocList button').forEach(function(b){b.addEventListener('click',function(){go(+b.getAttribute('data-i'),0);});});
  $('#toc').classList.add('open');closeTray();}

$('#bPrev').addEventListener('click',prev);$('#bNext').addEventListener('click',next);
$('#miniPrev').addEventListener('click',prev);$('#miniNext').addEventListener('click',next);
$('#bPen').addEventListener('click',function(){setPen(!pen.on);});
$('#bEraser').addEventListener('click',function(){setEraser(!pen.eraser);});
$('#bUndo').addEventListener('click',inkUndo);
$('#bClear').addEventListener('click',clearInk);
$('#bWidth').addEventListener('click',function(){pen.w=pen.w===4?9:4;$('#bWidth').classList.toggle('thick',pen.w!==4);$('#bWidth').title=pen.w===4?'线条粗细（当前：细线）':'线条粗细（当前：粗线）';$('#bWidth').setAttribute('aria-label',$('#bWidth').title);});
$$('.sw').forEach(function(b){b.style.backgroundColor=colorOf(b.getAttribute('data-c'));
  b.addEventListener('click',function(){pen.color=b.getAttribute('data-c');setEraser(false);$$('.sw').forEach(function(x){x.classList.toggle('sel',x===b);});});});
$('#bMore').addEventListener('click',function(){var t=$('#tray');t.classList.toggle('open');$('#bMore').classList.toggle('on',t.classList.contains('open'));});
$('#tFull').addEventListener('click',toggleFull);
$('#tBoard').addEventListener('click',toggleWhiteboard);
$('#bBoardExit').addEventListener('click',exitWhiteboard);
$('#tBlack').addEventListener('click',function(){closeTray();black(true);});
$('#tToc').addEventListener('click',openToc);
$('#tTheme').addEventListener('click',function(){theme=isDark()?'light':'dark';store('theme',theme);applyTheme();
  $$('.sw').forEach(function(b){b.style.backgroundColor=colorOf(b.getAttribute('data-c'));});});
$('#tHide').addEventListener('click',function(){setBar(false);});
$('#handle').addEventListener('click',function(){setBar(true);});
$('#black').addEventListener('click',function(){black(false);});
// Hybrid whiteboards can report a coarse primary pointer even when a mouse is moving.
function trackHoverInput(event){
  stage.toggleAttribute('data-mouse-input',event.pointerType==='mouse');
}
stage.addEventListener('pointerover',trackHoverInput,true);
stage.addEventListener('pointermove',trackHoverInput,true);
stage.addEventListener('pointerdown',trackHoverInput,true);
document.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('button'):null;if(b&&e.detail>0) b.blur();
  if(!e.target.closest('#tray')&&!e.target.closest('#bMore')) closeTray();
  if(!e.target.closest('#toc')&&!e.target.closest('#tToc')) closeToc();
  if(!e.target.closest('#thumbs')&&!e.target.closest('#bThumbs')) closeThumbs();});
// 加载按钮保留键盘焦点，但所有点击来源（含脚本 click）都不可重复执行。
document.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('button'):null;
  if(b&&b.getAttribute('aria-disabled')==='true'){e.preventDefault();e.stopImmediatePropagation();}},true);
// 开启、选中与展开状态沿用同一份 class 状态，动态生成的按钮也同步给读屏。
function syncButtonState(b){
  if(b.matches('#bPen,#bEraser,#bSpot,#bWidth,.sw,.tb,.tg2,#fxBlock'))
    b.setAttribute('aria-pressed',String(b.matches('.on,.sel,.thick')));
  if(b.matches('#bMore,.bParam,#rPane,#bThumbs')) b.setAttribute('aria-expanded',String(b.classList.contains('on')));
  if(b.matches('#tocList button,#thumbs button')){if(b.classList.contains('cur')) b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
}
new MutationObserver(function(changes){changes.forEach(function(m){
  if(m.type==='attributes'){if(m.target.matches('button')) syncButtonState(m.target);}
  else Array.prototype.forEach.call(m.addedNodes,function(n){if(n.nodeType!==1) return;if(n.matches('button')) syncButtonState(n);$$('button',n).forEach(syncButtonState);});
});}).observe(stage,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});

// Optional chapter-owned controls. The core does not interpret their state.
function addTool(options){
  var row=document.createElement('div');row.className='trow2';
  var label=document.createElement('span');label.className='tl';label.textContent=options.label||'';
  var button=document.createElement('button');button.className='bb';button.type='button';
  button.dataset.courseTool=options.courseOnly===false?'always':'course';
  if(options.id) button.id=options.id;button.textContent=options.text||'';
  if(options.onClick) button.addEventListener('click',options.onClick);
  row.appendChild(label);row.appendChild(button);$('#tray').insertBefore(row,$('#tray .keys'));
  return button;
}
