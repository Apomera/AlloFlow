// @vitest-environment jsdom
// Wave 58: Cross-Maker Classroom UDL Defaults Sync via localStorage key 'alloflow-packets-packs-udl/1'
// Covers all 12 owned maker/customizer/results scripts:
// Choice, STEM Lab, Life Skills, Manipulatives, AAC, SEL, Playlist,
// Math Practice, Check (Math + Literacy CBM), Vocab, Results, and Print Cards / Worksheet Customizer.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const UDL_KEY = 'alloflow-packets-packs-udl/1';

const OWNED_FILES = [
  'packets-print-cards.js',
  'packets-vocab.js',
  'packets-math-practice.js',
  'packets-check.js',
  'packets-choice.js',
  'packets-stem-lab.js',
  'packets-life-skills.js',
  'packets-manipulatives.js',
  'packets-aac.js',
  'packets-sel.js',
  'packets-playlist.js',
  'packets-results.js',
];

const SAMPLE_UDL = {
  fontFamily: 'atkinson',
  pageSize: 'a4',
  form: 'B',
  bilingualLang: 'es',
};

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().window.close(); } catch (_) {}
  }
});

function mountPage(htmlFile, seedStorage = {}) {
  const html = read(htmlFile);
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/' + htmlFile,
  });
  opened.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:https://packets.test/mock';
  w.URL.revokeObjectURL = () => {};
  if (!w.crypto || !w.crypto.subtle) {
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  }

  for (const [k, v] of Object.entries(seedStorage)) {
    w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  }

  for (const src of headScripts) {
    w.eval(read(src));
  }
  if (d.readyState === 'loading') {
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  }

  return { dom, w, d, $: (id) => d.getElementById(id) };
}

function checkedBilingualCodes(d) {
  const host = d.getElementById('bilingual-langs');
  if (!host) return [];
  return [...host.querySelectorAll('input[type="checkbox"]:checked')].map((el) => String(el.value || '').toLowerCase());
}

function mountPrintCards(seedStorage = {}) {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/packets-make.html',
  });
  opened.push(dom);
  const w = dom.window;
  w.scrollTo = () => {};
  for (const [k, v] of Object.entries(seedStorage)) {
    w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  }
  w.eval(read('packets_station_bilingual.js'));
  w.eval(read('packets-print-cards.js'));
  return { dom, w, d: w.document, cards: w.AlloPacketPrintCards };
}

function sampleWordSoundsLesson() {
  return {
    title: 'Short Vowels Practice',
    blocks: [
      {
        activity: 'missing_letter',
        items: [
          { word: 'cat', letters: ['c', '', 't'], hiddenIndex: 1, target: 'a', options: ['a', 'e', 'i', 'o'] },
          { word: 'dog', letters: ['d', '', 'g'], hiddenIndex: 1, target: 'o', options: ['o', 'a', 'e', 'u'] },
          { word: 'sun', letters: ['s', '', 'n'], hiddenIndex: 1, target: 'u', options: ['u', 'a', 'i', 'o'] },
        ],
      },
    ],
  };
}

function sampleVocabState() {
  return {
    title: 'Habitat Vocabulary',
    entries: [
      { word: 'habitat', meaning: 'the natural home of an animal or plant', example: 'A pond is a frog habitat.' },
      { word: 'predator', meaning: 'an animal that hunts other animals', example: 'An owl is a quiet predator.' },
      { word: 'shelter', meaning: 'a safe place that protects an animal', example: 'A burrow gives shelter.' },
    ],
  };
}

function sampleReadAlongState() {
  return {
    title: 'The Fox in the Grass',
    sentences: [
      { text: 'The clever fox ran to its den.' },
      { text: 'It rested in the tall green grass.' },
    ],
  };
}

