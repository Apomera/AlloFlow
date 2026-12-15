import { describe, it, expect } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

describe('Wave 30 Enhancements — Live Check Repeat/IME Scoring Guards, Read-Along DI Script Key Parity & Maze/Quick Naming IME + Accent Folding', () => {
  it('1. Live Word Reading Check and Sound Skills Check guard keydown against key-repeat, IME composition, contentEditable, and open dialogs/tools panels', () => {
    const catSrc = read('packets-cat.js');
    const scSrc = read('packets-sound-check.js');

    for (const src of [catSrc, scSrc]) {
      expect(src).toContain('if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.altKey || ev.ctrlKey || ev.metaKey) return;');
      expect(src).toContain("ev.target.closest('#lt-panel,[role=\"dialog\"]')");
      expect(src).toContain("tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (ev.target && ev.target.isContentEditable)");
    }
  });

  it('2. Read-Along Direct Instruction Script (raScriptView) guards repeat/IME, wires T to pacing timer, and supports column-preserving ArrowDown/ArrowUp row nav', () => {
    const raSrc = read('packets-read-along.js');
    expect(raSrc).toContain('if (!ev || ev.defaultPrevented || raScriptView.hidden || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;');
    expect(raSrc).toContain("if ((k === 't' || k === 'T') && raTimerToggle && !raTimerToggle.disabled && !raTimerToggle.hidden)");
    expect(raSrc).toContain("} else if (k === 'ArrowDown' || k === 'ArrowUp') {");
    expect(raSrc).toContain("var onMiss = !!(ev.target && typeof ev.target.closest === 'function' && ev.target.closest('[data-di-mark=\"miss\"]'));");
  });

  it('3. Maze starter passage filter folds accents/Arabic harakat and guards Escape/slash with IME/repeat/dialog checks; Quick Naming guards IME Enter', () => {
    const mzSrc = read('packets-maze.js');
    const srSrc = read('packets-symbol-runner.js');

    // The Escape guard has since gained key-repeat and modifier checks; the IME guards must stay.
    expect(mzSrc).toMatch(/if \(ev && [^)]*!ev\.isComposing && ev\.keyCode !== 229[^)]* && ev\.key === 'Escape' && inp\.value\)/);
    expect(mzSrc).toContain("if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey) return;");
    expect(mzSrc).toContain("if (t && t.closest && t.closest('[role=\"dialog\"]')) return;");
    expect(mzSrc).toContain('function foldPassageSearchText(s)');
    // Accents and harakat, plus whatever is folded since (tatweel, U+0640).
    expect(mzSrc).toMatch(/raw\.normalize\('NFD'\)\.replace\(\/\[\\u0300-\\u036f\\u064B-\\u065F\\u0670[^\]]*\]\/g, ''\)/);

    expect(srSrc).toContain('if (ev.isComposing || ev.keyCode === 229) return;');
  });

  it('4. All 5 Wave 30 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'packets-cat.js',
      'packets-sound-check.js',
      'packets-read-along.js',
      'packets-maze.js',
      'packets-symbol-runner.js',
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
