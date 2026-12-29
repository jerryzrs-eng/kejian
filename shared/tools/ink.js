/* ================= 批注 ================= */
var ink=$('#ink'),ctx=ink.getContext('2d'),strokes={},active={};
/* @include shared/tools/ink-storage.js */
var pen=presentation.pen;
function inkKey(){return 's'+slides[cur].dataset.sid;}
function currentInk(value){
  if(!courseControls()){if(arguments.length) presentation.boardInk=value;return presentation.boardInk;}
  if(arguments.length) strokes[inkKey()]=value;return strokes[inkKey()];
}
function endInkInput(){persistInk();Object.keys(active).forEach(function(id){try{ink.releasePointerCapture(+id);}catch(e){}});active={};}
function clearInk(){endInkInput();currentInk([]);drawInk();persistInk();}
function resizeInk(){var k=S*(window.devicePixelRatio||1);ink.width=Math.max(1,Math.round(1920*k));ink.height=Math.max(1,Math.round(1008*k));ctx.setTransform(k,0,0,k,0,0);drawInk();}
function colorOf(c){var v=getComputedStyle(ink).getPropertyValue(c==='red'?'--pen-red':c==='blue'?'--pen-blue':'--ink');return (v||'#e03131').trim();}
function drawStroke(s){var p=s.pts;if(!p.length) return;ctx.strokeStyle=colorOf(s.c);ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=s.w;ctx.lineCap='round';ctx.lineJoin='round';
  if(p.length===1){ctx.beginPath();ctx.arc(p[0][0],p[0][1],s.w/2,0,Math.PI*2);ctx.fill();return;}
  ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);
  for(var i=1;i<p.length-1;i++){var mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;ctx.quadraticCurveTo(p[i][0],p[i][1],mx,my);}
  ctx.lineTo(p[p.length-1][0],p[p.length-1][1]);ctx.stroke();}
// 只缓存落笔前的画面。每帧用同一条曲线重画新笔迹，避免反复叠加线帽和抬笔时变形。
var inkFrame=0,inkBase=document.createElement('canvas'),baseCount=0;
function paintInk(){
  inkFrame=0;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  if(baseCount){ctx.globalCompositeOperation='copy';ctx.drawImage(inkBase,0,0);}
  else ctx.clearRect(0,0,ink.width,ink.height);
  ctx.restore();
  var list=currentInk()||[];
  for(var i=baseCount;i<list.length;i++) drawStroke(list[i]);
}
function flushInk(){
  if(inkFrame) cancelAnimationFrame(inkFrame);
  paintInk();
}
function drawInk(){baseCount=0;flushInk();}
function cacheInk(count){
  baseCount=count;
  if(!count) return;
  if(inkBase.width!==ink.width||inkBase.height!==ink.height){
    inkBase.width=ink.width;inkBase.height=ink.height;
  }
  var base=inkBase.getContext('2d');
  base.globalCompositeOperation='copy';base.drawImage(ink,0,0);
}
function ptOf(e,r){return [(e.clientX-r.left)/r.width*1920,(e.clientY-r.top)/r.height*1008];}
function inkDistance(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1]);}

// 在课件坐标中按屏幕像素设置容差。慢写时平滑，小范围停笔不积累噪声，快写时直接跟笔。
function addInkPoint(input,p){
  input.step=inkDistance(input.raw,p)/input.unit;
  input.raw=p;
  var pts=input.stroke.pts,last=pts[pts.length-1],d=inkDistance(last,p)/input.unit;
  if(d<1.5) return;
  // 清晰的首段直接跟笔，避免短划缩成点或在抬笔时突然变长。
  var weight=pts.length===1&&d>=3?1:Math.min(1,0.18+d*d/81);
  pts.push([last[0]+(p[0]-last[0])*weight,last[1]+(p[1]-last[1])*weight]);
}
// 只暂缓突增的位移。若下一点马上回到原位附近，跳点不会出现在画布或存档里。
function resolveInkJump(input,p){
  var jump=input.pending;
  input.pending=null;
  if(inkDistance(input.raw,jump)<1.5*inkDistance(input.raw,p)) addInkPoint(input,jump);
}
function sampleInk(input,p){
  if(input.pending) resolveInkJump(input,p);
  var step=inkDistance(input.raw,p)/input.unit;
  if(step<0.5) return;
  if(step>Math.max(5,2*input.step)) input.pending=p;
  else addInkPoint(input,p);
}
function eraseAt(p){var a=currentInk();if(!a) return;var n=a.length;
  currentInk(a.filter(function(s){var R=24+s.w/2;for(var i=0;i<s.pts.length;i++){var dx=s.pts[i][0]-p[0],dy=s.pts[i][1]-p[1];if(dx*dx+dy*dy<R*R) return false;}return true;}));
  if(currentInk().length!==n){drawInk();persistInk();}}
ink.addEventListener('pointerdown',function(e){
  if(!pen.on||presentation.black) return;
  e.preventDefault();try{ink.setPointerCapture(e.pointerId);}catch(x){}
  var p=ptOf(e,ink.getBoundingClientRect());
  if(pen.eraser){active[e.pointerId]='erase';eraseAt(p);return;}
  var list=currentInk()||currentInk([]),s={c:pen.color,w:pen.w,pts:[p]};
  if(!Object.keys(active).length) cacheInk(list.length);
  list.push(s);
  // ink.width 已含舞台缩放和设备像素比。限制容差，避免小窗口吞掉细节。
  var unit=Math.min(2.5,Math.max(1,1920/ink.width));
  active[e.pointerId]={stroke:s,raw:p,step:0,pending:null,unit:unit};
  drawStroke(s);
});
ink.addEventListener('pointermove',function(e){
  var input=active[e.pointerId];if(!input) return;
  e.preventDefault();
  var r=ink.getBoundingClientRect(),batch=e.getCoalescedEvents&&e.getCoalescedEvents();
  var events=batch&&batch.length?batch:[e];
  if(input==='erase'){events.forEach(function(ev){eraseAt(ptOf(ev,r));});return;}
  var count=input.stroke.pts.length;
  events.forEach(function(ev){sampleInk(input,ptOf(ev,r));});
  if(input.stroke.pts.length!==count&&!inkFrame) inkFrame=requestAnimationFrame(paintInk);
});
function endPtr(e){
  var input=active[e.pointerId];if(!input) return;
  delete active[e.pointerId];
  if(input!=='erase'){
    if(e.type==='pointerup'&&input.pending) resolveInkJump(input,ptOf(e,ink.getBoundingClientRect()));
    flushInk();
  }
  persistInk();
}
ink.addEventListener('pointerup',endPtr);ink.addEventListener('pointercancel',endPtr);
ink.addEventListener('lostpointercapture',endPtr);
function setPen(on){presentationAction('pen',on);}
function setEraser(on){presentationAction('eraser',on);}
function inkUndo(){var a=currentInk();if(a&&a.length){a.pop();drawInk();persistInk();}}

