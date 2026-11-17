Courseware.chapters['sc2.3-alternating-current']=function(api){
'use strict';
const {$,$$}=api, P=Courseware.acPhysics;
let FLOW=false;
const flowTool=api.addTool({id:'tFlow',label:'电流动画',text:'已关闭',onClick:()=>{
 FLOW=!FLOW;$('#stage').classList.toggle('flow-on',FLOW);
 flowTool.textContent=FLOW?'已开启':'已关闭';flowTool.classList.toggle('on',FLOW);
 flowTool.setAttribute('aria-pressed',String(FLOW));
}});
const n=x=>Number(x.toFixed(2));
const text=(x,y,s,cls='tx',size=36,anchor='middle')=>`<text x="${n(x)}" y="${n(y)}" class="${cls}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
const line=(a,b,color='var(--ink2)',w=3,extra='')=>`<path d="M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
function arrow(a,b,color='var(--inc)',w=4,head=12){
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<1)return '';
 const ux=dx/len,uy=dy/len,q=[b[0]-ux*head,b[1]-uy*head];
 return line(a,q,color,w)+`<path d="M${n(b[0])} ${n(b[1])}L${n(q[0]-uy*head*.48)} ${n(q[1]+ux*head*.48)}L${n(q[0]+uy*head*.48)} ${n(q[1]-ux*head*.48)}Z" fill="${color}"/>`;
}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const plus=(a,b)=>a.map((v,i)=>v+b[i]);
const times=(a,t)=>a.map(v=>v*t);
function sample(L){return P.sample(L.x);}
function captionFormula(symbol,sub='m') {return `<tspan font-style="italic">${symbol}</tspan><tspan baseline-shift="sub" font-size="26">${sub}</tspan>`;}

/* Perspective projection of actual 3D coordinates. The field lines are disjoint
 * straight world-space segments parallel to +x, not hand-drawn decorative arcs.
 * Surface faces and short tube segments are sorted from back to front. */
