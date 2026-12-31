// AlloFlow Packets: On-Screen Sentence Expansion & Combining Direct Instruction Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Routines: Because / But / So (TWR), Sentence Expansion (When/Where/Why), Sentence Combining.
// Exports standard alloflow-packet-result/1 CSV (activity: tiered_writing) readable by packets_results_reader.js.
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);

  var FIRMUP_KIND = 'alloflow-sentence-firmup/1';
  var STORE_KEY = 'alloflow-sentence-teach-firmup/1';
  var DEFAULT_MOVE_ON_DAYS = 2;
  var WAIT_MS = 5000;
  var MAX_STEMS = 18;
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

  function buildSentenceCvdLegendSvg(doc, mode) {
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 480 34',
      width: '100%',
      height: '34',
      preserveAspectRatio: 'xMinYMid meet',
      role: 'img',
      'aria-label': 'Okabe-Ito colorblind-safe sentence cue key: base clause solid blue, conjunction dashed vermillion, expansion detail dotted green, combined syntax double purple',
      'class': 'se-cvd-svg',
      'data-cvd-palette': 'okabe-ito',
      'data-mode': String(mode || 'bbs')
    });
    var cues = [
      { x: 4, fill: '#E6F4FA', stroke: OKABE_ITO.blue, dash: '', sym: 'S', label: 'Base stem' },
      { x: 118, fill: '#FFF0E6', stroke: OKABE_ITO.vermillion, dash: '4 2', sym: 'C', label: 'Because/But/So' },
      { x: 268, fill: '#E6F7F2', stroke: OKABE_ITO.green, dash: '2 2', sym: '+', label: 'Expand' },
      { x: 370, fill: '#F7EBF2', stroke: OKABE_ITO.purple, dash: '6 1.5', sym: '⇔', label: 'Combine' }
    ];
    cues.forEach(function (c) {
      var attrs = { x: c.x, y: 5, width: 22, height: 22, rx: 4, fill: c.fill, stroke: c.stroke, 'stroke-width': 2.2 };
      if (c.dash) attrs['stroke-dasharray'] = c.dash;
      svg.appendChild(svgEl(doc, 'rect', attrs));
      svg.appendChild(svgEl(doc, 'text', { x: c.x + 11, y: 20, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#111111' }, c.sym));
      svg.appendChild(svgEl(doc, 'text', { x: c.x + 28, y: 20, 'font-size': 12, 'font-weight': 700, fill: '#111111' }, c.label));
    });
    return svg;
  }

  var MODE_LABELS = {
    bbs: 'Because / But / So',
    expand: 'Sentence Expansion',
    combine: 'Sentence Combining'
  };

  var PRESETS = [
    {
      id: 'bbs_habitats',
      title: 'Because / But / So · Habitats & Science (Grades 2–5)',
      entries: [
        { mode: 'bbs', stem: 'Frogs live near ponds because ___', cues: ['because (reason / cause)'], model: 'Frogs live near ponds because they need water to keep their skin moist and lay eggs.' },
        { mode: 'bbs', stem: 'Frogs live near ponds, but ___', cues: ['but (change of direction)'], model: 'Frogs live near ponds, but they must watch closely for hungry birds and snakes.' },
        { mode: 'bbs', stem: 'Frogs live near ponds, so ___', cues: ['so (result / effect)'], model: 'Frogs live near ponds, so protecting clean wetlands helps frog populations stay healthy.' }
      ]
    },
    {
      id: 'expand_kernels',
      title: 'Sentence Expansion · When / Where / Why (Grades 1–4)',
      entries: [
        { mode: 'expand', stem: 'The bear slept.', cues: ['When? (in winter)', 'Where? (inside a dark cave)', 'Why? (to save energy)'], model: 'In winter, the bear slept inside a dark cave to save energy.' },
        { mode: 'expand', stem: 'The students cheered.', cues: ['When? (after the final bell)', 'Where? (in the gym)', 'Why? (their robot worked)'], model: 'After the final bell, the students cheered in the gym because their robot worked.' },
        { mode: 'expand', stem: 'The seeds sprouted.', cues: ['When? (after five days)', 'Where? (on the sunny windowsill)', 'How? (quickly)'], model: 'After five days, the seeds sprouted quickly on the sunny windowsill.' }
      ]
    },
    {
      id: 'combine_clauses',
      title: 'Sentence Combining · Smooth Academic Syntax (Grades 3–8)',
      entries: [
        { mode: 'combine', stem: 'Honeybees collect nectar. Honeybees make honey. They store it in the hive.', cues: ['Combine smoothly', 'Use "and"'], model: 'Honeybees collect nectar to make honey and store it safely inside the hive.' },
        { mode: 'combine', stem: 'The river rose quickly. Heavy rain fell all night.', cues: ['Use "because" or "after"'], model: 'The river rose quickly because heavy rain fell all night.' },
        { mode: 'combine', stem: 'Glaciers look frozen solid. Glaciers slowly move downhill.', cues: ['Use "Although"'], model: 'Although glaciers look frozen solid, they slowly move downhill under gravity.' }
      ]
    }
  ];

  function todayIso(now) { return CORE.todayIso(now); }

  function localIso(now) { return CORE.localIso(now); }

  function cleanStr(v, max) { return CORE.cleanStr(v, max || 260); }

  function escHtml(v) { return CORE.escHtml(v); }

  function safeParseJson(raw) { return CORE.safeParseJson(raw); }

  function stemKey(entry) {
    var m = entry && entry.mode ? String(entry.mode).toLowerCase() : 'bbs';
    var s = cleanStr(entry && entry.stem, 140).toLowerCase();
    return m + '|' + s;
  }

  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }

  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  function normalizeMode(raw) {
    var m = String(raw || '').trim().toLowerCase();
    if (m === 'expand' || m === 'expansion') return 'expand';
    if (m === 'combine' || m === 'combining') return 'combine';
    return 'bbs';
  }

  function parseSentenceLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_STEMS; i++) {
      var parts = lines[i].split('|').map(function (s) { return cleanStr(s, 280); });
      var mode = 'bbs', stem = '', cuesRaw = '', model = '';
      if (parts.length >= 2 && /^(?:bbs|expand|expansion|combine|combining)$/i.test(parts[0])) {
        mode = normalizeMode(parts[0]);
        stem = parts[1];
        cuesRaw = parts[2] || '';
        model = parts[3] || '';
      } else {
        stem = parts[0];
        cuesRaw = parts[1] || '';
        model = parts[2] || '';
      }
      if (!stem) continue;
      var cues = cuesRaw
        ? cuesRaw.split(/[,;]+/).map(function (c) { return cleanStr(c, 80); }).filter(Boolean).slice(0, 6)
        : [mode === 'expand' ? 'Add When / Where / Why' : (mode === 'combine' ? 'Combine into one smooth sentence' : 'Complete logically with capital & end mark')];
      var entry = { mode: mode, stem: stem, cues: cues, model: model || 'Check: complete thought, accurate logic, capital letter, and end punctuation.' };
      var k = stemKey(entry);
      if (seen[k]) continue;
      seen[k] = true;
      out.push(entry);
    }
    return out;
  }

  function formatSentenceLines(entries) {
    return (Array.isArray(entries) ? entries : []).map(function (e) {
      return [e.mode || 'bbs', e.stem, (Array.isArray(e.cues) ? e.cues : []).join(', '), e.model || ''].join(' | ');
    }).join('\n');
  }

  function normalizeFirmUpStore(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var moveDays = Math.max(1, Math.min(3, Math.floor(Number(src.moveOnDays) || DEFAULT_MOVE_ON_DAYS)));
    var items = Object.create(null);
    if (src.items && typeof src.items === 'object') {
      Object.keys(src.items).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var it = src.items[k];
        if (!it || typeof it !== 'object' || !it.stem) return;
        var entry = {
          mode: normalizeMode(it.mode),
          stem: cleanStr(it.stem, 240),
          cues: Array.isArray(it.cues) ? it.cues.map(function (c) { return cleanStr(c, 80); }).filter(Boolean).slice(0, 6) : [],
          model: cleanStr(it.model || '', 280)
        };
        var key = stemKey(entry);
        var days = Array.isArray(it.firstTryDays)
          ? it.firstTryDays.filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d)); })
          : [];
        items[key] = {
          mode: entry.mode,
          stem: entry.stem,
          cues: entry.cues,
          model: entry.model,
          firstTryDays: Array.from(new Set(days)).sort(),
          active: it.active !== false
        };
      });
    }
    return { kind: FIRMUP_KIND, moveOnDays: moveDays, items: items };
  }

  function activeFirmUpEntries(store) {
    var st = normalizeFirmUpStore(store);
    return Object.keys(st.items).map(function (k) { return st.items[k]; })
      .filter(function (it) { return it.active; })
      .map(function (it) { return { mode: it.mode, stem: it.stem, cues: it.cues.slice(), model: it.model }; });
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
      if (!out || !out.entry || !out.entry.stem) return;
      var key = stemKey(out.entry);
      if (out.firstTryGotIt === false) {
        st.items[key] = {
          mode: out.entry.mode,
          stem: out.entry.stem,
          cues: (out.entry.cues || []).slice(),
          model: out.entry.model || '',
          firstTryDays: [],
          active: true
        };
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

  function createSentenceSession(entries, opts) {
    var o = opts || {};
    var learners = Array.isArray(o.learners) && o.learners.length ? o.learners.slice(0, 6) : parseLearnerCodes(o.learner);
    var queue = [];
    var seen = Object.create(null);
    (Array.isArray(o.firmUpEntries) ? o.firmUpEntries : []).forEach(function (e) {
      var k = stemKey(e);
      if (!e || !e.stem || seen[k]) return;
      seen[k] = true;
      queue.push({ key: k, entry: e, isFirmUp: true, isRecheck: false, recheckNum: 0 });
    });
    (Array.isArray(entries) ? entries : []).forEach(function (e) {
      var k = stemKey(e);
      if (!e || !e.stem || seen[k]) return;
      seen[k] = true;
      queue.push({ key: k, entry: e, isFirmUp: false, isRecheck: false, recheckNum: 0 });
    });

    var idx = 0;
    var phase = 'model'; // model -> rehearse -> check -> fix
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
      if (phase === 'model') {
        phase = 'rehearse';
      } else if (phase === 'rehearse') {
        phase = 'check';
        revealed = false;
        itemStartedAt = Date.now();
      } else if (phase === 'fix') {
        idx++;
        revealed = false;
        phase = current() && current().isRecheck ? 'check' : 'model';
        itemStartedAt = Date.now();
      }
      return phase;
    }

    function reveal() {
      revealed = true;
      return revealed;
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
            stem: item.entry.stem,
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
          stem: item.entry.stem,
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
        phase = current() && current().isRecheck ? 'check' : 'model';
        itemStartedAt = Date.now();
        return { action: 'next', done: idx >= queue.length };
      }
      var prevChecks = recheckCount[item.key] || 0;
      var scheduled = false;
      if (prevChecks < MAX_RECHECKS) {
        recheckCount[item.key] = prevChecks + 1;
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

  function csvCell(v) { return CORE.csvCell(v); }

  function buildSentenceResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learner);
    var title = cleanStr(o.title || 'Sentence Building', 80);
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var durationS = Math.max(1, Math.round(((sum.finishedAt || now.getTime()) - (sum.startedAt || now.getTime())) / 1000));
    var baseSessId = 'sentence-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'sentence-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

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
        var modeName = (it.entry && MODE_LABELS[it.entry.mode]) || 'Sentence Building';
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'sentence-teach', 'practice', code,
          started, finished, durationS,
          idx + 1, 'tiered_writing-' + String(idx + 1).padStart(2, '0'), 'tiered_writing', 'Sentence Building', '1',
          cleanStr(it.stem, 80), modeName,
          it.finalGotIt ? 'got_it' : 'not_yet',
          it.finalGotIt ? '1' : '0',
          it.firstTryGotIt ? '1' : '0',
          Math.max(1, Number(it.tries) || 1),
          Math.max(0, Math.round(Number(it.timeMs) || 0)),
          it.isFirmUp ? 'sentence_routine;firm_up' : 'sentence_routine',
          ''
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildSentenceWorksheetHtml(entries, opts) {
    var o = opts || {};
    var list = Array.isArray(entries) ? entries : [];
    var title = cleanStr(o.title || 'Sentence Building & Combining Worksheet', 120);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var useCvd = !!o.cvdPalette;
    var studentBlocks = list.map(function (e, idx) {
      var cueBadges = (Array.isArray(e.cues) ? e.cues : []).map(function (c) {
        return '<span class="pill pill-' + escHtml(e.mode || 'bbs') + '">' + escHtml(c) + '</span>';
      }).join(' ');
      return '<div class="item item-' + escHtml(e.mode || 'bbs') + '"><p class="stem"><strong>' + (idx + 1) + '. [' + escHtml(MODE_LABELS[e.mode] || 'Sentence') + ']</strong> ' + escHtml(e.stem) + '</p>' +
        (cueBadges ? '<p class="cues">' + cueBadges + '</p>' : '') +
        '<div class="line"></div><div class="line"></div></div>';
    }).join('\n');
    var keyRows = list.map(function (e, idx) {
      return '<tr><td class="num">' + (idx + 1) + '</td><td>' + escHtml(e.stem) + '</td><td>' + escHtml(e.model || '') + '</td></tr>';
    }).join('\n');
    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] .item{border:2px solid #0072B2}' +
        ':root[data-cvd-palette="okabe-ito"] .pill-bbs{border:2px dashed #D55E00;background:#FFF0E6;color:#111}' +
        ':root[data-cvd-palette="okabe-ito"] .pill-expand{border:2px solid #009E73;background:#E6F7F2;color:#004D38}' +
        ':root[data-cvd-palette="okabe-ito"] .pill-combine{border:2px dotted #CC79A7;background:#F7EBF2;color:#111}' +
        ':root[data-cvd-palette="okabe-ito"] .cut{border-top:2px dashed #009E73}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.3rem;margin:0 0 4px}h2{font-size:1.05rem;margin:16px 0 6px}.meta{font-size:.88rem;color:#333;margin:0 0 12px}' +
      '.item{border:1px solid #333;border-radius:8px;padding:10px 12px;margin-bottom:12px}.stem{margin:0 0 6px;font-size:1.02rem}' +
      '.cues{margin:0 0 8px}.pill{display:inline-block;padding:2px 8px;border:1px solid #124e45;border-radius:999px;font-size:.84rem;background:#eef6f3}' +
      '.line{border-bottom:1px solid #444;height:28px;margin-top:6px}.cut{border-top:2px dashed #666;margin:18px 0 10px;padding-top:10px}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:7px 9px;text-align:left;vertical-align:top}th{background:#eef3f1}.num{width:2.2rem;text-align:center;font-weight:700}' +
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors: active){body,table,th,td,article,section,div,span{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media (forced-colors:active){:focus-visible{outline:3px solid Highlight;outline-offset:2px}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}th,td,article,section,div,.pill{border-color:#000;background:#fff;color:#000}.cut{page-break-before:always;border-top:none}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name:</strong> ______________________ &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Say your sentence aloud first, then write with a capital letter and end mark.</p>\n' +
      studentBlocks + '\n' +
      '<div class="cut"><h2>Teacher Model Answer Key (Code names: ' + escHtml(learners) + ')</h2>\n' +
      '<table aria-label="Sentence building model key"><thead><tr><th scope="col" class="num">#</th><th scope="col">Prompt / Stem</th><th scope="col">Strong Model Sentence</th></tr></thead><tbody>\n' +
      keyRows + '\n</tbody></table></div>\n' +
      '<p class="meta">AlloFlow Packets · Offline printable sentence-building worksheet · Zero scripts · Code names only.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function parseHashLearners(hashStr) {
    var m = /(?:^|[#&])learners=([^&]+)/.exec(String(hashStr || ''));
    if (!m) return [];
    var decoded = '';
    try { decoded = decodeURIComponent(m[1]); } catch (_) { return []; }
    var raw = parseLearnerCodes(decoded);
    return (raw.length === 1 && raw[0] === 'SmallGroup' && !/smallgroup/i.test(decoded)) ? [] : raw;
  }

  function parseHashWords(hashStr) {
    var m = /(?:^|[#&])words=([^&]+)/i.exec(String(hashStr || ''));
    if (!m) return [];
    var decoded = '';
    try { decoded = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (_) { return []; }
    var out = [];
    var seen = Object.create(null);
    decoded.split(/[,;\r\n]+/).forEach(function (raw) {
      var w = cleanStr(raw, 48).replace(/[^A-Za-z'-]/g, '');
      var k = w.toLowerCase();
      if (!k || seen[k] || out.length >= 12) return;
      seen[k] = true;
      out.push(w);
    });
    return out;
  }

  function parseHashFrom(hashStr) {
    var m = /(?:^|[#&])from=([^&]+)/i.exec(String(hashStr || ''));
    if (!m) return '';
    try { return cleanStr(decodeURIComponent(m[1].replace(/\+/g, ' ')), 40).toLowerCase(); } catch (_) { return ''; }
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('se-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var firmUpStore = normalizeFirmUpStore(null);
    var firmUpCtrl = null;
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('se-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'se-sr-status';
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
      var btn = $('se-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('se-cvd-toggle')) return $('se-cvd-toggle');
      var host = ($('se-board-toggle') && $('se-board-toggle').parentNode) || $('se-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'se-cvd-toggle';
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
        if ($('se-remember-firmup')) $('se-remember-firmup').checked = true;
      }
    } catch (_) {}

    var presetSel = $('se-preset');
    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.title + ' (' + p.entries.length + ' stems)';
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom sentence stems (edit below)';
    presetSel.appendChild(customOpt);

    var langSelect = $('se-home-lang');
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
      var list = parseSentenceLines($('se-stems').value);
      $('se-stems-hint').textContent = list.length
        ? (list.length + (list.length === 1 ? ' sentence stem ready.' : ' sentence stems ready.'))
        : 'Enter at least one sentence stem.';
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('se-firmup-banner');
      if (!box) return;
      box.hidden = !active.length;
      if (!active.length) return;
      $('se-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' stem' : ' stems') + ')';
      $('se-firmup-list').textContent = active.map(function (e) { return e.stem; }).join(' · ');
      if ($('se-move-days')) $('se-move-days').value = String(firmUpStore.moveOnDays || DEFAULT_MOVE_ON_DAYS);
    }

    function persistFirmUpIfOptedIn() {
      if (firmUpCtrl) { firmUpCtrl.setStore(firmUpStore, true); return; }
      try {
        if (!win.localStorage) return;
        if ($('se-remember-firmup') && $('se-remember-firmup').checked) {
          win.localStorage.setItem(STORE_KEY, JSON.stringify(firmUpStore));
        } else {
          win.localStorage.removeItem(STORE_KEY);
        }
      } catch (_) {}
    }

    presetSel.addEventListener('change', function () {
      var found = PRESETS.find(function (p) { return p.id === presetSel.value; });
      if (!found) return;
      $('se-stems').value = formatSentenceLines(found.entries);
      var gramUnit = found.id === 'combine_clauses' ? 'gram_z3_combining' : (found.id === 'expand_kernels' ? 'gram_z2_subord' : 'gram_z2_bbs');
      if ($('se-make-grammar-packet')) $('se-make-grammar-packet').setAttribute('href', 'packets-grammar.html#unit=' + gramUnit);
      if ($('se-done-grammar-packet')) $('se-done-grammar-packet').setAttribute('href', 'packets-grammar.html#unit=' + gramUnit);
      updateHint();
      announce('Loaded preset: ' + found.title + '.');
    });
    $('se-stems').addEventListener('input', updateHint);
    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && typeof diBuilder.buildSentenceSet === 'function' && $('se-custom-builder') && $('se-gen-build') && $('se-gen-next')) {
      var seGenSeed = 20261218;
      var runSeGen = function (nextVar) {
        if (nextVar) seGenSeed += 1;
        var res = diBuilder.buildSentenceSet({
          mode: $('se-gen-mode') ? $('se-gen-mode').value : 'contrast-conjunctions',
          topic: $('se-gen-topic') ? $('se-gen-topic').value : 'all',
          count: $('se-gen-count') ? $('se-gen-count').value : 6,
          seed: seGenSeed
        });
        if (!res || !res.lines) {
          if ($('se-gen-status')) $('se-gen-status').textContent = 'Could not build sentence stems with those settings.';
          return;
        }
        $('se-stems').value = res.lines;
        $('se-stems').dispatchEvent(new win.Event('input', { bubbles: true }));
        if ($('se-gen-status')) $('se-gen-status').textContent = 'Built: ' + res.summary;
        announce('Built custom sentence stems: ' + res.summary);
      };
      $('se-gen-build').addEventListener('click', function () { seGenSeed = 20261218; runSeGen(false); });
      $('se-gen-next').addEventListener('click', function () { runSeGen(true); });
    }
    presetSel.value = PRESETS[0].id;
    $('se-stems').value = formatSentenceLines(PRESETS[0].entries);
    var rawHash = String((win.location && win.location.hash) || '').replace(/^#/, '');
    var handedLearners = parseHashLearners(win.location && win.location.hash);
    var handedWords = parseHashWords(win.location && win.location.hash);
    var handedFrom = parseHashFrom(win.location && win.location.hash);
    var focusMatch = /(?:^|&)focus=([^&]+)/i.exec(rawHash);
    var handedFocus = '';
    if (focusMatch && focusMatch[1]) {
      try { handedFocus = cleanStr(decodeURIComponent(focusMatch[1].replace(/\+/g, ' ')), 160); } catch (_) { handedFocus = ''; }
    }
    if (handedLearners.length && $('se-learner')) {
      $('se-learner').value = handedLearners.join(', ');
    }
    if (handedFocus) {
      var combPreset = PRESETS.filter(function (p) { return p.id === 'combine_clauses'; })[0];
      if (combPreset) {
        presetSel.value = combPreset.id;
        $('se-stems').value = formatSentenceLines(combPreset.entries);
        if ($('se-make-grammar-packet')) $('se-make-grammar-packet').setAttribute('href', 'packets-grammar.html#unit=gram_z3_combining');
        if ($('se-done-grammar-packet')) $('se-done-grammar-packet').setAttribute('href', 'packets-grammar.html#unit=gram_z3_combining');
      }
      if ($('se-setup-status')) {
        $('se-setup-status').textContent = 'Loaded Grammar focus from Results: ' + handedFocus + ' (Smooth Academic Syntax stems ready).';
      }
    }
    if (handedWords.length) {
      var setupSec = $('se-setup');
      var stemsField = $('se-stems') && $('se-stems').parentNode;
      if (setupSec) {
        var oldTray = $('se-carried-words');
        if (oldTray && oldTray.parentNode) oldTray.parentNode.removeChild(oldTray);
        var tray = doc.createElement('div');
        tray.id = 'se-carried-words';
        tray.className = 'se-cues-row';
        tray.setAttribute('data-carried-words', '1');
        tray.setAttribute('role', 'region');
        tray.setAttribute('aria-label', 'Carried focus words');
        var lbl = doc.createElement('strong');
        lbl.textContent = 'Focus words: ';
        tray.appendChild(lbl);
        handedWords.forEach(function (w) {
          var chip = doc.createElement('span');
          chip.className = 'se-cue-pill';
          chip.textContent = w;
          tray.appendChild(chip);
        });
        if (stemsField && stemsField.parentNode === setupSec) setupSec.insertBefore(tray, stemsField);
        else setupSec.appendChild(tray);
      }
      if (!handedFocus) {
        var connectors = ['because', 'but', 'so'];
        var generatedStems = handedWords.slice(0, 6).map(function (w, idx) {
          var isConn = /^(?:because|but|so|although|since|while|however|therefore|unless|before|after)$/i.test(w);
          if (isConn) {
            return {
              mode: 'bbs',
              stem: 'The class paused ' + w.toLowerCase() + ' ___',
              cues: [w.toLowerCase()],
              model: 'The class paused ' + w.toLowerCase() + ' they wanted to verify each detail.'
            };
          }
          var conj = connectors[idx % connectors.length];
          return {
            mode: 'bbs',
            stem: 'We noticed ' + w + ' ' + conj + ' ___',
            cues: [w, conj],
            model: 'We noticed ' + w + ' ' + conj + ' it helped explain the main idea clearly.'
          };
        });
        if (generatedStems.length) {
          presetSel.value = '__custom__';
          $('se-stems').value = formatSentenceLines(generatedStems);
        }
        if ($('se-setup-status')) {
          $('se-setup-status').textContent = 'Loaded ' + handedWords.length + ' carried focus word(s) into starter sentence stems.';
        }
      }
    }
    if (handedLearners.length || handedFocus || handedWords.length || handedFrom) {
      try { if (win.history && win.history.replaceState) win.history.replaceState(null, '', String(win.location.href || '').split('#')[0]); } catch (_) {}
    }
    if (handedFrom && CORE && typeof CORE.mountReturnContextBanner === 'function') {
      CORE.mountReturnContextBanner(doc, win, {
        from: handedFrom,
        learners: handedLearners,
        setupHost: $('se-setup'),
        doneHost: $('se-done')
      });
    }
    if (CORE && typeof CORE.wireFirmUpControls === 'function') {
      firmUpCtrl = CORE.wireFirmUpControls({
        doc: doc,
        win: win,
        storageKey: STORE_KEY,
        kind: FIRMUP_KIND,
        bucket: 'items',
        rememberCheckbox: $('se-remember-firmup'),
        moveDaysSelect: $('se-move-days'),
        bannerEl: $('se-firmup-banner'),
        learnerInput: $('se-learner'),
        statusEl: $('se-setup-status'),
        normalizeStore: normalizeFirmUpStore,
        mergeStores: mergeFirmUpStores,
        activeEntries: activeFirmUpEntries,
        onStoreChange: function (st) { firmUpStore = st; renderFirmUpBanner(); }
      });
    } else {
      if ($('se-remember-firmup')) $('se-remember-firmup').addEventListener('change', persistFirmUpIfOptedIn);
      if ($('se-move-days')) {
        $('se-move-days').addEventListener('change', function () {
          firmUpStore.moveOnDays = Math.max(1, Math.min(3, Number($('se-move-days').value) || DEFAULT_MOVE_ON_DAYS));
          persistFirmUpIfOptedIn();
        });
      }
    }
    updateHint();
    renderFirmUpBanner();

    if ($('se-load-firmup') && $('se-firmup-file')) {
      $('se-load-firmup').addEventListener('click', function () { $('se-firmup-file').click(); });
      $('se-firmup-file').addEventListener('change', function () {
        var f = $('se-firmup-file').files && $('se-firmup-file').files[0];
        $('se-firmup-file').value = '';
        if (!f) return;
        var _sh = root && root.AlloPacketStudioHelpers;
        var _okSize = (_sh && typeof _sh.isFileWithinLimit === 'function')
          ? _sh.isFileWithinLimit(f, 2 * 1024 * 1024)
          : !!(typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
        if (!_okSize) { $('se-setup-status').textContent = 'That firm-up file is too large (max 2 MB).'; return; }
        f.text().then(function (txt) {
          var parsed = safeParseJson(txt);
          if (!parsed || parsed.kind !== FIRMUP_KIND) {
            $('se-setup-status').textContent = 'That file is not a saved Sentence Building firm-up file.';
            return;
          }
          if (firmUpCtrl) {
            firmUpCtrl.mergeImported(parsed);
          } else {
            firmUpStore = mergeFirmUpStores(firmUpStore, parsed);
            persistFirmUpIfOptedIn();
            renderFirmUpBanner();
          }
          $('se-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up stem(s)).';
        }, function () { $('se-setup-status').textContent = 'Could not read that file.'; });
      });
    }

    var session = null;
    var activeTitle = 'Sentence Building';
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
    if (win && typeof win.addEventListener === 'function') win.addEventListener('pagehide', stopWaitTimer);

    function startWaitTimer() {
      stopWaitTimer();
      var bar = $('se-wait-bar'), lbl = $('se-wait-label');
      if (!bar || !lbl) return;
      var waitMs = (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.getStudioWaitMs === 'function')
        ? win.AlloPacketFamilyNote.getStudioWaitMs(doc, WAIT_MS) : WAIT_MS;
      if (waitMs <= 0) { if ($('se-wait-wrap')) $('se-wait-wrap').hidden = true; return; }
      var t0 = Date.now();
      bar.max = waitMs;
      bar.value = 0;
      lbl.textContent = 'Write or share your complete sentence (' + Math.round(waitMs / 1000) + '-second guide)…';
      waitTimer = win.setInterval(function () {
        var dt = Math.min(waitMs, Date.now() - t0);
        bar.value = dt;
        if (dt >= waitMs) {
          stopWaitTimer();
          lbl.textContent = 'Ready — press Show model sentence (R) or mark Got it / Not yet.';
        }
      }, 100);
    }

    function renderBilingualBar(ph) {
      var bar = $('se-bilingual-bar');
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

    function renderGroupChips(showGroup) {
      var host = $('se-group-marks');
      if (!host) return;
      host.replaceChildren();
      host.hidden = !showGroup;
      if (!showGroup || !session) return;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'se-student-chip';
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
      var modeLabel = MODE_LABELS[item.entry.mode] || 'Sentence Building';

      $('se-progress').textContent = (session.index() + 1) + ' of ' + q.length;
      var tag = $('se-tag');
      if (item.isRecheck) { tag.textContent = 'Delayed return #' + item.recheckNum; tag.hidden = false; }
      else if (item.isFirmUp) { tag.textContent = '1-minute firm-up'; tag.hidden = false; }
      else { tag.textContent = modeLabel; tag.hidden = false; }

      renderBilingualBar(ph);
      $('se-kernel').textContent = item.entry.stem;

      var cuesRow = $('se-cues');
      cuesRow.replaceChildren();
      if (cvdPalette) cuesRow.setAttribute('data-cvd-palette', 'okabe-ito');
      else cuesRow.removeAttribute('data-cvd-palette');
      (item.entry.cues || []).forEach(function (c) {
        var pill = doc.createElement('span');
        pill.className = 'se-cue-pill';
        pill.setAttribute('data-cvd-mode', item.entry.mode || 'bbs');
        pill.textContent = c;
        cuesRow.appendChild(pill);
      });

      var cvdCue = $('se-cvd-cue');
      if (!cvdCue && cuesRow && cuesRow.parentNode) {
        cvdCue = doc.createElement('div');
        cvdCue.id = 'se-cvd-cue';
        cvdCue.className = 'se-cvd-cue';
        cuesRow.parentNode.insertBefore(cvdCue, cuesRow.nextSibling);
      }
      if (cvdCue) {
        cvdCue.replaceChildren();
        cvdCue.hidden = !cvdPalette;
        if (cvdPalette) cvdCue.appendChild(buildSentenceCvdLegendSvg(doc, item.entry.mode));
      }

      var mBox = $('se-model-box');
      if (ph === 'check' && !rev) {
        mBox.classList.add('se-model-hidden');
        $('se-model-text').textContent = 'Model sentence hidden while students build and write their own.';
      } else if (ph === 'rehearse') {
        mBox.classList.add('se-model-hidden');
        $('se-model-text').textContent = 'Turn to a partner and say your complete sentence aloud before writing.';
      } else {
        mBox.classList.remove('se-model-hidden');
        $('se-model-text').textContent = 'Strong model: ' + item.entry.model;
      }

      $('se-correction').hidden = ph !== 'fix';
      $('se-wait-wrap').hidden = ph !== 'check' || rev;
      if ($('se-undo')) $('se-undo').hidden = !session.canUndo();

      if (ph === 'model') {
        stopWaitTimer(); renderGroupChips(false);
        $('se-step-label').textContent = 'Step 1 · Model (' + modeLabel + ' — I do)';
        $('se-prompt').textContent = 'Read the stem aloud, highlight the cue, and think aloud how the connector or detail changes the meaning.';
        $('se-next-phase').hidden = false; $('se-next-phase').textContent = 'Oral rehearsal together (Space)';
        $('se-reveal').hidden = true; $('se-got-it').hidden = true; $('se-not-yet').hidden = true;
        $('se-save-group-turn').hidden = true;
      } else if (ph === 'rehearse') {
        stopWaitTimer(); renderGroupChips(false);
        $('se-step-label').textContent = 'Step 2 · Oral rehearsal & partner talk (We do)';
        $('se-prompt').textContent = 'Say a strong complete sentence aloud together, then let pairs rehearse their own version orally.';
        $('se-next-phase').hidden = false; $('se-next-phase').textContent = 'Write & check (Space)';
        $('se-reveal').hidden = true; $('se-got-it').hidden = true; $('se-not-yet').hidden = true;
        $('se-save-group-turn').hidden = true;
      } else if (ph === 'check') {
        $('se-step-label').textContent = item.isRecheck ? 'Delayed return · Write & check (You do)' : 'Step 3 · Write & check (You do)';
        $('se-prompt').textContent = rev
          ? 'Compare student sentences against the logic of the connector/cues, capital letter, and end punctuation.'
          : 'Students write their complete sentence while the model stays hidden.';
        $('se-next-phase').hidden = true;
        $('se-reveal').hidden = rev;
        if (isMulti) {
          renderGroupChips(true);
          $('se-got-it').hidden = false; $('se-got-it').textContent = 'All Got it (G)';
          $('se-not-yet').hidden = true;
          $('se-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('se-got-it').hidden = false; $('se-got-it').textContent = 'Got it (G)';
          $('se-not-yet').hidden = false;
          $('se-save-group-turn').hidden = true;
        }
        if (!rev) startWaitTimer(); else stopWaitTimer();
      } else if (ph === 'fix') {
        stopWaitTimer(); renderGroupChips(false);
        $('se-step-label').textContent = 'Correction · Fix a sentence miss right away';
        $('se-prompt').textContent = 'Guide students to fix the connector logic or missing detail, say it aloud, and revise once.';
        $('se-fix-cue').textContent = (item.entry.cues || []).join(' · ');
        $('se-fix-model').textContent = item.entry.model;
        $('se-next-phase').hidden = true; $('se-reveal').hidden = true;
        $('se-got-it').hidden = true; $('se-not-yet').hidden = true;
        $('se-save-group-turn').hidden = true;
      }
    }

    function finishSession() {
      stopWaitTimer();
      doc.body.classList.remove('se-board-mode');
      if ($('se-board-toggle')) $('se-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('se-live').hidden = true;
      $('se-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('se-done'), { block: 'start' });
      var doneTitle = $('se-done-title');
      if (doneTitle && typeof doneTitle.focus === 'function') { doneTitle.tabIndex = -1; try { doneTitle.focus(); } catch (_) {} }
      var total = lastSummary.outcomes.length;
      $('se-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' sentence stem' : ' sentence stems') + ' (' + activeTitle + '). Save the record for Add up results or print the worksheet.';
      announce('Sentence lesson complete. Taught ' + total + (total === 1 ? ' sentence stem.' : ' sentence stems.'));
      var stats = $('se-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Fixed on delayed return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'se-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if (lastSummary.needFirmUp.length) {
        $('se-still-box').hidden = false;
        $('se-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return o.stem; }).join(' · ');
      } else {
        $('se-still-box').hidden = true;
      }
      if ($('se-done-lesson-block')) {
        $('se-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('se-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('se-group-breakdown'), lastSummary, {
          studioPage: 'packets-sentence-teach.html',
          labelOf: function (e) { return e ? (e.stem || '') : ''; },
          offlineQuizHrefOf: function (entries, code) { return buildOfflineQuizHandoffHref(code + ' — Sentence Exit Ticket', buildSentenceFormLines(entries)); }
        });
      }
      $('se-done-status').textContent = '';
    }

    $('se-start').addEventListener('click', function () {
      var entries = parseSentenceLines($('se-stems').value);
      var useFirmUp = $('se-include-firmup') && $('se-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!entries.length && !useFirmUp.length) {
        $('se-setup-status').textContent = 'Enter at least one sentence stem or choose a ready routine first.';
        return;
      }
      var selPreset = PRESETS.find(function (p) { return p.id === presetSel.value; });
      activeTitle = selPreset ? selPreset.title : 'Sentence Building';
      session = createSentenceSession(entries, { firmUpEntries: useFirmUp, learners: parseLearnerCodes($('se-learner').value) });
      resetGroupMarks();
      $('se-setup-status').textContent = '';
      $('se-setup').hidden = true;
      $('se-done').hidden = true;
      $('se-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('se-live'), { block: 'start' });
      var liveTitle = $('se-live-title');
      if (liveTitle && typeof liveTitle.focus === 'function') { liveTitle.tabIndex = -1; try { liveTitle.focus(); } catch (_) {} }
      announce('Started live sentence lesson: ' + activeTitle + '.');
    });

    function downloadSheet(list, statusEl) {
      var entries = list && list.length ? list : parseSentenceLines($('se-stems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one stem first.'; return; }
      var html = buildSentenceWorksheetHtml(entries, { title: activeTitle, learners: $('se-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-sentence-building-sheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready worksheet & model key).';
      announce('Downloaded printable sentence worksheet ' + name + '.');
    }
    if ($('se-print-sheet')) $('se-print-sheet').addEventListener('click', function () { downloadSheet(null, $('se-setup-status')); });
    if ($('se-done-sheet')) $('se-done-sheet').addEventListener('click', function () { downloadSheet(lastSummary && lastSummary.taughtEntries, $('se-done-status')); });

    $('se-next-phase').addEventListener('click', function () {
      if (session) {
        var nextPh = session.advancePhase();
        resetGroupMarks();
        renderLive();
        announce('Moved to ' + (nextPh === 'rehearse' ? 'Step 2: Oral rehearsal.' : 'Step 3: Write and check.'));
      }
    });
    $('se-reveal').addEventListener('click', function () {
      if (session) {
        session.reveal();
        var cur = session.current();
        renderLive();
        announce(cur && cur.entry ? ('Revealed model sentence: ' + cur.entry.model) : 'Revealed model sentence.');
      }
    });
    $('se-got-it').addEventListener('click', function () {
      if (session) {
        session.mark(true);
        resetGroupMarks();
        renderLive();
        if (session && !session.isDone()) announce('Marked Got it.');
      }
    });
    $('se-not-yet').addEventListener('click', function () {
      if (session) {
        session.mark(false);
        resetGroupMarks();
        renderLive();
        announce('Marked Not yet. Review correction cue.');
      }
    });
    $('se-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      session.markGroup(pendingGroupMarks); resetGroupMarks(); renderLive();
      announce('Recorded small-group marks.');
    });
    $('se-fix-continue').addEventListener('click', function () {
      if (session) {
        session.advancePhase();
        resetGroupMarks();
        renderLive();
        if (session && !session.isDone()) announce('Continuing to next sentence stem.');
      }
    });
    if ($('se-undo')) {
      $('se-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); }
      });
    }
    $('se-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('se-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('se-board-mode');
      if ($('se-board-toggle')) $('se-board-toggle').setAttribute('aria-pressed', 'false');
      $('se-live').hidden = true; $('se-setup').hidden = false;
      var setupTitle = $('se-setup-title');
      if (setupTitle && typeof setupTitle.focus === 'function') { setupTitle.tabIndex = -1; try { setupTitle.focus(); } catch (_) {} }
    });
    $('se-teach-again').addEventListener('click', function () {
      $('se-done').hidden = true; $('se-setup').hidden = false;
      var setupTitle = $('se-setup-title');
      if (setupTitle && typeof setupTitle.focus === 'function') { setupTitle.tabIndex = -1; try { setupTitle.focus(); } catch (_) {} }
    });
    if ($('se-reteach-missed')) {
      $('se-reteach-missed').addEventListener('click', function () {
        var missedEntries = lastSummary && Array.isArray(lastSummary.needFirmUp)
          ? lastSummary.needFirmUp.map(function (o) { return o && o.entry; }).filter(Boolean)
          : [];
        if (!missedEntries.length) return;
        session = createSentenceSession(missedEntries, {
          firmUpEntries: [],
          learners: (lastSummary && Array.isArray(lastSummary.learners) && lastSummary.learners.length)
            ? lastSummary.learners.slice()
            : parseLearnerCodes($('se-learner').value)
        });
        resetGroupMarks();
        $('se-done').hidden = true;
        $('se-setup').hidden = true;
        $('se-live').hidden = false;
        renderLive();
      });
    }
    CORE.mountShortcutToggle(doc, $('se-board-toggle') && $('se-board-toggle').parentNode, { toggleId: 'se-board-toggle' });
    $('se-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('se-board-mode');
      $('se-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('se-text-size')) {
      $('se-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('se-text-lg');
        $('se-text-size').setAttribute('aria-pressed', String(on));
        $('se-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    function navigateControlGroup(tgt, key) {
      if (!tgt || typeof tgt.closest !== 'function') return false;
      var group = tgt.closest('.se-board-tools, .se-controls, #se-group-marks');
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
        if (!$('se-live').hidden && doc.body.classList.contains('se-board-mode')) {
          ev.preventDefault();
          CORE.wireBoardEscapeFocus(doc, { toggleId: 'se-board-toggle' });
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

      if (!CORE.isSingleKeyDisabled(doc) && k === 'c' && $('se-cvd-toggle')) {
        ev.preventDefault();
        $('se-cvd-toggle').click();
        return;
      }

      if ($('se-live').hidden || !session) return;
      var ph = session.phase();
      if (CORE.isSingleKeyDisabled(doc)) return;
      if (k === 'a' && $('se-text-size')) { ev.preventDefault(); $('se-text-size').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('se-board-toggle').click(); return; }
      if (k === 'z' && session.canUndo()) { ev.preventDefault(); if (session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); } return; }
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (ph === 'model' || ph === 'rehearse' || ph === 'fix') { ev.preventDefault(); $('se-next-phase').hidden ? $('se-fix-continue').click() : $('se-next-phase').click(); }
      } else if (k === 'r' && ph === 'check' && !session.revealed()) {
        ev.preventDefault(); $('se-reveal').click();
      } else if (k === 'g' && ph === 'check') {
        ev.preventDefault(); $('se-got-it').click();
      } else if (k === 'n' && ph === 'check') {
        ev.preventDefault(); $('se-not-yet').click();
      }
    });

    function currentCsv() { return buildSentenceResultCsv(lastSummary, { title: activeTitle }); }
    $('se-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-sentence-building-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('se-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved sentence results CSV ' + name + '.');
    });
    $('se-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-sentence-building-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('se-send-sheets').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-sentence-building-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('se-save-firmup').addEventListener('click', function () {
      var name = 'Packets-sentence-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('se-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up stems).';
    });
    if ($('se-done-open-form')) {
      $('se-done-open-form').addEventListener('click', function () {
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseSentenceLines($('se-stems').value);
        var href = buildDriveFormHandoffHref(activeTitle + ' Exit Ticket', buildSentenceFormLines(entries));
        if (!href) { $('se-done-status').textContent = 'Need at least one sentence stem to open Google Form Builder.'; return; }
        win.location.href = href;
      });
    }
    function openOfflineQuiz(entriesList, statusEl, suffix) {
      var entries = entriesList && entriesList.length ? entriesList : parseSentenceLines($('se-stems').value);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Exit Ticket'), buildSentenceFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Need at least one sentence stem to build an exit ticket.'; return; }
      win.location.href = href;
    }
    if ($('se-open-offline-quiz')) {
      $('se-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('se-setup-status'), ' Exit Ticket'); });
    }
    if ($('se-save-writing-packet')) {
      $('se-save-writing-packet').addEventListener('click', function () {
        var statusEl = $('se-setup-status');
        var btn = $('se-save-writing-packet');
        var stems = parseSentenceLines($('se-stems') ? $('se-stems').value : '');
        if (!stems.length) {
          if (statusEl) statusEl.textContent = 'Add at least one sentence stem first.';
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
        if (statusEl) statusEl.textContent = 'Building offline Sentence Combining & Writing packet (.html)...';
        Promise.all([
          loadOnce('word_sounds_take_home_loader.js'),
          loadOnce('packet_sort_write_adapters.js'),
          loadOnce('packet_choice_builder.js'),
        ]).then(function () {
          var choiceApi = win.AlloPacketChoice;
          var adaptersApi = win.AlloPacketSortWriteAdapters;
          var loaderApi = win.AlloWordSoundsTakeHome;
          if (!choiceApi || !adaptersApi || !loaderApi) throw new Error('Writing packet builder could not load.');
          var combineWarmup = stems.slice(0, 3).map(function (st) {
            var pieces = String(st.stem || '').split(/\s*[+•;]\s*/);
            return {
              a: pieces[0] || st.stem || 'Read the kernel sentence.',
              b: pieces[1] || ('Expand with: ' + (Array.isArray(st.cues) && st.cues.length ? st.cues.join(', ') : 'because / but / so')),
              cue: Array.isArray(st.cues) && st.cues.length ? st.cues.join(' / ') : 'because / but / so',
              model: st.model || '',
            };
          });
          var mentorText = stems.slice(0, 4).filter(function (st) { return !!st.model; }).map(function (st, idx) {
            return { role: 'Model ' + (idx + 1), text: st.model };
          });
          var item = {
            id: 'tw-live-sent',
            word: 'Sentence Building & Combining',
            prompt: 'Complete the sentence-combining warm-up, then write 2 to 4 strong, complete sentences of your own using conjunctions and clear details.',
            minWords: 16,
            defaultLevel: 'starters',
            wordBank: ['because', 'although', 'however', 'therefore', 'for example', 'while'],
            transitionBank: ['Because', 'Although', 'For example,', 'However,', 'As a result,'],
            mentorText: mentorText,
            combineWarmup: combineWarmup,
            plannerFields: [
              { id: 'p1', label: 'Main Idea Sentence', placeholder: 'Write one clear topic sentence' },
              { id: 'p2', label: 'Expanded Detail (because / when / who)', placeholder: 'Add a strong supporting sentence' },
            ],
            frames: stems.slice(0, 4).map(function (st) { return String(st.stem || '').replace(/_{2,}/g, '___'); }),
            starters: stems.slice(0, 4).map(function (st) { return String(st.stem || '').split('___')[0].trim() + '...'; }),
            checklist: [
              'Every sentence begins with a capital letter and ends with punctuation.',
              'I used at least one conjunction or transition word to connect ideas.',
              'I listened to my draft with the Ear Test and fixed any choppy lines.',
            ],
          };
          var res = choiceApi.buildChoicePacket({
            activity: 'tiered_writing',
            item: item,
            title: 'Sentence Combining & Writing Practice',
            loader: loaderApi,
            adapters: adaptersApi,
            mode: 'practice',
          });
          var fname = 'sentence-combining-writing-practice.html';
          var blob = new Blob([res.html], { type: 'text/html;charset=utf-8' });
          var u = URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.href = u; a.download = fname; a.hidden = true;
          doc.body.appendChild(a);
          try { a.click(); } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { try { URL.revokeObjectURL(u); } catch (_) {} }, 15000);
          }
          if (statusEl) statusEl.textContent = 'Downloaded ' + fname + ' (' + combineWarmup.length + ' sentence-combining warm-ups + Mentor Models + Writing Checklist).';
        }).catch(function (err) {
          if (statusEl) statusEl.textContent = 'Could not build writing packet: ' + String((err && err.message) || err);
        }).finally(function () { btn.disabled = false; });
      });
    }
    if ($('se-done-offline-quiz')) {
      $('se-done-offline-quiz').addEventListener('click', function () {
        var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
          ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
        openOfflineQuiz(missed || (lastSummary && lastSummary.taughtEntries), $('se-done-status'), missed ? ' Firm-Up Exit Ticket' : ' Exit Ticket');
      });
    }
    if ($('se-done-family-note')) {
      $('se-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseSentenceLines($('se-stems').value);
        var name = 'Packets-sentence-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Sentence Building & Combining',
          items: entries.map(function (e) { return { primary: e.stem, secondary: (e.cues || []).join(' / ') }; }),
          homeTip: 'Pick one stem above and trade turns finishing the sentence out loud using because, but, or so!',
          homeLang: langSelect ? String(langSelect.value || '') : '',
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('se-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }
  }

  function buildSentenceFormLines(entries) {
    var list = (Array.isArray(entries) ? entries : []).filter(function (e) { return e && e.stem; });
    function sanitizePipe(s) {
      return String(s || '').replace(/\|/g, ' - ').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 320);
    }
    return list.map(function (e) {
      var modeLbl = MODE_LABELS[e.mode] || 'Sentence Building';
      var cueTxt = Array.isArray(e.cues) && e.cues.length ? (' using (' + e.cues.map(sanitizePipe).join(' / ') + ')') : '';
      return '[' + sanitizePipe(modeLbl) + '] Write a complete sentence' + cueTxt + ': ' + sanitizePipe(e.stem);
    }).join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, "Sentence Building Exit Ticket"); }

  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, "Sentence Building Exit Ticket"); }

  function buildLessonBlockHandoffHref(learners, words) { return CORE.buildLessonBlockHandoffHref("literacy_k3_20", learners, words); }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    PRESETS: PRESETS,
    MODE_LABELS: MODE_LABELS,
    parseLearnerCodes: parseLearnerCodes,
    parseSentenceLines: parseSentenceLines,
    formatSentenceLines: formatSentenceLines,
    normalizeFirmUpStore: normalizeFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    createSentenceSession: createSentenceSession,
    buildSentenceResultCsv: buildSentenceResultCsv,
    buildSentenceWorksheetHtml: buildSentenceWorksheetHtml,
    buildSentenceFormLines: buildSentenceFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketSentenceTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
