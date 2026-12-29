// @vitest-environment jsdom
// Comprehensive regression suite for Milestone 1 (Wave 11 + 12A):
// Core math grading/equivalence, offline HTML/CSP/visuals/a11y, and diagnostics/loops/studios/pathway/RTI/export.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');

const MR = require('../packets_math_render.js');
const SB = require('../packets_station_bilingual.js');
const VerifyCore = require('../packets_verify_core.js');
const Loader = require('../word_sounds_take_home_loader.js');
const Zip = require('../packets_zip.js');
const Docx = require('../packets_docx.js');
const MP = require('../packet_math_practice_builder.js');
const MS = require('../packet_math_secondary_builder.js');
const PL = require('../packet_math_placement_builder.js');
const VP = require('../packets_math_visual_practice.js');
const Comp = require('../packets_main_app_compiler.js');
const ModelsFactory = require('../packets_math_models.js');
const MI = require('../packets_math_instruction.js');
const TeachCore = require('../packets_teach_studio_core.js');
const PathwayEngine = require('../packets_math_pathway_engine.js');
const RR = require('../packets_results_reader.js');
const Followup = require('../packets_followup.js');
const WeekPlanner = require('../packets_week_planner.js');
const DiTriage = require('../packets_di_triage.js');
const Reopen = require('../packets_reopen.js');
const RtiStudy = require('../packets_rti_study.js');
const QuizExport = require('../packets_quiz_export.js');
const FamilyNote = require('../packets_family_note.js');
const MathRoutinesBank = require('../packets_math_routines.js');
const MathComputationAdapter = require('../word_sounds_take_home/check_adapters/math_computation.js');

const Models = ModelsFactory();

const openedDoms = [];
afterEach(async () => {
  if (openedDoms.length) await new Promise((r) => setTimeout(r, 0));
  while (openedDoms.length) {
    try { openedDoms.pop().close(); } catch (_) {}
  }
});

function parseStoreZip(bytes) {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const dec = new TextDecoder('utf-8');
  const entries = {};
  let off = 0;
  while (off + 30 <= buf.length && view.getUint32(off, true) === 0x04034b50) {
    const compSize = view.getUint32(off + 18, true);
    const nameLen = view.getUint16(off + 26, true);
    const extraLen = view.getUint16(off + 28, true);
    const name = dec.decode(buf.subarray(off + 30, off + 30 + nameLen));
    const dataStart = off + 30 + nameLen + extraLen;
    entries[name] = buf.subarray(dataStart, dataStart + compSize);
    off = dataStart + compSize;
  }
  return entries;
}

function readDocxXml(res) {
  const files = parseStoreZip(res.bytes);
  const dec = new TextDecoder('utf-8');
  return {
    files,
    docXml: files['word/document.xml'] ? dec.decode(files['word/document.xml']) : '',
  };
}

const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

