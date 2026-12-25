import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function bootStudioPage(htmlFile, url, beforeScripts) {
  const html = read(htmlFile);
  const dom = new JSDOM(html, {
    url: url || ('https://packets.test/' + htmlFile),
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  if (beforeScripts) beforeScripts(w, d);

  const ctx = dom.getInternalVMContext();
  for (const script of d.querySelectorAll('script[src]')) {
    const src = script.getAttribute('src').split('?')[0];
    vm.runInContext(read(src), ctx, { filename: src });
  }
  return { dom, w, d, $: (id) => d.getElementById(id) };
}

function bootVocabPage(beforeScripts) {
  const html = read('packets-vocab.html');
  const dom = new JSDOM(html, {
    url: 'https://packets.test/packets-vocab.html',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.URL.createObjectURL = () => 'blob:vocab-test';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  if (beforeScripts) beforeScripts(w, d);

  const ctx = dom.getInternalVMContext();
  for (const script of d.querySelectorAll('script[src]')) {
    const src = script.getAttribute('src').split('?')[0];
    if (src === 'packets_vocab_bank_en.js') {
      vm.runInContext(read('tests/fixtures/packets_vocab_bank_fixture.js'), ctx, { filename: 'packets_vocab_bank_fixture.js' });
    } else {
      vm.runInContext(read(src), ctx, { filename: src });
    }
  }
  return { dom, w, d, $: (id) => d.getElementById(id) };
}

describe('Fraction Teach Studio: anti-spoiler pre-reveal visual shield & V shortcut guards', () => {
  it('preserves strict offline CSP, <noscript>, proof-line, and zero inline styles in packets-fraction-teach.html', () => {
    const html = read('packets-fraction-teach.html');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("style-src 'self'");
    expect(html).toContain('<noscript>');
    const doc = new JSDOM(html).window.document;
    expect(doc.querySelector('.proof-line').textContent).toContain('This page runs without AI.');
    expect(doc.querySelectorAll('style, [style]')).toHaveLength(0);
    const btn = doc.getElementById('fr-hide-visual-pre');
    expect(btn).toBeTruthy();
    expect(btn.getAttribute('data-fr-hide-visual-pre')).toBe('true');
    expect(btn.getAttribute('aria-pressed')).toBe('true');
  });

  it('keeps We Do visuals visible immediately, hides You Do visual proof behind a non-spoiler prompt until Reveal (R), and toggles cleanly with V', () => {
    const { w, d, $ } = bootStudioPage('packets-fraction-teach.html');
    $('fr-pairs').value = '2/3 vs 3/6\n1/4 vs 1/8';
    $('fr-pairs').dispatchEvent(new w.Event('input', { bubbles: true }));
    $('fr-start').click();

    const toggleBtn = $('fr-hide-visual-pre');
    expect(toggleBtn.getAttribute('data-fr-hide-visual-pre')).toBe('true');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

    // Phase 1 ("I Do" / Estimate): starts hidden; teacher can toggle V on demand to preview SVG
    expect($('fr-visual').hidden).toBe(true);
    expect($('fr-visual-shield').hidden).toBe(true);
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect($('fr-visual').hidden).toBe(false);
    expect($('fr-visual').querySelector('svg.fr-visual-svg')).toBeTruthy();
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect($('fr-visual').hidden).toBe(true);

    // Phase 2 ("We Do" / Visual): aligned fraction bars & 0-1 number line are visible immediately even with toggle ON
    $('fr-next-phase').click();
    expect($('fr-visual').hidden).toBe(false);
    expect($('fr-visual').querySelector('svg.fr-visual-svg')).toBeTruthy();
    expect($('fr-visual').querySelectorAll('svg circle')).toHaveLength(2);
    expect($('fr-visual-shield').hidden).toBe(true);

    // Phase 3 ("You Do" / Check, pre-Reveal): visual proof is hidden behind non-spoiler whiteboard prompt card
    $('fr-next-phase').click();
    expect($('fr-rel-box').textContent).toBe('?');
    expect($('fr-visual').hidden).toBe(true);
    expect($('fr-visual').querySelector('svg')).toBeNull();
    expect($('fr-visual-shield').hidden).toBe(false);
    expect($('fr-visual-shield').textContent).toContain('Compare 2/3 ? 3/6 on your board');
    expect($('fr-visual-shield').textContent).toContain('Reveal (R)');
    expect($('fr-visual-shield').textContent).not.toMatch(/[<>]|=/);

    // Pressing V shows visuals on demand and hides shield; pressing V again restores shield
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'V', bubbles: true }));
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect($('fr-visual').hidden).toBe(false);
    expect($('fr-visual').querySelector('svg.fr-visual-svg')).toBeTruthy();
    expect($('fr-visual-shield').hidden).toBe(true);

    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect($('fr-visual').hidden).toBe(true);
    expect($('fr-visual-shield').hidden).toBe(false);

    // Pressing R (Reveal) unlocks aligned fraction bars + 0-1 number line + symbol + proof immediately!
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'r', bubbles: true }));
    expect($('fr-visual-shield').hidden).toBe(true);
    expect($('fr-visual').hidden).toBe(false);
    expect($('fr-visual').querySelector('svg.fr-visual-svg')).toBeTruthy();
    expect($('fr-rel-box').textContent).toBe('>');
    expect($('fr-cue-box').textContent).toContain('Proof:');
  });

  it('guards the V shortcut against inputs, textareas, selects, contentEditable, open dialogs, and modifier keys', () => {
    const { w, d, $ } = bootStudioPage('packets-fraction-teach.html');
    $('fr-pairs').value = '2/3 vs 3/6';
    $('fr-start').click();
    $('fr-next-phase').click();
    $('fr-next-phase').click(); // Phase 3 ("You Do")

    const btn = $('fr-hide-visual-pre');
    expect(btn.getAttribute('aria-pressed')).toBe('true');

    // Modifiers must be ignored
    for (const mods of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }]) {
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true, ...mods }));
      expect(btn.getAttribute('aria-pressed')).toBe('true');
    }

    // Input, textarea, select, and contentEditable targets must be ignored
    const inp = d.createElement('input');
    const ta = d.createElement('textarea');
    const sel = d.createElement('select');
    const ce = d.createElement('div');
    ce.setAttribute('contenteditable', 'true');
    d.body.append(inp, ta, sel, ce);
    for (const target of [inp, ta, sel, ce]) {
      target.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
      expect(btn.getAttribute('aria-pressed')).toBe('true');
    }

    // Open dialog must block single-key shortcut V
    const dlg = d.createElement('dialog');
    dlg.setAttribute('open', '');
    const innerBtn = d.createElement('button');
    dlg.appendChild(innerBtn);
    d.body.appendChild(dlg);
    innerBtn.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    dlg.remove();

    // Plain V outside inputs/dialogs works again
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(btn.getAttribute('aria-pressed')).toBe('false');
  });
});

