// 光学图示按节注册，课件启动时统一挂载。保留共享舞台与图形基元。
Courseware.light = {};
Courseware.chapters["sc1.4-light-foundation"] = function(api) {
'use strict';
const {$,$$,go,indexOf,it,n1,ah,tx} = api;
function su(s,cj){return '<tspan font-size="68%" dy="10"'+(cj?' class="cj"':'')+'>'+s+'</tspan><tspan dy="-10">​</tspan>';}
function sb(b,s,cj){return it(b)+su(s,cj);}
function FR(a,b){return '<span class="fr"><span>'+a+'</span><span>'+b+'</span></span>';}
/* 箭头：c 取 P（正方向，红）/ M（负方向，蓝）/ Z（灰）/ A（本页重点色） */
function arr(x1,y1,x2,y2,c,lab,o){o=o||{};var dx=x2-x1,dy=y2-y1,l=Math.sqrt(dx*dx+dy*dy);if(l<3) return '';
  var hs=Math.min(o.hs||15,l*.5),ux=dx/l,uy=dy/l,A=c==='A';
  return '<path class="'+(A?'acs':'a'+c)+'" style="stroke-width:'+(o.w||6)+'" d="M'+n1(x1)+' '+n1(y1)+'L'+n1(x2-ux*hs*1.3)+' '+n1(y2-uy*hs*1.3)+'"/>'+
    ah(x2-ux*hs,y2-uy*hs,Math.atan2(dy,dx)*180/Math.PI,hs,A?'acf':'f'+c)+(lab?tx((x1+x2)/2+(o.lx||0),(y1+y2)/2+(o.ly||0),lab,A?'tA':'t'+c,o.fs||38):'');}
function dash(d){return '<path class="gy dash" d="'+d+'"/>';}
function dot(x,y,r,c){return '<circle class="'+(c||'ink')+'" cx="'+n1(x)+'" cy="'+n1(y)+'" r="'+(r||8)+'"/>';}
function dim(x1,x2,y,lab,lc,tc){return '<path class="'+(lc||'gy')+'" d="M'+n1(x1)+' '+(y-11)+'v22M'+n1(x2)+' '+(y-11)+'v22M'+n1(x1)+' '+y+'H'+n1(x2)+'"/>'+tx((x1+x2)/2,y-16,lab,tc||'tx',38);}
/* ================= 光：通用绘图 ================= */
const D2R=Math.PI/180, PI2=2*Math.PI;
/* 光线：c 取 I（墨色）/ A（本页重点色）/ G（灰） */
function ray(x0,y0,x1,y1,c,o){o=o||{};var k=o.at||.55,cl=c==='A'?'acl':c==='G'?'gy':'wr',hc=c==='A'?'acf':c==='G'?'fZ':'ink';
  return '<g'+(o.op!==undefined?' style="opacity:'+o.op.toFixed(2)+'"':'')+'><path class="'+cl+'" d="M'+n1(x0)+' '+n1(y0)+'L'+n1(x1)+' '+n1(y1)+'"/>'+(o.noh?'':ah(x0+(x1-x0)*k,y0+(y1-y0)*k,Math.atan2(y1-y0,x1-x0)*180/Math.PI,o.hs||14,hc))+'</g>';}
/* 圆弧：d0、d1 为屏幕方向角（弧度），画劣弧 */
function arcA(cx,cy,r,d0,d1,cls){var dd=((d1-d0)%PI2+PI2)%PI2;return '<path class="'+(cls||'gy')+'" d="M'+n1(cx+r*Math.cos(d0))+' '+n1(cy+r*Math.sin(d0))+'A'+r+' '+r+' 0 0 '+(dd<Math.PI?1:0)+' '+n1(cx+r*Math.cos(d1))+' '+n1(cy+r*Math.sin(d1))+'"/>';}
var UP=-Math.PI/2,DN=Math.PI/2;
/* 波长（nm）对应的颜色 */
function wl(l){var r=0,g=0,b=0,f;
  if(l<440){r=(440-l)/60;b=1;}else if(l<490){g=(l-440)/50;b=1;}else if(l<510){g=1;b=(510-l)/20;}else if(l<580){r=(l-510)/70;g=1;}else if(l<645){r=1;g=(645-l)/65;}else r=1;
  f=l<420?.3+.7*(l-380)/40:l>700?.3+.7*(780-l)/80:1;
  return 'rgb('+[r,g,b].map(function(v){return Math.round(255*Math.pow(Math.max(0,v*f),.8));}).join(',')+')';}
function ruler(x0,pxmm,n,y,step){var s='<path class="gy" d="M'+x0+' '+y+'H'+(x0+n*pxmm)+'"/>',i,d='';
  for(i=0;i<=n;i++) d+='M'+n1(x0+i*pxmm)+' '+y+'v'+(i%step?8:16);
  s+='<path class="gy" d="'+d+'"/>';for(i=0;i<=n;i+=step) s+=tx(x0+i*pxmm,y+48,i,'tg',30);
  return s+tx(x0+n*pxmm+52,y+48,'mm','tg',30);}
var MAPS={c4:[['r1','光的折射'],['t1','全反射'],['i1','光的干涉'],['m1','实验：用双缝干涉测量光的波长'],['d1','光的衍射'],['z1','光的偏振　激光']]};
function buildStatic(root){
  $$('.secMap',root).forEach(function(m){(MAPS[m.getAttribute('data-map')]||[]).forEach(function(a,i){
      m.insertAdjacentHTML('beforeend','<button class="sec" data-sid="'+a[0]+'"><b>'+(a[2]||i+1)+'</b>'+a[1]+'</button>');});
    m.addEventListener('click',function(e){var b=e.target.closest('.sec');if(!b) return;var i=indexOf(b.getAttribute('data-sid'));if(i>=0) go(i,0);});});
}

function gradient(id, stops, vertical = false) {
  return `<defs><linearGradient id="${id}" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">` +
    stops.map(([offset,color,opacity=1]) =>
      `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`
    ).join('') + '</linearGradient></defs>';
}

// 两节光学实验共用同一支激光笔、拖动手势与复位按钮。
function laser(deg,under,max=under?47:80) {
  const body = helpers.uid(), grip = helpers.uid();
  const a = (under?180:0)-deg;
  return gradient(body,[[0,'#18293e'],[.12,'#40556a'],[.34,'#889aab'],[.46,'#4c6579'],[.84,'#1b2a3c'],[1,'#122033']]) +
    gradient(grip,[[0,'#526070'],[.23,'#d9e4e6'],[.4,'#f7fbff'],[.64,'#9eafb9'],[1,'#334657']]) +
    `<g transform="translate(480 340) rotate(${a})" data-emitter="">
      <g fill="none" stroke="var(--acc)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
        ${deg>1 ? '<path d="M39 -290L47 -282L37 -276"/>' : ''}
        ${deg<max ? '<path d="M-39 -290L-47 -282L-37 -276"/>' : ''}
      </g>
      <rect x="-40" y="-335" width="80" height="148" rx="32" fill="transparent"/>
      <rect x="-23" y="-320" width="52" height="111" rx="14" fill="#16334c" opacity=".17"/>
      <rect x="-26" y="-325" width="52" height="113" rx="12" fill="url(#${body})" stroke="#132a40" stroke-width="2"/>
      <rect x="-20" y="-224" width="40" height="24" rx="5" fill="url(#${grip})"/>
      <rect x="-27" y="-238" width="54" height="22" rx="4" fill="url(#${body})" stroke="#101f33" stroke-width="2"/>
      <path d="M-25-233H25M-25-227H25M-25-221H25" stroke="#d2dde3" opacity=".4" stroke-width="2"/>
      <rect x="-26" y="-310" width="52" height="8" fill="url(#${grip})"/>
      <circle cx="0" cy="-271" r="15" fill="#102436" stroke="#91a7b8" stroke-width="2"/>
      <circle cx="0" cy="-271" r="9" fill="#30cba4"/>
      <circle cx="-2" cy="-274" r="3" fill="#d3fff4"/>
      <rect x="-10" y="-203" width="20" height="6" rx="3" fill="var(--ink)"/>
    </g>`;
}

function trackEmitter(svg,move) {
  let active=null;
  svg.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || !e.target.closest('[data-emitter]')) return;
    e.preventDefault();
    svg.setPointerCapture(e.pointerId);
    active=e.pointerId;
    svg.classList.add('dragging');
  });
  svg.addEventListener('pointermove',e=>{
    if(e.pointerId!==active) return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    move(p);
  });
  function stop() {
    if(active!==null && svg.hasPointerCapture(active)) svg.releasePointerCapture(active);
    active=null;
    svg.classList.remove('dragging');
  }
  svg.addEventListener('lostpointercapture',stop);
  return stop;
}
const resetButton=`<button class="opt-reset" data-reset type="button" title="复位" aria-label="复位">
        <svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5 5v8h8M5 13A11.5 11.5 0 1 1 6 22"/></svg>
      </button>`;
