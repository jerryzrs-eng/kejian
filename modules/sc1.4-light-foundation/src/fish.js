// 射水鱼从水下观察岸边叶尖的昆虫。所有位置均以水平方向向右、竖直方向向下为正。
Courseware.light.fish = function (h) {
  'use strict';
  const bug = [192, 168], surface = [381, 320];
  const dx = surface[0] - bug[0], dy = surface[1] - bug[1];
  const {materials,measure}=Courseware.refractionModel;
  const refraction = measure(Math.atan2(dx,dy)/h.D2R,materials.water.n).y*h.D2R;
  const eye = [surface[0] + 144 * Math.tan(refraction), surface[1] + 144];
  const image = [bug[0], surface[1] - dx / Math.tan(refraction)];
  const reflected = [surface[0] + 1.50 * dx, surface[1] - 1.50 * dy];

  function gradient(name, colors, props = 'x2="0" y2="1"') {
    const type = props.startsWith('cx') ? 'radialGradient' : 'linearGradient';
    const stops = colors.map(([pos, color, opacity=1]) =>
      `<stop offset="${pos}" stop-color="#${color}" stop-opacity="${opacity}"/>`).join('');
    return `<${type} id="fish-${name}" ${props}>${stops}</${type}>`;
  }

  // 有规律地生成水中的悬浮亮点、气泡和水波，切换步骤时保留同一幅景物。
  function water() {
    let particles = '', ripples = '', weeds = '';
    for (let i = 1; i < 115; i++) {
      particles += `<circle cx="${(i*601)%966}" cy="${340+(i*i*7+i*53)%346}"
        r="${.64+(i%8)*.22}" opacity="${.09+(i%9)*.044}"/>`;
    }
    for (let i = 0; i < 42; i++) {
      ripples += `<path d="M${i*237%1019-58} ${320 + (37*i*i+15*i)%30}
        q${25+i%31} ${i%8-5} ${72+i%41} 0 q-35 3 -56 1" opacity="${.17+i%4*.14}"/>`;
    }
    const bubbles = [[104,487,11],[111,468,4],[131,434,7],[123,414,3],
      [293,592,5],[304,570,12],[294,563,3],[310,541,4],[321,493,7],
      [326,470,3],[888,441,8],[896,426,3],[879,407,4],[396,384,4]];
    for (const [x,y,r] of bubbles) {
      particles += `<g transform="translate(${x} ${y}) scale(${r})">
        <circle r="1" fill="url(#fish-bubble)" stroke="#dff" stroke-width=".07"/>
        <ellipse cx="-.36" cy="-.45" rx=".34" ry=".15" transform="rotate(-36 -.36 -.45)"/>
        <path d="M.71.22Q.53.81-.17.75Q.6 1 .71.22Z"/></g>`;
    }
    const plants = [[-9,1.18,-6],[32,.83,18],[43,1.08,4],[92,.63,34],[104,.87,-16],
      [136,.71,12],[147,.46,46],[183,.53,-8],[222,.35,27],[974,.89,-6],[947,.53,22],[934,.44,-37]];
    for (const [x,s,rotation] of plants) {
      weeds += `<g transform="translate(${x} 700) rotate(${rotation}) scale(${s})">
        <path d="M-22 12Q1-41 -17-109T-5-230Q-15-193 7-120T8 12Z" fill="url(#fish-grass)"/>
        <path d="M-5-230Q-29-179-7-112T-6 12Q16-47-4-114Q-25-178-5-230" fill="#d3ffdd" opacity=".37"/></g>`;
    }
    return `<defs>
      ${gradient('pool',[[0,'6bcacf'],[.08,'a2ece6'],[.44,'69cbcf'],[.78,'339fae'],[1,'11688b']])}
      ${gradient('rays',[[0,'ffffda',.8],[1,'dff9f5',0]])}
      ${gradient('aqua',[[0,'f2fff6',.83],[1,'befff5',0]],'cx=".48" cy="0" r=".62"')}
      ${gradient('bubble',[[0,'c8ffff',.03],[.62,'e6fbff',.06],[.87,'196489',.34],[1,'f1ffff',.9]],'cx=".5" cy=".45" r=".59"')}
      ${gradient('grass',[[0,'78c878',.78],[.36,'388c68',.86],[1,'063f4f']])}
      <path id="fish-caustic" d="M-50 4Q-26 8 38 2T143 6T278 1T361 5T445 0T581 7T690 3T762 6T861 5T982 4
        M61 0Q93 12 141 9T217 13Q254 15 272 7M324 7Q357 21 447 10T595 12Q659 26 704 6
        M114 15Q156 17 188 16M61 8Q24 15-9 13M734 11Q789 16 837 8T964 14"/>
    </defs>
    <path fill="url(#fish-pool)" d="M0 320H960V680H0Z"/>
    <path fill="url(#fish-aqua)" d="M0 320H960V680H0Z"/>
    <clipPath id="fish-below"><rect width="960" y="320" height="360"/></clipPath>
    <g clip-path="url(#fish-below)">
    <g fill="url(#fish-rays)" opacity=".64" filter="url(#fish-blur)">
      <path d="M137 321H169L-74 633H-169ZM202 321H227L-26 686H-98Z"/>
      <path d="M470 320H632L339 698H46ZM645 320H672L467 675H358ZM701 320H710L518 651H456Z"/>
      <path d="M825 320H867L671 673H582ZM924 320H953L824 611H774Z"/>
    </g>
    <g fill="none" stroke-linecap="round">
      <use href="#fish-caustic" transform="translate(0 322)" stroke="#04647e" stroke-width="5" opacity=".25"/>
      <use href="#fish-caustic" transform="translate(0 325)" stroke="white" stroke-width="3" opacity=".8"/>
      <use href="#fish-caustic" transform="translate(960 337) scale(-1 1.6)" stroke="#fffdd1" stroke-width="4" opacity=".3"/>
      <use href="#fish-caustic" transform="translate(0 353) scale(1 2)" stroke="white" stroke-width="1.5" opacity=".17"/>
    </g>
    <g fill="#fff">${ripples}</g></g>
    <path d="M0 319H960" stroke="#19758a" stroke-width="3"/>
    <path d="M0 321H960" stroke="white" stroke-width="2"/>
    <g opacity=".4" filter="url(#fish-blur)" transform="translate(51 10) skewX(-7)">${weeds}</g>
    ${weeds}<g fill="#f3ffff">${particles}</g>`;
  }

  function riverside() {
    let veins = '';
    for(let i=0; i<8; i++) {
      const x = 21+i*18;
      veins += `<path d="M${x} 1q21 -8 34 -43M${x} 0q16 6 39 41"/>`;
    }
    return `<defs>
      ${gradient('sky',[[0,'c4e8f2'],[.57,'e8f7f3'],[1,'fcffeb']])}
      ${gradient('sun',[[0,'ffffed'],[.28,'fffde3',.7],[1,'f4fbde',0]],'cx=".72" cy=".32" r=".51"')}
      ${gradient('bladeFill',[[0,'5a9317'],[.42,'92bd34'],[.51,'cfdb63'],[.52,'5a9826'],[1,'1d6543']])}
      ${gradient('leafLight',[[0,'09412e',.7],[.63,'77b921',0],[1,'f9eb53',.6]],'x2="1" y2=".18"')}
      <filter id="fish-blur" x="-20%" y="-30%" width="140%" height="160%">
        <feGaussianBlur stdDeviation="6"/></filter>
      <path id="fish-blade" d="M0 0C34-39 78-50 134-22Q175-2 205-5Q173 2 132 22C85 48 28 37 0 0Z"/>
      <clipPath id="fish-leafEdge"><use href="#fish-blade"/></clipPath>
      <g id="fish-leaf">
        <use href="#fish-blade" fill="url(#fish-bladeFill)"/>
        <use href="#fish-blade" fill="url(#fish-leafLight)"/>
        <g clip-path="url(#fish-leafEdge)" fill="none">
          <g stroke="#e3f17b" stroke-width="1.5" opacity=".5">${veins}</g>
          <path d="M0 3Q68-8 120 0T206-5" stroke="#183f26" stroke-width="3" opacity=".45"/>
          <path d="M0 1Q68-9 120-1T206-5" stroke="#e1ed73" stroke-width="2.2"/>
        </g>
      </g>
    </defs>
    <path fill="url(#fish-sky)" d="M0 0H960V320H0Z"/>
    <path fill="url(#fish-sun)" d="M0 0H960V320H0Z"/>
    <g filter="url(#fish-blur)" opacity=".4">
      <g fill="#9fca77"><circle cx="928" cy="211" r="79"/><circle cx="818" cy="259" r="77"/>
        <circle cx="766" cy="253" r="42"/><circle cx="74" cy="59" r="87"/></g>
      <path fill="#619559" d="M982 194Q949 154 907 201T830 220Q754 224 702 272Q623 230 558 305L968 309Z"/>
      <path fill="#a9d7ad" d="M0 230Q94 200 171 265Q218 248 278 282L740 288L961 259V326H0Z"/>
    </g>
    <g fill="white" opacity=".48">
      <circle cx="835" cy="115" r="32"/><circle cx="913" cy="154" r="21"/>
      <circle cx="745" cy="198" r="13"/><circle cx="760" cy="176" r="6"/>
      <circle cx="121" cy="116" r="18"/><circle cx="79" cy="251" r="29"/>
    </g>
    <path fill="#c6e7db" d="M0 298Q396 302 689 295T960 300V320H0Z"/>
    <path fill="#fff" opacity=".8" d="M0 307L245 310L201 313L0 311ZM660 314L933 303L945 306ZM820 315L960 311V316Z"/>
    <g opacity=".62" filter="url(#fish-blur)">
      <use href="#fish-leaf" transform="translate(994 2) rotate(155) scale(1.32)"/>
      <use href="#fish-leaf" transform="translate(899 -31) rotate(171) scale(1 1.2)"/>
      <use href="#fish-leaf" transform="translate(962 24) rotate(123) scale(.88)"/>
    </g>
    <path d="M-15 6Q-20 118 73 191L64 200Q-27 130 -30 24Z" fill="#635832"/>
    <use href="#fish-leaf" transform="translate(-12 36) rotate(-20) scale(.79 .93)"/>
    <use href="#fish-leaf" transform="translate(-54 123) rotate(-13) scale(.79 .76)"/>
    <use href="#fish-leaf" transform="translate(34 163) rotate(72) scale(.70 .91)"/>
    <use href="#fish-leaf" transform="translate(0 192) rotate(2) scale(1.29 1.05)"/>
    <ellipse cx="183" cy="191" rx="37" ry="4" transform="rotate(6 183 191)" fill="#31430f" opacity=".4"/>
    <g fill="url(#fish-bubble)">
      <circle cx="105" cy="183" r="8.5"/><circle cx="117" cy="188" r="3.6"/>
      <circle cx="58" cy="105" r="4"/>
    </g>`;
  }

  function beetle() {
    return `<defs>
      ${gradient('shell',[[0,'ffd893'],[.22,'ffa323'],[.5,'ed4e0e'],[.85,'ad2111'],[1,'690f0a']],'cx=".51" cy=".25" r=".72"')}
      ${gradient('beetle',[[0,'4f656a'],[.61,'1b2424'],[1,'111716']],'cx=".48" cy=".12" r=".72"')}
      <g id="fish-insect">
        <g stroke="#241f18" stroke-width="2.5" fill="none" stroke-linejoin="round" stroke-linecap="round">
          <path d="M-11 10L-24 8L-34 18L-41 18M5 8L-4 20L-12 23M12 9L18 24L25 25M-8 8L-26 18M8 8L5 19"/>
          <path d="M24-4Q25-16 34-18M29 0Q35-10 44-9" stroke-width="1.7"/>
        </g>
        <ellipse cx="-3" cy="7" rx="31" ry="12" fill="#24170f"/>
        <path fill="url(#fish-beetle)" d="M6-14Q22-11 29 1C42 13 25 17 5 13Z"/>
        <path fill="#f1f2cc" d="M16-7Q27-5 22 1L15 1ZM24 4Q29-1 31 4Z"/>
        <path fill="url(#fish-shell)" stroke="#77210b" d="M-36 8C-33-21 -3-32 13-14Q21-4 13 11Q-5 20-36 8Z"/>
        <path d="M-34 7Q-11 17 14 9" stroke="#501e0e" stroke-width="1.5" fill="none"/>
        <g fill="#221e1d">
          <ellipse cx="-8" cy="-1" rx="6.5" ry="6"/>
          <ellipse cx="8" cy="-9" rx="4.4" ry="5.7" transform="rotate(-31 8 -9)"/>
          <ellipse cx="-26" cy="3" rx="4.3" ry="4.7"/>
          <ellipse cx="-18" cy="-13" rx="6" ry="3.5" transform="rotate(-29 -18 -13)"/>
          <circle cx="27" cy="8" r="3.6"/>
        </g>
        <path fill="white" opacity=".76" d="M-22-13Q-8-24 4-17Q-10-19-18-10Z"/>
        <circle cx="28" cy="7" r="1.4" fill="white"/>
      </g>
    </defs><use href="#fish-insect" x="${bug[0]}" y="${bug[1]}"/>`;
  }

  function archerfish() {
    // 侧视射水鱼。鳍条以各自的基点向外展开，银色鳞片覆盖在深色横带上。
    let finRays = '';
    for (let i=-12; i<=12; i++) {
      const end = 415 + 41 * Math.pow(i / 12, 2);
      finRays += `M324 ${i*1.6+4} Q380 ${i*3.3} ${end} ${i*5.37+3}`;
    }
    let dorsalRays = '', lowerRays = '';
    for (let i=0; i<23; i++) {
      const x=156+i*6.4;
      dorsalRays += `M${x} -21l${5+i*1.5} -82`;
      lowerRays += `M${x} 32l${15+i*2.45} 98`;
    }
    const banding = `M44-49C51-29 55 2 71 6Q80 9 80-9L88-47Z
      M114-61C116-25 116 29 137 34C149 36 151 20 150 3Q149-30 167-64Z
      M202-58C198-27 191-11 195 10Q196 17 192 26C193 42 207 44 213 36C225 23 219-2 238-19L248-57Z
      M271-43Q263-32 257 1C254 17 266 22 273 17Q282 10 286-2L302-28Z
      M321-27Q304-7 308 12C311 27 328 19 331 12L345-26Z`;
    return `<defs>
      ${gradient('silver',[[0,'273f37'],[.07,'57704d'],[.14,'b2b57d'],[.23,'94aca1'],[.43,'c3d8d5'],[.60,'f0edcc'],[.74,'e6e7ca'],[.88,'abc4c1'],[1,'477481']])}
      ${gradient('pearl',[[0,'fffff8',.9],[.54,'ecfff2',.22],[1,'bcd9c9',0]],'cx=".6" cy=".51" r=".6"')}
      ${gradient('bars',[[0,'142529'],[.58,'1d2a35'],[.92,'283e48'],[1,'526266']])}
      ${gradient('head',[[0,'405940'],[.26,'afac6f'],[.48,'abb5a3'],[.66,'cedacc'],[.9,'ece8c9'],[1,'82a098']])}
      ${gradient('fin',[[0,'453b2d',.85],[.18,'b38134',.8],[.38,'f7cd62',.69],[.59,'e6b654',.68],[.87,'7c682c',.84],[1,'3d453a',.84]])}
      ${gradient('flank',[[0,'55747f',.7],[.38,'617270',.08],[.77,'ebbd55',.23],[1,'eff4d8',.7]],'x2="1" y2=".6"')}
      ${gradient('iris',[[0,'423218'],[.39,'b38842'],[.73,'ffdf84'],[.91,'e5be6a'],[1,'4b3931']],'cx=".46" cy=".48" r=".53"')}
      ${gradient('pupil',[[0,'0b121b'],[.67,'111619'],[1,'335360']],'cx=".35" cy=".45" r=".69"')}
      <pattern id="fish-scales" width="19" height="17" patternUnits="userSpaceOnUse" patternTransform="rotate(-4)">
        <path d="M0 0Q15 4 9 8.5Q15 14 0 17M19 0Q7 4 9 8.5Q7 14 19 17"
          fill="#344e50" fill-opacity=".074" stroke="#263e41" stroke-width="1" stroke-opacity=".24"/>
        <path d="M0 1Q8 3 8 8M10 10Q16 10 18 16" fill="none" stroke="#fcffec" stroke-width="1.6" opacity=".58"/>
      </pattern>
      <path id="fish-body" d="M-60-18Q-52-27-11-26C27-31 64-42 145-42
        C233-45 256-20 312-16L355-21Q349-7 353 5L358 26C290 21 278 24 229 55
        C183 86 151 104 84 92C24 81-12 42-34 30Q-48 20-57-6Z"/>
      <path id="fish-tail" d="M329-15C380-16 407-46 454-61
        C451-43 415-12 416 4S446 45 457 68C416 61 393 30 333 21Z"/>
      <path id="fish-dorsal" d="M134-38L155-72L160-58L173-83L181-70L194-86L201-74L213-84L221-69L234-77L237-63
        C255-68 278-68 284-54Q299-33 318-22L302-12Z"/>
      <path id="fish-anal" d="M149 81L184 135L188 122L195 138L201 129L209 140Q233 143 251 107C272 69 292 44 314 19L283 8Z"/>
      <clipPath id="fish-tailEdge"><use href="#fish-tail"/></clipPath>
      <clipPath id="fish-dorsalEdge"><use href="#fish-dorsal"/></clipPath>
      <clipPath id="fish-analEdge"><use href="#fish-anal"/></clipPath>
      <clipPath id="fish-bodyEdge"><use href="#fish-body"/></clipPath>
    </defs>
    <g transform="translate(${eye.join(' ')}) rotate(14) scale(.94)" stroke-linejoin="round">
      <g fill="url(#fish-fin)" stroke="#594926" stroke-opacity=".7" stroke-width="1.7">
        <use href="#fish-tail"/><use href="#fish-dorsal"/><use href="#fish-anal"/>
        <path d="M57 70Q79 117 139 126L109 95Z"/>
      </g>
      <g stroke="#56411d" opacity=".5" stroke-width="1.7" fill="none">
        <path clip-path="url(#fish-tailEdge)" d="${finRays}"/>
        <path clip-path="url(#fish-dorsalEdge)" d="${dorsalRays}"/>
        <path clip-path="url(#fish-analEdge)" d="${lowerRays}"/>
      </g>
      <path clip-path="url(#fish-dorsalEdge)" d="M180 -96L248-28L291-31L263-85Z" fill="#1e2e2c" opacity=".88"/>
      <path clip-path="url(#fish-analEdge)" d="M177 129Q247 149 309 31" fill="none" stroke="#263331" stroke-width="23" opacity=".8"/>
      <path clip-path="url(#fish-tailEdge)" d="M463-67Q370 3 464 71" fill="none" stroke="#354135" stroke-width="15" opacity=".63"/>
      <use href="#fish-body" fill="url(#fish-silver)" stroke="#314f47" stroke-width="1.6"/>
      <g clip-path="url(#fish-bodyEdge)">
        <ellipse cx="171" cy="22" rx="147" ry="86" fill="url(#fish-pearl)"/>
        <path d="${banding}" fill="url(#fish-bars)"/>
        <path d="M54-46Q58-23 46 43L41 94H358V-50Z" fill="url(#fish-scales)" opacity=".64"/>
        <path d="M45 10C133-9 179 5 229 3S302 2 340 4" fill="none" stroke="#4c5745" stroke-width="1.8" opacity=".49" stroke-dasharray="4 3"/>
        <path d="M-31-24Q135-58 209-38T337-18" fill="none" stroke="#ffffd1" stroke-width="6" opacity=".55"/>
        <path d="M-76-35H25Q63-24 44 30Q40 50 5 61H-78Z" fill="url(#fish-head)"/>
        <path d="M-17-35Q-17-7-38 4L-22 11Q10 5 24-31Z" fill="#182922" opacity=".91"/>
        <path d="M19-12Q45-12 40 21T9 53Q24 35 13 12Z" fill="url(#fish-pearl)"/>
        <path d="M34-25Q76 35 9 60M15 17Q24 42-7 42M-20 16Q-25 28-5 32" fill="none" stroke="#2d4b45" stroke-width="3" opacity=".7"/>
        <path d="M35-25Q69 34 9 56" fill="none" stroke="#fcffe6" stroke-width="3"/>
        <path d="M-28 1Q-39 4-49-3L-74-19L-70-44L-31-42Z" fill="#7c8352" opacity=".46"/>
        <ellipse cx="-33" cy="-14" rx="3.5" ry="2.4" fill="#273429"/>
        <path d="M-32-20Q-43-21-56-16M55 72Q120 99 178 77" stroke="#fffedb" stroke-width="3" opacity=".86" fill="none"/>
      </g>
      <path d="M-55-13Q-51-24-44-23L-58-26Q-65-25-65-20L-48-1L-28 8
        Q-46 11-64-12Q-68-22-61-19Z" fill="#ad9765" stroke="#495440" stroke-width="1.4"/>
      <path d="M-65-19Q-44-6-26 8Q-35 7-48 1Z" fill="#2c2924"/>
      <path d="M-64-14Q-52 0-34 6" fill="none" stroke="#fffad2" stroke-width="2.5"/>
      <g transform="translate(47 26) rotate(11)">
        <path d="M-2 1Q28-16 112 1Q77 24 36 29Q8 29-2 1Z" fill="url(#fish-flank)" stroke="#617270" stroke-width="1.7"/>
        <path d="M0 2L104 1M1 3L89 7M2 4L76 13M2 5L64 18M2 5L53 21M2 6L38 24M3 8L25 23"
          stroke="#52665c" stroke-width="1.6" opacity=".56" fill="none"/>
        <path d="M3 0Q19-13 108 0" stroke="#fff7c6" stroke-width="2" fill="none"/>
      </g>
      <circle r="19.2" fill="#18211d" stroke="#d1bd71" stroke-width="2.5"/>
      <circle r="16.6" fill="url(#fish-iris)"/>
      <circle r="11.8" fill="url(#fish-pupil)"/>
      <path d="M-15-5Q-5-20 10-12Q-5-16-15-5" fill="#ffffd8"/>
      <circle cx="-4.6" cy="-6.5" r="3.4" fill="#fff"/>
      <circle cx="5.6" cy="6.2" r="1.5" fill="#d6fffe"/>
    </g>`;
  }

  const ink = '#172941', purple = '#6041bc';
  function beam(from, to, color) {
    const [x,y] = from, vx = to[0] - x, vy = to[1] - y;
    const arrow = `translate(${x+vx*.53} ${y+vy*.53}) rotate(${Math.atan2(vy,vx)*180/Math.PI})`;
    return `<g fill="${color}" stroke-linejoin="round">
      <path d="M${from}L${to}" stroke="white" opacity=".78" stroke-width="8"/>
      <path d="M${from}L${to}" stroke="${color}" stroke-width="4.6"/>
      <path d="M13 0L-12 10L-8 0L-12-10Z" transform="${arrow}"/>
    </g>`;
  }
  function label(x,y,text,color=ink) {
    return `<text x="${x}" y="${y}" fill="${color}" stroke="#effaf5" stroke-width="6"
      paint-order="stroke" stroke-linejoin="round" text-anchor="middle" class="bd" font-size="31">${text}</text>`;
  }
  function paths(step) {
    if (!step) return '';
    let overlay = beam(bug,surface,ink) + beam(surface,eye,purple) +
      label(214,280,'入射光线') + label(558,386,'折射光线',purple);
    if (step === 1 || step === 2) overlay += beam(surface,reflected,ink) + label(646,209,'反射光线');
    if (step >= 2) overlay += `<path d="M381 103V514" stroke="#51667a" stroke-width="3" stroke-dasharray="11 8"/>` +
      label(437,127,'法线','#394e61');
    if (step >= 3) overlay += `<path d="M${surface}L${image}" fill="none" stroke="${purple}" stroke-width="4" stroke-dasharray="12 8"/>
      <path d="M${image}L${bug}" stroke="${purple}" stroke-width="2.7" stroke-dasharray="5 6"/>
      <use href="#fish-insect" x="${image[0]}" y="${image[1]}" opacity=".53"/>` +
      label(76,image[1]+10,'视位置',purple) + label(76,151,'实际位置');
    return overlay + `<circle cx="${surface[0]}" cy="${surface[1]}" r="6" fill="${ink}"/>`;
  }

  const illustration = riverside() + water() + beetle() + archerfish();
  function draw({step}) {
    const svg = `<defs><clipPath id="fish-scene"><rect width="960" height="680" rx="22"/></clipPath></defs>
      <g clip-path="url(#fish-scene)">${illustration}${paths(step)}</g>`;
    // 每个副本的渐变、裁剪路径和图案保持相互独立。
    return {svg:svg.replaceAll('fish-', h.uid() + '-fish-'),
      note:step === 1 ? '一部分光反射回空气，另一部分光折射入水。' : ''};
  }

  return {fish:{label:'射水鱼在水下观察叶尖的昆虫',draw}};
};
