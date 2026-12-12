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
