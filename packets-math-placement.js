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
    var adaptive = o.adaptive === true;
    var largePrint = o.largePrint === true || String(o.density || '').toLowerCase() === 'large_print';
    var mr = o.mathRender || (root && root.AlloPacketMathRender) || null;
    var fmtHtml = function (txt) {
      if (mr && typeof mr.renderMathHtml === 'function') {
        try { return mr.renderMathHtml(txt || ''); } catch (_) {}
      }
      return escHtml(txt || '');
    };
    var items = Array.isArray(builder && builder.PLACEMENT_ITEMS) ? builder.PLACEMENT_ITEMS : [];
    var hsItems = Array.isArray(builder && builder.HS_CEILING_ITEMS) ? builder.HS_CEILING_ITEMS : [];
    var letters = 'ABCD';
    var title = adaptive
      ? 'Adaptive 3-Strand Math Practice-Track Check (MST + HS Ceiling · Paper Copy)'
      : '3-Strand Math Practice-Track Check (Paper Copy)';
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

    var mstKeyHtml = '';
    if (adaptive && hsItems.length) {
      qHtml.push('<h2>Section D: Adaptive Stretch · Grades 9\u201312 HS Ceiling Extension (Items 25\u201330)</h2><ol start="25">');
      hsItems.forEach(function (it) {
        qNum += 1;
        var arranged = typeof builder.arrangeChoices === 'function' ? builder.arrangeChoices(it) : it.choices.slice();
        var correctIdx = arranged.indexOf(it.target);
        var correctLetter = correctIdx >= 0 ? letters.charAt(correctIdx) : 'A';
        var rt = (builder.SKILL_ROUTING && builder.SKILL_ROUTING[it.skill]) || null;
        var routeCell = rt
          ? ('<code>' + escHtml(rt.unit) + '</code> (' + escHtml(rt.unitTitle) + ') &middot; Studio: <code>' + escHtml(rt.studioSkill) + '</code>')
          : '&mdash;';
        var svgHtml = typeof builder.buildPlacementItemSvg === 'function' ? builder.buildPlacementItemSvg(it) : '';
        keyRows.push('<tr><td>' + qNum + '</td><td>' + escHtml(it.id) + '</td><td>HS Ceiling</td><td><strong>' + escHtml(correctLetter) + '. ' + fmtHtml(it.target) + '</strong></td><td>' + routeCell + '</td></tr>');
        qHtml.push('<li class="q"><p class="qp">' + fmtHtml(it.prompt) + '</p>'
          + (svgHtml ? ('<div class="q-svg" aria-hidden="true">' + svgHtml + '</div>') : '')
          + '<ul class="ch">'
          + arranged.map(function (c, ci) {
            return '<li><span class="ltr">' + letters.charAt(ci) + '.</span> ' + fmtHtml(c) + '</li>';
          }).join('')
          + '</ul></li>');
      });
      qHtml.push('</ol>');
      var cfgMap = (builder && builder.MST_CONFIG) || {};
      var mstRows = ['rational_ops', 'proportions_algebra', 'geometry_data'].map(function (stId) {
        var c = cfgMap[stId];
        if (!c) return '';
        var p = c.panels || {};
        var lbl = (builder.STRAND_META && builder.STRAND_META[stId] && builder.STRAND_META[stId].label) || stId;
        return '<tr><td>' + escHtml(lbl) + '</td><td><code>' + escHtml((c.routing || []).join(', ')) + '</code></td><td><code>' + escHtml((p.bridge || []).join(', ')) + '</code></td><td><code>' + escHtml((p.builder || []).join(', ')) + '</code></td><td><code>' + escHtml((p.stretch || []).join(', ')) + '</code></td></tr>';
      }).join('');
      mstKeyHtml = '<section class="mst-key" data-mp-mst-key="1"><h2>MST Routing Key &amp; HS Ceiling Summary</h2>'
        + '<p class="note"><strong>15-Item Adaptive MST Routing (5 items per strand):</strong> Give the 3 Stage-1 Routing items first. '
        + '<strong>0\u20131 right</strong> &rarr; Bridge Panel (Zone 1) &middot; '
        + '<strong>2 right</strong> &rarr; Builder Panel (Zone 2) &middot; '
        + '<strong>3 right</strong> &rarr; Stretch Panel (Grades 9\u201312 HS Ceiling). '
        + '<strong>HS Readiness (<code>hsReady</code>):</strong> &ge;50% on attempted HS Ceiling items (<code>ms_rat_9/10</code>, <code>ms_alg_9/10</code>, <code>ms_geo_9/10</code>).</p>'
        + '<table aria-label="MST routing key and high school ceiling summary"><thead><tr><th scope="col">Strand</th><th scope="col">Stage 1 Routing (3)</th><th scope="col">Bridge (0\u20131/3)</th><th scope="col">Builder (2/3)</th><th scope="col">Stretch · HS Ceiling (3/3)</th></tr></thead><tbody>'
        + mstRows + '</tbody></table></section>';
    }

    var css = [
      '@page{size:letter;margin:0.55in}',
      'body{font-family:Arial,Helvetica,sans-serif;color:#111;background:#fff;margin:0;padding:18px;line-height:1.45}',
      '.wrap{max-width:760px;margin:0 auto}h1{margin:0 0 6px;font-size:20px}h2{margin:18px 0 8px;font-size:15px;border-bottom:1.5px solid #111;padding-bottom:3px}',
      '.fields{margin:0 0 10px;font-size:13px}.note,.bi{padding:8px 10px;border:1px solid #444;border-radius:6px;margin:8px 0;font-size:13px}',
      '.q{margin-bottom:10px;break-inside:avoid}.qp{margin:0 0 4px;font-weight:700;font-size:13.5px}',
      '.q-svg{margin:4px 0 6px}.q-svg svg{max-width:300px;height:auto;display:block}',
      '.ch{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px;font-size:13px}',
      '.ltr{font-weight:700}.key-page{page-break-before:always;margin-top:24px}.mst-key{margin:12px 0}',
      'table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #444;padding:4px 6px;text-align:left}th{background:#f1f5f9}',
      largePrint ? 'body{font-size:18pt;line-height:1.55}h1{font-size:22pt}h2{font-size:19pt}.qp,.ch,.fields,.note,.bi{font-size:18pt}.ch{grid-template-columns:1fr;gap:8px}.q-svg svg{max-width:420px}table{font-size:14pt}' : '',
      (mr && typeof mr.MATH_RENDER_CSS === 'string') ? mr.MATH_RENDER_CSS : '',
      '@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}',
      '@media(forced-colors:active){body,.note,.bi,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}',
      '@media print{body{padding:0}}',
    ].join('');

    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="' + PAPER_CSP + '">'
      + '<meta name="referrer" content="no-referrer">'
      + '<title>' + escHtml(title) + '</title><style>' + css + '</style></head><body><main class="wrap">'
      + '<h1>' + escHtml(title) + '</h1>'
      + '<p class="fields">Code Name: ________________________ &nbsp;&nbsp; Date: ______________</p>'
      + '<p class="note">Informal practice-track finder only (not a standardized test). Circle one answer for each item. Show scratch work in the margins if helpful.</p>'
      + langBanner
      + qHtml.join('')
      + '<section class="key-page"><h2>Teacher Answer Key &amp; Per-Strand Placement Rules</h2>'
      + mstKeyHtml
      + '<p class="note"><strong>Per-strand placement (score each 8-item section independently):</strong><br>'
      + '&bull; <strong>Bridge Track:</strong> Total &lt; 60% (0\u20134 of 8) OR Zone 1 &lt; 60% (0\u20131 of 3). If Zone 1 &lt; 60%, pair with Visual Math Lessons or foundational Math Checks.<br>'
      + '&bull; <strong>Builder Track:</strong> Total 60%\u201379% (5\u20136 of 8) with Zone 1 &ge; 60%.<br>'
      + '&bull; <strong>Stretch Track:</strong> Total &ge; 80% (7\u20138 of 8) AND Zone 3 &ge; 50% (1\u20132 of 2).</p>'
      + '<table aria-label="Math placement teacher answer key"><thead><tr><th scope="col">#</th><th scope="col">Item ID</th><th scope="col">Zone</th><th scope="col">Answer</th><th scope="col">Recommended Secondary Unit &amp; Math Studio Skill</th></tr></thead><tbody>'
      + keyRows.join('')
      + '</tbody></table></section></main></body></html>';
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
      filename: o.filename || (o.adaptive ? 'math-placement-mst-check-and-scoring-guide.docx' : 'math-placement-check-and-scoring-guide.docx'),
      win: win || root,
      doc: doc || (win && win.document) || null,
    };
    if (o.density) dOpts.density = String(o.density);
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
      filename: o.filename || (o.adaptive ? 'math-placement-mst-teacher-scoring-guide.docx' : 'math-placement-teacher-scoring-guide.docx'),
      win: win || root,
      doc: doc || (win && win.document) || null,
    };
    if (o.density) dOpts.density = String(o.density);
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

  function mapPlacementToMathPathwayStep(profile) {
    if (!profile || !profile.strands) return 11;
    var strands = profile.strands;
    var totRight = 0;
    var totItems = 0;
    ['rational_ops', 'proportions_algebra', 'geometry_data'].forEach(function (st) {
      var s = strands[st];
      if (!s) return;
      totRight += Number(s.correct) || 0;
      totItems += Number(s.total) || 0;
    });
    var overallPct = totItems > 0 ? Math.round((100 * totRight) / totItems) : 0;
    if (profile.recommendFoundationalBridge || (totItems > 0 && overallPct < 35)) {
      var found = Array.isArray(profile.foundationalStrands) ? profile.foundationalStrands : [];
      if (found.indexOf('rational_ops') >= 0 || (strands.rational_ops && strands.rational_ops.pct < 40)) return 8;
      if (found.indexOf('proportions_algebra') >= 0 && found.indexOf('geometry_data') < 0) return 10;
      if (found.indexOf('geometry_data') >= 0 && found.indexOf('proportions_algebra') < 0) return 9;
      if (strands.proportions_algebra && strands.proportions_algebra.pct < 50) return 10;
      return 8;
    }
    var track = String(profile.overallTrack || '').toLowerCase();
    if (track === 'stretch' || track === 'advanced') return 13;
    if (track === 'builder') return 12;
    return 11;
  }

  function buildMathPathwayHandoffUrl(profile, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var step = mapPlacementToMathPathwayStep(profile);
    var parts = ['from=math_placement', 'step=' + step];
    var student = String(o.student || o.learner || '').trim().slice(0, 40);
    if (student) parts.push('student=' + encodeURIComponent(student));
    parts.push('zen=' + (o.zen === false ? '0' : '1'));
    var lang = String(o.lang || '').trim().toLowerCase();
    if (lang && lang !== 'en' && /^[a-z]{2,3}(?:-[a-z0-9]{2,4})?$/.test(lang)) {
      parts.push('lang=' + encodeURIComponent(lang));
    }
    return 'packets-math-pathway.html#' + parts.join('&');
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

    function ensurePlacementAudio(promptOrAll) {
      var haveStore = !!(win.AlloPacketReadAloudClips && win.AlloPacketReadAloudClips.math_secondary && win.AlloPacketReadAloudClips.math_secondary.clips);
      var loadIdx = function () {
        if (win.AlloPacketReadAloudMathSecondaryLoader) return Promise.resolve(win.AlloPacketReadAloudMathSecondaryLoader);
        return loadOptionalScript('packets_math_secondary_audio_shards/index.js').then(function () {
          return win.AlloPacketReadAloudMathSecondaryLoader || null;
        });
      };
      if (promptOrAll === 'all') {
        var existingLdr = win.AlloPacketReadAloudMathSecondaryLoader;
        if (haveStore && (!existingLdr || (existingLdr.shards || []).every(function (s) { return win.AlloPacketReadAloudClips.math_secondary.loadedShards && win.AlloPacketReadAloudClips.math_secondary.loadedShards[s.id]; }))) {
          return null;
        }
        return loadIdx().then(function (ldr) {
          if (ldr && typeof ldr.ensureAll === 'function') return ldr.ensureAll();
          return null;
        });
      }
      if (haveStore && loader && typeof loader.readAloudClipKey === 'function') {
        var k0 = loader.readAloudClipKey(promptOrAll);
        if (k0 && win.AlloPacketReadAloudClips.math_secondary.clips[k0]) return null;
      }
      return loadIdx().then(function (ldr) {
        if (!ldr) return null;
        if (typeof ldr.ensureForText === 'function') return ldr.ensureForText(promptOrAll);
        if (typeof ldr.ensureAll === 'function') return ldr.ensureAll();
        return null;
      });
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
          var mNode = mr.renderMathNodes(doc, txt);
          if (mNode) {
            if (parent.tagName === 'BUTTON' && !parent.getAttribute('aria-label')) {
              var srSpan = mNode.querySelector && mNode.querySelector('.sr-only');
              var spokenLbl = srSpan ? String(srSpan.textContent || '').trim() : '';
              if (spokenLbl) { parent.setAttribute('aria-label', spokenLbl); srSpan.setAttribute('aria-hidden', 'true'); }
            }
            parent.appendChild(mNode);
            return;
          }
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

    function speakDeviceFallback(textVal, lang) {
      try {
        var synth = win.speechSynthesis;
        var Utt = win.SpeechSynthesisUtterance;
        if (!synth || !Utt || typeof synth.speak !== 'function') return false;
        var voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
        var locals = (voices || []).filter(function (v) { return v && v.localService === true; });
        var langRe = lang && lang !== 'en' ? new RegExp('^' + lang + '\\b', 'i') : null;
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

    function speakLocal(textVal) {
      cancelSpeech();
      var lang = (($('mp-lang') && $('mp-lang').value) || 'en').trim().toLowerCase() || 'en';
      // When in English, prefer the embedded Vertex AI Kore MP3 clip if loaded; fall back to local speechSynthesis if playback rejects (e.g. autoplay/CSP).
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
              if (p && typeof p.catch === 'function') {
                p.catch(function () {
                  if (activeAudio === audio) activeAudio = null;
                  var fb = speakDeviceFallback(textVal, lang);
                  var stEl = $('mp-run-status');
                  if (stEl) {
                    stEl.textContent = fb
                      ? 'Reading aloud using an on-device voice.'
                      : 'No on-device voice is available in this browser.';
                  }
                });
              }
              return 'recorded';
            }
          }
        } catch (_) {}
      }
      return speakDeviceFallback(textVal, lang);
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

    function isAdaptiveOn() {
      var cb = $('mp-adaptive');
      return !!(cb && cb.checked);
    }

    function isLargePrintOn() {
      var cb = $('mp-docx-large-print');
      return !!(cb && cb.checked);
    }

    function mountAdaptiveToggle() {
      if ($('mp-adaptive')) return;
      var anchor = $('mp-start-live');
      if (!anchor || !anchor.parentNode) return;
      var lbl = el('label', 'radio');
      lbl.setAttribute('data-mp-adaptive-wrap', '1');
      var cb = doc.createElement('input');
      cb.type = 'checkbox';
      cb.id = 'mp-adaptive';
      cb.checked = false;
      lbl.appendChild(cb);
      lbl.appendChild(el('span', '', 'Adaptive MST mode (15 items, faster + Grades 9\u201312 HS ceiling)'));
      anchor.parentNode.insertBefore(lbl, anchor);
    }

    function currentOpts(learnerOverride) {
      var learner = learnerOverride != null ? String(learnerOverride) : (($('mp-learner') && $('mp-learner').value) || '');
      var langs = selectedHomeLanguages();
      var stationMode = !!($('mp-station-mode') && $('mp-station-mode').checked);
      var qrKey = (($('mp-qr-key') && $('mp-qr-key').value) || '').trim();
      return {
        loader: loader,
        learner: learner.trim().slice(0, 40),
        adaptive: isAdaptiveOn(),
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
      var sumSupports = {};
      if (liveState.adaptive) sumSupports.mst_adaptive = 1;
      if (profile.hsReady) sumSupports.hs_ready = 1;
      itemsOut.push({
        n: itemsOut.length + 1,
        itemId: 'ms_pl_summary',
        activity: 'math_placement_summary',
        word: builder.MEASURE,
        target: '',
        responses: [tokens + (profile.hsTotal ? (';hs:' + (profile.hsReady ? 'ready' : 'building') + ':' + profile.hsCorrect + '/' + profile.hsTotal) : '')],
        attempts: 1,
        firstTry: true,
        correct: true,
        done: true,
        ms: 500,
        supports: sumSupports,
        practice: true,
        flag: '',
      });

      return {
        kind: 'alloflow-take-home-result',
        schemaVersion: 3,
        player: 'alloflow-word-sounds-take-home/2',
        sessionId: liveState.sessionId,
        adaptive: !!liveState.adaptive,
        hsReady: !!profile.hsReady,
        diagCounts: profile.diagCounts || {},
        packet: {
          id: liveState.adaptive ? 'hs-math-placement-mst-v1' : 'hs-math-placement-v1',
          version: '1',
          engine: 'alloflow-packet/1',
          form: '',
          mode: 'practice',
          measure: builder.MEASURE,
        },
        lessonId: liveState.adaptive ? 'hs-math-placement-mst-v1' : 'hs-math-placement-v1',
        revision: '1',
        lessonTitle: liveState.adaptive ? 'Adaptive 3-Strand Math Practice-Track Check (15 Items)' : '3-Strand Math Practice-Track Check',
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
      var totalShown = liveState.adaptive ? 15 : items.length;
      $('mp-run-kicker').textContent = 'Question ' + (idx + 1) + ' of ' + totalShown + (liveState.adaptive ? ' (Adaptive MST)' : '');
      $('mp-run-heading').textContent = it.strandLabel || '3-Strand Math Check';
      var promptHost = $('mp-run-prompt');
      promptHost.textContent = '';
      appendMathNode(promptHost, it.prompt);
      var visHost = $('mp-run-visual');
      if (!visHost && promptHost && promptHost.parentNode) {
        visHost = el('div', 'mp-visual');
        visHost.id = 'mp-run-visual';
        visHost.setAttribute('data-mp-visual', '1');
        promptHost.parentNode.insertBefore(visHost, promptHost.nextSibling);
      }
      if (visHost) {
        var wasOpen = !!visHost.querySelector('details.math-model-table-disclosure[open]');
        visHost.textContent = '';
        var svgMarkup = typeof builder.buildPlacementItemSvg === 'function' ? builder.buildPlacementItemSvg(it) : '';
        if (svgMarkup && appendStaticSvgDom(visHost, svgMarkup)) {
          visHost.hidden = false;
          var svgNode = visHost.querySelector('svg');
          var labels = [];
          if (svgNode) {
            var texts = svgNode.querySelectorAll('text');
            for (var ti = 0; ti < texts.length; ti++) {
              var tv = String(texts[ti].textContent || '').replace(/\s+/g, ' ').trim();
              if (tv && labels.indexOf(tv) < 0) labels.push(tv);
            }
          }
          var pSpec = {
            kind: 'placement-visual',
            caption: 'Visual stimulus details for question ' + (idx + 1),
            summary: (it.strandLabel ? (it.strandLabel + ' visual stimulus. ') : 'Math placement visual stimulus. ') + (labels.length ? ('Visible labels on diagram: ' + labels.join(', ') + '.') : 'Refer to the question prompt.'),
            headers: ['Detail', 'Value'],
            rows: [
              ['Strand', String(it.strandLabel || '3-Strand Math Check')],
              ['Diagram labels', labels.length ? labels.join(', ') : 'Unlabeled grid / shape'],
              ['Answer', 'Not shown in visual stimulus']
            ]
          };
          var mr = (win && win.AlloPacketMathRender) || (typeof globalThis === 'object' && globalThis && globalThis.AlloPacketMathRender) || null;
          var disc = null;
          if (mr && typeof mr.createVisualModelDisclosure === 'function') {
            disc = mr.createVisualModelDisclosure(doc, pSpec);
          } else {
            disc = doc.createElement('details');
            disc.className = 'math-model-table-disclosure';
            disc.setAttribute('data-model-kind', pSpec.kind);
            var dSum = doc.createElement('summary');
            dSum.textContent = 'Show visual model as text and table';
            disc.appendChild(dSum);
            var dBody = doc.createElement('div');
            dBody.className = 'math-model-table-body';
            var dP = doc.createElement('p');
            dP.className = 'math-model-text-summary';
            dP.textContent = pSpec.summary;
            dBody.appendChild(dP);
            var dTbl = doc.createElement('table');
            dTbl.className = 'math-model-data-table';
            var dCap = doc.createElement('caption');
            dCap.textContent = pSpec.caption;
            dTbl.appendChild(dCap);
            var dThead = doc.createElement('thead');
            var dHtr = doc.createElement('tr');
            pSpec.headers.forEach(function (hTxt) {
              var th = doc.createElement('th');
              th.setAttribute('scope', 'col');
              th.textContent = hTxt;
              dHtr.appendChild(th);
            });
            dThead.appendChild(dHtr);
            dTbl.appendChild(dThead);
            var dTbody = doc.createElement('tbody');
            pSpec.rows.forEach(function (rArr) {
              var tr = doc.createElement('tr');
              rArr.forEach(function (cellTxt, ci) {
                var cell = doc.createElement(ci === 0 ? 'th' : 'td');
                if (ci === 0) cell.setAttribute('scope', 'row');
                cell.textContent = cellTxt;
                tr.appendChild(cell);
              });
              dTbody.appendChild(tr);
            });
            dTbl.appendChild(dTbody);
            dBody.appendChild(dTbl);
            disc.appendChild(dBody);
          }
          if (disc) {
            if (wasOpen) disc.open = true;
            visHost.appendChild(disc);
          }
        } else {
          visHost.hidden = true;
        }
      }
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
          var chosenDiag = (!isRight && it.distractorDiags && it.distractorDiags[ch]) ? it.distractorDiags[ch] : '';
          var supObj = {};
          if (liveState.adaptive) supObj.mst_adaptive = 1;
          if (it._mstPanel) supObj['mst_panel_' + it._mstPanel] = 1;
          if (chosenDiag) supObj[chosenDiag] = 1;
          liveState.scores.push({
            id: it.id,
            skill: it.skill || '',
            strand: it.strand,
            zone: it.zone,
            hsCeiling: !!it.hsCeiling,
            mstPanel: it._mstPanel || undefined,
            correct: isRight,
            response: ch,
            diag: chosenDiag || undefined,
          });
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
            supports: supObj,
            practice: null,
            flag: '',
          });
          // Adaptive MST routing: after finishing 3 routing items for a strand, enqueue the 2 routed panel items, then the next strand's 3 routing items
          if (liveState.adaptive && liveState.mstQueue && typeof builder.selectAdaptivePanel === 'function') {
            var q = liveState.mstQueue;
            q.stepInStrand += 1;
            if (q.stepInStrand === 3) {
              var stId = q.strands[q.strandIdx];
              var routed = builder.selectAdaptivePanel(stId, liveState.scores);
              routed.items.forEach(function (pit) {
                liveState.items.push(Object.assign({}, pit, { _mstPanel: routed.panelKey }));
              });
            } else if (q.stepInStrand === 5) {
              q.strandIdx += 1;
              q.stepInStrand = 0;
              if (q.strandIdx < q.strands.length) {
                var nextSt = q.strands[q.strandIdx];
                var nextCfg = builder.MST_CONFIG && builder.MST_CONFIG[nextSt];
                if (nextCfg && Array.isArray(nextCfg.routing)) {
                  nextCfg.routing.forEach(function (rid) {
                    var found = (builder.ALL_PLACEMENT_ITEMS || builder.PLACEMENT_ITEMS).filter(function (x) { return x.id === rid; })[0];
                    if (found) liveState.items.push(found);
                  });
                }
              }
            }
          }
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
      var mappedStep = mapPlacementToMathPathwayStep(profile);
      var langForPathway = selectedHomeLanguages()[0] || '';
      var studentCodeForPathway = liveState.learner || '';
      var pathwayZenHref = buildMathPathwayHandoffUrl(profile, {
        student: studentCodeForPathway,
        lang: langForPathway,
        zen: true,
      });
      var pathwayTeacherHref = buildMathPathwayHandoffUrl(profile, {
        student: studentCodeForPathway,
        lang: langForPathway,
        zen: false,
      });
      var topPathLink = $('mp-pathway-link');
      if (topPathLink) {
        topPathLink.setAttribute('href', pathwayZenHref);
        topPathLink.textContent = 'Continue in Guided Math Pathway (Step ' + mappedStep + ')';
      }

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
        routesHost.appendChild(el('h3', '', 'Guided Math Pathway & Precision Next-Step Routing'));
        var gpRow = el('div', 'actions');
        var gpStudentLink = el('a', 'btn btn-small', 'Continue in Guided Math Pathway (Step ' + mappedStep + ' \u00b7 Student Focus)');
        gpStudentLink.setAttribute('href', pathwayZenHref);
        gpStudentLink.setAttribute('data-mp-guided-pathway-route', '1');
        var gpTeacherLink = el('a', 'btn btn-small', 'Open Guided Math Teacher View (Step ' + mappedStep + ')');
        gpTeacherLink.setAttribute('href', pathwayTeacherHref);
        gpTeacherLink.setAttribute('data-mp-guided-pathway-teacher', '1');
        gpRow.appendChild(gpStudentLink);
        gpRow.appendChild(gpTeacherLink);
        routesHost.appendChild(gpRow);
        var rList = el('dl', '');
        ['rational_ops', 'proportions_algebra', 'geometry_data'].forEach(function (st) {
          var s = profile.strands[st];
          var ns = s.nextStep || null;
          if (!ns) return;
          rList.appendChild(el('dt', '', s.shortLabel + ' (' + s.trackLabel + ' Track' + (s.capstoneReady ? ' \u00b7 Alg 2 / Stats Capstone Ready' : '') + ')'));
          var dd = el('dd', '');
          dd.appendChild(el('p', 'hint', 'Recommended Secondary unit: ' + ns.unitTitle + ' (' + ns.unitId + ') \u00b7 Math Studio focus: ' + ns.studioTitle + '.'));
          var row = el('div', 'actions');
          var secLink = el('a', 'btn btn-small', (s.capstoneReady && s.capstoneStep) ? ('Algebra 2 / Statistics Capstone (' + s.capstoneStep.unitId + ')') : ('Open Secondary Unit (' + ns.unitId + ')'));
          if (s.capstoneReady && s.capstoneStep) {
            secLink.setAttribute('data-mp-capstone-route', s.capstoneStep.unitId);
            secLink.setAttribute('href', s.capstoneStep.secondaryHref);
          } else {
            secLink.setAttribute('href', ns.secondaryHref);
          }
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
        bridgeBox.appendChild(doc.createTextNode('Zone 1 items were below 60% in at least one strand. Start in '));
        var l0 = el('a', '', 'Guided Math Pathway (Step ' + mappedStep + ')');
        l0.setAttribute('href', pathwayZenHref);
        var l1 = el('a', '', 'Visual Math Lessons');
        l1.setAttribute('href', 'packets-math-routines.html');
        var l2 = el('a', '', 'Math Fact Practice');
        l2.setAttribute('href', 'packets-math-practice.html');
        var l3 = el('a', '', 'Math Checks');
        l3.setAttribute('href', 'packets-check.html');
        var firstBridge = profile.foundationalStrands && profile.foundationalStrands[0] && profile.strands[profile.foundationalStrands[0]];
        var l4 = el('a', '', 'Math Intervention Studio');
        l4.setAttribute('href', (firstBridge && firstBridge.studioHref) || 'packets-math-studio.html#from=placement&skill=signedOps');
        bridgeBox.appendChild(l0);
        bridgeBox.appendChild(doc.createTextNode(', '));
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
        var useAdaptive = isAdaptiveOn() && builder.MST_CONFIG && typeof builder.selectAdaptivePanel === 'function';
        var startItems = builder.PLACEMENT_ITEMS.slice();
        var mstQueue = null;
        if (useAdaptive) {
          var strands = ['rational_ops', 'proportions_algebra', 'geometry_data'];
          var firstIds = builder.MST_CONFIG[strands[0]].routing;
          startItems = firstIds.map(function (rid) {
            return (builder.ALL_PLACEMENT_ITEMS || builder.PLACEMENT_ITEMS).filter(function (x) { return x.id === rid; })[0];
          }).filter(Boolean);
          mstQueue = { strands: strands, strandIdx: 0, stepInStrand: 0 };
        }
        liveState = {
          sessionId: 'mp-' + Date.now().toString(36),
          learner: learner,
          adaptive: useAdaptive,
          mstQueue: mstQueue,
          startedMs: Date.now(),
          startedIso: new Date().toISOString(),
          itemStartedMs: Date.now(),
          items: startItems,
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
        var promptTxt = liveState.items[liveState.index].prompt;
        var runSpeak = function () {
          var mode = speakLocal(promptTxt);
          $('mp-run-status').textContent = mode === 'recorded'
            ? 'Playing pre-recorded spoken math voice.'
            : (mode ? 'Reading aloud using an on-device voice.' : 'No on-device voice is available in this browser.');
        };
        var p = ensurePlacementAudio(promptTxt);
        if (p && typeof p.then === 'function') {
          $('mp-run-status').textContent = 'Loading spoken math voice on this device...';
          p.then(runSpeak, runSpeak);
        } else {
          runSpeak();
        }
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
        var doDl = function () {
          try {
            var built = builder.buildHtml(currentOpts());
            downloadBlob(new win.Blob([built.html], { type: 'text/html;charset=utf-8' }), built.name);
            $('mp-setup-status').textContent = 'Saved ' + built.name + ' (offline single file, zero AI, connect-src none).';
            announce('Saved offline Math Practice-Track Check.');
          } catch (err) {
            $('mp-setup-status').textContent = (err && err.message) || 'Could not build the offline check file.';
          }
        };
        var p = ensurePlacementAudio('all');
        if (p && typeof p.then === 'function') p.then(doDl, doDl);
        else doDl();
      });
    }

    if ($('mp-try-preview')) {
      $('mp-try-preview').addEventListener('click', function () {
        if (!builder || !loader) return;
        var doPrev = function () {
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
        };
        var p = ensurePlacementAudio('all');
        if (p && typeof p.then === 'function') p.then(doPrev, doPrev);
        else doPrev();
      });
    }

    if ($('mp-download-docx')) {
      $('mp-download-docx').addEventListener('click', function () {
        if (!builder) return;
        var btn = $('mp-download-docx');
        btn.disabled = true;
        $('mp-setup-status').textContent = 'Building editable Word paper check and detached Teacher Placement Scoring Guide (.docx)...';
        var lp = isLargePrintOn();
        var ad = isAdaptiveOn();
        ensureDocxReady().then(function (libs) {
          return buildPlacementDocxBytes(builder, libs.docxApi, libs.zipApi, {
            adaptive: ad,
            density: lp ? 'large_print' : 'standard',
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
        var lp = isLargePrintOn();
        var ad = isAdaptiveOn();
        ensureDocxReady().then(function (libs) {
          return buildPlacementScoringGuideDocxBytes(builder, libs.docxApi, libs.zipApi, {
            adaptive: ad,
            density: lp ? 'large_print' : 'standard',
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
        var ad = isAdaptiveOn();
        var lp = isLargePrintOn();
        var paperHtml = buildPaperPlacementHtml(builder, {
          langCode: lang,
          stationBilingual: sb,
          adaptive: ad,
          largePrint: lp,
          density: lp ? 'large_print' : 'standard',
        });
        downloadBlob(new win.Blob([paperHtml], { type: 'text/html;charset=utf-8' }), ad ? 'math-placement-mst-paper-and-key.html' : 'math-placement-check-paper-and-key.html');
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
        var doBatch = function () {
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
        };
        var pBatch = ensurePlacementAudio('all');
        if (pBatch && typeof pBatch.then === 'function') pBatch.then(doBatch, doBatch);
        else doBatch();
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
        var copyStep = mapPlacementToMathPathwayStep(p);
        lines.push('Guided Math Pathway Start: Step ' + copyStep + ' -> ' + buildMathPathwayHandoffUrl(p, {
          student: liveState.learner || '',
          lang: selectedHomeLanguages()[0] || '',
          zen: true,
        }));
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

    function appendStaticSvgDom(parent, svgMarkup) {
      var raw = String(svgMarkup || '').trim();
      if (!raw || raw.indexOf('<svg') < 0) return false;
      var SVG_NS = ['http:', '', 'www.w3.org', '2000', 'svg'].join('/');
      var ALLOWED_TAGS = { svg: 1, rect: 1, line: 1, circle: 1, ellipse: 1, polygon: 1, path: 1, text: 1 };
      var ALLOWED_ATTR = {
        viewbox: 'viewBox', width: 'width', height: 'height', role: 'role',
        'aria-label': 'aria-label', 'aria-hidden': 'aria-hidden', focusable: 'focusable', d: 'd',
        x: 'x', y: 'y', x1: 'x1', y1: 'y1', x2: 'x2', y2: 'y2', cx: 'cx', cy: 'cy', r: 'r', rx: 'rx', ry: 'ry',
        points: 'points', fill: 'fill', stroke: 'stroke', 'stroke-width': 'stroke-width',
        'stroke-dasharray': 'stroke-dasharray', 'font-family': 'font-family', 'font-size': 'font-size',
        'font-weight': 'font-weight', 'text-anchor': 'text-anchor',
      };
      var openSvg = /<svg\b([^>]*)>([\s\S]*?)<\/svg>/i.exec(raw);
      if (!openSvg) return false;
      var svgEl = doc.createElementNS(SVG_NS, 'svg');
      var setSafeAttrs = function (node, attrStr) {
        var reA = /([a-zA-Z0-9_-]+)\s*=\s*"([^"]*)"/g;
        var am;
        while ((am = reA.exec(attrStr || '')) !== null) {
          var key = ALLOWED_ATTR[am[1].toLowerCase()];
          if (key) node.setAttribute(key, am[2]);
        }
      };
      setSafeAttrs(svgEl, openSvg[1]);
      if (!svgEl.hasAttribute('focusable')) svgEl.setAttribute('focusable', 'false');
      if (!svgEl.hasAttribute('aria-hidden') && !svgEl.hasAttribute('aria-label') && !svgEl.hasAttribute('aria-labelledby')) {
        svgEl.setAttribute('aria-hidden', 'true');
      }
      var inner = openSvg[2];
      var reNode = /<(rect|line|circle|ellipse|polygon|path|text)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/gi;
      var nm;
      while ((nm = reNode.exec(inner)) !== null) {
        var tag = nm[1].toLowerCase();
        if (!ALLOWED_TAGS[tag]) continue;
        var child = doc.createElementNS(SVG_NS, tag);
        setSafeAttrs(child, nm[2]);
        if (tag === 'text' && nm[3] != null) {
          child.textContent = nm[3]
            .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
        }
        svgEl.appendChild(child);
      }
      parent.appendChild(svgEl);
      return true;
    }

    function applyHashRoute() {
      var raw = String((win.location && win.location.hash) || '').replace(/^#/, '');
      if (!raw) return;
      var params = Object.create(null);
      raw.split('&').forEach(function (pair) {
        var eq = pair.indexOf('=');
        if (eq < 0) return;
        var k = pair.slice(0, eq).trim().toLowerCase();
        var v = pair.slice(eq + 1);
        try { v = decodeURIComponent(v); } catch (_) {}
        if (k && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') params[k] = v;
      });
      var notes = [];
      if ((params.adaptive === '1' || params.adaptive === 'true') && $('mp-adaptive')) {
        $('mp-adaptive').checked = true;
        notes.push('Enabled Adaptive MST (15-item) mode from link.');
      }
      if (params.strand || params.track) {
        var bits = [];
        if (params.strand) bits.push('strand: ' + String(params.strand).replace(/[^a-z0-9_ -]/gi, '').slice(0, 32));
        if (params.track) bits.push('track: ' + String(params.track).replace(/[^a-z0-9_ -]/gi, '').slice(0, 24));
        if (bits.length) notes.push('Focused from link (' + bits.join(', ') + ').');
      }
      if (params.learners) {
        var list = String(params.learners).split(',').map(function (s) { return s.trim().slice(0, 40); }).filter(Boolean);
        if (list.length === 1 && $('mp-learner')) {
          $('mp-learner').value = list[0];
          notes.push('Pre-filled 1 student code name locally.');
        } else if (list.length >= 2 && $('mp-batch-names')) {
          $('mp-batch-names').value = list.join('\n');
          if ($('mp-more-opts')) $('mp-more-opts').open = true;
          notes.push('Pre-filled ' + list.length + ' student code names in class batch locally.');
        }
      }
      if (notes.length && $('mp-setup-status')) {
        $('mp-setup-status').textContent = notes.join(' ');
      }
      if (params.learners) {
        var kept = [];
        if (params.strand) kept.push('strand=' + encodeURIComponent(params.strand));
        if (params.track) kept.push('track=' + encodeURIComponent(params.track));
        try {
          if (win.history && typeof win.history.replaceState === 'function') {
            win.history.replaceState(null, '', win.location.pathname + (win.location.search || '') + (kept.length ? ('#' + kept.join('&')) : ''));
          }
        } catch (_) {}
      }
    }

    mountAdaptiveToggle();
    refreshGlossaryPreview();
    applyHashRoute();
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
    mapPlacementToMathPathwayStep: mapPlacementToMathPathwayStep,
    buildMathPathwayHandoffUrl: buildMathPathwayHandoffUrl,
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
