import { describe, it, expect } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

describe('Wave 32 Enhancements — AAC Switch-Scan Repeat Guard & Symbol IME, Results Arabic Harakat/Alef Folding & Key Guards, and Phonics Maker IME Safety', () => {
  it('1. AAC offline switch-scan onScanKey blocks OS key-repeat double-selection and AAC maker symbol search guards IME Enter', () => {
    const aacBuilderSrc = read('packet_aac_builder.js');
    const aacMakerSrc = read('packets-aac.js');

    expect(aacBuilderSrc).toContain('if (!scan.active || disposed || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;');
    expect(aacMakerSrc).toContain("if ($('t-sym-query')) $('t-sym-query').addEventListener('keydown', function (e) {\n      if (e.isComposing || e.keyCode === 229) return;");
  });

  it('2. Results Dashboard foldSearch folds Arabic harakat/tatweel and alef/alef-maqsura, and search/paper/slash handlers guard IME, repeat, and dialogs', () => {
    const resSrc = read('packets-results.js');

    // Extract and execute foldSearch directly to verify real runtime behavior
    const m = resSrc.match(/function foldSearch\(s\)\s*\{[\s\S]*?return t\.toLowerCase\(\);\s*\}/);
    expect(m).toBeTruthy();
    const foldSearch = new Function(`${m[0]}; return foldSearch;`)();

    expect(foldSearch('القُنْدُسُ')).toBe('القندس');
    expect(foldSearch('أَحْمَدُ')).toBe('احمد');
    expect(foldSearch('إِلَى')).toBe('الي');
    expect(foldSearch('Café Ñoño')).toBe('cafe nono');

    // Search Escape, paper score Enter, and document '/' shortcut guards
    expect(resSrc).toContain("if (ev && !ev.isComposing && ev.keyCode !== 229 && ev.key === 'Escape' && input.value)");
    expect(resSrc).toContain("if (ev && !ev.isComposing && ev.keyCode !== 229 && ev.key === 'Escape' && sessionSearch.value)");
    expect(resSrc).toContain("if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter')");
    expect(resSrc).toContain("if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey) return;");
    expect(resSrc).toContain("if (t && t.closest && t.closest('[role=\"dialog\"]')) return;");
  });

  it('3. Phonics & Sounds Maker guards ws-quick-add Enter, #f-add Enter, and Word Sounds Sketch modal Escape against IME composition and repeat', () => {
    const makeSrc = read('packets-make.js');

    expect(makeSrc).toContain("inp.addEventListener('keydown', function (ev) {\n      if (ev.isComposing || ev.keyCode === 229) return;");
    expect(makeSrc).toContain("$('f-add').addEventListener('keydown', function (event) { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter')");
    expect(makeSrc).toContain("var onKeyDown = function (ev) {\n      if (ev.isComposing || ev.keyCode === 229) return;\n      if (ev.key === 'Escape') {\n        if (ev.repeat) return;");
  });

  it('4. All 4 Wave 32 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'packet_aac_builder.js',
      'packets-aac.js',
      'packets-results.js',
      'packets-make.js',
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
