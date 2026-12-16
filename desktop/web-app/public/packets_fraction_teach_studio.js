// AlloFlow Packets: On-Screen Fraction Comparison & Equivalence Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Pure-DOM aligned equal-whole SVG fraction strips + 0-1 number lines, deterministic strategy cues,
// Small-Group scoring (1-6 code names), delayed return after 2 pairs, 2-day firm-up queue,
// standard alloflow-packet-result/1 CSV (activity: manip_fraction_bars), and zero-script printable SVG worksheet.
(function (root) {
  'use strict';

  var FIRMUP_KIND = 'alloflow-fraction-firmup/1';
  var STORE_KEY = 'alloflow-fraction-teach-firmup/1';
  var DEFAULT_MOVE_ON_DAYS = 2;
  var WAIT_MS = 5000;
  var MAX_PAIRS = 16;
  var MAX_RECHECKS = 2;
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var PRESETS = [
    {
      id: 'unit_bias_g3',
      title: 'Unit Fractions & Same-Numerator Reasoning (Grade 3)',
      lines: '1/4 vs 1/8\n1/3 vs 1/6\n1/2 vs 1/5\n2/3 vs 2/5\n3/4 vs 3/8'
    },
    {
      id: 'equiv_half_g35',
      title: 'Equivalence & Benchmark to 1/2 (Grades 3–5)',
      lines: '1/2 vs 2/4\n2/3 vs 4/6\n3/8 vs 1/2\n5/8 vs 1/2\n3/4 vs 6/8'
    },
    {
      id: 'unlike_den_g46',
      title: 'Unlike Denominators & Common-Unit Reasoning (Grades 4–6)',
      lines: '2/3 vs 3/4\n3/5 vs 2/3\n5/6 vs 7/8\n4/6 vs 2/3\n5/8 vs 3/4'
    }
  ];

  function todayIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function localIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return todayIso(d) + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
  }

  function cleanStr(v, max) {
    return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 200);
  }

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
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

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }

  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }

  function analyzePair(na, da, nb, db) {
    var left = na * db;
    var right = nb * da;
    var rel = left === right ? '=' : (left > right ? '>' : '<');
    var labelA = na + '/' + da;
    var labelB = nb + '/' + db;
    var strategyTag = 'Common denominator';
    var strategyCue = '';
    var proof = '';

    if (rel === '=') {
      strategyTag = 'Equivalent fractions';
      var common = lcm(da, db);
      strategyCue = 'Check if multiplying or dividing numerator and denominator by the same number makes both fractions match.';
      proof = labelA + ' = ' + labelB + ' because both equal ' + (na * (common / da)) + '/' + common + ' of the exact same whole.';
    } else if (da === db) {
      strategyTag = 'Same denominator';
      strategyCue = 'Both wholes are cut into the exact same size pieces (1/' + da + '), so compare how many pieces you have.';
      proof = labelA + ' ' + rel + ' ' + labelB + ' because ' + na + ' pieces of size 1/' + da + ' is ' + (rel === '>' ? 'more' : 'less') + ' than ' + nb + '.';
    } else if (na === nb) {
      strategyTag = 'Same numerator';
      strategyCue = 'Same number of pieces (' + na + '): cutting one whole into MORE pieces makes EACH piece SMALLER.';
      proof = labelA + ' ' + rel + ' ' + labelB + ' because 1/' + da + ' pieces are ' + (da < db ? 'larger' : 'smaller') + ' than 1/' + db + ' pieces.';
    } else if ((2 * na < da && 2 * nb >= db) || (2 * na >= da && 2 * nb < db) || (2 * na === da) || (2 * nb === db)) {
      strategyTag = 'Benchmark to 1/2';
      strategyCue = 'Compare each fraction to 1/2: is it less than half, exactly half, or more than half?';
      var sideA = 2 * na === da ? 'equals 1/2' : (2 * na < da ? 'is less than 1/2' : 'is greater than 1/2');
      var sideB = 2 * nb === db ? 'equals 1/2' : (2 * nb < db ? 'is less than 1/2' : 'is greater than 1/2');
      proof = labelA + ' ' + sideA + ' while ' + labelB + ' ' + sideB + ', so ' + labelA + ' ' + rel + ' ' + labelB + '.';
    } else if (da - na === 1 && db - nb === 1) {
      strategyTag = 'Distance from 1 whole';
      strategyCue = 'Both are 1 unit piece away from 1 whole — whichever is missing the SMALLER piece is closer to 1.';
      proof = labelA + ' is 1/' + da + ' away from 1 and ' + labelB + ' is 1/' + db + ' away from 1, so ' + labelA + ' ' + rel + ' ' + labelB + '.';
    } else {
      var com = lcm(da, db);
      var eqA = na * (com / da);
      var eqB = nb * (com / db);
      strategyCue = 'Convert both fractions to the same unit size (common denominator ' + com + ') to compare equal pieces.';
      proof = labelA + ' = ' + eqA + '/' + com + ' and ' + labelB + ' = ' + eqB + '/' + com + ', so ' + labelA + ' ' + rel + ' ' + labelB + '.';
    }

    return {
      key: labelA + '|' + labelB,
      na: na, da: da, nb: nb, db: db,
      labelA: labelA,
      labelB: labelB,
      rel: rel,
      strategyTag: strategyTag,
      strategyCue: strategyCue,
      proof: proof
    };
  }

  function parseFractionLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    var re = /(\d{1,2})\s*\/\s*(\d{1,2})\s*(?:vs\.?|and|,|[<>=?]+|\|)\s*(\d{1,2})\s*\/\s*(\d{1,2})/i;
    for (var i = 0; i < lines.length && out.length < MAX_PAIRS; i++) {
      var m = re.exec(lines[i]);
      if (!m) continue;
      var na = Number(m[1]), da = Number(m[2]), nb = Number(m[3]), db = Number(m[4]);
      if (da < 2 || da > 12 || db < 2 || db > 12) continue;
      if (na < 1 || na > da || nb < 1 || nb > db) continue;
      var pair = analyzePair(na, da, nb, db);
      if (seen[pair.key]) continue;
      seen[pair.key] = true;
      out.push(pair);
    }
    return out;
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

  function parseHashLearners(hashStr) {
    var m = /(?:^|[#&])learners=([^&]+)/.exec(String(hashStr || ''));
    if (!m) return [];
    var decoded = '';
    try { decoded = decodeURIComponent(m[1]); } catch (_) { return []; }
    var raw = parseLearnerCodes(decoded);
    return (raw.length === 1 && raw[0] === 'SmallGroup' && !/smallgroup/i.test(decoded)) ? [] : raw;
  }

  // Pure-DOM dual SVG: aligned equal-whole fraction bars + 0-1 number line (zero innerHTML)
  function buildFractionCompareSvg(doc, pair) {
    var svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 600 185');
    svg.setAttribute('class', 'fr-visual-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Aligned fraction strips and 0 to 1 number line comparing ' + pair.labelA + ' and ' + pair.labelB);

    var x0 = 72, barW = 492;
    function addEl(tag, attrs, text) {
      var el = doc.createElementNS(SVG_NS, tag);
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
      if (text != null) el.textContent = String(text);
      svg.appendChild(el);
      return el;
    }

    function drawStrip(y, n, d, fillColor, label) {
      addEl('text', { x: 34, y: y + 20, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: '#163531', 'font-family': 'system-ui, sans-serif' }, label);
      var segW = barW / d;
      for (var i = 0; i < d; i++) {
        addEl('rect', {
          x: (x0 + i * segW).toFixed(2),
          y: y,
          width: segW.toFixed(2),
          height: 34,
          fill: i < n ? fillColor : '#ffffff',
          stroke: '#124e45',
          'stroke-width': 2
        });
      }
    }

    drawStrip(16, pair.na, pair.da, '#6ee7b7', pair.labelA);
    drawStrip(64, pair.nb, pair.db, '#fde68a', pair.labelB);

    // 0 to 1 number line aligned cleanly underneath both equal-whole bars
    var ly = 136;
    addEl('line', { x1: x0, y1: ly, x2: x0 + barW, y2: ly, stroke: '#163531', 'stroke-width': 3 });
    // Ticks at 0, 1/2, 1
    [
      { f: 0, lbl: '0' },
      { f: 0.5, lbl: '1/2' },
      { f: 1, lbl: '1' }
    ].forEach(function (tk) {
      var tx = x0 + tk.f * barW;
      addEl('line', { x1: tx, y1: ly - 8, x2: tx, y2: ly + 8, stroke: '#163531', 'stroke-width': 2 });
      addEl('text', { x: tx, y: ly + 25, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#334155', 'font-family': 'system-ui, sans-serif' }, tk.lbl);
    });

    // Plot both fractions on the aligned number line
    var pxA = x0 + (pair.na / pair.da) * barW;
    var pxB = x0 + (pair.nb / pair.db) * barW;
    addEl('circle', { cx: pxA.toFixed(2), cy: ly - 10, r: 7, fill: '#059669', stroke: '#064e3b', 'stroke-width': 2 });
    addEl('text', { x: pxA.toFixed(2), y: ly - 22, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#065f46', 'font-family': 'system-ui, sans-serif' }, pair.labelA);
    addEl('circle', { cx: pxB.toFixed(2), cy: ly + 10, r: 7, fill: '#d97706', stroke: '#78350f', 'stroke-width': 2 });
    addEl('text', { x: pxB.toFixed(2), y: ly + 42, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#92400e', 'font-family': 'system-ui, sans-serif' }, pair.labelB);

    return svg;
  }

  function buildPrintableStripSvg(pair) {
    var x0 = 56, barW = 520;
    function strip(y, d, label) {
      var sw = barW / d, out = '<text x="26" y="' + (y + 18) + '" text-anchor="middle" font-size="14" font-weight="700">' + escHtml(label) + '</text>';
      for (var i = 0; i < d; i++) {
        out += '<rect x="' + (x0 + i * sw).toFixed(1) + '" y="' + y + '" width="' + sw.toFixed(1) + '" height="26" fill="#fff" stroke="#124e45" stroke-width="1.8"/>';
      }
      return out;
    }
    return '<svg viewBox="0 0 600 84" width="100%" height="74">' +
      strip(8, pair.da, pair.labelA) +
      strip(44, pair.db, pair.labelB) +
      '</svg>';
  }

  function normalizeFirmUpStore(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var moveDays = Math.max(1, Math.min(3, Math.floor(Number(src.moveOnDays) || DEFAULT_MOVE_ON_DAYS)));
    var items = Object.create(null);
    if (src.items && typeof src.items === 'object') {
      Object.keys(src.items).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var it = src.items[k];
        if (!it || typeof it !== 'object' || !it.da || !it.db) return;
        var p = analyzePair(Number(it.na), Number(it.da), Number(it.nb), Number(it.db));
        var days = Array.isArray(it.firstTryDays)
          ? it.firstTryDays.filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d)); })
          : [];
        items[p.key] = Object.assign({}, p, { firstTryDays: Array.from(new Set(days)).sort(), active: it.active !== false });
      });
    }
    return { kind: FIRMUP_KIND, moveOnDays: moveDays, items: items };
  }

  function activeFirmUpEntries(store) {
    var st = normalizeFirmUpStore(store);
    return Object.keys(st.items).map(function (k) { return st.items[k]; }).filter(function (it) { return it.active; });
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
        var mergedDays = Array.from(new Set((base.items[k].firstTryDays || []).concat(inItem.firstTryDays || []))).sort();
        base.items[k] = Object.assign({}, base.items[k], {
          firstTryDays: mergedDays,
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
    var st = normalizeFirmUpStore(store);
    var o = opts || {};
    var day = /^\d{4}-\d{2}-\d{2}$/.test(String(o.day || '')) ? String(o.day) : todayIso();
    var moveDays = Math.max(1, Math.min(3, Math.floor(Number(o.moveOnDays || st.moveOnDays) || DEFAULT_MOVE_ON_DAYS)));
    st.moveOnDays = moveDays;
    (Array.isArray(outcomes) ? outcomes : []).forEach(function (out) {
      if (!out || !out.entry || !out.entry.key) return;
      var k = out.entry.key;
      if (out.firstTryGotIt === false) {
        st.items[k] = Object.assign({}, out.entry, { firstTryDays: [], active: true });
      } else if (out.firstTryGotIt === true && st.items[k] && st.items[k].active) {
        var days = st.items[k].firstTryDays.slice();
        if (days.indexOf(day) < 0) days.push(day);
        days.sort();
        st.items[k].firstTryDays = days;
        if (days.length >= moveDays) st.items[k].active = false;
      }
    });
    return st;
  }

  function createFractionSession(pairs, opts) {
    var o = opts || {};
    var learners = Array.isArray(o.learners) && o.learners.length ? o.learners.slice(0, 6) : parseLearnerCodes(o.learner);
    var queue = [];
    var seen = Object.create(null);
    (Array.isArray(o.firmUpEntries) ? o.firmUpEntries : []).forEach(function (e) {
      if (!e || !e.key || seen[e.key]) return;
      seen[e.key] = true;
      queue.push({ key: e.key, entry: e, isFirmUp: true, isRecheck: false, recheckNum: 0 });
    });
    (Array.isArray(pairs) ? pairs : []).forEach(function (e) {
      if (!e || !e.key || seen[e.key]) return;
      seen[e.key] = true;
      queue.push({ key: e.key, entry: e, isFirmUp: false, isRecheck: false, recheckNum: 0 });
    });

    var idx = 0;
    var phase = 'estimate'; // estimate -> visual -> check -> fix
    var revealed = false;
    var recheckCount = Object.create(null);
    var perItem = Object.create(null);
    var perLearner = Object.create(null);
    learners.forEach(function (c) { perLearner[c] = Object.create(null); });
    var startedAt = Date.now();
    var itemStartedAt = startedAt;

    function current() { return idx < queue.length ? queue[idx] : null; }

    function advancePhase() {
      if (!current()) return 'done';
      if (phase === 'estimate') phase = 'visual';
      else if (phase === 'visual') { phase = 'check'; revealed = false; itemStartedAt = Date.now(); }
      else if (phase === 'fix') {
        idx++;
        revealed = false;
        phase = current() && current().isRecheck ? 'check' : 'estimate';
        itemStartedAt = Date.now();
      }
      return phase;
    }

    function reveal() { revealed = true; return revealed; }

    var undoStack = [];
    function cloneMap(obj) {
      var out = Object.create(null);
      Object.keys(obj).forEach(function (k) { out[k] = Object.assign({}, obj[k]); });
      return out;
    }
    function pushUndo() {
      var learnersCopy = Object.create(null);
      learners.forEach(function (c) { learnersCopy[c] = cloneMap(perLearner[c]); });
      undoStack.push({
        idx: idx, phase: phase, revealed: revealed,
        queue: queue.slice(),
        recheckCount: Object.assign(Object.create(null), recheckCount),
        perItem: cloneMap(perItem),
        perLearner: learnersCopy
      });
      if (undoStack.length > 40) undoStack.shift();
    }
    function undo() {
      if (!undoStack.length) return false;
      var snap = undoStack.pop();
      idx = snap.idx; phase = snap.phase; revealed = snap.revealed;
      queue = snap.queue; recheckCount = snap.recheckCount; perItem = snap.perItem; perLearner = snap.perLearner;
      itemStartedAt = Date.now();
      return true;
    }

    function markGroup(marksByLearner, nowMs) {
      var item = current();
      if (!item) return { action: 'done' };
      pushUndo();
      var now = typeof nowMs === 'number' ? nowMs : Date.now();
      var elapsed = Math.max(0, now - itemStartedAt);
      var allRight = true;
      learners.forEach(function (code) {
        var gotIt = !marksByLearner || marksByLearner[code] !== false;
        if (!gotIt) allRight = false;
        var lr = perLearner[code][item.key];
        if (!lr) {
          lr = { key: item.key, entry: item.entry, isFirmUp: item.isFirmUp, firstTryGotIt: gotIt, finalGotIt: gotIt, tries: 0, timeMs: elapsed };
          perLearner[code][item.key] = lr;
        }
        lr.tries += 1; lr.finalGotIt = gotIt; lr.timeMs = elapsed;
      });
      var rec = perItem[item.key];
      if (!rec) {
        rec = { key: item.key, entry: item.entry, isFirmUp: item.isFirmUp, firstTryGotIt: allRight, finalGotIt: allRight, tries: 0, rechecked: false };
        perItem[item.key] = rec;
      }
      rec.tries += 1;
      if (item.isRecheck) rec.rechecked = true;
      rec.finalGotIt = allRight;
      if (allRight) {
        idx++;
        revealed = false;
        phase = current() && current().isRecheck ? 'check' : 'estimate';
        itemStartedAt = Date.now();
        return { action: 'next', done: idx >= queue.length };
      }
      var prev = recheckCount[item.key] || 0;
      var scheduled = false;
      if (prev < MAX_RECHECKS) {
        recheckCount[item.key] = prev + 1;
        queue.splice(Math.min(queue.length, idx + 3), 0, {
          key: item.key, entry: item.entry, isFirmUp: item.isFirmUp, isRecheck: true, recheckNum: recheckCount[item.key]
        });
        scheduled = true;
      }
      phase = 'fix';
      revealed = true;
      return { action: 'fix', scheduledReturn: scheduled, done: false };
    }

    function mark(gotIt, nowMs) {
      var map = Object.create(null);
      learners.forEach(function (c) { map[c] = !!gotIt; });
      return markGroup(map, nowMs);
    }

    function summary() {
      var outcomes = Object.keys(perItem).map(function (k) { return perItem[k]; });
      var outcomesByLearner = {};
      learners.forEach(function (c) {
        outcomesByLearner[c] = Object.keys(perLearner[c]).map(function (k) { return perLearner[c][k]; });
      });
      return {
        startedAt: startedAt,
        finishedAt: Date.now(),
        learners: learners.slice(),
        outcomes: outcomes,
        outcomesByLearner: outcomesByLearner,
        firstTryRight: outcomes.filter(function (o) { return o.firstTryGotIt === true; }),
        recheckRight: outcomes.filter(function (o) { return o.firstTryGotIt === false && o.finalGotIt === true; }),
        needFirmUp: outcomes.filter(function (o) { return o.firstTryGotIt === false; }),
        taughtEntries: outcomes.map(function (o) { return o.entry; })
      };
    }

    return {
      learners: function () { return learners.slice(); },
      queue: function () { return queue.slice(); },
      index: function () { return idx; },
      phase: function () { return phase; },
      revealed: function () { return revealed; },
      current: current,
      isDone: function () { return idx >= queue.length; },
      advancePhase: advancePhase,
      reveal: reveal,
      mark: mark,
      markGroup: markGroup,
      canUndo: function () { return undoStack.length > 0; },
      undo: undo,
      summary: summary
    };
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function buildFractionResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learner);
    var title = cleanStr(o.title || 'Fraction Comparison', 80);
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var durationS = Math.max(1, Math.round(((sum.finishedAt || now.getTime()) - (sum.startedAt || now.getTime())) / 1000));
    var baseSessId = 'fraction-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'fraction-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target',
      'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'
    ];
    var lines = [header.join(',')];

    learners.forEach(function (code, li) {
      var sid = learners.length > 1 ? (baseSessId + '-s' + (li + 1)) : baseSessId;
      var items = (sum.outcomesByLearner && Array.isArray(sum.outcomesByLearner[code]))
        ? sum.outcomesByLearner[code]
        : (Array.isArray(sum.outcomes) ? sum.outcomes : []);
      items.forEach(function (it, idx) {
        var e = it.entry || {};
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'fraction-teach', 'practice', code,
          started, finished, durationS,
          idx + 1, 'manip_fraction_bars-' + String(idx + 1).padStart(2, '0'), 'manip_fraction_bars', 'Fraction Comparison', '1',
          (e.labelA || '') + ' vs ' + (e.labelB || ''), (e.labelA || '') + ' ' + (e.rel || '') + ' ' + (e.labelB || ''),
          it.finalGotIt ? 'got_it' : 'not_yet',
          it.finalGotIt ? '1' : '0',
          it.firstTryGotIt ? '1' : '0',
          Math.max(1, Number(it.tries) || 1),
          Math.max(0, Math.round(Number(it.timeMs) || 0)),
          it.isFirmUp ? 'fraction_bars;firm_up' : 'fraction_bars',
          ''
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildFractionWorksheetHtml(pairs, opts) {
    var o = opts || {};
    var list = Array.isArray(pairs) ? pairs : [];
    var title = cleanStr(o.title || 'Fraction Comparison Strip Worksheet', 120);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var blocks = list.map(function (p, idx) {
      return '<div class="item"><p class="stem"><strong>' + (idx + 1) + '.</strong> Shade both equal-whole bars, then circle <strong>&lt; &nbsp; = &nbsp; &gt;</strong>: &nbsp; ' +
        '<strong>' + escHtml(p.labelA) + '</strong> &nbsp; &#9711; &nbsp; <strong>' + escHtml(p.labelB) + '</strong></p>' +
        buildPrintableStripSvg(p) + '</div>';
    }).join('\n');
    var keyRows = list.map(function (p, idx) {
      return '<tr><td class="num">' + (idx + 1) + '</td><td><strong>' + escHtml(p.labelA + ' ' + p.rel + ' ' + p.labelB) + '</strong></td><td>' + escHtml(p.strategyTag) + '</td><td>' + escHtml(p.proof) + '</td></tr>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.3rem;margin:0 0 4px}h2{font-size:1.05rem;margin:16px 0 6px}.meta{font-size:.88rem;color:#333;margin:0 0 12px}' +
      '.item{border:1px solid #333;border-radius:8px;padding:10px 12px;margin-bottom:10px;break-inside:avoid}.stem{margin:0 0 6px}' +
      '.cut{border-top:2px dashed #666;margin:18px 0 10px;padding-top:10px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:7px 9px;text-align:left}th{background:#eef3f1}.num{width:2.2rem;text-align:center;font-weight:700}' +
      '@media print{body{margin:10px}.cut{page-break-before:always;border-top:none}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name:</strong> ______________________ &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Notice both strips represent the exact same 1 whole.</p>\n' +
      blocks + '\n' +
      '<div class="cut"><h2>Teacher Key &amp; Reasoning Proofs (Code names: ' + escHtml(learners) + ')</h2>\n' +
      '<table><thead><tr><th class="num">#</th><th>Answer</th><th>Strategy</th><th>Justification</th></tr></thead><tbody>\n' +
      keyRows + '\n</tbody></table></div>\n' +
      '<p class="meta">AlloFlow Packets · Offline printable fraction-strip worksheet · Zero scripts · Code names only.</p>\n' +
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

  function mount(doc, win) {
    if (!doc || !doc.getElementById('fr-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var firmUpStore = normalizeFirmUpStore(null);
    try {
      var saved = win.localStorage && win.localStorage.getItem(STORE_KEY);
      if (saved) {
        firmUpStore = normalizeFirmUpStore(safeParseJson(saved));
        if ($('fr-remember-firmup')) $('fr-remember-firmup').checked = true;
      }
    } catch (_) {}

    var presetSel = $('fr-preset');
    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.title;
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom fraction pairs (edit below)';
    presetSel.appendChild(customOpt);

    var langSelect = $('fr-home-lang');
    var bi = win.AlloPacketStationBilingual;
    function getLangPack(code) {
      if (!code || !bi) return null;
      if (typeof bi.getLanguagePack === 'function') {
        var got = bi.getLanguagePack(code);
        if (got && got.strings) return got;
      }
      return (bi.LANGUAGES && bi.LANGUAGES[code]) || (bi.WORD_SOUND_TEXT_PACKS && bi.WORD_SOUND_TEXT_PACKS[code]) || null;
    }
    if (langSelect && bi && Array.isArray(bi.ALL_LANGUAGES)) {
      bi.ALL_LANGUAGES.forEach(function (lc) {
        var pk = getLangPack(lc);
        if (!pk) return;
        var opt = doc.createElement('option');
        opt.value = pk.code || lc;
        opt.textContent = pk.name + (pk.nativeName && pk.nativeName !== pk.name ? ' (' + pk.nativeName + ')' : '');
        langSelect.appendChild(opt);
      });
    }

    function updateHint() {
      var list = parseFractionLines($('fr-pairs').value);
      $('fr-pairs-hint').textContent = list.length
        ? (list.length + ' fraction pair(s) ready with aligned SVG strips & 0–1 number lines.')
        : 'Enter pairs like 1/4 vs 1/8 (denominators 2–12).';
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('fr-firmup-banner');
      if (!box) return;
      box.hidden = !active.length;
      if (!active.length) return;
      $('fr-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' pair' : ' pairs') + ')';
      $('fr-firmup-list').textContent = active.map(function (p) { return p.labelA + ' vs ' + p.labelB; }).join(' · ');
      if ($('fr-move-days')) $('fr-move-days').value = String(firmUpStore.moveOnDays || DEFAULT_MOVE_ON_DAYS);
    }

    function persistFirmUpIfOptedIn() {
      try {
        if (!win.localStorage) return;
        if ($('fr-remember-firmup') && $('fr-remember-firmup').checked) {
          win.localStorage.setItem(STORE_KEY, JSON.stringify(firmUpStore));
        } else {
          win.localStorage.removeItem(STORE_KEY);
        }
      } catch (_) {}
    }

    presetSel.addEventListener('change', function () {
      var found = PRESETS.find(function (p) { return p.id === presetSel.value; });
      if (!found) return;
      $('fr-pairs').value = found.lines;
      updateHint();
    });
    $('fr-pairs').addEventListener('input', updateHint);
    presetSel.value = PRESETS[0].id;
    $('fr-pairs').value = PRESETS[0].lines;
    var handedLearners = parseHashLearners(win.location && win.location.hash);
    if (handedLearners.length && $('fr-learner')) {
      $('fr-learner').value = handedLearners.join(', ');
      try { if (win.history && win.history.replaceState) win.history.replaceState(null, '', String(win.location.href || '').split('#')[0]); } catch (_) {}
    }
    updateHint();
    renderFirmUpBanner();

    if ($('fr-remember-firmup')) $('fr-remember-firmup').addEventListener('change', persistFirmUpIfOptedIn);
    if ($('fr-move-days')) {
      $('fr-move-days').addEventListener('change', function () {
        firmUpStore.moveOnDays = Math.max(1, Math.min(3, Number($('fr-move-days').value) || DEFAULT_MOVE_ON_DAYS));
        persistFirmUpIfOptedIn();
      });
    }
    if ($('fr-load-firmup') && $('fr-firmup-file')) {
      $('fr-load-firmup').addEventListener('click', function () { $('fr-firmup-file').click(); });
      $('fr-firmup-file').addEventListener('change', function () {
        var f = $('fr-firmup-file').files && $('fr-firmup-file').files[0];
        $('fr-firmup-file').value = '';
        if (!f) return;
        f.text().then(function (txt) {
          var parsed = safeParseJson(txt);
          if (!parsed || parsed.kind !== FIRMUP_KIND) {
            $('fr-setup-status').textContent = 'That file is not a saved Fraction Studio firm-up file.';
            return;
          }
          firmUpStore = mergeFirmUpStores(firmUpStore, parsed);
          persistFirmUpIfOptedIn();
          renderFirmUpBanner();
          $('fr-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up pair(s)).';
        }, function () { $('fr-setup-status').textContent = 'Could not read that file.'; });
      });
    }

    var session = null;
    var activeTitle = 'Fraction Comparison';
    var waitTimer = null;
    var lastSummary = null;
    var pendingGroupMarks = Object.create(null);

    function resetGroupMarks() {
      pendingGroupMarks = Object.create(null);
      if (session) session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
    }

    function stopWaitTimer() {
      if (waitTimer) { win.clearInterval(waitTimer); waitTimer = null; }
    }

    function startWaitTimer() {
      stopWaitTimer();
      var bar = $('fr-wait-bar'), lbl = $('fr-wait-label');
      if (!bar || !lbl) return;
      var waitMs = (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.getStudioWaitMs === 'function')
        ? win.AlloPacketFamilyNote.getStudioWaitMs(doc, WAIT_MS) : WAIT_MS;
      if (waitMs <= 0) { if ($('fr-wait-wrap')) $('fr-wait-wrap').hidden = true; return; }
      var t0 = Date.now();
      bar.max = waitMs;
      bar.value = 0;
      lbl.textContent = 'Write <, =, or > on boards and explain why (' + Math.round(waitMs / 1000) + '-second guide)…';
      waitTimer = win.setInterval(function () {
        var dt = Math.min(waitMs, Date.now() - t0);
        bar.value = dt;
        if (dt >= waitMs) {
          stopWaitTimer();
          lbl.textContent = 'Boards up — press Reveal symbol & proof (R).';
        }
      }, 100);
    }

    function renderBilingualBar(ph) {
      var bar = $('fr-bilingual-bar');
      if (!bar) return;
      var code = langSelect ? String(langSelect.value || '') : '';
      var pack = getLangPack(code);
      if (!pack || !pack.strings) { bar.hidden = true; bar.textContent = ''; return; }
      var s = pack.strings;
      bar.dir = pack.dir === 'rtl' ? 'rtl' : 'ltr';
      bar.lang = pack.code || code;
      var msg = ph === 'fix' ? (s.try_again || s.intro || '') : (s.intro || s.directions_heading || '');
      bar.textContent = (pack.nativeName || pack.name) + ' — ' + msg;
      bar.hidden = !msg;
    }

    function renderGroupChips(show) {
      var host = $('fr-group-marks');
      host.replaceChildren();
      host.hidden = !show;
      if (!show || !session) return;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'fr-student-chip';
        var ok = pendingGroupMarks[code] !== false;
        btn.setAttribute('data-learner-chip', code);
        btn.setAttribute('aria-pressed', String(ok));
        btn.textContent = code + ': ' + (ok ? 'Got it' : 'Not yet');
        btn.addEventListener('click', function () {
          pendingGroupMarks[code] = !(pendingGroupMarks[code] !== false);
          renderGroupChips(true);
        });
        host.appendChild(btn);
      });
    }

    function renderLive() {
      if (!session) return;
      if (session.isDone()) { finishSession(); return; }
      var item = session.current();
      var q = session.queue();
      var ph = session.phase();
      var rev = session.revealed();
      var isMulti = session.learners().length > 1;
      var pair = item.entry;

      $('fr-progress').textContent = (session.index() + 1) + ' of ' + q.length;
      $('fr-tag').textContent = item.isRecheck ? ('Delayed return #' + item.recheckNum) : (item.isFirmUp ? '1-minute firm-up' : pair.strategyTag);
      renderBilingualBar(ph);

      $('fr-num-a').textContent = String(pair.na);
      $('fr-den-a').textContent = String(pair.da);
      $('fr-num-b').textContent = String(pair.nb);
      $('fr-den-b').textContent = String(pair.db);

      var relBox = $('fr-rel-box');
      if (rev || ph === 'fix') {
        relBox.textContent = pair.rel;
        relBox.classList.add('fr-rel-revealed');
      } else {
        relBox.textContent = '?';
        relBox.classList.remove('fr-rel-revealed');
      }

      $('fr-cue-box').textContent = (rev || ph === 'fix') ? ('Proof: ' + pair.proof) : ('Strategy cue (' + pair.strategyTag + '): ' + pair.strategyCue);

      var vis = $('fr-visual');
      vis.replaceChildren();
      if (ph === 'estimate') {
        vis.hidden = true;
      } else {
        vis.hidden = false;
        vis.appendChild(buildFractionCompareSvg(doc, pair));
      }

      $('fr-correction').hidden = ph !== 'fix';
      $('fr-wait-wrap').hidden = ph !== 'check' || rev;
      if ($('fr-undo')) $('fr-undo').hidden = !session.canUndo();

      if (ph === 'estimate') {
        stopWaitTimer(); renderGroupChips(false);
        $('fr-step-label').textContent = 'Step 1 · Estimate & Reason First (I do)';
        $('fr-prompt').textContent = 'Before seeing the bars, ask students to predict <, =, or > using the strategy cue.';
        $('fr-next-phase').hidden = false; $('fr-next-phase').textContent = 'Show aligned strips & number line (Space)';
        $('fr-reveal').hidden = true; $('fr-got-it').hidden = true; $('fr-not-yet').hidden = true;
        $('fr-save-group-turn').hidden = true;
      } else if (ph === 'visual') {
        stopWaitTimer(); renderGroupChips(false);
        $('fr-step-label').textContent = 'Step 2 · Compare Equal-Whole Strips & 0–1 Number Line (We do)';
        $('fr-prompt').textContent = 'Point out that both bars represent the same 1 whole, and locate both fractions relative to 1/2 on the number line.';
        $('fr-next-phase').hidden = false; $('fr-next-phase').textContent = 'Write symbol & justify (Space)';
        $('fr-reveal').hidden = true; $('fr-got-it').hidden = true; $('fr-not-yet').hidden = true;
        $('fr-save-group-turn').hidden = true;
      } else if (ph === 'check') {
        $('fr-step-label').textContent = item.isRecheck ? 'Delayed return · Compare & Justify (You do)' : 'Step 3 · Choose <, =, or > & Justify (You do)';
        $('fr-prompt').textContent = rev ? 'Symbol revealed. Mark Got it or Not yet.' : 'Students write <, =, or > on boards and explain their reasoning.';
        $('fr-next-phase').hidden = true;
        $('fr-reveal').hidden = rev;
        if (isMulti) {
          renderGroupChips(true);
          $('fr-got-it').hidden = false; $('fr-got-it').textContent = 'All Got it (G)';
          $('fr-not-yet').hidden = true;
          $('fr-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('fr-got-it').hidden = false; $('fr-got-it').textContent = 'Got it (G)';
          $('fr-not-yet').hidden = false;
          $('fr-save-group-turn').hidden = true;
        }
        if (!rev) startWaitTimer(); else stopWaitTimer();
      } else if (ph === 'fix') {
        stopWaitTimer(); renderGroupChips(false);
        $('fr-step-label').textContent = 'Correction · Fix a fraction misconception right away';
        $('fr-prompt').textContent = 'Trace both shaded equal-whole bars together from left to right.';
        $('fr-fix-reason').textContent = pair.proof;
        $('fr-fix-statement').textContent = pair.labelA + ' ' + pair.rel + ' ' + pair.labelB;
        $('fr-next-phase').hidden = true; $('fr-reveal').hidden = true;
        $('fr-got-it').hidden = true; $('fr-not-yet').hidden = true;
        $('fr-save-group-turn').hidden = true;
      }
    }

    function finishSession() {
      stopWaitTimer();
      doc.body.classList.remove('fr-board-mode');
      if ($('fr-board-toggle')) $('fr-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('fr-live').hidden = true;
      $('fr-done').hidden = false;
      var total = lastSummary.outcomes.length;
      $('fr-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' fraction pair' : ' fraction pairs') + ' (' + activeTitle + '). Save the CSV for Add up results or print the strip worksheet.';
      var stats = $('fr-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Fixed on delayed return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'fr-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if (lastSummary.needFirmUp.length) {
        $('fr-still-box').hidden = false;
        $('fr-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return o.entry.labelA + ' vs ' + o.entry.labelB; }).join(' · ');
      } else {
        $('fr-still-box').hidden = true;
      }
      if ($('fr-done-lesson-block')) {
        $('fr-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('fr-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('fr-group-breakdown'), lastSummary, {
          studioPage: 'packets-fraction-teach.html',
          labelOf: function (e) { return e ? (e.labelA + ' vs ' + e.labelB) : ''; },
          offlineQuizHrefOf: function (entries, code) { return buildOfflineQuizHandoffHref(code + ' — Fraction Exit Ticket', buildFractionFormLines(entries)); }
        });
      }
      $('fr-done-status').textContent = '';
    }

    $('fr-start').addEventListener('click', function () {
      var pairs = parseFractionLines($('fr-pairs').value);
      var useFirmUp = $('fr-include-firmup') && $('fr-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!pairs.length && !useFirmUp.length) {
        $('fr-setup-status').textContent = 'Enter at least one fraction pair (e.g., 1/4 vs 1/8) first.';
        return;
      }
      var sel = PRESETS.find(function (p) { return p.id === presetSel.value; });
      activeTitle = sel ? sel.title : 'Fraction Comparison';
      session = createFractionSession(pairs, { firmUpEntries: useFirmUp, learners: parseLearnerCodes($('fr-learner').value) });
      resetGroupMarks();
      $('fr-setup-status').textContent = '';
      $('fr-setup').hidden = true;
      $('fr-done').hidden = true;
      $('fr-live').hidden = false;
      renderLive();
    });

    function downloadSheet(list, statusEl) {
      var pairs = list && list.length ? list : parseFractionLines($('fr-pairs').value);
      if (!pairs.length) { if (statusEl) statusEl.textContent = 'Enter at least one fraction pair first.'; return; }
      var html = buildFractionWorksheetHtml(pairs, { title: activeTitle, learners: $('fr-learner').value });
      var name = 'Packets-fraction-strips-worksheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready fraction-strip worksheet).';
    }
    $('fr-print-sheet').addEventListener('click', function () { downloadSheet(null, $('fr-setup-status')); });
    $('fr-done-sheet').addEventListener('click', function () { downloadSheet(lastSummary && lastSummary.taughtEntries, $('fr-done-status')); });
    if ($('fr-done-family-note')) {
      $('fr-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var pairs = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseFractionLines($('fr-pairs').value);
        var name = 'Packets-fraction-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Fraction Comparison & Equivalence',
          items: pairs.map(function (p) { return { primary: p.labelA + ' ' + p.rel + ' ' + p.labelB, secondary: p.strategy }; }),
          homeTip: 'While cooking or sharing snacks, ask: if we cut the same sandwich into 4 pieces vs. 8 pieces, which pieces are bigger?',
          homeLang: langSelect ? String(langSelect.value || '') : '',
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('fr-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }

    function copyFormLinesFor(list, statusEl) {
      var pairs = list && list.length ? list : parseFractionLines($('fr-pairs').value);
      var text = buildFractionFormLines(pairs);
      if (!text) { if (statusEl) statusEl.textContent = 'Enter at least one fraction pair first.'; return; }
      var doneMsg = 'Copied ' + pairs.length + ' auto-graded Google Form questions — paste into Google Drive & Forms Delivery (packets-drive.html) to build a quiz.';
      copyTextOffline(doc, win, text, function () {
        if (statusEl) statusEl.textContent = doneMsg;
      }, function () {
        downloadBlob(doc, win, 'Packets-fraction-form-quiz-' + todayIso() + '.txt', text + '\n', 'text/plain;charset=utf-8');
        if (statusEl) statusEl.textContent = 'Downloaded Google Form quiz lines (.txt) — paste into packets-drive.html.';
      });
    }
    if ($('fr-copy-form-lines')) $('fr-copy-form-lines').addEventListener('click', function () { copyFormLinesFor(null, $('fr-setup-status')); });
    if ($('fr-done-copy-form')) $('fr-done-copy-form').addEventListener('click', function () { copyFormLinesFor(lastSummary && lastSummary.taughtEntries, $('fr-done-status')); });
    function openDriveForm(list, statusEl) {
      var pairs = list && list.length ? list : parseFractionLines($('fr-pairs').value);
      var href = buildDriveFormHandoffHref(activeTitle + ' Quick Check', buildFractionFormLines(pairs));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one fraction pair first.'; return; }
      win.location.href = href;
    }
    if ($('fr-open-form-drive')) $('fr-open-form-drive').addEventListener('click', function () { openDriveForm(null, $('fr-setup-status')); });
    if ($('fr-done-open-form')) $('fr-done-open-form').addEventListener('click', function () { openDriveForm(lastSummary && lastSummary.taughtEntries, $('fr-done-status')); });
    function openOfflineQuiz(list, statusEl, suffix) {
      var pairs = list && list.length ? list : parseFractionLines($('fr-pairs').value);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Exit Ticket'), buildFractionFormLines(pairs));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one fraction pair first.'; return; }
      win.location.href = href;
    }
    if ($('fr-open-offline-quiz')) $('fr-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('fr-setup-status'), ' Exit Ticket'); });
    if ($('fr-done-offline-quiz')) $('fr-done-offline-quiz').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      openOfflineQuiz(missed || (lastSummary && lastSummary.taughtEntries), $('fr-done-status'), missed ? ' Firm-Up Exit Ticket' : ' Exit Ticket');
    });

    $('fr-next-phase').addEventListener('click', function () { if (session) { session.advancePhase(); resetGroupMarks(); renderLive(); } });
    $('fr-reveal').addEventListener('click', function () { if (session) { session.reveal(); renderLive(); } });
    $('fr-got-it').addEventListener('click', function () { if (session) { session.mark(true); resetGroupMarks(); renderLive(); } });
    $('fr-not-yet').addEventListener('click', function () { if (session) { session.mark(false); resetGroupMarks(); renderLive(); } });
    $('fr-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      session.markGroup(pendingGroupMarks); resetGroupMarks(); renderLive();
    });
    $('fr-fix-continue').addEventListener('click', function () { if (session) { session.advancePhase(); resetGroupMarks(); renderLive(); } });
    if ($('fr-undo')) {
      $('fr-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); }
      });
    }
    $('fr-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('fr-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('fr-board-mode');
      $('fr-live').hidden = true; $('fr-setup').hidden = false;
    });
    $('fr-teach-again').addEventListener('click', function () {
      $('fr-done').hidden = true; $('fr-setup').hidden = false;
    });
    if ($('fr-reteach-missed')) {
      $('fr-reteach-missed').addEventListener('click', function () {
        var missedEntries = lastSummary && Array.isArray(lastSummary.needFirmUp)
          ? lastSummary.needFirmUp.map(function (o) { return o && o.entry; }).filter(Boolean)
          : [];
        if (!missedEntries.length) return;
        session = createFractionSession(missedEntries, {
          firmUpEntries: [],
          learners: (lastSummary && Array.isArray(lastSummary.learners) && lastSummary.learners.length)
            ? lastSummary.learners.slice()
            : parseLearnerCodes($('fr-learner').value)
        });
        resetGroupMarks();
        $('fr-done').hidden = true;
        $('fr-setup').hidden = true;
        $('fr-live').hidden = false;
        renderLive();
      });
    }
    $('fr-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('fr-board-mode');
      $('fr-board-toggle').setAttribute('aria-pressed', String(on));
    });
    if ($('fr-text-size')) {
      $('fr-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('fr-text-lg');
        $('fr-text-size').setAttribute('aria-pressed', String(on));
        $('fr-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
      });
    }

    doc.addEventListener('keydown', function (ev) {
      if ($('fr-live').hidden || !session) return;
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tgt = ev.target;
      var tag = tgt && tgt.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
      var k = String(ev.key || '').toLowerCase();
      var ph = session.phase();
      if (k === 'escape' && doc.body.classList.contains('fr-board-mode')) { ev.preventDefault(); $('fr-board-toggle').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('fr-board-toggle').click(); return; }
      if (k === 'z' && session.canUndo()) { ev.preventDefault(); if (session.undo()) { resetGroupMarks(); renderLive(); } return; }
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (ph === 'estimate' || ph === 'visual' || ph === 'fix') { ev.preventDefault(); session.advancePhase(); resetGroupMarks(); renderLive(); }
      } else if (k === 'r' && ph === 'check' && !session.revealed()) {
        ev.preventDefault(); session.reveal(); renderLive();
      } else if (k === 'g' && ph === 'check') {
        ev.preventDefault(); session.mark(true); resetGroupMarks(); renderLive();
      } else if (k === 'n' && ph === 'check') {
        ev.preventDefault(); session.mark(false); resetGroupMarks(); renderLive();
      }
    });

    function currentCsv() { return buildFractionResultCsv(lastSummary, { title: activeTitle }); }
    $('fr-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-fraction-comparison-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('fr-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
    });
    $('fr-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-fraction-comparison-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('fr-send-drive').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-fraction-comparison-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('fr-save-firmup').addEventListener('click', function () {
      var name = 'Packets-fraction-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('fr-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up pairs).';
    });
  }

  function buildFractionFormLines(pairs) {
    var list = Array.isArray(pairs) ? pairs : [];
    return list.map(function (p) {
      var syms = ['<', '=', '>'];
      var opts = syms.map(function (sym) {
        var stmt = p.labelA + ' ' + sym + ' ' + p.labelB;
        return sym === p.rel ? ('*' + stmt) : stmt;
      });
      return 'Compare ' + p.labelA + ' and ' + p.labelB + '. Which statement is true? | ' + opts.join(' | ');
    }).join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) {
    var t = encodeURIComponent(cleanStr(title || 'Fraction Comparison Quick Check', 120));
    var l = encodeURIComponent(String(linesText || '').trim());
    if (!l || l.length > 12000) return '';
    return 'packets-drive.html#form-title=' + t + '&form-lines=' + l;
  }

  function buildOfflineQuizHandoffHref(title, linesText) {
    var t = encodeURIComponent(cleanStr(title || 'Fraction Comparison Exit Ticket', 120));
    var l = encodeURIComponent(String(linesText || '').trim());
    if (!l || l.length > 12000) return '';
    return 'packets-quiz-export.html#form-title=' + t + '&form-lines=' + l;
  }

  function buildLessonBlockHandoffHref(learners) {
    var list = (Array.isArray(learners) ? learners : []).filter(function (c) { return c && c !== 'SmallGroup'; }).slice(0, 6);
    return 'packets-lesson-block.html#preset=fractions_mastery_20' + (list.length ? ('&learners=' + encodeURIComponent(list.join(','))) : '');
  }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    PRESETS: PRESETS,
    analyzePair: analyzePair,
    parseFractionLines: parseFractionLines,
    parseLearnerCodes: parseLearnerCodes,
    buildFractionCompareSvg: buildFractionCompareSvg,
    buildFractionFormLines: buildFractionFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    normalizeFirmUpStore: normalizeFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    createFractionSession: createFractionSession,
    buildFractionResultCsv: buildFractionResultCsv,
    buildFractionWorksheetHtml: buildFractionWorksheetHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketFractionTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
