// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');
const cards = require('../packets-print-cards.js');
const docx = require('../packets_docx.js');
const zipLib = require('../packets_zip.js');
const bilingualMod = require('../packets_station_bilingual.js');

const PNG_1X1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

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

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

function makeMultiItemLesson() {
  return {
    title: 'Phonics Forms & Fonts Pack',
    images: { p0: PNG_1X1 },
    blocks: [
      {
        activity: 'missing_letter',
        items: [
          { word: 'cat', letters: ['c', '', 't'], hiddenIndex: 1, target: 'a', options: ['a', 'e', 'i', 'o'] },
          { word: 'dog', letters: ['d', '', 'g'], hiddenIndex: 1, target: 'o', options: ['o', 'a', 'e', 'u'] },
          { word: 'sun', letters: ['s', '', 'n'], hiddenIndex: 1, target: 'u', options: ['u', 'a', 'i', 'o'] },
          { word: 'pig', letters: ['p', '', 'g'], hiddenIndex: 1, target: 'i', options: ['i', 'a', 'e', 'o'] },
        ],
      },
      {
        activity: 'word_scramble',
        items: [
          { word: 'frog', letters: ['f', 'r', 'o', 'g'] },
          { word: 'ship', letters: ['s', 'h', 'i', 'p'] },
          { word: 'lamp', letters: ['l', 'a', 'm', 'p'] },
          { word: 'nest', letters: ['n', 'e', 's', 't'] },
        ],
      },
      {
        activity: 'counting',
        items: [
          { word: 'ship', target: '3', phonemes: ['sh', 'i', 'p'] },
          { word: 'frog', target: '4', phonemes: ['f', 'r', 'o', 'g'] },
          { word: 'cat', target: '3', phonemes: ['k', 'a', 't'] },
        ],
      },
      {
        activity: 'syllable_counting',
        items: [
          { word: 'rabbit', count: 2, syllables: ['rab', 'bit'] },
          { word: 'elephant', count: 3, syllables: ['el', 'e', 'phant'] },
        ],
      },
      {
        activity: 'rhyming',
        items: [
          { word: 'cat', target: 'hat', choices: ['hat', 'dog', 'sun', 'bed'] },
          { word: 'sun', target: 'run', choices: ['run', 'map', 'pig', 'box'] },
        ],
      },
      {
        activity: 'isolation',
        items: [
          { word: 'sun', position: 0, positionName: 'beginning', target: 's', choices: ['s', 'm', 't', 'p'] },
          { word: 'map', position: 0, positionName: 'beginning', target: 'm', choices: ['m', 'k', 's', 'd'] },
        ],
      },
      {
        activity: 'blending',
        items: [
          { word: 'cat', phonemes: ['k', 'a', 't'], choices: ['cat', 'cot', 'cut', 'kit'] },
        ],
      },
      {
        activity: 'read_sentence',
        items: [
          { word: 'mat', before: 'The cat sat on the ', after: '.', answer: 'mat', options: ['mat', 'run', 'big', 'top'] },
        ],
      },
      {
        activity: 'word_families',
        items: [
          { word: 'cat', rime: 'at', chips: [{ text: 'hat', member: true }, { text: 'bat', member: true }, { text: 'dog', member: false }, { text: 'sun', member: false }] },
        ],
      },
    ],
  };
}

function makeVocabState() {
  return {
    title: 'Habitat Vocabulary',
    entries: [
      { word: 'habitat', meaning: 'the natural home of an animal or plant', example: 'A pond is a frog habitat.', picture: PNG_1X1 },
      { word: 'predator', meaning: 'an animal that hunts other animals', example: 'An owl is a quiet predator.', picture: PNG_1X1 },
      { word: 'prey', meaning: 'an animal hunted by another animal', example: 'Rabbits are prey for foxes.', picture: PNG_1X1 },
      { word: 'shelter', meaning: 'a safe place that protects an animal', example: 'A burrow gives shelter from rain.', picture: PNG_1X1 },
    ],
  };
}

