import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 13 — Leg 1 (Interactive Syllable Clap Counter & Strategy Coach Audio Contract)', () => {
  it('tracks individual syllable beat claps and Clap all beats inside appendSyllableButtons', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host = dom.window.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      initialConfig: {
        subject: 'phonics',
        words: ['sunset', 'picnic', 'basket', 'cabin'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w13-syl-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();

    // Solve first trial to reveal post-decode syllable scoops
    const cur0 = ctrl.getCurrentRun().scenes[0].trials[0];
    const right0 = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === cur0.target) || host.querySelector('[data-st-choice]');
    right0.click();

    const scoops0 = host.querySelector('[data-st-syllable-scoops="1"]');
    expect(scoops0).toBeTruthy();
    const sylBtns0 = [...scoops0.querySelectorAll('.st-syl-scoop-btn[data-st-syl-btn]')];
    expect(sylBtns0.length).toBeGreaterThanOrEqual(2);
    expect(sylBtns0.every((b) => b.getAttribute('data-st-syl-clapped') === '0')).toBe(true);

    const counter0 = scoops0.querySelector('.st-syl-clap-counter[data-st-syl-counter="1"]');
    expect(counter0).toBeTruthy();
    const part0 = sylBtns0[0].getAttribute('data-st-syl-btn');
    const part1 = sylBtns0[1].getAttribute('data-st-syl-btn');

    // Click first beat
    sylBtns0[0].click();
    expect(sylBtns0[0].getAttribute('data-st-syl-clapped')).toBe('1');
    expect(sylBtns0[1].getAttribute('data-st-syl-clapped')).toBe('0');
    expect(counter0.textContent).toBe(`1 of ${sylBtns0.length} beats clapped: ${part0}`);

    // Keyboard Enter on second beat completes a 2-syllable word
    sylBtns0[1].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(sylBtns0[1].getAttribute('data-st-syl-clapped')).toBe('1');
    if (sylBtns0.length === 2) {
      expect(counter0.textContent).toBe(`All 2 beats clapped: ${part0} \u00b7 ${part1}!`);
    }

    // Advance to trial 1, solve, and test Clap all beats button directly
    host.querySelector('[data-st-action="next-trial"]').click();
    const cur1 = ctrl.getCurrentRun().scenes[0].trials[1];
    const right1 = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === cur1.target) || host.querySelector('[data-st-choice]');
    right1.click();

    const scoops1 = host.querySelector('[data-st-syllable-scoops="1"]');
    expect(scoops1).toBeTruthy();
    const sylBtns1 = [...scoops1.querySelectorAll('.st-syl-scoop-btn[data-st-syl-btn]')];
    const clapAll1 = scoops1.querySelector('.st-clap-all-btn[data-st-clap-all="1"]');
    const counter1 = scoops1.querySelector('.st-syl-clap-counter[data-st-syl-counter="1"]');
    expect(clapAll1).toBeTruthy();
    clapAll1.click();
    expect(sylBtns1.every((b) => b.getAttribute('data-st-syl-clapped') === '1')).toBe(true);
    expect(counter1.textContent).toContain(`All ${sylBtns1.length} beats clapped:`);
  });

  it('exports all 24 STRATEGY_TIP_AUDIO_LINES and resolves math & phonics strategies deterministically with zero speechSynthesis tokens', () => {
    const map = trailEngine.STRATEGY_TIP_AUDIO_LINES;
    expect(map && typeof map === 'object').toBe(true);
    const expectedKeys = [
      'strat:zero', 'strat:make10', 'strat:doubles', 'strat:near_double', 'strat:bridge_add',
      'strat:bridge_sub', 'strat:count_on', 'strat:count_back', 'strat:equal_groups', 'strat:equal_share',
      'strat:missing_part', 'strat:fraction_parts', 'strat:clock_fives', 'strat:ruler_units', 'strat:pattern_jump',
      'strat:short_vowel', 'strat:silent_e', 'strat:digraph', 'strat:blend', 'strat:vowel_team',
      'strat:r_controlled', 'strat:soft_cg', 'strat:affix', 'strat:syllable_scoop',
    ];
    expect(Object.keys(map)).toEqual(expectedKeys);
    expectedKeys.forEach((k) => {
      expect(typeof map[k]).toBe('string');
      expect(map[k].trim().length).toBeGreaterThan(20);
      expect(/[.!?]$/.test(map[k])).toBe(true);
    });

    // Math strategy resolution across all 15 math keys
    expect(trailEngine.resolveStrategyTipKey({ expr: '0 + 6' })).toBe('strat:zero');
    expect(trailEngine.resolveStrategyTipKey({ expr: '6 + 4' })).toBe('strat:make10');
    expect(trailEngine.resolveStrategyTipKey({ expr: '7 + 7' })).toBe('strat:doubles');
    expect(trailEngine.resolveStrategyTipKey({ expr: '6 + 7' })).toBe('strat:near_double');
    expect(trailEngine.resolveStrategyTipKey({ expr: '8 + 5' })).toBe('strat:bridge_add');
    expect(trailEngine.resolveStrategyTipKey({ expr: '14 - 6' })).toBe('strat:bridge_sub');
    expect(trailEngine.resolveStrategyTipKey({ expr: '5 + 2' })).toBe('strat:count_on');
    expect(trailEngine.resolveStrategyTipKey({ expr: '9 - 3' })).toBe('strat:count_back');
    expect(trailEngine.resolveStrategyTipKey({ expr: '4 * 6' })).toBe('strat:equal_groups');
    expect(trailEngine.resolveStrategyTipKey({ expr: '12 / 3' })).toBe('strat:equal_share');
    expect(trailEngine.resolveStrategyTipKey({ expr: '5 + 7', mode: 'missing' })).toBe('strat:missing_part');
    expect(trailEngine.resolveStrategyTipKey({ expr: '2/4', activity: 'math_fraction' })).toBe('strat:fraction_parts');
    expect(trailEngine.resolveStrategyTipKey({ expr: '3:30', activity: 'math_clock' })).toBe('strat:clock_fives');
    expect(trailEngine.resolveStrategyTipKey({ activity: 'math_length' })).toBe('strat:ruler_units');
    expect(trailEngine.resolveStrategyTipKey({ activity: 'math_sequence' })).toBe('strat:pattern_jump');

    // Phonics strategy resolution across all 9 phonics keys
    expect(trailEngine.resolveStrategyTipKey({ word: 'cat' })).toBe('strat:short_vowel');
    expect(trailEngine.resolveStrategyTipKey({ word: 'cape' })).toBe('strat:silent_e');
    expect(trailEngine.resolveStrategyTipKey({ word: 'ship' })).toBe('strat:digraph');
    expect(trailEngine.resolveStrategyTipKey({ word: 'frog' })).toBe('strat:blend');
    expect(trailEngine.resolveStrategyTipKey({ word: 'rain' })).toBe('strat:vowel_team');
    expect(trailEngine.resolveStrategyTipKey({ word: 'star' })).toBe('strat:r_controlled');
    expect(trailEngine.resolveStrategyTipKey({ word: 'cent' })).toBe('strat:soft_cg');
    expect(trailEngine.resolveStrategyTipKey({ word: 'unhappy', activity: 'vocab_build' })).toBe('strat:affix');
    expect(trailEngine.resolveStrategyTipKey({ word: 'sunset' })).toBe('strat:syllable_scoop');
    expect(trailEngine.resolveStrategyTipKey({})).toBe('');

    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 13 — Leg 2 (Storybook & Sound Story Cozy Reaction Stamps)', () => {
  it('exports BOOK_REACTIONS & getBookReactionMeta and sanitizes/persists/exports cottage.bookReactions', () => {
    expect(Array.isArray(trailEngine.BOOK_REACTIONS)).toBe(true);
    expect(trailEngine.BOOK_REACTIONS.map((r) => r.id)).toEqual(['loved', 'new-word', 'read-again']);
    trailEngine.BOOK_REACTIONS.forEach((r) => {
      expect(typeof r.label).toBe('string');
      expect(typeof r.badge).toBe('string');
      expect(trailEngine.getBookReactionMeta(r.id)).toEqual(r);
    });
    expect(trailEngine.getBookReactionMeta('LOVED')?.id).toBe('loved');
    expect(trailEngine.getBookReactionMeta('bad-id')).toBeNull();
    expect(trailEngine.getBookReactionMeta('__proto__')).toBeNull();
    expect(trailEngine.getBookReactionMeta(null)).toBeNull();

    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });

    // Empty bookReactions omitted from localStorage & backup JSON
    expect(trailEngine.saveCottageState(dom.window, { day: 2 })).toBe(true);
    const rawEmpty = JSON.parse(dom.window.localStorage.getItem(trailEngine.STORE_KEY));
    expect('bookReactions' in rawEmpty).toBe(false);
    expect('bookReactions' in trailEngine.exportCottageBackup({ day: 2 }).cottage).toBe(false);

    // Dirty payload strips invalid keys, prototype keys, and invalid reaction IDs
    expect(trailEngine.saveCottageState(dom.window, {
      day: 3,
      bookReactions: {
        'book:cora': 'loved',
        'sound:chick': 'new-word',
        'book:unknown_npc': 'loved',
        'sound:fake_id': 'read-again',
        'book:oren': 'not-a-reaction',
        __proto__: 'loved',
        constructor: 'loved',
      },
    })).toBe(true);
    const loaded = trailEngine.loadCottageState(dom.window);
    expect(loaded.bookReactions['book:cora']).toBe('loved');
    expect(loaded.bookReactions['sound:chick']).toBe('new-word');
    expect(Object.keys(loaded.bookReactions).sort()).toEqual(['book:cora', 'sound:chick']);

    // Backup export + import round-trip preserves reactions
    const exported = trailEngine.exportCottageBackup(loaded);
    expect(exported.cottage.bookReactions).toEqual({ 'book:cora': 'loved', 'sound:chick': 'new-word' });
    const imported = trailEngine.importCottageBackup(JSON.stringify(exported));
    expect(imported.ok).toBe(true);
    expect(imported.cottage.bookReactions['book:cora']).toBe('loved');
    expect(imported.cottage.bookReactions['sound:chick']).toBe('new-word');
  });

  it('toggles/clears Storybook & Sound Story reaction stamps on the final page and displays Bookshelf reaction badges', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w13-rx-book' },
    });

    // Open Village Storybooks shelf -> Cora's book
    host.querySelector('[data-st-action="bookshelf"]').click();
    let dlg = doc.querySelector('dialog[open]');
    dlg.querySelector('[data-st-practice="open-book"][data-st-book="cora"]').click();
    dlg = doc.querySelector('dialog[open]');

    // Page 1 & Page 2 do NOT render reaction bar; Page 3 (final page) renders it
    expect(dlg.querySelector('[data-st-book-reaction-bar="1"]')).toBeNull();
    dlg.querySelector('[data-st-practice="forward"]').click();
    expect(dlg.querySelector('[data-st-book-reaction-bar="1"]')).toBeNull();
    dlg.querySelector('[data-st-practice="forward"]').click();
    expect(dlg.textContent).toContain('Page 3 of 3');

    const bar = dlg.querySelector('.st-book-reaction-bar[data-st-book-reaction-bar="1"]');
    expect(bar).toBeTruthy();
    const chips = [...bar.querySelectorAll('.st-book-reaction-chip[data-st-book-reaction]')];
    expect(chips.length).toBe(3);
    expect(chips.every((c) => c.getAttribute('aria-pressed') === 'false')).toBe(true);

    // Stamp "Loved this story"
    const lovedChip = bar.querySelector('[data-st-book-reaction="loved"]');
    lovedChip.click();
    expect(lovedChip.getAttribute('aria-pressed')).toBe('true');
    expect(trailEngine.loadCottageState(dom.window).bookReactions['book:cora']).toBe('loved');

    // Close and open Bookshelf -> Cora's cover displays .st-shelf-reaction-badge
    dlg.querySelector('[data-st-practice="close"]').click();
    host.querySelector('[data-st-action="bookshelf"]').click();
    dlg = doc.querySelector('dialog[open]');
    const coraCover = dlg.querySelector('[data-st-practice="open-book"][data-st-book="cora"]');
    const badge = coraCover.querySelector('.st-shelf-reaction-badge[data-st-shelf-reaction="loved"]');
    expect(badge).toBeTruthy();
    expect(badge.textContent).toContain('Loved this story');

    // Re-open Cora, advance to Page 3, click active chip again to clear reaction
    coraCover.click();
    dlg = doc.querySelector('dialog[open]');
    dlg.querySelector('[data-st-practice="forward"]').click();
    dlg.querySelector('[data-st-practice="forward"]').click();
    const lovedAgain = dlg.querySelector('[data-st-book-reaction="loved"]');
    expect(lovedAgain.getAttribute('aria-pressed')).toBe('true');
    lovedAgain.click();
    expect(lovedAgain.getAttribute('aria-pressed')).toBe('false');
    expect(trailEngine.loadCottageState(dom.window).bookReactions['book:cora']).toBeUndefined();
    dlg.querySelector('[data-st-practice="close"]').click();

    // Sound Story: seed bookmark on Page 3 (index 2) of "chick" to jump straight to final page
    const dom2 = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc2 = dom2.window.document;
    dom2.window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      day: 3,
      bookBookmarks: { 'sound:chick': 2 },
    }));
    const host2 = doc2.getElementById('host');
    trailEngine.mountStoryTrail(host2, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w13-rx-sound' },
    });
    host2.querySelector('[data-st-open-next-story="1"]').click();
    let dlg2 = doc2.querySelector('dialog[open]');
    expect(dlg2.classList.contains('st-sound-reader')).toBe(true);
    expect(dlg2.textContent).toContain('Page 3 of 3');

    const sBar = dlg2.querySelector('.st-book-reaction-bar[data-st-book-reaction-bar="1"]');
    expect(sBar).toBeTruthy();
    const newWordChip = sBar.querySelector('[data-st-book-reaction="new-word"]');
    newWordChip.click();
    expect(newWordChip.getAttribute('aria-pressed')).toBe('true');
    expect(trailEngine.loadCottageState(dom2.window).bookReactions['sound:chick']).toBe('new-word');

    // Open Sound Stories shelf -> "chick" cover displays .st-shelf-reaction-badge
    dlg2.querySelector('[data-st-practice="close"]').click();
    host2.querySelector('[data-st-action="sound-stories"]').click();
    dlg2 = doc2.querySelector('dialog[open]');
    const chickCover = dlg2.querySelector('[data-st-practice="open-sound-story"][data-st-sound-book="chick"]');
    expect(chickCover).toBeTruthy();
    const sBadge = chickCover.querySelector('.st-shelf-reaction-badge[data-st-shelf-reaction="new-word"]');
    expect(sBadge).toBeTruthy();
    expect(sBadge.textContent).toContain('Learned a new word');

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 13 — Phase 2 (24 Gemini Aoede Strategy Coach Clips in examples.js, Hear tip Wiring & Standalone Subsetting)', () => {
  it('bundles all 24 strategyTips Aoede clips inside packets_story_trail_examples.js (< 8 MiB) matching STRATEGY_TIP_AUDIO_LINES 100%', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const examplesPath = path.join(ROOT, 'packets_story_trail_examples.js');
    expect(fs.statSync(examplesPath).size).toBeLessThan(8 * 1024 * 1024);

    const examplesPack = require(examplesPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedKeys = Object.keys(trailEngine.STRATEGY_TIP_AUDIO_LINES || {});
    expect(expectedKeys).toHaveLength(24);
    expect(Object.keys(examplesPack.strategyTips || {})).toHaveLength(24);
    expect(Object.keys(kokoroBank.strategyTips || {})).toHaveLength(24);

    expectedKeys.forEach((k) => {
      expect(examplesPack.strategyTips[k], 'missing strategyTip clip ' + k).toMatch(audioRe);
      expect(kokoroBank.strategyTips[k]).toBe(examplesPack.strategyTips[k]);
    });
  });

  it('wires Hear tip (.st-strategy-hear-btn) on Math & Phonics hints/models playing pre-recorded Aoede clips and subsets ONLY active lesson tips in standalone HTML with synced Wave 13 CSS', () => {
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
        played.push(this.src);
        return Promise.resolve();
      }
      pause() {}
    };
    window.AlloPacketStoryTrailVoices = kokoroBank;

    // 1. Math trail: Need a hint? & Show me how surface Hear tip playing exact strat:* Aoede clip
    const hostM = doc.getElementById('host');
    const ctrlM = trailEngine.mountStoryTrail(hostM, {
      initialConfig: {
        subject: 'math',
        words: ['6 + 6', '8 + 7', '4 + 8', '5 + 5'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w13-strat-m',
      },
    });
    hostM.querySelector('[data-st-action="start-trail"]').click();
    hostM.querySelector('[data-st-action="show-hint"]').click();
    const mathHintTip = hostM.querySelector('.st-feedback-boxes .st-strategy-hear-btn[data-st-read-strategy="1"]');
    expect(mathHintTip).toBeTruthy();
    const mathKey = mathHintTip.getAttribute('data-st-strategy-key');
    expect(mathKey).toMatch(/^strat:/);
    played.length = 0;
    mathHintTip.click();
    expect(played[played.length - 1]).toBe(kokoroBank.strategyTips[mathKey]);

    hostM.querySelector('[data-st-action="show-model"]').click();
    const mathModelTip = hostM.querySelector('.st-model .st-strategy-hear-btn[data-st-read-strategy="1"]');
    expect(mathModelTip).toBeTruthy();
    ctrlM.destroy();

    // 2. Phonics trail: Need a hint? surfaces Hear tip playing exact phonics strat:* Aoede clip
    const hostP = doc.createElement('div');
    doc.body.appendChild(hostP);
    const ctrlP = trailEngine.mountStoryTrail(hostP, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        stop1: 'brook',
        stop2: 'crates',
        stop3: 'lantern',
        seed: 'w13-strat-p',
      },
    });
    hostP.querySelector('[data-st-action="start-trail"]').click();
    hostP.querySelector('[data-st-action="show-hint"]').click();
    const phonicsHintTip = hostP.querySelector('.st-feedback-boxes .st-strategy-hear-btn[data-st-read-strategy="1"]');
    expect(phonicsHintTip).toBeTruthy();
    const phKey = phonicsHintTip.getAttribute('data-st-strategy-key');
    expect(phKey).toBe('strat:digraph');
    played.length = 0;
    phonicsHintTip.click();
    expect(played[played.length - 1]).toBe(kokoroBank.strategyTips['strat:digraph']);
    ctrlP.destroy();

    // 3. Standalone offline HTML subsets ONLY active lesson strategyTips (math vs phonics) + synced Wave 13 CSS
    const saMath = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'math',
      words: '6 + 6, 8 + 7',
      seed: 'w13-sa-m',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(saMath)).toBe(false);
    expect(saMath).toContain('.st-syl-clap-counter');
    expect(saMath).toContain('.st-strategy-hear-btn');
    expect(saMath).toContain('.st-book-reaction-bar');
    const mm = saMath.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(mm).toBeTruthy();
    const embM = JSON.parse(mm[1]);
    expect(embM.strategyTips).toBeTruthy();
    expect(embM.strategyTips['strat:doubles']).toBe(kokoroBank.strategyTips['strat:doubles']);
    expect(embM.strategyTips['strat:digraph']).toBeUndefined();

    const saPhonics = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      words: 'ship, chip, chin, shin',
      seed: 'w13-sa-p',
    });
    const mp = saPhonics.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(mp).toBeTruthy();
    const embP = JSON.parse(mp[1]);
    expect(embP.strategyTips['strat:digraph']).toBe(kokoroBank.strategyTips['strat:digraph']);
    expect(embP.strategyTips['strat:doubles']).toBeUndefined();
  });
});
