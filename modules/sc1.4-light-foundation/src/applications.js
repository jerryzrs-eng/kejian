// 教材第 88–89 页。光路、桶沿和观察孔均按同一剖面比例绘制。
Courseware.light.applications = function(h) {
  'use strict';
  const {tx,it,sb,dot,dash,dim,ray,arcA,D2R,UP,DN,gradient} = h;
  const {sin,cos,asin} = Math;

  // 圆桶纵剖面的直径、高都取 440，C、N′ 分别在直径的四分之一和二分之一处。
  function fraction(x,y,den) {
    return tx(x,y-6,it('d'),'tx',33) + `<path class="gy" d="M${x-19} ${y}h38"/>` +
      tx(x,y+32,den,'tx',33);
  }

  function barrel({step,choice}, calc) {
    const full = calc || choice==='half';
    const reverse = calc || step>=2;
    const normal = full && reverse;
    const metal = h.uid(), oil = h.uid(), inside = h.uid();
    let svg = gradient(metal,[[0,'#55708b'],[.14,'#becad6'],[.4,'#e2eaf0'],[.85,'#9aafc3'],[1,'#476178']]) +
      gradient(inside,[[0,'#364457',.23],[.06,'#879eb4',.16],[.28,'#fff',.08],[.51,'#b7c8d7',.13],[.73,'#a6bbcd',.18],[.96,'#466180',.24],[1,'#2d4563',.28]]) +
      `<path d="M201 138A231 32 0 0 1 663 138V584Q663 590 657 590H207Q201 590 201 584Z"
             fill="url(#${metal})" stroke="#557086" stroke-width="2"/>
       <path d="M212 138A220 25 0 0 1 652 138V578H212Z" fill="var(--paper)" opacity=".96"/>
       <path d="M212 138A220 25 0 0 1 652 138V578H212Z" fill="url(#${inside})"/>
       <path d="M207 570V138A225 28 0 0 1 657 138V570" stroke="#eff8ff" opacity=".7" fill="none" stroke-width="2.8"/>
       <path d="M217 143A214 25 0 0 1 647 143M217 166A214 25 0 0 1 647 166M217 542A214 25 0 0 1 647 542" fill="none" stroke="#68839a" opacity=".2" stroke-width="4"/>
       <path d="M232 152Q234 146 254 143V573H232Z M265 142L272 141V573H265Z M581 138L608 141V573H581Z" fill="white" opacity=".15"/>
       <path d="M212 138A220 25 0 0 1 652 138M212 138V578H652V138" stroke="#557086" stroke-width="3" fill="none"/>` +
      dim(212,652,76,it('d')) +
      '<path class="gy" d="M148 138V578M136 138h24M136 578h24"/>' +
      tx(112,371,it('d'),'tx',38) + tx(186,629,it('B'),'tx',38) +
      dot(737,53,7) + tx(697,58,it('A'),'tx',38) +
      `<g transform="translate(781 48) rotate(-25)">
         <path fill="#fff" stroke="var(--ink)" stroke-width="3" d="M-37 0Q0-39 37 0Q0 39-37 0Z"/>
         <circle r="15" fill="#5488ab"/><circle r="9" fill="#162736"/><circle cx="-4" cy="-4" r="3" fill="white"/>
       </g>`;
    if (!full) return {svg:svg+ray(212,578,737,53,'I')+dot(212,578,8)};
    svg += gradient(oil,[[0,'#ecc059',.40],[.28,'#e9ab33',.34],[.9,'#de8f16',.40],[1,'#ca8015',.56]],true) +
      `<path d="M212 358V578H652V358Z" fill="url(#${oil})"/>
       <path d="M212 358A220 24 0 0 1 652 358Z" fill="#efbd49" opacity=".5"/>
       <path d="M221 354Q242 341 350 339M534 342Q600 344 628 351" stroke="#fff9dc" stroke-opacity=".82" stroke-width="4" fill="none"/>
       <path d="M212 358H652" stroke="#be8823" stroke-width="3"/>
       <path class="gy" d="M703 358V578M691 358h24M691 578h24M212 615v20M322 615v20M212 625H243M291 625H322"/>` +
      fraction(750,468,2) + fraction(267,625,4) + dash('M212 578L432 358') +
      tx(347,629,it('C'),'tA',38) + tx(399,335,it('O'),'tx',38);
    if (normal) {
      svg += dash('M432 192V578') + tx(432,175,it('N'),'tx',38) +
        tx(432,629,it('N')+'′','tx',38) +
        arcA(432,358,78,UP,UP+Math.PI/4,'wr') +
        arcA(432,358,96,DN,DN+Math.atan(.5),'acl');
      if (calc && step>=1) svg += tx(490,244,'45°','tx',36);
      if (calc && step>=2) {
        svg += `<path d="M432 358V578H322Z" fill="var(--acc-bg)"/>
          <path class="acl" d="M432 358V578H322M432 555H409V578M420 413H444M420 523H444M377 566V590"/>`;
      }
    }
    svg += reverse ? ray(737,53,432,358,'I') + ray(432,358,322,578,'A',{at:.71})
                   : ray(322,578,432,358,'A') + ray(432,358,737,53,'I');
    return {svg:svg + dot(212,578,6) + dot(322,578,8,'acf') + dot(432,358,6)};
  }

  // 俯视。孔内极限光路是矩形对角线，外侧方向由折射定律确定。
  function tank({step}) {
    const b = Math.atan(12/20), a = asin(1.52*sin(b));
    const wall = h.uid(), glass = h.uid(), bolt = h.uid();
    let svg = gradient(wall,[[0,'#4c6475',.52],[.045,'#b4c5ce',.48],[.15,'#6b8499',.26],[.65,'#a1b5be',.22],[.95,'#657f90',.37],[1,'#354c66',.6]],true) +
      gradient(glass,[[0,'#1ba7a7',.30],[.65,'#1ba7a7',.07],[1,'#1ba7a7',.28]]) +
      gradient(bolt,[[0,'#f8fcfe'],[.37,'#b6c7d0'],[.72,'#8598a6'],[1,'#52697c']],true) +
      `<path d="M64 236H390V536H64M840 236H570V536H840" fill="url(#${wall})"
              stroke="var(--ink2)" stroke-width="3"/>
       <path d="M64 250H376V522H64M840 250H584V522H840" class="gy" opacity=".46"/>
       <path d="M66 253H373V518 M838 253H587V518" stroke="#fff" stroke-width="3" stroke-opacity=".65" fill="none"/>
       ${[110,337,623,793].map(x=>[283,489].map(y=>`
         <g transform="translate(${x} ${y})">
          <circle cy="2" r="14" fill="#455569" opacity=".42"/>
          <circle r="12" fill="url(#${bolt})" stroke="#566e80" stroke-width="2"/>
          <path d="M-5 5L5 -5" stroke="#45576a" stroke-width="3"/>
         </g>`).join('')).join('')}
       <path d="M390 236H570V536H390Z" fill="url(#${glass})" stroke="#359aa7" stroke-width="3"/>
       <path d="M398 528V244H562 M560 528H398" fill="none" stroke="#fff" stroke-opacity=".68" stroke-width="3"/>
       <path d="M444 238L392 363V407L462 238Z M478 238L394 440V456L485 238Z M568 335L485 534H518L568 414Z" fill="white" opacity=".22"/>
       <path d="M890 236V536M878 236h24M878 536h24" class="gy"/>` +
      tx(770,396,'20 cm','tx',36) +
      tx(153,168,'坦克外部','tg cj',34) + tx(153,615,'坦克内部','tg cj',34) +
      dim(390,570,639,'12 cm');
    if (step===0) svg += tx(480,369,'玻璃','tx cj',36)+tx(480,427,it('n')+' = 1.52','tx',36);
    if (step>=1) {
      svg += dash('M390 36V236') + ray(390,236,570,536,'A',{at:.62}) +
        arcA(390,236,98,DN,DN-b,'acl') +
        '<path class="acl" d="M422 359H332l-22 22h-32"/>' + tx(261,392,sb('θ','2')+' ≈ '+(b/D2R).toFixed(1)+'°','tA',36,'end');
    }
    if (step>=2) {
      svg += ray(390-304*sin(a),236-304*cos(a),390,236,'I') +
        ray(570,536,570+164*sin(a),536+164*cos(a),'I') +
        arcA(390,236,74,UP,UP-a,'wr') + tx(301,73,(a/D2R).toFixed(1)+'°','tx',36) +
        tx(339,146,sb('θ','1'),'tx',36);
    }
    if (step>=3) {
      svg += dash('M570 36V236') + ray(570+304*sin(a),236-304*cos(a),570,236,'G') +
        ray(570,236,390,536,'A',{at:.62}) + ray(390,536,390-164*sin(a),536+164*cos(a),'G') +
        arcA(570,236,74,UP,UP+a,'gy') + tx(659,73,(a/D2R).toFixed(1)+'°','tg',36);
    }
    return {svg,note:step>=3?'2<i>θ</i><sub>1</sub> ≈ '+Math.round(2*a/D2R)+'°':''};
  }

  return {
    oil: {label:'沿同一方向观察空桶与半桶油', choices:[['empty','空桶'],['half','半桶油']],
      preset:step=>({choice:step?'half':'empty'}), draw:s=>barrel(s,false)},
    oilCalc: {label:'由储油桶剖面确定入射角和折射角', draw:s=>barrel(s,true)},
    tank: {label:'从俯视图确定观察孔的极限光路', draw:tank}
  };
};
