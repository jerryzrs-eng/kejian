Courseware.fieldLessons = function (helpers) {
  'use strict';
  const {label,axis,wire,stroke,dot,curve,axes,arrow,box,progress,physics,turn,n1} = helpers;
  const time = {...progress,name:'观察进度',rate:12};
  function ring(x,y,r,cls) {
    return `<circle cx="${x}" cy="${y}" r="${r}" class="em-fieldline ${cls}"/>`;
  }
  function triangle(x,y,angle,cls,size=13) {
    return `<path d="M${size} 0 L${-size} ${size*0.56} L${-size} ${-size*0.56} Z" class="${cls}" transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(angle)})"/>`;
  }
  function induction(lab) {
    const u=lab.x/100,sign=lab.tab==='grow'?1:lab.tab==='fall'?-1:0;
    const strength=sign===1?u:sign===-1?1-u:0.55,cx=465,cy=294;
    let s=`<circle cx="${cx}" cy="${cy}" r="100" class="em-grey"/>`;
    for (const [dx,dy] of [[0,0],[52,0],[-52,0],[0,52],[0,-52]]) {
      s+=`<g opacity="${0.25+0.75*strength}">`+ring(cx+dx,cy+dy,13,'magnetic')+dot(cx+dx,cy+dy,2.7+3*strength,'magnetic')+'</g>';
    }
    if (sign) for (const r of [143,215]) {
      s+=ring(cx,cy,r,'electric')+triangle(cx,cy-r,sign===1?0:180,'electric');
    }
    if (!lab.st.removeLoop) {
      s+=ring(cx,cy,177,'em-secondary');
      if (sign) s+=triangle(cx,cy+177,sign===1?180:0,'amps');
      s+=label(768,361,'导线环');
    }
    s+=label(766,198,'磁场向外','scene-label magnetic');
    if (sign) s+=label(766,275,'感应电场','scene-label electric');
    return s;
  }
  function projection(lab,cx,cy) {
    const a=lab.st.yaw,b=lab.st.pitch,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
    return (x,y,z)=>[cx+x*ca+z*sa,cy-y*cb+(-x*sa+z*ca)*sb];
  }
  function displacement(lab) {
    const project=projection(lab,465,295),u=lab.x/100;
    const trend=lab.tab==='charge'?1:lab.tab==='release'?-1:0;
    const field=trend===1?0.23+0.7*u:trend===-1?0.93-0.7*u:0.7;
    function plate(y) {
      const pts=[[-170,y,-90],[170,y,-90],[170,y,90],[-170,y,90]];
      return `<polygon class="plate-face" points="${pts.map(p=>project(...p).map(n1).join(',')).join(' ')}"/>`;
    }
    let s=stroke([project(0,-102,0),project(0,-199,0)],'scene-line')+plate(-102);
    for (const x of [-82,0,82]) s+=arrow(...project(x,76*field,0),...project(x,-76*field,0),'electric',4,13);
    if (trend) {
      for (const r of [105,148]) {
        const pts=Array.from({length:101},(_,k)=>project(r*Math.cos(turn*k/100),0,r*Math.sin(turn*k/100)));
        s+=stroke(pts,'em-fieldline magnetic');
        const a=0.9,b=a+trend*0.12,p=project(r*Math.cos(a),0,r*Math.sin(a)),q=project(r*Math.cos(b),0,r*Math.sin(b));
        s+=triangle(...q,Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI,'magnetic',12);
      }
    }
    s+=plate(102)+stroke([project(0,102,0),project(0,213,0)],'scene-line');
    s+=label(723,197,'+','charge positive')+label(723,400,'−','charge negative');
    return s+label(473,536,'板间电场','scene-label electric')+ (trend?label(730,536,'环绕的磁场','scene-label magnetic'):'');
  }
  function travelingWave(lab) {
    const project=projection(lab,478,310),t=lab.x/100;
    const wave=x=>Math.sin(turn*((x+340)/340-t));
    const electric=lab.tab!=='b',magnetic=lab.tab!=='e';
    let s=stroke([project(-382,0,0),project(395,0,0)],'axis');
    s+=arrow(...project(335,0,0),...project(414,0,0),'em-secondary',3);
    // With propagation along +x, E is along +y and B along +z.
    for (const [show,cls,vector] of [[magnetic,'magnetic',(x,v)=>project(x,0,163*v)],
                                     [electric,'electric',(x,v)=>project(x,118*v,0)]]) {
      if (!show) continue;
      for(let j=0;j<=24;j++){
        const x=-340+680*j/24;
        s+=arrow(...project(x,0,0),...vector(x,wave(x)),cls,2.8,9);
      }
      s+=stroke(Array.from({length:201},(_,j)=>{const x=-340+680*j/200;return vector(x,wave(x));}),'trace '+cls);
      // Compare both vectors at the same material-free observation point.
      const x=85;
      s+=arrow(...project(x,0,0),...vector(x,wave(x)),cls,5,14);
    }
    s+=dot(...project(85,0,0),5,'junction')+label(478,93,'电场 E','scene-label electric')+label(680,93,'磁场 B','scene-label magnetic');
    const from=project(220,0,0),to=project(380,0,0);
    return s+label(764,511,'传播方向')+arrow(687,544,687+to[0]-from[0],544+to[1]-from[1],'em-secondary',3);
  }
  function spark(x,y) {
    return `<path d="M${x-2} ${y-18}l-4 13 10 1 -9 22" class="em-pulse"/>`;
  }
  function hertz(lab) {
    const t=lab.x/100,cx=248,cy=315;
    let s=wire('M248 109V275 M248 355V517')+dot(cx,282,13,'contact')+dot(cx,348,13,'contact');
    // A receiver loop with a gap on its left, opposite the transmitting dipole.
    s+=wire('M648 294 A103 103 0 1 1 648 336')+dot(648,294,8,'contact')+dot(648,336,8,'contact');
    if(t>0.035&&t<0.26)s+=spark(cx,cy);
    const travel=(t-0.04)/0.72;
    for(let j=0;j<3;j++){
      const r=400*(travel-j*0.095);
      if(r<12||r>404)continue;
      const a=0.48;
      s+=`<path class="em-pulse" d="M${n1(cx+r*Math.cos(a))} ${n1(cy-r*Math.sin(a))} A${n1(r)} ${n1(r)} 0 0 1 ${n1(cx+r*Math.cos(a))} ${n1(cy+r*Math.sin(a))}"/>`;
    }
    if(t>=0.76&&t<=0.99)s+=spark(648,cy);
    return s+label(cx,590,'发射器')+label(749,590,'接收环');
  }
  function transmission(lab) {
    const t=lab.x/100,source=170,receiver=790,length=155;
    const front=source+(receiver-source+length)*t;
    const back=front-length;
    const lo=Math.max(source,back),hi=Math.min(receiver,front);
    let s=box(55,239,115,138,'波源')+box(790,239,147,138,'吸收体')+axis('M170 308H790');
    if(hi>lo) {
      const pts=Array.from({length:130},(_,k)=>{
        const x=lo+(hi-lo)*k/129,phase=(x-back)/length;
        return [x,308-70*Math.sin(Math.PI*phase)**2*Math.sin(turn*3*phase)];
      });
      s+=stroke(pts,'trace electric');
    }
    return s+label(480,526,t<0.2?'发射电磁波':t<0.8?'电磁波携带能量传播':'吸收体接收能量');
  }
  function openCircuit(lab) {
    const u=lab.x/100,cx=410,half=58*(1-u)+13,top=265-147*u,bot=335+147*u;
    const coilX=600-190*u;
    let s=wire(`M${cx-half} ${top}H${cx+half} M${cx-half} ${bot}H${cx+half}
     M${cx} ${top}V${top-35*(1-u)}H${coilX}V255 M${coilX} 345V${bot+35*(1-u)}H${cx}V${bot}`);
    let coil=`M${coilX} 255`;for(let k=0;k<5;k++)coil+='a10 9 0 0 1 0 18';
    s+=wire(coil);
    for(let k=1;k<=5;k++){
      const start=cx-half*k/6,outer=start-(7+195*u)*k/5;
      s+=`<path class="em-fieldline electric" d="M${n1(start)} ${n1(top)} C${n1(outer)} ${n1(top+5)} ${n1(outer)} ${n1(bot-5)} ${n1(start)} ${n1(bot)}"/>`;
      s+=triangle((start+3*outer)/4,300,90,'electric',7);
    }
    s+=label(cx-half-20,top-12,'+','charge positive')+label(cx-half-20,bot+36,'−','charge negative');
    s+='<g class="field-layer">'+wire('M785 135V264m0 0a11 9 0 0 1 0 18a11 9 0 0 1 0 18a11 9 0 0 1 0 18a11 9 0 0 1 0 18V445 M747 445H823 M758 456H812 M770 467H800')
      +label(785,103,'天线')+label(785,535,'地线')+'</g>';
    return s;
  }
  function modulation(lab) {
    const depth=0.8*lab.x/100,mode=lab.tab;
    let s=label(473,90,'声音信号')+axes(204,65,'u')+curve(100,204,745,66,t=>depth*Math.sin(turn*t),'magnetic');
    s+=label(473,365,{carrier:'高频载波',am:'调幅波',fm:'调频波'}[mode]);
    return s+axes(505,90,'u')+curve(100,505,745,50,t=>physics.modulated(t,depth,mode));
  }
  const stations=[566,397,290];
  function tuning(lab) {
    let s=label(480,111,'各台的相对响应');
    stations.forEach((lambda,k)=>{
      const y=225+114*k,amp=physics.response(300000/lambda,lab.x),w=465*amp;
      s+=label(104,y+11,lambda+' m','scene-label','start')
        +stroke([[313,y],[778,y]],'meter-track')
        +`<path class="meter-fill electric" d="M313 ${y}h${n1(w)}"/>`;
    });
    return s+label(480,590,'与调谐频率对应的波长　'+Math.round(300000/lab.x)+' m');
  }
  function demod(lab) {
    const t=lab.x/100,depth=0.72;
    let s=label(480,88,'调谐选出的高频电流')+axes(230,82,'i')
      +curve(100,230,740,47,u=>physics.modulated(u,depth,'am'),'magnetic',t);
    if(lab.tab!=='rf')s+=curve(100,230,740,47,u=>1+depth*Math.sin(turn*u),'electric',t);
    if(lab.tab==='audio')s+=label(480,402,'还原的声音信号')+axes(507,53,'u')+curve(100,507,740,55,u=>Math.sin(turn*u),'electric',t);
    return s;
  }
  function television(lab) {
    const t=lab.x/100;
    const mid={ground:'地面无线电',cable:'有线网络',sat:'卫星转发'}[lab.tab];
    let s=box(34,166,168,82,'摄像机',t<0.22)+box(34,366,168,82,'话筒',t<0.22)
      +box(245,265,147,82,'调制',t>=0.22&&t<0.41)+box(595,265,148,82,'解调',t>=0.65&&t<0.81)
      +box(783,166,153,82,'显示器',t>=0.81)+box(783,366,153,82,'扬声器',t>=0.81);
    s+=axis('M202 207H224V305H245 M202 407H224V305 M743 305H763V207H783 M763 305V407H783');
    if(lab.tab==='sat')s+=axis('M392 305L492 187L595 305');
    else s+=axis('M392 305H595');
    s+=label(492,lab.tab==='sat'?140:240,mid);
    if(t>=0.41&&t<0.65) {
      const u=(t-0.41)/0.24;
      s+=dot(392+203*u,lab.tab==='sat'?305-118*(1-Math.abs(2*u-1)):305,8,'electric');
    }
    return s;
  }
  return {
    induction:{h:648,x:time,tabs:[['grow','磁场增强'],['steady','恒定'],['fall','减弱']],btns:[{k:'removeLoop',label:'移去导线环'}],svg:induction,
      steps:[{tab:'grow',x:0,removeLoop:false},{tab:'grow',x:50,removeLoop:false},{tab:'grow',x:72,removeLoop:true},{tab:'fall',x:35,removeLoop:true}]},
    displacement:{h:646,x:time,tabs:[['charge','充电'],['hold','保持'],['release','放电']],orbit:true,svg:displacement,
      steps:[{tab:'charge',x:0},{tab:'charge',x:55},{tab:'release',x:45},{tab:'charge',x:72}]},
    wave:{h:639,x:{...time,name:'传播进度'},tabs:[['both','两场叠加'],['e','电场'],['b','磁场']],orbit:true,svg:travelingWave},
    hertz:{h:656,x:time,svg:hertz,steps:[{x:0},{x:15},{x:85},{x:87}]},
    'field-energy':{h:622,x:{...time,name:'传播进度'},svg:transmission,steps:[{x:0},{x:14},{x:96},{x:100}]},
    'open-circuit':{h:647,x:{...progress,name:'展开程度'},tag:'天线与地线',svg:openCircuit,steps:[{x:0,tags:false},{x:0,tags:false},{x:70,tags:false},{x:100,tags:true}]},
    modulation:{h:672,x:{...progress,name:'信号强度',def:70},noSweep:true,tabs:[['carrier','载波'],['am','调幅'],['fm','调频']],svg:modulation,
      steps:[{tab:'carrier',x:70},{tab:'am',x:70},{tab:'fm',x:70},{tab:'fm',x:70}]},
    tuning:{h:641,x:{name:'固有频率',unit:'kHz',min:500,max:1100,step:1,big:1,def:650,dec:0},noSweep:true,svg:tuning,
      steps:[{x:650},{x:756},{x:530},{x:1034}]},
    demod:{h:653,x:{...time,name:'记录进度',def:100},tabs:[['rf','高频电流'],['envelope','包络'],['audio','音频信号']],svg:demod,
      steps:[{tab:'rf',x:100},{tab:'envelope',x:100},{tab:'audio',x:100},{tab:'audio',x:100}]},
    television:{h:628,x:{...time,name:'传送进度'},tabs:[['ground','地面无线电'],['cable','有线网络'],['sat','卫星']],svg:television,
      steps:[{x:0},{x:30},{x:52},{x:100}]}
  };
};
