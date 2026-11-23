// Use the same step sequence as the presenter keys. Leave scrollable lesson
// content, native controls, horizontal gestures and browser zoom to the browser.
var lastWheelTime=-Infinity,lastWheelDirection=0;
slidesBox.addEventListener('wheel',function(event){
  if(E.on||!canNavigate()||event.defaultPrevented||event.ctrlKey||event.metaKey||
     !event.deltaY||Math.abs(event.deltaX)>Math.abs(event.deltaY)) return;
  if(document.querySelector('#toc.open,#thumbs.open,#tray.open,#modal.open,#fx.open')) return;
  if(event.target.closest('input,textarea,select,video,[contenteditable=true],[data-kind=video],[data-course-keyboard=local]')) return;
  for(var node=event.target;node&&node!==slidesBox;node=node.parentElement){
    if(node.scrollHeight>node.clientHeight+1&&/^(auto|scroll)$/.test(getComputedStyle(node).overflowY)) return;
  }
  event.preventDefault();
  var now=performance.now(),direction=Math.sign(event.deltaY);
  var repeat=direction===lastWheelDirection&&now-lastWheelTime<150;
  lastWheelTime=now;lastWheelDirection=direction;
  if(!repeat){if(direction>0) next();else prev();}
},{passive:false});

function toggleEditorNavigation(){
  if($('#toc').classList.contains('open')){closeToc();return;}
  if(E.ed) stopText(true);
  closePop();hideMenu();openToc();
  var current=$('#tocList .cur');
  if(current){current.focus({preventScroll:true});current.scrollIntoView({block:'nearest'});}
}
// The shared outside-click handler dismisses the directory after other clicks.
$('#rPg').addEventListener('click',function(event){
  event.stopPropagation();
  toggleEditorNavigation();
});
$('#toc').addEventListener('keydown',function(event){
  if(E.on&&event.key==='Escape'){closeToc();$('#rPg').focus();event.preventDefault();}
});