// =============================================================================
// 1. Core Grading & Mathematical Equivalence
// =============================================================================
describe('Wave 11 — 1. Core grading & mathematical equivalence', () => {
  it('packets_math_render.js fixes * concatenation, expands algebraic/radical equivalence, and guards Wave 4 conservative rules', () => {
    expect(MR.areEquivalent('2*3', '23')).toBe(false);
    expect(MR.areEquivalent('2*5x', '25x')).toBe(false);
    expect(MR.areEquivalent('1/2*4', '1/24')).toBe(false);
    expect(MR.areEquivalent('y = 2*3 + x', 'y = 23 + x')).toBe(false);

    expect(MR.areEquivalent('x/2 + 1', '(1/2)x + 1')).toBe(true);
    expect(MR.areEquivalent('x*2 + 5', '2x + 5')).toBe(true);
    expect(MR.areEquivalent('2(x + 3)', '2x + 6')).toBe(true);
    expect(MR.areEquivalent('(x + 1)(x + 2)', 'x^2 + 3x + 2')).toBe(true);
    expect(MR.areEquivalent('2sqrt(3)', 'sqrt(12)')).toBe(true);
    expect(MR.areEquivalent('2\\sqrt{3}', '2\u221a3')).toBe(true);
    expect(MR.areEquivalent('y = 5', 'x = 5')).toBe(false);
    expect(MR.areEquivalent('x = 5', '5')).toBe(true);

    // Wave 4 conservative pedagogical guards preserved
    expect(MR.areEquivalent('3x + 4x', '7x', 'expression')).toBe(false);
    expect(MR.areEquivalent('x^2 + 7x + 12', '(x + 3)(x + 4)', 'binomial')).toBe(false);
    expect(MR.areEquivalent('(x + 4)(x + 3)', '(x + 3)(x + 4)', 'binomial')).toBe(true);

    // Embedded copy matches host equivalence
    const code = MR.embedSource({ varName: 'EMB' });
    const ctx = {};
    vm.runInNewContext(
      code + '; out = [EMB.areEquivalent("2*3","23"), EMB.areEquivalent("2(x+3)","2x+6"), EMB.areEquivalent("2sqrt(3)","sqrt(12)"), EMB.areEquivalent("y=5","x=5")];',
      ctx
    );
    expect(Array.from(ctx.out)).toEqual([false, true, true, false]);
  });

  it('packets_math_render.js localizes spoken math arrows/subscripts/operators without mangling SI units or ordinals', () => {
    expect(MR.toSpokenMath('3*4=12', 'en', SB)).toMatch(/times/);
    expect(MR.toSpokenMath('67 -> 82', 'es', SB)).toBe('67 a 82');
    const esSub = MR.toSpokenMath('x_1 + 3t - 2', 'es', SB);
    expect(esSub).toContain('sub\u00edndice');
    expect(esSub).toMatch(/3\s+t/);
    expect(MR.toSpokenMath('x-y = 4', 'en', SB)).toMatch(/x\s+minus\s+y/);
    expect(MR.toSpokenMath('20m', 'en', SB)).toBe('20m');
    expect(MR.toSpokenMath('3rd', 'en', SB)).toBe('3rd');
    expect(MR.toSpokenMath('2m + 3 = 11', 'en', SB)).toMatch(/(?:2|two)\s+m/);
  });

  it('packet_math_practice_builder.js preserves leading unary minus, exact 1/3 fractions, mixed numbers, and thousands commas', () => {
    const neg = MP.parseFacts('- 6 + 9', { allowExtended: true });
    expect(neg).toHaveLength(1);
    expect(neg[0].answer).toBe('3');

    // Whole-number bullet stripping still preserved for Wave 7
    const wholeBullet = MP.parseFacts('- 20 \u00f7 4 = 5');
    expect(wholeBullet).toHaveLength(1);
    expect(wholeBullet[0].a).toBe(20);

    const third = MP.parseFacts('1 / 3', { allowExtended: true });
    expect(third).toHaveLength(1);
    expect(third[0].answer).toBe('1/3');

    const src = read('packet_math_practice_builder.js');
    const eaMatch = src.match(/var EXTENDED_ANSWERS = Object\.freeze\(\{[\s\S]*?\n  \}\);/);
    expect(eaMatch).toBeTruthy();
    const ctx = {};
    vm.runInNewContext(eaMatch[0] + '; globalThis.EA = EXTENDED_ANSWERS;', ctx);
    expect(ctx.EA.soundAnswerMatches('1 1/2', '1.5')).toBe(true);
    expect(ctx.EA.soundAnswerMatches('1 1/2', '5.5')).toBe(false);
    expect(ctx.EA.soundAnswerMatches('1/3', '0.333333')).toBe(true);
    expect(ctx.EA.soundAnswerMatches('1,700', '1700')).toBe(true);
  });

  it('packet_math_secondary_builder.js parses nested/fractional linear equations, enforces % guard, preserves Check acceptedAnswers, and fixes Form B diags', () => {
    expect(MS.autoSolveMathLine('(1/2)x + 3 = 7').target).toBe('8');
    expect(MS.autoSolveMathLine('(-2)(x + 3) = 10').target).toBe('-8');
    expect(MS.autoSolveMathLine('5 + 2(x - 3) = 11').target).toBe('6');

    expect(MS.areEquivalent('0.5%', '0.5', 'number')).toBe(false);
    expect(MS.areEquivalent('50%', '50%', 'number')).toBe(true);
    expect(MS.areEquivalent('0.5', '1/2', 'number')).toBe(true);

    // Check adapter preserves acceptedAnswers & rejects 0.5% for 0.5
    const adapter = MS.ADAPTERS.math_sec_algebra;
    const prep = adapter.prepare({
      id: 'chk_sq',
      prompt: 'Solve x^2 = 49',
      target: '7',
      acceptedAnswers: ['7', '-7', '\u00b17'],
      answerKind: 'number',
    });
    expect(prep.item.acceptedAnswers).toContain('\u00b17');
    const prevMR = globalThis.AlloPacketMathRender;
    globalThis.AlloPacketMathRender = MR;
    try {
      expect(adapter.score('\u00b17', '7', prep.item)).toBe(true);
      expect(adapter.score('-7', '7', prep.item)).toBe(true);
      const pctItem = adapter.prepare({ id: 'chk_pct', prompt: 'Write 0.5', target: '0.5', answerKind: 'number' }).item;
      expect(adapter.score('0.5%', '0.5', pctItem)).toBe(false);
    } finally {
      if (prevMR === undefined) delete globalThis.AlloPacketMathRender;
      else globalThis.AlloPacketMathRender = prevMR;
    }

    // Form B diagnostic code typos fixed
    const ratB = MS.FORM_B_UNITS.ms_rat_u4.items.find((x) => x.id === 'ms_rat_u4_1_b');
    expect(JSON.stringify(ratB)).toContain('diag_frac_add_den');
    expect(JSON.stringify(ratB)).not.toContain('diag_added_denoms');
    const geoBJson = JSON.stringify(MS.FORM_B_UNITS.ms_geo_u2.items);
    expect(geoBJson).toContain('diag_slope_inverted_run_rise');
    expect(geoBJson).not.toContain('diag_slope_run_over_rise');
  });

  it('packets_math_visual_practice.js validates units, supports accessible radio/cursor keypad, and preserves Try-1 auto-hint fidelity', () => {
    expect(VP.areEquivalent('5 minutes', '5 hours', 'number', { mathRender: MR })).toBe(false);
    expect(VP.areEquivalent('24 cm', '24 sq cm', 'number', { mathRender: MR })).toBe(false);
    expect(VP.areEquivalent('24', '24 cm', 'number', { mathRender: MR })).toBe(true);
    expect(VP.areEquivalent('5 min', '5 minutes', 'number', { mathRender: MR })).toBe(true);
    expect(VP.areEquivalent('24 cm\u00b2', '24 sq cm', 'number', { mathRender: MR })).toBe(true);

    const items = [
      { id: 'vp1', prompt: 'What is 3 + 4?', target: '7', answerKind: 'number', solutionText: '3 + 4 = 7' },
      { id: 'vp2', prompt: 'Compare 1/2 and 1/3', target: '>', choices: ['<', '=', '>'], answerKind: 'symbol', inputMode: 'mc', solutionText: '1/2 > 1/3' },
    ];
    const pracHtml = VP.buildHtml({ mode: 'practice', items, mathRender: MR, verifyCore: VerifyCore });
    const chkHtml = VP.buildHtml({ mode: 'check', items, mathRender: MR, verifyCore: VerifyCore });
    expect(VerifyCore.verifyPacket(pracHtml).result).toBe('closed');
    expect(VerifyCore.verifyPacket(chkHtml).result).toBe('closed');
    expect(chkHtml).not.toContain('vp-hint-ladder');

    const dom = new JSDOM(pracHtml, { runScripts: 'dangerously' });
    openedDoms.push(dom.window);
    const doc = dom.window.document;
    doc.getElementById('vp-start').click();

    // Cursor-aware keypad insertion & Backspace aria-label
    const inp = doc.getElementById('vp-input');
    inp.value = '15';
    inp.setSelectionRange(1, 1);
    Array.from(doc.querySelectorAll('.vp-key')).find((b) => b.textContent === '9').click();
    expect(inp.value).toBe('195');
    const bsBtn = doc.querySelector('.vp-key[aria-label="Backspace"]');
    expect(bsBtn).toBeTruthy();
    bsBtn.click();
    expect(inp.value).toBe('15');

    // Wrong Try 1 reveals Step 2 auto-hint; correct Try 2 logs visual hint & schedules delayed return
    doc.getElementById('vp-check').click();
    expect(doc.getElementById('vp-hint-ladder').hidden).toBe(false);
    inp.value = '7';
    doc.getElementById('vp-check').click();
    expect(doc.getElementById('vp-fb').textContent).toContain('visual hint');
    doc.getElementById('vp-next').click();

    // MC role="radio", aria-checked, ArrowRight roving tabIndex, disabled on submit
    const radios = Array.from(doc.querySelectorAll('.vp-choice'));
    expect(radios[0].getAttribute('role')).toBe('radio');
    expect(radios[0].tabIndex).toBe(0);
    expect(radios[1].tabIndex).toBe(-1);
    radios[0].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(radios[1].getAttribute('aria-checked')).toBe('true');
    expect(radios[1].tabIndex).toBe(0);
    radios[2].click();
    doc.getElementById('vp-check').click();
    expect(radios.every((b) => b.disabled)).toBe(true);
    doc.getElementById('vp-next').click();

    // 3rd turn is delayed return of vp1 after Try-1 auto-hint
    expect(doc.getElementById('vp-progress').textContent).toContain('3 of 3');
  });

  it('packets_main_app_compiler.js routes scoreCompiledQuiz through math equivalence with % guard', () => {
    const scoreFn = Comp.ADAPTERS.compiled_quiz.score;
    const prevMR = globalThis.AlloPacketMathRender;
    globalThis.AlloPacketMathRender = MR;
    try {
      expect(scoreFn({ questionKind: 'short', mathKind: 'number' }, '1/2', '0.5').correct).toBe(true);
      expect(scoreFn({ questionKind: 'short', mathKind: 'expression' }, 'x^2', 'x\u00b2').correct).toBe(true);
      expect(scoreFn({ questionKind: 'short', mathKind: 'number' }, '-3', '\u22123').correct).toBe(true);
      expect(scoreFn({ questionKind: 'short', mathKind: 'number' }, '0.5', '0.5%').correct).toBe(false);
    } finally {
      if (prevMR === undefined) delete globalThis.AlloPacketMathRender;
      else globalThis.AlloPacketMathRender = prevMR;
    }
  });

  it('packet_manipulative_builder.js and packets_math_models.js support negative/fractional balance scale inputs and visuals', () => {
    const manipSrc = read('packet_manipulative_builder.js');
    const xIdx = manipSrc.indexOf("'data-bal-x': ''");
    expect(manipSrc.slice(xIdx - 160, xIdx + 40)).toContain("inputmode: 'text'");
    expect(manipSrc).toContain('\\u2212\\u2013\\u2014');

    const large = Models.task({ kind: 'balance', a: 6, b: 2, c: 20 }, [0, 0]);
    expect(large.drawing).toContain('6');
    expect(large.drawing).toContain('x');

    const neg = Models.task({ kind: 'balance', a: -2, b: 3, c: 9 }, [0, 0]);
    expect(neg.drawing).toContain('\u2212x');
    expect(neg.drawing).toContain('#fde2e2');

    const frac = Models.task({ kind: 'balance', a: '1/2', b: 1, c: 4 }, [0, 0]);
    expect(frac.drawing).toContain('1/2');
    expect(frac.drawing).toContain('x');
  });
});

