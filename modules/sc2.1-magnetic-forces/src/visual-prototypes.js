/* Opt-in presentation for the radius and spectrometer samples. Models stay in models.js. */
Courseware.magneticVisual=function(host,type){
 'use strict';
 const M=Courseware.magnetic,orbit=type==='orbit',ink='var(--ink)',blue='var(--accent)',red='var(--current)',muted='var(--ink2)';
 host.classList.add('magnetic-visual');
 const text=(x,y,label,cls='',anchor='start')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${label}</text>`;
 const line=(x,y,x2,y2,color=ink,width=3,extra='')=>`<path d="M${x} ${y}L${x2} ${y2}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`;
 const arrow=(x,y,x2,y2,color)=>{
  const a=Math.atan2(y2-y,x2-x),bx=x2-14*Math.cos(a),by=y2-14*Math.sin(a);
  return line(x,y,bx,by,color,4)+`<path d="M${x2} ${y2}L${bx-7*Math.sin(a)} ${by+7*Math.cos(a)}L${bx+7*Math.sin(a)} ${by-7*Math.cos(a)}Z" fill="${color}"/>`;
 };
 const dot=(x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
 const field=(x0,x1,y0,y1)=>{
  let s='<g class="mv-field" stroke="'+blue+'" stroke-width="2">';
  for(let x=x0;x<=x1;x+=120)for(let y=y0;y<=y1;y+=120)s+=`<path d="M${x-6} ${y-6}l12 12m0 -12l-12 12"/>`;
  return s+'</g>';
 };
 const slider=(key,label,symbol,min,max,step,initial,unit)=>`<label class="slider"><span><i>${symbol}</i> = <strong data-number="${key}">${initial}</strong><span class="mv-unit"> ${unit}</span></span><button type="button" class="sbtn" data-nudge="${key}" data-d="-1" aria-label="减小${label}">−</button><input data-k="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${initial}" aria-label="${label}"><button type="button" class="sbtn" data-nudge="${key}" data-d="1" aria-label="增大${label}">+</button></label>`;
 const controls=orbit?slider('v','速率','v',2,4,.5,3,'×10⁵ m/s')+slider('B','磁感应强度','B',.15,.3,.05,.2,'T'):slider('mass','离子质量','m',20,40,1,22,'u')+slider('U','加速电压','U',500,1500,100,1000,'V');
 host.innerHTML=`<div class="mv-context" data-role="secondary"><span>${orbit?'质子 · <i>v</i> ⊥ <i>B</i>':'单价正离子 · <i>B</i> = 0.20 T'}</span><span class="mv-field-key"><i>B</i> ⊗</span></div><svg class="scene" viewBox="0 0 900 600" role="img" aria-label="${orbit?'质子圆轨迹、半径及速度和力':'同电压加速后的离子轨迹与落点'}"></svg>${orbit?'':'<div class="mv-legend" data-role="secondary"><span><b class="mv-swatch reference"></b>²⁰Ne</span><span><b class="mv-swatch"></b>所选离子</span></div>'}<div class="controls">${controls}<div class="mv-actions">${orbit?'<button type="button" data-action="play" aria-pressed="false">▶ 播放</button>':''}<button type="button" data-action="reset">复位</button></div></div><div class="result" aria-live="polite"></div><div class="lab-note" data-role="secondary">${orbit?'仅受洛伦兹力 · <i>m</i> = 1.67×10⁻²⁷ kg · <i>q</i> = 1.60×10⁻¹⁹ C':'由静止经同一电压加速 · 垂直进入匀强磁场'}</div>`;
 const scene=host.querySelector('.scene'),output=host.querySelector('.result'),inputs=[...host.querySelectorAll('input')],defaults=inputs.map(e=>e.value);
 let phase=0,playing=false;
 function values(){const v={};for(const e of inputs){v[e.dataset.k]=+e.value;host.querySelector(`[data-number="${e.dataset.k}"]`).textContent=e.value;}return v;}
 function playState(){const e=host.querySelector('[data-action="play"]');if(e){e.textContent=playing?'■ 暂停':'▶ 播放';e.setAttribute('aria-pressed',String(playing));}}
 function draw(){
  const v=values();let s='';
  if(orbit){
   const o=M.orbit(M.protonMass,M.elementaryCharge,v.v*1e5,v.B),R=o.radius*9600,cx=440,cy=300,p=M.circle(cx,cy,R,1,phase);
   s=field(100,820,80,560)+`<circle class="mv-orbit" cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${blue}" stroke-width="4"/>`;
   const radiusLabel={x:cx-R*.5-12,y:cy-20};
   s+=line(cx-R,cy,cx,cy,muted,2,'stroke-dasharray="8 7"')+dot(cx,cy,4,ink)+text(radiusLabel.x,radiusLabel.y,'r','mv-math mv-blue');
   const velocityLabel={x:Math.min(850,Math.max(40,p.x+p.dx*98+12)),y:Math.min(564,Math.max(48,p.y+p.dy*98+12))};
   s+=arrow(p.x,p.y,p.x+p.dx*88,p.y+p.dy*88,red)+text(velocityLabel.x,velocityLabel.y,'v','mv-math mv-red');
   const ux=(cx-p.x)/R,uy=(cy-p.y)/R,len=Math.min(80,R*.7);
   // Keep the force label beside its arrow, clear of the fixed radius annotation.
   const candidates=[40,-40,64,-64,88,-88,112,-112].map(offset=>({x:p.x+ux*len*.5-uy*offset,y:p.y+uy*len*.5+ux*offset+12}));
   const overlaps=(a,b)=>a.x<b.x+36&&a.x+36>b.x&&a.y-44<b.y+12&&a.y+12>b.y-44;
   const forceLabel=candidates.find(a=>a.x>=24&&a.x<=840&&a.y>=48&&a.y<=564&&!overlaps(a,radiusLabel)&&!overlaps(a,velocityLabel))||candidates[0];
   s+=arrow(p.x,p.y,p.x+ux*len,p.y+uy*len,ink)+text(forceLabel.x,forceLabel.y,'F','mv-math')+dot(p.x,p.y,10,red);
   output.innerHTML=`<span>轨道半径 <i>r</i> / cm</span><strong class="value" data-reading="radius">${(o.radius*100).toFixed(2)}</strong>`;
  }else{
   const selected=M.spectrometer(v.mass*M.atomicMass,M.elementaryCharge,v.U,.2),reference=M.spectrometer(20*M.atomicMass,M.elementaryCharge,v.U,.2),scale=2300,x=52,y=112,end=x+selected.diameter*scale;
   s=field(100,820,180,540)+line(32,y,868,y,ink,4)+text(688,76,'照相底片','mv-caption')+arrow(x,24,x,104,red)+text(86,54,'v','mv-math mv-red');
   for(const [o,color,cls] of [[reference,muted,'mv-reference'],[selected,blue,'mv-selected']]){
    const r=o.radius*scale;
    s+=`<path class="${cls}" d="M${x} ${y}A${r} ${r} 0 0 0 ${x+2*r} ${y}" fill="none" stroke="${color}" stroke-width="4"/>`+dot(x+2*r,y,6,color);
   }
   s+=line(x,136,x,556,muted,1,'stroke-dasharray="5 7"')+line(end,136,end,556,muted,1,'stroke-dasharray="5 7"')+line(x,552,end,552,blue,2)+line(x,542,x,562,blue,2)+line(end,542,end,562,blue,2)+text((x+end)/2,588,'d','mv-math mv-blue','middle');
   output.innerHTML=`<span>落点距离 <i>d</i> / cm</span><strong class="value" data-reading="distance">${(selected.diameter*100).toFixed(2)}</strong>`;
  }
  scene.innerHTML=s;
 }
 function stop(){playing=false;playState();}
 function onInput(){stop();phase=0;draw();}
 function onClick(e){
  const n=e.target.closest('[data-nudge]');
  if(n){const input=inputs.find(i=>i.dataset.k===n.dataset.nudge),step=+input.step;input.value=Math.min(+input.max,Math.max(+input.min,Math.round((+input.value+step*+n.dataset.d)/step)*step));onInput();return;}
  const action=e.target.closest('[data-action]')?.dataset.action;
  if(action==='play'){playing=!playing;playState();}
  if(action==='reset'){stop();phase=0;inputs.forEach((e,i)=>e.value=defaults[i]);draw();}
 }
 host.addEventListener('input',onInput);host.addEventListener('change',onInput);host.addEventListener('click',onClick);draw();
 return [{tick(dt){if(playing){phase=(phase+dt*1.2*values().B/.2)%(2*Math.PI);draw();}},stop,dispose(){stop();host.removeEventListener('input',onInput);host.removeEventListener('change',onInput);host.removeEventListener('click',onClick);}}];
};
