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
function drawInk(){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,ink.width,ink.height);ctx.restore();(currentInk()||[]).forEach(drawStroke);}
function ptOf(e){var r=ink.getBoundingClientRect();return [(e.clientX-r.left)/r.width*1920,(e.clientY-r.top)/r.height*1008];}
function eraseAt(p){var a=currentInk();if(!a) return;var n=a.length;
  currentInk(a.filter(function(s){var R=24+s.w/2;for(var i=0;i<s.pts.length;i++){var dx=s.pts[i][0]-p[0],dy=s.pts[i][1]-p[1];if(dx*dx+dy*dy<R*R) return false;}return true;}));
  if(currentInk().length!==n){drawInk();persistInk();}}
ink.addEventListener('pointerdown',function(e){if(!pen.on||presentation.black) return;e.preventDefault();try{ink.setPointerCapture(e.pointerId);}catch(x){}
  var p=ptOf(e);if(pen.eraser){active[e.pointerId]='erase';eraseAt(p);return;}
  var s={c:pen.color,w:pen.w,pts:[p]};(currentInk()||currentInk([])).push(s);active[e.pointerId]=s;drawStroke(s);});
ink.addEventListener('pointermove',function(e){var s=active[e.pointerId];if(!s) return;e.preventDefault();
  var evs=(e.getCoalescedEvents&&e.getCoalescedEvents().length)?e.getCoalescedEvents():[e];
  evs.forEach(function(ev){var p=ptOf(ev);if(s==='erase'){eraseAt(p);return;}var l=s.pts[s.pts.length-1];
    ctx.strokeStyle=colorOf(s.c);ctx.lineWidth=s.w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(l[0],l[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();s.pts.push(p);});});
function endPtr(e){if(active[e.pointerId]){var s=active[e.pointerId];delete active[e.pointerId];if(s!=='erase') drawInk();persistInk();}}
ink.addEventListener('pointerup',endPtr);ink.addEventListener('pointercancel',endPtr);
function setPen(on){presentationAction('pen',on);}
function setEraser(on){presentationAction('eraser',on);}
function inkUndo(){var a=currentInk();if(a&&a.length){a.pop();drawInk();persistInk();}}

