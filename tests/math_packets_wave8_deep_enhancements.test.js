import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (p) => readFileSync(p, 'utf8');
const verifyCore = require('../packets_verify_core.js');
const stationBilingual = require('../packets_station_bilingual.js');
const teachCore = require('../packets_teach_studio_core.js');
const vp = require('../packets_math_visual_practice.js');
const mathRender = require('../packets_math_render.js');
const mathInstr = require('../packets_math_instruction.js');
const mathPractice = require('../packet_math_practice_builder.js');
const studioHelpers = require('../packets_studio_helpers.js');
const rr = require('../packets_results_reader.js');
const fu = require('../packets_followup.js');
const docx = require('../packets_docx.js');
const zipLib = require('../packets_zip.js');

const openedDoms = [];
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 0));
  while (openedDoms.length) {
    try { openedDoms.pop().close(); } catch (_) {}
  }
});

function expectVerifyClosed(html, fileName) {
  const verdict = verifyCore.verifyPacket(html, { fileName });
  expect(verdict.ok, fileName + ' ok').toBe(true);
  expect(verdict.result, fileName + ' result').toBe('closed');
  expect(verdict.counts.notExpected, fileName + ' notExpected').toBe(0);
  expect(verdict.counts.look, fileName + ' look').toBe(0);
  return verdict;
}

// Wave 8 Deep Enhancements regression test suite (2026-12-25):
//   W8-1: 1-click 5-item Student Exit Check buttons across mt, fr, pv, am (@teach-core-a)
//   W8-2: 1-click 5-item Student Exit Check buttons across bs, nl, tm, wp (@teach-b)
//   W8-3: Live 12-diagnostic CRA Coaching Cards in Results, Brief .docx & RTI + CSS polish (@results-class)

const ALL_EIGHT_STUDIOS = [
  { p: 'mt', html: 'packets-math-teach.html', js: 'packets_math_teach_studio.js' },
  { p: 'fr', html: 'packets-fraction-teach.html', js: 'packets_fraction_teach_studio.js' },
  { p: 'pv', html: 'packets-place-value-teach.html', js: 'packets_place_value_teach_studio.js' },
  { p: 'am', html: 'packets-area-model-teach.html', js: 'packets_area_model_teach_studio.js' },
  { p: 'bs', html: 'packets-balance-teach.html', js: 'packets_balance_teach_studio.js' },
  { p: 'nl', html: 'packets-number-line-teach.html', js: 'packets_number_line_teach_studio.js' },
  { p: 'tm', html: 'packets-time-teach.html', js: 'packets_time_teach_studio.js' },
  { p: 'wp', html: 'packets-word-problem-teach.html', js: 'packets_word_problem_teach_studio.js' },
];

