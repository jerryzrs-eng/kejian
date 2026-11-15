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
function animOf(i){var sl=slides[i];sl._anim=normalizeAnimations(sl._anim||[]);return sl._anim;}
function clicks(list){var c=0;return list.map(function(a){if(!a.with)c++;return c;});}
function maxStep(i){var c=clicks(animOf(i));return c.length?c[c.length-1]:0;}
function activities(i){return slides[i]._activities||[];}
function stopActivity(a){if(a.stop) a.stop();}
function disposeActivity(a){stopActivity(a);if(a.dispose) a.dispose();}
function mountContent(sl){sl._activities=(chapter.mount&&chapter.mount(sl))||[];}
function byId(sl,id){return sl.querySelector('[data-id="'+id+'"]');}
function applyStep(){
  var sl=slides[cur],list=animOf(cur),cs=clicks(list),states=Object.create(null);
  // The presence of an entrance determines the initial hidden state.
  list.forEach(function(event){
    if(!states[event.id]) states[event.id]={on:true,fx:event.fx||'fade'};
    if(animationAction(event)==='enter'){states[event.id].on=false;states[event.id].fx=event.fx||'fade';}
  });
  // Recompute from the target step, so backwards navigation and jumps are exact.
  list.forEach(function(event,index){if(cs[index]<=st){
    states[event.id].on=animationAction(event)!=='exit';
    states[event.id].fx=event.fx||(animationAction(event)==='exit'?'appear':'fade');
  }});
  $$('[data-fx]',sl).forEach(function(element){if(!states[element.getAttribute('data-id')]){element.removeAttribute('data-fx');element.classList.remove('a-hide');}});
  Object.keys(states).forEach(function(id){var state=states[id];
    if(id==='@tags'){if(!E.on) activities(cur).forEach(function(activity){if(activity.reveal) activity.reveal(state.on);});return;}
    var element=byId(sl,id);if(!element) return;
    if(element.getAttribute('data-fx')!==state.fx) element.setAttribute('data-fx',state.fx);
    element.classList.toggle('a-hide',!E.on&&!state.on);
  });
  activities(cur).forEach(function(activity){if(activity.onStep) activity.onStep({page:sl.dataset.sid,index:cur,step:st,editing:E.on});});
  renderFooter();
}
function go(i,s){
  if(!canNavigate()||!Number.isInteger(i)||i<0||i>=slides.length) return;
  if(E.on) edLeaveSlide();
  hideMenu();if(spotOn) setSpot(false);
  activities(cur).forEach(stopActivity);
  slides[cur].classList.remove('active');cur=i;slides[cur].classList.add('active');
  st=s==='end'?maxStep(i):Math.max(0,Math.min(maxStep(i),Number.isFinite(s)?Math.floor(s):0));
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

