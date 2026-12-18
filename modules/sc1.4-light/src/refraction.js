// 4.1 折射。所有角均从法线量起，画面坐标的 y 轴向下。
Courseware.light.refraction = function(h) {
  'use strict';
  const {tx,it,sb,n1,dot,dash,dim,ray,arcA,D2R,UP,DN,FR,gradient} = h;
  const {sin,cos,asin,tan} = Math;
  const materials = {
    water:   {name:'水',     n:1.33, color:'#239bcb'},
    glass:   {name:'玻璃',   n:1.50, color:'#1ba7a7'},
    diamond: {name:'金刚石', n:2.42, color:'#8c84dc'}
  };
  const incidence = {label:'入射角', min:5, max:85, step:1, value:45, format:x=>x+'°'};

  function angles(x,y,r,a,b) {
    return arcA(x,y,r,UP,UP-a,'wr') + arcA(x,y,r,DN,DN-b,'acl');
  }

  // 用同一半圆刻度比较不同入射角，或固定入射角比较介质。
  function interfaceView({step,x,choice}, compare) {
    const {name,n,color} = materials[compare ? choice : 'water'];
    const theta = compare ? 60 : x;
    const a = theta*D2R, b = asin(sin(a)/n);
    const ix = 480-277*sin(a), iy = 340-277*cos(a);
    const rx = 480+277*sin(b), ry = 340+277*cos(b);
    const measure = compare || step >= 2;
    const medium = h.uid();
    let svg = gradient(medium, [[0,color,.23],[.23,color,.13],[1,color,.04]],true) +
      `<path fill="url(#${medium})" d="M24 340H936V650H24Z"/>
       <path d="M24 340H936" stroke="${color}" stroke-width="3"/>` +
      tx(50,72,compare?'真空':'空气','tg cj',36,'start') +
      tx(50,403,name,'tx cj',36,'start');
    if (compare && step >= 1) svg += tx(50,458,it('n')+' = '+n.toFixed(2),'tA',38,'start');
    if (measure) {
      let ticks = '';
      for (let d = -85; d<=85; d+=5) {
        if (!d) continue;
        const u = d*D2R, r = d%15===0 ? 241 : 250;
        for (const side of [-1,1]) {
          ticks += 'M'+n1(480+r*sin(u))+' '+n1(340+side*r*cos(u))
                 + 'L'+n1(480+258*sin(u))+' '+n1(340+side*258*cos(u));
        }
      }
      svg += `<path class="gy" opacity=".45" d="${ticks}"/>` +
        dash('M480 62V628') + tx(480,50,'法线','tg cj',31) + angles(480,340,98,a,b);
    }
    svg += ray(ix,iy,480,340,'I',{at:.34}) +
      tx(ix-26,iy+8,measure?sb('θ','1')+' = '+theta+'°':'入射光线',
         'tx'+(measure?'':' cj'),36,'end');
    if (!compare && step >= 1) {
      svg += ray(480,340,960-ix,iy,'G',{at:.66}) +
        tx(986-ix,iy+8,'反射光线','tg cj',34,'start');
    }
    if (step >= 1 || compare) {
      svg += ray(480,340,rx,ry,'A',{at:.66}) +
        tx(rx+26,ry+10,measure?sb('θ','2')+' = '+(b/D2R).toFixed(1)+'°':'折射光线',
           'tA'+(measure?'':' cj'),36,'start');
    }
    svg += dot(480,340,6);
    let note = '';
    if (step >= 3) {
      note = compare ? '<i>v</i> = '+(3/n).toFixed(2)+' × 10<sup>8</sup> m/s' :
        FR('sin <i>θ</i><sub>1</sub>','sin <i>θ</i><sub>2</sub>')+' = '+(sin(a)/sin(b)).toFixed(2);
    }
    return {svg,note};
  }

  // 平行玻璃砖俯视图。先由两组大头针确定两个交点，再连接玻璃内的光路。
  function slab({step,x}) {
    const a = x*D2R, b = asin(sin(a)/materials.glass.n);
    const ox = 380, top = 224, base = 454, px = ox+(base-top)*tan(b);
    function pin(cx,cy,t,label,side) {
      const x = cx+t*sin(a), y = cy+t*cos(a);
      return `<g transform="translate(${n1(x)} ${n1(y)})">
        <ellipse cx="6" cy="6" rx="14" ry="12" fill="#1c283e" opacity=".22"/>
        <circle r="13" fill="var(--inc)" stroke="var(--paper)" stroke-width="3"/>
        <circle cx="-3" cy="-4" r="4" fill="white" opacity=".78"/></g>` +
        tx(x+side*(41+15*sin(a)),y-side*7*sin(a)+12,it(label),'tx',36);
    }
    const pane = h.uid();
    let svg = gradient(pane,[[0,'#29b2bd',.24],[.26,'#29b2bd',.08],[.75,'#29b2bd',.14],[1,'#29b2bd',.3]]) +
      `<rect x="110" y="224" width="740" height="230" fill="url(#${pane})" stroke="#3899aa" stroke-width="3"/>
       <path d="M110 224l14 14h712l14-14M110 454l14-14h712l14 14M124 238v202M836 238v202"
         stroke="#3899aa" stroke-opacity=".55" stroke-width="2" fill="none"/>
       <path d="M678 238l-92 202h40l92-202ZM732 238l-92 202h14l92-202Z" fill="#fff" opacity=".19"/>` +
      tx(78,236,it('a'),'tg',38) + tx(78,465,it('a')+'′','tg',38) +
      tx(757,354,'玻璃砖','tg cj',34);
    if (step >= 1) {
      svg += ray(ox-190*sin(a),top-190*cos(a),ox,top,'I',{at:.21,hs:11}) +
        tx(ox+30,top-20,it('O'),'tx',36);
    }
    if (step >= 2) {
      svg += ray(px,base,px+190*sin(a),base+190*cos(a),'I',{at:.79,hs:11}) +
        tx(px-35,base+44,it('O')+'′','tx',36) + pin(px,base,108,'C',1) + pin(px,base,190,'D',1);
    }
    svg += pin(ox,top,-190,'A',-1)+pin(ox,top,-108,'B',-1);
    if (step >= 3) {
      svg += dash('M380 28V430') + ray(ox,top,px,base,'A',{at:.72}) + angles(ox,top,67,a,b) +
        `<path class="gy" opacity=".7" d="M${n1(ox-49*tan(a/2))} 175H474l45-45h42"/>
         <path class="acl" opacity=".75" d="M${n1(ox+90*tan(b/2))} 314H339l-22 28h-22"/>` +
        tx(576,141,sb('θ','1')+' = '+x+'°','tx',36,'start') +
        tx(280,354,sb('θ','2')+' = '+(b/D2R).toFixed(1)+'°','tA',36,'end');
    }
    return {svg,note:step>=3?'<i>n</i> = '+(sin(a)/sin(b)).toFixed(2):''};
  }

  // 圆桶纵剖面的直径、高都取 440，C、N′ 分别在直径的四分之一和二分之一处。
  function fraction(x,y,den) {
    return tx(x,y-6,it('d'),'tx',33) + `<path class="gy" d="M${x-19} ${y}h38"/>` +
      tx(x,y+32,den,'tx',33);
  }

  function barrel({step,choice}, calc) {
    const full = calc || choice==='half';
    const reverse = calc || step>=2;
    const normal = full && reverse;
    const metal = h.uid(), oil = h.uid();
    let svg = gradient(metal,[[0,'#55708b'],[.14,'#becad6'],[.4,'#e2eaf0'],[.85,'#9aafc3'],[1,'#476178']]) +
      `<path d="M201 138A231 32 0 0 1 663 138V584Q663 590 657 590H207Q201 590 201 584Z"
             fill="url(#${metal})" stroke="#557086" stroke-width="2"/>
       <path d="M212 138A220 25 0 0 1 652 138V578H212Z" fill="var(--paper)" opacity=".86"/>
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
    svg += gradient(oil,[[0,'#e5a624',.22],[1,'#e5a624',.44]],true) +
      `<path d="M212 358V578H652V358Z" fill="url(#${oil})"/>
       <path d="M212 358A220 24 0 0 1 652 358Z" fill="#efbd49" opacity=".5"/>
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
    const wall = h.uid(), glass = h.uid();
    let svg = gradient(wall,[[0,'#6b8499',.35],[.5,'#8c9fb0',.14],[1,'#6b8499',.38]],true) +
      gradient(glass,[[0,'#1ba7a7',.30],[.65,'#1ba7a7',.07],[1,'#1ba7a7',.28]]) +
      `<path d="M64 236H390V536H64M840 236H570V536H840" fill="url(#${wall})"
              stroke="var(--ink2)" stroke-width="3"/>
       <path d="M64 250H376V522H64M840 250H584V522H840" class="gy" opacity=".46"/>
       <path d="M390 236H570V536H390Z" fill="url(#${glass})" stroke="#359aa7" stroke-width="3"/>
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
    refr: {label:'空气与水交界处的反射和折射', range:incidence, draw:s=>interfaceView(s,false)},
    nidx: {label:'光从真空射入不同介质', choices:Object.entries(materials).map(([k,m])=>[k,m.name]),
      draw:s=>interfaceView(s,true)},
    slab: {label:'插针法测量玻璃的折射率', range:{...incidence,min:10,max:70}, draw:slab},
    oil: {label:'沿同一方向观察空桶与半桶油', choices:[['empty','空桶'],['half','半桶油']],
      preset:step=>({choice:step?'half':'empty'}), draw:s=>barrel(s,false)},
    oilCalc: {label:'由储油桶剖面确定入射角和折射角', draw:s=>barrel(s,true)},
    tank: {label:'从俯视图确定观察孔的极限光路', draw:tank}
  };
};
