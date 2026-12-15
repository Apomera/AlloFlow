// Wave 53 On-Card Morphemes (Shift+Q) & Fair Cold Call Seat Picker (Pick # / Shift+N) (2026-12-13):
// 1) Word Practice Presenter: On-Card Morphemes highlight (Shift+Q: prefix/base/suffix with zero textContent mutation,
//    PRE/BASE/SUF chips, composes with Vowels Y, resets via Clear tools) + fair no-repeat Cold Call seat picker (Pick # / Shift+N)
//    + ? shortcuts + offline HTML parity.
// 2) Teach-Together Present Mode: Fair no-repeat Cold Call seat picker (Pick # / Shift+N, Shift+click class size 12/18/24/30),
//    ? shortcuts, CSS pick badge styling, regex hygiene, and 4-copy SHA-256 mirror parity.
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

describe('Wave 53 On-Card Morphemes & Fair Cold Call Seat Picker Parity (2026-12-13)', () => {
  it('1. highlights on-card Morphemes (Shift+Q) without mutating textContent and runs fair Cold Call picker (Shift+N) in Presenter + offline HTML', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Morphemes & Equity Calling Deck',
      words: [
        { word: 'unhelpful', definition: 'Not giving help.' },
        { word: 'previewing', definition: 'Looking at something before it happens.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const wordEl = player.querySelector('.awp-word');
    expect(wordEl.textContent).toBe('unhelpful');

    // Toggle On-Card Morphemes (Shift+Q) -> prefix 'un', base 'help', suffix 'ful', zero textContent mutation
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Q', shiftKey: true, bubbles: true }));
    expect(wordEl.textContent).toBe('unhelpful');
    expect(wordEl.querySelector('[data-awp-morph="prefix"]').textContent).toBe('un');
    expect(wordEl.querySelector('[data-awp-morph="base"]').textContent).toBe('help');
    expect(wordEl.querySelector('[data-awp-morph="suffix"]').textContent).toBe('ful');

    const chipRow = player.querySelector('[data-awp-morpheme-chips="1"]');
    expect(chipRow).not.toBeNull();
    expect(chipRow.getAttribute('aria-hidden')).toBe('true');
    expect(chipRow.textContent).toContain('un-');
    expect(chipRow.textContent).toContain('help');
    expect(chipRow.textContent).toContain('-ful');

    // Composes with Vowels (Y) cleanly without mutating textContent
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'y', bubbles: true }));
    expect(wordEl.textContent).toBe('unhelpful');
    expect(wordEl.querySelectorAll('mark.awp-vowel').length).toBeGreaterThanOrEqual(3);
    expect(wordEl.querySelectorAll('.awp-morph-part')).toHaveLength(3);

    // Clear tools resets both Morphemes and Vowels cleanly
    player.querySelector('[data-awp-tools-reset="1"]').click();
    expect(wordEl.textContent).toBe('unhelpful');
    expect(wordEl.querySelector('.awp-morph-part')).toBeNull();
    expect(player.querySelector('[data-awp-morpheme-chips="1"]')).toBeNull();

    // Fair Cold Call seat picker: Shift+click cycles class size 24 -> 30 -> 12
    const pickBtn = player.querySelector('[data-awp-coldcall-btn="1"]');
    const badge = player.querySelector('[data-awp-signal-badge="1"]');
    expect(pickBtn.getAttribute('data-awp-coldcall-size')).toBe('24');
    pickBtn.dispatchEvent(new w.MouseEvent('click', { shiftKey: true, bubbles: true }));
    expect(pickBtn.getAttribute('data-awp-coldcall-size')).toBe('30');
    pickBtn.dispatchEvent(new w.MouseEvent('click', { shiftKey: true, bubbles: true }));
    expect(pickBtn.getAttribute('data-awp-coldcall-size')).toBe('12');

    // 12 Shift+N draws produce every seat 1..12 with zero repeats, then cleanly refill on 13th draw
    const seen = new Set();
    for (let i = 0; i < 12; i += 1) {
      player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'N', shiftKey: true, bubbles: true }));
      expect(badge.hidden).toBe(false);
      expect(badge.dataset.awpSignalStep).toBe('pick');
      const seat = Number(badge.dataset.awpPickSeat);
      expect(seat).toBeGreaterThanOrEqual(1);
      expect(seat).toBeLessThanOrEqual(12);
      expect(badge.dataset.awpPickRemaining).toBe(String(11 - i));
      seen.add(seat);
    }
    expect(seen.size).toBe(12);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'N', shiftKey: true, bubbles: true }));
    expect(badge.dataset.awpPickRemaining).toBe('11');

    // Pause screen (.) hides badge cleanly
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(badge.hidden).toBe(true);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));

    // Shortcuts panel documents Shift+Q and Shift+N
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    const scText = player.querySelector('[data-awp-shortcuts-panel="1"]').textContent;
    expect(scText).toContain('Shift+Q');
    expect(scText).toContain('Shift+N');
    api.close();

    // Offline HTML export ships Morphemes toggle & Cold Call picker
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w53.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-morpheme-toggle="1"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-coldcall-btn="1"]')).not.toBeNull();
  });

  it('2. adds fair no-repeat Cold Call seat picker (Pick # / Shift+N) in Teach-Together Present Mode with mirror parity', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w53-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w53-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    presentBtn.hidden = false;
    presentBtn.click();

    const pickBtn = d.querySelector('[data-try-coldcall-btn="1"]');
    const badge = d.getElementById('try-signal-badge');
    expect(pickBtn).not.toBeNull();
    expect(pickBtn.getAttribute('data-try-coldcall-size')).toBe('24');

    // Shift+click cycles class size 24 -> 30 -> 12
    pickBtn.dispatchEvent(new w.MouseEvent('click', { shiftKey: true, bubbles: true }));
    expect(pickBtn.getAttribute('data-try-coldcall-size')).toBe('30');
    pickBtn.dispatchEvent(new w.MouseEvent('click', { shiftKey: true, bubbles: true }));
    expect(pickBtn.getAttribute('data-try-coldcall-size')).toBe('12');

    // 12 Shift+N draws cover all seats 1..12 with zero repeats, then cleanly refill
    const seen = new Set();
    for (let i = 0; i < 12; i += 1) {
      w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'N', shiftKey: true, bubbles: true }));
      expect(badge.hidden).toBe(false);
      expect(badge.getAttribute('data-try-signal-step')).toBe('pick');
      const seat = Number(badge.getAttribute('data-try-pick-seat'));
      expect(seat).toBeGreaterThanOrEqual(1);
      expect(seat).toBeLessThanOrEqual(12);
      expect(badge.getAttribute('data-try-pick-remaining')).toBe(String(11 - i));
      seen.add(seat);
    }
    expect(seen.size).toBe(12);
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'N', shiftKey: true, bubbles: true }));
    expect(badge.getAttribute('data-try-pick-remaining')).toBe('11');

    // Pause screen cancels badge cleanly; ? shortcuts documents Shift+N
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(badge.hidden).toBe(true);
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    expect(d.getElementById('try-shortcuts-overlay').textContent).toContain('Shift+N');

    // CSS pick style, regex hygiene, and 4-copy SHA-256 mirror parity
    expect(read('packets.css')).toContain('[data-try-signal-step="pick"]');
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
