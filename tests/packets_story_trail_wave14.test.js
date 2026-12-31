import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 14 — Leg 1 (Interactive Morphology Explorer, Sound-Box Slide & Blend & Badge/Goal Audio Contract)', () => {
  it('defines MORPHEME_GLOSSES for all morph/root vocab parts and renders interactive .st-morph-chip explorer', () => {
    const glosses = trailEngine.MORPHEME_GLOSSES;
    expect(glosses && typeof glosses === 'object').toBe(true);

    // Every morpheme part across MORPH_VOCAB_ENTRIES & ROOT_VOCAB_ENTRIES has a clear gloss
    const allEntries = (trailEngine.MORPH_VOCAB_ENTRIES || []).concat(trailEngine.ROOT_VOCAB_ENTRIES || []);
    allEntries.forEach((entry) => {
      if (Array.isArray(entry.parts)) {
        entry.parts.forEach((part) => {
          const g = trailEngine.lookupMorphemeGloss(part);
          expect(g.length).toBeGreaterThan(8);
        });
      }
    });
    expect(trailEngine.lookupMorphemeGloss('un-')).toContain('not');
    expect(trailEngine.lookupMorphemeGloss('-ful')).toContain('full of');
    expect(trailEngine.lookupMorphemeGloss('port')).toContain('carry');
    expect(trailEngine.lookupMorphemeGloss('__proto__')).toBe('');

    // Interactive buildInteractiveMorphPartsEl toggles .st-morph-meaning cleanly via click & Enter
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const selected = [];
    const el = trailEngine.buildInteractiveMorphPartsEl(doc, ['un-', 'happy'], {
      onSelect: (part, gloss) => selected.push({ part, gloss }),
    });
    expect(el).toBeTruthy();
    expect(el.outerHTML).not.toContain('style=');

    const chips = [...el.querySelectorAll('.st-morph-chip[data-st-morph-part]')];
    expect(chips.map((c) => c.getAttribute('data-st-morph-part'))).toEqual(['un-', 'happy']);
    const meaning = el.querySelector('.st-morph-meaning[data-st-morph-meaning="1"]');
    expect(meaning).toBeTruthy();
    expect(meaning.hidden).toBe(true);

    chips[0].click();
    expect(chips[0].getAttribute('aria-pressed')).toBe('true');
    expect(meaning.hidden).toBe(false);
    expect(meaning.textContent).toContain('un- means not');
    expect(selected[0].part).toBe('un-');

    chips[1].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(chips[0].getAttribute('aria-pressed')).toBe('false');
    expect(chips[1].getAttribute('aria-pressed')).toBe('true');
    expect(meaning.textContent).toContain('happy is the base word');

    // Clicking active chip again collapses meaning cleanly
    chips[1].click();
    expect(chips[1].getAttribute('aria-pressed')).toBe('false');
    expect(meaning.hidden).toBe(true);

    // Live vocab solved scaffold renders clickable .st-morph-chip explorer
    const host = doc.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      initialConfig: {
        subject: 'vocab',
        words: ['unhappy', 'careful', 'hopeless', 'preview'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w14-morph-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();
    const cur0 = ctrl.getCurrentRun().scenes[0].trials[0];
    const right0 = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === cur0.target) || host.querySelector('[data-st-choice]');
    right0.click();
    const liveChip = host.querySelector('[data-st-morph-parts="1"] .st-morph-chip');
    expect(liveChip).toBeTruthy();
    liveChip.click();
    const liveMeaning = host.querySelector('[data-st-morph-parts="1"] [data-st-morph-meaning="1"]');
    expect(liveMeaning && !liveMeaning.hidden && liveMeaning.textContent.length > 5).toBe(true);
  });

  it('adds Slide & blend button inside buildSoundBoxesEl sweeping data-st-box-active left-to-right', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host = dom.window.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      offlineStudent: true,
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w14-slide-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();
    const cur0 = ctrl.getCurrentRun().scenes[0].trials[0];
    const right0 = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === cur0.target) || host.querySelector('[data-st-choice]');
    right0.click();

    const boxWrap = host.querySelector('[data-st-sound-box="solved"]');
    expect(boxWrap).toBeTruthy();
    expect(boxWrap.outerHTML).not.toContain('style=');
    const slideBtn = boxWrap.querySelector('.st-slide-blend-btn[data-st-slide-blend="1"]');
    expect(slideBtn).toBeTruthy();
    const tiles = [...boxWrap.querySelectorAll('[data-st-phoneme-tile]')];
    expect(tiles.length).toBeGreaterThanOrEqual(2);

    // Normal click activates box 0 synchronously while sweeping
    slideBtn.click();
    expect(tiles[0].getAttribute('data-st-box-active')).toBe('1');

    // Calm / reduced-motion highlights all boxes immediately
    ctrl.setUdlPrefs({ calm: true });
    const boxWrapCalm = host.querySelector('[data-st-sound-box="solved"]');
    const slideBtnCalm = boxWrapCalm.querySelector('[data-st-slide-blend="1"]');
    const tilesCalm = [...boxWrapCalm.querySelectorAll('[data-st-phoneme-tile]')];
    slideBtnCalm.click();
    expect(tilesCalm.every((t) => t.getAttribute('data-st-box-active') === '1')).toBe(true);
    expect(boxWrapCalm.getAttribute('data-st-slide-state')).toBe('blended');
  });

  it('exports all 30 BADGE_GOAL_AUDIO_LINES (26 badge:* + 4 goal:*) with clean punctuation and zero speechSynthesis tokens', () => {
    const map = trailEngine.BADGE_GOAL_AUDIO_LINES;
    expect(map && typeof map === 'object').toBe(true);
    const keys = Object.keys(map);
    expect(keys.length).toBe(30);

    const badgeKeys = keys.filter((k) => k.startsWith('badge:'));
    const goalKeys = keys.filter((k) => k.startsWith('goal:'));
    expect(badgeKeys.length).toBe(26);
    expect(goalKeys.length).toBe(4);

    trailEngine.STORY_BADGES.forEach((b) => {
      const k = `badge:${b.id}`;
      expect(map[k]).toBeTruthy();
      expect(map[k]).toContain(`${b.label} badge!`);
      expect(map[k]).not.toContain('..');
      expect(/[.!?]$/.test(map[k])).toBe(true);
    });
    trailEngine.TRAIL_GOALS.forEach((g) => {
      const k = `goal:${g.id}`;
      expect(map[k]).toBeTruthy();
      expect(map[k]).toContain(g.label);
      expect(map[k]).not.toContain('..');
      expect(/[.!?]$/.test(map[k])).toBe(true);
    });

    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 14 — Leg 2 (Cottage Next-Badge Milestone Progress Tracker)', () => {
  it('ranks closest unearned STORY_BADGES in getNextBadgeMilestones with deterministic tie-breaking and all-earned completion', () => {
    const fresh = trailEngine.getNextBadgeMilestones({});
    expect(fresh.earnedCount).toBe(0);
    expect(fresh.totalCount).toBe(26);
    expect(fresh.next.length).toBe(2);
    fresh.next.forEach((m) => {
      expect(typeof m.id).toBe('string');
      expect(typeof m.label).toBe('string');
      expect(typeof m.desc).toBe('string');
      expect(typeof m.done).toBe('number');
      expect(typeof m.total).toBe('number');
      expect(typeof m.pct).toBe('number');
    });

    const top4 = trailEngine.getNextBadgeMilestones({}, 4);
    expect(top4.next.length).toBe(4);

    // Partial progress: 2/3 errands (67%), 2/3 smooth stars (67%), 1/2 subjects (50%), 1/2 seasons (50%) -> descending + catalog tie-break
    const partial = trailEngine.getNextBadgeMilestones({
      log: [
        { day: 1, title: 'Walk 1', subject: 'phonics' },
        { day: 2, title: 'Walk 2', subject: 'phonics' },
      ],
      smoothStars: { 'book:oren': 1, 'book:mina': 1 },
      seasonsSeen: ['spring'],
    }, 4);
    expect(partial.totalCount).toBe(26);
    expect(partial.next.map((m) => m.id)).toEqual(['story-keeper', 'smooth-reader', 'subject-explorer', 'four-season-explorer']);
    expect(partial.next[0]).toMatchObject({ id: 'story-keeper', done: 2, total: 3, pct: 67 });
    expect(partial.next[1]).toMatchObject({ id: 'smooth-reader', done: 2, total: 3, pct: 67 });
    expect(partial.next[2]).toMatchObject({ id: 'subject-explorer', done: 1, total: 2, pct: 50 });
    expect(partial.next[3]).toMatchObject({ id: 'four-season-explorer', done: 1, total: 2, pct: 50 });

    // All 26 badges earned -> earnedCount=26, next=[]
    const allIds = trailEngine.STORY_BADGES.map((b) => b.id);
    const allDone = trailEngine.getNextBadgeMilestones({ earnedBadgeIds: allIds });
    expect(allDone.earnedCount).toBe(26);
    expect(allDone.totalCount).toBe(26);
    expect(allDone.next).toEqual([]);
  });

  it('renders .st-badge-progress-strip on Cottage Home with semantic <progress> meters, zero inline style, and all-earned celebration state', () => {
    // 1. Partially earned cottage -> shows X of 26 + 2 milestone rows with semantic <progress> meters
    const dom1 = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    dom1.window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      day: 3,
      log: [
        { day: 1, title: 'Walk 1', subject: 'phonics' },
        { day: 2, title: 'Walk 2', subject: 'phonics' },
      ],
      smoothStars: { 'book:oren': 1, 'book:mina': 1 },
      completedStories: ['listen:read1'],
    }));
    const host1 = dom1.window.document.getElementById('host');
    trailEngine.mountStoryTrail(host1, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w14-badges-1' },
    });

    const strip1 = host1.querySelector('.st-badge-progress-strip[data-st-badge-progress="1"]');
    expect(strip1).toBeTruthy();
    expect(strip1.outerHTML).not.toContain('style=');
    expect(strip1.textContent).toContain('1 of 26 Cottage Badges earned');
    const rows1 = [...strip1.querySelectorAll('.st-badge-milestone-row[data-st-badge-id]')];
    expect(rows1.length).toBe(2);
    expect(rows1.map((r) => r.getAttribute('data-st-badge-id'))).toEqual(['story-keeper', 'smooth-reader']);
    const meter0 = rows1[0].querySelector('progress.st-badge-meter');
    expect(meter0).toBeTruthy();
    expect(meter0.value).toBe(2);
    expect(meter0.max).toBe(3);
    expect(rows1[0].textContent).toContain('2 / 3');

    // 2. All 26 badges earned -> shows completion banner with 0 milestone rows
    const dom2 = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    dom2.window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      day: 12,
      earnedBadgeIds: trailEngine.STORY_BADGES.map((b) => b.id),
    }));
    const host2 = dom2.window.document.getElementById('host');
    trailEngine.mountStoryTrail(host2, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w14-badges-all' },
    });

    const strip2 = host2.querySelector('.st-badge-progress-strip[data-st-badge-progress="1"]');
    expect(strip2).toBeTruthy();
    expect(strip2.textContent).toContain('All 26 Cottage Badges earned!');
    expect(strip2.querySelectorAll('.st-badge-milestone-row').length).toBe(0);

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 14 — Phase 2 (30 Gemini Aoede Badge & Goal Clips in companion.js, Hear badge/goal Wiring & CSS Sync)', () => {
  it('merges all 30 badge:* & goal:* Aoede clips into packets_story_trail_companion.js (< 8 MiB) matching BADGE_GOAL_AUDIO_LINES 100%', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const companionPath = path.join(ROOT, 'packets_story_trail_companion.js');
    expect(fs.statSync(companionPath).size).toBeLessThan(8 * 1024 * 1024);

    const companionPack = require(companionPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedKeys = Object.keys(trailEngine.BADGE_GOAL_AUDIO_LINES || {});
    expect(expectedKeys).toHaveLength(30);
    // 168 prior + 30 Wave 14 (26 badge + 4 goal) = 198
    expect(Object.keys(companionPack.companion || {})).toHaveLength(198);
    expect(Object.keys(kokoroBank.companion || {})).toHaveLength(198);

    expectedKeys.forEach((k) => {
      expect(companionPack.companion[k], 'missing companion clip ' + k).toMatch(audioRe);
      expect(kokoroBank.companion[k]).toBe(companionPack.companion[k]);
    });
  });

  it('wires Hear badge & Hear goal buttons on Cottage Home playing exact pre-recorded Aoede clips and syncs Wave 14 CSS into standalone HTML', () => {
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

    const host = doc.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        seed: 'w14-bg-audio',
      },
    });

    // 1. Hear badge button inside .st-badge-milestone-row plays bank.companion['badge:' + id]
    const hearBadgeBtn = host.querySelector('.st-badge-milestone-row .st-badge-hear-btn[data-st-hear-badge]');
    expect(hearBadgeBtn).toBeTruthy();
    const bid = hearBadgeBtn.getAttribute('data-st-hear-badge');
    played.length = 0;
    hearBadgeBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.companion['badge:' + bid]);

    // 2. Selecting a cozy goal updates Hear goal button and plays bank.companion['goal:' + id]
    const calmChip = host.querySelector('[data-st-trail-goal="calm-breath"]');
    expect(calmChip).toBeTruthy();
    calmChip.click();
    const hearGoalBtn = host.querySelector('.st-goal-strip .st-goal-hear-btn[data-st-hear-goal="calm-breath"]');
    expect(hearGoalBtn).toBeTruthy();
    played.length = 0;
    hearGoalBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.companion['goal:calm-breath']);

    // 3. Standalone HTML syncs Wave 14 CSS and stays zero speechSynthesis
    const sa = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      words: 'ship, chip, chin, shin',
      seed: 'w14-sa-css',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(sa)).toBe(false);
    expect(sa).toContain('.st-morph-chip');
    expect(sa).toContain('.st-slide-blend-btn');
    expect(sa).toContain('.st-badge-progress-strip');
    expect(sa).toContain('.st-badge-hear-btn');
    expect(sa).toContain('.st-goal-hear-btn');

    ctrl.destroy();
  });
});
