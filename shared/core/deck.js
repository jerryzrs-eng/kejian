/* ================= 舞台缩放 ================= */
var stage=$('#stage'),S=1;
function fit(){var w=window.innerWidth,h=window.innerHeight;S=Math.min(w/1920,h/1080);
  stage.style.transform='translate('+((w-1920*S)/2)+'px,'+((h-1080*S)/2)+'px) scale('+S+')';resizeInk();}
var theme=load('theme');
function isDark(){return theme?theme==='dark':(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);}
function applyTheme(){if(theme) root.setAttribute('data-theme',theme); else root.removeAttribute('data-theme');
  $('#tTheme').textContent=isDark()?'浅色':'深色';drawInk();}
/* ================= 翻页与动画（由每页的动画列表驱动） ================= */
var slides=$$('.slide'),cur=0,st=0;
// 放映显示、画笔和当前笔迹层统一由 presentationAction 管理。
var presentation={mode:'course',black:false,bar:true,pen:{on:false,eraser:false,color:'red',w:4},boardInk:[],returnTo:null};
function courseControls(){return presentation.mode==='course';}
function canNavigate(){return courseControls()&&!presentation.black;}
var E={on:false,sel:[],ed:null,hist:[],fut:[],base:null,clip:null,clipMark:'',handle:null,pane:true,timer:0,k:1,guides:[],mq:null,dirty:false,cascade:0};
function animOf(i){var sl=slides[i];return sl._anim||(sl._anim=[]);}
function clicks(list){var c=0;return list.map(function(a){if(!a.with)c++;return c;});}
function maxStep(i){var c=clicks(animOf(i));return c.length?c[c.length-1]:0;}
function activities(i){return slides[i]._activities||[];}
function stopActivity(a){if(a.stop) a.stop();}
function disposeActivity(a){stopActivity(a);if(a.dispose) a.dispose();}
function mountContent(sl){sl._activities=(chapter.mount&&chapter.mount(sl))||[];}
function byId(sl,id){return sl.querySelector('[data-id="'+id+'"]');}
function applyStep(){
  var sl=slides[cur],list=animOf(cur),cs=clicks(list),hide={},fx={};
  list.forEach(function(a,k){var on=E.on||(cs[k]<=st&&!(a.out!=null&&st>=a.out));
    if(a.id==='@tags'){if(!E.on) activities(cur).forEach(function(L){if(L.reveal) L.reveal(on);});return;}
    if(a.kind==='exit'){if(on&&!E.on) hide[a.id]=1;return;}
    fx[a.id]=a.fx||'fade';if(!on) hide[a.id]=1;});
  $$('[data-fx]',sl).forEach(function(e){if(!fx[e.getAttribute('data-id')]){e.removeAttribute('data-fx');e.classList.remove('a-hide');}});
  Object.keys(fx).forEach(function(id){var e=byId(sl,id);if(!e) return;
    if(e.getAttribute('data-fx')!==fx[id]) e.setAttribute('data-fx',fx[id]);
    e.classList.toggle('a-hide',!!hide[id]);});
  activities(cur).forEach(function(a){if(a.onStep) a.onStep({page:sl.dataset.sid,index:cur,step:st,editing:E.on});});
  renderFooter();
  positionReadingResume();
}
function go(i,s){
  if(!canNavigate()||!Number.isInteger(i)||i<0||i>=slides.length) return;
  if(E.on) edLeaveSlide();
  hideMenu();if(spotOn) setSpot(false);
  if(i!==cur) pauseSlideVideos();
  activities(cur).forEach(stopActivity);
  slides[cur].classList.remove('active');cur=i;slides[cur].classList.add('active');
  st=s==='end'?maxStep(i):Math.max(0,Math.min(maxStep(i),Number.isFinite(s)?Math.floor(s):0));
  rememberReadingPosition();
  applyStep();drawInk();closeTray();closeToc();closeThumbs();
  if(E.on) edEnterSlide();
}
function next(){if(!canNavigate()) return;closeThumbs();if(E.on){go(cur+1,0);return;}if(st<maxStep(cur)){st++;applyStep();}else go(cur+1,0);}
function prev(){if(!canNavigate()) return;closeThumbs();if(E.on){go(cur-1,0);return;}if(st>0){st--;applyStep();}else if(cur>0) go(cur-1,'end');}
function renderFooter(){
  if(!courseControls()){$('#pg').textContent='白板';$('#ptitle').textContent='';$('#dots').innerHTML='';['#bPrev','#miniPrev','#bNext','#miniNext'].forEach(function(id){$(id).disabled=true;});return;}
  $('#pg').textContent=(cur+1)+' / '+slides.length;$('#ptitle').textContent=slides[cur].getAttribute('data-title')||'';
  var m=maxStep(cur),h='';for(var k=1;k<=m;k++) h+='<span class="dot'+(k<=st?' on':'')+'"></span>';$('#dots').innerHTML=h;
  ['#bPrev','#miniPrev'].forEach(function(id){$(id).disabled=(cur===0&&st===0);});
  ['#bNext','#miniNext'].forEach(function(id){$(id).disabled=(cur===slides.length-1&&st===m);});
}

