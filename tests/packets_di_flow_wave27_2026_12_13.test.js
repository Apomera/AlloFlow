// Wave 27 Direct Instruction flow enhancements (2026-12-13):
// 1) Maze Reading (packets-maze.js) mounts Practice-only pre-teach DI links (#maze-preteach-links:
//    Word-Card DI drill, Vocab Teacher script, and Teach & blend words) extracted from target blank
//    answers on Step 3, strictly hidden in Check/probe mode.
// 2) Quick Naming (packets-symbol-runner.js) mounts Practice-only literacy DI links (#sr-teach-blend
//    and #sr-word-cards-di) synced live to letter vs. word sets, strictly hidden in 1-minute Check
//    mode and on Math/non-literacy sets.
// 3) Choice, Sort & Write (packets-choice.js) mounts Practice-only pre-teach DI links
//    (#choice-preteach-links: Word-Card DI drill, Vocab Teacher script, Teach & blend terms) from
//    Concept Sort cards and Academic Word Banks on Step 3, strictly hidden in Check/probe mode.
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

describe('Wave 27 DI Flow Enhancements (2026-12-13)', () => {
  it('mounts Practice-only pre-teach DI links in Maze Reading (packets-maze.js) and hides them in Check mode', async () => {
    const dom = new JSDOM(read('packets-maze.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-maze.html#practice-mode',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }

    // Advance to Step 3 in Practice mode (default starter passage is ready)
    d.getElementById('next-1').click();
    await wait(30);
    d.getElementById('next-2').click();
    const bar = await waitUntil(() => {
      const el = d.getElementById('maze-preteach-links');
      return el && !el.hidden ? el : null;
    }, 6000);
    expect(bar).not.toBeNull();
    expect(bar.getAttribute('data-maze-preteach')).toBe('1');
    expect(bar.querySelector('[data-maze-preteach-cards="1"]').getAttribute('href')).toContain('packets-present-export.html#words=');
    expect(bar.querySelector('[data-maze-preteach-vocab="1"]').getAttribute('href')).toContain('packets-vocab.html#rehearse=');
    expect(bar.querySelector('[data-maze-preteach-blend="1"]').getAttribute('href')).toContain('packets-make.html#rehearse=');
    expect(bar.querySelector('[data-maze-preteach-blend="1"]').getAttribute('href')).toContain('&teach=words');

    // Switch to Check (probe) mode and verify pre-teach links are strictly hidden
    const probeRadio = d.querySelector('input[name="mode"][value="probe"]');
    probeRadio.checked = true;
    probeRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    await wait(30);
    expect(d.getElementById('maze-preteach-links').hidden).toBe(true);
  });

  it('mounts Practice-only literacy DI links in Quick Naming (packets-symbol-runner.js) and hides them in Check & Math sets', async () => {
    const dom = new JSDOM(read('packets-symbol-runner.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-symbol-runner.html',
    });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const s of [...d.querySelectorAll('script[src]')]) {
      const src = s.getAttribute('src');
      if (src) w.eval(read(src));
    }

    // 1. Default Practice letter set -> Teach sounds visible, Word-Card drill hidden (single letters)
    const blendLink = await waitUntil(() => d.getElementById('sr-teach-blend'), 4000);
    const cardsLink = d.getElementById('sr-word-cards-di');
    expect(blendLink).not.toBeNull();
    expect(blendLink.hidden).toBe(false);
    expect(blendLink.getAttribute('href')).toBe('packets-make.html#teach=1');
    expect(cardsLink.hidden).toBe(true);

    // 2. Enter custom literacy words -> Teach & blend words + Word-Card DI drill both visible
    const customIn = d.getElementById('sr-custom');
    customIn.value = 'ship, chin, frog';
    customIn.dispatchEvent(new w.Event('input', { bubbles: true }));
    await wait(30);
    expect(blendLink.hidden).toBe(false);
    expect(blendLink.textContent).toBe('Teach & blend words');
    expect(blendLink.getAttribute('href')).toBe('packets-make.html#rehearse=ship%2Cchin%2Cfrog&teach=words');
    expect(cardsLink.hidden).toBe(false);
    expect(cardsLink.getAttribute('href')).toBe('packets-present-export.html#words=ship%2Cchin%2Cfrog&script=1');

    // 3. Switch to 1-minute Check mode -> BOTH literacy DI links strictly hidden
    const checkRadio = d.querySelector('input[name="sr-packet-mode"][value="check"]');
    checkRadio.checked = true;
    checkRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    await wait(20);
    expect(blendLink.hidden).toBe(true);
    expect(cardsLink.hidden).toBe(true);

    // 4. Return to Practice mode with Math, Subitizing, and Stroop sets -> BOTH literacy DI links stay strictly hidden
    const pracRadio = d.querySelector('input[name="sr-packet-mode"][value="practice"]');
    pracRadio.checked = true;
    pracRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    customIn.value = '';
    customIn.dispatchEvent(new w.Event('input', { bubbles: true }));
    const modeSel = d.getElementById('sr-mode');
    for (const nonLit of ['math_make_10', 'subitize_dots', 'color_word_stroop']) {
      modeSel.value = nonLit;
      modeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
      await wait(15);
      expect(blendLink.hidden, nonLit).toBe(true);
      expect(cardsLink.hidden, nonLit).toBe(true);
    }
  });

  it('mounts Practice-only pre-teach DI links in Choice, Sort & Write (packets-choice.js) and hides them in Check mode', async () => {
    async function bootChoice(hash) {
      const dom = new JSDOM(read('packets-choice.html'), {
        runScripts: 'outside-only',
        pretendToBeVisual: true,
        url: 'https://packets.test/packets-choice.html' + hash,
      });
      const w = dom.window, d = w.document;
      opened.push(w);
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
      w.HTMLElement.prototype.scrollIntoView = function () {};
      for (const s of [...d.querySelectorAll('script[src]')]) {
        const src = s.getAttribute('src');
        if (src) w.eval(read(src));
      }
      d.getElementById('next-1').click();
      await wait(30);
      d.getElementById('next-2').click();
      await waitUntil(() => d.getElementById('paper-choice-sheet') && d.getElementById('paper-choice-sheet').getAttribute('data-ready') === '1', 6000);
      return { w, d };
    }

    // Practice Concept Sort -> pre-teach links mounted with cards/vocab/blend
    const prac = await bootChoice('#activity=concept_sort&practice-mode');
    const bar = prac.d.getElementById('choice-preteach-links');
    expect(bar).not.toBeNull();
    expect(bar.hidden).toBe(false);
    expect(bar.querySelector('[data-choice-preteach-cards="1"]').getAttribute('href')).toContain('packets-present-export.html#words=');
    expect(bar.querySelector('[data-choice-preteach-vocab="1"]').getAttribute('href')).toContain('packets-vocab.html#rehearse=');
    expect(bar.querySelector('[data-choice-preteach-blend="1"]').getAttribute('href')).toContain('&teach=words');

    // Check Concept Sort -> pre-teach links strictly hidden/absent
    const chk = await bootChoice('#activity=concept_sort&check-mode');
    const chkBar = chk.d.getElementById('choice-preteach-links');
    expect(!chkBar || chkBar.hidden).toBe(true);
  });

  it('preserves browser-safe regex and Check-mode isolation invariants across Wave 27 files', () => {
    for (const rel of ['packets-maze.js', 'packets-symbol-runner.js', 'packets-choice.js']) {
      expect(read(rel)).not.toMatch(/\(\?<=/);
    }
    expect(read('packets-maze.js')).toContain('data-maze-preteach');
    expect(read('packets-symbol-runner.js')).toContain('data-sr-teach-blend');
    expect(read('packets-choice.js')).toContain('data-choice-preteach');
  });
});
