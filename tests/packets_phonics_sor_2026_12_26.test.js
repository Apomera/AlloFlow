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
const HW = require('../packets_heart_words_en.js');
const ladder = require('../word_sounds_take_home/help_ladder.js');
const minibooks = require('../packets_pathway_minibooks.js');
const l1Mod = require('../packets_l1_phonology.js');

describe('Wave 3 — Science-of-Reading Depth in Phonics & Word Sounds', () => {
  it('ships 112 Heart Words with 100% word_audio_shards coverage and valid grapheme/heartIndices bounds', () => {
    expect(HW.HEART_WORDS.length).toBeGreaterThanOrEqual(110);
    const shardIdx = JSON.parse(read('word_audio_shards/index.json')).words || {};
    const missing = HW.HEART_WORDS.filter((w) => !Object.prototype.hasOwnProperty.call(shardIdx, w.word.toLowerCase()));
    expect(missing).toEqual([]);
    for (const w of HW.HEART_WORDS) {
      expect(w.graphemes.join('').toLowerCase(), w.word).toBe(w.word.toLowerCase());
      expect(w.heartIndices.length, w.word).toBeGreaterThanOrEqual(1);
      for (const hi of w.heartIndices) {
        expect(hi).toBeGreaterThanOrEqual(0);
        expect(hi).toBeLessThan(w.graphemes.length);
      }
      expect(w.heartRule.length).toBeGreaterThan(10);
      expect(w.sentence.length).toBeGreaterThan(10);
    }
  });

  it('builds offline Heart Words packet with L1 minimal-pair warm-up and connected decodable text transfer under strict CSP', () => {
    const built = HW.buildHeartWordsPacket({
      loader: TH,
      tier: 'k',
      count: 6,
      mode: 'practice',
      includeDecodableTransfer: true,
      decodableStep: 3,
      minibooks,
      l1WarmupLang: 'es',
      l1Module: l1Mod,
    });
    expect(built.html).toContain("connect-src 'none'");
    expect(built.lesson.blocks.map((b) => b.activity)).toEqual(['contrast_warmup', 'heart_words', 'decodable_transfer']);

    const chk = HW.buildHeartWordsPacket({ loader: TH, tier: '1', count: 5, mode: 'check' });
    expect(chk.html).toContain("connect-src 'none'");
    expect(chk.lesson.mode).toBe('probe');
    expect(chk.lesson.blocks.map((b) => b.activity)).toEqual(['heart_words']);
  });

  it('builds and runs offline Word Chaining (1-sound-swap) packet with step-by-step slot + tile check', () => {
    const built = HW.buildWordChainPacket({
      loader: TH,
      chainId: 'digraphs',
      mode: 'practice',
      includeDecodableTransfer: true,
      decodableStep: 4,
      minibooks,
    });
    expect(built.html).toContain("connect-src 'none'");
    expect(built.stepCount).toBe(5);
    expect(built.lesson.blocks.map((b) => b.activity)).toEqual(['word_chain', 'decodable_transfer']);

    const firstItem = built.lesson.blocks[0].items[0];
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>');
    const doc = dom.window.document;
    const root = doc.getElementById('root');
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
    const results = [];
    TH.CHECK_ADAPTERS.word_chain.render(firstItem, {
      root,
      el,
      L: TH.CHECK_ADAPTERS.word_chain.labels,
      check: false,
      isDone: () => false,
      support: () => {},
      answer: (resp, ok) => { results.push({ resp, ok }); return ok ? 'correct' : 'retry'; },
    });
    const [slotIdx, tileVal] = firstItem.answer.split(':');
    root.querySelector(`[data-wc-slot="${slotIdx}"]`).click();
    root.querySelector(`[data-wc-tile="${tileVal}"]`).click();
    root.querySelector('[data-wc-submit]').click();
    expect(results).toEqual([{ resp: firstItem.answer, ok: true }]);
  });

  it('extends help_ladder with graduated decoding steps while preserving the 5 PA ladder activities', () => {
    expect(ladder.LADDER_ACTIVITIES).toEqual(['blending', 'segmentation', 'isolation', 'counting', 'manipulation']);
    expect(ladder.supportsDecodingLadder('decoding')).toBe(true);
    expect(ladder.supportsDecodingLadder('heart_words')).toBe(true);
    expect(ladder.supportsDecodingLadder('word_chain')).toBe(true);
    const plan = ladder.normalizePlan({ mode: 'practice', ladder: 'full' });
    expect(ladder.decodingStepsFor(plan)).toEqual(['again', 'chunk', 'cue', 'model']);
    expect(ladder.nextDecodingStep(plan, { correct: false, done: false, stepsSeen: ['again'] })).toBe('chunk');
    expect(ladder.nextDecodingStep(ladder.normalizePlan({ mode: 'check' }), { correct: false, done: false, stepsSeen: [] })).toBeNull();
  });
});
