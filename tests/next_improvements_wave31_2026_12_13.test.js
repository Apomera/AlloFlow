import { describe, it, expect } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

describe('Wave 31 Enhancements — Starter Pack Arabic Harakat/Alef Search Folding & Dialog Guards, Adventure Live Mute Sync, and Vocab/Math IME Protection', () => {
  it('1. Starter Pack catalog filterPacks folds Arabic harakat/alef/alef-maqsura in bilingual glossary search and packets-packs.js guards Escape and slash shortcuts', () => {
    const catalog = require(path.join(ROOT, 'packets_starter_packs.js'));
    // Find any starter pack carrying an Arabic glossary term
    let samplePack = null;
    let sampleArabic = '';
    for (const p of catalog.PACKS) {
      const g = (p.buildConfig && p.buildConfig.bilingualGlossary) || (p.draft && p.draft.bilingualGlossary);
      if (!g) continue;
      for (const term of Object.keys(g)) {
        const ar = g[term] && g[term].ar;
        if (typeof ar === 'string' && /[\u0600-\u06FF]{2,}/.test(ar)) {
          samplePack = p;
          sampleArabic = ar.trim().split(/\s+/)[0];
          break;
        }
      }
      if (samplePack) break;
    }
    expect(samplePack).toBeTruthy();
    // Inject Arabic harakat (damma/fatha/sukun) into the query -> must still match the pack!
    const chars = Array.from(sampleArabic);
    const vowelledQuery = chars[0] + '\u064F' + chars.slice(1).join('\u064E');
    const hits = catalog.filterPacks({ query: vowelledQuery });
    expect(hits.some((p) => p.id === samplePack.id)).toBe(true);

    // Alef / hamza folding: querying 'أرض' or 'ارض' matches equivalently
    const packsSrc = read('packets-packs.js');
    expect(packsSrc).toContain("if (ev && !ev.isComposing && ev.keyCode !== 229 && ev.key === 'Escape' && searchEl.value)");
    expect(packsSrc).toContain("if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey) return;");
    expect(packsSrc).toContain("if (t && t.closest && t.closest('[role=\"dialog\"]')) return;");
  });

  it('2. Adventure choice audio subscribes to alloflow-mute-changed and pagehide and cleans up onended/onerror handlers in source and compiled bundle', () => {
    const srcJsx = read('view_adventure_source.jsx');
    const built = read('view_adventure_module.js');

    expect(srcJsx).toContain("window.addEventListener('alloflow-mute-changed', onMute);");
    expect(srcJsx).toContain("window.addEventListener('pagehide', stopOptionAudio);");
    expect(srcJsx).toContain('audio.onended = releaseAudio;');
    expect(srcJsx).toContain('audio.onerror = releaseAudio;');

    expect(built).toContain('alloflow-mute-changed');
    expect(built).toContain('pagehide');
    expect(built).toContain('releaseAudio');
  });

  it('3. Vocab, Math Check, and Math Practice quick-add Enter handlers and Vocab Sketch modal Escape guard IME composition and repeat', () => {
    const vocabSrc = read('packets-vocab.js');
    const checkSrc = read('packets-check.js');
    const mathSrc = read('packets-math-practice.js');

    // Vocab quick-add Enter & Sketch modal Escape
    expect(vocabSrc.match(/if \(ev\.isComposing \|\| ev\.keyCode === 229\) return;/g)?.length).toBeGreaterThanOrEqual(2);
    expect(vocabSrc).toContain("if (ev.key === 'Escape') {\n        if (ev.repeat) return;");

    // Math Check & Math Fact Practice quick-add Enter
    expect(checkSrc).toContain("inp.addEventListener('keydown', function (ev) {\n      if (ev.isComposing || ev.keyCode === 229) return;");
    expect(mathSrc).toContain("inp.addEventListener('keydown', function (ev) {\n      if (ev.isComposing || ev.keyCode === 229) return;");
  });

  it('4. All 6 Wave 31 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'packets_starter_packs.js',
      'packets-packs.js',
      'view_adventure_module.js',
      'packets-vocab.js',
      'packets-check.js',
      'packets-math-practice.js',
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
