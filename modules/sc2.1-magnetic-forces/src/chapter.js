/* Chapter-owned SVG experiments. No global IDs: copied pages mount independently. */
Courseware.chapters['sc2.1-magnetic-forces'] = function(api){
'use strict';
const panels=Courseware.magneticInquiry(api);
const M=Courseware.magnetic, ink='var(--ink)',blue='var(--accent)',red='var(--current)',muted='var(--ink2)';
const fmt=(n,d=2)=>Number(n).toFixed(d);
const txt=(x,y,s,cls='',anchor='start')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}" style="paint-order:stroke;stroke:var(--card);stroke-width:7px;stroke-linejoin:round">${s}</text>`;
const path=(d,color=ink,width=3,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`;
const line=(x,y,x2,y2,color=ink,width=3,extra='')=>path(`M${x} ${y}L${x2} ${y2}`,color,width,extra);
const arrow=(x,y,x2,y2,color=ink,width=4)=>{const a=Math.atan2(y2-y,x2-x),len=Math.hypot(x2-x,y2-y),h=Math.min(17,len*.35),bx=x2-h*Math.cos(a),by=y2-h*Math.sin(a),w=h*.48;return line(x,y,bx,by,color,width)+`<path d="M${x2} ${y2}L${bx-w*Math.sin(a)} ${by+w*Math.cos(a)}L${bx+w*Math.sin(a)} ${by-w*Math.cos(a)}Z" fill="${color}"/>`;};
const circle=(x,y,r,fill=ink,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`;
const cross=(x,y,sign=1,size=8)=>`<g stroke="${blue}" stroke-width="2.5">${sign>0?`<path d="M${x-size} ${y-size}l${2*size} ${2*size}m0 ${-2*size}l${-2*size} ${2*size}"/>`:`<circle cx="${x}" cy="${y}" r="${size}" fill="none"/><circle cx="${x}" cy="${y}" r="2.5" fill="${blue}"/>`}</g>`;
function field(sign=1,x0=75,x1=840,y0=105,y1=455,spacing=105){let s='<g opacity=".35">';for(let x=x0;x<x1;x+=spacing)for(let y=y0;y<y1;y+=spacing)s+=cross(x,y,sign);return s+'</g>';}
const poly=(points,color=blue,width=4,extra='')=>path(points.map((p,i)=>(i?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2)).join(' '),color,width,extra);
const range=(key,label,min,max,value,step=1)=>`<label class="slider"><span>${label}</span><button type="button" class="sbtn" data-nudge="${key}" data-d="-1" aria-label="减小${label}">−</button><input aria-label="${label}" data-k="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"><button type="button" class="sbtn" data-nudge="${key}" data-d="1" aria-label="增大${label}">+</button><strong data-number="${key}">${value}</strong></label>`;
const select=(key,label,options)=>`<label>${label}<select data-k="${key}" aria-label="${label}">${options.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;
const button=(action,label)=>`<button type="button" data-action="${action}">${label}</button>`;
const result=(a,b='')=>`<span class="result-line">${a}</span>${b?`<span class="result-line">${b}</span>`:''}`;
const value=s=>`<span class="value">${s}</span>`;
return {mount(slide){
 const host=api.$('[data-lab]',slide);if(!host)return [];
 const type=host.dataset.lab;
 if(host.dataset.visual&&type!=='ampere')return Courseware.magneticVisual(host,type);
 if(type==='ampere'){
  host.classList.remove('lab');host.classList.add('shared-inquiry');
  const visual=host.dataset.visual==='force';
  if(visual)host.classList.add('visual-prototype');
  const selected=visual?Courseware.magneticInquiry(api,false,true):host.dataset.mode==='observation'?Courseware.magneticInquiry(api,true):panels;
  const L=selected.mount(host,'ampere');
  if(visual){const note=document.createElement('div');note.className='mv-conditions';note.dataset.role='secondary';note.innerHTML='<i>B</i> = 0.50 T · <i>I</i> = 2.0 A · <i>l</i> = 0.50 m';L.svg.after(note);L.root.querySelector('.rel').dataset.role='secondary';}
  return [selected.activity(L)];
 }
 host.classList.add('magnetic-experiment');let controls='',note='',animated=false;
 if(type==='decompose'){controls=range('theta','θ / °',0,90,45);note='从同一点作矢量分解；虚线为投影辅助线。';
 }else if(type==='direction'||type==='charge'){
 controls='<div class="actions">'+select('B','磁场',[[1,'⊗ 向里'],[-1,'⊙ 向外']])+select('sign',type==='direction'?'电流':'电性',type==='direction'?[[1,'向右'],[-1,'向左']]:[[1,'正电荷'],[-1,'负电荷']])+'</div>';
 note=type==='direction'?'只反转一个方向，再试两个方向同时反转。':'图中速度始终向右；改变电性，比较受力。';
 }else if(type==='effective'){
 controls=range('theta','V 形夹角 / °',30,150,60);note='各边长 l = 0.20 m。<br>B = 0.50 T，I = 2.0 A。';
 }else if(type==='balance'){
 controls=range('I','I / A',0,4,1,.1);note='B = 0.50 T，l = 0.20 m。<br>m = 0.020 kg，g = 10 m/s²。';
 }else if(['orbit','period','work'].includes(type)){
 controls=range('v','v / (10⁵ m/s)',2,4,3,.5)+range('B','B / T',.15,.3,.2,.05);animated=true;note='示例粒子为质子；磁场垂直纸面向里。';
 }else if(type==='beam'){
 controls=range('B','磁场 / (10⁻³ T)',0,4,host.dataset.mode==='discovery'?0:1.5,.5)+'<div class="actions">'+select('sign','磁场方向',[[1,'⊗ 向里'],[-1,'⊙ 向外']])+'</div>';animated=true;note='v = 3.0×10⁶ m/s，e = 1.6×10⁻¹⁹ C。';
 }else if(type==='selector'){
 controls=range('v','v / (10⁵ m/s)',1,5,3,.5)+'<div class="actions">'+select('sign','电性',[[1,'正电荷'],[-1,'负电荷']])+'</div>';animated=true;note='E = 6.0×10⁴ V/m；B = 0.20 T。';
 }else if(type==='mhd'){
 controls=range('build','电荷积累 / %',0,100,0,10);animated=true;note='开路情形；流速由外部持续维持。';
 }else if(type==='arc'){
 controls=range('phi','扫过圆心角 / °',30,180,90);note='正电荷；半圆后从入射边界射出。';
 }else if(type==='quadrant'){
 controls='<div class="actions">'+button('construction','显示辅助线')+'</div>';note='q 表示电荷量大小；⊙ 表示磁场向外。';
 }else if(type==='strip'){
 controls='<div class="actions">'+button('construction','显示半径与圆心角')+'</div>';note='教材图作镜像：磁场向外，电子向上偏转。';
 }else if(type==='mass'){
 controls=range('mass','离子质量 / u',20,40,22,1)+range('U','加速电压 / V',500,1500,1000,100);note='单价正离子；B = 0.20 T。<br>灰线：²⁰Ne；蓝线：所选质量。';
 }else if(type==='cyclotron'){
 controls='<div class="actions">'+button('pass','下一次过缝')+'</div>';animated=true;note='质子；U = 1.0 kV，B = 0.50 T。';
 }
 if(animated)controls+='<div class="actions">'+button('play','▶ 播放')+button('reset','复位')+'</div>';
 else if(!['quadrant','strip'].includes(type))controls+='<div class="actions">'+button('reset','复位')+'</div>';
 host.innerHTML=`<svg class="scene" viewBox="0 0 900 510" role="img" aria-label="${slide.dataset.title}交互示意"></svg><div class="controls">${controls}</div><div class="result" aria-live="polite"></div><div class="lab-note">${note}</div>`;
 const scene=host.querySelector('svg'),output=host.querySelector('.result');
 let energized=false;
 let phase=0,playing=false,construction=false,pass=1,accum=0;
 let revealed=false;const discovery=['rod','discovery'].includes(host.dataset.mode);
 if(host.dataset.mode==='rod'){const b=document.createElement('button');b.dataset.action='energize';b.textContent='接通电流';host.querySelector('.actions').append(b);}
 if(discovery){const b=document.createElement('button');b.dataset.action='reveal';b.textContent='揭晓规律';host.querySelector('.actions').prepend(b);}
 const inputs=[...host.querySelectorAll('[data-k]')],defaults=inputs.map(e=>e.value);
 function vals(){const v={};for(const e of inputs){v[e.dataset.k]=Number(e.value);const n=host.querySelector(`[data-number="${e.dataset.k}"]`);if(n)n.textContent=e.value;}return v;}
 function playState(){const b=host.querySelector('[data-action="play"]');if(b){b.textContent=playing?'■ 暂停':'▶ 播放';b.setAttribute('aria-pressed',String(playing));}}
 function draw(){const v=vals();let s='',out='';
 if(type==='decompose'){const a=v.theta*Math.PI/180,x=200,y=380,dx=260*Math.cos(a),dy=-260*Math.sin(a);s=arrow(x,y,800,y,red)+txt(800,y-20,'I','i-label')+arrow(x,y,x+dx,y+dy,blue,5)+txt(x+dx+15,y+dy-10,'B','b-label')+arrow(x,y,x+dx,y,ink,3)+arrow(x,y,x,y+dy,ink,3)+line(x+dx,y,x+dx,y+dy,muted,2,'stroke-dasharray="7 7"')+line(x,y+dy,x+dx,y+dy,muted,2,'stroke-dasharray="7 7"')+txt(60,190,'B⊥')+txt(320,450,'B∥')+txt(600,80,'θ = '+v.theta+'°');out=result('垂直分量：B⊥ = B sin θ','平行分量：B∥ = B cos θ');
 }else if(type==='direction'||type==='charge'){
  const d=v.B*v.sign;s=field(v.B)+txt(40,55,'B '+(v.B>0?'⊗':'⊙'),'b-label');
  if(type==='direction')s+=line(180,270,710,270,ink,15)+arrow(v.sign>0?310:560,270,v.sign>0?560:310,270,red,6)+txt(420,325,'I','i-label');
  else s+=circle(350,270,21,'var(--paper)',ink)+txt(350,283,v.sign>0?'+':'−','','middle')+arrow(380,270,590,270,red)+txt(610,282,'v','i-label');
  s+=arrow(type==='direction'?450:350,255,type==='direction'?450:350,d>0?100:435,ink,6)+txt(type==='direction'?485:390,d>0?120:435,'F','math-label');
  out=result('受力方向：'+value(d>0?'向上':'向下'),type==='charge'?'运动方向固定，电性决定力的反向。':'同时反转 I 与 B，受力方向不变。');
  if(host.dataset.mode==='rod'){const y=270-(energized?d*45:0);s=field(v.B)+txt(40,55,'B '+(v.B>0?'⊗':'⊙'),'b-label')+line(180,270,710,270,muted,2,'stroke-dasharray="8 8"')+line(180,y,710,y,ink,14);if(energized)s+=arrow(v.sign>0?310:560,y,v.sign>0?560:310,y,red,6)+txt(740,y+12,'I','i-label');out=result(energized?'接通后偏移方向：'+value(d>0?'向上':'向下'):'断开电流，导体棒未偏移','改变一个方向，记录棒的偏移方向。');}
 }else if(type==='effective'){
  const a=v.theta*Math.PI/360,dx=245*Math.sin(a),dy=245*Math.cos(a),cx=440,cy=100;
  const A={x:cx-dx,y:cy+dy},C={x:cx,y:cy},D={x:cx+dx,y:cy+dy};s=field()+txt(40,55,'B ⊗','b-label');
  s+=line(A.x,A.y,C.x,C.y,ink,7)+line(C.x,C.y,D.x,D.y,ink,7);
  s+=arrow(A.x*.7+C.x*.3,A.y*.7+C.y*.3,A.x*.3+C.x*.7,A.y*.3+C.y*.7,red)+arrow(C.x*.7+D.x*.3,C.y*.7+D.y*.3,C.x*.3+D.x*.7,C.y*.3+D.y*.7,red);
  s+=line(A.x,A.y+35,D.x,D.y+35,blue,3,'stroke-dasharray="9 7"')+txt(cx,440,'两端点间距 = 有效长度','','middle');
  s+=txt(A.x-42,A.y+5,'A')+txt(D.x+20,D.y+5,'D')+txt(cx+20,85,'C')+txt(cx,cy+95,v.theta+'°','','middle');
  const le=.4*Math.sin(a);out=result('<i>l</i><sub>有效</sub> = '+value(fmt(le,3)+' m'),'合力 F = '+value(fmt(.5*2*le,3)+' N')+'，方向向上');
 }else if(type==='balance'){
  const f=.1*v.I;s=field()+txt(40,55,'B ⊗','b-label')+line(190,270,700,270,ink,15)+arrow(220,270,350,270,red)+txt(230,320,'I','i-label');
  if(f>0)s+=arrow(470,270,470,270-f*440,blue,6)+txt(510,100,'F = '+fmt(f,2)+' N','b-label');
  s+=arrow(470,270,470,430,ink,6)+txt(510,435,'mg = 0.20 N');
  out=result('安培力 '+value(fmt(f,2)+' N'),'合力：'+value(Math.abs(f-.2)<1e-8?'0，保持平衡':(f>.2?'向上 ':'向下 ')+fmt(Math.abs(f-.2),2)+' N'));
 }else if(['orbit','period','work'].includes(type)){
  const o=M.orbit(M.protonMass,M.elementaryCharge,v.v*1e5,v.B),R=o.radius*6000,cx=440,cy=255,p=M.circle(cx,cy,R,1,phase),V=90;
  s=field()+txt(40,55,'B ⊗','b-label')+circle(cx,cy,R,'none',blue)+circle(cx,cy,5,ink)+txt(cx+18,cy+12,'O');
  s+=line(cx,cy,p.x,p.y,muted,2,'stroke-dasharray="7 7"')+circle(p.x,p.y,11,red)+arrow(p.x,p.y,p.x+p.dx*V,p.y+p.dy*V,red,4)+txt(p.x+p.dx*V+12,p.y+p.dy*V+10,'v','i-label');
  const len=Math.max(0,Math.min(R-12,88));if(len>0)s+=arrow(p.x,p.y,p.x+(cx-p.x)*len/R,p.y+(cy-p.y)*len/R,ink,4);
  s+=txt(40,470,'F 始终指向圆心');
  out=type==='work'?result('速率 '+value(v.v+'×10⁵ m/s')+' 保持不变','磁场力做功 '+value('W = 0')):result('r = '+value(fmt(o.radius*100)+' cm'),'T = '+value(fmt(o.period*1e7)+'×10⁻⁷ s'));
 }else if(type==='beam'){
  const sign=v.sign,B=v.B*.001,v0=3e6,start={x:135,y:255};s=(B===0?'':field(sign,245))+txt(35,55,B===0?'无磁场':'B '+(sign>0?'⊗':'⊙'),'b-label');
  s+=`<rect x="35" y="220" width="95" height="70" rx="12" fill="var(--paper)" stroke="${ink}" stroke-width="3"/>`+txt(43,330,'电子枪','minor')+arrow(145,255,240,255,red)+txt(155,218,'v','i-label');
  const points=[];if(B===0){for(let k=0;k<=100;k++)points.push({x:start.x+(820-start.x)*k/100,y:255});}else{const rr=9.11e-31*v0/(M.elementaryCharge*B)*16000;for(let t=0;t<=Math.PI*.96;t+=.012){const p={x:start.x+rr*Math.sin(t),y:start.y+sign*rr*(1-Math.cos(t))};if(p.x>835||p.y>455||p.y<85)break;points.push(p);}}
  s+=poly(points,blue,4);const idx=Math.floor((phase/(2*Math.PI)%1)*(points.length-1));s+=circle(points[idx].x,points[idx].y,10,red);
  out=result(B===0?'F = '+value('0')+'，电子束沿直线运动':'电子束向'+value(sign>0?'下':'上')+'偏转',B===0?'':('轨道半径 r = '+value(fmt(9.11e-31*v0/(M.elementaryCharge*B)*100,2)+' cm')));
  if(host.dataset.mode==='discovery')out=result(B===0?'无磁场：电子束沿直线运动':'加磁场：电子束向'+value(sign>0?'下':'上')+'偏转','反转磁场，观察弯曲方向的变化。');
 }else if(type==='selector'){
  s=field(1,95,830,140,440,110)+txt(40,55,'B ⊗','b-label')+line(70,110,825,110,ink,5)+line(70,430,825,430,ink,5);
  s+=txt(45,95,'＋ ＋ ＋ ＋ ＋ ＋ ＋','i-label')+txt(45,475,'−  −  −  −  −  −  −','i-label');
  s+=arrow(770,170,770,350,red)+txt(795,270,'E','i-label');
  const pts=[];for(let t=0;t<8;t+=.016){const p=M.selector(v.v/3,v.sign,t),x=85+p.x*100,y=270-p.y*100;if(x>700||y<123||y>417)break;pts.push({x,y});}
  s+=line(75,270,710,270,muted,1,'stroke-dasharray="8 8"')+poly(pts,blue,4)+arrow(90,270,180,270,red)+txt(120,245,'v','i-label');
  if(pts.length){const p=pts[Math.floor((phase/(2*Math.PI)%1)*(pts.length-1))];s+=circle(p.x,p.y,10,ink);}
  const d=(v.v-3)*v.sign;out=result('直行速率：'+value('3.0×10⁵ m/s'),d===0?'当前粒子'+value('不偏转'):('初始合力'+value(d>0?'向上':'向下')));
 }else if(type==='mhd'){
  const k=v.build/100;s=field(1,100,800,160,410)+txt(40,55,'B ⊗','b-label')+line(100,110,790,110,red,6)+line(100,415,790,415,ink,6)+txt(805,120,'A')+txt(805,425,'B');
  for(let i=0;i<Math.round(k*8);i++){s+=txt(125+i*80,95,'＋','i-label')+txt(125+i*80,470,'−');}
  s+=arrow(80,260,220,260,ink,5)+txt(100,230,'v','math-label');
  s+=circle(360,250,17,'var(--paper)',red)+txt(360,263,'+','i-label','middle')+arrow(360,225,360,155,ink)+circle(530,270,17,'var(--paper)',ink)+txt(530,282,'−','','middle')+arrow(530,295,530,370,ink);
  if(k>0)s+=arrow(675,200,675,200+k*155,red,4)+txt(710,275,'E','i-label');
  out=result('上板'+value('正极')+'，下板负极',k===1?'开路稳定：'+value('E = vB，ℰ = Bdv'):'电荷积累，板间电场逐渐增强');
 }else if(type==='arc'){
  const a=v.phi*Math.PI/180,cx=260,cy=250,R=175,P={x:cx,y:cy+R},Q=M.circle(cx,cy,R,1,a);s=field(1,315,840,95,460)+txt(40,55,'B ⊗','b-label')+line(cx,70,cx,465,muted,2);
  const pts=[];for(let t=0;t<=a+.001;t+=a/100)pts.push(M.circle(cx,cy,R,1,t));s+=poly(pts,blue,5)+circle(cx,cy,5)+txt(cx-45,cy+15,'O')+line(cx,cy,P.x,P.y,ink,2)+line(cx,cy,Q.x,Q.y,ink,2)+arrow(P.x,P.y,P.x+100,P.y,red)+txt(P.x+115,P.y+10,'v','i-label')+circle(Q.x,Q.y,9,ink)+arrow(Q.x,Q.y,Q.x+Q.dx*95,Q.y+Q.dy*95,red);
  s+=txt(520,250,'φ = '+v.phi+'°')+txt(520,320,v.phi===180?'半圆：从边界射出':'半径 ⊥ 速度');out=result('运动时间 t = '+value(fmt(v.phi/360,3)+' T'),'转过角度 '+value(v.phi+'°')+'，速率不变');
 }else if(type==='quadrant'){
  const O={x:160,y:460},R=254,P={x:160+R*Math.sin(Math.PI/3),y:460},C={x:160,y:460-R*.5},Q={x:160,y:C.y-R};
  s=field(-1,255,825,80,420)+arrow(105,460,805,460,ink,3)+arrow(160,490,160,40,ink,3)+txt(820,475,'x','math-label')+txt(115,45,'y','math-label')+txt(110,480,'O')+txt(725,55,'B ⊙','b-label');
  s+=circle(P.x,P.y,7)+txt(P.x+15,492,'P')+arrow(P.x,P.y,P.x+65,P.y-112,red)+txt(P.x+80,P.y-104,'v','i-label')+txt(P.x+90,435,'60°')+txt(250,498,'a','math-label')+arrow(Q.x,Q.y,65,Q.y,red)+txt(35,Q.y+48,'出射');
  if(construction){s+=path(`M${P.x} ${P.y}A${R} ${R} 0 0 0 ${Q.x} ${Q.y}`,blue,4)+line(C.x,C.y,P.x,P.y,muted,2,'stroke-dasharray="8 6"')+line(C.x,C.y,Q.x,Q.y,muted,2,'stroke-dasharray="8 6"')+circle(C.x,C.y,5)+txt(C.x-45,C.y+15,'C')+txt(270,360,'r','math-label')+txt(175,270,'120°');}
  out=result(construction?'圆心位于'+value('y 轴')+'上':'先由出射速度确定圆心所在的直线。',construction?'r sin 60° = a；实际转角为 120°。':'再由入射速度作半径，确定圆心。');
 }else if(type==='strip'){
  const R=300,a=Math.PI/3,P={x:215,y:430},C={x:215,y:130},Q={x:215+R*Math.sin(a),y:130+R*Math.cos(a)};
  s=field(-1,255,Q.x,100,450,80)+line(P.x,60,P.x,475,muted,2)+line(Q.x,60,Q.x,475,muted,2)+txt(650,75,'B ⊙','b-label');
  s+=path(`M${P.x} ${P.y}A${R} ${R} 0 0 0 ${Q.x} ${Q.y}`,blue,5)+arrow(75,P.y,P.x,P.y,red)+txt(95,P.y-25,'v','i-label')+arrow(Q.x,Q.y,Q.x+65,Q.y-112,red)+txt(Q.x+90,Q.y-95,'v′','i-label');
  s+=line(P.x,485,Q.x,485,ink,2)+txt((P.x+Q.x)/2,478,'d','math-label','middle');
  s+=line(Q.x,Q.y,Q.x+175,Q.y,muted,2,'stroke-dasharray="7 6"')+txt(Q.x+95,Q.y-25,'60°');
  if(construction){s+=circle(C.x,C.y,5)+line(C.x,C.y,P.x,P.y,ink,2)+line(C.x,C.y,Q.x,Q.y,ink,2)+txt(C.x-45,C.y+10,'O')+txt(C.x+30,C.y+105,'60°')+txt(C.x-40,C.y+170,'r','math-label');}
  out=result(construction?'d = r sin 60°':'把速度方向转过的角度，转化为圆心角。',construction?'穿越时间：'+value('t = <span class="fr"><span>T</span><span>6</span></span>'):'选择“显示半径与圆心角”核对几何关系。');
 }else if(type==='mass'){
  const base=M.spectrometer(20*M.atomicMass,M.elementaryCharge,v.U,.2),chosen=M.spectrometer(v.mass*M.atomicMass,M.elementaryCharge,v.U,.2),scale=1250,start={x:180,y:125};
  s=field(1,70,850,190,465)+line(100,125,825,125,ink,5)+txt(560,80,'照相底片')+txt(45,55,'B ⊗','b-label')+arrow(180,30,180,115,red)+txt(215,65,'v','i-label');
  for(const [o,color] of [[base,muted],[chosen,blue]]){const rr=o.radius*scale,pts=[];for(let a=0;a<=Math.PI+.001;a+=Math.PI/100)pts.push({x:start.x+rr*(1-Math.cos(a)),y:start.y+rr*Math.sin(a)});s+=poly(pts,color,4)+circle(start.x+2*rr,start.y,7,color);}
  out=result('所选离子：'+value(v.mass+' u'),'落点距离 d = '+value(fmt(chosen.diameter*100)+' cm'));
 }else if(type==='cyclotron'){
  const cx=450,cy=255,R=220;s=field(1,95,820,95,460)+txt(40,55,'B ⊗','b-label');
  s+=path(`M${cx-8} ${cy-R}A${R} ${R} 0 0 0 ${cx-8} ${cy+R}Z`,ink,3)+path(`M${cx+8} ${cy-R}A${R} ${R} 0 0 1 ${cx+8} ${cy+R}Z`,ink,3)+txt(130,270,'D₁')+txt(740,270,'D₂');
  let startY=cy,lastPoint;const ph=Math.min(Math.PI,phase);
  for(let n=1;n<=pass;n++){const rr=46*Math.sqrt(n),d=n%2===1?1:-1,cc=startY-d*rr,points=[],end=n===pass?ph:Math.PI;if(n===pass){const guide=[];for(let k=0;k<=80;k++){const a=Math.PI*k/80;guide.push({x:cx+d*rr*Math.sin(a),y:cc+d*rr*Math.cos(a)});}s+=poly(guide,blue,2,'stroke-dasharray="7 7" opacity=".4"');}for(let j=0;j<=80;j++){const t=end*j/80;points.push({x:cx+d*rr*Math.sin(t),y:cc+d*rr*Math.cos(t)});}s+=poly(points,n===pass?blue:muted,n===pass?4:2,n===pass?'':'opacity=".45"');lastPoint=points.at(-1);startY=cc-d*rr;}
  s+=circle(lastPoint.x,lastPoint.y,10,red);const dir=pass%2===1?1:-1;s+=arrow(125-dir*55,440,125+dir*55,440,red,4)+txt(45,390,'过缝 E','i-label');
  const energy=M.cyclotron(pass,1000,M.elementaryCharge,M.protonMass,.5).energy;out=result('已加速 '+value(pass+' 次')+'，动能 '+value(fmt(energy/M.elementaryCharge/1000,1)+' keV'),'每个半圆用时相同；盒内动能不变。');
 }
 scene.innerHTML=s;output.innerHTML=discovery&&!revealed?'先预测方向，再操作观察，最后点击揭晓规律。':out;
 }
 const onInput=()=>{playing=false;playState();phase=0;if(type==='mhd')accum=Number(inputs[0].value);draw();};
 function onClick(e){const n=e.target.closest('[data-nudge]');if(n){const input=inputs.find(i=>i.dataset.k===n.dataset.nudge);input.value=Math.min(+input.max,Math.max(+input.min,+input.value+(+input.step||1)*Number(n.dataset.d)));playing=false;playState();onInput();return;}const target=e.target.closest('[data-action]');if(!target)return;
  const action=target.dataset.action;
  if(action==='energize'){energized=!energized;target.textContent=energized?'断开电流':'接通电流';}
  else if(action==='reveal'){revealed=!revealed;target.setAttribute('aria-pressed',String(revealed));}
  else if(action==='play'){if(type==='cyclotron'&&pass===12&&phase>=Math.PI){pass=1;phase=0;}playing=!playing;}
  else if(action==='reset'){playing=false;revealed=false;energized=false;const switchButton=host.querySelector('[data-action=energize]');if(switchButton)switchButton.textContent='接通电流';const revealButton=host.querySelector('[data-action=reveal]');if(revealButton)revealButton.setAttribute('aria-pressed','false');phase=0;pass=1;accum=0;construction=false;inputs.forEach((el,i)=>el.value=defaults[i]);}
  else if(action==='construction'){construction=!construction;target.setAttribute('aria-pressed',String(construction));}
  else if(action==='pass'){playing=false;pass=pass>=12?1:pass+1;phase=0;}
  playState();draw();
 }
 host.addEventListener('input',onInput);host.addEventListener('change',onInput);host.addEventListener('click',onClick);draw();
 return [{tick(dt){if(!playing)return;
  if(type==='cyclotron'){phase+=dt*1.4;if(phase>=Math.PI){if(pass>=12){phase=Math.PI;playing=false;playState();}else{phase-=Math.PI;pass++;}}}
  else if(type==='mhd'){accum+=dt*30;const el=inputs[0];el.value=Math.min(100,Math.floor(accum/10)*10);if(accum>=100){playing=false;playState();}}
  else{const v=vals();phase=(phase+dt*(type==='period'||type==='orbit'||type==='work'?1.2*v.B/.2:1.2))%(2*Math.PI);}
  draw();},stop(){playing=false;playState();},dispose(){host.removeEventListener('input',onInput);host.removeEventListener('change',onInput);host.removeEventListener('click',onClick);}}];
 }};
};
