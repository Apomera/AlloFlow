import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 20 — Leg 1 (6-Syllable Type Analyzer + 15 Cottage Guide Audio Lines)', () => {
  it('classifies all 6 Science-of-Reading syllable types, analyzes multi- & single-syllable words, and renders .st-syl-type-strip in Word Help & Phonics solved cards (zero leak)', () => {
    // All 6 syllable types in classifySyllableType
    ['ble', 'tle', 'ple', 'dle'].forEach((s) => {
      expect(trailEngine.classifySyllableType(s)).toEqual({ type: 'consonant-le', label: 'Consonant + le' });
    });
    ['cake', 'kite', 'hope', 'stage', 'quite'].forEach((s) => {
      expect(trailEngine.classifySyllableType(s)).toEqual({ type: 'vce', label: 'Silent-e (VCe)' });
    });
    ['rain', 'boat', 'seed', 'joy', 'cloud', 'moon', 'house'].forEach((s) => {
      expect(trailEngine.classifySyllableType(s)).toEqual({ type: 'vowel-team', label: 'Vowel Team' });
    });
    ['star', 'fern', 'bird', 'corn', 'burn'].forEach((s) => {
      expect(trailEngine.classifySyllableType(s)).toEqual({ type: 'r-controlled', label: 'R-Controlled' });
    });
    ['ti', 'go', 'me', 'pa', 'o', 'fly'].forEach((s) => {
      expect(trailEngine.classifySyllableType(s)).toEqual({ type: 'open', label: 'Open (long vowel)' });
    });
    ['rab', 'bit', 'cat', 'ship', 'quick'].forEach((s) => {
      expect(trailEngine.classifySyllableType(s)).toEqual({ type: 'closed', label: 'Closed (short vowel)' });
    });
    expect(trailEngine.classifySyllableType('')).toBeNull();
    expect(trailEngine.classifySyllableType('__proto__')).toBeNull();

    // Multi-syllable & single-syllable getWordSyllableAnalysis
    expect(trailEngine.getWordSyllableAnalysis('table').map((x) => `${x.part}:${x.type}`)).toEqual(['ta:open', 'ble:consonant-le']);
    expect(trailEngine.getWordSyllableAnalysis('rabbit').map((x) => `${x.part}:${x.type}`)).toEqual(['rab:closed', 'bit:closed']);
    expect(trailEngine.getWordSyllableAnalysis('tiger').map((x) => `${x.part}:${x.type}`)).toEqual(['ti:open', 'ger:r-controlled']);
    expect(trailEngine.getWordSyllableAnalysis('turtle').map((x) => `${x.part}:${x.type}`)).toEqual(['tur:r-controlled', 'tle:consonant-le']);
    expect(trailEngine.getWordSyllableAnalysis('playground').map((x) => `${x.part}:${x.type}`)).toEqual(['play:vowel-team', 'ground:vowel-team']);
    expect(trailEngine.getWordSyllableAnalysis('cake').map((x) => `${x.part}:${x.type}`)).toEqual(['cake:vce']);
    expect(trailEngine.getWordSyllableAnalysis('__proto__')).toEqual([]);

    // 1. Live Word Help Deep Panel in Listening Room renders .st-syl-type-strip with zero inline style=
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      initialConfig: {
        subject: 'phonics',
        words: ['cake', 'rain', 'star', 'cat'],
        listening: 'read1',
        seed: 'w20-syl-wordhelp',
      },
    });
    host.querySelector('[data-st-action="listen-library"]').click();
    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    const r1Card = dlg.querySelector('[data-st-listen-card="read1"]');
    if (r1Card) r1Card.click();

    dlg.querySelector('[data-st-practice="word-help"]').click();
    const frogBtn = dlg.querySelector('[data-st-word-token="frog"]');
    expect(frogBtn).toBeTruthy();
    frogBtn.click();

    const strip = dlg.querySelector('.st-word-deep-panel .st-syl-type-strip[data-st-syl-type-strip="1"]');
    expect(strip).toBeTruthy();
    expect(strip.outerHTML).not.toContain('style=');
    const chip = strip.querySelector('.st-syl-type-chip[data-st-syl-type="closed"]');
    expect(chip).toBeTruthy();
    expect(chip.textContent).toContain('frog');
    expect(chip.textContent).toContain('Closed (short vowel)');

    // 2. Phonics trail: NEVER shows .st-syl-type-strip before solving (zero leak), shows AFTER solving
    const domPh = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const hostPh = domPh.window.document.getElementById('host');
    const ctrlPh = trailEngine.mountStoryTrail(hostPh, {
      offlineStudent: true,
      initialConfig: {
        subject: 'phonics',
        words: ['cake', 'kite', 'hope', 'stage'],
        stop1: 'brook',
        stop2: 'crates',
        stop3: 'lantern',
        seed: 'w20-phonics-syl-solved',
      },
    });
    hostPh.querySelector('[data-st-action="start-trail"]').click();
    expect(hostPh.querySelector('[data-st-syl-type-strip="1"]')).toBeNull();
    const hintBtn = hostPh.querySelector('[data-st-action="show-hint"]');
    if (hintBtn) hintBtn.click();
    expect(hostPh.querySelector('[data-st-syl-type-strip="1"]')).toBeNull();

    const t0 = ctrlPh.getCurrentRun().scenes[0].trials[0];
    const rightBtn = [...hostPh.querySelectorAll('.st-choice')].find(
      (b) => b.getAttribute('data-st-choice') === t0.target
    );
    expect(rightBtn).toBeTruthy();
    rightBtn.click();
    const solvedStrip = hostPh.querySelector('.st-syl-type-strip[data-st-syl-type-strip="1"]');
    expect(solvedStrip).toBeTruthy();
    expect(solvedStrip.outerHTML).not.toContain('style=');
    expect(solvedStrip.querySelector('.st-syl-type-chip[data-st-syl-type="vce"]')).toBeTruthy();
  });

  it('exports all 15 COTTAGE_GUIDE_AUDIO_LINES matching STRETCH_BREAK_STEPS 1-to-1 with zero speechSynthesis', () => {
    const expectedKeys = [
      'guide:stretch:0', 'guide:stretch:1', 'guide:stretch:2',
      'guide:room:hearth', 'guide:room:porch', 'guide:room:garden', 'guide:room:library', 'guide:room:attic',
      'guide:howto:sound_wall', 'guide:howto:review_garden', 'guide:howto:trail_journal', 'guide:howto:bookshelf',
      'guide:cheer:steady', 'guide:cheer:retry', 'guide:cheer:finish',
    ];
    const guides = trailEngine.COTTAGE_GUIDE_AUDIO_LINES;
    expect(guides && typeof guides === 'object').toBe(true);
    expect(Object.keys(guides).sort()).toEqual(expectedKeys.slice().sort());

    // Stretch steps match STRETCH_BREAK_STEPS 1-to-1
    expect(guides['guide:stretch:0']).toBe(trailEngine.STRETCH_BREAK_STEPS[0]);
    expect(guides['guide:stretch:1']).toBe(trailEngine.STRETCH_BREAK_STEPS[1]);
    expect(guides['guide:stretch:2']).toBe(trailEngine.STRETCH_BREAK_STEPS[2]);

    expectedKeys.forEach((k) => {
      const txt = guides[k];
      expect(typeof txt).toBe('string');
      expect(txt.length).toBeGreaterThan(30);
      expect(/[.!?]$/.test(txt)).toBe(true);
      expect(txt).not.toContain('..');
    });

    // Zero speechSynthesis invariant (M15)
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 20 — Leg 2 (1-Tap Accessibility Preset Profiles & Guide Audio Hooks)', () => {
  it('exports UDL_QUICK_PROFILES & applyUdlQuickProfile for all 4 presets including clean default reset', () => {
    expect(Array.isArray(trailEngine.UDL_QUICK_PROFILES)).toBe(true);
    expect(trailEngine.UDL_QUICK_PROFILES.map((p) => p.id)).toEqual([
      'dyslexia-focus',
      'calm-low-stim',
      'high-vis-audio',
      'default',
    ]);

    const df = trailEngine.applyUdlQuickProfile({}, 'dyslexia-focus');
    expect(df.focusGuide).toBe(true);
    expect(df.vowelTint).toBe(true);
    expect(df.textSpacing).toBe(true);
    expect(df.readFont).toBe('friendly');
    expect(df.audioRate).toBe(0.8);
    expect(df.slowAudio).toBe(true);

    const calm = trailEngine.applyUdlQuickProfile({}, 'calm-low-stim');
    expect(calm.calm).toBe(true);
    expect(calm.duskMode).toBe(true);
    expect(calm.reducedMotion).toBe(true);
    expect(calm.cpaFade).toBe(true);

    const bold = trailEngine.applyUdlQuickProfile({}, 'high-vis-audio');
    expect(bold.largePrint).toBe(true);
    expect(bold.textSpacing).toBe(true);
    expect(bold.readAloud).toBe(true);
    expect(bold.sound).toBe(true);

    const reset = trailEngine.applyUdlQuickProfile(
      { ...df, ...calm, ...bold, boardView: true, switchScan: true },
      'default'
    );
    expect(reset.focusGuide).toBe(false);
    expect(reset.vowelTint).toBe(false);
    expect(reset.calm).toBe(false);
    expect(reset.duskMode).toBe(false);
    expect(reset.largePrint).toBe(false);
    expect(reset.readAloud).toBe(false);
    expect(reset.audioRate).toBe(1);
    expect(reset.readFont).toBe('sans');
    expect(reset.sound).toBe(true);

    // Unknown or prototype key returns normalized base untouched
    const unchanged = trailEngine.applyUdlQuickProfile({ calm: true }, '__proto__');
    expect(unchanged.calm).toBe(true);
  });

  it('applies UDL profile chips live inside Display & pace and wires Guide Audio Hooks on Stretch Break & Cottage tools', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w20-profiles-live' },
    });

    // 1. Live UDL profile bar in Display & pace
    const bar = host.querySelector('.st-udl-profile-bar[data-st-udl-profile-bar="1"]');
    expect(bar).toBeTruthy();
    const chips = [...bar.querySelectorAll('.st-udl-profile-chip[data-st-udl-profile]')];
    expect(chips.length).toBe(4);

    bar.querySelector('[data-st-udl-profile="dyslexia-focus"]').click();
    expect(bar.querySelector('[data-st-udl-profile="dyslexia-focus"]').getAttribute('aria-pressed')).toBe('true');
    const shell = host.querySelector('.st-shell');
    expect(shell.getAttribute('data-st-focus-guide')).toBe('1');
    expect(shell.getAttribute('data-st-vowel-tint')).toBe('1');
    expect(shell.getAttribute('data-st-font')).toBe('friendly');
    expect(host.querySelector('[data-st-rate="0.8"]').getAttribute('aria-pressed')).toBe('true');

    bar.querySelector('[data-st-udl-profile="calm-low-stim"]').click();
    expect(shell.getAttribute('data-st-calm')).toBe('1');
    expect(shell.getAttribute('data-st-dusk')).toBe('1');
    expect(shell.getAttribute('data-st-reduced-motion')).toBe('1');

    bar.querySelector('[data-st-udl-profile="default"]').click();
    expect(shell.getAttribute('data-st-calm')).not.toBe('1');
    expect(shell.getAttribute('data-st-dusk')).not.toBe('1');
    expect(shell.getAttribute('data-st-focus-guide')).not.toBe('1');
    expect(shell.getAttribute('data-st-vowel-tint')).not.toBe('1');
    expect(shell.getAttribute('data-st-font')).toBe('sans');
    expect(host.querySelector('[data-st-rate="1"]').getAttribute('aria-pressed')).toBe('true');

    // 2. Guide Audio Hooks on Stretch Break steps + Sound Wall, Trail Journal, Review Garden, Bookshelf
    host.querySelector('[data-st-stretch-break="1"]').click();
    const stretchSlot = host.querySelector('[data-st-stretch-guide-slot="1"]');
    expect(stretchSlot.getAttribute('data-st-guide-hook')).toBe('guide:stretch:0');
    host.querySelector('[data-st-stretch-next="1"]').click();
    expect(stretchSlot.getAttribute('data-st-guide-hook')).toBe('guide:stretch:1');
    host.querySelector('[data-st-stretch-next="1"]').click();
    expect(stretchSlot.getAttribute('data-st-guide-hook')).toBe('guide:stretch:2');
    host.querySelector('[data-st-stretch-close="1"]').click();

    host.querySelector('[data-st-open-sound-wall="1"]').click();
    expect(doc.querySelector('dialog[open] [data-st-guide-hook="guide:howto:sound_wall"]')).toBeTruthy();
    doc.querySelector('dialog[open] [data-st-practice="close"]').click();

    host.querySelector('[data-st-open-journal="1"]').click();
    expect(doc.querySelector('dialog[open] [data-st-guide-hook="guide:howto:trail_journal"]')).toBeTruthy();
    doc.querySelector('dialog[open] [data-st-practice="close"]').click();

    host.querySelector('[data-st-action="review-garden"]').click();
    expect(doc.querySelector('dialog[open] [data-st-guide-hook="guide:howto:review_garden"]')).toBeTruthy();
    doc.querySelector('dialog[open] [data-st-practice="close"]').click();

    host.querySelector('[data-st-action="bookshelf"]').click();
    expect(doc.querySelector('dialog[open] [data-st-guide-hook="guide:howto:bookshelf"]')).toBeTruthy();
    doc.querySelector('dialog[open] [data-st-practice="close"]').click();

    host.querySelector('[data-st-action="sound-stories"]').click();
    expect(doc.querySelector('dialog[open] [data-st-guide-hook="guide:howto:bookshelf"]')).toBeTruthy();

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 20 — Phase 2 (15 Gemini Aoede Cottage Guide Clips in listening_ext.js, Hear step / Hear how this works & Standalone Subsetting)', () => {
  it('bundles all 15 guide:* Aoede clips into packets_story_trail_listening_ext.js (< 8 MiB) matching COTTAGE_GUIDE_AUDIO_LINES 100%', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const packPath = path.join(ROOT, 'packets_story_trail_listening_ext.js');
    expect(fs.existsSync(packPath)).toBe(true);
    expect(fs.statSync(packPath).size).toBeLessThan(8 * 1024 * 1024);

    const extPack = require(packPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedKeys = Object.keys(trailEngine.COTTAGE_GUIDE_AUDIO_LINES || {});
    expect(expectedKeys).toHaveLength(15);
    expect(Object.keys(extPack.cottageGuides || {})).toHaveLength(15);
    expect(Object.keys(kokoroBank.cottageGuides || {})).toHaveLength(15);

    expectedKeys.forEach((k) => {
      expect(extPack.cottageGuides[k], 'missing listening_ext cottageGuides clip ' + k).toMatch(audioRe);
      expect(kokoroBank.cottageGuides[k], 'missing kokoroBank cottageGuides clip ' + k).toMatch(audioRe);
    });
  });

  it('renders Hear step & Hear how this works buttons across Stretch Break & Cottage tools, plays pre-recorded guide:* Aoede audio, subsets ONLY stretch guides in standalone HTML, and syncs Wave 20 CSS', () => {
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
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w20-guide-play' },
    });

    // 1. Stretch Break steps 0 -> 1 -> 2 update Hear step button without duplicating
    host.querySelector('[data-st-stretch-break="1"]').click();
    const stretchSlot = host.querySelector('[data-st-stretch-guide-slot="1"]');
    [0, 1, 2].forEach((stepIdx) => {
      const btns = stretchSlot.querySelectorAll('.st-guide-hear-btn');
      expect(btns.length).toBe(1);
      expect(btns[0].getAttribute('data-st-hear-guide')).toBe(`guide:stretch:${stepIdx}`);
      expect(btns[0].getAttribute('data-st-guide-audio-key')).toBe(`guide:stretch:${stepIdx}`);
      played.length = 0;
      btns[0].click();
      expect(played.length).toBe(1);
      expect(played[0].src).toBe(kokoroBank.cottageGuides[`guide:stretch:${stepIdx}`]);
      if (stepIdx < 2) host.querySelector('[data-st-stretch-next="1"]').click();
    });
    host.querySelector('[data-st-stretch-close="1"]').click();

    // 2. Cottage tool headers: Sound Wall, Trail Journal, Review Garden, Bookshelf
    [
      { openSel: '[data-st-open-sound-wall="1"]', key: 'guide:howto:sound_wall' },
      { openSel: '[data-st-open-journal="1"]', key: 'guide:howto:trail_journal' },
      { openSel: '[data-st-action="review-garden"]', key: 'guide:howto:review_garden' },
      { openSel: '[data-st-action="bookshelf"]', key: 'guide:howto:bookshelf' },
    ].forEach(({ openSel, key }) => {
      host.querySelector(openSel).click();
      const dlg = doc.querySelector('dialog[open]');
      expect(dlg).toBeTruthy();
      const gBtn = dlg.querySelector(`.st-guide-hear-btn[data-st-hear-guide="${key}"]`);
      expect(gBtn).toBeTruthy();
      played.length = 0;
      gBtn.click();
      expect(played.length).toBe(1);
      expect(played[0].src).toBe(kokoroBank.cottageGuides[key]);
      dlg.querySelector('[data-st-practice="close"]').click();
    });

    // 3. Standalone HTML subsets ONLY guide:stretch:0..2 (3 clips, not all 15), zero speechSynthesis, and syncs Wave 20 CSS
    const standalone = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      words: 'ship, chip, chin, shin',
      seed: 'w20-sa-guide',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(standalone)).toBe(false);
    expect(standalone).toContain('.st-syl-type-strip');
    expect(standalone).toContain('.st-syl-type-chip');
    expect(standalone).toContain('.st-udl-profile-bar');
    expect(standalone).toContain('.st-udl-profile-chip');
    expect(standalone).toContain('.st-guide-hear-btn');

    const m = standalone.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const emb = JSON.parse(m[1]);
    expect(emb.cottageGuides).toBeTruthy();
    expect(Object.keys(emb.cottageGuides).sort()).toEqual([
      'guide:stretch:0',
      'guide:stretch:1',
      'guide:stretch:2',
    ]);
    expect(emb.cottageGuides['guide:stretch:0']).toBe(kokoroBank.cottageGuides['guide:stretch:0']);

    ctrl.destroy();
  });
});
