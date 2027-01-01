// AlloFlow Packets: On-Screen Fraction Comparison & Equivalence Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Pure-DOM aligned equal-whole SVG fraction strips + 0-1 number lines, deterministic strategy cues,
// Small-Group scoring (1-6 code names), delayed return after 2 pairs, 2-day firm-up queue,
// standard alloflow-packet-result/1 CSV (activity: manip_fraction_bars), and zero-script printable SVG worksheet.
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction) || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var FIRMUP_KIND = 'alloflow-fraction-firmup/1';
  var STORE_KEY = 'alloflow-fraction-teach-firmup/1';
  var DEFAULT_MOVE_ON_DAYS = 2;
  var WAIT_MS = 5000;
  var MAX_PAIRS = 16;
  var MAX_RECHECKS = 2;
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
      id: 'unit_bias_g3',
      title: 'Unit Fractions & Same-Numerator Reasoning (Grade 3)',
      lines: '1/4 vs 1/8\n1/6 vs 1/3\n1/5 vs 1/2\n2/3 vs 2/5\n3/8 vs 3/4'
    },
    {
      id: 'equiv_half_g35',
      title: 'Equivalence & Benchmark to 1/2 (Grades 3–5)',
      lines: '1/2 vs 2/4\n2/3 vs 4/6\n3/8 vs 1/2\n5/8 vs 1/2\n3/4 vs 6/8'
    },
    {
      id: 'unlike_den_g46',
      title: 'Unlike Denominators & Common-Unit Reasoning (Grades 4–6)',
      lines: '2/3 vs 3/4\n2/3 vs 3/5\n5/6 vs 7/8\n4/6 vs 2/3\n3/4 vs 5/8'
    }
  ];

  function todayIso(now) { return CORE.todayIso(now); }

  function localIso(now) { return CORE.localIso(now); }

  function cleanStr(v, max) { return CORE.cleanStr(v, max || 200); }

  function escHtml(v) { return CORE.escHtml(v); }

  function safeParseJson(raw) { return CORE.safeParseJson(raw); }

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

  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }

  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  function parseHashLearners(hashStr) {
    var m = /(?:^|[#&])learners=([^&]+)/.exec(String(hashStr || ''));
    if (!m) return [];
    var decoded = '';
    try { decoded = decodeURIComponent(m[1]); } catch (_) { return []; }
    var raw = parseLearnerCodes(decoded);
    return (raw.length === 1 && raw[0] === 'SmallGroup' && !/smallgroup/i.test(decoded)) ? [] : raw;
  }

  // Pure-DOM dual SVG: aligned equal-whole fraction bars + 0-1 number line (zero innerHTML)
  function buildFractionCompareSvg(doc, pair, opts) {
    var cvd = isCvdActive(doc, opts);
    var svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 600 185');
    svg.setAttribute('class', 'fr-visual-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('aria-label', 'Aligned fraction strips and 0 to 1 number line comparing ' + pair.labelA + ' and ' + pair.labelB);
    if (cvd) svg.setAttribute('data-cvd-palette', 'okabe-ito');

    var x0 = 72, barW = 492;
    function addEl(tag, attrs, text, parent) {
      var el = doc.createElementNS(SVG_NS, tag);
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
      if (text != null) el.textContent = String(text);
      (parent || svg).appendChild(el);
      return el;
    }

    if (cvd) {
      var defs = addEl('defs', {});
      var patA = addEl('pattern', { id: 'fr-cvd-hatch-a', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, null, defs);
      addEl('rect', { width: 8, height: 8, fill: OKABE_ITO.sky }, null, patA);
      addEl('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: OKABE_ITO.blue, 'stroke-width': 4 }, null, patA);
      var patB = addEl('pattern', { id: 'fr-cvd-hatch-b', width: 8, height: 8, patternUnits: 'userSpaceOnUse' }, null, defs);
      addEl('rect', { width: 8, height: 8, fill: '#FFF4D6' }, null, patB);
      addEl('rect', { x: 1, y: 1, width: 3.5, height: 3.5, fill: OKABE_ITO.orange }, null, patB);
      addEl('rect', { x: 4.5, y: 4.5, width: 3, height: 3, fill: OKABE_ITO.vermillion }, null, patB);
    }

    function drawStrip(y, n, d, fillColor, label, strokeColor, dash) {
      addEl('text', { x: 34, y: y + 20, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: cvd ? strokeColor : '#163531', 'font-family': 'system-ui, sans-serif' }, label);
      var segW = barW / d;
      for (var i = 0; i < d; i++) {
        var rAttrs = {
          x: (x0 + i * segW).toFixed(2),
          y: y,
          width: segW.toFixed(2),
          height: 34,
          fill: i < n ? fillColor : '#ffffff',
          stroke: strokeColor || '#124e45',
          'stroke-width': cvd ? 2.4 : 2
        };
        if (dash) rAttrs['stroke-dasharray'] = dash;
        addEl('rect', rAttrs);
      }
    }

    drawStrip(16, pair.na, pair.da, cvd ? 'url(#fr-cvd-hatch-a)' : '#6ee7b7', pair.labelA, cvd ? OKABE_ITO.blue : '#124e45', '');
    drawStrip(64, pair.nb, pair.db, cvd ? 'url(#fr-cvd-hatch-b)' : '#fde68a', pair.labelB, cvd ? OKABE_ITO.vermillion : '#124e45', cvd ? '5 2' : '');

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

    // Plot both fractions on the aligned number line (retain 2 circle markers for contract parity)
    var pxA = x0 + (pair.na / pair.da) * barW;
    var pxB = x0 + (pair.nb / pair.db) * barW;
    addEl('circle', { cx: pxA.toFixed(2), cy: ly - 10, r: 7, fill: cvd ? OKABE_ITO.blue : '#059669', stroke: cvd ? '#003B5C' : '#064e3b', 'stroke-width': cvd ? 2.4 : 2 });
    addEl('text', { x: pxA.toFixed(2), y: ly - 22, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: cvd ? '#004C7A' : '#065f46', 'font-family': 'system-ui, sans-serif' }, pair.labelA);
    var dotBAttrs = { cx: pxB.toFixed(2), cy: ly + 10, r: 7, fill: cvd ? OKABE_ITO.vermillion : '#d97706', stroke: cvd ? '#5C2200' : '#78350f', 'stroke-width': cvd ? 2.4 : 2 };
    if (cvd) dotBAttrs['stroke-dasharray'] = '3 1.5';
    addEl('circle', dotBAttrs);
    addEl('text', { x: pxB.toFixed(2), y: ly + 42, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: cvd ? '#8C3B00' : '#92400e', 'font-family': 'system-ui, sans-serif' }, pair.labelB);

    return svg;
  }

  function buildPrintableStripSvg(pair, useCvd) {
    var x0 = 56, barW = 520;
    function strip(y, d, label, strokeColor, dash) {
      var sw = barW / d, out = '<text x="26" y="' + (y + 18) + '" text-anchor="middle" font-size="14" font-weight="700">' + escHtml(label) + '</text>';
      for (var i = 0; i < d; i++) {
        out += '<rect x="' + (x0 + i * sw).toFixed(1) + '" y="' + y + '" width="' + sw.toFixed(1) + '" height="26" fill="#fff" stroke="' + strokeColor + '" stroke-width="' + (useCvd ? '2.2' : '1.8') + '"' + (dash ? (' stroke-dasharray="' + dash + '"') : '') + '/>';
      }
      return out;
    }
    return '<svg viewBox="0 0 600 84" width="100%" height="74" role="img" focusable="false" aria-label="Fraction strip comparison for ' + escHtml(pair.labelA) + ' and ' + escHtml(pair.labelB) + '">' +
      strip(8, pair.da, pair.labelA, useCvd ? OKABE_ITO.blue : '#124e45', '') +
      strip(44, pair.db, pair.labelB, useCvd ? OKABE_ITO.vermillion : '#124e45', useCvd ? '5 2' : '') +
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
        items[p.key] = Object.assign({}, p, { firstTryDays: Array.from(new Set(days)).sort(),
          lastMiss: /^\d{4}-\d{2}-\d{2}$/.test(it.lastMiss) ? it.lastMiss : '', active: it.active !== false });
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
    var st = normalizeFirmUpStore(store);
    var o = opts || {};
    var day = /^\d{4}-\d{2}-\d{2}$/.test(String(o.day || '')) ? String(o.day) : todayIso();
    var moveDays = Math.max(1, Math.min(3, Math.floor(Number(o.moveOnDays || st.moveOnDays) || DEFAULT_MOVE_ON_DAYS)));
    st.moveOnDays = moveDays;
    (Array.isArray(outcomes) ? outcomes : []).forEach(function (out) {
      if (!out || !out.entry || !out.entry.key) return;
      var k = out.entry.key;
      if (out.firstTryGotIt === false) {
        st.items[k] = Object.assign({}, out.entry, { firstTryDays: [], lastMiss: day, active: true });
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
    return mathDI.createModelSession(pairs, opts, {
      model: 'estimate', guided: 'visual', key: function (pair) { return pair.key; }, showGuided: true,
      parseLearners: parseLearnerCodes, maxRechecks: MAX_RECHECKS
    });
  }

  function csvCell(v) { return CORE.csvCell(v); }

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
          (it.isFirmUp ? 'fraction_bars;firm_up' : 'fraction_bars') + ';' + mathDI.supports(it),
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
    var useCvd = !!o.cvdPalette;
    var blocks = list.map(function (p, idx) {
      return '<div class="item"><p class="stem"><strong>' + (idx + 1) + '.</strong> Shade both equal-whole bars, then circle <strong>&lt; &nbsp; = &nbsp; &gt;</strong>: &nbsp; ' +
        '<strong>' + escHtml(p.labelA) + '</strong> &nbsp; &#9711; &nbsp; <strong>' + escHtml(p.labelB) + '</strong></p>' +
        buildPrintableStripSvg(p, useCvd) + '</div>';
    }).join('\n');
    var keyRows = list.map(function (p, idx) {
      return '<tr><td class="num">' + (idx + 1) + '</td><td><strong>' + escHtml(p.labelA + ' ' + p.rel + ' ' + p.labelB) + '</strong></td><td>' + escHtml(p.strategyTag) + '</td><td>' + escHtml(p.proof) + '</td></tr>';
    }).join('\n');
    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] .item{border:2px solid #0072B2}' +
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] .cut{border-top:2px dashed #D55E00}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.3rem;margin:0 0 4px}h2{font-size:1.05rem;margin:16px 0 6px}.meta{font-size:.88rem;color:#333;margin:0 0 12px}' +
      '.item{border:1px solid #333;border-radius:8px;padding:10px 12px;margin-bottom:10px;break-inside:avoid}.stem{margin:0 0 6px}' +
      '.cut{border-top:2px dashed #666;margin:18px 0 10px;padding-top:10px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:7px 9px;text-align:left}th{background:#eef3f1}.num{width:2.2rem;text-align:center;font-weight:700}' +
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors: active){body,table,th,td,article,section,div{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}th,td,article,section,div{border-color:#000;background:#fff;color:#000}.cut{page-break-before:always;border-top:none}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name:</strong> ______________________ &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Notice both strips represent the exact same 1 whole.</p>\n' +
      blocks + '\n' +
      '<div class="cut"><h2>Teacher Key &amp; Reasoning Proofs (Code names: ' + escHtml(learners) + ')</h2>\n' +
      '<table aria-label="Fraction comparison teacher key"><thead><tr><th scope="col" class="num">#</th><th scope="col">Answer</th><th scope="col">Strategy</th><th scope="col">Justification</th></tr></thead><tbody>\n' +
      keyRows + '\n</tbody></table></div>\n' +
      '<p class="meta">AlloFlow Packets · Offline printable fraction-strip worksheet · Zero scripts · Code names only.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }

  function copyTextOffline(doc, win, text, onOk, onFail) { return CORE.copyTextOffline(doc, win, text, onOk, onFail); }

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

    var initialPreset = CORE && CORE.initialStudioPreset
      ? CORE.initialStudioPreset(PRESETS, win.location && win.location.hash) : PRESETS[0];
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
      announce('Loaded fraction deck: ' + found.title + '.');
    });
    $('fr-pairs').addEventListener('input', updateHint);

    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && $('fr-custom-builder') && $('fr-gen-build') && $('fr-gen-next')) {
      var frGenSeed = 20261218;
      var runFracGen = function (nextVar) {
        if (nextVar) frGenSeed += 1;
        var res = diBuilder.buildFractionComparisons({
          strategy: $('fr-gen-strategy') ? $('fr-gen-strategy').value : 'contrast-mix',
          maxDenom: $('fr-gen-max-denom') ? $('fr-gen-max-denom').value : 8,
          count: $('fr-gen-count') ? $('fr-gen-count').value : 6,
          seed: frGenSeed
        });
        if (!res || !Array.isArray(res.lines) || !res.lines.length) {
          if ($('fr-gen-status')) $('fr-gen-status').textContent = 'Could not build pairs with those settings. Try a larger denominator.';
          return;
        }
        presetSel.value = '__custom__';
        $('fr-pairs').value = res.lines.join('\n');
        $('fr-pairs').dispatchEvent(new win.Event('input', { bubbles: true }));
        if ($('fr-gen-status')) $('fr-gen-status').textContent = 'Built: ' + res.summary;
        announce('Built custom fraction pairs: ' + res.summary);
      };
      $('fr-gen-build').addEventListener('click', function () { frGenSeed = 20261218; runFracGen(false); });
      $('fr-gen-next').addEventListener('click', function () { runFracGen(true); });
    }
    presetSel.value = initialPreset.id;
    $('fr-pairs').value = initialPreset.lines;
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
        var sh = typeof window !== 'undefined' ? window.AlloPacketStudioHelpers : null;
        var withinLimit = (sh && typeof sh.isFileWithinLimit === 'function')
          ? sh.isFileWithinLimit(f, 2 * 1024 * 1024)
          : (typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
        if (!withinLimit) { $('fr-setup-status').textContent = 'That firm-up file is too large (max 2 MB).'; return; }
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
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('fr-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'fr-sr-status';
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
      var btn = $('fr-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('fr-cvd-toggle')) return $('fr-cvd-toggle');
      var host = ($('fr-board-toggle') && $('fr-board-toggle').parentNode) || $('fr-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'fr-cvd-toggle';
      btn.setAttribute('data-cvd-toggle', '1');
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      btn.addEventListener('click', function () {
        applyCvdPalette(!cvdPalette);
        if (session && !session.isDone()) renderLive();
        announce(cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
      });
      host.appendChild(btn);
      applyCvdPalette(cvdPalette);
      return btn;
    }

    ensureSrStatus();
    mountCvdToggle();

    function resetGroupMarks() {
      pendingGroupMarks = Object.create(null);
      if (session) session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
    }

    function stopWaitTimer() {
      if (waitTimer) { win.clearInterval(waitTimer); waitTimer = null; }
    }
    if (win && typeof win.addEventListener === 'function') win.addEventListener('pagehide', stopWaitTimer);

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
        mathDI.groupButton(btn, code, pendingGroupMarks, session);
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
      var independent = ph === 'check' && !rev && !session.hintShown();
      var isMulti = session.learners().length > 1;
      var pair = item.entry;
      var strategy = !rev && pair.rel === '=' ? 'Compare the two amounts' : pair.strategyTag;

      $('fr-progress').textContent = (session.index() + 1) + ' of ' + q.length;
      $('fr-tag').textContent = independent && !item.isRecheck && !item.isFirmUp ? 'Your turn' : item.isRecheck ? ('Delayed return #' + item.recheckNum) : (item.isFirmUp ? '1-minute firm-up' : strategy);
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

      $('fr-cue-box').hidden = independent;
      $('fr-cue-box').textContent = independent ? '' : (rev || ph === 'fix') ? ('Proof: ' + pair.proof) : ('Strategy cue (' + strategy + '): ' + pair.strategyCue);

      var vis = $('fr-visual');
      var wasDisclosureOpen = !!(vis && vis.querySelector('details.math-model-table-disclosure[open]'));
      vis.replaceChildren();
      if (ph === 'estimate' || independent) {
        vis.hidden = true;
      } else {
        vis.hidden = false;
        vis.appendChild(buildFractionCompareSvg(doc, pair));
        var frDisc = buildFractionTableDisclosure(doc, pair, rev || ph === 'fix');
        if (frDisc) {
          if (wasDisclosureOpen) frDisc.open = true;
          vis.appendChild(frDisc);
        }
      }

      $('fr-correction').hidden = ph !== 'fix';
      $('fr-wait-wrap').hidden = ph !== 'check' || rev;
      if ($('fr-undo')) $('fr-undo').hidden = !session.canUndo();

      if (ph === 'estimate') {
        stopWaitTimer(); renderGroupChips(false);
        $('fr-step-label').textContent = 'Step 1 · Estimate & Reason First (I do)';
        $('fr-prompt').textContent = 'I compare fractions of the same whole. I look at the size of one piece and how many pieces are shaded. What do you predict?';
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
      if (mathDI) mathDI.renderSupport(doc, 'fr', session, renderLive, resetGroupMarks);
    }

    function finishSession() {
      stopWaitTimer();
      doc.body.classList.remove('fr-board-mode');
      if ($('fr-board-toggle')) $('fr-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      if (mathDI) mathDI.renderEvidence(doc, 'fr', lastSummary);
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('fr-live').hidden = true;
      $('fr-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('fr-done'), { block: 'start' });
      var total = lastSummary.outcomes.length;
      $('fr-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' fraction pair' : ' fraction pairs') + ' (' + activeTitle + '). Save the CSV for Add up results or print the strip worksheet.';
      announce('Fraction lesson complete. Taught ' + total + (total === 1 ? ' fraction pair.' : ' fraction pairs.'));
      var stats = $('fr-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Corrected on return'],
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
      session = createFractionSession(pairs, { firmUpEntries: useFirmUp, firmUpStore: firmUpStore, day: todayIso(), learners: parseLearnerCodes($('fr-learner').value) });
      resetGroupMarks();
      $('fr-setup-status').textContent = '';
      $('fr-setup').hidden = true;
      $('fr-done').hidden = true;
      $('fr-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('fr-live'), { block: 'start' });
      announce('Started live fraction lesson: ' + activeTitle + '.');
    });

    function downloadSheet(list, statusEl) {
      var pairs = list && list.length ? list : parseFractionLines($('fr-pairs').value);
      if (!pairs.length) { if (statusEl) statusEl.textContent = 'Enter at least one fraction pair first.'; return; }
      var html = buildFractionWorksheetHtml(pairs, { title: activeTitle, learners: $('fr-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-fraction-strips-worksheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready fraction-strip worksheet).';
      announce('Downloaded printable fraction worksheet ' + name + '.');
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

    $('fr-next-phase').addEventListener('click', function () {
      if (!session) return;
      var nextPh = session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Moved to ' + (nextPh === 'visual' ? 'Step 2: Aligned fraction strips and 0 to 1 number line.' : (nextPh === 'check' ? 'Step 3: Choose less than, equal, or greater than.' : 'next step.')));
    });
    $('fr-reveal').addEventListener('click', function () {
      if (!session) return;
      session.reveal();
      var cur = session.current();
      renderLive();
      announce(cur && cur.entry ? ('Revealed comparison: ' + cur.entry.labelA + ' ' + cur.entry.rel + ' ' + cur.entry.labelB + '.') : 'Revealed comparison.');
    });
    $('fr-got-it').addEventListener('click', function () {
      if (!session) return;
      session.mark(true);
      resetGroupMarks();
      renderLive();
      announce('Marked Got it.');
    });
    $('fr-not-yet').addEventListener('click', function () {
      if (!session) return;
      session.mark(false);
      resetGroupMarks();
      renderLive();
      announce('Marked Not yet. Review correction steps.');
    });
    $('fr-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      session.markGroup(pendingGroupMarks);
      resetGroupMarks();
      renderLive();
      announce('Recorded small-group marks.');
    });
    $('fr-fix-continue').addEventListener('click', function () {
      if (!session) return;
      session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Continuing to next fraction pair.');
    });
    if ($('fr-undo')) {
      $('fr-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); }
      });
    }
    $('fr-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('fr-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('fr-board-mode');
      $('fr-live').hidden = true; $('fr-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('fr-setup'), { block: 'start' });
      announce('Returned to fraction setup.');
    });
    $('fr-teach-again').addEventListener('click', function () {
      $('fr-done').hidden = true; $('fr-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('fr-setup'), { block: 'start' });
      announce('Ready to choose another fraction deck.');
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
        scrollIntoViewRespectingMotion(win, $('fr-live'), { block: 'start' });
        announce('Started re-teach session for ' + missedEntries.length + ' missed fraction pair(s).');
      });
    }
    CORE.mountShortcutToggle(doc, $('fr-board-toggle') && $('fr-board-toggle').parentNode, { toggleId: 'fr-board-toggle' });
    $('fr-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('fr-board-mode');
      $('fr-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('fr-text-size')) {
      $('fr-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('fr-text-lg');
        $('fr-text-size').setAttribute('aria-pressed', String(on));
        $('fr-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    function navigateControlGroup(tgt, key) {
      if (!tgt || typeof tgt.closest !== 'function') return false;
      var group = tgt.closest('.fr-board-tools, .fr-controls, #fr-group-marks');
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

      if (k === 'escape') {
        if (!$('fr-live').hidden && doc.body.classList.contains('fr-board-mode')) {
          ev.preventDefault();
          CORE.wireBoardEscapeFocus(doc, { toggleId: 'fr-board-toggle' });
          return;
        }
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

      if ($('fr-live').hidden || !session) return;
      var ph = session.phase();
      if (CORE.isSingleKeyDisabled(doc)) return;
      if (k === 'a' && $('fr-text-size')) { ev.preventDefault(); $('fr-text-size').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('fr-board-toggle').click(); return; }
      if (k === 'c' && $('fr-cvd-toggle')) { ev.preventDefault(); $('fr-cvd-toggle').click(); return; }
      if (k === 'z' && session.canUndo()) { ev.preventDefault(); if (session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); } return; }
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (ph === 'estimate' || ph === 'visual') { ev.preventDefault(); $('fr-next-phase').click(); }
        else if (ph === 'fix') { ev.preventDefault(); $('fr-fix-continue').click(); }
      } else if (k === 'r' && ph === 'check' && !session.revealed()) {
        ev.preventDefault(); $('fr-reveal').click();
      } else if (k === 'g' && ph === 'check') {
        ev.preventDefault(); $('fr-got-it').click();
      } else if (k === 'n' && ph === 'check') {
        ev.preventDefault(); $('fr-not-yet').click();
      }
    });

    function currentCsv() { return buildFractionResultCsv(lastSummary, { title: activeTitle }); }
    $('fr-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-fraction-comparison-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('fr-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved fraction results CSV ' + name + '.');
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
    var lines = list.map(function (p) {
      var syms = ['<', '=', '>'];
      var opts = syms.map(function (sym) {
        var stmt = p.labelA + ' ' + sym + ' ' + p.labelB;
        return sym === p.rel ? ('*' + stmt) : stmt;
      });
      return 'Compare ' + p.labelA + ' and ' + p.labelB + '. Which statement is true? | ' + opts.join(' | ');
    });
    return mathDI ? mathDI.balanceAnswers(lines) : lines.join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, "Fraction Comparison Quick Check"); }

  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, "Fraction Comparison Exit Ticket"); }

  function buildLessonBlockHandoffHref(learners) { return CORE.buildLessonBlockHandoffHref("fractions_mastery_20", learners); }

  function buildFractionTableDisclosure(doc, pair, revealAnswer) {
    var d = doc || (typeof document === 'object' ? document : null);
    if (!d || typeof d.createElement !== 'function' || !pair) return null;
    var spec = {
      kind: 'fraction-bars',
      caption: 'Fraction bars and number line table for ' + pair.labelA + ' and ' + pair.labelB,
      summary: 'Equal-whole strips comparing ' + pair.labelA + ' (' + pair.na + ' of ' + pair.da + ' equal parts) and ' +
        pair.labelB + ' (' + pair.nb + ' of ' + pair.db + ' equal parts) on a 0 to 1 number line.' +
        (revealAnswer ? (' Comparison: ' + pair.labelA + ' ' + pair.rel + ' ' + pair.labelB + '.') : ''),
      bars: [
        { label: pair.labelA, shaded: pair.na, parts: pair.da },
        { label: pair.labelB, shaded: pair.nb, parts: pair.db }
      ]
    };
    var renderer = (typeof window === 'object' && window && window.AlloPacketMathRender)
      || (typeof globalThis === 'object' && globalThis && globalThis.AlloPacketMathRender);
    if (renderer && typeof renderer.createVisualModelDisclosure === 'function') {
      return renderer.createVisualModelDisclosure(d, spec);
    }
    var details = d.createElement('details');
    details.className = 'math-model-table-disclosure';
    details.setAttribute('data-model-kind', 'fraction-bars');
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
    ['Fraction', 'Shaded pieces', 'Total equal pieces'].forEach(function (h) {
      var th = d.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = h;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    table.appendChild(thead);
    var tbody = d.createElement('tbody');
    [[pair.labelA, String(pair.na), String(pair.da)], [pair.labelB, String(pair.nb), String(pair.db)]].forEach(function (r) {
      var tr = d.createElement('tr');
      r.forEach(function (v, idx) {
        var cell = d.createElement(idx === 0 ? 'th' : 'td');
        if (idx === 0) cell.setAttribute('scope', 'row');
        cell.textContent = v;
        tr.appendChild(cell);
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
    analyzePair: analyzePair,
    parseFractionLines: parseFractionLines,
    parseLearnerCodes: parseLearnerCodes,
    buildFractionCompareSvg: buildFractionCompareSvg,
    buildFractionTableDisclosure: buildFractionTableDisclosure,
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
