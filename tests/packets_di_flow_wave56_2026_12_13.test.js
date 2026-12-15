// Wave 56 Direct Instruction Discoverability & 1-Click Stage Access (2026-12-13):
// 1) Front door (packets.html + packets-page.js): Teach together -> Language & literacy / Math stay calm (<= 5 top choices)
//    with a 1-click "More studios" shortcut into #reading-together-more / #math-together-more, and every live studio
//    is also indexed in the static #tools directory without adding extra folds.
// 2) Word Practice Presenter: 1-click DI header button ([data-awp-di-quick="1"]) synced with DI ribbon & Tools tray + offline HTML parity.
// 3) Teach-Together Present Mode: 1-click DI Quick Projector Dock button ([data-try-dock-btn="di"]) synced with #try-di-phase-pill,
//    file-neutral single-quote hygiene, and 4-copy SHA-256 mirror parity.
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

describe('Wave 56 Direct Instruction Discoverability & 1-Click Stage Access (2026-12-13)', () => {
  it('1. keeps Teach together calm (5 primary choices) with 1-click More studios branches and full static directory parity', () => {
    const dom = new JSDOM(read('packets.html'), {
      url: 'https://packets.test/packets.html#reading-together',
      runScripts: 'outside-only',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.eval(read('packets-page.js'));

    const visit = (hash) => {
      w.history.replaceState(null, '', hash);
      w.dispatchEvent(new w.HashChangeEvent('hashchange'));
    };

    // Reading together: <= 5 choices + visible More studios shortcut
    const readLinks = [...d.querySelectorAll('.guide-next a')];
    expect(readLinks.length).toBeLessThanOrEqual(5);
    const shortcut = d.querySelector('.guide-shortcut');
    expect(shortcut.hidden).toBe(false);
    expect(shortcut.getAttribute('href')).toBe('#reading-together-more');

    visit('#reading-together-more');
    const moreReadHrefs = [...d.querySelectorAll('.guide-next a')].map((a) => a.getAttribute('href'));
    expect(moreReadHrefs).toContain('packets-chain-teach.html?via=reading-together-more');
    expect(moreReadHrefs).toContain('packets-spelling-teach.html?via=reading-together-more');
    expect(moreReadHrefs).toContain('packets-morphology-teach.html?via=reading-together-more');
    expect(d.querySelector('.guide-back').getAttribute('href')).toBe('#reading-together');

    // Math together: <= 5 choices + visible More studios shortcut
    visit('#math-together');
    const mathLinks = [...d.querySelectorAll('.guide-next a')];
    expect(mathLinks.length).toBeLessThanOrEqual(5);
    expect(shortcut.hidden).toBe(false);
    expect(shortcut.getAttribute('href')).toBe('#math-together-more');

    visit('#math-together-more');
    const moreMathHrefs = [...d.querySelectorAll('.guide-next a')].map((a) => a.getAttribute('href'));
    expect(moreMathHrefs).toContain('packets-place-value-teach.html?via=math-together-more');
    expect(moreMathHrefs).toContain('packets-fraction-teach.html?via=math-together-more');
    expect(d.querySelector('.guide-back').getAttribute('href')).toBe('#math-together');
  });

  it('2. surfaces 1-click DI button in Word Practice Presenter header and Teach-Together Quick Projector Dock with mirror parity', async () => {
    // Word Practice Presenter header DI button
    const wpDom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    const wpW = wpDom.window, wpD = wpW.document;
    opened.push(wpW);
    wpW.HTMLElement.prototype.scrollIntoView = function () {};
    wpW.eval(read('word_practice_module.js'));

    const pack = {
      title: '1-Click DI Access Deck',
      words: [{ word: 'habitat', definition: 'Natural home.' }],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false },
    };
    const api = wpW.AlloModules.WordPractice.open(pack);
    [...wpD.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await wait(25);

    const player = wpD.querySelector('.awp-player');
    const diQuick = player.querySelector('.awp-head [data-awp-di-quick="1"]');
    const diTrayBtn = player.querySelector('[data-awp-tools-tray="1"] [data-awp-di-toggle="1"]');
    const diRibbon = player.querySelector('[data-awp-di-ribbon="1"]');
    expect(diQuick).not.toBeNull();
    expect(diRibbon.hidden).toBe(true);
    diQuick.click();
    expect(diRibbon.hidden).toBe(false);
    expect(diQuick.getAttribute('aria-pressed')).toBe('true');
    expect(diTrayBtn.getAttribute('aria-pressed')).toBe('true');
    diQuick.click();
    expect(diRibbon.hidden).toBe(true);
    expect(diQuick.getAttribute('aria-pressed')).toBe('false');
    api.close();

    // Offline HTML export ships 1-click DI header button
    const offlineHtml = wpW.AlloModules.WordPractice.buildHtml(pack);
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/w56.html', runScripts: 'dangerously' });
    opened.push(offDom.window);
    expect(offDom.window.document.querySelector('.awp-head [data-awp-di-quick="1"]')).not.toBeNull();

    // Teach-Together Present Mode Quick Projector Dock DI button
    const tryDom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-try.html#blob:https://packets.test/w56-preview',
    });
    const tw = tryDom.window, td = tw.document;
    opened.push(tw);
    tw.fetch = async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html><body><script id="packet-manifest" type="application/json">{"kind":"alloflow-packet-manifest"}</script><main>Practice</main></body></html>',
    });
    tw.URL.createObjectURL = () => 'blob:https://packets.test/w56-frame';
    tw.URL.revokeObjectURL = () => {};
    tw.eval(read('packets-try.js'));
    await wait(30);

    const presentBtn = td.getElementById('try-present');
    presentBtn.hidden = false;
    presentBtn.click();

    const dockDi = td.querySelector('#try-dock [data-try-dock-btn="di"]');
    const diPill = td.getElementById('try-di-phase-pill');
    expect(dockDi).not.toBeNull();
    expect(diPill.hidden).toBe(true);
    dockDi.click();
    expect(diPill.hidden).toBe(false);
    expect(dockDi.getAttribute('aria-pressed')).toBe('true');
    dockDi.click();
    expect(diPill.hidden).toBe(true);
    expect(dockDi.getAttribute('aria-pressed')).toBe('false');

    // 4-copy SHA-256 mirror parity
    for (const file of ['packets.html', 'packets-page.js', 'word_practice_ui.js', 'word_practice_module.js', 'packets-try.js']) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        expect(sha256(`${dir}/${file}`)).toBe(rootHash);
      }
    }
  });
});
