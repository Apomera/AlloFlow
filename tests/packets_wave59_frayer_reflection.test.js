// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (file) => readFileSync(file, 'utf8');
const cards = require('../packets-print-cards.js');
const bilingualMod = require('../packets_station_bilingual.js');

const PNG_1X1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

// 2026-11-30: packets_check_directions.js before the builder (a vocabulary check gets "Hear the directions").
const VOCAB_SCRIPTS = [
  'packets-page.js', 'word_sounds_take_home_loader.js', 'packets_verify_core.js', 'packets_reopen.js',
  'packets_zip.js', 'packets_handoff.js', 'packets_my_words.js', 'packets_vocab_bank_en.js',
  'word_sounds_symbols_en.js', 'reading_symbols_ext_en.js', 'word_picture_semantic_en.js', 'word_picture_matcher.js',
  'word_sounds_packet_builder.js', 'packets_vocab_media.js', 'packets_check_directions.js', 'packet_vocab_builder.js', 'packets-print-cards.js',
  'packets_word_starters.js', 'packets_station_bilingual.js', 'packets-vocab.js',
];

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

function extractCssColors(htmlOrCss) {
  return [...new Set((String(htmlOrCss).match(/#[0-9a-f]{3,8}\b/gi) || []).map((c) => c.toLowerCase()))];
}

function makeWsLesson() {
  return {
    title: 'Short Vowel Check-In',
    blocks: [
      {
        activity: 'missing_letter',
        items: [
          { word: 'cat', letters: ['c', '', 't'], hiddenIndex: 1, target: 'a', options: ['a', 'e', 'i', 'o'] },
          { word: 'dog', letters: ['d', '', 'g'], hiddenIndex: 1, target: 'o', options: ['o', 'a', 'e', 'u'] },
        ],
      },
    ],
  };
}

function makeVocabState(count = 4) {
  const pool = [
    { word: 'habitat', meaning: 'the natural home of an animal or plant', example: 'A pond is a frog habitat.', picture: PNG_1X1 },
    { word: 'predator', meaning: 'an animal that hunts other animals', example: 'An owl is a quiet predator.', picture: PNG_1X1 },
    { word: 'prey', meaning: 'an animal hunted by another animal', example: 'Rabbits are prey for foxes.', picture: PNG_1X1 },
    { word: 'shelter', meaning: 'a safe place that protects an animal', example: 'A burrow gives shelter from rain.', picture: PNG_1X1 },
    { word: 'adapt', meaning: 'to change so you can live well in a place', example: 'Polar bears adapt to icy weather.', picture: PNG_1X1 },
    { word: 'camouflage', meaning: 'colors or patterns that help hide something', example: 'Green fur gives camouflage in moss.', picture: PNG_1X1 },
    { word: 'migration', meaning: 'a seasonal trip from one region to another', example: 'Geese begin migration in autumn.', picture: PNG_1X1 },
  ];
  return {
    title: 'Ecosystem Vocabulary',
    entries: pool.slice(0, count),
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
    ],
    questions: [
      { kind: 'mc', prompt: 'Where did the fox rest?', choices: ['In the tall grass', 'On the roof'], answer: 0 },
    ],
  };
}

describe('Wave 59 Task 1: Optional UDL Self-Reflection Footer (default false, opt-in true)', () => {
  it('omits self-reflection footer by default and renders crisp monochrome UDL Guideline 9 strip when selfReflection: true across Word Sounds, Vocab, and Read-Along HTML', () => {
    const wsOff = cards.buildWordSoundsWorksheetHtml(makeWsLesson(), { pictures: false });
    const vocabOff = cards.buildVocabWorksheetHtml(makeVocabState(), { pictures: false });
    const raOff = cards.buildReadAlongWorksheetHtml(makeReadAlongState());

    for (const html of [wsOff, vocabOff, raOff]) {
      const doc = new JSDOM(html).window.document;
      expect(doc.querySelector('.ws-self-reflect')).toBeNull();
      expect(doc.querySelector('[data-self-reflection]')).toBeNull();
      expect(html).not.toContain('How did this feel?');
      expect(cards.extractWorksheetTemplate(html).selfReflection).toBe(false);
    }

    const wsOn = cards.buildWordSoundsWorksheetHtml(makeWsLesson(), { pictures: false, selfReflection: true });
    const vocabOn = cards.buildVocabWorksheetHtml(makeVocabState(), { pictures: false, selfReflection: true });
    const raOn = cards.buildReadAlongWorksheetHtml(makeReadAlongState(), { selfReflection: true });

    for (const html of [wsOn, vocabOn, raOn]) {
      const doc = new JSDOM(html).window.document;
      const box = doc.querySelector('.ws-self-reflect[data-self-reflection="true"]');
      expect(box).not.toBeNull();
      expect(box.textContent).toContain('How did this feel?');
      expect(box.textContent).toContain('Felt confident');
      expect(box.textContent).toContain('Needed a little help');
      expect(box.textContent).toContain('Want more practice');
      expect(box.textContent).toContain('One thing I noticed or want to ask:');
      expect(box.querySelectorAll('.ws-checkbox')).toHaveLength(3);
      expect(box.querySelector('.ws-self-reflect-line')).not.toBeNull();
      expect(cards.extractWorksheetTemplate(html).selfReflection).toBe(true);
      expect(html).not.toMatch(/https?:\/\/|\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
    }
  });

  it('wires #pc-<prefix>-cust-reflection checkbox in live preview DOM and passes selfReflection to all 3 DOCX model builders', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-make.html',
    });
    doms.push(dom);
    const w = dom.window;
    const d = w.document;
    w.scrollTo = () => {};
    const inst = cards.create(d, w);

    // 1. Word Sounds preview + checkbox
    await inst.openWorksheet({ ...makeWsLesson(), pictures: false });
    const wsChk = d.getElementById('pc-ws-cust-reflection');
    expect(wsChk).not.toBeNull();
    expect(wsChk.checked).toBe(false);
    expect(d.querySelector('#print-worksheet-view .pc-ws-self-reflect')).toBeNull();
    wsChk.checked = true;
    wsChk.dispatchEvent(new w.Event('change', { bubbles: true }));
    const wsReflect = d.querySelector('#print-worksheet-view .pc-ws-self-reflect[data-self-reflection="true"]');
    expect(wsReflect).not.toBeNull();
    expect(wsReflect.textContent).toContain('How did this feel?');
    expect(wsReflect.querySelectorAll('.pc-ws-checkbox')).toHaveLength(3);
    inst.closeWorksheet();

    // 2. Vocab preview + checkbox
    await inst.openVocabWorksheet({ ...makeVocabState(), pictures: false });
    const vChk = d.getElementById('pc-vocab-cust-reflection');
    expect(vChk).not.toBeNull();
    expect(vChk.checked).toBe(false);
    expect(d.querySelector('#print-vocab-worksheet-view .pc-ws-self-reflect')).toBeNull();
    vChk.checked = true;
    vChk.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.querySelector('#print-vocab-worksheet-view .pc-ws-self-reflect[data-self-reflection="true"]')).not.toBeNull();
    inst.closeVocabWorksheet();

    // 3. Read-Along preview + checkbox
    inst.openReadAlongWorksheet(makeReadAlongState());
    const raChk = d.getElementById('pc-ra-cust-reflection');
    expect(raChk).not.toBeNull();
    expect(raChk.checked).toBe(false);
    expect(d.querySelector('#print-read-along-worksheet-view .pc-ws-self-reflect')).toBeNull();
    raChk.checked = true;
    raChk.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.querySelector('#print-read-along-worksheet-view .pc-ws-self-reflect[data-self-reflection="true"]')).not.toBeNull();
    inst.closeReadAlongWorksheet();

    // 4. DOCX model builders default false and propagate true
    expect(inst.buildWordSoundsDocxModel(cards.normalizeWorksheetModel(makeWsLesson(), { pictures: false })).selfReflection).toBe(false);
    expect(inst.buildWordSoundsDocxModel(cards.normalizeWorksheetModel(makeWsLesson(), { pictures: false, selfReflection: true })).selfReflection).toBe(true);

    expect(inst.buildVocabDocxModel(cards.normalizeVocabWorksheetModel(makeVocabState(), { pictures: false })).selfReflection).toBe(false);
    expect(inst.buildVocabDocxModel(cards.normalizeVocabWorksheetModel(makeVocabState(), { pictures: false, selfReflection: true })).selfReflection).toBe(true);

    expect(inst.buildReadAlongDocxModel(cards.buildReadAlongWorksheetModel(makeReadAlongState())).selfReflection).toBe(false);
    expect(inst.buildReadAlongDocxModel(cards.buildReadAlongWorksheetModel(makeReadAlongState(), { selfReflection: true })).selfReflection).toBe(true);
  });
});

