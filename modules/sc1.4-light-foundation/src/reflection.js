Courseware.light.reflection = function(h) {
  'use strict';
  const {tx, it, sb, n1, dash, dim, ray, arcA, D2R, UP, DN} = h;
  const {sin, cos, tan, asin, sqrt} = Math;
  const degrees = (a, precision = 1) => Number((a / D2R).toFixed(precision)) + '°';
  const angleRange = (label, value) => ({
    label, min: 0, max: 85, step: 0.1, value, format: x => x.toFixed(1) + '°'
  });

  const glassGradient = (id,stops,horizontal) => h.gradient(id,stops,!horizontal);
  function glass(id) {
    return glassGradient(id, [[0,'#4db8d3',.28],[.14,'#89dcef',.16],[.55,'#66cfe3',.10],[1,'#279abd',.32]]);
  }

  // 非偏振光从介质射向空气，返回垂直、平行两个分量的平均反射率。
  function reflectance(n, incident, refracted) {
    const ci = cos(incident), cr = cos(refracted);
    const rs = (n*ci - cr) / (n*ci + cr);
    const rp = (ci - n*cr) / (ci + n*cr);
    return (rs*rs + rp*rp)/2;
  }

  // 半圆玻璃砖，滑杆的临界刻度对应精确的反正弦值。
  const index = 1.5, C = asin(1 / index);
  const criticalTick = Number((C / D2R).toFixed(1));
  function semicircle(critical) {
    return {
      label: critical ? '玻璃射向空气时的临界角' : '沿半圆形玻璃砖的半径入射，观察反射光与折射光',
      range: angleRange('入射角', 24),
      preset: step => ({x: (critical ? [36, criticalTick, criticalTick, 55] : [24, 24, 40, criticalTick])[step]}),
      draw({step, x}) {
        const a = x === criticalTick ? C : x * D2R;
        const sx = sin(a), cy = cos(a);
        const id = h.uid();
        const media = !critical && step >= 1;
        let svg = glass(id) + `
          <path d="M197 276a283 283 0 0 0 566 0v12a283 283 0 0 1-566 0Z" fill="#378da7" opacity=".38"/>
          <path d="M197 276a283 283 0 0 0 566 0Z" fill="url(#${id})" stroke="#4796ad" stroke-width="3"/>
          <path d="M206 284a274 274 0 0 0 548 0" stroke="#fff" opacity=".5" fill="none" stroke-width="4"/>
          <path class="gy" d="M44 276H916"/>`;
        for (let k = -85; k <= 85; k += 5) {
          svg += `<path transform="rotate(${k} 480 276)" class="gy" opacity=".48" d="M480 555v-${k % 15 ? 9 : 18}"/>`;
        }
        svg += dash('M480 34V584') + tx(458, 56, '法线', 'tg cj', 30, 'end') +
          tx(44, 84, '空气', 'tx cj', 36, 'start') + tx(44, 550, '玻璃', 'tx cj', 36, 'start') +
          tx(44, media ? 642 : 598, it('n') + ' = 1.50', 'tg', 34, 'start');
        if (media) svg += tx(44, 134, '光疏介质', 'tg cj', 34, 'start') + tx(44, 598, '光密介质', 'tg cj', 34, 'start');
        // 调节线条亮度时保留可辨认的最小对比度。
        let R = 1;
        if (a < C) {
          const b = asin(index * sx), cb = cos(b);
          R = reflectance(index,a,b);
          svg += ray(480,276,480 + 244*sin(b),276 - 244*cb,'A',{op:1 - R, at:.87});
          svg += angle(b, false);
        } else if (a === C) {
          // 切线虚线只表示折射方向的极限，临界时没有透射能流。
          svg += '<path class="acl dash thick" d="M480 276H808"/>' + angle(DN, false);
        } else {
          svg += tx(722,158,'没有折射光','tg cj',34);
        }
        svg += ray(480 - 315*sx,276 + 315*cy,480,276,'I',{at:.32}) +
          ray(480,276,480 + 328*sx,276 + 328*cy,'A',{at:.78, op:.16 + .84*sqrt(R)}) +
          `<g transform="rotate(${a/D2R} 480 276)">
            <rect x="462" y="589" rx="6" width="36" height="61" fill="#405469"/>
            <rect x="470" y="590" width="6" height="58" fill="#bad3e3" opacity=".47"/>
            <path d="M462 601h36M462 639h36" stroke="#142f45" stroke-width="5"/>
          </g>` + angle(a, true);
        function angle(v, incident) {
          const dir = incident ? 1 : -1;
          const from = incident ? DN : UP;
          const inside = v > 42 * D2R;
          const dx = (inside ? 173*sin(v/2) : 137*sin(v)+26) * dir;
          const dy = (inside ? 173*cos(v/2) : 137*cos(v)) * dir;
          return arcA(480,276,81,from,from+v,incident ? 'gy' : 'acl') +
            tx(480-dx,288+dy,degrees(v),incident ? 'tx' : 'tA',36,inside ? 'middle' : incident ? 'end' : 'start');
        }
        const note = critical && step >= 1 ? '临界角 <i>C</i> ≈ ' + degrees(C) :
          a === C ? '紫色虚线表示折射光的极限方向' : '';
        return {svg, note};
      }
    };
  }

  // 水面圆形视窗作透视投影，入射、折射和顶角在过眼睛的竖直截面中量取。
  function underwater() {
    const sea = h.uid(), sky = h.uid();
    return glassGradient(sky, [[0,'#71bce2',.4],[1,'#f8e9bf',.45]]) +
      glassGradient(sea, [[0,'#71dacd',.34],[.35,'#49b5ca',.41],[1,'#116799',.77]]) + `
      <rect x="20" y="20" width="920" height="235" rx="18" fill="url(#${sky})"/>
      <circle cx="786" cy="102" r="56" fill="#ffefb5"/>
      <path fill="#81b3be" opacity=".55" d="M565 220L673 187L719 192L816 131L877 156L940 122V220Z"/>
      <path fill="#397e8b" opacity=".7" d="M675 220L779 184L816 194L879 163L940 186V220Z"/>
      <path fill="#2d686b" d="M20 114L52 149L85 138L118 161L184 152L209 179L224 181L248 220H20Z"/>
      <path fill="#436076" d="M20 164L65 182L92 179L135 201L204 177L224 181L248 220H20Z"/>
      <path d="M415 90q13-9 27 2q9-15 25-11M510 122q12-6 20 1q7-10 17-8"
        stroke="#41697d" stroke-width="4" fill="none"/>
      <path d="M20 220H940V642Q940 660 922 660H38Q20 660 20 642Z" fill="url(#${sea})"/>
      <path d="M20 220H940" stroke="#287c99" stroke-width="4"/>
      <path stroke="#fff" opacity=".5" stroke-width="3" fill="none" d="M35 240h68m5 14h30m687-12h77m-16 18h42M65 280h44"/>
      <g fill="none" stroke="#c6f4f5" stroke-width="3" opacity=".8">
        <circle cx="426" cy="535" r="6"/><circle cx="399" cy="508" r="10"/>
        <circle cx="364" cy="477" r="7"/><circle cx="370" cy="437" r="13"/>
        <circle cx="746" cy="454" r="11"/><circle cx="769" cy="424" r="6"/>
      </g>`;
  }
  function diver({step}) {
    const limit = asin(1/1.33), radius = 299*tan(limit);
    const a = 44*D2R, b = asin(sin(a)/1.33);
    const p = 480-299*tan(b), lamp = p-137*tan(a);
    let svg = underwater() + `
      <g transform="translate(${lamp} 83)">
        <path fill="#edf4e7" d="M-12 12L-20 79H20L12 12Z"/>
        <path fill="#cd5945" d="M-14 30H14L16 48H-16Z"/>
        <path fill="#263e52" d="M-18-10L0-27L18-10ZM-19 11H19V17H-19Z"/>
        <rect x="-11" y="-9" width="22" height="20" fill="#ffe594" stroke="#263e52" stroke-width="3"/>
        <path d="M0-6V6" stroke="#fff" stroke-width="6"/>
      </g>`;
    if (step >= 1) {
      const cone = h.uid();
      svg += glassGradient(cone, [[0,'#8058c6',.28],[.45,'#f5eeff',.38],[.71,'#ad94e5',.12],[1,'#8058c6',.43]], true) + `
        <path d="M${480-radius} 220L480 519L${480+radius} 220Z" fill="url(#${cone})"/>
        <ellipse cx="480" cy="220" rx="${radius}" ry="46" stroke="var(--acc)" stroke-width="3" fill="var(--acc-bg)"/>
        <path class="acl" d="M${480-radius} 220L480 519L${480+radius} 220"/>
        <path class="acl dash" d="M40 220H${480-radius}M${480+radius} 220H920"/>`;
      if (step === 1) {
        svg += dash('M'+p+' 67V353') + arcA(p,220,62,UP,UP-a) + arcA(p,220,64,DN,DN-b,'acl') +
          tx(p-40,127,sb('θ',1),'tx',32) + tx(p+33,342,sb('θ',2),'tA',32);
      } else if (step === 2) {
        svg += dash('M480 220V519') + arcA(480,519,109,UP,UP+limit,'acl') + tx(546,381,it('C'),'tA',42);
      } else {
        svg += arcA(480,519,116,UP-limit,UP+limit,'acl') + tx(480,375,it('α'),'tA',48);
      }
    }
    if (step < 2) {
      svg += ray(lamp,83,p,220,'I',{at:.33}) + ray(p,220,480,519,'A',{at:.62});
    }
    svg += `
      <g stroke-linejoin="round" fill="none" stroke-width="24">
        <path d="M588 553L658 581L726 549" stroke="#2b5165"/>
        <path d="M578 567L639 613L721 608" stroke="#18384b"/>
      </g>
      <path d="M701 547L730 535L795 484L814 516L744 556L710 567Z M701 597L742 596L816 612L813 641L734 621H701Z" fill="#edaa2f"/>
      <path d="M724 551L791 507M721 608L803 624" stroke="#c5811e" stroke-width="6"/>
      <g transform="translate(480 519) rotate(-56)">
        <path fill="#18384b" d="M7 16Q45 21 62 73L64 122H-3L-10 55Z"/>
        <rect x="47" y="29" width="34" height="103" rx="14" fill="#8daec2" stroke="#18384b" stroke-width="5"/>
        <path d="M56 43V110" stroke="#d2e9f3" stroke-width="5"/>
        <path d="M44 82H83" stroke="#18384b" stroke-width="12"/>
        <path d="M-51 15L-41-6" stroke="#e3aa84" stroke-width="16" stroke-linecap="round"/>
        <path d="M-7 53Q-61 102-49 18" fill="none" stroke="#2b5165" stroke-width="21" stroke-linecap="round"/>
        <ellipse cx="11" cy="8" rx="29" ry="31" fill="#18384b"/>
        <path d="M-4 1Q-28 7-12 21Q2 32 12 10" fill="#f7bc85"/>
        <path d="M4 2L38 8" stroke="#ffbc39" stroke-width="7"/>
        <rect x="-19" y="-11" width="33" height="19" rx="6" fill="#c2f4f8" stroke="#f8ae27" stroke-width="5"/>
        <circle r="4" fill="#142b44"/>
        <path d="M-7 25Q-16 58 27 49Q72 40 59 25" fill="none" stroke="#132c3f" stroke-width="6"/>
        <circle cx="-9" cy="22" r="10" fill="#647c86" stroke="#153340" stroke-width="5"/>
      </g>`;
    const note = ['', '', '<i>C</i> ≈ 48.8°', '顶角 <i>α</i> = 2<i>C</i> ≈ 97.6°'][step];
    return {svg, note};
  }

  function prism({step}) {
    const id = h.uid();
    let svg = glass(id) + `
      <g stroke="#4e96b4" stroke-width="3" stroke-linejoin="round">
        <path d="M138 135l45-30L536 458l-45 30Z M632 80l45-30L927 300l-45 30Z" fill="#72c7e6" fill-opacity=".38"/>
        <path d="M632 580l45-30L927 300l-45 30Z" fill="#3696bd" fill-opacity=".47"/>
        <path d="M138 135V488H491Z M632 80V580L882 330Z" fill="url(#${id})"/>
        <path d="M183 105V458H536M677 50V222M677 264V550" fill="none" stroke-dasharray="8 7" opacity=".45"/>
      </g>
      <path d="M172 135l323 323M666 80l220 220" stroke="white" stroke-width="4" opacity=".56"/>
      <path class="gy" d="M138 459h29v29 M862 310l-20 20 20 20"/>`;
    svg += ray(28,302,138,302,'I') + ray(522,201,632,201,'I');
    if (step >= 1) {
      svg += ray(138,302,305,302,'I',{noh:true}) + ray(632,201,753,201,'I',{noh:true}) +
        '<path class="gy" d="M138 281h21v21 M632 180h21v21"/>';
    }
    if (step >= 2) {
      svg += dash('M194 413L373 234M650 304L821 133M650 356L821 527') +
        ray(305,302,305,598,'A',{at:.78}) + ray(753,201,753,459,'A') + ray(753,459,557,459,'A',{at:.77}) +
        arcA(305,302,53,Math.PI,3*Math.PI/4,'acl') + tx(216,351,'45°','tA',34) +
        arcA(753,201,50,Math.PI,3*Math.PI/4,'acl') + tx(668,249,'45°','tA',34) +
        arcA(753,459,53,UP,5*Math.PI/4,'acl') + tx(715,379,'45°','tA',34) +
        tx(269,651,'方向改变 90°','tx cj',36) + tx(722,651,'方向改变 180°','tx cj',36);
    }
    const note = step >= 2 ? '入射角 45° &gt; 临界角 41.8°（<i>n</i> = 1.50）' : '';
    return {svg, note};
  }

  // 传像束的两端保持光纤相对位置不变。
  function bundle() {
    let svg = '<path d="M186 524C390 392 523 611 774 485" fill="none" stroke="#38687f" stroke-width="118"/>';
    for (let y = -48; y <= 48; y += 8) {
      svg += `<path d="M186 524C390 392 523 611 774 485" transform="translate(0 ${y})"
        stroke="#b8edf6" stroke-width="5" fill="none" opacity="${.2+.65*(1-Math.abs(y+23)/75)}"/>`;
    }
    for (const [x,y] of [[186,524],[774,485]]) {
      svg += `<g transform="translate(${x} ${y})">
        <circle r="87" fill="#16384b" stroke="#88c2d3" stroke-width="8"/>`;
      for (let i = -5; i <= 5; ++i) {
        for (let j = -5; j <= 5; ++j) {
          if (i*i+j*j > 29) continue;
          const lit = (j >= -4 && j <= -1 && Math.abs(i) <= 4+j) || (Math.abs(i) <= 1 && j >= 0 && j <= 4);
          svg += `<circle cx="${14*i}" cy="${14*j}" r="6.3" fill="${lit ? '#ffcf5c' : '#46798f'}"/>`;
        }
      }
      svg += '</g>';
    }
    return svg + tx(480,641,'传像束','tx cj',36);
  }
  function fiber({step}) {
    const outer = h.uid(), core = h.uid();
    let svg = glassGradient(outer, [[0,'#2b829f',.53],[.18,'#86d4e0',.23],[.5,'#73baca',.1],[1,'#165e87',.56]]) +
      glassGradient(core, [[0,'#9f89df',.42],[.3,'#beb2e6',.12],[.67,'#6743ad',.1],[1,'#816cbc',.4]]) + `
      <g transform="translate(0 ${step < 3 ? 118 : 0})">
        <ellipse cx="828" cy="226" rx="33" ry="98" fill="#7abedc" fill-opacity=".16" stroke="#4e98ad" stroke-width="3"/>
        <path d="M132 128H828A33 98 0 0 1 828 324H132Z" fill="url(#${outer})" stroke="#4e98ad" stroke-width="3"/>
        <path d="M132 174H828A18 52 0 0 1 828 278H132Z" fill="url(#${core})" stroke="var(--acc)" stroke-width="3"/>
        <ellipse cx="132" cy="226" rx="33" ry="98" fill="#85c2d5" fill-opacity=".53" stroke="#4e98ad" stroke-width="3"/>
        <ellipse cx="132" cy="226" rx="18" ry="52" fill="#a199df" stroke="var(--acc)" stroke-width="3"/>
        <path d="M160 150H822" opacity=".65" stroke="white" stroke-width="6" stroke-linecap="round"/>`;
    if (step >= 1) {
      svg += tx(332,76,'外套','tx cj',36) + tx(604,76,'内芯','tx cj',36) +
        '<path class="gy" d="M332 91V154M604 91V200"/>' +
        '<g fill="var(--ink2)"><circle cx="332" cy="154" r="5"/><circle cx="604" cy="200" r="5"/></g>';
    }
    if (step >= 2) {
      // 三次全反射。内芯 n = 1.50、外套 n = 1.35，端面方向由折射定律确定。
      const i = asin(1.5*sin(Math.atan(52/116)));
      svg += ray(38,226+94*tan(i),132,226,'I') + ray(132,226,248,174,'A') +
        ray(248,174,480,278,'A') + ray(480,278,712,174,'A',{at:.31}) +
        ray(712,174,828,226,'A') + ray(828,226,922,226-94*tan(i),'A');
    }
    svg += '</g>';
    if (step >= 3) svg += bundle();
    return {svg};
  }

  // 本题的侧面外部是空气，不能沿用上一页的外套。示例取 n < √2。
  const silkIndex = 1.30, sideC = asin(1/silkIndex);
  const endLimit = asin(sqrt(silkIndex*silkIndex-1));
  const endTick = Number((endLimit / D2R).toFixed(1));
  function fiberCalc({step,x}) {
    const i = x === endTick ? endLimit : x*D2R, r = asin(sin(i)/silkIndex);
    const theta = DN-r, slope = tan(r), first = 224+120/slope;
    const id = h.uid();
    let svg = glass(id) + `
      <rect x="224" y="224" width="600" height="240" fill="url(#${id})" stroke="#4e96b4" stroke-width="3"/>
      <path d="M234 234H814M234 454H814" stroke="white" stroke-width="5" opacity=".5"/>` +
      dim(224,824,83,it('l')) + tx(81,177,'空气','tg cj',34) +
      tx(206,204,it('A'),'tx',38) + tx(248,509,it('B'),'tx',38) +
      tx(512,615,'玻璃丝（以 '+it('n')+' = 1.30 为例）','tx cj',35) +
      dash('M31 344H367') + ray(224-180*cos(i),344+180*sin(i),224,344,'I',{at:.22}) +
      arcA(224,344,71,Math.PI,Math.PI-i) +
      tx(224-107*cos(i/2),354+107*sin(i/2),it('i'),'tx',37);
    let note = '';
    if (step >= 1) {
      svg += dash('M'+first+' 118V396') +
        ray(224,344,first,224,'A',{noh:true}) + arcA(224,344,50,0,-r,'acl') +
        `<path class="acl" d="M${224+63*cos(r/2)} ${344-63*sin(r/2)}L306 365"/>` +
        tx(316,394,it('r'),'tA',35) + arcA(first,224,50,DN,DN+theta,'acl') +
        tx(first-86*sin(theta/2),235+86*cos(theta/2),it('θ'),'tA',35);
      note = '<i>r</i> = '+degrees(r)+'　　 <i>θ</i> = '+degrees(theta);
    }
    if (step >= 2) {
      const guided = i <= endLimit;
      // 未达全反射条件时仍有一部分光反射回玻璃丝。
      const b = guided ? DN : asin(silkIndex*sin(theta));
      const R = guided ? 1 : reflectance(silkIndex,theta,b);
      let px = first, py = 224, dir = 1, power = 1;
      while (px < 824) {
        if (!guided) {
          const length = Math.min(150,(924-px)/sin(b));
          svg += ray(px,py,px+length*sin(b),py-dir*length*cos(b),'A',{op:sqrt(power*(1-R))});
        }
        power *= R;
        const nx = Math.min(824,px+240/slope);
        const ny = py+dir*(nx-px)*slope;
        svg += ray(px,py,nx,ny,'A',{noh:nx-px<65,op:sqrt(power)});
        px = nx; py = ny; dir *= -1;
      }
      svg += ray(px,py,px+108*cos(i),py+dir*108*sin(i),'A',{op:sqrt(power)});
      // 相邻刻度的 θ 与 C 在一位小数下可能相同，避免显示相同数值却标出不等号。
      const precision = degrees(theta) === degrees(sideC) ? 2 : 1;
      note = (x === endTick ? '<i>θ</i> = <i>C</i> ≈ '+degrees(sideC) :
        '<i>θ</i> ≈ '+degrees(theta,precision)+(guided?' &gt; ':' &lt; ')+'<i>C</i> ≈ '+degrees(sideC,precision))
        + (guided?'　全反射':'　有光射出侧面');
    }
    return {svg, note};
  }

  return {
    tir: semicircle(false),
    critical: semicircle(true),
    diver: {label:'潜水员眼中的倒立圆锥及其顶角', draw:diver},
    prism: {label:'等腰直角棱镜改变光的传播方向', draw:prism},
    fiber: {label:'光纤内芯、外套与传像束的结构', draw:fiber},
    fiberCalc: {
      label:'玻璃丝端面折射和侧面全反射',
      range:{...angleRange('端面入射角 <i>i</i>',40), min:20, max:80},
      preset:step=>({x: step === 3 ? endTick : 40}),
      draw:fiberCalc
    }
  };
};
