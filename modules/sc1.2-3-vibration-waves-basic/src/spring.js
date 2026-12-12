window.BasicScenes.sample = function(host) {
  'use strict';
  // Move the measured displacement, not the ball, from the ruler to the graph.
  // The two axes use the same 70 px/cm scale. One physical cycle lasts 2 s.
  const ink='#17364c', blue='#235ba2', teal='#047669', orange='#cf521f';
  const count=8, period=2, X=510, Y=177, tx=i=>104+102*i, ty=447;
  const sin=i=>Math.sin(Math.PI*i/4), dx=i=>140*sin(i);
  const label=(x,y,s,c=ink,size=28,anchor='middle',weight=500)=>
    '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+c+'">'+s+'</text>';
  const line=(d,c,w=2,extra='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+extra+'/>';
  const dots=Array.from({length:count+1},(_,i)=>i);
  const grid=dots.map(i=>line('M'+tx(i)+' 291V599',i%2?'#dbe6eb':'#cadce3',2,'stroke-dasharray="5 7"')).join('')
    +[-2,-1,1,2].map(m=>line('M104 '+(ty-70*m)+'H932','#d4e1e8',2,'stroke-dasharray="5 7"')).join('');
  // The trace advances at constant horizontal speed, not constant arc speed.
  // Cache equally spaced points, then append the exact point for this frame.
  const subdivisions=40;
  const trace=Array.from({length:count*subdivisions},(_,k)=>{
    const j=k/subdivisions;
    return (k?'L':'M')+tx(j).toFixed(3)+' '+(ty-dx(j)).toFixed(3);
  });
  const timeLabel=i=>String(i*.25);
  host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1020 650" width="100%" height="100%" role="img" aria-label="水平弹簧振子每隔0.25秒记录一次位移。将向右的位移转为向上、向左的位移转为向下，移到对应时刻，最后连成平滑曲线。" font-family="Microsoft YaHei,Noto Sans CJK SC,sans-serif" style="display:block;font-variant-numeric:tabular-nums">
    <defs>
      <linearGradient id="spr-rod" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#415969"/><stop offset=".15" stop-color="#a0b6c2"/><stop offset=".35" stop-color="#fdfefe"/><stop offset=".54" stop-color="#c3d2d9"/><stop offset=".9" stop-color="#50697c"/><stop offset="1" stop-color="#273f56"/>
      </linearGradient>
      <linearGradient id="spr-metal" x1="0" y1="0" x2="1" y2="0">
        <stop stop-color="#536c7b"/><stop offset=".22" stop-color="#d2e0e6"/><stop offset=".4" stop-color="#fff"/><stop offset=".75" stop-color="#8ca6b8"/><stop offset="1" stop-color="#455e73"/>
      </linearGradient>
      <linearGradient id="spr-coil" x1="0" y1="0" x2=".12" y2="1">
        <stop stop-color="#243949"/><stop offset=".14" stop-color="#90a7b8"/><stop offset=".24" stop-color="#f4f9ff"/><stop offset=".36" stop-color="#7b9bac"/><stop offset=".6" stop-color="#294456"/><stop offset=".82" stop-color="#7396a7"/><stop offset="1" stop-color="#192f3d"/>
      </linearGradient>
      <radialGradient id="spr-ball" cx=".29" cy=".23" r=".81">
        <stop stop-color="#fffad8"/><stop offset=".15" stop-color="#ffb667"/><stop offset=".36" stop-color="#fc7e37"/><stop offset=".62" stop-color="#df4815"/><stop offset=".87" stop-color="#943416"/><stop offset="1" stop-color="#602219"/>
      </radialGradient>
      <radialGradient id="spr-shadow">
        <stop stop-color="#3d5365" stop-opacity=".21"/><stop offset="1" stop-color="#3d5365" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1020" height="650" fill="white"/>
    <g font-weight="650" font-size="33">
      <text id="spr-time" x="52" y="38" fill="${blue}"></text>
      <text id="spr-instruction" x="510" y="38" font-size="30" text-anchor="middle" fill="${ink}"></text>
      <text id="spr-value" x="965" y="38" text-anchor="end" fill="${orange}"></text>
    </g>
    <g stroke-linejoin="round" stroke-linecap="round">
      <path d="M89 100H932" stroke="#b9c9cc" stroke-width="16" opacity=".28" transform="translate(1 7)"/>
      <path id="spr-far" stroke="#495f72" fill="none" stroke-width="6"/>
      <rect x="81" y="91" width="858" height="16" fill="url(#spr-rod)" rx="5"/>
      <path id="spr-near-rim" stroke="#364f60" fill="none" stroke-width="8"/>
      <path id="spr-near" stroke="url(#spr-coil)" fill="none" stroke-width="6"/>
      ${[72,925].map(x=>`<g transform="translate(${x} 0)">
        <path d="M0 56L8 50H28V137L20 144H0Z" fill="#526c7b"/>
        <rect x="0" y="56" width="21" height="88" rx="3" fill="url(#spr-metal)" stroke="#43596a"/>
        <path d="M0 56L8 50H28L21 56Z" fill="#c9d7df"/>
        ${[67,132].map(y=>`<circle cx="10.5" cy="${y}" r="4" fill="#475d6c"/><path d="M8 ${y}h5" stroke="#b7c9d4" stroke-width="1.5"/>`).join('')}
      </g>`).join('')}
      ${line('M510 55V180',teal,2.5,'stroke-dasharray="4 6"')}
      <g id="spr-sphere">
        <path d="M-40 73Q-32 73 -32 85L-23 90" stroke="#4c6b7c" stroke-width="6" fill="none"/>
        <ellipse cx="0" cy="143" rx="53" ry="9" fill="url(#spr-shadow)"/>
        <circle cy="99" r="39" fill="url(#spr-ball)" stroke="#a04420" stroke-width="1.6"/>
        <ellipse cx="-14" cy="81" rx="11" ry="6" transform="rotate(-29 -14 81)" fill="white" opacity=".45"/>
        <path d="M-28 120Q-4 143 22 125" fill="none" stroke="#ffba76" opacity=".52" stroke-width="2"/>
        <path d="M0 138V177" stroke="${orange}" stroke-dasharray="5 5" stroke-width="3"/>
      </g>
    </g>
    <path d="M182 177H856" stroke="${ink}" stroke-width="3"/>
    <path d="M853 169L872 177L853 185Z" fill="${ink}"/>
    ${label(895,186,'x / cm',ink,28,'start')}
    ${[-2,-1,0,1,2].map(m=>`${line('M'+(X+70*m)+' 166v22',ink,2.5)}${label(X+70*m,218,m===0?'O':m>0?'+'+m:'−'+(-m),m===0?teal:ink,28,'middle',m===0?700:500)}`).join('')}
    <path id="spr-ruler" fill="none" stroke="${orange}" stroke-width="6"/>
    <circle id="spr-pointer" cy="177" r="8" fill="${orange}"/>
    ${grid}
    <path d="M104 601V263M104 447H975" fill="none" stroke="${ink}" stroke-width="3"/>
    <path d="M96 266L104 246L112 266ZM971 439L992 447L971 455Z" fill="${ink}"/>
    ${label(124,265,'x / cm',ink,28,'start')}${label(992,486,'t / s',blue,28,'end')}
    ${[-2,-1,0,1,2].map(m=>line('M95 '+(ty-70*m)+'h9',ink,2.5)+label(83,ty-70*m+10,m===0?'0':m>0?'+'+m:'−'+(-m),ink,28,'end')).join('')}
    <rect id="spr-column" y="290" width="28" height="312" rx="10" fill="#dceafd" opacity=".7"/>
    <path id="spr-guide" stroke="${blue}" stroke-dasharray="6 7" stroke-width="2.5"/>
    <path id="spr-level" stroke="${orange}" stroke-dasharray="6 6" stroke-width="2.5"/>
    ${dots.map(i=>line('M'+tx(i)+' 447v9',ink,2.5)+'<text x="'+tx(i)+'" y="637" font-size="27" text-anchor="middle" fill="'+blue+'" data-spr-tick="'+i+'">'+timeLabel(i)+'</text>').join('')}
    <path id="spr-curve" stroke="${teal}" stroke-width="5" stroke-linecap="round" fill="none"/>
    ${dots.map(i=>`<circle data-spr-record="${i}" cx="${tx(i)}" cy="${ty-dx(i)}" r="8" fill="${teal}" stroke="white" stroke-width="2"/>`).join('')}
    <g id="spr-probe">
      <path id="spr-vector" stroke="${orange}" stroke-width="6" stroke-linecap="round"/>
      <circle r="5" fill="${ink}"/>
      <circle id="spr-target" r="11" fill="${orange}" stroke="white" stroke-width="3"/>
    </g>
    <circle id="spr-tip" r="11" fill="${orange}" stroke="white" stroke-width="3"/>
  </svg>`;
  const get=id=>host.querySelector('#spr-'+id);
  const ticks=Array.from(host.querySelectorAll('[data-spr-tick]'));
  const samples=Array.from(host.querySelectorAll('[data-spr-record]'));
  const set=(id,key,val)=>get(id).setAttribute(key,val);
  const word=(id,text)=>{const e=get(id);if(e.textContent!==text)e.textContent=text;};
  const clamp=x=>Math.max(0,Math.min(x,1));
  const ease=x=>{const q=clamp(x);return q*q*(3-2*q);};
  // A pitched helix wraps around the guide rod. Its rear half is occluded by the rod.
  function spring(cx) {
    const pitch=(cx-40-93)/17;
    let near='',far='';
    for(let i=0;i<17;i++){
      const x=93+i*pitch;
      far+='M'+x+' 73c-15 0 '+(pitch/2-15)+' 52 '+(pitch/2)+' 52';
      near+='M'+(x+pitch/2)+' 125c15 0 '+(pitch/2+15)+' -52 '+(pitch/2)+' -52';
    }
    set('far','d',far);set('near','d',near);set('near-rim','d',near);
    set('sphere','transform','translate('+cx+' 0)');
    set('pointer','cx',cx);set('ruler','d','M510 177H'+cx);
  }
  return function(u) {
    const clock=22*clamp(u);
    const i=Math.min(8,Math.max(0,Math.floor((clock+.23)/2)));
    const local=clock-(2*i-.23);
    const stage=clamp(local/.65);
    const end=clock>=18;
    const t=end?count*(clock-18)/4:(i===0?0:i-1+stage);
    const px=dx(t);
    const turn=ease((local-.82)/.82);
    const landed=local>=1.64;
    spring(X+px);
    const value=Math.abs(px/70);
    const signed=Math.abs(px)<.35?'0':(px>0?'+':'−')+(Math.round(value*100)/100);
    word('time','t = '+(period*t/count).toFixed(2)+' s');
    word('value','x '+(Math.abs(value-Math.round(value))<1e-6?'= ':'≈ ')+signed+' cm');
    word('instruction',end?'跟着小球，平滑连线':landed?'标出这个点':local<.82?'读出小球的位移':i%4===0?'位移为零，画在时间轴上':px>0?'右侧取正，画在轴上方':'左侧取负，画在轴下方');
    set('column','x',tx(i)-14);
    set('guide','d',end?'M'+tx(t)+' '+(ty-px)+'V599':'M'+tx(i)+' 295V601');
    set('level','d','M104 '+(ty-dx(i))+'H'+tx(i));
    set('level','opacity',!end&&landed&&i%4!==0 ? .65 : 0);
    set('column','opacity',end?0:(i===0?1:ease((local-.51)/.2))*.72);
    set('guide','opacity',end ? .65 : (i===0?1:ease((local-.51)/.2))*.7);
    ticks.forEach((s,k)=>{
      const current=i===k&&!end&&local>.51;
      s.setAttribute('fill',current?blue:ink);
      s.setAttribute('font-weight',current?750:450);
    });
    // The orange copy starts under the ball. Its base moves to the selected time
    // as the ruler turns 90 degrees. The original ball always stays on its rod.
    const px0=X+(tx(i)-X)*turn,py0=Y+(ty-Y)*turn+56*Math.sin(Math.PI*turn);
    set('probe','transform','translate('+px0+' '+py0+') rotate('+(-90*turn)+')');
    set('probe','opacity',end?0:clamp((local-.68)/.15));
    set('vector','d','M0 0H'+px);
    set('target','cx',px);
    samples.forEach((s,k)=>s.setAttribute('opacity',k<i||k===i&&landed?1:0));
    set('tip','opacity',end?1:0);
    if (end) {
      const x=tx(t), y=ty-px;
      const prefix=trace.slice(0,Math.ceil(t*subdivisions)).join('');
      set('curve','d',prefix+(prefix?'L':'M')+x+' '+y);
      set('tip','cx',x);
      set('tip','cy',y);
    } else {
      set('curve','d','M104 447');
    }
  };
};
