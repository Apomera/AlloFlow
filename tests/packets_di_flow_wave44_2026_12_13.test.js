// Wave 44 Multi-Slide Whiteboard, Word Parts Morphology Board & Quick Projector Dock (2026-12-13):
// 1) Word Parts (Prefix | Root/Base | Suffix) whiteboard template with deterministic morpheme stamping & SVG export.
// 2) Per-Slide vs. Shared whiteboard memory preserving independent sketches across card navigation + offline HTML parity.
// 3) Teach-Together Quick Projector Dock (#try-dock: Draw, Pointer, Pause, ?) and Handwriting Lines / Frayer 4 ink boards.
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

describe('Wave 44 Multi-Slide Whiteboard, Word Parts & Quick Projector Dock (2026-12-13)', () => {
  it('1. stamps morphemes onto Word Parts template and keeps independent sketches per slide in Per-Slide board mode', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w44-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Morphology Deck',
      words: [
        { word: 'unhelpful', definition: 'Not giving help.' },
        { word: 'replaying', definition: 'Playing again.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const boardPanel = player.querySelector('[data-awp-board="1"]');
    const svg = boardPanel.querySelector('.awp-board-svg');
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 560 });

    // Open Whiteboard (K), switch to Word Parts template, stamp "unhelpful"
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    boardPanel.querySelector('[data-awp-board-bg-btn="morphemes"]').click();
    const morphLayer = boardPanel.querySelector('[data-awp-board-morphemes="1"]');
    expect(morphLayer.style.display).toBe('');
    expect(morphLayer.textContent).toContain('Root / Base');

    boardPanel.querySelector('[data-awp-board-stamp="1"]').click();
    const stampTexts = [...boardPanel.querySelectorAll('[data-awp-board-stamp-el="1"] text')].map((t) => t.textContent);
    expect(stampTexts).toEqual(['un-', 'help', '-ful', 'unhelpful']);

    // Save SVG includes Word Parts template & morphemes
    boardPanel.querySelector('[data-awp-board-save="1"]').click();
    expect(blobs).toHaveLength(1);
    const svgOut = await blobs[0].text();
    expect(svgOut).toContain('Word Parts (Morphology)');
    expect(svgOut).toContain('un-');

    // Toggle Per-Slide whiteboard mode -> independent board per card!
    const scopeBtn = boardPanel.querySelector('[data-awp-board-scope="1"]');
    expect(scopeBtn.textContent).toBe('Shared');
    scopeBtn.click();
    expect(scopeBtn.getAttribute('aria-pressed')).toBe('true');
    expect(scopeBtn.textContent).toBe('Slide 1/2');
    expect(boardPanel.querySelectorAll('[data-awp-board-stroke="1"]')).toHaveLength(0);

    // Draw 1 stroke on Slide 1
    svg.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 120, clientY: 120, bubbles: true }));
    svg.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 240, clientY: 160, bubbles: true }));
    svg.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 240, clientY: 160, bubbles: true }));
    expect(boardPanel.querySelectorAll('[data-awp-board-stroke="1"]')).toHaveLength(1);

    // Close whiteboard, advance to Slide 2, reopen -> Slide 2 starts clean!
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    expect(scopeBtn.textContent).toBe('Slide 2/2');
    expect(boardPanel.querySelectorAll('[data-awp-board-stroke="1"]')).toHaveLength(0);

    // Stamp "replaying" on Slide 2 Word Parts -> re- / play / -ing
    boardPanel.querySelector('[data-awp-board-bg-btn="morphemes"]').click();
    boardPanel.querySelector('[data-awp-board-stamp="1"]').click();
    const s2Texts = [...boardPanel.querySelectorAll('[data-awp-board-stamp-el="1"] text')].map((t) => t.textContent);
    expect(s2Texts).toEqual(['re-', 'play', '-ing', 'replaying']);

    // Return to Slide 1 -> Slide 1's 1 drawn stroke is restored!
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    expect(scopeBtn.textContent).toBe('Slide 1/2');
    expect(boardPanel.querySelectorAll('[data-awp-board-stroke="1"]')).toHaveLength(1);
    api.close();

    // Offline HTML export ships Word Parts & Per-Slide scope controls
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w44.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-board-bg-btn="morphemes"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-board-scope="1"]')).not.toBeNull();
  });

  it('2. wires Teach-Together Quick Projector Dock (#try-dock) and Handwriting Lines / Frayer 4 Ink backdrops', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w44-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w44-try-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const dock = d.getElementById('try-dock');
    const drawLayer = d.getElementById('try-draw-layer');
    const drawBar = d.getElementById('try-draw-bar');
    expect(dock.hidden).toBe(true);

    presentBtn.hidden = false;
    presentBtn.click();
    expect(dock.hidden).toBe(false);

    // Dock Draw button opens ink bar & cycles backdrops to Lines and Frayer 4
    const dockDraw = dock.querySelector('[data-try-dock-btn="draw"]');
    dockDraw.click();
    expect(drawBar.hidden).toBe(false);
    expect(dockDraw.getAttribute('aria-pressed')).toBe('true');

    // Cycle B: Overlay -> White -> Dots -> Lines -> Frayer 4
    const bgBtn = drawBar.querySelector('[data-try-draw-bg="1"]');
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true })); // White
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true })); // Dots
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true })); // Lines
    expect(bgBtn.textContent).toBe('Board: Lines');
    expect(drawLayer.getAttribute('data-try-draw-bg')).toBe('lines');

    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true })); // Frayer 4
    expect(bgBtn.textContent).toBe('Board: Frayer 4');
    expect(drawLayer.getAttribute('data-try-draw-bg')).toBe('frayer');
    expect(drawLayer.querySelector('[data-try-draw-frayer="1"]').getAttribute('display')).toBe('');

    // Draw stroke & export SVG -> includes Frayer 4 labels
    drawLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 150, clientY: 150, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 300, clientY: 220, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 300, clientY: 220, bubbles: true }));
    const prevBlobs = blobs.length;
    drawBar.querySelector('[data-try-draw-save="1"]').click();
    expect(blobs.length).toBe(prevBlobs + 1);
    const frayerSvg = await blobs[blobs.length - 1].text();
    expect(frayerSvg).toContain('Non-Example');
    expect(frayerSvg).toContain('Sketch / Clue');

    // Dock Pointer, Pause, and Shortcuts buttons work directly
    dock.querySelector('[data-try-dock-btn="pointer"]').click();
    expect(d.getElementById('try-pointer-layer').hidden).toBe(false);
    expect(drawBar.hidden).toBe(true);

    dock.querySelector('[data-try-dock-btn="keys"]').click();
    expect(d.getElementById('try-shortcuts-overlay').hidden).toBe(false);
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    dock.querySelector('[data-try-dock-btn="pause"]').click();
    expect(d.getElementById('try-blank-curtain').hidden).toBe(false);
    expect(dock.hidden).toBe(true);

    // CSS print hiding, regex hygiene, and 4-copy mirror parity
    expect(read('packets.css')).toContain('.try-dock');
    expect(read('word_practice_ui.js')).not.toMatch(/\(\?<=/);
    expect(read('packets-try.js')).not.toMatch(/\(\?<=/);
    for (const file of ['word_practice_ui.js', 'word_practice_module.js', 'packets-try.js', 'packets.css']) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        expect(sha256(`${dir}/${file}`)).toBe(rootHash);
      }
    }
  });
});
