// Wave 36 Classroom Think/Wait-Time Countdown, Picture Lightbox, Mid-Deck Reshuffle & Teach-Together Think Timer (2026-12-13):
// 1) Think / Wait-Time Countdown (W shortcut, 5s/15s/30s/1m presets, floating stage badge, Pause/Reset, offline export).
// 2) Click-to-Enlarge Picture Lightbox (img click + SVG zoom button, spoiler-safe meaning-first caption, Escape priority).
// 3) Instant Mid-Deck Shuffle order inside Slide Overview.
// 4) Teach-Together Present Mode floating Think Timer pill (W shortcut, presets, Pause/Hide, Pause screen & exit reset).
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
const SAMPLE_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7Z0lQAAAAASUVORK5CYII=';

describe('Wave 36 Classroom Think Timer, Picture Lightbox, Mid-Deck Shuffle & Teach-Together Timer (2026-12-13)', () => {
  it('1. runs Think/Wait-Time Countdown (W, presets, Pause/Reset, stage badge, offline export) without flipping cards', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Think Timer Deck',
      words: [
        { word: 'habitat', definition: 'Natural home of a plant or animal.' },
        { word: 'canopy', definition: 'Upper layer of leaves in a forest.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(20);

    const player = d.querySelector('.awp-player');
    const thinkToggle = player.querySelector('[data-awp-think-toggle="1"]');
    const thinkBar = player.querySelector('[data-awp-think-bar="1"]');
    const thinkBadge = player.querySelector('[data-awp-think-badge="1"]');
    expect(thinkBar.hidden).toBe(true);
    expect(thinkBadge.hidden).toBe(true);

    // Press W -> opens Think timer bar
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'w', bubbles: true }));
    expect(thinkBar.hidden).toBe(false);
    expect(thinkToggle.getAttribute('aria-pressed')).toBe('true');

    // Click 5s Think preset -> badge shows 0:05 countdown without leaving Card 1
    thinkBar.querySelector('[data-awp-think-preset="5"]').click();
    expect(thinkBadge.hidden).toBe(false);
    expect(thinkBadge.textContent).toContain('0:05');
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 1 of 2');

    // Pause screen (.) hides badge cleanly; Escape restores badge
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(thinkBadge.hidden).toBe(true);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(thinkBadge.hidden).toBe(false);

    // Pause and Reset buttons work cleanly
    const pauseBtn = thinkBar.querySelector('[data-awp-think-pause="1"]');
    const resetBtn = thinkBar.querySelector('[data-awp-think-reset="1"]');
    expect(pauseBtn.disabled).toBe(false);
    pauseBtn.click();
    expect(pauseBtn.textContent).toContain('Resume');
    resetBtn.click();
    expect(thinkBadge.hidden).toBe(true);
    expect(resetBtn.disabled).toBe(true);

    // Offline export includes Think timer bar, badge, and Lightbox
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/think.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    const od = offDom.window.document;
    expect(od.querySelector('[data-awp-think-toggle="1"]')).not.toBeNull();
    expect(od.querySelector('[data-awp-think-bar="1"]')).not.toBeNull();
    expect(od.querySelector('[data-awp-lightbox="1"]')).not.toBeNull();
    api.close();
  });

  it('2. opens spoiler-safe Picture Lightbox on image/button click and shuffles deck mid-session from Slide Overview', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    w.AlloModules.WordPractice.open({
      title: 'Picture & Shuffle Deck',
      words: [
        { word: 'radio', definition: 'A device that receives sound waves.', picture: { src: SAMPLE_PNG, alt: 'A radio with dials', credit: 'Radio Museum' } },
        { word: 'canopy', definition: 'Upper layer of leaves.' },
        { word: 'habitat', definition: 'Natural home.' },
      ],
      options: { mode: 'vocabulary', vocabularyFirst: 'meaning', includePictures: true, repetitions: 1, shuffle: false },
    });
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = d.querySelector('.awp-player');
    const stage = player.querySelector('.awp-stage');
    const card = player.querySelector('.awp-card');
    const lightbox = player.querySelector('[data-awp-lightbox="1"]');
    expect(lightbox.hidden).toBe(true);

    // SVG zoom button adds zero text to .awp-picture and never leaks masked answer
    const zoomBtn = card.querySelector('[data-awp-pic-zoom="1"]');
    expect(zoomBtn).not.toBeNull();
    expect(zoomBtn.textContent).toBe('');
    expect(card.textContent.toLowerCase()).not.toContain('radio');

    zoomBtn.click();
    expect(lightbox.hidden).toBe(false);
    expect(stage.dataset.awpLightboxOpen).toBe('true');
    expect(card.getAttribute('aria-hidden')).toBe('true');
    expect(lightbox.querySelector('img').src).toBe(SAMPLE_PNG);
    // Caption stays spoiler-masked in meaning-first mode before reveal
    expect(lightbox.textContent.toLowerCase()).not.toContain('radio');
    expect(lightbox.textContent).toContain('____ Museum');

    // While Lightbox is open, ArrowRight does not advance; Escape closes Lightbox
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 1 of 3');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(lightbox.hidden).toBe(true);
    expect(stage.dataset.awpLightboxOpen).toBe('false');
    expect(card.hasAttribute('aria-hidden')).toBe(false);

    // Open Slide Overview and click Shuffle order -> reorders deck and jumps to Card 1
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'g', bubbles: true }));
    const beforeLabels = [...player.querySelectorAll('[data-awp-overview-idx]')].map((el) => el.textContent);
    const shuffleBtn = player.querySelector('[data-awp-overview-shuffle="1"]');
    expect(shuffleBtn).not.toBeNull();
    shuffleBtn.click();
    expect(player.querySelector('[data-awp-overview="1"]').hidden).toBe(true);
    expect(player.querySelector('.awp-status').textContent).toContain('shuffled');
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'g', bubbles: true }));
    const afterLabels = [...player.querySelectorAll('[data-awp-overview-idx]')].map((el) => el.textContent);
    expect(afterLabels).toHaveLength(3);
    expect(afterLabels.join('|')).not.toBe(beforeLabels.join('|'));
  });

  it('3. wires floating Think Timer pill (W) in Teach-Together Present Mode (packets-try.js + packets.css)', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w36-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w36-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = d.getElementById('try-present');
    const thinkBtn = d.getElementById('try-think-toggle');
    const thinkPill = d.getElementById('try-think-pill');
    expect(thinkBtn.hidden).toBe(true);
    expect(thinkPill.hidden).toBe(true);

    // Enter Present mode -> Think timer button appears
    presentBtn.hidden = false;
    presentBtn.click();
    expect(thinkBtn.hidden).toBe(false);

    // Press W -> opens floating Think timer pill
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'w', bubbles: true }));
    expect(thinkPill.hidden).toBe(false);
    expect(thinkBtn.getAttribute('aria-pressed')).toBe('true');

    // Click 15s preset -> readout shows 0:15 and Pause enables
    thinkPill.querySelector('[data-try-think-preset="15"]').click();
    expect(thinkPill.querySelector('[data-try-think-readout="1"]').textContent).toContain('0:15');
    const pauseBtn = thinkPill.querySelector('[data-try-think-pause="1"]');
    expect(pauseBtn.disabled).toBe(false);
    pauseBtn.click();
    expect(pauseBtn.textContent).toBe('Resume');

    // Pause screen (.) hides pill; Escape resumes and restores pill
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(thinkPill.hidden).toBe(true);
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(thinkPill.hidden).toBe(false);

    // Exiting Present mode closes & hides pill cleanly
    presentBtn.click();
    expect(thinkPill.hidden).toBe(true);
    expect(thinkBtn.hidden).toBe(true);
  });

  it('4. preserves Lightbox shortcut guard, CSS print rules, regex hygiene, and 4-copy mirror parity', () => {
    expect(read('packets-present-export.js')).toContain('data-awp-lightbox-open');
    const css = read('packets.css');
    expect(css).toContain('.try-think-pill');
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
