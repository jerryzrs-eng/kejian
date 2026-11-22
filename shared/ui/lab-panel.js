Courseware.createLabPanel=function(options){
'use strict';
var {$,$$,numTxt,plot}=options.helpers;
function makeLab(host,key){
  var c=options.definitions[key];if(!c) throw new Error("Unknown lab: "+key);var x=c.x;
  var L={key:key,c:c,p:Object.assign({},c.p||{}),x:x?x.def:0,prev:null,tags:false,
    tab:host.getAttribute('data-tab')||(c.tabs?c.tabs[0][0]:'table'),hidden:{},focus:{},sel:c.graph?{row:c.graph[0]}:null,
    sweep:false,sweepT:0,st:{},cells:{}};
  var tabs=c.tabs||(c.rows&&c.graph?[['table','数据表'],['graph','函数图像']]:[]);
  var h='<div class="lab'+(c.rows?'':' nov')+'"><svg class="circ" viewBox="0 0 960 '+c.h+'"></svg>';
  if(x) h+='<div class="srow"><div class="rval">'+x.name+(x.sep===undefined?' = ':x.sep)+'<span class="rv"></span>'+(x.unit?' '+x.unit:'')+'</div>'+
    '<button class="sbtn" data-d="-1">−</button><input type="range" min="'+x.min+'" max="'+x.max+'" step="'+x.step+'"><button class="sbtn" data-d="1">+</button></div>';
  h+='<div class="crow"><div>'+tabs.map(function(t){return '<button class="tb'+(t[0]===L.tab?' on':'')+'" data-tab="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div><div>'+
    (c.btns||[]).map(function(b){return '<button class="tg2 bX" data-k="'+b.k+'"'+(b.title?' title="'+b.title+'" aria-label="'+b.title+'"':'')+'>'+b.label+'</button>';}).join('')+
    (c.tag?'<button class="tg2 bTags">'+c.tag+'</button>':'')+(x&&!c.noSweep?'<button class="tg2 bSweep">'+(x.time?'▶ 播放':'▶ 连续变化')+'</button>':'')+(c.defs?'<button class="tg2 bParam">参数</button>':'')+'</div></div>';
  if(c.rows){var rows='';
    c.rows.forEach(function(r){rows+='<tr data-row="'+r.k+'" class="t-'+r.cls+'"><td class="nm">'+r.name+'</td><td>'+(r.rel?'<span class="rel q"'+(r.compareWith?' hidden':'')+'>'+(r.compareWith?'':'?')+'</span>':'')+'</td>'+
      '<td class="cell"><span class="num"></span>'+(r.unit?'<span class="val-unit" hidden>'+r.unit+'</span>':'')+'<span class="arw"></span></td><td class="hd"><button class="hb" title="隐藏此行">✕</button></td></tr>';});
    h+='<div class="view"><div class="vtable"><div class="vstat"><div class="vs-l"></div><div class="vs-r"></div></div>'+
      '<table class="ltable"><colgroup><col><col style="width:'+(c.cw?c.cw[0]:250)+'px"><col style="width:'+(c.cw?c.cw[1]:230)+'px"><col style="width:60px"></colgroup>'+rows+'</table></div>'+
      (c.graph?'<div class="vgraph" style="display:none"><div class="gtitle"></div><svg class="plot" viewBox="0 0 960 330" style="height:330px"></svg></div>':'')+'</div>';}
  if(c.defs) h+='<div class="pdrawer">'+c.defs.map(function(d){return '<div class="prow" data-k="'+d[0]+'"><span class="pl">'+d[1]+'</span><button class="pb" data-d="-1">−</button><span class="pv"></span><button class="pb" data-d="1">+</button><span class="pu">'+d[2]+'</span></div>';}).join('')+
    '<div class="pfoot"><button class="pReset">恢复默认</button><button class="pClose">收起</button></div></div>';
  host.innerHTML=h+'</div>';
  L.root=host.firstChild;L.svg=$('svg.circ',L.root);L.range=$('input[type=range]',L.root);L.rv=$('.rv',L.root);
  L.gsvg=$('.vgraph svg',L.root);L.gtitle=$('.gtitle',L.root);
  $$('tr[data-row]',L.root).forEach(function(tr){var k=tr.getAttribute('data-row'),td=$('td.cell',tr);L.cells[k]={td:td,num:$('.num',td),unit:$('.val-unit',td),arw:$('.arw',td)};
    if(!c.graph||c.graph.indexOf(k)<0) td.classList.add('dis');});
  if(c.init) c.init(L);
  if(x){L.range.value=L.x;
    L.range.addEventListener('input',function(){stopSweep(L);setX(L,parseFloat(L.range.value));});
    $$('.sbtn',L.root).forEach(function(b){b.addEventListener('click',function(){stopSweep(L);var st=x.step*(x.big||5);setX(L,Math.round((L.x+st*b.getAttribute('data-d'))/x.step)*x.step);});});}
  $$('.tb',L.root).forEach(function(b){b.addEventListener('click',function(){setTab(L,b.getAttribute('data-tab'));});});
  $$('.bX',L.root).forEach(function(b){var k=b.getAttribute('data-k'),d=c.btns.filter(function(q){return q.k===k;})[0];
    b.addEventListener('click',function(){if(d.act){c.act(L,k);return;}L.st[k]=!L.st[k];b.classList.toggle('on',L.st[k]);if(d.on) b.textContent=L.st[k]?d.on:d.label;updateLab(L,'btn');});});
  var q=$('.bTags',L.root);if(q) q.addEventListener('click',function(){setTags(L,!L.tags);});
  q=$('.bSweep',L.root);if(q) q.addEventListener('click',function(){if(L.sweep) stopSweep(L); else startSweep(L);});
  if(c.defs){
    $('.bParam',L.root).addEventListener('click',function(){var d=$('.pdrawer',L.root);d.classList.toggle('open');$('.bParam',L.root).classList.toggle('on',d.classList.contains('open'));});
    $('.pClose',L.root).addEventListener('click',function(){$('.pdrawer',L.root).classList.remove('open');$('.bParam',L.root).classList.remove('on');});
    $('.pReset',L.root).addEventListener('click',function(){L.p=Object.assign({},c.p);L.st.t=0;L.st.run=0;showParams(L);updateLab(L,'param');});
    $$('.prow',L.root).forEach(function(row){var k=row.getAttribute('data-k'),d=c.defs.filter(function(z){return z[0]===k;})[0];
      $$('.pb',row).forEach(function(b){b.addEventListener('click',function(){
        var v=Math.round((L.p[k]+d[5]*b.getAttribute('data-d'))*100)/100;L.p[k]=Math.max(d[3],Math.min(d[4],v));L.st.t=0;L.st.run=0;showParams(L);updateLab(L,'param');});});});
    showParams(L);}
  $$('td.cell',L.root).forEach(function(td){td.addEventListener('click',function(){
    if(td.classList.contains('dis')) return;var k=td.parentNode.getAttribute('data-row');L.sel={row:k};setFocus(L,k,'on');setTab(L,'graph');});});
  $$('td.nm',L.root).forEach(function(td){td.addEventListener('click',function(){setFocus(L,td.parentNode.getAttribute('data-row'));});});
  $$('.hb',L.root).forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();hideRow(L,b.parentNode.parentNode.getAttribute('data-row'),true);});});
  L.svg.addEventListener('click',function(e){var g=e.target.closest&&e.target.closest('.el');if(g&&L.cells[g.getAttribute('data-el')]) focusFromGraphic(L,g.getAttribute('data-el'));});
  updateLab(L,'init');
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
function focusFromGraphic(L,key){
  if(options.onGraphicSelect) options.onGraphicSelect(L,key,{hideRow:hideRow,setTab:setTab,setFocus:setFocus});
  else setFocus(L,key);
}
function hideRow(L,key,hide){
  L.hidden[key]=hide;$('tr[data-row="'+key+'"]',L.root).classList.toggle('hid',hide);
  if(hide&&Object.prototype.hasOwnProperty.call(L.focus,key)){delete L.focus[key];paintFocus(L);}
  renderStat(L);
}
// A comparison spans two adjacent rows only while both are in view.
function renderComparisons(L){
  L.c.rows.forEach(function(row){
    if(!row.compareWith) return;
    var label=$('tr[data-row="'+row.k+'"] .rel',L.root);
    var paired=$('tr[data-row="'+row.compareWith+'"] td:nth-child(2)',L.root);
    var show=L.tags&&!L.hidden[row.k]&&!L.hidden[row.compareWith];
    label.parentNode.rowSpan=show?2:1;
    paired.hidden=show;
    label.hidden=!show;
  });
}
function renderStat(L){
  if(!L.c.rows) return;
  renderComparisons(L);
  var ks=L.c.rows.map(function(r){return r.k;}).filter(function(k){return L.hidden[k];}),fk=Object.keys(L.focus);
  var l=$('.vs-l',L.root),r=$('.vs-r',L.root);
  l.innerHTML=ks.length?'已隐藏 '+ks.length+' 行<button class="all">全部显示</button>':'';
  r.innerHTML=fk.length?'高亮'+fk.map(function(k){return '<span class="dotc fc'+L.focus[k]+'"></span>';}).join('')+'<button class="clr">清除高亮</button>':'';
  var all=$('.all',l);if(all) all.addEventListener('click',function(){ks.forEach(function(k){L.hidden[k]=false;$('tr[data-row="'+k+'"]',L.root).classList.remove('hid');});renderStat(L);});
  var clr=$('.clr',r);if(clr) clr.addEventListener('click',function(){L.focus={};paintFocus(L);renderStat(L);});
}
function showParams(L){$$('.prow',L.root).forEach(function(row){var k=row.getAttribute('data-k');$('.pv',row).textContent=String(L.p[k]).replace('-','−');});}
function setX(L,v){var x=L.c.x;L.x=Math.max(x.min,Math.min(x.max,v));L.range.value=L.x;updateLab(L,'slide');}
function updateLab(L,mode){
  var c=L.c,sol=c.calc?c.calc(L):{},ch=false;
  if(L.rv) L.rv.innerHTML=c.x.fmt?c.x.fmt(L.x):L.x.toFixed(c.x.dec===undefined?1:c.x.dec).replace('-','−');
  if(c.rows){
    function diff(k){var a=sol[k],b=L.prev?L.prev[k]:a;return typeof a==='number'&&typeof b==='number'?(Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a))?0:a-b):0;}
    if(mode==='slide'&&L.prev) c.rows.forEach(function(r){if(diff(r.k)) ch=true;});
    c.rows.forEach(function(r){var cell=L.cells[r.k],v=sol[r.k],d;cell.num.innerHTML=typeof v==='string'?v:numTxt(r,v);
      if(cell.unit) cell.unit.hidden=typeof v!=='number';
      if(r.sg) cell.num.className='num'+(typeof v==='number'&&Math.abs(v)>=5e-4?(v>0?' sP':' sM'):'');
      if(mode!=='slide'){if(mode!=='drag') {cell.arw.textContent='';cell.arw.className='arw';}return;}
      if(!ch||typeof v!=='number') return;
      d=diff(r.k);cell.arw.textContent=d?(d>0?'↑':'↓'):'—';cell.arw.className='arw'+(d?'':' zero');});
    if(L.tags) c.rows.forEach(function(r){if(typeof r.rel==='function'){var q=$('tr[data-row="'+r.k+'"] .rel',L.root);if(q) q.innerHTML=r.rel(L);}});
  }
  L.prev=sol;
  if(c.svg) L.svg.innerHTML=c.svg(L,sol);
  paintFocus(L);
  if(L.tab==='graph'&&c.graph) drawGraph(L);
}
function drawGraph(L){
  var c=L.c,row=L.sel.row,x=c.x,r=c.rows.filter(function(z){return z.k===row;})[0];
  plot(L.gsvg,{h:330,x0:x.min,x1:x.max,cur:L.x,xl:c.xl,yl:c.yl[row],f:r.f,fn:function(X){var o=L.x,v;L.x=X;v=c.calc(L)[row];L.x=o;return v;}});
  L.gtitle.innerHTML=r.gt||r.name.replace(/ \/ .*$/,'');
}
function setTab(L,t){L.tab=t;$$('.tb',L.root).forEach(function(b){b.classList.toggle('on',b.getAttribute('data-tab')===t);});
  if(L.c.tabs){if(L.c.resetTagsOnTab) setTags(L,false);updateLab(L,'tab');return;}
  $('.vtable',L.root).style.display=t==='table'?'':'none';var graph=$('.vgraph',L.root);if(graph) graph.style.display=t==='graph'?'':'none';if(t==='graph'&&L.c.graph) drawGraph(L);}
