import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 19 — Leg 1 (Vocabulary Word Web for All 39 Words + 14 Book Blurb Audio Lines)', () => {
  it('covers 100% of all 39 VOCAB_BY_WORD entries in VOCAB_WORD_WEB and renders interactive .st-word-web in Word Help & Vocab solved cards (zero leak)', () => {
    const all39 = [
      ...(trailEngine.DEFAULT_VOCAB_ENTRIES || []),
      ...(trailEngine.ACADEMIC_VOCAB_ENTRIES || []),
      ...(trailEngine.MORPH_VOCAB_ENTRIES || []),
      ...(trailEngine.ROOT_VOCAB_ENTRIES || []),
    ].map((e) => String(e.word || '').toLowerCase());
    const uniq39 = [...new Set(all39)];
    expect(uniq39.length).toBe(39);

    const webMap = trailEngine.VOCAB_WORD_WEB;
    expect(webMap && typeof webMap === 'object').toBe(true);
    expect(Object.keys(webMap).length).toBe(39);

    uniq39.forEach((w) => {
      const info = trailEngine.getVocabWordWeb(w);
      expect(info, `Missing VOCAB_WORD_WEB entry for ${w}`).toBeTruthy();
      expect(info.word).toBe(w);
      expect(Array.isArray(info.synonyms) && info.synonyms.length >= 1).toBe(true);
      expect(Array.isArray(info.antonyms)).toBe(true);
      expect(Array.isArray(info.related) && info.related.length >= 2).toBe(true);
    });

    // Prototype & normalization safety
    expect(trailEngine.getVocabWordWeb('EVIDENCE').synonyms).toContain('proof');
    expect(trailEngine.getVocabWordWeb('solid').antonyms).toContain('liquid');
    expect(trailEngine.getVocabWordWeb('habitat').antonyms).toEqual([]);
    expect(trailEngine.getVocabWordWeb('unknown_xyz')).toBeNull();
    expect(trailEngine.getVocabWordWeb('__proto__')).toBeNull();

    // 1. Live Enriched Word Help Deep Panel in Listening Room (read20 has "evidence") renders .st-word-web and plays clicked chip
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;
    const played = [];
    const fakeClips = {
      evidence: 'data:audio/mpeg;base64,SUQzAwAAAEVID',
      proof: 'data:audio/mpeg;base64,SUQzAwAAAPROOF',
      facts: 'data:audio/mpeg;base64,SUQzAwAAAFACT',
      guess: 'data:audio/mpeg;base64,SUQzAwAAAGUES',
      clue: 'data:audio/mpeg;base64,SUQzAwAAACLUE',
      home: 'data:audio/mpeg;base64,SUQzAwAAAHOME',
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
        words: ['evidence', 'habitat', 'observe', 'solid'],
        listening: 'read20',
        seed: 'w19-web-wordhelp',
      },
    });
    host.querySelector('[data-st-action="listen-library"]').click();
    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    const r20Card = dlg.querySelector('[data-st-listen-card="read20"]');
    if (r20Card) r20Card.click();

    const whToggle = dlg.querySelector('[data-st-practice="word-help"]');
    expect(whToggle).toBeTruthy();
    whToggle.click();

    const evBtn = dlg.querySelector('[data-st-word-token="evidence"]');
    expect(evBtn).toBeTruthy();
    evBtn.click();

    const deepWeb = dlg.querySelector('.st-word-deep-panel .st-word-web[data-st-word-web="1"]');
    expect(deepWeb).toBeTruthy();
    expect(deepWeb.getAttribute('data-st-web-word')).toBe('evidence');
    expect(deepWeb.outerHTML).not.toContain('style=');
    expect(deepWeb.querySelectorAll('.st-web-group').length).toBe(3);
    const synChip = deepWeb.querySelector('.st-web-chip[data-st-web-kind="syn"][data-st-web-term="proof"]');
    const antChip = deepWeb.querySelector('.st-web-chip[data-st-web-kind="ant"][data-st-web-term="guess"]');
    const relChip = deepWeb.querySelector('.st-web-chip[data-st-web-kind="rel"][data-st-web-term="clue"]');
    expect(synChip && antChip && relChip).toBeTruthy();

    synChip.click();
    expect(played[played.length - 1]).toBe(fakeClips.proof);

    // 2. Live Vocab trail: NEVER renders .st-word-web before solving (zero leak), renders on solved scaffold
    const domV = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const winV = domV.window;
    const hostV = winV.document.getElementById('host');
    const playedV = [];
    winV.AlloPacketStoryTrailVoices = {
      words: {
        home: fakeClips.home,
        proof: fakeClips.proof,
        watch: 'data:audio/mpeg;base64,SUQzAwAAAWATC',
        firm: 'data:audio/mpeg;base64,SUQzAwAAAFIRM',
      },
      letters: {},
      phonemes: {},
      cues: {},
    };
    winV.Audio = class FakeAudioV {
      constructor(src) {
        this.src = src;
        this.playbackRate = 1;
      }
      play() {
        playedV.push(this.src);
        if (typeof this.onended === 'function') this.onended();
        return Promise.resolve();
      }
      pause() {}
    };

    const ctrlV = trailEngine.mountStoryTrail(hostV, {
      offlineStudent: true,
      initialConfig: {
        subject: 'vocab',
        words: ['habitat', 'evidence', 'observe', 'solid'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w19-vocab-solved-web',
      },
    });
    hostV.querySelector('[data-st-action="start-trail"]').click();
    // Unsolved state (and hint) must NOT show .st-word-web
    expect(hostV.querySelector('[data-st-word-web="1"]')).toBeNull();
    const hintBtn = hostV.querySelector('[data-st-action="show-hint"]');
    if (hintBtn) hintBtn.click();
    expect(hostV.querySelector('[data-st-word-web="1"]')).toBeNull();

    // Solve vocab trial -> solved scaffold shows .st-word-web with clickable chips
    const t0 = ctrlV.getCurrentRun().scenes[0].trials[0];
    const rightBtn = [...hostV.querySelectorAll('.st-choice')].find(
      (b) => b.getAttribute('data-st-choice') === t0.target
    );
    expect(rightBtn).toBeTruthy();
    rightBtn.click();

    const solvedWeb = hostV.querySelector('[data-st-vocab-scaffold="solved"] .st-word-web[data-st-word-web="1"]');
    expect(solvedWeb).toBeTruthy();
    expect(solvedWeb.getAttribute('data-st-web-word')).toBe(t0.word.toLowerCase());
    expect(solvedWeb.outerHTML).not.toContain('style=');
    const firstSyn = solvedWeb.querySelector('.st-web-chip[data-st-web-kind="syn"]');
    expect(firstSyn).toBeTruthy();
    firstSyn.click();
    const firstTerm = firstSyn.getAttribute('data-st-web-term');
    if (winV.AlloPacketStoryTrailVoices.words[firstTerm]) {
      expect(playedV[playedV.length - 1]).toBe(winV.AlloPacketStoryTrailVoices.words[firstTerm]);
    }
  });

  it('exports all 14 BOOK_BLURB_AUDIO_LINES matching getNextShelfStory catalog and getBookBlurbAudioKey with zero speechSynthesis', () => {
    const expectedKeys = [
      'blurb:sound:pup', 'blurb:sound:kite', 'blurb:sound:chick', 'blurb:sound:stage',
      'blurb:sound:train', 'blurb:sound:bay', 'blurb:sound:camp', 'blurb:sound:parade',
      'blurb:book:oren', 'blurb:book:mina', 'blurb:book:bram',
      'blurb:book:tessa', 'blurb:book:linden', 'blurb:book:cora',
    ];
    const blurbs = trailEngine.BOOK_BLURB_AUDIO_LINES;
    expect(blurbs && typeof blurbs === 'object').toBe(true);
    expect(Object.keys(blurbs).sort()).toEqual(expectedKeys.slice().sort());

    expectedKeys.forEach((k) => {
      const txt = blurbs[k];
      expect(typeof txt).toBe('string');
      expect(txt.length).toBeGreaterThan(40);
      expect(/[.!?]$/.test(txt)).toBe(true);
      expect(txt).not.toContain('..');
      const shortKey = k.slice('blurb:'.length);
      expect(trailEngine.getBookBlurbAudioKey(shortKey)).toBe(k);
      expect(trailEngine.getBookBlurbAudioKey(k)).toBe(k);
    });

    expect(trailEngine.getBookBlurbAudioKey('BOOK:OREN')).toBe('blurb:book:oren');
    expect(trailEngine.getBookBlurbAudioKey('sound:nonexistent')).toBe('');
    expect(trailEngine.getBookBlurbAudioKey('__proto__')).toBe('');

    // Verify zero speechSynthesis invariant (M15)
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 19 — Leg 2 (Cozy 3-Step Stretch & Eye-Rest Break Helper & Bookshelf Preview Hooks)', () => {
  it('exports STRETCH_BREAK_STEPS, steps through all 3 sensory reset steps inside Display & pace, and wires Bookshelf blurb hooks', () => {
    expect(Array.isArray(trailEngine.STRETCH_BREAK_STEPS)).toBe(true);
    expect(trailEngine.STRETCH_BREAK_STEPS.length).toBe(3);
    expect(trailEngine.STRETCH_BREAK_STEPS[0]).toContain('Rest your eyes');
    expect(trailEngine.STRETCH_BREAK_STEPS[1]).toContain('Roll your shoulders');
    expect(trailEngine.STRETCH_BREAK_STEPS[2]).toContain('Shake out your hands');

    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w19-stretch-live' },
    });

    const stretchBtn = host.querySelector('.st-stretch-btn[data-st-stretch-break="1"]');
    const stretchCard = host.querySelector('.st-stretch-card[data-st-stretch-card="1"]');
    const stepLabel = host.querySelector('[data-st-stretch-step-label="1"]');
    const stepEl = host.querySelector('.st-stretch-step[data-st-stretch-step="1"]');
    const nextBtn = host.querySelector('[data-st-stretch-next="1"]');
    const closeBtn = host.querySelector('[data-st-stretch-close="1"]');
    expect(stretchBtn && stretchCard && stepLabel && stepEl && nextBtn && closeBtn).toBeTruthy();
    expect(stretchBtn.getAttribute('aria-expanded')).toBe('false');
    expect(stretchCard.hidden).toBe(true);
    expect(stretchCard.outerHTML).not.toContain('style=');

    // Open -> Step 1 of 3
    stretchBtn.click();
    expect(stretchBtn.getAttribute('aria-expanded')).toBe('true');
    expect(stretchCard.hidden).toBe(false);
    expect(stepLabel.textContent).toBe('Step 1 of 3');
    expect(stepEl.textContent).toBe(trailEngine.STRETCH_BREAK_STEPS[0]);

    // Step 2 of 3
    nextBtn.click();
    expect(stepLabel.textContent).toBe('Step 2 of 3');
    expect(stepEl.textContent).toBe(trailEngine.STRETCH_BREAK_STEPS[1]);

    // Step 3 of 3
    nextBtn.click();
    expect(stepLabel.textContent).toBe('Step 3 of 3');
    expect(stepEl.textContent).toBe(trailEngine.STRETCH_BREAK_STEPS[2]);

    // Done -> Ready to continue!
    nextBtn.click();
    expect(stepLabel.textContent).toBe('Ready to continue!');
    expect(nextBtn.hidden).toBe(true);

    // Close -> collapses cleanly
    closeBtn.click();
    expect(stretchBtn.getAttribute('aria-expanded')).toBe('false');
    expect(stretchCard.hidden).toBe(true);

    // Bookshelf & Next-Story preview hooks are attached cleanly (non-nested)
    const nextCard = host.querySelector('.st-next-story-card[data-st-next-story="1"]');
    expect(nextCard.getAttribute('data-st-blurb-hook')).toBe('sound:pup');

    host.querySelector('[data-st-action="bookshelf"]').click();
    const bookDlg = doc.querySelector('dialog[open]');
    expect(bookDlg.querySelectorAll('[data-st-cover-slot^="book:"][data-st-blurb-hook^="book:"]').length).toBe(6);
    bookDlg.querySelector('[data-st-practice="close"]').click();

    host.querySelector('[data-st-action="sound-stories"]').click();
    const soundDlg = doc.querySelector('dialog[open]');
    expect(soundDlg.querySelectorAll('[data-st-cover-slot^="sound:"][data-st-blurb-hook^="sound:"]').length).toBe(8);

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 19 — Phase 2 (14 Gemini Aoede Book Blurb Clips in listening_ext.js, Hear preview & Standalone Subsetting)', () => {
  it('bundles all 14 blurb:* Aoede clips into packets_story_trail_listening_ext.js (< 8 MiB) matching BOOK_BLURB_AUDIO_LINES 100%', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const packPath = path.join(ROOT, 'packets_story_trail_listening_ext.js');
    expect(fs.existsSync(packPath)).toBe(true);
    expect(fs.statSync(packPath).size).toBeLessThan(8 * 1024 * 1024);

    const extPack = require(packPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedKeys = Object.keys(trailEngine.BOOK_BLURB_AUDIO_LINES || {});
    expect(expectedKeys).toHaveLength(14);
    expect(Object.keys(extPack.bookBlurbs || {})).toHaveLength(14);
    expect(Object.keys(kokoroBank.bookBlurbs || {})).toHaveLength(14);

    expectedKeys.forEach((k) => {
      expect(extPack.bookBlurbs[k], 'missing listening_ext bookBlurbs clip ' + k).toMatch(audioRe);
      expect(kokoroBank.bookBlurbs[k], 'missing kokoroBank bookBlurbs clip ' + k).toMatch(audioRe);
    });
  });

  it('renders Hear preview buttons on Cottage Home & Bookshelf shelves, plays pre-recorded blurb:* Aoede audio, subsets ONLY exported stories in standalone HTML, and syncs Wave 19 CSS', () => {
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
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w19-blurb-play' },
    });

    // 1. Cottage Home "Up Next" card renders Hear preview for sound:pup
    const homeBlurbBtn = host.querySelector('.st-next-story-card .st-blurb-hear-btn[data-st-hear-blurb="sound:pup"]');
    expect(homeBlurbBtn).toBeTruthy();
    expect(homeBlurbBtn.getAttribute('data-st-blurb-audio-key')).toBe('blurb:sound:pup');
    played.length = 0;
    homeBlurbBtn.click();
    expect(played.length).toBe(1);
    expect(played[0].src).toBe(kokoroBank.bookBlurbs['blurb:sound:pup']);

    // 2. Village Storybooks shelf renders 6 non-nested Hear preview buttons and plays blurb:book:cora
    host.querySelector('[data-st-action="bookshelf"]').click();
    const bookDlg = doc.querySelector('dialog[open]');
    expect(bookDlg.querySelectorAll('.st-blurb-hear-btn[data-st-hear-blurb^="book:"]').length).toBe(6);
    const coraBlurbBtn = bookDlg.querySelector('.st-blurb-hear-btn[data-st-hear-blurb="book:cora"]');
    expect(coraBlurbBtn).toBeTruthy();
    played.length = 0;
    coraBlurbBtn.click();
    expect(played.length).toBe(1);
    expect(played[0].src).toBe(kokoroBank.bookBlurbs['blurb:book:cora']);
    bookDlg.querySelector('[data-st-practice="close"]').click();

    // 3. Sound Stories shelf renders 8 non-nested Hear preview buttons and plays blurb:sound:chick
    host.querySelector('[data-st-action="sound-stories"]').click();
    const soundDlg = doc.querySelector('dialog[open]');
    expect(soundDlg.querySelectorAll('.st-blurb-hear-btn[data-st-hear-blurb^="sound:"]').length).toBe(8);
    const chickBlurbBtn = soundDlg.querySelector('.st-blurb-hear-btn[data-st-hear-blurb="sound:chick"]');
    expect(chickBlurbBtn).toBeTruthy();
    played.length = 0;
    chickBlurbBtn.click();
    expect(played.length).toBe(1);
    expect(played[0].src).toBe(kokoroBank.bookBlurbs['blurb:sound:chick']);
    soundDlg.querySelector('[data-st-practice="close"]').click();

    // 4. Standalone HTML for story:'cora', soundBook:'chick' subsets ONLY those 2 blurbs (not all 14), zero speechSynthesis, and syncs Wave 19 CSS
    const standalone = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      story: 'cora',
      soundBook: 'chick',
      words: 'ship, chip, chin, shin',
      seed: 'w19-sa-blurb',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(standalone)).toBe(false);
    expect(standalone).toContain('.st-word-web');
    expect(standalone).toContain('.st-web-chip');
    expect(standalone).toContain('.st-blurb-hear-btn');
    expect(standalone).toContain('.st-stretch-btn');
    expect(standalone).toContain('.st-stretch-card');

    const m = standalone.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const emb = JSON.parse(m[1]);
    expect(emb.bookBlurbs).toBeTruthy();
    expect(Object.keys(emb.bookBlurbs).sort()).toEqual(['blurb:book:cora', 'blurb:sound:chick']);
    expect(emb.bookBlurbs['blurb:book:cora']).toBe(kokoroBank.bookBlurbs['blurb:book:cora']);
    expect(emb.bookBlurbs['blurb:sound:chick']).toBe(kokoroBank.bookBlurbs['blurb:sound:chick']);

    ctrl.destroy();
  });
});
