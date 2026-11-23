/* 第二章 电磁感应：本章通用绘图与物理小工具（纯函数，不读写页面状态）。 */
Courseware.sc22 = Courseware.sc22 || {};
Courseware.sc22.draw = function (api) {
  'use strict';
  var n1 = api.n1, ah = api.ah, tx = api.tx, it = api.it;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function xmark(x, y, r) { return 'M' + n1(x - r) + ' ' + n1(y - r) + 'L' + n1(x + r) + ' ' + n1(y + r) + 'M' + n1(x - r) + ' ' + n1(y + r) + 'L' + n1(x + r) + ' ' + n1(y - r); }
  /* 箭头：线段 + 箭头，箭尖落在 (x2,y2) */
  function arr(x1, y1, x2, y2, sc, fc, s, extra) {
    s = s || 14; var a = Math.atan2(y2 - y1, x2 - x1), cx = x2 - s * Math.cos(a), cy = y2 - s * Math.sin(a);
    return '<path class="' + sc + '"' + (extra || '') + ' d="M' + n1(x1) + ' ' + n1(y1) + 'L' + n1(cx) + ' ' + n1(cy) + '"/>' + ah(cx, cy, a * 180 / Math.PI, s, fc);
  }
  function head(x, y, deg, s, cls) { var a = deg * Math.PI / 180; return ah(x - s * Math.cos(a), y - s * Math.sin(a), deg, s, cls); }
  /* 带下标的斜体标签 */
  function lbl(x, y, main, subTxt, cls, size, anchor) {
    size = size || 40;
    return '<text class="' + cls + '" x="' + n1(x) + '" y="' + n1(y) + '" text-anchor="' + (anchor || 'middle') + '" font-size="' + size + '">' + it(main) +
      (subTxt ? '<tspan font-size="' + Math.round(size * 0.66) + '" dy="' + Math.round(size * 0.22) + '">' + subTxt + '</tspan>' : '') + '</text>';
  }
  /* 匀强场符号：× 或 •，skip(x,y) 返回 true 时不画 */
  function field(x0, y0, x1, y1, step, out, r, skip, cls) {
    var d = '', s = '', x, y; r = r || 9;
    for (y = y0; y <= y1 + 0.1; y += step) for (x = x0; x <= x1 + 0.1; x += step) {
      if (skip && skip(x, y)) continue;
      if (out) s += '<circle class="' + (cls || 'dm') + '" cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(r * 0.6) + '"/>'; else d += xmark(x, y, r);
    }
    return out ? s : '<path class="' + (cls || 'xm') + '" d="' + d + '"/>';
  }
  /* 电流表：a∈[-1,1]，正值指针右偏 */
  function galv(cx, cy, r, a) {
    var py = cy + r * 0.36, R = r * 0.78, s = '<circle class="gf" style="fill:var(--paper)" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>', k, t;
    for (k = -2; k <= 2; k++) { t = (k * 25 - 90) * Math.PI / 180; s += '<line class="gy" x1="' + n1(cx + R * Math.cos(t)) + '" y1="' + n1(py + R * Math.sin(t)) + '" x2="' + n1(cx + (R + (k ? 9 : 16)) * Math.cos(t)) + '" y2="' + n1(py + (R + (k ? 9 : 16)) * Math.sin(t)) + '"/>'; }
    s += '<g class="ndl" transform="translate(' + cx + ' ' + n1(py) + ') rotate(' + n1(clamp(a, -1, 1) * 50) + ')"><line x1="0" y1="0" x2="0" y2="' + n1(-R + 6) + '"/></g><circle class="ink" cx="' + cx + '" cy="' + n1(py) + '" r="6"/>';
    return s + tx(cx, cy + r * 0.86, 'G', 'tx', Math.round(r * 0.34));
  }
  /* 竖直条形磁体：nDown 为 true 时下端为 N */
  function magV(cx, top, w, h, nDown) {
    var hh = h / 2, up = nDown ? 'S' : 'N', dn = nDown ? 'N' : 'S';
    return '<rect class="mbk" x="' + n1(cx - w / 2) + '" y="' + n1(top) + '" width="' + w + '" height="' + h + '"/>' +
      '<rect class="m' + up + '" x="' + n1(cx - w / 2) + '" y="' + n1(top) + '" width="' + w + '" height="' + hh + '"/>' +
      '<rect class="m' + dn + '" x="' + n1(cx - w / 2) + '" y="' + n1(top + hh) + '" width="' + w + '" height="' + hh + '"/>' +
      tx(cx, top + hh / 2 + 14, up, 't' + up + ' bd', 38) + tx(cx, top + hh * 1.5 + 14, dn, 't' + dn + ' bd', 38);
  }
  /* 水平条形磁体：nRight 为 true 时右端为 N */
  function magH(x, cy, w, h, nRight) {
    var hw = w / 2, l = nRight ? 'S' : 'N', r = nRight ? 'N' : 'S';
    return '<rect class="mbk" x="' + n1(x) + '" y="' + n1(cy - h / 2) + '" width="' + w + '" height="' + h + '"/>' +
      '<rect class="m' + l + '" x="' + n1(x) + '" y="' + n1(cy - h / 2) + '" width="' + hw + '" height="' + h + '"/>' +
      '<rect class="m' + r + '" x="' + n1(x + hw) + '" y="' + n1(cy - h / 2) + '" width="' + hw + '" height="' + h + '"/>' +
      tx(x + hw / 2, cy + 14, l, 't' + l + ' bd', 38) + tx(x + hw * 1.5, cy + 14, r, 't' + r + ' bd', 38);
  }
  /* 竖直轴线圈的匝：back 画背面虚线，front 画正面实线；dir>0 正面电流向右（俯视逆时针） */
  function turnsV(cx, top, rx, ry, h, n, part, dir) {
    var s = '', i, y;
    for (i = 0; i < n; i++) {
      y = top + h * (i + 0.5) / n;
      if (part === 'back') s += '<path class="coilb" d="M' + n1(cx - rx) + ' ' + n1(y) + 'A' + rx + ' ' + ry + ' 0 0 1 ' + n1(cx + rx) + ' ' + n1(y) + '"/>';
      else {
        s += '<path class="coil" d="M' + n1(cx - rx) + ' ' + n1(y) + 'A' + rx + ' ' + ry + ' 0 0 0 ' + n1(cx + rx) + ' ' + n1(y) + '"/>';
        if (dir) { var ph = 0.95, px = cx + rx * Math.cos(ph), py = y + ry * Math.sin(ph), deg = Math.atan2(-ry * Math.cos(ph), rx * Math.sin(ph)) * 180 / Math.PI; s += ah(px, py, dir > 0 ? deg : deg + 180, 14, 'cf'); }
      }
    }
    return s;
  }
  /* 竖直线圈骨架：part 'rim' 为管口（画在磁体之前），'body' 为半透明管身与管口前沿（画在磁体之后） */
  function tubeV(cx, top, rx, ry, h, part) {
    if (part === 'rim') return '<ellipse class="tube" style="fill:var(--paper)" cx="' + cx + '" cy="' + n1(top) + '" rx="' + rx + '" ry="' + ry + '"/>';
    return '<path class="tube" style="fill-opacity:.62;stroke:none" d="M' + n1(cx - rx) + ' ' + n1(top) + 'V' + n1(top + h) + 'A' + rx + ' ' + ry + ' 0 0 0 ' + n1(cx + rx) + ' ' + n1(top + h) + 'V' + n1(top) + 'A' + rx + ' ' + ry + ' 0 0 1 ' + n1(cx - rx) + ' ' + n1(top) + 'Z"/>' +
      '<path class="gy" d="M' + n1(cx - rx) + ' ' + n1(top) + 'V' + n1(top + h) + 'A' + rx + ' ' + ry + ' 0 0 0 ' + n1(cx + rx) + ' ' + n1(top + h) + 'V' + n1(top) + 'A' + rx + ' ' + ry + ' 0 0 1 ' + n1(cx - rx) + ' ' + n1(top) + '"/>';
  }
  /* 灯泡：b∈[0,1] 为亮度 */
  function lamp(cx, cy, r, b) {
    var s = '';
    b = clamp(b, 0, 1);
    if (b > 0.01) s += '<circle class="lampg" cx="' + cx + '" cy="' + cy + '" r="' + n1(r + 8 + 34 * b) + '" opacity="' + n1(0.15 + 0.5 * b) + '"/>';
    s += '<circle class="lampb" cx="' + cx + '" cy="' + cy + '" r="' + r + '"' + (b > 0.01 ? ' style="fill:var(--glow);fill-opacity:' + n1(0.25 + 0.75 * b) + '"' : '') + '/>';
    var d = r * 0.7;
    return s + '<path class="lampx" d="M' + n1(cx - d) + ' ' + n1(cy - d) + 'L' + n1(cx + d) + ' ' + n1(cy + d) + 'M' + n1(cx - d) + ' ' + n1(cy + d) + 'L' + n1(cx + d) + ' ' + n1(cy - d) + '"/>';
  }
  /* 水平开关：x1 为铰点 */
  function sw(x1, y, x2, closed) {
    return '<circle class="ink" cx="' + x1 + '" cy="' + y + '" r="6"/><circle class="ink" cx="' + x2 + '" cy="' + y + '" r="6"/>' +
      '<path class="wr" d="M' + x1 + ' ' + y + 'L' + (closed ? x2 + ' ' + y : n1(x2 - 8) + ' ' + n1(y - (x2 - x1) * 0.55)) + '"/>';
  }
  /* 电池（水平导线中，正极在左） */
  function cell(x, y) {
    return '<rect class="pf" x="' + (x - 14) + '" y="' + (y - 30) + '" width="28" height="60"/>' +
      '<line class="wr" x1="' + (x - 8) + '" y1="' + (y - 28) + '" x2="' + (x - 8) + '" y2="' + (y + 28) + '" style="stroke-width:4"/>' +
      '<line class="wr" x1="' + (x + 8) + '" y1="' + (y - 15) + '" x2="' + (x + 8) + '" y2="' + (y + 15) + '" style="stroke-width:9"/>';
  }
  function res(cx, cy, w, vertical) {
    if (vertical) return '<rect class="pf" x="' + (cx - 17) + '" y="' + (cy - w / 2) + '" width="34" height="' + w + '"/><rect class="wr" style="stroke-width:3.5" x="' + (cx - 17) + '" y="' + (cy - w / 2) + '" width="34" height="' + w + '" rx="3"/>';
    return '<rect class="pf" x="' + (cx - w / 2) + '" y="' + (cy - 17) + '" width="' + w + '" height="34"/><rect class="wr" style="stroke-width:3.5" x="' + (cx - w / 2) + '" y="' + (cy - 17) + '" width="' + w + '" height="34" rx="3"/>';
  }
  /* 电感符号（水平），返回覆盖导线的线圈 */
  function ind(x1, y, x2, n) {
    var s = '<rect class="pf" x="' + x1 + '" y="' + (y - 30) + '" width="' + (x2 - x1) + '" height="34"/>', w = (x2 - x1) / n, d = 'M' + x1 + ' ' + y, i;
    for (i = 0; i < n; i++) d += 'A' + n1(w / 2) + ' ' + n1(w / 2) + ' 0 0 1 ' + n1(x1 + w * (i + 1)) + ' ' + y;
    return s + '<path class="wr" d="' + d + '"/>';
  }
  /* 平滑跟随：x 逐帧逼近目标 */
  function follow(x, target, dt, rate) { return x + (target - x) * Math.min(1, dt * (rate || 8)); }
  /* 文字状态 */
  function sgnWord(v, eps, pos, neg, zero) { return v > eps ? pos : v < -eps ? neg : zero; }

  /* 场线追踪：同一个场沿单位方向 RK4 积分，所得流线互不相交 */
  function trace(F, x, y, o) {
    var h = o.h || 3, out = [], dir;
    function u(px, py) { var f = F(px, py), m = Math.sqrt(f[0] * f[0] + f[1] * f[1]); return m > 1e-12 ? [f[0] / m, f[1] / m] : null; }
    for (dir = (o.only || -1); dir <= (o.only || 1); dir += 2) {
      var px = x, py = y, pts = [], n = 0;
      while (n++ < (o.max || 5000)) {
        var k1 = u(px, py); if (!k1) break; var k2 = u(px + dir * h / 2 * k1[0], py + dir * h / 2 * k1[1]); if (!k2) break;
        var k3 = u(px + dir * h / 2 * k2[0], py + dir * h / 2 * k2[1]); if (!k3) break; var k4 = u(px + dir * h * k3[0], py + dir * h * k3[1]); if (!k4) break;
        px += dir * h * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) / 6; py += dir * h * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) / 6;
        pts.push([px, py]); if (o.stop(px, py)) break;
      }
      if (dir < 0) { out = pts.reverse(); out.push([x, y]); } else out = out.concat(pts);
    }
    return out;
  }
  function pathOf(p) { var d = '', i; for (i = 0; i < p.length; i++) { if (i % 2 && i < p.length - 1) continue; d += (d ? 'L' : 'M') + n1(p[i][0]) + ' ' + n1(p[i][1]); } return d; }
  /* 沿折线在弧长比例 f 处取点与方向角 */
  function along(p, f) {
    var L = 0, i, seg = []; for (i = 1; i < p.length; i++) { var l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); L += l; }
    var t = L * f; for (i = 1; i < p.length; i++) { if (t <= seg[i - 1]) { var r = seg[i - 1] ? t / seg[i - 1] : 0; return { x: p[i - 1][0] + (p[i][0] - p[i - 1][0]) * r, y: p[i - 1][1] + (p[i][1] - p[i - 1][1]) * r, a: Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]) * 180 / Math.PI }; } t -= seg[i - 1]; }
    var q = p[p.length - 1]; return { x: q[0], y: q[1], a: 0 };
  }
  return { clamp: clamp, xmark: xmark, arr: arr, head: head, lbl: lbl, field: field, galv: galv, magV: magV, magH: magH, turnsV: turnsV, tubeV: tubeV,
    lamp: lamp, sw: sw, cell: cell, res: res, ind: ind, follow: follow, sgnWord: sgnWord, trace: trace, pathOf: pathOf, along: along };
};
