// Wave 39 Smartboard Stage Edge Nav, Setup Look Presets, Elkonin Blank Boxes & Teach-Together Quick-Nav Pill (2026-12-13):
// 1) Smartboard stage edge chevrons ([data-awp-edge-nav]) advance/retreat slides, hide during overlays/single-card decks, and export offline.
// 2) One-click Presentation Look Presets ([data-awp-look-preset]) configure theme + font + transition + pace in Setup.
// 3) Elkonin blank letter/sound boxes (E shortcut) scaffold Spelling & Vocabulary without disclosing hidden letters.
// 4) Teach-Together floating Quick-Nav pill (#try-nav-pill) displays spoiler-free position & prev/next controls in Present mode.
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

describe('Wave 39 Stage Edge Nav, Setup Look Presets, Elkonin Boxes & Teach-Together Quick-Nav (2026-12-13)', () => {
  it('1. applies Setup Look Presets and wires smartboard stage edge chevrons with overlay hiding and offline export', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Presets & Edge Nav',
      words: [
        { word: 'habitat', definition: 'Natural home.' },
        { word: 'canopy', definition: 'Leaf layer.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = w.AlloModules.WordPractice.open(pack);

    // Setup Look Presets configure theme + font + transition + pace in one click
    const projPreset = d.querySelector('[data-awp-look-preset="projector"]');
    const drillPreset = d.querySelector('[data-awp-look-preset="drill"]');
    expect(projPreset).not.toBeNull();
    projPreset.click();
    expect(projPreset.getAttribute('aria-pressed')).toBe('true');
    expect(d.querySelector('select[id$="cardTheme"]').value).toBe('midnight');
    expect(d.querySelector('select[id$="cardTransition"]').value).toBe('slide');
    expect(d.querySelector('.awp-card-preview').classList.contains('awp-card-animating')).toBe(true);

    drillPreset.click();
    expect(drillPreset.getAttribute('aria-pressed')).toBe('true');
    expect(projPreset.getAttribute('aria-pressed')).toBe('false');
    expect(d.querySelector('select[id$="cardTheme"]').value).toBe('sage');
    expect(d.querySelector('select[id$="cardTransition"]').value).toBe('zoom');
    expect(d.querySelector('select[id$="cardTransitionPace"]').value).toBe('snappy');

    // Enter Present mode -> stage edge nav buttons navigate cleanly and hide on overlays
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);
    const player = d.querySelector('.awp-player');
    const edgePrev = player.querySelector('[data-awp-edge-nav="prev"]');
    const edgeNext = player.querySelector('[data-awp-edge-nav="next"]');
    expect(edgePrev.hidden).toBe(false);
    expect(edgePrev.disabled).toBe(true);
    expect(edgeNext.disabled).toBe(false);

    edgeNext.click();
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 2 of 2');
    expect(edgePrev.disabled).toBe(false);
    edgePrev.click();
    expect(player.querySelector('.awp-progress').textContent).toBe('Card 1 of 2');

    // Pause screen (.) hides edge nav; Escape restores
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(edgePrev.hidden).toBe(true);
    expect(edgeNext.hidden).toBe(true);
    player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(edgePrev.hidden).toBe(false);
    api.close();

    // Offline export ships edge nav and Elkonin boxes button
    const offlineHtml = w.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w39.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('[data-awp-edge-nav="next"]')).not.toBeNull();
    expect(offDom.window.document.querySelector('[data-awp-elkonin-toggle="1"]')).not.toBeNull();
  });

  it('2. renders spoiler-safe Elkonin blank letter/sound boxes (E) in Spelling and Vocabulary modes', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.eval(read('word_practice_module.js'));

    // Spelling mode: blank letter boxes NEVER reveal the secret letters
    const api1 = w.AlloModules.WordPractice.open({
      title: 'Spell Boxes',
      words: [{ word: 'ship', phonemes: [{ label: 'sh' }, { label: 'i' }, { label: 'p' }] }],
      options: { mode: 'spelling', repetitions: 1, shuffle: false },
    });
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(20);
    const p1 = d.querySelector('.awp-player');
    expect(p1.querySelector('[data-awp-elkonin-boxes="1"]')).toBeNull();

    p1.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'e', bubbles: true }));
    const boxes1 = p1.querySelector('[data-awp-elkonin-boxes="1"]');
    expect(boxes1).not.toBeNull();
    expect(boxes1.querySelectorAll('.awp-elkonin-box')).toHaveLength(4);
    expect(boxes1.textContent).toBe('4 letters');
    expect(p1.querySelector('.awp-card').textContent.toLowerCase()).not.toContain('ship');
    api1.close();

    // Vocabulary mode: renders phoneme count sound boxes
    const api2 = w.AlloModules.WordPractice.open({
      title: 'Sound Boxes',
      words: [{ word: 'ship', definition: 'Large boat.', phonemes: [{ label: 'sh' }, { label: 'i' }, { label: 'p' }] }],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    });
    [...d.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(20);
    const p2 = d.querySelector('.awp-player');
    p2.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'e', bubbles: true }));
    const boxes2 = p2.querySelector('[data-awp-elkonin-boxes="1"]');
    expect(boxes2.querySelectorAll('.awp-elkonin-box')).toHaveLength(3);
    expect(boxes2.textContent).toBe('3 sounds');
    api2.close();
  });

  it('3. syncs floating Quick-Nav pill (#try-nav-pill) in Teach-Together Present Mode and preserves mirror parity', async () => {
    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w39-preview',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    const channels = [];
    w.BroadcastChannel = class {
      constructor(name) { this.name = name; this.onmessage = null; channels.push(this); }
      postMessage() {}
      close() {}
    };
    w.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><script type="application/json" id="packet-manifest">{"kind":"alloflow-packet-manifest"}</script><main>Practice</main></body></html>',
    });
    w.URL.createObjectURL = () => 'blob:https://packets.test/w39-frame';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));
    await wait(30);

    const navPill = d.getElementById('try-nav-pill');
    const presentBtn = d.getElementById('try-present');
    expect(navPill).not.toBeNull();
    expect(navPill.hidden).toBe(true);

    // Deliver preview-bar state over BroadcastChannel
    expect(channels.length).toBeGreaterThan(0);
    channels[0].onmessage({
      data: {
        type: 'preview-bar',
        id: 'blob:https://packets.test/w39-preview',
        bar: {
          where: 'Question 2 of 5 (secretword)',
          whereQuiet: 'Question 2 of 5',
          nav: { total: 5, started: true, finished: false, index: 1, canPrev: true, canNext: true, items: [] },
        },
      },
    });
    // Still hidden outside Present mode
    expect(navPill.hidden).toBe(true);

    // Enter Present mode -> floating pill shows spoiler-free "2 / 5"
    presentBtn.hidden = false;
    presentBtn.click();
    expect(navPill.hidden).toBe(false);
    expect(navPill.querySelector('[data-try-nav-count="1"]').textContent).toBe('2 / 5');
    expect(navPill.textContent).not.toContain('secretword');

    // Pause screen hides quick-nav pill; Escape restores it; exiting Present mode hides it
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: '.', bubbles: true }));
    expect(navPill.hidden).toBe(true);
    w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(navPill.hidden).toBe(false);
    presentBtn.click();
    expect(navPill.hidden).toBe(true);

    // CSS, regex hygiene, and 4-copy mirror parity
    const css = read('packets.css');
    expect(css).toContain('.try-nav-pill');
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