function makeReadAlongState() {
  return {
    title: 'The Fox in the Grass',
    sentences: [
      { text: 'The clever fox ran to its den.' },
      { text: 'It rested in the tall green grass.' },
    ],
    customSupports: [
      { line: 0, quote: 'den', text: 'A safe home where a fox rests.' },
      { line: 1, quote: 'tall', text: 'Having great height.' },
    ],
    questions: [
      { kind: 'mc', prompt: 'Where did the fox rest?', choices: ['In the tall grass', 'On the roof', 'In the river'], answer: 0 },
    ],
  };
}

describe('Wave 51A: Alternate Forms (A/B/C/Mix) & Easier (2-Choice) Differentiation', () => {
  it('deterministically shuffles Word Sounds Form B/C/Mix while keeping Form A original, counting ordered, tiles never spelling the word, and key aligned', () => {
    const lesson = makeMultiItemLesson();
    const mA = cards.normalizeWorksheetModel(lesson, { form: 'A', pictures: false });
    const mB1 = cards.normalizeWorksheetModel(lesson, { form: 'B', pictures: false });
    const mB2 = cards.normalizeWorksheetModel(lesson, { form: 'B', pictures: false });
    const mC = cards.normalizeWorksheetModel(lesson, { form: 'C', pictures: false });
    const mMix = cards.normalizeWorksheetModel(lesson, { form: 'mix', formSeed: 'custom-42', pictures: false });

    const wordsOf = (m, act) => m.sections.find((s) => s.activity === act).items.map((it) => it.word);
    expect(wordsOf(mA, 'missing_letter')).toEqual(['cat', 'dog', 'sun', 'pig']);
    // Deterministic Form B
    expect(wordsOf(mB1, 'missing_letter')).toEqual(wordsOf(mB2, 'missing_letter'));
    // Form B/C/Mix actually shuffle items across the 4-item sections
    const orders = [
      wordsOf(mA, 'missing_letter').join(','),
      wordsOf(mB1, 'missing_letter').join(','),
      wordsOf(mC, 'missing_letter').join(','),
      wordsOf(mMix, 'missing_letter').join(','),
    ];
    expect(new Set(orders).size).toBeGreaterThanOrEqual(3);

    // Counting & syllable_counting bubbles stay strictly in counting order in every form
    for (const model of [mA, mB1, mC, mMix]) {
      const cnt = model.sections.find((s) => s.activity === 'counting');
      for (const it of cnt.items) {
        expect(it.values).toEqual(['1', '2', '3', '4', '5', '6']);
      }
      const sylCnt = model.sections.find((s) => s.activity === 'syllable_counting');
      for (const it of sylCnt.items) {
        expect(it.values).toEqual(['1', '2', '3', '4', '5']);
      }
      // Word scramble tiles NEVER spell the answer word
      const scr = model.sections.find((s) => s.activity === 'word_scramble');
      for (const it of scr.items) {
        expect(it.tiles.join('').toLowerCase()).not.toBe(it.word.toLowerCase());
      }
    }

    // HTML renders Form B badge & keeps Teacher Answer Key aligned with Form B item order
    const htmlB = cards.buildWordSoundsWorksheetHtml(lesson, { form: 'B', pictures: false, answerKey: true });
    const docB = new JSDOM(htmlB).window.document;
    expect(docB.querySelector('.ws-form-badge').textContent).toBe('Form B');
    expect(docB.querySelector('.ws-key h2').textContent).toContain('Form B');
    const keyMlItems = [...docB.querySelectorAll('.ws-key h3')];
    const mlIdx = keyMlItems.findIndex((h) => h.textContent === 'Missing Letter');
    const mlKeyLines = [...keyMlItems[mlIdx].nextElementSibling.querySelectorAll('li')].map((li) => li.textContent.split(' — ')[0]);
    expect(mlKeyLines).toEqual(wordsOf(mB1, 'missing_letter'));

    // Template round-trip saves form & easier
    const parsed = cards.extractWorksheetTemplate(htmlB);
    expect(parsed.ok).toBe(true);
    expect(parsed.form).toBe('B');
    expect(parsed.options.form).toBe('B');
  });

  it('trims >2-choice items to 1 correct + 1 distractor when easier: true while keeping Teacher Key aligned', () => {
    const lesson = makeMultiItemLesson();
    const mEasy = cards.normalizeWorksheetModel(lesson, { form: 'B', easier: true, pictures: false });

    const ml = mEasy.sections.find((s) => s.activity === 'missing_letter');
    for (const it of ml.items) {
      expect(it.choices).toHaveLength(2);
      expect(it.choices.map((c) => c.toLowerCase())).toContain(it.correctLetter.toLowerCase());
    }
    const iso = mEasy.sections.find((s) => s.activity === 'isolation');
    for (const it of iso.items) {
      expect(it.choices).toHaveLength(2);
      expect(it.choices).toContain(it.correctSound);
    }
    const rhy = mEasy.sections.find((s) => s.activity === 'rhyming');
    for (const it of rhy.items) {
      expect(it.choices).toHaveLength(2);
      expect(it.choices).toContain(it.answer);
    }
    const bl = mEasy.sections.find((s) => s.activity === 'blending');
    expect(bl.items[0].choices).toHaveLength(2);
    expect(bl.items[0].choices).toContain('cat');

    const rs = mEasy.sections.find((s) => s.activity === 'read_sentence');
    expect(rs.items[0].options).toHaveLength(2);
    expect(rs.items[0].options).toContain('mat');

    const wf = mEasy.sections.find((s) => s.activity === 'word_families');
    expect(wf.items[0].chips).toHaveLength(2);
    expect(wf.items[0].chips.filter((c) => c.member)).toHaveLength(1);
    expect(wf.items[0].chips.filter((c) => !c.member)).toHaveLength(1);
    expect(wf.items[0].members).toHaveLength(1);

    const htmlEasy = cards.buildWordSoundsWorksheetHtml(lesson, { form: 'C', easier: true, pictures: false });
    const parsed = cards.extractWorksheetTemplate(htmlEasy);
    expect(parsed.ok).toBe(true);
    expect(parsed.form).toBe('C');
    expect(parsed.easier).toBe(true);
  });

  it('supports Alternate Forms (A/B/C/Mix) and Easier 2-choice cloze pills on Vocabulary worksheets', () => {
    const vState = makeVocabState();
    const vA = cards.normalizeVocabWorksheetModel(vState, { form: 'A', pictures: true });
    const vB = cards.normalizeVocabWorksheetModel(vState, { form: 'B', pictures: true });
    const vC = cards.normalizeVocabWorksheetModel(vState, { form: 'C', pictures: true, easier: true });

    expect(vA.entries.map((e) => e.word)).toEqual(['habitat', 'predator', 'prey', 'shelter']);
    expect(vB.entries.map((e) => e.word)).not.toEqual(vA.entries.map((e) => e.word));
    expect(vC.clozeItems.every((it) => Array.isArray(it.choices) && it.choices.length === 2 && it.choices.includes(it.answer))).toBe(true);

    // Matching letters in Teacher Key correspond to the active Form C definitions
    const defByLetter = Object.fromEntries(vC.matchDefs.map((d) => [d.letter, d.meaning]));
    for (const mw of vC.matchWords) {
      expect(defByLetter[mw.answerLetter]).toBe(mw.meaning);
    }

    const htmlC = cards.buildVocabWorksheetHtml(vState, { form: 'C', easier: true, pictures: true });
    const docC = new JSDOM(htmlC).window.document;
    expect(docC.querySelector('.ws-form-badge').textContent).toBe('Form C');
    expect(docC.querySelectorAll('section[data-vocab-part="cloze"] .ws-choices')).toHaveLength(4);
    expect(cards.extractWorksheetTemplate(htmlC).easier).toBe(true);
  });
});

