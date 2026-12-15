// Wave 42 Classroom Polish Capstone (2026-12-13):
// 1) Decluttered presenter header + collapsible Classroom Tools tray with live active-tools badge & Focus auto-collapse.
// 2) Whiteboard spoiler-safe Stamp word (Frayer center oval + Sound Boxes phonemes) & CSP-safe Save PNG export.
// 3) Direct Instruction Response Routine cues (Choral / Partner / Silent / Cold Call), Random card (J), and updated ? shortcuts.
// 4) Teach-Together Present Mode Laser Pointer (P), Save PNG, updated ? shortcuts, print hiding, and 4-copy mirror parity.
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

describe('Wave 42 Classroom Polish Capstone (2026-12-13)', () => {
  it('1. declutters header into Tools tray with active badge, wires Response Cues, Random Card (J), and updated ? shortcuts', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Capstone Deck',
      words: [
        { word: 'ship', definition: 'Large boat.', phonemes: [{ label: 'sh' }, { label: 'i' }, { label: 'p' }] },
        { word: 'frog', definition: 'Jumping amphibian.', phonemes: [{ label: 'f' }, { label: 'r' }, { label: 'o' }, { label: 'g' }] },
        { word: 'star', definition: 'Bright sun in space.', phonemes: [{ label: 's' }, { label: 't' }, { label: 'ar' }] },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const head = player.querySelector('.awp-head');
    const stage = player.querySelector('.awp-stage');
    const toolsBtn = head.querySelector('[data-awp-tools-toggle="1"]');
    const toolsTray = player.querySelector('[data-awp-tools-tray="1"]');
    expect(toolsBtn).not.toBeNull();
    expect(toolsTray).not.toBeNull();
    expect(toolsTray.hidden).toBe(true);

    // Specialized tools moved out of .awp-head into .awp-tools-tray
    expect(head.querySelector('[data-awp-vowel-toggle="1"]')).toBeNull();
    expect(toolsTray.querySelector('[data-awp-vowel-toggle="1"]')).not.toBeNull();
    expect(toolsTray.querySelector('[data-awp-pointer-toggle="1"]')).not.toBeNull();
    expect(toolsTray.querySelector('[data-awp-random-card="1"]')).not.toBeNull();

    // Opening Tools tray updates aria-expanded & Focus stage auto-collapses it
    toolsBtn.click();
    expect(toolsTray.hidden).toBe(false);
    expect(toolsBtn.getAttribute('aria-expanded')).toBe('true');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'z', bubbles: true }));
    expect(toolsTray.hidden).toBe(true);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'z', bubbles: true }));

    // Active-tools badge counts toggled tools even while tray is collapsed
    expect(toolsBtn.hasAttribute('data-awp-tools-active')).toBe(false);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'y', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'i', bubbles: true }));
    expect(toolsBtn.dataset.awpToolsActive).toBe('2');

    // Response routine cues inside DI ribbon
    const partnerBtn = player.querySelector('[data-awp-cue="partner"]');
    expect(partnerBtn).not.toBeNull();
    partnerBtn.click();
    expect(partnerBtn.getAttribute('aria-pressed')).toBe('true');
    expect(stage.dataset.awpResponseCue).toBe('partner');
    expect(player.querySelector('.awp-status').textContent).toContain('Partner');

    // Turn off tools -> active badge clears
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'y', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'i', bubbles: true }));
    expect(toolsBtn.hasAttribute('data-awp-tools-active')).toBe(false);

    // Random card jump via 'J' moves off Card 1 to an unvisited slide
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 1 of 3');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'j', bubbles: true }));
    expect(player.querySelector('.awp-progress').textContent).not.toBe('Card 1 of 3');
    expect(player.querySelector('.awp-status').textContent).toContain('Jumped to card');

    // ? Shortcuts overlay documents Random card (J) and Whiteboard hotkeys
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    const scPanel = player.querySelector('[data-awp-shortcuts-panel="1"]');
    expect(scPanel.hidden).toBe(false);
    expect(scPanel.textContent).toContain('Whiteboard (when open)');
    expect(scPanel.textContent).toContain('Ctrl+Z / Ctrl+Y');
    expect(scPanel.textContent).toContain('Jump to a random card');
    api.close();

    // Offline export carries Wave 42 controls
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w42.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    const od = offDom.window.document;
    expect(od.querySelector('[data-awp-tools-toggle="1"]')).not.toBeNull();
    expect(od.querySelector('[data-awp-tools-tray="1"]')).not.toBeNull();
    expect(od.querySelector('[data-awp-board-stamp="1"]')).not.toBeNull();
    expect(od.querySelector('[data-awp-board-save-png="1"]')).not.toBeNull();
    expect(od.querySelector('[data-awp-cue="coldcall"]')).not.toBeNull();
    expect(od.querySelector('[data-awp-random-card="1"]')).not.toBeNull();
  });

  it('2. stamps words spoiler-safely onto Frayer & Sound Boxes templates and exports PNG from Whiteboard', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    const urls = [];
    w.URL.createObjectURL = (b) => { urls.push(b); return 'blob:https://packets.test/w42-' + urls.length; };
    w.URL.revokeObjectURL = () => {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Spelling Stamp Check',
      words: [
        { word: 'ship', definition: 'Large boat.', phonemes: [{ label: 'sh' }, { label: 'i' }, { label: 'p' }] },
        { word: 'frog', definition: 'Green jumper.', phonemes: [{ label: 'f' }, { label: 'r' }, { label: 'o' }, { label: 'g' }] },
      ],
      options: { mode: 'spelling', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const boardPanel = player.querySelector('[data-awp-board="1"]');
    const stampBtn = boardPanel.querySelector('[data-awp-board-stamp="1"]');

    // Spelling mode BEFORE reveal: Stamp word MUST be disabled (spoiler-safe!)
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    expect(stampBtn.disabled).toBe(true);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));

    // Reveal word ('r'), reopen Whiteboard -> Stamp word is now enabled!
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'r', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    expect(stampBtn.disabled).toBe(false);

    // Stamp onto Frayer 4 -> places word in center oval
    boardPanel.querySelector('[data-awp-board-bg-btn="frayer"]').click();
    stampBtn.click();
    let stamps = boardPanel.querySelectorAll('[data-awp-board-stamp-el="1"]');
    expect(stamps).toHaveLength(1);
    expect(stamps[0].textContent).toBe('ship');
    expect(stamps[0].querySelector('text').getAttribute('x')).toBe('500');

    // Switch to Sound Boxes -> cleanly replaces Frayer stamp & stamps each phoneme ('sh', 'i', 'p') + blended word!
    boardPanel.querySelector('[data-awp-board-bg-btn="phonemes"]').click();
    stampBtn.click();
    stamps = boardPanel.querySelectorAll('[data-awp-board-stamp-el="1"]');
    expect(stamps).toHaveLength(1);
    const texts = [...stamps[0].querySelectorAll('text')].map((t) => t.textContent);
    expect(texts).toEqual(['sh', 'i', 'p', 'ship']);

    // Save PNG uses CSP-safe data:image/svg+xml & triggers export / fallback cleanly
    const pngBtn = boardPanel.querySelector('[data-awp-board-save-png="1"]');
    expect(pngBtn.disabled).toBe(false);
    pngBtn.click();
    expect(Number(boardPanel.querySelector('.awp-board-svg').dataset.awpLastPngAttempt)).toBeGreaterThan(200);
    api.close();
  });

  it('3. adds Laser Pointer (P), Save PNG, updated ? shortcuts, and mirror parity in Teach-Together Present Mode', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w42-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w42-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const pointerBtn = d.getElementById('try-pointer-toggle');
    const pointerLayer = d.getElementById('try-pointer-layer');
    const pointerDot = d.getElementById('try-pointer-dot');
    const drawLayer = d.getElementById('try-draw-layer');
    const drawBar = d.getElementById('try-draw-bar');
    expect(pointerBtn.hidden).toBe(true);
    expect(pointerLayer.hidden).toBe(true);

    presentBtn.hidden = false;
    presentBtn.click();
    expect(pointerBtn.hidden).toBe(false);

    // Press P -> enables transparent pointer layer over iframe & tracks laser dot
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'p', bubbles: true }));
    expect(pointerLayer.hidden).toBe(false);
    expect(pointerBtn.getAttribute('aria-pressed')).toBe('true');
    pointerLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    pointerLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 320, clientY: 240, bubbles: true }));
    expect(pointerDot.hidden).toBe(false);
    expect(pointerDot.style.left).toBe('320px');
    expect(pointerDot.style.top).toBe('240px');

    // Escape turns off Laser Pointer BEFORE exiting Present mode
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(pointerLayer.hidden).toBe(true);
    expect(d.body.classList.contains('try-present')).toBe(true);

    // Draw stroke -> Save PNG enabled and attempts CSP-safe PNG export
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    drawLayer.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 600 });
    drawLayer.dispatchEvent(new w.MouseEvent('pointerdown', { clientX: 100, clientY: 100, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointermove', { clientX: 240, clientY: 160, bubbles: true }));
    drawLayer.dispatchEvent(new w.MouseEvent('pointerup', { clientX: 240, clientY: 160, bubbles: true }));
    const savePngBtn = drawBar.querySelector('[data-try-draw-save-png="1"]');
    expect(savePngBtn.disabled).toBe(false);
    savePngBtn.click();
    expect(Number(drawLayer.getAttribute('data-try-last-png-attempt'))).toBeGreaterThan(80);

    // ? Shortcuts overlay documents Laser Pointer (P) and drawing shortcuts
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '?', bubbles: true }));
    const scOverlay = d.getElementById('try-shortcuts-overlay');
    expect(scOverlay.hidden).toBe(false);
    expect(scOverlay.textContent).toContain('laser pointer');
    expect(scOverlay.textContent).toContain('Ctrl+Z / Ctrl+Y');

    // Print hiding, regex hygiene, and 4-copy SHA-256 mirror parity
    expect(read('packets.css')).toContain('.try-pointer-layer');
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
