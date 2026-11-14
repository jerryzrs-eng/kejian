Courseware.chapters['circuit']=function(api){
'use strict';
var {$,$$,go,indexOf}=api;
var FLOW=false;
var flowButton=api.addTool({id:'tFlow',label:'电流动画',text:'已关闭',onClick:function(){setFlow(!FLOW);}});
function setFlow(on){
  FLOW=!!on;$('#stage').classList.toggle('flow-on',FLOW);
  flowButton.textContent=FLOW?'已开启':'已关闭';flowButton.classList.toggle('on',FLOW);
  flowButton.setAttribute('aria-pressed',String(FLOW));
}
/* ================= 电路求解 ================= */
function q3(I,Rr){return {I:I,U:I*Rr,P:I*I*Rr};}
var DE=['E','<i>E</i>','V',1,24,0.5], Dr=['r','<i>r</i>','Ω',0,5,0.5];
function DR(k,n){return [k,'<i>R</i><sub>'+n+'</sub>','Ω',1,20,1];}
var C={
  s:{p:{E:6,r:1,R0:4},defs:[DE,Dr,DR('R0','0')],
     rows:[['r','内阻 <i>r</i>','dec'],['R0','<i>R</i><sub>0</sub>','dec'],['R','变阻器 <i>R</i><sub>p</sub>','self'],['T','路端电压','term']],
     solve:function(p,R){var I=p.E/(R+p.R0+p.r);
       return {v:{r:q3(I,p.r),R0:q3(I,p.R0),R:q3(I,R),T:{U:p.E-I*p.r}},f:{main:I}};}},
  p:{p:{E:6,r:1,R1:6},defs:[DE,Dr,DR('R1','1')],
     rows:[['r','内阻 <i>r</i>','dec'],['R1','<i>R</i><sub>1</sub>','inc'],['R','变阻器 <i>R</i><sub>p</sub>','self'],['T','路端电压','term']],
     solve:function(p,R){var Rp=p.R1*R/(p.R1+R),I=p.E/(Rp+p.r),U=I*Rp,I1=U/p.R1,IR=I-I1;
       return {v:{r:q3(I,p.r),R1:q3(I1,p.R1),R:{I:IR,U:U,P:U*IR},T:{U:p.E-I*p.r}},f:{main:I,b1:I1,b2:IR}};}},
  m:{p:{E:6,r:1,R1:2,R2:6},defs:[DE,Dr,DR('R1','1'),DR('R2','2')],
     rows:[['r','内阻 <i>r</i>','dec'],['R1','<i>R</i><sub>1</sub>','dec'],['R2','<i>R</i><sub>2</sub>','inc'],['R','变阻器 <i>R</i><sub>p</sub>','self'],['T','路端电压','term']],
     solve:function(p,R){var Rp=p.R2*R/(p.R2+R),I=p.E/(p.r+p.R1+Rp),Up=I*Rp,I2=Up/p.R2,IR=I-I2;
       return {v:{r:q3(I,p.r),R1:q3(I,p.R1),R2:q3(I2,p.R2),R:{I:IR,U:Up,P:Up*IR},T:{U:p.E-I*p.r}},f:{main:I,b1:I2,b2:IR}};}},
  x:{p:{E:6,r:1,R1:2,R2:6,R3:2},defs:[DE,Dr,DR('R1','1'),DR('R2','2'),DR('R3','3')],
     rows:[['r','内阻 <i>r</i>','dec'],['R1','<i>R</i><sub>1</sub>','dec'],['R2','<i>R</i><sub>2</sub>','inc'],['R3','<i>R</i><sub>3</sub>','dec'],['R','变阻器 <i>R</i><sub>p</sub>','self'],['T','路端电压','term']],
     solve:function(p,R){var Rb=p.R3+R,Rp=p.R2*Rb/(p.R2+Rb),I=p.E/(p.r+p.R1+Rp),Up=I*Rp,I2=Up/p.R2,Ib=Up/Rb;
       return {v:{r:q3(I,p.r),R1:q3(I,p.R1),R2:q3(I2,p.R2),R3:q3(Ib,p.R3),R:q3(Ib,R),T:{U:p.E-I*p.r}},f:{main:I,b1:I2,b2:Ib}};}}
};
var RMIN=0.5,RMAX=20;

/* ================= 电路图 SVG ================= */
function T(x,y,main,sub,o,anchor){
  var s='<text class="lbl" x="'+x+'" y="'+y+'" text-anchor="'+(anchor||'middle')+'" font-size="'+o.fz+'"><tspan font-style="italic">'+main+'</tspan>';
  if(sub) s+='<tspan font-style="normal" font-size="'+o.fzs+'" dy="'+Math.round(o.fzs*0.3)+'">'+sub+'</tspan>';
  return s+'</text>';
}
function boxH(cx,cy,w,key){var x=cx-w/2,y=cy-17,isR=key==='R';
  return '<g class="el" data-el="'+key+'"><rect class="halo" x="'+(x-9)+'" y="'+(y-9)+'" width="'+(w+18)+'" height="52" rx="9"/><rect class="base" x="'+x+'" y="'+y+'" width="'+w+'" height="34" rx="3"/><rect class="tint" x="'+x+'" y="'+y+'" width="'+w+'" height="34" rx="3"/>'+
    (key==='R'?'':'<text class="tg" x="'+cx+'" y="'+(cy+8.5)+'" text-anchor="middle" font-size="24"></text>')+
    '<rect class="hit" x="'+(x-(isR?22:14))+'" y="'+(isR?cy-44:y-16)+'" width="'+(w+(isR?44:28))+'" height="'+(isR?88:66)+'"/></g>';}
function boxV(cx,cy,h,key){var x=cx-17,y=cy-h/2;
  return '<g class="el" data-el="'+key+'"><rect class="halo" x="'+(x-9)+'" y="'+(y-9)+'" width="52" height="'+(h+18)+'" rx="9"/><rect class="base" x="'+x+'" y="'+y+'" width="34" height="'+h+'" rx="3"/><rect class="tint" x="'+x+'" y="'+y+'" width="34" height="'+h+'" rx="3"/><text class="tg" x="'+cx+'" y="'+(cy+8.5)+'" text-anchor="middle" font-size="24"></text><rect class="hit" x="'+(x-16)+'" y="'+(y-14)+'" width="66" height="'+(h+28)+'"/></g>';}
function arrowVar(cx,cy,w){
  var x1=cx-w/2-14,y1=cy+31,x2=cx+w/2+14,y2=cy-31,dx=x2-x1,dy=y2-y1,L=Math.sqrt(dx*dx+dy*dy),ux=dx/L,uy=dy/L,nx=-uy,ny=ux,bx=x2-ux*18,by=y2-uy*18;
  return '<g class="varr"><line x1="'+x1+'" y1="'+y1+'" x2="'+bx+'" y2="'+by+'"/><polygon points="'+x2+','+y2+' '+(bx+nx*8)+','+(by+ny*8)+' '+(bx-nx*8)+','+(by-ny*8)+'"/></g>';
}
var PS={main:'M400 330 H110 V70 H850 V330 H420'};
var PP={m1:'M400 330 H110 V150 H260',b1:'M260 150 V70 H700 V150',b2:'M260 150 V230 H700 V150',m2:'M700 150 H850 V330 H420'};
var PATHS={s:PS,p:PP,m:PP,x:PP};
var FK={main:'main',m1:'main',m2:'main',b1:'b1',b2:'b2'};
function source(o){
  return '<rect class="srcbox" x="372" y="286" width="258" height="124" rx="12"/>'+
    '<g class="el" data-el="T"><rect class="halo" x="386" y="292" width="48" height="76" rx="9"/>'+
    '<line class="plate" x1="400" y1="302" x2="400" y2="358" stroke-width="4"/>'+
    '<line class="plate" x1="420" y1="316" x2="420" y2="344" stroke-width="9"/>'+
    '<rect class="hit" x="378" y="288" width="64" height="84"/></g>'+
    boxH(560,330,80,'r')+T(410,400,'E','',o)+T(560,400,'r','',o);
}
function comps(t,o){
  if(t==='s') return boxH(280,70,100,'R0')+T(280,38,'R','0',o)+boxH(620,70,110,'R')+arrowVar(620,70,110)+T(535,58,'R','p',o,'end');
  var s='';
  if(t==='p') s+=boxH(480,70,100,'R1')+T(480,38,'R','1',o);
  else s+=boxH(480,70,100,'R2')+T(480,38,'R','2',o)+boxV(850,235,80,'R1')+T(878,248,'R','1',o,'start');
  if(t==='x') s+=boxH(360,230,100,'R3')+T(360,202,'R','3',o)+boxH(565,230,110,'R')+arrowVar(565,230,110)+T(480,218,'R','p',o,'end');
  else s+=boxH(480,230,110,'R')+arrowVar(480,230,110)+T(395,218,'R','p',o,'end');
  return s+'<circle class="node" cx="260" cy="150" r="7"/><circle class="node" cx="700" cy="150" r="7"/>';
}
function circuitSVG(t,o){
  var P=PATHS[t],s='',k;
  for(k in P) s+='<path class="wire" d="'+P[k]+'"/>';
  if(o.flow) for(k in P) s+='<path class="flow" data-b="'+FK[k]+'" d="'+P[k]+'"/>';
  return s+source(o)+comps(t,o);
}

/* ================= 函数图像 ================= */
function fmt(v){if(v===undefined||v===null||!isFinite(v)) return '—'; var a=Math.abs(v); return a<10?v.toFixed(3):a<100?v.toFixed(2):v.toFixed(1);}
function niceStep(r){var e=Math.pow(10,Math.floor(Math.log(r)/Math.LN10)),f=r/e;return (f<1.5?1:f<3?2:f<7?5:10)*e;}
function tickTxt(v){return String(Math.round(v*1000)/1000);}
function monotone(vals){
  var mx=0,i;for(i=0;i<vals.length;i++) mx=Math.max(mx,Math.abs(vals[i]));
  var tol=1e-9*Math.max(mx,1e-12),inc=true,dec=true,cons=true;
  for(i=1;i<vals.length;i++){var d=vals[i]-vals[i-1]; if(d>tol){dec=false;cons=false;} if(d<-tol){inc=false;cons=false;}}
  return cons?'zero':inc?'inc':dec?'dec':'self';
}
function plot(svg,o){
  var W=960,H=o.h,ml=o.noNum?60:112,mr=44,mt=34,mb=o.noNum?46:62,x1=RMAX,xs=o.xs!==undefined?o.xs:RMIN,N=240,pts=[],ymax=0,i;
  for(i=0;i<=N;i++){var x=xs+(x1-xs)*i/N,y=o.fn(x);pts.push([x,y]);if(isFinite(y)) ymax=Math.max(ymax,y);}
  var mono=monotone(pts.map(function(p){return p[1];}));
  var step=niceStep((ymax>0?ymax:1)/4); ymax=ymax>0?Math.ceil(ymax*1.12/step)*step:1;
  function X(x){return ml+x/x1*(W-ml-mr);} function Y(y){return H-mb-y/ymax*(H-mt-mb);}
  var cls=o.cls||mono,s='';
  if(!o.noNum){
    [0,5,10,15,20].forEach(function(t){s+='<line class="gr" x1="'+X(t)+'" y1="'+mt+'" x2="'+X(t)+'" y2="'+Y(0)+'"/><text class="tk" x="'+X(t)+'" y="'+(Y(0)+34)+'" text-anchor="middle" font-size="24">'+t+'</text>';});
    for(var v=step;v<=ymax+1e-9;v+=step) s+='<line class="gr" x1="'+ml+'" y1="'+Y(v)+'" x2="'+(W-mr)+'" y2="'+Y(v)+'"/><text class="tk" x="'+(ml-12)+'" y="'+(Y(v)+8)+'" text-anchor="end" font-size="24">'+tickTxt(v)+'</text>';
    s+='<text class="tk" x="'+(ml-12)+'" y="'+(Y(0)+8)+'" text-anchor="end" font-size="24">0</text>';
  }
  s+='<path class="ax" d="M'+ml+' '+Y(0)+' H'+(W-14)+' M'+ml+' '+Y(0)+' V'+(mt-20)+'"/>';
  s+='<polygon class="axh" points="'+(W-4)+','+Y(0)+' '+(W-20)+','+(Y(0)-8)+' '+(W-20)+','+(Y(0)+8)+'"/>';
  s+='<polygon class="axh" points="'+ml+','+(mt-30)+' '+(ml-8)+','+(mt-14)+' '+(ml+8)+','+(mt-14)+'"/>';
  s+='<text class="al" x="'+(W-24)+'" y="'+(Y(0)-16)+'" text-anchor="end" font-size="26">'+o.xl+'</text>';
  s+='<text class="al" x="'+(ml+16)+'" y="'+(mt+4)+'" font-size="26">'+o.yl+'</text>';
  var d='';pts.forEach(function(p,j){if(isFinite(p[1])) d+=(d?' L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1);});
  s+='<path class="cv '+cls+'" d="'+d+'"/>';
  if(o.note) s+='<text class="nt '+cls+'" x="'+(W-mr-10)+'" y="'+(o.noteLow?H-mb-40:mt+40)+'" text-anchor="end" font-size="28">'+o.note+'</text>';
  var mk=o.cur!==undefined?o.cur:(o.mark?o.mark.x:undefined);
  if(mk!==undefined){
    var yv=o.fn(mk),px=X(mk),py=Y(yv);
    s+='<line class="gd" x1="'+px+'" y1="'+py+'" x2="'+px+'" y2="'+Y(0)+'"/><line class="gd" x1="'+ml+'" y1="'+py+'" x2="'+px+'" y2="'+py+'"/>';
    s+='<circle class="pt '+cls+'" cx="'+px+'" cy="'+py+'" r="11"/>';
    var txt=o.mark?o.mark.text:fmt(yv),right=px>W-300;
    s+='<text class="pv" x="'+(right?px-18:px+18)+'" y="'+(py-18)+'" text-anchor="'+(right?'end':'start')+'" font-size="26">'+txt+'</text>';
  }
  svg.innerHTML=s;
  return mono;
}
function it(t){return '<tspan font-style="italic">'+t+'</tspan>';}
function sb(t){return '<tspan font-size="24" dy="6">'+t+'</tspan><tspan dy="-6"> </tspan>';}

/* ================= 实验区（右侧） ================= */
var QN={I:'电流',U:'电压',P:'功率'},QU={I:'A',U:'V',P:'W'};
var REL={dec:'串',inc:'并',self:'自身',term:'外电路'};
function makeLab(host,key,R0){
  var c=C[key];
  var L={key:key,c:c,p:Object.assign({},c.p),R:R0,Rdef:R0,prev:null,prevR:null,tags:false,tab:'table',hidden:{},focus:{},
    sel:{row:c.rows[1][0],q:'U'},sweep:false,sweepT:0,off:{}};
  var rows='';
  c.rows.forEach(function(r){
    rows+='<tr data-row="'+r[0]+'" class="t-'+r[2]+'"><td class="nm">'+r[1]+'</td><td><span class="rel q">?</span></td>';
    ['I','U','P'].forEach(function(q){rows+='<td class="cell" data-q="'+q+'"><span class="num"></span><span class="arw"></span></td>';});
    rows+='<td class="hd"><button class="hb" title="隐藏此行">✕</button></td></tr>';
  });
  var defs=c.defs.map(function(d){return '<div class="prow" data-k="'+d[0]+'"><span class="pl">'+d[1]+'</span><button class="pb" data-d="-1">−</button><span class="pv"></span><button class="pb" data-d="1">+</button><span class="pu">'+d[2]+'</span></div>';}).join('');
  host.innerHTML='<div class="lab">'+
    '<svg class="circ" viewBox="0 0 960 420">'+circuitSVG(key,{fz:30,fzs:24,flow:true})+'</svg>'+
    '<div class="srow"><div class="rval"><i>R</i><sub>p</sub> = <span class="rv"></span> Ω <span class="rarw"></span></div>'+
      '<button class="sbtn" data-d="-1">−</button><input type="range" min="'+RMIN+'" max="'+RMAX+'" step="0.1"><button class="sbtn" data-d="1">+</button></div>'+
    '<div class="crow"><div><button class="tb on" data-tab="table">数据表</button><button class="tb" data-tab="graph">函数图像</button></div>'+
      '<div><button class="tg2 bTags">标注串/并</button><button class="tg2 bSweep">▶ 连续变化</button><button class="tg2 bParam">参数</button></div></div>'+
    '<div class="view"><div class="vtable"><div class="vstat"><div class="vs-l"></div><div class="vs-r"></div></div>'+
      '<table class="ltable"><colgroup><col style="width:200px"><col style="width:116px"><col><col><col><col style="width:60px"></colgroup>'+
      '<tr><th>元件</th><th>与 <i>R</i><sub>p</sub></th><th>电流 <i>I</i>/A</th><th>电压 <i>U</i>/V</th><th>功率 <i>P</i>/W</th><th></th></tr>'+rows+'</table></div>'+
      '<div class="vgraph" style="display:none"><div class="gtitle"></div><svg class="plot" viewBox="0 0 960 350" style="height:350px"></svg></div></div>'+
    '<div class="pdrawer"><div class="pcap" style="height:40px;line-height:40px;font-size:26px;font-weight:700">电路参数</div>'+defs+
      '<div class="pfoot"><button class="pReset">恢复默认</button><button class="pClose">收起</button></div></div>'+
  '</div>';
  L.root=host.firstChild;
  L.range=$('input[type=range]',L.root); L.rv=$('.rv',L.root); L.rarw=$('.rarw',L.root);
  L.flowEls=$$('.flow',L.root); L.gsvg=$('.vgraph svg',L.root); L.gtitle=$('.gtitle',L.root);
  L.cells={}; $$('tr[data-row]',L.root).forEach(function(tr){var r=tr.getAttribute('data-row');L.cells[r]={};
    $$('td.cell',tr).forEach(function(td){L.cells[r][td.getAttribute('data-q')]={td:td,num:$('.num',td),arw:$('.arw',td)};});});
  c.rows.forEach(function(r){var g=$('.el[data-el="'+r[0]+'"]',L.root); if(g){g.classList.add('t-'+r[2]); var tg=$('.tg',g); if(tg) tg.textContent=REL[r[2]];}});
  var rg=$('.el[data-el="R"]',L.root); if(rg) rg.classList.add('t-self');

  L.range.value=L.R;
  L.range.addEventListener('input',function(){stopSweep(L);setR(L,parseFloat(L.range.value));});
  $$('.sbtn',L.root).forEach(function(b){b.addEventListener('click',function(){stopSweep(L);setR(L,Math.round((L.R+0.5*b.getAttribute('data-d'))*10)/10);});});
  $$('.tb',L.root).forEach(function(b){b.addEventListener('click',function(){setTab(L,b.getAttribute('data-tab'));});});
  $('.bTags',L.root).addEventListener('click',function(){setTags(L,!L.tags);});
  $('.bSweep',L.root).addEventListener('click',function(){if(L.sweep) stopSweep(L); else startSweep(L);});
  $('.bParam',L.root).addEventListener('click',function(){var d=$('.pdrawer',L.root);d.classList.toggle('open');$('.bParam',L.root).classList.toggle('on',d.classList.contains('open'));});
  $('.pClose',L.root).addEventListener('click',function(){$('.pdrawer',L.root).classList.remove('open');$('.bParam',L.root).classList.remove('on');});
  $('.pReset',L.root).addEventListener('click',function(){L.p=Object.assign({},c.p);showParams(L);updateLab(L,'param');});
  $$('.prow',L.root).forEach(function(row){var k=row.getAttribute('data-k'),d=c.defs.filter(function(x){return x[0]===k;})[0];
    $$('.pb',row).forEach(function(b){b.addEventListener('click',function(){
      var v=Math.round((L.p[k]+d[5]*b.getAttribute('data-d'))*100)/100; L.p[k]=Math.max(d[3],Math.min(d[4],v)); showParams(L); updateLab(L,'param');});});});
  $$('td.cell',L.root).forEach(function(td){td.addEventListener('click',function(){
    if(td.classList.contains('dis')) return; var k=td.parentNode.getAttribute('data-row'); L.sel={row:k,q:td.getAttribute('data-q')}; setFocus(L,k,'on'); setTab(L,'graph');});});
  $$('td.nm',L.root).forEach(function(td){td.addEventListener('click',function(){setFocus(L,td.parentNode.getAttribute('data-row'));});});
  $$('.hb',L.root).forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();hideRow(L,b.parentNode.parentNode.getAttribute('data-row'),true);});});
  $$('.el',L.root).forEach(function(g){g.addEventListener('click',function(){var k=g.getAttribute('data-el');if(L.cells[k]) focusFromCircuit(L,k);});});
  showParams(L); updateLab(L,'init');
  return L;
}
var FCN=5;
function setFocus(L,key,mode){
  if(!key) return;
  var has=Object.prototype.hasOwnProperty.call(L.focus,key);
  if(mode==='off'||(mode!=='on'&&has)){ if(has) delete L.focus[key]; }
  else if(!has){var used={},k,c=0;for(k in L.focus) used[L.focus[k]]=1;while(c<FCN&&used[c]) c++;if(c>=FCN) c=Object.keys(L.focus).length%FCN;L.focus[key]=c;}
  paintFocus(L);
  if(Object.prototype.hasOwnProperty.call(L.focus,key)){var tr=$('tr[data-row="'+key+'"]',L.root);tr.classList.remove('flash');void tr.offsetWidth;tr.classList.add('flash');}
  renderStat(L);
}
function paintFocus(L){
  function apply(el,k){for(var n=0;n<FCN;n++) el.classList.remove('fc'+n);
    var on=Object.prototype.hasOwnProperty.call(L.focus,k);el.classList.toggle('focus',on);if(on) el.classList.add('fc'+L.focus[k]);}
  $$('tr[data-row]',L.root).forEach(function(tr){apply(tr,tr.getAttribute('data-row'));});
  $$('.el',L.root).forEach(function(g){apply(g,g.getAttribute('data-el'));});
}
function focusFromCircuit(L,key){
  var force=false;
  if(L.hidden[key]){hideRow(L,key,false);force=true;}
  if(L.tab!=='table'){setTab(L,'table');force=true;}
  setFocus(L,key,force?'on':undefined);
}
function hideRow(L,key,hide){
  L.hidden[key]=hide;$('tr[data-row="'+key+'"]',L.root).classList.toggle('hid',hide);
  if(hide&&Object.prototype.hasOwnProperty.call(L.focus,key)){delete L.focus[key];paintFocus(L);}
  renderStat(L);
}
function renderStat(L){
  var ks=L.c.rows.map(function(r){return r[0];}).filter(function(k){return L.hidden[k];}),fk=Object.keys(L.focus);
  var l=$('.vs-l',L.root),r=$('.vs-r',L.root);
  l.innerHTML=ks.length?'已隐藏：'+ks.map(function(k){return '<button data-k="'+k+'">'+rowName(L,k)+'</button>';}).join('')+(ks.length>1?'<button class="all">全部显示</button>':''):'';
  r.innerHTML=fk.length?'高亮'+fk.map(function(k){return '<span class="dotc fc'+L.focus[k]+'"></span>';}).join('')+'<button class="clr">清除高亮</button>':'';
  $$('button[data-k]',l).forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-k');hideRow(L,k,false);setFocus(L,k,'on');});});
  var all=$('.all',l);if(all) all.addEventListener('click',function(){ks.forEach(function(k){L.hidden[k]=false;$('tr[data-row="'+k+'"]',L.root).classList.remove('hid');});renderStat(L);});
  var clr=$('.clr',r);if(clr) clr.addEventListener('click',function(){L.focus={};paintFocus(L);renderStat(L);});
}
function showParams(L){$$('.prow',L.root).forEach(function(row){var k=row.getAttribute('data-k');$('.pv',row).textContent=String(L.p[k]);});}
function setR(L,v){L.R=Math.max(RMIN,Math.min(RMAX,v));L.range.value=L.R;updateLab(L,'slide');}
function updateLab(L,mode){
  var sol=L.c.solve(L.p,L.R),dR=0;
  if(mode==='slide'&&L.prevR!==null){var dd=L.R-L.prevR; dR=Math.abs(dd)<1e-12?0:(dd>0?1:-1);}
  L.rv.textContent=L.R.toFixed(1);
  if(mode!=='slide'||dR!==0) L.rarw.textContent=dR>0?'↑':dR<0?'↓':'';
  L.c.rows.forEach(function(r){var key=r[0],v=sol.v[key];
    ['I','U','P'].forEach(function(q){var cell=L.cells[key][q],val=v[q];
      cell.num.textContent=fmt(val); cell.td.classList.toggle('dis',val===undefined);
      if(mode!=='slide'){cell.arw.textContent='';cell.arw.className='arw';return;}
      if(dR===0||!L.prev||val===undefined) return;
      var old=L.prev.v[key][q],d=val-old,tol=1e-9*Math.max(1,Math.abs(val));
      if(Math.abs(d)<=tol){cell.arw.textContent='—';cell.arw.className='arw zero';}
      else{cell.arw.textContent=d>0?'↑':'↓';cell.arw.className='arw '+(((d>0?1:-1)===dR)?'same':'opp');}
    });});
  L.prev=sol; L.prevR=L.R; L.flows=sol.f;
  if(L.tab==='graph') drawGraph(L);
}
function rowName(L,k){var r=L.c.rows.filter(function(x){return x[0]===k;})[0];return r?r[1]:k;}
function drawGraph(L){
  var row=L.sel.row,q=L.sel.q;
  var mono=plot(L.gsvg,{h:350,fn:function(R){var v=L.c.solve(L.p,R).v[row];return v?v[q]:NaN;},cur:L.R,xl:it('R')+sb('p')+'/ Ω',yl:it(q)+' / '+QU[q]});
  var tag=mono==='inc'?'<span class="chip-inc"><i>R</i><sub>p</sub> 的递增函数</span>':mono==='dec'?'<span class="chip-dec"><i>R</i><sub>p</sub> 的递减函数</span>':mono==='zero'?'<span class="chip-self">不随 <i>R</i><sub>p</sub> 变化</span>':'<span class="chip-self">不单调</span>';
  L.gtitle.innerHTML='<b>'+rowName(L,row)+'</b> 的'+QN[q]+' <i>'+q+'</i>(<i>R</i><sub>p</sub>)　'+tag;
}
function setTab(L,t){L.tab=t;$$('.tb',L.root).forEach(function(b){b.classList.toggle('on',b.getAttribute('data-tab')===t);});
  $('.vtable',L.root).style.display=t==='table'?'':'none';$('.vgraph',L.root).style.display=t==='graph'?'':'none';if(t==='graph') drawGraph(L);}
