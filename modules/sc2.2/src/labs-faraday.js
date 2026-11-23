/* 第 2 节 法拉第电磁感应定律：各页实验。电动势、ΔΦ/Δt 等本页关键量用重点色。 */
Courseware.sc22 = Courseware.sc22 || {};
Courseware.sc22.labsFaraday = function (api, D, C) {
  'use strict';
  var n1 = api.n1, tx = api.tx, it = api.it, ah = api.ah, f2 = api.f2;
  var W = D.sgnWord;
  function f3(v) { return v.toFixed(3); }
  function hide(L, v) { return L.tags ? v : '?'; }
  function track(L, dt, k) {
    var s = L.st; if (s.px == null) s.px = L.x;
    var raw = dt > 0 ? (L.x - s.px) / dt : 0; s.px = L.x;
    s.v = D.follow(s.v || 0, raw, dt, k || 10); if (Math.abs(s.v) < 0.03) s.v = 0; return s.v;
  }
  function refresh(L, sig) { if (sig !== L.st.sig) { L.st.sig = sig; C.update(L, 'drag'); } }
  var LABS = {};

  /* ---------- 做一做：强磁体穿过线圈 ---------- */
  var G = 9.8, A = 0.025;
  function dropV(L) { return Math.sqrt(2 * G * L.x / 100); }
  function dropU(L) { return 0.0012 * L.p.n * L.p.k * dropV(L); }
  function dPhi(u) { var q = u / A; return -3 * q / A * Math.pow(1 + q * q, -2.5); }
  function dropE(L, t) { var z = 0.5 * G * t * t, v = G * t, u = z - L.x / 100; return -dropU(L) * dPhi(u) * A / 0.8587 * v / dropV(L); }
  LABS.drop = { h: 500, x: { min: 20, max: 50, step: 1, def: 20, dec: 0, name: '<i>h</i>', unit: 'cm' }, p: { n: 200, k: 1 },
    defs: [['n', '<i>n</i>', '匝', 100, 400, 100], ['k', '磁性', '倍', 0.5, 2, 0.5]], btns: [{ k: 'go', label: '下落', act: 1 }], graph: ['U', 'v'],
    rows: [{ k: 'v', name: '到达线圈时 <i>v</i> / (m/s)', cls: 'term', f: f2 }, { k: 'U', name: '电压最大值 <i>U</i><sub>m</sub> / V', cls: 'acc', f: f2 }],
    yl: { v: it('v') + ' / (m/s)', U: it('U') + '<tspan font-size="24" dy="8">m</tspan><tspan dy="-8"> / V</tspan>' }, xl: it('h') + ' / cm',
    calc: function (L) { return { v: dropV(L), U: dropU(L) }; },
    act: function (L) { L.st.t = 0; L.st.run = 1; L.st.done = 0; },
    tick: function (L, dt) {
      var s = L.st, key = [L.x, L.p.n, L.p.k].join();
      if (s.key2 !== key) { s.key2 = key; s.run = 0; s.t = 0; s.done = 0; C.update(L, 'drag'); return; }
      if (!s.run) return;
      s.t += dt * 0.22; var tc = Math.sqrt(2 * L.x / 100 / G);
      if (0.5 * G * s.t * s.t > 0.56) { s.run = 0; s.done = 1; }
      C.update(L, 'drag');
    },
    svg: function (L) {
      var s = L.st, g = '', yc = 60 + L.x * 8, tc = Math.sqrt(2 * L.x / 100 / G), t = s.run || s.done ? s.t : 0, z = 0.5 * G * t * t, my = 60 + z * 800;
      g += '<rect class="tube" style="fill-opacity:.35" x="290" y="40" width="70" height="460" rx="6"/>';
      var i; for (i = 0; i < 6; i++) { var yy = yc - 30 + i * 12; g += '<path class="coilb" d="M276 ' + yy + 'A49 9 0 0 1 374 ' + yy + '"/>'; }
      if (s.run || s.done) g += D.magV(325, Math.min(470, my - 28), 34, 56, true).replace(/font-size="38"/g, 'font-size="24"');
      else g += D.magV(325, 32, 34, 56, true).replace(/font-size="38"/g, 'font-size="24"');
      for (i = 0; i < 6; i++) { var y2 = yc - 30 + i * 12; g += '<path class="coil" d="M276 ' + y2 + 'A49 9 0 0 0 374 ' + y2 + '"/>'; }
      g += '<path class="wr thin" d="M374 ' + (yc - 30) + 'H470V120H520M374 ' + (yc + 30) + 'H490V140H520"/>';
      g += '<path class="gy" style="stroke-dasharray:6 6" d="M240 60H275M240 ' + yc + 'H275"/>' + D.arr(250, 64, 250, yc - 4, 'gy', 'ink', 10) + '<rect class="pf" x="206" y="' + n1((60 + yc) / 2 - 26) + '" width="44" height="48"/>' + tx(228, (60 + yc) / 2 + 12, it('h'), 'tx', 36);
      // 电压传感器屏幕
      var X0 = 530, X1 = 920, Y0 = 70, Y1 = 430, ym = (Y0 + Y1) / 2, T0 = tc - 0.05, T1 = tc + 0.05, Um = 3.4, d = '', k;
      g += '<rect class="gf" style="fill:var(--paper)" x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '" rx="10"/>';
      g += '<path class="gy" d="M' + (X0 + 16) + ' ' + ym + 'H' + (X1 - 16) + 'M' + (X0 + 30) + ' ' + (Y0 + 16) + 'V' + (Y1 - 16) + '"/>' + tx(X0 + 46, Y0 + 44, it('U'), 'tx', 30, 'start') + tx(X1 - 22, ym - 12, it('t'), 'tx', 30, 'end');
      if (s.run || s.done) {
        var tEnd = Math.min(T1, s.t);
        for (k = 0; k <= 160; k++) { var tt = T0 + (T1 - T0) * k / 160; if (tt > tEnd) break; d += (d ? 'L' : 'M') + n1(X0 + 30 + (X1 - X0 - 46) * k / 160) + ' ' + n1(ym - dropE(L, tt) / Um * (ym - Y0 - 20)); }
        if (d) g += '<path class="acs" style="stroke-width:4" d="' + d + '"/>';
        if (s.done || s.t > tc + 0.01) { var yU = ym - dropU(L) / Um * (ym - Y0 - 20); g += '<path class="acs dash" d="M' + (X0 + 30) + ' ' + n1(yU) + 'H' + (X1 - 16) + '"/>' + tx(X1 - 24, yU - 12, it('U') + '<tspan font-size="22" dy="6">m</tspan>', 'tA', 30, 'end'); }
      }
      return g;
    } };

  /* ---------- 感应电动势：电路不闭合 ---------- */
  LABS.emf = { h: 470, x: { min: 0, max: 50, step: 0.1, def: 8, name: '<i>x</i>', unit: 'cm' }, btns: [{ k: 'open', label: '断开开关', on: '闭合开关' }], tag: '揭晓',
    rows: [{ k: 'sw', name: '开关', cls: 'term' }, { k: 'i', name: '感应电流', cls: 'term' }, { k: 'e', name: '感应电动势', cls: 'acc' }],
    calc: function (L) { var v = Math.abs(L.st.v || 0) > 0.03; return { sw: L.st.open ? '断开' : '闭合', i: v && !L.st.open ? '有' : '无', e: v ? '有' : '无' }; },
    tick: function (L, dt) { track(L, dt, 8); refresh(L, [n1(L.x), Math.sign(Math.round((L.st.v || 0) * 30)), !!L.st.open].join()); },
    svg: function (L) {
      var s = L.st, X = 300 + L.x * 10, v = s.v || 0, mv = Math.abs(v) > 0.03, up = v > 0, cl = !s.open, g = '';
      g += D.field(220, 156, 880, 324, 56, false, 9, function (x, y) { return Math.abs(x - X) < 30 || (x > X && x < X + 130 && Math.abs(y - 240) < 34); });
      g += '<path class="wr" d="M150 110H900M150 370H900M150 110V130M150 190V226M150 334V370"/>';
      g += '<circle class="ink" cx="150" cy="130" r="6"/><circle class="ink" cx="150" cy="190" r="6"/><path class="wr" d="M150 190L' + (cl ? '150 130' : '182 140') + '"/>' + tx(118, 172, 'S', 'tx', 34);
      g += D.galv(150, 280, 52, mv && cl ? (up ? -0.6 : 0.6) : 0);
      g += '<path class="wr thick" style="stroke:var(--c3,#8d6748)" d="M' + n1(X) + ' 90V390"/>';
      if (v) g += D.arr(X + 22, 240, X + 112, 240, 'inks', 'ink', 15) + tx(X + 70, 222, it('v'), 'tx', 36);
      if (mv) {
        g += '<g class="tgo">' + tx(X + 34, up ? 150 : 352, '+', 'tA bd', 48) + tx(X + 34, up ? 352 : 150, '−', 'tA bd', 48) + '</g>';
        if (cl) g += ah(X, up ? 300 : 180, up ? -90 : 90, 15, 'cf') + ah((150 + X) / 2, 110, up ? 180 : 0, 15, 'cf') + ah((150 + X) / 2, 370, up ? 0 : 180, 15, 'cf');
      }
      return g;
    } };

  /* ---------- 法拉第电磁感应定律：Φ–t ---------- */
  function phiT(t) { return t < 2 ? 0.01 + 0.02 * t : t < 3.5 ? 0.05 : t < 4.5 ? 0.05 - 0.04 * (t - 3.5) : 0.01; }
  function rateT(t) { return t < 2 ? 0.02 : t < 3.5 ? 0 : t < 4.5 ? -0.04 : 0; }
  LABS.phit = { h: 400, x: { min: 0, max: 6, step: 0.01, def: 0, name: '<i>t</i>', unit: 's', time: true, rate: 0.8, dec: 2 }, p: { n: 1 },
    defs: [['n', '<i>n</i>', '匝', 1, 10, 1]], graph: ['E', 'Phi', 'rate'], cw: [120, 230],
    rows: [{ k: 'Phi', name: '磁通量 <i>Φ</i> / Wb', cls: 'term', f: f3 }, { k: 'rate', name: '<span class="fr"><span>Δ<i>Φ</i></span><span>Δ<i>t</i></span></span> / (Wb/s)', cls: 'term', f: f2 },
      { k: 'E', name: '感应电动势 <i>E</i> / V', cls: 'acc', f: f2 }],
    yl: { Phi: it('Φ') + ' / Wb', rate: 'Δ' + it('Φ') + '/Δ' + it('t') + ' / (Wb/s)', E: it('E') + ' / V' }, xl: it('t') + ' / s',
    calc: function (L) { var r = rateT(L.x); return { Phi: phiT(L.x), rate: r, E: L.p.n * Math.abs(r) }; },
    svg: function (L) {
      var t = L.x, B = phiT(t) / 0.1, g = '', r = 4 + 9 * B / 0.5;
      g += D.field(90, 60, 440, 340, 50, false, r, function (x, y) { return (Math.abs(x - 120) < 16 || Math.abs(x - 410) < 16) && y > 70 && y < 330 || (Math.abs(y - 80) < 16 || Math.abs(y - 320) < 16) && x > 104 && x < 426; });
      g += '<rect x="120" y="80" width="290" height="240" fill="none" stroke="var(--wire)" stroke-width="5"/>';
      if (L.p.n > 1) g += '<rect x="128" y="88" width="274" height="224" fill="none" stroke="var(--wire)" stroke-width="2.5"/>' + tx(265, 380, it('n') + ' = ' + L.p.n + ' 匝', 'tx cj', 34);
      // 右侧 Φ–t 小图与切线斜率
      var X0 = 520, X1 = 930, Y0 = 50, Y1 = 330, X = function (u) { return X0 + 40 + (X1 - X0 - 60) * u / 6; }, Y = function (p) { return Y1 - (Y1 - Y0 - 20) * p / 0.06; }, d = '', k;
      g += '<path class="gy" d="M' + (X0 + 40) + ' ' + Y1 + 'H' + X1 + 'M' + (X0 + 40) + ' ' + Y1 + 'V' + Y0 + '"/>' + tx(X0 + 56, Y0 + 20, it('Φ'), 'tB', 30, 'start') + tx(X1 - 4, Y1 + 40, it('t'), 'tx', 30, 'end');
      for (k = 0; k <= 120; k++) { var u = 6 * k / 120; d += (d ? 'L' : 'M') + n1(X(u)) + ' ' + n1(Y(phiT(u))); }
      g += '<path class="fl" d="' + d + '"/>';
      var t1 = Math.max(0, t - 0.35), t2 = Math.min(6, t + 0.35);
      g += '<path class="acs" d="M' + n1(X(t1)) + ' ' + n1(Y(phiT(t) + rateT(t) * (t1 - t))) + 'L' + n1(X(t2)) + ' ' + n1(Y(phiT(t) + rateT(t) * (t2 - t))) + '"/><circle class="acf" cx="' + n1(X(t)) + '" cy="' + n1(Y(phiT(t))) + '" r="9"/>';
      return g;
    } };

  /* ---------- 导线切割：E = Blv ---------- */
  function railTop() { return 90; }
  LABS.blv = { h: 440, x: { min: 0, max: 5, step: 0.1, def: 2, name: '<i>v</i>', unit: 'm/s' }, noSweep: true, p: { B: 0.5, l: 0.4 },
    defs: [['B', '<i>B</i>', 'T', 0.1, 1, 0.1], ['l', '<i>l</i>', 'm', 0.1, 0.5, 0.1]], tag: '揭晓规律', graph: ['E', 'dphi', 'lv'], cw: [200, 200],
    rows: [{ k: 'lv', name: '<span class="fr"><span>Δ<i>S</i></span><span>Δ<i>t</i></span></span> / (m<sup>2</sup>/s)', cls: 'term', rel: '<i>lv</i>', f: f2 },
      { k: 'dphi', name: '<span class="fr"><span>Δ<i>Φ</i></span><span>Δ<i>t</i></span></span> / (Wb/s)', cls: 'term', rel: '<i>Blv</i>', f: f2 },
      { k: 'E', name: '<i>E</i> / V', cls: 'acc', rel: '<i>Blv</i>', f: f2 }],
    yl: { lv: 'Δ' + it('S') + '/Δ' + it('t') + ' / (m²/s)', dphi: 'Δ' + it('Φ') + '/Δ' + it('t') + ' / (Wb/s)', E: it('E') + ' / V' }, xl: it('v') + ' / (m/s)',
    calc: function (L) { var lv = L.p.l * L.x; return { lv: lv, dphi: L.p.B * lv, E: L.p.B * lv }; },
    tick: function (L, dt) { var s = L.st; if (s.pos == null) s.pos = 300; if (L.x > 0) { s.pos += L.x * 40 * dt; if (s.pos + L.x * 40 > 860) s.pos = 300; C.update(L, 'drag'); } },
    svg: function (L) {
      var s = L.st, X = s.pos == null ? 300 : s.pos, w = L.x * 40, y0 = railTop(), y1 = y0 + L.p.l * 600, ym = (y0 + y1) / 2, g = '';
      g += D.field(200, y0 + 30, 900, y1 - 20, 50, false, 8, function (x, y) { return (x > X - 24 && x < X + w + 24) || (x < 226 && Math.abs(y - ym) < 50); });
      g += '<path class="wr" d="M150 ' + y0 + 'H920M150 ' + y1 + 'H920M150 ' + y0 + 'V' + n1(ym - 40) + 'M150 ' + n1(ym + 40) + 'V' + y1 + '"/>' + D.res(150, ym, 80, true);
      if (w > 1) g += '<rect class="acbn" x="' + n1(X) + '" y="' + y0 + '" width="' + n1(w) + '" height="' + n1(y1 - y0) + '"/><path class="gy dash" style="stroke-width:4" d="M' + n1(X + w) + ' ' + (y0 - 16) + 'V' + n1(y1 + 16) + '"/>';
      g += '<path class="wr thick" style="stroke:var(--c3,#8d6748)" d="M' + n1(X) + ' ' + (y0 - 16) + 'V' + n1(y1 + 16) + '"/>';
      g += tx(126, y0 - 8, it('C'), 'tx', 34) + tx(126, y1 + 36, it('D'), 'tx', 34) + tx(X, y0 - 26, it('N'), 'tx', 34) + tx(X, y1 + 54, it('M'), 'tx', 34);
      if (w > 30) g += tx(X + w + 24, y0 - 26, it('N') + '<tspan font-size="22" dy="6">1</tspan>', 'tx', 34) + tx(X + w + 24, y1 + 54, it('M') + '<tspan font-size="22" dy="6">1</tspan>', 'tx', 34);
      if (w > 56) g += '<rect class="pf" x="' + n1(X + w / 2 - 38) + '" y="' + n1(ym - 26) + '" width="76" height="48" opacity=".85"/>' + tx(X + w / 2, ym + 12, 'Δ' + it('S'), 'tA', 34);
      g += tx(X - 26, ym + 12, it('l'), 'tx', 36);
      if (L.x > 0) g += D.arr(X + 10, y1 + 42, X + 90, y1 + 42, 'inks', 'ink', 14) + tx(X + 110, y1 + 54, it('v'), 'tx', 34, 'start') +
        ah(X, ym - 50, -90, 14, 'cf') + ah(560, y0, 180, 14, 'cf').replace(/translate\(560/, 'translate(' + n1(Math.max(240, X / 2 + 75)));
      return g;
    } };

  /* ---------- v 与 B 成 θ 角 ---------- */
  LABS.angle = { h: 440, x: { min: 0, max: 90, step: 1, def: 30, dec: 0, name: '<i>θ</i>', unit: '°' }, p: { B: 0.5, l: 0.4, v: 2 }, tag: '揭晓规律', graph: ['E', 'v1', 'v2'], cw: [230, 170],
    rows: [{ k: 'v1', name: '<i>v</i><sub>1</sub> / (m/s)', cls: 'term', rel: '<i>v</i> sin <i>θ</i>', f: f2 }, { k: 'v2', name: '<i>v</i><sub>2</sub> / (m/s)', cls: 'term', rel: '<i>v</i> cos <i>θ</i>', f: f2 },
      { k: 'E', name: '<i>E</i> / V', cls: 'acc', rel: '<i>Blv</i> sin <i>θ</i>', f: f2 }],
    yl: { v1: it('v') + '<tspan font-size="22" dy="6">1</tspan><tspan dy="-6"> / (m/s)</tspan>', v2: it('v') + '<tspan font-size="22" dy="6">2</tspan><tspan dy="-6"> / (m/s)</tspan>', E: it('E') + ' / V' }, xl: it('θ') + ' / °',
    calc: function (L) { var a = L.x * Math.PI / 180, v1 = L.p.v * Math.sin(a), v2 = L.p.v * Math.cos(a); if (Math.abs(v2) < 1e-9) v2 = 0; return { v1: v1, v2: v2, E: L.p.B * L.p.l * v1 }; },
    svg: function (L) {
      var a = L.x * Math.PI / 180, cx = 380, cy = 270, R = 220, ex = cx + R * Math.cos(a), ey = cy - R * Math.sin(a), g = '', y;
      for (y = 70; y <= 390; y += 80) g += '<path class="fl thin" d="M60 ' + y + 'H860"/>' + ah(820, y, 0, 11, 'fa');
      g += tx(900, 84, it('B'), 'tB', 40);
      if (L.x > 2) g += '<path class="gy dash" d="M' + n1(ex) + ' ' + n1(ey) + 'H' + cx + '"/>';
      if (L.x < 88) g += '<path class="gy dash" d="M' + n1(ex) + ' ' + n1(ey) + 'V' + cy + '"/>';
      if (L.x > 1) g += D.arr(cx, cy, cx, ey, 'acs', 'acf', 15) + '<rect class="pf" x="' + (cx - 74) + '" y="' + n1((cy + ey) / 2 - 24) + '" width="58" height="46"/>' + tx(cx - 46, (cy + ey) / 2 + 12, it('v') + '<tspan font-size="24" dy="7">1</tspan>', 'tA', 36);
      if (L.x < 89) g += D.arr(cx, cy, ex, cy, 'gy', 'ink', 13, ' style="stroke-width:4"') + '<rect class="pf" x="' + n1((cx + ex) / 2 - 28) + '" y="' + (cy + 18) + '" width="58" height="46"/>' + tx((cx + ex) / 2, cy + 54, it('v') + '<tspan font-size="24" dy="7">2</tspan>', 'tg', 36);
      g += D.arr(cx, cy, ex, ey, 'inks', 'ink', 17) + '<rect class="pf" x="' + n1(ex + 8) + '" y="' + n1(ey - 44) + '" width="40" height="44"/>' + tx(ex + 26, ey - 12, it('v'), 'tx', 38);
      if (L.x >= 10) { var ra = 70; g += '<path class="gy" d="M' + (cx + ra) + ' ' + cy + 'A' + ra + ' ' + ra + ' 0 0 0 ' + n1(cx + ra * Math.cos(a)) + ' ' + n1(cy - ra * Math.sin(a)) + '"/>' + '<rect class="pf" x="' + n1(cx + 100 * Math.cos(a / 2) - 16) + '" y="' + n1(cy - 100 * Math.sin(a / 2) - 26) + '" width="34" height="42"/>' + tx(cx + 100 * Math.cos(a / 2), cy - 100 * Math.sin(a / 2) + 12, it('θ'), 'tx', 34); }
      g += '<circle cx="' + cx + '" cy="' + cy + '" r="17" fill="var(--c3,#8d6748)" stroke="var(--paper)" stroke-width="3"/>';
      return g;
    } };

  /* ---------- 导体棒中的自由电荷 ---------- */
  function sepQ(p) { return 1 - Math.exp(-p / 22); }
  LABS.charges = { h: 520, x: { min: 0, max: 100, step: 0.5, def: 0, dec: 0, name: '进程', unit: '%', time: true, rate: 25 }, p: { B: 0.5, l: 0.4, v: 2 },
    rows: [{ k: 'U', name: '<i>C</i>、<i>D</i> 间电势差 / V', cls: 'acc', f: f2 }, { k: 'r', name: '电场力与洛伦兹力之比', cls: 'term', f: f2 }, { k: 'm', name: '电荷沿棒定向移动', cls: 'term' }],
    calc: function (L) { var q = sepQ(L.x); if (L.x >= 99.5) q = 1; return { U: L.p.B * L.p.l * L.p.v * q, r: q, m: q > 0.995 ? '停止' : '有' }; },
    svg: function (L) {
      var q = sepQ(L.x), g = '', i; if (L.x >= 99.5) q = 1;
      g += D.field(160, 70, 860, 470, 70, false, 9, function (x, y) { return Math.abs(x - 420) < 50 || (x > 560 && x < 720 && Math.abs(y - 270) < 40); });
      g += '<rect class="metal" x="398" y="60" width="44" height="420" rx="10"/>' + tx(420, 46, it('C'), 'tx', 36) + tx(420, 516, it('D'), 'tx', 36);
      g += D.arr(480, 270, 690, 270, 'inks', 'ink', 17) + tx(590, 250, it('v'), 'tx', 38);
      for (i = 0; i < 7; i++) {
        var y0 = 90 + i * 58, yT = 82 + i * 16, y = y0 + (yT - y0) * q;
        if (i === 3) continue;
        g += '<circle class="ci" cx="420" cy="' + n1(y) + '" r="12" style="stroke-width:2.5"/>' + tx(420, y + 9, '+', 'tI bd', 24);
      }
      var nm = Math.round(q * 6);
      for (i = 0; i < nm; i++) { var yb = 464 - i * 16; g += '<circle class="pf" cx="420" cy="' + yb + '" r="12" style="stroke:var(--ink2);stroke-width:2.5"/>' + tx(420, yb + 8, '−', 'tx bd', 24); }
      // 代表电荷及其受力
      g += '<circle cx="420" cy="270" r="20" fill="var(--paper)" stroke="var(--inc)" stroke-width="4"/>' + tx(420, 282, '+', 'tI bd', 32);
      g += D.arr(330, 266, 330, 176, 'acs', 'acf', 16) + D.lbl(290, 214, 'F', '洛', 'tA', 34, 'end');
      if (q > 0.04) g += D.arr(330, 274, 330, 274 + 90 * q, 'cs', 'cf', 16) + D.lbl(290, 274 + 60 * q, 'F', '电', 'tI', 34, 'end');
      return g;
    } };

  /* ---------- 安培力阻碍导体运动 ---------- */
  LABS.oppose = { h: 440, x: { min: 0, max: 5, step: 0.1, def: 2, name: '<i>v</i>', unit: 'm/s' }, noSweep: true, p: { B: 0.5, l: 0.4, R: 1 },
    defs: [['B', '<i>B</i>', 'T', 0.1, 1, 0.1], ['l', '<i>l</i>', 'm', 0.1, 0.5, 0.1], ['R', '<i>R</i>', 'Ω', 0.5, 3, 0.5]], tag: '揭晓', graph: ['F', 'P', 'I', 'E'],
    rows: [{ k: 'E', name: '<i>E</i> / V', cls: 'term', f: f2 }, { k: 'I', name: '<i>I</i> / A', cls: 'term', f: f2 }, { k: 'F', name: '安培力 <i>F</i> / N', cls: 'acc', f: f3 }, { k: 'P', name: '推力的功率 / W', cls: 'term', f: f3 }],
    yl: { E: it('E') + ' / V', I: it('I') + ' / A', F: it('F') + ' / N', P: it('P') + ' / W' }, xl: it('v') + ' / (m/s)',
    calc: function (L) { var E = L.p.B * L.p.l * L.x, I = E / L.p.R, F = L.p.B * I * L.p.l; return { E: E, I: I, F: F, P: F * L.x }; },
    tick: LABS.blv.tick,
    svg: function (L) {
      var s = L.st, X = s.pos == null ? 300 : s.pos, y0 = 90, y1 = 330, ym = 210, g = '', sol = LABS.oppose.calc(L), fl = Math.min(180, sol.F * 900);
      g += D.field(220, 130, 900, 300, 56, false, 8, function (x, y) { return Math.abs(x - X) < 30 || (Math.abs(y - ym) < 40 && x > X - fl - 40 && x < X + fl + 40); });
      g += '<path class="wr" d="M150 ' + y0 + 'H920M150 ' + y1 + 'H920M150 ' + y0 + 'V170M150 250V' + y1 + '"/>' + D.res(150, ym, 80, true) + tx(110, ym + 12, it('R'), 'tx', 36);
      g += '<path class="wr thick" style="stroke:var(--c3,#8d6748)" d="M' + n1(X) + ' 74V346"/>';
      if (L.x > 0) {
        g += D.arr(X + 10, y1 + 52, X + 90, y1 + 52, 'inks', 'ink', 14) + tx(X + 110, y1 + 64, it('v'), 'tx', 34, 'start');
        g += ah(X, 140, -90, 14, 'cf') + ah(Math.max(230, X / 2 + 75), y0, 180, 14, 'cf') + ah(150, 290, 90, 14, 'cf') + ah(Math.max(230, X / 2 + 75), y1, 0, 14, 'cf');
        if (fl > 6) g += '<g class="tgo">' + D.arr(X - 8, ym, X - 8 - fl, ym, 'acs', 'acf', 16) + D.lbl(X - 8 - fl - 10, ym - 18, 'F', '安', 'tA', 34, 'end') +
          D.arr(X + 8, ym, X + 8 + fl, ym, 'inks', 'ink', 16) + D.lbl(X + 8 + fl + 10, ym - 18, 'F', '推', 'tx', 34, 'start') + '</g>';
      }
      return g;
    } };

  return LABS;
};
