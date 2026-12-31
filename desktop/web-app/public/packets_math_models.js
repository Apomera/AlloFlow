// Concrete models for the short math lessons. The same factory is embedded
// in the self-contained student files. No DOM, responses or session data.
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.AlloPacketMathModels = factory;
})(typeof window === 'object' ? window : globalThis, function mathModels() {
  'use strict';
  var ink = '#183b42', teal = '#07665b', blue = '#1d498b';
  function rect(x, y, w, h, fill, weight) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
      '" fill="' + (fill || 'none') + '" stroke="' + ink + '" stroke-width="' + (weight || 1.5) + '"/>';
  }
  function line(x, y, a, b, weight) {
    return '<line x1="' + x + '" y1="' + y + '" x2="' + a + '" y2="' + b + '" stroke="' + ink +
      '" stroke-width="' + (weight || 2) + '"/>';
  }
  function dot(x, y, r, fill) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" stroke="' + ink + '" fill="' + fill + '"/>';
  }
  function text(x, y, label, size) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="system-ui,sans-serif" font-size="' +
      (size || 17) + '" font-weight="600" fill="' + ink + '">' + label + '</text>';
  }
  // All shapes use fixed labels and numeric positions. A visible text readout
  // accompanies each changing graphic and is announced by the host.
  function picture(w, h, shapes) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" focusable="false">' + shapes + '</svg>';
  }
  function ruler(paper, low, high, benchmark) {
    if (paper && (low == null || high == null)) { low = 0; high = 20; }
    var span = Math.max(1, high - low);
    var tickStep = span <= 24 ? 1 : span <= 60 ? 5 : 10;
    var firstTick = Math.ceil(low / tickStep) * tickStep;
    var pxPerUnit = span <= 24 ? 22 : (440 / span);
    var width = Math.round(20 + pxPerUnit * span);
    var shapes = line(20, 70, width, 70);
    var markAt = benchmark != null ? benchmark : (low <= 10 && high >= 10 ? 10 : (low <= 0 && high >= 0 ? 0 : null));
    for (var i = firstTick, idx = 0; i <= high; i += tickStep, idx++) {
      var x = Math.round((20 + pxPerUnit * (i - low)) * 10) / 10;
      var heavy = (markAt != null && i === markAt) || i === 0 || (tickStep === 1 && i % 10 === 0);
      shapes += line(x, 62, x, 78, heavy ? 4 : 2);
      var lbl = i < 0 ? '−' + Math.abs(i) : String(i);
      var stagger = !paper && span <= 24 && (Math.abs(idx) % 2 === 1);
      shapes += text(x, paper ? 100 : stagger ? 117 : 97, lbl, paper ? 15 : span > 24 ? 14 : 20);
    }
    if (markAt != null && (markAt - firstTick) % tickStep !== 0 && markAt >= low && markAt <= high) {
      var mx = Math.round((20 + pxPerUnit * (markAt - low)) * 10) / 10;
      shapes += line(mx, 60, mx, 80, 4);
      shapes += text(mx, 97, markAt < 0 ? '−' + Math.abs(markAt) : String(markAt), 15);
    }
    return { shapes: shapes, pxPerUnit: pxPerUnit, width: width + 20 };
  }
  function lineBenchmark(spec) {
    if (spec.ones) return null;
    if (spec.benchmark != null && isFinite(Number(spec.benchmark))) return Number(spec.benchmark);
    var end = spec.start + spec.distance;
    if (spec.start >= 0 && spec.start <= 20 && end >= 0 && end <= 20 &&
        ((spec.start < 10 && end > 10) || (spec.start > 10 && end < 10) || spec.start === 10 || end === 10)) {
      return 10;
    }
    if ((spec.start < 0 && end > 0) || (spec.start > 0 && end < 0)) return 0;
    if (spec.distance > 0) {
      var up10 = Math.ceil(spec.start / 10) * 10;
      return up10 === spec.start ? spec.start + 10 : up10;
    }
    if (spec.distance < 0) {
      var down10 = Math.floor(spec.start / 10) * 10;
      return down10 === spec.start ? spec.start - 10 : down10;
    }
    return 10;
  }
  function lineBounds(spec) {
    var end = spec.start + spec.distance;
    var bm = lineBenchmark(spec);
    var classic = spec.min == null && spec.max == null && spec.benchmark == null &&
      spec.start >= 0 && spec.start <= 20 && end >= 0 && end <= 20;
    if (classic) return { min: 0, max: 20, classic: true, benchmark: spec.ones ? null : 10 };
    var loVal = Math.min(spec.start, end, bm != null ? bm : spec.start);
    var hiVal = Math.max(spec.start, end, bm != null ? bm : spec.start);
    var span = Math.max(4, hiVal - loVal);
    var pad = span > 30 ? 10 : 4;
    return {
      min: spec.min != null ? Number(spec.min) : loVal - pad,
      max: spec.max != null ? Number(spec.max) : hiVal + pad,
      classic: false,
      benchmark: bm
    };
  }
  function numberLine(spec, first, second, marked) {
    // Give each tick more room on a phone. Keep a stable span for the
    // strategy and extend it if the student explores beyond that range.
    var bounds = lineBounds(spec);
    var middle = spec.start + first;
    var low, high;
    if (bounds.classic) {
      low = Math.min(middle, middle + second, spec.ones ? Math.max(0, spec.start - 3) : 3);
      high = Math.max(middle, middle + second, spec.ones ? Math.min(20, spec.start + 6) : 17);
    } else {
      low = Math.min(bounds.min, middle, middle + second);
      high = Math.max(bounds.max, middle, middle + second);
    }
    var r = ruler(false, low, high, bounds.benchmark);
    var shapes = r.shapes;
    var px = r.pxPerUnit;
    var x = 20 + px * (spec.start - low);
    shapes += dot(x, 70, 7, 'white');
    function jump(n, color) {
      if (!n) return;
      var end = x + n * px, side = n > 0 ? 1 : -1;
      var top = Math.abs(n) === 1 ? 21 : 0;
      shapes += '<path d="M' + x + ' 59 Q' + ((x + end) / 2) + ' ' + top + ' ' + end + ' 56' +
        ' l' + (-9 * side) + ' -6 m' + (9 * side) + ' 6 l' + (3 * side) + ' -11" stroke="' + color +
        '" stroke-width="3" fill="none"/>';
      x = end;
    }
    if (spec.ones) {
      for (var i = 0; i < Math.abs(first); i++) jump(Math.sign(first), teal);
    } else {
      jump(first, teal);
      if (marked) shapes += rect(x - 6, 64, 12, 12, 'white', 3);
      jump(second, blue);
    }
    if (first || second) shapes += dot(x, 70, 5, ink);
    return picture(r.width, 123, shapes);
  }
  function doubleNumberLine(spec, groups) {
    var maxG = Math.max(spec.maxScale || 8, (spec.scale || 1) + 1, groups || 1);
    var w = 480, left = 64, right = 452, spanW = right - left;
    var shapes = '';
    var unitA = spec.unitA || 'Part A', unitB = spec.unitB || 'Part B';
    var targetScale = spec.scale || 1;
    var findB = spec.find !== 'a';
    shapes += text(32, 34, unitA.slice(0, 8), 12) + text(32, 92, unitB.slice(0, 8), 12);
    shapes += line(left, 30, right, 30, 2.5) + line(left, 88, right, 88, 2.5);
    for (var i = 0; i <= maxG; i++) {
      var x = Math.round((left + (spanW * i / maxG)) * 10) / 10;
      var active = i <= groups;
      shapes += line(x, 22, x, 38, i === groups ? 3.5 : 2);
      shapes += line(x, 80, x, 96, i === groups ? 3.5 : 2);
      if (i > 0 && active) {
        var prevX = Math.round((left + (spanW * (i - 1) / maxG)) * 10) / 10;
        shapes += '<path d="M' + prevX + ' 22 Q' + ((prevX + x) / 2) + ' 4 ' + x + ' 22" stroke="' + teal + '" stroke-width="2" fill="none"/>';
        shapes += '<path d="M' + prevX + ' 96 Q' + ((prevX + x) / 2) + ' 114 ' + x + ' 96" stroke="' + blue + '" stroke-width="2" fill="none"/>';
      }
      var topVal = i === 0 ? '0' : (!findB && i === targetScale && groups === targetScale ? '?' : String(i * spec.a));
      var botVal = i === 0 ? '0' : (findB && i === targetScale && groups === targetScale ? '?' : String(i * spec.b));
      if (i === 0 || i === 1 || i === groups) {
        shapes += text(x, 54, topVal, i === groups ? 16 : 13);
        shapes += text(x, 75, botVal, i === groups ? 16 : 13);
      }
      if (i === groups && i > 0) {
        shapes += dot(x, 30, 6, teal) + dot(x, 88, 6, blue);
      }
    }
    return picture(w, 124, shapes);
  }
  function parseBalanceCoeff(raw) {
    if (typeof raw === 'number' && isFinite(raw) && raw !== 0) {
      return { val: raw, label: raw < 0 ? ('\u2212' + Math.abs(raw)) : String(raw), isFrac: !Number.isInteger(raw) };
    }
    var s = String(raw == null ? '1' : raw).replace(/\u2212/g, '-').trim();
    var fm = /^(-?\d+)\s*\/\s*([1-9]\d*)$/.exec(s);
    if (fm && Number(fm[1]) !== 0) {
      var n = Number(fm[1]), d = Number(fm[2]);
      return { val: n / d, label: (n < 0 ? '\u2212' : '') + Math.abs(n) + '/' + d, isFrac: d !== 1 };
    }
    var nv = Number(s);
    if (isFinite(nv) && nv !== 0) {
      return { val: nv, label: nv < 0 ? ('\u2212' + Math.abs(nv)) : String(nv), isFrac: !Number.isInteger(nv) };
    }
    return { val: 1, label: '1', isFrac: false };
  }
  function formatCoeffVar(cInfo, vName) {
    if (Math.abs(cInfo.val - 1) < 1e-9) return vName;
    if (Math.abs(cInfo.val + 1) < 1e-9) return '\u2212' + vName;
    return (cInfo.isFrac ? ('(' + cInfo.label + ')') : cInfo.label) + vName;
  }
  function balanceScaleSvg(spec, step1Ok, step2Ok) {
    var vName = spec.variable || 'x';
    var cInfo = parseBalanceCoeff(spec.a);
    var a = cInfo.val;
    var b = Number(spec.b) || 0;
    var c = Number(spec.c) || 0;
    var termLbl = formatCoeffVar(cInfo, vName);
    var leftLabel = step2Ok ? vName
      : step1Ok ? termLbl
      : termLbl + (b > 0 ? ' + ' + b : b < 0 ? ' \u2212 ' + Math.abs(b) : '');
    var rightNum = step1Ok ? (c - b) : c;
    var rightLabel = step2Ok ? '?' : (rightNum < 0 ? '\u2212' + Math.abs(rightNum) : String(rightNum));
    var shapes = '';
    shapes += '<polygon points="240,126 218,154 262,154" fill="#e2f5ee" stroke="' + ink + '" stroke-width="2"/>';
    shapes += line(70, 122, 410, 122, 4);
    shapes += rect(46, 52, 168, 66, '#f8fafc', 2) + rect(266, 52, 168, 66, '#f8fafc', 2);
    var showNeg = !step2Ok && a < 0;
    var tileFill = showNeg ? '#fde2e2' : '#95dfcb';
    var tileText = showNeg ? ('\u2212' + vName) : vName;
    var absA = Math.abs(a);
    var isSmallInt = !cInfo.isFrac && absA >= 1 && absA <= 4;
    var showBoxes = step2Ok ? 1 : (isSmallInt ? Math.round(absA) : 0);
    if (showBoxes >= 1) {
      var bw = 28, gap = 6;
      var totalW = showBoxes * bw + (showBoxes - 1) * gap;
      var sx = 130 - totalW / 2 - (!step1Ok && b !== 0 ? 22 : 0);
      for (var i = 0; i < showBoxes; i++) {
        shapes += rect(sx + i * (bw + gap), 62, bw, 28, tileFill, 2);
        shapes += text(sx + i * (bw + gap) + bw / 2, 81, tileText, 14);
      }
      if (!step1Ok && b !== 0) {
        var bx = sx + totalW + 10;
        shapes += rect(bx, 62, 38, 28, b > 0 ? '#bed9ff' : '#fde2e2', 2);
        shapes += text(bx + 19, 81, (b > 0 ? '+' : '\u2212') + Math.abs(b), 13);
      }
    } else {
      // Grouped badge for |a| > 4 or fractional coefficients so tiles never disappear
      var grpW = (!step1Ok && b !== 0) ? 88 : 116;
      var gx = (!step1Ok && b !== 0) ? 60 : 72;
      shapes += rect(gx, 62, grpW, 28, tileFill, 2);
      shapes += text(gx + grpW / 2, 81, cInfo.isFrac ? termLbl : (cInfo.label + ' \u00d7 ' + vName), 13);
      if (!step1Ok && b !== 0) {
        var bx2 = gx + grpW + 10;
        shapes += rect(bx2, 62, 44, 28, b > 0 ? '#bed9ff' : '#fde2e2', 2);
        shapes += text(bx2 + 22, 81, (b > 0 ? '+' : '\u2212') + Math.abs(b), 13);
      }
    }
    shapes += text(130, 108, leftLabel, 15);
    shapes += rect(312, 62, 76, 28, step2Ok ? '#eef0fb' : '#bed9ff', 2);
    shapes += text(350, 81, rightLabel, 16);
    shapes += text(350, 108, 'Right side', 12);
    shapes += text(240, 32, 'Keep both sides equal', 15);
    return picture(480, 162, shapes);
  }
  function fmtSignedNum(n) {
    var num = Number(n);
    if (!isFinite(num)) return '0';
    return num < 0 ? '−' + Math.abs(num) : String(num);
  }
  function coordGeometry(spec) {
    var hasP1 = Array.isArray(spec.p1) && spec.p1.length === 2;
    var hasP2 = Array.isArray(spec.p2) && spec.p2.length === 2;
    var mRise, mRun;
    if (Array.isArray(spec.m) && spec.m.length === 2) {
      mRise = Number(spec.m[0]) || 0;
      mRun = Number(spec.m[1]) || 1;
    } else if (spec.m != null && isFinite(Number(spec.m))) {
      var mv = Number(spec.m);
      if (Math.abs(mv - Math.round(mv)) < 1e-9) { mRise = Math.round(mv); mRun = 1; }
      else { mRise = Math.round(mv * 2); mRun = 2; }
    } else {
      mRise = 2; mRun = 1;
    }
    var bVal = spec.b != null && isFinite(Number(spec.b)) ? Number(spec.b) : 1;
    var x1 = hasP1 ? Number(spec.p1[0]) : 0;
    var y1 = hasP1 ? Number(spec.p1[1]) : bVal;
    var x2 = hasP2 ? Number(spec.p2[0]) : (x1 + mRun);
    var y2 = hasP2 ? Number(spec.p2[1]) : (y1 + mRise);
    var targetRun = x2 - x1;
    var targetRise = y2 - y1;
    var yInt = targetRun !== 0 ? Math.round((y1 - (targetRise / targetRun) * x1) * 100) / 100 : null;
    var lo = Math.min(-6, x1 - 1, y1 - 1, x2 - 1, y2 - 1);
    var hi = Math.max(6, x1 + 1, y1 + 1, x2 + 1, y2 + 1);
    var min = spec.min != null ? Number(spec.min) : Math.floor(lo);
    var max = spec.max != null ? Number(spec.max) : Math.ceil(hi);
    if (max <= min) { min = -6; max = 6; }
    return { x1: x1, y1: y1, x2: x2, y2: y2, hasP2: hasP2, targetRun: targetRun, targetRise: targetRise, yInt: yInt, min: min, max: max };
  }
  function coordinateSvg(spec, run, rise, showLine) {
    var g = coordGeometry(spec);
    var gx = 32, gy = 18, size = 252, span = g.max - g.min;
    var px = size / span;
    function toX(v) { return Math.round((gx + (v - g.min) * px) * 10) / 10; }
    function toY(v) { return Math.round((gy + (g.max - v) * px) * 10) / 10; }
    var shapes = rect(gx, gy, size, size, '#ffffff', 1.5);
    var tickStep = span <= 14 ? 1 : 2;
    var labelStep = span <= 14 ? 2 : 4;
    for (var t = g.min; t <= g.max; t += tickStep) {
      var lx = toX(t), ly = toY(t);
      shapes += '<line x1="' + lx + '" y1="' + gy + '" x2="' + lx + '" y2="' + (gy + size) + '" stroke="#dbe4ee" stroke-width="1"/>';
      shapes += '<line x1="' + gx + '" y1="' + ly + '" x2="' + (gx + size) + '" y2="' + ly + '" stroke="#dbe4ee" stroke-width="1"/>';
    }
    var axX = toX(Math.max(g.min, Math.min(g.max, 0)));
    var axY = toY(Math.max(g.min, Math.min(g.max, 0)));
    shapes += line(gx, axY, gx + size, axY, 2.5) + line(axX, gy, axX, gy + size, 2.5);
    for (var tl = g.min; tl <= g.max; tl += labelStep) {
      if (tl === 0) continue;
      if (tl > g.min && tl < g.max) {
        shapes += text(toX(tl), Math.min(gy + size - 4, axY + 15), fmtSignedNum(tl), 11);
        shapes += text(Math.max(gx + 12, axX - 14), toY(tl) + 4, fmtSignedNum(tl), 11);
      }
    }
    shapes += text(gx + size - 8, axY - 6, 'x', 13) + text(axX + 12, gy + 14, 'y', 13);
    var px1 = toX(g.x1), py1 = toY(g.y1);
    var curX = g.x1 + run, curY = g.y1 + rise;
    var cx = toX(curX), cy = toY(curY);
    if (showLine && (run !== 0 || rise !== 0)) {
      var xA, yA, xB, yB;
      if (run === 0) {
        xA = px1; yA = gy; xB = px1; yB = gy + size;
      } else {
        var sl = rise / run;
        xA = g.min; yA = g.y1 + sl * (xA - g.x1);
        xB = g.max; yB = g.y1 + sl * (xB - g.x1);
        if (yA < g.min) { yA = g.min; xA = g.x1 + (yA - g.y1) / sl; }
        if (yA > g.max) { yA = g.max; xA = g.x1 + (yA - g.y1) / sl; }
        if (yB < g.min) { yB = g.min; xB = g.x1 + (yB - g.y1) / sl; }
        if (yB > g.max) { yB = g.max; xB = g.x1 + (yB - g.y1) / sl; }
        xA = toX(xA); yA = toY(yA); xB = toX(xB); yB = toY(yB);
      }
      shapes += '<line x1="' + xA + '" y1="' + yA + '" x2="' + xB + '" y2="' + yB + '" stroke="' + ink + '" stroke-width="2.5"/>';
    }
    if (run !== 0) {
      shapes += '<line x1="' + px1 + '" y1="' + py1 + '" x2="' + cx + '" y2="' + py1 + '" stroke="' + blue + '" stroke-width="3" stroke-dasharray="5 3"/>';
      shapes += text((px1 + cx) / 2, py1 + (rise >= 0 ? 16 : -8), 'run ' + fmtSignedNum(run), 12);
    }
    if (rise !== 0) {
      shapes += '<line x1="' + cx + '" y1="' + py1 + '" x2="' + cx + '" y2="' + cy + '" stroke="' + teal + '" stroke-width="3" stroke-dasharray="5 3"/>';
      shapes += text(cx + (run >= 0 ? 28 : -28), (py1 + cy) / 2 + 4, 'rise ' + fmtSignedNum(rise), 12);
    }
    if (g.hasP2 && (curX !== g.x2 || curY !== g.y2)) {
      shapes += '<circle cx="' + toX(g.x2) + '" cy="' + toY(g.y2) + '" r="7" fill="none" stroke="' + blue + '" stroke-width="2" stroke-dasharray="3 2"/>';
    }
    shapes += dot(px1, py1, 6, teal);
    if (run !== 0 || rise !== 0) shapes += dot(cx, cy, 6, blue);
    if (showLine && g.yInt != null && g.yInt >= g.min && g.yInt <= g.max && g.min <= 0 && g.max >= 0) {
      shapes += '<circle cx="' + toX(0) + '" cy="' + toY(g.yInt) + '" r="5" fill="#fde68a" stroke="' + ink + '" stroke-width="2"/>';
    }
    shapes += rect(304, 24, 162, 168, '#f8fafc', 1.5);
    shapes += text(385, 48, 'Slope Triangle', 14);
    shapes += text(385, 74, 'Start (' + fmtSignedNum(g.x1) + ', ' + fmtSignedNum(g.y1) + ')', 13);
    shapes += text(385, 98, 'Now (' + fmtSignedNum(curX) + ', ' + fmtSignedNum(curY) + ')', 13);
    shapes += text(385, 126, 'run Δx = ' + fmtSignedNum(run), 13);
    shapes += text(385, 148, 'rise Δy = ' + fmtSignedNum(rise), 13);
    shapes += text(385, 174, g.yInt != null ? 'y-int b = ' + fmtSignedNum(g.yInt) : 'vertical line', 12);
    return picture(480, 286, shapes);
  }
  function ineqMeta(spec) {
    var vName = spec.variable || 'x';
    var rawOp = String(spec.op || '<').trim();
    var op = rawOp === '<=' ? '≤' : rawOp === '>=' ? '≥' : rawOp;
    if (op !== '<' && op !== '≤' && op !== '>' && op !== '≥') op = '<';
    var boundary = Number(spec.boundary);
    if (!isFinite(boundary)) boundary = 0;
    var lo = spec.min != null ? Number(spec.min) : Math.min(-6, Math.floor(boundary) - 4);
    var hi = spec.max != null ? Number(spec.max) : Math.max(6, Math.ceil(boundary) + 4);
    if (hi <= lo) { lo = -6; hi = 6; }
    var origin = (lo <= 0 && hi >= 0) ? 0 : Math.round((lo + hi) / 2);
    var closed = op === '≤' || op === '≥';
    var right = op === '>' || op === '≥';
    return { vName: vName, op: op, boundary: boundary, min: lo, max: hi, origin: origin, closed: closed, right: right };
  }
  function inequalitySvg(spec, pos, circleType, rayDir) {
    var m = ineqMeta(spec);
    var left = 32, rightEdge = 448, span = m.max - m.min;
    var px = (rightEdge - left) / span;
    function toX(v) { return Math.round((left + (v - m.min) * px) * 10) / 10; }
    var shapes = text(240, 26, escText(m.vName + ' ' + m.op + ' ' + fmtSignedNum(m.boundary)), 17);
    shapes += line(left, 76, rightEdge, 76, 2.5);
    shapes += '<polygon points="20,76 32,70 32,82" fill="' + ink + '"/><polygon points="460,76 448,70 448,82" fill="' + ink + '"/>';
    var step = span <= 16 ? 1 : 2;
    for (var i = m.min; i <= m.max; i += step) {
      var tx = toX(i);
      shapes += line(tx, 68, tx, 84, i === 0 ? 3.5 : 1.8);
      shapes += text(tx, 108, fmtSignedNum(i), span > 14 ? 12 : 13);
    }
    var bx = toX(pos);
    if (rayDir === 1) {
      shapes += '<line x1="' + bx + '" y1="76" x2="26" y2="76" stroke="' + teal + '" stroke-width="6"/>';
      shapes += '<polygon points="16,76 34,67 34,85" fill="' + teal + '"/>';
    } else if (rayDir === 2) {
      shapes += '<line x1="' + bx + '" y1="76" x2="454" y2="76" stroke="' + teal + '" stroke-width="6"/>';
      shapes += '<polygon points="464,76 446,67 446,85" fill="' + teal + '"/>';
    }
    if (circleType === 1) {
      shapes += '<circle cx="' + bx + '" cy="76" r="8.5" fill="#ffffff" stroke="' + teal + '" stroke-width="3.5"/>';
    } else if (circleType === 2) {
      shapes += '<circle cx="' + bx + '" cy="76" r="8.5" fill="' + teal + '" stroke="' + ink + '" stroke-width="2"/>';
    } else {
      shapes += '<circle cx="' + bx + '" cy="76" r="8.5" fill="#ffffff" stroke="' + blue + '" stroke-width="2" stroke-dasharray="3 2"/>';
    }
    shapes += text(bx, 54, fmtSignedNum(pos), 13);
    return picture(480, 128, shapes);
  }
  function chipsSvg(pos, neg, pairsCount) {
    var shapes = rect(10, 10, 460, 146, '#f8fafc', 1.5);
    var pCount = Math.min(pairsCount, pos, neg);
    var remPos = pos - pCount, remNeg = neg - pCount;
    shapes += text(115, 30, 'Zero pairs (' + pCount + ' = 0)', 13);
    shapes += line(222, 18, 222, 148, 1.5);
    shapes += text(346, 30, 'Remaining chips', 13);
    var pairCols = Math.min(pCount, 6);
    for (var p = 0; p < pairCols; p++) {
      var px = 30 + p * 32;
      shapes += rect(px - 13, 42, 26, 76, '#eef2f7', 1.2);
      shapes += '<circle cx="' + px + '" cy="60" r="11" fill="#fde68a" stroke="' + ink + '" stroke-width="1.5"/>' + text(px, 65, '+', 14);
      shapes += '<circle cx="' + px + '" cy="98" r="11" fill="#fecaca" stroke="' + ink + '" stroke-width="1.5"/>' + text(px, 103, '−', 14);
      shapes += '<line x1="' + (px - 11) + '" y1="45" x2="' + (px + 11) + '" y2="115" stroke="' + ink + '" stroke-width="1.5" stroke-dasharray="3 2"/>';
    }
    if (pCount > 6) shapes += text(115, 138, '+ ' + (pCount - 6) + ' more pairs', 12);
    var rx0 = 248, idx = 0;
    function drawRem(count, isPos) {
      for (var k = 0; k < Math.min(count, 12); k++, idx++) {
        var cx = rx0 + (idx % 6) * 34;
        var cy = 62 + Math.floor(idx / 6) * 40;
        shapes += '<circle cx="' + cx + '" cy="' + cy + '" r="13" fill="' + (isPos ? '#fde68a' : '#fecaca') + '" stroke="' + ink + '" stroke-width="2"/>';
        shapes += text(cx, cy + 5, isPos ? '+' : '−', 16);
      }
    }
    drawRem(remPos, true);
    drawRem(remNeg, false);
    if (remPos === 0 && remNeg === 0) shapes += text(346, 86, '0 remaining', 15);
    return picture(480, 166, shapes);
  }
  function fmtAlgX(coeff, vName) {
    if (coeff === 0) return '0';
    if (coeff === 1) return vName;
    if (coeff === -1) return '−' + vName;
    return fmtSignedNum(coeff) + vName;
  }
  function fmtBinTerm(n) {
    return n < 0 ? '− ' + Math.abs(n) : '+ ' + Math.abs(n);
  }
  function uniqueOpts(list) {
    var out = [];
    list.forEach(function (v) {
      var s = String(v);
      if (out.indexOf(s) < 0) out.push(s);
    });
    return out;
  }
  function distributiveSvg(spec, picks) {
    var vName = spec.variable || 'x';
    var a = Number(spec.a); if (!isFinite(a) || a === 0) a = 2;
    var b = Number(spec.b); if (!isFinite(b)) b = 3;
    var coef = Number(spec.coef); if (!isFinite(coef) || coef === 0) coef = 1;
    if (!spec.binomial) {
      var shapes = text(240, 24, escText(fmtSignedNum(a) + '(' + fmtAlgX(coef, vName) + ' ' + fmtBinTerm(b) + ')'), 17);
      shapes += text(172, 54, escText(fmtAlgX(coef, vName)), 15) + text(352, 54, escText(fmtBinTerm(b)), 15);
      shapes += text(54, 108, escText(fmtSignedNum(a)), 16);
      shapes += rect(84, 66, 176, 76, picks[0] ? '#e2f5ee' : '#ffffff', 2);
      shapes += rect(260, 66, 184, 76, picks[1] ? '#dbeafe' : '#ffffff', 2);
      shapes += text(172, 110, escText(picks[0] || '?'), 17);
      shapes += text(352, 110, escText(picks[1] || '?'), 17);
      return picture(480, 162, shapes);
    }
    var bShapes = text(240, 24, escText('(' + vName + ' ' + fmtBinTerm(a) + ')(' + vName + ' ' + fmtBinTerm(b) + ')'), 17);
    bShapes += text(180, 52, escText(vName), 15) + text(350, 52, escText(fmtBinTerm(b)), 15);
    bShapes += text(56, 98, escText(vName), 15) + text(56, 164, escText(fmtBinTerm(a)), 15);
    bShapes += rect(92, 62, 174, 64, picks[0] ? '#e2f5ee' : '#ffffff', 2);
    bShapes += rect(266, 62, 168, 64, picks[1] ? '#dbeafe' : '#ffffff', 2);
    bShapes += rect(92, 126, 174, 64, picks[2] ? '#dbeafe' : '#ffffff', 2);
    bShapes += rect(266, 126, 168, 64, picks[3] ? '#fef3c7' : '#ffffff', 2);
    bShapes += text(179, 100, escText(picks[0] || '?'), 16);
    bShapes += text(350, 100, escText(picks[1] || '?'), 16);
    bShapes += text(179, 164, escText(picks[2] || '?'), 16);
    bShapes += text(350, 164, escText(picks[3] || '?'), 16);
    return picture(480, 206, bShapes);
  }
  function medianOf(arr) {
    var n = arr.length;
    if (!n) return 0;
    var mid = Math.floor(n / 2);
    return n % 2 ? arr[mid] : Math.round(((arr[mid - 1] + arr[mid]) / 2) * 100) / 100;
  }
  function dataStats(rawValues) {
    var raw = (Array.isArray(rawValues) && rawValues.length >= 3 ? rawValues : [2, 4, 4, 6, 7, 8, 9])
      .map(function (v) { return Number(v); })
      .filter(function (v) { return isFinite(v); })
      .slice(0, 15);
    if (raw.length < 3) raw = [2, 4, 4, 6, 7, 8, 9];
    var sorted = raw.slice().sort(function (x, y) { return x - y; });
    var n = sorted.length;
    var half = Math.floor(n / 2);
    var lower = sorted.slice(0, half);
    var upper = sorted.slice(n % 2 ? half + 1 : half);
    var min = sorted[0], max = sorted[n - 1];
    var med = medianOf(sorted);
    var q1 = medianOf(lower);
    var q3 = medianOf(upper);
    var mean = Math.round((raw.reduce(function (s, v) { return s + v; }, 0) / n) * 10) / 10;
    var unsortedMid = raw[Math.floor(n / 2)];
    return { raw: raw, sorted: sorted, min: min, q1: q1, median: med, q3: q3, max: max, iqr: Math.round((q3 - q1) * 100) / 100, mean: mean, unsortedMid: unsortedMid };
  }
  function dataPlotSvg(spec, stats, isSorted, medVal, showBox) {
    var lo = Math.floor(stats.min) - 1;
    var hi = Math.ceil(stats.max) + 1;
    var span = Math.max(2, hi - lo);
    var left = 36, right = 444, px = (right - left) / span;
    function toX(v) { return Math.round((left + (v - lo) * px) * 10) / 10; }
    var listText = (isSorted ? 'Sorted: ' : 'Data: ') + (isSorted ? stats.sorted : stats.raw).map(fmtSignedNum).join(', ');
    var shapes = text(240, 20, escText(listText.slice(0, 56)), 13);
    if (showBox) {
      var xMin = toX(stats.min), xQ1 = toX(stats.q1), xMed = toX(stats.median), xQ3 = toX(stats.q3), xMax = toX(stats.max);
      shapes += line(xMin, 58, xQ1, 58, 2.5) + line(xQ3, 58, xMax, 58, 2.5);
      shapes += line(xMin, 46, xMin, 70, 2.5) + line(xMax, 46, xMax, 70, 2.5);
      shapes += rect(xQ1, 42, Math.max(2, xQ3 - xQ1), 32, '#e2f5ee', 2.5);
      shapes += '<line x1="' + xMed + '" y1="42" x2="' + xMed + '" y2="74" stroke="' + teal + '" stroke-width="4"/>';
      shapes += text(xMin, 38, 'Min', 11) + text(xQ1, 86, 'Q1', 11) + text(xMed, 38, 'Med', 11) + text(xQ3, 86, 'Q3', 11) + text(xMax, 38, 'Max', 11);
    } else if (medVal != null) {
      var mx = toX(medVal);
      shapes += '<line x1="' + mx + '" y1="36" x2="' + mx + '" y2="146" stroke="' + teal + '" stroke-width="2.5" stroke-dasharray="4 3"/>';
      shapes += text(mx, 34, 'Med ' + fmtSignedNum(medVal), 12);
    }
    var counts = Object.create(null);
    stats.sorted.forEach(function (v) {
      var key = String(v);
      counts[key] = (counts[key] || 0) + 1;
      var dy = 138 - (counts[key] - 1) * 14;
      shapes += dot(toX(v), Math.max(92, dy), 5.5, blue);
    });
    shapes += line(left, 150, right, 150, 2.5);
    var step = span <= 14 ? 1 : span <= 28 ? 2 : 5;
    for (var t = lo; t <= hi; t += step) {
      var tx = toX(t);
      shapes += line(tx, 144, tx, 156, 2);
      shapes += text(tx, 174, fmtSignedNum(t), 12);
    }
    if (spec.label) shapes += text(240, 192, escText(String(spec.label).slice(0, 36)), 12);
    return picture(480, 200, shapes);
  }
  function pythagoreanSvg(spec, sqLevel) {
    var a = Math.max(1, Number(spec.a) || 3);
    var b = Math.max(1, Number(spec.b) || 4);
    var c = spec.c != null && isFinite(Number(spec.c)) && Number(spec.c) > 0
      ? Number(spec.c)
      : Math.round(Math.sqrt(a * a + b * b) * 100) / 100;
    var find = spec.find === 'a' || spec.find === 'b' ? spec.find : 'c';
    var ratio = Math.max(0.55, Math.min(1.85, a / b));
    var va = ratio, vb = 1;
    var scale = Math.min(190 / (2 * va + vb), 175 / (va + 2 * vb));
    var lenA = Math.round(va * scale);
    var lenB = Math.round(vb * scale);
    var totalW = 2 * lenA + lenB, totalH = lenA + 2 * lenB;
    var ox = Math.round((480 - totalW) / 2 + lenA);
    var oy = Math.round((256 - totalH) / 2 + lenA + lenB);
    var ax = ox, ay = oy - lenA;
    var bx = ox + lenB, by = oy;
    var shapes = '';
    if (sqLevel >= 1) {
      shapes += rect(ox - lenA, ay, lenA, lenA, '#e2f5ee', 2);
      shapes += text(ox - lenA / 2, ay + lenA / 2 + 5, find === 'a' ? 'a² = ?' : 'a² = ' + (a * a), 13);
    }
    if (sqLevel >= 2) {
      shapes += rect(ox, oy, lenB, lenB, '#dbeafe', 2);
      shapes += text(ox + lenB / 2, oy + lenB / 2 + 5, find === 'b' ? 'b² = ?' : 'b² = ' + (b * b), 13);
    }
    if (sqLevel >= 3) {
      var cx1 = bx + lenA, cy1 = by - lenB;
      var cx2 = ax + lenA, cy2 = ay - lenB;
      shapes += '<polygon points="' + ax + ',' + ay + ' ' + bx + ',' + by + ' ' + cx1 + ',' + cy1 + ' ' + cx2 + ',' + cy2 + '" fill="#fef3c7" stroke="' + ink + '" stroke-width="2"/>';
      shapes += text(Math.round((ax + bx + cx1 + cx2) / 4), Math.round((ay + by + cy1 + cy2) / 4) + 5, find === 'c' ? 'c² = ?' : 'c² = ' + Math.round(c * c * 100) / 100, 13);
    }
    shapes += '<polygon points="' + ox + ',' + oy + ' ' + ax + ',' + ay + ' ' + bx + ',' + by + '" fill="#ffffff" stroke="' + ink + '" stroke-width="3"/>';
    shapes += rect(ox, oy - 12, 12, 12, 'none', 1.5);
    shapes += text(ox - 14, (oy + ay) / 2 + 5, find === 'a' ? 'a = ?' : String(a), 14);
    shapes += text((ox + bx) / 2, oy + 18, find === 'b' ? 'b = ?' : String(b), 14);
    shapes += text((ax + bx) / 2 + 12, (ay + by) / 2 - 4, find === 'c' ? 'c = ?' : String(c), 14);
    return picture(480, 260, shapes);
  }
  function pairs(top, bottom) {
    var shapes = '';
    for (var i = 0; i < 13; i++) {
      var x = 24 + 36 * i;
      if (i < Math.min(top, bottom)) shapes += rect(x - 16, 5, 32, 82, '#e2f5ee');
      shapes += dot(x, 26, 12, i < top ? teal : 'white') + dot(x, 66, 12, i < bottom ? blue : 'white');
    }
    return picture(480, 92, shapes);
  }
  function strip(y, parts, filled, height, color) {
    var w = 456 / parts, shapes = '';
    for (var i = 0; i < parts; i++) shapes += rect(12 + w * i, y, w, height, i < filled ? color : 'white', 2);
    return shapes;
  }
  function bars(spec, state) {
    var shapes = '', y = 8;
    spec.bars.forEach(function (bar, i) {
      var color = i ? '#bed9ff' : '#95dfcb';
      shapes += strip(y, bar[1], bar[0], 24, color) + strip(y + 31, spec.parts, state[i] || 0, 35, i ? blue : teal);
      y += 86;
    });
    return picture(480, y - 12, shapes);
  }
  function joinBars(spec, state) {
    var w = 456 / spec.parts, shapes = strip(5, spec.parts, state[0], 37, teal);
    for (var i = 0; i < state[1]; i++) {
      var x = 12 + w * (spec.subtract ? state[0] - 1 - i : state[0] + i);
      shapes += rect(x, 5, w, 37, spec.subtract ? 'white' : '#bed9ff', 2);
      if (spec.subtract) shapes += line(x + 4, 9, x + w - 4, 38, 3) + line(x + 4, 38, x + w - 4, 9, 3);
      else shapes += dot(x + w / 2, 23, 4, ink);
    }
    return picture(480, 48, shapes);
  }
  function grid(groups, count) {
    // Use 5×5 quarters, 5×1 twentieths or complete rows. The area
    // in each region must be a whole number of individual squares.
    var area = groups ? 100 / groups : 1;
    var width = area === 25 ? 5 : Math.min(area, 10), height = area / width;
    var shapes = '', outlines = '';
    for (var i = 0; i < 100 / area; i++) {
      var x = 5 + (i * width % 10) * 20;
      var y = 5 + Math.floor(i * width / 10) * height * 20;
      for (var n = 0; n < area; n++) {
        shapes += rect(x + (n % width) * 20, y + Math.floor(n / width) * 20, 20, 20, i < count ? '#69c7ae' : 'white', 1);
        if (i < count) shapes += dot(x + (n % width) * 20 + 10, y + Math.floor(n / width) * 20 + 10, 3, ink);
      }
      if (groups) outlines += rect(x, y, 20 * width, 20 * height, 'none', 3.5);
    }
    return picture(210, 210, shapes + outlines);
  }

  // A move contains a new array of numbers. Keeping the old one intact
  // makes undo work for a single dot, an entire deal or a choice of sign.
  function task(spec, state) {
    var rows = [], guide, readout, cue = '', talk, drawing, joined, equation;
    var a = state[0] || 0, b = state[1] || 0;
    function row(label, moves, dots) {
      rows.push({ label: label, moves: moves, dots: dots });
    }
    function move(title, next, selected) {
      return { title: title, next: next, selected: selected };
    }
    function set(index, value) {
      var next = state.slice();
      while (next.length <= index) next.push(0);
      next[index] = value;
      return next;
    }
    function adjust(index, amount, max, title) {
      var n = (state[index] || 0) + amount;
      return move(title || (amount < 0 ? '−' : '+') + Math.abs(amount), n >= 0 && n <= max ? set(index, n) : null);
    }
    function adjustRange(index, amount, minVal, maxVal, title) {
      var n = (state[index] || 0) + amount;
      return move(title || (amount < 0 ? '−' : '+') + Math.abs(amount), n >= minVal && n <= maxVal ? set(index, n) : null);
    }
    function choose(label, index, options) {
      row(label, options.map(function (title, i) {
        var active = state[index] === i + 1;
        return move(title, set(index, active ? 0 : i + 1), active);
      }));
    }
    function signed(n) { return n < 0 ? '− ' + Math.abs(n) : '+ ' + n; }
    function sum(values) { return values.reduce(function (n, count) { return n + count; }, 0); }

    if (spec.kind === 'frame') {
      var ten = spec.pattern.length === 10, divider = ten ? 5 : 2;
      guide = 'Look at the pattern. Cover it and choose spaces to put the dots back. Choose again to clear a space.';
      for (var start = 0; start < spec.pattern.length; start += 5) {
        var spaces = [];
        for (var i = start; i < start + 5; i++) {
          spaces.push(move('Space ' + (i - start + 1), set(i, state[i] ? 0 : 1), !!state[i]));
          if (!cue && !!state[i] !== (spec.pattern[i] === '1')) {
            var where = ten ? (i < 5 ? 'top row' : 'bottom row') : (i < 2 ? 'left side' : 'right side');
            cue = 'Look again at the ' + where + '. Check which spaces have a dot and which are empty.';
          }
        }
        row(ten ? (start ? 'Bottom' : 'Top') : 'Your frame', spaces);
      }
      readout = (ten ? 'Top ' : 'Left ') + sum(state.slice(0, divider)) +
        (ten ? ' · Bottom ' : ' · Right ') + sum(state.slice(divider));
      talk = 'Point to each part. How can you tell the total without counting every dot again?';
      equation = sum(state.slice(0, divider)) + ' + ' + sum(state.slice(divider)) + ' = ?';
    } else if (spec.kind === 'pairs') {
      guide = 'Build a row of ' + spec.top + ' and a row of ' + spec.bottom + '. You can add a pair at a time.';
      row('Both rows', [move('Add a pair', Math.max(a, b) < 13 ? [a + 1, b + 1] : null)]);
      row('Top', [adjust(0, -1, 13), adjust(0, 1, 13)]);
      row('Bottom', [adjust(1, -1, 13), adjust(1, 1, 13)]);
      drawing = pairs(a, b);
      readout = 'Top ' + a + ' · Bottom ' + b + ' · Pairs ' + Math.min(a, b) + ' · Unpaired ' + Math.abs(a - b);
      if (!(a === spec.top && b === spec.bottom || a === spec.bottom && b === spec.top)) {
        cue = a === b && spec.top !== spec.bottom ? 'You made a double. Which row needs to be longer?' :
          'Match one number in the problem to each row. Check the filled dots in each row separately.';
      }
      talk = a === b ? 'How many dots does each pair have? Count by twos.' : 'Count the pairs by twos. What still needs a partner?';
      var pair = Math.min(a, b);
      equation = pair + ' + ' + pair + (a === b ? '' : ' + 1') + ' = ?';
    } else if (spec.kind === 'line') {
      var bounds = lineBounds(spec);
      var bm = bounds.benchmark;
      var bmLabel = bm != null ? (bm < 0 ? '−' + Math.abs(bm) : String(bm)) : '10';
      var startLabel = spec.start < 0 ? '−' + Math.abs(spec.start) : String(spec.start);
      var marked = state.length > 1, at = spec.start + a + b, goal = spec.distance;
      var atLabel = at < 0 ? '−' + Math.abs(at) : String(at);
      var midVal = spec.start + a;
      var midLabel = midVal < 0 ? '−' + Math.abs(midVal) : String(midVal);
      guide = 'Start at ' + startLabel + '. ' + (spec.ones ? 'Count on one space at a time.' :
        'Move ' + Math.abs(goal) + ' spaces in all. Mark a stop at ' + bmLabel + ', then move the rest.');
      var change = marked ? b : a;
      var jumps = [move('Left 1', at > bounds.min ? set(+marked, change - 1) : null),
        move('Right 1', at < bounds.max ? set(+marked, change + 1) : null)];
      if (!spec.ones) jumps.push(marked ? move('Move the stop', [a]) : move('Mark my stop', a ? [a, 0] : null));
      if (!bounds.classic && (Math.abs(goal) >= 10 || spec.allowTens)) {
        jumps.push(move('Left 10', at - 10 >= bounds.min ? set(+marked, change - 10) : null));
        jumps.push(move('Right 10', at + 10 <= bounds.max ? set(+marked, change + 10) : null));
      }
      row('Change the jump', jumps);
      drawing = numberLine(spec, a, b, marked);
      readout = 'Start ' + startLabel + ' → ' + signed(a) + (marked ? ' to ' + midLabel + ' → ' + signed(b) : '') + '. Now on ' + atLabel + '.';
      equation = startLabel + ' ' + signed(a) + (spec.ones ? '' : ' = ' + bmLabel + '.  ' + bmLabel + ' ' + signed(b)) + ' = ?';
      if (!spec.ones && (!marked || spec.start + a !== bm)) cue = marked ?
        'Move the stop. Count only the gaps from the start to ' + bmLabel + '.' : 'Move to ' + bmLabel + ' and mark your stop before you finish.';
      else if (a + b !== goal) {
        cue = change * goal < 0 ? (goal < 0 ? 'Taking away moves left.' : 'Adding moves right.') :
          spec.ones ? 'Start at zero jumps. Count one for each gap you cross.' :
          'The first jump used part of the distance. How much is left after that jump?';
      }
      talk = spec.ones ? 'Why is the starting point jump zero? Say the landing numbers.' :
        'Show the two distances. Why do they make the whole distance in the problem?';
    } else if (spec.kind === 'groups') {
      var share = spec.mode === 'share', fit = spec.mode === 'fit', size = spec.size;
      var groups = share && !state.length ? Array(size).fill(0) : state;
      var left = spec.total - sum(groups);
      guide = share ? 'Deal all ' + spec.total + ' counters to ' + size + ' groups. Make the shares equal.' :
        fit ? 'Fit all ' + spec.total + ' counters into as few groups as possible. Each holds up to ' + size + '.' :
        'Build as many groups of ' + size + ' as you can. Leave any extras in the pile.';
      guide += ' Use −1 to put a counter back.';
      row('Pile · ' + left, share ? [
        move('Deal one to each', left >= size ? groups.map(function (n) { return n + 1; }) : null)
      ] : [
        move('New group of 1', left ? groups.concat(1) : null),
        move('New group of ' + size, left >= size ? groups.concat(size) : null)
      ], left);
      groups.forEach(function (count, i) {
        function changeGroup(n) {
          var next = groups.slice();
          if (!share && !n) next.splice(i, 1);
          else next[i] = n;
          return next;
        }
        row('Group ' + (i + 1) + ' · ' + count, [
          move('−1', count ? changeGroup(count - 1) : null),
          move('+1', left && (share || count < size) ? changeGroup(count + 1) : null)
        ], count);
      });
      readout = left + ' in the pile. ' + (groups.length ? 'Group sizes in order · ' + groups.join(', ') + '.' : 'No groups yet.');
      if (share) {
        if (Math.max.apply(null, groups) - Math.min.apply(null, groups) > (left ? 1 : 0)) {
          cue = 'Compare the largest and smallest shares. Return a counter from a larger share and give it to a smaller one.';
        } else if (left) cue = 'Keep sharing the pile. Every counter needs a group.';
        talk = 'Point to just one share. How can you check that all the shares together make the original pile?';
        equation = size + ' × ? = ' + spec.total;
      } else if (fit) {
        if (groups.some(function (n) { return n > size; })) cue = 'Check each group against its limit of ' + size + '.';
        else if (left) cue = 'Every counter needs space. Look for an open spot or start one more group.';
        else if (groups.length > Math.ceil(spec.total / size)) cue = 'Could the smallest group fit into the open spots in other groups?';
        talk = 'If you took away one group, would everyone or everything still fit? How can you tell?';
        var empty = groups.length * size - spec.total;
        equation = '? × ' + size + (empty ? ' − ' + empty : '') + ' = ' + spec.total;
        if (empty) talk += ' Count the empty spots too.';
      } else {
        if (groups.some(function (n) { return n !== size; })) cue = 'Check each group against ' + size +
          '. Complete a short group or return its counters to the pile.';
        else if (left >= size) cue = 'Compare the pile with the size of one group. Can you make another full group?';
        talk = 'What does one group stand for? Why can you stop here?';
        equation = '? × ' + size + (left ? ' + ' + left : '') + ' = ' + spec.total;
      }
    } else if (spec.kind === 'bars') {
      var unit = spec.parts;
      guide = 'Match the length of each light bar on the strip below it. Each lower strip has ' + unit + ' equal pieces.';
      var lengths = [];
      spec.bars.forEach(function (bar, index) {
        var n = state[index] || 0, fraction = bar.join('/');
        row('Match ' + fraction, [adjust(index, -1, unit), adjust(index, 1, unit)]);
        lengths.push(fraction + ' → ' + n + '/' + unit);
        if (!cue && n * bar[1] !== unit * bar[0]) cue = 'Compare the right ends of the shaded lengths for ' + fraction +
          '. Your strip is ' + (n * bar[1] < unit * bar[0] ? 'too short.' : 'too long.') + ' The whole must stay the same size.';
      });
      readout = lengths.join(' · ');
      drawing = bars(spec, state);
      equation = (spec.bars.length === 1 ? spec.bars[0].join('/') :
        a + '/' + unit + (spec.subtract ? ' − ' : ' + ') + b + '/' + unit) + ' = ?/' + unit;
      if (spec.bars.length === 1) talk = 'How did the piece count change while the shaded length stayed the same?';
      else {
        if (!cue) joined = joinBars(spec, state);
        talk = (spec.subtract ? 'The crosses show the pieces taken away. Count what remains.' :
          'The dotted pieces join the first amount. Count both parts.') + ' Why does the piece size stay the same?';
      }
    } else if (spec.kind === 'grid') {
      var g = spec.groups, limit = g || 100;
      guide = 'Show ' + spec.given + ' on a grid of 100. ' + (g ? 'Each outlined group is one of ' + g + ' equal parts.' :
        'Each row holds ten squares. Each square is one hundredth.');
      row(g ? 'Groups' : 'Squares', g ? [adjust(0, -1, g), adjust(0, 1, g)] :
        [adjust(0, -10, limit), adjust(0, -1, limit), adjust(0, 1, limit), adjust(0, 10, limit)]);
      drawing = grid(g, a);
      readout = g ? a + ' of ' + g + ' groups shaded.' :
        'Full rows ' + Math.floor(a / 10) + ' · Extra squares ' + a % 10 + ' · Shaded ' + a + ' of 100.';
      if (a * 100 !== limit * spec.amount) cue = g ? 'Use the top number of the fraction to decide how many outlined groups to shade.' :
        spec.mode === 'percent' ? 'Percent tells how many out of 100. Count ten for each full row, then count the single squares.' :
        'The first digit after the point counts rows of ten. The second counts single squares. An empty place means zero.';
      talk = g ? 'How many squares are in one group? Use the shaded groups to find the number out of 100.' :
        spec.mode === 'percent' ? 'Point to the full rows and extra squares. How do those counts name the tenths and hundredths?' :
        'What does one square mean as a percent? Count the shaded squares.';
      equation = spec.given + ' = ' + (g ? '(' + a + ' × ' + (100 / g) + ')' : a) + '/100 = ' +
        (spec.mode === 'percent' ? '? as a decimal' : '?%');
    } else if (spec.kind === 'story') {
      var signs = ['+', '−', '×', '÷'];
      var signToCode = { '+': 1, '−': 2, '-': 2, '×': 3, '*': 3, '÷': 4, '/': 4 };
      var schema = spec.schema || (spec.share ? 'combine_share' : 'groups_take');
      var schemaOps = {
        combine_share: [1, 4],
        groups_take: [3, 2],
        groups_add: [3, 1],
        diff_share: [2, 4],
        add_compare: [1, 1],
        mult_compare: [3, 1]
      };
      var expectedOps = Array.isArray(spec.ops) && spec.ops.length === 2
        ? spec.ops.map(function (op) { return typeof op === 'number' ? op : (signToCode[op] || 1); })
        : (schemaOps[schema] || [3, 2]);
      var op1 = expectedOps[0], op2 = expectedOps[1];
      var op1Sym = signs[op1 - 1], op2Sym = signs[op2 - 1];
      var clues = Array.isArray(spec.clues) && spec.clues.length ? spec.clues
        : (Array.isArray(spec.values) ? spec.values.map(function (v, idx) {
          return String(v) + (spec.units && spec.units[idx] ? ' ' + spec.units[idx] : '');
        }) : []);
      var lastIdx = spec.last != null ? spec.last : Math.max(0, clues.length - 1);
      var hasSkip = spec.skip != null && spec.skip >= 0;
      guide = (hasSkip ? 'Set aside one detail. ' : '') + 'Pick the quantity for the last step. Choose a sign for each step.';
      if (hasSkip) choose('Set aside', 0, clues);
      choose('Use last', hasSkip ? 1 : 0, clues);
      var namedSigns = ['+ Add', '− Subtract', '× Multiply', '÷ Divide'];
      choose('First sign', hasSkip ? 2 : 1, namedSigns);
      choose('Last sign', hasSkip ? 3 : 2, namedSigns);
      var pickSkip = hasSkip ? (state[0] || 0) : 0;
      var pickLast = hasSkip ? (state[1] || 0) : (state[0] || 0);
      var pickOp1 = hasSkip ? (state[2] || 0) : (state[1] || 0);
      var pickOp2 = hasSkip ? (state[3] || 0) : (state[2] || 0);
      var parts = clues.filter(function (_, i) { return (!hasSkip || i + 1 !== pickSkip) && i + 1 !== pickLast; });
      var firstSign = signs[pickOp1 - 1] || '?', lastSign = signs[pickOp2 - 1] || '?';
      var validPicks = pickLast && (!hasSkip || (pickSkip && pickSkip !== pickLast));
      readout = validPicks ? 'First · ' + parts[0] + ' ' + firstSign + ' ' + parts[1] +
        '. Then · total ' + lastSign + ' ' + clues[pickLast - 1] + '.' :
        (hasSkip ? 'Set aside · ' + (clues[pickSkip - 1] || '?') + '. ' : '') +
        'Use last · ' + (clues[pickLast - 1] || '?') +
        '. Signs · ' + firstSign + ' then ' + lastSign + (hasSkip && pickSkip && pickSkip === pickLast ? '. Choose two different details.' : '');
      var firstOpCues = {
        1: schema === 'add_compare' ? 'Compare the two amounts by joining the baseline and the extra part.' : 'The two parts make one total. Which sign joins them?',
        2: schema === 'add_compare' ? 'Find the difference between the two amounts first. Which sign compares how much less?' : 'Start with the whole and remove the unusable part first. Which sign subtracts?',
        3: schema === 'mult_compare' ? 'Times as many means scaling up in equal groups. Which sign multiplies?' : 'How can you count the same amount once for every group?',
        4: 'Split the starting amount into equal shares first. Which sign divides?'
      };
      var lastOpCues = {
        1: schema === 'add_compare' || schema === 'mult_compare' ? 'Now join the compared quantity with the other amount. Which sign adds?' : 'Which sign adds the extra amount to your first total?',
        2: 'Which sign takes away the part that was used?',
        3: 'Which sign multiplies your first result by the number of groups?',
        4: 'Choose the sign for sharing a total equally.'
      };
      if (!validPicks) cue = hasSkip ? 'One detail stays out. A different detail acts on the total at the end.' : 'Choose which quantity acts on your first result in the last step.';
      else if (hasSkip && pickSkip !== spec.skip + 1) cue = 'Would changing the detail you set aside change the answer? Keep every detail that matters.';
      else if (pickLast !== lastIdx + 1) cue = op2 === 4 ? 'What tells how many shares you need after you find the total?' :
        op2 === 1 ? 'Which quantity joins the result in the final step?' :
        'Which quantity changes after you count everything in the groups?';
      else if (pickOp1 !== op1) cue = firstOpCues[op1] || 'Check which operation fits the first step.';
      else if (pickOp2 !== op2) cue = lastOpCues[op2] || 'Check which operation fits the final step.';
      talk = 'What does your first result count?' + (hasSkip ? ' Explain why the detail you set aside cannot change your answer.' : ' Explain why you chose each operation in order.');
      equation = '(' + spec.values[0] + ' ' + op1Sym + ' ' + spec.values[1] + ') ' + op2Sym + ' ' + spec.values[2] + ' = ?';
    } else if (spec.kind === 'reverse') {
      var first = spec.changes[0], last = spec.changes[1];
      var sameMag = Math.abs(first) === Math.abs(last);
      var options = sameMag
        ? [Math.abs(first), -Math.abs(first)]
        : [Math.abs(first), -Math.abs(first), Math.abs(last), -Math.abs(last)];
      guide = 'Work back from ' + spec.end + '. Choose two moves in the order you will use them.';
      choose('First move', 0, options.map(signed));
      choose('Next move', 1, options.map(signed));
      readout = 'End ' + spec.end + ' → ' + (a ? signed(options[a - 1]) : '?') + ' → ' +
        (b ? signed(options[b - 1]) : '?') + ' → Start';
      if (!a || options[a - 1] !== -last) cue = a && options[a - 1] === last ? 'That repeats the last change. Choose its opposite.' :
        'Which change happened last? Undo that amount first.';
      else if (!b || options[b - 1] !== -first) cue = 'You undid the last change. Now reverse the first change in the story.';
      talk = 'Trace the story forward from the missing start. Which moves cancel each other?';
      equation = spec.end + ' ' + signed(-last) + ' ' + signed(-first) + ' = ?';
    } else if (spec.kind === 'ratio') {
      var unitA = spec.unitA || 'first quantity', unitB = spec.unitB || 'second quantity';
      var targetScale = Math.max(1, Math.round(Number(spec.scale) || 1));
      var maxScale = Math.max(spec.maxScale || 8, targetScale + 2);
      var findB = spec.find !== 'a';
      var targetLabel = findB ? (targetScale * spec.a + ' ' + unitA) : (targetScale * spec.b + ' ' + unitB);
      guide = 'Scale the ratio ' + spec.a + ' to ' + spec.b + ' in equal jumps until you match ' + targetLabel + '.';
      row('Ratio jumps (×)', [adjust(0, -1, maxScale, '−1 group'), adjust(0, 1, maxScale, '+1 group')]);
      drawing = doubleNumberLine(spec, a);
      readout = 'Base ratio ' + spec.a + ' ' + unitA + ' : ' + spec.b + ' ' + unitB +
        '. Scaled ×' + a + ' → ' + (a * spec.a) + ' ' + unitA + ' : ' + (a * spec.b) + ' ' + unitB + '.';
      if (a === 0) cue = 'Start by building 1 ratio group, then add equal jumps on both lines together.';
      else if (a < targetScale) cue = 'Your line is still short of ' + targetLabel + '. Add another equal group on both lines.';
      else if (a > targetScale) cue = 'You went past ' + targetLabel + '. Step back one group so both lines match the target.';
      talk = 'Both number lines multiply by the same scale factor. Why must the top and bottom jump together?';
      equation = findB
        ? (spec.a + ' × ' + targetScale + ' = ' + (spec.a * targetScale) + ',  ' + spec.b + ' × ' + targetScale + ' = ?')
        : (spec.b + ' × ' + targetScale + ' = ' + (spec.b * targetScale) + ',  ' + spec.a + ' × ' + targetScale + ' = ?');
    } else if (spec.kind === 'balance') {
      var vName = spec.variable || 'x';
      var cInfo = parseBalanceCoeff(spec.a);
      var coeff = cInfo.val;
      var coeffLbl = cInfo.isFrac ? ('(' + cInfo.label + ')') : cInfo.label;
      var needStep2 = Math.abs(coeff - 1) > 1e-9;
      var konst = Number(spec.b) || 0;
      var rhs = Number(spec.c) || 0;
      var absB = Math.abs(konst);
      var step1Opts = ['\u2212 ' + absB, '+ ' + absB, '\u00f7 ' + coeffLbl, '\u00d7 ' + coeffLbl];
      var step2Opts = ['\u00f7 ' + coeffLbl, '\u00d7 ' + coeffLbl, '\u2212 ' + absB, '+ ' + absB];
      var right1Idx = konst > 0 ? 1 : (konst < 0 ? 2 : 0);
      var right2Idx = needStep2 ? 1 : 0;
      var termTxt = formatCoeffVar(cInfo, vName);
      var eqText = termTxt + (konst > 0 ? ' + ' + absB : konst < 0 ? ' \u2212 ' + absB : '') + ' = ' + fmtSignedNum(rhs);
      guide = 'Solve ' + eqText + '. Keep the balance scale level by applying the same inverse move to both sides.';
      if (konst !== 0) choose('Step 1 · Both sides', 0, step1Opts);
      if (needStep2) choose(konst !== 0 ? 'Step 2 · Both sides' : 'Step 1 · Both sides', konst !== 0 ? 1 : 0, step2Opts);
      var s1Pick = konst !== 0 ? (state[0] || 0) : 0;
      var s2Pick = needStep2 ? (konst !== 0 ? (state[1] || 0) : (state[0] || 0)) : 0;
      var s1Ok = konst === 0 || s1Pick === right1Idx;
      var s2Ok = !needStep2 || (s1Ok && s2Pick === right2Idx);
      drawing = balanceScaleSvg(spec, s1Ok, s2Ok);
      readout = eqText + (s1Pick ? ' \u2192 Step 1: ' + step1Opts[s1Pick - 1] + ' on both sides' : '') +
        (s2Pick ? ' \u2192 Step 2: ' + step2Opts[s2Pick - 1] + ' on both sides' : '') + '.';
      if (konst !== 0 && !s1Pick) cue = 'First undo the constant (' + (konst > 0 ? '+ ' + absB : '\u2212 ' + absB) + ') on both sides of the scale.';
      else if (konst !== 0 && s1Pick !== right1Idx) {
        cue = (s1Pick === 3 || s1Pick === 4)
          ? 'Undo the addition or subtraction term first before isolating ' + vName + '.'
          : 'That moves in the same direction as the constant. Choose the opposite operation on both sides.';
      } else if (needStep2 && !s2Pick) cue = 'Now ' + termTxt + ' equals ' + fmtSignedNum(rhs - konst) + '. How do you isolate one ' + vName + '?';
      else if (needStep2 && s2Pick !== right2Idx) cue = 'Divide both sides by ' + coeffLbl + ' to isolate ' + vName + '.';
      talk = 'Explain why each move must happen to both sides of the scale, and substitute your value back to check.';
      equation = eqText + (konst !== 0 ? '  \u2192  ' + termTxt + ' = ' + fmtSignedNum(rhs - konst) : '') +
        (needStep2 ? '  \u2192  ' + vName + ' = (' + fmtSignedNum(rhs - konst) + ' \u00f7 ' + coeffLbl + ') = ?' : '  \u2192  ' + vName + ' = ?');
    } else if (spec.kind === 'coordinate' && spec.m2 != null) {
      // Both rules must give the same result for the chosen input.
      var m1 = Number(spec.m[0]) / Number(spec.m[1]), m2 = Number(spec.m2);
      var b1 = Number(spec.b), b2 = Number(spec.b2);
      var testX = a, y1 = m1 * testX + b1, y2 = m2 * testX + b2;
      var right = 6, top = Math.max(m1 * right + b1, m2 * right + b2, 1) + 1;
      var bottom = Math.min(b1, b2, 0) - 1;
      var sx = function (x) { return 32 + x * 46; };
      var sy = function (y) { return 156 - (y - bottom) * 134 / (top - bottom); };
      var plot = line(sx(0), sy(0), sx(right), sy(0)) + line(sx(0), 16, sx(0), 156);
      for (var input = 0; input <= right; input++) plot += text(sx(input), 176, input, 13);
      plot += line(sx(0), sy(b1), sx(right), sy(m1 * right + b1), 3);
      plot += line(sx(0), sy(b2), sx(right), sy(m2 * right + b2), 1.5);
      plot += line(sx(testX), 16, sx(testX), 156, 1);
      plot += dot(sx(testX), sy(y1), 7, teal) + rect(sx(testX) - 4, sy(y2) - 4, 8, 8, '#fff');
      plot += text(394, 53, 'x = ' + testX) + text(394, 83, '● First y = ' + y1, 15) + text(394, 113, '□ Second y = ' + y2, 15);
      drawing = picture(480, 186, plot);
      guide = 'Change x until both lines give the same value for y.';
      row('Try a value of x', [adjust(0, -1, right, 'Decrease x'), adjust(0, 1, right, 'Increase x')]);
      readout = 'At x = ' + testX + ', the first rule gives ' + y1 + ' and the second gives ' + y2 + '.';
      if (y1 !== y2) cue = y1 < y2 ? 'The first line is lower. Try a larger x.' : 'The first line is higher. Try a smaller x.';
      talk = 'How do you know this point is on both lines?';
      equation = m1 + 'x ' + signed(b1) + ' = ' + m2 + 'x ' + signed(b2) + ' → x = ?';
    } else if (spec.kind === 'coordinate') {
      var cg = coordGeometry(spec);
      var cRun = state[0] || 0, cRise = state[1] || 0, cShow = state[2] || 0;
      var minRun = cg.min - cg.x1, maxRun = cg.max - cg.x1;
      var minRise = cg.min - cg.y1, maxRise = cg.max - cg.y1;
      guide = cg.hasP2
        ? 'Start at (' + fmtSignedNum(cg.x1) + ', ' + fmtSignedNum(cg.y1) + '). Build the slope triangle (run Δx and rise Δy) to (' + fmtSignedNum(cg.x2) + ', ' + fmtSignedNum(cg.y2) + '), then draw the line.'
        : 'Start at (' + fmtSignedNum(cg.x1) + ', ' + fmtSignedNum(cg.y1) + '). Step by run (Δx) and rise (Δy) to plot a second point on the line, then draw the line.';
      row('Run (Δx · left / right)', [
        adjustRange(0, -1, minRun, maxRun, 'Left 1'),
        adjustRange(0, 1, minRun, maxRun, 'Right 1')
      ]);
      row('Rise (Δy · down / up)', [
        adjustRange(1, -1, minRise, maxRise, 'Down 1'),
        adjustRange(1, 1, minRise, maxRise, 'Up 1')
      ]);
      row('Line', [move('Draw line through points', (cRun !== 0 || cRise !== 0) ? set(2, cShow ? 0 : 1) : null, !!cShow)]);
      drawing = coordinateSvg(spec, cRun, cRise, !!cShow);
      readout = 'Start (' + fmtSignedNum(cg.x1) + ', ' + fmtSignedNum(cg.y1) + ') → run ' + fmtSignedNum(cRun) +
        ', rise ' + fmtSignedNum(cRise) + ' → (' + fmtSignedNum(cg.x1 + cRun) + ', ' + fmtSignedNum(cg.y1 + cRise) + ').' +
        (cShow ? ' Line drawn.' : '');
      var exactSlope = cg.hasP2
        ? (cRun === cg.targetRun && cRise === cg.targetRise)
        : ((cRun !== 0 || cRise !== 0) && (cRise * cg.targetRun === cg.targetRise * cRun));
      if (cRun === 0 && cRise === 0) {
        cue = 'Start at (' + fmtSignedNum(cg.x1) + ', ' + fmtSignedNum(cg.y1) + '). Move horizontally (run Δx) and vertically (rise Δy) to plot the second point.';
      } else if (!exactSlope && cRun === cg.targetRise && cRise === cg.targetRun && cg.targetRise !== cg.targetRun) {
        cue = 'Check the order of rise and run. Run (Δx) moves left or right, and rise (Δy) moves up or down. Remember m = rise ÷ run.';
      } else if (!exactSlope) {
        cue = cg.hasP2
          ? 'Count horizontal spaces from ' + fmtSignedNum(cg.x1) + ' to ' + fmtSignedNum(cg.x2) + ' for run (Δx), then vertical spaces from ' + fmtSignedNum(cg.y1) + ' to ' + fmtSignedNum(cg.y2) + ' for rise (Δy).'
          : 'Check the ratio rise ÷ run so your second point stays on the line.';
      } else if (!cShow) {
        cue = 'Your slope triangle reaches the point. Select Draw line through points to check the line and y-intercept.';
      }
      talk = 'Point to the horizontal run (Δx) and vertical rise (Δy). How do those two lengths give the slope m = Δy ÷ Δx?';
      equation = 'm = Δy ÷ Δx = ' + fmtSignedNum(cRise) + ' ÷ ' + fmtSignedNum(cRun) + ' = ?' +
        (cg.yInt != null ? ',  y = ?x ' + fmtBinTerm(cg.yInt) : '');
    } else if (spec.kind === 'inequality') {
      var im = ineqMeta(spec);
      var iCircle = state[0] || 0;
      var iOff = state[1] || 0;
      var iDir = state[2] || 0;
      var iPos = im.origin + iOff;
      var iText = im.vName + ' ' + im.op + ' ' + fmtSignedNum(im.boundary);
      guide = 'Graph ' + iText + '. Choose open or closed circle, place the boundary at ' + fmtSignedNum(im.boundary) + ', and shade the solution ray.';
      choose('Boundary circle', 0, ['Open circle ○ (<, >)', 'Closed dot ● (≤, ≥)']);
      row('Boundary position', [
        adjustRange(1, -1, im.min - im.origin, im.max - im.origin, 'Left 1'),
        adjustRange(1, 1, im.min - im.origin, im.max - im.origin, 'Right 1')
      ]);
      choose('Shade ray', 2, ['Shade left ←', 'Shade right →']);
      drawing = inequalitySvg(spec, iPos, iCircle, iDir);
      readout = 'Boundary at ' + fmtSignedNum(iPos) + ' · ' +
        (iCircle === 1 ? 'Open circle' : iCircle === 2 ? 'Closed dot' : 'Circle not chosen') + ' · ' +
        (iDir === 1 ? 'Shaded left' : iDir === 2 ? 'Shaded right' : 'Ray not shaded') + '.';
      var wantCircle = im.closed ? 2 : 1;
      var wantDir = im.right ? 2 : 1;
      if (!iCircle) cue = 'Decide whether ' + fmtSignedNum(im.boundary) + ' itself is included. Use open ○ for < or >, and closed ● for ≤ or ≥.';
      else if (iCircle !== wantCircle) cue = im.closed
        ? 'The sign ' + im.op + ' includes "or equal to", so ' + fmtSignedNum(im.boundary) + ' is part of the solution. Use a closed dot ●.'
        : 'The sign ' + im.op + ' does not include equality, so ' + fmtSignedNum(im.boundary) + ' is excluded. Use an open circle ○.';
      else if (iPos !== im.boundary) cue = 'Move the boundary point to ' + fmtSignedNum(im.boundary) + ' on the number line.';
      else if (!iDir) cue = 'Choose which direction makes ' + iText + ' true.';
      else if (iDir !== wantDir) cue = 'Test a number on your shaded side in ' + iText + '. Shade the side where values make the inequality true.';
      talk = 'Pick one number on the shaded ray and substitute it into ' + iText + '. Why is the boundary circle ' + (im.closed ? 'closed' : 'open') + '?';
      equation = iText + '  →  boundary ' + fmtSignedNum(im.boundary) + ' (' + (im.closed ? 'included' : 'not included') + '), shade ' + (im.right ? 'right' : 'left');
    } else if (spec.kind === 'chips') {
      var chA = Number(spec.a) || 0, chB = Number(spec.b) || 0;
      var chSub = spec.op === '-' || spec.op === '−';
      var chMax = Math.max(12, Math.abs(chA) + Math.abs(chB) + 4, Number(spec.maxChips) || 12);
      var chTarget = chSub ? (chA - chB) : (chA + chB);
      var cPos = state[0] || 0, cNeg = state[1] || 0, cPairs = Math.min(state[2] || 0, cPos, cNeg);
      var chExpr = fmtSignedNum(chA) + (chSub ? ' − ' : ' + ') + (chB < 0 ? '(' + fmtSignedNum(chB) + ')' : String(chB));
      guide = 'Model ' + chExpr + ' with yellow (+1) and red (−1) chips. Pair each +1 and −1 into zero pairs to find what remains.';
      row('Yellow +1 chips', [
        move('−1 yellow', cPos > 0 ? [cPos - 1, cNeg, Math.min(cPairs, cPos - 1)] : null),
        move('+1 yellow', cPos < chMax ? [cPos + 1, cNeg, cPairs] : null)
      ]);
      row('Red −1 chips', [
        move('−1 red', cNeg > 0 ? [cPos, cNeg - 1, Math.min(cPairs, cNeg - 1)] : null),
        move('+1 red', cNeg < chMax ? [cPos, cNeg + 1, cPairs] : null)
      ]);
      row('Zero pairs (+1 and −1)', [
        move('Add zero pair', (cPos < chMax && cNeg < chMax) ? [cPos + 1, cNeg + 1, cPairs] : null),
        move('Cancel 1 pair', cPairs < Math.min(cPos, cNeg) ? [cPos, cNeg, cPairs + 1] : null),
        move('Uncancel pair', cPairs > 0 ? [cPos, cNeg, cPairs - 1] : null)
      ]);
      drawing = chipsSvg(cPos, cNeg, cPairs);
      var remP = cPos - cPairs, remN = cNeg - cPairs;
      readout = 'Yellow (+1): ' + cPos + ' · Red (−1): ' + cNeg + ' · Zero pairs cancelled: ' + cPairs +
        ' · Remaining: ' + (remP ? remP + ' yellow (+)' : remN ? remN + ' red (−)' : '0') + '.';
      var wantPosAdd = (chA > 0 ? chA : 0) + (chB > 0 ? chB : 0);
      var wantNegAdd = (chA < 0 ? -chA : 0) + (chB < 0 ? -chB : 0);
      var netVal = cPos - cNeg;
      var hasEnoughForAdd = chSub || (cPos >= wantPosAdd && cNeg >= wantNegAdd);
      if (cPos === 0 && cNeg === 0 && (chA !== 0 || chB !== 0)) {
        cue = 'Place yellow (+1) chips for positive values and red (−1) chips for negative values to represent ' + chExpr + '.';
      } else if (!hasEnoughForAdd) {
        cue = 'Show both numbers from ' + chExpr + ' on the mat before cancelling zero pairs.';
      } else if (netVal !== chTarget) {
        cue = chSub
          ? 'To subtract ' + fmtSignedNum(chB) + ', add zero pairs if needed and remove ' + Math.abs(chB) + ' ' + (chB < 0 ? 'red (−1)' : 'yellow (+1)') + ' chips.'
          : 'Check your chip counts against ' + chExpr + '. Positive numbers use yellow (+1) and negative numbers use red (−1).';
      } else if (cPairs < Math.min(cPos, cNeg)) {
        cue = 'You still have opposite chips on the mat. Cancel each (+1, −1) zero pair so only one color remains.';
      }
      talk = 'Why does every pair of one yellow (+1) and one red (−1) equal zero? Count the chips left over.';
      equation = chExpr + ' = ' + (cPairs ? '(' + cPairs + ' zero pairs) + ' : '') + '?';
    } else if (spec.kind === 'distributive') {
      var dv = spec.variable || 'x';
      var da = Number(spec.a); if (!isFinite(da) || da === 0) da = 2;
      var db = Number(spec.b); if (!isFinite(db)) db = 3;
      var dc = Number(spec.coef); if (!isFinite(dc) || dc === 0) dc = 1;
      if (!spec.binomial) {
        var box1Ans = fmtAlgX(da * dc, dv);
        var box2Ans = fmtSignedNum(da * db);
        var b1Opts = uniqueOpts([box1Ans, fmtAlgX(dc, dv), fmtAlgX(da + dc, dv), fmtSignedNum(da * dc), fmtAlgX(da * dc + 1, dv)]).slice(0, 4);
        var b2Opts = uniqueOpts([box2Ans, fmtSignedNum(db), fmtSignedNum(da + db), fmtSignedNum(-da * db), fmtSignedNum(da * db + da)]).slice(0, 4);
        var dExpr = fmtSignedNum(da) + '(' + fmtAlgX(dc, dv) + ' ' + fmtBinTerm(db) + ')';
        guide = 'Fill both area boxes for ' + dExpr + ' by multiplying the outside factor by each term along the top.';
        choose('Box 1 · ' + fmtSignedNum(da) + ' × ' + fmtAlgX(dc, dv), 0, b1Opts);
        choose('Box 2 · ' + fmtSignedNum(da) + ' × ' + fmtSignedNum(db), 1, b2Opts);
        var p1 = a ? b1Opts[a - 1] : '', p2 = b ? b2Opts[b - 1] : '';
        drawing = distributiveSvg(spec, [p1, p2]);
        readout = dExpr + ' → Box 1: ' + (p1 || '?') + ' · Box 2: ' + (p2 || '?') + '.';
        if (!p1) cue = 'Multiply ' + fmtSignedNum(da) + ' by the first term (' + fmtAlgX(dc, dv) + ') for Box 1.';
        else if (p1 !== box1Ans) cue = 'Multiply the coefficients (' + fmtSignedNum(da) + ' × ' + fmtSignedNum(dc) + ') and keep the variable ' + dv + '.';
        else if (!p2) cue = 'Now multiply ' + fmtSignedNum(da) + ' by the second term (' + fmtSignedNum(db) + ') for Box 2.';
        else if (p2 === fmtSignedNum(db) && da !== 1) cue = 'Multiply the outside factor ' + fmtSignedNum(da) + ' by BOTH terms inside the parentheses, not just the first term.';
        else if (p2 !== box2Ans) cue = 'Multiply ' + fmtSignedNum(da) + ' × ' + fmtSignedNum(db) + ' (watch the sign) for Box 2.';
        talk = 'Explain why the outside factor multiplies every term inside the parentheses.';
        equation = dExpr + ' = ' + box1Ans + (da * db < 0 ? ' − ' + Math.abs(da * db) : ' + ' + Math.abs(da * db));
      } else {
        var sqLbl = dv + '²';
        var trAns = fmtAlgX(db, dv), blAns = fmtAlgX(da, dv), brAns = fmtSignedNum(da * db);
        var tlOpts = uniqueOpts([sqLbl, '2' + dv, dv, '1']).slice(0, 4);
        var trOpts = uniqueOpts([trAns, fmtSignedNum(db), fmtAlgX(-db, dv), fmtAlgX(db + 1, dv), fmtAlgX(db + 2, dv)]).slice(0, 4);
        var blOpts = uniqueOpts([blAns, fmtSignedNum(da), fmtAlgX(-da, dv), fmtAlgX(da + 1, dv), fmtAlgX(da + 2, dv)]).slice(0, 4);
        var brOpts = uniqueOpts([brAns, fmtSignedNum(da + db), fmtSignedNum(-da * db), fmtSignedNum(da * db + 1), fmtSignedNum(Math.abs(da - db))]).slice(0, 4);
        // Rotate the distractors deterministically for retries and offline copies.
        if (typeof spec.askConst === 'boolean') {
          [trOpts, blOpts, brOpts].forEach(function (choices, i) {
            var shift = (Math.abs(da + 2 * db) + i + 1) % choices.length;
            choices.push.apply(choices, choices.splice(0, shift));
          });
        }
        var binExpr = '(' + dv + ' ' + fmtBinTerm(da) + ')(' + dv + ' ' + fmtBinTerm(db) + ')';
        guide = 'Fill all four partial-product boxes for ' + binExpr + ', then combine the like ' + dv + ' terms.';
        choose('Top-left · ' + dv + ' × ' + dv, 0, tlOpts);
        choose('Top-right · ' + dv + ' × ' + fmtSignedNum(db), 1, trOpts);
        choose('Bottom-left · ' + fmtSignedNum(da) + ' × ' + dv, 2, blOpts);
        choose('Bottom-right · ' + fmtSignedNum(da) + ' × ' + fmtSignedNum(db), 3, brOpts);
        var bp = [
          state[0] ? tlOpts[state[0] - 1] : '',
          state[1] ? trOpts[state[1] - 1] : '',
          state[2] ? blOpts[state[2] - 1] : '',
          state[3] ? brOpts[state[3] - 1] : ''
        ];
        drawing = distributiveSvg(spec, bp);
        readout = binExpr + ' → ' + bp.map(function (v) { return v || '?'; }).join(' + ') + '.';
        if (!bp[0] || bp[0] !== sqLbl) cue = 'For the top-left box, multiply ' + dv + ' × ' + dv + ' = ' + sqLbl + '.';
        else if (!bp[1] || bp[1] !== trAns) cue = 'For the top-right box, multiply ' + dv + ' × ' + fmtSignedNum(db) + '.';
        else if (!bp[2] || bp[2] !== blAns) cue = 'For the bottom-left box, multiply ' + fmtSignedNum(da) + ' × ' + dv + '.';
        else if (!bp[3]) cue = 'For the bottom-right box, multiply the two constants ' + fmtSignedNum(da) + ' × ' + fmtSignedNum(db) + '.';
        else if (bp[3] === fmtSignedNum(da + db) && da * db !== da + db) cue = 'Multiply the two constant edges (' + fmtSignedNum(da) + ' × ' + fmtSignedNum(db) + ') rather than adding them.';
        else if (bp[3] !== brAns) cue = 'Check the product ' + fmtSignedNum(da) + ' × ' + fmtSignedNum(db) + ' (including its sign).';
        talk = 'Which two boxes hold like terms? Combine those ' + dv + ' terms to write the final expression.';
        equation = spec.askConst ? binExpr + ' → constant term = ' + da + ' × ' + db + ' = ?' :
          binExpr + ' = ' + sqLbl + ' + (' + trAns + ' + ' + blAns + ') ' + fmtBinTerm(da * db) + ' = ' + sqLbl + ' + ?' + dv + ' ' + fmtBinTerm(da * db);
      }
    } else if (spec.kind === 'data_plot' && (spec.measure === 'mean' || spec.measure === 'median')) {
      var center = dataStats(spec.values), meanTask = spec.measure === 'mean';
      var ordered = a === 2, total = sum(center.sorted), size = center.sorted.length;
      var half = Math.floor(size / 2), even = size % 2 === 0;
      var goal = meanTask ? total : center.median;
      var options = uniqueOpts([goal, center.min, center.max, center.unsortedMid, goal + 1, goal - 1]).slice(0, 4);
      options.sort(function (x, y) { return Number(x) - Number(y); });
      var picked = b ? Number(options[b - 1]) : null;
      guide = meanTask ? 'Order the data, add every value, then share the total equally.' : 'Order the data and find the middle value.';
      choose('Step 1 · Order the data', 0, ['Keep unsorted', 'Sort least to greatest']);
      choose(meanTask ? 'Step 2 · Total' : 'Step 2 · Median', 1, options.map(fmtSignedNum));
      drawing = dataPlotSvg(spec, center, ordered, meanTask ? null : picked, false);
      readout = (ordered ? 'Sorted data ' + center.sorted.join(', ') : 'Data ' + center.raw.join(', ')) +
        (picked == null ? '' : (meanTask ? ' · Total ' : ' · Median ') + picked);
      if (!ordered) cue = 'Sort the data from least to greatest first.';
      else if (picked !== goal) cue = meanTask ? 'Add all the values, counting each dot once.' :
        (even ? 'Average the middle two values.' : 'Cross off an equal number of values on each end.');
      talk = meanTask ? 'How many values share the total?' : 'How many values fall on either side of the middle?';
      equation = meanTask ? total + ' ÷ ' + size + ' = ?' :
        (even ? '(' + center.sorted[half - 1] + ' + ' + center.sorted[half] + ') ÷ 2 = ?' : 'Median of ' + center.sorted.join(', ') + ' = ?');
    } else if (spec.kind === 'data_plot') {
      var ds = dataStats(spec.values);
      var dpSort = state[0] || 0, dpMedIdx = state[1] || 0, dpBox = state[2] || 0;
      var medCands = uniqueOpts([
        fmtSignedNum(ds.median),
        fmtSignedNum(ds.unsortedMid),
        fmtSignedNum(ds.mean),
        fmtSignedNum(ds.q1),
        fmtSignedNum(ds.q3),
        fmtSignedNum(ds.median + 1)
      ]).slice(0, 4);
      var pickedMedStr = dpMedIdx ? medCands[dpMedIdx - 1] : '';
      var pickedMedNum = dpMedIdx ? Number(pickedMedStr.replace('−', '-')) : null;
      var isSorted = dpSort === 2;
      var showBox = isSorted && pickedMedStr === fmtSignedNum(ds.median) && dpBox === 2;
      guide = 'Sort the data least to greatest, locate the median, then draw the 5-number summary box plot.';
      choose('Step 1 · Order the data', 0, ['Keep unsorted', 'Sort least to greatest']);
      choose('Step 2 · Mark the median', 1, medCands);
      choose('Step 3 · Box plot', 2, ['Dot plot only', 'Draw 5-number box plot']);
      drawing = dataPlotSvg(spec, ds, isSorted, pickedMedNum, showBox);
      readout = (isSorted ? 'Sorted: ' + ds.sorted.map(fmtSignedNum).join(', ') : 'Unsorted data') +
        (pickedMedStr ? ' · Median pick: ' + pickedMedStr : '') +
        (showBox ? ' · Box plot: Min ' + fmtSignedNum(ds.min) + ', Q1 ' + fmtSignedNum(ds.q1) + ', Med ' + fmtSignedNum(ds.median) + ', Q3 ' + fmtSignedNum(ds.q3) + ', Max ' + fmtSignedNum(ds.max) : '') + '.';
      if (!isSorted) cue = 'Sort the data values from least to greatest first before finding the median or quartiles.';
      else if (!pickedMedStr) cue = 'Count inward from both ends of the sorted list to mark the middle value (median).';
      else if (pickedMedStr === fmtSignedNum(ds.unsortedMid) && ds.unsortedMid !== ds.median) {
        cue = 'That is the middle number of the unsorted list. Use the middle value of the sorted data instead.';
      } else if (pickedMedStr !== fmtSignedNum(ds.median)) {
        cue = 'Cross off one value from each end of the sorted list until you reach the middle (average the two middle numbers if even).';
      } else if (dpBox !== 2) {
        cue = 'Now select Draw 5-number box plot to view Q1, Q3, and the interquartile range (IQR).';
      }
      talk = 'How do Q1 and Q3 divide the sorted data into quarters? Explain how the box width shows the IQR (Q3 − Q1).';
      equation = 'Min ' + fmtSignedNum(ds.min) + ',  Q1 = ' + fmtSignedNum(ds.q1) + ',  Median = ' + fmtSignedNum(ds.median) +
        ',  Q3 = ' + fmtSignedNum(ds.q3) + ',  Max ' + fmtSignedNum(ds.max) + '  →  IQR = ' + fmtSignedNum(ds.q3) + ' − ' + fmtSignedNum(ds.q1) + ' = ?';
    } else if (spec.kind === 'pythagorean') {
      var pa = Math.max(1, Number(spec.a) || 3);
      var pb = Math.max(1, Number(spec.b) || 4);
      var pc = spec.c != null && isFinite(Number(spec.c)) && Number(spec.c) > 0
        ? Number(spec.c)
        : Math.round(Math.sqrt(pa * pa + pb * pb) * 100) / 100;
      var pFind = spec.find === 'a' || spec.find === 'b' ? spec.find : 'c';
      var pSq = state[0] || 0, pOp = state[1] || 0;
      var sqOpts = ['Show leg a²', 'Show legs a² and b²', 'Show all three squares (a², b², c²)'];
      var opOpts = ['Add: a² + b² = c²', 'Subtract: c² − ' + (pFind === 'a' ? 'b²' : 'a²')];
      guide = 'Build the squares on each side of the right triangle, then decide whether to add or subtract areas to find ' + pFind + '.';
      choose('Step 1 · Side squares', 0, sqOpts);
      choose('Step 2 · Area relation', 1, opOpts);
      drawing = pythagoreanSvg(spec, pSq);
      readout = 'Right triangle with ' + (pFind === 'a' ? 'a = ?' : 'a = ' + pa) + ', ' +
        (pFind === 'b' ? 'b = ?' : 'b = ' + pb) + ', ' + (pFind === 'c' ? 'c = ?' : 'c = ' + pc) +
        (pSq ? ' · ' + sqOpts[pSq - 1] : '') + (pOp ? ' · ' + opOpts[pOp - 1] : '') + '.';
      var wantOp = pFind === 'c' ? 1 : 2;
      if (pSq < 3) cue = 'Build all three side-area squares (a², b², and c²) so you can compare the two leg squares with the hypotenuse square.';
      else if (!pOp) cue = 'Is the missing side the hypotenuse (across from the 90° angle) or a leg? Choose add or subtract.';
      else if (pOp !== wantOp) cue = pFind === 'c'
        ? 'The hypotenuse c is the longest side across from the right angle. Add the two leg squares (a² + b²) to find c².'
        : 'You already know the hypotenuse square c². Subtract the known leg square from c² to find the missing leg square.';
      talk = 'Explain why the area of the two leg squares together equals the area of the square on the hypotenuse, then take the square root.';
      var a2 = Math.round(pa * pa * 100) / 100, b2 = Math.round(pb * pb * 100) / 100, c2 = Math.round(pc * pc * 100) / 100;
      equation = pFind === 'c'
        ? ('a² + b² = c²  →  ' + a2 + ' + ' + b2 + ' = c²  →  c = √?')
        : (pFind === 'a'
          ? ('a² = c² − b²  →  a² = ' + c2 + ' − ' + b2 + '  →  a = √?')
          : ('b² = c² − a²  →  b² = ' + c2 + ' − ' + a2 + '  →  b = √?'));
    }
    var tableModel = describeTableModel(spec, state);
    return { guide: guide, rows: rows, drawing: drawing, readout: readout, cue: cue, talk: talk,
      equation: cue ? '' : equation, joined: joined, tableModel: tableModel };
  }

  // Accessible text and data-table representation for every visual math model.
  // Never includes unrevealed answers — describes only what is currently shown.
  function describeTableModel(spec, state) {
    var s = spec && typeof spec === 'object' ? spec : {};
    var st = Array.isArray(state) ? state : [];
    var a = st[0] || 0, b = st[1] || 0;
    function sumArr(vals) { return vals.reduce(function (acc, n) { return acc + (Number(n) || 0); }, 0); }
    function signedStr(n) { return n < 0 ? '\u2212 ' + Math.abs(n) : '+ ' + n; }

    if (s.kind === 'line') {
      var marked = st.length > 1;
      var at = s.start + a + b;
      var nlRows = [['Start', String(s.start), 'Starting point on number line']];
      if (s.ones) {
        nlRows.push(['Single jumps', signedStr(a), 'Now at ' + (s.start + a)]);
      } else {
        nlRows.push(['First jump', signedStr(a), 'Lands on ' + (s.start + a) + (marked ? ' (stop marked)' : '')]);
        if (marked) nlRows.push(['Second jump', signedStr(b), 'Now at ' + at]);
      }
      return {
        kind: 'number-line',
        caption: 'Number line jump model',
        summary: 'Start at ' + s.start + '. Current position is ' + at + '.',
        headers: ['Step', 'Jump', 'Position'],
        rows: nlRows
      };
    }
    if (s.kind === 'bars') {
      var unit = s.parts || 1;
      var barRows = [];
      (s.bars || []).forEach(function (bar, i) {
        var matched = st[i] || 0;
        barRows.push(['Bar ' + (i + 1) + ' (' + bar[0] + '/' + bar[1] + ')', String(matched), String(unit), matched + '/' + unit]);
      });
      return {
        kind: 'fraction-bars',
        caption: 'Fraction bars comparison table',
        summary: 'Equal-whole fraction strips divided into ' + unit + ' equal pieces.',
        headers: ['Target fraction', 'Shaded pieces', 'Equal pieces', 'Matched strip'],
        rows: barRows
      };
    }
    if (s.kind === 'grid') {
      var g = s.groups || 0;
      if (g) {
        var perGroup = 100 / g;
        return {
          kind: 'area-model',
          caption: 'Hundredths area grid table',
          summary: a + ' of ' + g + ' equal groups shaded (' + perGroup + ' squares per group).',
          headers: ['Region', 'Count'],
          rows: [
            ['Shaded groups', a + ' of ' + g],
            ['Squares per group', String(perGroup)],
            ['Total grid squares', '100']
          ]
        };
      }
      return {
        kind: 'area-model',
        caption: 'Hundredths area grid table',
        summary: Math.floor(a / 10) + ' full rows of 10 and ' + (a % 10) + ' single squares shaded out of 100.',
        headers: ['Part', 'Count'],
        rows: [
          ['Full rows (tenths)', String(Math.floor(a / 10))],
          ['Extra squares (hundredths)', String(a % 10)],
          ['Total shaded squares', a + ' of 100']
        ]
      };
    }
    if (s.kind === 'frame') {
      var ten = s.pattern && s.pattern.length === 10;
      var div = ten ? 5 : 2;
      var p1 = sumArr(st.slice(0, div));
      var p2 = sumArr(st.slice(div, ten ? 10 : 5));
      return {
        kind: 'ten-frame',
        caption: (ten ? 'Ten-frame' : 'Five-frame') + ' dot table',
        summary: (ten ? 'Top row ' : 'Left side ') + p1 + ', ' + (ten ? 'bottom row ' : 'right side ') + p2 + '.',
        headers: ['Section', 'Filled dots', 'Empty spaces'],
        rows: [
          [ten ? 'Top row' : 'Left side', String(p1), String(div - p1)],
          [ten ? 'Bottom row' : 'Right side', String(p2), String((ten ? 5 : 3) - p2)]
        ]
      };
    }
    if (s.kind === 'pairs') {
      return {
        kind: 'pairs',
        caption: 'Paired dot rows table',
        summary: 'Top row has ' + a + ' dots, bottom row has ' + b + ' dots (' + Math.min(a, b) + ' pairs, ' + Math.abs(a - b) + ' unpaired).',
        headers: ['Row', 'Filled dots'],
        rows: [
          ['Top row', String(a)],
          ['Bottom row', String(b)],
          ['Matched pairs', String(Math.min(a, b))],
          ['Unpaired dots', String(Math.abs(a - b))]
        ]
      };
    }
    if (s.kind === 'groups') {
      var share = s.mode === 'share';
      var groups = share && !st.length ? Array(s.size).fill(0) : st;
      var left = s.total - sumArr(groups);
      var gRows = [['Pile (unplaced)', String(left)]];
      groups.forEach(function (cnt, i) { gRows.push(['Group ' + (i + 1), String(cnt)]); });
      return {
        kind: 'groups',
        caption: 'Equal groups counter table',
        summary: left + ' counters in the pile across ' + groups.length + ' groups.',
        headers: ['Container', 'Counters'],
        rows: gRows
      };
    }
    if (s.kind === 'balance-scale' || s.kind === 'balance') {
      return {
        kind: 'balance-scale',
        caption: 'Balance scale equation table',
        summary: 'Left pan: ' + (s.leftPan || '') + '. Right pan: ' + (s.rightPan || '') + '.',
        headers: ['Pan', 'Expression', 'Action'],
        rows: [
          ['Left pan', String(s.leftPan || ''), String(s.leftInverse || 'Balanced')],
          ['Right pan', String(s.rightPan || ''), String(s.rightInverse || 'Balanced')]
        ]
      };
    }
    if (s.kind === 'area-model') {
      var rParts = Array.isArray(s.rows) ? s.rows : [];
      var cParts = Array.isArray(s.cols) ? s.cols : [];
      var amHeaders = ['Row \\ Column'].concat(cParts.map(String));
      var amRows = rParts.map(function (rv) {
        return [String(rv)].concat(cParts.map(function (cv) {
          return s.showPartials ? String(Number(rv) * Number(cv)) : (rv + ' \u00d7 ' + cv);
        }));
      });
      return {
        kind: 'area-model',
        caption: 'Area model table',
        summary: 'Area model with rows (' + rParts.join(', ') + ') and columns (' + cParts.join(', ') + ').',
        headers: amHeaders,
        rows: amRows
      };
    }
    if (s.kind === 'story' || s.kind === 'reverse') {
      return {
        kind: s.kind,
        caption: s.kind === 'story' ? 'Word problem plan table' : 'Work-back moves table',
        summary: s.kind === 'story' ? 'Selected clues and operations.' : 'Reverse steps from ending amount ' + (s.end != null ? s.end : '') + '.',
        headers: ['Part', 'Selection'],
        rows: [['Current state', st.length ? st.join(', ') : 'Not selected yet']]
      };
    }
    return {
      kind: 'visual-model',
      caption: 'Visual model table',
      summary: 'Interactive visual math model.',
      headers: ['Part', 'Value'],
      rows: [['State', st.join(', ') || 'Empty']]
    };
  }

  function createModelTableDisclosure(doc, spec, state, opts) {
    var d = doc || (typeof document === 'object' ? document : null);
    if (!d || typeof d.createElement !== 'function') return null;
    var tableModel = describeTableModel(spec, state);
    var renderer = (typeof window === 'object' && window && window.AlloPacketMathRender)
      || (typeof globalThis === 'object' && globalThis && globalThis.AlloPacketMathRender);
    if (renderer && typeof renderer.createVisualModelDisclosure === 'function') {
      return renderer.createVisualModelDisclosure(d, tableModel, opts);
    }
    var o = opts || {};
    var details = d.createElement('details');
    details.className = 'math-model-table-disclosure';
    details.setAttribute('data-model-kind', tableModel.kind);
    if (o.open === true) details.open = true;
    var summary = d.createElement('summary');
    summary.textContent = o.summaryLabel || 'Show visual model as text and table';
    details.appendChild(summary);
    var body = d.createElement('div');
    body.className = 'math-model-table-body';
    if (tableModel.summary) {
      var p = d.createElement('p');
      p.className = 'math-model-text-summary';
      p.textContent = tableModel.summary;
      body.appendChild(p);
    }
    var table = d.createElement('table');
    table.className = 'math-model-data-table';
    var cap = d.createElement('caption');
    cap.textContent = tableModel.caption;
    table.appendChild(cap);
    var thead = d.createElement('thead');
    var htr = d.createElement('tr');
    tableModel.headers.forEach(function (h) {
      var th = d.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = h;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    table.appendChild(thead);
    var tbody = d.createElement('tbody');
    tableModel.rows.forEach(function (row) {
      var tr = d.createElement('tr');
      row.forEach(function (val, idx) {
        var cell = d.createElement(idx === 0 ? 'th' : 'td');
        if (idx === 0) cell.setAttribute('scope', 'row');
        cell.textContent = val;
        tr.appendChild(cell);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    body.appendChild(table);
    details.appendChild(body);
    return details;
  }

  function createEquationMath(doc, expr, opts) {
    var d = doc || (typeof document === 'object' ? document : null);
    if (!d || typeof d.createElementNS !== 'function') return null;
    var renderer = (typeof window === 'object' && window && window.AlloPacketMathRender)
      || (typeof globalThis === 'object' && globalThis && globalThis.AlloPacketMathRender);
    if (renderer && typeof renderer.createMathMLElement === 'function') {
      return renderer.createMathMLElement(expr, Object.assign({}, opts || {}, { doc: d }));
    }
    var ns = ['http:', '', 'www.w3.org', '1998', 'Math', 'MathML'].join('/');
    var math = d.createElementNS(ns, 'math');
    math.setAttribute('xmlns', ns);
    math.setAttribute('display', opts && (opts.display === 'block' || opts.displayMode) ? 'block' : 'inline');
    var mtext = d.createElementNS(ns, 'mtext');
    mtext.textContent = String(expr == null ? '' : expr);
    math.appendChild(mtext);
    return math;
  }

  // Demonstrate an actual first move on a fresh surface. The host holds
  // the learner's own state aside and restores it unchanged for the retry.
  function firstMove(spec) {
    var index = 0, explain;
    if (spec.kind === 'frame') {
      index = spec.pattern.indexOf('1');
      explain = 'I start at the left and look for the first dot. I put a dot in space ' + (index + 1) + '.';
    } else if (spec.kind === 'pairs') {
      explain = 'I place one dot in each row. The dots line up, so I can count them as a pair.';
    } else if (spec.kind === 'line') {
      index = spec.distance > 0 ? 1 : 0;
      explain = 'I start at ' + spec.start + '. That is zero spaces. One space ' + (index ? 'right' : 'left') +
        ' takes me to ' + (spec.start + (index ? 1 : -1)) + '.';
    } else if (spec.kind === 'groups') {
      index = spec.mode === 'share' ? 0 : 1;
      explain = index ? 'I put ' + spec.size + ' in one group. I check the pile before I start another group.' :
        'I give one counter to each of the ' + spec.size + ' groups. I have used ' + spec.size + ' counters in one round.';
    } else if (spec.kind === 'bars') {
      index = 1;
      explain = 'I line up the left edges. I shade one piece of size 1/' + spec.parts +
        ' on the lower strip. I compare the ends of the shaded parts.';
    } else if (spec.kind === 'grid') {
      index = spec.groups ? 1 : spec.amount >= 10 ? 3 : 2;
      explain = spec.groups ? 'I shade one of ' + spec.groups + ' equal groups. Each group uses the same number of squares.' :
        spec.amount >= 10 ? 'I can shade ten hundredths at once. I start with one whole row.' :
        'This amount is less than one full row. I start with one square, one hundredth.';
    } else if (spec.kind === 'story') {
      var storyClues = Array.isArray(spec.clues) && spec.clues.length ? spec.clues
        : (Array.isArray(spec.values) ? spec.values.map(function (v, idx) {
          return String(v) + (spec.units && spec.units[idx] ? ' ' + spec.units[idx] : '');
        }) : []);
      var hasSkip = spec.skip != null && spec.skip >= 0;
      index = hasSkip ? spec.skip : (spec.last != null ? spec.last : Math.max(0, storyClues.length - 1));
      explain = hasSkip
        ? 'I imagine changing just the detail “' + storyClues[index] + '”. The amount I need to find stays the same, so I set that detail aside.'
        : 'I identify “' + storyClues[index] + '” as the quantity that acts on the total in the final step.';
    } else if (spec.kind === 'reverse') {
      var first = spec.changes[0], last = spec.changes[1];
      var opts = Math.abs(first) === Math.abs(last)
        ? [Math.abs(first), -Math.abs(first)]
        : [Math.abs(first), -Math.abs(first), Math.abs(last), -Math.abs(last)];
      index = opts.lastIndexOf(-last);
      explain = 'I start at the end. I undo the last change first. I ' + (last > 0 ? 'take away ' : 'put back ') + Math.abs(last) + '.';
    } else if (spec.kind === 'ratio') {
      index = 1;
      explain = 'I build 1 group of the base ratio (' + spec.a + ' to ' + spec.b + '). Then I jump equally on both number lines.';
    } else if (spec.kind === 'balance') {
      var konst = Number(spec.b) || 0;
      index = konst !== 0 ? (konst > 0 ? 0 : 1) : 0;
      explain = konst !== 0
        ? 'I keep the scale balanced by undoing ' + (konst > 0 ? '+ ' + konst : '− ' + Math.abs(konst)) + ' on both sides first.'
        : 'I divide both sides into ' + (spec.a || 1) + ' equal groups to find one ' + (spec.variable || 'x') + '.';
    } else if (spec.kind === 'coordinate' && spec.m2 != null) {
      index = 1;
      explain = 'I try the same x in both equations and compare their y values.';
    } else if (spec.kind === 'coordinate') {
      var fcg = coordGeometry(spec);
      if (fcg.targetRun === 0) {
        var vMove = task(spec, []).rows[1].moves[fcg.targetRise < 0 ? 0 : 1];
        return {
          state: vMove.next,
          explain: 'I start at (' + fmtSignedNum(fcg.x1) + ', ' + fmtSignedNum(fcg.y1) + ') and move 1 unit ' +
            (fcg.targetRise < 0 ? 'down' : 'up') + ' along the vertical rise (Δy).'
        };
      }
      index = fcg.targetRun < 0 ? 0 : 1;
      explain = 'I start at (' + fmtSignedNum(fcg.x1) + ', ' + fmtSignedNum(fcg.y1) + ') and move 1 unit ' +
        (index ? 'right' : 'left') + ' along the horizontal run (Δx).';
    } else if (spec.kind === 'inequality') {
      var fim = ineqMeta(spec);
      index = fim.closed ? 1 : 0;
      explain = fim.closed
        ? 'The sign ' + fim.op + ' includes "or equal to", so I start with a closed dot ● at the boundary.'
        : 'The sign ' + fim.op + ' excludes the boundary value, so I start with an open circle ○.';
    } else if (spec.kind === 'chips') {
      var fca = Number(spec.a) || 0;
      if (fca >= 0) {
        index = 1;
        explain = 'I start by placing a yellow (+1) chip on the mat for the positive amount.';
      } else {
        var negMove = task(spec, []).rows[1].moves[1];
        return { state: negMove.next, explain: 'I start by placing a red (−1) chip on the mat for the negative amount.' };
      }
    } else if (spec.kind === 'distributive') {
      index = 0;
      explain = spec.binomial
        ? 'I start with the top-left box and multiply the two variable edges (' + (spec.variable || 'x') + ' × ' + (spec.variable || 'x') + ').'
        : 'I start with Box 1 and multiply the outside factor by the first term inside the parentheses.';
    } else if (spec.kind === 'data_plot') {
      index = 1;
      explain = spec.measure === 'mean' ? 'I sort the values first so I can count each one as I add.' : 'Before finding the median or quartiles, I always sort the data from least to greatest.';
    } else if (spec.kind === 'pythagorean') {
      index = 0;
      explain = 'I draw the square on leg a first so I can see its area (a²) directly on the right triangle.';
    }
    var move = task(spec, []).rows[0].moves[index];
    return { state: move.next, explain: explain };
  }

  // These are reusable blank surfaces. Only the lesson determines a mat.
  // Never copy live moves, prompts, drafts or answers into a printable.
  function escText(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function matArt(label, shapes, height) {
    return '<svg role="img" focusable="false" aria-label="' + escText(label) + '" viewBox="0 0 480 ' + (height || 330) + '">' + shapes + '</svg>';
  }
  function matPage(lesson) {
    var id = lesson.lessonId.slice(5), spec = lesson.blocks[0].items[0].build;
    if (spec.kind === 'coordinate' && spec.m2 != null) spec = { kind: 'systems_graph' };
    if (spec.kind === 'distributive' && spec.binomial) spec = { kind: 'quadratic_box' };
    var shapes = '', build, how, tell, record, description;
    function tiles(x, y, columns, rows, w, h) {
      for (var j = 0; j < rows; j++) {
        for (var i = 0; i < columns; i++) shapes += rect(x + w * i, y + h * j, w, h);
      }
    }
    function blanks(y, words, widths) {
      var x = 6;
      words.forEach(function (word, i) {
        var w = widths[i];
        shapes += text(x + w / 2, y + 14, word, 14) + rect(x, y + 23, w, 54);
        x += w + 12;
      });
    }

    if (spec.kind === 'frame') {
      var ten = spec.pattern.length === 10;
      build = 'Copy the dots in the first frame. Cover both the picture and your copy. Rebuild the pattern in the second frame.';
      how = ten ? 'Use a whole row if you can. How many more dots do you see?' :
        'Look on each side of the heavy line. Which spaces did you leave empty?';
      description = ten ? 'Two empty ten-frames with five spaces in each row.' :
        'Two empty five-frames with a divider after the second space.';
      [30, 195].forEach(function (y, i) {
        shapes += text(240, y - 10, i ? 'Rebuild' : 'Copy', 15);
        tiles(85, y, 5, ten ? 2 : 1, 62, ten ? 59 : 80);
        if (!ten) shapes += line(209, y, 209, y + 80, 5);
      });
      record = (ten ? 'Top row' : 'Left') + ' ______  +  ' + (ten ? 'bottom row' : 'right') + ' ______  =  ______ dots';
      tell = 'Point to two groups. Explain how they make the whole pattern.';
    } else if (spec.kind === 'pairs') {
      var same = id === 'doubles';
      build = 'Use a different row for each number. Fill the circles from the left. Count only the circles you fill.';
      how = same ? 'Loop each pair. Hide one pair and show how to put it back.' :
        'Loop each pair. Mark any dot that has no partner with a star.';
      description = 'Two aligned rows of 13 empty circles. Below is a blank box to show the double.';
      for (var i = 0; i < 13; i++) shapes += dot(24 + i * 36, 47, 15, 'white') + dot(24 + i * 36, 108, 15, 'white');
      shapes += text(240, 170, 'Show the double with a drawing or an equation', 15) + rect(7, 187, 466, 123);
      record = '______ pairs   ×   2   +   ______ unpaired dots   =   ______ dots';
      tell = same ? 'Why does one more pair change the total by two?' :
        'Which double did you use? Where can you see the extra dot?';
    } else if (spec.kind === 'line') {
      var bm = lineBenchmark(spec);
      var bmText = bm != null ? (bm < 0 ? '−' + Math.abs(bm) : String(bm)) : '10';
      var bounds = lineBounds(spec);
      build = spec.ones ? 'Circle the larger number. Show the other number as single jumps to the right.' :
        'Circle the start. Draw a jump ' + (spec.distance < 0 ? 'left' : 'right') + ' to ' + bmText + '. Use the rest of the distance for your next jump.';
      how = 'Draw the jumps above the first line. On the second line, start at the landing point and jump back to check.';
      description = bounds.classic ? 'Two number lines from zero to twenty. Use the first for the jumps and the second to reverse them.' :
        'Two number lines from ' + bounds.min + ' to ' + bounds.max + '. Use the first for the jumps and the second to reverse them.';
      [25, 186].forEach(function (y, i) {
        shapes += text(240, y - 5, i ? 'Check by going back' : 'Show your jumps', 16) +
          '<g transform="translate(0 ' + y + ')">' + ruler(true, bounds.min, bounds.max, bounds.benchmark).shapes + '</g>';
      });
      record = spec.ones ? 'Start ______     Spaces jumped ______     Landing point ______' :
        'To ' + bmText + ' ______ spaces  +  after ' + bmText + ' ______ spaces  =  ______ spaces';
      tell = spec.ones ? 'What is jump zero? Show how to avoid counting your starting point twice.' :
        'Explain how the two jumps use exactly the distance in the problem.';
    } else if (spec.kind === 'groups') {
      var share = spec.mode === 'share', fit = spec.mode === 'fit';
      build = 'Put the starting number of counters in the pile. ' + (share ?
        'Circle one box for each share. Deal one to every circled box at a time.' :
        'Choose a box for each group you make. Cross out unused boxes.');
      how = share ? 'Make equal shares and use every counter.' :
        fit ? 'Use the fewest boxes that hold everything. Check the limit for each box.' :
        'Fill each group to the size in the problem. Keep any extras in the pile.';
      description = 'A space for the original pile and eight empty boxes for making groups.';
      shapes += text(240, 19, 'Pile', 16) + rect(5, 29, 470, 68);
      for (var n = 0; n < 8; n++) shapes += rect(5 + 120 * (n % 4), 113 + 110 * Math.floor(n / 4), 109, 98);
      record = share ? '______ shares   ×   ______ in each   =   ______ in all' :
        fit ? 'Boxes used ______     Limit per box ______     Empty spots ______' :
        '______ full groups   ×   ______ in each   +   ______ left   =   ______ in all';
      tell = share ? 'How can you prove everyone has an equal share?' :
        fit ? 'Could you use one fewer box? Show why or why not.' :
        'Which groups count? Explain what happens to any leftovers.';
    } else if (spec.kind === 'bars') {
      var one = id === 'equivalent-fractions', like = id === 'like-denominators';
      var sizes = one ? [2, 3, 4, 5, 6, 8, 9, 10, 12] : like ? [5, 6, 7, 8, 9, 10] : [2, 3, 4, 5, 6, 8, 10, 12, 15];
      build = one ? 'Shade the given fraction. Find the row with the requested number of pieces. Shade to the same end point.' :
        like ? 'Find the row with the right number of pieces. Shade the first amount from the left.' :
        'Mark both fractions on their own rows. Find a row where both end points fall on dividing lines.';
      how = one ? 'Count the shaded pieces in each row. Both strips must show the same length.' :
        'Use one row of equal pieces. Add with dots or cross out pieces to subtract.';
      description = 'Blank equal-length strips divided into ' + sizes.join(', ') + ' pieces respectively.';
      sizes.forEach(function (size, i) {
        var y = 10 + i * (like ? 54 : 36);
        shapes += text(19, y + (like ? 25 : 18), size, 15);
        tiles(39, y, size, 1, 434 / size, like ? 40 : 26);
      });
      record = one ? '______ / ______    =    ______ / ______     Same length' :
        'Size of one piece  1 / ______     Pieces in my result ______';
      tell = one ? 'What changed about the pieces? What stayed the same?' :
        'What does your denominator count? Show it on one whole strip.';
    } else if (spec.kind === 'grid') {
      var fraction = spec.mode === 'fraction';
      build = fraction ? 'Use the denominator to divide 100 squares into equal groups. Outline the groups. Shade as many as the numerator names.' :
        spec.mode === 'percent' ? 'Shade the given percent. Start in the top left. Complete a row before moving to the next one.' :
        'Show tenths as full rows. Show any extra hundredths with single squares in the next row.';
      how = fraction ? 'Check one group. How many squares does it contain? Count that many for each shaded group.' :
        'Count full rows by tens and extra squares by ones. Use zero for an empty place.';
      description = 'An empty ten by ten grid for a whole of 100 squares.';
      tiles(80, 5, 10, 10, 32, 32);
      record = '______ shaded out of 100   =   ______ / 100   =   ______ as a decimal   =   ______ %';
      tell = 'Point to one square. What does it represent in your answer?';
    } else if (spec.kind === 'story') {
      build = 'Write one clue in each box. Include what each number counts. Cross out the detail you can leave out.';
      how = 'Choose two quantities to find the total. Decide how the last quantity changes that total. Add a sign in each small box.';
      description = 'Four blank clue boxes, a row for finding the total and a second row for using the total.';
      blanks(7, ['Clue 1', 'Clue 2', 'Clue 3', 'Clue 4'], [108, 108, 108, 108]);
      blanks(120, ['Amount', 'Sign', 'Amount', 'Total'], [120, 54, 120, 138]);
      blanks(236, ['Total', 'Sign', 'Last quantity', 'Result'], [120, 54, 120, 138]);
      [120, 236].forEach(function (y) { shapes += text(330, y + 54, '=', 14); });
      record = 'First sign ______     Last sign ______     My answer ______     Unit ______________';
      tell = 'Explain why the detail you crossed out cannot change your answer.';
    } else if (spec.kind === 'ratio') {
      build = 'Write the base ratio at 1 group. Multiply both quantities by the same scale factor on each tick.';
      how = 'Check that every pair on the double number line keeps the same relationship.';
      description = 'A blank double number line with two parallel tracks and six aligned ticks plus a ratio table.';
      shapes += line(40, 70, 440, 70, 2.5) + line(40, 140, 440, 140, 2.5);
      for (var ri = 0; ri <= 5; ri++) {
        var rx = 40 + ri * 80;
        shapes += line(rx, 60, rx, 80, 2) + line(rx, 130, rx, 150, 2);
        if (ri === 0) shapes += text(rx, 50, '0', 14) + text(rx, 168, '0', 14);
      }
      blanks(200, ['×1', '×2', '×3', '×4', '×5'], [82, 82, 82, 82, 82]);
      record = 'Base ratio ______ : ______     Scale factor × ______     Target ______ : ______';
      tell = 'How do you know both lines scaled by the same factor?';
    } else if (spec.kind === 'balance') {
      build = 'Write the equation on the left and right pans. Apply the same inverse operation to both sides at each step.';
      how = 'Check your solution by putting it back into the original equation.';
      description = 'A blank balance scale with left and right pans above two step rows.';
      shapes += '<polygon points="240,115 215,145 265,145" fill="#e2f5ee" stroke="' + ink + '" stroke-width="2"/>';
      shapes += line(50, 112, 430, 112, 4);
      shapes += rect(35, 30, 180, 76) + rect(265, 30, 180, 76);
      shapes += text(125, 22, 'Left side', 14) + text(355, 22, 'Right side', 14);
      blanks(170, ['Step 1 (both sides)', 'New equation'], [190, 250]);
      blanks(250, ['Step 2 (both sides)', 'Solution'], [190, 250]);
      record = 'Equation ______________________     Step 1 ________     Step 2 ________     Solution ______';
      tell = 'Why must every step be applied to both sides of the balance scale?';
    } else if (spec.kind === 'coordinate') {
      build = 'Plot both points on the 4-quadrant coordinate plane. Draw a right triangle for run (Δx) and rise (Δy), then connect the points with a straight line.';
      how = 'Fill in the x–y table to verify at least three points on your line.';
      description = 'A blank four-quadrant coordinate plane from negative six to six beside a blank x and y table.';
      var mgx = 24, mgy = 24, mgs = 264, mpx = mgs / 12;
      shapes += rect(mgx, mgy, mgs, mgs, '#ffffff', 1.5);
      for (var ci = 0; ci <= 12; ci++) {
        var cxp = mgx + ci * mpx, cyp = mgy + ci * mpx;
        shapes += '<line x1="' + cxp + '" y1="' + mgy + '" x2="' + cxp + '" y2="' + (mgy + mgs) + '" stroke="#cbd5e1" stroke-width="1"/>';
        shapes += '<line x1="' + mgx + '" y1="' + cyp + '" x2="' + (mgx + mgs) + '" y2="' + cyp + '" stroke="#cbd5e1" stroke-width="1"/>';
      }
      shapes += line(mgx, mgy + mgs / 2, mgx + mgs, mgy + mgs / 2, 2.5) + line(mgx + mgs / 2, mgy, mgx + mgs / 2, mgy + mgs, 2.5);
      for (var cl = -6; cl <= 6; cl += 2) {
        if (cl === 0) continue;
        shapes += text(mgx + (cl + 6) * mpx, mgy + mgs / 2 + 15, fmtSignedNum(cl), 11);
        shapes += text(mgx + mgs / 2 - 14, mgy + (6 - cl) * mpx + 4, fmtSignedNum(cl), 11);
      }
      shapes += text(mgx + mgs - 8, mgy + mgs / 2 - 6, 'x', 13) + text(mgx + mgs / 2 + 12, mgy + 14, 'y', 13);
      shapes += text(384, 38, 'x – y Table', 14);
      shapes += rect(316, 48, 68, 30) + rect(384, 48, 68, 30) + text(350, 68, 'x', 14) + text(418, 68, 'y', 14);
      for (var tr = 0; tr < 5; tr++) {
        shapes += rect(316, 78 + tr * 40, 68, 40) + rect(384, 78 + tr * 40, 68, 40);
      }
      record = 'Rise Δy ______   Run Δx ______   Slope m = Δy ÷ Δx = ______   y-intercept b = ______   y = ____x + ____';
      tell = 'How can you tell from the line whether the slope is positive, negative, or zero?';
    } else if (spec.kind === 'inequality') {
      build = 'Mark the boundary number with an open circle ○ (< or >) or closed dot ● (≤ or ≥), then shade the ray that makes the inequality true.';
      how = 'Choose one test value from your shaded side and substitute it to check.';
      description = 'Two blank integer number lines from negative eight to eight with open and closed circle legend.';
      shapes += text(240, 26, 'Open ○ (<, >) excludes boundary   ·   Closed ● (≤, ≥) includes boundary', 13);
      [62, 192].forEach(function (y, i) {
        shapes += text(240, y - 8, i ? 'Check with a second inequality or test point' : 'Graph the solution ray', 14);
        shapes += line(24, y + 32, 456, y + 32, 2.5);
        for (var ii = -8; ii <= 8; ii++) {
          var ix = 24 + (ii + 8) * 27;
          shapes += line(ix, y + 24, ix, y + 40, ii === 0 ? 3.5 : 1.5);
          if (ii % 2 === 0) shapes += text(ix, y + 60, fmtSignedNum(ii), 12);
        }
      });
      record = 'Inequality ______________   Circle: Open / Closed   Test value ______   True? Yes / No';
      tell = 'Why does substituting a test value prove your ray points in the right direction?';
    } else if (spec.kind === 'chips') {
      build = 'Draw or place + chips (positive) and − chips (negative). Loop every (+, −) zero pair and cross it out.';
      how = 'For subtraction, add zero pairs if you need more chips to take away.';
      description = 'A blank signed integer work mat with sections for positive chips, negative chips, and zero pairs.';
      shapes += text(120, 26, 'Positive (+1) chips', 15) + rect(14, 36, 214, 120);
      shapes += text(360, 26, 'Negative (−1) chips', 15) + rect(252, 36, 214, 120);
      shapes += text(240, 184, 'Zero pairs (+1 and −1 = 0) · Loop and cancel', 15) + rect(14, 194, 452, 118);
      record = 'Start ______   Change ______   Zero pairs ______   Remaining chips ______   Sign: + / −';
      tell = 'Explain why adding or removing a zero pair never changes the value on the mat.';
    } else if (spec.kind === 'distributive') {
      build = 'Write the factors along the outside edges. Multiply row by column inside each box, then add all boxes and combine like terms.';
      how = 'Use the top box for a(x + b) and the bottom 2×2 box for (x + a)(x + b).';
      description = 'A blank 1 by 2 distributive area box above a blank 2 by 2 binomial area box.';
      shapes += text(240, 22, 'Monomial × Binomial · a(x + b)', 14);
      shapes += rect(80, 34, 175, 72) + rect(255, 34, 175, 72);
      shapes += text(240, 146, 'Binomial × Binomial · (x + a)(x + b)', 14);
      shapes += rect(80, 160, 175, 68) + rect(255, 160, 175, 68);
      shapes += rect(80, 228, 175, 68) + rect(255, 228, 175, 68);
      record = 'Partial products ______________________________   Combined expression ______________________';
      tell = 'Which boxes in a 2×2 area model can be combined as like terms?';
    } else if (spec.kind === 'data_plot') {
      build = 'First list all values in order from least to greatest. Plot a dot for each value above the number line, then draw the box plot above your dots.';
      how = 'Find the median first, then Q1 (middle of lower half) and Q3 (middle of upper half).';
      description = 'A blank sorted-data strip above a blank box-plot band and integer dot-plot number line.';
      shapes += text(240, 20, 'Step 1 · Sorted data (least to greatest)', 14) + rect(14, 30, 452, 46);
      shapes += text(240, 102, 'Step 2 · Box plot (Min, Q1, Median, Q3, Max)', 14) + rect(14, 112, 452, 82);
      shapes += text(240, 218, 'Step 3 · Dot plot', 14) + line(24, 286, 456, 286, 2.5);
      for (var di = 0; di <= 12; di++) {
        var dxp = 24 + di * 36;
        shapes += line(dxp, 278, dxp, 294, 2);
      }
      record = 'Min _____   Q1 _____   Median _____   Q3 _____   Max _____   IQR = Q3 − Q1 = _____';
      tell = 'Why must the data be sorted before finding the median or IQR?';
    } else if (spec.kind === 'pythagorean') {
      build = 'Label legs a and b (touching the 90° corner) and hypotenuse c (across from 90°). Write the area inside each attached square.';
      how = 'Add a² + b² to find c², or subtract c² minus the known leg square to find a missing leg.';
      description = 'A blank right triangle with a right-angle square and three attached side-area squares labeled a squared, b squared, and c squared.';
      shapes += rect(110, 130, 74, 74, '#e2f5ee', 2) + text(147, 172, 'a²', 16);
      shapes += rect(184, 204, 96, 96, '#dbeafe', 2) + text(232, 258, 'b²', 16);
      shapes += '<polygon points="184,130 280,204 354,108 258,34" fill="#fef3c7" stroke="' + ink + '" stroke-width="2"/>' + text(269, 124, 'c²', 16);
      shapes += '<polygon points="184,204 184,130 280,204" fill="#ffffff" stroke="' + ink + '" stroke-width="3"/>';
      shapes += rect(184, 190, 14, 14, 'none', 1.8);
      shapes += text(172, 170, 'a', 14) + text(232, 222, 'b', 14) + text(240, 160, 'c', 14);
      record = 'a² = _____   b² = _____   c² = _____   a² + b² = c²   Missing side = √_____ = _____';
      tell = 'How can you tell which side is the hypotenuse c before deciding to add or subtract?';
    } else if (spec.kind === 'exp_scale') {
      build = 'Mark the starting coefficient (between 1 and 10) on the powers-of-10 place-shift track, then draw one jump arc per power of 10 left (negative exponent) or right (positive exponent).';
      how = 'For product/quotient laws, keep the matching base and add or subtract exponents before converting.';
      description = 'A powers-of-10 place-shift chart from 10 to the negative 4 through 10 to the positive 4 with decimal jump boxes.';
      shapes += text(240, 22, 'Powers of 10 · Place-Value Shift Track', 14);
      shapes += line(24, 108, 456, 108, 2.5);
      for (var ei = -4; ei <= 4; ei++) {
        var ex = 36 + (ei + 4) * 51;
        shapes += line(ex, 98, ex, 118, ei === 0 ? 3.5 : 1.8);
        shapes += text(ex, 138, '10^' + (ei < 0 ? ('\u2212' + Math.abs(ei)) : String(ei)), 11);
        shapes += rect(ex - 20, 48, 40, 34, ei === 0 ? '#e2f5ee' : '#ffffff', 1.4);
      }
      shapes += text(132, 178, '\u2190 Negative exponent (< 1)', 12) + text(352, 178, 'Positive exponent (\u2265 10) \u2192', 12);
      shapes += text(240, 214, 'Exponent Rule Box:  a\u1d50 \u00d7 a\u207f = a\u1d50\u207a\u207f    \u00b7    a\u1d50 \u00f7 a\u207f = a\u1d50\u207b\u207f', 13);
      shapes += rect(36, 228, 408, 72, '#ffffff', 1.5);
      record = 'Coefficient (1 to <10) ______   Places shifted ______   Direction: L / R   Scientific form ______ \u00d7 10^____';
      tell = 'Why does a number smaller than 1 always have a negative power of 10?';
    } else if (spec.kind === 'radical_square') {
      build = 'Split the radicand into its largest perfect-square factor and the leftover factor. Draw the side length of the perfect square outside the radical.';
      how = 'Only combine radicals that share the exact same number inside the square root.';
      description = 'A factor tree splitting a radicand into a perfect square area box and a leftover radical box.';
      shapes += rect(170, 24, 140, 40, '#f8fafc', 2) + text(240, 49, '\u221a( ____ )', 16);
      shapes += line(215, 64, 130, 112, 2) + line(265, 64, 350, 112, 2);
      shapes += rect(62, 112, 136, 116, '#e2f5ee', 2) + text(130, 136, 'Largest Perfect Square', 12) + text(130, 174, '\u221a( ____ ) = ____', 15);
      shapes += rect(282, 112, 136, 116, '#fef3c7', 2) + text(350, 136, 'Leftover Factor', 12) + text(350, 174, '\u221a( ____ )', 15);
      shapes += text(240, 272, 'Simplified Radical = (outside side length) \u00d7 \u221a(leftover)', 13);
      record = 'Radicand ______ = ______ \u00d7 ______   Outside root ______   Inside leftover ______   Answer ______';
      tell = 'How do you check that no perfect-square factor is still hiding inside the radical?';
    } else if (spec.kind === 'systems_graph') {
      build = 'Graph both linear equations on the 4-quadrant plane. Circle the intersection point (x, y) where the two lines cross, then substitute (x, y) into both equations.';
      how = 'Label Line 1 and Line 2 clearly so you can check both slopes and y-intercepts.';
      description = 'A 4-quadrant coordinate grid from negative 8 to 8 with boxes for Equation 1, Equation 2, and intersection point check.';
      for (var sg = 0; sg <= 8; sg++) {
        var sgp = 24 + sg * 30;
        var sgy = 24 + sg * 30;
        shapes += line(sgp, 24, sgp, 264, sg === 4 ? 3 : 1);
        shapes += line(24, sgy, 264, sgy, sg === 4 ? 3 : 1);
      }
      shapes += text(144, 16, 'y', 13) + text(274, 148, 'x', 13);
      shapes += rect(292, 28, 172, 68, '#ffffff', 1.5) + text(378, 48, 'Equation 1', 13);
      shapes += rect(292, 110, 172, 68, '#ffffff', 1.5) + text(378, 130, 'Equation 2', 13);
      shapes += rect(292, 192, 172, 72, '#e2f5ee', 1.8) + text(378, 214, 'Intersection (x, y)', 13) + text(378, 244, '( _____ , _____ )', 14);
      record = 'Line 1 check ____________   Line 2 check ____________   Solution (x, y) = ( ____ , ____ )';
      tell = 'Why must the solution (x, y) make BOTH equations true at the same time?';
    } else if (spec.kind === 'quadratic_box') {
      build = 'Place x\u00b2 in the top-left box and the constant c in the bottom-right box. Find two numbers that multiply to c and add to b to fill the diagonal linear terms.';
      how = 'Factor out the GCF of each row and column to read the two binomial factors (x + p)(x + q).';
      description = 'A 2 by 2 quadratic factoring area box paired with a sketch axis for vertex and x-intercepts.';
      shapes += text(134, 24, '2\u00d72 Factoring Area Box', 14);
      shapes += rect(54, 48, 80, 76, '#e2f5ee', 2) + text(94, 92, 'x\u00b2', 18);
      shapes += rect(134, 48, 80, 76, '#ffffff', 2) + text(174, 92, '___x', 15);
      shapes += rect(54, 124, 80, 76, '#ffffff', 2) + text(94, 168, '___x', 15);
      shapes += rect(134, 124, 80, 76, '#fef3c7', 2) + text(174, 168, 'c', 18);
      shapes += text(360, 24, 'Parabola Roots & Vertex', 14);
      shapes += line(260, 160, 460, 160, 2) + line(360, 44, 360, 240, 2);
      shapes += '<path d="M294 60 Q360 250 426 60" fill="none" stroke="' + blue + '" stroke-width="2.5"/>';
      shapes += dot(320, 160, 4.5, 'white') + dot(400, 160, 4.5, 'white') + dot(360, 206, 4.5, teal);
      shapes += text(360, 260, 'Zero-Product: (x + p)(x + q) = 0', 12);
      record = 'Product p\u00b7q = ____   Sum p+q = ____   Factored (x + ___)(x + ___)   Roots x = ____ , ____';
      tell = 'How do the factored binomials connect to where the parabola crosses the x-axis?';
    } else if (spec.kind === 'trig_triangle') {
      build = 'Mark the 90\u00b0 box first and label the Hypotenuse across from it. Locate reference angle \u03b8, then label Opposite (across from \u03b8) and Adjacent (next to \u03b8).';
      how = 'Use SOH-CAH-TOA: sin(\u03b8) = Opp/Hyp, cos(\u03b8) = Adj/Hyp, tan(\u03b8) = Opp/Adj.';
      description = 'A labeled right triangle showing the 90 degree box, reference angle theta, Opposite, Adjacent, and Hypotenuse.';
      shapes += '<polygon points="78,224 78,56 368,224" fill="#f8fafc" stroke="' + ink + '" stroke-width="2.5"/>';
      shapes += rect(78, 204, 20, 20, 'none', 1.8);
      shapes += '<path d="M318 224 A50 50 0 0 1 325 199" fill="none" stroke="' + blue + '" stroke-width="2.5"/>';
      shapes += text(306, 215, '\u03b8', 18);
      shapes += text(44, 144, 'Opp', 15) + text(222, 248, 'Adj', 15) + text(248, 126, 'Hyp', 15);
      shapes += text(240, 286, 'SOH: sin \u03b8 = Opp/Hyp   \u00b7   CAH: cos \u03b8 = Adj/Hyp   \u00b7   TOA: tan \u03b8 = Opp/Adj', 12);
      record = 'Opp = _____   Adj = _____   Hyp = _____   sin(\u03b8) = _____   cos(\u03b8) = _____   tan(\u03b8) = _____';
      tell = 'Why is the hypotenuse always the longest side and never labeled opposite or adjacent?';
    } else if (spec.kind === 'solid_3d') {
      build = 'Label radius r on the circular base and height h along the side. Compute the circular base area \u03c0r\u00b2 first, then multiply by height h for volume.';
      how = 'Square the radius BEFORE multiplying by \u03c0 \u2248 3.14.';
      description = 'A labeled circular base diagram beside a 3D cylinder showing radius r and height h.';
      shapes += '<circle cx="114" cy="140" r="64" fill="#f8fafc" stroke="' + ink + '" stroke-width="2.2"/>';
      shapes += dot(114, 140, 3.5, ink) + line(114, 140, 178, 140, 2.5);
      shapes += text(146, 130, 'r', 15) + text(114, 228, 'Base Area = \u03c0r\u00b2', 13);
      shapes += '<ellipse cx="332" cy="76" rx="64" ry="18" fill="#e2f5ee" stroke="' + ink + '" stroke-width="2.2"/>';
      shapes += line(268, 76, 268, 206, 2.2) + line(396, 76, 396, 206, 2.2);
      shapes += '<ellipse cx="332" cy="206" rx="64" ry="18" fill="#f8fafc" stroke="' + ink + '" stroke-width="2.2"/>';
      shapes += line(332, 76, 396, 76, 2.2) + text(364, 66, 'r', 14) + text(418, 146, 'h', 15);
      shapes += text(332, 248, 'Volume = \u03c0r\u00b2h', 13);
      record = 'Radius r = _____   r\u00b2 = _____   Base Area \u03c0r\u00b2 = _____   Height h = _____   Volume = _____';
      tell = 'How does doubling the radius affect the base area and volume of a cylinder?';
    } else if (spec.kind === 'exp_growth_curve') {
      build = 'Mark the initial value a on the y-axis, trace whether the base b > 1 (growth) or 0 < b < 1 (decay), and record each step multiplying by b.';
      how = 'Connect exponentials and logs: b^y = x means log_b(x) = y.';
      description = 'An exponential growth and decay coordinate curve y = a times b to the x with y-intercept marked at (0, a) and log inverse box.';
      shapes += line(38, 224, 444, 224, 2) + line(90, 26, 90, 250, 2);
      shapes += '<path d="M46 218 Q180 212 260 156 T412 36" fill="none" stroke="' + blue + '" stroke-width="2.6"/>';
      shapes += dot(90, 208, 4.5, teal) + text(124, 206, '(0, a)', 12);
      shapes += text(292, 42, 'y = a \u00b7 b^x  (b > 1 growth)', 13);
      shapes += rect(278, 240, 176, 56, '#f8fafc', 1.5) + text(366, 262, 'Log Inverse:', 12) + text(366, 284, 'b^y = x  \u21d4  log_b(x) = y', 12);
      record = 'Initial a = _____   Factor b = _____   Growth / Decay   x = _____   y = _____';
      tell = 'How is multiplying by a constant factor b different from adding a constant slope m?';
    } else if (spec.kind === 'rational_asymptote') {
      build = 'Factor numerator and denominator first. Set the denominator equal to 0 to mark excluded domain values (vertical asymptotes) as dashed lines.';
      how = 'Cancel common factors only after noting every excluded value from the original denominator.';
      description = 'A rational function graph showing dashed vertical and horizontal asymptotes with two hyperbolic branches and a domain restriction box.';
      shapes += line(34, 150, 446, 150, 2) + line(240, 24, 240, 276, 2);
      shapes += '<line x1="296" y1="28" x2="296" y2="272" stroke="' + teal + '" stroke-width="2" stroke-dasharray="6 4"/>';
      shapes += '<line x1="38" y1="112" x2="442" y2="112" stroke="' + teal + '" stroke-width="2" stroke-dasharray="6 4"/>';
      shapes += '<path d="M52 122 Q240 128 282 264" fill="none" stroke="' + blue + '" stroke-width="2.5"/>';
      shapes += '<path d="M310 34 Q332 104 436 108" fill="none" stroke="' + blue + '" stroke-width="2.5"/>';
      shapes += text(344, 42, 'Vertical Asymptote (denom = 0)', 11);
      record = 'Factored numerator ____________   Denominator = 0 -> x \u2260 ______   Simplified form ______________';
      tell = 'Why must you find domain restrictions BEFORE canceling common factors?';
    } else if (spec.kind === 'normal_curve') {
      build = 'Label the mean \u03bc at the center and mark \u00b11\u03c3, \u00b12\u03c3, and \u00b13\u03c3 ticks. Use the 68\u201395\u201399.7% Empirical Rule and z = (x \u2212 \u03bc) / \u03c3 to find percentages.';
      how = 'Check symmetry: half the data (50%) lies on each side of the mean \u03bc.';
      description = 'A symmetric normal distribution bell curve marked at negative 3 to positive 3 standard deviations showing 68, 95, and 99.7 percent bands.';
      shapes += line(24, 214, 456, 214, 2);
      shapes += '<path d="M34 212 C110 210 156 172 192 98 C212 56 226 42 240 42 C254 42 268 56 288 98 C324 172 370 210 446 212" fill="#e2f5ee" stroke="' + blue + '" stroke-width="2.6"/>';
      [-3, -2, -1, 0, 1, 2, 3].forEach(function (z) {
        var zx = 240 + z * 62;
        shapes += line(zx, 206, zx, 222, z === 0 ? 3 : 1.5);
        shapes += text(zx, 240, z === 0 ? '\u03bc' : ((z > 0 ? '+' : '\u2212') + Math.abs(z) + '\u03c3'), 12);
      });
      shapes += text(240, 152, '68% (\u00b11\u03c3)', 13) + text(240, 178, '95% (\u00b12\u03c3)  \u00b7  99.7% (\u00b13\u03c3)', 12);
      record = 'Mean \u03bc = _____   SD \u03c3 = _____   z = (x \u2212 \u03bc)/\u03c3 = _____   Band / Percent = _____';
      tell = 'How does a z-score tell you how far a value sits above or below the mean?';
    } else {
      build = 'Write the ending amount. Undo the last change first. Then undo the earlier change to find the start.';
      how = 'Check your work by going forward. Add a sign and an amount for each move.';
      description = 'Two paths with boxes for amounts and changes. The first works back. The second checks forward.';
      ['Work back', 'Check forward'].forEach(function (word, i) {
        var y = 27 + 166 * i;
        shapes += text(240, y, word, 18);
        blanks(y + 28, i ? ['Start', 'Change 1', 'Middle', 'Change 2', 'End'] :
          ['End', 'Undo 2', 'Middle', 'Undo 1', 'Start'], [84, 84, 84, 84, 84]);
      });
      record = 'Starting amount ______    Ending amount ______    Unit ______________';
      tell = 'Point to the two moves that cancel each other. How can you check both changes?';
    }
    return '<main class="mr-sheet mr-mat"><p class="paper-type">Build a model · Mat ' + lesson.number + '</p>' +
      '<h1>' + escText(lesson.title) + '</h1>' +
      '<p>Name ________________________ &nbsp; Problem ______ &nbsp; Date ____________</p>' +
      '<section><h2>1 &nbsp; Build it</h2><p>' + build + '</p><p>' + how + '</p>' +
      matArt(description, shapes) + '</section><section><h2>2 &nbsp; Record what you made</h2>' +
      '<p class="answer">' + record + '</p></section><section><h2>3 &nbsp; Explain and check</h2><p>' + tell + '</p>' +
      '<div class="line"></div><div class="line"></div></section><p class="record">Cover the mat and solve again. Check with your model.</p></main>';
  }

  function hsVisualSvg(spec) {
    var s = spec && typeof spec === 'object' ? spec : {};
    var k = String(s.kind || '').trim();
    var body = '';
    var w = 320, h = 160;
    if (k === 'exp_scale') {
      w = 340; h = 128;
      var lo = Number.isFinite(Number(s.minExp)) ? Number(s.minExp) : -4;
      var hi = Number.isFinite(Number(s.maxExp)) ? Number(s.maxExp) : 4;
      if (hi <= lo) { lo = -4; hi = 4; }
      var steps = hi - lo;
      var xOf = function (e) { return 28 + ((e - lo) / steps) * 284; };
      body += text(170, 20, escText(s.caption || 'Powers of 10 Place-Value Shift'), 12);
      body += line(24, 72, 316, 72, 2);
      for (var e = lo; e <= hi; e++) {
        var px = Math.round(xOf(e) * 10) / 10;
        body += line(px, e === 0 ? 60 : 65, px, e === 0 ? 84 : 79, e === 0 ? 3 : 1.5);
        body += text(px, 100, '10^' + (e < 0 ? ('\u2212' + Math.abs(e)) : String(e)), 10);
      }
      var fromE = Number.isFinite(Number(s.fromExp)) ? Number(s.fromExp) : 0;
      var toE = Number.isFinite(Number(s.toExp)) ? Number(s.toExp) : 3;
      var fx = Math.round(xOf(Math.max(lo, Math.min(hi, fromE))) * 10) / 10;
      var tx = Math.round(xOf(Math.max(lo, Math.min(hi, toE))) * 10) / 10;
      body += dot(fx, 72, 4.5, 'white') + dot(tx, 72, 5, blue);
      if (fx !== tx) {
        body += '<path d="M' + fx + ' 62 Q' + ((fx + tx) / 2).toFixed(1) + ' 28 ' + tx + ' 62" fill="none" stroke="' + blue + '" stroke-width="2.2"/>';
        body += text((fx + tx) / 2, 42, escText(s.shiftLabel || (toE > fromE ? ('\u00d7 10^' + (toE - fromE)) : ('\u00f7 10^' + (fromE - toE)))), 11);
      }
      if (s.subLabel) body += text(170, 119, escText(s.subLabel), 11);
    } else if (k === 'radical_square') {
      w = 320; h = 152;
      body += rect(104, 12, 112, 30, '#f8fafc', 1.8) + text(160, 32, escText(s.topLabel || '\u221a(n)'), 14);
      body += line(140, 42, 86, 68, 1.8) + line(180, 42, 234, 68, 1.8);
      body += rect(34, 68, 104, 64, '#e2f5ee', 2) + text(86, 94, escText(s.squareLabel || 'Perfect Square'), 11) + text(86, 118, escText(s.rootLabel || 'a \u00d7 a'), 12);
      body += rect(182, 68, 104, 64, '#fef3c7', 1.8) + text(234, 94, escText(s.leftoverLabel || 'Leftover'), 11) + text(234, 118, escText(s.leftoverVal || '\u221ab'), 12);
      if (s.caption) body += text(160, 146, escText(s.caption), 10.5);
    } else if (k === 'systems_graph') {
      w = 300; h = 190;
      var minX = Number.isFinite(Number(s.minX)) ? Number(s.minX) : -2;
      var maxX = Number.isFinite(Number(s.maxX)) ? Number(s.maxX) : 10;
      var minY = Number.isFinite(Number(s.minY)) ? Number(s.minY) : -2;
      var maxY = Number.isFinite(Number(s.maxY)) ? Number(s.maxY) : 10;
      var gx = function (v) { return 42 + ((v - minX) / (maxX - minX)) * 214; };
      var gy = function (v) { return 158 - ((v - minY) / (maxY - minY)) * 126; };
      var xStep = (maxX - minX) <= 10 ? 2 : 4;
      var yStep = (maxY - minY) <= 10 ? 2 : 4;
      for (var xi = Math.ceil(minX / xStep) * xStep; xi <= maxX; xi += xStep) {
        var px = gx(xi).toFixed(1);
        body += '<line x1="' + px + '" y1="32" x2="' + px + '" y2="158" stroke="' + (xi === 0 ? ink : '#cbd5e1') + '" stroke-width="' + (xi === 0 ? 2 : 1) + '"/>';
        body += text(Number(px), 173, xi < 0 ? ('\u2212' + Math.abs(xi)) : String(xi), 10);
      }
      for (var yi = Math.ceil(minY / yStep) * yStep; yi <= maxY; yi += yStep) {
        var py = gy(yi).toFixed(1);
        body += '<line x1="42" y1="' + py + '" x2="256" y2="' + py + '" stroke="' + (yi === 0 ? ink : '#cbd5e1') + '" stroke-width="' + (yi === 0 ? 2 : 1) + '"/>';
        body += '<text x="34" y="' + (Number(py) + 4).toFixed(1) + '" text-anchor="end" font-family="system-ui,sans-serif" font-size="10" fill="' + ink + '">' + (yi < 0 ? ('\u2212' + Math.abs(yi)) : String(yi)) + '</text>';
      }
      var l1 = Array.isArray(s.line1) ? s.line1 : [0, 10, 10, 0];
      var l2 = Array.isArray(s.line2) ? s.line2 : [4, 0, 10, 6];
      body += '<line x1="' + gx(l1[0]).toFixed(1) + '" y1="' + gy(l1[1]).toFixed(1) + '" x2="' + gx(l1[2]).toFixed(1) + '" y2="' + gy(l1[3]).toFixed(1) + '" stroke="' + blue + '" stroke-width="2.2"/>';
      body += '<line x1="' + gx(l2[0]).toFixed(1) + '" y1="' + gy(l2[1]).toFixed(1) + '" x2="' + gx(l2[2]).toFixed(1) + '" y2="' + gy(l2[3]).toFixed(1) + '" stroke="' + teal + '" stroke-width="2.2" stroke-dasharray="5 3"/>';
      if (Number.isFinite(Number(s.ix)) && Number.isFinite(Number(s.iy))) {
        var ixP = gx(Number(s.ix)), iyP = gy(Number(s.iy));
        body += '<circle cx="' + ixP.toFixed(1) + '" cy="' + iyP.toFixed(1) + '" r="5" fill="#ffffff" stroke="' + ink + '" stroke-width="2.2"/>';
        if (s.intersectionLabel) {
          body += text(Math.min(246, ixP + 26), Math.max(44, iyP - 8), escText(s.intersectionLabel), 11);
        }
      }
      if (s.label1) body += text(104, 20, escText(s.label1), 10.5);
      if (s.label2) body += text(218, 20, escText(s.label2), 10.5);
    } else if (k === 'quadratic_box') {
      w = 320; h = 156;
      if (s.mode === 'parabola') {
        body += line(36, 108, 284, 108, 2) + line(160, 18, 160, 144, 2);
        body += '<path d="M74 26 Q160 198 246 26" fill="none" stroke="' + blue + '" stroke-width="2.4"/>';
        body += dot(112, 108, 4.5, 'white') + dot(208, 108, 4.5, 'white') + dot(160, 112, 3.5, teal);
        body += text(160, 14, escText(s.caption || 'y = ax\u00b2 + bx + c'), 11.5);
        body += text(112, 126, escText(s.root1Label || 'r\u2081'), 11) + text(208, 126, escText(s.root2Label || 'r\u2082'), 11);
      } else {
        body += text(160, 16, escText(s.caption || 'Factoring Area Box'), 12);
        body += text(124, 34, escText(s.top1 || 'x'), 12) + text(206, 34, escText(s.top2 || '?'), 12);
        body += text(68, 68, escText(s.left1 || 'x'), 12) + text(68, 114, escText(s.left2 || '?'), 12);
        body += rect(84, 42, 80, 44, '#e2f5ee', 1.8) + text(124, 69, escText(s.tl || 'x\u00b2'), 13);
        body += rect(164, 42, 80, 44, '#ffffff', 1.8) + text(204, 69, escText(s.tr || '?x'), 12);
        body += rect(84, 86, 80, 44, '#ffffff', 1.8) + text(124, 113, escText(s.bl || '?x'), 12);
        body += rect(164, 86, 80, 44, '#fef3c7', 1.8) + text(204, 113, escText(s.br || 'c'), 13);
        if (s.subLabel) body += text(160, 148, escText(s.subLabel), 10.5);
      }
    } else if (k === 'trig_triangle') {
      w = 290; h = 154;
      body += '<polygon points="62,122 62,28 228,122" fill="#f8fafc" stroke="' + ink + '" stroke-width="2.2"/>';
      body += rect(62, 108, 14, 14, 'none', 1.6);
      body += '<path d="M192 122 A36 36 0 0 1 198 104" fill="none" stroke="' + blue + '" stroke-width="2"/>';
      body += text(182, 116, '\u03b8', 13);
      body += text(34, 78, escText(s.opp || 'Opp'), 12);
      body += text(145, 140, escText(s.adj || 'Adj'), 12);
      body += text(162, 66, escText(s.hyp || 'Hyp'), 12);
      if (s.caption) body += text(145, 16, escText(s.caption), 11);
    } else if (k === 'solid_3d') {
      w = 270; h = 152;
      if (s.shape === 'circle') {
        body += '<circle cx="135" cy="76" r="50" fill="#f8fafc" stroke="' + ink + '" stroke-width="2.2"/>';
        body += dot(135, 76, 3, ink) + line(135, 76, 185, 76, 2.2);
        body += text(160, 68, escText(s.r || 'r'), 12);
        body += text(135, 142, escText(s.caption || 'Circle · Area = \u03c0r\u00b2'), 11);
      } else {
        body += '<ellipse cx="118" cy="36" rx="50" ry="14" fill="#e2f5ee" stroke="' + ink + '" stroke-width="2"/>';
        body += line(68, 36, 68, 112, 2) + line(168, 36, 168, 112, 2);
        body += '<ellipse cx="118" cy="112" rx="50" ry="14" fill="#f8fafc" stroke="' + ink + '" stroke-width="2"/>';
        body += line(118, 36, 168, 36, 2) + dot(118, 36, 3, ink);
        body += text(143, 28, escText(s.r || 'r'), 11.5);
        body += text(198, 78, escText(s.h || 'h'), 12);
        body += text(135, 144, escText(s.caption || 'Cylinder · V = \u03c0r\u00b2h'), 11);
      }
    } else if (k === 'exp_growth_curve') {
      w = 320; h = 158;
      body += text(160, 16, escText(s.caption || 'Exponential Growth / Decay & Logs'), 11.5);
      body += line(36, 124, 286, 124, 2) + line(86, 26, 86, 140, 2);
      if (s.decay) {
        body += '<path d="M52 34 Q130 116 276 121" fill="none" stroke="' + blue + '" stroke-width="2.4"/>';
      } else {
        body += '<path d="M46 121 Q158 118 214 78 T276 32" fill="none" stroke="' + blue + '" stroke-width="2.4"/>';
      }
      body += dot(86, s.decay ? 58 : 112, 4.5, teal);
      body += text(118, s.decay ? 54 : 106, escText(s.yIntLabel || '(0, a)'), 10.5);
      if (s.subLabel) body += text(160, 148, escText(s.subLabel), 10.5);
    } else if (k === 'rational_asymptote') {
      w = 320; h = 160;
      body += text(160, 16, escText(s.caption || 'Rational Function & Domain Asymptote'), 11.5);
      body += line(32, 92, 288, 92, 1.8) + line(146, 24, 146, 142, 1.8);
      body += '<line x1="186" y1="26" x2="186" y2="140" stroke="' + teal + '" stroke-width="2" stroke-dasharray="5 3"/>';
      body += '<line x1="36" y1="74" x2="284" y2="74" stroke="' + teal + '" stroke-width="1.6" stroke-dasharray="5 3"/>';
      body += '<path d="M44 82 Q150 86 176 138" fill="none" stroke="' + blue + '" stroke-width="2.2"/>';
      body += '<path d="M196 30 Q212 68 278 71" fill="none" stroke="' + blue + '" stroke-width="2.2"/>';
      body += text(234, 42, escText(s.asymptoteLabel || 'x \u2260 excluded'), 10.5);
      if (s.subLabel) body += text(160, 152, escText(s.subLabel), 10.5);
    } else if (k === 'normal_curve') {
      w = 340; h = 158;
      body += text(170, 16, escText(s.caption || 'Normal Distribution (68\u201395\u201399.7% Rule)'), 11.5);
      body += line(24, 114, 316, 114, 2);
      body += '<path d="M32 113 C86 112 116 90 140 54 C152 36 161 28 170 28 C179 28 188 36 200 54 C224 90 254 112 308 113" fill="#e2f5ee" stroke="' + blue + '" stroke-width="2.3"/>';
      [-3, -2, -1, 0, 1, 2, 3].forEach(function (z) {
        var zx = 170 + z * 42;
        body += line(zx, 108, zx, 120, z === 0 ? 2.8 : 1.3);
        body += text(zx, 134, z === 0 ? '\u03bc' : ((z > 0 ? '+' : '\u2212') + Math.abs(z) + '\u03c3'), 9.5);
      });
      body += text(170, 86, '68% (\u00b11\u03c3)', 10.5);
      body += text(170, 104, '95% (\u00b12\u03c3) \u00b7 99.7% (\u00b13\u03c3)', 9.5);
      if (s.subLabel) body += text(170, 150, escText(s.subLabel), 10);
    } else {
      return '';
    }
    return picture(w, h, body);
  }

  function piecesPage() {
    var shapes = '';
    function counters(y0, size, columns, label) {
      shapes += text(240, y0 - 9, label, 14);
      for (var i = 0; i < 30; i++) {
        var x = 240 - columns * size / 2 + size * (i % columns), y = y0 + size * Math.floor(i / columns);
        var cx = x + size / 2, cy = y + size / 2;
        shapes += rect(x, y, size, size) + dot(cx, cy, size * .36, 'white');
        if (i % 2) shapes += dot(cx, cy, size * .1, ink);
        else shapes += line(cx - size / 5, cy, cx + size / 5, cy, 3);
      }
    }
    counters(28, 28, 15, 'Small counters for pairs and groups');
    counters(115, 50, 6, 'Large counters for frames or a tabletop');
    shapes += text(240, 394, 'Signs for equations and story plans', 14);
    ['+', '−', '×', '÷', '=', '?'].forEach(function (symbol, i) {
      [426, 470].forEach(function (y) {
        var x = 130 + i * 44;
        shapes += rect(x - 22, y - 22, 44, 44) + text(x, y + 9, symbol, 26);
      });
    });
    return '<main class="mr-sheet mr-mat mr-pieces"><p class="paper-type">Build a model · All lessons</p>' +
      '<h1>Counters and signs</h1><p>Cut along the straight lines. Use the circles as counters. The dot and line mark two sets.</p>' +
      matArt('Thirty small and thirty large counters. Two copies of each operation sign, equals sign and question mark.', shapes, 500) +
      '<p class="record">Keep the pieces for another lesson. You can also draw directly on a copy of the mat.</p></main>';
  }

  var HS_KINDS = ['exp_scale', 'radical_square', 'systems_graph', 'quadratic_box', 'trig_triangle', 'solid_3d', 'exp_growth_curve', 'rational_asymptote', 'normal_curve'];
  var KINDS = ['frame', 'pairs', 'line', 'groups', 'bars', 'grid', 'story', 'reverse', 'ratio', 'balance', 'coordinate', 'inequality', 'chips', 'distributive', 'data_plot', 'pythagorean'].concat(HS_KINDS);
  var SECONDARY_KINDS = ['ratio', 'balance', 'coordinate', 'inequality', 'chips', 'distributive', 'data_plot', 'pythagorean'].concat(HS_KINDS);
  return {
    task: task,
    firstMove: firstMove,
    matPage: matPage,
    piecesPage: piecesPage,
    hsVisualSvg: hsVisualSvg,
    kinds: KINDS,
    secondaryKinds: SECONDARY_KINDS,
    hsKinds: HS_KINDS,
    describeTableModel: describeTableModel,
    createModelTableDisclosure: createModelTableDisclosure,
    createEquationMath: createEquationMath
  };
});
