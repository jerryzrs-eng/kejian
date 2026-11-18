Courseware.spectrumLessons = function (helpers) {
  'use strict';
  const {label,axis,wire,stroke,dot,box,curve,arrow,turn,n1,progress} = helpers;
  const images=Courseware.emTextbookImages;
  function photo(key,x,y,w,h) {
    return `<image class="em-photo" href="${images[key]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  const bands=[
    ['radio','无线电波','广播与通信','用天线发射和接收信号。'],
    ['ir','红外线','红外测温','接收物体发出的红外辐射。'],
    ['vis','可见光','视觉','人眼能够直接感知。'],
    ['uv','紫外线','荧光防伪','使某些物质发出可见的荧光。'],
    ['x','X 射线','医学影像','利用不同组织吸收程度的差异成像。'],
    ['gamma','γ 射线','放射治疗','利用高能辐射破坏病变细胞。']
  ];
  function spectrum(lab) {
    const ix=bands.findIndex(b=>b[0]===lab.tab);
    let s=label(118,130,'长波长')+label(836,130,'短波长')+arrow(220,117,729,117,'em-secondary',3);
    for (let k=0;k<bands.length;k++) {
      s+=`<g data-select-tab="${bands[k][0]}" class="band-hit">`+box(18+155*k,205,148,90,bands[k][1],k===ix)+'</g>';
    }
    return s+label(480,431,bands[ix][2],'em-measure')+label(480,515,bands[ix][3]);
  }
  function solar(lab) {
    const uv=lab.tab==='uv';
    return photo(uv?'solarUV':'solarVisible',265,70,430,430)
      +label(480,578,uv?'太阳 · 紫外线（21.1 nm）':'太阳 · 可见光');
  }
  function radio(lab) {
    if(lab.tab==='radar'||lab.tab==='sky') {
      const radar=lab.tab==='radar';
      return photo(radar?'radar':'radioScope',210,76,540,376)
        +label(480,520,radar?'雷达发射微波，接收反射回波。':'射电望远镜接收天体的无线电辐射。');
    }
    const rows=lab.tab==='long'?
      [['长波','30 000～3 000','地波'],['中波','3 000～200','地波和天波'],
       ['中短波','200～50','天波'],['短波','50～10','天波']]:
      [['超短波','10～1','近似直线传播'],['分米波','1～0.1','直线传播'],
       ['厘米波','0.1～0.01','直线传播'],['毫米波','0.01～0.001','直线传播']];
    let s=label(148,129,'波段')+label(464,129,'波长（m）')+label(795,129,'传播方式')+axis('M42 154H916');
    rows.forEach((r,i)=>{const y=235+86*i;s+=label(148,y,r[0])+label(464,y,r[1])+label(795,y,r[2]);});
    return s+axis('M42 525H916')+(lab.tab==='short'?label(480,598,'分米波、厘米波和毫米波合称微波。'):'');
  }
  function infrared(lab) {
    const level=lab.x/100,intensity=.26+.74*level;
    let s=`<rect x="97" y="218" width="158" height="176" rx="22" class="plot-frame"/>`
      +label(176,321,'物体')+axis('M746 212Q673 306 746 400M749 306H817')
      +dot(817,306,12,'contact')+label(782,461,'探测器');
    for(const y of [252,306,360]){
      s+=`<g opacity="${n1(.35+.65*level)}">`+curve(278,y,396,8+13*level,t=>Math.sin(turn*3*t))+arrow(657,y+4,683,y,'electric',3,10)+'</g>';
    }
    return s+label(177,538,'接收强度')+stroke([[316,525],[809,525]],'meter-track')
      +`<path class="meter-fill electric" d="M316 525h${n1(493*intensity)}"/>`;
  }
  function visible(lab) {
    const nm=lab.x;
    const [name,color]=nm>=630?['红','#c63438']:nm>=600?['橙','#cf702d']:nm>=570?['黄','#c6a036']:
      nm>=500?['绿','#3b9562']:nm>=450?['青','#2d9ca6']:nm>=430?['蓝','#3f6cc8']:['紫','#8957af'];
    return label(480,102,name+'光')+`<g style="color:${color}">`
      +stroke(Array.from({length:361},(_,k)=>[103+751*k/360,300-91*Math.sin(turn*(k/360)*1700/nm)]),'trace')
      +'</g>'+axis('M96 300H865')+label(480,510,'频率约为 '+(3000/nm).toFixed(2)+' × 10<tspan baseline-shift="super" font-size="26">14</tspan> Hz');
  }
  function ultraviolet(lab) {
    let s='<rect x="167" y="154" width="626" height="300" rx="16" class="plot-frame"/>'
      +label(266,227,'票券')+axis('M217 261H406 M217 293H370 M217 325H402');
    if(lab.tab==='uv'){
      const pts=Array.from({length:241},(_,i)=>{const a=i*turn/240,r=55+19*Math.cos(8*a);return [606+r*Math.cos(a),305+r*Math.sin(a)];});
      s+=stroke(pts,'trace electric')+dot(606,305,14,'electric');
    }
    return s+label(480,550,lab.tab==='uv'?'防伪标记发出可见荧光':'普通光照射');
  }
  function penetrating(lab) {
    if(lab.tab==='xray') return photo('xray',253,62,454,431)+label(480,567,'X 射线胸片');
    if(lab.tab==='therapy') return box(64,237,202,103,'γ 射线源')+arrow(288,287,486,287,'electric',5)
      +'<ellipse cx="641" cy="288" rx="143" ry="118" class="plot-frame"/><ellipse cx="630" cy="290" rx="42" ry="35" class="em-selected"/>'
      +label(646,480,'病变组织')+label(480,568,'高能射线可破坏病变细胞。');
    let s='<rect x="354" y="145" width="215" height="285" rx="6" class="plot-frame"/><ellipse cx="463" cy="286" rx="37" ry="24" class="em-selected"/>';
    for(const y of [222,286,350]){
      s+=arrow(113,y,335,y,'electric',3)+arrow(586,y,800,y,'electric',y===286?6:2);
    }
    return s+label(460,505,'金属构件内部的缺陷')+label(480,579,'透过构件的射线强度存在差异。');
  }
  function antenna(lab) {
    const u=lab.x/100,x=102,w=762;
    return label(480,106,'一个波长')+axis('M102 161v-16h762v16 M95 282H875')
      +curve(x,282,w,89,t=>Math.sin(turn*t))
      +`<path class="guide" d="M${n1(x+w*u)} 386V488"/>`
      +wire(`M${x} 471H${n1(x+w*u)}`)+dot(x,471,7,'contact')+dot(x+w*u,471,7,'junction')
      +label(478,555,'天线长度　'+Number((37.5*u).toFixed(2))+' cm');
  }
  return {
    sun:{h:660,tabs:[['vis','可见光'],['uv','紫外线']],svg:solar,steps:[{tab:'vis'},{tab:'uv'},{tab:'vis'},{tab:'uv'}]},
    spectrum:{h:650,tabs:bands.map(b=>b.slice(0,2)),svg:spectrum},
    radio:{h:658,tabs:[['long','长波至短波'],['short','超短波与微波'],['radar','雷达'],['sky','射电天文']],svg:radio,
      steps:[{tab:'long'},{tab:'long'},{tab:'short'},{tab:'sky'}]},
    infrared:{h:650,x:{...progress,name:'物体温度',sep:'　',unit:'',fmt:x=>x<34?'较低':x<67?'适中':'较高',def:25},noSweep:true,svg:infrared,
      steps:[{x:25},{x:75},{x:90},{x:90}]},
    visible:{h:641,x:{name:'波长 <i>λ</i>',unit:'nm',min:400,max:760,step:1,big:5,def:650,dec:0},noSweep:true,svg:visible,
      steps:[{x:650},{x:760},{x:400},{x:540}]},
    ultraviolet:{h:647,tabs:[['ordinary','普通光'],['uv','紫外线']],svg:ultraviolet,steps:[{tab:'ordinary'},{tab:'ordinary'},{tab:'uv'},{tab:'uv'}]},
    xgamma:{h:657,tabs:[['xray','X 射线成像'],['therapy','γ 射线治疗'],['metal','材料探伤']],svg:penetrating,
      steps:[{tab:'xray'},{tab:'xray'},{tab:'therapy'},{tab:'metal'}]},
    antenna:{h:641,x:{...progress,name:'占波长',def:100},noSweep:true,svg:antenna,steps:[{x:100},{x:100},{x:25}]}
  };
};

Courseware.emSortTask = function (root) {
  'use strict';
  const items=['广播短波','微波炉的微波','DVD 的可见激光','人体透视用的 X 射线'];
  const order=[];
  root.innerHTML=[2,0,3,1].map(k=>`<button class="sec" data-choice="${k}"><b>·</b>${items[k]}</button>`).join('')
    +'<div class="sort-result" aria-live="polite">按频率从低到高依次点选。</div><div class="crow"><button class="tg2" data-action="undo">撤回</button><button class="tg2" data-action="reset">复位</button><button class="tg2" data-action="check">检验顺序</button></div>';
  function paint(message) {
    for(const b of root.querySelectorAll('[data-choice]')){
      const i=order.indexOf(+b.dataset.choice);
      b.querySelector('b').textContent=i<0?'·':i+1;
      b.classList.toggle('picked',i>=0);
      b.disabled=i>=0;
    }
    root.querySelector('[data-action=undo]').disabled=!order.length;
    root.querySelector('[data-action=reset]').disabled=!order.length;
    root.querySelector('[data-action=check]').disabled=order.length!==4;
    root.querySelector('.sort-result').textContent=message || (order.length?'已选 '+order.length+' 项':'按频率从低到高依次点选。');
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    let feedback='';
    if(b.hasAttribute('data-choice'))order.push(+b.dataset.choice);
    else if(b.dataset.action==='undo')order.pop();
    else if(b.dataset.action==='reset')order.length=0;
    else if(b.dataset.action==='check'){
      const wrong=order.findIndex((k,i)=>k!==i);
      feedback=wrong<0?'顺序正确。波长依次缩短，频率依次升高。':'再比较第 '+(wrong+1)+' 项和波谱中相邻的波段。';
    }
    paint(feedback);
  });
  paint();
  return {};
};
