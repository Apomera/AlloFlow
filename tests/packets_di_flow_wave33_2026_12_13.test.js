// Wave 33 Pro Classroom Presentation Controls & Visual Polish (2026-12-13):
// 1) Animation pace (snappy, normal, calm) in word_practice_core.js, word_practice_ui.js, and
//    word_practice_module.js, synced with pace pills, auto-disabled when transitions are Off, and
//    carried into offline standalone HTML exports.
// 2) Classroom Pause / Blank Screen curtain (button + . shortcut + Escape resume) that pauses
//    running timers & audio and blocks accidental card skips while paused.
// 3) Live A-/A+ projector text-size stepper (buttons + -/+ shortcuts) synced with Card appearance.
// 4) Wide-screen 2-column picture + meaning CSS Grid layout on wide projectors.
// 5) Teach-Together Present Mode Pause Screen curtain (#try-blank-toggle, . shortcut, Escape
//    resumes curtain first before exiting Present mode) in packets-try.js + packets.css.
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

describe('Wave 33 Pro Classroom Projector Controls & Visual Polish (2026-12-13)', () => {
  it('1. validates and round-trips cardTransitionPace in word_practice_core.js', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
    opened.push(dom.window);
    dom.window.eval(read('word_practice_core.js'));
    const core = dom.window.AlloWordPracticeCore;

    expect(core.normalizeOptions({}).cardTransitionPace).toBe('normal');
    for (const p of ['snappy', 'normal', 'calm']) {
      expect(core.normalizeOptions({ cardTransitionPace: p }).cardTransitionPace).toBe(p);
    }
    expect(core.normalizeOptions({ cardTransitionPace: 'ludicrous' }).cardTransitionPace).toBe('normal');

    const saved = core.serializePack({ words: ['habitat'], options: { cardTransition: 'slide', cardTransitionPace: 'calm' } });
    expect(core.normalizeInput(JSON.parse(saved)).options.cardTransitionPace).toBe('calm');
  });

  it('2. wires Animation pace pills, Pause screen curtain (. / Esc), live A-/A+ zoom (- / +), and offline export in word_practice_module.js', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Projector Pack',
      words: [
        { word: 'habitat', definition: 'Natural home of a plant or animal.', example: 'A pond is a frog habitat.' },
        { word: 'predator', definition: 'An animal that hunts other animals.', example: 'Hawks are predators.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, autoAdvance: true, intervalSeconds: 4, cardTransition: 'slide', cardTransitionPace: 'normal' },
    };

    w.AlloModules.WordPractice.open(pack);

    // Setup pace pills sync & disable when cardTransition === 'none'
    const pacePills = [...d.querySelectorAll('.awp-pace-pills button[data-awp-pace-pill]')];
    expect(pacePills.map((b) => b.dataset.awpPacePill)).toEqual(['snappy', 'normal', 'calm']);
    expect(pacePills[1].getAttribute('aria-pressed')).toBe('true');
    pacePills.find((b) => b.dataset.awpPacePill === 'snappy').click();
    expect(d.querySelector('select[id$="cardTransitionPace"]').value).toBe('snappy');
    expect(d.querySelector('.awp-card-preview').dataset.awpTransitionPace).toBe('snappy');

    // Turning transitions Off disables pace pills; turning back to Slide re-enables them
    d.querySelector('.awp-transition-pills button[data-awp-transition-pill="none"]').click();
    expect(pacePills.every((b) => b.disabled)).toBe(true);
    d.querySelector('.awp-transition-pills button[data-awp-transition-pill="slide"]').click();
    expect(pacePills.every((b) => !b.disabled)).toBe(true);

    // Enter Present player
    const presentBtn = [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present');
    presentBtn.click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');
    const card = player.querySelector('.awp-card');
    expect(stage.dataset.awpTransitionPace).toBe('snappy');

    // Live A-/A+ zoom buttons and -/+ keyboard shortcuts
    const zoomDown = player.querySelector('[data-awp-zoom="down"]');
    const zoomUp = player.querySelector('[data-awp-zoom="up"]');
    const scaleSelect = player.querySelector('select[id$="cardTextScale"]');
    expect(scaleSelect.value).toBe('1');
    zoomUp.click();
    expect(scaleSelect.value).toBe('1.2');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '+', bubbles: true }));
    expect(scaleSelect.value).toBe('1.4');
    expect(zoomUp.disabled).toBe(true);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '-', bubbles: true }));
    expect(scaleSelect.value).toBe('1.2');
    expect(zoomUp.disabled).toBe(false);
    zoomDown.click();
    zoomDown.click();
    expect(scaleSelect.value).toBe('0.85');
    expect(zoomDown.disabled).toBe(true);

    // Pause screen curtain (. shortcut) pauses timer, hides card from AT, blocks ArrowRight skip, and resumes on Escape
    const timerBtn = player.querySelector('.awp-timer');
    timerBtn.click();
    expect(stage.dataset.awpTimerActive).toBe('true');

    const blankBtn = player.querySelector('[data-awp-blank-toggle="1"]');
    const curtain = player.querySelector('[data-awp-blank-curtain="1"]');
    expect(curtain.hidden).toBe(true);

    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(stage.dataset.awpBlankScreen).toBe('true');
    expect(curtain.hidden).toBe(false);
    expect(blankBtn.getAttribute('aria-pressed')).toBe('true');
    expect(card.getAttribute('aria-hidden')).toBe('true');
    expect(stage.hasAttribute('data-awp-timer-active')).toBe(false);

    // While paused, ArrowRight does NOT skip cards
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 1 of 2');

    // Escape resumes cleanly
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(stage.dataset.awpBlankScreen).toBe('false');
    expect(curtain.hidden).toBe(true);
    expect(card.hasAttribute('aria-hidden')).toBe(false);

    // Offline HTML export preserves pace, zoom controls, and pause curtain
    const offlineHtml = w.AlloModules.WordPractice.buildHtml({ ...pack, options: { ...pack.options, cardTransitionPace: 'calm' } });
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/proj.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    const od = offDom.window.document;
    expect(od.querySelector('.awp-stage').dataset.awpTransitionPace).toBe('calm');
    expect(od.querySelector('[data-awp-zoom="up"]')).not.toBeNull();
    expect(od.querySelector('[data-awp-blank-toggle="1"]')).not.toBeNull();
    expect(od.querySelector('[data-awp-blank-curtain="1"]')).not.toBeNull();
  });

  it('3. wires Pause screen curtain (. and Escape priority) in Teach-Together Present Mode (packets-try.js + packets.css)', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w33-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w33-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const blankBtn = d.getElementById('try-blank-toggle');
    const curtain = d.getElementById('try-blank-curtain');
    expect(blankBtn.hidden).toBe(true);
    expect(curtain.hidden).toBe(true);

    // Enter Present mode -> Pause screen control visible
    presentBtn.hidden = false;
    presentBtn.click();
    expect(d.body.classList.contains('try-present')).toBe(true);
    expect(blankBtn.hidden).toBe(false);

    // Press '.' -> curtain opens
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(d.body.classList.contains('try-blank-screen')).toBe(true);
    expect(curtain.hidden).toBe(false);
    expect(blankBtn.getAttribute('aria-pressed')).toBe('true');

    // First Escape -> closes curtain while staying in Present mode
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(d.body.classList.contains('try-blank-screen')).toBe(false);
    expect(curtain.hidden).toBe(true);
    expect(d.body.classList.contains('try-present')).toBe(true);

    // Second Escape -> exits Present mode & hides Pause screen button
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(d.body.classList.contains('try-present')).toBe(false);
    expect(blankBtn.hidden).toBe(true);

    expect(read('packets.css')).toContain('.try-blank-curtain');
  });

  it('4. includes wide-screen split picture/meaning CSS Grid layout, browser-safe regex, and 4-copy mirror parity', () => {
    const uiSrc = read('word_practice_ui.js');
    expect(uiSrc).toContain('@media(min-width:780px)');
    expect(uiSrc).toContain('.awp-card:has(.awp-picture):has(.awp-definition,.awp-example,.awp-translation)');
    for (const rel of ['word_practice_core.js', 'word_practice_ui.js', 'packets-present-export.js', 'packets-try.js']) {
      expect(read(rel)).not.toMatch(/\(\?<=/);
    }
    const files = [
      'word_practice_core.js',
      'word_practice_ui.js',
      'word_practice_module.js',
      'packets-present-export.js',
      'packets-try.js',
      'packets.css',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of files) {
      const rootHash = sha256(f);
      for (const m of mirrors) {
        expect(sha256(path.join(m, f)), `${f} mirror drift in ${m}`).toBe(rootHash);
      }
    }
  });
});
