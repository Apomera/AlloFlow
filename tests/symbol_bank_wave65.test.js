import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const base = require(path.join(ROOT, 'word_sounds_symbols_en.js'));
const ext = require(path.join(ROOT, 'reading_symbols_ext_en.js'));
const bank = require(path.join(ROOT, 'symbol_bank.js'));

for (const sh of base.shards) {
  base.add(JSON.parse(readFileSync(path.join(ROOT, sh.url), 'utf8')));
}
for (const sh of ext.shards) {
  ext.add(JSON.parse(readFileSync(path.join(ROOT, sh.url), 'utf8')));
}

describe('Item 2.7 — Shared offline SymbolBank (Mulberry + OpenMoji + optional ARASAAC NC fallback)', () => {
  it('resolves exact words, inflected lemmas, and extended reading symbols offline without network', () => {
    const dog = bank.pictureForWord('dogs');
    expect(dog).toBeTruthy();
    expect(dog.dataUri).toMatch(/^data:image\/svg\+xml;charset=utf-8,/);
    expect(['mulberry', 'openmoji']).toContain(dog.set);

    const happy = bank.pictureForWord('happiest');
    expect(happy).toBeTruthy();
    expect(happy.label).toBe('happy');
    expect(happy.dataUri).toMatch(/^data:image\/svg\+xml;charset=utf-8,/);

    const ran = bank.pictureForWord('ran');
    expect(ran).toBeTruthy();
    expect(ran.dataUri).toMatch(/^data:image\/svg\+xml;charset=utf-8,/);
  });

  it('prefers teacher-prepared images over built-in symbols and rejects unsafe SVGs', () => {
    const custom = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const hit = bank.pictureForWord('dog', { preparedImages: { dog: custom } });
    expect(hit.source).toBe('teacher');
    expect(hit.dataUri).toBe(custom);

    expect(bank.isSafeSvg('<svg><script>alert(1)</script></svg>')).toBe(false);
    expect(bank.isSafeSvg('<svg onload="alert(1)"></svg>')).toBe(false);
    expect(bank.isSafeSvg('<svg><foreignObject>hi</foreignObject></svg>')).toBe(false);
    expect(bank.toDataUri('<svg><script>x</script></svg>')).toBe('');
  });

  it('searches across Mulberry and OpenMoji and emits clean CC BY-SA 4.0 credits', () => {
    const hits = bank.search('hap', { limit: 10 });
    expect(hits.some((h) => h.word === 'happy')).toBe(true);
    const credits = bank.creditsFor([bank.pictureForWord('dog'), bank.pictureForWord('chicken')]);
    expect(credits.some((c) => c.set === 'Mulberry Symbols' && c.license === 'CC BY-SA 4.0')).toBe(true);
    expect(credits.some((c) => c.set === 'OpenMoji' && c.license === 'CC BY-SA 4.0')).toBe(true);
  });

  it('keeps ARASAAC fallback strictly opt-in (ALLOFLOW_ALLOW_NC_SYMBOLS) with non-commercial credit notice', async () => {
    let called = 0;
    const fakeFetch = async () => {
      called++;
      return {
        ok: true,
        json: async () => [{ _id: 9999, violence: false, sex: false, keywords: [{ keyword: 'photosynthesis' }] }],
      };
    };
    const offHit = await bank.pictureForWordAsync('photosynthesis', { fetch: fakeFetch });
    expect(offHit).toBeNull();
    expect(called).toBe(0);

    const onHit = await bank.pictureForWordAsync('photosynthesis', { fetch: fakeFetch, allowNcSymbols: true });
    expect(called).toBe(1);
    expect(onHit).toBeTruthy();
    expect(onHit.source).toBe('arasaac');
    expect(onHit.nonCommercial).toBe(true);
    expect(onHit.credit.notice).toBe('Not for sale: contains ARASAAC pictures licensed for non-commercial use');
    const credits = bank.creditsFor([onHit]);
    expect(credits[0].line).toContain('Not for sale: contains ARASAAC pictures licensed for non-commercial use');
  });

  it('keeps shard total well inside the 20 MB lazy-sharded budget and keeps word_sounds_symbols_en.js intact', () => {
    const st = bank.stats();
    expect(st.words).toBeGreaterThan(1800);
    expect(st.symbols).toBeGreaterThan(1050);
    expect(st.megabytes).toBeLessThan(20);
    for (const sh of ext.shards) {
      expect(sh.bytes).toBeLessThanOrEqual(1050000);
      expect(sh.sha256).toMatch(/^[a-f0-9]{64}$/);
    }
  });

  it('registers SymbolBank assets in browser delivery policy and wires auto-load + teacher batch pre-generation', () => {
    const manifestSrc = readFileSync(path.join(ROOT, 'dev-tools/build_browser_delivery_manifest.cjs'), 'utf8');
    expect(manifestSrc).toContain("'word_sounds_symbols_en.js'");
    expect(manifestSrc).toContain("'reading_symbols_ext_en.js'");
    expect(manifestSrc).toContain("'symbol_bank.js'");

    const hostSrc = readFileSync(path.join(ROOT, 'host_handlers_source.jsx'), 'utf8');
    expect(hostSrc).toContain('const ensureSymbolBank = async () =>');
    expect(hostSrc).toContain('const handlePreGenerateWordPictures = async');
    expect(hostSrc).toContain('window.__alloEnsureSymbolBank = ensureSymbolBank');
    expect(hostSrc).toContain('window.__alloPreGenerateWordPictures = handlePreGenerateWordPictures');

    const viewSrc = readFileSync(path.join(ROOT, 'view_simplified_source.jsx'), 'utf8');
    expect(viewSrc).toContain('data-prep-key-word-pictures');
    expect(viewSrc).toContain('Pre-generate pictures for key words');
    expect(viewSrc).toContain('window.__alloEnsureSymbolBank');

    const studioSrc = readFileSync(path.join(ROOT, 'symbol_studio_module.js'), 'utf8');
    expect(studioSrc).toContain('window.__alloEnsureSymbolBank');
  });
});