let serial = 0;
const helpers = {laser,trackEmitter,resetButton,tx,it,sb,n1,ah,arr,dot,dash,dim,ray,arcA,wl,ruler,D2R,UP,DN,FR,gradient,
  uid:()=> 'optics-' + (++serial)};
const scenes = Object.assign({}, ...Object.values(Courseware.light).map(build => build(helpers)));

// 专用实验自行挂载。其余图示沿用主线的分步预设和单组控件。
function mountScene(host) {
  // 编辑器恢复旧草稿时，复制页可能仍使用旧实验名。
  let key = host.dataset.lab;
  if (!host.dataset.steps) {
    if (key === 'oil' && host.hasAttribute('data-x')) key = 'oilCalc';
    if (key === 'tir' && !host.hasAttribute('data-hide')) key = 'critical';
    if (key === 'fringe2') key = 'compare';
    if (key === 'pat') key = 'grating';
  }
  const scene = scenes[key];
  if (scene.mount) return scene.mount(host);
  const {range, choices, label} = scene;
  const state = {step:0, x:range?.value, choice:choices?.[0][0]};
  let control = '';
  if (range) {
    control = `<label class="opt-control">
      <span>${range.label}</span>
      <input type="range" min="${range.min}" max="${range.max}" step="${range.step}">
      <output></output></label>`;
  } else if (choices) {
    control = '<div class="opt-options" role="group">' + choices.map(([value, text]) =>
      `<button type="button" data-choice="${value}">${text}</button>`).join('') + '</div>';
  }
  const bench = control && host.closest('.tir');
  if (bench) control = `<div class="opt-controls">${control}${resetButton}</div>`;
  host.innerHTML = `<div class="lab${bench?' bench':''}">
    <svg class="optic" viewBox="0 0 960 680" role="img"></svg>
    <div class="opt-note"></div>${control}</div>`;
  const svg = $('svg',host), note = $('.opt-note',host);
  const slider = $('input',host), output = $('output',host);
  const buttons = $$('[data-choice]',host);
  svg.setAttribute('aria-label', label);
  if (choices) $('.opt-options',host).setAttribute('aria-label',label);
  if (slider) slider.setAttribute('aria-label',$('.opt-control span',host).textContent);
  function render() {
    if (slider) {
      slider.value = state.x;
      output.innerHTML = range.format(state.x);
      slider.setAttribute('aria-valuetext',output.textContent);
      slider.style.setProperty('--position',100*(state.x-range.min)/(range.max-range.min)+'%');
    }
    for (const button of buttons)
      button.setAttribute('aria-pressed',button.dataset.choice === state.choice);
    const frame = scene.draw(state);
    svg.innerHTML = frame.svg;
    note.innerHTML = frame.note || '';
  }
  if (slider) {
    slider.addEventListener('input',() => {state.x = slider.valueAsNumber; render();});
    // 拖动结束后将方向键交还翻页笔，Tab 聚焦时仍可用键盘微调。
    slider.addEventListener('pointerup',() => slider.blur());
  }
  for (const button of buttons) button.addEventListener('click',() => {
    state.choice = button.dataset.choice;
    render();
  });
  function show(step) {
    state.step = step;
    if (scene.preset) Object.assign(state,scene.preset(step));
    render();
  }
  $('[data-reset]',host)?.addEventListener('click',()=>show(state.step));
  const stop = scene.drag ? trackEmitter(svg,p=>{
    const x=scene.drag(p);
    if (x!==state.x) { state.x=x; render(); }
  }) : undefined;
  show(0);
  return {stop,onStep({step,editing}) {
    const last = Number(host.dataset.steps || 3);
    const next = editing ? last : Math.min(step,last);
    if (state.step !== next) show(next);
  }};
}
return {mount(slide) {
  const region = $('.right',slide);
  if (!region) return [];
  buildStatic(region);
  return $$('.labhost',region).map(mountScene);
}};
};
