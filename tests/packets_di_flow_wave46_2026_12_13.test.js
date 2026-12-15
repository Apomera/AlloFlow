// Wave 46 Syllable Scoops Overlay, Elapsed Lesson Clock & Interactive Spotlight Focus Mask (2026-12-13):
// 1) Word Practice Presenter: Orton-Gillingham Syllable Scoops & Dots (Q, zero textContent mutation, composes cleanly
//    with Vowel Spotlight Y, skips single-syllable/silent-e words), Elapsed Lesson Clock toggle/reset, and offline HTML export.
// 2) Teach-Together Present Mode: Interactive Spotlight Focus Mask (Q, pointer tracking, [ / ] and click resizing,
//    layered Escape priority, Pause Curtain & print hiding), regex hygiene, and 4-copy SHA-256 mirror parity.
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

describe('Wave 46 Syllable Scoops, Lesson Clock & Interactive Spotlight (2026-12-13)', () => {
  it('1. splits multisyllabic words into Syllable Scoops (Q) without mutating textContent, composes with Vowels (Y), and wires Lesson Clock', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Syllables & Clock Deck',
      words: [
        { word: 'habitat', definition: 'Natural home.' },
        { word: 'unhelpful', definition: 'Not giving help.' },
        { word: 'rabbit', definition: 'Small hopping mammal.' },
        { word: 'make', definition: 'Create something.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');
    const toolsBtn = player.querySelector('[data-awp-tools-toggle="1"]');
    const wordEl = () => player.querySelector('.awp-word');

    // Toggle Syllables ON (Q) -> splits "habitat" cleanly without changing textContent
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'q', bubbles: true }));
    expect(stage.dataset.awpSyllables).toBe('true');
    expect(wordEl().textContent).toBe('habitat');
    expect([...wordEl().querySelectorAll('span.awp-syllable')].map((s) => s.textContent)).toEqual(['ha', 'bi', 'tat']);

    // Compose with Vowel Spotlight (Y) -> <mark class="awp-vowel"> nested inside <span class="awp-syllable">, textContent unchanged!
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'y', bubbles: true }));
    expect(toolsBtn.dataset.awpToolsActive).toBe('2');
    expect(wordEl().textContent).toBe('habitat');
    expect(wordEl().querySelectorAll('span.awp-syllable').length).toBe(3);
    expect([...wordEl().querySelectorAll('mark.awp-vowel')].map((m) => m.textContent)).toEqual(['a', 'i', 'a']);

    // Advance through "unhelpful", "rabbit", and single-syllable silent-e "make"
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect([...wordEl().querySelectorAll('span.awp-syllable')].map((s) => s.textContent)).toEqual(['un', 'help', 'ful']);
    expect(wordEl().textContent).toBe('unhelpful');

    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect([...wordEl().querySelectorAll('span.awp-syllable')].map((s) => s.textContent)).toEqual(['rab', 'bit']);

    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(wordEl().querySelectorAll('span.awp-syllable')).toHaveLength(0);
    expect(wordEl().textContent).toBe('make');

    // Turn both OFF -> clean unwrap
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'q', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'y', bubbles: true }));
    expect(stage.hasAttribute('data-awp-syllables')).toBe(false);
    expect(stage.hasAttribute('data-awp-vowel-highlight')).toBe(false);

    // Elapsed Lesson Clock toggles pause/resume and Shift+click resets
    const clockBtn = player.querySelector('[data-awp-lesson-clock="1"]');
    expect(clockBtn).not.toBeNull();
    expect(clockBtn.getAttribute('aria-pressed')).toBe('true');
    clockBtn.click();
    expect(clockBtn.getAttribute('aria-pressed')).toBe('false');
    clockBtn.dispatchEvent(new w.MouseEvent('click', { shiftKey: true, bubbles: true }));
    expect(clockBtn.getAttribute('aria-pressed')).toBe('true');
    expect(clockBtn.textContent).toContain('0:00');
    api.close();

    // Offline HTML export carries Syllables & Lesson Clock
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w46.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-syllable-toggle="1"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-lesson-clock="1"]')).not.toBeNull();
  });

  it('2. wires interactive Spotlight Focus Mask (Q, [ / ], click resize, Escape priority) in Teach-Together Present Mode', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w46-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w46-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const spotBtn = d.getElementById('try-spotlight-toggle');
    const spotLayer = d.getElementById('try-spotlight-layer');
    expect(spotBtn.hidden).toBe(true);
    expect(spotLayer.hidden).toBe(true);

    presentBtn.hidden = false;
    presentBtn.click();
    expect(spotBtn.hidden).toBe(false);

    // Press Q -> opens Spotlight at 140px radius and tracks pointer coordinates
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'q', bubbles: true }));
    expect(spotLayer.hidden).toBe(false);
    expect(spotLayer.getAttribute('data-try-spot-radius')).toBe('140');
    spotLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    spotLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 410, clientY: 225, bubbles: true }));
    expect(spotLayer.style.getPropertyValue('--try-spot-x')).toBe('410px');
    expect(spotLayer.style.getPropertyValue('--try-spot-y')).toBe('225px');

    // ] grows to 200, [ shrinks to 140 -> 90; click cycles back to 140
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: ']', bubbles: true }));
    expect(spotLayer.getAttribute('data-try-spot-radius')).toBe('200');
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '[', bubbles: true }));
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '[', bubbles: true }));
    expect(spotLayer.getAttribute('data-try-spot-radius')).toBe('90');
    spotLayer.click();
    expect(spotLayer.getAttribute('data-try-spot-radius')).toBe('140');

    // Pause Curtain hides & restores spotlight
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(spotLayer.hidden).toBe(true);
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(spotLayer.hidden).toBe(false);

    // Escape turns off Spotlight BEFORE exiting Present mode
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(spotLayer.hidden).toBe(true);
    expect(d.body.classList.contains('try-present')).toBe(true);

    // CSS print hiding, regex hygiene, and 4-copy mirror parity
    expect(read('packets.css')).toContain('.try-spotlight-layer');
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
