// Wave 51 Spotlight Focus Parity, Undo-Safe Clear Recovery & Hands-Free Shift+S Choral Signal (2026-12-13):
// 1) Word Practice Presenter: Spotlight Focus Mask (Shift+P, [ / ] resize, pointer tracking, Escape & Clear tools, offline HTML),
//    Undo-safe Whiteboard Clear (Ctrl+Y / Redo restores full cleared board), and hands-free Shift+S 3-2-1 Signal + ? shortcuts.
// 2) Teach-Together Present Mode: Undo-safe Projector Ink Clear (Ctrl+Y restores cleared strokes; Dock Reset hard-purges),
//    hands-free Shift+S 3-2-1 Signal (no collision with Draw-mode S size hotkey), ? shortcuts, regex hygiene & 4-copy SHA-256 mirror parity.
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

describe('Wave 51 Spotlight Parity, Undo-Safe Clear & Shift+S Choral Signal (2026-12-13)', () => {
  it('1. adds Spotlight (Shift+P), Undo-safe Whiteboard Clear, and Shift+S Signal in Word Practice Presenter + offline HTML', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Spotlight & Safe Clear Deck',
      words: [
        { word: 'lantern', definition: 'A lamp with a handle.' },
        { word: 'harbor', definition: 'A sheltered port.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');
    stage.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });

    // Spotlight (Shift+P): visible, tracks pointermove, resizes via [ / ], closes on Escape
    const spotLayer = player.querySelector('[data-awp-spotlight="1"]');
    const toolsBtn = player.querySelector('[data-awp-tools-toggle="1"]');
    expect(spotLayer.hidden).toBe(true);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'P', shiftKey: true, bubbles: true }));
    expect(spotLayer.hidden).toBe(false);
    expect(spotLayer.dataset.awpSpotRadius).toBe('140');
    expect(toolsBtn.dataset.awpToolsActive).toBe('1');

    stage.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 250, clientY: 300, bubbles: true }));
    expect(spotLayer.style.getPropertyValue('--awp-spot-x')).toBe('25%');
    expect(spotLayer.style.getPropertyValue('--awp-spot-y')).toBe('50%');

    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: ']', bubbles: true }));
    expect(spotLayer.dataset.awpSpotRadius).toBe('200');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '[', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '[', bubbles: true }));
    expect(spotLayer.dataset.awpSpotRadius).toBe('90');

    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(spotLayer.hidden).toBe(true);
    expect(toolsBtn.hasAttribute('data-awp-tools-active')).toBe(false);

    // Undo-safe Whiteboard Clear: draw 2 strokes -> Clear -> Ctrl+Y restores both strokes!
    const boardPanel = player.querySelector('[data-awp-board="1"]');
    const svg = boardPanel.querySelector('.awp-board-svg');
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 560 });
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    for (const y of [120, 240]) {
      svg.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 120, clientY: y, bubbles: true }));
      svg.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 300, clientY: y + 20, bubbles: true }));
      svg.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 300, clientY: y + 20, bubbles: true }));
    }
    expect(svg.dataset.awpStrokeCount).toBe('2');

    boardPanel.querySelector('[data-awp-board-clear="1"]').click();
    expect(svg.dataset.awpStrokeCount).toBe('0');
    expect(boardPanel.querySelector('[data-awp-board-redo="1"]').disabled).toBe(false);
    expect(player.querySelector('.awp-status').textContent).toContain('Redo');

    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'y', ctrlKey: true, bubbles: true }));
    expect(svg.dataset.awpStrokeCount).toBe('2');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }));
    expect(svg.dataset.awpStrokeCount).toBe('1');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    // Hands-free Shift+S triggers 3-2-1 Signal even with DI ribbon closed
    const signalBadge = player.querySelector('[data-awp-signal-badge="1"]');
    expect(player.querySelector('[data-awp-di-ribbon="1"]').hidden).toBe(true);
    const origSetTimeout = w.setTimeout.bind(w);
    const origClearTimeout = w.clearTimeout.bind(w);
    const queued = [];
    let tid = 9000;
    w.setTimeout = (fn, ms) => { const id = ++tid; queued.push({ id, fn, ms, cleared: false }); return id; };
    w.clearTimeout = (id) => { const e = queued.find((q) => q.id === id); if (e) e.cleared = true; };
    try {
      player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'S', shiftKey: true, bubbles: true }));
      expect(queued.map((q) => q.ms)).toEqual([0, 650, 1300, 1950, 3400]);
      queued[0].fn();
      expect(signalBadge.hidden).toBe(false);
      expect(signalBadge.textContent).toBe('3');
      queued[3].fn();
      expect(signalBadge.dataset.awpSignalStep).toBe('go');
      expect(signalBadge.textContent).toBe('Together!');
      queued[4].fn();
      expect(signalBadge.hidden).toBe(true);
    } finally {
      w.setTimeout = origSetTimeout;
      w.clearTimeout = origClearTimeout;
    }

    // Shortcuts panel documents Shift+S and Shift+P
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    const scText = player.querySelector('[data-awp-shortcuts-panel="1"]').textContent;
    expect(scText).toContain('Shift+S');
    expect(scText).toContain('Shift+P');
    api.close();

    // Offline HTML export ships Spotlight + Print hiding CSS
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    expect(offlineHtml).toContain('.awp-spotlight-layer');
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w51.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-spotlight-toggle="1"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-spotlight="1"]')).not.toBeNull();
  });

  it('2. adds Undo-safe Projector Ink Clear and hands-free Shift+S Signal in Teach-Together Present Mode with mirror parity', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w51-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w51-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    presentBtn.hidden = false;
    presentBtn.click();

    // Draw 2 strokes -> Clear -> Redo / Ctrl+Y restores BOTH strokes!
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    const drawLayer = d.getElementById('try-draw-layer');
    drawLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    for (const y of [150, 260]) {
      drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 160, clientY: y, bubbles: true }));
      drawLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 340, clientY: y + 20, bubbles: true }));
      drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 340, clientY: y + 20, bubbles: true }));
    }
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('2');

    const clearBtn = d.querySelector('[data-try-draw-clear="1"]');
    const redoBtn = d.querySelector('[data-try-draw-redo="1"]');
    clearBtn.click();
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('0');
    expect(redoBtn.disabled).toBe(false);

    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'y', ctrlKey: true, bubbles: true }));
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('2');

    // Inside Draw mode, Shift+S cycles stroke size rather than firing Signal
    const sizeBtn = d.querySelector('[data-try-draw-size="1"]');
    const prevWidth = sizeBtn.getAttribute('data-try-draw-width');
    const signalBadge = d.getElementById('try-signal-badge');
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'S', shiftKey: true, bubbles: true }));
    expect(sizeBtn.getAttribute('data-try-draw-width')).not.toBe(prevWidth);
    expect(signalBadge.hidden).toBe(true);

    // Dock Reset hard-purges strokes AND redo history
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    d.querySelector('[data-try-dock-btn="reset"]').click();
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('0');
    expect(redoBtn.disabled).toBe(true);

    // Outside Draw mode, Shift+S triggers 3-2-1 Signal even with DI pill hidden
    expect(d.getElementById('try-di-phase-pill').hidden).toBe(true);
    const origSetTimeout = w.setTimeout.bind(w);
    const origClearTimeout = w.clearTimeout.bind(w);
    const queued = [];
    let tid = 8000;
    w.setTimeout = (fn, ms) => { const id = ++tid; queued.push({ id, fn, ms, cleared: false }); return id; };
    w.clearTimeout = (id) => { const e = queued.find((q) => q.id === id); if (e) e.cleared = true; };
    try {
      w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'S', shiftKey: true, bubbles: true }));
      expect(queued.map((q) => q.ms)).toEqual([0, 650, 1300, 1950, 3450]);
      queued[0].fn();
      expect(signalBadge.hidden).toBe(false);
      expect(signalBadge.textContent).toBe('3');
      queued[3].fn();
      expect(signalBadge.getAttribute('data-try-signal-step')).toBe('go');
      expect(signalBadge.textContent).toBe('Together!');
      queued[4].fn();
      expect(signalBadge.hidden).toBe(true);
    } finally {
      w.setTimeout = origSetTimeout;
      w.clearTimeout = origClearTimeout;
    }

    // Shortcuts overlay documents Shift+S
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    expect(d.getElementById('try-shortcuts-overlay').textContent).toContain('Shift+S');

    // Regex hygiene & 4-copy SHA-256 mirror parity
    expect(read('word_practice_ui.js')).not.toMatch(/\(\?<=/);
    expect(read('packets-try.js')).not.toMatch(/\(\?<=/);
    for (const file of ['word_practice_ui.js', 'word_practice_module.js', 'packets-try.js']) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        expect(sha256(`${dir}/${file}`)).toBe(rootHash);
      }
    }
  });
});
