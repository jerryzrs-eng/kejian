/* 第 3、4 节：感生电场、涡流、电磁阻尼与驱动、互感与自感。电场与电流为红，磁场为蓝。 */
Courseware.sc22 = Courseware.sc22 || {};
Courseware.sc22.labsApply = function (api, D, C) {
  'use strict';
  var n1 = api.n1, tx = api.tx, it = api.it, ah = api.ah, f2 = api.f2, f1 = api.f1;
  var W = D.sgnWord;
  function f3(v) { return v.toFixed(3); }
  function hide(L, v) { return L.tags ? v : '?'; }
  function track(L, dt, k) {
    var s = L.st; if (s.px == null) s.px = L.x;
    var raw = dt > 0 ? (L.x - s.px) / dt : 0; s.px = L.x;
    s.v = D.follow(s.v || 0, raw, dt, k || 10); if (Math.abs(s.v) < 0.002) s.v = 0; return s.v;
  }
  function refresh(L, sig) { if (sig !== L.st.sig) { L.st.sig = sig; C.update(L, 'drag'); } }
  function circArrows(cx, cy, r, cw, n, cls, size, off) {
    var s = '', k; for (k = 0; k < n; k++) { var ph = (off || 0) + k * 2 * Math.PI / n, px = cx + r * Math.cos(ph), py = cy + r * Math.sin(ph);
      var deg = Math.atan2(Math.cos(ph), -Math.sin(ph)) * 180 / Math.PI + (cw ? 0 : 180); s += ah(px, py, deg, size || 13, cls); }
    return s;
  }
  var LABS = {};

  /* ---------- 感生电场 ---------- */
  LABS.efield = { h: 540, x: { min: 0.1, max: 1, step: 0.01, def: 0.3, dec: 2, name: '<i>B</i>', unit: 'T' },
    rows: [{ k: 'b', name: '磁场（垂直纸面向外）', cls: 'term' }, { k: 'e', name: '感生电场的方向', cls: 'acc' }],
    calc: function (L) { var v = L.st.v || 0; return { b: W(v, 0.01, '增强', '减弱', '不变'), e: W(v, 0.01, '顺时针', '逆时针', '无') }; },
    tick: function (L, dt) { var v = track(L, dt, 8); refresh(L, [L.x.toFixed(2), Math.sign(Math.round(v * 60))].join()); },
    svg: function (L) {
      var v = L.st.v || 0, cx = 330, cy = 270, R = 180, g = '', on = Math.abs(v) > 0.01, rs = [70, 135, 230], x, y;
      g += '<circle class="gy dash" cx="' + cx + '" cy="' + cy + '" r="' + R + '"/>';
      for (y = cy - R; y <= cy + R; y += 45) for (x = cx - R; x <= cx + R; x += 45) { var d = Math.hypot(x - cx, y - cy); if (d > R - 12 || rs.some(function (r) { return Math.abs(d - r) < 14; })) continue; g += '<circle class="dm" cx="' + x + '" cy="' + y + '" r="' + n1(2 + 7 * L.x) + '"/>'; }
      g += D.lbl(cx + R - 10, cy - R + 6, 'B', '', 'tB', 40, 'start');
      if (on) {
        var op = Math.min(1, 0.35 + Math.abs(v) * 2);
        rs.forEach(function (r, i) { g += '<g opacity="' + n1(op * (i === 2 ? 0.75 : 1)) + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="var(--inc)" stroke-width="' + (i === 2 ? 2.5 : 3.5) + '"/>' + circArrows(cx, cy, r, v > 0, 4, 'cf', 13, i % 2 ? Math.PI / 4 : 0) + '</g>'; });
        g += tx(cx + 168, cy + 196, it('E'), 'tE', 40);
      }
      g += D.arr(720, 380, 720, 380 - 220 * L.x, 'fl', 'fa', 15) + '<path class="gy" d="M690 380H750"/>' + D.lbl(760, 380 - 110 * L.x + 12, 'B', '', 'tB', 36, 'start');
      return g;
    } };

  /* ---------- 电子感应加速器 ---------- */
  LABS.betatron = { h: 540, tabs: [['top', '俯视图'], ['side', '侧视图']], btns: [{ k: 'up', label: '磁场增强', act: 1 }, { k: 'dn', label: '磁场减弱', act: 1 }], tag: '揭晓',
    rows: [{ k: 'b', name: '磁场（由下向上）', cls: 'term' }, { k: 'e', name: '感生电场（俯视）', cls: 'acc' }, { k: 'm', name: '电子', cls: 'acc' }],
    init: function (L) { L.st.B = 0.5; L.st.w = 1.6; L.st.th = 0; L.st.mode = ''; },
    act: function (L, k) { L.st.mode = L.st.mode === k ? '' : k; api.$$('.bX', L.root).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-k') === L.st.mode); }); C.update(L, 'btn'); },
    calc: function (L) { var m = L.st.mode; return { b: m === 'up' ? '增强' : m === 'dn' ? '减弱' : '不变', e: hide(L, m === 'up' ? '顺时针' : m === 'dn' ? '逆时针' : '无'), m: hide(L, m === 'up' ? '加速' : m === 'dn' ? '减速' : '速率不变') }; },
    tick: function (L, dt) {
      var s = L.st, m = s.mode;
      if (m === 'up') { s.B += dt * 0.15; s.w += dt * 0.9; if (s.B >= 1) { s.B = 1; s.mode = ''; } }
      if (m === 'dn') { s.B -= dt * 0.15; s.w = Math.max(0.5, s.w - dt * 0.9); if (s.B <= 0.15) { s.B = 0.15; s.mode = ''; } }
      if (m && !s.mode) api.$$('.bX', L.root).forEach(function (b) { b.classList.remove('on'); });
      s.th -= s.w * dt; C.update(L, 'drag');
    },
    svg: function (L) {
      var s = L.st, g = '', m = s.mode;
      if (L.tab === 'side') {
        g += '<rect class="mS" x="150" y="40" width="460" height="80" rx="8"/>' + tx(380, 94, 'S', 'tS bd', 44) + '<rect class="mN" x="150" y="420" width="460" height="80" rx="8"/>' + tx(380, 474, 'N', 'tN bd', 44);
        [200, 260, 320, 440, 500, 560].forEach(function (x) { g += '<path class="fl" d="M' + x + ' 410V132"/>' + ah(x, 200, -90, 11, 'fa'); });
        g += D.lbl(660, 280, 'B', '', 'tB', 42, 'start');
        [[230, true], [530, false]].forEach(function (q) { g += '<rect class="metal" x="' + (q[0] - 46) + '" y="244" width="92" height="52" rx="16"/>' +
          (q[1] ? '<circle class="ink" cx="' + q[0] + '" cy="270" r="7"/><circle cx="' + q[0] + '" cy="270" r="16" fill="none" stroke="var(--ink)" stroke-width="3"/>' : '<circle cx="' + q[0] + '" cy="270" r="16" fill="none" stroke="var(--ink)" stroke-width="3"/><path class="inks" style="stroke-width:3" d="' + D.xmark(q[0], 270, 8) + '"/>'); });
        g += tx(380, 360, '真空室', 'tg cj', 32);
        return g;
      }
      var cx = 360, cy = 270, R = 170, x, y;
      for (y = 60; y <= 480; y += 52) for (x = 140; x <= 580; x += 52) { var d = Math.hypot(x - cx, y - cy); if (d > 230 || Math.abs(d - R) < 34) continue; g += '<circle class="dm" cx="' + x + '" cy="' + y + '" r="' + n1(2 + 6 * s.B) + '"/>'; }
      g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="var(--card)" stroke-width="44"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 22) + '" fill="none" stroke="var(--ink2)" stroke-width="2.5"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (R - 22) + '" fill="none" stroke="var(--ink2)" stroke-width="2.5"/>';
      if (m) g += '<g class="tgo">' + circArrows(cx, cy, R, m === 'up', 6, 'cf', 13, Math.PI / 6) + '</g>';
      var ex = cx + R * Math.cos(s.th), ey = cy + R * Math.sin(s.th), tdx = Math.sin(s.th), tdy = -Math.cos(s.th);
      g += D.arr(ex, ey, ex + tdx * (50 + 18 * s.w), ey + tdy * (50 + 18 * s.w), 'inks', 'ink', 13);
      if (m) { var bx = cx + (R + 40) * Math.cos(s.th), by = cy + (R + 40) * Math.sin(s.th), sg = m === 'up' ? 1 : -1;
        g += '<g class="tgo">' + D.arr(bx, by, bx + sg * tdx * 70, by + sg * tdy * 70, 'acs', 'acf', 14) + '</g>'; }
      g += '<circle cx="' + n1(ex) + '" cy="' + n1(ey) + '" r="13" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>' + tx(ex, ey + 8, '−', 'tx bd', 26);
      g += D.lbl(700, 120, 'B', '', 'tB', 40, 'start') + '<circle class="dm" cx="680" cy="106" r="7"/>' + tx(700, 170, '由下向上', 'tg cj', 30, 'start');
      if (m) g += '<g class="tgo">' + tx(cx, cy + 14, it('E'), 'tE', 40) + '</g>';
      return g;
    } };

  /* ---------- 涡流 ---------- */
  LABS.eddy = { h: 520, tabs: [['bulk', '整块铁芯'], ['lam', '硅钢片']],
    rows: [{ k: 'P', name: '相对发热功率', cls: 'acc', f: f2 }, { k: 'T', name: '温度升高 / ℃', cls: 'term', f: f1 }],
    calc: function (L) { return { P: L.tab === 'lam' ? 1 / 36 : 1, T: L.st.T || 0 }; },
    tick: function (L, dt) {
      var s = L.st; if (s.tab !== L.tab) { s.tab = L.tab; s.T = 0; }
      s.ph = (s.ph || 0) + dt * Math.PI * 1.2; s.T = Math.min(80, (s.T || 0) + dt * (L.tab === 'lam' ? 1 / 36 : 1) * 6);
      C.update(L, 'drag');
    },
    svg: function (L) {
      var s = L.st, ph = s.ph || 0, Bv = Math.sin(ph), dB = Math.cos(ph), g = '', lam = L.tab === 'lam', x0 = 110, y0 = 70, w = 420, h = 360, k;
      g += '<rect class="metal" x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="6"/>';
      var cw = dB < 0, op = Math.abs(dB);
      if (!lam) {
        [[60, 48], [120, 100], [180, 152]].forEach(function (q) { var x = x0 + w / 2 - q[0] * 1.05, y = y0 + h / 2 - q[1] * 1.05, ww = q[0] * 2.1, hh = q[1] * 2.1;
          g += '<g opacity="' + n1(0.15 + 0.85 * op) + '"><rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(ww) + '" height="' + n1(hh) + '" rx="' + n1(Math.min(ww, hh) * 0.3) + '" fill="none" stroke="var(--inc)" stroke-width="4"/>' +
            ah(x + ww / 2, y, cw ? 0 : 180, 13, 'cf') + ah(x + ww / 2, y + hh, cw ? 180 : 0, 13, 'cf') + '</g>'; });
      } else {
        var n = 6, sw = w / n;
        for (k = 0; k < n; k++) { var sx = x0 + k * sw; if (k) g += '<path class="gy" style="stroke-width:5;stroke:var(--paper)" d="M' + n1(sx) + ' ' + y0 + 'V' + (y0 + h) + '"/>';
          var lx = sx + sw / 2 - 18, ly = y0 + 40;
          g += '<g opacity="' + n1(0.12 + 0.4 * op) + '"><rect x="' + n1(lx) + '" y="' + ly + '" width="36" height="' + (h - 80) + '" rx="18" fill="none" stroke="var(--inc)" stroke-width="3"/>' + ah(lx + 18, ly, cw ? 0 : 180, 9, 'cf') + '</g>'; }
      }
      var bs = Math.abs(Bv), bc = 640, by = 150;
      g += '<circle cx="' + bc + '" cy="' + by + '" r="34" fill="none" stroke="var(--dec)" stroke-width="3" opacity="' + n1(0.25 + 0.75 * bs) + '"/>' +
        (Bv > 0 ? '<circle class="dm" cx="' + bc + '" cy="' + by + '" r="' + n1(3 + 7 * bs) + '"/>' : '<path class="xm" d="' + D.xmark(bc, by, 4 + 12 * bs) + '"/>') + D.lbl(bc, by + 84, 'B', '', 'tB', 38);
      var T = s.T || 0, th = 300 * T / 80;
      g += '<rect class="gf" style="fill:var(--paper)" x="800" y="70" width="40" height="340" rx="20"/><circle class="acf" cx="820" cy="430" r="34"/><rect class="acf" x="808" y="' + n1(400 - th) + '" width="24" height="' + n1(th + 20) + '" rx="10"/>';
      return g;
    } };

  /* ---------- 电磁阻尼：线圈落入磁场 ---------- */
  var FALL = {};
  function fallSim(B) {
    var key = B.toFixed(2); if (FALL[key]) return FALL[key];
    var m = 0.01, lh = 0.2, lv = 0.1, R = 0.05, g = 9.8, H = 0.2, dt = 0.0005, y = 0, v = 0, t, out = [];
    for (t = 0; t <= 0.6 + 1e-9; t += dt) {
      var inside = y > H && y - lv < H, I = inside ? B * lh * v / R : 0, F = B * I * lh;
      if (Math.round(t / dt) % 10 === 0) out.push({ y: y, v: v, I: I, F: F });
      v += (g - F / m) * dt; y += v * dt;
    }
    return (FALL[key] = out);
  }
  function fallAt(L) { var a = fallSim(L.p.B), i = D.clamp(L.x / 0.005, 0, a.length - 1.001), j = Math.floor(i), r = i - j, p = a[j], q = a[j + 1]; return { y: p.y + (q.y - p.y) * r, v: p.v + (q.v - p.v) * r, I: p.I + (q.I - p.I) * r, F: p.F + (q.F - p.F) * r }; }
  LABS.fall = { h: 500, x: { min: 0, max: 0.6, step: 0.005, def: 0, dec: 3, name: '<i>t</i>', unit: 's', time: true, rate: 0.25 }, p: { B: 0.4 },
    defs: [['B', '<i>B</i>', 'T', 0, 1, 0.1]], tag: '揭晓', graph: ['v', 'F', 'I'],
    rows: [{ k: 'v', name: '速度 <i>v</i> / (m/s)', cls: 'term', f: f2 }, { k: 'I', name: '感应电流 <i>I</i> / A', cls: 'term', f: f2 }, { k: 'F', name: '安培力 <i>F</i> / N', cls: 'acc', f: f3 }],
    yl: { v: it('v') + ' / (m/s)', I: it('I') + ' / A', F: it('F') + ' / N' }, xl: it('t') + ' / s',
    calc: function (L) { var s = fallAt(L); return { v: s.v, I: s.I, F: s.F }; },
    svg: function (L) {
      var s = fallAt(L), yb = 120 + s.y * 800, yt = yb - 80, x0 = 400, x1 = 560, Ht = 280, g = '';
      g += '<rect class="dec" x="80" y="' + Ht + '" width="800" height="' + (500 - Ht) + '" style="fill:var(--dec-bg);opacity:.5"/><path class="gy dash" d="M80 ' + Ht + 'H880"/>';
      g += D.field(110, Ht + 32, 860, 490, 50, false, 8, function (x, y) { return x > x0 - 26 && x < x1 + 26 && y > yt - 26 && y < yb + 26; });
      g += D.lbl(860, Ht - 16, 'B', '', 'tB', 38, 'end');
      g += '<rect x="' + x0 + '" y="' + n1(yt) + '" width="160" height="80" fill="none" stroke="var(--wire)" stroke-width="5"/>';
      g += D.arr(x1 + 40, yt + 10, x1 + 40, yt + 10 + Math.max(24, s.v * 40), 'inks', 'ink', 14) + tx(x1 + 70, yt + 40, it('v'), 'tx', 34, 'start');
      if (s.I > 0.01) {
        g += ah((x0 + x1) / 2, yb, 0, 14, 'cf') + ah(x1, (yt + yb) / 2, -90, 14, 'cf') + ah((x0 + x1) / 2, yt, 180, 14, 'cf') + ah(x0, (yt + yb) / 2, 90, 14, 'cf');
        var fl = Math.min(140, s.F * 900);
        if (fl > 8) g += '<g class="tgo">' + D.arr((x0 + x1) / 2 - 50, yb - 4, (x0 + x1) / 2 - 50, yb - 4 - fl, 'acs', 'acf', 15) + D.lbl((x0 + x1) / 2 - 62, yb - fl + 4, 'F', '安', 'tA', 32, 'end') + '</g>';
      }
      return g;
    } };

  /* ---------- 电磁驱动 ---------- */
  var WM = 0.5, TAU = 1.2, KF = 0.8;
  function wF(t) { return t <= 0 ? 0 : KF * WM * (1 - Math.exp(-t / TAU)); }
  function phF(t) { return t <= 0 ? 0 : 2 * Math.PI * KF * WM * (t - TAU * (1 - Math.exp(-t / TAU))); }
  LABS.drive = { h: 520, x: { min: 0, max: 10, step: 0.02, def: 0, dec: 1, name: '<i>t</i>', unit: 's', time: true, rate: 1 }, graph: ['wF', 'wM'],
    rows: [{ k: 'wM', name: '磁体转速 / (r/s)', cls: 'term', f: f2 }, { k: 'wF', name: '铝框转速 / (r/s)', cls: 'acc', f: f2 }],
    yl: { wM: '转速 / (r/s)', wF: '转速 / (r/s)' }, xl: it('t') + ' / s',
    calc: function (L) { return { wM: L.x > 0 ? WM : 0, wF: wF(L.x) }; },
    svg: function (L) {
      var t = L.x, pm = 2 * Math.PI * WM * t, pf = phF(t), cx = 400, cy = 270, R = 200, g = '';
      var c = Math.cos(pm), s = Math.sin(pm), nx = cx + R * c, ny = cy + R * s, sx = cx - R * c, sy = cy - R * s;
      g += D.arr(nx - 46 * c, ny - 46 * s, sx + 46 * c, sy + 46 * s, 'fl', 'fa', 14);
      var fc = Math.cos(pf), fs = Math.sin(pf);
      g += '<path d="M' + n1(cx - 140 * fc) + ' ' + n1(cy - 140 * fs) + 'L' + n1(cx + 140 * fc) + ' ' + n1(cy + 140 * fs) + '" stroke="var(--ink2)" stroke-width="14" stroke-linecap="round"/><circle class="ink" cx="' + cx + '" cy="' + cy + '" r="8"/>';
      function pole(px, py, cls, t2) { return '<g transform="translate(' + n1(px) + ' ' + n1(py) + ') rotate(' + n1(pm * 180 / Math.PI) + ')"><rect class="' + cls + '" x="-26" y="-48" width="52" height="96" rx="6"/></g>' + tx(px, py + 14, t2, 't' + t2 + ' bd', 36); }
      g += pole(nx, ny, 'mN', 'N') + pole(sx, sy, 'mS', 'S');
      g += '<path class="gy" d="M' + (cx + 268) + ' ' + cy + 'A268 268 0 0 1 ' + n1(cx + 268 * Math.cos(0.7)) + ' ' + n1(cy + 268 * Math.sin(0.7)) + '"/>' + head(cx + 268 * Math.cos(0.7), cy + 268 * Math.sin(0.7), 0.7 * 180 / Math.PI + 90, 13, 'ink');
      g += tx(840, 120, '俯视', 'tg cj', 30, 'end');
      return g;
    } };
  function head(x, y, deg, s, cls) { return D.head(x, y, deg, s, cls); }

  /* ---------- 互感 ---------- */
  function Mc(x) { return 0.12 + 0.88 * x / 100; }
  LABS.mutual = { h: 500, x: { min: 0, max: 100, step: 0.5, def: 0, dec: 0, name: '插入', unit: '%' }, graph: ['E'],
    rows: [{ k: 'E', name: 'B 中感应电动势的峰值 / V', cls: 'acc', f: f2 }], yl: { E: it('E') + '<tspan font-size="24" dy="8">m</tspan><tspan dy="-8"> / V</tspan>' }, xl: '插入 / %',
    calc: function (L) { return { E: 1.5 * Mc(L.x) }; },
    tick: function (L, dt) { L.st.ph = (L.st.ph || 0) + dt * Math.PI * 1.6; C.update(L, 'drag'); },
    svg: function (L) {
      var ph = L.st.ph || 0, g = '', bx0 = 460, bx1 = 860, by = 150, bh = 150, ax1 = 360 + L.x * 4, ax0 = ax1 - 280, ah2 = 80, k;
      function cyl(x0, x1, cy, hh, n, part) { var s = '', i, x, ry = hh / 2, rx = 12; for (i = 0; i < n; i++) { x = x0 + (x1 - x0) * (i + 0.5) / n; s += part === 'back' ? '<path class="coilb" d="M' + n1(x) + ' ' + n1(cy - ry) + 'A' + rx + ' ' + ry + ' 0 0 0 ' + n1(x) + ' ' + n1(cy + ry) + '"/>' : '<path class="coil" d="M' + n1(x) + ' ' + n1(cy - ry) + 'A' + rx + ' ' + ry + ' 0 0 1 ' + n1(x) + ' ' + n1(cy + ry) + '"/>'; } return s; }
      g += '<rect class="tube" style="fill-opacity:.4" x="' + bx0 + '" y="' + (by - bh / 2) + '" width="' + (bx1 - bx0) + '" height="' + bh + '"/>' + cyl(bx0, bx1, by, bh, 10, 'back');
      g += '<rect class="tube" x="' + n1(ax0) + '" y="' + (by - ah2 / 2) + '" width="280" height="' + ah2 + '"/>' + cyl(ax0, ax1, by, ah2, 7, 'back') + cyl(ax0, ax1, by, ah2, 7, 'front');
      g += cyl(bx0, bx1, by, bh, 10, 'front');
      g += tx(Math.max(ax0 + 40, Math.min(ax0 + 140, bx0 - 40)), by - ah2 / 2 - 16, 'A', 'tx bd', 36) + tx(bx1 - 30, by - bh / 2 - 16, 'B', 'tx bd', 36);
      g += '<path class="wr thin" d="M' + n1(ax0) + ' ' + (by - 20) + 'H' + n1(ax0 - 40) + 'M' + n1(ax0) + ' ' + (by + 20) + 'H' + n1(ax0 - 40) + 'M' + bx1 + ' ' + (by - 40) + 'H900M' + bx1 + ' ' + (by + 40) + 'H900"/>';
      var X0 = 80, X1 = 900, Y0 = 280, Y1 = 490, ymA = 330, ymB = 435, dA = '', dB = '', E = 1.5 * Mc(L.x);
      g += '<rect class="gf" style="fill:var(--paper)" x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '" rx="10"/>';
      g += '<path class="gy" d="M' + (X0 + 70) + ' ' + ymA + 'H' + (X1 - 20) + 'M' + (X0 + 70) + ' ' + ymB + 'H' + (X1 - 20) + '"/>';
      g += D.lbl(X0 + 40, ymA + 12, 'i', 'A', 'tI', 32) + D.lbl(X0 + 40, ymB + 12, 'e', 'B', 'tA', 32);
      for (k = 0; k <= 160; k++) { var u = k / 160, xx = X0 + 70 + (X1 - X0 - 90) * u, a = ph - u * 4 * Math.PI; dA += (dA ? 'L' : 'M') + n1(xx) + ' ' + n1(ymA - 36 * Math.sin(a)); dB += (dB ? 'L' : 'M') + n1(xx) + ' ' + n1(ymB + 34 * (E / 1.5) * Math.cos(a)); }
      g += '<path class="cs thin" d="' + dA + '"/><path class="acs thin" d="' + dB + '"/>';
      return g;
    } };

  /* ---------- 自感：开关闭合（图 2.4-1） ---------- */
  var SO = { E: 3, RA: 10, rL: 2, R: 2 };
  function onI(L, t) { var i0 = SO.E / (SO.R + SO.RA); if (t <= 0) return { i1: 0, i2: 0 }; return { i1: SO.E / (SO.rL + SO.RA) * (1 - Math.exp(-t * (SO.rL + SO.RA) / L.p.L)), i2: i0 }; }
  LABS.selfOn = { h: 470, x: { min: 0, max: 1.2, step: 0.005, def: 0, dec: 2, name: '<i>t</i>', unit: 's', time: true, rate: 0.35 }, p: { L: 2 },
    defs: [['L', '<i>L</i>', 'H', 0.5, 4, 0.5]], graph: ['i1', 'i2'],
    rows: [{ k: 'i1', name: 'A<sub>1</sub> 中电流 / A', cls: 'acc', f: f3 }, { k: 'i2', name: 'A<sub>2</sub> 中电流 / A', cls: 'term', f: f3 }],
    yl: { i1: it('i') + '<tspan font-size="22" dy="6">1</tspan><tspan dy="-6"> / A</tspan>', i2: it('i') + '<tspan font-size="22" dy="6">2</tspan><tspan dy="-6"> / A</tspan>' }, xl: it('t') + ' / s',
    calc: function (L) { return onI(L, L.x); },
    svg: function (L) {
      var c = onI(L, L.x), on = L.x > 0, g = '', im = SO.E / (SO.R + SO.RA);
      g += '<path class="wr" d="M160 110V380H250M310 380H420M480 380H570M670 380H760V110M160 110H240M380 110H526M594 110H760M160 240H270M370 240H526M594 240H760"/>';
      g += D.ind(240, 110, 380, 5) + D.res(320, 240, 100) + '<path class="gy" d="M290 280L352 206"/>' + ah(358, 199, -50, 12, 'ink');
      g += D.lamp(560, 110, 34, Math.pow(c.i1 / im, 2)) + D.lamp(560, 240, 34, Math.pow(c.i2 / im, 2));
      g += D.cell(280, 380) + D.sw(420, 380, 480, on) + D.res(620, 380, 100) + '<path class="gy" d="M590 420L652 346"/>' + ah(658, 339, -50, 12, 'ink');
      g += '<circle class="ink" cx="160" cy="240" r="6"/><circle class="ink" cx="760" cy="240" r="6"/>';
      g += tx(310, 76, it('L'), 'tx', 36) + tx(560, 58, 'A<tspan font-size="24" dy="8">1</tspan>', 'tx', 34) + tx(560, 304, 'A<tspan font-size="24" dy="8">2</tspan>', 'tx', 34) + tx(320, 300, it('R'), 'tx', 34);
      g += tx(280, 440, it('E'), 'tx', 34) + tx(450, 440, 'S', 'tx', 34) + tx(620, 446, it('R') + '<tspan font-size="24" dy="8">1</tspan>', 'tx', 34);
      return g;
    } };

  /* ---------- 自感：开关断开（图 2.4-3） ---------- */
  var SF = { E: 6, r: 1, RA: 20, L: 4 };
  function offI(L, t) {
    var RL = L.p.RL, Rp = SF.RA * RL / (SF.RA + RL), It = SF.E / (SF.r + Rp), U = SF.E - It * SF.r, IA = U / SF.RA, IL = U / RL;
    if (t < 0) return { iA: IA, iL: IL, IA: IA };
    var i = IL * Math.exp(-t * (SF.RA + RL) / SF.L); return { iA: -i, iL: i, IA: IA };
  }
  LABS.selfOff = { h: 470, x: { min: -0.2, max: 1, step: 0.005, def: -0.2, dec: 2, name: '<i>t</i>', unit: 's', time: true, rate: 0.3 }, p: { RL: 2 },
    defs: [['RL', '<i>R</i><sub><i>L</i></sub>', 'Ω', 2, 42, 4]], graph: ['iA', 'iL'],
    rows: [{ k: 'iA', name: '灯泡中电流 / A', cls: 'acc', f: f2 }, { k: 'iL', name: '线圈中电流 / A', cls: 'term', f: f2 }],
    yl: { iA: it('i') + '<tspan font-size="22" dy="6">A</tspan><tspan dy="-6"> / A</tspan>', iL: it('i') + '<tspan font-size="22" dy="6">L</tspan><tspan dy="-6"> / A</tspan>' }, xl: it('t') + ' / s',
    calc: function (L) { var c = offI(L, L.x); return { iA: c.iA, iL: c.iL }; },
    svg: function (L) {
      var c = offI(L, L.x), closed = L.x < 0, g = '', b = D.clamp(0.45 * Math.pow(c.iA / c.IA, 2), 0, 1);
      g += '<path class="wr" d="M260 110H426M494 110H660M260 230H370M550 230H660M260 110V380H290M330 380H530M590 380H760V230H660V110"/>';
      g += D.ind(370, 230, 550, 6) + D.lamp(460, 110, 34, b) + D.cell(310, 380) + D.sw(530, 380, 590, closed);
      g += '<circle class="ink" cx="260" cy="230" r="6"/><circle class="ink" cx="660" cy="230" r="6"/>';
      g += tx(460, 58, 'A', 'tx', 34) + tx(460, 196, it('L'), 'tx', 36) + tx(310, 440, it('E'), 'tx', 34) + tx(560, 440, 'S', 'tx', 34);
      if (Math.abs(c.iA) > 0.01) g += ah(c.iA > 0 ? 580 : 340, 110, c.iA > 0 ? 0 : 180, 15, 'cf');
      if (c.iL > 0.01) g += ah(600, 230, 0, 15, 'cf');
      return g;
    } };

  /* ---------- 自感系数 ---------- */
  var SL = { E: 2, R: 4 };
  function lOf(L) { return L.st.core ? 2 : 0.5; }
  LABS.selfL = { h: 440, x: { min: 0, max: 1, step: 0.005, def: 0, dec: 2, name: '<i>t</i>', unit: 's', time: true, rate: 0.3 }, btns: [{ k: 'core', label: '插入铁芯', on: '取出铁芯' }], graph: ['i', 'E', 'r'],
    rows: [{ k: 'i', name: '电流 <i>I</i> / A', cls: 'term', f: f3 }, { k: 'r', name: '<span class="fr"><span>Δ<i>I</i></span><span>Δ<i>t</i></span></span> / (A/s)', cls: 'term', f: f2 }, { k: 'E', name: '自感电动势 / V', cls: 'acc', f: f2 }],
    yl: { i: it('I') + ' / A', r: 'Δ' + it('I') + '/Δ' + it('t') + ' / (A/s)', E: it('E') + ' / V' }, xl: it('t') + ' / s',
    calc: function (L) { var Lh = lOf(L), t = L.x; if (t <= 0) return { i: 0, r: 0, E: 0 }; var e = Math.exp(-SL.R * t / Lh); return { i: SL.E / SL.R * (1 - e), r: SL.E / Lh * e, E: SL.E * e }; },
    svg: function (L) {
      var on = L.x > 0, g = '', core = L.st.core;
      g += '<path class="wr" d="M150 120H360M480 120H560M820 220V360H520M460 360H310M250 360H150V120"/>' + D.res(420, 120, 120) + tx(420, 84, it('R'), 'tx', 34);
      g += D.cell(280, 360) + D.sw(460, 360, 520, on) + tx(280, 420, it('E'), 'tx', 34) + tx(490, 420, 'S', 'tx', 34);
      if (core) g += '<rect class="gfn" x="600" y="196" width="200" height="48" rx="6" style="fill:var(--ink2);opacity:.45"/>';
      var i; for (i = 0; i < 8; i++) { var x = 620 + i * 22; g += '<path class="coil" d="M' + x + ' 180A11 40 0 0 1 ' + x + ' 260"/>'; }
      g += '<path class="wr" d="M560 120V220H600M802 220H820"/>' + tx(700, 310, it('L'), 'tx', 36);
      return g;
    } };

  /* ---------- 练习：两只灯泡（图 2.4-9） ---------- */
  var TL = { E: 6, r: 1, RA: 10, RB: 10, L: 2 };
  LABS.lamps2 = { h: 460, btns: [{ k: 'sw', label: '闭合开关', on: '断开开关' }],
    rows: [{ k: 'iA', name: 'A 中电流 / A', cls: 'term', f: f2 }, { k: 'iB', name: 'B 中电流 / A', cls: 'acc', f: f2 }],
    calc: function (L) { var s = L.st; return { iA: s.iA || 0, iB: s.iB || 0 }; },
    tick: function (L, dt) {
      var s = L.st, h = dt * 0.35, k, iL = s.iL || 0;
      for (k = 0; k < 10; k++) { var d = h / 10;
        if (s.sw) { var U = (TL.E - (TL.r + TL.RA) * iL) * TL.RB / (TL.r + TL.RA + TL.RB); iL += U / TL.L * d; s.iB = U / TL.RB; s.iA = s.iB + iL; }
        else { iL += -TL.RB * iL / TL.L * d; s.iA = 0; s.iB = -iL; } }
      if (Math.abs(iL) < 1e-4) iL = 0; s.iL = iL;
      refresh(L, [s.iA.toFixed(3), s.iB.toFixed(3), !!s.sw].join());
    },
    svg: function (L) {
      var s = L.st, iref = TL.E / (TL.r + TL.RA), g = '';
      g += '<path class="wr" d="M220 170V100H310M450 100H540V170M220 170V250H346M414 250H540V170M540 170H646M714 170H820V380H660M600 380H400M340 380H120V170H220"/>';
      g += D.ind(310, 100, 450, 5) + D.lamp(380, 250, 34, Math.pow((s.iB || 0) / iref, 2)) + D.lamp(680, 170, 34, Math.pow((s.iA || 0) / iref, 2));
      g += D.cell(370, 380) + D.sw(600, 380, 660, !!s.sw);
      g += '<circle class="ink" cx="220" cy="170" r="6"/><circle class="ink" cx="540" cy="170" r="6"/>';
      g += tx(380, 66, it('L'), 'tx', 36) + tx(380, 316, 'B', 'tx', 34) + tx(680, 118, 'A', 'tx', 34) + tx(630, 440, 'S', 'tx', 34);
      if (Math.abs(s.iB || 0) > 0.01) g += ah(s.iB > 0 ? 480 : 280, 250, s.iB > 0 ? 0 : 180, 14, 'cf');
      return g;
    } };

  return LABS;
};
