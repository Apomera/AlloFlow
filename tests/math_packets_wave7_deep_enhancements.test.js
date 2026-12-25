import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (p) => readFileSync(p, 'utf8');
const verifyCore = require('../packets_verify_core.js');
const stationBilingual = require('../packets_station_bilingual.js');
const takeHome = (() => {
  const w = {};
  new Function('window', read('word_sounds_take_home_loader.js'))(w);
  return w.AlloWordSoundsTakeHome;
})();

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

// Wave 7 Deep Enhancements regression test suite (2026-12-25):
//   W7-1: Secondary Math 3 new interactive SVG widgets, Grades 8-12 auto-solver & Study Guide (.html/.docx) (@secondary-math)
//   W7-2: All 8 Teach Studio CSS deep polish & shared downloadStudioQuickCheck sealed 5-item exit check (@teach-core-a)
//   W7-3: Math Studio hub 50-Skill Finder + Start.html 50-Skill Mastery Heatmap & 3-Session Small-Group Plan (@di-studio)
//   W7-4: Main App Compiler & Quiz Export Wave 6 math/auto-diag, CRA MATH_DIAG_COACHING bank & print CSS (@docx-compiler)
describe('Wave 7 verification harness', () => {
  it('loads shared Packets verification core, bilingual & take-home helpers cleanly', () => {
    expect(typeof verifyCore.verifyPacket).toBe('function');
    expect(typeof stationBilingual.getMathGlossary).toBe('function');
    expect(typeof takeHome.buildHtml).toBe('function');
    expect(typeof expectVerifyClosed).toBe('function');
    expect(typeof JSDOM).toBe('function');
    expect(openedDoms.length).toBe(0);
  });
});

