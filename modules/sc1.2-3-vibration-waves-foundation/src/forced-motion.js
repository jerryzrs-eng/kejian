// 2.6. Each copy owns its clock, SVG paint servers and controls.
;(() => {
  'use strict';
  const model=Courseware.foundationMotion;
  const {bar,driven,released,driveHz,angle,lengths,period,driver,beam}=model;
  const teal='#047669', blue='#235ba2', orange='#bd491c', ink='#17364c';
  // End with A and G close to their turning point, not crossing the centre.
  const drivenDuration=7.75*period, freeDuration=4*period;
  const seconds=u=>(Math.floor(100*u)/100).toFixed(2);
  let serial=0;
  const label=(x,y,s,fill=ink,anchor='middle',cls='')=>
    `<text x="${x}" y="${y}" fill="${fill}" text-anchor="${anchor}" class="${cls}">${s}</text>`;
  const translate=(el,x,y)=>el.setAttribute('transform',`translate(${x} ${y})`);
  function draw(host,desc,body){
    const prefix='forced-'+(++serial)+'-';
    const metal=(id,stops,vertical=false)=>
      `<linearGradient id="${prefix+id}" x2="${vertical?0:1}" y2="${vertical?1:0}">${stops.map((s,i)=>
        `<stop offset="${i/(stops.length-1)}" stop-color="${s}"/>`).join('')}</linearGradient>`;
    const steel=['#45677d','#a9c4d3','#f6fcff','#9bb9c9','#425e74'];
    const sphere=(id,light,mid,edge)=>`<radialGradient id="${prefix+id}" cx=".3" cy=".23" r=".8">
      <stop stop-color="${light}"/><stop offset=".48" stop-color="${mid}"/><stop offset="1" stop-color="${edge}"/></radialGradient>`;
    host.innerHTML=`<svg class="motion-plot" viewBox="0 0 862 550" role="img" aria-label="${desc}">
      <defs>${metal('rail',steel,true)}${metal('post',steel)}
        ${metal('weight',['#9d3813','#eb7a37','#ffbd79','#ed7f38','#a73911'])}
        ${sphere('bob','#f8feff','#8ba9ba','#23445c')}
        ${sphere('drive','#fff6cd','#f8924c','#aa3c0c')}
        ${sphere('match','#ecfff8','#38bca9','#005a50')}
      </defs>${body.replaceAll('@id-',prefix)}</svg>`;
    return s=>host.querySelector(s);
  }

  // The left instrument and the right traces share one time coordinate.
  function springPanel(host){
    const traces=[['横杆',blue,139],['钩码',orange,353]];
    const get=draw(host,'横杆下挂弹簧和钩码。蓝线记录横杆的运动，橙线记录钩码的运动。',`
      <defs><clipPath id="@id-window"><rect class="window" x="425" y="65" width="0" height="382"/></clipPath></defs>
      <g stroke="#577389" stroke-width="2">
        ${[53,332].map(x=>`<rect x="${x}" y="57" width="16" height="436" rx="6" fill="url(#@id-post)"/>`).join('')}
        <rect x="36" y="484" width="329" height="19" rx="6" fill="url(#@id-rail)"/>
        <rect x="61" y="501" width="43" height="7" rx="3" fill="${ink}"/>
        <rect x="298" y="501" width="43" height="7" rx="3" fill="${ink}"/>
      </g>
      <g class="rod">
        <rect x="49" y="-10" width="303" height="20" rx="5" fill="#377fc4" stroke="#164f8e" stroke-width="2"/>
        <path d="M60 -5H341" stroke="#9acbf4" stroke-width="3"/>
        ${[44,323].map(x=>`<rect x="${x}" y="-16" width="34" height="32" rx="5" fill="url(#@id-post)" stroke="#4d6777" stroke-width="2"/>`).join('')}
        <circle cx="200" cy="14" r="7" fill="none" stroke="${ink}" stroke-width="3"/>
      </g>
      <path class="spring" stroke="#446078" fill="none" stroke-width="6" stroke-linecap="round"/>
      <path class="shine" stroke="#c7dce8" fill="none" stroke-width="2" transform="translate(0 -1)"/>
      <g class="mass" stroke="#97411e" stroke-width="2">
        <path d="M200 -37V-46q-15 -9 -4 -16q10 -4 12 5" fill="none" stroke="#405a70" stroke-width="4"/>
        <path d="M159 -29Q200 -42 241 -29V30Q200 44 159 30Z" fill="url(#@id-weight)"/>
        <ellipse cy="-29" cx="200" rx="41" ry="8" fill="#ffb26a"/>
        <rect x="191" y="-40" width="18" height="11" rx="4" fill="#d96726"/>
        <path d="M159 0Q200 14 241 0" fill="none"/>
      </g>
      ${traces.map(([name,color,y],i)=>`
        ${label(427,y-82,name,color,'start')}
        ${label(817,y-82,'',color,'end','value count'+i)}
        <path d="M427 ${y}h388" stroke="#a1b4bf" stroke-width="2" stroke-dasharray="7 7"/>
        <path class="guide${i}" stroke="${color}" stroke-width="4" opacity=".18" fill="none"/>
        <path class="trace${i}" stroke="${color}" stroke-width="5" clip-path="url(#@id-window)" fill="none"/>
        <circle class="dot${i}" r="9" fill="${color}" stroke="white" stroke-width="2"/>
      `).join('')}
      <path d="M428 457H818" fill="none" stroke="#cfdee2" stroke-width="2"/>
      ${label(428,506,'慢放',ink,'start','minor')}
      ${label(817,506,'',ink,'end','clock')}
    `);
    const rod=get('.rod'),mass=get('.mass'),spring=get('.spring'),shine=get('.shine');
    const clip=get('.window'),clock=get('.clock');
    const rows=traces.map(([, ,y],i)=>({y,dot:get('.dot'+i),trace:get('.trace'+i),guide:get('.guide'+i),count:get('.count'+i)}));
    let functions,previous;
    return (u,free)=>{
      if(previous!==free){
        previous=free;
        functions=free?[()=>0,released]:[bar,driven];
        rows.forEach(({y,trace,guide},i)=>{
          const d=Array.from({length:241},(_,j)=>
            (j?'L':'M')+(427+388*j/240).toFixed(1)+' '+(y+functions[i](j/240)).toFixed(2)).join('');
          trace.setAttribute('d',d);guide.setAttribute('d',d);
        });
      }
      const top=100+functions[0](u),bottom=362+functions[1](u);
      translate(rod,0,top);translate(mass,0,bottom);
      const start=top+31, pitch=(bottom-73-start)/10;
      let d=`M200 ${top+19}V${start}`;
      for(let n=0;n<10;n++){
        const y=start+n*pitch;
        d+=`C276 ${y+pitch*.24} 124 ${y+pitch*.76} 200 ${y+pitch}`;
      }
      d+=`V${bottom-56}`;
      spring.setAttribute('d',d);shine.setAttribute('d',d);
      clip.setAttribute('width',2+388*u);
      rows.forEach(({dot,y,count},i)=>{
        translate(dot,427+388*u,y+functions[i](u));
        count.textContent=free?(i?'振幅减小':'固定'):Math.floor(u*driveHz)+' 次';
      });
      clock.textContent=seconds(u)+' s / 1.00 s';
    };
  }

  // Thin arcs accumulate the actual sweep, even when the bob passes its centre.
  function pendulumPanel(host){
    const x=i=>95+112*i, pivot=99, samples=800;
    const get=draw(host,'七个摆共用横梁，橙色的 D 摆较重。可比较摆长，观察各摆的运动范围。',`
      ${lengths.map((_,i)=>label(x(i),49,'ABCDEFG'[i],i===driver?orange:ink,'middle','value letter'+i)).join('')}
      <g class="support">
        <rect x="32" y="69" width="798" height="21" rx="5" stroke="#506e84" stroke-width="2" fill="url(#@id-rail)"/>
        ${lengths.map((l,i)=>`
          <rect x="${x(i)-10}" y="81" width="20" height="19" rx="4" fill="url(#@id-post)" stroke="#47637a" stroke-width="2"/>
          <path d="M${x(i)} ${pivot}v${l}" stroke="#acbec7" stroke-width="2" stroke-dasharray="7 6"/>
          <path class="sweep${i}" fill="none" stroke-linecap="round" stroke-width="7" opacity=".65"/>
        `).join('')}
        <g class="length-guide" style="display:none">
          <path d="M37 ${pivot+lengths[driver]}H825" stroke="${teal}" stroke-width="3" stroke-dasharray="10 7"/>
          ${[0,driver,6].map(i=>`<path d="M${x(i)} ${pivot}v${lengths[i]}" stroke="${teal}" stroke-width="3" stroke-dasharray="8 6"/>
            <circle cx="${x(i)}" cy="${pivot+lengths[i]}" r="6" fill="${teal}"/>`).join('')}
        </g>
        ${lengths.map((l,i)=>`
          <g transform="translate(${x(i)} ${pivot})">
            <g class="pendulum${i}">
              <path d="M0 0V${l}" stroke="${i===driver?orange:ink}" stroke-width="${i===driver?4:3}"/>
              <circle cy="${l}" r="${i===driver?25:18}" fill="url(#@id-${i===driver?'drive':'bob'})"/>
            </g>
            <circle r="5" fill="${ink}"/>
          </g>`).join('')}
      </g>
      ${label(431,533,'',ink,'middle','hint')}
    `);
    const rope=get('.support'), guide=get('.length-guide'), hint=get('.hint');
    const items=lengths.map((l,i)=>({
      pendulum:get('.pendulum'+i),sweep:get('.sweep'+i),letter:get('.letter'+i),match:l===lengths[driver]
    }));
    // Cache swept angles so dragging the clock backwards also rewinds the arcs.
    const history=lengths.map((l,i)=>{
      let min=Infinity,max=-Infinity;
      return Array.from({length:samples+1},(_,j)=>{
        const a=angle(i,drivenDuration*j/samples,false);
        min=Math.min(min,a);max=Math.max(max,a);
        return [min,max];
      });
    });
    const bobFill=items[0].pendulum.querySelector('circle').getAttribute('fill');
    return (u,free,compare)=>{
      const t=u*(free?freeDuration:drivenDuration);
      translate(rope,free?0:beam(t),0);
      guide.style.display=compare?'':'none';
      items.forEach(({pendulum,sweep,letter,match},i)=>{
        const color=i===driver?orange:match&&compare?teal:ink;
        letter.setAttribute('fill',color);
        if(match&&i!==driver) pendulum.querySelector('circle').setAttribute('fill',compare?bobFill.replace('bob','match'):bobFill);
        pendulum.setAttribute('transform',`rotate(${-angle(i,t,free)*180/Math.PI})`);
        const [lo,hi]=history[i][Math.floor(u*samples)];
        const r=lengths[i]+(i===driver?32:25);
        const point=a=>(x(i)+r*Math.sin(a))+' '+(pivot+r*Math.cos(a));
        sweep.setAttribute('stroke',color);
        sweep.setAttribute('d',free||lo===hi?'':`M${point(lo)}A${r} ${r} 0 0 0 ${point(hi)}`);
      });
      hint.setAttribute('fill',compare?teal:ink);
      hint.textContent=compare?'A、D、G 摆长相同，固有频率相同。':
        free?'一起松手，哪些摆的节奏相同？':u?'看摆球下方的弧线，比较摆动范围。':'松开橙色的 D 摆，观察其余六个摆。';
    };
  }

  function lesson(host,isSpring){
    const group=host.parentElement;
    const caption=group.parentElement.querySelector('.caption');
    const original=caption?.textContent;
    const paint=isSpring?springPanel(host):pendulumPanel(host);
    const controls=document.createElement('div');
    controls.className='movie motion-controls';
    controls.innerHTML=`
      <button type="button" class="play"></button>
      <input type="range" min="0" max="1000" value="0" aria-label="动画进度">
      <button type="button" data-mode="free">${isSpring?'松手':'自由摆动'}</button>
      <button type="button" data-mode="drive">${isSpring?'横杆带动':'D 摆带动'}</button>
      ${isSpring?'':'<button type="button" class="compare" aria-pressed="false">比摆长</button>'}
      <button type="button" class="rewind">复位</button>`;
    group.appendChild(controls);
    const play=controls.querySelector('.play'),range=controls.querySelector('input');
    const reset=controls.querySelector('.rewind'),compare=controls.querySelector('.compare');
    const modes=controls.querySelectorAll('[data-mode]');
    let free=isSpring,showLength=false,running=false,u=0,lastStep=0;
    function render(){
      if(u>=1)running=false;
      paint(u,free,showLength);
      range.value=Math.round(u*1000);
      range.setAttribute('aria-valuetext',isSpring?seconds(u)+' 秒':Math.round(u*100)+'%');
      const name=running?'暂停':u===1?'重播':u?'继续':!isSpring&&!free?'释放 D 摆':'播放';
      if(play.textContent!==name)play.textContent=name;
      reset.disabled=!u&&!running&&!showLength;
    }
    function selectMode(next,position=0,show=false){
      free=next;u=position;running=false;showLength=show;
      modes.forEach(button=>button.setAttribute('aria-pressed',String((button.dataset.mode==='free')===free)));
      if(compare)compare.setAttribute('aria-pressed',String(showLength));
      const prompt=isSpring?'拉下钩码再松手，每次往复的幅度怎样变化？':'比较最短的 E 摆和最长的 C 摆，哪个摆得更快？';
      if(caption)caption.textContent=free?prompt:original;
      render();
    }
    function stop(){if(running){running=false;render();}}
    play.onclick=()=>{if(u===1)u=0;running=!running;render();};
    range.oninput=()=>{running=false;u=Number(range.value)/1000;render();};
    range.onpointerup=()=>range.blur();
    modes.forEach(button=>button.onclick=()=>selectMode(button.dataset.mode==='free'));
    reset.onclick=()=>selectMode(free);
    if(compare)compare.onclick=()=>{
      showLength=!showLength;
      compare.setAttribute('aria-pressed',String(showLength));render();
    };
    selectMode(free);
    return {
      stop,
      onStep({editing,step}){
        if(editing||group.classList.contains('a-hide')){stop();return;}
        // Follow the actual text reveals, so a new animation elsewhere on
        // the slide does not advance this experiment.
        const slide=group.closest('.slide');
        const shown=selector=>!!slide.querySelector('.layer .obj:not(.a-hide) '+selector);
        const stage=!step?0:shown('.result')?2:isSpring&&shown('.point')?1:0;
        if(stage===lastStep)return;
        lastStep=stage;
        // Presenter keys reveal a completed observation even without playing.
        if(!stage)selectMode(isSpring);
        else if(isSpring)selectMode(false,stage>1?1:0);
        else selectMode(false,1,true);
      },
      tick(dt){
        if(!running||document.hidden||document.querySelector('#black.show,#thumbs.open,#toc.open'))return;
        u=Math.min(1,u+dt/(isSpring?4:free?freeDuration:drivenDuration));
        render();
      }
    };
  }
  window.BasicScenes.driven=host=>lesson(host,true);
  window.BasicScenes.resonance=host=>lesson(host,false);
})();
