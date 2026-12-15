// Wave 48 Science-of-Reading Heart Word Mode, Downloadable Lesson Summary & Classroom Stamps (2026-12-13):
// 1) Word Practice Presenter: Heart Word mode (Shift+H / Tools tray) with clickable tricky letters (zero textContent
//    mutation, per-card session persistence, composes with Vowels/Syllables), Download summary (.txt) with Heart letters,
//    and offline HTML export parity.
// 2) Teach-Together Present Mode: Classroom Stamp tool (hotkey 9, cycling Heart / Check / Star), Undo/Redo, SVG export,
//    cursor CSS, regex hygiene, and 4-copy SHA-256 mirror parity.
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

describe('Wave 48 Heart Word Mode, Downloadable Summary & Classroom Stamps (2026-12-13)', () => {
  it('1. marks tricky Heart Word letters (Shift+H) without mutating textContent, persists per slide, and downloads .txt summary', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w48-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Heart Words Set',
      words: [
        { word: 'said', definition: 'Past tense of say.' },
        { word: 'could', definition: 'Was able to.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');
    const toolsBtn = player.querySelector('[data-awp-tools-toggle="1"]');

    // Enable Heart Word mode via Shift+H
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'H', shiftKey: true, bubbles: true }));
    expect(stage.dataset.awpHeartMode).toBe('true');
    expect(toolsBtn.dataset.awpToolsActive).toBe('1');
    expect(player.querySelector('.awp-word').textContent).toBe('said');

    // Click 'a' (idx 1) and 'i' (idx 2) -> hearts placed, still on Card 1 of 2
    const chars = [...player.querySelectorAll('.awp-heart-ch')];
    expect(chars.map((c) => c.textContent)).toEqual(['s', 'a', 'i', 'd']);
    chars[1].click();
    chars[2].click();
    expect(chars[1].dataset.awpHearted).toBe('true');
    expect(chars[2].dataset.awpHearted).toBe('true');
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 1 of 2');
    expect(player.querySelector('.awp-word').textContent).toBe('said');

    // Move to slide 2 and back to slide 1 -> hearts persist on 'a' and 'i'!
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(player.querySelector('.awp-word').textContent).toBe('could');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    const restored = [...player.querySelectorAll('.awp-heart-ch[data-awp-hearted="true"]')].map((c) => c.textContent);
    expect(restored).toEqual(['a', 'i']);

    // Turn off Heart Word mode -> unwraps spans cleanly
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'H', shiftKey: true, bubbles: true }));
    expect(player.querySelectorAll('.awp-heart-ch')).toHaveLength(0);

    // Finish round & click Download summary -> downloads .txt including Heart letters!
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    const dlBtn = player.querySelector('[data-awp-download-summary="1"]');
    expect(dlBtn).not.toBeNull();
    expect(dlBtn.hidden).toBe(false);
    dlBtn.click();
    expect(blobs).toHaveLength(1);
    const txt = await blobs[0].text();
    expect(txt).toContain('Heart Words Set — Lesson Summary');
    expect(txt).toContain('Heart letters marked: said (a, i)');
    expect(player.querySelector('.awp-status').textContent).toContain('downloaded');
    api.close();

    // Offline HTML export carries Hearts & Download summary
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w48.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-heart-toggle="1"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-download-summary="1"]')).not.toBeNull();
  });

  it('2. adds Classroom Quick Stamps (9: Heart / Check / Star) with Undo/Redo & SVG export in Teach-Together Present Mode', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w48-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    const blobs = [];
    w.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:https://packets.test/w48-try-' + blobs.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const drawLayer = d.getElementById('try-draw-layer');
    const drawBar = d.getElementById('try-draw-bar');
    presentBtn.hidden = false;
    presentBtn.click();

    // Open Draw (K) and press 9 -> Stamp Heart, click drops Heart
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '9', bubbles: true }));
    const stampBtn = drawBar.querySelector('[data-try-draw-tool="stamp"]');
    expect(stampBtn.getAttribute('data-try-stamp-kind')).toBe('Heart');
    drawLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 200, clientY: 160, bubbles: true }));

    // Press 9 again -> cycles to Check; click drops Check; press 9 again -> Star; click drops Star
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '9', bubbles: true }));
    expect(stampBtn.getAttribute('data-try-stamp-kind')).toBe('Check');
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 350, clientY: 160, bubbles: true }));

    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '9', bubbles: true }));
    expect(stampBtn.getAttribute('data-try-stamp-kind')).toBe('Star');
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 500, clientY: 160, bubbles: true }));

    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('3');
    const stamped = [...drawLayer.querySelectorAll('[data-try-draw-stamp]')].map((el) => el.getAttribute('data-try-draw-stamp'));
    expect(stamped).toEqual(['Heart', 'Check', 'Star']);

    // Save SVG embeds all 3 stamps; Undo/Redo works
    const prevBlobs = blobs.length;
    drawBar.querySelector('[data-try-draw-save="1"]').click();
    expect(blobs.length).toBe(prevBlobs + 1);
    const svgOut = await blobs[blobs.length - 1].text();
    expect(svgOut).toContain('\u2665');
    expect(svgOut).toContain('\u2713');
    expect(svgOut).toContain('\u2605');

    drawBar.querySelector('[data-try-draw-undo="1"]').click();
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('2');
    drawBar.querySelector('[data-try-draw-redo="1"]').click();
    expect(drawLayer.getAttribute('data-try-stroke-count')).toBe('3');

    // CSS rule, regex hygiene, and 4-copy mirror parity
    expect(read('packets.css')).toContain('.try-draw-layer.is-active[data-try-draw-tool="stamp"]');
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