// ============================================================================
// W7-3. Math Studio Hub 50-Skill Finder + Start.html Heatmap & 3-Session Plan (@di-studio)
// ============================================================================
describe('W7-3. Math Studio Hub 50-Skill Finder & Start.html 50-Skill Mastery Heatmap + 3-Session Small-Group Plan (@di-studio)', () => {
  const hub = require('../packets-math-studio.js');
  const lessonsMod = require('../dev-tools/math-di-studio/lessons.cjs');
  const sec = require('../packet_math_secondary_builder.js');

  it('indexes all 50 lessons 1-to-1 across 11 strands + 14 valid Secondary bridges and mounts pure-DOM Finder on packets-math-studio.html', () => {
    const lessonIds = lessonsMod.allLessons().map((l) => l.id);
    expect(lessonIds.length).toBe(50);
    expect(hub.SKILL_CATALOG.length).toBe(50);
    expect(hub.STRANDS.length).toBe(11);
    expect(Object.keys(hub.SECONDARY_BRIDGES).length).toBe(14);
    expect(new Set(hub.SKILL_CATALOG.map((s) => s.id))).toEqual(new Set(lessonIds));

    // Every Secondary bridge resolves to a real Secondary Math unit
    for (const [skillId, br] of Object.entries(hub.SECONDARY_BRIDGES)) {
      expect(lessonIds.includes(skillId), 'bridge skill ' + skillId).toBe(true);
      expect(sec.unitById(br.unit), 'bridge unit ' + br.unit).toBeTruthy();
    }

    // Misconception & strand filtering
    const eqMatches = hub.filterSkills('diag_eq_inverse', '');
    expect(eqMatches.some((s) => s.id === 'linearEq')).toBe(true);
    const fracMatches = hub.filterSkills('', 'Fractions');
    expect(fracMatches.length).toBeGreaterThanOrEqual(8);

    // Static hygiene on packets-math-studio.html & packets-math-studio.js
    const html = read('packets-math-studio.html');
    const js = read('packets-math-studio.js');
    expect(html).toContain("connect-src 'none'");
    expect(html).not.toMatch(/<style\b/i);
    expect(html).not.toMatch(/\sstyle=/i);
    expect(html.slice(html.indexOf('<body'))).not.toContain('!');
    expect(html.slice(html.indexOf('<body'))).not.toMatch(/\blearner\b/i);
    expect(js).not.toMatch(/\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML|\beval\s*\(/);

    // Live JSDOM mount: renders all 50 cards, filters via #ms-skill-search, forwards #learners= into Secondary bridge
    const dom = new JSDOM(html, {
      url: 'https://local.test/packets-math-studio.html#from=results&skill=signedOps&learners=Maya7,Leo4',
      runScripts: 'dangerously',
    });
    openedDoms.push(dom.window);
    dom.window.eval(js);
    const d = dom.window.document;
    expect(d.querySelectorAll('#ms-skill-grid article, #ms-skill-grid .door-subject, #ms-skill-grid [data-skill-id]').length).toBe(50);

    const search = d.querySelector('#ms-skill-search');
    expect(search).not.toBeNull();
    search.value = 'signedOps';
    search.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    const visibleCards = d.querySelectorAll('#ms-skill-grid [data-skill-id], #ms-skill-grid article');
    expect(visibleCards.length).toBeGreaterThanOrEqual(1);
    expect(visibleCards.length).toBeLessThan(10);
    const secLink = d.querySelector('#ms-skill-grid a[href*="packets-math-secondary.html"]');
    expect(secLink).not.toBeNull();
    expect(secLink.getAttribute('href')).toContain('learners=Maya7%2CLeo4');
  });

  it('adds 50-Skill Strand Mastery Heatmap (Progress tab) and printable 3-Session Small-Group Plan (Next steps & Small group) with zero inline handlers', () => {
    const teacherSrc = read('dev-tools/math-di-studio/teacher.js');
    const plannerSrc = read('dev-tools/math-di-studio/planner.js');
    expect(teacherSrc).toContain('skillMasteryState');
    expect(teacherSrc).toContain('mountMasteryHeatmap');
    expect(teacherSrc).toContain('t-card');
    expect(plannerSrc).toContain('buildThreeSessionPlan');
    expect(plannerSrc).toContain('mountThreeSessionPlan');
    expect(plannerSrc).toContain('printThreeSessionPlan');
    expect(plannerSrc).toContain('pl-print-3session');
    expect(plannerSrc).not.toMatch(/on(?:click|change|input|keydown)\s*=/i);
    expect(teacherSrc).not.toMatch(/on(?:click|change|input|keydown)\s*=/i);
  });
});

// ============================================================================
// W7-2. All 8 Teach Studio CSS Deep Polish & Shared downloadStudioQuickCheck (@teach-core-a)
// ============================================================================
describe('W7-2. All 8 Teach Studio CSS polish & packets_teach_studio_core.js downloadStudioQuickCheck (@teach-core-a)', () => {
  const teachCore = require('../packets_teach_studio_core.js');
  const vp = require('../packets_math_visual_practice.js');
  const mathRender = require('../packets_math_render.js');

  const EIGHT_CSS = [
    'packets-math-teach.css',
    'packets-fraction-teach.css',
    'packets-place-value-teach.css',
    'packets-area-model-teach.css',
    'packets-balance-teach.css',
    'packets-number-line-teach.css',
    'packets-time-teach.css',
    'packets-word-problem-teach.css',
  ];

  it('polishes all 8 Teach Studio CSS files with balanced braces, .am-math typography, dark-mode contrast, forced-colors, >=44px controls, 320px reflow & @media print', () => {
    for (const cssFile of EIGHT_CSS) {
      const css = read(cssFile);
      const opens = (css.match(/\{/g) || []).length;
      const closes = (css.match(/\}/g) || []).length;
      expect(opens, cssFile + ' balanced braces').toBe(closes);
      for (const tok of ['.am-math', '.am-frac', '.am-sqrt', '.am-abs-bar', '.am-sup', 'prefers-color-scheme: dark', 'forced-colors: active', '44px', 'max-width: 100%', '@media print']) {
        expect(css, cssFile + ' missing ' + tok).toContain(tok);
      }
    }
  });

  it('downloadStudioQuickCheck builds a sealed 5-item offline Student Exit Check stripping all hints/solutions/diags with VerifyCore closed (0/0)', async () => {
    expect(typeof teachCore.downloadStudioQuickCheck).toBe('function');
    const coreSrc = read('packets_teach_studio_core.js');
    expect(coreSrc).not.toMatch(/\.innerHTML\s*=(?!=)|\.outerHTML\s*=(?!=)|\beval\s*\(/);

    const hostDom = new JSDOM('<!doctype html><html><body><div id="stage"></div></body></html>', { url: 'https://local.test/packets-balance-teach.html' });
    openedDoms.push(hostDom.window);
    const svgEl = hostDom.window.document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgEl.setAttribute('viewBox', '0 0 120 40');
    const rect = hostDom.window.document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', '4'); rect.setAttribute('y', '4'); rect.setAttribute('width', '40'); rect.setAttribute('height', '20');
    svgEl.appendChild(rect);

    let capturedHtml = '';
    let capturedName = '';
    const items7 = Array.from({ length: 7 }, (_, i) => ({
      id: 'bs-' + (i + 1),
      prompt: 'Solve x + ' + (i + 2) + ' = ' + (i + 9),
      word: 'x + ' + (i + 2) + ' = ' + (i + 9),
      target: '7',
      answerKind: 'number',
      svgEl: i === 0 ? svgEl : null,
      hint: 'SECRET_HINT_NEVER_LEAK_' + i,
      hintText: 'SECRET_HINTTEXT_NEVER_LEAK_' + i,
      hintLadder: ['SECRET_STEP1_' + i, 'SECRET_STEP2_' + i, 'SECRET_STEP3_' + i],
      svgHint: '<svg><text>SECRET_SVGHINT</text></svg>',
      solutionText: 'SECRET_SOLUTION_NEVER_LEAK_' + i,
      workedExample: 'SECRET_WORKED_EXAMPLE_' + i,
      diagHints: { wrong: 'SECRET_DIAG_' + i },
    }));

    const res = await teachCore.downloadStudioQuickCheck({
      doc: hostDom.window.document,
      win: hostDom.window,
      prefix: 'bs',
      studioTitle: 'Balance Scale Teach',
      title: '1-Step Equations Exit Check',
      items: items7,
      visualPractice: vp,
      mathRender,
      stationBilingual,
      skipDownload: true,
    });

    const html = (res && res.html) || '';
    const fileName = (res && res.fileName) || 'bs-exit-check.html';
    expect(res && res.ok).toBe(true);
    expect(res && res.itemCount).toBe(5);
    expect(html.length).toBeGreaterThan(2000);
    expect(fileName).toMatch(/\.html$/i);
    // Strict Check-mode zero-leak hygiene & 5-item cap
    expect(html).not.toContain('SECRET_HINT_NEVER_LEAK');
    expect(html).not.toContain('SECRET_HINTTEXT_NEVER_LEAK');
    expect(html).not.toContain('SECRET_STEP1_');
    expect(html).not.toContain('SECRET_SVGHINT');
    expect(html).not.toContain('SECRET_SOLUTION_NEVER_LEAK');
    expect(html).not.toContain('SECRET_WORKED_EXAMPLE');
    expect(html).not.toContain('SECRET_DIAG_');
    expect(html).not.toContain('bs-6');
    expect(html).not.toContain('bs-7');

    const verdict = expectVerifyClosed(html, fileName);
    expect(verdict.about && verdict.about.checkIntegrityClean).toBe(true);

    // Boot sealed exit check in JSDOM: mounts SVG prompt with zero hint buttons/ladder
    const pDom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://packet.test/bs-check.html' });
    openedDoms.push(pDom.window);
    const pd = pDom.window.document;
    const nameIn = pd.querySelector('input[type="text"]');
    if (nameIn) nameIn.value = 'Wren2';
    const startBtn = [...pd.querySelectorAll('button')].find((b) => /start|begin/i.test(b.textContent) && !b.hidden);
    if (startBtn) startBtn.click();
    expect(pd.querySelector('#vp-svg-prompt svg')).not.toBeNull();
    expect(pd.querySelector('#vp-hint')).toBeNull();
    expect(pd.querySelector('#vp-hint-ladder')).toBeNull();
  });
});

// ============================================================================
// W7-1. Secondary Math 3 New SVG Widgets, Grades 8-12 Auto-Solver & Study Guide (@secondary-math)
// ============================================================================
describe('W7-1. Secondary Math 3 interactive SVG widgets, Grades 8-12 auto-solver & Student Study Guide (.html/.docx) (@secondary-math)', () => {
  const sec = require('../packet_math_secondary_builder.js');
  const mathRender = require('../packets_math_render.js');
  const docx = require('../packets_docx.js');
  const zipLib = require('../packets_zip.js');

  function openOffline(html, isCheck) {
    const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://local.test/sec-w7.html' });
    openedDoms.push(dom.window);
    const d = dom.window.document;
    const inp = d.querySelector('#learner-name');
    if (inp) inp.value = 'Cedar5';
    const adj = d.querySelector('#learner-adj');
    const ani = d.querySelector('#learner-animal');
    if (adj && ani) { adj.selectedIndex = 1; ani.selectedIndex = 1; }
    const startBtn = d.querySelector('#app button.primary');
    expect(startBtn).not.toBeNull();
    startBtn.click();
    if (isCheck) {
      const begin = d.querySelector('[data-check-begin]');
      if (begin) begin.click();
    }
    return dom.window;
  }

  function readDocxXml(bytes) {
    const text = new TextDecoder('utf-8').decode(bytes);
    const s = text.indexOf('<w:document');
    const e = text.indexOf('</w:document>');
    expect(s).toBeGreaterThan(0);
    expect(e).toBeGreaterThan(s);
    return text.slice(s, e + '</w:document>'.length);
  }

  it('mounts & operates Ratio Table Multiplier (ms_alg_u1), Pythagorean/Geometry Explorer (ms_geo_u7/u5) & Dot-Plot Sorter (ms_geo_u8) with role="group" SVGs, Check stripping & VerifyCore closed (0/0)', () => {
    // 1. Ratio Table Multiplier (ms_alg_u1)
    const ratP = sec.buildHtml({ unitId: 'ms_alg_u1', form: 'B', mode: 'practice', loader: takeHome, mathRender, stationBilingual });
    const ratC = sec.buildHtml({ unitId: 'ms_alg_u1', form: 'B', mode: 'check', loader: takeHome, mathRender, stationBilingual });
    expectVerifyClosed(ratP.html, ratP.filename);
    expectVerifyClosed(ratC.html, ratC.filename);
    const ratWin = openOffline(ratP.html);
    const ratWrap = ratWin.document.querySelector('[data-ms-ratio-mult="1"]');
    expect(ratWrap).not.toBeNull();
    expect(ratWrap.querySelector('svg[role="group"]')).not.toBeNull();
    const scaleBtn = ratWrap.querySelector('[data-ratio-scale]');
    expect(scaleBtn).not.toBeNull();
    scaleBtn.click();
    expect(ratWrap.querySelector('[data-ratio-readout="1"]').textContent.length).toBeGreaterThan(0);
    const ratChkWin = openOffline(ratC.html, true);
    expect(ratChkWin.document.querySelector('[data-ms-ratio-mult="1"]')).toBeNull();

    // 2. Pythagorean & Geometry Formula Explorer (ms_geo_u7 + ms_geo_u5)
    for (const uid of ['ms_geo_u7', 'ms_geo_u5']) {
      const gP = sec.buildHtml({ unitId: uid, form: 'B', mode: 'practice', loader: takeHome, mathRender, stationBilingual });
      const gC = sec.buildHtml({ unitId: uid, form: 'B', mode: 'check', loader: takeHome, mathRender, stationBilingual });
      expectVerifyClosed(gP.html, gP.filename);
      expectVerifyClosed(gC.html, gC.filename);
      const gWin = openOffline(gP.html);
      const gWrap = gWin.document.querySelector('[data-ms-geo-explorer="1"]');
      expect(gWrap, uid + ' explorer').not.toBeNull();
      expect(gWrap.querySelector('svg[role="group"]')).not.toBeNull();
      const ctrl = gWrap.querySelector('[data-pyth-mode], [data-geo-focus]');
      expect(ctrl, uid + ' toggle').not.toBeNull();
      ctrl.click();
      expect(gWrap.querySelector('[data-geo-readout="1"]').textContent.length).toBeGreaterThan(0);
      const gChkWin = openOffline(gC.html, true);
      expect(gChkWin.document.querySelector('[data-pyth-mode], [data-geo-focus]')).toBeNull();
    }

    // 3. Dot-Plot & Median/IQR Sorter (ms_geo_u8)
    const datP = sec.buildHtml({ unitId: 'ms_geo_u8', form: 'A', mode: 'practice', loader: takeHome, mathRender, stationBilingual });
    const datC = sec.buildHtml({ unitId: 'ms_geo_u8', form: 'A', mode: 'check', loader: takeHome, mathRender, stationBilingual });
    expectVerifyClosed(datP.html, datP.filename);
    expectVerifyClosed(datC.html, datC.filename);
    const datWin = openOffline(datP.html);
    const datWrap = datWin.document.querySelector('[data-ms-data-sorter="1"]');
    expect(datWrap).not.toBeNull();
    expect(datWrap.querySelector('svg[role="group"]')).not.toBeNull();
    const sortBtn = datWrap.querySelector('[data-data-sort-toggle="1"]');
    expect(sortBtn).not.toBeNull();
    sortBtn.click();
    const statBtn = datWrap.querySelector('[data-data-stat]');
    expect(statBtn).not.toBeNull();
    statBtn.click();
    expect(datWrap.querySelector('[data-data-readout="1"]').textContent.length).toBeGreaterThan(0);
    // Check mode keeps neutral sort toggle only, omits stat highlights
    const datChkWin = openOffline(datC.html, true);
    expect(datChkWin.document.querySelector('[data-data-sort-toggle="1"]')).not.toBeNull();
    expect(datChkWin.document.querySelector('[data-data-stat]')).toBeNull();
  });

  it('auto-solves Grades 8-12 proportions, 2x2 systems, quadratics/roots, percent-of & absolute-value lines while preserving |...| pipes in parseCustomProblemSet', () => {
    const cases = [
      ['x/4 = 3/6', '2'],
      ['3/x = 6/10', '5'],
      ['y = 2x + 1; y = x + 4', '(3, 7)'],
      ['x + y = 10; x - y = 2', '(6, 4)'],
      ['x^2 = 49', '7'],
      ['x^2 - 9 = 16', '5'],
      ['sqrt(64) + 3', '11'],
      ['25% of 80', '20'],
      ['|-7| + 4', '11'],
      ['|x - 3| = 5', '8'],
    ];
    for (const [line, expected] of cases) {
      const solved = sec.autoSolveMathLine(line);
      expect(solved, 'autoSolve ' + line).toBeTruthy();
      expect(solved.steps && solved.steps.length, line + ' steps').toBeGreaterThan(0);
      const pool = [String(solved.target || '')].concat(Array.isArray(solved.acceptedAnswers) ? solved.acceptedAnswers.map(String) : []);
      const ok = pool.some((v) => v.replace(/\s+/g, '') === expected.replace(/\s+/g, '') || v.includes(expected));
      expect(ok, line + ' got ' + JSON.stringify(pool) + ' expected ' + expected).toBe(true);
    }

    // parseCustomProblemSet preserves |...| absolute-value pipes instead of splitting them as answer delimiters
    const parsed = sec.parseCustomProblemSet('|-7| + 4\n|x - 3| = 5\ny = 2x + 1; y = x + 4\nx/4 = 3/6');
    expect(parsed && parsed.items && parsed.items.length).toBe(4);
    expect(parsed.errors && parsed.errors.length).toBe(0);
  });

  it('builds calm printable Student Study Guide & Formula Reference (.html + strict-XML OMML .docx) with zero grade labels and keeps #file-count exact', () => {
    const html = read('packets-math-secondary.html');
    expect(html).toMatch(/id="file-count"[^>]*>eighteen</);
    expect(html).toContain('data-sample="hs_algebra"');
    expect(html).toContain('id="ms-download-study-guide-html"');
    expect(html).toContain('id="ms-download-study-guide-docx"');

    const guideHtml = sec.buildStudyGuideHtml({ homeLanguages: ['es', 'ar'], stationBilingual, mathRender });
    expect(guideHtml).toContain("connect-src 'none'");
    expect(guideHtml).toContain("script-src 'none'");
    const body = guideHtml.slice(guideHtml.indexOf('<body'));
    expect(body).not.toContain('!');
    expect(body).not.toMatch(/\b(?:grade\s*[6-9]|grade\s*1[0-2]|[6-9]th\s+grade|1[0-2]th\s+grade)\b/i);
    expect(body).toContain('dir="rtl"');

    const docxModel = sec.buildStudyGuideDocxModel({ homeLanguages: ['es'], stationBilingual });
    expect(docxModel && Array.isArray(docxModel.items) && docxModel.items.length).toBeGreaterThanOrEqual(12);
    expect(Array.isArray(docxModel.workedExamples) && docxModel.workedExamples.length).toBeGreaterThanOrEqual(3);
    const out = docx.buildVisualMathDocx(docxModel, { zip: zipLib });
    expect(out && out.bytes && out.bytes.length).toBeGreaterThan(2500);
    const xml = readDocxXml(out.bytes);
    expect(new DOMParser().parseFromString(xml, 'application/xml').querySelector('parsererror')).toBeNull();
    expect(xml).toContain('<m:oMath>');
  });
});

// ============================================================================
// W7-4. Main App Compiler & Quiz Export Wave 6 Math/Auto-Diag, CRA Bank & Print CSS (@docx-compiler)
// ============================================================================
describe('W7-4. Compiler & Quiz Export Wave 6 math/misconception auto-tagging, CRA MATH_DIAG_COACHING bank & Math Print CSS (@docx-compiler)', () => {
  const compiler = require('../packets_main_app_compiler.js');
  const quizExport = require('../packets_quiz_export.js');
  const mathInstr = require('../packets_math_instruction.js');
  const mathRender = require('../packets_math_render.js');

  it('exports research-aligned CRA MATH_DIAG_COACHING & prototype-safe getDiagCoaching covering all 12 Wave 4/5/6 codes', () => {
    const required12 = [
      'diag_order_ops_ltr', 'diag_one_side_only', 'diag_wrong_inverse', 'diag_distribute_second_term',
      'diag_inequality_flip_sign', 'diag_slope_inverted_run_rise', 'diag_area_perimeter_swap',
      'diag_median_unsorted', 'diag_sign_error', 'diag_frac_add_den', 'diag_decimal_place', 'diag_eq_inverse',
    ];
    expect(mathInstr.MATH_DIAG_COACHING).toBeTruthy();
    expect(typeof mathInstr.getDiagCoaching).toBe('function');
    for (const code of required12) {
      const entry = mathInstr.getDiagCoaching(code);
      expect(entry, code).toBeTruthy();
      expect(typeof entry.concrete === 'string' && entry.concrete.length > 5, code + ' concrete').toBe(true);
      expect(typeof entry.representational === 'string' && entry.representational.length > 5, code + ' representational').toBe(true);
      expect(typeof entry.abstract === 'string' && entry.abstract.length > 5, code + ' abstract').toBe(true);
      expect(String(entry.studioHref || '')).toMatch(/^packets-[a-z-]+\.html/);
      expect(JSON.stringify(entry)).not.toMatch(/\blearner\b/i);
      expect(JSON.stringify(entry)).not.toContain('!');
    }
    // Case/trim normalization & prototype safety
    expect(mathInstr.getDiagCoaching('  DIAG_SIGN_ERROR  ')).toEqual(mathInstr.getDiagCoaching('diag_sign_error'));
    expect(mathInstr.getDiagCoaching('__proto__')).toBeNull();
    expect(mathInstr.getDiagCoaching('constructor')).toBeNull();
  });

  it('upgrades packets_quiz_export & packets_main_app_compiler with Wave 6 math equivalence, |...| pipe preservation, 5 misconception auto-tags & VerifyCore closed (0/0)', () => {
    // 5 required misconception detectors on BOTH modules
    const diagCases = [
      ['Evaluate 2 + 3 × 4', '20', '14', 'diag_order_ops_ltr'],
      ['Evaluate -7 + 12', '-5', '5', 'diag_sign_error'],
      ['Compute 1/2 + 1/3', '2/5', '5/6', 'diag_frac_add_den'],
      ['Compute 0.4 + 0.05', '0.09', '0.45', 'diag_decimal_place'],
      ['Compute 0.4 + 0.05', '4.5', '0.45', 'diag_decimal_place'],
      ['Solve x + 5 = 12', '17', '7', 'diag_eq_inverse'],
    ];
    for (const [prompt, studentVal, expectedVal, wantCode] of diagCases) {
      expect(quizExport.detectMathMisconception(prompt, studentVal, expectedVal), 'quiz ' + wantCode).toBe(wantCode);
      expect(compiler.detectMathMisconception(prompt, studentVal, expectedVal), 'compiler ' + wantCode).toBe(wantCode);
    }

    // parseFormLines preserves tight |...| pipes without splitting them as delimiters
    const qItems = quizExport.parseFormLines([
      'Evaluate |-7| | =7',
      'Solve |x - 3| = 5 | =|x - 3| = 5',
      'Write 3.2 × 10^4 in standard form | =32000',
      'Write an equivalent ratio to 3:4 | =3:4',
      'Solve -2 < x <= 5 | =-2 < x <= 5',
    ].join('\n'));
    expect(qItems.length).toBe(5);
    expect(qItems[0].prompt).toContain('|-7|');
    expect(qItems[1].prompt).toContain('|x - 3| = 5');

    // Offline Student Quiz HTML: Practice + Check + standalone fallback (mathRender: false) all VerifyCore closed 0/0
    const qPrac = quizExport.buildOfflineStudentQuizHtml('Wave 7 Math Quiz', qItems, { mode: 'practice', homeLang: 'es', stationBilingual, mathRender });
    expectVerifyClosed(qPrac, 'w7-quiz-prac.html');
    expect(qPrac).toContain('am-abs');
    const qChk = quizExport.buildOfflineStudentQuizHtml('Wave 7 Math Quiz Check', qItems, { mode: 'check', mathRender });
    expectVerifyClosed(qChk, 'w7-quiz-chk.html');
    const qFb = quizExport.buildOfflineStudentQuizHtml('Wave 7 Math Quiz Fallback', qItems, { mode: 'practice', mathRender: false });
    expectVerifyClosed(qFb, 'w7-quiz-fb.html');

    // Compiled math_set offline HTML (Practice + Check + fallback) VerifyCore closed 0/0
    const mathArtifact = {
      type: 'math',
      title: 'Wave 7 Secondary Math Set',
      problems: [
        { prompt: 'Evaluate |-7|', answer: '7', steps: ['Distance from 0 is 7.'] },
        { prompt: 'Write 3.2e4 in standard form', answer: '32000', steps: ['Move decimal 4 places right.'] },
        { prompt: 'Solve x + 5 = 12', answer: '7', steps: ['Subtract 5 from both sides.'] },
      ],
    };
    const compP = compiler.compileActivityPacket({ artifact: mathArtifact, loader: takeHome, mode: 'practice', mathRender, stationBilingual });
    expectVerifyClosed(compP.html, compP.filename || 'w7-comp-prac.html');
    const compC = compiler.compileActivityPacket({ artifact: mathArtifact, loader: takeHome, mode: 'check', mathRender, stationBilingual });
    expectVerifyClosed(compC.html, compC.filename || 'w7-comp-chk.html');
    const compFb = compiler.compileActivityPacket({ artifact: mathArtifact, loader: takeHome, mode: 'practice', mathRender: false });
    expectVerifyClosed(compFb.html, compFb.filename || 'w7-comp-fb.html');
  });

  it('polishes packets-math-practice-print.css for .ws-frac stacked fractions, sup/sub, monochrome SVGs, break-inside: avoid & forced-colors', () => {
    const css = read('packets-math-practice-print.css');
    const opens = (css.match(/\{/g) || []).length;
    const closes = (css.match(/\}/g) || []).length;
    expect(opens).toBe(closes);
    for (const tok of ['.ws-frac', '.ws-frac-num', '.ws-frac-den', 'sup', 'svg', 'break-inside: avoid', '@media print', 'forced-colors: active']) {
      expect(css, 'print css missing ' + tok).toContain(tok);
    }
  });
});
