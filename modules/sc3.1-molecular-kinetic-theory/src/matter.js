Courseware.molecularMatter = function(g) {
  const {ink,muted,acc,paper,card,line,label,stroke,circle,rect,arrow,sub,tabs,progress,annotation,image}=g;
  const r0='r'+sub('0');
  function cylinders(lab) {
    function vessel(cx,level,name) {
      const y=488-level*3.3;
      let body=rect(cx-63,y,126,488-y,'var(--acc-bg)',0)+stroke(cx-63,y,cx+63,y,acc,3);
      for(let n=10;n<=100;n+=10){
        const yy=488-n*3.3;
        body+=stroke(cx+39,yy,cx+64,yy,muted,2);
        if(n===50||n===100)body+=label(cx+82,yy+10,n,36,'start',muted);
      }
      return body+`<path d="M${cx-65} 112v376q0 10 12 10h106q12 0 12 -10V112" fill="none" stroke="${ink}" stroke-width="4"/>`+
        label(cx,580,name)+label(cx,83,'mL',32,'middle',muted);
    }
    return lab.tab==='before'?vessel(243,50,'水')+vessel(669,50,'酒精'):vessel(462,96,'混合液')+label(462,651,'液面在 100 mL 刻度以下');
  }
  const {potential,force}=Courseware.molecularPhysics;
  function interaction(lab) {
    const q=lab.x, eq=Math.abs(q-1)<1e-6, dom=lab.key==='review'?10.25:2.7,energy=lab.key==='potential'||(lab.key==='review'&&lab.tab==='energy');
    const x=r=>86+780*r/dom, cy=422;
    const y=(v)=>cy-v*(energy?135:20);
    const fun=energy?potential:force;
    const a=130,b=130+(q/dom)*650+42;
    let s=circle(a,105,21,muted)+circle(b,105,21,acc)+label(a,61,'A')+label(b,61,'B');
    if(!eq){
      // Positive force is repulsive, directed to the right on B.
      const length=Math.sign(force(q))*Math.min(86,Math.abs(force(q))*20);
      s+=arrow(b,105,b+length,105,ink)+arrow(a,105,a-length,105,ink);
    }
    let path='',drawing=false;
    for(let k=0;k<=1000;k++){
      const t=.78+(dom-.78)*k/1000,py=y(fun(t));
      if(py<229||py>585){drawing=false;continue;}
      path+=(drawing?'L':'M')+x(t).toFixed(1)+' '+py.toFixed(1);drawing=true;
    }
    s+=arrow(86,592,86,215,muted,3)+arrow(70,cy,904,cy,muted,3)+label(54,cy+39,'O',35)+
      label(74,189,energy?'E'+sub('p'):'F',40)+label(919,cy+38,'r',40)+
      `<path d="${path}" fill="none" stroke="${acc}" stroke-width="5"/>`+
      stroke(x(1),cy,x(1),cy+8,muted,2)+label(x(1),cy-19,r0,36)+
      `<path d="M${x(q)} 240V580" stroke="${muted}" stroke-width="2" stroke-dasharray="5 8"/>`;
    const yy=y(fun(q));
    if(yy>=225&&yy<=593)s+=circle(x(q),yy,9,acc);
    return s+label(480,666,eq?'平衡位置':q<1?'分子间作用力表现为斥力':'分子间作用力表现为引力');
  }
  function distance(def,max){return {name:'距离',sep:'　',min:.9,max,step:.01,big:1,def,fmt:q=>q.toFixed(2)+' <i>r</i><sub>0</sub>'};}
  function evidence(lab){
    if(lab.tab==='atoms')return image('graphite',230,45,500,476)+label(480,602,'石墨表面原子的排列');
    if(lab.tab==='motion')return image('egg',108,32,744,496)+label(480,602,'酱油的色素进入蛋清');
    return circle(344,268,36,muted)+circle(620,268,36,acc)+arrow(344,268,445,268,ink)+arrow(620,268,519,268,ink)+label(480,500,'分子稍离开平衡位置时的相互吸引');
  }
  function football(lab) {
    const t=lab.x/100,rolling=lab.tab==='roll';
    const cx=rolling?225+460*t:480,cy=295,r=118,angle=rolling?460*t/r:0;
    let s=stroke(62,cy+r+4,898,cy+r+4,line,4)+`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${card}" stroke="${muted}" stroke-width="5"/>`;
    // A mark fixed to the shell rotates by the no-slip rolling angle.
    s+=circle(cx+r*Math.sin(angle),cy-r*Math.cos(angle),9,muted);
    for(let i=0;i<22;i++){
      // Exact straight chords with specular reflections in a circular cavity.
      const halfAngle=.52+(i%5)*.19, inc=2*halfAngle, speed=3+i%4;
      const phase=t*speed+i*.58, k=Math.floor(phase), f=phase-k;
      const a=i*2.399+k*inc,b=a+inc,rr=r-10;
      s+=circle(cx+rr*((1-f)*Math.cos(a)+f*Math.cos(b)),cy+rr*((1-f)*Math.sin(a)+f*Math.sin(b)),4.2,acc);
    }
    return s+label(480,553,rolling?'足球向右滚动':'足球整体静止');
  }
  return {
    mixture:{h:700,tabs:tabs(['before','混合前'],['after','混合后']),svg:cylinders},
    force:{h:710,x:distance(1,2.5),svg:interaction},
    evidence:{h:690,tabs:tabs(['atoms','石墨'],['motion','扩散'],['force','拉伸']),svg:evidence},
    potential:{h:710,x:distance(2.5,2.5),svg:interaction},
    review:{h:710,x:distance(.9,10),tabs:tabs(['force','作用力'],['energy','分子势能']),svg:interaction},
    internal:{h:650,x:progress(),tabs:tabs(['roll','滚动'],['still','静止']),svg:football},
    phase:{h:690,tabs:tabs(['liquid','水滴'],['vapor','水蒸气']),svg(lab){
      let s=rect(83,71,794,455,card,14,line), liquid=lab.tab==='liquid';
      for(let i=0;i<44;i++){
        const a=i*2.4,rad=Math.sqrt(i)*10;
        const x=liquid?480+Math.cos(a)*rad:114+((i*233)%725),y=liquid?456+Math.sin(a)*rad:108+((i*179)%380);
        s+=circle(x,y,8,acc);
      }
      return s+label(480,615,liquid?'15 ℃　水滴':'15 ℃　水蒸气');
    }}
  };
};
