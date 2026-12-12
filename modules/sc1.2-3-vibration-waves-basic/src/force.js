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
