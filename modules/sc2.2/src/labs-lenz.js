/* 第 1 节 楞次定律：各页实验。语义色：电流红、原磁场 B0 蓝、感应电流的磁场 Bi 用本页重点色。 */
Courseware.sc22 = Courseware.sc22 || {};
Courseware.sc22.labsLenz = function (api, D, C) {
  'use strict';
  var n1 = api.n1, tx = api.tx, it = api.it, ah = api.ah;
  var W = D.sgnWord, B0T = it('B') + '<tspan font-size="26" dy="8">0</tspan>', BiT = it('B') + '<tspan font-size="26" dy="8">i</tspan>';
  var B0H = '<i>B</i><sub>0</sub>', BiH = '<i>B</i><sub>i</sub>';
  /* 由滑杆位置估算运动速度（平滑） */
  function track(L, dt, k) {
    var s = L.st; if (s.px == null) s.px = L.x;
    var raw = dt > 0 ? (L.x - s.px) / dt : 0; s.px = L.x;
    s.v = D.follow(s.v || 0, raw, dt, k || 10); if (Math.abs(s.v) < 0.03) s.v = 0; return s.v;
  }
  /* 仅当显示状态变化时重绘 */
  function refresh(L, sig) { if (sig !== L.st.sig) { L.st.sig = sig; C.update(L, 'drag'); } }
  function hide(L, v) { return L.tags ? v : '?'; }
  function vArrow(x, y1, y2, cls, fc, lab, labCls, side) {
    return D.arr(x, y1, x, y2, cls, fc, 15) + (lab ? tx(x + (side || -1) * 34, (y1 + y2) / 2 + 14, lab, labCls, 38) : '');
  }

  var LABS = {};

  /* ---------- 磁体插入、抽出线圈 ---------- */
  function phiP(x) { var u = (14 - x) / 4; return Math.pow(1 + u * u, -1.5); }
  function dphiP(x) { var u = (14 - x) / 4; return 0.75 * u * Math.pow(1 + u * u, -2.5); }
  function probeTick(L, dt) {
    var s = L.st, v = track(L, dt), sign = s.flip ? -1 : 1;
    s.rate = sign * dphiP(L.x) * v;                    // 竖直向下的磁通量的变化率
    s.a = D.follow(s.a || 0, D.clamp(s.rate * 2.6, -1, 1), dt, 9); if (Math.abs(s.a) < 0.004) s.a = 0;
    refresh(L, [n1(L.x), s.a.toFixed(3), !!s.flip, v ? 1 : 0].join());
  }
  function probeSvg(L, withB) {
    var s = L.st, cx = 360, top = 280, rx = 110, ry = 24, h = 200, bot = 250 + L.x * 14, nDown = !s.flip, on = Math.abs(s.a || 0) > 0.06;
    var dir = on ? (s.a > 0 ? 1 : -1) : 0, g = '<g transform="translate(0 -40)">';
    g += D.turnsV(cx, top, rx, ry, h, 5, 'back');
    g += D.tubeV(cx, top, rx, ry, h, 'rim') + D.magV(cx, bot - 200, 70, 200, nDown);
    g += D.tubeV(cx, top, rx, ry, h, 'body');
    g += (withB ? '<g class="tgo">' : '<g>') + D.turnsV(cx, top, rx, ry, h, 5, 'front', dir) + '</g>';
    if (withB) g += D.turnsV(cx, top, rx, ry, h, 5, 'front', 0).replace(/class="coil"/g, 'class="coil tgh"');
    g += '<path class="wr" d="M' + (cx + rx) + ' 300H760M' + (cx + rx) + ' 460H760"/>' + D.galv(760, 380, 80, s.a || 0);
    if (s.v) g += D.arr(cx + 74, bot - 150, cx + 74, bot - 150 + (s.v > 0 ? 70 : -70), 'inks', 'ink', 16);
    if (withB) {
      g += vArrow(150, nDown ? 320 : 440, nDown ? 440 : 320, 'fl', 'fa') + D.lbl(150, 300, 'B', '0', 'tB', 40);
      if (on) g += '<g class="tgo">' + vArrow(70, s.a > 0 ? 440 : 320, s.a > 0 ? 320 : 440, 'acs', 'acf') + D.lbl(70, 300, 'B', 'i', 'tA', 40) + '</g>';
    }
    return g + '</g>';
  }
  LABS.probe = { h: 500, x: { min: 0, max: 12, step: 0.1, def: 2, name: '<i>x</i>', unit: 'cm' }, btns: [{ k: 'flip', label: '翻转磁体' }],
    rows: [{ k: 'mv', name: '磁体', cls: 'term' }, { k: 'nd', name: '电流表指针', cls: 'term' }],
    calc: function (L) { return { mv: W(L.st.v || 0, 0.03, '插入', '抽出', '静止'), nd: W(L.st.a || 0, 0.06, '向右偏', '向左偏', '不偏') }; },
    svg: function (L) { return probeSvg(L, false); }, tick: probeTick };
  LABS.probeBi = { h: 500, x: LABS.probe.x, btns: LABS.probe.btns, tag: '揭晓',
    rows: [{ k: 'b0', name: B0H + ' 的方向', cls: 'term' }, { k: 'ph', name: '磁通量', cls: 'term' }, { k: 'bi', name: BiH + ' 的方向', cls: 'acc' }, { k: 'i', name: '感应电流（俯视）', cls: 'term' }],
    calc: function (L) {
      var a = L.st.a || 0;
      return { b0: L.st.flip ? '向上' : '向下', ph: W(L.st.v || 0, 0.03, '增大', '减小', '不变'),
        bi: hide(L, W(a, 0.06, '向上', '向下', '—')), i: hide(L, W(a, 0.06, '逆时针', '顺时针', '无')) };
    },
    svg: function (L) { return probeSvg(L, true); }, tick: probeTick };

  /* ---------- 四种情况：甲乙丙丁 ---------- */
  var CASES = { a: { nDown: true, down: true, dir: 1 }, b: { nDown: false, down: true, dir: -1 }, c: { nDown: true, down: false, dir: -1 }, d: { nDown: false, down: false, dir: 1 } };
  function caseSvg(L, withB) {
    var c = CASES[L.tab], cx = 380, top = 250, rx = 110, ry = 24, h = 200, g = '';
    g += D.turnsV(cx, top, rx, ry, h, 5, 'back') + D.tubeV(cx, top, rx, ry, h, 'rim') + D.magV(cx, 60, 70, 220, c.nDown) + D.tubeV(cx, top, rx, ry, h, 'body') + D.turnsV(cx, top, rx, ry, h, 5, 'front', c.dir);
    g += D.arr(cx + 80, c.down ? 90 : 190, cx + 80, c.down ? 190 : 90, 'inks', 'ink', 16);
    g += '<path class="wr" d="M' + (cx + rx) + ' 270H780M' + (cx + rx) + ' 430H780"/>' + D.galv(780, 350, 80, c.dir * 0.6);
    if (withB) {
      g += vArrow(150, c.nDown ? 290 : 410, c.nDown ? 410 : 290, 'fl', 'fa') + D.lbl(150, 270, 'B', '0', 'tB', 40);
      var up = c.dir > 0;
      g += '<g class="tgo">' + vArrow(70, up ? 410 : 290, up ? 290 : 410, 'acs', 'acf') + D.lbl(70, 270, 'B', 'i', 'tA', 40) + '</g>';
    }
    return g;
  }
  function caseCalc(L, withB) {
    var c = CASES[L.tab], o = { b0: c.nDown ? '向下' : '向上', ph: c.down ? '增大' : '减小', i: c.dir > 0 ? '逆时针' : '顺时针' };
    if (withB) o.bi = hide(L, c.dir > 0 ? '向上' : '向下');
    return o;
  }
  var TABS4 = [['a', '甲'], ['b', '乙'], ['c', '丙'], ['d', '丁']];
  LABS.lenz4 = { h: 500, tabs: TABS4,
    rows: [{ k: 'b0', name: '磁体磁场的方向', cls: 'term' }, { k: 'ph', name: '磁通量', cls: 'term' }, { k: 'i', name: '感应电流（俯视）', cls: 'term' }],
    calc: function (L) { return caseCalc(L, false); }, svg: function (L) { return caseSvg(L, false); } };
  LABS.lenzB = { h: 500, tabs: TABS4, tag: '揭晓', cw: [270, 200],
    rows: [{ k: 'b0', name: B0H + ' 的方向', cls: 'term' }, { k: 'ph', name: '磁通量', cls: 'term' }, { k: 'i', name: '感应电流（俯视）', cls: 'term' },
      { k: 'bi', name: BiH + ' 的方向', cls: 'acc', rel: function (L) { return CASES[L.tab].down ? '与 ' + B0H + ' 相反' : '与 ' + B0H + ' 相同'; } }],
    calc: function (L) { return caseCalc(L, true); }, svg: function (L) { return caseSvg(L, true); } };

  /* ---------- 铝环：磁体靠近、远离 ---------- */
  function gR(d) { var q = d / 110; return Math.pow(1 + q * q, -1.5); }
  function gRd(d) { var q = d / 110; return -(3 * q / 110) * Math.pow(1 + q * q, -2.5); }
  LABS.ring = { h: 540, x: { min: 0, max: 10, step: 0.05, def: 0, name: '<i>x</i>', unit: 'cm' }, btns: [{ k: 'flip', label: '换另一极' }], tag: '揭晓',
    rows: [{ k: 'mv', name: '磁体', cls: 'term' }, { k: 'ph', name: '穿过铝环的磁通量', cls: 'term' }, { k: 'r', name: '铝环', cls: 'acc' }],
    calc: function (L) { var s = L.st; return { mv: W(s.v || 0, 0.03, '靠近', '远离', '静止'), ph: W(s.dphi || 0, 0.004, '增大', '减小', '不变'), r: W(s.F || 0, 60, '被推开', '被吸引', '—') }; },
    tick: function (L, dt) {
      var s = L.st, v = track(L, dt), tipV = 26 * v, tip = 260 + 26 * L.x, ringX = 600 + (s.u || 0), d = ringX - tip, gd = gRd(d);
      s.u = s.u || 0; s.w = s.w || 0;
      s.F = -6e5 * gd * gd * (s.w - tipV);
      var acc = -16 * s.u - 1.2 * s.w + s.F; s.w += acc * dt; s.u += s.w * dt;
      var ph = gR(d); s.dphi = dt > 0 ? (ph - (s.ph == null ? ph : s.ph)) / dt : 0; s.ph = ph;
      refresh(L, [n1(L.x), n1(s.u), Math.sign(Math.round(s.dphi * 250)), Math.sign(Math.round(s.F / 60)), !!s.flip].join());
    },
    svg: function (L) {
      var s = L.st, tip = 260 + 26 * L.x, u = s.u || 0, rxp = 600 + u, nRight = !s.flip, g = '';
      g += D.magH(tip - 200, 300, 200, 70, nRight);
      g += '<path class="gy" d="M600 26L' + n1(rxp) + ' 205"/><circle class="ink" cx="600" cy="26" r="6"/>';
      g += '<ellipse cx="' + n1(rxp) + '" cy="300" rx="18" ry="95" fill="none" stroke="var(--ink2)" stroke-width="9"/>';
      var dirB0 = nRight ? 1 : -1, x0 = rxp + 50;
      g += D.arr(x0 + (dirB0 > 0 ? 0 : 110), 262, x0 + (dirB0 > 0 ? 110 : 0), 262, 'fl', 'fa', 15) + D.lbl(x0 + 150, 276, 'B', '0', 'tB', 38, 'start');
      var ch = Math.abs(s.dphi || 0) > 0.004;
      if (ch) { var dBi = (s.dphi > 0 ? -1 : 1) * dirB0;
        g += '<g class="tgo">' + D.arr(x0 + (dBi > 0 ? 0 : 110), 342, x0 + (dBi > 0 ? 110 : 0), 342, 'acs', 'acf', 15) + D.lbl(x0 + 150, 356, 'B', 'i', 'tA', 38, 'start') + '</g>'; }
      if (Math.abs(s.F || 0) > 60) g += '<g class="tgo">' + D.arr(rxp, 440, rxp + (s.F > 0 ? 90 : -90), 440, 'inks', 'ink', 15) + tx(rxp + (s.F > 0 ? 120 : -120), 454, it('F'), 'tx', 38) + '</g>';
      if (s.v) g += D.arr(tip - 100, 228, tip - 100 + (s.v > 0 ? 70 : -70), 228, 'inks', 'ink', 15);
      return g;
    } };

  /* ---------- 例题 1：法拉第的铁环 ---------- */
  function ringTurns(x, y0, n, dir) {
    var s = '', i, y;
    for (i = 0; i < n; i++) { y = y0 + i * 28; s += '<path class="coil" d="M' + (x - 26) + ' ' + y + 'A26 9 0 0 0 ' + (x + 26) + ' ' + y + '"/>'; if (dir) s += ah(x + (dir > 0 ? -6 : 6), y + 9, dir > 0 ? 0 : 180, 12, 'cf'); }
    return s;
  }
  LABS.faraday = { h: 560, btns: [{ k: 'sw', label: '闭合开关', on: '断开开关' }], tag: '揭晓',
    rows: [{ k: 'sw', name: '开关', cls: 'term' }, { k: 'b0', name: 'N 中 ' + B0H + ' 的方向', cls: 'term' }, { k: 'ph', name: 'N 中的磁通量', cls: 'term' }, { k: 'i', name: 'N 中感应电流', cls: 'acc' }],
    calc: function (L) { var s = L.st; return { sw: s.sw ? '闭合' : '断开', b0: (s.I || 0) > 0.02 ? '向下' : '无', ph: W(s.r || 0, 0.05, '增大', '减小', '不变'), i: W(Math.abs(s.r || 0), 0.05, '有', '', '无') }; },
    tick: function (L, dt) {
      var s = L.st, o = s.I || 0; s.I = D.follow(o, s.sw ? 1 : 0, dt, s.sw ? 5 : 9); if (Math.abs(s.I - (s.sw ? 1 : 0)) < 0.004) s.I = s.sw ? 1 : 0;
      s.r = dt > 0 ? (s.I - o) / dt : 0; s.a = D.follow(s.a || 0, D.clamp(-s.r * 0.28, -1, 1), dt, 10); if (Math.abs(s.a) < 0.004) s.a = 0;
      refresh(L, [s.I.toFixed(3), s.a.toFixed(3), !!s.sw].join());
    },
    svg: function (L) {
      var s = L.st, cx = 330, cy = 290, R = 165, g = '', k, I = s.I || 0, on = Math.abs(s.r || 0) > 0.05, dir = on ? (s.r > 0 ? 1 : -1) : 0;
      g += '<path fill-rule="evenodd" class="gf" d="M' + (cx + R + 24) + ' ' + cy + 'A' + (R + 24) + ' ' + (R + 24) + ' 0 1 0 ' + (cx - R - 24) + ' ' + cy + 'A' + (R + 24) + ' ' + (R + 24) + ' 0 1 0 ' + (cx + R + 24) + ' ' + cy + 'Z M' + (cx + R - 24) + ' ' + cy + 'A' + (R - 24) + ' ' + (R - 24) + ' 0 1 1 ' + (cx - R + 24) + ' ' + cy + 'A' + (R - 24) + ' ' + (R - 24) + ' 0 1 1 ' + (cx + R - 24) + ' ' + cy + 'Z"/>';
      if (I > 0.02) for (k = 0; k < 8; k++) { if (k % 4 === 0) continue; var ph = (k * 45 - 90) * Math.PI / 180, px = cx + R * Math.cos(ph), py = cy + R * Math.sin(ph);
        g += '<g opacity="' + n1(Math.min(1, I * 1.2)) + '">' + ah(px, py, Math.atan2(Math.cos(ph), -Math.sin(ph)) * 180 / Math.PI, 14, 'fa') + '</g>'; }
      if (I > 0.02) g += '<g opacity="' + n1(Math.min(1, I * 1.2)) + '">' + D.lbl(cx, 92, 'B', '0', 'tB', 38) + '</g>';
      var x1 = cx - R, x2 = cx + R;
      g += ringTurns(x1, 236, 5, I > 0.02 ? 1 : 0);
      g += '<path class="wr" d="M' + (x1 - 26) + ' 236H60V250M60 290V308M60 330V348H' + (x1 - 26) + '"/>';
      g += '<circle class="ink" cx="60" cy="250" r="6"/><circle class="ink" cx="60" cy="290" r="6"/><path class="wr" d="M60 250L' + (s.sw ? '60 290' : '86 284') + '"/>';
      g += '<line class="wr" x1="34" y1="310" x2="86" y2="310"/><line class="wr" x1="47" y1="326" x2="73" y2="326" style="stroke-width:9"/>';
      g += tx(26, 280, 'S', 'tx', 34) + tx(112, 304, 'M', 'tx', 38);
      g += '<g class="tgo">' + ringTurns(x2, 236, 5, dir) + '</g><g class="tgh">' + ringTurns(x2, 236, 5, 0) + '</g>';
      g += '<path class="wr" d="M' + (x2 + 26) + ' 236H760V232M' + (x2 + 26) + ' 348H760"/>' + D.galv(760, 290, 58, s.a || 0) + tx(560, 304, 'N', 'tx', 38);
      if (on) g += '<g class="tgo">' + D.arr(440, s.r > 0 ? 330 : 250, 440, s.r > 0 ? 250 : 330, 'acs', 'acf', 14) + D.lbl(400, 300, 'B', 'i', 'tA', 36) +
        ah(640, 236, dir < 0 ? 0 : 180, 14, 'cf') + D.lbl(640, 214, 'I', 'i', 'tI', 34) + '</g>';
      return g;
    } };

  /* ---------- 例题 2：直导线旁的矩形线圈 ---------- */
  var WC = 220 / 24;
  LABS.ex2 = { h: 540, x: { min: 2, max: 22, step: 0.05, def: 12, name: '<i>d</i>', unit: 'cm' }, tag: '揭晓',
    rows: [{ k: 'mv', name: '线圈', cls: 'term' }, { k: 'ph', name: '磁通量', cls: 'term' }, { k: 'i', name: '感应电流', cls: 'acc' }],
    calc: function (L) { var s = L.st, r = s.r || 0; return { mv: W(s.v || 0, 0.03, '向右', '向左', '静止'), ph: W(r, 0.002, '增大', '减小', '不变'), i: hide(L, W(r, 0.002, 'A→B→C→D→A', 'A→D→C→B→A', '无')) }; },
    tick: function (L, dt) { var s = L.st, v = track(L, dt); s.r = (1 / (L.x + WC) - 1 / L.x) * v; refresh(L, [n1(L.x), Math.sign(Math.round(s.r * 500))].join()); },
    svg: function (L) {
      var s = L.st, x0 = 110 + L.x * 24, x1 = x0 + 220, y0 = 130, y1 = 410, g = '', r = s.r || 0, on = Math.abs(r) > 0.002, ccw = r > 0;
      var d = '', xx, yy;
      for (yy = 70; yy <= 500; yy += 54) for (xx = 160; xx <= 930; xx += 54) {
        var rr = D.clamp(700 / (xx - 100), 4, 12);
        var nearEdge = (xx > x0 - 22 && xx < x1 + 22 && yy > y0 - 22 && yy < y1 + 22) && !(xx > x0 + 22 && xx < x1 - 22 && yy > y0 + 22 && yy < y1 - 22);
        var nearC = Math.abs(xx - (x0 + 110)) < 40 && Math.abs(yy - 270) < 40;
        if (nearEdge || nearC) continue; d += D.xmark(xx, yy, rr);
      }
      g += '<path class="xm" style="stroke-width:2.6" d="' + d + '"/>';
      g += '<path class="cs" style="stroke-width:9" d="M110 30V510"/>' + D.arr(110, 120, 110, 60, 'cs', 'cf', 20) + tx(70, 90, it('I'), 'tI', 42);
      g += '<rect x="' + n1(x0) + '" y="' + y0 + '" width="220" height="280" fill="none" stroke="var(--wire)" stroke-width="5"/>';
      g += tx(x0 - 22, y0 - 8, it('A'), 'tx', 36) + tx(x0 - 22, y1 + 34, it('B'), 'tx', 36) + tx(x1 + 22, y1 + 34, it('C'), 'tx', 36) + tx(x1 + 22, y0 - 8, it('D'), 'tx', 36);
      if (on) {
        var m = x0 + 110, e = '';
        e += ah(x0, 270, ccw ? 90 : -90, 15, 'cf') + ah(m, y1, ccw ? 0 : 180, 15, 'cf') + ah(x1, 270, ccw ? -90 : 90, 15, 'cf') + ah(m, y0, ccw ? 180 : 0, 15, 'cf');
        e += '<circle class="pf" cx="' + n1(m) + '" cy="270" r="22"/><circle cx="' + n1(m) + '" cy="270" r="20" fill="none" stroke="var(--acc)" stroke-width="4"/>' +
          (ccw ? '<circle class="acf" cx="' + n1(m) + '" cy="270" r="6"/>' : '<path class="acs thin" d="' + D.xmark(m, 270, 10) + '"/>') + D.lbl(m + 52, 284, 'B', 'i', 'tA', 36);
        g += '<g class="tgo">' + e + '</g>';
      }
      return g;
    } };

  /* ---------- 导轨上的导体棒（右手定则） ---------- */
  function railsSvg(L, flipB) {
    var s = L.st, X = 300 + L.x * 10, g = '', out = !!flipB, r = s.v || 0;
    var mid = Math.max(250, (150 + X) / 2 + 10), on = Math.abs(r) > 0.03;
    var biOut = (r > 0) !== out;            // 面积增大且原磁场向里 → Bi 向外
    var up = biOut;                          // Bi 向外（逆时针）→ 棒中电流向上 C→D
    g += D.field(200, 156, 880, 324, 56, out, 9, function (x, y) { return Math.abs(x - X) < 26 || (Math.abs(x - mid) < 40 && Math.abs(y - 240) < 40) || (x > X && x < X + 130 && Math.abs(y - 240) < 34) || (x < 214 && Math.abs(y - 240) < 60); });
    g += '<path class="wr" d="M150 110H900M150 370H900M150 110V186M150 294V370"/>' + D.galv(150, 240, 54, on ? (up ? -0.6 : 0.6) * Math.min(1, Math.abs(r) / 1.5 + 0.4) : 0);
    g += '<path class="wr thick" style="stroke:var(--c3,#8d6748)" d="M' + n1(X) + ' 90V390"/>';
    g += tx(126, 102, it('E'), 'tx', 36) + tx(126, 400, it('F'), 'tx', 36) + tx(X, 76, it('D'), 'tx', 36) + tx(X, 428, it('C'), 'tx', 36);
    if (r) g += D.arr(X + 22, 240, X + 112, 240, 'inks', 'ink', 15) + tx(X + 70, 222, it('v'), 'tx', 36);
    if (on) {
      var e = ah(X, up ? 170 : 310, up ? -90 : 90, 15, 'cf') + ah((150 + X) / 2, 110, up ? 180 : 0, 15, 'cf') + ah((150 + X) / 2, 370, up ? 0 : 180, 15, 'cf');
      e += '<circle class="pf" cx="' + n1(mid) + '" cy="240" r="22"/><circle cx="' + n1(mid) + '" cy="240" r="20" fill="none" stroke="var(--acc)" stroke-width="4"/>' +
        (biOut ? '<circle class="acf" cx="' + n1(mid) + '" cy="240" r="6"/>' : '<path class="acs thin" d="' + D.xmark(mid, 240, 10) + '"/>') + D.lbl(mid, 300, 'B', 'i', 'tA', 34);
      g += '<g class="tgo">' + e + '</g>';
    }
    return g;
  }
  function railsTick(L, dt) { track(L, dt, 8); refresh(L, [n1(L.x), Math.sign(Math.round((L.st.v || 0) * 30)), !!L.st.flipB].join()); }
  var railX = { min: 0, max: 50, step: 0.1, def: 8, name: '<i>x</i>', unit: 'cm' };
  LABS.rails = { h: 470, x: railX, tag: '揭晓',
    rows: [{ k: 'mv', name: '导体棒', cls: 'term' }, { k: 'ph', name: '回路的磁通量', cls: 'term' }, { k: 'bi', name: BiH + ' 的方向', cls: 'acc' }, { k: 'i', name: '<i>CD</i> 中的电流', cls: 'acc' }],
    calc: function (L) { var v = L.st.v || 0; return { mv: W(v, 0.03, '向右', '向左', '静止'), ph: W(v, 0.03, '增大', '减小', '不变'), bi: hide(L, W(v, 0.03, '向外', '向里', '—')), i: hide(L, W(v, 0.03, 'C→D', 'D→C', '无')) }; },
    svg: function (L) { return railsSvg(L, false); }, tick: railsTick };
  LABS.rails2 = { h: 470, x: railX, btns: [{ k: 'flipB', label: '磁场反向' }], tag: '揭晓',
    rows: [{ k: 'b', name: '磁场', cls: 'term' }, { k: 'mv', name: '导体棒', cls: 'term' }, { k: 'i', name: '<i>CD</i> 中的电流', cls: 'acc' }],
    calc: function (L) { var v = L.st.v || 0, f = L.st.flipB ? -1 : 1; return { b: L.st.flipB ? '垂直纸面向外' : '垂直纸面向里', mv: W(v, 0.03, '向右', '向左', '静止'), i: hide(L, W(v * f, 0.03, 'C→D', 'D→C', '无')) }; },
    svg: function (L) { return railsSvg(L, L.st.flipB); }, tick: railsTick };

  /* ---------- 练习 2：框中导体分成两个回路 ---------- */
  LABS.frame2 = { h: 470, x: { min: 0, max: 40, step: 0.1, def: 15, name: '<i>x</i>', unit: 'cm' }, tag: '揭晓',
    rows: [{ k: 'p1', name: '<i>MNEF</i> 的磁通量', cls: 'term' }, { k: 'p2', name: '<i>MNDC</i> 的磁通量', cls: 'term' }, { k: 'i', name: '<i>MN</i> 中的电流', cls: 'acc' }],
    calc: function (L) { var v = L.st.v || 0; return { p1: W(v, 0.03, '增大', '减小', '不变'), p2: W(v, 0.03, '减小', '增大', '不变'), i: hide(L, W(v, 0.03, 'N→M', 'M→N', '无')) }; },
    tick: railsTick,
    svg: function (L) {
      var v = L.st.v || 0, X = 280 + L.x * 10, g = '', on = Math.abs(v) > 0.03, up = v > 0, lm = (150 + X) / 2, rm = (X + 810) / 2;
      g += D.field(200, 160, 780, 320, 56, false, 9, function (x, y) { return Math.abs(x - X) < 26 || (Math.abs(y - 240) < 40 && (Math.abs(x - lm) < 40 || Math.abs(x - rm) < 40)) || ((x < 214 || x > 746) && Math.abs(y - 240) < 64); });
      g += '<path class="wr" d="M150 110H810M150 370H810M150 110V182M150 298V370M810 110V182M810 298V370"/>';
      var a = on ? 0.6 : 0; g += D.galv(150, 240, 58, a) + D.galv(810, 240, 58, a);
      g += '<path class="wr thick" style="stroke:var(--c3,#8d6748)" d="M' + n1(X) + ' 92V388"/>';
      g += tx(126, 102, it('F'), 'tx', 36) + tx(126, 404, it('E'), 'tx', 36) + tx(834, 102, it('C'), 'tx', 36) + tx(834, 404, it('D'), 'tx', 36) + tx(X, 78, it('M'), 'tx', 36) + tx(X, 426, it('N'), 'tx', 36);
      if (v) g += D.arr(X + 22, 200, X + 100, 200, 'inks', 'ink', 15) + tx(X + 62, 184, it('v'), 'tx', 34);
      if (on) {
        var e = ah(X, up ? 300 : 180, up ? -90 : 90, 15, 'cf');
        e += ah((150 + X) / 2, 110, up ? 180 : 0, 15, 'cf') + ah((150 + X) / 2, 370, up ? 0 : 180, 15, 'cf');
        e += ah((X + 810) / 2, 110, up ? 0 : 180, 15, 'cf') + ah((X + 810) / 2, 370, up ? 180 : 0, 15, 'cf');
        [[lm, up], [rm, !up]].forEach(function (q) { e += '<circle class="pf" cx="' + n1(q[0]) + '" cy="240" r="22"/><circle cx="' + n1(q[0]) + '" cy="240" r="20" fill="none" stroke="var(--acc)" stroke-width="4"/>' +
          (q[1] ? '<circle class="acf" cx="' + n1(q[0]) + '" cy="240" r="6"/>' : '<path class="acs thin" d="' + D.xmark(q[0], 240, 10) + '"/>'); });
        g += '<g class="tgo">' + e + '</g>';
      }
      return g;
    } };

  /* ---------- 练习 4：N 极附近竖直下落的线圈 ---------- */
  var PL = null;
  function poleF(x, y) { var fx = 0, fy = 0, i, yy, dx, dy, r3; for (i = 0; i < 5; i++) { yy = 252 + 9 * i; dx = x - 412; dy = y - yy; r3 = Math.pow(dx * dx + dy * dy, 1.5) + 1e-6; fx += dx / r3; fy += dy / r3; dx = x - 108; dy = y - yy; r3 = Math.pow(dx * dx + dy * dy, 1.5) + 1e-6; fx -= dx / r3; fy -= dy / r3; } return [fx, fy]; }
  function poleGeo() {
    if (PL) return PL;
    var s = '', a = '', ph = [], k;
    function stop(x, y) { return (x > 96 && x < 424 && y > 236 && y < 304) || x < -300 || x > 1200 || y < -300 || y > 900; }
    [-150, -118, -86, -54, -24, 0, 24, 54, 86, 118, 150].forEach(function (deg) {
      var t = deg * Math.PI / 180, p = D.trace(poleF, 420 + 14 * Math.cos(t), 270 + 26 * Math.sin(t) + (deg === 0 ? 0 : 0), { stop: stop, only: 1, h: 3 });
      if (p.length < 6) return; s += '<path class="fl thin" d="' + D.pathOf(p) + '"/>'; var q = D.along(p, Math.min(0.5, 150 / (p.length * 3))); a += ah(q.x, q.y, q.a, 10, 'fa');
    });
    for (k = 0; k <= 200; k++) { var sy = 140 + k * 1.3, f = 0, xx; for (xx = 536; xx <= 744; xx += 8) f -= poleF(xx, sy)[1]; ph.push(f); }
    PL = { lines: s + a, ph: ph }; return PL;
  }
  function polePhi(sv) { var p = poleGeo().ph, i = D.clamp(sv * 20, 0, 199.999), j = Math.floor(i); return p[j] + (p[j + 1] - p[j]) * (i - j); }
  LABS.pole = { h: 560, x: { min: 0, max: 10, step: 0.02, def: 0, name: '<i>s</i>', unit: 'cm' }, tag: '揭晓',
    rows: [{ k: 'ln', name: '穿过线圈的磁感线', cls: 'term' }, { k: 'bi', name: BiH + ' 的方向', cls: 'acc' }, { k: 'i', name: '感应电流（俯视）', cls: 'acc' }],
    calc: function (L) {
      var p = polePhi(L.x), r = L.st.r || 0, pm = Math.abs(polePhi(0));
      return { ln: Math.abs(p) < pm * 0.04 ? '与线圈平面平行' : p > 0 ? '向上' : '向下', bi: hide(L, W(-r, 1e-9 * pm + pm * 0.01, '向上', '向下', '—')), i: hide(L, W(-r, pm * 0.01, '逆时针', '顺时针', '无')) };
    },
    tick: function (L, dt) { var s = L.st, v = track(L, dt, 8), pm = Math.abs(polePhi(0)); s.r = (polePhi(D.clamp(L.x + 0.05, 0, 10)) - polePhi(D.clamp(L.x - 0.05, 0, 10))) / 0.1 * v; refresh(L, [n1(L.x * 10), Math.sign(Math.round(s.r / pm * 40))].join()); },
    svg: function (L) {
      var geo = poleGeo(), y = 140 + L.x * 26, r = L.st.r || 0, pm = Math.abs(polePhi(0)), on = Math.abs(r) > pm * 0.01, ccw = r < 0, g = '';
      g += '<defs><clipPath id="sc22poleclip"><rect x="0" y="0" width="850" height="560"/></clipPath></defs><g clip-path="url(#sc22poleclip)">' + geo.lines + '</g>';
      g += D.magH(100, 270, 320, 64, true);
      [['A', 140], ['B', 270], ['C', 400]].forEach(function (q) { g += '<ellipse class="gy dash" cx="640" cy="' + q[1] + '" rx="104" ry="24"/><rect class="pf" x="866" y="' + (q[1] - 30) + '" width="44" height="50"/>' + tx(888, q[1] + 13, it(q[0]), 'tx', 38); });
      g += '<path class="coil" style="stroke-width:6" d="M536 ' + n1(y) + 'A104 24 0 0 1 744 ' + n1(y) + '"/><path class="coil" style="stroke-width:6" d="M536 ' + n1(y) + 'A104 24 0 0 0 744 ' + n1(y) + '"/>';
      if (L.st.v) g += D.arr(500, y - 40, 500, y - 40 + (L.st.v > 0 ? 70 : -70), 'inks', 'ink', 15);
      if (on) g += '<g class="tgo">' + ah(640 + (ccw ? -6 : 6), y + 24, ccw ? 0 : 180, 15, 'cf') + D.arr(930, ccw ? y + 50 : y - 50, 930, ccw ? y - 50 : y + 50, 'acs', 'acf', 14) + D.lbl(930, ccw ? y - 64 : y + 86, 'B', 'i', 'tA', 34) + '</g>';
      return g;
    } };

  return LABS;
};
