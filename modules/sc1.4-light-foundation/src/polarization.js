Courseware.light.polarization = function (h) {
  'use strict';
  const { tx, it, n1, arr, dash, ray, D2R } = h;
  const { sin, cos, PI } = Math;
  const title = (x,y,str,size=34,cls='tx') => tx(x,y,str,cls+' cj',size);
  const group = (transform,content) => `<g transform="${transform}">${content}</g>`;
  const path = (d,stroke,width,fill='none') =>
    `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round"/>`;

  // 每个实例独立的材质，避免复制页面后引用同名渐变。
  function paint() {
    let defs = '';
    function gradient(colors, radial=false) {
      const tag = radial ? 'radialGradient' : 'linearGradient';
      const id = h.uid();
      const stops = colors.map((stop,i) => {
        const [color,opacity=1] = stop.split(' ');
        return `<stop offset="${i/(colors.length-1)}" stop-color="${color}" stop-opacity="${opacity}"/>`;
      });
      defs += `<${tag} id="${id}" ${radial?'':'x2="0" y2="1"'}>${stops.join('')}</${tag}>`;
      return `url(#${id})`;
    }
    return {
      gradient,
      metal: gradient(['#5e788e','#d7e6ee','#7c94a8','#263949','#627e92']),
      glow: gradient(['#fffdd7','#ffcb6d .55','#ff9427 0'],true),
      scene: svg => `<defs>${defs}</defs>` + svg
    };
  }

  // 从侧前方观察，传播方向为画面的水平方向，纵深沿斜线投影。
  function waves({step}) {
    const p = paint(), spring = step >= 3, boards = step >= 2;
    const wood = p.gradient(['#f6d39a','#e6af70','#c7864d']);
    function board(horizontal) {
      const slit = horizontal ? 'M-82 -20H82V20H-82Z' : 'M-24 -85H24V85H-24Z';
      return group('matrix(.61 -.25 0 1 485 0)',
        path('M102 -105L122 -100V110H-82L-102 105H102Z','#925224',3,'#9e5c2b') +
        `<path d="M-102 -105H102V105H-102Z${slit}" fill="${wood}" stroke="#875326" stroke-width="3" fill-rule="evenodd"/>
        <path d="${slit}" fill="none" stroke="#83532c" stroke-width="5"/>
        <path d="M-97 -100H98M-97 -98V102" fill="none" stroke="#fff0c6" stroke-width="4"/>
        <path d="M-94 -72V72 M-90 -58V26 M93 -60V73 M86 -92V-42 M-74 47V92 M67 36V88" stroke="#ad703b" stroke-width="2" opacity=".55"/>`);
    }

    function wave(start,end,depth,flat) {
      if (spring) {
        // 线圈间距随位置周期变化，疏密波的质点位移平行于传播方向。
        let d = '';
        for (let u=start; u<=end; u+=1) {
          const phase = (u-485)*PI/7;
          const x = u - 19*sin((u-485)*PI/93) + 6*sin(phase);
          d += (d?'L':'M') + n1(x) + ' ' + n1(12*cos(phase));
        }
        return path(d,'var(--acc)',4);
      }
      let d = '';
      for (let u=start; u<=end; u+=2) {
        const a = flat ? 0 : sin((u-485)*PI/105);
        const x = u + (depth ? a*30 : 0);
        const y = a*(depth ? -42 : -66);
        d += (d?'L':'M') + n1(x) + ' ' + n1(y);
      }
      return path(d,'var(--acc)',12) +
        group('translate(0 -2)',path(d,'#fff7ff75',3));
    }

    function row(lower) {
      const depth = lower && !boards, blocked = lower && boards && !spring;
      let svg = dash('M92 0H920');
      if (!boards) {
        const points = depth ? '24,56 104,-56 945,-56 865,56' : '45,-84 925,-84 925,84 45,84';
        svg += `<polygon points="${points}" stroke="var(--acc)" stroke-width="1.5" fill="var(--acc-bg)"/>`;
      }
      svg += wave(485,905,depth,blocked);
      if (boards) svg += board(lower);
      svg += wave(65,485,depth,false);
      const dx = spring?68:depth?45:0, dy = spring?0:depth?-63:-86;
      const base = spring ? -58 : 0, anchor = depth ? 380 : 275;
      for (const s of [-1,1]) svg += arr(anchor,base,anchor+s*dx,base+s*dy,'Z',null,{w:5,hs:12});
      svg += title(depth?380:275,-105, spring?'沿传播方向振动':depth?'前后振动':'上下振动',32,'tg');
      if (boards) svg += title(765,-91,blocked?'不能穿过':'能穿过',34,blocked?'tg':'tA');
      return group(`translate(0 ${lower?526:230})`,svg);
    }
    const head = title(130,55,spring?'纵波':'横波',38,'tA') +
      title(630,55,'传播方向',32,'tg') + arr(718,44,904,44,'Z',null,{w:4});
    return {svg:p.scene(head + row(false) + row(true))};
  }

  // 双箭头标透振方向，而不是偏振片上的真实狭缝。
  function axis(angle,length,color,width=6) {
    const l = length, t = Math.min(16,l*.23);
    return group(`rotate(${angle})`,
      path(`M0 ${t-l}V${l-t}`,color,width) +
      `<path fill="${color}" d="M0 -${l}l${t*.65} ${t*1.3}h-${t*1.3}Z M0 ${l}l${t*.65} -${t*1.3}h-${t*1.3}Z"/>`);
  }
  function polar({x,step}) {
    const p = paint();
    const light = p.gradient(['#fff0af .35','#fff8d4','#fff0af .35']);
    const tint = p.gradient(['#718fad','#294459','#58788e']);
    const amplitude = Math.abs(cos(x*D2R));
    const intensity = x===90 ? 0 : amplitude*amplitude;
    function disc(cx,angle,name) {
      return group(`translate(${cx} 233)`,
        `<ellipse cx="9" rx="67" ry="141" fill="${p.metal}"/>
        <ellipse rx="67" ry="141" stroke="#94acbc" stroke-width="4" fill="#162636"/>
        <ellipse rx="58" ry="126" stroke="#080f1a" stroke-width="3" fill="${tint}"/>
        <path d="M-48 -36Q-41 -106 1 -115" stroke="#d5efff" stroke-linecap="round" stroke-width="6" opacity=".65" fill="none"/>` +
        group('scale(.46 1)',axis(angle,110,'#bff8ff',10)) +
        `<text fill="#edf8ff" y="-156" font-size="40" text-anchor="middle">${it(name)}</text>`);
    }
    function beam(from,to,opacity) {
      return `<rect x="${from}" y="194" width="${to-from}" height="78" fill="${light}" opacity="${opacity}"/>`;
    }
    let svg = `<rect x="16" y="20" width="928" height="404" rx="22" fill="#101f30"/>
      <circle cx="97" cy="233" r="80" fill="${p.glow}"/>
      <circle cx="97" cy="233" r="38" fill="#fff5c9"/>
      <path d="M811 128L910 96V345L811 377Z" fill="#344356" stroke="#98a8b8" stroke-width="3"/>
      <ellipse cx="859" cy="233" rx="42" ry="82" fill="${p.glow}" opacity="${intensity}"/>
      <ellipse cx="859" cy="233" rx="21" ry="39" fill="#fff8cc" opacity="${intensity}"/>`;
    svg += beam(616,859,intensity*.5) + disc(616,x,'Q') + beam(305,616,.5) + disc(305,0,'P') + beam(97,305,1);
    svg += '<text x="860" y="76" fill="#e1ecf4" text-anchor="middle" font-size="32" class="cj">光屏</text>';
    const positions = [163,460,766];
    const labels = [step?'自然光':'入射光',step>=2?'偏振光':'通过 '+it('P'), '通过 '+it('Q')];
    positions.forEach((cx,i)=>{
      const active = i===step-1;
      let vectors = active ? '<circle class="acb" r="68"/>' : '<circle class="gy dash" r="68"/>';
      if (!i) {
        for (let a=0; a<180; a+=30) vectors += axis(a,56,'var(--acc)',4);
      } else if (i===1) vectors += axis(0,56,'var(--acc)');
      else if (intensity>0) vectors += axis(x,56*amplitude,'var(--acc)',Math.min(6,amplitude*24));
      svg += group(`translate(${cx} 522)`,vectors) +
        title(cx,650,i===2 && intensity===0?'无光透过':labels[i],34,active?'tA':'tx');
    });
    const state = x===90 ? '透振方向垂直，光屏变暗' :
      x%180===0 ? '透振方向平行，光屏最亮' : '透过 <i>Q</i> 的光比两片平行时弱';
    return {svg:p.scene(svg),note:step>=3?state:'双箭头表示偏振片的透振方向'};
  }

  function surface(p,step) {
    const water = p.gradient(['#51c7ce .28','#1577c6 .15']);
    // 空气入水。短线、实点分别表示在入射面内和垂直于入射面的振动。
    const i = 50*D2R, r = Math.asin(sin(i)/1.33);
    function segment(angle,length,incident,dots,lines) {
      const end = [length*cos(angle),length*sin(angle)];
      const drawRay = incident ? ray(...end,0,0,'I',{at:.9}) : ray(0,0,...end,'A',{at:.1});
      if (!step) return drawRay;
      let marks = '';
      for(let j=0;j<6;j++) {
        const x = 85+j*(length-137)/5;
        marks += `<circle cx="${x}" r="${dots}" fill="var(--ink)"/>`;
        if(lines) marks += path(`M${x+18} -${lines}v${2*lines}`,'var(--ink)',4);
      }
      return drawRay + group(`rotate(${angle/D2R})`,marks);
    }
    const s = `<rect x="36" y="332" width="888" height="312" rx="8" fill="${water}"/>
        <path d="M36 332H924" stroke="#429eb5" stroke-width="4"/>` +
      title(120,300,'空气',34,'tg') + title(120,394,'水',34,'tg') +
      dash('M480 30V623') + tx(492,67,'法线','tg cj',32,'start') +
      group('translate(480 332)',segment(-PI/2-i,423,true,6,15) +
        segment(i-PI/2,423,false,7,4) + segment(PI/2-r,350,false,5,17)) +
      title(172,188,'自然光') + title(783,188,'反射光',34,'tA') + title(786,581,'折射光',34,'tA');
    return {svg:p.scene(s),note:step?'短线表示在纸面内振动，圆点表示垂直纸面振动':''};
  }

  function pond(p) {
    const water = p.gradient(['#5ea48f','#1d6572','#11445e']);
    const scales = p.gradient(['#fbcd77','#f77430','#a73323']);
    const glare = p.gradient(['#fffff7','#e6fbff .84','#def6fd 0'],true);
    function photo(filtered) {
      let image = `<rect width="428" height="450" rx="14" fill="${water}"/>
        <path d="M0 423Q64 381 59 312Q58 400 27 400Q58 355 11 306Q27 355 0 370 M428 262Q352 160 389 88Q373 183 428 201 M428 226Q416 198 414 136Q394 168 428 226" fill="#549e79"/>
        <path d="M16 371Q92 323 157 397T399 359M27 114Q96 68 163 121T398 98M45 247Q122 198 199 254T393 243" stroke="#9fdad2" stroke-width="3" opacity=".4" fill="none"/>
        <g transform="translate(215 234) rotate(-34)">
          <path d="M-64 -6Q-104 -55 -162 -54L-126 -12L-159 43Q-95 27 -64 3M12 -26Q0 -78 -37 -65L-32 -24M12 33Q-20 68 -45 55L-21 25" fill="#ffb55d"/>
          <path d="M-110 -10Q-79 -8 -32 -32Q62 -76 119 -1Q128 15 93 27Q39 60 -60 16Q-82 6 -110 -10" fill="${scales}"/>
          <path d="M-57 -20Q-28 -11 -33 26L-12 34Q-20 -13 0 -42 M40 -46Q21 8 42 42L65 37Q44 12 61 -40" fill="#fff4d0"/>
          <path d="M73 -27Q65 10 76 27" stroke="#aa3a27" stroke-width="4" fill="none"/>
          <circle cx="94" cy="-8" r="7" fill="#422018"/><circle cx="96" cy="-10" r="3" fill="#fff"/>
        </g>
        <path d="M56 33A54 49 0 1 0 103 106L66 81L113 90A54 49 0 0 0 56 33 M147 24A39 33 0 1 0 180 81L153 56L195 68A39 33 0 0 0 147 24" fill="#92bd6f"/>
        <g opacity="${filtered ? .12 : .96}">
          <ellipse cx="227" cy="192" rx="215" ry="182" fill="${glare}"/>
          <path d="M56 126h116m17 9h165M18 170h168m40 -20h164M138 215h258M44 225h70m16 60h135M230 249h123M221 312h158M135 59h180" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
        </g>`;
      return group(`translate(${filtered?496:36} 76)`,image);
    }
    return {svg:p.scene(photo(false)+photo(true)+title(250,603,'未加滤光片')+title(710,603,'加偏振滤光片',36,'tA')),
      note:'转动滤光片，减弱水面反光'};
  }

  function cinema(p) {
    const tint = p.gradient(['#c3ddea','#365d7e']);
    // 同一景物的两个视角，近处物体相对远景的水平位置不同。
    function view(shift) {
      return `<path d="M-144 60L-42 -44L18 27L64 -16L144 60Z" fill="#266676"/>
        <path d="M-76 -9L-42 -44L-17 -14L-33 -17L-43 -6L-54 -18Z" fill="#eafafd"/>
        <g transform="translate(${shift} -23)">
          <path d="M-13 22L-6 35H6L13 22M-7 35H7V44H-7Z" fill="#814729" stroke="#814729" stroke-width="3"/>
          <circle r="27" fill="#f6783b" stroke="#feebc9" stroke-width="4"/>
          <ellipse rx="13" ry="26" fill="#ffd688"/>
        </g>`;
    }
    let s = title(480,52,'银幕上的两幅图像',34) +
      `<rect x="287" y="74" width="386" height="170" rx="8" fill="#abcdda" stroke="#425368" stroke-width="10"/>` +
      group('translate(480 160)',view(12)+'<g opacity=".52">'+view(58)+'</g>') +
      path('M72 383H367Q475 346 593 383H888M68 403L31 350M892 403L929 350','#26394d',21);
    for (const side of [-1,1]) {
      const cx = 480+side*208, ang=side*45;
      const mirror = `<rect x="-171" y="-95" width="342" height="190" rx="52" stroke="#26394d" stroke-width="20" fill="${tint}"/>`;
      s += group(`translate(${cx} 464)`,mirror+view(side<0?58:12))+
        group(`translate(${cx} 305)`,axis(ang,65,'var(--acc)',7))+
        title(cx,631,side<0?'左眼':'右眼');
    }
    return {svg:p.scene(s),note:'左右镜片的透振方向互相垂直'};
  }

  function filter({step}) {
    const p = paint();
    if (step===3) return cinema(p);
    if (step===2) return pond(p);
    return surface(p,step);
  }


  function compareSources(p,step) {
    const frame = '<rect x="20" y="25" width="920" height="616" fill="#102334" rx="20"/>';
    const bulb = `<g transform="translate(155 184)">
        <circle r="127" fill="${p.glow}"/>
        <path d="M-33 52L-34 80Q0 98 34 80L33 52" fill="${p.metal}"/>
        <path d="M-35 63H35M-35 74H35" stroke="#243c57" stroke-width="5"/>
        <path d="M-34 54Q-35 42 -49 24A61 61 0 1 1 49 24Q35 42 34 54Z" fill="#ffe9ad" stroke="#fbbe4f" stroke-width="4"/>
        <path d="M-17 51L-21 -6L-10 4L0 -6L10 4L21 -6L17 51" stroke="#b5752d" stroke-width="5" fill="none"/>
        <path d="M-44 -27Q-39 -49 -13 -56" fill="none" stroke="white" stroke-width="9" stroke-linecap="round"/>
      </g>`;
    const device = `<g transform="translate(158 480)">
      <rect x="-108" y="-49" width="190" height="98" rx="16" fill="${p.metal}"/>
      <rect x="-26" y="-59" width="40" height="11" rx="4" fill="#f44e48"/>
      <rect x="52" y="-49" width="34" height="98" fill="#384a5d"/>
      <ellipse cx="86" rx="22" ry="49" stroke="#8cabb7" stroke-width="4" fill="#112133"/>
      <ellipse cx="86" rx="11" ry="33" fill="#e94035"/>
    </g>`;
    let ordinary = '', coherent = '';
    // 波阵面：普通光各波列的间距和起始相位不一。激光波阵面平行且等间隔。
    const trains = [['#ffd47f',54,7],['#69ddea',41,23],['#ffa99b',61,18]];
    trains.forEach(([color,gap,phase],j)=>{
      let d = '';
      for(let x=138+phase;x<742;x+=gap) {
        const y = x*.045;
        d += `M${x} -${n1(y)}q${n1(y*.12)} ${n1(y)} 0 ${n1(2*y)}`;
      }
      ordinary += group(`translate(155 184) rotate(${(j-1)*8})`,
        path('M74 -3L750 -38V38L74 3Z','none',0,color+'1a') +
        path(d,color,5));
    });
    for (let x=306;x<=905;x+=54) coherent += path(`M${x} 420V540`,'#ff7f6f',6);
    const label = (x,y,t)=>`<text x="${x}" y="${y}" class="cj" font-size="34" text-anchor="middle" fill="#edf6ff">${t}</text>`;
    const s = frame+bulb+ordinary+device+
      '<rect x="243" y="447" width="666" height="66" fill="#ed413d" opacity=".27"/>'+
      path('M244 480H907','#ff655e',6) +
      label(152,348,'普通光源') + label(152,598,'激光器') +
      (step>=1?label(568,348,'波列的频率、相位各异'):'') +
      (step>=2?coherent+label(568,598,'频率相同，相位差恒定'):'');
    return {svg:p.scene(s)};
  }

  function ranging(p) {
    const devices = `<path d="M35 260L86 207H268L229 260Z" fill="#8ea9bd"/>
      <path d="M229 260L268 207V411L229 466Z" fill="#354859"/>
      <rect x="35" y="260" width="194" height="206" rx="12" fill="${p.metal}"/>
      <rect x="62" y="290" width="138" height="65" rx="8" fill="#163944"/>
      <path d="M75 338H95V309H111V338H155V309H171V338H187" stroke="#6eecc8" stroke-width="4" fill="none"/>
      <circle cx="129" cy="406" r="26" fill="#dc4d36" stroke="#373d49" stroke-width="6"/>
      <ellipse cx="251" cy="283" rx="13" ry="31" fill="#391f22"/>
      <ellipse cx="251" cy="384" rx="13" ry="31" fill="#132035"/>
      <path d="M810 167L891 81L926 95V512L846 592L810 574Z" stroke="#476683" stroke-width="4" fill="#acc2d0"/>
      <path d="M891 81L926 95V512L891 497Z" fill="#546f86"/>
      <path d="M835 267L880 220V400L835 447Z" fill="#eaf4fa"/>
      <ellipse cx="855" cy="333" rx="16" ry="36" fill="#ff8370"/>`;
    return {svg:p.scene(devices +
      path('M251 283L855 333L251 384','var(--inc)',5) +
      arr(482,302,555,308,'P') + arr(555,358,482,364,'P') +
      title(534,249,'发射脉冲',34,'tA') + title(534,442,'接收回波',34,'tA') +
      title(154,539,'激光测距仪') + title(848,653,'目标')),
      note:'根据激光脉冲往返的时间测出距离'};
  }

  function cutting(p) {
    const hot = p.gradient(['#fff','#ffb533 .65','#ff4900 0'],true);
    const beam = p.gradient(['#f43538 .4','#ff6144 .85','#ffec72']);
    const plate = p.gradient(['#668295','#acc4d6']);
    let s = `<rect x="20" y="24" width="920" height="620" rx="22" fill="#102334"/>
      <path d="M76 548L279 393H865V450L663 605H76Z" fill="#364d64" stroke="#b5cedd" stroke-width="3"/>
      <path d="M76 548L279 393H865L663 548Z" fill="${plate}"/>
      <path d="M76 548H663V605H76Z" fill="#718b9b"/>
      <path d="M359 604V548L480 455" stroke="#162737" fill="none" stroke-width="12"/>
      <path d="M404 514L480 455" stroke="#ff5a31" fill="none" stroke-width="8"/>
      <rect x="351" y="47" width="258" height="85" rx="10" fill="${p.metal}"/>
      <path d="M394 132H566V239L480 455L394 239Z" fill="${beam}" stroke="#ff7661" stroke-width="4"/>
      <path d="M359 239Q480 165 601 239Q480 313 359 239Z" stroke="#b9f1ff" fill="#5bb8dc" fill-opacity=".65" stroke-width="4"/>
      <path d="M389 233Q480 188 571 233" stroke="white" fill="none" opacity=".78" stroke-width="5"/>
      <circle cx="480" cy="455" r="136" fill="${hot}"/>
      <circle cx="480" cy="455" r="11" fill="white"/>`;
    for (let k=1; k<=20; k++) {
      const dx = (k%2?1:-1)*(42+(k*37)%156), dy = (k*83)%138-108;
      s += path(`M${480+dx*.2} ${455+dy*.2}L${480+dx} ${455+dy}`,'#ffd572',2+k%3);
    }
    s += `<g class="cj" fill="#eaf5fa" font-size="35">
      <text x="138" y="244">会聚透镜</text><text x="677" y="183">激光束</text>
      <text x="705" y="368">焦点</text></g>
      <path d="M294 233H356M660 173H573M692 359H631L498 443" stroke="#eaf5fa" stroke-width="2" fill="none"/>`;
    return {svg:p.scene(s),note:'激光聚焦后，能量集中在很小的区域'};
  }

  function laser({step}) {
    const p = paint();
    if (step>=4) return cutting(p);
    if (step===3) return ranging(p);
    return compareSources(p,step);
  }

  return {
    waves: {label:'横波和纵波通过不同取向的狭缝',draw:waves},
    polar: {
      label:'旋转偏振片 Q，观察光屏的明暗变化',
      range:{label:'偏振片 <i>Q</i> 转角',min:0,max:180,step:5,value:0,format:x=>x+'°'},
      preset:step => ({x:step>=3 ? 90 : 0}),
      draw:polar
    },
    filter: {label:'水面反光、偏振滤光片与立体电影',draw:filter},
    laser: {label:'普通光与激光的比较、激光测距及切割',draw:laser}
  };
};
