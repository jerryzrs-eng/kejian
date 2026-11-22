// Chapter 13. World coordinates are right-handed: x right, y up, z towards the front.
Courseware.electromagnetismViews = function(labs, api, parts) {
  'use strict';
  const {n1, it, ah, tx} = api;
  const {update, dial, bandOf, forceVector, railGeometry} = parts;
  const tau = 2 * Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function samples(count, point, start = 0, end = tau) {
    return Array.from({length:count + 1}, (_, i) => point(start + (end-start)*i/count));
  }
  function project(state, cx, cy) {
    const c = Math.cos(state.yaw), s = Math.sin(state.yaw);
    const u = Math.cos(state.pitch), v = Math.sin(state.pitch);
    return ([x,y,z]) => [cx+x*c+z*s, cy-y*u+(-x*s+z*c)*v];
  }
  function path(P, points, cls, close = false, attrs = '') {
    const d = points.map((p,i) => (i?'L':'M') + P(p).map(n1).join(' ')).join('');
    return '<path class="'+cls+'" d="'+d+(close?'Z':'')+'" '+attrs+'/>';
  }
  function head(P, a, b, cls, size) {
    const [x,y] = P(a), [u,v] = P(b);
    const len = Math.hypot(u-x,v-y);
    if (len < 1) return '';
    const h = Math.min(size,len);
    return ah(u-(u-x)*h/len,v-(v-y)*h/len,Math.atan2(v-y,u-x)*180/Math.PI,h,cls);
  }
  function arrow(P, a, b, stroke, fill, size=11) {
    return path(P,[a,b],stroke) + head(P,a,b,fill,size);
  }
  function label(P, p, value, cls='tx', dx=0, dy=0, size=38) {
    const [x,y] = P(p);
    return tx(x+dx,y+dy,value,cls+' space-label',size);
  }
  const tags = s => '<g class="tgo">'+s+'</g>';
  const element = (key,s) => '<g class="el" data-el="'+key+'">'+s+'</g>';
  const flow = (P,pts) => path(P,pts,'flow',false,'data-b="m"');
  function svgCamera(svg, state, view, draw, enabled) {
    const [yaw,pitch,minYaw=-Infinity,maxYaw=Infinity,minPitch=-Infinity,maxPitch=Infinity] = view;
    let drag = null, moved = false;
    function reset() { drag=null; Object.assign(state,{yaw,pitch}); }
    reset();
    svg.classList.add('space-view');
    svg.setAttribute('tabindex','0');
    svg.setAttribute('aria-label',svg.closest('.slide').dataset.title+'。拖动转动视角，双击还原。');
    svg.addEventListener('pointerdown',e=>{
      if (!enabled() || e.button!==0 || drag) return;
      moved=false;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:state.yaw,pitch:state.pitch};
    });
    function rotate(dx,dy,y=state.yaw,p=state.pitch) {
      state.yaw=clamp(y+dx,minYaw,maxYaw);
      state.pitch=clamp(p+dy,minPitch,maxPitch);
      draw();
    }
    svg.addEventListener('pointermove',e=>{
      if (!drag || e.pointerId!==drag.id || !enabled()) return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if (!moved && Math.hypot(dx,dy)<4) return;
      moved=true;
      svg.setPointerCapture(e.pointerId);
      const scale=svg.viewBox.baseVal.width/svg.getBoundingClientRect().width;
      rotate(dx*scale*.005,dy*scale*.004,drag.yaw,drag.pitch);
    });
    function end(e){if (drag && e.pointerId===drag.id) drag=null;}
    for(const event of ['pointerup','pointercancel','lostpointercapture']) svg.addEventListener(event,end);
    svg.addEventListener('pointerleave',e=>{if(!moved) end(e);});
    svg.addEventListener('click',e=>{if(moved){e.stopImmediatePropagation();moved=false;}},true);
    svg.addEventListener('dblclick',()=>{if(enabled()){reset();draw();}});
    // Letter keys leave the slide remote's arrow keys available for stepping.
    svg.addEventListener('keydown',e=>{
      if(!enabled() || e.altKey || e.ctrlKey || e.metaKey) return;
      const step={a:[-.10,0],d:[.10,0],w:[0,.08],s:[0,-.08]}[e.key.toLowerCase()];
      if(step){rotate(...step);e.preventDefault();}
      if(e.key==='0'){reset();draw();e.preventDefault();}
    });
    return reset;
  }
  function install(key, flatLabel, view, draw) {
    const lab=labs[key], planar=lab.svg||draw, init=lab.init;
    lab.btns=[{k:'flat',label:flatLabel,on:'立体图'},...(lab.btns||[])];
    lab.init=function(L){
      if(init) init(L);
      L.resetView=svgCamera(L.svg,L.st,view,()=>update(L,'drag'),()=>!L.st.flat);
    };
    lab.svg=function(L,sol){
      L.svg.classList.toggle('is-flat',!!L.st.flat);
      if(L.st.flat) return planar.call(this,L,sol);
      return '<title>拖动转动视角 · 双击还原</title>'+draw(L,sol);
    };
  }

  // The wire runs north (-z) above the compass. Directly below it, its field is west (-x).
  function oersted(L) {
    const P=project(L.st,480,309), h=81;
    const disk=y=>samples(88,t=>[180*Math.cos(t),y,180*Math.sin(t)]);
    function support(z){
      const foot=samples(32,t=>[20*Math.cos(t),-15,z+17*Math.sin(t)]);
      return path(P,foot,'space-base',true)+path(P,[[0,-13,z],[0,h,z]],'space-post');
    }
    let s=support(-246)+path(P,disk(-14),'space-base',true)+path(P,disk(-3),'space-top',true);
    const phi=Math.atan(.6*L.x);
    const tip=(d,w=0)=>[-d*Math.sin(phi)+w*Math.cos(phi),3,-d*Math.cos(phi)-w*Math.sin(phi)];
    s+=path(P,[tip(0,-16),tip(144),tip(0,16)],'nN',true)
      +path(P,[tip(0,-16),tip(-144),tip(0,16)],'nS',true);
    const [cx,cy]=P(tip(0)); s+='<circle class="pv0" cx="'+n1(cx)+'" cy="'+n1(cy)+'" r="6"/>';
    s+=label(P,tip(110),'N','tN bd',24,12,36);
    // A separate north arrow stays on the compass plane as the camera moves.
    s+=arrow(P,[249,0,48],[249,0,-78],'gy','ink')+label(P,[249,0,-89],'北','tx cj',0,-11);
    const wire=[[0,h,286],[0,h,-286]];
    s+=support(246)+path(P,wire,'wr thick')+flow(P,wire);
    if(Math.abs(L.x)>.04){
      const sign=Math.sign(L.x), a=[0,h,-192+sign*40], b=[0,h,-192];
      s+=head(P,a,b,'cf',18)+label(P,b,it('I'),'tI',22,-7);
    }
    L.flows={m:L.x};
    return s;
  }
  install('oer','俯视图',[.66,.54,.25,1.12,.19,1.23],oersted);

  // Fig. 13.1-2 and Fig. 13.1-3. Approach the new position smoothly when the
  // supply changes, including reversal or disconnection during movement.
  const power={k:'power',label:'通电',on:'断电'};
  function settle(L,dt,target){
    const previous=L.st.deflection||0;
    if(previous===target) return;
    const next=target+(previous-target)*Math.exp(-6*dt);
    L.st.deflection=Math.abs(next-target)<.001?target:next;
    update(L,'drag');
  }

  // Each pole is one half of the extruded C-shaped magnet. Draw its side walls
  // from far to near before the front face; the rod crosses the open air gap.
  function horseshoePole(P,upper,camera){
    const sign=upper?1:-1, cls='space-pole '+(upper?'south':'north'), depth=44;
    const arc=(r,t)=>[-90+r*Math.cos(t),sign*r*Math.sin(t)];
    const outer=samples(20,t=>arc(113,t),Math.PI/2,Math.PI);
    const inner=samples(20,t=>arc(65,t),Math.PI,Math.PI/2);
    const tipTop=[154,sign*113],tipBottom=[154,sign*65];
    const outline=[tipTop,...outer,...inner,tipBottom];
    const edges=[[tipTop,outer[0]],outer,[outer[20],inner[0]],inner,[inner[20],tipBottom],[tipBottom,tipTop]];
    const xyz=(p,z)=>[p[0],p[1],z];
    const eyeX=-Math.sin(camera.yaw)*Math.cos(camera.pitch),eyeY=Math.sin(camera.pitch);
    const walls=[];
    for(const edge of edges){
      const visible=[];
      for(let i=1;i<edge.length;i++){
        const p=edge[i-1],q=edge[i];
        if(sign*(eyeX*(q[1]-p[1])-eyeY*(q[0]-p[0]))<=0) continue;
        if(!visible.length) visible.push(p);
        visible.push(q);
      }
      if(!visible.length) continue;
      const face=[...visible.map(p=>xyz(p,-depth)),...visible.slice().reverse().map(p=>xyz(p,depth))];
      walls.push({depth:visible.reduce((sum,p)=>sum+eyeX*p[0]+eyeY*p[1],0)/visible.length,
        face:path(P,face,cls+' cap',true)});
    }
    return walls.sort((a,b)=>a.depth-b.depth).map(w=>w.face).join('')
      +path(P,outline.map(p=>xyz(p,depth)),cls,true)
      +label(P,[-30,sign*89,depth],upper?'S':'N','space-pole-letter',0,12,38);
  }
  function suspendedRod(L){
    const P=project(L.st,480,366),live=L.st.power,sign=L.st.rev?-1:1;
    const angle=.26*(L.st.deflection||0),length=269,x0=62;
    const x=x0+length*Math.sin(angle),y=length*(1-Math.cos(angle));
    const rod=z=>[x,y,z],anchor=z=>[x0,length,z];
    function suspension(z){
      const [ax,ay]=P(anchor(z));
      let s=path(P,[anchor(z),rod(z)],'wr');
      if(live) s+=flow(P,z>0?[anchor(z),rod(z)]:[rod(z),anchor(z)]);
      return s+'<circle class="gf" cx="'+n1(ax)+'" cy="'+n1(ay)+'" r="7"/>'
        +label(P,anchor(z),z*sign>0?'+':'−','tx',0,-18);
    }
    function segment(start,end){
      const line=[rod(start),rod(end)];
      const betweenContacts=[rod(Math.min(start,158)),rod(Math.max(end,-158))];
      return path(P,line,'wr thick')+(live?flow(P,betweenContacts):'');
    }
    L.flows={m:live?sign*2:0};
    let s='';
    if(Math.abs(L.st.deflection||0)>.015)
      s+=path(P,[[x0,0,192],[x0,0,-192]],'gy dash');
    s+=suspension(-158)+segment(-44,-192)+horseshoePole(P,false,L.st)
      +segment(44,-44)+horseshoePole(P,true,L.st)+suspension(158)+segment(192,44);
    if(live){
      const along=t=>[x0+t*(x-x0),length+t*(y-length),-158];
      s+=head(P,along(.28+sign*.15),along(.28),'cf',14)+label(P,along(.28),it('I'),'tI',27,6);
    }
    return s;
  }
  labs.suspendedRod={h:600,btns:[power,{k:'rev',label:'电流反向'}],
    init(L){svgCamera(L.svg,L.st,[-.72,.35,-.99,-.50,.22,.45],()=>update(L,'drag'),()=>true);},
    svg:suspendedRod,tick(L,dt){settle(L,dt,L.st.power?(L.st.rev?-1:1):0);}};

  function parallelWires(L){
    const live=L.st.power,opposite=L.tab==='opposite',P=([x,y])=>[x,y];
    let s='';
    L.flows={left:live?2:0,right:live?(opposite?-2:2):0};
    for(const side of [-1,1]){
      const x=480+side*84, down=side<0||!opposite, branch=side<0?'left':'right';
      const at=t=>[x-side*55*(L.st.deflection||0)*Math.sin(Math.PI*t),110+345*t];
      if(Math.abs(L.st.deflection||0)>.015) s+=path(P,[[x,110],[x,455]],'gy dash');
      const wire=samples(48,at,0,1);
      s+=path(P,wire,'wr thick');
      if(live) s+=path(P,wire,'flow',false,'data-b="'+branch+'"')
        +head(P,at(down ? .40 : .60),at(.5),'ink',15);
      const spring=[[x,455],[x,461]];
      for(let k=0;k<12;k++) spring.push([x+(k%2?8:-8),464+3.1*k]);
      spring.push([x,502],[x,512]);
      s+=path(P,spring,'wr')+
        '<rect class="gf" x="'+(x-24)+'" y="95" width="48" height="15" rx="3"/>'+
        '<rect class="gf" x="'+(x-24)+'" y="512" width="48" height="15" rx="3"/>'+
        tx(x,81,down?'+':'−','tx',38)+tx(x,570,down?'−':'+','tx',38);
    }
    return s;
  }
  labs.parallelWires={h:600,tabs:[['same','同向电流'],['opposite','反向电流']],btns:[power],
    svg:parallelWires,tick(L,dt){settle(L,dt,L.st.power?(L.tab==='opposite'?-1:1):0);}};

  // The projected and face-on views sample the same four field lines.
  function wireField(L) {
    const P=project(L.st,480,312), sign=L.st.rev?-1:1;
    let rear='',front='',marks='';
    const rim=(r,t)=>[r*Math.cos(t),0,r*Math.sin(t)];
    for(const r of labs.wire.radii){
      const at=t=>rim(r,t), a=L.st.yaw;
      rear+=path(P,samples(48,at,a+Math.PI,a+tau),'fl');
      front+=path(P,samples(48,at,a,a+Math.PI),'fl');
      for(const t of [a+Math.PI/4,a+5*Math.PI/4]){
        const [x,y]=P(at(t));
        const [u,v]=P([r*Math.cos(t)+sign*Math.sin(t),0,r*Math.sin(t)-sign*Math.cos(t)]);
        marks+=ah(x,y,Math.atan2(v-y,u-x)*180/Math.PI,11,'fa');
      }
    }
    const wire=[[0,-249,0],[0,249,0]];
    L.flows={m:sign*2};
    return rear+path(P,wire,'wr thick')+flow(P,wire)+front+tags(marks)
      +head(P,[0,sign*148,0],[0,sign*197,0],'cf',20)
      +label(P,[0,sign*197,0],it('I'),'tI',32,11);
  }
  install('wire','俯视图',[.37,.52,-1.5,1.5,.12,1.34],wireField);

  // Meridional streamlines of circular currents. Integrate Biot–Savart around each
  // turn, then use mirror symmetry about x=0 to close the return path smoothly.
  const fields=new Map();
  function coilField(solenoid) {
    if(fields.has(solenoid)) return fields.get(solenoid);
    const r=solenoid?69:108, turns=solenoid?Array.from({length:9},(_,i)=>(i-4)*36):[0];
    const cosines=Array.from({length:32},(_,i)=>Math.cos(tau*(i+.5)/32));
    function unit(x,y) {
      let bx=0,by=0;
      for(const x0 of turns) for(const c of cosines) {
        const dx=x-x0, w=(dx*dx+y*y+r*r-2*y*r*c)**-1.5;
        bx+=(r*r-y*r*c)*w; by+=r*c*dx*w;
      }
      const length=Math.hypot(bx,by);
      return [bx/length,by/length];
    }
    const curves=[];
    for(const y0 of (solenoid?[180,610]:[181,500])){
      let x=0,y=y0;
      const half=[[0,y,0]], h=3;
      for(let i=0;i<1500;i++){
        const [ax,ay]=unit(x,y), [bx,by]=unit(x+h*ax/2,y+h*ay/2);
        const [cx,cy]=unit(x+h*bx/2,y+h*by/2),[dx,dy]=unit(x+h*cx,y+h*cy);
        const nx=x+h*(ax+2*bx+2*cx+dx)/6, ny=y+h*(ay+2*by+2*cy+dy)/6;
        if(x<0 && nx>=0){half.push([0,y+(ny-y)*(-x)/(nx-x),0]);break;}
        x=nx;y=ny;half.push([x,y,0]);
      }
      const full=half.concat(half.slice(1,-1).reverse().map(([x,y])=>[-x,y,0]));
      curves.push(full,full.map(([x,y])=>[x,-y,0]));
    }
    fields.set(solenoid,curves);return curves;
  }
  function coil(L) {
    const P=project(L.st,480,312), sol=L.tab==='sol', sign=L.st.rev?-1:1;
    const turns=sol?9:1, r=sol?69:108;
    const at=t=>[sol?(t/tau-turns/2)*36:0, r*Math.cos(t), r*Math.sin(t)];
    let back='',front='',field='',marks='';
    for(let i=0;i<turns;i++){
      // The near and far halves surround the meridional field-line plane.
      const near=samples(34,at,i*tau,i*tau+Math.PI);
      const far=samples(34,at,i*tau+Math.PI,(i+1)*tau);
      back+=path(P,far,'space-wire-back')+flow(P,far);
      front+=path(P,near,'space-wire-front')+flow(P,near);
    }
    for(const pts of coilField(sol)){
      field+=path(P,pts,'fl',true);
      const [x,y]=pts[0];marks+=head(P,[x+sign*36,y,0],[x,y,0],'fa',10);
      if(Math.abs(y)>300){
        const middle=pts[pts.length/2];
        marks+=head(P,[-sign*30,middle[1],0],[0,middle[1],0],'fa',9);
      }
    }
    field+=path(P,[[-336,0,0],[336,0,0]],'fl');
    marks+=head(P,[-sign*42,0,0],[sign*12,0,0],'fa',13)
      +head(P,[sign*237,0,0],[sign*284,0,0],'fa',13);
    if(sol) marks+=label(P,[sign*300,0,0],'N','tN bd',0,-16)+label(P,[-sign*300,0,0],'S','tS bd',0,-16);
    const t=(sol?4:0)*tau+Math.PI*.45;
    front+=head(P,at(t-sign*.32),at(t),'cf',15)+label(P,at(t),it('I'),'tI',17,35);
    L.flows={m:sign*2};
    return back+field+tags(marks)+front;
  }
  install('coil','主视图',[.60,.18,.25,1.03,.08,.55],coil);

  function loopNeedle(L) {
    const P=project(L.st,480,289), sign=L.st.rev?-1:1;
    const at=t=>[190*Math.cos(t),190*Math.sin(t),0], ring=samples(100,at);
    L.flows={m:sign*2};
    // The loop is in the z=0 plane. Throughout this camera range the viewer
    // is on its +z side, independently of which pole points towards them.
    function half(z){
      const pole=z*sign>0?'nN':'nS';
      return path(P,[[0,15,0],[0,0,z],[0,-15,0]],pole+' loop-pole',true);
    }
    let s=half(-137)+path(P,ring,'wr thick')+flow(P,ring);
    for(const t of [Math.PI/2,Math.PI*1.5]) s+=head(P,at(t-sign*.33),at(t),'cf',20);
    s+=label(P,at(.20),it('I'),'tI',31,0);
    s+=half(137);
    const poles=label(P,[0,0,147*sign],'N','tN bd',0,-12)
      +label(P,[0,0,-147*sign],'S','tS bd',0,-12);
    s+=tx(480,52,'从正面看：'+(sign>0?'逆时针':'顺时针'),'tx cj',38);
    // A face-on field symbol anchors the statement to the observer in the question.
    const symbol='<circle class="fl" cx="298" cy="562" r="18"/>'+(sign>0?'<circle class="fa" cx="298" cy="562" r="5"/>':'<path class="xm" d="M290 554l16 16m0 -16l-16 16"/>');
    return s+tags(poles+symbol+tx(523,576,sign>0?'N 极朝向观察者':'N 极背向观察者','tB cj bd',38));
  }
  install('exloop','主视图',[1.08,.22,.28,1.18,-.38,.55],loopNeedle);

  function forces(L,sol) {
    let s='';
    L.flows={m:L.x};
    for(const [idx,center,name] of [[1,255,'甲'],[2,713,'乙']]){
      const P=project(L.st,center,263), key='F'+idx;
      const half=305*L.p.l;
      // B is directed away from the front (-z); with I along +x the force is +y.
      for(const x of (idx===1?[-145,-87,-29,29,87,145]:[-116,0,116]))
        s+=arrow(P,[x,0,86],[x,0,-86],'fl','fa',10);
      const wire=[[-half,0,0],[half,0,0]];
      s+=path(P,wire,'wr thick')+flow(P,wire)+head(P,[half-40,0,0],[half,0,0],'cf',14)
        +label(P,[half,0,0],it('I'),'tI',18,28,36);
      s+=forceVector(center,263,key,sol,136*Math.cos(L.st.pitch));
      s+=label(P,[-143,0,-90],it('B'),'tB',-6,-12,36)+tx(center,58,name,'tx cj',38);
    }
    return s;
  }
  install('fil','主视图',[.51,.54,.26,.85,.24,.82],forces);

  function fluxGrid(L,{cos,sin}){
    const r=100*Math.sqrt(L.p.S/.2);
    // One uniform lattice in the yz plane. Scaling both spacings by 1/√B
    // makes the number of field lines per unit area proportional to B.
    const spacing=40*Math.sqrt(.5/L.p.B), extent=145;
    function offsets(step){
      const n=Math.floor(extent/step);
      return Array.from({length:2*n+1},(_,i)=>(i-n)*step);
    }
    const rows=offsets(spacing).map(y=>({y,cut:cos>0?-y*sin/cos:Infinity,
      crosses:cos>0 && Math.abs(y)<r*cos}));
    return {r,rows,depths:offsets(2*spacing),extent};
  }
  function fluxAngles(P,L,{theta,cos,sin},showNormal){
    const origin=[0,0,0], sine=L.st.formula==='sin';
    let marks='';
    if(showNormal){
      const tip=[128*cos,128*sin,0];
      marks+='<g class="flux-normal">'+arrow(P,origin,tip,'inks','ink',12)
        +label(P,tip,'法线','tx cj',2,-13,32)+'</g>';
    }
    if(!sine && theta===0) return marks;
    // The normal points at +θ from B. The in-plane ray points at −α.
    const end=sine?theta-Math.PI/2:theta;
    const at=(t,r)=>[r*Math.cos(t),r*Math.sin(t),0];
    const alphaDegrees=90-Math.round(L.x);
    const arc=path(P,samples(24,t=>at(t,52),0,end),'gy');
    const guide=sine?path(P,[origin,at(end,83)],'gy dash'):'';
    return marks+'<g class="flux-angle">'+arrow(P,origin,[85,0,0],'fl','fa',8)+guide+arc+
      label(P,at(end/2,78),sine?it('α')+' = '+alphaDegrees+'°':it('θ'),'tx',15,sine?29:-11,31)+'</g>';
  }
  function fluxHit(P,x,y,z){
    const [u,v]=P([x,y,z]);
    return '<circle class="fa flux-hit" data-field-y="'+n1(y)+'" cx="'+n1(u)+'" cy="'+n1(v)+'" r="3.6"/>';
  }
  function flatFlux(L,sol,{r,rows},showNormal){
    const P=([x,y])=>[465+x,210-y], top=[-r*sol.sin,r*sol.cos,0], bottom=[r*sol.sin,-r*sol.cos,0];
    const xp=250;
    let field='',hits='';
    for(const row of rows){
      field+=arrow(P,[-415,row.y,0],[412,row.y,0],'fl','fa',11);
      if(row.crosses) hits+=fluxHit(P,row.cut,row.y,0);
    }
    const guides=path(P,[top,[xp,top[1],0]],'acs thin')+path(P,[bottom,[xp,bottom[1],0]],'acs thin');
    return field+label(P,[412,rows.at(-1).y,0],it('B'),'tB',24,-9)
      +element('Sp',guides+path(P,[[xp,top[1],0],[xp,bottom[1],0]],'acs')+label(P,[xp,bottom[1],0],it('S')+'′','tA',24,27))
      +element('Phi',path(P,[top,bottom],'space-face',false,'style="stroke-width:6"')+hits+label(P,bottom,it('S'),'tx',-15,28))
      +fluxAngles(P,L,sol,showNormal);
  }
  function flux(L,sol) {
    const grid=fluxGrid(L,sol), showNormal=L.syncNormalButton();
    if(L.st.flat) return flatFlux(L,sol,grid,showNormal);
    const {cos:c,sin:s}=sol, {r,rows,depths,extent}=grid, xp=216, reach=302;
    const face=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[-u*r*s,u*r*c,v*r]);
    const shadow=face.map(([,y,z])=>[xp,y,z]);
    const projectAtOrigin=project(L.st,0,0);
    const height=Math.abs(projectAtOrigin([reach,0,0])[1])+Math.abs(projectAtOrigin([0,extent,0])[1])
      +Math.abs(projectAtOrigin([0,0,extent])[1]);
    const scale=Math.min(1.15,170/height);
    const P=point=>{
      const [x,y]=projectAtOrigin(point);
      return [466+x*scale,214+y*scale];
    };
    const eyeX=-Math.sin(L.st.yaw)*Math.cos(L.st.pitch), eyeY=Math.sin(L.st.pitch);
    const faceSide=c*eyeX+s*eyeY;
    const field=['','',''];
    let crossings='';
    // Partition each straight line for occlusion without moving any grid point.
    for(const z of depths) for(const {y,cut,crosses} of rows){
      const stops=[-reach,xp,reach];
      if(cut>-reach && cut<reach && cut!==xp) stops.push(cut);
      stops.sort((a,b)=>a-b);
      for(let k=1;k<stops.length;k++){
        const start=stops[k-1],end=stops[k],mid=(start+end)/2;
        const front=(c*mid+s*y)*faceSide>=0;
        const layer=mid>xp ? (eyeX>=0?2:0) : (eyeX>=0?0:1)+Number(front);
        const a=[start,y,z],b=[end,y,z];
        field[layer]+=path(P,[a,b],'space-field');
        if(end===reach) field[layer]+=head(P,[-reach,y,z],b,'fa',9);
      }
      if(crosses && Math.abs(z)<r) crossings+=fluxHit(P,cut,y,z);
      if(Math.abs(eyeX)>.9999){
        const [u,v]=P([0,y,z]);
        field[2]+='<circle class="fl" cx="'+n1(u)+'" cy="'+n1(v)+'" r="7"/>';
        field[2]+=eyeX>0?'<circle class="fa" cx="'+n1(u)+'" cy="'+n1(v)+'" r="2.5"/>'
          :'<path class="xm" d="M'+n1(u-4)+' '+n1(v-4)+'l8 8m0 -8l-8 8"/>';
      }
    }
    let guides='';
    for(let i=0;i<4;i++) guides+=path(P,[face[i],shadow[i]],'space-guide');
    const lowest=points=>points.reduce((a,b)=>P(a)[1]>=P(b)[1]?a:b);
    const surface=element('Phi',path(P,face,'space-face',true)+crossings+label(P,lowest(face),it('S'),'tx',-16,29));
    const projection=element('Sp',path(P,shadow,'space-shadow',true)+label(P,lowest(shadow),it('S')+'′','tA',18,29));
    return field[0]+(eyeX>=0?surface:projection)+guides+field[1]+(eyeX>=0?projection:surface)+field[2]
      +fluxAngles(P,L,sol,showNormal)+label(P,[reach,rows.at(-1).y,0],it('B'),'tB',24,-9);
  }
  const fluxView=[-.65,.11];
  install('flux','主视图',fluxView,flux);
  install('exturn','主视图',fluxView,flux);

  function rail(L) {
    const {length,halfGap:z,unitsPerMetre,crossings}=railGeometry;
    const screen=project(L.st,360,215), P=([x,y,depth])=>screen([x-232,y,depth]);
    const bar=unitsPerMetre*L.x, fieldHeight=38;
    let below='', above='';
    for(const [x,depth] of crossings){
      const crossing=[x,0,depth], bottom=[x,-fieldHeight,depth];
      below+=arrow(P,crossing,bottom,'space-field rail-field-below','fa',7);
      above+=path(P,[[x,fieldHeight,depth],crossing],'space-field rail-field');
      const [cx,cy]=P(crossing);
      above+='<circle class="fa rail-crossing" cx="'+n1(cx)+'" cy="'+n1(cy)+'" r="3"/>';
    }
    let s=below+path(P,[[0,0,-z],[bar,0,-z],[bar,0,z],[0,0,z]],'space-area',true)+above
      +path(P,[[length,0,-z],[0,0,-z],[0,0,z],[length,0,z]],'wr rail-guide');
    const [gx,gy]=P([0,0,0]);
    s+='<circle class="space-top" cx="'+n1(gx)+'" cy="'+n1(gy)+'" r="20"/>'+tx(gx,gy+9,'G','tx',26);
    s+=path(P,[[bar,0,-z-14],[bar,0,z+14]],'acs')
      +label(P,[bar,0,z+14],'A','tx',8,37)
      +label(P,[bar,0,-z-14],'B','tx',0,-12)
      +label(P,[0,0,-z],'C','tx',-17,-12)
      +label(P,[0,0,z],'D','tx',-19,36)
      +label(P,[length,fieldHeight,-z/2],it('B'),'tB',24,-10);
    return s+dial(L,838,210,82);
  }
  install('rail','俯视图',[.48,.60,.29,.65,.40,.78],rail);

  function magnet(L) {
    const P=project(L.st,349,205), r=77, start=99, pitch=18, turns=8;
    const at=t=>[start+t/tau*pitch,-r*Math.cos(t),-r*Math.sin(t)];
    let back='',front='';
    for(let i=0;i<turns;i++){
      back+=path(P,samples(24,at,i*tau,i*tau+Math.PI),'space-wire-back');
      front+=path(P,samples(24,at,i*tau+Math.PI,(i+1)*tau),'space-wire-front');
    }
    const tip=-69+10*L.x, split=tip-120, tail=tip-240, hh=24, hw=26;
    let block='';
    for(const [a,b,cls] of [[tail,split,'south'],[split,tip,'north']]){
      block+=path(P,[[a,-hh,hw],[b,-hh,hw],[b,hh,hw],[a,hh,hw]],'space-pole '+cls,true)
        +path(P,[[a,hh,hw],[b,hh,hw],[b,hh,-hw],[a,hh,-hw]],'space-pole cap '+cls,true);
    }
    // Positive yaw views the left end of the magnet.
    block+=path(P,[[tail,hh,hw],[tail,-hh,hw],[tail,-hh,-hw],[tail,hh,-hw]],'space-pole cap south',true)
      +label(P,[tail+59,0,hw],'S','space-pole-letter',0,11,36)
      +label(P,[split+59,0,hw],'N','space-pole-letter',0,11,36);
    let leads='';
    for(const [t,y,x] of [[0,384,878],[turns*tau,351,799]]){
      const [ex,ey]=P(at(t));
      leads+='<path class="wr" d="M'+n1(ex)+' '+n1(ey)+'V'+y+'H'+x+'V279"/>';
    }
    return leads+back+block+front+dial(L,838,210,82);
  }
  install('mag2','主视图',[.46,.26,.23,.76,.09,.43],magnet);

  // Textbook Fig. 13.3-3: A lies inside B. Only A has a battery, switch and rheostat.
  function nested(L,flat) {
    const P=project(flat?{yaw:0,pitch:0}:L.st,420,164);
    const A=t=>[52*Math.cos(t+Math.PI),-35+142*t/(6*tau),52*Math.sin(t+Math.PI)];
    const B=t=>[100*Math.cos(t),-67+108*t/(6*tau),100*Math.sin(t)];
    function winding(f,nearSecond,nearClass,farClass) {
      let near='',far='';
      for(let i=0;i<6;i++){
        const h=i*tau, a=samples(22,f,h,h+Math.PI), b=samples(22,f,h+Math.PI,h+tau);
        near+=path(P,nearSecond?b:a,nearClass);
        far+=path(P,nearSecond?a:b,farClass);
      }
      return {near,far};
    }
    const inner=winding(A,true,'space-inner','space-inner back');
    const outer=winding(B,false,'space-wire-front','space-wire-back');
    const point=p=>P(p).map(n1).join(' ');
    const aHigh=point(A(6*tau)),aLow=point(A(0)),bHigh=point(B(6*tau)),bLow=point(B(0));
    const toBattery='M'+aHigh+'H72V342H115';
    const toSwitch='M'+aLow+'H283V269H393V342H244';
    const on=L.st.sw;
    const circuitA='<g class="circuit-a"><path class="wr" d="'+toBattery+'M142 342H187'+toSwitch+'"/>'+
      '<path class="flow" data-b="m" d="'+toSwitch+'M187 342H142M115 342H72V'+n1(P(A(6*tau))[1])+'H'+n1(P(A(6*tau))[0])+'"/>'+
      '<path class="wr" d="M117 317V367"/><path class="wr thick" d="M138 330V354"/>'+
      '<path class="wr" d="M187 342L'+(on?'244 342':'239 315')+'"/>'+
      '<circle class="ink" cx="187" cy="342" r="5"/><circle class="ink" cx="244" cy="342" r="5"/>'+
      parts.resBox(321,342,77)+'<g class="varr"><line x1="275" y1="375" x2="354" y2="316"/><polygon points="365,308 357,324 349,315"/></g></g>';
    const circuitB='<path class="wr" d="M'+bHigh+'H681V311H800V279M'+bLow+'V375H878V279"/>';
    L.flows={m:(L.st.Ia||0)*4};
    return circuitA+circuitB+outer.far+inner.far+inner.near+outer.near
      +label(P,[-55,111,0],'A','tI bd',-21,-8)
      +label(P,[106,55,0],'B','tx bd',18,0)+dial(L,838,210,82);
  }
  labs.ab.svg=L=>nested(L,true);
  install('ab','主视图',[.31,.38,.12,.60,.16,.66],L=>nested(L,false));

  // Two transverse components, with E(y) × B(z) along the direction of propagation (+x).
  function wave(L) {
    const flat=L.st.flat, P=project(flat?{yaw:0,pitch:0}:L.st,487,212);
    const wavelength=309, phase=L.st.phase||0;
    function fields(x) {
      const a=110*Math.sin(tau*(x+280)/wavelength-phase);
      return [[x,a,0],[x,0,a]];
    }
    let s=arrow(P,[-365,0,0],[421,0,0],'wr','ink',13)
      +label(P,[421,0,0],it('c'),'tx',18,24);
    const ends=[[],[]];
    for(let i=0;i<=160;i++){
      const f=fields(-280+i*620/160);
      for(let k=0;k<2;k++) ends[k].push(f[k]);
    }
    for(let x=-280;x<=340;x+=wavelength/12){
      const f=fields(x);
      s+=path(P,[[x,0,0],f[0]],'rw sp');
      if(!flat) s+=path(P,[[x,0,0],f[1]],'bw sp');
      else if(Math.abs(f[1][2])>1){
        const [u,v]=P([x,0,0]);
        const r=3+6*Math.abs(f[1][2])/110;
        s+='<circle class="fl" cx="'+n1(u)+'" cy="'+n1(v)+'" r="'+n1(r)+'" style="fill:var(--paper);stroke-width:2"/>';
        s+=f[1][2]>0?'<circle class="fa" cx="'+n1(u)+'" cy="'+n1(v)+'" r="2.5"/>'
          :path(P,[[x-3,-3,0],[x+3,3,0]],'fl')+path(P,[[x-3,3,0],[x+3,-3,0]],'fl');
      }
    }
    s+=path(P,ends[0],'rw');
    const O=[-346,0,0],e=[-346,106,0],b=[-346,0,112];
    s+=arrow(P,O,e,'rw','cf')+label(P,e,it('E'),'tI',-23,14);
    s+=flat?tx(810,345,it('B')+'：⊙ 朝向观察者　⊗ 背向观察者','tB cj',28,'end')
      :path(P,ends[1],'bw')+arrow(P,O,b,'bw','fa')+label(P,b,it('B'),'tB',-14,36);
    const a=P([-280,0,0]), z=P([-280+wavelength,0,0]);
    // Two periods fill the window at every frequency. This scale bar gives the
    // physical length of one period, including when the range spans many decades.
    const y=367, exp=api.sci(3e8/10**L.x).replace(/<sup>(.*?)<\/sup>/,'<tspan baseline-shift="super" font-size="21">$1</tspan>');
    s+='<path class="gy" d="M'+n1(a[0])+' '+(y-7)+'v14m0 -7H'+n1(z[0])+'m0 -7v14"/>';
    return s+tx((a[0]+z[0])/2,y+42,it('λ')+' = '+exp+' m','tx',32)
      +tx(912,45,bandOf(10**L.x),'tx cj',36,'end');
  }
  labs.wave.btns=[{k:'playing',label:'播放波形',on:'暂停波形'}];
  install('wave','主视图',[-.46,.37,-.65,-.20,.18,.43],wave);
  labs.wave.tick=function(L,dt){
    if(!L.st.playing) return;
    L.st.elapsed=(L.st.elapsed||0)+dt;
    if(L.st.elapsed<1/24) return;
    L.st.phase=((L.st.phase||0)+L.st.elapsed*1.7)%tau;L.st.elapsed=0;
    // Only the illustration moves. The table and the frequency stay at their readings.
    L.svg.innerHTML=L.c.svg(L);
  };

  // The worked example stays a full-width slide, with the figure anchored in its original text object.
  // Find the current SVG after editor migration, duplication, undo or reopening an export.
  return function prismActivity(slide) {
    const state={step:0};
    let current=null;
    const view=[-.58,.37,-1.18,-.40,.24,.82];
    function draw(){
      const P=project(state,305,226);
      const v={C:[-66,-55,-55],N:[-66,65,-55],E:[54,65,-55],F:[54,-55,-55],
               D:[-66,-55,105],M:[-66,65,105]};
      const faces=[['MNCD',1],['NEFC',2],['MEFD',3]];
      let s='';
      for(const [name,step] of faces){
        s+=path(P,[...name].map(k=>v[k]),state.step===step?'space-prism-selected':'space-prism-face',true);
      }
      if(state.step===3){
        s+=path(P,[...faces[0][0]].map(k=>v[k]),'space-shadow',true);
        for(const [a,b] of [['E','N'],['F','C']]) s+=path(P,[v[a],v[b]],'space-guide');
      }
      for(const [k,dx,dy] of [['M',-15,-10],['N',-15,-9],['E',17,-7],['F',16,19],['D',-12,29],['C',-4,31]])
        s+=label(P,v[k],it(k),'tx',dx,dy,43);
      const axes=[['x',[174,-55,-55]],['y',[-66,136,-55]],['z',[-66,-55,186]]];
      for(const [k,tip] of axes){
        s+=arrow(P,v[{x:'F',y:'N',z:'D'}[k]],tip,'gy','ink',7)+label(P,tip,it(k),'tx',k==='z'?-15:9,k==='y'?-6:20,38);
      }
      s+=arrow(P,[-25,-122,92],[113,-122,92],'acs','acf',11)+label(P,[67,-122,92],it('B'),'tA',0,28);
      current.innerHTML='<title>拖动转动三棱柱 · 双击还原</title>'+s;
    }
    function sync(){
      const svg=slide.querySelector('svg[data-prism]');
      if(!svg) return;
      if(svg!==current){
        current=svg;
        svgCamera(svg,state,view,draw,()=>!slide.closest('.edit-mode'));
      }
      draw();
    }
    sync();
    return {onStep({step,editing}){state.step=editing?0:step;sync();}};
  };
};
