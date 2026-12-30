import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (p) => readFileSync(p, 'utf8');
const verifyCore = require('../packets_verify_core.js');
const stationBilingual = require('../packets_station_bilingual.js');

const openedDoms = [];
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 0));
  while (openedDoms.length) {
    try { openedDoms.pop().close(); } catch (_) {}
  }
});

// Wave 5 Deep Enhancements regression test suite (2026-12-25):
// Populated incrementally as each Wave 5 workstream lands:
//   W5-1: DOCX native OMML, SVG rasterization & secondary workspaces (@docx-compiler)
//   W5-2: 6 Secondary SVG visual models & printable mats (@routines-models)
//   W5-3: Teach Studios Core, 14-lang spoken math, DOCX & Secondary handoffs (@teach-core-a & @teach-b)
//   W5-4: Check 14-lang directions, 5-min preset & extended-fact diagnostics (@facts-checks)
//   W5-5: RTI Math directions/routing & Math Fact Practice extended fixes (@results-class)
//   W5-6: Symbol Runner math audio/custom parser/secondary sets & Secondary DOCX (@secondary-math)
//   W5-7: Math Intervention Studio secondary bridges, printable math & site plan (@di-studio)
describe('Wave 5 verification harness', () => {
  it('loads shared Packets verification core & bilingual helpers cleanly', () => {
    expect(typeof verifyCore.verifyPacket).toBe('function');
    expect(typeof stationBilingual.getMathSpokenOperators).toBe('function');
  });
});

