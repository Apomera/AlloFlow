import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 23 — Leg 1 (Word Wall Sentence Builder + 18 Syllable-Type & Phonics Pattern Audio Lines)', () => {
  it('builds cloze sentence frames from VOCAB_BY_WORD, WORD_CLUES & curated fallback, and runs interactive Word Wall Sentence Builder without speechSynthesis', () => {
    // 1. Vocab words use VOCAB_BY_WORD.blank
    const vocabFrames = trailEngine.buildSentenceFrameChallenge(['habitat', 'observe', 'evidence']);
    expect(vocabFrames.length).toBe(3);
    vocabFrames.forEach((f) => {
      expect(f.masked).toContain('___');
      expect(f.full).toBe(f.masked.replace('___', f.word));
      expect(f.choices.length).toBe(3);
      expect(f.choices).toContain(f.word);
      expect(new Set(f.choices).size).toBe(3);
    });

    // 2. Phonics words with WORD_CLUES
    const clueFrames = trailEngine.buildSentenceFrameChallenge(['chip', 'chin', 'map']);
    expect(clueFrames.length).toBe(3);
    clueFrames.forEach((f) => {
      expect(f.masked).toContain('___');
      expect(f.choices).toContain(f.word);
    });

    // 3. Empty / math-only / prototype inputs fall back to >=3 curated starter frames
    const fallbackEmpty = trailEngine.buildSentenceFrameChallenge([]);
    expect(fallbackEmpty.length).toBeGreaterThanOrEqual(3);
    const fallbackMath = trailEngine.buildSentenceFrameChallenge(['7 + 5', '__proto__']);
    expect(fallbackMath.length).toBeGreaterThanOrEqual(3);

    // 4. Interactive Word Wall Sentence Builder mode
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;
    const played = [];
    const fakeClips = {
      habitat: 'data:audio/mpeg;base64,SUQzAwAAAHABI',
      observe: 'data:audio/mpeg;base64,SUQzAwAAAOBSE',
      evidence: 'data:audio/mpeg;base64,SUQzAwAAAEVID',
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
        subject: 'vocab',
        words: ['habitat', 'observe', 'evidence'],
        seed: 'w23-sent-builder-live',
      },
    });
    host.querySelector('[data-st-action="open-word-wall"]').click();
    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();

    const sentBtn = dlg.querySelector('.st-sent-open-btn[data-st-open-sent-build="1"][data-st-ww-mode="sentence"]');
    expect(sentBtn).toBeTruthy();
    expect(sentBtn.getAttribute('aria-pressed')).toBe('false');

    sentBtn.click();
    expect(sentBtn.getAttribute('aria-pressed')).toBe('true');

    const sb = dlg.querySelector('.st-sent-build[data-st-sent-build="1"]');
    expect(sb).toBeTruthy();
    expect(sb.outerHTML).not.toContain('style=');

    const prompt0 = sb.querySelector('.st-sent-prompt[data-st-sent-word]');
    expect(prompt0).toBeTruthy();
    const target0 = prompt0.getAttribute('data-st-sent-word');
    expect(prompt0.textContent).toContain('___');

    // Wrong choice shows gentle retry feedback and does not solve
    const choiceBtns0 = [...sb.querySelectorAll('.st-sent-choice-btn[data-st-sent-choice]')];
    expect(choiceBtns0.length).toBe(3);
    const wrongBtn = choiceBtns0.find((b) => b.getAttribute('data-st-sent-choice') !== target0);
    wrongBtn.click();
    expect(sb.querySelector('.st-sent-feedback[data-st-sent-feedback="1"]').textContent.toLowerCase()).toContain('not quite');
    expect(dlg.querySelector('[data-st-sent-next="1"]')).toBeNull();

    // Correct choice fills blank, exposes Hear word replay, and allows advancing through all 3 sentences
    const rightBtn0 = choiceBtns0.find((b) => b.getAttribute('data-st-sent-choice') === target0);
    rightBtn0.click();
    expect(dlg.querySelector('.st-sent-prompt').textContent).toContain(target0);
    expect(dlg.querySelector('.st-sent-prompt').textContent).not.toContain('___');

    const hearBtn = dlg.querySelector('[data-st-sent-hear="1"]');
    expect(hearBtn).toBeTruthy();
    hearBtn.click();
    expect(played[played.length - 1]).toBe(fakeClips[target0]);

    dlg.querySelector('[data-st-sent-next="1"]').click();
    for (let step = 1; step < 3; step++) {
      const tw = dlg.querySelector('.st-sent-prompt[data-st-sent-word]').getAttribute('data-st-sent-word');
      dlg.querySelector(`.st-sent-choice-btn[data-st-sent-choice="${tw}"]`).click();
      dlg.querySelector('[data-st-sent-next="1"]').click();
    }

    expect(dlg.querySelector('.st-sent-build').textContent).toContain('All sentences built!');
    expect(dlg.querySelector('[data-st-sent-restart="1"]')).toBeTruthy();

    // Toggling off restores Flip cards cleanly
    sentBtn.click();
    expect(sentBtn.getAttribute('aria-pressed')).toBe('false');
    expect(dlg.querySelector('[data-st-sent-build="1"]')).toBeNull();
  });

  it('exports all 18 SYL_FAMILY_AUDIO_LINES, maps all 34 WORD_FAMILY_BANKS rimes via resolveWordFamilyAudioKey, and tags .st-syl-type-chip with data-st-syl-audio-key', () => {
    const expectedKeys = [
      'syltype:closed', 'syltype:open', 'syltype:vce',
      'syltype:r-controlled', 'syltype:vowel-team', 'syltype:consonant-le',
      'fam:short_a', 'fam:short_e', 'fam:short_i', 'fam:short_o', 'fam:short_u',
      'fam:silent_e', 'fam:digraphs', 'fam:blends', 'fam:vowel_teams',
      'fam:r_controlled', 'fam:diphthongs', 'fam:multisyllable',
    ];
    const audioMap = trailEngine.SYL_FAMILY_AUDIO_LINES;
    expect(audioMap && typeof audioMap === 'object').toBe(true);
    expect(Object.keys(audioMap).sort()).toEqual(expectedKeys.slice().sort());

    expectedKeys.forEach((k) => {
      const txt = audioMap[k];
      expect(typeof txt).toBe('string');
      expect(txt.length).toBeGreaterThan(45);
      expect(/[.!?]$/.test(txt)).toBe(true);
      expect(txt).not.toContain('..');
    });

    // Every rime in WORD_FAMILY_BANKS resolves to a valid fam:* key in SYL_FAMILY_AUDIO_LINES
    const rimes = Object.keys(trailEngine.WORD_FAMILY_BANKS);
    expect(rimes.length).toBe(34);
    rimes.forEach((rk) => {
      const k1 = trailEngine.resolveWordFamilyAudioKey(rk);
      const k2 = trailEngine.resolveWordFamilyAudioKey('-' + rk);
      expect(k1, `Unmapped rime ${rk}`).toMatch(/^fam:/);
      expect(k2).toBe(k1);
      expect(Object.prototype.hasOwnProperty.call(audioMap, k1)).toBe(true);
    });
    expect(trailEngine.resolveWordFamilyAudioKey('-at')).toBe('fam:short_a');
    expect(trailEngine.resolveWordFamilyAudioKey('-ake')).toBe('fam:silent_e');
    expect(trailEngine.resolveWordFamilyAudioKey('-ain')).toBe('fam:vowel_teams');
    expect(trailEngine.resolveWordFamilyAudioKey('-ark')).toBe('fam:r_controlled');
    expect(trailEngine.resolveWordFamilyAudioKey('unknown_xyz')).toBe('');
    expect(trailEngine.resolveWordFamilyAudioKey('__proto__')).toBe('');

    // buildSyllableTypeStripEl tags each .st-syl-type-chip with data-st-syl-audio-key="syltype:<type>"
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const strip = trailEngine.buildSyllableTypeStripEl(dom.window.document, 'table');
    expect(strip).toBeTruthy();
    const chips = [...strip.querySelectorAll('.st-syl-type-chip')];
    expect(chips.map((c) => c.getAttribute('data-st-syl-audio-key'))).toEqual(['syltype:open', 'syltype:consonant-le']);

    // Zero speechSynthesis invariant (M15)
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 23 — Leg 2 (Cottage Village Sticker Stampbook & Pattern Audio Hooks)', () => {
  it('computes getStickerStampbookState across empty vs earned cottage states for all 8 VILLAGE_STAMPS', () => {
    expect(Array.isArray(trailEngine.VILLAGE_STAMPS)).toBe(true);
    expect(trailEngine.VILLAGE_STAMPS.map((s) => s.id)).toEqual([
      'valley-walker', 'sound-detective', 'word-collector', 'story-reader',
      'math-builder', 'garden-tender', 'kind-neighbor', 'cottage-decorator',
    ]);

    const empty = trailEngine.getStickerStampbookState({});
    expect(empty.totalCount).toBe(8);
    expect(empty.earnedCount).toBe(0);
    expect(empty.stamps.every((s) => s.earned === false)).toBe(true);

    const earned = trailEngine.getStickerStampbookState({
      log: [
        { day: 1, date: '2026-12-30', title: 'Lantern Meadow', subject: 'phonics', firstTryPct: 90, itemName: 'Tea Kettle', seed: 's1' },
        { day: 2, date: '2026-12-30', title: 'Mill Bridge', subject: 'math', firstTryPct: 95, itemName: 'Brass Bell', seed: 's2' },
      ],
      lifetimeMasteredWords: ['ship', 'chip', 'chin', 'shin', 'rain'],
      completedStories: ['book:oren'],
      reviewGarden: [{ id: 'w1', word: 'ship', subject: 'phonics', dueDay: 2, box: 1 }],
      neighbors: { oren: { visits: 1, lastBranch: '', stories: [] } },
      unlockedIds: [trailEngine.CRAFT_ITEMS[0].id],
    });
    expect(earned.totalCount).toBe(8);
    expect(earned.earnedCount).toBe(8);
    expect(earned.stamps.every((s) => s.earned === true)).toBe(true);
  });

  it('opens Stampbook dialog via [data-st-open-stampbook="1"] with 8 zero-inline-style SVG medallions and wires Sound Wall & Word Family pattern hooks', () => {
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
        seed: 'w23-stampbook-live',
      },
    });

    const openBtn = host.querySelector('.st-stampbook-open-btn[data-st-open-stampbook="1"]');
    expect(openBtn).toBeTruthy();
    openBtn.click();

    const dlg = doc.querySelector('dialog.st-stampbook-dialog[data-st-stampbook="1"][open]');
    expect(dlg).toBeTruthy();
    expect(dlg.textContent).toContain('0 of 8 Village Stamps collected');

    const cards = [...dlg.querySelectorAll('.st-stamp-card[data-st-stamp-id]')];
    expect(cards.length).toBe(8);
    cards.forEach((c) => {
      expect(c.getAttribute('data-st-stamp-earned')).toBe('0');
      const svg = c.querySelector('svg.st-stamp-svg');
      expect(svg).toBeTruthy();
      expect(svg.outerHTML).not.toContain('style=');
    });
    expect(dlg.querySelector('.st-stamp-grid').outerHTML).not.toContain('style=');
    dlg.querySelector('[data-st-practice="close"]').click();

    // Sound Wall group headers carry data-st-fam-hook for the 4 pattern groups
    const swBtn = host.querySelector('[data-st-open-sound-wall="1"]');
    expect(swBtn).toBeTruthy();
    swBtn.click();
    const swDlg = doc.querySelector('dialog[open]');
    expect(swDlg.querySelector('[data-st-sw-group="short-vowels"] [data-st-fam-hook="fam:short_a"]')).toBeTruthy();
    expect(swDlg.querySelector('[data-st-sw-group="digraphs"] [data-st-fam-hook="fam:digraphs"]')).toBeTruthy();
    expect(swDlg.querySelector('[data-st-sw-group="long-vowels"] [data-st-fam-hook="fam:vowel_teams"]')).toBeTruthy();
    expect(swDlg.querySelector('[data-st-sw-group="r-controlled"] [data-st-fam-hook="fam:r_controlled"]')).toBeTruthy();
    swDlg.querySelector('[data-st-practice="close"]').click();

    // Word Family Rhyming Friends strip carries data-st-fam-hook via resolveWordFamilyAudioKey
    const famInfo = trailEngine.getWordFamilyFriends('cat', 4);
    const hookedKeys = [];
    const stripEl = trailEngine.buildWordFamilyStripEl(doc, famInfo, {
      onFamHook: (el, key) => hookedKeys.push({ el, key }),
    });
    expect(stripEl).toBeTruthy();
    expect(stripEl.getAttribute('data-st-fam-hook')).toBe('fam:short_a');
    expect(hookedKeys.length).toBe(1);
    expect(hookedKeys[0].key).toBe('fam:short_a');

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 23 — Phase 2 (18 Gemini Aoede Syllable-Type & Phonics Pattern Clips in glossary.js, Click-to-Hear & Standalone Subsetting)', () => {
  it('merges all 18 syltype:* & fam:* Aoede clips into packets_story_trail_glossary.js (< 8 MiB) matching SYL_FAMILY_AUDIO_LINES 100%', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const packPath = path.join(ROOT, 'packets_story_trail_glossary.js');
    expect(fs.existsSync(packPath)).toBe(true);
    expect(fs.statSync(packPath).size).toBeLessThan(8 * 1024 * 1024);

    const glossaryPack = require(packPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedKeys = Object.keys(trailEngine.SYL_FAMILY_AUDIO_LINES || {});
    expect(expectedKeys).toHaveLength(18);
    expect(Object.keys(glossaryPack.glossary || {})).toHaveLength(299);
    expect(Object.keys(kokoroBank.glossary || {})).toHaveLength(299);

    expectedKeys.forEach((k) => {
      expect(glossaryPack.glossary[k], 'missing glossary syl/fam clip ' + k).toMatch(audioRe);
      expect(kokoroBank.glossary[k], 'missing kokoroBank glossary syl/fam clip ' + k).toMatch(audioRe);
    });
  });

  it('plays syltype:* clips on clickable syllable-type chips & fam:* clips on Sound Wall Hear pattern buttons, subsets active clips in standalone HTML, and syncs Wave 23 CSS', () => {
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

    // 1. Direct clickable .st-syl-type-chip buttons play syltype:open & syltype:consonant-le
    const strip = trailEngine.buildSyllableTypeStripEl(doc, 'table');
    doc.body.appendChild(strip);
    const openChip = strip.querySelector('button.st-syl-type-chip[data-st-syl-audio-key="syltype:open"]');
    const cleChip = strip.querySelector('button.st-syl-type-chip[data-st-syl-audio-key="syltype:consonant-le"]');
    expect(openChip && cleChip).toBeTruthy();
    played.length = 0;
    openChip.click();
    expect(played[0].src).toBe(kokoroBank.glossary['syltype:open']);
    cleChip.click();
    expect(played[1].src).toBe(kokoroBank.glossary['syltype:consonant-le']);

    // 2. Sound Wall group headers render Hear pattern (.st-fam-hear-btn) and play fam:digraphs
    const host = doc.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['cat', 'ship', 'cake', 'rain'], seed: 'w23-fam-play' },
    });
    host.querySelector('[data-st-open-sound-wall="1"]').click();
    const swDlg = doc.querySelector('dialog[open]');
    const digBtn = swDlg.querySelector('.st-fam-hear-btn[data-st-hear-fam="fam:digraphs"]');
    expect(digBtn).toBeTruthy();
    played.length = 0;
    digBtn.click();
    expect(played.length).toBe(1);
    expect(played[0].src).toBe(kokoroBank.glossary['fam:digraphs']);
    swDlg.querySelector('[data-st-practice="close"]').click();

    // 3. Standalone HTML subsets ONLY active syltype:* & fam:* clips for lesson words, zero speechSynthesis, and syncs Wave 23 CSS
    const sa = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      words: 'cat, cake, rain',
      seed: 'w23-sa-sf',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(sa)).toBe(false);
    expect(sa).toContain('.st-sent-build');
    expect(sa).toContain('.st-stampbook-dialog');
    expect(sa).toContain('.st-stamp-card');
    expect(sa).toContain('.st-fam-hear-btn');

    const m = sa.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const emb = JSON.parse(m[1]);
    expect(emb.glossary).toBeTruthy();
    expect(emb.glossary['syltype:closed']).toBe(kokoroBank.glossary['syltype:closed']);
    expect(emb.glossary['syltype:vce']).toBe(kokoroBank.glossary['syltype:vce']);
    expect(emb.glossary['syltype:vowel-team']).toBe(kokoroBank.glossary['syltype:vowel-team']);
    expect(emb.glossary['fam:short_a']).toBe(kokoroBank.glossary['fam:short_a']);
    expect(emb.glossary['fam:silent_e']).toBe(kokoroBank.glossary['fam:silent_e']);
    expect(emb.glossary['fam:vowel_teams']).toBe(kokoroBank.glossary['fam:vowel_teams']);
    // Does not dump unrelated syltype:consonant-le or fam:r_controlled
    expect(emb.glossary['syltype:consonant-le']).toBeUndefined();
    expect(emb.glossary['fam:r_controlled']).toBeUndefined();

    ctrl.destroy();
  });
});
