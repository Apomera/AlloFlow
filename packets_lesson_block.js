// AlloFlow Packets: Daily Small-Group Lesson Block Runner (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Orchestrates timed 10-20 minute intervention blocks across on-screen teaching studios,
// passing code names (#learners=) and target words (#words=) cleanly without browser storage.
(function (root) {
  'use strict';

  var PLAN_KIND = 'alloflow-lesson-block/1';
  var FIRMUP_BUNDLE_KIND = 'alloflow-firmup-bundle/1';
  var MAX_STEPS = 12;

  var STUDIO_CATALOG = {
    phonics: { label: 'Phonics & Sounds Studio', href: 'packets-make.html#teach=1', supportsWords: false, supportsLearners: false },
    chain: { label: 'Word-Chain Studio', href: 'packets-chain-teach.html', supportsWords: true, supportsLearners: true },
    spelling: { label: 'Spelling & Dictation Studio', href: 'packets-spelling-teach.html', supportsWords: true, supportsLearners: true },
    vocab: { label: 'Vocabulary Studio', href: 'packets-vocab-teach.html', supportsWords: true, supportsLearners: true },
    fluency: { label: 'Fluency & Echo-Reading Studio', href: 'packets-fluency-teach.html', supportsWords: false, supportsLearners: true },
    sentence: { label: 'Sentence Building Studio', href: 'packets-sentence-teach.html', supportsWords: false, supportsLearners: true },
    math: { label: 'Math Facts Studio', href: 'packets-math-teach.html', supportsWords: false, supportsLearners: false },
    place_value: { label: 'Place Value & Regrouping Studio', href: 'packets-place-value-teach.html', supportsWords: false, supportsLearners: true },
    word_problem: { label: 'Word-Problem Schema Studio', href: 'packets-word-problem-teach.html', supportsWords: false, supportsLearners: true },
    fractions: { label: 'Fraction Comparison Studio', href: 'packets-fraction-teach.html', supportsWords: false, supportsLearners: true },
    manipulatives: { label: 'Visual Math Manipulatives', href: 'packets-manipulatives.html', supportsWords: false, supportsLearners: false },
    math_check: { label: '1-Minute Math Quick Check', href: 'packets-check.html', supportsWords: false, supportsLearners: false },
    read_along: { label: 'Read-Along Practice Maker', href: 'packets-read-along.html', supportsWords: false, supportsLearners: false },
    vocab_practice: { label: 'Vocabulary Practice Maker', href: 'packets-vocab.html#practice-mode', supportsWords: false, supportsLearners: false },
    orf: { label: 'Reading Fluency Check (ORF)', href: 'packets-literacy-cbm.html', supportsWords: false, supportsLearners: false }
  };

  var PRESETS = [
    {
      id: 'literacy_k3_20',
      label: '20-Min Structured Literacy Block (Grades K–3)',
      title: '20-Min Structured Literacy Block',
      steps: [
        { minutes: 4, title: 'Phonics & Sound Warm-Up', studio: 'phonics', note: 'Model target grapheme, blend 4–5 words together.' },
        { minutes: 5, title: 'Elkonin Sound-Box Dictation', studio: 'spelling', note: 'Say & tap sound boxes, hide spelling while students write on boards.' },
        { minutes: 6, title: 'Model, Echo & 60s Fluency Read', studio: 'fluency', note: 'Echo read sentence by sentence, flag tricky words, run 60s fluency check.' },
        { minutes: 5, title: 'Sentence Expansion / Because-But-So', studio: 'sentence', note: 'Oral partner rehearsal first, then write 1–2 complete sentences.' }
      ]
    },
    {
      id: 'literacy_upper_20',
      label: '20-Min Vocabulary, Fluency & Syntax Block (Grades 3–6)',
      title: '20-Min Comprehension & Vocabulary Block',
      steps: [
        { minutes: 5, title: 'Explicit Unit Vocabulary', studio: 'vocab', note: 'Say & see -> partner talk -> 3-second meaning check.' },
        { minutes: 6, title: 'Informational Fluency & Look-Back', studio: 'fluency', note: 'Choral/partner fluency read, prosody rubric, 10-word gist with evidence.' },
        { minutes: 5, title: 'Because / But / So & Combining', studio: 'sentence', note: 'Connect passage concepts using target conjunctions.' },
        { minutes: 4, title: 'Assign Independent Vocabulary Practice', studio: 'vocab_practice', note: 'Send offline practice packet or Google Form follow-up.' }
      ]
    },
    {
      id: 'math_intervention_15',
      label: '15-Min Math Fact Intervention Block (Grades 1–6)',
      title: '15-Min Math Fact Intervention Block',
      steps: [
        { minutes: 5, title: 'On-Screen Math Fact Strategy Teaching', studio: 'math', note: 'Show strategy cue -> Say together -> 3s Cover & Ask + delayed return.' },
        { minutes: 5, title: 'Concrete Visual Manipulatives Model', studio: 'manipulatives', note: 'Build facts with base-10 blocks, number line, or area model.' },
        { minutes: 5, title: '1-Minute Progress Quick Check', studio: 'math_check', note: 'Run 1-minute check on today’s taught facts.' }
      ]
    },
    {
      id: 'place_value_regroup_20',
      label: '20-Min Place Value & Regrouping Block (Grades 1–4)',
      title: '20-Min Place Value & Regrouping Block',
      steps: [
        { minutes: 5, title: 'Math Fact Strategy Warm-Up', studio: 'math', note: 'Build make-10 fluency needed for regrouping.' },
        { minutes: 10, title: 'Place Value & Base-10 Regrouping Studio', studio: 'place_value', note: 'Expand -> Model Base-10 chart & 10-for-1 trade -> Solve on boards.' },
        { minutes: 5, title: '1-Minute Math Quick Check', studio: 'math_check', note: 'Quick fluency check to wrap the block.' }
      ]
    },
    {
      id: 'math_schema_20',
      label: '20-Min Math Facts + Word-Problem Schema Block (Grades 2–6)',
      title: '20-Min Math Facts & Schema Block',
      steps: [
        { minutes: 5, title: 'Math Fact Strategy Warm-Up', studio: 'math', note: 'Firm-up + 4 new facts with strategy cues.' },
        { minutes: 10, title: 'Word-Problem Schemas & SVG Bar Models', studio: 'word_problem', note: 'Read -> Name schema -> Map tape diagram -> Write equation + unit.' },
        { minutes: 5, title: '1-Minute Math Quick Check', studio: 'math_check', note: 'Check fluency progress on core facts.' }
      ]
    },
    {
      id: 'fractions_mastery_20',
      label: '20-Min Fractions Comparison & Manipulatives Block (Grades 3–6)',
      title: '20-Min Fractions Mastery Block',
      steps: [
        { minutes: 8, title: 'Fraction Comparison & Equivalence Studio', studio: 'fractions', note: 'Estimate first -> Compare equal-whole strips & 0–1 number line -> Justify.' },
        { minutes: 7, title: 'Interactive Fraction Bars Exploration', studio: 'manipulatives', note: 'Build equivalent fractions and benchmark to 1/2 hands-on.' },
        { minutes: 5, title: 'Word-Problem Schema Application', studio: 'word_problem', note: 'Apply bar-model thinking to story problems.' }
      ]
    },
    {
      id: 'rapid_firmup_10',
      label: '10-Min Rapid Firm-Up Rotation (All Grades)',
      title: '10-Min Rapid Firm-Up Sprint',
      steps: [
        { minutes: 3, title: 'Spelling Firm-Up Queue', studio: 'spelling', note: 'Review yesterday’s Not yet words with Elkonin boxes.' },
        { minutes: 3, title: 'Vocabulary Firm-Up Queue', studio: 'vocab', note: 'Run 1-minute firm-up words for 2-day graduation.' },
        { minutes: 4, title: 'Sentence Stem Firm-Up', studio: 'sentence', note: 'Re-check missed conjunction stems orally and in writing.' }
      ]
    }
  ];

  function cleanStr(v, max) {
    return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 220);
  }

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function todayIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function localIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return todayIso(d) + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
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

  function parseFocusWords(raw) {
    var parts = String(raw || '').split(/[\r\n,;]+/).map(function (s) {
      return cleanStr(s, 48).replace(/[^A-Za-z'-]/g, '');
    }).filter(Boolean);
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < parts.length && out.length < 20; i++) {
      var k = parts[i].toLowerCase();
      if (seen[k]) continue;
      seen[k] = true;
      out.push(parts[i]);
    }
    return out;
  }

  function resolveStudioHref(studioKey, learners, words) {
    var key = String(studioKey || '').trim().toLowerCase();
    var entry = Object.prototype.hasOwnProperty.call(STUDIO_CATALOG, key) ? STUDIO_CATALOG[key] : null;
    if (!entry) {
      // Allow explicit safe relative packets-*.html filenames only
      if (/^packets(?:-[a-z0-9-]+)?\.html(?:#[a-z0-9=_-]+)?$/i.test(key)) {
        return { label: key, href: key };
      }
      return { label: 'Packets Home', href: 'packets.html' };
    }
    var base = entry.href;
    var hashParts = [];
    var hasHash = base.indexOf('#') >= 0;
    if (entry.supportsLearners && Array.isArray(learners) && learners.length && !(learners.length === 1 && learners[0] === 'SmallGroup')) {
      hashParts.push('learners=' + encodeURIComponent(learners.join(',')));
    }
    if (entry.supportsWords && Array.isArray(words) && words.length) {
      hashParts.push('words=' + encodeURIComponent(words.join(',')));
    }
    var href = hashParts.length ? (base + (hasHash ? '&' : '#') + hashParts.join('&')) : base;
    return { label: entry.label, href: href };
  }

  function parseStepLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    for (var i = 0; i < lines.length && out.length < MAX_STEPS; i++) {
      var parts = lines[i].split('|').map(function (s) { return cleanStr(s, 220); });
      var mins = Math.max(1, Math.min(45, Math.round(Number(parts[0]) || 5)));
      var title = parts[1] || ('Step ' + (out.length + 1));
      var studio = cleanStr(parts[2] || 'phonics', 64).toLowerCase();
      var note = parts[3] || '';
      out.push({ minutes: mins, title: title, studio: studio, note: note });
    }
    return out;
  }

  function formatStepLines(steps) {
    return (Array.isArray(steps) ? steps : []).map(function (s) {
      return [s.minutes || 5, s.title || 'Step', s.studio || 'phonics', s.note || ''].join(' | ');
    }).join('\n');
  }

  function buildPlanObject(opts) {
    var o = opts || {};
    return {
      kind: PLAN_KIND,
      version: 1,
      title: cleanStr(o.title || 'Small-Group Lesson Block', 120),
      learners: parseLearnerCodes(o.learners),
      words: parseFocusWords(o.words),
      steps: Array.isArray(o.steps) ? o.steps.slice(0, MAX_STEPS).map(function (s) {
        return {
          minutes: Math.max(1, Math.min(45, Math.round(Number(s.minutes) || 5))),
          title: cleanStr(s.title, 120),
          studio: cleanStr(s.studio || 'phonics', 64).toLowerCase(),
          note: cleanStr(s.note || '', 220)
        };
      }) : []
    };
  }

  function parsePlanFile(raw) {
    var parsed = safeParseJson(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.kind !== PLAN_KIND || !Array.isArray(parsed.steps) || !parsed.steps.length) {
      return { ok: false, error: 'That file is not a valid Lesson Block plan (.json).' };
    }
    return {
      ok: true,
      plan: buildPlanObject({
        title: parsed.title,
        learners: Array.isArray(parsed.learners) ? parsed.learners.join(', ') : '',
        words: Array.isArray(parsed.words) ? parsed.words.join(', ') : '',
        steps: parsed.steps
      })
    };
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function buildBlockLogCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learners);
    var steps = Array.isArray(sum.steps) ? sum.steps : [];
    var title = cleanStr(sum.title || o.title || 'Small-Group Lesson Block', 80);
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var totalElapsed = Math.max(1, Number(sum.totalElapsedSec) || 60);
    var baseSessId = 'lesson-block-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'lesson-block-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target',
      'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'
    ];
    var lines = [header.join(',')];

    learners.forEach(function (code, li) {
      var sid = learners.length > 1 ? (baseSessId + '-s' + (li + 1)) : baseSessId;
      steps.forEach(function (st, idx) {
        var done = !!st.completed;
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'lesson-block', 'practice', code,
          started, finished, totalElapsed,
          idx + 1, 'playlist_roadmap-' + String(idx + 1).padStart(2, '0'), 'playlist_roadmap', 'Lesson Block', '1',
          cleanStr(st.title, 80), (st.minutes || 5) + 'm:' + cleanStr(st.studio, 32),
          done ? 'completed' : 'skipped',
          done ? '1' : '0',
          done ? '1' : '0',
          '1', Math.max(0, Math.round((Number(st.elapsedSec) || 0) * 1000)),
          'small_group_block', ''
        ].map(csvCell).join(','));
      });
    });

    return lines.join('\r\n') + '\r\n';
  }

  function buildSubPlanHtml(plan) {
    var p = buildPlanObject(plan || {});
    var totalMin = p.steps.reduce(function (acc, s) { return acc + (s.minutes || 0); }, 0);
    var rows = p.steps.map(function (s, idx) {
      var link = resolveStudioHref(s.studio, p.learners, p.words);
      return '<tr><td class="num">' + (idx + 1) + '</td><td class="min">' + s.minutes + ' min</td>' +
        '<td><strong>' + escHtml(s.title) + '</strong><br><span class="sub">Studio: ' + escHtml(link.label) + '</span></td>' +
        '<td>' + escHtml(s.note || '') + '</td><td class="chk">&#9744;</td></tr>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(p.title) + '</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.35rem;margin:0 0 4px}.meta{font-size:.9rem;color:#333;margin:0 0 12px}' +
      '.box{border:1px solid #124e45;border-radius:8px;padding:10px 12px;background:#eef6f3;margin-bottom:14px}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:8px;text-align:left;vertical-align:top}' +
      'th{background:#eef3f1}.num,.chk{width:2.5rem;text-align:center;font-weight:700}.min{width:4.5rem;font-weight:700;white-space:nowrap}' +
      '.sub{font-size:.86rem;color:#333}@media print{body{margin:10px}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>' + escHtml(p.title) + '</h1>\n' +
      '<p class="meta"><strong>Total time:</strong> ' + totalMin + ' min &nbsp;|&nbsp; <strong>Group code names:</strong> ' + escHtml(p.learners.join(', ')) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + '</p>\n' +
      (p.words.length ? '<div class="box"><strong>Focus words for this block:</strong> ' + escHtml(p.words.join(', ')) + '</div>\n' : '') +
      '<table><thead><tr><th class="num">#</th><th class="min">Time</th><th>Routine &amp; Studio</th><th>Teaching Focus / Notes</th><th class="chk">Done</th></tr></thead><tbody>\n' +
      rows + '\n</tbody></table>\n' +
      '<p class="meta">AlloFlow Packets · Offline sub-ready small-group plan · Zero scripts · Zero AI · Code names only.</p>\n' +
      '</body>\n</html>\n';
  }

  var FIRMUP_SOURCES = [
    { key: 'alloflow-spelling-teach-firmup/1', studio: 'spelling', label: 'Spelling & Dictation Studio', mode: 'items' },
    { key: 'alloflow-vocab-teach-firmup/1', studio: 'vocab', label: 'Vocabulary Studio', mode: 'words' },
    { key: 'alloflow-sentence-teach-firmup/1', studio: 'sentence', label: 'Sentence Building Studio', mode: 'items' },
    { key: 'alloflow-math-teach-firmup/1', studio: 'math', label: 'Math Facts Studio', mode: 'facts' },
    { key: 'alloflow-placeval-teach-firmup/1', studio: 'place_value', label: 'Place Value & Regrouping Studio', mode: 'items' },
    { key: 'alloflow-wordprob-teach-firmup/1', studio: 'word_problem', label: 'Word-Problem Schema Studio', mode: 'items' },
    { key: 'alloflow-fraction-teach-firmup/1', studio: 'fractions', label: 'Fraction Comparison Studio', mode: 'items' }
  ];

  function exportAllFirmUpQueues(storage, opts) {
    var studios = {};
    var count = 0;
    if (storage && typeof storage.getItem === 'function') {
      FIRMUP_SOURCES.forEach(function (src) {
        var raw = null;
        try { raw = storage.getItem(src.key); } catch (_) { raw = null; }
        if (!raw) return;
        var parsed = safeParseJson(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
        studios[src.key] = parsed;
        count += 1;
      });
    }
    return {
      kind: FIRMUP_BUNDLE_KIND,
      version: 1,
      exportedAt: todayIso(opts && opts.now),
      studioCount: count,
      studios: studios
    };
  }

  function importAllFirmUpQueues(rawJson, storage) {
    var parsed = typeof rawJson === 'string' ? safeParseJson(rawJson) : rawJson;
    if (!parsed || typeof parsed !== 'object' || parsed.kind !== FIRMUP_BUNDLE_KIND || !parsed.studios || typeof parsed.studios !== 'object' || Array.isArray(parsed.studios)) {
      return { ok: false, error: 'That file is not a valid All-Studios Firm-Up backup (.json).' };
    }
    var allowed = Object.create(null);
    FIRMUP_SOURCES.forEach(function (src) { allowed[src.key] = src; });
    var restored = [];
    var ignored = 0;
    Object.keys(parsed.studios).forEach(function (k) {
      var src = allowed[k];
      if (!src) { ignored += 1; return; }
      var val = parsed.studios[k];
      if (!val || typeof val !== 'object' || Array.isArray(val)) { ignored += 1; return; }
      var hasPayload = (src.mode === 'facts' && val.facts && typeof val.facts === 'object') ||
        (src.mode === 'words' && val.words && typeof val.words === 'object') ||
        (src.mode === 'items' && val.items && typeof val.items === 'object');
      if (!hasPayload) { ignored += 1; return; }
      try {
        if (storage && typeof storage.setItem === 'function') {
          storage.setItem(k, JSON.stringify(val));
        }
        restored.push(src.label);
      } catch (_) {}
    });
    return { ok: true, restoredCount: restored.length, restoredStudios: restored, ignoredCount: ignored };
  }

  function scanLocalFirmUpQueues(storage) {
    if (!storage || typeof storage.getItem !== 'function') return [];
    var out = [];
    FIRMUP_SOURCES.forEach(function (src) {
      var raw = null;
      try { raw = storage.getItem(src.key); } catch (_) { raw = null; }
      if (!raw) return;
      var parsed = safeParseJson(raw);
      if (!parsed || typeof parsed !== 'object') return;
      var samples = [];
      if (src.mode === 'facts' && parsed.facts && typeof parsed.facts === 'object') {
        Object.keys(parsed.facts).forEach(function (k) {
          var r = parsed.facts[k];
          if (r && r.status === 'firm_up' && r.fact) {
            var opSym = r.fact.op === 'add' ? '+' : (r.fact.op === 'sub' ? '−' : (r.fact.op === 'mul' ? '×' : '÷'));
            samples.push(r.fact.a + ' ' + opSym + ' ' + r.fact.b);
          }
        });
      } else if (src.mode === 'words' && parsed.words && typeof parsed.words === 'object') {
        Object.keys(parsed.words).forEach(function (k) {
          var r = parsed.words[k];
          if (r && r.status === 'firm_up' && r.entry && r.entry.word) samples.push(String(r.entry.word));
        });
      } else if (src.mode === 'items' && parsed.items && typeof parsed.items === 'object') {
        Object.keys(parsed.items).forEach(function (k) {
          var r = parsed.items[k];
          if (!r || r.active === false) return;
          if (r.word) samples.push(String(r.word));
          else if (r.labelA && r.labelB) samples.push(r.labelA + ' vs ' + r.labelB);
          else if (r.equation) samples.push(String(r.equation));
          else if (r.stem) samples.push(cleanStr(r.stem, 42));
        });
      }
      if (samples.length) {
        out.push({
          studio: src.studio,
          label: src.label,
          count: samples.length,
          preview: samples.slice(0, 4)
        });
      }
    });
    return out;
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

  function formatMmSs(totalSec) {
    var s = Math.max(0, Math.round(totalSec));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('lb-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var presetSel = $('lb-preset');

    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom lesson block (edit below)';
    presetSel.appendChild(customOpt);

    function currentDraftPlan() {
      return buildPlanObject({
        title: $('lb-title').value,
        learners: $('lb-learners').value,
        words: $('lb-words').value,
        steps: parseStepLines($('lb-steps').value)
      });
    }

    function updateStepsHint() {
      var steps = parseStepLines($('lb-steps').value);
      var totalMin = steps.reduce(function (a, s) { return a + s.minutes; }, 0);
      $('lb-steps-hint').textContent = steps.length
        ? (steps.length + ' steps · ' + totalMin + ' minutes total.')
        : 'Add at least one step (minutes | title | studio | note).';
    }

    function applyPreset(id) {
      var found = PRESETS.find(function (p) { return p.id === id; });
      if (!found) return;
      $('lb-title').value = found.title;
      $('lb-steps').value = formatStepLines(found.steps);
      updateStepsHint();
    }

    presetSel.addEventListener('change', function () {
      if (presetSel.value !== '__custom__') applyPreset(presetSel.value);
    });
    $('lb-steps').addEventListener('input', updateStepsHint);
    applyPreset(PRESETS[0].id);

    // Read-only scan of opt-in local 1-minute firm-up queues across all 7 teaching studios
    var currentRadarItems = [];
    function refreshRadar() {
      currentRadarItems = scanLocalFirmUpQueues(win.localStorage);
      if (!$('lb-firmup-radar') || !$('lb-radar-list')) return;
      if (!currentRadarItems.length) {
        $('lb-firmup-radar').hidden = true;
        return;
      }
      var totalWaiting = currentRadarItems.reduce(function (a, r) { return a + r.count; }, 0);
      $('lb-radar-heading').textContent = 'Today’s Firm-Up Radar (' + totalWaiting + ' waiting across ' + currentRadarItems.length + (currentRadarItems.length === 1 ? ' studio)' : ' studios)');
      var rUl = $('lb-radar-list');
      rUl.replaceChildren();
      currentRadarItems.forEach(function (r) {
        var li = doc.createElement('li');
        var st = doc.createElement('strong');
        st.textContent = r.label + ': ';
        li.appendChild(st);
        li.appendChild(doc.createTextNode(r.count + ' waiting (' + r.preview.join(', ') + (r.count > r.preview.length ? ', …' : '') + ')'));
        rUl.appendChild(li);
      });
      $('lb-firmup-radar').hidden = false;
    }
    refreshRadar();
    if ($('lb-build-auto-firmup')) {
      $('lb-build-auto-firmup').addEventListener('click', function () {
        if (!currentRadarItems.length) return;
        var autoSteps = currentRadarItems.map(function (r) {
          return {
            minutes: Math.max(2, Math.min(5, Math.ceil(r.count / 2) + 1)),
            title: r.label + ' Firm-Up (' + r.count + ')',
            studio: r.studio,
            note: 'Review waiting firm-up items: ' + r.preview.join(', ')
          };
        });
        presetSel.value = '__custom__';
        $('lb-title').value = 'Auto 1-Minute Firm-Up Sprint (' + todayIso() + ')';
        $('lb-steps').value = formatStepLines(autoSteps);
        updateStepsHint();
        $('lb-setup-status').textContent = 'Built a tailored firm-up block for ' + currentRadarItems.length + ' waiting studio(s). Press Start lesson block when ready.';
      });
    }
    if ($('lb-export-firmup-bundle')) {
      $('lb-export-firmup-bundle').addEventListener('click', function () {
        var bundle = exportAllFirmUpQueues(win.localStorage);
        if (!bundle.studioCount) {
          $('lb-setup-status').textContent = 'No local firm-up queues saved in this browser yet. Enable "Remember Not yet" in any teaching studio first.';
          return;
        }
        var name = 'Packets-all-studios-firmup-backup-' + todayIso() + '.json';
        downloadBlob(doc, win, name, JSON.stringify(bundle, null, 2) + '\n', 'application/json;charset=utf-8');
        $('lb-setup-status').textContent = 'Exported ' + name + ' (' + bundle.studioCount + ' studio queue(s) backed up for transfer to another device).';
      });
    }
    if ($('lb-import-firmup-bundle') && $('lb-firmup-bundle-file')) {
      $('lb-import-firmup-bundle').addEventListener('click', function () { $('lb-firmup-bundle-file').click(); });
      $('lb-firmup-bundle-file').addEventListener('change', function () {
        var f = $('lb-firmup-bundle-file').files && $('lb-firmup-bundle-file').files[0];
        $('lb-firmup-bundle-file').value = '';
        if (!f) return;
        f.text().then(function (txt) {
          var res = importAllFirmUpQueues(txt, win.localStorage);
          if (!res.ok) { $('lb-setup-status').textContent = res.error; return; }
          refreshRadar();
          $('lb-setup-status').textContent = res.restoredCount
            ? ('Restored firm-up queues for ' + res.restoredCount + ' studio(s): ' + res.restoredStudios.join(', ') + '.')
            : 'That backup contained 0 studio queues to restore.';
        }, function () { $('lb-setup-status').textContent = 'Could not read that firm-up backup file.'; });
      });
    }

    var state = null;
    var timerHandle = null;
    var lastSummary = null;

    function stopTimer() {
      if (timerHandle) { win.clearInterval(timerHandle); timerHandle = null; }
      if (state) state.running = false;
    }

    function renderLive() {
      if (!state) return;
      var cur = state.steps[state.activeIdx];
      var totalMin = state.steps.reduce(function (a, s) { return a + s.minutes; }, 0);
      var doneCount = state.steps.filter(function (s) { return s.completed; }).length;
      $('lb-progress-badge').textContent = 'Step ' + (state.activeIdx + 1) + ' of ' + state.steps.length;
      $('lb-total-badge').textContent = totalMin + ' min total · ' + doneCount + ' done';
      $('lb-active-step-title').textContent = cur.title;
      $('lb-active-step-note').textContent = cur.note || ('Focus: ' + cur.title);

      var targetSec = cur.minutes * 60;
      var rem = Math.max(0, targetSec - cur.elapsedSec);
      $('lb-clock').textContent = formatMmSs(rem);
      $('lb-clock-meta').textContent = rem === 0
        ? 'Time is up for this step — advance when ready.'
        : ('Elapsed: ' + formatMmSs(cur.elapsedSec) + ' of ' + cur.minutes + ' min');
      $('lb-timer-toggle').textContent = state.running ? 'Pause timer (T)' : (cur.elapsedSec > 0 ? 'Resume timer (T)' : 'Start timer (T)');

      var pct = Math.min(100, Math.round((doneCount / Math.max(1, state.steps.length)) * 100));
      $('lb-progress').value = pct;

      var link = resolveStudioHref(cur.studio, state.learners, state.words);
      $('lb-open-studio').setAttribute('href', link.href);
      $('lb-open-studio').textContent = 'Open ' + link.label + ' (new tab)';
      $('lb-prev-step').disabled = state.activeIdx <= 0;
      $('lb-complete-step').textContent = state.activeIdx + 1 >= state.steps.length
        ? 'Mark done & finish block (Space)'
        : 'Mark step done & next (Space)';

      var ul = $('lb-step-list');
      ul.replaceChildren();
      state.steps.forEach(function (st, idx) {
        var li = doc.createElement('li');
        li.className = 'lb-step-item' + (idx === state.activeIdx ? ' lb-step-active' : '') + (st.completed ? ' lb-step-done' : '');
        var main = doc.createElement('div');
        main.className = 'lb-step-main';
        var titleEl = doc.createElement('strong');
        titleEl.textContent = (st.completed ? '✓ ' : (idx + 1) + '. ') + st.title + ' (' + st.minutes + 'm)';
        main.appendChild(titleEl);
        var meta = doc.createElement('div');
        meta.className = 'lb-step-meta';
        var stLink = resolveStudioHref(st.studio, state.learners, state.words);
        meta.textContent = stLink.label + (st.note ? (' · ' + st.note) : '');
        main.appendChild(meta);
        li.appendChild(main);

        var jumpBtn = doc.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.className = 'btn';
        jumpBtn.textContent = idx === state.activeIdx ? 'Current' : 'Jump here';
        jumpBtn.disabled = idx === state.activeIdx;
        jumpBtn.addEventListener('click', function () {
          stopTimer();
          state.activeIdx = idx;
          renderLive();
        });
        li.appendChild(jumpBtn);
        ul.appendChild(li);
      });
    }

    function finishBlock() {
      stopTimer();
      doc.body.classList.remove('lb-board-mode');
      if ($('lb-board-toggle')) $('lb-board-toggle').setAttribute('aria-pressed', 'false');
      var totalElapsed = state.steps.reduce(function (a, s) { return a + (s.elapsedSec || 0); }, 0);
      var completedCount = state.steps.filter(function (s) { return s.completed; }).length;
      lastSummary = {
        title: state.title,
        learners: state.learners.slice(),
        words: state.words.slice(),
        startedAt: state.startedAt,
        finishedAt: Date.now(),
        totalElapsedSec: totalElapsed,
        steps: state.steps.map(function (s) { return Object.assign({}, s); })
      };

      $('lb-live').hidden = true;
      $('lb-done').hidden = false;
      $('lb-done-lead').textContent = 'Finished "' + state.title + '" (' + completedCount + ' of ' + state.steps.length + ' steps completed for ' + state.learners.join(', ') + ').';
      var stats = $('lb-done-stats');
      stats.replaceChildren();
      [
        [completedCount + ' / ' + state.steps.length, 'Steps completed'],
        [formatMmSs(totalElapsed), 'Timed duration'],
        [String(state.learners.length), state.learners.length === 1 ? 'Student code' : 'Small-group students']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'lb-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      $('lb-done-status').textContent = '';
    }

    function toggleTimer() {
      if (!state) return;
      if (state.running) { stopTimer(); renderLive(); return; }
      state.running = true;
      timerHandle = win.setInterval(function () {
        if (!state || !state.running) { stopTimer(); return; }
        var cur = state.steps[state.activeIdx];
        cur.elapsedSec += 1;
        if (cur.elapsedSec >= cur.minutes * 60) stopTimer();
        renderLive();
      }, 1000);
      renderLive();
    }

    $('lb-start').addEventListener('click', function () {
      var plan = currentDraftPlan();
      if (!plan.steps.length) {
        $('lb-setup-status').textContent = 'Add at least one step before starting the block.';
        return;
      }
      state = {
        title: plan.title,
        learners: plan.learners,
        words: plan.words,
        startedAt: Date.now(),
        activeIdx: 0,
        running: false,
        steps: plan.steps.map(function (s) { return Object.assign({}, s, { elapsedSec: 0, completed: false }); })
      };
      $('lb-setup-status').textContent = '';
      $('lb-setup').hidden = true;
      $('lb-done').hidden = true;
      $('lb-live').hidden = false;
      renderLive();
    });

    function savePlanJson(plan, statusEl) {
      var name = 'Packets-lesson-block-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(plan, null, 2) + '\n', 'application/json;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Saved ' + name + '.';
    }
    function saveSubPlan(plan, statusEl) {
      var name = 'Packets-sub-ready-block-' + todayIso() + '.html';
      downloadBlob(doc, win, name, buildSubPlanHtml(plan), 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready sub plan).';
    }

    $('lb-print-plan').addEventListener('click', function () { saveSubPlan(currentDraftPlan(), $('lb-setup-status')); });
    $('lb-save-plan').addEventListener('click', function () { savePlanJson(currentDraftPlan(), $('lb-setup-status')); });
    $('lb-done-print').addEventListener('click', function () { if (lastSummary) saveSubPlan(lastSummary, $('lb-done-status')); });
    $('lb-done-save-plan').addEventListener('click', function () { if (lastSummary) savePlanJson(buildPlanObject(lastSummary), $('lb-done-status')); });

    $('lb-load-plan').addEventListener('click', function () { $('lb-plan-file').click(); });
    $('lb-plan-file').addEventListener('change', function () {
      var f = $('lb-plan-file').files && $('lb-plan-file').files[0];
      $('lb-plan-file').value = '';
      if (!f) return;
      f.text().then(function (txt) {
        var res = parsePlanFile(txt);
        if (!res.ok) { $('lb-setup-status').textContent = res.error; return; }
        presetSel.value = '__custom__';
        $('lb-title').value = res.plan.title;
        $('lb-learners').value = res.plan.learners.join(', ');
        $('lb-words').value = res.plan.words.join(', ');
        $('lb-steps').value = formatStepLines(res.plan.steps);
        updateStepsHint();
        $('lb-setup-status').textContent = 'Loaded "' + res.plan.title + '" (' + res.plan.steps.length + ' steps).';
      }, function () { $('lb-setup-status').textContent = 'Could not read that plan file.'; });
    });

    $('lb-timer-toggle').addEventListener('click', toggleTimer);
    $('lb-timer-reset').addEventListener('click', function () {
      if (!state) return;
      stopTimer();
      state.steps[state.activeIdx].elapsedSec = 0;
      renderLive();
    });
    $('lb-complete-step').addEventListener('click', function () {
      if (!state) return;
      stopTimer();
      state.steps[state.activeIdx].completed = true;
      if (state.activeIdx + 1 < state.steps.length) {
        state.activeIdx += 1;
        renderLive();
      } else {
        finishBlock();
      }
    });
    $('lb-prev-step').addEventListener('click', function () {
      if (state && state.activeIdx > 0) { stopTimer(); state.activeIdx -= 1; renderLive(); }
    });
    $('lb-finish-early').addEventListener('click', function () { if (state) finishBlock(); });
    $('lb-cancel').addEventListener('click', function () {
      stopTimer(); doc.body.classList.remove('lb-board-mode');
      $('lb-live').hidden = true; $('lb-setup').hidden = false;
    });
    $('lb-run-again').addEventListener('click', function () {
      $('lb-done').hidden = true; $('lb-setup').hidden = false;
    });
    $('lb-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('lb-board-mode');
      $('lb-board-toggle').setAttribute('aria-pressed', String(on));
    });

    doc.addEventListener('keydown', function (ev) {
      if ($('lb-live').hidden || !state) return;
      var tag = ev.target && ev.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var k = String(ev.key || '').toLowerCase();
      if (k === 'escape' && doc.body.classList.contains('lb-board-mode')) { ev.preventDefault(); $('lb-board-toggle').click(); }
      else if (k === 'b') { ev.preventDefault(); $('lb-board-toggle').click(); }
      else if (k === 't') { ev.preventDefault(); toggleTimer(); }
      else if (k === ' ' || k === 'enter') { ev.preventDefault(); $('lb-complete-step').click(); }
    });

    function currentCsv() { return buildBlockLogCsv(lastSummary, {}); }
    $('lb-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-lesson-block-log-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('lb-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
    });
    $('lb-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-lesson-block-log-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('lb-send-drive').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-lesson-block-log-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
  }

  var api = {
    PLAN_KIND: PLAN_KIND,
    FIRMUP_BUNDLE_KIND: FIRMUP_BUNDLE_KIND,
    STUDIO_CATALOG: STUDIO_CATALOG,
    PRESETS: PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    parseFocusWords: parseFocusWords,
    resolveStudioHref: resolveStudioHref,
    parseStepLines: parseStepLines,
    formatStepLines: formatStepLines,
    buildPlanObject: buildPlanObject,
    parsePlanFile: parsePlanFile,
    scanLocalFirmUpQueues: scanLocalFirmUpQueues,
    exportAllFirmUpQueues: exportAllFirmUpQueues,
    importAllFirmUpQueues: importAllFirmUpQueues,
    buildBlockLogCsv: buildBlockLogCsv,
    buildSubPlanHtml: buildSubPlanHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketLessonBlock = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
