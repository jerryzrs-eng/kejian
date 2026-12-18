// 3.2 • 纵波的波长。观察已形成的行波中间一段，跟随同一对密部移动一周期。
;(()=>{
  'use strict';
  let serial=0;
  const ink='#17364c',teal='#047669',blue='#235ba2',amber='#ffcd93';
  const gradient=(id,colors)=>`<linearGradient id="@${id}" x2="0" y2="1">${colors.map((c,i)=>
    `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const translate=(g,x)=>g.setAttribute('transform',`translate(${x} 0)`);

  window.BasicScenes.longLength=function(host){
    const id='long-length-'+(++serial)+'-';
    const pitch=16,turns=16,lambda=pitch*turns,amplitude=26;
    const middle=431,A=middle-lambda/2,B=A+lambda;
    // Both rulers use the same span. Leave space for the letters on the lower one.
    const measure=(color,margin)=>`<g fill="${color}">
      <path d="M${margin+16} 0H${lambda/2-24}M${lambda/2+24} 0H${lambda-margin-16}" stroke="${color}" stroke-width="4"/>
      <path d="M${margin} 0l20 -9v18Z M${lambda-margin} 0l-20 -9v18Z"/>
      <text x="${lambda/2}" y="12" font-family="Times New Roman,Georgia,serif" font-style="italic" font-size="41">λ</text>
    </g>`;
    host.innerHTML=`<svg viewBox="0 0 862 550" role="img" aria-label="两个相邻密部相隔一个波长。相距一个波长的橙色圈 A 和 B 同步左右振动。" font-weight="600" text-anchor="middle">
      <defs>
        ${gradient('wire',['#24445e','#6389a3','#90b0c3','#375d77','#193d56'])}
        ${gradient('hot',['#b03c0e','#ff8c37','#ffb65c','#ef681a','#b0380b'])}
        ${gradient('table',['#f1f6fa','#acbfcd'])}
        ${gradient('rim',['#3c6179','#203f55','#142f42'])}
        <linearGradient id="@fade"><stop stop-color="white"/><stop offset=".06" stop-color="white" stop-opacity="0"/>
          <stop offset=".94" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white"/></linearGradient>
        <radialGradient id="@shade"><stop stop-color="#254057" stop-opacity=".32"/><stop offset="1" stop-color="#254057" stop-opacity="0"/></radialGradient>
      </defs>
      <text x="339" y="54" fill="${blue}" font-size="31">传播方向</text>
      <path d="M425 43H576" stroke="${blue}" stroke-width="5" stroke-linecap="round"/>
      <path d="M570 32l30 11 -30 11Z" fill="${blue}"/>
      <g transform="translate(0 129)">
        <g data-dense-pair>
          ${measure(teal,0)}
          ${[0,lambda].map(x=>`<g transform="translate(${x} 0)">
            <text y="-14" fill="${teal}" font-size="31">密部</text>
            <path d="M0 -4V44" stroke="${teal}" stroke-width="3"/>
            <path d="M-8 34H8L0 49Z" fill="${teal}"/>
          </g>`).join('')}
        </g>
      </g>
      <ellipse cx="431" cy="451" rx="426" ry="24" fill="url(#@shade)"/>
      <path d="M10 377L45 325H817L852 377Z" fill="url(#@table)" stroke="#a5bbca" stroke-width="2"/>
      <ellipse cx="432" cy="351" rx="415" ry="22" fill="url(#@shade)"/>
      <g fill="none" stroke-linecap="round">
        <path data-back stroke="#9cb5c5" stroke-width="5.2"/>
        <path data-back-orange stroke="#e57930" stroke-width="7"/>
        <g stroke="url(#@wire)" stroke-width="6"><path data-front id="@front"/></g>
        <use href="#@front" transform="translate(-1 0)" stroke="#eefaff" opacity=".48" stroke-width="1.1"/>
        <g stroke="#ac350d" stroke-width="11"><path data-orange id="@focus"/></g>
        <use href="#@focus" stroke="url(#@hot)" stroke-width="8"/>
      </g>
      <rect width="862" y="180" height="183" fill="url(#@fade)"/>
      <path d="M10 377H852V435Q852 443 844 443H18Q10 443 10 435Z" fill="url(#@rim)"/>
      <path d="M11 377H851" stroke="white" stroke-width="3"/>
      <path d="M21 436H841" stroke="#4e7187" stroke-width="1.5"/>
      <g transform="translate(0 408)">
        ${[A,B].map(x=>`<rect x="${x-amplitude-21}" y="-21" width="${2*amplitude+42}" height="42" rx="21" fill="#122d42" stroke="#7b98a9" stroke-width="2"/>`).join('')}
        <g data-windings>
          ${measure(amber,25)}
          ${['A','B'].map((name,i)=>`<g transform="translate(${i*lambda} 0)">
            <path d="M0 -53V-21" stroke="#ce5416" stroke-width="3" stroke-dasharray="5 4"/>
            <circle r="20" fill="#ffb46a" stroke="#fff9ee" stroke-width="2"/>
            <text y="11" font-family="Times New Roman,Georgia,serif" font-size="32" fill="#522609">${name}</text>
          </g>`).join('')}
        </g>
      </g>
      <text data-note x="431" y="516" font-size="31" fill="${ink}"></text>
    </svg>`.replaceAll('@',id);
    const get=s=>host.querySelector(s);
    const dense=get('[data-dense-pair]'),points=get('[data-windings]'),note=get('[data-note]');
    const front=get('[data-front]'),back=get('[data-back]'),hot=get('[data-orange]'),far=get('[data-back-orange]');
    return function paint(u){
      // Material coordinate r is measured from A in turns. The negative sine
      // makes A and B start at the centres of rarefactions and move left.
      const x=r=>A+r*pitch-amplitude*Math.sin(2*Math.PI*(u-r/turns));
      translate(dense,middle+(u-1)*lambda);
      translate(points,x(0));
      let rear='',near='',rearHot='',nearHot='';
      for(let i=-23;i<=38;i++){
        const a=x(i-1),b=x(i-.5),c=x(i);
        const left=`M${a} 350C${a-25} 350 ${b-25} 190 ${b} 190`;
        const right=`M${b} 190C${b+25} 190 ${c+25} 350 ${c} 350`;
        if(i===0||i===turns){rearHot+=left;nearHot+=right}
        else{rear+=left;near+=right}
      }
      back.setAttribute('d',rear);front.setAttribute('d',near);
      far.setAttribute('d',rearHot);hot.setAttribute('d',nearHot);
      const message=u===0?'两个密部向右传，橙色圈 A 和 B 怎么动？':
        u===1?'密部向右移动一个波长，A 和 B 各完成一次振动。':
        'A 和 B 同时向左，又同时向右，始终相隔一个波长。';
      if(note.textContent!==message)note.textContent=message;
    };
  };
})();
