import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { openMaker } from './helpers/packets_maker_page.js';

const require = createRequire(import.meta.url);
const verify = require('../packets_verify_core.js');
const hw = require('../packets_heart_words_en.js');
const read = (f) => readFileSync(f, 'utf8');

async function setup() {
  const page = await openMaker({ firstVisit: true, idb: null });
  const { d, w } = page;
  // Resolve the real optional scripts on demand. The small maker audio fixture
  // normally excludes common words handled by a separate bank in the main flow.
  const insert = d.head.appendChild.bind(d.head);
  d.head.appendChild = (node) => {
    const out = insert(node);
    if (node.tagName === 'SCRIPT' && node.onload) {
      const name = node.getAttribute('src');
      expect(name).toMatch(/^(?:packets?_[a-z_]+|packets_pathway_book_audio\/steps_\d\d_\d\d)\.js$/);
      w.eval(read(name));
      node.onload();
    }
    return out;
  };
  const words = Object.keys(JSON.parse(read('word_audio_shards/index.json')).words);
  const tiny = 'data:audio/mpeg;base64,SUQzAwAAAAAA';
  const contents = JSON.stringify(Object.fromEntries(words.map((word) => [word, tiny])));
  const index = JSON.stringify({
    format: 'alloflow-word-audio-index/1',
    words: Object.fromEntries(words.map((word) => [word, 'a'])),
    shards: { a: { file: 'a.json', words: words.length, bytes: contents.length } },
  });
  const serve = w.fetch;
  w.fetch = (url, opts) => !String(url).startsWith('word_audio_shards/') ? serve(url, opts) : Promise.resolve({
    ok: true, status: 200, headers: { get: () => null }, text: async () => url.endsWith('index.json') ? index : contents,
  });
  page.makeExtra = async (kind, options = {}) => {
    page.set('f-sor-kind', kind);
    for (const [field, value] of Object.entries(options)) page.set('f-sor-' + field, value);
    const buttons = [...d.querySelectorAll('.sor-downloads button')].filter((el) => page.seen(el.id));
    expect(buttons.map((el) => el.id)).toEqual(['btn-sor-' + kind]);
    const n = page.downloads.length;
    buttons[0].click();
    await page.until(() => !buttons[0].disabled, 'download ' + kind);
    expect(page.downloads.length, page.$('sor-tools-status').textContent).toBe(n + 1);
    const { href, name } = page.downloads[n];
    const file = page.files[Number(href.split('/').pop()) - 1];
    expect(page.$('sor-tools-status').textContent).toContain(name);
    return file.body;
  };
  return page;
}

function lesson(html) {
  expect(verify.verifyPacket(html).result).toBe('closed');
  return JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]);
}

describe('Independent phonics files in the maker', () => {
  it('preserves the exact live word chain and blocks skipped or incomplete tile swaps', () => {
    const chain = require('../packets_chain_teach_studio.js');
    const { studentChainPlan } = chain;
    expect(studentChainPlan('cat → chat → chap').steps[1].graphemes).toEqual(['ch', 'a', 't']);
    expect(studentChainPlan('chap, chip, chop, chin').problem).toContain('“chop” → “chin”');
    expect(studentChainPlan('bat, bat').problem).toContain('one tile');
    expect(studentChainPlan('bat, bath, bat!').problem).toContain('word 3');
    expect(studentChainPlan(Array(18).fill('hat').join(',')).problem).toContain('16');
    for (const preset of chain.PRESETS) {
      const plan = studentChainPlan(preset.words.join('\n'));
      if (preset.id === 'vce_magic_e_chain') {
        expect(plan.problem).toContain('“cap” → “cape”');
        expect(plan.steps).toBeUndefined();
        continue;
      }
      expect(plan.problem).toBeUndefined();
      const built = hw.buildWordChainItems(plan.steps);
      expect(built.items.map(item => item.fromWord)).toEqual(preset.words.slice(0, -1));
      expect(built.items.map(item => item.word)).toEqual(preset.words.slice(1));
    }
  });

  it('offers one action at a time, builds all nine files and leaves the original activities alone', async () => {
    const page = await setup();
    try {
      const before = page.$('quick-line').textContent;
      const heart = lesson(await page.makeExtra('heart-words', { 'hw-tier': '2' }));
      expect(heart.blocks[0].items[0].word).toBe('heart');
      page.$('f-sor-chain-decodable').checked = true;
      const chain = lesson(await page.makeExtra('word-chain', { 'hw-mode': 'check' }));
      expect(page.$('sor-add-story').hidden).toBe(true);
      expect(chain.mode).toBe('probe');
      expect(chain.blocks.map((b) => b.activity)).toEqual(['word_chain']);
      const dictation = lesson(await page.makeExtra('dictation', { 'hw-mode': 'practice', 'chain-stage': 'vce_long_a' }));
      expect(dictation.blocks[0].items[0]).toMatchObject({ word: 'cake', boxes: ['c', 'a', 'ke'] });
      expect(dictation.blocks[0].items[0].sentence).toContain('birthday cake');
      const sentence = dictation.blocks[1].items[0];
      expect(sentence.sentences[0]).toContain('birthday ___');
      expect(sentence.prompt).not.toContain('cake');
      expect(sentence.focusWords).toEqual([]);
      expect(sentence.choices).toContain('cake');
      const related = lesson(await page.makeExtra('cognate-bridge', { 'cognate-lang': 'fr' }));
      expect(related.blocks[0].items[0].langLabel).toBe('French');
      const book = lesson(await page.makeExtra('decodable-book', { book: '4' }));
      expect(book.blocks.some((b) => b.activity === 'read_along')).toBe(true);
      expect(book.title).toContain('Chip');
      for (const kind of ['hw-flashcards', 'print-minibook', 'sound-wall', 'family-slip']) {
        const paper = await page.makeExtra(kind);
        expect(paper).not.toMatch(/<script\b/i);
        expect(paper).toContain('print');
        if (kind === 'family-slip') expect(paper).not.toContain('Change one sound to make line.');
      }
      expect(page.$('quick-line').textContent).toBe(before);
      expect(page.seen('next-1')).toBe(true);
    } finally { page.w.close(); }
  }, 40000);

  it('makes every pattern spellable with a real context and one recording for each word', async () => {
    const page = await setup();
    try {
      for (const option of page.$('f-sor-chain-stage').options) {
        const result = lesson(await page.makeExtra('dictation', { 'chain-stage': option.value }));
        const expected = hw.CURATED_CHAINS[hw.CHAIN_ALIASES[option.value] || option.value].steps;
        expect(result.blocks[0].items.map((q) => q.word)).toEqual(expected.map((q) => q.word));
        for (const item of result.blocks[0].items) {
          expect(item.boxes.join('')).toBe(item.word);
          expect(item.sentence.toLowerCase()).toContain(item.word);
          expect(item.sentence).not.toContain('Read and spell the word');
          expect(result.audio[item.wordAudio]).toBeTruthy();
        }
      }
    } finally { page.w.close(); }
  }, 40000);
});
