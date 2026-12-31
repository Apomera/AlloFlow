// On-screen Direct Instruction Vocabulary Teaching Studio (packets-vocab-teach.html).
// Zero AI, zero external hosts (connect-src 'self'), supports offline bank lookup,
// Say & See (I do) -> Say Together & Partner Talk (We do) -> Meaning Check (You do, 3s wait),
// Small-Group Multi-Student chips (1-6 code names), automatic delayed return after 2 words,
// 1-minute Firm-Up queue (default move-on: Got it on first try on 2 different days),
// standard alloflow-packet-result/1 CSV export, and printable zero-script desk script.
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);

  var FIRMUP_KIND = 'alloflow-vocab-firmup/1';
  var STORE_KEY = 'alloflow-vocab-teach-firmup/1';
  var DEFAULT_MOVE_ON_DAYS = 2;
  var WAIT_MS = 3000;
  var MAX_WORDS = 20;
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

  function svgEl(doc, tag, attrs, text) {
    var el = doc.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
    if (text != null) el.textContent = String(text);
    return el;
  }

  function buildVocabCvdLegendSvg(doc, tier) {
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 490 34',
      width: '100%',
      height: '34',
      preserveAspectRatio: 'xMinYMid meet',
      role: 'img',
      'aria-label': 'Okabe-Ito colorblind-safe vocabulary tier key: Tier 2 academic solid blue, Tier 3 domain double green, part of speech dashed orange, meaning check dotted vermillion',
      'class': 'vt-cvd-svg',
      'data-cvd-palette': 'okabe-ito',
      'data-tier': String(tier || 'tier2')
    });
    var cues = [
      { x: 4, fill: '#E6F4FA', stroke: OKABE_ITO.blue, dash: '', sym: 'T2', label: 'Academic' },
      { x: 118, fill: '#E6F7F2', stroke: OKABE_ITO.green, dash: '6 1.5', sym: 'T3', label: 'Domain' },
      { x: 228, fill: '#FFF8E1', stroke: OKABE_ITO.orange, dash: '4 2', sym: 'POS', label: 'Part of speech' },
      { x: 372, fill: '#FFF0E6', stroke: OKABE_ITO.vermillion, dash: '2 2', sym: '?', label: 'Check' }
    ];
    cues.forEach(function (c) {
      var attrs = { x: c.x, y: 5, width: 26, height: 22, rx: 4, fill: c.fill, stroke: c.stroke, 'stroke-width': 2.2 };
      if (c.dash) attrs['stroke-dasharray'] = c.dash;
      svg.appendChild(svgEl(doc, 'rect', attrs));
      svg.appendChild(svgEl(doc, 'text', { x: c.x + 13, y: 20, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#111111' }, c.sym));
      svg.appendChild(svgEl(doc, 'text', { x: c.x + 32, y: 20, 'font-size': 12, 'font-weight': 700, fill: '#111111' }, c.label));
    });
    return svg;
  }

  var PRESETS = [
    {
      id: 'science-habitats',
      title: 'Science · Habitats & Life (Grades 2–4)',
      entries: [
        { word: 'habitat', pos: 'noun', def: 'the natural home where a plant or animal lives', example: 'A pond is a habitat for frogs and water lilies.' },
        { word: 'adapt', pos: 'verb', def: 'to change in a way that helps you live in a new place', example: 'Desert plants adapt by storing water inside their stems.' },
        { word: 'shelter', pos: 'noun', def: 'a safe place that protects you from weather or danger', example: 'The rabbit ran into a burrow for shelter from the rain.' },
        { word: 'observe', pos: 'verb', def: 'to watch and notice details carefully', example: 'We observe how the seeds sprout each morning.' },
        { word: 'survive', pos: 'verb', def: 'to stay alive, even when conditions are hard', example: 'Thick fur helps arctic foxes survive freezing winters.' }
      ]
    },
    {
      id: 'story-elements',
      title: 'Reading · Story & Character Words (Grades 2–5)',
      entries: [
        { word: 'predict', pos: 'verb', def: 'to use clues to say what might happen next', example: 'Look at the dark clouds and predict what will happen.' },
        { word: 'compare', pos: 'verb', def: 'to look at two things to see how they are alike and different', example: 'Compare the two main characters in the story.' },
        { word: 'evidence', pos: 'noun', def: 'facts or lines from a text that prove an idea', example: 'Point to evidence in the paragraph that supports your answer.' },
        { word: 'cautious', pos: 'adjective', def: 'careful so you avoid mistakes or danger', example: 'The cautious hiker tested the icy bridge before stepping on it.' },
        { word: 'resolve', pos: 'verb', def: 'to solve a problem or settle a disagreement', example: 'The friends talked calmly to resolve the argument.' }
      ]
    },
    {
      id: 'academic-verbs',
      title: 'Academic Verbs · Explain & Analyze (Grades 4–8)',
      entries: [
        { word: 'analyze', pos: 'verb', def: 'to study the parts of something closely to understand how it works', example: 'Analyze the graph to see which month had the most rain.' },
        { word: 'summarize', pos: 'verb', def: 'to tell the most important ideas briefly in your own words', example: 'Summarize the chapter in three clear sentences.' },
        { word: 'justify', pos: 'verb', def: 'to give clear reasons or proof for your answer', example: 'Justify your math strategy using a diagram.' },
        { word: 'contrast', pos: 'verb', def: 'to show clear differences between two ideas or things', example: 'Contrast how the two authors describe the same event.' },
        { word: 'evaluate', pos: 'verb', def: 'to judge how strong, fair, or accurate something is', example: 'Evaluate whether the claim is backed by reliable data.' }
      ]
    }
  ];

  function todayIso(now) { return CORE.todayIso(now, { utc: true }); }

  function safeParseJson(raw) { return CORE.safeParseJson(raw); }

  function escHtml(v) { return CORE.escHtml(v); }

  function wordKey(word) {
    return String(word == null ? '' : word).trim().toLowerCase();
  }

  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }

  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  function parseVocabLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_WORDS; i++) {
      var parts = lines[i].split('|').map(function (s) { return s.trim(); });
      if (parts.length === 1 && lines[i].indexOf(',') >= 0) {
        var bareList = lines[i].split(/[,;]+/).map(function (s) { return s.trim(); }).filter(Boolean);
        for (var j = 0; j < bareList.length && out.length < MAX_WORDS; j++) {
          var bk = wordKey(bareList[j]);
          if (!bk || seen[bk]) continue;
          seen[bk] = true;
          out.push({ word: bareList[j].slice(0, 60), pos: '', def: '', example: '' });
        }
        continue;
      }
      var w = (parts[0] || '').slice(0, 60);
      var k = wordKey(w);
      if (!k || seen[k]) continue;
      seen[k] = true;
      out.push({
        word: w,
        pos: '',
        def: (parts[1] || '').slice(0, 240),
        example: (parts[2] || '').slice(0, 280)
      });
    }
    return out;
  }

  function formatVocabLines(entries) {
    return (Array.isArray(entries) ? entries : []).map(function (e) {
      var parts = [e.word];
      if (e.def) parts.push(e.def);
      if (e.example) parts.push(e.example);
      return parts.join(' | ');
    }).join('\n');
  }

  function normalizeFirmUpStore(raw) {
    var base = { kind: FIRMUP_KIND, version: 1, moveOnDays: DEFAULT_MOVE_ON_DAYS, words: {} };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    if (raw.kind && raw.kind !== FIRMUP_KIND) return base;
    var days = Math.round(Number(raw.moveOnDays) || DEFAULT_MOVE_ON_DAYS);
    base.moveOnDays = Math.max(1, Math.min(3, days));
    if (raw.words && typeof raw.words === 'object' && !Array.isArray(raw.words)) {
      Object.keys(raw.words).forEach(function (k) {
        var rec = raw.words[k];
        if (!rec || typeof rec !== 'object' || !rec.entry || !rec.entry.word) return;
        var cleanWord = String(rec.entry.word).trim().slice(0, 60);
        var key = wordKey(cleanWord);
        if (!key) return;
        var gotDays = Array.isArray(rec.daysGotIt)
          ? rec.daysGotIt.filter(function (d) { return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d); }).slice(-5)
          : [];
        base.words[key] = {
          entry: {
            word: cleanWord,
            pos: String(rec.entry.pos || '').slice(0, 24),
            def: String(rec.entry.def || '').slice(0, 240),
            example: String(rec.entry.example || '').slice(0, 280)
          },
          status: rec.status === 'mastered' ? 'mastered' : 'firm_up',
          daysGotIt: gotDays,
          updated: typeof rec.updated === 'string' ? rec.updated : ''
        };
      });
    }
    return base;
  }

  function activeFirmUpEntries(store) {
    var norm = normalizeFirmUpStore(store);
    return Object.keys(norm.words).map(function (k) { return norm.words[k]; })
      .filter(function (r) { return r.status === 'firm_up'; })
      .map(function (r) { return r.entry; });
  }

  function mergeFirmUpStores(currentStore, incomingStore) {
    var base = normalizeFirmUpStore(currentStore);
    var inc = normalizeFirmUpStore(incomingStore);
    if (incomingStore && typeof incomingStore === 'object' && incomingStore.moveOnDays) base.moveOnDays = inc.moveOnDays;
    Object.keys(inc.words).forEach(function (k) {
      var inRec = inc.words[k];
      if (!base.words[k]) {
        base.words[k] = inRec;
      } else {
        var mergedDays = Array.from(new Set((base.words[k].daysGotIt || []).concat(inRec.daysGotIt || []))).sort().slice(-5);
        var grad = mergedDays.length >= base.moveOnDays || (base.words[k].status === 'mastered' && inRec.status === 'mastered');
        base.words[k] = {
          entry: base.words[k].entry,
          status: grad ? 'mastered' : 'firm_up',
          daysGotIt: mergedDays,
          updated: (inRec.updated || '') > (base.words[k].updated || '') ? inRec.updated : base.words[k].updated
        };
      }
    });
    return base;
  }

  function exportFirmUpStoreJson(store) {
    return JSON.stringify(normalizeFirmUpStore(store), null, 2) + '\n';
  }

  function applyOutcomesToFirmUp(store, outcomes, opts) {
    var norm = normalizeFirmUpStore(store);
    var options = opts && typeof opts === 'object' ? opts : {};
    var day = typeof options.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(options.day) ? options.day : todayIso();
    var moveDays = options.moveOnDays ? Math.max(1, Math.min(3, Math.round(Number(options.moveOnDays)))) : norm.moveOnDays;
    norm.moveOnDays = moveDays;
    (Array.isArray(outcomes) ? outcomes : []).forEach(function (o) {
      if (!o || !o.entry || !o.entry.word) return;
      var k = wordKey(o.entry.word);
      var existing = norm.words[k];
      if (!o.firstTryGotIt) {
        norm.words[k] = {
          entry: {
            word: o.entry.word,
            pos: o.entry.pos || '',
            def: o.entry.def || '',
            example: o.entry.example || ''
          },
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

  function createVocabSession(newEntries, opts) {
    var options = opts && typeof opts === 'object' ? opts : {};
    var firmUp = Array.isArray(options.firmUpEntries) ? options.firmUpEntries : [];
    var learners = parseLearnerCodes(Array.isArray(options.learners) ? options.learners.join(', ') : (options.learners || ''));
    var seen = Object.create(null);
    var queue = [];
    function pushEntry(e, isFirmUp) {
      if (!e || !e.word || queue.length >= MAX_WORDS + 10) return;
      var k = wordKey(e.word);
      if (!k || seen[k]) return;
      seen[k] = true;
      queue.push({
        key: k,
        entry: {
          word: String(e.word).trim().slice(0, 60),
          pos: String(e.pos || '').trim().slice(0, 24),
          def: String(e.def || '').trim().slice(0, 240) || ('meaning of ' + String(e.word).trim()),
          example: String(e.example || '').trim().slice(0, 280)
        },
        isFirmUp: !!isFirmUp,
        isRecheck: false,
        recheckNum: 0
      });
    }
    firmUp.forEach(function (e) { pushEntry(e, true); });
    (Array.isArray(newEntries) ? newEntries : []).forEach(function (e) { pushEntry(e, false); });

    var idx = 0;
    var phase = 'show';
    var revealed = false;
    var startedAt = Date.now();
    var itemStartedAt = startedAt;
    var perWord = Object.create(null);
    var perLearner = Object.create(null);
    learners.forEach(function (code) { perLearner[code] = Object.create(null); });
    var recheckCount = Object.create(null);

    function current() { return idx < queue.length ? queue[idx] : null; }

    function ensureRecordIn(map, item) {
      if (!map[item.key]) {
        map[item.key] = {
          entry: item.entry,
          word: item.entry.word,
          def: item.entry.def,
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
        phase = current() && current().isRecheck ? 'ask' : 'show';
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
        idx: idx,
        phase: phase,
        revealed: revealed,
        queue: queue.slice(),
        recheckCount: Object.assign(Object.create(null), recheckCount),
        perWord: cloneMap(perWord),
        perLearner: learnersCopy
      });
      if (undoStack.length > 40) undoStack.shift();
    }
    function undo() {
      if (!undoStack.length) return false;
      var snap = undoStack.pop();
      idx = snap.idx;
      phase = snap.phase;
      revealed = snap.revealed;
      queue = snap.queue;
      recheckCount = snap.recheckCount;
      perWord = snap.perWord;
      perLearner = snap.perLearner;
      itemStartedAt = Date.now();
      return true;
    }

    function markGroup(gotItMap, nowMs) {
      var item = current();
      if (!item) return null;
      pushUndo();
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
      var rec = ensureRecordIn(perWord, item);
      rec.tries++;
      rec.timeMs += elapsed;
      if (rec.firstTryGotIt === null) rec.firstTryGotIt = allRight;
      if (item.isRecheck) rec.rechecked = true;
      rec.finalGotIt = allRight;
      if (allRight) {
        idx++;
        phase = current() && current().isRecheck ? 'ask' : 'show';
        revealed = false;
        itemStartedAt = Date.now();
        return { action: 'next', done: idx >= queue.length };
      }
      var prevChecks = recheckCount[item.key] || 0;
      var scheduled = false;
      if (prevChecks < MAX_RECHECKS) {
        recheckCount[item.key] = prevChecks + 1;
        var recheckItem = {
          key: item.key,
          entry: item.entry,
          isFirmUp: item.isFirmUp,
          isRecheck: true,
          recheckNum: recheckCount[item.key]
        };
        queue.splice(Math.min(queue.length, idx + 3), 0, recheckItem);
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
      var outcomes = Object.keys(perWord).map(function (k) { return perWord[k]; });
      var outcomesByLearner = {};
      learners.forEach(function (code) {
        outcomesByLearner[code] = Object.keys(perLearner[code]).map(function (k) { return perLearner[code][k]; });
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
        taughtWords: outcomes.map(function (o) { return o.word; }),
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

  function csvCell(v) { return CORE.csvCell(v, { alwaysQuote: true, flattenNewlines: true }); }

  function buildVocabResultCsv(summary, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var title = String(o.title || 'Teach Vocabulary').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 80) || 'Teach Vocabulary';
    var startedIso = new Date(summary.startedAt || Date.now()).toISOString();
    var finishedIso = new Date(summary.finishedAt || Date.now()).toISOString();
    var durationS = Math.max(1, Math.round(((summary.finishedAt || Date.now()) - (summary.startedAt || Date.now())) / 1000));
    var baseSessionId = 'vteach-' + startedIso.replace(/[^0-9]/g, '').slice(0, 14);
    var packetId = 'vocab-teach-studio-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32);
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
          'vocab-teach-studio-1',
          'A',
          'practice',
          learnerName,
          startedIso,
          finishedIso,
          String(durationS),
          String(idx + 1),
          'vt-' + (idx + 1),
          'vocab_meaning',
          title,
          'yes',
          item.word,
          item.def,
          item.finalGotIt ? item.def : 'not_yet',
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

  function buildVocabScriptHtml(entries, opts) {
    var list = Array.isArray(entries) ? entries.filter(function (e) { return e && e.word; }) : [];
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var title = String(o.title || 'Vocabulary Direct Instruction Script').trim().slice(0, 100);
    var learners = parseLearnerCodes(Array.isArray(o.learners) ? o.learners.join(', ') : (o.learners || ''));
    var useCvd = !!o.cvdPalette;
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
    var cssLines = [
      ':root{color-scheme:light}',
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.45;color:#111;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.4em}',
      '.meta{margin:0 0 10px;color:#333}',
      '.routine{margin:0 0 12px;padding:8px 10px;border:1.5px solid #222;border-radius:6px}',
      'table{width:100%;border-collapse:collapse;margin:8px 0 14px}',
      'th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top}',
      'th{background:#f2f2f2}',
      '.wd{font-weight:700;font-size:1.05em}',
      '.ex{margin-top:3px;font-size:.92em;color:#333}',
      '.tally{white-space:nowrap;font-family:monospace;text-align:center}',
      '.fix{padding:8px 10px;border:1px dashed #333;border-radius:6px}',
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}'
    ];
    if (useCvd) {
      cssLines.push(
        ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}',
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}',
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}',
        ':root[data-cvd-palette="okabe-ito"] .routine{border:2px solid #0072B2;border-left:5px solid #009E73;background:#F5FAFD}',
        ':root[data-cvd-palette="okabe-ito"] .wd{color:#003B5C}',
        ':root[data-cvd-palette="okabe-ito"] .fix{border:2px dashed #D55E00;background:#FFF8F2}'
      );
    }
    cssLines.push(
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}',
      '@media (forced-colors: active){body,.routine,.fix,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}.meta,.ex{color:CanvasText}}',
      '@media (forced-colors:active){:focus-visible{outline:3px solid Highlight;outline-offset:2px}}',
      '@media print{body{padding:0;color:#000;background:#fff}.meta,.ex,.wd{color:#000}.routine,.fix,th,td{background:#fff;border-color:#000;color:#000}}'
    );
    var css = cssLines.join('\n');
    var studentCols = learners.length > 1
      ? learners.map(function (c) { return '<th scope="col">' + escHtml(c) + '</th>'; }).join('')
      : '<th scope="col">First try</th><th scope="col">Delayed return</th>';
    var bodyRows = list.map(function (e, i) {
      var tallyCells = learners.length > 1
        ? learners.map(function () { return '<td class="tally">[ ] +  [ ] \u2212</td>'; }).join('')
        : '<td class="tally">[ ] + &nbsp; [ ] \u2212</td><td class="tally">[ ] + &nbsp; [ ] \u2212</td>';
      return '<tr><td>' + (i + 1) + '</td><td class="wd">' + escHtml(e.word) + '</td><td>' + escHtml(e.def || '') +
        (e.example ? ('<div class="ex"><em>Example:</em> ' + escHtml(e.example) + '</div>') : '') + '</td>' + tallyCells + '</tr>';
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
      '<p class="meta">Teacher desk script · ' + list.length + (list.length === 1 ? ' word' : ' words') + ' · Code names: ' + escHtml(learners.join(', ')) + ' · Zero AI, offline</p>',
      '<p class="routine"><strong>3-Step Routine:</strong> (1) <strong>Say &amp; see (I do):</strong> pronounce the word, give the plain meaning, and read the example. (2) <strong>Say together &amp; partner talk (We do):</strong> choral read and use the word in a sentence. (3) <strong>Meaning check (You do):</strong> cover the meaning, wait 3 seconds, mark <strong>+</strong> (Got it) or <strong>\u2212</strong> (Not yet).</p>',
      '<table aria-label="Vocabulary direct instruction desk script"><thead><tr><th scope="col">#</th><th scope="col">Word</th><th scope="col">Plain Meaning &amp; Example</th>' + studentCols + '</tr></thead><tbody>',
      bodyRows,
      '</tbody></table>',
      '<section class="fix"><strong>Fix a miss right away (4 steps):</strong> (1) My turn: give the plain meaning plus one clear example and non-example. (2) Together: say the word and meaning together. (3) Your turn: student explains in their own words. (4) Return to every <strong>\u2212</strong> word after 2 intervening words and queue for tomorrow’s 1-minute firm-up.</section>',
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }

  function buildOfflineVocabPractice(entries, opts) {
    var o = opts || {};
    var cleanStr = function (v, max) {
      return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 200);
    };
    var vb = o.vocabBuilder || (typeof root !== 'undefined' && root.AlloPacketVocab) || null;
    var loader = o.loader || (typeof root !== 'undefined' && root.AlloWordSoundsTakeHome) || null;
    if (!vb || typeof vb.draftRows !== 'function' || typeof vb.lessonFromVocab !== 'function' || typeof vb.buildVocabPacket !== 'function') {
      return { ok: false, error: 'Offline Vocabulary Practice builder is not loaded on this page.' };
    }
    if (!loader || typeof loader.buildHtml !== 'function') {
      return { ok: false, error: 'Offline practice file loader is not loaded on this page.' };
    }
    var valid = (Array.isArray(entries) ? entries : []).filter(function (e) {
      return e && cleanStr(e.word, 48) && cleanStr(e.def, 220);
    });
    if (valid.length < 4) {
      return { ok: false, error: 'Teach at least 4 vocabulary words with meanings to build an offline multiple-choice practice file (currently ' + valid.length + ').' };
    }
    var wordEdits = Object.create(null);
    valid.forEach(function (e) {
      var k = vb.keyOf(e.word);
      if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      wordEdits[k] = {
        def: cleanStr(e.def, 220),
        example: cleanStr(e.example || '', 260),
        pos: cleanStr(e.pos || '', 24)
      };
    });
    var rows = vb.draftRows({
      words: valid.map(function (e) { return e.word; }),
      bank: null,
      edits: { words: wordEdits }
    });
    var types = ['meaning', 'word'];
    var blankReady = rows.filter(function (r) { return r && r.blank && r.blank.ask && Array.isArray(r.blank.wrong) && r.blank.wrong.length >= 2; }).length;
    if (blankReady >= 2) types.push('blank');
    var title = cleanStr(o.title || 'Vocabulary Practice', 100);
    var lesson = vb.lessonFromVocab({
      loader: loader,
      rows: rows,
      types: types,
      mode: 'practice',
      title: title,
      readAloud: true
    });
    var buildInput = {
      lesson: lesson,
      loader: loader,
      rows: rows,
      repeatMissed: true,
      teachMissed: true,
      previewWords: true
    };
    var learner = cleanStr(o.learner || '', 40);
    if (learner && learner.indexOf(',') < 0 && learner !== 'SmallGroup') buildInput.learner = learner;
    var hl = cleanStr(o.homeLanguage || '', 12).toLowerCase();
    if (/^[a-z]{2,8}$/.test(hl)) {
      buildInput.homeLanguages = [hl];
      if (o.stationBilingual) buildInput.stationBilingual = o.stationBilingual;
    }
    var built = vb.buildVocabPacket(buildInput);
    var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'vocab';
    return {
      ok: true,
      html: built.html,
      manifest: built.manifest,
      sha256: built.sha256,
      filename: 'Packets-vocab-practice-' + slug + '-' + todayIso() + '.html',
      wordCount: rows.length,
      types: types
    };
  }

  function parseHashWords(hashStr) {
    var m = /(?:^|[#&])words=([^&]+)/.exec(String(hashStr || ''));
    if (!m) return [];
    var decoded = '';
    try { decoded = decodeURIComponent(m[1]); } catch (_) { return []; }
    var out = [];
    var seen = Object.create(null);
    decoded.split(/[,;\r\n]+/).forEach(function (raw) {
      var w = String(raw || '').replace(/[^A-Za-z'-]/g, '').trim().slice(0, 48);
      var k = wordKey(w);
      if (!k || seen[k] || out.length >= MAX_WORDS) return;
      seen[k] = true;
      out.push(w);
    });
    return out;
  }

  function parseHashLearners(hashStr) {
    var m = /(?:^|[#&])learners=([^&]+)/.exec(String(hashStr || ''));
    if (!m) return [];
    var decoded = '';
    try { decoded = decodeURIComponent(m[1]); } catch (_) { return []; }
    var raw = parseLearnerCodes(decoded);
    return (raw.length === 1 && raw[0] === 'SmallGroup' && !/smallgroup/i.test(decoded)) ? [] : raw;
  }

  function parseHashFrom(hashStr) {
    var m = /(?:^|[#&])from=([^&]+)/i.exec(String(hashStr || ''));
    if (!m) return '';
    try { return CORE.cleanStr(decodeURIComponent(m[1].replace(/\+/g, ' ')), 40).toLowerCase(); } catch (_) { return ''; }
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }

  function copyTextOffline(doc, win, text, onOk, onFail) { return CORE.copyTextOffline(doc, win, text, onOk, onFail); }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('vt-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var firmUpStore = normalizeFirmUpStore(null);
    var firmUpCtrl = null;
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('vt-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'vt-sr-status';
        node.className = 'sr-only';
        node.setAttribute('role', 'status');
        node.setAttribute('aria-live', 'polite');
        node.setAttribute('aria-atomic', 'true');
        doc.body.appendChild(node);
      }
      return node;
    }

    function announce(msg) {
      var sr = ensureSrStatus();
      if (sr) sr.textContent = msg == null ? '' : String(msg);
    }

    function applyCvdPalette(on) {
      cvdPalette = !!on;
      if (doc && doc.documentElement) {
        if (cvdPalette) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = $('vt-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('vt-cvd-toggle')) return $('vt-cvd-toggle');
      var host = ($('vt-board-toggle') && $('vt-board-toggle').parentNode) || $('vt-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'vt-cvd-toggle';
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
    try {
      var saved = win.localStorage && win.localStorage.getItem(STORE_KEY);
      if (saved) {
        firmUpStore = normalizeFirmUpStore(safeParseJson(saved));
        if ($('vt-remember-firmup')) $('vt-remember-firmup').checked = true;
      }
    } catch (_) {}

    var presetSel = $('vt-preset');
    var emptyOpt = doc.createElement('option');
    emptyOpt.value = '';
    emptyOpt.textContent = 'Choose a starter word set…';
    presetSel.appendChild(emptyOpt);
    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.title + ' (' + p.entries.length + ' words)';
      presetSel.appendChild(opt);
    });

    var langSelect = $('vt-home-lang');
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
      if (firmUpCtrl) { firmUpCtrl.setStore(firmUpStore, true); return; }
      try {
        if (!win.localStorage) return;
        if ($('vt-remember-firmup') && $('vt-remember-firmup').checked) {
          win.localStorage.setItem(STORE_KEY, JSON.stringify(firmUpStore));
        } else {
          win.localStorage.removeItem(STORE_KEY);
        }
      } catch (_) {}
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('vt-firmup-banner');
      if (!box) return;
      box.hidden = !active.length;
      if (!active.length) return;
      $('vt-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' word' : ' words') + ')';
      $('vt-firmup-list').textContent = active.map(function (e) { return e.word; }).join(', ');
      if ($('vt-move-days')) $('vt-move-days').value = String(firmUpStore.moveOnDays || DEFAULT_MOVE_ON_DAYS);
    }

    presetSel.addEventListener('change', function () {
      var found = PRESETS.find(function (p) { return p.id === presetSel.value; });
      if (!found) return;
      $('vt-words').value = formatVocabLines(found.entries);
      $('vt-words-hint').textContent = 'Loaded ' + found.entries.length + ' words. Edit meanings or examples freely.';
      announce('Loaded preset: ' + found.title + '.');
    });

    // Optional deterministic vocabulary builder (graceful no-op if AlloPacketDiBuilder absent)
    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && typeof diBuilder.buildVocabSet === 'function' && $('vt-custom-builder') && $('vt-gen-build') && $('vt-gen-next')) {
      var vtGenSeed = 20261218;
      var runVocabGen = function (nextVar) {
        if (nextVar) vtGenSeed += 1;
        var res = diBuilder.buildVocabSet({
          domain: $('vt-gen-domain') ? $('vt-gen-domain').value : 'science',
          count: $('vt-gen-count') ? Math.max(4, Math.min(10, Math.round(Number($('vt-gen-count').value) || 5))) : 5,
          seed: vtGenSeed
        });
        if (!res || !res.lines) {
          if ($('vt-gen-status')) $('vt-gen-status').textContent = 'Could not build a vocabulary set with those settings.';
          return;
        }
        presetSel.value = '';
        $('vt-words').value = res.lines;
        if (typeof win.Event === 'function') {
          $('vt-words').dispatchEvent(new win.Event('input', { bubbles: true }));
        }
        var parsedCount = parseVocabLines(res.lines).length;
        if ($('vt-words-hint')) $('vt-words-hint').textContent = 'Loaded ' + parsedCount + ' custom words. Edit meanings or examples freely.';
        if ($('vt-gen-status')) $('vt-gen-status').textContent = 'Built: ' + (res.summary || 'Custom vocabulary set loaded.');
        announce('Built custom vocabulary set: ' + (res.summary || 'loaded') + '.');
      };
      $('vt-gen-build').addEventListener('click', function () { vtGenSeed = 20261218; runVocabGen(false); });
      $('vt-gen-next').addEventListener('click', function () { runVocabGen(true); });
    }
    var rawHash = win.location && win.location.hash;
    var handedLearners = parseHashLearners(rawHash);
    var handedFrom = parseHashFrom(rawHash);
    if (handedLearners.length && $('vt-learner')) {
      $('vt-learner').value = handedLearners.join(', ');
    }
    var handedWords = parseHashWords(rawHash);
    if (handedWords.length) {
      presetSel.value = '';
      $('vt-words').value = handedWords.join('\n');
      $('vt-words-hint').textContent = 'Loaded ' + handedWords.length + ' flagged words from your reading session.';
    } else if (!$('vt-words').value.trim()) {
      presetSel.value = PRESETS[0].id;
      $('vt-words').value = formatVocabLines(PRESETS[0].entries);
    }
    if (handedLearners.length || handedWords.length || handedFrom) {
      try { if (win.history && win.history.replaceState) win.history.replaceState(null, '', String(win.location.href || '').split('#')[0]); } catch (_) {}
    }
    if (handedFrom && CORE && typeof CORE.mountReturnContextBanner === 'function') {
      CORE.mountReturnContextBanner(doc, win, {
        from: handedFrom,
        learners: handedLearners,
        setupHost: $('vt-setup'),
        doneHost: $('vt-done')
      });
    }

    if ($('vt-lookup-bank')) {
      $('vt-lookup-bank').addEventListener('click', async function () {
        var entries = parseVocabLines($('vt-words').value);
        if (!entries.length) { $('vt-words-hint').textContent = 'Type one or more English words first.'; return; }
        var bank = win.AlloVocabBank;
        if (!bank || typeof bank.load !== 'function') {
          $('vt-words-hint').textContent = 'Offline word bank is unavailable in this browser context; type word | meaning lines directly.';
          return;
        }
        $('vt-words-hint').textContent = 'Looking up meanings from offline word bank…';
        try {
          await bank.load();
          if (typeof bank.ensureForWords === 'function') {
            await bank.ensureForWords(entries.map(function (e) { return e.word; })).catch(function () {});
          }
          var filled = 0;
          entries.forEach(function (e) {
            if (e.def) return;
            var senses = typeof bank.senses === 'function' ? bank.senses(e.word) : null;
            if (Array.isArray(senses) && senses.length && senses[0] && senses[0].def) {
              e.def = senses[0].def;
              if (!e.example && senses[0].example) e.example = senses[0].example;
              filled++;
            }
          });
          $('vt-words').value = formatVocabLines(entries);
          $('vt-words-hint').textContent = filled
            ? ('Filled ' + filled + ' meaning(s) from the offline word bank.')
            : 'All words already have meanings (or none matched the offline bank; edit lines directly).';
        } catch (_) {
          $('vt-words-hint').textContent = 'Could not load offline bank shards here; type word | meaning | example lines directly.';
        }
      });
    }

    if (CORE && typeof CORE.wireFirmUpControls === 'function') {
      firmUpCtrl = CORE.wireFirmUpControls({
        doc: doc,
        win: win,
        storageKey: STORE_KEY,
        kind: FIRMUP_KIND,
        bucket: 'words',
        rememberCheckbox: $('vt-remember-firmup'),
        moveDaysSelect: $('vt-move-days'),
        bannerEl: $('vt-firmup-banner'),
        learnerInput: $('vt-learner'),
        statusEl: $('vt-setup-status'),
        normalizeStore: normalizeFirmUpStore,
        mergeStores: mergeFirmUpStores,
        activeEntries: activeFirmUpEntries,
        onStoreChange: function (st) { firmUpStore = st; renderFirmUpBanner(); }
      });
    } else {
      if ($('vt-remember-firmup')) $('vt-remember-firmup').addEventListener('change', persistFirmUpIfOptedIn);
      if ($('vt-move-days')) {
        $('vt-move-days').addEventListener('change', function () {
          firmUpStore.moveOnDays = Math.max(1, Math.min(3, Math.round(Number($('vt-move-days').value) || DEFAULT_MOVE_ON_DAYS)));
          persistFirmUpIfOptedIn();
        });
      }
    }
    if ($('vt-load-firmup') && $('vt-firmup-file')) {
      $('vt-load-firmup').addEventListener('click', function () { $('vt-firmup-file').click(); });
      $('vt-firmup-file').addEventListener('change', function () {
        var f = $('vt-firmup-file').files && $('vt-firmup-file').files[0];
        $('vt-firmup-file').value = '';
        if (!f) return;
        var sh = typeof window !== 'undefined' ? window.AlloPacketStudioHelpers : null;
        var withinLimit = (sh && typeof sh.isFileWithinLimit === 'function')
          ? sh.isFileWithinLimit(f, 2 * 1024 * 1024)
          : (typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
        if (!withinLimit) { $('vt-setup-status').textContent = 'That firm-up file is too large (max 2 MB).'; return; }
        f.text().then(function (txt) {
          var parsed = safeParseJson(txt);
          if (!parsed || parsed.kind !== FIRMUP_KIND) {
            $('vt-setup-status').textContent = 'That file is not a Vocabulary Teaching Studio firm-up (.json) file.';
            return;
          }
          if (firmUpCtrl) {
            firmUpCtrl.mergeImported(parsed);
          } else {
            firmUpStore = mergeFirmUpStores(firmUpStore, parsed);
            renderFirmUpBanner();
            persistFirmUpIfOptedIn();
          }
          $('vt-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' firm-up word(s) from ' + f.name + ').';
        }, function () {
          $('vt-setup-status').textContent = 'Could not read that firm-up file.';
        });
      });
    }
    renderFirmUpBanner();

    var session = null;
    var activeTitle = 'Teach Vocabulary';
    var waitTimer = null;
    var lastSummary = null;
    var pendingGroupMarks = Object.create(null);

    function resetGroupMarks() {
      pendingGroupMarks = Object.create(null);
      if (!session) return;
      session.learners().forEach(function (code) { pendingGroupMarks[code] = true; });
    }
    function stopWaitTimer() {
      if (waitTimer) { win.clearInterval(waitTimer); waitTimer = null; }
    }
    if (win && typeof win.addEventListener === 'function') win.addEventListener('pagehide', stopWaitTimer);
    function startWaitTimer() {
      stopWaitTimer();
      var bar = $('vt-wait-bar'), lbl = $('vt-wait-label');
      if (!bar || !lbl) return;
      var waitMs = (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.getStudioWaitMs === 'function')
        ? win.AlloPacketFamilyNote.getStudioWaitMs(doc, WAIT_MS) : WAIT_MS;
      if (waitMs <= 0) { if ($('vt-wait-wrap')) $('vt-wait-wrap').hidden = true; return; }
      var startMs = Date.now();
      var waitSec = Math.round(waitMs / 1000);
      bar.max = waitMs;
      bar.value = 0;
      lbl.textContent = waitSec + '-second wait…';
      waitTimer = win.setInterval(function () {
        var elapsed = Date.now() - startMs;
        bar.value = Math.min(waitMs, elapsed);
        if (elapsed >= waitMs) {
          stopWaitTimer();
          lbl.textContent = waitSec + ' seconds up — reveal meaning or mark Got it / Not yet.';
        }
      }, 100);
    }

    function renderGroupChips(showGroup) {
      var host = $('vt-group-marks');
      if (!host) return;
      host.replaceChildren();
      host.hidden = !showGroup;
      if (!showGroup || !session) return;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'vt-student-chip';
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
      var bar = $('vt-bilingual-bar');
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

    function renderLive() {
      if (!session) return;
      if (session.isDone()) { finishSession(); return; }
      var item = session.current();
      var q = session.queue();
      var ph = session.phase();
      var rev = session.revealed();
      var isMulti = session.learners().length > 1;
      $('vt-progress').textContent = (session.index() + 1) + ' of ' + q.length;
      var tag = $('vt-tag');
      if (item.isRecheck) { tag.textContent = 'Delayed return #' + item.recheckNum; tag.hidden = false; }
      else if (item.isFirmUp) { tag.textContent = '1-minute firm-up'; tag.hidden = false; }
      else { tag.textContent = ''; tag.hidden = true; }

      $('vt-word').textContent = item.entry.word;
      $('vt-pos').textContent = item.entry.pos || '';
      $('vt-pos').hidden = !item.entry.pos;
      renderBilingualBar(ph);

      var mBox = $('vt-meaning-box');
      if (cvdPalette) mBox.setAttribute('data-cvd-palette', 'okabe-ito');
      else mBox.removeAttribute('data-cvd-palette');
      var tier = presetSel && presetSel.value === 'science-habitats' ? 'tier3' : 'tier2';
      mBox.setAttribute('data-cvd-tier', tier);
      if (item.entry.pos) $('vt-pos').setAttribute('data-cvd-pos', item.entry.pos.toLowerCase());
      else $('vt-pos').removeAttribute('data-cvd-pos');
      if (ph === 'ask' && !rev) {
        mBox.classList.add('vt-meaning-hidden');
        $('vt-meaning').textContent = 'Meaning covered — tell what "' + item.entry.word + '" means in your own words.';
        $('vt-example').hidden = true;
      } else {
        mBox.classList.remove('vt-meaning-hidden');
        $('vt-meaning').textContent = 'Meaning: ' + item.entry.def;
        $('vt-example').textContent = item.entry.example ? ('Example: ' + item.entry.example) : '';
        $('vt-example').hidden = !item.entry.example;
      }

      var cvdCue = $('vt-cvd-cue');
      if (!cvdCue && mBox && mBox.parentNode) {
        cvdCue = doc.createElement('div');
        cvdCue.id = 'vt-cvd-cue';
        cvdCue.className = 'vt-cvd-cue';
        mBox.parentNode.insertBefore(cvdCue, mBox.nextSibling);
      }
      if (cvdCue) {
        cvdCue.replaceChildren();
        cvdCue.hidden = !cvdPalette;
        if (cvdPalette) cvdCue.appendChild(buildVocabCvdLegendSvg(doc, tier));
      }

      $('vt-correction').hidden = ph !== 'fix';
      $('vt-wait-wrap').hidden = ph !== 'ask' || rev;
      if ($('vt-undo')) $('vt-undo').hidden = !session.canUndo();

      if (ph === 'show') {
        stopWaitTimer(); renderGroupChips(false);
        $('vt-step-label').textContent = 'Step 1 · Say & see (I do)';
        $('vt-prompt').textContent = 'My turn: "The word is ' + item.entry.word + '." Read the plain meaning and example clearly.';
        $('vt-next-phase').hidden = false; $('vt-next-phase').textContent = 'Say together (Space)';
        $('vt-reveal').hidden = true; $('vt-got-it').hidden = true; $('vt-not-yet').hidden = true;
        if ($('vt-save-group-turn')) $('vt-save-group-turn').hidden = true;
      } else if (ph === 'together') {
        stopWaitTimer(); renderGroupChips(false);
        $('vt-step-label').textContent = 'Step 2 · Say together & partner talk (We do)';
        $('vt-prompt').textContent = 'Together: say "' + item.entry.word + '" with me, then turn to a partner and use it in a sentence.';
        $('vt-next-phase').hidden = false; $('vt-next-phase').textContent = 'Meaning check (Space)';
        $('vt-reveal').hidden = true; $('vt-got-it').hidden = true; $('vt-not-yet').hidden = true;
        if ($('vt-save-group-turn')) $('vt-save-group-turn').hidden = true;
      } else if (ph === 'ask') {
        $('vt-step-label').textContent = item.isRecheck ? 'Delayed return · Meaning check (You do)' : 'Step 3 · Meaning check (You do)';
        $('vt-prompt').textContent = rev
          ? 'Meaning shown. Mark Got it or Not yet.'
          : ('Your turn: what does "' + item.entry.word + '" mean? Wait 3 seconds.');
        $('vt-next-phase').hidden = true;
        $('vt-reveal').hidden = rev;
        if (isMulti) {
          renderGroupChips(true);
          $('vt-got-it').hidden = false; $('vt-got-it').textContent = 'All Got it (G)';
          $('vt-not-yet').hidden = true;
          if ($('vt-save-group-turn')) $('vt-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('vt-got-it').hidden = false; $('vt-got-it').textContent = 'Got it (G)';
          $('vt-not-yet').hidden = false;
          if ($('vt-save-group-turn')) $('vt-save-group-turn').hidden = true;
        }
        if (!rev) startWaitTimer(); else stopWaitTimer();
      } else if (ph === 'fix') {
        stopWaitTimer(); renderGroupChips(false);
        $('vt-step-label').textContent = 'Correction · Fix a miss right away';
        $('vt-prompt').textContent = item.entry.word + ' — ' + item.entry.def;
        $('vt-fix-model').textContent = '"' + item.entry.word + ' means ' + item.entry.def + '." Give one clear example and one non-example.';
        $('vt-next-phase').hidden = true; $('vt-reveal').hidden = true; $('vt-got-it').hidden = true; $('vt-not-yet').hidden = true;
        if ($('vt-save-group-turn')) $('vt-save-group-turn').hidden = true;
      }
    }

    function finishSession() {
      stopWaitTimer();
      doc.body.classList.remove('vt-board-mode');
      if ($('vt-board-toggle')) $('vt-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('vt-live').hidden = true;
      $('vt-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('vt-done'), { block: 'start' });
      var total = lastSummary.outcomes.length;
      $('vt-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' word' : ' words') + ' (' + activeTitle + '). Save the teaching record for Add up results or build follow-up vocabulary practice.';
      announce('Vocabulary lesson complete. Taught ' + total + (total === 1 ? ' word.' : ' words.'));
      var stats = $('vt-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Fixed on delayed return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'vt-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if (lastSummary.needFirmUp.length) {
        $('vt-still-box').hidden = false;
        $('vt-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return o.word + ' (' + o.def + ')'; }).join(' · ');
      } else {
        $('vt-still-box').hidden = true;
      }
      if ($('vt-done-lesson-block')) {
        var vtMissedW = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
          ? lastSummary.needFirmUp.map(function (o) { return o.word; })
          : ((lastSummary && Array.isArray(lastSummary.taughtEntries)) ? lastSummary.taughtEntries.map(function (e) { return e.word; }) : []);
        $('vt-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners, vtMissedW));
      }
      if ($('vt-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('vt-group-breakdown'), lastSummary, {
          studioPage: 'packets-vocab-teach.html',
          forwardWords: true,
          labelOf: function (e) { return e ? (e.word || '') : ''; },
          offlineQuizHrefOf: function (entries, code) {
            var list = entries.slice();
            var seenW = Object.create(null);
            list.forEach(function (e) { if (e && e.word) seenW[String(e.word).toLowerCase()] = true; });
            if (list.length < 2) {
              parseVocabLines($('vt-words').value).forEach(function (e) {
                if (list.length < 3 && e && e.word && !seenW[e.word.toLowerCase()]) {
                  seenW[e.word.toLowerCase()] = true;
                  list.push(e);
                }
              });
            }
            return buildOfflineQuizHandoffHref(code + ' — Vocabulary Exit Ticket', buildVocabFormLines(list));
          }
        });
      }
      $('vt-done-status').textContent = '';
    }

    $('vt-start').addEventListener('click', function () {
      var entries = parseVocabLines($('vt-words').value);
      var useFirmUp = $('vt-include-firmup') && $('vt-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!entries.length && !useFirmUp.length) {
        $('vt-setup-status').textContent = 'Enter at least one vocabulary word or choose a starter word set first.';
        return;
      }
      var selPreset = PRESETS.find(function (p) { return p.id === presetSel.value; });
      activeTitle = selPreset ? selPreset.title : 'Teach Vocabulary';
      session = createVocabSession(entries, { firmUpEntries: useFirmUp, learners: parseLearnerCodes($('vt-learner').value) });
      resetGroupMarks();
      $('vt-setup-status').textContent = '';
      $('vt-setup').hidden = true;
      $('vt-done').hidden = true;
      $('vt-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('vt-live'), { block: 'start' });
      announce('Started live vocabulary lesson: ' + activeTitle + '.');
    });

    function downloadDeskScript(list, statusEl) {
      var entries = list && list.length ? list : parseVocabLines($('vt-words').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one word first.'; return; }
      var html = buildVocabScriptHtml(entries, { title: activeTitle + ' — Desk Script', learners: $('vt-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-vocab-desk-script-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready teacher desk script).';
      announce('Downloaded printable vocabulary desk script ' + name + '.');
    }
    if ($('vt-print-script')) $('vt-print-script').addEventListener('click', function () { downloadDeskScript(null, $('vt-setup-status')); });
    if ($('vt-done-script')) $('vt-done-script').addEventListener('click', function () { downloadDeskScript(lastSummary && lastSummary.taughtEntries, $('vt-done-status')); });

    $('vt-next-phase').addEventListener('click', function () {
      if (session) {
        var nextPh = session.advancePhase();
        resetGroupMarks();
        renderLive();
        announce('Moved to ' + (nextPh === 'together' ? 'Step 2: Say together and partner talk.' : 'Step 3: Meaning check.'));
      }
    });
    $('vt-reveal').addEventListener('click', function () {
      if (session) {
        session.reveal();
        var cur = session.current();
        renderLive();
        announce(cur && cur.entry ? ('Revealed meaning: ' + cur.entry.word + ' means ' + cur.entry.def + '.') : 'Revealed meaning.');
      }
    });
    $('vt-got-it').addEventListener('click', function () {
      if (session) {
        session.mark(true);
        resetGroupMarks();
        renderLive();
        if (session && !session.isDone()) announce('Marked Got it.');
      }
    });
    $('vt-not-yet').addEventListener('click', function () {
      if (session) {
        session.mark(false);
        resetGroupMarks();
        renderLive();
        announce('Marked Not yet. Review meaning correction.');
      }
    });
    if ($('vt-save-group-turn')) {
      $('vt-save-group-turn').addEventListener('click', function () {
        if (!session) return;
        session.markGroup(pendingGroupMarks); resetGroupMarks(); renderLive();
        announce('Recorded small-group marks.');
      });
    }
    $('vt-fix-continue').addEventListener('click', function () {
      if (session) {
        session.advancePhase();
        resetGroupMarks();
        renderLive();
        if (session && !session.isDone()) announce('Continuing to next vocabulary word.');
      }
    });
    if ($('vt-undo')) {
      $('vt-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); }
      });
    }
    $('vt-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('vt-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('vt-board-mode');
      $('vt-live').hidden = true; $('vt-setup').hidden = false;
    });
    $('vt-teach-again').addEventListener('click', function () {
      $('vt-done').hidden = true; $('vt-setup').hidden = false;
    });
    if ($('vt-reteach-missed')) {
      $('vt-reteach-missed').addEventListener('click', function () {
        var parsedAll = parseVocabLines($('vt-words').value);
        var byWord = Object.create(null);
        parsedAll.forEach(function (e) { if (e && e.word) byWord[e.word.toLowerCase()] = e; });
        var missedEntries = lastSummary && Array.isArray(lastSummary.needFirmUp)
          ? lastSummary.needFirmUp.map(function (o) {
              if (!o) return null;
              if (o.entry) return o.entry;
              var found = o.word ? byWord[String(o.word).toLowerCase()] : null;
              return found || (o.word ? { word: o.word, def: o.def || '', example: o.example || '' } : null);
            }).filter(Boolean)
          : [];
        if (!missedEntries.length) return;
        session = createVocabSession(missedEntries, {
          firmUpEntries: [],
          learners: (lastSummary && Array.isArray(lastSummary.learners) && lastSummary.learners.length)
            ? lastSummary.learners.slice()
            : parseLearnerCodes($('vt-learner').value)
        });
        resetGroupMarks();
        $('vt-done').hidden = true;
        $('vt-setup').hidden = true;
        $('vt-live').hidden = false;
        renderLive();
      });
    }
    CORE.mountShortcutToggle(doc, $('vt-board-toggle') && $('vt-board-toggle').parentNode, { toggleId: 'vt-board-toggle' });
    $('vt-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('vt-board-mode');
      $('vt-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('vt-text-size')) {
      $('vt-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('vt-text-lg');
        $('vt-text-size').setAttribute('aria-pressed', String(on));
        $('vt-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    function navigateControlGroup(tgt, key) {
      if (!tgt || typeof tgt.closest !== 'function') return false;
      var group = tgt.closest('.vt-board-tools, .vt-controls, #vt-group-marks');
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
        if (!$('vt-live').hidden && doc.body.classList.contains('vt-board-mode')) {
          ev.preventDefault();
          CORE.wireBoardEscapeFocus(doc, { toggleId: 'vt-board-toggle' });
          announce('Board mode turned off.');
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

      if (!CORE.isSingleKeyDisabled(doc) && k === 'c' && $('vt-cvd-toggle')) {
        ev.preventDefault();
        $('vt-cvd-toggle').click();
        return;
      }

      if ($('vt-live').hidden || !session) return;
      var ph = session.phase();
      if (CORE.isSingleKeyDisabled(doc)) return;
      if (k === 'a' && $('vt-text-size')) { ev.preventDefault(); $('vt-text-size').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('vt-board-toggle').click(); return; }
      if (k === 'z' && session.canUndo()) { ev.preventDefault(); if (session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); } return; }
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (ph === 'show' || ph === 'together') { ev.preventDefault(); $('vt-next-phase').click(); }
        else if (ph === 'fix') { ev.preventDefault(); $('vt-fix-continue').click(); }
      } else if (k === 'r' && ph === 'ask' && !session.revealed()) {
        ev.preventDefault(); $('vt-reveal').click();
      } else if (k === 'g' && ph === 'ask') {
        ev.preventDefault(); $('vt-got-it').click();
      } else if (k === 'n' && ph === 'ask') {
        ev.preventDefault(); $('vt-not-yet').click();
      }
    });

    function currentCsv() {
      return buildVocabResultCsv(lastSummary, { title: activeTitle });
    }
    $('vt-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-vocab-teaching-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('vt-done-status').textContent = 'Saved ' + name + '. Drop it onto Add up results anytime.';
      announce('Saved vocabulary results CSV ' + name + '.');
    });
    $('vt-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-vocab-teaching-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('vt-send-sheets').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-vocab-teaching-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('vt-save-firmup').addEventListener('click', function () {
      var name = 'Packets-vocab-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('vt-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up words).';
    });
    $('vt-copy-words').addEventListener('click', function () {
      if (!lastSummary) return;
      var txt = lastSummary.taughtWords.join(', ');
      copyTextOffline(doc, win, txt, function () {
        $('vt-done-status').textContent = 'Copied taught words (' + txt + '). Paste directly into Vocabulary Maker.';
      }, function () {
        $('vt-done-status').textContent = 'Taught words: ' + txt;
      });
    });

    function buildCurrentPracticeFile() {
      if (!lastSummary) return { ok: false, error: 'Complete a vocabulary session first.' };
      var learners = Array.isArray(lastSummary.learners) ? lastSummary.learners : [];
      var list = (lastSummary.taughtEntries && lastSummary.taughtEntries.length >= 4)
        ? lastSummary.taughtEntries
        : parseVocabLines($('vt-words').value);
      return buildOfflineVocabPractice(list, {
        vocabBuilder: win.AlloPacketVocab,
        loader: win.AlloWordSoundsTakeHome,
        title: activeTitle + ' — Practice',
        learner: learners.length === 1 ? learners[0] : '',
        homeLanguage: langSelect ? String(langSelect.value || '') : '',
        stationBilingual: bi
      });
    }
    if ($('vt-build-practice')) {
      $('vt-build-practice').addEventListener('click', function () {
        var res = buildCurrentPracticeFile();
        if (!res.ok) { $('vt-done-status').textContent = res.error; return; }
        downloadBlob(doc, win, res.filename, res.html, 'text/html;charset=utf-8');
        $('vt-done-status').textContent = 'Downloaded ' + res.filename + ' (' + res.wordCount + ' words, ' + res.types.join(' + ') + ' offline practice).';
      });
    }
    if ($('vt-practice-drive')) {
      $('vt-practice-drive').addEventListener('click', function () {
        var res = buildCurrentPracticeFile();
        if (!res.ok) { $('vt-done-status').textContent = res.error; return; }
        if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
          var bytes = new (win.TextEncoder || TextEncoder)().encode(res.html);
          win.AlloPacketHandoff.redirect(
            { name: res.filename, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
            'packets-drive.html', '#deliver-file'
          ).then(function () {
            $('vt-done-status').textContent = 'Sent ' + res.filename + ' to Google Drive delivery.';
          }, function () {
            downloadBlob(doc, win, res.filename, res.html, 'text/html;charset=utf-8');
            $('vt-done-status').textContent = 'Downloaded ' + res.filename + '. Upload it on packets-drive.html.';
          });
        } else {
          downloadBlob(doc, win, res.filename, res.html, 'text/html;charset=utf-8');
          $('vt-done-status').textContent = 'Downloaded ' + res.filename + '. Upload it on packets-drive.html.';
        }
      });
    }
    if ($('vt-done-open-form')) {
      $('vt-done-open-form').addEventListener('click', function () {
        var list = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length >= 2)
          ? lastSummary.taughtEntries : parseVocabLines($('vt-words').value);
        var lines = buildVocabFormLines(list);
        var href = buildDriveFormHandoffHref(activeTitle + ' Vocabulary Quiz', lines);
        if (!href) { $('vt-done-status').textContent = 'Need at least 2 words with meanings to build a Google Form quiz.'; return; }
        win.location.href = href;
      });
    }
    function openOfflineQuiz(entriesList, statusEl, suffix) {
      var list = entriesList && entriesList.length >= 2 ? entriesList : parseVocabLines($('vt-words').value);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Vocabulary Exit Ticket'), buildVocabFormLines(list));
      if (!href) { if (statusEl) statusEl.textContent = 'Need at least 2 words with meanings to build an offline exit ticket.'; return; }
      win.location.href = href;
    }
    if ($('vt-open-offline-quiz')) {
      $('vt-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('vt-setup-status'), ' Vocabulary Exit Ticket'); });
    }
    if ($('vt-save-deep-vocab')) {
      $('vt-save-deep-vocab').addEventListener('click', function () {
        var statusEl = $('vt-setup-status');
        var btn = $('vt-save-deep-vocab');
        var entries = parseVocabLines($('vt-words') ? $('vt-words').value : '');
        if (entries.length < 3) {
          if (statusEl) statusEl.textContent = 'Add at least 3 vocabulary words with meanings first.';
          return;
        }
        var loadOnce = function (src) {
          return new Promise(function (resolve, reject) {
            var ex = doc.querySelector('script[src="' + src + '"]');
            if (ex && ex.getAttribute('data-loaded') === '1') { resolve(); return; }
            var s = doc.createElement('script');
            s.src = src; s.async = false;
            s.onload = function () { s.setAttribute('data-loaded', '1'); resolve(); };
            s.onerror = function () { reject(new Error('Could not load ' + src)); };
            doc.head.appendChild(s);
          });
        };
        btn.disabled = true;
        if (statusEl) statusEl.textContent = 'Building offline Deep Vocabulary packet (.html)...';
        Promise.all([
          loadOnce('word_sounds_take_home_loader.js'),
          loadOnce('packet_vocab_builder.js'),
        ]).then(function () {
          var vApi = win.AlloPacketVocab;
          var loaderApi = win.AlloWordSoundsTakeHome;
          if (!vApi || !loaderApi) throw new Error('Deep Vocabulary builder could not load.');
          var edits = { words: {} };
          var words = entries.map(function (e) {
            var k = String(e.word || '').toLowerCase().trim();
            edits.words[k] = {
              def: e.meaning || e.def || ('Key unit term: ' + e.word),
              example: e.example || ('Use ' + e.word + ' in a clear sentence.'),
            };
            return e.word;
          });
          var rows = vApi.draftRows({ words: words, bank: null, edits: edits });
          var qCheck = vApi.questions(rows, ['meaning', 'example_sort', 'context_clue', 'own_it']);
          var types = ['meaning', 'example_sort', 'context_clue', 'own_it'].filter(function (tid) {
            return qCheck.items[tid] && qCheck.items[tid].length > 0;
          });
          if (!types.length) types = ['meaning'];
          var lesson = vApi.lessonFromVocab({ loader: loaderApi, rows: rows, types: types, mode: 'practice', title: 'Deep Vocabulary Practice', order: 'mix' });
          var pkt = vApi.buildVocabPacket({ loader: loaderApi, lesson: lesson, rows: rows, bank: null, previewWords: true, teachMissed: true, repeatMissed: true });
          var fname = 'deep-vocabulary-' + words.length + '-words.html';
          var blob = new Blob([pkt.html], { type: 'text/html;charset=utf-8' });
          var u = URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.href = u; a.download = fname; a.hidden = true;
          doc.body.appendChild(a);
          try { a.click(); } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { try { URL.revokeObjectURL(u); } catch (_) {} }, 15000);
          }
          if (statusEl) statusEl.textContent = 'Downloaded ' + fname + ' (' + words.length + ' words: Frayer Preview, Example/Not, Context-Clue & Own It).';
        }).catch(function (err) {
          if (statusEl) statusEl.textContent = 'Could not build Deep Vocabulary packet: ' + String((err && err.message) || err);
        }).finally(function () { btn.disabled = false; });
      });
    }
    if ($('vt-done-offline-quiz')) {
      $('vt-done-offline-quiz').addEventListener('click', function () {
        var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length >= 2
          ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
        openOfflineQuiz(missed || (lastSummary && lastSummary.taughtEntries), $('vt-done-status'), missed ? ' Firm-Up Exit Ticket' : ' Vocabulary Exit Ticket');
      });
    }
    if ($('vt-done-family-note')) {
      $('vt-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var list = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseVocabLines($('vt-words').value);
        var name = 'Packets-vocab-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Vocabulary Studio',
          items: list.map(function (e) { return { primary: e.word, secondary: e.def }; }),
          literacySkill: 'deep_vocab',
          homeTip: 'Pick 1 or 2 words at dinner or on the ride home and challenge each other to use them in a real sentence!',
          homeLang: langSelect ? String(langSelect.value || '') : '',
          stationBilingual: bi
        });
        $('vt-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }
  }

  function buildVocabFormLines(entries) {
    var list = (Array.isArray(entries) ? entries : []).filter(function (e) {
      return e && e.word && e.def;
    });
    if (list.length < 2) return '';
    function sanitizePipe(s) {
      return String(s || '').replace(/\|/g, ' - ').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
    }
    return list.map(function (entry, idx) {
      var word = sanitizePipe(entry.word);
      var correctDef = sanitizePipe(entry.def);
      var distractors = [];
      for (var step = 1; step < list.length && distractors.length < 3; step++) {
        var cand = sanitizePipe(list[(idx + step) % list.length].def);
        if (cand && cand.toLowerCase() !== correctDef.toLowerCase() && distractors.indexOf(cand) < 0) {
          distractors.push(cand);
        }
      }
      if (!distractors.length) return 'Write the meaning of "' + word + '" in your own words.';
      return 'What does "' + word + '" mean? | *' + correctDef + ' | ' + distractors.join(' | ');
    }).join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, "Vocabulary Quick Check"); }

  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, "Vocabulary Exit Ticket"); }

  function buildLessonBlockHandoffHref(learners, words) { return CORE.buildLessonBlockHandoffHref("literacy_upper_20", learners, words); }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    PRESETS: PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    parseVocabLines: parseVocabLines,
    formatVocabLines: formatVocabLines,
    parseHashWords: parseHashWords,
    normalizeFirmUpStore: normalizeFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    createVocabSession: createVocabSession,
    buildVocabResultCsv: buildVocabResultCsv,
    buildVocabScriptHtml: buildVocabScriptHtml,
    buildOfflineVocabPractice: buildOfflineVocabPractice,
    buildVocabFormLines: buildVocabFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketVocabTeachStudio = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
