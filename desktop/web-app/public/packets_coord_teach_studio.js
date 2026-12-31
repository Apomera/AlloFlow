// AlloFlow Packets: On-Screen Coordinate Plane, Slope & Linear Functions CRA Studio.
// Built on unified Teach Studio Core + Shell (offline-first, strict CSP, zero inline styles).
// Parses y = mx + b, two-point slope (x1,y1) -> (x2,y2), plot (x,y), and linear systems y = m1x + b1 ; y = m2x + b2.
(function (root) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var GRID_MIN = -8;
  var GRID_MAX = 8;
  var MAX_PROBLEMS = 16;
  var FIRMUP_KIND = 'alloflow-coord-firmup/1';
  var STORE_KEY = 'alloflow-coord-teach-firmup/1';

  var CORE = (root && root.AlloPacketTeachCore)
    || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction)
    || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var PRESETS = [
    {
      id: 'coord_plot_quadrants_g6',
      title: 'Quadrants & Ordered Pairs (Grades 6–7)',
      lines: 'plot (3, 4)\nplot (-4, 2)\nplot (-3, -5)\nplot (5, -2)\nplot (0, 6)'
    },
    {
      id: 'slope_two_points_g78',
      title: 'Rise-Over-Run Slope from Two Points (Grades 7–8)',
      lines: '(0, 1) -> (2, 5)\n(1, 2) -> (4, 8)\n(-2, 4) -> (2, 0)\n(-3, -2) -> (3, 4)\n(0, 5) -> (3, -1)'
    },
    {
      id: 'linear_slope_intercept_g8',
      title: 'Graphing Linear Functions y = mx + b (Grade 8 / Algebra 1)',
      lines: 'y = 2x - 1\ny = -x + 3\ny = 1/2x + 2\ny = -2x + 4\ny = 3x - 3'
    },
    {
      id: 'linear_systems_g89',
      title: 'Systems of Linear Equations — Intersection (Algebra 1)',
      lines: 'y = x + 1 ; y = -x + 5\ny = 2x - 1 ; y = x + 2\ny = -x + 4 ; y = 2x - 2\ny = 1/2x + 1 ; y = -1/2x + 3'
    }
  ];

  var DIAG_CODES = ['diag_slope_inverted_run_rise', 'diag_sign_error', 'diag_eq_inverse', 'diag_wrong_direction'];

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }

  function fmtNum(v) {
    if (!Number.isFinite(v)) return '0';
    var r = Math.round(v * 1000) / 1000;
    if (Math.abs(r) < 1e-9) return '0';
    if (Math.abs(r - Math.round(r)) < 1e-9) return r < 0 ? ('−' + Math.abs(Math.round(r))) : String(Math.round(r));
    return r < 0 ? ('−' + String(Math.abs(r))) : String(r);
  }

  function fmtFrac(num, den) {
    if (!den) return 'undefined';
    if (num === 0) return '0';
    var neg = (num < 0) !== (den < 0);
    var an = Math.abs(num), ad = Math.abs(den);
    var g = gcd(an, ad);
    var rn = an / g, rd = ad / g;
    return (neg ? '−' : '') + (rd === 1 ? String(rn) : (rn + '/' + rd));
  }

  function parseCoeff(raw) {
    var s = String(raw || '').replace(/\u2212|\u2013/g, '-').replace(/\s+/g, '');
    if (!s || s === '+') return { num: 1, den: 1, val: 1 };
    if (s === '-') return { num: -1, den: 1, val: -1 };
    var fm = /^([+-]?\d+)\/(\d+)$/.exec(s);
    if (fm && Number(fm[2]) !== 0) {
      var n = Number(fm[1]), d = Number(fm[2]);
      return { num: n, den: d, val: n / d };
    }
    var n2 = Number(s);
    if (!Number.isFinite(n2)) return null;
    if (Math.abs(n2 - Math.round(n2)) < 1e-9) return { num: Math.round(n2), den: 1, val: Math.round(n2) };
    return { num: Math.round(n2 * 100), den: 100, val: n2 };
  }

  function parseLinearEq(raw) {
    var clean = String(raw || '').replace(/\u2212|\u2013/g, '-').replace(/\s+/g, '').toLowerCase();
    // Normalize function notation f(x)=... / g(x)=... -> y=...
    clean = clean.replace(/^[a-z]\(x\)=/, 'y=');
    var m = /^y=([+-]?(?:\d+\/\d+|\d+(?:\.\d+)?)?)x([+-]\d+(?:\/\d+|\.\d+)?)?$/.exec(clean);
    if (m) {
      var sl = parseCoeff(m[1]);
      var ic = m[2] ? parseCoeff(m[2]) : { num: 0, den: 1, val: 0 };
      if (!sl || !ic) return null;
      return { m: sl.val, mNum: sl.num, mDen: sl.den, b: ic.val, bLabel: fmtNum(ic.val), mLabel: fmtFrac(sl.num, sl.den) };
    }
    // Reversed slope-intercept: y = b + mx or y = b - mx
    var rev = /^y=([+-]?\d+(?:\/\d+|\.\d+)?)([+-](?:\d+\/\d+|\d+(?:\.\d+)?)?)x$/.exec(clean);
    if (rev) {
      var rIc = parseCoeff(rev[1]);
      var rSl = parseCoeff(rev[2]);
      if (!rIc || !rSl) return null;
      return { m: rSl.val, mNum: rSl.num, mDen: rSl.den, b: rIc.val, bLabel: fmtNum(rIc.val), mLabel: fmtFrac(rSl.num, rSl.den) };
    }
    var cOnly = /^y=([+-]?\d+(?:\/\d+|\.\d+)?)$/.exec(clean);
    if (cOnly) {
      var cv = parseCoeff(cOnly[1]);
      if (!cv) return null;
      return { m: 0, mNum: 0, mDen: 1, b: cv.val, bLabel: fmtNum(cv.val), mLabel: '0' };
    }
    // Standard form: Ax + By = C (or By + Ax = C)
    var std = /^([+-]?(?:\d+\/\d+|\d+(?:\.\d+)?)?)x([+-](?:\d+\/\d+|\d+(?:\.\d+)?)?)y=([+-]?\d+(?:\/\d+|\.\d+)?)$/.exec(clean);
    var stdRev = !std ? /^([+-]?(?:\d+\/\d+|\d+(?:\.\d+)?)?)y([+-](?:\d+\/\d+|\d+(?:\.\d+)?)?)x=([+-]?\d+(?:\/\d+|\.\d+)?)$/.exec(clean) : null;
    if (std || stdRev) {
      var cA = parseCoeff(std ? std[1] : stdRev[2]);
      var cB = parseCoeff(std ? std[2] : stdRev[1]);
      var cC = parseCoeff(std ? std[3] : stdRev[3]);
      if (!cA || !cB || !cC || Math.abs(cB.val) < 1e-9) return null;
      var mVal = -cA.val / cB.val;
      var bVal = cC.val / cB.val;
      var mNum = -(cA.num * cB.den);
      var mDen = cA.den * cB.num;
      if (mDen < 0) { mNum = -mNum; mDen = -mDen; }
      var g = gcd(mNum, mDen);
      mNum = Math.round(mNum / g);
      mDen = Math.round(mDen / g) || 1;
      return { m: mVal, mNum: mNum, mDen: mDen, b: bVal, bLabel: fmtNum(bVal), mLabel: fmtFrac(mNum, mDen) };
    }
    return null;
  }

  function quadrantOf(x, y) {
    if (x === 0 && y === 0) return 'Origin (0, 0)';
    if (x === 0) return 'y-axis';
    if (y === 0) return 'x-axis';
    if (x > 0 && y > 0) return 'Quadrant I (+, +)';
    if (x < 0 && y > 0) return 'Quadrant II (−, +)';
    if (x < 0 && y < 0) return 'Quadrant III (−, −)';
    return 'Quadrant IV (+, −)';
  }

  function buildXyTableRows(prob) {
    if (!prob) return [];
    if (prob.kind === 'point') {
      return [{ x: prob.x, y: prob.y, label: quadrantOf(prob.x, prob.y) }];
    }
    if (prob.kind === 'two_points') {
      return [
        { x: prob.x1, y: prob.y1, label: 'Point 1' },
        { x: prob.x2, y: prob.y2, label: 'Point 2' },
      ];
    }
    var eq = prob.kind === 'system' ? prob.eq1 : prob.eq;
    if (!eq) return [];
    var step = Math.max(1, Math.min(4, Math.abs(eq.mDen || 1)));
    var rows = [];
    for (var k = -2; k <= 2; k++) {
      var xv = k * step;
      if (xv < GRID_MIN || xv > GRID_MAX) continue;
      var yv = eq.m * xv + eq.b;
      if (yv >= GRID_MIN && yv <= GRID_MAX) {
        var row = { x: xv, y: Math.round(yv * 1000) / 1000 };
        if (prob.kind === 'system' && prob.eq2) {
          row.y2 = Math.round((prob.eq2.m * xv + prob.eq2.b) * 1000) / 1000;
        }
        rows.push(row);
      }
    }
    if (prob.kind === 'system' && prob.intersection) {
      var ix = prob.intersection.x;
      if (!rows.some(function (r) { return Math.abs(r.x - ix) < 1e-6; })) {
        rows.push({ x: ix, y: prob.intersection.y, y2: prob.intersection.y, isIntersection: true });
        rows.sort(function (a, b) { return a.x - b.x; });
      }
    }
    return rows;
  }

  function analyzeCoordProblem(rawLine) {
    var raw = String(rawLine || '').trim();
    if (!raw) return null;

    // 1. System of two linear equations: y = m1x + b1 ; y = m2x + b2
    if (raw.indexOf(';') >= 0) {
      var parts = raw.split(';').map(function (s) { return s.trim(); }).filter(Boolean);
      if (parts.length === 2) {
        var e1 = parseLinearEq(parts[0]);
        var e2 = parseLinearEq(parts[1]);
        if (e1 && e2) {
          var dm = e1.m - e2.m;
          var inter = null;
          var ansText = '';
          if (Math.abs(dm) < 1e-9) {
            ansText = Math.abs(e1.b - e2.b) < 1e-9 ? 'Infinitely many solutions (same line)' : 'No solution (parallel lines)';
          } else {
            var ix = Math.round(((e2.b - e1.b) / dm) * 1000) / 1000;
            var iy = Math.round((e1.m * ix + e1.b) * 1000) / 1000;
            inter = { x: ix, y: iy };
            ansText = '(' + fmtNum(ix) + ', ' + fmtNum(iy) + ')';
          }
          return {
            id: 'sys:' + parts[0] + ';' + parts[1],
            raw: raw,
            kind: 'system',
            expr: parts[0] + '  and  ' + parts[1],
            eq1: e1,
            eq2: e2,
            intersection: inter,
            answerText: ansText,
            cue: 'Graph both lines using their y-intercepts and rise/run slopes, then locate the intersection point (x, y) where both equations are true.',
            stepsText: 'Line 1: m = ' + e1.mLabel + ', b = ' + e1.bLabel + ' | Line 2: m = ' + e2.mLabel + ', b = ' + e2.bLabel + ' → Intersection: ' + ansText,
          };
        }
      }
    }

    // 2. Two-point slope: (x1, y1) -> (x2, y2) (supports integers & decimals)
    var twoPtRe = /^\(\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*\)\s*(?:->|→|to|and)\s*\(\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*\)$/i;
    var tp = twoPtRe.exec(raw.replace(/\u2212|\u2013/g, '-'));
    if (tp) {
      var x1 = Number(tp[1]), y1 = Number(tp[2]), x2 = Number(tp[3]), y2 = Number(tp[4]);
      var rise = Math.round((y2 - y1) * 1000) / 1000;
      var run = Math.round((x2 - x1) * 1000) / 1000;
      var slopeLabel = Math.abs(run) < 1e-9 ? 'undefined' : fmtFrac(Math.round(rise * 100), Math.round(run * 100));
      var mVal = Math.abs(run) < 1e-9 ? null : (rise / run);
      var bVal = mVal === null ? null : (y1 - mVal * x1);
      return {
        id: 'tp:' + x1 + ',' + y1 + ':' + x2 + ',' + y2,
        raw: raw,
        kind: 'two_points',
        expr: '(' + fmtNum(x1) + ', ' + fmtNum(y1) + ') → (' + fmtNum(x2) + ', ' + fmtNum(y2) + ')',
        x1: x1, y1: y1, x2: x2, y2: y2,
        rise: rise, run: run,
        eq: mVal !== null ? { m: mVal, mNum: rise, mDen: run, b: bVal, mLabel: slopeLabel, bLabel: fmtNum(bVal) } : null,
        answerText: 'm = ' + slopeLabel + ' (rise ' + fmtNum(rise) + ' / run ' + fmtNum(run) + ')',
        cue: 'Plot both points, draw the right triangle between them, and compute slope m = rise (Δy) ÷ run (Δx) — vertical over horizontal!',
        stepsText: 'Δy = ' + fmtNum(y2) + ' − ' + fmtNum(y1) + ' = ' + fmtNum(rise) + ', Δx = ' + fmtNum(x2) + ' − ' + fmtNum(x1) + ' = ' + fmtNum(run) + ' → m = ' + slopeLabel,
      };
    }

    // 3. Single point plot: plot (x, y) or (x, y) (supports integers & decimals)
    var ptRe = /^(?:plot\s*)?\(\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*\)$/i;
    var pm = ptRe.exec(raw.replace(/\u2212|\u2013/g, '-'));
    if (pm) {
      var px = Number(pm[1]), py = Number(pm[2]);
      return {
        id: 'pt:' + px + ',' + py,
        raw: raw,
        kind: 'point',
        expr: 'Plot (' + fmtNum(px) + ', ' + fmtNum(py) + ')',
        x: px, y: py,
        quadrant: quadrantOf(px, py),
        answerText: '(' + fmtNum(px) + ', ' + fmtNum(py) + ') · ' + quadrantOf(px, py),
        cue: 'Start at the origin (0, 0): walk horizontally along the x-axis first (' + fmtNum(px) + '), then vertically along y (' + fmtNum(py) + ').',
        stepsText: 'x = ' + fmtNum(px) + ' (horizontal), y = ' + fmtNum(py) + ' (vertical) → ' + quadrantOf(px, py),
      };
    }

    // 4. Linear equation: y = mx + b, f(x) = mx + b, or standard form Ax + By = C
    var eq = parseLinearEq(raw);
    if (eq) {
      return {
        id: 'eq:' + raw.replace(/\s+/g, ''),
        raw: raw,
        kind: 'linear',
        expr: raw.replace(/-/g, '−'),
        eq: eq,
        answerText: 'm = ' + eq.mLabel + ', y-intercept (0, ' + eq.bLabel + ')',
        cue: 'Plot the y-intercept (0, ' + eq.bLabel + ') first, then step rise ' + fmtNum(eq.mNum) + ' and run ' + fmtNum(eq.mDen) + ' to find the next point.',
        stepsText: 'Start at (0, ' + eq.bLabel + '), apply slope m = ' + eq.mLabel + ' (rise ' + fmtNum(eq.mNum) + ', run ' + fmtNum(eq.mDen) + ').',
      };
    }

    return null;
  }

  function parseCoordLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_PROBLEMS; i++) {
      var p = analyzeCoordProblem(lines[i]);
      if (p && !seen[p.id]) {
        seen[p.id] = true;
        out.push(p);
      }
    }
    return out;
  }

  function svgEl(doc, tag, attrs, text) {
    var el = doc.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
    }
    if (text != null) el.textContent = String(text);
    return el;
  }

  function clipLineToGrid(eq) {
    if (!eq) return null;
    var pts = [];
    function pushPt(x, y) {
      if (x >= GRID_MIN - 1e-6 && x <= GRID_MAX + 1e-6 && y >= GRID_MIN - 1e-6 && y <= GRID_MAX + 1e-6) {
        if (!pts.some(function (p) { return Math.abs(p.x - x) < 1e-4 && Math.abs(p.y - y) < 1e-4; })) {
          pts.push({ x: x, y: y });
        }
      }
    }
    pushPt(GRID_MIN, eq.m * GRID_MIN + eq.b);
    pushPt(GRID_MAX, eq.m * GRID_MAX + eq.b);
    if (Math.abs(eq.m) > 1e-9) {
      pushPt((GRID_MIN - eq.b) / eq.m, GRID_MIN);
      pushPt((GRID_MAX - eq.b) / eq.m, GRID_MAX);
    }
    return pts.length >= 2 ? [pts[0], pts[1]] : null;
  }

  // Pure-DOM 4-quadrant interactive SVG coordinate plane (-8..8)
  function buildCoordPlaneSvg(doc, prob, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var showTarget = !!o.showTarget;
    var showSlopeTriangle = !!o.showSlopeTriangle;
    var plotted = Array.isArray(o.plottedPoints) ? o.plottedPoints : [];
    var W = 400, H = 400, pad = 28;
    var span = GRID_MAX - GRID_MIN;
    var cell = (W - pad * 2) / span;
    function px(x) { return pad + (x - GRID_MIN) * cell; }
    function py(y) { return pad + (GRID_MAX - y) * cell; }

    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'cp-visual-svg',
      role: 'group',
      'data-cp-grid': '1',
      'aria-label': 'Four-quadrant coordinate plane from -8 to 8 for ' + (prob ? prob.expr : 'graphing')
    });
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 10, fill: '#ffffff', stroke: '#cbd5e1', 'stroke-width': 1.5 }));

    // Grid lines (-8..8)
    for (var g = GRID_MIN; g <= GRID_MAX; g++) {
      var gx = px(g), gy = py(g);
      var isAxis = g === 0;
      svg.appendChild(svgEl(doc, 'line', { x1: gx.toFixed(1), y1: pad, x2: gx.toFixed(1), y2: H - pad, stroke: isAxis ? '#0f172a' : '#e2e8f0', 'stroke-width': isAxis ? 2.4 : 1 }));
      svg.appendChild(svgEl(doc, 'line', { x1: pad, y1: gy.toFixed(1), x2: W - pad, y2: gy.toFixed(1), stroke: isAxis ? '#0f172a' : '#e2e8f0', 'stroke-width': isAxis ? 2.4 : 1 }));
      if (g !== 0 && g % 2 === 0) {
        svg.appendChild(svgEl(doc, 'text', { x: gx.toFixed(1), y: (py(0) + 14).toFixed(1), 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#475569' }, fmtNum(g)));
        svg.appendChild(svgEl(doc, 'text', { x: (px(0) - 8).toFixed(1), y: (gy + 3.5).toFixed(1), 'text-anchor': 'end', 'font-size': 10, 'font-weight': 700, fill: '#475569' }, fmtNum(g)));
      }
    }
    svg.appendChild(svgEl(doc, 'text', { x: W - pad + 10, y: (py(0) + 4).toFixed(1), 'font-size': 12, 'font-weight': 800, fill: '#0f172a' }, 'x'));
    svg.appendChild(svgEl(doc, 'text', { x: (px(0) + 8).toFixed(1), y: pad - 8, 'font-size': 12, 'font-weight': 800, fill: '#0f172a' }, 'y'));

    // Target line(s) & points when revealed or modeling
    if (prob && showTarget) {
      if (prob.kind === 'linear' && prob.eq) {
        var seg = clipLineToGrid(prob.eq);
        if (seg) {
          svg.appendChild(svgEl(doc, 'line', {
            x1: px(seg[0].x).toFixed(1), y1: py(seg[0].y).toFixed(1),
            x2: px(seg[1].x).toFixed(1), y2: py(seg[1].y).toFixed(1),
            stroke: '#124e45', 'stroke-width': 3, 'data-cp-line': '1'
          }));
        }
      } else if (prob.kind === 'system') {
        var s1 = clipLineToGrid(prob.eq1);
        var s2 = clipLineToGrid(prob.eq2);
        if (s1) svg.appendChild(svgEl(doc, 'line', { x1: px(s1[0].x).toFixed(1), y1: py(s1[0].y).toFixed(1), x2: px(s1[1].x).toFixed(1), y2: py(s1[1].y).toFixed(1), stroke: '#124e45', 'stroke-width': 3, 'data-cp-line': '1' }));
        if (s2) svg.appendChild(svgEl(doc, 'line', { x1: px(s2[0].x).toFixed(1), y1: py(s2[0].y).toFixed(1), x2: px(s2[1].x).toFixed(1), y2: py(s2[1].y).toFixed(1), stroke: '#1d4ed8', 'stroke-width': 3, 'data-cp-line': '2' }));
        if (prob.intersection && prob.intersection.x >= GRID_MIN && prob.intersection.x <= GRID_MAX && prob.intersection.y >= GRID_MIN && prob.intersection.y <= GRID_MAX) {
          svg.appendChild(svgEl(doc, 'circle', {
            cx: px(prob.intersection.x).toFixed(1), cy: py(prob.intersection.y).toFixed(1),
            r: 7, fill: '#f59e0b', stroke: '#78350f', 'stroke-width': 2.2, 'data-cp-intersection': '1'
          }));
        }
      } else if (prob.kind === 'two_points') {
        if (prob.eq) {
          var tpSeg = clipLineToGrid(prob.eq);
          if (tpSeg) svg.appendChild(svgEl(doc, 'line', { x1: px(tpSeg[0].x).toFixed(1), y1: py(tpSeg[0].y).toFixed(1), x2: px(tpSeg[1].x).toFixed(1), y2: py(tpSeg[1].y).toFixed(1), stroke: '#124e45', 'stroke-width': 2.8, 'data-cp-line': '1' }));
        }
        svg.appendChild(svgEl(doc, 'circle', { cx: px(prob.x1).toFixed(1), cy: py(prob.y1).toFixed(1), r: 6, fill: '#124e45' }));
        svg.appendChild(svgEl(doc, 'circle', { cx: px(prob.x2).toFixed(1), cy: py(prob.y2).toFixed(1), r: 6, fill: '#1d4ed8' }));
      } else if (prob.kind === 'point') {
        svg.appendChild(svgEl(doc, 'circle', { cx: px(prob.x).toFixed(1), cy: py(prob.y).toFixed(1), r: 7, fill: '#047857', stroke: '#ffffff', 'stroke-width': 2, 'data-cp-target-pt': '1' }));
      }
    }

    // Steppable rise-over-run slope triangle
    if (prob && showSlopeTriangle && (prob.kind === 'linear' || prob.kind === 'two_points' || prob.kind === 'system')) {
      var sx1, sy1, sx2, sy2;
      if (prob.kind === 'two_points') {
        sx1 = prob.x1; sy1 = prob.y1; sx2 = prob.x2; sy2 = prob.y2;
      } else {
        var seq = prob.kind === 'system' ? prob.eq1 : prob.eq;
        sx1 = 0; sy1 = seq.b; sx2 = seq.mDen || 1; sy2 = seq.b + seq.mNum;
      }
      if (sx1 >= GRID_MIN && sx1 <= GRID_MAX && sy1 >= GRID_MIN && sy1 <= GRID_MAX && sx2 >= GRID_MIN && sx2 <= GRID_MAX && sy2 >= GRID_MIN && sy2 <= GRID_MAX) {
        var triG = svgEl(doc, 'g', { 'data-cp-slope-triangle': '1' });
        triG.appendChild(svgEl(doc, 'line', { x1: px(sx1).toFixed(1), y1: py(sy1).toFixed(1), x2: px(sx2).toFixed(1), y2: py(sy1).toFixed(1), stroke: '#d97706', 'stroke-width': 2.5, 'stroke-dasharray': '5 3' }));
        triG.appendChild(svgEl(doc, 'line', { x1: px(sx2).toFixed(1), y1: py(sy1).toFixed(1), x2: px(sx2).toFixed(1), y2: py(sy2).toFixed(1), stroke: '#b91c1c', 'stroke-width': 2.5, 'stroke-dasharray': '5 3' }));
        triG.appendChild(svgEl(doc, 'text', { x: ((px(sx1) + px(sx2)) / 2).toFixed(1), y: (py(sy1) + 14).toFixed(1), 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#b45309' }, 'run ' + fmtNum(sx2 - sx1)));
        triG.appendChild(svgEl(doc, 'text', { x: (px(sx2) + 8).toFixed(1), y: ((py(sy1) + py(sy2)) / 2).toFixed(1), 'font-size': 11, 'font-weight': 800, fill: '#991b1b' }, 'rise ' + fmtNum(sy2 - sy1)));
        svg.appendChild(triG);
      }
    }

    // Clickable/keyboard integer grid points (-8..8, stride 1 on key axes & integer lattice)
    var plottedSet = Object.create(null);
    plotted.forEach(function (pt) { plottedSet[pt.x + ',' + pt.y] = true; });
    var ptsG = svgEl(doc, 'g', { 'data-cp-interactive-points': '1' });
    for (var gx2 = GRID_MIN; gx2 <= GRID_MAX; gx2 += 1) {
      for (var gy2 = GRID_MIN; gy2 <= GRID_MAX; gy2 += 1) {
        var key = gx2 + ',' + gy2;
        var active = !!plottedSet[key];
        // Render interactive targets every 1 unit on [-6..6] or plotted points to keep DOM crisp
        if (!active && (Math.abs(gx2) > 6 || Math.abs(gy2) > 6)) continue;
        ptsG.appendChild(svgEl(doc, 'circle', {
          cx: px(gx2).toFixed(1),
          cy: py(gy2).toFixed(1),
          r: active ? 6 : 4,
          fill: active ? '#dc2626' : 'transparent',
          stroke: active ? '#ffffff' : 'none',
          'stroke-width': active ? 1.8 : 0,
          'data-cp-point': key,
          role: 'button',
          tabindex: (gx2 % 2 === 0 && gy2 % 2 === 0) || active ? '0' : '-1',
          'aria-pressed': active ? 'true' : 'false',
          'aria-label': (active ? 'Remove' : 'Plot') + ' point (' + fmtNum(gx2) + ', ' + fmtNum(gy2) + ')'
        }));
      }
    }
    svg.appendChild(ptsG);
    return svg;
  }

  var coordFirmUp = CORE && typeof CORE.createFirmUpQueueHelpers === 'function'
    ? CORE.createFirmUpQueueHelpers({
        storeKey: STORE_KEY,
        kind: FIRMUP_KIND,
        mode: 'items',
        keyOf: function (entry) { return String((entry && entry.id) || '').slice(0, 80).toLowerCase(); },
        normalizeEntry: function (item, k, normalizeDays) {
          var rawTxt = CORE.cleanStr(item.raw || item.expr || item.word || '', 160);
          var prob = analyzeCoordProblem(rawTxt);
          if (!prob) return null;
          return {
            key: prob.id.toLowerCase(),
            record: {
              raw: prob.raw || rawTxt,
              expr: prob.expr,
              word: prob.expr,
              firstTryDays: normalizeDays(item.firstTryDays),
              active: item.active !== false
            }
          };
        },
        formatQueued: function (entry) {
          return {
            raw: CORE.cleanStr(entry.raw || entry.expr || '', 160),
            expr: CORE.cleanStr(entry.expr || '', 160),
            word: CORE.cleanStr(entry.expr || '', 160),
            firstTryDays: [],
            active: true
          };
        },
        toActiveEntry: function (rec) {
          return analyzeCoordProblem(rec.raw || rec.expr) || null;
        }
      })
    : null;

  function normalizeFirmUpStore(raw) {
    return coordFirmUp ? coordFirmUp.normalizeFirmUpStore(raw) : { kind: FIRMUP_KIND, moveOnDays: 2, items: {} };
  }

  function activeFirmUpEntries(store) {
    return coordFirmUp ? coordFirmUp.activeFirmUpEntries(store).filter(Boolean) : [];
  }

  function applyOutcomesToFirmUp(store, outcomes, opts) {
    return coordFirmUp ? coordFirmUp.applyOutcomesToFirmUp(store, outcomes, opts) : normalizeFirmUpStore(store);
  }

  function mergeFirmUpStores(cur, inc) {
    var base = normalizeFirmUpStore(cur);
    var other = normalizeFirmUpStore(inc);
    Object.keys(other.items).forEach(function (k) {
      if (!base.items[k]) base.items[k] = other.items[k];
      else {
        var days = Array.from(new Set((base.items[k].firstTryDays || []).concat(other.items[k].firstTryDays || []))).sort();
        base.items[k] = Object.assign({}, base.items[k], {
          firstTryDays: days,
          active: days.length >= base.moveOnDays ? false : (base.items[k].active || other.items[k].active)
        });
      }
    });
    return base;
  }

  function createCoordSession(problems, opts) {
    var o = opts || {};
    var list = Array.isArray(problems) ? problems : [];
    return mathDI.createModelSession(list, o, {
      model: 'identify',
      guided: 'plot',
      showGuided: true,
      twoStateCheck: true,
      key: function (p) { return p.id; },
      parseLearners: CORE ? CORE.parseLearnerCodes : undefined,
      startAtCheck: !!o.startAtCheck
    });
  }

  function buildCoordResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : ['SmallGroup'];
    var outcomes = Array.isArray(sum.outcomes) ? sum.outcomes : [];
    var today = CORE ? CORE.todayIso() : new Date().toISOString().slice(0, 10);
    var nowIso = CORE ? CORE.localIso() : new Date().toISOString().slice(0, 19);
    var title = (o.title || 'Coordinate Plane & Linear Studio').slice(0, 80);
    var packetId = 'coord-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36);
    var csvCell = CORE ? CORE.csvCell : function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target',
      'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'
    ];
    var lines = [header.join(',')];
    learners.forEach(function (code, li) {
      var sid = 'coord-teach-' + today.replace(/-/g, '') + '-' + (li + 1);
      outcomes.forEach(function (out, idx) {
        var entry = out && out.entry;
        if (!entry) return;
        var lr = out.byLearner && out.byLearner[code];
        var ok = lr ? (lr.firstTryGotIt !== false) : (out.firstTryGotIt !== false);
        var fin = lr ? (lr.finalGotIt !== false) : ok;
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'coord-studio', 'practice', code,
          nowIso, nowIso, Math.max(1, Number(sum.durationSec) || 60),
          idx + 1, entry.id, 'math_sec_linear', title, 1, entry.expr, entry.answerText,
          fin ? entry.answerText : 'needs_reteach', fin ? 1 : 0, ok ? 1 : 0, lr ? (lr.tries || 1) : (ok ? 1 : 2), 0,
          out.diagCode ? out.diagCode : '', ok ? '' : 'firm_up'
        ].map(csvCell).join(','));
      });
    });
    return lines.join('\n') + '\n';
  }

  function buildCoordExitCheckHtml(problems, title, opts) {
    var vp = (root && root.AlloPacketMathVisualPractice)
      || (typeof require === 'function' ? require('./packets_math_visual_practice.js') : null);
    if (!vp || typeof vp.buildHtml !== 'function') return '';
    var list = (Array.isArray(problems) ? problems : []).slice(0, 5);
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    return vp.buildHtml({
      title: (title || 'Coordinate Plane & Linear Functions') + ' — Exit Check',
      studioTitle: 'Coordinate Plane & Linear Functions',
      mode: 'check',
      homeLang: o.homeLang || '',
      items: list.map(function (p, i) {
        return {
          id: 'cp-ec-' + (i + 1),
          prompt: p.kind === 'point'
            ? ('Name the quadrant or axis for ' + p.expr)
            : (p.kind === 'two_points' ? ('Find the slope m for ' + p.expr) : ('Find the slope and y-intercept (or intersection) for ' + p.expr)),
          answer: p.kind === 'two_points' ? p.eq && p.eq.mLabel || 'undefined' : p.answerText,
          hint: p.cue,
        };
      }),
    });
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('cp-setup')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var SHELL = (win && win.AlloPacketTeachStudioShell) || null;
    var bi = (win && win.AlloPacketStationBilingual) || null;
    var session = null;
    var lastSummary = null;
    var activeTitle = PRESETS[0].title;
    var pendingGroupMarks = Object.create(null);
    var plottedPoints = [];
    var showSlopeTriangle = false;
    var lastProbId = '';
    var shellRecovery = null;
    var visualShield = null;
    var firmUpStore = normalizeFirmUpStore(null);
    var firmUpCtrl = null;

    var presetSel = $('cp-preset');
    PRESETS.forEach(function (pr) {
      var opt = doc.createElement('option');
      opt.value = pr.id;
      opt.textContent = pr.title;
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom coordinate & linear problems (edit below)';
    presetSel.appendChild(customOpt);
    presetSel.value = PRESETS[0].id;
    $('cp-problems').value = PRESETS[0].lines;

    function updateProblemsHint() {
      var list = parseCoordLines($('cp-problems').value);
      if ($('cp-problems-hint')) {
        $('cp-problems-hint').textContent = list.length
          ? (list.length + (list.length === 1 ? ' coordinate/linear problem ready.' : ' coordinate/linear problems ready.'))
          : 'Enter lines like plot (-3, 4), (1.5, -2.5), f(x) = 2x + 3, 2x + 3y = 6, or y = x + 1 ; y = -x + 5.';
      }
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('cp-firmup-banner');
      if (!box) return;
      box.hidden = !active.length;
      if (!active.length) return;
      if ($('cp-firmup-heading')) $('cp-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' problem)' : ' problems)');
      if ($('cp-firmup-list')) $('cp-firmup-list').textContent = active.map(function (p) { return p.expr; }).join(' · ');
    }

    presetSel.addEventListener('change', function () {
      var hit = PRESETS.find(function (pr) { return pr.id === presetSel.value; });
      if (hit) {
        activeTitle = hit.title;
        $('cp-problems').value = hit.lines;
        updateProblemsHint();
      }
    });
    $('cp-problems').addEventListener('input', function () {
      presetSel.value = '__custom__';
      activeTitle = 'Custom Coordinate & Linear Problems';
      updateProblemsHint();
    });

    if (bi && typeof bi.listLanguages === 'function' && $('cp-home-lang')) {
      bi.listLanguages().forEach(function (l) {
        var opt = doc.createElement('option');
        opt.value = l.code;
        opt.textContent = l.name + ' (' + l.nativeName + ')';
        $('cp-home-lang').appendChild(opt);
      });
    }

    if (CORE && typeof CORE.applySharedStudioHash === 'function') {
      CORE.applySharedStudioHash(doc, win, {
        learnerInput: $('cp-learner'),
        presetSelect: presetSel,
        problemsInput: $('cp-problems'),
        problemJoin: '\n',
        preserveSemicolon: true,
        langSelect: $('cp-home-lang'),
        statusEl: $('cp-setup-status'),
        setupHost: $('cp-setup'),
        doneHost: $('cp-done'),
        validateProblems: function (txt) {
          var list = parseCoordLines(txt);
          return { ok: list.length > 0, count: list.length };
        },
        onApplied: function (parsed) {
          if (parsed && parsed.problemsApplied) activeTitle = 'Carried Coordinate & Linear Problems';
          updateProblemsHint();
        }
      });
    }
    if (CORE && typeof CORE.applyOfflineOnlyStudioGuards === 'function') CORE.applyOfflineOnlyStudioGuards(doc);
    if (CORE && typeof CORE.wireFirmUpControls === 'function') {
      firmUpCtrl = CORE.wireFirmUpControls({
        doc: doc,
        win: win,
        storageKey: STORE_KEY,
        kind: FIRMUP_KIND,
        bucket: 'items',
        rememberCheckbox: $('cp-remember-firmup'),
        bannerEl: $('cp-firmup-banner'),
        clearBtn: $('cp-clear-firmup'),
        learnerInput: $('cp-learner'),
        statusEl: $('cp-setup-status'),
        normalizeStore: normalizeFirmUpStore,
        mergeStores: mergeFirmUpStores,
        activeEntries: activeFirmUpEntries,
        onStoreChange: function (st) { firmUpStore = st; renderFirmUpBanner(); }
      });
    }
    updateProblemsHint();
    renderFirmUpBanner();

    function resetGroupMarks() {
      pendingGroupMarks = Object.create(null);
      if (session && typeof session.learners === 'function') {
        session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
      }
    }

    function renderGroupChips(show) {
      var host = $('cp-group-chips');
      if (!host) return;
      host.replaceChildren();
      if (!show || !session || typeof session.learners !== 'function' || session.learners().length <= 1) {
        host.hidden = true;
        return;
      }
      host.hidden = false;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'ts-group-chip';
        if (mathDI && typeof mathDI.groupButton === 'function') {
          mathDI.groupButton(btn, code, pendingGroupMarks, session);
        } else {
          var ok = pendingGroupMarks[code] !== false;
          btn.setAttribute('data-learner-chip', code);
          btn.setAttribute('aria-pressed', String(ok));
          btn.textContent = code + ' · ' + (ok ? 'Got it' : 'Not yet');
          btn.addEventListener('click', function () {
            pendingGroupMarks[code] = !(pendingGroupMarks[code] !== false);
            renderGroupChips(true);
          });
        }
        host.appendChild(btn);
      });
    }

    function renderXyTable(prob, rev) {
      var host = $('cp-xy-table');
      if (!host) return;
      host.replaceChildren();
      var heading = doc.createElement('p');
      heading.className = 'cp-xy-title';
      heading.textContent = 'Synchronized x | y Table';
      host.appendChild(heading);
      var rows = buildXyTableRows(prob);
      var tbl = doc.createElement('table');
      tbl.className = 'cp-xy-table';
      tbl.setAttribute('aria-label', 'Synchronized x and y coordinate table');
      var thead = doc.createElement('thead');
      var hr = doc.createElement('tr');
      ['x', prob.kind === 'system' ? 'y₁' : 'y'].concat(prob.kind === 'system' ? ['y₂'] : []).forEach(function (col) {
        var th = doc.createElement('th'); th.scope = 'col'; th.textContent = col; hr.appendChild(th);
      });
      thead.appendChild(hr);
      tbl.appendChild(thead);
      var tbody = doc.createElement('tbody');
      rows.forEach(function (r) {
        var tr = doc.createElement('tr');
        var isHit = plottedPoints.some(function (pt) { return pt.x === r.x && Math.abs(pt.y - r.y) < 1e-6; });
        if (isHit || (rev && r.isIntersection)) tr.className = 'cp-xy-row-hit';
        var tdX = doc.createElement('td'); tdX.textContent = fmtNum(r.x); tr.appendChild(tdX);
        var tdY = doc.createElement('td'); tdY.textContent = (rev || prob.kind !== 'linear' || isHit) ? fmtNum(r.y) : '?'; tr.appendChild(tdY);
        if (prob.kind === 'system') {
          var tdY2 = doc.createElement('td'); tdY2.textContent = rev ? fmtNum(r.y2) : '?'; tr.appendChild(tdY2);
        }
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      host.appendChild(tbl);
    }

    function finishSession() {
      if (shellRecovery) shellRecovery.clear();
      doc.body.classList.remove('cp-board-mode');
      lastSummary = session ? session.summary() : null;
      if (lastSummary && Array.isArray(lastSummary.outcomes)) {
        firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes);
        if (firmUpCtrl) firmUpCtrl.setStore(firmUpStore, true);
        renderFirmUpBanner();
      }
      if ($('cp-done-secondary') && CORE && typeof CORE.buildSecondaryMathHandoffHref === 'function') {
        $('cp-done-secondary').setAttribute('href', CORE.buildSecondaryMathHandoffHref('algebra', '', lastSummary && lastSummary.learners));
      }
      $('cp-live').hidden = true;
      $('cp-done').hidden = false;
      var total = lastSummary && Array.isArray(lastSummary.outcomes) ? lastSummary.outcomes.length : 0;
      $('cp-done-lead').textContent = 'Taught ' + total + ' coordinate/linear problem(s) (' + activeTitle + '). Save Results CSV, OMML worksheet, or 5-item Exit Check.';
    }

    function renderLive() {
      if (!session) return;
      if (session.done()) { finishSession(); return; }
      var item = session.current();
      var prob = item.entry;
      var ph = session.phase();
      var rev = session.revealed();
      if (lastProbId !== prob.id) {
        lastProbId = prob.id;
        plottedPoints = [];
        showSlopeTriangle = ph === 'plot';
      }
      var turnIdx = typeof session.turnIndex === 'function' ? session.turnIndex() : (typeof session.index === 'function' ? session.index() : 0);
      var turnTot = typeof session.totalTurns === 'function' ? session.totalTurns() : (typeof session.total === 'function' ? session.total() : 1);
      if (shellRecovery) {
        shellRecovery.save({ prefix: 'cp', title: activeTitle, preset: presetSel.value, itemsText: $('cp-problems').value, index: turnIdx, total: turnTot, phase: ph });
      }
      if (visualShield) {
        visualShield.sync({ inCheckPhase: ph === 'check', revealed: rev, hintShown: typeof session.hintShown === 'function' ? session.hintShown() : false });
      }
      $('cp-progress').textContent = (turnIdx + 1) + ' of ' + turnTot;
      $('cp-tag').textContent = ph === 'identify' ? 'I do' : (ph === 'plot' ? 'We do' : (ph === 'check' ? 'You do' : 'Fix'));
      $('cp-live-title').textContent = ph === 'identify'
        ? 'Step 1 · Identify Axes, Intercept & Rate (I do)'
        : (ph === 'plot' ? 'Step 2 · Plot Points & Trace Rise/Run Together (We do)' : (ph === 'check' ? 'Step 3 · Graph & Verify Independently (You do)' : 'Correction · Rebuild on the Coordinate Plane'));
      $('cp-prompt').textContent = prob.cue;
      if (CORE && typeof CORE.mountStudioMath === 'function') CORE.mountStudioMath(doc, $('cp-expr'), prob.expr);
      else $('cp-expr').textContent = prob.expr;

      var vis = $('cp-visual');
      var cpWasOpen = !!vis.querySelector('details.math-model-table-disclosure[open]');
      vis.replaceChildren();
      vis.appendChild(buildCoordPlaneSvg(doc, prob, {
        showTarget: ph === 'plot' || ph === 'fix' || rev,
        showSlopeTriangle: showSlopeTriangle || ph === 'fix',
        plottedPoints: plottedPoints
      }));
      if (CORE && typeof CORE.mountVisualModelDisclosure === 'function') {
        var cpShowAns = rev || ph === 'fix';
        var cpRows = [
          ['Problem', String(prob.expr || '')],
          ['Grid range', 'x from -8 to 8, y from -8 to 8'],
          ['Plotted points', plottedPoints.length ? plottedPoints.map(function (pt) { return '(' + fmtNum(pt.x) + ', ' + fmtNum(pt.y) + ')'; }).join(', ') : 'None plotted yet'],
          ['Answer', cpShowAns ? String(prob.answerText || '') : 'Hidden until Reveal']
        ];
        CORE.mountVisualModelDisclosure(doc, vis, {
          kind: 'coord-' + String(prob.kind || 'plane'),
          caption: 'Coordinate plane details for ' + String(prob.expr || 'graphing'),
          summary: 'Four-quadrant coordinate grid (-8 to 8) for ' + String(prob.expr || 'graphing') + '. ' + (cpShowAns ? ('Solution: ' + String(prob.answerText || '') + '.') : 'Solution stays hidden until Reveal.'),
          headers: ['Feature', 'Value'],
          rows: cpRows
        }, cpWasOpen);
      }
      renderXyTable(prob, ph === 'plot' || ph === 'fix' || rev);

      $('cp-toggle-slope').setAttribute('aria-pressed', String(showSlopeTriangle));
      $('cp-cue-box').textContent = (ph === 'check' && !rev) ? 'Plot points on the board or your grid, then press Reveal (R).' : prob.stepsText;
      $('cp-answer-box').textContent = (rev || ph === 'fix') ? prob.answerText : 'Answer hidden — press Reveal (R)';
      $('cp-answer-box').classList.toggle('cp-ans-revealed', rev || ph === 'fix');

      $('cp-correction').hidden = ph !== 'fix';
      if (ph === 'fix') {
        $('cp-fix-note').textContent = prob.stepsText;
        var diagHost = $('cp-diag-row');
        diagHost.replaceChildren();
        DIAG_CODES.forEach(function (code) {
          var card = mathDI && typeof mathDI.resolveDiagCoaching === 'function' ? mathDI.resolveDiagCoaching(code) : null;
          if (!card) return;
          var btn = doc.createElement('button');
          btn.type = 'button';
          btn.className = 'btn btn-small';
          btn.textContent = card.label || code;
          btn.addEventListener('click', function () {
            $('cp-fix-note').textContent = (card.label + ': ' + card.concrete + ' → ' + card.representational);
          });
          diagHost.appendChild(btn);
        });
      }

      if (CORE && typeof CORE.renderStudioBilingualGlossary === 'function' && $('cp-home-lang')) {
        CORE.renderStudioBilingualGlossary(doc, $('cp-vocab-glossary'), 'algebra', $('cp-home-lang').value, bi);
      }

      var isMulti = typeof session.learners === 'function' && session.learners().length > 1;
      $('cp-next-phase').hidden = !(ph === 'identify' || ph === 'plot');
      $('cp-reveal').hidden = !(ph === 'check' && !rev);
      $('cp-got-it').hidden = ph !== 'check';
      $('cp-got-it').textContent = isMulti ? 'All Got it (G)' : 'Got it (G)';
      $('cp-not-yet').hidden = ph !== 'check' || isMulti;
      if ($('cp-save-group-turn')) $('cp-save-group-turn').hidden = !(ph === 'check' && isMulti);
      renderGroupChips(ph === 'check' && isMulti);
      if ($('cp-undo')) $('cp-undo').hidden = !session.canUndo();
    }

    function toggleGridPoint(key) {
      var parts = String(key || '').split(',');
      if (parts.length !== 2) return;
      var x = Number(parts[0]), y = Number(parts[1]);
      var idx = plottedPoints.findIndex(function (pt) { return pt.x === x && pt.y === y; });
      if (idx >= 0) plottedPoints.splice(idx, 1);
      else plottedPoints.push({ x: x, y: y });
      if (session && session.phase() === 'check' && !session.revealed() && typeof session.noteHint === 'function') session.noteHint();
      renderLive();
    }

    $('cp-visual').addEventListener('click', function (ev) {
      var pt = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-cp-point]') : null;
      if (pt) toggleGridPoint(pt.getAttribute('data-cp-point'));
    });
    $('cp-visual').addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var pt = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-cp-point]') : null;
      if (pt) { ev.preventDefault(); toggleGridPoint(pt.getAttribute('data-cp-point')); }
    });
    $('cp-toggle-slope').addEventListener('click', function () {
      showSlopeTriangle = !showSlopeTriangle;
      if (session && !session.done()) renderLive();
    });
    $('cp-clear-points').addEventListener('click', function () {
      plottedPoints = [];
      if (session && !session.done()) renderLive();
    });

    $('cp-start').addEventListener('click', function () {
      var list = parseCoordLines($('cp-problems').value);
      var useFirmUp = $('cp-include-firmup') && $('cp-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!list.length && !useFirmUp.length) {
        $('cp-setup-status').textContent = 'Enter at least one valid coordinate or linear problem.';
        return;
      }
      var lRaw = $('cp-learner') ? $('cp-learner').value : '';
      var parsedLearners = CORE ? CORE.parseLearnerCodes(lRaw) : ['SmallGroup'];
      session = createCoordSession(list, { learner: lRaw, learners: parsedLearners, firmUpEntries: useFirmUp, firmUpStore: firmUpStore });
      resetGroupMarks();
      $('cp-setup').hidden = true;
      $('cp-done').hidden = true;
      $('cp-live').hidden = false;
      renderLive();
    });

    $('cp-next-phase').addEventListener('click', function () { if (session) { session.advancePhase(); renderLive(); } });
    $('cp-reveal').addEventListener('click', function () { if (session) { session.reveal(); renderLive(); } });
    $('cp-got-it').addEventListener('click', function () { if (session) { session.mark(true); resetGroupMarks(); renderLive(); } });
    $('cp-not-yet').addEventListener('click', function () { if (session) { session.mark(false); resetGroupMarks(); renderLive(); } });
    if ($('cp-save-group-turn')) {
      $('cp-save-group-turn').addEventListener('click', function () {
        if (session) { session.markGroup(pendingGroupMarks); resetGroupMarks(); renderLive(); }
      });
    }
    $('cp-fix-continue').addEventListener('click', function () { if (session) { session.advancePhase(); resetGroupMarks(); renderLive(); } });
    $('cp-undo').addEventListener('click', function () { if (session && session.undo()) { resetGroupMarks(); renderLive(); } });
    $('cp-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('cp-cancel').addEventListener('click', function () { $('cp-live').hidden = true; $('cp-setup').hidden = false; });
    $('cp-teach-again').addEventListener('click', function () { $('cp-done').hidden = true; $('cp-setup').hidden = false; });
    $('cp-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('cp-board-mode');
      $('cp-board-toggle').setAttribute('aria-pressed', String(on));
    });
    $('cp-text-size').addEventListener('click', function () {
      var on = doc.body.classList.toggle('cp-text-lg');
      $('cp-text-size').setAttribute('aria-pressed', String(on));
    });

    function downloadDocx(statusEl) {
      var list = parseCoordLines($('cp-problems').value);
      var docxApi = win && win.AlloPacketDocx;
      if (!list.length || !docxApi) {
        if (statusEl) statusEl.textContent = 'Enter at least one problem first.';
        return;
      }
      var fn = docxApi.buildMathWorksheetDocx || docxApi.buildGeneralHandoutDocx;
      if (typeof fn === 'function') {
        var bytes = fn({
          title: activeTitle,
          items: list.map(function (p) { return { prompt: p.expr, answer: p.answerText, steps: [p.stepsText] }; }),
        }, { zip: win.AlloPacketZip, includeWorkedSteps: true });
        if (bytes && typeof docxApi.downloadDocx === 'function') {
          docxApi.downloadDocx(bytes, 'Packets-coord-linear-' + (CORE ? CORE.todayIso() : 'sheet') + '.docx');
          if (statusEl) statusEl.textContent = 'Downloaded OMML worksheet (.docx).';
        }
      }
    }
    $('cp-setup-docx').addEventListener('click', function () { downloadDocx($('cp-setup-status')); });
    $('cp-done-docx').addEventListener('click', function () { downloadDocx($('cp-done-status')); });

    function downloadExitCheck(statusEl) {
      var html = buildCoordExitCheckHtml(parseCoordLines($('cp-problems').value), activeTitle, { homeLang: $('cp-home-lang') ? $('cp-home-lang').value : '' });
      if (html && CORE && typeof CORE.downloadBlob === 'function') {
        CORE.downloadBlob(doc, win, 'Packets-coord-exit-check.html', html, 'text/html;charset=utf-8');
        if (statusEl) statusEl.textContent = 'Downloaded sealed 5-item Exit Check (.html).';
      }
    }
    $('cp-setup-exit-check').addEventListener('click', function () { downloadExitCheck($('cp-setup-status')); });
    $('cp-done-exit-check').addEventListener('click', function () { downloadExitCheck($('cp-done-status')); });

    $('cp-save-csv').addEventListener('click', function () {
      if (!lastSummary || !CORE) return;
      CORE.downloadBlob(doc, win, 'Packets-coord-teach-' + CORE.todayIso() + '.csv', buildCoordResultCsv(lastSummary, { title: activeTitle }), 'text/csv;charset=utf-8');
      $('cp-done-status').textContent = 'Saved Results CSV.';
    });
    if ($('cp-open-results')) {
      $('cp-open-results').addEventListener('click', function () {
        if (!lastSummary || !CORE) return;
        var csv = buildCoordResultCsv(lastSummary, { title: activeTitle });
        var name = 'Packets-coord-teach-' + CORE.todayIso() + '.csv';
        if (win && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
          var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
          win.AlloPacketHandoff.redirect({ name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }, 'packets-results.html', '#import-results')
            .catch(function () { CORE.downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
        } else {
          CORE.downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
        }
        $('cp-done-status').textContent = 'Opening teaching results in Add up results.';
      });
    }
    if ($('cp-done-family-note')) {
      $('cp-done-family-note').addEventListener('click', function () {
        var fn = win && win.AlloPacketFamilyNote;
        if (!fn || typeof fn.downloadFamilyNote !== 'function') return;
        var entries = (lastSummary && Array.isArray(lastSummary.taughtEntries) && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseCoordLines($('cp-problems').value);
        var fname = 'Packets-coord-family-note-' + (CORE ? CORE.todayIso() : 'note') + '.html';
        fn.downloadFamilyNote(doc, win, fname, {
          title: activeTitle,
          studioLabel: 'Coordinate Plane & Linear Studio',
          items: entries.slice(0, 6).map(function (p) { return { primary: p.expr, secondary: p.answerText }; }),
          homeTip: 'Ask your student to explain how slope (rise over run) and the y-intercept show up on both the graph and the x|y table.',
          homeLang: $('cp-home-lang') ? $('cp-home-lang').value : 'en',
          stationBilingual: bi
        });
        $('cp-done-status').textContent = 'Downloaded ' + fname + ' (family practice note).';
      });
    }
    if ($('cp-save-firmup')) {
      $('cp-save-firmup').addEventListener('click', function () {
        if (!CORE) return;
        var fname = 'Packets-coord-firmup-' + CORE.todayIso() + '.json';
        CORE.downloadBlob(doc, win, fname, JSON.stringify(normalizeFirmUpStore(firmUpStore), null, 2) + '\n', 'application/json;charset=utf-8');
        $('cp-done-status').textContent = 'Saved ' + fname + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up problem(s)).';
      });
    }

    if (CORE && typeof CORE.wireStudioShortcuts === 'function') {
      CORE.wireStudioShortcuts(doc, {
        prefix: 'cp',
        checkPhase: 'check',
        advancePhases: ['identify', 'plot', 'fix'],
        getSession: function () { return session; },
        getPendingMarks: function () { return pendingGroupMarks; },
        renderLive: renderLive,
        onKey: function (k, ph, ev) {
          if (k === 'v') {
            ev.preventDefault();
            if (ph === 'check' && session && !session.revealed() && visualShield && visualShield.isHidden()) {
              visualShield.toggle();
            } else {
              showSlopeTriangle = !showSlopeTriangle;
              renderLive();
            }
            return true;
          }
          return false;
        }
      });
    }

    if (SHELL) {
      shellRecovery = SHELL.createSessionRecovery('alloflow-teach-recovery/cp', {
        doc: doc,
        hostEl: $('cp-setup'),
        restore: function (snap) {
          if (snap.preset && presetSel) presetSel.value = snap.preset;
          if (snap.itemsText && $('cp-problems')) $('cp-problems').value = snap.itemsText;
          if ($('cp-start')) $('cp-start').click();
        }
      });
      shellRecovery.mountPrompt($('cp-setup'), doc);
      SHELL.wireCopyRecapButton(doc, 'cp-copy-summary', function () {
        return lastSummary ? SHELL.buildDefaultRecapText(lastSummary, { title: activeTitle + ' — Recap', date: CORE ? CORE.todayIso() : '' }) : '';
      }, 'cp-done-status');
      visualShield = SHELL.wireAntiSpoilerVisualShield(doc, {
        prefix: 'cp',
        visualElId: 'cp-visual',
        isCheckPhase: function () { return !!(session && session.phase() === 'check'); },
        isRevealed: function () { return !!(session && session.revealed()); },
        onToggle: function () { if (session && !session.done()) renderLive(); }
      });
    }
  }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    STORE_KEY: STORE_KEY,
    PRESETS: PRESETS,
    DIAG_CODES: DIAG_CODES,
    analyzeCoordProblem: analyzeCoordProblem,
    parseCoordLines: parseCoordLines,
    normalizeFirmUpStore: normalizeFirmUpStore,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    mergeFirmUpStores: mergeFirmUpStores,
    buildXyTableRows: buildXyTableRows,
    buildCoordPlaneSvg: buildCoordPlaneSvg,
    createCoordSession: createCoordSession,
    buildCoordResultCsv: buildCoordResultCsv,
    buildCoordExitCheckHtml: buildCoordExitCheckHtml,
    mount: mount
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) {
    root.AlloPacketCoordTeachStudio = api;
    if (typeof document !== 'undefined' && typeof module !== 'object') {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount(document, root); });
      else mount(document, root);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
