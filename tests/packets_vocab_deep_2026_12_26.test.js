import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

const parts = {};
parts.window = parts;
new Function('window', read('word_sounds_take_home_loader.js')).call(parts, parts);
const TH = parts.AlloWordSoundsTakeHome;
const V = require('../packet_vocab_builder.js');
const bank = require('./fixtures/packets_vocab_bank_fixture.js');
const morphBank = require('../packets_morphology_bank.js');
globalThis.AlloMorphologyBank = morphBank;
const zipApi = require('../packets_zip.js');
globalThis.AlloPacketZip = zipApi;

await bank.load();

describe('Wave 2 — Deep Academic Vocabulary Studio', () => {
  it('registers all 4 deep check adapters in loader and packet_vocab_builder.TYPES', () => {
    const deepIds = ['vocab_example_sort', 'vocab_context_clue', 'vocab_word_parts', 'vocab_own_it'];
    for (const id of deepIds) {
      expect(TH.CHECK_ADAPTERS[id], id).toBeTruthy();
      expect(typeof TH.CHECK_ADAPTERS[id].prepare).toBe('function');
      expect(typeof TH.CHECK_ADAPTERS[id].render).toBe('function');
      expect(typeof TH.CHECK_ADAPTERS[id].score).toBe('function');
    }
    const typeIds = V.TYPES.map((t) => t.id);
    expect(typeIds).toEqual(expect.arrayContaining(['example_sort', 'context_clue', 'word_parts', 'own_it']));
  });

  it('builds and plays Example or Not?, Context-Clue Detective, Word Parts & Meaning, and Own It offline with strict CSP', () => {
    const rows = V.draftRows({
      words: ['adapt', 'camouflage', 'predator', 'habitat', 'unhappy', 'rebuild'],
      bank,
      edits: {
        unhappy: { def: 'feeling sad or not cheerful', example: 'Leo felt unhappy when his blue kite crashed into the clover.' },
        rebuild: { def: 'to construct something again after it breaks', example: 'The partners decided to rebuild their bridge using strong triangles.' },
      },
    });
    const lesson = V.lessonFromVocab({
      loader: TH,
      rows,
      types: ['example_sort', 'context_clue', 'word_parts', 'own_it'],
      mode: 'practice',
      morphBank,
    });
    const activities = lesson.blocks.map((b) => b.activity);
    expect(activities).toEqual(expect.arrayContaining(['vocab_example_sort', 'vocab_context_clue', 'vocab_word_parts', 'vocab_own_it']));

    const built = V.buildVocabPacket({ lesson, loader: TH, rows, bank, previewWords: true, morphBank });
    expect(built.html).toContain("connect-src 'none'");
    expect(built.html).toContain('data-vocab-preview-frayer');

    // Interactive JSDOM check of vocab_context_clue step-down rescue and clue highlight
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>');
    const doc = dom.window.document;
    const root = doc.getElementById('root');
    const supports = [];
    const answers = [];
    const el = (tag, attrs, children) => {
      const n = doc.createElement(tag);
      Object.entries(attrs || {}).forEach(([k, v]) => {
        if (v == null || v === false) return;
        if (k === 'text') n.textContent = String(v);
        else if (k === 'on') Object.entries(v).forEach(([ev, fn]) => n.addEventListener(ev, fn));
        else if (k === 'hidden') n.hidden = !!v;
        else n.setAttribute(k, v === true ? '' : String(v));
      });
      (children || []).forEach((c) => { if (c) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
      return n;
    };
    const ccBlock = lesson.blocks.find((b) => b.activity === 'vocab_context_clue');
    const ccItem = ccBlock.items[0];
    TH.CHECK_ADAPTERS.vocab_context_clue.render(ccItem, {
      root,
      el,
      L: TH.CHECK_ADAPTERS.vocab_context_clue.labels,
      check: false,
      isDone: () => false,
      support: (s) => supports.push(s),
      answer: (resp, ok) => { answers.push({ resp, ok }); return ok ? 'correct' : 'retry'; },
    });
    const wrongBtn = [...root.querySelectorAll('[data-choice]')].find((b) => !b.textContent.includes(ccItem.answer));
    wrongBtn.click();
    expect(supports).toContain('stepDownRescue');
    // At least 2 choices disabled (picked wrong + 1 step-down removed)
    expect([...root.querySelectorAll('[data-choice][aria-disabled="true"]')].length).toBeGreaterThanOrEqual(2);
  });

  it('builds a complete 4-Day Spaced Academic Vocabulary Cycle ZIP with Preview, Deep Practice, Own It, and Check', () => {
    const rows = V.draftRows({
      words: ['habitat', 'predator', 'prey', 'adapt', 'camouflage', 'ancient'],
      bank,
    });
    const cycle = V.buildDeepVocabCycleZip({
      loader: TH,
      rows,
      bank,
      title: 'Ecosystems Unit',
      zipApi,
      morphBank,
    });
    expect(cycle.files).toHaveLength(4);
    expect(cycle.files.map((f) => f.fileName)).toEqual([
      'Day1_Preview_and_Meanings.html',
      'Day2_Context_and_Examples.html',
      'Day3_Word_Parts_and_Own_It.html',
      'Day4_Quick_Check.html',
    ]);
    expect(cycle.files[3].mode).toBe('check');
    expect(cycle.bytes).toBeGreaterThan(20000);
  });
});
