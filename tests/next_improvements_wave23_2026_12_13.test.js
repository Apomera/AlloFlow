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

describe('Wave 23 Enhancements — Present Cards Review-Count Badge & Safe Setup Escape, Adventure Revision Evidence Jump & Sound Studio Ask-Again Styling', () => {
  it('1. Present Cards shows live data-awp-marked-count badge on .awp-review without changing textContent, and Setup Escape closes open <details> before closing dialog', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_practice_module.js'));

    w.AlloModules.WordPractice.open({
      title: 'Wave 23 Review Badge & Setup Escape',
      words: [
        { word: 'dam', definition: 'A wall across moving water.' },
        { word: 'rug', definition: 'A soft floor mat.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, includeAudio: false },
    });
    await new Promise((r) => setTimeout(r, 20));

    // Setup Escape inside an open <details> closes ONLY that <details>, keeping .awp-overlay open
    const setupDetails = w.document.querySelector('.awp-overlay .awp-size-details');
    expect(setupDetails).toBeTruthy();
    setupDetails.open = true;
    const innerSelect = setupDetails.querySelector('select');
    innerSelect.focus();
    innerSelect.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(setupDetails.open).toBe(false);
    expect(w.document.querySelector('.awp-overlay')).toBeTruthy();

    // Enter Present mode -> mark card 1 & card 2 -> data-awp-marked-count tracks 1 -> 2 while keeping exact textContent
    [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await new Promise((r) => setTimeout(r, 20));

    const reviewBtn = w.document.querySelector('.awp-review');
    expect(reviewBtn.hasAttribute('data-awp-marked-count')).toBe(false);
    expect(reviewBtn.textContent).toBe('Add to review');

    reviewBtn.click();
    expect(reviewBtn.dataset.awpMarkedCount).toBe('1');
    expect(reviewBtn.textContent).toBe('Remove from review');

    w.document.querySelector('.awp-next').click();
    expect(reviewBtn.dataset.awpMarkedCount).toBe('1');
    expect(reviewBtn.textContent).toBe('Add to review');

    reviewBtn.click();
    expect(reviewBtn.dataset.awpMarkedCount).toBe('2');
    expect(reviewBtn.textContent).toBe('Remove from review');

    // Unmark both -> badge disappears cleanly
    reviewBtn.click();
    w.document.querySelector('.awp-prev').click();
    reviewBtn.click();
    expect(reviewBtn.hasAttribute('data-awp-marked-count')).toBe(false);
  });

  it('2. Adventure Revision Card includes one-click Check ¶N / Open reading jump buttons on non-accurate evidence checks', () => {
    const compiled = read('view_adventure_module.js');
    expect(compiled).toContain('data-adventure-evidence-jump');
    expect(compiled).toContain('Check ¶');
    expect(compiled).toContain('Open reading');
    expect(compiled).toContain('setSourceFilter(validRefJump');
  });

  it('3. Sound Teaching Sequences styles Ask-again pills, missed bar, and print rows in both live CSS and offline HTML decks', async () => {
    const css = read('packets-print-cards.css');
    // 2026-12-15: the amber pill/bar screen styles moved to packets.css (print sheet stays monochrome).
    const screenCss = read('packets.css');
    expect(screenCss).toContain('.sts-queue-pill[data-sts-missed="true"]:not([aria-pressed="true"])');
    expect(screenCss).toContain('.sts-missed-bar');
    expect(css).toContain('.sts-print-word-row[data-sts-print-missed="true"]');

    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

    const offlineHtml = await w.AlloSoundTeachStudio.buildBundleTeachHtml({
      title: 'Wave 23 Ask-Again Styling Deck',
      words: ['ship', 'bus'],
      dictionary: dict,
    });
    expect(offlineHtml).toContain('.tabs button[data-off-missed="true"]:not([aria-pressed="true"])');

    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/deck.html', runScripts: 'dangerously' });
    doms.push(offDom);
    const od = offDom.window.document;
    od.getElementById('off-mode-words').click();
    od.getElementById('off-flag-missed').click();

    expect(od.querySelector('.tabs button[data-off-word="ship"]').getAttribute('data-off-missed')).toBe('true');
    expect(od.querySelector('.print-word-row[data-off-print-missed="true"]')).toBeTruthy();
  });

  it('4. All 5 Wave 23 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'word_practice_ui.js',
      'word_practice_module.js',
      'view_adventure_module.js',
      'packets-print-cards.css',
      'packets_sound_teach_studio.js',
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
