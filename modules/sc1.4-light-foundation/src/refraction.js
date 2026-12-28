// 空气近似真空。用同一组光线坐标生成量角、比较数据、反向入射和更换介质的实验。
Courseware.light.refraction = function(h) {
  'use strict';
  const {tx,it,sb,n1,dot,dash,ray,arcA,D2R,UP,DN,FR,gradient} = h;
  const {sin,cos,asin,atan2} = Math;
  const {materials,measure}=Courseware.refractionModel;
  const cx=480, cy=340;
  const theta = i => '<i>θ</i><sub>'+i+'</sub>';
  const sineRatio = FR('sin '+theta(1),'sin '+theta(2));
  const degrees = v => +v.toFixed(1)+'°';

  function vessel({name,tint},upper) {
    const fluid = h.uid(), edge = h.uid();
    let glass = gradient(fluid,[[0,tint,.16],[.22,tint,.07],[.93,tint,.22],[1,tint,.32]],true) +
      gradient(edge,[[0,tint,.7],[.018,'#fff',.7],[.035,tint,.08],[.95,tint,.12],[.982,'#fff',.7],[1,tint,.62]]) +
      `<path d="M22 340H938V633Q938 651 919 651H41Q22 651 22 633Z" fill="url(#${fluid})"/>
       <path d="M22 340H938V633Q938 651 919 651H41Q22 651 22 633Z" fill="url(#${edge})" stroke="${tint}" stroke-opacity=".5" stroke-width="2"/>
       <path d="M30 347V630Q30 642 44 642H916Q930 642 930 630V347" stroke="#fff" stroke-opacity=".78" stroke-width="3" fill="none"/>`;
    if (name==='水') {
      for (const [x,y,r] of [[99,558,7],[125,526,11],[112,504,5],[843,416,8],[875,384,5]]) {
        glass += `<circle cx="${x}" cy="${y}" r="${r}" stroke="${tint}" stroke-opacity=".33" stroke-width="2" fill="#fff" fill-opacity=".16"/>
          <circle cx="${x-r*.3}" cy="${y-r*.32}" r="${r*.23}" fill="white" opacity=".86"/>`;
      }
    } else {
      glass += '<path d="M37 607L139 349H175L61 637H37ZM84 637L198 349H210L96 637ZM783 637L896 349H923L810 637Z" fill="white" opacity=".22"/>';
    }
    return glass + tx(837,120,upper,'tg cj',36) + tx(119,425,name,'tx cj',36);
  }

  // 以法线为零刻度。指示器落在刻度环上，背面短刻线在玻璃中仍可见。
  function dial(measuring,showNormal,tint) {
    const rim=h.uid(), face=h.uid();
    let svg = gradient(rim,[[0,'#536979'],[.06,'#b2c1ce'],[.28,'#f7fbfc'],[.51,'#a3b5bd'],[.76,'#768b9a'],[1,'#c7d5d6']],true) +
      gradient(face,[[0,'#f8fafb'],[.39,'#c9d5dd'],[.53,'#edf3f5'],[.87,'#a6bbc4'],[1,'#edf3f8']]) +
      `<circle cx="480" cy="348" r="303" fill="#173952" opacity=".11"/>
       <circle cx="480" cy="340" r="303" fill="url(#${rim})" stroke="#6f8493" stroke-width="2"/>
       <circle cx="480" cy="340" r="296" fill="url(#${face})" stroke="#fafcfc" stroke-width="2"/>
       <circle cx="480" cy="340" r="283" fill="var(--paper)" stroke="#798d9b" stroke-width="3"/>
       <circle cx="480" cy="340" r="276" fill="none" stroke="#8fa6b2" stroke-width="1.4"/>
       <path d="M198 340a282 282 0 0 0 564 0Z" fill="${tint}" opacity=".15"/>
       <path d="M22 340H938" stroke="${tint}" stroke-width="4"/>
       <path d="M26 345H934" stroke="white" stroke-width="2" opacity=".68"/>`;
    if (measuring) {
      let ticks='', labels='';
      for(let i=0;i<360;i++) {
        const a=i*D2R, r=i%10===0?248:i%5===0?255:266;
        const xy = r => n1(cx+r*sin(a))+' '+n1(cy-r*cos(a));
        ticks += 'M'+xy(r)+'L'+xy(275);
        // 刻度数字置于无光线的半边，给可拖动的光源留空间。
        if(i%15===0 && i%90 && i%180<90)
          labels += tx(cx+226*sin(a),cy-226*cos(a)+9,i%180,'tg dial-type',24);
      }
      svg += `<path d="${ticks}" stroke="var(--ink2)" stroke-width="1.6" fill="none"/>` + labels;
    }
    if(showNormal) {
      svg += dash('M480 64V616') +
        '<path d="M480 167h24l14 17" fill="none" stroke="var(--ink2)" stroke-width="2.5"/>' +
        tx(522,211,'法线','tg cj',30,'start');
    }
    return svg;
  }

  function laser(deg,under,fixed) {
    const body = h.uid(), grip = h.uid();
    const a = (under?180:0)-deg;
    return gradient(body,[[0,'#18293e'],[.12,'#40556a'],[.34,'#889aab'],[.46,'#4c6579'],[.84,'#1b2a3c'],[1,'#122033']]) +
      gradient(grip,[[0,'#526070'],[.23,'#d9e4e6'],[.4,'#f7fbff'],[.64,'#9eafb9'],[1,'#334657']]) +
      `<g transform="translate(480 340) rotate(${a})" ${fixed?'':'data-emitter=""'}>
        ${fixed?'':`<g fill="none" stroke="var(--acc)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
          ${deg>1 ? '<path d="M39 -290L47 -282L37 -276"/>' : ''}
          ${deg<(under?47:80) ? '<path d="M-39 -290L-47 -282L-37 -276"/>' : ''}
        </g>`}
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

  function apparatus(state,optics,background,exercise) {
    const {x,y}=optics;
    const reverse=state.choice==='reverse', compare=state.lab==='nidx';
    const labels=state.lab!=='angles' || state.step>=2;
    const showNormal=labels || state.step===1;
    const medium=exercise?.lower ?? materials[compare ? state.choice : 'water'];
    const a=x*D2R,b=y*D2R;
    const ax=cx-200*sin(a),ay=cy-200*cos(a), bx=cx+200*sin(b),by=cy+200*cos(b);
    const key=[medium.name,labels,showNormal].join();
    if(background.key!==key) {
      background.key=key;
      background.svg=vessel(medium,exercise?.upper ?? (compare?'真空':'空气')) + dial(labels,showNormal,medium.tint);
      if(exercise?.upper==='甲') {
        background.svg += '<path d="M22 340V45Q22 29 40 29H920Q938 29 938 45V340Z" fill="#4699d1" opacity=".09"/>';
      }
    }
    let svg = background.svg;
    if(labels && x) {
      const sector=(angle,dir,accent)=>{
        const sign=dir===UP?-1:1;
        return `<path d="M480 340v${sign*108}A108 108 0 0 0 ${n1(cx+sign*108*sin(angle))} ${n1(cy+sign*108*cos(angle))}Z" fill="${accent?'var(--acc-bg)':'var(--ink)'}" opacity="${accent?1:.06}"/>`+
          arcA(cx,cy,108,dir,dir-angle,accent?'acl':'wr');
      };
      svg+=sector(a,UP,reverse)+sector(b,DN,!reverse);
    }
    svg+=reverse ? ray(bx,by,cx,cy,'I',{at:.26})+ray(cx,cy,ax,ay,'A',{at:.77}) :
      ray(ax,ay,cx,cy,'I',{at:.26})+ray(cx,cy,bx,by,'A',{at:.77});
    svg+=laser(reverse?y:x,reverse,!!exercise)+dot(cx,cy,7);
    if(showNormal) svg+=tx(cx+20,cy-17,it('O'),'tx',32,'start');
    if(exercise) {
      // 两侧角标固定在各自的圆弧旁，不随光线方向交换。
      const angleLabel=(angle,sign,label,accent)=>tx(
        cx+sign*166*sin(angle/2),cy+sign*166*cos(angle/2)+13,
        label,accent?'tA':'tx',40);
      svg+=angleLabel(a,-1,exercise.alpha ?? degrees(x),reverse)+angleLabel(b,1,exercise.beta ?? degrees(y),!reverse);
    } else if(labels) {
      const readout=(x0,y0,idx,value)=>tx(x0,y0,sb('θ',idx),idx===1?'tx':'tA',39)+
        tx(x0,y0+61,degrees(value),(idx===1?'tx':'tA')+' read-degrees',45);
      svg+=readout(107,116,reverse?2:1,x)+readout(850,529,reverse?1:2,y);
    }
    return svg;
  }

  function observations(step,current) {
    const row = ({first,second,angleRatio,sineRatio},live) =>
      `<tr class="${live?'sample-live':''}"><td>${degrees(first)}</td><td>${degrees(second)}</td>
       ${step>=2?'<td>'+(angleRatio?.toFixed(2) ?? '—')+'</td>':''}
       ${step>=3?'<td class="constant">'+(sineRatio?.toFixed(2) ?? '—')+'</td>':''}</tr>`;
    const previous = step ? [20,40,60].map(a=>row(measure(a,materials.water.n),false)).join('') : '';
    return `<table aria-label="空气射入水的测角记录"><thead><tr>
      <th>入射角 ${theta(1)}</th><th>折射角 ${theta(2)}</th>
      ${step>=2?'<th>'+FR(theta(1),theta(2))+'</th>':''}
      ${step>=3?'<th>'+sineRatio+'</th>':''}</tr></thead>
      <tbody>${previous}${row(current,true)}</tbody></table>`;
  }

  function readout(state,angles) {
    const {lab,step,choice}=state;
    if(lab==='samples') return observations(step,angles);
    if(lab==='angles') {
      if(step<2) return '';
      return angles.x ? '<span>入射角 '+theta(1)+'</span><span class="hl">折射角 '+theta(2)+'</span>' : '<span>垂直入射　'+theta(1)+' = '+theta(2)+' = 0°</span>';
    }
    if(lab==='law') {
      if(step<2) return '';
      const ratio=angles.sineRatio;
      return ratio ? '<span class="live-output">'+sineRatio+' ≈ <b>'+ratio.toFixed(2)+'</b></span>' :
        '<span>垂直入射　'+theta(1)+' = '+theta(2)+' = 0°</span>';
    }
    const n=materials[choice].n;
    return (step>=1?'<span class="reading"><i>n</i> = <b>'+n.toFixed(2)+'</b></span>':'') +
      (step>=3?'<span class="reading"><i>v</i> ≈ <b>'+(3/n).toFixed(2)+'</b> × 10<sup>8</sup> m/s</span>':'');
  }

  const buttons = {
    law:[['forward','空气 → 水'],['reverse','水 → 空气']],
    nidx:Object.entries(materials).map(([key,m])=>[key,m.name])
  };
  function materialIcon(key) {
    const drawing={
      water:'<path d="M16 3C13 9 6.5 15 6.5 20a9.5 9.5 0 0 0 19 0C25.5 15 19 9 16 3ZM11 20q0 4 4 5"/>',
      glass:'<path d="M3 9L13 4L29 8V23L19 28L3 24ZM3 9L19 13L29 8M19 13V28M9 15l-2 4M14 16l-3 6"/>',
      diamond:'<path d="M2 12L9 5H23L30 12L16 28ZM2 12H30M9 5L11 12L16 28L21 12L23 5M11 12L16 5L21 12"/>'
    }[key];
    return drawing ? `<svg viewBox="0 0 32 32" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${drawing}</svg>` : '';
  }
  const labels = {
    angles:'从法线量起的入射角和折射角',samples:'测量从空气射入水中的光线方向',
    law:'沿相同的光路正向、反向入射',nidx:'光从真空射入不同介质'
  };
  function mount(host) {
    const lab=host.dataset.lab, choices=buttons[lab], last=Number(host.dataset.steps);
    const state={lab,step:-1,x:45,choice:choices?.[0][0]};
    const select=choices ? `<div class="opt-options" role="group" aria-label="${labels[lab]}">${choices.map(([key,name])=>
      `<button type="button" data-choice="${key}">${materialIcon(key)}${name}</button>`).join('')}</div>` :
      `<label class="opt-control"><span>入射角</span>
        <input type="range" min="0" max="80" step="1" aria-label="入射角"><output></output></label>`;
    host.innerHTML=`<div class="lab bench">
      <svg class="optic" viewBox="0 0 960 680" role="img" aria-label="${labels[lab]}"></svg>
      <div class="opt-note"></div>
      <div class="opt-controls">${select}
      <button class="opt-reset" data-reset type="button" title="复位" aria-label="复位">
        <svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5 5v8h8M5 13A11.5 11.5 0 1 1 6 22"/></svg>
      </button></div></div>`;
    const svg=host.querySelector('.optic'), note=host.querySelector('.opt-note');
    const input=host.querySelector('input'), output=host.querySelector('output');
    const options=host.querySelectorAll('[data-choice]'), background={};
    function render() {
      const medium=materials[lab==='nidx'?state.choice:'water'];
      const angles=measure(state.x,medium.n,state.choice==='reverse');
      svg.innerHTML=apparatus(state,angles,background);
      note.innerHTML=readout(state,angles);
      if(input) {
        input.value=state.x;
        output.value=degrees(state.x);
        input.setAttribute('aria-valuetext',output.value);
        input.style.setProperty('--position',state.x/80*100+'%');
      }
      for(const btn of options) btn.setAttribute('aria-pressed',btn.dataset.choice===state.choice);
    }
    function defaults(step) {
      if(lab==='angles') return {x:step===3?0:45};
      if(lab==='samples') return {x:step?75:20};
      if(lab==='law') return {x:50,choice:step===3?'reverse':'forward'};
      return {x:60,choice:['water','water','glass','glass'][step]};
    }
    host.querySelector('[data-reset]').addEventListener('click',()=>{
      Object.assign(state,defaults(state.step));
      render();
    });
    if(input) {
      input.addEventListener('input',()=>{state.x=input.valueAsNumber;render();});
      input.addEventListener('pointerup',()=>input.blur());
    }
    for(const btn of options) btn.addEventListener('click',()=>{
      state.choice=btn.dataset.choice;
      render();
    });
    // 取 SVG 本地坐标，适配缩放和留白。反向拖动只沿能还原的原光路移动。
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
      const reverse=state.choice==='reverse', d=reverse?1:-1;
      const a=atan2(Math.max(0,d*(p.x-cx)),Math.max(0,d*(p.y-cy)));
      const max=80*D2R;
      const x=Math.round((reverse?asin(Math.min(sin(max),sin(a)*materials.water.n)):Math.min(a,max))/D2R);
      if(x!==state.x) {state.x=x;render();}
    });
    function stop() {
      if(active!==null && svg.hasPointerCapture(active)) svg.releasePointerCapture(active);
      active=null;
      svg.classList.remove('dragging');
    }
    svg.addEventListener('lostpointercapture',stop);
    function show(step) {
      if(step===state.step && step!==0) return;
      // 探索过程中保留当前角度，只有演示条件发生改变的步骤才切换预设。
      const prior=defaults(state.step), next=defaults(step);
      for(const key in next) if(step===0 || prior[key]!==next[key]) state[key]=next[key];
      state.step=step;
      render();
    }
    show(0);
    return {stop,onStep({step,editing}) {show(editing?last:Math.min(step,last));}};
  }
  // 固定题设，翻页笔切换到相应方向，也可手动切换比较同一条光路。
  function exercise(spec) {
    return {
      label:spec.label,
      choices:spec.choices,
      preset:step=>({choice:spec.choices[step>=spec.turnAt?1:0][0]}),
      draw(state) {
        const optics=measure(spec.angle,spec.ratio,state.choice==='reverse');
        return {svg:apparatus(state,optics,{},spec),note:spec.note};
      }
    };
  }
  return {
    angles:{mount},samples:{mount},law:{mount},nidx:{mount},
    indexPair:exercise({
      label:'单色光在甲、乙两种介质间的光路',
      upper:'甲',lower:{name:'乙',tint:'#30a698'},angle:asin(.8)/D2R,ratio:.8/.6,
      alpha:it('α'),beta:it('β'),note:'sin <i>α</i> = 0.80　　sin <i>β</i> = 0.60',
      choices:[['forward','甲 → 乙'],['reverse','乙 → 甲']],turnAt:1
    }),
    indexVacuum:exercise({
      label:'单色光在介质 M 与真空间的光路',
      upper:'真空',lower:{name:'介质 '+it('M'),tint:'#219dbd'},angle:45,ratio:Math.SQRT2,
      choices:[['reverse','M → 真空'],['forward','真空 → M']],turnAt:2
    })
  };
};
