window.BasicScenes = Object.create(null);
Courseware.chapters['sc1.2-3-vibration-waves-foundation'] = function(api) {
  'use strict';
  const evenly = n => Array.from({length:n+1}, (_,i)=>i/n);
  // Key frames use the same unit interval as continuous playback.
  const films = {
    sample:[22, [0,...Array.from({length:9}, (_,i)=>(1.6+i*2)/22),1], '下一点'],
    count:[12, [0,.23,.46,.69,1], '下次过点'],
    ropeStart:[8, evenly(8), '下一刻', {up:'向上抖',down:'向下抖',repeat:'连续抖'}],
    ropeSteps:[10, evenly(4), '下一刻'],
    stadiumWave:[10, evenly(4), '下一刻'],
    springWave:[10, evenly(4), '下一刻'],
    soundWave:[10, evenly(4), '下一刻'],
    waterTap:[10, [0,.065,.25,.44,.5,.61,.75,1], '下一刻', {once:'点一下',repeat:'连续点'}],
    travel:[14, evenly(7), '下一刻'],
    // A single play/pause button and a scrubber suffice for the short demonstrations in §3.2.
    longLength:[8],
    compare:[12],
    exampleLeft:[6],
    exampleRight:[6],
    doppler:[12, evenly(3), '下一段']
  };
  function player(container, paint, [duration, stops, label, modes]) {
    container.classList.add('motion','lab');
    const bar=document.createElement('div');
    bar.className='movie';
    bar.innerHTML='<button type="button" class="play"></button><input type="range" min="0" max="10000" step="1" value="0" aria-label="动画进度">' +
      (stops?'<button type="button" class="increment"></button><button type="button" class="rewind">复位</button>':'');
    container.querySelector('.experiment').appendChild(bar);
    const [play,increment,rewind]=bar.querySelectorAll('button');
    const track=bar.querySelector('input');
    const scene=container.dataset.scene, sequence=scene==='ropeSteps';
    const trackCrest=scene==='exampleLeft'||scene==='exampleRight';
    let u=0, running=false, target=1, manual=false, compare=false;
    let mode, previous, overview;
    function extra(name, text, anchor){
      const b=document.createElement('button');
      b.type='button';
      b.className=name;
      b.textContent=text;
      bar.insertBefore(b,anchor);
      return b;
    }
    if(modes || sequence) bar.classList.add('motion-controls','wave-controls');
    if(modes){
      mode=Object.keys(modes)[0];
      for(const [key,label] of Object.entries(modes)){
        const b=extra('choice',label,play);
        b.dataset.mode=key;
        b.setAttribute('aria-pressed',String(mode===key));
        b.onclick=()=>{
          mode=key;
          bar.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
          reset();
        };
      }
    }
    if(sequence){
      previous=extra('previous','上一刻',increment);
      previous.onclick=()=>{
        manual=true;
        running=false;
        frame(stops.filter(v=>v<u-.00006).pop()??0);
      };
      overview=extra('compare','五图对照',rewind);
      overview.onclick=()=>{
        manual=true;
        running=false;
        compare=!compare;
        track.step=compare?'2500':'1';
        frame(compare?Math.round(u*4)/4:u);
      };
    }
    function labels(){
      const status=running?'暂停':u>=1?'重播':u>0?'继续':'播放';
      const playText=sequence && !running?'连续播放':status;
      if(play.textContent!==playText)play.textContent=playText;
      if(!stops) return;
      if(sequence){
        previous.disabled=u<=0;
        overview.setAttribute('aria-pressed',String(compare));
        const switchTo=compare?'返回单图':'五图对照';
        if(overview.textContent!==switchTo)overview.textContent=switchTo;
      }
      increment.disabled=u>=1;
      const nextLabel=label==='下一点' && u>=stops[stops.length-2]-.00001?'连线':label;
      if(increment.textContent!==nextLabel)increment.textContent=nextLabel;
      rewind.disabled=u===0 && !running && !compare;
    }
    function frame(v){
      u=Math.min(1,Math.max(0,v));
      paint(u,mode,compare);
      track.value=Math.round(u*10000);
      if(u>=target) running=false;
      labels();
    }
    function stop(){running=false;labels()}
    play.onclick=()=>{
      manual=true;
      if(compare){compare=false;track.step='1';frame(u)}
      target=1;
      if(u===1) frame(0);
      running=!running;
      labels();
    };
    function reset(){
      manual=true;
      compare=false;
      track.step='1';
      running=false;
      frame(0);
    }
    if(rewind) rewind.onclick=reset;
    if(increment) increment.onclick=()=>{
      manual=true;
      target=stops.find(k=>k>u+.00006)??1;
      if (compare || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        running=false;
        frame(target);
      } else {
        running=true;
        labels();
      }
    };
    track.oninput=()=>{
      manual=true;
      running=false;
      const v=+track.value/10000;
      frame(compare?Math.round(v*4)/4:v);
    };
    track.onpointerup=()=>track.blur();
    frame(0);
    return {
      stop,
      tick(dt){
        if(!running) return;
        if(bar.parentElement.classList.contains('a-hide')) return stop();
        if(!document.hidden && !document.querySelector('#black.show,#thumbs.open,#toc.open')){
          frame(Math.min(target,u+dt/duration));
        }
      },
      onStep({editing,step}){
        if(editing) return stop();
        // The remote plays the translation on the first reveal, then lands
        // exactly on the dashed curve for calculation. Manual scrubbing wins.
        if(trackCrest){
          if(manual) return;
          running=false;
          if(step===1 && u===0 && !matchMedia('(prefers-reduced-motion: reduce)').matches){
            running=true;
            labels();
          }else{
            frame(step===0?0:1);
          }
          return;
        }
        // A presenter remote can reveal the result without operating the player.
        const frames={
          ropeStart:[0,.5,.75],ropeSteps:[0,.25,.5],stadiumWave:[0,.25,.5],
          springWave:[0,.35,.65],soundWave:[0,.3,.65],waterTap:[0,.44,.5],
          longLength:[0,.25,.5],compare:[0,1/6]
        }[scene];
        if(frames){
          if(!manual)frame(frames[Math.min(step,frames.length-1)]);
        }else if(step>0 && !running && u===0){
          frame(scene==='travel'?5/7:1);
        }
      }
    };
  }
  return {mount(slide){
    const container=slide.querySelector('.right[data-scene]');
    if(!container) return [];
    const id=container.dataset.scene;
    if(id==='cover'){
      container.querySelectorAll('button[data-target]').forEach(b=>{
        b.onclick=()=>api.go(api.indexOf(b.dataset.target),0);
      });
    }
    const host=container.querySelector('.figure');
    if(!host) return []; // Removed diagrams stay removed after saving or duplicating.
    if(id==='driven'||id==='resonance'||id==='waveSummary'||id==='exampleRead') return [window.BasicScenes[id](host)];
    const draw=window.BasicScenes[id](host);
    if(id==='measureXT'||id==='trace216'||container.classList.contains('osc22'))return [draw];
    // In axis labels, only the quantity symbol is italic. The unit stays upright.
    for(const label of host.querySelectorAll('svg text')){
      if(label.childElementCount) continue;
      const m=label.textContent.match(/^(?:([xyt])( \/ (?:cm|s|m))|(一个周期  |一个波长  )?([ATλ]))$/);
      if(!m) continue;
      const name=document.createElementNS('http://www.w3.org/2000/svg','tspan');
      name.setAttribute('font-family','Times New Roman, Georgia, serif');
      name.setAttribute('font-style','italic');
      name.textContent=m[1]||m[4];
      label.replaceChildren(m[3]||'',name,m[2]||'');
    }
    return films[id]?[player(container,draw,films[id])]:[];
  }};
};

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
  const charts={read:{overlay:'point',n:4},amplitude:{overlay:'amplitude'},frequency:{overlay:'freq',n:20,h:118,y:345},equation:{unit:1,A:3,overlay:'peaks'},snapshot:{variable:'y',space:true,unit:1,overlay:'snap'},wavelength:{variable:'y',space:true,unit:1,overlay:'wavelength'},meter:{variable:'y',space:true,unit:.2,overlay:'meter'}};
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
    ['组别','甲','乙','丙'],['摆长 <i>l</i> / m','0.25','0.36','1.00'],['周期 <i>T</i> / s','1.00','1.20','2.00'],['<i>T</i>² / s²','1.00','1.44','4.00']
  ],'比较各组周期的平方与摆长的比值。你发现了什么？');
  S.timing=h=>table(h,'同一个摆　·　示例记录',[
    ['记录','第一次','第二次'],['全振动次数','20','20'],['总时间 / s','39.8','40.2']
  ],'摆长 <i>l</i> = 1.000 m，取 π² ≈ 9.87。<br>先求一次全振动的时间，再代入公式。');
  function prompts(host,rows){
    host.innerHTML='<div class="exam">'+rows.map(([number,t])=>'<div><strong>'+number+'</strong><span>'+t+'</span></div>').join('')+'</div>';
  }
  S.quizData=h=>prompts(h,[
    ['04','摆长 0.800 m。20 次全振动用时 36.0 s，求周期和重力加速度。'],
    ['05 ①','摆长变为原来的 4 倍，周期变为原来的几倍？'],
    ['05 ②','水平弹簧振子在右端点时，回复力指向哪边？']
  ]);
  S.quizList=h=>prompts(h,[
    ['06','固有频率为 4 Hz，驱动力的频率为 6 Hz。稳定后按什么频率振动？驱动力的频率等于多少时振幅最大？'],
    ['07','山谷回声、水波穿过小孔后明显展开，分别是什么现象？'],
    ['08','干涉加强处的质点能经过平衡位置吗？恒音声源以低于声速的速度匀速驶近时，静止听者接收的频率比发声频率高还是低？']
  ]);
})();

;(() => {
  'use strict';
  // A fixed-width window of one period. Only its starting time is adjustable.
  window.BasicScenes.period = function (host) {
    const ink = '#17364c', teal = '#047669', orange = '#c64c19';
    const X = t => 116 + 198*t;
    const Y = t => 326 - 133*Math.sin(Math.PI*t);
    const line = (d,c,w,dashed=false) =>
      `<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${dashed?'stroke-dasharray="8 8"':''} d="${d}"/>`;
    const label = (x,y,text,c=ink,size=31,weight=500,attrs='') =>
      `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="${weight}" ${attrs}>${text}</text>`;
    const sequence = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
    const curve = sequence(401,i=>(i?'L':'M')+X(i/100).toFixed(2)+' '+Y(i/100).toFixed(2));
    const grid = sequence(9,i=>
      line(`M${X(i/2)} 174V477`,'#ccdde3',2,true)+label(X(i/2),517,i/2));
    const marker = dx => `<g transform="translate(${dx} 0)">
      ${label(0,55,'',orange,32,650,'data-stamp=""')}
      ${line('M0 78V109',orange,5)}
      ${line('M0 110V476',orange,3,true)}
      <g data-mark="">
        <circle r="13" fill="${orange}" stroke="#fff" stroke-width="3"/>
      </g>
    </g>`;
    host.innerHTML = `<svg viewBox="0 0 1020 650" xmlns="http://www.w3.org/2000/svg" font-family="Microsoft YaHei,Noto Sans CJK SC,sans-serif"
      text-anchor="middle" style="display:block;background:#fff;touch-action:none;cursor:grab;user-select:none;font-variant-numeric:tabular-nums">
        <rect width="1020" height="650" fill="#fff"/>
        <rect data-band="" y="163" width="396" height="319" fill="#fff6ed"/>
        ${grid}
        ${line('M116 193H908M116 459H908','#c3d6df',2,true)}
        ${line('M116 478V147m-9 16 9-16 9 16M96 326H969m-16-9 16 9-16 9',ink,3)}
        ${label(61,147,'x / cm',ink,30,600)}
        ${label(969,375,'t / s',teal,31,650)}
        ${label(78,204,'2')}${label(78,470,'−2')}
        ${line(curve,teal,7)}
        <g data-window="">
          ${label(198,55,'一次全振动',orange,35,700)}
          ${line('M6 92H390M22 82L6 92L22 102M374 82L390 92L374 102',orange,5)}
          <path data-level="" stroke="${orange}" stroke-width="3.2" stroke-dasharray="9 8"/>
          ${marker(0)}${marker(396)}
        </g>
        ${line('M60 551H960','#deeaee',2)}
        ${label(510,614,'',ink,34,600,'data-state=""')}
      </svg>`;
    const svg = host.firstElementChild;
    const bar = document.createElement('div');
    bar.className = 'period-controls';
    bar.innerHTML = '<button type="button" class="earlier" aria-label="向左移 0.1 秒">左移</button>'+
      '<input type="range" min="0" max="2" step="0.01" value="0" aria-label="一次全振动的起始时刻（秒）">'+
      '<button type="button" class="later" aria-label="向右移 0.1 秒">右移</button>'+
      '<button type="button" class="rewind">复位</button>';
    const container = host.parentElement;
    container.classList.add('lab');
    container.querySelector('.period-controls')?.remove();
    container.appendChild(bar);
    const [earlier,later,rewind] = bar.querySelectorAll('button');
    const range = bar.querySelector('input');
    const stamps = svg.querySelectorAll('[data-stamp]');
    const marks = svg.querySelectorAll('[data-mark]');
    const state = svg.querySelector('[data-state]');
    const period = svg.querySelector('[data-window]');
    const band = svg.querySelector('[data-band]');
    const level = svg.querySelector('[data-level]');
    let start = 0;
    function setStart(value) {
      // Use integer hundredths to make exact turning points and zero crossings reliable.
      const n = Math.min(200, Math.max(0, Math.round(value*100)));
      start = n/100;
      const left = X(start), y = Y(start);
      period.setAttribute('transform',`translate(${left} 0)`);
      band.setAttribute('x',left);
      level.setAttribute('d',`M0 ${y}h396`);
      marks.forEach((mark,i)=>{
        mark.setAttribute('transform',`translate(0 ${y})`);
        stamps[i].textContent = (n+200*i)/100+' s';
      });
      const x = 2*Math.sin(Math.PI*start);
      const pos = n%100===0 ? '平衡位置' : (x>0?'右侧':'左侧');
      const direction = n===50?'速度均为零，接着向左':
                        n===150?'速度均为零，接着向右':
                        n<50||n>150?'都向右运动':'都向左运动';
      state.textContent = n%100===50 ?
        `两次都在${x>0?'右':'左'}端点，${direction}` :
        `两次都在${pos}，位移相同，${direction}`;
      range.value = String(start);
      range.setAttribute('aria-valuetext',`从 ${start} 秒到 ${(n+200)/100} 秒。 ${state.textContent}`);
      earlier.disabled = rewind.disabled = n===0;
      later.disabled = n===200;
    }

    earlier.onclick = () => setStart(start-.1);
    later.onclick = () => setStart(start+.1);
    rewind.onclick = () => setStart(0);
    range.oninput = () => setStart(range.valueAsNumber);
    range.onpointerup = () => range.blur();

    // Work in SVG coordinates even when the outer presentation stage is scaled.
    // Capture just this pointer. No document- or window-level drag listeners.
    let drag = null;
    function pointerTime(e) {
      const pt = svg.createSVGPoint();
      pt.x=e.clientX;
      pt.y=e.clientY;
      const ctm=svg.getScreenCTM();
      return ctm ? (pt.matrixTransform(ctm.inverse()).x-X(0))/198 : start;
    }
    svg.onpointerdown = e => {
      if (drag || e.button!==0 || !e.isPrimary) return;
      e.preventDefault();
      const t = pointerTime(e);
      if (t < start) setStart(t);
      else if (t > start+2) setStart(t-2);
      drag = {id:e.pointerId, offset:t-start};
      svg.setPointerCapture(e.pointerId);
      svg.style.cursor='grabbing';
    };
    svg.onpointermove = e => {
      if (drag && e.pointerId===drag.id) setStart(pointerTime(e)-drag.offset);
    };
    svg.onlostpointercapture = svg.onpointercancel = svg.onpointerup = e => {
      if (drag && e.pointerId===drag.id) {
        drag=null;
        svg.style.cursor='grab';
      }
    };
    setStart(0);
  };
})();

/* 教材图 2.4-1。取摆球在 P 点刚释放的瞬间，此时绳的拉力与重力的径向分力平衡。 */
;(() => {
  'use strict';
  window.BasicScenes.pendulumForce=function(host) {
    const ink='#17364c',teal='#047669',blue='#235ba2',orange='#c64c19',gray='#587084';
    const a=Math.PI/6, s=Math.sin(a), c=Math.cos(a);
    const x0=300, y0=62, l=356, G=205;
    const px=x0+l*s, py=y0+l*c, rx=G*c*s, ry=G*c*c;
    const sub=n=>`<tspan baseline-shift="sub" font-size="26" font-style="normal">${n}</tspan>`;
    const symbol=(x,y,t,col)=>`<text x="${x}" y="${y}" fill="${col}" font-size="42" font-weight="600" font-style="italic" font-family="Times New Roman,Georgia,serif">${t}</text>`;
    function vector(dx,dy,col,weight=6) {
      const r=Math.hypot(dx,dy);
      return `<g transform="rotate(${Math.atan2(dy,dx)*180/Math.PI})" fill="${col}">
          <path d="M0 0H${r-16}" stroke="${col}" stroke-width="${weight}"/>
          <path d="M${r} 0l-23 -10 4 10 -4 10Z"/></g>`;
    }
    const row=(y,what,name,col)=>symbol(713,y,what,col)+`<text x="796" y="${y}" fill="${col}">${name}</text>`;
    host.innerHTML=`<svg viewBox="0 0 1020 650" xmlns="http://www.w3.org/2000/svg" font-family="Microsoft YaHei,Noto Sans CJK SC,sans-serif" fill="${ink}" font-size="35">
      <defs><radialGradient id="pf-metal" cx=".3" cy=".22" r=".8"><stop stop-color="white"/>
        <stop offset=".28" stop-color="#cadbe7"/><stop offset=".75" stop-color="#668298"/><stop offset="1" stop-color="#244259"/></radialGradient></defs>
      <rect x="188" y="35" width="224" height="26" rx="6" fill="#537381"/>
      <path d="M194 41H406" stroke="#b0c5cd" stroke-width="5"/>
      <path d="M300 62V418 M300 62L${x0-l*s} ${py}" stroke="#93aebb" stroke-width="3" stroke-dasharray="10 9" fill="none"/>
      <path d="M${x0-l*s} ${py}A356 356 0 0 0 ${px} ${py}" fill="none" stroke="#619fba" stroke-dasharray="9 7" stroke-width="4"/>
      <path d="M300 62V167A105 105 0 0 0 ${x0+105*s} ${y0+105*c}Z" fill="#e1f2ef"/>
      <path d="M300 167A105 105 0 0 0 ${x0+105*s} ${y0+105*c}" fill="none" stroke="${teal}" stroke-width="4"/>
      <path d="M300 62L${px} ${py}" stroke="${ink}" stroke-width="5"/>
      <circle cx="300" cy="62" r="9" fill="${ink}"/>
      ${symbol(323,211,'θ',teal)}${symbol(167,220,'l',gray)}
      <circle cx="300" cy="418" r="8" fill="${teal}"/>${symbol(281,474,'O',ink)}
      <g transform="translate(${px} ${py})">
        <path d="M${-rx} ${G-ry}L0 ${G}L${rx} ${ry}" stroke="#7590a0" stroke-width="3" stroke-dasharray="8 7" fill="none"/>
        <path d="M0 92 A92 92 0 0 0 ${92*s} ${92*c}" fill="none" stroke="${teal}" stroke-width="3"/>
        ${symbol(17,134,'θ',teal)}
        <circle r="24" fill="url(#pf-metal)"/>
        ${vector(-rx,-ry,blue)}${vector(0,G,ink)}${vector(rx,ry,gray)}${vector(-rx,G-ry,orange,8)}
        <circle r="4" fill="white"/>
        ${symbol(31,1,'P',ink)}${symbol(-41,-115,'F'+sub('T'),blue)}
        ${symbol(-46,G+25,'G',ink)}${symbol(rx+7,ry+21,'F'+sub('1'),gray)}
        ${symbol(-108,22,'F',orange)}
      </g>
      <path d="M660 70V580" stroke="#dbe5ea" stroke-width="2"/>
      <g font-weight="650"><text x="710" y="125">摆球受力</text><text x="710" y="386">重力的分力</text></g>
      ${row(204,'G','重力',ink)}${row(281,'F'+sub('T'),'拉力',blue)}
      ${row(466,'F'+sub('1'),'沿摆线',gray)}${row(545,'F','沿切线',orange)}
    </svg>`;
  };
})();

