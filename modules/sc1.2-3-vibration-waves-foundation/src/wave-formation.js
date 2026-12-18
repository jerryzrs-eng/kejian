// P. 62–63. The same delayed motion drives the rope, its markers, and the five snapshots.
;(() => {
  'use strict';
  const scenes=window.BasicScenes;
  const tau=2*Math.PI;
  const vibration=(time,i)=>Math.sin(tau*Math.max(0,time-i/8));
  // The disturbance needs 70% of the demonstration to cross the visible length.
  function pulse(u,x,mode){
    const t=(u-.7*x)/.3;
    if(t<=0) return 0;
    if(mode==='repeat') return Math.sin(tau*t);
    if(t>=1) return 0;
    return (mode==='down'?-1:1)*Math.sin(Math.PI*t)**2;
  }
  Courseware.foundationWaves={vibration,pulse};

  const sea='#057668', ink='#17364c', blue='#215ca3', orange='#c14b1d';
  const sequence=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const shift=(node,x,y)=>node.setAttribute('transform','translate('+x+' '+y+')');
  const arrow=(x,y,w)=>`<g transform="translate(${x} ${y})" fill="${blue}">
    <path d="M0 0H${w-15}" stroke="${blue}" stroke-width="5" stroke-linecap="round"/>
    <path d="M${w-20} -10l24 10-24 10z"/></g>`;
  function line(count,X,Y){
    return sequence(count+1,i=>(i?'L':'M')+X(i/count).toFixed(2)+' '+Y(i/count).toFixed(2));
  }

  scenes.ropeStart=function(host){
    // A cuff, curled fingers and thumb form a grip around the left end.
    host.innerHTML=`<svg viewBox="0 0 862 550" class="motion-plot" text-anchor="middle">
      <text data-action x="101" y="58" fill="${sea}"></text>
      <text x="638" y="58" fill="${blue}">传播方向</text>${arrow(718,47,109)}
      <path d="M103 270H862" stroke="#c1d0d9" stroke-dasharray="9 8" stroke-width="3"/>
      <rect x="459" y="101" width="48" height="332" rx="24" fill="#fff0e6"/>
      <path d="M483 107V424" stroke="${orange}" stroke-width="3" stroke-dasharray="6 7" opacity=".7"/>
      <g data-palm stroke="#914f35" stroke-width="2.5" stroke-linejoin="round">
        <path d="M-44 -27H15C40 -27 52 -51 75 -51H105Q130 -50 126 -25L122 22Q119 50 97 51H68C48 50 45 33 14 33H-44Z" fill="#f1b284"/>
        <path d="M-40 -38H24Q34 -38 34 -30V37Q34 45 24 45H-40Z" fill="#35678a" stroke="#244d6a"/>
        <path d="M21 -36V42" stroke="#9cc2d5" stroke-width="4"/>
      </g>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path data-thread stroke="#095956" stroke-width="18"/>
        <path data-thread stroke="#169b8d" stroke-width="13"/>
        <path data-thread stroke="#76d5c2" stroke-width="6" stroke-dasharray="2 10" transform="translate(0 -2)"/>
        <path data-thread stroke="#dbf5ed" stroke-width="2.5" opacity=".8" transform="translate(0 -5)"/>
      </g>
      <g data-grip stroke="#995636" stroke-width="2.6" fill="#ffcca0" stroke-linejoin="round">
        ${sequence(4,i=>`<rect x="${83+Math.min(i,1)*6}" y="${-31+i*20}" rx="11" width="${[53,57,53,45][i]}" height="23"/>`)}
        <path d="M52 -25L73 -47Q80 -53 93 -49L120 -37C133 -32 129 -13 115 -14L91 -20Q89 -1 75 5" fill="#ffcca0"/>
        <path d="M114 -35L122 -31L118 -22L110 -25Q110 -31 114 -35Z" fill="#ffe4c4" stroke="none"/>
      </g>
      <g data-ribbon stroke="#a22d22" stroke-width="2.4" stroke-linejoin="round">
        <path d="M-5 6Q-27 35 -15 64L-2 51L10 57Q-4 33 7 5Z" fill="#cb352a"/>
        <path d="M0 7Q2 40 29 61L31 44L46 44Q20 29 8 3Z" fill="#ef5240"/>
        <path d="M3 11Q10 32 26 43" stroke="#ff9173" stroke-width="4" fill="none"/>
        <rect x="-12" y="-15" width="24" height="30" rx="7" fill="#ee4936"/>
        <path d="M-7 -9H7" stroke="#ffb199" stroke-linecap="round" stroke-width="5"/>
      </g>
      <text x="483" y="62" fill="#b13223">红丝带</text>
      <path d="M483 72v19" stroke="#be483a" stroke-width="3"/>
      <text data-note x="431" y="519"></text>
    </svg>`;
    const q=selector=>host.querySelector(selector);
    const threads=host.querySelectorAll('[data-thread]'), ribbon=q('[data-ribbon]');
    const palm=q('[data-palm]'),grip=q('[data-grip]'),action=q('[data-action]'),note=q('[data-note]');
    return (u,mode)=>{
      const Y=x=>270-110*pulse(u,x,mode);
      const d=line(245,x=>104+758*x,Y);
      for(const p of threads)p.setAttribute('d',d);
      shift(palm,0,Y(0));
      shift(grip,0,Y(0));
      shift(ribbon,483,Y(.5));
      const text=mode==='repeat'?'连续抖动':mode==='down'?'向下抖':'向上抖';
      if(text!==action.textContent)action.textContent=text;
      const msg=u===0?'看准红丝带的位置，再点播放。':
        u<.35?'绳端已经动了，红丝带还没动。':
        mode==='repeat'?'绳子连续起伏，红丝带在同一处上下振动。':
        u<.65?'起伏传到这里，红丝带跟着绳子动了。':
        '起伏已经过去，红丝带又回到了原处。';
      if(note.textContent!==msg)note.textContent=msg;
    };
  };

  // The orange ring marks the point that is just about to start, not a moving particle.
  const symbol=n=>`<tspan font-family="Times New Roman,serif" font-style="italic">P</tspan><tspan dy="7" font-size="72%">${n}</tspan><tspan dy="-7">&#8203;</tspan>`;
  const period='<tspan font-family="Times New Roman,serif" font-style="italic">T</tspan>';
  function clock(u,x,y){
    const fraction={.25:[1,4],.5:[1,2],.75:[3,4]}[u];
    const coeff=u===1?'':String(+u.toFixed(4));
    return `<g transform="translate(${x} ${y})" fill="${ink}" font-family="Times New Roman,serif" font-size="33">
      <text x="-35" y="10"><tspan font-style="italic">t</tspan> =</text>
      ${fraction?`<text x="6" y="-6" font-size="28">${fraction[0]}</text>
      <path d="M-9 0H21" stroke="${ink}" stroke-width="2"/>
      <text x="6" y="26" font-size="28">${fraction[1]}</text><text x="39" y="11">${period}</text>`
      :`<text x="-7" y="10" text-anchor="start">${coeff}${u?period:''}</text>`}
    </g>`;
  }
  const labels=(X,y)=>sequence(10,i=>`<text x="${X(i)}" y="${y}" font-size="30">${symbol(i)}</text>`);
  function guides(X,mid,A){
    return `<g fill="none" stroke="#c1d0dc" stroke-width="2" stroke-dasharray="6 6">
      ${sequence(10,i=>`<path d="M${X(i)} ${mid-A-14}v${2*A+28}"/>`)}
      <path d="M${X(0)-21} ${mid}H${X(9)+21}" stroke="#829dab" stroke-width="2.5"/>
    </g>`;
  }
  const color=(i,u)=>i<8*u?sea:i===8*u?orange:'#839baa';
  const wave=(X,Y)=>line(180,p=>X(9*p),p=>Y(9*p));
  function fiveFrames(){
    const X=i=>164+73*i;
    return labels(X,36)+sequence(5,j=>{
      const u=j/4, A=31, Y=i=>-A*vibration(u,i);
      return `<g data-row="${j}" transform="translate(0 ${100+98*j})">
        <rect x="6" y="-47" width="850" height="94" rx="14" fill="#e0f5ef" opacity="0"/>
        ${clock(u,70,0)}${guides(X,0,A)}
        <path d="${wave(X,Y)}" stroke="${sea}" fill="none" stroke-width="4"/>
        ${sequence(10,i=>`<circle cx="${X(i)}" cy="${Y(i)}" r="${i===2*j?10:7}" fill="${color(i,u)}" stroke="white" stroke-width="1.5"/>`)}
        <circle cx="${X(2*j)}" r="14" fill="none" stroke="${orange}" stroke-width="2.5"/>
      </g>`;
    });
  }
  scenes.ropeSteps=function(host){
    const X=i=>84+80*i,mid=257,A=115;
    host.innerHTML=`<svg viewBox="0 0 862 550" text-anchor="middle" class="motion-plot">
      <g data-single>
        <g data-time></g>
        <text x="405" y="62" font-size="28" fill="${orange}">橙圈标出即将起振的点</text>
        <text x="657" y="62" font-size="28" fill="${blue}">传播方向</text>${arrow(733,51,92)}
        ${guides(X,mid,A)}
        <path d="M64 ${mid-A}H827M64 ${mid+A}H827" stroke="#a0c8c3" stroke-width="2" stroke-dasharray="6 7"/>
        <g font-family="Times New Roman,serif" font-style="italic" font-size="29">
          <text x="36" y="${mid-A+9}">A</text><text x="35" y="${mid+A+9}">−A</text>
          <text x="36" y="${mid+9}" font-style="normal">0</text>
        </g>
        ${labels(X,428)}
        <path data-profile stroke="${sea}" fill="none" stroke-width="6"/>
        ${sequence(10,i=>`<circle data-knot="${i}" cx="${X(i)}" r="14" stroke="white" stroke-width="2.5"/>`)}
        <circle data-ring cy="${mid}" r="21" fill="none" stroke="${orange}" stroke-width="4"/>
        <text data-note x="431" y="512"></text>
      </g>
      <g data-five display="none">${fiveFrames()}</g>
    </svg>`;
    const q=selector=>host.querySelector(selector);
    const knots=host.querySelectorAll('[data-knot]'), rows=host.querySelectorAll('[data-row]');
    const single=q('[data-single]'), five=q('[data-five]'), time=q('[data-time]');
    const path=q('[data-profile]'), ring=q('[data-ring]'), note=q('[data-note]');
    const notes=[
      symbol(0)+' 刚要向上动，右边的点还没动。',
      symbol(0)+' 到了最高点，'+symbol(2)+' 刚要向上动。',
      symbol(0)+' 回到平衡位置，'+symbol(2)+' 最高，'+symbol(4)+' 刚要动。',
      symbol(0)+' 到了最低点，'+symbol(4)+' 最高，'+symbol(6)+' 刚要动。',
      symbol(0)+' 完成一次振动，'+symbol(8)+' 刚要动，'+symbol(9)+' 还没动。'
    ];
    let lastNote;
    return (u,mode,compare)=>{
      single.setAttribute('display',compare?'none':'inline');
      five.setAttribute('display',compare?'inline':'none');
      if(compare){
        rows.forEach((row,i)=>row.firstElementChild.setAttribute('opacity',i===4*u?1:0));
        return;
      }
      time.innerHTML=clock(u,78,51);
      const Y=i=>mid-A*vibration(u,i);
      path.setAttribute('d',wave(X,Y));
      knots.forEach((node,i)=>{
        node.setAttribute('cy',Y(i));
        node.setAttribute('fill',color(i,u));
      });
      const next=Math.ceil(8*u);
      ring.setAttribute('cx',X(next));
      const message=notes[u*4]??(Number.isInteger(8*u)?symbol(next)+' 刚要向上动。':
        '振动正从 '+symbol(next-1)+' 传向 '+symbol(next)+'。');
      if(message!==lastNote){
        lastNote=message;
        note.innerHTML=message;
      }
    };
  };
})();