function generator(L,compact=false){
 const g=P.geometry(L.x),s=sample(L),yaw=L.st.yaw,pitch=L.st.pitch;
 const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const scale=compact?1.2:1.06*(1-.4*Math.max(0,pitch-.29)),cx=compact?478:480,cy=compact?220:222;
 function project(v){
  const x=v[0]*co-v[2]*si,z=v[0]*si+v[2]*co,y=v[1]*cp-z*sp,d=v[1]*sp+z*cp;
  const f=1000/(1000-d);return [cx+scale*x*f,cy-scale*y*f,d];
 }
 const scene=[];
 function add(points,html){scene.push({z:points.reduce((z,v)=>z+project(v)[2],0)/points.length,html});}
 function poly(points,fill,stroke='var(--line)',width=1.5){add(points,`<polygon points="${points.map(v=>project(v).slice(0,2).map(n).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`);}
 function tube(a,b,w=7,color='var(--wire)',shine=true){
  const pu=project(a),pv=project(b);
  add([a,b],line(pu,pv,color,w)+(shine?line([pu[0]-1,pu[1]-1],[pv[0]-1,pv[1]-1],'var(--line)',w*.22):''));
 }
 function box(x1,x2,y1,y2,z1,z2,color){
  const v=[[x1,y1,z1],[x2,y1,z1],[x2,y2,z1],[x1,y2,z1],[x1,y1,z2],[x2,y1,z2],[x2,y2,z2],[x1,y2,z2]];
  [[0,1,2,3],[0,1,5,4],[0,3,7,4],[1,2,6,5],[3,2,6,7],[4,5,6,7]].forEach((f,i)=>poly(f.map(k=>v[k]),`color-mix(in srgb,${color} ${[14,22,18,16,7,12][i]}%,var(--paper))`,color,1.7));
 }
 function ring(z){
  for(let half=0;half<2;half++){
   const points=[];for(let k=0;k<=36;k++){const a=(k+36*half)*Math.PI/36;points.push([26*Math.cos(a),26*Math.sin(a),z]);}
   const d=points.map((v,i)=>(i?'L':'M')+project(v).slice(0,2).map(n).join(' ')).join('');
   add(points,`<path d="${d}" fill="none" stroke="var(--ink2)" stroke-width="8"/><path d="${d}" fill="none" stroke="var(--line)" stroke-width="3"/>`);
  }
 }
 if(!compact){
  box(-232,-164,-140,140,-124,124,'var(--inc)');
  box(164,232,-140,140,-124,124,'var(--dec)');
 }
 // One visible slice of the uniform field; the perspective images cannot cross.
 let field='';
 [-100,-34,34,100].forEach(y=>{const a=project([-158,y,-36]),b=project([158,y,-36]);
  field+=`<g class="field-line" data-y="${y}" data-z="-36">${line(a,b,'var(--dec)',2.5,'opacity=".5"')}${arrow(lerp(a,b,.77),lerp(a,b,.87),'var(--dec)',2.5,10)}</g>`;});
 // Neutral plane is a teaching overlay, not a magnetic field line.
 if(L.st.plane && !compact){const pts=[[0,-132,-106],[0,132,-106],[0,132,105],[0,-132,105]];
  poly(pts,'var(--dec-bg)','var(--dec)',1.2);
 }
 tube([0,0,-152],[0,0,compact?130:225],10,'var(--ink2)');
 tube(g.A,g.B);tube(g.B,g.C);tube(g.C,g.D);
 const gapA=times(g.u,18);gapA[2]=94;
 const gapD=times(g.u,-18);gapD[2]=94;
 tube(g.A,gapA);tube(g.D,gapD);
 if(compact){tube(gapA,gapD);}
 else{
  const ka=[g.u[0]*26,g.u[1]*26,155],ld=[-g.u[0]*26,-g.u[1]*26,205];
  tube(gapA,ka,4.5);tube(gapD,ld,4.5);
  ring(155);ring(205);
  box(-10,10,-43,-26,147,163,'var(--ink2)');
  box(-10,10,-43,-26,197,213,'var(--ink2)');
  const E=[-92,-158,155],F=[92,-158,205];
  tube([0,-43,155],[-92,-43,155],3.2);tube([-92,-43,155],E,3.2);tube(E,[-92,-158,270],3.2);
  tube([0,-43,205],[92,-43,205],3.2);tube([92,-43,205],F,3.2);tube(F,[92,-158,270],3.2);
  tube([-92,-158,270],[-40,-158,270],3.2);tube([40,-158,270],[92,-158,270],3.2);
  poly([[-40,-145,270],[40,-145,270],[40,-171,270],[-40,-171,270]],'var(--paper)','var(--wire)',3);
 }
 let out=field+scene.sort((a,b)=>a.z-b.z).map(f=>f.html).join('');
 // Pole labels are outside coil trajectories and field-line endpoints.
 const N=project([-202,-75,126]),S=project([202,-75,126]);
 if(!compact)out+=text(N[0],N[1]+12,'N','tN bd ac-label',40)+text(S[0],S[1]+12,'S','tS bd ac-label',40);
 out+=text(660,45,'B','tB ac-label',38);
 for(const name of ['A','B','C','D']){const v=project(g[name]),front=name==='A'||name==='D';
  const dx=v[0]<cx?-18:18,dy=front?34:-16;
  out+=text(v[0]+dx,v[1]+dy,name,'tx ac-label',36,dx<0?'end':'start');}
 // Positive conventional current B→A→external load→D→C→B.
 if(s.sign){
  let currents='';
  [[g.B,g.A],[g.D,g.C],[g.C,g.B]].forEach(([a,b])=>{
   const u=project(lerp(a,b,s.sign>0?.32:.68)),v=project(lerp(a,b,s.sign>0?.68:.32));
   currents+=arrow(u,v,'var(--inc)',4.5,13);
   if(FLOW){for(let k=0;k<3;k++){const t=((L.st.flowPhase||0)+k/3)%1,q=project(lerp(a,b,s.sign>0?t:1-t));
    currents+=`<circle class="ac-particle" cx="${n(q[0])}" cy="${n(q[1])}" r="4.5" fill="var(--inc)"/>`;}}

  });
  out+=`<g class="${compact?'':'ac-answer'} current-arrows">${currents}</g>`;
 }
 if(compact){
  // Velocity vectors satisfy v·B=0 at θ=90° and v∥B at θ=0°.
  const a=project(g.A),av=project(plus(g.A,times(g.velocityA,64)));
  const vl=Math.hypot(av[0]-a[0],av[1]-a[1]);
  out+=arrow(a,av,'var(--ink2)',3.5,11)+text(av[0]+24*(av[0]-a[0])/vl,av[1]+24*(av[1]-a[1])/vl+8,'v','tx ac-label',36);

 }else{
  // Leaders keep the closely spaced slip rings and brushes readable.
  const k=project([-26,0,155]),l=project([-26,0,205]);
  out+=line([142,404],k,'var(--ink2)',1.5)+line([142,404],l,'var(--ink2)',1.5)+text(115,420,'滑环','tx cj',36,'end');
  const e=project([0,-38,155]),f=project([0,-38,205]);
  out+=line([699,550],e,'var(--ink2)',1.5)+line([699,550],f,'var(--ink2)',1.5)+text(715,570,'电刷','tx cj',36,'start');
  const ep=project([-92,-158,270]),fp=project([92,-158,270]);
  out+=text(ep[0]-16,ep[1]+35,'E','tx ac-label',36)+text(fp[0]+16,fp[1]+35,'F','tx ac-label',36);
  const rp=project([0,-158,270]);out+=text(rp[0],rp[1]+46,'R','tx ac-label',36);
  if(s.sign){const a=project([s.sign>0?-27:27,-158,270]),b=project([s.sign>0?27:-27,-158,270]);
   out+=`<g class="ac-answer">${arrow([a[0],a[1]-36],[b[0],b[1]-36],'var(--inc)',4,12)}</g>`;}
 }
 out+=text(928,28,'拖动改变视角','ac-guide cj',24,'end');
 return out;
}

