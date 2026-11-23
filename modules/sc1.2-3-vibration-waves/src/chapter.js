Courseware.chapters["sc1.2-3-vibration-waves"]=function(api){
'use strict';
var {$,$$,go,indexOf,fmt,f1,f2,sci,niceStep,tickTxt,it,n1,ah,tx,numTxt,f0,plot}=api;
/* ================= 通用工具 ================= */
/* ================= 函数图像 ================= */

/* ================= 振动与波：通用绘图 ================= */
var PI2=2*Math.PI,RS='<span class="rsi">↺</span> 复位';
function f3(v){return v.toFixed(3);}
function sgn(v){return v>1e-9?'P':v<-1e-9?'M':'Z';}
function su(s,cj){return '<tspan font-size="68%" dy="10"'+(cj?' class="cj"':'')+'>'+s+'</tspan><tspan dy="-10">​</tspan>';}
function sb(b,s,cj){return it(b)+su(s,cj);}
function FR(a,b){return '<span class="fr"><span>'+a+'</span><span>'+b+'</span></span>';}
function piFraction(n,d){var a=n,b=d,r;while(b){r=a%b;a=b;b=r;}n/=a;d/=a;var s=(n===1?'':n)+'π';return n===0?'0':d===1?s:FR(s,d);}
/* 箭头：c 取 P（正方向，红）/ M（负方向，蓝）/ Z（灰）/ A（本页重点色） */
function arr(x1,y1,x2,y2,c,lab,o){o=o||{};var dx=x2-x1,dy=y2-y1,l=Math.sqrt(dx*dx+dy*dy);if(l<3) return '';
  var hs=Math.min(o.hs||15,l*.5),ux=dx/l,uy=dy/l,A=c==='A';
  return '<path class="'+(A?'acs':'a'+c)+'" style="stroke-width:'+(o.w||6)+'" d="M'+n1(x1)+' '+n1(y1)+'L'+n1(x2-ux*hs*1.3)+' '+n1(y2-uy*hs*1.3)+'"/>'+
    ah(x2-ux*hs,y2-uy*hs,Math.atan2(dy,dx)*180/Math.PI,hs,A?'acf':'f'+c)+(lab?tx((x1+x2)/2+(o.lx||0),(y1+y2)/2+(o.ly||0),lab,A?'tA':'t'+c,o.fs||38):'');}
function vec(x,y,len,lab,o){o=o||{};return arr(x,y,x+len,y,sgn(len),lab,{ly:o.ly||-20,lx:o.lx,hs:o.hs,w:o.w,fs:o.fs});}
function spr(x0,y0,x1,y1,n,w){n=n||12;w=w||13;var dx=x1-x0,dy=y1-y0,l=Math.sqrt(dx*dx+dy*dy)||1,px=-dy/l,py=dx/l,d='M'+n1(x0)+' '+n1(y0),k,u,q;
  for(k=0;k<n;k++){u=(k+.5)/n;q=k%2?w:-w;d+='L'+n1(x0+dx*u+px*q)+' '+n1(y0+dy*u+py*q);}
  return '<path class="wr" style="stroke-width:3" d="'+d+'L'+n1(x1)+' '+n1(y1)+'"/>';}
function pth(fn,a,b,X,Y,n){var d='',i,u;n=n||120;for(i=0;i<=n;i++){u=a+(b-a)*i/n;d+=(i?'L':'M')+n1(X(u))+' '+n1(Y(fn(u)));}return d;}
function axes(ox,oy,xr,yt,yb,xl,yl,noO){return '<path class="wr" style="stroke-width:3" d="M'+ox+' '+yb+'V'+yt+'M'+ox+' '+oy+'H'+xr+'"/>'+ah(ox,yt-10,-90,12,'ink')+ah(xr+10,oy,0,12,'ink')+
  tx(ox+24,yt+12,yl,'tx',36,'start')+tx(xr+14,oy+46,xl,'tx',36,'end')+(noO?'':tx(ox-24,oy+13,it('O'),'tx',36));}
function dash(d){return '<path class="gy dash" d="'+d+'"/>';}
function dot(x,y,r,c){return '<circle class="'+(c||'ink')+'" cx="'+n1(x)+'" cy="'+n1(y)+'" r="'+(r||8)+'"/>';}
function dim(x1,x2,y,lab,lc,tc){return '<path class="'+(lc||'gy')+'" d="M'+n1(x1)+' '+(y-11)+'v22M'+n1(x2)+' '+(y-11)+'v22M'+n1(x1)+' '+y+'H'+n1(x2)+'"/>'+tx((x1+x2)/2,y-16,lab,tc||'tx',38);}
/* 水平弹簧振子：平衡位置在 x = 480 */
function hosc(x,y,o){o=o||{};var cx=480+x,r=o.r||30;
  return '<path class="wr thick" d="M70 '+(y-56)+'V'+(y+56)+'"/><path class="gy" d="M70 '+y+'H890"/>'+ah(900,y,0,12,'ink')+tx(930,y+12,it('x'),'tx',38)+spr(74,y,cx-r,y)+
    '<g class="el" data-el="'+(o.el||'x')+'"><circle class="bdy" cx="'+n1(cx)+'" cy="'+y+'" r="'+r+'"/></g>';}
function omark(x,y,lab,acc){return '<path class="'+(acc?'acl dash':'gy dash')+'" d="M'+n1(x)+' '+(y-44)+'V'+(y+44)+'"/>'+tx(x,y+86,lab,acc?'tA':'tx',38);}
function grid(X,ts,y0,y1,yl,f){return ts.map(function(u){return dash('M'+n1(X(u))+' '+y0+'V'+y1)+tx(X(u),yl,f?f(u):u,'tg',30);}).join('');}
function runT(L,dt){L.st.t=(L.st.t||0)+dt;updateLab(L,'drag');}

var LABS={};

/* ---- 2.1 弹簧振子 ---- */
LABS.sho1={h:420,x:{min:0,max:6,step:0.01,def:0,dec:2,name:'<i>t</i>',unit:'s',time:1,big:10},
  svg:function(L){return hosc(200*Math.cos(Math.PI*L.x),180)+omark(480,180,it('O'))+tx(480,330,'平衡位置','tg cj',38);}};

/* ---- 2.1 频闪照片与 x-t 图像 ---- */
LABS.strobe={h:560,x:{min:0,max:2,step:0.01,def:0,dec:2,name:'<i>t</i>',unit:'s',time:1,rate:.25,big:5},tag:'连成曲线',
  svg:function(L){var t=L.x,A=150,oy=280,ox=250,X=function(u){return ox+u*285;},Y=function(v){return oy-v;},f=function(u){return A*Math.sin(PI2*u);},y=Y(f(t)),s,i;
    s='<path class="wr thick" d="M60 30H180"/>'+spr(120,32,120,y-28)+'<circle class="bdy" cx="120" cy="'+n1(y)+'" r="28"/>';
    s+=grid(X,[0.5,1,1.5,2],Y(A),Y(-A)+20,Y(-A)+62,function(u){return u.toFixed(1);})+axes(ox,oy,900,84,Y(-A)+20,it('t')+' / s',it('x'));
    s+='<path class="acl tgo" d="'+pth(f,0,2,X,Y,160)+'"/>';
    for(i=0;i*0.05<=t+1e-9;i++) s+=dot(X(i*0.05),Y(f(i*0.05)),7);
    return s+dash('M152 '+n1(y)+'H'+n1(X(t)));}};

/* ---- 练习：读振动图像 ---- */
LABS.read={h:420,x:{min:0,max:4,step:0.05,def:0,dec:2,name:'<i>t</i>',unit:'s',big:10},
  rows:[{k:'x',name:'位移 <i>x</i> / cm',cls:'term',f:f1,sg:1},{k:'v',name:'速度方向',cls:'term'},{k:'s',name:'路程 / cm',cls:'term',f:f1}],
  calc:function(L){var t=L.x,x=10*Math.sin(Math.PI*t/2),c=Math.cos(Math.PI*t/2),n=Math.min(3,Math.floor(t+1e-9)),a=Math.abs(x);
    return {x:x,c:c,v:Math.abs(c)<1e-6?'速度为 0':c>0?'<span class="sP">沿正方向</span>':'<span class="sM">沿负方向</span>',s:10*n+(n%2?10-a:a)};},
  svg:function(L,q){var ox=140,oy=196,X=function(u){return ox+u*175;},Y=function(v){return oy-v*13;},px=X(L.x),py=Y(q.x),s;
    s=grid(X,[1,2,3,4],Y(10),Y(-10)+16,Y(-10)+56)+dash('M'+ox+' '+Y(10)+'H'+X(4)+'M'+ox+' '+Y(-10)+'H'+X(4))+tx(ox-16,Y(10)+11,'10','tg',30,'end')+tx(ox-16,Y(-10)+11,'−10','tg',30,'end');
    s+=axes(ox,oy,890,30,Y(-10)+16,it('t')+' / s',it('x')+' / cm')+'<path class="wr" d="'+pth(function(u){return 10*Math.sin(Math.PI*u/2);},0,4,X,Y,120)+'"/>';
    return s+'<g class="el" data-el="v">'+arr(px,py,px,py-66*q.c,q.c>0?'P':'M')+'</g><g class="el" data-el="x">'+dot(px,py,12,'acf')+'</g>';}};

/* ---- 2.2 振幅、周期、频率 ---- */
LABS.desc={h:420,x:{min:0,max:8,step:0.01,def:0,dec:2,name:'<i>t</i>',unit:'s',time:1,big:25},p:{A:10,T:2},defs:[['A','<i>A</i>','cm',5,15,5],['T','<i>T</i>','s',1,4,1]],tag:'揭晓规律',graph:['x'],
  rows:[{k:'x',name:'位移 <i>x</i> / cm',cls:'acc',rel:'<i>A</i> sin <i>ωt</i>',f:f2,sg:1},{k:'n',name:'全振动 / 次',cls:'term',rel:FR('<i>t</i>','<i>T</i>'),f:f2},{k:'f',name:'频率 <i>f</i> / Hz',cls:'term',rel:FR('1','<i>T</i>'),f:f2}],
  yl:{x:it('x')+' / cm'},xl:it('t')+' / s',
  calc:function(L){var p=L.p;return {x:p.A*Math.sin(PI2*L.x/p.T),n:L.x/p.T,f:1/p.T};},
  svg:function(L,q){var a=L.p.A*14;return hosc(q.x*14,210)+omark(480-a,210,it('M')+'′')+omark(480,210,it('O'))+omark(480+a,210,it('M'))+dim(480,480+a,120,it('A'),'acl','tA');}};

/* ---- 2.2 相位 ---- */
LABS.phase={h:560,x:{min:0,max:2,step:0.25,def:0,name:'相位差 Δ<i>φ</i>',unit:'',big:1,
  fmt:function(v){return piFraction(Math.round(v*4),4)+'<span class="angle-alt">（'+Math.round(v*180)+'°）</span>';}},noSweep:1,
  btns:[{k:'run',label:'▶ 播放',on:'■ 暂停'},{k:'reset',label:RS,act:1}],
  // 只复位释放后的时间，保留用于对比的相位差。
  act:function(L){L.st.t=0;L.st.run=0;var b=$('.bX[data-k="run"]',L.root);b.classList.remove('on');b.textContent=L.c.btns[0].label;updateLab(L,'btn');},
  tick:function(L,dt){if(L.st.run){L.st.t=((L.st.t||0)+dt*.35)%2;updateLab(L,'drag');}},
  svg:function(L){var t=L.st.t||0,d=L.x/2,A=120,oy=280,ox=320,X=function(u){return ox+u*280;},Y=function(v){return oy-v;},
      f=function(u){return -A*Math.cos(PI2*u);},g=function(u){return u<d?-A:-A*Math.cos(PI2*(u-d));},s;
    function ball(x,y,n,c){return spr(x,32,x,y-28,12,12)+'<circle class="m'+(c?'S':'N')+'" cx="'+x+'" cy="'+n1(y)+'" r="28"/>'+tx(x,y+13,n,c?'tM':'tP',36);}
    s='<path class="wr thick" d="M40 30H260"/>'+dash('M40 '+oy+'H260')+ball(100,Y(f(t)),'1',0)+ball(200,Y(g(t)),'2',1);
    s+=grid(X,[1,2],Y(A),Y(-A)+20,Y(-A)+62,function(u){return (u>1?'2':'')+it('T');})+axes(ox,oy,900,100,Y(-A)+20,it('t'),it('x'));
    s+='<path class="rw" style="stroke-width:7" d="'+pth(f,0,2,X,Y,160)+'"/><path class="bw" style="stroke-width:3.5" d="'+pth(g,0,2,X,Y,160)+'"/>';
    return s+dash('M'+n1(X(t))+' '+Y(A)+'V'+Y(-A))+dot(X(t),Y(f(t)),11,'nN')+dot(X(t),Y(g(t)),11,'nS');}};

/* ---- 例题：B、C 之间的弹簧振子 ---- */
LABS.exbc={h:500,x:{min:0,max:5,step:0.01,def:0,dec:2,name:'<i>t</i>',unit:'s',time:1,rate:.5,big:25},
  rows:[{k:'x',name:'位移 <i>x</i> / m',cls:'term',f:f2,sg:1},{k:'s',name:'路程 <i>s</i> / m',cls:'acc',f:f2}],
  calc:function(L){var t=L.x,x=0.1*Math.cos(PI2*t),n=Math.floor(t*4+1e-9),a=Math.abs(x)*10;return {x:x,s:0.1*(n+(n%2?a:1-a))};},
  svg:function(L,q){var t=L.x,u=Math.min(t,1),ox=150,oy=345,X=function(v){return ox+v*640;},Y=function(v){return oy-v*900;},f=function(v){return 0.1*Math.cos(PI2*v);},s;
    s=hosc(q.x*2000,70,{r:24})+omark(280,70,it('C'))+omark(480,70,it('O'))+omark(680,70,it('B'));
    s+=grid(X,[0.25,0.5,0.75,1],Y(0.1),Y(-0.1)+14,Y(-0.1)+52,function(v){return v.toFixed(2);})+dash('M'+ox+' '+Y(0.1)+'H'+X(1)+'M'+ox+' '+Y(-0.1)+'H'+X(1));
    s+=tx(ox-16,Y(0.1)+11,'0.1','tg',30,'end')+tx(ox-16,Y(-0.1)+11,'−0.1','tg',30,'end')+axes(ox,oy,880,222,Y(-0.1)+14,it('t')+' / s',it('x')+' / m');
    s+='<path class="acl" style="stroke-width:5" d="'+pth(f,0,u,X,Y,100)+'"/>';
    return s+(t<=1?dot(X(t),Y(q.x),11,'acf'):'');}};

/* ---- 练习：可能的周期 ---- */
LABS.multi={h:560,tabs:[['a','先向 M 运动'],['b','先背离 M 运动']],x:{min:0,max:5,step:0.01,def:0,dec:2,name:'<i>t</i>',unit:'s',time:1,big:50},tag:'揭晓周期',
  svg:function(L){var b=L.tab==='b',T=b?16/3:16,t=L.x,f=function(u){return (b?-1:1)*Math.sin(PI2*u/T);},xm=f(3),ox=140,oy=380,X=function(u){return ox+u*128;},Y=function(v){return oy-v*108;},s;
    s=hosc(200*f(t),70,{r:24})+omark(480,70,it('O'))+omark(480+200*xm,70,it('M'),1);
    s+=grid(X,[3,5],Y(1),Y(-1)+12,Y(-1)+50)+axes(ox,oy,890,236,Y(-1)+12,it('t')+' / s',it('x'));
    s+='<path class="acl dash" d="M'+ox+' '+n1(Y(xm))+'H'+X(5)+'"/>'+tx(ox-18,Y(xm)+13,it('M'),'tA',38,'end');
    s+='<path class="wr" d="'+pth(f,0,t,X,Y,100)+'"/>'+dot(X(t),Y(f(t)),11,'acf');
    var periodLabel = tx(900,204,it('T')+' = 16 s','tA',38,'end');
    if (b) {
      periodLabel = tx(820,204,it('T')+' =','tA',38,'end')
        + tx(850,184,'16','tA',32) + '<path class="acl" d="M828 191h44"/>'
        + tx(850,223,'3','tA',32) + tx(900,204,'s','tA',38,'end');
    }
    return s+'<g class="tgo">'+periodLabel+'</g>';}};

/* ---- 2.3 回复力 ---- */
LABS.force={h:420,x:{min:-10,max:10,step:0.1,def:6,dec:1,name:'<i>x</i>',unit:'cm',big:10},p:{k:20},defs:[['k','<i>k</i>','N/m',10,40,10]],tag:'揭晓规律',graph:['F'],
  rows:[{k:'x',name:'位移 <i>x</i> / cm',cls:'term',f:f1,sg:1},{k:'F',name:'回复力 <i>F</i> / N',cls:'acc',rel:'−<i>kx</i>',f:f2,sg:1}],
  yl:{F:it('F')+' / N'},xl:it('x')+' / cm',
  calc:function(L){return {x:L.x,F:-L.p.k*L.x/100};},
  svg:function(L,q){var cx=480+L.x*20;return hosc(L.x*20,250)+omark(480,250,it('O'))+vec(480,92,L.x*20,it('x'))+'<g class="el" data-el="F">'+vec(cx,172,q.F*60,it('F'))+'</g>';}};

/* ---- 2.3 能量 ---- */
LABS.energy={h:400,x:{min:0,max:2,step:0.01,def:0,dec:2,name:'<i>t</i>',unit:'s',time:1,rate:.4,big:25},p:{A:10},defs:[['A','<i>A</i>','cm',5,15,5]],tag:'揭晓规律',graph:['Ek','Ep'],
  rows:[{k:'x',name:'位移 <i>x</i> / cm',cls:'term',f:f1,sg:1},{k:'Ek',name:'动能 / J',cls:'term',rel:FR('1','2')+'<i>mv</i><sup>2</sup>',f:f3},
        {k:'Ep',name:'势能 / J',cls:'term',rel:FR('1','2')+'<i>kx</i><sup>2</sup>',f:f3},{k:'E',name:'机械能 / J',cls:'acc',rel:'不变',f:f3}],
  yl:{Ek:sb('E','k')+' / J',Ep:sb('E','p')+' / J'},xl:it('t')+' / s',
  calc:function(L){var A=L.p.A,x=-A*Math.cos(Math.PI*L.x),E=10*A*A/1e4,Ep=10*x*x/1e4;return {x:x,Ek:E-Ep,Ep:Ep,E:E};},
  svg:function(L,q){var a=L.p.A*14,k=3000;
    function bar(y,n,v,c,el){return tx(40,y+35,n,'tx cj',38,'start')+'<rect class="gy dash" x="170" y="'+y+'" width="'+n1(q.E*k)+'" height="46"/><g class="el" data-el="'+el+'"><rect class="'+c+'" x="170" y="'+y+'" width="'+n1(Math.max(v,0)*k)+'" height="46"/></g>';}
    return hosc(q.x*14,100)+omark(480-a,100,it('Q'))+omark(480,100,it('O'))+omark(480+a,100,it('P'))+bar(250,'动能',q.Ek,'acb','Ek')+bar(326,'势能',q.Ep,'gf','Ep');}};

/* ---- 2.4 单摆的回复力 ---- */
LABS.small={h:540,x:{min:1,max:40,step:1,def:20,name:'<i>θ</i>',unit:'',big:1,
  // 连续变化时保留两位小数，π 分式与显示的角度对应。
  fmt:function(v){var n=Math.round(v*100);return n/100+'°<span class="angle-alt">（'+piFraction(n,18000)+'）</span>';}},
  rows:[{k:'th',name:'<i>θ</i> / rad',cls:'term',f:f3},{k:'s',name:'sin <i>θ</i>',cls:'term',f:f3},{k:'d',name:'两者相差',cls:'acc'}],
  calc:function(L){var a=L.x*Math.PI/180,s=Math.sin(a);return {th:a,s:s,d:((a-s)/s*100).toFixed(2)+' %'};},
  svg:function(L){var a=L.x*Math.PI/180,sn=Math.sin(a),cs=Math.cos(a),px=400,py=36,l=300,bx=px+l*sn,by=py+l*cs,G=180,s,fx=bx-G*sn*cs,fy=by+G*sn*sn,gx=bx+G*cs*sn,gy=by+G*cs*cs;
    s='<path class="wr thick" d="M300 '+(py-4)+'H500"/>'+dash('M'+px+' '+py+'V'+(py+l+30));
    s+='<path class="gy dash" d="M'+n1(px-l*Math.sin(.8))+' '+n1(py+l*Math.cos(.8))+'A'+l+' '+l+' 0 0 0 '+n1(px+l*Math.sin(.8))+' '+n1(py+l*Math.cos(.8))+'"/>';
    s+='<path class="wr" style="stroke-width:2.5" d="M'+px+' '+py+'L'+n1(bx)+' '+n1(by)+'"/>';
    s+='<path class="gy" d="M'+px+' '+(py+80)+'A80 80 0 0 0 '+n1(px+80*sn)+' '+n1(py+80*cs)+'"/>'+tx(a<.3?px-26:px+112*Math.sin(a/2),py+(a<.3?124:112*Math.cos(a/2)+12),it('θ'),'tx',36);
    s+=tx(px-76,py+l+44,it('O'),'tx',38)+'<circle class="bdy" cx="'+n1(bx)+'" cy="'+n1(by)+'" r="22"/>';
    s+=dash('M'+n1(bx)+' '+n1(by)+'L'+n1(gx)+' '+n1(gy)+'L'+n1(bx)+' '+n1(by+G)+'L'+n1(fx)+' '+n1(fy));
    s+=arr(bx,by,bx-G*cs*sn,by-G*cs*cs,'Z',sb('F','T'),{lx:44,ly:-10})+arr(bx,by,bx,by+G,'Z',it('G'),{lx:30,ly:G/2+10});
    return s+arr(bx,by,fx,fy,'A',it('F'),{lx:-(G*sn*cs)/2-30,ly:G*sn*sn/2+34});}};

/* ---- 2.4 影响单摆周期的因素 ---- */
LABS.two={h:560,tabs:[['A','振幅不同'],['m','质量不同'],['l','摆长不同']],btns:[{k:'go',label:'▶ 释放',act:1},{k:'reset',label:RS,act:1}],
  act:function(L,k){L.st.t=0;L.st.run=k==='go'?1:0;updateLab(L,'btn');},
  tick:function(L,dt){if(L.st.run){L.st.t+=dt;updateLab(L,'drag');}},
  svg:function(L){var s=L.st,k=L.tab;if(s.tab!==k){s.tab=k;s.t=0;s.run=0;}
    function pd(px,l,a0,r,T){var a=a0*Math.cos(PI2*(s.t||0)/T),x=px+l*Math.sin(a),y=40+l*Math.cos(a);
      return dash('M'+px+' 40V'+(40+l+r+14))+'<path class="wr" style="stroke-width:2.5" d="M'+px+' 40L'+n1(x)+' '+n1(y)+'"/><circle class="bdy" cx="'+n1(x)+'" cy="'+n1(y)+'" r="'+r+'"/>'+tx(px,534,Math.floor((s.t||0)/T+1e-6)+' 次','tx cj',38);}
    return '<path class="wr thick" d="M150 36H810"/>'+pd(300,400,k==='A'?.24:.16,k==='m'?34:20,2)+pd(660,k==='l'?200:400,k==='A'?.1:.16,20,k==='l'?Math.sqrt(2):2);}};

/* ---- 2.4 周期公式 ---- */
LABS.Tl={h:420,x:{min:0.1,max:2,step:0.01,def:1,dec:2,name:'<i>l</i>',unit:'m',big:10},p:{g:9.8},defs:[['g','<i>g</i>','m/s²',1.6,9.8,8.2]],tag:'揭晓规律',graph:['T','T2'],
  rows:[{k:'T',name:'周期 <i>T</i> / s',cls:'acc',rel:'∝ <span class="sq"><span class="sqs">√</span><span class="sqb"><i>l</i></span></span>',f:f2},{k:'T2',name:'<i>T</i><sup>2</sup> / s<sup>2</sup>',gt:'周期的二次方',cls:'term',rel:'∝ <i>l</i>',f:f2}],
  yl:{T:it('T')+' / s',T2:it('T')+'<tspan font-size="68%" dy="-14">2</tspan><tspan dy="14"> / s</tspan><tspan font-size="68%" dy="-14">2</tspan>'},xl:it('l')+' / m',
  calc:function(L){var T=PI2*Math.sqrt(L.x/L.p.g);return {T:T,T2:T*T};},
  tick:function(L,dt){L.st.ph=(L.st.ph||0)+PI2*dt/(PI2*Math.sqrt(L.x/L.p.g));updateLab(L,'drag');},
  svg:function(L){var l=L.x*180,a=.2*Math.cos(L.st.ph||0),x=480+l*Math.sin(a),y=24+l*Math.cos(a);
    return '<path class="wr thick" d="M380 20H580"/>'+dash('M480 24V'+n1(24+l+30))+'<path class="wr" style="stroke-width:2.5" d="M480 24L'+n1(x)+' '+n1(y)+'"/><g class="el" data-el="T"><circle class="bdy" cx="'+n1(x)+'" cy="'+n1(y)+'" r="20"/></g>'+tx(480+l*.1+34,24+l/2+12,it('l'),'tx',38);}};

/* ---- 2.6 阻尼振动 ---- */
LABS.damp={h:560,x:{min:0,max:1,step:0.05,def:0.3,name:'阻尼',sep:'　',unit:'',big:2,fmt:function(v){return v<1e-9?'无':v<.35?'较小':v<.7?'较大':'很大';}},
  svg:function(L){var b=L.x*.9,ox=110,oy=280,X=function(u){return ox+u*95;},Y=function(v){return oy-v*190;},e=function(u){return Math.exp(-b*u);};
    return axes(ox,oy,900,60,500,it('t'),it('x'))+'<path class="acl dash" d="'+pth(e,0,8,X,Y,60)+pth(function(u){return -e(u);},0,8,X,Y,60)+'"/><path class="wr" d="'+pth(function(u){return e(u)*Math.cos(PI2*u/1.6);},0,8,X,Y,320)+'"/>';}};

/* ---- 2.6 受迫振动与共振 ---- */
function resA(f,f0){var r=f/f0;return 2/Math.sqrt((1-r*r)*(1-r*r)+.0625*r*r);}
LABS.reson={h:420,x:{min:0.2,max:2,step:0.01,def:0.4,dec:2,name:'<i>f</i><sub>驱</sub>',unit:'Hz',big:10},p:{f0:1},defs:[['f0','<i>f</i><sub>0</sub>','Hz',0.6,1.4,0.2]],tag:'揭晓规律',graph:['A'],cw:[300,190],
  rows:[{k:'f0',name:'固有频率 <i>f</i><sub>0</sub> / Hz',cls:'term',f:f2},{k:'f',name:'振动频率 <i>f</i> / Hz',cls:'term',rel:'等于驱动力的频率',f:f2},
        {k:'A',name:'振幅 <i>A</i> / cm',cls:'acc',rel:'<i>f</i><sub>驱</sub> = <i>f</i><sub>0</sub> 时最大',f:f2}],
  yl:{A:it('A')+' / cm'},xl:sb('f','驱',1)+' / Hz',
  calc:function(L){return {f0:L.p.f0,f:L.x,A:resA(L.x,L.p.f0)};},
  tick:function(L,dt){L.st.ph=(L.st.ph||0)+PI2*L.x*dt;updateLab(L,'drag');},
  svg:function(L,q){var ph=L.st.ph||0,r=L.x/L.p.f0,d=Math.atan2(.25*r,1-r*r),sn=Math.sin(ph),y0=100+16*sn,yb=266+q.A*10.5*Math.sin(ph-d);
    return '<circle class="bdy" cx="480" cy="42" r="30"/><path class="wr" style="stroke-width:3" d="M'+n1(480+20*Math.cos(ph))+' '+n1(42+20*sn)+'L480 '+n1(y0)+'"/>'+dot(480+20*Math.cos(ph),42+20*sn,6)+
      '<path class="wr thick" d="M430 '+n1(y0)+'H530"/>'+dash('M350 266H610')+spr(480,y0,480,yb-26,12,14)+'<g class="el" data-el="A"><circle class="bdy" cx="480" cy="'+n1(yb)+'" r="26"/></g>'+tx(560,54,'驱动力','tg cj',34,'start');}};

/* ---- 3.1 质点模型：波的形成、横波与纵波 ---- */
function waveLab(c){var N=c.n,per=c.per,sp=c.sp,x0=c.x0;
  return {h:c.h||520,tabs:c.tabs,btns:c.btns,tag:c.tag,x:{min:0,max:c.max,step:0.01,def:0,dec:2,name:'<i>t</i>',unit:'<i>T</i>',time:1,rate:.3,big:25},
    act:function(L,k){stopSweep(L);setX(L,+k);},
    svg:function(L){var t=L.x,lo=L.tab==='lo',A=lo?28:90,oy=lo?230:250,s='',i,d,x,k,ph,hi;
      if(!lo) s+=dash('M'+(x0-24)+' '+oy+'H'+(x0+(N-1)*sp+24));
      for(i=0;i<N;i++){ph=t-i/per;d=ph>0?A*Math.sin(PI2*ph):0;x=x0+i*sp;hi=c.hi.indexOf(i+c.base)>=0;
        if(lo) s+='<path class="'+(hi?'acs':'inks')+'" style="stroke-width:'+(hi?8:5)+'" d="M'+n1(x+d)+' '+(oy-64)+'V'+(oy+64)+'"/>';
        else s+=dot(x,oy-d,hi?14:9,hi?'acf':'ink');
        if(c.lab(i)) s+=tx(x,lo?oy+116:oy+A+104,i+c.base,hi?'tA':'tg',30);}
      s+='<g class="tgo">';
      function put(off,k0,y,w,cl){for(k=k0;(i=per*(t-off-k))>=0;k++) if(i<=N-1) s+=tx(x0+i*sp,y,w,cl,38);}
      if(lo){put(0,1,oy-92,'密','tx cj');put(.5,0,oy-92,'疏','tg cj');}
      else{put(.25,0,oy-A-26,'波峰','tx cj');put(.75,0,oy+A+56,'波谷','tx cj');}
      return s+'</g>';}};}
LABS.wave1=waveLab({n:25,per:8,sp:34,x0:72,base:0,hi:[8],max:4,lab:function(i){return i%4===0;},tabs:[['tr','横波'],['lo','纵波']],tag:'标注'});
LABS.rope20=waveLab({n:20,per:16,sp:43,x0:70,base:1,hi:[8,12,16],max:1.25,lab:function(){return true;},
  btns:[{k:'0.25',label:FR('<i>T</i>','4'),act:1},{k:'0.5',label:FR('<i>T</i>','2'),act:1},{k:'0.75',label:FR('3<i>T</i>','4'),act:1},{k:'1',label:'<i>T</i>',act:1}]});

/* ---- 3.2 波的图像与振动图像 ---- */
LABS.wimg={h:560,tabs:[['w','波的图像'],['v','振动图像']],x:{min:0,max:2,step:0.01,def:0,dec:2,name:'<i>t</i>',unit:'<i>T</i>',time:1,rate:.3,big:25},
  svg:function(L){var t=L.x,A=130,ox=110,oy=280,xp=1.25,s,X,Y=function(v){return oy-v;},f,i;
    if(L.tab!=='v'){f=function(x){return A*Math.sin(PI2*(t-x));};X=function(x){return ox+x*320;};
      s=axes(ox,oy,900,90,470,it('x'),it('y'))+'<path class="wr" d="'+pth(f,0,2.4,X,Y,160)+'"/>';
      for(i=0;i<=19;i++) if(i!==10) s+=dot(X(i/8),Y(f(i/8)),7);
      return s+dash('M'+X(xp)+' '+Y(A)+'V'+Y(-A))+dot(X(xp),Y(f(xp)),14,'acf')+tx(X(xp),Y(-A)+52,it('P'),'tA',38);}
    f=function(u){return A*Math.sin(PI2*(u-xp));};X=function(u){return ox+u*385;};
    return grid(X,[1,2],Y(A),Y(-A),Y(-A)+52,function(u){return (u>1?'2':'')+it('T');})+axes(ox,oy,900,90,470,it('t'),it('y'))+'<path class="acl" style="stroke-width:5" d="'+pth(f,0,2,X,Y,160)+'"/>'+
      dot(X(t),Y(f(t)),14,'acf')+tx(X(t)+26,Y(f(t))-18,it('P'),'tA',38);}};

/* ---- 3.2 波长、频率和波速 ---- */
LABS.wv={h:420,x:{min:0.5,max:2,step:0.05,def:1,dec:2,name:'<i>f</i>',unit:'Hz',big:2},p:{v:2},defs:[['v','<i>v</i>','m/s',1,2,0.5]],tag:'揭晓规律',graph:['lam'],
  rows:[{k:'v',name:'波速 <i>v</i> / (m/s)',cls:'term',rel:'由介质决定',f:f2},{k:'T',name:'周期 <i>T</i> / s',cls:'term',rel:FR('1','<i>f</i>'),f:f2},{k:'lam',name:'波长 <i>λ</i> / m',cls:'acc',rel:FR('<i>v</i>','<i>f</i>'),f:f2}],
  yl:{lam:it('λ')+' / m'},xl:it('f')+' / Hz',
  calc:function(L){return {v:L.p.v,T:1/L.x,lam:L.p.v/L.x};},
  tick:function(L,dt){L.st.ph=(L.st.ph||0)+L.x*dt*.5;updateLab(L,'drag');},
  svg:function(L,q){var ph=L.st.ph||0,lam=q.lam*100,A=78,ox=90,oy=236,f=function(x){return A*Math.sin(PI2*(ph-x/lam));},X=function(x){return ox+x;},Y=function(v){return oy-v;},c=lam*(((ph-.25)%1+1)%1),s,i;
    s=dash('M'+ox+' '+oy+'H900')+'<path class="wr" d="'+pth(f,0,800,X,Y,240)+'"/>'+dot(ox,Y(f(0)),12);
    for(i=0;i<=8;i+=2) s+=tx(X(i*100),oy+A+64,i,'tg',30);
    return s+tx(934,oy+A+64,'m','tg',30)+'<g class="el" data-el="lam">'+dim(X(c),X(c+lam),oy-A-36,it('λ'),'acl','tA')+'</g>';}};

/* ---- 3.2 质点的振动方向 ---- */
LABS.dir={h:560,tabs:[['r','向右传播'],['l','向左传播']],x:{min:0,max:0.2,step:0.01,def:0,dec:2,name:'经过',sep:'　',unit:'<i>T</i>',big:5},tag:'标出振动方向',
  svg:function(L){var d=L.tab==='l'?-1:1,A=120,ox=100,oy=300,X=function(x){return ox+x*360;},Y=function(v){return oy-v;},f0=function(x){return A*Math.sin(PI2*x);},f=function(x){return A*Math.sin(PI2*(x-d*L.x));},s;
    s=axes(ox,oy,900,120,480,it('x'),it('y'))+'<path class="gy dash" d="'+pth(f0,0,2.15,X,Y,160)+'"/><path class="wr" d="'+pth(f,0,2.15,X,Y,160)+'"/>';
    s+=arr(d>0?560:680,70,d>0?680:560,70,'Z')+tx(620,50,'波的传播方向','tg cj',34);
    [['A',.15],['B',.4],['C',.75],['D',1.15],['E',1.6],['F',1.9]].forEach(function(p){var x=X(p[1]),v=-d*Math.cos(PI2*p[1]),y0=Y(f0(p[1]));
      s+='<g class="tgo">'+arr(x,y0,x,y0-v*84,v>0?'P':'M')+'</g><circle class="pring" cx="'+x+'" cy="'+n1(y0)+'" r="9"/>'+dot(x,Y(f(p[1])),10)+tx(x,f0(p[1])>0?oy+A+52:oy-A-24,it(p[0]),'tx',38);});
    return s;}};

/* ---- 例题：实线与虚线波形 ---- */
LABS.ex32={h:480,tabs:[['l','向左传播'],['r','向右传播']],x:{min:0,max:0.5,step:0.005,def:0,dec:2,name:'<i>t</i>',unit:'s',time:1,rate:.15,big:10},cw:[40,230],
  rows:[{k:'dx',name:'波形移动的距离 Δ<i>x</i> / cm',cls:'acc',f:f1}],
  calc:function(L){return {dx:(L.tab==='r'?36:12)*L.x};},
  svg:function(L,q){var sh=(L.tab==='r'?1:-1)*q.dx,A=88,ox=90,oy=250,X=function(x){return ox+x*12;},Y=function(v){return oy-v;},w=function(o){return function(x){return A*Math.sin(PI2*(x-o)/24);};},s;
    s=grid(X,[12,24,36,48,60],oy-8,oy+8,oy+A+50)+axes(ox,oy,910,130,oy+A+14,it('x')+' / cm',it('y'));
    s+='<path class="gy dash" style="stroke-width:3.5" d="'+pth(w(-6),0,60,X,Y,200)+'"/><path class="wr" d="'+pth(w(0),0,60,X,Y,200)+'"/>';
    if(q.dx>0) s+='<path class="acl" d="'+pth(w(sh),0,60,X,Y,200)+'"/>'+arr(X(30),oy-A-74,X(30+sh),oy-A-74,'A');
    return s+tx(X(30),oy-A-18,'1','tx',36)+tx(X(24),oy-A-18,'2','tg',36)+tx(X(48),oy-A-18,'3','tg',36);}};

/* ---- 3.3 反射与折射 ---- */
function rayLab(fr){return {h:500,x:{min:10,max:70,step:1,def:40,dec:0,name:'入射角',unit:'°',big:5},tag:fr?'':'揭晓规律',
  rows:[{k:'i',name:'入射角 / °',cls:'term',f:f0},fr?{k:'r',name:'折射角 / °',cls:'acc',f:f1}:{k:'r',name:'反射角 / °',cls:'acc',rel:'等于入射角',f:f0}],
  calc:function(L){return {i:L.x,r:fr?Math.asin(.6*Math.sin(L.x*Math.PI/180))*180/Math.PI:L.x};},
  svg:function(L,q){var a=q.i*Math.PI/180,b=q.r*Math.PI/180,yi=fr?250:400,R=fr?230:330,cid='rc'+(fr?'f':'l'),s;
    function ray(x0,y0,x1,y1,acc,lam,clip,end){var dx=x1-x0,dy=y1-y0,l=Math.sqrt(dx*dx+dy*dy),ux=dx/l,uy=dy/l,o='',k;
      for(k=end?l%lam:lam;k<l+70;k+=lam) o+='<path class="gy" d="M'+n1(x0+ux*k-uy*64)+' '+n1(y0+uy*k+ux*64)+'L'+n1(x0+ux*k+uy*64)+' '+n1(y0+uy*k-ux*64)+'"/>';
      return '<g clip-path="url(#'+cid+clip+')">'+o+'</g><path class="'+(acc?'acl':'wr')+'" d="M'+n1(x0)+' '+n1(y0)+'L'+n1(x1)+' '+n1(y1)+'"/>'+ah(x0+ux*l*.55,y0+uy*l*.55,Math.atan2(dy,dx)*180/Math.PI,14,acc?'acf':'ink');}
    s='<defs><clipPath id="'+cid+'"><rect x="0" y="0" width="960" height="'+yi+'"/></clipPath><clipPath id="'+cid+'b"><rect x="0" y="'+yi+'" width="960" height="'+(500-yi)+'"/></clipPath></defs>';
    if(fr) s+='<rect class="sh" x="20" y="'+yi+'" width="920" height="'+(490-yi)+'"/><path class="gy" d="M20 '+yi+'H940"/>'+tx(40,60,'深水区','tg cj',34,'start')+tx(40,470,'浅水区','tg cj',34,'start');
    else s+='<path class="wr thick" d="M120 '+(yi+4)+'H840"/><path class="gy" d="M150 '+(yi+10)+'l-20 22M230 '+(yi+10)+'l-20 22M310 '+(yi+10)+'l-20 22M390 '+(yi+10)+'l-20 22M470 '+(yi+10)+'l-20 22M550 '+(yi+10)+'l-20 22M630 '+(yi+10)+'l-20 22M710 '+(yi+10)+'l-20 22M790 '+(yi+10)+'l-20 22"/>';
    s+=dash('M480 '+(yi-R-10)+'V'+(fr?yi+R+10:yi));
    s+=ray(480-R*Math.sin(a),yi-R*Math.cos(a),480,yi,0,44,'',1);
    s+=fr?ray(480,yi,480+R*Math.sin(b),yi+R*Math.cos(b),1,26.4,'b'):ray(480,yi,480+R*Math.sin(b),yi-R*Math.cos(b),1,44,'');
    s+='<g class="el" data-el="i"><path class="gy" d="M480 '+(yi-70)+'A70 70 0 0 0 '+n1(480-70*Math.sin(a))+' '+n1(yi-70*Math.cos(a))+'"/><path class="hit" d="M480 '+yi+'L480 '+(yi-90)+'L'+n1(480-90*Math.sin(a))+' '+n1(yi-90*Math.cos(a))+'Z"/></g>';
    return s+'<g class="el" data-el="r"><path class="acl" d="M480 '+(fr?yi+70:yi-70)+'A70 70 0 0 '+(fr?0:1)+' '+n1(480+70*Math.sin(b))+' '+n1(fr?yi+70*Math.cos(b):yi-70*Math.cos(b))+'"/><path class="hit" d="M480 '+yi+'L480 '+(fr?yi+90:yi-90)+'L'+n1(480+90*Math.sin(b))+' '+n1(fr?yi+90*Math.cos(b):yi-90*Math.cos(b))+'Z"/></g>';}};}
LABS.refl=rayLab(0);LABS.refr=rayLab(1);

/* ---- 3.3 衍射 ---- */
LABS.diff={h:560,x:{min:0.3,max:6,step:0.1,def:1,dec:1,name:'缝宽',unit:'<i>λ</i>',big:5},
  tick:function(L,dt){L.st.ph=((L.st.ph||0)+dt*.5)%1;updateLab(L,'drag');},
  svg:function(L){var lam=40,d=L.x*lam,bx=330,cy=280,yu=cy-d/2,yl=cy+d/2,ph=(L.st.ph||0)*lam,th=L.x<=1?Math.PI/2:Math.asin(1/L.x),cs=Math.cos(th),sn=Math.sin(th),s='',R,x;
    for(x=bx-lam+ph;x>30;x-=lam) s+='<path class="wr" style="stroke-width:3" d="M'+n1(x)+' 30V530"/>';
    for(R=ph;R<640;R+=lam) if(R>3) s+='<path class="wr" style="stroke-width:3" d="M'+n1(bx+R*cs)+' '+n1(yu-R*sn)+'A'+n1(R)+' '+n1(R)+' 0 0 1 '+n1(bx+R)+' '+n1(yu)+'V'+n1(yl)+'A'+n1(R)+' '+n1(R)+' 0 0 1 '+n1(bx+R*cs)+' '+n1(yl+R*sn)+'"/>';
    return s+'<rect class="bdy dk" x="'+(bx-9)+'" y="10" width="18" height="'+n1(yu-10)+'"/><rect class="bdy dk" x="'+(bx-9)+'" y="'+n1(yl)+'" width="18" height="'+n1(550-yl)+'"/>'+'<path class="acl" d="M'+(bx-70)+' '+n1(yu)+'V'+n1(yl)+'M'+(bx-84)+' '+n1(yu)+'h28M'+(bx-84)+' '+n1(yl)+'h28"/>';}};

/* ---- 3.4 波的叠加 ---- */
LABS.sup={h:520,tabs:[['s','两个凸起'],['o','一凸一凹']],x:{min:0,max:4,step:0.01,def:0,dec:2,name:'<i>t</i>',unit:'s',time:1,rate:.5,big:25},
  svg:function(L){var t=L.x,o=L.tab==='o'?-1:1,w=180,h=85,oy=270,c1=140+170*t,c2=820-170*t,X=function(x){return x;},Y=function(v){return oy-v;};
    function pu(c,k){return function(x){var u=(x-c)/w+.5;return u>0&&u<1?k*h*Math.sin(Math.PI*u):0;};}
    var f=pu(c1,1),g=pu(c2,o);
    return '<path class="wr thick" d="M40 '+(oy-70)+'V'+(oy+70)+'M920 '+(oy-70)+'V'+(oy+70)+'"/><path class="rw" d="'+pth(f,c1-w/2,c1+w/2,X,Y,40)+'"/><path class="bw" d="'+pth(g,c2-w/2,c2+w/2,X,Y,40)+'"/><path class="wr" style="stroke-width:6" d="'+pth(function(x){return f(x)+g(x);},40,920,X,Y,440)+'"/>'+
      tx(c1,oy+178,'1','tP',38)+arr(c1+22,oy+166,c1+78,oy+166,'P',0,{w:4})+tx(c2,oy+178,'2','tM',38)+arr(c2-22,oy+166,c2-78,oy+166,'M',0,{w:4});}};

/* ---- 3.4 波的干涉 ---- */
LABS.interf={h:560,x:{min:0,max:2,step:0.01,def:0,dec:2,name:'<i>t</i>',unit:'<i>T</i>',time:1,rate:.25,big:25},tag:'标出加强区、减弱区',
  svg:function(L){var lam=80,sy=490,x1=380,x2=580,c=100,ph=L.x%1,s='<defs><clipPath id="icl"><rect x="20" y="10" width="920" height="'+(sy-10)+'"/></clipPath></defs><g clip-path="url(#icl)">',k,r,n;
    [x1,x2].forEach(function(cx){for(k=0;k<8;k++){r=(ph+k)*lam;if(r>4) s+='<circle class="wr" style="stroke-width:3" cx="'+cx+'" cy="'+sy+'" r="'+n1(r)+'"/>';s+='<circle class="gy dash" cx="'+cx+'" cy="'+sy+'" r="'+n1(r+lam/2)+'"/>';}});
    function hyp(dl,cls){var a=Math.abs(dl)/2,b=Math.sqrt(c*c-a*a),sg=dl<0?-1:1,d='',u;for(u=0;u<=3.3;u+=.1) d+=(u?'L':'M')+n1(480+sg*a*Math.cosh(u))+' '+n1(sy-b*Math.sinh(u));return '<path class="'+cls+'" d="'+d+'"/>';}
    s+='<g class="tgo">';
    for(n=-2;n<=2;n++) s+=hyp(n*lam,'acl thick');
    [-1.5,-.5,.5,1.5].forEach(function(m){s+=hyp(m*lam,'acl dash');});
    return s+'</g></g>'+dot(x1,sy,10)+dot(x2,sy,10)+tx(x1,sy+52,sb('S','1'),'tx',38)+tx(x2,sy+52,sb('S','2'),'tx',38);}};

/* ---- 练习：两波源连线上振幅最小的点 ---- */
LABS.path={h:420,x:{min:0,max:1.2,step:0.01,def:0.6,dec:2,name:'<i>AP</i>',unit:'m',big:5},tag:'揭晓规律',graph:['A'],cw:[300,190],
  rows:[{k:'dr',name:'路程差 / m',cls:'term',f:f2},{k:'A',name:'合振幅（单列波为 1）',gt:'合振幅',cls:'acc',rel:'半波长奇数倍时最小',f:f2}],
  yl:{A:'<tspan class="cj">合振幅</tspan>'},xl:it('AP')+' / m',
  calc:function(L){var dr=Math.abs(1.2-2*L.x);return {dr:dr,A:2*Math.abs(Math.cos(Math.PI*dr))};},
  tick:function(L,dt){L.st.ph=(L.st.ph||0)+Math.PI*dt;updateLab(L,'drag');},
  svg:function(L){var sn=Math.sin(L.st.ph||0),ox=120,oy=150,X=function(x){return ox+x*600;},Y=function(v){return oy-v;},f=function(x){return 84*Math.cos(PI2*(x-.6))*sn;},px=X(L.x);
    return dash('M'+ox+' '+oy+'H'+X(1.2))+'<path class="wr" d="'+pth(f,0,1.2,X,Y,160)+'"/>'+dot(ox,oy,10)+dot(X(1.2),oy,10)+dash('M'+n1(px)+' '+oy+'V300')+
      '<g class="el" data-el="A">'+dot(px,Y(f(L.x)),13,'acf')+'</g>'+dim(ox,px,300,L.x>.12?it('AP'):'','rw','tP')+dim(px,X(1.2),300,L.x<1.08?it('BP'):'','bw','tM')+
      tx(ox,372,it('A'),'tx',38)+tx(X(1.2),372,it('B'),'tx',38)+tx(px,372,it('P'),'tA',38);}};

/* ---- 3.5 多普勒效应 ---- */
function dopplerLabel(kind,label){var paths={pause:'M8 5v14M16 5v14',play:'M8 5l11 7-11 7z',step:'M4 12h12m-5-5 5 5-5 5M20 5v14'};
  return '<span class="doppler-control"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+paths[kind]+'"'+(kind==='play'?' fill="currentColor" stroke="none"':'')+'/></svg><span>'+label+'</span></span>';}
function dopplerRun(L,on){L.st.run=on?1:0;var b=$('.bX[data-k="run"]',L.root);
  b.classList.toggle('on',!!on);b.innerHTML=dopplerLabel(on?'pause':'play',on?'暂停':'继续');b.setAttribute('aria-pressed',String(!!on));}
function advanceDoppler(L,dt){var s=L.st;if(s.b!==L.x){s.b=L.x;s.t=0;}s.t=(s.t||0)+dt;
  if(L.x&&230+L.x*110*s.t>700) s.t=0;updateLab(L,'drag');}
LABS.dopp={h:480,x:{min:0,max:0.8,step:0.05,def:0,dec:2,name:'波源速度',unit:'<i>v</i><sub>波</sub>',big:2},noSweep:1,tag:'揭晓规律',cw:[150,200],
  btns:[{k:'run',label:dopplerLabel('pause','暂停'),act:1},{k:'step',label:dopplerLabel('step','步进'),title:'步进：每次前进 0.1 s',act:1},{k:'reset',label:RS,act:1}],
  init:function(L){dopplerRun(L,true);},
  // 保留波源速度，从起点重新发波；继续沿用本页自动演示。
  act:function(L,k){if(k==='run'){dopplerRun(L,!L.st.run);return;}if(k==='step'){dopplerRun(L,false);advanceDoppler(L,.1);return;}
    L.st.t=0;L.st.b=L.x;dopplerRun(L,true);updateLab(L,'btn');},
  rows:[{k:'fa',name:'乙观测到的频率 / <i>f</i>',cls:'acc',rel:function(L){return L.x?'变大':'不变';},f:f2},{k:'fb',name:'甲观测到的频率 / <i>f</i>',cls:'term',rel:function(L){return L.x?'变小':'不变';},f:f2}],
  calc:function(L){return {fa:1/(1-L.x),fb:1/(1+L.x)};},
  tick:function(L,dt){if(L.st.run) advanceDoppler(L,dt);},
  svg:function(L){if(L.st.b!==L.x){L.st.b=L.x;L.st.t=0;}var t=L.st.t||0,c=110,Te=.55,cy=230,xs=230+L.x*c*t,s='',k,te,r;
    function man(x,n,el){return '<g class="el" data-el="'+el+'"><circle class="bdy" cx="'+x+'" cy="'+(cy-20)+'" r="17"/><path class="bdy" d="M'+(x-20)+' '+(cy+46)+'V'+(cy+18)+'a20 20 0 0 1 40 0V'+(cy+46)+'Z"/></g>'+tx(x,cy+96,n,'tx cj',38);}
    for(k=Math.floor(t/Te);k>=0;k--){te=k*Te;r=c*(t-te);if(r>1000) break;if(r>3) s+='<circle class="wr" style="stroke-width:3" cx="'+n1(230+L.x*c*te)+'" cy="'+cy+'" r="'+n1(r)+'"/>';}
    return s+man(60,'甲','fb')+man(900,'乙','fa')+dot(xs,cy,13,'acf')+(L.x?arr(xs+20,cy,xs+20+L.x*110,cy,'A'):'');}};

/* ---- 练习：两列波相遇 ---- */
function yL(x,t){return x>=-0.2-1e-9&&x<=0.2+0.4*t+1e-9?-2*Math.sin(PI2*(x-0.4*t+0.2)/0.4):0;}
LABS.meet={h:470,x:{min:0,max:2,step:0.01,def:0,dec:2,name:'<i>t</i>',unit:'s',time:1,rate:.3,big:25},
  rows:[{k:'y',name:'<i>M</i> 的位移 / cm',cls:'term',f:f2,sg:1},{k:'s',name:'<i>M</i> 通过的路程 / cm',cls:'acc',f:f1}],
  calc:function(L){var t=L.x,y=2*yL(.5,t),ta=t-.75,n,a;if(ta<=1e-9) return {y:0,s:0};n=Math.floor(ta*4+1e-9);a=Math.abs(y);return {y:y,s:4*n+(n%2?4-a:a)};},
  svg:function(L,q){var t=L.x,oy=220,X=function(x){return 130+(x+.2)*510;},Y=function(v){return oy-v*30;},a=Math.min(1.2,.2+.4*t),b=Math.max(-.2,.8-.4*t),ox=X(0),s;
    var fl=function(x){return yL(x,t);},fr=function(x){return yL(1-x,t);};
    s=grid(X,[0.2,0.5,0.8,1.2],oy-8,oy+8,oy+176)+'<path class="wr" style="stroke-width:3" d="M130 '+oy+'H'+ox+'"/>'+axes(ox,oy,920,60,oy+140,it('x')+' / m',it('y')+' / cm',1);
    s+=tx(112,Y(2)+11,'2','tg',30,'end')+tx(112,Y(-2)+11,'−2','tg',30,'end')+dash('M124 '+Y(2)+'H'+X(1.2)+'M124 '+Y(-2)+'H'+X(1.2));
    s+='<path class="rw" d="'+pth(fl,-.2,a,X,Y,200)+'"/><path class="bw" d="'+pth(fr,b,1.2,X,Y,200)+'"/>';
    if(a>b) s+='<path class="wr" style="stroke-width:6" d="'+pth(function(x){return fl(x)+fr(x);},b,a,X,Y,200)+'"/>';
    return s+tx(X(.2),oy+222,it('P'),'tx',36)+tx(X(.8),oy+222,it('Q'),'tx',36)+tx(X(.5),oy+222,it('M'),'tA',36)+'<g class="el" data-el="y">'+dot(X(.5),Y(q.y),12,'acf')+'</g>';}};

/* ================= 实验区（右侧）通用框架 ================= */
/* ================= 静态小部件 ================= */
var MAPS={top:[['c2','机械振动','2'],['c3','机械波','3']],
  c2:[['v1','简谐运动'],['v4','简谐运动的描述'],['v6','简谐运动的回复力和能量'],['v8','单摆'],['v11','实验：用单摆测量重力加速度'],['v12','受迫振动　共振']],
  c3:[['w1','波的形成'],['w4','波的描述'],['w7','波的反射、折射和衍射'],['w9','波的干涉'],['w12','多普勒效应']]};
function buildStatic(root){
  $$('.secMap',root).forEach(function(m){(MAPS[m.getAttribute('data-map')]||[]).forEach(function(a,i){
      m.insertAdjacentHTML('beforeend','<button class="sec" data-sid="'+a[0]+'"><b>'+(a[2]||i+1)+'</b>'+a[1]+'</button>');});
    m.addEventListener('click',function(e){var b=e.target.closest('.sec');if(!b) return;var i=indexOf(b.getAttribute('data-sid'));if(i>=0) go(i,0);});});
}


var panels=Courseware.createLabPanel({definitions:LABS,helpers:Object.assign({},api,{plot:plot}),
  // Existing chapter behavior: clicking a drawing exposes its data row in the table.
  onGraphicSelect:function(L,key,tools){var force=false;
    if(L.hidden[key]){tools.hideRow(L,key,false);force=true;}
    if(L.tab!=='table'){tools.setTab(L,'table');force=true;}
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
