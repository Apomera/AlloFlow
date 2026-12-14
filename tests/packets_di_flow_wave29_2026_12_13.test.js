// Wave 29 Direct Instruction flow enhancements & visual/print CSS polish (2026-12-13):
// 1) Activity Compiler (packets-compile.js) mounts Practice-only Step 3 pre-teach DI links
//    (#compile-preteach-links: Word-Card DI drill, Vocab Teacher script, Teach & blend terms)
//    from Concept Sort cards, Cloze/Writing word banks, and glossary terms, strictly hidden in
//    Check mode.
// 2) Picture Manager (packets-pictures.js) mounts 1-click Direct Instruction actions
//    ([data-pictures-di-actions="1"]) for saved picture words (Word-Card DI drill, Vocab Teacher
//    script, single-word Teach & blend saved words) and hides them when no pictures are saved.
// 3) Responsive flex-wrap spacing, high-contrast/forced-colors support, and @media print hiding
//    in packets.css, packets-qr.css, and packets-make.css across all Wave 24-29 DI link bars and
//    the Word Editor live oral-blending cue (.wp-di-cue).
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(fn, timeout = 8000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const v = fn();
    if (v) return v;
    await wait(25);
  }
  return fn();
}

describe('Wave 29 DI Flow Enhancements & CSS Polish (2026-12-13)', () => {
  it('mounts Practice-only pre-teach DI links in Activity Compiler (packets-compile.js) and hides them in Check mode', async () => {
    const dom = new JSDOM(read('packets-compile.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-compile.html#practice-mode',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:cmp-w29';
    w.URL.revokeObjectURL = () => {};
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }
    d.dispatchEvent(new w.Event('DOMContentLoaded'));

    // Load the built-in Concept Sort sample (checkCapable + cards including single-word "Rainwater")
    const sortBtn = d.querySelector('#sample-list button[data-sample-id="sample_concept_sort"]');
    expect(sortBtn).toBeTruthy();
    sortBtn.click();
    await wait(60);

    // Move to Step 3 in Practice mode
    if (d.getElementById('next-1') && !d.getElementById('step-1').hidden) d.getElementById('next-1').click();
    await wait(40);
    if (d.getElementById('next-2') && !d.getElementById('step-2').hidden) d.getElementById('next-2').click();

    const bar = await waitUntil(() => {
      const el = d.getElementById('compile-preteach-links');
      return el && !el.hidden ? el : null;
    }, 6000);
    expect(bar).not.toBeNull();
    expect(bar.getAttribute('data-compile-preteach')).toBe('1');
    expect(bar.querySelector('[data-compile-preteach-cards="1"]').getAttribute('href')).toContain('packets-present-export.html#words=');
    expect(bar.querySelector('[data-compile-preteach-vocab="1"]').getAttribute('href')).toContain('packets-vocab.html#rehearse=');
    expect(bar.querySelector('[data-compile-preteach-blend="1"]').getAttribute('href')).toContain('packets-make.html#rehearse=');

    // Return to Step 2, switch to Check (probe) mode, rebuild Step 3 -> strictly hidden
    if (d.getElementById('back-3')) d.getElementById('back-3').click();
    await wait(30);
    const probeRadio = d.querySelector('input[name="mode"][value="probe"]');
    expect(probeRadio.disabled).toBe(false);
    probeRadio.checked = true;
    probeRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    await wait(30);
    if (d.getElementById('next-2')) d.getElementById('next-2').click();
    await wait(80);
    expect(d.getElementById('compile-preteach-links').hidden).toBe(true);
    expect(d.getElementById('view-di-script').hidden).toBe(true);
  });

  it('mounts Direct Instruction actions for saved words in Picture Manager (packets-pictures.js) and hides when empty', async () => {
    const dom = new JSDOM(read('packets-pictures.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-pictures.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.HTMLElement.prototype.scrollIntoView = function () {};

    let savedRows = [
      { word: 'habitat', picture: { dataUri: 'data:image/png;base64,iVBORw0KGgo=', credit: { own: true } } },
      { word: 'water cycle', picture: { dataUri: 'data:image/png;base64,iVBORw0KGgo=', credit: { own: true } } },
    ];
    const mockStore = {
      available: () => Promise.resolve(true),
      list: () => Promise.resolve(savedRows.map((r) => ({ word: r.word, picture: true }))),
      get: (word) => Promise.resolve(savedRows.find((r) => r.word === word) || null),
      getMany: (words) => {
        const out = {};
        words.forEach((wd) => { const hit = savedRows.find((r) => r.word === wd); if (hit) out[wd] = hit; });
        return Promise.resolve(out);
      },
      put: (word, delta) => {
        if (delta && delta.picture === null) savedRows = savedRows.filter((r) => r.word !== word);
        return Promise.resolve({ ok: true });
      },
      onChange: () => {},
      creditLine: () => 'Your own picture',
      limits: { imageBytes: 1000000 },
    };

    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_my_words.js') w.AlloPacketMyWords = mockStore;
      else w.eval(read(src));
    }

    const host = await waitUntil(() => {
      const el = d.getElementById('pictures-di-actions');
      return el && !el.hidden ? el : null;
    }, 4000);
    expect(host).not.toBeNull();
    expect(host.getAttribute('data-pictures-di-actions')).toBe('1');
    expect(host.querySelector('[data-pictures-di-cards="1"]').getAttribute('href')).toBe('packets-present-export.html#words=habitat%2Cwater%20cycle&script=1');
    expect(host.querySelector('[data-pictures-di-vocab="1"]').getAttribute('href')).toBe('packets-vocab.html#rehearse=habitat%2Cwater%20cycle&script=1');
    // Multi-word "water cycle" excluded from single-word Teach & blend
    expect(host.querySelector('[data-pictures-di-blend="1"]').getAttribute('href')).toBe('packets-make.html#rehearse=habitat&teach=words');

    // Removing all saved pictures hides the DI action bar cleanly
    const removeBtns = [...d.querySelectorAll('#mine-list button[data-word]')];
    for (const b of removeBtns) {
      b.click();
      await wait(40);
    }
    await waitUntil(() => d.getElementById('pictures-di-actions').hidden === true, 3000);
    expect(d.getElementById('pictures-di-actions').hidden).toBe(true);
  });

  it('includes responsive layout, forced-colors, and print-hiding CSS for Wave 24-29 DI bars and preserves regex safety', () => {
    const mainCss = read('packets.css');
    const qrCss = read('packets-qr.css');
    const makeCss = read('packets-make.css');

    for (const cls of ['.maze-preteach-links', '.choice-preteach-links', '.vocab-preteach-links', '.ws-preteach-links', '.ra-preteach-links', '.compile-preteach-links']) {
      expect(mainCss).toContain(cls);
    }
    expect(mainCss).toContain('@media print');
    expect(mainCss).toContain('.no-print');
    expect(qrCss).toContain('.qr-row-di:not([hidden])');
    expect(qrCss).toContain('display: none !important');
    expect(makeCss).toContain('.wp-di-cue');
    expect(makeCss).toContain('forced-colors: active');

    for (const rel of ['packets-compile.js', 'packets-pictures.js']) {
      expect(read(rel)).not.toMatch(/\(\?<=/);
    }
  });
});
