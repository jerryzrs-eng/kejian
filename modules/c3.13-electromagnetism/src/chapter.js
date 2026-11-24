Courseware.chapters["c3.13-electromagnetism"]=function(api){
'use strict';
var {$,$$,go,indexOf,fmt,f1,f2,sci,niceStep,tickTxt,it,n1,ah,tx}=api;
// Flow direction and speed are electromagnetic teaching behavior, owned here.
var FLOW=false;
var flowButton=api.addTool({id:'tFlow',label:'动画',text:'已关闭',onClick:function(){setFlow(!FLOW);}});
function setFlow(on){
  FLOW=!!on;$('#stage').classList.toggle('flow-on',FLOW);
  flowButton.textContent=FLOW?'已开启':'已关闭';flowButton.classList.toggle('on',FLOW);
  flowButton.setAttribute('aria-pressed',String(FLOW));
}
function xmark(x,y,r){return 'M'+(x-r)+' '+(y-r)+'L'+(x+r)+' '+(y+r)+'M'+(x-r)+' '+(y+r)+'L'+(x+r)+' '+(y-r);}
function needle(x,y,len,w,deg){return '<g transform="translate('+n1(x)+' '+n1(y)+') rotate('+n1(deg)+')"><polygon class="nN" points="0,'+(-w)+' '+len+',0 0,'+w+'"/><polygon class="nS" points="0,'+(-w)+' '+(-len)+',0 0,'+w+'"/><circle class="pv0" r="'+n1(w*.36)+'"/></g>';}
function curSym(x,y,r,out){var d=r*.42;return '<circle class="ci" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'+(out?'<circle class="cf" cx="'+x+'" cy="'+y+'" r="'+n1(r*.26)+'"/>':'<path class="cs" d="'+xmark(x,y,d)+'"/>');}
function dial(L,cx,cy,r){var py=cy+r*.38,s='<circle class="gf" style="fill:var(--paper)" cx="'+cx+'" cy="'+cy+'" r="'+r+'"/>',k,a,R=r*.8;
  for(k=-2;k<=2;k++){a=(k*26-90)*Math.PI/180;s+='<line class="gy" x1="'+n1(cx+R*Math.cos(a))+'" y1="'+n1(py+R*Math.sin(a))+'" x2="'+n1(cx+(R+(k?10:18))*Math.cos(a))+'" y2="'+n1(py+(R+(k?10:18))*Math.sin(a))+'"/>';}
  L.st.dial=[cx,py];
  return s+'<g class="ndl" transform="translate('+cx+' '+n1(py)+') rotate('+n1((L.st.a||0)*52)+')"><line x1="0" y1="0" x2="0" y2="'+n1(-R+6)+'"/></g><circle class="ink" cx="'+cx+'" cy="'+n1(py)+'" r="7"/>'+
    tx(cx,cy+r*.86,'G','tx',30);}
function resBox(cx,cy,w){return '<rect class="pf" x="'+(cx-w/2)+'" y="'+(cy-17)+'" width="'+w+'" height="34"/><rect class="wr" style="stroke-width:3.5" x="'+(cx-w/2)+'" y="'+(cy-17)+'" width="'+w+'" height="34" rx="3"/>';}

/* 场线追踪：沿场方向做 RK4 积分；同一个场的流线互不相交 */
function trace(F,x,y,o){
  var h=o.h||3,out=[],dir;
  function u(px,py){var f=F(px,py),m=Math.sqrt(f[0]*f[0]+f[1]*f[1]);return m>1e-12?[f[0]/m,f[1]/m]:null;}
  for(dir=-1;dir<=1;dir+=2){var px=x,py=y,pts=[],n=0,closed=false;
    while(n++<(o.max||6000)){
      var k1=u(px,py);if(!k1) break;var k2=u(px+dir*h/2*k1[0],py+dir*h/2*k1[1]);if(!k2) break;
      var k3=u(px+dir*h/2*k2[0],py+dir*h/2*k2[1]);if(!k3) break;var k4=u(px+dir*h*k3[0],py+dir*h*k3[1]);if(!k4) break;
      px+=dir*h*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6;py+=dir*h*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6;
      pts.push([px,py]);
      if(o.stop(px,py)) break;
      if(n>20&&Math.abs(px-x)+Math.abs(py-y)<h*1.1){closed=true;break;}
    }
    if(dir<0){out=pts.reverse();out.push([x,y]);if(closed) return {pts:out,closed:true};}
    else out=out.concat(pts);
  }
  return {pts:out,closed:false};
}
function pathOf(t,X,Y){var d='',i,p=t.pts;for(i=0;i<p.length;i++){if(i%2&&i<p.length-1) continue;d+=(d?'L':'M')+n1(X(p[i][0]))+' '+n1(Y(p[i][1]));}return d+(t.closed?'Z':'');}

/* ================= 函数图像 ================= */
function plot(svg,o){
  var W=960,H=o.h,ml=124,mr=44,mt=40,mb=70,x0=o.x0,x1=o.x1,N=240,pts=[],ymax=0,i;
  for(i=0;i<=N;i++){var x=x0+(x1-x0)*i/N,y=o.fn(x);pts.push([x,y]);if(isFinite(y)) ymax=Math.max(ymax,y);}
  var step=niceStep((ymax>0?ymax:1)/4);ymax=ymax>0?Math.ceil(ymax*1.12/step)*step:1;
  function X(x){return ml+(x-x0)/(x1-x0)*(W-ml-mr);} function Y(y){return H-mb-y/ymax*(H-mt-mb);}
  var s='',xs=niceStep((x1-x0)/4),t,v;
  for(t=Math.ceil(x0/xs-1e-9)*xs;t<=x1+1e-9;t+=xs) s+='<line class="gr" x1="'+X(t)+'" y1="'+mt+'" x2="'+X(t)+'" y2="'+Y(0)+'"/><text class="tk" x="'+X(t)+'" y="'+(Y(0)+36)+'" text-anchor="middle" font-size="28">'+tickTxt(t)+'</text>';
  for(v=step;v<=ymax+1e-9;v+=step) s+='<line class="gr" x1="'+ml+'" y1="'+Y(v)+'" x2="'+(W-mr)+'" y2="'+Y(v)+'"/><text class="tk" x="'+(ml-12)+'" y="'+(Y(v)+9)+'" text-anchor="end" font-size="28">'+tickTxt(v)+'</text>';
  s+='<path class="ax" d="M'+ml+' '+Y(0)+' H'+(W-14)+' M'+ml+' '+Y(0)+' V'+(mt-24)+'"/>';
  s+='<polygon class="axh" points="'+(W-4)+','+Y(0)+' '+(W-20)+','+(Y(0)-8)+' '+(W-20)+','+(Y(0)+8)+'"/>';
  s+='<polygon class="axh" points="'+ml+','+(mt-34)+' '+(ml-8)+','+(mt-18)+' '+(ml+8)+','+(mt-18)+'"/>';
  s+='<text class="al" x="'+(W-24)+'" y="'+(Y(0)-16)+'" text-anchor="end" font-size="34">'+o.xl+'</text>';
  if(typeof o.yl==='object'){
    s+='<g class="al" transform="translate('+(ml+38)+' 40)" text-anchor="middle" font-size="29"><text y="-8">'+it(o.yl.top)+'</text>'+
      '<path class="gy" d="M-23 0h46"/><text y="29">'+it(o.yl.bottom)+'</text>'+
      (o.yl.unit?'<text x="34" y="10" text-anchor="start">/ '+o.yl.unit+'</text>':'')+'</g>';
  }else s+='<text class="al" x="'+(ml+18)+'" y="'+(mt+2)+'" font-size="34">'+o.yl+'</text>';
  var d='';pts.forEach(function(p){if(isFinite(p[1])) d+=(d?' L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1);});
  s+='<path class="cv acc" d="'+d+'"/>';
  if(o.cur!==undefined){var yv=o.fn(o.cur),px=X(o.cur),py=Y(yv),right=px>W-300;
    s+='<line class="gd" x1="'+px+'" y1="'+py+'" x2="'+px+'" y2="'+Y(0)+'"/><line class="gd" x1="'+ml+'" y1="'+py+'" x2="'+px+'" y2="'+py+'"/>';
    s+='<circle class="pt acc" cx="'+px+'" cy="'+py+'" r="11"/>';
    s+='<text class="pv" x="'+(right?px-18:px+18)+'" y="'+(py-18)+'" text-anchor="'+(right?'end':'start')+'">'+(o.f||fmt)(yv)+'</text>';}
  svg.innerHTML=s;
}

/* ================= 各实验 ================= */
var LABS={};

/* ---- 奥斯特实验 ---- */
LABS.oer={h:540,x:{min:-5,max:5,step:0.1,def:0,name:'<i>I</i>',unit:'A'},
  svg:function(L){var I=L.x,phi=Math.atan(0.6*I)*180/Math.PI,up=I>0,s='';
    s+='<circle class="gf" cx="480" cy="280" r="178"/>'+needle(480,280,140,20,-90-phi);
    s+='<path class="wr thick" d="M480 20V540"/><path class="flow" data-b="m" d="M480 540V20"/>';
    if(Math.abs(I)>0.04) s+=ah(480,62,up?-90:90,24,'cf')+tx(528,76,it('I'),'tI',42);
    s+='<path class="wr" style="stroke-width:3" d="M96 150V70"/>'+ah(96,62,-90,13,'ink')+tx(96,200,'北','tx cj',38);
    L.flows={m:I};return s;}};

/* ---- 条形磁体 ---- */
var MG={x0:340,x1:620,y0:275,y1:345},MAGLINES='';
function magF(x,y){var fx=0,fy=0,i,yy,dx,dy,r3;
  for(i=0;i<5;i++){yy=285+12.5*i;
    dx=x-612;dy=y-yy;r3=Math.pow(dx*dx+dy*dy,1.5)+1e-6;fx+=dx/r3;fy+=dy/r3;
    dx=x-348;dy=y-yy;r3=Math.pow(dx*dx+dy*dy,1.5)+1e-6;fx-=dx/r3;fy-=dy/r3;}
  return [fx,fy];}
function magLines(){
  if(MAGLINES) return MAGLINES;
  var s='',a='',I=function(v){return v;};
  function stop(x,y){return (x>MG.x0&&x<MG.x1&&y>MG.y0&&y<MG.y1)||x<-500||x>1460||y<-500||y>1120;}
  [70,112,165,232,330,480,720].forEach(function(d){[-1,1].forEach(function(sg){var y=310+sg*d;
    s+='<path class="fl" d="'+pathOf(trace(magF,480,y,{stop:stop}),I,I)+'"/>';if(d<260) a+=ah(480,y,180,12,'fa');});});
  s+='<path class="fl" d="'+pathOf(trace(magF,700,310,{stop:stop}),I,I)+'"/><path class="fl" d="'+pathOf(trace(magF,260,310,{stop:stop}),I,I)+'"/>';
  a+=ah(800,310,0,12,'fa')+ah(170,310,0,12,'fa');
  MAGLINES=s+a;return MAGLINES;}
function magBody(){return '<rect class="mbk" x="340" y="275" width="280" height="70" rx="4"/><rect class="mS" x="340" y="275" width="140" height="70"/><rect class="mN" x="480" y="275" width="140" height="70"/>'+
  tx(410,325,'S','tS bd',42)+tx(550,325,'N','tN bd',42);}
LABS.mag={h:620,tabs:[['ndl','小磁针'],['line','磁感线']],
  init:function(L){L.st.px=770;L.st.py=150;
    function at(e){var r=L.svg.getBoundingClientRect();return [(e.clientX-r.left)/r.width*960,(e.clientY-r.top)/r.height*620];}
    function mv(p){var x=Math.max(52,Math.min(908,p[0])),y=Math.max(52,Math.min(568,p[1]));
      if(x>MG.x0-52&&x<MG.x1+52&&y>MG.y0-52&&y<MG.y1+52) y=y<310?MG.y0-52:MG.y1+52;
      L.st.px=x;L.st.py=y;updateLab(L,'drag');}
    L.svg.addEventListener('pointerdown',function(e){var p=at(e);if(Math.abs(p[0]-L.st.px)>60||Math.abs(p[1]-L.st.py)>60) return;
      L.st.drag=e.pointerId;try{L.svg.setPointerCapture(e.pointerId);}catch(err){}e.preventDefault();});
    L.svg.addEventListener('pointermove',function(e){if(L.st.drag===e.pointerId) mv(at(e));});
    function end(e){if(L.st.drag===e.pointerId) L.st.drag=null;}
    L.svg.addEventListener('pointerup',end);L.svg.addEventListener('pointercancel',end);},
  svg:function(L){var s='',x,y,f,px=L.st.px,py=L.st.py;
    if(L.tab==='line') s+=magLines();
    else for(y=62;y<600;y+=99) for(x=64;x<940;x+=104){
      if(x>MG.x0-40&&x<MG.x1+40&&y>MG.y0-36&&y<MG.y1+36) continue;
      if(Math.abs(x-px)<86&&Math.abs(y-py)<86) continue;
      f=magF(x,y);s+=needle(x,y,27,7,Math.atan2(f[1],f[0])*180/Math.PI);}
    s+=magBody();f=magF(px,py);
    return s+'<g class="probe"><circle class="pring" cx="'+n1(px)+'" cy="'+n1(py)+'" r="50"/>'+needle(px,py,42,10,Math.atan2(f[1],f[0])*180/Math.PI)+'</g>';}};

/* ---- 直线电流 ---- */
LABS.wire={h:620,btns:[{k:'rev',label:'电流反向'}],tag:'磁场方向',
  // For a long straight wire B varies as 1/r. Equal flux through successive
  // radial strips of equal axial length gives a geometric sequence of radii.
  radii:Array.from({length:4},(_,i)=>240*Math.pow(0.6,3-i)),
  svg:function(L){
    const up=!L.st.rev, cx=480, cy=310;
    let rings='', arrows='';
    for(const r of this.radii){
      rings+='<circle class="fl" cx="'+cx+'" cy="'+cy+'" r="'+n1(r)+'"/>';
      arrows+=ah(cx,cy-r,up?180:0,12,'fa')+ah(cx,cy+r,up?0:180,12,'fa');
    }
    return rings+'<g class="tgo">'+arrows+'</g>'+curSym(cx,cy,22,up);
  }};


/* ---- 环形电流、通电螺线管（过轴线的截面） ---- */
var CG={};
function coilGeo(mode){
  if(CG[mode]) return CG[mode];
  var ws=[],i,seeds=mode==='loop'?[0,48,88]:[0,18,34,48];
  if(mode==='loop') ws=[[0,130,1],[0,-130,-1]]; else for(i=-4;i<=4;i++){ws.push([i*45,76,1]);ws.push([i*45,-76,-1]);}
  function F(x,y){var fx=0,fy=0,j,w,dx,dy,r2;for(j=0;j<ws.length;j++){w=ws[j];dx=x-w[0];dy=y-w[1];r2=dx*dx+dy*dy+1e-6;fx-=w[2]*dy/r2;fy+=w[2]*dx/r2;}return [fx,fy];}
  var d='',arr=[];
  seeds.forEach(function(sy){(sy?[sy,-sy]:[0]).forEach(function(y){
    var lim=(mode==='sol'&&!y)?338:560;
    d+=pathOf(trace(F,0,y,{stop:function(px,py){return Math.abs(px)>lim||Math.abs(py)>400;}}),function(v){return 480+v;},function(v){return 310-v;});
    arr.push(y);});});
  CG[mode]={ws:ws,d:d,arr:arr};return CG[mode];}
LABS.coil={h:620,tabs:[['loop','环形电流'],['sol','通电螺线管']],btns:[{k:'rev',label:'电流反向'}],tag:'磁场方向',
  svg:function(L){var m=L.tab,g=coilGeo(m),rev=!!L.st.rev,s='',r=m==='loop'?17:12;
    if(m==='sol') s+='<rect class="gf" style="stroke:none" x="264" y="234" width="432" height="152" rx="6"/>';
    else s+='<ellipse class="gy" cx="480" cy="310" rx="30" ry="130"/>';
    s+='<path class="fl" d="'+g.d+'"/><g class="tgo">';
    g.arr.forEach(function(y){s+=ah(480,310-y,rev?180:0,13,'fa');});
    if(m==='sol') s+='<circle class="pf" cx="86" cy="310" r="36"/><circle class="pf" cx="874" cy="310" r="36"/>'+
      tx(rev?86:874,325,'N','tN bd',42)+tx(rev?874:86,325,'S','tS bd',42);
    s+='</g>';
    g.ws.forEach(function(w){s+=curSym(480+w[0],310-w[1],r,(w[2]>0)!==rev);});
    return s;}};

/* ---- 磁感应强度：F 与 I ---- */
function forceVector(x,y,key,sol,pixelsPerNewton){
  // Magnify very short arrows together so the two forces retain their ratio.
  const weak=sol.F2*pixelsPerNewton;
  const visibleWeak=Math.max(weak,20+.35*weak);
  const length=visibleWeak*(sol[key]/sol.F2),tip=y-length;
  const head=Math.min(18,length*.75),base=tip+head,halfWidth=head*.48;
  return '<g class="el" data-el="'+key+'"><path class="inks" style="stroke-linecap:butt" d="M'+n1(x)+' '+n1(y)+'V'+n1(base-1)+'"/>'+
    '<polygon class="ink" points="'+n1(x)+','+n1(tip)+' '+n1(x-halfWidth)+','+n1(base)+' '+n1(x+halfWidth)+','+n1(base)+'"/>'+
    tx(x+10,tip-7,it('F'),'tx space-label',38,'start')+'</g>';
}
LABS.fil={h:420,x:{min:0.5,max:5,step:0.1,def:2,name:'<i>I</i>',unit:'A'},p:{l:0.2},
  defs:[['l','<i>l</i>','m',0.1,0.5,0.1]],tag:'揭晓规律',graph:['F1','k1','F2','k2'],
  rows:[{k:'F1',name:'甲　<i>F</i>',unit:'N',cls:'term',rel:'∝ <i>I</i>'},{k:'k1',name:'甲　<span class="fr"><span><i>F</i></span><span><i>Il</i></span></span>',unit:'T',cls:'acc',rel:'不变'},
        {k:'F2',name:'乙　<i>F</i>',unit:'N',cls:'term',rel:'∝ <i>I</i>'},{k:'k2',name:'乙　<span class="fr"><span><i>F</i></span><span><i>Il</i></span></span>',unit:'T',cls:'acc',rel:'不变'}],
  yl:{F1:it('F')+' / N',F2:it('F')+' / N',k1:{top:'F',bottom:'Il',unit:'T'},k2:{top:'F',bottom:'Il',unit:'T'}},xl:it('I')+' / A',
  calc:function(L){var I=L.x,l=L.p.l;return {F1:0.6*I*l,k1:0.6,F2:0.3*I*l,k2:0.3};},
  svg:function(L,sol){var s='',d='',x,y;
    [90,160,300,370].forEach(function(y){for(x=75;x<=425;x+=70) d+=xmark(x,y,8);});
    for(y=130;y<=330;y+=100) if(y!==230) for(x=560;x<=860;x+=100) d+=xmark(x,y,8);
    s+='<path class="xm" d="'+d+'"/>';
    [['F1',250,'甲',70],['F2',710,'乙',530]].forEach(function(a){var cx=a[1];
      s+='<path class="wr thick" d="M'+(cx-200)+' 230H'+(cx+200)+'"/><path class="flow" data-b="m" d="M'+(cx-200)+' 230H'+(cx+200)+'"/>'+ah(cx+182,230,0,20,'cf')+tx(cx+224,243,it('I'),'tI',40);
      s+=forceVector(cx,230,a[0],sol,120);
      s+=tx(a[3],56,a[2],'tx cj',38);});
    L.flows={m:L.x};return s;}};

/* ---- 磁通量 ---- */
const fluxReset={k:'reset',label:'复位',title:'恢复默认立体视角，使线圈平面与磁场垂直',act:1};
function initFluxControls(L){
  L.st.normal={cos:false,sin:false};
  L.svg.insertAdjacentHTML('beforebegin','<div class="flux-controls"><div class="flux-switch" role="group" aria-label="磁通量表示">'+
    '<button type="button" data-formula="cos">法线式</button>'+
    '<button type="button" data-formula="sin">线面式</button></div>'+
    '<button type="button" class="tg2 flux-normal-toggle">显示法线</button></div>');
  const buttons=$$('.flux-switch button',L.root), normal=$('.flux-normal-toggle',L.root);
  L.selectFluxFormula=mode=>{
    L.st.formula=mode;
    for(const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.formula===mode));
  };
  L.selectFluxFormula('cos');
  for(const button of buttons) button.addEventListener('click',()=>{
    L.selectFluxFormula(button.dataset.formula);
    updateLab(L,'formula');
  });
  normal.addEventListener('click',()=>{
    const mode=L.st.formula;
    L.st.normal[mode]=!L.st.normal[mode];
    updateLab(L,'normal');
  });
  L.syncNormalButton=()=>{
    const mode=L.st.formula, forced=mode==='cos' && L.x!==0;
    const shown=forced || L.st.normal[mode];
    const label=forced?'法线已显示':shown?'隐藏法线':'显示法线';
    if(normal.textContent!==label) normal.textContent=label;
    normal.disabled=forced;
    normal.title=forced?'余弦表示中，θ ≠ 0° 时显示法线':label;
    return shown;
  };
}
function fluxFactor(L){
  return L.st.formula==='sin'?'sin <i>α</i>':'cos <i>θ</i>';
}
function setFluxAngle(L,key){
  stopSweep(L);
  if(key==='reset'){
    L.selectFluxFormula('cos');
    L.st.normal={cos:false,sin:false};
    L.resetView();
    if(L.st.flat) $('.bX[data-k="flat"]',L.root).click();
    L.x=L.c.x.def;
    L.range.value=L.x;
    updateLab(L,'reset');
  }else setX(L,Number(key));
}
LABS.flux={h:420,x:{min:0,max:90,step:1,def:0,dec:0,name:'<i>θ</i>',unit:'°'},p:{B:0.5,S:0.2},
  defs:[['B','<i>B</i>','T',0.2,1,0.1],['S','<i>S</i>','m²',0.1,0.4,0.05]],tag:'揭晓规律',btns:[fluxReset],act:setFluxAngle,init:initFluxControls,
  rows:[{k:'Sp',name:'投影面积 <i>S</i>′',unit:'m<sup>2</sup>',cls:'term',rel:L=>'<i>S</i> '+fluxFactor(L)},
        {k:'Phi',name:'磁通量 <i>Φ</i>',unit:'Wb',cls:'acc',rel:L=>'<i>BS</i> '+fluxFactor(L)}],
  calc:function(L){
    const theta=L.x*Math.PI/180, cos=L.x===90?0:Math.cos(theta), sin=Math.sin(theta);
    const Sp=L.p.S*cos;
    return {theta,cos,sin,Sp,Phi:L.p.B*Sp};
  }};

/* ---- 电磁感应：共用 ---- */
function induce(L,dt,phi,k){var s=L.st;if(s.phi==null) s.phi=phi;
  var tgt=dt>0?Math.max(-1,Math.min(1,(phi-s.phi)/dt*k)):0;s.phi=phi;
  s.a=(s.a||0)+(tgt-(s.a||0))*Math.min(1,dt*9);if(Math.abs(s.a)<0.004) s.a=0;
  var n=$('.ndl',L.svg);if(n&&s.dial) n.setAttribute('transform','translate('+s.dial[0]+' '+n1(s.dial[1])+') rotate('+n1(s.a*52)+')');
  var on=Math.abs(s.a)>0.06;if(on!==!!s.on){s.on=on;if(L.cells.i) L.cells.i.num.textContent=on?'有':'无';}}
function iNow(L){return L.st.on?'有':'无';}

// Distances in drawing units, with the origin at the left crosspiece's centre.
const railGeometry={
  length:550, halfGap:100, unitsPerMetre:1000,
  crossings:[-50,0,50].flatMap(depth=>Array.from({length:9},(_,i)=>[60*(i+1),depth]))
};
LABS.rail={h:420,x:{min:0.1,max:0.5,step:0.01,def:0.2,dec:2,name:'<i>x</i>',unit:'m'},tag:'揭晓规律',graph:['S','Phi'],k:0.9,
  rows:[{k:'B',name:'磁感应强度 <i>B</i>',unit:'T',cls:'term',rel:'不变',f:f2},{k:'S',name:'回路面积 <i>S</i>',unit:'m<sup>2</sup>',cls:'term',rel:'变化'},
        {k:'Phi',name:'磁通量 <i>Φ</i>',unit:'× 10<sup>−2</sup> Wb',cls:'acc',rel:'变化',f:f2},{k:'i',name:'感应电流',cls:'term'}],
  yl:{S:it('S')+' / m²',Phi:it('Φ')+' / 10⁻² Wb'},xl:it('x')+' / m',
  calc:function(L){var S=2*railGeometry.halfGap/railGeometry.unitsPerMetre*L.x;return {B:0.5,S:S,Phi:50*S,i:iNow(L)};},
  svg:function(L){
    const {length,halfGap,unitsPerMetre,crossings}=railGeometry, left=110, mid=210;
    const top=mid-halfGap, bottom=mid+halfGap, right=left+length, xb=left+unitsPerMetre*L.x;
    let s='';
    for(const [x,depth] of crossings){
      s+='<path class="xm rail-field" d="'+xmark(left+x,mid+depth,8)+'"/>';
    }
    s+='<path class="wr rail-guide" d="M'+right+' '+top+'L'+left+' '+top+'L'+left+' '+bottom+'L'+right+' '+bottom+'"/>';
    s+='<circle class="pf" cx="110" cy="210" r="27"/><circle class="wr" style="stroke-width:3.5" cx="110" cy="210" r="27"/>'+tx(110,221,'G','tx',30);
    s+='<path class="acs" style="stroke-width:10" d="M'+n1(xb)+' 92V328"/>';
    s+=tx(xb,76,'B','tx',38)+tx(xb,374,'A','tx',38)+tx(74,104,'C','tx',38)+tx(74,340,'D','tx',38);
    return s+dial(L,838,210,96);},
  tick:function(L,dt){induce(L,dt,10*L.x,this.k);}};

// Axial field of a uniformly magnetized finite bar, sampled at the coil centre.
function phiMag(x){
  function endField(d){return d/Math.hypot(d,8);}
  return 4*(endField(48-x)-endField(24-x));
}
LABS.mag2={h:420,x:{min:0,max:28,step:0.5,def:4,name:'<i>x</i>',unit:'cm'},tag:'揭晓规律',graph:['B','Phi'],k:1.1,
  rows:[{k:'B',name:'线圈处 <i>B</i>',unit:'T',cls:'term',rel:'变化'},{k:'S',name:'线圈面积 <i>S</i>',unit:'× 10<sup>−3</sup> m<sup>2</sup>',cls:'term',rel:'不变',f:f2},
        {k:'Phi',name:'磁通量 <i>Φ</i>',unit:'× 10<sup>−4</sup> Wb',cls:'acc',rel:'变化',f:f2},{k:'i',name:'感应电流',cls:'term'}],
  yl:{B:it('B')+' / T',Phi:it('Φ')+' / 10⁻⁴ Wb'},xl:it('x')+' / cm',
  calc:function(L){var p=phiMag(L.x);return {B:p/20,S:2,Phi:p,i:iNow(L)};},
  svg:function(L){var xr=280+10*L.x,s='',x;
    s+='<rect class="mS" x="'+n1(xr-240)+'" y="182" width="120" height="56"/><rect class="mN" x="'+n1(xr-120)+'" y="182" width="120" height="56"/>'+
      tx(xr-180,224,'S','tS bd',38)+tx(xr-60,224,'N','tN bd',38);
    s+='<path class="wr" d="M440 280V388H886V302M600 280V352H790V302"/>';
    for(x=440;x<=600;x+=20) s+='<path class="wr" d="M'+x+' 140L'+(x+10)+' 280"/>';
    s+='<path class="wr" style="stroke-width:3" d="M430 140H620M430 280H620"/>';
    return s+dial(L,838,210,96);},
  tick:function(L,dt){induce(L,dt,phiMag(L.x),this.k);}};

LABS.ab={h:420,x:{min:5,max:50,step:1,def:20,dec:0,name:'<i>R</i>',unit:'Ω'},btns:[{k:'sw',label:'闭合开关',on:'断开开关'}],tag:'揭晓规律',k:0.45,
  rows:[{k:'I',name:'A 中电流 <i>I</i>',unit:'A',cls:'term',rel:'变化',f:f2},{k:'Phi',name:'穿过 B 的 <i>Φ</i>',unit:'× 10<sup>−4</sup> Wb',cls:'acc',rel:'变化',f:f2},{k:'i',name:'B 中感应电流',cls:'term'}],
  calc:function(L){var I=L.st.Ia||0;return {I:I,Phi:5*I,i:iNow(L)};},
  tick:function(L,dt){var s=L.st,tg=s.sw?6/L.x:0,o=s.Ia||0;s.Ia=o+(tg-o)*Math.min(1,dt*7);if(Math.abs(s.Ia-tg)<0.002) s.Ia=tg;
    if(s.Ia!==o) updateLab(L,'slide');induce(L,dt,5*s.Ia,this.k);}};

const frameStart=60, fieldLeft=250, fieldRight=550, frameTravel=575;
function frameLeft(L){return frameStart+L.x*L.c.frameScale;}
function phiFrame(L){
  const left=frameLeft(L), width=L.c.frameWidth;
  const overlap=Math.max(0,Math.min(left+width,fieldRight)-Math.max(left,fieldLeft));
  return 0.5*width*overlap/1000; // mWb, with 1000 drawing units per metre
}
LABS.frame={h:420,x:{min:0,max:frameTravel/10,step:0.5,def:0,name:'<i>x</i>',unit:'cm'},graph:['Phi'],k:0.09,
  frameScale:10,frameWidth:100,
  rows:[{k:'Phi',name:'磁通量 <i>Φ</i>',unit:'× 10<sup>−3</sup> Wb',cls:'acc',f:f2},{k:'i',name:'感应电流',cls:'term'}],
  yl:{Phi:it('Φ')+' / 10⁻³ Wb'},xl:it('x')+' / cm',
  calc:function(L){return {Phi:phiFrame(L),i:iNow(L)};},
  svg:function(L){
    const width=L.c.frameWidth;
    let marks='';
    for(let y=90;y<=330;y+=60) for(let x=fieldLeft+25;x<fieldRight;x+=50) marks+=xmark(x,y,8);
    return '<rect class="gy dash" x="'+fieldLeft+'" y="50" width="'+(fieldRight-fieldLeft)+'" height="320"/>'+
      '<path class="xm" d="'+marks+'"/>'+
      '<rect class="acs" x="'+n1(frameLeft(L))+'" y="'+(210-width/2)+'" width="'+width+'" height="'+width+'"/>'+
      dial(L,858,210,88);
  },
  tick:function(L,dt){
    const phi=phiFrame(L);
    if(phi===0){
      // Once completely outside, settle the teaching meter at zero immediately.
      L.st.phi=0;
      L.st.a=0;
    }
    induce(L,dt,phi,this.k);
  }};


/* ---- 电磁波 ---- */
// 两幅图取自同一列向右传播的绳波，位移以 cm 计。
LABS.ropeWave={
  h:695,
  x:{min:0,max:2,step:0.01,big:25,def:0,dec:2,time:true,name:'时间 <i>t</i>',unit:'s'},
  init:function(L){L.range.setAttribute('aria-label','绳波演示时间（秒）');},
  svg:function(L){
    const time=L.x, wavelength=2, period=1, speed=wavelength/period, bead=1;
    const displacement=(x,t)=>Math.sin(2*Math.PI*(x/wavelength-t/period));
    const left=76, width=812, spaceX=x=>left+width*x/7, timeX=t=>left+width*t/2;
    const ropeY=205, traceY=530, amplitude=62;
    function curve(axisY,fn){
      const points=[];
      for(let i=0;i<=240;i++){
        const u=i/240;
        points.push(n1(left+width*u)+','+n1(axisY-amplitude*fn(u)));
      }
      return '<polyline class="acs" points="'+points.join(' ')+'"/>';
    }
    function axes(y,end,unit,ticks,X){
      let s='<path class="gy" d="M'+left+' '+(y-83)+'v163H915"/>'+
        '<path class="gy dash" d="M'+left+' '+y+'H888"/>'+
        ah(917,y+80,0,10,'tg')+tx(922,y+153,unit,'tx',28,'end');
      for(let i=0;i<=end;i+=ticks){
        s+='<path class="gy" d="M'+X(i)+' '+(y+80)+'v8"/>'+tx(X(i),y+120,i,'tx',28);
      }
      return s;
    }
    function bracket(a,b,y,label){
      return '<path class="gy" d="M'+a+' '+(y+8)+'v-8H'+b+'v8"/>'+tx((a+b)/2,y-10,label,'tx',30);
    }
    function dot(x,y){
      return '<circle cx="'+n1(x)+'" cy="'+n1(y)+'" r="10" fill="var(--paper)" stroke="var(--acc)" stroke-width="5"/>';
    }
    const crest=wavelength/4+speed*time, crestX=spaceX(crest);
    const offset=amplitude*displacement(bead,time), cursor=timeX(time);
    return tx(left,39,'整条绳此刻的形状','tx cj bd',36,'start')+
      tx(903,39,'传播方向 →','tA cj',32,'end')+
      axes(ropeY,7,'位置 x / m',1,spaceX)+
      curve(ropeY,u=>displacement(7*u,time))+
      bracket(crestX,spaceX(crest+wavelength),103,'λ = 2 m')+
      tx(crestX,ropeY-amplitude-11,'波峰','tx cj',28)+
      tx(spaceX(crest+wavelength/2),ropeY+amplitude+31,'波谷','tx cj',28)+
      '<path class="gy dash" d="M'+spaceX(bead)+' 122V282"/>'+dot(spaceX(bead),ropeY-offset)+
      tx(left,388,'小珠的上下位移（固定在 x = 1 m 处）','tx cj bd',35,'start')+
      axes(traceY,2,'时间 t / s',0.5,timeX)+
      curve(traceY,u=>displacement(bead,2*u))+
      bracket(timeX(.25),timeX(1.25),445,'T = 1 s')+
      '<path class="gy dash" d="M'+n1(cursor)+' 454V610"/>'+dot(cursor,traceY-offset);
  }
};

var BANDS=[['无线电波',3,-3,'波长大于 1 mm','广播、电视、移动通信；微波用于卫星通信'],['红外线',-3,-6.12,'波长 760 nm ~ 1 mm','加热理疗、遥控'],
  ['可见光',-6.12,-6.4,'波长 400 nm ~ 760 nm','让我们看见世界，也可用于通信'],['紫外线',-6.4,-8,'波长 10 nm ~ 400 nm','消毒'],
  ['X 射线',-8,-11,'波长 0.01 nm ~ 10 nm','X 射线片，诊断病情'],['γ 射线',-11,-13,'波长小于 0.01 nm','摧毁病变的细胞']];
function bandOf(f){var l=Math.log(3e8/f)/Math.LN10,i;for(i=0;i<BANDS.length;i++) if(l>BANDS[i][2]) return BANDS[i][0];return BANDS[5][0];}
LABS.wave={h:420,x:{min:5,max:20,step:0.05,def:14.75,name:'<i>f</i>',unit:'Hz',fmt:function(u){return sci(Math.pow(10,u));}},tag:'揭晓规律',
  rows:[{k:'lam',name:'波长 <i>λ</i>',unit:'m',cls:'acc',rel:'与 <i>f</i> 成反比',f:sci},{k:'c',name:'波速 <i>c</i>',unit:'m/s',cls:'term',rel:'不变',f:sci}],
  calc:function(L){var f=Math.pow(10,L.x);return {lam:3e8/f,c:3e8};}};

/* ---- 热辐射：铁块 ---- */
var IRON=[[300,74,78,84],[750,82,58,56],[900,122,30,24],[1050,186,40,28],[1200,232,82,32],[1350,246,150,52],[1500,252,214,120],[1650,255,244,214]];
LABS.iron={h:540,x:{min:300,max:1650,step:10,def:300,dec:0,name:'<i>T</i>',unit:'K'},
  svg:function(L){var T=L.x,i=1,a,b,t,c=[];while(i<IRON.length-1&&T>IRON[i][0]) i++;a=IRON[i-1];b=IRON[i];t=Math.max(0,Math.min(1,(T-a[0])/(b[0]-a[0])));
    for(var k=1;k<4;k++) c.push(Math.round(a[k]+(b[k]-a[k])*t));var col='rgb('+c.join(',')+')',g=Math.max(0,(T-800)/850);
    return '<rect x="250" y="150" width="460" height="240" rx="56" fill="'+col+'" opacity="'+n1(g*0.22*10)/10+'"/>'+
      '<rect x="290" y="190" width="380" height="160" rx="18" fill="'+col+'" opacity="'+n1(g*0.4*10)/10+'"/>'+
      '<rect x="320" y="216" width="320" height="108" rx="8" fill="'+col+'" stroke="var(--ink2)" stroke-width="2.5"/>';}};

/* ---- 能量子 ---- */
LABS.quant={h:420,x:{min:4,max:12,step:0.1,def:6,name:'<i>ν</i>',unit:'×10<sup>14</sup> Hz'},btns:[{k:'dn',label:'放出 ε',act:1},{k:'up',label:'吸收 ε',act:1}],tag:'揭晓规律',graph:['eps'],
  rows:[{k:'eps',name:'能量子 <i>ε</i>',unit:'× 10<sup>−19</sup> J',cls:'acc',rel:'<i>hν</i>',f:f2},{k:'E',name:'微粒能量 <i>E</i>',unit:'× 10<sup>−19</sup> J',cls:'term',rel:'<i>nε</i>',f:f2}],
  yl:{eps:it('ε')+' / 10⁻¹⁹ J'},xl:it('ν')+' / 10¹⁴ Hz',
  init:function(L){L.st.n=2;},
  nmax:function(L){return Math.floor(340/(L.x*10));},
  act:function(L,k){var m=this.nmax(L);L.st.n=Math.max(0,Math.min(m,L.st.n+(k==='up'?1:-1)));updateLab(L,'slide');},
  calc:function(L){var m=this.nmax(L);if(L.st.n>m) L.st.n=m;var e=0.663*L.x;return {eps:e,E:e*L.st.n};},
  svg:function(L){var gap=L.x*10,m=this.nmax(L),s='',d='',n,y;
    for(n=0;n<=m;n++){y=386-n*gap;d+='M250 '+n1(y)+'H650';s+=tx(226,y+13,n?(n>1?n:'')+it('ε'):'0','tx',38,'end');}
    s='<path class="wr" style="stroke-width:3" d="'+d+'"/>'+s;
    s+='<circle class="acf" cx="450" cy="'+n1(386-L.st.n*gap)+'" r="17"/>';
    return s+tx(800,224,it('E')+' = '+(L.st.n===1?'':L.st.n)+it('ε'),'tA',46);}};

/* ---- 教材例题：沿用右侧实验框架 ---- */
LABS.exloop={h:620,btns:[{k:'rev',label:'电流反向'}],tag:'磁场方向',
  svg:function(L){var rev=!!L.st.rev,s='<circle class="wr thick" cx="480" cy="292" r="196"/>';
    s+='<path class="flow" data-b="m" d="M676 292A196 196 0 1 0 284 292A196 196 0 1 0 676 292"/>';
    s+=ah(480,96,rev?0:180,22,'cf')+ah(480,488,rev?180:0,22,'cf');
    s+=tx(780,306,it('I'),'tI',46)+tx(480,52,rev?'顺时针':'逆时针','tx cj',40);
    s+='<circle class="gy dash" cx="480" cy="292" r="58"/><g class="tgo">';
    s+='<circle class="fl" cx="480" cy="292" r="32"/>'+(rev?'<path class="xm" d="'+xmark(480,292,18)+'"/>':'<circle class="fa" cx="480" cy="292" r="8"/>');
    s+=tx(562,308,it('B'),'tB',42)+tx(480,584,rev?'N 极背向观察者':'N 极朝向观察者','tB cj bd',42)+'</g>';
    L.flows={m:rev?-2:2};return s;}};

LABS.exturn=Object.assign({},LABS.flux,{
  p:{B:0.5,S:0.2},defs:null,
  btns:[{k:'0',label:'0°',act:1},{k:'60',label:'60°',act:1},{k:'90',label:'90°',act:1},fluxReset],
  init:function(L){
    initFluxControls(L);
    const [angles,display]=L.root.querySelector('.crow').children;
    for(const group of [angles,display]) group.setAttribute('role','group');
    angles.setAttribute('aria-label','转动角度');
    display.setAttribute('aria-label','演示显示');
    for(const button of display.querySelectorAll('[data-k="0"],[data-k="60"],[data-k="90"],.bSweep')) angles.appendChild(button);
  },
  rows:[{k:'Sp',name:'投影面积比 <span class="fr"><span><i>S</i>′</span><span><i>S</i></span></span>',cls:'term',rel:fluxFactor,f:f2},
        {k:'Phi',name:'磁通量比 <span class="fr"><span><i>Φ</i></span><span><i>BS</i></span></span>',cls:'acc',rel:fluxFactor,f:f2}],
  calc:function(L){const sol=LABS.flux.calc(L);return {...sol,Sp:sol.cos,Phi:sol.cos};}});

LABS.exframe=Object.assign({},LABS.frame,{
  x:{min:0,max:100,step:0.5,def:0,dec:1,name:'位置',unit:'%'},
  frameScale:frameTravel/100,
  rows:[{k:'Phi',name:'磁通量比 <span class="fr"><span><i>Φ</i></span><span><i>BS</i></span></span>',cls:'acc',f:f2},
        {k:'i',name:'感应电流',cls:'term'}],
  yl:{Phi:{top:'Φ',bottom:'BS'}},xl:'位置 / %',
  calc:function(L){
    const fullFlux=0.5*L.c.frameWidth**2/1000;
    return {Phi:phiFrame(L)/fullFlux,i:iNow(L)};
  },
  svg:function(L){
    const centre=frameStart+L.c.frameWidth/2;
    return LABS.frame.svg(L)+tx(centre,405,'1','tx',34)
      +tx(centre+L.c.frameScale*L.c.x.max,405,'2','tx',34)+tx(fieldRight+15,78,it('B'),'tB',38,'start');
  }});


/* ================= 静态图与小部件 ================= */
function buildStatic(root){
  $$('.secMap',root).forEach(function(m){[['p2','磁场　磁感线'],['p8','磁感应强度　磁通量'],['p11','电磁感应现象及应用'],['p16','电磁波的发现及应用'],['p19','能量量子化']].forEach(function(a,i){
      m.insertAdjacentHTML('beforeend','<button class="sec" data-sid="'+a[0]+'"><b>'+(i+1)+'</b>'+a[1]+'</button>');});
    m.addEventListener('click',function(e){var b=e.target.closest('.sec');if(!b) return;var i=indexOf(b.getAttribute('data-sid'));if(i>=0) go(i,0);});});
  $$('.specBox',root).forEach(function(sp){var s='<defs><linearGradient id="visible-band-spectrum"><stop stop-color="#df4545"/><stop offset="28%" stop-color="#ffc44d"/><stop offset="52%" stop-color="#5caf6c"/><stop offset="76%" stop-color="#528ddd"/><stop offset="100%" stop-color="#925bb5"/></linearGradient></defs>',X=function(l){return 60+(3-l)*52.5;},up=[1,0,1,0,1,0];
    BANDS.forEach(function(b,i){var x0=X(b[1]),x1=X(b[2]),cx=(x0+x1)/2;
      s+='<g class="band" data-i="'+i+'"><rect x="'+n1(x0)+'" y="150" width="'+n1(x1-x0)+'" height="90"/>'+
        (i===2?'<path class="gy" d="M'+n1(cx)+' 150V112"/>':'')+
        '<text class="tx cj" x="'+n1(cx)+'" y="'+(up[i]?100:298)+'" text-anchor="middle" font-size="38">'+b[0]+'</text>'+
        '<rect class="band-label-hit" x="'+n1(cx-(b[0].length*38+12)/2)+'" y="'+(up[i]?56:254)+'" width="'+(b[0].length*38+12)+'" height="56"/></g>';});
    s+='<path class="gy" d="M60 352H896"/>'+ah(904,352,0,11,'tg')+tx(28,404,it('λ')+'/m','tx',34);
    for(var e=2;e>=-12;e-=2){var xt=X(e);s+='<path class="gy" d="M'+n1(xt)+' 352V366"/>'+
      '<text class="tx" x="'+n1(xt)+'" y="406" text-anchor="middle" font-size="38">10<tspan font-size="26" dy="-15">'+String(e).replace('-','−')+'</tspan></text>';}
    sp.innerHTML='<svg viewBox="0 0 960 430" style="display:block;width:960px;height:430px;margin-top:70px">'+s+'</svg><div class="binfo" style="visibility:hidden"></div>';
    sp.addEventListener('click',function(e){var g=e.target.closest('.band');if(!g) return;var b=BANDS[+g.getAttribute('data-i')],on=!g.classList.contains('on');
      $$('.band',sp).forEach(function(q){q.classList.remove('on');});g.classList.toggle('on',on);
      var bi=$('.binfo',sp);bi.style.setProperty('--band-color',getComputedStyle(g).getPropertyValue('--band-color'));bi.style.visibility=on?'visible':'hidden';bi.innerHTML='<b>'+b[0]+'</b>　'+b[3]+'<br>'+b[4];});});
  $$('.lvBox',root).forEach(function(lv){var TR=[['32','3','2',1.89,300,110,210],['21','2','1',10.2,430,210,400],['31','3','1',12.09,560,110,400]],on={};
    var draw=function(){var s='',XE=function(e){return 200+e*52;};
      [['3',110,'−1.51'],['2',210,'−3.40'],['1',400,'−13.6']].forEach(function(a){
        s+='<path class="wr" d="M200 '+a[1]+'H660"/>'+tx(176,a[1]+13,it('E')+'<tspan font-size="28" dy="8">'+a[0]+'</tspan>','tx',40,'end')+tx(690,a[1]+13,a[2]+' eV','tx',38,'start');});
      s+='<rect class="gf" x="200" y="490" width="700" height="70" rx="6"/>';
      TR.forEach(function(t){if(!on[t[0]]) return;
        s+='<path class="acs" d="M'+t[4]+' '+(t[5]+4)+'V'+(t[6]-22)+'"/>'+ah(t[4],t[6]-12,90,15,'acf');
        s+='<path class="acs" d="M'+n1(XE(t[3]))+' 494V556"/>'+tx(XE(t[3]),t[0]==='31'?656:606,t[3]+' eV','tA',38);});
      $('svg',lv).innerHTML=s;};
    lv.innerHTML='<svg viewBox="0 0 960 680" style="display:block;width:960px;height:680px;margin-top:40px"></svg><div class="lvb">'+
      TR.map(function(t){return '<button class="tg2" data-t="'+t[0]+'"><i>E</i><sub>'+t[1]+'</sub> → <i>E</i><sub>'+t[2]+'</sub></button>';}).join('')+'</div>';
    $$('.lvb button',lv).forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-t');on[k]=!on[k];b.classList.toggle('on',on[k]);draw();});});
    draw();});
}

var prismActivity=Courseware.electromagnetismViews(LABS,api,{update:updateLab,dial:dial,bandOf:bandOf,resBox:resBox,forceVector:forceVector,railGeometry:railGeometry});
// Retain the chapter's original graph titles and number formatting. The shared
// panel supplies controls and table mechanics, not variable semantics.
Object.keys(LABS).forEach(function(key){var c=LABS[key],init=c.init;
  if(c.rows){
    c.cw=[210,350];
    c.rows.forEach(function(row){row.gt=row.name.replace(/^(甲|乙)　/,'$1：');});
  }
  c.init=function(L){
    L.flows={};L.off={};
    if(init) init(L);
  };
});
var panels=Courseware.createLabPanel({definitions:LABS,
  helpers:Object.assign({},api,{plot:plot,numTxt:function(row,value){return (row.f||fmt)(value);}}),
  onGraphicSelect:function(L,key,tools){var force=false;
    if(L.hidden[key]){tools.hideRow(L,key,false);force=true;}
    if(L.tab!=='table'){tools.setTab(L,'table');force=true;}
    tools.setFocus(L,key,force?'on':undefined);
  }
});
function updateLab(L,mode){return panels.update(L,mode);}
function setX(L,value){return panels.setX(L,value);}
function setTab(L,tab){return panels.setTab(L,tab);}
function setTags(L,on){return panels.setTags(L,on);}
function stopSweep(L){return panels.stop(L);}
function startSweep(L){return panels.start(L);}
return {mount:function(sl){if(sl.querySelector('[data-prism]')) return [prismActivity(sl)];
  var region=$('.right',sl);if(!region) return [];
  if(region.getAttribute('data-acc')) sl.setAttribute('data-acc',region.getAttribute('data-acc'));
  buildStatic(region);
  return $$('.labhost',region).map(function(host){
    var L=panels.mount(host,host.getAttribute('data-lab')),activity=panels.activity(L),tick=activity.tick;
    activity.tick=function(dt){tick(dt);
      if(FLOW) $$('.flow',L.svg).forEach(function(el,index){var v=Math.max(-560,Math.min(560,90*(L.flows[el.getAttribute('data-b')]||0)));
        L.off[index]=((L.off[index]||0)-v*dt)%28;el.style.strokeDashoffset=L.off[index];});
    };
    return activity;
  });
}};
};
