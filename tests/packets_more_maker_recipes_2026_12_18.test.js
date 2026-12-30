// 2026-12-18: Quick-start classroom recipes on Vocabulary, Math Fact Practice and Maze makers, plus Vocabulary opt-in Simple view.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const read = (file) => readFileSync(file, 'utf8');
const opened = [];

afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

function boot(file) {
  const dom = new JSDOM(read(file), {
    url: 'https://packets.test/' + file,
    runScripts: 'outside-only',
    pretendToBeVisual: true
  });
  const w = dom.window;
  const d = w.document;
  opened.push(w);
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.URL.createObjectURL = () => 'blob:recipes';
  w.URL.revokeObjectURL = () => {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  for (const s of [...d.querySelectorAll('script[src]')]) {
    const src = s.getAttribute('src');
    if (src) w.eval(read(src));
  }
  if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded'));
  return { w, d };
}

describe('Vocabulary #vocab-quick-recipes strip and opt-in Simple view', () => {
  it('mounts 4 recipes inside #step-1 and loads real word lists; Simple view toggles, collapses folds, and persists', () => {
    const { w, d } = boot('packets-vocab.html');
    const box = d.getElementById('vocab-quick-recipes');
    expect(box).toBeTruthy();
    expect(d.getElementById('step-1').contains(box)).toBe(true);
    expect(box.querySelectorAll('button[data-vocab-recipe]')).toHaveLength(4);

    const expectWords = {
      'k2-picture': ['cat', 'fish'],
      'g35-science': ['habitat', 'liquid'],
      'g48-academic': ['analyze', 'summarize'],
      'el-visual': ['apple', 'teacher']
    };
    for (const id of Object.keys(expectWords)) {
      box.querySelector('[data-vocab-recipe="' + id + '"]').click();
      const lines = d.getElementById('f-words').value.split('\n');
      expect(lines.length, id).toBeGreaterThanOrEqual(8);
      for (const word of expectWords[id]) expect(lines, id).toContain(word);
      expect(box.querySelector('[data-vocab-recipe="' + id + '"]').getAttribute('aria-pressed')).toBe('true');
      expect(d.getElementById('vocab-quick-recipes-status').textContent).toContain('Loaded recipe');
    }
    expect(box.querySelector('[data-vocab-recipe="k2-picture"]').getAttribute('aria-pressed')).toBe('false');
    expect(d.getElementById('vocab-quick-recipes-status').textContent).toContain('Spanish home-language');

    // Simple view: default off, then on closes open secondary folds, then off restores.
    const toggle = d.getElementById('vocab-simple-view-toggle');
    const main = d.querySelector('main');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(main.classList.contains('vocab-simple-view')).toBe(false);
    d.getElementById('more').open = true;
    d.getElementById('question-choices').open = true;
    toggle.click();
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.textContent).toBe('Simple view: on');
    expect(main.classList.contains('vocab-simple-view')).toBe(true);
    expect(d.getElementById('more').open).toBe(false);
    expect(d.getElementById('question-choices').open).toBe(false);
    expect(d.getElementById('vocab-quick-recipes-status').textContent).toBe('Simple view on: showing core 3-step controls only.');
    expect(w.localStorage.getItem('alloflow-packets-vocab-simple/1')).toBe('1');
    toggle.click();
    expect(main.classList.contains('vocab-simple-view')).toBe(false);
    expect(w.localStorage.getItem('alloflow-packets-vocab-simple/1')).toBe(null);
  }, 30000);
});