describe('Wave 58: Static Invariants Across All 12 Owned Scripts', () => {
  it('adds zero raw http(s) or protocol-relative URLs and wires alloflow-packets-packs-udl/1 across all 12 files', () => {
    const rawUrls = /(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/i;
    for (const file of OWNED_FILES) {
      const src = read(file);
      expect(src.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, ''), `${file} must have zero raw URLs`).not.toMatch(rawUrls);
      expect(src, `${file} must read alloflow-packets-packs-udl/1`).toContain(UDL_KEY);
    }
  });
});

describe('Wave 58: Shared Classroom UDL Defaults Sync (No Per-Maker Saved State)', () => {
  const FULL_FOUR_MAKERS = [
    { name: 'Choice', html: 'packets-choice.html', storeKey: 'alloflow-packets-choice/1' },
    { name: 'STEM Lab', html: 'packets-stem-lab.html', storeKey: 'alloflow-packets-stem-lab/1' },
    { name: 'Life Skills', html: 'packets-life-skills.html', storeKey: 'alloflow-packets-life-skills/1' },
    { name: 'Manipulatives', html: 'packets-manipulatives.html', storeKey: 'alloflow-packets-manipulatives/1' },
  ];

  for (const maker of FULL_FOUR_MAKERS) {
    it(`${maker.name} seeds font, pageSize, form, and homeLanguages from shared UDL defaults`, () => {
      const { d, $ } = mountPage(maker.html, { [UDL_KEY]: SAMPLE_UDL });
      expect($('f-ws-font').value).toBe('atkinson');
      expect($('f-ws-page-size').value).toBe('a4');
      expect($('f-ws-form').value).toBe('B');
      expect(checkedBilingualCodes(d)).toEqual(['es']);
    });
  }

  it('AAC and SEL seed Print Font and Page Size from shared UDL defaults', () => {
    const aac = mountPage('packets-aac.html', { [UDL_KEY]: SAMPLE_UDL });
    expect(aac.$('f-ws-font').value).toBe('atkinson');
    expect(aac.$('f-ws-page-size').value).toBe('a4');

    const sel = mountPage('packets-sel.html', { [UDL_KEY]: SAMPLE_UDL });
    expect(sel.$('f-ws-font').value).toBe('atkinson');
    expect(sel.$('f-ws-page-size').value).toBe('a4');
  });

  it('Playlist seeds Print Font, Page Size, and homeLanguages from shared UDL defaults', () => {
    const pl = mountPage('packets-playlist.html', { [UDL_KEY]: SAMPLE_UDL });
    expect(pl.$('f-ws-font').value).toBe('atkinson');
    expect(pl.$('f-ws-page-size').value).toBe('a4');
    expect(checkedBilingualCodes(pl.d)).toEqual(['es']);
  });

  it('Vocab seeds #bilingual-langs from shared bilingualLang', () => {
    const voc = mountPage('packets-vocab.html', { [UDL_KEY]: SAMPLE_UDL });
    expect(checkedBilingualCodes(voc.d)).toEqual(['es']);
  });

  it('Math Practice seeds Print Font, Page Size, Form (A/B/C), and #bilingual-langs from shared UDL defaults', () => {
    // Wave 151 added a native Atkinson Hyperlegible option to Math Practice
    const mp = mountPage('packets-math-practice.html', { [UDL_KEY]: SAMPLE_UDL });
    expect(mp.$('f-ws-font').value).toBe('atkinson');
    expect(mp.$('f-ws-page-size').value).toBe('a4');
    expect(mp.$('f-ws-form').value).toBe('B');
    expect(checkedBilingualCodes(mp.d)).toEqual(['es']);

    // Direct match for opendyslexic + Form C
    const mp2 = mountPage('packets-math-practice.html', {
      [UDL_KEY]: { fontFamily: 'opendyslexic', pageSize: 'a4', form: 'C', bilingualLang: 'fr' },
    });
    expect(mp2.$('f-ws-font').value).toBe('opendyslexic');
    expect(mp2.$('f-ws-page-size').value).toBe('a4');
    expect(mp2.$('f-ws-form').value).toBe('C');
    expect(checkedBilingualCodes(mp2.d)).toEqual(['fr']);

    // Shared form 'mix' safely leaves Math Practice form at 'A' (only A/B/C supported)
    const mpMix = mountPage('packets-math-practice.html', {
      [UDL_KEY]: { fontFamily: 'lexend', pageSize: 'letter', form: 'mix', bilingualLang: '' },
    });
    expect(mpMix.$('f-ws-form').value).toBe('A');
  });

  it('Check seeds Math (#f-math-print-font, #f-docx-page-size) and Literacy CBM (#f-lit-font, #f-lit-page-size)', () => {
    const chk = mountPage('packets-check.html', { [UDL_KEY]: SAMPLE_UDL });
    expect(chk.$('f-math-print-font').value).toBe('atkinson');
    expect(chk.$('f-docx-page-size').value).toBe('a4');
    expect(chk.$('f-lit-font').value).toBe('atkinson');
    expect(chk.$('f-lit-page-size').value).toBe('a4');
  });

  it('Results seeds #f-report-font, #f-report-page-size, and #f-report-lang from shared UDL defaults', () => {
    const res = mountPage('packets-results.html', { [UDL_KEY]: SAMPLE_UDL });
    expect(res.$('f-report-font').value).toBe('atkinson');
    expect(res.$('f-report-page-size').value).toBe('a4');
    expect(res.$('f-report-lang').value).toBe('es');
  });

  it('packets-print-cards inherits shared UDL defaults across Word Sounds, Vocab, and Read-Along models & modals while honoring explicit overrides', () => {
    const { cards } = mountPrintCards({ [UDL_KEY]: SAMPLE_UDL });

    // 1. Word Sounds normalizer inherits shared defaults when options omit UDL fields
    const wsModel = cards.normalizeWorksheetModel(sampleWordSoundsLesson(), { pictures: false });
    expect(wsModel.fontFamily).toBe('atkinson');
    expect(wsModel.pageSize).toBe('a4');
    expect(wsModel.form).toBe('B');
    expect(wsModel.bilingualLang).toBe('es');

    // Explicit options win over shared defaults
    const wsExplicit = cards.normalizeWorksheetModel(sampleWordSoundsLesson(), {
      pictures: false,
      fontFamily: 'arial',
      pageSize: 'letter',
      form: 'A',
      bilingualLang: '',
    });
    expect(wsExplicit.fontFamily).toBe('arial');
    expect(wsExplicit.pageSize).toBe('letter');
    expect(wsExplicit.form).toBe('A');
    expect(wsExplicit.bilingualLang).toBe('');

    // 2. Vocab normalizer inherits shared defaults & respects explicit overrides
    const vocModel = cards.normalizeVocabWorksheetModel(sampleVocabState(), { pictures: false });
    expect(vocModel.fontFamily).toBe('atkinson');
    expect(vocModel.pageSize).toBe('a4');
    expect(vocModel.form).toBe('B');
    expect(vocModel.bilingualLang).toBe('es');

    const vocExplicit = cards.normalizeVocabWorksheetModel(sampleVocabState(), {
      pictures: false,
      fontFamily: 'opendyslexic',
      pageSize: 'letter',
      form: 'C',
      bilingualLang: 'fr',
    });
    expect(vocExplicit.fontFamily).toBe('opendyslexic');
    expect(vocExplicit.pageSize).toBe('letter');
    expect(vocExplicit.form).toBe('C');
    expect(vocExplicit.bilingualLang).toBe('fr');

    // 3. Read-Along normalizer inherits shared defaults & respects explicit overrides
    const raModel = cards.buildReadAlongWorksheetModel(sampleReadAlongState(), {});
    expect(raModel.fontFamily).toBe('atkinson');
    expect(raModel.pageSize).toBe('a4');
    expect(raModel.bilingualLang).toBe('es');

    const raExplicit = cards.buildReadAlongWorksheetModel(sampleReadAlongState(), {
      fontFamily: 'arial',
      pageSize: 'letter',
      bilingualLang: '',
    });
    expect(raExplicit.fontFamily).toBe('arial');
    expect(raExplicit.pageSize).toBe('letter');
    expect(raExplicit.bilingualLang).toBe('');
  });
});

