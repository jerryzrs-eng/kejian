Courseware.chapters["sc3.4-light"]=function(api){
'use strict';
var {$,$$,go,indexOf,fmt,f1,f2,sci,niceStep,tickTxt,it,n1,ah,tx,numTxt,f0,plot}=api;
/* ================= 通用工具 ================= */
/* ================= 函数图像 ================= */

/* ================= 通用绘图 ================= */
var PI2=2*Math.PI,RS='<span class="rsi">↺</span> 复位';
function f3(v){return v.toFixed(3);}
function sgn(v){return v>1e-9?'P':v<-1e-9?'M':'Z';}
function su(s,cj){return '<tspan font-size="68%" dy="10"'+(cj?' class="cj"':'')+'>'+s+'</tspan><tspan dy="-10">​</tspan>';}
function sb(b,s,cj){return it(b)+su(s,cj);}
function FR(a,b){return '<span class="fr"><span>'+a+'</span><span>'+b+'</span></span>';}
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

/* ================= 光：通用绘图 ================= */
var D2R=Math.PI/180;
function th(s){return '<i>θ</i><sub>'+s+'</sub>';}
/* 光线：c 取 I（墨色）/ A（本页重点色）/ G（灰） */
function ray(x0,y0,x1,y1,c,o){o=o||{};var k=o.at||.55,cl=c==='A'?'acl':c==='G'?'gy':'wr',hc=c==='A'?'acf':c==='G'?'fZ':'ink';
  return '<g'+(o.op!==undefined?' style="opacity:'+o.op.toFixed(2)+'"':'')+'><path class="'+cl+'" d="M'+n1(x0)+' '+n1(y0)+'L'+n1(x1)+' '+n1(y1)+'"/>'+(o.noh?'':ah(x0+(x1-x0)*k,y0+(y1-y0)*k,Math.atan2(y1-y0,x1-x0)*180/Math.PI,o.hs||14,hc))+'</g>';}
/* 圆弧：d0、d1 为屏幕方向角（弧度），画劣弧 */
function arcA(cx,cy,r,d0,d1,cls){var dd=((d1-d0)%PI2+PI2)%PI2;return '<path class="'+(cls||'gy')+'" d="M'+n1(cx+r*Math.cos(d0))+' '+n1(cy+r*Math.sin(d0))+'A'+r+' '+r+' 0 0 '+(dd<Math.PI?1:0)+' '+n1(cx+r*Math.cos(d1))+' '+n1(cy+r*Math.sin(d1))+'"/>';}
function wedge(cx,cy,r,d0,d1){return '<path class="hit" d="M'+cx+' '+cy+'L'+n1(cx+r*Math.cos(d0))+' '+n1(cy+r*Math.sin(d0))+'L'+n1(cx+r*Math.cos(d1))+' '+n1(cy+r*Math.sin(d1))+'Z"/>';}
var UP=-Math.PI/2,DN=Math.PI/2;
/* 波长（nm）对应的颜色 */
function wl(l){var r=0,g=0,b=0,f;
  if(l<440){r=(440-l)/60;b=1;}else if(l<490){g=(l-440)/50;b=1;}else if(l<510){g=1;b=(510-l)/20;}else if(l<580){r=(l-510)/70;g=1;}else if(l<645){r=1;g=(645-l)/65;}else r=1;
  f=l<420?.3+.7*(l-380)/40:l>700?.3+.7*(780-l)/80:1;
  return 'rgb('+[r,g,b].map(function(v){return Math.round(255*Math.pow(Math.max(0,v*f),.8));}).join(',')+')';}
/* 屏上的光强分布：暗底 + 竖条 */
function strip(x0,x1,y,h,fn,col,w){var s='<rect x="'+x0+'" y="'+y+'" width="'+(x1-x0)+'" height="'+h+'" fill="#0b0d10"/>',x,v;w=w||3;
  for(x=x0;x<x1;x+=w){v=fn(x+w/2);if(v>.012) s+='<rect x="'+x+'" y="'+y+'" width="'+(w+.6)+'" height="'+h+'" fill="'+(typeof col==='function'?col(x+w/2):col)+'"'+(typeof col==='function'?'':' opacity="'+Math.min(1,v).toFixed(3)+'"')+'/>';}
  return s;}
function ruler(x0,pxmm,n,y,step){var s='<path class="gy" d="M'+x0+' '+y+'H'+(x0+n*pxmm)+'"/>',i,d='';
  for(i=0;i<=n;i++) d+='M'+n1(x0+i*pxmm)+' '+y+'v'+(i%step?8:16);
  s+='<path class="gy" d="'+d+'"/>';for(i=0;i<=n;i+=step) s+=tx(x0+i*pxmm,y+48,i,'tg',30);
  return s+tx(x0+n*pxmm+52,y+48,'mm','tg',30);}

var LABS={};

/* ---- 4.1 折射定律 / 折射率 ---- */
function refrLab(byN){var c={h:500,tag:'揭晓规律',
  calc:function(L){var n=byN?L.x:L.p.n,a=byN?L.p.t1:L.x,b=Math.asin(Math.sin(a*D2R)/n)/D2R;return {n:n,t1:a,t2:b,k:Math.sin(a*D2R)/Math.sin(b*D2R),v:3/n};},
  svg:function(L,q){var a=q.t1*D2R,b=q.t2*D2R,cx=480,cy=250,R=225,s;
    s='<rect class="sh" x="20" y="'+cy+'" width="920" height="240"/><path class="gy" d="M20 '+cy+'H940"/>'+dash('M'+cx+' 16V486')+tx(40,60,byN?'真空':'空气','tg cj',34,'start')+tx(40,466,'介质','tg cj',34,'start');
    s+=ray(cx-R*Math.sin(a),cy-R*Math.cos(a),cx,cy,'I')+ray(cx,cy,cx+R*Math.sin(a),cy-R*Math.cos(a),'G',{op:.55})+ray(cx,cy,cx+R*Math.sin(b),cy+R*Math.cos(b),'A');
    s+='<g class="el" data-el="t1">'+arcA(cx,cy,74,UP,UP-a)+wedge(cx,cy,100,UP,UP-a)+'</g>'+tx(cx-118*Math.sin(a<.75?a+.3:a/2)-8,cy-118*Math.cos(a<.75?a+.3:a/2)+10,sb('θ','1'),'tx',36);
    return s+'<g class="el" data-el="t2">'+arcA(cx,cy,74,DN,DN-b,'acl')+wedge(cx,cy,100,DN,DN-b)+'</g>'+tx(cx+124*Math.sin(b<.75?b+.3:b/2)+10,cy+124*Math.cos(b<.75?b+.3:b/2)+14,sb('θ','2'),'tA',36);}};
  if(byN){c.x={min:1,max:2.5,step:0.01,def:1.33,dec:2,name:'<i>n</i>',unit:'',big:10};c.p={t1:60};c.defs=[['t1',th(1),'°',20,80,10]];c.graph=['t2','v'];c.xl=it('n');
    c.yl={t2:sb('θ','2')+' / °',v:it('v')+' / (10<tspan font-size="68%" dy="-14">8</tspan><tspan dy="14"> m/s)</tspan>'};
    c.rows=[{k:'t2',name:'折射角 '+th(2)+' / °',cls:'term',rel:'<i>n</i> 越大越小',f:f1},{k:'v',name:'光速 <i>v</i> / (10<sup>8</sup> m/s)',gt:'介质中的光速',cls:'acc',rel:FR('<i>c</i>','<i>n</i>'),f:f2}];}
  else{c.x={min:5,max:85,step:1,def:45,dec:0,name:th(1),unit:'°',big:5};c.p={n:1.33};c.defs=[['n','<i>n</i>','',1.2,2.4,0.1]];c.graph=['t2'];c.xl=sb('θ','1')+' / °';c.yl={t2:sb('θ','2')+' / °'};
    c.rows=[{k:'t1',name:'入射角 '+th(1)+' / °',cls:'term',f:f0},{k:'t2',name:'折射角 '+th(2)+' / °',cls:'term',f:f1},{k:'k',name:'sin '+th(1)+' / sin '+th(2),cls:'acc',rel:'不变',f:f2}];}
  return c;}
LABS.refr=refrLab(0);LABS.nidx=refrLab(1);

/* ---- 4.1 测量玻璃的折射率 ---- */
LABS.slab={h:500,x:{min:10,max:70,step:1,def:45,dec:0,name:th(1),unit:'°',big:5},tag:'揭晓规律',
  rows:[{k:'t1',name:'入射角 '+th(1)+' / °',cls:'term',f:f0},{k:'t2',name:'折射角 '+th(2)+' / °',cls:'term',f:f1},{k:'k',name:'sin '+th(1)+' / sin '+th(2),cls:'acc',rel:'<i>n</i>',f:f2}],
  calc:function(L){var b=Math.asin(Math.sin(L.x*D2R)/1.5)/D2R;return {t1:L.x,t2:b,k:1.5};},
  svg:function(L,q){var a=q.t1*D2R,b=q.t2*D2R,ox=400,y1=170,y2=350,px=ox+180*Math.tan(b),sa=Math.sin(a),ca=Math.cos(a),s;
    function pin(x,y,n,k){return dot(x,y,8)+tx(x+k*34*ca,y-k*34*sa+12,it(n),'tx',36);}
    s='<rect class="acb" x="150" y="'+y1+'" width="700" height="180"/>'+tx(170,y1-14,it('a'),'tg',34,'start')+tx(170,y2+40,it('a')+'′','tg',34,'start')+dash('M'+ox+' 20V'+(y2+60));
    s+=ray(ox-175*sa,y1-175*ca,ox,y1,'I',{at:.3})+ray(ox,y1,px,y2,'A')+ray(px,y2,px+150*sa,y2+150*ca,'I',{at:.75})+dash('M'+ox+' '+y1+'L'+n1(ox+310*sa)+' '+n1(y1+310*ca));
    s+=pin(ox-150*sa,y1-150*ca,'A',-1)+pin(ox-70*sa,y1-70*ca,'B',-1)+pin(px+50*sa,y2+50*ca,'C',1)+pin(px+125*sa,y2+125*ca,'D',1);
    s+=tx(ox+26,y1-14,it('O'),'tx',36)+tx(px-30,y2+42,it('O')+'′','tx',36);
    s+='<g class="el" data-el="t1">'+arcA(ox,y1,56,UP,UP-a)+wedge(ox,y1,80,UP,UP-a)+'</g><g class="el" data-el="t2">'+arcA(ox,y1,70,DN,DN-b,'acl')+wedge(ox,y1,90,DN,DN-b)+'</g>';
    return s;}};

/* ---- 例题：储油桶 ---- */
LABS.oil={h:500,x:{min:0,max:0.5,step:0.01,def:0,dec:2,name:'油的深度',unit:'<i>d</i>',big:5},cw:[40,200],
  rows:[{k:'s',name:'看到的点到 <i>B</i> 的距离 / <i>d</i>',cls:'acc',f:f3}],
  calc:function(L){return {s:L.x/2};},
  svg:function(L){var H=360*L.x,xl=300,yb=430,ox=xl+H,oy=yb-H,sx=xl+H/2,s;
    s=(H>0?'<rect class="sh" x="'+xl+'" y="'+n1(oy)+'" width="360" height="'+n1(H)+'"/><path class="gy" d="M'+xl+' '+n1(oy)+'h360"/>':'')+'<path class="wr thick" d="M'+xl+' 70V'+yb+'H660V70"/>';
    if(H>0) s+=dash('M'+n1(ox)+' '+n1(oy-110)+'V'+yb+'M'+n1(ox)+' '+n1(oy)+'L'+xl+' '+yb)+tx(ox+26,oy-84,it('N'),'tg',34)+(Math.abs(ox-390)>44?tx(ox,yb+44,it('N')+'′','tg',34):'')+tx(ox+30,oy+8,it('O'),'tx',36);
    s+=(H>0?ray(sx,yb,ox,oy,'A'):'')+ray(ox,oy,740,-10,'I',{at:.6});
    s+=dot(sx,yb,9,'acf')+tx(xl-4,yb+44,it('B'),'tx',38)+tx(390,yb+44,it('C'),'tx',38)+'<path class="gy" d="M390 '+(yb-10)+'v20"/>'+tx(724,72,it('A'),'tx',38);
    return s+'<path class="gy" d="M'+xl+' 50H660M'+xl+' 38v24M660 38v24M240 70V'+yb+'M228 70h24M228 '+yb+'h24"/>'+tx(480,40,it('d'),'tx',36)+tx(210,262,it('d'),'tx',36);}};

/* ---- 练习：坦克的观察孔（俯视图） ---- */
LABS.tank={h:500,tabs:[['g','装玻璃'],['e','不装玻璃']],x:{min:0,max:80,step:0.1,def:20,dec:1,name:th(1),unit:'°',big:50},tag:'画出视野',cw:[40,230],
  rows:[{k:'t2',name:'孔内光线与法线的夹角 / °',cls:'term',f:f1},{k:'x',name:'到达内侧时偏过的距离 / cm',cls:'term',f:f1},{k:'st',name:'这条光线',cls:'acc'}],
  calc:function(L){var n=L.tab==='e'?1:1.52,b=Math.asin(Math.sin(L.x*D2R)/n),x=20*Math.tan(b);return {n:n,t2:b/D2R,x:x,st:x<=12.005?'能进入坦克':'被孔壁挡住',m:Math.asin(Math.min(1,n*Math.sin(Math.atan(.6))))};},
  svg:function(L,q){var k=14,xl=396,xr=564,yt=130,yb=410,a=L.x*D2R,b=q.t2*D2R,ok=q.x<=12.005,ex=xl+q.x*k,m=q.m,s;
    s='<rect class="gf" x="60" y="'+yt+'" width="'+(xl-60)+'" height="280"/><rect class="gf" x="'+xr+'" y="'+yt+'" width="'+(860-xr)+'" height="280"/>'+(q.n>1?'<rect class="acb" x="'+xl+'" y="'+yt+'" width="168" height="280"/>':'');
    s+=tx(80,yt-20,'坦克外部','tg cj',32,'start')+tx(80,yb+44,'坦克内部','tg cj',32,'start')+dash('M'+xl+' 10V'+(yb+60));
    s+='<g class="tgo"><path class="acl dash" d="M'+n1(xl-150*Math.sin(m))+' '+n1(yt-150*Math.cos(m))+'L'+xl+' '+yt+'M'+n1(xr+150*Math.sin(m))+' '+n1(yt-150*Math.cos(m))+'L'+xr+' '+yt+'"/>'+tx(480,70,(2*m/D2R).toFixed(0)+'°','tA',40)+'</g>';
    s+=ray(xl-115*Math.sin(a),yt-115*Math.cos(a),xl,yt,'I');
    if(ok) s+=ray(xl,yt,ex,yb,'A')+ray(ex,yb,ex+70*Math.sin(a),yb+70*Math.cos(a),'A',{at:.7});
    else s+=ray(xl,yt,xr,yt+168/Math.tan(b),'G')+dot(xr,yt+168/Math.tan(b),8,'fZ');
    s+='<g class="el" data-el="t2">'+arcA(xl,yt,80,DN,DN-b,'acl')+wedge(xl,yt,100,DN,DN-b)+'</g>'+arcA(xl,yt,56,UP,UP-a);
    return s+'<path class="gy" d="M'+xl+' '+(yb+30)+'H'+xr+'M'+xl+' '+(yb+18)+'v24M'+xr+' '+(yb+18)+'v24M900 '+yt+'V'+yb+'M888 '+yt+'h24M888 '+yb+'h24"/>'+tx(480,yb+72,'12 cm','tg',30)+tx(880,280,'20 cm','tg',30,'end');}};

/* ---- 4.2 全反射与临界角 ---- */
function fD(v){return isFinite(v)?v.toFixed(1):'—';}
LABS.tir={h:500,x:{min:0,max:85,step:0.5,def:20,dec:1,name:'入射角',unit:'°',big:10},p:{n:1.5},defs:[['n','<i>n</i>','',1.3,2.4,0.1]],tag:'揭晓规律',cw:[250,200],
  rows:[{k:'i',name:'入射角 / °',cls:'term',f:f1},{k:'r',name:'折射角 / °',cls:'term',rel:function(L){return L.p.n*Math.sin(L.x*D2R)>=1?'全反射':'大于入射角';},f:fD},{k:'C',name:'临界角 <i>C</i> / °',cls:'acc',rel:'sin <i>C</i> = '+FR('1','<i>n</i>'),f:f1}],
  calc:function(L){var n=L.p.n,s=n*Math.sin(L.x*D2R);return {i:L.x,r:s<1?Math.asin(s)/D2R:NaN,C:Math.asin(1/n)/D2R};},
  svg:function(L,q){var n=L.p.n,a=q.i*D2R,cx=480,cy=230,R=210,ca=Math.cos(a),sa=Math.sin(a),T=0,b,cb,rs,rp,s;
    if(isFinite(q.r)){b=q.r*D2R;cb=Math.cos(b);rs=(n*ca-cb)/(n*ca+cb);rp=(ca-n*cb)/(ca+n*cb);T=1-(rs*rs+rp*rp)/2;}
    s='<path class="sh" d="M'+(cx-R)+' '+cy+'A'+R+' '+R+' 0 0 0 '+(cx+R)+' '+cy+'Z"/><path class="gy" d="M'+(cx-R)+' '+cy+'A'+R+' '+R+' 0 0 0 '+(cx+R)+' '+cy+'M40 '+cy+'H920"/>'+dash('M'+cx+' 20V'+(cy+R+30));
    s+=tx(60,cy-24,'空气','tg cj',34,'start')+tx(cx-R+30,cy+50,'玻璃','tg cj',34,'start');
    s+=ray(cx-270*sa,cy+270*ca,cx,cy,'I',{at:.45})+ray(cx,cy,cx+270*sa,cy+270*ca,'I',{at:.6,op:.12+.88*(1-T)});
    if(T>0) s+=ray(cx,cy,cx+200*Math.sin(b),cy-200*cb,'A',{op:.12+.88*T})+'<g class="el" data-el="r">'+arcA(cx,cy,64,UP,UP+b,'acl')+wedge(cx,cy,90,UP,UP+b)+'</g>';
    return s+'<g class="el" data-el="i">'+arcA(cx,cy,64,DN,DN+a)+wedge(cx,cy,90,DN,DN+a)+'</g>';}};

/* ---- 例题：潜水员看岸上 ---- */
LABS.diver={h:500,x:{min:0,max:89,step:1,def:30,dec:0,name:th(1),unit:'°',big:5},tag:'画出圆锥',cw:[260,200],
  rows:[{k:'t1',name:'入射角 '+th(1)+' / °',cls:'term',f:f0},{k:'t2',name:'折射角 '+th(2)+' / °',cls:'acc',rel:'不超过 48.8°',f:f1}],
  calc:function(L){return {t1:L.x,t2:Math.asin(Math.sin(L.x*D2R)/1.33)/D2R};},
  svg:function(L,q){var a=q.t1*D2R,b=q.t2*D2R,ys=140,ex=480,ey=420,D=ey-ys,px=ex-D*Math.tan(b),w=D*Math.tan(Math.asin(1/1.33)),s;
    s='<rect class="sh" x="20" y="'+ys+'" width="920" height="'+(490-ys)+'"/><path class="gy" d="M20 '+ys+'H940"/>'+tx(920,ys-24,'空气','tg cj',34,'end')+tx(920,ys+50,'水','tg cj',34,'end');
    s+='<g class="tgo"><path class="acl dash" d="M'+n1(ex-w)+' '+ys+'L'+ex+' '+ey+'L'+n1(ex+w)+' '+ys+'"/>'+arcA(ex,ey,70,UP-.851,UP+.851,'acl')+tx(ex,ey-86,'2'+it('C'),'tA',36)+'</g>';
    s+=dash('M'+n1(px)+' '+(ys-110)+'V'+(ys+90))+ray(px-120*Math.sin(a),ys-120*Math.cos(a),px,ys,'I')+ray(px,ys,ex,ey,'A');
    s+='<g class="el" data-el="t1">'+arcA(px,ys,50,UP,UP-a)+wedge(px,ys,76,UP,UP-a)+'</g><g class="el" data-el="t2">'+arcA(px,ys,56,DN,DN-b,'acl')+wedge(px,ys,80,DN,DN-b)+'</g>';
    return s+dot(ex,ey,12)+tx(ex,ey+52,'潜水员','tx cj',36);}};

/* ---- 4.2 光导纤维 ---- */
LABS.fiber={h:420,x:{min:0,max:89,step:1,def:40,dec:0,name:'端面入射角',unit:'°',big:5},p:{n:1.5},defs:[['n','<i>n</i>','',1.1,1.8,0.1]],tag:'揭晓规律',cw:[220,220],
  rows:[{k:'s',name:'侧面入射角 / °',cls:'term',f:f1},{k:'C',name:'临界角 / °',cls:'term',f:f1},{k:'st',name:'光在侧面',cls:'acc',rel:'不小于临界角'}],
  calc:function(L){var r=Math.asin(Math.sin(L.x*D2R)/L.p.n)/D2R,C=Math.asin(1/L.p.n)/D2R;return {r:r,s:90-r,C:C,st:90-r>=C-1e-9?'全反射':'有光漏出'};},
  svg:function(L,q){var a=L.x*D2R,r=q.r*D2R,x0=190,x1=900,yt=150,yb=270,ym=210,ok=q.st==='全反射',s,x=x0,y=ym,dir=-1,t=Math.tan(r),d='M'+x0+' '+ym,nx,k=0;
    s='<rect class="gf" x="'+x0+'" y="'+(yt-22)+'" width="'+(x1-x0)+'" height="22"/><rect class="gf" x="'+x0+'" y="'+yb+'" width="'+(x1-x0)+'" height="22"/><rect class="acb" x="'+x0+'" y="'+yt+'" width="'+(x1-x0)+'" height="'+(yb-yt)+'"/>'+dash('M40 '+ym+'H'+(x0+150));
    s+=ray(x0-150*Math.cos(a),ym+150*Math.sin(a),x0,ym,'I')+arcA(x0,ym,70,Math.PI,Math.PI-a);
    if(t<.02) d+='H'+x1;
    else while(x<x1&&k++<60){nx=x+(dir<0?y-yt:yb-y)/t;if(nx>=x1){d+='L'+x1+' '+n1(y+dir*(x1-x)*t);break;}
      x=nx;y=dir<0?yt:yb;d+='L'+n1(x)+' '+y;
      if(!ok){var sp=L.p.n*Math.cos(r);s+=ray(x,y,x+100*sp,y+dir*100*Math.sqrt(1-sp*sp),'G',{at:.7});break;}
      dir=-dir;}
    return s+'<path class="acl" d="'+d+'"/>'+tx(x0+40,yt-36,'外套','tg cj',30,'start')+tx(x1-20,ym+12,'内芯','tg cj',30,'end');}};

/* ---- 4.3 双缝干涉：路程差与亮暗 ---- */
LABS.young={h:480,x:{min:-3,max:3,step:0.05,def:0,dec:2,name:'路程差',unit:'<i>λ</i>',big:10},tag:'揭晓规律',graph:['I'],cw:[330,190],
  rows:[{k:'I',name:'光的强弱（最亮为 1）',gt:'光的强弱',cls:'acc',rel:'波长整数倍时最亮',f:f2}],
  yl:{I:'<tspan class="cj">强弱</tspan>'},xl:'<tspan class="cj">路程差</tspan> / '+it('λ'),
  calc:function(L){var c=Math.cos(Math.PI*L.x);return {I:c*c};},
  svg:function(L){var sx=170,xs=760,y0=240,py=y0-L.x*52,s,y,v;
    s='<path class="wr thick" d="M'+sx+' 60V178M'+sx+' 192V288M'+sx+' 302V420"/><path class="wr thick" d="M'+xs+' 30V450"/>';
    s+=arr(24,200,104,200,'Z',0,{w:4})+arr(24,280,104,280,'Z',0,{w:4})+tx(64,250,'单色光','tg cj',32);
    for(y=34;y<446;y+=4){v=Math.cos(Math.PI*(y0-y-2)/52);v*=v;if(v>.02) s+='<rect class="acf" x="'+(xs+14)+'" y="'+y+'" width="70" height="4.6" opacity="'+v.toFixed(3)+'"/>';}
    s+=dash('M'+sx+' '+y0+'H'+xs)+'<path class="rw" d="M'+sx+' 185L'+xs+' '+n1(py)+'"/><path class="bw" d="M'+sx+' 295L'+xs+' '+n1(py)+'"/>';
    s+=tx(sx-40,150,sb('S','1'),'tP',38)+tx(sx-40,356,sb('S','2'),'tM',38)+tx(xs+130,y0+13,sb('P','0'),'tx',38);
    return s+'<g class="el" data-el="I">'+dot(xs,py,11,'acf')+'</g>'+(Math.abs(L.x)>.95?tx(xs+130,py+13,it('P'),'tA',38):'');}};

/* ---- 4.3 / 4.4 条纹间距 ---- */
function fringeLab(d0,ds,lam0){return {h:420,x:{min:400,max:700,step:5,def:lam0,dec:0,name:'<i>λ</i>',unit:'nm',big:4},p:{d:d0,l:1},defs:[['d','<i>d</i>','mm',ds[0],ds[1],ds[2]],['l','<i>l</i>','m',0.6,1.4,0.2]],tag:'揭晓规律',graph:['dx'],
  rows:[{k:'dx',name:'条纹间距 Δ<i>x</i> / mm',cls:'acc',rel:FR('<i>l</i>','<i>d</i>')+'<i>λ</i>',f:f2}],
  yl:{dx:'Δ'+it('x')+' / mm'},xl:it('λ')+' / nm',
  calc:function(L){return {dx:L.p.l*L.x/(1000*L.p.d)};},
  svg:function(L,q){var k=40,cx=480,w=q.dx*k;
    return strip(80,880,50,190,function(x){var c=Math.cos(Math.PI*(x-cx)/w);return c*c;},wl(L.x))+ruler(80,k,20,270,5)+'<g class="el" data-el="dx">'+dim(cx,cx+w,370,'Δ'+it('x'),'acl','tA')+'</g>';}};}
LABS.fringe=fringeLab(0.36,[0.18,0.36,0.18],630);LABS.fringe2=fringeLab(0.2,[0.2,0.3,0.1],540);

/* ---- 4.3 薄膜干涉 ---- */
LABS.film={h:480,tabs:[['m','单色光'],['w','白光']],x:{min:400,max:700,step:5,def:590,dec:0,name:'<i>λ</i>',unit:'nm',big:4},
  svg:function(L){var wt=L.tab==='w',y0=50,y1=430,s,y,t,c;
    function I(y,l){var v=Math.sin(Math.PI*(y-y0)*9/l);return v*v;}
    s='<path class="acb" d="M150 '+y0+'L132 '+y1+'H168Z"/>'+tx(150,y1+40,'液膜','tg cj',32)+'<rect x="330" y="'+y0+'" width="520" height="'+(y1-y0)+'" fill="#0b0d10"/>';
    for(y=y0;y<y1;y+=3){if(wt) s+='<rect x="330" y="'+y+'" width="520" height="3.6" fill="rgb('+[630,540,460].map(function(l){return Math.round(255*I(y+1.5,l));}).join(',')+')"/>';
      else{t=I(y+1.5,L.x);if(t>.02) s+='<rect x="330" y="'+y+'" width="520" height="3.6" fill="'+wl(L.x)+'" opacity="'+t.toFixed(3)+'"/>';}}
    return s+arr(240,150,176,150,'Z',0,{w:4})+arr(176,200,240,200,'Z',0,{w:4})+arr(176,230,240,230,'Z',0,{w:4});}};

/* ---- 4.4 测量头读数 ---- */
LABS.meas={h:420,x:{min:0,max:15,step:0.01,def:0,dec:2,name:'手轮读数',unit:'mm',big:10},noSweep:1,
  btns:[{k:'1.13',label:'对齐第 1 条',act:1},{k:'12.68',label:'对齐第 6 条',act:1}],
  act:function(L,k){setX(L,+k);},
  svg:function(L){var k=52,x0=90,cx=x0+L.x*k,s,i;
    s=strip(x0,x0+15*k,60,210,function(x){var c=Math.cos(Math.PI*((x-x0)/k-1.13)/2.31);return c*c;},wl(578));
    for(i=0;i<6;i++) s+=tx(x0+(1.13+2.31*i)*k,46,i+1,'tg',30);
    return s+'<path d="M'+n1(cx)+' 60V270M'+n1(cx-60)+' 165H'+n1(cx+60)+'" stroke="#fff" stroke-width="2.5" fill="none"/>'+ruler(x0,k,15,300,5);}};

/* ---- 4.5 单缝衍射 ---- */
function sinc2(u){if(Math.abs(u)<1e-6) return 1;var v=Math.sin(u)/u;return v*v;}
LABS.slit={h:420,x:{min:0.1,max:1,step:0.01,def:0.8,dec:2,name:'缝宽',unit:'mm',big:5},tag:'揭晓规律',graph:['w'],cw:[240,200],
  rows:[{k:'w',name:'中央亮条纹宽度 / mm',cls:'acc',rel:'缝越窄越宽',f:f2}],
  yl:{w:'<tspan class="cj">宽度</tspan> / mm'},xl:'<tspan class="cj">缝宽</tspan> / mm',
  calc:function(L){return {w:1.3/L.x};},
  svg:function(L,q){var k=40,cx=480,h=q.w*k/2,I=function(x){return sinc2(Math.PI*(x-cx)/h);};
    return '<path class="gy" d="M80 200H880"/><path class="acl" d="'+pth(I,80,880,function(x){return x;},function(v){return 200-v*160;},400)+'"/>'+strip(80,880,220,90,function(x){return Math.pow(I(x),.45);},wl(650))+ruler(80,k,20,330,5);}};

/* ---- 4.5 双缝、单缝与光栅的图样 ---- */
LABS.pat={h:480,tabs:[['d','双缝干涉'],['s','单缝衍射'],['g','光栅']],
  svg:function(L){var cx=480,t=L.tab,I=function(x){var u=Math.PI*(x-cx),v;
      if(t==='s') return sinc2(u/90);
      if(t==='g'){v=Math.sin(u/70);return Math.abs(v)<1e-6?1:Math.pow(Math.sin(8*u/70)/(8*v),2);}
      v=Math.cos(u/70);return v*v*sinc2(u/520);};
    return '<path class="gy" d="M80 250H880"/><path class="acl" d="'+pth(I,80,880,function(x){return x;},function(v){return 250-v*200;},800)+'"/>'+strip(80,880,290,130,function(x){return Math.pow(I(x),.5);},wl(650),2);}};

/* ---- 4.6 光通过两个偏振片 ---- */
LABS.polar={h:460,x:{min:0,max:180,step:5,def:0,dec:0,name:'<i>Q</i> 转过',unit:'°',big:3},tag:'揭晓规律',graph:['I'],cw:[300,190],
  rows:[{k:'I',name:'透过 <i>Q</i> 的光强',gt:'透过 Q 的光强（最强为 1）',cls:'acc',rel:'平行最强，垂直为 0',f:f2}],
  yl:{I:'<tspan class="cj">光强</tspan>'},xl:'<tspan class="cj">转过的角度</tspan> / °',
  calc:function(L){var c=Math.cos(L.x*D2R);return {I:c*c};},
  svg:function(L,q){var a=L.x*D2R,cy=200,s='',c=Math.cos(a);
    function vib(cx,dirs,len,op){var o='<circle class="gy dash" cx="'+cx+'" cy="'+cy+'" r="62"/>';dirs.forEach(function(d){var ux=Math.sin(d)*len,uy=-Math.cos(d)*len;if(len>4) o+='<g style="opacity:'+op+'">'+arr(cx,cy,cx+ux,cy+uy,'A',0,{w:5,hs:12})+arr(cx,cy,cx-ux,cy-uy,'A',0,{w:5,hs:12})+'</g>';});return o;}
    function disc(cx,d,n){var o='<circle class="gf" cx="'+cx+'" cy="'+cy+'" r="84"/>',k,hl,ux=Math.sin(d),uy=-Math.cos(d);
      for(k=-3;k<=3;k++){hl=Math.sqrt(84*84-k*k*400)-8;o+='<path class="gy" d="M'+n1(cx+k*20*uy-ux*hl)+' '+n1(cy-k*20*ux-uy*hl)+'L'+n1(cx+k*20*uy+ux*hl)+' '+n1(cy-k*20*ux+uy*hl)+'"/>';}
      return o+tx(cx,cy+138,it(n),'tx',38);}
    s+=vib(90,[0,Math.PI/4,Math.PI/2,3*Math.PI/4],50,1)+tx(90,cy+138,'自然光','tg cj',32)+arr(162,cy,196,cy,'Z',0,{w:4})+disc(290,0,'P')+arr(384,cy,418,cy,'Z',0,{w:4});
    s+=vib(490,[0],50,1)+arr(562,cy,596,cy,'Z',0,{w:4})+disc(690,a,'Q')+arr(784,cy,818,cy,'Z',0,{w:4});
    return s+'<g class="el" data-el="I">'+vib(880,[a],50*Math.abs(c),1)+'</g><rect class="gy" x="820" y="'+(cy+158)+'" width="120" height="40" rx="6"/><rect class="acf" x="820" y="'+(cy+158)+'" width="120" height="40" rx="6" opacity="'+q.I.toFixed(3)+'"/>';}};

/* ================= 实验区（右侧）通用框架 ================= */
/* ================= 静态小部件 ================= */
var MAPS={c4:[['r1','光的折射'],['t1','全反射'],['i1','光的干涉'],['m1','实验：用双缝干涉测量光的波长'],['d1','光的衍射'],['z1','光的偏振　激光']]};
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
