(function(){
'use strict';
var {niceStep,tickTxt,numTxt}=Courseware.graphics;
function plot(svg,o){
  var W=960,H=o.h,ml=124,mr=44,mt=40,mb=84,x0=o.x0,x1=o.x1,N=240,pts=[],lo=0,hi=0,i;
  for(i=0;i<=N;i++){var x=x0+(x1-x0)*i/N,y=o.fn(x);pts.push([x,y]);if(isFinite(y)){hi=Math.max(hi,y);lo=Math.min(lo,y);}}
  if(hi-lo<1e-9) hi=1;
  var step=niceStep((hi-lo)/4);hi=hi>1e-9?Math.ceil(hi*1.12/step-1e-9)*step:0;lo=lo<-1e-9?Math.floor(lo*1.12/step+1e-9)*step:0;
  function X(x){return ml+(x-x0)/(x1-x0)*(W-ml-mr);} function Y(y){return H-mb-(y-lo)/(hi-lo)*(H-mt-mb);}
  var s='',xs=niceStep((x1-x0)/4),t,v;
  for(t=Math.ceil(x0/xs-1e-9)*xs;t<=x1+1e-9;t+=xs) s+='<line class="gr" x1="'+X(t)+'" y1="'+mt+'" x2="'+X(t)+'" y2="'+(H-mb)+'"/><text class="tk" x="'+X(t)+'" y="'+(H-mb+36)+'" text-anchor="middle" font-size="28">'+tickTxt(t).replace('-','−')+'</text>';
  for(v=lo;v<=hi+1e-9;v+=step){if(Math.abs(v)<1e-9&&!lo) continue;s+='<line class="gr" x1="'+ml+'" y1="'+Y(v)+'" x2="'+(W-mr)+'" y2="'+Y(v)+'"/><text class="tk" x="'+(ml-12)+'" y="'+(Y(v)+9)+'" text-anchor="end" font-size="28">'+tickTxt(v).replace('-','−')+'</text>';}
  s+='<path class="ax" d="M'+ml+' '+Y(0)+' H'+(W-14)+' M'+ml+' '+(H-mb)+' V'+(mt-24)+'"/>';
  s+='<polygon class="axh" points="'+(W-4)+','+Y(0)+' '+(W-20)+','+(Y(0)-8)+' '+(W-20)+','+(Y(0)+8)+'"/>';
  s+='<polygon class="axh" points="'+ml+','+(mt-34)+' '+(ml-8)+','+(mt-18)+' '+(ml+8)+','+(mt-18)+'"/>';
  s+='<text class="al" x="'+(W-mr)+'" y="'+(H-10)+'" text-anchor="end" font-size="32">'+o.xl+'</text>';
  s+='<text class="al" x="'+(ml+18)+'" y="'+(mt+2)+'" font-size="34">'+o.yl+'</text>';
  var d='';pts.forEach(function(p){if(isFinite(p[1])) d+=(d?' L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1);});
  s+='<path class="cv acc" d="'+d+'"/>';
  if(o.cur!==undefined){var yv=o.fn(o.cur),px=X(o.cur),py=Y(yv),right=px>W-300,up=py>mt+60;
    s+='<line class="gd" x1="'+px+'" y1="'+py+'" x2="'+px+'" y2="'+Y(0)+'"/><line class="gd" x1="'+ml+'" y1="'+py+'" x2="'+px+'" y2="'+py+'"/>';
    s+='<circle class="pt acc" cx="'+px+'" cy="'+py+'" r="11"/>';
    s+='<text class="pv" x="'+(right?px-18:px+18)+'" y="'+(up?py-18:py+44)+'" text-anchor="'+(right?'end':'start')+'">'+numTxt(o,yv)+'</text>';}
  svg.innerHTML=s;
}

Courseware.graphics.plot=plot;
})();
