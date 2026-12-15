// Wave 45 Classroom Reveal Shade, Projector Ink Text Labels & Soft Think-Timer Chime (2026-12-13):
// 1) Word Practice Presenter: Reveal Shade (O, draggable/keyboard slider, Tools badge, overlay isolation, offline export)
//    and soft WebAudio Think-Timer Chime toggle (Chime: On/Off).
// 2) Teach-Together Present Mode: Reveal Shade (O, slider keys, Pause/Exit lifecycle), Projector Ink Text tool
//    (hotkey 8, inline input -> SVG <text> commit, Undo/Redo, SVG export), Think-Timer Chime toggle, CSS print hiding,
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

describe('Wave 45 Reveal Shade, Projector Ink Text & Think-Timer Chime (2026-12-13)', () => {
  it('1. wires Reveal Shade (O, slider keys, overlay hiding) and Think-Timer Chime in Word Practice Presenter + offline HTML', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Shade & Chime Deck',
      words: [
        { word: 'habitat', definition: 'Natural home of a plant or animal.' },
        { word: 'canopy', definition: 'Upper layer of trees in a forest.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const toolsBtn = player.querySelector('[data-awp-tools-toggle="1"]');
    const shadePanel = player.querySelector('[data-awp-shade="1"]');
    const shadeHandle = player.querySelector('[data-awp-shade-handle="1"]');
    expect(shadePanel.hidden).toBe(true);

    // Press O -> shows Reveal Shade at 50% and increments Tools badge
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'o', bubbles: true }));
    expect(shadePanel.hidden).toBe(false);
    expect(shadeHandle.getAttribute('aria-valuenow')).toBe('50');
    expect(toolsBtn.dataset.awpToolsActive).toBe('1');

    // Keyboard slider moves shade smoothly (ArrowDown -> 55, Home -> 10, End -> 95)
    shadeHandle.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(shadeHandle.getAttribute('aria-valuenow')).toBe('55');
    expect(shadePanel.style.height).toBe('45%');
    shadeHandle.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(shadeHandle.getAttribute('aria-valuenow')).toBe('10');
    shadeHandle.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(shadeHandle.getAttribute('aria-valuenow')).toBe('95');

    // Opening Whiteboard hides Shade; closing Whiteboard restores Shade
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    expect(shadePanel.hidden).toBe(true);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(shadePanel.hidden).toBe(false);

    // Think-Timer Chime toggle
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'w', bubbles: true }));
    const chimeBtn = player.querySelector('[data-awp-think-chime="1"]');
    expect(chimeBtn).not.toBeNull();
    expect(chimeBtn.getAttribute('aria-pressed')).toBe('true');
    expect(chimeBtn.textContent).toBe('Chime: On');
    chimeBtn.click();
    expect(chimeBtn.getAttribute('aria-pressed')).toBe('false');
    expect(chimeBtn.textContent).toBe('Chime: Off');
    chimeBtn.click();
    expect(chimeBtn.getAttribute('aria-pressed')).toBe('true');
    api.close();

    // Offline HTML export carries Shade & Chime controls
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w45.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-shade-toggle="1"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-shade="1"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-think-chime="1"]')).not.toBeNull();
  });

  it('2. wires Reveal Shade (O), Projector Ink Text tool (8), and Think-Timer Chime in Teach-Together Present Mode', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w45-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w45-try-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const shadePanel = d.getElementById('try-shade');
    const shadeHandle = d.getElementById('try-shade-handle');
    const drawLayer = d.getElementById('try-draw-layer');
    const drawBar = d.getElementById('try-draw-bar');
    presentBtn.hidden = false;
    presentBtn.click();

    // Press O -> shows Reveal Shade, keyboard adjusts slider, Pause hides & restores
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'o', bubbles: true }));
    expect(shadePanel.hidden).toBe(false);
    expect(shadeHandle.getAttribute('aria-valuenow')).toBe('50');
    shadeHandle.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(shadeHandle.getAttribute('aria-valuenow')).toBe('45');
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(shadePanel.hidden).toBe(true);
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(shadePanel.hidden).toBe(false);

    // Activate Draw (K), switch to Text via hotkey 8, click & commit SVG label
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '8', bubbles: true }));
    expect(drawLayer.getAttribute('data-try-draw-tool')).toBe('text');
    drawLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 250, clientY: 180, bubbles: true }));
    const txtInp = d.querySelector('[data-try-draw-text-input="1"]');
    expect(txtInp).not.toBeNull();
    txtInp.value = 'Main idea';
    txtInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(d.querySelector('[data-try-draw-text-input="1"]')).toBeNull();
    const committed = drawLayer.querySelector('text[data-try-draw-stroke="1"]');
    expect(committed).not.toBeNull();
    expect(committed.textContent).toBe('Main idea');
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('1');

    // Save SVG includes committed text label; Undo/Redo works cleanly
    const beforeBlobs = blobs.length;
    drawBar.querySelector('[data-try-draw-save="1"]').click();
    expect(blobs.length).toBe(beforeBlobs + 1);
    const svgOut = await blobs[blobs.length - 1].text();
    expect(svgOut).toContain('Main idea');
    drawBar.querySelector('[data-try-draw-undo="1"]').click();
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('0');
    drawBar.querySelector('[data-try-draw-redo="1"]').click();
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('1');

    // Think-Timer Chime toggle in #try-think-pill
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'w', bubbles: true }));
    const tryChimeBtn = d.querySelector('[data-try-think-chime="1"]');
    expect(tryChimeBtn).not.toBeNull();
    expect(tryChimeBtn.getAttribute('aria-pressed')).toBe('true');
    tryChimeBtn.click();
    expect(tryChimeBtn.getAttribute('aria-pressed')).toBe('false');
    expect(tryChimeBtn.textContent).toBe('Chime: Off');

    // CSS rules, regex hygiene, and 4-copy mirror parity
    expect(read('packets.css')).toContain('.try-shade-panel');
    expect(read('packets.css')).toContain('.try-draw-text-input');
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
