#!/usr/bin/env node
'use strict';

/**
 * Story Trail Hygiene & CSP Guard (Phase 8A P5)
 *
 * Verifies:
 *   1. Strict CSP Inline-Style Ban inside SVG builders in packets_story_trail.js
 *   2. Strict Printable HTML CSP (script-src 'none'), zero <script>, zero inline on* handlers, XSS escaping
 *   3. Standalone Offline HTML Chromebook Size Budget (read1, read-early, read-all)
 *   4. React Host Parity & APP_ANTI_EQ (App.jsx === AlloFlowANTI.txt + Phase 2-7 parity markers)
 *
 * Usage:
 *   node dev-tools/check_story_trail_hygiene.cjs
 *   node dev-tools/check_story_trail_hygiene.cjs --skip-react-parity
 */

var fs = require('fs');
var path = require('path');
var crypto = require('crypto');

var ROOT = path.resolve(__dirname, '..');
var TRAIL_PATH = path.join(ROOT, 'packets_story_trail.js');
var COTTAGE_JSX_PATH = path.join(ROOT, 'desktop', 'web-app', 'src', 'story_trail_cottage.jsx');
var APP_JSX_PATH = path.join(ROOT, 'desktop', 'web-app', 'src', 'App.jsx');
var ANTI_TXT_PATH = path.join(ROOT, 'desktop', 'web-app', 'src', 'AlloFlowANTI.txt');

var SKIP_REACT_PARITY = process.argv.indexOf('--skip-react-parity') >= 0;
var BUDGET_MAX_BYTES = 10 * 1024 * 1024; // 10 MB Chromebook ceiling

var failures = [];

function fail(checkName, detail) {
  failures.push('[' + checkName + '] ' + detail);
}

