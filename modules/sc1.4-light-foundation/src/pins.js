// 插针与作图共用同一张纸上的几何坐标。玻璃砖的上下两面平行，砖外均为空气。
Courseware.light.pins = function(h) {
  'use strict';
  const {tx,it,sb,n1,ray,arcA,D2R,UP,DN,gradient} = h;
  const {sin,cos,tan,atan2} = Math;
  const {measure,materials}=Courseware.refractionModel;
  const glass = materials.glass.n, ox = 365, top = 290, base = 510;
  const min = 10, max = 70, experiment = {angle:45};
  const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));

  function geometry(angle) {
    const a = angle*D2R, b = measure(angle,glass).y*D2R;
    const px = ox+(base-top)*tan(b);
    function point(d) {
      return {x:(d<0?ox:px)+d*sin(a), y:(d<0?top:base)+d*cos(a), d};
    }
    return {a,b,px,A:point(-204),B:point(-102),C:point(92),D:point(168),eye:point(242)};
  }

  function paper(id) {
    return gradient(id+'wood',[[0,'#a7794c'],[.12,'#dab583'],[.6,'#cca678'],[1,'#ad8254']]) +
      gradient(id+'sheet',[[0,'#f5f3ec'],[.12,'#fffffe'],[.68,'#fffefa'],[1,'#f6f3eb']],true) +
      `<defs>
        <filter id="${id}shadow" x="-25%" y="-30%" width="155%" height="175%">
          <feGaussianBlur stdDeviation="7"/>
        </filter>
        <pattern id="${id}grain" width="91" height="105" patternUnits="userSpaceOnUse">
          <path d="M9 0q7 52 0 105M58 0q-3 52 0 105M39 0v105M67 0q-6 60 0 105" stroke="#694829" stroke-opacity=".17" fill="none"/>
        </pattern>
      </defs>
      <rect x="21" y="15" width="918" height="791" rx="12" fill="#826246"/>
      <rect x="21" y="10" width="918" height="790" rx="12" fill="url(#${id}wood)"/>
      <rect x="21" y="10" width="918" height="790" rx="12" fill="url(#${id}grain)"/>
      <rect x="43" y="32" width="881" height="754" fill="#312419" opacity=".45" filter="url(#${id}shadow)"/>
      <rect x="39" y="27" width="881" height="754" fill="url(#${id}sheet)" stroke="#d5cfc0"/>
      <path d="M102 ${top}H880 M102 ${base}H880" stroke="#334154" stroke-width="3"/>` +
      tx(74,top+10,it('a'),'tx',38) + tx(74,base+10,it('a')+'′','tx',38);
  }

  function block(id) {
    return gradient(id+'body',[[0,'#56b6b4',.50],[.06,'#b3dbde',.48],[.25,'#d3f3f5',.45],
      [.7,'#bde8ea',.70],[.94,'#9ad7d6',.65],[1,'#57acab',.6]],true) +
      gradient(id+'edge',[[0,'#29686c'],[.03,'#78c0c0'],[.29,'#bdebee'],[.68,'#589fa0'],[.96,'#a7e1e2'],[1,'#3b7479']]) +
      `<g stroke-linejoin="round">
        <path d="M137 282H865V523H137Z" fill="#265c64" opacity=".24" filter="url(#${id}shadow)"/>
        <path d="M123 290L137 271H850L836 290Z M123 510H836L850 491H137Z" fill="url(#${id}edge)" stroke="#2f8086" stroke-width="2"/>
        <path d="M836 510V290L850 271V491Z" fill="#489194" stroke="#366c70" stroke-width="2"/>
        <path d="M123 290L137 271V491L123 510Z" fill="#7bc4c5" stroke="#2c787e" stroke-width="2"/>
        <rect x="137" y="271" width="713" height="220" rx="2" fill="url(#${id}body)" stroke="#30898c" stroke-width="3"/>
        <path d="M143 485V277H844" stroke="white" stroke-width="5" opacity=".9" fill="none"/>
        <path d="M143 486H844V277M130 501H839M129 289H836" stroke="#317b80" stroke-width="2" fill="none" opacity=".58"/>
        <path d="M275 275H336L224 488H163Z M354 275H367L255 488H242Z M681 275H788L676 488H569Z M795 275H820L708 488H683Z" fill="#fff" opacity=".47"/>
        <path d="M137 492H848M124 508H836M845 277V486" stroke="#f3ffff" stroke-width="3" fill="none" opacity=".83"/>
        <path d="M123 290H836 M123 510H836" stroke="#263940" stroke-width="2.5" opacity=".7"/>
      </g>`;
  }

  function pencil(id) {
    return `<g transform="translate(835 290) rotate(-72)">
      <path d="M0 0L42 -9H220V13H43Z" fill="#3a271c" opacity=".23" transform="translate(-6 8)" filter="url(#${id}shadow)"/>
      <path d="M0 0L42 -13H213V13H42Z" fill="#e3b78b"/>
      <path d="M0 0L14 -4V4Z" fill="#23283b"/>
      <path d="M42 -13H196V13H42L38 5L44 -4Z" fill="#b96320"/>
      <path d="M42 -13H196V-4H44Z" fill="#ffd077"/>
      <path d="M44 -4H196V5H38Z" fill="#f6a730"/>
      <path d="M210 -12H227Q231 -12 231 -8V8Q231 12 227 12H210Z" fill="#bd6460"/>
      <rect x="194" y="-13" width="19" height="26" fill="#a0a4a2"/>
      <path d="M194 -8H213M194 5H213" stroke="#ecece5" stroke-width="4"/>
    </g>`;
  }

  function pinColors(id) {
    return ['#c7363c','#734ab5'].map((color,i)=>
      `<radialGradient id="${id}head${i}" cx=".32" cy=".24" r=".82">
        <stop stop-color="#fff"/><stop offset=".28" stop-color="${color}"/>
        <stop offset=".65" stop-color="${color}"/><stop offset="1" stop-color="${i?'#301b5e':'#6e1325'}"/>
      </radialGradient>`).join('');
  }

  function needle(id,name,x,y,measuring,a) {
    const front = name==='C'||name==='D';
    const dx = front ? -42*cos(a)-8 : -42*cos(a)-18;
    const dy = front ? 12+40*sin(a) : (measuring ? 12+12*sin(a) : 7+6*cos(a));
    return `<g data-pin="${name}" transform="translate(${n1(x)} ${n1(y)})"
          style="cursor:${!measuring||!front?'grab':'default'}">
        <circle r="7" fill="#364158" stroke="#dacfb7" stroke-width="2"/>
        ${measuring?'':`<path d="M0 0L40 10" stroke="#432612" opacity=".22" stroke-width="6"/>
          <ellipse cx="41" cy="10" rx="17" ry="7" fill="#543827" opacity=".21"/>
          <path d="M0 0L9 -36" stroke="#33404a" stroke-width="6"/>
          <path d="M-1 0L8 -36" stroke="#d7e0ec" stroke-width="2.8"/>
          <circle cx="9" cy="-36" r="16" fill="url(#${id}head${front?1:0})"/>
          <ellipse cx="3" cy="-43" rx="4" ry="2.8" fill="white" opacity=".85"/>`}
        ${tx(dx,dy,it(name),'tx',39)}
        <rect x="-34" y="${measuring?-33:-65}" width="78" height="${measuring?66:91}" rx="25" fill="transparent"/>
      </g>`;
  }

  // 圆窗是观察者的视野。偏移量在与出射光线垂直的方向上量取，近针的视角变化更大。
  function sight(id,g,names,drag) {
    const {eye,a} = g;
    const view = names.map((name,i)=>{
      const x = (name===drag?.name) ? 143*drag.offset/(eye.d-g[name].d) : 0;
      const k = [.59,.68,.85,1.04][i];
      return `<g transform="translate(${n1(x)} -30) scale(${k})">
        <path d="M0 105V0" stroke="#273c49" stroke-width="9"/>
        <path d="M-1 105V0" stroke="#d6e2e7" stroke-width="4"/>
        <circle r="22" fill="url(#${id}head${i>=2?1:0})"/>
      </g>`;
    }).join('');
    return `<g transform="translate(731 151)">
        <clipPath id="${id}view"><circle r="97"/></clipPath>
        <circle r="101" cy="4" fill="#283f55" opacity=".16" filter="url(#${id}shadow)"/>
        <circle r="101" fill="#fbfdfd" stroke="#48596b" stroke-width="4"/>
        <g clip-path="url(#${id}view)">
          <rect x="-100" y="-62" width="200" height="112" fill="#ddf2f3"/>
          <path d="M-99 -62H99 M-99 50H99" stroke="#72b2b5" stroke-width="4"/>
          ${view}
        </g>
        <path d="M0 -100V-80 M0 100V80 M-100 0H-80 M100 0H80" stroke="#48596b" stroke-width="4"/>
      </g>
      <g transform="translate(${n1(eye.x)} ${n1(eye.y)}) rotate(${n1(-a/D2R)})">
        <path d="M-34 0Q0 -40 34 0Q0 40 -34 0Z" fill="#fff" stroke="#34485d" stroke-width="4"/>
        <circle r="17" fill="#508299"/><circle r="10" fill="#192839"/><circle cx="-5" cy="-6" r="4" fill="white"/>
      </g>`;
  }

  function drawPins(id,g,step,drag) {
    let svg = block(id);
    if (!step) return svg+pencil(id);
    const names = ['A','B','C','D'].slice(0,step+1);
    svg += sight(id,g,names,drag);
    for (const name of names) {
      const {x,y} = g[name], offset = drag?.name===name ? drag.offset : 0;
      if (offset) svg += `<circle cx="${n1(x)}" cy="${n1(y)}" r="12" fill="none" stroke="#6349aa" stroke-width="3" stroke-dasharray="5 3"/>`;
      svg += needle(id,name,x+offset*cos(g.a),y-offset*sin(g.a),false,g.a);
    }
    return svg;
  }

  function protractor(a,b) {
    let ticks = '';
    for (let d=0;d<360;d+=2) {
      const t = d*D2R, r = d%10 ? 162 : 154;
      ticks += `M${n1(r*sin(t))} ${n1(r*cos(t))}L${n1(170*sin(t))} ${n1(170*cos(t))}`;
    }
    return `<g transform="translate(${ox} ${top})">
        <circle r="175" fill="#a7d5db" fill-opacity=".15" stroke="#7396a1" stroke-width="2"/>
        <path d="${ticks}" stroke="#607783" stroke-width="1.8"/>
      </g>` +
      arcA(ox,top,77,UP,UP-a,'wr') + arcA(ox,top,94,DN,DN-b,'acl');
  }

  function drawMeasurement(id,g,step) {
    const {A,D,px,a,b} = g;
    let svg = '';
    if (step>=2) {
      svg += protractor(a,b) + h.dash(`M${ox} 52V487`) +
        ray(ox,top,px,base,'A',{at:.58*cos(b)}) +
        `<path class="gy" d="M${n1(ox-63*tan(a/2))} 227H478L532 173H557"/>
         <path class="acl" d="M${n1(ox+78*tan(b/2))} 368H308L246 430H230"/>` +
        tx(572,185,sb('θ','1')+' = '+Math.round(a/D2R)+'°','tx',39,'start') +
        tx(217,442,sb('θ','2')+' = '+(b/D2R).toFixed(1)+'°','tA',38,'end');
    }
    if (step>=1) {
      svg += ray(A.x,A.y,ox,top,'I',{at:.355,hs:12}) +
        ray(px,base,D.x,D.y,'I',{at:.78,hs:12}) +
        h.dot(ox,top,6)+h.dot(px,base,6)+tx(ox+30,top-16,it('O'),'tx',38) +
        tx(px-36,base+48,it('O')+'′','tx',38);
    }
    for (const name of ['A','B','C','D']) svg += needle(id,name,g[name].x,g[name].y,true,a);
    if (step>=3) {
      svg += tx(729,400,it('n')+' = '+(sin(a)/sin(b)).toFixed(2),'tA',48) +
        '<path class="acl" d="M629 418Q728 411 829 417"/>';
    }
    return svg;
  }

  function mount(host,measuring) {
    const id = h.uid()+'-';
    // 只在原来的两张实验页之间传递入射角，复制页保有独立的操作状态。
    const sid = host.closest('.slide')?.dataset.sid;
    const model = sid==='r3'||sid==='r-measure' ? experiment : {angle:45};
    let step = 0, drag = null;
    host.innerHTML = `<div class="lab" style="gap:16px">
      <svg class="optic" viewBox="0 0 960 820" style="height:820px;touch-action:none;--wire:#28384b;--ink:#233349;--ink2:#536579;--acc:#6749b4"
        role="img" aria-label="${measuring?'根据针孔作图测量玻璃的折射率':'透过玻璃砖观察四根大头针的对齐情况'}">
        <defs>${pinColors(id)}</defs>${paper(id)}<g data-drawing></g>
      </svg>
      <div class="opt-control">
        <span>入射角</span>
        <input type="range" aria-label="入射角" min="${min}" max="${max}" step="1" value="45">
        <output style="width:3em"></output>
        <button type="button" data-reset aria-label="复位" title="复位"
          style="display:grid;place-items:center;width:72px;height:72px;border:0;border-radius:14px;background:var(--card)">
          <svg width="38" height="38" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 16a13 13 0 1 1 2 10M5 6v10h10"/>
          </svg>
        </button>
      </div>
    </div>`;
    const svg = host.querySelector('.optic'), drawing = svg.querySelector('[data-drawing]');
    const controls = host.querySelector('.opt-control'), slider = controls.querySelector('input');
    function render() {
      const g = geometry(model.angle);
      drawing.innerHTML = measuring ? drawMeasurement(id,g,step) : drawPins(id,g,step,drag);
      controls.style.visibility = !step && !measuring ? 'hidden' : 'visible';
      slider.value = model.angle;
      slider.style.setProperty('--position',100*(model.angle-min)/(max-min)+'%');
      slider.setAttribute('aria-valuetext',model.angle+'°');
      controls.querySelector('output').value = model.angle+'°';
    }
    function setAngle(angle) {
      model.angle = clamp(Math.round(angle),min,max);
      render();
    }
    slider.addEventListener('input',()=>setAngle(slider.valueAsNumber));
    slider.addEventListener('pointerup',()=>slider.blur());
    controls.querySelector('[data-reset]').addEventListener('click',()=>setAngle(45));

    function at(e) {
      return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    }
    svg.addEventListener('pointerdown',e=>{
      const name = e.target.closest('[data-pin]')?.dataset.pin;
      if (!name || e.button!==0 || drag || (measuring && (name==='C'||name==='D'))) return;
      const g = geometry(model.angle);
      drag = {pointer:e.pointerId,name,start:at(e),base:g[name],a:g.a,offset:0};
      svg.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    svg.addEventListener('pointermove',e=>{
      if (drag?.pointer!==e.pointerId) return;
      const p = at(e), dx = p.x-drag.start.x, dy = p.y-drag.start.y;
      if (drag.base.d<0) {
        setAngle(atan2(ox-drag.base.x-dx,top-drag.base.y-dy)/D2R);
      } else {
        const {a} = drag;
        const bound = Math.min(44,(drag.base.y-base-16)/sin(a));
        drag.offset = clamp(dx*cos(a)-dy*sin(a),-44,bound);
        render();
      }
    });
    function release() {
      if (!drag) return;
      drag = null;
      render();
    }
    svg.addEventListener('lostpointercapture',release);
    render();
    return {
      onStep({step:s,editing}) {
        step = editing?3:Math.min(3,s);
        drag = null;
        render();
      },
      stop: release
    };
  }
  return {pins:{mount:host=>mount(host,false)},slab:{mount:host=>mount(host,true)}};
};