describe('Wave 59 Task 2A: 4-Quadrant Frayer Model Printable HTML (buildVocabFrayerHtml)', () => {
  it('renders 2 Frayer cards per page with 4 labeled quadrants, A4 + OpenDyslexic, Arabic RTL bilingual header, pictures, prefill, and optional selfReflection', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-vocab.html',
    });
    doms.push(dom);
    dom.window.AlloPacketStationBilingual = bilingualMod;
    dom.window.eval(read('packets-print-cards.js'));

    const html = dom.window.AlloPacketPrintCards.buildVocabFrayerHtml(makeVocabState(4), {
      fontFamily: 'opendyslexic',
      pageSize: 'a4',
      bilingualLang: 'ar',
      pictures: true,
      prefill: true,
      selfReflection: true,
    });

    expect(html).toContain("script-src 'none'");
    expect(html).toContain('@page{size:A4;margin:12mm}');
    expect(html).toContain('OpenDyslexic');
    expect(html).not.toMatch(/https?:\/\/|\/\/[a-z0-9.-]+\.[a-z]{2,}/i);

    const styleMatch = /<style>([\s\S]*?)<\/style>/.exec(html);
    expect(styleMatch).not.toBeNull();
    for (const hex of extractCssColors(styleMatch[1])) {
      expect(['#000000', '#ffffff', '#808080']).toContain(hex);
    }

    const doc = new JSDOM(html).window.document;
    expect(doc.body.getAttribute('data-page-size')).toBe('a4');
    expect(doc.body.getAttribute('data-font-family')).toBe('opendyslexic');

    // Bilingual Arabic RTL box
    const biBox = doc.querySelector('.ws-bilingual-box[data-bilingual-lang="ar"]');
    expect(biBox).not.toBeNull();
    expect(biBox.getAttribute('dir')).toBe('rtl');
    expect(biBox.textContent).toContain('العربية');

    // 4 words -> 2 pages, 2 cards per page
    const pages = [...doc.querySelectorAll('.frayer-page')];
    expect(pages).toHaveLength(2);
    expect(pages[0].querySelectorAll('.frayer-card')).toHaveLength(2);
    expect(pages[1].querySelectorAll('.frayer-card')).toHaveLength(2);

    // Each card has Target Word center + 4 quadrants + picture + prefilled definition
    const firstCard = pages[0].querySelector('.frayer-card');
    expect(firstCard.querySelector('.frayer-target-word').textContent).toBe('habitat');
    const qTitles = [...firstCard.querySelectorAll('.frayer-q-title')].map((n) => n.textContent);
    expect(qTitles).toEqual(['Definition', 'Characteristics / Picture', 'Examples', 'Non-Examples']);
    expect(firstCard.querySelector('[data-quadrant="definition"]').textContent).toContain('the natural home of an animal or plant');
    expect(firstCard.querySelector('[data-quadrant="characteristics"] img.frayer-pic')).not.toBeNull();
    expect(firstCard.querySelector('[data-quadrant="examples"]').textContent).toContain('A pond is a frog habitat.');

    // Self-reflection footer rendered
    expect(doc.querySelector('.ws-self-reflect[data-self-reflection="true"]')).not.toBeNull();

    // When pictures: false and prefill: false, no img and no prefilled definitions
    const blankHtml = cards.buildVocabFrayerHtml(makeVocabState(2), { pictures: false, prefill: false });
    const blankDoc = new JSDOM(blankHtml).window.document;
    expect(blankDoc.querySelector('img.frayer-pic')).toBeNull();
    expect(blankDoc.querySelector('.frayer-prefill')).toBeNull();
    expect(blankDoc.querySelector('.ws-self-reflect')).toBeNull();
  });
});

