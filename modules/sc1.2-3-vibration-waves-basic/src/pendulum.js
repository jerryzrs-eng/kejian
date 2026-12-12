/* 单摆实验，教材图 2.5-1、图 2.5-3。悬点、线长终点与球心分别标定。 */
;(() => {
  const scenes = window.BasicScenes || (window.BasicScenes = {});
  const ink = '#17364c', blue = '#235ba2', green = '#047669', orange = '#cf521f';
  const sans = "'Microsoft YaHei','Noto Sans CJK SC',sans-serif";
  let serial = 0;
  const text = (x,y,body,size=32,fill=ink,weight=500,anchor='middle') =>
    `<text x="${x}" y="${y}" style="font-family:${sans}" text-anchor="${anchor}" font-size="${size}" fill="${fill}" font-weight="${weight}">${body}</text>`;
  const symbol = (letter,size=42) =>
    `<tspan style="font-family:'Times New Roman','Liberation Serif',serif;font-size:${size}px;font-style:italic">${letter}</tspan>`;
  const stroke = (d,color,width=2,extra='') =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const guide = (x1,x2,y,color) => stroke(`M${x1} ${y}H${x2}`,color,2,'stroke-dasharray="7 6" opacity=".8"');
  function dimension(x,top,end,color,gap=0) {
    const mid=(top+end)/2;
    return stroke(`M${x} ${top+8}V${mid-gap} M${x} ${mid+gap}V${end-8}`,color,3)+
      `<path fill="${color}" d="M${x} ${top}l-7 19 7 -3 7 3Z M${x} ${end}l-7 -19 7 3 7 -3Z"/>`;
  }
  function apparatus(pivot) {
    const prefix = 'pen-'+(++serial)+'-';
    const paint = k => 'url(#'+prefix+k+')';
    const ramp = (k,colors,vertical=false) => `<linearGradient id="${prefix+k}" x2="${vertical?0:1}" y2="${vertical?1:0}">
      ${colors.map(([n,c])=>`<stop offset="${n}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const steel = [[0,'#304550'],[10,'#82959f'],[26,'#c3d0d6'],[37,'#fff'],[49,'#e3eef5'],[64,'#889fae'],[86,'#526573'],[100,'#172f40']];
    const enamel = [[0,'#142f41'],[15,'#355975'],[34,'#658497'],[49,'#3e667f'],[80,'#1b3a51'],[100,'#0d2737']];
    const ball = (x,y,r,attr='') => `<g transform="translate(${x} ${y})" ${attr}>
      <g transform="scale(${r/100})">
        <circle r="99" fill="${paint('globe')}" stroke="#425968" stroke-width="2"/>
        <ellipse cx="-26" cy="-50" rx="35" ry="15" transform="rotate(-23 -26 -50)" fill="#fff" opacity=".8"/>
        <path d="M-85 18Q-36 38 52 15Q81 8 95 -10Q93 48 39 77Q-44 101 -85 18Z" fill="${paint('reflection')}" opacity=".76"/>
        <path d="M-78 42Q-24 102 58 56Q-12 117 -78 42" fill="#d8ecf2" opacity=".35"/>
      </g>
    </g>`;
    const defs = `<defs>
      ${ramp('pole',steel)}${ramp('bar',steel,true)}${ramp('collar',enamel)}${ramp('clamp',enamel,true)}
      ${ramp('foot',[[0,'#16374d'],[15,'#284c66'],[89,'#112f42'],[92,'#385b71'],[100,'#142d41']])}
      ${ramp('reflection',[[0,'#32526a'],[47,'#132d3e'],[88,'#80a7b7'],[100,'#375466']],true)}
      <radialGradient id="${prefix}globe" cx="47%" cy="45%" r="58%" fx="31%" fy="18%">
        <stop offset="0" stop-color="#fff"/><stop offset=".23" stop-color="#e5f2f6"/>
        <stop offset=".5" stop-color="#a4b9c7"/><stop offset=".74" stop-color="#4b6474"/>
        <stop offset=".88" stop-color="#263e4c"/><stop offset=".96" stop-color="#7b97a5"/>
        <stop offset="1" stop-color="#344c60"/>
      </radialGradient>
      <radialGradient id="${prefix}shadow">
        <stop stop-color="#15374d" stop-opacity=".31"/><stop offset="1" stop-color="#15374d" stop-opacity="0"/>
      </radialGradient>
    </defs>`;
    const stand = `
      <ellipse cx="157" cy="610" rx="157" ry="24" fill="${paint('shadow')}"/>
      <path d="M27 600h31v13q-16 5 -31 0ZM188 596h31v12q-15 6 -31 1Z" fill="#1c2e36"/>
      <path d="M19 580L233 564V590Q232 597 223 600L193 611Q186 615 177 615L28 608Q19 608 19 600Z" fill="${paint('foot')}"/>
      <path d="M24 576L70 557Q75 555 85 555L222 560Q242 562 226 570L191 586Q185 589 175 589L28 584Q12 583 24 576Z" fill="#4d7186" stroke="#36596f" stroke-width="2"/>
      <path d="M34 582L175 587Q185 587 191 584L225 569" stroke="#96b6c9" stroke-width="2" fill="none"/>
      <ellipse cx="99" cy="570" rx="35" ry="8" fill="#193a51"/>
      <path d="M68 550H130V568C130 579 68 579 68 568Z" fill="${paint('collar')}"/>
      <ellipse cx="99" cy="550" rx="31" ry="8" fill="#7997a5"/>
      <rect x="88" y="32" width="22" height="521" rx="3" fill="${paint('pole')}" stroke="#456070"/>
      <ellipse cx="99" cy="32" rx="11" ry="3.5" fill="#cedae1" stroke="#546872"/>
      <rect x="78" y="44" width="42" height="65" rx="8" fill="${paint('collar')}"/>
      <rect x="46" y="64" width="${pivot-31}" height="17" rx="4" fill="${paint('bar')}" stroke="#536b7b"/>
      <rect x="71" y="53" width="56" height="41" rx="8" fill="${paint('clamp')}" stroke="#172f42" stroke-width="2"/>
      <circle cx="99" cy="73" r="13" fill="#142f42"/>
      <circle cx="99" cy="73" r="10" fill="${paint('pole')}"/>
      <path d="M93 78L105 68" stroke="#243847" stroke-width="3.5"/>
      <rect x="49" y="48" width="30" height="8" rx="2" fill="${paint('bar')}"/>
      <rect x="36" y="36" rx="4" width="17" height="33" fill="${paint('collar')}"/>
      <g transform="translate(${pivot} 0)">
        <rect x="-16" y="57" width="32" height="39" rx="5" fill="${paint('collar')}"/>
        <rect x="-6" y="43" width="12" height="17" fill="${paint('pole')}"/>
        <rect x="-14" y="36" width="28" height="12" rx="3" fill="${paint('clamp')}"/>
        <path d="M-10 94H10L5 101H-5Z" fill="#17364c"/>
      </g>`;
    const cord = (x,y) => stroke(`M${pivot} 100L${x} ${y}`,'#213c4d',4,'data-pen="cord"');
    const pin = `<circle cx="${pivot}" cy="100" r="6" fill="${orange}" stroke="white" stroke-width="1.5"/>`;
    function mount(host,content,description) {
      host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1020 650" width="100%" height="100%" style="display:block" role="img" aria-label="${description}">
        ${defs}<rect width="1020" height="650" fill="#fff"/>${stand}${content}</svg>`;
    }
    return {ball,cord,pin,mount};
  }

  scenes.length = function(host) {
    const {ball,cord,pin,mount}=apparatus(290);
    const content = `
      ${cord(290,520)}
      ${ball(290,520,18)}
      ${guide(180,284,100,orange)}${guide(297,411,100,blue)}
      ${guide(180,290,520,orange)}${guide(290,411,502,blue)}
      ${pin}
      ${stroke('M290 520h-17','#fff',4)}
      ${stroke('M290 520h-17',orange,2)}
      <circle cx="290" cy="520" r="4.5" fill="${orange}" stroke="white" stroke-width="1.6"/>
      ${stroke('M299 96L356 48H387',ink,2)}
      ${text(433,58,'悬点')}
      ${dimension(190,100,520,orange,32)}
      ${text(190,323,'摆长 '+symbol('L'),30,orange,600)}
      ${dimension(401,100,502,blue,32)}
      ${text(401,314,'线长 '+symbol('l'),30,blue,600)}
      <circle cx="290" cy="520" r="34" fill="none" stroke="#8eaabc" stroke-width="2.5"/>
      ${stroke('M319 502L390 477 M416 468L612 399 M302 552L696 520','#9eb6c5',2.3,'stroke-dasharray="9 8"')}
      ${stroke('M753 65V376','#273e4d',8)}
      ${stroke('M751 65V233','#829ca7',2)}
      ${ball(753,376,138)}
      ${guide(614,944,238,blue)}${guide(753,944,514,blue)}
      ${stroke('M749 238H757',blue,5)}
      ${stroke('M663 189L687 189L743 232',blue,2.5)}
      ${text(617,200,'球顶',32,blue)}
      ${stroke('M625 376H753V242','#fff',8)}
      ${stroke('M596 376H753V242',orange,3)}
      <circle cx="753" cy="376" r="8" fill="${orange}" stroke="white" stroke-width="3"/>
      ${text(545,387,'球心',33,orange,600)}
      ${dimension(932,238,514,blue,0)}
      ${text(970,388,symbol('d',45),34,blue,600)}
      ${text(925,200,'直径',30,blue)}
      ${text(753,601,'摆球局部放大',29,'#48697f')}
    `;
    mount(host,content,'摆长 L 从悬点量到球心。线长 l 从悬点量到球顶。放大图示出直径 d 和球心。');
  };

  scenes.count = function(host) {
    const x0=365,y0=100,L=405,r=26,angle=23*Math.PI/180;
    const {ball,cord,pin,mount}=apparatus(x0);
    const dx=L*Math.sin(angle),ey=y0+L*Math.cos(angle);
    const rows=Array.from({length:5},(_,i)=>{
      const y=107+i*105, right=i%2===0, color=right?green:orange;
      return `<g transform="translate(0 ${y})">
        <circle cx="674" r="8" stroke="#b6cbd2" stroke-width="2" fill="white"/>
        <g data-pen="entry" fill="${color}" visibility="hidden">
          <circle cx="674" r="11"/>
          ${right?'<path d="M709 -3H745V-12L765 0 745 12V3H709Z"/>':'<path d="M765 -3H729V-12L709 0 729 12V3H765Z"/>'}
          ${text(814,12,right?'向右':'向左',34,ink)}
          ${text(925,15,right?'数 '+i/2:'不计',43,color,700)}
        </g>
      </g>`;
    }).join('');
    const content = `
      ${stroke(`M${x0} ${y0}V554`,'#8aa9ba',2.8,'stroke-dasharray="8 8"')}
      ${stroke(`M${x0-dx} ${ey}A${L} ${L} 0 0 0 ${x0+dx} ${ey}`,'#9bb6c8',3.4)}
      ${stroke('M365 546l-8 13h16Z',ink,3)}
      ${text(365,603,'最低点',32)}
      ${text(509,97,'摆角已放大',27,'#496b7c')}
      <circle data-pen="focus" cx="365" cy="505" r="35" fill="none" stroke-width="4"/>
      ${cord(x0,505)}${pin}
      ${ball(x0,505,r,'data-pen="bob"')}
      <path data-pen="velocity"/>
      ${stroke('M674 107V527','#cfdee5',3)}
      <path data-pen="progress" stroke="#66889e" stroke-width="3"/>
      ${rows}
      <circle data-pen="current" cx="674" r="18" fill="none" stroke-width="3.5"/>
    `;
    mount(host,content,'摆球在竖直平面内往复摆动。向右通过最低点时依次记 0、1、2，向左通过最低点时不计数。');
    const elem=key=>host.querySelector('[data-pen="'+key+'"]');
    const cable=elem('cord'), bob=elem('bob'), arrow=elem('velocity'), focus=elem('focus');
    const progress=elem('progress'), current=elem('current'), rowsEl=host.querySelectorAll('[data-pen="entry"]');
    // 归一化时间内的每个半周期由 0.08 的教学定格与 0.15 的真实相位推进组成。
    // 小角度近似下角位移为正弦量，图中仅放大摆角。球心保持在半径 L 的圆弧上。
    function frame(u) {
      const s=Math.min(1,Math.max(0,Number(u)||0))*100;
      const i=Math.min(4,Math.floor((s+1e-8)/23));
      const fraction=Math.max(0,Math.min(1,(s-i*23-8)/15));
      const phase=(i+fraction)*Math.PI;
      const theta=angle*Math.sin(phase), speed=Math.cos(phase);
      const x=x0+L*Math.sin(theta), y=y0+L*Math.cos(theta);
      const direction=speed>=0?1:-1, color=direction===1?green:orange;
      const held=fraction===0;
      cable.setAttribute('d',`M${x0} ${y0}L${x} ${y}`);
      bob.setAttribute('transform',`translate(${x} ${y})`);
      // 速度方向与轨迹相切。端点速度为零，隐藏箭头。
      const len=92*Math.abs(speed), tip=Math.min(23,len*.48);
      arrow.setAttribute('transform',`translate(${x} ${y}) rotate(${-theta*180/Math.PI}) scale(${direction} 1)`);
      arrow.setAttribute('d',`M44 -4H${44+len-tip}V${-tip*.55}L${44+len} 0  ${44+len-tip} ${tip*.55}V4H44Z`);
      arrow.setAttribute('fill',color);
      arrow.setAttribute('visibility',len<12?'hidden':'visible');
      focus.setAttribute('visibility',held?'visible':'hidden');
      focus.setAttribute('stroke',color);
      current.setAttribute('cy',107+i*105);
      current.setAttribute('visibility',held?'visible':'hidden');
      current.setAttribute('stroke',i%2===0?green:orange);
      progress.setAttribute('d',`M674 107V${107+i*105}`);
      rowsEl.forEach((row,j)=>{
        row.setAttribute('visibility',j<=i?'visible':'hidden');
        row.setAttribute('opacity',j===i && held?'1':'.82');
      });
    }
    frame(0);
    return frame;
  };
})();
