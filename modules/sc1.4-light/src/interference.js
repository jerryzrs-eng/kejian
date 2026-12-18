// 人教版 §4.3，第 95–100 页。双缝的俯视图中，屏的纵向为观察位置。
Courseware.light.interference = function(h) {
  'use strict';
  const {tx,it,sb,ah,dot,dash,dim,ray,arcA,wl} = h;

  // 渐变按各图实例生成，同一课件可以同时显示多页缩略图或复制页。
  function gradient(id, colors, vertical = false) {
    return h.gradient(id,colors.map((color,i)=>[i/(colors.length-1),color]),vertical);
  }

  function slits(x, center, d, top, bottom) {
    const id = h.uid(), a = center-d/2, b = center+d/2;
    let svg = gradient(id,['#384454','#83919e','#b7c4cf','#526073','#374050']);
    for (const [y,end] of [[top,a-10],[a+10,b-10],[b+10,bottom]]) {
      svg += `<rect x="${x-10}" y="${y}" width="20" height="${end-y}" rx="2" fill="url(#${id})"/>`;
    }
    return svg + tx(x-45,a+11,sb('S',1),'tx',37) + tx(x-45,b+11,sb('S',2),'tx',37);
  }

  // 两个同相点源。由 |r₂−r₁| = mλ 反求屏上位置，使滑杆、光路和条纹亮暗一致。
  function twoSources(l,d,lambda) {
    return {
      offset(m) {
        const delta = m*lambda;
        return delta/2*Math.sqrt(1+4*l*l/(d*d-delta*delta));
      },
      intensity(y) {
        const delta = Math.hypot(l,y+d/2)-Math.hypot(l,y-d/2);
        return Math.cos(Math.PI*delta/lambda)**2;
      }
    };
  }

  // 用平滑的光带直接显示屏上强度，避免叠加函数图像。
  function screen(x,y,w,height,intensity,color,vertical = true) {
    const id = h.uid(), samples = 160;
    const stops = Array.from({length:samples+1},(_,i) => {
      const pos = i/samples;
      const I = intensity((pos-.5)*(vertical ? height : w));
      return `<stop offset="${pos}" stop-color="${color}" stop-opacity="${I.toFixed(3)}"/>`;
    });
    return `<defs><linearGradient id="${id}" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${stops.join('')}</linearGradient></defs>
      <rect x="${x-3}" y="${y-3}" width="${w+6}" height="${height+6}" rx="6" fill="#10151c" stroke="#687580" stroke-width="2"/>
      <rect x="${x}" y="${y}" width="${w}" height="${height}" rx="4" fill="url(#${id})"/>`;
  }

  function young({step}) {
    const sx = 194, px = 734, cy = 340, d = 216, lambda = 30;
    const waves = twoSources(px-sx,d,lambda);
    const clip = h.uid();
    let svg = `<defs><clipPath id="${clip}"><rect x="${sx}" y="74" width="${px-sx}" height="532"/></clipPath></defs>
      <path fill="var(--inc-bg)" d="M24 160H${sx}V520H24Z"/>
      <path fill="var(--inc-bg)" opacity=".55" d="M${sx} 232L${px} 74V606Z M${sx} 448L${px} 74V606Z"/>`;
    for (let i=1; i<=5; i++) {
      const x = sx-i*lambda;
      const wave = i <= 2 ? `M${x} 160V207 M${x} 257V423 M${x} 473V520` : `M${x} 160v360`;
      svg += `<path d="${wave}" stroke="var(--inc)" opacity=".42" stroke-width="3"/>`;
    }
    svg += tx(101,129,'单色光','tx cj',34) + tx(sx,653,'双缝','tx cj',34)
      + tx(px+45,653,'光屏','tx cj',34) + slits(sx,cy,d,74,606);
    for (const y of [cy-d/2,cy+d/2]) {
      svg += `<path d="M26 ${y}H116" stroke="var(--inc)" stroke-width="4"/>` + ah(108,y,0,13,'fP');
      if (step >= 1) {
        let fronts = '';
        for (let r=lambda; r<690; r+=lambda) fronts += `M${sx} ${y-r}a${r} ${r} 0 0 1 0 ${2*r}`;
        svg += `<path d="${fronts}" stroke="var(--inc)" opacity=".55" stroke-width="2.8" fill="none" clip-path="url(#${clip})"/>`;
      }
      svg += dot(sx,y,8,'fP');
    }
    svg += screen(px,74,90,532,step >= 2 ? waves.intensity : () => 0,'#ff3928');
    if (step >= 2) {
      for (const [m,label] of [[0,'加强'],[1.5,'减弱']]) {
        const y = cy-waves.offset(m);
        svg += `<path class="gy" d="M834 ${y}h25"/>` + tx(869,y+11,label,'tx cj',32,'start');
      }
    }
    return {svg};
  }

  function observation({step,x}, exercise = false) {
    const sx = 142, px = 722, cy = exercise ? 271 : 340;
    const d = 196, waves = twoSources(px-sx,d,25.5);
    const m = exercise ? 1.5 : x;
    const y = cy-waves.offset(m), top = 56, height = 2*(cy-top);
    const visible = !exercise || step >= 3;
    const color = exercise ? wl(500) : '#ff3928';
    let svg = slits(sx,cy,d,top,cy+height/2) + screen(px,top,102,height,visible ? waves.intensity : () => 0,color);
    svg += dash(`M${sx} ${cy}H${px}`);
    svg += ray(sx,cy-d/2,px,y,'I',{noh:true}) + ray(sx,cy+d/2,px,y,'A',{noh:true});
    const t = .29, labelX = sx+t*(px-sx);
    svg += tx(labelX,(1-t)*(cy-d/2)+t*y-23,sb('r',1),'tx',38)
      + tx(labelX,(1-t)*(cy+d/2)+t*y+52,sb('r',2),'tA',38);
    // 标记设在屏边，避免覆盖待观察的亮纹或暗纹。
    // 半波长处两点只相距约 39 个绘图单位，标签分别放到标记的外侧。
    const gap = m===.5 ? 13 : 0;
    if (m !== 0) svg += tx(887,cy+11+gap,sb('P',0),'tg',37);
    svg += dot(px,y,9,'acf') + ah(845,y,180,13,'acf') + tx(887,y+11-gap,m===0 ? sb('P',0) : it('P'),'tA',40);
    if (exercise) {
      svg += dim(191,701,576,sb('r',2)+' − '+sb('r',1)+' = 750 nm','acl','tA');
      if (step >= 2) {
        for (let i=0; i<3; i++) {
          const start = 191+170*i;
          if (i) svg += `<path class="acl" d="M${start} 576v11"/>`;
          svg += tx(start+85,628,'250 nm','tx',34);
        }
      }
      return {svg,note:step >= 1 ? '<i>λ</i> = 500 nm' : ''};
    }
    const result = Number.isInteger(m) ? '相互加强，出现亮条纹' : '相互削弱，出现暗条纹';
    return {svg,note:step ? result : ''};
  }

  function spacing({step}) {
    const sx = 166, px = 754, cy = 342, d = 148, y = 142;
    const a = cy-d/2, b = cy+d/2, l = px-sx;
    const theta = Math.atan2(cy-y,l);
    const r1 = Math.hypot(l,a-y), r2 = Math.hypot(l,b-y);
    const mx = px-l*r1/r2, my = y+(b-y)*r1/r2; // 以 P₁ 为圆心、r₁ 为半径截取 M。
    const intensity = dist => Math.cos(Math.PI*dist/100)**2;
    let svg = slits(sx,cy,d,68,550) + screen(px,68,54,548,step >= 3 ? intensity : () => 0,'#ff3928');
    svg += dash(`M${sx} ${cy}H${px}M${sx} ${cy}L${px} ${y}`)
      + ray(sx,a,px,y,'I',{noh:true}) + ray(sx,b,px,y,'I',{noh:true});
    svg += tx(448,184,sb('r',1),'tx',38) + tx(540,291,sb('r',2),'tx',38)
      + tx(843,y+11,sb('P',1),'tx',36) + tx(843,cy+11,sb('P',0),'tx',36)
      + tx(sx-42,cy+11,it('O'),'tx',36);
    svg += `<path class="gy" d="M64 ${a}V${b}M53 ${a}h22M53 ${b}h22"/>`
      + tx(36,cy+12,it('d'),'tx',38) + dim(sx,px,641,it('l'));
    if (step >= 1) {
      svg += `<path class="gy dash" d="M${sx} ${a}L${mx} ${my}"/><path class="acs" d="M${sx} ${b}L${mx} ${my}"/>`
        + dot(mx,my,7,'acf') + tx(mx+20,my+47,it('M'),'tA',37)
        + arcA(sx,cy,107,0,-theta,'acl') + tx(301,331,it('θ'),'tA',34);
    }
    if (step >= 2) {
      svg += `<path class="gy" d="M889 ${cy}V${y}M878 ${cy}h22M878 ${y}h22"/>`
        + tx(918,(cy+y)/2+11,it('x'),'tx',38);
    }
    if (step >= 4) {
      svg += `<path class="acl" d="M839 442V542M828 442h22M828 542h22"/>`
        + tx(884,504,'Δ'+it('x'),'tA',36);
    }
    return {svg,note:step ? '<i>P</i><sub>1</sub><i>M</i> = <i>r</i><sub>1</sub>　　<i>S</i><sub>2</sub><i>M</i> = <i>r</i><sub>2</sub> − <i>r</i><sub>1</sub>' : ''};
  }

  function fringe({step}) {
    const rows = [['红光',630,'#ff3928'],['黄光',576,'#ffe329'],['蓝光',450,'#2f66ff']];
    const d = .36, l = 1, scale = 72, center = 544;
    let svg = '';
    rows.forEach(([name,lambda,color],i) => {
      const y = 91+217*i, dx = lambda*l/(1000*d), pitch = dx*scale;
      const intensity = pos => Math.cos(Math.PI*pos/pitch)**2;
      svg += screen(center-378,y,756,118,intensity,color,false);
      svg += tx(88,y+51,name,'tx cj',36) + tx(88,y+97,lambda+' nm','tg',32);
      if (step >= 1) {
        svg += `<path class="acl" d="M${center} ${y-3}v-29h${pitch}v29"/>`
          + tx(center+pitch/2,y-45,dx.toFixed(2)+' mm','tA',34);
      }
    });
    return {svg,note:'<i>d</i> = 0.36 mm　　<i>l</i> = 1.00 m'};
  }

  // 单次反射近似。空气—液膜的前表面反射多半波损失，故极薄处为暗纹。
  function film({choice}) {
    const white = choice === 'white';
    const n = 1.33, slope = 178/264, angle = Math.asin(Math.sin(Math.atan(slope))/n);
    const y1 = 258, y2 = y1+112*Math.tan(angle), y3 = 2*y2-y1;
    const glass = h.uid(), bands = h.uid(), metal = h.uid();
    let svg = gradient(glass,['#74b8c9','#dcf8ff','#b4e4ee','#7aaab8'])
      + gradient(metal,['#73858c','#e5edf1','#8199a5','#667886','#c6d5dd','#536671']);
    svg += `<rect x="304" y="111" width="112" height="460" fill="url(#${glass})" opacity=".62"/>
      <path d="M304 111V571M416 111V571" stroke="#418299" stroke-width="4"/>
      <path class="gy" d="M256 60h24l24 45M464 60h-24l-24 45"/>`;
    svg += tx(242,70,'前表面','tx cj',33,'end') + tx(478,70,'后表面','tx cj',33,'start');
    svg += ray(40,80,304,y1,'I') + ray(304,y1,40,436,'A')
      + ray(304,y1,416,y2,'A',{hs:10}) + ray(416,y2,304,y3,'A',{hs:10})
      + ray(304,y3,40,y3+178,'A') + dot(304,y1,7,'acf') + dot(416,y2,7,'acf');
    svg += tx(226,645,'液膜局部剖面','tx cj',34);
    const colors = Array.from({length:181},(_,i) => {
      const thickness = 8+1120*i/180;
      const I = lambda => Math.sin(2*Math.PI*n*thickness*Math.cos(angle)/lambda)**2;
      const rgb = white ? [625,540,455].map(l => (I(l-24)+2*I(l)+I(l+24))/4) : [I(589),.80*I(589),.03*I(589)];
      return 'rgb('+rgb.map(v => Math.round(9+244*v)).join(',')+')';
    });
    svg += gradient(bands,colors,true);
    svg += `<rect x="607" y="111" width="262" height="460" rx="38" fill="url(#${bands})" stroke="#52606b" stroke-width="17"/>
      <rect x="607" y="111" width="262" height="460" rx="38" fill="none" stroke="url(#${metal})" stroke-width="10"/>
      <rect x="619" y="123" width="238" height="436" rx="29" fill="none" stroke="white" opacity=".22" stroke-width="3"/>`;
    svg += tx(912,151,'薄','tg cj',32) + tx(912,555,'厚','tg cj',32)
      + tx(738,645,'正面观察','tx cj',34);
    return {svg};
  }

  return {
    young:{label:'同相双缝发出的两列光波在屏上叠加',draw:young},
    paths:{
      label:'改变路程差，观察光屏上 P 点的明暗',
      range:{label:'路程差',min:0,max:3,step:.5,value:1,format:x => x ? (x===1 ? '' : x+' ')+'<i>λ</i>' : '0'},
      preset:step => ({x:step>=3 ? 0 : step===2 ? 1.5 : 1}),
      draw:observation
    },
    spacing:{label:'双缝干涉的光路与相邻亮条纹间距',draw:spacing},
    fringe:{label:'同一双缝和屏距下红、黄、蓝光的条纹间距',draw:fringe},
    bright:{label:'比较 P 点的路程差与半波长',draw:state => observation(state,true)},
    film:{
      label:'液膜两个表面的反射光和干涉条纹',
      choices:[['yellow','单色黄光'],['white','白光']],
      preset:step => ({choice:step>=3 ? 'white' : 'yellow'}),
      draw:film
    }
  };
};
