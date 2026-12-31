// AlloFlow Packets: On-Screen Multisyllabic Words & Morphology Direct Instruction Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none'), pure DOM (zero innerHTML).
// Supports color-coded prefix/root/suffix peeling, syllable scoops, 1-6 Small-Group scoring,
// delayed return after 2 words, 2-day firm-up queue (alloflow-morph-teach-firmup/1),
// standard alloflow-packet-result/1 CSV (activity: syllable_blending), printable matrix,
// 22-language family notes, and 1-click Google Form / Paper Quiz Builder handoff.
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);

  var FIRMUP_KEY = 'alloflow-morph-teach-firmup/1';
  var MAX_WORDS = 16;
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

  function buildMorphCvdLegendSvg(doc) {
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 470 34',
      width: '100%',
      height: '34',
      preserveAspectRatio: 'xMinYMid meet',
      role: 'img',
      'aria-label': 'Okabe-Ito colorblind-safe morphology cue key: prefix dashed orange, root solid green, suffix dotted blue, syllable scoop purple arc',
      'class': 'mt-cvd-svg',
      'data-cvd-palette': 'okabe-ito'
    });
    var parts = [
      { x: 4, fill: '#FFF8E1', stroke: OKABE_ITO.orange, dash: '4 2', sym: 'P-', label: 'Prefix' },
      { x: 112, fill: '#E6F7F2', stroke: OKABE_ITO.green, dash: '', sym: 'R', label: 'Root / Base' },
      { x: 242, fill: '#E6F4FA', stroke: OKABE_ITO.blue, dash: '2 2', sym: '-S', label: 'Suffix' }
    ];
    parts.forEach(function (p) {
      var attrs = { x: p.x, y: 5, width: 24, height: 22, rx: 4, fill: p.fill, stroke: p.stroke, 'stroke-width': 2.2 };
      if (p.dash) attrs['stroke-dasharray'] = p.dash;
      svg.appendChild(svgEl(doc, 'rect', attrs));
      svg.appendChild(svgEl(doc, 'text', { x: p.x + 12, y: 20, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#111111' }, p.sym));
      svg.appendChild(svgEl(doc, 'text', { x: p.x + 30, y: 20, 'font-size': 12, 'font-weight': 700, fill: '#111111' }, p.label));
    });
    svg.appendChild(svgEl(doc, 'path', { d: 'M348 22 Q364 32 380 22', fill: 'none', stroke: OKABE_ITO.purple, 'stroke-width': 2.6, 'stroke-dasharray': '5 2' }));
    svg.appendChild(svgEl(doc, 'text', { x: 386, y: 20, 'font-size': 12, 'font-weight': 700, fill: '#111111' }, 'Syllables'));
    return svg;
  }

  var MORPHEME_GLOSSARY = {
    // Prefixes
    un: { role: 'prefix', meaning: 'not / opposite of' },
    re: { role: 'prefix', meaning: 'again / back' },
    pre: { role: 'prefix', meaning: 'before' },
    dis: { role: 'prefix', meaning: 'not / apart' },
    mis: { role: 'prefix', meaning: 'wrongly' },
    in: { role: 'prefix', meaning: 'not / into' },
    im: { role: 'prefix', meaning: 'not / into' },
    non: { role: 'prefix', meaning: 'not' },
    over: { role: 'prefix', meaning: 'too much / above' },
    under: { role: 'prefix', meaning: 'below / too little' },
    sub: { role: 'prefix', meaning: 'under / below' },
    trans: { role: 'prefix', meaning: 'across / through' },
    inter: { role: 'prefix', meaning: 'between / among' },
    anti: { role: 'prefix', meaning: 'against' },
    contra: { role: 'prefix', meaning: 'against / opposite' },
    auto: { role: 'prefix', meaning: 'self' },
    micro: { role: 'prefix', meaning: 'small' },
    tele: { role: 'prefix', meaning: 'far / distant' },
    multi: { role: 'prefix', meaning: 'many' },
    bi: { role: 'prefix', meaning: 'two' },
    tri: { role: 'prefix', meaning: 'three' },
    co: { role: 'prefix', meaning: 'with / together' },
    // Greek & Latin Roots / Bases
    bio: { role: 'root', meaning: 'life' },
    graph: { role: 'root', meaning: 'write / draw' },
    scope: { role: 'root', meaning: 'look / see' },
    thermo: { role: 'root', meaning: 'heat' },
    meter: { role: 'root', meaning: 'measure' },
    chrono: { role: 'root', meaning: 'time' },
    log: { role: 'root', meaning: 'word / study / order' },
    bene: { role: 'root', meaning: 'good / well' },
    fic: { role: 'root', meaning: 'make / do' },
    dict: { role: 'root', meaning: 'say / speak' },
    predict: { role: 'root', meaning: 'say before' },
    construct: { role: 'root', meaning: 'build together' },
    port: { role: 'root', meaning: 'carry' },
    vis: { role: 'root', meaning: 'see' },
    spect: { role: 'root', meaning: 'look' },
    struct: { role: 'root', meaning: 'build' },
    rupt: { role: 'root', meaning: 'break' },
    ject: { role: 'root', meaning: 'throw' },
    tract: { role: 'root', meaning: 'pull / drag' },
    aud: { role: 'root', meaning: 'hear' },
    geo: { role: 'root', meaning: 'earth' },
    hydro: { role: 'root', meaning: 'water' },
    // Suffixes
    ful: { role: 'suffix', meaning: 'full of' },
    less: { role: 'suffix', meaning: 'without' },
    able: { role: 'suffix', meaning: 'can be' },
    ible: { role: 'suffix', meaning: 'can be' },
    tion: { role: 'suffix', meaning: 'state / act of' },
    ation: { role: 'suffix', meaning: 'state / process of' },
    ion: { role: 'suffix', meaning: 'act / result of' },
    ment: { role: 'suffix', meaning: 'result / state of' },
    ness: { role: 'suffix', meaning: 'state of being' },
    ly: { role: 'suffix', meaning: 'in a way' },
    er: { role: 'suffix', meaning: 'one who / more' },
    or: { role: 'suffix', meaning: 'one who' },
    ist: { role: 'suffix', meaning: 'person who practices' },
    ical: { role: 'suffix', meaning: 'relating to' },
    ial: { role: 'suffix', meaning: 'relating to' },
    al: { role: 'suffix', meaning: 'relating to' },
    ous: { role: 'suffix', meaning: 'full of / having' },
    y: { role: 'suffix', meaning: 'characterized by / art of' },
    ing: { role: 'suffix', meaning: 'happening now' },
    ed: { role: 'suffix', meaning: 'in the past' }
  };

  var KNOWN_PREFIXES = ['contra', 'trans', 'inter', 'micro', 'multi', 'under', 'over', 'anti', 'auto', 'tele', 'non', 'dis', 'mis', 'pre', 'sub', 'tri', 'un', 're', 'in', 'im', 'bi', 'co'];
  var KNOWN_SUFFIXES = ['ation', 'ical', 'tion', 'able', 'ible', 'ment', 'ness', 'less', 'ful', 'ion', 'ial', 'ous', 'ist', 'ing', 'al', 'ly', 'er', 'or', 'ed', 'y'];

  var PRESETS = [
    {
      id: 'g23_common_affixes',
      label: 'Grades 2–3 · Common Prefixes & Suffixes (un-, re-, pre-, dis-, -ful, -less)',
      title: 'Grades 2–3 Prefixes & Suffixes',
      lines: [
        'un + happy | not happy; feeling sad | Maya felt unhappy when the picnic rained out.',
        're + play | play again | Let us replay the last math game together.',
        'care + ful | full of care; paying close attention | Be careful when carrying the glass jar.',
        'hope + less | without hope; feeling like it cannot work | The puzzle looked hopeless until we sorted the edges.',
        'pre + view | look at or see before the main part | We will preview the chapter headings before reading.',
        'dis + agree | not agree; hold a different view | Friends can disagree politely and share reasons.'
      ]
    },
    {
      id: 'g45_academic_morphemes',
      label: 'Grades 4–5 · Academic Prefixes, Roots & Suffixes',
      title: 'Grades 4–5 Academic Morphemes',
      lines: [
        'un + predict + able | not able to be known ahead of time | Spring mountain weather can be unpredictable.',
        're + construct + ion | the process of building something again | The museum showed a reconstruction of the ancient ship.',
        'trans + port + ation | a system for carrying people or goods across places | Buses and trains provide public transportation.',
        'dis + agree + ment | a state of not agreeing | The group solved their disagreement by testing both ideas.',
        'in + vis + ible | not able to be seen | Air is invisible, yet we can feel the wind move.',
        're + new + able | able to be made new or replaced naturally | Solar and wind power are renewable energy sources.'
      ]
    },
    {
      id: 'g68_greek_latin_roots',
      label: 'Grades 6–8 · Greek & Latin Roots (bio, graph, scope, chrono, bene, dict)',
      title: 'Grades 6–8 Greek & Latin Roots',
      lines: [
        'auto + bio + graph + y | the story of a person’s own life written by themselves | She wrote an autobiography about growing up near the coast.',
        'micro + scope | a tool used to look closely at tiny objects | We viewed pond cells through the lab microscope.',
        'thermo + meter | an instrument that measures heat or temperature | The thermometer dropped below freezing overnight.',
        'chrono + log + ical | arranged in the order of time from earliest to latest | Put the historical events in chronological order.',
        'bene + fic + ial | producing a good or helpful result | Daily independent reading is beneficial for vocabulary growth.',
        'contra + dict | to say the opposite of another statement | The new fossil evidence seemed to contradict the earlier claim.'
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

  function estimateSyllables(word) {
    var w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (w.length <= 4) return [w];
    var parts = [];
    var cur = '';
    var vowels = 'aeiouy';
    for (var i = 0; i < w.length; i++) {
      cur += w[i];
      var isV = vowels.indexOf(w[i]) >= 0;
      var nextV = i + 1 < w.length && vowels.indexOf(w[i + 1]) >= 0;
      var next2V = i + 2 < w.length && vowels.indexOf(w[i + 2]) >= 0;
      if (isV && !nextV && i < w.length - 2) {
        if (!next2V && i + 2 < w.length - 1) {
          cur += w[i + 1];
          i += 1;
        }
        parts.push(cur);
        cur = '';
      }
    }
    if (cur) {
      if (parts.length && cur.length === 1 && vowels.indexOf(cur) < 0) parts[parts.length - 1] += cur;
      else parts.push(cur);
    }
    return parts.length ? parts : [w];
  }

  function autoDecomposeWord(rawWord) {
    var clean = cleanStr(rawWord, 48).toLowerCase().replace(/[^a-z]/g, '');
    if (!clean) return [];
    var parts = [];
    var rem = clean;
    for (var i = 0; i < KNOWN_PREFIXES.length; i++) {
      var p = KNOWN_PREFIXES[i];
      if (rem.indexOf(p) === 0 && rem.length - p.length >= 3) {
        parts.push({ text: p, role: 'prefix', meaning: (MORPHEME_GLOSSARY[p] && MORPHEME_GLOSSARY[p].meaning) || 'prefix' });
        rem = rem.slice(p.length);
        break;
      }
    }
    var suffix = null;
    for (var j = 0; j < KNOWN_SUFFIXES.length; j++) {
      var s = KNOWN_SUFFIXES[j];
      if (rem.length - s.length >= 3 && rem.slice(-s.length) === s) {
        suffix = { text: s, role: 'suffix', meaning: (MORPHEME_GLOSSARY[s] && MORPHEME_GLOSSARY[s].meaning) || 'suffix' };
        rem = rem.slice(0, rem.length - s.length);
        break;
      }
    }
    if (rem) {
      parts.push({ text: rem, role: 'root', meaning: (MORPHEME_GLOSSARY[rem] && MORPHEME_GLOSSARY[rem].meaning) || 'base / root' });
    }
    if (suffix) parts.push(suffix);
    return parts;
  }

  function analyzeMorphemeLine(lineText) {
    var raw = String(lineText || '').trim();
    if (!raw) return null;
    var cols = raw.split('|').map(function (s) { return cleanStr(s, 220); });
    var expr = cols[0] || '';
    if (!expr) return null;
    var parts = [];
    if (expr.indexOf('+') >= 0) {
      var rawSegs = expr.split('+').map(function (s) { return s.toLowerCase().replace(/[^a-z]/g, ''); }).filter(Boolean);
      rawSegs.forEach(function (seg, idx) {
        var gloss = Object.prototype.hasOwnProperty.call(MORPHEME_GLOSSARY, seg) ? MORPHEME_GLOSSARY[seg] : null;
        var role = 'root';
        if (idx === 0 && rawSegs.length > 1 && gloss && gloss.role === 'prefix') role = 'prefix';
        else if (idx === rawSegs.length - 1 && rawSegs.length > 1 && gloss && gloss.role === 'suffix') role = 'suffix';
        else if (gloss) role = gloss.role;
        parts.push({
          text: seg,
          role: role,
          meaning: gloss ? gloss.meaning : (role === 'root' ? 'base / root' : role)
        });
      });
    } else {
      parts = autoDecomposeWord(expr);
    }
    if (!parts.length) return null;
    var word = parts.map(function (p) { return p.text; }).join('');
    var breakdown = parts.map(function (p) { return p.text; }).join(' + ');
    var meaning = cols[1] || parts.map(function (p) { return p.text + ' (' + p.meaning + ')'; }).join(' + ');
    var example = cols[2] || ('Read "' + word + '" aloud and explain how its parts build the meaning.');
    var syllables = parts.reduce(function (acc, p) {
      return acc.concat(estimateSyllables(p.text));
    }, []);
    return {
      key: word.toLowerCase(),
      word: word,
      breakdown: breakdown,
      parts: parts,
      syllables: syllables,
      syllableText: syllables.join(' · '),
      meaning: meaning,
      example: example
    };
  }

  function parseMorphemeLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < lines.length && out.length < MAX_WORDS; i++) {
      var entry = analyzeMorphemeLine(lines[i]);
      if (!entry || seen[entry.key]) continue;
      seen[entry.key] = true;
      out.push(entry);
    }
    return out;
  }

  var FIRMUP = CORE.createFirmUpQueueHelpers({
    storeKey: FIRMUP_KEY,
    kind: FIRMUP_KEY,
    mode: 'items',
    defaultMoveOnDays: 2,
    keyOf: function (entry) {
      return cleanStr(entry && (entry.key || entry.word || ''), 64).toLowerCase();
    },
    normalizeEntry: function (r, k, normalizeDays) {
      if (!r || typeof r !== 'object' || !r.word) return null;
      var word = cleanStr(r.word, 48);
      if (!word) return null;
      var key = cleanStr(r.key || k || word, 64).toLowerCase();
      var rawDays = Array.isArray(r.firstTryDays) && r.firstTryDays.length ? r.firstTryDays : (Array.isArray(r.gotDays) ? r.gotDays : []);
      var days = normalizeDays(rawDays).slice(0, 5);
      return {
        key: key,
        record: {
          word: word,
          line: cleanStr(r.line || word, 260),
          active: r.active !== false && days.length < 2,
          firstTryDays: days,
          gotDays: days.slice(),
          lastDay: cleanStr(r.lastDay || (days.length ? days[days.length - 1] : ''), 24)
        }
      };
    },
    formatQueued: function (entry, day) {
      var word = cleanStr(entry && entry.word || '', 48);
      var line = cleanStr(
        (entry && entry.line) ||
        ((entry && entry.breakdown ? entry.breakdown + ' | ' + (entry.meaning || '') + ' | ' + (entry.example || '') : word)),
        260
      );
      return { word: word, line: line, active: true, firstTryDays: [], gotDays: [], lastDay: day };
    },
    toActiveEntry: function (r) {
      return r;
    }
  });

  function normalizeFirmUpStore(raw) {
    var parsed = typeof raw === 'string' ? safeParseJson(raw) : raw;
    var norm = FIRMUP.normalizeFirmUpStore(parsed);
    norm.version = 1;
    return norm;
  }

  function applyOutcomesToFirmUp(store, outcomes, opts) {
    var o = opts || {};
    var day = o.day || todayIso();
    var next = FIRMUP.applyOutcomesToFirmUp(normalizeFirmUpStore(store), outcomes, { day: day, moveOnDays: o.moveOnDays });
    Object.keys(next.items || {}).forEach(function (k) {
      var r = next.items[k];
      if (!r || typeof r !== 'object') return;
      var days = Array.isArray(r.firstTryDays) ? r.firstTryDays.slice(0, 5) : [];
      r.gotDays = days.slice();
      if (!r.lastDay || days.indexOf(day) >= 0) r.lastDay = day;
      if (days.length >= (next.moveOnDays || 2)) r.active = false;
    });
    next.version = 1;
    return next;
  }

  function loadFirmUpStore(storage) {
    var norm = FIRMUP.loadFirmUpStore(storage);
    norm.version = 1;
    return norm;
  }

  function saveFirmUpStore(storage, store) {
    return FIRMUP.saveFirmUpStore(storage, normalizeFirmUpStore(store));
  }

  function recordFirmUpResult(store, entry, gotIt, isoDay) {
    if (!entry || !entry.word) return normalizeFirmUpStore(store);
    return applyOutcomesToFirmUp(store, [{ entry: entry, firstTryGotIt: !!gotIt }], { day: isoDay || todayIso() });
  }

  function activeFirmUpEntries(store) {
    return FIRMUP.activeFirmUpEntries(normalizeFirmUpStore(store));
  }

  function mergeFirmUpStores(currentStore, incomingStore) {
    var base = normalizeFirmUpStore(currentStore);
    var inc = normalizeFirmUpStore(incomingStore);
    Object.keys(inc.items).forEach(function (k) {
      var inItem = inc.items[k];
      if (!base.items[k]) {
        base.items[k] = inItem;
      } else {
        var mergedDays = Array.from(new Set((base.items[k].gotDays || []).concat(inItem.gotDays || []))).sort().slice(0, 5);
        base.items[k] = {
          word: base.items[k].word,
          line: base.items[k].line || inItem.line,
          active: mergedDays.length >= 2 ? false : (base.items[k].active || inItem.active),
          firstTryDays: mergedDays.slice(),
          gotDays: mergedDays,
          lastDay: (inItem.lastDay || '') > (base.items[k].lastDay || '') ? inItem.lastDay : base.items[k].lastDay
        };
      }
    });
    return base;
  }

  function exportFirmUpStoreJson(store) {
    return JSON.stringify(normalizeFirmUpStore(store), null, 2) + '\n';
  }

  function createSession(entries, opts) {
    var o = opts || {};
    var learners = parseLearnerCodes(o.learners);
    var queue = (Array.isArray(entries) ? entries : []).slice(0, MAX_WORDS).map(function (e, i) {
      return { entry: e, isReturn: false, seq: i };
    });
    var idx = 0;
    var phase = 'peel'; // peel -> blend -> read
    var marks = [];
    var history = [];
    var startedAt = Date.now();
    var stepStartedAt = startedAt;
    var reinserted = Object.create(null);

    function current() { return queue[idx] || null; }
    function getPhase() { return phase; }
    function isDone() { return idx >= queue.length; }
    function canUndo() { return history.length > 0; }

    function advancePhase() {
      if (isDone()) return phase;
      if (phase === 'peel') phase = 'blend';
      else if (phase === 'blend') phase = 'read';
      return phase;
    }

    function mark(gotIt, perLearnerMarks) {
      var cur = current();
      if (!cur) return null;
      history.push({
        idx: idx,
        phase: phase,
        marksLen: marks.length,
        queueSnapshot: queue.slice(),
        reinsertedSnapshot: Object.assign(Object.create(null), reinserted)
      });
      if (history.length > 30) history.shift();

      var elapsedMs = Math.max(200, Date.now() - stepStartedAt);
      var anyMissed = !gotIt;
      var learnerResults = {};
      learners.forEach(function (code) {
        var passed = perLearnerMarks && Object.prototype.hasOwnProperty.call(perLearnerMarks, code)
          ? !!perLearnerMarks[code] : !!gotIt;
        if (!passed) anyMissed = true;
        learnerResults[code] = passed;
      });
      var rec = {
        entry: cur.entry,
        isReturn: cur.isReturn,
        gotIt: !anyMissed,
        learnerResults: learnerResults,
        elapsedMs: elapsedMs
      };
      marks.push(rec);

      if (anyMissed && !cur.isReturn && !reinserted[cur.entry.key]) {
        reinserted[cur.entry.key] = true;
        var insertAt = Math.min(queue.length, idx + 3);
        queue.splice(insertAt, 0, { entry: cur.entry, isReturn: true, seq: queue.length });
      }
      idx += 1;
      phase = 'peel';
      stepStartedAt = Date.now();
      return rec;
    }

    function undo() {
      if (!history.length) return false;
      var snap = history.pop();
      idx = snap.idx;
      phase = snap.phase;
      marks.length = snap.marksLen;
      queue = snap.queueSnapshot;
      reinserted = snap.reinsertedSnapshot;
      stepStartedAt = Date.now();
      return true;
    }

    function summary() {
      var finishedAt = Date.now();
      var gotCount = marks.filter(function (m) { return m.gotIt; }).length;
      return {
        learners: learners.slice(),
        marks: marks.slice(),
        totalItems: marks.length,
        gotCount: gotCount,
        notYetCount: marks.length - gotCount,
        startedAt: startedAt,
        finishedAt: finishedAt,
        durationSec: Math.max(1, Math.round((finishedAt - startedAt) / 1000))
      };
    }

    return {
      learners: learners,
      current: current,
      getPhase: getPhase,
      isDone: isDone,
      canUndo: canUndo,
      advancePhase: advancePhase,
      mark: mark,
      undo: undo,
      summary: summary,
      totalPlanned: function () { return queue.length; },
      index: function () { return idx; }
    };
  }

  function csvCell(v) { return CORE.csvCell(v); }

  function buildResultsCsv(summary, opts) {
    var sum = summary || {};
    var o = opts || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : ['SmallGroup'];
    var marks = Array.isArray(sum.marks) ? sum.marks : [];
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var dur = Math.max(1, Number(sum.durationSec) || 60);
    var baseSid = 'morph-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'morphology-teach-' + cleanStr(o.title || 'session', 40).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target',
      'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'
    ];
    var lines = [header.join(',')];

    learners.forEach(function (code, li) {
      var sid = learners.length > 1 ? (baseSid + '-s' + (li + 1)) : baseSid;
      marks.forEach(function (m, idx) {
        var passed = m.learnerResults && Object.prototype.hasOwnProperty.call(m.learnerResults, code)
          ? !!m.learnerResults[code] : !!m.gotIt;
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'morphology-teach', 'practice', code,
          started, finished, dur,
          idx + 1, 'syllable_blending-' + String(idx + 1).padStart(2, '0'), 'syllable_blending', 'Morphology & Multisyllabic', '1',
          m.entry.word, m.entry.breakdown,
          passed ? 'got_it' : 'not_yet',
          passed ? '1' : '0',
          passed && !m.isReturn ? '1' : '0',
          m.isReturn ? '2' : '1',
          Math.max(100, Math.round(Number(m.elapsedMs) || 1000)),
          m.isReturn ? 'delayed_return' : 'morpheme_tiles',
          passed ? '' : 'firm_up'
        ].map(csvCell).join(','));
      });
    });
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildMorphologyFormLines(entries) {
    var list = (Array.isArray(entries) ? entries : []).slice(0, 12);
    if (!list.length) return '';
    var fallbackDistractors = [
      'moving quickly across a distance',
      'measuring weight or volume in science',
      'written in the past tense only',
      'working without any tools or help'
    ];
    return list.map(function (e, idx) {
      var prompt = 'Based on its word parts (' + e.breakdown + '), what does "' + e.word + '" mean?';
      var right = cleanStr(e.meaning, 140).replace(/\|/g, '-');
      var distractors = [];
      for (var j = 1; j < list.length && distractors.length < 3; j++) {
        var cand = cleanStr(list[(idx + j) % list.length].meaning, 140).replace(/\|/g, '-');
        if (cand && cand.toLowerCase() !== right.toLowerCase() && distractors.indexOf(cand) < 0) {
          distractors.push(cand);
        }
      }
      for (var k = 0; k < fallbackDistractors.length && distractors.length < 3; k++) {
        if (distractors.indexOf(fallbackDistractors[k]) < 0 && fallbackDistractors[k].toLowerCase() !== right.toLowerCase()) {
          distractors.push(fallbackDistractors[k]);
        }
      }
      var choices = distractors.slice(0, 3);
      choices.splice(idx % (choices.length + 1), 0, '*' + right);
      return prompt + ' | ' + choices.join(' | ');
    }).join('\n');
  }

  function buildPrintableMatrixHtml(entries, opts) {
    var list = Array.isArray(entries) ? entries : [];
    var o = opts || {};
    var title = cleanStr(o.title || 'Multisyllabic Words & Morphology Matrix', 110);
    var useCvd = !!o.cvdPalette;
    var rows = list.map(function (e, idx) {
      var partBadges = e.parts.map(function (p) {
        var roleTag = p.role === 'prefix' ? '[PRE] ' : (p.role === 'suffix' ? '[SUF] ' : '[ROOT] ');
        return '<span class="tag tag-' + escHtml(p.role) + '">' + (useCvd ? escHtml(roleTag) : '') + escHtml(p.text) + ' <small>(' + escHtml(p.meaning) + ')</small></span>';
      }).join(' + ');
      return '<tr><td class="num">' + (idx + 1) + '</td><td><strong>' + escHtml(e.word) + '</strong><br><span class="sub">' + escHtml(e.syllableText) + '</span></td>' +
        '<td>' + partBadges + '</td><td>' + escHtml(e.meaning) + '<br><em class="sub">' + escHtml(e.example) + '</em></td></tr>';
    }).join('\n');
    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] .tag-prefix{background:#FFF8E1;border:2px dashed #E69F00;color:#111}' +
        ':root[data-cvd-palette="okabe-ito"] .tag-root{background:#E6F7F2;border:2px solid #009E73;color:#004D38}' +
        ':root[data-cvd-palette="okabe-ito"] .tag-suffix{background:#E6F4FA;border:2px dotted #0072B2;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] .num{color:#D55E00}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}@page{size:letter;margin:12mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:16px auto;max-width:780px;line-height:1.4}' +
      'h1{font-size:1.35rem;margin:0 0 4px}.meta{font-size:.88rem;color:#333;margin:0 0 12px}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:7px 8px;text-align:left;vertical-align:top;font-size:.9rem}' +
      'th{background:#eef3f1}.num{width:2.2rem;text-align:center;font-weight:700}.sub{font-size:.82rem;color:#333}' +
      '.tag{display:inline-block;padding:2px 6px;border-radius:6px;border:1px solid #333;font-weight:700;margin:1px 0}' +
      '.tag-prefix{background:#fef3c7}.tag-root{background:#d1fae5}.tag-suffix{background:#e0e7ff}' +
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors: active){body,table,th,td,article,section,div,span{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media (forced-colors:active){:focus-visible{outline:3px solid Highlight;outline-offset:2px}}' +
      '@media print{body{margin:0;color:#000;background:#fff}.tag-prefix,.tag-root,.tag-suffix{background:#fff;border:1px solid #000;color:#000}th,td,article,section,div{border-color:#000;background:#fff;color:#000}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name:</strong> ______________________ &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso(o.now)) + ' &nbsp;|&nbsp; Peel prefix &amp; suffix → blend syllables → read &amp; explain.</p>\n' +
      '<table aria-label="Multisyllabic word and morpheme breakdown"><thead><tr><th scope="col" class="num">#</th><th scope="col">Word &amp; Syllables</th><th scope="col">Morpheme Breakdown</th><th scope="col">Meaning &amp; Example</th></tr></thead><tbody>\n' +
      rows + '\n</tbody></table>\n' +
      '<p class="meta">AlloFlow Packets · Offline Morphology Word Matrix · Zero scripts · Zero AI · Code names only.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('mt-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var presetSel = $('mt-preset');
    var langSel = $('mt-home-lang');
    var activeTitle = PRESETS[0].title;
    var activeEntries = [];
    var session = null;
    var lastSummary = null;
    var showScaffold = false;
    var revealed = false;
    var perLearner = {};
    var firmUpStore = normalizeFirmUpStore(null);
    var firmUpCtrl = null;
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
      var sr = ensureSrStatus();
      if (sr) sr.textContent = msg == null ? '' : String(msg);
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

    var bankSets = (win && win.AlloMorphologyBank && Array.isArray(win.AlloMorphologyBank.WORD_SETS))
      ? win.AlloMorphologyBank.WORD_SETS.map(function (s) {
        return {
          id: 'bank:' + s.id,
          label: 'High School · ' + s.title + ' (' + s.words.length + ' words)',
          title: s.title,
          lines: win.AlloMorphologyBank.formatSetForStudio(s.id).slice(0, 8),
        };
      })
      : [];
    PRESETS.concat(bankSets).forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom morphology words (edit below)';
    presetSel.appendChild(customOpt);

    if (langSel && win.AlloPacketStationBilingual && Array.isArray(win.AlloPacketStationBilingual.ALL_LANGUAGES)) {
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

    function refreshFirmUpBanner() {
      if (!firmUpCtrl) {
        try { firmUpStore = normalizeFirmUpStore(win.localStorage && win.localStorage.getItem(FIRMUP_KEY)); } catch (_) {}
      }
      var waiting = activeFirmUpEntries(firmUpStore);
      if (!$('mt-firmup-banner')) return;
      if (!waiting.length) { $('mt-firmup-banner').hidden = true; return; }
      $('mt-firmup-text').textContent = '1-Minute Firm-Up Queue: ' + waiting.length + ' waiting word(s) (' + waiting.slice(0, 4).map(function (w) { return w.word; }).join(', ') + ').';
      $('mt-firmup-banner').hidden = false;
    }

    function updateWordsHint() {
      var entries = parseMorphemeLines($('mt-words').value);
      $('mt-words-hint').textContent = entries.length
        ? (entries.length + ' multisyllabic word(s) ready for morpheme peeling.')
        : 'Add at least one word (e.g., un + predict + able | cannot be known ahead of time).';
    }

    function applyPreset(id) {
      var found = PRESETS.concat(bankSets).find(function (p) { return p.id === id; });
      if (!found) return;
      activeTitle = found.title;
      $('mt-words').value = found.lines.join('\n');
      updateWordsHint();
    }

    presetSel.addEventListener('change', function () {
      if (presetSel.value !== '__custom__') {
        applyPreset(presetSel.value);
        announce('Loaded preset: ' + activeTitle + '.');
      }
    });
    $('mt-words').addEventListener('input', function () {
      presetSel.value = '__custom__';
      activeTitle = 'Custom Morphology Lesson';
      updateWordsHint();
    });

    // Optional deterministic morphology builder (graceful no-op if AlloPacketDiBuilder absent)
    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && typeof diBuilder.buildMorphologySet === 'function' && $('mt-custom-builder') && $('mt-gen-build') && $('mt-gen-next')) {
      var mtGenSeed = 20261218;
      var runMorphGen = function (nextVar) {
        if (nextVar) mtGenSeed += 1;
        var res = diBuilder.buildMorphologySet({
          family: $('mt-gen-family') ? $('mt-gen-family').value : 'prefixes',
          targetAffix: $('mt-gen-target') ? $('mt-gen-target').value : '',
          count: $('mt-gen-count') ? Math.max(4, Math.min(12, Math.round(Number($('mt-gen-count').value) || 6))) : 6,
          seed: mtGenSeed
        });
        if (!res || !res.lines) {
          if ($('mt-gen-status')) $('mt-gen-status').textContent = 'Could not build a morphology set with those filters. Try clearing the target affix.';
          return;
        }
        presetSel.value = '__custom__';
        activeTitle = 'Custom Morphology Lesson';
        $('mt-words').value = res.lines;
        if (typeof win.Event === 'function') {
          $('mt-words').dispatchEvent(new win.Event('input', { bubbles: true }));
        } else {
          updateWordsHint();
        }
        if ($('mt-gen-status')) $('mt-gen-status').textContent = 'Built: ' + (res.summary || 'Custom morphology set loaded.');
        announce('Built custom morphology set: ' + (res.summary || 'loaded') + '.');
      };
      $('mt-gen-build').addEventListener('click', function () { mtGenSeed = 20261218; runMorphGen(false); });
      $('mt-gen-next').addEventListener('click', function () { runMorphGen(true); });
    }

    applyPreset(PRESETS[0].id);

    // Consume #learners=, #words= & #from= URL fragments and scrub immediately
    var mtHandedLearners = [];
    var mtHandedFrom = '';
    if (win.location && win.location.hash && win.location.hash.length > 1) {
      var rawHash = win.location.hash.slice(1);
      var changed = false;
      rawHash.split('&').forEach(function (seg) {
        var eq = seg.indexOf('=');
        if (eq < 0) return;
        var k = seg.slice(0, eq).toLowerCase();
        var v = '';
        try { v = decodeURIComponent(seg.slice(eq + 1).replace(/\+/g, ' ')); } catch (_) { v = seg.slice(eq + 1); }
        if (k === 'learners' && v.trim()) {
          mtHandedLearners = parseLearnerCodes(v);
          $('mt-learners').value = mtHandedLearners.join(', ');
          changed = true;
        } else if (k === 'words' && v.trim()) {
          var words = v.split(/[,;\r\n]+/).map(function (s) { return cleanStr(s, 48); }).filter(Boolean);
          if (words.length) {
            presetSel.value = '__custom__';
            activeTitle = 'Carried Focus Words';
            $('mt-words').value = words.join('\n');
            updateWordsHint();
            changed = true;
          }
        } else if (k === 'from' && v.trim()) {
          mtHandedFrom = cleanStr(v, 40).toLowerCase();
          changed = true;
        }
      });
      if (changed && win.history && typeof win.history.replaceState === 'function') {
        try { win.history.replaceState(null, '', win.location.pathname + (win.location.search || '')); } catch (_) {}
      }
    }
    if (mtHandedFrom && CORE && typeof CORE.mountReturnContextBanner === 'function') {
      CORE.mountReturnContextBanner(doc, win, {
        from: mtHandedFrom,
        learners: mtHandedLearners,
        setupHost: $('mt-setup'),
        doneHost: $('mt-done')
      });
    }
    if (CORE && typeof CORE.wireFirmUpControls === 'function') {
      firmUpCtrl = CORE.wireFirmUpControls({
        doc: doc,
        win: win,
        storageKey: FIRMUP_KEY,
        kind: FIRMUP_KEY,
        bucket: 'items',
        rememberCheckbox: $('mt-remember-firmup'),
        bannerEl: $('mt-firmup-banner'),
        clearBtn: $('mt-clear-firmup'),
        learnerInput: $('mt-learners'),
        statusEl: $('mt-setup-status'),
        normalizeStore: normalizeFirmUpStore,
        mergeStores: mergeFirmUpStores,
        activeEntries: activeFirmUpEntries,
        onStoreChange: function (st) { firmUpStore = st; refreshFirmUpBanner(); }
      });
    }
    refreshFirmUpBanner();

    function renderBilingualBar(ph) {
      var bar = $('mt-bilingual-bar');
      var code = langSel ? langSel.value : '';
      if (!bar || !code || !win.AlloPacketStationBilingual) { if (bar) bar.hidden = true; return; }
      var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
        ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
      if (!pack) { bar.hidden = true; return; }
      bar.hidden = false;
      bar.setAttribute('dir', (pack.dir === 'rtl' || !!pack.rtl) ? 'rtl' : 'ltr');
      var s = pack.strings || {};
      var prompt = ph === 'peel' ? (s.intro || s.directions_heading || '')
        : (ph === 'blend' ? (s.show_worked_example || s.show_how || s.intro || '') : (s.intro_check || s.check || s.try_again || s.intro || ''));
      bar.textContent = (pack.nativeName || pack.name || code) + ': ' + (prompt || 'Break the word into parts and read it aloud.');
    }

    function renderMorphemeTiles(entry, showMeanings) {
      var row = $('mt-tile-row');
      row.replaceChildren();
      if (cvdPalette) row.setAttribute('data-cvd-palette', 'okabe-ito');
      else row.removeAttribute('data-cvd-palette');
      entry.parts.forEach(function (part, idx) {
        if (idx > 0) {
          var plus = doc.createElement('span');
          plus.className = 'mt-tile-plus';
          plus.setAttribute('aria-hidden', 'true');
          plus.textContent = '+';
          row.appendChild(plus);
        }
        var tile = doc.createElement('div');
        tile.className = 'mt-tile mt-tile-' + part.role;
        tile.setAttribute('data-cvd-role', part.role);
        if (cvdPalette) tile.setAttribute('data-cvd-palette', 'okabe-ito');
        var roleEl = doc.createElement('span');
        roleEl.className = 'mt-tile-role';
        roleEl.textContent = part.role;
        var partEl = doc.createElement('span');
        partEl.className = 'mt-tile-part';
        partEl.textContent = part.role === 'prefix' ? (part.text + '-') : (part.role === 'suffix' ? ('-' + part.text) : part.text);
        tile.appendChild(roleEl);
        tile.appendChild(partEl);
        if (showMeanings) {
          var gloss = doc.createElement('span');
          gloss.className = 'mt-tile-gloss';
          gloss.textContent = part.meaning;
          tile.appendChild(gloss);
        }
        row.appendChild(tile);
      });
      var cvdCue = $('mt-cvd-cue');
      if (!cvdCue && row && row.parentNode) {
        cvdCue = doc.createElement('div');
        cvdCue.id = 'mt-cvd-cue';
        cvdCue.className = 'mt-cvd-cue';
        row.parentNode.insertBefore(cvdCue, row.nextSibling);
      }
      if (cvdCue) {
        cvdCue.replaceChildren();
        cvdCue.hidden = !cvdPalette;
        if (cvdPalette) cvdCue.appendChild(buildMorphCvdLegendSvg(doc));
      }
    }

    function renderGroupChips() {
      var wrap = $('mt-group-wrap');
      var box = $('mt-group-chips');
      if (!session || session.learners.length <= 1) {
        wrap.hidden = true;
        return;
      }
      wrap.hidden = false;
      box.replaceChildren();
      session.learners.forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'mt-chip';
        var markVal = Object.prototype.hasOwnProperty.call(perLearner, code) ? (perLearner[code] ? 'got' : 'not') : 'unset';
        btn.setAttribute('data-mark', markVal);
        btn.textContent = code + (markVal === 'got' ? ' ✓' : (markVal === 'not' ? ' ↻' : ''));
        btn.addEventListener('click', function () {
          perLearner[code] = !(markVal === 'got');
          renderGroupChips();
        });
        box.appendChild(btn);
      });
    }

    function renderLive() {
      if (!session || session.isDone()) { finishSession(); return; }
      var cur = session.current();
      var entry = cur.entry;
      var ph = session.getPhase();
      var phLabel = ph === 'peel' ? 'Step 1 · Peel Prefix & Suffix (I do)'
        : (ph === 'blend' ? 'Step 2 · Blend Syllables & Meanings (We do)' : 'Step 3 · Read & Explain (You do)');

      $('mt-progress-badge').textContent = 'Word ' + (session.index() + 1) + ' of ' + session.totalPlanned() + (cur.isReturn ? ' · Return check' : '');
      $('mt-phase-badge').textContent = phLabel;
      $('mt-whole-word').textContent = entry.word;
      renderMorphemeTiles(entry, showScaffold || ph !== 'peel');

      $('mt-syllable-bar').textContent = 'Syllables: ' + entry.syllableText;
      $('mt-syllable-bar').hidden = !(showScaffold || ph === 'blend');

      $('mt-reveal-box').hidden = !revealed;
      $('mt-meaning-text').textContent = 'Meaning: ' + entry.meaning;
      $('mt-example-text').textContent = entry.example;

      $('mt-toggle-scaffold').setAttribute('aria-pressed', String(showScaffold));
      $('mt-reveal-btn').setAttribute('aria-pressed', String(revealed));
      $('mt-score-row').hidden = ph !== 'read';
      $('mt-next-step').hidden = ph === 'read';
      $('mt-undo').disabled = !session.canUndo();

      if (ph === 'peel') {
        $('mt-script-line').textContent = 'Teacher says: "Look for prefixes at the start and suffixes at the end. Let’s peel ' + entry.word + ' into ' + entry.breakdown + '."';
      } else if (ph === 'blend') {
        $('mt-script-line').textContent = 'Teacher says: "Blend the syllables together (' + entry.syllableText + '). Use the part meanings to predict what ' + entry.word + ' means."';
      } else {
        $('mt-script-line').textContent = 'Students read "' + entry.word + '" smoothly and explain its meaning aloud. Press Reveal (R) to confirm, then mark Got it (G) or Not yet (N).';
      }
      renderBilingualBar(ph);
      renderGroupChips();
    }

    function finishSession() {
      doc.body.classList.remove('mt-board-mode');
      if ($('mt-board-toggle')) $('mt-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session ? session.summary() : null;
      $('mt-live').hidden = true;
      $('mt-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('mt-done'), { block: 'start' });
      var doneTitle = $('mt-done-title');
      if (doneTitle && typeof doneTitle.focus === 'function') { doneTitle.tabIndex = -1; try { doneTitle.focus(); } catch (_) {} }
      if (!lastSummary) return;
      announce('Morphology lesson complete. Checked ' + lastSummary.totalItems + ' word(s).');

      $('mt-done-lead').textContent = 'Completed ' + lastSummary.totalItems + ' word check(s) (' + lastSummary.gotCount + ' Got it, ' + lastSummary.notYetCount + ' Not yet) for ' + lastSummary.learners.join(', ') + '.';
      var stats = $('mt-done-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.totalItems), 'Words checked'],
        [String(lastSummary.gotCount), 'Got it'],
        [String(lastSummary.notYetCount), 'Firm-up / Not yet']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'mt-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if ($('mt-open-vocab')) {
        var wordList = activeEntries.map(function (e) { return e.word; }).join(',');
        $('mt-open-vocab').setAttribute('href', 'packets-vocab-teach.html#words=' + encodeURIComponent(wordList));
      }
      if ($('mt-done-student-packet')) {
        var studentLines = activeEntries.map(function (e) { return e.breakdown + ' | ' + e.meaning + ' | ' + (e.example || ''); }).join('\n');
        $('mt-done-student-packet').setAttribute('href', 'packets-morphology.html#title=' + encodeURIComponent(activeTitle) + '&words=' + encodeURIComponent(studentLines));
      }
      refreshFirmUpBanner();
      var mtMissedEntries = [];
      var mtSeen = Object.create(null);
      if (lastSummary && Array.isArray(lastSummary.marks)) {
        lastSummary.marks.forEach(function (m) {
          if (m && !m.gotIt && m.entry && m.entry.word && !mtSeen[m.entry.word]) {
            mtSeen[m.entry.word] = true;
            mtMissedEntries.push(m.entry);
          }
        });
      }
      if ($('mt-still-box') && $('mt-still-list')) {
        if (mtMissedEntries.length) {
          $('mt-still-box').hidden = false;
          $('mt-still-list').textContent = mtMissedEntries.map(function (e) { return e.word + ' (' + e.breakdown + ')'; }).join(' · ');
        } else {
          $('mt-still-box').hidden = true;
          $('mt-still-list').textContent = '';
        }
      }
      if ($('mt-done-lesson-block')) {
        var mtWords = mtMissedEntries.length ? mtMissedEntries.map(function (e) { return e.word; }) : activeEntries.map(function (e) { return e.word; });
        $('mt-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners, mtWords));
      }
      if ($('mt-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('mt-group-breakdown'), lastSummary, {
          studioPage: 'packets-morphology-teach.html',
          forwardWords: true,
          labelOf: function (e) { return e ? (e.word || '') : ''; },
          offlineQuizHrefOf: function (entries, code) { return buildOfflineQuizHandoffHref(code + ' — Morphology Exit Ticket', buildMorphologyFormLines(entries)); }
        });
      }
      $('mt-done-status').textContent = '';
    }

    function startLesson(entriesList, title) {
      if (!entriesList.length) {
        $('mt-setup-status').textContent = 'Add at least one multisyllabic word first.';
        return;
      }
      activeEntries = entriesList;
      activeTitle = title || activeTitle;
      session = createSession(entriesList, { learners: $('mt-learners').value });
      showScaffold = false;
      revealed = false;
      perLearner = {};
      $('mt-fix-box').hidden = true;
      $('mt-setup').hidden = true;
      $('mt-done').hidden = true;
      $('mt-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('mt-live'), { block: 'start' });
      var liveTitle = $('mt-live-title');
      if (liveTitle && typeof liveTitle.focus === 'function') { liveTitle.tabIndex = -1; try { liveTitle.focus(); } catch (_) {} }
      announce('Started live morphology lesson: ' + activeTitle + '.');
    }

    $('mt-start').addEventListener('click', function () {
      startLesson(parseMorphemeLines($('mt-words').value), activeTitle);
    });
    if ($('mt-start-firmup')) {
      $('mt-start-firmup').addEventListener('click', function () {
        var waiting = activeFirmUpEntries(firmUpStore);
        var entries = parseMorphemeLines(waiting.map(function (w) { return w.line; }).join('\n'));
        startLesson(entries, '1-Minute Morphology Firm-Up');
      });
    }
    if ($('mt-reteach-missed')) {
      $('mt-reteach-missed').addEventListener('click', function () {
        var missedEntries = [];
        var seenM = Object.create(null);
        if (lastSummary && Array.isArray(lastSummary.marks)) {
          lastSummary.marks.forEach(function (m) {
            if (m && !m.gotIt && m.entry && m.entry.word && !seenM[m.entry.word]) {
              seenM[m.entry.word] = true;
              missedEntries.push(m.entry);
            }
          });
        }
        if (!missedEntries.length) return;
        startLesson(missedEntries, 'Re-teach Missed Morpheme Words');
      });
    }
    if ($('mt-clear-firmup') && !firmUpCtrl) {
      $('mt-clear-firmup').addEventListener('click', function () {
        try { if (win.localStorage) win.localStorage.removeItem(FIRMUP_KEY); } catch (_) {}
        refreshFirmUpBanner();
        $('mt-setup-status').textContent = 'Cleared local morphology firm-up queue.';
      });
    }

    function persistFirmUp(entry, gotIt) {
      if (!$('mt-remember-firmup') || !$('mt-remember-firmup').checked) return;
      firmUpStore = recordFirmUpResult(firmUpStore, entry, gotIt);
      if (firmUpCtrl) firmUpCtrl.setStore(firmUpStore, true);
      else saveFirmUpStore(win && win.localStorage, firmUpStore);
    }

    $('mt-toggle-scaffold').addEventListener('click', function () {
      showScaffold = !showScaffold;
      renderLive();
      announce(showScaffold ? 'Syllables and morpheme hints shown.' : 'Syllables and morpheme hints hidden.');
    });
    $('mt-reveal-btn').addEventListener('click', function () {
      revealed = !revealed;
      renderLive();
      var cur = session && session.current();
      announce(revealed && cur ? ('Revealed meaning for ' + cur.entry.word + ': ' + cur.entry.meaning) : 'Meaning hidden.');
    });
    $('mt-next-step').addEventListener('click', function () {
      if (!session) return;
      var nextPh = session.advancePhase();
      renderLive();
      announce('Moved to ' + (nextPh === 'blend' ? 'Step 2: Blend syllables and meanings.' : 'Step 3: Read and explain.'));
    });
    $('mt-got-it').addEventListener('click', function () {
      if (!session) return;
      var cur = session.current();
      var rec = session.mark(true, Object.keys(perLearner).length ? perLearner : null);
      if (cur && rec) persistFirmUp(cur.entry, rec.gotIt);
      showScaffold = false; revealed = false; perLearner = {};
      $('mt-fix-box').hidden = true;
      renderLive();
      if (session && !session.isDone()) announce('Marked Got it.');
    });
    $('mt-not-yet').addEventListener('click', function () {
      if (!session) return;
      var cur = session.current();
      var rec = session.mark(false, Object.keys(perLearner).length ? perLearner : null);
      if (cur && rec) {
        persistFirmUp(cur.entry, false);
        $('mt-fix-box').textContent = '4-Step Fix for "' + cur.entry.word + '": 1) Point to ' + cur.entry.breakdown + ' · 2) Say "' + cur.entry.syllableText + '" together · 3) State meaning: ' + cur.entry.meaning + ' · 4) Returning after 2 words.';
        $('mt-fix-box').hidden = false;
      }
      showScaffold = false; revealed = false; perLearner = {};
      renderLive();
      announce('Marked Not yet. Scheduled delayed return after 2 words.');
    });
    $('mt-undo').addEventListener('click', function () {
      if (session && session.undo()) {
        showScaffold = false; revealed = false; perLearner = {};
        $('mt-fix-box').hidden = true;
        renderLive();
        announce('Undid last mark.');
      }
    });
    $('mt-finish-early').addEventListener('click', finishSession);
    $('mt-cancel').addEventListener('click', function () {
      doc.body.classList.remove('mt-board-mode');
      if ($('mt-board-toggle')) $('mt-board-toggle').setAttribute('aria-pressed', 'false');
      $('mt-live').hidden = true; $('mt-setup').hidden = false;
      var setupTitle = $('mt-setup-title');
      if (setupTitle && typeof setupTitle.focus === 'function') { setupTitle.tabIndex = -1; try { setupTitle.focus(); } catch (_) {} }
    });
    $('mt-run-again').addEventListener('click', function () {
      $('mt-done').hidden = true; $('mt-setup').hidden = false;
      var setupTitle = $('mt-setup-title');
      if (setupTitle && typeof setupTitle.focus === 'function') { setupTitle.tabIndex = -1; try { setupTitle.focus(); } catch (_) {} }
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

    function navigateControlGroup(tgt, key) {
      if (!tgt || typeof tgt.closest !== 'function') return false;
      var group = tgt.closest('.mt-board-tools, .mt-controls, #mt-group-chips');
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
        if (!$('mt-live').hidden && doc.body.classList.contains('mt-board-mode')) {
          ev.preventDefault();
          CORE.wireBoardEscapeFocus(doc, { toggleId: 'mt-board-toggle' });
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

      if (!CORE.isSingleKeyDisabled(doc) && k === 'c' && $('mt-cvd-toggle')) {
        ev.preventDefault();
        $('mt-cvd-toggle').click();
        return;
      }

      if ($('mt-live').hidden || !session) return;
      if (CORE.isSingleKeyDisabled(doc)) return;
      if (k === 'a' && $('mt-text-size')) { ev.preventDefault(); $('mt-text-size').click(); }
      else if (k === 'b') { ev.preventDefault(); $('mt-board-toggle').click(); }
      else if (k === 'v') { ev.preventDefault(); $('mt-toggle-scaffold').click(); }
      else if (k === 'r') { ev.preventDefault(); $('mt-reveal-btn').click(); }
      else if (k === 'z' && !$('mt-undo').disabled) { ev.preventDefault(); $('mt-undo').click(); }
      else if (k === 'g' && !$('mt-score-row').hidden) { ev.preventDefault(); $('mt-got-it').click(); }
      else if (k === 'n' && !$('mt-score-row').hidden) { ev.preventDefault(); $('mt-not-yet').click(); }
      else if (k === ' ' && !$('mt-next-step').hidden) {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        ev.preventDefault();
        $('mt-next-step').click();
      }
    });

    function saveMatrixSheet(entries, statusEl) {
      if (!entries.length) return;
      var name = 'Packets-morphology-matrix-' + todayIso() + '.html';
      downloadBlob(doc, win, name, buildPrintableMatrixHtml(entries, { title: activeTitle, cvdPalette: cvdPalette }), 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready morpheme matrix).';
      announce('Downloaded printable morphology matrix ' + name + '.');
    }
    $('mt-print-sheet').addEventListener('click', function () { saveMatrixSheet(parseMorphemeLines($('mt-words').value), $('mt-setup-status')); });
    $('mt-done-print-sheet').addEventListener('click', function () { saveMatrixSheet(activeEntries, $('mt-done-status')); });

    function currentCsv() { return buildResultsCsv(lastSummary, { title: activeTitle }); }
    $('mt-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-morphology-results-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('mt-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved morphology results CSV ' + name + '.');
    });
    $('mt-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-morphology-results-' + todayIso() + '.csv';
      CORE.sendCsvToAddUpResults(doc, win, { csv: csv, name: name, statusEl: $('mt-done-status') });
    });
    $('mt-send-drive').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-morphology-results-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect({ name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }, 'packets-drive.html', '#deliver-file')
          .catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    if ($('mt-done-open-form')) {
      $('mt-done-open-form').addEventListener('click', function () {
        var lines = buildMorphologyFormLines(activeEntries);
        if (!lines) return;
        var url = 'packets-drive.html#form-title=' + encodeURIComponent(activeTitle + ' Quick Check') + '&form-lines=' + encodeURIComponent(lines);
        if (typeof win.open === 'function') win.open(url, '_blank', 'noopener');
      });
    }
    function openOfflineQuiz(entriesList, statusEl, suffix) {
      var entries = entriesList && entriesList.length ? entriesList : parseMorphemeLines($('mt-words').value);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Exit Ticket'), buildMorphologyFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Add at least one multisyllabic word first.'; return; }
      win.location.href = href;
    }
    if ($('mt-open-offline-quiz')) {
      $('mt-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('mt-setup-status'), ' Exit Ticket'); });
    }
    if ($('mt-make-student-packet')) {
      $('mt-make-student-packet').addEventListener('click', function () {
        var rawLines = String(($('mt-words') && $('mt-words').value) || '').trim();
        if (!rawLines) {
          if ($('mt-setup-status')) $('mt-setup-status').textContent = 'Add at least one multisyllabic word first.';
          return;
        }
        var curId = presetSel && presetSel.value ? String(presetSel.value) : '';
        var href = curId.indexOf('bank:') === 0
          ? ('packets-morphology.html#set=' + encodeURIComponent(curId.slice(5)))
          : ('packets-morphology.html#title=' + encodeURIComponent(activeTitle) + '&words=' + encodeURIComponent(rawLines));
        win.location.href = href;
      });
    }
    if ($('mt-done-offline-quiz')) {
      $('mt-done-offline-quiz').addEventListener('click', function () {
        var missed = [];
        var seen = Object.create(null);
        if (lastSummary && Array.isArray(lastSummary.marks)) {
          lastSummary.marks.forEach(function (m) {
            if (m && !m.gotIt && m.entry && !seen[m.entry.key]) {
              seen[m.entry.key] = true;
              missed.push(m.entry);
            }
          });
        }
        openOfflineQuiz(missed.length ? missed : activeEntries, $('mt-done-status'), missed.length ? ' Firm-Up Exit Ticket' : ' Exit Ticket');
      });
    }
    if ($('mt-done-family-note')) {
      $('mt-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote || typeof win.AlloPacketFamilyNote.downloadFamilyNote !== 'function') return;
        var name = 'Packets-morphology-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Multisyllabic Words & Morphology Studio',
          items: activeEntries.map(function (e) { return { primary: e.word + ' (' + e.breakdown + ')', secondary: e.meaning }; }),
          homeTip: 'Ask your child to spot the prefix or suffix on two words above and explain how changing a part changes the word’s meaning!',
          homeLang: langSel ? String(langSel.value || '') : '',
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('mt-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }
    function exportStudentMorphologyPacket(entriesList, btnEl, statusEl) {
      var list = Array.isArray(entriesList) && entriesList.length ? entriesList : parseMorphemeLines(($('mt-words') && $('mt-words').value) || '');
      if (!list.length) {
        if (statusEl) statusEl.textContent = 'Add at least one multisyllabic word first.';
        return;
      }
      if (btnEl) btnEl.disabled = true;
      if (statusEl) statusEl.textContent = 'Building offline student Morphology packet (.html)...';
      var loadMod = function (src, getter) {
        if (getter()) return Promise.resolve(getter());
        return new Promise(function (resolve, reject) {
          var s = doc.createElement('script');
          s.src = src;
          s.async = true;
          s.onload = function () {
            var got = getter();
            if (got) resolve(got);
            else reject(new Error(src + ' did not expose expected API.'));
          };
          s.onerror = function () { reject(new Error('Could not load ' + src)); };
          (doc.head || doc.body || doc.documentElement).appendChild(s);
        });
      };
      Promise.all([
        loadMod('word_sounds_take_home_loader.js', function () { return win.AlloWordSoundsTakeHome; }),
        loadMod('packet_morphology_builder.js', function () { return win.AlloPacketMorphology; }),
      ]).then(function () {
        var loaderApi = win.AlloWordSoundsTakeHome;
        var morphBuilder = win.AlloPacketMorphology;
        var morphBank = win.AlloMorphologyBank;
        if (!loaderApi || !morphBuilder || typeof morphBuilder.buildHtml !== 'function') {
          throw new Error('Morphology packet builder unavailable.');
        }
        var customLines = list.slice(0, 12).map(function (e) {
          var partsStr = Array.isArray(e.parts) && e.parts.length
            ? e.parts.map(function (p) { return p.text; }).join(' + ')
            : (e.breakdown || e.word);
          return partsStr + ' | ' + (e.meaning || ('word built from ' + partsStr)) + ' | ' + (e.sentence || ('Use ' + e.word + ' in an academic sentence.'));
        }).join('\n');
        var res = morphBuilder.buildHtml({
          bank: morphBank,
          loader: loaderApi,
          mode: 'practice',
          customText: customLines,
          readAloud: true,
          title: (activeTitle || 'Multisyllabic Word Study').slice(0, 80),
        });
        downloadBlob(doc, win, res.fileName, res.html, 'text/html;charset=utf-8');
        if (statusEl) statusEl.textContent = 'Saved offline student packet: ' + res.fileName + ' (' + list.length + ' taught words, Peel/Meaning/Build/Context).';
      }).catch(function (err) {
        if (statusEl) statusEl.textContent = 'Could not build student Morphology packet: ' + String((err && err.message) || err);
      }).finally(function () {
        if (btnEl) btnEl.disabled = false;
      });
    }
    if ($('mt-save-student-packet-setup')) {
      $('mt-save-student-packet-setup').addEventListener('click', function () {
        exportStudentMorphologyPacket(null, $('mt-save-student-packet-setup'), $('mt-setup-status'));
      });
    }
    if ($('mt-save-student-packet')) {
      $('mt-save-student-packet').addEventListener('click', function () {
        exportStudentMorphologyPacket(activeEntries, $('mt-save-student-packet'), $('mt-done-status'));
      });
    }
  }

  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, "Morphology Exit Ticket"); }

  function buildLessonBlockHandoffHref(learners, words) { return CORE.buildLessonBlockHandoffHref("morphology_upper_20", learners, words); }

  var api = {
    FIRMUP_KEY: FIRMUP_KEY,
    STORE_KEY: FIRMUP_KEY,
    MORPHEME_GLOSSARY: MORPHEME_GLOSSARY,
    PRESETS: PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    autoDecomposeWord: autoDecomposeWord,
    analyzeMorphemeLine: analyzeMorphemeLine,
    parseMorphemeLines: parseMorphemeLines,
    normalizeFirmUpStore: normalizeFirmUpStore,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    loadFirmUpStore: loadFirmUpStore,
    saveFirmUpStore: saveFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    recordFirmUpResult: recordFirmUpResult,
    activeFirmUpEntries: activeFirmUpEntries,
    createSession: createSession,
    buildResultsCsv: buildResultsCsv,
    buildMorphologyFormLines: buildMorphologyFormLines,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    buildPrintableMatrixHtml: buildPrintableMatrixHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketMorphologyTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
