/* 教材第 47 页。用同一摆长作半径，弧长和水平投影分别等于 lθ 与 l sin θ。 */
;(() => {
  'use strict';
  window.BasicScenes.smallAngle = function(host) {
    const container=host.parentElement;
    container.classList.add('lab');
    const ink='#17364c', teal='#047669', orange='#bf4b15', muted='#466779';
    const x0=162, y0=61, length=420, base=y0+length;
    const font='Times New Roman,Georgia,serif';
    host.innerHTML=`<svg viewBox="0 0 1020 650" xmlns="http://www.w3.org/2000/svg"
      font-family="Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="33" fill="${ink}"
      style="font-variant-numeric:tabular-nums">
      <defs>
        <radialGradient id="sa-steel" cx=".29" cy=".24" r=".81">
          <stop stop-color="white"/><stop offset=".23" stop-color="#bfd5df"/>
          <stop offset=".69" stop-color="#5e8099"/><stop offset="1" stop-color="#122e47"/>
        </radialGradient>
      </defs>
      <rect x="67" y="34" width="190" height="26" rx="6" fill="#527182"/>
      <path d="M72 40H252" stroke="#adc0c9" stroke-width="5"/>
      <path d="M162 61V550" fill="none" stroke="#879ca7" stroke-width="3" stroke-dasharray="8 7"/>
      <path data-sector fill="#e0f1ee" stroke="${teal}" stroke-width="2"/>
      <path data-thread stroke="${ink}" stroke-width="5" fill="none"/>
      <circle cx="162" cy="61" r="8" fill="${ink}"/>
      <text x="126" y="296" font-family="${font}" font-style="italic" font-size="45">l</text>
      <text data-label x="239" y="195" fill="${teal}" font-family="${font}" font-style="italic" font-size="42">θ</text>
      <path data-drop stroke="#97afbc" stroke-width="2.8" stroke-dasharray="8 7" fill="none"/>
      <path data-span fill="none" stroke="${orange}" stroke-width="8" stroke-linecap="round"/>
      <circle data-ball r="18" fill="url(#sa-steel)"/>
      <path data-arc fill="none" stroke="${teal}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="162" cy="481" r="4" fill="${ink}"/>
      <circle data-center r="4" fill="${ink}"/>
      <g font-family="${font}" font-style="italic" font-size="39">
        <text x="107" y="492">O</text><text data-p>P</text>
      </g>
      <g font-size="29">
        <path d="M18 597h30" stroke="${teal}" stroke-width="8"/><text x="58" y="608" fill="${teal}">弧长 <tspan font-family="${font}" font-size="33" font-style="italic">lθ</tspan></text>
        <path d="M175 597h30" stroke="${orange}" stroke-width="8"/><text x="215" y="608" fill="${orange}">投影 <tspan font-family="${font}" font-size="33"><tspan font-style="italic">l</tspan> sin <tspan font-style="italic">θ</tspan></tspan></text>
      </g>
      <path d="M410 56V595" stroke="#d7e6eb" stroke-width="2"/>
      <text x="474" y="108" font-weight="600">摆角</text>
      <text x="952" y="109" text-anchor="end" font-weight="700" font-size="53" data-deg></text>
      <g fill="${teal}">
        <text x="474" y="229"><tspan font-family="${font}" font-style="italic" font-size="46">θ</tspan>（弧度）</text>
        <text data-radian x="952" y="229" text-anchor="end" font-size="46" font-weight="650"></text>
        <rect x="474" y="258" width="478" height="21" rx="5" fill="#e9f0f2"/>
        <rect x="474" y="258" data-radbar height="21" rx="5"/>
      </g>
      <g fill="${orange}">
        <text x="474" y="380" font-family="${font}" font-size="46">sin <tspan font-style="italic">θ</tspan></text>
        <text data-sine x="952" y="380" text-anchor="end" font-size="46" font-weight="650"></text>
        <rect x="474" y="409" width="478" height="21" rx="5" fill="#e9f0f2"/>
        <rect x="474" y="409" data-sinbar height="21" rx="5"/>
      </g>
      <path d="M474 493H952" stroke="#d7e6eb" stroke-width="2"/>
      <text x="474" y="573" fill="${muted}">差值约为</text>
      <text data-gap x="952" y="574" text-anchor="end" font-size="43" font-weight="600"></text>
    </svg>`;
    const controls=document.createElement('div');
    controls.className='angle-controls';
    const button=d=>`<button type="button" data-degree="${d}">${d}°</button>`;
    controls.innerHTML=button(0)+'<input type="range" min="0" max="20" step="0.1" value="5" aria-label="调节单摆摆角（度）">'+button(5)+button(20);
    container.querySelector('.angle-controls')?.remove();
    container.appendChild(controls);
    const range=controls.querySelector('input');
    const buttons=controls.querySelectorAll('button');
    const el=k=>host.querySelector('[data-'+k+']');
    const set=(k,a,v)=>el(k).setAttribute(a,v);
    const label=(k,v)=>el(k).textContent=v;
    function adjust(deg) {
      const r=deg*Math.PI/180, s=Math.sin(r), c=Math.cos(r);
      const x=x0+length*s, y=y0+length*c;
      const arc=R=>`M${x0} ${y0+R} A${R} ${R} 0 0 0 ${x0+R*s} ${y0+R*c}`;
      set('sector','d',deg?arc(106)+`L${x0} ${y0} Z`:'');
      set('label','visibility',deg?'visible':'hidden');
      set('label','x',x0+135*s+18);
      set('thread','d',`M${x0} ${y0} L${x} ${y}`);
      set('drop','d',`M${x} ${y}V542`);
      set('span','d',deg?`M${x0} 542H${x}`:'');
      for (const k of ['ball','center']) {set(k,'cx',x);set(k,'cy',y)}
      set('arc','d',deg?arc(length):'');
      set('p','x',x+26);set('p','y',y+6);
      label('deg',deg+'°');
      label('radian',r.toFixed(5));label('sine',s.toFixed(5));
      label('gap',deg && r-s<1e-5 ? '< 0.00001' : (r-s).toFixed(5));
      // Both bars use the same fixed scale, including at zero.
      set('radbar','width',478*deg/20);
      set('sinbar','width',478*s/(Math.PI/9));
      range.value=String(deg);
      range.setAttribute('aria-valuetext',deg+' 度，弧度值 '+r.toFixed(5)+'，正弦值 '+s.toFixed(5));
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.degree===deg)));
    }
    buttons.forEach(b=>b.onclick=()=>adjust(+b.dataset.degree));
    range.oninput=()=>adjust(range.valueAsNumber);
    range.onpointerup=()=>range.blur();
    adjust(range.valueAsNumber);
  };
})();