describe('Math Fact Practice #mp-quick-recipes strip', () => {
  it('mounts 4 recipes inside #step-1 and applies the real operation, set, and method', () => {
    const { d } = boot('packets-math-practice.html');
    const box = d.getElementById('mp-quick-recipes');
    expect(box).toBeTruthy();
    expect(d.getElementById('step-1').contains(box)).toBe(true);
    expect(box.querySelectorAll('button[data-mp-recipe]')).toHaveLength(4);

    const cases = [
      ['make-10-ccc', 'add', 'add-make-10', 'ccc'],
      ['doubles-rehearsal', 'add', 'add-near-doubles', 'rehearsal'],
      ['times-rehearsal', 'mul', 'mul-6', 'rehearsal'],
      ['sub-20-ccc', 'sub', 'sub-rest-20', 'ccc']
    ];
    for (const [id, kind, setId, method] of cases) {
      box.querySelector('[data-mp-recipe="' + id + '"]').click();
      expect(d.querySelector('input[name="kind"]:checked').value, id).toBe(kind);
      expect(d.querySelector('input[name="set"]:checked').value, id).toBe(setId);
      expect(box.querySelector('[data-mp-recipe="' + id + '"]').getAttribute('aria-pressed')).toBe('true');
      expect(d.getElementById('mp-quick-recipes-status').textContent).toContain('Loaded recipe');
      d.getElementById('next-1').click();
      expect(d.getElementById('step-2').hidden, id + ' reaches step 2').toBe(false);
      expect(d.querySelector('input[name="method"]:checked').value, id).toBe(method);
      d.getElementById('back-2').click();
    }
  }, 30000);
});

describe('Maze #maze-quick-recipes strip', () => {
  it('mounts 4 recipes inside #step-1 and updates real mode, passage, untimed, warm-up and glossary controls', () => {
    const { d } = boot('packets-maze.html');
    const box = d.getElementById('maze-quick-recipes');
    expect(box).toBeTruthy();
    expect(d.getElementById('step-1').contains(box)).toBe(true);
    expect(box.querySelectorAll('button[data-maze-recipe]')).toHaveLength(4);

    box.querySelector('[data-maze-recipe="g23-check"]').click();
    expect(d.querySelector('input[name="mode"][value="probe"]').checked).toBe(true);
    expect(d.getElementById('f-time-min').value).toBe('3');
    expect(d.getElementById('f-untimed').checked).toBe(false);
    expect(d.getElementById('f-warmup').checked).toBe(true);
    expect(d.getElementById('f-form').value).toBe('Form A');
    expect(d.getElementById('f-passage').value.length).toBeGreaterThan(100);
    const g23 = d.getElementById('f-passage').value;

    box.querySelector('[data-maze-recipe="g45-check"]').click();
    expect(d.querySelector('input[name="mode"][value="probe"]').checked).toBe(true);
    expect(d.getElementById('f-passage').value).not.toBe(g23);
    expect(box.querySelector('[data-maze-recipe="g45-check"]').getAttribute('aria-pressed')).toBe('true');
    expect(box.querySelector('[data-maze-recipe="g23-check"]').getAttribute('aria-pressed')).toBe('false');

    box.querySelector('[data-maze-recipe="untimed-practice"]').click();
    expect(d.querySelector('input[name="mode"][value="practice"]').checked).toBe(true);
    expect(d.getElementById('f-untimed').checked).toBe(true);
    expect(d.getElementById('f-time-min').disabled).toBe(true);
    expect(d.getElementById('f-warmup').checked).toBe(true);

    box.querySelector('[data-maze-recipe="el-glossary"]').click();
    expect(d.querySelector('input[name="mode"][value="practice"]').checked).toBe(true);
    expect(d.getElementById('f-untimed').checked).toBe(true);
    expect(d.getElementById('f-glossary').value).toContain('Passage');
    expect(d.getElementById('f-glossary').value).toContain('es:');
    expect(d.getElementById('maze-quick-recipes-status').textContent).toContain('EL Bilingual Glossary Practice');
  }, 30000);
});

describe('No-regression guards for the three makers', () => {
  it('adds no innerHTML, fetch, eval, or dialog calls and keeps .html pages free of inline style/handlers', () => {
    for (const file of ['packets-vocab.js', 'packets-math-practice.js', 'packets-maze.js']) {
      const src = read(file);
      expect(src, file).not.toMatch(/\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML\s*\(/);
      expect(src, file).not.toMatch(/\beval\s*\(|new Function\s*\(/);
      expect(src, file).not.toMatch(/window\.(?:prompt|confirm|alert)\s*\(/);
    }
    for (const file of ['packets-vocab.html', 'packets-math-practice.html', 'packets-maze.html']) {
      const html = read(file);
      expect(html, file).not.toMatch(/\sstyle=/i);
      expect(html, file).not.toMatch(/\son[a-z]+=/i);
    }
  });
});