describe('Math Teach Studio: anti-spoiler pre-reveal toggle, V guards, & privacy-safe Copy session recap', () => {
  it('preserves strict offline CSP, <noscript>, proof-line, and zero inline styles in packets-math-teach.html', () => {
    const html = read('packets-math-teach.html');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("style-src 'self'");
    expect(html).toContain('<noscript>');
    const doc = new JSDOM(html).window.document;
    expect(doc.querySelector('.proof-line').textContent).toContain('This page runs without AI.');
    expect(doc.querySelectorAll('style, [style]')).toHaveLength(0);
    expect(doc.getElementById('mt-hide-visual-pre').getAttribute('data-mt-hide-visual-pre')).toBe('true');
    expect(doc.getElementById('mt-copy-summary').getAttribute('data-mt-copy-recap')).toBe('true');
  });

  it('keeps I Do & We Do visuals visible immediately, hides You Do visual proof until Reveal (R), toggles with V, and guards inputs/dialogs/modifiers', () => {
    const { w, d, $ } = bootStudioPage('packets-math-teach.html');
    $('mt-facts').value = '7 x 8, 6 + 7';
    $('mt-start').click();

    const preBtn = $('mt-hide-visual-pre');
    expect(preBtn.getAttribute('data-mt-hide-visual-pre')).toBe('true');
    expect(preBtn.getAttribute('aria-pressed')).toBe('true');

    // Phase 1 ("I Do" / Show): visual model visible immediately, shield hidden
    expect($('mt-visual').hidden).toBe(false);
    expect($('mt-visual').querySelector('svg.mt-visual-svg')).toBeTruthy();
    expect($('mt-visual-shield').hidden).toBe(true);

    // Phase 2 ("We Do" / Together): visual model visible immediately, shield hidden
    $('mt-next-phase').click();
    expect($('mt-visual').hidden).toBe(false);
    expect($('mt-visual').querySelector('svg.mt-visual-svg')).toBeTruthy();
    expect($('mt-visual-shield').hidden).toBe(true);

    // Phase 3 ("You Do" / Cover & ask, pre-Reveal): visual hidden behind non-spoiler shield
    $('mt-next-phase').click();
    expect($('mt-visual').hidden).toBe(true);
    expect($('mt-visual-shield').hidden).toBe(false);
    expect($('mt-visual-shield').textContent).toContain('Solve 7 × 8 first');
    expect($('mt-visual-shield').textContent).not.toContain('56');

    // Guarded V checks: modifiers, input, textarea, select, contentEditable, open dialog
    for (const mods of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }]) {
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true, ...mods }));
      expect(preBtn.getAttribute('aria-pressed')).toBe('true');
      expect($('mt-visual').hidden).toBe(true);
    }
    const ce = d.createElement('div');
    ce.setAttribute('contenteditable', 'true');
    const inp = d.createElement('input');
    const ta = d.createElement('textarea');
    const sel = d.createElement('select');
    d.body.append(ce, inp, ta, sel);
    for (const target of [ce, inp, ta, sel]) {
      target.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
      expect(preBtn.getAttribute('aria-pressed')).toBe('true');
    }
    const dlg = d.createElement('dialog');
    dlg.setAttribute('open', '');
    d.body.appendChild(dlg);
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(preBtn.getAttribute('aria-pressed')).toBe('true');
    dlg.remove();

    // Plain V toggles pre-reveal shield off -> shows masked visual; pressing V again restores shield
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(preBtn.getAttribute('aria-pressed')).toBe('false');
    expect($('mt-visual').hidden).toBe(false);
    expect($('mt-visual-shield').hidden).toBe(true);

    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'v', bubbles: true }));
    expect(preBtn.getAttribute('aria-pressed')).toBe('true');
    expect($('mt-visual').hidden).toBe(true);
    expect($('mt-visual-shield').hidden).toBe(false);

    // Reveal (R) unlocks full visual solution proof + answer and hides shield
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'r', bubbles: true }));
    expect($('mt-visual-shield').hidden).toBe(true);
    expect($('mt-visual').hidden).toBe(false);
    expect($('mt-visual').querySelector('svg.mt-visual-svg')).toBeTruthy();
    expect($('mt-equation').textContent).toContain('56');
  });

  it('copies privacy-safe codename mastery & reteach recap via clipboard and readonly textarea fallback', async () => {
    // 1. Happy path with navigator.clipboard.writeText
    const copied = [];
    const { d, $ } = bootStudioPage('packets-math-teach.html', null, (w) => {
      Object.defineProperty(w.navigator, 'clipboard', {
        configurable: true,
        value: { writeText: vi.fn(async (txt) => { copied.push(txt); }) },
      });
    });

    $('mt-facts').value = '6 + 7, 7 + 8';
    $('mt-learner').value = 'BlueFox, RedPanda';
    $('mt-start').click();
    // Fact 1 (6 + 7): RedPanda misses -> fix -> continue
    $('mt-next-phase').click();
    $('mt-next-phase').click();
    d.querySelector('[data-learner-chip="RedPanda"]').click();
    $('mt-save-group-turn').click();
    $('mt-fix-continue').click();
    // Fact 2 (7 + 8): all Got it
    $('mt-next-phase').click();
    $('mt-next-phase').click();
    $('mt-got-it').click();
    // Delayed return for 6 + 7: all Got it -> finishes session
    $('mt-got-it').click();
    expect($('mt-done').hidden).toBe(false);

    const recapBtn = d.querySelector('[data-mt-copy-recap="true"]');
    expect(recapBtn).toBeTruthy();
    recapBtn.click();
    await new Promise((r) => setTimeout(r, 20));

    expect(copied).toHaveLength(1);
    expect(copied[0]).toContain('Code names: BlueFox, RedPanda');
    expect(copied[0]).toContain('Firm-up queue: 6 + 7 = 13');
    expect(copied[0]).toContain('BlueFox: 2/2 first-try (mastered)');
    expect(copied[0]).toContain('RedPanda: 1/2 first-try (reteach: 6 + 7)');
    expect($('mt-done-status').textContent).toContain('Copied session recap');

    // 2. Fallback path when clipboard rejects -> readonly textarea + execCommand('copy')
    let fallbackCopiedText = '';
    let sawReadonlyTextarea = false;
    const fb = bootStudioPage('packets-math-teach.html', null, (w, doc) => {
      Object.defineProperty(w.navigator, 'clipboard', {
        configurable: true,
        value: { writeText: vi.fn(() => Promise.reject(new Error('denied'))) },
      });
      doc.execCommand = vi.fn((cmd) => {
        if (cmd !== 'copy') return false;
        const ta = doc.querySelector('textarea[readonly]');
        if (ta) {
          sawReadonlyTextarea = true;
          fallbackCopiedText = ta.value;
          return true;
        }
        return false;
      });
    });
    fb.$('mt-facts').value = '6 + 7';
    fb.$('mt-learner').value = 'GreenOwl';
    fb.$('mt-start').click();
    fb.$('mt-next-phase').click();
    fb.$('mt-next-phase').click();
    fb.$('mt-got-it').click();
    fb.d.querySelector('[data-mt-copy-recap="true"]').click();
    await new Promise((r) => setTimeout(r, 20));

    expect(sawReadonlyTextarea).toBe(true);
    expect(fallbackCopiedText).toContain('Code names: GreenOwl');
    expect(fallbackCopiedText).toContain('First try: 1 / 1');
    expect(fb.d.querySelector('textarea[readonly]')).toBeNull();
    expect(fb.$('mt-done-status').textContent).toContain('Copied session recap');
  });
});

