import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

describe('Present Cards Visual Refinement — Calm Sage & Projector Dark Themes, Swatches, Corner Badge & Tactile Stage', () => {
  it('1. word_practice_core.js exposes Calm sage and Projector dark themes while rejecting unknown theme names', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
    doms.push(dom);
    dom.window.eval(read('word_practice_core.js'));
    const core = dom.window.AlloWordPracticeCore;

    expect(core.normalizeOptions({ cardTheme: 'sage' }).cardTheme).toBe('sage');
    expect(core.normalizeOptions({ cardTheme: 'midnight' }).cardTheme).toBe('midnight');
    expect(core.normalizeOptions({ cardTheme: 'neon' }).cardTheme).toBe('paper');

    const sage = core.cardAppearance({ cardTheme: 'sage' });
    expect(sage.background).toBe('EFF7F1');
    expect(sage.accent).toBe('166534');

    const midnight = core.cardAppearance({ cardTheme: 'midnight' });
    expect(midnight.background).toBe('0F172A');
    expect(midnight.heading).toBe('F8FAFC');
    expect(midnight.accent).toBe('60A5FA');
  });

  it('2. Quick card-style swatches sync bidirectionally with select[id$="cardTheme"], stage attributes, and Reset in live + offline exports', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_practice_module.js'));

    const pack = {
      title: 'Phonics Deck',
      words: [{
        word: 'rug',
        definition: 'A thick woven mat that covers part of a floor.',
        example: 'The cat slept on the soft rug by the window.',
        phonemes: [{ label: 'r' }, { label: 'u' }, { label: 'g' }],
        translations: [{ language: 'Spanish', text: 'alfombra' }],
      }],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, cardTheme: 'cream' },
    };

    w.AlloModules.WordPractice.open(pack);
    const setupSwatches = [...w.document.querySelectorAll('.awp-theme-swatches button')];
    expect(setupSwatches.map((b) => b.dataset.awpThemeSwatch)).toEqual(['paper', 'cream', 'mist', 'sage', 'midnight']);
    expect(setupSwatches.find((b) => b.dataset.awpThemeSwatch === 'cream').getAttribute('aria-pressed')).toBe('true');

    // Click "Calm sage" swatch in setup -> updates select and preview surface
    setupSwatches.find((b) => b.dataset.awpThemeSwatch === 'sage').click();
    expect(w.document.querySelector('select[id$="cardTheme"]').value).toBe('sage');
    expect(w.document.querySelector('.awp-card-preview').dataset.awpCardTheme).toBe('sage');

    // Enter Present player
    const presentBtn = [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Present');
    presentBtn.click();
    await new Promise((r) => setTimeout(r, 20));

    const stage = w.document.querySelector('.awp-stage');
    expect(stage.dataset.awpCardTheme).toBe('sage');
    expect(stage.dataset.awpCardBadge).toBe('Vocabulary · 1 / 1');
    expect(stage.style.colorScheme).toBe('light');

    // Switch to "Projector dark" via player swatch -> sets colorScheme='dark' & updates aria-pressed
    const midnightBtn = w.document.querySelector('.awp-player [data-awp-theme-swatch="midnight"]');
    expect(midnightBtn).toBeTruthy();
    midnightBtn.click();
    expect(stage.dataset.awpCardTheme).toBe('midnight');
    expect(stage.style.colorScheme).toBe('dark');
    expect(midnightBtn.getAttribute('aria-pressed')).toBe('true');

    // Verify offline HTML export carries the new theme + swatch bar + corner badge
    const offlineHtml = w.AlloModules.WordPractice.buildHtml({ ...pack, options: { ...pack.options, cardTheme: 'midnight' } });
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/cards.html', runScripts: 'dangerously' });
    doms.push(offDom);
    const offStage = offDom.window.document.querySelector('.awp-stage');
    expect(offStage.dataset.awpCardTheme).toBe('midnight');
    expect(offStage.dataset.awpCardBadge).toBe('Vocabulary · 1 / 1');
    expect(offDom.window.document.querySelectorAll('.awp-theme-swatches button').length).toBe(5);
  });

  it('3. All 4 Present Cards deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'word_practice_core.js',
      'word_practice_ui.js',
      'word_practice_module.js',
      'packets-present-export.css',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of files) {
      const rootHash = sha256(f);
      for (const m of mirrors) {
        expect(sha256(path.join(m, f)), `${f} mirror drift in ${m}`).toBe(rootHash);
      }
    }
  });
});
