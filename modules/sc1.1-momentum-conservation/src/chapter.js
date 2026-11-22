Courseware.chapters["sc1.1-momentum-conservation"]=function(api){
'use strict';
var {$,$$,go,indexOf,fmt,f1,f2,sci,niceStep,tickTxt,it,n1,ah,tx,numTxt,f0,plot}=api;
/* ================= 通用工具 ================= */
/* ================= 函数图像 ================= */

/* ================= 方向语义：沿坐标轴正方向为红，负方向为蓝 ================= */
function sgn(v){return v>1e-9?'P':v<-1e-9?'M':'Z';}
function su(s,cj){return '<tspan font-size="68%" dy="10"'+(cj?' class="cj"':'')+'>'+s+'</tspan><tspan dy="-10">​</tspan>';}
function sb(b,s,cj){return it(b)+su(s,cj);}
function vec(x,y,len,lab,o){o=o||{};var a=Math.abs(len),d=len<0?-1:1,c=sgn(len),hs=Math.min(o.hs||15,a*.5),s='';
  if(a<2) return '';
  s+='<path class="a'+c+'" style="stroke-width:'+(o.w||6)+'" d="M'+n1(x)+' '+n1(y)+'H'+n1(x+len-d*hs*1.3)+'"/>'+ah(x+len-d*hs,y,d>0?0:180,hs,'f'+c);
  if(lab) s+=tx(x+len/2+(o.lx||0),y+(o.ly||-20),lab,'t'+c,o.fs||38);
  return s;}
function cvec(cx,y,len,lab,o){return vec(cx-len/2,y,len,lab,o);}
function xaxis(y,x0,x1){return '<path class="wr" style="stroke-width:3" d="M'+x0+' '+y+'H'+x1+'"/>'+ah(x1+8,y,0,12,'ink')+tx(x1+36,y+12,it('x'),'tx',38);}
function spring(x0,x1,y){var d='M'+n1(x0)+' '+y,k,L=x1-x0;for(k=0;k<10;k++) d+='L'+n1(x0+L*(k+.5)/10)+' '+(y+(k%2?11:-11));return '<path class="wr" style="stroke-width:3" d="'+d+'L'+n1(x1)+' '+y+'"/>';}
function cart(cx,ty,hw,lab,key,wh){var top=ty-(wh?24:0)-62,s='<g class="el" data-el="'+key+'"><rect class="bdy" x="'+n1(cx-hw)+'" y="'+top+'" width="'+n1(2*hw)+'" height="62" rx="7"/>';
  if(wh) s+='<circle class="whl" cx="'+n1(cx-hw*.55)+'" cy="'+(ty-14)+'" r="12.5"/><circle class="whl" cx="'+n1(cx+hw*.55)+'" cy="'+(ty-14)+'" r="12.5"/>';
  return s+tx(cx,top+43,lab,'tx',36)+'</g>';}

/* ================= 一维两物体相互作用：碰撞（弹性 / 粘连）与弹开 ================= */
var CAPS=['碰撞前','碰撞中','碰撞后'],PU=it('p')+'（kg·m/s）',TX={min:0,max:4,step:0.02,def:0,dec:2,name:'<i>t</i>',unit:'s',time:1,big:10};
function tbFit(P){
  var M=P.m1+P.m2,du=P.u1-P.u2,e=P.mode==='st'?0:1,T=P.T=P.T||4,tc=P.tc=P.tc||(P.mode==='bu'?0.6:1.4),ta=T-tc,k,lo,hi,x0=40,x1=920,b0,dv;
  if(P.mode==='bu'){P.v1=P.u1-P.J/P.m1;P.v2=P.u2+P.J/P.m2;}
  else if(P.w1!=null){P.v1=P.w1;P.v2=P.w2;}
  else{P.v1=(P.m1*P.u1+P.m2*P.u2-P.m2*e*du)/M;P.v2=(P.m1*P.u1+P.m2*P.u2+P.m1*e*du)/M;}
  P.b=P.mode==='st'?30:36;b0=P.b0=P.mode==='bu'?8:P.b;
  for(k=P.kmax||400;k>2;k*=.97){
    lo=Math.max(x0+b0+2*P.h1+k*P.u1*tc,x0+b0+2*P.h1-k*P.v1*ta,x0+k*P.u2*tc,x0-k*P.v2*ta);
    hi=Math.min(x1+b0+k*P.u1*tc,x1+b0-k*P.v1*ta,x1-2*P.h2+k*P.u2*tc,x1-2*P.h2-k*P.v2*ta);
    if(lo<=hi) break;}
  P.k=k;P.c=(lo+hi)/2;
  dv=P.mode==='bu'?P.J*(1/P.m1+1/P.m2):du;
  P.tau=Math.min(ta*.8,(P.mode==='bu'?2*(P.b-b0):P.mode==='st'?2*P.b:1.8*P.b)/(k*dv));
  return P;}
function tbKin(P,t){
  var tc=P.tc,ta=P.tau,s=(t-tc)/ta,g,G,ph;
  if(s<=0){g=0;G=0;ph=0;}else if(s>=1){g=1;G=t-tc-ta/2;ph=2;}else{g=(1-Math.cos(Math.PI*s))/2;G=ta*(s/2-Math.sin(Math.PI*s)/(2*Math.PI));ph=1;}
  return {ph:ph,f:ph===1?Math.sin(Math.PI*s):0,v1:P.u1+(P.v1-P.u1)*g,v2:P.u2+(P.v2-P.u2)*g,
    x1:P.c-P.b0-P.h1+P.k*(P.u1*(t-tc)+(P.v1-P.u1)*G),x2:P.c+P.h2+P.k*(P.u2*(t-tc)+(P.v2-P.u2)*G)};}
function tbDraw(P,K,o){
  var ty=262,wh=o.wh!==false,top=ty-(wh?24:0)-62,mid=top+31,xa=K.x1+P.h1,xb=K.x2-P.h2,ay=top-28,s='<path class="trk" d="M20 '+ty+'H940"/>';
  if(o.axis) s+=xaxis(ty+56,60,866)+tx(60,ty+104,it('O'),'tx',38);
  if(P.mode==='st') s+='<path class="wr" d="M'+n1(xa)+' '+mid+'H'+n1(xb)+'"/>';
  else s+=spring(xa,Math.min(xa+P.b,xb),mid);
  if(o.cord&&K.ph===0) s+='<path class="gy" d="M'+n1(xa-6)+' '+(top+12)+'H'+n1(xb+6)+'"/>';
  s+=cart(K.x1,ty,P.h1,o.n1,o.k1,wh)+cart(K.x2,ty,P.h2,o.n2,o.k2,wh);
  var p=o.arr==='p',qm=Math.max(Math.abs(P.u1*(p?P.m1:1)),Math.abs(P.v1*(p?P.m1:1)),Math.abs(P.u2*(p?P.m2:1)),Math.abs(P.v2*(p?P.m2:1)))||1,ka=100/qm;
  if(o.joint&&K.ph===2) s+=cvec((K.x1+K.x2)/2,ay,K.v1*ka,o.lab(2,K));
  else s+=cvec(K.x1,ay,K.v1*(p?P.m1:1)*ka,o.lab(0,K))+cvec(K.x2,ay,K.v2*(p?P.m2:1)*ka,o.lab(1,K));
  if(o.force&&K.f>0.02){var fl=96*K.f,d1=P.v1<P.u1?-1:1;s+=cvec(K.x1,ty+44,d1*fl,o.f1,{ly:54})+cvec(K.x2,ty+44,-d1*fl,o.f2,{ly:54});}
  if(o.caps) s+=tx(30,58,o.caps[K.ph],o.capc||'tg cj',38,'start');
  if(o.cap2) s+=tx(30,ty+122,o.cap2(K),'tx',38,'start');
  return s;}
function tbT(L){return L.c.x&&L.c.x.time?L.x:(L.st.t||0);}
function playAct(L,k){stopSweep(L);L.st.t=0;L.st.run=k==='reset'?0:1;updateLab(L,'btn');}
function playTick(L,dt,T){if(!L.st.run) return;L.st.t=(L.st.t||0)+dt;if(L.st.t>=T){L.st.t=T;L.st.run=0;}updateLab(L,'slide');}
function tbLab(o){
  var c=Object.assign({h:420,tag:'揭晓规律',cw:[200,265]},o);
  function PK(L){if(o.sync) o.sync(L);var P=o.P(L);P.T=o.T||4;tbFit(P);return [P,tbKin(P,tbT(L))];}
  c.calc=function(L){var a=PK(L);return o.vals(a[0],a[1],L);};
  c.svg=function(L){var a=PK(L);return tbDraw(a[0],a[1],o.draw(L,a[0],a[1]));};
  if(!o.x){c.act=o.act||playAct;c.tick=function(L,dt){playTick(L,dt,o.T||4);};}
  return c;}
function vlab(i,K,j){return K.ph===1?'':i===2?it('v')+(j||''):sb('v',i+1)+(K.ph===2?'′':'');}
function mvlab(a,b){return function(i,K){var n=i?b:a;return K.ph===1?'':it('m')+su(n)+it('v')+su(n)+(K.ph===2?'′':'');};}
var LABS={};

/* ---- 1.1 两个摆球的碰撞 ---- */
LABS.pend={h:560,tabs:[['eq','质量相等'],['big','C 球质量较大']],btns:[{k:'go',label:'▶ 释放',act:1}],
  reset:function(L){var s=L.st;s.tab=L.tab;s.a=-0.61;s.wa=0;s.b=0;s.wb=0;s.ph=0;s.run=0;s.fa=0;s.fb=1;},
  init:function(L){this.reset(L);},
  act:function(L){this.reset(L);L.st.run=1;updateLab(L,'btn');},
  tick:function(L,dt){var s=L.st,n,h=dt/8,r,w;if(!s.run) return;
    for(n=0;n<8;n++){
      if(!s.fa){s.wa-=9*Math.sin(s.a)*h;s.a+=s.wa*h;}
      if(!s.fb){s.wb-=9*Math.sin(s.b)*h;s.b+=s.wb*h;}
      if(s.ph===0&&s.a>=0){r=L.tab==='big'?2:1;w=s.wa;s.a=0;s.wa=(r-1)/(r+1)*w;s.wb=2*r/(r+1)*w;s.fb=0;s.ph=1;if(s.wa<1e-6){s.wa=0;s.fa=1;}}
      else if(s.ph===1){if(!s.fa&&s.wa<=0) s.fa=1;if(!s.fb&&s.wb<=0) s.fb=1;}}
    if(s.fa&&s.fb) s.run=0;updateLab(L,'drag');},
  svg:function(L){var s=L.st;if(s.tab!==L.tab) this.reset(L);
    var l=400,px=444,py=50,r=36,big=L.tab==='big',o='<path class="wr thick" d="M300 '+py+'H660"/><path class="gy dash" d="M120 '+n1(py+l*Math.cos(0.61))+'H880"/>';
    function ball(ox,a,lab,dk){var x=ox+l*Math.sin(a),y=py+l*Math.cos(a);
      return '<path class="wr" style="stroke-width:2.5" d="M'+ox+' '+py+'L'+n1(x)+' '+n1(y)+'"/><circle class="bdy'+(dk?' dk':'')+'" cx="'+n1(x)+'" cy="'+n1(y)+'" r="'+r+'"/>'+tx(x,y+13,lab,dk?'tpp':'tx',38);}
    return o+ball(px,s.a,big?'C':'A',big)+ball(px+2*r,s.b,'B');}};

/* ---- 1.1 两辆小车的碰撞数据（教材表格） ---- */
var SEEK=[[0.519,0.519,0.628,0.307],[0.519,0.718,0.656,0.265],[0.718,0.519,0.572,0.321]];
LABS.seek=tbLab({tag:'核对计算',resetTagsOnTab:true,tabs:[['0','第 1 次'],['1','第 2 次'],['2','第 3 次']],btns:[{k:'go',label:'▶ 碰撞',act:1}],cw:[175,245],
  rows:[{k:'pa',name:'碰前 <i>m</i><sub>1</sub><i>v</i>',unit:'kg·m/s',cls:'acc',rel:'基本不变',compareWith:'pb'},{k:'pb',name:'碰后 (<i>m</i><sub>1</sub>+<i>m</i><sub>2</sub>)<i>v</i>′',unit:'kg·m/s',cls:'acc'},
        {k:'ea',name:'碰前动能之和',unit:'J',cls:'term',rel:'减少',compareWith:'eb'},{k:'eb',name:'碰后动能之和',unit:'J',cls:'term'}],
  sync:function(L){if(L.st.tab!==L.tab){L.st.tab=L.tab;L.st.t=0;L.st.run=0;}},
  P:function(L){var d=SEEK[+L.tab];return {m1:d[0],m2:d[1],u1:d[2],u2:0,w1:d[3],w2:d[3],mode:'st',h1:10+80*d[0],h2:10+80*d[1]};},
  vals:function(P,K,L){var d=SEEK[+L.tab];return {pa:d[0]*d[2],pb:(d[0]+d[1])*d[3],ea:.5*d[0]*d[2]*d[2],eb:.5*(d[0]+d[1])*d[3]*d[3]};},
  draw:function(L){var d=SEEK[+L.tab];return {n1:sb('m','1'),n2:sb('m','2'),joint:1,
    lab:function(i,K){return K.ph===1?'':i===2?it('v')+'′':i?'':it('v');},
    cap2:function(K){
      var before=it('v')+' = '+d[2].toFixed(3)+' m/s';
      if(K.ph!==2) return before;
      return before+'　　'+it('v')+'′ = '+d[3].toFixed(3)+' m/s';
    },
    capc:'tx',caps:[0,1,2].map(function(){return sb('m','1')+' = '+d[0].toFixed(3)+' kg　　'+sb('m','2')+' = '+d[1].toFixed(3)+' kg';})};}});

/* ---- 1.1 动量与动能 ---- */
LABS.pdef={h:420,cw:[200,265],x:{min:-6,max:6,step:0.1,def:3,name:'<i>v</i>',unit:'m/s'},p:{m:2},defs:[['m','<i>m</i>','kg',1,4,1]],tag:'揭晓规律',graph:['p','ek'],
  rows:[{k:'p',name:'动量 <i>p</i>',unit:'kg·m/s',cls:'acc',rel:'<i>mv</i>',f:f2,sg:1},
        {k:'ek',name:'动能 <i>E</i><sub>k</sub>',unit:'J',cls:'term',rel:'<span class="fr"><span>1</span><span>2</span></span><i>mv</i><sup>2</sup>',f:f2}],
  yl:{p:PU,ek:sb('E','k')+'（J）'},xl:it('v')+'（m/s）',
  calc:function(L){var m=L.p.m,v=L.x;return {p:m*v,ek:.5*m*v*v};},
  svg:function(L){var m=L.p.m,v=L.x,r=30+9*m;
    return cvec(480,74,v*36,it('v'))+'<g class="el" data-el="p"><circle class="bdy" cx="480" cy="170" r="'+r+'"/>'+tx(480,183,it('m'),'tx',38)+'</g>'+
      cvec(480,282,m*v*16,it('p'),{ly:52})+xaxis(382,60,866);}};

/* ---- 例题：碰墙、击球 ---- */
function hitLab(c){var r=30,xs=170,xw=760-r,vm=Math.max(c.v,-c.v2),si=380*c.v/vm,so=-380*c.v2/vm,t1=(xw-xs)/si,T=t1+.25+(xw-xs)/so;
  return {h:560,btns:[{k:'go',label:'▶ 播放',act:1}],tag:'动量的变化',act:playAct,tick:function(L,dt){playTick(L,dt,T);},
    svg:function(L){var t=L.st.t||0,x=xs+si*t,v=c.v,sq=0,s='',p=c.m*c.v,p2=c.m*c.v2,kp=560/(p-p2),x0=320-p2*kp,after=t>=t1+.25;
      if(t>=t1){x=xw;v=0;sq=Math.sin(Math.PI*Math.min(1,(t-t1)/.25))*.28;}
      if(after){x=xw-so*(t-t1-.25);v=c.v2;}
      s+=c.bat?'<rect class="bdy dk" x="762" y="42" width="28" height="216" rx="14" transform="rotate(7 776 150)"/>':
        '<rect class="gf" x="760" y="30" width="44" height="240"/><path class="gy" d="M760 30V270"/>';
      s+=xaxis(250,90,680);
      s+='<ellipse class="bdy" cx="'+n1(x+r*sq)+'" cy="150" rx="'+n1(r*(1-sq))+'" ry="'+n1(r*(1+sq*.6))+'"/>';
      s+=cvec(x,92,v*110/vm,it('v')+(after?'′':''));
      function row(y,lab,val){return tx(40,y+13,lab+' = '+val.toFixed(1).replace('-','−'),'tx',38,'start');}
      s+='<path class="gy dash" d="M'+n1(x0)+' 318V528"/>'+tx(920,548,'kg·m/s','tg',30,'end');
      s+=row(350,it('p'),p)+vec(x0,350,p*kp);
      s+='<g'+(after?'':' class="tgo"')+'>'+row(425,it('p')+'′',p2)+vec(x0,425,p2*kp)+'</g>';
      s+='<g class="tgo"><path class="gy dash" d="M'+n1(x0+p*kp)+' 362V500M'+n1(x0+p2*kp)+' 437V500"/>'+row(500,'Δ'+it('p'),p2-p)+vec(x0+p*kp,500,(p2-p)*kp)+'</g>';
      return s;}};}
LABS.wall=hitLab({m:0.1,v:6,v2:-6});
LABS.bat=hitLab({m:0.18,v:25,v2:-45,bat:1});

/* ---- 1.2 恒力的冲量 ---- */
LABS.imp={h:420,cw:[200,265],x:{min:0,max:4,step:0.1,def:0,name:'Δ<i>t</i>',unit:'s'},p:{F:2,m:2,v:1},
  defs:[['F','<i>F</i>','N',-3,3,1],['m','<i>m</i>','kg',1,4,1],['v','<i>v</i>','m/s',-3,3,1]],tag:'揭晓规律',graph:['I','p2'],
  rows:[{k:'p',name:'初动量 <i>p</i>',unit:'kg·m/s',cls:'term',rel:'不变',f:f2,sg:1},{k:'I',name:'冲量 <i>F</i>Δ<i>t</i>',unit:'N·s',cls:'term',rel:'∝ Δ<i>t</i>',f:f2,sg:1},
        {k:'p2',name:'末动量 <i>p</i>′',unit:'kg·m/s',cls:'acc',rel:'<i>p</i> + <i>F</i>Δ<i>t</i>',f:f2,sg:1}],
  yl:{I:it('F')+'Δ'+it('t')+'（N·s）',p2:it('p')+'′ / (kg·m/s)'},xl:'Δ'+it('t')+'（s）',
  calc:function(L){var p=L.p;return {p:p.m*p.v,I:p.F*L.x,p2:p.m*p.v+p.F*L.x};},
  svg:function(L){var p=L.p,t=L.x,v=p.v+p.F*t/p.m,off=-((p.v*t+.5*p.F/p.m*t*t)*40)%80,s='',d='',x;
    for(x=off-80;x<960;x+=80) if(x>24&&x<936) d+='M'+n1(x)+' 300V318';
    s+='<path class="trk" d="M20 300H940"/><path class="gy" d="'+d+'"/>';
    s+='<g class="el" data-el="p2"><rect class="bdy" x="400" y="208" width="160" height="90" rx="7"/>'+tx(480,266,it('m'),'tx',38)+'</g>';
    s+=cvec(480,150,v*28,it('v')+(t>0?'′':''));
    if(p.F) s+='<g class="el" data-el="I">'+vec(p.F>0?562:398,253,p.F*46,it('F'))+'</g>';
    return s;}};

/* ---- 1.2 缓冲：Δp 一定，Δt 越长，力越小 ---- */
LABS.cushion={h:420,x:{min:0.05,max:0.5,step:0.01,def:0.05,dec:2,name:'Δ<i>t</i>',unit:'s'},p:{dp:0.8},defs:[['dp','Δ<i>p</i>','kg·m/s',0.4,1.2,0.2]],tag:'揭晓规律',graph:['F'],cw:[200,245],
  rows:[{k:'dp',name:'动量变化量 Δ<i>p</i>',unit:'kg·m/s',cls:'term',rel:'不变',f:f2},
        {k:'F',name:'平均合力大小 <i>F</i>',unit:'N',cls:'acc',rel:'<span class="fr"><span>Δ<i>p</i></span><span>Δ<i>t</i></span></span>',f:f2}],
  yl:{F:it('F')+'（N）'},xl:'Δ'+it('t')+'（s）',
  calc:function(L){return {dp:L.p.dp,F:L.p.dp/L.x};},
  svg:function(L){var F=L.p.dp/L.x,ox=120,oy=350,kx=1300,ky=7.6,s='',d='',i,t;
    function X(t){return ox+t*kx;} function Y(f){return oy-f*ky;}
    for(i=1;i<=5;i++) s+='<path class="gy" d="M'+X(i/10)+' '+oy+'v10"/>'+tx(X(i/10),oy+44,(i/10).toFixed(1),'tg',28);
    for(i=10;i<=40;i+=10) s+='<path class="gy" d="M'+ox+' '+Y(i)+'h-10"/>'+tx(ox-18,Y(i)+10,i,'tg',28,'end');
    s+='<path class="wr" style="stroke-width:3" d="M'+ox+' 34V'+oy+'H900"/>'+ah(ox,22,-90,12,'ink')+ah(912,oy,0,12,'ink')+tx(ox+30,40,it('F')+'（N）','tx',34,'start')+tx(918,oy-18,it('t')+'（s）','tx',34,'end');
    s+='<g class="el" data-el="F"><rect class="acb" x="'+ox+'" y="'+n1(Y(F))+'" width="'+n1(L.x*kx)+'" height="'+n1(F*ky)+'"/></g>';
    for(i=0;i<=60;i++){t=L.x*i/60;d+=(i?'L':'M')+n1(X(t))+' '+n1(Y(Math.PI/2*F*Math.sin(Math.PI*i/60)));}
    return s+'<path class="wr" d="'+d+'"/>';}};

/* ---- 1.3 相互作用的两个物体：B 追上 A ---- */
LABS.deriv=tbLab({x:TX,p:{m1:3,m2:1,v1:1,v2:4},
  defs:[['m1','<i>m</i><sub>1</sub>','kg',1,5,1],['m2','<i>m</i><sub>2</sub>','kg',1,5,1],['v1','<i>v</i><sub>1</sub>','m/s',0,2,0.5],['v2','<i>v</i><sub>2</sub>','m/s',3,6,0.5]],graph:['pA','pB','sum'],
  rows:[{k:'pA',name:'A：<i>m</i><sub>1</sub><i>v</i><sub>1</sub>',unit:'kg·m/s',gt:'A 的动量',cls:'term',rel:'变化',f:f2,sg:1},
        {k:'pB',name:'B：<i>m</i><sub>2</sub><i>v</i><sub>2</sub>',unit:'kg·m/s',gt:'B 的动量',cls:'term',rel:'变化',f:f2,sg:1},
        {k:'sum',name:'动量之和',unit:'kg·m/s',cls:'acc',rel:'不变',f:f2,sg:1}],
  yl:{pA:PU,pB:PU,sum:PU},xl:it('t')+'（s）',
  P:function(L){var p=L.p;return {m1:p.m2,m2:p.m1,u1:p.v2,u2:p.v1,mode:'el',h1:40+8*p.m2,h2:40+8*p.m1};},
  vals:function(P,K){return {pA:P.m2*K.v2,pB:P.m1*K.v1,sum:P.m1*K.v1+P.m2*K.v2};},
  draw:function(){return {k1:'pB',k2:'pA',n1:'B',n2:'A',arr:'p',force:1,f1:sb('F','2'),f2:sb('F','1'),caps:CAPS,lab:mvlab('2','1')};}});

/* ---- 1.3 弹簧使静止小车分开 ---- */
LABS.law=tbLab({T:3.4,btns:[{k:'go',label:'▶ 烧断细线',act:1},{k:'reset',label:'<span class="rsi">↺</span> 复位',act:1}],p:{m1:1,m2:2},defs:[['m1','<i>m</i><sub>1</sub>','kg',1,4,1],['m2','<i>m</i><sub>2</sub>','kg',1,4,1]],
  rows:[{k:'p1',name:'<i>m</i><sub>1</sub><i>v</i><sub>1</sub>',unit:'kg·m/s',cls:'term',rel:'变化',f:f2,sg:1},{k:'p2',name:'<i>m</i><sub>2</sub><i>v</i><sub>2</sub>',unit:'kg·m/s',cls:'term',rel:'变化',f:f2,sg:1},
        {k:'sum',name:'总动量',unit:'kg·m/s',cls:'acc',rel:'不变',f:f2,sg:1}],
  P:function(L){var p=L.p;return {m1:p.m1,m2:p.m2,u1:0,u2:0,mode:'bu',J:Math.sqrt(6/(1/p.m1+1/p.m2)),h1:40+8*p.m1,h2:40+8*p.m2};},
  vals:function(P,K){return {p1:P.m1*K.v1,p2:P.m2*K.v2,sum:P.m1*K.v1+P.m2*K.v2};},
  draw:function(){return {k1:'p1',k2:'p2',n1:sb('m','1'),n2:sb('m','2'),arr:'p',cord:1,lab:function(i,K){return K.ph===2?it('m')+su(i+1)+it('v')+su(i+1):'';}};}});

/* ---- 1.3 例题 1：货车碰撞后结合 ---- */
LABS.truck=tbLab({x:TX,graph:['v1','v2','sum'],tag:'',cw:[130,320],
  rows:[{k:'v1',name:'货车 1 的速度',unit:'m/s',cls:'term',f:f2,sg:1},{k:'v2',name:'货车 2 的速度',unit:'m/s',cls:'term',f:f2,sg:1},
        {k:'sum',name:'总动量',unit:'× 10<sup>4</sup> kg·m/s',cls:'acc',f:f2,sg:1}],
  yl:{v1:it('v')+'（m/s）',v2:it('v')+'（m/s）',sum:it('p')+'（10<tspan baseline-shift="super" font-size="68%">4</tspan> kg·m/s）'},xl:it('t')+'（s）',
  P:function(){return {m1:1.8,m2:2.2,u1:2,u2:0,mode:'st',h1:66,h2:80};},
  vals:function(P,K){return {v1:K.v1,v2:K.v2,sum:P.m1*K.v1+P.m2*K.v2};},
  draw:function(){return {k1:'v1',k2:'v2',n1:sb('m','1'),n2:sb('m','2'),joint:1,axis:1,lab:function(i,K){return K.ph===1?'':i===2?it('v'):i?'':sb('v','1');}};}});

/* ---- 1.4 气垫导轨上的滑块 ---- */
LABS.track=tbLab({tabs:[['el','弹性碰撞架'],['st','撞针和橡皮泥'],['bu','弹簧弹开']],btns:[{k:'go',label:'▶ 开始',act:1},{k:'reset',label:'<span class="rsi">↺</span>',title:'复位',act:1}],p:{m1:0.4,m2:0.2},cw:[190,210],
  defs:[['m1','<i>m</i><sub>1</sub>','kg',0.2,0.6,0.1],['m2','<i>m</i><sub>2</sub>','kg',0.2,0.6,0.1]],
  rows:[{k:'v1',name:'<i>v</i><sub>1</sub>',unit:'m/s',cls:'term',rel:'变化',sg:1},{k:'v2',name:'<i>v</i><sub>2</sub>',unit:'m/s',cls:'term',rel:'变化',sg:1},
        {k:'sum',name:'<i>m</i><sub>1</sub><i>v</i><sub>1</sub> + <i>m</i><sub>2</sub><i>v</i><sub>2</sub>',unit:'kg·m/s',cls:'acc',rel:'不变',sg:1}],
  sync:function(L){if(L.st.tab!==L.tab){L.st.tab=L.tab;L.st.t=0;L.st.run=0;}},
  P:function(L){var p=L.p,bu=L.tab==='bu';return {m1:p.m1,m2:p.m2,u1:bu?0:0.5,u2:0,mode:L.tab,J:Math.sqrt(0.06/(1/p.m1+1/p.m2)),h1:30+70*p.m1,h2:30+70*p.m2};},
  vals:function(P,K){return {v1:K.v1,v2:K.v2,sum:P.m1*K.v1+P.m2*K.v2};},
  draw:function(L){return {k1:'v1',k2:'v2',n1:sb('m','1'),n2:sb('m','2'),wh:false,joint:L.tab==='st',cord:L.tab==='bu',lab:function(i,K){return K.ph===1?'':i===2?it('v')+'′':L.tab==='bu'?(K.ph?sb('v',i+1):''):vlab(i,K);}};}});

/* ---- 1.4 斜槽末端小球的碰撞 ---- */
LABS.ramp={h:600,btns:[{k:'a',label:'▶ 单独滚下',act:1},{k:'b',label:'▶ 碰撞',act:1},{k:'reset',label:'<span class="rsi">↺</span> 复位',act:1}],p:{m1:30,m2:10},cw:[150,220],tag:'揭晓规律',
  defs:[['m1','<i>m</i><sub>1</sub>','g',30,50,5],['m2','<i>m</i><sub>2</sub>','g',10,20,5]],
  rows:[{k:'a',name:'<i>m</i><sub>1</sub>·<i>OP</i>',unit:'g·cm',cls:'acc',rel:'相等',f:f1},{k:'b',name:'<i>m</i><sub>1</sub>·<i>OM</i> + <i>m</i><sub>2</sub>·<i>ON</i>',unit:'g·cm',cls:'acc',rel:'相等',f:f1}],
  fr:function(L){var p=L.p;return [(p.m1-.9*p.m2)/(p.m1+p.m2),1.9*p.m1/(p.m1+p.m2)];},
  sync:function(L){var s=L.st,k=L.p.m1+'_'+L.p.m2;if(s.pk!==k){s.pk=k;s.da=s.db=0;s.mode='';s.t=0;s.run=0;}},
  act:function(L,k){stopSweep(L);var s=L.st;s.t=0;if(k==='reset'){s.mode='';s.da=s.db=0;s.run=0;}else{s.mode=k;s.run=1;}updateLab(L,'btn');},
  tick:function(L,dt){var s=L.st;if(!s.run) return;s.t+=dt;if(s.t>=2){s.run=0;s['d'+s.mode]=1;}updateLab(L,'slide');},
  calc:function(L){this.sync(L);var s=L.st,f=this.fr(L),p=L.p;return {a:s.da?p.m1*35:'—',b:s.db?p.m1*35*f[0]+p.m2*35*f[1]:'—'};},
  svg:function(L){this.sync(L);var st=L.st,f=this.fr(L),r=14,ey=184,gy=540,H=gy-r-ey,t=st.run?st.t:-1,m=st.mode,s='',g1=m==='b'?f[0]:1;
    function fly(d,q){q=Math.max(0,Math.min(1,q));return [300+d*q,ey+H*q*q];}
    function arc(d){return '<path class="gy dash" d="M300 '+ey+'Q'+n1(300+d/2)+' '+ey+' '+n1(300+d)+' '+(gy-r)+'"/>';}
    function ball(p,dk){return '<circle class="bdy'+(dk?' dk':'')+'" cx="'+n1(p[0])+'" cy="'+n1(p[1])+'" r="'+r+'"/>';}
    function mark(d,lab){return '<path class="wr" style="stroke-width:3" d="M'+n1(300+d)+' '+gy+'v12"/>'+tx(300+d,gy+48,it(lab),'tx',38);}
    s+='<path class="wr thick" d="M70 60Q150 200 272 200H300"/><path class="wr" d="M120 148V'+gy+'M250 200V'+gy+'"/><path class="trk" d="M20 '+gy+'H940"/>';
    s+='<path class="gy dash" d="M300 206V'+gy+'"/>'+mark(0,'O');
    if(st.da||(m==='a'&&t>1.55)) s+=arc(350)+mark(350,'P');
    if(st.db||(m==='b'&&t>1.9)) s+=arc(350*f[0])+arc(350*f[1])+mark(350*f[0],'M')+mark(350*f[1],'N');
    var p1,p2=null,u,tr=28/(583*g1),q;
    if(t<0){p1=st.db&&m==='b'?fly(350*f[0],1):st.da&&m==='a'?fly(350,1):[70+16,60-r-2+4];if(st.db&&m==='b') p2=fly(350*f[1],1);}
    else if(t<.9){u=t*t/.81;q=1-u;p1=[q*q*70+2*u*q*150+u*u*272+(1-u)*16,q*q*60+2*u*q*200+u*u*200-r-2+(1-u)*4];if(m==='b') p2=[300,ey];}
    else{p1=t<.9+tr?[272+28*(t-.9)/tr,ey]:fly(350*g1,(t-.9-tr)/.6);if(m==='b') p2=fly(350*f[1],(t-.9)/.6);}
    if(st.da&&!(m==='a'&&t<0)) s+='<circle class="bdy dk" style="opacity:.35" cx="650" cy="'+(gy-r)+'" r="'+r+'"/>';
    if(p2) s+=ball(p2);
    return s+ball(p1,1)+tx(40,56,sb('m','1'),'tx',38)+(p2&&(t<0.9&&t>=0)?tx(340,164,sb('m','2'),'tx',38):'');}};

/* ---- 1.5 弹性碰撞与非弹性碰撞 ---- */
LABS.ecol=tbLab({x:TX,p:{m1:1,m2:1},defs:[['m1','<i>m</i><sub>1</sub>','kg',1,3,1],['m2','<i>m</i><sub>2</sub>','kg',1,3,1]],btns:[{k:'stick',label:'碰后粘在一起'}],graph:['sum','ek'],cw:[230,220],
  rows:[{k:'sum',name:'总动量',unit:'kg·m/s',cls:'term',rel:'不变',f:f2,sg:1},
        {k:'ek',name:'总动能',unit:'J',cls:'acc',rel:function(L){return L.st.stick?'减少':'前后不变';},f:f2}],
  yl:{sum:PU,ek:sb('E','k')+'（J）'},xl:it('t')+'（s）',
  P:function(L){var p=L.p;return {m1:p.m1,m2:p.m2,u1:2,u2:0,mode:L.st.stick?'st':'el',h1:38+12*p.m1,h2:38+12*p.m2};},
  vals:function(P,K){return {sum:P.m1*K.v1+P.m2*K.v2,ek:.5*P.m1*K.v1*K.v1+.5*P.m2*K.v2*K.v2};},
  draw:function(L){return {n1:sb('m','1'),n2:sb('m','2'),joint:!!L.st.stick,caps:CAPS,lab:function(i,K){return vlab(i,K,'′');}};}});

/* ---- 1.5 运动物体与静止物体的弹性碰撞 ---- */
LABS.ratio=tbLab({x:{min:-2,max:2,step:0.02,def:0,name:'<span class="fr"><span><i>m</i><sub>1</sub></span><span><i>m</i><sub>2</sub></span></span>',unit:'',big:5,
    fmt:function(u){var r=Math.pow(10,u);return r>=9.95?String(Math.round(r)):r>=0.995?r.toFixed(1):r.toFixed(2);}},noSweep:1,graph:['a','b'],
  btns:[{k:'go',label:'▶ 碰撞',act:1},{k:'0',label:'1∶1',act:1},{k:'2',label:'100∶1',act:1},{k:'-2',label:'1∶100',act:1}],
  rows:[{k:'a',name:'<span class="fr"><span><i>v</i><sub>1</sub>′</span><span><i>v</i><sub>1</sub></span></span>',gt:'<i>v</i><sub>1</sub>′ 与 <i>v</i><sub>1</sub> 之比',cls:'term',rel:'<span class="fr"><span><i>m</i><sub>1</sub> − <i>m</i><sub>2</sub></span><span><i>m</i><sub>1</sub> + <i>m</i><sub>2</sub></span></span>',f:f2,sg:1},
        {k:'b',name:'<span class="fr"><span><i>v</i><sub>2</sub>′</span><span><i>v</i><sub>1</sub></span></span>',gt:'<i>v</i><sub>2</sub>′ 与 <i>v</i><sub>1</sub> 之比',cls:'term',rel:'<span class="fr"><span>2<i>m</i><sub>1</sub></span><span><i>m</i><sub>1</sub> + <i>m</i><sub>2</sub></span></span>',f:f2,sg:1}],
  yl:{a:sb('v',1)+'′ 与 '+sb('v',1)+' 之比',b:sb('v',2)+'′ 与 '+sb('v',1)+' 之比'},xl:'质量比的常用对数',
  act:function(L,k){if(k==='go') playAct(L);else{L.st.run=0;setX(L,+k);}},
  tick:function(L,dt){playTick(L,dt,4);},
  sync:function(L){if(L.st.x0!==L.x){L.st.x0=L.x;L.st.t=0;L.st.run=0;}},
  P:function(L){return {m1:Math.pow(10,L.x),m2:1,u1:1,u2:0,mode:'el',h1:Math.max(36,Math.min(84,56+14*L.x)),h2:Math.max(36,Math.min(84,56-14*L.x))};},
  vals:function(P){return {a:(P.m1-1)/(P.m1+1),b:2*P.m1/(P.m1+1)};},
  draw:function(){return {k1:'a',k2:'b',n1:sb('m','1'),n2:sb('m','2'),lab:vlab,caps:CAPS};}});

/* ---- 练习：碰撞后 B 球速度的可能值 ---- */
LABS.poss={h:420,x:{min:0.1,max:0.7,step:0.01,def:0.6,dec:2,name:'<i>v</i><sub>B</sub>',unit:'<i>v</i>'},btns:[{k:'0.6',label:'0.6<i>v</i>',act:1},{k:'0.4',label:'0.4<i>v</i>',act:1}],tag:'揭晓规律',graph:['ek'],cw:[170,190],
  rows:[{k:'va',name:'A 球速度 <i>v</i><sub>A</sub>',unit:'<i>v</i>',cls:'term',rel:'<i>v</i> − 3<i>v</i><sub>B</sub>',f:f2,sg:1},
        {k:'ek',name:'<span class="fr"><span><i>E</i><sub>k</sub>′</span><span><i>E</i><sub>k</sub></span></span>',gt:'碰后总动能与碰前总动能之比',cls:'acc',rel:'不大于 1',f:f2},{k:'ok',name:'这样的碰撞',cls:'term'}],
  yl:{ek:sb('E','k')+'′ 与 '+sb('E','k')+' 之比'},xl:sb('v','B')+' 与 '+it('v')+' 之比',
  act:function(L,k){stopSweep(L);setX(L,+k);},
  calc:function(L){var b=L.x,a=1-3*b,e=a*a+3*b*b;return {va:a,ek:e,ok:e<=1+1e-9&&a<=b+1e-9?'可能':'不可能'};},
  svg:function(L){var b=L.x,a=1-3*b,s='';
    function pair(y,va,vb,pr){return '<circle class="bdy" cx="340" cy="'+y+'" r="26"/>'+tx(340,y+13,'A','tx',34)+'<circle class="bdy" cx="650" cy="'+y+'" r="37"/>'+tx(650,y+13,'B','tx',34)+
      cvec(340,y-50,va*100,pr?sb('v','A'):it('v'))+cvec(650,y-61,vb*100,sb('v','B'));}
    s+=tx(30,133,'碰撞前','tg cj',38,'start')+pair(120,1,0,0)+tx(30,323,'碰撞后','tg cj',38,'start')+pair(310,a,b,1);
    return s;}};

/* ---- 1.6 反冲 ---- */
// 只画水平运动。抛出后的球速是对地速度，质量比为人（含板）与球之比。
LABS.recoil={
  h:420, x:{min:10,max:200,step:1,def:50,name:'<span class="fr"><span><i>m</i><sub>2</sub></span><span><i>m</i><sub>1</sub></span></span>',unit:'',big:10},
  btns:[{k:'go',label:'▶ 抛球',act:1}], tag:'揭晓规律', graph:['v2'], cw:[200,220],
  rows:[
    {k:'v1',name:'球的水平速度 <i>v</i><sub>1</sub>',unit:'m/s',cls:'term',rel:'向右',f:f1,sg:1},
    {k:'v2',name:'人和板的水平速度 <i>v</i><sub>2</sub>',unit:'m/s',cls:'acc',rel:'−<span class="fr"><span><i>m</i><sub>1</sub><i>v</i><sub>1</sub></span><span><i>m</i><sub>2</sub></span></span>',f:f2,sg:1},
    {k:'sum',name:'总水平动量',unit:'kg·m/s',cls:'term',rel:'不变',f:f0}
  ],
  yl:{v2:sb('v','2')+'（m/s）'}, xl:sb('m',2)+' 与 '+sb('m',1)+' 之比',
  act:playAct, tick:function(L,dt){playTick(L,dt,3);},
  calc:function(L){return {v1:3,v2:-3/L.x,sum:0};},
  svg:function(L){
    var distance=144*(L.st.t||0), rider=325-distance/L.x, ball=408+distance;
    var drawing=tx(30,55,'抛球后的水平分运动','tg cj',36,'start');
    drawing+='<path class="trk" d="M30 330H930"/>';
    drawing+='<g class="el" data-el="v2" transform="translate('+n1(rider)+' 0)">'+
      '<rect class="bdy" x="-78" y="297" width="156" height="14" rx="7"/>'+
      '<circle class="whl" cx="-46" cy="319" r="9"/><circle class="whl" cx="46" cy="319" r="9"/>'+
      '<circle class="bdy" cy="156" r="23"/><path class="trk" d="M0 180v57l-26 56m26-56 27 56m-30-95 35 24 31-14"/></g>';
    drawing+='<circle class="bdy dk el" data-el="v1" cx="'+n1(ball)+'" cy="202" r="20"/>';
    if(distance>0) drawing+=vec(rider-35,146,-72,sb('v','2'))+vec(ball,146,80,sb('v','1'));
    return drawing+tx(28,397,'表中列出抛出后的速度，箭头表示方向。','tg cj',32,'start');
  }
};

/* ---- 1.6 火箭 ---- */
LABS.rocket={h:420,x:{min:0,max:0.2,step:0.005,def:0.05,dec:3,name:'<span class="fr"><span>Δ<i>m</i></span><span><i>m</i></span></span>',unit:'',big:2},p:{u:-2000},defs:[['u','<i>u</i>','m/s',-5000,-2000,500]],tag:'揭晓规律',graph:['dv'],cw:[200,220],
  rows:[{k:'u',name:'燃气速度 <i>u</i>',unit:'m/s',cls:'term',rel:'不变',f:f0,sg:1},
        {k:'dv',name:'火箭速度增量 Δ<i>v</i>',unit:'m/s',cls:'acc',rel:'−<span class="fr"><span>Δ<i>m</i></span><span><i>m</i></span></span><i>u</i>',f:f1,sg:1}],
  yl:{dv:'Δ'+it('v')+'（m/s）'},xl:'Δ'+it('m')+' 与 '+it('m')+' 之比',
  calc:function(L){return {u:L.p.u,dv:-L.x*L.p.u};},
  svg:function(L){var q=L.x,u=L.p.u,k=0.06,s='';
    s+='<g class="el" data-el="dv"><path class="bdy" d="M520 190H730L800 230L730 270H520Z M560 190L520 150V190Z M560 270L520 310V270Z"/>'+tx(640,244,it('m'),'tx',38)+'</g>';
    if(q>0) s+='<g class="el" data-el="u"><ellipse class="gf" cx="'+n1(470-40-q*500)+'" cy="230" rx="'+n1(26+q*500)+'" ry="'+n1(16+q*170)+'"/>'+tx(470-40-q*500,243,q>0.04?'Δ'+it('m'):'','tx',34)+'</g>'+
      cvec(470-40-q*500,120,u*k,it('u'))+cvec(660,120,-q*u*k,'Δ'+it('v'));
    return s;}};

/* ---- 练习：人在船上行走 ---- */
LABS.boat={h:420,x:{min:0,max:1,step:0.01,def:0,dec:2,name:'相对船走过',unit:'<i>l</i>',big:10},p:{k:0.5},defs:[['k','<span class="fr"><span><i>m</i>′</span><span><i>m</i></span></span>','',0.25,2,0.25]],tag:'揭晓规律',graph:['xp','xb'],cw:[190,200],
  rows:[{k:'xp',name:'人对地面的位移',unit:'<i>l</i>',gt:'人对地面的位移',cls:'term',rel:'<span class="fr"><span><i>m</i></span><span><i>m</i> + <i>m</i>′</span></span><i>l</i>',f:f2,sg:1},
        {k:'xb',name:'船对地面的位移',unit:'<i>l</i>',gt:'船对地面的位移',cls:'term',rel:'<span class="fr"><span><i>m</i>′</span><span><i>m</i> + <i>m</i>′</span></span><i>l</i>',f:f2,sg:1}],
  yl:{xp:sb('x','人',1)+'（以 '+it('l')+' 为单位）',xb:sb('x','船',1)+'（以 '+it('l')+' 为单位）'},xl:'人相对船走过的距离（以 '+it('l')+' 为单位）',
  calc:function(L){var k=L.p.k;return {xp:-L.x/(1+k),xb:L.x*k/(1+k)};},
  svg:function(L){var k=L.p.k,Lb=380,sh=L.x*k/(1+k)*Lb,x0=150,xp=x0+Lb-30+sh-L.x*(Lb-60),xi=x0+Lb-30,s='';
    function hull(x,c){return '<path class="'+c+'" d="M'+n1(x)+' 250H'+n1(x+Lb)+'L'+n1(x+Lb-34)+' 304H'+n1(x+34)+'Z"/>';}
    s+=hull(x0,'gy dash')+'<path class="gy dash" d="M'+xi+' 150V250"/>';
    s+='<g class="el" data-el="xb">'+hull(x0+sh,'bdy')+'</g><path class="gy" d="M20 290H'+n1(x0+sh+12)+'M'+n1(x0+sh+Lb-12)+' 290H940"/>';
    s+='<g class="el" data-el="xp"><circle class="bdy" cx="'+n1(xp)+'" cy="172" r="15"/><path class="inks" style="stroke-width:4" d="M'+n1(xp)+' 187V226M'+n1(xp)+' 226l-12 24M'+n1(xp)+' 226l12 24M'+n1(xp-15)+' 204h30"/></g>';
    s+=vec(xi,112,xp-xi,sb('x','人',1))+vec(x0+Lb,350,sh,sb('x','船',1),{ly:54});
    return s;}};

/* ================= 实验区（右侧）通用框架 ================= */
/* ================= 静态小部件 ================= */
function buildStatic(root){
  $$('.secMap',root).forEach(function(m){[['p2','动量'],['intro-dock','动量定理'],['intro-curling','动量守恒定律'],['p11','实验：验证动量守恒定律'],['intro-energy','弹性碰撞和非弹性碰撞'],['intro-recoil','反冲现象　火箭']].forEach(function(a,i){
      m.insertAdjacentHTML('beforeend','<button class="sec" data-sid="'+a[0]+'"><b>'+(i+1)+'</b>'+a[1]+'</button>');});
    m.addEventListener('click',function(e){var b=e.target.closest('.sec');if(!b) return;var i=indexOf(b.getAttribute('data-sid'));if(i>=0) go(i,0);});});
}


var panels=Courseware.createLabPanel({definitions:LABS,helpers:Object.assign({},api,{plot:plot}),
  // Existing chapter behavior: clicking a drawing exposes its data row in the table.
  onGraphicSelect:function(L,key,tools){var force=false;
    if(L.hidden[key]){tools.hideRow(L,key,false);force=true;}
    if(L.c.graph&&L.tab!=='table'){tools.setTab(L,'table');force=true;}
    tools.setFocus(L,key,force?'on':undefined);
  }
});
function updateLab(L,mode){return panels.update(L,mode);}
function setX(L,v){return panels.setX(L,v);}
function setTab(L,t){return panels.setTab(L,t);}
function setTags(L,on){return panels.setTags(L,on);}
function stopSweep(L){return panels.stop(L);}
function startSweep(L){return panels.start(L);}
return {mount:function(sl){var region=$('.right',sl);if(!region) return [];
  if(region.getAttribute('data-acc')) sl.setAttribute('data-acc',region.getAttribute('data-acc'));
  buildStatic(region);
  return $$('.labhost',region).map(function(host){var L=panels.mount(host,host.getAttribute('data-lab'));
    (host.getAttribute('data-hide')||'').split(',').forEach(function(k){if(k) panels.hideRow(L,k,true);});
    if(host.hasAttribute('data-x')){L.x=+host.getAttribute('data-x');L.range.value=L.x;panels.update(L,'init');}
    return panels.activity(L);
  });
}};

};
