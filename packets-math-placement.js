// Controller for packets-math-placement.html (Grades 6-12 3-Strand Informal Math Placement Check).
// Runs entirely in this browser tab. Zero AI, zero network, zero cookies, pure DOM creation only.
(function (root) {
  'use strict';

  var TRY_PAGE = 'packets-try.html';
  var PAPER_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
  var MAX_BATCH = 40;
  var MAX_LANGS = 4;

  var HOME_LANGUAGES = [
    { code: 'es', label: 'Spanish (Espa\u00f1ol)' },
    { code: 'pt', label: 'Portuguese (Portugu\u00eas)' },
    { code: 'fr', label: 'French (Fran\u00e7ais)' },
    { code: 'ar', label: 'Arabic (\u0627\u0644\u0639\u0631\u0628\u064a\u0629 \u00b7 RTL)' },
    { code: 'vi', label: 'Vietnamese (Ti\u1ebfng Vi\u1ec7t)' },
    { code: 'zh', label: 'Chinese (\u4e2d\u6587)' },
    { code: 'so', label: 'Somali (Soomaali)' },
    { code: 'ht', label: 'Haitian Creole (Krey\u00f2l Ayisyen)' },
    { code: 'sw', label: 'Swahili (Kiswahili)' },
    { code: 'fa', label: 'Farsi / Dari (\u0641\u0627\u0631\u0633\u06cc \u00b7 RTL)' },
    { code: 'ln', label: 'Lingala (Ling\u00e1la)' },
    { code: 'rw', label: 'Kinyarwanda (Ikinyarwanda)' },
    { code: 'rn', label: 'Kirundi (Ikirundi)' },
    { code: 'ps', label: 'Pashto (\u067e\u069a\u062a\u0648 \u00b7 RTL)' },
  ];

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMathSpeech(raw, langCode, stationBilingual) {
    var mr = root && root.AlloPacketMathRender;
    if (mr && typeof mr.toSpokenMath === 'function') {
      try { return mr.toSpokenMath(raw, langCode || 'en', stationBilingual); } catch (_) {}
    }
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
    var mr = o.mathRender || (root && root.AlloPacketMathRender) || null;
    var fmtHtml = function (txt) {
      if (mr && typeof mr.renderMathHtml === 'function') {
        try { return mr.renderMathHtml(txt || ''); } catch (_) {}
      }
      return escHtml(txt || '');
    };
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
        var rt = (builder.SKILL_ROUTING && builder.SKILL_ROUTING[it.skill]) || null;
        var routeCell = rt
          ? ('<code>' + escHtml(rt.unit) + '</code> (' + escHtml(rt.unitTitle) + ') &middot; Studio: <code>' + escHtml(rt.studioSkill) + '</code>')
          : '&mdash;';
        var svgHtml = typeof builder.buildPlacementItemSvg === 'function' ? builder.buildPlacementItemSvg(it) : '';
        keyRows.push('<tr><td>' + qNum + '</td><td>' + escHtml(it.id) + '</td><td>Zone ' + escHtml(String(it.zone)) + '</td><td><strong>' + escHtml(correctLetter) + '. ' + fmtHtml(it.target) + '</strong></td><td>' + routeCell + '</td></tr>');
        qHtml.push('<li class="q"><p class="qp">' + fmtHtml(it.prompt) + '</p>'
          + (svgHtml ? ('<div class="q-svg" aria-hidden="true">' + svgHtml + '</div>') : '')
          + '<ul class="ch">'
          + arranged.map(function (c, ci) {
            return '<li><span class="ltr">' + letters.charAt(ci) + '.</span> ' + fmtHtml(c) + '</li>';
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
      '.q-svg{margin:4px 0 6px}.q-svg svg{max-width:300px;height:auto;display:block}',
      '.ch{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px;font-size:13px}',
      '.ltr{font-weight:700}.key-page{page-break-before:always;margin-top:24px}',
      'table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #444;padding:4px 6px;text-align:left}th{background:#f1f5f9}',
      (mr && typeof mr.MATH_RENDER_CSS === 'string') ? mr.MATH_RENDER_CSS : '',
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
      + '<table><thead><tr><th>#</th><th>Item ID</th><th>Zone</th><th>Answer</th><th>Recommended Secondary Unit &amp; Math Studio Skill</th></tr></thead><tbody>'
      + keyRows.join('')
      + '</tbody></table></section></div></body></html>';
  }

  function buildPlacementDocxBytes(builder, docxApi, zipApi, opts, win, doc) {
    if (!builder || typeof builder.buildPlacementDocxModel !== 'function') {
      return Promise.reject(new Error('Math Placement builder is not loaded.'));
    }
    if (!docxApi || !zipApi) {
      return Promise.reject(new Error('Editable Word document helper is not loaded.'));
    }
    var o = opts && typeof opts === 'object' ? opts : {};
    var model = builder.buildPlacementDocxModel(o);
    var dOpts = {
      zip: zipApi,
      mode: 'check',
      answerKeyOn: o.answerKeyOn !== false,
      filename: o.filename || 'math-placement-check-and-scoring-guide.docx',
      win: win || root,
      doc: doc || (win && win.document) || null,
    };
    var p = typeof docxApi.buildVisualMathDocxAsync === 'function'
      ? Promise.resolve(docxApi.buildVisualMathDocxAsync(model, dOpts))
      : (typeof docxApi.buildVisualMathDocx === 'function'
        ? Promise.resolve(docxApi.buildVisualMathDocx(model, dOpts))
        : Promise.reject(new Error('Word handout builder is not loaded.')));
    return p.then(function (out) {
      var bytes = out instanceof Uint8Array ? out : (out && out.bytes ? out.bytes : null);
      if (!bytes) throw new Error('Could not package Word document.');
      return { bytes: bytes, filename: (out && out.filename) || dOpts.filename, model: model };
    });
  }

  function buildPlacementScoringGuideDocxBytes(builder, docxApi, zipApi, opts, win, doc) {
    if (!builder || typeof builder.buildPlacementScoringGuideDocxModel !== 'function') {
      return Promise.reject(new Error('Math Placement builder is not loaded.'));
    }
    if (!docxApi || !zipApi) {
      return Promise.reject(new Error('Editable Word document helper is not loaded.'));
    }
    var o = opts && typeof opts === 'object' ? opts : {};
    var model = builder.buildPlacementScoringGuideDocxModel(o);
    var dOpts = {
      zip: zipApi,
      mode: 'practice',
      answerKeyOn: false,
      filename: o.filename || 'math-placement-teacher-scoring-guide.docx',
      win: win || root,
      doc: doc || (win && win.document) || null,
    };
    var p = typeof docxApi.buildVisualMathDocxAsync === 'function'
      ? Promise.resolve(docxApi.buildVisualMathDocxAsync(model, dOpts))
      : (typeof docxApi.buildVisualMathDocx === 'function'
        ? Promise.resolve(docxApi.buildVisualMathDocx(model, dOpts))
        : Promise.reject(new Error('Word handout builder is not loaded.')));
    return p.then(function (out) {
      var bytes = out instanceof Uint8Array ? out : (out && out.bytes ? out.bytes : null);
      if (!bytes) throw new Error('Could not package Teacher Scoring Guide.');
      return { bytes: bytes, filename: (out && out.filename) || dOpts.filename, model: model };
    });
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
    var activeAudio = null;
    var extraLangCodes = [];

    function loadOptionalScript(src) {
      if (!doc || !doc.head) return Promise.resolve(false);
      var existing = doc.querySelector('script[src="' + src + '"]');
      if (existing) {
        if (existing.getAttribute('data-loaded') === '1') return Promise.resolve(true);
        return new Promise(function (resolve) {
          existing.addEventListener('load', function () { resolve(true); }, { once: true });
          existing.addEventListener('error', function () { resolve(false); }, { once: true });
          win.setTimeout(function () { resolve(true); }, 1200);
        });
      }
      return new Promise(function (resolve) {
        try {
          var s = doc.createElement('script');
          s.src = src;
          s.defer = true;
          s.addEventListener('load', function () { s.setAttribute('data-loaded', '1'); resolve(true); }, { once: true });
          s.addEventListener('error', function () { resolve(false); }, { once: true });
          doc.head.appendChild(s);
        } catch (_) {
          resolve(false);
        }
      });
    }

    function ensureDocxReady() {
      var zipP = (win.AlloPacketZip && typeof win.AlloPacketZip.create === 'function')
        ? Promise.resolve(true)
        : loadOptionalScript('packets_zip.js');
      var docxP = (win.AlloPacketDocx && (typeof win.AlloPacketDocx.buildVisualMathDocxAsync === 'function' || typeof win.AlloPacketDocx.buildVisualMathDocx === 'function'))
        ? Promise.resolve(true)
        : loadOptionalScript('packets_docx.js');
      return Promise.all([zipP, docxP]).then(function () {
        var zipApi = win.AlloPacketZip || (root && root.AlloPacketZip) || null;
        var docxApi = win.AlloPacketDocx || (root && root.AlloPacketDocx) || null;
        return { zipApi: zipApi, docxApi: docxApi };
      });
    }

    if (!win.AlloPacketMathRender) loadOptionalScript('packets_math_render.js');
    if (!(win.AlloPacketReadAloudClips && win.AlloPacketReadAloudClips.math_secondary)) {
      loadOptionalScript('packets_read_aloud_math_secondary.js');
    }

    function selectedHomeLanguages() {
      var out = [];
      var primary = (($('mp-lang') && $('mp-lang').value) || '').trim().toLowerCase();
      if (primary) out.push(primary);
      extraLangCodes.forEach(function (c) {
        if (c && out.indexOf(c) < 0 && out.length < MAX_LANGS) out.push(c);
      });
      return out;
    }

    function includeGlossaryOn() {
      var cb = $('mp-include-glossary');
      return cb ? !!cb.checked : true;
    }

    function buildExtraLangCheckboxes() {
      var host = $('mp-lang-extra');
      if (!host) return;
      host.textContent = '';
      HOME_LANGUAGES.forEach(function (item) {
        var lbl = el('label', 'radio');
        var cb = el('input');
        cb.type = 'checkbox';
        cb.value = item.code;
        cb.setAttribute('data-mp-extra-lang', item.code);
        cb.addEventListener('change', function () {
          if (cb.checked) {
            if (extraLangCodes.indexOf(item.code) < 0) extraLangCodes.push(item.code);
            while (selectedHomeLanguages().length > MAX_LANGS && extraLangCodes.length) {
              var dropped = extraLangCodes.shift();
              var prevCb = host.querySelector('input[data-mp-extra-lang="' + dropped + '"]');
              if (prevCb && prevCb !== cb) prevCb.checked = false;
            }
          } else {
            extraLangCodes = extraLangCodes.filter(function (c) { return c !== item.code; });
          }
          refreshGlossaryPreview();
        });
        lbl.appendChild(cb);
        lbl.appendChild(el('span', '', item.label));
        host.appendChild(lbl);
      });
    }

    function appendMathNode(parent, txt) {
      var mr = win.AlloPacketMathRender || (root && root.AlloPacketMathRender) || null;
      if (mr && typeof mr.renderMathNodes === 'function') {
        try {
          parent.appendChild(mr.renderMathNodes(doc, txt));
          return;
        } catch (_) {}
      }
      parent.appendChild(doc.createTextNode(String(txt || '')));
    }

    function spokenForPrompt(raw) {
      var lang = ($('mp-lang') && $('mp-lang').value) || 'en';
      var store = win.AlloPacketReadAloudClips && win.AlloPacketReadAloudClips.math_secondary;
      if (lang === 'en' && store && store.spoken && loader && typeof loader.readAloudClipKey === 'function') {
        var k = loader.readAloudClipKey(raw);
        if (k && store.spoken[k]) return store.spoken[k];
      }
      var mr = win.AlloPacketMathRender || (root && root.AlloPacketMathRender) || null;
      if (mr && typeof mr.toSpokenMath === 'function') {
        try { return mr.toSpokenMath(raw, lang, sb); } catch (_) {}
      }
      return formatMathSpeech(raw, lang, sb);
    }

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
        if (activeAudio && typeof activeAudio.pause === 'function') {
          activeAudio.pause();
          activeAudio.currentTime = 0;
        }
      } catch (_) {}
      activeAudio = null;
      try {
        if (win.speechSynthesis && typeof win.speechSynthesis.cancel === 'function') {
          win.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    function speakLocal(textVal) {
      cancelSpeech();
      var lang = (($('mp-lang') && $('mp-lang').value) || 'en').trim().toLowerCase() || 'en';
      // When in English, prefer the embedded Vertex AI Kore MP3 clip if loaded.
      if (lang === 'en') {
        try {
          var store = win.AlloPacketReadAloudClips && win.AlloPacketReadAloudClips.math_secondary;
          if (store && store.clips && loader && typeof loader.readAloudClipKey === 'function' && typeof win.Audio === 'function') {
            var k = loader.readAloudClipKey(textVal);
            var uri = k && store.clips[k];
            if (typeof uri === 'string' && /^data:audio\/[a-z0-9.+-]+;base64,/i.test(uri)) {
              var audio = new win.Audio(uri);
              activeAudio = audio;
              var p = audio.play();
              if (p && typeof p.catch === 'function') p.catch(function () {});
              return 'recorded';
            }
          }
        } catch (_) {}
      }
      try {
        var synth = win.speechSynthesis;
        var Utt = win.SpeechSynthesisUtterance;
        if (!synth || !Utt || typeof synth.speak !== 'function') return false;
        var voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
        var locals = (voices || []).filter(function (v) { return v && v.localService === true; });
        var langRe = lang !== 'en' ? new RegExp('^' + lang + '\\b', 'i') : null;
        var pick = (langRe && locals.filter(function (v) { return langRe.test(String(v.lang || '')); })[0])
          || locals.filter(function (v) { return /^en\b/i.test(String(v.lang || '')); })[0]
          || locals[0] || null;
        if (!pick) return false;
        if (typeof synth.cancel === 'function') synth.cancel();
        var u = new Utt(spokenForPrompt(textVal));
        u.voice = pick;
        u.lang = pick.lang || 'en-US';
        u.rate = 0.94;
        synth.speak(u);
        return 'device';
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
      var langs = selectedHomeLanguages();
      var stationMode = !!($('mp-station-mode') && $('mp-station-mode').checked);
      var qrKey = (($('mp-qr-key') && $('mp-qr-key').value) || '').trim();
      return {
        loader: loader,
        learner: learner.trim().slice(0, 40),
        homeLanguages: langs.length ? langs : undefined,
        includeGlossary: includeGlossaryOn(),
        stationBilingual: sb,
        mathRender: win.AlloPacketMathRender || (root && root.AlloPacketMathRender) || undefined,
        readAloudClips: (win.AlloPacketReadAloudClips && win.AlloPacketReadAloudClips.math_secondary) || undefined,
        stationMode: stationMode,
        qrPublicKey: qrKey,
        qrCrypto: win.AlloPacketQrCrypto || undefined,
      };
    }

    function refreshGlossaryPreview() {
      var box = $('mp-glossary-preview');
      var langs = selectedHomeLanguages();
      var lang = langs[0] || '';
      if (!box) return;
      box.textContent = '';
      if (!lang || !includeGlossaryOn() || !sb || typeof sb.getMathGlossary !== 'function') {
        box.hidden = true;
        box.removeAttribute('dir');
        return;
      }
      if (typeof sb.renderMathGlossaryPanel === 'function') {
        var count = sb.renderMathGlossaryPanel(doc, box, 'placement', lang, { max: 10 });
        if (count > 0 && langs.length > 1) {
          box.appendChild(el('p', 'hint', 'Selected home languages (' + langs.length + ' of 4): ' + langs.join(', ') + '. All selected languages include directions, glossary terms, and local spoken math fallback.'));
        }
        return;
      }
      var gl = sb.getMathGlossary('placement', lang);
      if (!gl || !Array.isArray(gl.terms) || !gl.terms.length) {
        box.hidden = true;
        return;
      }
      if (gl.dir === 'rtl') box.setAttribute('dir', 'rtl');
      else box.removeAttribute('dir');
      box.appendChild(el('strong', '', 'Bilingual math terms preview (' + (gl.name || lang) + '): '));
      box.appendChild(el('span', '', gl.terms.slice(0, 10).map(function (t) { return t.term + ' = ' + t.translation; }).join(' \u00b7 ')));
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
      var promptHost = $('mp-run-prompt');
      promptHost.textContent = '';
      appendMathNode(promptHost, it.prompt);
      $('mp-run-status').textContent = '';

      var biEl = $('mp-run-bi');
      var lang = selectedHomeLanguages()[0] || '';
      if (biEl) {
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

      var glossFold = $('mp-run-glossary');
      var glossBody = $('mp-run-glossary-body');
      var glossSum = $('mp-run-glossary-summary');
      if (glossFold && glossBody) {
        if (lang && includeGlossaryOn() && sb && typeof sb.renderMathGlossaryPanel === 'function') {
          var glCount = sb.renderMathGlossaryPanel(doc, glossBody, 'placement', lang, { max: 15 });
          var lpMeta = typeof sb.getLanguagePack === 'function' ? sb.getLanguagePack(lang) : null;
          if (glossSum) {
            glossSum.textContent = (lpMeta && lpMeta.strings && lpMeta.strings.glossary_heading ? lpMeta.strings.glossary_heading : 'Math vocabulary glossary')
              + (lpMeta && lpMeta.nativeName ? (' (' + lpMeta.nativeName + ')') : '');
          }
          glossFold.hidden = !(glCount > 0);
        } else {
          glossBody.textContent = '';
          glossFold.hidden = true;
        }
      }

      var host = $('mp-run-choices');
      host.textContent = '';
      var letters = 'ABCD';
      var choices = builder.arrangeChoices(it);
      choices.forEach(function (ch, ci) {
        var btn = el('button', 'btn');
        btn.appendChild(doc.createTextNode(letters.charAt(ci) + '. '));
        appendMathNode(btn, ch);
        btn.type = 'button';
        btn.setAttribute('data-live-choice', String(ci));
        btn.addEventListener('click', function () {
          cancelSpeech();
          var isRight = String(ch).trim().toLowerCase() === String(it.target).trim().toLowerCase();
          var ms = Math.max(100, Date.now() - liveState.itemStartedMs);
          var prefix = (builder.STRAND_META[it.strand] && builder.STRAND_META[it.strand].prefix) || 'ms_rat_';
          liveState.scores.push({ id: it.id, skill: it.skill || '', strand: it.strand, zone: it.zone, correct: isRight });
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

      var routesHost = $('mp-done-routes');
      if (routesHost) {
        routesHost.textContent = '';
        routesHost.appendChild(el('h3', '', 'Precision Next-Step Routing (Secondary Math & Math Intervention Studio)'));
        var rList = el('dl', '');
        ['rational_ops', 'proportions_algebra', 'geometry_data'].forEach(function (st) {
          var s = profile.strands[st];
          var ns = s.nextStep || null;
          if (!ns) return;
          rList.appendChild(el('dt', '', s.shortLabel + ' (' + s.trackLabel + ' Track)'));
          var dd = el('dd', '');
          dd.appendChild(el('p', 'hint', 'Recommended Secondary unit: ' + ns.unitTitle + ' (' + ns.unitId + ') \u00b7 Math Studio focus: ' + ns.studioTitle + '.'));
          var row = el('div', 'actions');
          var secLink = el('a', 'btn btn-small', 'Open Secondary Unit (' + ns.unitId + ')');
          secLink.setAttribute('href', ns.secondaryHref);
          secLink.setAttribute('data-mp-route-secondary', st);
          var stuLink = el('a', 'btn btn-small', 'Open Math Studio (' + ns.studioSkill + ')');
          stuLink.setAttribute('href', ns.studioHref);
          stuLink.setAttribute('data-mp-route-studio', st);
          row.appendChild(secLink);
          row.appendChild(stuLink);
          dd.appendChild(row);
          rList.appendChild(dd);
        });
        routesHost.appendChild(rList);
        routesHost.hidden = false;
      }

      var bridgeBox = $('mp-done-bridge');
      if (profile.recommendFoundationalBridge) {
        bridgeBox.textContent = '';
        bridgeBox.appendChild(el('strong', '', 'Foundational Math Bridge Recommended: '));
        bridgeBox.appendChild(doc.createTextNode('Zone 1 items were below 60% in at least one strand. Pair your track with '));
        var l1 = el('a', '', 'Visual Math Lessons');
        l1.setAttribute('href', 'packets-math-routines.html');
        var l2 = el('a', '', 'Math Fact Practice');
        l2.setAttribute('href', 'packets-math-practice.html');
        var l3 = el('a', '', 'Math Checks');
        l3.setAttribute('href', 'packets-check.html');
        var firstBridge = profile.foundationalStrands && profile.foundationalStrands[0] && profile.strands[profile.foundationalStrands[0]];
        var l4 = el('a', '', 'Math Intervention Studio');
        l4.setAttribute('href', (firstBridge && firstBridge.studioHref) || 'packets-math-studio.html#from=placement&skill=signedOps');
        bridgeBox.appendChild(l1);
        bridgeBox.appendChild(doc.createTextNode(', '));
        bridgeBox.appendChild(l2);
        bridgeBox.appendChild(doc.createTextNode(', '));
        bridgeBox.appendChild(l3);
        bridgeBox.appendChild(doc.createTextNode(', or '));
        bridgeBox.appendChild(l4);
        bridgeBox.appendChild(doc.createTextNode('.'));
        bridgeBox.hidden = false;
      } else {
        bridgeBox.hidden = true;
      }
      announce('Math check complete. Per-strand track profile and next-step links are ready.');
      if ($('mp-done-heading') && typeof $('mp-done-heading').focus === 'function') {
        try { $('mp-done-heading').focus(); } catch (_) {}
      }
    }

    if ($('mp-lang')) {
      $('mp-lang').addEventListener('change', refreshGlossaryPreview);
    }
    if ($('mp-include-glossary')) {
      $('mp-include-glossary').addEventListener('change', refreshGlossaryPreview);
    }
    buildExtraLangCheckboxes();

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
        var mode = speakLocal(liveState.items[liveState.index].prompt);
        $('mp-run-status').textContent = mode === 'recorded'
          ? 'Playing pre-recorded spoken math voice.'
          : (mode ? 'Reading aloud using an on-device voice.' : 'No on-device voice is available in this browser.');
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

    if ($('mp-download-docx')) {
      $('mp-download-docx').addEventListener('click', function () {
        if (!builder) return;
        var btn = $('mp-download-docx');
        btn.disabled = true;
        $('mp-setup-status').textContent = 'Building editable Word paper check and detached Teacher Placement Scoring Guide (.docx)...';
        ensureDocxReady().then(function (libs) {
          return buildPlacementDocxBytes(builder, libs.docxApi, libs.zipApi, {
            homeLanguages: selectedHomeLanguages(),
            stationBilingual: sb,
            answerKeyOn: true,
          }, win, doc);
        }).then(function (res) {
          downloadBlob(new win.Blob([res.bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), res.filename);
          $('mp-setup-status').textContent = 'Saved ' + res.filename + ' (editable Word check with OMML equations, embedded SVGs, and detached Teacher Placement Scoring Guide).';
          announce('Saved editable Word Math Placement Check and Teacher Scoring Guide.');
        }).catch(function (err) {
          $('mp-setup-status').textContent = (err && err.message) || 'Could not build the editable Word check.';
        }).finally(function () {
          btn.disabled = false;
        });
      });
    }

    if ($('mp-download-guide-docx')) {
      $('mp-download-guide-docx').addEventListener('click', function () {
        if (!builder) return;
        var btn = $('mp-download-guide-docx');
        btn.disabled = true;
        $('mp-setup-status').textContent = 'Building standalone Detached Teacher Placement Scoring Guide (.docx)...';
        ensureDocxReady().then(function (libs) {
          return buildPlacementScoringGuideDocxBytes(builder, libs.docxApi, libs.zipApi, {
            homeLanguages: selectedHomeLanguages(),
            stationBilingual: sb,
          }, win, doc);
        }).then(function (res) {
          downloadBlob(new win.Blob([res.bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), res.filename);
          $('mp-setup-status').textContent = 'Saved ' + res.filename + ' (detached Teacher Placement Scoring Guide with cutoffs and next-step routing).';
          announce('Saved Detached Teacher Placement Scoring Guide.');
        }).catch(function (err) {
          $('mp-setup-status').textContent = (err && err.message) || 'Could not build the Teacher Scoring Guide.';
        }).finally(function () {
          btn.disabled = false;
        });
      });
    }

    if ($('mp-download-paper')) {
      $('mp-download-paper').addEventListener('click', function () {
        if (!builder) return;
        var lang = selectedHomeLanguages()[0] || '';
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
          if (s.nextStep) {
            lines.push('  Secondary Math Unit: ' + s.nextStep.unitId + ' (' + s.nextStep.unitTitle + ') -> ' + s.nextStep.secondaryHref);
            lines.push('  Math Intervention Studio: ' + s.nextStep.studioSkill + ' (' + s.nextStep.studioTitle + ') -> ' + s.nextStep.studioHref);
          }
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
    buildPlacementDocxBytes: buildPlacementDocxBytes,
    buildPlacementScoringGuideDocxBytes: buildPlacementScoringGuideDocxBytes,
    formatMathSpeech: formatMathSpeech,
    HOME_LANGUAGES: HOME_LANGUAGES,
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