/* 教材第 47 页。用同一摆长作半径，弧长和水平投影分别等于 lθ 与 l sin θ。 */
;(() => {
  'use strict';
  window.BasicScenes.smallAngle = function(host) {
    const container=host.parentElement;
    container.classList.add('lab');
    const ink='#17364c', teal='#047669', orange='#bf4b15', muted='#466779';
    const x0=162, y0=61, length=420, base=y0+length;
    const font='Times New Roman,Georgia,serif';
    host.innerHTML=`<svg viewBox="0 0 1020 650" xmlns="http://www.w3.org/2000/svg"
      font-family="Microsoft YaHei,Noto Sans CJK SC,sans-serif" font-size="33" fill="${ink}"
      style="font-variant-numeric:tabular-nums">
      <defs>
        <radialGradient id="sa-steel" cx=".29" cy=".24" r=".81">
          <stop stop-color="white"/><stop offset=".23" stop-color="#bfd5df"/>
          <stop offset=".69" stop-color="#5e8099"/><stop offset="1" stop-color="#122e47"/>
        </radialGradient>
      </defs>
      <rect x="67" y="34" width="190" height="26" rx="6" fill="#527182"/>
      <path d="M72 40H252" stroke="#adc0c9" stroke-width="5"/>
      <path d="M162 61V550" fill="none" stroke="#879ca7" stroke-width="3" stroke-dasharray="8 7"/>
      <path data-sector fill="#e0f1ee" stroke="${teal}" stroke-width="2"/>
      <path data-thread stroke="${ink}" stroke-width="5" fill="none"/>
      <circle cx="162" cy="61" r="8" fill="${ink}"/>
      <text x="126" y="296" font-family="${font}" font-style="italic" font-size="45">l</text>
      <text data-label x="239" y="195" fill="${teal}" font-family="${font}" font-style="italic" font-size="42">θ</text>
      <path data-drop stroke="#97afbc" stroke-width="2.8" stroke-dasharray="8 7" fill="none"/>
      <path data-span fill="none" stroke="${orange}" stroke-width="8" stroke-linecap="round"/>
      <circle data-ball r="18" fill="url(#sa-steel)"/>
      <path data-arc fill="none" stroke="${teal}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="162" cy="481" r="4" fill="${ink}"/>
      <circle data-center r="4" fill="${ink}"/>
      <g font-family="${font}" font-style="italic" font-size="39">
        <text x="107" y="492">O</text><text data-p>P</text>
      </g>
      <g font-size="29">
        <path d="M18 597h30" stroke="${teal}" stroke-width="8"/><text x="58" y="608" fill="${teal}">弧长 <tspan font-family="${font}" font-size="33" font-style="italic">lθ</tspan></text>
        <path d="M175 597h30" stroke="${orange}" stroke-width="8"/><text x="215" y="608" fill="${orange}">投影 <tspan font-family="${font}" font-size="33"><tspan font-style="italic">l</tspan> sin <tspan font-style="italic">θ</tspan></tspan></text>
      </g>
      <path d="M410 56V595" stroke="#d7e6eb" stroke-width="2"/>
      <text x="474" y="108" font-weight="600">摆角</text>
      <text x="952" y="109" text-anchor="end" font-weight="700" font-size="53" data-deg></text>
      <g fill="${teal}">
        <text x="474" y="229"><tspan font-family="${font}" font-style="italic" font-size="46">θ</tspan>（弧度）</text>
        <text data-radian x="952" y="229" text-anchor="end" font-size="46" font-weight="650"></text>
        <rect x="474" y="258" width="478" height="21" rx="5" fill="#e9f0f2"/>
        <rect x="474" y="258" data-radbar height="21" rx="5"/>
      </g>
      <g fill="${orange}">
        <text x="474" y="380" font-family="${font}" font-size="46">sin <tspan font-style="italic">θ</tspan></text>
        <text data-sine x="952" y="380" text-anchor="end" font-size="46" font-weight="650"></text>
        <rect x="474" y="409" width="478" height="21" rx="5" fill="#e9f0f2"/>
        <rect x="474" y="409" data-sinbar height="21" rx="5"/>
      </g>
      <path d="M474 493H952" stroke="#d7e6eb" stroke-width="2"/>
      <text x="474" y="573" fill="${muted}">差值约为</text>
      <text data-gap x="952" y="574" text-anchor="end" font-size="43" font-weight="600"></text>
    </svg>`;
    const controls=document.createElement('div');
    controls.className='angle-controls';
    const button=d=>`<button type="button" data-degree="${d}">${d}°</button>`;
    controls.innerHTML=button(0)+'<input type="range" min="0" max="20" step="0.1" value="5" aria-label="调节单摆摆角（度）">'+button(5)+button(20);
    container.querySelector('.angle-controls')?.remove();
    container.appendChild(controls);
    const range=controls.querySelector('input');
    const buttons=controls.querySelectorAll('button');
    const el=k=>host.querySelector('[data-'+k+']');
    const set=(k,a,v)=>el(k).setAttribute(a,v);
    const label=(k,v)=>el(k).textContent=v;
    function adjust(deg) {
      const r=deg*Math.PI/180, s=Math.sin(r), c=Math.cos(r);
      const x=x0+length*s, y=y0+length*c;
      const arc=R=>`M${x0} ${y0+R} A${R} ${R} 0 0 0 ${x0+R*s} ${y0+R*c}`;
      set('sector','d',deg?arc(106)+`L${x0} ${y0} Z`:'');
      set('label','visibility',deg?'visible':'hidden');
      set('label','x',x0+135*s+18);
      set('thread','d',`M${x0} ${y0} L${x} ${y}`);
      set('drop','d',`M${x} ${y}V542`);
      set('span','d',deg?`M${x0} 542H${x}`:'');
      for (const k of ['ball','center']) {set(k,'cx',x);set(k,'cy',y)}
      set('arc','d',deg?arc(length):'');
      set('p','x',x+26);set('p','y',y+6);
      label('deg',deg+'°');
      label('radian',r.toFixed(5));label('sine',s.toFixed(5));
      label('gap',deg && r-s<1e-5 ? '< 0.00001' : (r-s).toFixed(5));
      // Both bars use the same fixed scale, including at zero.
      set('radbar','width',478*deg/20);
      set('sinbar','width',478*s/(Math.PI/9));
      range.value=String(deg);
      range.setAttribute('aria-valuetext',deg+' 度，弧度值 '+r.toFixed(5)+'，正弦值 '+s.toFixed(5));
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.degree===deg)));
    }
    buttons.forEach(b=>b.onclick=()=>adjust(+b.dataset.degree));
    range.oninput=()=>adjust(range.valueAsNumber);
    range.onpointerup=()=>range.blur();
    adjust(range.valueAsNumber);
  };
})();

