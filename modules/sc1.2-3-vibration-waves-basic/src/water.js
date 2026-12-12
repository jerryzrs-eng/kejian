;(() => {
  'use strict';
  // Top views of the ripple tank, textbook §3.3–3.4.
  const ink='#17364c', teal='#047669', blue='#235ba2', orange='#cf521f';
  const {cos,sin,sqrt,abs,PI}=Math, tau=2*PI, deg=PI/180;
  // The slide overview uses cloneNode, which omits canvas pixels. Keep a
  // self-contained image in the slide and reuse it when a page is copied.
  function diagram(alt,paint){
    let src;
    return function(host){
      if(!src){
        const g=view();
        paint(g);
        src=g.canvas.toDataURL('image/jpeg',.98);
      }
      const img=new Image();
      img.alt=alt; img.draggable=false; img.src=src;
      img.style.cssText='display:block;width:100%;height:100%;object-fit:contain';
      host.replaceChildren(img);
    };
  }
  function view(){
    const el=document.createElement('canvas');
    el.width=1530; el.height=975;
    const g=el.getContext('2d',{alpha:false});
    g.scale(1.5,1.5);
    g.fillStyle='white'; g.fillRect(0,0,1020,650);
    g.lineCap=g.lineJoin='round';
    return g;
  }
  function title(g,x,y,txt,color=ink,sz=32){
    g.save();
    g.font='700 '+sz+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    g.textAlign='center'; g.textBaseline='middle';
    g.strokeStyle='rgba(255,255,255,.94)'; g.lineWidth=8;
    g.strokeText(txt,x,y); g.fillStyle=color; g.fillText(txt,x,y);
    g.restore();
  }
  function path(g,p,color,width,halo=0){
    g.beginPath();
    for(let i=0;i<p.length;i+=2){
      if(i===0) g.moveTo(p[i],p[i+1]); else g.lineTo(p[i],p[i+1]);
    }
    if(halo){ g.strokeStyle='rgba(255,255,255,.92)'; g.lineWidth=width+halo; g.stroke(); }
    g.strokeStyle=color; g.lineWidth=width; g.stroke();
  }
  function dot(g,x,y,r,fill){
    g.beginPath(); g.arc(x,y,r,0,tau);
    g.fillStyle=fill; g.fill(); g.lineWidth=3.5; g.strokeStyle='white'; g.stroke();
  }
  function arrow(g,x,y,X,Y,color,tip=1){
    const d=Math.hypot(X-x,Y-y);
    g.save(); g.translate(x,y); g.rotate(Math.atan2(Y-y,X-x));
    path(g,[0,0,tip===1?d-13:d,0],color,7,5);
    g.translate(d*tip,0);
    g.beginPath(); g.moveTo(0,0);g.lineTo(-30,-13);g.lineTo(-25,0);g.lineTo(-30,13);g.closePath();
    g.strokeStyle='white';g.lineWidth=4;g.stroke();g.fillStyle=color;g.fill();
    g.restore();
  }
  function normal(g,y0,y1){
    g.setLineDash([13,11]); path(g,[510,y0,510,y1],ink,3.5,4); g.setLineDash([]);
    title(g,510,y0-34,'法线',ink,30);
  }
  function board(g,x,y,w){
    g.save();g.translate(x,y);
    const grad=g.createLinearGradient(0,0,0,26);
    [[0,'#183449'],[.11,'#688497'],[.16,'#f4f8fa'],[.32,'#ccd8e0'],
      [.73,'#899fab'],[.78,'#486277'],[1,'#314b5e']].forEach(([v,c])=>grad.addColorStop(v,c));
    g.fillStyle=grad; g.fillRect(0,0,w,26);
    g.strokeStyle=ink; g.lineWidth=1.5; g.strokeRect(0,0,w,26);
    for(const q of [16,w-16]){
      g.beginPath(); g.arc(q,11,5,0,tau); g.fillStyle='#687c89';g.fill();
      g.strokeStyle='#d8e6eb';g.stroke();path(g,[q-2,13,q+2,9],ink,2);
    }
    g.restore();
  }

  // Refraction in the tank projects narrow bright bands at each crest.
  // Use a lookup table so the four static views can mount together.
  function lightTable(rgb){
    const table=new Float32Array(6147);
    for(let i=0;i<=2048;i++){
      const a=(i-1024)/1024, light=Math.max(0,a);
      const gloss=.48*light+.51*light**12;
      for(let c=0;c<3;c++) table[i*3+c]=rgb[c]+(255-rgb[c])*gloss
        +Math.min(0,a)*[96,68,47][c]-[23,18,11][c]*Math.min(0,a)**4;
    }
    return table;
  }
  const deep=lightTable([161,212,230]), shallow=lightTable([184,230,218]);
  function water(g,X,Y,w,h,field,boundary=Infinity){
    const buf=document.createElement('canvas');
    buf.width=w;buf.height=h;
    const c=buf.getContext('2d'), img=c.createImageData(w,h), data=img.data;
    let n=0;
    for(let y=0;y<h;y++){
      const table=Y+y<boundary?deep:shallow;
      for(let x=0;x<w;x++){
        const a=field(x+X,y+Y);
        const i=3*Math.min(2048,Math.max(0,Math.round(a*1024)+1024));
        const shade=6*sin(.016*x+.021*y)+3*cos(.026*x-.015*y)+1.5*cos(.046*y+.055*x)
          -9*((x/w-.5)**2+(y/h-.5)**2);
        data[n++]=table[i]+shade;data[n++]=table[i+1]+shade*.79;
        data[n++]=table[i+2]+shade*.53;data[n++]=255;
      }
    }
    c.putImageData(img,0,0);
    g.drawImage(buf,X,Y);
  }
  // Plane waves in a finite-width beam, tapered parallel to the wavefronts.
  function beam(a,lambda,w){
    const s=sin(a), c=cos(a), k=tau/lambda;
    return (x,y)=>{
      const q=(x*c-y*s)/w;
      return cos(k*(x*s+y*c))*Math.exp(-(q*q*q*q));
    };
  }
  window.BasicScenes.reflect=diagram('水槽俯视图。入射波在直挡板处反射，两条传播方向线分居法线两侧，各与法线成40度。',g=>{
    const y0=535, a=40*deg, slope=Math.tan(a);
    const wave=beam(a,68,134);
    // Mirroring the incident phase gives a rigid boundary at the board.
    water(g,26,20,968,y0-20,(x,y)=>{
      const u=x-510,v=y-y0;
      return wave(u,v)+wave(u,-v);
    });
    board(g,25,y0,970);
    normal(g,90,y0);
    const dx=(y0-93)*slope;
    arrow(g,510-dx,93,510,y0,blue,.56);
    arrow(g,510,y0,510+dx,93,teal,.59);
    for(const side of [-1,1]){
      g.beginPath();
      g.arc(510,y0,108,-PI/2+side*.055,-PI/2+side*a,side<0);
      g.strokeStyle='white'; g.lineWidth=9; g.stroke();
      g.strokeStyle=orange; g.lineWidth=5; g.stroke();
      title(g,510+side*167*sin(a/2),y0-167*cos(a/2),'40°',orange,34);
    }
    dot(g,510,y0,8,orange);
    title(g,510-dx,55,'入射波',blue,34);
    title(g,510+dx,55,'反射波',teal,34);
    title(g,510,602,'直挡板');
  });

  window.BasicScenes.refract=diagram('水波从深水区斜射入浅水区，传播方向向法线偏折，相邻波峰的间距变小。',g=>{
    const y0=326, a=51*deg, b=26*deg;
    // Equal tangential wave numbers keep every wavefront joined at the step.
    const L=86, l=L*sin(b)/sin(a), w=155;
    const enter=beam(a,L,w), leave=beam(b,l,w*cos(b)/cos(a));
    water(g,26,20,968,610,(x,y)=>(y<y0?enter:leave)(x-510,y-y0),y0);
    path(g,[26,y0,994,y0],ink,3,3);
    normal(g,90,607);
    arrow(g,510-(y0-78)*Math.tan(a),78,510,y0,blue,.56);
    arrow(g,510,y0,510+(602-y0)*Math.tan(b),602,teal,.68);
    dot(g,510,y0,8,orange);
    title(g,190,49,'入射波',blue);
    title(g,737,594,'折射波',teal);
    title(g,885,110,'深水区',blue,36);
    title(g,885,550,'浅水区',teal,36);
    title(g,883,y0-33,'分界线',ink,29);
    // Brackets span two consecutive model crests along the local wave vector.
    function spacing(theta,d,off,len,x,y,words){
      const s=sin(theta), c=cos(theta);
      g.save();
      g.translate(510+s*d+c*off,y0+c*d-s*off);
      g.rotate(PI/2-theta);
      path(g,[0,-13,0,13],orange,4,5);
      path(g,[len,-13,len,13],orange,4,5);
      path(g,[0,0,len,0],orange,4,4);
      g.restore();
      title(g,x,y,words,orange,30);
    }
    spacing(a,-3*L,-91,L,163,269,'波长较长');
    spacing(b,4*l,112,l,843,475,'波长较短');
  });

  // A phase-matched row of secondary sources across the aperture.
  // Prefix integrals of the 2-D Huygens kernel keep the cost linear in pixels.
  function slit(width,rows,gap,lambda){
    const result=new Float32Array(width*rows);
    const limit=(width+gap)/2, sum=new Float64Array(limit+1), quad=new Float64Array(limit+1);
    for(let z=1;z<rows;z++){
      for(let u=0;u<limit;u++){
        const r=sqrt(z*z+(u+.5)**2);
        const wt=(.5+.5*z/r)/sqrt(lambda*r), phase=tau*r/lambda-PI/4;
        sum[u+1]=sum[u]+wt*cos(phase);
        quad[u+1]=quad[u]+wt*sin(phase);
      }
      // Compare the shapes of the wavefronts. Normalize each row's contrast
      // by its peak amplitude so radial spreading does not obscure distant crests.
      let maxPower=0;
      for(let x=0;x<=width/2;x++){
        const lo=x-gap/2;
        const a=sum[x+gap/2]-(lo<0?-sum[-lo]:sum[lo]);
        const b=quad[x+gap/2]-(lo<0?-quad[-lo]:quad[lo]);
        maxPower=Math.max(maxPower,a*a+b*b);
        result[z*width+width/2-x]=a;
        if(x<width/2) result[z*width+width/2+x]=a;
      }
      const peak=sqrt(maxPower);
      for(let x=0;x<width;x++) result[z*width+x]/=peak;
    }
    return result;
  }
  window.BasicScenes.diffract=diagram('波长相同的平面水波从上向下通过宽缝和窄缝。宽缝后主要沿原方向传播，窄缝后波面向两侧明显展开。',g=>{
    const w=470, L=40, Y=241, end=625;
    for(const [x,gap] of [[25,6*L],[525,L/2]]){
      const mid=x+w/2, side=(w-gap)/2;
      const out=slit(w,end-Y,gap,L);
      const pattern=(px,py)=>{
        if(py<=Y) return cos(tau*(py-Y)/L);
        return out[(py-Y)*w+(px-x)];
      };
      water(g,x,82,w,end-82,pattern);
      board(g,x,Y-26,side);board(g,mid+gap/2,Y-26,side);
      arrow(g,mid,99,mid,200,blue);
      const narrow=gap<L;
      title(g,mid,40,narrow?'窄缝（半个波长）':'宽缝（6 个波长）',narrow?orange:ink,32);
    }
  });

  window.BasicScenes.interference=diagram('等振幅、同频、同相的两列水波叠加。颜色表示合振幅，深色处振动强，浅色处振动弱。',g=>{
    const w=968,h=520,c=152,Y=325,L=116;
    const buf=document.createElement('canvas');
    buf.width=w;buf.height=h;
    const ctx=buf.getContext('2d'),img=ctx.createImageData(w,h);
    const pale=[242,251,251], dark=[17,103,148];
    const tone=t=>pale.map((v,i)=>Math.round(v+(dark[i]-v)*t**1.45));
    const ramp=Array.from({length:512},(_,i)=>tone(i/511));
    // |A1+A2|/(2A) for equal amplitude and phase at the sources.
    // This depends on path difference only. It is not a displacement snapshot.
    let p=0;
    for(let j=0;j<h;j++){
      const v=j-h/2;
      for(let i=0;i<w;i++){
        const u=i-w/2;
        const dr=sqrt((u+c)**2+v*v)-sqrt((u-c)**2+v*v);
        const col=ramp[Math.round(511*abs(cos(PI*dr/L)))];
        img.data[p++]=col[0];img.data[p++]=col[1];img.data[p++]=col[2];img.data[p++]=255;
      }
    }
    ctx.putImageData(img,0,0);g.drawImage(buf,26,Y-h/2);
    title(g,510,30,'两个同频、同相的波源',ink,31);
    for(const side of [-1,1]){
      const x=510+side*c;
      for(const r of [24,32]){
        g.beginPath();g.arc(x,Y,r,0,tau);
        g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3;g.stroke();
      }
      dot(g,x,Y,14,ink);
      title(g,x,Y+64,side<0?'波源 1':'波源 2',ink,28);
    }
    // M lies on the bisector. N lies on the hyperbola |r1-r2|=3λ/2.
    const a=.75*L, ym=163, yn=182;
    const xn=510+a*sqrt(1+(yn-Y)**2/(c*c-a*a));
    path(g,[510,ym,455,120,351,120],orange,4,5);
    path(g,[xn,yn,735,120,843,120],ink,4,5);
    dot(g,510,ym,9,orange); dot(g,xn,yn,9,ink);
    title(g,278,119,'加强点',orange,32);title(g,914,119,'减弱点',ink,32);
    const scale=g.createLinearGradient(430,0,730,0);
    for(let i=0;i<=20;i++) scale.addColorStop(i/20,'rgb('+tone(i/20).join(',')+')');
    g.fillStyle=scale;g.fillRect(430,609,300,20);
    g.strokeStyle='#94adba';g.lineWidth=1;g.strokeRect(430,609,300,20);
    title(g,286,618,'合振幅',ink,30);title(g,394,618,'小',ink,28);title(g,766,618,'大',ink,28);
  });
})();
