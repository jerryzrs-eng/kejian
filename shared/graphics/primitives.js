(function(){
'use strict';
function fmt(v){if(typeof v==='string') return v;if(v===undefined||v===null||!isFinite(v)) return '—';var a=Math.abs(v);return a<10?v.toFixed(3):a<100?v.toFixed(2):v.toFixed(1);}
function f1(v){return v.toFixed(1);} function f2(v){return v.toFixed(2);}
function sci(v){if(!v) return '0';var e=Math.floor(Math.log(Math.abs(v))/Math.LN10+1e-9),m=v/Math.pow(10,e);if(m.toFixed(1)==='10.0'){m=1;e++;}
  if(e===0) return m.toFixed(1);
  return m.toFixed(1)+'×10<sup>'+String(e).replace('-','−')+'</sup>';}
function niceStep(r){var e=Math.pow(10,Math.floor(Math.log(r)/Math.LN10)),f=r/e;return (f<1.5?1:f<3?2:f<7?5:10)*e;}
function tickTxt(v){return String(Math.round(v*1000)/1000);}
function it(t){return '<tspan font-style="italic">'+t+'</tspan>';}
function n1(v){return (Math.round(v*10)/10).toString();}
function ah(x,y,deg,s,cls){s=s||12;return '<polygon class="'+cls+'" transform="translate('+n1(x)+' '+n1(y)+') rotate('+n1(deg)+')" points="'+s+',0 '+n1(-s*.75)+','+n1(s*.62)+' '+n1(-s*.75)+','+n1(-s*.62)+'"/>';}
function tx(x,y,html,cls,size,anchor){return '<text class="'+cls+'" x="'+n1(x)+'" y="'+n1(y)+'" text-anchor="'+(anchor||'middle')+'" font-size="'+(size||38)+'">'+html+'</text>';}

function numTxt(r,v){var s=(r.f||fmt)(v);if(/^-0(\.0+)?$/.test(s)) s=s.slice(1);return s.replace('-','−');}
function f0(v){return v.toFixed(0);}


Courseware.graphics = Object.assign(Courseware.graphics || {}, {fmt,f1,f2,sci,niceStep,tickTxt,it,n1,ah,tx,numTxt,f0});
})();
