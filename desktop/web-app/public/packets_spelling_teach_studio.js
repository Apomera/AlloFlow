// AlloFlow Packets: On-Screen Spelling & Sound-Box Dictation Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Say & Tap Elkonin Boxes (I do -> We do) -> Write & Spell hidden (You do, 5s guide) -> Reveal & Check
// with Small-Group chips (1-6 code names), automatic delayed return after 2 words,
// 2-distinct-day 1-minute firm-up queue (alloflow-spelling-firmup/1), standard alloflow-packet-result/1 CSV
// (activity: spelling_bee), and printable zero-script Elkonin student/teacher sheet.
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);

  var FIRMUP_KIND = 'alloflow-spelling-firmup/1';
  var STORE_KEY = 'alloflow-spelling-teach-firmup/1';
  var DEFAULT_MOVE_ON_DAYS = 2;
  var WRITE_MS = 5000;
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

  function buildSpellingCvdLegendSvg(doc) {
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 490 34',
      width: '100%',
      height: '34',
      preserveAspectRatio: 'xMinYMid meet',
      role: 'img',
      'aria-label': 'Okabe-Ito colorblind-safe spelling sound-box key: single sound solid blue, digraph or vowel team dashed vermillion, tapped box double green, silent-e pattern dotted orange',
      'class': 'st-cvd-svg',
      'data-cvd-palette': 'okabe-ito'
    });
    var cues = [
      { x: 4, fill: '#E6F4FA', stroke: OKABE_ITO.blue, dash: '', sym: '1', label: '1-letter' },
      { x: 106, fill: '#FFF0E6', stroke: OKABE_ITO.vermillion, dash: '4 2', sym: '2+', label: 'Digraph / team' },
      { x: 256, fill: '#E6F7F2', stroke: OKABE_ITO.green, dash: '6 1.5', sym: '✓', label: 'Tapped' },
      { x: 362, fill: '#FFF8E1', stroke: OKABE_ITO.orange, dash: '2 2', sym: '_e', label: 'Silent-E' }
    ];
    cues.forEach(function (c) {
      var attrs = { x: c.x, y: 5, width: 24, height: 22, rx: 4, fill: c.fill, stroke: c.stroke, 'stroke-width': 2.2 };
      if (c.dash) attrs['stroke-dasharray'] = c.dash;
      svg.appendChild(svgEl(doc, 'rect', attrs));
      svg.appendChild(svgEl(doc, 'text', { x: c.x + 12, y: 20, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#111111' }, c.sym));
      svg.appendChild(svgEl(doc, 'text', { x: c.x + 30, y: 20, 'font-size': 12, 'font-weight': 700, fill: '#111111' }, c.label));
    });
    return svg;
  }

  var PRESETS = [
    {
      id: 'cvc_digraphs',
      title: 'Short Vowels & Digraphs (Grades K–2)',
      entries: [
        { word: 'ship', boxes: ['sh', 'i', 'p'], sentence: 'The big ship sailed across the bay.' },
        { word: 'chat', boxes: ['ch', 'a', 't'], sentence: 'We had a quick chat before lunch.' },
        { word: 'thin', boxes: ['th', 'i', 'n'], sentence: 'He cut a thin slice of apple.' },
        { word: 'when', boxes: ['wh', 'e', 'n'], sentence: 'Tell me when the bell rings.' },
        { word: 'frog', boxes: ['f', 'r', 'o', 'g'], sentence: 'A green frog sat on the log.' },
        { word: 'shop', boxes: ['sh', 'o', 'p'], sentence: 'They stopped at the bike shop.' }
      ]
    },
    {
      id: 'vce_long',
      title: 'Silent-E / VCe Long Vowels (Grades 1–3)',
      entries: [
        { word: 'shine', boxes: ['sh', 'i_e', 'n'], sentence: 'The bright stars shine at night.' },
        { word: 'globe', boxes: ['g', 'l', 'o_e', 'b'], sentence: 'Find the ocean on the classroom globe.' },
        { word: 'slide', boxes: ['s', 'l', 'i_e', 'd'], sentence: 'The kids waited in line for the slide.' },
        { word: 'flute', boxes: ['f', 'l', 'u_e', 't'], sentence: 'Maya practiced a song on her flute.' },
        { word: 'brave', boxes: ['b', 'r', 'a_e', 'v'], sentence: 'The brave puppy stepped into the yard.' },
        { word: 'crane', boxes: ['c', 'r', 'a_e', 'n'], sentence: 'A tall crane lifted steel beams.' }
      ]
    },
    {
      id: 'vowel_teams_r',
      title: 'Vowel Teams & R-Controlled (Grades 2–4)',
      entries: [
        { word: 'train', boxes: ['t', 'r', 'ai', 'n'], sentence: 'The morning train arrived right on time.' },
        { word: 'float', boxes: ['f', 'l', 'oa', 't'], sentence: 'Dry leaves float down the quiet stream.' },
        { word: 'shark', boxes: ['sh', 'ar', 'k'], sentence: 'A hammerhead shark swam past the reef.' },
        { word: 'storm', boxes: ['s', 't', 'or', 'm'], sentence: 'Dark clouds warned us of a summer storm.' },
        { word: 'cloud', boxes: ['c', 'l', 'ou', 'd'], sentence: 'One puffy cloud drifted across the sky.' },
        { word: 'green', boxes: ['g', 'r', 'ee', 'n'], sentence: 'Fresh green sprouts pushed through the soil.' }
      ]
    },
    {
      id: 'morphology_rules',
      title: 'Prefixes & Suffix Spelling Rules (Grades 3–6)',
      entries: [
        { word: 'unlocked', boxes: ['un', 'lock', 'ed'], sentence: 'She unlocked the supply closet before class.' },
        { word: 'hopping', boxes: ['hop', 'p', 'ing'], sentence: 'The rabbit kept hopping toward the garden.' },
        { word: 'careful', boxes: ['care', 'ful'], sentence: 'Be careful when measuring hot water.' },
        { word: 'replaying', boxes: ['re', 'play', 'ing'], sentence: 'The coach kept replaying the final pass.' },
        { word: 'happiest', boxes: ['happ', 'i', 'est'], sentence: 'That was the happiest moment of the trip.' },
        { word: 'helpless', boxes: ['help', 'less'], sentence: 'The tiny chick looked helpless in the nest.' }
      ]
    }
  ];

  var GRAPHEME_RE = /(?:igh|tch|dge|eigh|ough|qu|sh|ch|th|wh|ph|ck|ng|ai|ay|ee|ea|oa|oe|oo|ou|ow|oi|oy|au|aw|ar|er|ir|or|ur|kn|wr|mb|[a-z])/gi;

  function todayIso(now) { return CORE.todayIso(now); }

  function localIso(now) { return CORE.localIso(now); }

  function escHtml(v) { return CORE.escHtml(v); }

  function cleanStr(v, max) { return CORE.cleanStr(v, max || 200); }

  function safeParseJson(raw) { return CORE.safeParseJson(raw); }

  function wordKey(word) {
    return String(word == null ? '' : word).trim().toLowerCase();
  }

  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }

  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  function autoSplitSoundBoxes(word) {
    var clean = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!clean) return [];
    // Split common digraphs & vowel teams cleanly; preserve VCe e as separate or final grapheme
    var chunks = clean.match(GRAPHEME_RE) || clean.split('');
    if (chunks.length >= 3 && chunks[chunks.length - 1] === 'e' && /^[aeiou]$/.test(chunks[chunks.length - 3]) && /^[bcdfghjklmnpqrstvwxyz]+$/.test(chunks[chunks.length - 2])) {
      chunks[chunks.length - 3] = chunks[chunks.length - 3] + '_e';
      chunks.pop();
    }
    return chunks.slice(0, 12);
  }

  function parseSpellingLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_WORDS; i++) {
      var parts = lines[i].split('|').map(function (s) { return cleanStr(s, 220); });
      var word = cleanStr(parts[0], 48).replace(/[^A-Za-z'-]/g, '');
      if (!word) continue;
      var k = wordKey(word);
      if (seen[k]) continue;
      seen[k] = true;
      var boxes = [];
      if (parts[1]) {
        boxes = parts[1].split(/[-/\s]+/).map(function (b) { return cleanStr(b, 16); }).filter(Boolean).slice(0, 12);
      }
      if (!boxes.length) boxes = autoSplitSoundBoxes(word);
      out.push({
        word: word,
        boxes: boxes,
        sentence: parts[2] || ''
      });
    }
    return out;
  }

  function formatSpellingLines(entries) {
    return (Array.isArray(entries) ? entries : []).map(function (e) {
      var boxStr = Array.isArray(e.boxes) ? e.boxes.join('-') : '';
      var bits = [e.word, boxStr];
      if (e.sentence) bits.push(e.sentence);
      return bits.join(' | ');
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
        if (!it || typeof it !== 'object' || !it.word) return;
        var cleanWord = cleanStr(it.word, 48).replace(/[^A-Za-z'-]/g, '');
        if (!cleanWord) return;
        var key = wordKey(cleanWord);
        var boxes = Array.isArray(it.boxes) && it.boxes.length
          ? it.boxes.map(function (b) { return cleanStr(b, 16); }).filter(Boolean).slice(0, 12)
          : autoSplitSoundBoxes(cleanWord);
        var days = Array.isArray(it.firstTryDays)
          ? it.firstTryDays.filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d)); })
          : [];
        items[key] = {
          word: cleanWord,
          boxes: boxes,
          sentence: cleanStr(it.sentence || '', 220),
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
      .map(function (it) { return { word: it.word, boxes: it.boxes.slice(), sentence: it.sentence }; });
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
      if (!out || !out.entry || !out.entry.word) return;
      var key = wordKey(out.entry.word);
      if (!key) return;
      if (out.firstTryGotIt === false) {
        st.items[key] = {
          word: out.entry.word,
          boxes: (out.entry.boxes || autoSplitSoundBoxes(out.entry.word)).slice(),
          sentence: out.entry.sentence || '',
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

  function createSpellingSession(entries, opts) {
    var o = opts || {};
    var learners = Array.isArray(o.learners) && o.learners.length ? o.learners.slice(0, 6) : parseLearnerCodes(o.learner);
    var queue = [];
    var seen = Object.create(null);
    (Array.isArray(o.firmUpEntries) ? o.firmUpEntries : []).forEach(function (e) {
      var k = wordKey(e && e.word);
      if (!k || seen[k]) return;
      seen[k] = true;
      queue.push({ key: k, entry: e, isFirmUp: true, isRecheck: false, recheckNum: 0 });
    });
    (Array.isArray(entries) ? entries : []).forEach(function (e) {
      var k = wordKey(e && e.word);
      if (!k || seen[k]) return;
      seen[k] = true;
      queue.push({ key: k, entry: e, isFirmUp: false, isRecheck: false, recheckNum: 0 });
    });

    var idx = 0;
    var phase = 'tap'; // tap -> write -> check -> fix
    var tappedCount = 0;
    var revealed = false;
    var recheckCount = Object.create(null);
    var perWord = Object.create(null);
    var perLearner = Object.create(null);
    learners.forEach(function (c) { perLearner[c] = Object.create(null); });
    var startedAt = Date.now();
    var itemStartedAt = startedAt;

    function current() { return idx < queue.length ? queue[idx] : null; }

    function tapBox(boxIdx) {
      var item = current();
      if (!item || phase !== 'tap') return tappedCount;
      var total = item.entry.boxes.length;
      if (typeof boxIdx === 'number' && boxIdx >= 0 && boxIdx < total) {
        tappedCount = Math.max(tappedCount, boxIdx + 1);
      } else {
        tappedCount = Math.min(total, tappedCount + 1);
      }
      return tappedCount;
    }

    function advancePhase() {
      if (!current()) return 'done';
      if (phase === 'tap') {
        phase = 'write';
        revealed = false;
        itemStartedAt = Date.now();
      } else if (phase === 'write') {
        phase = 'check';
        revealed = true;
      } else if (phase === 'fix') {
        idx++;
        tappedCount = 0;
        revealed = false;
        phase = current() && current().isRecheck ? 'write' : 'tap';
        itemStartedAt = Date.now();
      }
      return phase;
    }

    function reveal() {
      if (phase === 'write') {
        phase = 'check';
        revealed = true;
      }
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
        idx: idx, phase: phase, tappedCount: tappedCount, revealed: revealed,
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
      idx = snap.idx; phase = snap.phase; tappedCount = snap.tappedCount; revealed = snap.revealed;
      queue = snap.queue; recheckCount = snap.recheckCount; perWord = snap.perWord; perLearner = snap.perLearner;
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
            word: item.entry.word,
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

      var rec = perWord[item.key];
      if (!rec) {
        rec = {
          key: item.key,
          word: item.entry.word,
          entry: item.entry,
          isFirmUp: item.isFirmUp,
          firstTryGotIt: allRight,
          finalGotIt: allRight,
          tries: 0,
          rechecked: false
        };
        perWord[item.key] = rec;
      }
      rec.tries += 1;
      if (item.isRecheck) rec.rechecked = true;
      rec.finalGotIt = allRight;

      if (allRight) {
        idx++;
        tappedCount = 0;
        revealed = false;
        phase = current() && current().isRecheck ? 'write' : 'tap';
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
      var outcomes = Object.keys(perWord).map(function (k) { return perWord[k]; });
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
        taughtWords: outcomes.map(function (o) { return o.word; }),
        taughtEntries: outcomes.map(function (o) { return o.entry; })
      };
    }

    return {
      learners: function () { return learners.slice(); },
      queue: function () { return queue.slice(); },
      index: function () { return idx; },
      phase: function () { return phase; },
      tappedCount: function () { return tappedCount; },
      revealed: function () { return revealed; },
      current: current,
      isDone: function () { return idx >= queue.length; },
      tapBox: tapBox,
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

  function buildSpellingResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learner);
    var title = cleanStr(o.title || 'Sound-Box Dictation', 80);
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var durationS = Math.max(1, Math.round(((sum.finishedAt || now.getTime()) - (sum.startedAt || now.getTime())) / 1000));
    var baseSessId = 'spelling-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'spelling-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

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
        var boxesStr = it.entry && Array.isArray(it.entry.boxes) ? it.entry.boxes.join('-') : it.word;
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'spelling-teach', 'practice', code,
          started, finished, durationS,
          idx + 1, 'spelling_bee-' + String(idx + 1).padStart(2, '0'), 'spelling_bee', 'Sound-Box Dictation', '1',
          it.word, boxesStr,
          it.finalGotIt ? 'got_it' : 'not_yet',
          it.finalGotIt ? '1' : '0',
          it.firstTryGotIt ? '1' : '0',
          Math.max(1, Number(it.tries) || 1),
          Math.max(0, Math.round(Number(it.timeMs) || 0)),
          it.isFirmUp ? 'elkonin_boxes;firm_up' : 'elkonin_boxes',
          ''
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildElkoninSheetHtml(entries, opts) {
    var o = opts || {};
    var list = Array.isArray(entries) ? entries : [];
    var title = cleanStr(o.title || 'Sound-Box Dictation Sheet', 120);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var useCvd = !!o.cvdPalette;
    var studentRows = list.map(function (e, idx) {
      var boxes = (Array.isArray(e.boxes) && e.boxes.length ? e.boxes : autoSplitSoundBoxes(e.word))
        .map(function (b) { return '<span class="box' + (b.length > 1 ? ' box-multi' : '') + '"></span>'; }).join('');
      return '<tr><td class="num">' + (idx + 1) + '</td><td class="boxes">' + boxes + '</td><td class="write"></td></tr>';
    }).join('\n');
    var teacherRows = list.map(function (e, idx) {
      var boxStr = (Array.isArray(e.boxes) ? e.boxes : []).join(' · ');
      return '<tr><td class="num">' + (idx + 1) + '</td><td><strong>' + escHtml(e.word) + '</strong></td><td>' + escHtml(boxStr) + '</td><td>' + escHtml(e.sentence || '') + '</td></tr>';
    }).join('\n');
    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] .box{border:2px solid #0072B2;background:#F5FAFD}' +
        ':root[data-cvd-palette="okabe-ito"] .box-multi{border:2.5px dashed #D55E00;background:#FFF8F2}' +
        ':root[data-cvd-palette="okabe-ito"] .cut{border-top:2px dashed #009E73}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.3rem;margin:0 0 4px}h2{font-size:1.02rem;margin:16px 0 6px}.meta{font-size:.88rem;color:#333;margin:0 0 12px}' +
      'table{width:100%;border-collapse:collapse;margin-bottom:14px}th,td{border:1px solid #333;padding:8px;vertical-align:middle;text-align:left}' +
      'th{background:#eef3f1}.num{width:2.2rem;text-align:center;font-weight:700}' +
      '.boxes{white-space:nowrap}.box{display:inline-block;width:30px;height:30px;border:2px solid #111;border-radius:4px;margin-right:4px;vertical-align:middle}' +
      '.write{min-width:170px}.cut{border-top:2px dashed #666;margin:18px 0 10px;padding-top:10px}' +
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors: active){body,table,th,td,article,section,div,span{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media (forced-colors:active){:focus-visible{outline:3px solid Highlight;outline-offset:2px}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}th,td,article,section,div,.box{border-color:#000;background:#fff;color:#000}.cut{page-break-before:always;border-top:none}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + ' — Student Sound-Box Sheet</h1>\n' +
      '<p class="meta"><strong>Code name:</strong> ______________________ &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Tap one sound per box, then write the whole word.</p>\n' +
      '<table aria-label="Student sound-box spelling worksheet"><thead><tr><th scope="col" class="num">#</th><th scope="col">Tap &amp; Map the Sounds</th><th scope="col">Write the Whole Word</th></tr></thead><tbody>\n' +
      studentRows + '\n</tbody></table>\n' +
      '<div class="cut"><h2>Teacher Dictation Key (Code names: ' + escHtml(learners) + ')</h2>\n' +
      '<table aria-label="Teacher dictation and sound-box key"><thead><tr><th scope="col" class="num">#</th><th scope="col">Word</th><th scope="col">Sound Boxes</th><th scope="col">Dictation Sentence</th></tr></thead><tbody>\n' +
      teacherRows + '\n</tbody></table></div>\n' +
      '<p class="meta">AlloFlow Packets · Offline printable Elkonin dictation sheet · Zero scripts · Code names only.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function parseHashWords(hashStr) {
    var m = /(?:^|[#&])words=([^&]+)/.exec(String(hashStr || ''));
    if (!m) return [];
    var decoded = '';
    try { decoded = decodeURIComponent(m[1]); } catch (_) { return []; }
    var out = [];
    var seen = Object.create(null);
    decoded.split(/[,;\r\n]+/).forEach(function (raw) {
      var w = cleanStr(raw, 48).replace(/[^A-Za-z'-]/g, '');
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
    try { return cleanStr(decodeURIComponent(m[1].replace(/\+/g, ' ')), 40).toLowerCase(); } catch (_) { return ''; }
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }

  function copyTextOffline(doc, win, text, onOk, onFail) { return CORE.copyTextOffline(doc, win, text, onOk, onFail); }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('st-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var firmUpStore = normalizeFirmUpStore(null);
    var firmUpCtrl = null;
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('st-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'st-sr-status';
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
      var btn = $('st-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('st-cvd-toggle')) return $('st-cvd-toggle');
      var host = ($('st-board-toggle') && $('st-board-toggle').parentNode) || $('st-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'st-cvd-toggle';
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
        if ($('st-remember-firmup')) $('st-remember-firmup').checked = true;
      }
    } catch (_) {}

    var presetSel = $('st-preset');
    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.title + ' (' + p.entries.length + ' words)';
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom word list (paste or type below)';
    presetSel.appendChild(customOpt);

    var langSelect = $('st-home-lang');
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

    function updateWordsHint() {
      var list = parseSpellingLines($('st-words').value);
      $('st-words-hint').textContent = list.length
        ? (list.length + (list.length === 1 ? ' word ready.' : ' words ready with Elkonin sound boxes.'))
        : 'Enter at least one word to dictate.';
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('st-firmup-banner');
      if (!box) return;
      box.hidden = !active.length;
      if (!active.length) return;
      $('st-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' word' : ' words') + ')';
      $('st-firmup-list').textContent = active.map(function (e) { return e.word; }).join(', ');
      if ($('st-move-days')) $('st-move-days').value = String(firmUpStore.moveOnDays || DEFAULT_MOVE_ON_DAYS);
    }

    function persistFirmUpIfOptedIn() {
      if (firmUpCtrl) { firmUpCtrl.setStore(firmUpStore, true); return; }
      try {
        if (!win.localStorage) return;
        if ($('st-remember-firmup') && $('st-remember-firmup').checked) {
          win.localStorage.setItem(STORE_KEY, JSON.stringify(firmUpStore));
        } else {
          win.localStorage.removeItem(STORE_KEY);
        }
      } catch (_) {}
    }

    presetSel.addEventListener('change', function () {
      var found = PRESETS.find(function (p) { return p.id === presetSel.value; });
      if (!found) return;
      $('st-words').value = formatSpellingLines(found.entries);
      updateWordsHint();
      announce('Loaded preset: ' + found.title + '.');
    });
    $('st-words').addEventListener('input', updateWordsHint);

    // Optional deterministic dictation builder (graceful no-op if AlloPacketDiBuilder absent)
    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && typeof diBuilder.buildSpellingSet === 'function' && $('st-custom-builder') && $('st-gen-build') && $('st-gen-next')) {
      var stGenSeed = 20261218;
      var runSpellingGen = function (nextVar) {
        if (nextVar) stGenSeed += 1;
        var res = diBuilder.buildSpellingSet({
          pattern: $('st-gen-pattern') ? $('st-gen-pattern').value : 'cvc-digraphs',
          targetGraphemes: $('st-gen-targets') ? $('st-gen-targets').value : '',
          count: $('st-gen-count') ? Math.max(4, Math.min(12, Math.round(Number($('st-gen-count').value) || 6))) : 6,
          seed: stGenSeed
        });
        if (!res || !res.lines) {
          if ($('st-gen-status')) $('st-gen-status').textContent = 'Could not build a dictation set with those filters. Try clearing target letters.';
          return;
        }
        presetSel.value = '__custom__';
        $('st-words').value = res.lines;
        if (typeof win.Event === 'function') {
          $('st-words').dispatchEvent(new win.Event('input', { bubbles: true }));
        } else {
          updateWordsHint();
        }
        if ($('st-gen-status')) $('st-gen-status').textContent = 'Built: ' + (res.summary || 'Custom spelling set loaded.');
        announce('Built custom spelling set: ' + (res.summary || 'loaded') + '.');
      };
      $('st-gen-build').addEventListener('click', function () { stGenSeed = 20261218; runSpellingGen(false); });
      $('st-gen-next').addEventListener('click', function () { runSpellingGen(true); });
    }

    // Pre-fill from #learners=, #words= & #from= handoffs, clearing hash immediately
    var rawHash = win.location && win.location.hash;
    var handedLearners = parseHashLearners(rawHash);
    var handedFrom = parseHashFrom(rawHash);
    if (handedLearners.length && $('st-learner')) {
      $('st-learner').value = handedLearners.join(', ');
    }
    var handedWords = parseHashWords(rawHash);
    if (handedWords.length) {
      presetSel.value = '__custom__';
      $('st-words').value = handedWords.map(function (w) {
        return w + ' | ' + autoSplitSoundBoxes(w).join('-');
      }).join('\n');
      $('st-setup-status').textContent = 'Loaded ' + handedWords.length + ' flagged words from your reading session. Review sound boxes and press Start live dictation.';
    } else {
      presetSel.value = PRESETS[0].id;
      $('st-words').value = formatSpellingLines(PRESETS[0].entries);
    }
    if (handedLearners.length || handedWords.length || handedFrom) {
      try { if (win.history && win.history.replaceState) win.history.replaceState(null, '', String(win.location.href || '').split('#')[0]); } catch (_) {}
    }
    if (handedFrom && CORE && typeof CORE.mountReturnContextBanner === 'function') {
      CORE.mountReturnContextBanner(doc, win, {
        from: handedFrom,
        learners: handedLearners,
        setupHost: $('st-setup'),
        doneHost: $('st-done')
      });
    }
    if (CORE && typeof CORE.wireFirmUpControls === 'function') {
      firmUpCtrl = CORE.wireFirmUpControls({
        doc: doc,
        win: win,
        storageKey: STORE_KEY,
        kind: FIRMUP_KIND,
        bucket: 'items',
        rememberCheckbox: $('st-remember-firmup'),
        moveDaysSelect: $('st-move-days'),
        bannerEl: $('st-firmup-banner'),
        learnerInput: $('st-learner'),
        statusEl: $('st-setup-status'),
        normalizeStore: normalizeFirmUpStore,
        mergeStores: mergeFirmUpStores,
        activeEntries: activeFirmUpEntries,
        onStoreChange: function (st) { firmUpStore = st; renderFirmUpBanner(); }
      });
    } else {
      if ($('st-remember-firmup')) $('st-remember-firmup').addEventListener('change', persistFirmUpIfOptedIn);
      if ($('st-move-days')) {
        $('st-move-days').addEventListener('change', function () {
          firmUpStore.moveOnDays = Math.max(1, Math.min(3, Number($('st-move-days').value) || DEFAULT_MOVE_ON_DAYS));
          persistFirmUpIfOptedIn();
        });
      }
    }
    updateWordsHint();
    renderFirmUpBanner();

    if ($('st-load-firmup') && $('st-firmup-file')) {
      $('st-load-firmup').addEventListener('click', function () { $('st-firmup-file').click(); });
      $('st-firmup-file').addEventListener('change', function () {
        var f = $('st-firmup-file').files && $('st-firmup-file').files[0];
        $('st-firmup-file').value = '';
        if (!f) return;
        var _sh = root && root.AlloPacketStudioHelpers;
        var _okSize = (_sh && typeof _sh.isFileWithinLimit === 'function')
          ? _sh.isFileWithinLimit(f, 2 * 1024 * 1024)
          : !!(typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
        if (!_okSize) { $('st-setup-status').textContent = 'That firm-up file is too large (max 2 MB).'; return; }
        f.text().then(function (txt) {
          var parsed = safeParseJson(txt);
          if (!parsed || parsed.kind !== FIRMUP_KIND) {
            $('st-setup-status').textContent = 'That file is not a saved Spelling Dictation firm-up file.';
            return;
          }
          if (firmUpCtrl) {
            firmUpCtrl.mergeImported(parsed);
          } else {
            firmUpStore = mergeFirmUpStores(firmUpStore, parsed);
            persistFirmUpIfOptedIn();
            renderFirmUpBanner();
          }
          $('st-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up word(s)).';
        }, function () { $('st-setup-status').textContent = 'Could not read that file.'; });
      });
    }

    var session = null;
    var activeTitle = 'Sound-Box Dictation';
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
      var bar = $('st-wait-bar'), lbl = $('st-wait-label');
      if (!bar || !lbl) return;
      var waitMs = (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.getStudioWaitMs === 'function')
        ? win.AlloPacketFamilyNote.getStudioWaitMs(doc, WRITE_MS) : WRITE_MS;
      if (waitMs <= 0) { if ($('st-wait-wrap')) $('st-wait-wrap').hidden = true; return; }
      var t0 = Date.now();
      bar.max = waitMs;
      bar.value = 0;
      lbl.textContent = 'Write the word (' + Math.round(waitMs / 1000) + '-second guide)…';
      waitTimer = win.setInterval(function () {
        var dt = Math.min(waitMs, Date.now() - t0);
        bar.value = dt;
        if (dt >= waitMs) {
          stopWaitTimer();
          lbl.textContent = 'Boards up — press Reveal spelling (R) to check.';
        }
      }, 100);
    }

    function renderBilingualBar(ph) {
      var bar = $('st-bilingual-bar');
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
      var host = $('st-group-marks');
      if (!host) return;
      host.replaceChildren();
      host.hidden = !showGroup;
      if (!showGroup || !session) return;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'st-student-chip';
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

    function renderBoxes(item, ph, rev) {
      var host = $('st-boxes');
      host.replaceChildren();
      if (cvdPalette) host.setAttribute('data-cvd-palette', 'okabe-ito');
      else host.removeAttribute('data-cvd-palette');
      var tapped = session.tappedCount();
      item.entry.boxes.forEach(function (chunk, biIdx) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        var cls = 'st-box';
        var boxType = 'empty';
        if (rev) {
          cls += ' st-box-revealed';
          boxType = chunk.indexOf('_e') >= 0 ? 'vce' : (chunk.length > 1 ? 'multi' : 'single');
        } else if (biIdx < tapped) {
          cls += ' st-box-tapped';
          boxType = 'tapped';
        }
        if (rev && chunk.length > 1) cls += ' st-box-multi';
        btn.className = cls;
        btn.setAttribute('data-box-idx', String(biIdx));
        btn.setAttribute('data-cvd-box-type', boxType);
        btn.setAttribute('aria-label', rev ? ('Sound box ' + (biIdx + 1) + ': ' + chunk) : ('Sound box ' + (biIdx + 1)));
        btn.textContent = rev ? chunk : (biIdx < tapped ? String(biIdx + 1) : '');
        btn.addEventListener('click', function () {
          if (ph === 'tap') {
            session.tapBox(biIdx);
            renderLive();
            announce('Tapped sound box ' + (biIdx + 1) + ' of ' + item.entry.boxes.length + '.');
          }
        });
        host.appendChild(btn);
      });
      var cvdCue = $('st-cvd-cue');
      if (!cvdCue && host && host.parentNode) {
        cvdCue = doc.createElement('div');
        cvdCue.id = 'st-cvd-cue';
        cvdCue.className = 'st-cvd-cue';
        host.parentNode.insertBefore(cvdCue, host.nextSibling);
      }
      if (cvdCue) {
        cvdCue.replaceChildren();
        cvdCue.hidden = !cvdPalette;
        if (cvdPalette) cvdCue.appendChild(buildSpellingCvdLegendSvg(doc));
      }
    }

    function renderLive() {
      if (!session) return;
      if (session.isDone()) { finishSession(); return; }
      var item = session.current();
      var q = session.queue();
      var ph = session.phase();
      var rev = session.revealed();
      var isMulti = session.learners().length > 1;
      $('st-progress').textContent = (session.index() + 1) + ' of ' + q.length;
      var tag = $('st-tag');
      if (item.isRecheck) { tag.textContent = 'Delayed return #' + item.recheckNum; tag.hidden = false; }
      else if (item.isFirmUp) { tag.textContent = '1-minute firm-up'; tag.hidden = false; }
      else { tag.textContent = ''; tag.hidden = true; }

      renderBilingualBar(ph);
      renderBoxes(item, ph, rev);

      var revWord = $('st-word-reveal');
      revWord.textContent = item.entry.word;
      revWord.hidden = !rev;

      $('st-teacher-cue').textContent = rev
        ? ('Word: "' + item.entry.word + '" (' + item.entry.boxes.length + ' sound ' + (item.entry.boxes.length === 1 ? 'box' : 'boxes') + ')')
        : ('Dictate aloud (spelling hidden on screen): ' + item.entry.boxes.length + ' sound ' + (item.entry.boxes.length === 1 ? 'box' : 'boxes') + ' — tap each box as students say each sound.');
      $('st-sentence-cue').textContent = item.entry.sentence ? ('Context sentence: ' + item.entry.sentence) : '';
      $('st-sentence-cue').hidden = !item.entry.sentence;

      $('st-correction').hidden = ph !== 'fix';
      $('st-wait-wrap').hidden = ph !== 'write';
      if ($('st-undo')) $('st-undo').hidden = !session.canUndo();

      if (ph === 'tap') {
        stopWaitTimer(); renderGroupChips(false);
        $('st-step-label').textContent = 'Step 1 · Say & tap the sounds (I do → We do)';
        $('st-prompt').textContent = 'Say the word clearly, use the sentence, and tap each sound box together while students count the sounds.';
        $('st-tap-next-box').hidden = false;
        $('st-next-phase').hidden = false; $('st-next-phase').textContent = 'Write on boards (Space)';
        $('st-reveal').hidden = true; $('st-got-it').hidden = true; $('st-not-yet').hidden = true;
        $('st-save-group-turn').hidden = true;
      } else if (ph === 'write') {
        renderGroupChips(false);
        $('st-step-label').textContent = item.isRecheck ? 'Delayed return · Write & spell (You do)' : 'Step 2 · Write & spell (You do)';
        $('st-prompt').textContent = 'Students write one sound per box on whiteboards or paper while the spelling stays hidden.';
        $('st-tap-next-box').hidden = true;
        $('st-next-phase').hidden = true;
        $('st-reveal').hidden = false;
        $('st-got-it').hidden = true; $('st-not-yet').hidden = true;
        $('st-save-group-turn').hidden = true;
        startWaitTimer();
      } else if (ph === 'check') {
        stopWaitTimer();
        $('st-step-label').textContent = 'Step 3 · Reveal & check spelling';
        $('st-prompt').textContent = 'Compare each student’s spelling sound-box by sound-box. Mark Got it or Not yet.';
        $('st-tap-next-box').hidden = true;
        $('st-next-phase').hidden = true;
        $('st-reveal').hidden = true;
        if (isMulti) {
          renderGroupChips(true);
          $('st-got-it').hidden = false; $('st-got-it').textContent = 'All Got it (G)';
          $('st-not-yet').hidden = true;
          $('st-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('st-got-it').hidden = false; $('st-got-it').textContent = 'Got it (G)';
          $('st-not-yet').hidden = false;
          $('st-save-group-turn').hidden = true;
        }
      } else if (ph === 'fix') {
        stopWaitTimer(); renderGroupChips(false);
        $('st-step-label').textContent = 'Correction · Fix a spelling miss right away';
        $('st-prompt').textContent = 'Map the tricky grapheme together and rewrite once cleanly.';
        $('st-fix-boxes').textContent = item.entry.boxes.join(' · ');
        $('st-fix-word').textContent = item.entry.word;
        $('st-tap-next-box').hidden = true;
        $('st-next-phase').hidden = true; $('st-reveal').hidden = true;
        $('st-got-it').hidden = true; $('st-not-yet').hidden = true;
        $('st-save-group-turn').hidden = true;
      }
    }

    function finishSession() {
      stopWaitTimer();
      doc.body.classList.remove('st-board-mode');
      if ($('st-board-toggle')) $('st-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('st-live').hidden = true;
      $('st-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('st-done'), { block: 'start' });
      var total = lastSummary.outcomes.length;
      $('st-done-lead').textContent = 'Dictated ' + total + (total === 1 ? ' word' : ' words') + ' (' + activeTitle + '). Save the standard CSV for Add up results or print the Elkonin sheet.';
      announce('Spelling dictation complete. Dictated ' + total + (total === 1 ? ' word.' : ' words.'));
      var stats = $('st-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Fixed on delayed return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'st-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if (lastSummary.needFirmUp.length) {
        $('st-still-box').hidden = false;
        $('st-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return o.word + ' (' + o.entry.boxes.join('-') + ')'; }).join(' · ');
      } else {
        $('st-still-box').hidden = true;
      }
      if ($('st-done-lesson-block')) {
        var stMissedW = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
          ? lastSummary.needFirmUp.map(function (o) { return o.word; })
          : ((lastSummary && Array.isArray(lastSummary.taughtEntries)) ? lastSummary.taughtEntries.map(function (e) { return e.word; }) : []);
        $('st-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners, stMissedW));
      }
      if ($('st-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('st-group-breakdown'), lastSummary, {
          studioPage: 'packets-spelling-teach.html',
          forwardWords: true,
          labelOf: function (e) { return e ? (e.word || '') : ''; },
          offlineQuizHrefOf: function (entries, code) { return buildOfflineQuizHandoffHref(code + ' — Spelling Exit Ticket', buildSpellingFormLines(entries)); }
        });
      }
      $('st-done-status').textContent = '';
    }

    $('st-start').addEventListener('click', function () {
      var entries = parseSpellingLines($('st-words').value);
      var useFirmUp = $('st-include-firmup') && $('st-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!entries.length && !useFirmUp.length) {
        $('st-setup-status').textContent = 'Enter at least one spelling word or choose a starter set first.';
        return;
      }
      var selPreset = PRESETS.find(function (p) { return p.id === presetSel.value; });
      activeTitle = selPreset ? selPreset.title : 'Sound-Box Dictation';
      session = createSpellingSession(entries, { firmUpEntries: useFirmUp, learners: parseLearnerCodes($('st-learner').value) });
      resetGroupMarks();
      $('st-setup-status').textContent = '';
      $('st-setup').hidden = true;
      $('st-done').hidden = true;
      $('st-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('st-live'), { block: 'start' });
      announce('Started live spelling dictation: ' + activeTitle + '.');
    });

    function downloadSheet(list, statusEl) {
      var entries = list && list.length ? list : parseSpellingLines($('st-words').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one word first.'; return; }
      var html = buildElkoninSheetHtml(entries, { title: activeTitle, learners: $('st-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-elkonin-dictation-sheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready Elkonin sound-box sheet).';
      announce('Downloaded printable Elkonin dictation sheet ' + name + '.');
    }
    if ($('st-print-sheet')) $('st-print-sheet').addEventListener('click', function () { downloadSheet(null, $('st-setup-status')); });
    if ($('st-done-sheet')) $('st-done-sheet').addEventListener('click', function () { downloadSheet(lastSummary && lastSummary.taughtEntries, $('st-done-status')); });

    $('st-tap-next-box').addEventListener('click', function () {
      if (session) {
        var cnt = session.tapBox();
        renderLive();
        announce('Tapped sound box ' + cnt + '.');
      }
    });
    $('st-next-phase').addEventListener('click', function () {
      if (session) {
        var nextPh = session.advancePhase();
        resetGroupMarks();
        renderLive();
        announce('Moved to ' + (nextPh === 'write' ? 'Step 2: Write and spell.' : 'Step 3: Reveal and check.'));
      }
    });
    $('st-reveal').addEventListener('click', function () {
      if (session) {
        session.reveal();
        var cur = session.current();
        resetGroupMarks();
        renderLive();
        announce(cur && cur.entry ? ('Revealed spelling: ' + cur.entry.word + ' (' + cur.entry.boxes.join(' ') + ').') : 'Revealed spelling.');
      }
    });
    $('st-got-it').addEventListener('click', function () {
      if (session) {
        session.mark(true);
        resetGroupMarks();
        renderLive();
        if (session && !session.isDone()) announce('Marked Got it.');
      }
    });
    $('st-not-yet').addEventListener('click', function () {
      if (session) {
        session.mark(false);
        resetGroupMarks();
        renderLive();
        announce('Marked Not yet. Review grapheme mapping.');
      }
    });
    $('st-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      session.markGroup(pendingGroupMarks); resetGroupMarks(); renderLive();
      announce('Recorded small-group marks.');
    });
    $('st-fix-continue').addEventListener('click', function () {
      if (session) {
        session.advancePhase();
        resetGroupMarks();
        renderLive();
        if (session && !session.isDone()) announce('Continuing to next dictation word.');
      }
    });
    if ($('st-undo')) {
      $('st-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); }
      });
    }
    $('st-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('st-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('st-board-mode');
      $('st-live').hidden = true; $('st-setup').hidden = false;
    });
    $('st-teach-again').addEventListener('click', function () {
      $('st-done').hidden = true; $('st-setup').hidden = false;
    });
    if ($('st-reteach-missed')) {
      $('st-reteach-missed').addEventListener('click', function () {
        var missedEntries = lastSummary && Array.isArray(lastSummary.needFirmUp)
          ? lastSummary.needFirmUp.map(function (o) { return o && o.entry; }).filter(Boolean)
          : [];
        if (!missedEntries.length) return;
        session = createSpellingSession(missedEntries, {
          firmUpEntries: [],
          learners: (lastSummary && Array.isArray(lastSummary.learners) && lastSummary.learners.length)
            ? lastSummary.learners.slice()
            : parseLearnerCodes($('st-learner').value)
        });
        resetGroupMarks();
        $('st-done').hidden = true;
        $('st-setup').hidden = true;
        $('st-live').hidden = false;
        renderLive();
      });
    }
    CORE.mountShortcutToggle(doc, $('st-board-toggle') && $('st-board-toggle').parentNode, { toggleId: 'st-board-toggle' });
    $('st-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('st-board-mode');
      $('st-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('st-text-size')) {
      $('st-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('st-text-lg');
        $('st-text-size').setAttribute('aria-pressed', String(on));
        $('st-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    function navigateControlGroup(tgt, key) {
      if (!tgt || typeof tgt.closest !== 'function') return false;
      var group = tgt.closest('.st-board-tools, .st-controls, #st-group-marks, #st-boxes');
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
        if (!$('st-live').hidden && doc.body.classList.contains('st-board-mode')) {
          ev.preventDefault();
          CORE.wireBoardEscapeFocus(doc, { toggleId: 'st-board-toggle' });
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

      if (!CORE.isSingleKeyDisabled(doc) && k === 'c' && $('st-cvd-toggle')) {
        ev.preventDefault();
        $('st-cvd-toggle').click();
        return;
      }

      if ($('st-live').hidden || !session) return;
      var ph = session.phase();
      if (CORE.isSingleKeyDisabled(doc)) return;
      if (k === 'a' && $('st-text-size')) { ev.preventDefault(); $('st-text-size').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('st-board-toggle').click(); return; }
      if (k === 'z' && session.canUndo()) { ev.preventDefault(); if (session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); } return; }
      if (k === 't' && ph === 'tap') { ev.preventDefault(); $('st-tap-next-box').click(); return; }
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (ph === 'tap') { ev.preventDefault(); $('st-next-phase').click(); }
        else if (ph === 'fix') { ev.preventDefault(); $('st-fix-continue').click(); }
      } else if (k === 'r' && ph === 'write') {
        ev.preventDefault(); $('st-reveal').click();
      } else if (k === 'g' && ph === 'check') {
        ev.preventDefault(); $('st-got-it').click();
      } else if (k === 'n' && ph === 'check') {
        ev.preventDefault(); $('st-not-yet').click();
      }
    });

    function currentCsv() { return buildSpellingResultCsv(lastSummary, { title: activeTitle }); }
    $('st-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-spelling-dictation-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('st-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved spelling results CSV ' + name + '.');
    });
    $('st-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-spelling-dictation-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('st-send-sheets').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-spelling-dictation-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('st-save-firmup').addEventListener('click', function () {
      var name = 'Packets-spelling-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('st-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up words).';
    });
    $('st-copy-words').addEventListener('click', function () {
      if (!lastSummary) return;
      var list = lastSummary.taughtWords.length ? lastSummary.taughtWords : parseSpellingLines($('st-words').value).map(function (e) { return e.word; });
      var txt = list.join(', ');
      copyTextOffline(doc, win, txt, function () {
        $('st-done-status').textContent = 'Copied dictated words (' + txt + ').';
      }, function () {
        $('st-done-status').textContent = 'Words: ' + txt;
      });
    });
    if ($('st-open-phonics-maker')) {
      $('st-open-phonics-maker').addEventListener('click', function () {
        if (!lastSummary) return;
        var words = lastSummary.taughtWords.length ? lastSummary.taughtWords : parseSpellingLines($('st-words').value).map(function (e) { return e.word; });
        var hl = langSelect ? String(langSelect.value || '') : '';
        var draft = {
          kind: 'word_sounds',
          title: activeTitle + ' — Practice',
          lang: 'en',
          words: Array.from(new Set(words)),
          activities: ['mapping', 'spelling_bee', 'word_scramble'],
          studentCodes: (lastSummary.learners || []).filter(function (c) { return c !== 'SmallGroup'; }),
          homeLanguages: hl ? [hl] : [],
          helpMode: 'practice'
        };
        if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirectDraft === 'function') {
          win.AlloPacketHandoff.redirectDraft(draft, 'packets-make.html').then(function () {
            $('st-done-status').textContent = 'Opened Phonics & Spelling Maker with your dictated words.';
          }, function () {
            $('st-done-status').textContent = 'Open packets-make.html and paste: ' + draft.words.join(', ');
          });
        } else {
          $('st-done-status').textContent = 'Open packets-make.html and paste: ' + draft.words.join(', ');
        }
      });
    }
    if ($('st-done-open-form')) {
      $('st-done-open-form').addEventListener('click', function () {
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseSpellingLines($('st-words').value);
        var href = buildDriveFormHandoffHref(activeTitle + ' Spelling Check', buildSpellingFormLines(entries));
        if (!href) { $('st-done-status').textContent = 'Need at least one word to open Google Form Builder.'; return; }
        win.location.href = href;
      });
    }
    function openOfflineQuiz(entriesList, statusEl, suffix) {
      var entries = entriesList && entriesList.length ? entriesList : parseSpellingLines($('st-words').value);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Spelling Exit Ticket'), buildSpellingFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Need at least one word to build an offline exit ticket.'; return; }
      win.location.href = href;
    }
    if ($('st-open-offline-quiz')) {
      $('st-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('st-setup-status'), ' Spelling Exit Ticket'); });
    }
    if ($('st-save-dictation-packet')) {
      $('st-save-dictation-packet').addEventListener('click', function () {
        var statusEl = $('st-setup-status');
        var btn = $('st-save-dictation-packet');
        var parsed = parseSpellingLines($('st-words') ? $('st-words').value : '');
        if (!parsed.length) {
          if (statusEl) statusEl.textContent = 'Add at least one spelling word first.';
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
        if (statusEl) statusEl.textContent = 'Building offline Sound-Box Dictation packet (.html)...';
        Promise.all([loadOnce('word_sounds_take_home_loader.js'), loadOnce('packets_heart_words_en.js')]).then(function () {
          var hwApi = win.AlloPacketHeartWords;
          var loaderApi = win.AlloWordSoundsTakeHome;
          if (!hwApi || !loaderApi) throw new Error('Sound-Box Dictation builder could not load.');
          var entries = parsed.map(function (it) {
            return { word: it.word, boxes: Array.isArray(it.boxes) ? it.boxes : undefined, sentence: it.sentence || '' };
          });
          var res = hwApi.buildSoundBoxDictationPacket({ loader: loaderApi, entries: entries, title: 'Sound-Box Dictation Practice' });
          var fname = 'sound-box-dictation-' + parsed.length + '-words.html';
          var blob = new Blob([res.html], { type: 'text/html;charset=utf-8' });
          var u = URL.createObjectURL(blob);
          var a = doc.createElement('a');
          a.href = u; a.download = fname; a.hidden = true;
          doc.body.appendChild(a);
          try { a.click(); } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { try { URL.revokeObjectURL(u); } catch (_) {} }, 15000);
          }
          if (statusEl) statusEl.textContent = 'Downloaded ' + fname + ' (' + res.wordCount + ' interactive Elkonin sound-box words, 100% offline).';
        }).catch(function (err) {
          if (statusEl) statusEl.textContent = 'Could not build Sound-Box Dictation packet: ' + String((err && err.message) || err);
        }).finally(function () { btn.disabled = false; });
      });
    }
    if ($('st-done-offline-quiz')) {
      $('st-done-offline-quiz').addEventListener('click', function () {
        var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
          ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
        openOfflineQuiz(missed || (lastSummary && lastSummary.taughtEntries), $('st-done-status'), missed ? ' Firm-Up Exit Ticket' : ' Spelling Exit Ticket');
      });
    }
    if ($('st-done-family-note')) {
      $('st-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseSpellingLines($('st-words').value);
        var name = 'Packets-spelling-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Spelling & Sound-Box Dictation',
          items: entries.map(function (e) { return { primary: e.word, secondary: (e.boxes || []).join(' · ') }; }),
          literacySkill: 'sound_box_dictation',
          homeTip: 'Say a word aloud and ask your child to tap each sound on their fingers before spelling it!',
          homeLang: langSelect ? String(langSelect.value || '') : '',
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('st-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }
  }

  function buildSpellingDistractors(word) {
    var w = String(word || '').trim().toLowerCase();
    var cands = [];
    function push(c) {
      var s = String(c || '').trim().toLowerCase();
      if (s && s.length >= 2 && s !== w && cands.indexOf(s) < 0) cands.push(s);
    }
    var rules = [
      [/ai/g, 'ay'], [/ay/g, 'ai'], [/ee/g, 'ea'], [/ea/g, 'ee'],
      [/oa/g, 'ow'], [/igh/g, 'ie'], [/ck$/g, 'k'], [/ch/g, 'sh'],
      [/sh/g, 'ch'], [/ph/g, 'f'], [/kn/g, 'n'], [/wr/g, 'r']
    ];
    rules.forEach(function (pair) {
      if (pair[0].test(w)) push(w.replace(pair[0], pair[1]));
      pair[0].lastIndex = 0;
    });
    if (/[^e]e$/.test(w) && w.length >= 4) push(w.slice(0, -1));
    if (/(.)\1/.test(w)) push(w.replace(/(.)\1/, '$1'));
    else if (/[bcdfghjklmnpqrstvwxyz]$/.test(w)) push(w + w.charAt(w.length - 1));
    var vowelSwaps = [['a', 'e'], ['e', 'i'], ['i', 'e'], ['o', 'u'], ['u', 'o']];
    for (var i = 0; i < vowelSwaps.length && cands.length < 3; i++) {
      var idx = w.indexOf(vowelSwaps[i][0]);
      if (idx >= 0) push(w.slice(0, idx) + vowelSwaps[i][1] + w.slice(idx + 1));
    }
    if (cands.length < 3) push(w + 'e');
    if (cands.length < 3 && w.length > 3) push(w.slice(0, -1));
    if (cands.length < 3) push(w + 's');
    return cands.slice(0, 3);
  }

  function buildSpellingFormLines(entries) {
    var list = (Array.isArray(entries) ? entries : []).filter(function (e) { return e && e.word; });
    function sanitizePipe(s) {
      return String(s || '').replace(/\|/g, ' - ').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220);
    }
    return list.map(function (e) {
      var word = sanitizePipe(e.word);
      var sent = sanitizePipe(e.sentence || '');
      var prompt = 'Choose the correct spelling of the target word.';
      if (sent) {
        var re = new RegExp('\\b' + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
        var masked = re.test(sent) ? sent.replace(re, '_____') : (sent + ' (_____)');
        prompt = 'Choose the correct spelling: "' + masked + '"';
      }
      var dist = buildSpellingDistractors(word);
      return prompt + ' | *' + word + ' | ' + dist.join(' | ');
    }).join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, "Spelling Quick Check"); }

  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, "Spelling Exit Ticket"); }

  function buildLessonBlockHandoffHref(learners, words) { return CORE.buildLessonBlockHandoffHref("literacy_k3_20", learners, words); }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    PRESETS: PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    autoSplitSoundBoxes: autoSplitSoundBoxes,
    parseSpellingLines: parseSpellingLines,
    formatSpellingLines: formatSpellingLines,
    parseHashWords: parseHashWords,
    normalizeFirmUpStore: normalizeFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    createSpellingSession: createSpellingSession,
    buildSpellingResultCsv: buildSpellingResultCsv,
    buildElkoninSheetHtml: buildElkoninSheetHtml,
    buildSpellingFormLines: buildSpellingFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketSpellingTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
