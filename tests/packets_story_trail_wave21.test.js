import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 21 — Leg 1 (Interactive Math Fact-Family Explorer + 18 Cheer Milestone Audio Lines)', () => {
  it('builds accurate inverse fact families across +, -, *, /, doubles & zero guards, and renders interactive .st-fact-family on SOLVED math cards only (zero leak)', () => {
    // Addition & subtraction (4 unique equations)
    const addFam = trailEngine.buildFactFamilyInfo('7 + 5');
    expect(addFam).toBeTruthy();
    expect(addFam.kind).toBe('add-sub');
    expect(addFam.nums).toEqual([7, 5, 12]);
    expect(addFam.equations.map((e) => e.text)).toEqual([
      '7 + 5 = 12',
      '5 + 7 = 12',
      '12 - 7 = 5',
      '12 - 5 = 7',
    ]);

    const subFam = trailEngine.buildFactFamilyInfo('12 - 7');
    expect(subFam.kind).toBe('add-sub');
    expect(subFam.nums).toEqual([7, 5, 12]);
    expect(subFam.equations.length).toBe(4);

    // Multiplication & division (4 unique equations)
    const mulFam = trailEngine.buildFactFamilyInfo('3 * 4');
    expect(mulFam.kind).toBe('mul-div');
    expect(mulFam.nums).toEqual([3, 4, 12]);
    expect(mulFam.equations.map((e) => e.text)).toEqual([
      '3 \u00d7 4 = 12',
      '4 \u00d7 3 = 12',
      '12 \u00f7 3 = 4',
      '12 \u00f7 4 = 3',
    ]);

    const divFam = trailEngine.buildFactFamilyInfo('12 / 3');
    expect(divFam.kind).toBe('mul-div');
    expect(divFam.nums).toEqual([3, 4, 12]);
    expect(divFam.equations.length).toBe(4);

    // Doubles deduplicate to 2 equations
    expect(trailEngine.buildFactFamilyInfo('6 + 6').equations.map((e) => e.text)).toEqual(['6 + 6 = 12', '12 - 6 = 6']);
    expect(trailEngine.buildFactFamilyInfo('4 * 4').equations.map((e) => e.text)).toEqual(['4 \u00d7 4 = 16', '16 \u00f7 4 = 4']);

    // Zero factor omits division-by-zero; zero divisor & non-arithmetic return null
    const zeroMul = trailEngine.buildFactFamilyInfo('0 * 5');
    expect(zeroMul.equations.map((e) => e.text)).toEqual(['0 \u00d7 5 = 0', '5 \u00d7 0 = 0', '0 \u00f7 5 = 0']);
    expect(trailEngine.buildFactFamilyInfo('5 / 0')).toBeNull();
    expect(trailEngine.buildFactFamilyInfo('3:30')).toBeNull();
    expect(trailEngine.buildFactFamilyInfo('1/2')).toBeNull();
    expect(trailEngine.buildFactFamilyInfo('ship')).toBeNull();
    expect(trailEngine.buildFactFamilyInfo('__proto__')).toBeNull();

    // Live Math trail: NEVER shown before solving (even after hint), shown interactively AFTER solving
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      initialConfig: {
        subject: 'math',
        words: '7 + 5, 8 + 4, 9 + 6, 6 + 5',
        stop1: 'brook',
        stop2: 'crates',
        stop3: 'lantern',
        seed: 'w21-fact-family-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();

    // Unsolved state (and hint) must NOT expose fact family (zero answer leak!)
    expect(host.querySelector('[data-st-fact-family="1"]')).toBeNull();
    const hintBtn = host.querySelector('[data-st-action="show-hint"]');
    if (hintBtn) hintBtn.click();
    expect(host.querySelector('[data-st-fact-family="1"]')).toBeNull();

    // Solve the trial -> solved card displays .st-fact-family with interactive equation buttons
    const t0 = ctrl.getCurrentRun().scenes[0].trials[0];
    const rightBtn = [...host.querySelectorAll('.st-choice')].find(
      (b) => b.getAttribute('data-st-choice') === t0.target
    );
    expect(rightBtn).toBeTruthy();
    rightBtn.click();

    const ffBox = host.querySelector('.st-fact-family[data-st-fact-family="1"]');
    expect(ffBox).toBeTruthy();
    expect(ffBox.outerHTML).not.toContain('style=');
    const eqBtns = [...ffBox.querySelectorAll('.st-fact-family-eq[data-st-ff-eq]')];
    const noteEl = ffBox.querySelector('.st-fact-family-note[data-st-ff-note="1"]');
    expect(eqBtns.length).toBeGreaterThanOrEqual(2);
    expect(noteEl).toBeTruthy();

    eqBtns[0].click();
    expect(eqBtns[0].getAttribute('aria-pressed')).toBe('true');
    expect(noteEl.textContent).toContain(eqBtns[0].getAttribute('data-st-ff-eq'));

    const lastIdx = eqBtns.length - 1;
    eqBtns[lastIdx].click();
    expect(eqBtns[0].getAttribute('aria-pressed')).toBe('false');
    expect(eqBtns[lastIdx].getAttribute('aria-pressed')).toBe('true');
    expect(noteEl.textContent).toContain(eqBtns[lastIdx].getAttribute('data-st-ff-eq'));
    expect(noteEl.textContent.toLowerCase()).toContain('undo');
  });

  it('exports all 18 CHEER_MILESTONE_AUDIO_LINES cleanly with zero speechSynthesis', () => {
    const expectedKeys = [
      'cheer:unlock:hearth', 'cheer:unlock:porch', 'cheer:unlock:garden',
      'cheer:unlock:library', 'cheer:unlock:attic', 'cheer:unlock:all_rooms',
      'cheer:effort:first_stop', 'cheer:effort:halfway', 'cheer:effort:final_stop',
      'cheer:effort:retry_win', 'cheer:effort:review_bloom', 'cheer:effort:streak',
      'cheer:lang:es', 'cheer:lang:fr', 'cheer:lang:pt',
      'cheer:lang:zh', 'cheer:lang:ar', 'cheer:lang:hi',
    ];
    const cheers = trailEngine.CHEER_MILESTONE_AUDIO_LINES;
    expect(cheers && typeof cheers === 'object').toBe(true);
    expect(Object.keys(cheers).sort()).toEqual(expectedKeys.slice().sort());

    expectedKeys.forEach((k) => {
      const txt = cheers[k];
      expect(typeof txt).toBe('string');
      expect(txt.length).toBeGreaterThan(35);
      expect(/[.!?]$/.test(txt)).toBe(true);
      expect(txt).not.toContain('..');
    });

    // Zero speechSynthesis invariant (M15)
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 21 — Leg 2 (Quick-Study Flip-Card Deck Drawer & Cheer Audio Hooks)', () => {
  it('builds deduplicated phonics/vocab/math cards in buildQuickStudyDeckItems including due Review Garden items', () => {
    const phCards = trailEngine.buildQuickStudyDeckItems(
      { subject: 'phonics', words: ['rabbit', 'ship', 'rabbit'] },
      {
        reviewGarden: [
          { subject: 'math', word: '7 + 5', due: '2020-01-01', stage: 0, title: 'Bridge Facts' },
          { subject: 'vocab', word: 'habitat', def: 'The natural home of a plant or animal.', due: '2020-01-01', stage: 1, title: 'Nature' },
          { subject: 'phonics', word: 'futureword', due: '2099-01-01', stage: 0, title: 'Future' },
        ],
      }
    );
    expect(phCards.map((c) => c.front)).toEqual(['rabbit', 'ship', '7 + 5', 'habitat']);
    expect(phCards[0].back).toContain('rab');
    expect(phCards[0].audioWord).toBe('rabbit');
    expect(phCards[2].kind).toBe('math');
    expect(phCards[2].back).toContain('Fact family:');
    expect(phCards[2].audioWord).toBe('');
    expect(phCards[3].kind).toBe('vocab');
    expect(phCards[3].back).toContain('natural home');
  });

  it('opens Quick Study Cards via [data-st-open-deck="1"], flips, navigates, marks Got it!, and wires Cheer hooks with zero speechSynthesis', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const win = dom.window;
    const doc = win.document;
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      initialConfig: {
        subject: 'vocab',
        homeLang: 'es',
        words: ['habitat', 'evidence', 'observe', 'solid'],
        seed: 'w21-deck-live',
      },
    });

    // 1. Open Study Cards modal
    const openBtn = host.querySelector('.st-deck-open-btn[data-st-open-deck="1"]');
    expect(openBtn).toBeTruthy();
    openBtn.click();

    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    const deck = dlg.querySelector('[data-st-study-deck="1"]');
    expect(deck).toBeTruthy();
    expect(deck.outerHTML).not.toContain('style=');

    const cardEl = deck.querySelector('.st-flip-card[data-st-flip-card="1"]');
    const statusEl = deck.querySelector('.st-flip-status[data-st-flip-status="1"]');
    expect(cardEl.getAttribute('data-st-flipped')).toBe('0');
    expect(cardEl.textContent).toContain('habitat');
    expect(statusEl.textContent).toBe('Card 1 of 4');

    // Flip card via click -> shows back clue/meaning
    cardEl.click();
    expect(cardEl.getAttribute('data-st-flipped')).toBe('1');
    expect(cardEl.textContent.toLowerCase()).toContain('home');

    // Mark Got it! -> updates polite status readout
    const gotBtn = deck.querySelector('[data-st-flip-mark="got"]');
    gotBtn.click();
    expect(gotBtn.getAttribute('aria-pressed')).toBe('true');
    expect(statusEl.textContent).toBe('Card 1 of 4 \u00b7 1 marked Got it');

    // Advance to Card 2 -> resets flipped to 0 and keeps Got it count
    deck.querySelector('[data-st-flip-next="1"]').click();
    expect(cardEl.getAttribute('data-st-flipped')).toBe('0');
    expect(cardEl.textContent).toContain('evidence');
    expect(statusEl.textContent).toBe('Card 2 of 4 \u00b7 1 marked Got it');

    // Keyboard Enter flips Card 2 cleanly
    cardEl.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(cardEl.getAttribute('data-st-flipped')).toBe('1');

    // Close and verify Review Garden Cheer hook
    dlg.querySelector('[data-st-practice="close"]').click();
    host.querySelector('[data-st-action="review-garden"]').click();
    expect(doc.querySelector('dialog[open] [data-st-cheer-hook="cheer:effort:review_bloom"]')).toBeTruthy();

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 21 — Phase 2 (18 Gemini Aoede Cheer Clips in examples.js, Hear cheer Wiring & Standalone Subsetting)', () => {
  it('bundles all 18 cheer:* Aoede clips into packets_story_trail_examples.js (< 8 MiB) matching CHEER_MILESTONE_AUDIO_LINES 100%', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const packPath = path.join(ROOT, 'packets_story_trail_examples.js');
    expect(fs.existsSync(packPath)).toBe(true);
    expect(fs.statSync(packPath).size).toBeLessThan(8 * 1024 * 1024);

    const examplesPack = require(packPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedKeys = Object.keys(trailEngine.CHEER_MILESTONE_AUDIO_LINES || {});
    expect(expectedKeys).toHaveLength(18);
    expect(Object.keys(examplesPack.cheers || {})).toHaveLength(18);
    expect(Object.keys(kokoroBank.cheers || {})).toHaveLength(18);

    expectedKeys.forEach((k) => {
      expect(examplesPack.cheers[k], 'missing examples cheers clip ' + k).toMatch(audioRe);
      expect(kokoroBank.cheers[k], 'missing kokoroBank cheers clip ' + k).toMatch(audioRe);
    });
  });

  it('renders Hear cheer buttons on Review Garden & multilingual Trail Completion card, plays pre-recorded cheer:* Aoede audio, subsets ONLY active cheers in standalone HTML, and syncs Wave 21 CSS', () => {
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
        homeLang: 'es',
        words: ['ship', 'chip'],
        stop1: 'brook',
        stop2: 'crates',
        stop3: 'lantern',
        seed: 'w21-cheer-play',
      },
    });

    // 1. Review Garden header Hear cheer button plays cheer:effort:review_bloom
    host.querySelector('[data-st-action="review-garden"]').click();
    const rgDlg = doc.querySelector('dialog[open]');
    expect(rgDlg).toBeTruthy();
    const rgCheerBtn = rgDlg.querySelector('.st-cheer-hear-btn[data-st-hear-cheer="cheer:effort:review_bloom"]');
    expect(rgCheerBtn).toBeTruthy();
    expect(rgCheerBtn.getAttribute('data-st-cheer-audio-key')).toBe('cheer:effort:review_bloom');
    played.length = 0;
    rgCheerBtn.click();
    expect(played.length).toBe(1);
    expect(played[0].src).toBe(kokoroBank.cheers['cheer:effort:review_bloom']);
    rgDlg.querySelector('[data-st-practice="close"]').click();

    // 2. Complete a short 2-word trail with homeLang:'es' -> Cottage Home trail-done card plays cheer:lang:es
    host.querySelector('[data-st-action="start-trail"]').click();
    let si = 0;
    let ti = 0;
    for (let g = 0; g < 60; g++) {
      if (host.querySelector('[data-st-cheer-slot="trail-done"]')) break;
      const enter = host.querySelector('[data-st-action="enter-stop"]');
      if (enter) { enter.click(); si += 1; ti = 0; continue; }
      const back = host.querySelector('[data-st-action="back-cottage"]');
      if (back) { back.click(); continue; }
      const finish = host.querySelector('[data-st-action="finish-trail"]');
      if (finish) { finish.click(); continue; }
      const next = host.querySelector('[data-st-action="next-trial"]');
      if (next) { next.click(); ti += 1; continue; }
      const cur = ctrl.getCurrentRun().scenes[si]?.trials[ti];
      const right = [...host.querySelectorAll('[data-st-choice]')].find((b) => cur && b.getAttribute('data-st-choice') === cur.target) || host.querySelector('[data-st-choice]');
      if (right) right.click();
      else break;
    }
    const doneCheerBtn = host.querySelector('[data-st-cheer-slot="trail-done"] .st-cheer-hear-btn[data-st-hear-cheer="cheer:lang:es"]');
    expect(doneCheerBtn).toBeTruthy();
    played.length = 0;
    doneCheerBtn.click();
    expect(played.length).toBe(1);
    expect(played[0].src).toBe(kokoroBank.cheers['cheer:lang:es']);

    // 3. Standalone HTML with homeLang:'es' subsets ONLY cheer:effort:final_stop + cheer:lang:es (2 clips, not all 18), zero speechSynthesis, and syncs Wave 21 CSS
    const standalone = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      homeLang: 'es',
      words: 'ship, chip, chin, shin',
      seed: 'w21-sa-cheer',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(standalone)).toBe(false);
    expect(standalone).toContain('.st-fact-family');
    expect(standalone).toContain('.st-flip-card');
    expect(standalone).toContain('.st-deck-open-btn');
    expect(standalone).toContain('.st-cheer-hear-btn');

    const m = standalone.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const emb = JSON.parse(m[1]);
    expect(emb.cheers).toBeTruthy();
    expect(Object.keys(emb.cheers).sort()).toEqual([
      'cheer:effort:final_stop',
      'cheer:lang:es',
    ]);
    expect(emb.cheers['cheer:lang:es']).toBe(kokoroBank.cheers['cheer:lang:es']);

    ctrl.destroy();
  });
});
