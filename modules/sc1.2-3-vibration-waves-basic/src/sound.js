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
