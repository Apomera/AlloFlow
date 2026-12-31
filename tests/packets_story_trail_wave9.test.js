import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 9 — Leg 1 (Interactive Division Trays, Fraction Strip Counter & WORD_CLUES Audio Keys)', () => {
  it('groups division trays as keyboard/click equal-sharing buttons with zero answer leak on empty retry and M68 parity', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;

    // Empty retry division trays: zero quotient leak, zero inline style, M68 aria-label intact
    const retryEvents = [];
    const retrySvg = trailEngine.buildMathVisualSvg(doc, '12 ÷ 3', 'retry', {
      onTrayActivate: (idx, note, total) => retryEvents.push({ idx, note, total }),
    });
    expect(retrySvg).toBeTruthy();
    expect(retrySvg.getAttribute('aria-label')).toBe('Empty trays ready to share 12 into 3 equal groups');
    expect(retrySvg.outerHTML).not.toContain('style=');
    expect(retrySvg.querySelectorAll('[data-st-math-dot="1"]').length).toBe(0);

    const retryTrays = [...retrySvg.querySelectorAll('g.st-div-tray[data-st-div-tray]')];
    expect(retryTrays.length).toBe(3);
    expect(retryTrays[0].getAttribute('role')).toBe('button');
    expect(retryTrays[0].getAttribute('tabindex')).toBe('0');
    retryTrays[0].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(retryTrays.map((el) => el.getAttribute('data-st-tray-active'))).toEqual(['1', '0', '0']);
    expect(retrySvg.getAttribute('data-st-tray-note')).toBe('Tray 1 of 3 ready to share');
    expect(retrySvg.getAttribute('data-st-tray-note')).not.toMatch(/\b4\b/);
    expect(retryEvents[0]).toEqual({ idx: 0, note: 'Tray 1 of 3 ready to share', total: 0 });

    // Solved division trays: running shared dot count on click / Enter / Space
    const solvedEvents = [];
    const solvedSvg = trailEngine.buildMathVisualSvg(doc, '12 ÷ 3', 'solved', {
      onTrayActivate: (idx, note, total) => solvedEvents.push({ idx, note, total }),
    });
    expect(solvedSvg.getAttribute('aria-label')).toBe('Equal trays showing 12 shared into 3 groups of 4');
    expect(solvedSvg.outerHTML).not.toContain('style=');
    const solvedTrays = [...solvedSvg.querySelectorAll('g.st-div-tray[data-st-div-tray]')];
    expect(solvedTrays.length).toBe(3);

    solvedTrays[0].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(solvedTrays.map((el) => el.getAttribute('data-st-tray-active'))).toEqual(['1', '0', '0']);
    expect(solvedEvents[0]).toEqual({ idx: 0, note: '1 tray: 4 dots', total: 4 });

    solvedTrays[1].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(solvedTrays.map((el) => el.getAttribute('data-st-tray-active'))).toEqual(['1', '1', '0']);
    expect(solvedEvents[1]).toEqual({ idx: 1, note: '2 trays: 8 dots', total: 8 });

    solvedTrays[2].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(solvedTrays.map((el) => el.getAttribute('data-st-tray-active'))).toEqual(['1', '1', '1']);
    expect(solvedEvents[2]).toEqual({ idx: 2, note: '3 trays: 12 dots', total: 12 });

    // Singular 7 ÷ 1 M68 parity & math_missing never renders trays
    const oneTray = trailEngine.buildMathVisualSvg(doc, '7 ÷ 1', 'retry');
    expect(oneTray.getAttribute('aria-label')).toBe('Empty trays ready to share 7 into 1 equal group');
    const missingDiv = trailEngine.buildMathVisualSvg(doc, '12 ÷ 3', 'missing');
    expect(missingDiv.getAttribute('data-st-math-kind')).toBe('missing-balance');
    expect(missingDiv.querySelectorAll('[data-st-div-tray]').length).toBe(0);

    // Live trail Hint on division: dealing 1 dot/tray then clicking tray 1 updates live counter
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'math',
        words: '12 ÷ 3, 15 ÷ 3, 18 ÷ 3, 9 ÷ 3',
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w9-div-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();
    host.querySelector('[data-st-action="show-hint"]').click();
    const shareBtn = host.querySelector('.st-feedback-boxes [data-st-share="1"]');
    expect(shareBtn).toBeTruthy();
    shareBtn.click();
    const liveTray1 = host.querySelector('.st-feedback-boxes [data-st-div-tray="1"]');
    expect(liveTray1).toBeTruthy();
    liveTray1.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(host.querySelector('.st-feedback-boxes [data-st-math-counter="1"]').textContent).toBe('2 trays: 2 dots');
  });

  it('makes fractionBoard strip parts clickable/keyboard-accessible with live non-leaking counter', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host = dom.window.document.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'math',
        words: ['1/2', '2/4', '3/4', '2/3'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w9-frac-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();

    const board = host.querySelector('[data-st-fraction-board="build"]');
    expect(board).toBeTruthy();
    const parts = [...board.querySelectorAll('.st-frac-part[data-st-frac-part]')];
    expect(parts.length).toBeGreaterThanOrEqual(2);
    expect(parts[0].getAttribute('role')).toBe('button');
    expect(parts[0].getAttribute('tabindex')).toBe('0');
    expect(parts[0].getAttribute('data-st-frac-counted')).toBe('0');
    expect(board.outerHTML).not.toContain('style=');

    const counter = board.querySelector('.st-frac-counter[data-st-frac-counter="1"]');
    expect(counter).toBeTruthy();
    expect(counter.textContent).toBe('Tap strip parts to count');

    parts[0].click();
    expect(parts[0].getAttribute('data-st-frac-counted')).toBe('1');
    expect(counter.textContent).toBe('1 part counted');

    parts[1].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(parts[1].getAttribute('data-st-frac-counted')).toBe('1');
    expect(counter.textContent).toBe(`2 of ${parts.length} parts counted`);
    expect(counter.textContent).not.toContain('=');

    parts[0].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(parts[0].getAttribute('data-st-frac-counted')).toBe('0');
    expect(counter.textContent).toBe('1 part counted');
  });

  it('exports deterministic WORD_CLUES_AUDIO_LINES (rd:<word>) and getWordClueAudioKey with zero speechSynthesis tokens', () => {
    const map = trailEngine.WORD_CLUES_AUDIO_LINES;
    expect(map && typeof map === 'object').toBe(true);
    const keys = Object.keys(map);
    expect(keys.length).toBe(314);
    keys.forEach((k) => {
      expect(k.startsWith('rd:')).toBe(true);
      expect(map[k].startsWith('Riddle: ')).toBe(true);
      expect(/[.!?]$/.test(map[k])).toBe(true);
      const word = k.slice(3);
      expect(trailEngine.getWordClueAudioKey(word)).toBe(k);
    });
    expect(trailEngine.getWordClueAudioKey('SHIP')).toBe('rd:ship');
    expect(trailEngine.getWordClueAudioKey('not_a_clue_word')).toBe('');
    expect(trailEngine.getWordClueAudioKey('__proto__')).toBe('');

    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 9 — Leg 2 ("Up Next on Your Bookshelf" Quick-Launch Card)', () => {
  it('computes curated shelf progression in getNextShelfStory across all 8 sound stories and 6 village books', () => {
    const soundIds = Object.keys(trailEngine.SOUND_STORIES);
    const bookIds = trailEngine.VILLAGE_VISITORS.map((v) => v.id);
    expect(soundIds.length).toBe(8);
    expect(bookIds.length).toBe(6);

    const first = trailEngine.getNextShelfStory({});
    expect(first.kind).toBe('sound');
    expect(first.id).toBe(soundIds[0]);
    expect(first.title).toBe(trailEngine.SOUND_STORIES[soundIds[0]].title);
    expect(first.doneCount).toBe(0);
    expect(first.totalCount).toBe(14);

    // Complete all 8 sound stories -> recommends first village storybook
    const afterSounds = trailEngine.getNextShelfStory({
      completedStories: soundIds.map((id) => `sound:${id}`),
    });
    expect(afterSounds.kind).toBe('book');
    expect(afterSounds.id).toBe(bookIds[0]);
    expect(afterSounds.doneCount).toBe(8);
    expect(afterSounds.totalCount).toBe(14);

    // Complete all 14 -> returns complete celebration state
    const allDone = trailEngine.getNextShelfStory({
      completedStories: [
        ...soundIds.map((id) => `sound:${id}`),
        ...bookIds.map((id) => `book:${id}`),
      ],
    });
    expect(allDone.kind).toBe('complete');
    expect(allDone.id).toBe('');
    expect(allDone.doneCount).toBe(14);
    expect(allDone.totalCount).toBe(14);
  });

  it('mounts .st-next-story-card on Cottage Home and launches the exact next Sound Story or Storybook directly', () => {
    // 1. Fresh cottage -> launches first Sound Story ("pup")
    const dom1 = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host1 = dom1.window.document.getElementById('host');
    trailEngine.mountStoryTrail(host1, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w9-shelf-1' },
    });
    const card1 = host1.querySelector('.st-next-story-card[data-st-next-story="1"]');
    expect(card1).toBeTruthy();
    expect(card1.getAttribute('data-st-next-story-kind')).toBe('sound');
    expect(card1.getAttribute('data-st-next-story-id')).toBe('pup');
    expect(card1.textContent).toContain('0 / 14 stories read');
    const btn1 = card1.querySelector('[data-st-open-next-story="1"]');
    expect(btn1).toBeTruthy();
    btn1.click();
    const dlg1 = dom1.window.document.querySelector('dialog[open]');
    expect(dlg1).toBeTruthy();
    expect(dlg1.classList.contains('st-sound-reader')).toBe(true);
    expect(dlg1.textContent).toContain(trailEngine.SOUND_STORIES.pup.title);

    // 2. All 8 sound stories completed -> launches first Village Storybook ("oren")
    const soundIds = Object.keys(trailEngine.SOUND_STORIES);
    const dom2 = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    dom2.window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      version: 1,
      day: 4,
      completedStories: soundIds.map((id) => `sound:${id}`),
    }));
    const host2 = dom2.window.document.getElementById('host');
    trailEngine.mountStoryTrail(host2, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w9-shelf-2' },
    });
    const card2 = host2.querySelector('.st-next-story-card[data-st-next-story="1"]');
    expect(card2).toBeTruthy();
    expect(card2.getAttribute('data-st-next-story-kind')).toBe('book');
    expect(card2.getAttribute('data-st-next-story-id')).toBe('oren');
    expect(card2.textContent).toContain('8 / 14 stories read');
    card2.querySelector('[data-st-open-next-story="1"]').click();
    const dlg2 = dom2.window.document.querySelector('dialog[open]');
    expect(dlg2).toBeTruthy();
    expect(dlg2.getAttribute('data-st-phase')).toBe('story');

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 9 — Phase 2 (314 Gemini Aoede Riddles Pack, Hear riddle Button & Standalone Subsetting)', () => {
  it('emits packets_story_trail_riddles.js (< 8 MiB) with all 314 WORD_CLUES Aoede clips and registers riddles in lessonRecordings', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const packPath = path.join(ROOT, 'packets_story_trail_riddles.js');
    expect(fs.existsSync(packPath)).toBe(true);
    expect(fs.statSync(packPath).size).toBeLessThan(8 * 1024 * 1024);

    const riddlesPack = require(packPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedKeys = Object.keys(trailEngine.WORD_CLUES_AUDIO_LINES || {});
    expect(expectedKeys).toHaveLength(314);
    expect(Object.keys(riddlesPack.riddles || {})).toHaveLength(314);
    expect(Object.keys(kokoroBank.riddles || {})).toHaveLength(314);

    expectedKeys.forEach((k) => {
      expect(kokoroBank.riddles[k], 'missing riddle clip ' + k).toMatch(audioRe);
    });

    const phonicsRecs = trailEngine.lessonRecordings({ subject: 'phonics', words: 'ship, frog, cloud, train', seed: 'w9-rec-p' });
    expect(phonicsRecs.sections).toContain('riddles');
    const mathRecs = trailEngine.lessonRecordings({ subject: 'math', words: '3 x 4, 12 / 3', seed: 'w9-rec-m' });
    expect(mathRecs.sections).not.toContain('riddles');
  });

  it('shows Hear riddle on WORD_CLUES riddle trials playing pre-recorded Aoede clips, and subsets ONLY active riddle clips in standalone HTML with synced Wave 9 CSS', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const { window } = dom;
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

    // Pick words in WORD_CLUES without 1-sound neighbors so Stop 1 Brook uses WORD_CLUES riddles
    const riddleWords = ['sunflower', 'butterfly', 'elephant', 'mountain'];
    const host = window.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: riddleWords,
        stop1: 'brook',
        stop2: 'crates',
        stop3: 'lantern',
        seed: 'w9-rd-check',
      },
    });

    host.querySelector('[data-st-action="start-trail"]').click();
    const curTrial = ctrl.getCurrentRun().scenes[0].trials[0];
    expect(curTrial.soundBlendFallback).toBe(true);
    expect(curTrial.prompt).toMatch(/^Riddle:/i);

    const riddleBtn = host.querySelector('[data-st-read-riddle="1"]');
    expect(riddleBtn).toBeTruthy();
    expect(riddleBtn.textContent).toBe('Hear riddle');
    const expectedKey = trailEngine.getWordClueAudioKey(curTrial.word);
    expect(expectedKey).toBe('rd:' + curTrial.word);

    played.length = 0;
    riddleBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.riddles[expectedKey]);

    // Standalone offline HTML subsets ONLY active riddle clips for riddle lessons, 0 for math, plus synced Wave 9 CSS
    const saRiddle = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      words: riddleWords.join(', '),
      stop1: 'brook',
      stop2: 'crates',
      stop3: 'lantern',
      seed: 'w9-rd-check',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(saRiddle)).toBe(false);
    expect(saRiddle).toContain('.st-div-tray');
    expect(saRiddle).toContain('.st-frac-part');
    expect(saRiddle).toContain('.st-next-story-card');

    const mr = saRiddle.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(mr).toBeTruthy();
    const embR = JSON.parse(mr[1]);
    expect(embR.riddles).toBeTruthy();
    expect(embR.riddles[expectedKey]).toBe(kokoroBank.riddles[expectedKey]);
    expect(Object.keys(embR.riddles).length).toBeLessThanOrEqual(riddleWords.length);
    expect(embR.riddles['rd:basket']).toBeUndefined();

    const saMath = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'math',
      words: '3 x 4, 12 / 3',
      seed: 'w9-sa-math',
    });
    const mm = saMath.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(mm).toBeTruthy();
    const embM = JSON.parse(mm[1]);
    expect(embM.riddles).toBeUndefined();

    ctrl.destroy();
  });
});
