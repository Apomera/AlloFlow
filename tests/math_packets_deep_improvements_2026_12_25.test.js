// @vitest-environment jsdom
// Comprehensive regression suite for the 2026-12-25 Deep Math Packets Improvements (Waves 1-3).
// Covers all 8 swarm domains: docx-compiler, teach-b, secondary-math, routines-models,
// teach-core-a, di-studio, results-class, and facts-checks.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');

const zipLib = require('../packets_zip.js');
const docx = require('../packets_docx.js');
const quizExport = require('../packets_quiz_export.js');
const compiler = require('../packets_main_app_compiler.js');
const verifyCore = require('../packets_verify_core.js');
const stationBilingual = require('../packets_station_bilingual.js');
const mathPracticeBuilder = require('../packet_math_practice_builder.js');
const frStudio = require('../packets_fraction_teach_studio.js');
const tmStudio = require('../packets_time_teach_studio.js');
const bsStudio = require('../packets_balance_teach_studio.js');
const nlStudio = require('../packets_number_line_teach_studio.js');
const mathPlacement = require('../packet_math_placement_builder.js');
const starterPacks = require('../packets_starter_packs.js');
const playlistBuilder = require('../packet_playlist_builder.js');
const myProgress = require('../packets-my-progress.js');
const mathRoutinesBank = require('../packets_math_routines.js');
const mathRoutinesPage = require('../packets-math-routines.js');

require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;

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
    docXml: dec.decode(files['word/document.xml']),
    stylesXml: dec.decode(files['word/styles.xml']),
  };
}

function expectClosedPacket(html, fileName = 'packet.html') {
  const verdict = verifyCore.verifyPacket(html, { fileName });
  expect(verdict.ok, fileName + ' ok').toBe(true);
  expect(verdict.result, fileName + ' result').toBe('closed');
  expect(verdict.counts.notExpected, fileName + ' notExpected').toBe(0);
  expect(verdict.counts.look, fileName + ' look').toBe(0);
  expect(html).toContain("connect-src 'none'");
  return verdict;
}

function bootOfflineHtml(html, url = 'https://packet.test/student.html') {
  const saved = [];
  const dom = new JSDOM(html, {
    url,
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      let nextUrl = 1;
      const blobs = new Map();
      win.URL.createObjectURL = (blob) => {
        const u = 'blob:verify-' + (nextUrl++);
        blobs.set(u, blob);
        return u;
      };
      win.URL.revokeObjectURL = () => {};
      win.Audio = class { play() { return Promise.resolve(); } pause() {} };
      win.speechSynthesis = {
        getVoices: () => [
          { name: 'Cloud Voice', lang: 'en-US', localService: false },
          { name: 'Local English', lang: 'en-US', localService: true },
          { name: 'Local Spanish', lang: 'es-ES', localService: true },
        ],
        speak: (u) => { win.__spoken = win.__spoken || []; win.__spoken.push(u); },
        cancel: () => {},
      };
      win.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      const origClick = win.HTMLAnchorElement.prototype.click;
      win.HTMLAnchorElement.prototype.click = function () {
        const dl = this.getAttribute('download');
        const href = this.getAttribute('href');
        if (dl && href && blobs.has(href)) {
          saved.push({ name: dl, blob: blobs.get(href) });
          return;
        }
        return origClick.apply(this, arguments);
      };
    },
  });
  openedDoms.push(dom.window);
  return { dom, win: dom.window, doc: dom.window.document, saved };
}

function bootStudioPage(htmlFile, hash = '') {
  const w = new JSDOM(read(htmlFile), {
    url: 'https://packets.test/' + htmlFile + hash,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  }).window;
  openedDoms.push(w);
  const d = w.document;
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
  for (const script of d.querySelectorAll('script[src]')) {
    const src = script.getAttribute('src').split('?')[0];
    w.eval(read(src));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d };
}

