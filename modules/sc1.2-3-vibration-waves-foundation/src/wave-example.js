// Textbook p. 69, Fig. 3.2-5. Track the crest of the waveform, not a particle of the medium.
;(() => {
  'use strict';
  const scenes=window.BasicScenes;
  const start=30, wavelength=24, elapsed=.5;
  // The dashed curve is one quarter cycle ahead in space. The time bound
  // excludes any further whole wavelengths in either direction.
  const left=-wavelength/4, right=left+wavelength;
  const crest=(distance,u)=>start+distance*u;
  const height=(x,shift)=>Math.cos(2*Math.PI*(x-start-shift)/wavelength);
  Courseware.foundationExample={wavelength,elapsed,left,right,crest,height};

  const teal='#03766b',blue='#265fa9',orange='#c64b19',ink='#17364c';
  const X=cm=>54+11*cm, mid=270, amplitude=97, top=mid-amplitude;
  const axis=[0,12,24,36,48,60];
  function wave(shift){
    let d='';
    for(let i=0;i<=264;i++){
      const cm=i/4;
      d+=(i?'L':'M')+X(cm)+' '+(mid-amplitude*height(cm,shift)).toFixed(2);
    }
    return d;
  }
  function mark(cm,number){
    const color=number===1?orange:blue;
    return `<g transform="translate(${X(cm)} 104)" fill="${color}">
      <path d="M0 23V52" stroke="${color}" stroke-width="2.5"/>
      <circle r="22"/><text y="11" fill="white" font-size="31">${number}</text>
      <circle cy="${top-104}" r="9" fill="white" stroke="${color}" stroke-width="4"/>
    </g>`;
  }
  const dash=wave(left);
  function axes(host,shift){
    const reading=shift===0;
    const ticks=[...axis,30];
    host.innerHTML=`<svg viewBox="0 0 862 550" class="motion-plot" text-anchor="middle">
      <g fill="${teal}">
        <path d="M123 38H198" stroke="${teal}" stroke-width="7" stroke-linecap="round"/>
        <text data-time x="217" y="49" text-anchor="start">起初</text>
      </g>
      <g fill="${blue}">
        <path d="M486 38H564" stroke="${blue}" stroke-width="5" stroke-dasharray="13 8"/>
        <text x="583" y="49" text-anchor="start">0.50 s 后</text>
      </g>
      <path d="M54 398V107M44 ${mid}H824" stroke="${ink}" stroke-width="2.8" fill="none"/>
      <path fill="${ink}" d="M54 90l-8 21h16Z M842 ${mid}l-21 -8v16Z"/>
      <text x="35" y="99" font-family="Times New Roman,serif" font-style="italic">y</text>
      <text x="844" y="431" font-size="28" text-anchor="end"><tspan font-family="Times New Roman,serif" font-style="italic">x</tspan> / cm</text>
      ${ticks.map(x=>`<g transform="translate(${X(x)} 0)">
        ${x?`<path d="M0 161V396" stroke="${x===30?'#dd967a':'#bacbd7'}" stroke-width="2" stroke-dasharray="6 6"/>`:''}
        <path d="M0 ${mid-6}v12" stroke="${ink}" stroke-width="2.5"/>
        <text y="431" font-size="29" fill="${x===30?orange:ink}">${x}</text></g>`).join('')}
      <path data-live d="${wave(0)}" stroke="${teal}" stroke-width="7" stroke-linecap="round" fill="none"/>
      <path d="${dash}" stroke="${blue}" stroke-width="4.5" stroke-dasharray="12 9" fill="none"/>
      ${mark(30,1)}${shift<=0?mark(24,2):''}${shift>=0?mark(48,3):''}
      <g data-peak transform="translate(${X(start)} ${top})" data-cm="30">
        <circle r="21" fill="${orange}" opacity=".16"/>
        <circle r="12" fill="#f57827" stroke="#fff" stroke-width="3"/>
      </g>
      ${reading?`
        <g data-measure visibility="hidden" fill="${teal}">
          <path d="M${X(6)} 184V470M${X(30)} 441V470" stroke="${teal}" stroke-width="2" stroke-dasharray="6 6"/>
          <text x="${X(6)}" y="431" stroke="white" stroke-width="7" paint-order="stroke" font-size="29">6</text>
          <path d="M${X(6)} 468h264" stroke="${teal}" stroke-width="3"/>
          <path d="M${X(6)} 468l16 -7v14z M${X(30)} 468l-16 -7v14z"/>
          <text x="${X(18)}" y="515"><tspan font-family="Times New Roman,serif" font-style="italic">λ</tspan> = 24 cm</text>
        </g>
        <text data-question x="431" y="511">波峰 1 在哪里？它下一刻可能往哪边走？</text>`
        :`<path data-arrow fill="${orange}"/>
          <text data-distance x="431" y="522" fill="${orange}" font-size="33"></text>`}
    </svg>`;
    return key=>host.querySelector('[data-'+key+']');
  }

  scenes.exampleRead=function(host){
    const get=axes(host,0);
    return {onStep({step}){
      get('measure').setAttribute('visibility',step===1?'visible':'hidden');
      get('question').textContent=step===1?'':step>1?'向左到 2，向右到 3。两种走法都有可能。':
        '波峰 1 在哪里？它下一刻可能往哪边走？';
    }};
  };

  function travel(host,distance){
    const get=axes(host,distance);
    const peak=get('peak'), line=get('live'), time=get('time'), span=get('distance'), arrow=get('arrow');
    const sign=Math.sign(distance), direction=distance<0?'左':'右';
    return u=>{
      const cm=crest(distance,u), x=X(cm), delta=x-X(start);
      const head=Math.min(17,Math.abs(delta)) * sign;
      const h=Math.abs(head)*.55;
      // Keep the dashed target stationary. There is only one moving curve.
      line.setAttribute('d',wave(distance*u));
      peak.setAttribute('transform',`translate(${x} ${top})`);
      peak.dataset.cm=cm.toFixed(4);
      time.textContent='已过 '+(u*elapsed).toFixed(2)+' s';
      arrow.setAttribute('d',`M${X(start)} 462h${delta-head}v${4-h}l${head} ${h}l${-head} ${h}v${4-h}H${X(start)}Z`);
      span.textContent=u===0?'看橙点，跟着波峰 1 向'+direction+'走。':
        '向'+direction+'移动 '+Number(Math.abs(distance*u).toFixed(1))+' cm';
    };
  }
  scenes.exampleLeft=host=>travel(host,left);
  scenes.exampleRight=host=>travel(host,right);
})();