function setTags(L,on){L.tags=on;L.root.classList.toggle('tags-on',on);var b=$('.bTags',L.root);if(b) b.classList.toggle('on',on);
  if(L.c.rows) $$('tr[data-row]',L.root).forEach(function(tr){var k=tr.getAttribute('data-row'),r=L.c.rows.filter(function(z){return z.k===k;})[0],s=$('.rel',tr);
    if(!s) return;s.className='rel '+(on?r.cls:'q');s.innerHTML=on?(typeof r.rel==='function'?r.rel(L):r.rel):(r.compareWith?'':'?');});
  if(L.c.rows) renderComparisons(L);
}
function startSweep(L){var x=L.c.x;if(x.time&&L.x>=x.max-1e-9) setX(L,x.min);L.sweep=true;L.sweepT=(L.x-x.min)/(x.max-x.min)*4;$('.bSweep',L.root).classList.add('on');$('.bSweep',L.root).textContent=x.time?'■ 暂停':'■ 停止';}
function stopSweep(L){if(!L.sweep) return;L.sweep=false;$('.bSweep',L.root).classList.remove('on');$('.bSweep',L.root).textContent=L.c.x.time?'▶ 播放':'▶ 连续变化';}



function activity(L){return {
  reveal:function(on){setTags(L,on);},
  stop:function(){stopSweep(L);},
  tick:function(dt){var x=L.c.x;
    if(L.sweep){if(x.time){var q=dt*(x.rate||1);if(L.x+q>=x.max){setX(L,x.max);stopSweep(L);}else setX(L,L.x+q);}
      else{L.sweepT+=dt;var ph=(L.sweepT%8)/8,tri=ph<0.5?ph*2:2-ph*2;setX(L,x.min+(x.max-x.min)*tri);}}
    if(L.c.tick) L.c.tick(L,dt);
  }
};}
return {mount:makeLab,activity:activity,update:updateLab,setX:setX,setTab:setTab,setTags:setTags,hideRow:hideRow,stop:stopSweep,start:startSweep};
};
