Courseware.chapters['sc2.4-electromagnetic-oscillations'] = function (api) {
  'use strict';
  const { $, $$, n1, tx } = api;
  const turn = 2 * Math.PI;
  const view = { yaw: 0.25, pitch: 0.31 };
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const {state, sensorVoltage} = Courseware.oscillationPhysics;
  const wire = d => `<path class="scene-line" d="${d}"/>`;
  const axis = d => `<path class="axis" d="${d}"/>`;
  const stroke = (points, cls) => `<path class="${cls}" d="${points.map(([x,y], k) => (k ? 'L' : 'M') + n1(x) + ' ' + n1(y)).join(' ')}"/>`;
  const label = (x, y, s, cls = 'scene-label', anchor = 'middle') => tx(x, y, s, cls, 36, anchor);
  const dot = (x, y, r, cls) => `<circle class="${cls}" cx="${n1(x)}" cy="${n1(y)}" r="${r}"/>`;

  function phaseOf(lab) {
    if (lab.key === 'discharge') return lab.x / 400;
    if (lab.key === 'recharge') return 0.25 + lab.x / 400;
    return lab.x / 100;
  }

  function arrow(x1, y1, x2, y2, cls, width = 4, head = 12) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 1) return '';
    const dx = (x2 - x1) / len, dy = (y2 - y1) / len;
    const h = Math.min(head, len * 0.48), w = h * 0.55;
    const bx = x2 - dx * h, by = y2 - dy * h;
    return `<g class="${cls}"><path d="M${n1(x1)} ${n1(y1)} L${n1(bx)} ${n1(by)}" stroke="currentColor" fill="none" stroke-width="${width}" stroke-linecap="round"/><path d="M${n1(x2)} ${n1(y2)} L${n1(bx - dy*w)} ${n1(by + dx*w)} L${n1(bx + dy*w)} ${n1(by - dx*w)} Z"/></g>`;
  }

  function charge(x, y, value) {
    if (!value) return '';
    return `<g opacity="${n1(0.4 + 0.6 * Math.abs(value))}">${label(x, y, value > 0 ? '+' : '−', 'charge ' + (value > 0 ? 'positive' : 'negative'))}</g>`;
  }

  function sampleTrace(x0, width, y0, amp, end, value, cls) {
    const count = Math.ceil(240 * end);
    const points = Array.from({length: count + 1}, (_, k) => {
      const t = count ? end * k / count : 0;
      return [x0 + width*t, y0 - amp*value(t)];
    });
    const [x, y] = points[points.length - 1];
    return stroke(points, 'trace ' + cls) + dot(x, y, 6, cls);
  }

  function scopeDiagram(lab) {
    const source = lab.tab === 'source', coil = lab.tab === 'coil';
    const t = lab.x / 100;
    const q = coil ? sensorVoltage(t) : source ? 1 : 0;
    let s = wire('M390 111V68H180V141 M180 251V312H782V241 M782 218V68H518V111');
    let winding = 'M180 141';
    for (let k = 0; k < 5; k++) winding += ' a12 11 0 0 0 0 22';
    s += wire(winding) + label(123, 209, 'L', 'symbol');
    s += wire('M454 163V220 M411 220H497 M411 242H497 M454 242V312');
    s += wire('M744 218H820 M761 241H803');
    s += label(846, 242, 'E', 'symbol') + label(374, 246, 'C', 'symbol');
    s += wire('M454 186H609V209 M609 267V312');
    s += dot(609, 238, 29, 'contact') + label(609, 251, 'V', 'symbol');
    s += dot(454,186,4.5,'junction') + dot(454,312,4.5,'junction') + dot(609,312,4.5,'junction');
    s += wire(coil ? 'M454 163L390 111' : source ? 'M454 163L518 111' : 'M454 163V82');
    s += dot(390,111,6,'contact') + dot(518,111,6,'contact') + dot(454,163,6,'contact');
    s += label(432, 116, 'S', 'symbol', 'end');
    s += charge(516, 214, q) + charge(516, 273, -q);
    const x0 = 123, trigger = 222, end = 851, cy = 504, amp = 93;
    s += '<rect class="plot-frame" x="54" y="350" width="852" height="298" rx="12"/>';
    s += axis(`M${x0} 614V378m-6 12 6 -12 6 12 M${x0} ${cy}H877m-12 -6 12 6 -12 6`);
    s += label(101,395,'u','symbol') + label(878,548,'t','symbol') + label(97,543,'O','symbol');
    const initial = source || coil ? 1 : 0;
    s += stroke([[x0,cy-amp*initial],[trigger,cy-amp*initial]],'trace scope-trace');
    s += sampleTrace(trigger,end-trigger,cy,amp,t,coil ? sensorVoltage : () => initial,'scope-trace');
    return s;
  }

  // Parallel projection. Model axes are x right, y up, z toward the observer.
  function circuitModel(lab, compact) {
    const {q,i} = state(phaseOf(lab));
    const {yaw,pitch} = lab.st;
    const cy = compact ? 157 : 245, half = compact ? 172 : 218;
    const height = compact ? 92 : 160, gap = compact ? 33 : 51;
    const winding = compact ? 51 : 90, r = compact ? 28 : 47, turns = compact ? 4 : 5;
    const lx = -half, cx = half;
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    function project(x,y,z = 0) {
      return [478 + x*cyaw + z*syaw, cy - y*cp + (-x*syaw + z*cyaw)*sp];
    }
    function wire3(points) { return stroke(points.map(p => project(...p)), 'scene-line'); }
    function vector(a,b,cls,width,head) { return arrow(...project(...a), ...project(...b), cls, width, head); }
    function plate(y) {
      const rx = compact ? 45 : 62, rz = compact ? 26 : 40;
      const points = [[cx-rx,y,-rz],[cx+rx,y,-rz],[cx+rx,y,rz],[cx-rx,y,rz]];
      return `<polygon class="plate-face" points="${points.map(p => project(...p).map(n1).join(',')).join(' ')}"/>`;
    }

    let s = wire3([[cx,gap,0],[cx,height,0],[lx,height,-r],[lx,winding,-r]]);
    s += wire3([[lx,-winding,-r],[lx,-height,-r],[cx,-height,0],[cx,-gap,0]]);
    const [lxScreen, ly] = project(lx,0,0), [cxScreen, py] = project(cx,0,0);
    s += label(lxScreen - r - 39, ly + 14, 'L', 'symbol');
    s += label(cxScreen + (compact ? 117 : 145), py + 13, 'C', 'symbol');

    // A top-to-bottom current winds with its magnetic moment pointing up (+y).
    const back = [], front = [];
    function addWinding(points, near) {
      (near ? front : back).push(stroke(points, near ? 'coil-wire' : 'coil-wire far'));
    }
    for (let k = 0; k < turns * 2; k++) {
      const pts = [];
      for (let j = 0; j <= 24; j++) {
        const fraction = (k + j/24) / (2 * turns);
        const theta = Math.PI/2 + turn*turns*fraction;
        pts.push(project(lx + r*Math.cos(theta), winding*(1-2*fraction), -r*Math.sin(theta)));
      }
      // Split each half-turn further at the side, for correct axial-arrow occlusion.
      addWinding(pts.slice(0,13), k % 2 === 1);
      addWinding(pts.slice(12), k % 2 === 0);
    }
    s += back.join('');
    if (i) {
      const end = -i * (compact ? 41 : 68);
      s += '<g class="field-layer">' + vector([lx,-end,0],[lx,end,0],'magnetic',5,14)
        + label(lxScreen + r + 30, ly + 12, 'B', 'symbol magnetic') + '</g>';
    }
    s += front.join('') + plate(-gap);
    if (q) {
      const length = q * (gap - (compact ? 9 : 13));
      let field = '';
      for (const x of [-27,0,27]) field += vector([cx+x,length,0],[cx+x,-length,0],'electric',3,10);
      s += '<g class="field-layer">' + field + label(cxScreen - (compact ? 78 : 96),py+10,'E','symbol electric') + '</g>';
    }
    s += plate(gap);
    // The terminal touches the exposed face of the upper plate.
    s += wire3([[cx,height,0],[cx,gap,0]]);
    const [px,uy] = project(cx,gap,0), [,by] = project(cx,-gap,0);
    s += charge(px + (compact ? 73 : 98),uy+12,q) + charge(px+(compact ? 73 : 98),by+12,-q);
    if (i) {
      const offset = (compact ? 54 : 75) * Math.abs(i);
      const y = height + (compact ? 15 : 18);
      const start = -Math.sign(i)*offset, finish = -start;
      s += vector([start,y,-r/2],[finish,y,-r/2],'amps',5,15);
      const [ax,ay] = project(0,y,-r/2);
      s += label(ax,ay-12,'i','symbol amps');
    }
    return s;
  }

  function meter(x,y,name,value,cls) {
    const width = 315;
    let s = label(x,y,name,'scene-label','start') + stroke([[x,y+36],[x+width,y+36]],'meter-track');
    if (value) s += `<path class="meter-fill ${cls}" d="M${x} ${y+36}h${n1(width*Math.abs(value))}"/>`;
    return s;
  }
  function detailDiagram(lab) {
    const {q,i} = state(phaseOf(lab));
    return circuitModel(lab,false) + meter(94,525,'极板电荷量大小',q,'electric') + meter(548,525,'电流大小',i,'amps');
  }
  function cycleDiagram(lab) {
    const end = phaseOf(lab), x0 = 115, w = 716, amp = 63, ibase = 354, qbase = 541;
    let s = circuitModel(lab,true);
    for (let k = 0; k < 5; k++) {
      const x = x0 + w*k/4;
      if (k) s += `<path class="guide" d="M${x} 278V616"/>`;
      s += label(x,662,'abcde'[k],'symbol');
    }
    for (const [name,y,cls] of [['i',ibase,'amps'],['q',qbase,'electric']]) {
      s += axis(`M${x0} ${y+76}V${y-83}m-5 12 5 -12 5 12 M${x0} ${y}H874m-12 -5 12 5 -12 5`);
      s += label(85,y-54,name,'symbol '+cls) + label(887,y+34,'t','symbol') + label(83,y+30,'O','symbol');
    }
    const x = x0 + w*end;
    s += `<path class="phase-cursor" d="M${n1(x)} 279V616"/>`;
    s += sampleTrace(x0,w,ibase,amp,end,p=>state(p).i,'amps');
    s += sampleTrace(x0,w,qbase,amp,end,p=>state(p).q,'electric');
    return s;
  }

  const progress = {min:0,max:100,step:1,big:1,def:0,dec:0,sep:'　',unit:'%',time:true,rate:13};
  const reset = {k:'reset',label:'复位',act:true};
  const stages = ['a','b','c','d','e'];
  function init(lab) {
    Object.assign(lab.st,view,{step:0});
    lab.svg.setAttribute('role','img');
    lab.range.setAttribute('aria-label',lab.c.x.name);
    for (const b of $$('.sbtn',lab.root)) b.setAttribute('aria-label',+b.dataset.d < 0 ? '减小进度' : '增大进度');
  }
  function resetLab(lab) {
    panels.stop(lab);
    Object.assign(lab.st,view);
    if (lab.key === 'scope') panels.setTab(lab,'open');
    panels.setTags(lab,false);
    panels.setX(lab,0);
  }
  function scopeControls(lab) {
    const enabled = lab.tab === 'coil';
    for (const b of $$('.tb',lab.root)) {
      b.disabled = b.dataset.tab === 'coil' && lab.tab === 'open';
      b.setAttribute('aria-pressed',String(b.dataset.tab === lab.tab));
    }
    lab.svg.setAttribute('aria-label','电压传感器并联在电容器两端。' +
      (enabled ? '开关接线圈，记录放电电压。' : lab.tab === 'source' ? '开关接电源，电容器已充电。' : '开关断开。'));
    return scopeDiagram(lab);
  }
  function connect(lab,side) {
    panels.stop(lab);
    panels.setTab(lab,side);
    panels.setX(lab,0);
    if (side === 'coil') panels.start(lab);
  }
  function snap(lab,value) {
    panels.stop(lab);
    panels.setX(lab,value);
  }
  function phaseControls(lab) {
    for (const btn of $$('.tb',lab.root)) {
      const selected = Math.abs(lab.x - stages.indexOf(btn.dataset.tab)*25) < 0.001;
      btn.classList.toggle('on',selected);
      btn.setAttribute('aria-pressed',String(selected));
    }
    return cycleDiagram(lab);
  }
  const detail = {h:623,btns:[reset],tag:'显示场',init,act:resetLab,svg:detailDiagram};
  const definitions = {
    scope:{h:672,x:{...progress,name:'记录进度'},tabs:[['source','接电源'],['coil','接线圈']],btns:[reset],init,act:resetLab,svg:scopeControls},
    discharge:{...detail,x:{...progress,name:'放电进度'}},
    recharge:{...detail,x:{...progress,name:'充电进度'}},
    cycle:{...detail,h:686,x:{...progress,name:'振荡进度',rate:8},tabs:stages.map(k=>[k,k]),svg:phaseControls}
  };
  const helpers = {api,label,dot,wire,axis,stroke,arrow,meter,circuitModel,sampleTrace,
    progress,turn,n1,physics:Courseware.oscillationPhysics};
  // All chapter diagrams share the approved teaching panel and its timeline.
  function curve(x, y, width, amplitude, fn, cls = 'electric', end = 1) {
    const count = Math.max(1,Math.ceil(480*end));
    const points = Array.from({length:count+1},(_,k)=>{
      const t = end*k/count;
      return [x+width*t,y-amplitude*fn(t)];
    });
    return stroke(points,'trace '+cls);
  }
  function box(x,y,w,h,text,selected=false) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" class="${selected ? 'em-selected' : 'plot-frame'}"/>`
      + label(x+w/2,y+h/2+13,text);
  }
  function axes(y,amp,symbol,timeLabel='t') {
    return axis(`M100 ${y+amp+14}V${y-amp-26}m-6 13 6 -13 6 13 M100 ${y}H875m-14 -6 14 6 -14 6`)
      + label(69,y-amp+1,symbol,'symbol') + label(890,y+40,timeLabel,'symbol');
  }
  Object.assign(helpers,{curve,box,axes});
  const later = Object.assign({},Courseware.oscillationLessons(helpers),
    Courseware.fieldLessons(helpers),Courseware.spectrumLessons(helpers));
  for (const c of Object.values(later)) {
    if (c.x) {
      c.btns = [...(c.btns || []),...(c.presets || []).map(p=>({...p,act:true})),reset];
      c.act = (lab,key)=>{
        const preset=c.presets?.find(p=>p.k===key);
        if (preset) { snap(lab,preset.x); return; }
        panels.stop(lab);
        Object.assign(lab.st,view);
        if (lab.key==='induction') {
          lab.st.removeLoop=false;
          $('[data-k=removeLoop]',lab.root).classList.remove('on');
        }
        panels.setTags(lab,false);
        if (lab.c.tabs) panels.setTab(lab,lab.c.tabs[0][0]);
        panels.setX(lab,lab.c.x.def);
      };
    }
    c.init = lab=>{
      Object.assign(lab.st,view,{step:0});
      lab.svg.setAttribute('role','img');
      lab.svg.setAttribute('aria-label',lab.root.closest('.slide').dataset.title);
      if (lab.range) lab.range.setAttribute('aria-label',lab.c.x.aria || lab.c.x.name.replace(/<[^>]+>/g,''));
      for (const b of $$('.sbtn',lab.root)) b.setAttribute('aria-label',+b.dataset.d < 0 ? '减小' : '增大');
    };
  }
  Object.assign(definitions,later);
  const panels = Courseware.createLabPanel({definitions,helpers:api});

  function orbit(lab) {
    const svg = lab.svg;
    svg.classList.add('orbit');
    svg.setAttribute('aria-label',lab.root.closest('.slide').dataset.title+'，可拖动转动视角');
    let last = null;
    svg.addEventListener('pointerdown',e=>{
      if (e.button !== 0 || last) return;
      last = {x:e.clientX,y:e.clientY,id:e.pointerId};
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener('pointermove',e=>{
      if (!last || last.id !== e.pointerId) return;
      const scale = 960/svg.getBoundingClientRect().width;
      lab.st.yaw = clamp(lab.st.yaw + (e.clientX-last.x)*scale*0.005,-0.55,0.55);
      lab.st.pitch = clamp(lab.st.pitch + (e.clientY-last.y)*scale*0.003,0.10,0.42);
      last.x = e.clientX; last.y = e.clientY;
      panels.update(lab,'drag');
    });
    svg.addEventListener('lostpointercapture',()=>{last=null;});
  }

  function followStep(lab,step) {
    if (later[lab.key]) {
      const pose = lab.c.steps?.[step];
      if (!pose) return;
      if (lab.c.x) panels.stop(lab);
      if (pose.removeLoop != null) {
        lab.st.removeLoop=pose.removeLoop;
        $('[data-k=removeLoop]',lab.root).classList.toggle('on',pose.removeLoop);
      }
      if (pose.tags != null) panels.setTags(lab,pose.tags);
      if (pose.tab) panels.setTab(lab,pose.tab);
      if (pose.x != null) panels.setX(lab,pose.x);
      return;
    }
    if (lab.key === 'scope') {
      if (step === 0) resetLab(lab);
      if (step === 1) connect(lab,'source');
      if (step === 2) connect(lab,'coil');
      if (step === 3) {
        panels.setTab(lab,'coil');
        snap(lab,100);
      }
    } else if (lab.key === 'cycle') {
      snap(lab,[0,50,100,100][step] ?? lab.x);
      panels.setTags(lab,step >= 3);
    } else {
      snap(lab,[0,lab.key === 'discharge' ? 0 : 25,55,100][step] ?? lab.x);
    }
  }

  return {mount(slide) {
    const menu = $('.secMap',slide);
    if (menu) menu.addEventListener('click',e=>{
      const button = e.target.closest('[data-target]');
      if (button) api.go(api.indexOf(button.dataset.target),0);
    });
    const sort = $('.sort-task',slide);
    if (sort) return [Courseware.emSortTask(sort)];
    const host = $('.labhost',slide);
    if (!host) return [];
    const lab = panels.mount(host,host.dataset.lab);
    if (lab.key==='spectrum') lab.svg.addEventListener('click',e=>{
      const band=e.target.closest('[data-select-tab]');
      if (band) panels.setTab(lab,band.dataset.selectTab);
    });
    if (lab.key === 'scope' || lab.key === 'cycle') {
      for (const b of $$('.tb',lab.root)) b.addEventListener('click',()=>{
        if (lab.key === 'scope') connect(lab,b.dataset.tab);
        else snap(lab,stages.indexOf(b.dataset.tab)*25);
      });
    }
    if (lab.key === 'discharge' || lab.key === 'recharge' || lab.c.orbit) orbit(lab);
    if (lab.key === 'cycle') lab.svg.setAttribute('aria-label','LC 电路及与同一时刻对应的电流、电荷量图像');
    const activity = panels.activity(lab);
    activity.onStep = ({step,editing})=>{
      if (!editing && step !== lab.st.step) {
        lab.st.step = step;
        followStep(lab,step);
      }
    };
    return [activity];
  }};
};
