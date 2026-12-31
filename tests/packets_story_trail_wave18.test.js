import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 18 — Leg 1 (Word Family Rhyming Friends Explorer + 16 Reading Strategy Audio Lines & Resolver)', () => {
  it('exports 34 Kokoro-backed WORD_FAMILY_BANKS, accurate getWordFamilyFriends, and interactive .st-rhyme-strip in Word Help & Phonics solved cards (zero leak)', () => {
    const banks = trailEngine.WORD_FAMILY_BANKS;
    expect(banks && typeof banks === 'object').toBe(true);
    const rimes = Object.keys(banks);
    expect(rimes.length).toBeGreaterThanOrEqual(28);
    expect(rimes.length).toBe(34);

    // Every word in every WORD_FAMILY_BANKS entry exists in the 6,637-word Kokoro bank
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const bankWords = kokoroBank.words || {};
    rimes.forEach((rk) => {
      expect(Array.isArray(banks[rk]) && banks[rk].length >= 5).toBe(true);
      banks[rk].forEach((w) => {
        expect(bankWords[w], `Word "${w}" in family -${rk} missing from kokoroBank.words`).toBeTruthy();
      });
    });

    // getWordFamilyFriends unit assertions
    const catFam = trailEngine.getWordFamilyFriends('cat');
    expect(catFam).toBeTruthy();
    expect(catFam.rime).toBe('-at');
    expect(catFam.friends.length).toBe(4);
    expect(catFam.friends).not.toContain('cat');

    const shipFam = trailEngine.getWordFamilyFriends('SHIP', 3);
    expect(shipFam).toBeTruthy();
    expect(shipFam.rime).toBe('-ip');
    expect(shipFam.friends.length).toBe(3);
    expect(shipFam.friends).not.toContain('ship');

    const nightFam = trailEngine.getWordFamilyFriends('night', 5);
    expect(nightFam.rime).toBe('-ight');
    expect(nightFam.friends.length).toBe(5);
    expect(nightFam.friends).not.toContain('night');

    // Guard against vowel-team / irregular / suffix false rhymes
    expect(trailEngine.getWordFamilyFriends('boat')).toBeNull();
    expect(trailEngine.getWordFamilyFriends('walking')).toBeNull();
    expect(trailEngine.getWordFamilyFriends('what')).toBeNull();
    expect(trailEngine.getWordFamilyFriends('__proto__')).toBeNull();

    // 1. Live Word Help Deep Panel in Listening Room renders .st-rhyme-strip and plays clicked rhyming chip
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;
    const played = [];
    const fakeWordClips = {
      cat: 'data:audio/mpeg;base64,SUQzAwAAAACAT',
      bat: 'data:audio/mpeg;base64,SUQzAwAAAABAT',
      hat: 'data:audio/mpeg;base64,SUQzAwAAAAHAT',
      mat: 'data:audio/mpeg;base64,SUQzAwAAAAMAT',
      sat: 'data:audio/mpeg;base64,SUQzAwAAAASAT',
      frog: 'data:audio/mpeg;base64,SUQzAwAAAFROG',
      bog: 'data:audio/mpeg;base64,SUQzAwAAAABOG',
      cog: 'data:audio/mpeg;base64,SUQzAwAAAACOG',
      dog: 'data:audio/mpeg;base64,SUQzAwAAAADOG',
      fog: 'data:audio/mpeg;base64,SUQzAwAAAAFOG',
    };
    win.AlloPacketStoryTrailVoices = { words: fakeWordClips, letters: {}, phonemes: {}, cues: {} };
    win.Audio = class FakeAudio {
      constructor(src) {
        this.src = src;
        this.playbackRate = 1;
      }
      play() {
        played.push(this.src);
        if (typeof this.onended === 'function') this.onended();
        return Promise.resolve();
      }
      pause() {}
    };

    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['cat', 'bat', 'hat', 'mat'],
        listening: 'read1',
        seed: 'w18-word-help-rhyme',
      },
    });
    host.querySelector('[data-st-action="listen-library"]').click();
    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    const r1Card = dlg.querySelector('[data-st-listen-card="read1"]');
    if (r1Card) r1Card.click();

    const whToggle = dlg.querySelector('[data-st-practice="word-help"]');
    expect(whToggle).toBeTruthy();
    whToggle.click();

    const frogBtn = dlg.querySelector('[data-st-word-token="frog"]');
    expect(frogBtn).toBeTruthy();
    frogBtn.click();

    const rhymeStrip = dlg.querySelector('.st-word-deep-panel .st-rhyme-strip[data-st-rhyme-strip="1"]');
    expect(rhymeStrip).toBeTruthy();
    expect(rhymeStrip.getAttribute('data-st-rhyme-rime')).toBe('-og');
    expect(rhymeStrip.outerHTML).not.toContain('style=');
    const chips = [...rhymeStrip.querySelectorAll('.st-rhyme-chip[data-st-rhyme-word]')];
    expect(chips.length).toBe(4);
    expect(chips.map((c) => c.getAttribute('data-st-rhyme-word'))).not.toContain('frog');

    const firstChip = chips[0];
    const firstWord = firstChip.getAttribute('data-st-rhyme-word');
    firstChip.click();
    expect(played[played.length - 1]).toBe(fakeWordClips[firstWord]);

    // 2. Phonics trail: NEVER shows .st-rhyme-strip before solving (zero leak), shows AFTER solving
    const domPh = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const hostPh = domPh.window.document.getElementById('host');
    const ctrlPh = trailEngine.mountStoryTrail(hostPh, {
      offlineStudent: true,
      initialConfig: {
        subject: 'phonics',
        words: ['cat', 'bat', 'hat', 'mat'],
        stop1: 'brook',
        stop2: 'crates',
        stop3: 'lantern',
        seed: 'w18-phonics-rhyme',
      },
    });
    hostPh.querySelector('[data-st-action="start-trail"]').click();
    // Unsolved state must NOT expose rhyming word family strip (even after clicking hint)
    expect(hostPh.querySelector('[data-st-rhyme-strip="1"]')).toBeNull();
    const hintBtn = hostPh.querySelector('[data-st-action="show-hint"]');
    if (hintBtn) hintBtn.click();
    expect(hostPh.querySelector('[data-st-rhyme-strip="1"]')).toBeNull();

    // Solve the trial -> solved card renders .st-rhyme-strip for the decoded word
    const t0 = ctrlPh.getCurrentRun().scenes[0].trials[0];
    const rightBtn = [...hostPh.querySelectorAll('.st-choice')].find(
      (b) => b.getAttribute('data-st-choice') === t0.target
    );
    expect(rightBtn).toBeTruthy();
    rightBtn.click();
    const solvedStrip = hostPh.querySelector('.st-rhyme-strip[data-st-rhyme-strip="1"]');
    expect(solvedStrip).toBeTruthy();
    expect(solvedStrip.getAttribute('data-st-rhyme-rime')).toBe('-at');
    const solvedWords = [...solvedStrip.querySelectorAll('[data-st-rhyme-word]')].map((b) => b.getAttribute('data-st-rhyme-word'));
    expect(solvedWords.length).toBe(4);
    expect(solvedWords).not.toContain(t0.word.toLowerCase());
  });

  it('exports all 16 READING_STRATEGY_AUDIO_LINES and deterministically maps read, sentence, math, and storybook tasks via resolveReadingStrategyKey', () => {
    const expectedKeys = [
      'rc:main_idea', 'rc:evidence', 'rc:sequence', 'rc:cause_effect',
      'rc:inference', 'rc:compare', 'rc:context_clues', 'rc:retell',
      'rc:fluency', 'rc:combine', 'rc:expand', 'rc:punctuation',
      'rc:details', 'rc:character', 'rc:setting', 'rc:math_story',
    ];
    const lines = trailEngine.READING_STRATEGY_AUDIO_LINES;
    expect(lines && typeof lines === 'object').toBe(true);
    expect(Object.keys(lines).sort()).toEqual(expectedKeys.slice().sort());

    expectedKeys.forEach((k) => {
      expect(typeof lines[k]).toBe('string');
      expect(lines[k].length).toBeGreaterThan(30);
      expect(/[.!?]$/.test(lines[k])).toBe(true);
      expect(lines[k]).not.toContain('..');
    });

    // Every built-in Listening Room task (read1..30, sentence1..15, math1..18) resolves to a valid rc:* key
    const tasks = trailEngine.LISTENING_TASKS;
    expect(tasks.length).toBeGreaterThanOrEqual(42);
    tasks.forEach((t) => {
      const k = trailEngine.resolveReadingStrategyKey({ kind: t.kind, id: t.id });
      expect(Object.prototype.hasOwnProperty.call(lines, k), `Bad key "${k}" for ${t.id}`).toBe(true);
      if (t.kind === 'math') expect(k).toBe('rc:math_story');
    });

    // Specific deterministic mappings across read, sentence, math, prompt & storybook steps
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'read', id: 'read1' })).toBe('rc:setting');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'read', id: 'read2' })).toBe('rc:cause_effect');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'read', id: 'read4' })).toBe('rc:sequence');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'read', id: 'read5' })).toBe('rc:evidence');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'sentence', id: 'sentence1' })).toBe('rc:cause_effect');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'sentence', id: 'sentence2' })).toBe('rc:compare');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'sentence', id: 'sentence4' })).toBe('rc:expand');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'sentence', id: 'sentence7' })).toBe('rc:combine');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'sentence', id: 'sentence12' })).toBe('rc:sequence');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'sentence', id: 'sentence13' })).toBe('rc:evidence');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'math', id: 'math14' })).toBe('rc:math_story');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'book', step: 'retell' })).toBe('rc:retell');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'book', step: 'fluency' })).toBe('rc:fluency');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'read', id: 'custom_1', prompt: 'Use context clues to find the meaning of the word.' })).toBe('rc:context_clues');
    expect(trailEngine.resolveReadingStrategyKey({ kind: 'read', id: 'custom_2', prompt: 'Check the comma and punctuation marks.' })).toBe('rc:punctuation');
    expect(trailEngine.resolveReadingStrategyKey({ id: '__proto__' })).toBe('rc:evidence');

    // Zero speechSynthesis invariant (M15)
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 18 — Leg 2 (Cottage "My Trail Journal" Modal & Strict-CSP Printable Keepsake Journal)', () => {
  it('computes zero-PII getCottageJournalSummary and generates strict-CSP XSS-safe buildPrintableLearnerJournalHtml', () => {
    const emptySum = trailEngine.getCottageJournalSummary({});
    expect(emptySum).toEqual({
      trailsWalked: 0,
      wordsExplored: 0,
      storiesDone: 0,
      totalStories: 14,
      badgesEarned: 0,
      totalBadges: 26,
      roomsUnlocked: 1,
      totalRooms: 5,
      activeGoalLabel: '',
      favoriteBooks: [],
      zinesSaved: 0,
      weatherLabel: 'Sunny Meadow',
    });

    const populated = {
      day: 5,
      companion: 'pip',
      weatherPref: 'rainy',
      trailGoal: 'calm-breath',
      unlockedRooms: { porch: true, observatory: false },
      log: [
        { day: 4, title: 'Harbor <script>alert(1)</script> Walk', subject: 'phonics', masteredWords: ['ship', 'chip'] },
        { day: 5, title: 'Meadow Walk', subject: 'vocab', masteredWords: ['habitat'] },
      ],
      completedStories: ['book:cora', 'sound:chick'],
      bookReactions: { 'book:cora': 'loved', 'sound:chick': 'new-word' },
      zines: [{ id: 'z1', day: 4, title: 'My Harbor Zine', panels: [] }],
      festivalVisited: true,
    };
    const popSum = trailEngine.getCottageJournalSummary(populated);
    expect(popSum.trailsWalked).toBe(2);
    expect(popSum.wordsExplored).toBe(3);
    expect(popSum.storiesDone).toBe(2);
    expect(popSum.totalStories).toBe(14);
    expect(popSum.badgesEarned).toBeGreaterThanOrEqual(2);
    expect(popSum.totalBadges).toBe(26);
    expect(popSum.roomsUnlocked).toBe(3); // indoor + porch + festival
    expect(popSum.totalRooms).toBe(5);
    expect(popSum.activeGoalLabel).toBe('Take a calm breath when stuck');
    expect(popSum.zinesSaved).toBe(1);
    expect(popSum.weatherLabel).toBe('Cozy Rain');
    expect(popSum.favoriteBooks.map((b) => b.key).sort()).toEqual(['book:cora', 'sound:chick']);

    // Printable Keepsake Journal HTML security, CSP, zero-PII, and XSS checks
    const html = trailEngine.buildPrintableLearnerJournalHtml(populated);
    expect(html).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/\son[a-z]+\s*=/i);
    expect(html).not.toMatch(/<svg[^>]*style=/i);
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('My Wordwright\u2019s Cottage Journal');
    expect(html).toContain('Wordwright Explorer: ________________');
    expect(html).toContain('Take a calm breath when stuck');
    expect(html).toContain('Cozy Rain');
    expect(html).toContain('Loved this story');
    expect(html).toContain('My favorite word or moment today:');
  });

  it('opens My Trail Journal modal via [data-st-open-journal="1"] with stat cards and Print Keepsake Journal button', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;
    win.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      day: 4,
      weatherPref: 'starry',
      trailGoal: 'steady-voice',
      completedStories: ['book:cora'],
      bookReactions: { 'book:cora': 'loved' },
      log: [{ day: 3, title: 'Starlight Walk', subject: 'phonics', masteredWords: ['ship', 'shop'] }],
    }));

    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w18-journal-modal' },
    });

    const openBtn = host.querySelector('.st-journal-open-btn[data-st-open-journal="1"]');
    expect(openBtn).toBeTruthy();
    openBtn.click();

    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    const journalEl = dlg.querySelector('.st-journal-dialog[data-st-journal="1"]');
    expect(journalEl).toBeTruthy();
    expect(journalEl.outerHTML).not.toContain('style=');
    expect(journalEl.querySelectorAll('.st-journal-grid .st-journal-stat').length).toBe(6);
    expect(journalEl.textContent).toContain('Starry Dusk');
    expect(journalEl.textContent).toContain('Read with a steady voice');
    expect(journalEl.querySelector('[data-st-journal-fav="book:cora"]')).toBeTruthy();

    const printBtn = journalEl.querySelector('.st-journal-print-btn[data-st-print-journal="1"]');
    expect(printBtn).toBeTruthy();

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 18 — Phase 2 (16 Gemini Aoede Reading Strategy Clips in listening_ext.js, Hear reading tip & Standalone Subsetting)', () => {
  it('bundles all 16 rc:* Aoede clips into packets_story_trail_listening_ext.js (< 8 MiB) matching READING_STRATEGY_AUDIO_LINES 100%', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const packPath = path.join(ROOT, 'packets_story_trail_listening_ext.js');
    expect(fs.existsSync(packPath)).toBe(true);
    expect(fs.statSync(packPath).size).toBeLessThan(8 * 1024 * 1024);

    const extPack = require(packPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedKeys = Object.keys(trailEngine.READING_STRATEGY_AUDIO_LINES || {});
    expect(expectedKeys).toHaveLength(16);
    expect(Object.keys(extPack.readingTips || {})).toHaveLength(16);
    expect(Object.keys(kokoroBank.readingTips || {})).toHaveLength(16);

    expectedKeys.forEach((k) => {
      expect(extPack.readingTips[k], 'missing listening_ext readingTips clip ' + k).toMatch(audioRe);
      expect(kokoroBank.readingTips[k], 'missing kokoroBank readingTips clip ' + k).toMatch(audioRe);
    });
  });

  it('renders Hear reading tip inside Listening Room, plays pre-recorded rc:* Aoede audio, subsets ONLY active rc:* clips in standalone HTML, and syncs Wave 18 CSS', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    const played = [];
    window.Audio = class FakeAudio {
      constructor(src) {
        this.src = src;
        this.playbackRate = 1;
        this.currentTime = 0;
      }
      play() {
        played.push({ src: this.src, rate: this.playbackRate });
        if (typeof this.onended === 'function') this.onended();
        return Promise.resolve();
      }
      pause() {}
    };
    window.AlloPacketStoryTrailVoices = kokoroBank;

    const host = doc.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        listening: 'read2',
        seed: 'w18-rc-audio',
      },
    });
    host.querySelector('[data-st-action="listen-library"]').click();
    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    const r2Card = dlg.querySelector('[data-st-listen-card="read2"]');
    if (r2Card) r2Card.click();

    const tipBox = dlg.querySelector('.st-rc-tip-box[data-st-rc-tip-box="1"]');
    const tipBtn = dlg.querySelector('.st-rc-tip-btn[data-st-read-rc-tip="1"]');
    expect(tipBox && tipBtn).toBeTruthy();
    expect(tipBtn.getAttribute('data-st-rc-tip-key')).toBe('rc:cause_effect');
    played.length = 0;
    tipBtn.click();
    expect(played.length).toBe(1);
    expect(played[0].src).toBe(kokoroBank.readingTips['rc:cause_effect']);

    // Standalone HTML for read2 subsets ONLY rc:cause_effect (not all 16), zero speechSynthesis, and syncs Wave 18 CSS
    const standalone = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      words: 'ship, chip, chin, shin',
      listening: 'read2',
      seed: 'w18-sa-rc',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(standalone)).toBe(false);
    expect(standalone).toContain('.st-rhyme-strip');
    expect(standalone).toContain('.st-rc-tip-box');
    expect(standalone).toContain('.st-rc-tip-btn');
    expect(standalone).toContain('.st-journal-open-btn');
    expect(standalone).toContain('.st-journal-dialog');

    const m = standalone.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const emb = JSON.parse(m[1]);
    expect(emb.readingTips).toBeTruthy();
    expect(Object.keys(emb.readingTips)).toEqual(['rc:cause_effect']);
    expect(emb.readingTips['rc:cause_effect']).toBe(kokoroBank.readingTips['rc:cause_effect']);

    ctrl.destroy();
  });
});
