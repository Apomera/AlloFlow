// AlloFlow Packets: Data, Statistics & Probability Live CRA Teach Studio (Grades 6–12)
// Pure DOM SVG + explicit Direct Instruction (Inspect -> Explore -> Check -> Fix).
// Runs fully offline under strict CSP (style-src 'self', connect-src 'none', zero innerHTML).
(function (root) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var CORE = (root && root.AlloPacketTeachCore)
    || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction)
    || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var FIRMUP_KIND = 'alloflow-data-firmup/1';
  var STORE_KEY = 'alloflow-data-teach-firmup/1';
  var DIAG_CODES = ['diag_median_unsorted', 'diag_data_measure', 'diag_wrong_operation'];

  var PRESETS = [
    {
      id: 'dot-center',
      title: 'Dot Plots — Median (Sort First!) & Mean Balance Point (Grade 6)',
      lines: 'data: 9, 4, 14, 6, 7, 10, 6\ndata: 12, 5, 8, 5, 10\nmean: 3, 5, 7, 9\ndata: 15, 3, 7, 5, 10, 8'
    },
    {
      id: 'box-iqr',
      title: 'Box Plots, Quartiles & Interquartile Range (Grades 6–7)',
      lines: 'box: 2, 4, 5, 7, 8, 10, 12\nbox: 10, 12, 14, 15, 18, 20, 24\nbox: 6, 3, 9, 12, 4, 8, 15, 10\nbox: 1, 2, 4, 6, 7, 9, 11'
    },
    {
      id: 'outlier-mean',
      title: 'Mean Balance Point vs Median Outlier Stress-Test (Grades 6–9)',
      lines: 'mean: 3, 5, 7, 9\nmean: 4, 6, 6, 8, 11\ndata: 5, 6, 7, 7, 8, 9\nbox: 4, 5, 6, 7, 8, 9, 10'
    },
    {
      id: 'prob-twoway',
      title: 'Probability Models & Two-Way Frequency Tables (Grades 7–10)',
      lines: 'prob: 3 red, 5 blue, 2 green\nprob: 4 green, 6 yellow, 2 orange\ntwoway: 12, 8 ; 6, 14\ntwoway: 15, 5 ; 10, 20'
    }
  ];

  function fmt(n) {
    if (!isFinite(n)) return '0';
    var r = Math.round(n * 100) / 100;
    return Object.is(r, -0) ? '0' : String(r);
  }

  function gcd(a, b) {
    var x = Math.abs(Math.round(a)), y = Math.abs(Math.round(b));
    while (y) { var t = x % y; x = y; y = t; }
    return x || 1;
  }

  function medianOfSorted(arr) {
    var n = arr.length;
    if (!n) return 0;
    var mid = Math.floor(n / 2);
    return n % 2 === 1 ? arr[mid] : (arr[mid - 1] + arr[mid]) / 2;
  }

  function computeStats(rawValues, addOutlier) {
    var base = rawValues.slice();
    var sortedBase = base.slice().sort(function (a, b) { return a - b; });
    var minBase = sortedBase[0];
    var maxBase = sortedBase[sortedBase.length - 1];
    var spanBase = Math.max(4, maxBase - minBase);
    var outlierVal = Math.round(maxBase + Math.max(10, spanBase * 1.5));
    var values = addOutlier ? base.concat([outlierVal]) : base.slice();
    var sorted = values.slice().sort(function (a, b) { return a - b; });
    var n = sorted.length;
    var sum = sorted.reduce(function (acc, v) { return acc + v; }, 0);
    var mean = n ? sum / n : 0;
    var median = medianOfSorted(sorted);
    var unsortedMid = values[Math.floor(values.length / 2)];
    var lower = sorted.slice(0, Math.floor(n / 2));
    var upper = sorted.slice(Math.ceil(n / 2));
    var q1 = lower.length ? medianOfSorted(lower) : sorted[0];
    var q3 = upper.length ? medianOfSorted(upper) : sorted[n - 1];
    var iqr = q3 - q1;
    var minVal = sorted[0];
    var maxVal = sorted[n - 1];
    var range = maxVal - minVal;
    return {
      raw: values, sorted: sorted, n: n, sum: sum, mean: mean, median: median,
      unsortedMid: unsortedMid, q1: q1, q3: q3, iqr: iqr, min: minVal, max: maxVal,
      range: range, outlierVal: outlierVal, hasOutlier: !!addOutlier
    };
  }

  function parseNumberList(str) {
    return String(str || '')
      .replace(/−/g, '-')
      .split(/[\s,;]+/)
      .map(function (tok) { return Number(tok); })
      .filter(function (v) { return isFinite(v) && Math.abs(v) <= 1000; })
      .slice(0, 16);
  }

  function analyzeDataProblem(rawLine) {
    var line = String(rawLine || '').trim();
    if (!line) return null;

    // Mode 4a: Two-way frequency table ("twoway: 12, 8 ; 6, 14")
    var twM = /^twoway\s*[:=]?\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)\s*[;|\/]\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)/i.exec(line);
    if (twM) {
      var a = Math.max(0, Math.round(Number(twM[1]))), b = Math.max(0, Math.round(Number(twM[2])));
      var c = Math.max(0, Math.round(Number(twM[3]))), d = Math.max(0, Math.round(Number(twM[4])));
      var r1 = a + b, r2 = c + d, c1 = a + c, c2 = b + d, tot = r1 + r2;
      if (tot <= 0) return null;
      var pct = Math.round((a / r1) * 1000) / 10;
      var g = gcd(a, r1);
      return {
        id: 'twoway_' + a + '_' + b + '_' + c + '_' + d,
        raw: line,
        kind: 'twoway',
        expr: 'Two-Way Table: Row 1 [' + a + ', ' + b + '] | Row 2 [' + c + ', ' + d + ']',
        cells: [[a, b], [c, d]],
        rowTotals: [r1, r2], colTotals: [c1, c2], grandTotal: tot,
        answerVal: pct,
        answerText: 'P(Col A | Row 1) = ' + a + '/' + r1 + ' = ' + (a / g) + '/' + (r1 / g) + ' (' + fmt(pct) + '%) · Grand Total = ' + tot,
        cue: 'For conditional relative frequency given Row 1, divide cell (Row 1, Col A) by the Row 1 total (' + r1 + '), NOT the grand total (' + tot + ').',
        stepsText: 'Row 1 total = ' + a + ' + ' + b + ' = ' + r1 + ' → P(Col A | Row 1) = ' + a + '/' + r1 + ' = ' + fmt(pct) + '%.'
      };
    }

    // Mode 4b: Probability bag ("prob: 3 red, 5 blue, 2 green")
    var prM = /^prob(?:ability)?\s*[:=]?\s*(.+)$/i.exec(line);
    if (prM) {
      var parts = [];
      var re = /(\d+)\s+([a-zA-Z]+)/g, hit;
      while ((hit = re.exec(prM[1])) !== null) {
        var cnt = Math.max(1, Math.min(30, Number(hit[1])));
        parts.push({ count: cnt, label: hit[2].toLowerCase() });
      }
      if (parts.length >= 2) {
        var total = parts.reduce(function (s, p) { return s + p.count; }, 0);
        var fav = parts[0];
        var g2 = gcd(fav.count, total);
        var pct2 = Math.round((fav.count / total) * 1000) / 10;
        return {
          id: 'prob_' + parts.map(function (p) { return p.count + p.label[0]; }).join('_'),
          raw: line,
          kind: 'prob',
          expr: 'Probability: ' + parts.map(function (p) { return p.count + ' ' + p.label; }).join(', '),
          groups: parts,
          total: total,
          fav: fav,
          answerVal: Math.round((fav.count / total) * 1000) / 1000,
          answerText: 'P(' + fav.label + ') = ' + fav.count + '/' + total + ' = ' + (fav.count / g2) + '/' + (total / g2) + ' (' + fmt(pct2) + '%)',
          cue: 'Count total equally likely outcomes first (' + total + '), then write favorable / total.',
          stepsText: 'Total outcomes = ' + parts.map(function (p) { return p.count; }).join(' + ') + ' = ' + total + ' → P(' + fav.label + ') = ' + fav.count + '/' + total + ' = ' + (fav.count / g2) + '/' + (total / g2) + ' (' + fmt(pct2) + '%).'
        };
      }
    }

    // Modes 1–3: Dot plot (data:/bare), Box plot & IQR (box:), Mean balance point (mean:)
    var mode = 'dot';
    var numPart = line;
    if (/^box\s*[:=]/i.test(line)) { mode = 'box'; numPart = line.replace(/^box\s*[:=]\s*/i, ''); }
    else if (/^mean\s*[:=]/i.test(line)) { mode = 'mean'; numPart = line.replace(/^mean\s*[:=]\s*/i, ''); }
    else if (/^data\s*[:=]/i.test(line)) { mode = 'dot'; numPart = line.replace(/^data\s*[:=]\s*/i, ''); }

    var vals = parseNumberList(numPart);
    if (vals.length < 3) return null;
    var st = computeStats(vals, false);
    var isUnsorted = vals.some(function (v, idx) { return idx > 0 && v < vals[idx - 1]; });
    var titlePrefix = mode === 'box' ? 'Box Plot & IQR' : (mode === 'mean' ? 'Mean Balance Point' : 'Dot Plot Center & Spread');
    var ansVal = mode === 'box' ? st.iqr : (mode === 'mean' ? st.mean : st.median);
    var ansText = mode === 'box'
      ? ('Median = ' + fmt(st.median) + ' · Q1 = ' + fmt(st.q1) + ', Q3 = ' + fmt(st.q3) + ' · IQR = ' + fmt(st.iqr))
      : (mode === 'mean'
        ? ('Mean = ' + fmt(st.mean) + ' (sum ' + fmt(st.sum) + ' ÷ ' + st.n + ') · Median = ' + fmt(st.median))
        : ('Median = ' + fmt(st.median) + ' · Mean = ' + fmt(st.mean) + ' · Range = ' + fmt(st.range)));
    return {
      id: mode + '_' + vals.join('_'),
      raw: line,
      kind: mode,
      values: vals,
      isUnsorted: isUnsorted,
      stats: st,
      expr: titlePrefix + ': ' + vals.join(', '),
      answerVal: ansVal,
      answerText: ansText,
      cue: mode === 'box'
        ? 'Sort first, find the overall Median, then split into lower half (Q1) and upper half (Q3) to compute IQR = Q3 − Q1.'
        : (mode === 'mean'
          ? 'The Mean is the balance point where distances left of the fulcrum equal distances right of the fulcrum (sum ÷ n).'
          : 'Always SORT values least-to-greatest before picking the middle Median, then compare Median to Mean.'),
      stepsText: 'Sorted: [' + st.sorted.join(', ') + '] · Mean = ' + fmt(st.sum) + '/' + st.n + ' = ' + fmt(st.mean) + ' · Median = ' + fmt(st.median) + ' · Q1 = ' + fmt(st.q1) + ', Q3 = ' + fmt(st.q3) + ', IQR = ' + fmt(st.iqr) + '.'
    };
  }

  function parseDataLines(rawText) {
    var lines = String(rawText || '').split(/\r?\n/);
    var out = [], seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < 16; i++) {
      var p = analyzeDataProblem(lines[i]);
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

  function addToggleBtn(doc, svg, x, y, w, action, active, labelOn, labelOff, ariaLabel) {
    var g = svgEl(doc, 'g', {
      'data-dt-action': action, role: 'button', tabindex: '0',
      'aria-pressed': String(!!active), 'aria-label': ariaLabel || labelOff
    });
    g.appendChild(svgEl(doc, 'rect', {
      x: x, y: y, width: w, height: 24, rx: 12,
      fill: active ? '#d1fae5' : '#f1f5f9',
      stroke: active ? '#047857' : '#475569', 'stroke-width': 1.4
    }));
    g.appendChild(svgEl(doc, 'text', {
      x: x + w / 2, y: y + 16, 'text-anchor': 'middle',
      'font-size': 10.5, 'font-weight': 800, fill: active ? '#065f46' : '#0f172a'
    }, active ? labelOn : labelOff));
    svg.appendChild(g);
  }

  function buildDataVisualSvg(doc, prob, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var sortedOn = !!o.sortedOn;
    var meanOn = !!o.meanOn;
    var iqrOn = !!o.iqrOn;
    var outlierOn = !!o.outlierOn;
    var revealAnswer = !!o.revealAnswer;
    var selectedDot = o.selectedDot != null ? String(o.selectedDot) : '';
    var W = 560, H = 260;

    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'dt-visual-svg',
      role: 'group',
      'data-dt-kind': prob ? prob.kind : 'empty',
      'aria-label': prob ? ('Interactive statistical diagram for ' + prob.expr) : 'Data visual'
    });
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#ffffff', stroke: '#cbd5e1', 'stroke-width': 1.5 }));
    if (!prob) return svg;

    // Probability Bag / Spinner Bar Visual
    if (prob.kind === 'prob') {
      var palette = ['#047857', '#1d4ed8', '#d97706', '#7c3aed', '#be123c'];
      var x0 = 40, barW = 480, y0 = 62, barH = 44;
      var cursor = x0;
      svg.appendChild(svgEl(doc, 'text', { x: W / 2, y: 34, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#0f172a' },
        'Equally Likely Outcomes (Total = ' + prob.total + ')'));
      prob.groups.forEach(function (grp, gi) {
        var segW = (grp.count / prob.total) * barW;
        var col = palette[gi % palette.length];
        var g = svgEl(doc, 'g', {
          'data-dt-dot': 'grp-' + gi, role: 'button', tabindex: '0',
          'aria-pressed': String(selectedDot === 'grp-' + gi),
          'aria-label': grp.count + ' ' + grp.label + ' out of ' + prob.total
        });
        g.appendChild(svgEl(doc, 'rect', { x: cursor, y: y0, width: Math.max(24, segW), height: barH, fill: col, stroke: '#ffffff', 'stroke-width': 2 }));
        g.appendChild(svgEl(doc, 'text', { x: cursor + segW / 2, y: y0 + 27, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#ffffff' },
          grp.count + ' ' + grp.label));
        svg.appendChild(g);
        cursor += segW;
      });
      // Individual clickable outcome dots underneath
      var dotIdx = 0;
      var dotGap = Math.min(28, Math.floor(480 / Math.max(1, prob.total)));
      var dotStart = W / 2 - ((prob.total - 1) * dotGap) / 2;
      prob.groups.forEach(function (grp, gi) {
        var col = palette[gi % palette.length];
        for (var k = 0; k < grp.count; k++) {
          var key = 'p' + dotIdx;
          var isSel = selectedDot === key;
          var cx = dotStart + dotIdx * dotGap;
          svg.appendChild(svgEl(doc, 'circle', {
            cx: cx, cy: 152, r: isSel ? 10 : 7.5, fill: col, stroke: isSel ? '#0f172a' : '#ffffff', 'stroke-width': isSel ? 2.5 : 1.5,
            'data-dt-dot': key, role: 'button', tabindex: '0', 'aria-pressed': String(isSel),
            'aria-label': 'Outcome ' + (dotIdx + 1) + ': ' + grp.label
          }));
          dotIdx += 1;
        }
      });
      svg.appendChild(svgEl(doc, 'text', { x: W / 2, y: 210, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#065f46' },
        revealAnswer ? prob.answerText : ('Favorable (' + prob.fav.label + ') / Total (' + prob.total + ') = ?')));
      return svg;
    }

    // Two-Way Frequency Table Visual
    if (prob.kind === 'twoway') {
      var headers = ['', 'Col A', 'Col B', 'Row Total'];
      var rows = [
        ['Row 1', String(prob.cells[0][0]), String(prob.cells[0][1]), String(prob.rowTotals[0])],
        ['Row 2', String(prob.cells[1][0]), String(prob.cells[1][1]), String(prob.rowTotals[1])],
        ['Col Total', String(prob.colTotals[0]), String(prob.colTotals[1]), String(prob.grandTotal)]
      ];
      var tx = 60, ty = 42, cw = 110, rh = 38;
      headers.forEach(function (h, ci) {
        svg.appendChild(svgEl(doc, 'rect', { x: tx + ci * cw, y: ty, width: cw, height: rh, fill: '#e8f3ef', stroke: '#64748b', 'stroke-width': 1.2 }));
        svg.appendChild(svgEl(doc, 'text', { x: tx + ci * cw + cw / 2, y: ty + 24, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#124e45' }, h));
      });
      rows.forEach(function (rVals, ri) {
        rVals.forEach(function (val, ci) {
          var key = 'tw-' + ri + '-' + ci;
          var isHighlight = (ri === 0 && (ci === 1 || ci === 3)) || selectedDot === key;
          var g = svgEl(doc, 'g', {
            'data-dt-dot': key, role: 'button', tabindex: '0',
            'aria-pressed': String(selectedDot === key), 'aria-label': 'Cell ' + rVals[0] + ' ' + headers[ci] + ': ' + val
          });
          g.appendChild(svgEl(doc, 'rect', {
            x: tx + ci * cw, y: ty + (ri + 1) * rh, width: cw, height: rh,
            fill: isHighlight ? '#fef08a' : (ri === 2 || ci === 3 ? '#f1f5f9' : '#ffffff'),
            stroke: '#64748b', 'stroke-width': 1.2
          }));
          g.appendChild(svgEl(doc, 'text', {
            x: tx + ci * cw + cw / 2, y: ty + (ri + 1) * rh + 24,
            'text-anchor': 'middle', 'font-size': 13, 'font-weight': (ci === 0 || ri === 2 || ci === 3) ? 800 : 700, fill: '#0f172a'
          }, val));
          svg.appendChild(g);
        });
      });
      svg.appendChild(svgEl(doc, 'text', { x: W / 2, y: 224, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#065f46' },
        revealAnswer ? prob.answerText : 'Click Row 1 cells: Conditional P(Col A | Row 1) divides by Row 1 total'));
      return svg;
    }

    // Numeric Distribution Visual (Dot Plot / Box Plot / Mean Balance Point + Outlier Stress-Test)
    var st = computeStats(prob.values, outlierOn);
    var baseSt = prob.stats;

    // Top Interactive Control Bar (4 clickable toggles inside SVG)
    addToggleBtn(doc, svg, 16, 12, 124, 'toggle-sort', sortedOn, 'Sorted ✓ (Median)', 'Sort → Median', 'Toggle sorted order and median marker');
    addToggleBtn(doc, svg, 146, 12, 132, 'toggle-mean', meanOn, 'Mean Fulcrum ✓', 'Mean Balance Pt', 'Toggle balance-point mean fulcrum');
    addToggleBtn(doc, svg, 284, 12, 120, 'toggle-iqr', iqrOn, 'IQR Box Plot ✓', 'Quartile / IQR', 'Toggle box plot and interquartile range overlay');
    addToggleBtn(doc, svg, 410, 12, 134, 'toggle-outlier', outlierOn, 'Outlier +' + st.outlierVal + ' ON', '+ Outlier Test', 'Add or remove an extreme outlier to compare Mean vs Median');

    // Sorted / Unsorted Strip Banner confronting diag_median_unsorted
    var dispVals = (sortedOn || revealAnswer) ? st.sorted : st.raw;
    svg.appendChild(svgEl(doc, 'text', { x: 20, y: 54, 'font-size': 11, 'font-weight': 800, fill: (sortedOn || revealAnswer) ? '#047857' : '#b45309' },
      (sortedOn || revealAnswer)
        ? ('Sorted order: [' + dispVals.join(', ') + ']  →  Median = ' + fmt(st.median))
        : ('Raw order: [' + dispVals.join(', ') + ']' + (prob.isUnsorted ? '  ⚠ Sort before finding Median!' : ''))));

    // Number Line Axis
    var axLeft = 44, axRight = 516, axY = 188;
    var lo = Math.floor(st.min) - 1;
    var hi = Math.ceil(st.max) + 1;
    var span = Math.max(2, hi - lo);
    function px(v) { return axLeft + ((v - lo) / span) * (axRight - axLeft); }

    svg.appendChild(svgEl(doc, 'line', { x1: axLeft, y1: axY, x2: axRight, y2: axY, stroke: '#1e293b', 'stroke-width': 2.4 }));
    var tickStep = span <= 16 ? 1 : (span <= 36 ? 2 : (span <= 80 ? 5 : 10));
    var firstTick = Math.ceil(lo / tickStep) * tickStep;
    for (var tv = firstTick; tv <= hi; tv += tickStep) {
      var txp = px(tv);
      svg.appendChild(svgEl(doc, 'line', { x1: txp, y1: axY - 5, x2: txp, y2: axY + 5, stroke: '#475569', 'stroke-width': 1.4 }));
      svg.appendChild(svgEl(doc, 'text', { x: txp, y: axY + 19, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700, fill: '#334155' }, String(tv)));
    }

    // Quartile / IQR Box-and-Whisker Overlay
    if (iqrOn || prob.kind === 'box' || revealAnswer) {
      var by = 82, bh = 28;
      var boxG = svgEl(doc, 'g', { 'data-dt-iqr-overlay': '1' });
      boxG.appendChild(svgEl(doc, 'line', { x1: px(st.min), y1: by + bh / 2, x2: px(st.q1), y2: by + bh / 2, stroke: '#1d4ed8', 'stroke-width': 2.2 }));
      boxG.appendChild(svgEl(doc, 'line', { x1: px(st.q3), y1: by + bh / 2, x2: px(st.max), y2: by + bh / 2, stroke: '#1d4ed8', 'stroke-width': 2.2 }));
      boxG.appendChild(svgEl(doc, 'line', { x1: px(st.min), y1: by + 4, x2: px(st.min), y2: by + bh - 4, stroke: '#1d4ed8', 'stroke-width': 2.2 }));
      boxG.appendChild(svgEl(doc, 'line', { x1: px(st.max), y1: by + 4, x2: px(st.max), y2: by + bh - 4, stroke: '#1d4ed8', 'stroke-width': 2.2 }));
      boxG.appendChild(svgEl(doc, 'rect', { x: px(st.q1), y: by, width: Math.max(4, px(st.q3) - px(st.q1)), height: bh, rx: 4, fill: '#dbeafe', stroke: '#1d4ed8', 'stroke-width': 2.2 }));
      boxG.appendChild(svgEl(doc, 'line', { x1: px(st.median), y1: by, x2: px(st.median), y2: by + bh, stroke: '#047857', 'stroke-width': 3.2 }));
      boxG.appendChild(svgEl(doc, 'text', { x: px(st.q1), y: by - 5, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#1e40af' }, 'Q1 ' + fmt(st.q1)));
      boxG.appendChild(svgEl(doc, 'text', { x: px(st.q3), y: by - 5, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#1e40af' }, 'Q3 ' + fmt(st.q3)));
      boxG.appendChild(svgEl(doc, 'text', { x: (px(st.q1) + px(st.q3)) / 2, y: by + 18, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#1e3a8a' }, 'IQR=' + fmt(st.iqr)));
      svg.appendChild(boxG);
    }

    // Median Vertical Marker (when sorted or revealed)
    if (sortedOn || revealAnswer) {
      var mx = px(st.median);
      svg.appendChild(svgEl(doc, 'line', { x1: mx, y1: 118, x2: mx, y2: axY, stroke: '#047857', 'stroke-width': 2.4, 'stroke-dasharray': '4 3', 'data-dt-median-line': '1' }));
      svg.appendChild(svgEl(doc, 'text', { x: mx, y: 126, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 800, fill: '#065f46' }, 'Med ' + fmt(st.median)));
    }

    // Clickable Data Dots (stacked by value)
    var counts = Object.create(null);
    st.sorted.forEach(function (val, idx) {
      var key = String(val);
      counts[key] = (counts[key] || 0) + 1;
      var cx = px(val);
      var cy = axY - 14 - (counts[key] - 1) * 18;
      var dotKey = 'd-' + idx;
      var isOutlierDot = outlierOn && idx === st.sorted.length - 1;
      var isSel = selectedDot === dotKey;
      svg.appendChild(svgEl(doc, 'circle', {
        cx: cx.toFixed(1), cy: cy.toFixed(1), r: isSel ? 9 : 7,
        fill: isOutlierDot ? '#dc2626' : (isSel ? '#f59e0b' : '#0f766e'),
        stroke: isSel ? '#0f172a' : '#ffffff', 'stroke-width': isSel ? 2.4 : 1.5,
        'data-dt-dot': dotKey, role: 'button', tabindex: '0',
        'aria-pressed': String(isSel),
        'aria-label': (isOutlierDot ? 'Outlier data point ' : 'Data point ') + val
      }));
    });

    // Balance-Point Mean Fulcrum Triangle under axis
    if (meanOn || prob.kind === 'mean' || revealAnswer) {
      var fx = px(st.mean);
      var fulcG = svgEl(doc, 'g', { 'data-dt-mean-fulcrum': '1' });
      fulcG.appendChild(svgEl(doc, 'polygon', {
        points: fx.toFixed(1) + ',' + (axY + 2) + ' ' + (fx - 10).toFixed(1) + ',' + (axY + 22) + ' ' + (fx + 10).toFixed(1) + ',' + (axY + 22),
        fill: '#d97706', stroke: '#78350f', 'stroke-width': 1.5
      }));
      fulcG.appendChild(svgEl(doc, 'text', { x: fx, y: axY + 36, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#92400e' }, '▲ Mean = ' + fmt(st.mean)));
      svg.appendChild(fulcG);
    }

    // Side-by-side Outlier Impact Readout
    if (outlierOn) {
      svg.appendChild(svgEl(doc, 'text', { x: W / 2, y: 248, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#b91c1c', 'data-dt-outlier-readout': '1' },
        'Outlier +' + st.outlierVal + ' pulled Mean: ' + fmt(baseSt.mean) + ' → ' + fmt(st.mean) + ' (Δ ' + fmt(st.mean - baseSt.mean) + ') | Median: ' + fmt(baseSt.median) + ' → ' + fmt(st.median) + ' (resistant!)'));
    } else if (selectedDot && /^d-(\d+)$/.test(selectedDot)) {
      var sIdx = Number(selectedDot.slice(2));
      var sVal = st.sorted[sIdx];
      if (sVal != null) {
        svg.appendChild(svgEl(doc, 'text', { x: W / 2, y: 248, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#0f172a' },
          'Selected point = ' + sVal + ' · Distance from Mean (' + fmt(st.mean) + ') = ' + fmt(sVal - st.mean)));
      }
    }

    return svg;
  }

  var dataFirmUp = CORE && typeof CORE.createFirmUpQueueHelpers === 'function'
    ? CORE.createFirmUpQueueHelpers({
        storeKey: STORE_KEY,
        kind: FIRMUP_KIND,
        mode: 'items',
        keyOf: function (entry) { return String((entry && entry.id) || '').slice(0, 80).toLowerCase(); },
        normalizeEntry: function (item, k, normalizeDays) {
          var rawTxt = CORE.cleanStr(item.raw || item.expr || item.word || '', 160);
          var prob = analyzeDataProblem(rawTxt);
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
          return analyzeDataProblem(rec.raw || rec.expr) || null;
        }
      })
    : null;

  function normalizeFirmUpStore(raw) {
    return dataFirmUp ? dataFirmUp.normalizeFirmUpStore(raw) : { kind: FIRMUP_KIND, moveOnDays: 2, items: {} };
  }

  function activeFirmUpEntries(store) {
    return dataFirmUp ? dataFirmUp.activeFirmUpEntries(store).filter(Boolean) : [];
  }

  function applyOutcomesToFirmUp(store, outcomes, opts) {
    return dataFirmUp ? dataFirmUp.applyOutcomesToFirmUp(store, outcomes, opts) : normalizeFirmUpStore(store);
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

  function createDataSession(problems, opts) {
    var o = opts || {};
    return mathDI.createModelSession(Array.isArray(problems) ? problems : [], o, {
      model: 'inspect',
      guided: 'explore',
      showGuided: true,
      twoStateCheck: true,
      key: function (p) { return p.id; },
      parseLearners: CORE ? CORE.parseLearnerCodes : undefined,
      startAtCheck: !!o.startAtCheck
    });
  }

  function buildDataResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : ['SmallGroup'];
    var outcomes = Array.isArray(sum.outcomes) ? sum.outcomes : [];
    var today = CORE ? CORE.todayIso() : new Date().toISOString().slice(0, 10);
    var nowIso = CORE ? CORE.localIso() : new Date().toISOString().slice(0, 19);
    var title = (o.title || 'Data, Statistics & Probability Studio').slice(0, 80);
    var packetId = 'data-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36);
    var csvCell = CORE ? CORE.csvCell : function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var header = ['format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner', 'started_local', 'finished_local', 'duration_s', 'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target', 'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'];
    var lines = [header.join(',')];
    learners.forEach(function (code, li) {
      var sid = 'data-teach-' + today.replace(/-/g, '') + '-' + (li + 1);
      outcomes.forEach(function (out, idx) {
        var entry = out && out.entry;
        if (!entry) return;
        var lr = out.byLearner && out.byLearner[code];
        var ok = lr ? (lr.firstTryGotIt !== false) : (out.firstTryGotIt !== false);
        var fin = lr ? (lr.finalGotIt !== false) : (out.finalGotIt !== false ? ok : false);
        var diags = (lr && Array.isArray(lr.diagnostics) && lr.diagnostics.length)
          ? lr.diagnostics
          : (Array.isArray(out.diagnostics) && out.diagnostics.length ? out.diagnostics : (out.diagCode ? [out.diagCode] : []));
        var supportsStr = diags.join(';');
        var tries = lr ? (lr.tries || 1) : (out.tries || (ok ? 1 : 2));
        lines.push(['alloflow-packet-result/1', sid, packetId, '1', 'data-studio', 'practice', code, nowIso, nowIso, Math.max(1, Number(sum.durationSec) || 60), idx + 1, entry.id, 'math_sec_data', title, 1, entry.expr, entry.answerText, fin ? entry.answerText : 'needs_reteach', fin ? 1 : 0, ok ? 1 : 0, tries, 0, supportsStr, ok ? '' : 'firm_up'].map(csvCell).join(','));
      });
    });
    return lines.join('\n') + '\n';
  }

  function buildDataExitCheckHtml(problems, title, opts) {
    var vp = (root && root.AlloPacketMathVisualPractice) || (typeof require === 'function' ? require('./packets_math_visual_practice.js') : null);
    if (!vp || typeof vp.buildHtml !== 'function') return '';
    var list = (Array.isArray(problems) ? problems : []).slice(0, 5);
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    return vp.buildHtml({
      title: (title || 'Data, Statistics & Probability') + ' — Exit Check',
      studioTitle: 'Data, Statistics & Probability',
      mode: 'check',
      homeLang: o.homeLang || '',
      items: list.map(function (p, i) {
        var promptTxt = p.kind === 'box' ? ('Find the IQR (Q3 − Q1) for: ' + p.values.join(', '))
          : (p.kind === 'mean' ? ('Find the Mean for: ' + p.values.join(', '))
          : (p.kind === 'dot' ? ('Find the Median (sort first!) for: ' + p.values.join(', '))
          : (p.kind === 'prob' ? ('Find P(' + p.fav.label + ') as a simplified fraction for: ' + p.expr)
          : ('Find the conditional percentage P(Col A | Row 1) for: ' + p.expr))));
        var ansTxt = p.kind === 'prob'
          ? ((p.fav.count / gcd(p.fav.count, p.total)) + '/' + (p.total / gcd(p.fav.count, p.total)))
          : fmt(p.answerVal);
        return { id: 'dt-ec-' + (i + 1), prompt: promptTxt, answer: ansTxt, hint: p.cue };
      })
    });
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('dt-setup')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var SHELL = (win && win.AlloPacketTeachStudioShell) || null;
    var bi = (win && win.AlloPacketStationBilingual) || null;
    var session = null;
    var lastSummary = null;
    var activeTitle = PRESETS[0].title;
    var pendingGroupMarks = Object.create(null);
    var sortedOn = false, meanOn = false, iqrOn = false, outlierOn = false, selectedDot = '';
    var lastProbId = '';
    var shellRecovery = null;
    var visualShield = null;
    var firmUpStore = normalizeFirmUpStore(null);
    var firmUpCtrl = null;

    var presetSel = $('dt-preset');
    PRESETS.forEach(function (pr) {
      var opt = doc.createElement('option');
      opt.value = pr.id; opt.textContent = pr.title;
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom data, statistics & probability problems (edit below)';
    presetSel.appendChild(customOpt);
    presetSel.value = PRESETS[0].id;
    $('dt-problems').value = PRESETS[0].lines;

    function updateProblemsHint() {
      var list = parseDataLines($('dt-problems').value);
      if ($('dt-problems-hint')) {
        $('dt-problems-hint').textContent = list.length
          ? (list.length + (list.length === 1 ? ' data/statistics problem ready.' : ' data/statistics problems ready.'))
          : 'Enter lines like data: 9, 4, 14, 6, 7, box: 2, 4, 5, 7, 8, mean: 3, 5, 7, 9, prob: 3 red, 5 blue, or twoway: 12, 8 ; 6, 14.';
      }
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('dt-firmup-banner');
      if (!box) return;
      box.hidden = !active.length;
      if (!active.length) return;
      if ($('dt-firmup-heading')) $('dt-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' problem)' : ' problems)');
      if ($('dt-firmup-list')) $('dt-firmup-list').textContent = active.map(function (p) { return p.expr; }).join(' · ');
    }

    presetSel.addEventListener('change', function () {
      var hit = PRESETS.find(function (pr) { return pr.id === presetSel.value; });
      if (hit) { activeTitle = hit.title; $('dt-problems').value = hit.lines; updateProblemsHint(); }
    });
    $('dt-problems').addEventListener('input', function () {
      presetSel.value = '__custom__';
      activeTitle = 'Custom Data & Statistics Problems';
      updateProblemsHint();
    });

    if (bi && typeof bi.listLanguages === 'function' && $('dt-home-lang')) {
      bi.listLanguages().forEach(function (l) {
        var opt = doc.createElement('option');
        opt.value = l.code; opt.textContent = l.name + ' (' + l.nativeName + ')';
        $('dt-home-lang').appendChild(opt);
      });
    }

    if (CORE && typeof CORE.applySharedStudioHash === 'function') {
      CORE.applySharedStudioHash(doc, win, {
        learnerInput: $('dt-learner'),
        presetSelect: presetSel,
        problemsInput: $('dt-problems'),
        problemJoin: '\n',
        langSelect: $('dt-home-lang'),
        statusEl: $('dt-setup-status'),
        setupHost: $('dt-setup'),
        doneHost: $('dt-done'),
        validateProblems: function (txt) {
          var list = parseDataLines(txt);
          return { ok: list.length > 0, count: list.length };
        },
        onApplied: function (parsed) {
          if (parsed && parsed.problemsApplied) activeTitle = 'Carried Data & Statistics Problems';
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
        rememberCheckbox: $('dt-remember-firmup'),
        bannerEl: $('dt-firmup-banner'),
        clearBtn: $('dt-clear-firmup'),
        learnerInput: $('dt-learner'),
        statusEl: $('dt-setup-status'),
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
      var host = $('dt-group-chips');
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
      doc.body.classList.remove('dt-board-mode');
      lastSummary = session ? session.summary() : null;
      if (lastSummary && Array.isArray(lastSummary.outcomes)) {
        firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes);
        if (firmUpCtrl) firmUpCtrl.setStore(firmUpStore, true);
        renderFirmUpBanner();
      }
      if ($('dt-done-secondary') && CORE && typeof CORE.buildSecondaryMathHandoffHref === 'function') {
        $('dt-done-secondary').setAttribute('href', CORE.buildSecondaryMathHandoffHref('geometry', '', lastSummary && lastSummary.learners));
      }
      $('dt-live').hidden = true;
      $('dt-done').hidden = false;
      var total = lastSummary && Array.isArray(lastSummary.outcomes) ? lastSummary.outcomes.length : 0;
      $('dt-done-lead').textContent = 'Taught ' + total + ' data/statistics problem(s) (' + activeTitle + '). Save Results CSV, OMML worksheet, or 5-item Exit Check.';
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
        sortedOn = ph === 'explore';
        meanOn = prob.kind === 'mean';
        iqrOn = prob.kind === 'box';
        outlierOn = false;
        selectedDot = '';
      }
      var tIdx = typeof session.turnIndex === 'function' ? session.turnIndex() : 0;
      var tTot = typeof session.totalTurns === 'function' ? session.totalTurns() : 0;
      if (shellRecovery) {
        shellRecovery.save({ prefix: 'dt', title: activeTitle, preset: presetSel.value, itemsText: $('dt-problems').value, index: tIdx, total: tTot, phase: ph });
      }
      if (visualShield) {
        visualShield.sync({ inCheckPhase: ph === 'check', revealed: rev, hintShown: typeof session.hintShown === 'function' ? session.hintShown() : false });
      }
      $('dt-progress').textContent = (tIdx + 1) + ' of ' + tTot;
      $('dt-tag').textContent = ph === 'inspect' ? 'I do' : (ph === 'explore' ? 'We do' : (ph === 'check' ? 'You do' : 'Fix'));
      $('dt-live-title').textContent = ph === 'inspect' ? 'Step 1 · Inspect & Sort the Distribution (I do)' : (ph === 'explore' ? 'Step 2 · Test Mean, Median, IQR & Outliers (We do)' : (ph === 'check' ? 'Step 3 · Compute & Justify Measure (You do)' : 'Correction · Sort & Check Measure'));
      $('dt-prompt').textContent = prob.cue;
      if (CORE && typeof CORE.mountStudioMath === 'function') CORE.mountStudioMath(doc, $('dt-expr'), prob.expr);
      else $('dt-expr').textContent = prob.expr;

      var vis = $('dt-visual');
      var wasDataDiscOpen = !!(vis && vis.querySelector('details.math-model-table-disclosure[open]'));
      vis.replaceChildren();
      vis.appendChild(buildDataVisualSvg(doc, prob, {
        sortedOn: sortedOn || ph === 'fix', meanOn: meanOn || ph === 'fix',
        iqrOn: iqrOn || ph === 'fix', outlierOn: outlierOn,
        revealAnswer: rev || ph === 'fix', selectedDot: selectedDot
      }));
      var dtShowAns = !!(rev || ph === 'fix');
      var dtSpec = null;
      if (prob.kind === 'prob' && Array.isArray(prob.groups)) {
        var pRows = prob.groups.map(function (grp) { return [String(grp.label), String(grp.count), String(prob.total)]; });
        pRows.push(['Target probability', prob.fav ? String(prob.fav.label) : 'Target', dtShowAns ? String(prob.answerText) : 'Hidden until Reveal']);
        dtSpec = {
          kind: 'data-probability',
          caption: 'Probability outcome counts for ' + String(prob.expr || ''),
          summary: 'Equally likely outcomes with total = ' + String(prob.total) + '.',
          headers: ['Outcome group', 'Count', 'Total'],
          rows: pRows
        };
      } else if (prob.kind === 'twoway' && Array.isArray(prob.cells)) {
        dtSpec = {
          kind: 'data-two-way-table',
          caption: 'Two-way frequency table for ' + String(prob.expr || ''),
          summary: 'Two-way table with grand total ' + String(prob.grandTotal) + '.',
          headers: ['Category', 'Col A', 'Col B', 'Row Total'],
          rows: [
            ['Row 1', String(prob.cells[0][0]), String(prob.cells[0][1]), String(prob.rowTotals[0])],
            ['Row 2', String(prob.cells[1][0]), String(prob.cells[1][1]), String(prob.rowTotals[1])],
            ['Col Total', String(prob.colTotals[0]), String(prob.colTotals[1]), String(prob.grandTotal)]
          ]
        };
      } else if (Array.isArray(prob.values)) {
        var valsShown = (sortedOn || ph === 'fix') ? prob.values.slice().sort(function (a, b) { return a - b; }) : prob.values.slice();
        var dRows = [
          ['Values (' + (sortedOn || ph === 'fix' ? 'sorted' : 'as given') + ')', valsShown.map(fmt).join(', ')],
          ['Count (n)', String(valsShown.length)]
        ];
        if (dtShowAns) {
          var stNow = computeStats(prob.values, outlierOn);
          dRows.push(['Mean', fmt(stNow.mean)], ['Median', fmt(stNow.median)], ['Q1 / Q3 / IQR', fmt(stNow.q1) + ' / ' + fmt(stNow.q3) + ' / ' + fmt(stNow.iqr)]);
        } else {
          dRows.push(['Summary measures', 'Hidden until Reveal']);
        }
        dtSpec = {
          kind: 'data-distribution',
          caption: 'Data set table for ' + String(prob.expr || ''),
          summary: 'Distribution with ' + valsShown.length + ' data values.',
          headers: ['Measure', 'Value'],
          rows: dRows
        };
      }
      var mrDt = (typeof window === 'object' && window && window.AlloPacketMathRender) || (typeof globalThis === 'object' && globalThis && globalThis.AlloPacketMathRender);
      if (dtSpec && mrDt && typeof mrDt.createVisualModelDisclosure === 'function') {
        var dtDisc = mrDt.createVisualModelDisclosure(doc, dtSpec);
        if (wasDataDiscOpen) dtDisc.open = true;
        vis.appendChild(dtDisc);
      }

      var strip = $('dt-summary-strip');
      if (strip) {
        if (prob.values) {
          var liveSt = computeStats(prob.values, outlierOn);
          strip.textContent = (ph === 'check' && !rev)
            ? ('n = ' + liveSt.n + ' values · Sort first, then calculate center and spread before pressing Reveal (R).')
            : ('n = ' + liveSt.n + ' · Mean = ' + fmt(liveSt.mean) + ' · Median = ' + fmt(liveSt.median) + ' · Q1 = ' + fmt(liveSt.q1) + ' · Q3 = ' + fmt(liveSt.q3) + ' · IQR = ' + fmt(liveSt.iqr) + (outlierOn ? ' (with Outlier +' + liveSt.outlierVal + ')' : ''));
        } else {
          strip.textContent = (ph === 'check' && !rev) ? 'Count the correct denominator before simplifying.' : prob.stepsText;
        }
      }

      $('dt-cue-box').textContent = (ph === 'check' && !rev) ? 'Sort values or verify the denominator, then press Reveal (R).' : prob.stepsText;
      $('dt-answer-box').textContent = (rev || ph === 'fix') ? prob.answerText : 'Answer hidden — press Reveal (R)';
      $('dt-answer-box').classList.toggle('dt-ans-revealed', rev || ph === 'fix');

      $('dt-correction').hidden = ph !== 'fix';
      if (ph === 'fix') {
        $('dt-fix-note').textContent = prob.stepsText;
        var diagHost = $('dt-diag-row');
        diagHost.replaceChildren();
        DIAG_CODES.forEach(function (code) {
          var card = mathDI && typeof mathDI.resolveDiagCoaching === 'function' ? mathDI.resolveDiagCoaching(code) : null;
          if (!card) return;
          var btn = doc.createElement('button');
          btn.type = 'button'; btn.className = 'btn btn-small'; btn.textContent = card.label || code;
          btn.setAttribute('data-dt-diag', code);
          btn.addEventListener('click', function () {
            if (session && typeof session.noteDiagnostic === 'function') session.noteDiagnostic(code);
            btn.setAttribute('aria-pressed', 'true');
            $('dt-fix-note').textContent = card.label + ': ' + card.concrete + ' → ' + card.representational;
          });
          diagHost.appendChild(btn);
        });
      }
      if (CORE && typeof CORE.renderStudioBilingualGlossary === 'function' && $('dt-home-lang')) {
        CORE.renderStudioBilingualGlossary(doc, $('dt-vocab-glossary'), 'secondary', $('dt-home-lang').value, bi);
      }

      var isMulti = typeof session.learners === 'function' && session.learners().length > 1;
      $('dt-next-phase').hidden = !(ph === 'inspect' || ph === 'explore');
      $('dt-reveal').hidden = !(ph === 'check' && !rev);
      $('dt-got-it').hidden = ph !== 'check';
      $('dt-got-it').textContent = isMulti ? 'All Got it (G)' : 'Got it (G)';
      $('dt-not-yet').hidden = ph !== 'check' || isMulti;
      if ($('dt-save-group-turn')) $('dt-save-group-turn').hidden = !(ph === 'check' && isMulti);
      renderGroupChips(ph === 'check' && isMulti);
      $('dt-undo').hidden = !(session.canUndo && session.canUndo());
    }

    function handleVisualInteract(target) {
      if (!session || session.done()) return;
      var actNode = target && target.closest ? target.closest('[data-dt-action]') : null;
      if (actNode) {
        var act = actNode.getAttribute('data-dt-action');
        if (act === 'toggle-sort') sortedOn = !sortedOn;
        else if (act === 'toggle-mean') meanOn = !meanOn;
        else if (act === 'toggle-iqr') iqrOn = !iqrOn;
        else if (act === 'toggle-outlier') outlierOn = !outlierOn;
        if (session.phase() === 'check' && !session.revealed() && typeof session.noteHint === 'function') session.noteHint();
        renderLive();
        return;
      }
      var dotNode = target && target.closest ? target.closest('[data-dt-dot]') : null;
      if (dotNode) {
        var key = dotNode.getAttribute('data-dt-dot') || '';
        selectedDot = selectedDot === key ? '' : key;
        if (session.phase() === 'check' && !session.revealed() && typeof session.noteHint === 'function') session.noteHint();
        renderLive();
      }
    }

    $('dt-visual').addEventListener('click', function (ev) { handleVisualInteract(ev.target); });
    $('dt-visual').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') {
        if (ev.target && ev.target.closest && (ev.target.closest('[data-dt-action]') || ev.target.closest('[data-dt-dot]'))) {
          ev.preventDefault();
          handleVisualInteract(ev.target);
        }
      }
    });

    $('dt-start').addEventListener('click', function () {
      var list = parseDataLines($('dt-problems').value);
      var useFirmUp = $('dt-include-firmup') && $('dt-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!list.length && !useFirmUp.length) { $('dt-setup-status').textContent = 'Enter at least one data, box, mean, prob, or twoway problem.'; return; }
      var lRaw = $('dt-learner') ? $('dt-learner').value : '';
      var parsedLearners = CORE ? CORE.parseLearnerCodes(lRaw) : ['SmallGroup'];
      session = createDataSession(list, { learner: lRaw, learners: parsedLearners, firmUpEntries: useFirmUp, firmUpStore: firmUpStore });
      resetGroupMarks();
      lastProbId = '';
      $('dt-setup').hidden = true;
      $('dt-done').hidden = true;
      $('dt-live').hidden = false;
      renderLive();
    });

    $('dt-next-phase').addEventListener('click', function () { if (session) { session.advancePhase(); renderLive(); } });
    $('dt-reveal').addEventListener('click', function () { if (session) { session.reveal(); renderLive(); } });
    $('dt-got-it').addEventListener('click', function () { if (session) { session.mark(true); resetGroupMarks(); renderLive(); } });
    $('dt-not-yet').addEventListener('click', function () { if (session) { session.mark(false); resetGroupMarks(); renderLive(); } });
    if ($('dt-save-group-turn')) {
      $('dt-save-group-turn').addEventListener('click', function () {
        if (session) { session.markGroup(pendingGroupMarks); resetGroupMarks(); renderLive(); }
      });
    }
    $('dt-fix-continue').addEventListener('click', function () { if (session) { session.advancePhase(); resetGroupMarks(); renderLive(); } });
    $('dt-undo').addEventListener('click', function () { if (session && session.undo && session.undo()) { resetGroupMarks(); renderLive(); } });
    $('dt-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('dt-cancel').addEventListener('click', function () {
      if (shellRecovery) shellRecovery.clear();
      doc.body.classList.remove('dt-board-mode');
      $('dt-live').hidden = true;
      $('dt-setup').hidden = false;
    });
    $('dt-teach-again').addEventListener('click', function () { $('dt-done').hidden = true; $('dt-setup').hidden = false; });
    $('dt-text-size').addEventListener('click', function () {
      var on = doc.body.classList.toggle('dt-text-lg');
      $('dt-text-size').setAttribute('aria-pressed', String(on));
    });
    $('dt-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('dt-board-mode');
      $('dt-board-toggle').setAttribute('aria-pressed', String(on));
    });
    $('dt-home-lang').addEventListener('change', function () { if (session && !session.done()) renderLive(); });

    function downloadDocx(statusEl) {
      var list = parseDataLines($('dt-problems').value);
      var docxApi = win && win.AlloPacketDocx;
      if (!list.length || !docxApi) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var fn = docxApi.buildMathWorksheetDocx || docxApi.buildGeneralHandoutDocx;
      if (typeof fn === 'function') {
        var bytes = fn({ title: activeTitle, items: list.map(function (p) { return { prompt: p.expr, answer: p.answerText, steps: [p.stepsText] }; }) }, { zip: win.AlloPacketZip, includeWorkedSteps: true });
        if (bytes && typeof docxApi.downloadDocx === 'function') { docxApi.downloadDocx(bytes, 'Packets-data-stats-' + (CORE ? CORE.todayIso() : 'sheet') + '.docx'); if (statusEl) statusEl.textContent = 'Downloaded OMML worksheet (.docx).'; }
      }
    }
    $('dt-setup-docx').addEventListener('click', function () { downloadDocx($('dt-setup-status')); });
    $('dt-done-docx').addEventListener('click', function () { downloadDocx($('dt-done-status')); });
    function downloadExitCheck(statusEl) {
      var html = buildDataExitCheckHtml(parseDataLines($('dt-problems').value), activeTitle, { homeLang: $('dt-home-lang') ? $('dt-home-lang').value : '' });
      if (html && CORE && typeof CORE.downloadBlob === 'function') { CORE.downloadBlob(doc, win, 'Packets-data-exit-check.html', html, 'text/html;charset=utf-8'); if (statusEl) statusEl.textContent = 'Downloaded sealed 5-item Exit Check (.html).'; }
    }
    $('dt-setup-exit-check').addEventListener('click', function () { downloadExitCheck($('dt-setup-status')); });
    $('dt-done-exit-check').addEventListener('click', function () { downloadExitCheck($('dt-done-status')); });
    $('dt-save-csv').addEventListener('click', function () {
      if (!lastSummary || !CORE) return;
      CORE.downloadBlob(doc, win, 'Packets-data-teach-' + CORE.todayIso() + '.csv', buildDataResultCsv(lastSummary, { title: activeTitle }), 'text/csv;charset=utf-8');
      $('dt-done-status').textContent = 'Saved Results CSV.';
    });
    if ($('dt-open-results')) {
      $('dt-open-results').addEventListener('click', function () {
        if (!lastSummary || !CORE) return;
        var csv = buildDataResultCsv(lastSummary, { title: activeTitle });
        var name = 'Packets-data-teach-' + CORE.todayIso() + '.csv';
        if (win && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
          var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
          win.AlloPacketHandoff.redirect({ name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }, 'packets-results.html', '#import-results')
            .catch(function () { CORE.downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
        } else {
          CORE.downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
        }
        $('dt-done-status').textContent = 'Opening teaching results in Add up results.';
      });
    }
    if ($('dt-done-family-note')) {
      $('dt-done-family-note').addEventListener('click', function () {
        var fn = win && win.AlloPacketFamilyNote;
        if (!fn || typeof fn.downloadFamilyNote !== 'function') return;
        var entries = (lastSummary && Array.isArray(lastSummary.taughtEntries) && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseDataLines($('dt-problems').value);
        var fname = 'Packets-data-family-note-' + (CORE ? CORE.todayIso() : 'note') + '.html';
        fn.downloadFamilyNote(doc, win, fname, {
          title: activeTitle,
          studioLabel: 'Data, Statistics & Probability Studio',
          items: entries.slice(0, 6).map(function (p) { return { primary: p.expr, secondary: p.answerText }; }),
          homeTip: 'Ask your student why sorting data least-to-greatest matters for the median, and how an extreme outlier affects the mean more than the median.',
          homeLang: $('dt-home-lang') ? $('dt-home-lang').value : 'en',
          stationBilingual: bi
        });
        $('dt-done-status').textContent = 'Downloaded ' + fname + ' (family practice note).';
      });
    }
    if ($('dt-save-firmup')) {
      $('dt-save-firmup').addEventListener('click', function () {
        if (!CORE) return;
        var fname = 'Packets-data-firmup-' + CORE.todayIso() + '.json';
        CORE.downloadBlob(doc, win, fname, JSON.stringify(normalizeFirmUpStore(firmUpStore), null, 2) + '\n', 'application/json;charset=utf-8');
        $('dt-done-status').textContent = 'Saved ' + fname + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up problem(s)).';
      });
    }

    if (CORE && typeof CORE.wireStudioShortcuts === 'function') {
      CORE.wireStudioShortcuts(doc, {
        prefix: 'dt', checkPhase: 'check', advancePhases: ['inspect', 'explore', 'fix'],
        getSession: function () { return session; }, getPendingMarks: function () { return pendingGroupMarks; }, renderLive: renderLive,
        onKey: function (k, ph, ev) {
          if (k === 'v') {
            ev.preventDefault();
            if (ph === 'check' && session && !session.revealed() && visualShield && visualShield.isHidden()) visualShield.toggle();
            else { sortedOn = !sortedOn; meanOn = !meanOn; renderLive(); }
            return true;
          }
          return false;
        }
      });
    }
    if (SHELL) {
      shellRecovery = SHELL.createSessionRecovery('alloflow-teach-recovery/dt', {
        doc: doc, hostEl: $('dt-setup'),
        restore: function (snap) {
          if (snap.preset && presetSel) presetSel.value = snap.preset;
          if (snap.itemsText && $('dt-problems')) $('dt-problems').value = snap.itemsText;
          if ($('dt-start')) $('dt-start').click();
        }
      });
      shellRecovery.mountPrompt($('dt-setup'), doc);
      SHELL.wireCopyRecapButton(doc, 'dt-copy-summary', function () {
        return lastSummary ? SHELL.buildDefaultRecapText(lastSummary, { title: activeTitle + ' — Recap', date: CORE ? CORE.todayIso() : '' }) : '';
      }, 'dt-done-status');
      visualShield = SHELL.wireAntiSpoilerVisualShield(doc, {
        prefix: 'dt', visualElId: 'dt-visual',
        isCheckPhase: function () { return !!(session && session.phase() === 'check'); },
        isRevealed: function () { return !!(session && session.revealed()); },
        onToggle: function () { if (session && !session.done()) renderLive(); }
      });
    }
  }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND, STORE_KEY: STORE_KEY, PRESETS: PRESETS, DIAG_CODES: DIAG_CODES,
    analyzeDataProblem: analyzeDataProblem, parseDataLines: parseDataLines, computeStats: computeStats,
    normalizeFirmUpStore: normalizeFirmUpStore, activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp, mergeFirmUpStores: mergeFirmUpStores,
    buildDataVisualSvg: buildDataVisualSvg, createDataSession: createDataSession,
    buildDataResultCsv: buildDataResultCsv, buildDataExitCheckHtml: buildDataExitCheckHtml, mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) {
    root.AlloPacketDataTeachStudio = api;
    if (typeof document !== 'undefined' && typeof module !== 'object') {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount(document, root); });
      else mount(document, root);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
