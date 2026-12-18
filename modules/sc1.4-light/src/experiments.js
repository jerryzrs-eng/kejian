// 第 4、5 节及洛埃镜练习
Courseware.light.experiments = function(h) {
  'use strict';
  const {tx, it, n1, dot, ray, dash, dim, wl, ruler, uid} = h;

  // 将光屏强度采样成渐变。以实际条纹中心为坐标原点，量距标记使用相同的比例。
  function screen(x, y, width, height, color, intensity, samples = 320) {
    const id = uid();
    let stops = '';
    for (let i=0; i<=samples; i++) {
      const f=i/samples, alpha=Math.min(1,Math.max(0,intensity(width*f)));
      stops += `<stop offset="${f}" stop-color="${color}" stop-opacity="${alpha.toFixed(3)}"/>`;
    }
    const rect = `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="8"`;
    return `<defs><linearGradient id="${id}">${stops}</linearGradient></defs>
      ${rect} fill="#080d16"/>${rect} fill="url(#${id})"/>`;
  }
  const fringe = (x, spacing) => Math.cos(Math.PI*x/spacing)**2;
  function apparatus({step}) {
    const steel = uid(), lamp = uid();
    let svg = `<defs>
      <linearGradient id="${steel}" x2="0" y2="1">
        <stop stop-color="#394557"/><stop offset=".22" stop-color="#75869a"/>
        <stop offset=".52" stop-color="#435166"/><stop offset="1" stop-color="#202839"/>
      </linearGradient>
      <radialGradient id="${lamp}"><stop stop-color="#fff"/>
        <stop offset=".6" stop-color="#fdeb9a"/><stop offset="1" stop-color="#eda73b"/></radialGradient>
      </defs>
      <path d="M40 358H926L902 378H19Z" fill="#91a3b4"/>
      <rect x="19" y="378" width="883" height="17" rx="3" fill="url(#${steel})"/>
      <path d="M19 385H900" stroke="#97aabd" stroke-width="3"/>`;
    for (const x of [78,185,278,367,472,781,877]) {
      svg += `<path d="M${x} 260V359" stroke="#526172" stroke-width="14"/>
        <path d="M${x-3} 267V359" stroke="#9baac0" stroke-width="4"/>
        <rect x="${x-29}" y="348" width="58" height="23" rx="5" fill="url(#${steel})"/>`;
    }
    svg += `<rect x="472" y="136" width="309" height="173" rx="5" fill="url(#${steel})"/>
      <path d="M474 154H780V291H474Z" fill="#101826"/>
      <path d="M33 223H926" stroke="var(--ink2)" stroke-dasharray="8 8" stroke-width="2"/>
      <rect x="30" y="164" width="47" height="118" rx="9" fill="url(#${steel})"/>
      <circle cx="78" cy="223" r="33" fill="url(#${lamp})" stroke="#c5882e" stroke-width="3"/>
      <ellipse cx="185" cy="223" rx="18" ry="72" fill="var(--c2b)" stroke="var(--c2)" stroke-width="3"/>
      <path d="M182 169Q164 218 180 272" fill="none" stroke="#fff" opacity=".7" stroke-width="4"/>
      <rect x="268" y="153" width="20" height="140" rx="4" fill="#d89f18" stroke="#916015" stroke-width="3"/>
      <path d="M367 146V218M367 228V300M472 136V200M472 210V236M472 246V309" stroke="#475367" stroke-width="17"/>
      <rect x="772" y="138" width="18" height="172" rx="4" fill="#cfdbdf" stroke="#5d6d7e" stroke-width="3"/>
      <path d="M790 190H862V256H790Z" fill="url(#${steel})"/>
      <rect x="852" y="176" width="58" height="94" rx="7" fill="url(#${steel})"/>
      <ellipse cx="910" cy="223" rx="13" ry="47" fill="#1e2834"/>
      <ellipse cx="912" cy="223" rx="7" ry="34" fill="#72b0c2"/>`;
    if (step>=1) svg += `<path d="M78 223L185 159L278 191.7V254.3L185 287Z" fill="#f7d780" opacity=".38"/>
      <path d="M96 214L185 159L278 191.7M96 232L185 287L278 254.3" stroke="#edb441" stroke-width="2" fill="none"/>
      <path d="M278 191.7L367 223L278 254.3ZM367 223L472 202V244Z" fill="#ffba05" opacity=".46"/>
      <path d="M472 205L772 161V285ZM472 241L772 161V285Z" fill="#ffcb18" opacity=".22"/>
      <path d="M278 223H367L472 205L772 223M367 223L472 241L772 223" fill="none" stroke="#ffc334" stroke-width="4"/>`;
    for (const [x, name, above, edge] of [[78,'光源',1,178],[185,'透镜',0,295],[278,'滤光片',1,143],
      [367,'单缝',0,300],[472,'双缝',1,125],[626,'遮光筒',1,125],[781,'毛玻璃屏',1,126],[877,'目镜',0,276]]) {
      if (above) svg+=`<path d="M${x} 84V${edge}" class="gy"/>`;
      svg+=tx(x,above?67:447,name,'tx cj',32);
    }
    if(step>=2){
      svg+=dim(472,781,448,it('l'),'acl','tA');
      svg+=tx(39,574,'目镜视野','tx cj',34,'start');
      svg+=screen(238,505,666,98,wl(578),x=>fringe(x-333,96));
      svg+=`<path class="acl" d="M571 611v17h96v-17"/>`+tx(619,666,'Δ'+it('x'),'tA',36);
    }
    return {svg};
  }

  // 分划板与读数共用同一组教材数据。6 条亮纹只跨越 5 个间距。
  const first=1.13, last=12.68, count=6, pitch=(last-first)/(count-1);
  const scale=54, pos=mm=>60+mm*scale;
  function readings({x,step}, analysis) {
    const start=pos(first), end=pos(last);
    let svg=screen(60,150,810,246,wl(578),dx=>fringe(dx/scale-first,pitch));
    for(let j=0;j<count;j++){
      const center=start+j*scale*pitch;
      const on=analysis ? j===0||j===count-1 : Math.abs(pos(x)-center)<.1;
      svg+=tx(center,128,j+1,on?'tA bd':'tg',36);
    }
    const mark=(mm)=>{
      const px=pos(mm);
      return `<path d="M${px} 150V396M${px-41} 273h82" stroke="#17202c" fill="none" stroke-width="7"/>
        <path d="M${px} 150V396M${px-41} 273h82" stroke="#fff" fill="none" stroke-width="2"/>
        <path d="M${px} 146l-12 -13h24z" class="acf"/>`;
    };
    if(analysis){
      svg+=mark(first)+mark(last)+tx(start,62,'1.13 mm','tA',40)+tx(end,62,'12.68 mm','tA',40);
    } else {
      svg+=mark(x)+ruler(60,scale,15,415,3);
      svg+=tx(480,55,'分划板中心刻线','tx cj',35);
      svg+=`<path class="gy" d="M480 68L${pos(x)} 86"/>`;
    }
    const spans=analysis ? step>=2 : step>=3;
    const y=analysis ? 469 : 550;
    if(step>=(analysis?1:2)){
      svg+=dim(start,end,y,analysis?it('a')+' = 11.55 mm':it('a'),'acl','tA');
      if(spans){
        for(let j=0;j<count-1;j++){
          const left=start+j*pitch*scale;
          svg+=`<path class="gy" d="M${left} ${y+14}v14h${pitch*scale}v-14"/>`;
          svg+=tx(left+pitch*scale/2,y+74,'Δ'+it('x'),'tx',34);
        }
      }
    }
    if(analysis&&step>=2)svg+=tx(480,632,'Δ'+it('x')+' = 2.31 mm','tA',42);
    return {svg, note:!analysis&&spans?'6 条亮纹，5 个间距':''};
  }

  function compare({choice}) {
    const original={l:1,d:.2,lambda:540};
    const changes={far:{l:1.4}, red:{lambda:650}, wide:{d:.3}};
    function row({l,d,lambda},y) {
      const mm=l*lambda/(1000*d), spacing=mm*52;
      const param=(text,x,key)=>tx(x,y,text,changes[choice]?.[key] && y>330?'tA':'tx',36);
      return param(it('l')+' = '+l.toFixed(1)+' m',166,'l')+param(it('λ')+' = '+lambda+' nm',480,'lambda')
        +param(it('d')+' = '+d.toFixed(1)+' mm',794,'d')
        +screen(52,y+27,856,138,wl(lambda),x=>fringe(x-428,spacing))
        +`<path class="acl" d="M480 ${y+173}v17h${spacing}v-17"/>`
        +tx(480+spacing/2,y+237,'Δ'+it('x')+' = '+mm.toFixed(2)+' mm','tA',37);
    }
    let svg=row(original,choice==='initial'?222:68);
    if(choice!=='initial') svg+=row({...original,...changes[choice]},393);
    return {svg};
  }

  // 单缝菲涅耳衍射。对缝内场作中点积分，保留从宽缝近似直进到窄缝展宽的过渡。
  // 长度以 mm 计，λ = 650 nm，屏距 1 m。对称取样，位置和亮度均在同一尺度下比较。
  const lambdaL=.00065*1000;
  function slitIntensity(width,distance) {
    let real=0, imaginary=0;
    const ds=width/128;
    for(let i=0;i<128;i++) {
      const r=distance-width/2+(i+.5)*ds;
      const phase=Math.PI*r*r/lambdaL;
      real+=Math.cos(phase); imaginary+=Math.sin(phase);
    }
    return (real*real+imaginary*imaginary)*ds*ds/lambdaL;
  }
  function slit({x}) {
    const half=x*40;
    let svg=tx(480,60,'狭缝','tx cj',35);
    svg+=`<rect x="60" y="95" width="840" height="125" fill="#ff4834"/>
      <path d="M60 95H${480-half}V220H60ZM900 95H${480+half}V220H900Z" fill="#445062"/>
      <path d="M60 101H${480-half}M900 101H${480+half}" stroke="#818fa1" stroke-width="9"/>
      <path d="M${480-half} 220V425M${480+half} 220V425" class="gy dash"/>`;
    svg+=tx(60,340,'光屏','tx cj',35,'start');
    svg+=screen(60,365,840,187,'#ff3c25',px=>1-Math.exp(-3*Math.sqrt(slitIntensity(x,Math.abs(px-420)/80))),600);
    svg+=ruler(80,80,10,573,2);
    return {svg,note:'红光 650 nm　　屏距 1.00 m'};
  }

  // 等宽等距的多缝，保留单缝包络。共用曝光曲线，避免各行分别归一化掩盖亮度变化。
  function grating({step}) {
    function row(y,n,name) {
      let svg=tx(118,y-80,name,'tx cj',33);
      svg+=`<rect x="37" y="${y-56}" width="162" height="118" rx="6" fill="#485466"/>`;
      for(let j=0;j<n;j++)svg+=`<rect x="${115+(j-(n-1)/2)*19.5}" y="${y-45}" width="6.5" height="96" fill="#ff8572"/>`;
      return svg+screen(245,y-68,684,145,'#ff4833',x=>{
        const u=Math.PI*(x-342)/60;
        const envelope=Math.abs(u)<1e-8?1:Math.sin(u/3)/(u/3);
        const sum=Math.abs(Math.sin(u))<1e-8?n:Math.sin(n*u)/Math.sin(u);
        const intensity=(envelope*sum)**2;
        return (Math.log1p(7*intensity)/Math.log1p(7*64))**.75;
      },684);
    }
    let svg=row(step<3?310:142,1,'单缝');
    if(step>=3)svg+=row(362,2,'双缝');
    if(step>=3)svg+=row(582,8,'光栅');
    return {svg};
  }

  function lloyd({step}) {
    // 反射点是虚像到屏上同一点 P 的连线与镜面的交点。
    const sx=202, sy=234, mirror=350, image=2*mirror-sy, px=823, py=142;
    const hit=sx+(px-sx)*(image-mirror)/(image-py);
    let svg=`<path class="gy dash" d="M${sx} 350H305M${sx} ${sy}V350"/>
      <rect x="305" y="350" width="421" height="26" fill="var(--c2b)"/>
      <path class="wr" d="M305 350H726"/>
      <path d="M823 65h20v440h-20z" fill="#94a7b9"/><path d="M823 65v440" class="wr"/>`;
    for(let x=333;x<726;x+=25)svg+=`<path class="gy" d="M${x} 354l-17 21"/>`;
    svg+=tx(592,429,'平面镜','tg cj',34)+tx(833,554,'光屏','tg cj',34);
    svg+=ray(sx,sy,px,py,'I')+ray(sx,sy,hit,mirror,'A')+ray(hit,mirror,px,py,'A');
    svg+=dot(sx,sy,10)+tx(sx,sy-26,it('S'),'tx',44)+dot(px,py,10,'acf')+tx(px-37,py-22,it('P'),'tA',40);
    svg+=dim(sx,px,608,it('l'));
    const measure=y=>`<path d="M128 ${y}h24m-12 0v116m-12 0h24" class="gy"/>`+tx(102,y+69,it('a'),'tx',40);
    svg+=measure(sy);
    if(step>=1)svg+=dash(`M${sx} 350V${image}L${n1(hit)} 350`)+dot(sx,image,10,'pring')+tx(sx,image+53,it('S')+'′','tx',44);
    if(step>=2)svg+=measure(mirror)+tx(344,536,it('d')+' = 2'+it('a'),'tA',42);
    return {svg};
  }

  return {
    apparatus:{label:'双缝干涉测量装置及目镜视野',draw:apparatus},
    meas:{
      label:'移动中心刻线，对齐第 1 条和第 6 条亮纹',
      range:{label:'手轮读数',min:0,max:15,step:.01,value:0,format:x=>x.toFixed(2)+' mm'},
      preset:step=>({x:step===0?0:step===1?first:last}),
      draw:state=>readings(state,false)
    },
    analysis:{label:'两次读数和五段相等的条纹间距',draw:state=>readings(state,true)},
    compare:{
      label:'保持其余条件相同，对照上下两组干涉条纹',
      choices:[['far','移远光屏'],['red','换红光'],['wide','增大缝距']],
      preset:step=>({choice:['initial','far','red','wide'][step]}),draw:compare
    },
    slit:{
      label:'同一比例下的单缝与红光衍射图样',
      range:{label:'缝宽',min:.2,max:4,step:.05,value:3,format:x=>x.toFixed(2)+' mm'},
      preset:step=>({x:step<2?3:.25}),draw:slit
    },
    grating:{label:'相同照明下单缝、双缝和光栅的条纹',draw:grating},
    lloyd:{label:'直接光与反射光到达屏上同一点，反向延长线经过虚像',draw:lloyd}
  };
};
