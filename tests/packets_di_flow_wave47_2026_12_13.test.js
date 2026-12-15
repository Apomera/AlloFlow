// Wave 47 Syllable-Type Phonics Chips, Copy Lesson Summary & Full Teach-Together Board Parity (2026-12-13):
// 1) Word Practice Presenter: Orton-Gillingham syllable-type chips (CL, OP, V-e, VR, VT, C-le) when Syllables (Q) is active,
//    plus 1-click Copy Lesson Summary on Round Complete & offline HTML export parity.
// 2) Teach-Together Present Mode: Sound Boxes & Word Parts whiteboard templates (with SVG export parity),
//    Elapsed Lesson Clock (#try-clock) on Quick Projector Dock, regex hygiene, and 4-copy SHA-256 mirror parity.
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

describe('Wave 47 Syllable-Type Chips, Lesson Summary & Teach-Together Board Parity (2026-12-13)', () => {
  it('1. classifies all 6 Orton-Gillingham syllable types under Q and copies structured Lesson Summary on Round Complete', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Six Syllable Types',
      words: [
        { word: 'table', definition: 'Flat surface on legs.' },
        { word: 'make', definition: 'Build or create.' },
        { word: 'train', definition: 'Connected rail cars.' },
        { word: 'star', definition: 'Glowing ball of gas.' },
        { word: 'unhelpful', definition: 'Not giving help.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const getTypes = () => [...player.querySelectorAll('[data-awp-syl-type]')].map((el) => el.getAttribute('data-awp-syl-type'));

    // Toggle Syllables ON (Q) -> table: OP + C-le
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'q', bubbles: true }));
    expect(getTypes()).toEqual(['OP', 'C-le']);

    // Mark "table" for review, then check make (V-e), train (VT), star (VR), unhelpful (CL, CL, CL)
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'm', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(getTypes()).toEqual(['V-e']);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(getTypes()).toEqual(['VT']);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(getTypes()).toEqual(['VR']);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(getTypes()).toEqual(['CL', 'CL', 'CL']);

    // Turn Q off -> removes syllable-type tag row cleanly
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'q', bubbles: true }));
    expect(player.querySelector('[data-awp-syllable-types="1"]')).toBeNull();

    // Finish round -> Copy lesson summary appears and generates teacher-ready RTI note
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    const copySumBtn = player.querySelector('[data-awp-copy-summary="1"]');
    expect(copySumBtn).not.toBeNull();
    expect(copySumBtn.hidden).toBe(false);
    copySumBtn.click();
    expect(copySumBtn.dataset.awpLastSummary).toContain('Six Syllable Types — Lesson Summary');
    expect(copySumBtn.dataset.awpLastSummary).toContain('Solid: 4/5 (80%)');
    expect(copySumBtn.dataset.awpLastSummary).toContain('Marked for review (1): table');
    api.close();

    // Offline HTML export ships Copy lesson summary
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w47.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-copy-summary="1"]')).not.toBeNull();
  });

  it('2. adds Sound Boxes & Word Parts ink boards (with SVG export) and Elapsed Lesson Clock (#try-clock) to Teach-Together Present Mode', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w47-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w47-try-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const clockBtn = d.getElementById('try-clock');
    const drawLayer = d.getElementById('try-draw-layer');
    const drawBar = d.getElementById('try-draw-bar');
    presentBtn.hidden = false;
    presentBtn.click();

    // Elapsed Lesson Clock on Quick Projector Dock
    expect(clockBtn).not.toBeNull();
    expect(clockBtn.getAttribute('aria-pressed')).toBe('true');
    clockBtn.click();
    expect(clockBtn.getAttribute('aria-pressed')).toBe('false');
    clockBtn.dispatchEvent(new w.MouseEvent('click', { shiftKey: true, bubbles: true }));
    expect(clockBtn.getAttribute('aria-pressed')).toBe('true');
    expect(clockBtn.textContent).toContain('0:00');

    // Draw (K) -> cycle B 5x to Sound Boxes, draw stroke, export SVG
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    const bgBtn = drawBar.querySelector('[data-try-draw-bg="1"]');
    for (let i = 0; i < 5; i++) w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    expect(bgBtn.textContent).toBe('Board: Sound Boxes');
    expect(drawLayer.querySelector('[data-try-draw-phonemes="1"]').getAttribute('display')).toBe('');

    drawLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 110, clientY: 140, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 160, clientY: 160, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 160, clientY: 160, bubbles: true }));
    const prevBlobs = blobs.length;
    drawBar.querySelector('[data-try-draw-save="1"]').click();
    expect(blobs.length).toBe(prevBlobs + 1);
    expect(await blobs[blobs.length - 1].text()).toContain('Sound Boxes (Elkonin)');

    // Press B 1 more time -> Board: Word Parts + SVG export
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    expect(bgBtn.textContent).toBe('Board: Word Parts');
    expect(drawLayer.querySelector('[data-try-draw-morphemes="1"]').getAttribute('display')).toBe('');
    drawBar.querySelector('[data-try-draw-save="1"]').click();
    expect(await blobs[blobs.length - 1].text()).toContain('Word Parts (Morphology)');

    // Regex hygiene and 4-copy SHA-256 mirror parity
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
