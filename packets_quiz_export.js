// AlloFlow Packets: Air-Gapped Offline Student Quiz & Printable Paper Quiz Builder (2026-12-13).
// Zero AI, zero accounts, zero Google dependencies, zero network (connect-src 'none').
// Produces:
//   1. Zero-script printable Paper Quiz + Detached Teacher Answer Key (.html, script-src 'none')
//   2. Self-grading Offline Student Quiz (.html) conforming to AlloFlow Packet audit rules
//      (#packet-manifest, var lesson=...; var labels={};, script-src 'sha256-...', connect-src 'none',
//       pure DOM, optional 22-language RTL student banner, built-in student A+ toggle, and
//       24-column alloflow-packet-result/1 CSV export readable by packets-results.html).
(function (root) {
  'use strict';

  var DRAFT_KIND = 'alloflow-quiz-draft/1';

  function studioHelpers() {
    return (root && root.AlloPacketStudioHelpers) ? root.AlloPacketStudioHelpers : null;
  }
  function parseJsonStrict(raw) {
    var sh = studioHelpers();
    if (sh && typeof sh.safeJsonParse === 'function') return sh.safeJsonParse(raw, { throwOnError: true });
    return JSON.parse(String(raw || '').replace(/^\uFEFF/, ''), function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
  }
  function fileWithinLimit(file, maxBytes) {
    var sh = studioHelpers();
    if (sh && typeof sh.isFileWithinLimit === 'function') return sh.isFileWithinLimit(file, maxBytes);
    return !!(file && typeof file.size === 'number' && Number.isFinite(file.size) && file.size >= 0 && file.size <= maxBytes);
  }

  var STARTER_TEMPLATES = [
    {
      id: 'k2_phonics',
      label: 'Grades K–2 · Short & Long Vowels Quick Check',
      title: 'K–2 Phonics & Vowel Check',
      text: [
        'Which word has a long i sound with silent e? | kit | *kite | sit | bit',
        'Which word begins with the digraph /sh/? | cat | sun | *ship | map',
        'Which word rhymes with train? | *rain | run | tree | tap',
        'Write one word that has the same ending sound as "hop".'
      ].join('\n')
    },
    {
      id: 'g35_fractions',
      label: 'Grades 3–5 · Equivalent & Comparing Fractions',
      title: 'Grades 3–5 Fractions Exit Ticket',
      text: [
        'Which fraction is equivalent to 1/2? | 2/5 | *3/6 | 2/3 | 3/8',
        'Which fraction is greater than 1/2? | 2/6 | 3/8 | *5/8 | 1/4',
        'Which fraction equals 1 whole? | 3/4 | 5/6 | *4/4 | 1/4',
        'Explain how you know 2/3 is greater than 2/5.'
      ].join('\n')
    },
    {
      id: 'g36_morphology',
      label: 'Grades 3–6 · Academic Vocabulary & Morphemes',
      title: 'Grades 3–6 Morphology & Vocabulary Check',
      text: [
        'What does the prefix "re-" mean in the word "rebuild"? | not | *again | before | under',
        'In "unpredictable", what is the base/root word? | un | *predict | able | table',
        'What does the prefix "pre-" mean in "preview"? | *before | after | without | full of',
        'Use the word "transport" or "habitat" in a complete sentence.'
      ].join('\n')
    },
    {
      id: 'g68_equations',
      label: 'Grades 6–8 · One- & Two-Step Linear Equations',
      title: 'Grades 6–8 Equations Quick Check',
      text: [
        'Solve for x: x + 9 = 24 | 13 | *15 | 16 | 33',
        'Solve for n: 3n = 27 | 6 | 8 | *9 | 24',
        'Solve for x: 2x + 5 = 17 | 4 | *6 | 11 | 12',
        'Explain the first inverse operation you would use to solve 4x - 3 = 13.'
      ].join('\n')
    }
  ];

  function cleanPipeText(str, maxLen) {
    return String(str == null ? '' : str)
      .replace(/\|/g, ' - ')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen || 300);
  }

  function escHtml(v) {
    var sh = studioHelpers();
    if (sh && typeof sh.escHtml === 'function') return sh.escHtml(v);
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(String(str || ''));
    var s = unescape(encodeURIComponent(String(str || '')));
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }

  function safeJsonForScriptTag(obj) {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  function parseFormLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var items = [];
    for (var i = 0; i < lines.length && items.length < 60; i++) {
      var parts = lines[i].split('|').map(function (s) { return s.trim(); }).filter(Boolean);
      if (!parts.length) continue;
      var prompt = parts[0].slice(0, 500);
      if (parts.length === 1) {
        items.push({ type: 'short', prompt: prompt, points: 1 });
        continue;
      }
      var options = [], correct = '';
      for (var j = 1; j < parts.length && options.length < 12; j++) {
        var opt = parts[j];
        if (opt.charAt(0) === '*') {
          opt = opt.slice(1).trim();
          if (opt) correct = opt;
        }
        if (opt) options.push(opt.slice(0, 200));
      }
      if (options.length >= 2) {
        var entry = { type: 'mc', prompt: prompt, options: options, points: 1 };
        if (correct) entry.correct = correct;
        items.push(entry);
      } else {
        items.push({ type: 'short', prompt: prompt, points: 1 });
      }
    }
    return items;
  }

  function parseFormDraftHash(hashStr) {
    var raw = String(hashStr || '').replace(/^#/, '');
    if (!raw || raw.indexOf('form-lines=') < 0) return null;
    try {
      var params = new URLSearchParams(raw);
      var title = cleanPipeText(params.get('form-title') || 'Packets Quick Check', 120) || 'Packets Quick Check';
      var linesText = String(params.get('form-lines') || '').trim().slice(0, 12000);
      if (!linesText) return null;
      var items = parseFormLines(linesText);
      if (!items.length) return null;
      return { title: title, text: linesText, items: items };
    } catch (_) {
      return null;
    }
  }

  function summarizeFormDraft(text) {
    var items = parseFormLines(text);
    var mcCount = 0;
    var shortCount = 0;
    var autoGradedCount = 0;
    var missingKeyLines = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.type === 'mc') {
        mcCount += 1;
        if (it.correct) autoGradedCount += 1;
        else missingKeyLines.push(i + 1);
      } else {
        shortCount += 1;
      }
    }
    var message = '';
    if (!items.length) {
      message = 'Enter one question per line above (or import from a saved Packet .html).';
    } else {
      var parts = [];
      if (mcCount) parts.push(mcCount + ' multiple-choice (' + autoGradedCount + ' auto-graded)');
      if (shortCount) parts.push(shortCount + ' short-answer');
      message = items.length + ' question' + (items.length === 1 ? '' : 's') + ' ready: ' + parts.join(', ') + '.';
      if (missingKeyLines.length) {
        message += ' Tip: mark the right choice with a leading * on question' + (missingKeyLines.length === 1 ? ' #' : 's #') + missingKeyLines.join(', #') + ' for auto-grading.';
      }
    }
    return {
      total: items.length,
      mcCount: mcCount,
      shortCount: shortCount,
      autoGradedCount: autoGradedCount,
      missingKeyLines: missingKeyLines,
      message: message
    };
  }

  function resolveHomeBanner(homeLang, stationBilingual) {
    var code = cleanPipeText(homeLang, 16).toLowerCase();
    if (!code || code === 'en' || !stationBilingual) return null;
    var pack = typeof stationBilingual.getLanguagePack === 'function'
      ? stationBilingual.getLanguagePack(code)
      : (stationBilingual.LANGUAGES && stationBilingual.LANGUAGES[code]) || null;
    if (!pack) return null;
    var s = pack.strings || {};
    var text = s.intro || s.directions_heading || '';
    var badge = s.offline_badge || '';
    if (!text && !badge) return null;
    return {
      code: pack.code || code,
      name: pack.nativeName || pack.name || code,
      dir: (pack.dir === 'rtl' || !!pack.rtl) ? 'rtl' : 'ltr',
      heading: s.directions_heading || pack.nativeName || pack.name || code,
      text: cleanPipeText(text, 260),
      badge: cleanPipeText(badge, 120)
    };
  }

  function hashSeed32(str) {
    var s = String(str || 'form-b');
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h || 1;
  }

  function shuffleQuizChoices(items, seed) {
    var list = Array.isArray(items) ? items : parseFormLines(items);
    var state = hashSeed32(seed || 'form-b');
    var positions = {};
    function nextRand() {
      state = (state + 0x6D2B79F5) >>> 0;
      var t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return list.map(function (it) {
      if (!it || typeof it !== 'object') return it;
      var copy = Object.assign({}, it);
      if (it.type !== 'mc' || !Array.isArray(it.options) || it.options.length < 2) return copy;
      var arr = it.options.slice();
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(nextRand() * (i + 1));
        var tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      // A short exit ticket can otherwise shuffle to the same letter on every item.
      var answerAt = it.correct ? arr.indexOf(it.correct) : -1;
      if (answerAt >= 0) {
        var used = positions[arr.length] || (positions[arr.length] = arr.map(function () { return 0; }));
        var min = Math.min.apply(null, used);
        var slots = [];
        used.forEach(function (count, pos) { if (count === min) slots.push(pos); });
        var target = slots[Math.floor(nextRand() * slots.length)];
        used[target]++;
        arr.splice(target, 0, arr.splice(answerAt, 1)[0]);
      }
      if (arr.every(function (v, idx) { return v === it.options[idx]; })) {
        if (answerAt < 0) arr.push(arr.shift());
        else if (arr.length > 2) {
          var first = (target + 1) % arr.length;
          var second = (target + 2) % arr.length;
          var saved = arr[first];
          arr[first] = arr[second];
          arr[second] = saved;
        }
      }
      copy.options = arr;
      return copy;
    });
  }

  function choiceLabelOf(ch) {
    if (typeof ch === 'string' || typeof ch === 'number') return cleanPipeText(ch, 180);
    if (ch && typeof ch === 'object') {
      return cleanPipeText(ch.label || ch.text || ch.word || ch.value || ch.meaning || '', 180);
    }
    return '';
  }

  function choiceValueOf(ch) {
    if (typeof ch === 'string' || typeof ch === 'number') return cleanPipeText(ch, 180);
    if (ch && typeof ch === 'object') {
      return cleanPipeText(ch.value != null ? ch.value : (ch.id != null ? ch.id : (ch.label || ch.text || ch.word || '')), 180);
    }
    return '';
  }

  function extractFormFromPacket(htmlText, verifyCore) {
    var core = verifyCore || (root && root.AlloPacketVerify);
    if (!core || typeof core.readParts !== 'function') {
      return { ok: false, error: 'Packet reader helper is unavailable on this page.' };
    }
    var parsed = core.readParts(String(htmlText || ''));
    if (!parsed || !parsed.ok || !parsed.lesson || !Array.isArray(parsed.lesson.blocks)) {
      return { ok: false, error: 'That file does not look like a saved offline Packets HTML file.' };
    }
    var lesson = parsed.lesson;
    var title = cleanPipeText(lesson.title || lesson.lessonTitle || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var lines = [];
    var seen = Object.create(null);
    var skipped = 0;

    function pushLine(line) {
      if (!line || lines.length >= 60) return;
      var k = line.toLowerCase();
      if (seen[k]) return;
      seen[k] = true;
      lines.push(line);
    }

    function formatMcLine(prompt, rawChoices, answer) {
      var p = cleanPipeText(prompt, 400);
      if (!p) return '';
      var opts = [];
      var ansClean = cleanPipeText(answer, 180).toLowerCase();
      var matched = false;
      for (var i = 0; i < rawChoices.length && opts.length < 10; i++) {
        var c = rawChoices[i];
        var lbl = choiceLabelOf(c);
        var val = choiceValueOf(c);
        if (!lbl) continue;
        var isRight = (c && typeof c === 'object' && (c.correct === true || c.isCorrect === true)) ||
          (ansClean && (lbl.toLowerCase() === ansClean || val.toLowerCase() === ansClean));
        if (isRight && !matched) {
          matched = true;
          opts.push('*' + lbl);
        } else {
          opts.push(lbl);
        }
      }
      if (opts.length >= 2) return p + ' | ' + opts.join(' | ');
      return p;
    }

    for (var b = 0; b < lesson.blocks.length && lines.length < 60; b++) {
      var block = lesson.blocks[b];
      if (!block || !Array.isArray(block.items)) continue;
      var act = String(block.activity || '');
      for (var i = 0; i < block.items.length && lines.length < 60; i++) {
        var it = block.items[i];
        if (!it || typeof it !== 'object') { skipped++; continue; }
        if (Array.isArray(it.blanks) && it.blanks.length) {
          for (var j = 0; j < it.blanks.length && lines.length < 60; j++) {
            var bl = it.blanks[j];
            if (!bl || !Array.isArray(bl.choices) || bl.choices.length < 2) { skipped++; continue; }
            var ctx = cleanPipeText(bl.sentence || bl.context || ('Blank ' + (j + 1) + ' in ' + title), 360);
            var ans = bl.correct != null ? bl.correct : (bl.answer != null ? bl.answer : bl.target);
            pushLine(formatMcLine(ctx, bl.choices, ans));
          }
          continue;
        }
        var rawChoices = Array.isArray(it.choices) ? it.choices
          : (Array.isArray(it.options) ? it.options : null);
        var ansVal = it.answer != null ? it.answer
          : (it.correct != null ? it.correct : (it.target != null ? it.target : ''));
        if (rawChoices && rawChoices.length >= 2) {
          var q = it.prompt || it.question || it.sentence || it.clue || it.stem || '';
          if (!q && act === 'vocab_meaning' && it.word) q = 'What does "' + it.word + '" mean?';
          else if (!q && act === 'vocab_word' && it.meaning) q = 'Which word matches: ' + it.meaning;
          else if (!q && act === 'vocab_blank' && it.sentence) q = it.sentence;
          else if (!q && it.word) q = 'Choose the match for "' + it.word + '"';
          var line = formatMcLine(q, rawChoices, ansVal);
          if (line) pushLine(line);
          else skipped++;
          continue;
        }
        if (/^math_/.test(act) && (it.word || it.prompt || it.problem)) {
          var expr = cleanPipeText(it.word || it.prompt || it.problem, 200);
          if (expr) pushLine('Solve: ' + expr);
          else skipped++;
          continue;
        }
        if (it.prompt || it.question) {
          pushLine(cleanPipeText(it.prompt || it.question, 400));
          continue;
        }
        skipped++;
      }
    }
    if (!lines.length) {
      return { ok: false, error: 'No quiz questions or math items were found inside that packet.' };
    }
    return { ok: true, title: title, lines: lines, text: lines.join('\n'), count: lines.length, skipped: skipped };
  }

  function buildQuizDocx(title, items, opts) {
    var o = opts || {};
    var docxLib = o.docxLib || (root && root.AlloPacketDocx);
    if (!docxLib || typeof docxLib.buildGeneralHandoutDocx !== 'function') {
      return null;
    }
    var rawList = Array.isArray(items) ? items : parseFormLines(items);
    var safeTitle = cleanPipeText(title || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var isFormB = o.shuffleChoices === true || String(o.formLabel || '').toLowerCase() === 'form b';
    var list = isFormB ? shuffleQuizChoices(rawList, o.seed || (safeTitle + '|form-b')) : rawList;
    var displayTitle = isFormB && !/\(form\s*b\)/i.test(safeTitle) ? (safeTitle + ' (Form B)') : safeTitle;
    var slug = safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 44) || 'packets-quiz';
    var qItems = list.slice(0, 60).map(function (it) {
      if (it.type === 'mc' && Array.isArray(it.options) && it.options.length) {
        var ci = it.correct ? it.options.indexOf(it.correct) : -1;
        return {
          prompt: it.prompt,
          choices: it.options.slice(),
          answer: ci >= 0 ? ci : (it.correct || '')
        };
      }
      return {
        prompt: it.prompt,
        writeLines: 2,
        answer: 'Teacher review (short answer)'
      };
    });
    return docxLib.buildGeneralHandoutDocx({
      title: displayTitle,
      subtitle: (isFormB ? 'Form B (shuffled choices) · ' : '') + 'Offline Paper Backup · Zero AI · Code Names Only',
      directions: 'Write your code name at the top. Mark the best choice or write your answer on the lines.',
      homeLanguage: o.homeLang || '',
      answerKeyOn: true,
      sections: [{
        type: 'questions',
        heading: 'Questions (' + qItems.length + ')',
        items: qItems
      }]
    }, {
      filename: slug + (isFormB ? '-form-b' : '') + '-quiz-and-key.docx',
      homeLanguage: o.homeLang || '',
      answerKeyOn: true
    });
  }

  function buildPrintableFormQuizHtml(title, items, opts) {
    var o = opts || {};
    var rawList = Array.isArray(items) ? items : parseFormLines(items);
    var safeTitle = cleanPipeText(title || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var isFormB = o.shuffleChoices === true || String(o.formLabel || '').toLowerCase() === 'form b';
    var list = isFormB ? shuffleQuizChoices(rawList, o.seed || (safeTitle + '|form-b')) : rawList;
    if (isFormB && !/\(form\s*b\)/i.test(safeTitle)) safeTitle += ' (Form B)';
    var d = (o.now instanceof Date) ? o.now : new Date();
    var isoDate = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var letters = 'ABCDEFGHIJKL';
    var banner = resolveHomeBanner(o.homeLang, o.stationBilingual);
    var bannerHtml = banner
      ? ('<div class="lang-box"' + (banner.dir === 'rtl' ? ' dir="rtl"' : '') + ' lang="' + escHtml(banner.code) + '">' +
        '<strong>' + escHtml(banner.heading) + ':</strong> ' + escHtml(banner.text) +
        (banner.badge ? (' <span class="meta">(' + escHtml(banner.badge) + ')</span>') : '') + '</div>\n')
      : '';

    var studentRows = list.map(function (it, idx) {
      if (it.type === 'mc' && Array.isArray(it.options)) {
        var optsHtml = it.options.map(function (opt, oi) {
          var letter = letters.charAt(oi) || String(oi + 1);
          return '<li class="opt"><span class="chk">&#9744;</span> <strong>' + letter + '.</strong> ' + escHtml(opt) + '</li>';
        }).join('');
        return '<li class="q-item"><p class="q-prompt"><strong>' + (idx + 1) + '.</strong> ' + escHtml(it.prompt) + '</p><ul class="opts">' + optsHtml + '</ul></li>';
      }
      return '<li class="q-item"><p class="q-prompt"><strong>' + (idx + 1) + '.</strong> ' + escHtml(it.prompt) + '</p><div class="line"></div><div class="line"></div></li>';
    }).join('\n');

    var keyRows = list.map(function (it, idx) {
      var ansText = 'Teacher review (short answer)';
      if (it.type === 'mc' && Array.isArray(it.options)) {
        if (it.correct) {
          var ci = it.options.indexOf(it.correct);
          var l = ci >= 0 ? (letters.charAt(ci) + '. ') : '';
          ansText = l + it.correct;
        } else {
          ansText = 'No * answer key marked';
        }
      }
      return '<tr><td class="num">' + (idx + 1) + '</td><td>' + escHtml(it.prompt) + '</td><td><strong>' + escHtml(ansText) + '</strong></td></tr>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(safeTitle) + ' — Printable Paper Quiz &amp; Key</title>\n' +
      '<style>@page{size:letter;margin:14mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:18px auto;max-width:760px;line-height:1.45}' +
      'h1{font-size:1.35rem;margin:0 0 6px}h2{font-size:1.15rem;margin:0 0 8px}.meta{font-size:.92rem;color:#333;margin:0 0 14px}' +
      '.lang-box{border:1.5px solid #124e45;border-radius:8px;padding:8px 12px;background:#eef6f3;margin:0 0 14px;font-size:.94rem}' +
      'ol.q-list{list-style:none;padding:0;margin:0}.q-item{margin:0 0 14px;page-break-inside:avoid}.q-prompt{margin:0 0 6px}' +
      'ul.opts{list-style:none;padding:0 0 0 18px;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr));gap:4px 12px}' +
      '.opt{margin:2px 0}.chk{font-size:1.05em}.line{border-bottom:1.5px solid #555;height:24px;margin:4px 0 4px 18px}' +
      '.key-page{page-break-before:always;margin-top:24px;padding-top:14px;border-top:2px dashed #666}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top;font-size:.9rem}' +
      'th{background:#eef3f1}.num{width:2.5rem;text-align:center;font-weight:700}@media print{body{margin:0}.key-page{border-top:none}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>' + escHtml(safeTitle) + '</h1>\n' +
      '<p class="meta"><strong>Code name:</strong> ________________________ &nbsp;&nbsp; <strong>Date:</strong> ____________ &nbsp;&nbsp; <strong>Items:</strong> ' + list.length + '</p>\n' +
      bannerHtml +
      '<ol class="q-list">\n' + studentRows + '\n</ol>\n' +
      '<p class="meta">AlloFlow Packets · Offline printable paper backup · Zero AI · Zero scripts · Code names only.</p>\n' +
      '<section class="key-page">\n' +
      '<h2>Teacher Answer Key — ' + escHtml(safeTitle) + '</h2>\n' +
      '<p class="meta">Generated ' + escHtml(isoDate) + ' · Tear or print page 1 only for students.</p>\n' +
      '<table><thead><tr><th class="num">#</th><th>Question</th><th>Answer</th></tr></thead><tbody>\n' +
      keyRows + '\n</tbody></table>\n' +
      '</section>\n' +
      '</body>\n</html>\n';
  }

  function buildOfflineStudentQuizHtml(title, items, opts) {
    var o = opts || {};
    var rawList = Array.isArray(items) ? items : parseFormLines(items);
    var safeTitle = cleanPipeText(title || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var isFormB = o.shuffleChoices === true || String(o.formLabel || '').toLowerCase() === 'form b';
    var list = isFormB ? shuffleQuizChoices(rawList, o.seed || (safeTitle + '|form-b')) : rawList;
    if (isFormB && !/\(form\s*b\)/i.test(safeTitle)) safeTitle += ' (Form B)';
    var packetId = 'exit-ticket-' + (safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'quiz');
    var banner = resolveHomeBanner(o.homeLang, o.stationBilingual);
    var defaultLearner = cleanCodeName(o.learnerCode || o.defaultLearner || '');
    var qrCrypto = o.qrCrypto || (root && root.AlloPacketQrCrypto);
    if (!qrCrypto && o.qrPublicKey && typeof require === 'function') {
      try { qrCrypto = require('./packets_qr_crypto.js'); } catch (_) {}
    }
    var qrSpec = null;
    if (o.qrPublicKey) {
      if (/^AFSK1[.:]/i.test(String(o.qrPublicKey).trim())) {
        throw new Error('Never embed a private QR secret key (AFSK1...) in a student quiz. Use the public key (AFPK1/AFPK2) or a QR password.');
      }
      if (!qrCrypto || typeof qrCrypto.parsePublicKey !== 'function' || typeof qrCrypto.studentEmbedSource !== 'function') {
        throw new Error('Sealed QR helper (AlloPacketQrCrypto) is required when qrPublicKey is set.');
      }
      qrSpec = qrCrypto.parsePublicKey(String(o.qrPublicKey).trim());
      if (!qrSpec) {
        throw new Error('Invalid teacher QR public key (expected AFPK1... or AFPK2...).');
      }
    }

    var isCheckMode = o.checkMode === true || String(o.mode || '').toLowerCase() === 'check';
    var readAloudOn = o.readAloud === true;
    var quizMode = isCheckMode ? 'check' : 'practice';
    var payload = {
      lessonId: packetId,
      revision: '1',
      title: safeTitle,
      mode: quizMode,
      form: isFormB ? 'offline-quiz-b' : 'offline-quiz',
      defaultLearner: defaultLearner,
      homeBanner: banner,
      blocks: [{
        activity: 'exit_ticket',
        items: list.slice(0, 60).map(function (it, idx) {
          var row = {
            n: idx + 1,
            type: it.type === 'mc' ? 'mc' : 'short',
            prompt: cleanPipeText(it.prompt || '', 500)
          };
          if (it.type === 'mc' && Array.isArray(it.options) && it.options.length) {
            row.choices = it.options.slice(0, 12).map(function (opt) { return cleanPipeText(opt, 200); });
          }
          if (it.correct) row.answer = cleanPipeText(it.correct, 200);
          return row;
        })
      }]
    };
    if (isCheckMode) {
      payload.check = { readAloudAccommodation: readAloudOn };
    }
    if (readAloudOn) {
      payload.readAloud = true;
    }
    if (qrSpec) {
      payload.qr = { k: qrSpec.publicKey, fp: qrSpec.fingerprint };
    }

    var scriptBody = [
      '(function(){',
      '"use strict";',
      'var lesson=' + safeJsonForScriptTag(payload) + ';',
      'var labels={};',
      'var isCheck=lesson.mode==="check";',
      'var list=(lesson.blocks&&lesson.blocks[0]&&Array.isArray(lesson.blocks[0].items))?lesson.blocks[0].items:[];',
      'var startedAt=Date.now();',
      'var tries=0;',
      'var firstCorrect={};',
      'var app=document.getElementById("app");',
      'if(!app)return;',
      'app.replaceChildren();',
      'var top=document.createElement("div");top.className="q-top";',
      'var h1=document.createElement("h1");h1.textContent=lesson.title||"Packets Quick Check";top.appendChild(h1);',
      'var tools=document.createElement("div");tools.className="q-tools";',
      'var szBtn=document.createElement("button");szBtn.type="button";szBtn.className="btn";szBtn.id="q-text-size";szBtn.setAttribute("aria-pressed","false");szBtn.textContent="Larger text (A+)";',
      'szBtn.addEventListener("click",function(){var on=document.body.classList.toggle("q-text-lg");szBtn.setAttribute("aria-pressed",String(on));szBtn.textContent=on?"Normal text (A)":"Larger text (A+)";});',
      'var hcBtn=document.createElement("button");hcBtn.type="button";hcBtn.className="btn";hcBtn.id="q-contrast";hcBtn.setAttribute("aria-pressed","false");hcBtn.textContent="High contrast";',
      'hcBtn.addEventListener("click",function(){var on=document.body.classList.toggle("q-hc");hcBtn.setAttribute("aria-pressed",String(on));hcBtn.textContent=on?"Standard contrast":"High contrast";});',
      'tools.appendChild(szBtn);tools.appendChild(hcBtn);top.appendChild(tools);app.appendChild(top);',
      'var meta=document.createElement("p");meta.className="meta";meta.textContent=isCheck?"Offline check (single submission, no answer hints shown) · Zero AI · Zero account · Zero network.":"Offline self-grading quick check · Zero AI · Zero account · Zero network.";app.appendChild(meta);',
      'if(lesson.homeBanner&&lesson.homeBanner.text){',
      '  var hb=document.createElement("div");hb.className="q-lang";hb.id="q-home-banner";hb.setAttribute("dir",lesson.homeBanner.dir==="rtl"?"rtl":"ltr");hb.setAttribute("lang",lesson.homeBanner.code||"");',
      '  var hst=document.createElement("strong");hst.textContent=(lesson.homeBanner.heading||lesson.homeBanner.name)+": ";hb.appendChild(hst);',
      '  hb.appendChild(document.createTextNode(lesson.homeBanner.text+(lesson.homeBanner.badge?(" ("+lesson.homeBanner.badge+")"):"")));',
      '  app.appendChild(hb);',
      '}',
      'var lf=document.createElement("div");lf.className="field";',
      'var ll=document.createElement("label");ll.setAttribute("for","q-learner");ll.textContent="Your code name (do not type your real name)";',
      'var li=document.createElement("input");li.type="text";li.id="q-learner";li.maxLength=40;li.autocomplete="off";li.spellcheck=false;li.placeholder="e.g., BlueFox";',
      'function cleanCode(t){var s=String(t||"");try{return s.normalize("NFC").replace(new RegExp("[^\\\\p{L}\\\\p{M}\\\\p{N} ._-]+","gu"),"").replace(/\\s+/g," ").trim().slice(0,40).trim();}catch(_){return s.replace(/[^\\w .-]+/g,"").replace(/\\s+/g," ").trim().slice(0,40).trim();}}',
      '(function(){var rawH=String((window.location&&window.location.hash)||"").replace(/^#/,"");var pick="";if(rawH){var m=/(?:^|&)(?:learner|code)=([^&]+)/i.exec(rawH);pick=m?m[1]:(rawH.indexOf("=")<0?rawH:"");if(pick){try{pick=decodeURIComponent(pick.replace(/\\+/g," "));}catch(_){}}}var c=cleanCode(pick||lesson.defaultLearner||"");if(c)li.value=c;})();',
      'lf.appendChild(ll);lf.appendChild(li);app.appendChild(lf);',
      'var progRow=document.createElement("div");progRow.className="q-prog";',
      'var progTxt=document.createElement("span");progTxt.id="q-progress";progTxt.textContent="Answered 0 of "+list.length;',
      'var progBar=document.createElement("progress");progBar.id="q-progress-bar";progBar.max=Math.max(1,list.length);progBar.value=0;',
      'progRow.appendChild(progTxt);progRow.appendChild(progBar);app.appendChild(progRow);',
      'var host=document.createElement("div");host.id="q-list";app.appendChild(host);',
      'var act=document.createElement("div");act.className="actions";',
      'var chkBtn=document.createElement("button");chkBtn.type="button";chkBtn.className="btn btn-primary";chkBtn.id="q-check";chkBtn.textContent=isCheck?"Submit my answers":"Check my answers";',
      'var saveBtn=document.createElement("button");saveBtn.type="button";saveBtn.className="btn";saveBtn.id="q-save";saveBtn.disabled=true;saveBtn.textContent="Save my results (.csv)";',
      qrSpec ? 'var qrBtn=document.createElement("button");qrBtn.type="button";qrBtn.className="btn";qrBtn.id="q-qr";qrBtn.disabled=true;qrBtn.textContent="Show sealed QR code";' : '',
      isCheckMode ? '' : 'var resetBtn=document.createElement("button");resetBtn.type="button";resetBtn.className="btn";resetBtn.id="q-reset";resetBtn.textContent="Start over";',
      'act.appendChild(chkBtn);act.appendChild(saveBtn);' + (qrSpec ? 'act.appendChild(qrBtn);' : '') + (isCheckMode ? '' : 'act.appendChild(resetBtn);') + 'app.appendChild(act);',
      'var statusEl=document.createElement("p");statusEl.id="q-status";statusEl.className="meta";statusEl.setAttribute("role","status");statusEl.setAttribute("aria-live","polite");app.appendChild(statusEl);',
      qrSpec ? 'var qrBox=document.createElement("div");qrBox.id="q-qr-box";qrBox.className="q-qr-box";qrBox.hidden=true;app.appendChild(qrBox);' : '',
      qrSpec ? ('var QR=' + qrCrypto.studentEmbedSource() + ';') : '',
      readAloudOn ? 'function speakLocal(txt){if(!window.speechSynthesis||typeof SpeechSynthesisUtterance!=="function")return;try{var vs=window.speechSynthesis.getVoices()||[];var loc=vs.filter(function(v){return v&&v.localService;});if(vs.length&&!loc.length)return;window.speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(String(txt||"").slice(0,500));if(loc.length){var en=loc.find(function(v){return /^en\\b/i.test(v.lang||"");});u.voice=en||loc[0];}u.rate=0.95;window.speechSynthesis.speak(u);}catch(_){}}' : '',
      'var letters="ABCDEFGHIJKL";',
      'function pad2(n){return String(n).padStart(2,"0");}',
      'function isoLocal(ms){var d=new Date(ms);return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())+"T"+pad2(d.getHours())+":"+pad2(d.getMinutes())+":"+pad2(d.getSeconds());}',
      'function csvCell(v){var s=String(v==null?"":v);if(/^[ \\t\\r\\n]*[=+\\-@|]|^[\\t\\r]/.test(s))s="\'"+s;if(/[",\\r\\n]/.test(s))return "\\""+s.replace(/"/g,"\\"\\"")+"\\"";return s;}',
      'var win=window;',
      'var snapEl=document.getElementById(\'packet-store-snapshot\');',
      'var storeKey="alloflow-take-home:"+(lesson.lessonId||"exit-ticket")+":"+(lesson.revision||"1");',
      'function relaySave(message){if(win.parent&&win.parent!==win){try{win.parent.postMessage(message,\'*\');return true;}catch(_){}}return false;}',
      'var controls=[];',
      'function persistPlace(finished){',
      '  if(!snapEl)return;',
      '  var ans=controls.map(function(c){return c.getValue();});',
      '  var nextIdx=ans.indexOf("");',
      '  if(nextIdx<0)nextIdx=Math.max(0,ans.length-1);',
      '  var payload={index:nextIdx,total:list.length,learner:cleanCode(li.value),answers:ans,finishedAt:finished?Date.now():0};',
      '  relaySave({kind:"alloflow-packet-store",key:storeKey,value:JSON.stringify(payload)});',
      '}',
      'function updateProgress(){var n=0;controls.forEach(function(c){if(c.getValue())n+=1;});progTxt.textContent="Answered "+n+" of "+list.length;progBar.value=n;}',
      'li.addEventListener("input",function(){persistPlace(false);});',
      'list.forEach(function(it,idx){',
      '  var card=document.createElement("article");card.className="q-card";',
      '  var head=document.createElement("div");head.className="q-card-head";',
      '  var p=document.createElement("p");p.className="q-prompt";',
      '  var num=document.createElement("strong");num.textContent=(idx+1)+". ";p.appendChild(num);',
      '  p.appendChild(document.createTextNode(it.prompt));head.appendChild(p);',
      readAloudOn ? '  if(window.speechSynthesis&&typeof SpeechSynthesisUtterance==="function"){var spk=document.createElement("button");spk.type="button";spk.className="btn q-speak";spk.textContent="Read aloud";spk.setAttribute("aria-label","Read question "+(idx+1)+" aloud");spk.addEventListener("click",function(){var chText=(it.type==="mc"&&it.choices&&it.choices.length)?(" Choices: "+it.choices.map(function(o,oi){return (letters.charAt(oi)||String(oi+1))+". "+o;}).join(". ")):"";speakLocal("Question "+(idx+1)+". "+it.prompt+chText);});head.appendChild(spk);}' : '',
      '  card.appendChild(head);',
      '  var fb=document.createElement("p");fb.className="q-fb";fb.hidden=true;',
      '  var getter,setter,resetter,locker;',
      '  if(it.type==="mc"&&it.choices&&it.choices.length){',
      '    var grp=document.createElement("div");grp.className="q-opts";grp.setAttribute("role","radiogroup");grp.setAttribute("aria-label","Question "+(idx+1)+": "+it.prompt);',
      '    var name="q_"+idx;',
      '    it.choices.forEach(function(opt,oi){',
      '      var lbl=document.createElement("label");lbl.className="q-opt";',
      '      var inp=document.createElement("input");inp.type="radio";inp.name=name;inp.value=opt;',
      '      inp.addEventListener("change",function(){updateProgress();persistPlace(false);});',
      '      var sp=document.createElement("span");sp.textContent=(letters.charAt(oi)||String(oi+1))+". "+opt;',
      '      lbl.appendChild(inp);lbl.appendChild(sp);grp.appendChild(lbl);',
      '    });',
      '    card.appendChild(grp);',
      '    getter=function(){var ch=grp.querySelector("input:checked");return ch?ch.value:"";};',
      '    setter=function(v){var t=String(v||"");Array.prototype.forEach.call(grp.querySelectorAll("input"),function(el){el.checked=(t!==""&&el.value===t);});};',
      '    resetter=function(){Array.prototype.forEach.call(grp.querySelectorAll("input"),function(el){el.checked=false;});};',
      '    locker=function(){Array.prototype.forEach.call(grp.querySelectorAll("input"),function(el){el.disabled=true;});};',
      '  }else{',
      '    var inp=document.createElement("input");inp.type="text";inp.className="q-text";inp.maxLength=240;inp.placeholder="Type your answer";inp.setAttribute("aria-label","Question "+(idx+1)+": "+it.prompt);',
      '    inp.addEventListener("input",function(){updateProgress();persistPlace(false);});',
      '    card.appendChild(inp);',
      '    getter=function(){return String(inp.value||"").trim();};',
      '    setter=function(v){inp.value=String(v||"").slice(0,240);};',
      '    resetter=function(){inp.value="";};',
      '    locker=function(){inp.disabled=true;};',
      '  }',
      '  card.appendChild(fb);host.appendChild(card);',
      '  controls.push({item:it,getValue:getter,setValue:setter,reset:resetter,lock:locker,fb:fb});',
      '});',
      'if(snapEl){try{var safeRev=function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;};var snap=JSON.parse(snapEl.textContent||"{}",safeRev);var rawSaved=snap&&snap.items&&snap.items[storeKey];if(typeof rawSaved==="string"&&rawSaved){var sv=JSON.parse(rawSaved,safeRev);if(sv&&typeof sv==="object"){if(!li.value&&typeof sv.learner==="string"){var rc=cleanCode(sv.learner);if(rc)li.value=rc;}if(Array.isArray(sv.answers)){for(var si=0;si<controls.length&&si<sv.answers.length;si++){controls[si].setValue(sv.answers[si]);}}}}}catch(_){}}',
      'updateProgress();',
      'function evaluate(){',
      '  if(isCheck&&tries>0)return;',
      '  tries+=1;',
      '  var scored=0,right=0,answered=0,firstRight=0;',
      '  controls.forEach(function(c,idx){',
      '    var val=c.getValue();',
      '    if(val)answered+=1;',
      '    if(c.item.type==="mc"&&c.item.answer){',
      '      scored+=1;',
      '      var ok=val===c.item.answer;',
      '      if(ok)right+=1;',
      '      if(tries===1)firstCorrect[idx]=ok;',
      '      if(firstCorrect[idx])firstRight+=1;',
      '      c.fb.hidden=false;',
      '      if(isCheck){',
      '        c.fb.className="q-fb q-note";',
      '        c.fb.textContent=val?"Answer recorded.":"No answer selected.";',
      '      }else{',
      '        c.fb.className="q-fb "+(ok?"q-ok":"q-miss");',
      '        c.fb.textContent=ok?"Correct!":(val?"Not quite — try again or review with your teacher.":"Choose an answer above.");',
      '      }',
      '    }else{',
      '      if(tries===1)firstCorrect[idx]=!!val;',
      '      c.fb.hidden=false;',
      '      c.fb.className="q-fb q-note";',
      '      c.fb.textContent=val?"Response recorded for teacher review.":"Type a short response above.";',
      '    }',
      '    if(isCheck&&c.lock)c.lock();',
      '  });',
      '  if(isCheck){',
      '    chkBtn.disabled=true;',
      '    statusEl.textContent="Submitted "+answered+" of "+list.length+" answer(s). Save your results (.csv)"+(lesson.qr?" or show your Sealed QR code":"")+" for your teacher.";',
      '  }else{',
      '    statusEl.textContent=scored?("Checked: "+right+" of "+scored+" auto-graded question(s) right ("+answered+" of "+list.length+" answered)."):("Recorded "+answered+" of "+list.length+" response(s).");',
      '  }',
      '  saveBtn.disabled=false;',
      qrSpec ? '  qrBtn.disabled=false;' : '',
      '  persistPlace(isCheck||(answered===list.length&&list.length>0));',
      '  if(snapEl){var givenN=scored||list.length;var corrN=scored?right:answered;var firstN=scored?firstRight:controls.reduce(function(acc,_,ii){return acc+(firstCorrect[ii]?1:0);},0);relaySave({kind:"alloflow-packet-progress",summary:{codeName:cleanCode(li.value)||"Student",title:lesson.title||"Packets Quick Check",activities:["exit_ticket"],given:givenN,correct:corrN,firstTry:firstN,date:isoLocal(Date.now()).slice(0,10)}});}',
      '}',
      'function buildResultObj(){',
      '  var now=Date.now();',
      '  var code=cleanCode(li.value)||"Student";',
      '  var durMs=Math.max(1000,now-startedAt);',
      '  var sid="quiz-"+String(now).slice(-8);',
      '  var rows=[],doneN=0,firstN=0,retryN=0,missN=0;',
      '  controls.forEach(function(c,idx){',
      '    var val=c.getValue();',
      '    var isScored=c.item.type==="mc"&&!!c.item.answer;',
      '    var ok=isScored?(val===c.item.answer):!!val;',
      '    var ft=!!firstCorrect[idx];',
      '    if(val)doneN+=1;',
      '    if(ok){if(ft)firstN+=1;else retryN+=1;}else missN+=1;',
      '    rows.push({itemId:"exit_ticket-"+pad2(idx+1),activity:"exit_ticket",word:c.item.prompt.slice(0,80),target:c.item.answer||"",responses:val?[val]:[],correct:ok,firstTry:ft,tries:Math.max(1,tries),done:!!val,ms:Math.round(durMs/Math.max(1,controls.length)),flag:ok?"":"review"});',
      '  });',
      '  return {format:"alloflow-packet-result/1",sessionId:sid,lessonTitle:lesson.title||"Packets Quick Check",learner:code,startedLocal:isoLocal(startedAt),finishedLocal:isoLocal(now),durationMs:durMs,packet:{id:lesson.lessonId||"exit-ticket",version:"1",mode:isCheck?"check":"practice",form:lesson.form||"offline-quiz"},summary:{items:controls.length,done:doneN,firstTry:firstN,afterRetry:retryN,missed:missN,practised:0},activityTitles:{exit_ticket:"Quick Check"},items:rows};',
      '}',
      'function buildCsv(){',
      '  var now=Date.now();',
      '  var code=cleanCode(li.value)||"Student";',
      '  var dur=Math.max(1,Math.round((now-startedAt)/1000));',
      '  var sid="quiz-"+String(now).slice(-8);',
      '  var hdr=["format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag"];',
      '  var rows=[hdr.join(",")];',
      '  controls.forEach(function(c,idx){',
      '    var val=c.getValue();',
      '    var isScored=c.item.type==="mc"&&!!c.item.answer;',
      '    var ok=isScored?(val===c.item.answer):!!val;',
      '    rows.push(["alloflow-packet-result/1",sid,lesson.lessonId||"exit-ticket","1",lesson.form||"offline-quiz",isCheck?"check":"practice",code,isoLocal(startedAt),isoLocal(now),dur,idx+1,"exit_ticket-"+pad2(idx+1),"exit_ticket","Quick Check",isScored?"1":"0",c.item.prompt.slice(0,80),c.item.answer||"",val,ok?"1":"0",firstCorrect[idx]?"1":"0",String(Math.max(1,tries)),String(Math.round((dur*1000)/Math.max(1,controls.length))),lesson.readAloud?"offline_quiz;read_aloud":"offline_quiz",ok?"":"review"].map(csvCell).join(","));',
      '  });',
      '  return {code:code,csv:"\\ufeff"+rows.join("\\r\\n")+"\\r\\n"};',
      '}',
      'chkBtn.addEventListener("click",evaluate);',
      isCheckMode ? '' : 'resetBtn.addEventListener("click",function(){',
      isCheckMode ? '' : '  tries=0;firstCorrect={};startedAt=Date.now();',
      isCheckMode ? '' : '  controls.forEach(function(c){c.reset();c.fb.hidden=true;c.fb.textContent="";});',
      isCheckMode ? '' : ('  saveBtn.disabled=true;' + (qrSpec ? 'qrBtn.disabled=true;qrBox.hidden=true;qrBox.replaceChildren();' : '') + 'statusEl.textContent="Cleared answers. Ready to start over.";'),
      isCheckMode ? '' : '  updateProgress();',
      isCheckMode ? '' : '  if(snapEl)relaySave({kind:"alloflow-packet-store",key:storeKey,value:null});',
      isCheckMode ? '' : '});',
      qrSpec ? 'qrBtn.addEventListener("click",function(){if(tries===0)evaluate();try{var resObj=buildResultObj();var sealed=QR.sealResult(resObj,lesson.qr.k);qrBox.replaceChildren();var cap=document.createElement("p");cap.className="meta";cap.textContent="Sealed QR for "+resObj.learner+" (teacher scans on packets-qr.html · key "+lesson.qr.fp+"):";qrBox.appendChild(cap);var img=QR.qrImgEl(document,sealed.code,{label:"Sealed QR result for "+resObj.learner,scale:5});img.id="q-qr-img";img.setAttribute("data-afqr",sealed.code);qrBox.appendChild(img);qrBox.hidden=false;statusEl.textContent="Sealed QR ready for "+resObj.learner+". Show this screen to your teacher to scan.";}catch(e){statusEl.textContent="Could not make a QR code in this browser. Use Save my results (.csv) instead.";}});' : '',
      'saveBtn.addEventListener("click",function(){',
      '  if(tries===0)evaluate();',
      '  var out=buildCsv();',
      '  var safeFile=out.code.replace(/[^A-Za-z0-9._-]+/g,"-").replace(/^-+|-+$/g,"")||"Student";',
      '  var fname="Packets-quiz-"+safeFile+"-"+isoLocal(Date.now()).slice(0,10)+".csv";',
      '  if(relaySave({kind:"alloflow-packet-save",name:fname,text:out.csv,type:"text/csv;charset=utf-8"})){',
      '    statusEl.textContent=snapEl?("Sent CSV results for "+out.code+" to this page to save."):("Sent CSV results for "+out.code+" to your school portal.");',
      '    return;',
      '  }',
      '  var blob=new Blob([out.csv],{type:"text/csv;charset=utf-8"});',
      '  var url=URL.createObjectURL(blob);',
      '  var a=document.createElement("a");a.href=url;a.download=fname;a.hidden=true;',
      '  var okD=false;try{document.body.appendChild(a);a.click();okD=true;}finally{if(a.parentNode)a.parentNode.removeChild(a);setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},okD?10000:0);}',
      '  if(okD)statusEl.textContent="Saved CSV results for "+out.code+". Turn in that file to your teacher.";',
      '});',
      readAloudOn ? 'window.addEventListener("pagehide",function(){try{if(window.speechSynthesis&&typeof window.speechSynthesis.cancel==="function")window.speechSynthesis.cancel();}catch(_){}});' : '',
      readAloudOn ? 'document.addEventListener("keydown",function(e){if(!e||e.repeat||e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==="Escape"){try{if(window.speechSynthesis&&window.speechSynthesis.speaking&&typeof window.speechSynthesis.cancel==="function"){e.preventDefault();window.speechSynthesis.cancel();}}catch(_){}}});' : '',
      '})();'
    ].join('\n');

    var core = o.verifyCore || (root && root.AlloPacketVerify);
    var hashB64 = '';
    var hashHex = '';
    if (core && typeof core.sha256 === 'function') {
      var digest = core.sha256(utf8Bytes(scriptBody));
      if (digest && digest.base64) hashB64 = digest.base64;
      if (digest && digest.hex) hashHex = digest.hex;
    }
    var scriptSrc = hashB64 ? ("'sha256-" + hashB64 + "'") : "'none'";
    var imgSrc = qrSpec ? 'data:' : "'none'";
    var csp = "default-src 'none'; script-src " + scriptSrc + "; style-src 'unsafe-inline'; img-src " + imgSrc + "; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var manifest = {
      kind: 'alloflow-packet-manifest',
      version: 1,
      packet: {
        id: packetId,
        version: '1',
        mode: quizMode,
        title: safeTitle
      },
      csp: csp,
      scriptSha256: hashHex
    };
    if (defaultLearner) manifest.learner = defaultLearner;
    if (qrSpec) manifest.qr = { keyFingerprint: qrSpec.fingerprint, algorithm: 'X25519 + ChaCha20-Poly1305' };
    if (readAloudOn) manifest.speech = { engine: 'speechSynthesis', localOnly: true };
    if (isCheckMode && readAloudOn) manifest.check = { readAloudAccommodation: true };

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(safeTitle) + ' — Offline Student Quiz</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#f8faf9;margin:0;padding:18px;line-height:1.45}' +
      'main{max-width:740px;margin:0 auto;background:#fff;border:2px solid #c6d6d0;border-radius:16px;padding:22px}' +
      '.q-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px}.q-tools{display:flex;flex-wrap:wrap;gap:8px}' +
      'h1{margin:0;font-size:1.45rem;color:#124e45}.meta{margin:0 0 14px;font-size:.9rem;color:#333}' +
      '.q-lang{border-inline-start:4px solid #124e45;background:#eef6f3;border-radius:10px;padding:9px 12px;margin:0 0 14px;font-size:.96rem}' +
      '.q-qr-box{margin-top:14px;padding:14px;border:2px solid #124e45;border-radius:12px;background:#fff;text-align:center}.q-qr-box img{max-width:100%;height:auto;image-rendering:pixelated;border:6px solid #fff}' +
      '.field{margin:0 0 16px}.field label{display:block;font-weight:700;margin-bottom:4px}' +
      '.field input,.q-text{width:100%;max-width:28rem;padding:10px 12px;border:1.5px solid #64748b;border-radius:10px;font:inherit}' +
      '.q-prog{display:flex;align-items:center;gap:10px;margin:0 0 14px;font-size:.92rem;font-weight:600}.q-prog progress{flex:1;height:12px;accent-color:#124e45}' +
      '.q-card{border:1.5px solid #c6d6d0;border-radius:12px;padding:14px;margin:0 0 12px;background:#fcfdfd}' +
      '.q-card-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px}' +
      '.q-prompt{margin:0;font-size:1.05rem;flex:1 1 16rem}.q-speak{min-height:36px;padding:6px 12px;font-size:.88rem}.q-opts{display:grid;gap:6px}' +
      '.q-opt{display:flex;align-items:center;gap:8px;min-height:42px;padding:6px 10px;border:1.5px solid #cbd5e1;border-radius:10px;cursor:pointer;background:#fff}' +
      '.q-fb{margin:8px 0 0;font-weight:700;font-size:.92rem}.q-ok{color:#065f46}.q-miss{color:#991b1b}.q-note{color:#1e3a8a}' +
      '.actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}' +
      '.btn{min-height:44px;padding:10px 16px;border-radius:10px;border:2px solid #124e45;background:#fff;color:#124e45;font:inherit;font-weight:700;cursor:pointer}' +
      '.btn-primary{background:#124e45;color:#fff}.btn:disabled{opacity:.5;cursor:not-allowed}' +
      '.btn:focus-visible,.q-opt:has(input:focus-visible){outline:3px solid #124e45;outline-offset:2px}' +
      'body.q-text-lg{font-size:1.25rem}body.q-text-lg .q-prompt{font-size:1.35rem}body.q-text-lg .q-opt{min-height:52px;padding:10px 14px}' +
      'body.q-hc{background:#000;color:#fff}body.q-hc main,body.q-hc .q-card,body.q-hc .q-opt,body.q-hc .q-lang,body.q-hc .field input,body.q-hc .q-text{background:#000;color:#fff;border-color:#fbbf24}' +
      'body.q-hc h1,body.q-hc .q-ok{color:#fde047}body.q-hc .meta,body.q-hc .q-note{color:#fff}body.q-hc .q-miss{color:#fca5a5}' +
      'body.q-hc .btn{background:#000;color:#fff;border-color:#fbbf24}body.q-hc .btn-primary{background:#fbbf24;color:#000;border-color:#fbbf24}' +
      '@media (forced-colors:active){main,.q-card,.q-opt,.btn,.q-lang{border:2px solid CanvasText}}</style>\n' +
      '</head>\n<body>\n<main id="app"><p>Open this file in a web browser to take this offline quick check.</p></main>\n' +
      '<script type="application/json" id="packet-manifest">' + safeJsonForScriptTag(manifest) + '</script>\n' +
      '<script>' + scriptBody + '</script>\n' +
      '</body>\n</html>\n';
  }

  function cleanCodeName(raw) {
    var s = String(raw == null ? '' : raw).replace(/[\r\n\t]+/g, ' ').trim();
    try {
      s = s.normalize('NFC').replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), '').replace(/\s+/g, ' ').trim();
    } catch (_) {
      s = s.replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim();
    }
    return s.slice(0, 40).trim();
  }

  function parseRosterCodeList(raw) {
    var list = Array.isArray(raw) ? raw : String(raw || '').split(/[\r\n,;]+/);
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < list.length && out.length < 40; i++) {
      var c = cleanCodeName(list[i]);
      if (!c) continue;
      var k = c.toLowerCase();
      if (seen[k]) continue;
      seen[k] = true;
      out.push(c);
    }
    return out;
  }

  function extractCodeNamesFromRoster(rawText) {
    var parsed = null;
    try {
      parsed = parseJsonStrict(String(rawText || ''));
    } catch (_) {
      return { ok: false, error: 'Could not read that file as valid JSON.' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Choose a Class Settings, Google Classroom roster, or saved Packets plan (.json).' };
    }
    if (parsed.kind === 'alloflow-rti-vault/1' || parsed.encrypted === true || parsed.ciphertext) {
      return { ok: false, error: 'That file is passphrase-locked. Unlock it in Make for my class first, then export an unlocked code-name roster.' };
    }
    var rawList = [];
    var source = 'roster';
    if (Array.isArray(parsed.students)) {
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
    var codes = parseRosterCodeList(rawList);
    if (!codes.length) {
      return { ok: false, error: 'No student code names were found inside that JSON file.' };
    }
    return { ok: true, codes: codes, source: source };
  }

  function csvCellSafe(v) {
    var s = String(v == null ? '' : v);
    if (/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(s)) s = "'" + s;
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function buildPersonalizedQuizClassZip(title, items, codesInput, opts) {
    var o = opts || {};
    var zipLib = o.zipLib || (root && root.AlloPacketZip);
    if (!zipLib && typeof require === 'function') {
      try { zipLib = require('./packets_zip.js'); } catch (_) {}
    }
    if (!zipLib || typeof zipLib.create !== 'function') return null;
    var rawList = Array.isArray(items) ? items : parseFormLines(items);
    var codes = parseRosterCodeList(codesInput);
    if (!rawList.length || !codes.length) return null;

    var safeTitle = cleanPipeText(title || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var slug = safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'packets-quiz';
    var alternate = o.alternateForms !== false;
    var baseOpts = {
      homeLang: o.homeLang || '',
      stationBilingual: o.stationBilingual,
      verifyCore: o.verifyCore,
      docxLib: o.docxLib,
      checkMode: o.checkMode === true,
      readAloud: o.readAloud === true,
      qrPublicKey: o.qrPublicKey || '',
      qrCrypto: o.qrCrypto,
      now: o.now
    };

    var zip = zipLib.create();
    var files = [];
    var assignments = [];
    function addEntry(name, data) {
      zip.add(name, data);
      files.push(name);
    }

    var mapRows = ['code_name,form,file_name'];
    codes.forEach(function (code, idx) {
      var isFormB = alternate ? (idx % 2 === 1) : (o.shuffleChoices === true);
      var formTag = isFormB ? 'Form B' : 'Form A';
      var formSlug = isFormB ? 'form-b' : 'form-a';
      var safeCode = code.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || ('student-' + (idx + 1));
      var fileName = 'student-quizzes/' + slug + '__' + safeCode + '__' + formSlug + '.html';
      var html = buildOfflineStudentQuizHtml(safeTitle, rawList, Object.assign({}, baseOpts, {
        shuffleChoices: isFormB,
        learnerCode: code
      }));
      addEntry(fileName, html);
      assignments.push({ code: code, form: formTag, fileName: fileName });
      mapRows.push([code, formTag, fileName].map(csvCellSafe).join(','));
    });

    addEntry('paper-backups/' + slug + '-form-a-paper-and-key.html', buildPrintableFormQuizHtml(safeTitle, rawList, Object.assign({}, baseOpts, { shuffleChoices: false })));
    if (alternate || o.shuffleChoices === true) {
      addEntry('paper-backups/' + slug + '-form-b-paper-and-key.html', buildPrintableFormQuizHtml(safeTitle, rawList, Object.assign({}, baseOpts, { shuffleChoices: true })));
    }
    var docxA = buildQuizDocx(safeTitle, rawList, Object.assign({}, baseOpts, { shuffleChoices: false }));
    if (docxA && docxA.bytes) {
      addEntry('paper-backups/' + slug + '-form-a-editable.docx', docxA.bytes);
    }
    addEntry('TEACHER-ASSIGNMENT-MAP.csv', '\ufeff' + mapRows.join('\r\n') + '\r\n');

    var readme = [
      'AlloFlow Packets — Personalized Class Quiz Pack (Zero PII)',
      '==========================================================',
      'Quiz:            ' + safeTitle,
      'Students:        ' + codes.length + ' (code names pre-filled inside each student file)',
      'Form strategy:   ' + (alternate ? 'Auto-alternating Form A / Form B across students' : (o.shuffleChoices ? 'Form B (shuffled choices)' : 'Form A (standard order)')),
      'Privacy:         Zero AI · Zero accounts · connect-src none · Code names only',
      '',
      'How to distribute:',
      '  - Option 1 (Offline / LMS): Unzip student-quizzes/ and hand each student their matching code-name HTML file.',
      '  - Option 2 (Mode B2 DOMAIN School Portal): Unzip student-quizzes/ and batch-upload up to 40 HTML files at once in your school portal Teacher Console.',
      '  - Option 3 (Paper Backup): Print Form A / Form B paper copies and detached answer keys from paper-backups/.',
      '',
      'Collect returned CSV files (or Portal returns ZIP) and drop them straight onto packets-results.html (Add up results).',
      ''
    ].join('\n');
    addEntry('README-CLASS-QUIZ-PACK.txt', readme);

    return {
      filename: slug + '-class-quiz-pack-' + codes.length + '-students.zip',
      parts: zip.finish(),
      files: files,
      assignments: assignments,
      studentCount: codes.length,
      count: files.length,
      bytes: zip.bytes
    };
  }

  function parseDelimitedTable(text, delim) {
    var rows = [];
    var row = [];
    var cell = '';
    var inQuotes = false;
    var s = String(text || '').replace(/^\uFEFF/, '');
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < s.length && s.charAt(i + 1) === '"') { cell += '"'; i += 1; }
          else inQuotes = false;
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === delim) {
        row.push(cell);
        cell = '';
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && i + 1 < s.length && s.charAt(i + 1) === '\n') i += 1;
        row.push(cell);
        if (row.some(function (c) { return c.trim() !== ''; })) rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
    row.push(cell);
    if (row.some(function (c) { return c.trim() !== ''; })) rows.push(row);
    return rows;
  }

  function formatItemsToPipeText(items) {
    return (Array.isArray(items) ? items : []).slice(0, 60).map(function (it) {
      var prompt = cleanPipeText(it.prompt || '', 500);
      if (!prompt) return '';
      if (it.type === 'mc' && Array.isArray(it.options) && it.options.length >= 2) {
        var matched = false;
        var opts = it.options.slice(0, 12).map(function (opt) {
          var cleanOpt = cleanPipeText(opt, 200);
          if (!matched && it.correct && cleanOpt === cleanPipeText(it.correct, 200)) {
            matched = true;
            return '*' + cleanOpt;
          }
          return cleanOpt;
        }).filter(Boolean);
        return opts.length >= 2 ? (prompt + ' | ' + opts.join(' | ')) : prompt;
      }
      return prompt;
    }).filter(Boolean).join('\n');
  }

  function parseImportedQuizText(rawText) {
    var raw = String(rawText || '').replace(/^\uFEFF/, '').trim();
    if (!raw) return { ok: false, error: 'That file is empty. Choose a CSV, TSV, Aiken (.txt), or pipe-separated quiz file.' };
    if (/\bAFSK1[.:]|\bGOCSPX-|PRIVATE KEY/i.test(raw)) {
      return { ok: false, error: 'Refused file: detected private key or credential text.' };
    }
    var lines = raw.split(/\r?\n/);

    // 1. Aiken format detection (standard textbook/Canvas/Moodle plain text)
    var hasAikenAns = lines.some(function (l) { return /^ANSWER\s*:\s*[A-L](?:\b|[.)])?/i.test(l.trim()); });
    var hasAikenOpt = lines.filter(function (l) { return /^[A-L][.)]\s+\S/.test(l.trim()); }).length >= 2;
    if (hasAikenAns && hasAikenOpt) {
      var aikenItems = [];
      var curPrompt = [];
      var curOpts = [];
      var curMap = Object.create(null);
      var flushAiken = function (ansLetter) {
        var prompt = cleanPipeText(curPrompt.join(' '), 500);
        if (prompt && curOpts.length >= 2) {
          var entry = { type: 'mc', prompt: prompt, options: curOpts.slice(0, 12), points: 1 };
          var key = String(ansLetter || '').toUpperCase();
          if (key && Object.prototype.hasOwnProperty.call(curMap, key)) entry.correct = curMap[key];
          aikenItems.push(entry);
        }
        curPrompt = [];
        curOpts = [];
        curMap = Object.create(null);
      };
      for (var ai = 0; ai < lines.length && aikenItems.length < 60; ai++) {
        var t = lines[ai].trim();
        if (!t) continue;
        var am = /^ANSWER\s*:\s*([A-L])(?:\b|[.)])?/i.exec(t);
        if (am) {
          flushAiken(am[1]);
          continue;
        }
        var om = /^([A-L])[.)]\s+(.+)$/.exec(t);
        if (om && curPrompt.length) {
          var optTxt = cleanPipeText(om[2], 200);
          if (optTxt) {
            curOpts.push(optTxt);
            curMap[om[1].toUpperCase()] = optTxt;
          }
          continue;
        }
        if (curOpts.length) flushAiken('');
        curPrompt.push(t);
      }
      if (curPrompt.length && curOpts.length >= 2 && aikenItems.length < 60) flushAiken('');
      if (aikenItems.length) {
        var aikenText = formatItemsToPipeText(aikenItems);
        return { ok: true, format: 'aiken', items: parseFormLines(aikenText), text: aikenText, count: aikenItems.length };
      }
    }

    // 2. CSV / TSV spreadsheet table detection
    var firstLine = (lines.find(function (l) { return l.trim() !== ''; }) || '');
    var tabCount = (firstLine.match(/\t/g) || []).length;
    var commaCount = (firstLine.match(/,/g) || []).length;
    var pipeCount = (firstLine.match(/\|/g) || []).length;
    if ((tabCount >= 1 || commaCount >= 2) && pipeCount === 0) {
      var delim = tabCount >= commaCount && tabCount >= 1 ? '\t' : ',';
      var table = parseDelimitedTable(raw, delim);
      if (table.length >= 2) {
        var hdr = table[0].map(function (h) { return String(h || '').trim().toLowerCase().replace(/\s+/g, ' '); });
        var qIdx = -1;
        var ansIdx = -1;
        var optCols = [];
        var skipRe = /^(?:#|id|no\.?|num|number|points?|score|type|standard|skill|notes?)$/;
        var qRe = /^(?:question|prompt|stem|item|question text)$/;
        var ansRe = /^(?:answer|correct|correct answer|key|answer key|solution)$/;
        var optRe = /^(?:[a-l]|choice\s*[a-l0-9]+|option\s*[a-l0-9]+|distractor\s*[0-9]+|alt\s*[0-9]+)$/;
        for (var hi = 0; hi < hdr.length; hi++) {
          var h = hdr[hi];
          if (qIdx < 0 && qRe.test(h)) { qIdx = hi; continue; }
          if (ansIdx < 0 && ansRe.test(h)) { ansIdx = hi; continue; }
          if (optRe.test(h)) { optCols.push(hi); continue; }
        }
        var hasHeader = qIdx >= 0 || ansIdx >= 0 || optCols.length >= 2;
        if (hasHeader) {
          if (qIdx < 0) qIdx = 0;
          if (!optCols.length) {
            for (var ci = 0; ci < hdr.length; ci++) {
              if (ci !== qIdx && ci !== ansIdx && !skipRe.test(hdr[ci])) optCols.push(ci);
            }
          }
          var csvItems = [];
          var letters = 'ABCDEFGHIJKL';
          for (var ri = 1; ri < table.length && csvItems.length < 60; ri++) {
            var r = table[ri];
            var prompt = cleanPipeText(r[qIdx] || '', 500);
            if (!prompt) continue;
            var opts = [];
            var explicitCorrect = '';
            for (var oi = 0; oi < optCols.length && opts.length < 12; oi++) {
              var rawOpt = String(r[optCols[oi]] || '').trim();
              if (!rawOpt) continue;
              if (rawOpt.charAt(0) === '*') {
                rawOpt = rawOpt.slice(1).trim();
                var cleanStar = cleanPipeText(rawOpt, 200);
                if (cleanStar) { explicitCorrect = cleanStar; opts.push(cleanStar); }
              } else {
                var cleanO = cleanPipeText(rawOpt, 200);
                if (cleanO) opts.push(cleanO);
              }
            }
            if (opts.length >= 2) {
              var correct = explicitCorrect;
              if (!correct && ansIdx >= 0) {
                var ansRaw = cleanPipeText(r[ansIdx] || '', 200);
                if (ansRaw) {
                  var ansLow = ansRaw.toLowerCase();
                  var exact = opts.find(function (o) { return o.toLowerCase() === ansLow; });
                  if (exact) {
                    correct = exact;
                  } else {
                    var lm = /^([A-L])[.)]?$/i.exec(ansRaw);
                    var liIdx = lm ? letters.indexOf(lm[1].toUpperCase()) : -1;
                    if (liIdx >= 0 && liIdx < opts.length) {
                      correct = opts[liIdx];
                    } else if (/^[1-9][0-2]?$/.test(ansRaw)) {
                      var numIdx = Number(ansRaw) - 1;
                      if (numIdx >= 0 && numIdx < opts.length) correct = opts[numIdx];
                    }
                  }
                }
              }
              var rowObj = { type: 'mc', prompt: prompt, options: opts, points: 1 };
              if (correct) rowObj.correct = correct;
              csvItems.push(rowObj);
            } else {
              csvItems.push({ type: 'short', prompt: prompt, points: 1 });
            }
          }
          if (csvItems.length) {
            var csvText = formatItemsToPipeText(csvItems);
            return { ok: true, format: delim === '\t' ? 'tsv' : 'csv', items: parseFormLines(csvText), text: csvText, count: csvItems.length };
          }
        }
      }
    }

    // 3. Native pipe-separated format fallback
    var pipeItems = parseFormLines(raw);
    if (!pipeItems.length) {
      return { ok: false, error: 'Could not find quiz questions in that file. Supported: CSV/TSV with Question/A/B/C/Answer headers, Aiken (.txt), or pipe-separated lines.' };
    }
    var pipeText = formatItemsToPipeText(pipeItems);
    return { ok: true, format: 'pipe', items: pipeItems, text: pipeText, count: pipeItems.length };
  }

  function exportQuizAsAiken(itemsInput) {
    var list = Array.isArray(itemsInput) ? itemsInput : parseFormLines(itemsInput);
    var letters = 'ABCDEFGHIJKL';
    var blocks = [];
    var skipped = 0;
    list.slice(0, 60).forEach(function (it) {
      if (!it || it.type !== 'mc' || !Array.isArray(it.options) || it.options.length < 2) {
        skipped += 1;
        return;
      }
      var lines = [cleanPipeText(it.prompt || '', 500)];
      var ansLetter = 'A';
      it.options.slice(0, 12).forEach(function (opt, idx) {
        var letter = letters.charAt(idx) || String(idx + 1);
        var cleanO = cleanPipeText(opt, 200);
        lines.push(letter + '. ' + cleanO);
        if (it.correct && cleanO === cleanPipeText(it.correct, 200)) ansLetter = letter;
      });
      lines.push('ANSWER: ' + ansLetter);
      blocks.push(lines.join('\n'));
    });
    return {
      text: blocks.length ? (blocks.join('\n\n') + '\n') : '',
      exportedCount: blocks.length,
      skippedShortCount: skipped
    };
  }

  function exportQuizAsCsv(itemsInput) {
    var list = Array.isArray(itemsInput) ? itemsInput : parseFormLines(itemsInput);
    var maxOpts = 4;
    list.slice(0, 60).forEach(function (it) {
      if (it && it.type === 'mc' && Array.isArray(it.options) && it.options.length > maxOpts) {
        maxOpts = Math.min(12, it.options.length);
      }
    });
    var letters = 'ABCDEFGHIJKL';
    var header = ['Question'];
    for (var i = 0; i < maxOpts; i++) header.push('Choice ' + (letters.charAt(i) || String(i + 1)));
    header.push('Answer');
    var rows = [header.map(csvCellSafe).join(',')];
    list.slice(0, 60).forEach(function (it) {
      var row = [cleanPipeText(it.prompt || '', 500)];
      var ansCell = '';
      if (it.type === 'mc' && Array.isArray(it.options)) {
        for (var j = 0; j < maxOpts; j++) {
          var opt = j < it.options.length ? cleanPipeText(it.options[j], 200) : '';
          row.push(opt);
          if (it.correct && opt && opt === cleanPipeText(it.correct, 200)) ansCell = letters.charAt(j) || opt;
        }
      } else {
        for (var k = 0; k < maxOpts; k++) row.push('');
      }
      row.push(ansCell);
      rows.push(row.map(csvCellSafe).join(','));
    });
    return '\ufeff' + rows.join('\r\n') + '\r\n';
  }

  function buildQuizDraftObject(opts) {
    var o = opts || {};
    return {
      kind: DRAFT_KIND,
      version: 1,
      title: cleanPipeText(o.title || 'Packets Quick Check', 120) || 'Packets Quick Check',
      homeLang: cleanPipeText(o.homeLang || '', 16).toLowerCase(),
      shuffleChoices: !!o.shuffleChoices,
      checkMode: !!o.checkMode,
      readAloud: !!o.readAloud,
      text: String(o.text || '').trim().slice(0, 12000)
    };
  }

  function parseQuizDraftFile(rawText) {
    var parsed = null;
    try {
      parsed = parseJsonStrict(String(rawText || ''));
    } catch (_) {
      return { ok: false, error: 'Could not read that file as valid JSON.' };
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || parsed.kind !== DRAFT_KIND || typeof parsed.text !== 'string') {
      return { ok: false, error: 'Choose a saved AlloFlow Quiz Draft (.json) file.' };
    }
    var draft = buildQuizDraftObject(parsed);
    var items = parseFormLines(draft.text);
    if (!items.length) {
      return { ok: false, error: 'That quiz draft contains no questions.' };
    }
    draft.itemsCount = items.length;
    return { ok: true, draft: draft };
  }

  function resolveQrPublicKeyAsync(opts) {
    var o = opts || {};
    var pub = String(o.qrPublicKey || o.publicKey || '').trim();
    var pass = String(o.qrPassword || o.password || '').trim();
    if (!pub && !pass) return Promise.resolve({ ok: true, qrPublicKey: '', publicKey: '' });
    if (/^AFSK1[.:]/i.test(pub) || /^AFSK1[.:]/i.test(pass)) {
      return Promise.resolve({ ok: false, error: 'Never paste a private secret key (AFSK1...) here. Use a QR password or public key (AFPK1/AFPK2).' });
    }
    var qrCrypto = o.qrCrypto || (root && root.AlloPacketQrCrypto);
    if (!qrCrypto) return Promise.resolve({ ok: false, error: 'Sealed QR crypto helper is unavailable on this page.' });
    if (pub) {
      var parsed = qrCrypto.parsePublicKey(pub);
      if (!parsed) return Promise.resolve({ ok: false, error: 'Invalid teacher QR public key (expected AFPK1... or AFPK2...).' });
      return Promise.resolve({ ok: true, qrPublicKey: parsed.publicKey, publicKey: parsed.publicKey, fingerprint: parsed.fingerprint });
    }
    var chk = qrCrypto.checkPassword ? qrCrypto.checkPassword(pass) : { ok: pass.length >= 8 };
    if (!chk.ok) {
      return Promise.resolve({ ok: false, error: chk.message || 'Use a QR password of at least 8 characters (or leave blank to skip Sealed QR).' });
    }
    return qrCrypto.keyFromPassword(pass).then(function (k) {
      return { ok: true, qrPublicKey: k.publicKey, publicKey: k.publicKey, fingerprint: k.fingerprint };
    }, function () {
      return { ok: false, error: 'Could not derive Sealed QR key in this browser.' };
    });
  }

  function buildQuizClassroomZip(title, items, opts) {
    var o = opts || {};
    var zipLib = o.zipLib || (root && root.AlloPacketZip);
    if (!zipLib && typeof require === 'function') {
      try { zipLib = require('./packets_zip.js'); } catch (_) {}
    }
    if (!zipLib || typeof zipLib.create !== 'function') return null;
    var rawList = Array.isArray(items) ? items : parseFormLines(items);
    if (!rawList.length) return null;
    var safeTitle = cleanPipeText(title || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var slug = safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 44) || 'packets-quiz';
    var baseOpts = {
      homeLang: o.homeLang || '',
      stationBilingual: o.stationBilingual,
      verifyCore: o.verifyCore,
      docxLib: o.docxLib,
      checkMode: o.checkMode === true,
      readAloud: o.readAloud === true,
      qrPublicKey: o.qrPublicKey || '',
      qrCrypto: o.qrCrypto,
      now: o.now
    };

    var formAOpts = Object.assign({}, baseOpts, { shuffleChoices: false });
    var formBOpts = Object.assign({}, baseOpts, { shuffleChoices: true });
    var studentA = buildOfflineStudentQuizHtml(safeTitle, rawList, formAOpts);
    var studentB = buildOfflineStudentQuizHtml(safeTitle, rawList, formBOpts);
    var paperA = buildPrintableFormQuizHtml(safeTitle, rawList, formAOpts);
    var paperB = buildPrintableFormQuizHtml(safeTitle, rawList, formBOpts);
    var docxA = buildQuizDocx(safeTitle, rawList, formAOpts);

    var letters = 'ABCDEFGHIJKL';
    var listB = shuffleQuizChoices(rawList, o.seed || (safeTitle + '|form-b'));
    var readmeLines = [
      'AlloFlow Packets — Classroom Quiz Kit (Form A + Form B + Paper + Word)',
      '======================================================================',
      'Title:      ' + safeTitle,
      'Questions:  ' + rawList.length,
      'Privacy:    Zero AI · Zero accounts · Code names only · connect-src none',
      '',
      'Included files:',
      '  1. ' + slug + '-form-a-student-quiz.html  (Offline self-grading digital quiz, Form A)',
      '  2. ' + slug + '-form-b-student-quiz.html  (Offline self-grading digital quiz, Form B shuffled choices)',
      '  3. ' + slug + '-form-a-paper-and-key.html (Printable zero-script paper backup + detached key, Form A)',
      '  4. ' + slug + '-form-b-paper-and-key.html (Printable zero-script paper backup + detached key, Form B)'
    ];
    if (docxA && docxA.bytes) {
      readmeLines.push('  5. ' + slug + '-form-a-editable.docx      (Editable Word / Google Docs quiz + answer key, Form A)');
    }
    readmeLines.push('', 'Quick Answer Key Summary (Form A -> Form B):');
    rawList.forEach(function (it, idx) {
      if (it.type === 'mc' && Array.isArray(it.options) && it.correct) {
        var idxA = it.options.indexOf(it.correct);
        var bItem = listB[idx];
        var idxB = bItem && Array.isArray(bItem.options) ? bItem.options.indexOf(it.correct) : -1;
        readmeLines.push('  Q' + (idx + 1) + ': Form A=' + (idxA >= 0 ? letters.charAt(idxA) : '?') + ' / Form B=' + (idxB >= 0 ? letters.charAt(idxB) : '?') + ' (' + it.correct + ')');
      } else {
        readmeLines.push('  Q' + (idx + 1) + ': Teacher review (short answer)');
      }
    });
    readmeLines.push('', 'Import student Results CSV files into packets-results.html (Add up results).', '');

    var zip = zipLib.create();
    var files = [];
    function addFile(name, data) {
      zip.add(name, data);
      files.push(name);
    }
    addFile(slug + '-form-a-student-quiz.html', studentA);
    addFile(slug + '-form-b-student-quiz.html', studentB);
    addFile(slug + '-form-a-paper-and-key.html', paperA);
    addFile(slug + '-form-b-paper-and-key.html', paperB);
    if (docxA && docxA.bytes) addFile(slug + '-form-a-editable.docx', docxA.bytes);
    addFile('README-TEACHER.txt', readmeLines.join('\n'));

    return {
      filename: slug + '-classroom-quiz-kit.zip',
      parts: zip.finish(),
      files: files,
      count: files.length,
      bytes: zip.bytes
    };
  }

  function downloadBlob(doc, win, fileName, text, mime) {
    var blobParts = Array.isArray(text) ? text : [text];
    var resolvedMime = mime || 'text/html;charset=utf-8';
    var B = win && typeof win.Blob === 'function' ? win.Blob : (typeof Blob === 'function' ? Blob : null);
    var sh = studioHelpers();
    if (sh && typeof sh.downloadBlob === 'function' && B && win && win.URL && typeof win.URL.createObjectURL === 'function') {
      return sh.downloadBlob(doc, win, fileName, new B(blobParts, { type: resolvedMime }), resolvedMime, { revokeMs: 15000 });
    }
    var url = win.URL && typeof win.URL.createObjectURL === 'function'
      ? win.URL.createObjectURL(new win.Blob(blobParts, { type: resolvedMime })) : '';
    if (!url) return false;
    var a = doc.createElement('a');
    a.href = url;
    a.download = fileName;
    a.hidden = true;
    var okD = false;
    try {
      doc.body.appendChild(a);
      a.click();
      okD = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
    }
    return true;
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('qe-items')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var langSel = $('qe-home-lang');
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

    var tplSel = $('qe-template');
    if (tplSel) {
      STARTER_TEMPLATES.forEach(function (tpl) {
        var opt = doc.createElement('option');
        opt.value = tpl.id;
        opt.textContent = tpl.label;
        tplSel.appendChild(opt);
      });
      tplSel.addEventListener('change', function () {
        var found = STARTER_TEMPLATES.find(function (t) { return t.id === tplSel.value; });
        if (!found) return;
        $('qe-title').value = found.title;
        $('qe-items').value = found.text;
        updateHint();
        $('qe-status').textContent = 'Loaded starter template "' + found.title + '". Edit any question or download right away.';
      });
    }

    function updateHint() {
      var sum = summarizeFormDraft($('qe-items').value);
      $('qe-parse-hint').textContent = sum.message;
    }
    $('qe-items').addEventListener('input', updateHint);

    if (win.location && win.location.hash && win.location.hash.indexOf('form-lines=') >= 0) {
      var draft = parseFormDraftHash(win.location.hash);
      try { win.history.replaceState(null, '', win.location.pathname + (win.location.search || '')); } catch (_) {}
      if (draft) {
        $('qe-title').value = draft.title;
        $('qe-items').value = draft.text;
        $('qe-status').textContent = 'Loaded ' + draft.items.length + ' question(s) ("' + draft.title + '"). Download as an offline student quiz or printable paper backup below.';
      }
    }
    updateHint();

    function getDraftOpts() {
      var title = ($('qe-title').value || '').trim() || 'Packets Quick Check';
      var shuffle = !!($('qe-shuffle') && $('qe-shuffle').checked);
      var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 44) || 'packets-quiz';
      return {
        title: title,
        shuffleChoices: shuffle,
        checkMode: !!($('qe-check-mode') && $('qe-check-mode').checked),
        readAloud: !!($('qe-read-aloud') && $('qe-read-aloud').checked),
        slug: slug + (shuffle ? '-form-b' : ''),
        homeLang: langSel ? langSel.value : '',
        stationBilingual: win.AlloPacketStationBilingual,
        verifyCore: win.AlloPacketVerify,
        docxLib: win.AlloPacketDocx,
        qrCrypto: win.AlloPacketQrCrypto,
        qrPassword: $('qe-qr-pass') ? $('qe-qr-pass').value : '',
        qrPublicKey: $('qe-qr-pub') ? $('qe-qr-pub').value : ''
      };
    }

    function withResolvedQr(cb) {
      var o = getDraftOpts();
      var pub = String(o.qrPublicKey || '').trim();
      var pass = String(o.qrPassword || '').trim();
      if (!pub && !pass) {
        o.qrPublicKey = '';
        cb(o);
        return;
      }
      if (/^AFSK1[.:]/i.test(pub) || /^AFSK1[.:]/i.test(pass)) {
        $('qe-status').textContent = 'Never paste a private secret key (AFSK1...) here. Use a QR password or public key (AFPK1/AFPK2).';
        return;
      }
      if (pub) {
        var qrCrypto = o.qrCrypto || (root && root.AlloPacketQrCrypto);
        var parsed = qrCrypto && typeof qrCrypto.parsePublicKey === 'function' ? qrCrypto.parsePublicKey(pub) : null;
        if (!parsed) {
          $('qe-status').textContent = 'Invalid teacher QR public key (expected AFPK1... or AFPK2...).';
          return;
        }
        o.qrPublicKey = parsed.publicKey;
        cb(o);
        return;
      }
      resolveQrPublicKeyAsync({
        qrPassword: pass,
        qrPublicKey: '',
        qrCrypto: o.qrCrypto
      }).then(function (qrRes) {
        if (!qrRes.ok) {
          $('qe-status').textContent = qrRes.error || 'Check Sealed QR password or public key.';
          return;
        }
        o.qrPublicKey = qrRes.qrPublicKey || '';
        cb(o);
      });
    }

    function buildCurrentOfflineQuizFile(extraOpts) {
      var items = parseFormLines($('qe-items').value);
      if (!items.length) return null;
      var o = extraOpts || getDraftOpts();
      var html = buildOfflineStudentQuizHtml(o.title, items, o);
      var fname = o.slug + '-offline-student-quiz.html';
      return { name: fname, html: html, bytes: utf8Bytes(html), itemsCount: items.length, shuffleChoices: o.shuffleChoices, sealedQr: !!o.qrPublicKey };
    }

    if ($('qe-import-bank') && $('qe-bank-file')) {
      $('qe-import-bank').addEventListener('click', function () { $('qe-bank-file').click(); });
      $('qe-bank-file').addEventListener('change', function () {
        var f = $('qe-bank-file').files && $('qe-bank-file').files[0];
        $('qe-bank-file').value = '';
        if (!f) return;
        if (typeof f.size === 'number' && !fileWithinLimit(f, 2 * 1024 * 1024)) {
          $('qe-status').textContent = 'That quiz bank file is over 2 MB. Choose a smaller CSV, TSV, or TXT file.';
          return;
        }
        var readText = typeof f.text === 'function'
          ? f.text()
          : new Promise(function (resolve, reject) {
              var r = new win.FileReader();
              r.onload = function () { resolve(String(r.result || '')); };
              r.onerror = function () { reject(new Error('Could not read file.')); };
              r.readAsText(f);
            });
        readText.then(function (txt) {
          var got = parseImportedQuizText(txt);
          if (!got.ok) { $('qe-status').textContent = got.error; return; }
          if (!$('qe-title').value.trim()) {
            $('qe-title').value = String(f.name || 'Imported Quiz').replace(/\.(?:csv|tsv|txt)$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 120) || 'Imported Quiz';
          }
          $('qe-items').value = got.text;
          updateHint();
          $('qe-status').textContent = 'Imported ' + got.count + ' question(s) (' + got.format.toUpperCase() + ' format) from ' + f.name + '. Review the * answer keys below and download offline.';
        }, function () {
          $('qe-status').textContent = 'Could not read that quiz bank file.';
        });
      });
    }

    if ($('qe-import-packet') && $('qe-packet-file')) {
      $('qe-import-packet').addEventListener('click', function () { $('qe-packet-file').click(); });
      $('qe-packet-file').addEventListener('change', function () {
        var f = $('qe-packet-file').files && $('qe-packet-file').files[0];
        $('qe-packet-file').value = '';
        if (!f) return;
        if (typeof f.size === 'number' && !fileWithinLimit(f, 10 * 1024 * 1024)) {
          $('qe-status').textContent = 'That HTML packet file is over 10 MB. Choose a smaller packet file.';
          return;
        }
        var readText = typeof f.text === 'function'
          ? f.text()
          : new Promise(function (resolve, reject) {
              var r = new win.FileReader();
              r.onload = function () { resolve(String(r.result || '')); };
              r.onerror = function () { reject(new Error('Could not read file.')); };
              r.readAsText(f);
            });
        readText.then(function (html) {
          var got = extractFormFromPacket(html, win.AlloPacketVerify);
          if (!got.ok) {
            $('qe-status').textContent = got.error || 'Could not extract questions from that file.';
            return;
          }
          $('qe-title').value = got.title;
          $('qe-items').value = got.text;
          updateHint();
          $('qe-status').textContent = 'Imported ' + got.count + ' question(s) from "' + got.title + '" completely offline.';
        }, function () {
          $('qe-status').textContent = 'Could not read that HTML file.';
        });
      });
    }

    $('qe-download-offline').addEventListener('click', function () {
      var items = parseFormLines($('qe-items').value);
      if (!items.length) { $('qe-status').textContent = 'Enter at least one question above first.'; return; }
      withResolvedQr(function (o) {
        var built = buildCurrentOfflineQuizFile(o);
        if (!built) return;
        downloadBlob(doc, win, built.name, built.html, 'text/html;charset=utf-8');
        $('qe-status').textContent = 'Downloaded ' + built.name + ' (' + built.itemsCount + ' self-grading offline questions' + (built.shuffleChoices ? ', Form B shuffled choices' : '') + (built.sealedQr ? ', Sealed QR AFQR1 enabled' : '') + ', SHA-256 CSP, exports Results CSV).';
      });
    });

    $('qe-download-paper').addEventListener('click', function () {
      var items = parseFormLines($('qe-items').value);
      if (!items.length) { $('qe-status').textContent = 'Enter at least one question above first.'; return; }
      var o = getDraftOpts();
      var html = buildPrintableFormQuizHtml(o.title, items, o);
      var fname = o.slug + '-paper-quiz-and-key.html';
      downloadBlob(doc, win, fname, html, 'text/html;charset=utf-8');
      $('qe-status').textContent = 'Downloaded ' + fname + ' (' + items.length + ' questions' + (o.shuffleChoices ? ', Form B shuffled' : '') + ' + detached teacher answer key).';
    });

    if ($('qe-download-docx')) {
      $('qe-download-docx').addEventListener('click', function () {
        var items = parseFormLines($('qe-items').value);
        if (!items.length) { $('qe-status').textContent = 'Enter at least one question above first.'; return; }
        var o = getDraftOpts();
        var docxRes = buildQuizDocx(o.title, items, o);
        if (!docxRes || !win.AlloPacketDocx || !win.AlloPacketDocx.downloadDocx(docxRes, win, doc)) {
          $('qe-status').textContent = 'Word (.docx) export is unavailable in this browser.';
          return;
        }
        $('qe-status').textContent = 'Downloaded ' + docxRes.filename + ' (editable Word quiz + detached teacher answer key).';
      });
    }

    if ($('qe-save-json')) {
      $('qe-save-json').addEventListener('click', function () {
        var items = parseFormLines($('qe-items').value);
        if (!items.length) { $('qe-status').textContent = 'Enter at least one question above before saving a draft.'; return; }
        var o = getDraftOpts();
        var draft = buildQuizDraftObject({
          title: o.title,
          homeLang: o.homeLang,
          shuffleChoices: o.shuffleChoices,
          checkMode: o.checkMode,
          readAloud: o.readAloud,
          text: $('qe-items').value
        });
        var fname = o.slug + '-quiz-draft.json';
        downloadBlob(doc, win, fname, JSON.stringify(draft, null, 2) + '\n', 'application/json;charset=utf-8');
        $('qe-status').textContent = 'Saved reusable draft ' + fname + ' (' + items.length + ' question(s), zero PII).';
      });
    }

    if ($('qe-load-json') && $('qe-json-file')) {
      $('qe-load-json').addEventListener('click', function () { $('qe-json-file').click(); });
      $('qe-json-file').addEventListener('change', function () {
        var f = $('qe-json-file').files && $('qe-json-file').files[0];
        $('qe-json-file').value = '';
        if (!f) return;
        if (typeof f.size === 'number' && !fileWithinLimit(f, 2 * 1024 * 1024)) {
          $('qe-status').textContent = 'That draft JSON file is over 2 MB. Choose a smaller quiz draft.';
          return;
        }
        var readText = typeof f.text === 'function'
          ? f.text()
          : new Promise(function (resolve, reject) {
              var r = new win.FileReader();
              r.onload = function () { resolve(String(r.result || '')); };
              r.onerror = function () { reject(new Error('Could not read file.')); };
              r.readAsText(f);
            });
        readText.then(function (txt) {
          var got = parseQuizDraftFile(txt);
          if (!got.ok) { $('qe-status').textContent = got.error; return; }
          $('qe-title').value = got.draft.title;
          $('qe-items').value = got.draft.text;
          if (langSel) langSel.value = got.draft.homeLang || '';
          if ($('qe-shuffle')) $('qe-shuffle').checked = !!got.draft.shuffleChoices;
          if ($('qe-check-mode')) $('qe-check-mode').checked = !!got.draft.checkMode;
          if ($('qe-read-aloud')) $('qe-read-aloud').checked = !!got.draft.readAloud;
          updateHint();
          $('qe-status').textContent = 'Loaded draft "' + got.draft.title + '" (' + got.draft.itemsCount + ' question(s)).';
        }, function () {
          $('qe-status').textContent = 'Could not read that JSON file.';
        });
      });
    }

    if ($('qe-export-csv')) {
      $('qe-export-csv').addEventListener('click', function () {
        var items = parseFormLines($('qe-items').value);
        if (!items.length) { $('qe-status').textContent = 'Enter at least one question above first.'; return; }
        var o = getDraftOpts();
        var csvText = exportQuizAsCsv(items);
        var fname = o.slug + '-question-bank.csv';
        downloadBlob(doc, win, fname, csvText, 'text/csv;charset=utf-8');
        $('qe-status').textContent = 'Exported ' + fname + ' (' + items.length + ' question(s), spreadsheet-ready CSV).';
      });
    }

    if ($('qe-export-aiken')) {
      $('qe-export-aiken').addEventListener('click', function () {
        var items = parseFormLines($('qe-items').value);
        if (!items.length) { $('qe-status').textContent = 'Enter at least one question above first.'; return; }
        var o = getDraftOpts();
        var aiken = exportQuizAsAiken(items);
        if (!aiken.exportedCount) {
          $('qe-status').textContent = 'Aiken format requires at least one multiple-choice question (use Export CSV for short-answer items).';
          return;
        }
        var fname = o.slug + '-aiken.txt';
        downloadBlob(doc, win, fname, aiken.text, 'text/plain;charset=utf-8');
        $('qe-status').textContent = 'Exported ' + fname + ' (' + aiken.exportedCount + ' multiple-choice question(s) in Moodle/Canvas Aiken format' + (aiken.skippedShortCount ? ('; ' + aiken.skippedShortCount + ' short-answer skipped') : '') + ').';
      });
    }

    if ($('qe-download-zip')) {
      $('qe-download-zip').addEventListener('click', function () {
        var items = parseFormLines($('qe-items').value);
        if (!items.length) { $('qe-status').textContent = 'Enter at least one question above first.'; return; }
        withResolvedQr(function (o) {
          o.zipLib = win.AlloPacketZip;
          var kit = buildQuizClassroomZip(o.title, items, o);
          if (!kit) { $('qe-status').textContent = 'Classroom Quiz Kit (.zip) is unavailable in this browser.'; return; }
          downloadBlob(doc, win, kit.filename, kit.parts, 'application/zip');
          $('qe-status').textContent = 'Downloaded ' + kit.filename + ' (' + kit.count + ' files: Form A + Form B student HTML' + (o.qrPublicKey ? ' with Sealed QR' : '') + ', paper backups, editable Word .docx & teacher README).';
        });
      });
    }

    if ($('qe-import-roster') && $('qe-roster-file')) {
      $('qe-import-roster').addEventListener('click', function () { $('qe-roster-file').click(); });
      $('qe-roster-file').addEventListener('change', function () {
        var f = $('qe-roster-file').files && $('qe-roster-file').files[0];
        $('qe-roster-file').value = '';
        if (!f) return;
        if (typeof f.size === 'number' && !fileWithinLimit(f, 2 * 1024 * 1024)) {
          $('qe-status').textContent = 'That roster JSON file is over 2 MB. Choose a smaller roster file.';
          return;
        }
        var readText = typeof f.text === 'function'
          ? f.text()
          : new Promise(function (resolve, reject) {
              var r = new win.FileReader();
              r.onload = function () { resolve(String(r.result || '')); };
              r.onerror = function () { reject(new Error('Could not read file.')); };
              r.readAsText(f);
            });
        readText.then(function (txt) {
          var got = extractCodeNamesFromRoster(txt);
          if (!got.ok) { $('qe-status').textContent = got.error; return; }
          if ($('qe-roster-codes')) $('qe-roster-codes').value = got.codes.join(', ');
          $('qe-status').textContent = 'Loaded ' + got.codes.length + ' student code name(s) from ' + f.name + '. Ready to build a Personalized Class Quiz Pack (.zip).';
        }, function () {
          $('qe-status').textContent = 'Could not read that roster JSON file.';
        });
      });
    }

    if ($('qe-download-class-zip')) {
      $('qe-download-class-zip').addEventListener('click', function () {
        var items = parseFormLines($('qe-items').value);
        if (!items.length) { $('qe-status').textContent = 'Enter at least one question above first.'; return; }
        var codes = parseRosterCodeList($('qe-roster-codes') ? $('qe-roster-codes').value : '');
        if (!codes.length) { $('qe-status').textContent = 'Enter or import at least one student code name first.'; return; }
        withResolvedQr(function (o) {
          o.zipLib = win.AlloPacketZip;
          o.alternateForms = !$('qe-alternate-forms') || !!$('qe-alternate-forms').checked;
          var kit = buildPersonalizedQuizClassZip(o.title, items, codes, o);
          if (!kit) { $('qe-status').textContent = 'Personalized Class Quiz Pack (.zip) is unavailable in this browser.'; return; }
          downloadBlob(doc, win, kit.filename, kit.parts, 'application/zip');
          $('qe-status').textContent = 'Downloaded ' + kit.filename + ' (' + kit.studentCount + ' personalized student HTML quizzes' + (o.alternateForms ? ', alternating Form A / Form B' : '') + (o.qrPublicKey ? ', Sealed QR enabled' : '') + ' + paper backups, Word .docx & assignment map CSV).';
        });
      });
    }

    var handoffRow = $('qe-handoff-actions');
    if (handoffRow && win.AlloPacketHandoff) {
      if (typeof win.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
        win.AlloPacketHandoff.mountAddToPlaylistButton(handoffRow, function () {
          var built = buildCurrentOfflineQuizFile();
          if (!built) {
            $('qe-status').textContent = 'Enter at least one question above first.';
            return null;
          }
          return { name: built.name, bytes: built.bytes };
        }, {
          label: 'Add offline quiz to Unit Playlist',
          onError: function (err) {
            $('qe-status').textContent = (err && err.message) || 'Could not hand off quiz.';
          }
        });
      }
      if (typeof win.AlloPacketHandoff.mountSendToDriveButton === 'function') {
        win.AlloPacketHandoff.mountSendToDriveButton(handoffRow, function () {
          var built = buildCurrentOfflineQuizFile();
          if (!built) {
            $('qe-status').textContent = 'Enter at least one question above first.';
            return null;
          }
          return { name: built.name, bytes: built.bytes };
        }, {
          label: 'Send offline quiz to Google Drive',
          onError: function (err) {
            $('qe-status').textContent = (err && err.message) || 'Could not hand off quiz to Drive.';
          }
        });
      }
    }
  }

  var api = {
    DRAFT_KIND: DRAFT_KIND,
    STARTER_TEMPLATES: STARTER_TEMPLATES,
    parseFormLines: parseFormLines,
    parseImportedQuizText: parseImportedQuizText,
    formatItemsToPipeText: formatItemsToPipeText,
    exportQuizAsAiken: exportQuizAsAiken,
    exportQuizAsCsv: exportQuizAsCsv,
    parseFormDraftHash: parseFormDraftHash,
    summarizeFormDraft: summarizeFormDraft,
    shuffleQuizChoices: shuffleQuizChoices,
    extractFormFromPacket: extractFormFromPacket,
    buildQuizDraftObject: buildQuizDraftObject,
    parseQuizDraftFile: parseQuizDraftFile,
    resolveQrPublicKeyAsync: resolveQrPublicKeyAsync,
    buildQuizDocx: buildQuizDocx,
    buildQuizClassroomZip: buildQuizClassroomZip,
    parseRosterCodeList: parseRosterCodeList,
    extractCodeNamesFromRoster: extractCodeNamesFromRoster,
    buildPersonalizedQuizClassZip: buildPersonalizedQuizClassZip,
    buildPrintableFormQuizHtml: buildPrintableFormQuizHtml,
    buildOfflineStudentQuizHtml: buildOfflineStudentQuizHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketQuizExport = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
