import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 8 — Leg 1 (Interactive Multiplication Array Rows & VOCAB_SCENARIOS Audio Keys)', () => {
  it('groups multiplication array rows as keyboard/click skip-count buttons with zero inline SVG style and M52/M68 parity', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const events = [];
    const svg = trailEngine.buildMathVisualSvg(doc, '3 × 4', 'retry', {
      onRowActivate: (rowIdx, note, total) => events.push({ rowIdx, note, total }),
    });
    expect(svg).toBeTruthy();
    expect(svg.getAttribute('aria-label')).toBe('Dot array with 3 rows of 4');
    expect(svg.outerHTML).not.toContain('style=');
    expect(svg.textContent).not.toContain('=');

    const rows = [...svg.querySelectorAll('g.st-array-row[data-st-array-row]')];
    expect(rows.length).toBe(3);
    expect(rows[0].getAttribute('role')).toBe('button');
    expect(rows[0].getAttribute('tabindex')).toBe('0');
    expect(rows[0].getAttribute('aria-label')).toBe('Row 1 of 3: 4 dots, skip-count 4');
    expect(rows[1].getAttribute('aria-label')).toBe('Row 2 of 3: 4 dots, skip-count 8');
    expect(rows[2].getAttribute('aria-label')).toBe('Row 3 of 3: 4 dots, skip-count 12');

    // Click row 1 (2nd row) -> highlights rows 0..1, clears row 2
    rows[1].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(rows.map((el) => el.getAttribute('data-st-row-active'))).toEqual(['1', '1', '0']);
    expect(svg.getAttribute('data-st-skip-note')).toBe('2 rows of 4 = 8');
    expect(events[0]).toEqual({ rowIdx: 1, note: '2 rows of 4 = 8', total: 8 });

    // Keyboard Enter on row 2 -> highlights all 3 rows
    rows[2].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(rows.map((el) => el.getAttribute('data-st-row-active'))).toEqual(['1', '1', '1']);
    expect(events[1]).toEqual({ rowIdx: 2, note: '3 rows of 4 = 12', total: 12 });

    // Keyboard Space on row 0 -> resets rows 1..2 to inactive
    rows[0].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(rows.map((el) => el.getAttribute('data-st-row-active'))).toEqual(['1', '0', '0']);
    expect(events[2]).toEqual({ rowIdx: 0, note: '1 row of 4 = 4', total: 4 });

    // Edge cases: 0x7 empty, 1x9 singular, and math_missing never shows array rows
    const emptySvg = trailEngine.buildMathVisualSvg(doc, '0 × 7', 'retry');
    expect(emptySvg.getAttribute('aria-label')).toBe('Dot array with 0 rows of 7 (empty)');
    expect(emptySvg.querySelectorAll('[data-st-array-row]').length).toBe(0);

    const oneSvg = trailEngine.buildMathVisualSvg(doc, '1 × 9', 'retry');
    expect(oneSvg.getAttribute('aria-label')).toBe('Dot array with 1 row of 9');
    expect(oneSvg.querySelectorAll('[data-st-array-row]').length).toBe(1);

    const missingSvg = trailEngine.buildMathVisualSvg(doc, '3 × 4', 'missing');
    expect(missingSvg.getAttribute('data-st-math-kind')).toBe('missing-balance');
    expect(missingSvg.querySelectorAll('[data-st-array-row]').length).toBe(0);

    // Live trail Hint updates counter on row click while preserving individual dot-counting (M52)
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'math',
        words: '3 × 4, 4 × 5, 2 × 6, 3 × 5',
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w8-arr-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();
    host.querySelector('[data-st-action="show-hint"]').click();
    const liveRow1 = host.querySelector('.st-feedback-boxes [data-st-array-row="1"]');
    expect(liveRow1).toBeTruthy();
    liveRow1.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(host.querySelector('.st-feedback-boxes [data-st-math-counter="1"]').textContent).toMatch(/2 rows of \d+ = \d+/);

    const liveDot0 = host.querySelector('.st-feedback-boxes [data-st-math-dot="1"]');
    expect(liveDot0).toBeTruthy();
    liveDot0.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(host.querySelector('.st-feedback-boxes [data-st-math-counter="1"]').textContent).toBe('Counted: 1');
  });

  it('exports deterministic VOCAB_SCENARIOS_AUDIO_LINES and getVocabScenarioAudioKey covering all scenarios 1-to-1', () => {
    const scenarios = trailEngine.VOCAB_SCENARIOS;
    const audioMap = trailEngine.VOCAB_SCENARIOS_AUDIO_LINES;
    const words = Object.keys(scenarios);
    expect(words.length).toBeGreaterThanOrEqual(39);
    expect(Object.keys(audioMap).length).toBe(words.length * 4);

    words.forEach((w) => {
      const sc = scenarios[w];
      const cKey = `va:${w}:c`;
      expect(audioMap[cKey]).toBe(sc.correct);
      expect(trailEngine.getVocabScenarioAudioKey(w, sc.correct)).toBe(cKey);
      sc.foils.forEach((fl, fi) => {
        const fKey = `va:${w}:f${fi}`;
        expect(audioMap[fKey]).toBe(fl);
        expect(trailEngine.getVocabScenarioAudioKey(w, fl)).toBe(fKey);
      });
    });

    // Straight vs curly apostrophe normalization and invalid inputs
    const predictFoil0 = scenarios.predict.foils[0];
    expect(trailEngine.getVocabScenarioAudioKey('predict', predictFoil0.replace(/\u2019/g, "'"))).toBe('va:predict:f0');
    expect(trailEngine.getVocabScenarioAudioKey('unknown_word', 'anything')).toBe('');
    expect(trailEngine.getVocabScenarioAudioKey('__proto__', 'anything')).toBe('');

    // M15 invariant: zero speechSynthesis tokens
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 8 — Leg 2 (Word Wall Filter/Search & Craft Album Room/Zines Browser)', () => {
  it('filters Word Wall cards by status pills and quick search across study modes with empty-state reset', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      version: 1,
      day: 3,
      log: [{
        day: 2,
        title: 'Brook Walk',
        subject: 'phonics',
        masteredWords: ['lantern'],
        reviewWords: ['picnic'],
      }],
    }));
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        words: ['ship', 'chip', 'lantern', 'picnic'],
        seed: 'w8-ww-filter',
      },
    });

    host.querySelector('[data-st-action="open-word-wall"]').click();
    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();

    const filterBar = dlg.querySelector('.st-ww-filter-bar[data-st-ww-filter-bar="1"]');
    expect(filterBar).toBeTruthy();
    const allPill = filterBar.querySelector('[data-st-ww-status="all"]');
    const masteredPill = filterBar.querySelector('[data-st-ww-status="mastered"]');
    const trickyPill = filterBar.querySelector('[data-st-ww-status="tricky"]');
    const searchInput = filterBar.querySelector('.st-ww-search[data-st-ww-search="1"]');
    expect(allPill && masteredPill && trickyPill && searchInput).toBeTruthy();
    expect(searchInput.getAttribute('aria-label')).toBeTruthy();

    // Filter to Mastered -> shows lantern (1 of 1)
    masteredPill.click();
    expect(masteredPill.getAttribute('aria-pressed')).toBe('true');
    expect(dlg.querySelector('.st-ww-count').textContent).toBe('1 of 1');
    expect(dlg.querySelector('[data-st-flashcard]').getAttribute('data-st-flashcard-word')).toBe('lantern');

    // Filter to Tricky -> shows picnic (1 of 1)
    trickyPill.click();
    expect(trickyPill.getAttribute('aria-pressed')).toBe('true');
    expect(dlg.querySelector('[data-st-flashcard]').getAttribute('data-st-flashcard-word')).toBe('picnic');

    // Back to All + search "lant" -> narrows Flip, Quick Quiz, and Spell & Build to lantern
    allPill.click();
    searchInput.value = 'lant';
    searchInput.dispatchEvent(new window.Event('input', { bubbles: true }));
    expect(dlg.querySelector('.st-ww-count').textContent).toBe('1 of 1');
    expect(dlg.querySelector('[data-st-flashcard]').getAttribute('data-st-flashcard-word')).toBe('lantern');

    dlg.querySelector('[data-st-ww-mode="quiz"]').click();
    expect(dlg.querySelector('[data-st-ww-quiz="1"]').getAttribute('data-st-ww-quiz-word')).toBe('lantern');

    dlg.querySelector('[data-st-ww-mode="build"]').click();
    expect(dlg.querySelector('[data-st-ww-build="1"]').getAttribute('data-st-ww-build-word')).toBe('lantern');

    // Non-matching search -> shows empty-state reset button -> clicking restores full deck
    searchInput.value = 'zzzzzz';
    searchInput.dispatchEvent(new window.Event('input', { bubbles: true }));
    expect(dlg.querySelector('.st-ww-count').textContent).toBe('0 of 0');
    const resetBtn = dlg.querySelector('[data-st-ww-reset-filter="1"]');
    expect(resetBtn).toBeTruthy();
    resetBtn.click();
    expect(searchInput.value).toBe('');
    expect(allPill.getAttribute('aria-pressed')).toBe('true');
    expect(dlg.querySelector('.st-ww-count').textContent).toBe('1 of 4');
  });

  it('adds Craft Album room filter tabs and Saved Retell Zines gallery with 1-click Print Zine and zero inline SVG styles', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      version: 1,
      day: 5,
      zines: [{
        id: 'zine-mina-1-d3',
        day: 3,
        title: 'My Rescue Zine',
        panels: [
          { stage: 'First', stamp: 'boat', words: ['ship'] },
          { stage: 'Next', stamp: 'lantern', words: ['dock'] },
          { stage: 'Last', stamp: 'stars', words: ['home'] },
        ],
      }],
    }));
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w8-album-1' },
    });

    host.querySelector('[data-st-action="toggle-album"]').click();
    const tabs = host.querySelector('.st-album-tabs[data-st-album-tabs="1"]');
    expect(tabs).toBeTruthy();
    const tabIds = [...tabs.querySelectorAll('[data-st-album-filter]')].map((b) => b.getAttribute('data-st-album-filter'));
    expect(tabIds).toEqual(['all', 'cottage', 'porch', 'observatory', 'zines']);
    expect(host.querySelectorAll('.st-album-group-title').length).toBe(3);

    // Filter to Front Porch -> shows only Front Porch section
    host.querySelector('[data-st-album-filter="porch"]').click();
    expect(host.querySelector('[data-st-album-filter="porch"]').getAttribute('aria-pressed')).toBe('true');
    const porchTitles = [...host.querySelectorAll('.st-album-group-title')].map((el) => el.textContent);
    expect(porchTitles).toEqual(['Front Porch']);

    // Switch to Saved Zines -> shows .st-album-zine-card with inline SVGs (zero style=) and Print Zine button
    host.querySelector('[data-st-album-filter="zines"]').click();
    expect(host.querySelector('[data-st-album-filter="zines"]').getAttribute('aria-pressed')).toBe('true');
    const zCard = host.querySelector('.st-album-zine-card[data-st-album-zine-card="zine-mina-1-d3"]');
    expect(zCard).toBeTruthy();
    expect(zCard.textContent).toContain('My Rescue Zine');
    expect(zCard.textContent).toContain('Boat');
    const svgs = [...zCard.querySelectorAll('svg')];
    expect(svgs.length).toBe(3);
    svgs.forEach((svg) => expect(svg.outerHTML).not.toContain('style='));

    const printBtn = zCard.querySelector('[data-st-album-print-zine="zine-mina-1-d3"]');
    expect(printBtn).toBeTruthy();
    printBtn.click();

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 8 — Phase 2 (156 Gemini Aoede vocab_apply Pack, Lighthouse Hear choices & Standalone Subsetting)', () => {
  it('emits packets_story_trail_vocab_apply.js (< 8 MiB) with all 156 VOCAB_SCENARIOS Aoede clips and registers vocab_apply in lessonRecordings', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const packPath = path.join(ROOT, 'packets_story_trail_vocab_apply.js');
    expect(fs.existsSync(packPath)).toBe(true);
    expect(fs.statSync(packPath).size).toBeLessThan(8 * 1024 * 1024);

    const vocabApplyPack = require(packPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedKeys = Object.keys(trailEngine.VOCAB_SCENARIOS_AUDIO_LINES || {});
    expect(expectedKeys).toHaveLength(156);
    expect(Object.keys(vocabApplyPack.vocabApply || {})).toHaveLength(196);
    expect(Object.keys(kokoroBank.vocabApply || {})).toHaveLength(196);

    expectedKeys.forEach((k) => {
      expect(kokoroBank.vocabApply[k], 'missing vocabApply clip ' + k).toMatch(audioRe);
    });

    // lessonRecordings requests vocab_apply ONLY for vocab lessons
    const vocabRecs = trailEngine.lessonRecordings({ subject: 'vocab', words: 'habitat, adapt', seed: 'w8-rec-v' });
    expect(vocabRecs.sections).toContain('vocab_apply');
    const phonicsRecs = trailEngine.lessonRecordings({ subject: 'phonics', words: 'ship, chip', seed: 'w8-rec-p' });
    expect(phonicsRecs.sections).not.toContain('vocab_apply');
  });

  it('plays sequential pre-recorded Aoede vocab_apply clips on Lighthouse Hear choices and subsets ONLY active vocab lesson clips in standalone HTML', () => {
    vi.useFakeTimers();
    try {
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

      const host = window.document.getElementById('host');
      const ctrl = trailEngine.mountStoryTrail(host, {
        initialConfig: {
          subject: 'vocab',
          words: ['habitat', 'adapt', 'shelter', 'observe'],
          stop1: 'brook',
          stop2: 'garden',
          stop3: 'lighthouse',
          seed: 'w8-va-live',
        },
      });

      // Advance to Stop 3 (Lighthouse vocab_apply)
      host.querySelector('[data-st-action="start-trail"]').click();
      let si = 0;
      let ti = 0;
      for (let g = 0; g < 60; g++) {
        if (host.querySelector('[data-st-read-choices="1"]')) break;
        const enter = host.querySelector('[data-st-action="enter-stop"]');
        if (enter) { enter.click(); si += 1; ti = 0; continue; }
        const next = host.querySelector('[data-st-action="next-trial"]');
        if (next) { next.click(); ti += 1; continue; }
        const cur = ctrl.getCurrentRun().scenes[si]?.trials[ti];
        const right = [...host.querySelectorAll('[data-st-choice]')].find((b) => cur && b.getAttribute('data-st-choice') === cur.target) || host.querySelector('[data-st-choice]');
        right.click();
      }

      const readBtn = host.querySelector('[data-st-read-choices="1"]');
      expect(readBtn).toBeTruthy();
      const vaTrial = ctrl.getCurrentRun().scenes[si].trials[ti];
      const expectedUris = vaTrial.choices.map((c) => {
        const k = trailEngine.getVocabScenarioAudioKey(vaTrial.word, c);
        return kokoroBank.vocabApply[k];
      });
      expect(expectedUris.every(Boolean)).toBe(true);

      played.length = 0;
      readBtn.click();
      // Step through all 4 sequential clips (10ms audio + 260ms gap each)
      vi.advanceTimersByTime(1500);
      expect(played).toEqual(expectedUris);
      expect(readBtn.textContent).toBe('Hear choices');

      // Standalone offline HTML subsets ONLY active vocab words for vocab lessons, and 0 for phonics
      const saVocab = trailEngine.buildStandaloneStoryTrailHtml({
        subject: 'vocab',
        words: 'habitat, adapt',
        seed: 'w8-sa-v',
      });
      expect(/speechSynthesis|SpeechSynthesisUtterance/.test(saVocab)).toBe(false);
      expect(saVocab).toContain('.st-array-row');
      expect(saVocab).toContain('.st-ww-filter-bar');
      expect(saVocab).toContain('.st-album-tabs');
      const mv = saVocab.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
      expect(mv).toBeTruthy();
      const embV = JSON.parse(mv[1]);
      expect(Object.keys(embV.vocabApply || {}).filter((k) => k.startsWith('va:')).sort()).toEqual([
        'va:adapt:c', 'va:adapt:f0', 'va:adapt:f1', 'va:adapt:f2',
        'va:habitat:c', 'va:habitat:f0', 'va:habitat:f1', 'va:habitat:f2',
      ]);

      const saPhonics = trailEngine.buildStandaloneStoryTrailHtml({
        subject: 'phonics',
        words: 'ship, chip, chin, shin',
        seed: 'w8-sa-p',
      });
      const mp = saPhonics.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
      expect(mp).toBeTruthy();
      const embP = JSON.parse(mp[1]);
      expect(embP.vocabApply).toBeUndefined();

      ctrl.destroy();
    } finally {
      vi.useRealTimers();
    }
  });
});
