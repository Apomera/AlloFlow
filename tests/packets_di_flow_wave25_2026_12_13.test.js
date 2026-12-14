// Wave 25 Direct Instruction flow enhancements (2026-12-13):
// 1) RTI Progress Vault (packets-rti.js) fixes isMathMeasure false positives on reading_comp /
//    story_retell, guarantees explicit #practice-mode&script=1 on Read-Along & Quick Naming DI
//    links, keeps #rti-teach-sounds-link text accurately synced per measure, and mounts a
//    literacy-only #rti-word-cards-link ([data-rti-word-cards="1"]) beside it.
// 2) Present & Print (packets-present-export.js) fixes the #from-vocab&script=1 and
//    #from-word-sounds&script=1 early-return bug so the Word-Card DI Script auto-opens after saved
//    words load, adds Check-mode hash blocking (#check-mode&script=1), and adds a 1-click
//    "Open Vocab Teacher script" button (#pe-open-vocab-script) with Check-mode protection.
import { describe, it, expect, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const cards = require(path.join(ROOT, 'packets-print-cards.js'));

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

describe('Wave 25 DI Flow Enhancements (2026-12-13)', () => {
  it('routes literacy vs math RTI measures accurately, syncs teach labels, and mounts #rti-word-cards-link', () => {
    const dom = new JSDOM(read('packets-rti.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://packets.test/packets-rti.html',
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

    const rtiTools = w.AlloPacketRtiTools;
    expect(rtiTools && typeof rtiTools.syncDiLinksForMeasure).toBe('function');

    const diLink = d.getElementById('rti-di-script-link');
    const teachLink = d.getElementById('rti-teach-sounds-link');
    const mathLink = d.getElementById('rti-teach-math-link');

    // Regression fix: reading_comp and story_retell must route to Read-Along (NOT Math!)
    for (const litComp of ['reading_comp', 'story_retell']) {
      rtiTools.syncDiLinksForMeasure(litComp);
      expect(diLink.getAttribute('href')).toBe('packets-read-along.html#practice-mode&script=1');
      expect(teachLink.hidden).toBe(false);
      expect(teachLink.getAttribute('href')).toBe('packets-make.html#teach=words');
      expect(teachLink.textContent).toBe('Teach & blend words');
      expect(mathLink.hidden).toBe(true);
      const wc = d.getElementById('rti-word-cards-link');
      expect(wc).not.toBeNull();
      expect(wc.hidden).toBe(false);
      expect(wc.getAttribute('href')).toBe('packets-present-export.html#script=1');
    }

    // ORF keeps Read-Along script contract, updates teachLink label, and shows Word-Card drill
    rtiTools.syncDiLinksForMeasure('orf');
    expect(diLink.getAttribute('href')).toBe('packets-read-along.html#script=1');
    expect(teachLink.hidden).toBe(false);
    expect(teachLink.textContent).toBe('Teach & blend words');
    expect(d.getElementById('rti-word-cards-link').hidden).toBe(false);
    expect(mathLink.hidden).toBe(true);

    // LNF / RAN keep Quick Naming script contract and keep Word-Card drill visible
    for (const qn of ['lnf', 'ran']) {
      rtiTools.syncDiLinksForMeasure(qn);
      expect(diLink.getAttribute('href')).toBe('packets-symbol-runner.html#script=1');
      expect(teachLink.hidden).toBe(false);
      expect(teachLink.textContent).toBe('Teach sounds (Watch \u00b7 Say \u00b7 Try)');
      expect(d.getElementById('rti-word-cards-link').hidden).toBe(false);
      expect(mathLink.hidden).toBe(true);
    }

    // Vocab updates teachLink label to Word-Card DI drill and hides duplicate #rti-word-cards-link
    rtiTools.syncDiLinksForMeasure('vocab');
    expect(diLink.getAttribute('href')).toBe('packets-vocab.html#practice-mode&script=1');
    expect(teachLink.hidden).toBe(false);
    expect(teachLink.getAttribute('href')).toBe('packets-present-export.html#script=1');
    expect(teachLink.textContent).toBe('Word-Card DI drill');
    expect(d.getElementById('rti-word-cards-link').hidden).toBe(true);
    expect(mathLink.hidden).toBe(true);

    // Math measures hide literacy teach & word-cards links and show math live link
    for (const mm of ['math', 'arithmetic', 'missing', 'quantity', 'frac', 'word_problem']) {
      rtiTools.syncDiLinksForMeasure(mm);
      expect(diLink.getAttribute('href')).toBe('packets-math-practice.html#script=1');
      expect(teachLink.hidden).toBe(true);
      expect(d.getElementById('rti-word-cards-link').hidden).toBe(true);
      expect(mathLink.hidden).toBe(false);
    }
  });

  it('auto-opens Word-Card DI script on #from-vocab&script=1, blocks #check-mode&script=1, and wires Vocab DI script handoff', async () => {
    function bootPresent(hash, savedVocab) {
      const dom = new JSDOM(read('packets-present-export.html'), {
        runScripts: 'outside-only',
        pretendToBeVisual: true,
        url: 'https://packets.test/packets-present-export.html' + hash,
      });
      const w = dom.window, d = w.document;
      opened.push(w);
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
      w.HTMLElement.prototype.scrollIntoView = function () {};
      w.HTMLAnchorElement.prototype.click = function () {};
      if (savedVocab) {
        w.localStorage.setItem('alloflow-packets-vocab/1', JSON.stringify(savedVocab));
      }
      w.AlloPacketPrintCards = cards.create(d, w);
      for (const s of [...d.querySelectorAll('script[src]')]) {
        const src = s.getAttribute('src');
        if (src) w.eval(read(src));
      }
      return { w, d };
    }

    // 1. #from-vocab&script=1 auto-opens the Word-Card Teacher DI script after saved vocab words load
    const fromVoc = bootPresent('#from-vocab&script=1', {
      title: 'Saved Forest Vocab',
      words: ['canopy', 'habitat', 'predator'],
    });
    const diView = await waitUntil(() => {
      const el = fromVoc.d.getElementById('print-di-script-view');
      return el && !el.hidden ? el : null;
    }, 6000);
    expect(diView).not.toBeNull();
    expect(diView.textContent).toContain('canopy');
    expect(diView.textContent).toContain('habitat');

    // 2. #words=ship,chin&check-mode&script=1 blocks auto-opening DI script & blocks Vocab/Sound Teach handoffs
    const chk = bootPresent('#words=ship,chin&check-mode&script=1');
    await waitUntil(() => (chk.d.getElementById('pe-status').textContent || '').includes('not Check mode'), 6000);
    const chkView = chk.d.getElementById('print-di-script-view');
    expect(!chkView || chkView.hidden).toBe(true);
    expect(chk.w.AlloPacketsPresentExport.openInVocabScript()).toBe(false);
    expect(chk.w.AlloPacketsPresentExport.openInSoundTeach()).toBe(false);

    // 3. Practice mode mounts #pe-open-vocab-script and builds safe Vocab DI script href
    const prac = bootPresent('#words=habitat,water%20cycle');
    await waitUntil(() => (prac.d.getElementById('pe-status').textContent || '').includes('Loaded 2 words'), 6000);
    const vocBtn = prac.d.getElementById('pe-open-vocab-script');
    expect(vocBtn).not.toBeNull();
    expect(vocBtn.getAttribute('data-pe-vocab-script')).toBe('1');
    expect(prac.w.AlloPacketsPresentExport.buildVocabScriptHref()).toBe('packets-vocab.html#rehearse=habitat%2Cwater%20cycle&script=1');
  });

  it('preserves browser-safe regex and strict CSP invariants across Wave 25 files', () => {
    for (const rel of ['packets-rti.js', 'packets-present-export.js']) {
      expect(read(rel)).not.toMatch(/\(\?<=/);
    }
    expect(read('packets-rti.html')).toContain("connect-src 'none'");
    expect(read('packets-present-export.js')).toContain('data-pe-vocab-script');
    expect(read('packets-rti.js')).toContain('data-rti-word-cards');
  });
});
