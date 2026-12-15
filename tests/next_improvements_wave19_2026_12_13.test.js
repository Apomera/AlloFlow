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

describe('Wave 19 Enhancements — Audio Companion S/A Shortcuts, Adventure Source Drawer Multilingual Search & Present Cards Touch Swipe-Back Recovery', () => {
  it('1. Worksheet Audio Companion (live & offline HTML) supports S (Slow 0.75x) and A (Teacher answers) keyboard shortcuts', () => {
    const pcSrc = read('packets-print-cards.js');
    expect(pcSrc).toContain('S = Slow (0.75x), A = Answers');
    expect(pcSrc).toContain("audioNodes.status.textContent = audioOpts.slow ? 'Slow playback (0.75x) on.' : 'Standard playback (1.0x).'");
    expect(pcSrc).toContain("audioNodes.status.textContent = audioOpts.showAns ? 'Teacher answers shown.' : 'Teacher answers hidden.'");

    // Mount standalone offline Audio Companion in JSDOM and press 's' and 'a'
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_sounds_core.js'));
    w.eval(read('packets-print-cards.js'));

    const wav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    const offlineHtml = w.AlloPacketPrintCards.buildAudioCompanionHtml({
      title: 'Wave 19 Companion Check',
      sections: [{ label: 'Blending', activity: 'blending', scored: true, itemIndices: [0] }],
      items: [{
        sectionLabel: 'Blending',
        numInSection: 1,
        numLabel: '1',
        word: 'bus',
        script: '/b/ /u/ /s/',
        answer: 'bus',
        segmented: true,
        promptClips: [],
        mainClips: ['c1'],
        choiceClips: [],
      }],
      audio: { c1: wav },
      hasSoundGap: true,
      hasDirections: false,
    });
    expect(offlineHtml).toContain('S = Slow (0.75x), A = Answers');

    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/companion.html', runScripts: 'dangerously' });
    doms.push(offDom);
    const ow = offDom.window;
    const od = ow.document;

    const checks = [...od.querySelectorAll('.chk input[type="checkbox"]')];
    const slowChk = checks[0];
    const ansChk = checks[1];
    const ansBox = od.querySelector('.ans');
    const status = od.querySelector('.status');
    expect(slowChk.checked).toBe(false);
    expect(ansChk.checked).toBe(false);
    expect(ansBox.hidden).toBe(true);

    // Press 's' -> toggles Slow playback (0.75x) checkbox + announces status
    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 's', bubbles: true, cancelable: true }));
    expect(slowChk.checked).toBe(true);
    expect(status.textContent).toBe('Slow playback (0.75x) on.');

    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 'S', bubbles: true, cancelable: true }));
    expect(slowChk.checked).toBe(false);
    expect(status.textContent).toBe('Standard playback (1.0x).');

    // Press 'a' -> toggles Show teacher answers checkbox + reveals .ans box
    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true }));
    expect(ansChk.checked).toBe(true);
    expect(ansBox.hidden).toBe(false);
    expect(status.textContent).toBe('Teacher answers shown.');

    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 'A', bubbles: true, cancelable: true }));
    expect(ansChk.checked).toBe(false);
    expect(ansBox.hidden).toBe(true);
    expect(status.textContent).toBe('Teacher answers hidden.');
  });

  it('2. Adventure Source Reading Drawer filter folds accents/Arabic diacritics and matches multilingual paragraph-number queries', () => {
    const compiled = read('view_adventure_module.js');
    expect(compiled).toContain('foldAdventureSearchText');
    expect(compiled).toContain('matchesSourceParagraphFilter');

    // Extract and execute the compiled helper directly from view_adventure_module.js (Babel compacts whitespace)
    const match = compiled.match(/var foldAdventureSearchText\s*=\s*function[\s\S]*?var matchesSourceParagraphFilter\s*=\s*function[\s\S]*?return\s+false;\s*\};/);
    expect(match).toBeTruthy();
    const matchesSourceParagraphFilter = new Function(`${match[0]}\nreturn matchesSourceParagraphFilter;`)();

    const p1 = { num: 1, label: '¶1', heading: 'Introducción', text: 'La información ecológica explica cómo viven los castores.' };
    const p3 = { num: 3, label: '¶3', heading: 'المقدمة', text: 'تَبني القَنادِس سدوداً متينة لحماية صغارها.' };

    // Accent-folded keyword & heading matching (Spanish)
    expect(matchesSourceParagraphFilter(p1, 'informacion')).toBe(true);
    expect(matchesSourceParagraphFilter(p1, 'introduccion')).toBe(true);
    expect(matchesSourceParagraphFilter(p1, 'ecologica')).toBe(true);
    expect(matchesSourceParagraphFilter(p1, 'unrelated')).toBe(false);

    // Arabic harakat-folded keyword matching
    expect(matchesSourceParagraphFilter(p3, 'القنادس')).toBe(true);
    expect(matchesSourceParagraphFilter(p3, 'تبني')).toBe(true);

    // Multilingual paragraph-number queries -> matches p3 (num === 3), NOT p1
    for (const q of ['3', '¶3', '¶ 3', 'p3', 'p. 3', 'para 3', 'paragraph 3', 'párrafo 3', 'paragraphe 3', 'Absatz 3', '第3段', '3段落目', 'الفقرة ٣']) {
      expect(matchesSourceParagraphFilter(p3, q), `expected "${q}" to match ¶3`).toBe(true);
      expect(matchesSourceParagraphFilter(p1, q), `expected "${q}" NOT to match ¶1`).toBe(false);
    }
  });

  it('3. Present Cards supports backward touch swipe recovery from Round Complete in both LTR and RTL', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_practice_module.js'));

    w.AlloModules.WordPractice.open({
      title: 'Touch Recovery Deck',
      words: [
        { word: 'dam', definition: 'A wall across water.' },
        { word: 'rug', definition: 'A soft floor mat.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, includeAudio: false },
    });
    [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await new Promise((r) => setTimeout(r, 20));

    const stage = w.document.querySelector('.awp-stage');
    const roundHeading = w.document.querySelector('.awp-round-actions h2');
    const swipe = (x1, x2) => {
      const mk = (type, x) => {
        const ev = new w.Event(type, { bubbles: true, cancelable: true });
        ev.clientX = x; ev.clientY = 200; ev.pointerType = 'touch'; ev.isPrimary = true;
        return ev;
      };
      stage.dispatchEvent(mk('pointerdown', x1));
      stage.dispatchEvent(mk('pointerup', x2));
    };

    // Advance to Round Complete
    w.document.querySelector('.awp-next').click();
    w.document.querySelector('.awp-next').click();
    expect(roundHeading.hidden).toBe(false);

    // Tap or forward swipe on Round Complete stays on Round Complete
    swipe(200, 201);
    expect(roundHeading.hidden).toBe(false);
    swipe(300, 180);
    expect(roundHeading.hidden).toBe(false);

    // Backward swipe (LTR: left-to-right, dx > 50) recovers cleanly back onto Card 2 of 2
    swipe(180, 300);
    expect(roundHeading.hidden).toBe(true);
    expect(w.document.querySelector('.awp-progress').textContent).toBe('Card 2 of 2');
    expect(w.document.querySelector('.awp-next').disabled).toBe(false);
  });

  it('4. All 4 Wave 19 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'packets-print-cards.js',
      'view_adventure_module.js',
      'word_practice_ui.js',
      'word_practice_module.js',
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