function scope(L){
 const kind=L.tab,fn=t=>P.wave(kind,t),x0=102,x1=876,y0=295,amp=150;
 let out='';
 for(let x=x0;x<=x1;x+=96.75)out+=line([x,80],[x,510],'var(--line)',1);
 for(let y=145;y<=445;y+=75)out+=line([x0,y],[x1,y],'var(--line)',1);
 out+=arrow([x0,520],[x0,60],'var(--ink2)',2.7,13)+arrow([x0,y0],[915,y0],'var(--ink2)',2.7,13);
 out+=text(x0-25,y0+41,'O','tx',36)+text(72,57,'u','tx',40)+text(920,y0+44,'t','tx',40);
 out+=text(65,y0-140,'＋','tg',36)+text(65,y0+160,'−','tg',36);
 const pts=[];for(let j=0;j<=360;j++)pts.push([x0+(x1-x0)*j/360,y0-amp*fn(j/360)]);
 out+=`<path class="ac-curve" d="${pts.map((p,i)=>(i?'L':'M')+p.map(n).join(' ')).join('')}"/>`;
 const t=L.x/100,x=x0+(x1-x0)*t,y=y0-amp*fn(t);
 out+=line([x,80],[x,510],'var(--ink2)',1.7,'stroke-dasharray="7 7"');
 out+=`<circle cx="${n(x)}" cy="${n(y)}" r="8" fill="var(--acc)"/>`;
 out+=text(490,584,kind==='battery'?'电池':'学生电源 · 交流挡','tx cj',36);
 return out;
}
function diode(cx,cy,positive,brightness,color){
 const a=positive?1:-1;
 let out=`<g transform="translate(${cx} ${cy})">`;
 out+=`<circle r="48" fill="color-mix(in srgb, ${color} ${Math.round(brightness*20)}%, var(--paper))" stroke="${color}" stroke-width="2"/>`;
 out+=`<g transform="scale(${a} 1)"><path d="M-19 -22L20 0L-19 22Z M21 -23V23" fill="${brightness>.02?color:'var(--paper)'}" stroke="${color}" stroke-width="4"/>`;
 out+=arrow([4,-36],[22,-54],color,2,8)+arrow([20,-29],[38,-47],color,2,8)+'</g>';
 if(brightness>.02){out+=`<circle r="52" fill="none" stroke="${color}" stroke-width="7" opacity="${n(brightness*.3)}"/>`;}
 return out+'</g>';
}
function leds(L){
 const a=L.x*Math.PI/180,lit=P.leds(L.x),s=sample(L);
 let out=`<path class="ac-wire" d="M190 340V180H780V340 M350 180V470H780V340 M190 340V540H780V470"/>`;
 // Two antiparallel branches with shared junctions at x=350 and x=780.
 out=`<path class="ac-wire" d="M188 300V150H350M350 150H780V500H188V300 M350 150V360H780"/>`;
 out+=`<circle cx="188" cy="325" r="74" fill="var(--paper)" stroke="var(--wire)" stroke-width="4"/>`;
 out+=text(188,341,'G','tx',48);
 // The crank indicates rotation of the generator, without adding a second scene.
 const end=[188+85*Math.cos(-a),325+85*Math.sin(-a)];
 out+=`<circle cx="${n(end[0])}" cy="${n(end[1])}" r="9" fill="var(--paper)" stroke="var(--ink2)" stroke-width="3"/>`;
 out+=diode(562,150,true,lit.red,'var(--inc)');out+=diode(562,360,false,lit.blue,'var(--dec)');
 [[350,150],[350,360],[780,150],[780,360]].forEach(p=>out+=`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="var(--wire)"/>`);
 if(s.sign){let ar='';const y=s.sign>0?150:360;ar+=arrow([s.sign>0?410:710,y],[s.sign>0?470:650,y],'var(--inc)',5,14);
  ar+=arrow([s.sign>0?380:290,500],[s.sign>0?290:380,500],'var(--inc)',5,14);
  if(FLOW){for(const [left,right,yy] of [[350,480,y],[644,780,y],[188,780,500]]){
   for(let k=0;k<3;k++){let t=((L.st.flowPhase||0)+k/3)%1;if((yy===500?s.sign>0:s.sign<0))t=1-t;
    ar+=`<circle class="ac-particle" cx="${n(left+(right-left)*t)}" cy="${yy}" r="4.5" fill="var(--inc)"/>`;
   }
  }}
  out+=`<g class="ac-answer">${ar}</g>`;}
 out+=text(190,615,'教学用发电机','tx cj',36);
 out+=text(565,615,Math.abs(s.sin)<1e-10?'两个二极管均不发光':s.sign>0?'红色二极管发光':'蓝色二极管发光',s.sign===0?'tx cj':s.sign<0?'tB cj':'tI cj',36);
 return out;
}
function waveform(L){
 const sv=L.st.plot;if(!sv)return;
 const symbol=L.tab==='u'?'u':L.tab==='i'?'i':'e',peak=L.tab==='u'?'U':L.tab==='i'?'I':'E';
 const x0=108,w=752,cy=132,amp=94,t=L.x/360,s=sample(L);
 let out=arrow([x0,253],[x0,8],'var(--ink2)',2.4,11)+arrow([x0,cy],[915,cy],'var(--ink2)',2.4,11);
 out+=text(130,30,symbol,'tx',40)+text(918,cy+42,'t','tx',36)+text(83,cy+40,'O','tx',36);
 if(L.tags){
  const points=[];for(let k=0;k<=240;k++)points.push([x0+w*k/240,cy-amp*Math.sin(2*Math.PI*k/240)]);
  out+=`<path class="ac-curve" d="${points.map((p,i)=>(i?'L':'M')+p.map(n).join(' ')).join('')}"/>`;
  out+=line([x0,cy-amp],[x0+w/4,cy-amp],'var(--line)',1.5,'stroke-dasharray="5 5"');
  out+=text(88,cy-amp+10,captionFormula(peak),'tx',36,'end');
  out+=text(88,cy+amp+10,'−'+captionFormula(peak),'tx',36,'end');
  out+=line([x0+w*t,cy],[x0+w*t,cy-amp*s.sin],'var(--ink2)',1.5,'stroke-dasharray="5 5"');
  out+=`<circle cx="${n(x0+w*t)}" cy="${n(cy-amp*s.sin)}" r="7" fill="var(--acc)"/>`;
 }
 sv.innerHTML=out;
}
const angle={name:'转过',sep:' ',unit:'°',min:0,max:360,step:1,big:5,def:0,dec:0,time:true,rate:45};
const reset={k:'reset',label:'复位',act:true};
function resetLab(L){
 panels.stop(L);L.st.flowPhase=0;L.st.yaw=.44;L.st.pitch=.29;
 panels.setX(L,L.c.x.def);if(L.c.tabs)panels.setTab(L,L.c.tabs[0][0]);
}
function initial(L){L.st.yaw=.44;L.st.pitch=.29;L.st.lessonStep=0;L.svg.setAttribute('role','img');}
function init3D(L){initial(L);L.svg.classList.add('ac-scene');}
function stateReadout(L){
 const s=sample(L);
 if(L.st.readout)L.st.readout.innerHTML=`<span class="ac-answer"><i>AB</i> 边：${s.ab}　　外电路：${s.external}</span>`;
 if(L.st.state){
  const phi=s.neutral?'最大':s.maximum?'零':Math.abs(s.cos).toFixed(2)+' <i>BS</i>';
  const emf=s.neutral?'零':s.maximum?'最大':'介于零和最大值之间';
  L.st.state.innerHTML=`<div>磁通量的大小<span class="value ac-answer">${phi}</span></div><div>感应电动势的大小<span class="value ac-answer">${emf}</span></div>`;
 }
}
const definitions={
 scope:{h:650,x:{name:'观察进度',sep:' ',unit:'%',min:0,max:100,step:1,big:1,def:0,dec:0,time:true,rate:12.5},
  tabs:[['battery','电池'],['ac','交流挡']],btns:[reset],init:initial,act:resetLab,svg:scope},
 leds:{h:650,x:{...angle},btns:[reset],tag:'电流方向',init:initial,act:resetLab,svg:leds},
 generator:{h:590,x:{...angle,def:45},btns:[reset],tag:'电流方向',init:init3D,act:resetLab,
  svg:L=>{stateReadout(L);return generator(L);}},
 neutral:{h:590,x:{...angle},tabs:[['a','甲 0°'],['b','乙 90°'],['c','丙 180°'],['d','丁 270°']],
  btns:[reset],tag:'揭晓',init:init3D,act:resetLab,svg:L=>{stateReadout(L);return generator(L);}},
 sinusoid:{h:460,x:{...angle,name:'<i>θ</i>',sep:' = ',def:45},tabs:[['e','电动势'],['u','电压'],['i','电流']],
  btns:[reset],tag:'显示图像',init:init3D,act:resetLab,svg:L=>{waveform(L);return generator(L,true);}}
};
const panels=Courseware.createLabPanel({definitions,helpers:api});
const extension=Courseware.createACExtension(api);
return {mount(slide){
 const extra=extension.mount(slide);if(extra)return extra;
 const host=$('.labhost',slide);if(!host)return [];
 const key=host.dataset.lab,L=panels.mount(host,key),activity=panels.activity(L);
 L.range.setAttribute('aria-label',key==='scope'?'观察进度':'线圈转过的角度');
 L.range.setAttribute('data-course-keyboard','local');
 $$('.sbtn',L.root).forEach(b=>b.setAttribute('aria-label',+b.dataset.d<0?'减小':'增大'));
 L.svg.setAttribute('aria-label',key==='scope'?'电压随时间变化的波形':key==='leds'?'发电机连接反向并联的两个发光二极管':'可拖动视角的交流发电机立体模型');
 if(key==='generator'){
  L.st.readout=document.createElement('div');L.st.readout.className='ac-readout';L.root.append(L.st.readout);
 }
 if(key==='neutral'){
  L.st.state=document.createElement('div');L.st.state.className='ac-state';L.root.append(L.st.state);
  $$('.tb',L.root).forEach((b,i)=>b.addEventListener('click',()=>{panels.stop(L);panels.setX(L,i*90);}));
 }
 if(key==='sinusoid'){
  L.st.plot=document.createElementNS('http://www.w3.org/2000/svg','svg');L.st.plot.setAttribute('viewBox','0 0 960 280');
  L.st.plot.setAttribute('class','ac-plot');L.st.plot.setAttribute('role','img');L.st.plot.setAttribute('aria-label','正弦式交变电流波形');L.root.append(L.st.plot);
  $('.bTags',L.root).addEventListener('click',()=>panels.update(L,'tags'));
 }
 let drag=null;
 if(['generator','neutral','sinusoid'].includes(key)){
  L.svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,yaw:L.st.yaw,pitch:L.st.pitch};L.svg.setPointerCapture(e.pointerId);});
  L.svg.addEventListener('pointermove',e=>{if(!drag)return;const factor=960/L.svg.getBoundingClientRect().width;
   L.st.yaw=Math.max(.16,Math.min(.7,drag.yaw+(e.clientX-drag.x)*factor*.003));
   L.st.pitch=Math.max(.16,Math.min(.47,drag.pitch+(e.clientY-drag.y)*factor*.003));panels.update(L,'view');});
  L.svg.addEventListener('pointerup',()=>{drag=null;});L.svg.addEventListener('pointercancel',()=>{drag=null;});
 }
 const update=panels.update;
 function markState(){
  const s=sample(L);host.dataset.angle=String(n(L.x));host.dataset.emf=String(s.e);host.dataset.currentSign=String(s.sign);
  if(key==='neutral')$$('.tb',L.root).forEach((b,i)=>b.classList.toggle('on',Math.abs(L.x-i*90)<.01));
 }
 L.range.addEventListener('input',markState);$$('button',L.root).forEach(b=>b.addEventListener('click',markState));
 const tick=activity.tick;activity.tick=dt=>{
  L.st.flowPhase=((L.st.flowPhase||0)+dt*Math.abs(sample(L).sin)*.65)%1;
  const sweeping=L.sweep;tick(dt);
  if(FLOW&&!sweeping&&['leds','generator','neutral','sinusoid'].includes(key))panels.update(L,'flow');
  markState();
 };
 activity.onStep=({step})=>{
  const previousStep=L.st.lessonStep;L.st.lessonStep=step;
  if(key==='scope'&&previousStep!==step)panels.setTab(L,step>=2?'ac':'battery');
  if(key==='generator'||key==='leds')panels.setTags(L,step>=(key==='generator'?2:1));
  if(key==='neutral'){L.st.plane=step>=1;panels.setTags(L,step>=1);}
  if(key==='sinusoid'){
   panels.setTags(L,step>=2);
   $$('.tb',L.root).forEach(b=>{b.hidden=b.dataset.tab!=='e'&&step<3;});
   if(step<3&&L.tab!=='e')panels.setTab(L,'e');
  }
  update(L,'step');markState();
 };
 panels.update(L,'ready');markState();
 return [activity];
}};
};
