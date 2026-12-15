// Wave 38 Widescreen 16:9 Frame, Spoiler-Safe Slide Overview Search, Playback Icons & Teach-Together DI Phase Pill (2026-12-13):
// 1) Widescreen 16:9 projector frame (X shortcut + 16:9 toggle) and offline HTML export.
// 2) Live Slide Overview Search ([data-awp-overview-search="1"]) filtering by safe preview text & slide #,
//    never matching or leaking hidden answers in Spelling mode.
// 3) Icon-illustrated bottom playback toolbar buttons preserving exact textContent across dynamic label updates.
// 4) Teach-Together Present Mode interactive DI Phase pill (I / Shift+I, ido -> wedo -> youdo) + mirror parity.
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

describe('Wave 38 16:9 Stage Frame, Overview Search, Playback Icons & Teach-Together DI Phase (2026-12-13)', () => {
  it('1. toggles Widescreen 16:9 stage (X), filters slides live in Overview without leaking hidden answers, and exports offline', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Widescreen & Search Deck',
      words: [
        { word: 'habitat', definition: 'Natural home.' },
        { word: 'canopy', definition: 'Forest leaf layer.' },
        { word: 'predator', definition: 'Animal that hunts.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, autoAdvance: true, intervalSeconds: 5 },
    };
    const api1 = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');
    const aspectBtn = player.querySelector('[data-awp-aspect-toggle="1"]');
    expect(aspectBtn).not.toBeNull();
    expect(aspectBtn.getAttribute('aria-pressed')).toBe('false');
    expect(stage.hasAttribute('data-awp-aspect')).toBe(false);

    // Press X -> toggles Widescreen 16:9 stage
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'x', bubbles: true }));
    expect(stage.dataset.awpAspect).toBe('16x9');
    expect(aspectBtn.getAttribute('aria-pressed')).toBe('true');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'x', bubbles: true }));
    expect(stage.hasAttribute('data-awp-aspect')).toBe(false);

    // Bottom playback buttons have aria-hidden SVGs and preserve exact textContent across dynamic labels
    const revealBtn = player.querySelector('.awp-reveal');
    const timerBtn = player.querySelector('.awp-timer');
    expect(revealBtn.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(revealBtn.textContent).toBe('Show meaning');
    expect(timerBtn.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(timerBtn.textContent).toBe('Start timer');
    timerBtn.click();
    expect(timerBtn.textContent).toBe('Pause timer');
    expect(timerBtn.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    timerBtn.click();

    // Open Overview (G) and filter live by word and by slide number
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'g', bubbles: true }));
    const search = player.querySelector('[data-awp-overview-search="1"]');
    expect(search).not.toBeNull();
    search.value = 'cano';
    search.dispatchEvent(new w.Event('input', { bubbles: true }));
    const matching = [...player.querySelectorAll('[data-awp-overview-idx]')];
    expect(matching).toHaveLength(1);
    expect(matching[0].dataset.awpOverviewIdx).toBe('1');
    expect(search.isConnected).toBe(true);

    // Filter by slide number "#3"
    search.value = '#3';
    search.dispatchEvent(new w.Event('input', { bubbles: true }));
    const numMatch = [...player.querySelectorAll('[data-awp-overview-idx]')];
    expect(numMatch).toHaveLength(1);
    expect(numMatch[0].dataset.awpOverviewIdx).toBe('2');

    // Close Overview -> resets search query cleanly
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'g', bubbles: true }));
    expect(player.querySelector('[data-awp-overview-search="1"]').value).toBe('');
    api1.close();

    // Spelling mode: typing secret word in Overview search yields 0 matches (zero spoiler leak!)
    const api2 = w.AlloModules.WordPractice.open({
      title: 'Secret Spelling',
      words: [{ word: 'secretalpha' }, { word: 'secretbeta' }],
      options: { mode: 'spelling', repetitions: 1, shuffle: false },
    });
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(20);
    const p2 = d.querySelector('.awp-player');
    p2.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'g', bubbles: true }));
    const s2 = p2.querySelector('[data-awp-overview-search="1"]');
    s2.value = 'secretalpha';
    s2.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(p2.querySelectorAll('[data-awp-overview-idx]')).toHaveLength(0);
    s2.value = '#2';
    s2.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(p2.querySelectorAll('[data-awp-overview-idx]')).toHaveLength(1);
    api2.close();

    // Offline HTML export ships 16:9 toggle and Overview search
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w38.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-aspect-toggle="1"]')).not.toBeNull();
  });

  it('2. wires interactive DI Phase pill (I / Shift+I) in Teach-Together Present Mode and preserves mirror parity', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w38-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w38-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const diBtn = d.getElementById('try-di-phase-toggle');
    const diPill = d.getElementById('try-di-phase-pill');
    expect(diBtn).not.toBeNull();
    expect(diPill).not.toBeNull();
    expect(diBtn.hidden).toBe(true);
    expect(diPill.hidden).toBe(true);

    presentBtn.hidden = false;
    presentBtn.click();
    expect(diBtn.hidden).toBe(false);

    // Press I -> opens pill on I Do; Shift+I steps We Do -> You Do -> I Do
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'i', bubbles: true }));
    expect(diPill.hidden).toBe(false);
    expect(diPill.getAttribute('data-try-di-phase')).toBe('ido');

    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'I', shiftKey: true, bubbles: true }));
    expect(diPill.getAttribute('data-try-di-phase')).toBe('wedo');

    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'I', shiftKey: true, bubbles: true }));
    expect(diPill.getAttribute('data-try-di-phase')).toBe('youdo');

    // Pause screen (.) hides pill; Escape resumes and restores it
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(diPill.hidden).toBe(true);
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(diPill.hidden).toBe(false);

    // Shortcuts overlay lists I / Shift+I
    expect(d.getElementById('try-shortcuts-overlay').textContent).toContain('I / Shift+I');

    // Exiting Present mode hides DI pill & button cleanly
    presentBtn.click();
    expect(diPill.hidden).toBe(true);
    expect(diBtn.hidden).toBe(true);

    // CSS, regex hygiene, and 4-copy mirror parity
    const css = read('packets.css');
    expect(css).toContain('.try-di-phase-pill');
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