describe('Wave 59 Task 2B: 2-Sided Duplex Study Flashcards (buildVocabDuplexFlashcardsHtml)', () => {
  it('mirrors columns horizontally [w0, w1] -> [w1, w0] across odd/even duplex page breaks and honors A4, fontFamily, pictures, and syllables', () => {
    const mockSyl = {
      lookup: (w) => (w === 'habitat' ? { parts: ['hab', 'i', 'tat'] } : null),
    };
    const html = cards.buildVocabDuplexFlashcardsHtml(makeVocabState(7), {
      fontFamily: 'lexend',
      pageSize: 'a4',
      pictures: true,
      syllables: true,
      syllablesTable: mockSyl,
    });

    expect(html).toContain("script-src 'none'");
    expect(html).toContain('@page{size:A4;margin:12mm}');
    expect(html).toContain('Lexend');
    expect(html).toContain('break-before:page');
    expect(html).not.toMatch(/https?:\/\/|\/\/[a-z0-9.-]+\.[a-z]{2,}/i);

    const styleMatch = /<style>([\s\S]*?)<\/style>/.exec(html);
    for (const hex of extractCssColors(styleMatch[1])) {
      expect(['#000000', '#ffffff', '#808080']).toContain(hex);
    }

    const doc = new JSDOM(html).window.document;
    const pages = [...doc.querySelectorAll('.fc-page')];
    // 7 words -> 2 duplex sheets -> 4 pages (Front 1, Back 1, Front 2, Back 2)
    expect(pages).toHaveLength(4);
    expect(pages.map((p) => p.getAttribute('data-flashcard-side'))).toEqual(['front', 'back', 'front', 'back']);

    const slotWords = (pageEl) => [...pageEl.querySelectorAll('.fc-card')].map((c) => c.getAttribute('data-card-word') || null);

    // Sheet 1: 6 words -> Front rows [w0,w1], [w2,w3], [w4,w5]; Back rows [w1,w0], [w3,w2], [w5,w4]
    expect(slotWords(pages[0])).toEqual(['habitat', 'predator', 'prey', 'shelter', 'adapt', 'camouflage']);
    expect(slotWords(pages[1])).toEqual(['predator', 'habitat', 'shelter', 'prey', 'camouflage', 'adapt']);

    // Sheet 2: 1 word -> Front row 0 [migration, null]; Back row 0 [null, migration]
    expect(slotWords(pages[2])).toEqual(['migration', null, null, null, null, null]);
    expect(slotWords(pages[3])).toEqual([null, 'migration', null, null, null, null]);

    // Front has picture + syllable dots on 'habitat'
    const frontHabitat = pages[0].querySelector('[data-card-word="habitat"]');
    expect(frontHabitat.querySelector('img.fc-pic')).not.toBeNull();
    expect(frontHabitat.querySelectorAll('.pc-dot')).toHaveLength(2);

    // Back has subtle corner word label + definition + example sentence
    const backHabitat = pages[1].querySelector('[data-card-word="habitat"]');
    expect(backHabitat.querySelector('.fc-back-word').textContent).toBe('habitat');
    expect(backHabitat.querySelector('.fc-def').textContent).toContain('the natural home of an animal or plant');
    expect(backHabitat.querySelector('.fc-ex').textContent).toContain('A pond is a frog habitat.');
  });
});

