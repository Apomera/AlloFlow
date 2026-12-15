// Wave 50 Graphic Organizer Whiteboards (T-Chart & Venn 2) + Direct Instruction 3-2-1 Choral Signal (2026-12-13):
// 1) Word Practice Presenter: T-Chart & Venn 2 whiteboard templates with Stamp word + SVG export,
//    plus DI ribbon 3-2-1 Signal visual choral response countdown (3 -> 2 -> 1 -> Together!) & offline HTML parity.
// 2) Teach-Together Present Mode: T-Chart (7th B press) & Venn 2 (8th B press) projector ink boards + SVG export,
//    DI pill 3-2-1 Signal (#try-signal-badge), @media print hiding, regex hygiene, and 4-copy SHA-256 mirror parity.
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

describe('Wave 50 T-Chart, Venn 2 & 3-2-1 Choral Signal Parity (2026-12-13)', () => {
  it('1. adds T-Chart & Venn 2 boards and 3-2-1 Choral Signal in Word Practice Presenter + offline HTML', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w50-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Organizers & Signal Deck',
      words: [
        { word: 'habitat', definition: 'Natural home.' },
        { word: 'climate', definition: 'Usual weather.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const boardPanel = player.querySelector('[data-awp-board="1"]');
    const tchartLayer = boardPanel.querySelector('[data-awp-board-tchart="1"]');
    const vennLayer = boardPanel.querySelector('[data-awp-board-venn="1"]');
    const stampWordBtn = boardPanel.querySelector('[data-awp-board-stamp="1"]');

    // Open Whiteboard (K), switch to T-Chart, stamp word, export SVG
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    boardPanel.querySelector('[data-awp-board-bg-btn="tchart"]').click();
    expect(tchartLayer.style.display).toBe('');
    expect(vennLayer.style.display).toBe('none');
    stampWordBtn.click();
    boardPanel.querySelector('[data-awp-board-save="1"]').click();
    expect(blobs).toHaveLength(1);
    const tchartSvg = await blobs[0].text();
    expect(tchartSvg).toContain('Column A');
    expect(tchartSvg).toContain('Column B');
    expect(tchartSvg).toContain('habitat');

    // Switch to Venn 2, stamp word, export SVG
    boardPanel.querySelector('[data-awp-board-bg-btn="venn"]').click();
    expect(tchartLayer.style.display).toBe('none');
    expect(vennLayer.style.display).toBe('');
    stampWordBtn.click();
    boardPanel.querySelector('[data-awp-board-save="1"]').click();
    expect(blobs).toHaveLength(2);
    const vennSvg = await blobs[1].text();
    expect(vennSvg).toContain('Topic A');
    expect(vennSvg).toContain('Both');
    expect(vennSvg).toContain('Topic B');
    expect(vennSvg).toContain('habitat');

    // Close Whiteboard, open DI ribbon (I), trigger 3-2-1 Signal and step through scheduled timers deterministically
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'i', bubbles: true }));
    const signalBtn = player.querySelector('[data-awp-signal-btn="1"]');
    const signalBadge = player.querySelector('[data-awp-signal-badge="1"]');
    expect(signalBtn).not.toBeNull();
    expect(signalBadge.hidden).toBe(true);

    const origSetTimeout = w.setTimeout.bind(w);
    const origClearTimeout = w.clearTimeout.bind(w);
    const queued = [];
    let nextTid = 5000;
    w.setTimeout = (fn, ms) => {
      const id = ++nextTid;
      queued.push({ id, fn, ms, cleared: false });
      return id;
    };
    w.clearTimeout = (id) => {
      const entry = queued.find((q) => q.id === id);
      if (entry) entry.cleared = true;
    };
    try {
      signalBtn.click();
      expect(queued.map((q) => q.ms)).toEqual([0, 650, 1300, 1950, 3400]);

      const steps = [];
      for (const q of queued) {
        if (!q.cleared) q.fn();
        steps.push({ hidden: signalBadge.hidden, step: signalBadge.dataset.awpSignalStep || '', text: signalBadge.textContent });
      }
      expect(steps[0]).toEqual({ hidden: false, step: '3', text: '3' });
      expect(steps[1]).toEqual({ hidden: false, step: '2', text: '2' });
      expect(steps[2]).toEqual({ hidden: false, step: '1', text: '1' });
      expect(steps[3]).toEqual({ hidden: false, step: 'go', text: 'Together!' });
      expect(steps[4].hidden).toBe(true);

      // Pause screen (.) cancels an in-flight signal immediately
      queued.length = 0;
      signalBtn.click();
      queued[0].fn();
      expect(signalBadge.hidden).toBe(false);
      player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
      expect(signalBadge.hidden).toBe(true);
      expect(queued.every((q) => q.cleared)).toBe(true);
    } finally {
      w.setTimeout = origSetTimeout;
      w.clearTimeout = origClearTimeout;
    }

    api.close();

    // Offline HTML export ships T-Chart, Venn 2, and 3-2-1 Signal
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w50.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-board-bg-btn="tchart"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-board-bg-btn="venn"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-signal-btn="1"]')).not.toBeNull();
  });

  it('2. adds T-Chart & Venn 2 boards and 3-2-1 Choral Signal in Teach-Together Present Mode with mirror parity', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w50-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    const blobs = [];
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w50-frame-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    presentBtn.hidden = false;
    presentBtn.click();

    // Open Projector Ink (K), draw one stroke so Save SVG is enabled
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    const drawLayer = d.getElementById('try-draw-layer');
    drawLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 200, clientY: 220, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 340, clientY: 260, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 340, clientY: 260, bubbles: true }));

    // Press B 7 times -> T-Chart (index 7); verify SVG export contains Column A / Column B
    const saveBtn = d.querySelector('[data-try-draw-save="1"]');
    for (let i = 0; i < 7; i += 1) {
      w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    }
    expect(drawLayer.getAttribute('data-try-draw-bg')).toBe('tchart');
    expect(drawLayer.querySelector('[data-try-draw-tchart="1"]').getAttribute('display')).toBe('');
    expect(drawLayer.querySelector('[data-try-draw-venn="1"]').getAttribute('display')).toBe('none');
    const beforeTchart = blobs.length;
    saveBtn.click();
    expect(blobs.length).toBe(beforeTchart + 1);
    const tryTchartSvg = await blobs[blobs.length - 1].text();
    expect(tryTchartSvg).toContain('Column A');
    expect(tryTchartSvg).toContain('Column B');

    // Press B once more (8th) -> Venn 2 (index 8); verify SVG export contains Topic A / Both / Topic B
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    expect(drawLayer.getAttribute('data-try-draw-bg')).toBe('venn');
    expect(drawLayer.querySelector('[data-try-draw-venn="1"]').getAttribute('display')).toBe('');
    const beforeVenn = blobs.length;
    saveBtn.click();
    expect(blobs.length).toBe(beforeVenn + 1);
    const tryVennSvg = await blobs[blobs.length - 1].text();
    expect(tryVennSvg).toContain('Topic A');
    expect(tryVennSvg).toContain('Both');
    expect(tryVennSvg).toContain('Topic B');

    // Exit Draw (Esc), open DI phase pill (I), trigger 3-2-1 Signal
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'i', bubbles: true }));
    const signalBtn = d.querySelector('[data-try-signal-btn="1"]');
    const signalBadge = d.getElementById('try-signal-badge');
    expect(signalBtn).not.toBeNull();
    expect(signalBadge.hidden).toBe(true);

    const origSetTimeout = w.setTimeout.bind(w);
    const origClearTimeout = w.clearTimeout.bind(w);
    const queued = [];
    let nextTid = 7000;
    w.setTimeout = (fn, ms) => {
      const id = ++nextTid;
      queued.push({ id, fn, ms, cleared: false });
      return id;
    };
    w.clearTimeout = (id) => {
      const entry = queued.find((q) => q.id === id);
      if (entry) entry.cleared = true;
    };
    try {
      signalBtn.click();
      expect(queued.map((q) => q.ms)).toEqual([0, 650, 1300, 1950, 3450]);
      const seen = [];
      for (const q of queued) {
        if (!q.cleared) q.fn();
        seen.push({ hidden: signalBadge.hidden, step: signalBadge.getAttribute('data-try-signal-step') || '', text: signalBadge.textContent });
      }
      expect(seen[0]).toEqual({ hidden: false, step: '3', text: '3' });
      expect(seen[1]).toEqual({ hidden: false, step: '2', text: '2' });
      expect(seen[2]).toEqual({ hidden: false, step: '1', text: '1' });
      expect(seen[3]).toEqual({ hidden: false, step: 'go', text: 'Together!' });
      expect(seen[4].hidden).toBe(true);

      // Pause screen (.) cancels an in-flight signal immediately
      queued.length = 0;
      signalBtn.click();
      queued[0].fn();
      expect(signalBadge.hidden).toBe(false);
      w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
      expect(signalBadge.hidden).toBe(true);
      expect(queued.every((q) => q.cleared)).toBe(true);
    } finally {
      w.setTimeout = origSetTimeout;
      w.clearTimeout = origClearTimeout;
    }

    // Print hiding in packets.css, regex hygiene, and 4-copy SHA-256 mirror parity
    const css = read('packets.css');
    expect(css).toMatch(/@media print[\s\S]*\.try-signal-badge/);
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
