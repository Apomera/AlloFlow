// On-screen Direct Instruction Math Fact Teaching Studio (packets-math-teach.html).
// Zero AI, zero network (connect-src 'none'), pure arithmetic strategy cues,
// 1-minute firm-up queue (default move-on: Got it on first try on 2 different days),
// automatic delayed return after 2 facts, standard alloflow-packet-result/1 CSV export,
// and instant Teach-First -> Quick-Check / Practice handoffs.
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction) || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var FIRMUP_KIND = 'alloflow-math-firmup/1';
  var STORE_KEY = 'alloflow-math-teach-firmup/1';
  var DEFAULT_MOVE_ON_DAYS = 2;
  var WAIT_MS = 3000;
  var MAX_TEACH_FACTS = 20;
  var MAX_RECHECKS_PER_FACT = 2;

  var OP_SYMBOL = { add: '+', sub: '\u2212', mul: '\u00d7', div: '\u00f7' };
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

  function buildPrintableA11yCss(useCvd) {
    var rules = [
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}',
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}'
    ];
    if (useCvd) {
      rules.push(
        ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}',
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}',
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}',
        ':root[data-cvd-palette="okabe-ito"] .card,:root[data-cvd-palette="okabe-ito"] .fc-card,:root[data-cvd-palette="okabe-ito"] .anchor,:root[data-cvd-palette="okabe-ito"] .cell,:root[data-cvd-palette="okabe-ito"] .routine,:root[data-cvd-palette="okabe-ito"] .tracker,:root[data-cvd-palette="okabe-ito"] .steps{border:2px solid #0072B2}',
        ':root[data-cvd-palette="okabe-ito"] .key,:root[data-cvd-palette="okabe-ito"] .fix,:root[data-cvd-palette="okabe-ito"] .desk-strip,:root[data-cvd-palette="okabe-ito"] .fc-front{border-color:#D55E00}',
        ':root[data-cvd-palette="okabe-ito"] .lang-box,:root[data-cvd-palette="okabe-ito"] .di-paper-log{border:2px solid #009E73;border-left:5px solid #0072B2;background:#F5FAFD}',
        ':root[data-cvd-palette="okabe-ito"] .tri-poly{fill:#E6F4FA;stroke:#0072B2;stroke-width:2.8}',
        ':root[data-cvd-palette="okabe-ito"] .tri-top{fill:#0072B2}',
        ':root[data-cvd-palette="okabe-ito"] .tri-op{fill:#D55E00}'
      );
    }
    return rules.join('\n');
  }

  function todayIso(now) { return CORE.todayIso(now); }

  function localIso(now) { return CORE.localIso(now); }

  function safeParseJson(raw) { return CORE.safeParseJson(raw); }

  function factAnswer(f) {
    if (!f || typeof f !== 'object') return 0;
    var a = Number(f.a) || 0;
    var b = Number(f.b) || 0;
    if (f.op === 'add') return a + b;
    if (f.op === 'sub') return a - b;
    if (f.op === 'mul') return a * b;
    if (f.op === 'div') return b ? Math.round(a / b) : 0;
    return 0;
  }

  function factExpr(f) {
    if (!f || typeof f !== 'object') return '';
    return String(f.a) + ' ' + (OP_SYMBOL[f.op] || f.op) + ' ' + String(f.b);
  }

  function factKey(f) {
    if (!f || typeof f !== 'object') return '';
    return String(f.op || '') + ':' + String(f.a) + ':' + String(f.b);
  }

  function strategyCue(f) {
    if (!f || typeof f !== 'object') return '';
    var a = Number(f.a) || 0;
    var b = Number(f.b) || 0;
    var ans = factAnswer(f);
    var expr = factExpr(f);
    if (f.op === 'add') {
      if (a === 0 || b === 0) return 'Adding 0 keeps the number the same: ' + expr + ' = ' + ans + '.';
      if (a === 1 || b === 1) return 'Count on 1 from ' + Math.max(a, b) + ' to reach ' + ans + '.';
      if (a === b) return 'Doubles fact: two equal groups of ' + a + ' make ' + ans + '.';
      if (a + b === 10) return 'Make-10 pair: ' + a + ' and ' + b + ' partner to make 10.';
      if (Math.abs(a - b) === 1) {
        var lo = Math.min(a, b);
        return 'Near double: ' + lo + ' + ' + lo + ' = ' + (lo * 2) + ', plus 1 more is ' + ans + '.';
      }
      if (a > 0 && b > 0 && a < 10 && b < 10 && ans > 10) {
        var hi = Math.max(a, b);
        var small = Math.min(a, b);
        var need = 10 - hi;
        var rem = small - need;
        return 'Make-10 bridge: take ' + need + ' from ' + small + ' to make 10 with ' + hi + ', then add ' + rem + ' to get ' + ans + '.';
      }
      if (ans < 10) return 'Count on: hold ' + Math.max(a, b) + ' in mind and count ' + Math.min(a, b) + ' more to reach ' + ans + '.';
      var ones = a % 10 + b % 10;
      var tens = a - a % 10 + b - b % 10;
      return 'Add the ones: ' + a % 10 + ' + ' + b % 10 + ' = ' + ones + '. ' +
        (ones >= 10 ? 'Trade 10 ones for a ten. ' : '') + 'Combine the parts: ' + tens + ' + ' + ones + ' = ' + ans + '.';
    }
    if (f.op === 'sub') {
      if (b === 0) return 'Taking away 0 leaves ' + a + ' unchanged.';
      if (b === 1) return 'Count back 1 from ' + a + ' to reach ' + ans + '.';
      if (a === b) return 'Any number minus itself equals 0.';
      if (a === 10) return 'Use the Make-10 partner: ' + b + ' + ' + ans + ' = 10, so 10 \u2212 ' + b + ' = ' + ans + '.';
      if (ans === b) return 'Half of a double: ' + b + ' + ' + b + ' = ' + a + ', so ' + expr + ' = ' + ans + '.';
      if (a > 10 && a < 20 && ans > 0 && ans < 10) {
        var downToTen = a - 10;
        var restSub = b - downToTen;
        return 'Bridge back through 10: ' + a + ' \u2212 ' + downToTen + ' = 10, then 10 \u2212 ' + restSub + ' = ' + ans + ' (or Think addition: ' + b + ' + ' + ans + ' = ' + a + ').';
      }
      return 'Think addition: ' + b + ' + ? = ' + a + ' \u2192 ' + b + ' + ' + ans + ' = ' + a + '.';
    }
    if (f.op === 'mul') {
      if (a === 0 || b === 0) return 'Zero groups (or groups of zero) always equal 0.';
      if (a === 1 || b === 1) return 'Multiplying by 1 keeps the number the same: ' + ans + '.';
      if (a === 2 || b === 2) {
        var o2 = a === 2 ? b : a;
        return 'Times 2 means double: ' + o2 + ' + ' + o2 + ' = ' + ans + '.';
      }
      if (a === 10 || b === 10) {
        var o10 = a === 10 ? b : a;
        return 'Times 10 means ' + o10 + ' tens, which is ' + ans + '.';
      }
      if (a === 5 || b === 5) {
        var o5 = a === 5 ? b : a;
        return 'Skip-count by 5s (or take half of ' + o5 + ' \u00d7 10 = ' + (o5 * 10) + '): ' + ans + '.';
      }
      if (a === b) return 'Square fact: a ' + a + ' by ' + a + ' array has ' + ans + ' squares.';
      if (a === 9 || b === 9) {
        var o9 = a === 9 ? b : a;
        return 'Times 9 is 1 group less than times 10: ' + o9 + ' \u00d7 10 = ' + (o9 * 10) + ', minus ' + o9 + ' = ' + ans + '.';
      }
      if (a === 4 || b === 4) {
        var o4 = a === 4 ? b : a;
        return 'Double, then double again: ' + o4 + ' \u2192 ' + (o4 * 2) + ' \u2192 ' + ans + '.';
      }
      var parts = splitRows(f);
      if (parts) return 'Split at 5: 5 × ' + b + ' = ' + parts.top + '. ' + parts.count + ' × ' + b + ' = ' + parts.bottom + '. Add ' + parts.top + ' + ' + parts.bottom + ' = ' + ans + '.';
      var part = a >= 10 ? Math.floor(a / 10) * 10 : 2;
      if (a === part) part = 10;
      return 'Break ' + a + ' rows into two sets: ' + part + ' × ' + b + ' = ' + (part * b) + ' and ' +
        (a - part) + ' × ' + b + ' = ' + ((a - part) * b) + '. Together they make ' + ans + '.';
    }
    if (f.op === 'div') {
      if (a === 0) return 'Zero shared into ' + b + ' equal groups gives 0 in each group.';
      if (b === 1) return 'Dividing by 1 leaves ' + a + ' unchanged.';
      if (a === b) return 'Any nonzero number divided by itself equals 1.';
      return 'Think multiplication: ' + b + ' \u00d7 ? = ' + a + ' \u2192 ' + b + ' \u00d7 ' + ans + ' = ' + a + '.';
    }
    return expr + ' = ' + ans + '.';
  }

  function splitRows(f) {
    if (f.op !== 'mul' || f.a < 6 || f.a > 12 || f.b < 3 || f.b > 12 || f.a === f.b ||
        f.a === 9 || f.a === 10 || [4, 5, 9, 10].indexOf(f.b) >= 0) return null;
    return { count: f.a - 5, top: 5 * f.b, bottom: (f.a - 5) * f.b };
  }

  // Prompts used before Reveal must never reuse the worked example.
  function strategyHint(f) {
    var a = f.a, b = f.b;
    if (f.op === 'mul') {
      if (a === 0 || b === 0) return 'Draw the groups. Are there any objects to count?';
      if (a === 9 || b === 9) return 'Think of ten equal groups. Take away one group.';
      if (a === 1 || b === 1) return 'Picture one group. How many objects are in that group?';
      if (splitRows(f)) return 'Find five rows of ' + b + ' first. How many more rows are left? Add the two parts.';
      if (a === b) return 'Picture a square array. How many objects in all?';
      return 'Draw equal rows. Count the objects in each row, then combine the rows.';
    }
    if (f.op === 'div') return 'Use the inverse fact. What number of groups of ' + b + ' would give ' + a + '?';
    if (f.op === 'sub') {
      if (a > 10 && a < 20 && (a - b) > 0 && (a - b) < 10) {
        return 'Bridge back through 10: take ' + (a - 10) + ' from ' + a + ' to reach 10, then take the rest. Or ask: what plus ' + b + ' makes ' + a + '?';
      }
      return 'What could you add to ' + b + ' to get back to ' + a + '?';
    }
    if (a === b) return 'Double one addend. Can you picture two matching groups?';
    if (a % 10 + b % 10 >= 10) return 'Can you make a ten with some of the ones? Then add what is left.';
    return 'Start with the greater addend. Count on by the smaller addend.';
  }

  function misconceptionFixHint(fact) {
    if (!fact || !OP_SYMBOL[fact.op]) return '';
    var a = Number(fact.a) || 0, b = Number(fact.b) || 0, op = fact.op;
    if (op === 'mul' && (a === 0 || b === 0)) return 'Watch for 0/1 swap: 0 groups of any number is always 0 (not the other number).';
    if (op === 'mul' && (a === 1 || b === 1)) return 'Watch for adding instead of multiplying: 1 group of a number keeps that same number.';
    if (op === 'add' && (a === 0 || b === 0)) return 'Watch for 0-rule swap: adding 0 leaves the number unchanged.';
    if (op === 'sub' && (b === 0 || a === b)) return 'Watch for 0-rule swap: taking away 0 leaves the same number; taking away all leaves 0.';
    if (op === 'mul' && (a === 9 || b === 9)) {
      var other = a === 9 ? b : a;
      return 'Check nine equal groups. Ten groups make ' + (other * 10) + '. Remove one group of ' + other + ' to get ' + (other * 9) + '.';
    }
    if (op === 'mul' && (a > 5 || b > 5)) return 'Watch for skip-count slip: anchor on the \u00d75 landmark first, then add the remaining equal groups.';
    if (op === 'mul') return 'Watch for adding instead of multiplying: picture equal rows of dots and double or skip-count.';
    if (op === 'div') return 'Watch for guessing: flip to multiplication — ask "What times ' + b + ' equals ' + a + '?"';
    if (op === 'sub' && a > 10 && (a - b) < 10) return 'Watch for counting-back off-by-1: bridge down to 10 first (' + a + ' \u2212 ' + (a - 10) + ' = 10), then subtract the rest.';
    if (op === 'sub') return 'Watch for counting the start number: think addition — count up from ' + b + ' to ' + a + '.';
    if (op === 'add' && a < 10 && b < 10 && (a + b) > 10) return 'Watch for counting on from the smaller number: start at ' + Math.max(a, b) + ', make 10 first, then add the rest.';
    return 'Watch for counting the starting number twice: hold ' + Math.max(a, b) + ' in your head, then count on ' + Math.min(a, b) + '.';
  }

  function buildMathFluencyGridHtml(facts, opts) {
    var list = Array.isArray(facts) ? facts.filter(function (f) { return f && OP_SYMBOL[f.op]; }).slice(0, MAX_TEACH_FACTS) : [];
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var useCvd = !!o.cvdPalette;
    var title = String(o.title || '2-Minute Partner & Self-Check Fluency Grid').trim().slice(0, 120);
    var totalCells = Math.max(12, Math.min(24, Number(o.count) || 24));
    var items = [];
    for (var i = 0; i < totalCells; i++) {
      var pickIdx = list.length >= 2 ? ((i * 3 + Math.floor(i / list.length)) % list.length) : 0;
      if (items.length && list.length >= 2 && factKey(items[items.length - 1]) === factKey(list[pickIdx])) {
        pickIdx = (pickIdx + 1) % list.length;
      }
      items.push(list[pickIdx]);
    }
    var half = Math.ceil(items.length / 2);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:10mm;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.4;color:#111;background:#fff}',
      'h1{margin:0 0 3px;font-size:1.35em}',
      '.meta{margin:0 0 8px;color:#333;font-size:.92em}',
      '.tracker{border:1.5px solid #222;border-radius:6px;padding:7px 10px;margin:0 0 10px;display:flex;flex-wrap:wrap;gap:14px;font-size:.94em}',
      '.cols{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:6px 0 12px}',
      'table{width:100%;border-collapse:collapse}',
      'th,td{border:1px solid #333;padding:6px 8px;text-align:left}',
      'th{background:#f2f2f2;font-size:.9em}',
      '.num{width:28px;text-align:center;color:#444}',
      '.expr{font-weight:700;font-size:1.06em;white-space:nowrap}',
      '.blank{width:76px}',
      '.key{border-top:2px dashed #333;margin-top:12px;padding-top:8px;break-inside:avoid;font-size:.88em}',
      '.key-grid{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:4px}',
      '.note{margin:8px 0 0;font-size:.82em;color:#444}',
      ':root{color-scheme:light}',
      buildPrintableA11yCss(useCvd),
      '@media (forced-colors: active){body,.key,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}.note{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.note{color:#000}.key,th,td,.tracker{border-color:#000;background:#fff;color:#000}}'
    ].join('\n');
    var buildColRows = function (start, end) {
      var out = [];
      for (var r = start; r < end; r++) {
        out.push('<tr><td class="num">' + (r + 1) + '</td><td class="expr">' + escHtml(factExpr(items[r])) + ' =</td><td class="blank"></td></tr>');
      }
      return out.join('\n');
    };
    var keyItems = items.map(function (f, idx) {
      return '<span><strong>' + (idx + 1) + '.</strong> ' + escHtml(String(factAnswer(f))) + '</span>';
    }).join(' ');
    return [
      '<!doctype html>',
      '<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHtml(title) + ' — AlloFlow Packets</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main data-mt-fluency-grid="1">',
      '<h1>' + escHtml(title) + '</h1>',
      '<p class="meta">Code name: ______________________ &nbsp;|&nbsp; Date: ____________ &nbsp;|&nbsp; Fold bottom key under before starting. Practice accurately first, then try to beat Round 1 in Round 2!</p>',
      '<div class="tracker"><span><strong>Round 1 (2 min):</strong> ____ / ' + items.length + '</span><span><strong>Round 2 (2 min):</strong> ____ / ' + items.length + '</span><span><strong>Strategy to remember:</strong> _______________________</span></div>',
      '<div class="cols">',
      '<table aria-label="Math facts practice column 1"><thead><tr><th scope="col" class="num">#</th><th scope="col">Fact</th><th scope="col" class="blank">Answer</th></tr></thead><tbody>' + buildColRows(0, half) + '</tbody></table>',
      '<table aria-label="Math facts practice column 2"><thead><tr><th scope="col" class="num">#</th><th scope="col">Fact</th><th scope="col" class="blank">Answer</th></tr></thead><tbody>' + buildColRows(half, items.length) + '</tbody></table>',
      '</div>',
      '<section class="key" data-mt-fluency-key="1"><strong>Partner / Teacher Answer Key (fold back during drill):</strong><div class="key-grid">' + keyItems + '</div></section>',
      '<p class="note">AlloFlow Packets · Offline Math Fluency Practice Grid · Zero scripts · Zero AI · Code names only.</p>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function normalizeFirmUpStore(raw) {
    var base = { kind: FIRMUP_KIND, version: 1, moveOnDays: DEFAULT_MOVE_ON_DAYS, facts: {} };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    if (raw.kind && raw.kind !== FIRMUP_KIND) return base;
    var days = Math.round(Number(raw.moveOnDays) || DEFAULT_MOVE_ON_DAYS);
    base.moveOnDays = Math.max(1, Math.min(3, days));
    if (raw.facts && typeof raw.facts === 'object' && !Array.isArray(raw.facts)) {
      Object.keys(raw.facts).forEach(function (k) {
        var rec = raw.facts[k];
        if (!rec || typeof rec !== 'object' || !rec.fact || !OP_SYMBOL[rec.fact.op]) return;
        var a = Number(rec.fact.a), b = Number(rec.fact.b);
        if (!Number.isFinite(a) || !Number.isFinite(b)) return;
        var cleanFact = { a: a, b: b, op: rec.fact.op };
        var key = factKey(cleanFact);
        var gotDays = Array.isArray(rec.daysGotIt)
          ? rec.daysGotIt.filter(function (d) { return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d); }).slice(-5)
          : [];
        base.facts[key] = {
          fact: cleanFact,
          status: rec.status === 'mastered' ? 'mastered' : 'firm_up',
          daysGotIt: gotDays,
          updated: typeof rec.updated === 'string' ? rec.updated : ''
        };
      });
    }
    return base;
  }

  function activeFirmUpFacts(store) {
    var norm = normalizeFirmUpStore(store);
    return Object.keys(norm.facts).map(function (k) { return norm.facts[k]; })
      .filter(function (r) { return r.status === 'firm_up'; })
      .map(function (r) { return r.fact; });
  }

  function masteredFirmUpFacts(store) {
    var norm = normalizeFirmUpStore(store);
    return Object.keys(norm.facts).map(function (k) { return norm.facts[k]; })
      .filter(function (r) { return r.status === 'mastered'; })
      .map(function (r) { return r.fact; });
  }

  function exportFirmUpStoreJson(store) {
    var norm = normalizeFirmUpStore(store);
    return JSON.stringify(norm, null, 2) + '\n';
  }

  function mergeFirmUpStores(existingStore, rawIncoming) {
    var parsed = typeof rawIncoming === 'string' ? safeParseJson(rawIncoming) : rawIncoming;
    if (!parsed || typeof parsed !== 'object' || parsed.kind !== FIRMUP_KIND) {
      return { ok: false, error: 'That file is not a Math Teaching Studio firm-up (.json) file.' };
    }
    var base = normalizeFirmUpStore(existingStore);
    var inc = normalizeFirmUpStore(parsed);
    var added = 0;
    Object.keys(inc.facts).forEach(function (k) {
      var incomingRec = inc.facts[k];
      if (!incomingRec || !incomingRec.fact || !OP_SYMBOL[incomingRec.fact.op]) return;
      var curRec = base.facts[k];
      if (!curRec) {
        if (Object.keys(base.facts).length >= 120) return;
        base.facts[k] = {
          fact: { a: incomingRec.fact.a, b: incomingRec.fact.b, op: incomingRec.fact.op },
          status: incomingRec.status === 'mastered' ? 'mastered' : 'firm_up',
          daysGotIt: incomingRec.daysGotIt.slice(0, 5),
          updated: incomingRec.updated || ''
        };
        added += 1;
        return;
      }
      var days = curRec.daysGotIt.slice();
      incomingRec.daysGotIt.forEach(function (d) {
        if (days.indexOf(d) < 0 && days.length < 5) days.push(d);
      });
      days.sort();
      var isMastered = curRec.status === 'mastered' || incomingRec.status === 'mastered' || days.length >= base.moveOnDays;
      var latestUpd = (incomingRec.updated && (!curRec.updated || incomingRec.updated > curRec.updated))
        ? incomingRec.updated : curRec.updated;
      base.facts[k] = {
        fact: { a: curRec.fact.a, b: curRec.fact.b, op: curRec.fact.op },
        status: isMastered ? 'mastered' : 'firm_up',
        daysGotIt: days,
        updated: latestUpd
      };
    });
    return {
      ok: true,
      store: base,
      added: added,
      firmUpCount: activeFirmUpFacts(base).length,
      masteredCount: masteredFirmUpFacts(base).length
    };
  }

  var MIXED_SCREENER_SETS = [
    {
      id: 'mix-add-sub-20',
      title: 'Mixed Add & Subtract within 20 (Placement Screener)',
      line: 'Diagnostic mix of Make-10, Doubles, Near-Doubles, and bridge subtraction within 20. Tip: turn on Quick retrieval mode below to pinpoint unknown facts fast.',
      facts: [
        { a: 6, b: 7, op: 'add' }, { a: 8, b: 5, op: 'add' }, { a: 9, b: 6, op: 'add' }, { a: 7, b: 8, op: 'add' },
        { a: 6, b: 4, op: 'add' }, { a: 8, b: 8, op: 'add' }, { a: 13, b: 7, op: 'sub' }, { a: 15, b: 8, op: 'sub' },
        { a: 14, b: 6, op: 'sub' }, { a: 12, b: 5, op: 'sub' }, { a: 10, b: 4, op: 'sub' }, { a: 17, b: 9, op: 'sub' }
      ]
    },
    {
      id: 'mix-mul-div-core',
      title: 'Mixed Multiply & Divide Core Facts (Placement Screener)',
      line: 'Diagnostic mix of high-utility multiplication and inverse division facts (×4–×9). Tip: turn on Quick retrieval mode below to pinpoint unknown facts fast.',
      facts: [
        { a: 6, b: 7, op: 'mul' }, { a: 7, b: 8, op: 'mul' }, { a: 8, b: 9, op: 'mul' }, { a: 6, b: 8, op: 'mul' },
        { a: 4, b: 7, op: 'mul' }, { a: 9, b: 6, op: 'mul' }, { a: 56, b: 7, op: 'div' }, { a: 42, b: 6, op: 'div' },
        { a: 72, b: 8, op: 'div' }, { a: 48, b: 6, op: 'div' }, { a: 28, b: 4, op: 'div' }, { a: 54, b: 9, op: 'div' }
      ]
    },
    {
      id: 'mix-all-four',
      title: 'All 4 Operations Cumulative Check-In',
      line: 'Cumulative retrieval mix across addition, subtraction, multiplication, and division. Tip: turn on Quick retrieval mode below to check retention fast.',
      facts: [
        { a: 7, b: 8, op: 'add' }, { a: 9, b: 6, op: 'add' }, { a: 14, b: 8, op: 'sub' }, { a: 13, b: 6, op: 'sub' },
        { a: 6, b: 7, op: 'mul' }, { a: 7, b: 8, op: 'mul' }, { a: 8, b: 9, op: 'mul' }, { a: 9, b: 4, op: 'mul' },
        { a: 56, b: 8, op: 'div' }, { a: 42, b: 7, op: 'div' }, { a: 63, b: 9, op: 'div' }, { a: 36, b: 4, op: 'div' }
      ]
    }
  ];

  function applyOutcomesToFirmUp(store, outcomes, opts) {
    var norm = normalizeFirmUpStore(store);
    var options = opts && typeof opts === 'object' ? opts : {};
    var day = typeof options.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(options.day) ? options.day : todayIso();
    var moveDays = options.moveOnDays ? Math.max(1, Math.min(3, Math.round(Number(options.moveOnDays)))) : norm.moveOnDays;
    norm.moveOnDays = moveDays;
    var list = Array.isArray(outcomes) ? outcomes : [];
    list.forEach(function (o) {
      if (!o || !o.fact || !OP_SYMBOL[o.fact.op]) return;
      var k = factKey(o.fact);
      var existing = norm.facts[k];
      if (!o.firstTryGotIt) {
        norm.facts[k] = {
          fact: { a: o.fact.a, b: o.fact.b, op: o.fact.op },
          status: 'firm_up',
          daysGotIt: [],
          updated: day
        };
      } else if (existing && existing.status === 'firm_up') {
        var daysList = existing.daysGotIt.slice();
        if (daysList.indexOf(day) < 0) daysList.push(day);
        existing.daysGotIt = daysList;
        existing.updated = day;
        if (daysList.length >= moveDays) existing.status = 'mastered';
      }
    });
    return norm;
  }

  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }

  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  function extractCodeNamesFromRosterText(rawText) {
    var txt = String(rawText == null ? '' : rawText).trim();
    if (!txt) return { ok: false, error: 'That roster file is empty.' };
    var rawList = [];
    var source = 'txt';
    if (txt.charAt(0) === '{' || txt.charAt(0) === '[') {
      var parsed = safeParseJson(txt);
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Choose a valid unlocked code-name roster (.txt or .json) file.' };
      }
      if ((parsed.kind && /vault|locked/i.test(String(parsed.kind))) || (parsed.ct && parsed.salt)) {
        return { ok: false, error: 'That class file is passphrase-locked. Unlock it in Make for my class first or pick an unlocked roster.' };
      }
      source = 'json';
      if (Array.isArray(parsed)) {
        parsed.forEach(function (s) {
          if (typeof s === 'string') rawList.push(s);
          else if (s && typeof s === 'object' && typeof s.code === 'string') rawList.push(s.code);
        });
      } else if (Array.isArray(parsed.students)) {
        source = 'class';
        parsed.students.forEach(function (s) {
          if (typeof s === 'string') rawList.push(s);
          else if (s && typeof s === 'object' && typeof s.code === 'string') rawList.push(s.code);
        });
      } else if (parsed.students && typeof parsed.students === 'object') {
        source = 'classroom';
        rawList = Object.keys(parsed.students);
      } else if (Array.isArray(parsed.learners)) {
        source = 'plan';
        rawList = parsed.learners;
      } else if (Array.isArray(parsed.groups)) {
        source = 'week';
        parsed.groups.forEach(function (g) {
          if (g && Array.isArray(g.learners)) rawList = rawList.concat(g.learners);
        });
      }
    } else {
      rawList = txt.split(/[\r\n,;]+/);
    }
    var seen = Object.create(null);
    var codes = [];
    for (var i = 0; i < rawList.length && codes.length < 40; i++) {
      var clean = cleanCodeName(rawList[i]);
      if (!clean || clean === 'SmallGroup') continue;
      var k = clean.toLowerCase();
      if (seen[k]) continue;
      seen[k] = true;
      codes.push(clean);
    }
    if (!codes.length) {
      return { ok: false, error: 'No student code names were found inside that roster file.' };
    }
    return { ok: true, codes: codes, source: source };
  }

  function escHtml(v) { return CORE.escHtml(v); }

  function buildMathTeachScriptHtml(facts, opts) {
    var list = Array.isArray(facts) ? facts.filter(function (f) { return f && OP_SYMBOL[f.op]; }) : [];
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var useCvd = !!o.cvdPalette;
    var title = String(o.title || 'Math Fact Direct Instruction Script').trim().slice(0, 100);
    var learners = parseLearnerCodes(Array.isArray(o.learners) ? o.learners.join(', ') : (o.learners || ''));
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.45;color:#111;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.4em}',
      '.meta{margin:0 0 10px;color:#333}',
      '.routine{margin:0 0 12px;padding:8px 10px;border:1.5px solid #222;border-radius:6px}',
      'table{width:100%;border-collapse:collapse;margin:8px 0 14px}',
      'th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top}',
      'th{background:#f2f2f2}',
      '.eq{font-weight:700;white-space:nowrap;font-size:1.05em}',
      '.tally{white-space:nowrap;font-family:monospace;text-align:center}',
      '.fix{padding:8px 10px;border:1px dashed #333;border-radius:6px}',
      '.box{padding:8px 10px;border:1px solid #333;border-radius:6px;margin:10px 0}',
      '.di-paper-log{padding:7px 10px;border:1px solid #333;border-radius:6px;margin:10px 0 4px;font-size:.92em;break-inside:avoid}',
      ':root{color-scheme:light}',
      buildPrintableA11yCss(useCvd),
      '@media (forced-colors: active){body,.box,.fix,.di-paper-log,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.box,.fix,.di-paper-log,.routine,th,td{border-color:#000;background:#fff;color:#000}}'
    ].join('\n');
    var studentCols = learners.length > 1
      ? learners.map(function (c) { return '<th scope="col">' + escHtml(c) + '</th>'; }).join('')
      : '<th scope="col">First try</th><th scope="col">Delayed return</th>';
    var bodyRows = list.map(function (f, i) {
      var eq = factExpr(f) + ' = ' + factAnswer(f);
      var cue = strategyCue(f);
      var watchFor = misconceptionFixHint(f);
      var tallyCells = learners.length > 1
        ? learners.map(function () { return '<td class="tally">[ ] +  [ ] \u2212</td>'; }).join('')
        : '<td class="tally">[ ] + &nbsp; [ ] \u2212</td><td class="tally">[ ] + &nbsp; [ ] \u2212</td>';
      return '<tr><td>' + (i + 1) + '</td><td class="eq">' + escHtml(eq) + '</td><td>' + escHtml(cue) + '<br><small><em>' + escHtml(watchFor) + '</em></small></td>' + tallyCells + '</tr>';
    }).join('\n');
    return [
      '<!doctype html>',
      '<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHtml(title) + ' — AlloFlow Packets</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main>',
      '<h1>' + escHtml(title) + '</h1>',
      '<p class="meta">Teacher desk script · ' + list.length + (list.length === 1 ? ' fact' : ' facts') + ' · Code names: ' + escHtml(learners.join(', ')) + ' · Zero AI, offline</p>',
      '<p class="routine" data-mt-desk-pacing="1"><strong>Suggested 5-minute pacing:</strong> 1 min firm-up &middot; 2 min Show/Together/Ask &middot; 1 min delayed return &middot; 1 min independent check handoff.</p>',
      '<p class="routine"><strong>3-Step Routine:</strong> (1) <strong>Show (I do):</strong> model fact, answer, and strategy. (2) <strong>Say together (We do):</strong> choral read cleanly. (3) <strong>Cover &amp; ask (You do):</strong> cover the answer, wait 3 seconds, mark <strong>+</strong> (Got it) or <strong>\u2212</strong> (Not yet).</p>',
      '<table aria-label="Math facts direct instruction desk script"><thead><tr><th scope="col">#</th><th scope="col">Fact &amp; Answer</th><th scope="col">Strategy Cue</th>' + studentCols + '</tr></thead><tbody>',
      bodyRows,
      '</tbody></table>',
      '<section class="fix"><strong>Fix a miss right away (4 steps):</strong> (1) My turn: say the full fact &amp; answer clearly. (2) Together: say it twice with the student. (3) Your turn: ask the student alone. (4) Return to every <strong>\u2212</strong> fact after 2 intervening facts and queue it for tomorrow’s 1-minute firm-up.</section>',
      (o.homeLanguages && o.homeLanguages.length && root && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.buildBilingualFamilyDiCueBlock === 'function')
        ? root.AlloPacketHandoff.buildBilingualFamilyDiCueBlock(o.homeLanguages, 'math')
        : '',
      '<div class="di-paper-log" data-di-paper-log="1"><p><strong>Quick session log</strong> &mdash; Date: ____________ &nbsp; Group / code: ________________ &nbsp; Got it (+): ____ / ____</p><p>Ask again tomorrow: ___________________________________________________________</p></div>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function resolveMathHomeBannerHtml(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var langs = Array.isArray(o.homeLanguages) ? o.homeLanguages.filter(Boolean) : [];
    var langCode = String(o.homeLang || (langs[0] || '')).trim().toLowerCase();
    var bi = o.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    if (langCode && langCode !== 'en' && bi) {
      var pack = null;
      if (typeof bi.getLanguagePack === 'function') pack = bi.getLanguagePack(langCode);
      else if (bi.LANGUAGES && bi.LANGUAGES[langCode]) pack = bi.LANGUAGES[langCode];
      if (pack) {
        var s = pack.strings || {};
        var heading = String(s.family_note_heading || s.directions_heading || pack.nativeName || pack.name || langCode).trim().slice(0, 120);
        var line = String(s.family_note || s.intro || pack.startLine || pack.sayTogether || '').trim().slice(0, 360);
        var badge = String(s.offline_badge || '').trim().slice(0, 120);
        var rtl = pack.dir === 'rtl' || !!pack.rtl;
        var label = String(pack.nativeName || pack.name || langCode).trim().slice(0, 60);
        return '<div class="lang-box"' + (rtl ? ' dir="rtl"' : '') + ' lang="' + escHtml(pack.code || langCode) + '">'
          + '<strong>' + escHtml(heading) + ' (' + escHtml(label) + '):</strong> ' + escHtml(line || 'Practice these math facts calmly together at home.')
          + (badge ? ('<br><span class="meta">' + escHtml(badge) + '</span>') : '')
          + '</div>';
      }
    }
    if (langs.length && root && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.buildBilingualFamilyDiCueBlock === 'function') {
      return root.AlloPacketHandoff.buildBilingualFamilyDiCueBlock(langs, 'math');
    }
    return '';
  }

  function resolveMathGlossaryHtml(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var langs = Array.isArray(o.homeLanguages) ? o.homeLanguages.filter(Boolean) : [];
    var langCode = String(o.homeLang || (langs[0] || '')).trim().toLowerCase();
    var bi = o.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    if (!langCode || langCode === 'en' || !bi) return '';
    if (typeof bi.buildMathGlossaryHtml === 'function') {
      return String(bi.buildMathGlossaryHtml('mt', langCode, { max: 6 }) || '');
    }
    return '';
  }

  function sanitizeFamilyLearnerLabel(raw) {
    var s = String(raw || '');
    var out = '';
    try { out = (s.normalize ? s.normalize('NFC') : s).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} .,-]+', 'gu'), ''); } catch (_) { out = s.replace(/[^\w .,-]+/g, ''); }
    return out.replace(/\s+/g, ' ').trim().slice(0, 80);
  }

  function buildFamilyTakeHomeHtml(facts, opts) {
    var list = Array.isArray(facts) ? facts.filter(function (f) { return f && OP_SYMBOL[f.op]; }) : [];
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var useCvd = !!o.cvdPalette;
    var title = String(o.title || 'Home Math Strategy Card').trim().slice(0, 120);
    var learnerLabel = sanitizeFamilyLearnerLabel(o.learner);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.45;color:#111;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.35em}',
      '.meta{margin:0 0 10px;color:#333}',
      '.steps{margin:0 0 12px;padding:8px 10px;border:1.5px solid #222;border-radius:6px}',
      '.lang-box{margin:8px 0 10px;padding:7px 10px;border:1px solid #124e45;border-radius:6px;background:#eef6f3}',
      'table{width:100%;border-collapse:collapse;margin:8px 0 12px}',
      'th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top}',
      'th{background:#f2f2f2}',
      '.eq{font-weight:700;white-space:nowrap;font-size:1.08em}',
      '.checks{white-space:nowrap;font-family:monospace;font-size:.92em}',
      '.box{padding:8px 10px;border:1px solid #333;border-radius:6px;margin:10px 0}',
      '.note{margin:8px 0 0;font-size:.86em;color:#444}',
      ':root{color-scheme:light}',
      buildPrintableA11yCss(useCvd),
      '@media (forced-colors: active){body,.box,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}.note{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.note{color:#000}.box,.steps,.lang-box,th,td{border-color:#000;background:#fff;color:#000}}'
    ].join('\n');
    var rows = list.slice(0, 12).map(function (f) {
      var eq = factExpr(f) + ' = ' + factAnswer(f);
      return '<tr><td class="eq">' + escHtml(eq) + '</td><td>' + escHtml(strategyCue(f)) + '</td><td class="checks">[ ] Day 1 &nbsp; [ ] Day 2 &nbsp; [ ] Day 3</td></tr>';
    }).join('\n');
    var bilingualBlock = resolveMathHomeBannerHtml(o) + resolveMathGlossaryHtml(o);
    return [
      '<!doctype html>',
      '<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHtml(title) + ' — AlloFlow Packets</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main data-mt-family-card="1">',
      '<h1>' + escHtml(title) + '</h1>',
      '<p class="meta">Student: ' + escHtml(learnerLabel || '____________________') + ' &middot; ' + Math.min(12, list.length) + (list.length === 1 ? ' fact' : ' facts') + ' to practice calmly at home (3–5 minutes)</p>',
      '<div class="steps"><strong>How to practice together at home (3 easy steps):</strong> (1) Cover the answer and ask the fact calmly (wait 3–5 seconds). (2) If stuck, read the <em>How to think about it</em> cue together instead of counting by ones. (3) Say the full fact aloud and check again after 2 easier facts.</div>',
      bilingualBlock,
      '<table data-mt-family-facts="1" aria-label="Family math strategy guide"><thead><tr><th scope="col">Fact</th><th scope="col">How to think about it (Strategy)</th><th scope="col">Home Practice</th></tr></thead><tbody>',
      rows,
      '</tbody></table>',
      '<p class="note">Keep practice short, encouraging, and stress-free. Zero accounts or internet needed.</p>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function buildBatchMathFamilyCardsHtml(studentSpecs, opts) {
    var specs = (Array.isArray(studentSpecs) ? studentSpecs : []).map(function (sp) {
      var valid = sp && Array.isArray(sp.facts) ? sp.facts.filter(function (f) { return f && OP_SYMBOL[f.op]; }).slice(0, 12) : [];
      if (!valid.length) return null;
      return {
        learner: sanitizeFamilyLearnerLabel(sp.learner || sp.codeName || 'Student'),
        title: String(sp.title || '').trim().slice(0, 120),
        facts: valid
      };
    }).filter(Boolean).slice(0, 24);
    if (!specs.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var useCvd = !!o.cvdPalette;
    var docTitle = String(o.title || 'Personalized Small-Group Home Math Strategy Cards').trim().slice(0, 140);
    var dateStr = String(o.date || todayIso()).trim().slice(0, 24);
    var bilingualBlock = resolveMathHomeBannerHtml(o) + resolveMathGlossaryHtml(o);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:10mm;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;line-height:1.4;color:#111;background:#fff}',
      '.card{border:1.5px solid #124e45;border-radius:8px;padding:10px 12px;margin:0 0 12px;break-inside:avoid;page-break-inside:avoid}',
      '.card:nth-of-type(2n){break-after:page;page-break-after:always}',
      '.card:last-of-type{break-after:auto;page-break-after:auto}',
      '.cut{border:0;border-top:1.5px dashed #666;margin:10px 0}',
      'h1{margin:0 0 3px;font-size:1.18em;color:#124e45}',
      '.meta{margin:0 0 7px;color:#333;font-size:.9em}',
      '.steps{margin:0 0 8px;padding:6px 8px;border:1px solid #333;border-radius:5px;font-size:.92em}',
      '.lang-box{margin:6px 0 8px;padding:6px 8px;border:1px solid #124e45;border-radius:5px;background:#eef6f3;font-size:.92em}',
      'table{width:100%;border-collapse:collapse;margin:6px 0 6px}',
      'th,td{border:1px solid #333;padding:4px 7px;text-align:left;vertical-align:top}',
      'th{background:#f2f2f2}',
      '.eq{font-weight:700;white-space:nowrap}',
      '.checks{white-space:nowrap;font-family:monospace;font-size:.88em}',
      '.note{margin:4px 0 0;font-size:.82em;color:#444}',
      ':root{color-scheme:light}',
      buildPrintableA11yCss(useCvd),
      '@media (forced-colors: active){body,.card,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}.note{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.note{color:#000}.card,.steps,.lang-box,th,td{border-color:#000;background:#fff;color:#000}}'
    ].join('\n');
    var cardsHtml = specs.map(function (sp, idx) {
      var cTitle = sp.title || (sp.learner + ' — Home Math Strategy Card');
      var rows = sp.facts.map(function (f) {
        var eq = factExpr(f) + ' = ' + factAnswer(f);
        return '<tr><td class="eq">' + escHtml(eq) + '</td><td>' + escHtml(strategyCue(f)) + '</td><td class="checks">[ ] Day 1 &nbsp; [ ] Day 2 &nbsp; [ ] Day 3</td></tr>';
      }).join('\n');
      var sep = (idx % 2 === 0 && idx < specs.length - 1) ? '\n<hr class="cut">' : '';
      return '<article class="card" data-mt-batch-family-card="1" data-mt-family-learner="' + escHtml(sp.learner) + '">\n'
        + '<h1>' + escHtml(cTitle) + '</h1>\n'
        + '<p class="meta">Student (code): <strong>' + escHtml(sp.learner) + '</strong> &middot; Date: ' + escHtml(dateStr) + ' &middot; ' + sp.facts.length + (sp.facts.length === 1 ? ' focus fact' : ' focus facts') + '</p>\n'
        + '<div class="steps"><strong>3-Step Home Practice (2–3 min):</strong> (1) Cover the answer and ask calmly (wait 3–5s). (2) Read the strategy cue together if stuck. (3) Say the full fact aloud and check again after 2 easier facts.</div>\n'
        + (bilingualBlock ? (bilingualBlock + '\n') : '')
        + '<table aria-label="Home practice math facts and strategies"><thead><tr><th scope="col">Fact</th><th scope="col">How to think about it (Strategy)</th><th scope="col">Home Practice</th></tr></thead><tbody>\n'
        + rows + '\n'
        + '</tbody></table>\n'
        + '<p class="note">AlloFlow Packets · Personalized Home Math Slip (code names only) · Zero scripts · Zero accounts · Zero AI.</p>\n'
        + '</article>' + sep;
    }).join('\n');
    return [
      '<!doctype html>',
      '<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHtml(docTitle) + ' — AlloFlow Packets</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main data-mt-batch-family-cards="1">',
      cardsHtml,
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function buildPrintableFactSvg(fact) {
    if (!fact || !OP_SYMBOL[fact.op]) return '';
    var a = Number(fact.a) || 0;
    var b = Number(fact.b) || 0;
    var parts = [];
    if (fact.op === 'add' && a >= 0 && b >= 0 && a + b > 0 && a + b <= 20) {
      var tot = a + b;
      var w = 200, h = tot > 10 ? 52 : 28;
      if (tot > 10) parts.push('<rect x="3" y="3" width="188" height="22" rx="4" fill="none" stroke="#555" stroke-width="1" stroke-dasharray="3 2"/>');
      for (var i = 0; i < tot; i++) {
        var row = Math.floor(i / 10);
        var col = i % 10;
        var cx = 13 + col * 17 + (col >= 5 ? 8 : 0);
        var cy = 14 + row * 24;
        var fill = i < a ? '#111' : '#fff';
        parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="5.5" fill="' + fill + '" stroke="#111" stroke-width="1.5"/>');
      }
      return '<svg class="fc-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" focusable="false" aria-label="Dot model for ' + escHtml(factExpr(fact)) + '">' + parts.join('') + '</svg>';
    }
    if (fact.op === 'sub' && a >= 1 && a <= 20 && b >= 0 && b <= a) {
      var ws = 200, hs = a > 10 ? 52 : 28;
      var keep = a - b;
      for (var s = 0; s < a; s++) {
        var sRow = Math.floor(s / 10);
        var sCol = s % 10;
        var scx = 13 + sCol * 17 + (sCol >= 5 ? 8 : 0);
        var scy = 14 + sRow * 24;
        var crossed = s >= keep;
        parts.push('<circle cx="' + scx + '" cy="' + scy + '" r="5.5" fill="' + (crossed ? '#fff' : '#111') + '" stroke="#111" stroke-width="1.5"/>');
        if (crossed) parts.push('<line x1="' + (scx - 5) + '" y1="' + (scy - 5) + '" x2="' + (scx + 5) + '" y2="' + (scy + 5) + '" stroke="#111" stroke-width="1.8"/>');
      }
      return '<svg class="fc-svg" viewBox="0 0 ' + ws + ' ' + hs + '" width="' + ws + '" height="' + hs + '" role="img" focusable="false" aria-label="Take-away dot model for ' + escHtml(factExpr(fact)) + '">' + parts.join('') + '</svg>';
    }
    if (fact.op === 'mul' && (a === 0 || b === 0) && a >= 0 && b >= 0 && a <= 12 && b <= 12) {
      if (a === 0) {
        return '<svg class="fc-svg" viewBox="0 0 180 40" width="180" height="40" role="img" aria-label="Zero-factor model for ' + escHtml(factExpr(fact)) + '">'
          + '<rect x="6" y="6" width="168" height="28" rx="6" fill="#fff" stroke="#111" stroke-width="1.3" stroke-dasharray="4 3"/>'
          + '<text x="90" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="#111">0 groups of ' + b + ' (empty)</text></svg>';
      }
      var zCols = Math.min(6, a);
      var zRows = Math.ceil(a / zCols);
      var zw = 8 + zCols * 28, zh = 8 + zRows * 24;
      for (var zi = 0; zi < a; zi++) {
        var zr = Math.floor(zi / zCols), zc = zi % zCols;
        var zbx = 6 + zc * 28, zby = 6 + zr * 24;
        parts.push('<rect x="' + zbx + '" y="' + zby + '" width="22" height="18" rx="3" fill="#fff" stroke="#111" stroke-width="1.2" stroke-dasharray="3 2"/>');
        parts.push('<text x="' + (zbx + 11) + '" y="' + (zby + 13) + '" text-anchor="middle" font-size="10" fill="#444">0</text>');
      }
      return '<svg class="fc-svg" viewBox="0 0 ' + zw + ' ' + zh + '" width="' + zw + '" height="' + zh + '" role="img" aria-label="Zero-factor model for ' + escHtml(factExpr(fact)) + '">' + parts.join('') + '</svg>';
    }
    if (fact.op === 'mul' && a >= 1 && b >= 1 && a <= 12 && b <= 12) {
      var step = (a > 10 || b > 10) ? 10 : 12;
      var dotR = (a > 10 || b > 10) ? 3.1 : 3.6;
      var gapX = b > 5 ? 6 : 0;
      var gapY = a > 5 ? 6 : 0;
      var wm = 16 + b * step + gapX;
      var hm = 14 + a * step + gapY;
      if (b > 5) {
        var lx = 8 + 5 * step + 1;
        parts.push('<line x1="' + lx + '" y1="4" x2="' + lx + '" y2="' + (hm - 4) + '" stroke="#555" stroke-width="1" stroke-dasharray="3 2"/>');
      }
      if (a > 5) {
        var ly = 7 + 5 * step + 1;
        parts.push('<line x1="4" y1="' + ly + '" x2="' + (wm - 4) + '" y2="' + ly + '" stroke="#555" stroke-width="1" stroke-dasharray="3 2"/>');
      }
      for (var r = 0; r < a; r++) {
        for (var c = 0; c < b; c++) {
          var mcx = 12 + c * step + (c >= 5 ? gapX : 0);
          var mcy = 11 + r * step + (r >= 5 ? gapY : 0);
          parts.push('<circle cx="' + mcx + '" cy="' + mcy + '" r="' + dotR + '" fill="#111"/>');
        }
      }
      return '<svg class="fc-svg" viewBox="0 0 ' + wm + ' ' + hm + '" width="' + wm + '" height="' + hm + '" role="img" focusable="false" aria-label="Array model for ' + escHtml(factExpr(fact)) + '">' + parts.join('') + '</svg>';
    }
    if (fact.op === 'div' && a >= 1 && b >= 1 && b <= 12 && a % b === 0 && (a / b) <= 12) {
      var q = Math.round(a / b);
      var cols = Math.min(6, b);
      var rows = Math.ceil(b / cols);
      var innerC = q > 10 ? 6 : 5;
      var boxW = q > 10 ? 38 : 34, boxH = 26, pad = 6;
      var wd = pad + cols * (boxW + pad);
      var hd = pad + rows * (boxH + pad);
      for (var g = 0; g < b; g++) {
        var gr = Math.floor(g / cols), gc = g % cols;
        var bx = pad + gc * (boxW + pad), by = pad + gr * (boxH + pad);
        parts.push('<rect x="' + bx + '" y="' + by + '" width="' + boxW + '" height="' + boxH + '" rx="4" fill="#fff" stroke="#111" stroke-width="1.2"/>');
        for (var d = 0; d < q; d++) {
          var dcx = bx + 5.5 + (d % innerC) * 5.2;
          var dcy = by + 9 + Math.floor(d / innerC) * 9;
          parts.push('<circle cx="' + dcx + '" cy="' + dcy + '" r="2" fill="#111"/>');
        }
      }
      return '<svg class="fc-svg" viewBox="0 0 ' + wd + ' ' + hd + '" width="' + wd + '" height="' + hd + '" role="img" focusable="false" aria-label="Equal-groups model for ' + escHtml(factExpr(fact)) + '">' + parts.join('') + '</svg>';
    }
    return '';
  }

  function buildMathFlashcardsHtml(facts, opts) {
    var list = Array.isArray(facts) ? facts.filter(function (f) { return f && OP_SYMBOL[f.op]; }) : [];
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var useCvd = !!o.cvdPalette;
    var title = String(o.title || 'Math Strategy Flashcards').trim().slice(0, 120);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:10mm;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;line-height:1.38;color:#111;background:#fff}',
      'h1{margin:0 0 3px;font-size:1.3em}',
      '.meta{margin:0 0 10px;color:#333;font-size:.9em}',
      '.fc-list{display:flex;flex-direction:column;gap:8px}',
      '.fc-card{display:grid;grid-template-columns:1fr 1.35fr;border:1.5px solid #111;border-radius:6px;break-inside:avoid;page-break-inside:avoid;min-height:104px}',
      '.fc-front{padding:12px 14px;border-right:1.5px dashed #444;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}',
      '.fc-num{font-size:.78em;color:#444;margin-bottom:4px}',
      '.fc-q{font-size:1.85em;font-weight:700;letter-spacing:.02em}',
      '.fc-back{padding:10px 12px;display:flex;flex-direction:column;justify-content:center;gap:5px}',
      '.fc-ans{font-size:1.25em;font-weight:700}',
      '.fc-cue{font-size:.9em;color:#222}',
      '.fc-svg{max-width:100%;height:auto;display:block;margin-top:2px}',
      ':root{color-scheme:light}',
      buildPrintableA11yCss(useCvd),
      '@media (forced-colors: active){body,.fc,.fc-card{background:Canvas;color:CanvasText;border-color:CanvasText}.fc-cue{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.fc-cue{color:#000}.fc,.fc-card,.fc-front{border-color:#000;background:#fff;color:#000}}'
    ].join('\n');
    var cards = list.slice(0, MAX_TEACH_FACTS).map(function (f, idx) {
      var expr = factExpr(f);
      var ans = factAnswer(f);
      var svg = buildPrintableFactSvg(f);
      return '<article class="fc-card" data-mt-flashcard="1">'
        + '<div class="fc-front"><span class="fc-num">Card ' + (idx + 1) + ' &middot; Fold on dashed line</span><div class="fc-q">' + escHtml(expr + ' = ?') + '</div></div>'
        + '<div class="fc-back"><div class="fc-ans">' + escHtml(expr + ' = ' + ans) + '</div><div class="fc-cue">' + escHtml(strategyCue(f)) + '</div>' + svg + '</div>'
        + '</article>';
    }).join('\n');
    return [
      '<!doctype html>',
      '<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHtml(title) + ' — AlloFlow Packets</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main data-mt-flashcards-sheet="1">',
      '<h1>' + escHtml(title) + '</h1>',
      '<p class="meta">Cut along solid outer borders and fold each strip on the dashed center line (' + Math.min(MAX_TEACH_FACTS, list.length) + ' cards). Zero AI, offline.</p>',
      '<div class="fc-list">',
      cards,
      '</div>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function buildMathStrategyPosterHtml(facts, opts) {
    var list = Array.isArray(facts) ? facts.filter(function (f) { return f && OP_SYMBOL[f.op]; }) : [];
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var useCvd = !!o.cvdPalette;
    var title = String(o.title || 'Derived Math Fact Strategy Anchor Poster').trim().slice(0, 120);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:10mm;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.38;color:#111;background:#fff}',
      'h1{margin:0 0 3px;font-size:1.35em}',
      'h2{margin:10px 0 5px;font-size:1.05em}',
      '.meta{margin:0 0 10px;color:#333;font-size:.9em}',
      '.anchors{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}',
      '.anchor{border:1.5px solid #222;border-radius:6px;padding:7px 9px;break-inside:avoid}',
      '.anchor-title{font-weight:700;margin:0 0 3px;font-size:1em}',
      '.anchor-rule{margin:0 0 5px;font-size:.9em;color:#222}',
      '.anchor-svg{display:flex;justify-content:center;margin:2px 0}',
      '.desk-strip{border:1.5px dashed #333;border-radius:6px;padding:8px 10px;break-inside:avoid}',
      '.desk-list{display:grid;grid-template-columns:1fr 1fr;gap:5px 12px;list-style:none;padding:0;margin:6px 0 0}',
      '.desk-list li{border-bottom:1px dotted #999;padding:3px 0;font-size:.92em}',
      '.note{margin:8px 0 0;font-size:.82em;color:#444}',
      ':root{color-scheme:light}',
      buildPrintableA11yCss(useCvd),
      '@media (forced-colors: active){body,.card,.anchor,.desk-strip,.desk-list li{background:Canvas;color:CanvasText;border-color:CanvasText}.note{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.note{color:#000}.card,.anchor,.desk-strip,.desk-list li{border-color:#000;background:#fff;color:#000}}'
    ].join('\n');
    var anchorSpecs = [
      { op: 'add', title: 'Make 10 & Near Doubles (+)', rule: 'Build to 10 first (or double the smaller number and add 1).', sample: { a: 6, b: 7, op: 'add' } },
      { op: 'sub', title: 'Bridge Back Through 10 (−)', rule: 'Subtract back to 10 first, or think: what plus the smaller makes the total?', sample: { a: 13, b: 6, op: 'sub' } },
      { op: 'mul', title: 'Split at 5 / Friendly Arrays (×)', rule: 'Break hard factors into a 5-group plus the remaining rows.', sample: { a: 6, b: 7, op: 'mul' } },
      { op: 'div', title: 'Think Multiplication / Equal Groups (÷)', rule: 'Share evenly into trays or ask: what times the divisor equals the total?', sample: { a: 24, b: 4, op: 'div' } },
    ];
    var presentOps = Object.create(null);
    list.forEach(function (f) { presentOps[f.op] = true; });
    var chosenAnchors = anchorSpecs.filter(function (sp) { return presentOps[sp.op]; });
    if (chosenAnchors.length < 2) chosenAnchors = anchorSpecs;
    var anchorHtml = chosenAnchors.map(function (sp) {
      return '<div class="anchor" data-mt-anchor-op="' + sp.op + '">'
        + '<p class="anchor-title">' + escHtml(sp.title) + '</p>'
        + '<p class="anchor-rule">' + escHtml(sp.rule) + '</p>'
        + '<div class="anchor-svg">' + buildPrintableFactSvg(sp.sample) + '</div>'
        + '</div>';
    }).join('\n');
    var deskItems = list.slice(0, 12).map(function (f) {
      return '<li><strong>' + escHtml(factExpr(f) + ' = ' + factAnswer(f)) + '</strong> &mdash; ' + escHtml(strategyCue(f)) + '</li>';
    }).join('\n');
    return [
      '<!doctype html>',
      '<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHtml(title) + ' — AlloFlow Packets</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main data-mt-strategy-poster="1">',
      '<h1>' + escHtml(title) + '</h1>',
      '<p class="meta">Small-group concrete-to-derived strategy anchors &middot; Black-and-white print-ready &middot; Zero AI, zero accounts</p>',
      '<div class="anchors">',
      anchorHtml,
      '</div>',
      '<section class="desk-strip" data-mt-desk-strip="1">',
      '<h2>Cut-Off Student Desk Strategy Strip (Current Target Facts)</h2>',
      '<ul class="desk-list">',
      deskItems,
      '</ul>',
      '</section>',
      '<p class="note">Classroom reference only; cover or remove this strip during independent fluency checks.</p>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function buildMathRecordingSheetHtml(facts, opts) {
    var list = Array.isArray(facts) ? facts.filter(function (f) { return f && OP_SYMBOL[f.op]; }).slice(0, MAX_TEACH_FACTS) : [];
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var useCvd = !!o.cvdPalette;
    var title = String(o.title || 'Board-Mode Math Response Sheet').trim().slice(0, 120);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:11mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:11mm;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;line-height:1.4;color:#111;background:#fff}',
      ':root{color-scheme:light}',
      'h1{margin:0 0 4px;font-size:1.3em}',
      '.meta{margin:0 0 10px;color:#333;font-size:.92em}',
      '.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 12px}',
      '.cell{border:1.5px solid #222;border-radius:6px;padding:8px 10px;break-inside:avoid}',
      '.prompt{font-size:1.18em;font-weight:700;margin:0 0 6px}',
      '.chk{font-size:.86em;color:#333;margin:0}',
      '.reflect{border:1px solid #333;border-radius:6px;padding:8px 10px;margin:10px 0;break-inside:avoid}',
      '.key{border-top:1.5px dashed #444;margin-top:14px;padding-top:8px;font-size:.86em;color:#333;break-inside:avoid}',
      buildPrintableA11yCss(useCvd),
      '@media (forced-colors: active){body,.cell,.reflect,.key{background:Canvas;color:CanvasText;border-color:CanvasText}.meta,.chk{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.meta,.chk,.key{color:#000}.cell,.reflect,.key{border-color:#000;background:#fff;color:#000}}'
    ].join('\n');
    var boxes = list.map(function (f, i) {
      return '<div class="cell" data-mt-record-item="1">'
        + '<p class="prompt">' + (i + 1) + '. &nbsp; ' + escHtml(factExpr(f)) + ' = ________</p>'
        + '<p class="chk">&#9744; Got it on first try &nbsp;&nbsp; &#9744; Fixed after model</p>'
        + '</div>';
    }).join('\n');
    var keyItems = list.map(function (f, i) {
      return (i + 1) + ') ' + escHtml(factExpr(f) + ' = ' + factAnswer(f));
    }).join(' &middot; ');
    return [
      '<!doctype html>',
      '<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHtml(title) + ' — AlloFlow Packets</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main data-mt-recording-sheet="1">',
      '<h1>' + escHtml(title) + '</h1>',
      '<p class="meta">Code name: _______________________ &nbsp;&nbsp; Date: ______________ &nbsp;&nbsp; Write each answer during <strong>Cover &amp; ask</strong>.</p>',
      '<div class="grid" data-mt-recording-grid="1">',
      boxes,
      '</div>',
      '<div class="reflect">',
      '<p><strong>Strategy that helped me today:</strong> &nbsp; &#9744; Make 10 &nbsp; &#9744; Near Doubles &nbsp; &#9744; Bridge Through 10 &nbsp; &#9744; Split at 5 &nbsp; &#9744; Think Multiplication</p>',
      '<p>One fact I want to practice again tomorrow: __________________________________________</p>',
      '</div>',
      '<p class="key" data-mt-recording-key="1"><strong>Teacher fold-under key (fold back before handing to student):</strong> ' + keyItems + '</p>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function buildMathFormLines(facts) {
    var list = Array.isArray(facts) ? facts.filter(function (f) { return f && OP_SYMBOL[f.op]; }) : [];
    var lines = list.map(function (f) {
      var ans = factAnswer(f);
      var cands = [];
      if (f.op === 'add') {
        cands.push(ans + 1, ans - 1, ans + 2, ans - 2, ans + 10);
      } else if (f.op === 'sub') {
        cands.push(ans + 1, ans - 1, f.a + f.b, ans + 2, ans + 10);
      } else if (f.op === 'mul') {
        cands.push(f.a + f.b, f.a * (f.b + 1), f.a * Math.max(1, f.b - 1), ans + f.b, ans + 1, ans - 1);
      } else if (f.op === 'div') {
        cands.push(ans + 1, ans - 1, f.a - f.b, ans + 2, Math.max(1, f.b));
      }
      var distractors = [];
      for (var i = 0; i < cands.length && distractors.length < 3; i++) {
        var v = Math.round(Number(cands[i]));
        if (Number.isFinite(v) && v >= 0 && v !== ans && distractors.indexOf(v) < 0) distractors.push(v);
      }
      var step = 1;
      while (distractors.length < 3) {
        if (ans + step !== ans && distractors.indexOf(ans + step) < 0) distractors.push(ans + step);
        step += 1;
      }
      return 'What is ' + factExpr(f) + '? | *' + ans + ' | ' + distractors.join(' | ');
    });
    return mathDI ? mathDI.balanceAnswers(lines) : lines.join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, "Math Facts Quick Check"); }

  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, "Math Facts Quick Check"); }

  function buildShareableTeachUrl(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var facts = Array.isArray(o.facts) ? o.facts.filter(function (f) { return f && OP_SYMBOL[f.op]; }).slice(0, MAX_TEACH_FACTS) : [];
    var parts = [];
    if (facts.length) {
      parts.push('rehearse=' + encodeURIComponent(facts.map(factExpr).join(',')));
    } else if (o.familyId) {
      parts.push('family=' + encodeURIComponent(String(o.familyId).trim().slice(0, 40)));
    }
    var codes = Array.isArray(o.learners) ? o.learners : parseLearnerCodes(o.learners);
    var cleanCodes = codes.filter(function (c) { return c && c !== 'SmallGroup'; }).slice(0, 6);
    if (cleanCodes.length) parts.push('learners=' + encodeURIComponent(cleanCodes.join(',')));
    var waitVal = String(o.waitSeconds == null ? '' : o.waitSeconds).trim();
    if (waitVal === '0' || waitVal === '5' || waitVal === '10') parts.push('wait=' + waitVal);
    var paceVal = String(o.paceMinutes == null ? '' : o.paceMinutes).trim();
    if (paceVal === '3' || paceVal === '10') parts.push('pace=' + paceVal);
    if (o.quick) parts.push('quick=1');
    return parts.length ? ('packets-math-teach.html#' + parts.join('&')) : 'packets-math-teach.html';
  }

  function classifyFactStrategy(f) {
    if (!f || !OP_SYMBOL[f.op]) return null;
    var a = Number(f.a), b = Number(f.b), op = f.op;
    if (op === 'add') {
      if (a === 0 || b === 0) return { key: 'identity', label: 'Zero & Identity Rules', studioHref: 'packets-number-line-teach.html', studioLabel: 'Model on Open Number Line' };
      if (a === b) return { key: 'doubles', label: 'Doubles Facts', studioHref: 'packets-number-line-teach.html', studioLabel: 'Model on Open Number Line' };
      if (Math.abs(a - b) === 1) return { key: 'near_doubles', label: 'Near Doubles', studioHref: 'packets-number-line-teach.html', studioLabel: 'Model on Open Number Line' };
      if (a >= 10 || b >= 10) return { key: 'place_value', label: 'Place Value & Regrouping', studioHref: 'packets-place-value-teach.html', studioLabel: 'Model in Place Value Studio' };
      if (a + b > 10) return { key: 'make_10', label: 'Make 10 / Crossing 10', studioHref: 'packets-number-line-teach.html', studioLabel: 'Model Make-10 Jumps on Number Line' };
      return { key: 'count_on', label: 'Count On / Within 10', studioHref: 'packets-number-line-teach.html', studioLabel: 'Model on Open Number Line' };
    }
    if (op === 'sub') {
      if (b === 0 || a === b) return { key: 'identity', label: 'Zero & Identity Rules', studioHref: 'packets-number-line-teach.html', studioLabel: 'Model on Open Number Line' };
      if (a > 20) return { key: 'place_value', label: 'Place Value & Regrouping', studioHref: 'packets-place-value-teach.html', studioLabel: 'Model in Place Value Studio' };
      if (a > 10 && (a - b) < 10) return { key: 'bridge_10', label: 'Bridge Back Through 10 / Think Addition', studioHref: 'packets-number-line-teach.html', studioLabel: 'Model Bridge-10 Jumps on Number Line' };
      return { key: 'think_add', label: 'Think Addition / Count Back', studioHref: 'packets-number-line-teach.html', studioLabel: 'Model on Open Number Line' };
    }
    if (op === 'mul') {
      if (a === 0 || b === 0 || a === 1 || b === 1) return { key: 'identity', label: 'Zero & Identity Rules', studioHref: 'packets-area-model-teach.html', studioLabel: 'Model in Area Model Studio' };
      if (a === b) return { key: 'squares', label: 'Square Facts (Equal Arrays)', studioHref: 'packets-area-model-teach.html', studioLabel: 'Model Arrays in Area Model Studio' };
      if (a >= 6 || b >= 6) return { key: 'split_5', label: 'Split at 5 / Distributive Property', studioHref: 'packets-area-model-teach.html', studioLabel: 'Model Split-at-5 in Area Model Studio' };
      return { key: 'equal_groups', label: 'Skip-Counting & Equal Groups', studioHref: 'packets-area-model-teach.html', studioLabel: 'Model in Area Model Studio' };
    }
    if (op === 'div') {
      return { key: 'think_mul', label: 'Think Related Multiplication / Equal Groups', studioHref: 'packets-area-model-teach.html', studioLabel: 'Model Inverse Arrays in Area Model Studio' };
    }
    return null;
  }

  function diagnoseMathSessionStrategies(summary) {
    var fuList = summary && Array.isArray(summary.needFirmUp) ? summary.needFirmUp : [];
    if (!fuList.length) {
      return { hasInsight: false, topStrategy: '', count: 0, totalMissed: 0, summaryText: '', studioHref: '', studioLabel: '' };
    }
    var counts = Object.create(null);
    var order = [];
    fuList.forEach(function (item) {
      var cls = classifyFactStrategy(item && item.fact ? item.fact : item);
      if (!cls) return;
      if (!counts[cls.key]) {
        counts[cls.key] = { key: cls.key, label: cls.label, count: 0, studioHref: cls.studioHref, studioLabel: cls.studioLabel };
        order.push(counts[cls.key]);
      }
      counts[cls.key].count += 1;
    });
    if (!order.length) {
      return { hasInsight: false, topStrategy: '', count: 0, totalMissed: fuList.length, summaryText: '', studioHref: '', studioLabel: '' };
    }
    order.sort(function (x, y) { return (y.count - x.count) || (x.label < y.label ? -1 : 1); });
    var top = order[0];
    var learners = summary && Array.isArray(summary.learners) ? summary.learners.filter(function (c) { return c && c !== 'SmallGroup'; }) : [];
    var href = top.studioHref + (learners.length ? ('#learners=' + encodeURIComponent(learners.slice(0, 6).join(','))) : '');
    var summaryText = 'Strategy focus: ' + top.count + ' of ' + fuList.length + ' missed ' + (fuList.length === 1 ? 'fact uses ' : 'facts use ')
      + top.label + ' — consider stepping back to concrete visual modeling before re-testing.';
    return {
      hasInsight: true,
      topStrategy: top.label,
      count: top.count,
      totalMissed: fuList.length,
      summaryText: summaryText,
      studioHref: href,
      studioLabel: top.studioLabel,
    };
  }

  function buildMathInterventionBlockHref(summary, diag, opts) {
    var sum = summary && typeof summary === 'object' ? summary : null;
    if (!sum || !Array.isArray(sum.taughtFacts) || !sum.taughtFacts.length) return '';
    var d = (diag && typeof diag === 'object') ? diag : diagnoseMathSessionStrategies(sum);
    var o = opts && typeof opts === 'object' ? opts : {};
    var title = String(o.title || 'Math Fact Intervention Block').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
    var sh = String((d && d.studioHref) || '');
    var hasMulDiv = sum.taughtFacts.some(function (f) { return f && (f.op === 'mul' || f.op === 'div'); });
    var visualKey = /area-model/.test(sh) ? 'area_model'
      : /place-value/.test(sh) ? 'place_value'
      : /balance/.test(sh) ? 'balance'
      : /fraction/.test(sh) ? 'fractions'
      : /time/.test(sh) ? 'time'
      : /word-problem/.test(sh) ? 'word_problem'
      : /number-line/.test(sh) ? 'number_line'
      : (hasMulDiv ? 'area_model' : 'number_line');
    var missedExprs = Array.isArray(sum.needFirmUp) && sum.needFirmUp.length
      ? sum.needFirmUp.slice(0, 6).map(function (r) { return r.expr; })
      : sum.taughtFacts.slice(0, 6).map(factExpr);
    var focusNote = (d && d.hasInsight && d.topStrategy)
      ? ('Model ' + d.topStrategy + ' visually (' + missedExprs.join(', ') + ')')
      : ('Model visually (' + missedExprs.join(', ') + ')');
    var steps = [
      '5 | Concrete Visual Model | ' + visualKey + ' | ' + focusNote.replace(/\|/g, '-').slice(0, 160),
      '5 | Math Fact Firm-Up | math | ' + ('Re-teach & firm up: ' + missedExprs.join(', ')).replace(/\|/g, '-').slice(0, 160),
      '5 | 1-Minute Math Quick Check | math_check | Independent fluency check on today\'s facts'
    ];
    var learners = Array.isArray(sum.learners)
      ? sum.learners.filter(function (c) { return c && c !== 'SmallGroup'; }).slice(0, 6)
      : [];
    var parts = [
      'title=' + encodeURIComponent(title || 'Math Fact Intervention Block'),
      'steps=' + encodeURIComponent(steps.join('\n'))
    ];
    if (learners.length) parts.push('learners=' + encodeURIComponent(learners.join(',')));
    return 'packets-lesson-block.html#' + parts.join('&');
  }

  function buildMathTeachSummaryHtml(summary, opts) {
    if (!summary || !Array.isArray(summary.outcomes) || !summary.outcomes.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var useCvd = !!o.cvdPalette;
    var title = String(o.title || 'Math Fact Live Teaching Summary').trim().slice(0, 120);
    var dateStr = String(o.date || todayIso()).replace(/[^0-9A-Za-z -]/g, '').trim().slice(0, 24);
    var learners = Array.isArray(summary.learners) && summary.learners.length ? summary.learners : ['SmallGroup'];
    var total = summary.outcomes.length;
    var ftN = Array.isArray(summary.firstTryRight) ? summary.firstTryRight.length : 0;
    var rcN = Array.isArray(summary.recheckRight) ? summary.recheckRight.length : 0;
    var fuList = Array.isArray(summary.needFirmUp) ? summary.needFirmUp : [];
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:11mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:11mm;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;line-height:1.42;color:#111;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.35em}',
      'h2{margin:12px 0 5px;font-size:1.05em}',
      '.meta{margin:0 0 10px;color:#333;font-size:.94em}',
      '.stats{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}',
      '.stat{border:1px solid #333;border-radius:6px;padding:6px 10px;min-width:130px}',
      '.stat strong{display:block;font-size:1.15em}',
      'table{width:100%;border-collapse:collapse;margin:6px 0 12px}',
      'th,td{border:1px solid #333;padding:5px 8px;text-align:left;vertical-align:top}',
      'th{background:#f0f0f0;font-size:.92em}',
      '.eq{font-weight:700;white-space:nowrap}',
      '.di-paper-log{border:1px solid #333;border-radius:6px;padding:7px 10px;margin:10px 0 4px;font-size:.92em;break-inside:avoid}',
      '.di-paper-log p{margin:4px 0}',
      '.note{margin:8px 0 0;font-size:.85em;color:#444}',
      ':root{color-scheme:light}',
      buildPrintableA11yCss(useCvd),
      '@media (forced-colors: active){body,.di-paper-log,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}.note{color:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.note{color:#000}.di-paper-log,th,td{border-color:#000;background:#fff;color:#000}}'
    ].join('\n');

    var studentSection = '';
    if (learners.length > 1 && summary.outcomesByLearner) {
      var sRows = learners.map(function (code) {
        var rows = Array.isArray(summary.outcomesByLearner[code]) ? summary.outcomesByLearner[code] : [];
        var sFt = rows.filter(function (r) { return r.firstTryGotIt === true; }).length;
        var sRc = rows.filter(function (r) { return r.firstTryGotIt === false && r.rechecked && r.finalGotIt === true && !r.lastPrompted; }).length;
        var sFu = rows.filter(function (r) { return r.firstTryGotIt === false; }).map(function (r) { return r.expr; });
        return '<tr><td><strong>' + escHtml(code) + '</strong></td><td>' + sFt + ' / ' + rows.length + '</td><td>' + sRc + '</td><td>' + escHtml(sFu.length ? sFu.join(', ') : 'None (ready for check)') + '</td></tr>';
      }).join('\n');
      studentSection = '<h2>Per-Student Small-Group Breakdown</h2>'
        + '<table data-mt-summary-students="1" aria-label="Student math session summary"><thead><tr><th scope="col">Student code</th><th scope="col">First try</th><th scope="col">Fixed on return</th><th scope="col">Firm-up queue</th></tr></thead><tbody>'
        + sRows + '</tbody></table>';
    }

    var gradList = Array.isArray(o.graduated) ? o.graduated.filter(Boolean) : [];
    var gradHtml = gradList.length
      ? ('<p class="di-paper-log" data-mt-summary-graduated="1"><strong>Graduated from firm-up today:</strong> ' + escHtml(gradList.join(' · ')) + '</p>')
      : '';
    var diag = diagnoseMathSessionStrategies(summary);
    var diagHtml = diag.hasInsight
      ? ('<p class="di-paper-log" data-mt-summary-insight="1"><strong>' + escHtml(diag.summaryText) + '</strong></p>')
      : '';
    var factRows = summary.outcomes.map(function (item, idx) {
      var status = item.lastPrompted && item.finalGotIt ? 'Correct with help' : item.firstTryGotIt ? (item.isTransfer ? 'Transferred' : item.laterReview ? 'Retained' : 'Got it on first try') : (item.finalGotIt ? 'Corrected on return' : 'Needs firm-up');
      return '<tr><td>' + (idx + 1) + '</td><td class="eq">' + escHtml(item.expr + ' = ' + item.answer) + '</td><td>' + escHtml(strategyCue(item.fact)) + '</td><td>' + escHtml(status) + '</td></tr>';
    }).join('\n');

    return [
      '<!doctype html>',
      '<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHtml(title) + ' — AlloFlow Packets</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<main data-mt-summary-report="1">',
      '<h1>' + escHtml(title) + '</h1>',
      '<p class="meta">Date: ' + escHtml(dateStr) + ' &middot; Code names: ' + escHtml(learners.join(', ')) + ' &middot; ' + total + (total === 1 ? ' fact' : ' facts') + ' &middot; Zero AI, offline</p>',
      '<div class="stats">',
      '<div class="stat"><strong>' + ftN + ' / ' + total + '</strong><span>Got it on first try</span></div>',
      '<div class="stat"><strong>' + rcN + '</strong><span>Corrected on return</span></div>',
      '<div class="stat"><strong>' + fuList.length + '</strong><span>Queued for firm-up</span></div>',
      '</div>',
      gradHtml,
      diagHtml,
      studentSection,
      '<h2>Fact-by-Fact Teaching Record</h2>',
      '<table data-mt-summary-facts="1" aria-label="Math facts session outcomes"><thead><tr><th scope="col">#</th><th scope="col">Fact &amp; Answer</th><th scope="col">Strategy Cue</th><th scope="col">Session Outcome</th></tr></thead><tbody>',
      factRows,
      '</tbody></table>',
      '<div class="di-paper-log" data-di-paper-log="1">',
      '<p><strong>Quick next-step log</strong> &mdash; Next session date: ____________ &nbsp; Teacher / para: ________________</p>',
      '<p>Follow-up notes: __________________________________________________________________</p>',
      '</div>',
      '<p class="note">Informal classroom teaching summary from this device only; not a standardized score. Use code names only.</p>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function buildMathTeachSummaryText(summary, opts) {
    if (!summary || !Array.isArray(summary.outcomes) || !summary.outcomes.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var title = String(o.title || 'Math Fact Live Teaching Summary').trim().slice(0, 120);
    var dateStr = String(o.date || todayIso()).replace(/[^0-9A-Za-z -]/g, '').trim().slice(0, 24);
    var learners = Array.isArray(summary.learners) && summary.learners.length ? summary.learners : ['SmallGroup'];
    var total = summary.outcomes.length;
    var ftN = Array.isArray(summary.firstTryRight) ? summary.firstTryRight.length : 0;
    var rcN = Array.isArray(summary.recheckRight) ? summary.recheckRight.length : 0;
    var fuList = Array.isArray(summary.needFirmUp) ? summary.needFirmUp : [];
    var gradList = Array.isArray(o.graduated) ? o.graduated.filter(Boolean) : [];
    var lines = [
      title + ' (' + dateStr + ')',
      'Code names: ' + learners.join(', '),
      'First try: ' + ftN + ' / ' + total + ' | Corrected on return: ' + rcN + ' | Queued for firm-up: ' + fuList.length,
    ];
    if (gradList.length) lines.push('Graduated from firm-up today: ' + gradList.join(', '));
    if (fuList.length) lines.push('Firm-up queue: ' + fuList.map(function (item) { return item.expr + ' = ' + item.answer; }).join(', '));
    if (learners.length > 1 && summary.outcomesByLearner) {
      var perStudent = learners.map(function (code) {
        var sRows = Array.isArray(summary.outcomesByLearner[code]) ? summary.outcomesByLearner[code] : [];
        var sFt = sRows.filter(function (r) { return r.firstTryGotIt === true; }).length;
        var sMiss = sRows.filter(function (r) { return r.firstTryGotIt === false; }).map(function (r) { return r.expr; });
        return code + ': ' + sFt + '/' + sRows.length + ' first-try' + (sMiss.length ? (' (reteach: ' + sMiss.join(', ') + ')') : ' (mastered)');
      });
      lines.push('Group mastery (code names): ' + perStudent.join(' | '));
    }
    var diagTxt = diagnoseMathSessionStrategies(summary);
    if (diagTxt.hasInsight) lines.push(diagTxt.summaryText);
    return lines.join('\n');
  }

  function buildIncrementalRehearsalQueue(missedFacts, knownFacts) {
    var missed = Array.isArray(missedFacts) ? missedFacts.filter(function (f) { return f && OP_SYMBOL[f.op]; }) : [];
    var known = Array.isArray(knownFacts) ? knownFacts.filter(function (f) { return f && OP_SYMBOL[f.op]; }) : [];
    if (!missed.length) return [];
    var out = [];
    var seen = Object.create(null);
    var pushUnique = function (f) {
      if (!f || out.length >= MAX_TEACH_FACTS) return false;
      var k = factKey(f);
      if (seen[k]) return false;
      seen[k] = true;
      out.push({ a: Number(f.a), b: Number(f.b), op: f.op });
      return true;
    };
    var kIdx = 0;
    missed.slice(0, 6).forEach(function (u) {
      pushUnique(u);
      var addedKnown = 0;
      while (addedKnown < 2 && kIdx < known.length && out.length < MAX_TEACH_FACTS) {
        if (pushUnique(known[kIdx])) addedKnown += 1;
        kIdx += 1;
      }
    });
    return out;
  }

  function transferMethod(f) {
    var a = f.a, b = f.b;
    if (f.op === 'mul') {
      var anchors = [0, 1, 2, 10, 5, 9, 4];
      for (var i = 0; i < anchors.length; i++) {
        if (a === anchors[i] || b === anchors[i]) return 'times-' + anchors[i];
      }
      if (splitRows(f)) return 'split-rows';
    }
    if (f.op === 'sub') {
      if (a === b) return 'take-all';
      if (a === 10) return 'partner';
      if (a === b * 2) return 'half';
      if (a > 20) return a % 10 < b % 10 ? 'trade' : 'no-trade';
    }
    if (f.op === 'add' && a + b === 10) return 'partner';
    if (f.op === 'div') return a === 0 ? 'zero' : (a === b ? 'same' : 'groups');
    return classifyFactStrategy(f).key;
  }

  function transferFact(facts, exclude) {
    var used = Object.create(null);
    facts.concat(exclude || []).forEach(function (f) {
      used[factKey(f)] = true;
      if (f.op === 'add' || f.op === 'mul') used[factKey({ op: f.op, a: f.b, b: f.a })] = true;
    });
    for (var i = 0; i < facts.length; i++) {
      var f = facts[i];
      var strategy = classifyFactStrategy(f);
      if (!strategy) continue;
      var offsets = [-2, 2, -1, 1, -3, 3, -4, 4, 5, -5];
      for (var j = 0; j < offsets.length; j++) {
        var offset = offsets[j];
        var a = f.a, b = f.b, op = f.op;
        if (op === 'div') a += offset * b;
        else if (op === 'sub' && a === b) { a += offset; b += offset; }
        else if (op === 'sub' && a === 10) b += offset;
        else if (op === 'sub' && a === 2 * b) { a += 2 * offset; b += offset; }
        else if (op === 'sub') a += offset;
        else if (op === 'add' && a + b === 10 && a !== b) { a += offset; b -= offset; }
        else if (a === b || (op === 'add' && Math.abs(a - b) === 1)) { a += offset; b += offset; }
        else if (op === 'mul' && [0, 1, 2, 4, 5, 9, 10].indexOf(b) >= 0 && a > 1) a += offset;
        else if (b <= 1 && a > 1) a += offset;
        else b += offset;
        var test = { a: a, b: b, op: op };
        if (a < 0 || b < 0 || a > 999 || b > 999 || (op === 'sub' && a < b) ||
            (op === 'mul' && (a * b > 9999 || Math.max(a, b) > Math.max(12, f.a, f.b))) ||
            (op === 'div' && (!b || a / b > Math.max(12, f.a / f.b))) ||
            (op === 'add' && (a + b > Math.max(20, f.a + f.b) || ((a % 10 + b % 10 >= 10) !== (f.a % 10 + f.b % 10 >= 10))))) continue;
        if (!used[factKey(test)] && classifyFactStrategy(test).key === strategy.key && transferMethod(test) === transferMethod(f)) return test;
      }
    }
    return null;
  }

  function shuffleFactList(list, seedIn) {
    var arr = Array.isArray(list) ? list.slice() : [];
    var seedStr = seedIn != null && String(seedIn).trim() !== ''
      ? String(seedIn)
      : arr.map(factKey).join('|') + '|' + arr.length;
    var h = 2166136261 >>> 0;
    for (var hi = 0; hi < seedStr.length; hi++) {
      h ^= seedStr.charCodeAt(hi);
      h = Math.imul(h, 16777619) >>> 0;
    }
    var state = (h || 20261225) >>> 0;
    function nextRand() {
      state = (state + 0x6D2B79F5) >>> 0;
      var t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(nextRand() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function createTeachingSession(newFacts, opts) {
    var options = opts && typeof opts === 'object' ? opts : {};
    var firmUp = Array.isArray(options.firmUpFacts) ? options.firmUpFacts : [];
    var learners = parseLearnerCodes(Array.isArray(options.learners) ? options.learners.join(', ') : (options.learners || ''));
    var seen = Object.create(null);
    var queue = [];
    function pushItem(f, isFirmUp, isTransfer) {
      if (!f || !OP_SYMBOL[f.op] || queue.length >= MAX_TEACH_FACTS + 10) return;
      var k = factKey(f);
      if (seen[k]) return;
      seen[k] = true;
      queue.push({
        key: k,
        fact: { a: Number(f.a), b: Number(f.b), op: f.op },
        expr: factExpr(f),
        answer: factAnswer(f),
        cue: strategyCue(f),
        isFirmUp: !!isFirmUp,
        laterReview: !!(isFirmUp && mathDI && mathDI.laterReview(options.firmUpStore, k, options.day)),
        isTransfer: !!isTransfer,
        isRecheck: false,
        recheckNum: 0
      });
    }
    firmUp.forEach(function (f) { pushItem(f, true); });
    (Array.isArray(newFacts) ? newFacts : []).forEach(function (f) { pushItem(f, false); });
    if (options.transfer && !options.askOnly) {
      var fresh = transferFact(queue.filter(function (q) { return !q.isFirmUp; }).map(function (q) { return q.fact; }), firmUp);
      if (fresh) pushItem(fresh, false, true);
    }

    var idx = 0;
    var askOnly = !!options.askOnly;
    var twoStateCheck = options.twoStateCheck !== false;
    function openingPhase() {
      var it = current();
      return askOnly || (it && (it.isFirmUp || it.isRecheck || it.isTransfer)) ? 'ask' : 'show';
    }
    var phase = openingPhase();
    var assisted = false;
    var revealed = false;
    var startedAt = Date.now();
    var itemStartedAt = startedAt;
    var perFact = Object.create(null);
    var perLearner = Object.create(null);
    learners.forEach(function (code) { perLearner[code] = Object.create(null); });
    var log = [];
    var recheckCount = Object.create(null);
    var history = [];

    function cloneRecordMap(map) {
      var out = Object.create(null);
      Object.keys(map || {}).forEach(function (k) {
        var r = map[k];
        out[k] = r ? Object.assign({}, r, { diagnostics: Array.isArray(r.diagnostics) ? r.diagnostics.slice() : [] }) : r;
      });
      return out;
    }

    function snapshotState() {
      var snapLearners = Object.create(null);
      learners.forEach(function (code) {
        snapLearners[code] = cloneRecordMap(perLearner[code]);
      });
      history.push({
        idx: idx,
        phase: phase,
        revealed: revealed,
        queue: queue.slice(),
        logLen: log.length,
        assisted: assisted,
        recheckCount: Object.assign(Object.create(null), recheckCount),
        perFact: cloneRecordMap(perFact),
        perLearner: snapLearners,
      });
      if (history.length > 30) history.shift();
    }

    function canUndo() {
      return history.length > 0;
    }

    function undo() {
      if (!history.length) return false;
      var snap = history.pop();
      idx = snap.idx;
      phase = snap.phase;
      revealed = snap.revealed;
      queue = snap.queue;
      log.length = snap.logLen;
      assisted = snap.assisted;
      recheckCount = snap.recheckCount;
      perFact = snap.perFact;
      perLearner = snap.perLearner;
      itemStartedAt = Date.now();
      return true;
    }

    function current() {
      return idx < queue.length ? queue[idx] : null;
    }

    function ensureRecordIn(map, item) {
      if (!map[item.key]) {
        map[item.key] = {
          fact: item.fact,
          expr: item.expr,
          answer: item.answer,
          isFirmUp: item.isFirmUp,
          laterReview: item.laterReview,
          isTransfer: item.isTransfer,
          modeled: !askOnly && !item.isFirmUp && !item.isTransfer,
          tries: 0,
          firstTryGotIt: null,
          finalGotIt: false,
          rechecked: false,
          diagnostics: [],
          timeMs: 0
        };
      }
      return map[item.key];
    }

    function noteDiagnostic(code) {
      var item = current();
      var clean = typeof code === 'string' ? code.trim() : '';
      if (!item || !/^diag_[a-z0-9_]+$/.test(clean)) return false;
      var rec = perFact[item.key];
      if (!rec) return false;
      if (!Array.isArray(rec.diagnostics)) rec.diagnostics = [];
      if (rec.diagnostics.indexOf(clean) < 0) rec.diagnostics.push(clean);
      var anyMissed = false;
      learners.forEach(function (c) {
        var lr = perLearner[c] && perLearner[c][item.key];
        if (lr && !lr.finalGotIt) {
          anyMissed = true;
          if (!Array.isArray(lr.diagnostics)) lr.diagnostics = [];
          if (lr.diagnostics.indexOf(clean) < 0) lr.diagnostics.push(clean);
        }
      });
      if (!anyMissed) {
        learners.forEach(function (c) {
          var lr = perLearner[c] && perLearner[c][item.key];
          if (lr) {
            if (!Array.isArray(lr.diagnostics)) lr.diagnostics = [];
            if (lr.diagnostics.indexOf(clean) < 0) lr.diagnostics.push(clean);
          }
        });
      }
      return true;
    }

    function advancePhase() {
      if (!current()) return null;
      if (phase === 'show') { phase = 'together'; return phase; }
      if (phase === 'together') { phase = 'ask'; revealed = false; itemStartedAt = Date.now(); return phase; }
      if (phase === 'fix') {
        idx++;
        phase = openingPhase();
        assisted = false;
        revealed = false;
        itemStartedAt = Date.now();
        return phase;
      }
      return phase;
    }

    function reveal() {
      if (!current()) return false;
      revealed = true;
      return true;
    }

    function markGroup(gotItMap, nowMs) {
      var item = current();
      if (!item) return null;
      snapshotState();
      var elapsed = Math.max(0, (nowMs || Date.now()) - itemStartedAt);
      var allRight = true;
      var anyPrompt = assisted;
      learners.forEach(function (code) {
        var right = !!(gotItMap && gotItMap[code]);
        var helped = assisted || !!(gotItMap && gotItMap[code] === 'prompted');
        if (helped) anyPrompt = true;
        if (!right) allRight = false;
        var lRec = ensureRecordIn(perLearner[code], item);
        lRec.tries++;
        lRec.timeMs += elapsed;
        if (lRec.firstTryGotIt === null) lRec.firstTryGotIt = right && !helped;
        lRec.lastPrompted = helped;
        lRec.prompted = !!lRec.prompted || helped;
        if (item.isRecheck) lRec.rechecked = true;
        lRec.finalGotIt = right;
      });
      var rec = ensureRecordIn(perFact, item);
      rec.tries++;
      rec.timeMs += elapsed;
      if (rec.firstTryGotIt === null) rec.firstTryGotIt = allRight && !anyPrompt;
      rec.lastPrompted = anyPrompt;
      rec.prompted = !!rec.prompted || anyPrompt;
      if (item.isRecheck) rec.rechecked = true;
      rec.finalGotIt = allRight;
      log.push({
        key: item.key,
        expr: item.expr,
        answer: item.answer,
        isFirmUp: item.isFirmUp,
        isRecheck: item.isRecheck,
        gotIt: allRight,
        timeMs: elapsed
      });
      var prevChecks = recheckCount[item.key] || 0;
      var scheduled = false;
      if ((!allRight || anyPrompt) && prevChecks < MAX_RECHECKS_PER_FACT) {
        recheckCount[item.key] = prevChecks + 1;
        var recheckItem = {
          key: item.key,
          fact: item.fact,
          expr: item.expr,
          answer: item.answer,
          cue: item.cue,
          isFirmUp: item.isFirmUp,
          laterReview: item.laterReview,
          isTransfer: item.isTransfer,
          isRecheck: true,
          recheckNum: recheckCount[item.key]
        };
        var insertAt = Math.min(queue.length, idx + 3);
        queue.splice(insertAt, 0, recheckItem);
        scheduled = true;
      }
      if (allRight) {
        idx++;
        phase = openingPhase();
        assisted = revealed = false;
        itemStartedAt = Date.now();
        return { action: 'next', done: idx >= queue.length, scheduledReturn: scheduled };
      }
      phase = 'fix';
      revealed = true;
      return { action: 'fix', scheduledReturn: scheduled, done: false };
    }

    function mark(gotIt, nowMs) {
      var map = Object.create(null);
      learners.forEach(function (code) { map[code] = gotIt === 'prompted' ? gotIt : !!gotIt; });
      return markGroup(map, nowMs);
    }

    function summary() {
      var keys = Object.keys(perFact);
      var outcomes = keys.map(function (k) { return Object.assign({}, perFact[k]); });
      var outcomesByLearner = Object.create(null);
      learners.forEach(function (code) {
        outcomesByLearner[code] = Object.keys(perLearner[code]).map(function (k) { return Object.assign({}, perLearner[code][k]); });
      });
      var firstTryRight = outcomes.filter(function (o) { return o.firstTryGotIt === true; });
      var recheckRight = outcomes.filter(function (o) { return !o.firstTryGotIt && o.rechecked && o.finalGotIt && !o.lastPrompted; });
      var stillNotYet = outcomes.filter(function (o) { return o.finalGotIt !== true; });
      var allNotYetFirst = outcomes.filter(function (o) { return o.firstTryGotIt === false; });
      return {
        startedAt: startedAt,
        finishedAt: Date.now(),
        learners: learners.slice(),
        totalTurns: log.length,
        outcomes: outcomes,
        outcomesByLearner: outcomesByLearner,
        firstTryRight: firstTryRight,
        recheckRight: recheckRight,
        stillNotYet: stillNotYet,
        needFirmUp: allNotYetFirst,
        taughtFacts: outcomes.map(function (o) { return o.fact; }),
        taughtLines: outcomes.map(function (o) { return o.expr; })
      };
    }

    return {
      learners: function () { return learners.slice(); },
      queue: function () { return queue.slice(); },
      index: function () { return idx; },
      askOnly: function () { return askOnly; },
      noteHint: function () { if (phase === 'ask' && !revealed) assisted = true; },
      noteDiagnostic: noteDiagnostic,
      helped: function () { return assisted; },
      phase: function () { return phase; },
      revealed: function () { return revealed; },
      current: current,
      isDone: function () { return idx >= queue.length; },
      advancePhase: advancePhase,
      reveal: reveal,
      mark: mark,
      markGroup: markGroup,
      canUndo: canUndo,
      undo: undo,
      summary: summary
    };
  }

  function csvCell(v) { return CORE.csvCell(v, { alwaysQuote: true, flattenNewlines: true }); }

  function buildTeachingResultCsv(summary, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var title = String(o.title || 'Teach Math Facts').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 80) || 'Teach Math Facts';
    var startedIso = localIso(new Date(summary.startedAt || Date.now()));
    var finishedIso = localIso(new Date(summary.finishedAt || Date.now()));
    var durationS = Math.max(1, Math.round(((summary.finishedAt || Date.now()) - (summary.startedAt || Date.now())) / 1000));
    var baseSessionId = 'mteach-' + startedIso.replace(/[^0-9]/g, '').slice(0, 14);
    var packetId = 'math-teach-studio-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32);
    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s', 'item_n', 'item_id', 'activity',
      'activity_title', 'scored', 'word', 'target', 'responses', 'correct', 'first_try',
      'tries', 'time_ms', 'supports', 'flag', 'help_mode', 'modeled_first', 'phase'
    ];
    var rows = [header.map(csvCell).join(',')];

    var learnerList = (summary && summary.outcomesByLearner && Array.isArray(summary.learners) && summary.learners.length > 1)
      ? summary.learners
      : [String(o.learner || (summary && Array.isArray(summary.learners) && summary.learners[0]) || 'SmallGroup').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 40) || 'SmallGroup'];

    learnerList.forEach(function (learnerName, lIdx) {
      var list = (summary && summary.outcomesByLearner && summary.outcomesByLearner[learnerName])
        ? summary.outcomesByLearner[learnerName]
        : (Array.isArray(summary && summary.outcomes) ? summary.outcomes : []);
      var sessId = learnerList.length > 1 ? (baseSessionId + '-s' + (lIdx + 1)) : baseSessionId;
      list.forEach(function (item, idx) {
        var row = [
          'alloflow-packet-result/1',
          sessId,
          packetId,
          'teach-studio-1',
          'A',
          'practice',
          learnerName,
          startedIso,
          finishedIso,
          String(durationS),
          String(idx + 1),
          'mt-' + (idx + 1),
          'math_ccc',
          title,
          'yes',
          item.expr,
          String(item.answer),
          item.finalGotIt ? String(item.answer) : 'not_yet',
          item.finalGotIt ? 'yes' : 'no',
          item.firstTryGotIt ? 'yes' : 'no',
          String(Math.max(1, item.tries || 1)),
          String(Math.max(0, Math.round(item.timeMs || 0))),
          (function () {
            var strat = classifyFactStrategy(item.fact);
            return (item.isFirmUp ? 'firm_up;' : '') + (item.modeled === false ? 'math_retrieval' : 'teacher_modeled') +
              (strat && strat.key ? (';strat_' + strat.key) : '') +
              (mathDI ? ';' + mathDI.supports(item) : '');
          })(),
          item.rechecked ? 'delayed_return' : '',
          'teach_studio',
          item.modeled === false ? 'no' : 'yes',
          item.isFirmUp ? 'firm_up' : (item.isTransfer ? 'transfer' : 'teach')
        ];
        rows.push(row.map(csvCell).join(','));
      });
    });
    return '\uFEFF' + rows.join('\r\n') + '\r\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }

  function copyTextOffline(doc, win, text, onOk, onFail) { return CORE.copyTextOffline(doc, win, text, onOk, onFail); }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('mt-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var MP = win.AlloPacketMathPractice;
    var loader = win.AlloWordSoundsTakeHome;
    if (!MP || !Array.isArray(MP.FAMILIES)) {
      if ($('mt-setup-status')) $('mt-setup-status').textContent = 'Math fact builder did not load. Reload this page.';
      return;
    }

    var firmUpStore = normalizeFirmUpStore(null);
    var firmUpCtrl = null;

    var famSelect = $('mt-family');
    var customOpt = doc.createElement('option');
    customOpt.value = '';
    customOpt.textContent = 'Choose a ready fact family…';
    famSelect.appendChild(customOpt);
    MP.FAMILIES.forEach(function (fam) {
      var opt = doc.createElement('option');
      opt.value = fam.id;
      opt.textContent = fam.title + ' (' + fam.facts.length + ' facts)';
      famSelect.appendChild(opt);
    });
    var mixGroup = doc.createElement('optgroup');
    mixGroup.label = 'Diagnostic mixed-operation warm-ups';
    MIXED_SCREENER_SETS.forEach(function (mix) {
      var opt = doc.createElement('option');
      opt.value = mix.id;
      opt.textContent = mix.title + ' (' + mix.facts.length + ' facts)';
      mixGroup.appendChild(opt);
    });
    famSelect.appendChild(mixGroup);
    function findFamilyById(id) {
      return MP.FAMILIES.find(function (f) { return f.id === id; })
        || MIXED_SCREENER_SETS.find(function (f) { return f.id === id; })
        || null;
    }

    var langSelect = $('mt-home-lang');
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
        opt.textContent = pk.name + ' (' + pk.nativeName + ')';
        langSelect.appendChild(opt);
      });
    }

    function persistFirmUpIfOptedIn() {
      if (firmUpCtrl) {
        firmUpCtrl.setStore(firmUpStore, true);
        return;
      }
      try {
        if (!win.localStorage) return;
        if ($('mt-remember-firmup') && $('mt-remember-firmup').checked) {
          win.localStorage.setItem(STORE_KEY, JSON.stringify(firmUpStore));
        } else {
          win.localStorage.removeItem(STORE_KEY);
        }
      } catch (_) {}
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpFacts(firmUpStore);
      var moveDays = firmUpStore.moveOnDays || DEFAULT_MOVE_ON_DAYS;
      var box = $('mt-firmup-banner');
      if (box) {
        box.hidden = !active.length;
        if (active.length) {
          $('mt-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' fact' : ' facts') + ')';
          $('mt-firmup-list').textContent = active.map(function (f) {
            var rec = firmUpStore.facts[factKey(f)];
            var dCount = rec && Array.isArray(rec.daysGotIt) ? rec.daysGotIt.length : 0;
            return factExpr(f) + ' (' + dCount + '/' + moveDays + ' ' + (moveDays === 1 ? 'day' : 'days') + ')';
          }).join(', ');
          if ($('mt-move-days')) $('mt-move-days').value = String(moveDays);
        }
      }
      var mastered = masteredFirmUpFacts(firmUpStore);
      var mBox = $('mt-mastered-box');
      if (mBox) {
        mBox.hidden = !mastered.length;
        if (mastered.length) {
          if ($('mt-mastered-heading')) $('mt-mastered-heading').textContent = 'Mastered bank (' + mastered.length + (mastered.length === 1 ? ' fact' : ' facts') + ')';
          if ($('mt-mastered-list')) $('mt-mastered-list').textContent = mastered.map(function (f) { return factExpr(f) + ' = ' + factAnswer(f); }).join(' · ');
        }
      }
    }

    function familyCountLimit() {
      var sel = $('mt-family-count');
      var n = sel ? Number(sel.value) : 8;
      if (!isFinite(n) || n < 1) return 8;
      return Math.min(MAX_TEACH_FACTS, Math.round(n));
    }

    function syncSetupLaunchLinks(factsList) {
      var setupOq = $('mt-setup-offline-quiz');
      var setupLb = $('mt-setup-lesson-block');
      var list = Array.isArray(factsList) ? factsList : [];
      if (!list.length) {
        if (setupOq) setupOq.hidden = true;
        if (setupLb) setupLb.hidden = true;
        return;
      }
      var selFam = findFamilyById(famSelect ? famSelect.value : '');
      var setTitle = selFam ? selFam.title : 'Math Facts Set';
      if (setupOq) {
        var oqHref = buildOfflineQuizHandoffHref('Math Facts Quick Check: ' + setTitle, buildMathFormLines(list));
        setupOq.hidden = !oqHref;
        if (oqHref) setupOq.href = oqHref;
      }
      if (setupLb) {
        var lbHref = buildMathInterventionBlockHref({
          taughtFacts: list,
          needFirmUp: [],
          learners: parseLearnerCodes($('mt-learner') ? $('mt-learner').value : '')
        }, null, { title: 'Math Lesson Block: ' + setTitle });
        setupLb.hidden = !lbHref;
        if (lbHref) setupLb.href = lbHref;
      }
    }

    function syncFamilySelection() {
      var id = famSelect.value;
      if (!id) return;
      var fam = findFamilyById(id);
      if (!fam) return;
      var lim = familyCountLimit();
      var chosen = fam.facts.slice(0, lim);
      $('mt-facts').value = chosen.map(factExpr).join(', ');
      $('mt-facts-hint').textContent = fam.line + ' Showing ' + chosen.length + ' of ' + fam.facts.length + ' facts (edit freely).';
      var expanded = chosen.slice();
      if ($('mt-include-turnarounds') && $('mt-include-turnarounds').checked) expanded = expandWithTurnarounds(expanded);
      if ($('mt-include-inverses') && $('mt-include-inverses').checked) expanded = expandWithInverses(expanded);
      syncSetupLaunchLinks(expanded);
    }

    famSelect.addEventListener('change', function () {
      syncFamilySelection();
      var fam = findFamilyById(famSelect.value);
      if (fam) announce('Selected fact family: ' + fam.title + '.');
    });
    if ($('mt-family-count')) $('mt-family-count').addEventListener('change', syncFamilySelection);
    if ($('mt-append-family')) {
      $('mt-append-family').addEventListener('click', function () {
        var fam = findFamilyById(famSelect ? famSelect.value : '');
        if (!fam || !Array.isArray(fam.facts) || !fam.facts.length) return;
        var existing = [];
        try { existing = MP.parseFacts(String($('mt-facts').value || '').trim()); } catch (_) { existing = []; }
        var seenK = Object.create(null);
        var merged = [];
        existing.forEach(function (f) {
          var k = factKey(f);
          if (!seenK[k] && merged.length < MAX_TEACH_FACTS) { seenK[k] = true; merged.push(f); }
        });
        var addedN = 0;
        var lim = familyCountLimit();
        fam.facts.slice(0, lim).forEach(function (f) {
          var k = factKey(f);
          if (!seenK[k] && merged.length < MAX_TEACH_FACTS) { seenK[k] = true; merged.push(f); addedN += 1; }
        });
        $('mt-facts').value = merged.map(factExpr).join(', ');
        updateLiveFactsCountHint();
        if ($('mt-setup-status')) {
          $('mt-setup-status').textContent = addedN
            ? ('Added ' + addedN + (addedN === 1 ? ' fact' : ' facts') + ' from ' + fam.title + ' (' + merged.length + ' total, max ' + MAX_TEACH_FACTS + ').')
            : ('No new facts added from ' + fam.title + ' (already in list or at ' + MAX_TEACH_FACTS + '-fact cap).');
        }
      });
    }
    function updateLiveFactsCountHint() {
      if (!$('mt-facts') || !$('mt-facts-hint')) return;
      var raw = String($('mt-facts').value || '').trim();
      if (!raw) {
        $('mt-facts-hint').textContent = '';
        syncSetupLaunchLinks([]);
        return;
      }
      var base = [];
      try { base = MP.parseFacts(raw).slice(0, MAX_TEACH_FACTS); } catch (_) { base = []; }
      if (!base.length) {
        $('mt-facts-hint').textContent = 'Enter math facts such as 6 + 7, 13 - 6, 6 x 7, or 42 / 6.';
        syncSetupLaunchLinks([]);
        return;
      }
      var expanded = base.slice();
      if ($('mt-include-turnarounds') && $('mt-include-turnarounds').checked) expanded = expandWithTurnarounds(expanded);
      if ($('mt-include-inverses') && $('mt-include-inverses').checked) expanded = expandWithInverses(expanded);
      $('mt-facts-hint').textContent = expanded.length + (expanded.length === 1 ? ' fact ready to teach' : ' facts ready to teach')
        + (expanded.length > base.length ? (' (expanded from ' + base.length + ' with paired facts)') : '') + '.';
      syncSetupLaunchLinks(expanded);
    }
    if ($('mt-facts')) $('mt-facts').addEventListener('input', updateLiveFactsCountHint);
    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && typeof diBuilder.buildMathFactSet === 'function' && $('mft-custom-builder') && $('mft-gen-build') && $('mft-gen-next')) {
      var mftGenSeed = 20261218;
      var runMftGen = function (nextVar) {
        if (nextVar) mftGenSeed += 1;
        var targetRaw = $('mft-gen-target') ? String($('mft-gen-target').value || '').trim() : '';
        var opts = {
          family: $('mft-gen-family') ? $('mft-gen-family').value : 'contrast-operations',
          count: $('mft-gen-count') ? $('mft-gen-count').value : 8,
          seed: mftGenSeed
        };
        if (targetRaw !== '') opts.targetNumber = Number(targetRaw);
        var res = diBuilder.buildMathFactSet(opts);
        if (!res || !res.lines) {
          if ($('mft-gen-status')) $('mft-gen-status').textContent = 'Could not build facts with those settings.';
          return;
        }
        $('mt-facts').value = res.lines;
        $('mt-facts').dispatchEvent(new win.Event('input', { bubbles: true }));
        if ($('mft-gen-status')) $('mft-gen-status').textContent = 'Built: ' + res.summary;
        announce('Built custom math facts: ' + res.summary);
      };
      $('mft-gen-build').addEventListener('click', function () { mftGenSeed = 20261218; runMftGen(false); });
      $('mft-gen-next').addEventListener('click', function () { runMftGen(true); });
    }
    if ($('mt-learner')) $('mt-learner').addEventListener('input', function () {
      updateLiveFactsCountHint();
      if (typeof syncRosterChipStates === 'function') syncRosterChipStates();
    });
    if ($('mt-include-turnarounds')) $('mt-include-turnarounds').addEventListener('change', updateLiveFactsCountHint);
    if ($('mt-include-inverses')) $('mt-include-inverses').addEventListener('change', updateLiveFactsCountHint);

    var loadedRosterCodes = [];
    function syncRosterChipStates() {
      var tray = $('mt-roster-chips');
      if (!tray) return;
      var active = parseLearnerCodes($('mt-learner') ? $('mt-learner').value : '').filter(function (c) { return c !== 'SmallGroup'; });
      Array.prototype.forEach.call(tray.querySelectorAll('button[data-mt-roster-code]'), function (btn) {
        var c = btn.getAttribute('data-mt-roster-code');
        btn.setAttribute('aria-pressed', String(active.indexOf(c) >= 0));
      });
    }
    function renderRosterChips() {
      var tray = $('mt-roster-chips');
      if (!tray) return;
      tray.replaceChildren();
      if (!loadedRosterCodes.length) { tray.hidden = true; return; }
      loadedRosterCodes.forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-small';
        btn.setAttribute('data-mt-roster-code', code);
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = code;
        btn.addEventListener('click', function () {
          var box = $('mt-learner');
          if (!box) return;
          var cur = parseLearnerCodes(box.value).filter(function (c) { return c !== 'SmallGroup'; });
          var idx = cur.indexOf(code);
          if (idx >= 0) cur.splice(idx, 1);
          else if (cur.length < 6) cur.push(code);
          else {
            if ($('mt-setup-status')) $('mt-setup-status').textContent = 'Each small group holds up to 6 code names.';
            return;
          }
          box.value = cur.join(', ');
          syncRosterChipStates();
          updateLiveFactsCountHint();
        });
        tray.appendChild(btn);
      });
      tray.hidden = false;
      syncRosterChipStates();
    }
    if ($('mt-load-roster') && $('mt-roster-file')) {
      $('mt-load-roster').addEventListener('click', function () { $('mt-roster-file').click(); });
      $('mt-roster-file').addEventListener('change', function () {
        var f = $('mt-roster-file').files && $('mt-roster-file').files[0];
        $('mt-roster-file').value = '';
        if (!f) return;
        var _shR = root && root.AlloPacketStudioHelpers;
        var _okRoster = (_shR && typeof _shR.isFileWithinLimit === 'function')
          ? _shR.isFileWithinLimit(f, 2 * 1024 * 1024)
          : !!(typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
        if (!_okRoster) {
          if ($('mt-setup-status')) $('mt-setup-status').textContent = 'That roster file is too large or invalid (max 2 MB).';
          return;
        }
        f.text().then(function (txt) {
          var res = extractCodeNamesFromRosterText(txt);
          if (!res.ok) {
            if ($('mt-setup-status')) $('mt-setup-status').textContent = res.error;
            return;
          }
          loadedRosterCodes = res.codes;
          renderRosterChips();
          if ($('mt-setup-status')) $('mt-setup-status').textContent = 'Loaded ' + res.codes.length + ' code name(s) from ' + f.name + ' (stays in memory only). Click chips to pick up to 6 students.';
        }, function () {
          if ($('mt-setup-status')) $('mt-setup-status').textContent = 'Could not read that roster file.';
        });
      });
    }
    function applyMathTeachHash() {
      var parsed = CORE.parseSharedStudioHash(win, { clear: true });
      var raw = (parsed && parsed.raw) || {};
      if (!Object.keys(raw).length) return false;
      var applied = false;
      var learnerParam = raw.learner || raw.learners;
      if (learnerParam && $('mt-learner')) {
        $('mt-learner').value = String(learnerParam).replace(/\s+/g, ' ').trim().slice(0, 200);
        applied = true;
      }
      if (parsed.quick && $('mt-ask-only')) {
        $('mt-ask-only').checked = true;
        applied = true;
      }
      if (parsed.wait && $('mt-wait-seconds')) {
        var reqWait = parsed.wait === 'extended' ? '10' : parsed.wait;
        if (reqWait === '0' || reqWait === '3' || reqWait === '5' || reqWait === '10') {
          $('mt-wait-seconds').value = reqWait;
          applied = true;
        }
      }
      if (parsed.pace && $('mt-pace-minutes')) {
        var reqPace = String(parsed.pace).trim();
        if (reqPace === '3' || reqPace === '5' || reqPace === '10') {
          $('mt-pace-minutes').value = reqPace;
          applied = true;
        }
      }
      if (parsed.lang && langSelect) {
        if (Array.prototype.some.call(langSelect.options || [], function (o) { return o.value === parsed.lang; })) {
          langSelect.value = parsed.lang;
          applied = true;
        }
      }
      if (parsed.count && $('mt-family-count')) {
        var reqCount = String(parsed.count).trim();
        if (reqCount === '4' || reqCount === '6' || reqCount === '8' || reqCount === '20') {
          $('mt-family-count').value = reqCount;
        }
      }
      var rehearseParam = raw.rehearse || raw.facts || raw.problems;
      if (rehearseParam) {
        var parsedFacts = [];
        try { parsedFacts = MP.parseFacts(String(rehearseParam).replace(/[;\r\n]+/g, ',')); } catch (_) { parsedFacts = []; }
        if (parsedFacts.length) {
          famSelect.value = '';
          $('mt-facts').value = parsedFacts.slice(0, 12).map(factExpr).join(', ');
          $('mt-facts-hint').textContent = 'Loaded ' + Math.min(12, parsedFacts.length) + ' missed fact(s) from results (edit freely).';
          applied = true;
        }
      } else if (parsed.preset) {
        var matchedFam = findFamilyById(parsed.preset);
        if (matchedFam) {
          famSelect.value = matchedFam.id;
          syncFamilySelection();
          applied = true;
        }
      }
      return applied;
    }
    applyMathTeachHash();
    // Default to Near doubles (classic high-leverage DI set) if textarea is empty
    if (!$('mt-facts').value.trim()) {
      famSelect.value = 'add-near-doubles';
      syncFamilySelection();
    } else {
      updateLiveFactsCountHint();
    }
    firmUpCtrl = CORE.wireFirmUpControls({
      doc: doc,
      win: win,
      storageKey: STORE_KEY,
      kind: FIRMUP_KIND,
      bucket: 'facts',
      rememberCheckbox: $('mt-remember-firmup'),
      moveDaysSelect: $('mt-move-days'),
      bannerEl: $('mt-firmup-banner'),
      clearBtn: $('mt-clear-firmup'),
      learnerInput: $('mt-learner'),
      statusEl: $('mt-setup-status'),
      normalizeStore: normalizeFirmUpStore,
      mergeStores: mergeFirmUpStores,
      activeEntries: activeFirmUpFacts,
      onStoreChange: function (st) {
        firmUpStore = st;
        renderFirmUpBanner();
      }
    });
    if ($('mt-save-firmup-bank')) {
      $('mt-save-firmup-bank').addEventListener('click', function () {
        var json = exportFirmUpStoreJson(firmUpStore);
        var name = 'Packets-math-firmup-bank-' + todayIso() + '.json';
        downloadBlob(doc, win, name, json, 'application/json;charset=utf-8');
        $('mt-setup-status').textContent = 'Saved ' + name + ' (' + activeFirmUpFacts(firmUpStore).length + ' firm-up, ' + masteredFirmUpFacts(firmUpStore).length + ' mastered; zero student names).';
      });
    }
    if ($('mt-load-firmup') && $('mt-firmup-file')) {
      $('mt-load-firmup').addEventListener('click', function () { $('mt-firmup-file').click(); });
      $('mt-firmup-file').addEventListener('change', function () {
        var f = $('mt-firmup-file').files && $('mt-firmup-file').files[0];
        $('mt-firmup-file').value = '';
        if (!f) return;
        var _shF = root && root.AlloPacketStudioHelpers;
        var _okFirm = (_shF && typeof _shF.isFileWithinLimit === 'function')
          ? _shF.isFileWithinLimit(f, 2 * 1024 * 1024)
          : !!(typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
        if (!_okFirm) {
          if ($('mt-setup-status')) $('mt-setup-status').textContent = 'That firm-up file is too large or invalid (max 2 MB).';
          return;
        }
        f.text().then(function (txt) {
          var res = firmUpCtrl.mergeImported(txt);
          if (!res || res.ok === false) {
            $('mt-setup-status').textContent = (res && res.error) || 'That file is not a Math Teaching Studio firm-up (.json) file.';
            return;
          }
          $('mt-setup-status').textContent = 'Merged ' + f.name + ': ' + res.firmUpCount + ' firm-up fact(s) and ' + res.masteredCount + ' mastered fact(s) ready.';
        }, function () {
          $('mt-setup-status').textContent = 'Could not read that firm-up file.';
        });
      });
    }
    CORE.applyOfflineOnlyStudioGuards(doc);

    var session = null;
    var activeTitle = 'Teach Math Facts';
    var waitTimer = null;
    var lastSummary = null;
    var lastGraduated = [];
    var showVisualModel = true;
    var hideVisualPreReveal = true;
    var peekVisualOnAsk = false;

    function syncHideVisualBtn() {
      var btn = $('mt-hide-visual-pre');
      if (!btn) return;
      btn.setAttribute('aria-pressed', String(hideVisualPreReveal));
    }

    function isEditableOrDialogTarget(tgt) {
      if (doc.querySelector && doc.querySelector('dialog[open],[role="dialog"][aria-modal="true"]:not([hidden])')) return true;
      if (!tgt) return false;
      var tag = tgt.tagName ? String(tgt.tagName).toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (tgt.isContentEditable) return true;
      var ce = typeof tgt.getAttribute === 'function' ? tgt.getAttribute('contenteditable') : null;
      if (ce !== null && String(ce).toLowerCase() !== 'false') return true;
      if (typeof tgt.closest === 'function' && tgt.closest('[contenteditable]:not([contenteditable="false"]),dialog,[role="dialog"],[aria-modal="true"]')) return true;
      return false;
    }
    var visualStyle = 'auto';
    var showStrategyCue = true;
    var peekCueOnAsk = false;
    var lastCueTurnIdx = -1;
    var lastCueSession = null;
    var lastCuePhase = '';
    var activeWaitMs = WAIT_MS;
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('mt-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'mt-sr-status';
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
      var btn = $('mt-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('mt-cvd-toggle')) return $('mt-cvd-toggle');
      var host = ($('mt-board-toggle') && $('mt-board-toggle').parentNode) || $('mt-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'mt-cvd-toggle';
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
    function readConfiguredWaitMs() {
      var sel = $('mt-wait-seconds');
      if (!sel) return WAIT_MS;
      var sec = Number(sel.value);
      if (sec === 0) return 0;
      if (sec === 10) return 10000;
      if (sec === 5) return 5000;
      return WAIT_MS;
    }
    function expandWithTurnarounds(list) {
      var out = [];
      var seen = Object.create(null);
      var pushUnique = function (f) {
        if (!f || !OP_SYMBOL[f.op] || out.length >= MAX_TEACH_FACTS) return;
        var k = factKey(f);
        if (seen[k]) return;
        seen[k] = true;
        out.push({ a: Number(f.a), b: Number(f.b), op: f.op });
      };
      (Array.isArray(list) ? list : []).forEach(function (f) {
        pushUnique(f);
        if (f && (f.op === 'add' || f.op === 'mul') && Number(f.a) !== Number(f.b)) {
          pushUnique({ a: Number(f.b), b: Number(f.a), op: f.op });
        }
      });
      return out;
    }
    function expandWithInverses(list) {
      var out = [];
      var seen = Object.create(null);
      var pushUnique = function (f) {
        if (!f || !OP_SYMBOL[f.op] || out.length >= MAX_TEACH_FACTS) return;
        var k = factKey(f);
        if (seen[k]) return;
        seen[k] = true;
        out.push({ a: Number(f.a), b: Number(f.b), op: f.op });
      };
      (Array.isArray(list) ? list : []).forEach(function (f) {
        pushUnique(f);
        if (!f || !OP_SYMBOL[f.op]) return;
        var a = Number(f.a), b = Number(f.b);
        if (f.op === 'add' && (a > 0 || b > 0)) {
          pushUnique({ a: a + b, b: b, op: 'sub' });
        } else if (f.op === 'sub' && a >= b) {
          pushUnique({ a: a - b, b: b, op: 'add' });
        } else if (f.op === 'mul' && a > 0 && b > 0) {
          pushUnique({ a: a * b, b: a, op: 'div' });
        } else if (f.op === 'div' && b > 0 && a % b === 0) {
          pushUnique({ a: b, b: Math.round(a / b), op: 'mul' });
        }
      });
      return out;
    }
    function readConfiguredPaceSec() {
      var sel = $('mt-pace-minutes');
      if (!sel) return 300;
      var m = Number(sel.value);
      if (m === 3) return 180;
      if (m === 10) return 600;
      return 300;
    }
    var mtPaceSec = readConfiguredPaceSec();
    var mtPaceTimer = null;
    function formatMtTimer(sec) {
      var s = Math.max(0, Math.round(Number(sec) || 0));
      var m = Math.floor(s / 60);
      var r = s % 60;
      return m + ':' + (r < 10 ? '0' : '') + r;
    }
    function syncMtTimerUi() {
      var out = $('mt-timer-readout');
      var btn = $('mt-timer-toggle');
      if (out) out.textContent = mtPaceSec === 0 ? '0:00 (time)' : formatMtTimer(mtPaceSec);
      if (btn) {
        var on = !!mtPaceTimer;
        btn.setAttribute('aria-pressed', String(on));
        btn.textContent = on ? 'Pause (P)' : 'Timer (P)';
      }
    }
    function stopMtTimer() {
      if (mtPaceTimer) { win.clearInterval(mtPaceTimer); mtPaceTimer = null; }
      syncMtTimerUi();
    }
    function stepMtTimer() {
      if (mtPaceSec > 0) mtPaceSec -= 1;
      if (mtPaceSec <= 0) {
        mtPaceSec = 0;
        stopMtTimer();
        return;
      }
      syncMtTimerUi();
    }
    function toggleMtTimer() {
      if (mtPaceTimer) { stopMtTimer(); return; }
      if (mtPaceSec <= 0) mtPaceSec = readConfiguredPaceSec();
      mtPaceTimer = win.setInterval(stepMtTimer, 1000);
      syncMtTimerUi();
    }
    function cancelMtSpeech() {
      try { if (win.speechSynthesis && typeof win.speechSynthesis.cancel === 'function') win.speechSynthesis.cancel(); } catch (_) {}
    }
    if (typeof win.addEventListener === 'function') {
      win.addEventListener('pagehide', function () { stopMtTimer(); cancelMtSpeech(); });
      win.addEventListener('beforeunload', cancelMtSpeech);
    }
    var canSpeakLocal = !!(win.speechSynthesis && typeof win.speechSynthesis.speak === 'function' && typeof win.SpeechSynthesisUtterance === 'function');
    var hasDiAudio = !!(win.AlloPacketDiAudioRefresher || win.AlloPacketDiAudioBank ||
      ($('mt-speak') && $('mt-speak').dataset && $('mt-speak').dataset.diBankWired === '1') ||
      (doc.querySelector && doc.querySelector('script[src*="packets_di_audio_refresher"]')));
    if ($('mt-speak')) {
      $('mt-speak').hidden = !(canSpeakLocal || hasDiAudio);
      $('mt-speak')._alloGetSpeakTexts = function () {
        if (!session || session.isDone()) return [];
        var t = spokenMathText(session.current(), session.phase(), session.revealed());
        return t ? [t] : [];
      };
    }
    function activeSpeechLang() {
      return (langSelect && langSelect.value) ? String(langSelect.value).trim().toLowerCase().split('-')[0] || 'en' : 'en';
    }
    function pickLocalVoice(langCode) {
      if (!win.speechSynthesis || typeof win.speechSynthesis.getVoices !== 'function') return { hasApi: false, voice: null };
      var voices = win.speechSynthesis.getVoices() || [];
      var local = voices.filter(function (v) { return v && v.localService === true; });
      if (!local.length) return { hasApi: true, voice: null };
      var target = String(langCode || activeSpeechLang() || 'en').toLowerCase().split('-')[0] || 'en';
      for (var ti = 0; ti < local.length; ti++) {
        if (String(local[ti].lang || '').toLowerCase().indexOf(target) === 0) return { hasApi: true, voice: local[ti] };
      }
      for (var vi = 0; vi < local.length; vi++) {
        if (/^en\b/i.test(String(local[vi].lang || ''))) return { hasApi: true, voice: local[vi] };
      }
      return { hasApi: true, voice: local[0] };
    }
    function spokenMathText(item, ph, rev, langIn) {
      if (!item || !item.fact) return '';
      var f = item.fact;
      var lang = String(langIn || activeSpeechLang() || 'en').toLowerCase().split('-')[0] || 'en';
      var mr = (win && win.AlloPacketMathRender) || (root && root.AlloPacketMathRender) || null;
      var opWord = f.op === 'add' ? ' plus ' : (f.op === 'sub' ? ' minus ' : (f.op === 'mul' ? ' times ' : ' divided by '));
      var exprRaw = factExpr(f);
      var exprSpoken = (mr && typeof mr.toSpokenMath === 'function')
        ? mr.toSpokenMath(exprRaw, lang, bi)
        : (String(f.a) + opWord + String(f.b));
      if (ph === 'together' || (ph === 'ask' && !rev)) {
        return lang === 'en' ? ('What is ' + exprSpoken + '?') : (exprSpoken + '?');
      }
      var eqSpoken = (mr && typeof mr.toSpokenMath === 'function')
        ? mr.toSpokenMath(exprRaw + ' = ' + String(item.answer), lang, bi)
        : (exprSpoken + ' equals ' + String(item.answer));
      return eqSpoken + (lang === 'en' && item.cue ? ('. ' + String(item.cue)) : '.');
    }
    function isSrQuiet() {
      try {
        if (win && win.AlloPacketUdl && typeof win.AlloPacketUdl.isScreenReaderQuiet === 'function' && win.AlloPacketUdl.isScreenReaderQuiet()) {
          return true;
        }
        var docEl = doc && doc.documentElement;
        if (docEl && docEl.dataset && (docEl.dataset.udlSrQuiet === '1' || docEl.dataset.alloSrQuiet === '1')) {
          return true;
        }
      } catch (_) {}
      return false;
    }
    if (typeof win.addEventListener === 'function') {
      var onMtUdlChange = function () {
        if (isSrQuiet() && win.speechSynthesis && typeof win.speechSynthesis.cancel === 'function') {
          try { win.speechSynthesis.cancel(); } catch (_) {}
        }
      };
      win.addEventListener('alloflow-udl-change', onMtUdlChange);
      win.addEventListener('alloflow:udl-change', onMtUdlChange);
    }
    function speakCurrentCard(opts) {
      if (isSrQuiet() && !(opts && opts.userInitiated === true)) return;
      if (!canSpeakLocal || !session || session.isDone()) return;
      var item = session.current();
      var lang = activeSpeechLang();
      var txt = spokenMathText(item, session.phase(), session.revealed(), lang);
      if (!txt) return;
      var picked = pickLocalVoice(lang);
      if (picked.hasApi && !picked.voice) return;
      try {
        if (typeof win.speechSynthesis.cancel === 'function') win.speechSynthesis.cancel();
        var utt = new win.SpeechSynthesisUtterance(txt);
        if (picked.voice) {
          utt.voice = picked.voice;
          utt.lang = picked.voice.lang || 'en-US';
        } else {
          utt.lang = 'en-US';
        }
        var udlRate = (win.AlloPacketUdl && typeof win.AlloPacketUdl.getPlaybackRate === 'function')
          ? Number(win.AlloPacketUdl.getPlaybackRate())
          : ((doc && doc.documentElement && doc.documentElement.dataset && doc.documentElement.dataset.udlSlow === '1') ? 0.85 : 1);
        utt.rate = (isFinite(udlRate) && udlRate > 0 && udlRate < 1) ? Math.min(0.94, udlRate) : 0.94;
        win.speechSynthesis.speak(utt);
      } catch (_) {}
    }
    var pendingGroupMarks = Object.create(null);

    function resetGroupMarks() {
      pendingGroupMarks = Object.create(null);
      if (!session) return;
      session.learners().forEach(function (code) { pendingGroupMarks[code] = true; });
    }

    function renderGroupChips(showGroup) {
      var host = $('mt-group-marks');
      if (!host) return;
      host.replaceChildren();
      host.hidden = !showGroup;
      if (!showGroup || !session) return;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'mt-student-chip';
        var ok = pendingGroupMarks[code] !== false;
        if (mathDI) mathDI.groupButton(btn, code, pendingGroupMarks, session);
        else {
          btn.setAttribute('data-learner-chip', code);
          btn.setAttribute('aria-pressed', String(ok));
          btn.textContent = code + ': ' + (ok ? 'Got it' : 'Not yet');
          btn.addEventListener('click', function () {
            pendingGroupMarks[code] = !(pendingGroupMarks[code] !== false);
            renderGroupChips(true);
          });
        }
        host.appendChild(btn);
      });
    }

    function renderBilingualBar(ph) {
      var bar = $('mt-bilingual-bar');
      if (!bar) return;
      var code = langSelect ? String(langSelect.value || '') : '';
      var pack = getLangPack(code);
      if (!pack || !pack.strings) { bar.hidden = true; bar.textContent = ''; return; }
      var s = pack.strings;
      bar.dir = pack.dir === 'rtl' ? 'rtl' : 'ltr';
      bar.lang = pack.code || code;
      var msg = ph === 'fix' ? (s.try_again || s.intro || '')
        : (ph === 'ask' ? (s.check ? (s.check + ' · ' + (s.intro || '')) : (s.intro || ''))
          : ((s.directions_heading ? (s.directions_heading + ': ') : '') + (s.intro || '')));
      bar.textContent = (pack.nativeName || pack.name) + ' — ' + msg;
      bar.hidden = !msg;
      if ($('mt-bilingual-gloss')) CORE.renderStudioBilingualGlossary(doc, $('mt-bilingual-gloss'), 'mt', code, bi);
    }

    function stopWaitTimer() {
      if (waitTimer) { win.clearInterval(waitTimer); waitTimer = null; }
    }

    function startWaitTimer() {
      stopWaitTimer();
      var bar = $('mt-wait-bar');
      var lbl = $('mt-wait-label');
      if (!bar || !lbl) return;
      if (activeWaitMs <= 0) {
        bar.hidden = true;
        lbl.textContent = 'Untimed wait — let the student respond at their own pace.';
        return;
      }
      var secs = Math.round(activeWaitMs / 1000);
      var startMs = Date.now();
      bar.hidden = false;
      bar.max = activeWaitMs;
      bar.value = 0;
      lbl.textContent = secs + '-second wait…';
      waitTimer = win.setInterval(function () {
        var elapsed = Date.now() - startMs;
        bar.value = Math.min(activeWaitMs, elapsed);
        if (elapsed >= activeWaitMs) {
          stopWaitTimer();
          lbl.textContent = secs + ' seconds up — reveal or mark Got it / Not yet.';
        }
      }, 100);
    }

    function renderFactVisual(fact, visible, showAnswer) {
      var host = $('mt-visual');
      if (!host) return;
      var wasOpen = !!(host.querySelector && host.querySelector('details.math-model-table-disclosure[open]'));
      host.replaceChildren();
      if (!visible || !fact || !OP_SYMBOL[fact.op]) {
        host.hidden = true;
        return;
      }
      var appendFactDisclosure = function (svgNode, modelName, summaryText) {
        if (svgNode && svgNode.setAttribute) svgNode.setAttribute('focusable', 'false');
        var rev = showAnswer !== false;
        var ans = factAnswer(fact);
        var aNum = Math.round(Number(fact.a) || 0);
        var bNum = Math.round(Number(fact.b) || 0);
        var detailRow = fact.op === 'add'
          ? ['Parts', aNum + ' and ' + bNum]
          : fact.op === 'sub'
            ? ['Start and take away', aNum + ' take away ' + bNum]
            : fact.op === 'mul'
              ? ['Equal rows', aNum + ' rows of ' + bNum]
              : ['Equal groups', aNum + ' shared into ' + bNum + ' groups'];
        var rows = [
          ['Model', modelName],
          ['Expression', factExpr(fact)],
          detailRow,
          ['Result', (rev && isFinite(ans)) ? String(ans) : 'Hidden until Reveal']
        ];
        var mr = (win && win.AlloPacketMathRender) || (typeof window !== 'undefined' && window.AlloPacketMathRender) || null;
        var disc = null;
        if (mr && typeof mr.createVisualModelDisclosure === 'function') {
          disc = mr.createVisualModelDisclosure(doc, {
            kind: 'math_fact_' + fact.op,
            caption: modelName + ' for ' + factExpr(fact),
            summary: summaryText || (svgNode && svgNode.getAttribute('aria-label')) || modelName,
            headers: ['Feature', 'Value'],
            rows: rows
          }, { open: wasOpen });
        } else {
          disc = doc.createElement('details');
          disc.className = 'math-model-table-disclosure';
          disc.setAttribute('data-model-kind', 'math_fact_' + fact.op);
          if (wasOpen) disc.open = true;
          var sum = doc.createElement('summary');
          sum.textContent = 'Show visual model as text and table';
          disc.appendChild(sum);
          var body = doc.createElement('div');
          body.className = 'math-model-table-body';
          var p = doc.createElement('p');
          p.className = 'math-model-text-summary';
          p.textContent = summaryText || (svgNode && svgNode.getAttribute('aria-label')) || modelName;
          body.appendChild(p);
          var tbl = doc.createElement('table');
          tbl.className = 'math-model-data-table';
          var cap = doc.createElement('caption');
          cap.textContent = modelName + ' for ' + factExpr(fact);
          tbl.appendChild(cap);
          var thead = doc.createElement('thead');
          var htr = doc.createElement('tr');
          ['Feature', 'Value'].forEach(function (h) {
            var th = doc.createElement('th');
            th.setAttribute('scope', 'col');
            th.textContent = h;
            htr.appendChild(th);
          });
          thead.appendChild(htr);
          tbl.appendChild(thead);
          var tbody = doc.createElement('tbody');
          rows.forEach(function (r) {
            var tr = doc.createElement('tr');
            var th = doc.createElement('th');
            th.setAttribute('scope', 'row');
            th.textContent = r[0];
            var td = doc.createElement('td');
            td.textContent = r[1];
            tr.appendChild(th);
            tr.appendChild(td);
            tbody.appendChild(tr);
          });
          tbl.appendChild(tbody);
          body.appendChild(tbl);
          disc.appendChild(body);
        }
        if (disc) host.appendChild(disc);
      };
      var useCvd = cvdPalette || isCvdActive(doc);
      if (visualStyle === 'triangle') {
        var triSvg = buildFactTriangleSvg(doc, fact, showAnswer !== false, { cvdPalette: useCvd });
        if (triSvg) {
          host.appendChild(triSvg);
          appendFactDisclosure(triSvg, 'Fact-family triangle', triSvg.getAttribute('aria-label'));
          host.hidden = false;
          return;
        }
      }
      if (visualStyle === 'number_line') {
        var nlSvg = buildNumberLineJumpSvg(doc, fact, showAnswer !== false, { cvdPalette: useCvd });
        if (nlSvg) {
          host.appendChild(nlSvg);
          appendFactDisclosure(nlSvg, 'Open number line jumps', nlSvg.getAttribute('aria-label'));
          host.hidden = false;
          return;
        }
      }
      var NS = 'http://www.w3.org/2000/svg';
      var mk = function (tag, attrs) {
        var n = doc.createElementNS(NS, tag);
        Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
        return n;
      };
      var a = Math.round(Number(fact.a) || 0);
      var b = Math.round(Number(fact.b) || 0);
      var svg = null;
      var ariaLabel = '';

      if (fact.op === 'add' && a >= 0 && b >= 0 && a <= 12 && b <= 12 && (a + b) > 0 && (a + b) <= 24) {
        var total = a + b;
        var cols = Math.min(10, Math.max(5, total));
        var rows = Math.ceil(total / 10);
        var step = 24, r = 8, padX = 16, padY = 16, gap5 = 10;
        var colX = function (c) { return padX + c * step + (c >= 5 ? gap5 : 0); };
        var w = colX(cols - 1) + padX + r;
        var h = padY * 2 + (rows - 1) * 28 + r;
        svg = mk('svg', { class: 'mt-visual-svg', viewBox: '0 0 ' + w + ' ' + h, width: w, height: h, role: 'img' });
        if (total > 10) {
          svg.appendChild(mk('rect', useCvd
            ? { class: 'mt-ten-frame', x: 5, y: 5, width: colX(9) + r + 5, height: 26, rx: 6, stroke: OKABE_ITO.blue, 'stroke-width': 2, 'stroke-dasharray': '5 3', fill: 'none' }
            : { class: 'mt-ten-frame', x: 5, y: 5, width: colX(9) + r + 5, height: 26, rx: 6 }));
        }
        for (var i = 0; i < total; i++) {
          var rowIdx = Math.floor(i / 10);
          var colIdx = i % 10;
          var addDotAttrs = {
            class: i < a ? 'mt-dot-a' : 'mt-dot-b',
            cx: colX(colIdx),
            cy: padY + 2 + rowIdx * 28,
            r: r
          };
          if (useCvd) {
            if (i < a) { addDotAttrs.fill = OKABE_ITO.blue; addDotAttrs.stroke = '#003B5C'; addDotAttrs['stroke-width'] = 1.6; }
            else { addDotAttrs.fill = OKABE_ITO.orange; addDotAttrs.stroke = '#7A4E00'; addDotAttrs['stroke-width'] = 2.4; addDotAttrs['stroke-dasharray'] = '3 2'; }
          }
          svg.appendChild(mk('circle', addDotAttrs));
        }
        ariaLabel = 'Visual 5-group dot model showing ' + a + ' filled dots plus ' + b + ' ringed dots' + (showAnswer ? ' making ' + total : '. How many in all?');
      } else if (fact.op === 'sub' && a >= 1 && a <= 20 && b >= 0 && b <= a) {
        var sCols = Math.min(10, Math.max(5, a));
        var sRows = Math.ceil(a / 10);
        var sStep = 24, sR = 8, sPadX = 16, sPadY = 16, sGap5 = 10;
        var sColX = function (c) { return sPadX + c * sStep + (c >= 5 ? sGap5 : 0); };
        var sw = sColX(sCols - 1) + sPadX + sR;
        var sh = sPadY * 2 + (sRows - 1) * 28 + sR;
        svg = mk('svg', { class: 'mt-visual-svg', viewBox: '0 0 ' + sw + ' ' + sh, width: sw, height: sh, role: 'img' });
        var keepN = a - b;
        for (var si = 0; si < a; si++) {
          var sr = Math.floor(si / 10);
          var sc = si % 10;
          var cx = sColX(sc), cy = sPadY + 2 + sr * 28;
          var subDotAttrs = { class: si < keepN ? 'mt-dot-a' : 'mt-dot-sub', cx: cx, cy: cy, r: sR };
          if (useCvd) {
            if (si < keepN) { subDotAttrs.fill = OKABE_ITO.blue; subDotAttrs.stroke = '#003B5C'; subDotAttrs['stroke-width'] = 1.6; }
            else { subDotAttrs.fill = '#FFF1E6'; subDotAttrs.stroke = OKABE_ITO.vermillion; subDotAttrs['stroke-width'] = 1.8; subDotAttrs['stroke-dasharray'] = '3 2'; }
          }
          svg.appendChild(mk('circle', subDotAttrs));
          if (si >= keepN) {
            svg.appendChild(mk('line', useCvd
              ? { class: 'mt-cross', x1: cx - 6, y1: cy - 6, x2: cx + 6, y2: cy + 6, stroke: OKABE_ITO.vermillion, 'stroke-width': 2.8 }
              : { class: 'mt-cross', x1: cx - 6, y1: cy - 6, x2: cx + 6, y2: cy + 6 }));
          }
        }
        ariaLabel = 'Visual 5-group model showing ' + a + ' dots with ' + b + ' crossed out' + (showAnswer ? ', leaving ' + keepN : '. How many remain?');
      } else if (fact.op === 'mul' && (a === 0 || b === 0) && a >= 0 && b >= 0 && a <= 12 && b <= 12) {
        if (a === 0) {
          var zw0 = 240, zh0 = 56;
          svg = mk('svg', { class: 'mt-visual-svg', viewBox: '0 0 ' + zw0 + ' ' + zh0, width: zw0, height: zh0, role: 'img' });
          svg.appendChild(mk('rect', { class: 'mt-ten-frame', x: 8, y: 8, width: 224, height: 40, rx: 8 }));
          var zt0 = mk('text', { class: 'mt-nl-tick', x: 120, y: 33 });
          zt0.textContent = '0 groups of ' + b + (showAnswer ? ' = 0' : ' (empty)');
          svg.appendChild(zt0);
          ariaLabel = 'Zero-factor visual showing 0 groups of ' + b + (showAnswer ? ' making 0' : '. How many in all?');
        } else {
          var zCols = Math.min(6, a);
          var zRows = Math.ceil(a / zCols);
          var zBoxW = 42, zBoxH = 34, zGap = 8, zPad = 8;
          var zw1 = zPad * 2 + zCols * zBoxW + (zCols - 1) * zGap;
          var zh1 = zPad * 2 + zRows * zBoxH + (zRows - 1) * zGap;
          svg = mk('svg', { class: 'mt-visual-svg', viewBox: '0 0 ' + zw1 + ' ' + zh1, width: zw1, height: zh1, role: 'img' });
          for (var zgi = 0; zgi < a; zgi++) {
            var zgr = Math.floor(zgi / zCols), zgc = zgi % zCols;
            var zbx = zPad + zgc * (zBoxW + zGap), zby = zPad + zgr * (zBoxH + zGap);
            svg.appendChild(mk('rect', { class: 'mt-ten-frame', x: zbx, y: zby, width: zBoxW, height: zBoxH, rx: 6 }));
            var zlbl = mk('text', { class: 'mt-nl-tick', x: zbx + zBoxW / 2, y: zby + 22 });
            zlbl.textContent = '0';
            svg.appendChild(zlbl);
          }
          ariaLabel = 'Zero-factor visual showing ' + a + ' empty groups of 0' + (showAnswer ? ' making 0' : '. How many in all?');
        }
      } else if (fact.op === 'mul' && a >= 1 && a <= 12 && b >= 1 && b <= 12) {
        var mStep = a > 8 || b > 8 ? 16 : 20;
        var mR = a > 8 || b > 8 ? 5.2 : 6.5;
        var mPad = 14;
        var mw = mPad * 2 + (b - 1) * mStep + (b > 5 ? 6 : 0);
        var mh = mPad * 2 + (a - 1) * mStep + (a > 5 ? 6 : 0);
        svg = mk('svg', { class: 'mt-visual-svg', viewBox: '0 0 ' + mw + ' ' + mh, width: mw, height: mh, role: 'img' });
        var mx = function (c) { return mPad + c * mStep + (c >= 5 ? 6 : 0); };
        var my = function (rIdx) { return mPad + rIdx * mStep + (rIdx >= 5 ? 6 : 0); };
        if (b > 5) {
          var sxLine = (mx(4) + mx(5)) / 2;
          svg.appendChild(mk('line', useCvd
            ? { class: 'mt-split-line', x1: sxLine, y1: 6, x2: sxLine, y2: mh - 6, stroke: OKABE_ITO.vermillion, 'stroke-width': 2, 'stroke-dasharray': '4 3' }
            : { class: 'mt-split-line', x1: sxLine, y1: 6, x2: sxLine, y2: mh - 6 }));
        }
        if (a > 5) {
          var syLine = (my(4) + my(5)) / 2;
          svg.appendChild(mk('line', useCvd
            ? { class: 'mt-split-line', x1: 6, y1: syLine, x2: mw - 6, y2: syLine, stroke: OKABE_ITO.vermillion, 'stroke-width': 2, 'stroke-dasharray': '4 3' }
            : { class: 'mt-split-line', x1: 6, y1: syLine, x2: mw - 6, y2: syLine }));
        }
        var rowSplit = splitRows(fact);
        for (var mr = 0; mr < a; mr++) {
          for (var mc = 0; mc < b; mc++) {
            var secondPart = mr >= 5 && rowSplit;
            var mulDotAttrs = { class: secondPart ? 'mt-dot-a mt-dot-b' : 'mt-dot-a', cx: mx(mc), cy: my(mr), r: mR };
            if (useCvd) {
              if (secondPart) { mulDotAttrs.fill = OKABE_ITO.orange; mulDotAttrs.stroke = '#7A4E00'; mulDotAttrs['stroke-width'] = 2; mulDotAttrs['stroke-dasharray'] = '2.5 1.5'; }
              else { mulDotAttrs.fill = OKABE_ITO.blue; mulDotAttrs.stroke = '#003B5C'; mulDotAttrs['stroke-width'] = 1.4; }
            }
            svg.appendChild(mk('circle', mulDotAttrs));
          }
        }
        ariaLabel = 'Visual array model showing ' + a + ' equal rows of ' + b + ' dots' + (showAnswer ? ' making ' + (a * b) : '. How many in all?');
        if (rowSplit) ariaLabel += ' Five solid rows and ' + rowSplit.count + ' ringed rows.';
      } else if (fact.op === 'div' && b >= 1 && b <= 12 && a >= 0 && a % b === 0 && (a / b) >= 1 && (a / b) <= 12) {
        var q = a / b;
        var gCols = Math.min(6, b);
        var gRows = Math.ceil(b / gCols);
        var innerCols = Math.min(4, q);
        var innerRows = Math.ceil(q / innerCols);
        var boxW = Math.max(36, innerCols * 14 + 12);
        var boxH = Math.max(30, innerRows * 14 + 12);
        var gap = 8, dPad = 8;
        var dw = dPad * 2 + gCols * boxW + (gCols - 1) * gap;
        var dh = dPad * 2 + gRows * boxH + (gRows - 1) * gap;
        svg = mk('svg', { class: 'mt-visual-svg', viewBox: '0 0 ' + dw + ' ' + dh, width: dw, height: dh, role: 'img' });
        for (var gi = 0; gi < b; gi++) {
          var gr = Math.floor(gi / gCols), gc = gi % gCols;
          var bx = dPad + gc * (boxW + gap), by = dPad + gr * (boxH + gap);
          svg.appendChild(mk('rect', useCvd
            ? { class: 'mt-group-box', x: bx, y: by, width: boxW, height: boxH, rx: 6, fill: '#E6F4FA', stroke: OKABE_ITO.blue, 'stroke-width': 2 }
            : { class: 'mt-group-box', x: bx, y: by, width: boxW, height: boxH, rx: 6 }));
          for (var di = 0; di < q; di++) {
            var dr = Math.floor(di / innerCols), dc = di % innerCols;
            svg.appendChild(mk('circle', useCvd
              ? { class: 'mt-dot-a', cx: bx + 12 + dc * 14, cy: by + 12 + dr * 14, r: 4.5, fill: OKABE_ITO.green, stroke: '#004D38', 'stroke-width': 1.2 }
              : { class: 'mt-dot-a', cx: bx + 12 + dc * 14, cy: by + 12 + dr * 14, r: 4.5 }));
          }
        }
        ariaLabel = 'Visual equal-groups model showing ' + a + ' dots shared into ' + b + ' groups' + (showAnswer ? ' of ' + q : '. How many in each group?');
      }

      if (!svg) {
        host.hidden = true;
        return;
      }
      if (useCvd) svg.setAttribute('data-cvd-palette', 'okabe-ito');
      svg.setAttribute('focusable', 'false');
      svg.setAttribute('aria-label', ariaLabel);
      host.setAttribute('data-mt-visual-op', fact.op);
      host.appendChild(svg);
      // Interactive direct-manipulation visual model step controls (click or keyboard)
      var ctrlBar = doc.createElement('div');
      ctrlBar.className = 'actions';
      ctrlBar.setAttribute('data-mt-visual-controls', '1');
      var grpBtn = doc.createElement('button');
      grpBtn.type = 'button';
      grpBtn.className = 'btn btn-small';
      grpBtn.setAttribute('data-mt-action', 'toggle-group');
      grpBtn.setAttribute('aria-pressed', String(mtHighlightGroup));
      grpBtn.textContent = mtHighlightGroup ? 'Clear group highlight' : 'Highlight equal groups';
      var stepBtn = doc.createElement('button');
      stepBtn.type = 'button';
      stepBtn.className = 'btn btn-small';
      stepBtn.setAttribute('data-mt-action', 'reveal-step');
      stepBtn.setAttribute('aria-pressed', String(mtRevealVisualStep));
      stepBtn.textContent = mtRevealVisualStep ? 'Hide visual step count' : 'Step count visual';
      ctrlBar.appendChild(grpBtn);
      ctrlBar.appendChild(stepBtn);
      host.appendChild(ctrlBar);
      if (mtHighlightGroup) svg.setAttribute('data-mt-group-highlighted', '1');
      if (mtRevealVisualStep) svg.setAttribute('data-mt-step-revealed', '1');
      host.hidden = false;
    }

    var SHELL = (win && win.AlloPacketTeachStudioShell) || (typeof AlloPacketTeachStudioShell !== 'undefined' ? AlloPacketTeachStudioShell : null);
    var shellRecovery = null;
    var visualShield = null;
    var mtHighlightGroup = false;
    var mtRevealVisualStep = false;
    if ($('mt-visual')) {
      var handleMtAction = function (act) {
        if (!session || session.isDone()) return;
        if (act === 'toggle-group') mtHighlightGroup = !mtHighlightGroup;
        else if (act === 'reveal-step') mtRevealVisualStep = !mtRevealVisualStep;
        if (session.phase() === 'ask' && !session.revealed() && typeof session.noteHint === 'function') session.noteHint();
        renderLive();
      };
      $('mt-visual').addEventListener('click', function (ev) {
        var btn = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-mt-action]') : null;
        if (btn) handleMtAction(btn.getAttribute('data-mt-action'));
      });
      $('mt-visual').addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        var btn = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-mt-action]') : null;
        if (btn) { ev.preventDefault(); handleMtAction(btn.getAttribute('data-mt-action')); }
      });
    }
    function renderLive() {
      if (!session) return;
      if (session.isDone()) {
        finishSession();
        return;
      }
      var item = session.current();
      var q = session.queue();
      var ph = session.phase();
      var rev = session.revealed();
      if (shellRecovery) shellRecovery.save({ prefix: 'mt', title: activeTitle, preset: $('mt-family') ? $('mt-family').value : '', itemsText: $('mt-facts') ? $('mt-facts').value : '', index: typeof session.index === 'function' ? session.index() : 0, total: typeof session.total === 'function' ? session.total() : (typeof session.queue === 'function' ? session.queue().length : 0), phase: ph });
      $('mt-progress').textContent = (session.index() + 1) + ' of ' + q.length;
      if ($('mt-progress-bar')) {
        var pct = q.length ? Math.max(0, Math.min(100, Math.round((session.index() / q.length) * 100))) : 0;
        $('mt-progress-bar').value = pct;
      }
      var liveTallyEl = $('mt-live-tally');
      if (liveTallyEl) {
        var curSum = session.summary();
        var ftDone = curSum.firstTryRight.length;
        var retDone = curSum.needFirmUp.length;
        if (ftDone + retDone > 0) {
          liveTallyEl.textContent = 'Got it: ' + ftDone + ' · Return: ' + retDone;
          liveTallyEl.hidden = false;
        } else {
          liveTallyEl.textContent = '';
          liveTallyEl.hidden = true;
        }
      }
      var tag = $('mt-tag');
      if (item.isRecheck) {
        tag.textContent = 'Delayed return #' + item.recheckNum;
        tag.hidden = false;
      } else if (item.isFirmUp) {
        tag.textContent = '1-minute firm-up';
        tag.hidden = false;
      } else if (item.isTransfer) {
        tag.textContent = 'New example';
        tag.hidden = false;
      } else {
        tag.textContent = '';
        tag.hidden = true;
      }

      var eq = $('mt-equation');
      eq.replaceChildren();
      var eqPrefix = (CORE && typeof CORE.renderStudioMath === 'function')
        ? CORE.renderStudioMath(doc, item.expr + ' = ', { lang: activeSpeechLang(), stationBilingual: bi })
        : null;
      if (eqPrefix) eq.appendChild(eqPrefix);
      else eq.appendChild(doc.createTextNode(item.expr + ' = '));
      if (ph === 'together' || (ph === 'ask' && !rev)) {
        var cov = doc.createElement('span');
        cov.className = 'mt-answer-cover';
        cov.textContent = '?';
        eq.appendChild(cov);
      } else {
        eq.appendChild(doc.createTextNode(String(item.answer)));
      }

      if (session !== lastCueSession || session.index() !== lastCueTurnIdx || ph !== lastCuePhase) {
        lastCueSession = session;
        peekCueOnAsk = false;
        peekVisualOnAsk = false;
        lastCueTurnIdx = session.index();
        lastCuePhase = ph;
        if (canSpeakLocal && !isSrQuiet() && $('mt-auto-speak') && $('mt-auto-speak').checked && (ph === 'show' || (ph === 'ask' && !rev))) {
          speakCurrentCard();
        }
      }
      var showCue = ph === 'show' || ph === 'together' || ph === 'fix';
      var cueVisible = ph === 'fix' ? true : (ph === 'ask' ? peekCueOnAsk : showStrategyCue);
      var visualVisible = ph === 'ask' && !rev
        ? (showVisualModel && (!hideVisualPreReveal || peekVisualOnAsk))
        : (showCue || rev) && showVisualModel;
      if ($('mt-visual-toggle')) {
        $('mt-visual-toggle').setAttribute('aria-pressed', String(visualVisible));
        $('mt-visual-toggle').textContent = ph === 'ask' && !rev
          ? (visualVisible ? 'Hide visual hint (V)' : 'Show visual hint (V)')
          : (showVisualModel ? 'Visual model: On (V)' : 'Visual model: Off (V)');
      }
      syncHideVisualBtn();
      renderFactVisual(item.fact, visualVisible, ph !== 'together' && (ph !== 'ask' || rev));
      var shield = $('mt-visual-shield');
      if (shield) {
        var showShield = ph === 'ask' && !rev && !visualVisible && showVisualModel && hideVisualPreReveal;
        shield.hidden = !showShield;
        shield.textContent = showShield
          ? ('Solve ' + item.expr + ' first \u2014 visual proof unlocks on Reveal (R).')
          : '';
      }
      if (ph === 'ask' && !rev && visualVisible && $('mt-visual').hidden) cueVisible = true;
      $('mt-cue').textContent = ph === 'together' || (ph === 'ask' && !rev)
        ? (cueVisible ? 'Hint · ' + strategyHint(item.fact) : '') : 'Strategy: ' + item.cue;
      $('mt-cue').hidden = !cueVisible;
      if ($('mt-cue-toggle')) {
        if (ph === 'ask') {
          $('mt-cue-toggle').setAttribute('aria-pressed', String(peekCueOnAsk));
          $('mt-cue-toggle').textContent = peekCueOnAsk ? 'Strategy hint: Shown (H)' : 'Strategy hint (H)';
        } else {
          $('mt-cue-toggle').setAttribute('aria-pressed', String(showStrategyCue));
          $('mt-cue-toggle').textContent = showStrategyCue ? 'Strategy cue: On (H)' : 'Strategy cue: Off (H)';
        }
      }
      renderBilingualBar(ph);

      $('mt-correction').hidden = ph !== 'fix';
      $('mt-wait-wrap').hidden = ph !== 'ask' || rev;
      if ($('mt-undo')) $('mt-undo').hidden = !(typeof session.canUndo === 'function' && session.canUndo());
      var isMulti = session.learners().length > 1;

      if (ph === 'show') {
        stopWaitTimer();
        renderGroupChips(false);
        $('mt-step-label').textContent = 'Step 1 · Show (I do)';
        var parts = splitRows(item.fact);
        $('mt-prompt').textContent = parts
          ? 'I see ' + item.fact.a + ' equal rows of ' + item.fact.b + '. I know the first five rows make ' + parts.top + '. I can work out the remaining ' + parts.count + ' rows separately.'
          : 'My turn. ' + item.expr + ' equals ' + item.answer + '. Let me show how I know.';
        $('mt-next-phase').hidden = false;
        $('mt-next-phase').textContent = 'Solve together (Space)';
        $('mt-reveal').hidden = true;
        $('mt-got-it').hidden = true;
        $('mt-not-yet').hidden = true;
        if ($('mt-save-group-turn')) $('mt-save-group-turn').hidden = true;
      } else if (ph === 'together') {
        stopWaitTimer();
        renderGroupChips(false);
        $('mt-step-label').textContent = 'Step 2 · Solve together (We do)';
        var together = splitRows(item.fact);
        $('mt-prompt').textContent = together
          ? 'The first five rows make ' + together.top + '. How many are in the last ' + together.count + ' rows of ' + item.fact.b + '? Add the two parts together.'
          : 'Say the first step. Work out the answer together and explain why it works.';
        $('mt-next-phase').hidden = false;
        $('mt-next-phase').textContent = 'Cover & ask (Space)';
        $('mt-reveal').hidden = true;
        $('mt-got-it').hidden = true;
        $('mt-not-yet').hidden = true;
        if ($('mt-save-group-turn')) $('mt-save-group-turn').hidden = true;
      } else if (ph === 'ask') {
        var isFastAsk = typeof session.askOnly === 'function' && session.askOnly();
        var waitCueText = activeWaitMs <= 0
          ? 'Take all the time you need.'
          : ('Wait ' + Math.round(activeWaitMs / 1000) + ' seconds before prompting.');
        $('mt-step-label').textContent = item.isRecheck
          ? 'Delayed return · Cover & ask (You do)'
          : (item.isTransfer ? 'Try the strategy on a new fact (You do)' : (isFastAsk || item.isFirmUp ? 'Quick retrieval · Cover & ask (You do)' : 'Step 3 · Cover & ask (You do)'));
        $('mt-prompt').textContent = rev
          ? (isMulti
            ? ('Answer shown (' + item.answer + '). Tap any student who needs more practice to mark Not yet, then press Record group marks.')
            : ('Answer shown (' + item.answer + '). Mark the response given before the reveal.'))
          : ('Your turn: what is ' + item.expr + '? ' + waitCueText);
        $('mt-next-phase').hidden = true;
        $('mt-reveal').hidden = rev;
        if (isMulti) {
          renderGroupChips(true);
          $('mt-got-it').hidden = false;
          $('mt-got-it').textContent = 'All Got it (G)';
          $('mt-not-yet').hidden = true;
          if ($('mt-save-group-turn')) $('mt-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('mt-got-it').hidden = false;
          $('mt-got-it').textContent = 'Got it (G)';
          $('mt-not-yet').hidden = false;
          if ($('mt-save-group-turn')) $('mt-save-group-turn').hidden = true;
        }
        if (!rev) startWaitTimer(); else stopWaitTimer();
      } else if (ph === 'fix') {
        stopWaitTimer();
        renderGroupChips(false);
        $('mt-step-label').textContent = 'Correction · Fix a miss right away';
        $('mt-prompt').textContent = item.expr + ' = ' + item.answer;
        var fixCoach = misconceptionFixHint(item.fact);
        $('mt-fix-model').textContent = 'Say clearly: "' + item.expr + ' equals ' + item.answer + '." (' + item.cue + ')' + (fixCoach ? (' · ' + fixCoach) : '');
        $('mt-next-phase').hidden = true;
        $('mt-reveal').hidden = true;
        $('mt-got-it').hidden = true;
        $('mt-not-yet').hidden = true;
        if ($('mt-save-group-turn')) $('mt-save-group-turn').hidden = true;
      }
      if (mathDI) mathDI.renderSupport(doc, 'mt', session, renderLive, resetGroupMarks);
    }

    function finishSession() {
      stopWaitTimer();
      if (shellRecovery) shellRecovery.clear();
      stopMtTimer();
      doc.body.classList.remove('mt-board-mode');
      if ($('mt-board-toggle')) $('mt-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      if (mathDI) mathDI.renderEvidence(doc, 'mt', lastSummary);
      var prevFirmKeys = Object.create(null);
      Object.keys((firmUpStore && firmUpStore.facts) || {}).forEach(function (k) {
        if (firmUpStore.facts[k] && firmUpStore.facts[k].status === 'firm_up') prevFirmKeys[k] = true;
      });
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, {
        moveOnDays: firmUpStore.moveOnDays
      });
      lastGraduated = Object.keys(prevFirmKeys).filter(function (k) {
        return firmUpStore.facts[k] && firmUpStore.facts[k].status === 'mastered';
      }).map(function (k) {
        var f = firmUpStore.facts[k].fact;
        return factExpr(f) + ' = ' + factAnswer(f);
      });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('mt-live').hidden = true;
      $('mt-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('mt-done'), { block: 'start' });

      var total = lastSummary.outcomes.length;
      $('mt-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' fact' : ' facts') + ' (' + activeTitle + '). Save the teaching record for Add up results, or jump right into a Quick Check on these exact facts.';
      announce('Teaching session complete. Taught ' + total + (total === 1 ? ' fact.' : ' facts.'));
      var stats = $('mt-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Corrected on return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'mt-stat';
        var st = doc.createElement('strong');
        st.textContent = pair[0];
        var sp = doc.createElement('span');
        sp.textContent = pair[1];
        box.appendChild(st);
        box.appendChild(sp);
        stats.appendChild(box);
      });

      var grpSummary = $('mt-group-summary');
      if (grpSummary) {
        grpSummary.replaceChildren();
        var groupLearners = Array.isArray(lastSummary.learners) ? lastSummary.learners : [];
        if (groupLearners.length > 1 && lastSummary.outcomesByLearner) {
          var tbl = doc.createElement('table');
          tbl.className = 'mt-group-table';
          tbl.setAttribute('data-mt-group-table', '1');
          tbl.setAttribute('aria-label', 'Small-group math teach session outcomes by student');
          var thead = doc.createElement('thead');
          var htr = doc.createElement('tr');
          ['Student', 'First try', 'Fixed on return', 'Needs firm-up', 'Next step'].forEach(function (hTxt) {
            var th = doc.createElement('th');
            th.scope = 'col';
            th.textContent = hTxt;
            htr.appendChild(th);
          });
          thead.appendChild(htr);
          tbl.appendChild(thead);
          var tbody = doc.createElement('tbody');
          var batchFamilySpecs = [];
          groupLearners.forEach(function (code) {
            var rows = Array.isArray(lastSummary.outcomesByLearner[code]) ? lastSummary.outcomesByLearner[code] : [];
            var ftRight = rows.filter(function (o) { return o.firstTryGotIt === true; });
            var rcRight = rows.filter(function (o) { return o.firstTryGotIt === false && o.rechecked && o.finalGotIt === true && !o.lastPrompted; });
            var needFu = rows.filter(function (o) { return o.firstTryGotIt === false; });
            var tr = doc.createElement('tr');
            tr.setAttribute('data-mt-student-row', code);
            var tdCode = doc.createElement('td');
            var stCode = doc.createElement('strong');
            stCode.textContent = code;
            tdCode.appendChild(stCode);
            var tdFt = doc.createElement('td');
            tdFt.textContent = ftRight.length + ' / ' + rows.length;
            var tdRc = doc.createElement('td');
            tdRc.textContent = String(rcRight.length);
            var tdFu = doc.createElement('td');
            tdFu.textContent = needFu.length ? needFu.map(function (o) { return o.expr; }).join(', ') : 'None';
            var tdAct = doc.createElement('td');
            if (needFu.length) {
              var wrap = doc.createElement('div');
              wrap.className = 'mt-group-actions';
              var missList = needFu.slice(0, 12).map(function (o) { return o.expr; });
              var knownList = ftRight.slice(0, 8).map(function (o) { return o.expr; });
              var rehBtn = doc.createElement('a');
              rehBtn.className = 'btn btn-small';
              rehBtn.setAttribute('data-mt-student-rehearse', code);
              rehBtn.href = 'packets-math-practice.html#rehearse=' + encodeURIComponent(missList.join(','))
                + (knownList.length >= 3 ? ('&known=' + encodeURIComponent(knownList.join(','))) : '') + '&script=1';
              rehBtn.target = '_blank';
              rehBtn.rel = 'noopener';
              rehBtn.textContent = 'Rehearse missed';
              var soloBtn = doc.createElement('a');
              soloBtn.className = 'btn btn-small';
              soloBtn.setAttribute('data-mt-student-solo', code);
              soloBtn.href = 'packets-math-teach.html#rehearse=' + encodeURIComponent(missList.join(',')) + '&learner=' + encodeURIComponent(code);
              soloBtn.target = '_blank';
              soloBtn.rel = 'noopener';
              soloBtn.textContent = 'Teach solo';
              wrap.appendChild(rehBtn);
              wrap.appendChild(soloBtn);
              var sOqLines = buildMathFormLines(needFu.slice(0, 12).map(function (o) { return o.fact; }).filter(Boolean));
              var sOqHref = buildOfflineQuizHandoffHref('Exit Ticket: ' + code, sOqLines);
              if (sOqHref) {
                var oqBtn = doc.createElement('a');
                oqBtn.className = 'btn btn-small';
                oqBtn.setAttribute('data-mt-student-offline-quiz', code);
                oqBtn.href = sOqHref;
                oqBtn.target = '_blank';
                oqBtn.rel = 'noopener';
                oqBtn.textContent = 'Offline exit ticket';
                wrap.appendChild(oqBtn);
              }
              var stuFacts = needFu.slice(0, 12).map(function (o) { return o.fact; }).filter(Boolean);
              if (stuFacts.length) {
                var famBtn = doc.createElement('button');
                famBtn.type = 'button';
                famBtn.className = 'btn btn-small';
                famBtn.setAttribute('data-mt-student-family', code);
                famBtn.textContent = 'Family slip';
                famBtn.addEventListener('click', (function (cName, fList) {
                  return function () {
                    var chosenLang = langSelect && langSelect.value ? String(langSelect.value).trim() : '';
                    var html = buildFamilyTakeHomeHtml(fList, {
                      title: cName + ' — Home Math Strategy Card',
                      learner: cName,
                      homeLang: chosenLang,
                      homeLanguages: chosenLang ? [chosenLang] : [],
                      stationBilingual: bi,
                      cvdPalette: cvdPalette
                    });
                    if (!html) return;
                    var safeC = String(cName || 'student').replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-|-$/g, '') || 'student';
                    var fname = 'Packets-home-math-slip-' + safeC + '-' + todayIso() + '.html';
                    downloadBlob(doc, win, fname, html, 'text/html;charset=utf-8');
                    if ($('mt-done-status')) $('mt-done-status').textContent = 'Downloaded personalized family slip for ' + cName + ' (' + fname + ').';
                    announce('Downloaded personalized family slip for ' + cName + '.');
                  };
                })(code, stuFacts));
                wrap.appendChild(famBtn);
                batchFamilySpecs.push({ learner: code, facts: stuFacts });
              }
              tdAct.appendChild(wrap);
            } else {
              tdAct.textContent = 'Ready for Quick Check';
            }
            tr.appendChild(tdCode);
            tr.appendChild(tdFt);
            tr.appendChild(tdRc);
            tr.appendChild(tdFu);
            tr.appendChild(tdAct);
            tbody.appendChild(tr);
          });
          tbl.appendChild(tbody);
          grpSummary.appendChild(tbl);
          if (batchFamilySpecs.length >= 2) {
            var batchWrap = doc.createElement('div');
            batchWrap.className = 'actions';
            var batchBtn = doc.createElement('button');
            batchBtn.type = 'button';
            batchBtn.className = 'btn btn-small';
            batchBtn.setAttribute('data-mt-batch-group-family', '1');
            batchBtn.textContent = 'Print all group Family Slips (' + batchFamilySpecs.length + ' students, .html)';
            batchBtn.addEventListener('click', function () {
              var chosenLang = langSelect && langSelect.value ? String(langSelect.value).trim() : '';
              var html = buildBatchMathFamilyCardsHtml(batchFamilySpecs, {
                title: activeTitle.replace(/^Teach\s+/i, '') + ' — Personalized Small-Group Family Slips',
                homeLang: chosenLang,
                homeLanguages: chosenLang ? [chosenLang] : [],
                stationBilingual: bi,
                date: todayIso(),
                cvdPalette: cvdPalette
              });
              if (!html) return;
              var fname = 'Packets-math-group-family-slips-' + todayIso() + '.html';
              downloadBlob(doc, win, fname, html, 'text/html;charset=utf-8');
              if ($('mt-done-status')) $('mt-done-status').textContent = 'Downloaded ' + fname + ' (' + batchFamilySpecs.length + ' personalized student family slips).';
              announce('Downloaded group family slips ' + fname + '.');
            });
            batchWrap.appendChild(batchBtn);
            grpSummary.appendChild(batchWrap);
          }
          grpSummary.hidden = false;
        } else {
          grpSummary.hidden = true;
        }
      }

      var gradBox = $('mt-graduated-box');
      if (gradBox) {
        if (lastGraduated.length) {
          gradBox.hidden = false;
          if ($('mt-graduated-list')) $('mt-graduated-list').textContent = lastGraduated.join(' · ');
        } else {
          gradBox.hidden = true;
          if ($('mt-graduated-list')) $('mt-graduated-list').textContent = '';
        }
      }
      var stillBox = $('mt-still-box');
      var insightEl = $('mt-strategy-insight');
      var compStudioLink = $('mt-companion-studio');
      if (lastSummary.needFirmUp.length) {
        stillBox.hidden = false;
        $('mt-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return o.expr + ' = ' + o.answer; }).join(' · ');
        var sessDiag = diagnoseMathSessionStrategies(lastSummary);
        if (insightEl) {
          insightEl.textContent = sessDiag.hasInsight ? sessDiag.summaryText : '';
          insightEl.hidden = !sessDiag.hasInsight;
        }
        if (compStudioLink) {
          if (sessDiag.hasInsight && sessDiag.studioHref) {
            compStudioLink.href = sessDiag.studioHref;
            compStudioLink.textContent = sessDiag.studioLabel || 'Model in companion studio';
            compStudioLink.hidden = false;
          } else {
            compStudioLink.hidden = true;
          }
        }
        if ($('mt-reteach-missed-now')) {
          var missN = lastSummary.needFirmUp.length;
          $('mt-reteach-missed-now').textContent = 'Re-teach ' + missN + (missN === 1 ? ' missed fact now' : ' missed facts now');
          $('mt-reteach-missed-now').hidden = false;
        }
        if ($('mt-reteach-ir-mix')) {
          var canIr = lastSummary.needFirmUp.length >= 1 && Array.isArray(lastSummary.firstTryRight) && lastSummary.firstTryRight.length >= 2;
          $('mt-reteach-ir-mix').hidden = !canIr;
        }
      } else {
        stillBox.hidden = true;
        if (insightEl) { insightEl.textContent = ''; insightEl.hidden = true; }
        if (compStudioLink) compStudioLink.hidden = true;
        if ($('mt-reteach-missed-now')) $('mt-reteach-missed-now').hidden = true;
        if ($('mt-reteach-ir-mix')) $('mt-reteach-ir-mix').hidden = true;
      }
      var rehLink = $('mt-open-rehearse');
      if (rehLink) {
        if (lastSummary.needFirmUp.length) {
          var missExprs = lastSummary.needFirmUp.slice(0, 12).map(function (o) { return o.expr; });
          var knownExprs = lastSummary.firstTryRight.slice(0, 8).map(function (o) { return o.expr; });
          rehLink.href = 'packets-math-practice.html#rehearse=' + encodeURIComponent(missExprs.join(','))
            + (knownExprs.length >= 3 ? ('&known=' + encodeURIComponent(knownExprs.join(','))) : '') + '&script=1';
          rehLink.hidden = false;
        } else {
          rehLink.hidden = true;
        }
      }
      var formLink = $('mt-build-form');
      var offlineQuizLink = $('mt-build-offline-quiz');
      var formLines = buildMathFormLines(lastSummary.taughtFacts);
      var quizTitle = 'Math Facts Quick Check: ' + activeTitle.replace(/^Teach\s+/i, '');
      if (formLink) {
        var formHref = buildDriveFormHandoffHref(quizTitle, formLines);
        if (formHref) {
          formLink.href = formHref;
          formLink.hidden = false;
        } else {
          formLink.hidden = true;
        }
      }
      if (offlineQuizLink) {
        var oqHref = buildOfflineQuizHandoffHref(quizTitle, formLines);
        if (oqHref) {
          offlineQuizLink.href = oqHref;
          offlineQuizLink.hidden = false;
        } else {
          offlineQuizLink.hidden = true;
        }
      }
      var missedOqLink = $('mt-done-missed-offline-quiz');
      if (missedOqLink) {
        var missedFactsList = lastSummary.needFirmUp.map(function (o) { return o.fact; }).filter(Boolean);
        var missedOqHref = missedFactsList.length
          ? buildOfflineQuizHandoffHref('Firm-Up Quick Check: ' + activeTitle.replace(/^Teach\s+/i, ''), buildMathFormLines(missedFactsList))
          : '';
        if (missedOqHref) {
          missedOqLink.href = missedOqHref;
          missedOqLink.hidden = false;
        } else {
          missedOqLink.hidden = true;
        }
      }
      var manipLink = $('mt-open-manip');
      if (manipLink) {
        var focusFacts = lastSummary.needFirmUp.length ? lastSummary.needFirmUp.map(function (o) { return o.fact; }) : lastSummary.taughtFacts;
        var hasMulDiv = focusFacts.some(function (f) { return f && (f.op === 'mul' || f.op === 'div'); });
        var hasBigNum = focusFacts.some(function (f) { return f && (Math.abs(f.a) >= 20 || Math.abs(f.b) >= 20); });
        manipLink.href = hasMulDiv
          ? 'packets-manipulatives.html#activity=manip_area_model&script=1'
          : (hasBigNum
            ? 'packets-manipulatives.html#activity=manip_base_ten&script=1'
            : 'packets-manipulatives.html#activity=manip_number_line&starter=nl_add_sub_g2&script=1');
      }
      var lbLink = $('mt-launch-lesson-block');
      if (lbLink) {
        var lbHref = buildMathInterventionBlockHref(lastSummary, diagnoseMathSessionStrategies(lastSummary), {
          title: 'Math Intervention Block: ' + activeTitle.replace(/^Teach\s+/i, '')
        });
        if (lbHref) {
          lbLink.href = lbHref;
          lbLink.hidden = false;
        } else {
          lbLink.hidden = true;
        }
      }
      $('mt-done-status').textContent = '';
      if ($('mt-done-title')) { $('mt-done-title').tabIndex = -1; $('mt-done-title').focus(); }
    }

    $('mt-start').addEventListener('click', function () {
      var parsed = [];
      var rawText = String($('mt-facts').value || '').trim();
      if (rawText) {
        try {
          parsed = MP.parseFacts(rawText).slice(0, MAX_TEACH_FACTS);
        } catch (err) {
          $('mt-setup-status').textContent = (err && err.message) || 'Check the math facts you entered (for example: 6 + 7, 8 + 5).';
          return;
        }
      }
      var useFirmUp = $('mt-include-firmup') && $('mt-include-firmup').checked ? activeFirmUpFacts(firmUpStore) : [];
      if ($('mt-include-turnarounds') && $('mt-include-turnarounds').checked && parsed.length) {
        parsed = expandWithTurnarounds(parsed);
      }
      if ($('mt-include-inverses') && $('mt-include-inverses').checked && parsed.length) {
        parsed = expandWithInverses(parsed);
      }
      if ($('mt-shuffle-facts') && $('mt-shuffle-facts').checked && parsed.length > 1) {
        parsed = shuffleFactList(parsed);
      }
      if (!parsed.length && !useFirmUp.length) {
        $('mt-setup-status').textContent = 'Enter at least one math fact or choose a ready fact family first.';
        return;
      }
      activeWaitMs = readConfiguredWaitMs();
      var selFam = findFamilyById(famSelect.value);
      activeTitle = selFam ? ('Teach ' + selFam.title) : 'Teach Math Facts';
      var codes = parseLearnerCodes($('mt-learner') ? $('mt-learner').value : '');
      var wantAskOnly = !!($('mt-ask-only') && $('mt-ask-only').checked);
      session = createTeachingSession(parsed, { firmUpFacts: useFirmUp, firmUpStore: firmUpStore, day: todayIso(), learners: codes, askOnly: wantAskOnly,
        transfer: !!($('mt-include-transfer') && $('mt-include-transfer').checked) });
      mtPaceSec = readConfiguredPaceSec();
      stopMtTimer();
      resetGroupMarks();
      $('mt-setup-status').textContent = '';
      $('mt-setup').hidden = true;
      $('mt-done').hidden = true;
      $('mt-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('mt-live'), { block: 'start' });
      announce('Started live math teaching session: ' + activeTitle + '.');
    });

    if ($('mt-start-firmup-only')) {
      $('mt-start-firmup-only').addEventListener('click', function () {
        var fuFacts = activeFirmUpFacts(firmUpStore);
        if (!fuFacts.length) {
          $('mt-setup-status').textContent = 'No active firm-up facts queued yet.';
          return;
        }
        if ($('mt-shuffle-facts') && $('mt-shuffle-facts').checked && fuFacts.length > 1) {
          fuFacts = shuffleFactList(fuFacts);
        }
        activeWaitMs = readConfiguredWaitMs();
        activeTitle = '1-Minute Firm-Up Warm-Up';
        var codes = parseLearnerCodes($('mt-learner') ? $('mt-learner').value : '');
        var wantAskOnly = !!($('mt-ask-only') && $('mt-ask-only').checked);
        session = createTeachingSession([], { firmUpFacts: fuFacts, firmUpStore: firmUpStore, day: todayIso(), learners: codes, askOnly: wantAskOnly });
        mtPaceSec = 60;
        stopMtTimer();
        resetGroupMarks();
        $('mt-setup-status').textContent = '';
        $('mt-setup').hidden = true;
        $('mt-done').hidden = true;
        $('mt-live').hidden = false;
        renderLive();
      });
    }

    if ($('mt-start-maintenance')) {
      $('mt-start-maintenance').addEventListener('click', function () {
        var mFacts = masteredFirmUpFacts(firmUpStore);
        if (!mFacts.length) {
          $('mt-setup-status').textContent = 'No mastered facts saved yet.';
          return;
        }
        var reviewFacts = shuffleFactList(mFacts).slice(0, 12);
        activeWaitMs = readConfiguredWaitMs();
        activeTitle = 'Spaced Maintenance Review';
        var codes = parseLearnerCodes($('mt-learner') ? $('mt-learner').value : '');
        session = createTeachingSession(reviewFacts, { firmUpFacts: [], learners: codes, askOnly: true });
        mtPaceSec = 120;
        stopMtTimer();
        resetGroupMarks();
        $('mt-setup-status').textContent = '';
        $('mt-setup').hidden = true;
        $('mt-done').hidden = true;
        $('mt-live').hidden = false;
        renderLive();
      });
    }

    function resolveCurrentFactsList(factsToUse) {
      var list = Array.isArray(factsToUse) && factsToUse.length ? factsToUse : [];
      if (!list.length) {
        try { list = MP.parseFacts(String($('mt-facts').value || '').trim()).slice(0, MAX_TEACH_FACTS); } catch (_) { list = []; }
        if ($('mt-include-turnarounds') && $('mt-include-turnarounds').checked && list.length) list = expandWithTurnarounds(list);
        if ($('mt-include-inverses') && $('mt-include-inverses').checked && list.length) list = expandWithInverses(list);
      }
      return list;
    }

    function downloadVisualPractice(factsToUse, statusEl) {
      var list = resolveCurrentFactsList(factsToUse);
      if (!list.length) { if (statusEl) statusEl.textContent = 'Enter at least one math fact first.'; return; }
      function runExport(vp) {
        if (!vp || typeof vp.downloadPracticeHtml !== 'function') {
          if (statusEl) statusEl.textContent = 'Offline visual practice builder is unavailable on this page.';
          return;
        }
        var selFam = findFamilyById(famSelect ? famSelect.value : '');
        var setTitle = selFam ? (selFam.title + ' — Visual Practice') : 'Math Facts Visual Practice';
        var langCode = langSelect ? String(langSelect.value || '') : '';
        var vpItems = list.map(function (f, i) {
          var ans = factAnswer(f);
          var expr = factExpr(f);
          var svgStr = buildPrintableFactSvg(f);
          var diagHints = [];
          if (f.op === 'mul' && f.a > 0 && f.b > 0 && (f.a + f.b) !== ans) {
            diagHints.push({ match: String(f.a + f.b), code: 'diag_add_not_mul', feedback: 'Multiply equal groups instead of adding the two numbers.' });
          } else if (f.op === 'mul' && (f.a === 0 || f.b === 0) && (f.a + f.b) !== 0) {
            diagHints.push({ match: String(f.a + f.b), code: 'diag_zero_rule', feedback: 'Zero groups or zero in each group makes a product of 0.' });
          } else if (f.op === 'sub' && (f.a + f.b) !== ans) {
            diagHints.push({ match: String(f.a + f.b), code: 'diag_wrong_operation', feedback: 'Check the minus sign and subtract rather than add.' });
          }
          return {
            id: 'mt-vp-' + String(i + 1).padStart(2, '0'),
            prompt: expr + ' = ?',
            word: expr,
            target: String(ans),
            acceptedAnswers: [String(ans)],
            answerKind: 'number',
            svgPrompt: svgStr,
            svgHint: svgStr,
            hintText: strategyHint(f),
            solutionText: expr + ' = ' + ans + ' (' + strategyCue(f) + ')',
            tag: (classifyFactStrategy(f) && classifyFactStrategy(f).label) || 'Math Fact',
            diagHints: diagHints
          };
        });
        var res = vp.downloadPracticeHtml(doc, win, {
          prefix: 'mt',
          fileName: 'Packets-mt-visual-practice-' + todayIso() + '.html',
          studioTitle: 'Math Facts Step by Step',
          title: setTitle,
          learners: parseLearnerCodes($('mt-learner') ? $('mt-learner').value : ''),
          homeLang: langCode,
          stationBilingual: bi,
          items: vpItems
        });
        if (statusEl) statusEl.textContent = res && res.ok ? ('Downloaded ' + res.fileName + ' (offline interactive visual math practice).') : 'Download unavailable in this browser.';
      }
      var vpApi = (win && win.AlloPacketMathVisualPractice) || (root && root.AlloPacketMathVisualPractice) || null;
      if (vpApi) { runExport(vpApi); return; }
      if (CORE && typeof CORE.loadStudioScript === 'function') {
        CORE.loadStudioScript(doc, win, 'packets_math_visual_practice.js').then(function () {
          runExport((win && win.AlloPacketMathVisualPractice) || (root && root.AlloPacketMathVisualPractice) || null);
        });
      }
    }
    if ($('mt-visual-practice')) $('mt-visual-practice').addEventListener('click', function () { downloadVisualPractice(null, $('mt-setup-status')); });
    if ($('mt-done-visual-practice')) $('mt-done-visual-practice').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.fact; }).filter(Boolean) : null;
      downloadVisualPractice(missed || (lastSummary && lastSummary.taughtFacts), $('mt-done-status'));
    });

    function downloadExitCheck(factsToUse, statusEl) {
      var list = resolveCurrentFactsList(factsToUse);
      if (!list.length) { if (statusEl) statusEl.textContent = 'Enter at least one math fact first.'; return; }
      if (!CORE || typeof CORE.downloadStudioQuickCheck !== 'function') {
        if (statusEl) statusEl.textContent = 'Offline Exit Check builder is unavailable on this page.';
        return;
      }
      var selFam = findFamilyById(famSelect ? famSelect.value : '');
      var setTitle = selFam ? (selFam.title + ' — Exit Check') : 'Math Facts — Exit Check';
      var langCode = langSelect ? String(langSelect.value || '') : '';
      return CORE.downloadStudioQuickCheck({
        doc: doc,
        win: win,
        prefix: 'mt',
        studioTitle: 'Math Facts Step by Step',
        title: setTitle,
        learners: parseLearnerCodes($('mt-learner') ? $('mt-learner').value : ''),
        homeLang: langCode,
        stationBilingual: bi,
        items: list.map(function (f, i) {
          var ans = factAnswer(f);
          var expr = factExpr(f);
          return {
            id: 'mt-chk-' + String(i + 1).padStart(2, '0'),
            prompt: expr + ' = ?',
            word: expr,
            target: String(ans),
            acceptedAnswers: [String(ans)],
            answerKind: 'number',
            svgPrompt: buildPrintableFactSvg(f),
            tag: (classifyFactStrategy(f) && classifyFactStrategy(f).label) || 'Math Fact'
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('mt-exit-check')) $('mt-exit-check').addEventListener('click', function () { downloadExitCheck(null, $('mt-setup-status')); });
    if ($('mt-done-exit-check')) $('mt-done-exit-check').addEventListener('click', function () {
      var ordered = [];
      var seen = Object.create(null);
      var addFact = function (f) {
        if (!f) return;
        var k = factExpr(f);
        if (seen[k]) return;
        seen[k] = true;
        ordered.push(f);
      };
      if (lastSummary && Array.isArray(lastSummary.needFirmUp)) lastSummary.needFirmUp.forEach(function (o) { addFact(o && o.fact); });
      if (lastSummary && Array.isArray(lastSummary.taughtFacts)) lastSummary.taughtFacts.forEach(addFact);
      downloadExitCheck(ordered.length ? ordered : null, $('mt-done-status'));
    });

    function downloadDocxWorksheet(factsToUse, statusEl) {
      var list = resolveCurrentFactsList(factsToUse);
      if (!list.length) { if (statusEl) statusEl.textContent = 'Enter at least one math fact first.'; return; }
      var selFam = findFamilyById(famSelect ? famSelect.value : '');
      var setTitle = selFam ? ('Math Facts Strategy Worksheet — ' + selFam.title) : 'Math Facts Strategy Worksheet';
      var first = list[0];
      CORE.downloadStudioVisualDocx({
        doc: doc,
        win: win,
        studioKey: 'mt',
        studioLabel: 'Math Facts Step by Step',
        title: setTitle,
        learners: parseLearnerCodes($('mt-learner') ? $('mt-learner').value : ''),
        homeLang: langSelect ? String(langSelect.value || '') : '',
        stationBilingual: bi,
        workspaceType: 'box',
        directions: 'Use the visual model and strategy cue to solve each fact, then check your work.',
        strategyCue: strategyCue(first),
        workedExamples: [{
          label: 'Strategy Model',
          prompt: factExpr(first) + ' = ' + factAnswer(first),
          steps: [strategyCue(first)],
          svg: buildPrintableFactSvg(first)
        }],
        items: list.map(function (f) {
          return {
            prompt: factExpr(f) + ' = ?',
            expression: factExpr(f),
            answer: String(factAnswer(f)),
            note: strategyCue(f),
            svg: buildPrintableFactSvg(f)
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('mt-docx')) $('mt-docx').addEventListener('click', function () { downloadDocxWorksheet(null, $('mt-setup-status')); });
    if ($('mt-done-docx')) $('mt-done-docx').addEventListener('click', function () {
      downloadDocxWorksheet(lastSummary && lastSummary.taughtFacts, $('mt-done-status'));
    });

    function downloadDeskScript(factsToPrint, statusEl) {
      var list = factsToPrint;
      if (!list || !list.length) {
        try { list = MP.parseFacts(String($('mt-facts').value || '').trim()).slice(0, MAX_TEACH_FACTS); } catch (_) { list = []; }
        if ($('mt-include-turnarounds') && $('mt-include-turnarounds').checked && list.length) list = expandWithTurnarounds(list);
        if ($('mt-include-inverses') && $('mt-include-inverses').checked && list.length) list = expandWithInverses(list);
      }
      if (!list.length) {
        if (statusEl) statusEl.textContent = 'Enter at least one math fact first.';
        return;
      }
      var selFam = findFamilyById(famSelect.value);
      var t = selFam ? ('Math Fact Desk Script — ' + selFam.title) : 'Math Fact Desk Script';
      var chosenLang = langSelect && langSelect.value ? [String(langSelect.value).trim()] : [];
      var html = buildMathTeachScriptHtml(list, { title: t, learners: $('mt-learner') ? $('mt-learner').value : '', homeLanguages: chosenLang, cvdPalette: cvdPalette });
      var name = 'Packets-math-desk-script-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready black-and-white teacher desk script).';
      announce('Downloaded teacher desk script ' + name + '.');
    }
    function downloadFamilyCard(factsToPrint, statusEl) {
      var list = factsToPrint;
      if (!list || !list.length) {
        try { list = MP.parseFacts(String($('mt-facts').value || '').trim()).slice(0, MAX_TEACH_FACTS); } catch (_) { list = []; }
        if ($('mt-include-turnarounds') && $('mt-include-turnarounds').checked && list.length) list = expandWithTurnarounds(list);
        if ($('mt-include-inverses') && $('mt-include-inverses').checked && list.length) list = expandWithInverses(list);
      }
      if (!list.length) {
        if (statusEl) statusEl.textContent = 'Enter at least one math fact first.';
        return;
      }
      var selFam = findFamilyById(famSelect.value);
      var t = selFam ? ('Home Math Strategy Card — ' + selFam.title) : 'Home Math Strategy Card';
      var chosenLang = langSelect && langSelect.value ? [String(langSelect.value).trim()] : [];
      var html = buildFamilyTakeHomeHtml(list, { title: t, learner: $('mt-learner') ? $('mt-learner').value : '', homeLang: chosenLang[0] || '', homeLanguages: chosenLang, stationBilingual: bi, cvdPalette: cvdPalette });
      var name = 'Packets-home-math-strategy-card-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready family take-home strategy card).';
      announce('Downloaded family strategy card ' + name + '.');
    }
    if ($('mt-print-script')) $('mt-print-script').addEventListener('click', function () { downloadDeskScript(null, $('mt-setup-status')); });
    if ($('mt-done-script')) $('mt-done-script').addEventListener('click', function () { downloadDeskScript(lastSummary && lastSummary.taughtFacts, $('mt-done-status')); });
    if ($('mt-family-card')) $('mt-family-card').addEventListener('click', function () { downloadFamilyCard(null, $('mt-setup-status')); });
    if ($('mt-done-family-card')) $('mt-done-family-card').addEventListener('click', function () { downloadFamilyCard(lastSummary && lastSummary.taughtFacts, $('mt-done-status')); });
    function downloadFlashcards(factsToPrint, statusEl) {
      var list = factsToPrint;
      if (!list || !list.length) {
        try { list = MP.parseFacts(String($('mt-facts').value || '').trim()).slice(0, MAX_TEACH_FACTS); } catch (_) { list = []; }
        if ($('mt-include-turnarounds') && $('mt-include-turnarounds').checked && list.length) list = expandWithTurnarounds(list);
        if ($('mt-include-inverses') && $('mt-include-inverses').checked && list.length) list = expandWithInverses(list);
      }
      if (!list.length) {
        if (statusEl) statusEl.textContent = 'Enter at least one math fact first.';
        return;
      }
      var selFam = findFamilyById(famSelect.value);
      var t = selFam ? ('Math Strategy Flashcards — ' + selFam.title) : 'Math Strategy Flashcards';
      var html = buildMathFlashcardsHtml(list, { title: t, cvdPalette: cvdPalette });
      var name = 'Packets-math-strategy-flashcards-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (cut-and-fold visual strategy flashcards).';
      announce('Downloaded strategy flashcards ' + name + '.');
    }
    if ($('mt-flashcards')) $('mt-flashcards').addEventListener('click', function () { downloadFlashcards(null, $('mt-setup-status')); });
    if ($('mt-strategy-poster')) {
      $('mt-strategy-poster').addEventListener('click', function () {
        var list = [];
        try { list = MP.parseFacts(String($('mt-facts').value || '').trim()).slice(0, MAX_TEACH_FACTS); } catch (_) { list = []; }
        if (!list.length) { $('mt-setup-status').textContent = 'Enter at least one math fact first.'; return; }
        var selFam = findFamilyById(famSelect.value);
        var t = selFam ? ('Math Strategy Poster — ' + selFam.title) : 'Math Strategy Anchor Poster';
        var html = buildMathStrategyPosterHtml(list, { title: t, cvdPalette: cvdPalette });
        var name = 'Packets-math-strategy-poster-' + todayIso() + '.html';
        downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
        $('mt-setup-status').textContent = 'Downloaded ' + name + ' (1-page strategy anchor poster & cut-off desk strip).';
        announce('Downloaded strategy poster ' + name + '.');
      });
    }
    if ($('mt-recording-sheet')) {
      $('mt-recording-sheet').addEventListener('click', function () {
        var list = [];
        try { list = MP.parseFacts(String($('mt-facts').value || '').trim()).slice(0, MAX_TEACH_FACTS); } catch (_) { list = []; }
        if (!list.length) { $('mt-setup-status').textContent = 'Enter at least one math fact first.'; return; }
        var selFam = findFamilyById(famSelect.value);
        var t = selFam ? ('Board-Mode Response Sheet — ' + selFam.title) : 'Board-Mode Math Response Sheet';
        var html = buildMathRecordingSheetHtml(list, { title: t, cvdPalette: cvdPalette });
        var name = 'Packets-math-recording-sheet-' + todayIso() + '.html';
        downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
        $('mt-setup-status').textContent = 'Downloaded ' + name + ' (student Board-Mode response sheet with fold-under key).';
        announce('Downloaded student recording sheet ' + name + '.');
      });
    }
    if ($('mt-done-flashcards')) $('mt-done-flashcards').addEventListener('click', function () { downloadFlashcards(lastSummary && lastSummary.taughtFacts, $('mt-done-status')); });
    function downloadTriangleCards(factsList, statusEl) {
      var list = Array.isArray(factsList) && factsList.length ? factsList : [];
      if (!list.length) {
        try { list = MP.parseFacts(String($('mt-facts').value || '').trim()).slice(0, MAX_TEACH_FACTS); } catch (_) { list = []; }
      }
      if (!list.length) {
        if (statusEl) statusEl.textContent = 'Enter at least one math fact first.';
        return;
      }
      var selFam = findFamilyById(famSelect ? famSelect.value : '');
      var t = selFam ? ('Fact-Family Triangle Cards — ' + selFam.title) : 'Fact-Family Triangle Practice Cards';
      var html = buildFactTriangleCardsHtml(list, { title: t, cvdPalette: cvdPalette });
      var name = 'Packets-math-triangle-cards-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (cut-apart fact-family triangle cards with inverse equations).';
      announce('Downloaded fact-family triangle cards ' + name + '.');
    }
    if ($('mt-triangle-cards')) $('mt-triangle-cards').addEventListener('click', function () { downloadTriangleCards(null, $('mt-setup-status')); });
    if ($('mt-done-triangle-cards')) $('mt-done-triangle-cards').addEventListener('click', function () { downloadTriangleCards(lastSummary && lastSummary.taughtFacts, $('mt-done-status')); });
    function downloadFluencyGrid(factsList, statusEl) {
      var list = Array.isArray(factsList) && factsList.length ? factsList : [];
      if (!list.length) {
        try { list = MP.parseFacts(String($('mt-facts').value || '').trim()).slice(0, MAX_TEACH_FACTS); } catch (_) { list = []; }
      }
      if (!list.length) {
        if (statusEl) statusEl.textContent = 'Enter at least one math fact first.';
        return;
      }
      var selFam = findFamilyById(famSelect ? famSelect.value : '');
      var t = selFam ? ('2-Minute Fluency Grid — ' + selFam.title) : '2-Minute Partner Math Fluency Grid';
      var html = buildMathFluencyGridHtml(list, { title: t, cvdPalette: cvdPalette });
      var name = 'Packets-math-fluency-grid-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (24-item partner & self-check fluency grid with fold-under key).';
      announce('Downloaded partner fluency grid ' + name + '.');
    }
    if ($('mt-fluency-grid')) $('mt-fluency-grid').addEventListener('click', function () { downloadFluencyGrid(null, $('mt-setup-status')); });
    if ($('mt-done-fluency-grid')) $('mt-done-fluency-grid').addEventListener('click', function () { downloadFluencyGrid(lastSummary && lastSummary.taughtFacts, $('mt-done-status')); });
    function copyShareLink(factsList, statusEl, noteLabel) {
      var list = Array.isArray(factsList) ? factsList : [];
      if (!list.length) {
        try { list = MP.parseFacts(String($('mt-facts').value || '').trim()).slice(0, MAX_TEACH_FACTS); } catch (_) { list = []; }
      }
      if (!list.length) {
        if (statusEl) statusEl.textContent = 'Enter at least one valid math fact first.';
        return;
      }
      var rel = buildShareableTeachUrl({
        facts: list,
        learners: $('mt-learner') ? $('mt-learner').value : '',
        waitSeconds: $('mt-wait-seconds') ? $('mt-wait-seconds').value : '3',
        paceMinutes: $('mt-pace-minutes') ? $('mt-pace-minutes').value : '5',
        quick: !!($('mt-ask-only') && $('mt-ask-only').checked)
      });
      var fullUrl = rel;
      try {
        if (win.location && win.location.href && /^https?:/i.test(win.location.href)) {
          fullUrl = new URL(rel, win.location.href).href;
        }
      } catch (_) {}
      var doneMsg = 'Copied ' + (noteLabel || 'shareable set link') + ' (' + list.length + (list.length === 1 ? ' fact' : ' facts') + ', code names only).';
      copyTextOffline(doc, win, fullUrl, function () {
        if (statusEl) statusEl.textContent = doneMsg;
      }, function () {
        if (statusEl) statusEl.textContent = fullUrl;
      });
    }
    if ($('mt-copy-share-link')) $('mt-copy-share-link').addEventListener('click', function () { copyShareLink(null, $('mt-setup-status'), 'shareable set link'); });
    if ($('mt-copy-missed')) {
      $('mt-copy-missed').addEventListener('click', function () {
        var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) ? lastSummary.needFirmUp.map(function (o) { return o.expr; }).filter(Boolean) : [];
        if (!missed.length) { $('mt-done-status').textContent = 'No missed facts in this session.'; return; }
        var text = missed.join(', ');
        copyTextOffline(doc, win, text, function () {
          if ($('mt-done-status')) $('mt-done-status').textContent = 'Copied ' + missed.length + (missed.length === 1 ? ' missed fact: ' : ' missed facts: ') + text;
        }, function () {
          if ($('mt-done-status')) $('mt-done-status').textContent = text;
        });
      });
    }
    if ($('mt-done-copy-missed-link')) {
      $('mt-done-copy-missed-link').addEventListener('click', function () {
        var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) ? lastSummary.needFirmUp.map(function (o) { return o.fact; }).filter(Boolean) : [];
        copyShareLink(missed, $('mt-done-status'), 'missed-facts firm-up link');
      });
    }
    if ($('mt-done-missed-flashcards')) {
      $('mt-done-missed-flashcards').addEventListener('click', function () {
        var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) ? lastSummary.needFirmUp.map(function (o) { return o.fact; }).filter(Boolean) : [];
        if (!missed.length) { $('mt-done-status').textContent = 'No missed facts in this session.'; return; }
        downloadFlashcards(missed, $('mt-done-status'));
      });
    }
    if ($('mt-done-missed-triangles')) {
      $('mt-done-missed-triangles').addEventListener('click', function () {
        var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) ? lastSummary.needFirmUp.map(function (o) { return o.fact; }).filter(Boolean) : [];
        if (!missed.length) { $('mt-done-status').textContent = 'No missed facts in this session.'; return; }
        downloadTriangleCards(missed, $('mt-done-status'));
      });
    }
    if ($('mt-done-missed-family')) {
      $('mt-done-missed-family').addEventListener('click', function () {
        var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) ? lastSummary.needFirmUp.map(function (o) { return o.fact; }).filter(Boolean) : [];
        if (!missed.length) { $('mt-done-status').textContent = 'No missed facts in this session.'; return; }
        downloadFamilyCard(missed, $('mt-done-status'));
      });
    }

    $('mt-next-phase').addEventListener('click', function () {
      if (!session) return;
      var nextPh = session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Moved to ' + (nextPh === 'together' ? 'Step 2: Solve together.' : (nextPh === 'ask' ? 'Step 3: Cover and ask.' : 'next step.')));
    });
    $('mt-reveal').addEventListener('click', function () {
      if (!session) return;
      session.reveal();
      var cur = session.current();
      renderLive();
      announce(cur ? ('Revealed answer: ' + cur.expr + ' equals ' + cur.answer + '.') : 'Revealed answer.');
    });
    $('mt-got-it').addEventListener('click', function () {
      if (!session) return;
      session.mark(true);
      resetGroupMarks();
      renderLive();
      announce('Marked Got it.');
    });
    $('mt-not-yet').addEventListener('click', function () {
      if (!session) return;
      session.mark(false);
      resetGroupMarks();
      renderLive();
      announce('Marked Not yet. Review correction steps.');
    });
    if ($('mt-save-group-turn')) {
      $('mt-save-group-turn').addEventListener('click', function () {
        if (!session) return;
        session.markGroup(pendingGroupMarks);
        resetGroupMarks();
        renderLive();
        announce('Recorded small-group marks.');
      });
    }
    $('mt-fix-continue').addEventListener('click', function () {
      if (!session) return;
      session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Continuing to next fact.');
    });
    if ($('mt-undo')) {
      $('mt-undo').addEventListener('click', function () {
        if (session && typeof session.undo === 'function' && session.undo()) {
          resetGroupMarks();
          renderLive();
          announce('Undid last mark.');
        }
      });
    }
    $('mt-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('mt-cancel').addEventListener('click', function () {
      stopWaitTimer();
      stopMtTimer();
      doc.body.classList.remove('mt-board-mode');
      $('mt-live').hidden = true;
      $('mt-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('mt-setup'), { block: 'start' });
      announce('Returned to math fact setup.');
    });
    $('mt-teach-again').addEventListener('click', function () {
      $('mt-done').hidden = true;
      $('mt-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('mt-setup'), { block: 'start' });
      announce('Ready to choose another math fact set.');
    });

    CORE.mountShortcutToggle(doc, $('mt-board-toggle') && $('mt-board-toggle').parentNode, { toggleId: 'mt-board-toggle' });
    $('mt-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('mt-board-mode');
      $('mt-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('mt-text-size')) {
      $('mt-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('mt-text-lg');
        $('mt-text-size').setAttribute('aria-pressed', String(on));
        $('mt-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }
    syncHideVisualBtn();
    if ($('mt-hide-visual-pre')) {
      $('mt-hide-visual-pre').addEventListener('click', function () {
        hideVisualPreReveal = !hideVisualPreReveal;
        peekVisualOnAsk = false;
        syncHideVisualBtn();
        if (session && !session.isDone()) renderLive();
      });
    }
    if ($('mt-visual-toggle')) {
      $('mt-visual-toggle').addEventListener('click', function () {
        if (session && session.phase() === 'ask' && !session.revealed()) {
          if (!hideVisualPreReveal) {
            hideVisualPreReveal = true;
            peekVisualOnAsk = false;
            syncHideVisualBtn();
          } else {
            peekVisualOnAsk = !peekVisualOnAsk;
            if (peekVisualOnAsk) session.noteHint();
          }
          renderLive();
          announce(peekVisualOnAsk ? 'Showing visual hint.' : 'Hid visual hint.');
          return;
        }
        showVisualModel = !showVisualModel;
        $('mt-visual-toggle').setAttribute('aria-pressed', String(showVisualModel));
        $('mt-visual-toggle').textContent = showVisualModel ? 'Visual model: On (V)' : 'Visual model: Off (V)';
        if (session && !session.isDone()) renderLive();
        announce(showVisualModel ? 'Visual model turned on.' : 'Visual model turned off.');
      });
    }
    if ($('mt-visual-style')) {
      $('mt-visual-style').addEventListener('click', function () {
        visualStyle = visualStyle === 'auto' ? 'triangle' : (visualStyle === 'triangle' ? 'number_line' : 'auto');
        if (session && session.phase() === 'ask' && !session.revealed()) {
          peekVisualOnAsk = true;
          session.noteHint();
        }
        var lbl = visualStyle === 'triangle' ? 'Model: Fact triangle (M)'
          : (visualStyle === 'number_line' ? 'Model: Number line (M)' : 'Model: Auto (M)');
        $('mt-visual-style').setAttribute('aria-pressed', String(visualStyle !== 'auto'));
        $('mt-visual-style').textContent = lbl;
        if (session && !session.isDone()) renderLive();
        announce('Switched visual model to ' + (visualStyle === 'triangle' ? 'fact triangle.' : (visualStyle === 'number_line' ? 'number line.' : 'auto.')));
      });
    }
    if ($('mt-cue-toggle')) {
      $('mt-cue-toggle').addEventListener('click', function () {
        if (session && !session.isDone() && session.phase() === 'ask') {
          peekCueOnAsk = !peekCueOnAsk;
          if (peekCueOnAsk) session.noteHint();
          announce(peekCueOnAsk ? 'Showing strategy hint.' : 'Hid strategy hint.');
        } else {
          showStrategyCue = !showStrategyCue;
          announce(showStrategyCue ? 'Strategy cue turned on.' : 'Strategy cue turned off.');
        }
        if (session && !session.isDone()) renderLive();
      });
    }
    if ($('mt-speak')) {
      $('mt-speak').addEventListener('click', function () { speakCurrentCard({ userInitiated: true }); });
    }
    if ($('mt-timer-toggle')) {
      $('mt-timer-toggle').addEventListener('click', toggleMtTimer);
    }
    if ($('mt-timer-reset')) {
      $('mt-timer-reset').addEventListener('click', function () {
        stopMtTimer();
        mtPaceSec = readConfiguredPaceSec();
        syncMtTimerUi();
        announce('Reset pacing timer.');
      });
    }

    CORE.wireStudioShortcuts(doc, {
      prefix: 'mt',
      checkPhase: 'ask',
      advancePhases: ['show', 'together', 'fix'],
      getSession: function () { return session; },
      getPendingMarks: function () { return pendingGroupMarks; },
      renderLive: renderLive,
      onAfterUndo: function () { resetGroupMarks(); renderLive(); announce('Undid last mark.'); },
      onAdvance: function () { session.advancePhase(); resetGroupMarks(); renderLive(); },
      onMarked: function () { resetGroupMarks(); renderLive(); },
      onSpeak: function () {
        var btn = $('mt-speak');
        var diReady = !!(hasDiAudio || (btn && btn.dataset && btn.dataset.diBankWired === '1'));
        if (!canSpeakLocal && !diReady) return false;
        if (btn && btn.dataset && btn.dataset.diBankWired === '1') btn.click();
        else if (canSpeakLocal) speakCurrentCard();
        else if (btn && !btn.hidden) btn.click();
        return true;
      },
      onKey: function (k, ph, ev) {
        if (k === 'm' && $('mt-visual-style')) { ev.preventDefault(); $('mt-visual-style').click(); return true; }
        if ((k === 'p' || k === 't') && $('mt-timer-toggle')) { ev.preventDefault(); toggleMtTimer(); return true; }
        if (k === 'v') {
          if (ph === 'ask' && !session.revealed() && $('mt-hide-visual-pre')) {
            ev.preventDefault();
            $('mt-hide-visual-pre').click();
            return true;
          }
          if ($('mt-visual-toggle')) {
            ev.preventDefault();
            $('mt-visual-toggle').click();
            return true;
          }
        }
        if (k === 'h' && $('mt-cue-toggle')) { ev.preventDefault(); $('mt-cue-toggle').click(); return true; }
        return false;
      }
    });

    function currentCsv() {
      var learner = String(($('mt-learner') && $('mt-learner').value) || '').trim() || 'SmallGroup';
      return buildTeachingResultCsv(lastSummary, { learner: learner, title: activeTitle });
    }

    $('mt-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-math-teaching-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('mt-done-status').textContent = 'Saved ' + name + '. Drop it onto Add up results anytime.';
      announce('Saved teaching record CSV ' + name + '.');
    });

    $('mt-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv();
      var name = 'Packets-math-teaching-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html',
          '#import-results'
        ).catch(function () {
          downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
          $('mt-done-status').textContent = 'Downloaded ' + name + ' locally.';
        });
      } else {
        downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
      }
    });

    $('mt-send-sheets').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv();
      var name = 'Packets-math-teaching-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html',
          '#deliver-file'
        ).catch(function () {
          downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
        });
      } else {
        downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
      }
    });

    var unsavedSessionWork = false;
    $('mt-save-firmup').addEventListener('click', function () {
      var name = 'Packets-math-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      unsavedSessionWork = false;
      $('mt-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpFacts(firmUpStore).length + ' active firm-up facts).';
    });
    if (SHELL) {
      shellRecovery = SHELL.createSessionRecovery('alloflow-teach-recovery/mt', {
        doc: doc,
        hostEl: $('mt-setup'),
        restore: function (snap) {
          if (snap.preset && $('mt-family')) $('mt-family').value = snap.preset;
          if (snap.itemsText && $('mt-facts')) $('mt-facts').value = snap.itemsText;
          if ($('mt-start')) $('mt-start').click();
        }
      });
      shellRecovery.mountPrompt($('mt-setup'), doc);
      SHELL.wireCopyRecapButton(doc, 'mt-copy-summary', function () { return lastSummary ? buildMathTeachSummaryText(lastSummary, { title: activeTitle + ' — Summary', date: todayIso(), graduated: lastGraduated }) : ''; }, 'mt-done-status');
      visualShield = SHELL.wireAntiSpoilerVisualShield(doc, { prefix: 'mt', visualElId: '', shieldId: 'mt-visual-shield', toggleBtnId: 'mt-hide-visual-pre', bindToggleBtn: false, isCheckPhase: function () { return !!(session && session.phase() === 'ask'); }, isRevealed: function () { return !!(session && session.revealed()); } });
    }

    if ($('mt-clear-mastered')) {
      $('mt-clear-mastered').addEventListener('click', function () {
        var kept = Object.create(null);
        Object.keys(firmUpStore.facts || {}).forEach(function (k) {
          var r = firmUpStore.facts[k];
          if (r && r.status !== 'mastered') kept[k] = r;
        });
        firmUpStore = normalizeFirmUpStore({ kind: FIRMUP_KIND, moveOnDays: firmUpStore.moveOnDays, facts: kept });
        persistFirmUpIfOptedIn();
        renderFirmUpBanner();
        $('mt-setup-status').textContent = 'Cleared mastered bank (active firm-up facts kept).';
      });
    }

    if ($('mt-print-summary')) {
      $('mt-print-summary').addEventListener('click', function () {
        if (!lastSummary) return;
        var html = buildMathTeachSummaryHtml(lastSummary, { title: activeTitle + ' — Summary', date: todayIso(), graduated: lastGraduated, cvdPalette: cvdPalette });
        if (!html) return;
        var name = 'Packets-math-teaching-summary-' + todayIso() + '.html';
        downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
        $('mt-done-status').textContent = 'Downloaded ' + name + ' (print-ready 1-page session summary).';
        announce('Downloaded session summary ' + name + '.');
      });
    }

    if ($('mt-copy-summary') && $('mt-copy-summary').getAttribute('data-ts-recap-wired') !== '1') {
      $('mt-copy-summary').addEventListener('click', function () {
        if (!lastSummary) return;
        var txt = buildMathTeachSummaryText(lastSummary, { title: activeTitle + ' — Summary', date: todayIso(), graduated: lastGraduated });
        if (!txt) return;
        copyTextOffline(doc, win, txt, function () {
          $('mt-done-status').textContent = 'Copied session recap (code names only).';
        }, function () {
          $('mt-done-status').textContent = 'Copy unavailable on this browser; use Download 1-page session summary.';
        });
      });
    }

    if ($('mt-reteach-missed-now')) {
      $('mt-reteach-missed-now').addEventListener('click', function () {
        if (!lastSummary || !Array.isArray(lastSummary.needFirmUp) || !lastSummary.needFirmUp.length) return;
        var missedFacts = lastSummary.needFirmUp.map(function (o) { return o.fact; }).filter(Boolean);
        if (!missedFacts.length) return;
        var codes = Array.isArray(lastSummary.learners) && lastSummary.learners.length
          ? lastSummary.learners.slice()
          : parseLearnerCodes($('mt-learner') ? $('mt-learner').value : '');
        session = createTeachingSession(missedFacts, { firmUpFacts: [], learners: codes });
        mtPaceSec = readConfiguredPaceSec();
        stopMtTimer();
        resetGroupMarks();
        $('mt-done').hidden = true;
        $('mt-setup').hidden = true;
        $('mt-live').hidden = false;
        renderLive();
      });
    }
    if ($('mt-reteach-ir-mix')) {
      $('mt-reteach-ir-mix').addEventListener('click', function () {
        if (!lastSummary || !Array.isArray(lastSummary.needFirmUp) || !lastSummary.needFirmUp.length) return;
        var missedFacts = lastSummary.needFirmUp.map(function (o) { return o.fact; }).filter(Boolean);
        var knownFacts = (Array.isArray(lastSummary.firstTryRight) ? lastSummary.firstTryRight : []).map(function (o) { return o.fact; }).filter(Boolean);
        var irQueue = buildIncrementalRehearsalQueue(missedFacts, knownFacts);
        if (!irQueue.length) return;
        var codes = Array.isArray(lastSummary.learners) && lastSummary.learners.length
          ? lastSummary.learners.slice()
          : parseLearnerCodes($('mt-learner') ? $('mt-learner').value : '');
        session = createTeachingSession(irQueue, { firmUpFacts: [], learners: codes });
        mtPaceSec = readConfiguredPaceSec();
        stopMtTimer();
        resetGroupMarks();
        $('mt-done').hidden = true;
        $('mt-setup').hidden = true;
        $('mt-live').hidden = false;
        renderLive();
      });
    }
    if ($('mt-done-missed-check')) {
      $('mt-done-missed-check').addEventListener('click', function () {
        if (!lastSummary || !Array.isArray(lastSummary.needFirmUp) || !lastSummary.needFirmUp.length) return;
        var lines = lastSummary.needFirmUp.map(function (o) { return o.expr; }).filter(Boolean).join('\n');
        if (!lines) return;
        var title = 'Quick check (missed facts): ' + activeTitle.replace(/^Teach\s+/i, '');
        if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirectDraft === 'function') {
          win.AlloPacketHandoff.redirectDraft(
            { kind: 'math_own_check', problems: lines, title: title },
            'packets-check.html'
          ).catch(function () {
            win.location.href = 'packets-check.html#own=' + encodeURIComponent(lines);
          });
        } else {
          win.location.href = 'packets-check.html#own=' + encodeURIComponent(lines);
        }
      });
    }

    $('mt-quick-check').addEventListener('click', function () {
      if (!lastSummary || !lastSummary.taughtLines.length) return;
      var lines = lastSummary.taughtLines.join('\n');
      var title = 'Quick check: ' + activeTitle.replace(/^Teach\s+/i, '');
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirectDraft === 'function') {
        win.AlloPacketHandoff.redirectDraft(
          { kind: 'math_own_check', problems: lines, title: title },
          'packets-check.html'
        ).catch(function () {
          win.location.href = 'packets-check.html#own=' + encodeURIComponent(lines);
        });
      } else {
        win.location.href = 'packets-check.html#own=' + encodeURIComponent(lines);
      }
    });

    function buildFollowupPracticePacket() {
      if (!lastSummary || !lastSummary.taughtFacts.length || !loader) return null;
      var lesson = MP.lessonFromMathPractice({
        loader: loader,
        facts: lastSummary.taughtFacts,
        mode: 'ccc',
        teachMissed: true
      });
      var built = MP.buildMathPracticePacket({
        loader: loader,
        lesson: lesson,
        repeatMissed: true,
        title: activeTitle.replace(/^Teach\s+/i, 'Practice '),
        learner: String(($('mt-learner') && $('mt-learner').value) || '').trim() || undefined
      });
      return built && built.html ? built.html : null;
    }

    $('mt-build-practice').addEventListener('click', function () {
      var html = buildFollowupPracticePacket();
      if (!html) { $('mt-done-status').textContent = 'Could not build the offline practice file.'; return; }
      var name = 'Packets-math-practice-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      $('mt-done-status').textContent = 'Downloaded ' + name + ' (works offline with zero accounts).';
      announce('Downloaded offline practice file ' + name + '.');
    });

    $('mt-practice-drive').addEventListener('click', function () {
      var html = buildFollowupPracticePacket();
      if (!html) return;
      var name = 'Packets-math-practice-' + todayIso() + '.html';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(html);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html',
          '#deliver-file'
        ).catch(function () {
          downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
        });
      } else {
        downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      }
    });

    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('beforeunload', function (ev) {
        if (lastSummary && (unsavedSessionWork || !$('mt-done-status') || !/Saved|Downloaded/i.test($('mt-done-status').textContent || ''))) {
          ev.preventDefault();
          ev.returnValue = '';
        }
      });
    }
  }

  function buildFactTriangleSvg(doc, fact, showAnswer, opts) {
    if (!doc || !fact || !OP_SYMBOL[fact.op]) return null;
    var useCvd = isCvdActive(doc, opts);
    var NS = 'http://www.w3.org/2000/svg';
    var mk = function (tag, attrs) {
      var n = doc.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
      return n;
    };
    var a = Math.round(Number(fact.a) || 0);
    var b = Math.round(Number(fact.b) || 0);
    var ans = factAnswer(fact);
    if (!isFinite(ans)) return null;
    var isAddSub = fact.op === 'add' || fact.op === 'sub';
    var opLabel = isAddSub ? '+ / \u2212' : '\u00d7 / \u00f7';
    var topVal = '', leftVal = '', rightVal = '';
    if (fact.op === 'add' || fact.op === 'mul') {
      topVal = showAnswer ? String(ans) : '?';
      leftVal = String(a);
      rightVal = String(b);
    } else {
      topVal = String(a);
      leftVal = String(b);
      rightVal = showAnswer ? String(ans) : '?';
    }
    var svgAttrs = {
      class: 'mt-visual-svg',
      viewBox: '0 0 240 164',
      width: 240,
      height: 164,
      role: 'img',
      focusable: 'false',
      'data-mt-fact-triangle': '1',
      'aria-label': 'Fact-family triangle (' + opLabel + '): top ' + topVal + ', bottom left ' + leftVal + ', bottom right ' + rightVal
    };
    if (useCvd) svgAttrs['data-cvd-palette'] = 'okabe-ito';
    var svg = mk('svg', svgAttrs);
    svg.appendChild(mk('polygon', useCvd
      ? { class: 'mt-tri-poly', points: '120,14 222,150 18,150', fill: '#E6F4FA', stroke: OKABE_ITO.blue, 'stroke-width': 3 }
      : { class: 'mt-tri-poly', points: '120,14 222,150 18,150' }));
    var tTop = mk('text', useCvd ? { class: 'mt-tri-top', x: 120, y: 66, fill: OKABE_ITO.blue } : { class: 'mt-tri-top', x: 120, y: 66 });
    tTop.textContent = topVal;
    svg.appendChild(tTop);
    var tOp = mk('text', useCvd ? { class: 'mt-tri-op', x: 120, y: 102, fill: OKABE_ITO.vermillion } : { class: 'mt-tri-op', x: 120, y: 102 });
    tOp.textContent = opLabel;
    svg.appendChild(tOp);
    var tLeft = mk('text', useCvd ? { class: 'mt-tri-num', x: 64, y: 140, fill: '#111111' } : { class: 'mt-tri-num', x: 64, y: 140 });
    tLeft.textContent = leftVal;
    svg.appendChild(tLeft);
    var tRight = mk('text', useCvd ? { class: 'mt-tri-num', x: 176, y: 140, fill: '#111111' } : { class: 'mt-tri-num', x: 176, y: 140 });
    tRight.textContent = rightVal;
    svg.appendChild(tRight);
    return svg;
  }

  function buildNumberLineJumpSvg(doc, fact, showAnswer, opts) {
    if (!doc || !fact || !OP_SYMBOL[fact.op]) return null;
    var useCvd = isCvdActive(doc, opts);
    var NS = 'http://www.w3.org/2000/svg';
    var mk = function (tag, attrs) {
      var n = doc.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
      return n;
    };
    var a = Math.round(Number(fact.a) || 0);
    var b = Math.round(Number(fact.b) || 0);
    var ans = factAnswer(fact);
    if (!isFinite(ans)) return null;
    var w = 360, h = 112, yAxis = 78;
    var endDisp = showAnswer ? String(ans) : '?';
    var desc = '';
    var nlAttrs = {
      class: 'mt-visual-svg',
      viewBox: '0 0 ' + w + ' ' + h,
      width: w,
      height: h,
      role: 'img',
      focusable: 'false',
      'data-mt-number-line': '1'
    };
    if (useCvd) nlAttrs['data-cvd-palette'] = 'okabe-ito';
    var svg = mk('svg', nlAttrs);
    svg.appendChild(mk('line', useCvd
      ? { class: 'mt-nl-axis', x1: 26, y1: yAxis, x2: 334, y2: yAxis, stroke: '#111111', 'stroke-width': 2.8 }
      : { class: 'mt-nl-axis', x1: 26, y1: yAxis, x2: 334, y2: yAxis }));
    var addDot = function (x, label) {
      svg.appendChild(mk('circle', useCvd
        ? { class: 'mt-nl-dot', cx: x, cy: yAxis, r: 5.5, fill: OKABE_ITO.green, stroke: '#004D38', 'stroke-width': 1.8 }
        : { class: 'mt-nl-dot', cx: x, cy: yAxis, r: 5 }));
      var t = mk('text', { class: 'mt-nl-tick', x: x, y: yAxis + 22 });
      t.textContent = String(label);
      svg.appendChild(t);
    };
    var addArc = function (x1, x2, label, isSub) {
      var mid = Math.round((x1 + x2) / 2);
      var peak = Math.max(18, yAxis - Math.min(48, Math.max(26, Math.round(Math.abs(x2 - x1) * 0.28))));
      var arcAttrs = {
        class: isSub ? 'mt-nl-arc-sub' : 'mt-nl-arc',
        d: 'M ' + x1 + ' ' + yAxis + ' Q ' + mid + ' ' + peak + ' ' + x2 + ' ' + yAxis
      };
      if (useCvd) {
        arcAttrs.fill = 'none';
        arcAttrs.stroke = isSub ? OKABE_ITO.vermillion : OKABE_ITO.blue;
        arcAttrs['stroke-width'] = 3;
        if (isSub) arcAttrs['stroke-dasharray'] = '6 3';
      }
      svg.appendChild(mk('path', arcAttrs));
      var t = mk('text', useCvd
        ? { class: 'mt-nl-hop', x: mid, y: Math.max(15, peak + 4), fill: isSub ? '#8C3B00' : '#004C7A' }
        : { class: 'mt-nl-hop', x: mid, y: Math.max(15, peak + 4) });
      t.textContent = label;
      svg.appendChild(t);
    };
    if (fact.op === 'add') {
      if (a > 0 && a < 10 && ans > 10) {
        var toTen = 10 - a;
        var rest = b - toTen;
        addDot(48, a);
        addDot(190, 10);
        addDot(312, endDisp);
        addArc(48, 190, '+' + toTen, false);
        addArc(190, 312, '+' + rest, false);
        desc = 'Open number line bridge through 10: start at ' + a + ', jump +' + toTen + ' to 10, then +' + rest + ' to ' + endDisp;
      } else {
        addDot(64, a);
        addDot(296, endDisp);
        addArc(64, 296, '+' + b, false);
        desc = 'Open number line jump: start at ' + a + ', jump +' + b + ' to ' + endDisp;
      }
    } else if (fact.op === 'sub') {
      if (a > 10 && ans < 10 && b > (a - 10)) {
        var downTen = a - 10;
        var rem = b - downTen;
        addDot(312, a);
        addDot(180, 10);
        addDot(48, endDisp);
        addArc(312, 180, '\u2212' + downTen, true);
        addArc(180, 48, '\u2212' + rem, true);
        desc = 'Open number line bridge back through 10: start at ' + a + ', jump -' + downTen + ' to 10, then -' + rem + ' to ' + endDisp;
      } else {
        addDot(296, a);
        addDot(64, endDisp);
        addArc(296, 64, '\u2212' + b, true);
        desc = 'Open number line backward jump: start at ' + a + ', jump -' + b + ' to ' + endDisp;
      }
    } else if (fact.op === 'mul') {
      if (a === 0 || b === 0) {
        addDot(170, endDisp);
        desc = 'The start and end coincide. How far do ' + a + ' jumps of ' + b + ' take you?';
      } else if (a > 5) {
        var anchor = 5 * b;
        var extra = a - 5;
        addDot(42, 0);
        addDot(196, anchor);
        addDot(318, endDisp);
        addArc(42, 196, '5 \u00d7 ' + b + ' (+' + anchor + ')', false);
        addArc(196, 318, '+' + extra + ' \u00d7 ' + b, false);
        desc = 'Multiplication landmark number line: 5 jumps of ' + b + ' to ' + anchor + ', plus ' + extra + ' more jumps of ' + b + ' to ' + endDisp;
      } else {
        var hops = Math.max(1, Math.min(5, a));
        var span = 270;
        var stepX = Math.round(span / hops);
        addDot(44, 0);
        for (var i = 0; i < hops; i++) {
          var sx = 44 + i * stepX;
          var ex = (i === hops - 1) ? 314 : (44 + (i + 1) * stepX);
          addArc(sx, ex, '+' + b, false);
          if (i < hops - 1) addDot(ex, (i + 1) * b);
        }
        addDot(314, endDisp);
        desc = 'Skip-count number line: ' + a + ' jumps of +' + b + ' landing at ' + endDisp;
      }
    } else {
      addDot(48, 0);
      addDot(312, a);
      addArc(48, 312, (showAnswer ? (ans + ' jumps of ' + b) : ('? jumps of ' + b)), false);
      desc = 'Division jumps on number line: from 0 to ' + a + ' in groups of ' + b + ' is ' + (showAnswer ? ans : '?') + ' jumps';
    }
    svg.setAttribute('aria-label', desc);
    return svg;
  }

  function buildFactTriangleCardsHtml(facts, opts) {
    var list = (Array.isArray(facts) ? facts : []).filter(function (f) { return f && OP_SYMBOL[f.op]; }).slice(0, 20);
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var useCvd = !!o.cvdPalette;
    var title = String(o.title || 'Fact-Family Triangle Practice Cards').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:10mm;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#111;background:#fff}',
      ':root{color-scheme:light}',
      'h1{margin:0 0 4px;font-size:1.3em}',
      '.meta{margin:0 0 10px;color:#333;font-size:.92em}',
      '.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '.card{border:1.5px dashed #333;border-radius:8px;padding:8px 10px;text-align:center;break-inside:avoid}',
      '.card svg{display:block;margin:2px auto 6px;max-width:190px;height:auto}',
      '.tri-poly{fill:#f4f7f6;stroke:#111;stroke-width:2.4;stroke-linejoin:round}',
      '.tri-top{fill:#111;font-size:24px;font-weight:800;text-anchor:middle}',
      '.tri-op{fill:#333;font-size:14px;font-weight:700;text-anchor:middle}',
      '.tri-num{fill:#111;font-size:22px;font-weight:700;text-anchor:middle}',
      '.fam{font-size:.9em;color:#222;margin:4px 0 0;line-height:1.35}',
      '.cue{font-size:.82em;color:#444;margin:3px 0 0}',
      buildPrintableA11yCss(useCvd),
      '@media (forced-colors: active){body,.card{background:Canvas;color:CanvasText;border-color:CanvasText}.meta,.fam,.cue{color:CanvasText}.tri-poly{fill:Canvas;stroke:CanvasText}.tri-top,.tri-op,.tri-num{fill:CanvasText}}',
      '@media print{body{padding:0;color:#000;background:#fff}.meta,.fam,.cue{color:#000}.card{border-color:#000;background:#fff;color:#000}.tri-poly{fill:#fff;stroke:#000}.tri-top,.tri-op,.tri-num{fill:#000}}'
    ].join('\n');
    var cards = list.map(function (f) {
      var a = Math.round(Number(f.a) || 0);
      var b = Math.round(Number(f.b) || 0);
      var ans = factAnswer(f);
      var isAddSub = f.op === 'add' || f.op === 'sub';
      var opLbl = isAddSub ? '+ / \u2212' : '\u00d7 / \u00f7';
      var top = (f.op === 'add' || f.op === 'mul') ? ans : a;
      var left = (f.op === 'add' || f.op === 'mul') ? a : b;
      var right = (f.op === 'add' || f.op === 'mul') ? b : ans;
      var eqs = isAddSub
        ? [left + ' + ' + right + ' = ' + top, right + ' + ' + left + ' = ' + top, top + ' \u2212 ' + left + ' = ' + right, top + ' \u2212 ' + right + ' = ' + left]
        : [left + ' \u00d7 ' + right + ' = ' + top, right + ' \u00d7 ' + left + ' = ' + top]
          .concat(left > 0 ? [top + ' \u00f7 ' + left + ' = ' + right] : [])
          .concat(right > 0 ? [top + ' \u00f7 ' + right + ' = ' + left] : []);
      var uniqEqs = eqs.filter(function (v, idx) { return eqs.indexOf(v) === idx; });
      return '<article class="card" data-mt-tri-card="1">'
        + '<svg viewBox="0 0 220 148" width="190" height="128" role="img" focusable="false" aria-label="Fact triangle ' + escHtml(top + ', ' + left + ', ' + right) + '">'
        + '<polygon class="tri-poly" points="110,12 204,136 16,136"/>'
        + '<text class="tri-top" x="110" y="58">' + escHtml(top) + '</text>'
        + '<text class="tri-op" x="110" y="92">' + escHtml(opLbl) + '</text>'
        + '<text class="tri-num" x="58" y="126">' + escHtml(left) + '</text>'
        + '<text class="tri-num" x="162" y="126">' + escHtml(right) + '</text>'
        + '</svg>'
        + '<p class="fam">' + escHtml(uniqEqs.join('  \u00b7  ')) + '</p>'
        + '<p class="cue">' + escHtml(strategyCue(f)) + '</p>'
        + '</article>';
    }).join('\n');
    return '<!DOCTYPE html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escHtml(title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n'
      + '<main data-mt-triangle-cards="1">\n'
      + '<h1>' + escHtml(title) + '</h1>\n'
      + '<p class="meta">Cut along dashed lines. Partner game: cover any ONE corner with your thumb and ask your partner to say the missing number and inverse fact!</p>\n'
      + '<div class="grid">\n' + cards + '\n</div>\n'
      + '</main>\n</body>\n</html>\n';
  }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    DEFAULT_MOVE_ON_DAYS: DEFAULT_MOVE_ON_DAYS,
    parseLearnerCodes: parseLearnerCodes,
    extractCodeNamesFromRosterText: extractCodeNamesFromRosterText,
    factAnswer: factAnswer,
    factExpr: factExpr,
    factKey: factKey,
    strategyCue: strategyCue,
    strategyHint: strategyHint,
    transferFact: transferFact,
    misconceptionFixHint: misconceptionFixHint,
    buildFactTriangleSvg: buildFactTriangleSvg,
    buildNumberLineJumpSvg: buildNumberLineJumpSvg,
    buildPrintableFactSvg: buildPrintableFactSvg,
    buildFactTriangleCardsHtml: buildFactTriangleCardsHtml,
    buildMathTeachScriptHtml: buildMathTeachScriptHtml,
    buildFamilyTakeHomeHtml: buildFamilyTakeHomeHtml,
    buildBatchMathFamilyCardsHtml: buildBatchMathFamilyCardsHtml,
    buildMathFlashcardsHtml: buildMathFlashcardsHtml,
    buildMathFluencyGridHtml: buildMathFluencyGridHtml,
    buildMathStrategyPosterHtml: buildMathStrategyPosterHtml,
    buildMathRecordingSheetHtml: buildMathRecordingSheetHtml,
    buildMathFormLines: buildMathFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildShareableTeachUrl: buildShareableTeachUrl,
    diagnoseMathSessionStrategies: diagnoseMathSessionStrategies,
    buildMathInterventionBlockHref: buildMathInterventionBlockHref,
    buildMathTeachSummaryHtml: buildMathTeachSummaryHtml,
    buildMathTeachSummaryText: buildMathTeachSummaryText,
    MIXED_SCREENER_SETS: MIXED_SCREENER_SETS,
    normalizeFirmUpStore: normalizeFirmUpStore,
    activeFirmUpFacts: activeFirmUpFacts,
    masteredFirmUpFacts: masteredFirmUpFacts,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    mergeFirmUpStores: mergeFirmUpStores,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    shuffleFactList: shuffleFactList,
    buildIncrementalRehearsalQueue: buildIncrementalRehearsalQueue,
    createTeachingSession: createTeachingSession,
    buildTeachingResultCsv: buildTeachingResultCsv,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketMathTeachStudio = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