function sha256File(filePath) {
  var buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function extractFunctionBody(src, fnName) {
  var sig = 'function ' + fnName + '(';
  var start = src.indexOf(sig);
  if (start < 0) return null;
  var braceStart = src.indexOf('{', start);
  if (braceStart < 0) return null;
  var depth = 0;
  var inSingle = false;
  var inDouble = false;
  var inLineComment = false;
  var inBlockComment = false;
  var escaped = false;
  for (var i = braceStart; i < src.length; i++) {
    var ch = src[i];
    var next = src[i + 1] || '';
    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') { inBlockComment = false; i++; }
      continue;
    }
    if (inSingle) {
      if (escaped) { escaped = false; continue; }
      if (ch === '\\') { escaped = true; continue; }
      if (ch === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      if (escaped) { escaped = false; continue; }
      if (ch === '\\') { escaped = true; continue; }
      if (ch === '"') inDouble = false;
      continue;
    }
    if (ch === '/' && next === '/') { inLineComment = true; i++; continue; }
    if (ch === '/' && next === '*') { inBlockComment = true; i++; continue; }
    if (ch === "'") { inSingle = true; continue; }
    if (ch === '"') { inDouble = true; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return src.slice(start, i + 1);
    }
  }
  return null;
}

// ===========================================================================
// CHECK 1: Strict CSP Inline-Style Ban in SVG Builders
// ===========================================================================
function runCheck1SvgInlineStyleBan(trailSrc) {
  var guardedBuilders = [
    'buildAnimatedWindowWeather',
    'buildClockPendulumGroup',
    'buildCottageHearthGlow',
    'buildObservatoryLivingStars',
    'applyAmbientTrailAccents',
    'buildP6ReadingScene',
    'buildMathStoryScene',
    'buildNewReadingScene',
    'attachNewReadingFrame',
    'attachP6ReadingFrame',
    'buildCottageSvg',
    'buildObservatorySvg',
    'buildSoundSwapArrowSvg',
    'buildBandStarDotSvg',
    'buildMapSmoothStarSvg',
    'buildWorldMapReadingSummaryCard',
    'applyLivingPorchAccents',
    'applyAmbientBookAccents',
    'applyAmbientSoundSceneAccents',
    'buildShortcutsKeyIconSvg',
    'buildStargazerSkySvg',
    'buildCompanionSvg'
  ];

  var inlineStyleRe = /(?:\bstyle\s*:|['"]style['"]\s*:|setAttribute\s*\(\s*['"]style['"]|\sstyle\s*=\s*['"])/g;
  var checkedCount = 0;
  var violations = [];

  guardedBuilders.forEach(function (fnName) {
    var body = extractFunctionBody(trailSrc, fnName);
    if (!body) return;
    checkedCount += 1;
    var matches = body.match(inlineStyleRe);
    if (matches && matches.length) {
      violations.push(fnName + ' (' + matches.length + ' inline style match(es))');
    }
  });

  // Also scan direct svgEl / brush calls anywhere in packets_story_trail.js (excluding embedded CSS line)
  var lines = trailSrc.split(/\r?\n/);
  var callStyleRe = /\b(?:svgEl|b\.(?:add|oval|path|box|group))\s*\([^;\n]*(?:\bstyle\s*:|['"]style['"]\s*:)/;
  for (var li = 0; li < lines.length; li++) {
    var ln = lines[li];
    if (ln.length > 2000) continue; // skip minified embedded CSS string line
    if (callStyleRe.test(ln)) {
      violations.push('packets_story_trail.js:' + (li + 1) + ' inline style in SVG builder call');
    }
  }

  if (violations.length) {
    fail('Check 1: SVG Inline-Style CSP Ban', violations.join('; '));
    console.log('FAIL Check 1 (SVG Inline-Style CSP Ban): ' + violations.join('; '));
  } else {
    console.log('PASS Check 1 (SVG Inline-Style CSP Ban): ' + checkedCount + ' guarded SVG builders + global svgEl/brush scan = 0 inline styles');
  }
}

// ===========================================================================
// CHECK 2: Strict Printable HTML CSP, Zero-Script & XSS Defense
// ===========================================================================
function runCheck2PrintableHtmlCsp(storyTrail) {
  var JSDOM = require(path.join(ROOT, 'node_modules', 'jsdom')).JSDOM;
  var dom = new JSDOM('<!doctype html><html><body></body></html>');
  var doc = dom.window.document;

  function auditHtml(label, htmlStr, xssMarker) {
    if (typeof htmlStr !== 'string' || !htmlStr.trim()) {
      fail('Check 2: Printable HTML', label + ' returned empty HTML');
      return;
    }
    var lower = htmlStr.toLowerCase();
    if (lower.indexOf('<script') >= 0) {
      fail('Check 2: Printable HTML', label + ' contains raw <script tag');
    }
    if (htmlStr.indexOf("default-src 'none'") < 0 || htmlStr.indexOf("script-src 'none'") < 0) {
      fail('Check 2: Printable HTML', label + ' missing strict default-src/script-src none CSP');
    }
    if (xssMarker && htmlStr.indexOf(xssMarker) < 0) {
      fail('Check 2: Printable HTML', label + ' failed XSS escaping check (missing ' + xssMarker + ')');
    }

    // Parse with JSDOM to guarantee 0 <script> elements and 0 inline on* event handler attributes
    var parsed = new JSDOM(htmlStr);
    var pDoc = parsed.window.document;
    var scripts = pDoc.querySelectorAll('script');
    if (scripts.length > 0) {
      fail('Check 2: Printable HTML', label + ' parsed ' + scripts.length + ' <script> node(s)');
    }
    var allEls = pDoc.querySelectorAll('*');
    for (var i = 0; i < allEls.length; i++) {
      var attrs = allEls[i].attributes;
      for (var j = 0; j < attrs.length; j++) {
        var name = attrs[j].name || '';
        var val = attrs[j].value || '';
        if (/^on/i.test(name)) {
          fail('Check 2: Printable HTML', label + ' contains inline handler attribute ' + name + ' on <' + allEls[i].tagName.toLowerCase() + '>');
        }
        if (/javascript\s*:/i.test(val)) {
          fail('Check 2: Printable HTML', label + ' contains javascript: URI in ' + name);
        }
      }
    }
    var svgNodes = pDoc.querySelectorAll('svg, svg *');
    for (var si = 0; si < svgNodes.length; si++) {
      if (svgNodes[si].hasAttribute('style')) {
        fail('Check 2: Printable HTML', label + ' contains inline style attribute inside <' + svgNodes[si].tagName.toLowerCase() + '> SVG');
      }
    }
  }

  var audited = [];
  var run = storyTrail.createStoryRun({ subject: 'phonics', seed: 'hygiene-check-1' });
  var cottage = storyTrail.loadCottageState(dom.window);

  // 2a. Valley Passport
  if (typeof storyTrail.buildValleyPassportHtml === 'function') {
    var passportHtml = storyTrail.buildValleyPassportHtml(cottage, run, doc);
    auditHtml('buildValleyPassportHtml', passportHtml, null);
    audited.push('buildValleyPassportHtml');
  } else {
    fail('Check 2: Printable HTML', 'buildValleyPassportHtml not exported');
  }

  // 2b. Printable Passage Sheet (built-in + XSS custom passage)
  if (typeof storyTrail.buildPrintablePassageHtml === 'function') {
    var read7 = storyTrail.listeningTask('read7');
    if (read7) {
      var read7Html = storyTrail.buildPrintablePassageHtml(read7, doc);
      auditHtml('buildPrintablePassageHtml(read7)', read7Html, null);
      if (read7Html.indexOf('data-st-print-glossary="1"') < 0) {
        fail('Check 2: Printable HTML', 'buildPrintablePassageHtml(read7) missing Story Word Bank (data-st-print-glossary="1")');
      }
      audited.push('buildPrintablePassageHtml(read7+glossary)');
    }
    var sanitizedCustom = storyTrail.buildCustomPassageTask({
      title: 'Rain <script>alert(1)</script> Porch',
      scene: 'owl',
      text: 'Soft rain falls <img src=x onerror=alert(1)>. A calm owl listens.',
      question: 'Who listens <script>x()</script>?',
      answerLine: 1
    });
    if (sanitizedCustom) {
      auditHtml('buildPrintablePassageHtml(sanitizedCustom)', storyTrail.buildPrintablePassageHtml(sanitizedCustom, doc), null);
      audited.push('buildPrintablePassageHtml(sanitizedCustom)');
    }
    // Defense-in-depth: also pass raw unsanitized XSS strings directly to buildPrintablePassageHtml
    var rawXssTask = {
      id: 'custom-read',
      kind: 'read',
      title: 'Rain <script>alert(1)</script> Porch',
      data: {
        title: 'Rain <script>alert(1)</script> Porch',
        picture: 'owl',
        bandLabel: 'Custom',
        isCustom: true,
        sentences: ['Soft rain falls <img src=x onerror=alert(1)>.', 'A calm owl listens.'],
        questions: [[1, 'Who listens <script>x()</script>?', 'Check line 2.', 'Sentence 2 tells who listens.']],
        retell: 'Retell the <b>porch</b> rain scene.'
      }
    };
    auditHtml('buildPrintablePassageHtml(rawXssTask)', storyTrail.buildPrintablePassageHtml(rawXssTask, doc), '&lt;script&gt;alert(1)&lt;/script&gt;');
    audited.push('buildPrintablePassageHtml(rawXssTask)');
  } else {
    fail('Check 2: Printable HTML', 'buildPrintablePassageHtml not exported');
  }

  // 2c. Printable Storybook Sheet (verified automatically once integrated in Wave 3!)
  if (typeof storyTrail.buildPrintableStorybookHtml === 'function') {
    var xssBookRun = Object.assign({}, run, {
      visitor: { id: 'oren', name: 'Oren <script>alert(1)</script>' }
    });
    auditHtml('buildPrintableStorybookHtml(oren)', storyTrail.buildPrintableStorybookHtml(xssBookRun, doc), '&lt;script&gt;alert(1)&lt;/script&gt;');
    audited.push('buildPrintableStorybookHtml(oren)');
  }

  // 2d. Printable Longitudinal Progress Report (Phase 8 P3)
  if (typeof storyTrail.buildPrintableProgressReportHtml === 'function') {
    var summary = typeof storyTrail.summarizeLongitudinalProgress === 'function'
      ? storyTrail.summarizeLongitudinalProgress(cottage)
      : null;
    var sparkSvg = typeof storyTrail.buildGrowthSparkbarsSvg === 'function'
      ? storyTrail.buildGrowthSparkbarsSvg(doc, summary)
      : null;
    var reportHtml = storyTrail.buildPrintableProgressReportHtml(summary, cottage, {
      title: 'Progress <script>alert(1)</script> Summary',
      sparkbarsSvg: sparkSvg
    });
    auditHtml('buildPrintableProgressReportHtml', reportHtml, '&lt;script&gt;alert(1)&lt;/script&gt;');
    audited.push('buildPrintableProgressReportHtml');
  }

  // 2e. Printable Math Story Sheet (Phase 8 P4)
  if (typeof storyTrail.buildPrintableMathStoryHtml === 'function') {
    var math1 = storyTrail.listeningTask('math1');
    if (math1) {
      auditHtml('buildPrintableMathStoryHtml(math1)', storyTrail.buildPrintableMathStoryHtml(math1, doc), null);
      audited.push('buildPrintableMathStoryHtml(math1)');
    }
    var xssMath = {
      id: 'math1',
      kind: 'math',
      title: 'Picnic <script>alert(1)</script>',
      data: ['Picnic <script>alert(1)</script>', 'combine', 8, '+', 5, 'apples', 'Red', 'Green', 'Put together', '8 + 5 = 13']
    };
    auditHtml('buildPrintableMathStoryHtml(xss)', storyTrail.buildPrintableMathStoryHtml(xssMath, doc), '&lt;script&gt;alert(1)&lt;/script&gt;');
    audited.push('buildPrintableMathStoryHtml(xss)');
  }

  // 2f. Printable Sentence Sheet (Phase 8 P4)
  if (typeof storyTrail.buildPrintableSentenceHtml === 'function') {
    var sent1 = storyTrail.listeningTask('sentence1');
    if (sent1) {
      auditHtml('buildPrintableSentenceHtml(sentence1)', storyTrail.buildPrintableSentenceHtml(sent1, doc), null);
      audited.push('buildPrintableSentenceHtml(sentence1)');
    }
    var xssSent = {
      id: 'sentence1',
      kind: 'sentence',
      title: 'Reason <script>alert(1)</script>',
      data: ['Reason <script>alert(1)</script>', 'because', 'We stayed inside ___', 'Pick the best ending', 'because it rained.', 'because trees grow.', 'We stayed inside because it rained.', 'Because gives a reason.']
    };
    auditHtml('buildPrintableSentenceHtml(xss)', storyTrail.buildPrintableSentenceHtml(xssSent, doc), '&lt;script&gt;alert(1)&lt;/script&gt;');
    audited.push('buildPrintableSentenceHtml(xss)');
  }

  // 2g. Printable Sound Story Sheets (Phase 9 — all 8 SOUND_STORIES)
  if (typeof storyTrail.buildPrintableSoundStoryHtml === 'function') {
    var soundIds = ['pup', 'kite', 'chick', 'stage', 'train', 'bay', 'camp', 'parade'];
    soundIds.forEach(function (sid) {
      var ssHtml = storyTrail.buildPrintableSoundStoryHtml(sid, doc);
      auditHtml('buildPrintableSoundStoryHtml(' + sid + ')', ssHtml, null);
    });
    audited.push('buildPrintableSoundStoryHtml(8/8 SOUND_STORIES)');
    var xssSoundHtml = storyTrail.buildPrintableSoundStoryHtml('pup', doc, {
      story: {
        title: 'Wet <script>alert(1)</script> Pup',
        skill: 'Short vowels',
        lesson: 'Change one vowel sound.',
        choice: 'Pick an ending.',
        ask: 'What changed?',
        answers: ['The vowel sound.'],
        clue: 'Listen to the middle.',
        why: 'One letter changed the word.',
        retell: 'Tell a partner.',
        pages: [{ pair: 'log dog', start: 'A log sits.', need: 'Change l to d.', end: 'A dog runs.' }],
        endings: [{ label: 'Porch', pair: 'bug rug', start: 'A bug hops.', end: 'It naps on a rug.' }]
      }
    });
    auditHtml('buildPrintableSoundStoryHtml(xss)', xssSoundHtml, '&lt;script&gt;alert(1)&lt;/script&gt;');
    audited.push('buildPrintableSoundStoryHtml(xss)');
  }

  // 2h. Bilingual RTL ('ar') & LTR ('es') Printable Strict CSP & Dir Audit (Phase 10 — all 6 printable sheets)
  if (typeof storyTrail.buildPrintableBilingualHtml === 'function') {
    var bLangs = ['ar', 'es'];
    var bRead7 = storyTrail.listeningTask('read7');
    var bMath1 = storyTrail.listeningTask('math1');
    var bSent1 = storyTrail.listeningTask('sentence1');
    var bSummary = typeof storyTrail.summarizeLongitudinalProgress === 'function'
      ? storyTrail.summarizeLongitudinalProgress(cottage)
      : null;
    var bSpark = typeof storyTrail.buildGrowthSparkbarsSvg === 'function'
      ? storyTrail.buildGrowthSparkbarsSvg(doc, bSummary)
      : null;

    var checkBilingualSheet = function (name, htmlOut, lang) {
      auditHtml(name + '(' + lang + ')', htmlOut, null);
      if (htmlOut.indexOf('data-st-print-bilingual="1"') < 0) {
        fail('Check 2: Printable HTML', name + '(' + lang + ') missing data-st-print-bilingual="1" banner');
      }
      if (lang === 'ar' && htmlOut.indexOf('dir="rtl"') < 0) {
        fail('Check 2: Printable HTML', name + '(ar) missing dir="rtl"');
      }
      if (lang === 'es' && htmlOut.indexOf('dir="rtl"') >= 0) {
        fail('Check 2: Printable HTML', name + '(es) unexpectedly set dir="rtl"');
      }
    };

    bLangs.forEach(function (lang) {
      if (bRead7 && typeof storyTrail.buildPrintablePassageHtml === 'function') {
        checkBilingualSheet('buildPrintablePassageHtml', storyTrail.buildPrintablePassageHtml(bRead7, doc, { homeLang: lang }), lang);
      }
      if (typeof storyTrail.buildPrintableStorybookHtml === 'function') {
        checkBilingualSheet('buildPrintableStorybookHtml', storyTrail.buildPrintableStorybookHtml(run, doc, { homeLang: lang }), lang);
      }
      if (typeof storyTrail.buildPrintableSoundStoryHtml === 'function') {
        checkBilingualSheet('buildPrintableSoundStoryHtml', storyTrail.buildPrintableSoundStoryHtml('pup', doc, { homeLang: lang }), lang);
      }
      if (bMath1 && typeof storyTrail.buildPrintableMathStoryHtml === 'function') {
        checkBilingualSheet('buildPrintableMathStoryHtml', storyTrail.buildPrintableMathStoryHtml(bMath1, doc, { homeLang: lang }), lang);
      }
      if (bSent1 && typeof storyTrail.buildPrintableSentenceHtml === 'function') {
        checkBilingualSheet('buildPrintableSentenceHtml', storyTrail.buildPrintableSentenceHtml(bSent1, doc, { homeLang: lang }), lang);
      }
      if (typeof storyTrail.buildPrintableProgressReportHtml === 'function') {
        checkBilingualSheet('buildPrintableProgressReportHtml', storyTrail.buildPrintableProgressReportHtml(bSummary, cottage, { sparkbarsSvg: bSpark, homeLang: lang }), lang);
      }
    });
    audited.push('bilingualPrintables(6x2 ar/es)');
  }

  // 2i. Printable Multi-Passage Classroom Reading Pack / Anthology (Phase 11)
  if (typeof storyTrail.buildPrintableAnthologyHtml === 'function') {
    var anthEarlyEs = storyTrail.buildPrintableAnthologyHtml('read-early', doc, { homeLang: 'es' });
    auditHtml('buildPrintableAnthologyHtml(read-early/es)', anthEarlyEs, null);
    ['page-break-before', 'data-st-anthology-cover="1"', 'data-st-anthology-toc="1"', 'data-st-anthology-page="0"', 'data-st-anthology-page="2"', 'data-st-anthology-key="1"', 'data-st-print-bilingual="1"'].forEach(function (tok) {
      if (anthEarlyEs.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableAnthologyHtml(read-early/es) missing ' + tok);
    });
    if (anthEarlyEs.indexOf('dir="rtl"') >= 0) {
      fail('Check 2: Printable HTML', 'buildPrintableAnthologyHtml(read-early/es) unexpectedly set dir="rtl"');
    }

    var anthCustomAr = storyTrail.buildPrintableAnthologyHtml('custom-all', doc, {
      homeLang: 'ar',
      packTitle: 'Class <script>alert(1)</script> Anthology',
      customPassages: [
        { title: 'Creek Path', scene: 'beaver', text: 'A beaver swims in the clear creek. Soft moss lines the rocks.' },
        { title: 'Owl Pine', scene: 'owl', text: 'An owl rests on a tall pine branch. Bright stars shine above.' }
      ]
    });
    auditHtml('buildPrintableAnthologyHtml(custom-all/ar/xss)', anthCustomAr, '&lt;script&gt;alert(1)&lt;/script&gt;');
    ['page-break-before', 'data-st-anthology-cover="1"', 'data-st-anthology-toc="1"', 'data-st-anthology-page="0"', 'data-st-anthology-page="1"', 'data-st-anthology-key="1"', 'data-st-print-bilingual="1"', 'dir="rtl"'].forEach(function (tok) {
      if (anthCustomAr.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableAnthologyHtml(custom-all/ar/xss) missing ' + tok);
    });
    audited.push('buildPrintableAnthologyHtml(read-early/es + custom-all/ar/xss)');
  }

  // 2j. Printable Classroom Storybook Pack (6 books) & Sound Stories Pack (8 sound stories) (Phase 12)
  if (typeof storyTrail.buildPrintableBookPackHtml === 'function') {
    var bookIdsAll = ['oren', 'mina', 'bram', 'tessa', 'linden', 'cora'];
    var bookPackEs = storyTrail.buildPrintableBookPackHtml(bookIdsAll, doc, { homeLang: 'es' });
    auditHtml('buildPrintableBookPackHtml(6/es)', bookPackEs, null);
    ['page-break-before', 'data-st-book-pack-cover="1"', 'data-st-book-pack-toc="1"', 'data-st-book-pack-page="0"', 'data-st-book-pack-page="5"', 'data-st-book-pack-key="1"', 'data-st-print-bilingual="1"'].forEach(function (tok) {
      if (bookPackEs.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableBookPackHtml(6/es) missing ' + tok);
    });
    if (bookPackEs.indexOf('dir="rtl"') >= 0) {
      fail('Check 2: Printable HTML', 'buildPrintableBookPackHtml(6/es) unexpectedly set dir="rtl"');
    }

    var bookPackArXss = storyTrail.buildPrintableBookPackHtml(bookIdsAll, doc, {
      homeLang: 'ar',
      packTitle: 'Village <script>alert(1)</script> Storybooks'
    });
    auditHtml('buildPrintableBookPackHtml(6/ar/xss)', bookPackArXss, '&lt;script&gt;alert(1)&lt;/script&gt;');
    ['page-break-before', 'data-st-book-pack-cover="1"', 'data-st-book-pack-toc="1"', 'data-st-book-pack-page="0"', 'data-st-book-pack-page="5"', 'data-st-book-pack-key="1"', 'data-st-print-bilingual="1"', 'dir="rtl"'].forEach(function (tok) {
      if (bookPackArXss.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableBookPackHtml(6/ar/xss) missing ' + tok);
    });
    audited.push('buildPrintableBookPackHtml(6/es + 6/ar/xss)');
  }

  if (typeof storyTrail.buildPrintableSoundPackHtml === 'function') {
    var soundIdsAll = ['pup', 'kite', 'chick', 'stage', 'train', 'bay', 'camp', 'parade'];
    var soundPackEs = storyTrail.buildPrintableSoundPackHtml(soundIdsAll, doc, { homeLang: 'es' });
    auditHtml('buildPrintableSoundPackHtml(8/es)', soundPackEs, null);
    ['page-break-before', 'data-st-sound-pack-cover="1"', 'data-st-sound-pack-toc="1"', 'data-st-sound-pack-page="0"', 'data-st-sound-pack-page="7"', 'data-st-sound-pack-key="1"', 'data-st-print-bilingual="1"'].forEach(function (tok) {
      if (soundPackEs.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableSoundPackHtml(8/es) missing ' + tok);
    });
    if (soundPackEs.indexOf('dir="rtl"') >= 0) {
      fail('Check 2: Printable HTML', 'buildPrintableSoundPackHtml(8/es) unexpectedly set dir="rtl"');
    }

    var soundPackArXss = storyTrail.buildPrintableSoundPackHtml(soundIdsAll, doc, {
      homeLang: 'ar',
      packTitle: 'Valley <script>alert(1)</script> Sound Stories'
    });
    auditHtml('buildPrintableSoundPackHtml(8/ar/xss)', soundPackArXss, '&lt;script&gt;alert(1)&lt;/script&gt;');
    ['page-break-before', 'data-st-sound-pack-cover="1"', 'data-st-sound-pack-toc="1"', 'data-st-sound-pack-page="0"', 'data-st-sound-pack-page="7"', 'data-st-sound-pack-key="1"', 'data-st-print-bilingual="1"', 'dir="rtl"'].forEach(function (tok) {
      if (soundPackArXss.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableSoundPackHtml(8/ar/xss) missing ' + tok);
    });
    audited.push('buildPrintableSoundPackHtml(8/es + 8/ar/xss)');
  }

  // Check 2k: Math Stories Pack & Sentence Builders Pack (dynamic counts)
  if (typeof storyTrail.buildPrintableMathPackHtml === 'function') {
    var mathPackCount = Array.isArray(storyTrail.ALL_MATH_IDS) && storyTrail.ALL_MATH_IDS.length ? storyTrail.ALL_MATH_IDS.length : 18;
    var mathPackLabel = 'buildPrintableMathPackHtml(' + mathPackCount + '/ar/xss)';
    var mathPackArXss = storyTrail.buildPrintableMathPackHtml('math-all', doc, {
      homeLang: 'ar',
      packTitle: 'Valley <script>alert(1)</script> Math Stories'
    });
    auditHtml(mathPackLabel, mathPackArXss, '&lt;script&gt;alert(1)&lt;/script&gt;');
    ['data-st-printable-math-pack="1"', 'data-st-math-pack-count="' + mathPackCount + '"', 'data-st-math-pack-cover="1"', 'data-st-math-pack-toc="1"', 'data-st-math-pack-key="1"', 'data-st-print-bilingual="1"', 'dir="rtl"'].forEach(function (tok) {
      if (mathPackArXss.indexOf(tok) < 0) fail('Check 2: Printable HTML', mathPackLabel + ' missing ' + tok);
    });
    audited.push(mathPackLabel);
  }
  if (typeof storyTrail.buildPrintableSentencePackHtml === 'function') {
    var sentPackCount = Array.isArray(storyTrail.ALL_SENTENCE_IDS) && storyTrail.ALL_SENTENCE_IDS.length ? storyTrail.ALL_SENTENCE_IDS.length : 15;
    var sentPackLabel = 'buildPrintableSentencePackHtml(' + sentPackCount + '/ar/xss)';
    var sentPackArXss = storyTrail.buildPrintableSentencePackHtml('sentence-all', doc, {
      homeLang: 'ar',
      packTitle: 'Valley <script>alert(1)</script> Sentences'
    });
    auditHtml(sentPackLabel, sentPackArXss, '&lt;script&gt;alert(1)&lt;/script&gt;');
    ['data-st-printable-sentence-pack="1"', 'data-st-sentence-pack-count="' + sentPackCount + '"', 'data-st-sentence-pack-cover="1"', 'data-st-sentence-pack-toc="1"', 'data-st-sentence-pack-key="1"', 'data-st-print-bilingual="1"', 'dir="rtl"'].forEach(function (tok) {
      if (sentPackArXss.indexOf(tok) < 0) fail('Check 2: Printable HTML', sentPackLabel + ' missing ' + tok);
    });
    audited.push(sentPackLabel);
  }
  // Check 2l: Printable Cottage Keepsake Scrapbook
  if (typeof storyTrail.buildPrintableScrapbookHtml === 'function') {
    var scrapState = {
      day: 7,
      companion: 'pip',
      unlockedIds: ['brass-lamp', 'herb-box', 'patchwork-rug', 'porch-lantern', 'brass-telescope'],
      placed: {
        workbench: { itemId: 'brass-lamp', words: ['ship', 'chip'] },
        window: { itemId: 'herb-box', words: ['cat', 'hat'] },
        rug: { itemId: 'patchwork-rug', words: ['sun', 'run'] }
      },
      completedRoutes: ['brook-crates-lantern', 'bridge-meadow-lighthouse'],
      completedStories: ['listen:read1', 'listen:math1', 'listen:sentence1']
    };
    var scrapHtml = storyTrail.buildPrintableScrapbookHtml(scrapState, doc, { homeLang: 'ar' });
    auditHtml('buildPrintableScrapbookHtml(ar)', scrapHtml, null);
    ['data-st-printable-scrapbook="1"', 'data-st-scrapbook-rooms="1"', 'data-st-scrapbook-badges="1"', 'data-st-print-bilingual="1"', 'dir="rtl"'].forEach(function (tok) {
      if (scrapHtml.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableScrapbookHtml(ar) missing ' + tok);
    });
    audited.push('buildPrintableScrapbookHtml(ar)');
  }
  // Check 2m: Printable Cut-Out Study Flashcards (Phase 15)
  if (typeof storyTrail.buildPrintableFlashcardsHtml === 'function') {
    var fcPhonicsArXss = storyTrail.buildPrintableFlashcardsHtml(['ship', 'chip', 'glacier'], doc, {
      homeLang: 'ar',
      title: 'Word Wall <script>alert(1)</script> Deck'
    });
    auditHtml('buildPrintableFlashcardsHtml(phonics/ar/xss)', fcPhonicsArXss, '&lt;script&gt;alert(1)&lt;/script&gt;');
    ['data-st-printable-flashcards="1"', 'data-st-flashcard-count="3"', 'data-st-print-bilingual="1"', 'dir="rtl"', 'FOLD'].forEach(function (tok) {
      if (fcPhonicsArXss.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableFlashcardsHtml(phonics/ar/xss) missing ' + tok);
    });
    var fcMathEs = storyTrail.buildPrintableFlashcardsHtml(['8 + 6', '15 - 7'], doc, { homeLang: 'es', subject: 'math' });
    auditHtml('buildPrintableFlashcardsHtml(math/es)', fcMathEs, null);
    ['data-st-printable-flashcards="1"', 'data-st-flashcard-count="2"', 'data-st-print-bilingual="1"', '8 + 6 = 14'].forEach(function (tok) {
      if (fcMathEs.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableFlashcardsHtml(math/es) missing ' + tok);
    });
    if (fcMathEs.indexOf('dir="rtl"') >= 0) {
      fail('Check 2: Printable HTML', 'buildPrintableFlashcardsHtml(math/es) unexpectedly set dir="rtl"');
    }
    audited.push('buildPrintableFlashcardsHtml(phonics/ar/xss + math/es)');
  } else {
    fail('Check 2: Printable HTML', 'buildPrintableFlashcardsHtml not exported');
  }
  // Check 2n: Printable Partner Study Bingo Boards (Phase 16)
  if (typeof storyTrail.buildPrintableBingoHtml === 'function') {
    var bingoPhonicsArXss = storyTrail.buildPrintableBingoHtml(['ship', 'chip', 'glacier', 'frog'], doc, {
      homeLang: 'ar',
      title: 'Partner <script>alert(1)</script> Bingo'
    });
    auditHtml('buildPrintableBingoHtml(phonics/ar/xss)', bingoPhonicsArXss, '&lt;script&gt;alert(1)&lt;/script&gt;');
    ['data-st-printable-bingo="1"', 'data-st-bingo-board="A"', 'data-st-bingo-board="B"', 'data-st-bingo-caller="1"', 'data-st-print-bilingual="1"', 'dir="rtl"'].forEach(function (tok) {
      if (bingoPhonicsArXss.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableBingoHtml(phonics/ar/xss) missing ' + tok);
    });
    var bingoMathEs = storyTrail.buildPrintableBingoHtml(['8 + 6', '15 - 7', '6 + 4', '9 + 5'], doc, { homeLang: 'es', subject: 'math' });
    auditHtml('buildPrintableBingoHtml(math/es)', bingoMathEs, null);
    ['data-st-printable-bingo="1"', 'data-st-bingo-board="A"', 'data-st-bingo-board="B"', 'data-st-bingo-caller="1"', 'Equals 14'].forEach(function (tok) {
      if (bingoMathEs.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableBingoHtml(math/es) missing ' + tok);
    });
    if (bingoMathEs.indexOf('dir="rtl"') >= 0) {
      fail('Check 2: Printable HTML', 'buildPrintableBingoHtml(math/es) unexpectedly set dir="rtl"');
    }
    audited.push('buildPrintableBingoHtml(phonics/ar/xss + math/es)');
  } else {
    fail('Check 2: Printable HTML', 'buildPrintableBingoHtml not exported');
  }
  // Check 2o: Printable Word Search & Number Equation Hunt (Phase 17)
  if (typeof storyTrail.buildPrintableWordSearchHtml === 'function') {
    var wsPhonicsArXss = storyTrail.buildPrintableWordSearchHtml(['ship', 'chip', 'glacier', 'frog', 'stream', 'lantern'], doc, {
      homeLang: 'ar',
      title: 'Valley <script>alert(1)</script> Word Search'
    });
    auditHtml('buildPrintableWordSearchHtml(phonics/ar/xss)', wsPhonicsArXss, '&lt;script&gt;alert(1)&lt;/script&gt;');
    ['data-st-printable-wordsearch="1"', 'data-st-ws-grid="1"', 'data-st-ws-clues="1"', 'data-st-ws-key="1"', 'data-st-print-bilingual="1"', 'dir="rtl"'].forEach(function (tok) {
      if (wsPhonicsArXss.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableWordSearchHtml(phonics/ar/xss) missing ' + tok);
    });
    var wsMathEs = storyTrail.buildPrintableWordSearchHtml(['8 + 6', '15 - 7', '6 + 4', '9 + 5'], doc, { homeLang: 'es', subject: 'math' });
    auditHtml('buildPrintableWordSearchHtml(math/es)', wsMathEs, null);
    ['data-st-printable-wordsearch="1"', 'data-st-ws-grid="1"', 'data-st-ws-clues="1"', 'data-st-ws-key="1"', 'Number Equation Hunt'].forEach(function (tok) {
      if (wsMathEs.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableWordSearchHtml(math/es) missing ' + tok);
    });
    if (wsMathEs.indexOf('dir="rtl"') >= 0) {
      fail('Check 2: Printable HTML', 'buildPrintableWordSearchHtml(math/es) unexpectedly set dir="rtl"');
    }
    audited.push('buildPrintableWordSearchHtml(phonics/ar/xss + math/es)');
  } else {
    fail('Check 2: Printable HTML', 'buildPrintableWordSearchHtml not exported');
  }
  // Check 2p: Printable 3-in-1 Study Station Packet (Phase 18)
  if (typeof storyTrail.buildPrintableStationPackHtml === 'function') {
    var stPackArXss = storyTrail.buildPrintableStationPackHtml(['ship', 'chip', 'glacier', 'frog', 'stream', 'lantern'], doc, {
      homeLang: 'ar',
      title: 'Station <script>alert(1)</script> Packet'
    });
    auditHtml('buildPrintableStationPackHtml(phonics/ar/xss)', stPackArXss, '&lt;script&gt;alert(1)&lt;/script&gt;');
    ['data-st-printable-station-pack="1"', 'data-st-station-page="1"', 'data-st-station-page="2"', 'data-st-station-page="3"', 'page-break-before', 'data-st-printable-flashcards="1"', 'data-st-printable-bingo="1"', 'data-st-printable-wordsearch="1"', 'dir="rtl"'].forEach(function (tok) {
      if (stPackArXss.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableStationPackHtml(phonics/ar/xss) missing ' + tok);
    });
    var stPackMathEs = storyTrail.buildPrintableStationPackHtml(['8 + 6', '15 - 7', '6 + 4', '9 + 5'], doc, { homeLang: 'es', subject: 'math' });
    auditHtml('buildPrintableStationPackHtml(math/es)', stPackMathEs, null);
    ['data-st-printable-station-pack="1"', 'data-st-station-page="3"', 'Number Equation Hunt'].forEach(function (tok) {
      if (stPackMathEs.indexOf(tok) < 0) fail('Check 2: Printable HTML', 'buildPrintableStationPackHtml(math/es) missing ' + tok);
    });
    if (stPackMathEs.indexOf('dir="rtl"') >= 0) {
      fail('Check 2: Printable HTML', 'buildPrintableStationPackHtml(math/es) unexpectedly set dir="rtl"');
    }
    audited.push('buildPrintableStationPackHtml(phonics/ar/xss + math/es)');
  } else {
    fail('Check 2: Printable HTML', 'buildPrintableStationPackHtml not exported');
  }

  var c2Fail = failures.some(function (f) { return f.indexOf('[Check 2:') === 0; });
  if (c2Fail) {
    console.log('FAIL Check 2 (Printable HTML Strict CSP & XSS)');
  } else {
    console.log('PASS Check 2 (Printable HTML Strict CSP & XSS): ' + audited.join(', '));
  }
}

// ===========================================================================
// CHECK 3: Standalone Offline HTML Chromebook Size Budget
// ===========================================================================
function runCheck3StandaloneSizeBudget(storyTrail) {
  var bundles = ['read1', 'read-early', 'read-all', 'math-all', 'sentence-all'];
  var rows = [];
  bundles.forEach(function (bid) {
    var html = storyTrail.buildStandaloneStoryTrailHtml({
      subject: bid.indexOf('math-') === 0 ? 'math' : 'phonics',
      listening: bid,
      seed: 'budget-' + bid
    });
    var bytes = Buffer.byteLength(html, 'utf8');
    var kb = (bytes / 1024).toFixed(1);
    rows.push(bid + '=' + kb + ' KB');
    if (bytes > BUDGET_MAX_BYTES) {
      fail('Check 3: Standalone Size Budget', bid + ' exceeded 10 MB ceiling (' + kb + ' KB)');
    }
    if (bytes < 50000) {
      fail('Check 3: Standalone Size Budget', bid + ' suspiciously small (' + kb + ' KB)');
    }
    var scriptPart = html.slice(html.indexOf('<script>'));
    if (scriptPart.indexOf('.st-stargazer-sky-wrap') >= 0) {
      fail('Check 3: Standalone CSS Deduplication', bid + ' still embeds a duplicate CSS stylesheet inside <script>');
    }
  });

  var c3Fail = failures.some(function (f) { return f.indexOf('[Check 3:') === 0; });
  if (c3Fail) {
    console.log('FAIL Check 3 (Standalone Offline HTML Size Budget): ' + rows.join(' | '));
  } else {
    console.log('PASS Check 3 (Standalone Offline HTML Size Budget < 10 MB): ' + rows.join(' | '));
  }
}

// ===========================================================================
// CHECK 4: React Host Parity & APP_ANTI_EQ
// ===========================================================================
function runCheck4ReactParity() {
  if (SKIP_REACT_PARITY) {
    console.log('SKIP Check 4 (React Host Parity & APP_ANTI_EQ): --skip-react-parity set');
    return;
  }

  var appHash = sha256File(APP_JSX_PATH);
  var antiHash = sha256File(ANTI_TXT_PATH);
  var eq = appHash === antiHash;
  if (!eq) {
    fail('Check 4: APP_ANTI_EQ', 'App.jsx (' + appHash.slice(0, 12) + ') !== AlloFlowANTI.txt (' + antiHash.slice(0, 12) + ')');
  }

  var cottageSrc = fs.readFileSync(COTTAGE_JSX_PATH, 'utf8');
  var appSrc = fs.readFileSync(APP_JSX_PATH, 'utf8');
  var modalIdx = appSrc.indexOf('function AlloWordwrightCottageModal(');
  if (modalIdx < 0) modalIdx = appSrc.indexOf('AlloWordwrightCottageModal');
  var modalSlice = modalIdx >= 0 ? appSrc.slice(modalIdx, modalIdx + 35000) : '';

  var parityMarkers = [
    'buildValleyPassportHtml',
    'buildPrintablePassageHtml',
    'buildPrintableAnthologyHtml',
    'buildPrintableListeningPackHtml',
    'buildPrintableMathStoryHtml',
    'buildPrintableSentenceHtml',
    'buildPrintableFlashcardsHtml',
    'buildPrintableBingoHtml',
    'buildPrintableWordSearchHtml',
    'buildPrintableStationPackHtml',
    'read-fluent',
    'math-all',
    'boardView',
    'customPassage',
    'customPassages',
    'custom-all',
    'classicMechanics',
    'stop3'
  ];

  var missingCottage = parityMarkers.filter(function (m) { return cottageSrc.indexOf(m) < 0; });
  var missingModal = parityMarkers.filter(function (m) { return modalSlice.indexOf(m) < 0; });

  if (missingCottage.length) {
    fail('Check 4: story_trail_cottage.jsx parity', 'missing markers: ' + missingCottage.join(', '));
  }
  if (missingModal.length) {
    fail('Check 4: App.jsx AlloWordwrightCottageModal parity', 'missing markers: ' + missingModal.join(', '));
  }

  var c4Fail = failures.some(function (f) { return f.indexOf('[Check 4:') === 0; });
  if (c4Fail) {
    console.log('FAIL Check 4 (React Host Parity & APP_ANTI_EQ): APP_ANTI_EQ=' + eq + ', modalMissing=[' + missingModal.join(', ') + ']');
  } else {
    console.log('PASS Check 4 (React Host Parity & APP_ANTI_EQ): APP_ANTI_EQ=true (' + appHash.slice(0, 12) + '), ' + parityMarkers.length + '/' + parityMarkers.length + ' parity markers in both cottage.jsx & App.jsx');
  }
}

// Execute all checks
var trailSrc = fs.readFileSync(TRAIL_PATH, 'utf8');
var storyTrail = require(TRAIL_PATH);

runCheck1SvgInlineStyleBan(trailSrc);
runCheck2PrintableHtmlCsp(storyTrail);
runCheck3StandaloneSizeBudget(storyTrail);
runCheck4ReactParity();

if (failures.length) {
  console.error('\nSTORY TRAIL HYGIENE CHECK FAILED (' + failures.length + ' issue(s)):');
  failures.forEach(function (msg) { console.error('  - ' + msg); });
  process.exit(1);
}

console.log('\nALL_STORY_TRAIL_HYGIENE_CHECKS_PASSED');
process.exit(0);
