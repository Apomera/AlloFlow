// Wave 34 Presentation Navigation & Visual Focus Tools (2026-12-13):
// 1) Slide Overview Light-Table Grid (G shortcut + Slides button) with visited/review markers,
//    Marked-only filter, jump-to-slide, Escape priority, and offline HTML export support.
// 2) Spoiler-safe overview tile previews in Spelling, Sentence, Meaning-First, and Sound & Blend modes.
// 3) Classroom Laser Pointer (P shortcut) and Reading Guide Band (U shortcut) with stage pointer tracking,
//    automatic hiding on pause/overview, and clean teardown.
// 4) Projector shortcut guard in packets-present-export.js while Overview is open.
// 5) Teach-Together Projector Zoom (100% -> 110% -> 125% -> 100%, reset on exit) in packets-try.js + packets.css.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(path.join(ROOT, rel))).digest('hex');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const wait = (ms = 20) => new Promise((r) => setTimeout(r, ms));

describe('Wave 34 Presentation Light-Table Overview, Laser Pointer, Reading Guide & Projector Zoom (2026-12-13)', () => {
  it('1. opens Slide Overview Grid (G), filters marked cards, jumps to slides, honors Escape priority, and exports offline', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Overview Deck',
      words: [
        { word: 'habitat', definition: 'Natural home of a plant or animal.' },
        { word: 'predator', definition: 'An animal that hunts other animals.' },
        { word: 'canopy', definition: 'Upper layer of leaves in a forest.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, autoAdvance: true, intervalSeconds: 5 },
    };

    w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');
    const card = player.querySelector('.awp-card');
    const overviewBtn = player.querySelector('[data-awp-overview-toggle="1"]');
    const overviewPanel = player.querySelector('[data-awp-overview="1"]');
    expect(overviewBtn.hidden).toBe(false);
    expect(overviewPanel.hidden).toBe(true);

    // Mark card 2 for review, return to card 1, start timer
    player.querySelector('.awp-next').click();
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 2 of 3');
    player.querySelector('.awp-review').click();
    player.querySelector('.awp-prev').click();
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 1 of 3');
    player.querySelector('.awp-timer').click();
    expect(stage.dataset.awpTimerActive).toBe('true');

    // Open Focus stage, then press G -> opens Overview, pauses timer, hides card from AT
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'z', bubbles: true }));
    expect(player.dataset.awpFocusStage).toBe('true');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'g', bubbles: true }));
    expect(stage.dataset.awpOverviewOpen).toBe('true');
    expect(overviewPanel.hidden).toBe(false);
    expect(overviewBtn.getAttribute('aria-pressed')).toBe('true');
    expect(card.getAttribute('aria-hidden')).toBe('true');
    expect(stage.hasAttribute('data-awp-timer-active')).toBe(false);

    // While overview is open, ArrowRight does not flip slides behind it
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 1 of 3');

    const tiles = [...overviewPanel.querySelectorAll('[data-awp-overview-idx]')];
    expect(tiles).toHaveLength(3);
    expect(tiles[0].getAttribute('aria-current')).toBe('step');
    expect(tiles[1].dataset.awpMarked).toBe('true');

    // Filter to Marked only -> shows only card 2
    const filterBtn = overviewPanel.querySelector('[data-awp-overview-filter="1"]');
    expect(filterBtn).not.toBeNull();
    filterBtn.click();
    const filteredTiles = [...overviewPanel.querySelectorAll('[data-awp-overview-idx]')];
    expect(filteredTiles).toHaveLength(1);
    expect(filteredTiles[0].dataset.awpOverviewIdx).toBe('1');

    // Unfilter, then verify first Escape closes Overview while keeping Focus stage active
    overviewPanel.querySelector('[data-awp-overview-filter="1"]').click();
    expect(overviewPanel.querySelectorAll('[data-awp-overview-idx]')).toHaveLength(3);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(stage.dataset.awpOverviewOpen).toBe('false');
    expect(overviewPanel.hidden).toBe(true);
    expect(player.dataset.awpFocusStage).toBe('true');
    expect(card.hasAttribute('aria-hidden')).toBe(false);

    // Re-open with button and jump straight to Card 3 ("canopy")
    overviewBtn.click();
    overviewPanel.querySelector('[data-awp-overview-idx="2"]').click();
    expect(overviewPanel.hidden).toBe(true);
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 3 of 3');
    expect(card.querySelector('.awp-word').textContent).toBe('canopy');

    // Offline export carries Slides overview, Laser Pointer, and Reading Guide
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/overview.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    const od = offDom.window.document;
    expect(od.querySelector('[data-awp-overview-toggle="1"]')).not.toBeNull();
    expect(od.querySelector('[data-awp-pointer-toggle="1"]')).not.toBeNull();
    expect(od.querySelector('[data-awp-guide-toggle="1"]')).not.toBeNull();
  });

  it('2. keeps Slide Overview previews spoiler-free in Spelling, Sentence, Meaning-First, and Sound & Blend modes', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const cases = [
      {
        mode: 'spelling',
        words: [{ word: 'secretword' }, { word: 'mysteryword' }],
        forbidden: ['secretword', 'mysteryword'],
        expected: 'Listen & spell',
      },
      {
        mode: 'sentence',
        words: [
          { word: 'habitat', sentenceActivity: { prompt: 'Frogs live in a wet ____.', answer: 'habitat', choices: ['habitat', 'cloud'] } },
          { word: 'canopy', sentenceActivity: { prompt: 'Monkeys swing in the ____.', answer: 'canopy', choices: ['canopy', 'stone'] } },
        ],
        forbidden: ['habitat', 'canopy'],
        expected: 'Frogs live in a wet ____.',
      },
      {
        mode: 'vocabulary',
        vocabularyFirst: 'meaning',
        // First card has NO meaning, second card DOES have meaning — ensures per-card meaning-first check!
        words: [
          { word: 'plainterm' },
          { word: 'secretvocab', definition: 'A creature that sleeps in winter.' },
        ],
        forbidden: ['secretvocab'],
        expected: 'A creature that sleeps in winter.',
      },
      {
        mode: 'blend',
        words: [
          { word: 'ship', phonemes: [{ label: 'sh' }, { label: 'i' }, { label: 'p' }] },
          { word: 'chat', phonemes: [{ label: 'ch' }, { label: 'a' }, { label: 't' }] },
        ],
        forbidden: ['ship', 'chat'],
        expected: 'sh · i · p',
      },
    ];

    for (const c of cases) {
      const api = w.AlloModules.WordPractice.open({
        title: 'Spoiler Check',
        words: c.words,
        options: { mode: c.mode, vocabularyFirst: c.vocabularyFirst || 'word', repetitions: 1, shuffle: false },
      });
      [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
      await wait(15);
      const player = d.querySelector('.awp-player');
      player.querySelector('[data-awp-overview-toggle="1"]').click();
      const text = player.querySelector('[data-awp-overview="1"]').textContent;
      for (const bad of c.forbidden) {
        expect(text.toLowerCase(), `${c.mode} leaked "${bad}"`).not.toContain(bad);
      }
      expect(text).toContain(c.expected);
      api.close();
    }
  });

  it('3. tracks Classroom Laser Pointer (P) and Reading Guide Band (U) and hides them during Pause/Overview', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    w.AlloModules.WordPractice.open({
      title: 'Pointer & Guide',
      words: [{ word: 'migration', definition: 'Seasonal movement.' }, { word: 'ecosystem', definition: 'Living community.' }],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    });
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(20);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');
    stage.getBoundingClientRect = () => ({ left: 20, top: 40, width: 600, height: 300 });
    const pointerBtn = player.querySelector('[data-awp-pointer-toggle="1"]');
    const guideBtn = player.querySelector('[data-awp-guide-toggle="1"]');
    const laserDot = player.querySelector('[data-awp-laser-dot="1"]');
    const readingGuide = player.querySelector('[data-awp-reading-guide="1"]');

    expect(laserDot.hidden).toBe(true);
    expect(readingGuide.hidden).toBe(true);

    // Toggle Laser Pointer with P and move pointer over stage
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'p', bubbles: true }));
    expect(pointerBtn.getAttribute('aria-pressed')).toBe('true');
    expect(stage.dataset.awpPointerOn).toBe('true');

    const moveEv = new w.MouseEvent('pointermove', { clientX: 150, clientY: 160, bubbles: true });
    stage.dispatchEvent(moveEv);
    expect(laserDot.hidden).toBe(false);
    expect(laserDot.style.left).toBe('130px');
    expect(laserDot.style.top).toBe('120px');

    stage.dispatchEvent(new w.Event('pointerleave'));
    expect(laserDot.hidden).toBe(true);

    // Toggle Reading Guide with U -> visible immediately at 45%, then tracks vertical pointer movement
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'u', bubbles: true }));
    expect(guideBtn.getAttribute('aria-pressed')).toBe('true');
    expect(readingGuide.hidden).toBe(false);
    expect(readingGuide.style.top).toBe('45%');

    stage.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 200, clientY: 220, bubbles: true }));
    expect(readingGuide.style.top).toBe('180px');
    expect(laserDot.hidden).toBe(false);

    // Pause screen (.) hides both laser dot and reading guide; resuming restores reading guide
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(laserDot.hidden).toBe(true);
    expect(readingGuide.hidden).toBe(true);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(readingGuide.hidden).toBe(false);

    // Toggle both off cleanly
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'p', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'u', bubbles: true }));
    expect(pointerBtn.getAttribute('aria-pressed')).toBe('false');
    expect(guideBtn.getAttribute('aria-pressed')).toBe('false');
    expect(readingGuide.hidden).toBe(true);
  });

  it('4. guards projector shortcuts during Overview in enhanced HTML and cycles Projector Zoom in packets-try.js', async () => {
    // Verify packets-present-export.js overview shortcut guard
    const peSrc = read('packets-present-export.js');
    expect(peSrc).toContain('data-awp-overview-open');

    // Verify Teach-Together Projector Zoom (100% -> 110% -> 125% -> 100% + reset on exit)
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w34-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w34-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const zoomBtn = d.getElementById('try-zoom-toggle');
    expect(zoomBtn).not.toBeNull();
    expect(zoomBtn.hidden).toBe(true);

    presentBtn.hidden = false;
    presentBtn.click();
    expect(zoomBtn.hidden).toBe(false);
    expect(zoomBtn.textContent).toBe('Zoom: 100%');
    expect(d.body.hasAttribute('data-try-zoom')).toBe(false);

    zoomBtn.click();
    expect(zoomBtn.textContent).toBe('Zoom: 110%');
    expect(zoomBtn.getAttribute('aria-pressed')).toBe('true');
    expect(d.body.getAttribute('data-try-zoom')).toBe('110');

    zoomBtn.click();
    expect(zoomBtn.textContent).toBe('Zoom: 125%');
    expect(d.body.getAttribute('data-try-zoom')).toBe('125');

    zoomBtn.click();
    expect(zoomBtn.textContent).toBe('Zoom: 100%');
    expect(zoomBtn.getAttribute('aria-pressed')).toBe('false');
    expect(d.body.hasAttribute('data-try-zoom')).toBe(false);

    // Zoom to 125%, then exit Present mode -> zoom resets to 100% and button hides
    zoomBtn.click();
    zoomBtn.click();
    expect(d.body.getAttribute('data-try-zoom')).toBe('125');
    presentBtn.click();
    expect(zoomBtn.hidden).toBe(true);
    expect(d.body.hasAttribute('data-try-zoom')).toBe(false);
    expect(zoomBtn.textContent).toBe('Zoom: 100%');

    // CSS zoom rules, regex hygiene, and 4-copy mirror parity
    const css = read('packets.css');
    expect(css).toContain('.try-present[data-try-zoom="110"] .try-frame');
    expect(css).toContain('.try-present[data-try-zoom="125"] .try-frame');
    for (const rel of ['word_practice_ui.js', 'packets-present-export.js', 'packets-try.js']) {
      expect(read(rel)).not.toMatch(/\(\?<=/);
    }
    const files = ['word_practice_ui.js', 'word_practice_module.js', 'packets-present-export.js', 'packets-try.js', 'packets.css'];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of files) {
      const rootHash = sha256(f);
      for (const m of mirrors) {
        expect(sha256(path.join(m, f)), `${f} mirror drift in ${m}`).toBe(rootHash);
      }
    }
  });
});
