Courseware.molecularStatistics = function(g) {
  const {ink,muted,acc,paper,card,line,label,stroke,circle,rect,arrow,sub,sup,tabs,progress,annotation}=g;
  const speedData=Courseware.molecularPhysics.oxygen;
  // Independent left/right choices at each of eight peg rows.
  function makeBoard(seed) {
    return Array.from({length:256},()=>{
      let x=0;
      return Array.from({length:9},(_,row)=>{
        if(row){seed=(Math.imul(seed,1664525)+1013904223)>>>0;x+=seed<2147483648?-1:1;}
        return x;
      });
    });
  }
  function galton(lab){
    const paths=lab.st.paths,single=lab.tab==='one',total=single?1:paths.length;
    const released=lab.x/100*total,n=Math.floor(released),bins=Array(9).fill(0);
    for(let i=0;i<n;i++)bins[(paths[i][8]+8)/2]++;
    const h=34, dx=37;
    let s='';
    for(let row=0;row<8;row++)for(let j=0;j<=row;j++)s+=circle(480+(2*j-row)*dx,69+row*h,5.5,muted);
    // A common vertical scale avoids renormalising a different sample on each frame.
    for(let i=0;i<9;i++){
      const x=480+(2*i-8)*dx;
      s+=stroke(x-dx,360,x-dx,582,line,2)+label(x,629,bins[i],36);
      if(single && bins[i])s+=circle(x,571,9,acc);
      if(!single)s+=rect(x-dx+6,578-bins[i]*2.25,2*dx-12,bins[i]*2.25,acc,2);
    }
    s+=stroke(480+9*dx,360,480+9*dx,582,line,2)+stroke(480-9*dx,581,480+9*dx,581,muted);
    if(n<total){
      const u=(released-n)*9,row=Math.min(8,Math.floor(u)),f=u-row;
      const x=480+paths[n][row]*dx, y=69+row*h, touch=14.5;
      if(row===8){
        s+=circle(x,y-touch+(571-y+touch)*f*f,9,acc);
      }else{
        const direction=paths[n][row+1]-paths[n][row],arc=Math.PI/3;
        // The ball rolls around the peg and drops onto the next peg without crossing either.
        if(f<.35){
          const theta=arc*f/.35;
          s+=circle(x+direction*touch*Math.sin(theta),y-touch*Math.cos(theta),9,acc);
        }else{
          const u=(f-.35)/.65,offset=touch*Math.sin(arc);
          s+=circle(x+direction*(offset+(dx-offset)*u),y-touch*Math.cos(arc)+(h-touch+touch*Math.cos(arc))*u*u,9,acc);
        }
      }
    }
    return s;
  }
  // A planar view of a hard-disc gas. Store snapshots so seeking and replay agree.
  function gasHistory() {
    const count=24,rad=8,dt=1/90,particles=[];
    for(let i=0;i<count;i++){
      const angle=i*2.39996,speed=69+i%5*20;
      particles.push({x:145+i%6*118,y:126+Math.floor(i/6)*95,vx:speed*Math.cos(angle),vy:speed*Math.sin(angle)});
    }
    const frames=[];
    for(let frame=0;frame<=900;frame++){
      if(frame%3===0)frames.push(particles.map(p=>[p.x,p.y,p.vx,p.vy]));
      for(const p of particles){
        p.x+=dt*p.vx;p.y+=dt*p.vy;
        for(const [pos,vel,lo,hi] of [['x','vx',99,861],['y','vy',88,482]]){
          if(p[pos]<lo||p[pos]>hi){p[pos]=p[pos]<lo?2*lo-p[pos]:2*hi-p[pos];p[vel]=-p[vel];}
        }
      }
      for(let i=0;i<count;i++)for(let j=i+1;j<count;j++){
        const a=particles[i],b=particles[j],dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy);
        if(dist===0||dist>=2*rad)continue;
        const nx=dx/dist,ny=dy/dist,closing=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
        const shift=(2*rad-dist)/2;
        a.x-=nx*shift;a.y-=ny*shift;b.x+=nx*shift;b.y+=ny*shift;
        if(closing>0){a.vx-=closing*nx;a.vy-=closing*ny;b.vx+=closing*nx;b.vy+=closing*ny;}
      }
    }
    return frames;
  }
  const history=gasHistory();
  function gas(lab){
    const index=Math.round(lab.x*3),p=history[index];
    let s=rect(90,79,780,412,card,6,line);
    let points=history.slice(0,index+1).map(frame=>frame[0].slice(0,2).map(x=>x.toFixed(1)).join(',')).join(' ');
    s+=annotation(`<polyline points="${points}" fill="none" stroke="${acc}" stroke-width="2.5" opacity=".64"/>`);
    for(let i=0;i<p.length;i++)s+=circle(p[i][0],p[i][1],8,i?muted:acc);
    return s+label(480,591,'两次碰撞之间的运动');
  }
  function oxygen(lab) {
    const both=lab.tab==='both',ix=Math.round(lab.x),base=465;
    const col=75,x=i=>132+i*col,y=v=>base-v*14;
    let s=label(86,78,'分子数占总数的百分比',36,'start');
    for(let t=0;t<=25;t+=5)s+=stroke(87,y(t),890,y(t),line,2)+label(68,y(t)+9,String(t),36,'end',muted);
    const primary=lab.tab==='warm'?1:0;
    for(let i=0;i<10;i++){
      const groups=both?[0,1]:[primary];
      for(const k of groups){
        const w=both?24:41,x0=x(i)+(both?(k?1:-1)*14:0)-w/2;
        s+=rect(x0,y(speedData[k][i]),w,speedData[k][i]*14,k===0&&both?muted:acc,2);
      }
      s+=label(x(i),base+39,String(i*100),36);
    }
    s+=label(480,base+95,'速率区间下限（m·s'+sup('−1')+'）',36);
    const bin=ix===9?'900 及以上':ix*100+'～'+(ix+1)*100;
    s+=label(480,base+160,bin+' m·s'+sup('−1')+'　'+(both?'0 ℃　'+speedData[0][ix].toFixed(1)+'%　　100 ℃　'+speedData[1][ix].toFixed(1)+'%':speedData[primary][ix].toFixed(1)+'%'),36);
    s+=stroke(x(ix)-28,base+5,x(ix)+28,base+5,acc,5);
    if(both)s+=rect(605,48,24,24,muted,2)+label(642,71,'0 ℃',36,'start')+rect(735,48,24,24,acc,2)+label(771,71,'100 ℃',36,'start');
    return s;
  }
  function impulse(lab) {
    const phase=lab.tab, x=phase==='hit'?729:480;
    let s=rect(750,110,32,380,muted,2)+circle(x,296,21,acc);
    if(phase==='hit'){
      s+=arrow(721,296,574,296,ink)+arrow(755,296,892,296,acc)+label(612,248,'F')+label(842,248,'F′');
    }else{
      const dir=phase==='before'?1:-1;
      s+=arrow(x+dir*27,296,x+dir*177,296,acc)+label(x+dir*104,246,dir===1?'mv':'−mv');
    }
    return s+arrow(135,506,314,506,muted,3)+label(221,558,'正方向',32)+label(480,635,{before:'碰前',hit:'碰撞中',after:'碰后'}[phase]);
  }
  function beans(lab){
    const single=lab.tab==='one',high=lab.tab==='high',t=lab.x/100,top=high?70:205,plate=469,fallTime=.26*Math.sqrt((plate-top)/(plate-205));
    let s=stroke(218,plate,744,plate,ink,9)+rect(350,plate+8,260,124,card,12,line);
    let impact=0,retained=0;
    const N=single?1:100;
    for(let i=0;i<N;i++){
      const released=single?0:i*.0062,age=(t-released)/fallTime;
      if(age<0)continue;
      const x=single?480:263+(i*149%430),r=single?12:6;
      if(age<=1)s+=circle(x,top+(plate-r-top)*age*age,r,acc);
      else{
        // Beans are retained by the pan after the fall.
        const sinceImpact=(age-1)*fallTime;
        // Summed short load pulses and the weight of retained beans drive a qualitative dial.
        impact+=Math.sqrt((plate-top)/(plate-205))*Math.exp(-sinceImpact/.035);
        retained++;
        const height=single?0:Math.floor(i/46)*9;
        s+=circle(x,plate-r-height,r,acc);
      }
    }
    const fraction=Math.min(1, .22*impact + retained*.0035);
    const centerX=480,centerY=572,r=74,theta=Math.PI*(1-fraction);
    s+=`<path d="M406 572a74 74 0 0 1 148 0" fill="none" stroke="${muted}" stroke-width="3"/>`;
    for(let j=0;j<=8;j++){
      const a=Math.PI*j/8,cs=Math.cos(a),sn=Math.sin(a);
      s+=stroke(centerX+r*cs,centerY-r*sn,centerX+(r-9)*cs,centerY-(r-9)*sn,muted,2);
    }
    s+=arrow(centerX,centerY,centerX+(r-12)*Math.cos(theta),centerY-(r-12)*Math.sin(theta),acc,4);
    return s+label(480,655,single?'一颗豆粒':high?'连续豆流 · 提高下落高度':'连续豆流 · 相同下落高度');
  }
  function pressure(lab){
    const mode=lab.tab,compact=mode==='compress',hot=mode==='heat',time=lab.x/100;
    const w=compact?435:730,x0=111,y0=99,h=378,N=36,speed=hot?1.7:1;
    let s=rect(x0,y0,w,h,card,4,line)+rect(x0+w-1,y0,14,h,muted,1);
    const bounce=(pos,len)=>{let u=((pos%(2*len))+2*len)%(2*len);return Math.min(u,2*len-u);};
    for(let i=0;i<N;i++){
      const theta=i*2.399,dx=(i%7+5)*35*speed*time,xx=bounce(((i*97)%718)/718*(w-18)+dx*Math.cos(theta),w-18);
      const yy=bounce((i*103)%(h-18)+dx*Math.sin(theta),h-18);
      s+=circle(x0+9+xx,y0+9+yy,6,acc);
    }
    return s+label(480,593,{base:'初态',heat:'体积不变，温度升高',compress:'温度不变，体积减小'}[mode]);
  }
  function kinetic(lab) {
    // Use textbook population fractions to compare the same two oxygen samples.
    const hot=lab.tab==='warm',data=speedData[hot?1:0];
    let s=label(480,90,'氧气分子的速率分布');
    data.forEach((pct,i)=>{
      s+=rect(120+i*73,415-pct*12,52,pct*12,acc,3);
    });
    return s+arrow(108,417,880,417,muted,3)+label(870,468,'速率',32)+label(480,538,hot?'100 ℃':'0 ℃')+
      annotation(label(480,620,hot?'这团氧气的分子平均动能较大':'这团氧气的分子平均动能较小',36));
  }
  return {
    galton:{h:672,tabs:tabs(['one','跟随一颗'],['many','连续投放']),x:progress('投放进度',100,'%',8),init(l){l.st.seed=914;l.st.paths=makeBoard(l.st.seed);},svg:galton,
      btns:[{k:'retry',label:'重新投放',act:true}],restart(l){l.st.paths=makeBoard(++l.st.seed);}},
    gas:{h:650,x:progress(),tag:'显示路径',svg:gas},
    oxygen:{h:680,tabs:tabs(['cold','0 ℃'],['warm','100 ℃'],['both','叠加比较']),x:{name:'第',sep:' ',unit:'组',min:0,max:9,step:1,big:1,def:0,fmt:v=>String(Math.round(v)+1)},noSweep:true,svg:oxygen},
    impulse:{h:675,tabs:tabs(['before','碰前'],['hit','碰撞中'],['after','碰后']),svg:impulse},
    beans:{h:675,tabs:tabs(['one','一颗'],['many','连续'],['high','提高高度']),x:progress(),svg:beans},
    pressure:{h:666,tabs:tabs(['base','初态'],['heat','定容升温'],['compress','等温压缩']),x:progress(),svg:pressure},
    kinetic:{h:660,tabs:tabs(['cold','0 ℃'],['warm','100 ℃']),tag:'比较平均动能',svg:kinetic}
  };
};
