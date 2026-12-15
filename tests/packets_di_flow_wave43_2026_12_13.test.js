// Wave 43 Teach-Together Present Mode Parity Polish (2026-12-13):
// 1) Board Backdrop toggle (Overlay / White / Dots, hotkey B while drawing) on Projector Ink bar,
//    embedded into SVG/PNG exports, and auto-reset to transparent overlay on Done/Escape.
// 2) Response Routine chips (Choral / Partner / Silent / Cold Call) inside Teach-Together DI phase pill.
// 3) CSS parity, regex hygiene, and 4-copy SHA-256 mirror parity.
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

describe('Wave 43 Teach-Together Present Mode Backdrop & Response Cues (2026-12-13)', () => {
  it('cycles Board Backdrop (Overlay -> White -> Dots via B/click), embeds in SVG, auto-resets on Done, and wires DI Response Cues', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w43-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w43-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const drawLayer = d.getElementById('try-draw-layer');
    const drawBar = d.getElementById('try-draw-bar');
    const diPill = d.getElementById('try-di-phase-pill');
    presentBtn.hidden = false;
    presentBtn.click();

    // Activate Ink overlay (K) -> Board defaults to transparent Overlay
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    const bgBtn = drawBar.querySelector('[data-try-draw-bg="1"]');
    expect(bgBtn).not.toBeNull();
    expect(bgBtn.textContent).toBe('Board: Overlay');
    expect(drawLayer.getAttribute('data-try-draw-bg')).toBe('clear');

    // Press B -> cycles to White, press B again -> cycles to Dots
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    expect(bgBtn.textContent).toBe('Board: White');
    expect(bgBtn.getAttribute('aria-pressed')).toBe('true');
    expect(drawLayer.getAttribute('data-try-draw-bg')).toBe('white');

    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    expect(bgBtn.textContent).toBe('Board: Dots');
    expect(drawLayer.getAttribute('data-try-draw-bg')).toBe('dots');

    // Draw stroke and Save SVG -> includes Dots pattern backdrop
    drawLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 120, clientY: 120, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 300, clientY: 200, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 300, clientY: 200, bubbles: true }));
    const prevBlobs = blobs.length;
    drawBar.querySelector('[data-try-draw-save="1"]').click();
    expect(blobs.length).toBe(prevBlobs + 1);
    const svgText = await blobs[blobs.length - 1].text();
    expect(svgText).toContain('id="tryDots"');

    // Exiting active draw (Done / Escape) auto-resets opaque backdrop to clear so packet shows underneath!
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(drawLayer.getAttribute('data-try-draw-bg')).toBe('clear');
    expect(drawLayer.hidden).toBe(false);

    // Open DI phase pill (I) and select Response Routine chips
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'i', bubbles: true }));
    expect(diPill.hidden).toBe(false);
    expect(diPill.getAttribute('data-try-response-cue')).toBe('choral');
    const coldBtn = diPill.querySelector('[data-try-cue="coldcall"]');
    expect(coldBtn).not.toBeNull();
    coldBtn.click();
    expect(coldBtn.getAttribute('aria-pressed')).toBe('true');
    expect(diPill.getAttribute('data-try-response-cue')).toBe('coldcall');

    // CSS backdrop rules, regex hygiene, and 4-copy mirror parity
    expect(read('packets.css')).toContain('.try-draw-layer[data-try-draw-bg="dots"]');
    expect(read('packets.css')).toContain('.try-di-cue-btn[aria-pressed="true"]');
    expect(read('packets-try.js')).not.toMatch(/\(\?<=/);
    for (const file of ['packets-try.js', 'packets.css']) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        expect(sha256(`${dir}/${file}`)).toBe(rootHash);
      }
    }
  });
});