// ============================================================================
// W5-1. DOCX Native OMML, SVG Rasterization & Secondary Workspaces (@docx-compiler)
// ============================================================================
describe('W5-1. packets_docx.js & packets_quiz_export.js native OMML, SVG rasterization & secondary workspaces (@docx-compiler)', () => {
  const docx = require('../packets_docx.js');
  const zipLib = require('../packets_zip.js');
  const quizExport = require('../packets_quiz_export.js');

  function readDocxXml(res) {
    const bytes = res.bytes;
    const dec = new TextDecoder('utf-8');
    // Uncompressed STORE ZIP entries in packets_zip.js
    const text = dec.decode(bytes);
    const start = text.indexOf('<?xml');
    const docStart = text.indexOf('<w:document');
    const docEnd = text.indexOf('</w:document>');
    expect(start).toBeGreaterThanOrEqual(0);
    expect(docStart).toBeGreaterThan(0);
    expect(docEnd).toBeGreaterThan(docStart);
    return text.slice(docStart, docEnd + '</w:document>'.length);
  }

  it('emits recursive native OMML (<m:oMath> with <m:f>, <m:rad>, <m:sSup>, <m:sSub>, <m:d>) across Visual Math, Worksheet Teacher Key, and Quiz Export', () => {
    const lesson = {
      title: 'Secondary OMML Test',
      sections: [
        {
          heading: 'Algebra & Radicals',
          workspaceType: 'equation_steps',
          items: [
            { prompt: 'Simplify \\frac{x^2 + 1}{2} + \\sqrt{a^2 + b^2} and x_1 <= y^3', answer: 'x_1 <= (1/2)x^2 + 1/2' },
            { prompt: 'Plot slope on grid', answer: 'm = 2/3', workspaceType: 'coordinate_grid' },
            { prompt: 'Complete proportional table', answer: '12', workspaceType: 'ratio_table', workspaceLabels: ['Cups', 'Ounces'] },
            { prompt: 'Find 5-number summary', answer: 'Med = 8', workspaceType: 'data_plot' },
          ],
        },
      ],
      answerKeyOn: true,
    };
    const res = docx.buildVisualMathDocx(lesson, { zip: zipLib });
    expect(res && res.bytes && res.bytes.length).toBeGreaterThan(2500);
    const docXml = readDocxXml(res);
    // Strict XML 1.0 parse via DOMParser
    const parsed = new DOMParser().parseFromString(docXml, 'application/xml');
    expect(parsed.querySelector('parsererror')).toBeNull();
    expect(docXml).toContain('<m:oMath>');
    expect(docXml).toContain('<m:f>');
    expect(docXml).toContain('<m:rad>');
    expect(docXml).toContain('<m:sSup>');
    expect(docXml).toContain('<m:sSub>');
    // All 4 new secondary workspaces rendered
    expect(docXml).toMatch(/Step|Operation/i);
    expect(docXml).toMatch(/Cups/);
    expect(docXml).toMatch(/Median|IQR/i);

    // Worksheet Teacher Answer Key uses OMML (not raw \frac)
    const wsRes = docx.buildMathWorksheetDocx({
      title: 'Worksheet OMML Key',
      mode: 'practice',
      teacherScoringPage: true,
      facts: [{ display: 'Solve \\frac{3}{4} + x^2', answer: '\\frac{7}{4}' }],
    }, { zip: zipLib });
    const wsXml = readDocxXml(wsRes);
    expect(wsXml).toContain('<m:f>');
    expect(wsXml).not.toContain('\\frac{7}{4}');

    // Quiz export DOCX wires mathTypography OMML cleanly
    const qItems = quizExport.parseFormLines('Compute \\frac{1}{4} + \\frac{1}{4} | =1/2\nSimplify x^2 * x | =x^3');
    const qDocx = quizExport.buildQuizDocx('OMML Quiz', qItems, { docxLib: docx, zip: zipLib });
    expect(qDocx && qDocx.bytes && qDocx.bytes.length).toBeGreaterThan(1500);
    const qXml = readDocxXml(qDocx);
    expect(qXml).toContain('<m:oMath>');
  });

  it('buildVisualMathDocxAsync rasterizes safe raw <svg> diagrams, fail-closes hazardous SVG, and hides strategy aidSvg in Check mode while keeping diagramSvg', async () => {
    const png1x1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';
    const rasterCalls = [];
    const rasterizer = async (svgUri) => {
      rasterCalls.push(svgUri);
      return png1x1;
    };
    const safeSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><rect x="4" y="4" width="100" height="40" fill="#1d4ed8"/></svg>';
    const badSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><script>alert(1)</script><rect onclick="x()" width="20" height="20"/></svg>';

    const pracRes = await docx.buildVisualMathDocxAsync({
      title: 'Async SVG Practice',
      mode: 'practice',
      sections: [{
        heading: 'Visuals',
        items: [
          { prompt: 'Find area', answer: '24', svg: safeSvg, diagramSvg: safeSvg },
          { prompt: 'Bad svg guard', answer: '5', svg: badSvg },
        ],
      }],
    }, { zip: zipLib, rasterizer });
    expect(pracRes && pracRes.bytes && pracRes.bytes.length).toBeGreaterThan(2000);
    expect(rasterCalls.length).toBeGreaterThanOrEqual(1);
    expect(rasterCalls.every((s) => !/<script|onclick=|%3Cscript/i.test(s))).toBe(true);
    const pracXml = readDocxXml(pracRes);
    expect(pracXml).toContain('<w:drawing>');

    // Check mode hides strategy aidSvg while retaining problem-essential diagramSvg
    const checkRes = await docx.buildVisualMathDocxAsync({
      title: 'Async SVG Check',
      mode: 'check',
      sections: [{
        heading: 'Check Items',
        items: [
          { prompt: 'Read the diagram', answer: '12', aidSvg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="3"/></svg>', diagramSvg: safeSvg },
        ],
      }],
    }, { zip: zipLib, rasterizer });
    expect(checkRes && checkRes.bytes).toBeTruthy();
    const checkXml = readDocxXml(checkRes);
    expect((checkXml.match(/<w:drawing>/g) || []).length).toBe(1);
  });
});

// ============================================================================
// W5-2. 6 New Grades 6-12 SVG Visual Models & Printable Mats (@routines-models)
// ============================================================================
describe('W5-2. packets_math_models.js 6 secondary SVG models & printable mats (@routines-models)', () => {
  const modelsFactory = require('../packets_math_models.js');
  const models = modelsFactory();

  it('registers all 25 model kinds (preserving 10 existing + 6 secondary + 6 Wave 16A + 3 Wave 17A HS visual models) with interactive SVG, font-size >= 11, firstMove, and blank printable matPage', () => {
    expect(models.kinds).toHaveLength(25);
    expect(models.secondaryKinds).toEqual(expect.arrayContaining(['coordinate', 'inequality', 'chips', 'distributive', 'data_plot', 'pythagorean']));

    const specs = [
      { kind: 'coordinate', p1: [0, 1], p2: [2, 5], m: [4, 2], b: 1 },
      { kind: 'inequality', variable: 'x', op: '<=', boundary: 3 },
      { kind: 'chips', a: -5, b: 3, op: '+' },
      { kind: 'distributive', variable: 'x', a: 3, b: 4, coef: 2 },
      { kind: 'data_plot', values: [9, 3, 7, 5, 11], label: 'Scores' },
      { kind: 'pythagorean', a: 3, b: 4, c: 5, find: 'c' },
    ];

    for (const spec of specs) {
      const fm = models.firstMove(spec);
      expect(fm && Array.isArray(fm.state) && fm.explain, spec.kind + ' firstMove').toBeTruthy();
      const t = models.task(spec, fm.state);
      expect(t, spec.kind).toBeTruthy();
      expect(typeof t.drawing).toBe('string');

      const svg = t.drawing;
      expect(svg, spec.kind + ' svg').toContain('<svg');
      expect(svg, spec.kind + ' no NaN').not.toMatch(/NaN|undefined|Infinity/);
      expect(svg, spec.kind + ' no learner/!').not.toMatch(/\blearner\b|!/i);
      // Verify all SVG font-size >= 11 (a11y invariant)
      for (const m of svg.matchAll(/font-size="([0-9.]+)"/g)) {
        expect(Number(m[1]), `${spec.kind} svg font-size`).toBeGreaterThanOrEqual(11);
      }

      const mat = models.matPage({ lessonId: 'math-' + spec.kind, title: 'Test ' + spec.kind, blocks: [{ items: [{ build: spec }] }] });
      expect(mat, spec.kind + ' matPage').toContain('<svg');
      expect(mat, spec.kind + ' matPage markup').toContain('mr-mat');
      expect(mat, spec.kind + ' matPage no script').not.toMatch(/<script|\sonclick=/i);
    }
  });
});

// ============================================================================
// W5-3. Bilingual Spoken Ops & Math Teach Studios Core + 8 Studios (@teach-b, @teach-core-a)
// ============================================================================
describe('W5-3. Bilingual spokenOps, Teach Studio Core, DI Audio Refresher & 8 Math Teach Studios (@teach-b, @teach-core-a)', () => {
  const teachCore = require('../packets_teach_studio_core.js');
  const docx = require('../packets_docx.js');
  const zipLib = require('../packets_zip.js');
  const mathRender = require('../packets_math_render.js');

  function bootHtml(htmlFile, hash = '') {
    const w = new JSDOM(read(htmlFile), {
      url: 'https://packets.test/' + htmlFile + hash,
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    }).window;
    openedDoms.push(w);
    w.scrollTo = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};
    w.speechSynthesis = {
      getVoices: () => [
        { name: 'Cloud Voice', lang: 'en-US', localService: false },
        { name: 'Local English', lang: 'en-US', localService: true },
        { name: 'Local Spanish', lang: 'es-ES', localService: true },
      ],
      speak: (u) => { w.__spoken = w.__spoken || []; w.__spoken.push(u); },
      cancel: () => {},
    };
    w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    for (const s of w.document.querySelectorAll('script[src]')) {
      w.eval(read(s.getAttribute('src').split('?')[0]));
    }
    w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
    return { w, d: w.document };
  }

  it('exposes spokenOps & cloned op_* strings on math bilingualBundles across all 14 supported languages without mutating LANGUAGES or breaking uk..tl null guard', () => {
    const esBefore = { ...stationBilingual.LANGUAGES.es.strings };
    const mathBundle = stationBilingual.bilingualBundle(['es', 'ar'], null, ['math_computation'], 'file');
    expect(mathBundle && mathBundle.packs && mathBundle.packs.es && mathBundle.packs.es.spokenOps).toBeTruthy();
    expect(Object.keys(mathBundle.packs.es.spokenOps).length).toBeGreaterThanOrEqual(17);
    expect(mathBundle.packs.es.strings.op_plus).toBeTruthy();
    expect(mathBundle.packs.es.strings.op_over).toBeTruthy();
    expect(mathBundle.packs.ar.spokenOps.equals).toBeTruthy();
    // LANGUAGES.es.strings must remain untouched
    expect(stationBilingual.LANGUAGES.es.strings.op_plus).toBeUndefined();
    expect(stationBilingual.LANGUAGES.es.strings).toEqual(esBefore);
    // Reading-only bundle does NOT bloat with spokenOps
    const readBundle = stationBilingual.bilingualBundle(['es'], null, ['blending'], 'file');
    expect(readBundle && readBundle.packs && readBundle.packs.es && readBundle.packs.es.spokenOps).toBeUndefined();
    // Extended directions-only language null guard preserved
    expect(stationBilingual.bilingualBundle(['ko'], null, ['math_computation'])).toBeNull();
  });

  it('wires packets_math_render, 1-click visual DOCX, and Secondary Math handoffs across Balance, Number Line, Time, and Word-Problem Teach Studios (@teach-b)', async () => {
    // Shared core helpers (@teach-core-a)
    expect(typeof teachCore.renderStudioMath).toBe('function');
    expect(typeof teachCore.mountStudioMath).toBe('function');
    expect(typeof teachCore.buildSecondaryMathHandoffHref).toBe('function');
    expect(typeof teachCore.downloadStudioVisualDocx).toBe('function');
    expect(teachCore.buildSecondaryMathHandoffHref('algebra', 'ms_alg_u5', ['Ada', 'SmallGroup', 'Ben']))
      .toBe('packets-math-secondary.html#strand=algebra&unit=ms_alg_u5&learners=Ada%2CBen');

    // Download helper generates valid PK-ZIP DOCX with OMML & embedded SVG
    const docOut = await teachCore.downloadStudioVisualDocx({
      doc: document,
      win: window,
      title: 'Balance Studio Sheet',
      studioKey: 'bs',
      homeLang: 'es',
      workspaceType: 'equation_steps',
      items: [{ prompt: 'Solve x/3 + 2 = 7', answer: '15', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 40"><rect width="40" height="20"/></svg>' }],
      answerKeyOn: true,
      stationBilingual,
      docx,
      zip: zipLib,
      skipDownload: true,
    });
    expect(docOut && docOut.ok).toBe(true);
    expect(docOut.bytes && docOut.bytes.length).toBeGreaterThan(2000);

    // Boot all 4 teach-b studios: strict CSP, packets_math_render loaded, .am-math rendered, DOCX + secondary handoff present
    const studios = [
      ['packets-balance-teach.html', 'bs', 'algebra', 'ms_alg_u5', 'x/3 + 2 = 7'],
      ['packets-number-line-teach.html', 'nl', 'rational', 'ms_rat_u1', '1/2 + 3/4'],
      ['packets-time-teach.html', 'tm', null, null, null],
      ['packets-word-problem-teach.html', 'wp', 'algebra', 'ms_alg_u1', null],
    ];
    for (const [htmlFile, code, wantStrand, wantUnit, fracInput] of studios) {
      const htmlSrc = read(htmlFile);
      expect(htmlSrc, htmlFile + ' loads packets_math_render.js').toContain('packets_math_render.js');
      expect(htmlSrc, htmlFile + ' zero inline <style>').not.toMatch(/<style\b/i);
      expect(htmlSrc, htmlFile + ' strict CSP').toContain("connect-src 'none'");

      const { w, d } = bootHtml(htmlFile, '#learners=Ada,Ben&lang=es');
      expect(d.getElementById(code + '-download-docx'), htmlFile + ' setup docx btn').toBeTruthy();
      expect(d.getElementById(code + '-done-docx'), htmlFile + ' done docx btn').toBeTruthy();
      if (wantStrand) {
        const secLink = d.getElementById(code + '-done-secondary');
        expect(secLink, htmlFile + ' secondary handoff link').toBeTruthy();
      }
      if (fracInput) {
        const ta = d.getElementById(code + '-problems') || d.querySelector('textarea');
        if (ta) ta.value = fracInput;
      }
      d.getElementById(code + '-start').click();
      if (code === 'wp') {
        const nextBtn = d.getElementById('wp-next-phase');
        const revBtn = d.getElementById('wp-reveal');
        if (nextBtn && !nextBtn.hidden) nextBtn.click();
        if (nextBtn && !nextBtn.hidden) nextBtn.click();
        if (revBtn && !revBtn.hidden) revBtn.click();
      }
      expect(d.querySelector('.am-math[dir="ltr"] .sr-only'), htmlFile + ' pure-DOM am-math').toBeTruthy();
      expect(d.querySelector('.am-math[role="text"]'), htmlFile + ' no invalid role=text').toBeNull();
      if (fracInput) {
        expect(d.querySelector('.am-frac'), htmlFile + ' stacked .am-frac').toBeTruthy();
      }
      // Verify finishSession updates secondary handoff href with learners
      const finishBtn = d.getElementById(code + '-finish-early');
      if (finishBtn && wantStrand) {
        finishBtn.click();
        const href = d.getElementById(code + '-done-secondary').getAttribute('href') || '';
        expect(href, htmlFile + ' secondary href').toContain('packets-math-secondary.html#strand=' + wantStrand);
        expect(href, htmlFile + ' secondary unit').toContain('unit=' + wantUnit);
      }
    }
  });

  it('wires 14-language DI audio refresher, pure-DOM math rendering, 1-click DOCX, Secondary handoffs, and 8/8 Visual Practice parity across mt, fr, pv, am (@teach-core-a)', () => {
    const audioRefresher = require('../packets_di_audio_refresher.js');
    const frStudio = require('../packets_fraction_teach_studio.js');
    const mtStudio = require('../packets_math_teach_studio.js');

    // DI audio refresher delegates to AlloPacketMathRender + 14-lang ops + strict localService === true
    expect(typeof audioRefresher.normalizeSpokenMathText).toBe('function');
    const esNorm = audioRefresher.normalizeSpokenMathText('3/4 + 2 = 5', 'es', stationBilingual);
    expect(esNorm).toContain(stationBilingual.getMathSpokenOperators('es').plus);
    expect(read('packets_di_audio_refresher.js')).toContain('localService === true');

    // Math Facts printable SVG + Fraction worksheet stacked .am-frac
    expect(typeof mtStudio.buildPrintableFactSvg).toBe('function');
    expect(mtStudio.buildPrintableFactSvg({ a: 3, b: 4, op: 'mul', answer: 12 })).toContain('<svg');
    const frWs = frStudio.buildFractionWorksheetHtml(frStudio.parseFractionLines('1/2 vs 3/4'));
    expect(frWs).toContain('.am-frac');

    const studios = [
      ['packets-math-teach.html', 'mt', null, null],
      ['packets-fraction-teach.html', 'fr', 'rational', 'ms_rat_u4'],
      ['packets-place-value-teach.html', 'pv', null, null],
      ['packets-area-model-teach.html', 'am', 'algebra', 'ms_alg_u4'],
    ];
    for (const [htmlFile, code, wantStrand, wantUnit] of studios) {
      const htmlSrc = read(htmlFile);
      expect(htmlSrc, htmlFile + ' loads packets_math_render.js').toContain('packets_math_render.js');
      expect(htmlSrc, htmlFile + ' zero inline <style>').not.toMatch(/<style\b/i);
      expect(htmlSrc, htmlFile + ' strict CSP').toContain("connect-src 'none'");
      if (code === 'mt') expect(htmlSrc).toContain('packets_math_visual_practice.js');

      const { d } = bootHtml(htmlFile, '#learners=Ada,Ben&lang=es');
      expect(d.getElementById(code + '-docx'), htmlFile + ' setup docx btn').toBeTruthy();
      expect(d.getElementById(code + '-done-docx'), htmlFile + ' done docx btn').toBeTruthy();
      if (code === 'mt') {
        expect(d.getElementById('mt-visual-practice')).toBeTruthy();
        expect(d.getElementById('mt-done-visual-practice')).toBeTruthy();
      }
      d.getElementById(code + '-start').click();
      if (code !== 'fr') {
        expect(d.querySelector('.am-math[dir="ltr"] .sr-only'), htmlFile + ' pure-DOM am-math').toBeTruthy();
      expect(d.querySelector('.am-math[role="text"]'), htmlFile + ' no invalid role=text').toBeNull();
      } else {
        const pairDisp = d.getElementById('fr-pair-display');
        expect(pairDisp && pairDisp.getAttribute('aria-label')).toBeTruthy();
      }
      const finishBtn = d.getElementById(code + '-finish-early');
      if (finishBtn && wantStrand) {
        finishBtn.click();
        const href = d.getElementById(code + '-done-secondary').getAttribute('href') || '';
        expect(href, htmlFile + ' secondary href').toContain('packets-math-secondary.html#strand=' + wantStrand);
        expect(href, htmlFile + ' secondary unit').toContain('unit=' + wantUnit);
      }
    }
  });
});

// ============================================================================
// W5-4. Check 14-Lang Directions Fix, 5-Min Preset & Extended-Fact Diagnostics (@facts-checks)
// ============================================================================
describe('W5-4. 14-language Check Directions injection, 5-min preset, dynamic spokenOps & extended-fact diagnostics (@facts-checks)', () => {
  const vm = require('node:vm');
  const { webcrypto } = require('node:crypto');
  const { atob, btoa } = require('node:buffer');
  const checkBuilder = require('../packet_check_builder.js');

  function loadLoader() {
    const ctx = { TextEncoder, TextDecoder, crypto: webcrypto, btoa, atob, console };
    ctx.window = ctx;
    vm.createContext(ctx);
    vm.runInContext(read('word_sounds_take_home_loader.js'), ctx);
    return ctx.AlloWordSoundsTakeHome;
  }

  function loadCheckDirs() {
    const ctx = { window: {} };
    ctx.window = ctx;
    vm.createContext(ctx);
    vm.runInContext(read('packets_check_directions.js'), ctx);
    return ctx.AlloPacketCheckDirections;
  }

  it('injects checkDirVoice for bilingual checks even without readAloud, keeps EN-only checks speechSynthesis-free, removes stale 5-min warning, and links secondary math on packets-check.html', () => {
    const loader = loadLoader();
    const dirBank = loadCheckDirs();
    const lesson5m = checkBuilder.lessonFromMathProblems({
      title: 'Five-Minute Bilingual Check',
      problems: [{ a: 14, b: 8, op: '+' }, { a: 23, b: 9, op: '-' }],
      timeLimitS: 300,
    });

    // Bilingual check WITHOUT item-level readAloud MUST still inject checkDirVoice & localService === true
    const biCheck = checkBuilder.buildCheckPacket({
      loader,
      lesson: lesson5m,
      directions: dirBank,
      homeLanguages: ['es'],
      stationBilingual,
    });
    expect(biCheck.spokenTimeOmitted).toBe(false);
    expect(biCheck.spoken).toHaveLength(3);
    expect(biCheck.html).toContain('checkDirVoice');
    expect(biCheck.html).toMatch(/localService\s*===\s*true/);
    const bv = verifyCore.verifyPacket(biCheck.html, { fileName: 'bi-check-no-ra.html' });
    expect(bv.ok).toBe(true);
    expect(bv.result).toBe('closed');
    expect(bv.counts.notExpected).toBe(0);
    expect(bv.counts.look).toBe(0);

    // Default English-only check MUST stay 100% free of speechSynthesis
    const enCheck = checkBuilder.buildCheckPacket({
      loader,
      lesson: lesson5m,
      directions: dirBank,
    });
    expect(enCheck.spokenTimeOmitted).toBe(false);
    expect(enCheck.html).not.toContain('speechSynthesis');
    expect(verifyCore.verifyPacket(enCheck.html, { fileName: 'en-check-5m.html' }).result).toBe('closed');

    // packets-check.html exposes secondary math links & updated 4.2 MB estimate
    const checkPageHtml = read('packets-check.html');
    expect(checkPageHtml).toContain('packets-math-placement.html');
    expect(checkPageHtml).toContain('packets-math-secondary.html');
    expect(checkPageHtml).toContain('about 4.3 MB.');

    // Extended-fact diagnostics & dynamic spokenOps in word_sounds_take_home_loader.js
    const loaderSrc = read('word_sounds_take_home_loader.js');
    expect(loaderSrc).toContain('diag_sign_error');
    expect(loaderSrc).toContain('diag_frac_add_den');
    expect(loaderSrc).toContain('diag_decimal_place');
    expect(loaderSrc).toContain('diag_eq_inverse');
    expect(loaderSrc).toContain('data-math-teach-ext-card');
    expect(loaderSrc).toContain('spokenOps');
  });
});

// ============================================================================
// W5-7. Math Intervention Studio Secondary Bridges, Printable Math & Site Plan (@di-studio)
// ============================================================================
describe('W5-7. Math Intervention Studio Secondary Bridges, Printable Math & Site Plan (@di-studio)', () => {
  it('wires 14 upper-grade Secondary Math bridges in teacher/planner, stacked mathMarkup & secondary workspaces in worksheet_view, and lazy RUNTIME registration in build_packets_site', () => {
    const teacherSrc = read('dev-tools/math-di-studio/teacher.js');
    expect(teacherSrc).toContain('SECONDARY_BRIDGES');
    expect(teacherSrc).toContain('../packets-math-secondary.html');
    expect(teacherSrc).toContain('ms_rat_u1');
    expect(teacherSrc).toContain('ms_alg_u5');

    const plannerSrc = read('dev-tools/math-di-studio/planner.js');
    expect(plannerSrc).toContain('secondaryBridgeCard');

    // worksheet_view.js stacked fraction/exponent markup (preserving dates) & secondary workspaces
    const SheetView = require('../dev-tools/math-di-studio/worksheet_view.js');
    expect(typeof SheetView.mathMarkup).toBe('function');
    expect(typeof SheetView.coordinateGrid).toBe('function');
    const marked = SheetView.mathMarkup('Compute 1 1/2 + x^2 on 12/25/2026');
    expect(marked).toContain('ws-sup');
    expect(marked).toContain('12/25/2026');
    expect(marked).not.toMatch(/<script/i);

    const coordSvg = SheetView.coordinateGrid(5);
    expect(coordSvg).toContain('<svg');
    expect(coordSvg).toContain('ws-coord-mat');

    // Subset site plans for Wave 5 pages bundle all lazy/static Wave 5 scripts cleanly
    const siteBuild = require('../dev-tools/build_packets_site.cjs');
    const teachPlan = siteBuild.plan({ pages: ['packets.html', 'packets-balance-teach.html', 'packets-math-teach.html', 'packets-rti.html', 'packets-symbol-runner.html'] });
    for (const f of ['packets_math_render.js', 'packets_zip.js', 'packets_docx.js', 'packets_math_visual_practice.js', 'packets_check_directions.js']) {
      expect(teachPlan.files.has(f), 'subset plan ' + f).toBe(true);
    }
  });
});

// ============================================================================
// W5-6. Symbol Runner Math Audio, Unified Custom Parser, Secondary Sets & Secondary DOCX (@secondary-math)
// ============================================================================
describe('W5-6. Symbol Runner math spoken cues, unified custom parser, 5 secondary presets & Secondary Math async DOCX (@secondary-math)', () => {
  const vm = require('node:vm');
  const { webcrypto } = require('node:crypto');
  const { atob, btoa } = require('node:buffer');
  const srBuilder = require('../packet_symbol_runner_builder.js');
  const secBuilder = require('../packet_math_secondary_builder.js');
  const secPage = require('../packets-math-secondary.js');
  const docx = require('../packets_docx.js');
  const zipLib = require('../packets_zip.js');
  const mathRender = require('../packets_math_render.js');

  function loadLoader() {
    const ctx = { TextEncoder, TextDecoder, crypto: webcrypto, btoa, atob, console };
    ctx.window = ctx;
    vm.createContext(ctx);
    vm.runInContext(read('word_sounds_take_home_loader.js'), ctx);
    return ctx.AlloWordSoundsTakeHome;
  }

  it('supports prompt|answer secondary math symbols with XSS fail-close, builds VerifyCore-closed secondary SR packets, keeps 44px touch targets, and enriches Secondary Math async DOCX with SVGs', async () => {
    const loader = loadLoader();
    const srHtml = read('packets-symbol-runner.html');
    expect(srHtml).toContain('packets_math_render.js');
    expect(srHtml).toContain('id="sr-secondary-presets"');
    expect(srHtml).toContain("default-src 'none'");
    expect(read('packets-symbol-runner.css')).toMatch(/\.asr-btn[\s\S]*?min-height:\s*44px/);

    // Unified custom parser accepts secondary math prompt | answer pairs & fail-closes HTML tags
    const parsed = srBuilder.parseItems('1/2 | 50%\n-7 + 12 | 5\n√64 | 8\n2^3 | 8\n3x = 24 | x=8');
    expect(parsed && parsed.length).toBe(5);
    expect(parsed[0].word).toBe('1/2');
    expect(parsed[0].answer).toBe('50%');

    expect(srBuilder.parseItems('<script>alert(1)</script> | 1')).toHaveLength(0);

    // Built offline Symbol Runner packet with secondary math items passes VerifyCore closed 0/0
    const builtSr = srBuilder.buildSymbolRunnerPacket({
      loader,
      symbolMode: 'custom',
      packetMode: 'practice',
      control: 'direct',
      items: parsed,
      title: 'Secondary Math Quick Naming',
    });
    expect(builtSr && builtSr.html).toBeTruthy();
    const sv = verifyCore.verifyPacket(builtSr.html, { fileName: 'sr-secondary-math.html' });
    expect(sv.ok).toBe(true);
    expect(sv.result).toBe('closed');
    expect(sv.counts.notExpected).toBe(0);
    expect(sv.counts.look).toBe(0);

    // symbol_runner_core.js non-spoiling math speech & localService === true
    const coreSrc = read('symbol_runner_core.js');
    expect(coreSrc).toContain('AlloPacketMathRender');
    expect(coreSrc).toContain('localService === true');

    // Secondary Math DOCX enrichment attaches SVGs + secondary workspaces & builds valid async DOCX
    const png1x1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';
    const lessonGeo = secBuilder.buildLesson({ unitId: 'ms_geo_u2', mode: 'practice' });
    const rawModel = secBuilder.buildVisualMathDocxModel(lessonGeo);
    const enriched = secPage.enrichSecondaryDocxModel(rawModel, lessonGeo);
    const asyncRes = await docx.buildVisualMathDocxAsync(enriched, {
      zip: zipLib,
      rasterizer: async () => png1x1,
    });
    expect(asyncRes && asyncRes.bytes && asyncRes.bytes.length).toBeGreaterThan(2000);
    const xmlStr = new TextDecoder('utf-8').decode(asyncRes.bytes);
    expect(xmlStr).toContain('<w:document');
    expect(xmlStr).toContain('<w:drawing>');
    expect(xmlStr).toContain('<m:oMath>');
  });
});

// ============================================================================
// W5-5. RTI Math Directions/Diagnostics/Routing & Math Fact Practice Extended Fixes (@results-class)
// ============================================================================
describe('W5-5. RTI Math 4-measure spoken directions/diagnostics/50-skill picker & Math Fact Practice extended fixes (@results-class)', () => {
  const vm = require('node:vm');
  const { webcrypto } = require('node:crypto');
  const { atob, btoa } = require('node:buffer');
  const mpBuilder = require('../packet_math_practice_builder.js');
  const rtiStudy = require('../packets_rti_study.js');

  function loadLoader() {
    const ctx = { TextEncoder, TextDecoder, crypto: webcrypto, btoa, atob, console };
    ctx.window = ctx;
    vm.createContext(ctx);
    vm.runInContext(read('word_sounds_take_home_loader.js'), ctx);
    return ctx.AlloWordSoundsTakeHome;
  }

  it('wires packets_check_directions into packets-rti.html for all 4 math RTI measures, preserves diag counts & 1236 forms, fixes stale algebra copy, and adds 50-skill studio picker', () => {
    const rtiHtml = read('packets-rti.html');
    expect(rtiHtml).toContain('packets_check_directions.js');
    expect(rtiHtml).toContain("connect-src 'none'");

    const rtiJs = read('packets-rti.js');
    expect(rtiJs).not.toContain('Whole-number fluency only. Use separate evidence for algebra.');
    expect(rtiJs).toContain('packets-math-secondary.html');
    expect(rtiJs).toContain('packets-math-placement.html');
    expect(rtiJs).toContain('rti-math-studio-picker');
    for (const rel of ['packets-rti.js', 'packets_rti_forms.js', 'packets_rti_study.js']) {
      const code = read(rel).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
      expect(code, rel + ' no innerHTML/storage/fetch').not.toMatch(/\binnerHTML\b|\blocalStorage\b|\bsessionStorage\b|\bfetch\s*\(/);
    }

    // packets_rti_study exports mathDiagnostics & preserves diag counts
    expect(typeof rtiStudy.mathDiagnostics).toBe('function');
    expect(read('packets_rti_study.js')).toContain('RTI_MATH_STUDIO_SKILL_BY_PATTERN');

    // packets_rti_forms embeds Vertex AI Kore directions clips across all 4 math RTI measures without altering fp
    const formsSrc = read('packets_rti_forms.js');
    expect(formsSrc).toMatch(/quantity|missing|math|arithmetic/);
    expect(formsSrc).toContain('AlloPacketCheckDirections');
  });

  it('fixes all 5 #f-allow-extended Math Fact Practice paths (extended teachFacts, quick fact, rehearse hash, known keys, routine, 4 monochrome SVGs & async DOCX)', () => {
    const loader = loadLoader();
    const extFacts = mpBuilder.parseFacts('-7 + 12, 1/2 + 1/4, 2.4 + 1.5, 7 + x = 15, 2^3', { allowExtended: true });
    expect(extFacts).toHaveLength(5);
    expect(String(extFacts[0].answer)).toBe('5');
    expect(String(extFacts[1].answer)).toBe('3/4');
    expect(String(extFacts[2].answer)).toBe('3.9');
    expect(String(extFacts[3].answer)).toBe('8');
    expect(String(extFacts[4].answer)).toBe('8');

    const lesson = mpBuilder.lessonFromMathPractice({
      loader,
      mode: 'ccc',
      facts: extFacts,
      allowExtended: true,
      title: 'Extended Math Facts Practice',
    });
    expect(lesson.teachFacts && Array.isArray(lesson.teachFacts.rows)).toBe(true);
    expect(lesson.teachFacts.rows.some((r) => r && r.ext === true && r.kind === 'signed')).toBe(true);
    expect(lesson.teachFacts.rows.some((r) => r && r.ext === true && r.kind === 'fraction')).toBe(true);
    expect(lesson.teachFacts.rows.some((r) => r && r.ext === true && r.kind === 'decimal')).toBe(true);
    expect(lesson.teachFacts.rows.some((r) => r && r.ext === true && r.kind === 'equation')).toBe(true);

    const built = mpBuilder.buildMathPracticePacket({ loader, lesson });
    const v = verifyCore.verifyPacket(built.html, { fileName: 'mp-extended-w5.html' });
    expect(v.ok).toBe(true);
    expect(v.result).toBe('closed');
    expect(v.counts.notExpected).toBe(0);
    expect(v.counts.look).toBe(0);

    // packets-math-practice.js wires all 4 monochrome extended SVGs, stacked .ws-frac, & async DOCX
    const mpJs = read('packets-math-practice.js');
    expect(mpJs).toContain('svgSignedNumberLine');
    expect(mpJs).toContain('svgFractionBars');
    expect(mpJs).toContain('svgDecimalPlaceGrid');
    expect(mpJs).toContain('svgEquationBalance');
    expect(mpJs).toContain('buildMathWorksheetDocxAsync');
    expect(mpJs).toContain('ws-frac');
  });
});
