/* ================= 矩形聚光灯 ================= */
var spot=$('#spotlight'),spotRect=$('#spotRect'),spotOn=false,spotBox=null,spotDrag=null;
function setSpot(on){
  if(on&&!courseControls()) return;
  if(on&&pen.on) setPen(false);
  spotOn=on;spotDrag=null;spotBox=null;spotRect.style.display='none';
  stage.classList.toggle('spot-on',on);$('#bSpot').classList.toggle('on',on);
  $('#bSpot').setAttribute('aria-pressed',String(on));
}
function spotPoint(e){var r=spot.getBoundingClientRect();return {x:Math.max(0,Math.min(1920,(e.clientX-r.left)*1920/r.width)),y:Math.max(0,Math.min(1008,(e.clientY-r.top)*1008/r.height))};}
function showSpot(a,b){
  spotBox={x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)};
  spotRect.style.display='block';spotRect.style.left=spotBox.x+'px';spotRect.style.top=spotBox.y+'px';spotRect.style.width=spotBox.w+'px';spotRect.style.height=spotBox.h+'px';
}
spot.addEventListener('pointerdown',function(e){if(!spotOn||spotDrag||!e.isPrimary) return;e.preventDefault();spotDrag={id:e.pointerId,start:spotPoint(e),previous:spotBox};spot.setPointerCapture(e.pointerId);});
spot.addEventListener('pointermove',function(e){if(!spotDrag||e.pointerId!==spotDrag.id) return;var p=spotPoint(e),a=spotDrag.start;if(Math.hypot(p.x-a.x,p.y-a.y)>5) showSpot(a,p);});
function endSpot(e){if(!spotDrag||e.pointerId!==spotDrag.id) return;var d=spotDrag,p=spotPoint(e);spotDrag=null;
  if(e.type==='pointercancel'){spotBox=d.previous;if(spotBox) showSpot({x:spotBox.x,y:spotBox.y},{x:spotBox.x+spotBox.w,y:spotBox.y+spotBox.h});else spotRect.style.display='none';return;}
  if(Math.hypot(p.x-d.start.x,p.y-d.start.y)>5){showSpot(d.start,p);return;}
  var b=d.previous;if(!b||p.x<b.x||p.x>b.x+b.w||p.y<b.y||p.y>b.y+b.h){spotBox=null;spotRect.style.display='none';}
}
spot.addEventListener('pointerup',endSpot);spot.addEventListener('pointercancel',endSpot);
$('#bSpot').addEventListener('click',function(){setSpot(!spotOn);});

