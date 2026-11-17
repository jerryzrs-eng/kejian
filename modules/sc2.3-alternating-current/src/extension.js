/* 第6—36页：教材模型、课堂实验与应用。公共面板只提供控件。 */
Courseware.createACExtension=function(api){
'use strict';
const {$,$$}=api, M=Courseware.acApplications;
const fmt=(v,d=2)=>Number(v.toFixed(d)).toLocaleString('en-US').replace(/,/g,' ');
const T=(x,y,s,cl='tx',size=36)=>`<text x="${x}" y="${y}" class="${cl}" font-size="${size}" text-anchor="middle">${s}</text>`;
const sub=(s,n)=>`<tspan font-style="italic">${s}</tspan><tspan baseline-shift="sub" font-size="27">${n}</tspan>`;
const path=(d,c='var(--wire)',w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rect=(x,y,w,h,fill='var(--card)',stroke='var(--line)')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
function arrow(x,y,dx,dy,color='var(--ink2)'){
 const len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,bx=x+dx-ux*13,by=y+dy-uy*13;
 return path(`M${x} ${y}L${bx} ${by}`,color)+`<path d="M${x+dx} ${y+dy}L${bx-uy*6} ${by+ux*6}L${bx+uy*6} ${by-ux*6}Z" fill="${color}"/>`;
}
const answer=s=>'<g class="ac-answer">'+s+'</g>';
const result=(a,b='')=>answer(T(480,615,a,'tA',40)+(b?T(480,687,b):''));
function chart(o){
 const {fn,xmax=1,ymax=1,xlabel='t',ylabel='i',ticks=[],yticks=[],cur=null}=o;
 const X=t=>105+750*t/xmax,Y=v=>295-155*v/ymax;
 const axis=s=>s.replace(/^([a-z])/,c=>'<tspan font-style="italic">'+c+'</tspan>');
 let s=arrow(105,488,0,-408)+arrow(105,295,790,0)+T(73,77,axis(ylabel))+T(920,336,axis(xlabel))+T(135,333,'O');
 for(const [v,l] of ticks)s+=path(`M${X(v)} 295v9`,'var(--ink2)',2)+T(X(v),500,l);
 for(const [v,l] of yticks)s+=path(`M105 ${Y(v)}H855`,'var(--line)',1)+T(60,Y(v)+12,l);
 let pts=[];for(let i=0;i<=500;i++){let t=xmax*i/500;pts.push([X(t),Y(fn(t))]);}
 s+=path(pts.map((p,i)=>(i?'L':'M')+p.join(' ')).join(''),'var(--acc)',4);
 if(cur!=null){s+=path(`M${X(cur)} 105V470`,'var(--ink2)',1.5)+`<circle cx="${X(cur)}" cy="${Y(fn(cur))}" r="8" fill="var(--acc)"/>`;}
 return s;
}
function bars(a,b,max=1,labels=['交流','等效直流']){
 return T(230,556,labels[0])+T(690,556,labels[1])+rect(80,580,300,26)+rect(540,580,300,26)+
 rect(80,580,Math.max(1,300*a/max),26,'var(--acc-bg)','var(--acc)')+rect(540,580,Math.max(1,300*b/max),26,'var(--acc-bg)','var(--acc)')+
 T(230,658,fmt(a)+' J')+T(690,658,fmt(b)+' J');
}
function transformer(L,mode){
 const phase=L.x*Math.PI/180,dc=L.tab==='dc',pulse=dc?1:Math.cos(phase);
 let n1=600,n2=600,U1=6;
 if(mode==='experiment-secondary'||mode==='ideal')n2=L.x;
 if(mode==='experiment-primary')n1=L.x;
 if(mode==='turns'){n1=1600;n2=400;U1=220;}
 if(mode==='current'){n1=300;n2=600;U1=30;}
 const sol=M.transformer(U1,n1,n2,mode==='current'?L.x:60);
 L.st.solution=sol;L.root.dataset.u2=sol.U2;L.root.dataset.i1=sol.I1;
 let s=T(320,65,'原线圈','tx cj',40)+T(650,65,'副线圈','tx cj',40);
 s+=`<path d="M330 120H655V390H330Z M380 170V340H605V170Z" fill="var(--card)" fill-rule="evenodd" stroke="var(--ink2)" stroke-width="3"/>`;
 s+=path('M330 120l18 -18h325v270l-18 18 M655 120l18 -18 M673 102v270','var(--line)',5);
 if(mode==='transformer'||mode==='wireless'){
  if(Math.abs(pulse)>.03){for(let q=0;q<2;q++){
   const inset=q*10; s+=`<path d="M${348+inset} ${139+inset}H${637-inset}V${372-inset}H${348+inset}Z" fill="none" stroke="var(--dec)" stroke-width="2.5" opacity="${.3+.6*Math.abs(pulse)}"/>`;
   s+=arrow(pulse>0?470:535,139+inset,pulse>0?65:-65,0,'var(--dec)');
  }}
 }
 for(const [cx,count,side,radius] of [[355,Math.round(Math.min(12,Math.max(2,n1/100))),-1,38],[630,Math.round(Math.min(12,Math.max(2,n2/100))),1,39]]){
  // One continuous helical wire: both ends meet the external leads exactly.
  const points=[];for(let j=0;j<=count*48;j++){const t=j/(count*48),a=2*Math.PI*count*t;points.push([cx+side*radius*Math.cos(a),180+152*t+2*Math.sin(a)]);}
  s+=path(points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(''),'var(--wire)',4);
 }
 s+=path('M317 180H143V224 M143 296V332H317 M669 180H818V230 M818 288V332H669');
 s+=`<circle cx="143" cy="260" r="36" fill="var(--paper)" stroke="var(--wire)" stroke-width="3"/>`+T(143,271,dc?'=':'∼', 'tx',40);
 s+=rect(800,230,36,58,'var(--paper)','var(--wire)');
 if(!['transformer','wireless'].includes(mode)){
  s+=T(320,448,sub('n','1')+' = '+(mode==='turns'&&!L.tags?'?':n1))+T(670,448,sub('n','2')+' = '+n2);
  if(mode.startsWith('experiment')){
   s+=T(250,506,sub('U','1')+' = 6 V')+T(690,506,sub('U','2')+' = '+fmt(sol.U2)+' V');
   const records=L.st.records||[];
   s+=path('M80 540H880','var(--ink2)',2)+T(240,580,sub('n','1'))+T(480,580,sub('n','2'))+T(720,580,sub('U','2')+' / V');
   records.slice(-3).forEach((r,i)=>{s+=T(240,638+i*52,r.n1)+T(480,638+i*52,r.n2)+T(720,638+i*52,fmt(r.U2));});
  }else if(mode==='current')s+=T(250,515,sub('U','1')+' = 30 V')+T(690,515,sub('U','2')+' = 60 V')+result(sub('I','1')+' = '+fmt(sol.I1)+' A　　'+sub('I','2')+' = '+fmt(sol.I2)+' A',sub('P','1')+' = '+sub('P','2')+' = '+fmt(sol.P)+' W');
  else s+=result(sub('U','1')+' = '+U1+' V　　'+sub('U','2')+' = '+fmt(sol.U2)+' V',mode==='turns'?sub('n','1')+' = 1 600 匝':n2>n1?'升压':n2<n1?'降压':'电压不变');
 }else s+=result(dc?'恒定直流：磁通量不再变化':'变化磁通量同时穿过两个线圈',dc?'副线圈没有持续的感应电动势':'电能通过电磁感应传递');
 return s;
}
function circuit(L,kind){
 const dc=L.tab==='dc',bypass=L.tab==='bypass';
 const amplitude=bypass?1:dc?(kind==='capacitor'?0:1):kind==='inductor'?1/Math.sqrt(1+Math.pow(L.x/25,2)):1/Math.sqrt(1+Math.pow(35/L.x,2));
 let s=path('M180 260V155H420 M580 155H785V475H180V330');
 s+=`<circle cx="180" cy="295" r="35" fill="var(--paper)" stroke="var(--wire)" stroke-width="3"/>`+T(180,308,dc?'=':'∼', 'tx',40);
 s+=`<circle cx="785" cy="310" r="48" fill="var(--acc)" fill-opacity="${.04+.65*amplitude*amplitude}" stroke="var(--wire)" stroke-width="3"/>`+path('M752 277l66 66 M818 277l-66 66');
 if(kind==='inductor'){
  let d='M420 155';for(let k=0;k<5;k++)d+='c0 -48 32 -48 32 0';s+=path(d)+T(500,96,'L');
 }else if(bypass)s+=path('M420 155H580');
 else s+=path('M420 155H480 M480 108V202 M520 108V202 M520 155H580')+T(500,88,'C');
 s+=T(480,570,dc?'直流稳定后':bypass?'移去电容器':'交流有效值与直流电压相同','tx cj',36);
 s+=result(dc?(kind==='inductor'?'灯泡持续发光':'灯泡熄灭'):bypass?'移去电容器，灯泡变亮':kind==='inductor'?'频率增大 → 灯泡变暗':'频率增大 → 灯泡变亮');
 return s;
}
function loadDiagram(L){
 const r=L.x,i=24/(r+2),i0=24/102,u=i*r,u0=i0*100;
 let s=path('M155 175H360 M410 175H810V445H155V175');
 s+=rect(360,150,50,50,'var(--paper)','var(--wire)')+T(385,116,sub('R','0'));
 s+=rect(790,240,40,120,'var(--paper)','var(--wire)')+arrow(864,222,-104,160)+T(875,315,'R');
 s+=rect(95,230,120,120)+T(155,301,'∼', 'tx',60)+T(480,510,'相对初始负载的读数','tx cj');
 s+=result('副线圈电流：'+fmt(i/i0)+' 倍','用户端电压：'+fmt(u/u0,3)+' 倍');
 s+=path(`M155 445H${155+650*(100-r)/80}`,'var(--acc)',7);
 L.root.dataset.loadCurrent=i;L.root.dataset.userVoltage=u;return s;
}
function designDiagram(){
 let s=path('M90 235H210 M90 435H210 M90 235V295 M90 375V435 M280 235H420 M540 235H680 M280 435H680 M750 235H875V295 M750 435H875V375');
 for(const [x,d] of [[210,1],[280,-1],[680,1],[750,-1]]){
  let dpath=`M${x} 235`;for(let j=0;j<5;j++)dpath+=`c${d*32} 0 ${d*32} 40 0 40`;s+=path(dpath,'var(--wire)',4);
 }
 for(const x of [245,715])s+=path(`M${x-4} 218V452 M${x+4} 218V452`,'var(--ink2)',3);
 s+=`<circle cx="90" cy="335" r="40" fill="var(--paper)" stroke="var(--wire)" stroke-width="3"/>`+T(90,349,'∼','tx',48);
 s+=rect(855,295,40,80,'var(--paper)','var(--wire)')+rect(420,213,120,44,'var(--paper)','var(--wire)');
 return s+T(120,130,'250 V')+T(840,130,'220 V')+T(350,185,sub('U','2'))+T(620,185,sub('U','3'))+T(480,185,'8 Ω')+T(245,510,'升压','tx cj')+T(715,510,'降压','tx cj');
}
function chain(labels,active=99){
 let s='';labels.forEach((label,i)=>{let y=45+i*130;
  s+=rect(180,y,600,90,i<=active?'var(--acc-bg)':'var(--card)',i<=active?'var(--acc)':'var(--line)')+T(480,y+58,label,'tx cj',38);
  if(i<labels.length-1)s+=arrow(480,y+94,0,31);
 });return s;
}
function powerLine(L,key){
 const design=key.startsWith('design'),drop=key==='drop',high=key==='high-voltage';
 let s=path('M100 240H305 M425 240H845V455H100V240');
 s+=rect(55,288,90,120)+T(100,365,'∼','tx',60)+rect(305,218,120,44,'var(--paper)','var(--wire)')+T(365,184,'r');
 s+=rect(810,290,70,120)+T(845,365,'R');
 s+=T(180,535,'电源','tx cj')+T(780,535,'用户','tx cj');
 if(design){
  s=designDiagram();
  if(key==='design-values')s+=result('线路电流 25 A，线路压降 200 V','4 000 V → 3 800 V');
  else if(key==='design-ratios')s+=result('升压：1 ∶ 16','降压：190 ∶ 11');
  else s+=T(480,590,'100 kW → 损耗 5 kW → 95 kW')+answer(T(480,680,'两台变压器之间是高压输电线路'));
 }else if(drop){
  const U=L.tab==='low'?1100:11000,d=M.line(200000,U,.05);s+=T(480,110,'输电电压 '+fmt(U,0)+' V');
  s+=result('线路电流 '+fmt(d.I)+' A','线路压降 '+fmt(d.drop)+' V');L.root.dataset.drop=d.drop;
 }else if(high){
  const U=L.tab==='low'?110:110000,I=4800000/U;
  s+=T(480,110,'输送功率 4 800 kW');s+=result('输电电流 '+fmt(I)+' A',L.tab==='low'?'输电电压 110 V':'输电电压 110 kV');L.root.dataset.current=I;
 }else if(key==='voltage-error'){
  s+=arrow(305,130,120,0,'var(--acc)')+T(365,90,'ΔU','tA')+T(100,200,'U');s+=result('线路压降 ΔU = Ir','输电电压与线路压降不能混用');
 }else if(key==='loss-compare'){
  const ratio=L.tab==='half-r'?.5:L.tab==='half-i'?.25:1;
  s+=rect(210,587,540,32)+rect(210,587,540*ratio,32,'var(--acc-bg)','var(--acc)');s+=result('损耗为原来的 '+(ratio===1?'1':ratio===.5?'50%':'25%')); // reposition value below the bar
  s=s.replace('y="615"','y="688"');L.root.dataset.ratio=ratio;
 }else{
  const loss=L.x*L.x*.1;s+=T(480,112,'线路总电阻 0.10 Ω');s+=result('线路损失功率 '+fmt(loss,0)+' W');
  s+=rect(260,665,440,25)+rect(260,665,440*loss/1000,25,'var(--acc-bg)','var(--acc)');L.root.dataset.loss=loss;
 }
 return s;
}
function machine(L){
 const t=L.x*Math.PI/180,rotor=L.tab==='field',a=rotor?0:t,m=rotor?t:0;
 // Both rotate about z. The coil contains that axis, so its normal rotates
 // relative to the transverse magnetic field (unlike a disk in the xy plane).
 const turn=(p,q)=>[p[0]*Math.cos(q)-p[1]*Math.sin(q),p[0]*Math.sin(q)+p[1]*Math.cos(q),p[2]];
 const project=([x,y,z])=>({p:[480+.91*x-.48*z,315-.84*y+.28*x+.48*z],depth:.4*x+.78*y+.45*z});
 const shapes=[];
 function wire(points,w=9,color='var(--wire)'){
  const ps=points.map(project);shapes.push({depth:ps.reduce((v,p)=>v+p.depth,0)/ps.length,html:path(ps.map((p,i)=>(i?'L':'M')+p.p.join(' ')).join(''),color,w)});
 }
 const corners=[[-185,0,-160],[185,0,-160],[185,0,160],[-185,0,160]].map(p=>turn(p,a));
 for(let j=0;j<4;j++)wire([corners[j],corners[(j+1)%4]]);
 wire([[0,0,-240],[0,0,240]],12,'var(--ink2)');
 for(const sign of [-1,1]){
  const v=[[0,-42,-35],[sign*140,-42,-35],[sign*140,42,-35],[0,42,-35],[0,-42,35],[sign*140,-42,35],[sign*140,42,35],[0,42,35]].map(p=>project(turn(p,m)));
  const color=sign<0?'var(--inc)':'var(--dec)',fill=sign<0?'var(--inc-bg)':'var(--dec-bg)';
  for(const ids of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[1,5,6,2]]){
   const points=ids.map(i=>v[i]);shapes.push({depth:points.reduce((n,p)=>n+p.depth,0)/4,html:`<polygon points="${points.map(p=>p.p.join(',')).join(' ')}" fill="var(--paper)" stroke="${color}" stroke-width="3"/><polygon points="${points.map(p=>p.p.join(',')).join(' ')}" fill="${fill}"/>`});
  }
 }
 let s=shapes.sort((a,b)=>a.depth-b.depth).map(s=>s.html).join('');
 // Pole labels follow their bodies and stay separated throughout a revolution.
 for(const sign of [-1,1]){const p=project(turn([sign*106,0,0],m)).p;s+=T(p[0],p[1]+12,sign<0?'N':'S',sign<0?'tN ac-label':'tS ac-label',40);}
 return T(480,80,rotor?'磁极转动，电枢不动':'电枢转动，磁极不动','tx cj',40)+s+result('转动部分：转子　　不动部分：定子','机械能 → 电能');
}
function render(L){
 const k=L.key,x=L.x;
 if(['transformer','experiment-secondary','experiment-primary','ideal','current','turns'].includes(k))return transformer(L,k);
 if(['inductor','capacitor'].includes(k))return circuit(L,k);
 if(k==='load')return loadDiagram(L);
 if(['loss','loss-compare','high-voltage','drop','voltage-error','design','design-values','design-ratios'].includes(k))return powerLine(L,k);
 if(k==='machines')return machine(L);
 if(k==='wireless'){
  let s='';for(const y of [225,430])for(let i=0;i<4;i++)s+=`<ellipse cx="480" cy="${y}" rx="${165-i*18}" ry="${42-i*4}" fill="none" stroke="var(--wire)" stroke-width="4"/>`;
  // A single closed magnetic flux loop, never crossed by another field line.
  s+=path('M480 495V165C480 80 760 80 760 310V420C760 575 480 575 480 495','var(--dec)',3);
  s+=arrow(480,340,0,-80,'var(--dec)');s+=T(190,235,'接收线圈','tx cj')+T(190,440,'发射线圈','tx cj');return s+result('电能 → 磁场的能量 → 电能');
 }
 if(k==='grid')return chain(['发电站　约 10 kV','升压站　几百千伏','一次变电站　约 100 kV','二次变电站　约 10 kV','工厂；低压变电站 → 用户'],Math.min(4,L.st.step*2))+answer(T(480,740,'低压供电：220 V、380 V','tx cj'));
 if(k==='dc-transmission')return chain(['发电厂：交流','整流：交流 → 直流','高压直流输电','逆变：直流 → 交流','向用户供电'],Math.min(4,L.st.step*2));
 let s='';
 if(k==='forms'){
  const fn=L.tab==='triangle'?t=>2/Math.PI*Math.asin(Math.sin(2*Math.PI*t)):L.tab==='square'?t=>Math.sin(2*Math.PI*t)>=0?1:-1:t=>Math.sin(2*Math.PI*t);
  s=chart({fn,xmax:2,ymax:1.2,cur:x/100*2});return s+T(480,640,{sine:'正弦式电流',triangle:'三角形脉冲',square:'矩形脉冲'}[L.tab],'tx cj',40);
 }
 if(k==='heat'){
  s=chart({fn:M.stepCurrent,ymax:2.6,xmax:1,cur:x,ticks:[[.2,'0.2'],[.5,'0.5'],[.8,'0.8'],[1,'1.0']],yticks:[[2,'2'],[1,'1'],[-1,'−1'],[-2,'−2']],xlabel:'t/s',ylabel:'i/A'});
  return s+bars(M.stepHeat(x),2.8*x,2.8);
 }
 if(k==='effective'){
  s=chart({fn:t=>2*Math.sin(2*Math.PI*t),ymax:2.5,cur:x,yticks:[[2,'2'],[-2,'−2']],ticks:[[.5,'0.5'],[1,'1.0']],xlabel:'t/s',ylabel:'i/A'});
  return s+bars(M.sineHeat(x,2,1),2*x,2);
 }
 if(k==='period'){
  s=chart({fn:t=>Math.sin(2*Math.PI*x*t),xmax:2,ymax:1.2,ticks:[[.5,'0.5'],[1,'1.0'],[1.5,'1.5'],[2,'2.0']],xlabel:'t/s'});
  return s+result('T = '+fmt(1/x,3)+' s','f = '+fmt(x)+' Hz');
 }
 if(k==='period-ex'||k==='household'||k==='rating'||k==='formula'){
  const peak=k==='rating'?9*Math.sqrt(2):k==='household'?220*Math.sqrt(2):k==='formula'?L.p.U*Math.sqrt(2):1;
  const f=k==='formula'?L.p.f:50,max=.04,t=k==='formula'?x/100*.04:x;
  s=chart({fn:t=>peak*Math.sin(2*Math.PI*f*t),xmax:max,ymax:peak*1.2,cur:t,ticks:[[.01,'0.01'],[.02,'0.02'],[.03,'0.03'],[.04,'0.04']],xlabel:'t/s',ylabel:k==='period-ex'?'u':'u/V'});
  if(k==='rating'){const y=295-155*10/(peak*1.2);s+=path(`M105 ${y}H855`,'var(--ink2)',2)+T(730,y-22,'耐压 10 V','tx cj');}
  if(k==='period-ex')return s+result('T = 0.02 s，f = 50 Hz');
  if(k==='formula')return s+result('有效值 '+L.p.U+' V，峰值 '+fmt(peak)+' V','周期 '+fmt(1/f,3)+' s，频率 '+f+' Hz');
  return s+result('峰值 '+fmt(peak,1)+' V',k==='household'?'电压表读数：220 V':'12.7 V > 10 V');
 }
 if(k==='wave-ex')return chart({fn:t=>10*Math.cos(10*Math.PI*t),xmax:.25,ymax:12,cur:x,ticks:[[.05,'0.05'],[.1,'0.10'],[.15,'0.15'],[.2,'0.20'],[.25,'0.25']],yticks:[[10,'10'],[-10,'−10']],xlabel:'t/s',ylabel:'i/A'})+result('周期 0.20 s，频率 5 Hz','峰值 10 A，有效值 7.07 A');
 if(k==='peak')return chart({fn:t=>.02*Math.PI*Math.sin(100*Math.PI*t),xmax:.02,ymax:.075,cur:x/360*.02,ticks:[[.01,'0.01'],[.02,'0.02']],xlabel:'t/s',ylabel:'e/V'})+result('角速度 100π rad/s','峰值约 0.063 V');
 return '';
}
const keys=['forms','machines','peak','period','period-ex','heat','effective','household','rating','formula','wave-ex','inductor','capacitor','transformer','experiment-secondary','experiment-primary','ideal','current','turns','load','wireless','loss','loss-compare','high-voltage','drop','voltage-error','grid','dc-transmission','design','design-values','design-ratios'];
const definitions={};
const time=(name,max,step,rate,unit='',def=0)=>({name,unit,min:0,max,step,big:1,def,dec:step<.01?3:step<1?2:0,time:true,rate});
const parameter=(name,min,max,step,def,unit='')=>({name,min,max,step,big:1,def,unit,dec:step<1?2:0});
for(const k of keys)definitions[k]={h:750,svg:render,tag:'揭晓',btns:[{k:'reset',label:'复位',act:true}],act:(L,key)=>{
 if(key==='record'){
  const s=L.st.solution;L.st.records.push({n1:s.n1,n2:s.n2,U2:s.U2});L.st.records=L.st.records.slice(-3);panels.update(L,'record');return;
 }
 panels.stop(L);L.st.records=[];if(L.c.p)$('.pReset',L.root).click();if(L.c.x)panels.setX(L,L.c.x.def);if(L.c.tabs)panels.setTab(L,L.c.tabs[0][0]);panels.update(L,'reset');
 },init:L=>{L.st.records=[];L.st.step=0;}};
function configure(k,o){Object.assign(definitions[k],o);}
configure('forms',{x:time('观察进度',100,1,15,'%'),tabs:[['sine','正弦'],['triangle','三角'],['square','矩形']],tag:null});
configure('machines',{x:time('转过',360,1,35,'°'),tabs:[['armature','转动电枢'],['field','转动磁极']]});
configure('peak',{x:time('转过',360,1,40,'°')});
configure('period',{x:parameter('<i>f</i>',1,5,.5,2,'Hz')});
for(const k of ['period-ex','household','rating'])configure(k,{x:time('<i>t</i>',.04,.0005,.004,'s')});
configure('heat',{x:time('<i>t</i>',1,.01,.1,'s'),tag:null});
configure('effective',{x:time('<i>t</i>',1,.01,.1,'s'),tag:null});
configure('formula',{x:time('观察进度',100,1,10,'%'),p:{U:220,f:50},defs:[['U','<i>U</i>','V',20,240,20],['f','<i>f</i>','Hz',25,100,5]]});
configure('wave-ex',{x:time('<i>t</i>',.25,.005,.025,'s')});
for(const k of ['inductor','capacitor'])configure(k,{x:parameter('<i>f</i>',10,100,5,50,'Hz'),tabs:[['dc','直流'],['ac','交流'],...(k==='capacitor'?[['bypass','移去电容']]:[])]});
configure('transformer',{x:time('相位',360,1,45,'°'),tabs:[['ac','交流'],['dc','恒定直流']]});
for(const k of ['experiment-secondary','experiment-primary','ideal']){
 configure(k,{x:k==='experiment-primary'?parameter(sub('n','1'),400,1200,100,600,'匝'):parameter(sub('n','2'),200,1000,100,600,'匝'),noSweep:true});
 // HTML labels use actual subscript elements, not SVG tspans.
 definitions[k].x.name=k==='experiment-primary'?'<i>n</i><sub>1</sub>':'<i>n</i><sub>2</sub>';
 if(k.startsWith('experiment')){definitions[k].tag=null;definitions[k].btns.unshift({k:'record',label:'记录',act:true});}
}
configure('current',{x:parameter('<i>R</i>',20,100,5,60,'Ω')});
configure('load',{x:parameter('<i>R</i>',20,100,5,100,'Ω')});
configure('wireless',{btns:[]});
configure('loss',{x:parameter('<i>I</i>',10,100,5,50,'A')});
configure('loss-compare',{tabs:[['base','原来'],['half-r','电阻减半'],['half-i','电流减半']]});
configure('high-voltage',{tabs:[['low','110 V'],['high','110 kV']]});
configure('drop',{tabs:[['low','1 100 V'],['high','11 kV']]});
for(const k of ['grid','dc-transmission','design','design-values','design-ratios','voltage-error','turns'])configure(k,{btns:[]});
const panels=Courseware.createLabPanel({definitions,helpers:api});
return {mount(slide){
 const host=$('.extension-host',slide);if(!host)return null;
 const L=panels.mount(host,host.dataset.lab),a=panels.activity(L);
 L.svg.setAttribute('role','img');L.svg.setAttribute('aria-label',slide.dataset.title);
 if(L.range){L.range.setAttribute('aria-label',L.c.x.name.replace(/<[^>]+>/g,''));L.range.setAttribute('data-course-keyboard','local');}
 const tag=$('.bTags',L.root);if(tag)tag.addEventListener('click',()=>panels.update(L,'tag'));
 a.onStep=({step,editing})=>{L.st.step=editing?5:step;panels.setTags(L,step>0||editing);panels.update(L,'step');};
 return [a];
}};
};
