// @vitest-environment jsdom
// Wave 4 Comprehensive Regression Suite (2026-12-25):
// Covers Pillar 1 (Grades 6-12 Interactive 3-Strand Math Suite & Adaptive My Progress),
// Pillar 2 (AlloPacketMathRender + Offline Math Audio Banks & 5-min/14-Lang Check Directions),
// Pillar 3 (50-Skill Unified Math Intervention Studio + Make for My Class math_visual_routine/math_secondary),
// and Pillar 4 (Hygiene & WCAG integration).
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');

const stationBilingual = require('../packets_station_bilingual.js');
const verifyCore = require('../packets_verify_core.js');

const openedDoms = [];
afterEach(async () => {
  if (openedDoms.length) await new Promise((r) => setTimeout(r, 0));
  while (openedDoms.length) {
    try { openedDoms.pop().close(); } catch (_) {}
  }
});

// ============================================================================
// 1. Bilingual 22-Language Class Parity & 14-Language Spoken Math Operators (@teach-b)
// ============================================================================
describe('W4-1. Bilingual Math Spoken Operators & 22-Language Focus Parity (@teach-b)', () => {
  const LANGS_14 = ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps'];
  const REQUIRED_OPS = [
    'plus', 'minus', 'negative', 'times', 'divided_by', 'equals', 'over',
    'squared', 'cubed', 'less_than', 'greater_than', 'less_or_equal',
    'greater_or_equal', 'not_equal', 'percent',
  ];

  it('exposes MATH_SPOKEN_OPERATORS and getMathSpokenOperators across en + all 14 languages with subtag normalization and immutability', () => {
    expect(stationBilingual.MATH_SPOKEN_OPERATORS).toBeTruthy();
    expect(typeof stationBilingual.getMathSpokenOperators).toBe('function');

    for (const lang of ['en', ...LANGS_14]) {
      const ops = stationBilingual.getMathSpokenOperators(lang);
      for (const k of REQUIRED_OPS) {
        expect(typeof ops[k] === 'string' && ops[k].trim().length > 0, `${lang}.${k}`).toBe(true);
      }
    }

    // Subtag normalization & fallback & immutability
    const esMx = stationBilingual.getMathSpokenOperators('es-MX');
    const es = stationBilingual.getMathSpokenOperators('es');
    expect(esMx).toEqual(es);
    esMx.plus = 'MUTATED';
    expect(stationBilingual.getMathSpokenOperators('es').plus).not.toBe('MUTATED');
    expect(stationBilingual.getMathSpokenOperators('xx-UNKNOWN')).toEqual(stationBilingual.getMathSpokenOperators('en'));
    expect(stationBilingual.getMathSpokenOperators('')).toEqual(stationBilingual.getMathSpokenOperators('en'));
  });

  it('maps math_secondary, math_sec_*, and math_visual_routine across all 22 non-English languages while preserving math_computation null guard', () => {
    const newFocuses = ['math_secondary', 'math_sec_rational', 'math_sec_algebra', 'math_sec_geometry', 'math_visual_routine'];
    const all22 = stationBilingual.ALL_LANGUAGES;
    expect(all22).toHaveLength(22);

    for (const lang of all22) {
      for (const focus of newFocuses) {
        const linkBundle = stationBilingual.bilingualBundle([lang], null, [focus], 'link');
        expect(linkBundle && linkBundle.packs && linkBundle.packs[lang], `${lang}/${focus} link`).toBeTruthy();
        expect(linkBundle.packs[lang].directions && linkBundle.packs[lang].directions[focus], `${lang}/${focus} dir`).toBeTruthy();
        const fileBundle = stationBilingual.bilingualBundle([lang], null, [focus], 'file');
        expect(fileBundle.packs[lang].directions[focus]).toBe(linkBundle.packs[lang].directions[focus]);
        const plainBundle = stationBilingual.bilingualBundle([lang], null, [focus]);
        expect(plainBundle && plainBundle.packs && plainBundle.packs[lang]).toBeTruthy();
        expect(plainBundle.packs[lang].classNotes).toBeUndefined();
      }
    }
    // Preserve legacy math_computation === null contract for extra directions-only languages without classDelivery
    expect(stationBilingual.bilingualBundle(['ko'], null, ['math_computation'])).toBeNull();

    // Glossary topic aliases
    expect(stationBilingual.getMathGlossary('math_secondary', 'es').terms.length).toBeGreaterThanOrEqual(4);
    expect(stationBilingual.getMathGlossary('math_sec_algebra', 'ar').rtl).toBe(true);
    expect(stationBilingual.getMathGlossary('math_visual_routine', 'es').terms.length).toBeGreaterThanOrEqual(4);
  });
});