describe('W8-1 & W8-2. All 8 Math Teach Studios 1-click 5-item Student Exit Check (@teach-core-a, @teach-b)', () => {
  it('adds unique #<p>-exit-check & #<p>-done-exit-check buttons across all 8 studios with strict CSP and zero duplicate IDs', () => {
    for (const s of ALL_EIGHT_STUDIOS) {
      const html = read(s.html);
      const js = read(s.js);
      expect(html, s.html + ' connect-src').toContain("connect-src 'none'");
      expect(html, s.html + ' no inline style tag').not.toMatch(/<style\b/i);
      expect(html, s.html + ' setup btn').toContain('id="' + s.p + '-exit-check"');
      expect(html, s.html + ' done btn').toContain('id="' + s.p + '-done-exit-check"');
      expect(html, s.html + ' setup attr').toContain('data-studio-quick-check="setup"');
      expect(html, s.html + ' done attr').toContain('data-studio-quick-check="done"');
      expect(html, s.html + ' exact label').toContain('Student exit check (5 items, .html)');
      expect(html, s.html + ' speak targets').toContain('data-speak-targets');
      expect(js, s.js + ' calls downloadStudioQuickCheck').toContain('downloadStudioQuickCheck');
      expect(js, s.js + ' zero innerHTML/eval').not.toMatch(/\.innerHTML\s*=(?!=)|\.outerHTML\s*=(?!=)|\beval\s*\(/);

      // Zero duplicate DOM IDs in HTML
      const dom = new JSDOM(html);
      openedDoms.push(dom.window);
      const idEls = [...dom.window.document.querySelectorAll('[id]')];
      const ids = idEls.map((el) => el.id);
      const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
      expect(dupes, s.html + ' duplicate IDs').toEqual([]);
    }
  });

  it('boots all 8 studios in JSDOM and clicks #<p>-exit-check to generate sealed <=5-item VerifyCore-closed offline Student Exit Checks', async () => {
    for (const s of ALL_EIGHT_STUDIOS) {
      const html = read(s.html);
      const js = read(s.js);
      const dom = new JSDOM(html, { url: 'https://local.test/' + s.html, runScripts: 'dangerously' });
      openedDoms.push(dom.window);

      let capturedPromise = null;
      const wrappedCore = Object.assign({}, teachCore, {
        downloadStudioQuickCheck: (opts) => {
          const p = teachCore.downloadStudioQuickCheck(Object.assign({}, opts, {
            visualPractice: vp,
            mathRender,
            stationBilingual,
            skipDownload: true,
          }));
          capturedPromise = p;
          return p;
        },
      });
      dom.window.AlloPacketTeachCore = wrappedCore;
      dom.window.AlloPacketMathInstruction = mathInstr;
      dom.window.AlloPacketMathPractice = mathPractice;
      dom.window.AlloPacketStudioHelpers = studioHelpers;
      dom.window.AlloPacketStationBilingual = stationBilingual;
      dom.window.AlloPacketMathRender = mathRender;
      dom.window.AlloPacketMathVisualPractice = vp;
      dom.window.eval(js);
      dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));

      // Populate default preset facts/items if the studio starts with an empty textarea
      const presetBtn = dom.window.document.querySelector('[data-preset], .preset-btn');
      if (presetBtn) presetBtn.click();

      const exitBtn = dom.window.document.getElementById(s.p + '-exit-check');
      expect(exitBtn, s.p + ' exit button').not.toBeNull();
      exitBtn.click();
      expect(capturedPromise, s.p + ' triggered downloadStudioQuickCheck').not.toBeNull();
      const out = await capturedPromise;
      expect(out && out.ok, s.p + ' ok').toBe(true);
      expect(out.mode, s.p + ' check mode').toBe('check');
      expect(out.itemCount, s.p + ' <= 5 items').toBeGreaterThanOrEqual(1);
      expect(out.itemCount, s.p + ' <= 5 items').toBeLessThanOrEqual(5);
      expect(out.html, s.p + ' svg prompt embedded').toMatch(/<svg|\\u003csvg/);
      expect(out.html, s.p + ' no hint ladder').not.toContain('vp-hint-ladder');

      const verdict = expectVerifyClosed(out.html, out.fileName || (s.p + '-exit-check.html'));
      expect(verdict.about && verdict.about.checkIntegrityClean, s.p + ' checkIntegrityClean').toBe(true);
    }
  });
});

