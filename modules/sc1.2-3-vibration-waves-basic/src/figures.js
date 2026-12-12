/* Common plotting scales for the examples and the paper assessment. */
;(()=>{
  'use strict';
  const S=window.BasicScenes, ink='#17364c',muted='#466779',teal='#047669',blue='#235ba2',orange='#c64c19';
  const each=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const text=(x,y,t,c=ink,sz=31,w=500,a='middle')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+sz+'" font-weight="'+w+'" text-anchor="'+a+'">'+t+'</text>';
  const path=(d,c,w=3,extra='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" fill="none" '+extra+'/>';
  const line=(x,y,X,Y,c=ink,w=3,dashed=false)=>path('M'+x+' '+y+'L'+X+' '+Y,c,w,dashed?'stroke-dasharray="9 8"':'');
  const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  function arrow(x,y,X,Y,c,w=5,both=false){
    const angle=Math.atan2(Y-y,X-x);
    function head(x0,y0,a){
      const b=16;
      return path('M'+(x0-b*Math.cos(a-.53))+' '+(y0-b*Math.sin(a-.53))+'L'+x0+' '+y0+'L'+(x0-b*Math.cos(a+.53))+' '+(y0-b*Math.sin(a+.53)),c,w);
    }
    return line(x,y,X,Y,c,w)+head(X,Y,angle)+(both?head(x,y,angle+Math.PI):'');
  }
  function figure(host,key,body) {
    const colors={deep:['#c2f7ef','#259b99','#047169','#10374c'],fire:['#ffe4ae','#ff9754','#df5517','#893018'],steel:['#f5fcff','#abc1ce','#617f95','#173348']};
    const defs=Object.entries(colors).map(([k,p])=>'<radialGradient id="'+key+'-'+k+'" cx="32%" cy="24%" r="78%">'+p.map((col,i)=>'<stop offset="'+[0,.28,.67,1][i]+'" stop-color="'+col+'"/>').join('')+'</radialGradient>').join('');
    const ball=(x,y,r,col='deep')=>'<g>'+dot(x,y,r,'url(#'+key+'-'+col+')')+'<ellipse cx="'+(x-.29*r)+'" cy="'+(y-.44*r)+'" rx="'+.24*r+'" ry="'+.12*r+'" transform="rotate(-32 '+(x-.29*r)+' '+(y-.44*r)+')" fill="#fff" opacity=".66"/></g>';
    host.innerHTML='<svg viewBox="0 0 1020 650" xmlns="http://www.w3.org/2000/svg" font-family="Microsoft YaHei,Noto Sans CJK SC,sans-serif"><defs>'+defs+'</defs>'+body(ball)+'</svg>';
  }
  S.cover=host=>figure(host,'cover',ball=>{
    let layers='';
    for(let j=15;j>=0;j--){
      const far=j/15;
      const X=i=>64+30*i+78*far, Y=i=>330+191*Math.sin(i*Math.PI/9.5-1.25+far*1.45)-87*far;
      layers+='<g opacity="'+(j===0?1:.32-.14*far)+'">'+
        path(each(29,i=>(i?'L':'M')+X(i)+' '+Y(i)),'#148c86',j===0?7:1.6)+
        each(29,i=>j===0?ball(X(i),Y(i),i===17?29:16,i===17?'fire':'deep'):dot(X(i),Y(i),3.2,'#06867f'))+'</g>';
    }
    return '<defs><radialGradient id="floor"><stop stop-color="#224859" stop-opacity=".23"/><stop offset="100%" stop-color="#3b7e8d" stop-opacity="0"/></radialGradient></defs>'+
      '<ellipse cx="530" cy="579" rx="460" ry="49" fill="url(#floor)"/>'+
      each(29,i=>line(64+30*i,330+191*Math.sin(i*Math.PI/9.5-1.25),64+30*i,572,'#568f96',1.7,true).replace('stroke-width','opacity=".32" stroke-width'))+layers;
  });
  S.position=host=>figure(host,'sign',ball=>{
    return each(2,i=>{
      const y=162+305*i,x=510+(i?-300:300),col=i?blue:orange;
      return arrow(115,y+65,938,y+65,ink,3)+text(928,y+123,'x / cm',muted,28)+
        each(5,k=>line(210+150*k,y+56,210+150*k,y+77)+text(210+150*k,y+117,['−2','−1','O','+1','+2'][k]))+
        line(x,y+15,x,y+65,col,3,true)+line(510,y-31,510,y+65,muted,2,true)+
        arrow(510,y,x+(i?42:-42),y,col,7)+ball(x,y,36,i?'steel':'fire')+
        text((510+x)/2,y-36,i?'向左 2 cm':'向右 2 cm',col,35,600);
    })+line(88,335,932,335,'#dfe9ec',2);
  });
  // One complete cycle per four grid columns. The two axes have independent units.
  function graph({n=6,y=321,h=155,unit=.5,A=2,space=false,variable='x',overlay='',tag=''}={}){
    const col=space?blue:teal,X=i=>115+i*795/n,Y=i=>y-h*Math.sin(i*Math.PI/2);
    let g=each(n+1,i=>line(X(i),y-h-15,X(i),y+h+15,'#ccdde3',2,true)+text(X(i),y+h+54,Number((i*unit).toFixed(3)),ink,28));
    for(const v of [-1,1]){
      g+=line(115,y-v*h,910,y-v*h,'#c3d6df',2,true)+text(91,y-v*h+10,(v===1?'':'−')+A,ink,29,500,'end');
    }
    g+=arrow(115,y+h+18,115,y-h-48,ink,3)+arrow(97,y,966,y,ink,3)+
      text(19,y-h-42,variable+' / cm',ink,29,600,'start')+text(1002,y+43,space?'x / m':'t / s',col,29,600,'end')+
      path(each(n*40+1,i=>(i?'L':'M')+X(i/40).toFixed(1)+' '+Y(i/40).toFixed(2)),col,7);
    if(tag)g+=text(921,y-h-45,tag,col,30,700,'end');
    if(overlay==='point'||overlay==='snap'){
      const indices=overlay==='point'?[3]:[1,2,3];
      g+=indices.map(i=>line(X(i),y+h+15,X(i),Y(i),orange,3,true)+dot(X(i),Y(i),11,orange)).join('');
      if(overlay==='point')g+=line(X(3),Y(3),115,Y(3),orange,3,true);
    }
    if(overlay==='amplitude')g+=arrow(X(1),y-4,X(1),Y(1)+4,orange,5,true)+text(X(1)+31,y-h*.44,'A',orange,39,700,'start')+dot(X(1),Y(1),9,orange);
    if(overlay==='period'){
      g+=[0,2,4].map(i=>arrow(X(i),y,X(i)+29,y+(i===2?64:-64),orange,6)+dot(X(i),y,8,orange)).join('');
      g+=line(X(0),y-h-57,X(0),y-h-90,orange)+line(X(4),y-h-22,X(4),y-h-90,orange)+arrow(X(0)+4,y-h-81,X(4)-4,y-h-81,orange,4,true)+text(X(2),y-h-100,'一次全振动',orange,33,600);
    }
    if(['peaks','wavelength'].includes(overlay)){
      g+=[1,5].map(i=>line(X(i),y-h-55,X(i),y+h+15,orange,3,true)+dot(X(i),Y(i),9,orange)).join('');
      g+=arrow(X(1),y-h-45,X(5),y-h-45,orange,4,true)+text(X(3),y-h-68,space?'一个波长  λ':'一个周期  T',orange,35,600);
    }
    if(overlay==='freq'){
      g+=each(5,i=>arrow(X(i*4)+5,y-h-58,X((i+1)*4)-5,y-h-58,orange,4,true)+text(X(i*4+2),y-h-85,'第 '+(i+1)+' 次',orange,29,600));
      // Use only whole seconds on the dense time axis.
      g=g.replace(/<text [^>]*>\d+\.5<\/text>/g,'');
    }
    if(overlay==='meter')g+=arrow(X(1),y-h-39,X(5),y-h-39,orange,4,true)+text(X(3),y-h-67,'80 cm',orange,36,600);
    return g;
  }
  const charts={read:{overlay:'point',n:4},amplitude:{overlay:'amplitude'},period:{overlay:'period',y:355},frequency:{overlay:'freq',n:20,h:118,y:345},equation:{unit:1,A:3,overlay:'peaks'},snapshot:{variable:'y',space:true,unit:1,overlay:'snap'},wavelength:{variable:'y',space:true,unit:1,overlay:'wavelength'},meter:{variable:'y',space:true,unit:.2,overlay:'meter'}};
  for(const [key,options] of Object.entries(charts))S[key]=host=>figure(host,key,()=>graph(options));
  function pair(host,key,A,dt,dx){
    const opts={variable:'y',h:82,A};
    figure(host,key,()=>graph({...opts,y:175,unit:dt,tag:'甲'})+line(48,330,970,330,'#dfe8ea',2)+graph({...opts,y:494,unit:dx,space:true,tag:'乙'}));
  }
  S.double=h=>pair(h,'pair',2,.2,1);
  S.quiz=h=>pair(h,'quiz',3,1,1.5);

  function support(x,y,w){
    return '<rect x="'+(x-w/2)+'" y="'+(y-24)+'" rx="5" width="'+w+'" height="24" fill="#587588"/>'+line(x-w/2+3,y-19,x+w/2-3,y-19,'#acbec5',5)+dot(x,y,9,ink);
  }
  S.model=h=>figure(h,'swing',ball=>{
    const x=436,y=83,L=414,a=.55,bx=x+L*Math.sin(a),by=y+L*Math.cos(a);
    return support(x,y,360)+line(x,y,x,y+L+50,muted,3,true)+
      path('M'+(2*x-bx)+' '+by+' A414 414 0 0 0 '+bx+' '+by,teal,4,'stroke-dasharray="9 9"')+
      line(x,y,bx,by,ink,5)+path('M436 197 A114 114 0 0 0 495.59 180.19',orange,4)+
      text(481,239,'θ',orange,40,600)+text(682,215,'摆线',ink,34)+line(630,206,535,258,muted,2)+
      text(274,187,'竖直方向',muted,32)+line(367,176,422,176,muted,2)+
      dot(x,y+L,27,'#e7eff2')+dot(x,y+L,6,teal)+text(x,590,'O　平衡位置',teal,33,600)+
      arrow(bx,by,bx-131*Math.cos(a),by+131*Math.sin(a),orange,6)+
      text(788,536,'回复力',orange,34,600)+line(721,520,592,477,orange,2)+ball(bx,by,34,'steel')+text(776,429,'摆球',ink,34)+
      text(945,610,'摆角放大示意',muted,26,500,'end');
  });
  S.pendulums=h=>figure(h,'twins',ball=>each(2,i=>{
    let x=285+460*i,y=102,L=i?362:90.5,r=27;
    return support(x,y,272)+line(x,y,x,y+L,ink,4)+ball(x,y+L,r,'steel')+
      arrow(x-85,y+4,x-85,y+L-4,blue,4,true)+line(x-107,y+L,x-28,y+L,blue,2,true)+
      text(x,577,i?'0.64 m':'0.16 m',blue,42,650);
  }));
  function table(host,title,rows,note){
    host.innerHTML='<div class="readout"><h3>'+title+'</h3><table>'+rows.map((row,i)=>'<tr>'+row.map((v,j)=>!i||!j?'<th>'+v+'</th>':'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table><div class="note">'+note+'</div></div>';
  }
  S.table=h=>table(h,'小角度单摆　·　示例数据',[
    ['组别','甲','乙','丙'],['摆长 L / m','0.25','0.36','1.00'],['周期 T / s','1.00','1.20','2.00'],['T² / s²','1.00','1.44','4.00']
  ],'算一算。把最后一行的数除以对应的摆长，三组结果有什么共同点？');
  S.timing=h=>table(h,'同一个摆　·　示例记录',[
    ['记录','第一次','第二次'],['全振动次数','20','20'],['总时间 / s','39.8','40.2']
  ],'摆长 L = 1.000 m，取 π² ≈ 9.87。<br>先求一次全振动的时间，再代入公式。');
  function prompts(host,rows){
    host.innerHTML='<div class="exam">'+rows.map(([number,t])=>'<div><strong>'+number+'</strong><span>'+t+'</span></div>').join('')+'</div>';
  }
  S.quizData=h=>prompts(h,[
    ['04','摆长 0.800 m。20 次全振动用时 36.0 s，求周期和重力加速度。'],
    ['05 ①','摆长变为原来的 4 倍，周期变为原来的几倍？'],
    ['05 ②','水平弹簧振子在右端点时，回复力指向哪边？']
  ]);
  S.quizList=h=>prompts(h,[
    ['06','固有频率为 4 Hz，驱动频率为 6 Hz。稳定后按什么频率振动？驱动频率接近多少时容易共振？'],
    ['07','山谷回声、水波穿过小孔后明显展开，分别是什么现象？'],
    ['08','干涉加强处的质点能经过平衡位置吗？恒音声源以低于声速的速度匀速驶近时，静止听者接收的频率比发声频率高还是低？']
  ]);
})();
