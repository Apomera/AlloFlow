// On-screen Direct Instruction Math Fact Teaching Studio (packets-math-teach.html).
// Zero AI, zero network (connect-src 'none'), pure arithmetic strategy cues,
// 1-minute firm-up queue (default move-on: Got it on first try on 2 different days),
// automatic delayed return after 2 facts, standard alloflow-packet-result/1 CSV export,
// and instant Teach-First -> Quick-Check / Practice handoffs.
(function (root) {
  'use strict';

  var FIRMUP_KIND = 'alloflow-math-firmup/1';
  var STORE_KEY = 'alloflow-math-teach-firmup/1';
  var DEFAULT_MOVE_ON_DAYS = 2;
  var WAIT_MS = 3000;
  var MAX_TEACH_FACTS = 20;
  var MAX_RECHECKS_PER_FACT = 2;

  var OP_SYMBOL = { add: '+', sub: '\u2212', mul: '\u00d7', div: '\u00f7' };

  function todayIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return d.toISOString().slice(0, 10);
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
      return 'Add the tens and ones cleanly: ' + expr + ' = ' + ans + '.';
    }
    if (f.op === 'sub') {
      if (b === 0) return 'Taking away 0 leaves ' + a + ' unchanged.';
      if (b === 1) return 'Count back 1 from ' + a + ' to reach ' + ans + '.';
      if (a === b) return 'Any number minus itself equals 0.';
      if (a === 10) return 'Use the Make-10 partner: ' + b + ' + ' + ans + ' = 10, so 10 \u2212 ' + b + ' = ' + ans + '.';
      if (ans === b) return 'Half of a double: ' + b + ' + ' + b + ' = ' + a + ', so ' + expr + ' = ' + ans + '.';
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
      return 'Break into known groups (like 5s or 2s) and add them up: ' + expr + ' = ' + ans + '.';
    }
    if (f.op === 'div') {
      if (a === 0) return 'Zero shared into ' + b + ' equal groups gives 0 in each group.';
      if (b === 1) return 'Dividing by 1 leaves ' + a + ' unchanged.';
      if (a === b) return 'Any nonzero number divided by itself equals 1.';
      return 'Think multiplication: ' + b + ' \u00d7 ? = ' + a + ' \u2192 ' + b + ' \u00d7 ' + ans + ' = ' + a + '.';
    }
    return expr + ' = ' + ans + '.';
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

  function parseLearnerCodes(raw) {
    var parts = String(raw || '').split(/[\r\n,;]+/).map(function (s) {
      return s.replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
    }).filter(Boolean);
    var out = [];
    for (var i = 0; i < parts.length && out.length < 6; i++) {
      if (out.indexOf(parts[i]) < 0) out.push(parts[i]);
    }
    return out.length ? out : ['SmallGroup'];
  }

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function buildMathTeachScriptHtml(facts, opts) {
    var list = Array.isArray(facts) ? facts.filter(function (f) { return f && OP_SYMBOL[f.op]; }) : [];
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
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
      '@media print{body{padding:0}}'
    ].join('\n');
    var studentCols = learners.length > 1
      ? learners.map(function (c) { return '<th>' + escHtml(c) + '</th>'; }).join('')
      : '<th>First try</th><th>Delayed return</th>';
    var bodyRows = list.map(function (f, i) {
      var eq = factExpr(f) + ' = ' + factAnswer(f);
      var cue = strategyCue(f);
      var tallyCells = learners.length > 1
        ? learners.map(function () { return '<td class="tally">[ ] +  [ ] \u2212</td>'; }).join('')
        : '<td class="tally">[ ] + &nbsp; [ ] \u2212</td><td class="tally">[ ] + &nbsp; [ ] \u2212</td>';
      return '<tr><td>' + (i + 1) + '</td><td class="eq">' + escHtml(eq) + '</td><td>' + escHtml(cue) + '</td>' + tallyCells + '</tr>';
    }).join('\n');
    return [
      '<!doctype html>',
      '<html lang="en">',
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
      '<table><thead><tr><th>#</th><th>Fact &amp; Answer</th><th>Strategy Cue</th>' + studentCols + '</tr></thead><tbody>',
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

  function buildFamilyTakeHomeHtml(facts, opts) {
    var list = Array.isArray(facts) ? facts.filter(function (f) { return f && OP_SYMBOL[f.op]; }) : [];
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var title = String(o.title || 'Home Math Strategy Card').trim().slice(0, 120);
    var learnerLabel = String(o.learner || '').replace(/[^\w .,-]+/g, '').trim().slice(0, 80);
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var css = [
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.45;color:#111;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.35em}',
      '.meta{margin:0 0 10px;color:#333}',
      '.steps{margin:0 0 12px;padding:8px 10px;border:1.5px solid #222;border-radius:6px}',
      'table{width:100%;border-collapse:collapse;margin:8px 0 12px}',
      'th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top}',
      'th{background:#f2f2f2}',
      '.eq{font-weight:700;white-space:nowrap;font-size:1.08em}',
      '.checks{white-space:nowrap;font-family:monospace;font-size:.92em}',
      '.box{padding:8px 10px;border:1px solid #333;border-radius:6px;margin:10px 0}',
      '.note{margin:8px 0 0;font-size:.86em;color:#444}',
      '@media print{body{padding:0}}'
    ].join('\n');
    var rows = list.slice(0, 12).map(function (f) {
      var eq = factExpr(f) + ' = ' + factAnswer(f);
      return '<tr><td class="eq">' + escHtml(eq) + '</td><td>' + escHtml(strategyCue(f)) + '</td><td class="checks">[ ] Day 1 &nbsp; [ ] Day 2 &nbsp; [ ] Day 3</td></tr>';
    }).join('\n');
    var bilingualBlock = (o.homeLanguages && o.homeLanguages.length && root && root.AlloPacketHandoff && typeof root.AlloPacketHandoff.buildBilingualFamilyDiCueBlock === 'function')
      ? root.AlloPacketHandoff.buildBilingualFamilyDiCueBlock(o.homeLanguages, 'math')
      : '';
    return [
      '<!doctype html>',
      '<html lang="en">',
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
      '<table data-mt-family-facts="1"><thead><tr><th>Fact</th><th>How to think about it (Strategy)</th><th>Home Practice</th></tr></thead><tbody>',
      rows,
      '</tbody></table>',
      bilingualBlock,
      '<p class="note">Keep practice short, encouraging, and stress-free. Zero accounts or internet needed.</p>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function buildMathTeachSummaryHtml(summary, opts) {
    if (!summary || !Array.isArray(summary.outcomes) || !summary.outcomes.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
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
      '@media print{body{padding:0}}'
    ].join('\n');

    var studentSection = '';
    if (learners.length > 1 && summary.outcomesByLearner) {
      var sRows = learners.map(function (code) {
        var rows = Array.isArray(summary.outcomesByLearner[code]) ? summary.outcomesByLearner[code] : [];
        var sFt = rows.filter(function (r) { return r.firstTryGotIt === true; }).length;
        var sRc = rows.filter(function (r) { return r.firstTryGotIt === false && r.finalGotIt === true; }).length;
        var sFu = rows.filter(function (r) { return r.firstTryGotIt === false; }).map(function (r) { return r.expr; });
        return '<tr><td><strong>' + escHtml(code) + '</strong></td><td>' + sFt + ' / ' + rows.length + '</td><td>' + sRc + '</td><td>' + escHtml(sFu.length ? sFu.join(', ') : 'None (ready for check)') + '</td></tr>';
      }).join('\n');
      studentSection = '<h2>Per-Student Small-Group Breakdown</h2>'
        + '<table data-mt-summary-students="1"><thead><tr><th>Student code</th><th>First try</th><th>Fixed on return</th><th>Firm-up queue</th></tr></thead><tbody>'
        + sRows + '</tbody></table>';
    }

    var gradList = Array.isArray(o.graduated) ? o.graduated.filter(Boolean) : [];
    var gradHtml = gradList.length
      ? ('<p class="di-paper-log" data-mt-summary-graduated="1"><strong>Graduated from firm-up today:</strong> ' + escHtml(gradList.join(' · ')) + '</p>')
      : '';
    var factRows = summary.outcomes.map(function (item, idx) {
      var status = item.firstTryGotIt ? 'Got it on first try' : (item.finalGotIt ? 'Fixed on delayed return (firm-up next day)' : 'Needs firm-up');
      return '<tr><td>' + (idx + 1) + '</td><td class="eq">' + escHtml(item.expr + ' = ' + item.answer) + '</td><td>' + escHtml(strategyCue(item.fact)) + '</td><td>' + escHtml(status) + '</td></tr>';
    }).join('\n');

    return [
      '<!doctype html>',
      '<html lang="en">',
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
      '<div class="stat"><strong>' + rcN + '</strong><span>Fixed on delayed return</span></div>',
      '<div class="stat"><strong>' + fuList.length + '</strong><span>Queued for firm-up</span></div>',
      '</div>',
      gradHtml,
      studentSection,
      '<h2>Fact-by-Fact Teaching Record</h2>',
      '<table data-mt-summary-facts="1"><thead><tr><th>#</th><th>Fact &amp; Answer</th><th>Strategy Cue</th><th>Session Outcome</th></tr></thead><tbody>',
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
      'First try: ' + ftN + ' / ' + total + ' | Fixed on delayed return: ' + rcN + ' | Queued for firm-up: ' + fuList.length,
    ];
    if (gradList.length) lines.push('Graduated from firm-up today: ' + gradList.join(', '));
    if (fuList.length) lines.push('Firm-up queue: ' + fuList.map(function (item) { return item.expr + ' = ' + item.answer; }).join(', '));
    return lines.join('\n');
  }

  function createTeachingSession(newFacts, opts) {
    var options = opts && typeof opts === 'object' ? opts : {};
    var firmUp = Array.isArray(options.firmUpFacts) ? options.firmUpFacts : [];
    var learners = parseLearnerCodes(Array.isArray(options.learners) ? options.learners.join(', ') : (options.learners || ''));
    var seen = Object.create(null);
    var queue = [];
    function pushItem(f, isFirmUp) {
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
        isRecheck: false,
        recheckNum: 0
      });
    }
    firmUp.forEach(function (f) { pushItem(f, true); });
    (Array.isArray(newFacts) ? newFacts : []).forEach(function (f) { pushItem(f, false); });

    var idx = 0;
    var askOnly = !!options.askOnly;
    var phase = askOnly ? 'ask' : 'show'; // 'show' -> 'together' -> 'ask' -> ('fix' on not yet)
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
        out[k] = Object.assign({}, map[k]);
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
          tries: 0,
          firstTryGotIt: null,
          finalGotIt: false,
          rechecked: false,
          timeMs: 0
        };
      }
      return map[item.key];
    }

    function advancePhase() {
      if (!current()) return null;
      if (phase === 'show') { phase = 'together'; return phase; }
      if (phase === 'together') { phase = 'ask'; revealed = false; itemStartedAt = Date.now(); return phase; }
      if (phase === 'fix') {
        idx++;
        phase = (askOnly || (current() && current().isRecheck)) ? 'ask' : 'show';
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
      learners.forEach(function (code) {
        var right = !!(gotItMap && gotItMap[code]);
        if (!right) allRight = false;
        var lRec = ensureRecordIn(perLearner[code], item);
        lRec.tries++;
        lRec.timeMs += elapsed;
        if (lRec.firstTryGotIt === null) lRec.firstTryGotIt = right;
        if (item.isRecheck) lRec.rechecked = true;
        lRec.finalGotIt = right;
      });
      var rec = ensureRecordIn(perFact, item);
      rec.tries++;
      rec.timeMs += elapsed;
      if (rec.firstTryGotIt === null) rec.firstTryGotIt = allRight;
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
      if (allRight) {
        idx++;
        phase = (askOnly || (current() && current().isRecheck)) ? 'ask' : 'show';
        revealed = false;
        itemStartedAt = Date.now();
        return { action: 'next', done: idx >= queue.length };
      }
      var prevChecks = recheckCount[item.key] || 0;
      var scheduled = false;
      if (prevChecks < MAX_RECHECKS_PER_FACT) {
        recheckCount[item.key] = prevChecks + 1;
        var recheckItem = {
          key: item.key,
          fact: item.fact,
          expr: item.expr,
          answer: item.answer,
          cue: item.cue,
          isFirmUp: item.isFirmUp,
          isRecheck: true,
          recheckNum: recheckCount[item.key]
        };
        var insertAt = Math.min(queue.length, idx + 3);
        queue.splice(insertAt, 0, recheckItem);
        scheduled = true;
      }
      phase = 'fix';
      revealed = true;
      return { action: 'fix', scheduledReturn: scheduled, done: false };
    }

    function mark(gotIt, nowMs) {
      var map = Object.create(null);
      learners.forEach(function (code) { map[code] = !!gotIt; });
      return markGroup(map, nowMs);
    }

    function summary() {
      var keys = Object.keys(perFact);
      var outcomes = keys.map(function (k) { return perFact[k]; });
      var outcomesByLearner = {};
      learners.forEach(function (code) {
        outcomesByLearner[code] = Object.keys(perLearner[code]).map(function (k) { return perLearner[code][k]; });
      });
      var firstTryRight = outcomes.filter(function (o) { return o.firstTryGotIt === true; });
      var recheckRight = outcomes.filter(function (o) { return o.firstTryGotIt === false && o.finalGotIt === true; });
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

  function csvCell(v) {
    var s = String(v == null ? '' : v).replace(/\r?\n/g, ' ');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function buildTeachingResultCsv(summary, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var title = String(o.title || 'Teach Math Facts').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 80) || 'Teach Math Facts';
    var startedIso = new Date(summary.startedAt || Date.now()).toISOString();
    var finishedIso = new Date(summary.finishedAt || Date.now()).toISOString();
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
          item.isFirmUp ? 'firm_up;teacher_modeled' : 'teacher_modeled',
          item.rechecked ? 'delayed_return' : '',
          'teach_studio',
          'yes',
          item.isFirmUp ? 'firm_up' : 'teach'
        ];
        rows.push(row.map(csvCell).join(','));
      });
    });
    return '\uFEFF' + rows.join('\r\n') + '\r\n';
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
    try {
      var saved = win.localStorage && win.localStorage.getItem(STORE_KEY);
      if (saved) {
        firmUpStore = normalizeFirmUpStore(safeParseJson(saved));
        if ($('mt-remember-firmup')) $('mt-remember-firmup').checked = true;
      }
    } catch (_) {}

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

    function syncFamilySelection() {
      var id = famSelect.value;
      if (!id) return;
      var fam = findFamilyById(id);
      if (!fam) return;
      var lim = familyCountLimit();
      var chosen = fam.facts.slice(0, lim);
      $('mt-facts').value = chosen.map(factExpr).join(', ');
      $('mt-facts-hint').textContent = fam.line + ' Showing ' + chosen.length + ' of ' + fam.facts.length + ' facts (edit freely).';
    }

    famSelect.addEventListener('change', syncFamilySelection);
    if ($('mt-family-count')) $('mt-family-count').addEventListener('change', syncFamilySelection);
    function applyMathTeachHash() {
      var h = win.location ? String(win.location.hash || '') : '';
      if (!h || h.charAt(0) !== '#' || h.indexOf('=') < 0) return false;
      var params = Object.create(null);
      h.slice(1).split('&').forEach(function (seg) {
        var eq = seg.indexOf('=');
        if (eq <= 0) return;
        var k = seg.slice(0, eq).trim().toLowerCase();
        var v = seg.slice(eq + 1).trim();
        try { v = decodeURIComponent(v); } catch (_) {}
        if (k) params[k] = v;
      });
      var applied = false;
      var learnerParam = params.learner || params.learners;
      if (learnerParam && $('mt-learner')) {
        $('mt-learner').value = String(learnerParam).replace(/\s+/g, ' ').trim().slice(0, 200);
      }
      if ((params.quick === '1' || params.askonly === '1') && $('mt-ask-only')) {
        $('mt-ask-only').checked = true;
        applied = true;
      }
      if (params.count && $('mt-family-count')) {
        var reqCount = String(params.count).trim();
        if (reqCount === '4' || reqCount === '6' || reqCount === '8' || reqCount === '20') {
          $('mt-family-count').value = reqCount;
        }
      }
      if (params.rehearse) {
        var parsed = [];
        try { parsed = MP.parseFacts(String(params.rehearse).replace(/;/g, ',')); } catch (_) { parsed = []; }
        if (parsed.length) {
          famSelect.value = '';
          $('mt-facts').value = parsed.slice(0, 12).map(factExpr).join(', ');
          $('mt-facts-hint').textContent = 'Loaded ' + Math.min(12, parsed.length) + ' missed fact(s) from results (edit freely).';
          applied = true;
        }
      } else if (params.family) {
        var matchedFam = findFamilyById(params.family);
        if (matchedFam) {
          famSelect.value = matchedFam.id;
          syncFamilySelection();
          applied = true;
        }
      }
      if (applied) {
        try { win.history.replaceState(null, '', win.location.href.split('#')[0]); } catch (_) {}
      }
      return applied;
    }
    applyMathTeachHash();
    // Default to Near doubles (classic high-leverage DI set) if textarea is empty
    if (!$('mt-facts').value.trim()) {
      famSelect.value = 'add-near-doubles';
      syncFamilySelection();
    }
    if ($('mt-remember-firmup')) $('mt-remember-firmup').addEventListener('change', persistFirmUpIfOptedIn);
    if ($('mt-move-days')) {
      $('mt-move-days').addEventListener('change', function () {
        firmUpStore.moveOnDays = Math.max(1, Math.min(3, Math.round(Number($('mt-move-days').value) || DEFAULT_MOVE_ON_DAYS)));
        persistFirmUpIfOptedIn();
      });
    }
    if ($('mt-load-firmup') && $('mt-firmup-file')) {
      $('mt-load-firmup').addEventListener('click', function () { $('mt-firmup-file').click(); });
      $('mt-firmup-file').addEventListener('change', function () {
        var f = $('mt-firmup-file').files && $('mt-firmup-file').files[0];
        $('mt-firmup-file').value = '';
        if (!f) return;
        f.text().then(function (txt) {
          var parsed = safeParseJson(txt);
          if (!parsed || parsed.kind !== FIRMUP_KIND) {
            $('mt-setup-status').textContent = 'That file is not a Math Teaching Studio firm-up (.json) file.';
            return;
          }
          firmUpStore = normalizeFirmUpStore(parsed);
          renderFirmUpBanner();
          persistFirmUpIfOptedIn();
          $('mt-setup-status').textContent = 'Loaded ' + activeFirmUpFacts(firmUpStore).length + ' firm-up fact(s) from ' + f.name + '.';
        }, function () {
          $('mt-setup-status').textContent = 'Could not read that firm-up file.';
        });
      });
    }
    renderFirmUpBanner();

    var session = null;
    var activeTitle = 'Teach Math Facts';
    var waitTimer = null;
    var lastSummary = null;
    var lastGraduated = [];
    var showVisualModel = true;
    var activeWaitMs = WAIT_MS;
    function readConfiguredWaitMs() {
      var sel = $('mt-wait-seconds');
      if (!sel) return WAIT_MS;
      var sec = Number(sel.value);
      if (sec === 0) return 0;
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
    function shuffleFactList(list) {
      var arr = Array.isArray(list) ? list.slice() : [];
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      return arr;
    }
    var mtPaceSec = 300;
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
        btn.textContent = on ? 'Pause (T)' : 'Timer (T)';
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
      if (mtPaceSec <= 0) mtPaceSec = 300;
      mtPaceTimer = win.setInterval(stepMtTimer, 1000);
      syncMtTimerUi();
    }
    if (typeof win.addEventListener === 'function') {
      win.addEventListener('pagehide', stopMtTimer);
    }
    var canSpeakLocal = !!(win.speechSynthesis && typeof win.speechSynthesis.speak === 'function' && typeof win.SpeechSynthesisUtterance === 'function');
    if ($('mt-speak')) $('mt-speak').hidden = !canSpeakLocal;
    function spokenMathText(item, ph, rev) {
      if (!item || !item.fact) return '';
      var f = item.fact;
      var opWord = f.op === 'add' ? ' plus ' : (f.op === 'sub' ? ' minus ' : (f.op === 'mul' ? ' times ' : ' divided by '));
      var exprSpoken = String(f.a) + opWord + String(f.b);
      if (ph === 'ask' && !rev) return 'What is ' + exprSpoken + '?';
      return exprSpoken + ' equals ' + String(item.answer) + '. ' + String(item.cue || '');
    }
    function speakCurrentCard() {
      if (!canSpeakLocal || !session || session.isDone()) return;
      var item = session.current();
      var txt = spokenMathText(item, session.phase(), session.revealed());
      if (!txt) return;
      try {
        win.speechSynthesis.cancel();
        var utt = new win.SpeechSynthesisUtterance(txt);
        utt.lang = 'en-US';
        utt.rate = 0.94;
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

    function renderFactVisual(fact, visible) {
      var host = $('mt-visual');
      if (!host) return;
      host.replaceChildren();
      if (!visible || !fact || !OP_SYMBOL[fact.op]) {
        host.hidden = true;
        return;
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
          svg.appendChild(mk('rect', { class: 'mt-ten-frame', x: 5, y: 5, width: colX(9) + r + 5, height: 26, rx: 6 }));
        }
        for (var i = 0; i < total; i++) {
          var rowIdx = Math.floor(i / 10);
          var colIdx = i % 10;
          svg.appendChild(mk('circle', {
            class: i < a ? 'mt-dot-a' : 'mt-dot-b',
            cx: colX(colIdx),
            cy: padY + 2 + rowIdx * 28,
            r: r
          }));
        }
        ariaLabel = 'Visual 5-group dot model showing ' + a + ' filled dots plus ' + b + ' ringed dots making ' + total;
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
          svg.appendChild(mk('circle', { class: si < keepN ? 'mt-dot-a' : 'mt-dot-sub', cx: cx, cy: cy, r: sR }));
          if (si >= keepN) {
            svg.appendChild(mk('line', { class: 'mt-cross', x1: cx - 6, y1: cy - 6, x2: cx + 6, y2: cy + 6 }));
          }
        }
        ariaLabel = 'Visual 5-group model showing ' + a + ' dots with ' + b + ' crossed out, leaving ' + keepN;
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
          svg.appendChild(mk('line', { class: 'mt-split-line', x1: sxLine, y1: 6, x2: sxLine, y2: mh - 6 }));
        }
        if (a > 5) {
          var syLine = (my(4) + my(5)) / 2;
          svg.appendChild(mk('line', { class: 'mt-split-line', x1: 6, y1: syLine, x2: mw - 6, y2: syLine }));
        }
        for (var mr = 0; mr < a; mr++) {
          for (var mc = 0; mc < b; mc++) {
            svg.appendChild(mk('circle', { class: 'mt-dot-a', cx: mx(mc), cy: my(mr), r: mR }));
          }
        }
        ariaLabel = 'Visual array model showing ' + a + ' equal rows of ' + b + ' dots making ' + (a * b);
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
          svg.appendChild(mk('rect', { class: 'mt-group-box', x: bx, y: by, width: boxW, height: boxH, rx: 6 }));
          for (var di = 0; di < q; di++) {
            var dr = Math.floor(di / innerCols), dc = di % innerCols;
            svg.appendChild(mk('circle', { class: 'mt-dot-a', cx: bx + 12 + dc * 14, cy: by + 12 + dr * 14, r: 4.5 }));
          }
        }
        ariaLabel = 'Visual equal-groups model showing ' + a + ' dots shared into ' + b + ' groups of ' + q;
      }

      if (!svg) {
        host.hidden = true;
        return;
      }
      svg.setAttribute('aria-label', ariaLabel);
      host.setAttribute('data-mt-visual-op', fact.op);
      host.appendChild(svg);
      host.hidden = false;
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
      $('mt-progress').textContent = (session.index() + 1) + ' of ' + q.length;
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
      } else {
        tag.textContent = '';
        tag.hidden = true;
      }

      var eq = $('mt-equation');
      eq.replaceChildren();
      eq.appendChild(doc.createTextNode(item.expr + ' = '));
      if (ph === 'ask' && !rev) {
        var cov = doc.createElement('span');
        cov.className = 'mt-answer-cover';
        cov.textContent = '?';
        eq.appendChild(cov);
      } else {
        eq.appendChild(doc.createTextNode(String(item.answer)));
      }

      var showCue = ph === 'show' || ph === 'together' || ph === 'fix';
      renderFactVisual(item.fact, showCue && showVisualModel);
      $('mt-cue').textContent = 'Strategy: ' + item.cue;
      $('mt-cue').hidden = !showCue;
      renderBilingualBar(ph);

      $('mt-correction').hidden = ph !== 'fix';
      $('mt-wait-wrap').hidden = ph !== 'ask' || rev;
      if ($('mt-undo')) $('mt-undo').hidden = !(typeof session.canUndo === 'function' && session.canUndo());
      var isMulti = session.learners().length > 1;

      if (ph === 'show') {
        stopWaitTimer();
        renderGroupChips(false);
        $('mt-step-label').textContent = 'Step 1 · Show (I do)';
        $('mt-prompt').textContent = 'My turn: "' + item.expr + ' equals ' + item.answer + '." Model the strategy clearly.';
        $('mt-next-phase').hidden = false;
        $('mt-next-phase').textContent = 'Say together (Space)';
        $('mt-reveal').hidden = true;
        $('mt-got-it').hidden = true;
        $('mt-not-yet').hidden = true;
        if ($('mt-save-group-turn')) $('mt-save-group-turn').hidden = true;
      } else if (ph === 'together') {
        stopWaitTimer();
        renderGroupChips(false);
        $('mt-step-label').textContent = 'Step 2 · Say together (We do)';
        $('mt-prompt').textContent = 'Together: say "' + item.expr + ' equals ' + item.answer + '" cleanly with me.';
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
          : (isFastAsk ? 'Quick retrieval · Cover & ask (You do)' : 'Step 3 · Cover & ask (You do)');
        $('mt-prompt').textContent = rev
          ? (isMulti
            ? ('Answer shown (' + item.answer + '). Tap any student who needs more practice to mark Not yet, then press Record group marks.')
            : ('Answer shown (' + item.answer + '). Tap Got it if right, or Not yet to fix and return after 2 facts.'))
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
        $('mt-fix-model').textContent = 'Say clearly: "' + item.expr + ' equals ' + item.answer + '." (' + item.cue + ')';
        $('mt-next-phase').hidden = true;
        $('mt-reveal').hidden = true;
        $('mt-got-it').hidden = true;
        $('mt-not-yet').hidden = true;
        if ($('mt-save-group-turn')) $('mt-save-group-turn').hidden = true;
      }
    }

    function finishSession() {
      stopWaitTimer();
      stopMtTimer();
      doc.body.classList.remove('mt-board-mode');
      if ($('mt-board-toggle')) $('mt-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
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

      var total = lastSummary.outcomes.length;
      $('mt-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' fact' : ' facts') + ' (' + activeTitle + '). Save the teaching record for Add up results, or jump right into a Quick Check on these exact facts.';
      var stats = $('mt-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Fixed on delayed return'],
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
          var thead = doc.createElement('thead');
          var htr = doc.createElement('tr');
          ['Student', 'First try', 'Fixed on return', 'Needs firm-up', 'Next step'].forEach(function (hTxt) {
            var th = doc.createElement('th');
            th.textContent = hTxt;
            htr.appendChild(th);
          });
          thead.appendChild(htr);
          tbl.appendChild(thead);
          var tbody = doc.createElement('tbody');
          groupLearners.forEach(function (code) {
            var rows = Array.isArray(lastSummary.outcomesByLearner[code]) ? lastSummary.outcomesByLearner[code] : [];
            var ftRight = rows.filter(function (o) { return o.firstTryGotIt === true; });
            var rcRight = rows.filter(function (o) { return o.firstTryGotIt === false && o.finalGotIt === true; });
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
      if (lastSummary.needFirmUp.length) {
        stillBox.hidden = false;
        $('mt-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return o.expr + ' = ' + o.answer; }).join(' · ');
        if ($('mt-reteach-missed-now')) {
          var missN = lastSummary.needFirmUp.length;
          $('mt-reteach-missed-now').textContent = 'Re-teach ' + missN + (missN === 1 ? ' missed fact now' : ' missed facts now');
          $('mt-reteach-missed-now').hidden = false;
        }
      } else {
        stillBox.hidden = true;
        if ($('mt-reteach-missed-now')) $('mt-reteach-missed-now').hidden = true;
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
      session = createTeachingSession(parsed, { firmUpFacts: useFirmUp, learners: codes, askOnly: wantAskOnly });
      mtPaceSec = 300;
      stopMtTimer();
      resetGroupMarks();
      $('mt-setup-status').textContent = '';
      $('mt-setup').hidden = true;
      $('mt-done').hidden = true;
      $('mt-live').hidden = false;
      renderLive();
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
        session = createTeachingSession([], { firmUpFacts: fuFacts, learners: codes, askOnly: wantAskOnly });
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
      var html = buildMathTeachScriptHtml(list, { title: t, learners: $('mt-learner') ? $('mt-learner').value : '', homeLanguages: chosenLang });
      var name = 'Packets-math-desk-script-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready black-and-white teacher desk script).';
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
      var html = buildFamilyTakeHomeHtml(list, { title: t, learner: $('mt-learner') ? $('mt-learner').value : '', homeLanguages: chosenLang });
      var name = 'Packets-home-math-strategy-card-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready family take-home strategy card).';
    }
    if ($('mt-print-script')) $('mt-print-script').addEventListener('click', function () { downloadDeskScript(null, $('mt-setup-status')); });
    if ($('mt-done-script')) $('mt-done-script').addEventListener('click', function () { downloadDeskScript(lastSummary && lastSummary.taughtFacts, $('mt-done-status')); });
    if ($('mt-family-card')) $('mt-family-card').addEventListener('click', function () { downloadFamilyCard(null, $('mt-setup-status')); });
    if ($('mt-done-family-card')) $('mt-done-family-card').addEventListener('click', function () { downloadFamilyCard(lastSummary && lastSummary.taughtFacts, $('mt-done-status')); });

    $('mt-next-phase').addEventListener('click', function () { if (session) { session.advancePhase(); resetGroupMarks(); renderLive(); } });
    $('mt-reveal').addEventListener('click', function () { if (session) { session.reveal(); renderLive(); } });
    $('mt-got-it').addEventListener('click', function () { if (session) { session.mark(true); resetGroupMarks(); renderLive(); } });
    $('mt-not-yet').addEventListener('click', function () { if (session) { session.mark(false); resetGroupMarks(); renderLive(); } });
    if ($('mt-save-group-turn')) {
      $('mt-save-group-turn').addEventListener('click', function () {
        if (!session) return;
        session.markGroup(pendingGroupMarks);
        resetGroupMarks();
        renderLive();
      });
    }
    $('mt-fix-continue').addEventListener('click', function () { if (session) { session.advancePhase(); resetGroupMarks(); renderLive(); } });
    if ($('mt-undo')) {
      $('mt-undo').addEventListener('click', function () {
        if (session && typeof session.undo === 'function' && session.undo()) {
          resetGroupMarks();
          renderLive();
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
    });
    $('mt-teach-again').addEventListener('click', function () {
      $('mt-done').hidden = true;
      $('mt-setup').hidden = false;
    });

    $('mt-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('mt-board-mode');
      $('mt-board-toggle').setAttribute('aria-pressed', String(on));
    });
    if ($('mt-visual-toggle')) {
      $('mt-visual-toggle').addEventListener('click', function () {
        showVisualModel = !showVisualModel;
        $('mt-visual-toggle').setAttribute('aria-pressed', String(showVisualModel));
        $('mt-visual-toggle').textContent = showVisualModel ? 'Visual model: On (V)' : 'Visual model: Off (V)';
        if (session && !session.isDone()) renderLive();
      });
    }
    if ($('mt-speak')) {
      $('mt-speak').addEventListener('click', speakCurrentCard);
    }
    if ($('mt-timer-toggle')) {
      $('mt-timer-toggle').addEventListener('click', toggleMtTimer);
    }

    doc.addEventListener('keydown', function (ev) {
      if ($('mt-live').hidden || !session) return;
      var tag = ev.target && ev.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var k = String(ev.key || '').toLowerCase();
      var ph = session.phase();
      if (k === 'b') { ev.preventDefault(); $('mt-board-toggle').click(); return; }
      if (k === 't' && $('mt-timer-toggle')) { ev.preventDefault(); toggleMtTimer(); return; }
      if (k === 'v' && $('mt-visual-toggle')) { ev.preventDefault(); $('mt-visual-toggle').click(); return; }
      if (k === 's' && canSpeakLocal) { ev.preventDefault(); speakCurrentCard(); return; }
      if (k === 'z' && typeof session.canUndo === 'function' && session.canUndo()) {
        ev.preventDefault();
        if (session.undo()) { resetGroupMarks(); renderLive(); }
        return;
      }
      if (k === ' ' || k === 'enter') {
        if (ph === 'show' || ph === 'together' || ph === 'fix') { ev.preventDefault(); session.advancePhase(); renderLive(); }
      } else if (k === 'r' && ph === 'ask' && !session.revealed()) {
        ev.preventDefault(); session.reveal(); renderLive();
      } else if (k === 'g' && ph === 'ask') {
        ev.preventDefault(); session.mark(true); renderLive();
      } else if (k === 'n' && ph === 'ask') {
        ev.preventDefault(); session.mark(false); renderLive();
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

    $('mt-save-firmup').addEventListener('click', function () {
      var name = 'Packets-math-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('mt-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpFacts(firmUpStore).length + ' active firm-up facts).';
    });

    if ($('mt-clear-firmup')) {
      $('mt-clear-firmup').addEventListener('click', function () {
        firmUpStore = normalizeFirmUpStore({ kind: FIRMUP_KIND, moveOnDays: firmUpStore.moveOnDays, facts: {} });
        persistFirmUpIfOptedIn();
        renderFirmUpBanner();
        $('mt-setup-status').textContent = 'Cleared the firm-up list.';
      });
    }

    if ($('mt-print-summary')) {
      $('mt-print-summary').addEventListener('click', function () {
        if (!lastSummary) return;
        var html = buildMathTeachSummaryHtml(lastSummary, { title: activeTitle + ' — Summary', date: todayIso(), graduated: lastGraduated });
        if (!html) return;
        var name = 'Packets-math-teaching-summary-' + todayIso() + '.html';
        downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
        $('mt-done-status').textContent = 'Downloaded ' + name + ' (print-ready 1-page session summary).';
      });
    }

    if ($('mt-copy-summary')) {
      $('mt-copy-summary').addEventListener('click', function () {
        if (!lastSummary) return;
        var txt = buildMathTeachSummaryText(lastSummary, { title: activeTitle + ' — Summary', date: todayIso(), graduated: lastGraduated });
        if (!txt) return;
        if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
          win.navigator.clipboard.writeText(txt).then(function () {
            $('mt-done-status').textContent = 'Copied session summary.';
          }, function () {
            $('mt-done-status').textContent = 'Copy unavailable on this browser; use Download 1-page session summary.';
          });
        } else {
          $('mt-done-status').textContent = txt;
        }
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
        mtPaceSec = 300;
        stopMtTimer();
        resetGroupMarks();
        $('mt-done').hidden = true;
        $('mt-setup').hidden = true;
        $('mt-live').hidden = false;
        renderLive();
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
  }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    DEFAULT_MOVE_ON_DAYS: DEFAULT_MOVE_ON_DAYS,
    parseLearnerCodes: parseLearnerCodes,
    factAnswer: factAnswer,
    factExpr: factExpr,
    factKey: factKey,
    strategyCue: strategyCue,
    buildMathTeachScriptHtml: buildMathTeachScriptHtml,
    buildFamilyTakeHomeHtml: buildFamilyTakeHomeHtml,
    buildMathTeachSummaryHtml: buildMathTeachSummaryHtml,
    buildMathTeachSummaryText: buildMathTeachSummaryText,
    MIXED_SCREENER_SETS: MIXED_SCREENER_SETS,
    normalizeFirmUpStore: normalizeFirmUpStore,
    activeFirmUpFacts: activeFirmUpFacts,
    masteredFirmUpFacts: masteredFirmUpFacts,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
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
