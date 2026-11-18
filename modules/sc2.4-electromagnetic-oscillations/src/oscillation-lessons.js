Courseware.oscillationLessons = function (helpers) {
  'use strict';
  const {label,axis,wire,stroke,dot,curve,axes,circuitModel,progress,physics,turn,n1} = helpers;
  const clock = {...progress,name:'振荡进度',rate:9};
  function energy(lab) {
    const {q} = physics.state(lab.x/100), electric = q*q, x=105, w=750;
    // One fixed length represents the total energy in the isolated ideal circuit.
    const split=x+w*electric;
    return circuitModel(lab,true) + label(245,367,'电场能','scene-label electric')
      +label(720,367,'磁场能','scene-label magnetic')
      +`<rect x="${x}" y="403" width="${n1(w*electric)}" height="50" fill="var(--dec)"/>
       <rect x="${n1(split)}" y="403" width="${n1(w*(1-electric))}" height="50" fill="var(--ink2)"/>`
      +label(245,523,Math.round(electric*100)+'%','em-measure')+label(720,523,(100-Math.round(electric*100))+'%','em-measure');
  }
  function losses(lab) {
    const sustained=lab.tab==='maintain',t=lab.x/100;
    const fn=u=>sustained?Math.cos(turn*4*u):physics.sensorVoltage(u);
    return axes(310,137,'u') + curve(100,310,742,137,fn,'electric',t)
      +dot(100+t*742,310-137*fn(t),7,'electric')
      +label(477,563,sustained?'补充能量，维持振幅':'自由振荡，逐渐衰减');
  }
  function period(lab) {
    const inductance=Number(lab.tab),capacitance=lab.x;
    const T=physics.period(inductance*1e-6,capacitance*1e-12)*1e6;
    const y=298,x0=100,w=726,windowUs=1.5;
    let s=label(478,86,'<tspan class="em-variable">L</tspan> = '+inductance+' μH','em-measure')+axes(y,93,'q','t')
      +curve(x0,y,w,93,t=>Math.cos(turn*t*windowUs/T));
    for (const t of [0,0.5,1,1.5]) {
      const x=x0+w*t/windowUs;
      s+=axis(`M${n1(x)} ${y}v10`)+label(x,444,t+' μs');
    }
    const periodWidth=w*T/windowUs;
    s+=axis(`M100 141v-12h${n1(periodWidth)}v12`)+label(100+periodWidth/2,117,'T','symbol');
    return s+label(239,548,'<tspan class="em-variable">T</tspan> = '+T.toFixed(3)+' μs','em-measure')+label(719,548,'<tspan class="em-variable">f</tspan> = '+(1/T).toFixed(2)+' MHz','em-measure');
  }
  function frequency(lab) {
    const f=c=>1e-6/physics.period(30e-6,c*1e-12), val=f(lab.x);
    const x=c=>118+735*(c-1.2)/268.8, y=mhz=>450-12*mhz;
    const points=Array.from({length:361},(_,k)=>{const c=1.2+268.8*(k/360)**2;return [x(c),y(f(c))];});
    return label(174,70,'<tspan class="em-variable">f</tspan>（MHz）')+axis('M118 460V100m-6 14 6 -14 6 14 M118 450H900m-14 -6 14 6 -14 6')
      +label(810,558,'<tspan class="em-variable">C</tspan>（pF）')+label(91,462,'0','symbol','end')
      +[5,15,25].map(v=>axis(`M118 ${y(v)}h10`)+label(94,y(v)+12,v,'scene-label','end')).join('')
      +[1.2,90,180,270].map(c=>axis(`M${n1(x(c))} 450v8`)+label(x(c),490,c)).join('')
      +stroke(points,'trace electric')+dot(x(lab.x),y(val),9,'electric')
      +label(480,601,'<tspan class="em-variable">f</tspan> = '+Number(val.toPrecision(3))+' MHz','em-measure');
  }
  function liquid(lab) {
    const h=lab.x/100, y=367-218*h;
    // Parallel areas of air and liquid: capacitance increases with immersed height.
    const relativeC=1+2*h;
    return `<rect x="234" y="${n1(y)}" width="482" height="${n1(379-y)}" class="em-soft"/>`
      +wire('M230 129V383H720V129')+axis(`M234 ${n1(y)}H716`)
      +wire('M395 149V84H431 M521 84H558V149 M431 84a9 11 0 0 1 18 0a9 11 0 0 1 18 0a9 11 0 0 1 18 0a9 11 0 0 1 18 0a9 11 0 0 1 18 0')
      +'<path d="M395 149V367 M558 149V367" fill="none" stroke="var(--wire)" stroke-width="8"/>'
      +label(476,57,'L','symbol')+label(480,446,'振荡电流')
      +axes(555,56,'i')+curve(100,555,740,53*Math.sqrt(relativeC/3),t=>Math.sin(turn*4*t/Math.sqrt(relativeC)));
  }
  const capacitance={name:'电容 <i>C</i>',unit:'pF',min:1.2,max:270,step:0.1,big:10,def:60,dec:1};
  return {
    energy:{h:618,x:clock,svg:energy,steps:[{x:0},{x:25},{x:50},{x:100}]},
    loss:{h:645,x:clock,tabs:[['free','自由振荡'],['maintain','补充能量']],svg:losses,steps:[{x:0,tab:'free'},{x:48,tab:'free'},{x:100,tab:'free'},{x:100,tab:'maintain'}]},
    period:{h:642,x:{...capacitance,min:30,max:120,step:1,def:60,dec:0,big:1},noSweep:true,
      tabs:[['30','30 μH'],['60','60 μH']],svg:period},
    frequency:{h:665,x:capacitance,noSweep:true,presets:[{k:'minimum',label:'最小电容',x:1.2},{k:'maximum',label:'最大电容',x:270}],svg:frequency,steps:[{x:60},{x:60},{x:1.2},{x:270}]},
    liquid:{h:677,x:{...progress,name:'液面高度',def:80},noSweep:true,svg:liquid,steps:[{x:80},{x:60},{x:35},{x:15}]}
  };
};
