// Wave 54 Classroom Polish & Ergonomics Refinement (2026-12-13):
// 1) Word Practice Presenter: active [aria-pressed=true] highlight parity for Spotlight & Parts in standard & High-Contrast CSS,
//    compact pill-clustered Whiteboard toolbar, and reverse Shift+B / Shift+C / Shift+V cycling on stage & whiteboard + offline HTML parity.
// 2) Teach-Together Present Mode: 1-click board template <select data-try-draw-bg-select="1"> synced bidirectionally with B / Shift+B / Shift+click,
//    reverse Shift+C ink color cycling, CSS styling, regex hygiene, and 4-copy SHA-256 mirror parity.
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

describe('Wave 54 Polish, 1-Click Template Picker & Reverse Cycling Refinement (2026-12-13)', () => {
  it('1. fixes active Spotlight/Parts CSS parity and supports Shift+C / Shift+V / Shift+B reverse cycling in Presenter + offline HTML', async () => {
    const src = read('word_practice_ui.js');
    expect(src).toMatch(/\.awp-spotlight-toggle[\s\S]*\.awp-morpheme-toggle[^\n]*\[aria-pressed=true\]\{background:#1e3a8a/);
    expect(src).toMatch(/theme-contrast[^\n]*\.awp-spotlight-toggle[\s\S]*\.awp-morpheme-toggle[^\n]*\[aria-pressed=true\]\{background:#ff0/);

    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Refinement Check Deck',
      words: [
        { word: 'helpful', definition: 'Ready to help.' },
        { word: 'preview', definition: 'See ahead of time.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, cardTheme: 'paper', cardTransition: 'gentle' },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');

    // Stage forward & reverse theme cycling (C / Shift+C)
    expect(stage.dataset.awpCardTheme).toBe('paper');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(stage.dataset.awpCardTheme).toBe('cream');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'C', shiftKey: true, bubbles: true }));
    expect(stage.dataset.awpCardTheme).toBe('paper');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'C', shiftKey: true, bubbles: true }));
    expect(stage.dataset.awpCardTheme).toBe('midnight');

    // Stage forward & reverse transition cycling (V / Shift+V)
    expect(stage.dataset.awpTransition).toBe('gentle');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(stage.dataset.awpTransition).toBe('slide');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'V', shiftKey: true, bubbles: true }));
    expect(stage.dataset.awpTransition).toBe('gentle');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'V', shiftKey: true, bubbles: true }));
    expect(stage.dataset.awpTransition).toBe('none');

    // Whiteboard reverse template (Shift+B) and reverse color (Shift+C)
    const boardPanel = player.querySelector('[data-awp-board="1"]');
    const wrap = boardPanel.querySelector('.awp-board-canvas-wrap');
    const activeColor = () => boardPanel.querySelector('[data-awp-board-color][aria-pressed="true"]').getAttribute('data-awp-board-color');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    expect(wrap.getAttribute('data-awp-board-bg')).toBe('dots');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'B', shiftKey: true, bubbles: true }));
    expect(wrap.getAttribute('data-awp-board-bg')).toBe('blank');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'B', shiftKey: true, bubbles: true }));
    expect(wrap.getAttribute('data-awp-board-bg')).toBe('sequence');

    expect(activeColor()).toBe('#1e3a8a');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'C', shiftKey: true, bubbles: true }));
    expect(activeColor()).toBe('#111827');
    api.close();

    // Offline HTML export ships compact board bar & Spotlight/Parts active rules
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    expect(offlineHtml).toContain('.awp-spotlight-toggle');
    expect(offlineHtml).toContain('.awp-morpheme-toggle');
  });

  it('2. adds 1-click template <select> synced with B / Shift+B / Shift+click and Shift+C in Present Mode with mirror parity', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w54-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w54-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    presentBtn.hidden = false;
    presentBtn.click();

    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    const drawLayer = d.getElementById('try-draw-layer');
    const drawBar = d.getElementById('try-draw-bar');
    const bgBtn = drawBar.querySelector('[data-try-draw-bg="1"]');
    const bgSelect = drawBar.querySelector('[data-try-draw-bg-select="1"]');
    expect(bgSelect).not.toBeNull();
    expect(bgSelect.options).toHaveLength(10);
    expect(bgSelect.value).toBe('clear');

    // 1-click jump straight to Frayer 4 via <select>
    bgSelect.value = 'frayer';
    bgSelect.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(drawLayer.getAttribute('data-try-draw-bg')).toBe('frayer');
    expect(drawLayer.querySelector('[data-try-draw-frayer="1"]').getAttribute('display')).toBe('');
    expect(bgBtn.textContent).toBe('Board: Frayer 4');

    // 1-click jump straight to Sequence 4 via <select>
    bgSelect.value = 'sequence';
    bgSelect.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(drawLayer.getAttribute('data-try-draw-bg')).toBe('sequence');
    expect(bgBtn.textContent).toBe('Board: Sequence 4');

    // Shift+click on bgBtn steps backward to Venn 2 and syncs <select>
    bgBtn.dispatchEvent(new w.MouseEvent('click', { shiftKey: true, bubbles: true }));
    expect(drawLayer.getAttribute('data-try-draw-bg')).toBe('venn');
    expect(bgSelect.value).toBe('venn');

    // Shift+B steps backward to T-Chart and syncs <select>
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'B', shiftKey: true, bubbles: true }));
    expect(drawLayer.getAttribute('data-try-draw-bg')).toBe('tchart');
    expect(bgSelect.value).toBe('tchart');

    // Shift+C steps ink color backward (#dc2626 -> #111827)
    const activeTryColor = () => drawBar.querySelector('[data-try-draw-color][aria-pressed="true"]').getAttribute('data-try-draw-color');
    expect(activeTryColor()).toBe('#dc2626');
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'C', shiftKey: true, bubbles: true }));
    expect(activeTryColor()).toBe('#111827');

    // CSS rule, regex hygiene, and 4-copy SHA-256 mirror parity
    expect(read('packets.css')).toContain('.try-draw-bg-select');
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
