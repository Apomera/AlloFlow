// AlloFlow Packets: On-Screen Geometry — Angles, Area, Volume & Pythagorean CRA Studio.
// Built on unified Teach Studio Core + Shell (offline-first, strict CSP, zero inline styles).
(function (root) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var MAX_PROBLEMS = 16;
  var FIRMUP_KIND = 'alloflow-geom-firmup/1';
  var STORE_KEY = 'alloflow-geom-teach-firmup/1';

  var CORE = (root && root.AlloPacketTeachCore)
    || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction)
    || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var PRESETS = [
    {
      id: 'geom_area_perim_g46',
      title: 'Area vs. Perimeter — Unit-Square Grids & Triangles (Grades 4–6)',
      lines: 'rect 8 x 5\nrect 6 x 4\ntri b=10 h=6\ntri b=12 h=5'
    },
    {
      id: 'geom_angles_g7',
      title: 'Complementary, Supplementary & Triangle Angle Sums (Grade 7)',
      lines: 'comp 35\nsupp 118\ntri 45, 65\nsupp 72'
    },
    {
      id: 'geom_volume_3d_g58',
      title: '3D Volume — Prism Layer Slicer & Cylinders (Grades 5–8)',
      lines: 'prism 6 x 4 x 3\nprism 5 x 3 x 4\ncyl r=3 h=8\ncyl r=4 h=5'
    },
    {
      id: 'geom_pythagorean_g89',
      title: 'Pythagorean Theorem a² + b² = c² Side Squares (Grades 8–9)',
      lines: 'pyth a=6 b=8\npyth a=3 b=4\npyth a=5 c=13\npyth a=8 c=17'
    }
  ];

  var DIAG_CODES = ['diag_area_perimeter_swap', 'diag_sign_error', 'diag_wrong_operation'];

  function fmt(v) {
    if (!Number.isFinite(v)) return '0';
    var r = Math.round(v * 100) / 100;
    return Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : String(r);
  }

  function analyzeGeomProblem(rawLine) {
    var raw = String(rawLine || '').trim();
    if (!raw) return null;

    // 1. Angle pairs: comp 35, supp 118, tri 45, 65
    var compM = /^comp\s+(\d+(?:\.\d+)?)$/i.exec(raw);
    if (compM) {
      var a1 = Number(compM[1]), ans1 = 90 - a1;
      if (ans1 <= 0) return null;
      return {
        id: 'comp:' + a1, raw: raw, kind: 'angle', angleType: 'comp', given: [a1], totalDeg: 90, answerVal: ans1,
        expr: 'Complementary angle to ' + fmt(a1) + '° (sum = 90°)',
        answerText: fmt(ans1) + '°',
        cue: 'Complementary angles form a right corner (90°). Subtract ' + fmt(a1) + '° from 90°.',
        stepsText: '90° − ' + fmt(a1) + '° = ' + fmt(ans1) + '°'
      };
    }
    var suppM = /^supp\s+(\d+(?:\.\d+)?)$/i.exec(raw);
    if (suppM) {
      var a2 = Number(suppM[1]), ans2 = 180 - a2;
      if (ans2 <= 0) return null;
      return {
        id: 'supp:' + a2, raw: raw, kind: 'angle', angleType: 'supp', given: [a2], totalDeg: 180, answerVal: ans2,
        expr: 'Supplementary angle to ' + fmt(a2) + '° (straight line = 180°)',
        answerText: fmt(ans2) + '°',
        cue: 'Supplementary angles form a straight line (180°). Subtract ' + fmt(a2) + '° from 180°.',
        stepsText: '180° − ' + fmt(a2) + '° = ' + fmt(ans2) + '°'
      };
    }
    var triAngM = /^tri\s+(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)$/i.exec(raw);
    if (triAngM) {
      var g1 = Number(triAngM[1]), g2 = Number(triAngM[2]), ans3 = 180 - g1 - g2;
      if (ans3 <= 0) return null;
      return {
        id: 'triang:' + g1 + ',' + g2, raw: raw, kind: 'angle', angleType: 'tri', given: [g1, g2], totalDeg: 180, answerVal: ans3,
        expr: 'Missing angle in triangle with ' + fmt(g1) + '° and ' + fmt(g2) + '°',
        answerText: fmt(ans3) + '°',
        cue: 'Interior angles of every triangle sum to 180°. Add ' + fmt(g1) + '° + ' + fmt(g2) + '° = ' + fmt(g1 + g2) + '°, then subtract from 180°.',
        stepsText: '180° − (' + fmt(g1) + '° + ' + fmt(g2) + '°) = ' + fmt(ans3) + '°'
      };
    }

    // 2. 3D Volume: "prism 6 x 4 x 3" or bare "6 x 4 x 3" / "6 × 4 × 3", and "cyl r=3 h=8"
    var prismM = /^(?:prism\s+)?(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)$/i.exec(raw);
    if (prismM) {
      var pl = Number(prismM[1]), pw = Number(prismM[2]), ph = Number(prismM[3]);
      if (pl <= 0 || pw <= 0 || ph <= 0) return null;
      var baseA = pl * pw, vol = baseA * ph;
      return {
        id: 'prism:' + pl + 'x' + pw + 'x' + ph, raw: raw, kind: 'volume_prism', l: pl, w: pw, h: ph, baseArea: baseA, answerVal: vol,
        expr: 'Rectangular Prism ' + fmt(pl) + ' × ' + fmt(pw) + ' × ' + fmt(ph),
        answerText: 'Volume = ' + fmt(vol) + ' cubic units',
        cue: 'One bottom layer holds ' + fmt(pl) + ' × ' + fmt(pw) + ' = ' + fmt(baseA) + ' unit cubes. Stack ' + fmt(ph) + ' identical layers!',
        stepsText: 'Base layer = ' + fmt(baseA) + ' cubes × ' + fmt(ph) + ' layers = ' + fmt(vol) + ' cubic units'
      };
    }
    var cylM = /^cyl\s+r\s*=\s*(\d+(?:\.\d+)?)\s+h\s*=\s*(\d+(?:\.\d+)?)$/i.exec(raw);
    if (cylM) {
      var r = Number(cylM[1]), ch = Number(cylM[2]);
      var exactPi = r * r * ch;
      var approx = Math.round(exactPi * Math.PI * 100) / 100;
      return {
        id: 'cyl:' + r + 'x' + ch, raw: raw, kind: 'volume_cyl', r: r, h: ch, exactPi: exactPi, answerVal: approx,
        expr: 'Cylinder radius r = ' + fmt(r) + ', height h = ' + fmt(ch),
        answerText: fmt(exactPi) + 'π ≈ ' + fmt(approx) + ' cubic units',
        cue: 'Find the circular base area B = πr² (' + fmt(r * r) + 'π), then multiply by height h = ' + fmt(ch) + '.',
        stepsText: 'V = π(' + fmt(r) + ')²(' + fmt(ch) + ') = ' + fmt(exactPi) + 'π ≈ ' + fmt(approx) + ' cubic units'
      };
    }

    // 3. Area / Perimeter: "rect 8 x 5", bare "12 x 15" / "12 × 15", "tri b=10 h=6"
    var rectM = /^(?:rect\s+)?(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)$/i.exec(raw);
    if (rectM) {
      var l = Number(rectM[1]), w = Number(rectM[2]);
      if (l <= 0 || w <= 0) return null;
      var area = l * w, perim = 2 * (l + w);
      return {
        id: 'rect:' + l + 'x' + w, raw: raw, kind: 'area_rect', l: l, w: w, area: area, perim: perim, answerVal: area,
        expr: 'Rectangle ' + fmt(l) + ' × ' + fmt(w) + ' — Area & Perimeter',
        answerText: 'Area = ' + fmt(area) + ' sq units · Perimeter = ' + fmt(perim) + ' units',
        cue: 'Area counts unit squares INSIDE (l × w). Perimeter walks ALL FOUR sides OUTSIDE (2l + 2w). Toggle Grid vs Perimeter to compare!',
        stepsText: 'Area = ' + fmt(l) + ' × ' + fmt(w) + ' = ' + fmt(area) + ' sq units | Perimeter = 2(' + fmt(l) + ' + ' + fmt(w) + ') = ' + fmt(perim) + ' units'
      };
    }
    var triAreaM = /^tri\s+b\s*=\s*(\d+(?:\.\d+)?)\s+h\s*=\s*(\d+(?:\.\d+)?)$/i.exec(raw);
    if (triAreaM) {
      var b = Number(triAreaM[1]), h = Number(triAreaM[2]), tArea = 0.5 * b * h;
      return {
        id: 'triarea:' + b + 'x' + h, raw: raw, kind: 'area_tri', b: b, h: h, area: tArea, answerVal: tArea,
        expr: 'Triangle base b = ' + fmt(b) + ', height h = ' + fmt(h),
        answerText: 'Area = ' + fmt(tArea) + ' sq units',
        cue: 'A triangle is exactly half of a b × h rectangle: Area = 1/2 × base × height.',
        stepsText: '1/2 × ' + fmt(b) + ' × ' + fmt(h) + ' = ' + fmt(tArea) + ' sq units'
      };
    }

    // 4. Pythagorean theorem: pyth a=6 b=8 OR pyth a=5 c=13
    var pythLegM = /^pyth\s+a\s*=\s*(\d+(?:\.\d+)?)\s+b\s*=\s*(\d+(?:\.\d+)?)$/i.exec(raw);
    if (pythLegM) {
      var pa = Number(pythLegM[1]), pb = Number(pythLegM[2]);
      var c2 = pa * pa + pb * pb, pc = Math.sqrt(c2);
      return {
        id: 'pyth:ab:' + pa + ',' + pb, raw: raw, kind: 'pyth', solveFor: 'c', a: pa, b: pb, c: pc, answerVal: pc,
        expr: 'Right triangle legs a = ' + fmt(pa) + ', b = ' + fmt(pb) + ' → find hypotenuse c',
        answerText: 'c = ' + fmt(pc),
        cue: 'Build side squares on legs a and b: a² + b² = c². Do not forget the final square root!',
        stepsText: fmt(pa) + '² + ' + fmt(pb) + '² = ' + fmt(pa * pa) + ' + ' + fmt(pb * pb) + ' = ' + fmt(c2) + ' → c = √' + fmt(c2) + ' = ' + fmt(pc)
      };
    }
    var pythHypM = /^pyth\s+a\s*=\s*(\d+(?:\.\d+)?)\s+c\s*=\s*(\d+(?:\.\d+)?)$/i.exec(raw);
    if (pythHypM) {
      var ha = Number(pythHypM[1]), hc = Number(pythHypM[2]);
      if (hc <= ha) return null;
      var b2 = hc * hc - ha * ha, hb = Math.sqrt(b2);
      return {
        id: 'pyth:ac:' + ha + ',' + hc, raw: raw, kind: 'pyth', solveFor: 'b', a: ha, b: hb, c: hc, answerVal: hb,
        expr: 'Right triangle leg a = ' + fmt(ha) + ', hypotenuse c = ' + fmt(hc) + ' → find leg b',
        answerText: 'b = ' + fmt(hb),
        cue: 'Hypotenuse c is the longest side across from 90°. Subtract a² from c² to find b², then take √b².',
        stepsText: fmt(hc) + '² − ' + fmt(ha) + '² = ' + fmt(hc * hc) + ' − ' + fmt(ha * ha) + ' = ' + fmt(b2) + ' → b = √' + fmt(b2) + ' = ' + fmt(hb)
      };
    }

    return null;
  }

  function parseGeomLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_PROBLEMS; i++) {
      var p = analyzeGeomProblem(lines[i]);
      if (p && !seen[p.id]) { seen[p.id] = true; out.push(p); }
    }
    return out;
  }

  function svgEl(doc, tag, attrs, text) {
    var el = doc.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
    if (text != null) el.textContent = String(text);
    return el;
  }

  function addSvgActionBtn(doc, svg, act, x, y, w, label, pressed) {
    var g = svgEl(doc, 'g', { 'data-gm-action': act, role: 'button', tabindex: '0', 'aria-pressed': String(!!pressed), 'aria-label': label });
    g.appendChild(svgEl(doc, 'rect', { x: x, y: y, width: w, height: 24, rx: 12, fill: pressed ? '#d1fae5' : '#f1f5f9', stroke: '#124e45', 'stroke-width': 1.4 }));
    g.appendChild(svgEl(doc, 'text', { x: x + w / 2, y: y + 16, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#0f172a' }, label));
    svg.appendChild(g);
  }

  function buildGeomVisualSvg(doc, prob, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var showGrid = !!o.showGrid;
    var showPerim = !!o.showPerim;
    var activeLayers = Math.max(1, Number(o.activeLayers) || 1);
    var showSquares = !!o.showSquares;
    var stepAngle = !!o.stepAngle;
    var rev = !!o.revealAnswer;
    var W = 560, H = 250;

    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'gm-visual-svg',
      role: 'group',
      'data-gm-kind': prob ? prob.kind : 'none',
      'aria-label': 'Interactive geometry visual for ' + (prob ? prob.expr : 'geometry')
    });
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#ffffff', stroke: '#cbd5e1', 'stroke-width': 1.5 }));
    if (!prob) return svg;

    if (prob.kind === 'area_rect' || prob.kind === 'area_tri') {
      addSvgActionBtn(doc, svg, 'toggle-grid', 20, 12, 166, showGrid ? 'Unit-square grid: ON' : 'Overlay unit squares', showGrid);
      addSvgActionBtn(doc, svg, 'toggle-perim', 196, 12, 174, showPerim ? 'Perimeter highlight: ON' : 'Highlight perimeter border', showPerim);
      var rw = 260, rh = 140, rx = 150, ry = 56;
      if (prob.kind === 'area_rect') {
        svg.appendChild(svgEl(doc, 'rect', { x: rx, y: ry, width: rw, height: rh, fill: showGrid ? '#d1fae5' : '#f8fafc', stroke: showPerim ? '#dc2626' : '#124e45', 'stroke-width': showPerim ? 5 : 2.5 }));
        if (showGrid) {
          var cols = Math.min(12, Math.max(2, Math.round(prob.l))), rows = Math.min(10, Math.max(2, Math.round(prob.w)));
          var gG = svgEl(doc, 'g', { 'data-gm-grid-overlay': '1' });
          for (var c = 1; c < cols; c++) gG.appendChild(svgEl(doc, 'line', { x1: (rx + (c * rw) / cols).toFixed(1), y1: ry, x2: (rx + (c * rw) / cols).toFixed(1), y2: ry + rh, stroke: '#047857', 'stroke-width': 1 }));
          for (var r = 1; r < rows; r++) gG.appendChild(svgEl(doc, 'line', { x1: rx, y1: (ry + (r * rh) / rows).toFixed(1), x2: rx + rw, y2: (ry + (r * rh) / rows).toFixed(1), stroke: '#047857', 'stroke-width': 1 }));
          svg.appendChild(gG);
        }
        svg.appendChild(svgEl(doc, 'text', { x: rx + rw / 2, y: ry - 8, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#0f172a' }, 'l = ' + fmt(prob.l)));
        svg.appendChild(svgEl(doc, 'text', { x: rx - 14, y: ry + rh / 2 + 4, 'text-anchor': 'end', 'font-size': 13, 'font-weight': 800, fill: '#0f172a' }, 'w = ' + fmt(prob.w)));
      } else {
        if (showGrid) svg.appendChild(svgEl(doc, 'rect', { x: rx, y: ry, width: rw, height: rh, fill: '#f1f5f9', stroke: '#94a3b8', 'stroke-dasharray': '5 4', 'data-gm-grid-overlay': '1' }));
        svg.appendChild(svgEl(doc, 'polygon', { points: rx + ',' + (ry + rh) + ' ' + (rx + rw) + ',' + (ry + rh) + ' ' + (rx + rw * 0.38) + ',' + ry, fill: '#dbeafe', stroke: showPerim ? '#dc2626' : '#1d4ed8', 'stroke-width': showPerim ? 4 : 2.5 }));
        svg.appendChild(svgEl(doc, 'line', { x1: rx + rw * 0.38, y1: ry, x2: rx + rw * 0.38, y2: ry + rh, stroke: '#b45309', 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
        svg.appendChild(svgEl(doc, 'text', { x: rx + rw / 2, y: ry + rh + 20, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#0f172a' }, 'base b = ' + fmt(prob.b)));
        svg.appendChild(svgEl(doc, 'text', { x: rx + rw * 0.38 + 8, y: ry + rh / 2, 'font-size': 13, 'font-weight': 800, fill: '#92400e' }, 'h = ' + fmt(prob.h)));
      }
    } else if (prob.kind === 'angle') {
      addSvgActionBtn(doc, svg, 'step-angle', 20, 12, 210, stepAngle ? 'Total sum arc shown' : 'Show ' + prob.totalDeg + '° sum arc', stepAngle);
      if (prob.angleType === 'tri') {
        svg.appendChild(svgEl(doc, 'polygon', { points: '140,200 420,200 265,64', fill: '#eef6f3', stroke: '#124e45', 'stroke-width': 2.6 }));
        svg.appendChild(svgEl(doc, 'text', { x: 175, y: 192, 'font-size': 13, 'font-weight': 800, fill: '#124e45' }, fmt(prob.given[0]) + '°'));
        svg.appendChild(svgEl(doc, 'text', { x: 365, y: 192, 'font-size': 13, 'font-weight': 800, fill: '#1d4ed8' }, fmt(prob.given[1]) + '°'));
        svg.appendChild(svgEl(doc, 'text', { x: 265, y: 98, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: '#b45309' }, rev ? (fmt(prob.answerVal) + '°') : 'x°'));
      } else {
        var cx = 280, cy = 196;
        svg.appendChild(svgEl(doc, 'line', { x1: prob.angleType === 'supp' ? 120 : cx, y1: cy, x2: 440, y2: cy, stroke: '#0f172a', 'stroke-width': 3 }));
        if (prob.angleType === 'comp') svg.appendChild(svgEl(doc, 'line', { x1: cx, y1: cy, x2: cx, y2: 64, stroke: '#0f172a', 'stroke-width': 3 }));
        var rad = (prob.given[0] * Math.PI) / 180;
        svg.appendChild(svgEl(doc, 'line', { x1: cx, y1: cy, x2: (cx + Math.cos(rad) * 135).toFixed(1), y2: (cy - Math.sin(rad) * 135).toFixed(1), stroke: '#1d4ed8', 'stroke-width': 3 }));
        svg.appendChild(svgEl(doc, 'text', { x: cx + 76, y: cy - 18, 'font-size': 14, 'font-weight': 800, fill: '#1d4ed8' }, fmt(prob.given[0]) + '°'));
        svg.appendChild(svgEl(doc, 'text', { x: prob.angleType === 'supp' ? cx - 64 : cx + 22, y: cy - 68, 'font-size': 14, 'font-weight': 900, fill: '#b45309' }, rev ? (fmt(prob.answerVal) + '°') : 'x°'));
        if (stepAngle) svg.appendChild(svgEl(doc, 'text', { x: cx, y: 226, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#047857', 'data-gm-angle-sum': '1' }, 'Total angle measure = ' + prob.totalDeg + '°'));
      }
    } else if (prob.kind === 'volume_prism' || prob.kind === 'volume_cyl') {
      var maxL = Math.max(1, Math.min(8, Math.round(prob.h || 3)));
      var shownL = Math.min(maxL, activeLayers);
      addSvgActionBtn(doc, svg, 'slice-layer', 20, 12, 224, 'Slice 3D layer (' + shownL + ' of ' + maxL + ')', shownL > 1);
      if (prob.kind === 'volume_prism') {
        var bx = 180, bw = 180, bh = 22;
        for (var ly = 0; ly < shownL; ly++) {
          var topY = 186 - ly * bh;
          svg.appendChild(svgEl(doc, 'rect', { x: bx, y: topY, width: bw, height: bh, fill: ly === shownL - 1 ? '#93c5fd' : '#d1fae5', stroke: '#124e45', 'stroke-width': 1.8, 'data-gm-layer': String(ly + 1) }));
          svg.appendChild(svgEl(doc, 'polygon', { points: (bx + bw) + ',' + topY + ' ' + (bx + bw + 34) + ',' + (topY - 16) + ' ' + (bx + bw + 34) + ',' + (topY + bh - 16) + ' ' + (bx + bw) + ',' + (topY + bh), fill: '#bfdbfe', stroke: '#124e45', 'stroke-width': 1.5 }));
        }
        var capY = 186 - (shownL - 1) * bh;
        svg.appendChild(svgEl(doc, 'polygon', { points: bx + ',' + capY + ' ' + (bx + 34) + ',' + (capY - 16) + ' ' + (bx + bw + 34) + ',' + (capY - 16) + ' ' + (bx + bw) + ',' + capY, fill: '#e0f2fe', stroke: '#124e45', 'stroke-width': 1.8 }));
        svg.appendChild(svgEl(doc, 'text', { x: W / 2, y: 230, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#0f172a' },
          shownL + ' layer(s) × ' + fmt(prob.baseArea) + ' cubes/layer = ' + fmt(shownL * prob.baseArea) + ' cubic units (full height h = ' + fmt(prob.h) + ')'));
      } else {
        svg.appendChild(svgEl(doc, 'ellipse', { cx: 280, cy: 186, rx: 72, ry: 20, fill: '#d1fae5', stroke: '#124e45', 'stroke-width': 2 }));
        svg.appendChild(svgEl(doc, 'rect', { x: 208, y: 86, width: 144, height: 100, fill: '#eef6f3', stroke: 'none' }));
        svg.appendChild(svgEl(doc, 'line', { x1: 208, y1: 86, x2: 208, y2: 186, stroke: '#124e45', 'stroke-width': 2 }));
        svg.appendChild(svgEl(doc, 'line', { x1: 352, y1: 86, x2: 352, y2: 186, stroke: '#124e45', 'stroke-width': 2 }));
        svg.appendChild(svgEl(doc, 'ellipse', { cx: 280, cy: 86, rx: 72, ry: 20, fill: '#e0f2fe', stroke: '#124e45', 'stroke-width': 2 }));
        svg.appendChild(svgEl(doc, 'line', { x1: 280, y1: 86, x2: 352, y2: 86, stroke: '#b45309', 'stroke-width': 2.5 }));
        svg.appendChild(svgEl(doc, 'text', { x: 316, y: 80, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#92400e' }, 'r = ' + fmt(prob.r)));
        svg.appendChild(svgEl(doc, 'text', { x: 368, y: 140, 'font-size': 13, 'font-weight': 800, fill: '#0f172a' }, 'h = ' + fmt(prob.h)));
      }
    } else if (prob.kind === 'pyth') {
      addSvgActionBtn(doc, svg, 'toggle-squares', 20, 12, 230, showSquares ? 'Side squares a²+b²=c²: ON' : 'Show a² + b² = c² side squares', showSquares);
      var x0 = 230, y0 = 190, legW = 120, legH = 90;
      svg.appendChild(svgEl(doc, 'polygon', { points: x0 + ',' + y0 + ' ' + (x0 + legW) + ',' + y0 + ' ' + x0 + ',' + (y0 - legH), fill: '#eef6f3', stroke: '#124e45', 'stroke-width': 2.8 }));
      svg.appendChild(svgEl(doc, 'rect', { x: x0, y: y0 - 14, width: 14, height: 14, fill: 'none', stroke: '#124e45', 'stroke-width': 1.8 }));
      if (showSquares) {
        var sqG = svgEl(doc, 'g', { 'data-gm-pyth-squares': '1' });
        sqG.appendChild(svgEl(doc, 'rect', { x: x0 - 70, y: y0 - legH, width: 70, height: legH, fill: '#d1fae5', stroke: '#047857', 'stroke-width': 2 }));
        sqG.appendChild(svgEl(doc, 'text', { x: x0 - 35, y: y0 - legH / 2 + 4, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#065f46' }, 'a²=' + fmt(prob.a * prob.a)));
        sqG.appendChild(svgEl(doc, 'rect', { x: x0, y: y0, width: legW, height: 42, fill: '#dbeafe', stroke: '#1d4ed8', 'stroke-width': 2 }));
        sqG.appendChild(svgEl(doc, 'text', { x: x0 + legW / 2, y: y0 + 25, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#1e3a8a' }, prob.solveFor === 'b' && !rev ? 'b²=?' : ('b²=' + fmt(prob.b * prob.b))));
        sqG.appendChild(svgEl(doc, 'text', { x: x0 + legW + 20, y: y0 - legH / 2, 'font-size': 13, 'font-weight': 800, fill: '#b45309' }, prob.solveFor === 'c' && !rev ? 'c² = a² + b²' : ('c² = ' + fmt(prob.c * prob.c))));
        svg.appendChild(sqG);
      }
      svg.appendChild(svgEl(doc, 'text', { x: x0 + 8, y: y0 - legH / 2, 'font-size': 13, 'font-weight': 800, fill: '#047857' }, 'a=' + fmt(prob.a)));
      svg.appendChild(svgEl(doc, 'text', { x: x0 + legW / 2, y: y0 - 8, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#1d4ed8' }, prob.solveFor === 'b' && !rev ? 'b=?' : ('b=' + fmt(prob.b))));
      svg.appendChild(svgEl(doc, 'text', { x: x0 + legW / 2 + 24, y: y0 - legH / 2 - 12, 'font-size': 13, 'font-weight': 900, fill: '#b45309' }, prob.solveFor === 'c' && !rev ? 'c=?' : ('c=' + fmt(prob.c))));
    }

    return svg;
  }

  var geomFirmUp = CORE && typeof CORE.createFirmUpQueueHelpers === 'function'
    ? CORE.createFirmUpQueueHelpers({
        storeKey: STORE_KEY,
        kind: FIRMUP_KIND,
        mode: 'items',
        keyOf: function (entry) { return String((entry && entry.id) || '').slice(0, 80).toLowerCase(); },
        normalizeEntry: function (item, k, normalizeDays) {
          var rawTxt = CORE.cleanStr(item.raw || item.expr || item.word || '', 160);
          var prob = analyzeGeomProblem(rawTxt);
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
          return analyzeGeomProblem(rec.raw || rec.expr) || null;
        }
      })
    : null;

  function normalizeFirmUpStore(raw) {
    return geomFirmUp ? geomFirmUp.normalizeFirmUpStore(raw) : { kind: FIRMUP_KIND, moveOnDays: 2, items: {} };
  }

  function activeFirmUpEntries(store) {
    return geomFirmUp ? geomFirmUp.activeFirmUpEntries(store).filter(Boolean) : [];
  }

  function applyOutcomesToFirmUp(store, outcomes, opts) {
    return geomFirmUp ? geomFirmUp.applyOutcomesToFirmUp(store, outcomes, opts) : normalizeFirmUpStore(store);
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

  function createGeomSession(problems, opts) {
    var o = opts || {};
    return mathDI.createModelSession(Array.isArray(problems) ? problems : [], o, {
      model: 'inspect', guided: 'model', showGuided: true, twoStateCheck: true,
      key: function (p) { return p.id; },
      parseLearners: CORE ? CORE.parseLearnerCodes : undefined,
      startAtCheck: !!o.startAtCheck
    });
  }

  function buildGeomResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : ['SmallGroup'];
    var outcomes = Array.isArray(sum.outcomes) ? sum.outcomes : [];
    var today = CORE ? CORE.todayIso() : new Date().toISOString().slice(0, 10);
    var nowIso = CORE ? CORE.localIso() : new Date().toISOString().slice(0, 19);
    var title = (o.title || 'Geometry, Angles & Volume Studio').slice(0, 80);
    var packetId = 'geom-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36);
    var csvCell = CORE ? CORE.csvCell : function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var header = ['format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner', 'started_local', 'finished_local', 'duration_s', 'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target', 'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'];
    var lines = [header.join(',')];
    learners.forEach(function (code, li) {
      var sid = 'geom-teach-' + today.replace(/-/g, '') + '-' + (li + 1);
      outcomes.forEach(function (out, idx) {
        var entry = out && out.entry;
        if (!entry) return;
        var lr = out.byLearner && out.byLearner[code];
        var ok = lr ? (lr.firstTryGotIt !== false) : (out.firstTryGotIt !== false);
        var fin = lr ? (lr.finalGotIt !== false) : ok;
        lines.push(['alloflow-packet-result/1', sid, packetId, '1', 'geom-studio', 'practice', code, nowIso, nowIso, Math.max(1, Number(sum.durationSec) || 60), idx + 1, entry.id, 'math_sec_geometry', title, 1, entry.expr, entry.answerText, fin ? entry.answerText : 'needs_reteach', fin ? 1 : 0, ok ? 1 : 0, lr ? (lr.tries || 1) : (ok ? 1 : 2), 0, out.diagCode || '', ok ? '' : 'firm_up'].map(csvCell).join(','));
      });
    });
    return lines.join('\n') + '\n';
  }

  function buildGeomExitCheckHtml(problems, title, opts) {
    var vp = (root && root.AlloPacketMathVisualPractice) || (typeof require === 'function' ? require('./packets_math_visual_practice.js') : null);
    if (!vp || typeof vp.buildHtml !== 'function') return '';
    var list = (Array.isArray(problems) ? problems : []).slice(0, 5);
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    return vp.buildHtml({
      title: (title || 'Geometry, Angles & Volume') + ' — Exit Check',
      studioTitle: 'Geometry, Angles & Volume',
      mode: 'check',
      homeLang: o.homeLang || '',
      items: list.map(function (p, i) {
        return { id: 'gm-ec-' + (i + 1), prompt: 'Solve: ' + p.expr, answer: fmt(p.answerVal), hint: p.cue };
      })
    });
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('gm-setup')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var SHELL = (win && win.AlloPacketTeachStudioShell) || null;
    var bi = (win && win.AlloPacketStationBilingual) || null;
    var session = null;
    var lastSummary = null;
    var activeTitle = PRESETS[0].title;
    var pendingGroupMarks = Object.create(null);
    var showGrid = false, showPerim = false, activeLayers = 1, showSquares = false, stepAngle = false;
    var lastProbId = '';
    var shellRecovery = null;
    var visualShield = null;
    var firmUpStore = normalizeFirmUpStore(null);
    var firmUpCtrl = null;

    var presetSel = $('gm-preset');
    PRESETS.forEach(function (pr) {
      var opt = doc.createElement('option');
      opt.value = pr.id; opt.textContent = pr.title;
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom geometry problems (edit below)';
    presetSel.appendChild(customOpt);
    presetSel.value = PRESETS[0].id;
    $('gm-problems').value = PRESETS[0].lines;

    function updateProblemsHint() {
      var list = parseGeomLines($('gm-problems').value);
      if ($('gm-problems-hint')) {
        $('gm-problems-hint').textContent = list.length
          ? (list.length + (list.length === 1 ? ' geometry problem ready.' : ' geometry problems ready.'))
          : 'Enter lines like comp 35, supp 118, 12 x 15, 6 x 4 x 3, cyl r=3 h=8, or pyth a=6 b=8.';
      }
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('gm-firmup-banner');
      if (!box) return;
      box.hidden = !active.length;
      if (!active.length) return;
      if ($('gm-firmup-heading')) $('gm-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' problem)' : ' problems)');
      if ($('gm-firmup-list')) $('gm-firmup-list').textContent = active.map(function (p) { return p.expr; }).join(' · ');
    }

    presetSel.addEventListener('change', function () {
      var hit = PRESETS.find(function (pr) { return pr.id === presetSel.value; });
      if (hit) { activeTitle = hit.title; $('gm-problems').value = hit.lines; updateProblemsHint(); }
    });
    $('gm-problems').addEventListener('input', function () {
      presetSel.value = '__custom__';
      activeTitle = 'Custom Geometry Problems';
      updateProblemsHint();
    });
    if (bi && typeof bi.listLanguages === 'function' && $('gm-home-lang')) {
      bi.listLanguages().forEach(function (l) {
        var opt = doc.createElement('option'); opt.value = l.code; opt.textContent = l.name + ' (' + l.nativeName + ')';
        $('gm-home-lang').appendChild(opt);
      });
    }

    if (CORE && typeof CORE.applySharedStudioHash === 'function') {
      CORE.applySharedStudioHash(doc, win, {
        learnerInput: $('gm-learner'),
        presetSelect: presetSel,
        problemsInput: $('gm-problems'),
        problemJoin: '\n',
        langSelect: $('gm-home-lang'),
        statusEl: $('gm-setup-status'),
        setupHost: $('gm-setup'),
        doneHost: $('gm-done'),
        validateProblems: function (txt) {
          var list = parseGeomLines(txt);
          return { ok: list.length > 0, count: list.length };
        },
        onApplied: function (parsed) {
          if (parsed && parsed.problemsApplied) activeTitle = 'Carried Geometry Problems';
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
        rememberCheckbox: $('gm-remember-firmup'),
        bannerEl: $('gm-firmup-banner'),
        clearBtn: $('gm-clear-firmup'),
        learnerInput: $('gm-learner'),
        statusEl: $('gm-setup-status'),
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
      var host = $('gm-group-chips');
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

    function finishSession() {
      if (shellRecovery) shellRecovery.clear();
      doc.body.classList.remove('gm-board-mode');
      lastSummary = session ? session.summary() : null;
      if (lastSummary && Array.isArray(lastSummary.outcomes)) {
        firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes);
        if (firmUpCtrl) firmUpCtrl.setStore(firmUpStore, true);
        renderFirmUpBanner();
      }
      if ($('gm-done-secondary') && CORE && typeof CORE.buildSecondaryMathHandoffHref === 'function') {
        $('gm-done-secondary').setAttribute('href', CORE.buildSecondaryMathHandoffHref('geometry', '', lastSummary && lastSummary.learners));
      }
      $('gm-live').hidden = true; $('gm-done').hidden = false;
      var total = lastSummary && Array.isArray(lastSummary.outcomes) ? lastSummary.outcomes.length : 0;
      $('gm-done-lead').textContent = 'Taught ' + total + ' geometry problem(s) (' + activeTitle + '). Save Results CSV, OMML worksheet, or 5-item Exit Check.';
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
        showGrid = ph === 'model'; showPerim = false; activeLayers = 1; showSquares = ph === 'model'; stepAngle = ph === 'model';
      }
      var tIdx = typeof session.turnIndex === 'function' ? session.turnIndex() : 0;
      var tTot = typeof session.totalTurns === 'function' ? session.totalTurns() : 0;
      if (shellRecovery) {
        shellRecovery.save({ prefix: 'gm', title: activeTitle, preset: presetSel.value, itemsText: $('gm-problems').value, index: tIdx, total: tTot, phase: ph });
      }
      if (visualShield) {
        visualShield.sync({ inCheckPhase: ph === 'check', revealed: rev, hintShown: typeof session.hintShown === 'function' ? session.hintShown() : false });
      }
      $('gm-progress').textContent = (tIdx + 1) + ' of ' + tTot;
      $('gm-tag').textContent = ph === 'inspect' ? 'I do' : (ph === 'model' ? 'We do' : (ph === 'check' ? 'You do' : 'Fix'));
      $('gm-live-title').textContent = ph === 'inspect' ? 'Step 1 · Inspect Attributes & Units (I do)' : (ph === 'model' ? 'Step 2 · Manipulate Grid / Layers / Squares Together (We do)' : (ph === 'check' ? 'Step 3 · Compute & Label Units Independently (You do)' : 'Correction · Rebuild Geometry Model'));
      $('gm-prompt').textContent = prob.cue;
      if (CORE && typeof CORE.mountStudioMath === 'function') CORE.mountStudioMath(doc, $('gm-expr'), prob.expr);
      else $('gm-expr').textContent = prob.expr;

      var vis = $('gm-visual');
      var wasGeomDiscOpen = !!(vis && vis.querySelector('details.math-model-table-disclosure[open]'));
      vis.replaceChildren();
      vis.appendChild(buildGeomVisualSvg(doc, prob, {
        showGrid: showGrid, showPerim: showPerim, activeLayers: activeLayers,
        showSquares: showSquares || ph === 'fix', stepAngle: stepAngle || ph === 'fix', revealAnswer: rev || ph === 'fix'
      }));
      var geomRows = [];
      var geomSummary = '';
      var showAns = !!(rev || ph === 'fix');
      if (prob.kind === 'area_rect') {
        geomSummary = 'Rectangle with length ' + fmt(prob.l) + ' and width ' + fmt(prob.w) + '.';
        geomRows.push(['Shape', 'Rectangle'], ['Length (l)', fmt(prob.l)], ['Width (w)', fmt(prob.w)], ['Answer', showAns ? String(prob.answerText) : 'Hidden until Reveal']);
      } else if (prob.kind === 'area_tri') {
        geomSummary = 'Triangle with base ' + fmt(prob.b) + ' and height ' + fmt(prob.h) + '.';
        geomRows.push(['Shape', 'Triangle'], ['Base (b)', fmt(prob.b)], ['Height (h)', fmt(prob.h)], ['Answer', showAns ? String(prob.answerText) : 'Hidden until Reveal']);
      } else if (prob.kind === 'angle') {
        geomSummary = 'Angle relationship (' + String(prob.angleType || 'angle') + ') with total measure ' + String(prob.totalDeg) + ' degrees.';
        geomRows.push(['Total measure', String(prob.totalDeg) + '°']);
        if (Array.isArray(prob.given)) prob.given.forEach(function (gDeg, gi) { geomRows.push(['Given angle ' + (gi + 1), fmt(gDeg) + '°']); });
        geomRows.push(['Unknown angle (x)', showAns ? (fmt(prob.answerVal) + '°') : 'Hidden until Reveal']);
      } else if (prob.kind === 'volume_prism') {
        var maxL = Math.max(1, Math.min(8, Math.round(prob.h || 3)));
        var shownL = Math.min(maxL, activeLayers);
        geomSummary = 'Rectangular prism with base area ' + fmt(prob.baseArea) + ' square units and full height ' + fmt(prob.h) + '.';
        geomRows.push(['Base layer area', fmt(prob.baseArea) + ' sq units'], ['Full height (h)', fmt(prob.h)], ['Displayed layers', shownL + ' of ' + maxL], ['Volume', showAns ? String(prob.answerText) : 'Hidden until Reveal']);
      } else if (prob.kind === 'volume_cyl') {
        geomSummary = 'Cylinder with radius ' + fmt(prob.r) + ' and height ' + fmt(prob.h) + '.';
        geomRows.push(['Radius (r)', fmt(prob.r)], ['Height (h)', fmt(prob.h)], ['Volume', showAns ? String(prob.answerText) : 'Hidden until Reveal']);
      } else if (prob.kind === 'pyth') {
        geomSummary = 'Right triangle for Pythagorean theorem (a² + b² = c²).';
        geomRows.push(['Leg a', fmt(prob.a)], ['Leg b', (prob.solveFor === 'b' && !showAns) ? 'Hidden until Reveal' : fmt(prob.b)], ['Hypotenuse c', (prob.solveFor === 'c' && !showAns) ? 'Hidden until Reveal' : fmt(prob.c)]);
      }
      var mrGm = (typeof window === 'object' && window && window.AlloPacketMathRender) || (typeof globalThis === 'object' && globalThis && globalThis.AlloPacketMathRender);
      if (geomRows.length && mrGm && typeof mrGm.createVisualModelDisclosure === 'function') {
        var gmDisc = mrGm.createVisualModelDisclosure(doc, {
          kind: 'geometry-' + String(prob.kind || 'model'),
          caption: 'Geometry visual measurements for ' + String(prob.expr || ''),
          summary: geomSummary,
          headers: ['Attribute', 'Value'],
          rows: geomRows
        });
        if (wasGeomDiscOpen) gmDisc.open = true;
        vis.appendChild(gmDisc);
      }

      $('gm-cue-box').textContent = (ph === 'check' && !rev) ? 'Write the matching formula and unit label (units, sq units, or cubic units), then press Reveal (R).' : prob.stepsText;
      $('gm-answer-box').textContent = (rev || ph === 'fix') ? prob.answerText : 'Answer hidden — press Reveal (R)';
      $('gm-answer-box').classList.toggle('gm-ans-revealed', rev || ph === 'fix');

      $('gm-correction').hidden = ph !== 'fix';
      if (ph === 'fix') {
        $('gm-fix-note').textContent = prob.stepsText;
        var diagHost = $('gm-diag-row');
        diagHost.replaceChildren();
        DIAG_CODES.forEach(function (code) {
          var card = mathDI && typeof mathDI.resolveDiagCoaching === 'function' ? mathDI.resolveDiagCoaching(code) : null;
          if (!card) return;
          var btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'btn btn-small'; btn.textContent = card.label || code;
          btn.addEventListener('click', function () { $('gm-fix-note').textContent = card.label + ': ' + card.concrete + ' → ' + card.representational; });
          diagHost.appendChild(btn);
        });
      }
      if (CORE && typeof CORE.renderStudioBilingualGlossary === 'function' && $('gm-home-lang')) {
        CORE.renderStudioBilingualGlossary(doc, $('gm-vocab-glossary'), 'geometry', $('gm-home-lang').value, bi);
      }

      var isMulti = typeof session.learners === 'function' && session.learners().length > 1;
      $('gm-next-phase').hidden = !(ph === 'inspect' || ph === 'model');
      $('gm-reveal').hidden = !(ph === 'check' && !rev);
      $('gm-got-it').hidden = ph !== 'check';
      $('gm-got-it').textContent = isMulti ? 'All Got it (G)' : 'Got it (G)';
      $('gm-not-yet').hidden = ph !== 'check' || isMulti;
      if ($('gm-save-group-turn')) $('gm-save-group-turn').hidden = !(ph === 'check' && isMulti);
      renderGroupChips(ph === 'check' && isMulti);
      if ($('gm-undo')) $('gm-undo').hidden = !session.canUndo();
    }

    function handleGmAction(act) {
      if (!session || session.done()) return;
      var cur = session.current();
      var prob = cur && cur.entry;
      if (act === 'toggle-grid') showGrid = !showGrid;
      else if (act === 'toggle-perim') showPerim = !showPerim;
      else if (act === 'slice-layer') {
        var maxL = Math.max(1, Math.min(8, Math.round((prob && prob.h) || 3)));
        activeLayers = activeLayers >= maxL ? 1 : (activeLayers + 1);
      } else if (act === 'toggle-squares') showSquares = !showSquares;
      else if (act === 'step-angle') stepAngle = !stepAngle;
      if (session.phase() === 'check' && !session.revealed() && typeof session.noteHint === 'function') session.noteHint();
      renderLive();
    }
    $('gm-visual').addEventListener('click', function (ev) {
      var btn = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-gm-action]') : null;
      if (btn) handleGmAction(btn.getAttribute('data-gm-action'));
    });
    $('gm-visual').addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var btn = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-gm-action]') : null;
      if (btn) { ev.preventDefault(); handleGmAction(btn.getAttribute('data-gm-action')); }
    });

    $('gm-start').addEventListener('click', function () {
      var list = parseGeomLines($('gm-problems').value);
      var useFirmUp = $('gm-include-firmup') && $('gm-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!list.length && !useFirmUp.length) { $('gm-setup-status').textContent = 'Enter at least one valid geometry problem.'; return; }
      var lRaw = $('gm-learner') ? $('gm-learner').value : '';
      var parsedLearners = CORE ? CORE.parseLearnerCodes(lRaw) : ['SmallGroup'];
      session = createGeomSession(list, { learner: lRaw, learners: parsedLearners, firmUpEntries: useFirmUp, firmUpStore: firmUpStore });
      resetGroupMarks();
      $('gm-setup').hidden = true; $('gm-done').hidden = true; $('gm-live').hidden = false;
      renderLive();
    });
    $('gm-next-phase').addEventListener('click', function () { if (session) { session.advancePhase(); renderLive(); } });
    $('gm-reveal').addEventListener('click', function () { if (session) { session.reveal(); renderLive(); } });
    $('gm-got-it').addEventListener('click', function () { if (session) { session.mark(true); resetGroupMarks(); renderLive(); } });
    $('gm-not-yet').addEventListener('click', function () { if (session) { session.mark(false); resetGroupMarks(); renderLive(); } });
    if ($('gm-save-group-turn')) {
      $('gm-save-group-turn').addEventListener('click', function () {
        if (session) { session.markGroup(pendingGroupMarks); resetGroupMarks(); renderLive(); }
      });
    }
    $('gm-fix-continue').addEventListener('click', function () { if (session) { session.advancePhase(); resetGroupMarks(); renderLive(); } });
    $('gm-undo').addEventListener('click', function () { if (session && session.undo()) { resetGroupMarks(); renderLive(); } });
    $('gm-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('gm-cancel').addEventListener('click', function () { $('gm-live').hidden = true; $('gm-setup').hidden = false; });
    $('gm-teach-again').addEventListener('click', function () { $('gm-done').hidden = true; $('gm-setup').hidden = false; });
    $('gm-board-toggle').addEventListener('click', function () { $('gm-board-toggle').setAttribute('aria-pressed', String(doc.body.classList.toggle('gm-board-mode'))); });
    $('gm-text-size').addEventListener('click', function () { $('gm-text-size').setAttribute('aria-pressed', String(doc.body.classList.toggle('gm-text-lg'))); });

    function downloadDocx(statusEl) {
      var list = parseGeomLines($('gm-problems').value);
      var docxApi = win && win.AlloPacketDocx;
      if (!list.length || !docxApi) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var fn = docxApi.buildMathWorksheetDocx || docxApi.buildGeneralHandoutDocx;
      if (typeof fn === 'function') {
        var bytes = fn({ title: activeTitle, items: list.map(function (p) { return { prompt: p.expr, answer: p.answerText, steps: [p.stepsText] }; }) }, { zip: win.AlloPacketZip, includeWorkedSteps: true });
        if (bytes && typeof docxApi.downloadDocx === 'function') { docxApi.downloadDocx(bytes, 'Packets-geometry-' + (CORE ? CORE.todayIso() : 'sheet') + '.docx'); if (statusEl) statusEl.textContent = 'Downloaded OMML worksheet (.docx).'; }
      }
    }
    $('gm-setup-docx').addEventListener('click', function () { downloadDocx($('gm-setup-status')); });
    $('gm-done-docx').addEventListener('click', function () { downloadDocx($('gm-done-status')); });
    function downloadExitCheck(statusEl) {
      var html = buildGeomExitCheckHtml(parseGeomLines($('gm-problems').value), activeTitle, { homeLang: $('gm-home-lang') ? $('gm-home-lang').value : '' });
      if (html && CORE && typeof CORE.downloadBlob === 'function') { CORE.downloadBlob(doc, win, 'Packets-geom-exit-check.html', html, 'text/html;charset=utf-8'); if (statusEl) statusEl.textContent = 'Downloaded sealed 5-item Exit Check (.html).'; }
    }
    $('gm-setup-exit-check').addEventListener('click', function () { downloadExitCheck($('gm-setup-status')); });
    $('gm-done-exit-check').addEventListener('click', function () { downloadExitCheck($('gm-done-status')); });
    $('gm-save-csv').addEventListener('click', function () {
      if (!lastSummary || !CORE) return;
      CORE.downloadBlob(doc, win, 'Packets-geom-teach-' + CORE.todayIso() + '.csv', buildGeomResultCsv(lastSummary, { title: activeTitle }), 'text/csv;charset=utf-8');
      $('gm-done-status').textContent = 'Saved Results CSV.';
    });
    if ($('gm-open-results')) {
      $('gm-open-results').addEventListener('click', function () {
        if (!lastSummary || !CORE) return;
        var csv = buildGeomResultCsv(lastSummary, { title: activeTitle });
        var name = 'Packets-geom-teach-' + CORE.todayIso() + '.csv';
        if (win && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
          var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
          win.AlloPacketHandoff.redirect({ name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }, 'packets-results.html', '#import-results')
            .catch(function () { CORE.downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
        } else {
          CORE.downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
        }
        $('gm-done-status').textContent = 'Opening teaching results in Add up results.';
      });
    }
    if ($('gm-done-family-note')) {
      $('gm-done-family-note').addEventListener('click', function () {
        var fn = win && win.AlloPacketFamilyNote;
        if (!fn || typeof fn.downloadFamilyNote !== 'function') return;
        var entries = (lastSummary && Array.isArray(lastSummary.taughtEntries) && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseGeomLines($('gm-problems').value);
        var fname = 'Packets-geom-family-note-' + (CORE ? CORE.todayIso() : 'note') + '.html';
        fn.downloadFamilyNote(doc, win, fname, {
          title: activeTitle,
          studioLabel: 'Geometry, Angles & Volume Studio',
          items: entries.slice(0, 6).map(function (p) { return { primary: p.expr, secondary: p.answerText }; }),
          homeTip: 'Ask your student to explain the difference between linear units (perimeter), square units (area), and cubic units (volume).',
          homeLang: $('gm-home-lang') ? $('gm-home-lang').value : 'en',
          stationBilingual: bi
        });
        $('gm-done-status').textContent = 'Downloaded ' + fname + ' (family practice note).';
      });
    }
    if ($('gm-save-firmup')) {
      $('gm-save-firmup').addEventListener('click', function () {
        if (!CORE) return;
        var fname = 'Packets-geom-firmup-' + CORE.todayIso() + '.json';
        CORE.downloadBlob(doc, win, fname, JSON.stringify(normalizeFirmUpStore(firmUpStore), null, 2) + '\n', 'application/json;charset=utf-8');
        $('gm-done-status').textContent = 'Saved ' + fname + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up problem(s)).';
      });
    }

    if (CORE && typeof CORE.wireStudioShortcuts === 'function') {
      CORE.wireStudioShortcuts(doc, {
        prefix: 'gm', checkPhase: 'check', advancePhases: ['inspect', 'model', 'fix'],
        getSession: function () { return session; }, getPendingMarks: function () { return pendingGroupMarks; }, renderLive: renderLive,
        onKey: function (k, ph, ev) {
          if (k === 'v') {
            ev.preventDefault();
            if (ph === 'check' && session && !session.revealed() && visualShield && visualShield.isHidden()) visualShield.toggle();
            else { showGrid = !showGrid; showSquares = !showSquares; stepAngle = !stepAngle; renderLive(); }
            return true;
          }
          return false;
        }
      });
    }
    if (SHELL) {
      shellRecovery = SHELL.createSessionRecovery('alloflow-teach-recovery/gm', {
        doc: doc, hostEl: $('gm-setup'),
        restore: function (snap) {
          if (snap.preset && presetSel) presetSel.value = snap.preset;
          if (snap.itemsText && $('gm-problems')) $('gm-problems').value = snap.itemsText;
          if ($('gm-start')) $('gm-start').click();
        }
      });
      shellRecovery.mountPrompt($('gm-setup'), doc);
      SHELL.wireCopyRecapButton(doc, 'gm-copy-summary', function () {
        return lastSummary ? SHELL.buildDefaultRecapText(lastSummary, { title: activeTitle + ' — Recap', date: CORE ? CORE.todayIso() : '' }) : '';
      }, 'gm-done-status');
      visualShield = SHELL.wireAntiSpoilerVisualShield(doc, {
        prefix: 'gm', visualElId: 'gm-visual',
        isCheckPhase: function () { return !!(session && session.phase() === 'check'); },
        isRevealed: function () { return !!(session && session.revealed()); },
        onToggle: function () { if (session && !session.done()) renderLive(); }
      });
    }
  }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND, STORE_KEY: STORE_KEY, PRESETS: PRESETS, DIAG_CODES: DIAG_CODES,
    analyzeGeomProblem: analyzeGeomProblem, parseGeomLines: parseGeomLines,
    normalizeFirmUpStore: normalizeFirmUpStore, activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp, mergeFirmUpStores: mergeFirmUpStores,
    buildGeomVisualSvg: buildGeomVisualSvg, createGeomSession: createGeomSession,
    buildGeomResultCsv: buildGeomResultCsv, buildGeomExitCheckHtml: buildGeomExitCheckHtml, mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) {
    root.AlloPacketGeomTeachStudio = api;
    if (typeof document !== 'undefined' && typeof module !== 'object') {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount(document, root); });
      else mount(document, root);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
