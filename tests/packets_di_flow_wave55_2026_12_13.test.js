// Wave 55 Per-Slide Projector Ink, Think Timer +10s Extend & UDL Scaffolds Summary Log (2026-12-13):
// 1) Word Practice Presenter: Think Timer +10s extend ([data-awp-think-add="10"]), automatic UDL/Science-of-Reading
//    scaffolds log & review morpheme breakdown in Copy/Download Lesson Summary, plus offline HTML parity.
// 2) Teach-Together Present Mode: Per-Slide vs. Shared Projector Ink scope ([data-try-draw-scope="1"]) saving & swapping
//    independent strokes per slide across slide navigation, Dock Reset purge, Think Timer +10s extend ([data-try-think-add="10"]),
//    regex hygiene & 4-copy SHA-256 mirror parity.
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

describe('Wave 55 Per-Slide Ink Scope, Think +10s Extend & UDL Scaffolds Log (2026-12-13)', () => {
  it('1. extends Think Timer by +10s and logs used UDL scaffolds + morpheme breakdown in Word Practice Lesson Summary', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w55-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Tier 2 Morpheme & Scaffolds Deck',
      words: [
        { word: 'unhelpful', definition: 'Not giving help.' },
        { word: 'preview', definition: 'Look at before.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');

    // Open Think timer (W), start 5s, extend +10s -> 0:15, extend +10s -> 0:25
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'w', bubbles: true }));
    const thinkBadge = player.querySelector('[data-awp-think-badge="1"]');
    const add10Btn = player.querySelector('[data-awp-think-add="10"]');
    expect(add10Btn).not.toBeNull();
    player.querySelector('[data-awp-think-preset="5"]').click();
    expect(thinkBadge.textContent).toContain('0:05');
    add10Btn.click();
    expect(thinkBadge.textContent).toContain('0:15');
    add10Btn.click();
    expect(thinkBadge.textContent).toContain('0:25');
    player.querySelector('[data-awp-think-reset="1"]').click();

    // Activate UDL scaffolds (Vowels Y, Morphemes Shift+Q, Spotlight Shift+P), mark 'unhelpful' for review (M), finish round
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'y', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Q', shiftKey: true, bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'P', shiftKey: true, bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'm', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));

    const copyBtn = player.querySelector('[data-awp-copy-summary="1"]');
    copyBtn.click();
    const summary = copyBtn.dataset.awpLastSummary || '';
    expect(summary).toContain('Scaffolds used: Vowels, Morphemes, Spotlight');
    expect(summary).toContain('Morpheme breakdown (review): unhelpful (un- + help + -ful)');

    // Download summary (.txt) carries the exact same scaffolds & morpheme breakdown
    player.querySelector('[data-awp-download-summary="1"]').click();
    expect(blobs).toHaveLength(1);
    const dlText = await blobs[0].text();
    expect(dlText).toContain('Scaffolds used: Vowels, Morphemes, Spotlight');
    expect(dlText).toContain('Morpheme breakdown (review): unhelpful (un- + help + -ful)');
    api.close();

    // Offline HTML export ships +10s button
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w55.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-think-add="10"]')).not.toBeNull();
  });

  it('2. adds Per-Slide Projector Ink scope and Think Timer +10s extend in Teach-Together Present Mode with mirror parity', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w55-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    const channels = [];
    w.BroadcastChannel = class FakeBC {
      constructor(name) { this.name = name; this.onmessage = null; channels.push(this); }
      postMessage() {}
      close() {}
    };
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><script id="packet-manifest" type="application/json">{"kind":"alloflow-packet-manifest"}</script><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w55-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    presentBtn.hidden = false;
    presentBtn.click();

    // Think Timer +10s extend
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'w', bubbles: true }));
    const readout = d.querySelector('[data-try-think-readout="1"]');
    const add10 = d.querySelector('[data-try-think-add="10"]');
    expect(add10).not.toBeNull();
    d.querySelector('[data-try-think-preset="5"]').click();
    expect(readout.textContent).toContain('0:05');
    add10.click();
    expect(readout.textContent).toContain('0:15');
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'w', bubbles: true }));

    // Simulate Slide 1 via BroadcastChannel preview-bar message
    const bc = channels[channels.length - 1];
    const sendBar = (idx) => bc.onmessage({
      data: {
        type: 'preview-bar',
        id: 'blob:https://packets.test/w55-preview',
        bar: { nav: { started: true, index: idx, total: 3, canPrev: idx > 0, canNext: idx < 2 }, where: 'Item ' + (idx + 1) },
      },
    });
    sendBar(0);

    // Open Draw (K), switch to Per-Slide scope, draw 2 strokes on Slide 1
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    const drawLayer = d.getElementById('try-draw-layer');
    const scopeBtn = d.querySelector('[data-try-draw-scope="1"]');
    expect(scopeBtn.textContent).toBe('Shared');
    scopeBtn.click();
    expect(scopeBtn.getAttribute('data-try-draw-scope-mode')).toBe('slide');
    expect(scopeBtn.textContent).toBe('Slide 1');

    drawLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    for (const y of [120, 220]) {
      drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 120, clientY: y, bubbles: true }));
      drawLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 280, clientY: y + 20, bubbles: true }));
      drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 280, clientY: y + 20, bubbles: true }));
    }
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('2');

    // Navigate to Slide 2 -> fresh blank canvas (0 strokes), draw 1 stroke on Slide 2
    sendBar(1);
    expect(scopeBtn.textContent).toBe('Slide 2');
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('0');
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 300, clientY: 300, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 460, clientY: 340, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 460, clientY: 340, bubbles: true }));
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('1');

    // Navigate back to Slide 1 -> original 2 strokes restored cleanly!
    sendBar(0);
    expect(scopeBtn.textContent).toBe('Slide 1');
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('2');

    // Dock Reset purges all slides' stored ink cleanly
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    d.querySelector('[data-try-dock-btn="reset"]').click();
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('0');
    sendBar(1);
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('0');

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