describe('Vocabulary Packet Builder (packets-vocab.js): 1-click Copy word list with fallback & zero PII', () => {
  it('copies active words, definitions, parts of speech, and glossary translations via clipboard with zero student/teacher PII', async () => {
    const copied = [];
    const { w, d, $ } = bootVocabPage((win) => {
      Object.defineProperty(win.navigator, 'clipboard', {
        configurable: true,
        value: { writeText: vi.fn(async (txt) => { copied.push(txt); }) },
      });
    });
    await new Promise((r) => setTimeout(r, 20));

    $('f-words').value = 'habitat, predator, prey, cell';
    $('f-words').dispatchEvent(new w.Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 280));
    $('next-1').click();

    // Populate title, bilingual glossary, AND sensitive student code names + teacher code (must NOT leak!)
    $('next-2').click();
    await new Promise((r) => setTimeout(r, 60));
    $('f-title').value = 'Ecosystem Words';
    $('f-title').dispatchEvent(new w.Event('input', { bubbles: true }));
    $('f-glossary').value = 'habitat | es:hábitat | ar:موطن\npredator | es:depredador';
    $('f-glossary').dispatchEvent(new w.Event('input', { bubbles: true }));
    $('f-batch-names').value = 'SecretStudentCode99\nAnotherLearner88';
    $('f-batch-names').dispatchEvent(new w.Event('input', { bubbles: true }));
    $('f-code').value = 'secret-teacher-code';

    // Copy from Step 3 build area
    const buildBtn = $('vocab-copy-list-build');
    expect(buildBtn).toBeTruthy();
    expect(buildBtn.getAttribute('data-vocab-copy-list')).toBe('true');
    buildBtn.click();
    await new Promise((r) => setTimeout(r, 20));

    expect(copied).toHaveLength(1);
    expect(copied[0]).toContain('Ecosystem Words');
    expect(copied[0]).toContain('1. habitat');
    expect(copied[0]).toContain('2. predator');
    expect(copied[0]).toContain('ES: hábitat');
    expect(copied[0]).toContain('AR: موطن');
    expect(copied[0]).not.toContain('SecretStudentCode99');
    expect(copied[0]).not.toContain('AnotherLearner88');
    expect(copied[0]).not.toContain('secret-teacher-code');
    expect($('vocab-copy-list-build-status').textContent).toContain('Copied word list (4 words)');

    // Also verify Step 2 Review area Copy word list button
    $('back-3').click();
    const reviewBtn = $('vocab-copy-list');
    expect(reviewBtn).toBeTruthy();
    expect(reviewBtn.getAttribute('data-vocab-copy-list')).toBe('true');
    reviewBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(copied).toHaveLength(2);
    expect($('vocab-copy-list-status').textContent).toContain('Copied word list (4 words)');
  });

  it('falls back cleanly to readonly textarea + execCommand(copy) when navigator.clipboard is unavailable', async () => {
    let copiedFallback = '';
    let usedReadonlyTa = false;
    const { w, d, $ } = bootVocabPage((win, doc) => {
      Object.defineProperty(win.navigator, 'clipboard', {
        configurable: true,
        value: undefined,
      });
      doc.execCommand = vi.fn((cmd) => {
        if (cmd !== 'copy') return false;
        const ta = doc.querySelector('textarea[readonly]');
        if (ta) {
          usedReadonlyTa = true;
          copiedFallback = ta.value;
          return true;
        }
        return false;
      });
    });
    await new Promise((r) => setTimeout(r, 20));

    $('f-words').value = 'habitat, predator, prey, cell';
    $('f-words').dispatchEvent(new w.Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 280));
    $('next-1').click();

    const btn = d.querySelector('[data-vocab-copy-list="true"]');
    expect(btn).toBeTruthy();
    btn.click();
    await new Promise((r) => setTimeout(r, 20));

    expect(usedReadonlyTa).toBe(true);
    expect(copiedFallback).toContain('1. habitat');
    expect(copiedFallback).toContain('4. cell');
    expect(d.querySelector('textarea[readonly]')).toBeNull();
    expect($('vocab-copy-list-status').textContent).toContain('Copied word list (4 words)');
  });
});
