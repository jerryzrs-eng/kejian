/* ================= 本地阅读位置 ================= */
var readingPositionKey;
function restoreReadingPosition(){
  if(!config.moduleId) return null;
  readingPositionKey='reading_position_'+config.moduleId;
  var sid=load(readingPositionKey);
  if(!sid) return null;
  var index=idxOf(sid);
  if(index<0) return null;
  slides[cur].classList.remove('active');
  cur=index;st=0;
  return slides[cur];
}
function rememberReadingPosition(){
  var sid=slides[cur].dataset.sid;
  if(readingPositionKey&&sid) store(readingPositionKey,sid);
}

// Keep the notice centered, using the lowest available space above the toolbar.
function positionReadingResume(){
  var notice=$('#readingResume');if(!notice) return;
  notice.classList.remove('reading-resume-compact');
  var stageBox=stage.getBoundingClientRect(), box=notice.getBoundingClientRect();
  var bottom=stageBox.bottom-parseFloat(getComputedStyle(notice).getPropertyValue('--resume-bottom'))*S;
  var minTop=bottom-260*S, gap=S, rects=[], slide=slides[cur];
  function collect(rect,element){
    if(rect.width&&rect.height&&rect.left<box.right&&rect.right>box.left&&rect.bottom>minTop&&rect.top<bottom&&
      getComputedStyle(element).visibility==='visible'&&!element.closest('.a-hide')) rects.push(rect);
  }
  var walker=document.createTreeWalker(slide,NodeFilter.SHOW_TEXT),range=document.createRange();
  for(var node=walker.nextNode();node;node=walker.nextNode()){
    if(!node.textContent.trim()) continue;
    range.selectNodeContents(node);
    Array.prototype.forEach.call(range.getClientRects(),function(rect){collect(rect,node.parentElement);});
  }
  $$('button,input,select,textarea,canvas,svg,[role="button"]',slide).forEach(function(element){collect(element.getBoundingClientRect(),element);});
  rects.sort(function(a,b){return b.bottom-a.bottom;});
  function availableBottom(height){
    var edge=bottom;
    rects.forEach(function(rect){if(rect.top<edge&&rect.bottom>edge-height) edge=rect.top-gap;});
    return edge;
  }
  var edge=availableBottom(box.height);
  if(edge-box.height<minTop){
    notice.classList.add('reading-resume-compact');
    edge=availableBottom(notice.offsetHeight*S);
  }
  notice.style.setProperty('--resume-lift',Math.max(0,(bottom-edge)/S)+'px');
}

function showReadingResume(){
  var notice=document.createElement('div');
  notice.id='readingResume';
  notice.innerHTML='<span class="reading-resume-icon" aria-hidden="true"></span>'+
    '<span role="status">已跳转到上次关闭页面</span><button type="button">返回首页</button>'+
    '<span class="reading-resume-progress" aria-hidden="true"></span>';
  $('button',notice).addEventListener('click',function(){
    if(!canNavigate()) return;
    notice.remove();
    go(0,0);
  });
  notice.addEventListener('animationend',function(e){if(e.target===notice) notice.remove();});
  stage.appendChild(notice);
  positionReadingResume();
}
