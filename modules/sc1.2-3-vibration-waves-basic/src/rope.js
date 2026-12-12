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
