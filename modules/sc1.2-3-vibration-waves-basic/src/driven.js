;(() => {
  'use strict';
  const scenes = window.BasicScenes || (window.BasicScenes = {});
  const ink = '#17364c', teal = '#047669', blue = '#235ba2', orange = '#cf521f';
  const text = (x,y,str,color=ink,size=32) =>
    `<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" dominant-baseline="central" font-size="${size}" font-weight="600">${str}</text>`;
  const stroke = (d,c,w,props='') => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none" ${props}/>`;
  function mount(host,id,desc,draw) {
    const name = key => 'os-' + id + '-' + key;
    const fill = key => 'url(#' + name(key) + ')';
    const stops = colors => colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('');
    const metal = (key,colors,vert=false) =>
      `<linearGradient id="${name(key)}" x2="${vert?0:1}" y2="${vert?1:0}">${stops(colors)}</linearGradient>`;
    const radial = (key,colors) =>
      `<radialGradient id="${name(key)}" cx="31%" cy="24%" r="80%">${stops(colors)}</radialGradient>`;
    const steel = ['#49677e','#b8cbd9','#eff7fb','#a1baca','#6d899d','#435e74'];
    const extra = id==='driven'
      ? metal('brass',['#a44816','#e57632','#ffb871','#e7833d','#cc581c','#a23d0b'])
      : radial('driver',['#fff3c7','#ffad59','#f07e31','#cf521f','#aa451b'])
        + radial('match',['#e9fcf6','#73d5c3','#23a18f',teal,'#044e49'])
        + radial('plain',['#f4f9ff','#b5cbd9','#6f8da3','#405e73','#264458']);
    host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1020 650" width="100%" height="100%" role="img" aria-label="${desc}"
      style="display:block;font-family:'Microsoft YaHei','Noto Sans CJK SC',sans-serif">
      <defs>${metal('bar',steel,true)}${metal('post',steel)}${extra}</defs>
      <rect width="1020" height="650" fill="white"/>${draw(fill)}</svg>`;
  }

  scenes.driven = function(host) {
    mount(host,'driven','电动机转动，横杆上下往复，周期性驱动两组弹簧和钩码。稳定后钩码的振动频率都等于驱动力的频率。', fill => {
      function post(x) {
        return `<g transform="translate(${x} 0)">
          <rect x="-9" y="42" width="18" height="531" rx="6" fill="${fill('post')}" stroke="#466379"/>
          <rect x="-17" y="102" width="34" height="55" rx="5" fill="${fill('post')}" stroke="#49677e" stroke-width="2"/>
          <rect x="-21" y="546" width="42" height="28" rx="4" fill="${fill('post')}" stroke="#49677e"/>
        </g>`;
      }
      function upDown(x,y,span,c) {
        return stroke(`M${x} ${y-span+11}V${y+span-11}`,c,5) +
          `<path d="M${x} ${y-span}l-10 18h20z M${x} ${y+span}l-10 -18h20z" fill="${c}"/>`;
      }
      function springMass(x,turns,amp) {
        // Same moving support. Dashed outlines mark the two limits, not additional masses.
        const step = 196/turns;
        let back='',front='';
        for(let i=0;i<turns;i++){
          const a=+(174+i*step).toFixed(2), b=+(a+step/2).toFixed(2), c=+(a+step).toFixed(2);
          back+=`M-23 ${a}C-23 ${a+8} 23 ${b+7} 23 ${b}`;
          front+=`M23 ${b}C23 ${b-7} -23 ${c-8} -23 ${c}`;
        }
        return `<g transform="translate(${x} 0)">
          ${[-amp,amp].map(d=>`<g transform="translate(0 ${d})" opacity=".45">
            <rect x="-38" y="409" width="76" height="63" rx="9" fill="#ffecd9" stroke="${orange}" stroke-width="2.6" stroke-dasharray="7 5"/>
          </g>`).join('')}
          ${stroke('M0 134V154M-23 174Q-23 161 0 154M-23 370Q-23 376 0 379V385',ink,4)}
          <circle cy="148" r="6" fill="#e4edf3" stroke="${ink}" stroke-width="3"/>
          ${stroke(back,'#9db4c2',4.6)}${stroke(front,'#36566c',6)}${stroke(front,fill('post'),3)}
          <circle cy="385" r="7" fill="white" stroke="#405d71" stroke-width="3"/>
          ${stroke('M0 415V398C-17 396 -11 381 0 386','#745134',4)}
          <rect x="-10" y="403" width="20" height="16" rx="5" fill="${fill('brass')}"/>
          <rect x="-38" y="413" width="76" height="56" rx="4" fill="${fill('brass')}" stroke="#a44816" stroke-width="1.5"/>
          <ellipse cy="413" rx="38" ry="6" fill="#f2a96d" stroke="#af571d" stroke-width="1.5"/>
          <ellipse cy="413" rx="9" ry="2.4" fill="#aa501a"/>
          <path d="M-38 441q38 10 76 0M-38 468q38 10 76 0" stroke="#993e11" stroke-width="2.2" fill="none"/>
          ${upDown(74,441,amp,teal)}
        </g>`;
      }
      // A crank pin in the horizontal slot drives the yoke vertically.
      return `<rect x="58" y="572" width="647" height="26" rx="5" fill="${fill('bar')}" stroke="#405c73" stroke-width="2"/>
        <path d="M89 598v9h57v-9 M617 598v9h57v-9" fill="${ink}"/>
        <rect x="98" y="50" width="569" height="15" fill="${fill('bar')}" stroke="#526e82"/>
        ${post(98)}${post(667)}
        <g transform="translate(382 104)">
          <rect x="-78" y="-68" width="156" height="126" rx="13" fill="#d6e5ee" stroke="#415d74" stroke-width="3"/>
          <circle r="59" fill="${fill('bar')}" stroke="#2b5069" stroke-width="2"/>
          <circle r="49" fill="#eef5fb" stroke="#58798f" stroke-width="2"/>
          <path d="M0 0L22 25" stroke="${blue}" stroke-width="15" stroke-linecap="round"/>
          <circle r="11" fill="${fill('post')}" stroke="${ink}" stroke-width="2"/>
          ${stroke('M-31 -9A32 32 0 0 1 26 -19',blue,4)}
          <path d="M31 -10L14 -20L29 -27Z" fill="${blue}"/>
        </g>
        <rect x="86" y="121" width="593" height="16" rx="4" fill="${fill('bar')}" stroke="#35556f" stroke-width="2"/>
        <rect x="317" y="111" width="130" height="36" rx="9" fill="#a3bccc" stroke="${ink}" stroke-width="2"/>
        <rect x="330" y="120" width="104" height="18" rx="8" fill="#385566"/>
        <circle cx="404" cy="129" r="9" fill="#f6b76d" stroke="#984314" stroke-width="2.5"/>
        ${upDown(588,129,48,blue)}
        ${springMass(227,10,53)}${springMass(521,13,39)}
        ${stroke('M460 82L493 38H741','#708ba0',2.5)}
        ${text(837,42,'电动机')}
        ${stroke('M600 166L630 207H741','#708ba0',2.5)}
        ${text(854,208,'周期性驱动',blue)}
        ${stroke('M608 441H741','#708ba0',2.5)}
        ${text(854,440,'钩码上下振动')}
        ${text(854,495,'稳定后与驱动力同频',teal,28)}`;
    });
  };

  scenes.resonance = function(host) {
    mount(host,'resonance','同一横梁悬挂七个摆。D 是较重的主动摆。A、G 和 D 摆长相同，在其余六个摆中振幅最大。', fill => {
      function pendulum(letter, i, len, swing) {
        const x = 510+(i-3)*121, y = 96, driver = letter==='D', match = 'AG'.includes(letter);
        const c = driver ? orange : match ? teal : ink;
        const r = driver ? 24 : 16;
        // Swing limits and display arc share the suspension point and the same angle.
        const theta = Math.asin(swing/len), radius = len + r + 13;
        const dx = radius*Math.sin(theta), dy = radius*Math.cos(theta);
        const limit = Math.sqrt(len*len-swing*swing);
        const ghosts = [-1,1].map(s=>
          `<path d="M0 0L${s*swing} ${limit}" stroke="${c}" stroke-width="2.3" stroke-dasharray="7 6" opacity=".42"/>
           <circle cx="${s*swing}" cy="${limit}" r="${r}" fill="${c}" fill-opacity=".13" stroke="${c}" stroke-opacity=".48" stroke-width="1.7"/>`
        ).join('');
        return `<g transform="translate(${x} ${y})">
          ${ghosts}${stroke(`M0 0V${len}`,c,driver?4:3)}
          <path d="M-11 -19V-8Q-11 1 0 1T11 -8V-19" fill="${fill('post')}" stroke="#49667c" stroke-width="1.6"/>
          <circle cy="-7" r="4" fill="${ink}"/>
          <circle cy="${len}" r="${r}" fill="${fill(driver?'driver':match?'match':'plain')}" stroke="${c}" stroke-width="1.4"/>
          ${stroke(`M${-dx} ${dy}A${radius} ${radius} 0 0 0 ${dx} ${dy}`,c,driver||match?5.5:3.5)}
          ${text(0, len+68, driver?'主动摆 D':letter,c,driver?30:34)}
        </g>`;
      }
      function post(x) {
        return `<g transform="translate(${x} 0)">
          <rect x="-10" y="40" width="20" height="562" rx="4" fill="${fill('post')}" stroke="#486479" stroke-width="2"/>
          <rect x="-15" y="35" width="30" height="17" rx="5" fill="#49687e"/>
          <rect x="-19" y="582" width="38" height="21" rx="4" fill="${fill('post')}" stroke="#49677e"/>
        </g>`;
      }
      return `${post(46)}${post(974)}
        <rect x="25" y="600" width="970" height="19" rx="5" fill="${fill('bar')}" stroke="#566e7e" stroke-width="1.7"/>
        <rect x="41" y="59" width="938" height="21" rx="5" fill="${fill('bar')}" stroke="#3b5669" stroke-width="2"/>
        ${[46,974].map(x=>`<circle cx="${x}" cy="69" r="5" fill="#375368"/>`).join('')}
        ${stroke('M79 387H941',teal,2.3,'stroke-dasharray="9 8" opacity=".5"')}
        ${[291,346,395,291,150,192,291].map((l,i)=>pendulum('ABCDEFG'[i],i,l,[53,28,14,61,12,24,53][i])).join('')}`;
    });
  };
})();
