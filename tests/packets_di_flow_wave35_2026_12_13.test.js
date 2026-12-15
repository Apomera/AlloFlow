// Wave 35 Classroom DI Phase Ribbon, Visual Shortcuts Sheet, Round Mastery Summary & Teach-Together Guide/Transitions (2026-12-13):
// 1) Interactive Direct Instruction phase ribbon (1. I Do -> 2. We Do -> 3. You Do; I toggle, Shift+I step)
//    with stage accent syncing and offline HTML export support.
// 2) Visual Keyboard Shortcuts overlay (? shortcut + Overview button) with <kbd> keycaps, Escape priority,
//    and packets-present-export.js shortcut guard.
// 3) Upgraded Round Complete mastery meter and Copy marked words action.
// 4) Teach-Together Present Mode draggable/keyboard Reading Guide (U shortcut, slider ArrowUp/ArrowDown)
//    and Transition style selector (Slide / Fade / Zoom) in packets-try.js + packets.css.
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

describe('Wave 35 Classroom DI Phase Ribbon, Shortcuts Sheet, Mastery Summary & Teach-Together Guide (2026-12-13)', () => {
  it('1. toggles and steps the Direct Instruction phase ribbon (I / Shift+I) and exports offline', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'DI Phase Pack',
      words: [
        { word: 'habitat', definition: 'Natural home of a plant or animal.' },
        { word: 'canopy', definition: 'Upper layer of leaves in a forest.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');
    const diBtn = player.querySelector('[data-awp-di-toggle="1"]');
    const diRibbon = player.querySelector('[data-awp-di-ribbon="1"]');
    expect(diBtn).not.toBeNull();
    expect(diRibbon.hidden).toBe(true);
    expect(stage.hasAttribute('data-awp-di-phase')).toBe(false);

    // Press I -> opens ribbon on I Do
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'i', bubbles: true }));
    expect(diRibbon.hidden).toBe(false);
    expect(diBtn.getAttribute('aria-pressed')).toBe('true');
    expect(stage.dataset.awpDiPhase).toBe('ido');
    expect(diRibbon.querySelector('[data-awp-di-phase="ido"]').getAttribute('aria-pressed')).toBe('true');

    // Shift+I steps I Do -> We Do -> You Do -> I Do
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'I', shiftKey: true, bubbles: true }));
    expect(stage.dataset.awpDiPhase).toBe('wedo');
    expect(diRibbon.querySelector('.awp-di-cue-text').textContent).toContain('together');

    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'I', shiftKey: true, bubbles: true }));
    expect(stage.dataset.awpDiPhase).toBe('youdo');
    expect(diRibbon.querySelector('.awp-di-cue-text').textContent).toContain('independently');

    // Direct button click switches back to I Do; I toggles ribbon closed
    diRibbon.querySelector('[data-awp-di-phase="ido"]').click();
    expect(stage.dataset.awpDiPhase).toBe('ido');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'i', bubbles: true }));
    expect(diRibbon.hidden).toBe(true);
    expect(stage.hasAttribute('data-awp-di-phase')).toBe(false);

    // Offline export includes DI ribbon & shortcuts panel
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/di.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    const od = offDom.window.document;
    expect(od.querySelector('[data-awp-di-toggle="1"]')).not.toBeNull();
    expect(od.querySelector('[data-awp-di-ribbon="1"]')).not.toBeNull();
    expect(od.querySelector('[data-awp-shortcuts-panel="1"]')).not.toBeNull();
  });

  it('2. opens visual Keyboard Shortcuts overlay (?) with Escape priority and upgrades Round Complete summary + Copy marked', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    let copiedText = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (txt) => { copiedText = txt; } },
    });
    w.eval(read('word_practice_module.js'));

    w.AlloModules.WordPractice.open({
      title: 'Shortcuts & Mastery',
      words: [
        { word: 'habitat', definition: 'Natural home.' },
        { word: 'predator', definition: 'Hunter.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    });
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');
    const card = player.querySelector('.awp-card');
    const shortcutsPanel = player.querySelector('[data-awp-shortcuts-panel="1"]');
    expect(shortcutsPanel.hidden).toBe(true);

    // Press ? -> opens shortcuts overlay with <kbd> keycaps & blocks ArrowRight
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    expect(stage.dataset.awpShortcutsOpen).toBe('true');
    expect(shortcutsPanel.hidden).toBe(false);
    expect(card.getAttribute('aria-hidden')).toBe('true');
    expect(shortcutsPanel.querySelectorAll('kbd').length).toBeGreaterThanOrEqual(10);

    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 1 of 2');

    // Escape closes shortcuts panel cleanly
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(shortcutsPanel.hidden).toBe(true);
    expect(stage.dataset.awpShortcutsOpen).toBe('false');
    expect(card.hasAttribute('aria-hidden')).toBe(false);

    // Mark Card 1 for review, advance through Card 2, and Finish round
    player.querySelector('.awp-review').click();
    player.querySelector('.awp-next').click();
    player.querySelector('.awp-next').click();

    const meter = player.querySelector('[data-awp-round-meter="1"]');
    const copyBtn = player.querySelector('[data-awp-copy-marked="1"]');
    expect(meter.hidden).toBe(false);
    expect(meter.style.getPropertyValue('--awp-solid-pct')).toBe('50%');
    expect(copyBtn.hidden).toBe(false);

    copyBtn.click();
    await wait(15);
    expect(copiedText).toBe('habitat');
    expect(player.querySelector('.awp-status').textContent).toContain('habitat');
  });

  it('3. wires draggable/keyboard Reading Guide (U) and Transition style selector in Teach-Together Present Mode', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w35-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w35-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const guideBtn = d.getElementById('try-guide-toggle');
    const guideBar = d.getElementById('try-reading-guide');
    const guideHandle = guideBar.querySelector('[data-try-guide-handle="1"]');
    const transSelect = d.getElementById('try-transition-style');
    const motionBtn = d.getElementById('try-motion-toggle');

    expect(guideBtn.hidden).toBe(true);
    expect(guideBar.hidden).toBe(true);
    expect(transSelect.hidden).toBe(true);

    // Enter Present mode
    presentBtn.hidden = false;
    presentBtn.click();
    expect(guideBtn.hidden).toBe(false);
    expect(transSelect.hidden).toBe(false);
    expect(transSelect.disabled).toBe(false);

    // Switch transition style to Zoom -> sets data-try-trans
    transSelect.value = 'zoom';
    transSelect.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.body.getAttribute('data-try-trans')).toBe('zoom');

    // Turning Transitions Off disables transition style select; turning back On re-enables it
    motionBtn.click();
    expect(transSelect.disabled).toBe(true);
    motionBtn.click();
    expect(transSelect.disabled).toBe(false);

    // Press U -> opens Reading Guide at 45%; ArrowDown nudges to 49%, Home jumps to 10%
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'u', bubbles: true }));
    expect(guideBar.hidden).toBe(false);
    expect(guideBtn.getAttribute('aria-pressed')).toBe('true');
    expect(guideHandle.getAttribute('aria-valuenow')).toBe('45');

    guideHandle.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(guideHandle.getAttribute('aria-valuenow')).toBe('49');
    expect(guideBar.style.top).toBe('49%');

    guideHandle.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(guideHandle.getAttribute('aria-valuenow')).toBe('10');

    // Pause screen (.) hides reading guide; Escape resumes and restores guide
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(guideBar.hidden).toBe(true);
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(guideBar.hidden).toBe(false);

    // Exiting Present mode hides guide & controls cleanly
    presentBtn.click();
    expect(guideBar.hidden).toBe(true);
    expect(guideBtn.hidden).toBe(true);
    expect(transSelect.hidden).toBe(true);
  });

  it('4. preserves shortcut guard, CSS keyframes/print rules, regex safety, and 4-copy mirror parity', () => {
    expect(read('packets-present-export.js')).toContain('data-awp-shortcuts-open');
    const css = read('packets.css');
    expect(css).toContain('@keyframes tryFrameFade');
    expect(css).toContain('@keyframes tryFrameZoom');
    expect(css).toContain('.try-reading-guide');
    expect(css).toContain('.try-frame.try-frame-enter { animation: none !important; }');

    for (const rel of ['word_practice_ui.js', 'packets-present-export.js', 'packets-try.js']) {
      expect(read(rel)).not.toMatch(/\(\?<=/);
    }
    const files = ['word_practice_ui.js', 'word_practice_module.js', 'packets-present-export.js', 'packets-try.js', 'packets.css'];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of files) {
      const rootHash = sha256(f);
      for (const m of mirrors) {
        expect(sha256(path.join(m, f)), `${f} mirror drift in ${m}`).toBe(rootHash);
      }
    }
  });
});
