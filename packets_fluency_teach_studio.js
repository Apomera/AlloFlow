// AlloFlow Packets: On-Screen Fluency & Echo-Reading Direct Instruction Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Exports standard alloflow-packet-result/1 CSV (activity: read_along) readable by packets_results_reader.js.
(function (root) {
  'use strict';

  var PRESETS = [
    {
      id: 'early_pond',
      label: 'Grades 1–2 · Sam at the Pond (58 words)',
      title: 'Sam at the Pond',
      preview: 'marsh | soft wet land near water\nripple | a tiny wave on the water\nglide | to move smoothly without stopping',
      passage: 'Sam walked down the narrow path to the wide pond. Soft green grass grew along the muddy marsh. A bright green frog sat still on a flat stone near the shore. Sam stepped closer and heard a sudden splash. Small rings began to ripple across the clear water. Two white ducks watched the frog glide safely under a shady leaf.'
    },
    {
      id: 'mid_honeybees',
      label: 'Grades 3–4 · How Honeybees Share a Map (92 words)',
      title: 'How Honeybees Share a Map',
      preview: 'nectar | sweet liquid made inside flowers\nwaggle | a quick side-to-side shake\nhive | the home where honeybees live\npollen | yellow dust on flowers that helps plants grow',
      passage: 'When a scout honeybee discovers a patch of bright flowers, she drinks sweet nectar and collects yellow pollen on her legs. Then she flies straight back to the dark hive to tell her sisters where to go. Because bees cannot draw pictures or speak words, the scout performs a special pattern called a waggle dance. She walks forward while shaking her body, then loops around to repeat the line. The angle of her dance points toward the sun, and the length of her shake tells the other bees how far they must fly.'
    },
    {
      id: 'upper_glaciers',
      label: 'Grades 5–6 · Rivers of Slow-Moving Ice (114 words)',
      title: 'Rivers of Slow-Moving Ice',
      preview: 'glacier | a giant slow-moving river of packed snow and ice\ncarve | to cut or scrape a shape into rock\nvalley | low land lying between hills or mountains\nmeltwater | cold water formed when snow or ice melts',
      passage: 'High in cold mountain ranges, winter snow falls faster than summer sunlight can melt it away. Year after year, fresh layers press down on older snow until heavy ice crystals lock together into a glacier. Even though a glacier looks completely frozen, gravity pulls the massive sheet downhill like an extremely slow river. As the ice creeps forward, trapped boulders scrape against the ground underneath and carve deep, U-shaped valleys through solid rock. In warmer months, streams of bright blue meltwater rush from the edge of the ice. That steady flow feeds mountain rivers, fills drinking reservoirs, and supports wildlife many miles downstream.'
    }
  ];

  var MAX_WORDS = 400;
  var MAX_PREVIEW = 6;

  function cleanText(s, max) {
    return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 200);
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function todayIso(now) {
    var d = now instanceof Date ? now : new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function localIso(now) {
    var d = now instanceof Date ? now : new Date();
    return todayIso(d) + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
  }

  function parseLearnerCodes(raw) {
    var parts = String(raw || '').split(/[,;\r\n]+/)
      .map(function (s) { return cleanText(s, 36); })
      .filter(Boolean);
    var seen = Object.create(null);
    var out = [];
    parts.forEach(function (name) {
      var k = name.toLowerCase();
      if (seen[k] || out.length >= 6) return;
      seen[k] = true;
      out.push(name);
    });
    return out.length ? out : ['SmallGroup'];
  }

  function normalizeWordToken(raw) {
    return String(raw || '').replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, '').toLowerCase();
  }

  function parsePreviewWords(raw) {
    var lines = String(raw || '').split(/\r?\n/);
    var out = [];
    var seen = Object.create(null);
    lines.forEach(function (ln) {
      if (out.length >= MAX_PREVIEW) return;
      var t = String(ln || '').trim();
      if (!t) return;
      var parts = t.split('|').map(function (p) { return cleanText(p, 160); });
      var word = cleanText(parts[0], 48);
      if (!word) return;
      var k = word.toLowerCase();
      if (seen[k]) return;
      seen[k] = true;
      out.push({ word: word, def: parts[1] || 'Say the word clearly and watch for it in the passage.' });
    });
    return out;
  }

  function splitPassage(rawText) {
    var text = String(rawText || '').replace(/\r\n?/g, '\n').replace(/\s+/g, ' ').trim();
    if (!text) return { sentences: [], tokens: [], wordCount: 0 };
    // Split cleanly into sentences while preserving punctuation.
    var rawSentences = text.match(/[^.!?]+(?:[.!?]+["')\]]*|$)/g) || [text];
    var sentences = [];
    var tokens = [];
    var globalIdx = 0;

    rawSentences.forEach(function (sRaw) {
      var sTrim = sRaw.trim();
      if (!sTrim) return;
      var rawWords = sTrim.split(/\s+/).filter(Boolean);
      var sTokens = [];
      rawWords.forEach(function (w) {
        if (tokens.length >= MAX_WORDS) return;
        var tok = {
          index: globalIdx,
          display: w,
          clean: normalizeWordToken(w),
          sentenceIndex: sentences.length
        };
        tokens.push(tok);
        sTokens.push(tok);
        globalIdx += 1;
      });
      if (sTokens.length) {
        sentences.push({
          index: sentences.length,
          text: sTokens.map(function (t) { return t.display; }).join(' '),
          tokens: sTokens,
          cumulativeWords: tokens.length
        });
      }
    });

    return { sentences: sentences, tokens: tokens, wordCount: tokens.length };
  }

  function computeFluencyMetrics(input) {
    var totalWords = Math.max(0, Number(input && input.totalWords) || 0);
    var lastIdx = input && typeof input.lastWordIndex === 'number' && input.lastWordIndex >= 0
      ? Math.min(totalWords - 1, Math.floor(input.lastWordIndex))
      : totalWords - 1;
    var wordsRead = totalWords > 0 ? Math.max(1, lastIdx + 1) : 0;
    var errorIndices = Array.isArray(input && input.errorIndices) ? input.errorIndices : [];
    var errorsInRange = 0;
    errorIndices.forEach(function (idx) {
      if (typeof idx === 'number' && idx >= 0 && idx < wordsRead) errorsInRange += 1;
    });
    var wordsCorrect = Math.max(0, wordsRead - errorsInRange);
    var elapsedSec = Math.max(0, Number(input && input.elapsedSec) || 0);
    // If the teacher ran the timer (> 0s), compute true WCPM; if untimed (0s), treat as 60s baseline for words correct.
    var wcpm = elapsedSec > 0
      ? Math.round((wordsCorrect / elapsedSec) * 60)
      : wordsCorrect;
    var accuracyPct = wordsRead > 0 ? Math.round((wordsCorrect / wordsRead) * 100) : 0;
    var prosody = input && input.prosody ? input.prosody : {};
    var prosodyScore = (prosody.phrasing ? 1 : 0) + (prosody.punctuation ? 1 : 0) + (prosody.expression ? 1 : 0);
    return {
      totalWords: totalWords,
      wordsRead: wordsRead,
      errors: errorsInRange,
      wordsCorrect: wordsCorrect,
      elapsedSec: elapsedSec,
      wcpm: wcpm,
      accuracyPct: accuracyPct,
      prosodyScore: prosodyScore
    };
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function buildFluencyResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learner);
    var title = cleanText(sum.title || o.title || 'Fluency & Echo Reading', 80);
    var metrics = sum.metrics || computeFluencyMetrics({});
    var gistByLearner = sum.gistByLearner || {};
    var flaggedWords = Array.isArray(sum.flaggedWords) ? sum.flaggedWords : [];
    var now = o.now instanceof Date ? o.now : new Date();
    var started = sum.startedAt || localIso(now);
    var finished = localIso(now);
    var durationS = Math.max(1, Number(metrics.elapsedSec) || 60);
    var baseSessId = 'fluency-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'fluency-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target',
      'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'
    ];
    var lines = [header.join(',')];

    learners.forEach(function (learnerCode, li) {
      var sid = learners.length > 1 ? (baseSessId + '-s' + (li + 1)) : baseSessId;
      var gistOk = gistByLearner[learnerCode] !== false;
      var fluOk = metrics.accuracyPct >= 95;
      var itemN = 0;

      // Item 1: Timed/Choral Fluency Read summary item
      itemN += 1;
      lines.push([
        'alloflow-packet-result/1', sid, packetId, '1', 'fluency-teach', 'practice', learnerCode,
        started, finished, durationS,
        itemN, 'read_along-fluency-01', 'read_along', 'Fluency & Echo Reading', '1',
        title,
        'wcpm:' + metrics.wcpm + ';acc:' + metrics.accuracyPct + '%;prosody:' + metrics.prosodyScore + '/3',
        'words_read:' + metrics.wordsRead + ';miscues:' + metrics.errors,
        fluOk ? '1' : '0', fluOk ? '1' : '0', '1', durationS * 1000,
        'echo_read;wcpm_' + metrics.wcpm + ';prosody_' + metrics.prosodyScore + 'of3', ''
      ].map(csvCell).join(','));

      // Item 2: Gist & Look-Back Comprehension check
      itemN += 1;
      lines.push([
        'alloflow-packet-result/1', sid, packetId, '1', 'fluency-teach', 'practice', learnerCode,
        started, finished, durationS,
        itemN, 'read_along-gist-02', 'read_along', 'Fluency & Echo Reading', '1',
        'Gist & Look-Back', 'main_idea_with_evidence',
        gistOk ? 'got_it' : 'not_yet',
        gistOk ? '1' : '0', gistOk ? '1' : '0', '1', 0,
        'echo_read', ''
      ].map(csvCell).join(','));

      // Items 3+: Flagged tricky words (marked incorrect so Results surfaces exact follow-up words)
      flaggedWords.slice(0, 20).forEach(function (w, wi) {
        itemN += 1;
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'fluency-teach', 'practice', learnerCode,
          started, finished, durationS,
          itemN, 'read_along-word-' + String(wi + 1).padStart(2, '0'), 'read_along', 'Fluency & Echo Reading', '1',
          w, w, 'flagged_tricky',
          '0', '0', '1', 0,
          'flagged_during_echo', ''
        ].map(csvCell).join(','));
      });
    });

    return lines.join('\r\n') + '\r\n';
  }

  function buildFluencyDeskSheetHtml(parsed, previewWords, opts) {
    var o = opts || {};
    var title = cleanText(o.title || 'Fluency & Echo Reading — Desk Sheet', 120);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var p = parsed || { sentences: [], wordCount: 0 };
    var pre = Array.isArray(previewWords) ? previewWords : [];
    var previewHtml = pre.length
      ? '<section class="box"><h2>1. Preview tricky words (I do &rarr; We do)</h2><ul>' +
        pre.map(function (item) {
          return '<li><strong>' + escHtml(item.word) + '</strong> &mdash; ' + escHtml(item.def) + '</li>';
        }).join('') + '</ul></section>'
      : '';
    var rowsHtml = (p.sentences || []).map(function (s, idx) {
      return '<tr><td class="num">' + (idx + 1) + '</td><td>' + escHtml(s.text) + '</td><td class="cum">' + s.cumulativeWords + '</td></tr>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:20px auto;max-width:780px;line-height:1.5}' +
      'h1{font-size:1.35rem;margin:0 0 4px}h2{font-size:1.02rem;margin:0 0 6px}.meta{font-size:.9rem;color:#333;margin:0 0 12px}' +
      '.box{border:1px solid #333;border-radius:8px;padding:10px 12px;margin:0 0 14px;background:#f7faf9}' +
      'table{width:100%;border-collapse:collapse;font-size:.98rem;margin:0 0 14px}th,td{border:1px solid #444;padding:7px 9px;text-align:left;vertical-align:top}' +
      'th{background:#eef3f1}.num{width:2.5rem;text-align:center;font-weight:700}.cum{width:4.5rem;text-align:right;font-weight:700;font-variant-numeric:tabular-nums}' +
      '.rubric{display:grid;grid-template-columns:1fr 1fr;gap:10px}.foot{font-size:.82rem;color:#444;margin-top:12px}@media print{body{margin:10px}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name(s):</strong> ' + escHtml(learners) + ' &nbsp;|&nbsp; <strong>Total words:</strong> ' + p.wordCount + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + '</p>\n' +
      previewHtml +
      '<h2>2. Teacher Copy — Echo Read &amp; 1-Minute Fluency Count</h2>\n' +
      '<table><thead><tr><th class="num">#</th><th>Sentence (Model &rarr; Echo &rarr; Choral / Timed Read)</th><th class="cum">Words</th></tr></thead><tbody>\n' +
      rowsHtml + '\n</tbody></table>\n' +
      '<div class="rubric">' +
      '<div class="box"><h2>3. 60-Second Fluency Score</h2><p>Words read: ______ &minus; Miscues: ______ = <strong>WCPM: ______</strong></p><p>Accuracy: ______ % (Target: 95%+ for independent practice)</p></div>' +
      '<div class="box"><h2>4. Prosody &amp; Gist Check</h2><p>&#9744; Smooth phrasing &nbsp; &#9744; Pauses at punctuation &nbsp; &#9744; Expression</p><p><strong>10-Word Gist + Look-Back:</strong> &#9744; Got it &nbsp; &#9744; Not yet</p></div>' +
      '</div>\n' +
      '<p class="foot">AlloFlow Packets &middot; Offline printable teacher desk sheet &middot; Zero scripts &middot; Code names only.</p>\n' +
      '</body>\n</html>\n';
  }

  function parseHashLearners(hashStr) {
    var m = /(?:^|[#&])learners=([^&]+)/.exec(String(hashStr || ''));
    if (!m) return [];
    var decoded = '';
    try { decoded = decodeURIComponent(m[1]); } catch (_) { return []; }
    var raw = parseLearnerCodes(decoded);
    return (raw.length === 1 && raw[0] === 'SmallGroup' && !/smallgroup/i.test(decoded)) ? [] : raw;
  }

  function downloadBlob(doc, win, filename, text, mime) {
    var blob = new Blob([text], { type: mime });
    var url = win.URL && win.URL.createObjectURL ? win.URL.createObjectURL(blob) : '';
    if (!url) return;
    var a = doc.createElement('a');
    a.href = url;
    a.download = filename;
    doc.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 1500);
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('ft-setup')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var presetSel = $('ft-preset');
    var langSel = $('ft-home-lang');

    // Populate presets
    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom passage (paste or type below)';
    presetSel.appendChild(customOpt);

    // Populate 22 static home languages
    var sb = win.AlloPacketStationBilingual || null;
    function getLangPack(code) {
      if (!code || !sb) return null;
      if (typeof sb.getLanguagePack === 'function') {
        var got = sb.getLanguagePack(code);
        if (got && got.strings) return got;
      }
      return (sb.LANGUAGES && sb.LANGUAGES[code]) || (sb.WORD_SOUND_TEXT_PACKS && sb.WORD_SOUND_TEXT_PACKS[code]) || null;
    }
    if (langSel && sb && Array.isArray(sb.ALL_LANGUAGES)) {
      sb.ALL_LANGUAGES.forEach(function (lc) {
        var pk = getLangPack(lc);
        if (!pk) return;
        var opt = doc.createElement('option');
        opt.value = pk.code || lc;
        opt.textContent = pk.name + (pk.nativeName && pk.nativeName !== pk.name ? ' (' + pk.nativeName + ')' : '');
        langSel.appendChild(opt);
      });
    }

    function updatePassageHint() {
      var parsed = splitPassage($('ft-passage').value);
      var hint = $('ft-passage-hint');
      if (!hint) return;
      if (!parsed.wordCount) {
        hint.textContent = 'Paste or type a passage to split it into sentences for Model & Echo reading.';
      } else {
        hint.textContent = parsed.wordCount + ' words across ' + parsed.sentences.length + (parsed.sentences.length === 1 ? ' sentence.' : ' sentences.');
      }
    }

    function applyPreset(id) {
      var found = PRESETS.find(function (p) { return p.id === id; });
      if (!found) return;
      $('ft-title').value = found.title;
      $('ft-passage').value = found.passage;
      $('ft-preview-words').value = found.preview;
      updatePassageHint();
    }

    presetSel.addEventListener('change', function () {
      if (presetSel.value !== '__custom__') applyPreset(presetSel.value);
    });
    $('ft-passage').addEventListener('input', updatePassageHint);
    applyPreset(PRESETS[0].id);

    var handedLearners = parseHashLearners(win.location && win.location.hash);
    if (handedLearners.length && $('ft-learner')) {
      $('ft-learner').value = handedLearners.join(', ');
      try { if (win.history && win.history.replaceState) win.history.replaceState(null, '', String(win.location.href || '').split('#')[0]); } catch (_) {}
    }

    // Live state
    var state = null;
    var timerHandle = null;
    var lastSummary = null;

    function stopTimer() {
      if (timerHandle) { win.clearInterval(timerHandle); timerHandle = null; }
      if (state) state.timerRunning = false;
    }

    function formatClock(remainingSec) {
      var r = Math.max(0, Math.round(remainingSec));
      var mm = Math.floor(r / 60);
      var ss = r % 60;
      return String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
    }

    function renderBilingualBar(stage) {
      var bar = $('ft-bilingual-bar');
      if (!bar) return;
      var code = langSel ? String(langSel.value || '') : '';
      var pack = getLangPack(code);
      if (!pack || !pack.strings) { bar.hidden = true; bar.textContent = ''; return; }
      var s = pack.strings;
      bar.dir = pack.dir === 'rtl' ? 'rtl' : 'ltr';
      bar.lang = pack.code || code;
      var msg = stage === 'gist' ? (s.check_answer || s.intro || '') : (s.intro || s.directions_heading || '');
      bar.textContent = (pack.nativeName || pack.name) + ' — ' + msg;
      bar.hidden = !msg;
    }

    function collectFlaggedWords() {
      if (!state) return [];
      var seen = Object.create(null);
      var out = [];
      Object.keys(state.flagged).forEach(function (k) {
        if (!state.flagged[k]) return;
        var tok = state.parsed.tokens[Number(k)];
        var w = tok && tok.clean ? tok.clean : (tok ? tok.display : '');
        if (w && !seen[w]) { seen[w] = true; out.push(w); }
      });
      Object.keys(state.errors).forEach(function (k) {
        if (!state.errors[k]) return;
        var tok = state.parsed.tokens[Number(k)];
        var w = tok && tok.clean ? tok.clean : (tok ? tok.display : '');
        if (w && !seen[w]) { seen[w] = true; out.push(w); }
      });
      return out;
    }

    function renderMetricsBox(container, metrics) {
      if (!container) return;
      container.replaceChildren();
      var cards = [
        [String(metrics.wcpm), metrics.elapsedSec > 0 ? 'WCPM' : 'Words correct'],
        [metrics.accuracyPct + '%', 'Accuracy'],
        [metrics.wordsRead + ' / ' + metrics.totalWords, 'Words read'],
        [String(metrics.errors), 'Miscues'],
        [metrics.prosodyScore + ' / 3', 'Prosody']
      ];
      cards.forEach(function (pair) {
        var d = doc.createElement('div');
        d.className = 'ft-metric';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        d.appendChild(st); d.appendChild(sp);
        container.appendChild(d);
      });
    }

    function currentMetrics() {
      if (!state) return computeFluencyMetrics({});
      var errList = Object.keys(state.errors).filter(function (k) { return !!state.errors[k]; }).map(Number);
      return computeFluencyMetrics({
        totalWords: state.parsed.wordCount,
        lastWordIndex: state.lastWordIndex,
        errorIndices: errList,
        elapsedSec: state.elapsedSec,
        prosody: {
          phrasing: !!($('ft-pro-phrasing') && $('ft-pro-phrasing').checked),
          punctuation: !!($('ft-pro-punct') && $('ft-pro-punct').checked),
          expression: !!($('ft-pro-expr') && $('ft-pro-expr').checked)
        }
      });
    }

    function renderEchoStage() {
      var s = state.parsed.sentences[state.sentenceIdx];
      var box = $('ft-sentence-box');
      box.replaceChildren();
      s.tokens.forEach(function (tok) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'ft-word-btn' + (state.flagged[tok.index] ? ' ft-word-flagged' : '');
        btn.setAttribute('aria-pressed', String(!!state.flagged[tok.index]));
        btn.setAttribute('data-token-idx', String(tok.index));
        btn.textContent = tok.display;
        btn.addEventListener('click', function () {
          state.flagged[tok.index] = !state.flagged[tok.index];
          renderEchoStage();
        });
        box.appendChild(btn);
      });

      var tray = $('ft-echo-flagged');
      var list = collectFlaggedWords();
      if (list.length) {
        tray.hidden = false;
        tray.textContent = 'Flagged tricky words (' + list.length + '): ' + list.join(', ');
      } else {
        tray.hidden = true;
        tray.textContent = '';
      }

      $('ft-echo-prev').disabled = state.sentenceIdx <= 0;
      $('ft-echo-next').textContent = state.sentenceIdx + 1 >= state.parsed.sentences.length
        ? 'Move to 60s fluency read (Space)'
        : 'Next sentence (Space)';
    }

    function renderTimedStage() {
      $('ft-clock').textContent = formatClock(60 - state.elapsedSec);
      $('ft-elapsed-label').textContent = 'Elapsed: ' + state.elapsedSec + 's';
      $('ft-timer-toggle').textContent = state.timerRunning ? 'Pause timer (T)' : (state.elapsedSec > 0 && state.elapsedSec < 60 ? 'Resume timer (T)' : 'Start 60s timer (T)');
      $('ft-tap-error').setAttribute('aria-pressed', String(state.tapMode === 'error'));
      $('ft-tap-stop').setAttribute('aria-pressed', String(state.tapMode === 'stop'));

      var box = $('ft-passage-box');
      box.replaceChildren();
      state.parsed.tokens.forEach(function (tok) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        var cls = 'ft-word-btn';
        if (state.errors[tok.index]) cls += ' ft-word-error';
        if (tok.index === state.lastWordIndex && state.lastWordIndex < state.parsed.wordCount - 1) cls += ' ft-word-stop';
        if (tok.index > state.lastWordIndex) cls += ' ft-word-past-stop';
        btn.className = cls;
        btn.setAttribute('aria-pressed', String(!!state.errors[tok.index]));
        btn.setAttribute('data-timed-idx', String(tok.index));
        btn.textContent = tok.display;
        btn.addEventListener('click', function () {
          if (state.tapMode === 'stop') {
            state.lastWordIndex = tok.index;
          } else {
            state.errors[tok.index] = !state.errors[tok.index];
          }
          renderTimedStage();
        });
        box.appendChild(btn);
      });

      renderMetricsBox($('ft-metrics'), currentMetrics());
    }

    function renderGistStage() {
      var ref = $('ft-gist-ref');
      ref.replaceChildren();
      var p = doc.createElement('p');
      var st = doc.createElement('strong');
      st.textContent = 'Look-back passage reference (' + state.title + '):';
      p.appendChild(st);
      ref.appendChild(p);
      var ol = doc.createElement('ol');
      state.parsed.sentences.forEach(function (s) {
        var li = doc.createElement('li');
        li.textContent = s.text;
        ol.appendChild(li);
      });
      ref.appendChild(ol);

      var isMulti = state.learners.length > 1;
      var host = $('ft-group-marks');
      host.replaceChildren();
      host.hidden = !isMulti;
      if (isMulti) {
        state.learners.forEach(function (code) {
          var btn = doc.createElement('button');
          btn.type = 'button';
          btn.className = 'ft-student-chip';
          var ok = state.gistByLearner[code] !== false;
          btn.setAttribute('data-learner-chip', code);
          btn.setAttribute('aria-pressed', String(ok));
          btn.textContent = code + ': ' + (ok ? 'Got gist' : 'Not yet');
          btn.addEventListener('click', function () {
            state.gistByLearner[code] = !(state.gistByLearner[code] !== false);
            renderGistStage();
          });
          host.appendChild(btn);
        });
        $('ft-gist-got').hidden = true;
        $('ft-gist-not').hidden = true;
        $('ft-gist-save-group').hidden = false;
      } else {
        $('ft-gist-got').hidden = false;
        $('ft-gist-not').hidden = false;
        $('ft-gist-save-group').hidden = true;
      }
    }

    function renderLive() {
      if (!state) return;
      $('ft-stage-preview').hidden = state.stage !== 'preview';
      $('ft-stage-echo').hidden = state.stage !== 'echo';
      $('ft-stage-timed').hidden = state.stage !== 'timed';
      $('ft-stage-gist').hidden = state.stage !== 'gist';
      renderBilingualBar(state.stage);

      var sub = $('ft-sub-badge');
      if (state.stage === 'preview') {
        $('ft-stage-badge').textContent = 'Pre-teach · Tricky words';
        sub.textContent = state.previewWords.length + ' words';
        sub.hidden = false;
        $('ft-prompt').textContent = 'My turn, then together: pronounce each tricky word and give its quick meaning before reading.';
        var list = $('ft-preview-list');
        list.replaceChildren();
        state.previewWords.forEach(function (item) {
          var card = doc.createElement('div');
          card.className = 'ft-preview-card';
          var st = doc.createElement('strong'); st.textContent = item.word;
          var sp = doc.createElement('span'); sp.textContent = item.def;
          card.appendChild(st); card.appendChild(sp);
          list.appendChild(card);
        });
      } else if (state.stage === 'echo') {
        $('ft-stage-badge').textContent = 'Step 1 · Model & Echo Read (I do → We do)';
        sub.textContent = 'Sentence ' + (state.sentenceIdx + 1) + ' of ' + state.parsed.sentences.length;
        sub.hidden = false;
        $('ft-prompt').textContent = 'Read the sentence aloud with smooth phrasing while students track, then have the group echo it back together.';
        renderEchoStage();
      } else if (state.stage === 'timed') {
        $('ft-stage-badge').textContent = 'Step 2 · 60s Choral / Partner Fluency Read';
        sub.textContent = state.parsed.wordCount + ' words';
        sub.hidden = false;
        $('ft-prompt').textContent = 'Start the 60-second timer as students read. Tap any miscue word, or switch tap mode to mark the last word read.';
        renderTimedStage();
      } else if (state.stage === 'gist') {
        stopTimer();
        $('ft-stage-badge').textContent = 'Step 3 · Gist & Look-Back Check (You do)';
        sub.textContent = state.learners.length > 1 ? (state.learners.length + ' students') : state.learners[0];
        sub.hidden = false;
        $('ft-prompt').textContent = 'Ask students to state the main idea in about 10 words and point to the sentence number that proves it.';
        renderGistStage();
      }
    }

    function finishSession() {
      stopTimer();
      doc.body.classList.remove('ft-board-mode');
      if ($('ft-board-toggle')) $('ft-board-toggle').setAttribute('aria-pressed', 'false');
      var metrics = currentMetrics();
      var flagged = collectFlaggedWords();
      lastSummary = {
        title: state.title,
        learners: state.learners.slice(),
        startedAt: state.startedAt,
        metrics: metrics,
        gistByLearner: Object.assign({}, state.gistByLearner),
        flaggedWords: flagged,
        parsed: state.parsed,
        previewWords: state.previewWords.slice()
      };

      $('ft-live').hidden = true;
      $('ft-done').hidden = false;
      var gistGot = state.learners.filter(function (c) { return state.gistByLearner[c] !== false; }).length;
      $('ft-done-lead').textContent = 'Finished "' + state.title + '" (' + metrics.wordsRead + ' words read, ' + metrics.accuracyPct + '% accuracy, ' + metrics.wcpm + ' WCPM, gist ' + gistGot + '/' + state.learners.length + ').';
      renderMetricsBox($('ft-done-stats'), metrics);

      if (flagged.length) {
        $('ft-done-flagged-box').hidden = false;
        $('ft-done-flagged-list').textContent = flagged.join(', ');
      } else {
        $('ft-done-flagged-box').hidden = true;
      }
      var handoffWords = flagged.length
        ? flagged
        : state.previewWords.map(function (pw) { return pw.word; }).filter(Boolean);
      var suffix = handoffWords.length ? ('#words=' + encodeURIComponent(handoffWords.join(','))) : '';
      if ($('ft-teach-vocab')) $('ft-teach-vocab').setAttribute('href', 'packets-vocab-teach.html' + suffix);
      if ($('ft-teach-spelling')) $('ft-teach-spelling').setAttribute('href', 'packets-spelling-teach.html' + suffix);
      $('ft-done-status').textContent = '';
    }

    function toggleTimer() {
      if (!state || state.stage !== 'timed') return;
      if (state.timerRunning) {
        stopTimer();
        renderTimedStage();
        return;
      }
      if (state.elapsedSec >= 60) state.elapsedSec = 0;
      state.timerRunning = true;
      timerHandle = win.setInterval(function () {
        if (!state || !state.timerRunning) { stopTimer(); return; }
        state.elapsedSec = Math.min(60, state.elapsedSec + 1);
        if (state.elapsedSec >= 60) stopTimer();
        renderTimedStage();
      }, 1000);
      renderTimedStage();
    }

    $('ft-start').addEventListener('click', function () {
      var parsed = splitPassage($('ft-passage').value);
      if (parsed.wordCount < 5) {
        $('ft-setup-status').textContent = 'Enter a passage with at least 5 words first.';
        return;
      }
      var preview = parsePreviewWords($('ft-preview-words').value);
      var learners = parseLearnerCodes($('ft-learner').value);
      var gistMap = {};
      learners.forEach(function (c) { gistMap[c] = true; });
      if ($('ft-pro-phrasing')) $('ft-pro-phrasing').checked = false;
      if ($('ft-pro-punct')) $('ft-pro-punct').checked = false;
      if ($('ft-pro-expr')) $('ft-pro-expr').checked = false;
      state = {
        title: cleanText($('ft-title').value, 120) || 'Fluency & Echo Reading',
        parsed: parsed,
        previewWords: preview,
        learners: learners,
        startedAt: localIso(),
        stage: preview.length ? 'preview' : 'echo',
        sentenceIdx: 0,
        flagged: Object.create(null),
        errors: Object.create(null),
        lastWordIndex: parsed.wordCount - 1,
        tapMode: 'error',
        elapsedSec: 0,
        timerRunning: false,
        gistByLearner: gistMap
      };
      $('ft-setup-status').textContent = '';
      $('ft-setup').hidden = true;
      $('ft-done').hidden = true;
      $('ft-live').hidden = false;
      renderLive();
    });

    function downloadDeskSheet(parsed, preview, title, statusEl) {
      var p = parsed || splitPassage($('ft-passage').value);
      if (!p.wordCount) {
        if (statusEl) statusEl.textContent = 'Enter a passage first.';
        return;
      }
      var pre = preview || parsePreviewWords($('ft-preview-words').value);
      var html = buildFluencyDeskSheetHtml(p, pre, {
        title: (title || cleanText($('ft-title').value, 100) || 'Fluency & Echo Reading') + ' — Desk Sheet',
        learners: $('ft-learner').value
      });
      var name = 'Packets-fluency-desk-sheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready Echo & Fluency teacher sheet).';
    }
    if ($('ft-print-script')) $('ft-print-script').addEventListener('click', function () { downloadDeskSheet(null, null, '', $('ft-setup-status')); });
    if ($('ft-done-script')) $('ft-done-script').addEventListener('click', function () {
      if (!lastSummary) return;
      downloadDeskSheet(lastSummary.parsed, lastSummary.previewWords, lastSummary.title, $('ft-done-status'));
    });

    $('ft-preview-next').addEventListener('click', function () { if (state) { state.stage = 'echo'; renderLive(); } });
    $('ft-echo-prev').addEventListener('click', function () {
      if (state && state.sentenceIdx > 0) { state.sentenceIdx -= 1; renderLive(); }
    });
    $('ft-echo-next').addEventListener('click', function () {
      if (!state) return;
      if (state.sentenceIdx + 1 < state.parsed.sentences.length) { state.sentenceIdx += 1; }
      else { state.stage = 'timed'; }
      renderLive();
    });
    $('ft-echo-to-timed').addEventListener('click', function () { if (state) { state.stage = 'timed'; renderLive(); } });

    $('ft-timer-toggle').addEventListener('click', toggleTimer);
    $('ft-timer-reset').addEventListener('click', function () {
      if (!state) return;
      stopTimer();
      state.elapsedSec = 0;
      renderTimedStage();
    });
    $('ft-tap-error').addEventListener('click', function () { if (state) { state.tapMode = 'error'; renderTimedStage(); } });
    $('ft-tap-stop').addEventListener('click', function () { if (state) { state.tapMode = 'stop'; renderTimedStage(); } });
    ['ft-pro-phrasing', 'ft-pro-punct', 'ft-pro-expr'].forEach(function (id) {
      if ($(id)) $(id).addEventListener('change', function () { if (state) renderMetricsBox($('ft-metrics'), currentMetrics()); });
    });
    $('ft-timed-next').addEventListener('click', function () { if (state) { stopTimer(); state.stage = 'gist'; renderLive(); } });

    $('ft-gist-got').addEventListener('click', function () {
      if (!state) return;
      state.gistByLearner[state.learners[0]] = true;
      finishSession();
    });
    $('ft-gist-not').addEventListener('click', function () {
      if (!state) return;
      state.gistByLearner[state.learners[0]] = false;
      finishSession();
    });
    $('ft-gist-save-group').addEventListener('click', function () { if (state) finishSession(); });

    $('ft-finish-early').addEventListener('click', function () { if (state) finishSession(); });
    $('ft-cancel').addEventListener('click', function () {
      stopTimer(); doc.body.classList.remove('ft-board-mode');
      $('ft-live').hidden = true; $('ft-setup').hidden = false;
    });
    $('ft-teach-again').addEventListener('click', function () {
      $('ft-done').hidden = true; $('ft-setup').hidden = false;
    });
    $('ft-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('ft-board-mode');
      $('ft-board-toggle').setAttribute('aria-pressed', String(on));
    });

    doc.addEventListener('keydown', function (ev) {
      if ($('ft-live').hidden || !state) return;
      var tag = ev.target && ev.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var k = String(ev.key || '').toLowerCase();
      if (k === 'escape' && doc.body.classList.contains('ft-board-mode')) { ev.preventDefault(); $('ft-board-toggle').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('ft-board-toggle').click(); return; }
      if (k === 't' && state.stage === 'timed') { ev.preventDefault(); toggleTimer(); return; }
      if (k === ' ' || k === 'enter') {
        if (state.stage === 'preview') { ev.preventDefault(); $('ft-preview-next').click(); }
        else if (state.stage === 'echo') { ev.preventDefault(); $('ft-echo-next').click(); }
        else if (state.stage === 'timed') { ev.preventDefault(); $('ft-timed-next').click(); }
      } else if (k === 'g' && state.stage === 'gist' && state.learners.length === 1) {
        ev.preventDefault(); $('ft-gist-got').click();
      } else if (k === 'n' && state.stage === 'gist' && state.learners.length === 1) {
        ev.preventDefault(); $('ft-gist-not').click();
      }
    });

    function currentCsv() {
      return buildFluencyResultCsv(lastSummary, {});
    }

    $('ft-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-fluency-teach-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('ft-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
    });

    $('ft-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-fluency-teach-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).then(function () {
          $('ft-done-status').textContent = 'Sent ' + name + ' to Add up results.';
        }, function () {
          downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
          $('ft-done-status').textContent = 'Saved ' + name + '. Drop it onto packets-results.html.';
        });
      } else {
        downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
        $('ft-done-status').textContent = 'Saved ' + name + '. Drop it onto packets-results.html.';
      }
    });

    $('ft-send-sheets').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-fluency-teach-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).then(function () {
          $('ft-done-status').textContent = 'Opened Google Drive & Sheets delivery for ' + name + '.';
        }, function () {
          downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
          $('ft-done-status').textContent = 'Saved ' + name + '. Import it on packets-drive.html.';
        });
      } else {
        downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
        $('ft-done-status').textContent = 'Saved ' + name + '. Import it on packets-drive.html.';
      }
    });

    if ($('ft-copy-flagged')) {
      $('ft-copy-flagged').addEventListener('click', function () {
        if (!lastSummary || !lastSummary.flaggedWords.length) return;
        var text = lastSummary.flaggedWords.join('\n');
        if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
          win.navigator.clipboard.writeText(text).then(function () {
            $('ft-done-status').textContent = 'Copied ' + lastSummary.flaggedWords.length + ' flagged words.';
          }, function () {
            $('ft-done-status').textContent = 'Flagged words: ' + lastSummary.flaggedWords.join(', ');
          });
        } else {
          $('ft-done-status').textContent = 'Flagged words: ' + lastSummary.flaggedWords.join(', ');
        }
      });
    }
  }

  var api = {
    PRESETS: PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    parsePreviewWords: parsePreviewWords,
    splitPassage: splitPassage,
    computeFluencyMetrics: computeFluencyMetrics,
    buildFluencyResultCsv: buildFluencyResultCsv,
    buildFluencyDeskSheetHtml: buildFluencyDeskSheetHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketFluencyTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
