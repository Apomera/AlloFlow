// Wave 49 Whiteboard Quick Stamps & 1-Click Clear/Reset Classroom Overlays Parity (2026-12-13):
// 1) Word Practice Presenter: Whiteboard Stamp tool (hotkey 9: Heart / Check / Star, SVG export, Undo/Redo)
//    and 1-click Clear tools button ([data-awp-tools-reset="1"]) turning off all active classroom overlays + offline HTML parity.
// 2) Teach-Together Present Mode: 1-click Reset button ([data-try-dock-btn="reset"]) on Quick Projector Dock clearing
//    all active overlays & ink, regex hygiene, and 4-copy SHA-256 mirror parity.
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

describe('Wave 49 Whiteboard Stamps & 1-Click Clear/Reset Overlays Parity (2026-12-13)', () => {
  it('1. adds Heart/Check/Star Whiteboard Stamps (9) and 1-click Clear tools reset in Word Practice Presenter + offline HTML', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w49-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Stamps & Reset Deck',
      words: [
        { word: 'habitat', definition: 'Natural home.' },
        { word: 'said', definition: 'Past tense of say.' },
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

    // Open Whiteboard (K), press 9 -> Heart stamp, press 9 -> Check, press 9 -> Star
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '9', bubbles: true }));
    const stampBtn = boardPanel.querySelector('[data-awp-board-tool="stamp"]');
    expect(stampBtn.getAttribute('data-awp-board-stamp-kind')).toBe('Heart');
    svg.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 200, clientY: 160, bubbles: true }));

    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '9', bubbles: true }));
    expect(stampBtn.getAttribute('data-awp-board-stamp-kind')).toBe('Check');
    svg.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 360, clientY: 160, bubbles: true }));

    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '9', bubbles: true }));
    expect(stampBtn.getAttribute('data-awp-board-stamp-kind')).toBe('Star');
    svg.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 520, clientY: 160, bubbles: true }));

    expect([...boardPanel.querySelectorAll('[data-awp-board-mark-stamp]')].map((el) => el.getAttribute('data-awp-board-mark-stamp'))).toEqual(['Heart', 'Check', 'Star']);
    boardPanel.querySelector('[data-awp-board-save="1"]').click();
    expect(blobs).toHaveLength(1);
    const svgOut = await blobs[0].text();
    expect(svgOut).toContain('\u2665');
    expect(svgOut).toContain('\u2713');
    expect(svgOut).toContain('\u2605');

    // Close Whiteboard, activate 4 tools -> Clear tools button appears and resets all in 1 click!
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const toolsBtn = player.querySelector('[data-awp-tools-toggle="1"]');
    const resetBtn = player.querySelector('[data-awp-tools-reset="1"]');
    expect(resetBtn.hidden).toBe(true);

    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'y', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'q', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'o', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'i', bubbles: true }));
    expect(toolsBtn.dataset.awpToolsActive).toBe('4');
    expect(resetBtn.hidden).toBe(false);

    resetBtn.click();
    expect(toolsBtn.hasAttribute('data-awp-tools-active')).toBe(false);
    expect(resetBtn.hidden).toBe(true);
    expect(player.querySelector('[data-awp-shade="1"]').hidden).toBe(true);
    expect(player.querySelector('[data-awp-di-ribbon="1"]').hidden).toBe(true);
    expect(player.querySelector('.awp-status').textContent).toContain('turned off');
    api.close();

    // Offline HTML export ships Whiteboard Stamp & Clear tools button
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w49.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-board-tool="stamp"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-tools-reset="1"]')).not.toBeNull();
  });

  it('2. adds 1-click Reset overlays button on Teach-Together Quick Projector Dock and preserves mirror parity', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w49-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w49-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const dock = d.getElementById('try-dock');
    const resetBtn = dock.querySelector('[data-try-dock-btn="reset"]');
    presentBtn.hidden = false;
    presentBtn.click();
    expect(resetBtn.hidden).toBe(true);

    // Activate DI phase (I), Reveal Shade (O), and Ink stroke (K -> draw -> Esc)
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'i', bubbles: true }));
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'o', bubbles: true }));
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    const drawLayer = d.getElementById('try-draw-layer');
    drawLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 140, clientY: 140, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 280, clientY: 200, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 280, clientY: 200, bubbles: true }));
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(resetBtn.hidden).toBe(false);

    // 1-click Reset clears ink, shade, DI phase, and re-hides Reset button
    resetBtn.click();
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('0');
    expect(drawLayer.hidden).toBe(true);
    expect(d.getElementById('try-shade').hidden).toBe(true);
    expect(d.getElementById('try-di-phase-pill').hidden).toBe(true);
    expect(resetBtn.hidden).toBe(true);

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
