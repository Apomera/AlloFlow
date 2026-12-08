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

  it('falls back to alloflow-cdn.pages.dev when relative shard fetches 404 (e.g. Gemini Canvas sandbox) and guards ARASAAC against fuzzy mismatches', async () => {
    const vm = require('node:vm');
    const baseSrc = readFileSync(path.join(ROOT, 'word_sounds_symbols_en.js'), 'utf8');
    const extSrc = readFileSync(path.join(ROOT, 'reading_symbols_ext_en.js'), 'utf8');
    const bankSrc = readFileSync(path.join(ROOT, 'symbol_bank.js'), 'utf8');

    const sandbox = {
      location: { hostname: 'preview123.scf.usercontent.goog', origin: 'https://preview123.scf.usercontent.goog', protocol: 'https:' },
      AlloModules: {},
      console,
      Promise,
      Set,
      Map,
      Array,
      Object,
      String,
      Number,
      Boolean,
      Math,
      JSON,
      encodeURIComponent,
      decodeURIComponent,
    };
    sandbox.window = sandbox;
    sandbox.globalThis = sandbox;
    vm.runInNewContext(baseSrc, sandbox);
    vm.runInNewContext(extSrc, sandbox);
    vm.runInNewContext(bankSrc, sandbox);

    const freshBank = sandbox.AlloModules.SymbolBank;
    expect(freshBank).toBeTruthy();

    const requestedUrls = [];
    const cdnFetch = async (url) => {
      requestedUrls.push(String(url));
      if (String(url).startsWith('https://alloflow-cdn.pages.dev/')) {
        const rel = String(url).slice('https://alloflow-cdn.pages.dev/'.length);
        const abs = path.join(ROOT, rel);
        const raw = readFileSync(abs, 'utf8');
        return { ok: true, text: async () => raw, json: async () => JSON.parse(raw) };
      }
      return { ok: false, status: 404, text: async () => '', json: async () => null };
    };

    const hit = await freshBank.pictureForWordAsync('dog', { fetch: cdnFetch });
    expect(hit).toBeTruthy();
    expect(hit.dataUri).toMatch(/^data:image\/svg\+xml;charset=utf-8,/);
    expect(requestedUrls.some((u) => u.startsWith('https://alloflow-cdn.pages.dev/word_sounds_symbols/'))).toBe(true);
    // Extended reading symbols shard also resolves via CDN on sandboxed usercontent.goog origins
    const extHit = await freshBank.pictureForWordAsync('happy', { fetch: cdnFetch });
    expect(extHit).toBeTruthy();
    expect(extHit.dataUri).toMatch(/^data:image\/svg\+xml;charset=utf-8,/);
    expect(requestedUrls.some((u) => u.startsWith('https://alloflow-cdn.pages.dev/reading_symbols/'))).toBe(true);
    // On sandboxed usercontent.goog origins, relative fetches are skipped in favor of CDN directly
    expect(requestedUrls.some((u) => u.startsWith('word_sounds_symbols/') || u.startsWith('reading_symbols/'))).toBe(false);

    // ARASAAC fuzzy mismatch guard: querying "duct" must NOT return a pictogram whose only keyword is "duck"
    const fuzzyFetch = async () => ({
      ok: true,
      json: async () => [{ _id: 1234, violence: false, sex: false, keywords: [{ keyword: 'duck' }] }],
    });
    const ductHit = await bank.pictureForWordAsync('duct', { fetch: fuzzyFetch, allowNcSymbols: true });
    expect(ductHit).toBeNull();
  });
});
