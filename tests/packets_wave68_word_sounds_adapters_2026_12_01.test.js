// @vitest-environment jsdom
// Wave 68 (2026-12-01): Expose Syllable Claps (syllable_counting), Syllable Blending (syllable_blending),
// and Read & Match (decoding) cleanly in Word Sounds Packets with deterministic offline builds,
// interactive playback, reopen round-trips, and calm Step 2 maker helpers.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { openMaker } from './helpers/packets_maker_page.js';

const require = createRequire(import.meta.url);
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const symbolsTool = require('../dev-tools/build_word_sounds_symbols.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const symbols = symbolsTool.loadSymbols();
const BANKS = tool.loadBanks({ shards: false });
const verify = require('../packets_verify_core.js');
const reopen = require('../packets_reopen.js');

const fakeWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(String(uri || '').slice(-48))]).toString('base64');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const opened = [];
afterEach(() => { while (opened.length) { try { opened.pop().close(); } catch (_) {} } });

function openPacket(html) {
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'https://packet.test/file.html',
    beforeParse(w) {
      w.Audio = class {
        play() {
          const me = this;
          setTimeout(() => { if (me.onended) me.onended(); }, 4);
          return Promise.resolve();
        }
        pause() {}
      };
    },
  });
  const w = dom.window, d = w.document;
  opened.push(w);
  const seen = (n) => !!n && !n.closest('[hidden]');
  const button = (text) => [...d.querySelectorAll('#app button')].filter(seen).find((b) => b.textContent.trim() === text);
  const buttonMatching = (re) => [...d.querySelectorAll('#app button')].filter(seen).find((b) => re.test(b.textContent));
  return { w, d, seen, button, buttonMatching, start: () => { d.getElementById('learner-name').value = 'Sam'; button('Start').click(); } };
}