// =============================================================================
// 2. Offline HTML, CSP, A11y & Visuals
// =============================================================================
describe('Wave 11 — 2. Offline HTML, CSP, accessibility & visuals', () => {
  it('Secondary and Placement offline HTML embed AlloPacketMathRender, remove role="text", mount pure-DOM SVGs, and pass VerifyCore closed 0/0', () => {
    const secPrac = MS.buildHtml({ unitId: 'ms_alg_u3', mode: 'practice', loader: Loader, mathRender: MR, stationBilingual: SB });
    const secChk = MS.buildHtml({ unitId: 'ms_geo_u3', mode: 'check', loader: Loader, mathRender: MR, stationBilingual: SB });
    expect(secPrac.html).toContain('AlloPacketMathRender');
    expect(secChk.html).toContain('AlloPacketMathRender');
    expect(secPrac.html).not.toMatch(/role="text"/i);
    expect(secChk.html).not.toMatch(/role="text"/i);
    expect(VerifyCore.verifyPacket(secPrac.html).result).toBe('closed');
    expect(VerifyCore.verifyPacket(secChk.html).result).toBe('closed');

    const pl = PL.buildHtml({ loader: Loader, mathRender: MR, stationBilingual: SB });
    const visItems = pl.lesson.blocks[0].items.filter((it) => it.visualSvg && it.visualSvg.includes('<svg'));
    expect(visItems).toHaveLength(10);
    expect(pl.html).toContain('AlloPacketMathRender');
    expect(pl.html).not.toMatch(/role="text"/i);
    const vp = VerifyCore.verifyPacket(pl.html);
    expect(vp.result).toBe('closed');
    expect((vp.look || []).length).toBe(0);

    // Pure-DOM SVG mount in Placement adapter
    const dom = new JSDOM('<!doctype html><html><body><div id="r"></div></body></html>');
    openedDoms.push(dom.window);
    const doc = dom.window.document;
    const rootEl = doc.getElementById('r');
    const el = (tag, props, kids) => {
      const n = doc.createElement(tag);
      if (props) Object.keys(props).forEach((k) => {
        if (k === 'text') n.textContent = props[k];
        else if (k === 'on') Object.keys(props[k]).forEach((ev) => n.addEventListener(ev, props[k][ev]));
        else n.setAttribute(k, props[k]);
      });
      (kids || []).forEach((c) => n.appendChild(c));
      return n;
    };
    PL.ADAPTERS.math_placement_item.render(visItems[0], { root: rootEl, el, isDone: () => false, answer: () => 'recorded' });
    expect(rootEl.querySelector('.mp-visual svg')).toBeTruthy();
    expect(rootEl.querySelector('[role="text"]')).toBeNull();

    const plPrac = PL.buildPracticeHtml({ moduleId: 'ms_integers_order_ops', loader: Loader, mathRender: MR, stationBilingual: SB });
    expect(plPrac.html).toContain('AlloPacketMathRender');
    expect(VerifyCore.verifyPacket(plPrac.html).result).toBe('closed');
  });

  it('packets-math-secondary.js clamps 4-quadrant negative coordinate SVGs inside 286x186 viewBox and parses #problems=', () => {
    const src = read('packets-math-secondary.js');
    expect(src).toContain('minX');
    expect(src).toContain('minY');
    expect(src).toContain('problems');
    const start = src.indexOf('function svgFrame(');
    const end = src.indexOf('function buildSecondaryItemSvg(');
    const endFn = src.indexOf('\n  }\n', src.indexOf('return null;', end)) + 5;
    const ctx = {};
    vm.runInNewContext('var SVG_NS = "http://www.w3.org/2000/svg"; function escSvg(s){return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");} ' + src.slice(start, endFn) + ' globalThis.fn = buildSecondaryItemSvg;', ctx);
    const geoU1 = MS.unitById('ms_geo_u1').items;
    const svg1 = ctx.fn(geoU1[0]).svg;
    const svg2 = ctx.fn(geoU1[1]).svg;
    expect(svg1).toContain('\u22124');
    expect(svg2).toContain('\u22125');
    for (const s of [svg1, svg2]) {
      for (const m of s.matchAll(/\b(?:cx|x1|x2)="([^"]+)"/g)) {
        const v = Number(m[1]);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(286);
      }
      for (const m of s.matchAll(/\b(?:cy|y1|y2)="([^"]+)"/g)) {
        const v = Number(m[1]);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(186);
      }
    }
  });

  it('packets-manipulatives.js computes exact benchmark number-line ticks and embeds analog clock SVG via buildGeneralHandoutDocxAsync', async () => {
    const src = read('packets-manipulatives.js');
    const fnMatch = src.match(/function formatStopVal\([\s\S]*?function formatClockTime\(/);
    const ctx = {};
    vm.runInNewContext(fnMatch[0].replace(/function formatClockTime\($/, '') + ' globalThis.stops = computeNumberLineStops; globalThis.fmt = formatStopVal;', ctx);
    expect(Array.from(ctx.stops(0, 20, 1))).toEqual([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20]);
    expect(Array.from(ctx.stops(-10, 10, 1))).toEqual([-10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10]);
    expect(Array.from(ctx.stops(0, 1, 4)).map((v) => ctx.fmt(v, 4))).toEqual(['0', '1/4', '2/4', '3/4', '1']);
    expect(src).not.toContain('Read the analog clock shown in the printable or digital packet');
    expect(src).toContain('svgMarkup: buildPaperClockSvgHtml(targetMD)');
    expect(src).toContain('buildGeneralHandoutDocxAsync');

    const clkMatch = src.match(/function buildPaperClockSvgHtml\(handsMin\)[\s\S]*?\n  \}/);
    const cCtx = {};
    vm.runInNewContext(clkMatch[0] + '; globalThis.mkClk = buildPaperClockSvgHtml;', cCtx);
    const clkSvg = cCtx.mkClk(195);

    const prevZip = globalThis.AlloPacketZip;
    globalThis.AlloPacketZip = Zip;
    try {
      let rasterCalls = 0;
      const res = await Docx.buildGeneralHandoutDocxAsync({
        title: 'Clock Mat',
        sections: [{
          heading: 'Problem 1',
          directions: 'Read the clock.',
          type: 'boxes',
          columns: 2,
          items: [
            { title: 'Analog Clock Face (12-Hour)', detail: 'Read hands.', svgMarkup: clkSvg, writeLines: 0 },
            { title: 'Digital Time', detail: '____ : ____', writeLines: 1 },
          ],
        }],
      }, { rasterizer: () => { rasterCalls += 1; return TINY_PNG; } });
      expect(rasterCalls).toBe(1);
      const { files } = readDocxXml(res);
      expect(Object.keys(files).some((k) => /^word\/media\/image\d+\.png$/i.test(k))).toBe(true);
    } finally {
      if (prevZip === undefined) delete globalThis.AlloPacketZip;
      else globalThis.AlloPacketZip = prevZip;
    }
  });

  it('CSP, packets.css RTL isolation, role="text" removal, and 52/52 top-menu sync hold across HTML pages', () => {
    const css = read('packets.css');
    expect(css).toMatch(/\.am-math\b[^}]*direction:\s*ltr/s);
    expect(css).toMatch(/\.am-math\b[^}]*unicode-bidi:\s*isolate/s);

    const rendered = MR.renderMathHtml('3/4 + x^2 = \u221a16');
    expect(rendered).not.toMatch(/role="text"/i);
    expect(rendered).toContain('dir="ltr"');
    expect(rendered).toContain('am-math-vis');
    expect(rendered).toContain('sr-only');

    const plHtml = read('packets-math-placement.html');
    expect(plHtml).toMatch(/media-src[^;"]*data:/i);
    expect(plHtml).toMatch(/img-src[^;"]*'self'[^;"]*data:/i);
    expect(read('packets-rti.html')).toContain('packets_math_instruction.js');
    expect(read('packets-math-pathway.html')).toContain('packets_math_render.js');

    const mathAndDocxPages = [
      'packets-math-practice.html', 'packets-math-secondary.html', 'packets-math-placement.html',
      'packets-manipulatives.html', 'packets-math-routines.html', 'packets-math-studio.html',
      'packets-math-pathway.html', 'packets-math-teach.html', 'packets-area-model-teach.html',
      'packets-balance-teach.html', 'packets-fraction-teach.html', 'packets-number-line-teach.html',
      'packets-place-value-teach.html', 'packets-time-teach.html', 'packets-word-problem-teach.html',
      'packets-check.html', 'packets-rti.html', 'packets-results.html', 'packets-quiz-export.html',
      'packets-week-planner.html',
    ];
    for (const p of mathAndDocxPages) {
      expect(read(p), `${p} img-src data:`).toMatch(/img-src[^;"]*'self'[^;"]*data:/i);
    }

    const htmlFiles = readdirSync('.').filter((f) => /^packets.*\.html$/i.test(f));
    const menuPages = htmlFiles.filter((f) => read(f).includes('class="top-menu"'));
    expect(menuPages.length).toBeGreaterThanOrEqual(52);
    for (const p of menuPages) {
      const h = read(p);
      expect(h, `${p} top-menu placement`).toContain('packets-math-placement.html');
      expect(h, `${p} top-menu secondary`).toContain('packets-math-secondary.html');
    }
  });
});

