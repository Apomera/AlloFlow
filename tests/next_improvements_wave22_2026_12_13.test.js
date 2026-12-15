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

describe('Wave 22 Enhancements — German Quote Protection & Unified Rubric Word Counts, Present Cards Safe Escape + Phoneme Indices & Sound Studio X Reset-Taps Shortcut', () => {
  it('1. Adventure Rubric protects German („...“) and single-guillemet (‹...›) citations from verbatim copy penalties and unifies countWords in scoreRubricEvaluation', () => {
    const rubric = require(path.join(ROOT, 'adventure_rubric_module.js'));

    const deSource = 'Biber bauen aus starken Ästen, Steinen und Schlamm stabile Dämme, die schnell fließende Bäche verlangsamen und tiefe Teiche für Frösche und Wasservögel schaffen.';
    // Unquoted verbatim copy -> flagged excessive copy
    const unquotedDraft = 'Biber bauen aus starken Ästen, Steinen und Schlamm stabile Dämme, die schnell fließende Bäche verlangsamen und tiefe Teiche für Frösche und Wasservögel schaffen.';
    expect(rubric.detectSourceCopyOverlap(unquotedDraft, deSource).isExcessiveCopy).toBe(true);

    // Properly quoted German evidence („...“) plus original explanation -> NOT excessive copy!
    const quotedDraft = 'Ich empfehle den Schutz der Biber, weil im Text steht: „Biber bauen aus starken Ästen, Steinen und Schlamm stabile Dämme, die schnell fließende Bäche verlangsamen“. Deshalb profitieren ganze Feuchtgebiete langfristig davon.';
    const overlap = rubric.detectSourceCopyOverlap(quotedDraft, deSource);
    expect(overlap.isExcessiveCopy).toBe(false);
    expect(overlap.unquotedCopiedRatio).toBeLessThan(0.4);

    // Single guillemets ‹...› also protected
    const guillemetDraft = 'Der Bericht erklärt ‹Biber bauen aus starken Ästen, Steinen und Schlamm stabile Dämme, die schnell fließende Bäche verlangsamen›, sodass mehr Tiere Schutz finden.';
    expect(rubric.detectSourceCopyOverlap(guillemetDraft, deSource).isExcessiveCopy).toBe(false);

    // scoreRubricEvaluation uses unified countWords() (not _normWordsForCopy)
    const src = read('adventure_rubric_module.js');
    expect(src).toContain('var studentWordCount = o.studentResponse ? countWords(o.studentResponse, o.language || o.lang || (rubric && rubric.languageMode)) : 0;');
  });

  it('2. Present Cards collapses open Card appearance / Keyboard shortcuts panels on Escape without closing the modal, and renders zero-DOM-node phoneme indices (data-awp-sound-num)', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_practice_module.js'));

    const wav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    w.AlloModules.WordPractice.open({
      title: 'Wave 22 Escape & Indices Deck',
      words: [{
        word: 'ship',
        wordAudio: wav,
        phonemes: [
          { label: 'sh', audio: wav },
          { label: 'i', audio: wav },
          { label: 'p', audio: wav },
        ],
      }],
      options: { mode: 'blend', repetitions: 1, shuffle: false, includeAudio: true },
    });

    [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await new Promise((r) => setTimeout(r, 20));

    // Phoneme tiles carry data-awp-sound-num 1..3 while preserving exact textContent
    const tiles = [...w.document.querySelectorAll('.awp-stage .awp-phoneme-btn')];
    expect(tiles.map((t) => t.dataset.awpSoundNum)).toEqual(['1', '2', '3']);
    expect(tiles.map((t) => t.textContent)).toEqual(['sh', 'i', 'p']);

    // Open Card appearance panel -> Escape closes ONLY the disclosure, keeping .awp-overlay open!
    const appearance = w.document.querySelector('.awp-appearance-panel');
    const select = appearance.querySelector('select');
    appearance.open = true;
    select.focus();
    select.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(appearance.open).toBe(false);
    expect(w.document.querySelector('.awp-overlay')).toBeTruthy();

    // Open Keyboard shortcuts panel -> Escape closes ONLY keyHelp, keeping .awp-overlay open!
    const keyHelp = w.document.querySelector('.awp-key-help');
    keyHelp.open = true;
    keyHelp.querySelector('summary').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(keyHelp.open).toBe(false);
    expect(w.document.querySelector('.awp-overlay')).toBeTruthy();

    // Pressing Escape when no disclosure is open closes the modal cleanly
    w.document.querySelector('.awp-stage').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 20));
    expect(w.document.querySelector('.awp-overlay')).toBeNull();
  });

  it('3. Sound Teaching Sequences supports X shortcut to clear phoneme taps cleanly in live and offline decks', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

    const src = read('packets_sound_teach_studio.js');
    expect(src).toContain('X clear taps');

    const offlineHtml = await w.AlloSoundTeachStudio.buildBundleTeachHtml({
      title: 'Wave 22 Reset Taps Deck',
      words: ['ship', 'bus'],
      dictionary: dict,
    });
    expect(offlineHtml).toContain('X clear taps');

    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/deck.html', runScripts: 'dangerously' });
    doms.push(offDom);
    const ow = offDom.window;
    const od = ow.document;

    od.getElementById('off-mode-words').click();
    // Tap first two sounds via 't'
    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 't', bubbles: true, cancelable: true }));
    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 't', bubbles: true, cancelable: true }));
    expect(od.querySelectorAll('.phoneme-tile[data-tapped="true"]').length).toBe(2);

    // Press 'x' -> clears all taps and announces status
    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 'x', bubbles: true, cancelable: true }));
    expect(od.querySelectorAll('.phoneme-tile[data-tapped="true"]').length).toBe(0);
    expect(od.getElementById('sts-status').textContent).toBe('Cleared sound taps.');
  });

  it('4. All 4 Wave 22 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'adventure_rubric_module.js',
      'word_practice_ui.js',
      'word_practice_module.js',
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
