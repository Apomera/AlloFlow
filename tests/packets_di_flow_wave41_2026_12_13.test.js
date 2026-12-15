// Wave 41 Classroom Whiteboard & Projector Ink Pro-Polish (2026-12-13):
// 1) Whiteboard Scratchpad: Sound Boxes (Elkonin) template, Line & Circle tools, S/M/L stroke sizing,
//    Undo/Redo (buttons + Ctrl+Z/Ctrl+Y), numeric/size hotkeys (1-8, S), Erase -> Redo recovery,
//    and offline Save SVG snapshot export (including offline HTML bundle parity).
// 2) Teach-Together Projector Ink: Line, Circle, hit-test Erase, S/M/L sizing, Undo/Redo
//    (buttons + Ctrl+Z/Ctrl+Shift+Z), tool hotkeys (1-7, S), Save SVG export, cursor CSS,
//    regex hygiene, and 4-copy SHA-256 mirror parity.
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

describe('Wave 41 Whiteboard & Projector Ink Pro-Polish (2026-12-13)', () => {
  it('1. supports Sound Boxes template, Line/Circle/Size/Redo/Hotkeys, and Save SVG export in Whiteboard', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    const exportedBlobs = [];
    w.URL.createObjectURL = (blob) => { exportedBlobs.push(blob); return 'blob:https://packets.test/wb-' + exportedBlobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Phonics Whiteboard',
      words: [
        { word: 'splash', definition: 'Scatter water.' },
        { word: 'branch', definition: 'Tree limb.' },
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

    // Open Whiteboard via K
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    expect(boardPanel.hidden).toBe(false);

    // Switch template to Sound Boxes (Elkonin)
    boardPanel.querySelector('[data-awp-board-bg-btn="phonemes"]').click();
    expect(boardPanel.querySelector('.awp-board-canvas-wrap').getAttribute('data-awp-board-bg')).toBe('phonemes');
    const phLayer = boardPanel.querySelector('[data-awp-board-phonemes="1"]');
    expect(phLayer.style.display).toBe('');
    expect(phLayer.querySelectorAll('rect')).toHaveLength(6);
    expect(phLayer.querySelectorAll('circle')).toHaveLength(6);
    expect(boardPanel.querySelector('[data-awp-board-frayer="1"]').style.display).toBe('none');

    // Cycle stroke width via 's' hotkey: M (4) -> L (7)
    const sizeBtn = boardPanel.querySelector('[data-awp-board-size="1"]');
    expect(sizeBtn.getAttribute('data-awp-board-width')).toBe('4');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 's', bubbles: true }));
    expect(sizeBtn.getAttribute('data-awp-board-width')).toBe('7');
    expect(sizeBtn.textContent).toBe('L');

    // Select Line tool via hotkey '3' and draw a bold line
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '3', bubbles: true }));
    expect(svg.getAttribute('data-awp-board-tool')).toBe('line');
    svg.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 80, clientY: 380, bubbles: true }));
    svg.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 460, clientY: 380, bubbles: true }));
    svg.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 460, clientY: 380, bubbles: true }));
    const drawnLine = boardPanel.querySelector('[data-awp-board-ink="1"] line[data-awp-board-stroke="1"]');
    expect(drawnLine).not.toBeNull();
    expect(drawnLine.getAttribute('stroke-width')).toBe('7');
    expect(drawnLine.getAttribute('x2')).toBe('460');

    // Select Circle tool via hotkey '6' and draw an ellipse
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '6', bubbles: true }));
    expect(svg.getAttribute('data-awp-board-tool')).toBe('ellipse');
    svg.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 100, clientY: 80, bubbles: true }));
    svg.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 220, clientY: 180, bubbles: true }));
    svg.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 220, clientY: 180, bubbles: true }));
    const drawnEllipse = boardPanel.querySelector('[data-awp-board-ink="1"] ellipse[data-awp-board-stroke="1"]');
    expect(drawnEllipse).not.toBeNull();
    expect(drawnEllipse.getAttribute('rx')).toBe('60');
    expect(drawnEllipse.getAttribute('ry')).toBe('50');
    expect(boardPanel.querySelectorAll('[data-awp-board-stroke="1"]')).toHaveLength(2);

    // Ctrl+Z undoes ellipse; Ctrl+Y redoes ellipse
    const redoBtn = boardPanel.querySelector('[data-awp-board-redo="1"]');
    expect(redoBtn.disabled).toBe(true);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }));
    expect(boardPanel.querySelectorAll('[data-awp-board-stroke="1"]')).toHaveLength(1);
    expect(redoBtn.disabled).toBe(false);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'y', ctrlKey: true, bubbles: true }));
    expect(boardPanel.querySelectorAll('[data-awp-board-stroke="1"]')).toHaveLength(2);
    expect(redoBtn.disabled).toBe(true);

    // Erase tool (hotkey '8') hit-tests target stroke and allows Redo recovery
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '8', bubbles: true }));
    expect(svg.getAttribute('data-awp-board-tool')).toBe('erase');
    drawnEllipse.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 160, clientY: 130, bubbles: true }));
    svg.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 160, clientY: 130, bubbles: true }));
    expect(boardPanel.querySelectorAll('[data-awp-board-stroke="1"]')).toHaveLength(1);
    redoBtn.click();
    expect(boardPanel.querySelectorAll('[data-awp-board-stroke="1"]')).toHaveLength(2);

    // Save SVG snapshot exports standalone SVG with Sound Boxes template and strokes
    const saveBtn = boardPanel.querySelector('[data-awp-board-save="1"]');
    expect(saveBtn.disabled).toBe(false);
    saveBtn.click();
    expect(exportedBlobs).toHaveLength(1);
    const svgOut = await exportedBlobs[0].text();
    expect(svgOut).toContain('<svg xmlns="http://www.w3.org/2000/svg"');
    expect(svgOut).toContain('Sound Boxes (Elkonin)');
    expect(svgOut).toContain('<ellipse');
    expect(player.querySelector('.awp-status').textContent).toContain('SVG');
    api.close();

    // Offline HTML export carries new Wave 41 controls
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/wb41.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-board-bg-btn="phonemes"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-board-tool="ellipse"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-board-redo="1"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-board-save="1"]')).not.toBeNull();
  });

  it('2. upgrades Projector Ink overlay with Line, Circle, hit-test Erase, Size, Redo, hotkeys, Save SVG & mirror parity', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w41-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w41-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const drawLayer = d.getElementById('try-draw-layer');
    const drawBar = d.getElementById('try-draw-bar');
    presentBtn.hidden = false;
    presentBtn.click();

    // Activate Projector Ink via K
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    expect(drawBar.hidden).toBe(false);
    drawLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });

    // Cycle stroke thickness via 's' hotkey (4 -> 7)
    const sizeBtn = drawBar.querySelector('[data-try-draw-size="1"]');
    expect(sizeBtn.getAttribute('data-try-draw-width')).toBe('4');
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 's', bubbles: true }));
    expect(sizeBtn.getAttribute('data-try-draw-width')).toBe('7');

    // Hotkey '3' -> Line; draw a line
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '3', bubbles: true }));
    expect(drawLayer.getAttribute('data-try-draw-tool')).toBe('line');
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 100, clientY: 200, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 500, clientY: 200, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 500, clientY: 200, bubbles: true }));

    // Hotkey '6' -> Circle; draw an ellipse
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '6', bubbles: true }));
    expect(drawLayer.getAttribute('data-try-draw-tool')).toBe('ellipse');
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 200, clientY: 100, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 360, clientY: 220, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 360, clientY: 220, bubbles: true }));
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('2');
    const elp = drawLayer.querySelector('ellipse[data-try-draw-stroke="1"]');
    expect(elp).not.toBeNull();
    expect(elp.getAttribute('stroke-width')).toBe('7');

    // Ctrl+Z Undo & Ctrl+Shift+Z Redo
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }));
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('1');
    expect(drawBar.querySelector('[data-try-draw-redo="1"]').disabled).toBe(false);
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Z', ctrlKey: true, shiftKey: true, bubbles: true }));
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('2');

    // Hotkey '7' -> Erase; hit-test removes ellipse and Redo restores it
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '7', bubbles: true }));
    expect(drawLayer.getAttribute('data-try-draw-tool')).toBe('erase');
    elp.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 280, clientY: 160, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 280, clientY: 160, bubbles: true }));
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('1');
    drawBar.querySelector('[data-try-draw-redo="1"]').click();
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('2');

    // Save SVG exports standalone transparent SVG markup
    const beforeBlobs = blobs.length;
    drawBar.querySelector('[data-try-draw-save="1"]').click();
    expect(blobs.length).toBe(beforeBlobs + 1);
    const inkSvg = await blobs[blobs.length - 1].text();
    expect(inkSvg).toContain('<svg xmlns="http://www.w3.org/2000/svg"');
    expect(inkSvg).toContain('<ellipse');

    // Hygiene, erase cursor CSS, and 4-copy mirror parity
    expect(read('word_practice_ui.js')).not.toMatch(/\(\?<=/);
    expect(read('packets-try.js')).not.toMatch(/\(\?<=/);
    expect(read('packets.css')).toContain('.try-draw-layer.is-active[data-try-draw-tool="erase"]');
    for (const file of ['word_practice_ui.js', 'word_practice_module.js', 'packets-try.js', 'packets.css']) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        expect(sha256(`${dir}/${file}`)).toBe(rootHash);
      }
    }
  });
});
