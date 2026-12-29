// 有机玻璃棒和水柱采用同一支激光笔。沿真实的侧面法线反射，每一段光路都是直线。
Courseware.light.guides = function (h) {
  'use strict';
  const {sin, cos, tan, asin, acos, atan, atan2, hypot, sqrt} = Math;
  const {n1, D2R} = h;

  function gradient(name, stops, axis='x2="0" y2="1"') {
    const type = axis.startsWith('cx') ? 'radialGradient' : 'linearGradient';
    return `<${type} id="guide-${name}" ${axis}>` + stops.map(([pos,color,opacity=1]) =>
      `<stop offset="${pos}" stop-color="#${color}" stop-opacity="${opacity}"/>`).join('') +
      `</${type}>`;
  }
  function label(x,y,text,anchor='middle') {
    return `<text x="${x}" y="${y}" fill="#f4fcff" class="cj" text-anchor="${anchor}" font-size="34"
      stroke="#0b2944" stroke-opacity=".85" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${text}</text>`;
  }

  // 深色实验台使细光束在两种放映主题下都清楚。每次绘制时分配独立的 SVG 资源名。
  const studio = `<defs>
      <clipPath id="guide-frame"><rect width="960" height="680" rx="22"/></clipPath>
      ${gradient('back',[[0,'345b74'],[.46,'1c405b'],[1,'0a2035']],'cx=".39" cy=".34" r=".76"')}
      ${gradient('metal',[[0,'314e64'],[.08,'bacbd3'],[.19,'ffffff'],[.24,'e9f6fc'],[.48,'8ea8ba'],
        [.55,'4e687b'],[.73,'233b50'],[.85,'64899c'],[.95,'ccdbe5'],[1,'405464']])}
      ${gradient('grip',[[0,'09121b'],[.09,'344658'],[.22,'5b6c7b'],[.27,'475969'],[.53,'162533'],
        [.70,'0b151f'],[.87,'192631'],[.97,'374d62'],[1,'0c1928']])}
      ${gradient('flare',[[0,'fffde1'],[.08,'fff4c7'],[.2,'ff6b52',.95],[.5,'ff3646',.45],[1,'ff2433',0]],'cx=".5" cy=".5" r=".5"')}
      <filter id="guide-fog" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1160" height="880">
        <feGaussianBlur stdDeviation="8"/>
      </filter>
      <g id="guide-pen" transform="scale(.85 1)">
        <rect x="-193" y="-26" width="173" height="52" rx="6" fill="url(#guide-metal)"/>
        <rect x="-186" y="-27" width="128" height="54" rx="4" fill="url(#guide-grip)"/>
        <path d="M-170-26H-70M-170 26H-70" stroke="#a3c6dc" stroke-width="1.3" opacity=".5"/>
        <path d="M-115-26h32v-5q-1-4-6-4h-20q-6 0-6 4Z" fill="#162230"/>
        <path d="M-111-33h24" stroke="#b7c9d2" stroke-width="3" stroke-linecap="round"/>
        <rect x="-45" y="-26" width="16" height="52" fill="url(#guide-grip)"/>
        <path d="M-42-26v52m5 0v-52m5 0v52" stroke="#0e1b2c" stroke-width="2" opacity=".68"/>
        <rect x="-22" y="-23" width="18" height="46" rx="2" fill="url(#guide-metal)"/>
        <ellipse cx="-4" rx="5" ry="23" fill="#162435" stroke="#a5c1d8" stroke-width="2"/>
        <ellipse cx="-2" rx="3" ry="10" fill="#771821"/>
      </g>
    </defs>
    <g clip-path="url(#guide-frame)"><rect width="960" height="680" fill="url(#guide-back)"/>`;

  // 亮斑位于反射点和端面。每段只画一个传播方向箭头。
  function laser(points) {
    const path = 'M'+points.map(([x,y]) => n1(x)+' '+n1(y)).join('L');
    let detail = '';
    points.forEach(([x,y],k) => {
      const end = k === points.length-1;
      const r = (end || !k) ? 34 : 25;
      detail += `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#guide-flare)"/>`;
      if (end) return;
      const [a,b] = points[k+1], dx = a-x, dy = b-y;
      if (hypot(dx,dy) > 118) {
        detail += `<path d="M-10-8 11 0-10 8-5 0Z" stroke="#ff5f62" stroke-width="2" fill="#fff3d6"
          transform="translate(${x+dx/2} ${y+dy/2}) rotate(${atan2(dy,dx)/D2R})"/>`;
      }
    });
    return `<g fill="none" stroke-linejoin="round" stroke-linecap="round">
        <path d="${path}" stroke="#ff3947" stroke-width="18" opacity=".82" filter="url(#guide-fog)"/>
        <path d="${path}" stroke="#ff3149" stroke-width="7"/>
        <path d="${path}" stroke="#fff4d8" stroke-width="3"/>
      </g>${detail}`;
  }

  function acrylic(step) {
    // 两段相切的圆弧接平直两端。截面中心线半径为 R，外半径为 r。
    const R=221, r=260, half=r-R, turn=85*D2R, left=246, x=331, y=136;
    const cx=x+2*R*sin(turn), cy=y+R-2*R*cos(turn);
    const endX=cx+x-left, endY=cy+R;
    // 两段径向渐变与两端的线性渐变沿截面连续，亮边和光路落在相同的圆弧上。
    const middle=[x+R*sin(turn), y+R-R*cos(turn)];
    const profile=[
      [0,'407d9e'],[.06,'a7e5ee'],[.08,'3a839a'],[.14,'447a96'],[.18,'94daea'],[.21,'f1ffff'],
      [.23,'aedbe7'],[.34,'4e91ac'],[.53,'305c7a'],[.71,'193e5c'],[.82,'326780'],[.88,'5b9cb8'],
      [.92,'c7f2fb'],[.95,'4795b0'],[1,'a5d6e8']
    ];
    const arcStops=profile.map(([u,c])=>[(R-half+2*half*u)/r,c]);
    const reverse=profile.map(([u,c])=>[(r-2*half*u)/r,c]).reverse();
    const spine=`M${left} ${y}H${x}A${R} ${R} 0 0 1 ${middle} A${R} ${R} 0 0 0 ${cx} ${endY}H${endX}`;
    let svg = `<defs>
      ${gradient('flat',profile)}
      ${gradient('top',reverse,`cx="${x}" cy="${y+R}" r="${r}" gradientUnits="userSpaceOnUse"`)}
      ${gradient('base',arcStops,`cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse"`)}
      ${gradient('cap',[[0,'f1fafa'],[.26,'96d3ea'],[.47,'4485a9'],[.84,'1d516a'],[1,'7db6cb']],'x2="1" y2=".68"')}
    </defs>
    <path d="${spine}" fill="none" transform="translate(3 14)" stroke="#061e34" stroke-width="83"
      opacity=".52" filter="url(#guide-fog)"/>
    <path d="${spine}" fill="none" stroke="#79c2dc" stroke-width="${2*half+2}"/>
    <rect x="${left}" y="${y-half}" width="${x-left}" height="${2*half}" fill="url(#guide-flat)"/>
    <rect x="${cx}" y="${endY-half}" width="${x-left}" height="${2*half}" fill="url(#guide-flat)"/>
    <g fill="none" stroke-width="${2*half}">
      <path d="M${x} ${y}A${R} ${R} 0 0 1 ${middle}" stroke="url(#guide-top)"/>
      <path d="M${middle}A${R} ${R} 0 0 0 ${cx} ${endY}" stroke="url(#guide-base)"/>
    </g>`;
    for (const [a,b] of [[left,y],[endX,endY]]) {
      svg += `<g transform="translate(${a} ${b})">
        <ellipse rx="11" ry="${half}" fill="#367d99" stroke="#a9e7f4" stroke-width="2"/>
        <ellipse rx="8" ry="35" fill="url(#guide-cap)" stroke="#70a9c2" stroke-width="2"/>
        <path d="M-8 9Q-9-30 1-35" stroke="#e1fafd" stroke-width="2" fill="none"/>
      </g>`;
    }
    // 水平入射。首段圆弧上两次反射的圆心角分别为 α 和 3α。
    const index=1.49, offset=-20, alpha=acos((R-offset)/r);
    const hit=a=>[x+r*sin(a),y+R-r*cos(a)];
    const first=hit(alpha), second=hit(3*alpha);
    const points=[[190,y+offset],[left,y+offset]];
    const i=Math.round(90-alpha/D2R), C=Math.round(asin(1/index)/D2R);
    svg += label(775,132,'有机玻璃棒') + label(775,180,h.it('n')+' = '+index);
    let note='激光垂直射入有机玻璃棒的端面';
    if (step>=1) {
      points.push(first,second);
      note=`第一处入射角约 ${i}°，大于临界角 ${C}°`;
    }
    if (step===1) {
      const [a,b] = first;
      svg += `<g transform="translate(${a} ${b})">
        <path d="M0-76V207" transform="rotate(${alpha/D2R})" stroke="#e5faff"
          stroke-width="3" stroke-dasharray="9 7"/>
        <path d="M-77 0A77 77 0 0 0 ${-77*sin(alpha)} ${77*cos(alpha)}" fill="none" stroke="#ffecb3" stroke-width="3"/>
        ${label(-102,102,i+'°')}${label(-84,234,'法线')}
      </g>`;
    }
    if (step>=2) {
      // 与后一段圆弧求交，按切线方向反射，再按折射定律从右端面出射。
      const dx=second[0]-cx, dy=second[1]-cy, angle=4*alpha;
      const proj=dx*cos(angle)+dy*sin(angle);
      const distance=-proj+sqrt(proj*proj+r*r-dx*dx-dy*dy);
      const a=second[0]+distance*cos(angle), b=second[1]+distance*sin(angle);
      const reflected=2*atan2(cx-a,b-cy)-angle;
      const end=b+(endX-a)*tan(reflected);
      points.push([a,b],[endX,end],[925,end+(925-endX)*tan(asin(index*sin(reflected)))]);
      note='光在棒内沿一段段直线传播';
    }
    svg += `<use href="#guide-pen" transform="translate(190 ${y+offset})"/>` + laser(points);
    return {svg,note};
  }

  function bottle() {
    let ridges='';
    for (const y of [194,212,230,285,303,414,432]) {
      ridges+=`<path d="M257 ${y}q94 17 190 0" stroke="#306685" stroke-width="6"/>
        <path d="M258 ${y-3}q94 16 188 0" stroke="#d2f9ff" stroke-width="2"/>`;
    }
    return `<defs>
      ${gradient('pet',[[0,'285777'],[.04,'a8dff4'],[.095,'599ebe'],[.19,'367894'],[.29,'488aaa'],
        [.59,'295776'],[.84,'183d59'],[.95,'72b2cb'],[1,'2d6586']],'x2="1" y2="0"')}
      ${gradient('water',[[0,'2da3c5'],[.22,'359bbd'],[.72,'1c6090'],[1,'164e6e']])}
      <path id="guide-wall" d="M319 61h66v28C385 115 448 109 448 172V451Q448 479 427 478L412 483H293
        Q288 484 279 479Q256 478 256 451V172C256 109 319 115 319 89Z"/>
    </defs>
    <use href="#guide-wall" fill="url(#guide-pet)" fill-opacity=".51" stroke="#78bddb" stroke-width="2"/>
    <path d="M260 153H444V453Q444 477 420 475H284Q260 477 260 453Z" fill="url(#guide-water)"/>
    <ellipse cx="352" cy="153" rx="92" ry="8" fill="#8fdbe8" stroke="#d7f6ff" stroke-width="2"/>
    <ellipse cx="352" cy="155" rx="85" ry="5" fill="#2f82a5"/>
    <use href="#guide-wall" fill="url(#guide-pet)" fill-opacity=".46"/>
    <ellipse cx="352" cy="62" rx="34" ry="5" fill="#142d42" stroke="#aae6f6" stroke-width="3"/>
    <g fill="none" stroke-linecap="round">
      <path d="M318 70q34 5 68 0M318 78q34 5 68 0M313 88q39 5 78 0" stroke="#84c4da" stroke-width="4"/>
      <g opacity=".59">${ridges}</g>
      <path d="M329 97C325 118 276 123 276 166V439" stroke="#d3f6ff" stroke-width="10" opacity=".43"/>
      <path d="M313 113Q278 130 275 159M275 168V253M275 280V381M275 406V441"
        stroke="#e5ffff" stroke-width="3" opacity=".76"/>
      <path d="M395 113Q434 126 436 171V316M436 397V452" stroke="#bcf7ff" stroke-width="3" opacity=".55"/>
      <path d="M267 453Q275 481 302 458Q308 453 320 468Q350 480 376 467Q392 454 405 466Q427 479 437 453"
        stroke="#a9e6ef" stroke-width="6" opacity=".69"/>
      <path d="M284 447Q310 424 331 445M395 447Q414 433 425 449" stroke="#85bfd7" stroke-width="4" opacity=".56"/>
    </g>
    <ellipse cx="448" cy="353" rx="8" ry="19" fill="#17394e" stroke="#a0e0eb" stroke-width="2"/>`;
  }

  function jet() {
    // 出口在水面下 200 个绘图单位。按平抛轨迹画水柱，忽略沿程横截面的微小变化。
    const x=448, y=353, a=1/(4*200), half=16, length=460;
    const waterBand=(top,bottom,color)=>`<path fill="#${color}" d="M${x} ${y+top}
      q${length/2} 0 ${length} ${a*length*length}v${bottom-top}
      q-${length/2} ${-a*length*length} -${length} ${-a*length*length}Z"/>`;
    // 上边界 y=ax²−half。以反射点的切线为轴，逐次求反射角及下一交点。
    const first=sqrt(half/a), theta=2*atan(2*a*first);
    const second=tan(theta)/a-first, drop=a*second*second-half;
    const phi=2*atan(2*a*second)-theta;
    const end=x+second+(601-y-drop)/tan(phi);
    const points=[[190,y],[x+first,y],[x+second,y+drop],[end,601]];
    let svg = `<defs>
      ${gradient('ledge',[[0,'47738a'],[.12,'2c526d'],[.9,'112c45'],[1,'0d243a']])}
    </defs>
    <path d="M0 463H460L489 505H0Z" fill="#4d778e"/>
    <path d="M0 505H489V680H0Z" fill="url(#guide-ledge)"/>
    <path d="M0 506H488" stroke="#9ababf" stroke-width="3"/>
    <ellipse cx="342" cy="482" rx="119" ry="15" fill="#09263a" opacity=".5" filter="url(#guide-fog)"/>
    <use href="#guide-pen" transform="translate(190 ${y})"/>${bottle()}
    ${waterBand(-half,half,'276e92')}
    ${waterBand(-half,half-9,'50abc1')}
    ${waterBand(-half,-6,'91d8e8')}
    ${waterBand(-half,-half+3,'e6fcff')}
    ${waterBand(8,11,'67b5c3')}
    ${waterBand(half-2,half,'c3f7ff')}
    <path d="M550 602Q765 597 960 603V680H550Z" fill="#327c9c"/>
    <path d="M550 608H960V680H550Z" fill="url(#guide-pet)" opacity=".6"/>
    <path d="M542 592V680M542 592H665M550 603H960" fill="none" stroke="#b8e6f5" stroke-width="4" opacity=".7"/>
    <path d="M872 602Q844 599 831 580Q841 599 820 601L905 607Q901 589 932 568Q918 598 941 603Z" fill="#8ecee6"/>
    <g fill="#b1ecf8">
      <circle cx="819" cy="573" r="5"/><circle cx="838" cy="558" r="3"/><circle cx="936" cy="560" r="4"/>
      <circle cx="921" cy="546" r="3"/><circle cx="928" cy="590" r="4"/><circle cx="810" cy="584" r="3"/>
    </g>
    <g fill="none" stroke="#dcfaff" stroke-width="3" opacity=".7">
      <path d="M804 603Q848 617 940 606M762 606Q802 619 885 619M611 617H725M646 633H680"/>
      <path d="M548 634L948 635" opacity=".4"/>
    </g>
    ${laser(points)}
    <path d="M450 329 489 258H495" stroke="#d0f5ff" stroke-width="2.5" fill="none"/>
    ${label(509,269,'小孔','start')}${label(775,397,'水流')}`;
    return {svg,note:'激光水平射向小孔，光随水流到达接水槽'};
  }

  return {guides:{
    label:'观察光在弯曲的有机玻璃棒和水流中的传播路径',
    choices:[['rod','弯玻璃棒'],['jet','水流导光']],
    preset:step=>({choice:step===3?'jet':'rod'}),
    draw({step,choice}) {
      const {svg,note}=choice==='jet'?jet():acrylic(step);
      return {svg:(studio+svg+'</g>').replaceAll('guide-',h.uid()+'-guide-'),note};
    }
  }};
};
