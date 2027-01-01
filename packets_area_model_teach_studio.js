// AlloFlow Packets: On-Screen Multiplication Area Model & Partial Products Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Explicit visual DI sequence:
//   Step 1: Decompose Factors by Place Value (I do) — expanded form & distributive setup
//   Step 2: SVG Area-Model Box & Partial Products (We do) — proportional pure-DOM SVG boxes + toggle partials (V)
//   Step 3: Add Partial Products & Explain (You do) — 5s board wait, Reveal total (R), Small-Group scoring
// Includes delayed return after 2 problems, Undo (Z), 2-day firm-up, printable area-model grid worksheet,
// 1-click Google Form Builder handoff (#form-title=&form-lines=), and standard alloflow-packet-result/1 CSV (manip_area_model).
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction) || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var FIRMUP_KIND = 'alloflow-areamodel-teach-firmup/1';
  var LOCAL_KEY = 'alloflow-areamodel-teach-firmup/1';
  var RECHECK_GAP = 2;
  var MAX_PROBLEMS = 20;
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var OKABE_ITO = {
    blue: '#0072B2',
    orange: '#E69F00',
    vermillion: '#D55E00',
    green: '#009E73',
    sky: '#56B4E9',
    purple: '#CC79A7'
  };

  function isCvdActive(doc, opts) {
    if (opts && typeof opts.cvdPalette === 'boolean') return opts.cvdPalette;
    return !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }

  function prefersReducedMotion(win) {
    try {
      return !!(win && typeof win.matchMedia === 'function' && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(win, node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion(win) ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }

  var PRESETS = [
    {
      id: 'single_by_2d',
      label: 'Grades 3–4: 1-Digit × 2-Digit Area Model',
      title: '1-Digit × 2-Digit Area Model',
      lines: [
        '4 x 23',
        '6 x 34',
        '7 x 28',
        '8 x 45',
        '9 x 36'
      ]
    },
    {
      id: 'two_by_2d',
      label: 'Grades 4–5: 2-Digit × 2-Digit Area Model',
      title: '2-Digit × 2-Digit Area Model',
      lines: [
        '14 x 12',
        '23 x 15',
        '24 x 18',
        '32 x 26',
        '45 x 24'
      ]
    },
    {
      id: 'three_digit_ext',
      label: 'Grades 4–5: 1-Digit × 3-Digit Area Model',
      title: '1-Digit × 3-Digit Area Model',
      lines: [
        '3 x 124',
        '4 x 215',
        '5 x 146',
        '6 x 238',
        '7 x 314'
      ]
    }
  ];

  function cleanStr(v, max) { return CORE.cleanStr(v, max || 220); }
  function escHtml(v) { return CORE.escHtml(v); }
  function todayIso(now) { return CORE.todayIso(now); }
  function localIso(now) { return CORE.localIso(now); }
  function safeParseJson(raw) { return CORE.safeParseJson(raw); }
  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }
  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  function decomposeNumber(n) {
    var v = Math.round(Number(n));
    if (!Number.isFinite(v) || v < 1 || v > 999) return [];
    var h = Math.floor(v / 100) * 100;
    var t = Math.floor((v % 100) / 10) * 10;
    var o = v % 10;
    var parts = [];
    if (h) parts.push(h);
    if (t) parts.push(t);
    if (o) parts.push(o);
    return parts.length ? parts : [v];
  }

  function analyzeAreaModel(aIn, bIn) {
    var a = Math.round(Number(aIn));
    var b = Math.round(Number(bIn));
    if (!Number.isFinite(a) || !Number.isFinite(b) || a < 2 || b < 2 || a > 999 || b > 999) return null;
    if (a * b > 99999) return null;

    var partsA = decomposeNumber(a);
    var partsB = decomposeNumber(b);
    // Keep at most 2 rows and 3 columns so boxes stay spacious on classroom boards
    var rows = partsA.length <= partsB.length ? partsA : partsB;
    var cols = partsA.length <= partsB.length ? partsB : partsA;
    if (rows.length > 2 || cols.length > 3) return null;
    if (rows.length === 1 && cols.length === 1) return null; // Require multi-part area model (at least one 2+ digit factor)

    var answer = a * b;
    var id = a + 'x' + b;
    var expr = a + ' × ' + b;
    var equation = expr + ' = ' + answer;
    var cells = [];
    var partials = [];
    var cellDesc = [];

    for (var r = 0; r < rows.length; r++) {
      for (var c = 0; c < cols.length; c++) {
        var prod = rows[r] * cols[c];
        var cell = {
          r: r,
          c: c,
          rv: rows[r],
          cv: cols[c],
          expr: rows[r] + ' × ' + cols[c],
          product: prod
        };
        cells.push(cell);
        partials.push(prod);
        cellDesc.push(cell.expr + ' = ' + prod);
      }
    }

    var expandedRows = rows.join(' + ');
    var expandedCols = cols.join(' + ');
    var distributive = expr + ' = ' + (rows.length > 1 ? '(' + expandedRows + ')' : expandedRows) + ' × (' + expandedCols + ')';
    var partialSumStr = partials.join(' + ');
    var tag = rows.length + '×' + cols.length + ' Area Model (' + cells.length + ' boxes)';
    var cue = 'Split into ' + cells.length + ' boxes: ' + (rows.length > 1 ? '(' + expandedRows + ')' : expandedRows) +
      ' along the left and (' + expandedCols + ') across the top. Multiply each row part by every column part, then add all ' + cells.length + ' partial products.';
    var partialsBreakdown = cellDesc.join(', ') + ' → ' + partialSumStr + ' = ' + answer;

    return {
      id: id,
      a: a,
      b: b,
      answer: answer,
      expr: expr,
      equation: equation,
      rows: rows,
      cols: cols,
      cells: cells,
      partials: partials,
      expandedRows: expandedRows,
      expandedCols: expandedCols,
      distributive: distributive,
      partialSumStr: partialSumStr,
      partialsBreakdown: partialsBreakdown,
      tag: tag,
      cue: cue
    };
  }

  function parseAreaModelLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_PROBLEMS; i++) {
      var m = lines[i].match(/^(\d{1,3})\s*[xX×*]\s*(\d{1,3})(?:\s*=.*)?$/);
      if (!m) continue;
      var prob = analyzeAreaModel(Number(m[1]), Number(m[2]));
      if (!prob || seen[prob.id]) continue;
      seen[prob.id] = true;
      out.push(prob);
    }
    return out;
  }

  function svgEl(doc, tag, attrs, text) {
    var el = doc.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) {
      el.setAttribute(k, String(attrs[k]));
    });
    if (text != null) el.textContent = String(text);
    return el;
  }

  var CELL_FILLS = ['#e0f2fe', '#fef3c7', '#dcfce7', '#fae8ff', '#ffedd5', '#e0e7ff'];
  var CVD_CELL_STYLES = [
    { id: 'am-cvd-pat-0', bg: '#E6F4FA', ink: OKABE_ITO.blue, stroke: OKABE_ITO.blue, dash: '', kind: 'diag' },
    { id: 'am-cvd-pat-1', bg: '#FFF4D6', ink: OKABE_ITO.orange, stroke: OKABE_ITO.vermillion, dash: '6 2', kind: 'dots' },
    { id: 'am-cvd-pat-2', bg: '#D6F5EB', ink: OKABE_ITO.green, stroke: OKABE_ITO.green, dash: '3 2', kind: 'horiz' },
    { id: 'am-cvd-pat-3', bg: '#F9EAF3', ink: OKABE_ITO.purple, stroke: OKABE_ITO.purple, dash: '8 2 2 2', kind: 'vert' },
    { id: 'am-cvd-pat-4', bg: '#FFF1E6', ink: OKABE_ITO.vermillion, stroke: OKABE_ITO.vermillion, dash: '5 2', kind: 'rdiag' },
    { id: 'am-cvd-pat-5', bg: '#EBF7FD', ink: OKABE_ITO.sky, stroke: OKABE_ITO.blue, dash: '2 2', kind: 'cross' }
  ];

  function weightedSizes(values, totalPx, minPx) {
    var weights = values.map(function (v) { return Math.sqrt(Math.max(1, v)); });
    var sumW = weights.reduce(function (a, b) { return a + b; }, 0) || 1;
    var raw = weights.map(function (w) { return Math.max(minPx, (w / sumW) * totalPx); });
    var sumR = raw.reduce(function (a, b) { return a + b; }, 0) || 1;
    return raw.map(function (s) { return Math.round((s / sumR) * totalPx); });
  }

  function buildAreaModelSvg(doc, prob, stage, opts) {
    var o = opts || {};
    var showPartials = stage === 'partials';
    var revealAnswer = !!o.revealAnswer;
    var cvd = isCvdActive(doc, o);
    var W = 640;
    var H = prob.rows.length > 1 ? 276 : 220;
    var gx = 84;
    var gy = 48;
    var gw = 526;
    var gh = prob.rows.length > 1 ? 168 : 112;

    var colW = weightedSizes(prob.cols, gw, 118);
    var rowH = weightedSizes(prob.rows, gh, 66);

    var svgAttrs = {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'am-visual-svg',
      role: 'img',
      'aria-label': 'Area model box diagram for ' + prob.expr + (showPartials ? ' with partial products filled' : ' showing decomposed dimensions')
    };
    if (cvd) svgAttrs['data-cvd-palette'] = 'okabe-ito';
    var svg = svgEl(doc, 'svg', svgAttrs);

    if (cvd) {
      var defs = svgEl(doc, 'defs', {});
      CVD_CELL_STYLES.forEach(function (st) {
        var patAttrs = { id: st.id, width: 10, height: 10, patternUnits: 'userSpaceOnUse' };
        if (st.kind === 'diag') patAttrs.patternTransform = 'rotate(45)';
        else if (st.kind === 'rdiag') patAttrs.patternTransform = 'rotate(-45)';
        var pat = svgEl(doc, 'pattern', patAttrs);
        pat.appendChild(svgEl(doc, 'rect', { width: 10, height: 10, fill: st.bg }));
        if (st.kind === 'dots') {
          pat.appendChild(svgEl(doc, 'circle', { cx: 3, cy: 3, r: 1.4, fill: st.ink, opacity: 0.45 }));
          pat.appendChild(svgEl(doc, 'circle', { cx: 8, cy: 8, r: 1.4, fill: st.ink, opacity: 0.45 }));
        } else if (st.kind === 'horiz') {
          pat.appendChild(svgEl(doc, 'line', { x1: 0, y1: 5, x2: 10, y2: 5, stroke: st.ink, 'stroke-width': 1.4, opacity: 0.35 }));
        } else if (st.kind === 'vert') {
          pat.appendChild(svgEl(doc, 'line', { x1: 5, y1: 0, x2: 5, y2: 10, stroke: st.ink, 'stroke-width': 1.4, opacity: 0.35 }));
        } else if (st.kind === 'cross') {
          pat.appendChild(svgEl(doc, 'line', { x1: 0, y1: 5, x2: 10, y2: 5, stroke: st.ink, 'stroke-width': 1.2, opacity: 0.35 }));
          pat.appendChild(svgEl(doc, 'line', { x1: 5, y1: 0, x2: 5, y2: 10, stroke: st.ink, 'stroke-width': 1.2, opacity: 0.35 }));
        } else {
          pat.appendChild(svgEl(doc, 'line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: st.ink, 'stroke-width': 1.6, opacity: 0.3 }));
        }
        defs.appendChild(pat);
      });
      svg.appendChild(defs);
    }

    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#ffffff', stroke: cvd ? OKABE_ITO.blue : '#cbd5e1', 'stroke-width': cvd ? 2 : 1.5 }));

    // Column dimension headers along top
    var cx = gx;
    for (var c = 0; c < prob.cols.length; c++) {
      var cw = colW[c];
      svg.appendChild(svgEl(doc, 'text', {
        x: cx + cw / 2, y: gy - 14, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: cvd ? OKABE_ITO.blue : '#124e45'
      }, String(prob.cols[c])));
      if (c > 0) {
        svg.appendChild(svgEl(doc, 'text', {
          x: cx, y: gy - 14, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: '#64748b'
        }, '+'));
      }
      cx += cw;
    }

    // Row dimension headers along left
    var ry = gy;
    for (var r = 0; r < prob.rows.length; r++) {
      var rh = rowH[r];
      svg.appendChild(svgEl(doc, 'text', {
        x: gx - 16, y: ry + rh / 2 + 6, 'text-anchor': 'end', 'font-size': 18, 'font-weight': 800, fill: cvd ? OKABE_ITO.vermillion : '#1d4ed8'
      }, String(prob.rows[r])));
      if (r > 0) {
        svg.appendChild(svgEl(doc, 'text', {
          x: gx - 24, y: ry + 5, 'text-anchor': 'end', 'font-size': 15, 'font-weight': 700, fill: '#64748b'
        }, '+'));
      }
      ry += rh;
    }

    // Area cells
    var cellIdx = 0;
    var yPos = gy;
    for (var rr = 0; rr < prob.rows.length; rr++) {
      var xPos = gx;
      for (var cc = 0; cc < prob.cols.length; cc++) {
        var cell = prob.cells[cellIdx];
        var bw = colW[cc];
        var bh = rowH[rr];
        var cvdSt = CVD_CELL_STYLES[cellIdx % CVD_CELL_STYLES.length];
        var rectAttrs = {
          x: xPos, y: yPos, width: bw, height: bh,
          fill: cvd ? ('url(#' + cvdSt.id + ')') : CELL_FILLS[cellIdx % CELL_FILLS.length],
          stroke: cvd ? cvdSt.stroke : '#124e45',
          'stroke-width': cvd ? 2.4 : 2
        };
        if (cvd && cvdSt.dash) rectAttrs['stroke-dasharray'] = cvdSt.dash;
        svg.appendChild(svgEl(doc, 'rect', rectAttrs));
        svg.appendChild(svgEl(doc, 'text', {
          x: xPos + bw / 2, y: yPos + bh / 2 - (showPartials ? 8 : -4),
          'text-anchor': 'middle', 'font-size': bw < 145 ? 14 : 16, 'font-weight': 700, fill: cvd ? '#0f172a' : '#334155'
        }, showPartials ? cell.expr : (cell.expr + ' = ?')));
        if (showPartials) {
          svg.appendChild(svgEl(doc, 'text', {
            x: xPos + bw / 2, y: yPos + bh / 2 + 19,
            'text-anchor': 'middle', 'font-size': 21, 'font-weight': 800, fill: cvd ? '#003B5C' : '#065f46'
          }, String(cell.product)));
        }
        xPos += bw;
        cellIdx += 1;
      }
      yPos += rowH[rr];
    }

    // Bottom status bar inside SVG
    var bannerText = '';
    if (!showPartials) {
      bannerText = 'Area model: ' + prob.distributive + '  |  Press "Show partial products (V)" to fill boxes';
    } else if (revealAnswer) {
      bannerText = 'Sum of partial products: ' + prob.partialSumStr + ' = ' + prob.answer;
    } else {
      bannerText = 'Partial products: ' + prob.partialSumStr + ' = ?  (Add all boxes to find total!)';
    }

    var bFill = cvd
      ? (revealAnswer ? '#D6F5EB' : (showPartials ? '#E6F4FA' : '#FFF4D6'))
      : (revealAnswer ? '#d1fae5' : (showPartials ? '#e0f2fe' : '#fef3c7'));
    var bStroke = cvd
      ? (revealAnswer ? OKABE_ITO.green : (showPartials ? OKABE_ITO.blue : OKABE_ITO.orange))
      : (revealAnswer ? '#047857' : (showPartials ? '#0284c7' : '#d97706'));
    var bText = cvd
      ? (revealAnswer ? '#004D38' : (showPartials ? '#003B5C' : '#5C3800'))
      : (revealAnswer ? '#065f46' : (showPartials ? '#0c4a6e' : '#78350f'));
    var bannerAttrs = {
      x: 16, y: H - 40, width: W - 32, height: 28, rx: 7,
      fill: bFill, stroke: bStroke, 'stroke-width': cvd ? 1.8 : 1.2
    };
    if (cvd && !revealAnswer) bannerAttrs['stroke-dasharray'] = '5 2';
    svg.appendChild(svgEl(doc, 'rect', bannerAttrs));
    svg.appendChild(svgEl(doc, 'text', {
      x: W / 2, y: H - 22, 'text-anchor': 'middle', 'font-size': 12.2, 'font-weight': 700,
      fill: bText
    }, bannerText));

    return svg;
  }

  function buildAreaModelFormLines(problems) {
    var list = Array.isArray(problems) ? problems : [];
    var lines = list.map(function (p) {
      var ans = p.answer;
      var cands = [];
      // Authentic partial-product misconception: multiplying only tens*tens + ones*ones (skipping cross boxes!)
      if (p.rows.length === 2 && p.cols.length === 2) {
        cands.push(p.rows[0] * p.cols[0] + p.rows[1] * p.cols[1]);
      }
      // Dropped trailing zero on leading tens partial product (e.g., 4 x 20 treated as 8 instead of 80)
      if (p.partials.length >= 2) {
        var first = p.partials[0];
        if (first >= 20 && first % 10 === 0) cands.push(ans - first + Math.round(first / 10));
      }
      cands.push(ans + 10, ans - 10, ans + p.a, ans - p.a, ans + 1);
      var distractors = [];
      for (var i = 0; i < cands.length && distractors.length < 3; i++) {
        var v = cands[i];
        if (Number.isFinite(v) && v > 0 && v !== ans && distractors.indexOf(v) < 0) {
          distractors.push(v);
        }
      }
      var step = 2;
      while (distractors.length < 3) {
        if (distractors.indexOf(ans + step) < 0) distractors.push(ans + step);
        step += 1;
      }
      return 'Use an area model and partial products to solve ' + p.a + ' x ' + p.b + '. | *' + ans + ' | ' + distractors.join(' | ');
    });
    return mathDI ? mathDI.balanceAnswers(lines) : lines.join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, 'Area Model Quick Check'); }
  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, 'Area Model Exit Ticket'); }

  function normalizeFirmUpStore(raw) {
    var base = { kind: FIRMUP_KIND, version: 1, moveOnDays: 2, items: {} };
    if (!raw || typeof raw !== 'object') return base;
    base.moveOnDays = Math.max(1, Math.min(3, Math.round(Number(raw.moveOnDays) || 2)));
    var src = raw.items && typeof raw.items === 'object' ? raw.items : {};
    Object.keys(src).forEach(function (k) {
      var r = src[k];
      if (!r || typeof r !== 'object') return;
      var prob = analyzeAreaModel(r.a, r.b);
      if (!prob) return;
      var days = Array.isArray(r.cleanDays) ? r.cleanDays.map(function (d) { return cleanStr(d, 20); }).filter(Boolean) : [];
      base.items[prob.id] = {
        a: prob.a,
        b: prob.b,
        equation: prob.expr,
        cleanDays: days.slice(-5),
          lastMiss: /^\d{4}-\d{2}-\d{2}$/.test(r.lastMiss) ? r.lastMiss : '',
        active: r.active !== false
      };
    });
    return base;
  }

  function activeFirmUpEntries(store) {
    var norm = normalizeFirmUpStore(store);
    var out = [];
    Object.keys(norm.items).forEach(function (k) {
      var r = norm.items[k];
      if (!r.active) return;
      var p = analyzeAreaModel(r.a, r.b);
      if (p) out.push(p);
    });
    return out;
  }

  function mergeFirmUpStores(currentStore, incomingStore) {
    var base = normalizeFirmUpStore(currentStore);
    var inc = normalizeFirmUpStore(incomingStore);
    if (incomingStore && typeof incomingStore === 'object' && incomingStore.moveOnDays) base.moveOnDays = inc.moveOnDays;
    Object.keys(inc.items).forEach(function (k) {
      var inItem = inc.items[k];
      if (!base.items[k]) {
        base.items[k] = inItem;
      } else {
        var mergedDays = Array.from(new Set((base.items[k].cleanDays || []).concat(inItem.cleanDays || []))).sort().slice(-5);
        base.items[k] = Object.assign({}, base.items[k], {
          cleanDays: mergedDays,
          lastMiss: base.items[k].lastMiss || inItem.lastMiss,
          active: mergedDays.length >= base.moveOnDays ? false : (base.items[k].active || inItem.active)
        });
      }
    });
    return base;
  }

  function exportFirmUpStoreJson(store) {
    return JSON.stringify(normalizeFirmUpStore(store), null, 2) + '\n';
  }

  function applyOutcomesToFirmUp(store, outcomes, opts) {
    var o = opts || {};
    var day = o.day || todayIso();
    var next = normalizeFirmUpStore(store);
    if (o.moveOnDays) next.moveOnDays = Math.max(1, Math.min(3, Math.round(Number(o.moveOnDays) || 2)));
    (Array.isArray(outcomes) ? outcomes : []).forEach(function (item) {
      if (!item || !item.entry) return;
      var p = item.entry;
      var existing = next.items[p.id];
      if (!item.firstTryCorrect) {
        next.items[p.id] = { a: p.a, b: p.b, equation: p.expr, cleanDays: [], lastMiss: day, active: true };
      } else if (existing && existing.active) {
        if (existing.cleanDays.indexOf(day) < 0) existing.cleanDays.push(day);
        if (existing.cleanDays.length >= next.moveOnDays) existing.active = false;
      }
    });
    return next;
  }

  function createAreaModelSession(problems, opts) {
    return mathDI.createModelSession(problems, opts, {
      model: 'decompose', guided: 'box', control: 'partials',
      parseLearners: parseLearnerCodes, gap: RECHECK_GAP
    });
  }

  function csvCell(v) { return CORE.csvCell(v); }

  function buildAreaModelResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learners);
    var outcomes = Array.isArray(sum.outcomes) ? sum.outcomes : [];
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var duration = Math.max(1, Number(sum.durationSec) || 60);
    var title = cleanStr(o.title || 'Area Model & Partial Products', 80);
    var baseSessId = 'areamodel-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'areamodel-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target',
      'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'
    ];
    var lines = [header.join(',')];

    learners.forEach(function (code, li) {
      var sid = learners.length > 1 ? (baseSessId + '-s' + (li + 1)) : baseSessId;
      outcomes.forEach(function (item, idx) {
        var p = item.entry;
        var stGot = item.studentMarks && Object.prototype.hasOwnProperty.call(item.studentMarks, code)
          ? !!item.studentMarks[code]
          : !!item.firstTryCorrect;
        var response = item.byLearner && item.byLearner[code];
        var finalRight = response ? response.finalGotIt : stGot || item.recheckCorrect === true;
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'area-model-studio', 'practice', code,
          started, finished, duration,
          idx + 1, 'manip_area_model-' + String(idx + 1).padStart(2, '0'), 'manip_area_model', 'Area Model & Partial Products Studio', '1',
          p.expr, p.tag,
          String(p.answer),
          finalRight ? '1' : '0',
          stGot ? '1' : '0',
          String(item.tries || 1),
          String(response ? response.timeMs : 0),
          'area_model_studio' + (response ? ';' + mathDI.supports(response) : ''),
          stGot ? '' : 'firm_up'
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildAreaModelWorksheetHtml(problems, opts) {
    var o = opts || {};
    var list = Array.isArray(problems) ? problems : [];
    var title = cleanStr(o.title || 'Multiplication Area Model & Partial Products Worksheet', 100);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var useCvd = !!o.cvdPalette;

    var cards = list.map(function (p, i) {
      var headCols = '<th scope="col">&times;</th>' + p.cols.map(function (cv) { return '<th scope="col">' + escHtml(cv) + '</th>'; }).join('');
      var bodyRows = p.rows.map(function (rv) {
        return '<tr><th scope="row">' + escHtml(rv) + '</th>' + p.cols.map(function () { return '<td class="box"></td>'; }).join('') + '</tr>';
      }).join('');
      return '<div class="card">' +
        '<p class="prob"><strong>' + (i + 1) + '.</strong> &nbsp; <span class="eq">' + escHtml(p.expr) + ' = ______</span> &nbsp; <span class="exp">(' + escHtml(p.distributive) + ')</span></p>' +
        '<table aria-label="Partial products area model grid"><thead><tr>' + headCols + '</tr></thead><tbody>' + bodyRows + '</tbody></table>' +
        '<p class="q">Add partial products: ___________________________________________ = ________</p>' +
        '</div>';
    }).join('\n');

    var keys = list.map(function (p, i) {
      return '<li><strong>' + (i + 1) + '. ' + escHtml(p.equation) + '</strong> — ' + escHtml(p.partialsBreakdown) + '</li>';
    }).join('\n');

    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] .card{border:2px solid #0072B2}' +
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] .box{border:2px dashed #D55E00;background:#FFFDF7}' +
        ':root[data-cvd-palette="okabe-ito"] .key{border-top:2px dashed #009E73}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.35rem;margin:0 0 4px}.meta{font-size:.9rem;color:#333;margin:0 0 14px}' +
      '.card{border:1.5px solid #333;border-radius:10px;padding:12px 14px;margin-bottom:14px;page-break-inside:avoid}' +
      '.prob{margin:0 0 8px}.eq{font-size:1.25rem;font-weight:800}.exp{font-size:.88rem;color:#333}' +
      'table{width:100%;border-collapse:collapse;margin-bottom:8px}th,td{border:1.5px solid #333;padding:6px;text-align:center}' +
      'th{background:#eef3f1;font-size:.95rem;width:4.5rem}.box{height:58px}.q{margin:0;font-size:.92rem}' +
      '.key{margin-top:24px;border-top:2px dashed #333;padding-top:12px;page-break-before:always}ol{padding-left:1.3rem}' +
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,table,th,td,article,section,div{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}th,td,article,section,div{border-color:#000;background:#fff;color:#000}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name(s):</strong> ' + escHtml(learners) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Multiply every row part by every column part, then add all boxes.</p>\n' +
      cards + '\n' +
      '<div class="key"><h2>Teacher Key &amp; Partial Products</h2><ol>\n' + keys + '\n</ol></div>\n' +
      '<p class="meta">AlloFlow Packets · Printable Area-Model Worksheet · Zero scripts · Zero AI.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }
  function copyTextOffline(doc, win, text, onOk, onFail) { return CORE.copyTextOffline(doc, win, text, onOk, onFail); }

  function copyOrDownloadFormLines(doc, win, linesText, count, statusEl) {
    if (!linesText) {
      if (statusEl) statusEl.textContent = 'Enter at least one multiplication problem first.';
      return;
    }
    var doneMsg = 'Copied ' + count + ' auto-graded Google Form questions — paste into Google Drive & Forms Delivery (packets-drive.html) to build a quiz.';
    copyTextOffline(doc, win, linesText, function () {
      if (statusEl) statusEl.textContent = doneMsg;
    }, function () {
      downloadBlob(doc, win, 'Packets-area-model-form-quiz-' + todayIso() + '.txt', linesText + '\n', 'text/plain;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded Google Form quiz lines (.txt) — paste into packets-drive.html.';
    });
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('am-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var initialPreset = CORE && CORE.initialStudioPreset
      ? CORE.initialStudioPreset(PRESETS, win.location && win.location.hash) : PRESETS[0];
    var presetSel = $('am-preset');
    var langSel = $('am-home-lang');
    var firmUpStore = normalizeFirmUpStore(null);
    var session = null;
    var lastSummary = null;
    var activeTitle = PRESETS[0].title;
    var waitTimer = null;
    var pendingGroupMarks = {};
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('am-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'am-sr-status';
        node.className = 'sr-only';
        node.setAttribute('role', 'status');
        node.setAttribute('aria-live', 'polite');
        node.setAttribute('aria-atomic', 'true');
        doc.body.appendChild(node);
      }
      return node;
    }

    function announce(msg) {
      var text = msg == null ? '' : String(msg);
      var sr = ensureSrStatus();
      if (sr) sr.textContent = text;
    }

    function applyCvdPalette(on) {
      cvdPalette = !!on;
      if (doc && doc.documentElement) {
        if (cvdPalette) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = $('am-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('am-cvd-toggle')) return $('am-cvd-toggle');
      var host = ($('am-board-toggle') && $('am-board-toggle').parentNode) || $('am-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'am-cvd-toggle';
      btn.setAttribute('data-cvd-toggle', '1');
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      btn.addEventListener('click', function () {
        applyCvdPalette(!cvdPalette);
        if (session && !session.done()) renderLive();
        announce(cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
      });
      host.appendChild(btn);
      applyCvdPalette(cvdPalette);
      return btn;
    }

    ensureSrStatus();
    mountCvdToggle();

    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom area-model problems (edit below)';
    presetSel.appendChild(customOpt);

    if (win.AlloPacketStationBilingual && Array.isArray(win.AlloPacketStationBilingual.ALL_LANGUAGES)) {
      win.AlloPacketStationBilingual.ALL_LANGUAGES.forEach(function (code) {
        if (code === 'en') return;
        var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
          ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
        var opt = doc.createElement('option');
        opt.value = code;
        opt.textContent = pack && pack.nativeName ? (pack.nativeName + ' (' + (pack.name || code) + ')') : code;
        langSel.appendChild(opt);
      });
    }

    try {
      var hash = String((win.location && win.location.hash) || '');
      var m = hash.match(/(?:^|[#&])learners=([^&]+)/i);
      if (m && m[1]) {
        var decoded = decodeURIComponent(m[1]).replace(/[+]/g, ' ');
        var codes = parseLearnerCodes(decoded);
        if (codes.length && !(codes.length === 1 && codes[0] === 'SmallGroup')) {
          $('am-learner').value = codes.join(', ');
        }
        if (win.history && typeof win.history.replaceState === 'function') {
          win.history.replaceState(null, '', win.location.pathname + win.location.search);
        }
      }
    } catch (_) {}

    function loadLocalFirmUp() {
      try {
        var raw = win.localStorage && win.localStorage.getItem(LOCAL_KEY);
        if (raw) {
          firmUpStore = normalizeFirmUpStore(safeParseJson(raw));
          if ($('am-remember-firmup')) $('am-remember-firmup').checked = true;
        }
      } catch (_) {}
      renderFirmUpBanner();
    }

    function persistFirmUpIfOptedIn() {
      if (!$('am-remember-firmup') || !$('am-remember-firmup').checked) return;
      try {
        if (win.localStorage) win.localStorage.setItem(LOCAL_KEY, JSON.stringify(firmUpStore));
      } catch (_) {}
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('am-firmup-banner');
      if (!box) return;
      if (!active.length) { box.hidden = true; return; }
      box.hidden = false;
      $('am-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' problem)' : ' problems)');
      $('am-firmup-list').textContent = active.map(function (p) { return p.expr; }).join(' · ');
      if ($('am-move-days')) $('am-move-days').value = String(firmUpStore.moveOnDays || 2);
    }

    function updateProblemsHint() {
      var list = parseAreaModelLines($('am-problems').value);
      $('am-problems-hint').textContent = list.length
        ? (list.length + (list.length === 1 ? ' area-model problem ready.' : ' area-model problems ready.'))
        : 'Enter at least one problem like 4 x 23, 24 x 18, or 6 x 238.';
    }

    function applyPreset(id) {
      var found = PRESETS.find(function (p) { return p.id === id; });
      if (!found) return;
      activeTitle = found.title;
      $('am-problems').value = found.lines.join('\n');
      updateProblemsHint();
    }

    presetSel.addEventListener('change', function () {
      if (presetSel.value !== '__custom__') {
        applyPreset(presetSel.value);
        announce('Loaded preset: ' + activeTitle + '.');
      }
    });
    $('am-problems').addEventListener('input', function () {
      presetSel.value = '__custom__';
      updateProblemsHint();
    });
    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && typeof diBuilder.buildAreaModelProblems === 'function' && $('am-custom-builder') && $('am-gen-build') && $('am-gen-next')) {
      var amGenSeed = 20261218;
      var runAmGen = function (nextVar) {
        if (nextVar) amGenSeed += 1;
        var res = diBuilder.buildAreaModelProblems({
          mode: $('am-gen-mode') ? $('am-gen-mode').value : 'contrast-pairs',
          count: $('am-gen-count') ? $('am-gen-count').value : 6,
          seed: amGenSeed
        });
        if (!res || !Array.isArray(res.lines) || !res.lines.length) {
          if ($('am-gen-status')) $('am-gen-status').textContent = 'Could not build area-model problems with those settings.';
          return;
        }
        activeTitle = 'Custom Area-Model Set';
        $('am-problems').value = res.lines.join('\n');
        $('am-problems').dispatchEvent(new win.Event('input', { bubbles: true }));
        if ($('am-gen-status')) $('am-gen-status').textContent = 'Built: ' + res.summary;
        announce('Built custom area-model problems: ' + res.summary);
      };
      $('am-gen-build').addEventListener('click', function () { amGenSeed = 20261218; runAmGen(false); });
      $('am-gen-next').addEventListener('click', function () { runAmGen(true); });
    }
    if ($('am-move-days')) {
      $('am-move-days').addEventListener('change', function () {
        firmUpStore.moveOnDays = Math.max(1, Math.min(3, Number($('am-move-days').value) || 2));
        persistFirmUpIfOptedIn();
      });
    }

    $('am-load-firmup').addEventListener('click', function () { $('am-firmup-file').click(); });
    $('am-firmup-file').addEventListener('change', function () {
      var f = $('am-firmup-file').files && $('am-firmup-file').files[0];
      $('am-firmup-file').value = '';
      if (!f) return;
      var sh = typeof window !== 'undefined' ? window.AlloPacketStudioHelpers : null;
      var withinLimit = (sh && typeof sh.isFileWithinLimit === 'function')
        ? sh.isFileWithinLimit(f, 2 * 1024 * 1024)
        : (typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
      if (!withinLimit) { $('am-setup-status').textContent = 'That firm-up file is too large (max 2 MB).'; return; }
      f.text().then(function (txt) {
        var parsed = safeParseJson(txt);
        if (!parsed || parsed.kind !== FIRMUP_KIND) {
          $('am-setup-status').textContent = 'That file is not an Area Model Studio firm-up (.json) file.';
          return;
        }
        firmUpStore = mergeFirmUpStores(firmUpStore, parsed);
        renderFirmUpBanner();
        $('am-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' waiting firm-up problem(s)).';
      }, function () { $('am-setup-status').textContent = 'Could not read that firm-up file.'; });
    });

    presetSel.value = initialPreset.id;
    applyPreset(initialPreset.id);
    loadLocalFirmUp();

    function stopWaitTimer() {
      if (waitTimer) { clearInterval(waitTimer); waitTimer = null; }
      $('am-wait-wrap').hidden = true;
      $('am-wait-bar').value = 0;
    }
    if (win && typeof win.addEventListener === 'function') win.addEventListener('pagehide', stopWaitTimer);

    function startWaitTimer() {
      stopWaitTimer();
      var waitMs = (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.getStudioWaitMs === 'function')
        ? win.AlloPacketFamilyNote.getStudioWaitMs(doc, 5000) : 5000;
      if (waitMs <= 0) { $('am-wait-wrap').hidden = true; return; }
      var start = Date.now();
      $('am-wait-wrap').hidden = false;
      $('am-wait-bar').max = waitMs;
      $('am-wait-bar').value = 0;
      waitTimer = setInterval(function () {
        var elapsed = Math.min(waitMs, Date.now() - start);
        $('am-wait-bar').value = elapsed;
        if (elapsed >= waitMs) { clearInterval(waitTimer); waitTimer = null; }
      }, 100);
    }

    function resetGroupMarks() {
      pendingGroupMarks = {};
      if (!session) return;
      session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
    }

    function renderGroupChips(visible) {
      var grid = $('am-group-marks');
      grid.replaceChildren();
      if (!visible || !session || session.learners().length <= 1) {
        grid.hidden = true;
        return;
      }
      grid.hidden = false;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'am-student-chip';
        mathDI.groupButton(btn, code, pendingGroupMarks, session);
        grid.appendChild(btn);
      });
    }

    function renderBilingualBar(ph) {
      var bar = $('am-bilingual-bar');
      var code = langSel.value;
      if (!code || !win.AlloPacketStationBilingual) { bar.hidden = true; return; }
      var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
        ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
      if (!pack) { bar.hidden = true; return; }
      bar.hidden = false;
      bar.setAttribute('dir', (pack.dir === 'rtl' || !!pack.rtl) ? 'rtl' : 'ltr');
      var s = pack.strings || {};
      var line = ph === 'decompose'
        ? (s.intro || s.directions_heading || pack.startLine || 'Break each number into place-value parts.')
        : (ph === 'box' ? (s.show_worked_example || s.show_how || s.intro || 'Multiply each box together.')
          : (ph === 'fix' ? (s.try_again || s.missed || s.intro || 'Try again together.')
            : (s.intro_check || s.check || s.intro || 'Add all partial products and show your total.')));
      bar.textContent = (pack.nativeName ? pack.nativeName + ': ' : '') + line;
    }

    function renderLive() {
      if (!session) return;
      if (session.done()) { finishSession(); return; }
      var item = session.current();
      var prob = item.entry;
      var ph = session.phase();
      var rev = session.revealed();
      var independent = ph === 'check' && !rev && !session.hintShown();
      var showP = session.partialsShown();
      var isMulti = session.learners().length > 1;

      $('am-progress').textContent = (session.turnIndex() + 1) + ' of ' + session.totalTurns();
      $('am-tag').textContent = independent && !item.isRecheck && !item.isFirmUp ? 'Your turn' : item.isRecheck ? 'Delayed return' : (item.isFirmUp ? '1-min firm-up' : prob.tag);
      $('am-expr-text').textContent = prob.expr;

      var ansBox = $('am-ans-box');
      ansBox.textContent = rev ? String(prob.answer) : '?';
      ansBox.classList.toggle('am-ans-revealed', rev);

      $('am-dist-box').hidden = independent;
      $('am-dist-box').textContent = independent ? '' : 'Decomposed factors:  ' + prob.distributive;
      $('am-cue-box').hidden = independent;
      $('am-cue-box').textContent = independent ? '' : rev ? prob.partialsBreakdown : prob.cue;

      var visWrap = $('am-visual');
      var wasDisclosureOpen = !!(visWrap && visWrap.querySelector('details.math-model-table-disclosure[open]'));
      visWrap.replaceChildren();
      if (ph === 'box' || (ph === 'check' && !independent) || ph === 'fix') {
        visWrap.hidden = false;
        visWrap.appendChild(buildAreaModelSvg(doc, prob, showP ? 'partials' : 'outline', { revealAnswer: rev }));
        var amDisc = buildAreaModelTableDisclosure(doc, prob, showP, rev);
        if (amDisc) {
          if (wasDisclosureOpen) amDisc.open = true;
          visWrap.appendChild(amDisc);
        }
      } else {
        visWrap.hidden = true;
      }

      renderBilingualBar(ph);
      $('am-correction').hidden = ph !== 'fix';
      if ($('am-undo')) $('am-undo').hidden = !session.canUndo();

      var pBtn = $('am-toggle-partials');
      pBtn.hidden = !(ph === 'box' || ph === 'check');
      pBtn.textContent = showP ? 'Hide partial products (V)' : 'Show partial products (V)';

      if (ph === 'decompose') {
        stopWaitTimer(); renderGroupChips(false);
        $('am-step-label').textContent = 'Step 1 · Decompose Factors by Place Value (I do)';
        $('am-prompt').textContent = 'Ask students how each factor breaks into tens/hundreds and ones, and how many boxes the area model will need.';
        $('am-next-phase').hidden = false; $('am-next-phase').textContent = 'Show SVG area-model box (Space)';
        $('am-reveal').hidden = true; $('am-got-it').hidden = true; $('am-not-yet').hidden = true;
        $('am-save-group-turn').hidden = true;
      } else if (ph === 'box') {
        stopWaitTimer(); renderGroupChips(false);
        $('am-step-label').textContent = 'Step 2 · SVG Area-Model Box & Partial Products (We do)';
        $('am-prompt').textContent = showP
          ? 'Check every box’s partial product together before summing.'
          : 'Compute each box’s product aloud, then press "Show partial products (V)".';
        $('am-next-phase').hidden = false; $('am-next-phase').textContent = 'Add partials on boards (Space)';
        $('am-reveal').hidden = true; $('am-got-it').hidden = true; $('am-not-yet').hidden = true;
        $('am-save-group-turn').hidden = true;
      } else if (ph === 'check') {
        $('am-step-label').textContent = item.isRecheck ? 'Delayed return · Sum Partials & Explain (You do)' : 'Step 3 · Add Partial Products & Explain (You do)';
        $('am-prompt').textContent = rev ? 'Total product revealed. Mark Got it or Not yet.' : 'Students add all partial products on boards and check trailing zeros.';
        $('am-next-phase').hidden = true;
        $('am-reveal').hidden = rev;
        if (isMulti) {
          renderGroupChips(true);
          $('am-got-it').hidden = false; $('am-got-it').textContent = 'All Got it (G)';
          $('am-not-yet').hidden = true;
          $('am-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('am-got-it').hidden = false; $('am-got-it').textContent = 'Got it (G)';
          $('am-not-yet').hidden = false;
          $('am-save-group-turn').hidden = true;
        }
        if (!rev) startWaitTimer(); else stopWaitTimer();
      } else if (ph === 'fix') {
        stopWaitTimer(); renderGroupChips(false);
        $('am-step-label').textContent = 'Correction · Fix a partial-product error right away';
        $('am-prompt').textContent = 'Point to every box in the area model and verify each partial product before adding.';
        $('am-fix-partials').textContent = prob.partialsBreakdown;
        $('am-fix-equation').textContent = prob.equation;
        $('am-next-phase').hidden = true; $('am-reveal').hidden = true;
        $('am-got-it').hidden = true; $('am-not-yet').hidden = true;
        $('am-save-group-turn').hidden = true;
      }
      if (mathDI) mathDI.renderSupport(doc, 'am', session, renderLive, resetGroupMarks);
    }

    function finishSession() {
      stopWaitTimer();
      doc.body.classList.remove('am-board-mode');
      if ($('am-board-toggle')) $('am-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      if (mathDI) mathDI.renderEvidence(doc, 'am', lastSummary);
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('am-live').hidden = true;
      $('am-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('am-done'), { block: 'start' });
      var total = lastSummary.outcomes.length;
      $('am-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' area-model problem' : ' area-model problems') + ' (' + activeTitle + '). Save the CSV for Add up results, print the grid worksheet, or launch Google Form Builder.';
      announce('Area-model lesson complete. Taught ' + total + (total === 1 ? ' problem.' : ' problems.'));
      var stats = $('am-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Corrected on return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'am-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if (lastSummary.needFirmUp.length) {
        $('am-still-box').hidden = false;
        $('am-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return o.entry.expr; }).join(' · ');
      } else {
        $('am-still-box').hidden = true;
      }
      if ($('am-done-lesson-block')) {
        $('am-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('am-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('am-group-breakdown'), lastSummary, {
          studioPage: 'packets-area-model-teach.html',
          labelOf: function (e) { return e ? (e.expr || e.raw || '') : ''; },
          offlineQuizHrefOf: function (entries, code) { return buildOfflineQuizHandoffHref(code + ' — Area-Model Exit Ticket', buildAreaModelFormLines(entries)); }
        });
      }
      $('am-done-status').textContent = '';
    }

    $('am-start').addEventListener('click', function () {
      var list = parseAreaModelLines($('am-problems').value);
      var useFirmUp = $('am-include-firmup') && $('am-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!list.length && !useFirmUp.length) {
        $('am-setup-status').textContent = 'Enter at least one problem (e.g., 4 x 23 or 24 x 18) first.';
        return;
      }
      var sel = PRESETS.find(function (p) { return p.id === presetSel.value; });
      activeTitle = sel ? sel.title : 'Area Model & Partial Products';
      session = createAreaModelSession(list, { firmUpEntries: useFirmUp, firmUpStore: firmUpStore, day: todayIso(), learners: parseLearnerCodes($('am-learner').value) });
      resetGroupMarks();
      $('am-setup-status').textContent = '';
      $('am-setup').hidden = true;
      $('am-done').hidden = true;
      $('am-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('am-live'), { block: 'start' });
      announce('Started live area-model lesson: ' + activeTitle + '.');
    });

    function downloadSheet(list, statusEl) {
      var entries = list && list.length ? list : parseAreaModelLines($('am-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var html = buildAreaModelWorksheetHtml(entries, { title: activeTitle, learners: $('am-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-area-model-worksheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (printable area-model grid worksheet & key).';
      announce('Downloaded printable area-model worksheet ' + name + '.');
    }
    $('am-print-sheet').addEventListener('click', function () { downloadSheet(null, $('am-setup-status')); });
    $('am-done-sheet').addEventListener('click', function () { downloadSheet(lastSummary && lastSummary.taughtEntries, $('am-done-status')); });
    if ($('am-done-family-note')) {
      $('am-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseAreaModelLines($('am-problems').value);
        var name = 'Packets-area-model-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Multiplication Area Models',
          items: entries.map(function (p) { return { primary: p.equation, secondary: p.partialSumStr }; }),
          homeTip: 'Ask your child to sketch one quick area-model rectangle on scrap paper and explain how they broke the numbers into tens and ones!',
          homeLang: langSel ? String(langSel.value || '') : '',
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('am-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }

    function openDriveForm(list, statusEl) {
      var entries = list && list.length ? list : parseAreaModelLines($('am-problems').value);
      var lines = buildAreaModelFormLines(entries);
      var href = buildDriveFormHandoffHref(activeTitle + ' Quick Check', lines);
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('am-open-form-drive')) $('am-open-form-drive').addEventListener('click', function () { openDriveForm(null, $('am-setup-status')); });
    if ($('am-done-open-form')) $('am-done-open-form').addEventListener('click', function () { openDriveForm(lastSummary && lastSummary.taughtEntries, $('am-done-status')); });
    function openOfflineQuiz(list, statusEl, suffix) {
      var entries = list && list.length ? list : parseAreaModelLines($('am-problems').value);
      var lines = buildAreaModelFormLines(entries);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Exit Ticket'), lines);
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('am-open-offline-quiz')) $('am-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('am-setup-status'), ' Exit Ticket'); });
    if ($('am-done-offline-quiz')) $('am-done-offline-quiz').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      openOfflineQuiz(missed || (lastSummary && lastSummary.taughtEntries), $('am-done-status'), missed ? ' Firm-Up Exit Ticket' : ' Exit Ticket');
    });

    $('am-copy-form-lines').addEventListener('click', function () {
      var list = parseAreaModelLines($('am-problems').value);
      copyOrDownloadFormLines(doc, win, buildAreaModelFormLines(list), list.length, $('am-setup-status'));
    });
    $('am-done-copy-form').addEventListener('click', function () {
      var list = lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length
        ? lastSummary.taughtEntries : parseAreaModelLines($('am-problems').value);
      copyOrDownloadFormLines(doc, win, buildAreaModelFormLines(list), list.length, $('am-done-status'));
    });

    $('am-toggle-partials').addEventListener('click', function () {
      if (!session) return;
      var shown = session.togglePartials();
      renderLive();
      announce(shown ? 'Showing partial products inside area boxes.' : 'Hiding partial products.');
    });
    $('am-next-phase').addEventListener('click', function () {
      if (!session) return;
      var nextPh = session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Moved to ' + (nextPh === 'box' ? 'Step 2: SVG area-model box and partial products.' : (nextPh === 'check' ? 'Step 3: Add partial products and explain.' : 'next step.')));
    });
    $('am-reveal').addEventListener('click', function () {
      if (!session) return;
      session.reveal();
      var cur = session.current();
      renderLive();
      announce(cur && cur.entry ? ('Revealed product: ' + cur.entry.equation + '.') : 'Revealed product.');
    });
    $('am-got-it').addEventListener('click', function () {
      if (!session) return;
      session.mark(true);
      resetGroupMarks();
      renderLive();
      announce('Marked Got it.');
    });
    $('am-not-yet').addEventListener('click', function () {
      if (!session) return;
      session.mark(false);
      resetGroupMarks();
      renderLive();
      announce('Marked Not yet. Review partial products.');
    });
    $('am-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      session.markGroup(pendingGroupMarks);
      resetGroupMarks();
      renderLive();
      announce('Recorded small-group marks.');
    });
    $('am-fix-continue').addEventListener('click', function () {
      if (!session) return;
      session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Continuing to next problem.');
    });
    if ($('am-undo')) {
      $('am-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); }
      });
    }
    $('am-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('am-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('am-board-mode');
      $('am-live').hidden = true; $('am-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('am-setup'), { block: 'start' });
      announce('Returned to area-model setup.');
    });
    $('am-teach-again').addEventListener('click', function () {
      $('am-done').hidden = true; $('am-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('am-setup'), { block: 'start' });
      announce('Ready to choose another area-model deck.');
    });
    if ($('am-reteach-missed')) {
      $('am-reteach-missed').addEventListener('click', function () {
        var missedEntries = lastSummary && Array.isArray(lastSummary.needFirmUp)
          ? lastSummary.needFirmUp.map(function (o) { return o && o.entry; }).filter(Boolean)
          : [];
        if (!missedEntries.length) return;
        session = createAreaModelSession(missedEntries, {
          firmUpEntries: [],
          learners: (lastSummary && Array.isArray(lastSummary.learners) && lastSummary.learners.length)
            ? lastSummary.learners.slice()
            : parseLearnerCodes($('am-learner').value)
        });
        resetGroupMarks();
        $('am-done').hidden = true;
        $('am-setup').hidden = true;
        $('am-live').hidden = false;
        renderLive();
        scrollIntoViewRespectingMotion(win, $('am-live'), { block: 'start' });
        announce('Started re-teach session for ' + missedEntries.length + ' missed problem(s).');
      });
    }
    CORE.mountShortcutToggle(doc, $('am-board-toggle') && $('am-board-toggle').parentNode, { toggleId: 'am-board-toggle' });
    $('am-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('am-board-mode');
      $('am-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('am-text-size')) {
      $('am-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('am-text-lg');
        $('am-text-size').setAttribute('aria-pressed', String(on));
        $('am-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    function navigateControlGroup(tgt, key) {
      if (!tgt || typeof tgt.closest !== 'function') return false;
      var group = tgt.closest('.am-board-tools, .am-controls, #am-group-marks');
      if (!group || typeof group.querySelectorAll !== 'function') return false;
      var items = Array.prototype.filter.call(group.querySelectorAll('button, a[href]'), function (el) {
        return el && !el.hidden && !el.disabled && !el.closest('[hidden]');
      });
      var idx = items.indexOf(tgt);
      if (idx < 0 || items.length < 2) return false;
      var nextIdx = idx;
      if (key === 'arrowright') nextIdx = (idx + 1) % items.length;
      else if (key === 'arrowleft') nextIdx = (idx - 1 + items.length) % items.length;
      else if (key === 'home') nextIdx = 0;
      else if (key === 'end') nextIdx = items.length - 1;
      else return false;
      if (items[nextIdx] && typeof items[nextIdx].focus === 'function') items[nextIdx].focus();
      return true;
    }

    doc.addEventListener('keydown', function (ev) {
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tgt = ev.target;
      var tag = tgt && tgt.tagName;
      var k = String(ev.key || '').toLowerCase();

      if (k === 'escape' && doc.body.classList.contains('am-board-mode')) { ev.preventDefault(); CORE.wireBoardEscapeFocus(doc, { toggleId: 'am-board-toggle' }); return; }
      if (k === 'escape') {
        var openDetails = (tgt && typeof tgt.closest === 'function' && tgt.closest('details[open]')) || doc.querySelector('details[open]');
        if (openDetails) {
          ev.preventDefault();
          openDetails.open = false;
          var sumEl = openDetails.querySelector('summary');
          if (sumEl && typeof sumEl.focus === 'function') { try { sumEl.focus(); } catch (_) {} }
          announce('Closed panel.');
          return;
        }
        return;
      }

      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;

      if (k === 'arrowright' || k === 'arrowleft' || k === 'home' || k === 'end') {
        if (navigateControlGroup(tgt, k)) { ev.preventDefault(); return; }
      }

      if ($('am-live').hidden || !session) return;
      var ph = session.phase();
      if (CORE.isSingleKeyDisabled(doc)) return;
      if (k === 'a' && $('am-text-size')) { ev.preventDefault(); $('am-text-size').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('am-board-toggle').click(); return; }
      if (k === 'c' && $('am-cvd-toggle')) { ev.preventDefault(); $('am-cvd-toggle').click(); return; }
      if (k === 'z' && session.canUndo()) { ev.preventDefault(); if (session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); } return; }
      if (k === 'v' && (ph === 'box' || ph === 'check')) { ev.preventDefault(); $('am-toggle-partials').click(); return; }
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (ph === 'decompose' || ph === 'box') { ev.preventDefault(); $('am-next-phase').click(); }
        else if (ph === 'fix') { ev.preventDefault(); $('am-fix-continue').click(); }
      } else if (k === 'r' && ph === 'check' && !session.revealed()) {
        ev.preventDefault(); $('am-reveal').click();
      } else if (k === 'g' && ph === 'check') {
        ev.preventDefault(); $('am-got-it').click();
      } else if (k === 'n' && ph === 'check') {
        ev.preventDefault(); $('am-not-yet').click();
      }
    });

    function currentCsv() { return buildAreaModelResultCsv(lastSummary, { title: activeTitle }); }
    $('am-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-area-model-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('am-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved area-model results CSV ' + name + '.');
    });
    $('am-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-area-model-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('am-send-drive').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-area-model-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('am-save-firmup').addEventListener('click', function () {
      var name = 'Packets-areamodel-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('am-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up problems).';
    });
  }

  function buildLessonBlockHandoffHref(learners) { return CORE.buildLessonBlockHandoffHref('area_model_20', learners); }

  function buildAreaModelTableDisclosure(doc, prob, showPartials, revealAnswer) {
    var d = doc || (typeof document === 'object' ? document : null);
    if (!d || typeof d.createElement !== 'function' || !prob) return null;
    var spec = {
      kind: 'area-model',
      caption: 'Area model table for ' + prob.expr,
      summary: 'Area model for ' + prob.expr + ' decomposed into rows (' + prob.rows.join(' + ') + ') and columns (' + prob.cols.join(' + ') + ')' +
        (revealAnswer ? (', total product ' + prob.answer + '.') : '.'),
      rows: prob.rows,
      cols: prob.cols,
      showPartials: !!showPartials
    };
    var renderer = (typeof window === 'object' && window && window.AlloPacketMathRender)
      || (typeof globalThis === 'object' && globalThis && globalThis.AlloPacketMathRender);
    if (renderer && typeof renderer.createVisualModelDisclosure === 'function') {
      return renderer.createVisualModelDisclosure(d, spec);
    }
    var details = d.createElement('details');
    details.className = 'math-model-table-disclosure';
    details.setAttribute('data-model-kind', 'area-model');
    var sum = d.createElement('summary');
    sum.textContent = 'Show visual model as text and table';
    details.appendChild(sum);
    var body = d.createElement('div');
    body.className = 'math-model-table-body';
    var p = d.createElement('p');
    p.className = 'math-model-text-summary';
    p.textContent = spec.summary;
    body.appendChild(p);
    var table = d.createElement('table');
    table.className = 'math-model-data-table';
    var cap = d.createElement('caption');
    cap.textContent = spec.caption;
    table.appendChild(cap);
    var thead = d.createElement('thead');
    var htr = d.createElement('tr');
    ['Row \\ Column'].concat(prob.cols.map(String)).forEach(function (h) {
      var th = d.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = h;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    table.appendChild(thead);
    var tbody = d.createElement('tbody');
    prob.rows.forEach(function (rv) {
      var tr = d.createElement('tr');
      var rth = d.createElement('th');
      rth.setAttribute('scope', 'row');
      rth.textContent = String(rv);
      tr.appendChild(rth);
      prob.cols.forEach(function (cv) {
        var td = d.createElement('td');
        td.textContent = showPartials ? String(rv * cv) : (rv + ' \u00d7 ' + cv);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    body.appendChild(table);
    details.appendChild(body);
    return details;
  }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    PRESETS: PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    decomposeNumber: decomposeNumber,
    analyzeAreaModel: analyzeAreaModel,
    parseAreaModelLines: parseAreaModelLines,
    buildAreaModelSvg: buildAreaModelSvg,
    buildAreaModelTableDisclosure: buildAreaModelTableDisclosure,
    buildAreaModelFormLines: buildAreaModelFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    normalizeFirmUpStore: normalizeFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    createAreaModelSession: createAreaModelSession,
    buildAreaModelResultCsv: buildAreaModelResultCsv,
    buildAreaModelWorksheetHtml: buildAreaModelWorksheetHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketAreaModelTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
