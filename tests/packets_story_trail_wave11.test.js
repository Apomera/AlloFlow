import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 11 — Leg 1 (Interactive Open Number-Line Hops, Ruler Unit Ticks & Listening Ext Math/Sentence Contract)', () => {
  it('makes open number-line hop nodes interactive with zero answer leak on retry and zero inline SVG style', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const events = [];

    // Retry with friendly-ten bridge shown: 28 + 6 -> Start 28, Bridge +2 to 30, ? (zero leak of 34!)
    const retrySvg = trailEngine.buildMathVisualSvg(doc, '28 + 6', 'retry', {
      showBridge: true,
      onNlHopActivate: (idx, desc) => events.push({ idx, desc }),
    });
    expect(retrySvg).toBeTruthy();
    expect(retrySvg.getAttribute('data-st-math-kind')).toBe('number-line');
    expect(retrySvg.getAttribute('aria-label')).toContain('Open number line starting at 28');
    expect(retrySvg.outerHTML).not.toContain('style=');
    expect(retrySvg.textContent).not.toMatch(/\b34\b/);
    expect(retrySvg.getAttribute('aria-label')).not.toMatch(/\b34\b/);

    const hops = [...retrySvg.querySelectorAll('g.st-nl-hop[data-st-nl-hop]')];
    expect(hops.length).toBe(3);
    expect(hops[0].getAttribute('role')).toBe('button');
    expect(hops[0].getAttribute('tabindex')).toBe('0');

    hops[0].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(hops.map((h) => h.getAttribute('data-st-nl-active'))).toEqual(['1', '0', '0']);
    expect(events[0]).toEqual({ idx: 0, desc: 'Start at 28' });

    hops[1].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(hops.map((h) => h.getAttribute('data-st-nl-active'))).toEqual(['0', '1', '0']);
    expect(events[1]).toEqual({ idx: 1, desc: 'Bridge +2 to reach 30' });

    hops[2].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(hops.map((h) => h.getAttribute('data-st-nl-active'))).toEqual(['0', '0', '1']);
    expect(events[2].desc).toContain('Check how many more to jump');
    expect(events[2].desc).not.toMatch(/\b34\b/);

    // Solved mode reveals 34 cleanly
    const solvedSvg = trailEngine.buildMathVisualSvg(doc, '28 + 6', 'solved');
    expect(solvedSvg.outerHTML).not.toContain('style=');
    expect(solvedSvg.textContent).toContain('34');

    // Live trail Hint updates counter on number-line hop clicks (including after toggling friendly-ten hops)
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'math',
        words: '28 + 6, 27 + 5, 29 + 4, 26 + 7',
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w11-nl-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();
    host.querySelector('[data-st-action="show-hint"]').click();
    const liveHop0 = host.querySelector('.st-feedback-boxes [data-st-nl-hop="0"]');
    expect(liveHop0).toBeTruthy();
    liveHop0.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(host.querySelector('.st-feedback-boxes [data-st-math-counter="1"]').textContent).toMatch(/^Start at \d+/);

    const toggleBridgeBtn = host.querySelector('.st-feedback-boxes [data-st-ol-hop="1"]');
    expect(toggleBridgeBtn).toBeTruthy();
    toggleBridgeBtn.click();
    const liveMidHop = host.querySelector('.st-feedback-boxes [data-st-nl-hop="1"]');
    expect(liveMidHop).toBeTruthy();
    liveMidHop.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(host.querySelector('.st-feedback-boxes [data-st-math-counter="1"]').textContent).toContain('Bridge +');
  });

  it('makes Tessa ruler measurement ticks interactive with live unit counter and zero inline SVG style', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host = dom.window.document.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'math',
        story: 'tessa',
        words: ['4-0', '6-0', '3-0', '8-0', '7-2', '10-4', '5-1', '9-6', '8-3', '10-2'],
        seed: 'w11-ruler-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();

    const board = host.querySelector('[data-st-board-kind="tessa"]');
    expect(board).toBeTruthy();
    const rulerSvg = board.querySelector('svg.st-build-picture');
    expect(rulerSvg).toBeTruthy();
    expect(rulerSvg.getAttribute('aria-label')).toContain('Centimeter ruler from zero to ten.');
    expect(rulerSvg.outerHTML).not.toContain('style=');

    const counter = board.querySelector('.st-ruler-counter[data-st-ruler-counter="1"]');
    expect(counter).toBeTruthy();

    const ticks = [...rulerSvg.querySelectorAll('g.st-ruler-tick[data-st-ruler-unit]')];
    expect(ticks.length).toBe(11);
    expect(ticks[0].getAttribute('role')).toBe('button');
    expect(ticks[0].getAttribute('tabindex')).toBe('0');

    ticks[0].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(ticks[0].getAttribute('data-st-ruler-active')).toBe('1');
    expect(ticks[1].getAttribute('data-st-ruler-active')).toBe('0');
    expect(counter.textContent).toBe('Start at 0');

    ticks[1].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(ticks.slice(0, 2).every((t) => t.getAttribute('data-st-ruler-active') === '1')).toBe(true);
    expect(ticks.slice(2).every((t) => t.getAttribute('data-st-ruler-active') === '0')).toBe(true);
    expect(counter.textContent).toBe('Counted 1 unit');

    ticks[4].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(ticks.slice(0, 5).every((t) => t.getAttribute('data-st-ruler-active') === '1')).toBe(true);
    expect(ticks.slice(5).every((t) => t.getAttribute('data-st-ruler-active') === '0')).toBe(true);
    expect(counter.textContent).toBe('Counted 4 units');
  });

  it('exports LISTENING_EXT_MATH_SENT_LINES for all 12 math13..18 and sentence10..15 tasks and restores LISTENING_TEXT with zero speechSynthesis tokens', () => {
    const map = trailEngine.LISTENING_EXT_MATH_SENT_LINES;
    expect(map && typeof map === 'object').toBe(true);
    const expectedIds = [
      'math13', 'math14', 'math15', 'math16', 'math17', 'math18',
      'sentence10', 'sentence11', 'sentence12', 'sentence13', 'sentence14', 'sentence15',
    ];
    expect(Object.keys(map)).toEqual(expectedIds);

    let totalSentences = 0;
    expectedIds.forEach((id) => {
      expect(Array.isArray(map[id])).toBe(true);
      expect(map[id].length).toBeGreaterThanOrEqual(1);
      map[id].forEach((sent) => {
        expect(typeof sent).toBe('string');
        expect(sent.trim().length).toBeGreaterThan(5);
      });
      totalSentences += map[id].length;
      expect(trailEngine.LISTENING_TEXT[id]).toBe(map[id].join(' '));
    });
    expect(totalSentences).toBe(24);
    expect(trailEngine.LISTENING_TEXT.multistep).toBeTruthy();

    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 11 — Leg 2 (Cozy Trail Goal Picker & Celebration Reflection)', () => {
  it('exports TRAIL_GOALS and getTrailGoalMeta, and validates/persists/exports cottage.trailGoal', () => {
    expect(Array.isArray(trailEngine.TRAIL_GOALS)).toBe(true);
    expect(trailEngine.TRAIL_GOALS.map((g) => g.id)).toEqual([
      'sound-check',
      'visual-helper',
      'steady-voice',
      'calm-breath',
    ]);
    trailEngine.TRAIL_GOALS.forEach((g) => {
      expect(typeof g.label).toBe('string');
      expect(g.label.length).toBeGreaterThan(5);
      expect(typeof g.celebration).toBe('string');
      expect(g.celebration.length).toBeGreaterThan(10);
      expect(trailEngine.getTrailGoalMeta(g.id)).toEqual(g);
    });
    expect(trailEngine.getTrailGoalMeta('CALM-BREATH')?.id).toBe('calm-breath');
    expect(trailEngine.getTrailGoalMeta('not-a-goal')).toBeNull();
    expect(trailEngine.getTrailGoalMeta('__proto__')).toBeNull();
    expect(trailEngine.getTrailGoalMeta(null)).toBeNull();

    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });

    // Empty trailGoal omitted from localStorage & backup JSON
    expect(trailEngine.saveCottageState(dom.window, { day: 2 })).toBe(true);
    const rawEmpty = JSON.parse(dom.window.localStorage.getItem(trailEngine.STORE_KEY));
    expect('trailGoal' in rawEmpty).toBe(false);
    expect('trailGoal' in trailEngine.exportCottageBackup({ day: 2 }).cottage).toBe(false);

    // Invalid trailGoal stripped to ''
    expect(trailEngine.saveCottageState(dom.window, { day: 2, trailGoal: '__proto__' })).toBe(true);
    expect(trailEngine.loadCottageState(dom.window).trailGoal).toBe('');

    // Valid trailGoal persists across save/load and backup export/import
    expect(trailEngine.saveCottageState(dom.window, { day: 3, trailGoal: 'visual-helper' })).toBe(true);
    const loaded = trailEngine.loadCottageState(dom.window);
    expect(loaded.trailGoal).toBe('visual-helper');

    const exported = trailEngine.exportCottageBackup(loaded);
    expect(exported.cottage.trailGoal).toBe('visual-helper');
    const imported = trailEngine.importCottageBackup(JSON.stringify(exported));
    expect(imported.ok).toBe(true);
    expect(imported.cottage.trailGoal).toBe('visual-helper');
  });

  it('toggles & clears cottage.trailGoal on Cottage Home and displays .st-goal-celebration on trail completion', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'chin', 'shin'],
        stop1: 'brook',
        stop2: 'crates',
        stop3: 'lantern',
        seed: 'w11-goal-walk',
      },
    });

    // Cottage Home renders .st-goal-strip with 4 toggleable .st-goal-chip buttons
    const strip = host.querySelector('.st-goal-strip[data-st-trail-goal-strip="1"]');
    expect(strip).toBeTruthy();
    const chips = [...strip.querySelectorAll('.st-goal-chip[data-st-trail-goal]')];
    expect(chips.length).toBe(4);
    expect(chips.every((c) => c.getAttribute('aria-pressed') === 'false')).toBe(true);

    // Toggle 'steady-voice' on -> persists, then toggle off -> clears
    const steadyBtn = strip.querySelector('[data-st-trail-goal="steady-voice"]');
    steadyBtn.click();
    expect(steadyBtn.getAttribute('aria-pressed')).toBe('true');
    expect(trailEngine.loadCottageState(dom.window).trailGoal).toBe('steady-voice');

    steadyBtn.click();
    expect(steadyBtn.getAttribute('aria-pressed')).toBe('false');
    expect(trailEngine.loadCottageState(dom.window).trailGoal).toBe('');

    // Choose 'calm-breath' before walking the trail
    const calmBtn = strip.querySelector('[data-st-trail-goal="calm-breath"]');
    calmBtn.click();
    expect(calmBtn.getAttribute('aria-pressed')).toBe('true');
    expect(trailEngine.loadCottageState(dom.window).trailGoal).toBe('calm-breath');

    // Walk and complete all 3 stops of the trail
    host.querySelector('[data-st-action="start-trail"]').click();
    let sceneIdx = 0;
    let trialIdx = 0;
    for (let step = 0; step < 80; step++) {
      if (host.querySelector('[data-st-goal-celebration="1"]')) break;
      const enterStop = host.querySelector('[data-st-action="enter-stop"]');
      if (enterStop) {
        enterStop.click();
        sceneIdx += 1;
        trialIdx = 0;
        continue;
      }
      const branchBtn = host.querySelector('[data-st-branch-choice]');
      if (branchBtn) {
        branchBtn.click();
        continue;
      }
      const nextTrial = host.querySelector('[data-st-action="next-trial"]');
      if (nextTrial) {
        nextTrial.click();
        trialIdx += 1;
        continue;
      }
      const curScene = ctrl.getCurrentRun().scenes[sceneIdx];
      const curTrial = curScene && curScene.trials[trialIdx];
      const allChoices = [...host.querySelectorAll('[data-st-choice]')];
      if (allChoices.length) {
        const right = (curTrial && allChoices.find((b) => b.getAttribute('data-st-choice') === curTrial.target)) || allChoices[0];
        right.click();
        continue;
      }
      const input = host.querySelector('.st-answer-input, input[type="text"]');
      if (input && curTrial) {
        input.value = String(curTrial.target || curTrial.word || '');
        input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
        const submit = host.querySelector('[data-st-action="check-answer"], [data-st-action="submit-answer"], button[type="submit"]');
        if (submit) submit.click();
        continue;
      }
      break;
    }

    // Trail completion card displays .st-goal-celebration celebrating 'calm-breath'
    const celeb = host.querySelector('.st-goal-celebration[data-st-goal-celebration="1"]');
    expect(celeb).toBeTruthy();
    expect(celeb.getAttribute('data-st-goal-id')).toBe('calm-breath');
    expect(celeb.textContent).toContain('Take a calm breath when stuck');

    // Cross-tab storage sync during pending reward reconciles trailGoal via mergeCottageStatesForSync
    const rawSaved = JSON.parse(dom.window.localStorage.getItem(trailEngine.STORE_KEY));
    dom.window.localStorage.setItem(
      trailEngine.STORE_KEY,
      JSON.stringify({ ...rawSaved, day: (rawSaved.day || 1) + 1, trailGoal: 'sound-check' })
    );
    dom.window.dispatchEvent(new dom.window.StorageEvent('storage', { key: trailEngine.STORE_KEY }));
    const keepBtn = host.querySelector('[data-st-action="keep-in-album"]');
    if (keepBtn) keepBtn.click();
    expect(host.querySelector('[data-st-trail-goal="sound-check"]').getAttribute('aria-pressed')).toBe('true');
    expect(trailEngine.loadCottageState(dom.window).trailGoal).toBe('sound-check');

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 11 — Phase 2 (24 Gemini Aoede math13..18 & sentence10..15 Listening Ext Audio, CSS Sync & Standalone Subsetting)', () => {
  it('merges all 12 tasks (24 clips) for math13..18 & sentence10..15 into packets_story_trail_listening_ext.js (< 8 MiB) and registers listening_ext in lessonRecordings', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const extPath = path.join(ROOT, 'packets_story_trail_listening_ext.js');
    expect(fs.statSync(extPath).size).toBeLessThan(8 * 1024 * 1024);

    const extPack = require(extPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedIds = [
      'math13', 'math14', 'math15', 'math16', 'math17', 'math18',
      'sentence10', 'sentence11', 'sentence12', 'sentence13', 'sentence14', 'sentence15',
    ];
    let totalClips = 0;
    expectedIds.forEach((id) => {
      const entry = extPack.listeningExt && extPack.listeningExt[id];
      const expectedSents = trailEngine.LISTENING_EXT_MATH_SENT_LINES[id];
      expect(entry, 'missing listeningExt entry ' + id).toBeTruthy();
      expect(entry.clips).toHaveLength(expectedSents.length);
      entry.clips.forEach((u) => expect(u).toMatch(audioRe));
      expect(kokoroBank.listeningExt[id]).toBeTruthy();
      totalClips += entry.clips.length;
    });
    expect(totalClips).toBe(24);
    // All 6 read4..9 + 12 math/sentence = 18 entries in listeningExt
    expect(Object.keys(extPack.listeningExt || {})).toHaveLength(18);

    const mathRecs = trailEngine.lessonRecordings({ subject: 'math', listening: 'math-multistep', words: '3 + 4', seed: 'w11-rec-m' });
    expect(mathRecs.sections).toContain('listening_ext');
    const sentRecs = trailEngine.lessonRecordings({ subject: 'phonics', listening: 'sentence-evidence', words: 'ship, chip', seed: 'w11-rec-s' });
    expect(sentRecs.sections).toContain('listening_ext');
  });

  it('plays sequential pre-recorded Aoede clips for math13 & sentence10 in Listening Room and subsets math-all/sentence-all standalone HTML (< 10 MB) with synced Wave 11 CSS', () => {
    vi.useFakeTimers();
    try {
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
          this._listeners = {};
        }
        addEventListener(ev, fn) {
          this._listeners[ev] = this._listeners[ev] || [];
          this._listeners[ev].push(fn);
        }
        play() {
          played.push(this.src);
          const self = this;
          window.setTimeout(() => {
            if (typeof self.onended === 'function') self.onended();
            (self._listeners.ended || []).forEach((fn) => fn());
          }, 10);
          return Promise.resolve();
        }
        pause() {}
      };
      window.AlloPacketStoryTrailVoices = kokoroBank;

      const host = doc.getElementById('host');
      const ctrl = trailEngine.mountStoryTrail(host, {
        initialConfig: {
          subject: 'math',
          listening: 'math-multistep',
          words: ['8 + 7', '15 - 6'],
          seed: 'w11-ms-live',
        },
      });

      host.querySelector('[data-st-action="listen-library"]').click();
      const dlg = doc.querySelector('dialog[open]');
      expect(dlg).toBeTruthy();
      const m13Card = dlg.querySelector('[data-st-listen-card="math13"]');
      if (m13Card) m13Card.click();
      const hearBtn = dlg.querySelector('[data-st-practice="listen-math13"]');
      expect(hearBtn).toBeTruthy();
      played.length = 0;
      hearBtn.click();
      vi.advanceTimersByTime(1000);
      expect(played).toEqual(kokoroBank.listeningExt.math13.clips);
      dlg.querySelector('[data-st-practice="close"]').click();

      // Standalone offline HTML subsets ONLY math13..18 for math-all and sentence10..15 for sentence-all (compact listeningExt slice) + synced Wave 11 CSS
      const saMathAll = trailEngine.buildStandaloneStoryTrailHtml({
        subject: 'math',
        listening: 'math-all',
        words: '8 + 7, 15 - 6',
        seed: 'w11-sa-math',
      });
      expect(/speechSynthesis|SpeechSynthesisUtterance/.test(saMathAll)).toBe(false);
      expect(saMathAll).toContain('.st-nl-hop');
      expect(saMathAll).toContain('.st-ruler-tick');
      expect(saMathAll).toContain('.st-goal-strip');
      const mm = saMathAll.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
      expect(mm).toBeTruthy();
      const embM = JSON.parse(mm[1]);
      expect(JSON.stringify(embM.listeningExt).length).toBeLessThan(600 * 1024);
      expect(embM.listeningExt.math13.clips).toEqual(kokoroBank.listeningExt.math13.clips);
      expect(embM.listeningExt.math18.clips).toEqual(kokoroBank.listeningExt.math18.clips);
      expect(embM.listeningExt.sentence10).toBeUndefined();

      const saSentAll = trailEngine.buildStandaloneStoryTrailHtml({
        subject: 'phonics',
        listening: 'sentence-all',
        words: 'ship, chip, chin, shin',
        seed: 'w11-sa-sent',
      });
      const ms = saSentAll.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
      expect(ms).toBeTruthy();
      const embS = JSON.parse(ms[1]);
      expect(JSON.stringify(embS.listeningExt).length).toBeLessThan(400 * 1024);
      expect(embS.listeningExt.sentence10.clips).toEqual(kokoroBank.listeningExt.sentence10.clips);
      expect(embS.listeningExt.sentence15.clips).toEqual(kokoroBank.listeningExt.sentence15.clips);
      expect(embS.listeningExt.math13).toBeUndefined();

      ctrl.destroy();
    } finally {
      vi.useRealTimers();
    }
  });
});
