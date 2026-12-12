;(() => {
  'use strict';
  // A fixed-width window of one period. Only its starting time is adjustable.
  window.BasicScenes.period = function (host) {
    const ink = '#17364c', teal = '#047669', orange = '#c64c19';
    const X = t => 116 + 198*t;
    const Y = t => 326 - 133*Math.sin(Math.PI*t);
    const line = (d,c,w,dashed=false) =>
      `<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${dashed?'stroke-dasharray="8 8"':''} d="${d}"/>`;
    const label = (x,y,text,c=ink,size=31,weight=500,attrs='') =>
      `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="${weight}" ${attrs}>${text}</text>`;
    const sequence = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
    const curve = sequence(401,i=>(i?'L':'M')+X(i/100).toFixed(2)+' '+Y(i/100).toFixed(2));
    const grid = sequence(9,i=>
      line(`M${X(i/2)} 174V477`,'#ccdde3',2,true)+label(X(i/2),517,i/2));
    const marker = dx => `<g transform="translate(${dx} 0)">
      ${label(0,55,'',orange,32,650,'data-stamp=""')}
      ${line('M0 78V109',orange,5)}
      ${line('M0 110V476',orange,3,true)}
      <g data-mark="">
        <circle r="13" fill="${orange}" stroke="#fff" stroke-width="3"/>
      </g>
    </g>`;
    host.innerHTML = `<svg viewBox="0 0 1020 650" xmlns="http://www.w3.org/2000/svg" font-family="Microsoft YaHei,Noto Sans CJK SC,sans-serif"
      text-anchor="middle" style="display:block;background:#fff;touch-action:none;cursor:grab;user-select:none;font-variant-numeric:tabular-nums">
        <rect width="1020" height="650" fill="#fff"/>
        <rect data-band="" y="163" width="396" height="319" fill="#fff6ed"/>
        ${grid}
        ${line('M116 193H908M116 459H908','#c3d6df',2,true)}
        ${line('M116 478V147m-9 16 9-16 9 16M96 326H969m-16-9 16 9-16 9',ink,3)}
        ${label(61,147,'x / cm',ink,30,600)}
        ${label(969,375,'t / s',teal,31,650)}
        ${label(78,204,'2')}${label(78,470,'−2')}
        ${line(curve,teal,7)}
        <g data-window="">
          ${label(198,55,'一次全振动',orange,35,700)}
          ${line('M6 92H390M22 82L6 92L22 102M374 82L390 92L374 102',orange,5)}
          <path data-level="" stroke="${orange}" stroke-width="3.2" stroke-dasharray="9 8"/>
          ${marker(0)}${marker(396)}
        </g>
        ${line('M60 551H960','#deeaee',2)}
        ${label(510,614,'',ink,34,600,'data-state=""')}
      </svg>`;
    const svg = host.firstElementChild;
    const bar = document.createElement('div');
    bar.className = 'period-controls';
    bar.innerHTML = '<button type="button" class="earlier" aria-label="向左移 0.1 秒">左移</button>'+
      '<input type="range" min="0" max="2" step="0.01" value="0" aria-label="一次全振动的起始时刻（秒）">'+
      '<button type="button" class="later" aria-label="向右移 0.1 秒">右移</button>'+
      '<button type="button" class="rewind">复位</button>';
    const container = host.parentElement;
    container.classList.add('lab');
    container.querySelector('.period-controls')?.remove();
    container.appendChild(bar);
    const [earlier,later,rewind] = bar.querySelectorAll('button');
    const range = bar.querySelector('input');
    const stamps = svg.querySelectorAll('[data-stamp]');
    const marks = svg.querySelectorAll('[data-mark]');
    const state = svg.querySelector('[data-state]');
    const period = svg.querySelector('[data-window]');
    const band = svg.querySelector('[data-band]');
    const level = svg.querySelector('[data-level]');
    let start = 0;
    function setStart(value) {
      // Use integer hundredths to make exact turning points and zero crossings reliable.
      const n = Math.min(200, Math.max(0, Math.round(value*100)));
      start = n/100;
      const left = X(start), y = Y(start);
      period.setAttribute('transform',`translate(${left} 0)`);
      band.setAttribute('x',left);
      level.setAttribute('d',`M0 ${y}h396`);
      marks.forEach((mark,i)=>{
        mark.setAttribute('transform',`translate(0 ${y})`);
        stamps[i].textContent = (n+200*i)/100+' s';
      });
      const x = 2*Math.sin(Math.PI*start);
      const pos = n%100===0 ? '平衡位置' : (x>0?'右侧':'左侧');
      const direction = n===50?'速度均为零，接着向左':
                        n===150?'速度均为零，接着向右':
                        n<50||n>150?'都向右运动':'都向左运动';
      state.textContent = n%100===50 ?
        `两次都在${x>0?'右':'左'}端点，${direction}` :
        `两次都在${pos}，位移相同，${direction}`;
      range.value = String(start);
      range.setAttribute('aria-valuetext',`从 ${start} 秒到 ${(n+200)/100} 秒。 ${state.textContent}`);
      earlier.disabled = rewind.disabled = n===0;
      later.disabled = n===200;
    }

    earlier.onclick = () => setStart(start-.1);
    later.onclick = () => setStart(start+.1);
    rewind.onclick = () => setStart(0);
    range.oninput = () => setStart(range.valueAsNumber);
    range.onpointerup = () => range.blur();

    // Work in SVG coordinates even when the outer presentation stage is scaled.
    // Capture just this pointer. No document- or window-level drag listeners.
    let drag = null;
    function pointerTime(e) {
      const pt = svg.createSVGPoint();
      pt.x=e.clientX;
      pt.y=e.clientY;
      const ctm=svg.getScreenCTM();
      return ctm ? (pt.matrixTransform(ctm.inverse()).x-X(0))/198 : start;
    }
    svg.onpointerdown = e => {
      if (drag || e.button!==0 || !e.isPrimary) return;
      e.preventDefault();
      const t = pointerTime(e);
      if (t < start) setStart(t);
      else if (t > start+2) setStart(t-2);
      drag = {id:e.pointerId, offset:t-start};
      svg.setPointerCapture(e.pointerId);
      svg.style.cursor='grabbing';
    };
    svg.onpointermove = e => {
      if (drag && e.pointerId===drag.id) setStart(pointerTime(e)-drag.offset);
    };
    svg.onlostpointercapture = svg.onpointercancel = svg.onpointerup = e => {
      if (drag && e.pointerId===drag.id) {
        drag=null;
        svg.style.cursor='grab';
      }
    };
    setStart(0);
  };
})();
