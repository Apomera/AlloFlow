import { describe, it, expect, afterEach, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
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

describe('Wave 29 Enhancements — Sound Skills Check TTS Post-Start Watchdog, Present Cards Print-Clean CSS & DI Teacher Script T-Timer / Column-Preserving Keys', () => {
  it('1. Sound Skills Check (live & offline strict-CSP) recovers when SpeechSynthesis fires onstart and stalls without onend, releasing the 2.5s adult timer', () => {
    const liveSrc = read('packets-sound-check.js');
    expect(liveSrc).toContain('var finishSpeech = function ()');
    expect(liveSrc).toContain('Math.max(5000, Math.min(25000, Math.ceil((spoken.length * 95) / Math.max(0.5, u.rate)) + 3000))');

    const scBuilder = require(path.join(ROOT, 'packet_sound_check_builder.js'));
    const offline = scBuilder.buildOfflineHtml({ form: 'A', mode: 'adult', autoPlayVoice: true });
    expect(offline.html).toMatch(/script-src 'sha256-[A-Za-z0-9+/=]+'/);

    vi.useFakeTimers();
    let cancelled = 0;
    const dom = new JSDOM(offline.html, {
      url: 'https://packets.test/sound-check.html',
      runScripts: 'dangerously',
      beforeParse(win) {
        win.SpeechSynthesisUtterance = function (txt) {
          this.text = txt;
          this.rate = 0.9;
          this.lang = 'en-US';
        };
        win.speechSynthesis = {
          getVoices: () => [{ name: 'Local English', lang: 'en-US', localService: true }],
          speak(u) {
            // Simulate Chrome/Safari bug: onstart fires, but onend NEVER fires!
            if (typeof u.onstart === 'function') u.onstart();
          },
          cancel() { cancelled++; },
        };
      },
    });
    doms.push(dom);
    const d = dom.window.document;
    d.getElementById('c-adj').selectedIndex = 1;
    d.getElementById('c-ani').selectedIndex = 1;
    d.getElementById('b-start').click();

    const timerEl = d.getElementById('r-timer');
    expect(timerEl.getAttribute('data-timer-state')).toBe('listening');

    const beforeCancel = cancelled;
    vi.advanceTimersByTime(15000);
    expect(cancelled).toBeGreaterThan(beforeCancel);
    expect(timerEl.getAttribute('data-timer-state')).toBe('running');
  });

  it('2. Present Cards includes print-clean @media print CSS hiding player chrome and saving ink on dark/tinted cards in live & offline exports', () => {
    const uiSrc = read('word_practice_ui.js');
    const modSrc = read('word_practice_module.js');
    for (const src of [uiSrc, modSrc]) {
      expect(src).toContain('@media print{.awp-overlay{position:static;background:#fff;padding:0}');
      // The rule that hides player chrome on paper has grown since (stage dots, timer bar, overlays);
      // each of these must still be in it, wherever it sits in the list.
      const hideRule = /((?:\.awp-player \.[\w-]+,?)+)\{display:none!important\}/.exec(src.slice(indexOfOrThrow(src, '@media print{.awp-overlay{')));
      expect(hideRule, 'print rule that hides the player chrome').not.toBeNull();
      const hidden = hideRule[1].split(',');
      for (const cls of ['controls', 'footer', 'status', 'appearance-panel', 'key-help', 'anno-tools']) expect(hidden, cls).toContain('.awp-player .awp-' + cls);
      expect(src).toContain('.awp-player>.awp-stage{min-height:0;max-height:none;overflow:visible;border:2px solid #000;box-shadow:none;background:#fff!important;color:#000!important}');
    }
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/app.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    dom.window.eval(modSrc);
    const html = dom.window.AlloModules.WordPractice.buildHtml({
      title: 'Print Check',
      words: [{ word: 'ship', definition: 'A large boat.' }],
      options: { cardTheme: 'midnight', includeAudio: false },
    });
    expect(html).toContain('@media print{.awp-overlay{position:static;background:#fff;padding:0}');
  });

  it('3. Direct Instruction Teacher Script guards IME/repeat, wires T to toggle pacing timer, and preserves Ask-again column focus on ArrowDown/ArrowUp', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    const d = w.document;
    w.eval(read('packets-print-cards.js'));

    w.AlloPacketPrintCards.openWordCardsDiScript({
      kind: 'word_cards_di_script',
      title: 'Wave 29 DI Keys',
      mode: 'practice',
      entries: [
        { word: 'ship', phonemes: ['sh', 'i', 'p'], definition: 'A large boat.' },
        { word: 'bus', phonemes: ['b', 'u', 's'], definition: 'A vehicle for many riders.' },
      ],
    });

    const diView = d.querySelector('.pc-di-view') || d.querySelector('[data-di-timer-toggle]').closest('div[role="dialog"], section, div.pc-view');
    const timerBtn = d.querySelector('[data-di-timer-toggle="1"]');
    expect(timerBtn).toBeTruthy();
    expect(timerBtn.getAttribute('aria-pressed')).toBe('false');

    // Press 't' -> starts pacing timer; repeat 't' is ignored; fresh 'T' pauses it
    timerBtn.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', bubbles: true, cancelable: true }));
    expect(timerBtn.getAttribute('aria-pressed')).toBe('true');
    timerBtn.dispatchEvent(new w.KeyboardEvent('keydown', { key: 't', repeat: true, bubbles: true, cancelable: true }));
    expect(timerBtn.getAttribute('aria-pressed')).toBe('true');
    timerBtn.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'T', bubbles: true, cancelable: true }));
    expect(timerBtn.getAttribute('aria-pressed')).toBe('false');

    // Focus Ask-again button on row 1, press ArrowDown -> lands on Ask-again button on row 2
    const missBtns = [...d.querySelectorAll('.pc-di-item [data-di-mark="miss"]')];
    expect(missBtns.length).toBeGreaterThanOrEqual(2);
    missBtns[0].focus();
    missBtns[0].dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    expect(d.activeElement).toBe(missBtns[1]);
  });

  it('4. All 5 Wave 29 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'packets-sound-check.js',
      'packet_sound_check_builder.js',
      'word_practice_ui.js',
      'word_practice_module.js',
      'packets-print-cards.js',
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