describe('Wave 51B: Separate Teacher Key Printout & Automatic Teacher Read-Aloud List', () => {
  it('appends a separate page-broken Teacher Read-Aloud List when answerKey=false and showListeningWords=false on listening sheets (and suppresses when teacherReadAloud=false)', () => {
    const lesson = {
      title: 'Listening Sheet',
      blocks: [
        { activity: 'counting', items: [{ word: 'ship', phonemes: ['sh', 'i', 'p'] }] },
        { activity: 'blending', items: [{ word: 'cat', phonemes: ['k', 'a', 't'] }] },
        { activity: 'orthography', items: [{ word: 'frog', phonemes: ['f', 'r', 'o', 'g'] }] },
      ],
    };

    const html = cards.buildWordSoundsWorksheetHtml(lesson, { answerKey: false, showListeningWords: false, pictures: false });
    const doc = new JSDOM(html).window.document;
    expect(doc.querySelector('.ws-key')).toBeNull();
    const ra = doc.querySelector('section.ws-read-aloud[data-teacher-read-aloud="true"]');
    expect(ra).not.toBeNull();
    expect(ra.textContent).toContain('Teacher Read-Aloud List');
    expect(ra.textContent).toContain('Read aloud: "ship"');
    expect(ra.textContent).toContain('Say: /k/ · /a/ · /t/  (word: cat)');
    expect(ra.textContent).toContain('Read aloud: "frog"');
    expect(html).toContain('.ws-read-aloud{break-before:page;page-break-before:always');

    // Explicit suppression via teacherReadAloud: false removes the page
    const htmlSuppressed = cards.buildWordSoundsWorksheetHtml(lesson, {
      answerKey: false, showListeningWords: false, teacherReadAloud: false, pictures: false,
    });
    expect(new JSDOM(htmlSuppressed).window.document.querySelector('[data-teacher-read-aloud]')).toBeNull();

    // When showListeningWords: true, the extra read-aloud list is not needed
    const htmlShown = cards.buildWordSoundsWorksheetHtml(lesson, {
      answerKey: false, showListeningWords: true, pictures: false,
    });
    expect(new JSDOM(htmlShown).window.document.querySelector('[data-teacher-read-aloud]')).toBeNull();
  });

  it('wires [data-ws-print-key] button in worksheet preview modal to open a clean separate Teacher Key / Read-Aloud window', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-make.html',
    });
    doms.push(dom);
    const w = dom.window;
    const d = w.document;
    w.scrollTo = () => {};

    let writtenHtml = '';
    let popupPrinted = false;
    w.open = () => ({
      opener: w,
      document: {
        open() {},
        write(s) { writtenHtml += s; },
        close() {},
      },
      focus() {},
      print() { popupPrinted = true; },
    });

    const inst = cards.create(d, w);
    await inst.openWorksheet(makeMultiItemLesson());

    // Switch to Form B + uncheck answerKey -> student preview has read-aloud section, NO .pc-ws-key
    const formSel = d.getElementById('pc-ws-cust-form');
    formSel.value = 'B';
    formSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const keyBox = d.getElementById('pc-ws-answer-key');
    keyBox.checked = false;
    keyBox.dispatchEvent(new w.Event('change', { bubbles: true }));

    expect(d.querySelector('#print-worksheet-view .pc-ws-key')).toBeNull();
    expect(d.querySelector('#print-worksheet-view .pc-ws-read-aloud[data-teacher-read-aloud="true"]')).not.toBeNull();

    // Click Print Teacher Key / Read-Aloud Script button
    const printKeyBtn = d.querySelector('#print-worksheet-view [data-ws-print-key]');
    expect(printKeyBtn).not.toBeNull();
    expect(printKeyBtn.textContent).toContain('Print Teacher Key / Read-Aloud Script');
    printKeyBtn.click();

    expect(writtenHtml).toContain("script-src 'none'");
    expect(writtenHtml).toContain('Teacher Answer Key &amp; Read-Aloud List');
    expect(writtenHtml).toContain('Form B');
    expect(writtenHtml).toContain('Teacher Read-Aloud Script');
    await new Promise((r) => setTimeout(r, 270));
    expect(popupPrinted).toBe(true);
  });
});