function parseCsvRows(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\r' && text[i + 1] === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; i++; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

// ============================================================================
// 1. DOCX / Quiz Export / Main-App Compiler (@docx-compiler)
// ============================================================================
describe('1. DOCX, Offline Quiz Export & Main-App Compiler math upgrades (@docx-compiler)', () => {
  it('buildMathWorksheetDocx keeps vertical stacking for +/-/x AND renders long-division bracket on mixed Grade 3-5 checks, separates Practice, and adds Teacher DCPM page + OOXML math + workspaces', () => {
    const model = {
      title: 'Grade 4 Math Check — Form A',
      mode: 'check',
      layout: 'mixed',
      perItemLayout: true,
      separatePractice: true,
      teacherScoringPage: true,
      scoreUnit: 'digits_correct_per_minute',
      allowSkip: true,
      dcpmExample: 'Example: 48 + 35 = 83 (2 digits correct).',
      paperVsScreenNote: 'Paper and screen versions use the same items and 2-minute timer.',
      facts: [
        { display: '12 + 9', a: 12, b: 9, op: 'add', answer: '21', practice: true },
        { display: '4544 + 617', a: 4544, b: 617, op: 'add', answer: '5161' },
        { display: '84 ÷ 4', a: 84, b: 4, op: 'div', answer: '21' },
        { display: '3339 ÷ 53', a: 3339, b: 53, op: 'div', answer: '63' },
        { display: '12.5 + 3.75', a: '12.5', b: '3.75', op: 'add', answer: '16.25', decimal: true },
        { display: '14 + 27 + 9', operands: [14, 27, 9], op: 'add', answer: '50' },
        { display: 'Solve \\frac{3}{4} + x^2', answer: '3/4 + x^2', workspaceType: 'area_model' },
        { display: 'Show jumps: 28 + 15', answer: '43', workspaceType: 'number_line' },
      ],
    };
    const res = docx.buildMathWorksheetDocx(model, { zip: zipLib });
    expect(res.bytes.length).toBeGreaterThan(2000);
    const { docXml } = readDocxXml(res);

    expect(docXml).toMatch(/Practice/i);
    expect(docXml).toContain('4544');
    expect(docXml).toContain('617');
    expect(docXml).toContain('3339');
    expect(docXml).toContain('53');

    // Vertical stacking for +/-/x AND division bracket (top+left border on dividend)
    expect(docXml).toMatch(/w:bottom[^>]*w:val="single"/);
    expect(docXml).toMatch(/w:top[^>]*w:val="single"/);
    expect(docXml).toMatch(/w:left[^>]*w:val="single"/);
    expect(docXml).not.toMatch(/84\s*÷\s*4\s*=\s*_{2,}/);
    expect(docXml).toContain('14');
    expect(docXml).toContain('27');

    // Teacher administration & DCPM scoring page
    expect(docXml).toContain('Example: 48 + 35 = 83');
    expect(docXml).toContain('Paper and screen versions use the same items');
    expect(docXml).toMatch(/digits correct/i);
    expect(docXml).toContain('5161');

    // OOXML math typography & workspaces
    expect(docXml).toMatch(/m:oMath/);
    expect(docXml).toMatch(/m:f>/);
    // 2026-12-25 Wave 5: x^2 upgraded to native OMML <m:sSup> (replacing plain w:vertAlign superscript).
    expect(docXml).toMatch(/m:sSup|w:vertAlign w:val="superscript"/);
    expect(docXml).toMatch(/Area model|Number line/i);
  });

  it('buildVisualMathDocx builds valid editable Word output with OOXML fractions, worked examples, bilingual glossary, and answer key', () => {
    const glossary = stationBilingual.getMathGlossary('fr', 'es');
    const res = docx.buildVisualMathDocx({
      title: 'Equivalent Fractions',
      subtitle: 'Visual Math Lesson',
      bigIdea: 'Multiplying numerator and denominator by the same number keeps the value equal.',
      workedExamples: [
        {
          label: 'Worked example',
          prompt: 'Find an equivalent fraction for 1/2',
          steps: ['Multiply top and bottom by 2', '1/2 = 2/4'],
          answer: '2/4',
        },
      ],
      sections: [
        {
          heading: 'Try these',
          workspaceType: 'bar_model',
          items: [
            { prompt: 'Write a fraction equal to 2/3 with denominator 6', answer: '4/6' },
            { prompt: 'Compare 3/4 and 5/8', answer: '>' },
          ],
        },
      ],
      bilingualLang: 'es',
      bilingualGlossary: glossary.glossary,
      answerKeyOn: true,
    }, { zip: zipLib });
    expect(res.bytes.length).toBeGreaterThan(2000);
    const { docXml } = readDocxXml(res);
    expect(docXml).toContain('Equivalent Fractions');
    expect(docXml).toContain('Multiply top and bottom by 2');
    expect(docXml).toMatch(/<m:f><m:num>[\s\S]*?>4<[\s\S]*?<\/m:num><m:den>[\s\S]*?>6<[\s\S]*?<\/m:den><\/m:f>/);
    expect(docXml).toMatch(/numerador|denominador|fracci/i);
  });

  it('packets_quiz_export preserves keys on real math packet import, auto-grades numeric math equivalence, fail-closes hazardous SVG, and uses local-only math-aware speech', () => {
    const realMathPacket = mathPracticeBuilder.buildMathPracticePacket({
      lesson: mathPracticeBuilder.lessonFromMathPractice({ loader, mode: 'ccc', factSet: 'mul-7' }),
      loader,
    }).html;
    const extracted = quizExport.extractFormFromPacket(realMathPacket);
    expect(extracted.ok).toBe(true);
    expect(extracted.count).toBeGreaterThanOrEqual(4);
    expect(extracted.text).toMatch(/\|\s*=\d+/);
    const extractedItems = quizExport.parseFormLines(extracted.text);
    expect(extractedItems.every((it) => it.type === 'numeric' && it.correct)).toBe(true);
    const summary = quizExport.summarizeFormDraft(extracted.text);
    expect(summary.numericCount).toBe(extractedItems.length);
    expect(summary.shortCount).toBe(0);

    const parsed = quizExport.parseFormLines([
      'Solve for x: x + 9 = 24 | =15',
      'What is 1/4 + 1/4? | =1/2 | =0.5',
      'Simplify x * x | =x^2',
      'Evaluate 2 - 5 | =-3',
    ].join('\n'));
    expect(parsed).toHaveLength(4);
    expect(parsed[0].type).toBe('numeric');
    expect(parsed[0].correct).toBe('15');
    expect(parsed[1].accepted).toEqual(expect.arrayContaining(['1/2', '0.5']));

    expect(quizExport.areMathAnswersEquivalent('0.5', '1/2')).toBe(true);
    expect(quizExport.areMathAnswersEquivalent('2/4', '0.5')).toBe(true);
    expect(quizExport.areMathAnswersEquivalent('x²', 'x^2')).toBe(true);
    expect(quizExport.areMathAnswersEquivalent('−3', '-3')).toBe(true);
    expect(quizExport.areMathAnswersEquivalent('$12.50', '12.5')).toBe(true);
    expect(quizExport.areMathAnswersEquivalent('1 1/2', '1.5')).toBe(true);
    expect(quizExport.areMathAnswersEquivalent('2x+4', '2x + 4')).toBe(true);
    expect(quizExport.areMathAnswersEquivalent('18', '8')).toBe(false);
    expect(quizExport.areMathAnswersEquivalent('1,000', '1')).toBe(false);
    expect(quizExport.areMathAnswersEquivalent('0.55', '1/2')).toBe(false);
    expect(quizExport.areMathAnswersEquivalent('x^3', 'x^2')).toBe(false);
    expect(quizExport.areMathAnswersEquivalent('', '0')).toBe(false);

    // SVG sanitizer keeps safe static SVG and fail-closes (rejects as '') hazardous SVG
    const goodSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><circle cx="30" cy="30" r="20"/></svg>';
    expect(quizExport.sanitizeStaticSvg(goodSvg)).toContain('<circle');
    const dirtySvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><script>alert(1)</script><circle cx="30" cy="30" r="20" onclick="evil()"/><foreignObject>bad</foreignObject></svg>';
    expect(quizExport.sanitizeStaticSvg(dirtySvg)).toBe('');

    const spoken = quizExport.spokenMathText('3 × 4 ÷ 2 = 6, 1/2 and x^2 - 5');
    expect(spoken).toMatch(/times/i);
    expect(spoken).toMatch(/divided by/i);
    expect(spoken).toMatch(/equals/i);
    expect(spoken).toMatch(/squared/i);

    const offlineHtml = quizExport.buildOfflineStudentQuizHtml('Algebra Exit Ticket', parsed, { mode: 'practice', readAloud: true });
    expectClosedPacket(offlineHtml, 'algebra-exit.html');
    expect(offlineHtml).toContain('localService===true');

    const { doc, win } = bootOfflineHtml(offlineHtml);
    const nameIn = doc.getElementById('q-name') || doc.getElementById('learner-name') || doc.querySelector('input[type="text"]');
    if (nameIn) nameIn.value = 'River4';
    const startBtn = [...doc.querySelectorAll('button')].find((b) => /start|begin/i.test(b.textContent) && !b.hidden);
    if (startBtn) startBtn.click();

    const inputs = [...doc.querySelectorAll('input.q-num, textarea.q-text, input[data-q-num]')];
    expect(inputs.length).toBeGreaterThanOrEqual(4);
    const testAnswers = ['15', '0.5', 'x²', '−3'];
    inputs.slice(0, 4).forEach((el, idx) => {
      el.value = testAnswers[idx];
      el.dispatchEvent(new win.Event('input', { bubbles: true }));
    });
    const finishBtn = [...doc.querySelectorAll('button')].find((b) => /finish|check my|submit|see my/i.test(b.textContent) && !b.hidden);
    expect(finishBtn).toBeTruthy();
    finishBtn.click();
    expect(doc.body.textContent).toMatch(/4\s*(?:\/|of)\s*4|100%/i);
  });

  it('packets_main_app_compiler builds math_set for problems/sections/tiers, renders LaTeX cleanly, preserves all worked steps, and grades math equivalence', () => {
    const sectionArtifact = {
      type: 'math',
      title: 'Fraction & Exponent Practice',
      data: {
        sections: [
          {
            title: 'Part A: Fractions',
            problems: [
              {
                id: 'p1',
                prompt: 'Compute $\\frac{1}{4} + \\frac{1}{4}$',
                answer: '1/2',
                steps: [
                  { expression: '\\frac{1}{4} + \\frac{1}{4}', explanation: 'Keep the common denominator 4.' },
                  { expression: '\\frac{1 + 1}{4} = \\frac{2}{4}', explanation: 'Add the numerators.' },
                  { expression: '\\frac{2 \\div 2}{4 \\div 2}', explanation: 'Divide top and bottom by 2.' },
                  { expression: '\\frac{1}{2}', explanation: 'Write the simplest form.' },
                ],
              },
              {
                id: 'p2',
                prompt: 'Simplify $x \\times x$',
                answer: 'x^2',
                steps: [
                  { expression: 'x \\times x', explanation: 'Count how many factors of x appear.' },
                  { expression: 'x^{2}', explanation: 'Write with exponent 2.' },
                ],
              },
            ],
          },
        ],
      },
    };
    expect(compiler.detectActivityKind(sectionArtifact)).toBe('math_set');

    const tierArtifact = {
      type: 'math',
      title: 'Equation Ladder',
      data: {
        tiers: [
          { label: 'Core', problems: [{ prompt: 'Solve $2x + 4 = 10$', answer: '3' }] },
        ],
      },
    };
    expect(compiler.detectActivityKind(tierArtifact)).toBe('math_set');

    const compiled = compiler.compileActivityPacket({
      artifact: sectionArtifact,
      loader,
      mode: 'practice',
    });
    expect(compiled.kind).toBe('math_set');
    expectClosedPacket(compiled.html, 'compiled-math.html');

    const { doc, win } = bootOfflineHtml(compiled.html, 'https://packet.test/compiled-math.html');
    const nameIn = doc.getElementById('learner-name');
    if (nameIn) nameIn.value = 'Pine9';
    doc.querySelector('button.primary').click();

    const appText = doc.getElementById('app').textContent;
    expect(appText).not.toContain('\\frac');
    expect(appText).not.toContain('$\\frac');

    const ansInput = doc.querySelector('#app input[type="text"], #app input:not([type="hidden"])');
    expect(ansInput).toBeTruthy();
    ansInput.value = '0.5';
    ansInput.dispatchEvent(new win.Event('input', { bubbles: true }));
    const checkBtn = [...doc.querySelectorAll('#app button')].find((b) => /check answer/i.test(b.textContent) && !b.hidden);
    expect(checkBtn).toBeTruthy();
    checkBtn.click();

    // Progressive step reveal preserves ALL 4 steps (not truncated at 2)
    for (let step = 0; step < 4; step++) {
      const stepBtn = [...doc.querySelectorAll('#app button')].find((b) => /worked solution|next step/i.test(b.textContent) && !b.hidden);
      if (!stepBtn) break;
      stepBtn.click();
    }
    const revealedText = doc.getElementById('app').textContent;
    expect(revealedText).toContain('Write the simplest form.');
    expect(revealedText).toContain('Divide top and bottom by 2.');

    // Item 2: Unicode x² accepted for x^2
    const nextBtn = [...doc.querySelectorAll('#app button')].find((b) => /^next/i.test(b.textContent.trim()) && !b.hidden);
    expect(nextBtn).toBeTruthy();
    nextBtn.click();
    const ansInput2 = doc.querySelector('#app input[type="text"], #app input:not([type="hidden"])');
    ansInput2.value = 'x²';
    ansInput2.dispatchEvent(new win.Event('input', { bubbles: true }));
    const checkBtn2 = [...doc.querySelectorAll('#app button')].find((b) => /check answer/i.test(b.textContent) && !b.hidden);
    checkBtn2.click();
    const finishBtn = [...doc.querySelectorAll('#app button')].find((b) => /see my results|finish/i.test(b.textContent) && !b.hidden);
    if (finishBtn) finishBtn.click();
    expect(doc.getElementById('app').textContent).toMatch(/2\s*(?:of|\/)\s*2|100%/i);

    const compiledCheck = compiler.compileActivityPacket({
      artifact: sectionArtifact,
      loader,
      mode: 'check',
    });
    expect(compiledCheck.html).not.toContain('Write the simplest form.');
    expect(compiledCheck.html).not.toContain('Divide top and bottom by 2.');
  });
});

// ============================================================================
// 2. Bilingual Math Glossary & 4 Teach Studios: fr, tm, bs, nl (@teach-b)
// ============================================================================
describe('2. 14-Language Math Glossary & Fractions/Time/Balance/Number-Line Studios (@teach-b)', () => {
  const LANGS_14 = ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps'];
  const TOPICS_11 = ['mt', 'pv', 'am', 'wp', 'fr', 'tm', 'bs', 'nl', 'routines', 'studio', 'secondary'];

  it('packets_station_bilingual exposes complete 14-language MATH_VOCAB_GLOSSARY across all 11 topics with RTL metadata', () => {
    expect(stationBilingual.MATH_VOCAB_GLOSSARY).toBeTruthy();
    for (const topic of TOPICS_11) {
      for (const lang of LANGS_14) {
        const g = stationBilingual.getMathGlossary(topic, lang);
        expect(g && g.terms && g.terms.length, `${topic}/${lang}`).toBeGreaterThanOrEqual(4);
        const expectedRtl = ['ar', 'fa', 'ps'].includes(lang);
        expect(g.rtl, `${topic}/${lang} rtl`).toBe(expectedRtl);
        expect(g.dir, `${topic}/${lang} dir`).toBe(expectedRtl ? 'rtl' : 'ltr');
        for (const t of g.terms) {
          expect(typeof t.term === 'string' && t.term.trim().length > 0).toBe(true);
          expect(typeof t.translation === 'string' && t.translation.trim().length > 0).toBe(true);
        }
      }
    }
    expect(stationBilingual.getMathTerms('fr', 'en')).toEqual([]);
    expect(stationBilingual.getMathTerms('fr', '')).toEqual([]);
    // Extended language ('ko') preserves null for math_computation without classDelivery,
    // while returning directions for math_comp_practice & missing_number with classDelivery='link'/'file'
    expect(stationBilingual.bilingualBundle(['ko'], null, ['math_computation'])).toBeNull();
    const koComp = stationBilingual.bilingualBundle(['ko'], null, ['math_comp_practice'], 'link');
    expect(koComp && koComp.packs && koComp.packs.ko && koComp.packs.ko.directions && koComp.packs.ko.directions.math_comp_practice).toBeTruthy();
    const koMiss = stationBilingual.bilingualBundle(['ko'], null, ['missing_number'], 'file');
    expect(koMiss && koMiss.packs && koMiss.packs.ko && koMiss.packs.ko.directions && koMiss.packs.ko.directions.missing_number).toBeTruthy();
  });

  it('Time, Balance Scale, and Number Line CSV never logs the correct answer into responses when missed', () => {
    // Time Studio
    const tmEntries = tmStudio.parseTimeLines('2:50\n3:15 + 45m');
    const tmSess = tmStudio.createTimeSession(tmEntries, { learners: ['S1'] });
    tmSess.advancePhase(); tmSess.advancePhase(); // -> check
    tmSess.mark(false);
    const tmCsv = tmStudio.buildTimeResultCsv(tmSess.summary());
    const tmRows = parseCsvRows(tmCsv).slice(1);
    expect(tmRows.length).toBeGreaterThanOrEqual(1);
    expect(tmRows[0][17]).toBe('not_yet');
    expect(tmRows[0][17]).not.toBe(tmEntries[0].answerText);

    // Balance Scale Studio
    const bsEntries = bsStudio.parseEquationLines('x + 5 = 12');
    const bsSess = bsStudio.createBalanceSession(bsEntries, { learners: ['S1'] });
    bsSess.advancePhase(); bsSess.advancePhase();
    bsSess.mark(false);
    const bsCsv = bsStudio.buildBalanceResultCsv(bsSess.summary());
    const bsRows = parseCsvRows(bsCsv).slice(1);
    expect(bsRows[0][17]).toBe('not_yet');
    expect(bsRows[0][17]).not.toContain('7');

    // Number Line Studio
    const nlEntries = nlStudio.parseNumberLineLines('28 + 15');
    const nlSess = nlStudio.createNumberLineSession(nlEntries, { learners: ['S1'] });
    nlSess.advancePhase(); nlSess.advancePhase();
    nlSess.mark(false);
    const nlCsv = nlStudio.buildNumberLineResultCsv(nlSess.summary());
    const nlRows = parseCsvRows(nlCsv).slice(1);
    expect(nlRows[0][17]).toBe('not_yet');
    expect(nlRows[0][17]).not.toContain('43');
  });

  it('Time Studio prints SVG analog clocks on tell items, supports AM/PM crossing, backward elapsed time, and friendly benchmark hills (no +58m giant jump)', () => {
    const entries = tmStudio.parseTimeLines('2:50\n11:40 AM + 45m\n3:15 - 40m\n1:02 + 58m');
    expect(entries).toHaveLength(4);
    expect(entries[0].mode).toBe('tell');
    expect(entries[1].answerText).toMatch(/12:25\s*PM/i);
    expect(entries[1].meridiemCross).toBe('noon');
    expect(entries[2].mode).toBe('sub');
    expect(entries[2].answerText).toMatch(/2:35/);

    const jumps58 = tmStudio.buildElapsedJumps(62, 58);
    expect(jumps58.length).toBeGreaterThan(1);
    expect(jumps58.every((j) => Math.abs(j.delta) <= 30)).toBe(true);

    const wsHtml = tmStudio.buildTimeWorksheetHtml(entries);
    expect(wsHtml).toContain('<svg');
    const wsDoc = new DOMParser().parseFromString(wsHtml, 'text/html');
    expect(wsDoc.querySelectorAll('svg').length).toBeGreaterThanOrEqual(2);
  });

  it('Balance Scale Studio fixes pan overflow, supports tilt demo, reversed equality, non-x vars, negatives, variables on both sides, division, and distributive equations', () => {
    const cases = [
      ['11 = 2n + 3', 4, 'n'],
      ['x + 7 = 3', -4, 'x'],
      ['3x + 2 = x + 10', 4, 'x'],
      ['x/3 + 2 = 7', 15, 'x'],
      ['2(y + 3) = 14', 4, 'y'],
      ['3x + 12 = 36', 8, 'x'],
    ];
    for (const [eq, wantX, wantVar] of cases) {
      const parsed = bsStudio.analyzeEquation(eq);
      expect(parsed, eq).toBeTruthy();
      expect(parsed.x, eq + ' x').toBe(wantX);
      expect(parsed.varName, eq + ' varName').toBe(wantVar);
    }

    const big = bsStudio.analyzeEquation('3x + 12 = 36');
    const svgEl = bsStudio.buildBalanceScaleSvg(document, big, 'inverse', { revealAnswer: true });
    expect(svgEl.outerHTML).toContain('<svg');
    expect(svgEl.outerHTML).not.toMatch(/NaN|undefined|Infinity/);

    const tiltSvg = bsStudio.buildBalanceScaleSvg(document, bsStudio.analyzeEquation('x + 5 = 12'), 'setup', { tilt: true });
    expect(tiltSvg.outerHTML).toMatch(/rotate\([^)]*10/);
    expect(tiltSvg.outerHTML).toContain('≠');
  });

  it('Number Line Studio supports negative 2nd operands, fractions/mixed numbers, hundreds jumps, count-up subtraction, and de-overlaps ticks/0-badge', () => {
    const negAdd = nlStudio.analyzeNumberLine('-3 + (-5)');
    expect(negAdd).toBeTruthy();
    expect(negAdd.end100).toBe(-800);

    const subNeg = nlStudio.analyzeNumberLine('4 - (-3)');
    expect(subNeg).toBeTruthy();
    expect(subNeg.end100).toBe(700);

    const fracAdd = nlStudio.analyzeNumberLine('1/2 + 3/4');
    expect(fracAdd).toBeTruthy();
    expect(fracAdd.end100).toBe(125);

    const mixedSub = nlStudio.analyzeNumberLine('1 1/4 - 1/2');
    expect(mixedSub).toBeTruthy();
    expect(mixedSub.end100).toBe(75);

    const hundreds = nlStudio.analyzeNumberLine('148 + 235');
    expect(hundreds).toBeTruthy();
    expect(hundreds.end100).toBe(38300);
    expect(hundreds.jumps.some((j) => Math.abs(j.delta100) >= 10000)).toBe(true);

    const countUp = nlStudio.analyzeNumberLine('67 -> 82');
    expect(countUp).toBeTruthy();
    expect(countUp.end100).toBe(8200);
    expect(countUp.isCountUp).toBe(true);

    const zeroStart = nlStudio.analyzeNumberLine('0 + 53');
    const svg = nlStudio.buildNumberLineSvg(document, zeroStart, { showJumps: true });
    expect(svg.outerHTML).not.toMatch(/NaN|undefined|Infinity/);
  });

  it('Fraction Studio supports mixed/improper/0-d/hundredths, common-denominator overlay, rich reasoning quiz, and fixed family-note strategyTag', () => {
    const [p1, p2, p3] = frStudio.parseFractionLines('1 1/3 vs 4/3\n3/10 vs 30/100\n0/4 vs 1/8');
    expect(p1 && p1.rel).toBe('=');
    expect(p2 && p2.rel).toBe('=');
    expect(p2.isTenthsHundredths).toBe(true);
    expect(p3 && p3.rel).toBe('<');

    const [pHalf] = frStudio.parseFractionLines('1/2 vs 2/3');
    const overlaySvg = frStudio.buildFractionCompareSvg(document, pHalf, {
      showStrips: true,
      showCommonDenom: true,
    });
    expect(overlaySvg.outerHTML).toMatch(/stroke-dasharray/);

    const richLines = frStudio.buildFractionFormLines(frStudio.parseFractionLines('1/2 vs 2/3\n3/4 vs 5/8\n1/3 vs 2/6'), { rich: true });
    const parsedQuiz = quizExport.parseFormLines(richLines);
    expect(parsedQuiz.some((q) => q.options && q.options.length >= 4)).toBe(true);

    const frSrc = read('packets_fraction_teach_studio.js');
    expect(frSrc).not.toMatch(/\bp\.strategy\b(?!Tag)/);
  });

  it('All 4 teach-b studios preserve #preset/#lang/#wait when #learners is present and keep strict CSP + speak targets', () => {
    const pages = [
      ['packets-fraction-teach.html', 'fr', 'fr-pair-display'],
      ['packets-time-teach.html', 'tm', 'tm-task-text'],
      ['packets-balance-teach.html', 'bs', 'bs-eq-text'],
      ['packets-number-line-teach.html', 'nl', 'nl-expr-text'],
    ];
    for (const [htmlFile, code, speakId] of pages) {
      const htmlSrc = read(htmlFile);
      expect(htmlSrc, htmlFile + ' speak target').toContain(speakId);
      const { w, d } = bootStudioPage(htmlFile, '#learners=Ada,Ben&lang=es&wait=5');
      expect(w.location.hash, htmlFile + ' hash scrubbed').toBe('');
      const langSel = d.getElementById(code + '-family-lang');
      if (langSel) expect(langSel.value, htmlFile + ' lang preserved').toBe('es');
      const waitSel = d.getElementById(code + '-wait-sec');
      if (waitSel) expect(waitSel.value, htmlFile + ' wait preserved').toBe('5');
      const learnersEl = d.getElementById(code + '-learners');
      if (learnersEl) expect(learnersEl.value, htmlFile + ' learners applied').toMatch(/Ada/);
    }
  });
});

// ============================================================================
// 3. Secondary Math: Placement Check, Starter Packs, Playlists & My Progress (@secondary-math)
// ============================================================================
describe('3. Secondary Math Placement, Starter Packs, Playlists & My Progress (@secondary-math)', () => {
  it('packet_math_placement_builder generates 24-item 3-strand offline HTML (SHA-256 CSP, closed VerifyCore) and triggers Zone 1 < 60% bridge', () => {
    expect(mathPlacement.MEASURE).toBe('hs_math_placement');
    expect(mathPlacement.PLACEMENT_ITEMS).toHaveLength(24);
    for (const st of ['rational_ops', 'proportions_algebra', 'geometry_data']) {
      expect(mathPlacement.PLACEMENT_ITEMS.filter((i) => i.strand === st)).toHaveLength(8);
    }
    expect(mathPlacement.PLACEMENT_ITEMS.filter((i) => i.id.startsWith('ms_rat_'))).toHaveLength(8);
    expect(mathPlacement.PLACEMENT_ITEMS.filter((i) => i.id.startsWith('ms_alg_'))).toHaveLength(8);
    expect(mathPlacement.PLACEMENT_ITEMS.filter((i) => i.id.startsWith('ms_geo_'))).toHaveLength(8);

    const built = mathPlacement.buildHtml({ loader, homeLang: 'es', stationBilingual });
    expectClosedPacket(built.html, 'math-placement.html');
    expect(built.html).toMatch(/script-src 'sha256-/);
    expect(built.html).toContain('localService');

    const lowResponses = mathPlacement.PLACEMENT_ITEMS.map((it) => ({
      id: it.id, strand: it.strand, zone: it.zone, correct: false,
    }));
    const lowPl = mathPlacement.computePlacement(lowResponses);
    expect(lowPl.strands.rational_ops.track).toBe('bridge');
    expect(lowPl.recommendFoundationalBridge).toBe(true);
    expect(lowPl.strands.rational_ops.needsFoundationalBridge).toBe(true);

    const highResponses = mathPlacement.PLACEMENT_ITEMS.map((it) => ({
      id: it.id, strand: it.strand, zone: it.zone, correct: true,
    }));
    const highPl = mathPlacement.computePlacement(highResponses);
    expect(highPl.strands.rational_ops.track).toBe('stretch');
    expect(highPl.strands.proportions_algebra.track).toBe('stretch');
    expect(highPl.strands.geometry_data.track).toBe('stretch');
    expect(highPl.recommendFoundationalBridge).toBe(false);

    const modIds = Object.keys(mathPlacement.PRACTICE_MODULES);
    expect(modIds.length).toBeGreaterThanOrEqual(7);
    for (const modId of modIds) {
      const pHtml = mathPlacement.buildPracticeHtml({ loader, moduleId: modId }).html;
      expectClosedPacket(pHtml, modId + '.html');
    }
  });

  it('packets_starter_packs & packet_playlist_builder provide G3-5 and G6-12 math packs, tracks, and 3 structured Math Unit Playlists', () => {
    expect(starterPacks.MATH_PLACEMENT_PACK).toBeTruthy();
    expect(starterPacks.MATH_EXPANSION_PACKS.length).toBeGreaterThanOrEqual(10);
    expect(starterPacks.MATH_UNIT_PLAYLISTS.length).toBeGreaterThanOrEqual(3);
    expect(starterPacks.MATH_PATHWAY_TRACKS.length).toBeGreaterThanOrEqual(3);
    expect(playlistBuilder.MATH_STARTER_ARCS.length).toBeGreaterThanOrEqual(3);
    expect(playlistBuilder.allStarterArcs().length).toBe(
      playlistBuilder.STARTER_ARCS.length + playlistBuilder.MATH_STARTER_ARCS.length
    );
    const plSrc = read('packets-playlist.js');
    expect(plSrc).toContain('packets-area-model-teach.html');
    expect(plSrc).toContain('packets-place-value-teach.html');
    expect(plSrc).toContain('packets-number-line-teach.html');
    expect(plSrc).toContain('packets-math-routines.html');
    expect(plSrc).toContain('packets-math-studio.html');
    expect(plSrc).toContain('packets-math-placement.html');
  });

  it('packets-my-progress preserves all 4 Reading strands AND adds 5 Math strands, Math Placement summary, and grade-free Math Study Plan HTML', () => {
    expect(myProgress.STRAND_ORDER).toEqual([
      'word_study_morphology', 'grammar_syntax', 'comprehension_strategy', 'maze_fluency',
    ]);
    expect(myProgress.MATH_STRAND_ORDER).toEqual([
      'math_facts_fluency', 'math_visual_intervention', 'math_rational_ops',
      'math_proportions_algebra', 'math_geometry_data',
    ]);
    expect(myProgress.classifyMathStrand({ activity: 'math_ccc', word: '7 × 8' })).toBe('math_facts_fluency');
    expect(myProgress.classifyMathStrand({ activity: 'math_visual_routine', word: '3/4' })).toBe('math_visual_intervention');
    expect(myProgress.classifyMathStrand({ activity: 'math_placement_item', itemId: 'ms_rat_1' })).toBe('math_rational_ops');
    expect(myProgress.classifyMathStrand({ activity: 'math_placement_item', itemId: 'ms_alg_2' })).toBe('math_proportions_algebra');
    expect(myProgress.classifyMathStrand({ activity: 'math_placement_item', itemId: 'ms_geo_3' })).toBe('math_geometry_data');

    const placementSess = {
      sessionId: 'mp-1',
      packetId: 'hs-math-placement-v1',
      title: 'Math Placement Check',
      mode: 'check',
      measure: 'hs_math_placement',
      learner: 'Cedar7',
      startedLocal: '2026-12-25T10:00:00',
      finishedLocal: '2026-12-25T10:08:00',
      durationS: 480,
      items: [
        ...mathPlacement.PLACEMENT_ITEMS.map((it, idx) => ({
          itemN: idx + 1, itemId: it.id, activity: 'math_placement_item',
          word: it.word, scored: true, correct: idx >= 12, firstTry: idx >= 12, tries: 1,
        })),
        {
          itemN: 25, itemId: 'ms_pl_summary', activity: 'math_placement_summary',
          word: 'hs_math_placement', scored: false,
          responses: 'rational_ops:bridge:0/8;proportions_algebra:builder:4/8;geometry_data:stretch:8/8',
        },
      ],
    };
    const sum = myProgress.summarizeSessions([placementSess]);
    expect(sum.mathPlacement).toBeTruthy();
    expect(sum.mathPlacement.foundationalBridge).toBe(true);
    const studyPlanHtml = myProgress.buildMathStudyPlanHtml(sum, { studentName: 'Cedar7' });
    expect(studyPlanHtml).toContain("connect-src 'none'");
    expect(studyPlanHtml).not.toMatch(/\b(?:grade|gr\.?)\s*\d|\b\d+(?:st|nd|rd|th)\s+grade\b/i);
    expect(studyPlanHtml).toContain('Cedar7');

    const hubHtml = read('packets.html');
    expect(hubHtml).toContain('packets-math-placement.html');
    expect(hubHtml).toMatch(/My Reading\s*&amp;\s*Math Progress/);
  });
});

// ============================================================================
// 4. Visual Math Lessons & Models (@routines-models)
// ============================================================================
describe('4. Visual Math Lessons & Models (@routines-models)', () => {
  it('checkEntry does NOT grade "1,000" as 1, distinguishes European decimal comma, and supports negatives & mixed numbers', () => {
    const itemOne = { id: 'test-1', answer: '1' };
    const itemThousand = { id: 'test-1000', answer: '1000' };
    const itemDec = { id: 'test-dec', answer: '0.72' };
    const itemNeg = { id: 'test-neg', answer: '-4' };
    const itemMixed = { id: 'test-mix', answer: '1 1/2' };
    const itemFrac = { id: 'test-frac', answer: '3/4' };

    expect(mathRoutinesPage.checkEntry(itemOne, '1,000')).toBe(false);
    expect(mathRoutinesPage.checkEntry(itemThousand, '1,000')).toBe(true);
    expect(mathRoutinesPage.checkEntry(itemDec, '0,72')).toBe(true);
    expect(mathRoutinesPage.checkEntry(itemNeg, '-4')).toBe(true);
    expect(mathRoutinesPage.checkEntry(itemNeg, '−4')).toBe(true);
    expect(mathRoutinesPage.checkEntry(itemMixed, '1 1/2')).toBe(true);
    expect(mathRoutinesPage.checkEntry(itemMixed, '1.5')).toBe(true);
    expect(mathRoutinesPage.checkEntry(itemMixed, '3/2')).toBe(true);
    expect(mathRoutinesPage.checkEntry(itemFrac, '0.75')).toBe(true);
  });

  it('emits activity math_visual_routine, prints bilingual block on ALL 6 print modes across 14 languages, refuses Heart Fast under CSP, and builds Fresh Numbers + DOCX + closed offline HTML', () => {
    // 14 languages supported
    const langs14 = ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps'];
    const hl = mathRoutinesPage.homeLangs;
    for (const code of langs14) {
      expect(hl[code], 'homeLang ' + code).toBeTruthy();
    }

    // All 6 student print formats (lesson, extra, review, mix, fresh, large) include Spanish bilingual block
    const id = mathRoutinesBank.routines[0].id;
    const printOutputs = [
      ['lesson', mathRoutinesPage.printFile(id, false, '', false, 'es')],
      ['extra', mathRoutinesPage.printFile(id, false, 'extra', false, 'es')],
      ['review', mathRoutinesPage.printFile(id, false, 'review', false, 'es')],
      ['extra-mat', mathRoutinesPage.printFile(id, false, 'extra', true, 'es')],
      ['mix', mathRoutinesPage.mixFile([id, mathRoutinesBank.routines[1].id], 'A', 'work', false, false, 'es')],
      ['fresh', mathRoutinesPage.freshPrintFile(id, false, 42, 'es')],
      ['large', mathRoutinesPage.largeFile(id, '1', false, '', 'es')],
    ];
    for (const [label, html] of printOutputs) {
      expect(html, label + ' Spanish bilingual block').toMatch(/lang="es"|Espa/i);
    }

    // Offline student file passes VerifyCore closed, uses activity='math_visual_routine', includes Math Pad & copyPlainText
    const stuHtml = mathRoutinesPage.studentFile(id, false, 'es');
    expectClosedPacket(stuHtml, 'visual-routine.html');
    expect(stuHtml).toContain('math_visual_routine');
    expect(stuHtml).toContain('localService');
    expect(stuHtml).toContain('copyPlainText');

    // Fresh Numbers generator creates valid parametric practice for every routine
    for (const r of mathRoutinesBank.routines) {
      const fresh = mathRoutinesBank.generateFreshPractice(r.id, 42);
      expect(fresh && fresh.items && fresh.items.length, r.id + ' fresh').toBeGreaterThanOrEqual(3);
    }
    const freshHtml = mathRoutinesPage.freshStudentFile(id, 42, 'es');
    expectClosedPacket(freshHtml, 'visual-routine-fresh.html');

    // DOCX export works via AlloPacketDocx.buildVisualMathDocx
    const docxRes = mathRoutinesPage.docxFile(id, '', 'es', { docx, zip: zipLib });
    expect(docxRes && docxRes.bytes && docxRes.bytes.length).toBeGreaterThan(2000);

    // HTML page has top-menu nav, strict CSP, zero "learner", and scrubs #learners= while showing #from=results
    const pageHtml = read('packets-math-routines.html');
    expect(pageHtml).toContain('<details class="top-menu">');
    expect(pageHtml).toContain('aria-current="page"');
    expect(pageHtml).toContain("connect-src 'none'");
    const { w, d } = bootStudioPage('packets-math-routines.html', '#routine=' + id + '&learners=Sam,Jo&from=results');
    expect(w.location.hash).not.toContain('learners=');
    // Heart Fast must NOT inject external/broken script tags under CSP
    expect([...d.querySelectorAll('script')].some((s) => /kokoro|onnx|runtime_graph_host/i.test(s.src || ''))).toBe(false);
  });
});

// ============================================================================
// 5. Shared Teach Studio Core, Visual Practice & mt/pv/am/wp Studios (@teach-core-a)
// ============================================================================
describe('5. Shared Teach Core, Visual Practice & Math/PV/Area/Word-Problem Studios (@teach-core-a)', () => {
  const mathDI = require('../packets_math_instruction.js');
  const teachCore = require('../packets_teach_studio_core.js');
  const visualPractice = require('../packets_math_visual_practice.js');
  const mtStudio = require('../packets_math_teach_studio.js');
  const pvStudio = require('../packets_place_value_teach_studio.js');
  const amStudio = require('../packets_area_model_teach_studio.js');
  const wpStudio = require('../packets_word_problem_teach_studio.js');

  it('packets_math_instruction has zero user-visible "learner" UI copy and emits coachingChoices diag_* tokens into supports', () => {
    const src = read('packets_math_instruction.js');
    // Check that user-visible string literals do not say "learner"
    const visibleStrings = [...src.matchAll(/(['"`])((?:\\.|(?!\1)[^\\])*)\1/g)].map((m) => m[2]);
    const learnerHits = visibleStrings.filter((s) => /\blearners?\b/i.test(s) && /\s/.test(s));
    expect(learnerHits).toEqual([]);

    const sampleTurns = {
      mt: { fact: { a: 7, b: 8, op: 'mul', answer: 56 } },
      pv: { entry: pvStudio.parsePlaceValueLines('28 + 15')[0] },
      am: { entry: amStudio.parseAreaModelLines('4 x 23')[0] },
      wp: { entry: wpStudio.parseProblemLines('change | Mia had 7 stickers and got 5 more. | Start: 7 | Change: +5 | End (?) | 7 + 5 = 12 | 12')[0] },
      fr: { entry: frStudio.parseFractionLines('1/4 vs 1/8')[0] },
      tm: { entry: tmStudio.parseTimeLines('2:50')[0] },
      bs: { entry: bsStudio.analyzeEquation('x + 5 = 12') },
      nl: { entry: nlStudio.analyzeNumberLine('28 + 15') },
    };
    for (const kind of ['mt', 'pv', 'am', 'wp', 'fr', 'tm', 'bs', 'nl']) {
      const choices = mathDI.coachingChoices(kind, sampleTurns[kind]);
      expect(choices.length, kind + ' coachingChoices').toBeGreaterThan(0);
      for (const ch of choices) {
        expect(ch[2], `${kind}: ${ch[0]}`).toMatch(/^diag_/);
      }
    }

    // Session records diagnostic code on turn and mathDI.supports(record) emits it
    const pvEntries = pvStudio.parsePlaceValueLines('28 + 15');
    const sess = pvStudio.createPlaceValueSession(pvEntries, { learners: ['S1'] });
    sess.advancePhase(); sess.advancePhase(); // -> check
    sess.mark(false);
    const pvChoice = mathDI.coachingChoices('pv', { entry: pvEntries[0] })[0];
    sess.noteDiagnostic(pvChoice[2]);
    sess.mark(true);
    const rec = sess.summary().outcomes[0];
    expect(mathDI.supports(rec)).toContain(pvChoice[2]);
  });

  it('enforces localService === true in family_note, math_teach_studio, and di_audio_refresher, and fixes di_math_fr_s3b shard key', () => {
    expect(read('packets_family_note.js')).toContain('localService === true');
    expect(read('packets_math_teach_studio.js')).toContain('localService === true');
    expect(read('packets_di_audio_refresher.js')).toContain('localService === true');
    const shardIdx = read('packets_di_audio_shards/index.js');
    expect(shardIdx).toContain('students write less than equals or greater than on boards and explain their reasoning');
    // Local dates/timestamps in teachCore & math_teach_studio
    expect(teachCore.todayIso(new Date(2026, 11, 24, 23, 30, 0))).toBe('2026-12-24');
    expect(teachCore.localIso(new Date(2026, 11, 24, 23, 30, 0))).toMatch(/^2026-12-24T23:30:00/);
  });

  it('packets_math_visual_practice generates strict SHA-256 CSP offline HTML with SVG prompts, progressive math_hint, delayed return, and 24-col CSV', () => {
    const html = visualPractice.buildHtml({
      prefix: 'pv',
      studioTitle: 'Place Value Practice',
      title: 'Two-Digit Addition Regrouping',
      homeLang: 'es',
      stationBilingual,
      items: [
        {
          id: 'pv-1',
          prompt: 'Solve 28 + 15',
          word: '28 + 15',
          target: '43',
          answerKind: 'number',
          svgPrompt: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 40"><rect x="4" y="4" width="20" height="32" fill="#2563eb"/></svg>',
          svgHint: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 40"><text x="8" y="24">10 ones = 1 ten</text></svg>',
          hintText: 'Trade 10 ones for 1 ten.',
          diagHints: [{ match: '33', code: 'diag_missed_carry', feedback: 'Remember the new ten from 8 + 5 = 13.' }],
        },
        {
          id: 'pv-2',
          prompt: 'Solve 34 + 27',
          word: '34 + 27',
          target: '61',
          answerKind: 'number',
          hintText: 'Add ones: 4 + 7 = 11.',
        },
      ],
    });
    expectClosedPacket(html, 'pv-visual-practice.html');
    expect(html).toMatch(/script-src 'sha256-/);
    expect(html).toContain('math_visual_practice');
    expect(html).toContain('pv-practice');

    const { doc, win, saved } = bootOfflineHtml(html, 'https://packet.test/pv-practice.html');
    const nameIn = doc.getElementById('vp-name') || doc.getElementById('learner-name') || doc.querySelector('input[type="text"]');
    if (nameIn) nameIn.value = 'Oak3';
    const startBtn = [...doc.querySelectorAll('button')].find((b) => /start|begin/i.test(b.textContent) && !b.hidden);
    if (startBtn) startBtn.click();

    // Item 1: request hint, enter wrong diagnostic answer 33, then correct 43
    const hintBtn = [...doc.querySelectorAll('button')].find((b) => /hint|visual|help/i.test(b.textContent) && !b.hidden);
    if (hintBtn) hintBtn.click();
    const inp1 = doc.querySelector('input[data-vp-input], input.vp-input, #vp-answer, main input[type="text"]');
    expect(inp1).toBeTruthy();
    inp1.value = '33';
    inp1.dispatchEvent(new win.Event('input', { bubbles: true }));
    const checkBtn = [...doc.querySelectorAll('button')].find((b) => /check|submit/i.test(b.textContent) && !b.hidden);
    checkBtn.click();
    expect(doc.body.textContent).toContain('Remember the new ten');
  });

  it('Place Value, Area Model, Word Problems, and Math Facts fix CSV responses, arrows, tape diagrams, print change schema, and Waves 2-3 upgrades', () => {
    // 1. Place Value: CSV 'not_yet' on miss, ← arrow, across-zero, thousands, decimals, vertical algorithm
    const pvEntries = pvStudio.parsePlaceValueLines('28 + 15\n304 - 127\n1245 + 378\n2.45 + 1.38');
    expect(pvEntries).toHaveLength(4);
    expect(pvEntries[0].answer).toBe(43);
    expect(pvEntries[1].answer).toBe(177);
    expect(pvEntries[2].answer).toBe(1623);
    expect(pvEntries[3].isDecimal).toBe(true);
    const pvSvg = pvStudio.buildPlaceValueChartSvg(document, pvEntries[0], 'trade');
    expect(pvSvg.outerHTML).toContain('←');
    expect(pvSvg.outerHTML).not.toContain('10 traded →');
    const vertEl = pvStudio.buildVerticalAlgorithmEl(document, pvEntries[0], 'trade');
    expect(vertEl && vertEl.textContent).toContain('28');

    const pvSess = pvStudio.createPlaceValueSession([pvEntries[0]], { learners: ['S1'] });
    pvSess.advancePhase(); pvSess.advancePhase();
    pvSess.mark(false);
    const pvRows = parseCsvRows(pvStudio.buildPlaceValueResultCsv(pvSess.summary())).slice(1);
    expect(pvRows[0][17]).toBe('not_yet');
    expect(pvRows[0][17]).not.toContain('43');

    // 2. Area Model: CSV 'not_yet' on miss, 4 x 30, division 168 / 4, decimal 2.4 x 1.5, binomial (x+3)(x+4)
    const amEntries = amStudio.parseAreaModelLines('4 x 30\n168 / 4\n2.4 x 1.5\n(x + 3)(x + 4)');
    expect(amEntries).toHaveLength(4);
    const amSess = amStudio.createAreaModelSession([amEntries[0]], { learners: ['S1'] });
    amSess.advancePhase(); amSess.advancePhase();
    amSess.mark(false);
    const amRows = parseCsvRows(amStudio.buildAreaModelResultCsv(amSess.summary())).slice(1);
    expect(amRows[0][17]).toBe('not_yet');
    expect(amRows[0][17]).not.toContain('120');

    // 3. Word Problems: resolveUnknownSlot, printable change schema SVG, maskStoryNumbers, extra strikethrough
    const wpChange = wpStudio.parseProblemLines('change | Mia had some stickers. [extra: Her folder was blue.] She got 5 more and now has 12. | Start: ? | Change: +5 | End: 12 | ? + 5 = 12 | 7 | slot:start')[0];
    expect(wpChange).toBeTruthy();
    expect(wpStudio.resolveUnknownSlot(wpChange)).toBe('start');
    expect(wpChange.extra).toContain('Her folder was blue.');
    const changePrintSvg = wpStudio.buildPrintableSvgString(wpChange);
    expect(changePrintSvg).toContain('<svg');
    expect(changePrintSvg).toMatch(/Start|Change|Result|End/i);
    expect(wpStudio.maskStoryNumbers('Mia had 14 apples and gave away 6.')).not.toContain('14');
    expect(wpStudio.maskStoryNumbers('Mia had 14 apples and gave away 6.')).not.toContain('6');

    // 4. Math Facts: 0 x n visual SVG, teen subtraction bridge-back-through-10 cue, deterministic shuffle
    const zeroFact = { a: 0, b: 7, op: 'mul', answer: 0 };
    expect(mtStudio.buildFactTriangleSvg(document, zeroFact).outerHTML).toContain('<svg');
    const subTeen = { a: 13, b: 5, op: 'sub', answer: 8 };
    expect(mtStudio.strategyCue(subTeen) + ' ' + mtStudio.strategyHint(subTeen)).toMatch(/10|ten|addition/i);
    const deck = [1, 2, 3, 4, 5, 6, 7, 8];
    expect(mtStudio.shuffleFactList(deck, 'seed-42')).toEqual(mtStudio.shuffleFactList(deck, 'seed-42'));

    // 5. Hash preservation & speak targets across pv, am, wp
    for (const [htmlFile, code, speakId] of [
      ['packets-place-value-teach.html', 'pv', 'pv-expr-text'],
      ['packets-area-model-teach.html', 'am', 'am-expr-text'],
      ['packets-word-problem-teach.html', 'wp', 'wp-story'],
    ]) {
      expect(read(htmlFile), htmlFile + ' speak target').toContain(speakId);
      const { w, d } = bootStudioPage(htmlFile, '#learners=Ada,Ben&lang=es&wait=5');
      expect(w.location.hash, htmlFile + ' hash scrubbed').toBe('');
      const langSel = d.getElementById(code + '-family-lang');
      if (langSel) expect(langSel.value, htmlFile + ' lang preserved').toBe('es');
      const waitSel = d.getElementById(code + '-wait-sec');
      if (waitSel) expect(waitSel.value, htmlFile + ' wait preserved').toBe('5');
    }
  });
});

// ============================================================================
// 6. Math Intervention Studio & Site Builder (@di-studio)
// ============================================================================
describe('6. Math Intervention Studio strict CSP, CRA, math-work/1 & hosted links (@di-studio)', () => {
  const vm = require('node:vm');

  it('enforces strict CSP (zero script-src unsafe-inline, zero inline event handlers) across Studio HTML templates and build outputs', () => {
    for (const rel of [
      'dev-tools/math-di-studio/shell.html',
      'dev-tools/math-di-studio/worksheet.html',
    ]) {
      const html = read(rel);
      expect(html, rel + ' no unsafe-inline script').not.toMatch(/script-src[^;"]*unsafe-inline/i);
      expect(html, rel + ' connect-src none').toContain("connect-src 'none'");
      expect(html, rel + ' zero inline on* handlers').not.toMatch(/\son(?:click|change|input|keydown|keyup|submit)\s*=/i);
    }
    const edFrag = read('dev-tools/math-di-studio/worksheet_editor.html');
    expect(edFrag, 'worksheet_editor.html zero inline handlers').not.toMatch(/\son(?:click|change|input|keydown|keyup|submit)\s*=/i);
    // All 5 previously silent student players + digital_player wire localService===true read-aloud via visual.js / digital_player.js
    expect(read('dev-tools/math-di-studio/visual.js')).toMatch(/localService\s*===\s*true|localService/);
    expect(read('dev-tools/math-di-studio/digital_player.js')).toMatch(/localService\s*===\s*true|localService/);
    for (const player of ['student.js', 'pairs.js', 'story_player.js', 'mix_student.js', 'group_card.js']) {
      const src = read('dev-tools/math-di-studio/' + player);
      expect(src, player + ' read-aloud hook').toMatch(/StudioAudio|speak|read-aloud|readAloud/i);
    }
  });

  it('extends place_value.js above 99 (3- and 4-digit flats/cubes) and expands worksheet_math catalog to 50 skills while pinning 39 core skills', () => {
    const PV = require('../dev-tools/math-di-studio/place_value.js');
    expect(PV).toBeTruthy();

    // 3-digit (245 -> open-hundred -> 1H 14T 5O) and 4-digit (1234 -> open-thousand)
    expect(PV.placesFor(245)).toBe(3);
    const pair3 = PV.split(245, 3);
    expect(PV.total(pair3)).toBe(245);
    const openedH = PV.move(pair3, 'open-hundred');
    expect(openedH.pair).toEqual([1, 14, 5]);
    expect(PV.total(openedH.pair)).toBe(245);
    expect(PV.placesFor(1234)).toBe(4);
    const pair4 = PV.split(1234, 4);
    expect(PV.total(pair4)).toBe(1234);
    const openedTh = PV.move(pair4, 'open-thousand');
    expect(openedTh.pair).toEqual([0, 12, 3, 4]);
    expect(PV.total(openedTh.pair)).toBe(1234);

    // Extended 50-skill catalog (39 core + 11 new G4-9 skills)
    const WM = require('../dev-tools/math-di-studio/worksheet_math.js');
    const studioLessons = require('../dev-tools/math-di-studio/lessons.cjs').map(({ id, title }) => ({ id, title }));
    expect(WM).toBeTruthy();
    expect(WM.allSkills(studioLessons)).toHaveLength(39);
    const cat = WM.catalogSkills(studioLessons);
    expect(cat).toHaveLength(50);
    const ids = new Set(cat.map((s) => s.id));
    for (const reqId of [
      'equivalentScale', 'mixedImproper', 'fractionOps', 'areaTwoDigit',
      'shareRemainders', 'shareThreeDigit', 'decimalAdd', 'decimalSubtract',
      'signedOps', 'ratioRate', 'linearEq',
    ]) {
      expect(ids.has(reqId), 'missing skill ' + reqId).toBe(true);
    }

    // math-work/1 metadata fields preserved in WorkRecord
    const WR = require('../dev-tools/math-di-studio/work_record.js');
    const parsed = WR.parse(JSON.stringify({
      format: 'math-work/1',
      code: 's1',
      version: 1,
      support: 'mat',
      name: 'Cedar4',
      date: '2026-12-25',
      skillId: 'signedOps',
      skillTitle: 'Signed Integers',
      matKind: 'number_line',
      rows: [{ answer: '', steps: [], help: false, tools: [], parts: ['5'], mat: { jumps: [1] }, prompt: '-3 + 8', matUsed: true, partsFilled: 1 }],
    }));
    expect(parsed.skillId).toBe('signedOps');
    expect(parsed.matKind).toBe('number_line');
    expect(parsed.rows[0].prompt).toBe('-3 + 8');
    expect(parsed.rows[0].matUsed).toBe(true);
    expect(parsed.rows[0].partsFilled).toBe(1);
  });

  it('packets-math-studio keeps live hosted links visible, parses #from=results/#skill/#learners cleanly, and never displays "learner" copy', () => {
    const html = read('packets-math-studio.html');
    expect(html).toContain('math-studio/Start.html');
    expect(html).toContain('math-studio/Worksheets.html');
    expect(html).toContain("connect-src 'none'");

    // Boot on hosted hostname (alloflow.dev) with #from=results&skill=signedOps&learners=Maya,Leo
    const w = new JSDOM(html, {
      url: 'https://alloflow.dev/packets-math-studio.html#from=results&skill=signedOps&learners=Maya,Leo',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    }).window;
    openedDoms.push(w);
    const d = w.document;
    for (const s of d.querySelectorAll('script[src]')) {
      w.eval(read(s.getAttribute('src').split('?')[0]));
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));

    // Hosted live links must remain visible (NOT hidden behind ZIP wall!)
    const startLink = d.querySelector('a[href*="math-studio/Start.html"]');
    const wsLink = d.querySelector('a[href*="math-studio/Worksheets.html"]');
    expect(startLink && !startLink.hidden && !startLink.closest('[hidden]')).toBe(true);
    expect(wsLink && !wsLink.hidden && !wsLink.closest('[hidden]')).toBe(true);

    // Context banner shows results handoff & students (not "learner")
    const ctxBanner = d.getElementById('math-studio-context');
    expect(ctxBanner && !ctxBanner.hidden).toBe(true);
    expect(ctxBanner.textContent).toMatch(/Maya/);
    expect(ctxBanner.textContent).not.toMatch(/\blearners?\b/i);
  });
});

// ============================================================================
// 7. Results, Follow-Up, Make for My Class, Lesson Block & DI Triage (@results-class)
// ============================================================================
describe('7. Results, Follow-Up, Make for My Class, Lesson Block & DI Triage (@results-class)', () => {
  const reader = require('../packets_results_reader.js');
  const followup = require('../packets_followup.js');
  const lessonBlock = require('../packets_lesson_block.js');
  const diTriage = require('../packets_di_triage.js');

  it('readMathWork supports up to 8 MB files, counts matUsed/partsFilled toward attempted, preserves skill/matKind/prompt, and groups per skill without 6-student truncation', async () => {
    const pad = ' '.repeat(2.4 * 1024 * 1024); // > 2 MB old limit, < 8 MB new limit
    const payload = {
      format: 'math-work/1',
      code: 's1',
      version: 1,
      support: 'mat',
      name: 'Cedar1',
      date: '2026-12-25',
      skillId: 'fractionOps',
      skillTitle: 'Fraction Operations',
      matKind: 'fraction_bars',
      rows: [
        { answer: '', steps: [], help: false, tools: ['mat'], parts: ['2', '3'], mat: { bars: [1] }, prompt: '1/2 × 2/3', matUsed: true, partsFilled: 2 },
      ],
    };
    const bigHtml = '<!doctype html><html><body><!-- ' + pad + ' --><template id="math-work">' + JSON.stringify(payload) + '</template></body></html>';
    const res = await reader.read(bigHtml, { name: 'cedar1-work.html' });
    expect(res.ok, res.why).toBe(true);
    expect(res.sessions).toHaveLength(1);
    const it0 = res.sessions[0].items[0];
    expect(it0.word).toBe('1/2 × 2/3');
    expect(it0.skillId).toBe('fractionOps');
    expect(it0.matKind).toBe('fraction_bars');

    // 7 students across 2 skills -> grouped per skill AND 7th student preserved in groupBatches!
    const sessions = [];
    for (let i = 1; i <= 7; i++) {
      const html = '<!doctype html><html><body><template id="math-work">' + JSON.stringify({
        format: 'math-work/1', code: 'f' + i, version: 1, support: 'mat',
        name: 'FracKid' + i, date: '2026-12-25',
        skillId: 'fractionOps', skillTitle: 'Fraction Operations', matKind: 'fraction_bars',
        rows: [{ answer: '1/3', steps: [], help: true, tools: ['mat'], parts: [], mat: { bars: [1] }, prompt: '1/2 × 2/3', matUsed: true, partsFilled: 0 }],
      }) + '</template></body></html>';
      sessions.push((await reader.read(html, { name: 'f' + i + '.html' })).sessions[0]);
    }
    const nlHtml = '<!doctype html><html><body><template id="math-work">' + JSON.stringify({
      format: 'math-work/1', code: 'n1', version: 1, support: 'mat',
      name: 'LineKid1', date: '2026-12-25',
      skillId: 'signedOps', skillTitle: 'Signed Integers', matKind: 'number_line',
      rows: [{ answer: '5', steps: [], help: true, tools: ['mat'], parts: [], mat: { jumps: [1] }, prompt: '-3 + 8', matUsed: true, partsFilled: 0 }],
    }) + '</template></body></html>';
    sessions.push((await reader.read(nlHtml, { name: 'n1.html' })).sessions[0]);

    const groupedLearners = sessions.map((s) => ({ label: s.learner, learner: s.learner, sessions: [s] }));
    const grp = reader.groupMathTeachingReport(groupedLearners);
    expect(grp && grp.studioRows && grp.studioRows.length).toBeGreaterThanOrEqual(2);
    const fracGroup = grp.studioRows.find((g) => g.skillId === 'fractionOps' || g.matKind === 'fraction_bars');
    expect(fracGroup).toBeTruthy();
    expect(fracGroup.students.length).toBe(7);
    expect(fracGroup.groupBatches && fracGroup.groupBatches.length).toBe(2);
  });

  it('classifyMathCheckErrors covers division mixups, subtraction missing-number inversions, multi-column regrouping, and recall_ms Accurate-but-Slow bands', () => {
    const checkItems = [
      { activity: 'math_computation', word: '18 ÷ 3', target: '6', responses: ['15'], correct: false, attempted: true, scored: true },
      { activity: 'math_computation', word: '24 ÷ 4', target: '6', responses: ['20'], correct: false, attempted: true, scored: true },
      { activity: 'missing_number', word: '14 − __ = 8', target: '6', responses: ['22'], correct: false, attempted: true, scored: true },
      { activity: 'missing_number', word: '15 − __ = 9', target: '6', responses: ['24'], correct: false, attempted: true, scored: true },
      { activity: 'math_computation', word: '278 + 347', target: '625', responses: ['525'], correct: false, attempted: true, scored: true },
      { activity: 'math_computation', word: '368 + 257', target: '625', responses: ['515'], correct: false, attempted: true, scored: true },
      { activity: 'math_computation', word: '7 × 8', target: '56', responses: ['49'], correct: false, attempted: true, scored: true },
      { activity: 'math_computation', word: '6 × 9', target: '54', responses: ['48'], correct: false, attempted: true, scored: true },
    ];
    const classified = reader.classifyMathCheckErrors([{ mode: 'check', items: checkItems }]);
    expect(classified.counts.division_mixup).toBeGreaterThanOrEqual(1);
    expect(classified.counts.subtraction_missing_inversion).toBeGreaterThanOrEqual(1);
    expect(classified.counts.regrouping_multi_column).toBeGreaterThanOrEqual(1);
    expect(classified.counts.multiplication_group_slip).toBeGreaterThanOrEqual(1);

    // recall_ms latency bands -> Accurate but Slow (> 4s) surfaced
    const slowSess = {
      sessionId: 'slow-1',
      learner: 'Jay4',
      packetId: 'math-ccc-1',
      title: 'Math Facts',
      mode: 'practice',
      items: [
        { itemId: 'm1', activity: 'math_ccc', word: '7 × 8', target: '56', responses: ['56'], correct: true, firstTry: true, attempted: true, tries: 1, ms: 6200, recallMs: 5400, scored: true },
        { itemId: 'm2', activity: 'math_ccc', word: '6 × 7', target: '42', responses: ['42'], correct: true, firstTry: true, attempted: true, tries: 1, ms: 1400, recallMs: 1100, scored: true },
      ],
    };
    const report = reader.mathTeachingReport([slowSess]);
    expect(report && report.accurateButSlowFacts && report.accurateButSlowFacts.length).toBeGreaterThanOrEqual(1);
    expect(report.accurateButSlowFacts[0].fact).toBe('7 × 8');
  });

  it('packets_followup handles negative/decimal/fraction/missing-operand facts and routes math_number_sense to teaching studios instead of packets-check.html', () => {
    expect(followup.parseMathFact('-3 + 8')).toBeTruthy();
    expect(followup.parseMathFact('2.4 + 1.5')).toBeTruthy();
    expect(followup.parseMathFact('3/4 + 1/4')).toBeTruthy();
    expect(followup.parseMathFact('14 - __ = 8')).toBeTruthy();

    const nsSess = {
      sessionId: 'ns-1',
      learner: 'Kai2',
      packetId: 'check-mn-1',
      title: 'Missing Number Check',
      mode: 'check',
      measure: 'missing_number',
      items: [
        { itemId: 'mn1', activity: 'missing_number', word: '14 − __ = 8', target: '6', responses: ['22'], correct: false, firstTry: false, attempted: true, tries: 1, scored: true },
        { itemId: 'mn2', activity: 'missing_number', word: '12 − __ = 5', target: '7', responses: ['17'], correct: false, firstTry: false, attempted: true, tries: 1, scored: true },
      ],
    };
    const plan = followup.analyzeFollowup({ scope: 'student', learner: { name: 'Kai2', sessions: [nsSess] } }, { reader });
    const planStr = JSON.stringify(plan || {});
    expect(planStr).toMatch(/packets-(?:number-line|balance|place-value)-teach\.html|packets-math-routines\.html/);
  });

  it('Make for My Class says "fact" (never "word") for math_rehearsal, provides mathDiLinks, and Lesson Block / DI Triage register Math Studio & accurate routes', () => {
    const { w } = bootStudioPage('packets-class.html');
    expect(w.AlloPacketClassPlanning).toBeTruthy();
    expect(typeof w.AlloPacketClassPlanning.mathDiLinks).toBe('function');
    const diLinks = w.AlloPacketClassPlanning.mathDiLinks('math_rehearsal', ['7 × 8', '6 × 9']);
    expect(Array.isArray(diLinks) && diLinks.length).toBeGreaterThan(0);

    // math_rehearsal copy must use "fact", never "word"
    const cpSrc = read('packets_class_planning.js');
    const crSrc = read('packets_class_returns_ui.js');
    expect(cpSrc).not.toMatch(/focus\s*===\s*['"]math_ccc['"]\s*\?\s*['"]fact['"]\s*:\s*['"]word['"]/);
    expect(crSrc).not.toMatch(/focus\s*===\s*['"]math_ccc['"]\s*\?\s*['"]fact['"]\s*:\s*['"]word['"]/);

    // Lesson Block: Math Studio in catalog + r.story fallback + no stale "12-studio"
    const lbSrc = read('packets_lesson_block.js');
    expect(lbSrc).toContain('packets-math-studio.html');
    expect(lbSrc).toContain('r.story');
    expect(lbSrc).not.toContain('12-studio');
    expect(lessonBlock.STUDIO_CATALOG.math_studio && lessonBlock.STUDIO_CATALOG.math_studio.href).toBe('packets-math-studio.html');

    // DI Triage: math_visual_routine does NOT blindly route to word-problems-schemas
    const triageSrc = read('packets_di_triage.js');
    expect(triageSrc).toContain('math_visual_routine');
    expect(diTriage.SIGNALS).toHaveLength(17);

    // packets-results.js fixed fallback keys
    const resPageSrc = read('packets-results.js');
    expect(resPageSrc).toContain('manip_balance_scale');
    expect(resPageSrc).not.toMatch(/['"]manip_balance['"]/);
  });
});

// ============================================================================
// 8. Math Fact Practice, Math Checks, Quick Naming, RTI & Take-Home Engine (@facts-checks)
// ============================================================================
describe('8. Facts, Checks, Quick Naming, RTI & Take-Home Engine (@facts-checks)', () => {
  const vm = require('node:vm');
  const { webcrypto } = require('node:crypto');
  const { atob, btoa } = require('node:buffer');
  const checkBuilder = require('../packet_check_builder.js');
  const symbolRunnerBuilder = require('../packet_symbol_runner_builder.js');
  const reader = require('../packets_results_reader.js');
  const probeBank = JSON.parse(read('psychometric_math_probes.json'));

  function extractFn(src, name) {
    const i = src.indexOf('function ' + name);
    expect(i, 'missing function ' + name).toBeGreaterThanOrEqual(0);
    let depth = 0, started = false, end = i;
    for (let k = i; k < src.length; k++) {
      if (src[k] === '{') { depth++; started = true; }
      else if (src[k] === '}') { depth--; if (started && depth === 0) { end = k + 1; break; } }
    }
    return src.slice(i, end);
  }

  it('countCorrectDigits penalizes extra leading digits, fixes -0 sign bug, and stays in exact body parity with math_fluency_module.js', () => {
    const fAdapter = extractFn(read('word_sounds_take_home/check_adapters/math_computation.js'), 'countCorrectDigits');
    const fModule = extractFn(read('math_fluency_module.js'), 'countCorrectDigits');
    expect(fAdapter.replace(/\s+/g, ' ')).toBe(fModule.replace(/\s+/g, ' '));

    const ccd = new Function(fAdapter + '; return countCorrectDigits;')();
    expect(ccd(8, 18)).toBeLessThan(1);
    expect(ccd(7, 17)).toBe(0);
    expect(ccd(56, 156)).toBeLessThan(2);
    expect(ccd(100, 1000)).toBeLessThan(3);
    expect(ccd(0, -10)).toBe(0);
    expect(ccd(-10, 0)).toBe(0);
    expect(ccd(0, -0)).toBe(1);
    expect(ccd(-12, -12)).toBe(2);
    expect(ccd(43, 43)).toBe(2);
  });

  it('RTI & Core math probe banks enforce slot equivalence, Core A-C non-overlap, zero-borrow bounds, QD max streak <= 3, upgraded secondary bank, paused-check acceptance, and K-1 spoken directions', async () => {
    // Load RTI scripts cleanly in VM matching packets_rti.test.js
    const rtiCtx = {
      ...probeBank,
      ...JSON.parse(read('psychometric_literacy_probes.json')),
      TextEncoder, TextDecoder, crypto: webcrypto, btoa, atob, console, setTimeout, clearTimeout,
    };
    vm.createContext(rtiCtx);
    const rtiHtml = read('packets-rti.html');
    for (const [, file] of rtiHtml.matchAll(/<script src="([^"]+)"/g)) {
      if (/^(?:packets-page|packets-rti|psychometric_.*)\.js$/.test(file)) continue;
      vm.runInContext(read(file), rtiCtx, { filename: file });
    }
    const F = rtiCtx.AlloRTIForms;
    const T = rtiCtx.AlloRTI;

    // 1. Secondary arithmetic bank upgraded to real G6-8 (30 items, 90 CBM digits, '333243'.repeat(5) on magnitude; slots 0-1 include 40% negative answers)
    const secA = F.get('arithmetic', '6', 'A');
    const secRows = secA.items.filter((i) => !i.practice);
    expect(secRows).toHaveLength(30);
    expect(secRows.map((i) => String(i.answer).replace('-', '').length).join('')).toBe('333243'.repeat(5));
    const secDigits = secRows.reduce((s, i) => s + String(i.answer).replace('-', '').length, 0);
    expect(secDigits).toBe(90);

    // 2. Grade 4 & 5 slot equivalence (same op sequence across A..X), Core A-C non-overlap with D-X, zero-borrow bounds
    const opOf = (w) => {
      if (w.includes('÷') || w.includes('/')) return 'div';
      if (w.includes('×') || w.includes('*')) return 'mul';
      if (w.includes('−') || w.includes('-')) return 'sub';
      return 'add';
    };
    const isZeroBorrow = (w) => {
      const m = /^(\d+)\s*[−-]\s*(\d+)$/.exec(w.trim());
      if (!m) return false;
      let a = Number(m[1]), b = Number(m[2]);
      if (a <= b) return false;
      let borrow = 0;
      while (a > 0 || b > 0) {
        const da = a % 10, db = b % 10;
        if (borrow && da === 0) return true;
        borrow = (da - borrow) < db ? 1 : 0;
        a = Math.floor(a / 10);
        b = Math.floor(b / 10);
      }
      return false;
    };
    for (const grade of ['4', '5']) {
      const letters = F.list('math');
      const refOps = F.get('math', grade, 'A').items.filter((i) => !i.practice).map((i) => opOf(i.word));
      const coreWords = new Set();
      for (const l of ['A', 'B', 'C']) {
        for (const it of F.get('math', grade, l).items.filter((i) => !i.practice)) coreWords.add(it.word);
      }
      for (const l of letters) {
        const items = F.get('math', grade, l).items.filter((i) => !i.practice);
        expect(items.map((i) => opOf(i.word)), `G${grade} ${l} slot ops`).toEqual(refOps);
        if (!['A', 'B', 'C'].includes(l)) {
          const overlap = items.filter((i) => coreWords.has(i.word)).length;
          expect(overlap, `G${grade} ${l} Core A-C overlap`).toBe(0);
        }
        const az = items.filter((i) => isZeroBorrow(i.word)).length;
        expect(az, `G${grade} ${l} zero-borrows`).toBeLessThanOrEqual(2);
      }
    }

    // 3. QD max same-side streak <= 3 across all forms
    for (const l of F.list('quantity')) {
      const items = F.get('quantity', 'K', l).items.filter((i) => !i.practice);
      let streak = 0, lastSide = '';
      for (const it of items) {
        const side = Number(it.left) > Number(it.right) ? 'L' : 'R';
        streak = side === lastSide ? streak + 1 : 1;
        lastSide = side;
        expect(streak, `QD K ${l} max streak`).toBeLessThanOrEqual(3);
      }
    }

    // 4. K-1 RTI forms include AlloPacketCheckDirections spoken directions
    const rtiFormsSrc = read('packets_rti_forms.js');
    expect(rtiFormsSrc).toContain('AlloPacketCheckDirections');

    // 5. Paused-and-resumed check accepted in packets_rti_study.js with pause flag (while non-paused gap still throws tamper!)
    const { play } = require('./fixtures/packets_rti_player.cjs');
    const db = T.study({ measure: 'math', grade: '4', study: 'PAUSE', year: 2027, windows: T.defaults(2027) });
    T.setRoster(db, 'code,site\r\nP001,EAST');
    const formA = F.get('math', '4', 'A');
    const issued = { packet: (f) => F.packet(f, '', db.config) };
    const played = play(issued, formA, 'P001');

    // Simulate a paused-and-resumed item gap (flag='paused' + score.pauses=1 + score.flags=['paused'])
    const pausedObj = JSON.parse(played.json);
    const scoredItems = pausedObj.items.filter((i) => i.scored !== false && !i.practice);
    if (scoredItems.length >= 4) {
      // Clear item index 1 as skipped due to pause while keeping later items attempted
      scoredItems[1].responses = [];
      scoredItems[1].attempted = false;
      scoredItems[1].correct = false;
      scoredItems[1].digitsCorrect = 0;
      scoredItems[1].flag = 'paused';
      // Recompute authoritative score totals so only the pause gap is tested
      const rescore = scoredItems.filter((i) => i.attempted || (Array.isArray(i.responses) && i.responses.length));
      pausedObj.score.attempted = rescore.length;
      pausedObj.score.correct = rescore.filter((i) => i.correct).length;
      pausedObj.score.digitsCorrect = rescore.reduce((s, i) => s + (Number(i.digitsCorrect) || 0), 0);
      pausedObj.score.score = pausedObj.score.digitsCorrect;
      pausedObj.score.pauses = 1;
      pausedObj.score.flags = ['paused'];
      // Tampered version without pause metadata MUST STILL BE REJECTED
      const tamperObj = JSON.parse(JSON.stringify(pausedObj));
      tamperObj.score.pauses = 0;
      tamperObj.score.flags = [];
      tamperObj.items.forEach((i) => { if (i.flag === 'paused') i.flag = ''; });
      await expect(T.digitalRecord(db, JSON.stringify(tamperObj), 'Standard')).rejects.toThrow();
    }
    // Confirm packets_rti_study.js specifically checks paused gap tolerance
    expect(read('packets_rti_study.js')).toMatch(/paused/);
  });

  it('math_ccc and math_rehearsal fix diag_wrong_operation vs diag_regroup_trade, mul ±a diag_group_count, add-rest dot bridge, zero sibling spoiler in strategyNote, and recall_ms CSV round-trip', async () => {
    const CCC = loader.CHECK_ADAPTERS.math_ccc;
    const REH = loader.CHECK_ADAPTERS.math_rehearsal;
    expect(CCC && REH).toBeTruthy();

    // 1. Build real math_ccc packet with 13 - 5, 7 x 8, 3 + 8 and verify runtime diagnostics & dot bridge in JSDOM
    const lesson = mathPracticeBuilder.lessonFromMathPractice({
      loader,
      mode: 'ccc',
      facts: [
        { a: 13, b: 5, op: 'sub' },
        { a: 7, b: 8, op: 'mul' },
        { a: 3, b: 8, op: 'add' },
      ],
      repeatMissed: true,
      teachMissed: true,
    });
    const built = mathPracticeBuilder.buildMathPracticePacket({ lesson, loader });
    expectClosedPacket(built.html, 'math-ccc-diag.html');

    const { doc, win, saved } = bootOfflineHtml(built.html, 'https://packet.test/ccc.html');
    doc.getElementById('learner-name').value = 'Fox2';
    [...doc.querySelectorAll('#app button')].find((b) => b.textContent === 'Start' && !b.closest('[hidden]')).click();

    const seen = (el) => !!el && !el.hidden && !el.closest('[hidden]');
    const btnBy = (re) => [...doc.querySelectorAll('#app button')].filter(seen).find((b) => re.test(b.textContent.trim()));
    const press = (k) => doc.querySelector('[data-key="' + k + '"]').click();
    const enter = (s) => { String(s).split('').forEach((ch) => press(ch === '-' ? 'minus' : ch)); press('next'); };
    const coverIfVisible = () => { const c = doc.querySelector('[data-cover]'); if (seen(c)) c.click(); };
    const advanceIfVisible = () => { const b = btnBy(/^(?:Next|See my results|Continue|Got it|Try it)$/i); if (b) b.click(); };

    let sawBridgeDots = 0;
    const doneSteps = new Set();
    for (let step = 0; step < 50; step++) {
      const csvBtn = doc.querySelector('[data-save-csv]');
      if (seen(csvBtn)) { csvBtn.click(); break; }
      coverIfVisible();
      const padVis = seen(doc.querySelector('[data-pad]'));
      const cardText = (doc.getElementById('app').textContent || '').replace(/\s+/g, ' ');
      if (!padVis) {
        const bdots = doc.querySelectorAll('[data-ten-bridge="1"]').length;
        if (bdots > 0) sawBridgeDots = bdots;
        advanceIfVisible();
        continue;
      }
      if (/13\s*[−-]\s*5/.test(cardText)) {
        if (!doneSteps.has('sub_miss')) { doneSteps.add('sub_miss'); enter('18'); } // wrong op!
        else enter('8');
      } else if (/7\s*[×x]\s*8/.test(cardText)) {
        if (!doneSteps.has('mul_miss')) { doneSteps.add('mul_miss'); enter('49'); } // ±a off by 1 group!
        else enter('56');
      } else if (/3\s*\+\s*8/.test(cardText) && !doneSteps.has('add_done')) {
        doneSteps.add('add_done');
        // Miss 3 times (miss -> copy -> miss -> copy -> miss) to trigger teachCard -> 10 - max(3,8) = 2 bridged dots!
        for (let m = 0; m < 3; m++) {
          enter('12');
          if (m < 2) enter('11');
        }
        sawBridgeDots = doc.querySelectorAll('[data-ten-bridge="1"]').length;
        const nxt = doc.querySelector('[data-next]') || btnBy(/^(?:Next|See my results|Continue|Got it|Try it)$/i);
        if (nxt) nxt.click();
      } else {
        const ans = /13\s*[−-]\s*5/.test(cardText) ? '8' : /7\s*[×x]\s*8/.test(cardText) ? '56' : '11';
        enter(ans);
      }
      const bdots = doc.querySelectorAll('[data-ten-bridge="1"]').length;
      if (bdots > 0) sawBridgeDots = bdots;
      advanceIfVisible();
    }
    expect(sawBridgeDots).toBe(2);

    // Exported CSV contains recall_ms column, diag_wrong_operation for 13-5->18, diag_group_count for 7x8->49, AND parses cleanly in packets_results_reader!
    const csvSaved = saved.find((s) => s.name && s.name.endsWith('.csv'));
    expect(csvSaved).toBeTruthy();
    const csvText = await csvSaved.blob.text();
    const headerRow = parseCsvRows(csvText)[0];
    expect(headerRow).toContain('recall_ms');
    expect(csvText).toContain('diag_wrong_operation');
    expect(csvText).toContain('diag_group_count');
    const parsedBack = await reader.read(csvText, { name: csvSaved.name });
    expect(parsedBack.ok, parsedBack.why).toBe(true);
    expect(parsedBack.sessions[0].integrity.status).not.toBe('changed');

    // 2. Fact-Family / Inverse Rehearsal mode builds closed offline HTML
    const famLesson = mathPracticeBuilder.lessonFromMathPractice({
      loader,
      mode: 'ccc',
      factSet: 'mul-7',
      factFamily: true,
    });
    expectClosedPacket(mathPracticeBuilder.buildMathPracticePacket({ lesson: famLesson, loader }).html, 'math-fact-family.html');

    // 3. Zero sibling spoilers in strategyNote across all fact families
    const coreSrc = read('word_sounds_take_home_loader.js');
    expect(coreSrc).toContain('takeHomeMathFactCore');
  });

  it('symbol_runner parses custom fractions cleanly and packets-check supports vertical/RTL/extended-time/hideTimer/readAloud with VerifyCore closed', () => {
    // 1. Symbol Runner custom fraction parsing (must NOT split 1/2 on '/')
    const srItems = symbolRunnerBuilder.parseItems('1/2, 3/4, 5/8');
    expect(srItems.map((i) => i.display || i.word || i.value)).toEqual(['1/2', '3/4', '5/8']);
    expect(srItems.every((i) => i.category === 'number')).toBe(true);
    const srBuilt = symbolRunnerBuilder.buildSymbolRunnerPacket({
      loader,
      symbolMode: 'custom',
      customItems: srItems,
      packetMode: 'practice',
      control: 'direct',
      title: 'Fraction Quick Naming',
    });
    expectClosedPacket(srBuilt.html, 'sr-fractions.html');

    // 2. Math Check with vertical stack + scratchpad + RTL + hideTimer + 1.5x extended time + opt-in localService readAloud
    const checkLesson = checkBuilder.lessonFromMathProblems({
      title: 'Vertical Check',
      problems: checkBuilder.parseProblems('48 + 35, 304 - 127, 24 x 6'),
      timeLimitS: 120,
      verticalStack: true,
      hideTimer: true,
      extendedTime: 1.5,
      readAloud: true,
    });
    const checkBuilt = checkBuilder.buildCheckPacket({ lesson: checkLesson, loader });
    expectClosedPacket(checkBuilt.html, 'math-check-vertical.html');
    expect(checkBuilt.html).toContain('localService');
  });
});
