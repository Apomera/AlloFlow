import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 22 — Leg 1 (Interactive 2-Column Word Sort + 16 Tool Coach Audio Lines)', () => {
  it('builds 2-column Word Sort challenges (syllable-type, syllable-count, curated fallback) and runs interactive Word Sort inside Word Wall without speechSynthesis', () => {
    // 1. Syllable-type contrast: Closed vs Silent-e / Vowel Team
    const chType = trailEngine.buildWordSortChallenge(['cat', 'ship', 'frog', 'cake', 'rain', 'boat']);
    expect(chType.colA.key).toBe('closed');
    expect(chType.colB.key).toBe('vce-team');
    expect(chType.items.length).toBe(6);
    expect(chType.items.filter((i) => i.col === 'A').map((i) => i.word)).toEqual(['cat', 'ship', 'frog']);
    expect(chType.items.filter((i) => i.col === 'B').map((i) => i.word)).toEqual(['cake', 'rain', 'boat']);

    // 2. Syllable-count contrast: 1 Syllable vs 2+ Syllables
    const chCount = trailEngine.buildWordSortChallenge(['star', 'fern', 'rabbit', 'lantern', 'butterfly']);
    expect(chCount.colA.key).toBe('1-syl');
    expect(chCount.colB.key).toBe('2-plus-syl');
    expect(chCount.items.filter((i) => i.col === 'A').map((i) => i.word)).toEqual(['star', 'fern']);
    expect(chCount.items.filter((i) => i.col === 'B').map((i) => i.word)).toEqual(['rabbit', 'lantern', 'butterfly']);

    // 3. Curated fallback for empty, math-only, or prototype-key lists
    const chFallbackEmpty = trailEngine.buildWordSortChallenge([]);
    expect(chFallbackEmpty.items.length).toBe(6);
    const chFallbackMath = trailEngine.buildWordSortChallenge(['7 + 5', '8 + 4', '__proto__']);
    expect(chFallbackMath.colA.key).toBe('closed');
    expect(chFallbackMath.items.length).toBe(6);

    // 4. Interactive Word Sort inside Word Wall dialog
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;
    const played = [];
    const fakeClips = {
      cat: 'data:audio/mpeg;base64,SUQzAwAAAACAT',
      ship: 'data:audio/mpeg;base64,SUQzAwAAASHIP',
      cake: 'data:audio/mpeg;base64,SUQzAwAAACAKE',
      rain: 'data:audio/mpeg;base64,SUQzAwAAARAIN',
    };
    win.AlloPacketStoryTrailVoices = { words: fakeClips, letters: {}, phonemes: {}, cues: {} };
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
        words: ['cat', 'ship', 'cake', 'rain'],
        seed: 'w22-word-sort-live',
      },
    });
    const wwBtn = host.querySelector('[data-st-action="open-word-wall"]');
    expect(wwBtn).toBeTruthy();
    wwBtn.click();

    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    const sortOpenBtn = dlg.querySelector('.st-sort-open-btn[data-st-open-word-sort="1"]');
    expect(sortOpenBtn).toBeTruthy();
    expect(sortOpenBtn.getAttribute('aria-pressed')).toBe('false');

    sortOpenBtn.click();
    expect(sortOpenBtn.getAttribute('aria-pressed')).toBe('true');

    const board = dlg.querySelector('.st-word-sort[data-st-word-sort="1"]');
    expect(board).toBeTruthy();
    expect(board.outerHTML).not.toContain('style=');

    const card0 = board.querySelector('.st-sort-card[data-st-sort-word]');
    expect(card0).toBeTruthy();
    const firstWord = card0.getAttribute('data-st-sort-word');
    expect(firstWord).toBe('cat');

    // Hear word plays pre-recorded clip cleanly
    const hearBtn = card0.querySelector('[data-st-sort-hear="1"]');
    expect(hearBtn).toBeTruthy();
    hearBtn.click();
    expect(played[played.length - 1]).toBe(fakeClips.cat);

    // Mismatch on wrong column ('B' for 'cat') gives gentle retry feedback without advancing
    board.querySelector('.st-sort-col-btn[data-st-sort-col="B"]').click();
    const fb = board.querySelector('.st-sort-feedback[data-st-sort-feedback="1"]');
    expect(fb.textContent.toLowerCase()).toContain('not quite');
    expect(dlg.querySelector('.st-sort-card').getAttribute('data-st-sort-word')).toBe('cat');

    // Sort all 4 items cleanly to completion
    const expectedMap = { cat: 'A', ship: 'A', cake: 'B', rain: 'B' };
    for (let step = 0; step < 4; step++) {
      const curW = dlg.querySelector('.st-sort-card[data-st-sort-word]').getAttribute('data-st-sort-word');
      dlg.querySelector(`.st-sort-col-btn[data-st-sort-col="${expectedMap[curW]}"]`).click();
    }
    expect(dlg.querySelector('.st-sort-card[data-st-sort-word]')).toBeNull();
    expect(dlg.querySelector('.st-word-sort').textContent).toContain('All words sorted!');
    expect(dlg.querySelector('[data-st-sort-restart="1"]')).toBeTruthy();

    // Toggling Word Sort button off returns cleanly to Flip cards
    sortOpenBtn.click();
    expect(sortOpenBtn.getAttribute('aria-pressed')).toBe('false');
    expect(dlg.querySelector('[data-st-word-sort="1"]')).toBeNull();
  });

  it('exports all 16 TOOL_COACH_AUDIO_LINES cleanly with zero speechSynthesis', () => {
    const expectedKeys = [
      'tool:ten_frame', 'tool:number_line', 'tool:array', 'tool:div_trays',
      'tool:fraction_strip', 'tool:clock', 'tool:ruler', 'tool:balance_bar',
      'tool:sequence', 'tool:sound_boxes', 'tool:syllable_clap', 'tool:morphology',
      'tool:word_web', 'tool:word_family', 'tool:study_cards', 'tool:clue_highlight',
    ];
    const tools = trailEngine.TOOL_COACH_AUDIO_LINES;
    expect(tools && typeof tools === 'object').toBe(true);
    expect(Object.keys(tools).sort()).toEqual(expectedKeys.slice().sort());

    expectedKeys.forEach((k) => {
      const txt = tools[k];
      expect(typeof txt).toBe('string');
      expect(txt.length).toBeGreaterThan(45);
      expect(/[.!?]$/.test(txt)).toBe(true);
      expect(txt).not.toContain('..');
    });

    // Zero speechSynthesis invariant (M15)
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 22 — Leg 2 (Cozy SEL Check-In, Opt-In UDL Suggestions & Helper Coach Audio Hooks)', () => {
  it('exports MOOD_CHECKIN_CHOICES and persists cottage.moodCheckIn cleanly across save/load and backup export/import', () => {
    const choices = trailEngine.MOOD_CHECKIN_CHOICES;
    expect(Array.isArray(choices)).toBe(true);
    expect(choices.map((c) => c.id)).toEqual(['ready', 'curious', 'steady', 'tired']);
    expect(choices.find((c) => c.id === 'steady').suggestProfile).toBe('calm-low-stim');
    expect(choices.find((c) => c.id === 'tired').suggestProfile).toBe('dyslexia-focus');
    expect(choices.find((c) => c.id === 'ready').suggestProfile).toBe('');
    expect(choices.find((c) => c.id === 'curious').suggestProfile).toBe('');

    // Backup omits moodCheckIn when empty and rejects invalid / prototype values
    const emptyBackup = trailEngine.exportCottageBackup({ moodCheckIn: '__proto__' });
    expect('moodCheckIn' in emptyBackup.cottage).toBe(false);

    const steadyBackup = trailEngine.exportCottageBackup({ moodCheckIn: 'steady' });
    expect(steadyBackup.cottage.moodCheckIn).toBe('steady');
    const restored = trailEngine.importCottageBackup(steadyBackup);
    expect(restored.ok).toBe(true);
    expect(restored.cottage.moodCheckIn).toBe('steady');

    // LocalStorage save / load round-trip
    const memStore = {};
    const fakeWin = {
      localStorage: {
        getItem: (k) => (Object.prototype.hasOwnProperty.call(memStore, k) ? memStore[k] : null),
        setItem: (k, v) => { memStore[k] = String(v); },
      },
    };
    expect(trailEngine.saveCottageState(fakeWin, { moodCheckIn: 'tired' })).toBe(true);
    const loaded = trailEngine.loadCottageState(fakeWin);
    expect(loaded.moodCheckIn).toBe('tired');
  });

  it('renders Cozy SEL Check-In on Cottage Home with opt-in UDL profile suggestions and wires Helper Coach Audio Hooks without speechSynthesis', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['cat', 'ship', 'cake', 'rain'],
        listening: 'read1',
        seed: 'w22-leg2-sel',
      },
    });

    const shell = host.querySelector('.st-shell');
    expect(shell).toBeTruthy();
    const strip = host.querySelector('.st-mood-strip[data-st-mood-strip="1"]');
    expect(strip).toBeTruthy();
    expect(strip.outerHTML).not.toContain('style=');
    const chips = strip.querySelectorAll('.st-mood-chip[data-st-mood-choice]');
    expect(chips.length).toBe(4);
    chips.forEach((c) => expect(c.getAttribute('aria-pressed')).toBe('false'));

    const suggest = host.querySelector('.st-mood-suggest[data-st-mood-suggest="1"]');
    expect(suggest).toBeTruthy();
    expect(suggest.hidden).toBe(true);

    // Selecting 'ready' persists without showing profile banner or mutating UDL
    strip.querySelector('[data-st-mood-choice="ready"]').click();
    expect(strip.querySelector('[data-st-mood-choice="ready"]').getAttribute('aria-pressed')).toBe('true');
    expect(suggest.hidden).toBe(true);
    expect(shell.getAttribute('data-st-calm')).not.toBe('1');

    // Selecting 'steady' shows opt-in calm-low-stim suggestion WITHOUT forcing UDL changes
    strip.querySelector('[data-st-mood-choice="steady"]').click();
    expect(strip.querySelector('[data-st-mood-choice="steady"]').getAttribute('aria-pressed')).toBe('true');
    expect(strip.querySelector('[data-st-mood-choice="ready"]').getAttribute('aria-pressed')).toBe('false');
    expect(suggest.hidden).toBe(false);
    expect(suggest.outerHTML).not.toContain('style=');
    const calmApply = suggest.querySelector('[data-st-mood-apply-profile="calm-low-stim"]');
    expect(calmApply).toBeTruthy();
    expect(shell.getAttribute('data-st-calm')).not.toBe('1');
    expect(shell.getAttribute('data-st-dusk')).not.toBe('1');

    // Tapping opt-in button applies Wave 20 calm-low-stim profile
    calmApply.click();
    expect(shell.getAttribute('data-st-calm')).toBe('1');
    expect(shell.getAttribute('data-st-dusk')).toBe('1');
    expect(shell.getAttribute('data-st-cpa-fade')).toBe('1');
    expect(shell.getAttribute('data-st-reduced-motion')).toBe('1');

    // Selecting 'tired' shows opt-in dyslexia-focus suggestion, and clicking applies it
    strip.querySelector('[data-st-mood-choice="tired"]').click();
    const dysApply = suggest.querySelector('[data-st-mood-apply-profile="dyslexia-focus"]');
    expect(dysApply).toBeTruthy();
    expect(shell.getAttribute('data-st-focus-guide')).not.toBe('1');
    dysApply.click();
    expect(shell.getAttribute('data-st-focus-guide')).toBe('1');
    expect(shell.getAttribute('data-st-vowel-tint')).toBe('1');
    expect(shell.getAttribute('data-st-text-spacing')).toBe('1');
    expect(shell.getAttribute('data-st-font')).toBe('friendly');

    // Clicking active chip 'tired' clears selection and hides suggestion banner
    strip.querySelector('[data-st-mood-choice="tired"]').click();
    expect(strip.querySelector('[data-st-mood-choice="tired"]').getAttribute('aria-pressed')).toBe('false');
    expect(suggest.hidden).toBe(true);
    expect(trailEngine.loadCottageState(win).moodCheckIn).toBe('');

    // Helper Coach Audio Hooks: Quick Study Cards -> tool:study_cards
    host.querySelector('[data-st-open-deck="1"]').click();
    const deckDlg = doc.querySelector('dialog[open]');
    expect(deckDlg.querySelector('[data-st-tool-hook="tool:study_cards"]')).toBeTruthy();
    deckDlg.querySelector('[data-st-practice="close"]').click();

    // Helper Coach Audio Hooks: Word Wall Word Sort -> tool:word_family
    host.querySelector('[data-st-action="open-word-wall"]').click();
    const wwDlg = doc.querySelector('dialog[open]');
    wwDlg.querySelector('[data-st-open-word-sort="1"]').click();
    expect(wwDlg.querySelector('[data-st-tool-hook="tool:word_family"]')).toBeTruthy();
    wwDlg.querySelector('[data-st-practice="close"]').click();

    // Helper Coach Audio Hooks: Listening Room Clue Highlighter -> tool:clue_highlight
    host.querySelector('[data-st-action="listen-library"]').click();
    const listenDlg = doc.querySelector('dialog[open]');
    expect(listenDlg.querySelector('[data-st-tool-hook="tool:clue_highlight"]')).toBeTruthy();
    listenDlg.querySelector('[data-st-practice="close"]').click();

    // Helper Coach Audio Hooks: Math manipulatives (ten_frame, array, div_trays, balance_bar, number_line, fraction_strip)
    const mathHost = doc.createElement('div');
    doc.body.appendChild(mathHost);
    trailEngine.mountStoryTrail(mathHost, {
      initialConfig: {
        subject: 'math',
        words: ['6 + 4', '3 * 4', '12 / 3', '28 + 15', '1/2'],
        seed: 'w22-leg2-math-hooks',
      },
    });
    // Start trail -> Show me how / Hint renders math manipulative with tool:* hook
    mathHost.querySelector('[data-st-action="start-trail"]').click();
    const hintBtn = mathHost.querySelector('[data-st-action="show-hint"]');
    if (hintBtn) hintBtn.click();
    const hookedMath = mathHost.querySelector('[data-st-tool-hook^="tool:"]');
    expect(hookedMath).toBeTruthy();
    expect([
      'tool:ten_frame', 'tool:number_line', 'tool:array',
      'tool:div_trays', 'tool:balance_bar', 'tool:fraction_strip',
    ]).toContain(hookedMath.getAttribute('data-st-tool-hook'));

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 22 — Phase 2 (16 Gemini Aoede Tool Coach Clips in vocab_apply.js, Hear helper tip & Standalone Subsetting)', () => {
  it('bundles all 16 tool:* Aoede clips into packets_story_trail_vocab_apply.js (< 8 MiB) matching TOOL_COACH_AUDIO_LINES 100%', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const packPath = path.join(ROOT, 'packets_story_trail_vocab_apply.js');
    expect(fs.existsSync(packPath)).toBe(true);
    expect(fs.statSync(packPath).size).toBeLessThan(8 * 1024 * 1024);

    const vaPack = require(packPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedKeys = Object.keys(trailEngine.TOOL_COACH_AUDIO_LINES || {});
    expect(expectedKeys).toHaveLength(16);
    expect(Object.keys(vaPack.toolCoach || {})).toHaveLength(16);
    expect(Object.keys(kokoroBank.toolCoach || {})).toHaveLength(16);
    // Preserves all 196 vocabApply clips alongside toolCoach
    expect(Object.keys(vaPack.vocabApply || {})).toHaveLength(196);

    expectedKeys.forEach((k) => {
      expect(vaPack.toolCoach[k], 'missing vocab_apply toolCoach clip ' + k).toMatch(audioRe);
      expect(kokoroBank.toolCoach[k], 'missing kokoroBank toolCoach clip ' + k).toMatch(audioRe);
    });
  });

  it('renders Hear helper tip buttons across Study Cards, Word Sort, Listening Room & Math manipulatives, plays pre-recorded tool:* Aoede audio, subsets by subject in standalone HTML, and syncs Wave 22 CSS', () => {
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
        words: ['cat', 'ship', 'cake', 'rain'],
        listening: 'read1',
        seed: 'w22-tool-play',
      },
    });

    // 1. Quick-Study Flip Cards -> tool:study_cards
    host.querySelector('[data-st-open-deck="1"]').click();
    const deckDlg = doc.querySelector('dialog[open]');
    const deckToolBtn = deckDlg.querySelector('.st-tool-hear-btn[data-st-hear-tool="tool:study_cards"]');
    expect(deckToolBtn).toBeTruthy();
    expect(deckToolBtn.getAttribute('data-st-tool-audio-key')).toBe('tool:study_cards');
    played.length = 0;
    deckToolBtn.click();
    expect(played.length).toBe(1);
    expect(played[0].src).toBe(kokoroBank.toolCoach['tool:study_cards']);
    deckDlg.querySelector('[data-st-practice="close"]').click();

    // 2. Word Wall Word Sort -> tool:word_family
    host.querySelector('[data-st-action="open-word-wall"]').click();
    const wwDlg = doc.querySelector('dialog[open]');
    wwDlg.querySelector('[data-st-open-word-sort="1"]').click();
    const sortToolBtn = wwDlg.querySelector('.st-tool-hear-btn[data-st-hear-tool="tool:word_family"]');
    expect(sortToolBtn).toBeTruthy();
    played.length = 0;
    sortToolBtn.click();
    expect(played.length).toBe(1);
    expect(played[0].src).toBe(kokoroBank.toolCoach['tool:word_family']);
    wwDlg.querySelector('[data-st-practice="close"]').click();

    // 3. Listening Room Clue Highlighter -> tool:clue_highlight
    host.querySelector('[data-st-action="listen-library"]').click();
    const listenDlg = doc.querySelector('dialog[open]');
    const clueToolBtn = listenDlg.querySelector('.st-tool-hear-btn[data-st-hear-tool="tool:clue_highlight"]');
    expect(clueToolBtn).toBeTruthy();
    played.length = 0;
    clueToolBtn.click();
    expect(played.length).toBe(1);
    expect(played[0].src).toBe(kokoroBank.toolCoach['tool:clue_highlight']);
    listenDlg.querySelector('[data-st-practice="close"]').click();

    // 4. Standalone HTML subsets ONLY subject-relevant tool:* clips (phonics excludes math tools), zero speechSynthesis, and syncs Wave 22 CSS
    const saPhonics = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      words: 'cat, ship, cake, rain',
      seed: 'w22-sa-tool-ph',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(saPhonics)).toBe(false);
    expect(saPhonics).toContain('.st-word-sort');
    expect(saPhonics).toContain('.st-sort-col-btn');
    expect(saPhonics).toContain('.st-mood-strip');
    expect(saPhonics).toContain('.st-mood-chip');
    expect(saPhonics).toContain('.st-tool-hear-btn');

    const mp = saPhonics.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(mp).toBeTruthy();
    const embP = JSON.parse(mp[1]);
    expect(embP.toolCoach).toBeTruthy();
    expect(Object.keys(embP.toolCoach).sort()).toEqual([
      'tool:sound_boxes',
      'tool:study_cards',
      'tool:syllable_clap',
      'tool:word_family',
    ]);
    expect(embP.toolCoach['tool:ten_frame']).toBeUndefined();

    ctrl.destroy();
  });
});
