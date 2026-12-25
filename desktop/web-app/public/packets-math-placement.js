// Controller for packets-math-placement.html (Grades 6-12 3-Strand Informal Math Placement Check).
// Runs entirely in this browser tab. Zero AI, zero network, zero cookies, pure DOM creation only.
(function (root) {
  'use strict';

  var TRY_PAGE = 'packets-try.html';
  var PAPER_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
  var MAX_BATCH = 40;

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMathSpeech(raw) {
    return String(raw || '')
      .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 over $2')
      .replace(/\u2212(\d)/g, 'negative $1')
      .replace(/(^|[\s(=])\u2212/g, '$1negative ')
      .replace(/\u2212/g, ' minus ')
      .replace(/\u00d7/g, ' times ')
      .replace(/\u00f7/g, ' divided by ')
      .replace(/\u2264/g, ' is less than or equal to ')
      .replace(/\u2265/g, ' is greater than or equal to ')
      .replace(/\u00b2/g, ' squared')
      .replace(/\u00b3/g, ' cubed')
      .replace(/\u00b0C/g, ' degrees Celsius')
      .replace(/\u00b0/g, ' degrees')
      .replace(/=/g, ' equals ')
      .replace(/\+/g, ' plus ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function buildPaperPlacementHtml(builder, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var items = Array.isArray(builder && builder.PLACEMENT_ITEMS) ? builder.PLACEMENT_ITEMS : [];
    var letters = 'ABCD';
    var title = '3-Strand Math Practice-Track Check (Paper Copy)';
    var sections = [
      { id: 'rational_ops', title: 'Section A: Rational Numbers & Integer Operations (Items 1\u20138)' },
      { id: 'proportions_algebra', title: 'Section B: Proportional Reasoning, Expressions & Equations (Items 9\u201316)' },
      { id: 'geometry_data', title: 'Section C: Linear Relationships, Geometry & Data Reasoning (Items 17\u201324)' },
    ];
    var langBanner = '';
    if (o.langCode && o.stationBilingual && typeof o.stationBilingual.getLanguagePack === 'function') {
      var lp = o.stationBilingual.getLanguagePack(o.langCode);
      if (lp && lp.strings) {
        var dirAttr = lp.dir === 'rtl' ? ' dir="rtl"' : '';
        langBanner = '<div class="bi"' + dirAttr + '><strong>' + escHtml(lp.strings.directions_heading || 'Directions') + ':</strong> '
          + escHtml(lp.strings.intro || '') + '</div>';
      }
    }
    var qHtml = [];
    var keyRows = [];
    var qNum = 0;
    sections.forEach(function (sec) {
      qHtml.push('<h2>' + escHtml(sec.title) + '</h2><ol start="' + (qNum + 1) + '">');
      items.filter(function (it) { return it.strand === sec.id; }).forEach(function (it) {
        qNum += 1;
        var arranged = typeof builder.arrangeChoices === 'function' ? builder.arrangeChoices(it) : it.choices.slice();
        var correctIdx = arranged.indexOf(it.target);
        var correctLetter = correctIdx >= 0 ? letters.charAt(correctIdx) : 'A';
        keyRows.push('<tr><td>' + qNum + '</td><td>' + escHtml(it.id) + '</td><td>Zone ' + escHtml(String(it.zone)) + '</td><td><strong>' + escHtml(correctLetter) + '. ' + escHtml(it.target) + '</strong></td></tr>');
        qHtml.push('<li class="q"><p class="qp">' + escHtml(it.prompt) + '</p><ul class="ch">'
          + arranged.map(function (c, ci) {
            return '<li><span class="ltr">' + letters.charAt(ci) + '.</span> ' + escHtml(c) + '</li>';
          }).join('')
          + '</ul></li>');
      });
      qHtml.push('</ol>');
    });

    var css = [
      '@page{size:letter;margin:0.55in}',
      'body{font-family:Arial,Helvetica,sans-serif;color:#111;background:#fff;margin:0;padding:18px;line-height:1.45}',
      '.wrap{max-width:760px;margin:0 auto}h1{margin:0 0 6px;font-size:20px}h2{margin:18px 0 8px;font-size:15px;border-bottom:1.5px solid #111;padding-bottom:3px}',
      '.fields{margin:0 0 10px;font-size:13px}.note,.bi{padding:8px 10px;border:1px solid #444;border-radius:6px;margin:8px 0;font-size:13px}',
      '.q{margin-bottom:10px;break-inside:avoid}.qp{margin:0 0 4px;font-weight:700;font-size:13.5px}',
      '.ch{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px;font-size:13px}',
      '.ltr{font-weight:700}.key-page{page-break-before:always;margin-top:24px}',
      'table{width:100%;border-collapse:collapse;font-size:12.5px}th,td{border:1px solid #444;padding:4px 7px;text-align:left}th{background:#f1f5f9}',
      '@media print{body{padding:0}}',
    ].join('');

    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="' + PAPER_CSP + '">'
      + '<meta name="referrer" content="no-referrer">'
      + '<title>' + escHtml(title) + '</title><style>' + css + '</style></head><body><div class="wrap">'
      + '<h1>' + escHtml(title) + '</h1>'
      + '<p class="fields">Code Name: ________________________ &nbsp;&nbsp; Date: ______________</p>'
      + '<p class="note">Informal practice-track finder only (not a standardized test). Circle one answer for each item. Show scratch work in the margins if helpful.</p>'
      + langBanner
      + qHtml.join('')
      + '<section class="key-page"><h1>Teacher Answer Key &amp; Per-Strand Placement Rules</h1>'
      + '<p class="note"><strong>Per-strand placement (score each 8-item section independently):</strong><br>'
      + '&bull; <strong>Bridge Track:</strong> Total &lt; 60% (0\u20134 of 8) OR Zone 1 &lt; 60% (0\u20131 of 3). If Zone 1 &lt; 60%, pair with Visual Math Lessons or foundational Math Checks.<br>'
      + '&bull; <strong>Builder Track:</strong> Total 60%\u201379% (5\u20136 of 8) with Zone 1 &ge; 60%.<br>'
      + '&bull; <strong>Stretch Track:</strong> Total &ge; 80% (7\u20138 of 8) AND Zone 3 &ge; 50% (1\u20132 of 2).</p>'
      + '<table><thead><tr><th>#</th><th>Item ID</th><th>Zone</th><th>Answer</th></tr></thead><tbody>'
      + keyRows.join('')
      + '</tbody></table></section></div></body></html>';
  }

  function initPage(doc, win) {
    if (!doc || !win) return null;
    var setupSec = doc.getElementById('mp-setup');
    var runSec = doc.getElementById('mp-run');
    var doneSec = doc.getElementById('mp-done');
    if (!setupSec || !runSec || !doneSec) return null;
    if (setupSec.getAttribute('data-mp-bound') === '1') return api._controller || null;
    setupSec.setAttribute('data-mp-bound', '1');

    var builder = win.AlloPacketMathPlacement || (root && root.AlloPacketMathPlacement) || null;
    var loader = win.AlloWordSoundsTakeHome || (root && root.AlloWordSoundsTakeHome) || null;
    var sb = win.AlloPacketStationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var $ = function (id) { return doc.getElementById(id); };
    var el = function (tag, cls, txt) {
      var n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (txt != null) n.textContent = txt;
      return n;
    };
    var announce = function (msg) {
      var live = $('mp-live');
      if (live) live.textContent = msg;
    };

    var previewSession = null;
    var previewUrl = '';
    var liveState = null;

    function clearPreview() {
      if (previewSession && typeof previewSession.stop === 'function') {
        try { previewSession.stop(); } catch (_) {}
      }
      previewSession = null;
      if (previewUrl && win.URL && typeof win.URL.revokeObjectURL === 'function') {
        try { win.URL.revokeObjectURL(previewUrl); } catch (_) {}
      }
      previewUrl = '';
    }

    function cancelSpeech() {
      try {
        if (win.speechSynthesis && typeof win.speechSynthesis.cancel === 'function') {
          win.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    function speakLocal(textVal) {
      try {
        var synth = win.speechSynthesis;
        var Utt = win.SpeechSynthesisUtterance;
        if (!synth || !Utt || typeof synth.speak !== 'function') return false;
        var voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
        var locals = (voices || []).filter(function (v) { return v && v.localService === true; });
        var pick = locals.filter(function (v) { return /^en\b/i.test(String(v.lang || '')); })[0] || locals[0] || null;
        if (!pick) return false;
        if (typeof synth.cancel === 'function') synth.cancel();
        var u = new Utt(formatMathSpeech(textVal));
        u.voice = pick;
        u.lang = pick.lang || 'en-US';
        u.rate = 0.94;
        synth.speak(u);
        return true;
      } catch (_) {
        return false;
      }
    }

    function downloadBlob(blob, fileName) {
      var h = win.AlloPacketStudioHelpers;
      if (h && typeof h.downloadBlob === 'function') {
        h.downloadBlob(doc, win, fileName, blob, '', { revokeMs: 30000 });
        return;
      }
      if (!win.URL || typeof win.URL.createObjectURL !== 'function') return;
      var url = win.URL.createObjectURL(blob);
      var a = doc.createElement('a');
      a.href = url;
      a.download = fileName;
      a.hidden = true;
      try {
        doc.body.appendChild(a);
        a.click();
      } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
        win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      }
    }

    function currentOpts(learnerOverride) {
      var learner = learnerOverride != null ? String(learnerOverride) : (($('mp-learner') && $('mp-learner').value) || '');
      var lang = ($('mp-lang') && $('mp-lang').value) || '';
      var stationMode = !!($('mp-station-mode') && $('mp-station-mode').checked);
      var qrKey = (($('mp-qr-key') && $('mp-qr-key').value) || '').trim();
      return {
        loader: loader,
        learner: learner.trim().slice(0, 40),
        homeLanguages: lang ? [lang] : undefined,
        stationBilingual: sb,
        stationMode: stationMode,
        qrPublicKey: qrKey,
        qrCrypto: win.AlloPacketQrCrypto || undefined,
      };
    }

    function refreshGlossaryPreview() {
      var box = $('mp-glossary-preview');
      var lang = ($('mp-lang') && $('mp-lang').value) || '';
      if (!box) return;
      box.textContent = '';
      if (!lang || !sb || typeof sb.getMathGlossary !== 'function') {
        box.hidden = true;
        return;
      }
      var gl = sb.getMathGlossary('secondary', lang);
      if (!gl || !Array.isArray(gl.terms) || !gl.terms.length) {
        box.hidden = true;
        return;
      }
      if (gl.dir === 'rtl') box.setAttribute('dir', 'rtl');
      else box.removeAttribute('dir');
      box.appendChild(el('strong', '', 'Bilingual math terms preview (' + (gl.name || lang) + '): '));
      box.appendChild(el('span', '', gl.terms.slice(0, 6).map(function (t) { return t.term + ' = ' + t.translation; }).join(' \u00b7 ')));
      box.hidden = false;
    }

    function buildSessionResultObject() {
      if (!liveState || !builder) return null;
      var nowIso = new Date().toISOString();
      var elapsedMs = Math.max(1000, Date.now() - liveState.startedMs);
      var profile = builder.computePlacement(liveState.scores);
      var tokens = ['rational_ops', 'proportions_algebra', 'geometry_data'].map(function (st) {
        var s = profile.strands[st];
        return st + ':' + s.track + ':' + s.correct + '/' + s.total;
      }).join(';');

      var itemsOut = liveState.itemLogs.slice();
      itemsOut.push({
        n: itemsOut.length + 1,
        itemId: 'ms_pl_summary',
        activity: 'math_placement_summary',
        word: builder.MEASURE,
        target: '',
        responses: [tokens],
        attempts: 1,
        firstTry: true,
        correct: true,
        done: true,
        ms: 500,
        supports: {},
        practice: true,
        flag: '',
      });

      return {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        player: 'alloflow-word-sounds-take-home/2',
        sessionId: liveState.sessionId,
        packet: {
          id: 'hs-math-placement-v1',
          version: '1',
          engine: 'alloflow-packet/1',
          form: '',
          mode: 'practice',
          measure: builder.MEASURE,
        },
        lessonId: 'hs-math-placement-v1',
        revision: '1',
        lessonTitle: '3-Strand Math Practice-Track Check',
        activityTitles: {
          math_placement_item: 'Math Practice-Track Check',
          math_placement_summary: 'Per-Strand Math Track Card',
        },
        learner: liveState.learner || 'Student',
        learnerName: liveState.learner || 'Student',
        startedLocal: liveState.startedIso,
        finishedLocal: nowIso,
        durationMs: elapsedMs,
        activeMs: elapsedMs,
        items: itemsOut,
      };
    }

    function renderLiveItem() {
      if (!liveState || !builder) return;
      var items = liveState.items;
      var idx = liveState.index;
      if (idx >= items.length) {
        showDone();
        return;
      }
      var it = items[idx];
      liveState.itemStartedMs = Date.now();
      $('mp-run-kicker').textContent = 'Question ' + (idx + 1) + ' of ' + items.length;
      $('mp-run-heading').textContent = it.strandLabel || '3-Strand Math Check';
      $('mp-run-prompt').textContent = it.prompt;
      $('mp-run-status').textContent = '';

      var biEl = $('mp-run-bi');
      if (biEl) {
        var lang = ($('mp-lang') && $('mp-lang').value) || '';
        var lp = (lang && sb && typeof sb.getLanguagePack === 'function') ? sb.getLanguagePack(lang) : null;
        if (lp && lp.strings && lp.strings.intro) {
          biEl.textContent = (lp.strings.directions_heading ? (lp.strings.directions_heading + ': ') : '') + lp.strings.intro;
          if (lp.dir === 'rtl') biEl.setAttribute('dir', 'rtl');
          else biEl.removeAttribute('dir');
          biEl.hidden = false;
        } else {
          biEl.hidden = true;
        }
      }

      var host = $('mp-run-choices');
      host.textContent = '';
      var letters = 'ABCD';
      var choices = builder.arrangeChoices(it);
      choices.forEach(function (ch, ci) {
        var btn = el('button', 'btn', letters.charAt(ci) + '. ' + ch);
        btn.type = 'button';
        btn.setAttribute('data-live-choice', String(ci));
        btn.addEventListener('click', function () {
          cancelSpeech();
          var isRight = String(ch).trim().toLowerCase() === String(it.target).trim().toLowerCase();
          var ms = Math.max(100, Date.now() - liveState.itemStartedMs);
          var prefix = (builder.STRAND_META[it.strand] && builder.STRAND_META[it.strand].prefix) || 'ms_rat_';
          liveState.scores.push({ id: it.id, strand: it.strand, zone: it.zone, correct: isRight });
          liveState.itemLogs.push({
            n: idx + 1,
            itemId: it.id,
            activity: 'math_placement_item',
            word: prefix + 'z' + it.zone,
            target: it.target,
            responses: [ch],
            attempts: 1,
            firstTry: isRight,
            correct: isRight,
            done: true,
            ms: ms,
            supports: {},
            practice: null,
            flag: '',
          });
          liveState.index += 1;
          renderLiveItem();
        });
        host.appendChild(btn);
      });
      if ($('mp-run-heading') && typeof $('mp-run-heading').focus === 'function') {
        try { $('mp-run-heading').focus(); } catch (_) {}
      }
    }

    function showDone() {
      setupSec.hidden = true;
      runSec.hidden = true;
      doneSec.hidden = false;
      var profile = builder.computePlacement(liveState.scores);
      liveState.profile = profile;

      var cardsHost = $('mp-done-cards');
      cardsHost.textContent = '';
      var dl = el('dl', '');
      ['rational_ops', 'proportions_algebra', 'geometry_data'].forEach(function (st) {
        var s = profile.strands[st];
        dl.appendChild(el('dt', '', s.label + ' \u2014 ' + s.trackFullLabel));
        dl.appendChild(el('dd', '', s.correct + ' of ' + s.total + ' right (' + s.pct + '%) \u00b7 ' + s.summary));
      });
      cardsHost.appendChild(dl);

      var bridgeBox = $('mp-done-bridge');
      if (profile.recommendFoundationalBridge) {
        bridgeBox.textContent = 'Foundational Math Bridge Recommended: Zone 1 items were below 60% in at least one strand. Pair your track with Visual Math Lessons (packets-math-routines.html), Math Fact Practice (packets-math-practice.html), or a short Math Check (packets-check.html).';
        bridgeBox.hidden = false;
      } else {
        bridgeBox.hidden = true;
      }
      announce('Math check complete. Per-strand track profile is ready.');
      if ($('mp-done-heading') && typeof $('mp-done-heading').focus === 'function') {
        try { $('mp-done-heading').focus(); } catch (_) {}
      }
    }

    if ($('mp-lang')) {
      $('mp-lang').addEventListener('change', refreshGlossaryPreview);
    }

    if ($('mp-start-live')) {
      $('mp-start-live').addEventListener('click', function () {
        if (!builder) return;
        var learner = (($('mp-learner') && $('mp-learner').value) || '').trim().slice(0, 40);
        liveState = {
          sessionId: 'mp-' + Date.now().toString(36),
          learner: learner,
          startedMs: Date.now(),
          startedIso: new Date().toISOString(),
          itemStartedMs: Date.now(),
          items: builder.PLACEMENT_ITEMS.slice(),
          index: 0,
          scores: [],
          itemLogs: [],
          profile: null,
        };
        setupSec.hidden = true;
        doneSec.hidden = true;
        runSec.hidden = false;
        renderLiveItem();
      });
    }

    if ($('mp-run-speak')) {
      $('mp-run-speak').addEventListener('click', function () {
        if (!liveState || liveState.index >= liveState.items.length) return;
        var ok = speakLocal(liveState.items[liveState.index].prompt);
        $('mp-run-status').textContent = ok ? 'Reading aloud using an on-device voice.' : 'No on-device voice is available in this browser.';
      });
    }

    if ($('mp-run-back')) {
      $('mp-run-back').addEventListener('click', function () {
        cancelSpeech();
        runSec.hidden = true;
        doneSec.hidden = true;
        setupSec.hidden = false;
      });
    }

    if ($('mp-restart')) {
      $('mp-restart').addEventListener('click', function () {
        cancelSpeech();
        liveState = null;
        doneSec.hidden = true;
        runSec.hidden = true;
        setupSec.hidden = false;
      });
    }

    if ($('mp-download-html')) {
      $('mp-download-html').addEventListener('click', function () {
        if (!builder || !loader) {
          $('mp-setup-status').textContent = 'The offline builder did not load. Reload this page and try again.';
          return;
        }
        try {
          var built = builder.buildHtml(currentOpts());
          downloadBlob(new win.Blob([built.html], { type: 'text/html;charset=utf-8' }), built.name);
          $('mp-setup-status').textContent = 'Saved ' + built.name + ' (offline single file, zero AI, connect-src none).';
          announce('Saved offline Math Practice-Track Check.');
        } catch (err) {
          $('mp-setup-status').textContent = (err && err.message) || 'Could not build the offline check file.';
        }
      });
    }

    if ($('mp-try-preview')) {
      $('mp-try-preview').addEventListener('click', function () {
        if (!builder || !loader) return;
        try {
          clearPreview();
          var built = builder.buildHtml(currentOpts());
          previewUrl = win.URL.createObjectURL(new win.Blob([built.html], { type: 'text/html;charset=utf-8' }));
          if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.hostPreview === 'function') {
            previewSession = win.AlloPacketHandoff.hostPreview({ url: previewUrl, html: built.html });
          }
          win.open(TRY_PAGE + '#' + previewUrl, '_blank', 'noopener');
          $('mp-setup-status').textContent = 'Opened Math Practice-Track Check in preview tab.';
        } catch (err) {
          $('mp-setup-status').textContent = (err && err.message) || 'Could not open preview.';
        }
      });
    }

    if ($('mp-download-paper')) {
      $('mp-download-paper').addEventListener('click', function () {
        if (!builder) return;
        var lang = ($('mp-lang') && $('mp-lang').value) || '';
        var paperHtml = buildPaperPlacementHtml(builder, { langCode: lang, stationBilingual: sb });
        downloadBlob(new win.Blob([paperHtml], { type: 'text/html;charset=utf-8' }), 'math-placement-check-paper-and-key.html');
        $('mp-setup-status').textContent = 'Saved printable paper check and Teacher Answer Key (.html).';
      });
    }

    if ($('mp-batch-zip')) {
      $('mp-batch-zip').addEventListener('click', function () {
        if (!builder || !loader || !win.AlloPacketZip || typeof win.AlloPacketZip.create !== 'function') {
          $('mp-batch-status').textContent = 'ZIP helper is not available on this page.';
          return;
        }
        var names = String(($('mp-batch-names') && $('mp-batch-names').value) || '')
          .replace(/\r\n?/g, '\n')
          .split('\n')
          .map(function (s) { return s.trim().slice(0, 40); })
          .filter(Boolean)
          .slice(0, MAX_BATCH);
        if (names.length < 2) {
          $('mp-batch-status').textContent = 'Enter at least 2 student code names (one per line).';
          return;
        }
        try {
          var zip = win.AlloPacketZip.create();
          var enc = new TextEncoder();
          names.forEach(function (nm) {
            var built = builder.buildHtml(currentOpts(nm));
            zip.add(built.name, enc.encode(built.html));
          });
          var parts = zip.finish();
          var zname = 'math-placement-check__' + names.length + '-students.zip';
          downloadBlob(new win.Blob(parts, { type: 'application/zip' }), zname);
          $('mp-batch-status').textContent = 'Saved ' + zname + ' (' + names.length + ' offline student files).';
        } catch (err) {
          $('mp-batch-status').textContent = (err && err.message) || 'Could not create class batch.';
        }
      });
    }

    if ($('mp-save-csv')) {
      $('mp-save-csv').addEventListener('click', function () {
        var resObj = buildSessionResultObject();
        if (!resObj || !loader || typeof loader.resultsCsv !== 'function') return;
        var tbl = loader.resultsCsv(resObj);
        var hash = typeof loader.sha256 === 'function' ? loader.sha256(tbl.basis).hex : '';
        var csv = tbl.text(hash ? { method: 'sha256', value: hash } : null);
        var fname = 'math-placement-results-' + new Date().toISOString().slice(0, 10) + '.csv';
        downloadBlob(new win.Blob([csv], { type: 'text/csv;charset=utf-8' }), fname);
        $('mp-done-status').textContent = 'Saved ' + fname + '. Drop it on My Progress or Add up results.';
      });
    }

    if ($('mp-save-json')) {
      $('mp-save-json').addEventListener('click', function () {
        var resObj = buildSessionResultObject();
        if (!resObj) return;
        var fname = 'math-placement-results-' + new Date().toISOString().slice(0, 10) + '.json';
        downloadBlob(new win.Blob([JSON.stringify(resObj, null, 2)], { type: 'application/json;charset=utf-8' }), fname);
        $('mp-done-status').textContent = 'Saved ' + fname + '. Drop it on My Progress or Add up results.';
      });
    }

    if ($('mp-copy-profile')) {
      $('mp-copy-profile').addEventListener('click', function () {
        if (!liveState || !liveState.profile) return;
        var p = liveState.profile;
        var lines = ['3-Strand Math Practice-Track Summary (Informal, Not Standardized)'];
        ['rational_ops', 'proportions_algebra', 'geometry_data'].forEach(function (st) {
          var s = p.strands[st];
          lines.push('- ' + s.label + ': ' + s.trackFullLabel + ' (' + s.correct + '/' + s.total + ', ' + s.pct + '%)');
        });
        if (p.recommendFoundationalBridge) {
          lines.push('Foundational Bridge Note: Pair with Visual Math Lessons (packets-math-routines.html) or foundational Math Checks (packets-check.html).');
        }
        var txt = lines.join('\n');
        var done = function () { $('mp-done-status').textContent = 'Copied 3-strand math track summary.'; };
        try {
          if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
            win.navigator.clipboard.writeText(txt).then(done, function () { $('mp-done-status').textContent = txt; });
          } else {
            $('mp-done-status').textContent = txt;
          }
        } catch (_) {
          $('mp-done-status').textContent = txt;
        }
      });
    }

    if ($('mp-print-profile')) {
      $('mp-print-profile').addEventListener('click', function () {
        try { if (typeof win.print === 'function') win.print(); } catch (_) {}
      });
    }

    doc.addEventListener('keydown', function (ev) {
      if (!liveState || runSec.hidden || ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return;
      var k = String(ev.key || '').toLowerCase();
      if (k === 'r' && $('mp-run-speak')) {
        ev.preventDefault();
        $('mp-run-speak').click();
      }
    });

    win.addEventListener('pagehide', function () {
      cancelSpeech();
      clearPreview();
    });

    refreshGlossaryPreview();
    return {
      buildPaperPlacementHtml: function (langCode) {
        return buildPaperPlacementHtml(builder, { langCode: langCode, stationBilingual: sb });
      },
    };
  }

  var api = {
    buildPaperPlacementHtml: buildPaperPlacementHtml,
    formatMathSpeech: formatMathSpeech,
    initPage: initPage,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketMathPlacementPage = api;

  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    var booted = false;
    var boot = function () {
      if (booted) return;
      booted = true;
      var ctrl = initPage(document, window);
      if (ctrl) api._controller = ctrl;
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
    else boot();
  }
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