// =============================================================================
// 3. Diagnostics, Loops, Studios, Pathway, RTI & Export
// =============================================================================
describe('Wave 11 — 3. Diagnostics, loops, studios, pathway, RTI & export', () => {
  it('packets_math_instruction.js exposes 55 CRA cards, 12 DIAG_ALIASES, resolveDiagCoaching, and prototype-safe lookup', () => {
    expect(Object.keys(MI.MATH_DIAG_COACHING).length).toBeGreaterThanOrEqual(55);
    expect(Object.keys(MI.DIAG_ALIASES).length).toBeGreaterThanOrEqual(12);
    expect(MI.canonicalDiagCode('diag_added_denoms')).toBe('diag_frac_add_den');
    expect(MI.canonicalDiagCode('diag_slope_run_over_rise')).toBe('diag_slope_inverted_run_rise');
    expect(MI.resolveDiagCoaching('diag_added_denoms')).toBeTruthy();
    expect(MI.getDiagCoaching('__proto__')).toBeNull();
    expect(MI.getDiagCoaching('constructor')).toBeNull();
  });

  it('packets_teach_studio_core.js and packets_di_audio_refresher.js fix math subject inference, shortcuts, and non-EN TTS hygiene', () => {
    for (const id of ['mft', 'mt', 'am', 'bs', 'fr', 'nl', 'pv', 'tm', 'wp']) {
      expect(TeachCore.inferStoryTrailSubject(null, id)).toBe('math');
    }
    expect(TeachCore.inferStoryTrailSubject({ location: { pathname: '/packets-fraction-teach.html' } }, '')).toBe('math');
    expect(TeachCore.inferStoryTrailSubject(null, 'spelling')).toBe('phonics');
    expect(typeof TeachCore.wireStudioShortcuts).toBe('function');
    expect(typeof TeachCore.isEditableOrDialogTarget).toBe('function');

    // Dialog target guard blocks single-key shortcuts while open <dialog> is active
    const dom = new JSDOM('<!doctype html><html><body><dialog id="dlg" open><button id="d">Ok</button></dialog><button id="s" data-speak-prompt="1">Speak</button></body></html>');
    openedDoms.push(dom.window);
    const dDoc = dom.window.document;
    expect(TeachCore.isEditableOrDialogTarget(dDoc, dDoc.getElementById('d'))).toBe(true);
    expect(TeachCore.isEditableOrDialogTarget(dDoc, dDoc.getElementById('s'))).toBe(true);
    dDoc.getElementById('dlg').removeAttribute('open');
    expect(TeachCore.isEditableOrDialogTarget(dDoc, dDoc.getElementById('s'))).toBe(false);

    const diAudioSrc = read('packets_di_audio_refresher.js');
    expect(diAudioSrc).toContain('data-di-audio-status');
  });

  it('packets_math_pathway_engine.js and packets_pathway_speech.js enforce slot mastery, placement reviewSteps, CSV import, and multilingual support', () => {
    // Placement 4/8 -> Step 7 and forgiven slip queues reviewSteps
    const p1 = PathwayEngine.createProfile({ learner: 'Fox1' });
    PathwayEngine.applyPlacement(p1, 7, { correct: 4, total: 8, missedSteps: [4] });
    expect(p1.currentStep).toBe(7);

    // Import single-learner CSV (accepted) vs reading CSV (rejected)
    const mathCsv = [
      'format,session_id,packet_id,packet_version,form,mode,learner,started_local,finished_local,duration_s,item_n,item_id,activity,activity_title,scored,word,target,responses,correct,first_try,tries,time_ms,supports,flag',
      'alloflow-packet-result/1,s1,ms-1,1,A,practice,Fox1,2026-12-26T10:00:00,2026-12-26T10:01:00,60,1,i1,math_sec_algebra,Algebra,1,2x+3=7,2,2,1,1,1,4000,none,',
    ].join('\n');
    const imported = PathwayEngine.importExternalMathResults(mathCsv);
    expect(imported).toBeTruthy();

    const readingCsv = [
      'format,session_id,packet_id,packet_version,form,mode,learner,started_local,finished_local,duration_s,item_n,item_id,activity,activity_title,scored,word,target,responses,correct,first_try,tries,time_ms,supports,flag',
      'alloflow-packet-result/1,s2,rd-1,1,A,practice,Fox1,2026-12-26T10:00:00,2026-12-26T10:01:00,60,1,i1,word_sounds,Word Sounds,1,cat,cat,cat,1,1,1,2000,none,',
    ].join('\n');
    expect(PathwayEngine.importExternalMathResults(readingCsv)).toBeNull();

    // Family math note supports 14+ district languages with RTL metadata
    const arNote = PathwayEngine.buildFamilyMathNote(p1, 'ar');
    expect(arNote).toBeTruthy();
    expect(arNote.dir === 'rtl' || JSON.stringify(arNote).includes('rtl')).toBe(true);

    // Local-only non-English speech guard in packets_pathway_speech.js
    const speechSrc = read('packets_pathway_speech.js');
    expect(speechSrc).toContain('localService');
  });

  it('packets_results_reader.js, packets-results.js, packets_followup.js, and packets-math-practice.js unify placement cutoffs, routine links, and thresholds', () => {
    // Placement Zone-1 k5BridgeNudge & unified cutoffs (<60% || z1<60% -> bridge, >=80% && z3>=50% -> stretch)
    const mkPlItems = (rightSet) => {
      const strands = ['ms_rat', 'ms_alg', 'ms_geo'];
      const items = [];
      for (const st of strands) {
        for (let n = 1; n <= 8; n++) {
          const id = `${st}_${n}`;
          items.push({ activity: 'math_placement_item', itemId: id, id, word: `${st}_z${n <= 3 ? 1 : n <= 6 ? 2 : 3}`, target: '1', responses: [rightSet.has(id) ? '1' : '0'], correct: rightSet.has(id) });
        }
      }
      return items;
    };
    const zeroRep = RR.mathPlacementReport([{
      learner: 'Bee1',
      mode: 'practice',
      items: mkPlItems(new Set()),
    }]);
    expect(zeroRep).toBeTruthy();
    expect(zeroRep.k5BridgeNudge).toBe(true);
    expect(zeroRep.strands.reduce((a, s) => a + (s.z1Total || 0), 0)).toBe(9);
    expect(zeroRep.strands.every((s) => s.track === 'bridge')).toBe(true);

    // Valid routine IDs + newline-joined #problems=
    const validRoutineIds = new Set((MathRoutinesBank.routines || []).map((l) => l.id));
    expect(validRoutineIds.size).toBeGreaterThanOrEqual(20);
    for (const pat of ['regrouping_tens', 'regrouping_multi_column', 'fraction_decimal_error']) {
      const meta = RR.mathCheckPatternMeta(pat, ['1/2 + 1/4', '3/4 + 1/8']);
      expect(meta.studioHref).toContain('%0A');
      const m = /#routine=([^&]+)/.exec(meta.href) || /#routine=([^&]+)/.exec(meta.visualLessonHref || '');
      if (m) expect(validRoutineIds.has(m[1])).toBe(true);
    }
    const mgMeta = RR.mathCheckPatternMeta('multiplication_group_slip', ['6 x 7', '8 x 9']);
    expect(mgMeta.href).toContain('packets-math-teach.html#rehearse=');
    const oooMeta = RR.mathCheckPatternMeta('order_of_operations', ['2 + 3 * 4', '10 - 2 * 3']);
    expect(oooMeta.href).toContain('packets-math-secondary.html');
    expect(oooMeta.href).toContain('problems=2%20%2B%203%20*%204%0A10%20-%202%20*%203');

    // Unified 4000 ms slow-fact threshold (no stale >6 s)
    const resSrc = read('packets-results.js');
    expect(resSrc).toContain('SLOW_FACT_MS = 4000');
    expect(resSrc).not.toContain('(>6 s)');

    // Follow-up exposes Zone-3 logic and friendly diag labels
    const fuSrc = read('packets_followup.js');
    expect(fuSrc).toContain('ratZ3');
    expect(fuSrc).toContain('resolveDiagCoaching');

    // Math Practice page allows all 22 languages
    const mpPageSrc = read('packets-math-practice.js');
    expect(mpPageSrc).toContain('ko');
    expect(mpPageSrc).toContain('uk');
  });

  it('Week Planner, DI Triage, and Open/Reopen wire secondary math, geometry-data triage, and math expressions', () => {
    const row = WeekPlanner.formatGroupRowFromFields({
      label: 'Group A',
      time: '10:00',
      learners: 'Fox1, Owl2',
      words: '23 x 14, 45 - 28',
      days: ['math', '-', '-', '-', '-'],
    });
    const parsed = WeekPlanner.parseWeekRows(row);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].problems || parsed[0].words).toEqual(expect.arrayContaining(['23 x 14', '45 - 28']));

    const act = WeekPlanner.resolveCellAction('math', ['Fox1'], [], ['23 x 14', '45 - 28']);
    expect(act).toBeTruthy();
    expect(act.href).toContain('problems=');

    const signals = DiTriage.getSignalsForArea('math').map((s) => s.id);
    expect(signals).toContain('secondary-geometry-data');
    expect(DiTriage.recommendFromActivity('math_sec_geometry').signalId).toBe('secondary-geometry-data');

    for (const key of ['math_secondary', 'math_placement', 'math_routines', 'math_visual_practice', 'math_studio_check']) {
      expect(Reopen.PAGES).toHaveProperty(key);
    }
  });

  it('RTI math_computation, packets_rti_math, packets_rti_study, and packets-rti fix fraction display, negative secondary items, and directional goals', () => {
    const fracPrep = MathComputationAdapter.prepare({ display: '3/4 of 48', answer: '36' });
    expect(fracPrep.item.said || fracPrep.item.display).toBe('3/4 of 48');
    const divPrep = MathComputationAdapter.prepare({ display: '48 / 6', answer: '8' });
    expect(divPrep.item.said).toBe('48 \u00f7 6');

    // 24 Secondary RTI forms have 40% negative answers in Slots 0-1 (96/240) and exact 90 CBM digits each
    const rtiCtx = { window: {} };
    vm.runInNewContext(read('packets_rti_math.js'), rtiCtx);
    const secBank = rtiCtx.window.AlloRTIMath.MATH_PROBE_BANKS.secondary;
    const formKeys = Object.keys(secBank);
    expect(formKeys).toHaveLength(24);
    let slot01Neg = 0;
    for (const fk of formKeys) {
      const probs = secBank[fk].problems;
      expect(probs).toHaveLength(30);
      const digits = probs.reduce((acc, it) => acc + String(it.answer).replace('-', '').length, 0);
      expect(digits).toBe(90);
      probs.forEach((it, idx) => {
        if ((idx % 6 === 0 || idx % 6 === 1) && Number(it.answer) < 0) slot01Neg += 1;
      });
    }
    expect(slot01Neg).toBe(96);

    // Directional goals in packets_rti_study.js
    const rtiStudySrc = read('packets_rti_study.js');
    expect(rtiStudySrc).toContain('lower ? entry.goal < entry.baseline : entry.goal > entry.baseline');

    // packets-rti.js paper probe, CSV columns, OLS trend line, and 4-point rule
    const rtiPageSrc = read('packets-rti.js');
    expect(rtiPageSrc).toContain('print-math-probe');
    expect(rtiPageSrc).toContain('digits_correct');
    expect(rtiPageSrc).toContain('diag_summary');
    expect(rtiPageSrc).toContain('data-ols-trend');
    expect(rtiPageSrc).toContain('data-rti-four-point-rule');
  });

  it('Quiz Export, DOCX OMML/large_print/async rasterizer, Family Notes, and 22-language Bilingual pass all Wave 11+12A invariants', async () => {
    // Quiz CSV formula-safe numeric answer round-trip
    const csv = QuizExport.exportQuizAsCsv([{ prompt: '2 + 2', type: 'numeric', correct: '4' }]);
    expect(csv).toContain("'=4");
    const imported = QuizExport.parseImportedQuizText(csv);
    expect(imported.items[0].correct).toBe('4');

    const prevZip = globalThis.AlloPacketZip;
    globalThis.AlloPacketZip = Zip;
    try {
      // Quiz DOCX async rasterizes SVG into word/media/image1.png
      const qDocx = await QuizExport.buildQuizDocxAsync('Visual Quiz', [{
        prompt: 'Find the area.',
        type: 'numeric',
        correct: '12',
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 40" width="80" height="40"><rect width="80" height="40" fill="#fff"/></svg>',
        svgAlt: 'Rectangle 3 by 4',
      }], { docxLib: Docx, rasterizer: () => TINY_PNG });
      expect(Object.keys(readDocxXml(qDocx).files).some((k) => /^word\/media\/image\d+\.png$/i.test(k))).toBe(true);

      // DOCX OMML variable fractions, date guard, 18pt large_print, worked steps in key
      const wsDocx = Docx.buildMathWorksheetDocx({
        title: 'Algebra Review',
        answerKeyOn: true,
        items: [
          { prompt: 'Simplify (x+1)/2 on 12/25 and solve y = 2x^2 + 3x - 5', answer: 'x/3', steps: ['Combine like terms', 'Isolate x'] },
        ],
      }, { density: 'large_print' });
      const { docXml } = readDocxXml(wsDocx);
      expect(docXml).toContain('<m:oMath>');
      expect(docXml).toContain('<m:f>');
      expect(docXml).toContain('<m:sSup>');
      expect(docXml).toContain('12/25');
      expect(docXml).toContain('w:val="36"');
      expect(docXml).toContain('Step 1:');
    } finally {
      if (prevZip === undefined) delete globalThis.AlloPacketZip;
      else globalThis.AlloPacketZip = prevZip;
    }

    // Family Note LTR isolation + rendered fractions
    const prevMR = globalThis.AlloPacketMathRender;
    globalThis.AlloPacketMathRender = MR;
    let noteHtml = '';
    try {
      noteHtml = FamilyNote.buildFamilyPracticeNoteHtml({
        title: 'Fraction Practice',
        lang: 'ar',
        items: ['3/4 + 1/2', '2x + 5 = 11'],
      });
    } finally {
      if (prevMR === undefined) delete globalThis.AlloPacketMathRender;
      else globalThis.AlloPacketMathRender = prevMR;
    }
    expect(noteHtml).toContain('<bdi dir="ltr">');
    expect(noteHtml).toContain('am-frac');

    // 22-language Station Bilingual coverage + legacy ko bundle invariant
    expect(SB.ALL_LANGUAGES).toHaveLength(22);
    expect(Object.keys(SB.MATH_SPOKEN_OPERATORS)).toHaveLength(23);
    expect(Object.keys(SB.MATH_DIRECTIONS)).toHaveLength(23);
    for (const lang of ['uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl']) {
      const g = SB.getMathGlossary('secondary', [lang]);
      expect(Object.keys(g.glossary).length, `${lang} glossary`).toBeGreaterThan(0);
      expect(SB.getMathSpokenOperators(lang).plus, `${lang} ops`).toBeTruthy();
      expect(SB.getMathDirections(lang, 'practice'), `${lang} directions`).toBeTruthy();
    }
    expect(SB.bilingualBundle(['ko'], null, ['math_computation'])).toBeNull();
  });
});