describe('Wave 51C: Dyslexia Print Fonts, A4/Letter @page, and Bilingual Directions', () => {
  it('injects offline-safe dyslexia print font stacks and A4 @page across Word Sounds, Vocab, Read-Along HTML, Preview, and DOCX models', async () => {
    const wsHtml = cards.buildWordSoundsWorksheetHtml(makeMultiItemLesson(), {
      fontFamily: 'opendyslexic',
      pageSize: 'a4',
      pictures: false,
    });
    expect(wsHtml).toContain('@page{size:A4;margin:12mm}');
    expect(wsHtml).toContain('body{font-family:OpenDyslexic, "Comic Sans MS", Arial, sans-serif}');
    expect(wsHtml).toContain('data-font-family="opendyslexic"');
    expect(wsHtml).toContain('data-page-size="a4"');
    expect(wsHtml).not.toMatch(/https?:\/\//i);

    const vocabHtml = cards.buildVocabWorksheetHtml(makeVocabState(), { fontFamily: 'lexend', pageSize: 'a4' });
    expect(vocabHtml).toContain('@page{size:A4;margin:12mm}');
    expect(vocabHtml).toContain('Lexend, "Atkinson Hyperlegible", Verdana, sans-serif');

    const raHtml = cards.buildReadAlongWorksheetHtmlFromModel(makeReadAlongState(), { fontFamily: 'atkinson', pageSize: 'a4' });
    expect(raHtml).toContain('@page{size:A4;margin:12mm}');
    expect(raHtml).toContain('"Atkinson Hyperlegible", Verdana, sans-serif');

    const andikaHtml = cards.buildReadAlongWorksheetHtmlFromModel(makeReadAlongState(), { fontFamily: 'andika', pageSize: 'letter' });
    expect(andikaHtml).toContain('@page{size:letter;margin:12mm}');
    expect(andikaHtml).toContain('Andika, Verdana, sans-serif');

    // Preview customizer updates live font class & dynamic @page style
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://packets.test/packets-make.html' });
    doms.push(dom);
    const w = dom.window;
    const d = w.document;
    w.scrollTo = () => {};
    const inst = cards.create(d, w);
    await inst.openWorksheet(makeMultiItemLesson());

    const fontSel = d.getElementById('pc-ws-cust-font');
    const pageSel = d.getElementById('pc-ws-cust-pagesize');
    fontSel.value = 'lexend';
    fontSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    pageSel.value = 'a4';
    pageSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    const sheet = d.querySelector('#print-worksheet-view .pc-ws-sheet');
    expect(sheet.classList.contains('pc-font-lexend')).toBe(true);
    expect(sheet.getAttribute('data-page-size')).toBe('a4');
    // Wave 154: CSP-safe static named @page CSS replaces inline <style> injection
    expect(d.getElementById('pc-ws-page-size-style')).toBeNull();
    expect(d.documentElement.getAttribute('data-pc-page-size')).toBe('a4');
    expect(read('packets-print-cards.css')).toContain('@page pc-a4 { size: A4; margin: 12mm; }');

    // DOCX model builders pass fontFamily, pageSize, syllablesOn, syllablesSrc, boldStart, customPromptNoBlank
    const mockSyl = { lookup: (word) => (word === 'clever' ? { parts: ['clev', 'er'] } : null) };
    const wsModel = cards.normalizeWorksheetModel(makeMultiItemLesson(), {
      fontFamily: 'opendyslexic', pageSize: 'a4', syllables: true, syllablesTable: mockSyl, bilingualLang: 'es',
      itemTextOverrides: { 'read_sentence:0': 'Read this sentence carefully.' },
    });
    const wsDocModel = inst.buildWordSoundsDocxModel(wsModel);
    expect(wsDocModel.fontFamily).toBe('OpenDyslexic');
    expect(wsDocModel.pageSize).toBe('a4');
    expect(wsDocModel.syllablesOn).toBe(true);
    expect(wsDocModel.syllablesSrc).toBe(mockSyl);
    expect(wsDocModel.bilingualLang).toBe('es');
    expect(wsDocModel.bilingual.nativeName).toBe('Español');
    const rsItem = wsDocModel.sections.find((s) => s.activity === 'read_sentence').items[0];
    expect(rsItem.customPromptNoBlank).toBe(true);

    // End-to-end DOCX build verifies OpenDyslexic + A4 page dimensions in OOXML
    const wsDocxRes = docx.buildWordSoundsDocx(wsDocModel, { zip: zipLib });
    const wsZipEntries = parseStoreZip(wsDocxRes.bytes);
    const stylesXml = new TextDecoder().decode(wsZipEntries['word/styles.xml']);
    const docXml = new TextDecoder().decode(wsZipEntries['word/document.xml']);
    expect(stylesXml).toContain('OpenDyslexic');
    expect(docXml).toContain('w:w="11906"');
    expect(docXml).toContain('w:h="16838"');

    const raModel = cards.buildReadAlongWorksheetModel(makeReadAlongState(), {
      fontFamily: 'atkinson', pageSize: 'a4', showSyllables: true, showBold: true, syllableLookup: mockSyl, bilingualLang: 'fr',
    });
    const raDocModel = inst.buildReadAlongDocxModel(raModel);
    expect(raDocModel.fontFamily).toBe('Atkinson Hyperlegible');
    expect(raDocModel.pageSize).toBe('a4');
    expect(raDocModel.syllablesOn).toBe(true);
    expect(raDocModel.boldStart).toBe(true);
    expect(raDocModel.bilingualLang).toBe('fr');

    const vocabModel = cards.normalizeVocabWorksheetModel(makeVocabState(), {
      fontFamily: 'andika', pageSize: 'a4', syllables: true, syllablesTable: mockSyl, bilingualLang: 'vi',
    });
    const vocabDocModel = inst.buildVocabDocxModel(vocabModel);
    expect(vocabDocModel.fontFamily).toBe('Andika');
    expect(vocabDocModel.pageSize).toBe('a4');
    expect(vocabDocModel.syllablesOn).toBe(true);
    expect(vocabDocModel.bilingualLang).toBe('vi');
  });

  it('renders optional bilingual directions and family note (both static fallback and AlloPacketStationBilingual) with RTL for Arabic', () => {
    // Static fallback (without global loaded)
    const htmlEs = cards.buildWordSoundsWorksheetHtml(makeMultiItemLesson(), { bilingualLang: 'es', pictures: false });
    const docEs = new JSDOM(htmlEs).window.document;
    const biBoxEs = docEs.querySelector('.ws-bilingual-box[data-bilingual-lang="es"]');
    const famEs = docEs.querySelector('.ws-family-note[data-bilingual-family="es"]');
    expect(biBoxEs).not.toBeNull();
    expect(biBoxEs.getAttribute('dir')).toBe('ltr');
    expect(biBoxEs.textContent).toContain('Instrucciones (Español)');
    expect(famEs).not.toBeNull();
    expect(famEs.textContent).toContain('Nota para la familia');

    // Arabic RTL with AlloPacketStationBilingual present
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/packets-make.html' });
    doms.push(dom);
    dom.window.AlloPacketStationBilingual = bilingualMod;
    dom.window.eval(read('packets-print-cards.js'));
    const htmlAr = dom.window.AlloPacketPrintCards.buildVocabWorksheetHtml(makeVocabState(), { bilingualLang: 'ar' });
    const docAr = new JSDOM(htmlAr).window.document;
    const biAr = docAr.querySelector('.ws-bilingual-box[data-bilingual-lang="ar"]');
    expect(biAr).not.toBeNull();
    expect(biAr.getAttribute('dir')).toBe('rtl');
    expect(biAr.textContent).toContain('العربية');
    expect(cards.extractWorksheetTemplate(htmlAr).bilingualLang).toBe('ar');
  });
});

describe('Wave 51D: Mapping Box Spans, Sentence Match Rendering & Monochrome Invariants', () => {
  it('renders mapping box spans (.ws-box-span-2) and shows /phoneme/ cues only when showListeningWords: true', async () => {
    const mapLesson = {
      title: 'Digraph Mapping',
      blocks: [
        {
          activity: 'mapping',
          items: [
            { word: 'ship', phonemes: ['sh', 'i', 'p'], graphemes: ['sh', 'i', 'p'], spans: [2, 1, 1] },
          ],
        },
      ],
    };

    // Default showListeningWords: false -> span-2 box rendered, NO /sh/ phoneme cue leaked
    const htmlHidden = cards.buildWordSoundsWorksheetHtml(mapLesson, { pictures: false, showListeningWords: false });
    const docHidden = new JSDOM(htmlHidden).window.document;
    const boxesHidden = [...docHidden.querySelectorAll('section[data-activity="mapping"] .ws-box')];
    expect(boxesHidden).toHaveLength(3);
    expect(boxesHidden[0].classList.contains('ws-box-span-2')).toBe(true);
    expect(boxesHidden[0].getAttribute('data-span')).toBe('2');
    expect(docHidden.querySelector('.ws-map-cue')).toBeNull();

    // showListeningWords: true -> /phoneme/ cues rendered cleanly above span boxes in HTML & Preview
    const htmlShown = cards.buildWordSoundsWorksheetHtml(mapLesson, { pictures: false, showListeningWords: true });
    const docShown = new JSDOM(htmlShown).window.document;
    const cues = [...docShown.querySelectorAll('section[data-activity="mapping"] .ws-map-cue')].map((n) => n.textContent);
    expect(cues).toEqual(['/sh/ /i/', '/p/']);

    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://packets.test/packets-make.html' });
    doms.push(dom);
    dom.window.scrollTo = () => {};
    const inst = cards.create(dom.window.document, dom.window);
    await inst.openWorksheet({ ...mapLesson, showListeningWords: true, pictures: false });
    const previewBoxes = [...dom.window.document.querySelectorAll('#print-worksheet-view section[data-activity="mapping"] .pc-ws-box')];
    expect(previewBoxes).toHaveLength(3);
    expect(previewBoxes[0].classList.contains('pc-ws-box-span-2')).toBe(true);
    expect(dom.window.document.querySelectorAll('#print-worksheet-view .pc-ws-map-cue').length).toBeGreaterThan(0);
  });

  it('renders dedicated sentence_match worksheet layout (sentence prompt, numbered sequence boxes, pictured/text choices, and ordered key)', async () => {
    const smLesson = {
      title: 'Sentence Match Sheet',
      images: { pCat: PNG_1X1, pMat: PNG_1X1, pSun: PNG_1X1 },
      blocks: [
        {
          activity: 'sentence_match',
          items: [
            {
              word: 'cat',
              sentence: 'The cat sat on the mat.',
              sequence: ['cat', 'mat'],
              extras: ['sun'],
              tiles: [
                { text: 'mat', image: 'pMat' },
                { text: 'sun', image: 'pSun' },
                { text: 'cat', image: 'pCat' },
              ],
            },
          ],
        },
      ],
    };

    const html = cards.buildWordSoundsWorksheetHtml(smLesson, { pictures: true, answerKey: true, symbols: null, matcher: null });
    const doc = new JSDOM(html).window.document;
    const sec = doc.querySelector('section[data-activity="sentence_match"]');
    expect(sec).not.toBeNull();
    expect(sec.querySelector('.ws-sm-sentence').textContent).toBe('The cat sat on the mat.');
    expect(sec.querySelectorAll('.ws-sm-slot-box')).toHaveLength(2);
    expect(sec.querySelectorAll('.ws-sm-choice')).toHaveLength(3);
    expect(sec.querySelectorAll('.ws-sm-choice img.ws-pic-sm')).toHaveLength(3);
    expect(sec.querySelectorAll('.ws-sm-num-box')).toHaveLength(3);
    expect(sec.querySelector('.ws-line')).toBeNull();
    expect(doc.querySelector('.ws-key').textContent).toContain('Order: 1. cat, 2. mat');

    // Preview DOM renders the same sentence_match structure
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://packets.test/packets-make.html' });
    doms.push(dom);
    dom.window.scrollTo = () => {};
    const inst = cards.create(dom.window.document, dom.window);
    await inst.openWorksheet({ ...smLesson, pictures: true, symbols: null, matcher: null });
    const pSec = dom.window.document.querySelector('#print-worksheet-view section[data-activity="sentence_match"]');
    expect(pSec.querySelector('.pc-ws-sm-sentence').textContent).toBe('The cat sat on the mat.');
    expect(pSec.querySelectorAll('.pc-ws-sm-slot-box')).toHaveLength(2);
    expect(pSec.querySelectorAll('.pc-ws-sm-choice')).toHaveLength(3);
  });

  it('keeps packets-print-cards.css strictly monochrome and URL-free', () => {
    const css = read('packets-print-cards.css');
    const hexes = [...new Set((css.match(/#[0-9a-f]{3,8}\b/gi) || []).map((c) => c.toLowerCase()))];
    for (const hex of hexes) {
      expect(['#000000', '#ffffff', '#808080']).toContain(hex);
    }
    expect(css).not.toMatch(/https?:\/\/|\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
  });
});