describe('Wave 58: Per-Maker Saved State Wins Over Shared Defaults', () => {
  it('Choice, STEM Lab, Life Skills, and Manipulatives honor per-maker saved state over shared UDL defaults', () => {
    const cases = [
      { html: 'packets-choice.html', key: 'alloflow-packets-choice/1' },
      { html: 'packets-stem-lab.html', key: 'alloflow-packets-stem-lab/1' },
      { html: 'packets-life-skills.html', key: 'alloflow-packets-life-skills/1' },
      { html: 'packets-manipulatives.html', key: 'alloflow-packets-manipulatives/1' },
    ];
    for (const c of cases) {
      const { d, $ } = mountPage(c.html, {
        [UDL_KEY]: SAMPLE_UDL,
        [c.key]: {
          wsFont: 'opendyslexic',
          wsPageSize: 'letter',
          wsForm: 'C',
          homeLanguages: ['fr'],
        },
      });
      expect($('f-ws-font').value, c.html).toBe('opendyslexic');
      expect($('f-ws-page-size').value, c.html).toBe('letter');
      expect($('f-ws-form').value, c.html).toBe('C');
      expect(checkedBilingualCodes(d), c.html).toEqual(['fr']);
    }
  });

  it('AAC, SEL, and Playlist honor per-maker saved state over shared UDL defaults', () => {
    const aac = mountPage('packets-aac.html', {
      [UDL_KEY]: SAMPLE_UDL,
      'alloflow-packets-aac:v1': { wsFont: 'andika', wsPageSize: 'letter' },
    });
    expect(aac.$('f-ws-font').value).toBe('andika');
    expect(aac.$('f-ws-page-size').value).toBe('letter');

    const sel = mountPage('packets-sel.html', {
      [UDL_KEY]: SAMPLE_UDL,
      'alloflow-packets-sel/1': { wsFont: 'lexend', wsPageSize: 'letter' },
    });
    expect(sel.$('f-ws-font').value).toBe('lexend');
    expect(sel.$('f-ws-page-size').value).toBe('letter');

    const pl = mountPage('packets-playlist.html', {
      [UDL_KEY]: SAMPLE_UDL,
      'alloflow-packets-playlist/1': { wsFont: 'opendyslexic', wsPageSize: 'letter', homeLanguages: ['vi'] },
    });
    expect(pl.$('f-ws-font').value).toBe('opendyslexic');
    expect(pl.$('f-ws-page-size').value).toBe('letter');
    expect(checkedBilingualCodes(pl.d)).toEqual(['vi']);
  });

  it('Vocab, Math Practice, and Check honor per-maker saved state over shared UDL defaults', () => {
    const voc = mountPage('packets-vocab.html', {
      [UDL_KEY]: SAMPLE_UDL,
      'alloflow-packets-vocab/1': { v: 1, words: 'cat\ndog', homeLanguages: ['pt'] },
    });
    expect(checkedBilingualCodes(voc.d)).toEqual(['pt']);

    const mp = mountPage('packets-math-practice.html', {
      [UDL_KEY]: SAMPLE_UDL,
      'alloflow-packets-math-practice/1': { v: 1, kind: 'add', homeLanguages: ['zh'] },
    });
    expect(checkedBilingualCodes(mp.d)).toEqual(['zh']);
    expect(mp.$('f-ws-font').value).toBe('arial');
    expect(mp.$('f-ws-page-size').value).toBe('letter');
    expect(mp.$('f-ws-form').value).toBe('A');

    // Wave 149: packets-check/1 does not save print font/page size, so returning Check teachers still inherit shared UDL print defaults
    const chk = mountPage('packets-check.html', {
      [UDL_KEY]: SAMPLE_UDL,
      'alloflow-packets-check/1': { v: 1, check: 'math_computation' },
    });
    expect(chk.$('f-math-print-font').value).toBe('atkinson');
    expect(chk.$('f-docx-page-size').value).toBe('a4');
    expect(chk.$('f-lit-font').value).toBe('atkinson');
    expect(chk.$('f-lit-page-size').value).toBe('a4');
  });
});

