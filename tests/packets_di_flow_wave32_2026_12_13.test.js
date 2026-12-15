// Wave 32 Presentation Mode Visuals & Transition Animations (2026-12-13):
// 1) Selectable slide transition animations (gentle, slide, zoom, flip, none) in word_practice_core.js,
//    word_practice_ui.js, and built word_practice_module.js — with setup & player pill bar, direction-aware
//    Next/Prev/Reveal transitions, keyboard shortcut V, Reset parity, and offline HTML export support.
// 2) Focus Stage zen projector mode (button + Z shortcut + Escape exit), interactive clickable slide
//    progress dots with visited & review-marked badges, and animated auto-advance countdown bar.
// 3) Dark/midnight/high-contrast projector toolbar parity & smooth Answer Curtain fade in
//    packets-present-export.js + packets-present-export.css.
// 4) Teach-Together Present Mode Spotlight frame (#try-dim-toggle) and Smooth Transitions toggle
//    (#try-motion-toggle) in packets-try.js + packets.css, honoring prefers-reduced-motion.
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

describe('Wave 32 Presentation Mode Visuals & Transition Animations (2026-12-13)', () => {
  it('1. validates and round-trips cardTransition options in word_practice_core.js', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
    opened.push(dom.window);
    dom.window.eval(read('word_practice_core.js'));
    const core = dom.window.AlloWordPracticeCore;

    expect(core.normalizeOptions({}).cardTransition).toBe('gentle');
    for (const t of ['gentle', 'slide', 'zoom', 'flip', 'none']) {
      expect(core.normalizeOptions({ cardTransition: t }).cardTransition).toBe(t);
    }
    expect(core.normalizeOptions({ cardTransition: 'spin-wildly' }).cardTransition).toBe('gentle');

    const serialized = core.serializePack({ words: ['ship', 'chat'], options: { cardTransition: 'flip' } });
    expect(core.normalizeInput(JSON.parse(serialized)).options.cardTransition).toBe('flip');
  });

  it('2. wires transition pills, direction-aware card animations, Focus stage (Z/Esc), slide dots, timer bar, and offline export in word_practice_module.js', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Science Deck',
      words: [
        { word: 'habitat', definition: 'Natural home of a living thing.', example: 'A pond is a frog habitat.' },
        { word: 'predator', definition: 'An animal that hunts other animals.', example: 'The hawk is a fast predator.' },
        { word: 'prey', definition: 'An animal hunted for food.', example: 'Small fish are prey for herons.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, autoAdvance: true, intervalSeconds: 4, cardTheme: 'paper', cardTransition: 'gentle' },
    };

    w.AlloModules.WordPractice.open(pack);

    // Setup transition pills sync with select & animate preview card
    const setupPills = [...d.querySelectorAll('.awp-transition-pills button[data-awp-transition-pill]')];
    expect(setupPills.map((b) => b.dataset.awpTransitionPill)).toEqual(['gentle', 'slide', 'zoom', 'flip', 'none']);
    expect(setupPills[0].getAttribute('aria-pressed')).toBe('true');
    setupPills.find((b) => b.dataset.awpTransitionPill === 'slide').click();
    expect(d.querySelector('select[id$="cardTransition"]').value).toBe('slide');
    expect(d.querySelector('.awp-card-preview').dataset.awpTransition).toBe('slide');
    expect(d.querySelector('.awp-card-preview').classList.contains('awp-card-animating')).toBe(true);

    // Enter Present player
    const presentBtn = [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present');
    presentBtn.click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');
    const card = player.querySelector('.awp-card');
    expect(stage.dataset.awpTransition).toBe('slide');
    expect(card.classList.contains('awp-card-animating')).toBe(true);

    // Interactive slide progress dots (3 cards)
    const dotsNav = player.querySelector('[data-awp-slide-dots="1"]');
    expect(dotsNav.hidden).toBe(false);
    const getDots = () => [...dotsNav.querySelectorAll('button.awp-slide-dot')];
    expect(getDots()).toHaveLength(3);
    expect(getDots()[0].getAttribute('aria-current')).toBe('step');

    // Mark Card 1 for review -> dot 0 gets data-awp-marked="true"
    player.querySelector('.awp-review').click();
    expect(getDots()[0].dataset.awpMarked).toBe('true');

    // Click Next -> nav-dir="next", card 2 active
    player.querySelector('.awp-next').click();
    expect(stage.dataset.awpNavDir).toBe('next');
    expect(getDots()[1].getAttribute('aria-current')).toBe('step');

    // Click Previous -> nav-dir="prev", card 1 active
    player.querySelector('.awp-prev').click();
    expect(stage.dataset.awpNavDir).toBe('prev');
    expect(getDots()[0].getAttribute('aria-current')).toBe('step');

    // Click slide dot #3 -> jumps straight to Card 3 of 3
    getDots()[2].click();
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 3 of 3');
    expect(getDots()[2].getAttribute('aria-current')).toBe('step');

    // Keyboard shortcut V cycles transition: slide -> zoom -> flip -> none (no animating class on none!)
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(stage.dataset.awpTransition).toBe('zoom');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(stage.dataset.awpTransition).toBe('flip');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(stage.dataset.awpTransition).toBe('none');
    expect(card.classList.contains('awp-card-animating')).toBe(false);

    // Auto-advance timer bar activates on Start timer and clears on Pause timer
    const timerBtn = player.querySelector('.awp-timer');
    const timerBar = player.querySelector('[data-awp-timer-bar="1"]');
    timerBtn.click();
    expect(stage.dataset.awpTimerActive).toBe('true');
    expect(timerBar.classList.contains('awp-timer-running')).toBe(true);
    timerBtn.click();
    expect(timerBar.classList.contains('awp-timer-running')).toBe(false);

    // Focus stage toggle via Z shortcut and Escape exit
    const focusBtn = player.querySelector('[data-awp-focus-toggle="1"]');
    expect(focusBtn.getAttribute('aria-pressed')).toBe('false');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'z', bubbles: true }));
    expect(player.dataset.awpFocusStage).toBe('true');
    expect(focusBtn.getAttribute('aria-pressed')).toBe('true');
    expect(focusBtn.textContent).toBe('Exit focus');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(player.dataset.awpFocusStage).toBe('false');
    expect(focusBtn.getAttribute('aria-pressed')).toBe('false');

    // Offline HTML export preserves cardTransition, transition pills, focus stage toggle, and slide dots
    const offlineHtml = w.AlloModules.WordPractice.buildHtml({ ...pack, options: { ...pack.options, cardTransition: 'flip' } });
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/science.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    const od = offDom.window.document;
    expect(od.querySelector('.awp-stage').dataset.awpTransition).toBe('flip');
    expect(od.querySelectorAll('.awp-transition-pills button').length).toBe(5);
    expect(od.querySelector('[data-awp-focus-toggle="1"]')).not.toBeNull();
    expect(od.querySelectorAll('[data-awp-slide-dots="1"] button.awp-slide-dot').length).toBe(3);
  });

  it('3. applies smooth Answer Curtain fade and dark/midnight/contrast projector parity in packets-present-export.js', async () => {
    const hostDom = new JSDOM(read('packets-present-export.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-present-export.html',
    });
    opened.push(hostDom.window);
    for (const s of ['word_picture_matcher.js', 'word_practice_core.js', 'word_practice_media.js', 'word_practice_ui.js', 'packets_word_starters.js', 'packets-present-export.js']) {
      hostDom.window.eval(read(s));
    }
    const html = hostDom.window.AlloPacketsPresentExport.buildPresentationHtml({
      title: 'Vocab Projector',
      language: 'en',
      words: [{ word: 'habitat', definition: 'Natural home of a plant or animal.', example: 'Frogs live in a pond habitat.' }],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, includeAudio: false, includePictures: false, cardTheme: 'midnight', cardTransition: 'slide' },
    }, { fontId: 'lexend' });

    expect(html).toContain('peCurtainFade');
    expect(html).toContain('data-awp-card-theme=midnight');
    expect(html).toContain('data-awp-transition=none');

    const playDom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://packets.test/vocab-proj.html' });
    opened.push(playDom.window);
    const pd = playDom.window.document;
    const revealBtn = [...pd.querySelectorAll('.awp-controls button')].find((b) => b.textContent === 'Show meaning');
    revealBtn.click();
    const defEl = pd.querySelector('.awp-definition');
    expect(defEl.classList.contains('pe-curtain-revealed')).toBe(true);
    expect(pd.querySelector('.awp-stage').dataset.awpTransition).toBe('slide');
  });

  it('4. adds Spotlight frame and Transitions toggles in Teach-Together Present Mode (packets-try.js + packets.css)', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w32-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice slide</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w32-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const dimBtn = d.getElementById('try-dim-toggle');
    const motionBtn = d.getElementById('try-motion-toggle');
    expect(dimBtn).not.toBeNull();
    expect(motionBtn).not.toBeNull();
    expect(dimBtn.hidden).toBe(true);
    expect(motionBtn.hidden).toBe(true);

    // Enter Present mode -> controls appear
    presentBtn.hidden = false;
    presentBtn.click();
    expect(d.body.classList.contains('try-present')).toBe(true);
    expect(dimBtn.hidden).toBe(false);
    expect(motionBtn.hidden).toBe(false);
    expect(motionBtn.getAttribute('aria-pressed')).toBe('true');

    // Toggle Spotlight frame on
    dimBtn.click();
    expect(d.body.classList.contains('try-dim-stage')).toBe(true);
    expect(dimBtn.getAttribute('aria-pressed')).toBe('true');

    // Toggle Transitions off
    motionBtn.click();
    expect(d.body.getAttribute('data-try-motion')).toBe('off');
    expect(motionBtn.getAttribute('aria-pressed')).toBe('false');

    // Exit Present mode -> hides both buttons and clears dim stage
    presentBtn.click();
    expect(d.body.classList.contains('try-present')).toBe(false);
    expect(d.body.classList.contains('try-dim-stage')).toBe(false);
    expect(dimBtn.hidden).toBe(true);
    expect(motionBtn.hidden).toBe(true);

    // packets.css includes Spotlight frame + reduced-motion disable rules
    const css = read('packets.css');
    expect(css).toContain('.try-present.try-dim-stage .try-main');
    expect(css).toContain('@keyframes tryFrameEnterNext');
    expect(css).toContain('.try-frame.try-frame-enter { animation: none !important; }');
  });

  it('5. maintains browser-safe regex and 4-copy mirror parity across all 7 Wave 32 deliverables', () => {
    for (const rel of ['word_practice_core.js', 'word_practice_ui.js', 'packets-present-export.js', 'packets-try.js']) {
      expect(read(rel)).not.toMatch(/\(\?<=/);
    }
    const files = [
      'word_practice_core.js',
      'word_practice_ui.js',
      'word_practice_module.js',
      'packets-present-export.js',
      'packets-present-export.css',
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
