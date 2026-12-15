// Wave 52 Sequence 4 Story Organizer & Whiteboard/Ink B/C Keyboard Parity (2026-12-13):
// 1) Word Practice Presenter: Sequence 4 (1. First -> 2. Next -> 3. Then -> 4. Last + Main Idea / Summary) whiteboard template,
//    Stamp word + SVG export, B template cycle & C ink-color cycle hotkeys, ? shortcuts docs, and offline HTML parity.
// 2) Teach-Together Present Mode: Board: Sequence 4 (9th B press) + SVG export, C ink-color cycle hotkey while drawing,
//    ? shortcuts docs, regex hygiene, and 4-copy SHA-256 mirror parity.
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

describe('Wave 52 Sequence 4 Organizer & Whiteboard/Ink B/C Hotkeys Parity (2026-12-13)', () => {
  it('1. adds Sequence 4 board and B/C whiteboard hotkeys in Word Practice Presenter + offline HTML', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w52-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Retell & Sequence Deck',
      words: [
        { word: 'journey', definition: 'A long trip from one place to another.' },
        { word: 'compass', definition: 'A tool that shows direction.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const boardPanel = player.querySelector('[data-awp-board="1"]');
    const seqLayer = boardPanel.querySelector('[data-awp-board-sequence="1"]');
    const activeColor = () => boardPanel.querySelector('[data-awp-board-color][aria-pressed="true"]').getAttribute('data-awp-board-color');

    // Open Whiteboard (K), cycle colors with C (#1e3a8a -> #dc2626 -> #15803d)
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    expect(activeColor()).toBe('#1e3a8a');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(activeColor()).toBe('#dc2626');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(activeColor()).toBe('#15803d');

    // Cycle templates with B from default 'dots' (index 1) -> 7 presses reaches 'sequence' (index 8)
    for (let i = 0; i < 7; i += 1) {
      player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    }
    expect(boardPanel.querySelector('.awp-board-canvas-wrap').getAttribute('data-awp-board-bg')).toBe('sequence');
    expect(seqLayer.style.display).toBe('');

    // Stamp word & Save SVG includes Sequence 4 labels + stamped word in cycled color
    boardPanel.querySelector('[data-awp-board-stamp="1"]').click();
    boardPanel.querySelector('[data-awp-board-save="1"]').click();
    expect(blobs).toHaveLength(1);
    const svgOut = await blobs[0].text();
    expect(svgOut).toContain('1. First');
    expect(svgOut).toContain('2. Next');
    expect(svgOut).toContain('3. Then');
    expect(svgOut).toContain('4. Last');
    expect(svgOut).toContain('Main Idea / Summary');
    expect(svgOut).toContain('journey');
    expect(svgOut).toContain('#15803d');

    // Close board & check ? shortcuts documents S / C / B
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    expect(player.querySelector('[data-awp-shortcuts-panel="1"]').textContent).toContain('S / C / B');
    api.close();

    // Offline HTML export ships Sequence 4 template
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w52.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-board-bg-btn="sequence"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-board-sequence="1"]')).not.toBeNull();
  });

  it('2. adds Sequence 4 board and C color hotkey in Teach-Together Present Mode with mirror parity', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w52-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    const blobs = [];
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w52-frame-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    presentBtn.hidden = false;
    presentBtn.click();

    // Open Projector Ink (K), cycle ink color via C (#dc2626 -> #2563eb -> #16a34a) and draw a stroke
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    const drawBar = d.getElementById('try-draw-bar');
    const activeTryColor = () => drawBar.querySelector('[data-try-draw-color][aria-pressed="true"]').getAttribute('data-try-draw-color');
    expect(activeTryColor()).toBe('#dc2626');
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(activeTryColor()).toBe('#2563eb');
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(activeTryColor()).toBe('#16a34a');

    const drawLayer = d.getElementById('try-draw-layer');
    drawLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 120, clientY: 180, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 240, clientY: 220, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 240, clientY: 220, bubbles: true }));

    // Press B 9 times -> Sequence 4 (index 9)
    for (let i = 0; i < 9; i += 1) {
      w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    }
    expect(drawLayer.getAttribute('data-try-draw-bg')).toBe('sequence');
    expect(drawLayer.querySelector('[data-try-draw-sequence="1"]').getAttribute('display')).toBe('');

    const beforeSave = blobs.length;
    drawBar.querySelector('[data-try-draw-save="1"]').click();
    expect(blobs.length).toBe(beforeSave + 1);
    const svgOut = await blobs[blobs.length - 1].text();
    expect(svgOut).toContain('1. First');
    expect(svgOut).toContain('2. Next');
    expect(svgOut).toContain('3. Then');
    expect(svgOut).toContain('4. Last');
    expect(svgOut).toContain('Main Idea / Summary');
    expect(svgOut).toContain('#16a34a');

    // Shortcuts overlay documents 1-9 / S / C / B
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    expect(d.getElementById('try-shortcuts-overlay').textContent).toContain('S / C / B');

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