describe('Wave 58: Absent, Malformed, or Disallowed Shared UDL Values Keep Defaults 100% Identical', () => {
  const BAD_SEEDS = [
    { label: 'absent key', seed: {} },
    { label: 'malformed JSON', seed: { [UDL_KEY]: '{not-valid-json' } },
    {
      label: 'disallowed enum values',
      seed: {
        [UDL_KEY]: {
          fontFamily: 'comic-sans-injected',
          pageSize: 'tabloid',
          form: 'Z',
          bilingualLang: 'xx',
        },
      },
    },
  ];

  for (const { label, seed } of BAD_SEEDS) {
    it(`keeps built-in defaults unchanged with zero errors when shared UDL is ${label}`, () => {
      for (const html of ['packets-choice.html', 'packets-stem-lab.html', 'packets-life-skills.html', 'packets-manipulatives.html']) {
        const { d, $ } = mountPage(html, seed);
        expect($('f-ws-font').value, html).toBe('arial');
        expect($('f-ws-page-size').value, html).toBe('letter');
        expect($('f-ws-form').value, html).toBe('A');
        expect(checkedBilingualCodes(d), html).toEqual([]);
      }

      const aac = mountPage('packets-aac.html', seed);
      expect(aac.$('f-ws-font').value).toBe('arial');
      expect(aac.$('f-ws-page-size').value).toBe('letter');

      const sel = mountPage('packets-sel.html', seed);
      expect(sel.$('f-ws-font').value).toBe('arial');
      expect(sel.$('f-ws-page-size').value).toBe('letter');

      const pl = mountPage('packets-playlist.html', seed);
      expect(pl.$('f-ws-font').value).toBe('arial');
      expect(pl.$('f-ws-page-size').value).toBe('letter');
      expect(checkedBilingualCodes(pl.d)).toEqual([]);

      const voc = mountPage('packets-vocab.html', seed);
      expect(checkedBilingualCodes(voc.d)).toEqual([]);

      const mp = mountPage('packets-math-practice.html', seed);
      expect(mp.$('f-ws-font').value).toBe('arial');
      expect(mp.$('f-ws-page-size').value).toBe('letter');
      expect(mp.$('f-ws-form').value).toBe('A');
      expect(checkedBilingualCodes(mp.d)).toEqual([]);

      const chk = mountPage('packets-check.html', seed);
      expect(chk.$('f-math-print-font').value).toBe('arial');
      expect(chk.$('f-docx-page-size').value).toBe('letter');
      expect(chk.$('f-lit-font').value).toBe('arial');
      expect(chk.$('f-lit-page-size').value).toBe('letter');

      const res = mountPage('packets-results.html', seed);
      expect(res.$('f-report-font').value).toBe('arial');
      expect(res.$('f-report-page-size').value).toBe('letter');
      expect(res.$('f-report-lang').value).toBe('');

      const { cards } = mountPrintCards(seed);
      const ws = cards.normalizeWorksheetModel(sampleWordSoundsLesson(), { pictures: false });
      expect(ws.fontFamily).toBe('arial');
      expect(ws.pageSize).toBe('letter');
      expect(ws.form).toBe('A');
      expect(ws.bilingualLang).toBe('');

      const vm = cards.normalizeVocabWorksheetModel(sampleVocabState(), { pictures: false });
      expect(vm.fontFamily).toBe('arial');
      expect(vm.pageSize).toBe('letter');
      expect(vm.form).toBe('A');
      expect(vm.bilingualLang).toBe('');

      const ra = cards.buildReadAlongWorksheetModel(sampleReadAlongState(), {});
      expect(ra.fontFamily).toBe('arial');
      expect(ra.pageSize).toBe('letter');
      expect(ra.bilingualLang).toBe('');
    });
  }
});
