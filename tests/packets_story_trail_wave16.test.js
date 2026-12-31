import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 16 — Leg 1 (Colorblind-Safe Math Story Clue Highlighter & 40 Cognate Audio Lines)', () => {
  it('classifies math story tokens and toggles Spot math clues in Listening Room math stories only', () => {
    // Unit assertions for classifyMathStoryToken
    expect(trailEngine.classifyMathStoryToken('15')).toBe('num');
    expect(trailEngine.classifyMathStoryToken('(24)')).toBe('num');
    expect(trailEngine.classifyMathStoryToken('Five')).toBe('num');
    expect(trailEngine.classifyMathStoryToken('half')).toBe('num');
    expect(trailEngine.classifyMathStoryToken('double')).toBe('num');
    expect(trailEngine.classifyMathStoryToken('altogether')).toBe('cue');
    expect(trailEngine.classifyMathStoryToken('away.')).toBe('cue');
    expect(trailEngine.classifyMathStoryToken('remaining')).toBe('cue');
    expect(trailEngine.classifyMathStoryToken('each')).toBe('cue');
    expect(trailEngine.classifyMathStoryToken('apples')).toBe('');
    expect(trailEngine.classifyMathStoryToken('__proto__')).toBe('');

    // Live Listening Room on math2: Spot math clues button + token tags + legend, zero answer leak
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      initialConfig: {
        subject: 'math',
        words: '8 + 6, 15 - 7, 14 - 9, 12 - 5',
        listening: 'math2',
        seed: 'w16-math-clues',
      },
    });
    const openListen = host.querySelector('[data-st-action="listen-library"]');
    expect(openListen).toBeTruthy();
    openListen.click();

    const dialog = doc.querySelector('dialog[open]');
    expect(dialog).toBeTruthy();
    const m2Card = dialog.querySelector('[data-st-listen-card="math2"]');
    if (m2Card) m2Card.click();
    const promptEl = dialog.querySelector('.st-listen-prompt');
    expect(promptEl).toBeTruthy();
    expect(promptEl.textContent).toBe(trailEngine.LISTENING_TEXT.math2);
    const numToks = [...promptEl.querySelectorAll('[data-st-math-token="num"]')].map((el) => el.textContent);
    const cueToks = [...promptEl.querySelectorAll('[data-st-math-token="cue"]')].map((el) => el.textContent.toLowerCase());
    expect(numToks).toEqual(['15', '7']);
    expect(cueToks).toContain('away.');
    expect(cueToks).toContain('still');

    const cluesBtn = dialog.querySelector('.st-math-clue-btn[data-st-math-clues="1"]');
    const legend = dialog.querySelector('.st-math-clue-legend[data-st-math-clue-legend="1"]');
    expect(cluesBtn && legend).toBeTruthy();
    expect(cluesBtn.getAttribute('aria-pressed')).toBe('false');
    expect(legend.hidden).toBe(true);

    cluesBtn.click();
    expect(cluesBtn.getAttribute('aria-pressed')).toBe('true');
    expect(legend.hidden).toBe(false);
    expect(legend.textContent).toContain('Boxed = numbers');
    expect(legend.textContent).not.toMatch(/\b8\b/);
    expect(dialog.querySelector('[data-st-math-clues-on="1"]')).toBeTruthy();

    cluesBtn.click();
    expect(cluesBtn.getAttribute('aria-pressed')).toBe('false');
    expect(legend.hidden).toBe(true);
    expect(dialog.querySelector('[data-st-math-clues-on="1"]')).toBeNull();

    // Non-math reading story (read1) must NOT render Spot math clues button
    const domRead = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const hostRead = domRead.window.document.getElementById('host');
    trailEngine.mountStoryTrail(hostRead, {
      offlineStudent: true,
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        listening: 'read1',
        seed: 'w16-read-noclues',
      },
    });
    hostRead.querySelector('[data-st-action="listen-library"]').click();
    const r1Card = domRead.window.document.querySelector('[data-st-listen-card="read1"]');
    if (r1Card) r1Card.click();
    expect(domRead.window.document.querySelector('[data-st-math-clues="1"]')).toBeNull();
  });

  it('exports all 40 COGNATE_AUDIO_LINES, getCognateAudioKey, and data-st-cognate-word hooks with zero speechSynthesis tokens', () => {
    const cogs = trailEngine.VOCAB_COGNATES;
    const audioMap = trailEngine.COGNATE_AUDIO_LINES;
    expect(audioMap && typeof audioMap === 'object').toBe(true);
    const words = Object.keys(cogs);
    expect(words.length).toBe(40);
    expect(Object.keys(audioMap).length).toBe(40);

    words.forEach((w) => {
      const k = `cog:${w}`;
      const line = audioMap[k];
      expect(typeof line).toBe('string');
      expect(line.length).toBeGreaterThan(20);
      expect(/[.!?]$/.test(line)).toBe(true);
      expect(line).not.toContain('..');
      expect(trailEngine.getCognateAudioKey(w)).toBe(k);
    });

    expect(audioMap['cog:habitat']).toBe('Habitat connects to Spanish h\u00e1bitat, French habitat, and Portuguese habitat.');
    expect(audioMap['cog:evidence']).toBe('Evidence connects to Spanish evidencia and Portuguese evid\u00eancia.');
    expect(trailEngine.getCognateAudioKey('HABITAT')).toBe('cog:habitat');
    expect(trailEngine.getCognateAudioKey('unknown_word_xyz')).toBe('');
    expect(trailEngine.getCognateAudioKey('__proto__')).toBe('');

    // Live vocab trail with homeLang 'es' exposes data-st-cognate-word hook on cognate badge
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host = dom.window.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      initialConfig: {
        subject: 'vocab',
        homeLang: 'es',
        words: ['habitat', 'evaporate', 'adapt', 'observe'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w16-cog-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();
    const cur0 = ctrl.getCurrentRun().scenes[0].trials[0];
    const cogBadge = host.querySelector('[data-st-vocab-cognate="1"][data-st-cognate-word]');
    expect(cogBadge).toBeTruthy();
    expect(cogBadge.getAttribute('data-st-cognate-word')).toBe(cur0.word.toLowerCase());

    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 16 — Leg 2 (Interactive Cottage Sound Wall: 52 Phonemes + 23 SLP Mouth Cues)', () => {
  it('exports SOUND_WALL_GROUPS covering all 52 pre-recorded bank.phonemes keys cleanly with zero duplicates', () => {
    const groups = trailEngine.SOUND_WALL_GROUPS;
    expect(Array.isArray(groups)).toBe(true);
    expect(groups.length).toBe(5);

    const flatKeys = [];
    groups.forEach((grp) => {
      expect(typeof grp.id).toBe('string');
      expect(typeof grp.title).toBe('string');
      expect(Array.isArray(grp.items) && grp.items.length > 0).toBe(true);
      grp.items.forEach((it) => {
        expect(typeof it.key).toBe('string');
        expect(typeof it.label).toBe('string');
        expect(typeof it.example).toBe('string');
        flatKeys.push(it.key);
      });
    });

    expect(flatKeys.length).toBe(52);
    expect(new Set(flatKeys).size).toBe(52);

    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    expect(flatKeys.slice().sort()).toEqual(Object.keys(kokoroBank.phonemes || {}).sort());
  });

  it('opens Cottage Sound Wall via [data-st-open-sound-wall="1"], plays phoneme & SLP mouth tip clips with zero speechSynthesis', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;

    const played = [];
    const shClip = 'data:audio/mpeg;base64,SUQzAwAAAASH';
    const dhClip = 'data:audio/mpeg;base64,SUQzAwAAAADH';
    const mouthShClip = 'data:audio/mpeg;base64,SUQzAwAAAMSH';
    const mouthThClip = 'data:audio/mpeg;base64,SUQzAwAAAMTH';
    win.AlloPacketStoryTrailVoices = {
      words: {},
      letters: {},
      phonemes: { sh: shClip, dh: dhClip },
      cues: {},
      companion: { 'mouth:sh': mouthShClip, 'mouth:th': mouthThClip },
    };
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
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w16-sound-wall' },
    });

    const openBtn = host.querySelector('.st-sound-wall-open-btn[data-st-open-sound-wall="1"]');
    expect(openBtn).toBeTruthy();
    openBtn.click();

    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    const wall = dlg.querySelector('.st-sound-wall[data-st-sound-wall="1"]');
    expect(wall).toBeTruthy();
    expect(wall.outerHTML).not.toContain('style=');
    expect(wall.querySelectorAll('.st-sound-wall-group').length).toBe(5);
    expect(wall.querySelectorAll('.st-sound-wall-tile[data-st-sw-key]').length).toBe(52);

    // Tap "sh" tile -> plays sh phoneme, updates detail card, reveals SLP mouth tip & Hear mouth tip button
    const shTile = wall.querySelector('.st-sound-wall-tile[data-st-sw-key="sh"]');
    shTile.click();
    expect(shTile.getAttribute('aria-pressed')).toBe('true');
    expect(played[played.length - 1]).toBe(shClip);

    const detail = wall.querySelector('.st-sound-wall-detail[data-st-sound-wall-detail="1"]');
    expect(detail.textContent).toContain('sh as in ship');
    expect(detail.textContent).toContain(trailEngine.ARTICULATION_CUES.sh.text);

    const mouthBtn = detail.querySelector('[data-st-sw-mouth="1"]');
    expect(mouthBtn).toBeTruthy();
    mouthBtn.click();
    expect(played[played.length - 1]).toBe(mouthShClip);

    // Tap "dh" tile -> switches active pressed state and maps to voiced th mouth tip
    const dhTile = wall.querySelector('.st-sound-wall-tile[data-st-sw-key="dh"]');
    dhTile.click();
    expect(shTile.getAttribute('aria-pressed')).toBe('false');
    expect(dhTile.getAttribute('aria-pressed')).toBe('true');
    expect(played[played.length - 1]).toBe(dhClip);
    expect(detail.textContent).toContain('th (voiced) as in this');
    detail.querySelector('[data-st-sw-mouth="1"]').click();
    expect(played[played.length - 1]).toBe(mouthThClip);

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 16 — Phase 2 (40 Gemini Aoede Cognate Bridge Clips in vocab_apply.js, Hear bridge Button & Standalone Subsetting)', () => {
  it('merges all 40 cog:* Aoede clips into packets_story_trail_vocab_apply.js (< 8 MiB) matching COGNATE_AUDIO_LINES 100%', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const packPath = path.join(ROOT, 'packets_story_trail_vocab_apply.js');
    expect(fs.existsSync(packPath)).toBe(true);
    expect(fs.statSync(packPath).size).toBeLessThan(8 * 1024 * 1024);

    const vocabApplyPack = require(packPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedKeys = Object.keys(trailEngine.COGNATE_AUDIO_LINES || {});
    expect(expectedKeys).toHaveLength(40);

    expectedKeys.forEach((k) => {
      expect(vocabApplyPack.vocabApply[k], 'missing vocabApply pack clip ' + k).toMatch(audioRe);
      expect(kokoroBank.vocabApply[k], 'missing kokoroBank vocabApply clip ' + k).toMatch(audioRe);
    });
    // Preserves all 156 va:* clips alongside all 40 cog:* clips = 196 total
    expect(Object.keys(vocabApplyPack.vocabApply || {})).toHaveLength(196);
  });

  it('renders Hear bridge button on Cognate badges, plays pre-recorded cog:* Aoede audio, subsets ONLY active cog:* clips in standalone HTML, and syncs Wave 16 CSS', () => {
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
        subject: 'vocab',
        homeLang: 'es',
        words: ['habitat', 'evaporate', 'adapt', 'observe'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w16-cog-audio',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();
    const cur0 = ctrl.getCurrentRun().scenes[0].trials[0];
    const expectedKey = trailEngine.getCognateAudioKey(cur0.word);
    expect(expectedKey).toBe('cog:' + cur0.word.toLowerCase());

    const hearBtn = host.querySelector('.st-cognate-hear-btn[data-st-read-cognate="1"]');
    expect(hearBtn).toBeTruthy();
    expect(hearBtn.getAttribute('data-st-cognate-audio-key')).toBe(expectedKey);
    played.length = 0;
    hearBtn.click();
    expect(played.length).toBe(1);
    expect(played[0].src).toBe(kokoroBank.vocabApply[expectedKey]);

    // Standalone offline HTML subsets ONLY active cog:* clips, has zero speechSynthesis, and syncs Wave 16 CSS
    const standalone = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'vocab',
      homeLang: 'es',
      words: 'habitat, adapt, shelter, observe',
      seed: 'w16-sa-cog',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(standalone)).toBe(false);
    expect(standalone).toContain('.st-cognate-hear-btn');
    expect(standalone).toContain('.st-math-clue-btn');
    expect(standalone).toContain('.st-sound-wall-open-btn');
    expect(standalone).toContain('.st-sound-wall-tile');

    const m = standalone.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const emb = JSON.parse(m[1]);
    expect(emb.vocabApply).toBeTruthy();
    expect(emb.vocabApply['cog:habitat']).toBe(kokoroBank.vocabApply['cog:habitat']);
    expect(emb.vocabApply['cog:adapt']).toBe(kokoroBank.vocabApply['cog:adapt']);
    expect(emb.vocabApply['cog:observe']).toBe(kokoroBank.vocabApply['cog:observe']);
    const embCogKeys = Object.keys(emb.vocabApply).filter((k) => k.startsWith('cog:'));
    expect(embCogKeys.length).toBeGreaterThanOrEqual(3);
    expect(embCogKeys.length).toBeLessThan(15);

    ctrl.destroy();
  });
});
