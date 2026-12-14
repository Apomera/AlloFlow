// Wave 28 Direct Instruction flow enhancements (2026-12-13):
// Completes 100% Step 3 Practice-only Pre-Teach & Cross-Tool DI Link parity across all remaining
// literacy makers:
// 1) Vocabulary (packets-vocab.js): #vocab-preteach-links (Word-Card DI drill, single-word Teach &
//    blend words with L1 carryover, Quick Naming DI script) beside #print-vocab-di-script, strictly
//    hidden in Check mode.
// 2) Phonics & Sounds (packets-make.js): #ws-preteach-links (Word-Card DI drill, Vocab Teacher
//    script, Quick Naming DI script) beside #print-di-script, strictly hidden in Check mode.
// 3) Read-Along (packets-read-along.js): #ra-preteach-links (Word-Card DI drill, Vocab Teacher
//    script, single-word Teach & blend words) from preview/glossary/support words beside
//    #preview-script, strictly hidden in Check mode.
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

describe('Wave 28 DI Flow Enhancements (2026-12-13)', () => {
  it('mounts Practice-only Step 3 DI cross-links in Vocabulary (packets-vocab.js) and hides them in Check mode', async () => {
    const dom = new JSDOM(read('packets-vocab.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-vocab.html#practice-mode&rehearse=habitat,predator,prey,adapt',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:w28-vocab';
    w.URL.revokeObjectURL = () => {};
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (!src) continue;
      if (src === 'packets_vocab_bank_en.js') w.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      else w.eval(read(src));
    }

    // Advance to Step 3 so packet builds in Practice mode
    await waitUntil(() => d.getElementById('next-2') && !d.getElementById('next-2').disabled, 6000);
    d.getElementById('next-2').click();
    const bar = await waitUntil(() => {
      const el = d.getElementById('vocab-preteach-links');
      return el && !el.hidden ? el : null;
    }, 6000);
    expect(bar).not.toBeNull();
    expect(bar.getAttribute('data-vocab-preteach')).toBe('1');
    expect(bar.querySelector('[data-vocab-preteach-cards="1"]').getAttribute('href')).toBe('packets-present-export.html#words=habitat%2Cpredator%2Cprey%2Cadapt&script=1');
    expect(bar.querySelector('[data-vocab-preteach-blend="1"]').getAttribute('href')).toBe('packets-make.html#rehearse=habitat%2Cpredator%2Cprey%2Cadapt&teach=words');
    expect(bar.querySelector('[data-vocab-preteach-qn="1"]').getAttribute('href')).toBe('packets-symbol-runner.html#rehearse=habitat%2Cpredator%2Cprey%2Cadapt&script=1');

    // Switch to Check mode -> strictly hidden
    const checkRadio = d.querySelector('input[name="mode"][value="check"]');
    checkRadio.checked = true;
    checkRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    await wait(40);
    expect(d.getElementById('vocab-preteach-links').hidden).toBe(true);
  });

  it('mounts Practice-only Step 3 DI cross-links in Phonics & Sounds (packets-make.js) and hides them in Check mode', async () => {
    const dom = new JSDOM(read('packets-make.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-make.html#rehearse=ship,chat,thin,shop',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:w28-make';
    w.URL.revokeObjectURL = () => {};
    w.HTMLElement.prototype.scrollIntoView = function () {};
    w.fetch = async () => ({ ok: false, status: 404, headers: { get: () => null }, text: async () => '' });
    const scripts = [...d.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
    for (const src of scripts.filter((s) => s !== 'packets-make.js')) w.eval(read(src));
    w.eval(read('packets-make.js'));

    await waitUntil(() => d.getElementById('loading') && d.getElementById('loading').hidden, 10000);
    const bar = await waitUntil(() => {
      const el = d.getElementById('ws-preteach-links');
      return el && !el.hidden ? el : null;
    }, 6000);
    expect(bar).not.toBeNull();
    expect(bar.getAttribute('data-ws-preteach')).toBe('1');
    expect(bar.querySelector('[data-ws-preteach-cards="1"]').getAttribute('href')).toBe('packets-present-export.html#words=ship%2Cchat%2Cthin%2Cshop&script=1');
    expect(bar.querySelector('[data-ws-preteach-vocab="1"]').getAttribute('href')).toBe('packets-vocab.html#rehearse=ship%2Cchat%2Cthin%2Cshop&script=1');
    expect(bar.querySelector('[data-ws-preteach-qn="1"]').getAttribute('href')).toBe('packets-symbol-runner.html#rehearse=ship%2Cchat%2Cthin%2Cshop&script=1');

    // Switch to Check mode -> strictly hidden
    const checkRadio = d.querySelector('input[name="help-mode"][value="check"]');
    checkRadio.checked = true;
    checkRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    await wait(40);
    expect(d.getElementById('ws-preteach-links').hidden).toBe(true);
  });

  it('mounts Practice-only Step 3 pre-teach DI links in Read-Along (packets-read-along.js) and hides them in Check mode', async () => {
    const dom = new JSDOM(read('packets-read-along.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-read-along.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.URL.createObjectURL = () => 'blob:w28-ra';
    w.URL.revokeObjectURL = () => {};
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }

    const raText = d.getElementById('f-text');
    raText.value = 'Frogs live in a pond habitat. The water cycle keeps the pond full.';
    raText.dispatchEvent(new w.Event('input', { bubbles: true }));
    await waitUntil(() => w.AlloPacketReadAlongPage.state.sentences.length >= 2, 4000);

    const pwIn = d.getElementById('f-preview-words');
    pwIn.value = 'habitat | the natural home of a plant or animal\nwater cycle | how water moves around Earth';
    pwIn.dispatchEvent(new w.Event('input', { bubbles: true }));

    const bar = await waitUntil(() => {
      const el = d.getElementById('ra-preteach-links');
      return el && !el.hidden ? el : null;
    }, 4000);
    expect(bar).not.toBeNull();
    expect(bar.getAttribute('data-ra-preteach')).toBe('1');
    expect(bar.querySelector('[data-ra-preteach-cards="1"]').getAttribute('href')).toContain('packets-present-export.html#words=');
    expect(bar.querySelector('[data-ra-preteach-vocab="1"]').getAttribute('href')).toContain('packets-vocab.html#rehearse=');
    expect(bar.querySelector('[data-ra-preteach-blend="1"]').getAttribute('href')).toBe('packets-make.html#rehearse=habitat&teach=words');

    // Switch to Check mode -> strictly hidden even when preview-words textarea has content
    const modeSel = d.getElementById('chk-help-mode');
    modeSel.value = 'check';
    modeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    await wait(60);
    const chkBar = d.getElementById('ra-preteach-links');
    expect(!chkBar || chkBar.hidden).toBe(true);
  });

  it('preserves browser-safe regex and Check-mode isolation invariants across Wave 28 files', () => {
    for (const rel of ['packets-vocab.js', 'packets-make.js', 'packets-read-along.js']) {
      expect(read(rel)).not.toMatch(/\(\?<=/);
    }
    expect(read('packets-vocab.js')).toContain('data-vocab-preteach');
    expect(read('packets-make.js')).toContain('data-ws-preteach');
    expect(read('packets-read-along.js')).toContain('data-ra-preteach');
  });
});