describe('W8-3. Live 12-Diagnostic CRA Coaching Cards in Results, Brief .docx & RTI + CSS Polish (@results-class)', () => {
  const REQUIRED_12 = [
    'diag_order_ops_ltr', 'diag_one_side_only', 'diag_wrong_inverse', 'diag_distribute_second_term',
    'diag_inequality_flip_sign', 'diag_slope_inverted_run_rise', 'diag_area_perimeter_swap',
    'diag_median_unsorted', 'diag_sign_error', 'diag_frac_add_den', 'diag_decimal_place', 'diag_eq_inverse',
  ];

  function readDocxXml(bytes) {
    const text = new TextDecoder('utf-8').decode(bytes);
    const s = text.indexOf('<w:document');
    const e = text.indexOf('</w:document>');
    expect(s).toBeGreaterThan(0);
    expect(e).toBeGreaterThan(s);
    return text.slice(s, e + '</w:document>'.length);
  }

  it('wires 12-diagnostic CRA Coaching Cards (live + fallback) in Results, Section 5 CRA table in Small-Group Brief .docx, and CRA notes in RTI', async () => {
    const resJs = read('packets-results.js');
    const rtiJs = read('packets-rti.js');
    expect(resJs).toContain('getDiagCoachingSafe');
    expect(resJs).toContain('data-cra-coaching-cards');
    expect(resJs).toContain('data-group-math-cra');
    expect(resJs).toContain('data-group-sec-cra');
    expect(resJs).not.toContain('(?<=');

    expect(rtiJs).toContain('resolveRtiDiagCoaching');
    expect(rtiJs).toContain('data-rti-cra-code');
    expect(rtiJs).toContain('rti-cra-note');
    expect(rtiJs).not.toMatch(/\.innerHTML\s*=(?!=)|\.outerHTML\s*=(?!=)|\blocalStorage\b|\bfetch\s*\(/);

    // Boot packets-results.js in JSDOM WITHOUT AlloPacketMathInstruction -> fallback covers all 12 codes
    const domFb = new JSDOM(read('packets-results.html'), { url: 'https://local.test/packets-results.html', runScripts: 'dangerously' });
    openedDoms.push(domFb.window);
    domFb.window.AlloPacketResults = rr;
    domFb.window.AlloPacketFollowup = fu;
    domFb.window.AlloPacketDocx = docx;
    domFb.window.AlloPacketZip = zipLib;
    domFb.window.eval(resJs);
    expect(typeof domFb.window.AlloPacketResultsUi.getDiagCoachingSafe).toBe('function');
    for (const code of REQUIRED_12) {
      const c = domFb.window.AlloPacketResultsUi.getDiagCoachingSafe(code);
      expect(c && c.concrete && c.representational && c.abstract, 'fallback ' + code).toBeTruthy();
    }

    // Boot WITH AlloPacketMathInstruction -> delegates & builds Brief DOCX with Section 5 CRA table
    const domLive = new JSDOM(read('packets-results.html'), { url: 'https://local.test/packets-results.html', runScripts: 'dangerously' });
    openedDoms.push(domLive.window);
    domLive.window.AlloPacketResults = rr;
    domLive.window.AlloPacketFollowup = fu;
    domLive.window.AlloPacketDocx = docx;
    domLive.window.AlloPacketZip = zipLib;
    domLive.window.AlloPacketMathInstruction = mathInstr;
    domLive.window.eval(resJs);

    const header = rr.COLUMNS.join(',');
    const sid = 'sess-w8-cra-1';
    const csv = [
      header,
      ['alloflow-packet-result/1', sid, 'math-fact-ext', '1', 'A', 'practice', 'Oak4', '2026-12-25T10:00:00', '2026-12-25T10:05:00', '300', '1', 'i1', 'math_rehearsal', 'Math Facts', '1', '-7 + 12', '5', '-5', '0', '0', '1', '3200', 'diag_sign_error', ''].map(rr.csvCell).join(','),
      ['alloflow-packet-result/1', sid, 'math-fact-ext', '1', 'A', 'practice', 'Oak4', '2026-12-25T10:00:00', '2026-12-25T10:05:00', '300', '2', 'i2', 'math_rehearsal', 'Math Facts', '1', '2x + 3 = 11', '4', '7', '0', '0', '1', '3500', 'diag_eq_inverse', ''].map(rr.csvCell).join(','),
      ['#summary', sid, 'title=Extended Math Facts', 'items_given=2', 'attempted=2', 'correct=0'].map(rr.csvCell).join(','),
    ].join('\n');
    const parsed = await rr.read(csv, 'w8.csv');
    const added = rr.addUp(parsed.sessions);
    const gMathDi = rr.groupMathTeachingReport(added.learners);

    const briefModel = domLive.window.AlloPacketResultsUi.buildMathSmallGroupBriefDocxModel(gMathDi, null, null, added.learners);
    const briefDocx = docx.buildGeneralHandoutDocx(briefModel, { zip: zipLib, mathTypography: true, hideHeaderFields: true, answerKeyOn: false });
    const xml = readDocxXml(briefDocx.bytes);
    expect(new DOMParser().parseFromString(xml, 'application/xml').querySelector('parsererror')).toBeNull();
    expect(xml).toMatch(/Concrete/i);
    expect(xml).toMatch(/Representational/i);
    expect(xml).toMatch(/Abstract/i);
  });

  it('polishes packets-math-routines.css & packets-rti.css with balanced braces, .am-math typography, dark-mode contrast, forced-colors, >=44px controls, 320px reflow & @media print', () => {
    const checks = [
      ['packets-math-routines.css', [/\.am-math/, /\.am-frac/, /\.am-sqrt/, /\.am-abs-bar/, /\.am-sup/, /#mr-secondary-models/, /\.mr-gloss/, /prefers-color-scheme:\s*dark/, /forced-colors:\s*active/, /44px/, /max-width:\s*100%/, /@media print/]],
      ['packets-rti.css', [/\.am-math/, /\.am-frac/, /\.am-sqrt/, /\.am-abs-bar/, /\.am-sup/, /#rti-math-studio-picker/, /\.cra-coaching-card/, /\.rti-cra-note/, /prefers-color-scheme:\s*dark/, /forced-colors:\s*active/, /44px/, /max-width:\s*100%/, /@media print/]],
    ];
    for (const [file, patterns] of checks) {
      const css = read(file);
      expect((css.match(/\{/g) || []).length, file + ' braces').toBe((css.match(/\}/g) || []).length);
      for (const pat of patterns) expect(css, file + ' missing ' + pat).toMatch(pat);
    }
  });
});
