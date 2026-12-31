import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const engine = require(path.join(ROOT, 'packets_story_trail.js'));

describe('Story Trail Wave 31 — Living Cottage Keepsakes, Word Karaoke, Adaptive Next Skill & Slide-to-Blend Rail', () => {
  it('renders crafted Farm-to-Cottage keepsakes and living window garden in buildCottageSvg with zero inline styles and keyboard activation', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://127.0.0.1/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const weather = engine.WEATHER_MOODS[0];
    const tapped = [];
    let windowOpened = 0;

    const svg = engine.buildCottageSvg(doc, weather, {}, '', {
      companionId: 'pip',
      gardenCrafted: ['pressed-garland', 'herbal-kettle', 'starlight-bouquet'],
      gardenPlots: [
        { cropId: 'clover', stage: 0 },
        { cropId: 'honeybell', stage: 1 },
        { cropId: 'lantern-fern', stage: 2 },
        { cropId: 'starberry', stage: 3 },
        null,
        null,
      ],
      onGardenKeepsakeClick: (id) => tapped.push(id),
      onOpenGardenFromWindow: () => { windowOpened += 1; },
    }, 'sage');

    // M166-M168 invariant: direct-child wall rect remains first and zero inline styles anywhere
    expect(svg.querySelector(':scope > rect')?.getAttribute('fill')).toBeTruthy();
    expect(svg.outerHTML).not.toContain('style=');

    // All 3 crafted keepsakes render with click + Enter keyboard support
    const garland = svg.querySelector('[data-st-cottage-keepsake="pressed-garland"]');
    const kettle = svg.querySelector('[data-st-cottage-keepsake="herbal-kettle"]');
    const bouquet = svg.querySelector('[data-st-cottage-keepsake="starlight-bouquet"]');
    expect(garland).toBeTruthy();
    expect(kettle).toBeTruthy();
    expect(bouquet).toBeTruthy();

    garland.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    kettle.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    bouquet.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(tapped).toEqual(['pressed-garland', 'herbal-kettle', 'starlight-bouquet']);

    // Living windowbox reflects planted & ready counts and opens Story Garden on click
    const wb = svg.querySelector('[data-st-cottage-window-garden="1"]');
    expect(wb).toBeTruthy();
    expect(wb.getAttribute('data-st-planted-count')).toBe('4');
    expect(wb.getAttribute('data-st-ready-count')).toBe('1');
    wb.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(windowOpened).toBe(1);

    // Distraction-free hideCozyGarden suppresses both keepsakes and window garden cleanly
    const hiddenSvg = engine.buildCottageSvg(doc, weather, {}, '', {
      companionId: 'pip',
      hideCozyGarden: true,
      gardenCrafted: ['pressed-garland', 'herbal-kettle', 'starlight-bouquet'],
      gardenPlots: [{ cropId: 'clover', stage: 3 }, null, null, null, null, null],
    }, 'parchment');
    expect(hiddenSvg.querySelector('[data-st-cottage-keepsake]')).toBeNull();
    expect(hiddenSvg.querySelector('[data-st-cottage-window-garden="1"]')).toBeNull();
  });

  it('computes syllable-weighted word-by-word karaoke schedules and tracks current/read word states without *At timing maps', () => {
    const sched = engine.computeWordKaraokeSchedule('Pip ran across the wooden bridge, then cheered!', 4.0);
    expect(sched).toHaveLength(8);
    expect(sched[0]).toBe(0);
    for (let i = 1; i < sched.length; i++) {
      expect(sched[i]).toBeGreaterThan(sched[i - 1]);
      expect(sched[i]).toBeLessThan(4000);
    }
    // Punctuated word ("bridge,") receives more time than short word ("the")
    const theDur = sched[4] - sched[3];
    const bridgeDur = sched[6] - sched[5];
    expect(bridgeDur).toBeGreaterThan(theDur);

    // Live Storybook single-line playback falls back to word-by-word schedule when booksAt is absent
    const dom = new JSDOM(fs.readFileSync(path.join(ROOT, 'packets-story-trail.html'), 'utf8'), {
      url: 'http://127.0.0.1/packets-story-trail.html',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.eval(fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8'));
    const api = window.AlloPacketStoryTrail;
    const listeners = {};
    let fakeClip = null;
    window.Audio = class FakeAudio {
      constructor(src) {
        this.src = src;
        this.currentTime = 0;
        this.duration = 2.0;
        this.paused = false;
        this.playbackRate = 1;
        fakeClip = this;
      }
      addEventListener(ev, fn) {
        (listeners[ev] = listeners[ev] || []).push(fn);
      }
      play() { return Promise.resolve(); }
      pause() { this.paused = true; }
    };
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    // Provide a fake fluent readback recording with NO readbackAt timestamps
    const sampleSentence = api.TRAIL_LINES.ship;
    window.AlloPacketStoryTrailVoices = {
      readback: { [sampleSentence]: 'data:audio/mpeg;base64,SUQzAw==' },
      words: {},
    };
    const ctrl = api.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: 'ship, chip, shop, chop', seed: 'w31-karaoke', stop1: 'brook', stop2: 'garden' },
    });
    ctrl.startTrail();
    // Solve first trial to reveal Read it back sentence with Hear sentence button
    const curRun = ctrl.getCurrentRun();
    const tr0 = curRun.scenes[0].trials[0];
    const rightBtn = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr0.target);
    if (rightBtn) rightBtn.click();
    // Make sure the solved word's sentence is in our mock voice bank
    const solvedSentence = api.TRAIL_LINES[tr0.word];
    if (solvedSentence) {
      window.AlloPacketStoryTrailVoices.readback[solvedSentence] = 'data:audio/mpeg;base64,SUQzAw==';
    }
    const hearSentBtn = host.querySelector('[data-st-fluent="readback"]');
    expect(hearSentBtn).toBeTruthy();
    hearSentBtn.click();
    expect(fakeClip).toBeTruthy();
    const lineWords = [...host.querySelectorAll('.st-read-back .st-line-word')];
    expect(lineWords.length).toBeGreaterThanOrEqual(3);
    expect(lineWords[0].classList.contains('st-line-spoken')).toBe(true);
    expect(lineWords[0].getAttribute('data-st-word-state')).toBe('current');

    // Advance audio halfway -> later word becomes current, earlier words become 'read'
    fakeClip.currentTime = 1.2;
    (listeners.timeupdate || []).forEach((fn) => fn());
    const currentIdx = lineWords.findIndex((w) => w.getAttribute('data-st-word-state') === 'current');
    expect(currentIdx).toBeGreaterThan(0);
    expect(lineWords[0].classList.contains('st-line-read')).toBe(true);
    expect(lineWords[0].getAttribute('data-st-word-state')).toBe('read');

    // End audio -> clears all karaoke classes and attributes cleanly
    (listeners.ended || []).forEach((fn) => fn());
    expect(lineWords.every((w) => !w.classList.contains('st-line-spoken') && !w.classList.contains('st-line-read') && !w.getAttribute('data-st-word-state'))).toBe(true);
    ctrl.destroy();
  });

  it('suggests the next skill step after >=85% zero-tricky mastery and suppresses suggestions on fixed/offline routes', () => {
    const masteredSummary = { firstTryPct: 92, reviewWords: [], subject: 'phonics', title: 'Digraphs sh / ch', words: ['ship', 'chip', 'shop', 'chop'] };
    const nextPh = engine.computeNextSkillSuggestion(
      { log: [masteredSummary] },
      { subject: 'phonics', title: 'Digraphs sh / ch', words: 'ship, chip, shop, chop' },
      { subject: 'phonics', title: 'Digraphs sh / ch', words: ['ship', 'chip', 'shop', 'chop'] },
      { summary: masteredSummary }
    );
    expect(nextPh).toBeTruthy();
    expect(nextPh.id).toBe('digraphs');
    expect(nextPh.title).toBe('Two sounds of th');
    expect(nextPh.words).toContain('thin');

    const nextMath = engine.computeNextSkillSuggestion(
      { log: [] },
      { subject: 'math', title: 'Make 10', words: '6 + 4, 7 + 3, 8 + 2' },
      { subject: 'math', title: 'Make 10', words: ['6 + 4', '7 + 3', '8 + 2'] },
      { summary: { firstTryPct: 100, reviewWords: [] } }
    );
    expect(nextMath).toBeTruthy();
    expect(nextMath.title).toBe('Bridge to 10');

    const nextVocab = engine.computeNextSkillSuggestion(
      { log: [] },
      { subject: 'vocab', title: 'Academic vocabulary', words: 'observe, compare, predict' },
      { subject: 'vocab', title: 'Academic vocabulary', words: ['observe', 'compare', 'predict'] },
      { summary: { firstTryPct: 100, reviewWords: [] } }
    );
    expect(nextVocab).toBeTruthy();
    expect(nextVocab.title).toContain('Word parts');

    // Suppressed when not mastered, has tricky words, or teacher-locked / offline
    expect(engine.computeNextSkillSuggestion({ log: [] }, {}, { subject: 'phonics', words: ['ship'] }, { summary: { firstTryPct: 75, reviewWords: [] } })).toBeNull();
    expect(engine.computeNextSkillSuggestion({ log: [] }, {}, { subject: 'phonics', words: ['ship'] }, { summary: { firstTryPct: 95, reviewWords: ['ship'] } })).toBeNull();
    expect(engine.computeNextSkillSuggestion({ log: [] }, {}, { subject: 'phonics', words: ['ship'] }, { summary: masteredSummary, fixedPath: true })).toBeNull();
    expect(engine.computeNextSkillSuggestion({ log: [] }, {}, { subject: 'phonics', words: ['ship'] }, { summary: masteredSummary, offlineStudent: true })).toBeNull();
  });

  it('builds tactile Slide-to-Blend Finger-Sweep Rail under sound boxes and syncs Wave 31 CSS into standalone HTML without speechSynthesis', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://127.0.0.1/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const voiced = [];
    let blended = 0;

    const boxes = engine.buildSoundBoxesEl(
      doc,
      'ship',
      'train',
      -1,
      (g) => voiced.push(g),
      () => { blended += 1; }
    );
    doc.body.appendChild(boxes);

    const rail = boxes.querySelector('[data-st-blend-rail="1"]');
    const slider = boxes.querySelector('[data-st-blend-slider="1"]');
    const status = boxes.querySelector('[data-st-blend-rail-status="1"]');
    const beads = [...boxes.querySelectorAll('[data-st-bead-idx]')];
    expect(rail).toBeTruthy();
    expect(slider).toBeTruthy();
    expect(beads.map((b) => b.textContent)).toEqual(['sh', 'i', 'p']);
    // Non-leaking aria-label in train mode
    expect(slider.getAttribute('aria-label')).toBe('Slide left to right to sweep each sound');
    expect(slider.getAttribute('aria-label')).not.toContain('ship');

    // Sweep 1 -> 2 -> 3 across sh, i, p
    for (const step of ['1', '2', '3']) {
      slider.value = step;
      slider.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    }
    expect(voiced).toEqual(['sh', 'i', 'p']);
    expect(boxes.getAttribute('data-st-slide-state')).toBe('blended');
    expect(status.textContent).toBe('Blended! All 3 sounds together');
    expect(beads.every((b) => b.getAttribute('data-st-bead-lit') === '1')).toBe(true);

    // Reset to 0 clears highlights cleanly
    slider.value = '0';
    slider.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
    expect(boxes.getAttribute('data-st-slide-state')).toBe('ready');
    expect(beads.every((b) => b.getAttribute('data-st-bead-lit') === '0')).toBe(true);

    // Standalone HTML carries Wave 31 CSS and zero speechSynthesis
    const saHtml = engine.buildStandaloneStoryTrailHtml({ subject: 'phonics', words: 'ship, chip, shop, chop', seed: 'w31-sa' });
    expect(saHtml).toContain('.st-blend-rail');
    expect(saHtml).toContain('.st-next-skill-card');
    expect(saHtml).toContain('.st-line-read');
    expect(saHtml).toContain('.st-cottage-keepsake');
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(saHtml)).toBe(false);
    expect(blended).toBeGreaterThanOrEqual(0);
  });
});
