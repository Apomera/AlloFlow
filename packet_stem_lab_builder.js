// Mini-STEM Lab + Check Packets builder, 4 pure DOM/CSS interactive lab adapters, curated starter labs, and reopen reader:
//   - stem_circuit       : Simple Circuit Lab (series/parallel switches, bulbs, Ohm's-law readout + observation checks)
//   - stem_data_explorer : Data & Graph Explorer (CSV dataset, group filter, Bar vs Dot/Range chart, live stats + questions)
//   - stem_geometry_grid : Geometry Area, Perimeter & Angle Lab (unit tile grid, base/height builder, angle classifier)
//   - stem_forces_lever  : Balanced Forces & Simple Machines Lab (seesaw lever torque balance + inclined plane IMA/effort)
//
// Plain UMD script for browser pages (window.AlloPacketStemLab) and Node (module.exports).
// Zero network, zero storage, zero markup strings, zero literal URLs, zero outer-closure refs in serialized render/score fns.
(function (root) {
  'use strict';

  var VERSION = 1;
  var ACTIVITY_IDS = ['stem_circuit', 'stem_data_explorer', 'stem_geometry_grid', 'stem_forces_lever'];
  var LOCKDOWN_CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
  function ensureLockdownCsp(html) {
    var out = String(html || '');
    if (/<meta\s+[^>]*http-equiv\s*=\s*["']?Content-Security-Policy["']?/i.test(out)) return out;
    var tag = '<meta http-equiv="Content-Security-Policy" content="' + LOCKDOWN_CSP + '">';
    if (/<meta\s+charset=["']?utf-8["']?\s*\/?>/i.test(out)) {
      return out.replace(/(<meta\s+charset=["']?utf-8["']?\s*\/?>)/i, '$1' + tag);
    }
    if (/<head\b[^>]*>/i.test(out)) {
      return out.replace(/(<head\b[^>]*>)/i, '$1' + tag);
    }
    return tag + out;
  }
  var GO_DEEPER_URL_RE = /^https:\/\/alloflow\.dev\/[a-z0-9\/-]+$/i;
  var GO_DEEPER_BY_ACTIVITY = {
    stem_circuit: {
      url: 'https://alloflow.dev/circuit',
      label: 'Go deeper in the full Circuit Lab on AlloFlow',
      note: 'Ready for a deeper simulation? Open the full Circuit Lab in AlloFlow when you are online (no student data is sent).',
    },
    stem_data_explorer: {
      url: 'https://alloflow.dev/data-lab',
      label: 'Go deeper in the full Data Lab on AlloFlow',
      note: 'Ready for a deeper simulation? Open the full Data Lab in AlloFlow when you are online (no student data is sent).',
    },
    stem_geometry_grid: {
      url: 'https://alloflow.dev/geometry-world',
      label: 'Go deeper in the full Geometry World lab on AlloFlow',
      note: 'Ready for a deeper simulation? Open the full Geometry World lab in AlloFlow when you are online (no student data is sent).',
    },
    stem_forces_lever: {
      url: 'https://alloflow.dev/machine-lab',
      label: 'Go deeper in the full Simple Machines Lab on AlloFlow',
      note: 'Ready for a deeper simulation? Open the full Simple Machines Lab in AlloFlow when you are online (no student data is sent).',
    },
  };

  function goDeeperFor(activity) {
    var entry = GO_DEEPER_BY_ACTIVITY[activity] || GO_DEEPER_BY_ACTIVITY.stem_circuit;
    return { url: entry.url, label: entry.label, note: entry.note };
  }

  function resolveGoDeeper(activity, custom) {
    var base = goDeeperFor(activity);
    if (custom && typeof custom === 'object' && typeof custom.url === 'string' && GO_DEEPER_URL_RE.test(custom.url.trim())) {
      return {
        url: custom.url.trim(),
        label: str(custom.label || base.label, 120) || base.label,
        note: str(custom.note || base.note, 220) || base.note,
      };
    }
    return base;
  }

  function clone(v) {
    return JSON.parse(JSON.stringify(v), function (k, x) {
      return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : x;
    });
  }

  function str(v, max) {
    var s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
    return max ? s.slice(0, max) : s;
  }

  function fnv1a(text) {
    var h = 2166136261 >>> 0;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8);
  }

  function slug(text, max) {
    var raw = String(text || '').trim();
    var lim = max || 48;
    var out = '';
    try {
      out = raw.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
    } catch (_) {
      out = raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }
    if (!out && raw) out = 'stem-lab-' + fnv1a(raw);
    return (out || 'stem-lab').slice(0, lim).replace(/-+$/, '') || 'stem-lab';
  }

  function codeName(value) {
    var t = typeof value === 'string' ? value : '';
    try {
      return t.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} ._-]+/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40).trim();
    } catch (_) {
      return t.replace(/[^A-Za-z0-9 ._-]+/g, '').trim().slice(0, 40);
    }
  }

  function withCodeName(html, name) {
    var clean = codeName(name);
    var openTag = '<script type="application/json" id="packet-manifest">';
    var at = typeof html === 'string' ? html.indexOf(openTag) : -1;
    if (at < 0) return html;
    var from = at + openTag.length;
    var to = html.indexOf('</script>', from);
    if (to < 0) return html;
    var manifest;
    try {
      manifest = JSON.parse(html.slice(from, to), function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      });
    } catch (_) { return html; }
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) return html;
    if (clean) manifest.learner = clean;
    else if (Object.prototype.hasOwnProperty.call(manifest, 'learner')) delete manifest.learner;
    else return html;
    var json = JSON.stringify(manifest)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
    return html.slice(0, from) + json + html.slice(to);
  }

  function fileName(title, mode, learner) {
    var base = slug(title || 'stem-lab', 48);
    var suffix = mode === 'probe' || mode === 'check' ? '-check' : '-lab';
    var who = codeName(learner);
    var whoPart = who ? '__' + slug(who, 28) : '';
    return base + suffix + whoPart + '.html';
  }

  // ---------------------------------------------------------------------------
  // Pure Host-Side Solvers & Parsers (exported for maker UI & unit tests)
  // ---------------------------------------------------------------------------
  function solveCircuit(spec, switchMap) {
    var s = spec || {};
    var topology = s.topology === 'parallel' ? 'parallel' : 'series';
    var voltage = Math.max(1, Math.min(24, Number(s.voltage) || 6));
    var switches = Array.isArray(s.switches) ? s.switches : [];
    var bulbs = Array.isArray(s.bulbs) ? s.bulbs : [];
    var isClosed = function (sw) {
      if (switchMap && Object.prototype.hasOwnProperty.call(switchMap, sw.id)) return !!switchMap[sw.id];
      return !!sw.closed;
    };
    var bulbStates = [];
    var totalCurrent = 0;
    var totalResistance = null;
    var closed = false;

    if (topology === 'series') {
      closed = switches.length === 0 || switches.every(isClosed);
      var sumR = bulbs.reduce(function (acc, b) { return acc + Math.max(1, Number(b.resistance) || 3); }, 0);
      totalResistance = closed && sumR > 0 ? sumR : null;
      totalCurrent = closed && sumR > 0 ? voltage / sumR : 0;
      bulbs.forEach(function (b) {
        var r = Math.max(1, Number(b.resistance) || 3);
        var power = totalCurrent * totalCurrent * r;
        var level = !closed || totalCurrent <= 0 ? 'off' : power >= 6 ? 'bright' : power >= 1.5 ? 'lit' : 'dim';
        bulbStates.push({ id: b.id, label: b.label, resistance: r, current: totalCurrent, power: power, level: level, lit: level !== 'off' });
      });
    } else {
      var mainClosed = switches.filter(function (sw) { return Number(sw.branch) < 0; }).every(isClosed);
      var invR = 0;
      bulbs.forEach(function (b, bi) {
        var br = b.branch != null ? Number(b.branch) : bi;
        var brSwitches = switches.filter(function (sw) { return Number(sw.branch) === br; });
        var on = mainClosed && brSwitches.every(isClosed);
        var r = Math.max(1, Number(b.resistance) || 6);
        var cur = on ? voltage / r : 0;
        var power = on ? voltage * cur : 0;
        if (on) {
          totalCurrent += cur;
          invR += 1 / r;
        }
        var level = !on ? 'off' : power >= 12 ? 'bright' : power >= 3 ? 'lit' : 'dim';
        bulbStates.push({ id: b.id, label: b.label, resistance: r, current: cur, power: power, level: level, lit: on });
      });
      closed = bulbStates.some(function (b) { return b.lit; });
      totalResistance = invR > 0 ? 1 / invR : null;
    }

    return {
      topology: topology,
      voltage: voltage,
      closed: closed,
      totalCurrent: Math.round(totalCurrent * 100) / 100,
      totalResistance: totalResistance != null ? Math.round(totalResistance * 100) / 100 : null,
      litCount: bulbStates.filter(function (b) { return b.lit; }).length,
      bulbs: bulbStates,
    };
  }

  function parseCsvDataset(csvText) {
    var lines = String(csvText || '').replace(/\r\n?/g, '\n').split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    if (lines.length < 2) return { groupCol: 'Group', labelCol: 'Trial', valueCol: 'Value', rows: [] };
    var splitRow = function (line) {
      return line.split(',').map(function (c) { return c.trim().replace(/^"|"$/g, ''); });
    };
    var header = splitRow(lines[0]);
    var hasThree = header.length >= 3;
    var groupCol = str(header[0] || 'Group', 36);
    var labelCol = hasThree ? str(header[1] || 'Trial', 36) : 'Item';
    var valueCol = str(hasThree ? header[2] : (header[1] || 'Value'), 36);
    var rows = [];
    for (var i = 1; i < lines.length && rows.length < 60; i++) {
      var cols = splitRow(lines[i]);
      var grp = str(cols[0] || 'All', 36);
      var lbl = hasThree ? str(cols[1] || ('#' + i), 36) : ('#' + i);
      var valRaw = hasThree ? cols[2] : cols[1];
      var num = Number(valRaw);
      if (!grp || valRaw == null || valRaw === '' || !isFinite(num)) continue;
      rows.push({ group: grp, label: lbl, value: Math.round(num * 100) / 100 });
    }
    return { groupCol: groupCol, labelCol: labelCol, valueCol: valueCol, rows: rows };
  }

  function formatCsvDataset(spec) {
    var s = spec || {};
    var head = [s.groupCol || 'Group', s.labelCol || 'Trial', s.valueCol || 'Value'].join(', ');
    var body = (Array.isArray(s.rows) ? s.rows : []).map(function (r) {
      return [r.group, r.label || '', r.value].join(', ');
    });
    return [head].concat(body).join('\n');
  }

  function computeDatasetStats(rows, groupFilter) {
    var list = (Array.isArray(rows) ? rows : []).filter(function (r) {
      return !groupFilter || groupFilter === 'ALL' || String(r.group) === String(groupFilter);
    });
    var vals = list.map(function (r) { return Number(r.value); }).filter(isFinite).sort(function (a, b) { return a - b; });
    var n = vals.length;
    if (!n) return { count: 0, min: null, max: null, range: null, median: null, mean: null };
    var min = vals[0];
    var max = vals[n - 1];
    var range = Math.round((max - min) * 100) / 100;
    var mid = Math.floor(n / 2);
    var median = n % 2 ? vals[mid] : Math.round(((vals[mid - 1] + vals[mid]) / 2) * 100) / 100;
    var sum = vals.reduce(function (acc, v) { return acc + v; }, 0);
    var mean = Math.round((sum / n) * 100) / 100;
    return { count: n, min: min, max: max, range: range, median: median, mean: mean };
  }

  function evaluateTileGrid(rows, cols, shadedMap) {
    var area = 0;
    var perimeter = 0;
    var firstKey = null;
    var on = function (r, c) { return r >= 0 && c >= 0 && r < rows && c < cols && !!shadedMap[r + ',' + c]; };
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        if (!on(r, c)) continue;
        if (firstKey === null) firstKey = [r, c];
        area++;
        if (!on(r - 1, c)) perimeter++;
        if (!on(r + 1, c)) perimeter++;
        if (!on(r, c - 1)) perimeter++;
        if (!on(r, c + 1)) perimeter++;
      }
    }
    var contiguous = true;
    if (area > 1 && firstKey) {
      var seen = Object.create(null);
      var queue = [firstKey];
      seen[firstKey[0] + ',' + firstKey[1]] = true;
      var visited = 0;
      while (queue.length) {
        var cur = queue.shift();
        visited++;
        var dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (var di = 0; di < 4; di++) {
          var nr = cur[0] + dirs[di][0];
          var nc = cur[1] + dirs[di][1];
          var nk = nr + ',' + nc;
          if (on(nr, nc) && !seen[nk]) {
            seen[nk] = true;
            queue.push([nr, nc]);
          }
        }
      }
      contiguous = visited === area;
    }
    return { area: area, perimeter: perimeter, contiguous: contiguous };
  }

  function classifyAngleDeg(deg) {
    var d = Math.round(Number(deg) || 0);
    if (d === 180) return 'straight';
    if (d === 90) return 'right';
    if (d > 0 && d < 90) return 'acute';
    return 'obtuse';
  }

  function evaluateLever(leftMass, leftDist, rightMass, rightDist) {
    var lm = Math.max(1, Math.min(10, Math.round(Number(leftMass) || 1)));
    var ld = Math.max(1, Math.min(4, Math.round(Number(leftDist) || 1)));
    var rm = Math.max(1, Math.min(10, Math.round(Number(rightMass) || 1)));
    var rd = Math.max(1, Math.min(4, Math.round(Number(rightDist) || 1)));
    var leftTorque = lm * ld;
    var rightTorque = rm * rd;
    var netTorque = rightTorque - leftTorque;
    var balanced = leftTorque === rightTorque;
    var tiltDeg = balanced ? 0 : Math.max(-16, Math.min(16, Math.round(netTorque * 0.9)));
    if (!balanced && tiltDeg === 0) tiltDeg = netTorque > 0 ? 2 : -2;
    return {
      leftMass: lm,
      leftDist: ld,
      rightMass: rm,
      rightDist: rd,
      leftTorque: leftTorque,
      rightTorque: rightTorque,
      netTorque: netTorque,
      balanced: balanced,
      tiltDeg: tiltDeg,
      state: balanced ? 'balanced' : (leftTorque > rightTorque ? 'left_heavy' : 'right_heavy'),
    };
  }

  function evaluateRamp(length, height, loadForce) {
    var h = Math.max(1, Math.min(6, Math.round(Number(height) || 2)));
    var l = Math.max(h, Math.min(12, Math.round(Number(length) || Math.max(4, h))));
    var load = Math.max(4, Math.min(120, Math.round(Number(loadForce) || 24)));
    var ima = Math.round((l / h) * 100) / 100;
    var effortForce = Math.round((load / ima) * 100) / 100;
    return {
      length: l,
      height: h,
      loadForce: load,
      ima: ima,
      effortForce: effortForce,
    };
  }

  // ---------------------------------------------------------------------------
  // 6 Curated K-12 Starter Labs (2 per lab type)
  // ---------------------------------------------------------------------------
  var STARTER_LABS = [
    {
      id: 'circuit_series_basics',
      activity: 'stem_circuit',
      gradeBand: 'Grades 4-6',
      subject: 'Physical Science',
      name: 'Series Circuit Explorer (6V)',
      title: 'Series Circuit Lab',
      summary: 'Toggle switches in a 6V series circuit with two 3-ohm bulbs, observe brightness, and calculate current.',
      suggestedGlossary: {
        Circuit: { es: 'Circuito', ar: '\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629' },
        Series: { es: 'Serie', ar: '\u062a\u0648\u0627\u0644\u064a' },
        Switch: { es: 'Interruptor', ar: '\u0645\u0641\u062a\u0627\u062d' },
        Battery: { es: 'Bater\u00eda', ar: '\u0628\u0637\u0627\u0631\u064a\u0629' },
        Resistance: { es: 'Resistencia', ar: '\u0645\u0642\u0627\u0648\u0645\u0629' },
        Current: { es: 'Corriente', ar: '\u062a\u064a\u0627\u0631' },
      },
      items: [
        {
          id: 'cir-s1',
          word: 'Series Circuit Switch Test',
          prompt: 'Close Switch A while leaving Switch B open. Do the bulbs light up?',
          hint: 'A series circuit has only one loop for electric current.',
          workedExample: 'Model: In a single-loop series circuit, current must travel through every switch in line. If even one switch stays open, the loop is broken and 0 A flows, so no bulbs light.',
          topology: 'series',
          voltage: 6,
          switches: [
            { id: 'sw1', label: 'Switch A', closed: false, branch: 0 },
            { id: 'sw2', label: 'Switch B', closed: false, branch: 0 },
          ],
          bulbs: [
            { id: 'b1', label: 'Bulb 1', resistance: 3, branch: 0 },
            { id: 'b2', label: 'Bulb 2', resistance: 3, branch: 0 },
          ],
          questionKind: 'mc',
          choices: ['No, the circuit stays open and both bulbs stay off', 'Yes, Bulb 1 lights up while Bulb 2 stays off', 'Yes, both bulbs glow brightly'],
          answer: 'No, the circuit stays open and both bulbs stay off',
        },
        {
          id: 'cir-s2',
          word: 'Series Total Resistance',
          prompt: 'Close both Switch A and Switch B. What is the total resistance (in ohms) of the two bulbs in series?',
          hint: 'In a series circuit, add the resistances of the two bulbs together (3 + 3).',
          workedExample: 'Model: For series components, R_total = R1 + R2. Example: a 2-ohm bulb and a 5-ohm bulb in series give 2 + 5 = 7 ohms.',
          topology: 'series',
          voltage: 6,
          switches: [
            { id: 'sw1', label: 'Switch A', closed: false, branch: 0 },
            { id: 'sw2', label: 'Switch B', closed: false, branch: 0 },
          ],
          bulbs: [
            { id: 'b1', label: 'Bulb 1', resistance: 3, branch: 0 },
            { id: 'b2', label: 'Bulb 2', resistance: 3, branch: 0 },
          ],
          questionKind: 'numeric',
          unit: 'ohms',
          answer: '6',
          tolerance: 0.05,
        },
        {
          id: 'cir-s3',
          word: 'Series Circuit Current',
          prompt: 'With both switches closed on the 6V battery, what is the total current (in amps)?',
          hint: 'Use Ohm law: Current = Voltage divided by Total Resistance (6 / 6).',
          workedExample: 'Model: Ohm law says I = V / R_total. Example: a 9V battery across 3 ohms produces I = 9 / 3 = 3 A.',
          topology: 'series',
          voltage: 6,
          switches: [
            { id: 'sw1', label: 'Switch A', closed: false, branch: 0 },
            { id: 'sw2', label: 'Switch B', closed: false, branch: 0 },
          ],
          bulbs: [
            { id: 'b1', label: 'Bulb 1', resistance: 3, branch: 0 },
            { id: 'b2', label: 'Bulb 2', resistance: 3, branch: 0 },
          ],
          questionKind: 'numeric',
          unit: 'A',
          answer: '1',
          tolerance: 0.05,
        },
      ],
      stretchItems: [
        {
          id: 'cir-s-stretch',
          activity: 'stem_circuit',
          word: 'Stretch: 12V Series Current',
          prompt: 'Bonus challenge: Close both switches on this 12V battery with 3-ohm and 5-ohm bulbs. What is the current (in amps)?',
          hint: 'Total resistance is 3 + 5 = 8 ohms. Divide 12V by 8 ohms.',
          workedExample: 'Model: First add series resistances (R_total = R1 + R2), then divide battery voltage by R_total. Example: 10V across 2 + 3 = 5 ohms gives 10 / 5 = 2 A.',
          topology: 'series',
          voltage: 12,
          switches: [
            { id: 'sw1', label: 'Switch A', closed: false, branch: 0 },
            { id: 'sw2', label: 'Switch B', closed: false, branch: 0 },
          ],
          bulbs: [
            { id: 'b1', label: 'Bulb 1', resistance: 3, branch: 0 },
            { id: 'b2', label: 'Bulb 2', resistance: 5, branch: 0 },
          ],
          questionKind: 'numeric',
          unit: 'A',
          answer: '1.5',
          tolerance: 0.05,
        },
      ],
    },
    {
      id: 'circuit_parallel_lab',
      activity: 'stem_circuit',
      gradeBand: 'Grades 6-9',
      subject: 'Physical Science',
      name: 'Parallel Branches & Ohm Law (12V)',
      title: 'Parallel Circuit Lab',
      summary: 'Explore independent parallel branches with a main switch, 6-ohm bulbs, and equivalent resistance.',
      suggestedGlossary: {
        Parallel: { es: 'Paralelo', ar: '\u062a\u0648\u0627\u0632\u064a' },
        Branch: { es: 'Rama', ar: '\u0641\u0631\u0639' },
        Voltage: { es: 'Voltaje', ar: '\u0627\u0644\u062c\u0647\u062f' },
        Current: { es: 'Corriente', ar: '\u062a\u064a\u0627\u0631' },
        Resistance: { es: 'Resistencia', ar: '\u0645\u0642\u0627\u0648\u0645\u0629' },
        Bulb: { es: 'Bombilla', ar: '\u0645\u0635\u0628\u0627\u062d' },
      },
      items: [
        {
          id: 'cir-p1',
          word: 'Parallel Branch Independence',
          prompt: 'Close the Main Switch and Branch 1 Switch, leaving Branch 2 open. How many bulbs light up?',
          hint: 'In a parallel circuit, each branch has its own path to the battery.',
          workedExample: 'Model: A parallel circuit splits into separate paths. Closing Main + Branch 1 completes only Branch 1, so only bulbs on closed branches light.',
          topology: 'parallel',
          voltage: 12,
          switches: [
            { id: 'swm', label: 'Main Switch', closed: false, branch: -1 },
            { id: 'sw1', label: 'Branch 1 Switch', closed: false, branch: 0 },
            { id: 'sw2', label: 'Branch 2 Switch', closed: false, branch: 1 },
          ],
          bulbs: [
            { id: 'b1', label: 'Branch 1 Bulb', resistance: 6, branch: 0 },
            { id: 'b2', label: 'Branch 2 Bulb', resistance: 6, branch: 1 },
          ],
          questionKind: 'numeric',
          unit: 'bulbs',
          answer: '1',
          tolerance: 0.01,
        },
        {
          id: 'cir-p2',
          word: 'Parallel Total Current',
          prompt: 'Close all three switches (Main, Branch 1, and Branch 2). What is the total current (in amps)?',
          hint: 'Each 6-ohm branch draws 12V / 6 ohms = 2 A, so two branches draw 4 A.',
          workedExample: 'Model: Find each branch current with I = V / R_branch, then add branches together. Example: two 4-ohm branches on 8V draw 2 A + 2 A = 4 A.',
          topology: 'parallel',
          voltage: 12,
          switches: [
            { id: 'swm', label: 'Main Switch', closed: false, branch: -1 },
            { id: 'sw1', label: 'Branch 1 Switch', closed: false, branch: 0 },
            { id: 'sw2', label: 'Branch 2 Switch', closed: false, branch: 1 },
          ],
          bulbs: [
            { id: 'b1', label: 'Branch 1 Bulb', resistance: 6, branch: 0 },
            { id: 'b2', label: 'Branch 2 Bulb', resistance: 6, branch: 1 },
          ],
          questionKind: 'numeric',
          unit: 'A',
          answer: '4',
          tolerance: 0.05,
        },
        {
          id: 'cir-p3',
          word: 'Parallel Equivalent Resistance',
          prompt: 'With both 6-ohm branches closed, what is the equivalent total resistance (in ohms)?',
          hint: 'Total resistance in parallel is smaller than either single branch (12V / 4A).',
          workedExample: 'Model: Use R_eq = V / I_total (or for two equal branches, half of one branch). Example: two 8-ohm branches in parallel give 8 / 2 = 4 ohms.',
          topology: 'parallel',
          voltage: 12,
          switches: [
            { id: 'swm', label: 'Main Switch', closed: false, branch: -1 },
            { id: 'sw1', label: 'Branch 1 Switch', closed: false, branch: 0 },
            { id: 'sw2', label: 'Branch 2 Switch', closed: false, branch: 1 },
          ],
          bulbs: [
            { id: 'b1', label: 'Branch 1 Bulb', resistance: 6, branch: 0 },
            { id: 'b2', label: 'Branch 2 Bulb', resistance: 6, branch: 1 },
          ],
          questionKind: 'numeric',
          unit: 'ohms',
          answer: '3',
          tolerance: 0.05,
        },
      ],
      stretchItems: [
        {
          id: 'cir-p-stretch',
          activity: 'stem_circuit',
          word: 'Stretch: Low-Resistance Parallel Current',
          prompt: 'Bonus challenge: Two 4-ohm parallel branches connect to a 12V battery. Close all switches—what is the total current (in amps)?',
          hint: 'Each 4-ohm branch draws 12V / 4 ohms = 3 A, so both branches together draw 6 A.',
          workedExample: 'Model: Compute one branch current (V / R_branch) and sum both branches. Lower resistance means more current flows through each branch.',
          topology: 'parallel',
          voltage: 12,
          switches: [
            { id: 'swm', label: 'Main Switch', closed: false, branch: -1 },
            { id: 'sw1', label: 'Branch 1 Switch', closed: false, branch: 0 },
            { id: 'sw2', label: 'Branch 2 Switch', closed: false, branch: 1 },
          ],
          bulbs: [
            { id: 'b1', label: 'Branch 1 Bulb', resistance: 4, branch: 0 },
            { id: 'b2', label: 'Branch 2 Bulb', resistance: 4, branch: 1 },
          ],
          questionKind: 'numeric',
          unit: 'A',
          answer: '6',
          tolerance: 0.05,
        },
      ],
    },
    {
      id: 'data_plant_growth',
      activity: 'stem_data_explorer',
      gradeBand: 'Grades 4-6',
      subject: 'Life Science',
      name: 'Bean Sprout Sunlight Study (CSV)',
      title: 'Plant Growth Data Explorer',
      summary: 'Filter bean sprout trials by sunlight level, toggle Bar vs Dot/Range charts, and find median, range, and mean.',
      suggestedGlossary: {
        Mean: { es: 'Media', ar: '\u0627\u0644\u0645\u062a\u0648\u0633\u0637' },
        Median: { es: 'Mediana', ar: '\u0627\u0644\u0648\u0633\u064a\u0637' },
        Range: { es: 'Rango', ar: '\u0627\u0644\u0645\u062f\u0649' },
        Trial: { es: 'Prueba', ar: '\u062a\u062c\u0631\u0628\u0629' },
        Sunlight: { es: 'Luz solar', ar: '\u0636\u0648\u0621 \u0627\u0644\u0634\u0645\u0633' },
        Height: { es: 'Altura', ar: '\u0627\u0631\u062a\u0641\u0627\u0639' },
      },
      datasetCsv: [
        'Sunlight, Trial, Height_cm',
        'Full Sun, Trial 1, 14',
        'Full Sun, Trial 2, 16',
        'Full Sun, Trial 3, 18',
        'Full Sun, Trial 4, 16',
        'Partial Shade, Trial 1, 10',
        'Partial Shade, Trial 2, 12',
        'Partial Shade, Trial 3, 11',
        'Partial Shade, Trial 4, 15',
        'Low Light, Trial 1, 5',
        'Low Light, Trial 2, 7',
        'Low Light, Trial 3, 6',
        'Low Light, Trial 4, 6',
      ].join('\n'),
      unit: 'cm',
      items: [
        {
          id: 'dat-p1',
          word: 'Full Sun Mean Height',
          prompt: 'Filter the chart to Full Sun. What is the mean sprout height (in cm)?',
          hint: 'Select the Full Sun button. Add the four heights, then divide the total by 4.',
          workedExample: 'Model: Mean = (sum of values) / (number of trials). Example: heights 10, 12, 14, 12 sum to 48; 48 / 4 = 12 cm.',
          questionKind: 'numeric',
          unit: 'cm',
          answer: '16',
          tolerance: 0.1,
        },
        {
          id: 'dat-p2',
          word: 'Partial Shade Range',
          prompt: 'Filter to Partial Shade and inspect the Dot / Range plot. What is the range (max minus min) in cm?',
          hint: 'Range is the highest Partial Shade trial (15) minus the lowest (10).',
          workedExample: 'Model: Range = maximum value - minimum value. Example: for trials 6, 8, 9, 13, the range is 13 - 6 = 7 cm.',
          questionKind: 'numeric',
          unit: 'cm',
          answer: '5',
          tolerance: 0.1,
        },
        {
          id: 'dat-p3',
          word: 'Sunlight Evidence Claim',
          prompt: 'Compare all three sunlight groups. Which claim is best supported by the data?',
          hint: 'Compare the mean and median heights across Full Sun, Partial Shade, and Low Light.',
          workedExample: 'Model: Filter to each group one by one and record its typical center (mean or median). Strong claims match the overall trend across groups, not just one trial.',
          questionKind: 'mc',
          choices: [
            'Full Sun produced the tallest sprouts on average',
            'Low Light produced taller sprouts than Partial Shade',
            'Sunlight had no effect on sprout height',
          ],
          answer: 'Full Sun produced the tallest sprouts on average',
        },
      ],
      stretchItems: [
        {
          id: 'dat-p-stretch',
          activity: 'stem_data_explorer',
          word: 'Stretch: Mean Growth Difference',
          prompt: 'Bonus challenge: Compare Full Sun and Low Light. How many cm taller is the Full Sun mean than the Low Light mean?',
          hint: 'Filter to Full Sun (mean 16 cm) and Low Light (mean 6 cm), then subtract 16 - 6.',
          workedExample: 'Model: Compute each group mean separately (sum / count), then find the difference (larger mean - smaller mean).',
          questionKind: 'numeric',
          unit: 'cm',
          answer: '10',
          tolerance: 0.1,
        },
      ],
    },
    {
      id: 'data_ramp_speed',
      activity: 'stem_data_explorer',
      gradeBand: 'Grades 6-8',
      subject: 'Motion & Forces',
      name: 'Ramp Angle & Cart Speed Trials (CSV)',
      title: 'Ramp Speed Data Explorer',
      summary: 'Analyze cart speed measurements across 10-deg, 20-deg, and 30-deg ramps with Bar and Dot/Range charts.',
      suggestedGlossary: {
        Speed: { es: 'Rapidez', ar: '\u0633\u0631\u0639\u0629' },
        Angle: { es: '\u00c1ngulo', ar: '\u0632\u0627\u0648\u064a\u0629' },
        Median: { es: 'Mediana', ar: '\u0627\u0644\u0648\u0633\u064a\u0637' },
        Maximum: { es: 'M\u00e1ximo', ar: '\u0627\u0644\u062d\u062f \u0627\u0644\u0623\u0642\u0635\u0649' },
        Pattern: { es: 'Patr\u00f3n', ar: '\u0646\u0645\u0637' },
        Ramp: { es: 'Rampa', ar: '\u0645\u0646\u062d\u062f\u0631' },
      },
      datasetCsv: [
        'Ramp_Angle, Trial, Speed_cm_s',
        '10 deg, Run 1, 22',
        '10 deg, Run 2, 24',
        '10 deg, Run 3, 26',
        '20 deg, Run 1, 38',
        '20 deg, Run 2, 42',
        '20 deg, Run 3, 40',
        '30 deg, Run 1, 56',
        '30 deg, Run 2, 60',
        '30 deg, Run 3, 58',
      ].join('\n'),
      unit: 'cm/s',
      items: [
        {
          id: 'dat-r1',
          word: '20-deg Ramp Median Speed',
          prompt: 'Filter the trials to 20 deg. What is the median cart speed (in cm/s)?',
          hint: 'Select 20 deg. Put the three speeds in order from lowest to highest and find the middle one.',
          workedExample: 'Model: Sort the group values from least to greatest and pick the middle value. Example: for 18, 25, 21, the sorted order is 18, 21, 25, so the median is 21.',
          questionKind: 'numeric',
          unit: 'cm/s',
          answer: '40',
          tolerance: 0.1,
        },
        {
          id: 'dat-r2',
          word: 'All Trials Maximum Speed',
          prompt: 'Select All groups. What is the highest speed recorded across every run (in cm/s)?',
          hint: 'Select All groups and look for the longest bar in the bar chart.',
          workedExample: 'Model: Choose All groups so every trial is visible, then scan the bar values (or rightmost dot on the Dot plot) to read the maximum value.',
          questionKind: 'numeric',
          unit: 'cm/s',
          answer: '60',
          tolerance: 0.1,
        },
        {
          id: 'dat-r3',
          word: 'Ramp Angle Pattern',
          prompt: 'How did increasing the ramp angle from 10 deg to 30 deg affect mean cart speed?',
          hint: 'Compare the Mean for 10 deg (24), 20 deg (40), and 30 deg (58).',
          workedExample: 'Model: Check the mean for each ramp angle in order (10 deg -> 20 deg -> 30 deg) to see whether speed goes up, stays flat, or goes down.',
          questionKind: 'mc',
          choices: [
            'Mean speed increased steadily as the ramp got steeper',
            'Mean speed stayed constant across all angles',
            'Mean speed decreased on steeper ramps',
          ],
          answer: 'Mean speed increased steadily as the ramp got steeper',
        },
      ],
      stretchItems: [
        {
          id: 'dat-r-stretch',
          activity: 'stem_data_explorer',
          word: 'Stretch: 30 deg vs 10 deg Mean Gain',
          prompt: 'Bonus challenge: How many cm/s faster is the 30 deg mean speed than the 10 deg mean speed?',
          hint: 'Find the mean for 30 deg (58 cm/s) and 10 deg (24 cm/s), then subtract 58 - 24.',
          workedExample: 'Model: Find the mean of the steeper group and the flatter group, then subtract (steeper mean - flatter mean) to measure the speed gain.',
          questionKind: 'numeric',
          unit: 'cm/s',
          answer: '34',
          tolerance: 0.1,
        },
      ],
    },
    {
      id: 'geom_area_perimeter',
      activity: 'stem_geometry_grid',
      gradeBand: 'Grades 3-6',
      subject: 'Geometry',
      name: 'Area & Perimeter Tile Grid Lab',
      title: 'Area and Perimeter Grid Lab',
      summary: 'Shade unit tiles on an interactive grid or adjust dimensions to match target areas and perimeters.',
      suggestedGlossary: {
        Area: { es: '\u00c1rea', ar: '\u0627\u0644\u0645\u0633\u0627\u062d\u0629' },
        Perimeter: { es: 'Per\u00edmetro', ar: '\u0627\u0644\u0645\u062d\u064a\u0637' },
        Base: { es: 'Base', ar: '\u0642\u0627\u0639\u062f\u0629' },
        Height: { es: 'Altura', ar: '\u0627\u0631\u062a\u0641\u0627\u0639' },
        Rectangle: { es: 'Rect\u00e1ngulo', ar: '\u0645\u0633\u062a\u0637\u064a\u0644' },
        Triangle: { es: 'Tri\u00e1ngulo', ar: '\u0645\u062b\u0644\u062b' },
      },
      items: [
        {
          id: 'geo-g1',
          word: 'Build Area 12 Grid',
          prompt: 'Shade tiles on the grid to build a shape with an area of exactly 12 square units.',
          hint: 'Click or press tiles until you have shaded 12 unit squares.',
          workedExample: 'Model: Each shaded tile counts as 1 square unit of area. Example: a connected 2-by-4 rectangle uses 8 shaded tiles for area 8.',
          geoMode: 'tiles',
          rows: 5,
          cols: 6,
          targetType: 'area',
          targetArea: 12,
        },
        {
          id: 'geo-g2',
          word: 'Build Area 12 Perimeter 14',
          prompt: 'Build a shape with an area of 12 square units AND a perimeter of 14 units.',
          hint: 'A 3 by 4 rectangle has area 3 x 4 = 12 and perimeter 3 + 4 + 3 + 4 = 14.',
          workedExample: 'Model: Area counts tiles inside; perimeter counts outer edges around the boundary. Example: a 2-by-3 rectangle has area 6 and perimeter 2 + 3 + 2 + 3 = 10.',
          geoMode: 'tiles',
          rows: 5,
          cols: 6,
          targetType: 'area_and_perimeter',
          targetArea: 12,
          targetPerimeter: 14,
        },
        {
          id: 'geo-g3',
          word: 'Right Triangle Area 15',
          prompt: 'Adjust the base and height of the right triangle until its area is exactly 15 square units.',
          hint: 'Triangle area = (Base x Height) / 2. Try Base 6 and Height 5 (or 5 and 6).',
          workedExample: 'Model: A right triangle is half a rectangle, so Area = (Base x Height) / 2. Example: Base 4 and Height 3 give (4 x 3) / 2 = 6 square units.',
          geoMode: 'dims',
          shape: 'triangle',
          startBase: 4,
          startHeight: 4,
          maxDim: 10,
          targetType: 'area',
          targetArea: 15,
        },
      ],
      stretchItems: [
        {
          id: 'geo-g-stretch',
          activity: 'stem_geometry_grid',
          word: 'Stretch: Area 16 Perimeter 16',
          prompt: 'Bonus challenge: Shade tiles to build a single connected shape with an area of 16 square units AND a perimeter of 16 units.',
          hint: 'A 4 by 4 square has area 4 x 4 = 16 and perimeter 4 + 4 + 4 + 4 = 16.',
          workedExample: 'Model: Packing tiles tightly into a square minimizes perimeter. Check both rows x cols = target area and 2 x (rows + cols) = target perimeter.',
          geoMode: 'tiles',
          rows: 5,
          cols: 6,
          targetType: 'area_and_perimeter',
          targetArea: 16,
          targetPerimeter: 16,
        },
      ],
    },
    {
      id: 'geom_angles_triangles',
      activity: 'stem_geometry_grid',
      gradeBand: 'Grades 4-8',
      subject: 'Geometry',
      name: 'Angle Classifier & Builder Lab',
      title: 'Angles and Geometry Lab',
      summary: 'Classify acute, right, and obtuse angles and rotate an interactive ray to build exact degree measures.',
      suggestedGlossary: {
        Angle: { es: '\u00c1ngulo', ar: '\u0632\u0627\u0648\u064a\u0629' },
        Acute: { es: 'Agudo', ar: '\u062d\u0627\u062f\u0629' },
        Right: { es: 'Recto', ar: '\u0642\u0627\u0626\u0645\u0629' },
        Obtuse: { es: 'Obtuso', ar: '\u0645\u0646\u0641\u0631\u062c\u0629' },
        Degree: { es: 'Grado', ar: '\u062f\u0631\u062c\u0629' },
        Ray: { es: 'Rayo', ar: '\u0634\u0639\u0627\u0639' },
      },
      items: [
        {
          id: 'geo-a1',
          word: 'Classify 120-Degree Angle',
          prompt: 'Inspect the angle shown below. Is it acute, right, or obtuse?',
          hint: 'Compare the angle opening to a 90-degree square corner.',
          workedExample: 'Model: Compare the ray to the dashed 90-degree corner: narrower than 90 is acute, exactly 90 is right, wider than 90 (up to 180) is obtuse, and flat 180 is straight.',
          geoMode: 'angle',
          targetType: 'classify_angle',
          angleDeg: 120,
          answer: 'obtuse',
        },
        {
          id: 'geo-a2',
          word: 'Classify 45-Degree Angle',
          prompt: 'Inspect the angle shown below. Is it acute, right, or obtuse?',
          hint: 'Compare the angle opening to a 90-degree square corner.',
          workedExample: 'Model: Look at the dashed 90-degree corner guide. An opening that fits inside the 90-degree corner (between 1 and 89 degrees) is acute.',
          geoMode: 'angle',
          targetType: 'classify_angle',
          angleDeg: 45,
          answer: 'acute',
        },
        {
          id: 'geo-a3',
          word: 'Build a 90-Degree Right Angle',
          prompt: 'Use the angle controls to rotate the ray to exactly 90 degrees (a right angle), then check your angle.',
          hint: 'A right angle is a square corner. Turn the ray until it lines up with the dashed corner mark.',
          workedExample: 'Model: Each +15 deg click turns the ray 15 degrees counterclockwise; from 30 deg, four +15 deg steps add 60 deg to reach 90 deg straight up.',
          geoMode: 'angle',
          targetType: 'build_angle',
          startDeg: 30,
          targetDeg: 90,
        },
      ],
      stretchItems: [
        {
          id: 'geo-a-stretch',
          activity: 'stem_geometry_grid',
          word: 'Stretch: Build a 135-Degree Angle',
          prompt: 'Bonus challenge: Rotate the ray to build an obtuse angle of exactly 135 degrees.',
          hint: '135 degrees is 45 degrees past a 90-degree right angle.',
          workedExample: 'Model: First rotate to the vertical 90-degree reference corner, then add three +15 deg turns (+45 deg) to reach 90 + 45 = 135 degrees.',
          geoMode: 'angle',
          targetType: 'build_angle',
          startDeg: 45,
          targetDeg: 135,
        },
      ],
    },
    {
      id: 'forces_simple_machines',
      activity: 'stem_forces_lever',
      gradeBand: 'Grades 4-8',
      subject: 'Physical Science',
      name: 'Balanced Forces & Simple Machines Lab',
      title: 'Forces and Simple Machines Lab',
      summary: 'Balance a seesaw lever using torque (force x distance) and explore inclined plane mechanical advantage and effort force.',
      suggestedGlossary: {
        Lever: { es: 'Palanca', ar: '\u0631\u0627\u0641\u0639\u0629' },
        Fulcrum: { es: 'Punto de apoyo', ar: '\u0646\u0642\u0637\u0629 \u0627\u0644\u0627\u0631\u062a\u0643\u0627\u0632' },
        Torque: { es: 'Torque', ar: '\u0639\u0632\u0645 \u0627\u0644\u062f\u0648\u0631\u0627\u0646' },
        Balance: { es: 'Equilibrio', ar: '\u062a\u0648\u0627\u0632\u0646' },
        Load: { es: 'Carga', ar: '\u062d\u0645\u0644' },
        Effort: { es: 'Esfuerzo', ar: '\u062c\u0647\u062f' },
      },
      items: [
        {
          id: 'frc-l1',
          word: 'Balance a Seesaw Lever',
          prompt: 'The left side holds a 6-unit weight at notch 2. Adjust the right weight and notch until the lever is balanced.',
          hint: 'Left torque is 6 x 2 = 12. Match 12 on the right (such as weight 4 at notch 3, or weight 3 at notch 4).',
          workedExample: 'Model: A lever balances when Left weight x Left notch = Right weight x Right notch. Example: 5 x 2 = 10 on the left balances 2 x 5 or 10 x 1 on the right.',
          machineMode: 'lever',
          leftMass: 6,
          leftDist: 2,
          leftLocked: true,
          rightMass: 2,
          rightDist: 2,
          rightLocked: false,
          targetType: 'balance',
        },
        {
          id: 'frc-l2',
          word: 'Long Lever Arm Balance',
          prompt: 'An 8-unit load sits at left notch 1. With a fixed 2-unit effort weight on the right, move it to the notch that balances the beam.',
          hint: 'Left torque is 8 x 1 = 8. With weight 2 on the right, 2 x notch = 8, so place it at notch 4.',
          workedExample: 'Model: Divide Left torque by the fixed right weight to find the needed notch: Right notch = (Left weight x Left notch) / Right weight.',
          machineMode: 'lever',
          leftMass: 8,
          leftDist: 1,
          leftLocked: true,
          rightMass: 2,
          rightDist: 1,
          rightMassLocked: true,
          rightLocked: false,
          targetType: 'balance',
        },
        {
          id: 'frc-r1',
          word: 'Inclined Plane IMA',
          prompt: 'Adjust the ramp to Length 8 m and Height 2 m to lift a 24 N box. What is the Ideal Mechanical Advantage (IMA = length / height)?',
          hint: 'Divide ramp length (8 m) by ramp height (2 m) to find IMA.',
          workedExample: 'Model: IMA = Ramp Length / Ramp Height. Example: a 6 m ramp rising 2 m high has IMA = 6 / 2 = 3.',
          machineMode: 'ramp',
          startLength: 4,
          startHeight: 2,
          loadForce: 24,
          questionKind: 'numeric',
          unit: 'IMA',
          answer: '4',
          tolerance: 0.05,
        },
        {
          id: 'frc-r2',
          word: 'Ramp Effort Force',
          prompt: 'Set the ramp to Length 6 m and Height 2 m for a 30 N crate. Ignoring friction, how much effort force (in N) is needed?',
          hint: 'First compute IMA = 6 / 2 = 3. Then divide the 30 N load by 3.',
          workedExample: 'Model: Step 1: IMA = Length / Height. Step 2: Effort Force = Load / IMA. Example: 20 N load on an IMA 4 ramp needs 20 / 4 = 5 N.',
          machineMode: 'ramp',
          startLength: 4,
          startHeight: 2,
          loadForce: 30,
          questionKind: 'numeric',
          unit: 'N',
          answer: '10',
          tolerance: 0.1,
        },
      ],
      stretchItems: [
        {
          id: 'frc-s-stretch',
          activity: 'stem_forces_lever',
          word: 'Stretch: Torque 18 Balance',
          prompt: 'Bonus challenge: Balance a 9-unit weight at left notch 2 using any right weight (1-10) and notch (1-4).',
          hint: 'Left torque is 9 x 2 = 18. Try weight 6 at notch 3.',
          workedExample: 'Model: Multiply Left weight x Left notch to get target torque, then choose any right pair (weight x notch) with the same product.',
          machineMode: 'lever',
          leftMass: 9,
          leftDist: 2,
          leftLocked: true,
          rightMass: 3,
          rightDist: 2,
          rightLocked: false,
          targetType: 'balance',
        },
      ],
    },
    {
      id: 'forces_torque_ramps',
      activity: 'stem_forces_lever',
      gradeBand: 'Grades 5-8',
      subject: 'Motion & Forces',
      name: 'Lever Torque & Ramp Trade-Offs',
      title: 'Torque and Ramp Trade-Offs Lab',
      summary: 'Compare distance-vs-force trade-offs on a lever and test how longer ramps reduce effort force.',
      suggestedGlossary: {
        Force: { es: 'Fuerza', ar: '\u0642\u0648\u0629' },
        Distance: { es: 'Distancia', ar: '\u0645\u0633\u0627\u0641\u0629' },
        Ramp: { es: 'Rampa', ar: '\u0645\u0646\u062d\u062f\u0631' },
        Weight: { es: 'Peso', ar: '\u0648\u0632\u0646' },
        Torque: { es: 'Torque', ar: '\u0639\u0632\u0645 \u0627\u0644\u062f\u0648\u0631\u0627\u0646' },
        Effort: { es: 'Esfuerzo', ar: '\u062c\u0647\u062f' },
      },
      items: [
        {
          id: 'frc-t1',
          word: 'Equal Distance Balance',
          prompt: 'A 5-unit load sits at left notch 3. Place the right weight and notch to balance the lever.',
          hint: 'Left torque is 5 x 3 = 15. You can match it with weight 5 at notch 3.',
          workedExample: 'Model: Compute Left torque (weight x notch) and match that product on the right—matching the same weight at the same notch always balances.',
          machineMode: 'lever',
          leftMass: 5,
          leftDist: 3,
          leftLocked: true,
          rightMass: 2,
          rightDist: 2,
          rightLocked: false,
          targetType: 'balance',
        },
        {
          id: 'frc-t2',
          word: 'Unbalanced Torque Prediction',
          prompt: 'A 4-unit load sits at left notch 4. Keep the right weight at notch 2 and adjust its weight to balance the beam.',
          hint: 'Left torque is 4 x 4 = 16. At right notch 2, 16 / 2 = 8 units of weight.',
          workedExample: 'Model: When distance is cut in half (from notch 4 to notch 2), you need twice the weight to keep weight x distance equal.',
          machineMode: 'lever',
          leftMass: 4,
          leftDist: 4,
          leftLocked: true,
          rightMass: 3,
          rightDist: 2,
          rightDistLocked: true,
          rightLocked: false,
          targetType: 'balance',
        },
        {
          id: 'frc-t3',
          word: 'Steep vs Gentle Ramp',
          prompt: 'Keep Height at 2 m and increase Ramp Length from 4 m to 8 m. How does that change the effort force needed?',
          hint: 'A longer ramp for the same height increases IMA, so less effort force is needed over a longer distance.',
          workedExample: 'Model: Compare IMA before and after: at 4 m / 2 m = IMA 2, effort is Load / 2; at 8 m / 2 m = IMA 4, effort is Load / 4 (half as much force).',
          machineMode: 'ramp',
          startLength: 4,
          startHeight: 2,
          loadForce: 40,
          questionKind: 'mc',
          choices: [
            'Effort force decreases by half because IMA doubles',
            'Effort force doubles because the ramp is longer',
            'Effort force stays the same because the load weight did not change',
          ],
          answer: 'Effort force decreases by half because IMA doubles',
        },
        {
          id: 'frc-t4',
          word: 'Ramp IMA Calculation',
          prompt: 'Set the ramp to Length 10 m and Height 2 m for a 40 N load. What is the effort force (in N) needed?',
          hint: 'IMA = 10 / 2 = 5. Effort force = 40 N / 5 = 8 N.',
          workedExample: 'Model: First divide Length by Height to find IMA, then divide Load Force by IMA. Example: 36 N load with Length 6 m and Height 2 m -> IMA = 3, Effort = 36 / 3 = 12 N.',
          machineMode: 'ramp',
          startLength: 6,
          startHeight: 2,
          loadForce: 40,
          questionKind: 'numeric',
          unit: 'N',
          answer: '8',
          tolerance: 0.1,
        },
      ],
      stretchItems: [
        {
          id: 'frc-t-stretch',
          activity: 'stem_forces_lever',
          word: 'Stretch: Heavy Crate Ramp Effort',
          prompt: 'Bonus challenge: Set the ramp to Length 8 m and Height 2 m to lift a 48 N crate. Ignoring friction, how much effort force (in N) is needed?',
          hint: 'IMA = 8 / 2 = 4. Effort force = 48 N / 4 = 12 N.',
          workedExample: 'Model: Use IMA = Length / Height and Effort = Load / IMA. Longer, gentler ramps divide the load across a larger IMA.',
          machineMode: 'ramp',
          startLength: 4,
          startHeight: 2,
          loadForce: 48,
          questionKind: 'numeric',
          unit: 'N',
          answer: '12',
          tolerance: 0.1,
        },
      ],
    },
    {
      id: 'data_pollinator_beehive',
      activity: 'stem_data_explorer',
      gradeBand: 'Grades 3-5',
      subject: 'Life Science',
      standard: 'NGSS 3-LS4-3',
      pairedSteamLab: 'beehive',
      name: 'Pollinator & Beehive Foraging Data Lab (CSV)',
      title: 'Pollinator and Beehive Foraging Lab',
      summary: 'Compare honeybee nectar trips across bloom diversity zones and morning temperatures, then build a CER habitat claim (NGSS 3-LS4-3).',
      cerPrompt: 'Write a Claim-Evidence-Reasoning (CER) statement explaining how bloom diversity and morning temperature affect honeybee foraging trips.',
      suggestedGlossary: {
        Pollinator: { es: 'Polinizador', ar: '\u0645\u0644\u0642\u062d' },
        Nectar: { es: 'N\u00e9ctar', ar: '\u0631\u062d\u064a\u0642' },
        Foraging: { es: 'Recolecci\u00f3n', ar: '\u062c\u0645\u0639 \u0627\u0644\u063a\u0630\u0627\u0621' },
        Habitat: { es: 'H\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
        Median: { es: 'Mediana', ar: '\u0627\u0644\u0648\u0633\u064a\u0637' },
        Mean: { es: 'Media', ar: '\u0627\u0644\u0645\u062a\u0648\u0633\u0637' },
      },
      datasetCsv: [
        'Habitat_Zone, Morning, Nectar_Trips',
        'Native Meadow, Day 1 (22 C), 44',
        'Native Meadow, Day 2 (24 C), 48',
        'Native Meadow, Day 3 (23 C), 52',
        'Native Meadow, Day 4 (25 C), 48',
        'Clover Border, Day 1 (20 C), 30',
        'Clover Border, Day 2 (21 C), 34',
        'Clover Border, Day 3 (19 C), 32',
        'Clover Border, Day 4 (22 C), 36',
        'Mowed Lawn, Day 1 (16 C), 10',
        'Mowed Lawn, Day 2 (17 C), 14',
        'Mowed Lawn, Day 3 (15 C), 12',
        'Mowed Lawn, Day 4 (18 C), 12',
      ].join('\n'),
      unit: 'trips',
      items: [
        {
          id: 'dat-bee1',
          word: 'Native Meadow Mean Trips',
          prompt: 'Filter the chart to Native Meadow. What is the mean number of honeybee nectar trips per morning?',
          hint: 'Select Native Meadow. Add the four trip counts (44 + 48 + 52 + 48), then divide by 4.',
          workedExample: 'Model: Mean = (sum of trials) / (count of trials). Example: counts 20, 24, 28, 24 sum to 96; 96 / 4 = 24 trips.',
          questionKind: 'numeric',
          unit: 'trips',
          answer: '48',
          tolerance: 0.1,
        },
        {
          id: 'dat-bee2',
          word: 'Clover Border Trip Range',
          prompt: 'Filter to Clover Border and switch to the Dot / Range plot. What is the range (max minus min) of nectar trips?',
          hint: 'Subtract the smallest Clover Border value (30) from the largest value (36).',
          workedExample: 'Model: Range = maximum value - minimum value. Example: for readings 18, 21, 25, 22, the range is 25 - 18 = 7 trips.',
          questionKind: 'numeric',
          unit: 'trips',
          answer: '6',
          tolerance: 0.1,
        },
        {
          id: 'dat-bee3',
          word: 'Pollinator Habitat CER Claim',
          prompt: 'Compare all three bloom zones. Which CER claim is best supported by the beehive foraging data?',
          hint: 'Compare the typical morning trip counts across Native Meadow (48), Clover Border (33), and Mowed Lawn (12).',
          workedExample: 'Model: Check the mean for each habitat group in order and match your claim to the strongest pattern across all groups.',
          questionKind: 'mc',
          choices: [
            'Native Meadow supported the most nectar trips on average because diverse blooms attract pollinators',
            'Mowed Lawn produced more foraging trips than Clover Border',
            'Bloom diversity made no measurable difference to hive foraging',
          ],
          answer: 'Native Meadow supported the most nectar trips on average because diverse blooms attract pollinators',
        },
      ],
      stretchItems: [
        {
          id: 'dat-bee-stretch',
          activity: 'stem_data_explorer',
          word: 'Stretch: Meadow vs Lawn Foraging Gain',
          prompt: 'Bonus challenge: How many more nectar trips per morning did Native Meadow average than Mowed Lawn?',
          hint: 'Find the Native Meadow mean (48 trips) and Mowed Lawn mean (12 trips), then subtract 48 - 12.',
          workedExample: 'Model: Find each habitat mean separately, then subtract (higher mean - lower mean) to quantify the pollinator habitat gain.',
          questionKind: 'numeric',
          unit: 'trips',
          answer: '36',
          tolerance: 0.1,
        },
      ],
    },
    {
      id: 'data_ecosystem_biomass',
      activity: 'stem_data_explorer',
      gradeBand: 'Grades 6-8',
      subject: 'Life Science',
      standard: 'NGSS MS-LS2-3',
      pairedSteamLab: 'ecosystem',
      name: 'Ecosystem Food Web & Biomass Pyramid (CSV)',
      title: 'Ecosystem Biomass Pyramid Lab',
      summary: 'Analyze biomass across producers, consumers, and decomposers to model trophic energy transfer and nutrient cycling (NGSS MS-LS2-3).',
      cerPrompt: 'Write a CER explanation of why ecosystem biomass decreases at higher trophic levels and how decomposers return matter to producers.',
      suggestedGlossary: {
        Producer: { es: 'Productor', ar: '\u0645\u0646\u062a\u062c' },
        Consumer: { es: 'Consumidor', ar: '\u0645\u0633\u062a\u0647\u0644\u0643' },
        Decomposer: { es: 'Descomponedor', ar: '\u0645\u062d\u0644\u0644' },
        Biomass: { es: 'Biomasa', ar: '\u0627\u0644\u0643\u062a\u0644\u0629 \u0627\u0644\u062d\u064a\u0648\u064a\u0629' },
        Trophic: { es: 'Tr\u00f3fico', ar: '\u063a\u0630\u0627\u0626\u064a' },
        Ecosystem: { es: 'Ecosistema', ar: '\u0646\u0638\u0627\u0645 \u0628\u064a\u0626\u064a' },
      },
      datasetCsv: [
        'Trophic_Level, Plot, Biomass_g_m2',
        'Producers, Plot A, 960',
        'Producers, Plot B, 1000',
        'Producers, Plot C, 1040',
        'Primary Consumers, Plot A, 92',
        'Primary Consumers, Plot B, 100',
        'Primary Consumers, Plot C, 108',
        'Secondary Consumers, Plot A, 8',
        'Secondary Consumers, Plot B, 10',
        'Secondary Consumers, Plot C, 12',
        'Decomposers, Plot A, 55',
        'Decomposers, Plot B, 60',
        'Decomposers, Plot C, 65',
      ].join('\n'),
      unit: 'g/m2',
      items: [
        {
          id: 'dat-eco1',
          word: 'Primary Consumers Median Biomass',
          prompt: 'Filter to Primary Consumers. What is the median biomass (in g/m2) across the three meadow plots?',
          hint: 'Select Primary Consumers. Order the three biomass values from lowest to highest and read the middle value.',
          workedExample: 'Model: Sort the group values from least to greatest and take the middle number. Example: for 45, 55, 50, sorted order is 45, 50, 55, so the median is 50.',
          questionKind: 'numeric',
          unit: 'g/m2',
          answer: '100',
          tolerance: 0.1,
        },
        {
          id: 'dat-eco2',
          word: 'Decomposer Biomass Range',
          prompt: 'Filter to Decomposers. What is the range (max minus min) of decomposer biomass across Plots A, B, and C (in g/m2)?',
          hint: 'Subtract the lowest Decomposers plot (55) from the highest plot (65).',
          workedExample: 'Model: Range = maximum - minimum within the filtered group. Example: values 32, 38, 41 have range 41 - 32 = 9 g/m2.',
          questionKind: 'numeric',
          unit: 'g/m2',
          answer: '10',
          tolerance: 0.1,
        },
        {
          id: 'dat-eco3',
          word: 'Trophic Pyramid CER Claim',
          prompt: 'Compare Producers (mean 1000), Primary Consumers (mean 100), and Secondary Consumers (mean 10). Which CER claim fits this biomass pyramid?',
          hint: 'Divide each consumer level mean by the level below it (100 / 1000 and 10 / 100).',
          workedExample: 'Model: Check the ratio between consecutive trophic levels. Energy used for movement and lost as heat leaves roughly one-tenth for the next consumer tier.',
          questionKind: 'mc',
          choices: [
            'About 10 percent of biomass energy transfers to each higher consumer level while most dissipates as heat',
            'Secondary consumers hold more total biomass than producers in a balanced meadow',
            'Decomposers block all energy from reaching primary consumers',
          ],
          answer: 'About 10 percent of biomass energy transfers to each higher consumer level while most dissipates as heat',
        },
      ],
      stretchItems: [
        {
          id: 'dat-eco-stretch',
          activity: 'stem_data_explorer',
          word: 'Stretch: Consumer Biomass Ratio',
          prompt: 'Bonus challenge: Compare Primary Consumers (mean 100 g/m2) and Secondary Consumers (mean 10 g/m2). How many times greater is the Primary Consumer mean biomass?',
          hint: 'Divide the Primary Consumer mean (100) by the Secondary Consumer mean (10).',
          workedExample: 'Model: To find how many times greater one trophic mean is than another, divide (lower-tier mean) / (higher-tier mean).',
          questionKind: 'numeric',
          unit: 'times',
          answer: '10',
          tolerance: 0.1,
        },
      ],
    },
    {
      id: 'data_weather_fronts',
      activity: 'stem_data_explorer',
      gradeBand: 'Grades 4-8',
      subject: 'Earth Science',
      standard: 'NGSS MS-ESS2-5',
      pairedSteamLab: 'weathersystems',
      name: 'Weather Fronts & Local Microclimate Data Lab (CSV)',
      title: 'Weather Fronts and Microclimate Lab',
      summary: 'Compare barometric pressure, humidity, and wind readings across high-pressure skies, warm fronts, and cold fronts (NGSS MS-ESS2-5).',
      cerPrompt: 'Write a CER weather forecast explaining how barometric pressure and humidity patterns predict approaching precipitation and wind shifts.',
      suggestedGlossary: {
        Barometer: { es: 'Bar\u00f3metro', ar: '\u0628\u0627\u0631\u0648\u0645\u062a\u0631' },
        Pressure: { es: 'Presi\u00f3n', ar: '\u0636\u063a\u0637' },
        Humidity: { es: 'Humedad', ar: '\u0631\u0637\u0648\u0628\u0629' },
        Front: { es: 'Frente', ar: '\u062c\u0628\u0647\u0629 \u0647\u0648\u0627\u0626\u064a\u0629' },
        Precipitation: { es: 'Precipitaci\u00f3n', ar: '\u0647\u0637\u0648\u0644' },
        Microclimate: { es: 'Microclima', ar: '\u0645\u0646\u0627\u062e \u0645\u062d\u0644\u064a' },
      },
      datasetCsv: [
        'Weather_System, Station_Reading, Pressure_hPa',
        'High Pressure Clear, 6 AM (38% RH 4 kt), 1024',
        'High Pressure Clear, Noon (35% RH 6 kt), 1026',
        'High Pressure Clear, 6 PM (40% RH 5 kt), 1022',
        'Warm Front Drizzle, 6 AM (78% RH 11 kt), 1008',
        'Warm Front Drizzle, Noon (82% RH 13 kt), 1006',
        'Warm Front Drizzle, 6 PM (86% RH 14 kt), 1004',
        'Cold Front Storm, 6 AM (88% RH 18 kt), 996',
        'Cold Front Storm, Noon (94% RH 24 kt), 990',
        'Cold Front Storm, 6 PM (90% RH 21 kt), 993',
      ].join('\n'),
      unit: 'hPa',
      items: [
        {
          id: 'dat-wx1',
          word: 'High Pressure Mean Reading',
          prompt: 'Filter to High Pressure Clear. What is the mean barometric pressure (in hPa)?',
          hint: 'Select High Pressure Clear. Add 1024 + 1026 + 1022, then divide by 3.',
          workedExample: 'Model: Mean = (sum of readings) / (number of readings). Example: 1012, 1015, 1018 sum to 3045; 3045 / 3 = 1015 hPa.',
          questionKind: 'numeric',
          unit: 'hPa',
          answer: '1024',
          tolerance: 0.1,
        },
        {
          id: 'dat-wx2',
          word: 'Cold Front Minimum Pressure',
          prompt: 'Filter to Cold Front Storm. What is the lowest barometric pressure recorded during peak winds (in hPa)?',
          hint: 'Select Cold Front Storm and inspect the shortest bar or leftmost dot on the Dot / Range plot.',
          workedExample: 'Model: Filter to the storm group and read the smallest numeric value (minimum) from the bars or dot plot.',
          questionKind: 'numeric',
          unit: 'hPa',
          answer: '990',
          tolerance: 0.1,
        },
        {
          id: 'dat-wx3',
          word: 'Weather Front CER Forecast',
          prompt: 'Compare pressure, humidity (RH), and wind (kt) across all three weather systems. Which forecast claim is best supported?',
          hint: 'Notice how pressure drops from 1024 hPa (Clear) to 1006 hPa (Warm Front) to 993 hPa (Cold Front) while humidity and wind climb.',
          workedExample: 'Model: Compare the group centers side by side. Falling air pressure signals rising moist air, higher humidity, stronger winds, and precipitation.',
          questionKind: 'mc',
          choices: [
            'Falling barometric pressure accompanies rising humidity, stronger winds, and active front precipitation',
            'Higher barometric pressure causes heavier rainstorms and stronger gusts',
            'Barometric pressure stays identical across clear skies and cold fronts',
          ],
          answer: 'Falling barometric pressure accompanies rising humidity, stronger winds, and active front precipitation',
        },
      ],
      stretchItems: [
        {
          id: 'dat-wx-stretch',
          activity: 'stem_data_explorer',
          word: 'Stretch: Full Week Pressure Swing',
          prompt: 'Bonus challenge: Select All groups. What is the total barometric pressure range (max minus min) across all nine station readings (in hPa)?',
          hint: 'Find the highest reading (1026 hPa) and lowest reading (990 hPa), then subtract 1026 - 990.',
          workedExample: 'Model: Select All groups so every station reading is included, then compute Range = overall max - overall min.',
          questionKind: 'numeric',
          unit: 'hPa',
          answer: '36',
          tolerance: 0.1,
        },
      ],
    },
    {
      id: 'data_punnett_inheritance',
      activity: 'stem_data_explorer',
      gradeBand: 'Grades 7-10',
      subject: 'Life Science',
      standard: 'NGSS MS-LS3-2',
      pairedSteamLab: 'punnett',
      name: 'Punnett Inheritance & Trait Ratio Lab (CSV)',
      title: 'Punnett Inheritance Ratio Lab',
      summary: 'Compare predicted Punnett square ratios against observed dominant-trait percentages across Bb x Bb, Bb x bb, and BB x bb crosses (NGSS MS-LS3-2).',
      cerPrompt: 'Write a CER genetics claim explaining why single trials vary around Punnett square predictions while multi-trial averages match theoretical ratios.',
      suggestedGlossary: {
        Allele: { es: 'Alelo', ar: '\u0623\u0644\u064a\u0644' },
        Dominant: { es: 'Dominante', ar: '\u0633\u0627\u0626\u062f' },
        Recessive: { es: 'Recesivo', ar: '\u0645\u062a\u0646\u062d\u064a' },
        Genotype: { es: 'Genotipo', ar: '\u0627\u0644\u062a\u0631\u0643\u064a\u0628 \u0627\u0644\u062c\u064a\u0646\u064a' },
        Phenotype: { es: 'Fenotipo', ar: '\u0627\u0644\u0635\u0641\u0629 \u0627\u0644\u0638\u0627\u0647\u0631\u064a\u0629' },
        Ratio: { es: 'Proporci\u00f3n', ar: '\u0646\u0633\u0628\u0629' },
      },
      datasetCsv: [
        'Cross_Type, Lab_Trial, Dominant_Pct',
        'Bb x Bb (Expected 75%), Trial 1, 72',
        'Bb x Bb (Expected 75%), Trial 2, 76',
        'Bb x Bb (Expected 75%), Trial 3, 74',
        'Bb x Bb (Expected 75%), Trial 4, 78',
        'Bb x bb (Expected 50%), Trial 1, 48',
        'Bb x bb (Expected 50%), Trial 2, 52',
        'Bb x bb (Expected 50%), Trial 3, 46',
        'Bb x bb (Expected 50%), Trial 4, 54',
        'BB x bb (Expected 100%), Trial 1, 100',
        'BB x bb (Expected 100%), Trial 2, 100',
        'BB x bb (Expected 100%), Trial 3, 100',
        'BB x bb (Expected 100%), Trial 4, 100',
      ].join('\n'),
      unit: '%',
      items: [
        {
          id: 'dat-pun1',
          word: 'Heterozygous Cross Mean Ratio',
          prompt: 'Filter to Bb x Bb (Expected 75%). What is the mean observed percentage of offspring with the dominant phenotype?',
          hint: 'Select Bb x Bb (Expected 75%). Add 72 + 76 + 74 + 78, then divide by 4.',
          workedExample: 'Model: Mean = (sum of trial percentages) / (number of trials). Example: trials 44, 50, 52, 54 sum to 200; 200 / 4 = 50%.',
          questionKind: 'numeric',
          unit: '%',
          answer: '75',
          tolerance: 0.1,
        },
        {
          id: 'dat-pun2',
          word: 'Test-Cross Sampling Range',
          prompt: 'Filter to Bb x bb (Expected 50%). What is the range (max minus min) of observed dominant percentages across the four trials?',
          hint: 'Subtract the lowest Bb x bb trial (46) from the highest trial (54).',
          workedExample: 'Model: Range = maximum trial value - minimum trial value. Example: trials 71, 74, 77, 78 have range 78 - 71 = 7%.',
          questionKind: 'numeric',
          unit: '%',
          answer: '8',
          tolerance: 0.1,
        },
        {
          id: 'dat-pun3',
          word: 'Inheritance Probability CER Claim',
          prompt: 'Compare all three crosses. Why did every BB x bb trial reach 100% dominant phenotype while Bb x Bb varied between 72% and 78%?',
          hint: 'Check which alleles each parent can pass on in BB x bb versus Bb x Bb.',
          workedExample: 'Model: A BB parent can only pass a dominant B allele (100% Bb offspring), whereas two Bb parents produce 3 dominant outcomes out of 4 by chance, so finite trials fluctuate around 75%.',
          questionKind: 'mc',
          choices: [
            'Every BB x bb offspring inherits a dominant B allele, while Bb x Bb is probabilistic and averages near 75 percent across trials',
            'Recessive alleles vanish permanently after one generation of Bb x Bb crosses',
            'Punnett squares only predict outcomes when two homozygous dominant parents cross',
          ],
          answer: 'Every BB x bb offspring inherits a dominant B allele, while Bb x Bb is probabilistic and averages near 75 percent across trials',
        },
      ],
      stretchItems: [
        {
          id: 'dat-pun-stretch',
          activity: 'stem_data_explorer',
          word: 'Stretch: Cross Ratio Difference',
          prompt: 'Bonus challenge: How many percentage points higher is the Bb x Bb (Expected 75%) mean than the Bb x bb (Expected 50%) mean?',
          hint: 'Subtract the Bb x bb mean (50%) from the Bb x Bb mean (75%).',
          workedExample: 'Model: Compute each cross group mean separately, then subtract (larger mean - smaller mean) to compare expected dominant phenotype rates.',
          questionKind: 'numeric',
          unit: '%',
          answer: '25',
          tolerance: 0.1,
        },
      ],
    },
    {
      id: 'circuit_solar_microgrid',
      activity: 'stem_circuit',
      gradeBand: 'Grades 5-9',
      subject: 'Earth & Energy',
      standard: 'NGSS MS-PS3-5',
      pairedSteamLab: 'renewables',
      name: 'Solar Panel & Microgrid Circuit Lab (12V)',
      title: 'Solar Microgrid Circuit Lab',
      summary: 'Test a 12V parallel solar-battery microgrid powering school and clinic loads independently, measure current, and evaluate reliability (NGSS MS-PS3-5).',
      cerPrompt: 'Write a CER engineering claim explaining why parallel microgrid wiring keeps essential loads running when another branch disconnects.',
      suggestedGlossary: {
        Solar: { es: 'Solar', ar: '\u0634\u0645\u0633\u064a' },
        Microgrid: { es: 'Microrred', ar: '\u0634\u0628\u0643\u0629 \u0645\u0635\u063a\u0631\u0629' },
        Parallel: { es: 'Paralelo', ar: '\u062a\u0648\u0627\u0632\u064a' },
        Voltage: { es: 'Voltaje', ar: '\u0627\u0644\u062c\u0647\u062f' },
        Current: { es: 'Corriente', ar: '\u062a\u064a\u0627\u0631' },
        Load: { es: 'Carga', ar: '\u062d\u0645\u0644 \u0643\u0647\u0631\u0628\u0627\u0626\u064a' },
      },
      items: [
        {
          id: 'cir-sol1',
          word: 'Clinic Load Branch Current',
          prompt: 'Close the Solar Main Switch and Clinic Switch while leaving the School Switch open. What is the current (in amps) through the 12-ohm Clinic Load on the 12V solar bus?',
          hint: 'Use Ohm law on Branch 2 alone: Current = 12V / 12 ohms.',
          workedExample: 'Model: When only one parallel branch is closed, total current equals that branch current: I = V / R_branch. Example: 12V across a 6-ohm load draws 12 / 6 = 2 A.',
          topology: 'parallel',
          voltage: 12,
          switches: [
            { id: 'swm', label: 'Solar Main Switch', closed: false, branch: -1 },
            { id: 'sw1', label: 'School Switch', closed: false, branch: 0 },
            { id: 'sw2', label: 'Clinic Switch', closed: false, branch: 1 },
          ],
          bulbs: [
            { id: 'b1', label: 'School Load', resistance: 4, branch: 0 },
            { id: 'b2', label: 'Clinic Load', resistance: 12, branch: 1 },
          ],
          questionKind: 'numeric',
          unit: 'A',
          answer: '1',
          tolerance: 0.05,
        },
        {
          id: 'cir-sol2',
          word: 'Full Microgrid Total Current',
          prompt: 'Close all three switches (Solar Main, School 4-ohm Load, and Clinic 12-ohm Load). What is the total current (in amps) supplied by the 12V solar array?',
          hint: 'School draws 12V / 4 ohms = 3 A and Clinic draws 12V / 12 ohms = 1 A. Add both branch currents.',
          workedExample: 'Model: In a parallel microgrid, each closed branch draws I = V / R_branch, and total supply current is the sum I1 + I2. Example: 2 A + 3 A = 5 A.',
          topology: 'parallel',
          voltage: 12,
          switches: [
            { id: 'swm', label: 'Solar Main Switch', closed: false, branch: -1 },
            { id: 'sw1', label: 'School Switch', closed: false, branch: 0 },
            { id: 'sw2', label: 'Clinic Switch', closed: false, branch: 1 },
          ],
          bulbs: [
            { id: 'b1', label: 'School Load', resistance: 4, branch: 0 },
            { id: 'b2', label: 'Clinic Load', resistance: 12, branch: 1 },
          ],
          questionKind: 'numeric',
          unit: 'A',
          answer: '4',
          tolerance: 0.05,
        },
        {
          id: 'cir-sol3',
          word: 'Microgrid Reliability CER Claim',
          prompt: 'If a storm opens the School Switch while the Solar Main and Clinic Switch remain closed, what happens to the Clinic Load?',
          hint: 'Test opening the School Switch on the board while keeping Solar Main and Clinic Switch closed.',
          workedExample: 'Model: Parallel loads connect independently to the solar bus, so disconnecting one branch removes its current draw without breaking the other loop.',
          topology: 'parallel',
          voltage: 12,
          switches: [
            { id: 'swm', label: 'Solar Main Switch', closed: false, branch: -1 },
            { id: 'sw1', label: 'School Switch', closed: false, branch: 0 },
            { id: 'sw2', label: 'Clinic Switch', closed: false, branch: 1 },
          ],
          bulbs: [
            { id: 'b1', label: 'School Load', resistance: 4, branch: 0 },
            { id: 'b2', label: 'Clinic Load', resistance: 12, branch: 1 },
          ],
          questionKind: 'mc',
          choices: [
            'The Clinic Load stays powered at full 12V because parallel branches form independent loops',
            'The Clinic Load shuts off immediately because all current stops',
            'The Clinic Load voltage doubles to 24V automatically',
          ],
          answer: 'The Clinic Load stays powered at full 12V because parallel branches form independent loops',
        },
      ],
      stretchItems: [
        {
          id: 'cir-sol-stretch',
          activity: 'stem_circuit',
          word: 'Stretch: Microgrid Equivalent Resistance',
          prompt: 'Bonus challenge: With both the 4-ohm School Load and 12-ohm Clinic Load closed on the 12V solar bus (4 A total), what is the equivalent resistance (in ohms)?',
          hint: 'Divide bus voltage (12V) by total current (4 A), or compute 1 / (1/4 + 1/12).',
          workedExample: 'Model: Use R_eq = V / I_total for parallel loads. Example: a 12V array supplying 6 A total sees R_eq = 12 / 6 = 2 ohms.',
          topology: 'parallel',
          voltage: 12,
          switches: [
            { id: 'swm', label: 'Solar Main Switch', closed: false, branch: -1 },
            { id: 'sw1', label: 'School Switch', closed: false, branch: 0 },
            { id: 'sw2', label: 'Clinic Switch', closed: false, branch: 1 },
          ],
          bulbs: [
            { id: 'b1', label: 'School Load', resistance: 4, branch: 0 },
            { id: 'b2', label: 'Clinic Load', resistance: 12, branch: 1 },
          ],
          questionKind: 'numeric',
          unit: 'ohms',
          answer: '3',
          tolerance: 0.05,
        },
      ],
    },
    {
      id: 'data_ai_fact_check_audit',
      activity: 'stem_data_explorer',
      gradeBand: 'Grades 6-12',
      subject: 'AI & Data Literacy',
      standard: 'ISTE 1.3.b',
      pairedSteamLab: 'llm_literacy',
      name: 'AI Fact-Check & Source Evidence Audit (CSV)',
      title: 'AI Fact-Check and Evidence Audit',
      summary: 'Audit AI study summaries by comparing verified citation percentages across source-grounded, ungrounded, and high-temperature prompts (ISTE 1.3.b).',
      cerPrompt: 'Write a CER media-literacy claim explaining why fluent AI wording never replaces primary-source citation verification.',
      suggestedGlossary: {
        Claim: { es: 'Afirmaci\u00f3n', ar: '\u0627\u062f\u0639\u0627\u0621' },
        Citation: { es: 'Cita', ar: '\u0627\u0633\u062a\u0634\u0647\u0627\u062f' },
        Source: { es: 'Fuente', ar: '\u0645\u0635\u062f\u0631' },
        Evidence: { es: 'Evidencia', ar: '\u062f\u0644\u064a\u0644' },
        Hallucination: { es: 'Alucinaci\u00f3n', ar: '\u0647\u0644\u0648\u0633\u0629' },
        Verify: { es: 'Verificar', ar: '\u062a\u062d\u0642\u0642' },
      },
      datasetCsv: [
        'Prompt_Condition, Audit_Set, Verified_Pct',
        'Source-Grounded Prompt, Audit 1, 90',
        'Source-Grounded Prompt, Audit 2, 94',
        'Source-Grounded Prompt, Audit 3, 92',
        'Source-Grounded Prompt, Audit 4, 96',
        'Ungrounded Memory Prompt, Audit 1, 56',
        'Ungrounded Memory Prompt, Audit 2, 62',
        'Ungrounded Memory Prompt, Audit 3, 60',
        'Ungrounded Memory Prompt, Audit 4, 62',
        'High-Temp Creative Prompt, Audit 1, 24',
        'High-Temp Creative Prompt, Audit 2, 30',
        'High-Temp Creative Prompt, Audit 3, 28',
        'High-Temp Creative Prompt, Audit 4, 38',
      ].join('\n'),
      unit: '%',
      items: [
        {
          id: 'dat-ai1',
          word: 'Source-Grounded Mean Accuracy',
          prompt: 'Filter to Source-Grounded Prompt. What is the mean percentage of claims verified against primary sources?',
          hint: 'Select Source-Grounded Prompt. Add 90 + 94 + 92 + 96, then divide by 4.',
          workedExample: 'Model: Mean = (sum of audit percentages) / (number of audits). Example: audits 80, 84, 88, 84 sum to 336; 336 / 4 = 84%.',
          questionKind: 'numeric',
          unit: '%',
          answer: '93',
          tolerance: 0.1,
        },
        {
          id: 'dat-ai2',
          word: 'High-Temp Audit Range',
          prompt: 'Filter to High-Temp Creative Prompt. What is the range (max minus min) of verified citation accuracy across the four audits?',
          hint: 'Subtract the lowest High-Temp audit (24%) from the highest (38%).',
          workedExample: 'Model: Range = maximum - minimum in the filtered condition. Example: audits 40, 46, 52, 44 have range 52 - 40 = 12%.',
          questionKind: 'numeric',
          unit: '%',
          answer: '14',
          tolerance: 0.1,
        },
        {
          id: 'dat-ai3',
          word: 'AI Source Audit CER Claim',
          prompt: 'Compare all three prompt conditions. Which evidence-based media-literacy claim is best supported by the audit data?',
          hint: 'Compare means across Source-Grounded (93%), Ungrounded Memory (60%), and High-Temp Creative (30%), and notice none reached 100%.',
          workedExample: 'Model: Compare every group mean and check whether even the best condition still contained unverified claims requiring human review.',
          questionKind: 'mc',
          choices: [
            'Providing primary sources raised verified accuracy to 93 percent, yet every AI output still needs human citation checking',
            'High-temperature prompts always verify more citations than source-grounded prompts',
            'Ungrounded AI summaries reach 100 percent accuracy whenever the tone sounds confident',
          ],
          answer: 'Providing primary sources raised verified accuracy to 93 percent, yet every AI output still needs human citation checking',
        },
      ],
      stretchItems: [
        {
          id: 'dat-ai-stretch',
          activity: 'stem_data_explorer',
          word: 'Stretch: Grounding Accuracy Lift',
          prompt: 'Bonus challenge: How many percentage points higher is the Source-Grounded Prompt mean verified accuracy than the High-Temp Creative Prompt mean?',
          hint: 'Find the Source-Grounded mean (93%) and High-Temp mean (30%), then subtract 93 - 30.',
          workedExample: 'Model: Compute the mean for each prompt condition separately, then subtract (grounded mean - ungrounded/high-temp mean).',
          questionKind: 'numeric',
          unit: '%',
          answer: '63',
          tolerance: 0.1,
        },
      ],
    },
  ];

  // ---------------------------------------------------------------------------
  // Labels
  // ---------------------------------------------------------------------------
  var CIRCUIT_LABELS = {
    stem_circuit_title: 'Circuit Lab',
    stem_circuit_directions: 'Toggle the switches to inspect circuit current and bulb glow, then answer each question.',
    cir_check: 'Check answer',
    cir_submit: 'Submit answer',
    cir_hint_show: 'Show hint',
    cir_hint_hide: 'Hide hint',
    cir_ex_show: 'See worked example',
    cir_ex_hide: 'Hide worked example',
    cir_empty: 'Enter or select an answer first.',
    cir_right: 'Correct observation.',
    cir_retry: 'Check the switches and your calculation, then try again.',
    cir_missed: 'Expected answer: {answer}.',
  };

  var DATA_LABELS = {
    stem_data_explorer_title: 'Data & Graph Explorer',
    stem_data_explorer_directions: 'Filter the dataset by group, compare Bar and Dot/Range charts, read the summary stats, and answer each question.',
    dat_all: 'All groups',
    dat_bar: 'Bar chart',
    dat_dot: 'Dot / Range plot',
    dat_check: 'Check answer',
    dat_submit: 'Submit answer',
    dat_hint_show: 'Show hint',
    dat_hint_hide: 'Hide hint',
    dat_ex_show: 'See worked example',
    dat_ex_hide: 'Hide worked example',
    dat_empty: 'Enter or select an answer first.',
    dat_right: 'Correct interpretation of the data.',
    dat_retry: 'Check the filtered stats and try again.',
    dat_missed: 'Expected answer: {answer}.',
  };

  var GEOMETRY_LABELS = {
    stem_geometry_grid_title: 'Geometry Lab',
    stem_geometry_grid_directions: 'Use the interactive tile grid, dimension controls, or angle ray to build or classify each shape.',
    geo_check: 'Check work',
    geo_submit: 'Submit work',
    geo_clear: 'Clear grid',
    geo_hint_show: 'Show hint',
    geo_hint_hide: 'Hide hint',
    geo_ex_show: 'See worked example',
    geo_ex_hide: 'Hide worked example',
    geo_empty_grid: 'Shade at least 1 tile before checking.',
    geo_empty_angle: 'Choose acute, right, obtuse, or straight first.',
    geo_right: 'That matches the geometric target.',
    geo_retry: 'Adjust your model and try again.',
    geo_missed: 'Target: {answer}.',
  };

  var FORCES_LABELS = {
    stem_forces_lever_title: 'Forces & Simple Machines Lab',
    stem_forces_lever_directions: 'Adjust lever weights and notches to balance torque (force x distance), or adjust ramp length and height to explore mechanical advantage.',
    frc_check: 'Check work',
    frc_submit: 'Submit work',
    frc_hint_show: 'Show hint',
    frc_hint_hide: 'Hide hint',
    frc_ex_show: 'See worked example',
    frc_ex_hide: 'Hide worked example',
    frc_empty: 'Enter or select an answer first.',
    frc_right: 'Balanced forces and calculation confirmed.',
    frc_retry: 'Check force times distance or ramp length divided by height, then try again.',
    frc_missed: 'Expected result: {answer}.',
  };

  // ---------------------------------------------------------------------------
  // Self-Contained Adapter 1: stem_circuit (ZERO outer closures!)
  // ---------------------------------------------------------------------------
  function renderStemCircuit(item, ctx) {
    var L = ctx.L || {};
    var el = ctx.el;
    var fmt = ctx.fmt;
    var root = ctx.root;
    var isCheck = !!ctx.check;
    var topology = item.topology === 'parallel' ? 'parallel' : 'series';
    var voltage = Math.max(1, Math.min(24, Number(item.voltage) || 6));
    var switches = Array.isArray(item.switches) ? item.switches : [];
    var bulbs = Array.isArray(item.bulbs) ? item.bulbs : [];
    var swState = Object.create(null);
    switches.forEach(function (sw) { swState[sw.id] = !!sw.closed; });
    var locked = false;
    var hintVisible = false;
    var interacted = false;
    var qKind = item.questionKind === 'mc' ? 'mc' : 'numeric';

    var computeState = function () {
      var bulbOut = [];
      var totalI = 0;
      var totalR = null;
      var closed = false;
      if (topology === 'series') {
        closed = switches.length === 0 || switches.every(function (sw) { return !!swState[sw.id]; });
        var sumR = bulbs.reduce(function (a, b) { return a + Math.max(1, Number(b.resistance) || 3); }, 0);
        totalR = closed && sumR > 0 ? sumR : null;
        totalI = closed && sumR > 0 ? voltage / sumR : 0;
        bulbs.forEach(function (b) {
          var r = Math.max(1, Number(b.resistance) || 3);
          var p = totalI * totalI * r;
          var lvl = !closed || totalI <= 0 ? 'off' : p >= 6 ? 'bright' : p >= 1.5 ? 'lit' : 'dim';
          bulbOut.push({ id: b.id, label: b.label, r: r, i: totalI, lvl: lvl, lit: lvl !== 'off' });
        });
      } else {
        var mainOn = switches.filter(function (sw) { return Number(sw.branch) < 0; }).every(function (sw) { return !!swState[sw.id]; });
        var invR = 0;
        bulbs.forEach(function (b, bi) {
          var br = b.branch != null ? Number(b.branch) : bi;
          var on = mainOn && switches.filter(function (sw) { return Number(sw.branch) === br; }).every(function (sw) { return !!swState[sw.id]; });
          var r = Math.max(1, Number(b.resistance) || 6);
          var cur = on ? voltage / r : 0;
          var p = on ? voltage * cur : 0;
          if (on) { totalI += cur; invR += 1 / r; }
          var lvl = !on ? 'off' : p >= 12 ? 'bright' : p >= 3 ? 'lit' : 'dim';
          bulbOut.push({ id: b.id, label: b.label, r: r, i: cur, lvl: lvl, lit: on });
        });
        closed = bulbOut.some(function (b) { return b.lit; });
        totalR = invR > 0 ? 1 / invR : null;
      }
      return {
        closed: closed,
        totalI: Math.round(totalI * 100) / 100,
        totalR: totalR != null ? Math.round(totalR * 100) / 100 : null,
        litCount: bulbOut.filter(function (b) { return b.lit; }).length,
        bulbs: bulbOut,
      };
    };

    var board = el('section', { class: 'cir-board', 'aria-label': 'Interactive circuit workbench', 'data-cir-board': '' });
    var readout = el('p', { class: 'stem-readout', role: 'status', 'aria-live': 'polite', 'data-cir-readout': '' });
    var localNote = el('p', { class: 'status warn', hidden: true, 'data-cir-local-note': '' });
    // 2026-11-29: said once. The feedback line (ctx.feedback) is a status region and speaks the message itself, so
    // ctx.announce is kept for the note of a check, which is not one (before, both spoke the same sentence). The same
    // holds for showMsg in the other three labs. The readouts stay live: they say the lab's state, which nothing else says.
    var showMsg = function (msg) {
      if (typeof ctx.feedback === 'function') ctx.feedback(msg);
      else { localNote.hidden = !msg; localNote.textContent = msg; if (msg) ctx.announce(msg); }
    };

    var paintBoard = function (focusSwId) {
      var st = computeState();
      board.textContent = '';
      board.className = 'cir-board ' + (st.closed ? 'is-closed' : 'is-open');

      var topRow = el('div', { class: 'cir-rail' }, [
        el('span', { class: 'cir-battery', text: 'Battery: ' + voltage + ' V (' + (topology === 'parallel' ? 'Parallel' : 'Series') + ')' }),
        el('span', { class: 'cir-loop-badge ' + (st.closed ? 'is-on' : 'is-off'), text: st.closed ? 'Circuit Closed' : 'Circuit Open' }),
      ]);
      board.appendChild(topRow);

      var wireDiagram = el('div', {
        class: 'cir-wires is-' + topology + (st.closed ? ' is-closed' : ' is-open'),
        'data-cir-wires': topology,
        'aria-hidden': 'true',
      });
      if (topology === 'parallel') {
        var busLeft = el('span', { class: 'cir-bus cir-bus-left' });
        var busRight = el('span', { class: 'cir-bus cir-bus-right' });
        var branchList = el('div', { class: 'cir-branches' }, st.bulbs.map(function (b, bi) {
          return el('div', {
            class: 'cir-branch-trace ' + (b.lit ? 'is-branch-on' : 'is-branch-off'),
            'data-cir-branch-trace': String(bi),
          }, [
            el('span', { class: 'cir-branch-line' }),
            el('span', { class: 'cir-branch-tag', text: 'Branch ' + (bi + 1) + ': ' + (b.lit ? 'Flowing' : 'Open') }),
            el('span', { class: 'cir-branch-line' }),
          ]);
        }));
        wireDiagram.appendChild(busLeft);
        wireDiagram.appendChild(branchList);
        wireDiagram.appendChild(busRight);
      } else {
        wireDiagram.appendChild(el('div', { class: 'cir-series-loop ' + (st.closed ? 'is-flow' : 'is-open') }, [
          el('span', { class: 'cir-loop-label', text: st.closed ? 'Single Series Loop: Current Flowing' : 'Single Series Loop: Path Open' }),
        ]));
      }
      board.appendChild(wireDiagram);

      var swRow = el('div', { class: 'cir-switches', role: 'group', 'aria-label': 'Circuit switches' }, switches.map(function (sw) {
        var on = !!swState[sw.id];
        return el('button', {
          type: 'button',
          class: 'cir-sw ' + (on ? 'is-closed' : 'is-open'),
          'data-cir-sw': sw.id,
          'aria-pressed': on ? 'true' : 'false',
          disabled: locked,
          on: {
            click: function () {
              if (locked) return;
              swState[sw.id] = !swState[sw.id];
              if (!interacted && ctx.support) { interacted = true; ctx.support('lab_circuit_toggle'); }
              paintBoard(sw.id);
            },
          },
          text: sw.label + ': ' + (on ? 'Closed (ON)' : 'Open (OFF)'),
        });
      }));
      board.appendChild(swRow);

      var hideComputed = (qKind === 'numeric' || isCheck) && (!locked || isCheck);
      var bulbsRow = el('div', { class: 'cir-bulbs' }, st.bulbs.map(function (b) {
        var lblTxt = b.lvl === 'off' ? 'OFF' : (hideComputed ? b.lvl.toUpperCase() : (b.lvl.toUpperCase() + ' (' + b.i.toFixed(2) + ' A)'));
        return el('div', { class: 'cir-bulb is-' + b.lvl, 'data-cir-bulb': b.id, 'data-cir-lit': b.lit ? '1' : '0' }, [
          el('span', { class: 'cir-lamp', 'aria-hidden': 'true', text: b.lit ? '*' : 'o' }),
          el('strong', { text: b.label + ' (' + b.r + ' ohm)' }),
          el('span', { class: 'cir-bulb-state', text: lblTxt }),
        ]);
      }));
      board.appendChild(bulbsRow);

      if (hideComputed) {
        readout.textContent = 'Status: ' + (st.closed ? 'Closed' : 'Open')
          + ' | Lit bulbs: ' + st.litCount + ' of ' + st.bulbs.length;
      } else {
        var rText = st.totalR != null ? (st.totalR + ' ohms') : 'Open';
        readout.textContent = 'Status: ' + (st.closed ? 'Closed' : 'Open')
          + ' | Lit bulbs: ' + st.litCount + ' of ' + st.bulbs.length
          + ' | Total R: ' + rText
          + ' | Total I: ' + st.totalI.toFixed(2) + ' A';
      }

      if (focusSwId) {
        var fBtn = board.querySelector('[data-cir-sw="' + focusSwId + '"]');
        if (fBtn && !fBtn.disabled && typeof fBtn.focus === 'function') fBtn.focus();
      }
    };

    var promptEl = el('p', { class: 'stem-prompt', text: item.prompt || '' });
    var hintBox = item.hint && !isCheck ? el('p', { class: 'stem-hint', hidden: true, 'data-cir-hint': '', text: item.hint }) : null;
    var hintBtn = hintBox ? el('button', {
      type: 'button',
      class: 'stem-btn-sm',
      'data-cir-hint-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          hintVisible = !hintVisible;
          hintBox.hidden = !hintVisible;
          hintBtn.setAttribute('aria-expanded', hintVisible ? 'true' : 'false');
          hintBtn.textContent = hintVisible ? (L.cir_hint_hide || 'Hide hint') : (L.cir_hint_show || 'Show hint');
          if (hintVisible && !locked && ctx.support) ctx.support('hint_shown');
        },
      },
      text: L.cir_hint_show || 'Show hint',
    }) : null;
    var exVisible = false;
    var exBox = item.workedExample && !isCheck ? el('p', { class: 'stem-example', hidden: true, 'data-cir-example': '', text: item.workedExample }) : null;
    var exBtn = exBox ? el('button', {
      type: 'button',
      class: 'stem-btn-sm',
      'data-cir-example-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          exVisible = !exVisible;
          exBox.hidden = !exVisible;
          exBox.setAttribute('role', 'status');
          exBtn.setAttribute('aria-expanded', exVisible ? 'true' : 'false');
          exBtn.textContent = exVisible ? (L.cir_ex_hide || 'Hide worked example') : (L.cir_ex_show || 'See worked example');
          if (typeof ctx.announce === 'function') ctx.announce(exVisible ? ('Worked example shown. ' + exBox.textContent) : 'Worked example hidden.');
          if (exVisible && !exBox._exLogged && !locked) { exBox._exLogged = true; if (ctx.support) ctx.support('workedExample'); }
        },
      },
      text: L.cir_ex_show || 'See worked example',
    }) : null;

    var qWrap = el('div', { class: 'stem-question' });
    var numInput = null;
    var submitBtn = null;
    var mcButtons = [];

    var gradeNumeric = function (gotStr, wantStr) {
      var g = Number(String(gotStr || '').trim());
      var w = Number(String(wantStr || '').trim());
      if (!isFinite(g) || !isFinite(w)) return String(gotStr || '').trim().toLowerCase() === String(wantStr || '').trim().toLowerCase();
      var rawTol = item && item.tolerance;
      var tol = (rawTol !== null && rawTol !== '' && rawTol !== undefined && typeof rawTol !== 'boolean' && isFinite(Number(rawTol)) && Number(rawTol) >= 0) ? Number(rawTol) : 0.05;
      return Math.abs(g - w) <= tol;
    };

    if (qKind === 'mc') {
      var choices = Array.isArray(item.choices) ? item.choices : [];
      var triedMc = Object.create(null);
      var listEl = el('div', { class: 'stem-mc-list', role: 'group', 'aria-label': 'Answer choices' });
      choices.forEach(function (ch, ci) {
        var b = el('button', {
          type: 'button',
          class: 'stem-mc-btn',
          'data-cir-choice': String(ci),
          on: {
            click: function () {
              if (locked || (!isCheck && triedMc[ci])) return;
              showMsg('');
              if (isCheck) {
                var subVal = String(ch == null ? '' : ch).trim();
                if (subVal.length > 72) {
                  var lc = subVal.toLowerCase();
                  var f = function (s, seed) {
                    var h = seed >>> 0;
                    for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
                    return ('00000000' + h.toString(16)).slice(-8);
                  };
                  subVal = 'h:' + f(lc, 2166136261) + f('s2|' + lc, 3735928559);
                }
                var r = ctx.answer(subVal);
                if (r === 'recorded' || r === 'correct' || r === 'missed') {
                  locked = true;
                  mcButtons.forEach(function (x) { x.disabled = true; });
                  paintBoard();
                }
                return;
              }
              var ok = String(ch).trim().toLowerCase() === String(item.answer || '').trim().toLowerCase();
              if (!ok && typeof ctx.support === 'function') ctx.support('diag_circuit_loop');
              var out = ctx.answer(ch, ok, {
                correctText: L.cir_right || 'Correct observation.',
                retryText: L.cir_retry || 'Trace the closed loop from battery (+) through the component back to (\u2212); check open switches and the live circuit readout, then try again.',
                missedText: fmt(L.cir_missed || 'Expected answer: {answer}.', { answer: item.answer || '' }),
              });
              if (out === 'correct' || out === 'missed') {
                locked = true;
                mcButtons.forEach(function (x, xi) {
                  x.disabled = true;
                  if (String(choices[xi]).trim().toLowerCase() === String(item.answer || '').trim().toLowerCase()) x.className = 'stem-mc-btn is-right';
                });
                paintBoard();
              } else {
                triedMc[ci] = true;
                b.className = 'stem-mc-btn is-tried';
                b.setAttribute('aria-disabled', 'true');
              }
            },
          },
          text: (ci + 1) + '. ' + ch,
        });
        mcButtons.push(b);
        listEl.appendChild(b);
      });
      qWrap.appendChild(listEl);
      if (typeof ctx.keys === 'function') {
        ctx.keys(function (k) {
          var n = Number(k);
          if (n >= 1 && n <= mcButtons.length && !mcButtons[n - 1].disabled) { mcButtons[n - 1].click(); return true; }
          return false;
        });
      }
    } else {
      var inpId = 'cir-ans-' + String(item.id || 'q').replace(/[^a-z0-9_-]+/gi, '_');
      numInput = el('input', {
        id: inpId,
        type: 'text',
        inputmode: 'decimal',
        class: 'stem-num-input',
        autocomplete: 'off',
        'data-cir-input': '',
        on: {
          keydown: function (ev) { if (ev.key === 'Enter' && !ev.isComposing && ev.keyCode !== 229 && !ev.repeat && submitBtn && !submitBtn.disabled) { ev.preventDefault(); submitBtn.click(); } },
        },
      });
      submitBtn = el('button', {
        type: 'button',
        class: 'primary',
        'data-cir-submit': '',
        on: {
          click: function () {
            if (locked) return;
            var raw = String(numInput.value || '').trim();
            if (!raw) { showMsg(L.cir_empty || 'Enter an answer first.'); numInput.focus(); return; }
            showMsg('');
            if (isCheck) {
              var r = ctx.answer(raw);
              if (r === 'recorded' || r === 'correct' || r === 'missed') {
                locked = true; submitBtn.disabled = true; numInput.readOnly = true; paintBoard();
              }
              return;
            }
            var ok = gradeNumeric(raw, item.answer);
            if (!ok && typeof ctx.support === 'function') ctx.support('diag_circuit_loop');
            var out = ctx.answer(raw, ok, {
              correctText: L.cir_right || 'Correct observation.',
              retryText: L.cir_retry || 'Check the closed loop and use Ohm\u2019s Law (V = I \u00d7 R) on the live circuit readout, then try again.',
              missedText: fmt(L.cir_missed || 'Expected answer: {answer}.', { answer: item.answer + (item.unit ? ' ' + item.unit : '') }),
            });
            if (out === 'correct' || out === 'missed') {
              locked = true; submitBtn.disabled = true; numInput.readOnly = true; paintBoard();
            }
          },
        },
        text: isCheck ? (L.cir_submit || 'Submit answer') : (L.cir_check || 'Check answer'),
      });
      qWrap.appendChild(el('div', { class: 'row stem-num-row' }, [
        el('label', { for: inpId, class: 'stem-num-label', text: 'Your answer' + (item.unit ? ' (' + item.unit + ')' : '') }),
        numInput,
        submitBtn,
      ]));
    }

    root.appendChild(promptEl);
    var cirToolBtns = [];
    if (hintBtn) cirToolBtns.push(hintBtn);
    if (exBtn) cirToolBtns.push(exBtn);
    if (cirToolBtns.length) root.appendChild(el('div', { class: 'row stem-tools-row' }, cirToolBtns));
    if (hintBox) root.appendChild(hintBox);
    if (exBox) root.appendChild(exBox);
    root.appendChild(board);
    root.appendChild(readout);
    root.appendChild(qWrap);
    root.appendChild(localNote);
    paintBoard();

    return {
      reveal: function () {
        locked = true;
        if (submitBtn) submitBtn.disabled = true;
        if (numInput) numInput.readOnly = true;
        mcButtons.forEach(function (b) { b.disabled = true; });
        paintBoard();
      },
    };
  }

  function scoreStemCircuit(item, answer, response) {
    var want = String(answer == null ? '' : answer).trim();
    var got = String(response == null ? '' : response).trim();
    if (!want || !got) return { correct: false, digitsCorrect: null, digitsPossible: null };
    if (item && item.questionKind !== 'mc') {
      var g = Number(got), w = Number(want);
      if (isFinite(g) && isFinite(w)) {
        var rawTol = item.tolerance;
        var tol = (rawTol !== null && rawTol !== '' && rawTol !== undefined && typeof rawTol !== 'boolean' && isFinite(Number(rawTol)) && Number(rawTol) >= 0) ? Number(rawTol) : 0.05;
        return { correct: Math.abs(g - w) <= tol, digitsCorrect: null, digitsPossible: null };
      }
    }
    var wantLc = want.toLowerCase();
    var gotLc = got.toLowerCase();
    if (gotLc === wantLc) return { correct: true, digitsCorrect: null, digitsPossible: null };
    if (gotLc.indexOf('h:') === 0) {
      var f = function (s, seed) {
        var h = seed >>> 0;
        for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
        return ('00000000' + h.toString(16)).slice(-8);
      };
      return { correct: gotLc === ('h:' + f(wantLc, 2166136261) + f('s2|' + wantLc, 3735928559)), digitsCorrect: null, digitsPossible: null };
    }
    return { correct: false, digitsCorrect: null, digitsPossible: null };
  }

  // ---------------------------------------------------------------------------
  // Self-Contained Adapter 2: stem_data_explorer (ZERO outer closures!)
  // ---------------------------------------------------------------------------
  function renderStemDataExplorer(item, ctx) {
    var L = ctx.L || {};
    var el = ctx.el;
    var fmt = ctx.fmt;
    var root = ctx.root;
    var isCheck = !!ctx.check;
    var rows = Array.isArray(item.rows) ? item.rows : [];
    var groups = [];
    rows.forEach(function (r) { if (r && r.group && groups.indexOf(r.group) < 0) groups.push(r.group); });
    var activeGroup = 'ALL';
    var chartKind = 'bar';
    var locked = false;
    var hintVisible = false;
    // 2026-11-29: a typed answer here is usually one of the summary numbers (mean, median, range, highest), and the
    // strip showed it. In practice the numbers the question asks for (and any that give them away) now wait for the
    // first press of Check answer; a typed question that names none of them holds all but Count. A choice question
    // keeps the strip: there the numbers are the evidence to read. A check shows Count alone, as before, and not even
    // that when the question asks for a count.
    var askText = (String(item.prompt || '') + ' ' + String(item.word || '')).toLowerCase().replace(/dot\s*\/\s*range/g, ' ');
    var heldStats = Object.create(null);
    if (item.questionKind !== 'mc') {
      if (/\b(?:mean|average)\b/.test(askText)) heldStats.mean = true;
      if (/\bmedian\b|\bmiddle (?:value|number)\b/.test(askText)) heldStats.median = true;
      if (/\b(?:max|maximum|highest|largest|greatest|biggest|tallest|fastest|longest|most)\b/.test(askText)) heldStats.max = heldStats.range = true;
      if (/\b(?:min|minimum|lowest|smallest|least|shortest|slowest|fewest)\b/.test(askText)) heldStats.min = heldStats.range = true;
      if (/\brange\b|\bspread\b/.test(askText)) heldStats.range = heldStats.min = heldStats.max = true;
      if (/\bhow many\b|\bcount\b|\bnumber of\b/.test(askText)) heldStats.count = true;
      if (!Object.keys(heldStats).length) heldStats.min = heldStats.max = heldStats.range = heldStats.median = heldStats.mean = true;
    }
    var statsOpen = !isCheck && typeof ctx.attempts === 'function' && ctx.attempts() > 0;
    var statHeld = function (key) { return !isCheck && !statsOpen && heldStats[key] === true; };

    var filterBar = el('div', { class: 'row stem-bar', role: 'group', 'aria-label': 'Filter data by ' + (item.groupCol || 'group') }, [
      el('span', { class: 'stem-bar-lbl', 'aria-hidden': 'true', text: 'Filter:' }),
    ]);
    var chartBar = el('div', { class: 'row stem-bar', role: 'group', 'aria-label': 'Chart view' }, [
      el('span', { class: 'stem-bar-lbl', 'aria-hidden': 'true', text: 'View:' }),
    ]);
    var chartStage = el('section', { class: 'dat-stage', 'aria-label': item.datasetTitle || 'Dataset chart', 'data-dat-stage': '' });
    var statsBox = el('dl', { class: 'dat-stats', 'data-dat-stats': '' });
    var statsRegion = el('div', { class: 'dat-stats-region', role: 'status', 'aria-live': 'polite' }, [statsBox]);
    var localNote = el('p', { class: 'status warn', hidden: true, 'data-dat-local-note': '' });
    var showMsg = function (msg) {
      if (typeof ctx.feedback === 'function') ctx.feedback(msg);
      else { localNote.hidden = !msg; localNote.textContent = msg; if (msg) ctx.announce(msg); }
    };

    var statsOf = function (list) {
      var vals = list.map(function (r) { return Number(r.value); }).filter(isFinite).sort(function (a, b) { return a - b; });
      var n = vals.length;
      if (!n) return { count: 0, min: 0, max: 0, range: 0, median: 0, mean: 0 };
      var min = vals[0], max = vals[n - 1];
      var mid = Math.floor(n / 2);
      var med = n % 2 ? vals[mid] : Math.round(((vals[mid - 1] + vals[mid]) / 2) * 100) / 100;
      var sum = vals.reduce(function (a, v) { return a + v; }, 0);
      return { count: n, min: min, max: max, range: Math.round((max - min) * 100) / 100, median: med, mean: Math.round((sum / n) * 100) / 100 };
    };

    var paintExplorer = function () {
      var shown = rows.filter(function (r) { return activeGroup === 'ALL' || r.group === activeGroup; });
      var st = statsOf(shown);
      var allSt = statsOf(rows);
      var axisMin = Math.min(0, allSt.min);
      var axisMax = Math.max(1, allSt.max);
      var span = Math.max(1, axisMax - axisMin);
      var unitTxt = item.unit ? ' ' + item.unit : '';

      var fBtns = filterBar.querySelectorAll('button');
      for (var i = 0; i < fBtns.length; i++) {
        fBtns[i].setAttribute('aria-pressed', fBtns[i].getAttribute('data-dat-filter') === activeGroup ? 'true' : 'false');
        fBtns[i].disabled = !!locked;
      }
      var cBtns = chartBar.querySelectorAll('button');
      for (var j = 0; j < cBtns.length; j++) {
        cBtns[j].setAttribute('aria-pressed', cBtns[j].getAttribute('data-dat-chart') === chartKind ? 'true' : 'false');
        cBtns[j].disabled = !!locked;
      }

      chartStage.textContent = '';
      chartStage.appendChild(el('h3', { class: 'stem-h3', text: (item.datasetTitle || 'Dataset') + ' — ' + (activeGroup === 'ALL' ? (L.dat_all || 'All groups') : activeGroup) }));

      if (chartKind === 'bar') {
        var bars = el('div', { class: 'dat-bars', 'data-dat-bars': '' });
        shown.forEach(function (r) {
          var pct = Math.max(4, Math.min(100, Math.round(((Number(r.value) - axisMin) / span) * 100)));
          var fill = el('span', { class: 'dat-bar-fill' });
          fill.style.width = pct + '%';
          bars.appendChild(el('div', { class: 'dat-bar-row' }, [
            el('span', { class: 'dat-bar-lbl', text: (activeGroup === 'ALL' ? r.group + ' ' : '') + (r.label || '') }),
            el('span', { class: 'dat-bar-track', 'aria-hidden': 'true' }, [fill]),
            el('span', { class: 'dat-bar-val', text: String(r.value) + unitTxt }),
          ]));
        });
        chartStage.appendChild(bars);
      } else {
        var dotWrap = el('div', { class: 'dat-dot-plot', 'data-dat-dots': '' });
        var track = el('div', { class: 'dat-dot-track' });
        var toTrackPct = function (v) { return Math.round((4 + ((v - axisMin) / span) * 92) * 100) / 100; };
        var minPct = toTrackPct(st.min);
        var maxPct = toTrackPct(st.max);
        var medPct = toTrackPct(st.median);
        if (!isCheck) {
          var rangeBand = el('span', { class: 'dat-range-band', 'aria-hidden': 'true' });
          rangeBand.style.left = minPct + '%';
          rangeBand.style.width = Math.max(2, maxPct - minPct) + '%';
          track.appendChild(rangeBand);
          if (!statHeld('median')) {
            var medMark = el('span', { class: 'dat-med-mark', 'aria-hidden': 'true' });
            medMark.style.left = medPct + '%';
            track.appendChild(medMark);
          }
        }
        var stackCounts = Object.create(null);
        var maxStack = 1;
        var freqOrder = [];
        shown.forEach(function (r) {
          var valNum = Number(r.value);
          var vKey = String(valNum);
          if (!stackCounts[vKey]) {
            stackCounts[vKey] = 0;
            freqOrder.push({ val: valNum, key: vKey });
          }
          var level = stackCounts[vKey];
          stackCounts[vKey] = level + 1;
          if (stackCounts[vKey] > maxStack) maxStack = stackCounts[vKey];
          var pos = toTrackPct(valNum);
          var dot = el('span', {
            class: 'dat-dot',
            'data-dot-val': vKey,
            'data-dot-stack': String(level),
            title: (r.group + ' ' + (r.label || '') + ': ' + r.value + unitTxt).trim(),
            'aria-hidden': 'true',
          });
          dot.style.left = pos + '%';
          dot.style.bottom = (10 + level * 15) + 'px';
          track.appendChild(dot);
        });
        track.style.height = Math.max(66, 24 + maxStack * 15) + 'px';
        freqOrder.sort(function (a, b) { return a.val - b.val; });
        var freqText = freqOrder.length
          ? ('Dot plot frequency summary for ' + (activeGroup === 'ALL' ? (L.dat_all || 'All groups') : activeGroup) + ': '
            + freqOrder.map(function (f) { return f.val + unitTxt + ' (' + stackCounts[f.key] + ')'; }).join(', ') + '.')
          : 'Dot plot has no data points for this filter.';
        dotWrap.appendChild(track);
        var axisChildren = [el('span', { text: 'Scale: ' + axisMin + unitTxt })];
        if (!isCheck && !statHeld('median')) axisChildren.push(el('span', { text: 'Median: ' + st.median + unitTxt }));
        axisChildren.push(el('span', { text: axisMax + unitTxt }));
        dotWrap.appendChild(el('div', { class: 'dat-axis' }, axisChildren));
        dotWrap.appendChild(el('p', { class: 'sr', 'data-dat-dot-summary': '', text: freqText }));
        chartStage.appendChild(dotWrap);
      }

      statsBox.textContent = '';
      var statPairs = isCheck
        ? (heldStats.count === true ? [] : [['Count', String(st.count)]])
        : [
          ['Count', String(st.count)],
          ['Min', String(st.min) + unitTxt],
          ['Max', String(st.max) + unitTxt],
          ['Range', String(st.range) + unitTxt],
          ['Median', String(st.median) + unitTxt],
          ['Mean', String(st.mean) + unitTxt],
        ];
      statPairs.forEach(function (pair) {
        var held = statHeld(pair[0].toLowerCase());
        var valueEl = el('dd', { 'data-dat-stat': pair[0].toLowerCase(), text: held ? (L.dat_stat_after_check || 'After you check') : pair[1] });
        if (held) valueEl.setAttribute('data-dat-stat-held', '');
        statsBox.appendChild(el('div', { class: 'dat-stat-cell' }, [
          el('dt', { text: pair[0] }),
          valueEl,
        ]));
      });
    };

    ['ALL'].concat(groups).forEach(function (g) {
      filterBar.appendChild(el('button', {
        type: 'button',
        class: 'stem-btn-sm',
        'data-dat-filter': g,
        'aria-pressed': g === activeGroup ? 'true' : 'false',
        on: {
          click: function () {
            if (locked) return;
            activeGroup = g;
            if (ctx.support) ctx.support('lab_data_filter');
            paintExplorer();
            ctx.announce('Filtered data to ' + (g === 'ALL' ? (L.dat_all || 'All groups') : g) + '.');
          },
        },
        text: g === 'ALL' ? (L.dat_all || 'All groups') : g,
      }));
    });

    [['bar', L.dat_bar || 'Bar chart'], ['dot', L.dat_dot || 'Dot / Range plot']].forEach(function (pair) {
      chartBar.appendChild(el('button', {
        type: 'button',
        class: 'stem-btn-sm',
        'data-dat-chart': pair[0],
        'aria-pressed': pair[0] === chartKind ? 'true' : 'false',
        on: {
          click: function () {
            if (locked) return;
            chartKind = pair[0];
            if (ctx.support) ctx.support('lab_chart_switch');
            paintExplorer();
            ctx.announce('Switched chart to ' + pair[1] + '.');
          },
        },
        text: pair[1],
      }));
    });

    var promptEl = el('p', { class: 'stem-prompt', text: item.prompt || '' });
    var hintBox = item.hint && !isCheck ? el('p', { class: 'stem-hint', hidden: true, 'data-dat-hint': '', text: item.hint }) : null;
    var hintBtn = hintBox ? el('button', {
      type: 'button',
      class: 'stem-btn-sm',
      'data-dat-hint-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          hintVisible = !hintVisible;
          hintBox.hidden = !hintVisible;
          hintBtn.setAttribute('aria-expanded', hintVisible ? 'true' : 'false');
          hintBtn.textContent = hintVisible ? (L.dat_hint_hide || 'Hide hint') : (L.dat_hint_show || 'Show hint');
          if (hintVisible && !locked && ctx.support) ctx.support('hint_shown');
        },
      },
      text: L.dat_hint_show || 'Show hint',
    }) : null;
    var exVisible = false;
    var exBox = item.workedExample && !isCheck ? el('p', { class: 'stem-example', hidden: true, 'data-dat-example': '', text: item.workedExample }) : null;
    var exBtn = exBox ? el('button', {
      type: 'button',
      class: 'stem-btn-sm',
      'data-dat-example-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          exVisible = !exVisible;
          exBox.hidden = !exVisible;
          exBox.setAttribute('role', 'status');
          exBtn.setAttribute('aria-expanded', exVisible ? 'true' : 'false');
          exBtn.textContent = exVisible ? (L.dat_ex_hide || 'Hide worked example') : (L.dat_ex_show || 'See worked example');
          if (typeof ctx.announce === 'function') ctx.announce(exVisible ? ('Worked example shown. ' + exBox.textContent) : 'Worked example hidden.');
          if (exVisible && !exBox._exLogged && !locked) { exBox._exLogged = true; if (ctx.support) ctx.support('workedExample'); }
        },
      },
      text: L.dat_ex_show || 'See worked example',
    }) : null;

    var qWrap = el('div', { class: 'stem-question' });
    var qKind = item.questionKind === 'mc' ? 'mc' : 'numeric';
    var numInput = null;
    var submitBtn = null;
    var mcButtons = [];

    if (qKind === 'mc') {
      var choices = Array.isArray(item.choices) ? item.choices : [];
      var triedMc = Object.create(null);
      var listEl = el('div', { class: 'stem-mc-list', role: 'group', 'aria-label': 'Answer choices' });
      choices.forEach(function (ch, ci) {
        var b = el('button', {
          type: 'button',
          class: 'stem-mc-btn',
          'data-dat-choice': String(ci),
          on: {
            click: function () {
              if (locked || (!isCheck && triedMc[ci])) return;
              showMsg('');
              if (isCheck) {
                var subVal = String(ch == null ? '' : ch).trim();
                if (subVal.length > 72) {
                  var lc = subVal.toLowerCase();
                  var f = function (s, seed) {
                    var h = seed >>> 0;
                    for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
                    return ('00000000' + h.toString(16)).slice(-8);
                  };
                  subVal = 'h:' + f(lc, 2166136261) + f('s2|' + lc, 3735928559);
                }
                var r = ctx.answer(subVal);
                if (r === 'recorded' || r === 'correct' || r === 'missed') {
                  locked = true; mcButtons.forEach(function (x) { x.disabled = true; });
                  paintExplorer();
                }
                return;
              }
              var ok = String(ch).trim().toLowerCase() === String(item.answer || '').trim().toLowerCase();
              if (!ok && typeof ctx.support === 'function') ctx.support('diag_data_measure');
              var out = ctx.answer(ch, ok, {
                correctText: L.dat_right || 'Correct interpretation.',
                retryText: L.dat_retry || 'Check the axis scale and stats (Mean = sum \u00f7 count, Median = middle after sorting, Range = highest \u2212 lowest), then try again.',
                missedText: fmt(L.dat_missed || 'Expected answer: {answer}.', { answer: item.answer || '' }),
              });
              if (out === 'correct' || out === 'missed') {
                locked = true;
                mcButtons.forEach(function (x, xi) {
                  x.disabled = true;
                  if (String(choices[xi]).trim().toLowerCase() === String(item.answer || '').trim().toLowerCase()) x.className = 'stem-mc-btn is-right';
                });
                paintExplorer();
              } else {
                triedMc[ci] = true;
                b.className = 'stem-mc-btn is-tried';
                b.setAttribute('aria-disabled', 'true');
              }
            },
          },
          text: (ci + 1) + '. ' + ch,
        });
        mcButtons.push(b);
        listEl.appendChild(b);
      });
      qWrap.appendChild(listEl);
      if (typeof ctx.keys === 'function') {
        ctx.keys(function (k) {
          var n = Number(k);
          if (n >= 1 && n <= mcButtons.length && !mcButtons[n - 1].disabled) { mcButtons[n - 1].click(); return true; }
          return false;
        });
      }
    } else {
      var inpId = 'dat-ans-' + String(item.id || 'q').replace(/[^a-z0-9_-]+/gi, '_');
      numInput = el('input', {
        id: inpId,
        type: 'text',
        inputmode: 'decimal',
        class: 'stem-num-input',
        autocomplete: 'off',
        'data-dat-input': '',
        on: { keydown: function (ev) { if (ev.key === 'Enter' && !ev.isComposing && ev.keyCode !== 229 && !ev.repeat && submitBtn && !submitBtn.disabled) { ev.preventDefault(); submitBtn.click(); } } },
      });
      submitBtn = el('button', {
        type: 'button',
        class: 'primary',
        'data-dat-submit': '',
        on: {
          click: function () {
            if (locked) return;
            var raw = String(numInput.value || '').trim();
            if (!raw) { showMsg(L.dat_empty || 'Enter an answer first.'); numInput.focus(); return; }
            showMsg('');
            if (isCheck) {
              var r = ctx.answer(raw);
              if (r === 'recorded' || r === 'correct' || r === 'missed') {
                locked = true; submitBtn.disabled = true; numInput.readOnly = true;
                paintExplorer();
              }
              return;
            }
            var g = Number(raw), w = Number(String(item.answer || '').trim());
            var rawTol = item && item.tolerance;
            var tol = (rawTol !== null && rawTol !== '' && rawTol !== undefined && typeof rawTol !== 'boolean' && isFinite(Number(rawTol)) && Number(rawTol) >= 0) ? Number(rawTol) : 0.1;
            var ok = isFinite(g) && isFinite(w) ? Math.abs(g - w) <= tol : raw.toLowerCase() === String(item.answer || '').trim().toLowerCase();
            var firstCheck = !statsOpen;
            statsOpen = true;
            if (!ok && typeof ctx.support === 'function') ctx.support('diag_data_measure');
            var out = ctx.answer(raw, ok, {
              correctText: L.dat_right || 'Correct interpretation.',
              retryText: L.dat_retry || 'Mean = sum \u00f7 count, Median = middle after sorting, Range = highest \u2212 lowest. Check the stats and try again.',
              missedText: fmt(L.dat_missed || 'Expected answer: {answer}.', { answer: item.answer + (item.unit ? ' ' + item.unit : '') }),
            });
            if (out === 'correct' || out === 'missed') {
              locked = true; submitBtn.disabled = true; numInput.readOnly = true;
              paintExplorer();
            } else if (firstCheck) {
              paintExplorer();
            }
          },
        },
        text: isCheck ? (L.dat_submit || 'Submit answer') : (L.dat_check || 'Check answer'),
      });
      qWrap.appendChild(el('div', { class: 'row stem-num-row' }, [
        el('label', { for: inpId, class: 'stem-num-label', text: 'Your answer' + (item.unit ? ' (' + item.unit + ')' : '') }),
        numInput,
        submitBtn,
      ]));
    }

    root.appendChild(promptEl);
    var datToolBtns = [];
    if (hintBtn) datToolBtns.push(hintBtn);
    if (exBtn) datToolBtns.push(exBtn);
    if (datToolBtns.length) root.appendChild(el('div', { class: 'row stem-tools-row' }, datToolBtns));
    if (hintBox) root.appendChild(hintBox);
    if (exBox) root.appendChild(exBox);
    root.appendChild(filterBar);
    root.appendChild(chartBar);
    root.appendChild(chartStage);
    root.appendChild(statsRegion);
    root.appendChild(qWrap);
    root.appendChild(localNote);
    paintExplorer();

    return {
      reveal: function () {
        locked = true;
        if (submitBtn) submitBtn.disabled = true;
        if (numInput) numInput.readOnly = true;
        mcButtons.forEach(function (b) { b.disabled = true; });
        if (!isCheck && !statsOpen) statsOpen = true;
        paintExplorer();
      },
    };
  }

  function scoreStemData(item, answer, response) {
    var want = String(answer == null ? '' : answer).trim();
    var got = String(response == null ? '' : response).trim();
    if (!want || !got) return { correct: false, digitsCorrect: null, digitsPossible: null };
    if (item && item.questionKind !== 'mc') {
      var g = Number(got), w = Number(want);
      if (isFinite(g) && isFinite(w)) {
        var rawTol = item.tolerance;
        var tol = (rawTol !== null && rawTol !== '' && rawTol !== undefined && typeof rawTol !== 'boolean' && isFinite(Number(rawTol)) && Number(rawTol) >= 0) ? Number(rawTol) : 0.1;
        return { correct: Math.abs(g - w) <= tol, digitsCorrect: null, digitsPossible: null };
      }
    }
    var wantLc = want.toLowerCase();
    var gotLc = got.toLowerCase();
    if (gotLc === wantLc) return { correct: true, digitsCorrect: null, digitsPossible: null };
    if (gotLc.indexOf('h:') === 0) {
      var f = function (s, seed) {
        var h = seed >>> 0;
        for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
        return ('00000000' + h.toString(16)).slice(-8);
      };
      return { correct: gotLc === ('h:' + f(wantLc, 2166136261) + f('s2|' + wantLc, 3735928559)), digitsCorrect: null, digitsPossible: null };
    }
    return { correct: false, digitsCorrect: null, digitsPossible: null };
  }

  // ---------------------------------------------------------------------------
  // Self-Contained Adapter 3: stem_geometry_grid (ZERO outer closures!)
  // ---------------------------------------------------------------------------
  function renderStemGeometry(item, ctx) {
    var L = ctx.L || {};
    var el = ctx.el;
    var fmt = ctx.fmt;
    var root = ctx.root;
    var isCheck = !!ctx.check;
    var geoMode = item.geoMode === 'dims' ? 'dims' : item.geoMode === 'angle' ? 'angle' : 'tiles';
    var locked = false;
    var hintVisible = false;

    var stage = el('section', { class: 'geo-stage', 'aria-label': 'Interactive geometry workspace', 'data-geo-stage': '' });
    var readout = el('p', { class: 'stem-readout', role: 'status', 'aria-live': 'polite', 'data-geo-readout': '' });
    var localNote = el('p', { class: 'status warn', hidden: true, 'data-geo-local-note': '' });
    var showMsg = function (msg) {
      if (typeof ctx.feedback === 'function') ctx.feedback(msg);
      else { localNote.hidden = !msg; localNote.textContent = msg; if (msg) ctx.announce(msg); }
    };

    var promptEl = el('p', { class: 'stem-prompt', text: item.prompt || '' });
    var hintBox = item.hint && !isCheck ? el('p', { class: 'stem-hint', hidden: true, 'data-geo-hint': '', text: item.hint }) : null;
    var hintBtn = hintBox ? el('button', {
      type: 'button',
      class: 'stem-btn-sm',
      'data-geo-hint-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          hintVisible = !hintVisible;
          hintBox.hidden = !hintVisible;
          hintBtn.setAttribute('aria-expanded', hintVisible ? 'true' : 'false');
          hintBtn.textContent = hintVisible ? (L.geo_hint_hide || 'Hide hint') : (L.geo_hint_show || 'Show hint');
          if (hintVisible && !locked && ctx.support) ctx.support('hint_shown');
        },
      },
      text: L.geo_hint_show || 'Show hint',
    }) : null;
    var exVisible = false;
    var exBox = item.workedExample && !isCheck ? el('p', { class: 'stem-example', hidden: true, 'data-geo-example': '', text: item.workedExample }) : null;
    var exBtn = exBox ? el('button', {
      type: 'button',
      class: 'stem-btn-sm',
      'data-geo-example-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          exVisible = !exVisible;
          exBox.hidden = !exVisible;
          exBox.setAttribute('role', 'status');
          exBtn.setAttribute('aria-expanded', exVisible ? 'true' : 'false');
          exBtn.textContent = exVisible ? (L.geo_ex_hide || 'Hide worked example') : (L.geo_ex_show || 'See worked example');
          if (typeof ctx.announce === 'function') ctx.announce(exVisible ? ('Worked example shown. ' + exBox.textContent) : 'Worked example hidden.');
          if (exVisible && !exBox._exLogged && !locked) { exBox._exLogged = true; if (ctx.support) ctx.support('workedExample'); }
        },
      },
      text: L.geo_ex_show || 'See worked example',
    }) : null;

    var controlsBar = el('div', { class: 'row stem-actions' });
    var submitBtn = null;
    var revealReadout = null;

    if (geoMode === 'tiles') {
      var rows = Math.max(3, Math.min(8, Number(item.rows) || 5));
      var cols = Math.max(3, Math.min(8, Number(item.cols) || 6));
      var shaded = Object.create(null);

      var measure = function () {
        var area = 0, perim = 0;
        var firstCell = null;
        var has = function (r, c) { return r >= 0 && c >= 0 && r < rows && c < cols && !!shaded[r + ',' + c]; };
        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < cols; c++) {
            if (!has(r, c)) continue;
            if (!firstCell) firstCell = [r, c];
            area++;
            if (!has(r - 1, c)) perim++;
            if (!has(r + 1, c)) perim++;
            if (!has(r, c - 1)) perim++;
            if (!has(r, c + 1)) perim++;
          }
        }
        var contiguous = true;
        if (area > 1 && firstCell) {
          var seen = Object.create(null);
          var q = [firstCell];
          seen[firstCell[0] + ',' + firstCell[1]] = true;
          var visited = 0;
          while (q.length) {
            var cur = q.shift();
            visited++;
            var dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
            for (var di = 0; di < 4; di++) {
              var nr = cur[0] + dirs[di][0];
              var nc = cur[1] + dirs[di][1];
              var nk = nr + ',' + nc;
              if (has(nr, nc) && !seen[nk]) {
                seen[nk] = true;
                q.push([nr, nc]);
              }
            }
          }
          contiguous = visited === area;
        }
        return { area: area, perimeter: perim, contiguous: contiguous };
      };

      var gridEl = el('div', { class: 'geo-grid', role: 'group', 'aria-label': rows + ' by ' + cols + ' unit tile grid', 'data-geo-grid': '' });
      gridEl.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';
      var contigNote = el('p', { class: 'geo-contig-note', role: 'status', 'aria-live': 'polite', hidden: true, 'data-geo-contig-note': '' });
      var tileBtns = Object.create(null);
      var showEdgeGuide = false;
      var paintTileEdges = function () {
        var has = function (rr, cc) { return rr >= 0 && cc >= 0 && rr < rows && cc < cols && !!shaded[rr + ',' + cc]; };
        if (showEdgeGuide && !isCheck) gridEl.setAttribute('data-geo-edges', '1');
        else gridEl.removeAttribute('data-geo-edges');
        for (var er = 0; er < rows; er++) {
          for (var ec = 0; ec < cols; ec++) {
            var ek = er + ',' + ec;
            var tb = tileBtns[ek];
            if (!tb) continue;
            var on = has(er, ec);
            var cls = 'geo-tile' + (on ? ' is-shaded' : '');
            if (on && showEdgeGuide && !isCheck) {
              if (!has(er - 1, ec)) cls += ' is-edge-t';
              if (!has(er + 1, ec)) cls += ' is-edge-b';
              if (!has(er, ec - 1)) cls += ' is-edge-l';
              if (!has(er, ec + 1)) cls += ' is-edge-r';
            }
            tb.className = cls;
          }
        }
      };

      var syncReadout = function (showComputed) {
        var m = measure();
        var splitWarn = m.area > 1 && !m.contiguous;
        contigNote.hidden = !splitWarn;
        contigNote.textContent = splitWarn ? 'Note: Shaded tiles form separate pieces. Connect tiles edge-to-edge into one single shape.' : '';
        if (showEdgeGuide && !isCheck) paintTileEdges();
        if (showComputed && !isCheck) {
          readout.textContent = 'Shaded Area: ' + m.area + ' sq units | Perimeter: ' + m.perimeter + ' units';
        } else {
          readout.textContent = m.area > 0
            ? 'Grid updated. Count the shaded tiles and outer edges, then press ' + (isCheck ? (L.geo_submit || 'Submit work') : (L.geo_check || 'Check work')) + '.'
            : 'Grid empty. Select tiles on the ' + rows + ' by ' + cols + ' grid.';
        }
      };
      revealReadout = function () { syncReadout(true); };

      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          (function (rr, cc) {
            var key = rr + ',' + cc;
            var btn = el('button', {
              type: 'button',
              class: 'geo-tile',
              'data-geo-tile': rr + '-' + cc,
              'aria-pressed': 'false',
              'aria-label': 'Row ' + (rr + 1) + ', Column ' + (cc + 1),
              on: {
                click: function () {
                  if (locked) return;
                  shaded[key] = !shaded[key];
                  btn.setAttribute('aria-pressed', shaded[key] ? 'true' : 'false');
                  btn.className = 'geo-tile' + (shaded[key] ? ' is-shaded' : '');
                  if (ctx.support) ctx.support('lab_tile_toggle');
                  syncReadout();
                },
                keydown: function (ev) {
                  var nr = rr, nc = cc;
                  if (ev.key === 'ArrowRight') nc = Math.min(cols - 1, cc + 1);
                  else if (ev.key === 'ArrowLeft') nc = Math.max(0, cc - 1);
                  else if (ev.key === 'ArrowDown') nr = Math.min(rows - 1, rr + 1);
                  else if (ev.key === 'ArrowUp') nr = Math.max(0, rr - 1);
                  else return;
                  ev.preventDefault();
                  var nextBtn = tileBtns[nr + ',' + nc];
                  if (nextBtn && typeof nextBtn.focus === 'function') nextBtn.focus();
                },
              },
              text: '',
            });
            tileBtns[key] = btn;
            gridEl.appendChild(btn);
          })(r, c);
        }
      }

      var clearBtn = el('button', {
        type: 'button',
        'data-geo-clear': '',
        on: {
          click: function () {
            if (locked) return;
            Object.keys(shaded).forEach(function (k) { shaded[k] = false; });
            Object.keys(tileBtns).forEach(function (k) {
              tileBtns[k].setAttribute('aria-pressed', 'false');
              tileBtns[k].className = 'geo-tile';
            });
            syncReadout();
            ctx.announce('Grid cleared.');
          },
        },
        text: L.geo_clear || 'Clear grid',
      });

      submitBtn = el('button', {
        type: 'button',
        class: 'primary',
        'data-geo-submit': '',
        on: {
          click: function () {
            if (locked) return;
            var m = measure();
            if (m.area <= 0) { showMsg(L.geo_empty_grid || 'Shade at least 1 tile first.'); return; }
            showMsg('');
            var resp = 'a=' + m.area + ';p=' + m.perimeter + ';c=' + (m.contiguous ? 1 : 0);
            if (isCheck) {
              var res = ctx.answer(resp);
              if (res === 'recorded' || res === 'correct' || res === 'missed') {
                locked = true; submitBtn.disabled = true; clearBtn.disabled = true;
                Object.keys(tileBtns).forEach(function (k) { tileBtns[k].disabled = true; });
              }
              return;
            }
            var ok = false;
            var wantTxt = '';
            var retryMsg = L.geo_retry || 'Count the tiles and outer edges, then adjust your grid.';
            if (item.targetType === 'area_and_perimeter') {
              ok = m.area === Number(item.targetArea) && m.perimeter === Number(item.targetPerimeter);
              wantTxt = 'Area ' + item.targetArea + ', Perimeter ' + item.targetPerimeter;
            } else if (item.targetType === 'perimeter') {
              ok = m.perimeter === Number(item.targetPerimeter);
              wantTxt = 'Perimeter ' + item.targetPerimeter;
            } else {
              ok = m.area === Number(item.targetArea);
              wantTxt = 'Area ' + item.targetArea;
            }
            if (ok && m.area > 1 && !m.contiguous && item.requireContiguous !== false) {
              ok = false;
              retryMsg = 'Your shaded tiles form separate pieces. Connect all tiles edge-to-edge into one shape and try again.';
            } else if (!ok) {
              showEdgeGuide = true;
              paintTileEdges();
              var tArea = Number(item.targetArea), tPerim = Number(item.targetPerimeter);
              var swapped = (item.targetType === 'area' && m.perimeter === tArea && m.area !== tArea)
                || (item.targetType === 'perimeter' && m.area === tPerim && m.perimeter !== tPerim)
                || (item.targetType === 'area_and_perimeter' && ((m.area === tPerim && m.area !== tArea) || (m.perimeter === tArea && m.perimeter !== tPerim)));
              if (swapped) {
                retryMsg = 'Area counts the shaded squares INSIDE (yours: ' + m.area + '); Perimeter counts the bold outer edges AROUND the outside (yours: ' + m.perimeter + '). Adjust your shape and try again.';
                if (typeof ctx.support === 'function') ctx.support('diag_area_perimeter_swap');
              } else {
                retryMsg = 'Your shape has Area ' + m.area + ' (shaded squares inside) and Perimeter ' + m.perimeter + ' (bold outer edges). Adjust your grid and try again.';
              }
            }
            var out = ctx.answer(resp, ok, {
              correctText: L.geo_right || 'That matches the target.',
              retryText: retryMsg,
              missedText: fmt(L.geo_missed || 'Target: {answer}.', { answer: wantTxt }),
            });
            if (out === 'correct' || out === 'missed') {
              locked = true; submitBtn.disabled = true; clearBtn.disabled = true;
              Object.keys(tileBtns).forEach(function (k) { tileBtns[k].disabled = true; });
              syncReadout(true);
            }
          },
        },
        text: isCheck ? (L.geo_submit || 'Submit work') : (L.geo_check || 'Check work'),
      });

      stage.appendChild(gridEl);
      stage.appendChild(contigNote);
      controlsBar.appendChild(submitBtn);
      controlsBar.appendChild(clearBtn);
      syncReadout();
    } else if (geoMode === 'dims') {
      var shape = item.shape === 'triangle' ? 'triangle' : 'rectangle';
      var maxDim = Math.max(4, Math.min(12, Number(item.maxDim) || 10));
      var base = Math.max(1, Math.min(maxDim, Number(item.startBase) || 4));
      var height = Math.max(1, Math.min(maxDim, Number(item.startHeight) || 4));
      var visualBox = el('div', { class: 'geo-dims-visual', 'data-geo-dims-visual': '' });
      var stepControls = el('div', { class: 'geo-steppers' });

      var currentArea = function () { return shape === 'triangle' ? (base * height) / 2 : base * height; };
      var currentPerim = function () { return shape === 'rectangle' ? 2 * (base + height) : Math.round((base + height + Math.sqrt(base * base + height * height)) * 10) / 10; };

      var paintDims = function (focusAttr, showComputed) {
        visualBox.textContent = '';
        var shapeEl = el('div', { class: 'geo-shape geo-shape-' + shape });
        shapeEl.style.width = (base * 22) + 'px';
        shapeEl.style.height = (height * 22) + 'px';
        visualBox.appendChild(shapeEl);
        visualBox.appendChild(el('p', { class: 'muted', text: (shape === 'triangle' ? 'Right Triangle' : 'Rectangle') + ': Base = ' + base + ', Height = ' + height }));

        stepControls.textContent = '';
        var addStepper = function (name, val, onMinus, onPlus, key) {
          var mBtn = el('button', { type: 'button', class: 'stem-btn-sm', 'data-geo-dec': key, disabled: locked || val <= 1, 'aria-label': 'Decrease ' + name, on: { click: onMinus }, text: '-' });
          var pBtn = el('button', { type: 'button', class: 'stem-btn-sm', 'data-geo-inc': key, disabled: locked || val >= maxDim, 'aria-label': 'Increase ' + name, on: { click: onPlus }, text: '+' });
          stepControls.appendChild(el('div', { class: 'geo-step-row' }, [
            el('span', { class: 'geo-step-name', text: name + ': ' + val }),
            mBtn,
            pBtn,
          ]));
        };
        addStepper('Base', base, function () { base = Math.max(1, base - 1); paintDims('dec:base'); }, function () { base = Math.min(maxDim, base + 1); paintDims('inc:base'); }, 'base');
        addStepper('Height', height, function () { height = Math.max(1, height - 1); paintDims('dec:height'); }, function () { height = Math.min(maxDim, height + 1); paintDims('inc:height'); }, 'height');

        if (showComputed && !isCheck) {
          var a = currentArea();
          readout.textContent = (shape === 'triangle' ? 'Right Triangle' : 'Rectangle')
            + ' | Base: ' + base + ' | Height: ' + height + ' | Area: ' + a + ' sq units'
            + (shape === 'rectangle' ? (' | Perimeter: ' + currentPerim() + ' units') : '');
        } else {
          readout.textContent = (shape === 'triangle' ? 'Right Triangle' : 'Rectangle')
            + ' | Base: ' + base + ' | Height: ' + height;
        }

        if (focusAttr) {
          var p = focusAttr.split(':');
          var primary = stepControls.querySelector('[data-geo-' + p[0] + '="' + p[1] + '"]');
          var alt = stepControls.querySelector('[data-geo-' + (p[0] === 'inc' ? 'dec' : 'inc') + '="' + p[1] + '"]');
          var tgt = primary && !primary.disabled ? primary : alt;
          if (tgt && !tgt.disabled && typeof tgt.focus === 'function') tgt.focus();
        }
      };
      revealReadout = function () { paintDims(null, true); };

      submitBtn = el('button', {
        type: 'button',
        class: 'primary',
        'data-geo-submit': '',
        on: {
          click: function () {
            if (locked) return;
            var a = currentArea(), p = currentPerim();
            var resp = 'a=' + a + ';p=' + p + ';b=' + base + ';h=' + height;
            if (isCheck) {
              var res = ctx.answer(resp);
              if (res === 'recorded' || res === 'correct' || res === 'missed') { locked = true; submitBtn.disabled = true; paintDims(); }
              return;
            }
            var ok = false;
            var wantTxt = '';
            if (item.targetType === 'area_and_perimeter') {
              ok = Math.abs(a - Number(item.targetArea)) <= 0.01 && Math.abs(p - Number(item.targetPerimeter)) <= 0.01;
              wantTxt = 'Area ' + item.targetArea + ', Perimeter ' + item.targetPerimeter;
            } else if (item.targetType === 'perimeter') {
              ok = Math.abs(p - Number(item.targetPerimeter)) <= 0.01;
              wantTxt = 'Perimeter ' + item.targetPerimeter;
            } else {
              ok = Math.abs(a - Number(item.targetArea)) <= 0.01;
              wantTxt = 'Area ' + item.targetArea;
            }
            var out = ctx.answer(resp, ok, {
              correctText: L.geo_right || 'That matches the target.',
              retryText: L.geo_retry || 'Adjust Base or Height and check again.',
              missedText: fmt(L.geo_missed || 'Target: {answer}.', { answer: wantTxt }),
            });
            if (out === 'correct' || out === 'missed') { locked = true; submitBtn.disabled = true; paintDims(null, true); }
          },
        },
        text: isCheck ? (L.geo_submit || 'Submit work') : (L.geo_check || 'Check work'),
      });

      stage.appendChild(visualBox);
      stage.appendChild(stepControls);
      controlsBar.appendChild(submitBtn);
      paintDims();
    } else {
      var isBuild = item.targetType === 'build_angle';
      var deg = Math.max(5, Math.min(180, Number(isBuild ? item.startDeg : item.angleDeg) || 45));
      var pickedClass = '';
      var stageBox = el('div', { class: 'geo-angle-stage', role: 'img', 'data-geo-angle-stage': '' });
      var ray = el('span', { class: 'geo-ray-top', 'aria-hidden': 'true' });
      var degLabel = el('span', { class: 'geo-deg-badge', 'data-geo-deg': '' });
      stageBox.appendChild(el('span', { class: 'geo-ref-90', 'data-geo-ref-90': '', 'aria-hidden': 'true' }));
      stageBox.appendChild(el('span', { class: 'geo-ray-base', 'aria-hidden': 'true' }));
      stageBox.appendChild(ray);
      stageBox.appendChild(el('span', { class: 'geo-vertex', 'aria-hidden': 'true' }));
      stageBox.appendChild(degLabel);

      var angleClassOf = function (d) { return d === 180 ? 'straight' : d === 90 ? 'right' : d < 90 ? 'acute' : 'obtuse'; };
      var angleVisualDesc = function (d) {
        if (d === 180) return 'Horizontal base ray points toward 3 o\u2019clock and top ray points directly toward 9 o\u2019clock in a flat line opposite the base ray, with a dashed vertical 90-degree reference line pointing upward.';
        if (d === 90) return 'Horizontal base ray points toward 3 o\u2019clock and top ray points directly upward (12 o\u2019clock), aligned with the dashed vertical 90-degree reference line.';
        if (d < 90) return 'Horizontal base ray points toward 3 o\u2019clock and top ray tilts upward toward 1 to 2 o\u2019clock, narrower than the dashed vertical 90-degree reference line.';
        return 'Horizontal base ray points toward 3 o\u2019clock and top ray tilts upward toward 10 to 11 o\u2019clock, wider than the dashed vertical 90-degree reference line.';
      };
      // 2026-11-29: in "build this angle" the measured angle IS the answer, so the badge, the readout and the picture's
      // label no longer say it while the ray is being turned (before, a check hid it only when the prompt said
      // "estimate", and practice never did). A check never shows it. Practice shows it from the first press of
      // Check work on (also when the item is opened again after a try, and when the answer is shown).
      var angleChecked = !isCheck && typeof ctx.attempts === 'function' && ctx.attempts() > 0;
      var decBtn = null, decFineBtn = null, incFineBtn = null, incBtn = null;
      var paintAngle = function (showRevealed) {
        ray.style.transform = 'rotate(-' + deg + 'deg)';
        if (isBuild) {
          var hideBuildDeg = isCheck || !(angleChecked || showRevealed);
          if (hideBuildDeg) {
            degLabel.hidden = true;
            degLabel.textContent = '';
            stageBox.setAttribute('aria-label', 'Angle diagram. ' + angleVisualDesc(deg));
            var turnLine = isCheck
              ? 'Rotate the ray to match the target angle.'
              : (L.geo_angle_after_check || 'Rotate the ray to match the target angle. The measure shows after you press Check work.');
            if (readout.textContent !== turnLine) readout.textContent = turnLine;
          } else {
            degLabel.hidden = false;
            degLabel.textContent = deg + ' deg';
            stageBox.setAttribute('aria-label', 'Angle diagram showing ' + deg + ' degrees from the horizontal base ray, with a dashed 90-degree reference corner.');
            readout.textContent = 'Current angle: ' + deg + ' degrees';
          }
        } else if (showRevealed && !isCheck) {
          degLabel.hidden = false;
          degLabel.textContent = deg + ' deg';
          stageBox.setAttribute('aria-label', 'Angle diagram showing ' + deg + ' degrees (' + angleClassOf(deg) + '), compared against a dashed 90-degree reference corner.');
          readout.textContent = 'Shown angle: ' + deg + ' degrees (' + angleClassOf(deg) + ').';
        } else {
          degLabel.hidden = true;
          degLabel.textContent = '';
          stageBox.setAttribute('aria-label', 'Angle diagram. ' + angleVisualDesc(deg));
          readout.textContent = 'Observe the angle opening and choose acute, right, obtuse, or straight.';
        }
        if (decBtn) decBtn.disabled = locked || deg <= 5;
        if (decFineBtn) decFineBtn.disabled = locked || deg <= 5;
        if (incFineBtn) incFineBtn.disabled = locked || deg >= 180;
        if (incBtn) incBtn.disabled = locked || deg >= 180;
      };
      revealReadout = function () { paintAngle(true); };

      stage.appendChild(stageBox);

      if (isBuild) {
        var stepAngle = function (delta, btn, fallbackBtn) {
          if (locked) return;
          var prev = deg;
          deg = Math.max(5, Math.min(180, deg + delta));
          var actualDelta = deg - prev;
          paintAngle();
          if (typeof ctx.announce === 'function') {
            var hideNow = isCheck || !angleChecked;
            if (hideNow) {
              var stepLabel = actualDelta === 0
                ? 'Ray at limit.'
                : ('Rotated ray ' + (actualDelta > 0 ? '+' : '') + actualDelta + ' degrees.');
              ctx.announce(stepLabel + ' ' + angleVisualDesc(deg));
            } else {
              ctx.announce('Current angle: ' + deg + ' degrees.');
            }
          }
          if (btn && btn.disabled && fallbackBtn && !fallbackBtn.disabled && typeof fallbackBtn.focus === 'function') fallbackBtn.focus();
        };
        decBtn = el('button', { type: 'button', class: 'stem-btn-sm', 'data-geo-angle-dec': '15', on: { click: function () { stepAngle(-15, decBtn, incFineBtn); } }, text: '-15 deg' });
        decFineBtn = el('button', { type: 'button', class: 'stem-btn-sm', 'data-geo-angle-dec-fine': '5', on: { click: function () { stepAngle(-5, decFineBtn, incFineBtn); } }, text: '-5 deg' });
        incFineBtn = el('button', { type: 'button', class: 'stem-btn-sm', 'data-geo-angle-inc-fine': '5', on: { click: function () { stepAngle(5, incFineBtn, decFineBtn); } }, text: '+5 deg' });
        incBtn = el('button', { type: 'button', class: 'stem-btn-sm', 'data-geo-angle-inc': '15', on: { click: function () { stepAngle(15, incBtn, decFineBtn); } }, text: '+15 deg' });
        stage.appendChild(el('div', { class: 'row stem-bar', role: 'group', 'aria-label': 'Angle steppers' }, [decBtn, decFineBtn, incFineBtn, incBtn]));
        submitBtn = el('button', {
          type: 'button',
          class: 'primary',
          'data-geo-submit': '',
          on: {
            click: function () {
              if (locked) return;
              var resp = 'deg=' + deg;
              if (isCheck) {
                var res = ctx.answer(resp);
                if (res === 'recorded' || res === 'correct' || res === 'missed') {
                  locked = true; submitBtn.disabled = true; paintAngle();
                }
                return;
              }
              var ok = deg === Number(item.targetDeg);
              angleChecked = true;
              var out = ctx.answer(resp, ok, {
                correctText: L.geo_right || 'Exact angle.',
                retryText: L.geo_retry || 'Rotate the ray and check again.',
                missedText: fmt(L.geo_missed || 'Target: {answer}.', { answer: item.targetDeg + ' degrees' }),
              });
              if (out === 'correct' || out === 'missed') {
                locked = true; submitBtn.disabled = true;
              }
              paintAngle();
            },
          },
          text: isCheck ? (L.geo_submit || 'Submit work') : (L.geo_check || 'Check work'),
        });
        controlsBar.appendChild(submitBtn);
      } else {
        var opts = [
          ['acute', 'Acute'],
          ['right', 'Right'],
          ['obtuse', 'Obtuse'],
          ['straight', 'Straight (180\u00b0)'],
        ];
        var clsBtns = [];
        var triedCls = Object.create(null);
        var pickWrap = el('div', { class: 'row stem-bar', role: 'group', 'aria-label': 'Angle classification' });
        opts.forEach(function (pair, pi) {
          var b = el('button', {
            type: 'button',
            class: 'stem-mc-btn',
            'data-geo-angle-pick': pair[0],
            on: {
              click: function () {
                if (locked || (!isCheck && triedCls[pair[0]])) return;
                pickedClass = pair[0];
                if (isCheck) {
                  var res = ctx.answer(pickedClass);
                  if (res === 'recorded' || res === 'correct' || res === 'missed') {
                    locked = true; clsBtns.forEach(function (x) { x.disabled = true; });
                  }
                  return;
                }
                var want = String(item.answer || angleClassOf(deg)).toLowerCase();
                var ok = pickedClass === want;
                var out = ctx.answer(pickedClass, ok, {
                  correctText: L.geo_right || 'Correct angle classification.',
                  retryText: L.geo_retry || 'Compare the angle to 90 degrees and try again.',
                  missedText: fmt(L.geo_missed || 'Target: {answer}.', { answer: want }),
                });
                if (out === 'correct' || out === 'missed') {
                  locked = true;
                  clsBtns.forEach(function (x) {
                    x.disabled = true;
                    if (x.getAttribute('data-geo-angle-pick') === want) x.className = 'stem-mc-btn is-right';
                  });
                  paintAngle(true);
                } else {
                  triedCls[pair[0]] = true;
                  b.className = 'stem-mc-btn is-tried';
                  b.setAttribute('aria-disabled', 'true');
                }
              },
            },
            text: (pi + 1) + '. ' + pair[1],
          });
          clsBtns.push(b);
          pickWrap.appendChild(b);
        });
        stage.appendChild(pickWrap);
        if (typeof ctx.keys === 'function') {
          ctx.keys(function (k) {
            var n = Number(k);
            if (n >= 1 && n <= clsBtns.length && !clsBtns[n - 1].disabled) { clsBtns[n - 1].click(); return true; }
            return false;
          });
        }
      }
      paintAngle();
    }

    root.appendChild(promptEl);
    var geoToolBtns = [];
    if (hintBtn) geoToolBtns.push(hintBtn);
    if (exBtn) geoToolBtns.push(exBtn);
    if (geoToolBtns.length) root.appendChild(el('div', { class: 'row stem-tools-row' }, geoToolBtns));
    if (hintBox) root.appendChild(hintBox);
    if (exBox) root.appendChild(exBox);
    root.appendChild(stage);
    root.appendChild(readout);
    if (controlsBar.childNodes.length) root.appendChild(controlsBar);
    root.appendChild(localNote);

    return {
      reveal: function () {
        locked = true;
        if (submitBtn) submitBtn.disabled = true;
        var allB = root.querySelectorAll('button');
        for (var i = 0; i < allB.length; i++) {
          if (allB[i].hasAttribute('data-read-aloud-btn') || allB[i].hasAttribute('data-geo-hint-btn') || allB[i].hasAttribute('data-geo-example-btn')) continue;
          allB[i].disabled = true;
        }
        if (typeof revealReadout === 'function') revealReadout();
      },
    };
  }

  function scoreStemGeometry(item, answer, response) {
    var want = String(answer == null ? '' : answer).trim().toLowerCase();
    var got = String(response == null ? '' : response).trim().toLowerCase();
    if (!want || !got) return { correct: false, digitsCorrect: null, digitsPossible: null };
    if (want.indexOf('area:') === 0 || want.indexOf('perim:') === 0) {
      var aM = /a=([0-9.]+)/.exec(got);
      var pM = /p=([0-9.]+)/.exec(got);
      var cM = /c=([01])/.exec(got);
      var wA = /area:([0-9.]+)/.exec(want);
      var wP = /perim:([0-9.]+)/.exec(want);
      var okA = !wA || (aM && Math.abs(Number(aM[1]) - Number(wA[1])) <= 0.01);
      var okP = !wP || (pM && Math.abs(Number(pM[1]) - Number(wP[1])) <= 0.01);
      var requireContig = !(item && item.requireContiguous === false) && (!item || item.geoMode === 'tiles');
      var okContig = !requireContig || !(aM && Number(aM[1]) > 1 && cM && cM[1] === '0');
      return { correct: !!(okA && okP && okContig), digitsCorrect: null, digitsPossible: null };
    }
    if (want.indexOf('deg=') === 0) {
      return { correct: got === want, digitsCorrect: null, digitsPossible: null };
    }
    return { correct: got === want, digitsCorrect: null, digitsPossible: null };
  }

  // ---------------------------------------------------------------------------
  // Self-Contained Adapter 4: stem_forces_lever (ZERO outer closures!)
  // ---------------------------------------------------------------------------
  function renderStemForcesLever(item, ctx) {
    var L = ctx.L || {};
    var el = ctx.el;
    var fmt = ctx.fmt;
    var root = ctx.root;
    var isCheck = !!ctx.check;
    var machineMode = item.machineMode === 'ramp' ? 'ramp' : 'lever';
    var locked = false;
    var hintVisible = false;
    var interacted = false;

    var stage = el('section', { class: 'frc-stage', 'aria-label': 'Interactive forces and simple machines workbench', 'data-frc-stage': machineMode });
    var readout = el('p', { class: 'stem-readout', role: 'status', 'aria-live': 'polite', 'data-frc-readout': '' });
    var localNote = el('p', { class: 'status warn', hidden: true, 'data-frc-local-note': '' });
    var showMsg = function (msg) {
      if (typeof ctx.feedback === 'function') ctx.feedback(msg);
      else { localNote.hidden = !msg; localNote.textContent = msg; if (msg) ctx.announce(msg); }
    };

    var promptEl = el('p', { class: 'stem-prompt', text: item.prompt || '' });
    var hintBox = item.hint && !isCheck ? el('p', { class: 'stem-hint', hidden: true, 'data-frc-hint': '', text: item.hint }) : null;
    var hintBtn = hintBox ? el('button', {
      type: 'button',
      class: 'stem-btn-sm',
      'data-frc-hint-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          hintVisible = !hintVisible;
          hintBox.hidden = !hintVisible;
          hintBtn.setAttribute('aria-expanded', hintVisible ? 'true' : 'false');
          hintBtn.textContent = hintVisible ? (L.frc_hint_hide || 'Hide hint') : (L.frc_hint_show || 'Show hint');
          if (hintVisible && !locked && ctx.support) ctx.support('hint_shown');
        },
      },
      text: L.frc_hint_show || 'Show hint',
    }) : null;
    var exVisible = false;
    var exBox = item.workedExample && !isCheck ? el('p', { class: 'stem-example', hidden: true, 'data-frc-example': '', text: item.workedExample }) : null;
    var exBtn = exBox ? el('button', {
      type: 'button',
      class: 'stem-btn-sm',
      'data-frc-example-btn': '',
      'aria-expanded': 'false',
      on: {
        click: function () {
          exVisible = !exVisible;
          exBox.hidden = !exVisible;
          exBox.setAttribute('role', 'status');
          exBtn.setAttribute('aria-expanded', exVisible ? 'true' : 'false');
          exBtn.textContent = exVisible ? (L.frc_ex_hide || 'Hide worked example') : (L.frc_ex_show || 'See worked example');
          if (typeof ctx.announce === 'function') ctx.announce(exVisible ? ('Worked example shown. ' + exBox.textContent) : 'Worked example hidden.');
          if (exVisible && !exBox._exLogged && !locked) { exBox._exLogged = true; if (ctx.support) ctx.support('workedExample'); }
        },
      },
      text: L.frc_ex_show || 'See worked example',
    }) : null;

    var qWrap = el('div', { class: 'stem-question' });
    var controlsBar = el('div', { class: 'row stem-actions' });
    var submitBtn = null;
    var numInput = null;
    var mcButtons = [];
    var repaint = function () {};

    if (machineMode === 'lever') {
      var leftMass = Math.max(1, Math.min(10, Math.round(Number(item.leftMass) || 6)));
      var leftDist = Math.max(1, Math.min(4, Math.round(Number(item.leftDist) || 2)));
      var rightMass = Math.max(1, Math.min(10, Math.round(Number(item.rightMass) || 2)));
      var rightDist = Math.max(1, Math.min(4, Math.round(Number(item.rightDist) || 2)));
      var leftLocked = item.leftLocked !== false;
      var rightLocked = item.rightLocked === true;
      var leftMassLocked = leftLocked || item.leftMassLocked === true;
      var leftDistLocked = leftLocked || item.leftDistLocked === true;
      var rightMassLocked = rightLocked || item.rightMassLocked === true;
      var rightDistLocked = rightLocked || item.rightDistLocked === true;
      var targetType = String(item.targetType || 'balance').toLowerCase();
      // 2026-11-29: the readout worked the answer out live ("L = 12, R = 12, Balanced!"), so a learner could tap until
      // it said so. In practice the two products, the verdict and the green beam now wait for the first press of
      // Check work (also shown when the item is opened again after a try, and when it is done). The beam still tilts:
      // that is the model itself. A check shows neither the tilt nor the verdict, as before.
      var leverChecked = !isCheck && typeof ctx.attempts === 'function' && ctx.attempts() > 0;

      var visual = el('div', { class: 'frc-lever-visual', role: 'img', 'data-frc-visual': 'lever' });
      var controlsGrid = el('div', { class: 'frc-ctrl-grid' });
      stage.appendChild(visual);
      stage.appendChild(controlsGrid);

      var paintLever = function (focusSelector, fallbackSelector) {
        var lT = leftMass * leftDist;
        var rT = rightMass * rightDist;
        var net = rT - lT;
        var bal = lT === rT;
        var rawTilt = bal ? 0 : Math.max(-16, Math.min(16, Math.round(net * 0.9)));
        if (!bal && rawTilt === 0) rawTilt = net > 0 ? 2 : -2;
        var showTilt = !isCheck ? rawTilt : 0;

        visual.textContent = '';
        visual.setAttribute('aria-label', isCheck
          ? ('Seesaw lever with weight ' + leftMass + ' at left notch ' + leftDist + ' and weight ' + rightMass + ' at right notch ' + rightDist + '.')
          : ('Seesaw lever with weight ' + leftMass + ' at left notch ' + leftDist + ' and weight ' + rightMass + ' at right notch ' + rightDist + '. ' + (bal ? 'Beam is balanced.' : (lT > rT ? 'Beam tilts down on the left.' : 'Beam tilts down on the right.'))));

        var showTorque = !isCheck && (leverChecked || locked);
        var beam = el('div', {
          class: 'frc-beam' + (showTorque && bal ? ' is-balanced' : ''),
          'data-frc-beam': '',
          'data-frc-tilt': isCheck ? 'hidden' : String(showTilt),
        });
        beam.style.transform = 'rotate(' + showTilt + 'deg)';

        var leftSide = el('div', { class: 'frc-beam-half frc-beam-left' });
        for (var ld = 4; ld >= 1; ld--) {
          var lSlot = el('div', { class: 'frc-slot' + (ld === leftDist ? ' is-active' : ''), 'data-frc-slot': 'L-' + ld }, [
            ld === leftDist ? el('span', { class: 'frc-weight is-left', 'data-frc-weight': 'L', text: String(leftMass) }) : el('span', { class: 'frc-slot-empty', 'aria-hidden': 'true' }),
            el('span', { class: 'frc-slot-num', text: String(ld) }),
          ]);
          leftSide.appendChild(lSlot);
        }
        var pivotDot = el('span', { class: 'frc-pivot-dot', 'aria-hidden': 'true' });
        var rightSide = el('div', { class: 'frc-beam-half frc-beam-right' });
        for (var rd = 1; rd <= 4; rd++) {
          var rSlot = el('div', { class: 'frc-slot' + (rd === rightDist ? ' is-active' : ''), 'data-frc-slot': 'R-' + rd }, [
            rd === rightDist ? el('span', { class: 'frc-weight is-right', 'data-frc-weight': 'R', text: String(rightMass) }) : el('span', { class: 'frc-slot-empty', 'aria-hidden': 'true' }),
            el('span', { class: 'frc-slot-num', text: String(rd) }),
          ]);
          rightSide.appendChild(rSlot);
        }
        beam.appendChild(leftSide);
        beam.appendChild(pivotDot);
        beam.appendChild(rightSide);

        visual.appendChild(beam);
        visual.appendChild(el('div', { class: 'frc-fulcrum', 'aria-hidden': 'true' }));
        visual.appendChild(el('div', { class: 'frc-base', 'aria-hidden': 'true' }));

        controlsGrid.textContent = '';
        var buildSidePanel = function (sideKey, sideLabel, massVal, distVal, mLocked, dLocked, onMass, onDist) {
          var panel = el('div', { class: 'frc-side-panel', 'data-frc-panel': sideKey });
          panel.appendChild(el('h3', { class: 'stem-h3', text: sideLabel + (mLocked && dLocked ? ' (Fixed Load)' : '') }));

          var massRow = el('div', { class: 'row frc-ctrl-row' });
          massRow.appendChild(el('span', { class: 'frc-ctrl-lbl', text: 'Weight: ' + massVal }));
          if (!mLocked) {
            massRow.appendChild(el('button', {
              type: 'button',
              class: 'stem-btn-sm',
              'data-frc-mass-dec': sideKey,
              'aria-label': 'Decrease ' + sideLabel + ' weight',
              disabled: locked || massVal <= 1,
              on: { click: function () { onMass(-1); } },
              text: '-',
            }));
            massRow.appendChild(el('button', {
              type: 'button',
              class: 'stem-btn-sm',
              'data-frc-mass-inc': sideKey,
              'aria-label': 'Increase ' + sideLabel + ' weight',
              disabled: locked || massVal >= 10,
              on: { click: function () { onMass(1); } },
              text: '+',
            }));
          }
          panel.appendChild(massRow);

          var distRow = el('div', { class: 'row frc-ctrl-row', role: 'group', 'aria-label': sideLabel + ' distance notch from fulcrum' });
          distRow.appendChild(el('span', { class: 'frc-ctrl-lbl', text: 'Notch:' }));
          for (var n = 1; n <= 4; n++) {
            (function (notch) {
              distRow.appendChild(el('button', {
                type: 'button',
                class: 'stem-btn-sm frc-notch-btn',
                'data-frc-notch': sideKey + '-' + notch,
                'aria-label': sideLabel + ' notch ' + notch,
                'aria-pressed': distVal === notch ? 'true' : 'false',
                disabled: locked || dLocked,
                on: { click: function () { onDist(notch); } },
                text: String(notch),
              }));
            })(n);
          }
          panel.appendChild(distRow);
          return panel;
        };

        controlsGrid.appendChild(buildSidePanel('L', 'Left side', leftMass, leftDist, leftMassLocked, leftDistLocked,
          function (delta) {
            if (locked || leftMassLocked) return;
            leftMass = Math.max(1, Math.min(10, leftMass + delta));
            if (!interacted && ctx.support) { interacted = true; ctx.support('lab_forces_lever'); }
            paintLever(
              delta < 0 ? '[data-frc-mass-dec="L"]' : '[data-frc-mass-inc="L"]',
              delta < 0 ? '[data-frc-mass-inc="L"]' : '[data-frc-mass-dec="L"]'
            );
          },
          function (notch) {
            if (locked || leftDistLocked) return;
            leftDist = notch;
            if (!interacted && ctx.support) { interacted = true; ctx.support('lab_forces_lever'); }
            paintLever('[data-frc-notch="L-' + notch + '"]');
          }));

        controlsGrid.appendChild(buildSidePanel('R', 'Right side', rightMass, rightDist, rightMassLocked, rightDistLocked,
          function (delta) {
            if (locked || rightMassLocked) return;
            rightMass = Math.max(1, Math.min(10, rightMass + delta));
            if (!interacted && ctx.support) { interacted = true; ctx.support('lab_forces_lever'); }
            paintLever(
              delta < 0 ? '[data-frc-mass-dec="R"]' : '[data-frc-mass-inc="R"]',
              delta < 0 ? '[data-frc-mass-inc="R"]' : '[data-frc-mass-dec="R"]'
            );
          },
          function (notch) {
            if (locked || rightDistLocked) return;
            rightDist = notch;
            if (!interacted && ctx.support) { interacted = true; ctx.support('lab_forces_lever'); }
            paintLever('[data-frc-notch="R-' + notch + '"]');
          }));

        if (isCheck) {
          readout.textContent = 'Left: weight ' + leftMass + ' at notch ' + leftDist + ' | Right: weight ' + rightMass + ' at notch ' + rightDist;
        } else if (!showTorque) {
          readout.textContent = 'Left: weight ' + leftMass + ' at notch ' + leftDist + ' | Right: weight ' + rightMass + ' at notch ' + rightDist
            + '. ' + (L.frc_after_check || 'The force times distance numbers show after you press Check work.');
        } else {
          var statusTxt = bal ? 'Balanced!' : (lT > rT ? 'Left side heavier' : 'Right side heavier');
          readout.textContent = 'L = ' + lT + ', R = ' + rT + ' \u2014 ' + statusTxt + ' (Left: ' + leftMass + ' x ' + leftDist + ' | Right: ' + rightMass + ' x ' + rightDist + ')';
        }

        if (focusSelector) {
          var fNode = controlsGrid.querySelector(focusSelector);
          if ((!fNode || fNode.disabled) && fallbackSelector) fNode = controlsGrid.querySelector(fallbackSelector);
          if ((!fNode || fNode.disabled) && !locked) fNode = controlsGrid.querySelector('button:not([disabled])') || submitBtn;
          if (fNode && !fNode.disabled && typeof fNode.focus === 'function') fNode.focus();
        }
      };
      repaint = function () { paintLever(); };

      submitBtn = el('button', {
        type: 'button',
        class: 'primary',
        'data-frc-submit': '',
        on: {
          click: function () {
            if (locked) return;
            showMsg('');
            var lT = leftMass * leftDist;
            var rT = rightMass * rightDist;
            var resp = 'lever:L=' + leftMass + 'x' + leftDist + ';R=' + rightMass + 'x' + rightDist;
            if (isCheck) {
              var res = ctx.answer(resp);
              if (res === 'recorded' || res === 'correct' || res === 'missed') {
                locked = true;
                submitBtn.disabled = true;
                paintLever();
              }
              return;
            }
            var ok = targetType === 'left_heavy' ? (lT > rT) : targetType === 'right_heavy' ? (rT > lT) : (lT === rT);
            var wantTxt = targetType === 'left_heavy' ? 'Left torque > Right torque' : targetType === 'right_heavy' ? 'Right torque > Left torque' : ('Equal torque (L = ' + lT + ', R = ' + lT + ')');
            leverChecked = true;
            if (!ok && typeof ctx.support === 'function') ctx.support('diag_forces_torque');
            var out = ctx.answer(resp, ok, {
              correctText: L.frc_right || 'Balanced forces confirmed.',
              retryText: L.frc_retry || 'Adjust weight or notch so Left force x distance matches Right force x distance.',
              missedText: fmt(L.frc_missed || 'Expected result: {answer}.', { answer: wantTxt }),
            });
            if (out === 'correct' || out === 'missed') {
              locked = true;
              submitBtn.disabled = true;
            }
            paintLever();
          },
        },
        text: isCheck ? (L.frc_submit || 'Submit work') : (L.frc_check || 'Check work'),
      });
      controlsBar.appendChild(submitBtn);
      paintLever();
    } else {
      var rampLen = Math.max(2, Math.min(12, Math.round(Number(item.startLength) || 4)));
      var rampHt = Math.max(1, Math.min(Math.min(6, rampLen), Math.round(Number(item.startHeight) || 2)));
      var loadForce = Math.max(4, Math.min(120, Math.round(Number(item.loadForce) || 24)));
      var qKind = item.questionKind === 'mc' ? 'mc' : 'numeric';

      var rampVisual = el('div', { class: 'frc-ramp-visual', role: 'img', 'data-frc-visual': 'ramp' });
      var rampCtrls = el('div', { class: 'frc-ramp-ctrls' });
      stage.appendChild(rampVisual);
      stage.appendChild(rampCtrls);

      var paintRamp = function (focusSelector, fallbackSelector) {
        var ima = Math.round((rampLen / rampHt) * 100) / 100;
        var eff = Math.round((loadForce / ima) * 100) / 100;
        var hideComputed = (qKind === 'numeric' || isCheck) && (!locked || isCheck);

        rampVisual.textContent = '';
        rampVisual.setAttribute('aria-label', 'Inclined plane ramp with length ' + rampLen + ' meters, height ' + rampHt + ' meters, and load ' + loadForce + ' newtons.');
        var triBox = el('div', { class: 'frc-ramp-canvas' });
        var tri = el('div', { class: 'frc-ramp-tri', 'aria-hidden': 'true' });
        tri.style.width = Math.round((rampLen / 12) * 100) + '%';
        tri.style.height = Math.round((rampHt / 6) * 100) + '%';
        var crate = el('span', { class: 'frc-crate', text: loadForce + ' N' });
        triBox.appendChild(tri);
        triBox.appendChild(crate);
        rampVisual.appendChild(triBox);
        rampVisual.appendChild(el('div', { class: 'frc-ramp-dims' }, [
          el('span', { 'data-frc-ramp-len': '', text: 'Ramp Length: ' + rampLen + ' m' }),
          el('span', { 'data-frc-ramp-ht': '', text: 'Height: ' + rampHt + ' m' }),
          el('span', { 'data-frc-ramp-load': '', text: 'Load: ' + loadForce + ' N' }),
        ]));

        rampCtrls.textContent = '';
        var addRampStepper = function (key, label, val, minV, maxV, onDelta) {
          rampCtrls.appendChild(el('div', { class: 'row frc-ctrl-row' }, [
            el('span', { class: 'frc-ctrl-lbl', text: label + ': ' + val + ' m' }),
            el('button', {
              type: 'button',
              class: 'stem-btn-sm',
              'data-frc-ramp-dec': key,
              'aria-label': 'Decrease ' + label,
              disabled: locked || val <= minV,
              on: { click: function () { onDelta(-1); } },
              text: '-',
            }),
            el('button', {
              type: 'button',
              class: 'stem-btn-sm',
              'data-frc-ramp-inc': key,
              'aria-label': 'Increase ' + label,
              disabled: locked || val >= maxV,
              on: { click: function () { onDelta(1); } },
              text: '+',
            }),
          ]));
        };
        addRampStepper('length', 'Ramp Length', rampLen, Math.max(2, rampHt), 12, function (d) {
          if (locked) return;
          rampLen = Math.max(Math.max(2, rampHt), Math.min(12, rampLen + d));
          if (!interacted && ctx.support) { interacted = true; ctx.support('lab_forces_ramp'); }
          paintRamp(
            d < 0 ? '[data-frc-ramp-dec="length"]' : '[data-frc-ramp-inc="length"]',
            d < 0 ? '[data-frc-ramp-inc="length"]' : '[data-frc-ramp-dec="length"]'
          );
        });
        addRampStepper('height', 'Ramp Height', rampHt, 1, Math.min(6, rampLen), function (d) {
          if (locked) return;
          rampHt = Math.max(1, Math.min(Math.min(6, rampLen), rampHt + d));
          if (!interacted && ctx.support) { interacted = true; ctx.support('lab_forces_ramp'); }
          paintRamp(
            d < 0 ? '[data-frc-ramp-dec="height"]' : '[data-frc-ramp-inc="height"]',
            d < 0 ? '[data-frc-ramp-inc="height"]' : '[data-frc-ramp-dec="height"]'
          );
        });

        if (hideComputed) {
          readout.textContent = 'Ramp Length: ' + rampLen + ' m | Height: ' + rampHt + ' m | Load: ' + loadForce + ' N';
        } else {
          readout.textContent = 'Ramp Length: ' + rampLen + ' m | Height: ' + rampHt + ' m | IMA: ' + ima + ' | Effort Force: ' + eff + ' N';
        }

        if (focusSelector) {
          var fNode = rampCtrls.querySelector(focusSelector);
          if ((!fNode || fNode.disabled) && fallbackSelector) fNode = rampCtrls.querySelector(fallbackSelector);
          if ((!fNode || fNode.disabled) && !locked) fNode = rampCtrls.querySelector('button:not([disabled])') || submitBtn;
          if (fNode && !fNode.disabled && typeof fNode.focus === 'function') fNode.focus();
        }
      };
      repaint = function () { paintRamp(); };

      if (qKind === 'mc') {
        var choices = Array.isArray(item.choices) ? item.choices : [];
        var triedMc = Object.create(null);
        var listEl = el('div', { class: 'stem-mc-list', role: 'group', 'aria-label': 'Answer choices' });
        choices.forEach(function (ch, ci) {
          var b = el('button', {
            type: 'button',
            class: 'stem-mc-btn',
            'data-frc-choice': String(ci),
            on: {
              click: function () {
                if (locked || (!isCheck && triedMc[ci])) return;
                showMsg('');
                if (isCheck) {
                  var subVal = String(ch == null ? '' : ch).trim();
                  if (subVal.length > 72) {
                    var lc = subVal.toLowerCase();
                    var f = function (s, seed) {
                      var h = seed >>> 0;
                      for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
                      return ('00000000' + h.toString(16)).slice(-8);
                    };
                    subVal = 'h:' + f(lc, 2166136261) + f('s2|' + lc, 3735928559);
                  }
                  var r = ctx.answer(subVal);
                  if (r === 'recorded' || r === 'correct' || r === 'missed') {
                    locked = true;
                    mcButtons.forEach(function (x) { x.disabled = true; });
                    paintRamp();
                  }
                  return;
                }
                var ok = String(ch).trim().toLowerCase() === String(item.answer || '').trim().toLowerCase();
                if (!ok && typeof ctx.support === 'function') ctx.support('diag_forces_torque');
                var out = ctx.answer(ch, ok, {
                  correctText: L.frc_right || 'Correct mechanical advantage prediction.',
                  retryText: L.frc_retry || 'Compare ramp length and height (longer ramp lowers effort force), then try again.',
                  missedText: fmt(L.frc_missed || 'Expected result: {answer}.', { answer: item.answer || '' }),
                });
                if (out === 'correct' || out === 'missed') {
                  locked = true;
                  mcButtons.forEach(function (x, xi) {
                    x.disabled = true;
                    if (String(choices[xi]).trim().toLowerCase() === String(item.answer || '').trim().toLowerCase()) x.className = 'stem-mc-btn is-right';
                  });
                  paintRamp();
                } else {
                  triedMc[ci] = true;
                  b.className = 'stem-mc-btn is-tried';
                  b.setAttribute('aria-disabled', 'true');
                }
              },
            },
            text: (ci + 1) + '. ' + ch,
          });
          mcButtons.push(b);
          listEl.appendChild(b);
        });
        qWrap.appendChild(listEl);
        if (typeof ctx.keys === 'function') {
          ctx.keys(function (k) {
            var n = Number(k);
            if (n >= 1 && n <= mcButtons.length && !mcButtons[n - 1].disabled) { mcButtons[n - 1].click(); return true; }
            return false;
          });
        }
      } else {
        var inpId = 'frc-ans-' + String(item.id || 'q').replace(/[^a-z0-9_-]+/gi, '_');
        numInput = el('input', {
          id: inpId,
          type: 'text',
          inputmode: 'decimal',
          class: 'stem-num-input',
          autocomplete: 'off',
          'data-frc-input': '',
          on: { keydown: function (ev) { if (ev.key === 'Enter' && !ev.isComposing && ev.keyCode !== 229 && !ev.repeat && submitBtn && !submitBtn.disabled) { ev.preventDefault(); submitBtn.click(); } } },
        });
        submitBtn = el('button', {
          type: 'button',
          class: 'primary',
          'data-frc-submit': '',
          on: {
            click: function () {
              if (locked) return;
              var raw = String(numInput.value || '').trim();
              if (!raw) { showMsg(L.frc_empty || 'Enter an answer first.'); numInput.focus(); return; }
              showMsg('');
              if (isCheck) {
                var r = ctx.answer(raw);
                if (r === 'recorded' || r === 'correct' || r === 'missed') {
                  locked = true; submitBtn.disabled = true; numInput.readOnly = true; paintRamp();
                }
                return;
              }
              var g = Number(raw);
              var w = Number(String(item.answer || '').trim());
              var rawTol = item && item.tolerance;
              var tol = (rawTol !== null && rawTol !== '' && rawTol !== undefined && typeof rawTol !== 'boolean' && isFinite(Number(rawTol)) && Number(rawTol) >= 0) ? Number(rawTol) : 0.05;
              var ok = isFinite(g) && isFinite(w) ? Math.abs(g - w) <= tol : raw.toLowerCase() === String(item.answer || '').trim().toLowerCase();
              if (!ok && typeof ctx.support === 'function') ctx.support('diag_forces_torque');
              var out = ctx.answer(raw, ok, {
                correctText: L.frc_right || 'Correct calculation.',
                retryText: L.frc_retry || 'Check IMA = length / height and Effort = load / IMA.',
                missedText: fmt(L.frc_missed || 'Expected result: {answer}.', { answer: item.answer + (item.unit ? ' ' + item.unit : '') }),
              });
              if (out === 'correct' || out === 'missed') {
                locked = true; submitBtn.disabled = true; numInput.readOnly = true; paintRamp();
              }
            },
          },
          text: isCheck ? (L.frc_submit || 'Submit work') : (L.frc_check || 'Check work'),
        });
        qWrap.appendChild(el('div', { class: 'row stem-num-row' }, [
          el('label', { for: inpId, class: 'stem-num-label', text: 'Your answer' + (item.unit ? ' (' + item.unit + ')' : '') }),
          numInput,
          submitBtn,
        ]));
      }
      paintRamp();
    }

    root.appendChild(promptEl);
    var frcToolBtns = [];
    if (hintBtn) frcToolBtns.push(hintBtn);
    if (exBtn) frcToolBtns.push(exBtn);
    if (frcToolBtns.length) root.appendChild(el('div', { class: 'row stem-tools-row' }, frcToolBtns));
    if (hintBox) root.appendChild(hintBox);
    if (exBox) root.appendChild(exBox);
    root.appendChild(stage);
    root.appendChild(readout);
    if (qWrap.childNodes.length) root.appendChild(qWrap);
    if (controlsBar.childNodes.length) root.appendChild(controlsBar);
    root.appendChild(localNote);

    return {
      reveal: function () {
        locked = true;
        if (submitBtn) submitBtn.disabled = true;
        if (numInput) numInput.readOnly = true;
        mcButtons.forEach(function (b) { b.disabled = true; });
        repaint();
      },
    };
  }

  function scoreStemForcesLever(item, answer, response) {
    var want = String(answer == null ? '' : answer).trim().toLowerCase();
    var got = String(response == null ? '' : response).trim();
    if (!want || !got) return { correct: false, digitsCorrect: null, digitsPossible: null };
    if (want === 'balance' || want === 'left_heavy' || want === 'right_heavy') {
      var m = /l\s*=\s*(\d+)\s*x\s*(\d+)\s*;\s*r\s*=\s*(\d+)\s*x\s*(\d+)/i.exec(got);
      if (!m) return { correct: false, digitsCorrect: null, digitsPossible: null };
      var lT = Number(m[1]) * Number(m[2]);
      var rT = Number(m[3]) * Number(m[4]);
      var ok = want === 'left_heavy' ? (lT > rT) : want === 'right_heavy' ? (rT > lT) : (lT > 0 && lT === rT);
      return { correct: ok, digitsCorrect: null, digitsPossible: null };
    }
    if (item && item.questionKind !== 'mc') {
      var g = Number(got);
      var w = Number(want);
      if (isFinite(g) && isFinite(w)) {
        var rawTol = item.tolerance;
        var tol = (rawTol !== null && rawTol !== '' && rawTol !== undefined && typeof rawTol !== 'boolean' && isFinite(Number(rawTol)) && Number(rawTol) >= 0) ? Number(rawTol) : 0.05;
        return { correct: Math.abs(g - w) <= tol, digitsCorrect: null, digitsPossible: null };
      }
    }
    var gotLc = got.toLowerCase();
    if (gotLc === want) return { correct: true, digitsCorrect: null, digitsPossible: null };
    if (gotLc.indexOf('h:') === 0) {
      var f = function (s, seed) {
        var h = seed >>> 0;
        for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
        return ('00000000' + h.toString(16)).slice(-8);
      };
      return { correct: gotLc === ('h:' + f(want, 2166136261) + f('s2|' + want, 3735928559)), digitsCorrect: null, digitsPossible: null };
    }
    return { correct: false, digitsCorrect: null, digitsPossible: null };
  }

  // ---------------------------------------------------------------------------
  // Check-Mode Prepare Hooks (zero plain-text answer leakage!)
  // ---------------------------------------------------------------------------
  function prepareStemCircuitCheck(raw) {
    var r = raw && typeof raw === 'object' ? raw : {};
    var ans = str(r.answer, 120);
    if (!ans) return { item: null, missing: ['answer'] };
    return {
      item: {
        id: str(r.id, 40) || 'cir-1',
        word: str(r.word || 'Circuit Item', 60),
        prompt: str(r.prompt, 240),
        topology: r.topology === 'parallel' ? 'parallel' : 'series',
        voltage: Math.max(1, Math.min(24, Number(r.voltage) || 6)),
        switches: clone(Array.isArray(r.switches) ? r.switches : []),
        bulbs: clone(Array.isArray(r.bulbs) ? r.bulbs : []),
        questionKind: r.questionKind === 'mc' ? 'mc' : 'numeric',
        unit: str(r.unit, 20),
        choices: shuffleStemChoices(r.choices, (str(r.id, 40) || 'cir-1') + ':cir-check'),
        tolerance: (r.tolerance !== null && r.tolerance !== '' && r.tolerance !== undefined && typeof r.tolerance !== 'boolean' && isFinite(Number(r.tolerance)) && Number(r.tolerance) >= 0) ? Number(r.tolerance) : 0.05,
        answer: ans,
      },
    };
  }

  function prepareStemDataCheck(raw) {
    var r = raw && typeof raw === 'object' ? raw : {};
    var ans = str(r.answer, 120);
    if (!ans) return { item: null, missing: ['answer'] };
    return {
      item: {
        id: str(r.id, 40) || 'dat-1',
        word: str(r.word || 'Data Item', 60),
        prompt: str(r.prompt, 240),
        datasetTitle: str(r.datasetTitle, 80),
        groupCol: str(r.groupCol, 36),
        labelCol: str(r.labelCol, 36) || 'Trial',
        valueCol: str(r.valueCol, 36),
        unit: str(r.unit, 20),
        rows: clone(Array.isArray(r.rows) ? r.rows : []),
        questionKind: r.questionKind === 'mc' ? 'mc' : 'numeric',
        choices: shuffleStemChoices(r.choices, (str(r.id, 40) || 'dat-1') + ':dat-check'),
        tolerance: (r.tolerance !== null && r.tolerance !== '' && r.tolerance !== undefined && typeof r.tolerance !== 'boolean' && isFinite(Number(r.tolerance)) && Number(r.tolerance) >= 0) ? Number(r.tolerance) : 0.1,
        answer: ans,
      },
    };
  }

  function prepareStemGeometryCheck(raw) {
    var r = raw && typeof raw === 'object' ? raw : {};
    var geoMode = r.geoMode === 'dims' ? 'dims' : r.geoMode === 'angle' ? 'angle' : 'tiles';
    var answer = '';
    if (geoMode === 'tiles' || geoMode === 'dims') {
      var tA = r.targetArea != null && r.targetArea !== '' ? Number(r.targetArea) : NaN;
      var tP = r.targetPerimeter != null && r.targetPerimeter !== '' ? Number(r.targetPerimeter) : NaN;
      if (r.targetType === 'area_and_perimeter') {
        if (!isFinite(tA) || !isFinite(tP)) return { item: null, missing: ['target'] };
        answer = 'area:' + tA + ',perim:' + tP;
      } else if (r.targetType === 'perimeter') {
        if (!isFinite(tP)) return { item: null, missing: ['target'] };
        answer = 'perim:' + tP;
      } else {
        if (!isFinite(tA)) return { item: null, missing: ['target'] };
        answer = 'area:' + tA;
      }
    } else if (r.targetType === 'build_angle') {
      var tD = r.targetDeg != null && r.targetDeg !== '' ? Number(r.targetDeg) : NaN;
      if (!isFinite(tD)) return { item: null, missing: ['target'] };
      answer = 'deg=' + tD;
    } else {
      answer = str(r.answer || classifyAngleDeg(r.angleDeg), 20).toLowerCase();
    }
    if (!answer) return { item: null, missing: ['target'] };
    return {
      item: {
        id: str(r.id, 40) || 'geo-1',
        word: str(r.word || 'Geometry Item', 60),
        prompt: str(r.prompt, 240),
        geoMode: geoMode,
        rows: Number(r.rows) || 5,
        cols: Number(r.cols) || 6,
        shape: r.shape === 'triangle' ? 'triangle' : 'rectangle',
        startBase: Number(r.startBase) || 4,
        startHeight: Number(r.startHeight) || 4,
        maxDim: Number(r.maxDim) || 10,
        targetType: str(r.targetType, 30),
        requireContiguous: r.requireContiguous !== false,
        angleDeg: Number(r.angleDeg) || 45,
        startDeg: Number(r.startDeg) || 30,
        answer: answer,
      },
    };
  }

  function prepareStemForcesLeverCheck(raw) {
    var r = raw && typeof raw === 'object' ? raw : {};
    var machineMode = r.machineMode === 'ramp' ? 'ramp' : 'lever';
    if (machineMode === 'lever') {
      var target = str(r.targetType || 'balance', 20).toLowerCase();
      if (target !== 'left_heavy' && target !== 'right_heavy') target = 'balance';
      return {
        item: {
          id: str(r.id, 40) || 'frc-1',
          word: str(r.word || 'Lever Balance Item', 60),
          prompt: str(r.prompt, 240),
          machineMode: 'lever',
          leftMass: Math.max(1, Math.min(10, Math.round(Number(r.leftMass) || 6))),
          leftDist: Math.max(1, Math.min(4, Math.round(Number(r.leftDist) || 2))),
          leftLocked: r.leftLocked !== false,
          leftMassLocked: r.leftMassLocked === true,
          leftDistLocked: r.leftDistLocked === true,
          rightMass: Math.max(1, Math.min(10, Math.round(Number(r.rightMass) || 2))),
          rightDist: Math.max(1, Math.min(4, Math.round(Number(r.rightDist) || 2))),
          rightLocked: r.rightLocked === true,
          rightMassLocked: r.rightMassLocked === true,
          rightDistLocked: r.rightDistLocked === true,
          answer: target,
        },
      };
    }
    var ans = str(r.answer, 120);
    if (!ans) return { item: null, missing: ['answer'] };
    return {
      item: {
        id: str(r.id, 40) || 'frc-r1',
        word: str(r.word || 'Inclined Plane Item', 60),
        prompt: str(r.prompt, 240),
        machineMode: 'ramp',
        startLength: Math.max(2, Math.min(12, Math.round(Number(r.startLength) || 4))),
        startHeight: Math.max(1, Math.min(6, Math.round(Number(r.startHeight) || 2))),
        loadForce: Math.max(4, Math.min(120, Math.round(Number(r.loadForce) || 24))),
        questionKind: r.questionKind === 'mc' ? 'mc' : 'numeric',
        unit: str(r.unit, 20),
        choices: shuffleStemChoices(r.choices, (str(r.id, 40) || 'frc-r1') + ':frc-check'),
        tolerance: (r.tolerance !== null && r.tolerance !== '' && r.tolerance !== undefined && typeof r.tolerance !== 'boolean' && isFinite(Number(r.tolerance)) && Number(r.tolerance) >= 0) ? Number(r.tolerance) : 0.05,
        answer: ans,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Student Extra CSS (inherits all student themes cleanly; zero external URLs)
  // ---------------------------------------------------------------------------
  var EXTRA_CSS = [
    '.stem-prompt{font-size:1.12rem;font-weight:700;margin:0 0 10px;line-height:1.35}',
    '.stem-h3{margin:0 0 8px;font-size:1rem;line-height:1.3}',
    '.stem-tools-row,.stem-bar{margin:8px 0;align-items:center}',
    '.stem-bar-lbl{font-size:.82rem;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin-inline-end:2px}',
    '.stem-actions{margin-top:14px}',
    '.stem-btn-sm{min-height:44px;min-width:44px;padding:6px 12px;font-size:.92rem;border-radius:10px}',
    '.stem-btn-sm[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}',
    '.stem-btn-sm:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.stem-hint{margin:6px 0 12px;padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:var(--soft)}',
    '.stem-example{margin:6px 0 12px;padding:10px 14px;border-radius:12px;border:1px dashed var(--accent);background:var(--card);font-size:.94rem;line-height:1.45}',
    '.stem-readout{margin:10px 0;padding:10px 14px;border-radius:12px;border:1.5px solid var(--accent);background:var(--soft);font-weight:700;font-size:.95rem}',
    '.stem-question{margin-top:12px}',
    '.stem-num-row{align-items:center}',
    '.stem-num-label{font-weight:700}',
    '.stem-num-input{font:inherit;min-height:44px;width:9rem;padding:6px 10px;border-radius:10px;border:2px solid var(--line);background:var(--card);color:var(--ink)}',
    '.stem-num-input:focus-visible{border-color:var(--accent)}',
    '.stem-mc-list{display:flex;flex-direction:column;gap:8px}',
    '.stem-mc-btn{min-height:46px;padding:10px 14px;text-align:start;background:var(--card);border:2px solid var(--line);border-radius:12px;font-weight:600}',
    '.stem-mc-btn.is-right{border-color:var(--ok);background:var(--ok-bg);color:var(--ok)}',
    '.stem-mc-btn.is-tried{border-style:dashed;border-color:var(--warn);background:var(--warn-bg);color:var(--warn)}',
    // Circuit Lab
    '.cir-board{padding:14px;border-radius:14px;border:2px dashed var(--line);background:var(--bg);display:flex;flex-direction:column;gap:12px}',
    '.cir-board.is-closed{border-style:solid;border-color:var(--accent)}',
    '.cir-rail{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding-bottom:8px;border-bottom:2px solid var(--line)}',
    '.cir-battery{font-weight:700}',
    '.cir-loop-badge{padding:3px 10px;border-radius:999px;font-size:.84rem;font-weight:700;border:1px solid var(--line)}',
    '.cir-loop-badge.is-on{background:var(--ok-bg);color:var(--ok);border-color:var(--ok)}',
    '.cir-loop-badge.is-off{background:var(--warn-bg);color:var(--warn);border-color:var(--warn)}',
    '.cir-switches{display:flex;flex-wrap:wrap;gap:8px}',
    '.cir-sw{min-height:44px;padding:8px 14px;border-radius:10px;font-weight:700}',
    '.cir-sw.is-closed{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);outline:none}',
    '.cir-sw:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.cir-bulbs{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}',
    '.cir-wires{display:flex;align-items:stretch;gap:0;padding:8px 10px;border-radius:10px;background:var(--card);border:1px solid var(--line)}',
    '.cir-series-loop{flex:1;min-height:36px;border:3px dashed var(--line);border-radius:10px;display:flex;align-items:center;justify-content:center;padding:4px 10px;font-size:.82rem;font-weight:700;color:var(--muted)}',
    '.cir-series-loop.is-flow{border-style:solid;border-color:var(--ok);background:var(--ok-bg);color:var(--ok)}',
    '.cir-bus{width:6px;border-radius:4px;background:var(--line);flex:0 0 auto}',
    '.cir-wires.is-closed .cir-bus{background:var(--accent)}',
    '.cir-branches{flex:1;display:flex;flex-direction:column;gap:8px;padding:4px 0}',
    '.cir-branch-trace{display:flex;align-items:center;gap:6px}',
    '.cir-branch-line{flex:1;height:3px;border-top:3px dashed var(--line)}',
    '.cir-branch-trace.is-branch-on .cir-branch-line{border-top-style:solid;border-top-color:var(--ok)}',
    '.cir-branch-tag{font-size:.78rem;font-weight:700;padding:2px 8px;border-radius:999px;border:1px solid var(--line);color:var(--muted);background:var(--bg);white-space:nowrap}',
    '.cir-branch-trace.is-branch-on .cir-branch-tag{border-color:var(--ok);background:var(--ok-bg);color:var(--ok)}',
    '.cir-bulb{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;border:2px solid var(--line);background:var(--card)}',
    '.cir-bulb.is-lit,.cir-bulb.is-bright{border-color:var(--ok);background:var(--ok-bg)}',
    '.cir-bulb.is-dim{border-style:dashed;border-color:var(--accent);background:var(--soft)}',
    '.cir-lamp{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;border:2px solid currentColor;font-weight:700}',
    '.cir-bulb-state{font-size:.88rem;font-weight:700}',
    // Data Explorer
    '.dat-stage{padding:12px 14px;border-radius:14px;border:1.5px solid var(--line);background:var(--bg)}',
    '.dat-bars{display:flex;flex-direction:column;gap:8px}',
    '.dat-bar-row{display:grid;grid-template-columns:minmax(90px,140px) 1fr auto;gap:8px;align-items:center;font-size:.9rem}',
    '@media (max-width:520px){.dat-bar-row{grid-template-columns:1fr auto;gap:4px 8px}.dat-bar-val{grid-column:2;grid-row:1;justify-self:end}.dat-bar-track{grid-column:1 / -1;grid-row:2;height:18px}}',
    '.dat-bar-track{display:block;height:22px;border-radius:6px;background:var(--card);border:1px solid var(--line);overflow:hidden}',
    '.dat-bar-fill{display:block;height:100%;background:var(--accent)}',
    '.dat-bar-val{font-weight:700;font-variant-numeric:tabular-nums}',
    '.dat-dot-plot{padding:8px 0}',
    '.dat-dot-track{position:relative;height:66px;border-radius:10px;border:1px solid var(--line);background:var(--card);margin:6px 0}',
    '.dat-range-band{position:absolute;top:29px;height:8px;background:var(--soft);border:1px solid var(--accent);border-radius:999px}',
    '.dat-med-mark{position:absolute;top:6px;bottom:6px;width:3px;margin-left:-1.5px;background:var(--ok)}',
    '.dat-dot{position:absolute;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--accent);border:2px solid var(--card)}',
    '.dat-axis{display:flex;justify-content:space-between;font-size:.85rem;color:var(--muted);font-weight:700}',
    '.dat-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(95px,1fr));gap:8px;margin:10px 0;padding:0}',
    '.dat-stat-cell{padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--card)}',
    '.dat-stat-cell dt{font-size:.78rem;color:var(--muted);font-weight:700;text-transform:uppercase}',
    '.dat-stat-cell dd{margin:2px 0 0;font-weight:700;font-size:1rem}',
    // Geometry Lab
    '.geo-stage{padding:16px;border-radius:14px;border:1.5px solid var(--line);background:var(--bg);display:flex;flex-direction:column;align-items:center}',
    '.geo-grid{display:grid;gap:5px;width:100%;max-width:360px;margin:0 auto}',
    '@media (max-width:420px){.geo-grid{gap:4px}}',
    '.geo-tile{aspect-ratio:1/1;min-height:40px;min-width:0;width:100%;padding:0;border-radius:6px;border:1.5px solid var(--line);background:var(--card)}',
    '.geo-tile.is-shaded{background:var(--accent);border-color:var(--accent);box-shadow:inset 0 0 0 3px var(--card)}',
    '.geo-tile.is-edge-t{border-top:4px solid var(--ink)}',
    '.geo-tile.is-edge-b{border-bottom:4px solid var(--ink)}',
    '.geo-tile.is-edge-l{border-left:4px solid var(--ink)}',
    '.geo-tile.is-edge-r{border-right:4px solid var(--ink)}',
    '.geo-contig-note{margin:10px 0 0;padding:8px 12px;border-radius:10px;border:1.5px dashed var(--warn);background:var(--warn-bg);color:var(--warn);font-size:.9rem;font-weight:700;text-align:center}',
    '.geo-contig-note[hidden]{display:none}',
    '.geo-dims-visual{margin:8px 0 12px;display:flex;flex-direction:column;align-items:center;gap:8px}',
    '.geo-shape{border:2px solid var(--accent);background-color:var(--soft);background-image:linear-gradient(to right,var(--line) 1px,transparent 1px),linear-gradient(to bottom,var(--line) 1px,transparent 1px);background-size:22px 22px;max-width:100%}',
    '.geo-shape-triangle{clip-path:polygon(0 100%,100% 100%,0 0);background-color:var(--accent);background-image:linear-gradient(to right,rgba(255,255,255,.28) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.28) 1px,transparent 1px);background-size:22px 22px}',
    '.geo-steppers{display:flex;flex-wrap:wrap;gap:12px;margin-top:8px}',
    '.geo-step-row{display:flex;align-items:center;gap:8px}',
    '.geo-step-name{font-weight:700;min-width:5.5rem}',
    '.geo-angle-stage{position:relative;width:100%;max-width:320px;height:176px;margin:8px 0 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);overflow:hidden}',
    '.geo-angle-stage::before{content:"";position:absolute;left:50%;bottom:30px;width:168px;height:84px;margin-left:-84px;border:1.5px dashed var(--line);border-bottom:0;border-radius:168px 168px 0 0;pointer-events:none}',
    '.geo-ray-base{position:absolute;left:50%;bottom:30px;width:108px;height:4px;background:var(--ink);border-radius:2px}',
    '.geo-ref-90{position:absolute;left:50%;bottom:32px;width:22px;height:22px;border-top:2px dashed var(--muted);border-right:2px dashed var(--muted);opacity:.65;pointer-events:none}',
    '.geo-ray-top{position:absolute;left:50%;bottom:30px;width:108px;height:4px;background:var(--accent);border-radius:2px;transform-origin:0 50%}',
    '.geo-vertex{position:absolute;left:calc(50% - 7px);bottom:25px;width:14px;height:14px;border-radius:50%;background:var(--ink)}',
    '.geo-deg-badge{position:absolute;right:10px;top:10px;padding:3px 10px;border-radius:999px;background:var(--soft);border:1px solid var(--accent);font-weight:700;font-size:.9rem}',
    // Balanced Forces & Simple Machines Lab
    '.frc-stage{padding:14px;border-radius:14px;border:1.5px solid var(--line);background:var(--bg);display:flex;flex-direction:column;gap:12px}',
    '.frc-lever-visual{position:relative;display:flex;flex-direction:column;align-items:center;padding:34px 8px 14px;border-radius:12px;border:1px solid var(--line);background:var(--card);overflow:hidden}',
    '.frc-beam{position:relative;display:flex;align-items:flex-end;justify-content:space-between;width:100%;max-width:440px;min-height:66px;border-bottom:6px solid var(--ink);border-radius:3px;transform-origin:50% 100%;transition:transform .2s ease}',
    '.frc-beam.is-balanced{border-bottom-color:var(--ok)}',
    '.frc-beam-half{flex:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;align-items:end;padding:0 4px}',
    '.frc-pivot-dot{width:12px;height:12px;border-radius:50%;background:var(--accent);margin-bottom:-9px;flex:none}',
    '.frc-slot{display:flex;flex-direction:column;align-items:center;gap:4px;padding-bottom:4px}',
    '.frc-slot-empty{height:30px}',
    '.frc-weight{display:inline-flex;align-items:center;justify-content:center;min-width:30px;height:30px;padding:0 6px;border-radius:8px;background:var(--accent);color:var(--accent-ink);font-weight:800;font-size:.9rem;border:2px solid var(--ink)}',
    '.frc-slot-num{font-size:.76rem;font-weight:700;color:var(--muted)}',
    '.frc-fulcrum{width:34px;height:24px;background:var(--accent);clip-path:polygon(50% 0,100% 100%,0 100%);margin-top:2px}',
    '.frc-base{width:120px;height:6px;border-radius:3px;background:var(--ink)}',
    '.frc-ctrl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}',
    '.frc-side-panel{padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);display:flex;flex-direction:column;gap:8px}',
    '.frc-ctrl-row{align-items:center;gap:6px;flex-wrap:wrap}',
    '.frc-ctrl-lbl{font-weight:700;font-size:.9rem;min-width:4.8rem}',
    '.frc-notch-btn{min-width:44px;min-height:44px;font-weight:700}',
    '.frc-ramp-visual{padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--card);display:flex;flex-direction:column;gap:10px}',
    '.frc-ramp-canvas{position:relative;width:100%;max-width:380px;height:132px;margin:0 auto;border-bottom:3px solid var(--ink);display:flex;align-items:flex-end;justify-content:flex-start}',
    '.frc-ramp-tri{background:var(--soft);border-right:3px solid var(--accent);border-bottom:0;clip-path:polygon(0 100%,100% 100%,100% 0);transition:width .18s ease,height .18s ease}',
    '.frc-crate{position:absolute;left:12px;bottom:8px;padding:4px 10px;border-radius:8px;background:var(--accent);color:var(--accent-ink);font-weight:800;font-size:.86rem;border:2px solid var(--ink)}',
    '.frc-ramp-dims{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;font-weight:700;font-size:.9rem}',
    '.frc-ramp-ctrls{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}',
    '.stem-cvd-btn[aria-pressed=true]{background:#0072B2;color:#ffffff;border-color:#0072B2;font-weight:700}',
    '[data-cvd-toggle="1"]:focus-visible,.stem-mc-btn:focus-visible,.geo-tile:focus-visible,.frc-notch-btn:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    // Okabe-Ito Colorblind-Friendly (CVD) Palette Overrides + Non-Color Stroke/Pattern Cues
    ':root[data-cvd-palette="okabe-ito"]{--accent:#0072B2;--accent-ink:#ffffff;--ok:#006B4E;--ok-bg:#E6F5F0;--warn:#D55E00;--warn-bg:#FDF0E6;--soft:#E8F3FA;--focus:#E69F00;--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7;--cvd-yellow:#F0E442}',
    ':root[data-cvd-palette="okabe-ito"] .cir-board.is-closed{border:3px solid #0072B2}',
    ':root[data-cvd-palette="okabe-ito"] .cir-loop-badge.is-on{border:2px solid #009E73;background:#E6F5F0;color:#006B4E}',
    ':root[data-cvd-palette="okabe-ito"] .cir-loop-badge.is-off{border:2px dashed #D55E00;background:#FDF0E6;color:#9A3E00}',
    ':root[data-cvd-palette="okabe-ito"] .cir-series-loop.is-flow{border:4px double #009E73;background:#E6F5F0;color:#006B4E}',
    ':root[data-cvd-palette="okabe-ito"] .cir-branch-trace.is-branch-on .cir-branch-line{border-top:4px solid #009E73}',
    ':root[data-cvd-palette="okabe-ito"] .cir-bulb.is-lit,:root[data-cvd-palette="okabe-ito"] .cir-bulb.is-bright{border:3px solid #009E73;background-color:#E6F5F0;background-image:repeating-linear-gradient(45deg,transparent,transparent 8px,rgba(0,158,115,.14) 8px,rgba(0,158,115,.14) 12px)}',
    ':root[data-cvd-palette="okabe-ito"] .cir-bulb.is-dim{border:3px dotted #E69F00;background-color:#FFF7E6;background-image:repeating-linear-gradient(-45deg,transparent,transparent 6px,rgba(230,159,0,.16) 6px,rgba(230,159,0,.16) 10px)}',
    ':root[data-cvd-palette="okabe-ito"] .dat-bar-fill{background-color:#0072B2;background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.24) 0,rgba(255,255,255,.24) 4px,transparent 4px,transparent 8px)}',
    ':root[data-cvd-palette="okabe-ito"] .dat-range-band{background:#E8F3FA;border:2px dashed #0072B2}',
    ':root[data-cvd-palette="okabe-ito"] .dat-med-mark{background:#D55E00;width:4px}',
    ':root[data-cvd-palette="okabe-ito"] .dat-dot{background:#0072B2;border:2px solid #000000;border-radius:3px;transform:rotate(45deg)}',
    ':root[data-cvd-palette="okabe-ito"] .geo-tile.is-shaded{background-color:#0072B2;border-color:#0072B2;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.24) 0,rgba(255,255,255,.24) 3px,transparent 3px,transparent 7px)}',
    ':root[data-cvd-palette="okabe-ito"] .geo-shape{border:3px solid #0072B2;background-color:#E8F3FA}',
    ':root[data-cvd-palette="okabe-ito"] .geo-shape-triangle{background-color:#0072B2;background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.28) 0,rgba(255,255,255,.28) 4px,transparent 4px,transparent 8px)}',
    ':root[data-cvd-palette="okabe-ito"] .geo-ray-top{background:#D55E00;height:5px}',
    ':root[data-cvd-palette="okabe-ito"] .geo-ref-90{border-top:2px dotted #0072B2;border-right:2px dotted #0072B2;opacity:1}',
    ':root[data-cvd-palette="okabe-ito"] .frc-beam.is-balanced{border-bottom:7px double #009E73}',
    ':root[data-cvd-palette="okabe-ito"] .frc-weight{background:#0072B2;color:#ffffff;border:2px solid #000000}',
    ':root[data-cvd-palette="okabe-ito"] .frc-fulcrum{background:#D55E00}',
    ':root[data-cvd-palette="okabe-ito"] .frc-ramp-tri{background-color:#E8F3FA;background-image:repeating-linear-gradient(45deg,rgba(0,114,178,.18) 0,rgba(0,114,178,.18) 4px,transparent 4px,transparent 9px);border-right:4px solid #0072B2}',
    ':root[data-cvd-palette="okabe-ito"] .frc-crate{background:#D55E00;color:#ffffff;border:2px solid #000000}',
    '@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto}.frc-beam,.frc-ramp-tri{transition:none}}',
    '@media (forced-colors:active){.geo-tile.is-shaded,.dat-bar-fill,.cir-sw.is-closed,.stem-btn-sm[aria-pressed=true],[data-read-aloud-btn][aria-pressed=true],[data-cvd-toggle="1"][aria-pressed=true],.stem-mc-btn.is-right,.frc-weight,.frc-crate,.frc-fulcrum{forced-color-adjust:none;border:2px solid Highlight;background:Highlight;color:HighlightText}.stem-mc-btn.is-tried{border:2px dashed CanvasText}}',
    '@media print{.stem-tools-row,.stem-actions,[data-read-aloud-btn],[data-cvd-toggle="1"]{display:none!important}}',
  ].join('\n');

  function stemReadAloudWrapper(origRender, dirKey) {
    return function (item, ctx) {
      var handle = origRender(item, ctx) || {};
      var wrappedHandle = handle;
      if (ctx && typeof ctx.readAloud === 'function') {
        var L = ctx.L || {};
        wrappedHandle = ctx.readAloud({
          handle: handle,
          btnClass: 'stem-btn-sm',
          toolsRow: '.stem-tools-row',
          rowClass: 'row stem-tools-row',
          anchorSelectors: ['.stem-prompt'],
          // 2026-11-30: getParts gives the parts getText joins, so Read aloud can play a recording of each part.
          getParts: function () {
            var parts = [];
            var add = function (s) {
              var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
              if (t && parts.indexOf(t) < 0) parts.push(t);
            };
            add(item && item.prompt);
            add(dirKey && L[dirKey]);
            return parts;
          },
          getText: function () {
            return this.getParts().map(function (p) { return /[.!?]$/.test(p) ? p : p + '.'; }).join(' ');
          },
          // 2026-11-29: the answer buttons of a multiple-choice question (and of the angle names), read after the
          // question in the order on screen. Each button shows its own number ("1. "), which the reader says for it.
          // A typed number has no choices. The lab's own buttons (switches, steppers, filters) are tools, not choices.
          getChoices: function () {
            var out = [];
            var list = ctx.root ? ctx.root.querySelectorAll('.stem-mc-btn') : [];
            for (var i = 0; i < list.length; i++) {
              if (list[i].closest && list[i].closest('[hidden]')) continue;
              out.push(String(list[i].textContent || '').replace(/\s+/g, ' ').trim().replace(/^\d+\.\s+/, ''));
            }
            return out;
          },
        });
      }
      if (ctx && ctx.root && typeof ctx.el === 'function' && !ctx.root.querySelector('[data-cvd-toggle="1"]')) {
        var doc = ctx.root.ownerDocument || (typeof document !== 'undefined' ? document : null);
        var docEl = doc && doc.documentElement ? doc.documentElement : null;
        var toolsRow = ctx.root.querySelector('.stem-tools-row');
        if (!toolsRow) {
          toolsRow = ctx.el('div', { class: 'row stem-tools-row' });
          var promptNode = ctx.root.querySelector('.stem-prompt');
          if (promptNode && promptNode.parentNode) {
            promptNode.parentNode.insertBefore(toolsRow, promptNode.nextSibling);
          } else {
            ctx.root.insertBefore(toolsRow, ctx.root.firstChild);
          }
        }
        var isOn = !!(docEl && docEl.getAttribute('data-cvd-palette') === 'okabe-ito');
        var cvdBtn = ctx.el('button', {
          type: 'button',
          class: 'stem-btn-sm stem-cvd-btn',
          'data-cvd-toggle': '1',
          'aria-pressed': isOn ? 'true' : 'false',
          text: isOn ? 'Colorblind palette: On' : 'Colorblind palette',
          on: {
            click: function () {
              var next = !(docEl && docEl.getAttribute('data-cvd-palette') === 'okabe-ito');
              if (docEl) {
                if (next) docEl.setAttribute('data-cvd-palette', 'okabe-ito');
                else docEl.removeAttribute('data-cvd-palette');
              }
              cvdBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
              cvdBtn.textContent = next ? 'Colorblind palette: On' : 'Colorblind palette';
              var msg = next
                ? 'Okabe-Ito colorblind palette turned on.'
                : 'Okabe-Ito colorblind palette turned off.';
              if (typeof ctx.announce === 'function') ctx.announce(msg);
              else if (doc) {
                var liveNode = doc.getElementById('live');
                if (liveNode) liveNode.textContent = msg;
              }
            },
          },
        });
        toolsRow.appendChild(cvdBtn);
      }
      return wrappedHandle;
    };
  }

  function wrapStemRender(origRender, dirKey) {
    var wrapped = function (item, ctx) {
      return stemReadAloudWrapper(origRender, dirKey)(item, ctx);
    };
    var src = '(' + stemReadAloudWrapper.toString() + ')(' + origRender.toString() + ',' + JSON.stringify(dirKey) + ')';
    wrapped.toString = function () { return src; };
    return wrapped;
  }

  var ADAPTERS = {
    stem_circuit: {
      title: 'Circuit Lab',
      labels: CIRCUIT_LABELS,
      render: wrapStemRender(renderStemCircuit, 'stem_circuit_directions'),
      prepare: prepareStemCircuitCheck,
      score: scoreStemCircuit,
    },
    stem_data_explorer: {
      title: 'Data & Graph Explorer',
      labels: DATA_LABELS,
      render: wrapStemRender(renderStemDataExplorer, 'stem_data_explorer_directions'),
      prepare: prepareStemDataCheck,
      score: scoreStemData,
    },
    stem_geometry_grid: {
      title: 'Geometry Lab',
      labels: GEOMETRY_LABELS,
      render: wrapStemRender(renderStemGeometry, 'stem_geometry_grid_directions'),
      prepare: prepareStemGeometryCheck,
      score: scoreStemGeometry,
    },
    stem_forces_lever: {
      title: 'Forces & Simple Machines Lab',
      labels: FORCES_LABELS,
      render: wrapStemRender(renderStemForcesLever, 'stem_forces_lever_directions'),
      prepare: prepareStemForcesLeverCheck,
      score: scoreStemForcesLever,
    },
  };

  // ---------------------------------------------------------------------------
  // Lesson / Packet Builder + Reopen Reader
  // ---------------------------------------------------------------------------
  function resolveLoader(explicit) {
    if (explicit && typeof explicit.buildHtml === 'function') return explicit;
    if (root.AlloWordSoundsTakeHome && typeof root.AlloWordSoundsTakeHome.buildHtml === 'function') {
      return root.AlloWordSoundsTakeHome;
    }
    throw new Error('AlloWordSoundsTakeHome loader is required.');
  }

  function starters() {
    return STARTER_LABS.map(clone);
  }

  function starterById(id) {
    for (var i = 0; i < STARTER_LABS.length; i++) {
      if (STARTER_LABS[i].id === id) return clone(STARTER_LABS[i]);
    }
    return null;
  }

  function hydrateDataItems(rawItems, datasetCsv, datasetTitle, unit) {
    var parsed = datasetCsv ? parseCsvDataset(datasetCsv) : null;
    return (Array.isArray(rawItems) ? rawItems : []).map(function (it, idx) {
      var copy = clone(it);
      copy.id = str(copy.id, 40) || ('dat-' + (idx + 1));
      if (parsed && parsed.rows.length) {
        copy.rows = clone(parsed.rows);
        copy.groupCol = parsed.groupCol;
        copy.labelCol = parsed.labelCol;
        copy.valueCol = parsed.valueCol;
      }
      if (datasetTitle && !copy.datasetTitle) copy.datasetTitle = str(datasetTitle, 80);
      if (unit && !copy.unit) copy.unit = str(unit, 20);
      return copy;
    });
  }

  function shuffleStemChoices(choices, seedText) {
    var list = Array.isArray(choices) ? choices.map(function (c) { return str(c, 120); }).filter(Boolean) : [];
    if (list.length < 2) return list;
    var out = list.slice();
    var st = parseInt(fnv1a(String(seedText || 'stem')), 16) >>> 0;
    if (!st) st = 1;
    var next = function () {
      st = (Math.imul(st, 1664525) + 1013904223) >>> 0;
      return st / 4294967296;
    };
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(next() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    if (out[0] === list[0]) out.push(out.shift());
    return out;
  }

  function lessonFromStemLab(input) {
    var cfg = input && typeof input === 'object' ? input : {};
    var activity = ACTIVITY_IDS.indexOf(cfg.activity) >= 0 ? cfg.activity : 'stem_circuit';
    var mode = cfg.mode === 'probe' || cfg.mode === 'check' ? 'probe' : 'practice';
    var items = Array.isArray(cfg.items) ? clone(cfg.items) : [];
    if (mode !== 'probe') {
      items.forEach(function (it, idx) {
        if (it && it.questionKind === 'mc' && Array.isArray(it.choices) && it.choices.length >= 2) {
          it.choices = shuffleStemChoices(it.choices, (it.id || (activity + '-' + (idx + 1))) + ':prac');
        }
      });
    }
    if (activity === 'stem_data_explorer') {
      items = hydrateDataItems(items, cfg.datasetCsv, cfg.datasetTitle || cfg.title, cfg.unit);
      if (items.some(function (it) { return !Array.isArray(it.rows) || !it.rows.length; })) {
        throw new Error('Data & Graph Explorer needs a valid CSV dataset with at least 1 numeric row.');
      }
    }
    if (!items.length) throw new Error('At least one STEM lab item is required.');

    var defaultTitles = {
      stem_circuit: 'Simple Circuit Lab',
      stem_data_explorer: 'Data & Graph Explorer',
      stem_geometry_grid: 'Geometry Lab',
      stem_forces_lever: 'Forces and Simple Machines Lab',
    };
    var title = str(cfg.title || defaultTitles[activity], 80);
    var homeLanguages = Array.isArray(cfg.homeLanguages)
      ? cfg.homeLanguages.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(Boolean).slice(0, 14)
      : [];
    var bilingualGlossary = cfg.bilingualGlossary && typeof cfg.bilingualGlossary === 'object' && !Array.isArray(cfg.bilingualGlossary)
      ? clone(cfg.bilingualGlossary)
      : {};
    var hasGlossary = Object.keys(bilingualGlossary).length > 0;
    var adaptiveOn = mode === 'practice' && cfg.adaptiveScaffold === true;

    var basis = JSON.stringify({
      v: VERSION,
      activity: activity,
      mode: mode,
      title: title,
      items: items,
      homeLanguages: homeLanguages,
      bilingualGlossary: bilingualGlossary,
      stationMode: !!cfg.stationMode,
      adaptiveScaffold: adaptiveOn,
      form: mode === 'probe' ? str(cfg.form || 'Form A', 40) : '',
      timeLimitS: mode === 'probe' && Number(cfg.timeLimitS) > 0 ? Math.round(Number(cfg.timeLimitS)) : null,
    });
    var rev = 's' + fnv1a(basis);
    var lessonId = slug(title, 36) + '-' + activity.replace(/^stem_/, '') + '-' + rev.slice(0, 5);

    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: lessonId,
      revision: rev,
      title: title,
      language: 'en',
      mode: mode,
      blocks: [{ activity: activity, items: items }],
      activityTitles: {},
      audio: {},
      images: {},
      feedback: { correct: [], retry: null },
      goDeeper: resolveGoDeeper(activity, cfg.goDeeper),
    };
    lesson.activityTitles[activity] = ADAPTERS[activity].title;
    if (mode === 'probe') {
      lesson.form = str(cfg.form || 'Form A', 40);
      lesson.timeLimitS = Number(cfg.timeLimitS) > 0 ? Math.round(Number(cfg.timeLimitS)) : null;
      lesson.check = {
        measure: activity,
        scoreUnit: 'items_correct',
        allowSkip: true,
        scoringVersion: 1,
        formVersion: 1,
      };
      if (cfg.allowReadAloudInCheck === true) {
        lesson.check.readAloudAccommodation = true;
        lesson.readAloud = true;
      } else if (cfg.allowReadAloudInCheck === false) {
        lesson.readAloud = false;
      }
    }
    if (adaptiveOn) {
      lesson.adaptiveScaffold = true;
      if (Array.isArray(cfg.stretchItems) && cfg.stretchItems.length) {
        lesson.stretchItems = clone(cfg.stretchItems);
      }
    }
    if (homeLanguages.length) lesson.homeLanguages = homeLanguages;
    if (lesson.mode !== 'probe' && hasGlossary) lesson.bilingualGlossary = bilingualGlossary;
    if (cfg.stationMode === true) lesson.stationMode = true;
    return lesson;
  }

  function buildStemLabPacket(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = resolveLoader(opts.loader);
    var lesson = opts.lesson && Array.isArray(opts.lesson.blocks) ? clone(opts.lesson) : lessonFromStemLab(opts);
    var isProbe = lesson.mode === 'probe';
    if (isProbe) {
      if (opts.allowReadAloudInCheck === true) {
        lesson.check = Object.assign({}, lesson.check || {}, { readAloudAccommodation: true });
        lesson.readAloud = true;
      } else if (opts.allowReadAloudInCheck === false) {
        if (lesson.check) delete lesson.check.readAloudAccommodation;
        lesson.readAloud = false;
      }
    }
    var readAloudOn = !isProbe
      ? true
      : (opts.allowReadAloudInCheck === true || (opts.allowReadAloudInCheck !== false && lesson.readAloud !== false));

    if (isProbe && lesson.bilingualGlossary) delete lesson.bilingualGlossary;
    var rawLangs = opts.homeLanguages != null ? opts.homeLanguages : lesson.homeLanguages;
    var hasLangs = Array.isArray(rawLangs) ? rawLangs.length > 0 : !!(typeof rawLangs === 'string' && rawLangs.trim());
    var rawGloss = isProbe ? null : (opts.bilingualGlossary != null ? opts.bilingualGlossary : lesson.bilingualGlossary);
    var hasGloss = !isProbe && !!(rawGloss && typeof rawGloss === 'object' && Object.keys(rawGloss).length > 0);

    var buildOpts = {
      extraAdapters: isProbe ? undefined : ADAPTERS,
      adapters: isProbe ? ADAPTERS : undefined,
      core: isProbe ? { soundAnswerMatches: function () { return false; } } : undefined,
      readAloud: readAloudOn,
      // 2026-11-30: the recordings Read aloud can play (packets_read_aloud_stem_lab.js), unless the caller gives its own or false.
      readAloudClips: opts.readAloudClips !== undefined ? (opts.readAloudClips || null) : ((root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.stem_lab) || null),
      extraCss: EXTRA_CSS,
      title: opts.title || lesson.title,
      labels: opts.labels,
      teacherCode: opts.teacherCode,
      qrPublicKey: opts.qrPublicKey,
      qrCrypto: opts.qrCrypto,
      stationMode: opts.stationMode === true || lesson.stationMode === true,
      adaptiveScaffold: !isProbe && (opts.adaptiveScaffold === true || lesson.adaptiveScaffold === true),
      homeLanguages: hasLangs ? rawLangs : undefined,
      bilingualGlossary: hasGloss ? rawGloss : undefined,
      stationBilingual: opts.stationBilingual || root.AlloPacketStationBilingual,
    };

    var baseHtml = ensureLockdownCsp(loader.buildHtml(lesson, buildOpts));
    var cleanLearner = codeName(opts.learner || '');
    var html = cleanLearner ? withCodeName(baseHtml, cleanLearner) : baseHtml;
    var plain = fileName(lesson.title, lesson.mode, '');
    var name = fileName(lesson.title, lesson.mode, cleanLearner);
    var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(html).length : html.length;
    var activity = lesson.blocks[0] ? lesson.blocks[0].activity : 'stem_circuit';
    var itemCount = lesson.blocks.reduce(function (n, b) { return n + (Array.isArray(b.items) ? b.items.length : 0); }, 0);

    return {
      html: html,
      baseHtml: baseHtml,
      bytes: bytes,
      lesson: lesson,
      name: name,
      plain: plain,
      learner: cleanLearner,
      activity: activity,
      mode: isProbe ? 'probe' : 'practice',
      itemCount: itemCount,
      revision: lesson.revision,
      goDeeper: lesson.goDeeper ? clone(lesson.goDeeper) : null,
    };
  }

  function readStemLabPacket(input, verifyCore) {
    var verify = verifyCore || root.AlloPacketVerify;
    var fail = function (kind, why, page) {
      return { ok: false, kind: kind, why: why, page: page || null, notes: [] };
    };
    if (!verify || typeof verify.readParts !== 'function') {
      return fail('other', 'This page could not load the file reader. Load the page again.');
    }
    var parts = verify.readParts(input);
    if (parts.refused === 'too_big') return fail('other', 'This file is larger than 60 MB.');
    if (parts.refused === 'empty') return fail('other', 'This file is empty.');
    if (parts.refused) return fail('other', 'This browser could not read the file.');
    if (parts.kind === 'results') {
      return fail('results', 'This is a results file, not a STEM lab file. Add up results reads it.', { href: 'packets-results.html', name: 'Add up results' });
    }
    if (!parts.ok || !parts.lesson) {
      return fail('other', 'This is not a STEM lab file made with this page. Choose the .html file you saved in step 3.');
    }
    var lesson = parts.lesson;
    var manifest = parts.manifest || {};
    var blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
    if (!blocks.length || !blocks.every(function (b) { return b && ACTIVITY_IDS.indexOf(b.activity) >= 0; })) {
      return fail('other', 'This packet uses another activity type. Open it in the maker page that built it.', { href: 'packets.html', name: 'Packets home' });
    }
    var activity = blocks[0].activity;
    var mode = lesson.mode === 'probe' || (manifest.packet && manifest.packet.mode === 'check') ? 'probe' : 'practice';
    var notes = [];
    if (mode === 'probe') {
      notes.push('Check mode hides answers inside the file, so review each item answer before saving again.');
    }
    var teacherCode = !!(lesson.check && lesson.check.lock);
    if (teacherCode) {
      notes.push('A teacher code is not stored in plain text inside the file. Enter it again if needed.');
    }
    var homeLanguages = [];
    if (lesson.bilingual && Array.isArray(lesson.bilingual.codes)) {
      homeLanguages = lesson.bilingual.codes.map(function (c) { return String(c || '').toLowerCase(); }).filter(Boolean);
    } else if (Array.isArray(lesson.homeLanguages)) {
      homeLanguages = lesson.homeLanguages.slice();
    }
    var items = clone(blocks[0].items || []);
    var datasetCsv = '';
    if (activity === 'stem_data_explorer' && items[0] && Array.isArray(items[0].rows)) {
      datasetCsv = formatCsvDataset({
        groupCol: items[0].groupCol,
        labelCol: items[0].labelCol || 'Trial',
        valueCol: items[0].valueCol,
        rows: items[0].rows,
      });
    }
    var allowReadAloudInCheck = mode === 'probe'
      ? (lesson.readAloud !== false && !(lesson.check && lesson.check.readAloudAccommodation === false))
      : !!(lesson.check && lesson.check.readAloudAccommodation === true);
    var readAloud = mode === 'probe' ? allowReadAloudInCheck : (lesson.readAloud !== false);
    var bilingualGlossary = mode === 'probe'
      ? {}
      : (lesson.bilingual && lesson.bilingual.glossary && typeof lesson.bilingual.glossary === 'object'
        ? clone(lesson.bilingual.glossary)
        : (lesson.bilingualGlossary && typeof lesson.bilingualGlossary === 'object' ? clone(lesson.bilingualGlossary) : {}));
    return {
      ok: true,
      kind: 'stem_lab',
      title: str(lesson.title || manifest.title, 80),
      activity: activity,
      mode: mode,
      form: str(lesson.form, 40) || 'Form A',
      timeLimitS: lesson.timeLimitS != null ? Number(lesson.timeLimitS) : null,
      items: items,
      stretchItems: Array.isArray(lesson.stretchItems)
        ? clone(lesson.stretchItems)
        : (lesson.stretchItems && Array.isArray(lesson.stretchItems[activity]) ? clone(lesson.stretchItems[activity]) : []),
      datasetCsv: datasetCsv,
      adaptiveScaffold: !!lesson.adaptiveScaffold,
      readAloud: readAloud,
      allowReadAloudInCheck: allowReadAloudInCheck,
      homeLanguages: homeLanguages,
      bilingualGlossary: bilingualGlossary,
      goDeeper: lesson.goDeeper && typeof lesson.goDeeper === 'object' ? clone(lesson.goDeeper) : null,
      stationMode: lesson.stationMode === true || manifest.stationMode === true,
      qrPublicKey: (lesson.qr && typeof lesson.qr.k === 'string') ? lesson.qr.k : '',
      learner: codeName(manifest.learner || ''),
      teacherCode: teacherCode,
      notes: notes,
    };
  }

  var api = {
    VERSION: VERSION,
    ACTIVITY_IDS: ACTIVITY_IDS,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    starters: starters,
    starterById: starterById,
    goDeeperFor: goDeeperFor,
    solveCircuit: solveCircuit,
    parseCsvDataset: parseCsvDataset,
    formatCsvDataset: formatCsvDataset,
    computeDatasetStats: computeDatasetStats,
    evaluateTileGrid: evaluateTileGrid,
    classifyAngleDeg: classifyAngleDeg,
    evaluateLever: evaluateLever,
    evaluateRamp: evaluateRamp,
    lessonFromStemLab: lessonFromStemLab,
    buildStemLabPacket: buildStemLabPacket,
    readStemLabPacket: readStemLabPacket,
    codeName: codeName,
    withCodeName: withCodeName,
    fileName: fileName,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketStemLab = api;
})(typeof window !== 'undefined' ? window : globalThis);