;(() => {
  'use strict';
  const scenes = window.BasicScenes || (window.BasicScenes = {});
  const ink = '#17364c', teal = '#047669', blue = '#235ba2', orange = '#cf521f';
  const label = (x, y, text, size = 32, color = ink, weight = 600) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="middle" dominant-baseline="central">${text}</text>`;
  const symbol = s => `<tspan font-family="Cambria, Times New Roman, serif" font-style="italic">${s}</tspan>`;
  const guide = (x, y1, y2, color = teal) =>
    `<path d="M${x} ${y1}V${y2}" fill="none" stroke="${color}" stroke-width="2.6" stroke-dasharray="8 7" opacity=".72"/>`;
  function arrow(x1, y, x2, color, w = 6) {
    const d = Math.sign(x2 - x1), neck = x2 - d * (w * 2.4 + 6), h = w + 5;
    return `<path d="M${x1} ${y}H${neck}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>
      <path d="M${x2} ${y}L${neck} ${y - h}V${y + h}Z" fill="${color}"/>`;
  }
  function paint(host, mode, description, draw) {
    const prefix = 'os-' + mode + '-';
    const gradient = (key, values) =>
      `<linearGradient id="${prefix + key}" x1="0%" y1="0%" x2="0%" y2="100%">${values.map(([p, c]) => `<stop offset="${p}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const url = key => `url(#${prefix + key})`;
    const defs = `<defs>
      ${gradient('rail', [[0,'#6d8799'], [23,'#f8fcff'], [48,'#cbd9e1'], [83,'#7e98ac'], [100,'#bacbd6']])}
      ${gradient('mount', [[0,'#dce7ed'],[100,'#97afbf']])}
      ${gradient('wire', [[0,'#65869d'],[22,'#bcd3e1'],[51,'#789ab1'],[82,'#54738b'],[100,'#7797ad']])}
      <radialGradient id="${prefix}bead" cx="31%" cy="24%" r="79%">
        <stop stop-color="#fff1c6"/><stop offset="22%" stop-color="#ffb56b"/>
        <stop offset="58%" stop-color="#ed762e"/><stop offset="89%" stop-color="#c95019"/>
        <stop offset="100%" stop-color="#e4793e"/>
      </radialGradient>
    </defs>`;
    // The front and rear halves of each turn bracket the rod in the drawing order.
    function rod(y, x, left = 139, right = 953, turns = 15, radius = 34) {
      const coil = radius * .67, start = left + 14, end = x - radius - 9;
      const pitch = (end - start) / turns, skew = Math.min(11, pitch * .46);
      let back = '', front = '';
      const n = val => +val.toFixed(2);
      for (let i = 0; i < turns; i++) {
        const a = start + pitch * i, b = a + pitch / 2, c = a + pitch;
        back += `M${n(a)} ${n(coil)}C${n(a + skew)} ${n(coil)} ${n(b + skew)} ${n(-coil)} ${n(b)} ${n(-coil)}`;
        front += `M${n(b)} ${n(-coil)}C${n(b - skew)} ${n(-coil)} ${n(c - skew)} ${n(coil)} ${n(c)} ${n(coil)}`;
      }
      const mount = u => `<g transform="translate(${u} 0)">
        <rect x="-8" y="-50" width="16" height="100" rx="3" fill="${url('mount')}" stroke="#49657b" stroke-width="2"/>
        <path d="M-3 -47V46" stroke="#f2f7fa" stroke-width="2.5"/>
        <path d="M5 -47V46" stroke="#7690a3" stroke-width="3"/>
      </g>`;
      return `<g transform="translate(0 ${y})" stroke-linecap="round" fill="none">
        <path d="${back}" stroke="#829dad" stroke-width="5.5"/>
        <rect x="${left}" y="-6" width="${right-left}" height="12" fill="${url('rail')}" stroke="#5f788b" stroke-width="1.1"/>
        <path d="M${left} ${n(coil)}H${start}M${end} ${n(coil)}Q${end+9} ${n(coil)} ${end+11} 10H${x - 12}" stroke="#4d6b81" stroke-width="6"/>
        <path d="${front}" stroke="#37566d" stroke-width="6.6"/>
        <path d="${front}" stroke="${url('wire')}" stroke-width="3.5"/>
        ${mount(left)}${mount(right)}
        <circle cx="${x}" r="${radius}" fill="${url('bead')}" stroke="#b54c1a" stroke-width="1.7"/>
      </g>`;
    }
    host.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1020 650" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${description}" style="display:block;font-family:'Microsoft YaHei','Noto Sans CJK SC',sans-serif">
      <rect width="1020" height="650" fill="white"/>${defs}${draw(rod)}</svg>`;
  }

  scenes.oscillator = function (host) {
    paint(host, 'oscillator', '以平衡位置 O 为原点，向右为正。弹簧处于原长、伸长 2 cm 和压缩 2 cm 的状态。', rod => {
      const o = 586, r = 790, l = 382;
      return guide(o, 35, 555) + guide(l, 420, 555, blue) + guide(r, 255, 555, blue)
        + label(61, 95, '平衡') + rod(95, o)
        + label(61, 255, '拉伸') + rod(255, r)
        + label(61, 415, '压缩') + rod(415, l)
        + arrow(139, 555, 966, ink, 4)
        + `<path d="M${o} 542v26 M${l} 543v24 M${r} 543v24" stroke="${ink}" stroke-width="4"/>`
        + label(o, 600, symbol('O'), 38, teal)
        + label(l, 600, '−2 cm', 32, blue) + label(r, 600, '+2 cm', 32, blue)
        + label(982, 552, symbol('x'), 38) + label(895, 514, '正方向', 28);
    });
  };

  scenes.forces = function (host) {
    paint(host, 'forces', '左侧小球的位移向左，回复力向右。平衡位置两者都为零。右侧小球的位移向右，回复力向左。', rod => {
      const o = 586;
      function displaced(y, d) {
        const x = o + d * 204, tip = x - d * 143;
        return rod(y, x) + label(61, y, d < 0 ? '左侧' : '右侧')
          + guide(x, y + 37, y + 75, blue)
          + arrow(o, y + 75, x, blue, 6) + label((o + x)/2, y + 102, symbol('x'), 39, blue)
          + `<path d="M${x} ${y}H${tip}" stroke="#fff" stroke-width="12"/>
             <circle cx="${x}" cy="${y}" r="8" fill="${orange}" stroke="white" stroke-width="3"/>`
          + arrow(x, y, tip, orange, 8) + label((tip + x)/2, y - 48, symbol('F'), 39, orange);
      }
      return guide(o, 60, 615) + label(o, 33, symbol('O'), 38, teal)
        + displaced(102, -1)
        + rod(314, o) + label(61, 314, '平衡')
        + label(715, 265, symbol('F') + ' = 0', 34, orange)
        + label(715, 386, symbol('x') + ' = 0', 34, blue)
        + displaced(505, 1);
    });
  };

  scenes.energy = function (host) {
    paint(host, 'energy', '理想弹簧振子从左端经过平衡位置到右端。两端机械能全部为弹性势能，经过 O 时全部为动能，机械能守恒。', rod => {
      const o = 408;
      function row(y, d, position) {
        return label(66, y, position, 30) + rod(y, o + d * 126, 139, 637, 10, 30)
          + `<rect x="694" y="${y - 33}" width="282" height="66" rx="5" fill="${d ? teal : blue}"/>`
          + label(835, y, d ? '弹性势能' : '动能', 32, 'white')
          + label(835, y + 66, d ? '动能为 0' : '弹性势能为 0', 28, ink, 500);
      }
      return guide(o, 73, 597) + label(o, 42, symbol('O'), 38, teal)
        + label(835, 42, '机械能', 32)
        + `<path d="M694 83V67H976V83" stroke="${ink}" stroke-width="2.8" fill="none"/>`
        + row(143, -1, '左端') + row(332, 0, '经过 ' + symbol('O')) + row(521, 1, '右端');
    });
  };
})();

window.BasicScenes.sample = function(host) {
  'use strict';
  // Move the measured displacement, not the ball, from the ruler to the graph.
  // The two axes use the same 70 px/cm scale. One physical cycle lasts 2 s.
  const ink='#17364c', blue='#235ba2', teal='#047669', orange='#cf521f';
  const count=8, period=2, X=510, Y=177, tx=i=>104+102*i, ty=447;
  const sin=i=>Math.sin(Math.PI*i/4), dx=i=>140*sin(i);
  const label=(x,y,s,c=ink,size=28,anchor='middle',weight=500)=>
    '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+c+'">'+s+'</text>';
  const line=(d,c,w=2,extra='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+extra+'/>';
  const dots=Array.from({length:count+1},(_,i)=>i);
  const grid=dots.map(i=>line('M'+tx(i)+' 291V599',i%2?'#dbe6eb':'#cadce3',2,'stroke-dasharray="5 7"')).join('')
    +[-2,-1,1,2].map(m=>line('M104 '+(ty-70*m)+'H932','#d4e1e8',2,'stroke-dasharray="5 7"')).join('');
  // The trace advances at constant horizontal speed, not constant arc speed.
  // Cache equally spaced points, then append the exact point for this frame.
  const subdivisions=40;
  const trace=Array.from({length:count*subdivisions},(_,k)=>{
    const j=k/subdivisions;
    return (k?'L':'M')+tx(j).toFixed(3)+' '+(ty-dx(j)).toFixed(3);
  });
  const timeLabel=i=>String(i*.25);
  host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1020 650" width="100%" height="100%" role="img" aria-label="水平弹簧振子每隔0.25秒记录一次位移。将向右的位移转为向上、向左的位移转为向下，移到对应时刻，最后连成平滑曲线。" font-family="Microsoft YaHei,Noto Sans CJK SC,sans-serif" style="display:block;font-variant-numeric:tabular-nums">
    <defs>
      <linearGradient id="spr-rod" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="#415969"/><stop offset=".15" stop-color="#a0b6c2"/><stop offset=".35" stop-color="#fdfefe"/><stop offset=".54" stop-color="#c3d2d9"/><stop offset=".9" stop-color="#50697c"/><stop offset="1" stop-color="#273f56"/>
      </linearGradient>
      <linearGradient id="spr-metal" x1="0" y1="0" x2="1" y2="0">
        <stop stop-color="#536c7b"/><stop offset=".22" stop-color="#d2e0e6"/><stop offset=".4" stop-color="#fff"/><stop offset=".75" stop-color="#8ca6b8"/><stop offset="1" stop-color="#455e73"/>
      </linearGradient>
      <linearGradient id="spr-coil" x1="0" y1="0" x2=".12" y2="1">
        <stop stop-color="#243949"/><stop offset=".14" stop-color="#90a7b8"/><stop offset=".24" stop-color="#f4f9ff"/><stop offset=".36" stop-color="#7b9bac"/><stop offset=".6" stop-color="#294456"/><stop offset=".82" stop-color="#7396a7"/><stop offset="1" stop-color="#192f3d"/>
      </linearGradient>
      <radialGradient id="spr-ball" cx=".29" cy=".23" r=".81">
        <stop stop-color="#fffad8"/><stop offset=".15" stop-color="#ffb667"/><stop offset=".36" stop-color="#fc7e37"/><stop offset=".62" stop-color="#df4815"/><stop offset=".87" stop-color="#943416"/><stop offset="1" stop-color="#602219"/>
      </radialGradient>
      <radialGradient id="spr-shadow">
        <stop stop-color="#3d5365" stop-opacity=".21"/><stop offset="1" stop-color="#3d5365" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1020" height="650" fill="white"/>
    <g font-weight="650" font-size="33">
      <text id="spr-time" x="52" y="38" fill="${blue}"></text>
      <text id="spr-instruction" x="510" y="38" font-size="30" text-anchor="middle" fill="${ink}"></text>
      <text id="spr-value" x="965" y="38" text-anchor="end" fill="${orange}"></text>
    </g>
    <g stroke-linejoin="round" stroke-linecap="round">
      <path d="M89 100H932" stroke="#b9c9cc" stroke-width="16" opacity=".28" transform="translate(1 7)"/>
      <path id="spr-far" stroke="#495f72" fill="none" stroke-width="6"/>
      <rect x="81" y="91" width="858" height="16" fill="url(#spr-rod)" rx="5"/>
      <path id="spr-near-rim" stroke="#364f60" fill="none" stroke-width="8"/>
      <path id="spr-near" stroke="url(#spr-coil)" fill="none" stroke-width="6"/>
      ${[72,925].map(x=>`<g transform="translate(${x} 0)">
        <path d="M0 56L8 50H28V137L20 144H0Z" fill="#526c7b"/>
        <rect x="0" y="56" width="21" height="88" rx="3" fill="url(#spr-metal)" stroke="#43596a"/>
        <path d="M0 56L8 50H28L21 56Z" fill="#c9d7df"/>
        ${[67,132].map(y=>`<circle cx="10.5" cy="${y}" r="4" fill="#475d6c"/><path d="M8 ${y}h5" stroke="#b7c9d4" stroke-width="1.5"/>`).join('')}
      </g>`).join('')}
      ${line('M510 55V180',teal,2.5,'stroke-dasharray="4 6"')}
      <g id="spr-sphere">
        <path d="M-40 73Q-32 73 -32 85L-23 90" stroke="#4c6b7c" stroke-width="6" fill="none"/>
        <ellipse cx="0" cy="143" rx="53" ry="9" fill="url(#spr-shadow)"/>
        <circle cy="99" r="39" fill="url(#spr-ball)" stroke="#a04420" stroke-width="1.6"/>
        <ellipse cx="-14" cy="81" rx="11" ry="6" transform="rotate(-29 -14 81)" fill="white" opacity=".45"/>
        <path d="M-28 120Q-4 143 22 125" fill="none" stroke="#ffba76" opacity=".52" stroke-width="2"/>
        <path d="M0 138V177" stroke="${orange}" stroke-dasharray="5 5" stroke-width="3"/>
      </g>
    </g>
    <path d="M182 177H856" stroke="${ink}" stroke-width="3"/>
    <path d="M853 169L872 177L853 185Z" fill="${ink}"/>
    ${label(895,186,'x / cm',ink,28,'start')}
    ${[-2,-1,0,1,2].map(m=>`${line('M'+(X+70*m)+' 166v22',ink,2.5)}${label(X+70*m,218,m===0?'O':m>0?'+'+m:'−'+(-m),m===0?teal:ink,28,'middle',m===0?700:500)}`).join('')}
    <path id="spr-ruler" fill="none" stroke="${orange}" stroke-width="6"/>
    <circle id="spr-pointer" cy="177" r="8" fill="${orange}"/>
    ${grid}
    <path d="M104 601V263M104 447H975" fill="none" stroke="${ink}" stroke-width="3"/>
    <path d="M96 266L104 246L112 266ZM971 439L992 447L971 455Z" fill="${ink}"/>
    ${label(124,265,'x / cm',ink,28,'start')}${label(992,486,'t / s',blue,28,'end')}
    ${[-2,-1,0,1,2].map(m=>line('M95 '+(ty-70*m)+'h9',ink,2.5)+label(83,ty-70*m+10,m===0?'0':m>0?'+'+m:'−'+(-m),ink,28,'end')).join('')}
    <rect id="spr-column" y="290" width="28" height="312" rx="10" fill="#dceafd" opacity=".7"/>
    <path id="spr-guide" stroke="${blue}" stroke-dasharray="6 7" stroke-width="2.5"/>
    <path id="spr-level" stroke="${orange}" stroke-dasharray="6 6" stroke-width="2.5"/>
    ${dots.map(i=>line('M'+tx(i)+' 447v9',ink,2.5)+'<text x="'+tx(i)+'" y="637" font-size="27" text-anchor="middle" fill="'+blue+'" data-spr-tick="'+i+'">'+timeLabel(i)+'</text>').join('')}
    <path id="spr-curve" stroke="${teal}" stroke-width="5" stroke-linecap="round" fill="none"/>
    ${dots.map(i=>`<circle data-spr-record="${i}" cx="${tx(i)}" cy="${ty-dx(i)}" r="8" fill="${teal}" stroke="white" stroke-width="2"/>`).join('')}
    <g id="spr-probe">
      <path id="spr-vector" stroke="${orange}" stroke-width="6" stroke-linecap="round"/>
      <circle r="5" fill="${ink}"/>
      <circle id="spr-target" r="11" fill="${orange}" stroke="white" stroke-width="3"/>
    </g>
    <circle id="spr-tip" r="11" fill="${orange}" stroke="white" stroke-width="3"/>
  </svg>`;
  const get=id=>host.querySelector('#spr-'+id);
  const ticks=Array.from(host.querySelectorAll('[data-spr-tick]'));
  const samples=Array.from(host.querySelectorAll('[data-spr-record]'));
  const set=(id,key,val)=>get(id).setAttribute(key,val);
  const word=(id,text)=>{const e=get(id);if(e.textContent!==text)e.textContent=text;};
  const clamp=x=>Math.max(0,Math.min(x,1));
  const ease=x=>{const q=clamp(x);return q*q*(3-2*q);};
  // A pitched helix wraps around the guide rod. Its rear half is occluded by the rod.
  function spring(cx) {
    const pitch=(cx-40-93)/17;
    let near='',far='';
    for(let i=0;i<17;i++){
      const x=93+i*pitch;
      far+='M'+x+' 73c-15 0 '+(pitch/2-15)+' 52 '+(pitch/2)+' 52';
      near+='M'+(x+pitch/2)+' 125c15 0 '+(pitch/2+15)+' -52 '+(pitch/2)+' -52';
    }
    set('far','d',far);set('near','d',near);set('near-rim','d',near);
    set('sphere','transform','translate('+cx+' 0)');
    set('pointer','cx',cx);set('ruler','d','M510 177H'+cx);
  }
  return function(u) {
    const clock=22*clamp(u);
    const i=Math.min(8,Math.max(0,Math.floor((clock+.23)/2)));
    const local=clock-(2*i-.23);
    const stage=clamp(local/.65);
    const end=clock>=18;
    const t=end?count*(clock-18)/4:(i===0?0:i-1+stage);
    const px=dx(t);
    const turn=ease((local-.82)/.82);
    const landed=local>=1.64;
    spring(X+px);
    const value=Math.abs(px/70);
    const signed=Math.abs(px)<.35?'0':(px>0?'+':'−')+(Math.round(value*100)/100);
    word('time','t = '+(period*t/count).toFixed(2)+' s');
    word('value','x '+(Math.abs(value-Math.round(value))<1e-6?'= ':'≈ ')+signed+' cm');
    word('instruction',end?'跟着小球，平滑连线':landed?'标出这个点':local<.82?'读出小球的位移':i%4===0?'位移为零，画在时间轴上':px>0?'右侧取正，画在轴上方':'左侧取负，画在轴下方');
    set('column','x',tx(i)-14);
    set('guide','d',end?'M'+tx(t)+' '+(ty-px)+'V599':'M'+tx(i)+' 295V601');
    set('level','d','M104 '+(ty-dx(i))+'H'+tx(i));
    set('level','opacity',!end&&landed&&i%4!==0 ? .65 : 0);
    set('column','opacity',end?0:(i===0?1:ease((local-.51)/.2))*.72);
    set('guide','opacity',end ? .65 : (i===0?1:ease((local-.51)/.2))*.7);
    ticks.forEach((s,k)=>{
      const current=i===k&&!end&&local>.51;
      s.setAttribute('fill',current?blue:ink);
      s.setAttribute('font-weight',current?750:450);
    });
    // The orange copy starts under the ball. Its base moves to the selected time
    // as the ruler turns 90 degrees. The original ball always stays on its rod.
    const px0=X+(tx(i)-X)*turn,py0=Y+(ty-Y)*turn+56*Math.sin(Math.PI*turn);
    set('probe','transform','translate('+px0+' '+py0+') rotate('+(-90*turn)+')');
    set('probe','opacity',end?0:clamp((local-.68)/.15));
    set('vector','d','M0 0H'+px);
    set('target','cx',px);
    samples.forEach((s,k)=>s.setAttribute('opacity',k<i||k===i&&landed?1:0));
    set('tip','opacity',end?1:0);
    if (end) {
      const x=tx(t), y=ty-px;
      const prefix=trace.slice(0,Math.ceil(t*subdivisions)).join('');
      set('curve','d',prefix+(prefix?'L':'M')+x+' '+y);
      set('tip','cx',x);
      set('tip','cy',y);
    } else {
      set('curve','d','M104 447');
    }
  };
};

/* 单摆实验，教材图 2.5-1、图 2.5-3。悬点、线长终点与球心分别标定。 */
;(() => {
  const scenes = window.BasicScenes || (window.BasicScenes = {});
  const ink = '#17364c', blue = '#235ba2', green = '#047669', orange = '#cf521f';
  const sans = "'Microsoft YaHei','Noto Sans CJK SC',sans-serif";
  let serial = 0;
  const text = (x,y,body,size=32,fill=ink,weight=500,anchor='middle') =>
    `<text x="${x}" y="${y}" style="font-family:${sans}" text-anchor="${anchor}" font-size="${size}" fill="${fill}" font-weight="${weight}">${body}</text>`;
  const symbol = (letter,size=42) =>
    `<tspan style="font-family:'Times New Roman','Liberation Serif',serif;font-size:${size}px;font-style:italic">${letter}</tspan>`;
  const stroke = (d,color,width=2,extra='') =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const guide = (x1,x2,y,color) => stroke(`M${x1} ${y}H${x2}`,color,2,'stroke-dasharray="7 6" opacity=".8"');
  function dimension(x,top,end,color,gap=0) {
    const mid=(top+end)/2;
    return stroke(`M${x} ${top+8}V${mid-gap} M${x} ${mid+gap}V${end-8}`,color,3)+
      `<path fill="${color}" d="M${x} ${top}l-7 19 7 -3 7 3Z M${x} ${end}l-7 -19 7 3 7 -3Z"/>`;
  }
  function apparatus(pivot) {
    const prefix = 'pen-'+(++serial)+'-';
    const paint = k => 'url(#'+prefix+k+')';
    const ramp = (k,colors,vertical=false) => `<linearGradient id="${prefix+k}" x2="${vertical?0:1}" y2="${vertical?1:0}">
      ${colors.map(([n,c])=>`<stop offset="${n}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const steel = [[0,'#304550'],[10,'#82959f'],[26,'#c3d0d6'],[37,'#fff'],[49,'#e3eef5'],[64,'#889fae'],[86,'#526573'],[100,'#172f40']];
    const enamel = [[0,'#142f41'],[15,'#355975'],[34,'#658497'],[49,'#3e667f'],[80,'#1b3a51'],[100,'#0d2737']];
    const ball = (x,y,r,attr='') => `<g transform="translate(${x} ${y})" ${attr}>
      <g transform="scale(${r/100})">
        <circle r="99" fill="${paint('globe')}" stroke="#425968" stroke-width="2"/>
        <ellipse cx="-26" cy="-50" rx="35" ry="15" transform="rotate(-23 -26 -50)" fill="#fff" opacity=".8"/>
        <path d="M-85 18Q-36 38 52 15Q81 8 95 -10Q93 48 39 77Q-44 101 -85 18Z" fill="${paint('reflection')}" opacity=".76"/>
        <path d="M-78 42Q-24 102 58 56Q-12 117 -78 42" fill="#d8ecf2" opacity=".35"/>
      </g>
    </g>`;
    const defs = `<defs>
      ${ramp('pole',steel)}${ramp('bar',steel,true)}${ramp('collar',enamel)}${ramp('clamp',enamel,true)}
      ${ramp('foot',[[0,'#16374d'],[15,'#284c66'],[89,'#112f42'],[92,'#385b71'],[100,'#142d41']])}
      ${ramp('reflection',[[0,'#32526a'],[47,'#132d3e'],[88,'#80a7b7'],[100,'#375466']],true)}
      <radialGradient id="${prefix}globe" cx="47%" cy="45%" r="58%" fx="31%" fy="18%">
        <stop offset="0" stop-color="#fff"/><stop offset=".23" stop-color="#e5f2f6"/>
        <stop offset=".5" stop-color="#a4b9c7"/><stop offset=".74" stop-color="#4b6474"/>
        <stop offset=".88" stop-color="#263e4c"/><stop offset=".96" stop-color="#7b97a5"/>
        <stop offset="1" stop-color="#344c60"/>
      </radialGradient>
      <radialGradient id="${prefix}shadow">
        <stop stop-color="#15374d" stop-opacity=".31"/><stop offset="1" stop-color="#15374d" stop-opacity="0"/>
      </radialGradient>
    </defs>`;
    const stand = `
      <ellipse cx="157" cy="610" rx="157" ry="24" fill="${paint('shadow')}"/>
      <path d="M27 600h31v13q-16 5 -31 0ZM188 596h31v12q-15 6 -31 1Z" fill="#1c2e36"/>
      <path d="M19 580L233 564V590Q232 597 223 600L193 611Q186 615 177 615L28 608Q19 608 19 600Z" fill="${paint('foot')}"/>
      <path d="M24 576L70 557Q75 555 85 555L222 560Q242 562 226 570L191 586Q185 589 175 589L28 584Q12 583 24 576Z" fill="#4d7186" stroke="#36596f" stroke-width="2"/>
      <path d="M34 582L175 587Q185 587 191 584L225 569" stroke="#96b6c9" stroke-width="2" fill="none"/>
      <ellipse cx="99" cy="570" rx="35" ry="8" fill="#193a51"/>
      <path d="M68 550H130V568C130 579 68 579 68 568Z" fill="${paint('collar')}"/>
      <ellipse cx="99" cy="550" rx="31" ry="8" fill="#7997a5"/>
      <rect x="88" y="32" width="22" height="521" rx="3" fill="${paint('pole')}" stroke="#456070"/>
      <ellipse cx="99" cy="32" rx="11" ry="3.5" fill="#cedae1" stroke="#546872"/>
      <rect x="78" y="44" width="42" height="65" rx="8" fill="${paint('collar')}"/>
      <rect x="46" y="64" width="${pivot-31}" height="17" rx="4" fill="${paint('bar')}" stroke="#536b7b"/>
      <rect x="71" y="53" width="56" height="41" rx="8" fill="${paint('clamp')}" stroke="#172f42" stroke-width="2"/>
      <circle cx="99" cy="73" r="13" fill="#142f42"/>
      <circle cx="99" cy="73" r="10" fill="${paint('pole')}"/>
      <path d="M93 78L105 68" stroke="#243847" stroke-width="3.5"/>
      <rect x="49" y="48" width="30" height="8" rx="2" fill="${paint('bar')}"/>
      <rect x="36" y="36" rx="4" width="17" height="33" fill="${paint('collar')}"/>
      <g transform="translate(${pivot} 0)">
        <rect x="-16" y="57" width="32" height="39" rx="5" fill="${paint('collar')}"/>
        <rect x="-6" y="43" width="12" height="17" fill="${paint('pole')}"/>
        <rect x="-14" y="36" width="28" height="12" rx="3" fill="${paint('clamp')}"/>
        <path d="M-10 94H10L5 101H-5Z" fill="#17364c"/>
      </g>`;
    const cord = (x,y) => stroke(`M${pivot} 100L${x} ${y}`,'#213c4d',4,'data-pen="cord"');
    const pin = `<circle cx="${pivot}" cy="100" r="6" fill="${orange}" stroke="white" stroke-width="1.5"/>`;
    function mount(host,content,description) {
      host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1020 650" width="100%" height="100%" style="display:block" role="img" aria-label="${description}">
        ${defs}<rect width="1020" height="650" fill="#fff"/>${stand}${content}</svg>`;
    }
    return {ball,cord,pin,mount};
  }

  scenes.length = function(host) {
    const {ball,cord,pin,mount}=apparatus(290);
    const content = `
      ${cord(290,520)}
      ${ball(290,520,18)}
      ${guide(180,284,100,orange)}${guide(297,411,100,blue)}
      ${guide(180,290,520,orange)}${guide(290,411,502,blue)}
      ${pin}
      ${stroke('M290 520h-17','#fff',4)}
      ${stroke('M290 520h-17',orange,2)}
      <circle cx="290" cy="520" r="4.5" fill="${orange}" stroke="white" stroke-width="1.6"/>
      ${stroke('M299 96L356 48H387',ink,2)}
      ${text(433,58,'悬点')}
      ${dimension(190,100,520,orange,32)}
      ${text(190,323,'摆长 '+symbol('l'),30,orange,600)}
      ${dimension(401,100,502,blue,32)}
      ${text(401,314,'线长',30,blue,600)}
      <circle cx="290" cy="520" r="34" fill="none" stroke="#8eaabc" stroke-width="2.5"/>
      ${stroke('M319 502L390 477 M416 468L612 399 M302 552L696 520','#9eb6c5',2.3,'stroke-dasharray="9 8"')}
      ${stroke('M753 65V376','#273e4d',8)}
      ${stroke('M751 65V233','#829ca7',2)}
      ${ball(753,376,138)}
      ${guide(614,944,238,blue)}${guide(753,944,514,blue)}
      ${stroke('M749 238H757',blue,5)}
      ${stroke('M663 189L687 189L743 232',blue,2.5)}
      ${text(617,200,'球顶',32,blue)}
      ${stroke('M625 376H753V242','#fff',8)}
      ${stroke('M596 376H753V242',orange,3)}
      <circle cx="753" cy="376" r="8" fill="${orange}" stroke="white" stroke-width="3"/>
      ${text(545,387,'球心',33,orange,600)}
      ${dimension(932,238,514,blue,0)}
      ${text(970,388,symbol('d',45),34,blue,600)}
      ${text(925,200,'直径',30,blue)}
      ${text(753,601,'摆球局部放大',29,'#48697f')}
    `;
    mount(host,content,'摆长 l 从悬点量到球心。线长从悬点量到球顶。放大图示出直径 d 和球心。');
  };

  scenes.count = function(host) {
    const x0=365,y0=100,L=405,r=26,angle=23*Math.PI/180;
    const {ball,cord,pin,mount}=apparatus(x0);
    const dx=L*Math.sin(angle),ey=y0+L*Math.cos(angle);
    const rows=Array.from({length:5},(_,i)=>{
      const y=107+i*105, right=i%2===0, color=right?green:orange;
      return `<g transform="translate(0 ${y})">
        <circle cx="674" r="8" stroke="#b6cbd2" stroke-width="2" fill="white"/>
        <g data-pen="entry" fill="${color}" visibility="hidden">
          <circle cx="674" r="11"/>
          ${right?'<path d="M709 -3H745V-12L765 0 745 12V3H709Z"/>':'<path d="M765 -3H729V-12L709 0 729 12V3H765Z"/>'}
          ${text(814,12,right?'向右':'向左',34,ink)}
          ${text(925,15,right?'数 '+i/2:'不计',43,color,700)}
        </g>
      </g>`;
    }).join('');
    const content = `
      ${stroke(`M${x0} ${y0}V554`,'#8aa9ba',2.8,'stroke-dasharray="8 8"')}
      ${stroke(`M${x0-dx} ${ey}A${L} ${L} 0 0 0 ${x0+dx} ${ey}`,'#9bb6c8',3.4)}
      ${stroke('M365 546l-8 13h16Z',ink,3)}
      ${text(365,603,'最低点',32)}
      ${text(509,97,'摆角已放大',27,'#496b7c')}
      <circle data-pen="focus" cx="365" cy="505" r="35" fill="none" stroke-width="4"/>
      ${cord(x0,505)}${pin}
      ${ball(x0,505,r,'data-pen="bob"')}
      <path data-pen="velocity"/>
      ${stroke('M674 107V527','#cfdee5',3)}
      <path data-pen="progress" stroke="#66889e" stroke-width="3"/>
      ${rows}
      <circle data-pen="current" cx="674" r="18" fill="none" stroke-width="3.5"/>
    `;
    mount(host,content,'摆球在竖直平面内往复摆动。向右通过最低点时依次记 0、1、2，向左通过最低点时不计数。');
    const elem=key=>host.querySelector('[data-pen="'+key+'"]');
    const cable=elem('cord'), bob=elem('bob'), arrow=elem('velocity'), focus=elem('focus');
    const progress=elem('progress'), current=elem('current'), rowsEl=host.querySelectorAll('[data-pen="entry"]');
    // 归一化时间内的每个半周期由 0.08 的教学定格与 0.15 的真实相位推进组成。
    // 小角度近似下角位移为正弦量，图中仅放大摆角。球心保持在半径为摆长的圆弧上。
    function frame(u) {
      const s=Math.min(1,Math.max(0,Number(u)||0))*100;
      const i=Math.min(4,Math.floor((s+1e-8)/23));
      const fraction=Math.max(0,Math.min(1,(s-i*23-8)/15));
      const phase=(i+fraction)*Math.PI;
      const theta=angle*Math.sin(phase), speed=Math.cos(phase);
      const x=x0+L*Math.sin(theta), y=y0+L*Math.cos(theta);
      const direction=speed>=0?1:-1, color=direction===1?green:orange;
      const held=fraction===0;
      cable.setAttribute('d',`M${x0} ${y0}L${x} ${y}`);
      bob.setAttribute('transform',`translate(${x} ${y})`);
      // 速度方向与轨迹相切。端点速度为零，隐藏箭头。
      const len=92*Math.abs(speed), tip=Math.min(23,len*.48);
      arrow.setAttribute('transform',`translate(${x} ${y}) rotate(${-theta*180/Math.PI}) scale(${direction} 1)`);
      arrow.setAttribute('d',`M44 -4H${44+len-tip}V${-tip*.55}L${44+len} 0  ${44+len-tip} ${tip*.55}V4H44Z`);
      arrow.setAttribute('fill',color);
      arrow.setAttribute('visibility',len<12?'hidden':'visible');
      focus.setAttribute('visibility',held?'visible':'hidden');
      focus.setAttribute('stroke',color);
      current.setAttribute('cy',107+i*105);
      current.setAttribute('visibility',held?'visible':'hidden');
      current.setAttribute('stroke',i%2===0?green:orange);
      progress.setAttribute('d',`M674 107V${107+i*105}`);
      rowsEl.forEach((row,j)=>{
        row.setAttribute('visibility',j<=i?'visible':'hidden');
        row.setAttribute('opacity',j===i && held?'1':'.82');
      });
    }
    frame(0);
    return frame;
  };
})();

/* A transverse-wave demonstrator and an oscilloscope trace of a single point.
 * Each frame is reconstructed from its absolute time, including on rewind. */
(function () {
  'use strict';
  const ink = '#17364c', sea = '#047669', blue = '#235ba2', orange = '#bf491b';
  const omega = 2 * Math.PI;
  const frame = (description, inner) =>
    `<svg viewBox="0 0 1020 650" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${description}" style="display:block;background:#fff;font-family:'Microsoft YaHei','Noto Sans CJK SC',sans-serif;font-variant-numeric:tabular-nums" font-size="28" fill="${ink}" text-anchor="middle">${inner}</svg>`;
  function sphere(id, light, face, shade, rim) {
    return `<radialGradient id="wv-${id}" cx="44%" cy="42%" r="61%" fx="29%" fy="22%">
      <stop stop-color="#fff"/><stop offset=".16" stop-color="${light}"/><stop offset=".52" stop-color="${face}"/>
      <stop offset=".84" stop-color="${shade}"/><stop offset="1" stop-color="${rim}"/>
    </radialGradient>`;
  }
  function track(time, rel) {
    return Math.sin(omega * Math.max(0, time - rel));
  }
  window.BasicScenes.travel = function (host) {
    // As in Fig. 3.1-2 each successive point starts T/8 later.
    const X = i => 84 + 71*i, mid = 304, amplitude = 116, focus = 4;
    const posts = Array.from({length:13}, (_,i) => i);
    host.innerHTML = frame('左端上下振动。后面的球依次开始振动，橙球 P 沿一根固定的竖杆上下移动，波峰继续向右。', `
      <defs>
        ${sphere('cold','#f2f6fc','#b6cbd7','#638292','#c2d7df')}
        ${sphere('teal','#9fe9e2','#13a996','#085356','#72c8ba')}
        ${sphere('hot','#ffe5ae','#ff893a','#bc4211','#ffc785')}
        <linearGradient id="wv-rod"><stop stop-color="#8a9daa"/><stop offset=".34" stop-color="#e9f0f5"/><stop offset="1" stop-color="#88a2b2"/></linearGradient>
        <linearGradient id="wv-collar"><stop stop-color="#4c657a"/><stop offset=".32" stop-color="#d3e1eb"/><stop offset=".53" stop-color="#abc0ce"/><stop offset="1" stop-color="#426076"/></linearGradient>
        <linearGradient id="wv-edge" x2="0" y2="1"><stop stop-color="#45637a"/><stop offset=".14" stop-color="#294960"/><stop offset=".95" stop-color="#18394c"/><stop offset="1" stop-color="#102a3c"/></linearGradient>
        <linearGradient id="wv-deck" x2="0" y2="1"><stop stop-color="#ecf1f5"/><stop offset="1" stop-color="#aabfcb"/></linearGradient>
        <radialGradient id="wv-floor"><stop stop-color="#253f50" stop-opacity=".32"/><stop offset="1" stop-color="#476479" stop-opacity="0"/></radialGradient>
      </defs>
      <g>
        <ellipse cx="510" cy="556" rx="504" ry="30" fill="url(#wv-floor)"/>
        <rect x="75" y="539" width="87" height="22" rx="6" fill="#132e43"/>
        <rect x="858" y="539" width="87" height="22" rx="6" fill="#132e43"/>
        <path d="M23 495H997V535Q997 545 987 545H33Q23 545 23 535Z" fill="url(#wv-edge)"/>
        <path d="M23 495L63 460H957L997 495Z" fill="url(#wv-deck)" stroke="#98afc0" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M25 496H995" stroke="#e5eef3" stroke-width="3"/>
        <path d="M36 537H984" stroke="#4b6a7c" stroke-width="1.5"/>
        <text x="${X(0)}" y="529" font-size="26" font-weight="700" fill="#fff">波源</text>
        <text x="${X(focus)}" y="529" font-size="26" font-weight="700" fill="#ffcd94">质点 P</text>
      </g>
      <path d="M55 ${mid}H965" stroke="#93aab7" stroke-width="2" stroke-dasharray="9 8"/>
      <rect x="${X(focus)-27}" y="153" width="54" height="302" rx="27" fill="#fbe5d5" fill-opacity=".66"/>
      ${posts.map(i=>`<g transform="translate(${X(i)} 0)">
        <ellipse cx="3" cy="478" rx="24" ry="6.5" fill="#35556a" opacity=".18"/>
        <path d="M-13 463v13c0 7 26 7 26 0v-13z" fill="url(#wv-collar)"/>
        <ellipse cy="463" rx="13" ry="4.5" fill="#e6edf2" stroke="#7d9aab" stroke-width="1.3"/>
        <rect x="-3" y="149" width="6" height="315" fill="url(#wv-rod)"/>
        <rect x="-6" y="144" width="12" height="12" rx="4" fill="url(#wv-collar)"/>
      </g>`).join('')}
      <g fill="${orange}" transform="translate(${X(focus)} 0)">
        <path d="M-12 174L0 151L12 174Z M-12 434L0 457L12 434Z"/>
        <path d="M0 170V438" stroke="${orange}" stroke-width="3.5" stroke-dasharray="6 6" opacity=".75"/>
      </g>
      <g fill="${blue}" font-weight="700">
        <text x="440" y="51" font-size="29">传播方向</text>
        <path d="M524 40H658" stroke="${blue}" stroke-width="5" stroke-linecap="round"/>
        <path d="M649 29l29 11-29 11z"/>
      </g>
      <path data-rope fill="none" stroke="#5c8292" stroke-width="6" stroke-linecap="round"/>
      <path data-born fill="none" stroke="${sea}" stroke-width="7" stroke-linecap="round"/>
      ${posts.map(i=>`<g data-bead="${i}">
        <ellipse cy="4" rx="${i===focus?22:17}" ry="${i===focus?22:17}" fill="#204657" opacity=".15"/>
        <circle r="${i===focus?23:18}" fill="url(#wv-${i===focus?'hot':'cold'})" stroke="#fff" stroke-width="2"/>
      </g>`).join('')}
      <g data-crest fill="${blue}" font-weight="700">
        <text y="103" font-size="30">波峰</text>
        <path d="M0 112v14" stroke="${blue}" stroke-width="4" stroke-linecap="round"/>
        <path d="M-9 124H9L0 139Z"/>
      </g>
      <text data-note x="510" y="619" font-weight="600" font-size="31"></text>`);
    const beads = Array.from(host.querySelectorAll('[data-bead]'));
    const crest = host.querySelector('[data-crest]'), rope = host.querySelector('[data-rope]');
    const born = host.querySelector('[data-born]'), note = host.querySelector('[data-note]');
    function paint(u) {
      const tau = 1.75*u, front = Math.min(12,8*tau);
      const Y = i => mid - amplitude * track(tau,i/8);
      const loc = i => X(i).toFixed(2)+' '+Y(i).toFixed(2);
      let path = 'M'+loc(0);
      for(let j=1; j<front*16; j++) path += 'L'+loc(j/16);
      path += 'L'+loc(front);
      rope.setAttribute('d',path+'L'+loc(12));
      born.setAttribute('d',path);
      beads.forEach((g,i)=>{
        g.setAttribute('transform','translate('+loc(i)+')');
        if(i!==focus) g.lastElementChild.setAttribute('fill',i<=front?'url(#wv-teal)':'url(#wv-cold)');
      });
      crest.setAttribute('visibility',tau<.25?'hidden':'visible');
      crest.setAttribute('transform','translate('+X(8*tau-2)+' 0)');
      const message=tau<.12?'看橙球 P，它会跟着波峰向右走吗？':
        tau<.5?'左端先动，橙球 P 还没有动。':
        tau<.70?'振动传到 P，橙球开始上升。':
        tau<.80?'波峰经过 P 时，橙球到达最高处。':
        tau<1.25?'波峰向右，橙球沿原来的竖杆下降。':
        '波峰继续向右，橙球只在原处上下振动。';
      if(note.textContent!==message) note.textContent=message;
    }
    paint(0);
    return paint;
  };

  window.BasicScenes.compare = function (host) {
    const X = unit => 104 + unit*126, A = 80;
    const Y = (row,value) => (row?491:163) - A*value;
    const tickLabels = row => Array.from({length:7},(_,i)=>{
      const c = row?sea:blue, px=X(i), py=Y(row,0);
      return `<path d="M${px} ${py-83}v166" stroke="#c3d4dd" stroke-width="1.8" stroke-dasharray="6 6"/>
        <path d="M${px} ${py-5}v10" stroke="#527080" stroke-width="2.4"/>
        <text x="${px}" y="${py+120}" font-size="27" fill="${!row && i===2?orange:c}" font-weight="${!row&&i===2?700:500}">${row?i/2:i}</text>`;
    }).join('');
    function chart(row) {
      const c = row?sea:blue, cy = Y(row,0), heading = row?368:40;
      return `<g>
        <text x="82" y="${heading}" text-anchor="middle" font-size="27" font-weight="600">y / cm</text>
        <text x="170" y="${heading}" text-anchor="start" fill="${c}" font-size="30" font-weight="700">${row?'振动图像':'波形图'}</text>
        <text x="347" y="${heading}" text-anchor="start" font-size="27">${row?'同一个 P 点':'同一时刻'}</text>
        <text ${row?'':'data-time'} x="962" y="${heading}" text-anchor="end" fill="${row?orange:c}" font-size="29" font-weight="600">${row?'x = 2 m':'t = 0.00 s'}</text>
        ${tickLabels(row)}
        ${[1,0,-1].map(a=>`<path d="M95 ${Y(row,a)}H860" stroke="#c3d4dd" stroke-width="1.7" stroke-dasharray="6 6"/>
          <text x="72" y="${Y(row,a)+9}" text-anchor="end" font-size="26">${a===-1?'−2':2*a}</text>`).join('')}
        <path d="M104 ${cy+92}V${cy-97}M95 ${cy}H902" stroke="#466476" fill="none" stroke-width="2.8"/>
        <path fill="#466476" d="M97 ${cy-93}h14l-7-17Z M896 ${cy-7}v14l18-7Z"/>
        <text x="963" y="${cy+10}" font-size="30" font-weight="600" fill="${c}">${row?'t / s':'x / m'}</text>
        <path data-curve="${row}" fill="none" stroke="${c}" stroke-width="6.5" stroke-linecap="round"/>
        <g data-stylus="${row}">
          <path stroke="${orange}" stroke-width="2.5" stroke-dasharray="6 6" d="M0 ${cy-88}V${cy+91}"/>
          <circle r="12.5" fill="#e36321" stroke="#fff" stroke-width="3"/>
        </g>
      </g>`;
    }
    host.innerHTML = frame('上图是一个时刻各质点的波形。下图逐时刻描出位置为 2 m 的 P 点的位移。两个橙色圆点表示同一个 P 点的同一位移。', `
      ${chart(0)}
      <path d="M30 315H990" stroke="#dce6e9" stroke-width="2"/>
      ${chart(1)}
      <text x="${X(2)-22}" y="75" fill="${orange}" font-size="29" font-weight="700" font-style="italic">P</text>`);
    const curves = host.querySelectorAll('[data-curve]'), dots = host.querySelectorAll('[data-stylus]');
    const time = host.querySelector('[data-time]');
    function paint(u) {
      const t = 3*u, y = Math.sin(Math.PI*t);
      time.textContent = 't = '+t.toFixed(2)+' s';
      for (let row=0;row<=1;row++) {
        // Horizontal argument q is a distance in m or twice a time in s.
        const end=row?2*t:6;
        const pos=q=>X(q).toFixed(2)+' '+Y(row,Math.sin(Math.PI*(q/2-(row?0:t)))).toFixed(2);
        let d = 'M'+pos(0);
        for(let i=1;i<end*32;i++)d+='L'+pos(i/32);
        d += 'L'+pos(end);
        curves[row].setAttribute('d',d);
        dots[row].setAttribute('transform','translate('+X(row?end:2)+' 0)');
        dots[row].lastElementChild.setAttribute('cy',Y(row,y));
      }
    }
    paint(0);
    return paint;
  };
})();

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

window.BasicScenes.doppler = function(host) {
  'use strict';
  // Scene time is measured in source periods. The vehicle has been sounding
  // its horn before the recording begins, so all three records start together.
  const ink='#17364c',teal='#047669',blue='#235ba2',focus='#cf521f';
  const T=12, air=108, speed=36, left=78, right=942, Y=212;
  const carX=t=>294+speed*t;
  const waves=Array.from({length:23},(_,k)=>{
    const t=k-10+.35,x=carX(t);
    return {x,t,arrivals:[t+Math.abs(x-left)/air,t,t+Math.abs(x-right)/air]};
  });
  const tracks=['甲收到','车发出','乙收到'].map((name,i)=>({
    name, y:485+i*63, color:[teal,ink,blue][i],
    arrivals:waves.map(w=>w.arrivals[i]).filter(a=>a>=0&&a<=T)
  }));
  const text=(x,y,value,paint=ink,size=29)=>`<text x="${x}" y="${y}" fill="${paint}" font-size="${size}" font-weight="600" text-anchor="middle">${value}</text>`;
  const gradient=(id,colors,axis='x')=>`<linearGradient id="snd-${id}" x2="${axis==='x'?1:0}" y2="${axis==='y'?1:0}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const halo=(x,y)=>`<g data-light="" opacity="0"><circle cx="${x}" cy="${y}" r="37" fill="#ffe3ac" fill-opacity=".21" stroke="${focus}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="27" fill="none" stroke="#f29331" stroke-width="3"/></g>`;
  function listener(x,s,shirt) {
    return `<g transform="translate(${x} ${Y}) scale(${s} 1)">
      <ellipse cx="1" cy="160" rx="44" ry="6" fill="#d7e4ea"/>
      <path d="M-19 85L0 85L-8 151H-21Z" fill="#19394e"/>
      <path d="M-3 82H18L19 151H5Z" fill="url(#snd-denim)"/>
      <path d="M-21 148H-8L2 154Q7 160 1 160H-22ZM5 148H19L31 154Q36 160 29 160H5Z" fill="#192f42"/>
      <path d="M-9 7H11V36H-9Z" fill="#d78b60"/>
      <path d="M-22 87Q-22 51 -19 36Q-16 28 -8 24Q0 30 11 24Q24 28 23 59L20 87Z" fill="url(#snd-${shirt})" stroke="#ffffff" stroke-width="1.6"/>
      <path d="M-14 33Q-4 29 2 39L-1 64L8 85L-7 90L-18 66Z" fill="#17364c" opacity=".24"/>
      <path d="M-6 82L2 78L10 89Q13 103 4 98L-5 91Z" fill="url(#snd-skin)"/>
      <path d="M-16 40Q-13 29 -3 36L-4 62L5 81L-8 87L-20 65Z" fill="url(#snd-${shirt})"/>
      <path d="M-11 0Q-23 -21 4 -26Q20 -26 21 -9L26 -1L22 1Q22 15 13 16Q0 18 -9 8Z" fill="url(#snd-skin)"/>
      <path d="M3 1Q-3 -6 -3 3L-2 12Q-15 12 -18 -6Q-25 -24 -5 -30Q12 -36 23 -26Q29 -17 15 -16L7 -16Z" fill="url(#snd-hair)"/>
      <circle cx="1" cy="1" r="5" fill="#f1b489"/><circle cx="16" cy="-7" r="2.1" fill="${ink}"/>
      <path d="M15 6Q18 8 21 5" stroke="#974928" stroke-width="1.5" fill="none"/>
      ${halo(0,0)}
    </g>`;
  }
  function wheel(x) {
    return `<g transform="translate(${x} 133)">
      <circle cx="4" r="25" fill="#102836"/><circle r="25" fill="url(#snd-rubber)"/>
      <circle r="16" fill="url(#snd-steel)"/><circle r="12" fill="#4e6981"/>
      <path data-hub="" d="M0 -12V12M-10.4 -6L10.4 6M-10.4 6L10.4 -6" stroke="#dae6ec" stroke-width="4"/>
      <circle r="5" fill="#8fa9b6" stroke="white" stroke-width="1.5"/>
    </g>`;
  }
  const vehicle=`<g data-car="">
    <ellipse cy="157" rx="134" ry="9" fill="#b5c8d4" opacity=".6"/>
    <path d="M-107 101H122V136L94 142H-92Z" fill="#1f3947"/>
    <path d="M-104 33L-94 21H40Q56 21 67 32L91 73L115 82Q126 87 126 105V127L105 136H-109Z" fill="url(#snd-steel)" stroke="#658092" stroke-width="2"/>
    <path d="M-109 133V40Q-109 27 -98 27H34Q44 27 55 42L77 82L96 85Q110 87 110 108V134H97A29 29 0 0 0 39 134H-41A29 29 0 0 0 -99 134Z" fill="url(#snd-body)" stroke="#627e91" stroke-width="2.5"/>
    <path d="M-106 97H101L108 104V111H91Q67 93 45 111H-46Q-69 93 -94 111H-106Z" fill="#cf521f"/>
    <path d="M-106 116H-97M-42 116H41" stroke="#ef9750" stroke-width="3"/>
    <path d="M-107 44H-99V64H-107ZM-106 89H-100V111H-106Z" fill="#da512e"/>
    <path d="M-97 32H7V123M10 32H32Q44 34 54 52L72 84M10 32V123H37" fill="none" stroke="#9fb3c2" stroke-width="2"/>
    <path d="M15 42H35Q41 42 45 50L60 78H15Z" fill="url(#snd-glass)" stroke="#2d4a60" stroke-width="3"/>
    <path d="M50 35L62 33L87 73L76 77Z" fill="url(#snd-glass)" stroke="#2d4a60" stroke-width="2.5"/>
    <path d="M19 48H36L25 74H19Z" fill="white" opacity=".32"/>
    <path d="M18 87H28M56 76L71 70" stroke="#324858" stroke-width="5" stroke-linecap="round"/>
    <rect x="64" y="59" width="11" height="18" rx="4" fill="#334d5c"/>
    <path d="M112 107L126 101V118L112 124Z" fill="#294352"/>
    <path d="M89 90L105 93L110 104L96 101Z" fill="#ffedac" stroke="#a8a283" stroke-width="1.6"/>
    <path d="M112 94L122 89L125 98L113 103Z" fill="#ffda77"/>
    <path d="M96 129H110L126 123" fill="none" stroke="#485e70" stroke-width="8" stroke-linecap="round"/>
    <path d="M-43 43V87M-65 65H-21" stroke="${teal}" stroke-width="16"/>
    <path d="M-57 36H-81M-79 39V87" fill="none" stroke="#b4c6d3" stroke-width="1.7"/>
    ${wheel(-70)}${wheel(68)}
    <rect x="-23" y="12" width="46" height="12" rx="3" fill="url(#snd-rubber)"/>
    <path d="M-18 13V0Q-18 -9 -10 -9H10Q18 -9 18 0V13Z" fill="url(#snd-beacon)" stroke="#993e24" stroke-width="2"/>
    <path d="M-12 8V0Q-12 -4 -8 -4" fill="none" stroke="#ffe7bb" stroke-width="4" stroke-linecap="round"/>
    ${halo(0,0)}
  </g>`;
  host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 1020 650" font-family="Microsoft YaHei,Noto Sans CJK SC,sans-serif" style="display:block;font-variant-numeric:tabular-nums" role="img" aria-label="恒音声源向右匀速行驶，每个圆代表一个波峰。比较相同时间内车后甲、车前乙接收的波峰个数和声源发出的波峰个数。">
    <defs>
      ${gradient('hair',['#112c3e','#3c5264','#172e3d'])}
      ${gradient('skin',['#c9855b','#efaa7f','#ffd6ae'])}
      ${gradient('denim',['#172f43','#364e66','#254057'])}
      ${gradient('coatA',['#085654','#159e91','#08786c'])}
      ${gradient('coatB',['#163e72','#498bcc','#235ba2'])}
      ${gradient('glass',['#5594af','#213b51','#4a7086'],'y')}
      ${gradient('body',['#fff','#fbfeff','#eef6fa','#bacbd6'],'y')}
      ${gradient('steel',['#829bab','#dfebef','#94aebe'])}
      ${gradient('beacon',['#b8461e','#ff9247','#dc441f'])}
      ${gradient('rubber',['#455465','#1c3146','#102434'],'y')}
      <linearGradient id="snd-soft" x2="0" y2="1">
        <stop stop-color="white" stop-opacity="0"/><stop offset=".13" stop-color="white"/>
        <stop offset=".84" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
      </linearGradient>
      <mask id="snd-fade"><rect y="61" width="1020" height="340" fill="url(#snd-soft)"/></mask>
    </defs>
    <rect width="1020" height="650" fill="white"/>
    ${text(101,46,'甲（静止）',teal)}${text(929,46,'乙（静止）',blue)}
    ${text(445,46,'恒音声源',ink)}
    <path d="M526 35H627" stroke="${ink}" stroke-width="5"/><path d="M621 23L645 35L621 47Z" fill="${ink}"/>
    <path d="M0 367H1020" stroke="#c7d6de" stroke-width="3"/>
    <g mask="url(#snd-fade)" stroke="${teal}" stroke-width="3.2" stroke-opacity=".63" fill="none">
      ${waves.map(w=>`<circle data-wave="" cx="${w.x}" cy="${Y}" r="0"/>`).join('')}
    </g>
    ${listener(left,1,'coatA')}${vehicle}${listener(right,-1,'coatB')}
    ${text(510,431,'每个圆代表一个波峰。比较相同时间内的波峰个数。',ink,27)}
    ${tracks.map(({name,color,y})=>`<g data-track="" fill="${color}">
        ${text(84,y+10,name,color)}
        <path d="M162 ${y}H887" stroke="#d3e0e7" stroke-width="3"/>
        <path data-record="" stroke="${color}" stroke-width="8" stroke-linecap="round"/>
        <text x="950" y="${y+10}" font-size="30" font-weight="600" text-anchor="middle">0 个</text>
      </g>`).join('')}
    <path data-now="" d="M0 456V639" stroke="#617f94" stroke-width="2.5" stroke-dasharray="5 7" />
  </svg>`;
  const circles=host.querySelectorAll('[data-wave]'),lights=host.querySelectorAll('[data-light]');
  const records=host.querySelectorAll('[data-record]'),counts=host.querySelectorAll('[data-track] text:last-child');
  const car=host.querySelector('[data-car]'),hubs=host.querySelectorAll('[data-hub]'),now=host.querySelector('[data-now]');
  const column=t=>162+725*t/T;
  return function(u) {
    const t=Math.max(0,Math.min(1,u))*T;
    car.setAttribute('transform',`translate(${carX(t)} ${Y})`);
    hubs.forEach(hub=>hub.setAttribute('transform',`rotate(${t*speed/25*180/Math.PI})`));
    // Each emitted front expands at the sound speed from the original position.
    circles.forEach((circle,i)=>circle.setAttribute('r',Math.max(0,(t-waves[i].t)*air)));
    tracks.forEach(({arrivals,y},i)=>{
      const seen=arrivals.filter(a=>a<=t+1e-9);
      const age=seen.length?t-seen[seen.length-1]:Infinity;
      lights[i].setAttribute('opacity',Math.min(1,Math.max(0,1.5-age*6.8)));
      if (counts[i].textContent===seen.length+' 个') return;
      counts[i].textContent=seen.length+' 个';
      records[i].setAttribute('d',seen.map(a=>`M${column(a)} ${y-15}v30`).join(''));
    });
    now.setAttribute('transform',`translate(${column(t)} 0)`);
  };
};

;(() => {
  'use strict';
  const scenes = window.BasicScenes || (window.BasicScenes = {});
  const blue = '#235ba2', orange = '#bd491c', ink = '#17364c', teal = '#047669';
  const label = (x,y,s,size=30,fill=ink,weight=600) =>
    `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" dominant-baseline="central">${s}</text>`;
  const rule = (d,stroke,width=2,dash='') =>
    `<path fill="none" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash||'none'}" d="${d}" stroke-linejoin="round" stroke-linecap="round"/>`;
  function graph(X,Y,steps=200) {
    let d='';
    for(let i=0;i<=steps;++i) {
      const k=i/steps;
      d+=(i?'L':'M')+X(k).toFixed(2)+' '+Y(k).toFixed(2);
    }
    return d;
  }
  function arrow(x,y,angle,length,color,both=false) {
    return `<g fill="${color}" transform="translate(${x} ${y}) rotate(${angle})">
      <path d="M0 0H${length-15}" stroke="${color}" stroke-width="5.5"/>
      <path d="M${length} 0l-21-10v20Z"/>
      ${both?'<path d="M-21 0l21-10v20Z"/>':''}</g>`;
  }
  const bead = (id,x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#wv-${id}-dot)" stroke="#fff" stroke-width="2"/>`;
  function paint(host,id,desc,body) {
    host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${desc}" viewBox="0 0 1020 650" width="100%" height="100%" style="display:block;background:white;font-family:'Microsoft YaHei','Noto Sans CJK SC',sans-serif" text-anchor="middle" font-size="28">
      <defs>
        <radialGradient id="wv-${id}-dot" cx="34%" cy="28%" r="74%">
          <stop stop-color="#fff2c0"/><stop offset=".25" stop-color="#ffb358"/>
          <stop offset=".6" stop-color="#f37a29"/><stop offset=".93" stop-color="#bb4014"/><stop offset="1" stop-color="#e77034"/>
        </radialGradient>
      </defs>
      ${body}</svg>`;
    return function(){};
  }

  scenes.types = function(host) {
    const rope = graph(k=>70+880*k,k=>177-63*Math.sin(4*Math.PI*k));
    const direction = y=>label(744,y,'传播方向',30,blue)+arrow(824,y,0,135,blue);
    // The spacing of neighboring turns varies along a continuous helix.
    const wire = (a,b) => graph(k=>{
      const turn=a+(b-a)*k;
      return 70+22*turn+46*Math.sin(Math.PI*turn/10)+11*Math.sin(2*Math.PI*turn);
    },k=>493+46*Math.cos(2*Math.PI*(a+(b-a)*k)),20);
    let back='',front='',marked='';
    for(let i=0;i<40;i++) {
      back+=wire(i,i+.5);
      if(i===19)marked=wire(i+.5,i+1);
      else front+=wire(i+.5,i+1);
    }
    return paint(host,'types','横波中绳上的橙色标记上下振动，波向右传播。纵波中弹簧的橙色线圈左右振动，疏密变化向右传播。',
      `<defs>
        <linearGradient id="wv-silver" x2="0" y2="1"><stop stop-color="#68839b"/>
          <stop offset=".25" stop-color="#cee0e9"/><stop offset=".68" stop-color="#5d7f97"/><stop offset="1" stop-color="#99b3c4"/>
        </linearGradient>
      </defs>`+
      label(86,42,'横波',37)+label(190,43,'绳波',29,teal)+direction(43)+
      rule('M66 177H954','#b7ccd5',2,'9 9')+
      rule(rope,'#075f5a',13)+rule(rope,'#14a999',9)+
      `<g transform="translate(0 -2)">${rule(rope,'#74ded1',3)}</g>`+
      label(180,85,'波峰',28,teal)+label(840,273,'波谷',28,teal)+
      arrow(510,112,90,150,orange,true)+
      bead('types',510,177,17)+label(510,287,'振动方向',29,orange)+
      rule('M34 323H986','#cddce3',2)+
      label(86,364,'纵波',37)+label(208,365,'长弹簧',29,teal)+direction(365)+
      label(290,411,'密部',28)+label(510,411,'疏部',28)+
      rule(back,'#9ab3c4',5.4)+rule(front,'#39566a',6.4)+rule(front,'url(#wv-silver)',3.7)+
      rule(marked,'#b54115',9)+rule(marked,'#ff8b37',5)+
      arrow(423,573,0,195,orange,true)+label(510,614,'振动方向',29,orange));
  };

  scenes.speed = function(host) {
    const X = x=>176+120*x, Y = t=>141+164*t;
    let html = bead('speed',72,33,15)+label(172,33,'同一质点',29,orange)+
      arrow(587,15,90,37,blue)+label(725,33,'同一个波峰',29,blue);
    for(let i=0;i<=6;i++) html+=rule('M'+X(i)+' 80V533',i===1?'#f0b986':'#ccdae2',i===1?3:2,'6 8');
    for(let t=0;t<3;t++){
      const y=Y(t), crest=1+2*t;
      const wave=graph(k=>X(6*k),k=>y-44*Math.sin(Math.PI*(3*k-t)));
      html+=label(82,y,'t = '+t+' s',30)+rule('M165 '+y+'H944','#708b98',2.5)+
        `<path d="M961 ${y}l-18 -8v16Z" fill="#708b98"/>`+
        rule(wave,teal,6.5)+bead('speed',X(1),y-44*Math.cos(Math.PI*t),14)+
        arrow(X(crest),y-95,90,34,blue)+label(X(crest)+60,y-79,crest+' m',28,blue,700);
    }
    for(let i=0;i<=6;i++)html+=label(X(i),549,String(i),27,ink,500);
    html+=label(968,548,'x / m',27)+rule('M296 576V624M776 576V624',blue,3)+
      arrow(317,596,0,459,blue,true)+
      `<rect x="348" y="575" width="376" height="47" fill="white"/>`+
      label(536,596,'一个周期，波峰前进 4 m',30,blue,700);
    return paint(host,'speed','蓝色箭头追踪同一个向右传播的波峰。它从 1 米传到 3 米，再传到 5 米。橙球一直在横坐标 1 米处上下振动。',html);
  };

  scenes.superpose = function(host) {
    // Same observation time, same location. Positive y points upward.
    const cx=495, unit=44;
    let html=label(cx,35,'同一个位置 P',30,ink,700)+label(879,35,'向上为正',27,ink,500)+
      rule('M495 62V544','#c8d6de',2.5,'7 8')+rule('M32 390H988','#c3d4dd',2);
    const names=['波 1 单独','波 2 单独','两波叠加'];
    [2,-1,1].forEach((height,i)=>{
      const base=[184,277,509][i], color=[blue,teal,orange][i], tip=base-height*unit;
      const wave=graph(k=>200+590*k,k=>base-height*unit*Math.exp(-35*(k-.5)**2));
      html+=label(105,base,names[i],31,color)+rule('M200 '+base+'H790','#839eae',2.5,'7 7')+
        `<path d="${wave}Z" fill="${color}" fill-opacity=".07"/>`+
        rule(wave,color,i===2?8:6.5)+
        arrow(cx,base,height>0?-90:90,unit*Math.abs(height)-5,color)+
        `<circle cx="${cx}" cy="${tip}" r="7" fill="${color}" stroke="#fff" stroke-width="1.8"/>`+
        label(895,(tip+base)/2,(height<0?'−':'+')+Math.abs(height)+' cm',34,color,700);
    });
    html+=label(510,597,'(+2 cm) + (−1 cm) = +1 cm',39,ink,700);
    return paint(host,'super','同一时刻同一位置，两列横波单独引起的位移分别为正 2 厘米、负 1 厘米。叠加后的位移为正 1 厘米。',html);
  };
})();

/* 图 2.1-3 的 27 个位置。按前页标度，每点间隔 0.25 s，位移读至 0.1 cm。 */
window.BasicScenes.measureXT = function(host) {
  'use strict';
  const box = host.parentNode, get = s => box.querySelector(s);
  const ink='#17364c', blue='#235ba2', teal='#047669', orange='#c64c19';
  const source = [0,1.6,2,1.6,0,-1.6,-2,-1.6,0,1.6,2,1.6,0,-1.6,-2,-1.6,
                  0,1.6,2,1.6,0,-1.6,-2,-1.6,0,1.6,2].map((x,i)=>({t:i/4,x}));
  const N=source.length, columns=9, records=Array(N).fill(null);
  const X=t=>124+240*t, Y=x=>208-72*x, number=x=>String(x).replace('-','−');
  const reading=x=>x.toFixed(Math.abs(Math.round(x*10)-x*10)<1e-6?1:2).replace('-','−');
  const prompt=get('.xt-prompt'), log=get('.xt-log'), tools=get('.xt-tools'), review=get('.xt-review');
  const one=get('.xt-one'), auto=get('.xt-auto'), plot=get('.xt-plot'), compare=get('.xt-compare');
  const earlier=get('.xt-earlier'), later=get('.xt-later'), time=get('.xt-time'), disp=get('.xt-x');
  const rows=log.querySelectorAll('tr'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  for (const row of rows) for(let j=0;j<columns;j++) row.insertCell();
  let index=3, running=false, elapsed=0, viewing=false, comparing=false, dirty=false;
  const count=()=>records.filter(Boolean).length;
  const label=(x,y,str,color=ink,size=31,align='middle')=>
    '<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="'+color+'" font-size="'+size+'">'+str+'</text>';
  const variable=name=>'<tspan font-style="italic" font-family="Times New Roman,serif">'+name+'</tspan>';
  const path=(d,c,w=2,extra='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+extra+'/>';
  const point=(t,x)=>X(t).toFixed(2)+' '+Y(x).toFixed(2);

  // 分段三次插值只用相邻测量值计算斜率，极值处取水平切线。
  function interpolate(data){
    const slopes=data.slice(1).map((p,i)=>(p.x-data[i].x)/(p.t-data[i].t));
    const m=data.map((p,i)=>{
      if(!i)return slopes[0];
      if(i===data.length-1)return Math.abs(p.x)>=Math.abs(data[i-1].x)?0:slopes[i-1];
      const a=slopes[i-1],b=slopes[i];
      return a*b<=0 ? 0 : Math.sign(a)*Math.min(Math.abs((a+b)/2),2*Math.abs(a),2*Math.abs(b));
    });
    return data.reduce((d,p,i)=>{
      if(!i)return 'M'+point(p.t,p.x);
      const q=data[i-1],h=(p.t-q.t)/3;
      return d+'C'+point(q.t+h,q.x+h*m[i-1])+' '+point(p.t-h,p.x-h*m[i])+' '+point(p.t,p.x);
    },'');
  }

  // 对每个候选频率，用最小二乘法求 a sin(ωt)+b cos(ωt)，再细化残差最小的频率。
  function fitSine(data){
    const span=data[N-1].t-data[0].t;
    const at=f=>{
      const w=2*Math.PI*f;
      let ss=0,cc=0,sc=0,sx=0,cx=0;
      for(const {t,x} of data){
        const s=Math.sin(w*t),c=Math.cos(w*t);
        ss+=s*s;cc+=c*c;sc+=s*c;sx+=s*x;cx+=c*x;
      }
      const det=ss*cc-sc*sc;
      if(det<1e-8)return {error:Infinity};
      const a=(cc*sx-sc*cx)/det,b=(ss*cx-sc*sx)/det;
      const value=t=>a*Math.sin(w*t)+b*Math.cos(w*t);
      const error=data.reduce((sum,p)=>sum+(value(p.t)-p.x)**2,0);
      return {f,value,error};
    };
    const min=1/span,max=(N-1)/(2*span),step=(max-min)/640;
    let fit=at(min);
    for(let i=1;i<=640;i++){
      const test=at(min+i*step);
      if(test.error<fit.error) fit=test;
    }
    let left=Math.max(min,fit.f-step),right=Math.min(max,fit.f+step);
    for(let i=0;i<24;i++){
      const a=at((2*left+right)/3),b=at((left+2*right)/3);
      if(a.error<b.error)right=b.f;else left=a.f;
    }
    const best=at((left+right)/2);
    if(best.error<fit.error)fit=best;
    const total=data.reduce((sum,p)=>sum+p.x*p.x,0);
    const close=total>0 && fit.error/total<.01 && data.every(p=>Math.abs(fit.value(p.t)-p.x)<.25);
    const d=Array.from({length:781},(_,i)=>{
      const t=data[0].t+span*i/780;
      return (i?'L':'M')+point(t,fit.value(t));
    }).join('');
    return {d,close};
  }

  const dash='stroke-dasharray="6 7"';
  const grid=source.map(({t},i)=>(i&&i%2===0?path('M'+X(t)+' 34V373','#d2e1e7',1.8,dash):'')
      +path('M'+X(t)+' 208v'+(i%2?7:11),ink,2.5)).join('')
    +[-2,-1,1,2].map(x=>path('M124 '+Y(x)+'H1684','#c6d9e1',2,dash)+path('M113 '+Y(x)+'h11',ink,2.5)).join('');
  const axes=path('M124 376V21m-10 16 10-16 10 16M105 208H1771m-17-10 17 10-17 10',ink,3.5,'stroke-linejoin="round"')
    +label(14,37,variable('x')+' / cm',ink,30,'start')+label(1780,255,variable('t')+' / s',ink,32,'end');
  host.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1808 442" role="img" aria-label="横轴为时刻，纵轴为位移，时间间隔 0.25 秒。">'+grid+axes+
    '<g class="xt-ticks"></g><g class="xt-guides"></g><path class="xt-trace" fill="none" stroke="'+teal+'" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>'+
    '<path class="xt-sine" fill="none" stroke="'+orange+'" stroke-width="6" stroke-dasharray="19 13" stroke-linecap="round"/><g class="xt-points"></g></svg>';
  const svg=get('.figure svg'),trace=get('.xt-trace'),sine=get('.xt-sine'),guides=get('.xt-guides'),ticks=get('.xt-ticks');
  const sourcePath=interpolate(source);
  get('.xt-points').innerHTML=source.map((_,i)=>'<circle data-sample="'+i+'" stroke="#fff" stroke-width="2.5"/>').join('');
  const dots=Array.from(svg.querySelectorAll('[data-sample]'));
  function chart(){
    const data=viewing?records:source,p=source[index],px=X(p.t),py=Y(p.x);
    svg.toggleAttribute('data-pick',!viewing);
    const d=viewing?interpolate(data):sourcePath;
    if(trace.getAttribute('d')!==d)trace.setAttribute('d',d);
    if(!comparing)sine.removeAttribute('d');
    let labels='';
    for(let i=0;i<N;i+=2){
      if(viewing||i!==index)labels+=label(X(i/4),419,i/4,ink,29);
    }
    for(const x of [-2,-1,0,1,2]){
      if(viewing||x!==p.x)labels+=label(98,Y(x)+10,number(x),ink,29,'end');
    }
    if(!viewing){
      labels+='<g font-weight="600">'+label(px,419,p.t.toFixed(2),blue,31)+label(98,py+10,reading(p.x),orange,31,'end')+'</g>';
      guides.innerHTML=path('M'+px+' '+Math.min(Y(0),py)+'V378',blue,3,dash)
        +path('M124 '+py+'H'+px,orange,3,dash)
        +'<circle cx="'+px+'" cy="'+py+'" fill="#fce2ce" stroke="'+orange+'" stroke-width="3" r="19"/>';
    }else guides.replaceChildren();
    ticks.innerHTML=labels;
    dots.forEach((dot,i)=>{
      const active=!viewing&&i===index;
      dot.setAttribute('cx',X(data[i].t));dot.setAttribute('cy',Y(data[i].x));
      dot.setAttribute('r',active?12:10.5);
      dot.setAttribute('fill',active?orange:!viewing&&records[i]?teal:ink);
    });
  }

  const setText=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
  function message(error){
    prompt.classList.toggle('xt-error',!!error);
    if(error){prompt.textContent=error;return;}
    let info='点击图 2.1-3 中的黑点，读取时刻 <i>t</i> 和位移 <i>x</i>。';
    if(viewing)info='小球的位移与时间的关系能用正弦函数表示吗？';
    else if(dirty)info=records[index]?'点击“更新该点”，将修改后的坐标写入表格。':'点击“录入该点”，将这组坐标写入表格。';
    else if(running)info='每隔 0.25 s 读出一次位移，将坐标录入表格。';
    else if(count()===N)info='已录入全部坐标。用这些数据画出位移—时间图像。';
    if(prompt.innerHTML!==info)prompt.innerHTML=info;
  }
  function controls(){
    const n=count(),full=n===N;
    message();
    setText(get('.xt-count'),'已录入 '+n+' / '+N);
    one.disabled=running||(!dirty&&!!records[index]);
    setText(one,records[index]?(dirty?'更新该点':'已录入'):'录入该点');
    auto.disabled=full||dirty;
    setText(auto,running?'暂停录入':n&&!full?'自动补齐':'自动录入');
    plot.disabled=!full||dirty;
    for(const b of [one,auto,plot])b.classList.toggle('xt-primary',b===(!one.disabled?one:plot.disabled?auto:plot));
    earlier.disabled=index<columns;later.disabled=index>=N-columns;
    time.readOnly=disp.readOnly=running;
  }
  function select(i){
    index=i;dirty=false;
    const saved=records[i]||source[i],base=i-i%columns;
    time.value=saved.t.toFixed(2);disp.value=reading(saved.x);
    for(let j=0;j<columns;j++){
      const k=base+j,r=records[k],a=rows[0].cells[j+1],b=rows[1].cells[j+1];
      a.classList.toggle('xt-current',i===k);b.classList.toggle('xt-current',i===k);
      a.tabIndex=i===k?0:-1;
      b.classList.toggle('xt-empty',!r);
      setText(a,(r||source[k]).t.toFixed(2));setText(b,r?reading(r.x):'—');
    }
    controls();chart();
  }
  function stop(){if(running){running=false;controls();}}
  function choose(i){stop();select(Math.max(0,Math.min(N-1,i)));}
  function nextBlank(from){for(let j=0;j<N;j++){const i=(from+j)%N;if(!records[i])return i;}return -1;}
  function enter(){
    if(one.disabled)return;
    const read=field=>{
      const s=field.value.trim().replace(/[−－]/g,'-').replace(/[，,。]/g,'.');
      return /^[+-]?(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(s)?Number(s):NaN;
    };
    const t=read(time),x=read(disp);
    const min=index?(records[index-1]||source[index-1]).t+.01:0;
    const max=index<N-1?(records[index+1]||source[index+1]).t-.01:6.5;
    if(!(t>=min-1e-8&&t<=max+1e-8)){
      message('请输入 '+min.toFixed(2)+' 至 '+max.toFixed(2)+' s 之间的时刻。');time.select();return;
    }
    if(!(Math.abs(x)<=2.25)){
      message('请输入 −2.25 至 2.25 cm 之间的位移。');disp.select();return;
    }
    const update=!!records[index];
    records[index]={t,x};
    const next=nextBlank(index+1);
    select(update||next<0?index:next);
  }
  for(const field of [time,disp]){
    field.addEventListener('focus',()=>field.select());
    field.addEventListener('input',()=>{dirty=true;controls();});
    field.addEventListener('keydown',e=>{
      if(e.key==='Enter'){e.preventDefault();if(!e.repeat){field.blur();enter();}}
      else if(e.key==='Escape'){field.blur();choose(index);}
    });
  }
  one.onclick=enter;
  auto.onclick=()=>{
    if(running){stop();return;}
    if(reduced.matches){
      source.forEach((p,i)=>{if(!records[i])records[i]=p;});
      choose(N-1);return;
    }
    running=true;elapsed=0;select(nextBlank(0));
  };
  earlier.onclick=()=>choose(index-columns);
  later.onclick=()=>choose(index+columns);
  log.querySelector('table').onclick=e=>{
    const td=e.target.closest('td');
    if(td){choose(index-index%columns+td.cellIndex-1);td.blur();}
  };
  // 用 Tab 进入表格后，左右键逐点读数，回车录入；离开表格后翻页键照常工作。
  log.querySelector('table').setAttribute('data-course-keyboard','local');
  log.querySelector('table').addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')choose(index+(e.key==='ArrowLeft'?-1:1));
    else if(e.key==='Enter'||e.key===' '){if(e.repeat)return;stop();enter();}
    else if(e.key==='Escape'){e.target.blur();return;}
    else return;
    e.preventDefault();rows[0].cells[index%columns+1].focus({preventScroll:true});
  });
  // SVG 局部坐标随投影缩放同步变化。整列可点选，也可沿图像横向滑动。
  function locate(e){
    const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x;
    const i=Math.round((x-X(0))/60);
    if(i!==index||running||dirty)choose(i);
  }
  svg.addEventListener('pointerdown',e=>{
    if(viewing||!e.isPrimary||e.button!==0)return;
    svg.setPointerCapture(e.pointerId);locate(e);
  });
  svg.addEventListener('pointermove',e=>{if(svg.hasPointerCapture(e.pointerId))locate(e);});

  function showView(active){
    trace.getAnimations().forEach(a=>a.cancel());
    viewing=active;comparing=false;
    log.hidden=tools.hidden=viewing;review.hidden=!viewing;
    if(!viewing){select(index);return;}
    chart();message();
    compare.setAttribute('aria-pressed','false');
    setText(compare,'叠加正弦曲线');compare.classList.add('xt-primary');
    get('.xt-key span:last-child').hidden=true;
    const result=get('.xt-result');
    result.classList.remove('result');
    result.innerHTML='以时刻 <i>t</i> 为横坐标、位移 <i>x</i> 为纵坐标，描出各点，用平滑曲线连接。';
    if(!reduced.matches){
      const len=trace.getTotalLength();
      trace.animate([{strokeDasharray:len+' '+len,strokeDashoffset:len},{strokeDasharray:len+' '+len,strokeDashoffset:0}],{duration:1300,easing:'ease-in-out'});
    }
  }
  plot.onclick=()=>showView(true);
  compare.onclick=()=>{
    trace.getAnimations().forEach(a=>a.cancel());
    comparing=!comparing;
    compare.setAttribute('aria-pressed',String(comparing));
    setText(compare,comparing?'隐藏正弦曲线':'叠加正弦曲线');
    get('.xt-key span:last-child').hidden=!comparing;
    const result=get('.xt-result');
    result.classList.toggle('result',comparing);
    if(comparing){
      const fit=fitSine(records);
      sine.setAttribute('d',fit.d);
      result.innerHTML=fit.close?'测量点都在正弦曲线附近，小球的位移与时间的关系可以用<b>正弦函数</b>近似表示。':'部分测量点偏离正弦曲线较远。返回测量，核对这些点的坐标。';
    }else{
      sine.removeAttribute('d');
      result.textContent='观察曲线的形状，比较相邻两个最高点之间的时间间隔。';
    }
  };
  get('.xt-return').onclick=()=>showView(false);
  box.querySelectorAll('.xt-reset').forEach(b=>b.onclick=()=>{
    stop();records.fill(null);index=3;showView(false);
  });
  select(index);
  return {
    stop,
    onStep({editing}){if(editing)stop();},
    tick(dt){
      if(!running||document.hidden||document.querySelector('#black.show,#thumbs.open,#toc.open'))return;
      elapsed+=dt;
      if(elapsed<.22)return;
      elapsed-=.22;
      records[index]=source[index];
      const next=nextBlank(index+1);
      if(next<0)running=false;
      select(next<0?index:next);
    }
  };
};


// 图 2.1-6. 右图纵轴的正方向对应水平杆向右。两图都从同一个物理时刻求值。
window.BasicScenes.trace216 = function(host) {
  'use strict';
  const box=host.closest('.shm216'), get=s=>box.querySelector(s), all=s=>Array.from(box.querySelectorAll(s));
  const uid='sh216-'+(window.BasicScenes.trace216.serial=(window.BasicScenes.trace216.serial||0)+1)+'-';
  const play=get('.sh-play'), speed=get('.sh-speed'), range=get('.sh-range'), ask=get('.sh-ask'), clear=get('.sh-clear');
  const parts=all('[data-part]'), shortcuts=all('[data-moment]');
  const term=(el,txt)=>{if(el.textContent!==txt)el.textContent=txt;};
  const X0=450, R=244, Y0=215, A=158, X=t=>103+182*t, w=Math.PI/2;
  const blue='#165aa6', orange='#c14b0d', ink='#17364c', green='#047366', pink='#dc467c';
  const letter=(c)=>`<tspan font-family="Cambria,Times New Roman,serif" font-style="italic">${c}</tspan>`;
  const text=(x,y,t,sz=29,col=ink,anchor='middle',weight=500)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${sz}" font-weight="${weight}" fill="${col}">${t}</text>`;
  const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const url=id=>'url(#'+uid+id+')';
  const grad=(id,colors)=>`<linearGradient id="${uid+id}" x1="0%" x2="0%" y1="0%" y2="100%">${colors.map(([p,c])=>`<stop offset="${p}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const mount=x=>`<g transform="translate(${x},148)">
    <rect x="-12" y="-59" width="24" height="119" rx="5" fill="${url('base')}" stroke="#496777" stroke-width="2.5"/>
    <rect x="-8" y="-54" width="4" height="107" rx="2" fill="#f1f7f9"/>
    <rect x="-21" y="55" width="42" height="10" rx="3" fill="#627d8d"/>
    <circle r="6.5" fill="#526d7c"/><circle r="3" fill="white"/>
  </g>`;
  get('.sh-rig').innerHTML=`<svg viewBox="0 0 852 350" width="852" height="350" role="img" aria-label="在光滑水平杆上运动的弹簧振子，蓝箭头从平衡位置指向小球，橙箭头表示瞬时速度。">
  <defs>
    ${grad('base',[[0,'#d4e2ea'],[100,'#9caebc']])}
    ${grad('rod',[[0,'#4d6472'],[25,'#deeaf1'],[36,'#fff'],[64,'#9cb4c1'],[100,'#526f7e']])}
    ${grad('wire',[[0,'#2e485d'],[18,'#8eaabe'],[31,'#d0e3eb'],[51,'#577688'],[79,'#486377'],[100,'#253948']])}
    <radialGradient id="${uid}bead" cx="31%" cy="24%" r="79%">
      <stop stop-color="#fff5ca"/><stop offset=".2" stop-color="#ffbd74"/><stop offset=".47" stop-color="#fa823b"/><stop offset=".82" stop-color="#d44a19"/><stop offset="1" stop-color="#91351b"/>
    </radialGradient>
    <radialGradient id="${uid}shade"><stop stop-color="#254058" stop-opacity=".25"/><stop offset="1" stop-color="#254058" stop-opacity="0"/></radialGradient>
  </defs>
  <path d="M206 80V276M694 80V276" stroke="#afc7d3" stroke-width="2" stroke-dasharray="7 7"/>
  <path d="M450 78V276" stroke="#47857f" stroke-width="2.8" stroke-dasharray="8 6"/>
  <path class="sh-back" stroke="#7d99aa" stroke-width="5.5" stroke-linecap="round" fill="none"/>
  <rect x="54" y="140" width="730" height="16" rx="6" fill="${url('rod')}" stroke="#718b97" stroke-width="1.4"/>
  <path class="sh-front" stroke="${url('wire')}" stroke-width="6.8" stroke-linecap="round" fill="none"/>
  ${mount(54)}${mount(784)}
  <g class="sh-bead">
    <ellipse cy="202" rx="62" ry="10" fill="${url('shade')}"/>
    <circle cy="148" r="41" fill="${url('bead')}" stroke="#ae4b24" stroke-width="1.5"/>
    <circle cy="148" r="5.5" fill="#fff" stroke="#703618" stroke-width="2"/>
  </g>
  <path d="M113 275H783" fill="none" stroke="${ink}" stroke-width="3"/>
  <path d="M802 275l-23-9v18Z" fill="${ink}"/>
  ${series(21,i=>`<path d="M${206+24.4*i} 275v-${i%5?8:16}" stroke="${ink}" stroke-width="${i%5?1.7:2.7}"/>`)}
  ${text(206,316,'−10',32)}${text(328,316,'−5',29)}${text(450,316,letter('O'),35,green)}${text(572,316,'+5',29)}${text(694,316,'+10',32)}
  ${text(791,316,letter('x')+'/cm',27)}
  <g class="sh-rig-vectors">
    <path class="sh-projection" stroke="#63869b" stroke-width="2.5" stroke-dasharray="6 5" fill="none"/>
    <circle class="sh-foot" cy="275" r="7" fill="${blue}" stroke="#fff" stroke-width="2"/>
    <path class="sh-ux" fill="${blue}" stroke="white" stroke-width="3" paint-order="stroke"/>
    <path class="sh-uv" fill="${orange}" stroke="white" stroke-width="3" paint-order="stroke"/>
    <text class="sh-ux-label" y="223" fill="${blue}" font-weight="bold" font-size="33" text-anchor="middle" style="paint-order:stroke;stroke:white;stroke-width:7">${letter('x')}</text>
    <text class="sh-uv-label" y="40" fill="${orange}" font-weight="bold" font-size="35" text-anchor="middle">${letter('v')}</text>
  </g></svg>`;

  // 每一圈在杆后、杆前各画半圈。伸缩时圈数和半径不变，只有螺距变化。
  function spring(cx){
    const n=10, x0=78, step=(cx-48-x0)/n, d=Math.min(10,step*.47);
    let far='',near='';
    const r=q=>Math.round(q*10)/10;
    for(let j=0;j<n;j++){
      const a=x0+step*j,b=a+step/2,c=a+step;
      far+=`M${r(a)} 175C${r(a+d)} 175 ${r(b+d)} 121 ${r(b)} 121`;
      near+=`M${r(b)} 121C${r(b-d)} 121 ${r(c-d)} 175 ${r(c)} 175`;
    }
    far+=`M65 148Q65 175 78 175M${r(cx-48)} 175Q${r(cx-40)} 175 ${r(cx-39)} 148`;
    get('.sh-front').setAttribute('stroke-width',Math.min(6.8,step*.54));
    get('.sh-back').setAttribute('stroke-width',Math.min(5.5,step*.49));
    get('.sh-back').setAttribute('d',far);get('.sh-front').setAttribute('d',near);
    get('.sh-bead').setAttribute('transform','translate('+cx+',0)');
  }
  // 矢量的箭尖就是物理量端点。长度趋于 0 时箭头也缩小，等于 0 时不画方向。
  function vector(name,x,y,len,vertical=false){
    const el=get(name), n=Math.abs(len);
    el.setAttribute('transform',`translate(${x} ${y}) rotate(${(vertical?-90:0)+(len<0?180:0)})`);
    if(n<1e-7){el.removeAttribute('d');return}
    const tip=Math.min(22,n*.74),h=Math.min(12,n*.55),k=Math.min(4.5,h*.48);
    el.setAttribute('d',`M0 ${-k}H${n-tip}V${-h}L${n} 0L${n-tip} ${h}V${k}H0Z`);
  }

  const curve=series(401,i=> (i?'L':'M')+X(i/100).toFixed(2)+' '+(Y0-A*Math.sin(w*i/100)).toFixed(3));
  const mesh=series(9,i=>`M${X(i/2)} 57V373`)+series(11,i=>`M103 ${57+i*31.6}H831`);
  get('.sh-plot').innerHTML=`<svg viewBox="0 0 928 452" width="928" height="452" aria-label="图 2.1-6。横轴为时间，纵轴为位移。点击或沿横向拖动可定位任意时刻。">
    <rect class="sh-band" x="103" y="57" width="182" height="316" fill="#ddf2eb"/>
    <path d="${mesh}" stroke="#88c3d7" stroke-width="1.75" stroke-dasharray="8 6" fill="none"/>
    <path d="M103 390V28M103 215H874" stroke="${ink}" stroke-width="3" fill="none"/>
    <path d="M103 11l-8 21 8-3 8 3ZM892 215l-22-8 3 8-3 8Z" fill="${ink}"/>
    ${text(123,31,letter('x')+'/cm',29,ink,'start')}
    ${text(895,252,letter('t')+'/s',30)}
    ${text(87,67,'10',29,ink,'end')}${text(55,225,'0',29,ink,'end')}${text(87,383,'−10',29,ink,'end')}
    ${series(5,i=>`<path d="M${X(i)} 209v12" stroke="${ink}" stroke-width="3"/><g class="sh-tick">${text(X(i),430,i,31)}</g>`)}
    <path class="sh-sine" d="${curve}" stroke="${pink}" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <g class="sh-cursor">
      <path class="sh-guides" fill="none" stroke="${green}" stroke-width="2.6" stroke-dasharray="8 7"/>
      <path class="sh-tangent" fill="none" stroke="#5d6471" stroke-width="3.5" stroke-dasharray="12 6" stroke-linecap="round"/>
      <path class="sh-join" stroke="${orange}" stroke-width="2.5" stroke-dasharray="4 4"/>
      <path class="sh-gx" fill="${blue}" stroke="white" stroke-width="3.4" paint-order="stroke"/>
      <path class="sh-gv" fill="${orange}" stroke="white" stroke-width="3.4" paint-order="stroke"/>
      <circle class="sh-point" r="9" fill="${green}" stroke="white" stroke-width="3.5"/>
      <g class="sh-badge">
        <rect x="-62" y="393" width="124" height="52" rx="12" fill="${green}"/>
        <text y="430" text-anchor="middle" font-weight="600" font-size="31" fill="white"></text>
      </g>
    </g>
    <rect data-pick="" x="86" y="3" width="766" height="447" fill="transparent"/>
  </svg>`;
  const plot=get('.sh-plot svg'), ticks=all('.sh-tick');
  const fmt=q=>q===0?'0.00':(q>0?'+':'−')+Math.abs(q).toFixed(2);
  const clean=q=>Math.abs(q)<1e-8?0:q;
  const states=['向右减速','向左加速','向左减速','向右加速'];
  const speeds=[1,.5,.25];
  let now=0, part=-1, running=false, cursor=true, rate=0, seen=-1, lastKey='';
  function controls(){
    const status=running?'暂停':now>=4?'重播':now>0?'继续':'播放';
    term(play,status);
    term(speed,speeds[rate]+'×');
    speed.setAttribute('aria-label','当前播放速度 '+speeds[rate]+' 倍，点击切换');
    clear.disabled=!cursor;
    parts.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===part)));
    shortcuts.forEach(b=>b.setAttribute('aria-pressed',String(cursor&&!running&&+b.dataset.moment===now)));
  }
  const vis=(name,yes)=>get(name).style.display=yes?'':'none';
  function draw(){
    // 读数、位置和矢量均取同一个百分之一秒采样点，四个分段精确停在整秒。
    const k=Math.min(400,Math.max(0,Math.round(now*100))), t=k/100;
    const key=[k,part,running,cursor,rate].join(':');
    if(key===lastKey)return;
    lastKey=key;
    const s=clean(Math.sin(w*t)), c=clean(Math.cos(w*t)), x=10*s,v=10*w*c;
    const i=Math.min(3,Math.floor(t)), dist=10*i+Math.abs(x-[0,10,0,-10][i]);
    const cx=X0+R*s, px=X(t), py=Y0-A*s;
    term(get('.sh-time strong'),t.toFixed(2)); term(get('.sh-distance strong'),dist.toFixed(2));
    range.value=k;range.style.setProperty('--progress',k/4+'%');
    range.setAttribute('aria-valuetext',t.toFixed(2)+' 秒');
    term(get('.sh-x'),fmt(x));term(get('.sh-v'),fmt(v));
    spring(cx);
    vis('.sh-rig-vectors',cursor);vis('.sh-cursor',cursor);
    ticks.forEach((el,j)=>el.style.display=cursor&&Math.abs(px-X(j))<84?'none':'');
    parts.forEach((b,j)=>b.classList.toggle('sh-now',cursor&&part<0&&j===i&&t!==4&&(running||k%100!==0)));
    const band=get('.sh-band');
    const focus=part>=0?part:running?i:-1;
    band.style.display=focus<0?'none':'';
    if(focus>=0)band.setAttribute('x',X(focus));
    if(cursor){
      vector('.sh-ux',X0,239,cx-X0);
      vector('.sh-uv',cx,62,160*c);
      const dx=get('.sh-ux-label'),dv=get('.sh-uv-label');
      dx.setAttribute('x',(X0+cx)/2);dv.setAttribute('x',cx+80*c);
      term(dx.firstChild,s===0?'x = 0':'x');term(dv.firstChild,c===0?'v = 0':'v');
      get('.sh-projection').setAttribute('d',`M${cx} 62V105M${cx} 191V275`);
      get('.sh-foot').setAttribute('cx',cx);
      // 蓝箭头由时间轴指向曲线，速度沿同一个 x 正方向量度，横向错开以免和位移重合。
      vector('.sh-gx',px,Y0,A*s,true);
      vector('.sh-gv',px-36,py,80*c,true);
      get('.sh-join').setAttribute('d',c?`M${px} ${py}h-36`:'');
      get('.sh-point').setAttribute('cx',px);get('.sh-point').setAttribute('cy',py);
      get('.sh-guides').setAttribute('d',`M${px} 47V393M103 ${py}H${px}`);
      const slope=-A*w*c/182, run=73/Math.hypot(1,slope);
      const a=Math.min(run,px-X(0)),b=Math.min(run,X(4)-px);
      get('.sh-tangent').setAttribute('d',`M${px-a} ${py-a*slope}L${px+b} ${py+b*slope}`);
      get('.sh-badge').setAttribute('transform',`translate(${px},0)`);
      term(get('.sh-badge text'),t.toFixed(2)+' s');
    }
    const label=!s?'经过平衡位置　·　向'+(c>0?'右':'左')+'，速率最大':
      !c?'到达'+(s>0?'右':'左')+'端　·　速度为零，即将反向':
      states[i]+'　·　'+(s*c>0?'远离':'靠近')+'平衡位置　·　位移与速度'+(s*c>0?'同向':'反向');
    term(get('.sh-note'),label);
    const message=cursor?Math.sign(s)+','+Math.sign(c):'none';
    if(seen!==message){
      seen=message;
      get('.sh-slope').innerHTML=cursor?`<span class="sh-blue">${s===0?'位移 <i>x</i> = 0':s>0?'位移 <i>x</i> ↑ 对应向右':'位移 <i>x</i> ↓ 对应向左'}</span><em>·</em><span class="sh-orange">${c===0?'斜率为零，速度 <i>v</i> = 0':c>0?'斜率为正，速度 <i>v</i> ↑ 对应向右':'斜率为负，速度 <i>v</i> ↓ 对应向左'}</span>`:'点击曲线，查看该时刻的位移和速度';
    }
    controls();
  }

  function showProblem(yes){
    get('.sh-model').hidden=yes;get('.sh-original').hidden=!yes;
    term(ask,yes?'返回振子':'查看原题');
    ask.setAttribute('aria-expanded',String(yes));
  }
  function stop(){
    running=false;now=Math.round(now*100)/100;draw();
  }
  function locate(t){
    showProblem(false);
    part=-1;running=false;cursor=true;
    now=Math.max(0,Math.min(400,Math.round(t*100)))/100;
    draw();
  }
  ask.onclick=()=>{
    stop();showProblem(get('.sh-original').hidden);
  };
  shortcuts.forEach(b=>b.onclick=()=>locate(+b.dataset.moment));
  parts.forEach((b,i)=>b.onclick=()=>{
    showProblem(false);now=i;part=i;running=true;cursor=true;draw();
  });
  play.onclick=()=>{
    showProblem(false);
    if(running){stop();return}
    if(now>=4)now=0;
    if(part>=0&&now>=part+1)part=-1;
    cursor=true;running=true;draw();
  };
  speed.onclick=()=>{rate=(rate+1)%speeds.length;controls()};
  clear.onclick=()=>{cursor=false;part=-1;stop()};
  get('.sh-reset').onclick=()=>{rate=0;locate(0)};
  range.oninput=()=>locate(+range.value/100);
  range.onpointerup=()=>range.blur();
  range.onkeydown=e=>{if(e.key==='Escape')range.blur()};
  function pick(e){
    const m=plot.getScreenCTM();
    if(!m)return;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
    let t=(p.x-X(0))/182;
    // 在整秒及半秒附近给触控留出吸附范围。滑杆可精调至任意百分之一秒。
    const nearest=Math.round(t*2)/2;
    if(Math.abs(t-nearest)<(e.pointerType==='touch'?.029:.012))t=nearest;
    locate(t);
  }
  plot.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!e.target.hasAttribute('data-pick'))return;
    e.preventDefault();plot.setPointerCapture(e.pointerId);pick(e);
  });
  plot.addEventListener('pointermove',e=>{
    if(plot.hasPointerCapture(e.pointerId))pick(e);
  });
  draw();
  return {
    stop,
    onStep({editing}){if(editing)stop();},
    tick(dt){
      if(!running||document.hidden||document.querySelector('#black.show,#thumbs.open,#toc.open,#modal.open'))return;
      const end=part<0?4:part+1;
      now+=dt*speeds[rate];
      if(now>=end-1e-8){now=end;running=false}
      draw();
    }
  };
};


/* 2.2 相位比较、图 2.2-5 与图 2.2-6。所有读数由同一时刻求得。 */
;(()=>{
  'use strict';
  const scenes=window.BasicScenes, pi=Math.PI;
  const ink='#17364c', muted='#496574', green='#047467', blue='#1b5ba3', orange='#bb4a13', grid='#c2d7e0';
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)), r=x=>Math.round(x*100)/100;
  const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const text=(x,y,t,size=29,color=ink,anchor='middle',weight=500)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${color}">${t}</text>`;
  const math=t=>`<tspan font-family="Times New Roman,serif" font-style="italic">${t}</tspan>`;
  const eq=t=>`<span class="eqn">${t}</span>`;
  const line=(x,y,X,Y,c=ink,w=3,dash='')=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''} fill="none"/>`;
  const arrowX=(x,y,c=ink,d=1)=>`<path d="M${x} ${y}l${-18*d} -8v16Z" fill="${c}"/>`;
  const arrowY=(x,y)=>`<path d="M${x} ${y}l-8 18h16Z" fill="${ink}"/>`;
  const trace=(n,X,Y)=>many(n+1,i=>(i?'L':'M')+r(X(i/n))+' '+r(Y(i/n)));
  const dot=(x,y,c,rad=10)=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${c}" stroke="white" stroke-width="3"/>`;
  const put=(el,value)=>{if(el.textContent!==String(value))el.textContent=value};
  function rail(el,v){
    el.value=v;
    el.style.setProperty('--pct',100*(v-el.min)/(el.max-el.min)+'%');
  }
  function scrub(svg,read){
    const use=e=>{
      const p=svg.createSVGPoint();
      p.x=e.clientX;p.y=e.clientY;
      read(p.matrixTransform(svg.getScreenCTM().inverse()).x);
    };
    svg.setAttribute('data-scrub','');
    svg.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary)return;
      e.preventDefault();svg.setPointerCapture(e.pointerId);use(e);
    });
    svg.addEventListener('pointermove',e=>{if(svg.hasPointerCapture(e.pointerId))use(e)});
  }
  // 用 π/4 为单位，让初相、光标所指的相位以及相位差保持精确。
  function phase(k){
    if(k===0)return '0';
    const d=k%4===0?4:k%2===0?2:1, n=Math.abs(k)/d;
    return (k<0?'−':'')+(n===1?'':n)+'π'+(d===4?'':'/'+4/d);
  }
  scenes.phase22=function(host){
    const box=host.parentElement, get=s=>box.querySelector(s);
    const X=t=>84+88*t, Y=a=>173-30*a;
    const wave=(t,a,p)=>a*Math.sin(pi*(t/2+p/4));
    const label=(sym,i,name,max,value)=>`<label><span class="eqn"><i>${sym}</i><sub>${i}</sub></span><input type="range" aria-label="振动 ${i} 的${name}" min="${sym==='A'?1:0}" max="${max}" step="1" value="${value}"><output></output></label>`;
    host.innerHTML=`
      <div class="o-head">
        <span class="o-key o-blue">振动 1</span><span class="o-key o-orange">振动 2</span>
        ${eq('<i>x</i> = <i>A</i> sin(<i>ωt</i> + <i>φ</i>)')}${eq('<i>T</i> = 4 s')}
      </div>
      <svg class="o-model" viewBox="0 0 872 350" width="872" height="350" role="slider" data-course-keyboard="local" tabindex="0" aria-label="读出两振动的相位，拖动或用方向键选择时刻" aria-valuemin="0" aria-valuemax="8">
        ${many(9,j=>line(X(j),Y(4),X(j),Y(-4),grid,2,'7 6')+text(X(j),332,j,27))}
        ${[-4,-2,2,4].map(j=>line(X(0),Y(j),X(8),Y(j),grid,2,'7 6')+text(65,Y(j)+9,String(j).replace('-','−'),26,ink,'end')).join('')}
        ${line(X(0),302,X(0),27)}${arrowY(X(0),16)}${line(72,173,832,173)}${arrowX(846,173)}
        ${text(98,31,math('x')+' / cm',27,ink,'start')}${text(826,212,math('t')+' / s',27)}
        <path class="o-wave1" stroke="${blue}" fill="none" stroke-width="6.5" stroke-linecap="round"/>
        <path class="o-wave2" stroke="${orange}" fill="none" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="13 11"/>
        <g class="o-cursor"></g>
      </svg>
      <div class="o-read">
        ${eq('<i>t</i> = <b class="o-clock"></b> s')}<span class="o-small">拖动竖线</span>
        <span class="eqn o-blue"><i>ωt</i> + <i>φ</i><sub>1</sub> = <b class="o-ph1"></b></span>
        <span class="eqn o-orange"><i>ωt</i> + <i>φ</i><sub>2</sub> = <b class="o-ph2"></b></span>
      </div>
      <div class="o-foot"><span class="eqn">Δ<i>φ</i> = <i>φ</i><sub>1</sub> − <i>φ</i><sub>2</sub> = <b class="o-delta"></b></span><span class="o-diff"></span></div>`;
    box.insertAdjacentHTML('beforeend',`
      <div class="o-ranges">
        ${label('A',1,'振幅',4,3)}${label('φ',1,'初相位',4,2)}
        ${label('A',2,'振幅',4,2)}${label('φ',2,'初相位',4,0)}
      </div>
      <div class="o-buttons"><button>同相</button><button>相差 π/2</button><button>反相</button><button class="o-reset">复位</button></div>`);
    const svg=get('svg'), inputs=[...box.querySelectorAll('input')], buttons=[...box.querySelectorAll('button')];
    let t=0,manual=false;
    function read(){
      const [a,p,b,q]=inputs.map(el=>+el.value);
      const y1=Y(wave(t,a,p)),y2=Y(wave(t,b,q)),x=X(t);
      get('.o-cursor').innerHTML=`
        ${line(x,44,x,303,green,3,'6 5')}
        <path d="M${x-12} 37h24v11l-12 11-12-11Z" stroke="white" fill="${green}" stroke-width="2"/>
        ${dot(x,y1,blue,Math.abs(y1-y2)<16?15:11)}${dot(x,y2,orange,Math.abs(y1-y2)<16?8:11)}`;
      put(get('.o-clock'),t);
      put(get('.o-ph1'),phase(2*t+p));put(get('.o-ph2'),phase(2*t+q));
      svg.setAttribute('aria-valuenow',t);
      svg.setAttribute('aria-valuetext',t+' 秒，振动 1 的相位为 '+phase(2*t+p)+'，振动 2 的相位为 '+phase(2*t+q));
    }
    function draw(){
      const [a,p,b,q]=inputs.map(el=>+el.value), delta=p-q;
      inputs.forEach((el,i)=>{
        const value=i%2?phase(+el.value):el.value+' cm';
        el.setAttribute('aria-valuetext',value);put(el.nextElementSibling,value);rail(el,+el.value);
      });
      [[a,p],[b,q]].forEach(([amp,ph],i)=>{
        get('.o-wave'+(i+1)).setAttribute('d',trace(360,u=>X(8*u),u=>Y(wave(8*u,amp,ph))));
      });
      put(get('.o-delta'),phase(delta));
      put(get('.o-diff'),!delta?'两振动同相，步调一致':Math.abs(delta)===4?'两振动反相，相差半个周期':
        '振动 '+(delta>0?'1':'2')+' 提前 '+Math.abs(delta/2)+' s 到达正峰');
      [0,2,4].forEach((k,i)=>buttons[i].setAttribute('aria-pressed',Math.abs(delta)===k));
      read();
    }
    function seek(v){t=clamp(Math.round(2*v)/2,0,8);read()}
    scrub(svg,x=>seek((x-84)/88));
    svg.onkeydown=e=>{
      const v={ArrowRight:t+.5,ArrowLeft:t-.5,ArrowUp:t+.5,ArrowDown:t-.5,Home:0,End:8}[e.key];
      if(v===undefined)return;
      e.stopPropagation();e.preventDefault();seek(v);
    };
    inputs.forEach((el,i)=>{
      el.oninput=()=>{if(i%2)manual=true;draw()};
      el.onpointerup=()=>el.blur();
    });
    function preset(k){inputs[1].value=k;inputs[3].value=0;draw()}
    buttons.slice(0,3).forEach((el,i)=>el.onclick=()=>{manual=true;preset(i*2)});
    buttons[3].onclick=()=>{manual=false;t=0;inputs[0].value=3;inputs[2].value=2;preset(2)};
    draw();
    return {onStep({step,editing}){
      if(!manual&&!editing)preset(step===5?0:2);
    }};
  };

  const displacement=t=>.1*Math.cos(2*pi*t);
  function distance(t){
    const legs=Math.floor(2*t), x=displacement(t);
    return .2*legs+.1-(legs%2?-x:x);
  }
  const signed=(x,d=2)=>Math.abs(x)<.5*10**-d?'0':(x>0?'+':'−')+Math.abs(x).toFixed(d);
  const where=t=>['B','O','C','O','B'][Math.round(4*(t%1))];
  const motion=t=>Number.isInteger(2*t)?'在 '+where(t)+' 点，速度为 0':(Math.sin(2*pi*t)>0?'向左运动':'向右运动');
  // 所有演示使用课件的 tick。离开页面、打开目录或进入编辑模式时暂停计时。
  function player(box,end,rate,paint,extra='',setup){
    box.insertAdjacentHTML('beforeend',`<div class="o-controls">
      <button class="o-play">播放</button>
      <input type="range" min="0" step="1" max="${Math.round(1000*end)}" value="0" aria-label="调节小球的运动时刻">
      ${extra}<button class="o-reset">复位</button></div>`);
    const play=box.querySelector('.o-play'),reset=box.querySelector('.o-reset'),bar=box.querySelector('input');
    let time=0, running=false;
    play.title='慢放，播放速度为实际速度的 '+rate+' 倍';
    function mark(){
      put(play,running?'暂停':time===end?'重播':time>0?'继续':'慢放');
      reset.disabled=!running&&time===0;
    }
    function render(v){
      time=clamp(v,0,end);
      if(time>=end) running=false;
      const t=Math.round(time*1000)/1000;
      rail(bar,1000*t);
      bar.setAttribute('aria-valuetext',t+' 秒');
      paint(t);mark();
    }
    function stop(){running=false;mark()}
    function seek(v){stop();render(v)}
    play.onclick=()=>{if(time===end)render(0);running=!running;mark()};
    reset.onclick=()=>seek(0);
    bar.oninput=()=>seek(+bar.value/1000);
    bar.onpointerup=()=>bar.blur();
    if(setup)setup(seek,()=>time);
    render(0);
    return {stop,onStep({editing}){if(editing)stop()},tick(dt){
      if(running&&!document.hidden&&!document.querySelector('#black.show,#thumbs.open,#toc.open'))render(time+dt*rate);
    }};
  }

  // 共用水平弹簧装置。两端点投影和球心用同一标尺，圈数不随伸缩变化。
  let serial=0;
  function apparatus(host,small){
    const id='osc22-'+(++serial)+'-', fill=key=>'url(#'+id+key+')';
    const grad=(name,stops)=>`<linearGradient id="${id+name}" x1="0" x2="0" y1="0" y2="1">${stops.map((c,i)=>`<stop offset="${100*i/(stops.length-1)}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const y=small?79:183, R=small?30:40, axis=small?148:308, top=small?16:72;
    const origin=453, left=218,right=688;
    function mount(x){
      const h=small?49:73;
      return `<g transform="translate(${x} ${y})">
        <rect x="-12" y="-${h}" width="24" height="${2*h}" rx="5" fill="${fill('post')}" stroke="#587586" stroke-width="2.2"/>
        <path d="M-7 ${6-h}V${h-7}" stroke="#eff6fa" stroke-width="4"/>
        <rect x="-22" y="${h-3}" width="44" height="9" rx="3" fill="#607f92"/>
        <circle r="7" fill="#506877"/><circle r="3" fill="#e8eff4"/>
      </g>`;
    }
    host.insertAdjacentHTML('beforeend',`
    <svg class="o-model" role="img" aria-label="沿水平杆向右为正，C 在左端，O 是平衡位置，B 在右端" viewBox="0 0 872 ${small?275:410}" width="872" height="${small?275:410}">
      <defs>
        ${grad('post',['#e1ebf1','#94adbd'])}
        ${grad('steel',['#455f73','#d3e0ea','#f9fcff','#91a9b9','#4c6b7c'])}
        ${grad('wire',['#2e4c63','#8aa5b7','#d9e9ee','#577589','#385469','#263e50'])}
        <radialGradient id="${id}ball" cx="30%" cy="24%" r="80%"><stop stop-color="#fff9d6"/><stop offset=".22" stop-color="#ffbc76"/><stop offset=".5" stop-color="#f77c34"/><stop offset=".81" stop-color="#d9531b"/><stop offset="1" stop-color="#9d3315"/></radialGradient>
        <radialGradient id="${id}shadow"><stop stop-color="#18374f" stop-opacity=".25"/><stop offset="1" stop-color="#18374f" stop-opacity="0"/></radialGradient>
      </defs>
      ${small?'':`${line(left+6,top,right-6,top,green,3.5)}${arrowX(left,top,green,-1)}${arrowX(right,top,green)}${text(origin,top-19,'20 cm',34,green,'middle',650)}`}
      ${[left,origin,right].map(x=>line(x,x===origin&&!small?102:top-10,x,axis,x===origin?'#388b84':'#97b3c4',2.6,'8 7')).join('')}
      <g transform="translate(0 ${y})">
        <path class="o-back" transform="skewX(16)" stroke="#7c95a6" fill="none" stroke-linecap="round"/>
        <rect x="55" y="-7" width="752" height="14" rx="6" fill="${fill('steel')}" stroke="#658498" stroke-width="1.5"/>
        ${[left,origin,right].map(x=>`<circle cx="${x}" r="${R-1}" fill="#fafcfd" fill-opacity=".79" stroke="#6f8c9e" stroke-width="3" stroke-dasharray="9 8"/>`).join('')}
        <path class="o-front" transform="skewX(16)" stroke="${fill('wire')}" fill="none" stroke-linecap="round"/>
        <g class="o-ball">
          <ellipse cy="${R+13}" rx="${1.48*R}" ry="10" fill="${fill('shadow')}"/>
          <circle r="${R}" fill="${fill('ball')}" stroke="#a64219" stroke-width="1.6"/>
          <circle r="5.4" fill="#fff" stroke="#8e401c" stroke-width="2.4"/>
        </g>
      </g>
      ${mount(60)}${mount(810)}
      ${line(95,axis,813,axis)}${arrowX(827,axis)}${text(819,axis+40,math('x'),35)}
      ${[left,origin,right].map((x,i)=>line(x,axis,x,axis-14,ink,3)+text(x,axis+41,math('COB'[i]),36,i===1?green:ink,'middle',600)).join('')}
      <path class="o-drop" stroke="${orange}" stroke-width="2.5" stroke-dasharray="6 6" fill="none"/>
      <circle class="o-pin" cy="${axis}" r="8" fill="${orange}" stroke="white" stroke-width="2.5"/>
      ${small?`<g class="o-route"></g>`:''}
    </svg>`);
    const get=s=>host.querySelector(s), back=get('.o-back'),front=get('.o-front');
    function spring(cx){
      const turns=14,start=83,end=cx-R-8,p=(end-start)/turns,h=small?20:27;
      let rear=`M71 0Q71 ${h} ${start} ${h}`,near='';
      // Each half-turn consists of two elliptical quadrants plus the axial pitch.
      const tilt=.18*h, k=.552285*tilt, v=.552285*h, q=p/4, low=p/12;
      for(let j=0;j<turns;j++){
        const a=start+j*p,b=a+2*q,c=a+4*q,far=a+q+tilt,close=b+q-tilt;
        rear+=`M${r(a)} ${h}C${r(a+low+k)} ${h} ${r(far-low)} ${r(v)} ${r(far)} 0S${r(b-low+k)} ${-h} ${r(b)} ${-h}`;
        near+=`M${r(b)} ${-h}C${r(b+low-k)} ${-h} ${r(close-low)} ${r(-v)} ${r(close)} 0S${r(c-low-k)} ${h} ${r(c)} ${h}`;
      }
      rear+=`M${end} ${h}Q${end+8} ${h} ${end+9} 0`;
      back.setAttribute('d',rear);front.setAttribute('d',near);
      back.setAttribute('stroke-width',Math.min(5.2,p*.47));front.setAttribute('stroke-width',Math.min(6.2,p*.53));
    }
    return t=>{
      const cx=r(origin+2350*displacement(t));
      spring(cx);
      get('.o-ball').setAttribute('transform','translate('+cx+' 0)');
      get('.o-pin').setAttribute('cx',cx);
      get('.o-drop').setAttribute('d',`M${cx} ${y+R+4}V${axis-8}`);
      if(!small)return;
      const u=t>0&&Number.isInteger(t)?1:t%1;
      const arrow=(start,end,Y,color)=>{
        let tail=cx;
        if(start===right&&u>=.5||start===left&&u===1)tail=end;
        if(start===left&&u<.5)tail=start;
        const dir=Math.sign(end-start);
        return line(start,Y,end,Y,'#d6e4e9',6)+arrowX(end,Y,'#d6e4e9',dir)+
          (tail===start?'':line(start,Y,tail,Y,color,6)+(Math.abs(start-tail)>19?arrowX(tail,Y,color,dir):''))+
          text(166,Y+9,start===right?'去程':'回程',26,color)+text(759,Y+9,'2'+math('A'),27,color);
      };
      get('.o-route').innerHTML=arrow(right,left,220,blue)+arrow(left,right,258,green);
    };
  }
  scenes.shmRead225=function(host){
    host.innerHTML=`
      <div class="o-head"><span>图 2.2-5　弹簧振子</span><span class="eqn"><i>t</i> = <b class="o-num o-clock"></b> s</span></div>
      <div class="o-foot"><span class="o-place"></span><span class="o-state"></span></div>`;
    const show=apparatus(host,false),box=host.parentElement;
    box.insertAdjacentHTML('beforeend',`<div class="o-tip"><div>以 <i>O</i> 为原点，向右为正方向。<br>观察小球从 <i>B</i> 出发、经过 <i>O</i>、首次到达 <i>C</i> 的过程。</div></div>`);
    return player(box,.5,.1,t=>{
      show(t);
      put(box.querySelector('.o-clock'),t.toFixed(3));
      put(box.querySelector('.o-place'),!t?'从右端 B 点出发':t===.5?'首次到达左端 C 点':t===.25?'经过平衡位置 O':'向左运动');
      put(box.querySelector('.o-state'),t===.25?'速率最大':Number.isInteger(2*t)?'速度为 0':t<.25?'速率增大':'速率减小');
    },'<button class="o-mid">到 O 点</button>',seek=>box.querySelector('.o-mid').onclick=()=>seek(.25));
  };

  scenes.shmPlot226=function(host){
    const box=host.parentElement,get=s=>box.querySelector(s);
    const X=t=>116+644*t,Y=x=>195-1320*x;
    host.innerHTML=`
      <div class="o-head"><span>图 2.2-6　位移—时间图像</span><span class="o-small">选取五个点，平滑连线</span></div>
      <svg class="o-model" viewBox="0 0 872 415" width="872" height="415" role="img" aria-label="曲线从正最大位移开始，在 0.25 秒与 0.75 秒过零，0.50 秒到负最大位移，1 秒回到起点">
        ${[.1,-.1].map(x=>line(X(0),Y(x),X(1),Y(x),'#92b4c1',2.5,'9 7')+text(98,Y(x)+10,signed(x,1).replace('+',''),29,ink,'end')).join('')}
        ${many(5,i=>line(X(i/4),Y(.1),X(i/4),Y(-.1),grid,2,'7 6')+line(X(i/4),195,X(i/4),183,ink,2.5)+text(X(i/4),379,i?(i/4).toFixed(2):'0',28))}
        ${line(X(0),345,X(0),27)}${arrowY(X(0),10)}${line(106,195,823,195)}${arrowX(840,195)}
        ${text(130,31,math('x')+' / m',28,ink,'start')}${text(818,237,math('t')+' / s',27)}${text(93,205,'0',29)}
        <path class="o-curve" d="${trace(300,X,t=>Y(displacement(t)))}" stroke="${green}" stroke-width="6" fill="none"/>
        ${many(5,i=>dot(X(i/4),Y(displacement(i/4)),green,9))}
        <g class="o-marker"></g>
      </svg>
      <div class="o-foot">
        <span class="eqn"><i>t</i> = <b class="o-clock"></b> s</span>
        <span class="eqn"><i>x</i> = <b class="o-pos"></b> m</span>
        <span class="o-status"></span>
      </div>`;
    box.insertAdjacentHTML('beforeend',`<div class="o-steps" role="group" aria-label="按四分之一周期选取坐标">
      <div class="o-col">位置<div><i>t</i> / s</div><div><i>x</i> / m</div></div>
      ${many(5,i=>`<button><i>${where(i/4)}</i><span>${(i/4).toFixed(2)}</span><span>${signed(displacement(i/4))}</span></button>`)}
    </div>`);
    const buttons=[...box.querySelectorAll('.o-steps button')], marker=get('.o-marker');
    return player(box,1,.125,t=>{
      const val=displacement(t),x=X(t),y=Y(val);
      marker.innerHTML=line(x,54,x,339,orange,2.7,'7 6')+dot(x,y,orange,13);
      put(get('.o-clock'),t.toFixed(3));
      put(get('.o-pos'),signed(val,3));put(get('.o-status'),motion(t));
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',t===i/4));
    },'<button class="o-connect" aria-pressed="false">只看描点</button>',seek=>{
      buttons.forEach((b,i)=>b.onclick=()=>seek(i/4));
      scrub(get('svg'),x=>{
        const t=clamp((x-X(0))/644,0,1),key=Math.round(4*t)/4;
        seek(Math.abs(t-key)<.019?key:t);
      });
      const toggle=get('.o-connect'),curve=get('.o-curve');
      toggle.onclick=()=>{
        const visible=toggle.getAttribute('aria-pressed')==='true';
        toggle.setAttribute('aria-pressed',!visible);
        curve.style.visibility=visible?'visible':'hidden';
        put(toggle,visible?'只看描点':'连成曲线');
        curve.getAnimations().forEach(anim=>anim.cancel());
        if(visible&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
          const len=curve.getTotalLength();
          curve.animate([{strokeDasharray:len+' '+len,strokeDashoffset:len},{strokeDasharray:len+' '+len,strokeDashoffset:0}],{duration:900,easing:'ease-in-out'});
        }
      };
    });
  };

  scenes.shmPath225=function(host){
    const box=host.parentElement,get=s=>box.querySelector(s);
    host.innerHTML=`
      <div class="o-head"><span>一次全振动</span><span class="eqn"><i>B</i> → <i>O</i> → <i>C</i> → <i>O</i> → <i>B</i></span></div>
      <div class="o-info"><span>已完成 <b class="o-rounds">0</b> / 5 次全振动</span><span class="eqn"><i>t</i> = <b class="o-clock"></b> s</span></div>
      <div class="o-run" aria-hidden="true">${many(5,()=>'<span></span>')}</div>
      <div class="o-data"><span>累计路程 <i>s</i> <strong class="o-sum o-blue"></strong> m</span><span>位移 <i>x</i> <strong class="o-pos o-orange"></strong> m</span></div>`;
    const show=apparatus(host,true), bars=[...box.querySelectorAll('.o-run span')];
    box.insertAdjacentHTML('beforeend',`<div class="o-tip"><div>位移 <i>x</i> 从平衡位置 <i>O</i> 量起。<br>5 s 内的位置变化量 ${eq('Δ<i>x</i> = <i>x</i>(5 s) − <i>x</i>(0) = 0')}。</div></div>`);
    return player(box,5,.4,t=>{
      show(t);
      bars.forEach((el,i)=>el.style.setProperty('--done',100*clamp(t-i,0,1)+'%'));
      put(get('.o-rounds'),Math.floor(t));put(get('.o-clock'),t.toFixed(3));
      put(get('.o-sum'),distance(t).toFixed(3));
      put(get('.o-pos'),signed(displacement(t),3));
      get('.o-next').disabled=t===5;
    },'<button class="o-next">下个整秒</button><button class="o-end">到 5 s</button>',(seek,now)=>{
      get('.o-next').onclick=()=>seek(Math.floor(now()+.0005)+1);
      get('.o-end').onclick=()=>seek(5);
    });
  };
})();
