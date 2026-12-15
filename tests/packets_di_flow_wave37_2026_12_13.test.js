// Wave 37 Orton-Gillingham Vowel Spotlight, Icon-Illustrated Toolbar, Transition Replay & Teach-Together Shortcuts (2026-12-13):
// 1) Vowel Spotlight (Y shortcut + Vowels button) highlights vowels & non-initial y in .awp-word and vowel phoneme tiles
//    in Sound & Blend mode without altering textContent, and exports offline.
// 2) Icon-illustrated presenter buttons keep exact textContent across dynamic label updates (Pause/Resume, Focus/Exit),
//    and Transition Replay button replays animations and disables on Off.
// 3) Teach-Together Present Mode ? Keyboard Shortcuts overlay with layered Escape priority and mirror parity.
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

describe('Wave 37 Vowel Spotlight, Toolbar Icons, Transition Replay & Teach-Together Shortcuts (2026-12-13)', () => {
  it('1. highlights vowels and non-initial y in .awp-word and vowel phoneme tiles in Blend mode (Y) without changing textContent', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    // Vocabulary mode: verify initial y in "yellow" is NOT vowel-highlighted while final y in "canopy" IS
    const pack = {
      title: 'Vowel Pack',
      words: [
        { word: 'yellow', definition: 'A bright color.' },
        { word: 'canopy', definition: 'Upper layer of forest leaves.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api1 = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(20);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');
    const vowelBtn = player.querySelector('[data-awp-vowel-toggle="1"]');
    expect(vowelBtn).not.toBeNull();
    expect(vowelBtn.getAttribute('aria-pressed')).toBe('false');
    expect(player.querySelectorAll('mark.awp-vowel')).toHaveLength(0);

    // Press Y -> highlights e, o in "yellow" (NOT initial y)
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'y', bubbles: true }));
    expect(vowelBtn.getAttribute('aria-pressed')).toBe('true');
    expect(stage.dataset.awpVowelHighlight).toBe('true');
    expect(player.querySelector('.awp-word').textContent).toBe('yellow');
    expect([...player.querySelectorAll('.awp-word mark.awp-vowel')].map((m) => m.textContent)).toEqual(['e', 'o']);

    // Next card ("canopy") keeps vowel highlight active and includes final y
    player.querySelector('.awp-next').click();
    expect(player.querySelector('.awp-word').textContent).toBe('canopy');
    expect([...player.querySelectorAll('.awp-word mark.awp-vowel')].map((m) => m.textContent)).toEqual(['a', 'o', 'y']);

    // Toggle off -> unwraps cleanly back to normalized text
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'y', bubbles: true }));
    expect(player.querySelectorAll('mark.awp-vowel')).toHaveLength(0);
    expect(player.querySelector('.awp-word').textContent).toBe('canopy');
    expect(stage.hasAttribute('data-awp-vowel-highlight')).toBe(false);
    api1.close();

    // Sound & Blend mode: vowel phoneme tiles get data-awp-vowel-tile="true"
    const api2 = w.AlloModules.WordPractice.open({
      title: 'Blend Vowels',
      words: [{ word: 'boat', phonemes: [{ label: 'b' }, { label: 'oa' }, { label: 't' }] }],
      options: { mode: 'blend', repetitions: 1, shuffle: false },
    });
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(20);
    const p2 = d.querySelector('.awp-player');
    p2.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'y', bubbles: true }));
    const tiles = [...p2.querySelectorAll('.awp-phoneme')];
    expect(tiles.map((t) => t.dataset.awpVowelTile || '')).toEqual(['', 'true', '']);
    api2.close();

    // Offline HTML export ships Vowel Spotlight button
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/vowels.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-vowel-toggle="1"]')).not.toBeNull();
  });

  it('2. renders icon-illustrated header buttons preserving exact textContent across toggles and wires Transition Replay button', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    w.AlloModules.WordPractice.open({
      title: 'Icon & Replay Check',
      words: [{ word: 'habitat', definition: 'Natural home.' }, { word: 'canopy', definition: 'Leaf layer.' }],
      options: { mode: 'vocabulary', cardTransition: 'slide' },
    });

    // Setup Transition Replay button replays animation and disables when Off
    const replayBtn = d.querySelector('[data-awp-replay-trans="1"]');
    const preview = d.querySelector('.awp-card-preview');
    expect(replayBtn).not.toBeNull();
    expect(replayBtn.disabled).toBe(false);
    replayBtn.click();
    expect(preview.classList.contains('awp-card-animating')).toBe(true);

    d.querySelector('[data-awp-transition-pill="none"]').click();
    expect(replayBtn.disabled).toBe(true);
    d.querySelector('[data-awp-transition-pill="slide"]').click();
    expect(replayBtn.disabled).toBe(false);

    // Enter Present mode -> header buttons have aria-hidden SVGs AND preserve exact textContent across toggles
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(20);
    const player = d.querySelector('.awp-player');
    const blankBtn = player.querySelector('[data-awp-blank-toggle="1"]');
    const focusBtn = player.querySelector('[data-awp-focus-toggle="1"]');

    expect(blankBtn.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(blankBtn.textContent).toBe('Pause screen');
    blankBtn.click();
    expect(blankBtn.textContent).toBe('Resume screen');
    expect(blankBtn.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    blankBtn.click();
    expect(blankBtn.textContent).toBe('Pause screen');

    expect(focusBtn.textContent).toBe('Focus stage');
    focusBtn.click();
    expect(focusBtn.textContent).toBe('Exit focus');
    expect(focusBtn.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  });

  it('3. wires ? Keyboard Shortcuts overlay with layered Escape priority in Teach-Together Present Mode and preserves mirror parity', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w37-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w37-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const scOverlay = d.getElementById('try-shortcuts-overlay');
    expect(scOverlay).not.toBeNull();
    expect(scOverlay.hidden).toBe(true);

    presentBtn.hidden = false;
    presentBtn.click();

    // Press ? -> opens shortcuts overlay with <kbd> items
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    expect(scOverlay.hidden).toBe(false);
    expect(scOverlay.querySelectorAll('kbd').length).toBeGreaterThanOrEqual(5);

    // First Escape closes shortcuts overlay while staying in Present mode
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(scOverlay.hidden).toBe(true);
    expect(d.body.classList.contains('try-present')).toBe(true);

    // Second Escape exits Present mode
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(d.body.classList.contains('try-present')).toBe(false);

    // CSS, regex hygiene, and 4-copy mirror parity
    const css = read('packets.css');
    expect(css).toContain('.try-shortcuts-overlay');
    expect(css).toContain('.try-frame.try-frame-enter { animation: none !important; }');
    for (const rel of ['word_practice_ui.js', 'packets-try.js']) {
      expect(read(rel)).not.toMatch(/\(\?<=/);
    }
    const files = ['word_practice_ui.js', 'word_practice_module.js', 'packets-try.js', 'packets.css'];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of files) {
      const rootHash = sha256(f);
      for (const m of mirrors) {
        expect(sha256(path.join(m, f)), `${f} mirror drift in ${m}`).toBe(rootHash);
      }
    }
  });
});
