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

  const {tick,critical,reflectance,interfaceRay,filament} = Courseware.reflectionModel;
  const {materials} = Courseware.refractionModel;
  function photo(key) {
    const clip=h.uid();
    return `<defs><clipPath id="${clip}"><rect x="8" y="25" width="944" height="630" rx="22"/></clipPath></defs>
      <image href="${Courseware.opticsImages[key]}" x="8" y="25" width="944" height="630" clip-path="url(#${clip})"/>`;
  }
  function bubbles({step}) {
    let svg=photo('bubbles');
    if (step>0) {
      svg+=tx(190,426,'水','scene-label cj',42)+tx(571,345,'空气','scene-label cj',42)+
        tx(190,483,it('n')+' ≈ 1.33','scene-label',39)+tx(571,402,it('n')+' ≈ 1','scene-label',39);
    }
    return {svg,note:['','','水是光密介质，空气是光疏介质','空气（1.00）＜ 水（1.33）＜ 玻璃（1.50）'][step]};
  }

  // 正视半圆砖，按真实半径布置入射光和刻度。角度读数置于刻度盘外。
  function protractor(n,check) {
    const rim=h.uid(), face=h.uid(), side=h.uid();
    let ticks='', numbers='';
    for(let j=0;j<360;j++) {
      const t=j*D2R, major=j%10===0;
      const point=r=>n1(480+r*sin(t))+' '+n1(340-r*cos(t));
      ticks+='M'+point(major?246:j%5===0?255:265)+'L'+point(275);
      if (j%15===0 && j>270) numbers+=tx(480+219*sin(t),349-219*cos(t),360-j,'tg dial-type',25);
    }
    return h.gradient(rim,[[0,'#4e6779'],[.16,'#e2edf3'],[.42,'#aabec7'],[.84,'#668592'],[1,'#d2e6ed']],true)+
      glass(face)+h.gradient(side,[[0,'#31617d'],[.12,'#98e9fa'],[.35,'#3b8ca2'],[.53,'#e2fbff'],[.92,'#4495ae'],[1,'#215968']])+`
      <circle cx="480" cy="348" r="300" fill="#132d4b" opacity=".11"/>
      <circle cx="480" cy="340" r="300" fill="url(#${rim})" stroke="#7190a3" stroke-width="2"/>
      <circle cx="480" cy="340" r="292" stroke="#fff" stroke-width="5" fill="none" opacity=".66"/>
      <circle cx="480" cy="340" r="281" fill="var(--paper)" stroke="#8097a1" stroke-width="3"/>
      <path d="${ticks}" stroke="var(--ink2)" fill="none" stroke-width="1.6"/>${numbers}
      <path d="M24 340H936" stroke="#5692a8" stroke-width="3"/>
      <path d="M295 340a185 185 0 0 0 370 0v13a185 185 0 0 1-370 0Z" fill="url(#${side})"/>
      <path d="M295 340a185 185 0 0 0 370 0Z" fill="url(#${face})" class="glass-edge"/>
      <path d="M301 344a179 179 0 0 0 358 0H301Z" stroke="#fff" stroke-width="4" fill="none" opacity=".75"/>
      <path d="M317 349h35l-25 62q-7-13-10-29Z M364 349h12l-34 91-8-10Z" fill="white" opacity=".28"/>
      `+dash('M480 56V624')+tx(452,183,'法线','tg cj',30,'end')+
      tx(95,162,'空气','tx cj',37)+tx(95,523,check?'介质':'玻璃','tx cj',37)+
      (check?'':tx(95,578,it('n')+' = '+n.toFixed(2),'tg',35));
  }
  function semicircle(check) {
    const n=check?Math.SQRT2:materials.glass.n;
    const limit=tick(critical(n));
    const backgrounds=new WeakMap();
    return {
      label:check?'光从介质射向空气，判断能否全反射':'沿半圆形玻璃砖的半径入射，观察反射光和折射光',
      range:angleRange('入射角',check?40:20),
      drag:p=>Math.min(85,+(Math.atan2(Math.max(0,480-p.x),Math.max(0,p.y-340))/D2R).toFixed(1)),
      preset:step=>({x:check ? 40 : [20,28,41,limit,limit][step]}),
      draw(state) {
        const {step,x}=state;
        const {i,r,R,atLimit}=interfaceRay(n,x);
        const reveal=check ? step>=3 : step>=1;
        const a=sin(i), b=cos(i);
        if(!backgrounds.has(state)) backgrounds.set(state,protractor(n,check));
        let svg=backgrounds.get(state);
        if(i>0) svg+=arcA(480,340,81,DN,DN+i);
        svg+=ray(480-199*a,340+199*b,480,340,'I',{at:.30})+
          `<g transform="translate(960 0) scale(-1 1)">${h.laser(i/D2R,true,85)}</g>`;
        let note='';
        if (reveal) {
          // 临界时虚线只表示折射方向的极限，超过临界角不再画折射光。
          if(r!==null) {
            svg+=ray(480,340,480+257*sin(r),340-257*cos(r),'A',{op:1-R,at:.78});
            if(r) svg+=arcA(480,340,88,UP,UP+r,'acl');
            svg+=tx(864,121,'折射角','tg cj',34)+tx(864,181,degrees(r),'tA read-degrees',43);
            note=check ? '仍有折射光进入空气' : '折射光进入空气，反射光回到玻璃';
          } else if(atLimit) {
            svg+='<path class="acl dash thick" d="M480 340H795"/>'+arcA(480,340,88,UP,0,'acl')+
              tx(864,121,'折射角','tg cj',34)+tx(864,181,'90°','tA read-degrees',43);
            note='虚线表示折射光的极限方向';
          } else {
            note='没有光透入空气';
          }
          const length=i===0?190:246;
          svg+=ray(480,340,480+length*a,340+length*b,'A',{at:i===0?.40:.59,op:.18+.82*sqrt(R)})+
            tx(864,516,'反射角','tg cj',34)+tx(864,576,degrees(i),'tA read-degrees',43);
          if (check || step===4) {
            const result=atLimit?'恰好全反射':r===null?'全反射':'有折射光';
            note=`<span>临界角 <i>C</i> ${check?"=":"≈"} ${limit}°</span><b>${result}</b>`;
          }
        } else if(check && step>=2) note='临界角 <i>C</i> = 45°';
        svg+=h.dot(480,340,6)+tx(448,318,it('O'),'tx',33);
        return {svg,note};
      }
    };
  }

  // 取气泡顶部的入射点，球心与入射点的连线就是该处法线。
  function bubbleRay({choice,step}) {
    const water=h.uid(),bubble=h.uid();
    const {i,r,R}=interfaceRay(materials.water.n,+choice);
    let svg=h.gradient(water,[[0,'#8edcea',.17],[.65,'#35afc5',.33],[1,'#1680ac',.45]],true)+`
      <defs><radialGradient id="${bubble}" cx="47%" cy="45%" r="56%">
        <stop stop-color="#d9fcff" stop-opacity=".16"/>
        <stop offset=".67" stop-color="#b6f3ff" stop-opacity=".31"/>
        <stop offset=".78" stop-color="#23729a" stop-opacity=".48"/>
        <stop offset=".85" stop-color="#093e5d" stop-opacity=".68"/>
        <stop offset=".91" stop-color="#d5f6ff" stop-opacity=".78"/>
        <stop offset=".96" stop-color="#faffff"/><stop offset="1" stop-color="#4a9cbe"/>
      </radialGradient></defs>
      <rect x="10" y="16" width="940" height="648" rx="22" fill="url(#${water})"/>
      <g fill="url(#${bubble})" stroke="#67b0c3" stroke-width="2">
        <circle cx="480" cy="466" r="172"/>
        <circle cx="134" cy="514" r="34"/><circle cx="171" cy="436" r="18"/>
        <circle cx="124" cy="384" r="11"/><circle cx="784" cy="453" r="26"/>
        <circle cx="845" cy="361" r="12"/>
      </g>
      <path d="M347 388Q367 343 419 333Q380 355 347 388M553 606Q611 575 632 502Q615 588 553 606" fill="white"/>
      <path class="gy" opacity=".58" d="M270 294H690"/>`+
      dash('M480 34V467')+h.dot(480,466,5)+tx(503,483,'球心','tx cj',30,'start')+
      tx(497,70,'法线','tg cj',30,'start')+tx(104,104,'水','tx cj',40)+tx(477,550,'空气','tx cj',38)+
      ray(480-263*sin(i),294-263*cos(i),480,294,'I',{at:.48})+
      arcA(480,294,86,UP-i,UP)+tx(480-169*sin(i/2),306-169*cos(i/2),degrees(i),'tx',34);
    if(step!==0) {
      if (r!==null) svg+=ray(480,294,480+152*sin(r),294+152*cos(r),'A');
      svg+=ray(480,294,480+263*sin(i),294-263*cos(i),'A',{op:.25+.75*sqrt(R)});
    }
    svg+=h.dot(480,294,6);
    return {svg,note:step===0?'':r===null?'光全部反射回水中':'一部分光进入气泡'};
  }

  function criticalDiagram({step,choice}) {
    const m=materials[choice], c=critical(m.n);
    const angle=[50,87,90,90][step]*D2R;
    const b=asin(sin(angle)/m.n), rev=step>=2;
    const ox=480,oy=310,dx=331*sin(b),dy=331*cos(b);
    const side=h.uid(),front=h.uid();
    let svg=h.gradient(front,[[0,m.tint,.28],[.18,m.tint,.09],[.92,m.tint,.22],[1,m.tint,.43]],true)+
      h.gradient(side,[[0,m.tint,.72],[.4,'#e8ffff',.45],[1,m.tint,.63]])+`
      <path d="M42 310H875V646H42Z" fill="url(#${front})" stroke="${m.tint}" stroke-width="3"/>
      <path d="M875 310l48-32v336l-48 32Z" fill="url(#${side})" stroke="${m.tint}" stroke-width="3"/>
      <path d="M42 310l48-32h833l-48 32Z" fill="${m.tint}" fill-opacity=".13" stroke="${m.tint}" stroke-width="2"/>
      <path d="M51 320v316h813M866 636V320H54" stroke="#fff" opacity=".55" stroke-width="4" fill="none"/>`+
      tx(113,110,'空气','tx cj',38)+tx(142,435,m.name,'tx cj',38)+tx(142,492,it('n')+' = '+m.n.toFixed(2),'tg',38)+
      dash('M480 37V630')+tx(509,83,'法线','tg cj',31,'start')+tx(510,267,it('O'),'tx',34)+
      arcA(ox,oy,90,UP-angle,UP,'acl')+tx(ox-152*sin(angle/2),oy-152*cos(angle/2)+9,degrees(angle),'tA',38)+
      arcA(ox,oy,95,DN-b,DN)+tx(ox+173*sin(b/2),oy+173*cos(b/2)+8,rev?it('C'):sb('θ',2),'tx',38);
    if (!rev) {
      svg+=ray(ox-357*sin(angle),oy-357*cos(angle),ox,oy,'I',{at:.32})+ray(ox,oy,ox+dx,oy+dy,'A');
      if(step===1) svg+=`<path class="acl dash" d="M480 310l${331*sin(c)} ${331*cos(c)}"/>`;
    } else {
      svg+='<path class="acl dash thick" d="M110 310H480"/>'+ray(ox+dx,oy+dy,ox,oy,'I')+
        ray(ox,oy,ox-dx,oy+dy,'A');
    }
    const note=rev ? (step===2?'虚线表示空气一侧的极限方向':'临界角 <i>C</i> ≈ <b>'+degrees(c)+'</b>') :
      '折射角 <i>θ</i><sub>2</sub> ≈ '+degrees(b);
    return {svg:svg+h.dot(ox,oy,6),note};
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
    if(!step) return {svg:photo('prism'),note:'等腰直角棱镜与双筒望远镜'};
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
        (step===3 ? tx(269,651,'方向改变 90°','tx cj',36) + tx(722,651,'方向改变 180°','tx cj',36) : '');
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
    if(!step) return {svg:photo('fiber'),note:'光纤束的端面'};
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
        ray(712,174,828,226,'A') + ray(828,226,922,226+94*tan(i),'A');
    }
    svg += '</g>';
    if (step >= 3) svg += bundle();
    if (step >= 4) return {svg,note:'光信号从光纤的一端传到另一端'};
    return {svg};
  }

  // 本题的侧面外部是空气，区别于实际光纤中的外套。示例取 n < √2。
  const silkIndex = 1.30, endTick = tick(asin(sqrt(silkIndex*silkIndex-1)));
  function fiberCalc({step,x}) {
    const {i,r,theta,guided,C:sideC} = filament(silkIndex,x);
    const slope = tan(r), first = 224+120/slope;
    const id = h.uid();
    const edge=h.uid();
    let svg = glass(id) + h.gradient(edge,[[0,'#429bbb',.5],[.17,'#c5f7ff',.27],[.27,'#8bcde1',.06],[.62,'#edfaff',.08],[1,'#1f86a6',.55]],true) + `
      <ellipse cx="824" cy="344" rx="28" ry="120" fill="#8ccadb" fill-opacity=".18" class="glass-edge"/>
      <path d="M224 224H824A28 120 0 0 1 824 464H224Z" fill="url(#${edge})" class="glass-edge"/>
      <ellipse cx="224" cy="344" rx="28" ry="120" fill="url(#${id})" class="glass-edge"/>
      <path d="M224 224V464" class="gy"/>
      <path d="M249 235H817M253 452H815" stroke="white" stroke-width="5" opacity=".6"/>` +
      dim(224,824,83,it('l')) + tx(81,177,'空气','tg cj',34) +
      tx(206,204,it('A'),'tx',38) + tx(248,509,it('B'),'tx',38) +
      tx(512,615,'玻璃丝（以 '+it('n')+' = 1.30 为例）','tx cj',35) +
      dash('M31 344H367') + ray(224-180*cos(i),344+180*sin(i),224,344,'I',{at:.22}) +
      arcA(224,344,71,Math.PI,Math.PI-i) +
      tx(224-107*cos(i/2),354+107*sin(i/2),it('i'),'tx',37);
    let note = '';
    if (step >= 1) {
      svg += ray(224,344,first,224,'A',{noh:true}) + arcA(224,344,50,0,-r,'acl') +
        `<path class="acl" d="M${224+63*cos(r/2)} ${344-63*sin(r/2)}L293 365"/>` +
        tx(300,398,it('r'),'tA',35);
      note = '端面折射角 <i>r</i> = '+degrees(r);
    }
    if (step >= 2) {
      svg += dash('M'+first+' 118V396') + arcA(first,224,50,DN,DN+theta,'acl') +
        tx(first-86*sin(theta/2),235+86*cos(theta/2),it('θ'),'tA',35);
      note = '<i>r</i> = '+degrees(r)+'　　 <i>θ</i> = '+degrees(theta);
    }
    if (step >= 3) {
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
        px = nx; py = ny;
        // 只有碰到侧面才反转竖直分量。到达右端面时，出射光与最后一段同向偏上或偏下。
        if (px < 824) dir *= -1;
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
    bubbles: {label:'阳光下水中明亮的空气泡',draw:bubbles},
    bubbleRay: {label:'不同入射角下水中气泡表面的光路',
      choices:[['30','入射角 30°'],['60','入射角 60°']],
      preset:step=>({choice:step<2?'30':'60'}),draw:bubbleRay},
    tir: semicircle(false),
    tirCheck: semicircle(true),
    critical: {label:'光从空气近乎贴着界面射入介质，再沿原路反向观察',
      choices:Object.entries(materials).map(([key,m])=>[key,m.name]),
      preset:()=>({choice:'water'}),draw:criticalDiagram},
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
