import { describe, it, expect, afterEach, vi } from 'vitest';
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
  vi.useRealTimers();
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

describe('Wave 28 Enhancements — Exported Projector HTML Slow Dedupe, L Shortcut, D Help Docs & TTS Stall Watchdog + Mixed-Script Adventure Copy Normalization', () => {
  it('1. Present Cards PLAYER_STRINGS exports Wave 10–24 keys and dedupe CSS matches .awp-player:has([data-pe-read-slow])', () => {
    const uiSrc = read('word_practice_ui.js');
    const modSrc = read('word_practice_module.js');

    for (const src of [uiSrc, modSrc]) {
      expect(src).toContain('.awp-player:has([data-pe-read-slow]) button.awp-slow,.awp-controls:has([data-pe-read-slow]) button.awp-slow{display:none}');
      expect(src).toContain("host.querySelector('[data-pe-read-slow]')");
      expect(src).toContain('if (dead || event.repeat || event.isComposing || event.keyCode === 229');
      expect(src).toContain("['slow_audio',");
      expect(src).toContain("['slow_on',");
      expect(src).toContain("['slow_off',");
      expect(src).toContain("['blend_word',");
      expect(src).toContain("['blend_ready',");
      expect(src).toContain("['blend_tap_progress',");
    }
  });

  it('2. Exported Projector HTML wires L slow playback + status, documents D: read aloud, guards appearance/shortcuts disclosures, and recovers from stalled SpeechSynthesis via watchdog', () => {
    const buildDom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    doms.push(buildDom);
    const bw = buildDom.window;
    bw.eval(read('word_practice_module.js'));
    bw.eval(read('packets-present-export.js'));

    const wav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
    const rawHtml = bw.AlloModules.WordPractice.buildHtml({
      title: 'Wave 28 Projector Deck',
      language: 'English',
      words: [{
        word: 'beaver',
        definition: 'A large rodent that builds dams across streams.',
        wordAudio: wav,
      }],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, includeAudio: true },
    });
    const enhancedHtml = bw.AlloPacketsPresentExport.enhancePresentationHtml(rawHtml, { fontId: 'arial' });

    vi.useFakeTimers();
    let cancelled = 0;
    let spoken = [];
    const runDom = new JSDOM(enhancedHtml, {
      url: 'https://packets.test/deck.html',
      runScripts: 'dangerously',
      beforeParse(win) {
        win.SpeechSynthesisUtterance = function (txt) {
          this.text = txt;
          this.rate = 1;
          this.lang = 'en-US';
        };
        win.speechSynthesis = {
          getVoices: () => [{ name: 'Local English', lang: 'en-US', localService: true, default: true }],
          speak: (u) => { spoken.push(u); }, // intentionally stalls without firing onend
          cancel: () => { cancelled++; },
          addEventListener: () => {},
        };
      },
    });
    doms.push(runDom);
    const rw = runDom.window;
    const rd = rw.document;

    // Keyboard shortcuts help text includes D: read aloud AND L: slow AND T/1–9: tap sound
    const helpText = rd.querySelector('.awp-key-help p')?.textContent || '';
    expect(helpText).toContain('D: read aloud');
    expect(helpText).toContain('L: slow');
    expect(helpText).toContain('T/1–9: tap sound');

    // Pressing 'l' toggles #pe-read-slow, sets data-awp-slow="true", and announces status
    const slowBtn = rd.getElementById('pe-read-slow');
    const practice = rd.getElementById('practice');
    const note = rd.getElementById('pe-speech-note');
    expect(slowBtn.getAttribute('aria-pressed')).toBe('false');
    rd.dispatchEvent(new rw.KeyboardEvent('keydown', { key: 'l', bubbles: true, cancelable: true }));
    expect(slowBtn.getAttribute('aria-pressed')).toBe('true');
    expect(practice.getAttribute('data-awp-slow')).toBe('true');
    expect(note.textContent).toBe('Slow playback (0.75×) on.');

    // Pressing 'l' inside .awp-appearance-panel is ignored by projector shortcut handler
    const appSummary = rd.querySelector('.awp-appearance-panel > summary');
    appSummary.dispatchEvent(new rw.KeyboardEvent('keydown', { key: 'l', bubbles: true, cancelable: true }));
    expect(slowBtn.getAttribute('aria-pressed')).toBe('true');

    // Reveal answer so Read meaning aloud is active, press 'd' to trigger stalled TTS -> watchdog resets button & calls cancel()
    rd.dispatchEvent(new rw.KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true }));
    const readBtn = rd.getElementById('pe-read-aloud');
    expect(readBtn.hidden).toBe(false);
    expect(readBtn.disabled).toBe(false);
    rd.dispatchEvent(new rw.KeyboardEvent('keydown', { key: 'd', bubbles: true, cancelable: true }));
    expect(spoken.length).toBe(1);
    expect(spoken[0].rate).toBe(0.75);
    expect(readBtn.textContent).toBe('Stop reading');

    const beforeCancel = cancelled;
    vi.advanceTimersByTime(25000);
    expect(cancelled).toBeGreaterThan(beforeCancel);
    expect(readBtn.textContent).not.toBe('Stop reading');
  });

  it('3. Adventure Rubric _normWordsForCopy folds Latin accents/Arabic harakat in mixed-script CJK text while preserving Japanese kana dakuten via NFC', () => {
    const rubric = require(path.join(ROOT, 'adventure_rubric_module.js'));

    // Mixed Chinese + accented Spanish proper noun ("México" vs "Mexico") detects verbatim copy cleanly
    const mixedSource = '在México的生态系统中河狸通过建造水坝来调节水流并保护湿地里的许多动植物栖息地不受干旱影响。';
    const mixedCopy = '在Mexico的生态系统中河狸通过建造水坝来调节水流并保护湿地里的许多动植物栖息地不受干旱影响。';
    const overlap = rubric.detectSourceCopyOverlap(mixedCopy, mixedSource);
    expect(overlap.isExcessiveCopy).toBe(true);
    expect(overlap.unquotedCopiedRatio).toBeGreaterThanOrEqual(0.8);

    // Japanese kana dakuten (が vs か, だ vs た) is NOT falsely stripped by NFD+NFC
    const jaSource = 'かえるがかわべでしずかにおよいでいましたそしてみどりのくさばにやすみました。';
    const jaDifferent = 'かえるかかわへてしすかにおよいていましたそしてみとりのくさはにやすみました。';
    const jaCheck = rubric.detectSourceCopyOverlap(jaDifferent, jaSource);
    expect(jaCheck.isExcessiveCopy).toBe(false);
  });

  it('4. All 4 Wave 28 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'word_practice_ui.js',
      'word_practice_module.js',
      'packets-present-export.js',
      'adventure_rubric_module.js',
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