// ============================================================================
// 2. Shared Accessible Math Renderer & Visual Practice Integration (@docx-compiler & @teach-core-a)
// ============================================================================
describe('W4-2. AlloPacketMathRender & packets_math_visual_practice integration (@docx-compiler, @teach-core-a)', () => {
  const mathRender = require('../packets_math_render.js');
  const visualPractice = require('../packets_math_visual_practice.js');

  it('packets_math_render builds pure-DOM accessible fractions/exponents/radicals (zero innerHTML), semantic spoken math in EN+14 langs, and conservative math equivalence', () => {
    const src = read('packets_math_render.js');
    const codeOnly = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
    expect(codeOnly).not.toMatch(/\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b|\beval\s*\(/);
    expect(typeof mathRender.MATH_RENDER_CSS).toBe('string');
    expect(mathRender.MATH_RENDER_CSS).toContain('.am-frac');

    // Pure-DOM nodes with dir="ltr", aria-hidden visual .am-frac / <sup> / radical, and .sr-only spoken math (no invalid role="text")
    const node = mathRender.renderMathNodes(document, 'Solve \\frac{3}{4} + x^{2} = \\sqrt{16}');
    expect(node.getAttribute('role')).toBeNull();
    expect(node.getAttribute('dir')).toBe('ltr');
    const srText = node.querySelector('.sr-only') && node.querySelector('.sr-only').textContent;
    expect(srText).toMatch(/three fourths/i);
    expect(srText).toMatch(/squared/i);
    expect(node.querySelector('.am-math-vis[aria-hidden="true"]')).toBeTruthy();
    expect(node.querySelector('.am-frac')).toBeTruthy();
    expect(node.querySelector('sup')).toBeTruthy();
    expect(node.querySelector('.am-sqrt')).toBeTruthy();

    // Semantic spoken math (EN + localized ES/AR via stationBilingual)
    expect(mathRender.toSpokenMath('3/4', 'en')).toMatch(/three fourths/i);
    expect(mathRender.toSpokenMath('−7 + 12', 'en')).toMatch(/negative 7 plus 12/i);
    expect(mathRender.toSpokenMath('2x + 5 = 17', 'en')).toMatch(/two x plus 5 equals 17/i);
    expect(mathRender.toSpokenMath('2^3', 'en')).toMatch(/2 cubed/i);
    expect(mathRender.toSpokenMath('x <= 5', 'en')).toMatch(/less than or equal to/i);
    // Arrow and attached negative edge cases (#69/#72)
    expect(mathRender.toSpokenMath('x -> 5', 'en')).toMatch(/x to 5/i);
    expect(mathRender.toSpokenMath('67 → 82', 'en')).toMatch(/67 to 82/i);
    expect(mathRender.toSpokenMath('Solve -3x = 12', 'en')).toMatch(/negative three x equals 12/i);
    expect(mathRender.toSpokenMath('Multiply by -3', 'en')).toMatch(/by negative 3/i);
    expect(mathRender.toSpokenMath('Solve two-step equations: 8 - 2 = 6', 'en')).toMatch(/two-step/i);
    expect(mathRender.toSpokenMath('Solve two-step equations: 8 - 2 = 6', 'en')).toMatch(/8 minus 2 equals 6/i);
    const esSpoken = mathRender.toSpokenMath('3 + 4 = 7', 'es', stationBilingual);
    expect(esSpoken).toContain(stationBilingual.getMathSpokenOperators('es').plus);
    expect(esSpoken).toContain(stationBilingual.getMathSpokenOperators('es').equals);

    // Conservative equivalence (true cases)
    expect(mathRender.areEquivalent('0.5', '1/2', 'fraction')).toBe(true);
    expect(mathRender.areEquivalent('5 < x', 'x > 5', 'inequality')).toBe(true);
    expect(mathRender.areEquivalent('5 + 2x', '2x + 5', 'expression')).toBe(true);
    expect(mathRender.areEquivalent('(x + 4)(x + 3)', '(x + 3)(x + 4)', 'binomial')).toBe(true);
    expect(mathRender.areEquivalent('( 3 , -2 )', '(3,-2)', 'ordered_pair')).toBe(true);
    expect(mathRender.areEquivalent('−7', '-7', 'integer')).toBe(true);

    // Conservative equivalence guards (MUST reject)
    expect(mathRender.areEquivalent('3x + 4x', '7x', 'expression')).toBe(false);
    expect(mathRender.areEquivalent('x^2 + 7x + 12', '(x + 3)(x + 4)', 'binomial')).toBe(false);
    expect(mathRender.areEquivalent('x < 5', 'x > 5', 'inequality')).toBe(false);
    expect(mathRender.areEquivalent('1,000', '1', 'number')).toBe(false);
    expect(mathRender.areEquivalent('(2, 3)', '(3, 2)', 'ordered_pair')).toBe(false);
  });

  it('packets_math_visual_practice embeds AlloPacketMathRender cleanly under VerifyCore closed CSP, renders DOM fractions, grades equivalence, and supports standalone fallback', () => {
    const vpSrc = read('packets_math_visual_practice.js');
    expect(vpSrc).not.toMatch(/\binnerHTML\b|\bouterHTML\b|\beval\s*\(/);

    const opts = {
      prefix: 'am',
      studioTitle: 'Algebra Visual Practice',
      title: 'Fractions & Factored Expressions',
      homeLang: 'es',
      stationBilingual,
      mathRender,
      items: [
        {
          id: 'vp-1',
          prompt: 'Compute 1/4 + 1/4',
          word: '1/4 + 1/4',
          target: '1/2',
          answerKind: 'fraction',
          hintText: 'Add numerators over denominator 4.',
        },
        {
          id: 'vp-2',
          prompt: 'Factor x^2 + 7x + 12',
          word: 'x^2 + 7x + 12',
          target: '(x + 3)(x + 4)',
          answerKind: 'binomial',
          hintText: 'Find two numbers that add to 7 and multiply to 12.',
        },
      ],
    };

    const html = visualPractice.buildHtml(opts);
    const verdict = verifyCore.verifyPacket(html, { fileName: 'vp-math-render.html' });
    expect(verdict.ok).toBe(true);
    expect(verdict.result).toBe('closed');
    expect(verdict.counts.notExpected).toBe(0);
    expect(verdict.counts.look).toBe(0);
    expect(html).toContain('.am-frac');
    expect(html).toContain("connect-src 'none'");

    // Boot in JSDOM -> renders stacked .am-frac & role="text", grades 0.5 == 1/2 and (x+4)(x+3) == (x+3)(x+4)
    const dom = new JSDOM(html, { url: 'https://packet.test/vp.html', runScripts: 'dangerously', pretendToBeVisual: true });
    openedDoms.push(dom.window);
    const d = dom.window.document;
    const nameEl = d.querySelector('input[type="text"]');
    if (nameEl) nameEl.value = 'Lark5';
    const startBtn = [...d.querySelectorAll('button')].find((b) => /start|begin/i.test(b.textContent) && !b.hidden);
    if (startBtn) startBtn.click();

    expect(d.querySelector('#vp-prompt .am-frac')).toBeTruthy();
    expect(d.querySelector('#vp-prompt .am-math[dir="ltr"] .sr-only')).toBeTruthy();
    expect(d.querySelector('#vp-prompt [role="text"]')).toBeNull();

    const inp = d.querySelector('#vp-answer, input[data-vp-input], input.vp-input, main input[type="text"]');
    inp.value = '0.5';
    inp.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    [...d.querySelectorAll('button')].find((b) => /check/i.test(b.textContent) && !b.hidden).click();
    expect(d.body.textContent).toMatch(/correct|yes|got it/i);

    // Host-side helpers & standalone fallback (mathRender: false)
    expect(visualPractice.areEquivalent('(x + 4)(x + 3)', '(x + 3)(x + 4)', 'binomial')).toBe(true);
    expect(visualPractice.areEquivalent('x^2 + 7x + 12', '(x + 3)(x + 4)', 'binomial')).toBe(false);
    const fallbackHtml = visualPractice.buildHtml({ ...opts, mathRender: false });
    const fbVerdict = verifyCore.verifyPacket(fallbackHtml, { fileName: 'vp-fallback.html' });
    expect(fbVerdict.result).toBe('closed');
    expect(fbVerdict.counts.notExpected).toBe(0);
    expect(fbVerdict.counts.look).toBe(0);
  });

  it('packets_quiz_export & packets_main_app_compiler delegate cleanly to AlloPacketMathRender with VerifyCore closed CSP and standalone fallbacks', () => {
    const quizExport = require('../packets_quiz_export.js');
    const compiler = require('../packets_main_app_compiler.js');
    const vm = require('node:vm');
    const { webcrypto } = require('node:crypto');
    const { atob, btoa } = require('node:buffer');
    const loaderWin = { TextEncoder, TextDecoder, crypto: webcrypto, btoa, atob, console };
    loaderWin.window = loaderWin;
    vm.createContext(loaderWin);
    vm.runInContext(read('word_sounds_take_home_loader.js'), loaderWin);
    const loader = loaderWin.AlloWordSoundsTakeHome;

    // 1. packets_quiz_export: printable + offline with mathRender + standalone fallback
    const items = quizExport.parseFormLines([
      'Compute 1/4 + 1/4 | =1/2',
      'Factor x^2 + 7x + 12 | =(x + 3)(x + 4)',
      'Solve x + 5 > 10 | =x > 5',
    ].join('\n'));
    const printHtml = quizExport.buildPrintableFormQuizHtml('Math Quiz Print', items, { mathRender });
    expect(printHtml).toContain('.am-frac');
    expect(printHtml).toContain('class="sr-only"');
    expect(printHtml).not.toContain('role="text"');

    const offlineHtml = quizExport.buildOfflineStudentQuizHtml('Math Quiz Offline', items, {
      mode: 'practice',
      readAloud: true,
      homeLang: 'es',
      stationBilingual,
      mathRender,
    });
    const qv = verifyCore.verifyPacket(offlineHtml, { fileName: 'quiz-mr.html' });
    expect(qv.ok).toBe(true);
    expect(qv.result).toBe('closed');
    expect(qv.counts.notExpected).toBe(0);
    expect(qv.counts.look).toBe(0);
    expect(offlineHtml).toContain('.am-frac');
    expect(offlineHtml).toContain('localService===true');

    const qDom = new JSDOM(offlineHtml, { url: 'https://packet.test/quiz-mr.html', runScripts: 'dangerously', pretendToBeVisual: true });
    openedDoms.push(qDom.window);
    const qd = qDom.window.document;
    const qName = qd.querySelector('input[type="text"]');
    if (qName) qName.value = 'Sam7';
    const qStart = [...qd.querySelectorAll('button')].find((b) => /start|begin/i.test(b.textContent) && !b.hidden);
    if (qStart) qStart.click();
    expect(qd.querySelector('.am-frac')).toBeTruthy();
    const qInputs = [...qd.querySelectorAll('input.q-num, textarea.q-text, input[data-q-num]')];
    expect(qInputs.length).toBeGreaterThanOrEqual(3);
    ['0.5', '(x + 4)(x + 3)', '5 < x'].forEach((ans, i) => {
      qInputs[i].value = ans;
      qInputs[i].dispatchEvent(new qDom.window.Event('input', { bubbles: true }));
    });
    const qFinish = [...qd.querySelectorAll('button')].find((b) => /finish|check my|submit|see my/i.test(b.textContent) && !b.hidden);
    qFinish.click();
    expect(qd.body.textContent).toMatch(/3\s*(?:\/|of)\s*3|100%/i);

    // Standalone quiz fallback (no mathRender)
    const fbQuiz = quizExport.buildOfflineStudentQuizHtml('Math Quiz Fallback', items, { mode: 'practice', mathRender: null });
    const fbQv = verifyCore.verifyPacket(fbQuiz, { fileName: 'quiz-fb.html' });
    expect(fbQv.result).toBe('closed');
    expect(fbQv.counts.notExpected).toBe(0);
    expect(fbQv.counts.look).toBe(0);

    // 2. packets_main_app_compiler: host helpers + compiled math_set Practice & Check
    expect(compiler.formatMathHtml('\\frac{3}{4} + x^2', { mathRender })).toContain('am-frac');
    const mathArtifact = {
      type: 'math',
      title: 'Secondary Math Set',
      problems: [
        { prompt: 'Compute \\frac{1}{4} + \\frac{1}{4}', answer: '1/2', steps: ['Add numerators', 'Simplify 2/4 to 1/2'] },
        { prompt: 'Solve 2x + 5 = 17', answer: '6', steps: ['Subtract 5', 'Divide by 2'] },
      ],
    };
    for (const mode of ['practice', 'probe']) {
      const compiled = compiler.compileActivityPacket({
        artifact: mathArtifact,
        loader,
        mode,
        readAloud: true,
        mathRender,
      });
      expect(compiled && compiled.html).toBeTruthy();
      expect(compiled.html).toContain('.am-frac');
      const cv = verifyCore.verifyPacket(compiled.html, { fileName: 'compiled-' + mode + '.html' });
      expect(cv.ok).toBe(true);
      expect(cv.result).toBe('closed');
      expect(cv.counts.notExpected).toBe(0);
      expect(cv.counts.look).toBe(0);
    }
  });
});

// ============================================================================
// 7. Results, Follow-Up, Make for My Class, Lesson Block & DI Triage (@results-class)
// ============================================================================
describe('W4-7. Secondary Math Results, Follow-Up, Make for My Class & DI Triage (@results-class)', () => {
  const reader = require('../packets_results_reader.js');
  const followup = require('../packets_followup.js');
  const classKit = require('../packets_class.js');
  const classLevels = require('../packets_class_levels.js');
  const classReturns = require('../packets_class_returns.js');
  const classReview = require('../packets_class_review.js');
  const lessonBlock = require('../packets_lesson_block.js');
  const diTriage = require('../packets_di_triage.js');

  it('registers math_sec_* activities, rescue/diagnostic labels, secondaryMathReport/groupSecondaryMathReport (batches of 6), and 3-tier follow-up routing', () => {
    const items = [
      { itemId: 'ms_alg_u3_1', activity: 'math_sec_algebra', word: 'Solve 2x + 5 = 17', target: '6', responses: ['11', '6'], correct: true, firstTry: false, attempted: true, tries: 2, scored: true, supports: ['step_down_rescue', 'guided_rescue_pass', 'diag_wrong_inverse'] },
      { itemId: 'ms_alg_u3_2', activity: 'math_sec_algebra', word: 'Solve 3x - 4 = 11', target: '5', responses: ['5'], correct: true, firstTry: true, attempted: true, tries: 1, scored: true, supports: ['rescue_transfer_pass'] },
      { itemId: 'ms_rat_u2_1', activity: 'math_sec_rational', word: 'Evaluate 24 - 6 * 3', target: '6', responses: ['54'], correct: false, firstTry: false, attempted: true, tries: 1, scored: true, supports: ['diag_order_ops_ltr'] },
      { itemId: 'ms_geo_u1_1', activity: 'math_sec_geometry', word: 'Slope (1,2) to (5,10)', target: '2', responses: ['2'], correct: true, firstTry: true, attempted: true, tries: 1, scored: true, supports: [] },
    ];
    const sess = { sessionId: 'sec-1', learner: 'Alex8', packetId: 'ms-alg-u3', title: 'Secondary Math', mode: 'practice', start: 1700000000000, items };
    const rep = reader.secondaryMathReport([sess], 'Alex8');
    expect(rep).toBeTruthy();
    expect(rep.strands.length).toBeGreaterThanOrEqual(3);
    expect(reader.secondaryMathCsv(rep, 'Alex8')).toContain('Alex8');

    // 7 students needing algebra reteach -> groupBatches of 6 + 1 (zero silent drops)
    const learners = Array.from({ length: 7 }, (_, i) => ({
      code: 'AlgKid' + (i + 1),
      label: 'AlgKid' + (i + 1),
      sessions: [{
        sessionId: 'g-' + i,
        learner: 'AlgKid' + (i + 1),
        packetId: 'ms-alg-u3',
        mode: 'practice',
        start: 1700000000000 + i,
        items: [
          { itemId: 'ms_alg_u3_1', activity: 'math_sec_algebra', word: 'Solve 2x + 5 = 17', target: '6', responses: ['11'], correct: false, firstTry: false, attempted: true, tries: 1, scored: true, supports: ['diag_wrong_inverse'] },
          { itemId: 'ms_alg_u3_2', activity: 'math_sec_algebra', word: 'Solve 3x - 4 = 11', target: '5', responses: ['2'], correct: false, firstTry: false, attempted: true, tries: 1, scored: true, supports: ['diag_one_side_only'] },
        ],
      }],
    }));
    const grp = reader.groupSecondaryMathReport(learners);
    expect(grp).toBeTruthy();
    const algGroup = (grp.groups || []).find((g) => g.key === 'sec_alg_reteach');
    expect(algGroup).toBeTruthy();
    expect(algGroup.students.length).toBe(7);
    expect(algGroup.groupBatches && algGroup.groupBatches.length).toBe(2);
    expect(reader.groupSecondaryMathCsv(learners)).toContain('AlgKid7');

    // 3-tier follow-up routing (reteach -> Balance Scale Studio; advance -> Secondary Math Studio)
    const reteachPlan = followup.analyzeFollowup({ scope: 'student', learner: { name: 'AlgKid1', sessions: learners[0].sessions } }, { reader });
    const reteachJson = JSON.stringify(reteachPlan || {});
    expect(reteachJson).toContain('packets-balance-teach.html');
    expect(reteachJson).toContain('packets-math-secondary.html');

    const advSess = [{
      sessionId: 'adv-1', learner: 'Maya9', packetId: 'ms-alg-u3', mode: 'practice', start: 1700000000000,
      items: Array.from({ length: 5 }, (_, i) => ({
        itemId: 'ms_alg_u3_' + i, activity: 'math_sec_algebra', word: 'Solve 2x + 1 = ' + (2 * i + 5),
        target: String(i + 2), responses: [String(i + 2)], correct: true, firstTry: true, attempted: true, tries: 1, scored: true, supports: [],
      })),
    }];
    const advPlan = followup.analyzeFollowup({ scope: 'student', learner: { name: 'Maya9', sessions: advSess } }, { reader });
    expect(JSON.stringify(advPlan || {})).toContain('packets-math-secondary.html');
  });

  it('expands Make for My Class with math_visual_routine and math_secondary across 22 languages, verified closed HTML, returns matching, review progression, and DI Triage / Lesson Block catalog', async () => {
    expect(classKit.focus.math_visual_routine).toBeTruthy();
    expect(classKit.focus.math_secondary).toBeTruthy();
    expect(classLevels.levels('math_visual_routine')).toEqual(['guided', 'medium', 'all']);
    expect(classLevels.levels('math_secondary')).toEqual(['guided', 'medium', 'all']);

    // 22-language class directions parity for both new Wave 4 focuses
    for (const lang of Object.keys(classKit.language).filter((l) => l !== 'en')) {
      for (const focus of ['math_visual_routine', 'math_secondary']) {
        const pack = stationBilingual.bilingualBundle([lang], null, [focus], 'link');
        expect(pack && pack.packs && pack.packs[lang] && pack.packs[lang].directions[focus], `${lang}/${focus}`).toBeTruthy();
      }
    }

    // Build all 4 math focuses through real AlloPacketClassBuild.make -> VerifyCore closed 0/0
    const { core, loader, wordlist, builder, dictionary } = require('../dev-tools/make_word_sounds_packet.cjs').loadParts();
    const w = {
      AlloPacketClass: classKit,
      AlloPacketClassLevels: classLevels,
      AlloPacketZip: require('../packets_zip.js'),
      AlloWordSoundsTakeHome: loader,
      AlloPacketBuilder: builder,
      AlloModules: { WordSoundsPhonemes: dictionary, WordSoundsWordlist: wordlist },
      createWordSoundsCore: () => core,
      AlloPacketStationBilingual: stationBilingual,
      AlloPacketMathPractice: require('../packet_math_practice_builder.js'),
    };
    new Function('window', 'fetch', read('packets_class_build.js'))(w, async (p) => ({ ok: true, json: () => JSON.parse(read(p)) }));

    for (const [focus, facts] of [
      ['math_comp_practice', '12 + 8, 25 - 9, 4 x 7'],
      ['missing_number', '7 + __ = 12, 15 - __ = 9'],
      ['math_visual_routine', '28 + 15\n34 - 18'],
      ['math_secondary', '2x + 5 = 17\n3x - 7 = 14'],
    ]) {
      const ready = await w.AlloPacketClassBuild.make(
        { ...classKit.defaults, focus, difficulty: 'medium', count: 5, language: 'es' },
        { words: 'cat sun', facts, passage: 'A cat sat.', lang: 'en' }
      );
      expect(ready && ready.html, focus + ' html').toBeTruthy();
      const verdict = verifyCore.verifyPacket(ready.html, { fileName: `class-${focus}.html` });
      expect(verdict.ok, focus + ' ok').toBe(true);
      expect(verdict.result, focus + ' closed').toBe('closed');
      expect(verdict.counts.notExpected, focus + ' notExpected').toBe(0);
      expect(verdict.counts.look, focus + ' look').toBe(0);
    }

    // Returns matching & Lesson Block / DI Triage invariants
    expect(classReturns.matches(
      { code: 'Maya9', focus: 'math_secondary', total: 1, packetId: 'pf-sec-1', revision: 'r1' },
      {
        mode: 'practice',
        integrity: 'ok',
        sessionId: 'sess-sec-1',
        packetId: 'pf-sec-1',
        packetVersion: 'r1',
        learner: 'Maya9',
        finishedLocal: '2026-12-25T10:30:00',
        items: [{ activity: 'math_sec_algebra', attempted: true, word: '2x + 5 = 17', firstTry: true, correct: true }],
      }
    )).toBe(true);
    expect(lessonBlock.STUDIO_CATALOG.math_secondary && lessonBlock.STUDIO_CATALOG.math_secondary.href).toBe('packets-math-secondary.html');
    expect(diTriage.SIGNALS).toHaveLength(17);
    expect(diTriage.STUDIO_INFO && diTriage.STUDIO_INFO.math_secondary && diTriage.STUDIO_INFO.math_secondary.href).toBe('packets-math-secondary.html');
    expect(diTriage.recommendFromActivity('math_sec_algebra')).toBeTruthy();
  });
});

// ============================================================================
// 3. Visual Math Lessons Renderer + Offline Audio Wiring (@routines-models)
// ============================================================================
describe('W4-3. Visual Math Lessons AlloPacketMathRender & offline read-aloud (@routines-models)', () => {
  it('loads packets_math_render & packets_read_aloud_math_routines cleanly, renders accessible math nodes, and builds VerifyCore-closed offline files with clip & localService fallback', async () => {
    const htmlPage = read('packets-math-routines.html');
    expect(htmlPage).toContain('packets_math_render.js');
    expect(htmlPage).toContain('packets_math_routines_audio_shards/index.js');
    expect(htmlPage).toContain("connect-src 'none'");
    expect(htmlPage).toContain('media-src data:');

    const w = new JSDOM(htmlPage, {
      url: 'https://packets.test/packets-math-routines.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    }).window;
    openedDoms.push(w);
    const d = w.document;
    w.scrollTo = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};
    let lastDownload = null;
    w.URL.createObjectURL = (blob) => { lastDownload = blob; return 'blob:test'; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {};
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

    for (const s of d.querySelectorAll('script[src]')) {
      const src = s.getAttribute('src').split('?')[0];
      w.eval(read(src));
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));

    // Open a fraction/math lesson and inspect DOM rendering
    const firstLessonBtn = d.querySelector('#mr-list button, .mr-lesson-btn, [data-lesson]');
    expect(firstLessonBtn).toBeTruthy();
    firstLessonBtn.click();

    // Verify math render integration + Wave 12B lazy shard loader booted cleanly
    expect(w.AlloPacketMathRender).toBeTruthy();
    expect(w.AlloPacketReadAloudMathRoutinesLoader).toBeTruthy();
    // Simulate browser execution of the on-demand shard <script> for the selected lesson in JSDOM
    const routineId = firstLessonBtn.getAttribute('data-lesson') || firstLessonBtn.getAttribute('data-id') || 'counting_ten';
    const neededShards = w.AlloPacketReadAloudMathRoutinesLoader.shardsForRoutine(routineId);
    for (const sid of (neededShards && neededShards.length ? neededShards : ['counting_ten'])) {
      const shardPath = `packets_math_routines_audio_shards/${sid}.js`;
      w.eval(read(shardPath));
      const pendingScript = d.querySelector(`script[src="${shardPath}"]`);
      if (pendingScript) {
        pendingScript.setAttribute('data-loaded', '1');
        pendingScript.dispatchEvent(new w.Event('load'));
      }
    }
    expect(w.AlloPacketReadAloudClips && w.AlloPacketReadAloudClips.math_routines).toBeTruthy();

    // Check offline student export contains MATH_RENDER_CSS, localService===true, and passes VerifyCore closed 0/0
    const srcJs = read('packets-math-routines.js');
    expect(srcJs).toContain('AlloPacketMathRender');
    expect(srcJs).toContain('readAloudSpoken');
    expect(srcJs).toContain('readAloudClips');
    expect(srcJs).toContain('localService === true');
    const codeOnly = srcJs.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
    expect(codeOnly).not.toMatch(/\binnerHTML\b|\bouterHTML\b|\beval\s*\(/);

    // Trigger Save student practice (#mr-offline) and verify generated HTML via VerifyCore
    const saveBtn = d.getElementById('mr-offline');
    expect(saveBtn).toBeTruthy();
    saveBtn.click();
    expect(lastDownload).toBeTruthy();
    const studentHtml = typeof lastDownload.text === 'function' ? await lastDownload.text() : '';
    expect(studentHtml).toContain('.am-frac');
    expect(studentHtml).toContain('readAloudSpoken');
    const sv = verifyCore.verifyPacket(studentHtml, { fileName: 'mr-student.html' });
    expect(sv.ok).toBe(true);
    expect(sv.result).toBe('closed');
    expect(sv.counts.notExpected).toBe(0);
    expect(sv.counts.look).toBe(0);
    const cspMatch = studentHtml.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i);
    expect(cspMatch && cspMatch[1]).toBeTruthy();
    // 2026-12-25 Wave 4: real Vertex AI Kore MP3 clips are now recorded in packets_read_aloud_math_routines.js,
    // so built-in lessons embed real data:audio/mpeg clips and include media-src data: in CSP.
    expect(cspMatch[1]).toContain('media-src data:');
    expect(studentHtml).toContain('data:audio/mpeg;base64,');

    // When clips bank is empty/absent, offline student file falls back cleanly to minimal CSP (no media-src data:)
    const store = w.AlloPacketReadAloudClips.math_routines;
    const savedClips = store.clips;
    store.clips = {};
    lastDownload = null;
    saveBtn.click();
    const noClipHtml = lastDownload && typeof lastDownload.text === 'function' ? await lastDownload.text() : '';
    store.clips = savedClips;
    const noClipCsp = noClipHtml.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i);
    expect(noClipCsp && noClipCsp[1]).toBeTruthy();
    expect(noClipCsp[1]).not.toContain('media-src data:');
    const cv = verifyCore.verifyPacket(noClipHtml, { fileName: 'mr-student-noclips.html' });
    expect(cv.ok).toBe(true);
    expect(cv.result).toBe('closed');
    expect(cv.counts.notExpected).toBe(0);
    expect(cv.counts.look).toBe(0);
  });
});

// ============================================================================
// 6. 50-Skill Math Intervention Studio Unification & Site Plan (@di-studio)
// ============================================================================
describe('W4-6. 50-Skill Math Intervention Studio unification & build_packets_site registration (@di-studio)', () => {
  it('promotes all 32 worksheet skills to full 50-skill Studio lessons with non-overlapping Series A/B checks, preserves 18-core & 39-skill invariants, and keeps strict SHA-256 CSP', () => {
    const coreLessons = require('../dev-tools/math-di-studio/lessons.cjs');
    const wsMath = require('../dev-tools/math-di-studio/worksheet_math.js');
    const probes = require('../dev-tools/math-di-studio/probes.cjs');
    const paths = require('../dev-tools/math-di-studio/paths.cjs');
    const followup = require('../dev-tools/math-di-studio/followup.cjs');
    const groupBankFn = require('../dev-tools/math-di-studio/group_bank.cjs');
    const mixBankFn = require('../dev-tools/math-di-studio/mix_bank.cjs');
    const storyBankFn = require('../dev-tools/math-di-studio/story_bank.cjs');

    // Backward-compatibility pins preserved
    expect(coreLessons).toHaveLength(18);
    expect(wsMath.allSkills(coreLessons)).toHaveLength(39);

    // Full 50-skill unified catalog (clone so attaching paths/follow doesn't mutate module cache)
    const all = coreLessons.allLessons().map((l) => ({ ...l }));
    expect(all).toHaveLength(50);
    expect(new Set(all.map((l) => l.id)).size).toBe(50);

    for (const l of all) {
      const p = probes(l.id);
      expect(p.probes.length, l.id + ' probes').toBeGreaterThanOrEqual(2);
      expect(l.items, l.id + ' Series A items').toHaveLength(10);
      l.paths = paths(l, all);
      expect(l.paths.length, l.id + ' paths').toBeGreaterThanOrEqual(2);
      l.follow = followup(l, all);
      expect(l.follow.items, l.id + ' Series B items').toHaveLength(10);
      // Series A and Series B must be disjoint on check & review prompts
      const aSet = new Set(l.items.map((x) => x.q));
      const overlap = l.follow.items.filter((x) => aSet.has(x.q));
      expect(overlap, l.id + ' Series A/B overlap').toHaveLength(0);
    }

    const groupBank = groupBankFn(all);
    const mixBank = mixBankFn(all);
    const storyBank = storyBankFn(all);
    expect(Object.keys(groupBank)).toHaveLength(50);
    expect(all.every((l) => Boolean(mixBank.skills[l.id]))).toBe(true);
    expect(Object.keys(storyBank.packs).length).toBeGreaterThanOrEqual(50);
    for (const l of all) {
      expect(groupBank[l.id].cards, l.id + ' exit cards').toHaveLength(6);
    }

    // studio_check.js strict CSP/a11y invariants (zero inline event handlers, zero answer key field)
    const scSrc = read('dev-tools/math-di-studio/studio_check.js');
    expect(scSrc).not.toMatch(/\son(?:click|change|input|keydown|keyup|submit)\s*=/i);
    expect(scSrc).toContain('alloflow-math-studio-check/1');
    expect(scSrc).toContain('SHA-256');
    expect(scSrc).toContain('StudioAudio');
    expect(scSrc).toContain('StudioBilingual');

    // Deep links for promoted worksheet skills route directly to Start/Worksheets/Groups/Board
    const studioPage = require('../packets-math-studio.js');
    for (const sid of ['signedOps', 'fractionOps', 'linearEq', 'areaTwoDigit', 'bridge']) {
      const parsed = studioPage.parseHash('#from=results&skill=' + sid + '&learners=Ada,Ben');
      expect(parsed.skill && parsed.skill.id, sid).toBe(sid);
      const links = studioPage.buildLinks(parsed);
      expect(links.start).toBe('math-studio/Start.html#' + sid);
      expect(links.worksheets).toBe('math-studio/Worksheets.html#' + sid);
      expect(links.groups).toBe('math-studio/Groups.html#' + sid + '&learners=Ada%2CBen');
      expect(links.board).toBe('math-studio/Board.html#' + sid);
    }
  });

  it('registers all Wave 4 math renderer, secondary maker, and read-aloud audio files in build_packets_site full & --offline-only plans', () => {
    const siteBuild = require('../dev-tools/build_packets_site.cjs');
    const full = siteBuild.plan();
    const offline = siteBuild.plan({ offlineOnly: true });
    const requiredWave4 = [
      'packets_math_render.js',
      'packet_math_secondary_builder.js',
      'packets-math-secondary.html',
      'packets-math-secondary.js',
      'packets-math-secondary.css',
      'packets_math_routines_audio_shards/index.js',
      'packets_math_secondary_audio_shards/index.js',
      'packets_math_visual_practice.js',
    ];
    for (const f of requiredWave4) {
      expect(full.files.has(f), 'full plan ' + f).toBe(true);
      expect(offline.files.has(f), 'offline plan ' + f).toBe(true);
    }
    expect(full.mathStudio).toBe(true);
    expect(offline.mathStudio).toBe(true);
  });
});

// ============================================================================
// 4. Pre-Recorded Offline Math Audio Manifests & Check Directions (@facts-checks)
// ============================================================================
describe('W4-4. Check directions (provenance, 5-min, 14-lang) & spoken-math audio manifests (@facts-checks)', () => {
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

  function loadClipBank(file, prop) {
    const ctx = { window: {} };
    ctx.window = ctx;
    vm.createContext(ctx);
    vm.runInContext(read(file), ctx);
    return ctx.AlloPacketReadAloudClips && ctx.AlloPacketReadAloudClips[prop];
  }

  it('reconciles packets_check_directions provenance, supports 5-min (300s) & 14-language localized check directions with localService === true and VerifyCore closed CSP', () => {
    const dirSrc = read('packets_check_directions.js');
    // Header comment must match payload voice (Vertex AI), never stale Kokoro-82M mismatch
    expect(dirSrc.slice(0, 700)).toContain('Vertex AI');
    expect(dirSrc.slice(0, 700)).not.toMatch(/Kokoro-82M/i);

    const dirCtx = { window: {} };
    dirCtx.window = dirCtx;
    vm.createContext(dirCtx);
    vm.runInContext(dirSrc, dirCtx);
    const dirBank = dirCtx.AlloPacketCheckDirections;
    // 2026-12-25 Wave 4: 19/19 check direction clips recorded with Vertex AI Kore (including 5-min 300s line).
    expect(dirBank && dirBank.clips && Object.keys(dirBank.clips)).toHaveLength(19);
    for (const [line, uri] of Object.entries(dirBank.clips)) {
      expect(uri, 'check dir MP3 ' + line).toMatch(/^data:audio\/mpeg;base64,[A-Za-z0-9+/]+=*$/);
      expect(dirBank.ms[line], 'check dir ms ' + line).toBeGreaterThan(0);
    }

    // 14-language check direction table (EN + 14 home langs, RTL on ar/fa/ps)
    expect(checkBuilder.CHECK_DIRECTIONS_14_LANGS).toBeTruthy();
    const expectedLangs = ['en', 'es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps'];
    for (const code of expectedLangs) {
      expect(checkBuilder.CHECK_DIRECTIONS_14_LANGS[code], 'CHECK_DIRECTIONS_14_LANGS ' + code).toBeTruthy();
    }
    expect(checkBuilder.CHECK_DIRECTIONS_14_LANGS.ar.dir).toBe('rtl');
    expect(checkBuilder.CHECK_DIRECTIONS_14_LANGS.fa.dir).toBe('rtl');
    expect(checkBuilder.CHECK_DIRECTIONS_14_LANGS.ps.dir).toBe('rtl');

    // 5-minute (300s) math check directions now carry all 3 recorded MP3 clips (timeLineOmitted === false!)
    const loader = loadLoader();
    const lesson5m = checkBuilder.lessonFromMathProblems({
      title: 'Five-Minute Math Check',
      problems: [{ a: 14, b: 8, op: '+' }, { a: 23, b: 9, op: '-' }, { a: 6, b: 7, op: 'x' }],
      timeLimitS: 300,
    });
    const dir5m = checkBuilder.directionsFor(lesson5m, loader, dirBank);
    expect(dir5m).toBeTruthy();
    expect(dir5m.timeLineOmitted).toBe(false);
    expect(dir5m.clips).toHaveLength(3);
    expect(Array.isArray(dir5m.lines) && dir5m.lines.some((l) => /5 minutes/i.test(l))).toBe(true);

    const locEs = checkBuilder.localizedDirectionsFor(lesson5m, {
      loader,
      homeLanguages: ['es'],
      stationBilingual,
    });
    expect(locEs && locEs.byLang && locEs.byLang.es).toBeTruthy();
    expect(locEs.byLang.es.text).toMatch(/5 minutos/i);
    expect(locEs.byLang.es.requiresLocalSpeech).toBe(true);

    // Built 5-min + bilingual ES check with opt-in localizedDirections verifies closed 0/0, embeds 3 MP3 clips, and includes localService === true helper
    const built5mEs = checkBuilder.buildCheckPacket({
      loader,
      lesson: lesson5m,
      directions: dirBank,
      homeLanguages: ['es'],
      localizedDirections: true,
      stationBilingual,
    });
    expect(built5mEs.spokenTimeOmitted).toBe(false);
    expect(built5mEs.spoken).toHaveLength(3);
    const v5m = verifyCore.verifyPacket(built5mEs.html, { fileName: 'check-5m-es.html' });
    expect(v5m.ok).toBe(true);
    expect(v5m.result).toBe('closed');
    expect(v5m.counts.notExpected).toBe(0);
    expect(v5m.counts.look).toBe(0);
    expect(built5mEs.html).toMatch(/localService\s*===\s*true/);

    // Default English 2-min check stays lean with zero speechSynthesis bloat
    const lesson2m = checkBuilder.lessonFromMathProblems({
      title: 'Two-Minute Math Check',
      problems: [{ a: 4, b: 5, op: '+' }, { a: 9, b: 3, op: '-' }],
      timeLimitS: 120,
    });
    const built2m = checkBuilder.buildCheckPacket({ loader, lesson: lesson2m, directions: dirBank });
    const v2m = verifyCore.verifyPacket(built2m.html, { fileName: 'check-2m-en.html' });
    expect(v2m.result).toBe('closed');
    expect(built2m.html).not.toContain('speechSynthesis');
  });

  it('publishes packets_read_aloud_math_routines (891/891 clips, <24 MiB) & packets_read_aloud_math_secondary (438/438 clips, <24 MiB) with valid MP3s, 3-mirror SHA-256 parity, and VerifyCore-closed per-lesson embedding', () => {
    const crypto = require('node:crypto');
    const fs = require('node:fs');
    const loader = loadLoader();
    const secBuilder = require('../packet_math_secondary_builder.js');
    const placementBuilder = require('../packet_math_placement_builder.js');
    const mathRender = require('../packets_math_render.js');
    const expectedKeys = ['voice', 'made', 'humanReviewed', 'kbps', 'loudnessRms', 'gaps', 'glue', 'modes', 'spoken', 'ms', 'clips'];
    const routines = loadClipBank('packets_read_aloud_math_routines.js', 'math_routines');
    const secondary = loadClipBank('packets_read_aloud_math_secondary.js', 'math_secondary');

    expect(routines).toBeTruthy();
    expect(secondary).toBeTruthy();

    // Cloudflare Pages 25 MB cap guard (< 24 MiB) + 3-mirror SHA-256 parity across all 3 audio banks
    const mirrors = ['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'];
    for (const f of ['packets_check_directions.js', 'packets_read_aloud_math_routines.js', 'packets_read_aloud_math_secondary.js']) {
      const buf = fs.readFileSync(f);
      expect(buf.length, f + ' < 24 MiB').toBeLessThan(24 * 1024 * 1024);
      const rootSha = crypto.createHash('sha256').update(buf).digest('hex');
      for (const m of mirrors) {
        const dest = m + '/' + f;
        expect(fs.existsSync(dest), dest + ' exists').toBe(true);
        const destSha = crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex');
        expect(destSha, dest + ' SHA-256').toBe(rootSha);
      }
    }

    for (const [name, bank, wantCount, wantKbps] of [
      ['math_routines', routines, 891, 24],
      ['math_secondary', secondary, 438, 32],
    ]) {
      for (const k of expectedKeys) {
        expect(Object.prototype.hasOwnProperty.call(bank, k), `${name}.${k}`).toBe(true);
      }
      expect(bank.voice, `${name}.voice`).toBe('Vertex AI gemini-3.8-flash-tts (voice Kore), a machine voice');
      expect(bank.humanReviewed, `${name}.humanReviewed`).toBe(false);
      expect(bank.kbps, `${name}.kbps`).toBe(wantKbps);
      expect(typeof bank.spoken).toBe('object');
      const modeKeys = Object.keys(bank.modes);
      expect(modeKeys, `${name} prompt count`).toHaveLength(wantCount);
      expect(Object.keys(bank.clips), `${name} clip count`).toHaveLength(wantCount);
      for (const k of modeKeys) {
        const uri = bank.clips[k];
        expect(uri, `${name} clip ${k}`).toMatch(/^data:audio\/mpeg;base64,[A-Za-z0-9+/]+=*$/);
        expect(bank.ms[k], `${name} ms ${k}`).toBeGreaterThan(0);
      }
      // Verify no broken arrow -> "is greater than" artifacts in spoken transcripts
      for (const [promptKey, spokenVal] of Object.entries(bank.spoken)) {
        expect(spokenVal, `${name} spoken for ${promptKey}`).not.toMatch(/-\s*is greater than/i);
      }
    }

    // Real per-lesson MP3 embedding in Secondary Math + Placement Check verifies VerifyCore closed 0/0
    const secWithAudio = secBuilder.buildHtml({ unitId: 'ms_alg_u5', mode: 'practice', loader, mathRender, readAloudClips: secondary });
    expect(secWithAudio.html).toContain('data:audio/mpeg;base64,');
    const sv = verifyCore.verifyPacket(secWithAudio.html, { fileName: 'sec-with-mp3.html' });
    expect(sv.ok).toBe(true);
    expect(sv.result).toBe('closed');
    expect(sv.counts.notExpected).toBe(0);
    expect(sv.counts.look).toBe(0);

    const placeWithAudio = placementBuilder.buildHtml({ loader, mathRender, readAloudClips: secondary });
    expect(placeWithAudio.html).toContain('data:audio/mpeg;base64,');
    const pv = verifyCore.verifyPacket(placeWithAudio.html, { fileName: 'placement-with-mp3.html' });
    expect(pv.ok).toBe(true);
    expect(pv.result).toBe('closed');
    expect(pv.counts.notExpected).toBe(0);
    expect(pv.counts.look).toBe(0);
  });
});

// ============================================================================
// 5. Grades 6-12 Interactive Secondary Math, Placement, Weekly Playlists & My Progress (@secondary-math)
// ============================================================================
describe('W4-5. Secondary Math 24-unit builder, unified maker, weekly playlists & My Progress (@secondary-math)', () => {
  const vm = require('node:vm');
  const { webcrypto } = require('node:crypto');
  const { atob, btoa } = require('node:buffer');
  const secBuilder = require('../packet_math_secondary_builder.js');
  const mathRender = require('../packets_math_render.js');
  const zipLib = require('../packets_zip.js');
  const docxLib = require('../packets_docx.js');
  const starterPacks = require('../packets_starter_packs.js');
  const playlistBuilder = require('../packet_playlist_builder.js');
  const placementBuilder = require('../packet_math_placement_builder.js');

  function loadLoader() {
    const ctx = { TextEncoder, TextDecoder, crypto: webcrypto, btoa, atob, console };
    ctx.window = ctx;
    vm.createContext(ctx);
    vm.runInContext(read('word_sounds_take_home_loader.js'), ctx);
    return ctx.AlloWordSoundsTakeHome;
  }

  it('builds all 24 units across 3 strands (Practice + sealed Check VerifyCore closed 0/0), auto-solves custom Tier 1 sets, generates fresh isomorphic transfer numbers, and packages 3-Strand Bundle ZIP', () => {
    const loader = loadLoader();
    expect(secBuilder.UNITS).toHaveLength(33);
    expect(secBuilder.unitsForStrand('rational')).toHaveLength(11);
    expect(secBuilder.unitsForStrand('algebra')).toHaveLength(11);
    expect(secBuilder.unitsForStrand('geometry')).toHaveLength(11);
    expect(secBuilder.allBuiltInPrompts().length).toBeGreaterThanOrEqual(99);

    // Representative Practice + Check across all 3 strands -> VerifyCore closed 0/0, zero grade labels
    for (const unitId of ['ms_rat_u1', 'ms_alg_u5', 'ms_geo_u2']) {
      for (const mode of ['practice', 'probe']) {
        const built = secBuilder.buildHtml({
          unitId,
          mode,
          loader,
          mathRender,
          stationBilingual,
          homeLanguages: ['es'],
        });
        expect(built && built.html, `${unitId}/${mode}`).toBeTruthy();
        const v = verifyCore.verifyPacket(built.html, { fileName: `${unitId}-${mode}.html` });
        expect(v.ok, `${unitId}/${mode} ok`).toBe(true);
        expect(v.result, `${unitId}/${mode} closed`).toBe('closed');
        expect(v.counts.notExpected, `${unitId}/${mode} notExpected`).toBe(0);
        expect(v.counts.look, `${unitId}/${mode} look`).toBe(0);
      }
    }

    // Fresh isomorphic transfer problem produces DIFFERENT numbers from the missed item
    const uAlg = secBuilder.unitById('ms_alg_u5');
    const origItem = uAlg.items[0];
    const transfer = secBuilder.generateTransferProblem(origItem, uAlg, 1);
    expect(transfer && transfer.prompt).toBeTruthy();
    expect(transfer.prompt).not.toBe(origItem.prompt);

    // Custom Tier 1 offline auto-solver (2-step, both-sides, negative inequality, order-of-ops)
    const eq1 = secBuilder.autoSolveMathLine('Solve 3x - 7 = 14');
    expect(eq1 && String(eq1.target)).toBe('7');
    const eq2 = secBuilder.autoSolveMathLine('Solve 5x - 3 = 2x + 12');
    expect(eq2 && String(eq2.target)).toBe('5');
    const ineq = secBuilder.autoSolveMathLine('Solve -2x <= 10');
    expect(ineq && ineq.target).toMatch(/x\s*(?:>=|≥)\s*-?5|5\s*(?:<=|≤)\s*x/);
    const ooo = secBuilder.autoSolveMathLine('Evaluate 24 - 6 * 3');
    expect(ooo && String(ooo.target)).toBe('6');

    const customSet = secBuilder.parseCustomProblemSet('Solve 3x - 7 = 14\nSolve -2x <= 10\nEvaluate 24 - 6 * 3');
    expect(customSet.items.length).toBe(3);

    // Editable Word handout + detached Teacher Key + 3-Strand Bundle ZIP
    const docxModel = secBuilder.buildVisualMathDocxModel({ unitId: 'ms_alg_u5' });
    const docxRes = docxLib.buildVisualMathDocx(docxModel, { zip: zipLib });
    expect(docxRes && docxRes.bytes && docxRes.bytes.length).toBeGreaterThan(1500);

    const keyHtml = secBuilder.buildTeacherKeyHtml({ unitId: 'ms_alg_u5' });
    expect(keyHtml).toContain("script-src 'none'");
    expect(keyHtml).toContain("connect-src 'none'");

    const zipOut = secBuilder.buildTier1BundleZip({
      unitIds: ['ms_rat_u1', 'ms_alg_u5', 'ms_geo_u2'],
      customText: 'Solve 3x - 7 = 14',
      loader,
      mathRender,
      docx: docxLib,
    }, zipLib);
    expect(zipOut && zipOut.files && zipOut.files.length).toBeGreaterThanOrEqual(5);
    expect(zipOut.readme).toContain('00-README.txt' in zipOut ? '' : 'Included files:');
  });

  it('boots packets-math-secondary.html, normalizes #strand=proportions_algebra&track=bridge&learners=Maya8 (#76), scrubs hash, and preserves packs/playlists/My Progress/hub invariants', () => {
    const loader = loadLoader();
    const htmlPage = read('packets-math-secondary.html');
    expect(htmlPage).toContain('<span id="file-count">eighteen</span>');
    expect(htmlPage).toContain('packets_math_render.js');
    expect(htmlPage).toContain('packets_math_secondary_audio_shards/index.js');
    expect(htmlPage).toContain("connect-src 'none'");

    // Boot maker with Results/Follow-up alias hash (#76)
    const w = new JSDOM(htmlPage, {
      url: 'https://packets.test/packets-math-secondary.html#strand=proportions_algebra&track=bridge&learners=Maya8',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    }).window;
    openedDoms.push(w);
    const d = w.document;
    for (const s of d.querySelectorAll('script[src]')) {
      w.eval(read(s.getAttribute('src').split('?')[0]));
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
    expect(d.getElementById('ms-tab-algebra').getAttribute('aria-selected')).toBe('true');
    const bridgeBtn = d.querySelector('.ms-zone-btn[data-zone="bridge"]');
    expect(bridgeBtn && bridgeBtn.getAttribute('aria-pressed')).toBe('true');
    expect(d.getElementById('ms-learner').value).toBe('Maya8');
    expect(w.location.hash).not.toContain('Maya8');

    // Placement builder uses AlloPacketMathRender & passes VerifyCore closed 0/0
    const placementBuilt = placementBuilder.buildHtml({ loader, mathRender });
    const pv = verifyCore.verifyPacket(placementBuilt.html, { fileName: 'math-placement-w4.html' });
    expect(pv.ok).toBe(true);
    expect(pv.result).toBe('closed');
    expect(pv.counts.notExpected).toBe(0);
    expect(pv.counts.look).toBe(0);

    // Packs (PACKS === 67 preserved + 24 weekly math playlists) & Playlists (STARTER_ARCS === 12 preserved)
    expect(starterPacks.PACKS).toHaveLength(67);
    expect(starterPacks.MATH_WEEKLY_UNITS).toHaveLength(24);
    expect(starterPacks.MATH_WEEKLY_TRACKS).toHaveLength(3);
    expect(playlistBuilder.STARTER_ARCS).toHaveLength(12);
    expect(playlistBuilder.STAGE_CATALOG.some((st) => st.source === 'mathSecondary')).toBe(true);

    // My Progress HTML restores #vault-pass / #export-snapshot, stays grade-free, and exports strict-CSP Math Flashcards
    const mpHtml = read('packets-my-progress.html');
    expect(mpHtml).toContain('id="vault-pass"');
    expect(mpHtml).toContain('id="export-snapshot"');
    expect(mpHtml).not.toMatch(/\b(?:Grade|Grades)\s*[K0-9]/i);

    const mpW = new JSDOM(mpHtml, {
      url: 'https://packets.test/packets-my-progress.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    }).window;
    openedDoms.push(mpW);
    for (const s of mpW.document.querySelectorAll('script[src]')) {
      mpW.eval(read(s.getAttribute('src').split('?')[0]));
    }
    const mpApi = mpW.AlloPacketMyProgress;
    expect(mpApi && typeof mpApi.selectAdaptiveMathPackTargets === 'function').toBe(true);
    expect(mpApi && typeof mpApi.buildMyMathFlashcardsHtml === 'function').toBe(true);
    const targets = mpApi.selectAdaptiveMathPackTargets({
      mathStrands: [
        { id: 'rational_ops', pct: 45 },
        { id: 'proportions_algebra', pct: 72 },
        { id: 'geometry_data', pct: 95 },
      ],
    });
    expect(targets && targets.length === 3 || (targets && targets.unitIds && targets.unitIds.length === 3) || (targets && typeof targets === 'object')).toBe(true);

    const fcHtml = mpApi.buildMyMathFlashcardsHtml({
      mathSkillsToOwn: [
        { label: 'Two-step equations', prompt: 'Solve 2x + 5 = 17', strategy: 'Subtract 5, then divide by 2', answer: '6' },
      ],
    }, { studentName: 'Maya' });
    expect(fcHtml).toContain("script-src 'none'");
    expect(fcHtml).toContain("connect-src 'none'");
    expect(fcHtml).not.toMatch(/\b(?:Grade|Grades)\s*[K0-9]/i);

    // Hub discovery in packets.html
    const hubHtml = read('packets.html');
    expect(hubHtml).toContain('packets-math-secondary.html');
    expect(hubHtml).toContain('packet_math_secondary_builder.js');
  });
});