function setTags(L,on){L.tags=on;L.root.classList.toggle('tags-on',on);$('.bTags',L.root).classList.toggle('on',on);
  $$('tr[data-row]',L.root).forEach(function(tr){var k=tr.getAttribute('data-row'),r=L.c.rows.filter(function(x){return x[0]===k;})[0],s=$('.rel',tr);
    s.className='rel '+(on?r[2]:'q');s.textContent=on?REL[r[2]]:'?';});}
function startSweep(L){L.sweep=true;L.sweepT=(L.R-RMIN)/(RMAX-RMIN)*5;$('.bSweep',L.root).classList.add('on');$('.bSweep',L.root).textContent='■ 停止';}
function stopSweep(L){if(!L.sweep) return;L.sweep=false;$('.bSweep',L.root).classList.remove('on');$('.bSweep',L.root).textContent='▶ 连续变化';}

/* ================= 章节静态图 ================= */
function buildStatic(region){
  var th=$('#circuitOverview',region);
  if(th) [['s','最简串联','电路一'],['p','最简并联','电路二'],['m','最简混联','电路三']].forEach(function(a){
    th.insertAdjacentHTML('beforeend','<div class="trow"><div class="tcap">'+a[1]+'<span>'+a[2]+'</span></div><svg viewBox="0 0 960 420">'+circuitSVG(a[0],{fz:40,fzs:34})+'</svg></div>');});
  var inc=$('#sp-inc',region),dec=$('#sp-dec',region),power=$('#sp-pr',region);
  if(inc) plot(inc,{h:400,xs:0,noNum:true,fn:function(x){return 8*x/(x+4);},xl:it('R')+sb('p'),yl:it('Q'),cls:'inc',noteLow:true,note:it('R')+sb('p')+'变大，Q 变大；'+it('R')+sb('p')+'变小，Q 变小'});
  if(dec) plot(dec,{h:400,xs:0,noNum:true,fn:function(x){return 8/(x+2);},xl:it('R')+sb('p'),yl:it('Q'),cls:'dec',note:it('R')+sb('p')+'变大，Q 变小；'+it('R')+sb('p')+'变小，Q 变大'});
  if(power) plot(power,{h:420,xs:0,fn:function(R){return 36*R/((R+5)*(R+5));},xl:it('R')+sb('p')+'/ Ω',yl:it('P')+sb('p')+'/ W',cls:'self',mark:{x:5,text:it('R')+sb('p')+'= '+it('R')+sb('0')+'+ '+it('r')+' = 5 Ω 时最大'}});
  var g=$('#genSvg',region),o={fz:30,fzs:24};
  if(g){
    g.innerHTML=circuitSVG('m',o)+
      '<g class="nreg" data-id="n1" data-name="电路图：N₁ 虚线框" data-step="2"><rect x="398" y="168" width="164" height="102" rx="12"/>'+T(572,192,'N','1',o,'start')+'</g>'+
      '<g class="nreg" data-id="n2" data-name="电路图：N₂ 虚线框" data-step="3"><rect x="244" y="46" width="472" height="226" rx="16"/>'+T(276,128,'N','2',o,'start')+'</g>'+
      '<g class="nreg" data-id="n3" data-name="电路图：N₃ 虚线框" data-step="4"><rect x="226" y="2" width="726" height="280" rx="20"/>'+T(862,44,'N','3',o,'start')+'</g>';
    $$('.nreg text',g).forEach(function(t){t.setAttribute('class','');});
  }
}

return {mount:function(sl){
  var region=$('.right',sl);if(!region) return [];
  buildStatic(region);
  return $$('.labhost',region).map(function(host){
    var L=makeLab(host,host.getAttribute('data-lab'),parseFloat(host.getAttribute('data-r'))||6);
    return {reveal:function(on){setTags(L,on);},stop:function(){stopSweep(L);},tick:function(dt){
      if(L.sweep){L.sweepT+=dt;var ph=(L.sweepT%10)/10,tri=ph<0.5?ph*2:2-ph*2;setR(L,RMIN+(RMAX-RMIN)*tri);}
      if(FLOW) L.flowEls.forEach(function(el,j){var I=Math.abs(L.flows[el.getAttribute('data-b')]||0),v=Math.min(560,150*I);
        L.off[j]=((L.off[j]||0)-v*dt)%28;el.style.strokeDashoffset=L.off[j];});
    }};
  });
}};
};
