// Wave 40 Classroom Whiteboard Scratchpad & Teach-Together Projector Ink Overlay (2026-12-13):
// 1) Built-in Whiteboard Scratchpad (K shortcut) in Word Practice Presenter & offline HTML exports
//    with Pen, Highlighter, Arrow, Box, Text, Eraser, Undo/Clear, and 4 background templates (Blank, Dots, Lines, Frayer 4).
// 2) Teach-Together Present Mode transparent SVG Projector Ink overlay (K shortcut, Pen/Highlight/Arrow/Box,
//    Undo/Clear, Escape exits drawing while keeping click-through ink, clears on exit).
// 3) Board shortcut guard in packets-present-export.js, print hiding, regex hygiene, and 4-copy mirror parity.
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

describe('Wave 40 Classroom Whiteboard Scratchpad & Teach-Together Projector Ink (2026-12-13)', () => {
  it('1. opens Whiteboard Scratchpad (K), switches templates (Frayer 4), draws/undoes/clears strokes, and exports offline', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Whiteboard Deck',
      words: [
        { word: 'habitat', definition: 'Natural home.' },
        { word: 'canopy', definition: 'Leaf layer.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');
    const card = player.querySelector('.awp-card');
    const boardBtn = player.querySelector('[data-awp-board-toggle="1"]');
    const boardPanel = player.querySelector('[data-awp-board="1"]');
    expect(boardBtn).not.toBeNull();
    expect(boardPanel.hidden).toBe(true);

    // Open Whiteboard via K
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    expect(boardPanel.hidden).toBe(false);
    expect(stage.dataset.awpBoardOpen).toBe('true');
    expect(card.getAttribute('aria-hidden')).toBe('true');

    // ArrowRight blocked while Whiteboard is open
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 1 of 2');

    // Switch background to Frayer 4 -> displays Frayer template
    boardPanel.querySelector('[data-awp-board-bg-btn="frayer"]').click();
    expect(boardPanel.querySelector('.awp-board-canvas-wrap').getAttribute('data-awp-board-bg')).toBe('frayer');
    expect(boardPanel.querySelector('[data-awp-board-frayer="1"]').style.display).toBe('');
    expect(boardPanel.querySelector('[data-awp-board-frayer="1"]').textContent).toContain('Non-Example');

    // Draw a Pen stroke and a Box stroke, verify Undo & persistence across close/reopen
    const svg = boardPanel.querySelector('.awp-board-svg');
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 560 });
    svg.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 100, clientY: 100, bubbles: true }));
    svg.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 250, clientY: 180, bubbles: true }));
    svg.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 250, clientY: 180, bubbles: true }));

    boardPanel.querySelector('[data-awp-board-tool="rect"]').click();
    svg.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 400, clientY: 100, bubbles: true }));
    svg.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 520, clientY: 220, bubbles: true }));
    svg.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 520, clientY: 220, bubbles: true }));

    expect(boardPanel.querySelectorAll('[data-awp-board-stroke="1"]')).toHaveLength(2);
    expect(boardPanel.querySelector('[data-awp-board-undo="1"]').disabled).toBe(false);

    // Undo removes box, keeps pen stroke
    boardPanel.querySelector('[data-awp-board-undo="1"]').click();
    expect(boardPanel.querySelectorAll('[data-awp-board-stroke="1"]')).toHaveLength(1);

    // Escape closes Whiteboard cleanly and restores card; reopening preserves sketch!
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(boardPanel.hidden).toBe(true);
    expect(card.hasAttribute('aria-hidden')).toBe(false);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    expect(boardPanel.querySelectorAll('[data-awp-board-stroke="1"]')).toHaveLength(1);
    boardPanel.querySelector('[data-awp-board-clear="1"]').click();
    expect(boardPanel.querySelectorAll('[data-awp-board-stroke="1"]')).toHaveLength(0);
    api.close();

    // Offline export carries Whiteboard scratchpad
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/board.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-board-toggle="1"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-board="1"]')).not.toBeNull();
  });

  it('2. wires transparent Projector Ink overlay (K) in Teach-Together Present Mode with click-through & Escape priority', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w40-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w40-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const drawBtn = d.getElementById('try-draw-toggle');
    const drawLayer = d.getElementById('try-draw-layer');
    const drawBar = d.getElementById('try-draw-bar');
    expect(drawBtn.hidden).toBe(true);
    expect(drawLayer.hidden).toBe(true);
    expect(drawBar.hidden).toBe(true);

    presentBtn.hidden = false;
    presentBtn.click();
    expect(drawBtn.hidden).toBe(false);

    // Press K -> activates ink overlay & toolbar
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    expect(drawLayer.hidden).toBe(false);
    expect(drawLayer.classList.contains('is-active')).toBe(true);
    expect(drawBar.hidden).toBe(false);

    // Draw an Arrow stroke
    drawBar.querySelector('[data-try-draw-tool="arrow"]').click();
    drawLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 120, clientY: 140, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 380, clientY: 260, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 380, clientY: 260, bubbles: true }));
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('1');

    // First Escape exits active drawing while keeping drawn ink visible click-through in Present mode
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawBar.hidden).toBe(true);
    expect(drawLayer.classList.contains('is-active')).toBe(false);
    expect(drawLayer.hidden).toBe(false);
    expect(d.body.classList.contains('try-present')).toBe(true);

    // Pause screen (.) hides ink; Escape resumes and restores ink
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(drawLayer.hidden).toBe(true);
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawLayer.hidden).toBe(false);

    // Exit Present mode clears and hides ink cleanly
    presentBtn.click();
    expect(drawLayer.hidden).toBe(true);
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('0');
    expect(d.getElementById('try-shortcuts-overlay').textContent).toContain('Draw / annotate');

    // Board guard, CSS, regex safety, and 4-copy mirror parity
    expect(read('packets-present-export.js')).toContain('data-awp-board-open');
    const css = read('packets.css');
    expect(css).toContain('.try-draw-layer');
    expect(css).toContain('.try-frame.try-frame-enter { animation: none !important; }');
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