describe('Wave 68: Word Sounds Syllable Claps, Syllable Blending, and Read & Match', () => {
  it('builds and plays Syllable Claps (syllable_counting) offline with exact CMUdict counts', async () => {
    const built = await builder.buildPacket({
      words: ['cat', 'rabbit', 'banana', 'alligator'],
      activities: ['syllable_counting'],
      seed: 1, core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
    });
    expect(built.manifest.items.byActivity.syllable_counting).toBe(4);
    expect(built.exceptions).toEqual([]);
    const check = verify.verifyPacket(built.html);
    expect(check.ok).toBe(true);
    expect(check.counts.look).toBe(0);
    expect(check.counts.notExpected).toBe(0);
    expect(built.lesson.blocks[0].items.map((it) => it.count)).toEqual([1, 2, 3, 4]);

    const f = openPacket(built.html);
    f.start();
    await wait(40);
    const tapBtn = f.buttonMatching(/Tap to count syllables/);
    const checkBtn = f.button('Check');
    expect(tapBtn).toBeTruthy();
    expect(checkBtn).toBeTruthy();
    tapBtn.click(); // 1 clap for "cat"
    checkBtn.click();
    expect(f.d.body.textContent).toContain('Yes! cat has 1 syllable.');
  });

  it('builds and plays Syllable Blending (syllable_blending) on curated compounds with Easy choices & reroll', async () => {
    const built = await builder.buildPacket({
      words: ['sunset', 'cupcake', 'starfish', 'backpack', 'cat'],
      activities: ['syllable_blending'],
      choices: 'easy',
      seed: 1, core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
    });
    expect(built.manifest.items.byActivity.syllable_blending).toBe(4);
    // Non-compound word gets a plain honest reason, not a missing-recording error.
    expect(built.exceptions.find((e) => e.word === 'cat' && e.activity === 'syllable_blending')?.reason)
      .toContain('two-part compound words');
    expect(built.lesson.blocks[0].items.every((it) => it.choices.length === 3)).toBe(true);
    const check = verify.verifyPacket(built.html);
    expect(check.ok).toBe(true);
    expect(check.counts.look).toBe(0);
    expect(check.counts.notExpected).toBe(0);

    // Reroll changes wrong compound choices while preserving the right answer.
    const rerolled = await builder.buildPacket({
      words: ['sunset', 'cupcake', 'starfish', 'backpack'],
      activities: ['syllable_blending'],
      itemSeeds: { 'syllable_blending|sunset': 2 },
      seed: 1, core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
    });
    const baseOpts = built.lesson.blocks[0].items[0].choices.map((c) => c.text).sort();
    const nextOpts = rerolled.lesson.blocks[0].items[0].choices.map((c) => c.text).sort();
    expect(nextOpts).toContain('sunset');
    expect(nextOpts).not.toEqual(baseOpts);

    // Plays in JSDOM: wait for syllable sequence, then pick "sunset".
    const f = openPacket(built.html);
    f.start();
    await wait(900);
    const targetIdx = built.lesson.blocks[0].items[0].choices.findIndex((c) => c.text === 'sunset');
    const chooseBtns = [...f.d.querySelectorAll('li.choice button.primary')];
    expect(chooseBtns[targetIdx].getAttribute('aria-disabled')).toBeNull();
    chooseBtns[targetIdx].click();
    expect(f.d.body.textContent).toContain('Yes!');
  });

  it('builds, plays, credits, and reopens Read & Match (decoding) with pictures on and skips cleanly with pictures off', async () => {
    const off = await builder.buildPacket({
      words: ['cat', 'dog', 'sun', 'pen'],
      activities: ['decoding'],
      seed: 1, core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
    });
    expect(off.manifest.items.byActivity.decoding).toBe(0);
    expect(off.exceptions.filter((e) => e.activity === 'decoding').every((e) => e.reason === 'needs pictures turned on')).toBe(true);

    // 5 pictured target words -> reuses only the 5 target pictures, 4 choices each.
    const on5 = await builder.buildPacket({
      words: ['cat', 'dog', 'sun', 'pen', 'top'],
      activities: ['decoding'],
      pictures: true, symbols,
      seed: 1, core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
    });
    expect(on5.manifest.items.byActivity.decoding).toBe(5);
    expect(Object.keys(on5.lesson.images)).toHaveLength(5);
    expect(on5.manifest.pictures.withPicture).toEqual(['cat', 'dog', 'sun', 'pen', 'top']);
    expect(on5.manifest.attributions.some((l) => /Mulberry Symbols/.test(l))).toBe(true);
    const check = verify.verifyPacket(on5.html);
    expect(check.ok).toBe(true);
    expect(check.counts.look).toBe(0);
    expect(check.counts.notExpected).toBe(0);

    // Reopen restores decoding + pictures: true cleanly.
    const env = { verify, creditLine: builder.creditLine, codeName: builder.codeName, activities: builder.SUPPORTED_ACTIVITIES, wordSounds: core.activityIds(), labels: dictionary.labels, seeds: { A: 1, B: 2, C: 3 } };
    const re = reopen.read(on5.html, env);
    expect(re.ok).toBe(true);
    expect(re.activities).toEqual(['decoding']);
    expect(re.pictures).toBe(true);
    expect(re.words).toEqual(['cat', 'dog', 'sun', 'pen', 'top']);

    // 2 pictured target words + Easy choices -> pulls 1+ fallback pictured distractors cleanly.
    const on2 = await builder.buildPacket({
      words: ['cat', 'dog'],
      activities: ['decoding'],
      pictures: true, symbols, choices: 'easy',
      seed: 1, core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
    });
    expect(on2.manifest.items.byActivity.decoding).toBe(2);
    expect(on2.lesson.blocks[0].items.every((it) => it.choices.length === 3)).toBe(true);

    // Plays in JSDOM: click the picture choice matching "cat".
    const f = openPacket(on5.html);
    f.start();
    const catIdx = on5.lesson.blocks[0].items[0].choices.findIndex((c) => c.text === 'cat');
    const picBtns = [...f.d.querySelectorAll('li.choice button')];
    expect(picBtns).toHaveLength(4);
    picBtns[catIdx].click();
    expect(f.d.body.textContent).toContain('Yes! You read the word.');
  });

  it('offers all 3 new activities in packets-make.html with calm 1-click Step 2 helpers and auto-pictures for Read & Match', async () => {
    const page = await openMaker({ pictures: true });
    opened.push(page.w);
    const boxes = [...page.d.querySelectorAll('#strands input[type="checkbox"]')].map((b) => b.value);
    expect(boxes).toEqual(expect.arrayContaining(['syllable_counting', 'syllable_blending', 'decoding']));

    // 1. Select Syllable Blending -> Step 2 shows compound-word helper; clicking loads compound words.
    for (const b of page.d.querySelectorAll('#strands input:checked')) b.click();
    page.d.querySelector('#strands input[value="syllable_blending"]').click();
    page.$('next-1').click();
    await wait(30);
    const sbBtn = page.$('mix-fix-compound');
    expect(sbBtn).toBeTruthy();
    sbBtn.click();
    await wait(30);
    const chipsAfterComp = [...page.d.querySelectorAll('#pick-chips .chip > span:first-child')].map((n) => n.textContent);
    expect(chipsAfterComp.length).toBeGreaterThanOrEqual(4);
    expect(chipsAfterComp.every((w) => core.resolveSyllableTask(w, null, 'en').supported)).toBe(true);

    // 2. Select Syllable Claps on 1-syllable K-early words -> Step 2 offers 1- to 4-syllable helper.
    page.$('back-2').click();
    page.d.querySelector('#strands input[value="syllable_blending"]').click();
    page.d.querySelector('#strands input[value="syllable_counting"]').click();
    page.$('list-again').click();
    page.$('next-1').click();
    await wait(30);
    const scBtn = page.$('mix-fix-syllables');
    expect(scBtn).toBeTruthy();
    scBtn.click();
    await wait(30);
    const sylCounts = new Set([...page.d.querySelectorAll('#pick-chips .chip > span:first-child')]
      .map((n) => core.resolveSyllableCount(n.textContent, { language: 'en' }).count));
    expect(sylCounts.size).toBeGreaterThanOrEqual(3);

    // 3. Select Read & Match -> Step 3 auto-checks Include pictures, and Step 2 offers pictured words helper when needed.
    page.$('back-2').click();
    page.d.querySelector('#strands input[value="syllable_counting"]').click();
    page.d.querySelector('#strands input[value="decoding"]').click();
    page.$('list-again').click();
    page.$('next-1').click();
    await wait(30);
    const decFix = page.$('mix-fix-pictures');
    if (decFix) {
      decFix.click();
      await wait(30);
    }
    page.$('next-2').click();
    await wait(30);
    expect(page.$('f-pictures').checked).toBe(true);

    // Hygiene: packets-make.js stays free of query strings and innerHTML.
    const makeJs = readFileSync('packets-make.js', 'utf8');
    expect(makeJs).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML/);
  });
});
