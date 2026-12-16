// AlloFlow Packets: On-Screen Math Word-Problem Schema & Bar-Model Direct Instruction Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// IES-aligned Schema-Based Instruction (Total, Compare/Difference, Change, Equal Groups) with pure-DOM SVG tape diagrams,
// Small-Group scoring (1-6 code names), delayed return after 2 problems, 2-day firm-up queue,
// standard alloflow-packet-result/1 CSV (activity: math_studio_worksheet), and zero-script printable SVG bar-model worksheet.
(function (root) {
  'use strict';

  var FIRMUP_KIND = 'alloflow-wordprob-firmup/1';
  var STORE_KEY = 'alloflow-wordprob-teach-firmup/1';
  var DEFAULT_MOVE_ON_DAYS = 2;
  var WAIT_MS = 5000;
  var MAX_PROBLEMS = 16;
  var MAX_RECHECKS = 2;
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var SCHEMA_INFO = {
    total: { label: 'Total (Part + Part = Whole)', cue: 'Two or more parts combine to make one total whole.' },
    compare: { label: 'Compare (Big − Small = Difference)', cue: 'Two quantities are compared side by side to find how many more or fewer.' },
    change: { label: 'Change (Start ± Change = End)', cue: 'One starting amount increases or decreases to reach an ending amount.' },
    groups: { label: 'Equal Groups (Groups × Each = Total)', cue: 'Equal-sized groups repeat to build a total amount.' }
  };

  var PRESETS = [
    {
      id: 'add_sub_schemas_g13',
      title: 'Additive Schemas · Total, Change & Compare (Grades 1–3)',
      entries: [
        { schema: 'total', story: 'Maya packed 8 red apples and 6 green apples for the class picnic. How many apples did she pack in all?', a: '8 red', b: '6 green', unknown: 'Total apples', equation: '8 + 6 = 14', answer: '14 apples' },
        { schema: 'change', story: 'There were 15 birds resting on a fence. Then 7 birds flew away. How many birds are still on the fence?', a: 'Start: 15', b: '− 7 flew away', unknown: 'Birds left', equation: '15 − 7 = 8', answer: '8 birds' },
        { schema: 'compare', story: 'Devon read 14 pages and Leo read 9 pages. How many more pages did Devon read than Leo?', a: 'Devon: 14', b: 'Leo: 9', unknown: 'Difference', equation: '14 − 9 = 5', answer: '5 more pages' },
        { schema: 'total', story: 'A basket holds 12 markers in all. Five markers are blue and the rest are yellow. How many markers are yellow?', a: '5 blue', b: '? yellow', unknown: 'Total: 12', equation: '12 − 5 = 7', answer: '7 yellow markers' }
      ]
    },
    {
      id: 'mult_groups_schemas_g35',
      title: 'Equal Groups & Multiplicative Compare (Grades 3–5)',
      entries: [
        { schema: 'groups', story: 'Coach Kim set up 4 tables with 6 science kits on each table. How many science kits are there in total?', a: '4', b: '6 kits', unknown: 'Total kits', equation: '4 × 6 = 24', answer: '24 science kits' },
        { schema: 'groups', story: 'A baker placed 5 boxes of muffins on the counter. Each box holds 8 muffins. How many muffins are on the counter?', a: '5', b: '8 muffins', unknown: 'Total muffins', equation: '5 × 8 = 40', answer: '40 muffins' },
        { schema: 'compare', story: 'A maple tree is 32 feet tall and a pine sapling is 18 feet tall. How much taller is the maple tree?', a: 'Maple: 32 ft', b: 'Pine: 18 ft', unknown: 'Difference', equation: '32 − 18 = 14', answer: '14 feet taller' },
        { schema: 'change', story: 'The school library had 46 graphic novels. After a book fair, they added 19 more. How many graphic novels do they have now?', a: 'Start: 46', b: '+ 19 added', unknown: 'New total', equation: '46 + 19 = 65', answer: '65 graphic novels' }
      ]
    },
    {
      id: 'mixed_review_g46',
      title: 'Mixed Multi-Schema Reasoning (Grades 4–6)',
      entries: [
        { schema: 'groups', story: 'Six teams each collected 15 cans for the food drive. How many cans did the teams collect altogether?', a: '6', b: '15 cans', unknown: 'Total cans', equation: '6 × 15 = 90', answer: '90 cans' },
        { schema: 'compare', story: 'Team North scored 84 points and Team South scored 67 points. By how many points did Team North win?', a: 'North: 84', b: 'South: 67', unknown: 'Difference', equation: '84 − 67 = 17', answer: '17 points' },
        { schema: 'total', story: 'Two garden beds hold 125 tulips in all. Bed A has 78 tulips. How many tulips are in Bed B?', a: 'Bed A: 78', b: 'Bed B: ?', unknown: 'Total: 125', equation: '125 − 78 = 47', answer: '47 tulips' },
        { schema: 'change', story: 'A water tank held 240 liters in the morning. After watering the field, 85 liters were used. How many liters remain?', a: 'Start: 240 L', b: '− 85 L used', unknown: 'Remaining L', equation: '240 − 85 = 155', answer: '155 liters' }
      ]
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
    return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 280);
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

  function normalizeSchema(raw) {
    var s = String(raw || '').trim().toLowerCase();
    if (s === 'compare' || s === 'difference') return 'compare';
    if (s === 'change' || s === 'join' || s === 'separate') return 'change';
    if (s === 'groups' || s === 'equal_groups' || s === 'mult') return 'groups';
    return 'total';
  }

  function probKey(entry) {
    return normalizeSchema(entry && entry.schema) + '|' + cleanStr(entry && entry.story, 120).toLowerCase();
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

  function parseProblemLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_PROBLEMS; i++) {
      var p = lines[i].split('|').map(function (s) { return cleanStr(s, 280); });
      if (p.length < 2) continue;
      var entry = {
        schema: normalizeSchema(p[0]),
        story: p[1],
        a: p[2] || 'Known 1',
        b: p[3] || 'Known 2',
        unknown: p[4] || 'Unknown (?)',
        equation: p[5] || '',
        answer: p[6] || ''
      };
      var k = probKey(entry);
      if (!entry.story || seen[k]) continue;
      seen[k] = true;
      out.push(entry);
    }
    return out;
  }

  function formatProblemLines(entries) {
    return (Array.isArray(entries) ? entries : []).map(function (e) {
      return [e.schema, e.story, e.a, e.b, e.unknown, e.equation, e.answer].join(' | ');
    }).join('\n');
  }

  // Pure-DOM SVG tape diagram generator (zero innerHTML)
  function buildTapeDiagramSvg(doc, entry, solved) {
    var svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 600 150');
    svg.setAttribute('class', 'wp-diagram-svg');
    svg.setAttribute('role', 'img');
    var info = SCHEMA_INFO[entry.schema] || SCHEMA_INFO.total;
    svg.setAttribute('aria-label', info.label + ' bar model');

    function rect(x, y, w, h, fill, stroke, dash) {
      var r = doc.createElementNS(SVG_NS, 'rect');
      r.setAttribute('x', String(x)); r.setAttribute('y', String(y));
      r.setAttribute('width', String(w)); r.setAttribute('height', String(h));
      r.setAttribute('rx', '8'); r.setAttribute('fill', fill);
      r.setAttribute('stroke', stroke); r.setAttribute('stroke-width', '2.5');
      if (dash) r.setAttribute('stroke-dasharray', dash);
      svg.appendChild(r);
    }
    function txt(x, y, str, size, weight, fill) {
      var t = doc.createElementNS(SVG_NS, 'text');
      t.setAttribute('x', String(x)); t.setAttribute('y', String(y));
      t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'middle');
      t.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
      t.setAttribute('font-size', String(size || 16));
      t.setAttribute('font-weight', String(weight || 700));
      t.setAttribute('fill', fill || '#163531');
      t.textContent = String(str || '').slice(0, 34);
      svg.appendChild(t);
    }

    var ansLabel = solved && entry.answer ? entry.answer : ('? (' + entry.unknown + ')');
    if (entry.schema === 'compare') {
      rect(30, 22, 540, 44, '#e8f3ef', '#124e45');
      txt(300, 44, entry.a, 18, 800, '#163531');
      rect(30, 82, 330, 44, '#ffffff', '#124e45');
      txt(195, 104, entry.b, 18, 700, '#163531');
      rect(368, 82, 202, 44, solved ? '#d1fae5' : '#fef3c7', '#b45309', solved ? '' : '6 4');
      txt(469, 104, ansLabel, 16, 800, '#78350f');
    } else if (entry.schema === 'change') {
      rect(24, 44, 172, 58, '#e8f3ef', '#124e45');
      txt(110, 73, entry.a, 16, 800, '#163531');
      rect(214, 44, 172, 58, '#ffffff', '#124e45');
      txt(300, 73, entry.b, 16, 700, '#163531');
      rect(404, 44, 172, 58, solved ? '#d1fae5' : '#fef3c7', '#b45309', solved ? '' : '6 4');
      txt(490, 73, ansLabel, 16, 800, '#78350f');
      txt(205, 73, '→', 22, 800, '#124e45');
      txt(395, 73, '→', 22, 800, '#124e45');
    } else if (entry.schema === 'groups') {
      var n = Math.max(2, Math.min(8, Math.round(Number(entry.a) || 4)));
      rect(30, 18, 540, 40, solved ? '#d1fae5' : '#fef3c7', '#b45309', solved ? '' : '6 4');
      txt(300, 38, ansLabel, 17, 800, '#78350f');
      var gap = 8;
      var boxW = Math.floor((540 - gap * (n - 1)) / n);
      for (var i = 0; i < n; i++) {
        var bx = 30 + i * (boxW + gap);
        rect(bx, 74, boxW, 54, '#e8f3ef', '#124e45');
        txt(bx + boxW / 2, 101, entry.b, n > 5 ? 12 : 15, 700, '#163531');
      }
    } else {
      // Total (Part + Part = Whole)
      var topIsUnknown = !/\?/.test(entry.a) && !/\?/.test(entry.b);
      rect(30, 18, 540, 44, topIsUnknown ? (solved ? '#d1fae5' : '#fef3c7') : '#e8f3ef', topIsUnknown ? '#b45309' : '#124e45', topIsUnknown && !solved ? '6 4' : '');
      txt(300, 40, topIsUnknown ? ansLabel : entry.unknown, 18, 800, topIsUnknown ? '#78350f' : '#163531');
      rect(30, 78, 265, 50, '#ffffff', '#124e45');
      txt(162, 103, entry.a, 17, 700, '#163531');
      var bUnknown = /\?/.test(entry.b);
      rect(305, 78, 265, 50, bUnknown ? (solved ? '#d1fae5' : '#fef3c7') : '#ffffff', bUnknown ? '#b45309' : '#124e45', bUnknown && !solved ? '6 4' : '');
      txt(437, 103, bUnknown && solved ? entry.answer : entry.b, 17, 700, bUnknown ? '#78350f' : '#163531');
    }
    return svg;
  }

  // Static SVG string for zero-script printable HTML worksheet (all text strictly escaped)
  function buildPrintableSvgString(entry) {
    if (entry.schema === 'compare') {
      return '<svg viewBox="0 0 600 120" width="100%" height="96">' +
        '<rect x="10" y="10" width="580" height="42" rx="6" fill="#eef6f3" stroke="#124e45" stroke-width="2"/>' +
        '<text x="300" y="36" text-anchor="middle" font-size="15" font-weight="700">' + escHtml(entry.a) + '</text>' +
        '<rect x="10" y="64" width="350" height="42" rx="6" fill="#fff" stroke="#124e45" stroke-width="2"/>' +
        '<text x="185" y="90" text-anchor="middle" font-size="15" font-weight="700">' + escHtml(entry.b) + '</text>' +
        '<rect x="370" y="64" width="220" height="42" rx="6" fill="#fffbeb" stroke="#b45309" stroke-width="2" stroke-dasharray="6 4"/>' +
        '<text x="480" y="90" text-anchor="middle" font-size="15" font-weight="700">? (' + escHtml(entry.unknown) + ')</text></svg>';
    }
    if (entry.schema === 'groups') {
      var n = Math.max(2, Math.min(8, Math.round(Number(entry.a) || 4)));
      var gap = 6, bw = Math.floor((580 - gap * (n - 1)) / n), boxes = '';
      for (var i = 0; i < n; i++) {
        var bx = 10 + i * (bw + gap);
        boxes += '<rect x="' + bx + '" y="62" width="' + bw + '" height="46" rx="6" fill="#eef6f3" stroke="#124e45" stroke-width="2"/>' +
          '<text x="' + (bx + bw / 2) + '" y="90" text-anchor="middle" font-size="13" font-weight="700">' + escHtml(entry.b) + '</text>';
      }
      return '<svg viewBox="0 0 600 120" width="100%" height="96">' +
        '<rect x="10" y="10" width="580" height="40" rx="6" fill="#fffbeb" stroke="#b45309" stroke-width="2" stroke-dasharray="6 4"/>' +
        '<text x="300" y="35" text-anchor="middle" font-size="15" font-weight="700">? (' + escHtml(entry.unknown) + ')</text>' + boxes + '</svg>';
    }
    return '<svg viewBox="0 0 600 120" width="100%" height="96">' +
      '<rect x="10" y="10" width="580" height="42" rx="6" fill="#fffbeb" stroke="#b45309" stroke-width="2" stroke-dasharray="6 4"/>' +
      '<text x="300" y="36" text-anchor="middle" font-size="15" font-weight="700">' + escHtml(entry.unknown) + '</text>' +
      '<rect x="10" y="64" width="285" height="44" rx="6" fill="#eef6f3" stroke="#124e45" stroke-width="2"/>' +
      '<text x="152" y="91" text-anchor="middle" font-size="15" font-weight="700">' + escHtml(entry.a) + '</text>' +
      '<rect x="305" y="64" width="285" height="44" rx="6" fill="#fff" stroke="#124e45" stroke-width="2"/>' +
      '<text x="447" y="91" text-anchor="middle" font-size="15" font-weight="700">' + escHtml(entry.b) + '</text></svg>';
  }

  function normalizeFirmUpStore(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var moveDays = Math.max(1, Math.min(3, Math.floor(Number(src.moveOnDays) || DEFAULT_MOVE_ON_DAYS)));
    var items = Object.create(null);
    if (src.items && typeof src.items === 'object') {
      Object.keys(src.items).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var it = src.items[k];
        if (!it || typeof it !== 'object' || !it.story) return;
        var entry = {
          schema: normalizeSchema(it.schema),
          story: cleanStr(it.story, 280),
          a: cleanStr(it.a || '', 60),
          b: cleanStr(it.b || '', 60),
          unknown: cleanStr(it.unknown || '', 60),
          equation: cleanStr(it.equation || '', 80),
          answer: cleanStr(it.answer || '', 80)
        };
        var key = probKey(entry);
        var days = Array.isArray(it.firstTryDays)
          ? it.firstTryDays.filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d)); })
          : [];
        items[key] = Object.assign({}, entry, { firstTryDays: Array.from(new Set(days)).sort(), active: it.active !== false });
      });
    }
    return { kind: FIRMUP_KIND, moveOnDays: moveDays, items: items };
  }

  function activeFirmUpEntries(store) {
    var st = normalizeFirmUpStore(store);
    return Object.keys(st.items).map(function (k) { return st.items[k]; })
      .filter(function (it) { return it.active; });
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
      if (!out || !out.entry || !out.entry.story) return;
      var key = probKey(out.entry);
      if (out.firstTryGotIt === false) {
        st.items[key] = Object.assign({}, out.entry, { firstTryDays: [], active: true });
      } else if (out.firstTryGotIt === true && st.items[key] && st.items[key].active) {
        var days = st.items[key].firstTryDays.slice();
        if (days.indexOf(day) < 0) days.push(day);
        days.sort();
        st.items[key].firstTryDays = days;
        if (days.length >= moveDays) st.items[key].active = false;
      }
    });
    return st;
  }

  function createSchemaSession(entries, opts) {
    var o = opts || {};
    var learners = Array.isArray(o.learners) && o.learners.length ? o.learners.slice(0, 6) : parseLearnerCodes(o.learner);
    var queue = [];
    var seen = Object.create(null);
    (Array.isArray(o.firmUpEntries) ? o.firmUpEntries : []).forEach(function (e) {
      var k = probKey(e);
      if (!e || !e.story || seen[k]) return;
      seen[k] = true;
      queue.push({ key: k, entry: e, isFirmUp: true, isRecheck: false, recheckNum: 0 });
    });
    (Array.isArray(entries) ? entries : []).forEach(function (e) {
      var k = probKey(e);
      if (!e || !e.story || seen[k]) return;
      seen[k] = true;
      queue.push({ key: k, entry: e, isFirmUp: false, isRecheck: false, recheckNum: 0 });
    });

    var idx = 0;
    var phase = 'read'; // read -> model -> solve -> fix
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
      if (phase === 'read') phase = 'model';
      else if (phase === 'model') { phase = 'solve'; revealed = false; itemStartedAt = Date.now(); }
      else if (phase === 'fix') {
        idx++;
        revealed = false;
        phase = current() && current().isRecheck ? 'solve' : 'read';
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
          lr = {
            key: item.key,
            entry: item.entry,
            isFirmUp: item.isFirmUp,
            firstTryGotIt: gotIt,
            finalGotIt: gotIt,
            tries: 0,
            timeMs: elapsed
          };
          perLearner[code][item.key] = lr;
        }
        lr.tries += 1;
        lr.finalGotIt = gotIt;
        lr.timeMs = elapsed;
      });

      var rec = perItem[item.key];
      if (!rec) {
        rec = {
          key: item.key,
          entry: item.entry,
          isFirmUp: item.isFirmUp,
          firstTryGotIt: allRight,
          finalGotIt: allRight,
          tries: 0,
          rechecked: false
        };
        perItem[item.key] = rec;
      }
      rec.tries += 1;
      if (item.isRecheck) rec.rechecked = true;
      rec.finalGotIt = allRight;

      if (allRight) {
        idx++;
        revealed = false;
        phase = current() && current().isRecheck ? 'solve' : 'read';
        itemStartedAt = Date.now();
        return { action: 'next', done: idx >= queue.length };
      }
      var prev = recheckCount[item.key] || 0;
      var scheduled = false;
      if (prev < MAX_RECHECKS) {
        recheckCount[item.key] = prev + 1;
        queue.splice(Math.min(queue.length, idx + 3), 0, {
          key: item.key,
          entry: item.entry,
          isFirmUp: item.isFirmUp,
          isRecheck: true,
          recheckNum: recheckCount[item.key]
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

  function buildSchemaResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learner);
    var title = cleanStr(o.title || 'Word-Problem Schemas', 80);
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var durationS = Math.max(1, Math.round(((sum.finishedAt || now.getTime()) - (sum.startedAt || now.getTime())) / 1000));
    var baseSessId = 'wordprob-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'wordprob-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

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
          'alloflow-packet-result/1', sid, packetId, '1', 'wordprob-teach', 'practice', code,
          started, finished, durationS,
          idx + 1, 'math_studio_worksheet-' + String(idx + 1).padStart(2, '0'), 'math_studio_worksheet', 'Word-Problem Schemas', '1',
          cleanStr(e.equation || e.story, 80), (e.schema || 'total') + ':' + cleanStr(e.answer, 40),
          it.finalGotIt ? 'got_it' : 'not_yet',
          it.finalGotIt ? '1' : '0',
          it.firstTryGotIt ? '1' : '0',
          Math.max(1, Number(it.tries) || 1),
          Math.max(0, Math.round(Number(it.timeMs) || 0)),
          it.isFirmUp ? 'bar_model;firm_up' : 'bar_model',
          ''
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildSchemaWorksheetHtml(entries, opts) {
    var o = opts || {};
    var list = Array.isArray(entries) ? entries : [];
    var title = cleanStr(o.title || 'Math Word-Problem Bar-Model Worksheet', 120);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var blocks = list.map(function (e, idx) {
      var label = (SCHEMA_INFO[e.schema] || SCHEMA_INFO.total).label;
      return '<div class="prob"><p class="story"><strong>' + (idx + 1) + '. [' + escHtml(label) + ']</strong> ' + escHtml(e.story) + '</p>' +
        buildPrintableSvgString(e) +
        '<p class="work"><strong>Equation:</strong> _________________________ &nbsp;&nbsp; <strong>Answer + Unit:</strong> _________________________</p></div>';
    }).join('\n');
    var keyRows = list.map(function (e, idx) {
      return '<tr><td class="num">' + (idx + 1) + '</td><td>' + escHtml(e.schema) + '</td><td><strong>' + escHtml(e.equation) + '</strong></td><td>' + escHtml(e.answer) + '</td></tr>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.3rem;margin:0 0 4px}h2{font-size:1.05rem;margin:16px 0 6px}.meta{font-size:.88rem;color:#333;margin:0 0 12px}' +
      '.prob{border:1px solid #333;border-radius:8px;padding:10px 12px;margin-bottom:12px;break-inside:avoid}.story{margin:0 0 8px}.work{margin:8px 0 0;font-size:.94rem}' +
      '.cut{border-top:2px dashed #666;margin:18px 0 10px;padding-top:10px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:7px 9px;text-align:left}th{background:#eef3f1}.num{width:2.2rem;text-align:center;font-weight:700}' +
      '@media print{body{margin:10px}.cut{page-break-before:always;border-top:none}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name:</strong> ______________________ &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Read &rarr; Map Bar Model &rarr; Write Equation &rarr; Label Answer.</p>\n' +
      blocks + '\n' +
      '<div class="cut"><h2>Teacher Answer Key (Code names: ' + escHtml(learners) + ')</h2>\n' +
      '<table><thead><tr><th class="num">#</th><th>Schema</th><th>Equation</th><th>Labeled Answer</th></tr></thead><tbody>\n' +
      keyRows + '\n</tbody></table></div>\n' +
      '<p class="meta">AlloFlow Packets · Offline printable SVG bar-model worksheet · Zero scripts · Code names only.</p>\n' +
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
    if (!doc || !doc.getElementById('wp-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var firmUpStore = normalizeFirmUpStore(null);
    try {
      var saved = win.localStorage && win.localStorage.getItem(STORE_KEY);
      if (saved) {
        firmUpStore = normalizeFirmUpStore(safeParseJson(saved));
        if ($('wp-remember-firmup')) $('wp-remember-firmup').checked = true;
      }
    } catch (_) {}

    var presetSel = $('wp-preset');
    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.title + ' (' + p.entries.length + ' problems)';
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom schema problems (edit below)';
    presetSel.appendChild(customOpt);

    var langSelect = $('wp-home-lang');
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
      var list = parseProblemLines($('wp-problems').value);
      $('wp-problems-hint').textContent = list.length
        ? (list.length + (list.length === 1 ? ' word problem ready.' : ' word problems ready with live SVG bar models.'))
        : 'Enter at least one word problem.';
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('wp-firmup-banner');
      if (!box) return;
      box.hidden = !active.length;
      if (!active.length) return;
      $('wp-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' problem' : ' problems') + ')';
      $('wp-firmup-list').textContent = active.map(function (e) { return '[' + e.schema + '] ' + e.equation; }).join(' · ');
      if ($('wp-move-days')) $('wp-move-days').value = String(firmUpStore.moveOnDays || DEFAULT_MOVE_ON_DAYS);
    }

    function persistFirmUpIfOptedIn() {
      try {
        if (!win.localStorage) return;
        if ($('wp-remember-firmup') && $('wp-remember-firmup').checked) {
          win.localStorage.setItem(STORE_KEY, JSON.stringify(firmUpStore));
        } else {
          win.localStorage.removeItem(STORE_KEY);
        }
      } catch (_) {}
    }

    presetSel.addEventListener('change', function () {
      var found = PRESETS.find(function (p) { return p.id === presetSel.value; });
      if (!found) return;
      $('wp-problems').value = formatProblemLines(found.entries);
      updateHint();
    });
    $('wp-problems').addEventListener('input', updateHint);
    presetSel.value = PRESETS[0].id;
    $('wp-problems').value = formatProblemLines(PRESETS[0].entries);
    var handedLearners = parseHashLearners(win.location && win.location.hash);
    if (handedLearners.length && $('wp-learner')) {
      $('wp-learner').value = handedLearners.join(', ');
      try { if (win.history && win.history.replaceState) win.history.replaceState(null, '', String(win.location.href || '').split('#')[0]); } catch (_) {}
    }
    updateHint();
    renderFirmUpBanner();

    if ($('wp-remember-firmup')) $('wp-remember-firmup').addEventListener('change', persistFirmUpIfOptedIn);
    if ($('wp-move-days')) {
      $('wp-move-days').addEventListener('change', function () {
        firmUpStore.moveOnDays = Math.max(1, Math.min(3, Number($('wp-move-days').value) || DEFAULT_MOVE_ON_DAYS));
        persistFirmUpIfOptedIn();
      });
    }
    if ($('wp-load-firmup') && $('wp-firmup-file')) {
      $('wp-load-firmup').addEventListener('click', function () { $('wp-firmup-file').click(); });
      $('wp-firmup-file').addEventListener('change', function () {
        var f = $('wp-firmup-file').files && $('wp-firmup-file').files[0];
        $('wp-firmup-file').value = '';
        if (!f) return;
        f.text().then(function (txt) {
          var parsed = safeParseJson(txt);
          if (!parsed || parsed.kind !== FIRMUP_KIND) {
            $('wp-setup-status').textContent = 'That file is not a saved Word-Problem Schema firm-up file.';
            return;
          }
          firmUpStore = mergeFirmUpStores(firmUpStore, parsed);
          persistFirmUpIfOptedIn();
          renderFirmUpBanner();
          $('wp-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up problem(s)).';
        }, function () { $('wp-setup-status').textContent = 'Could not read that file.'; });
      });
    }

    var session = null;
    var activeTitle = 'Word-Problem Schemas';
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
      var bar = $('wp-wait-bar'), lbl = $('wp-wait-label');
      if (!bar || !lbl) return;
      var waitMs = (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.getStudioWaitMs === 'function')
        ? win.AlloPacketFamilyNote.getStudioWaitMs(doc, WAIT_MS) : WAIT_MS;
      if (waitMs <= 0) { if ($('wp-wait-wrap')) $('wp-wait-wrap').hidden = true; return; }
      var t0 = Date.now();
      bar.max = waitMs;
      bar.value = 0;
      lbl.textContent = 'Write the equation & labeled answer (' + Math.round(waitMs / 1000) + '-second guide)…';
      waitTimer = win.setInterval(function () {
        var dt = Math.min(waitMs, Date.now() - t0);
        bar.value = dt;
        if (dt >= waitMs) {
          stopWaitTimer();
          lbl.textContent = 'Boards up — press Reveal equation & answer (R) to check.';
        }
      }, 100);
    }

    function renderBilingualBar(ph) {
      var bar = $('wp-bilingual-bar');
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
      var host = $('wp-group-marks');
      host.replaceChildren();
      host.hidden = !show;
      if (!show || !session) return;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'wp-student-chip';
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
      var info = SCHEMA_INFO[item.entry.schema] || SCHEMA_INFO.total;

      $('wp-progress').textContent = (session.index() + 1) + ' of ' + q.length;
      $('wp-tag').textContent = item.isRecheck ? ('Delayed return #' + item.recheckNum) : (item.isFirmUp ? '1-minute firm-up' : info.label);

      renderBilingualBar(ph);
      $('wp-story').textContent = item.entry.story;

      var diag = $('wp-diagram');
      diag.replaceChildren();
      if (ph === 'read') {
        diag.hidden = true;
      } else {
        diag.hidden = false;
        diag.appendChild(buildTapeDiagramSvg(doc, item.entry, rev));
      }

      var sol = $('wp-solution-box');
      if (ph === 'read' || ph === 'model') {
        sol.hidden = true;
      } else if (ph === 'solve' && !rev) {
        sol.hidden = false;
        sol.classList.add('wp-solution-hidden');
        sol.textContent = 'Equation & answer hidden — write your equation and labeled unit on your board.';
      } else {
        sol.hidden = false;
        sol.classList.remove('wp-solution-hidden');
        sol.textContent = item.entry.equation + '  →  ' + item.entry.answer;
      }

      $('wp-correction').hidden = ph !== 'fix';
      $('wp-wait-wrap').hidden = ph !== 'solve' || rev;
      if ($('wp-undo')) $('wp-undo').hidden = !session.canUndo();

      if (ph === 'read') {
        stopWaitTimer(); renderGroupChips(false);
        $('wp-step-label').textContent = 'Step 1 · Read & Name the Schema (I do)';
        $('wp-prompt').textContent = 'Read the story aloud without guessing from keywords: what is happening to the quantities? (' + info.cue + ')';
        $('wp-next-phase').hidden = false; $('wp-next-phase').textContent = 'Map the bar model together (Space)';
        $('wp-reveal').hidden = true; $('wp-got-it').hidden = true; $('wp-not-yet').hidden = true;
        $('wp-save-group-turn').hidden = true;
      } else if (ph === 'model') {
        stopWaitTimer(); renderGroupChips(false);
        $('wp-step-label').textContent = 'Step 2 · Map the Bar Model Together (We do)';
        $('wp-prompt').textContent = 'Trace each known bar and the missing "?" bar together before choosing an operation.';
        $('wp-next-phase').hidden = false; $('wp-next-phase').textContent = 'Write equation & solve (Space)';
        $('wp-reveal').hidden = true; $('wp-got-it').hidden = true; $('wp-not-yet').hidden = true;
        $('wp-save-group-turn').hidden = true;
      } else if (ph === 'solve') {
        $('wp-step-label').textContent = item.isRecheck ? 'Delayed return · Equation & Solve (You do)' : 'Step 3 · Write Equation & Solve (You do)';
        $('wp-prompt').textContent = rev
          ? 'Check each student’s equation and unit label. Mark Got it or Not yet.'
          : 'Students write the matching equation and answer with its unit label.';
        $('wp-next-phase').hidden = true;
        $('wp-reveal').hidden = rev;
        if (isMulti) {
          renderGroupChips(true);
          $('wp-got-it').hidden = false; $('wp-got-it').textContent = 'All Got it (G)';
          $('wp-not-yet').hidden = true;
          $('wp-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('wp-got-it').hidden = false; $('wp-got-it').textContent = 'Got it (G)';
          $('wp-not-yet').hidden = false;
          $('wp-save-group-turn').hidden = true;
        }
        if (!rev) startWaitTimer(); else stopWaitTimer();
      } else if (ph === 'fix') {
        stopWaitTimer(); renderGroupChips(false);
        $('wp-step-label').textContent = 'Correction · Fix a schema miss right away';
        $('wp-prompt').textContent = 'Walk back through the tape diagram together so students see why the operation fits.';
        $('wp-fix-schema').textContent = info.label + ' — ' + info.cue;
        $('wp-fix-eq').textContent = item.entry.equation;
        $('wp-fix-ans').textContent = item.entry.answer;
        $('wp-next-phase').hidden = true; $('wp-reveal').hidden = true;
        $('wp-got-it').hidden = true; $('wp-not-yet').hidden = true;
        $('wp-save-group-turn').hidden = true;
      }
    }

    function finishSession() {
      stopWaitTimer();
      doc.body.classList.remove('wp-board-mode');
      if ($('wp-board-toggle')) $('wp-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('wp-live').hidden = true;
      $('wp-done').hidden = false;
      var total = lastSummary.outcomes.length;
      $('wp-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' word problem' : ' word problems') + ' (' + activeTitle + '). Save the CSV for Add up results or download the printable bar-model worksheet.';
      var stats = $('wp-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Fixed on delayed return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'wp-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if (lastSummary.needFirmUp.length) {
        $('wp-still-box').hidden = false;
        $('wp-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return '[' + o.entry.schema + '] ' + o.entry.equation; }).join(' · ');
      } else {
        $('wp-still-box').hidden = true;
      }
      if ($('wp-done-lesson-block')) {
        $('wp-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('wp-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('wp-group-breakdown'), lastSummary, {
          studioPage: 'packets-word-problem-teach.html',
          labelOf: function (e) { return e ? (e.equation || e.text || '') : ''; },
          offlineQuizHrefOf: function (entries, code) { return buildOfflineQuizHandoffHref(code + ' — Word-Problem Exit Ticket', buildSchemaFormLines(entries)); }
        });
      }
      $('wp-done-status').textContent = '';
    }

    $('wp-start').addEventListener('click', function () {
      var entries = parseProblemLines($('wp-problems').value);
      var useFirmUp = $('wp-include-firmup') && $('wp-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!entries.length && !useFirmUp.length) {
        $('wp-setup-status').textContent = 'Enter at least one word problem first.';
        return;
      }
      var sel = PRESETS.find(function (p) { return p.id === presetSel.value; });
      activeTitle = sel ? sel.title : 'Word-Problem Schemas';
      session = createSchemaSession(entries, { firmUpEntries: useFirmUp, learners: parseLearnerCodes($('wp-learner').value) });
      resetGroupMarks();
      $('wp-setup-status').textContent = '';
      $('wp-setup').hidden = true;
      $('wp-done').hidden = true;
      $('wp-live').hidden = false;
      renderLive();
    });

    function downloadSheet(list, statusEl) {
      var entries = list && list.length ? list : parseProblemLines($('wp-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var html = buildSchemaWorksheetHtml(entries, { title: activeTitle, learners: $('wp-learner').value });
      var name = 'Packets-bar-model-worksheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready SVG bar-model worksheet).';
    }
    $('wp-print-sheet').addEventListener('click', function () { downloadSheet(null, $('wp-setup-status')); });
    $('wp-done-sheet').addEventListener('click', function () { downloadSheet(lastSummary && lastSummary.taughtEntries, $('wp-done-status')); });
    if ($('wp-done-family-note')) {
      $('wp-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseProblemLines($('wp-problems').value);
        var name = 'Packets-word-problem-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Word-Problem Schemas & Bar Models',
          items: entries.map(function (e) {
            return { primary: (SCHEMA_INFO[e.schema] ? SCHEMA_INFO[e.schema].label : e.schema) + ': ' + (e.equation || e.answer), secondary: e.story };
          }),
          homeTip: 'Ask your child which schema fits each story (Total, Compare, Change, or Equal Groups) BEFORE solving!',
          homeLang: langSelect ? String(langSelect.value || '') : '',
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('wp-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }

    function copyFormLinesFor(list, statusEl) {
      var entries = list && list.length ? list : parseProblemLines($('wp-problems').value);
      var text = buildSchemaFormLines(entries);
      if (!text) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var doneMsg = 'Copied ' + entries.length + ' auto-graded Google Form questions — paste into Google Drive & Forms Delivery (packets-drive.html) to build a quiz.';
      copyTextOffline(doc, win, text, function () {
        if (statusEl) statusEl.textContent = doneMsg;
      }, function () {
        downloadBlob(doc, win, 'Packets-word-problem-form-quiz-' + todayIso() + '.txt', text + '\n', 'text/plain;charset=utf-8');
        if (statusEl) statusEl.textContent = 'Downloaded Google Form quiz lines (.txt) — paste into packets-drive.html.';
      });
    }
    if ($('wp-copy-form-lines')) $('wp-copy-form-lines').addEventListener('click', function () { copyFormLinesFor(null, $('wp-setup-status')); });
    if ($('wp-done-copy-form')) $('wp-done-copy-form').addEventListener('click', function () { copyFormLinesFor(lastSummary && lastSummary.taughtEntries, $('wp-done-status')); });
    function openDriveForm(list, statusEl) {
      var entries = list && list.length ? list : parseProblemLines($('wp-problems').value);
      var href = buildDriveFormHandoffHref(activeTitle + ' Quick Check', buildSchemaFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('wp-open-form-drive')) $('wp-open-form-drive').addEventListener('click', function () { openDriveForm(null, $('wp-setup-status')); });
    if ($('wp-done-open-form')) $('wp-done-open-form').addEventListener('click', function () { openDriveForm(lastSummary && lastSummary.taughtEntries, $('wp-done-status')); });
    function openOfflineQuiz(list, statusEl, suffix) {
      var entries = list && list.length ? list : parseProblemLines($('wp-problems').value);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Exit Ticket'), buildSchemaFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('wp-open-offline-quiz')) $('wp-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('wp-setup-status'), ' Exit Ticket'); });
    if ($('wp-done-offline-quiz')) $('wp-done-offline-quiz').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      openOfflineQuiz(missed || (lastSummary && lastSummary.taughtEntries), $('wp-done-status'), missed ? ' Firm-Up Exit Ticket' : ' Exit Ticket');
    });

    $('wp-next-phase').addEventListener('click', function () { if (session) { session.advancePhase(); resetGroupMarks(); renderLive(); } });
    $('wp-reveal').addEventListener('click', function () { if (session) { session.reveal(); renderLive(); } });
    $('wp-got-it').addEventListener('click', function () { if (session) { session.mark(true); resetGroupMarks(); renderLive(); } });
    $('wp-not-yet').addEventListener('click', function () { if (session) { session.mark(false); resetGroupMarks(); renderLive(); } });
    $('wp-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      session.markGroup(pendingGroupMarks); resetGroupMarks(); renderLive();
    });
    $('wp-fix-continue').addEventListener('click', function () { if (session) { session.advancePhase(); resetGroupMarks(); renderLive(); } });
    if ($('wp-undo')) {
      $('wp-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); }
      });
    }
    $('wp-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('wp-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('wp-board-mode');
      $('wp-live').hidden = true; $('wp-setup').hidden = false;
    });
    $('wp-teach-again').addEventListener('click', function () {
      $('wp-done').hidden = true; $('wp-setup').hidden = false;
    });
    if ($('wp-reteach-missed')) {
      $('wp-reteach-missed').addEventListener('click', function () {
        var missedEntries = lastSummary && Array.isArray(lastSummary.needFirmUp)
          ? lastSummary.needFirmUp.map(function (o) { return o && o.entry; }).filter(Boolean)
          : [];
        if (!missedEntries.length) return;
        session = createSchemaSession(missedEntries, {
          firmUpEntries: [],
          learners: (lastSummary && Array.isArray(lastSummary.learners) && lastSummary.learners.length)
            ? lastSummary.learners.slice()
            : parseLearnerCodes($('wp-learner').value)
        });
        resetGroupMarks();
        $('wp-done').hidden = true;
        $('wp-setup').hidden = true;
        $('wp-live').hidden = false;
        renderLive();
      });
    }
    $('wp-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('wp-board-mode');
      $('wp-board-toggle').setAttribute('aria-pressed', String(on));
    });
    if ($('wp-text-size')) {
      $('wp-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('wp-text-lg');
        $('wp-text-size').setAttribute('aria-pressed', String(on));
        $('wp-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
      });
    }

    doc.addEventListener('keydown', function (ev) {
      if ($('wp-live').hidden || !session) return;
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tgt = ev.target;
      var tag = tgt && tgt.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
      var k = String(ev.key || '').toLowerCase();
      var ph = session.phase();
      if (k === 'escape' && doc.body.classList.contains('wp-board-mode')) { ev.preventDefault(); $('wp-board-toggle').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('wp-board-toggle').click(); return; }
      if (k === 'z' && session.canUndo()) { ev.preventDefault(); if (session.undo()) { resetGroupMarks(); renderLive(); } return; }
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (ph === 'read' || ph === 'model' || ph === 'fix') { ev.preventDefault(); session.advancePhase(); resetGroupMarks(); renderLive(); }
      } else if (k === 'r' && ph === 'solve' && !session.revealed()) {
        ev.preventDefault(); session.reveal(); renderLive();
      } else if (k === 'g' && ph === 'solve') {
        ev.preventDefault(); session.mark(true); resetGroupMarks(); renderLive();
      } else if (k === 'n' && ph === 'solve') {
        ev.preventDefault(); session.mark(false); resetGroupMarks(); renderLive();
      }
    });

    function currentCsv() { return buildSchemaResultCsv(lastSummary, { title: activeTitle }); }
    $('wp-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-word-problem-schemas-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('wp-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
    });
    $('wp-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-word-problem-schemas-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('wp-send-drive').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-word-problem-schemas-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('wp-save-firmup').addEventListener('click', function () {
      var name = 'Packets-wordprob-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('wp-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up problems).';
    });
  }

  function buildSchemaFormLines(entries) {
    var list = Array.isArray(entries) ? entries : [];
    var schemaKeys = ['total', 'compare', 'change', 'groups'];
    return list.map(function (e) {
      var prompt = cleanStr(e.story, 340).replace(/\|/g, ' - ');
      var ansStr = cleanStr(e.answer, 120).replace(/\|/g, ' - ');
      var mAns = /^(\d+(?:\.\d+)?)(.*)$/.exec(ansStr);
      if (mAns) {
        var ansNum = Number(mAns[1]);
        var unit = mAns[2] || '';
        var cands = [];
        var mEq = /(\d+(?:\.\d+)?)\s*([+\-−×*÷/])\s*(\d+(?:\.\d+)?)/.exec(String(e.equation || ''));
        if (mEq) {
          var n1 = Number(mEq[1]);
          var op = mEq[2];
          var n2 = Number(mEq[3]);
          if (op === '+') cands.push(Math.abs(n1 - n2));
          else if (op === '-' || op === '−') cands.push(n1 + n2);
          else if (op === '×' || op === '*') cands.push(n1 + n2);
          else if (op === '÷' || op === '/') cands.push(Math.round(n1 * n2));
        }
        cands.push(ansNum + 1, ansNum - 1, ansNum + 2, ansNum + 10);
        var distractors = [];
        for (var i = 0; i < cands.length && distractors.length < 3; i++) {
          var v = cands[i];
          if (Number.isFinite(v) && v >= 0 && v !== ansNum && distractors.indexOf(v) < 0) {
            distractors.push(v);
          }
        }
        var bump = 3;
        while (distractors.length < 3) {
          if (distractors.indexOf(ansNum + bump) < 0) distractors.push(ansNum + bump);
          bump += 1;
        }
        return prompt + ' | *' + ansStr + ' | ' + distractors.map(function (d) { return String(d) + unit; }).join(' | ');
      }
      var opts = schemaKeys.map(function (sk) {
        var lbl = SCHEMA_INFO[sk].label;
        return sk === normalizeSchema(e.schema) ? ('*' + lbl) : lbl;
      });
      return 'Which schema matches this story? ' + prompt + ' | ' + opts.join(' | ');
    }).join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) {
    var t = encodeURIComponent(cleanStr(title || 'Word-Problem Schema Quick Check', 120));
    var l = encodeURIComponent(String(linesText || '').trim());
    if (!l || l.length > 12000) return '';
    return 'packets-drive.html#form-title=' + t + '&form-lines=' + l;
  }

  function buildOfflineQuizHandoffHref(title, linesText) {
    var t = encodeURIComponent(cleanStr(title || 'Word-Problem Schema Exit Ticket', 120));
    var l = encodeURIComponent(String(linesText || '').trim());
    if (!l || l.length > 12000) return '';
    return 'packets-quiz-export.html#form-title=' + t + '&form-lines=' + l;
  }

  function buildLessonBlockHandoffHref(learners) {
    var list = (Array.isArray(learners) ? learners : []).filter(function (c) { return c && c !== 'SmallGroup'; }).slice(0, 6);
    return 'packets-lesson-block.html#preset=math_schema_20' + (list.length ? ('&learners=' + encodeURIComponent(list.join(','))) : '');
  }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    SCHEMA_INFO: SCHEMA_INFO,
    PRESETS: PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    parseProblemLines: parseProblemLines,
    formatProblemLines: formatProblemLines,
    buildTapeDiagramSvg: buildTapeDiagramSvg,
    buildSchemaFormLines: buildSchemaFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    normalizeFirmUpStore: normalizeFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    createSchemaSession: createSchemaSession,
    buildSchemaResultCsv: buildSchemaResultCsv,
    buildSchemaWorksheetHtml: buildSchemaWorksheetHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketWordProblemTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