describe('Wave 59 Task 3: Vocab Page Wiring (#print-frayer, #download-frayer-docx, #print-flashcards) & Invariants', () => {
  it('keeps packets-vocab.html at 21 scripts, zero inline style="", zero raw URLs, and strictly monochrome CSS', () => {
    const html = read('packets-vocab.html');
    const js = read('packets-vocab.js');
    const css = read('packets-print-cards.css');
    const doc = new JSDOM(html).window.document;

    expect(doc.querySelectorAll('script')).toHaveLength(21);
    expect(doc.querySelector('script[src="packets_studio_helpers.js"]')).toBeTruthy();
    expect(doc.querySelectorAll('style, [style]')).toHaveLength(0);
    expect(doc.getElementById('print-frayer')).not.toBeNull();
    expect(doc.getElementById('download-frayer-docx')).not.toBeNull();
    expect(doc.getElementById('print-flashcards')).not.toBeNull();

    expect(html + js + css).not.toMatch(/https?:\/\/|\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
    for (const hex of extractCssColors(css)) {
      expect(['#000000', '#ffffff', '#808080']).toContain(hex);
    }
  });

  it('wires #print-frayer, #download-frayer-docx, and #print-flashcards on packets-vocab.html in jsdom', async () => {
    const saved = [];
    const dom = new JSDOM(read('packets-vocab.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-vocab.html',
    });
    const w = dom.window;
    const d = w.document;
    doms.push(dom);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = (blob) => { saved.push(blob); return 'blob:v-' + saved.length; };
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () {
      if (saved.length) saved[saved.length - 1]._name = this.getAttribute('download');
    };

    for (const src of VOCAB_SCRIPTS) {
      if (src === 'packets_vocab_bank_en.js') {
        w.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
        continue;
      }
      w.eval(read(src));
    }
    await new Promise((r) => setTimeout(r, 15));

    // Type words and advance to Step 3
    const wordsEl = d.getElementById('f-words');
    wordsEl.value = 'habitat, predator, prey, cell';
    wordsEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 280));
    d.getElementById('next-1').click();
    d.getElementById('next-2').click();
    await new Promise((r) => setTimeout(r, 60));

    const frayerBtn = d.getElementById('print-frayer');
    const frayerDocxBtn = d.getElementById('download-frayer-docx');
    const flashBtn = d.getElementById('print-flashcards');
    expect(frayerBtn.hidden).toBe(false);
    expect(frayerDocxBtn.hidden).toBe(false);
    expect(flashBtn.hidden).toBe(false);

    // Click #print-frayer -> downloads Frayer HTML
    const beforeFrayer = saved.length;
    frayerBtn.click();
    expect(saved.length).toBeGreaterThan(beforeFrayer);
    const frayerBlob = saved[saved.length - 1];
    expect(frayerBlob._name).toMatch(/-frayer-models\.html$/);
    const frayerHtml = await frayerBlob.text();
    expect(frayerHtml).toContain('data-frayer="true"');
    expect(frayerHtml).toContain('Non-Examples');

    // Click #print-flashcards -> downloads Duplex Flashcards HTML
    const beforeFlash = saved.length;
    flashBtn.click();
    expect(saved.length).toBeGreaterThan(beforeFlash);
    const flashBlob = saved[saved.length - 1];
    expect(flashBlob._name).toMatch(/-study-flashcards\.html$/);
    const flashHtml = await flashBlob.text();
    expect(flashHtml).toContain('data-duplex-flashcards="true"');
    expect(flashHtml).toContain('data-flashcard-side="back"');

    // Click #download-frayer-docx -> invokes AlloPacketDocx.buildVocabFrayerDocx via lazy loader
    let docxPayload = null;
    let downloadedDocxRes = null;
    w.AlloPacketDocx = {
      buildVocabFrayerDocx: (payload, opts) => {
        docxPayload = payload;
        return { bytes: new Uint8Array([80, 75, 3, 4]), filename: opts.filename };
      },
      downloadDocx: (res) => { downloadedDocxRes = res; },
    };
    frayerDocxBtn.click();
    await new Promise((r) => setTimeout(r, 30));
    expect(docxPayload).not.toBeNull();
    expect(docxPayload.words.map((x) => x.word)).toEqual(['habitat', 'predator', 'prey', 'cell']);
    expect(docxPayload.fontFamily).toBe('arial');
    expect(docxPayload.pageSize).toBe('letter');
    expect(docxPayload.selfReflection).toBe(false);
    expect(downloadedDocxRes).not.toBeNull();
    expect(downloadedDocxRes.filename).toMatch(/-frayer-models\.docx$/);
  });
});
