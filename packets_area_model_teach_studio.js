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

  var FIRMUP_KIND = 'alloflow-areamodel-teach-firmup/1';
  var LOCAL_KEY = 'alloflow-areamodel-teach-firmup/1';
  var RECHECK_GAP = 2;
  var MAX_PROBLEMS = 20;
  var SVG_NS = 'http://www.w3.org/2000/svg';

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

  function cleanStr(v, max) {
    return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 220);
  }

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function todayIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function localIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return todayIso(d) + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
  }

  function safeParseJson(raw) {
    try {
      return JSON.parse(String(raw || ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return null;
    }
  }

  function cleanCodeName(raw) {
    var t = String(raw == null ? '' : raw);
    try { t = (t.normalize ? t.normalize('NFC') : t).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), ''); } catch (_) { t = t.replace(/[^\w .-]+/g, ''); }
    return t.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
  }

  function parseLearnerCodes(raw) {
    var parts = String(raw || '').split(/[\r\n,;]+/).map(cleanCodeName).filter(Boolean);
    var out = [];
    for (var i = 0; i < parts.length && out.length < 6; i++) {
      if (out.indexOf(parts[i]) < 0) out.push(parts[i]);
    }
    return out.length ? out : ['SmallGroup'];
  }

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
    var W = 640;
    var H = prob.rows.length > 1 ? 276 : 220;
    var gx = 84;
    var gy = 48;
    var gw = 526;
    var gh = prob.rows.length > 1 ? 168 : 112;

    var colW = weightedSizes(prob.cols, gw, 118);
    var rowH = weightedSizes(prob.rows, gh, 66);

    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'am-visual-svg',
      role: 'img',
      'aria-label': 'Area model box diagram for ' + prob.expr + (showPartials ? ' with partial products filled' : ' showing decomposed dimensions')
    });

    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#ffffff', stroke: '#cbd5e1', 'stroke-width': 1.5 }));

    // Column dimension headers along top
    var cx = gx;
    for (var c = 0; c < prob.cols.length; c++) {
      var cw = colW[c];
      svg.appendChild(svgEl(doc, 'text', {
        x: cx + cw / 2, y: gy - 14, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#124e45'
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
        x: gx - 16, y: ry + rh / 2 + 6, 'text-anchor': 'end', 'font-size': 18, 'font-weight': 800, fill: '#1d4ed8'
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
        svg.appendChild(svgEl(doc, 'rect', {
          x: xPos, y: yPos, width: bw, height: bh,
          fill: CELL_FILLS[cellIdx % CELL_FILLS.length],
          stroke: '#124e45', 'stroke-width': 2
        }));
        svg.appendChild(svgEl(doc, 'text', {
          x: xPos + bw / 2, y: yPos + bh / 2 - (showPartials ? 8 : -4),
          'text-anchor': 'middle', 'font-size': bw < 145 ? 14 : 16, 'font-weight': 700, fill: '#334155'
        }, showPartials ? cell.expr : (cell.expr + ' = ?')));
        if (showPartials) {
          svg.appendChild(svgEl(doc, 'text', {
            x: xPos + bw / 2, y: yPos + bh / 2 + 19,
            'text-anchor': 'middle', 'font-size': 21, 'font-weight': 800, fill: '#065f46'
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

    svg.appendChild(svgEl(doc, 'rect', {
      x: 16, y: H - 40, width: W - 32, height: 28, rx: 7,
      fill: revealAnswer ? '#d1fae5' : (showPartials ? '#e0f2fe' : '#fef3c7'),
      stroke: revealAnswer ? '#047857' : (showPartials ? '#0284c7' : '#d97706'),
      'stroke-width': 1.2
    }));
    svg.appendChild(svgEl(doc, 'text', {
      x: W / 2, y: H - 22, 'text-anchor': 'middle', 'font-size': 12.2, 'font-weight': 700,
      fill: revealAnswer ? '#065f46' : (showPartials ? '#0c4a6e' : '#78350f')
    }, bannerText));

    return svg;
  }

  function buildAreaModelFormLines(problems) {
    var list = Array.isArray(problems) ? problems : [];
    return list.map(function (p) {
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
    }).join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) {
    var t = encodeURIComponent(cleanStr(title || 'Area Model Quick Check', 120));
    var l = encodeURIComponent(String(linesText || '').trim());
    if (!l || l.length > 12000) return '';
    return 'packets-drive.html#form-title=' + t + '&form-lines=' + l;
  }

  function buildOfflineQuizHandoffHref(title, linesText) {
    var t = encodeURIComponent(cleanStr(title || 'Area Model Exit Ticket', 120));
    var l = encodeURIComponent(String(linesText || '').trim());
    if (!l || l.length > 12000) return '';
    return 'packets-quiz-export.html#form-title=' + t + '&form-lines=' + l;
  }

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
        next.items[p.id] = { a: p.a, b: p.b, equation: p.expr, cleanDays: [], active: true };
      } else if (existing && existing.active) {
        if (existing.cleanDays.indexOf(day) < 0) existing.cleanDays.push(day);
        if (existing.cleanDays.length >= next.moveOnDays) existing.active = false;
      }
    });
    return next;
  }

  function createAreaModelSession(problems, opts) {
    var o = opts || {};
    var learners = Array.isArray(o.learners) && o.learners.length ? o.learners.slice(0, 6) : parseLearnerCodes(o.learner);
    var queue = [];
    var seen = Object.create(null);

    function enqueue(entry, isFirmUp) {
      if (!entry || seen[entry.id]) return;
      seen[entry.id] = true;
      queue.push({ entry: entry, isFirmUp: !!isFirmUp, isRecheck: false });
    }
    (Array.isArray(o.firmUpEntries) ? o.firmUpEntries : []).forEach(function (e) { enqueue(e, true); });
    (Array.isArray(problems) ? problems : []).forEach(function (e) { enqueue(e, false); });

    var idx = 0;
    var phase = 'decompose'; // decompose -> box -> check -> fix
    var partialsShown = false;
    var revealed = false;
    var outcomesById = Object.create(null);
    var outcomeOrder = [];
    var history = [];
    var startedAt = Date.now();

    function current() { return idx < queue.length ? queue[idx] : null; }

    function cloneOutcomes() {
      var copy = Object.create(null);
      Object.keys(outcomesById).forEach(function (k) {
        var r = outcomesById[k];
        copy[k] = {
          entry: r.entry,
          firstTryCorrect: r.firstTryCorrect,
          recheckCorrect: r.recheckCorrect,
          tries: r.tries,
          studentMarks: r.studentMarks ? Object.assign({}, r.studentMarks) : null
        };
      });
      return copy;
    }

    function pushUndoSnapshot() {
      history.push({
        queue: queue.slice(),
        idx: idx,
        phase: phase,
        partialsShown: partialsShown,
        revealed: revealed,
        outcomesById: cloneOutcomes(),
        outcomeOrder: outcomeOrder.slice()
      });
      if (history.length > 30) history.shift();
    }

    function recordOutcome(cur, gotIt, studentMarks) {
      var id = cur.entry.id;
      var rec = outcomesById[id];
      if (!rec) {
        rec = {
          entry: cur.entry,
          firstTryCorrect: !!gotIt,
          recheckCorrect: null,
          tries: 1,
          studentMarks: studentMarks ? Object.assign({}, studentMarks) : null
        };
        outcomesById[id] = rec;
        outcomeOrder.push(id);
      } else {
        rec.tries += 1;
        if (cur.isRecheck) rec.recheckCorrect = !!gotIt;
        if (studentMarks) rec.studentMarks = Object.assign({}, studentMarks);
      }
    }

    function scheduleDelayedRecheck(cur) {
      var hasLater = false;
      for (var i = idx + 1; i < queue.length; i++) {
        if (queue[i].entry.id === cur.entry.id && queue[i].isRecheck) { hasLater = true; break; }
      }
      if (hasLater) return;
      var insertAt = Math.min(queue.length, idx + 1 + RECHECK_GAP);
      queue.splice(insertAt, 0, { entry: cur.entry, isFirmUp: cur.isFirmUp, isRecheck: true });
    }

    function advanceCard() {
      idx += 1;
      var next = current();
      phase = next && next.isRecheck ? 'check' : 'decompose';
      partialsShown = false;
      revealed = false;
    }

    return {
      learners: function () { return learners.slice(); },
      totalTurns: function () { return queue.length; },
      turnIndex: function () { return idx; },
      current: current,
      phase: function () { return phase; },
      partialsShown: function () { return partialsShown; },
      revealed: function () { return revealed; },
      done: function () { return idx >= queue.length; },
      canUndo: function () { return history.length > 0; },
      togglePartials: function () { partialsShown = !partialsShown; return partialsShown; },
      undo: function () {
        if (!history.length) return false;
        var snap = history.pop();
        queue = snap.queue;
        idx = snap.idx;
        phase = snap.phase;
        partialsShown = snap.partialsShown;
        revealed = snap.revealed;
        outcomesById = snap.outcomesById;
        outcomeOrder = snap.outcomeOrder;
        return true;
      },
      advancePhase: function () {
        if (this.done()) return phase;
        if (phase === 'decompose') { phase = 'box'; partialsShown = false; }
        else if (phase === 'box') { phase = 'check'; revealed = false; }
        else if (phase === 'fix') { advanceCard(); }
        return phase;
      },
      reveal: function () {
        revealed = true;
        partialsShown = true;
        return true;
      },
      mark: function (gotIt) {
        var cur = current();
        if (!cur) return { done: true };
        pushUndoSnapshot();
        recordOutcome(cur, !!gotIt, null);
        if (gotIt) {
          advanceCard();
          return { done: this.done(), phase: phase };
        }
        scheduleDelayedRecheck(cur);
        phase = 'fix';
        partialsShown = true;
        revealed = true;
        return { done: false, phase: phase };
      },
      markGroup: function (marksMap) {
        var cur = current();
        if (!cur) return { done: true };
        pushUndoSnapshot();
        var map = {};
        var anyMissed = false;
        learners.forEach(function (code) {
          var ok = !(marksMap && marksMap[code] === false);
          map[code] = ok;
          if (!ok) anyMissed = true;
        });
        recordOutcome(cur, !anyMissed, map);
        if (!anyMissed) {
          advanceCard();
          return { done: this.done(), phase: phase };
        }
        scheduleDelayedRecheck(cur);
        phase = 'fix';
        partialsShown = true;
        revealed = true;
        return { done: false, phase: phase };
      },
      summary: function () {
        var outcomes = outcomeOrder.map(function (id) { return outcomesById[id]; });
        var firstTryRight = outcomes.filter(function (o) { return o.firstTryCorrect; });
        var recheckRight = outcomes.filter(function (o) { return !o.firstTryCorrect && o.recheckCorrect === true; });
        var needFirmUp = outcomes.filter(function (o) { return !o.firstTryCorrect; });
        return {
          learners: learners.slice(),
          startedAt: startedAt,
          finishedAt: Date.now(),
          durationSec: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
          outcomes: outcomes,
          firstTryRight: firstTryRight,
          recheckRight: recheckRight,
          needFirmUp: needFirmUp,
          taughtEntries: outcomes.map(function (o) { return o.entry; })
        };
      }
    };
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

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
        var finalRight = stGot || item.recheckCorrect === true;
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'area-model-studio', 'practice', code,
          started, finished, duration,
          idx + 1, 'manip_area_model-' + String(idx + 1).padStart(2, '0'), 'manip_area_model', 'Area Model & Partial Products Studio', '1',
          p.expr, p.tag,
          String(p.answer),
          finalRight ? '1' : '0',
          stGot ? '1' : '0',
          String(item.tries || 1),
          '0',
          'area_model_studio',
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

    var cards = list.map(function (p, i) {
      var headCols = '<th>&times;</th>' + p.cols.map(function (cv) { return '<th>' + escHtml(cv) + '</th>'; }).join('');
      var bodyRows = p.rows.map(function (rv) {
        return '<tr><th>' + escHtml(rv) + '</th>' + p.cols.map(function () { return '<td class="box"></td>'; }).join('') + '</tr>';
      }).join('');
      return '<div class="card">' +
        '<p class="prob"><strong>' + (i + 1) + '.</strong> &nbsp; <span class="eq">' + escHtml(p.expr) + ' = ______</span> &nbsp; <span class="exp">(' + escHtml(p.distributive) + ')</span></p>' +
        '<table><thead><tr>' + headCols + '</tr></thead><tbody>' + bodyRows + '</tbody></table>' +
        '<p class="q">Add partial products: ___________________________________________ = ________</p>' +
        '</div>';
    }).join('\n');

    var keys = list.map(function (p, i) {
      return '<li><strong>' + (i + 1) + '. ' + escHtml(p.equation) + '</strong> — ' + escHtml(p.partialsBreakdown) + '</li>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.35rem;margin:0 0 4px}.meta{font-size:.9rem;color:#333;margin:0 0 14px}' +
      '.card{border:1.5px solid #333;border-radius:10px;padding:12px 14px;margin-bottom:14px;page-break-inside:avoid}' +
      '.prob{margin:0 0 8px}.eq{font-size:1.25rem;font-weight:800}.exp{font-size:.88rem;color:#333}' +
      'table{width:100%;border-collapse:collapse;margin-bottom:8px}th,td{border:1.5px solid #333;padding:6px;text-align:center}' +
      'th{background:#eef3f1;font-size:.95rem;width:4.5rem}.box{height:58px}.q{margin:0;font-size:.92rem}' +
      '.key{margin-top:24px;border-top:2px dashed #333;padding-top:12px;page-break-before:always}ol{padding-left:1.3rem}' +
      '@media print{body{margin:10px}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name(s):</strong> ' + escHtml(learners) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Multiply every row part by every column part, then add all boxes.</p>\n' +
      cards + '\n' +
      '<div class="key"><h2>Teacher Key &amp; Partial Products</h2><ol>\n' + keys + '\n</ol></div>\n' +
      '<p class="meta">AlloFlow Packets · Printable Area-Model Worksheet · Zero scripts · Zero AI.</p>\n' +
      '</body>\n</html>\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) {
    var url = win.URL && typeof win.URL.createObjectURL === 'function'
      ? win.URL.createObjectURL(new win.Blob([text], { type: mime || 'text/plain;charset=utf-8' })) : '';
    if (!url) return false;
    var a = doc.createElement('a');
    a.href = url;
    a.download = fileName;
    a.hidden = true;
    doc.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
    return true;
  }

  function copyTextViaTextarea(doc, text) {
    if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
    var ta = doc.createElement('textarea');
    ta.value = String(text == null ? '' : text);
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    ta.style.opacity = '0';
    var prev = doc.activeElement;
    doc.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      if (typeof ta.setSelectionRange === 'function') ta.setSelectionRange(0, ta.value.length);
      ok = !!doc.execCommand('copy');
    } catch (_) {
      ok = false;
    } finally {
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      if (prev && typeof prev.focus === 'function') {
        try { prev.focus(); } catch (_) {}
      }
    }
    return ok;
  }

  function copyTextOffline(doc, win, text, onOk, onFail) {
    var payload = String(text == null ? '' : text);
    var fallback = function () {
      if (copyTextViaTextarea(doc, payload)) {
        if (typeof onOk === 'function') onOk();
      } else if (typeof onFail === 'function') {
        onFail();
      }
    };
    if (win && win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
      try {
        var p = win.navigator.clipboard.writeText(payload);
        if (p && typeof p.then === 'function') {
          p.then(function () { if (typeof onOk === 'function') onOk(); }, fallback);
          return;
        }
      } catch (_) {}
    }
    fallback();
  }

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
    var presetSel = $('am-preset');
    var langSel = $('am-home-lang');
    var firmUpStore = normalizeFirmUpStore(null);
    var session = null;
    var lastSummary = null;
    var activeTitle = PRESETS[0].title;
    var waitTimer = null;
    var pendingGroupMarks = {};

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
      if (presetSel.value !== '__custom__') applyPreset(presetSel.value);
    });
    $('am-problems').addEventListener('input', function () {
      presetSel.value = '__custom__';
      updateProblemsHint();
    });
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

    applyPreset(PRESETS[0].id);
    loadLocalFirmUp();

    function stopWaitTimer() {
      if (waitTimer) { clearInterval(waitTimer); waitTimer = null; }
      $('am-wait-wrap').hidden = true;
      $('am-wait-bar').value = 0;
    }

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
        var ok = pendingGroupMarks[code] !== false;
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'am-student-chip';
        btn.setAttribute('aria-pressed', String(ok));
        btn.textContent = code + (ok ? ' · Got it' : ' · Not yet');
        btn.addEventListener('click', function () {
          pendingGroupMarks[code] = !ok;
          renderGroupChips(true);
        });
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
      var showP = session.partialsShown();
      var isMulti = session.learners().length > 1;

      $('am-progress').textContent = (session.turnIndex() + 1) + ' of ' + session.totalTurns();
      $('am-tag').textContent = item.isRecheck ? 'Delayed return' : (item.isFirmUp ? '1-min firm-up' : prob.tag);
      $('am-expr-text').textContent = prob.expr;

      var ansBox = $('am-ans-box');
      ansBox.textContent = rev ? String(prob.answer) : '?';
      ansBox.classList.toggle('am-ans-revealed', rev);

      $('am-dist-box').textContent = 'Decomposed factors:  ' + prob.distributive;
      $('am-cue-box').textContent = rev ? prob.partialsBreakdown : prob.cue;

      var visWrap = $('am-visual');
      visWrap.replaceChildren();
      if (ph === 'box' || ph === 'check' || ph === 'fix') {
        visWrap.hidden = false;
        visWrap.appendChild(buildAreaModelSvg(doc, prob, showP ? 'partials' : 'outline', { revealAnswer: rev }));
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
    }

    function finishSession() {
      stopWaitTimer();
      doc.body.classList.remove('am-board-mode');
      if ($('am-board-toggle')) $('am-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('am-live').hidden = true;
      $('am-done').hidden = false;
      var total = lastSummary.outcomes.length;
      $('am-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' area-model problem' : ' area-model problems') + ' (' + activeTitle + '). Save the CSV for Add up results, print the grid worksheet, or launch Google Form Builder.';
      var stats = $('am-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Fixed on delayed return'],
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
      session = createAreaModelSession(list, { firmUpEntries: useFirmUp, learners: parseLearnerCodes($('am-learner').value) });
      resetGroupMarks();
      $('am-setup-status').textContent = '';
      $('am-setup').hidden = true;
      $('am-done').hidden = true;
      $('am-live').hidden = false;
      renderLive();
    });

    function downloadSheet(list, statusEl) {
      var entries = list && list.length ? list : parseAreaModelLines($('am-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var html = buildAreaModelWorksheetHtml(entries, { title: activeTitle, learners: $('am-learner').value });
      var name = 'Packets-area-model-worksheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (printable area-model grid worksheet & key).';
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

    $('am-toggle-partials').addEventListener('click', function () { if (session) { session.togglePartials(); renderLive(); } });
    $('am-next-phase').addEventListener('click', function () { if (session) { session.advancePhase(); resetGroupMarks(); renderLive(); } });
    $('am-reveal').addEventListener('click', function () { if (session) { session.reveal(); renderLive(); } });
    $('am-got-it').addEventListener('click', function () { if (session) { session.mark(true); resetGroupMarks(); renderLive(); } });
    $('am-not-yet').addEventListener('click', function () { if (session) { session.mark(false); resetGroupMarks(); renderLive(); } });
    $('am-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      session.markGroup(pendingGroupMarks); resetGroupMarks(); renderLive();
    });
    $('am-fix-continue').addEventListener('click', function () { if (session) { session.advancePhase(); resetGroupMarks(); renderLive(); } });
    if ($('am-undo')) {
      $('am-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); }
      });
    }
    $('am-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('am-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('am-board-mode');
      $('am-live').hidden = true; $('am-setup').hidden = false;
    });
    $('am-teach-again').addEventListener('click', function () {
      $('am-done').hidden = true; $('am-setup').hidden = false;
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
      });
    }
    $('am-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('am-board-mode');
      $('am-board-toggle').setAttribute('aria-pressed', String(on));
    });
    if ($('am-text-size')) {
      $('am-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('am-text-lg');
        $('am-text-size').setAttribute('aria-pressed', String(on));
        $('am-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
      });
    }

    doc.addEventListener('keydown', function (ev) {
      if ($('am-live').hidden || !session) return;
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tgt = ev.target;
      var tag = tgt && tgt.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
      var k = String(ev.key || '').toLowerCase();
      var ph = session.phase();
      if (k === 'escape' && doc.body.classList.contains('am-board-mode')) { ev.preventDefault(); $('am-board-toggle').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('am-board-toggle').click(); return; }
      if (k === 'z' && session.canUndo()) { ev.preventDefault(); if (session.undo()) { resetGroupMarks(); renderLive(); } return; }
      if (k === 'v' && (ph === 'box' || ph === 'check')) { ev.preventDefault(); session.togglePartials(); renderLive(); return; }
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (ph === 'decompose' || ph === 'box' || ph === 'fix') { ev.preventDefault(); session.advancePhase(); resetGroupMarks(); renderLive(); }
      } else if (k === 'r' && ph === 'check' && !session.revealed()) {
        ev.preventDefault(); session.reveal(); renderLive();
      } else if (k === 'g' && ph === 'check') {
        ev.preventDefault(); session.mark(true); resetGroupMarks(); renderLive();
      } else if (k === 'n' && ph === 'check') {
        ev.preventDefault(); session.mark(false); resetGroupMarks(); renderLive();
      }
    });

    function currentCsv() { return buildAreaModelResultCsv(lastSummary, { title: activeTitle }); }
    $('am-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-area-model-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('am-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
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

  function buildLessonBlockHandoffHref(learners) {
    var list = (Array.isArray(learners) ? learners : []).filter(function (c) { return c && c !== 'SmallGroup'; }).slice(0, 6);
    return 'packets-lesson-block.html#preset=area_model_20' + (list.length ? ('&learners=' + encodeURIComponent(list.join(','))) : '');
  }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    PRESETS: PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    decomposeNumber: decomposeNumber,
    analyzeAreaModel: analyzeAreaModel,
    parseAreaModelLines: parseAreaModelLines,
    buildAreaModelSvg: buildAreaModelSvg,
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
