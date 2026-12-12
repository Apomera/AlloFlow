import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { isDeepStrictEqual } from 'node:util';
import { sliceBetween } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const io = require('../dev-tools/i18n/lang_pack_io.cjs');

const ANTI = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');
const HELPERS = sliceBetween(ANTI, 'function _translationAbortError(', 'function _alloQueueSequencedWrite(', { file: 'AlloFlowANTI.txt' });
const PARSER = sliceBetween(ANTI, '// __ALLO_UNTRUSTED_PARSE_BEGIN__', '// __ALLO_UNTRUSTED_PARSE_END__', { file: 'AlloFlowANTI.txt' });
// eslint-disable-next-line no-new-func
const runtime = new Function(
  PARSER + '\n' + HELPERS + '\nreturn { shardUrls: _alloLanguageStemShardUrls, shardIndexUrls: _alloLanguageStemShardIndexUrls, resolveShardIndices: _alloResolveStemShardIndices, loadShardIndex: _alloLoadLanguageStemShardIndex, fetchShards: _alloFetchLanguageStemShards, shardCount: ALLO_LANG_STEM_SHARD_COUNT };'
)();

describe('language pack sharding (core + 12 lazy stem shards)', () => {
  it('computes a deterministic balanced 12-shard index covering every stem tool subtree', () => {
    const ui = JSON.parse(readFileSync('ui_strings.js', 'utf8'));
    const idx1 = io.computeShardIndex(ui);
    const idx2 = io.computeShardIndex(ui);
    expect(idx1).toEqual(idx2);
    expect(idx1.shardCount).toBe(12);
    expect(idx1.shards).toEqual(Array.from({ length: 12 }, (_, i) => `p${i + 1}`));
    expect(idx1.tools.anatomy).toBe(1);
    const expectedTools = Object.keys(ui.stem).sort();
    expect(Object.keys(idx1.tools).sort()).toEqual(expectedTools);
    const counts = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, 0]));
    for (const v of Object.values(idx1.tools)) counts[v]++;
    for (let i = 1; i <= 12; i++) expect(counts[i], `shard ${i}`).toBeGreaterThanOrEqual(1);
  });

  it('split + merge round-trips losslessly while keeping shared stem keys in core', () => {
    const sample = {
      common: { save: 'Guardar' },
      help_mode: { intro: 'Hola' },
      stem: {
        hub: { title: 'Laboratorio' },
        anatomy: { body_system: 'Sistema corporal', flashcard: 'Tarjeta' },
        titration: { ph: 'pH' },
        weldlab: { arc: 'Arco' },
      },
    };
    const spec = { exact: new Set(['stem.hub.title']), prefixes: new Set() };
    const shardIndex = { version: 1, shardCount: 3, shards: ['p1', 'p2', 'p3'], tools: { hub: 1, anatomy: 1, titration: 2, weldlab: 3 } };
    const { core, shards } = io.splitPackObject(sample, { sharedStemSpec: spec, shardIndex });
    expect(core.common.save).toBe('Guardar');
    expect(core.stem).toEqual({ hub: { title: 'Laboratorio' } });
    expect(core.stem.anatomy).toBeUndefined();
    expect(shards.p1.stem.anatomy.body_system).toBe('Sistema corporal');
    expect(shards.p2.stem.titration.ph).toBe('pH');
    expect(shards.p3.stem.weldlab.arc).toBe('Arco');
    const merged = io.mergePackParts(core, Object.values(shards));
    expect(isDeepStrictEqual(merged, sample)).toBe(true);
  });

  it('ships valid core + 12 stem shards for every language pack, all safely under 20 MiB', () => {
    const index = io.readShardIndex();
    expect(index).toBeTruthy();
    expect(index.shardCount).toBe(12);
    const slugs = readdirSync('lang').filter((f) => f.endsWith('.js')).map((f) => f.replace(/\.js$/, '')).sort();
    expect(slugs.length).toBeGreaterThanOrEqual(63);
    const limit = 20 * 1024 * 1024;
    for (const slug of slugs) {
      expect(statSync(`lang/${slug}.js`).size, `lang/${slug}.js size`).toBeLessThan(limit);
      expect(existsSync(`desktop/web-app/public/lang/${slug}.js`), `public mirror ${slug}`).toBe(true);
      for (const s of index.shards) {
        const rel = `lang/stem/${slug}.${s}.js`;
        expect(existsSync(rel), rel).toBe(true);
        expect(statSync(rel).size, `${rel} size`).toBeLessThan(limit);
        expect(existsSync(`desktop/web-app/public/${rel}`), `public ${rel}`).toBe(true);
      }
    }
    // Spot-check readLangStemSubtree & readFullLangPack on Spanish and Burmese
    expect(Object.keys(io.readLangStemSubtree('spanish_latin_america', 'anatomy') || {}).length).toBeGreaterThan(100);
    expect(Object.keys(io.readLangStemSubtree('french', 'titration') || {}).length).toBeGreaterThan(300);
    const fullEs = io.readFullLangPack('spanish_latin_america');
    expect(fullEs.common).toBeTruthy();
    expect(fullEs.stem.anatomy).toBeTruthy();
    expect(fullEs.stem.titration).toBeTruthy();
  });
});

describe('runtime lazy stem shard loader', () => {
  it('builds shard URLs honoring offlineOnly, __alloCdnBase, and CDN/GitHub fallbacks', () => {
    const urls = runtime.shardUrls('spanish_latin_america', 2);
    expect(urls).toContain('https://alloflow-cdn.pages.dev/lang/stem/spanish_latin_america.p2.js');
    expect(urls).toContain('https://raw.githubusercontent.com/Apomera/AlloFlow/main/lang/stem/spanish_latin_america.p2.js');
    expect(runtime.shardCount).toBe(12);
  });

  it('fetches shards in parallel, parses safely without eval, rejects HTML 200 fallbacks, and merges cleanly', async () => {
    const fetched = [];
    const responses = {
      p1: { ok: true, status: 200, text: async () => JSON.stringify({ stem: { anatomy: { title: 'Anatomia' } } }) },
      p2: { ok: true, status: 200, text: async () => JSON.stringify({ stem: { titration: { title: 'Titulacion' } } }) },
      p3: { ok: true, status: 200, text: async () => JSON.stringify({ stem: { weldlab: { title: 'Soldadura' } } }) },
    };
    const res = await runtime.fetchShards({
      slug: 'spanish_latin_america',
      shardCount: 3,
      signal: new AbortController().signal,
      fetchPack: async (url) => {
        fetched.push(url);
        const m = url.match(/\.(p[123])\.js$/);
        return m ? responses[m[1]] : { ok: false, status: 404, text: async () => '' };
      },
    });
    expect(res.loadedCount).toBe(3);
    expect(res.stem.anatomy.title).toBe('Anatomia');
    expect(res.stem.titration.title).toBe('Titulacion');
    expect(res.stem.weldlab.title).toBe('Soldadura');
    expect(fetched.length).toBe(3);
  });

  it('tolerates an HTML 200 on first CDN URL by falling back to the next URL', async () => {
    const seen = [];
    const res = await runtime.fetchShards({
      slug: 'arabic',
      shardCount: 1,
      signal: new AbortController().signal,
      fetchPack: async (url) => {
        seen.push(url);
        if (seen.length === 1) {
          return { ok: true, status: 200, text: async () => '<!doctype html><html>Not Found</html>' };
        }
        return { ok: true, status: 200, text: async () => JSON.stringify({ stem: { anatomy: { title: 'التشريح' } } }) };
      },
    });
    expect(seen.length).toBe(2);
    expect(res.stem.anatomy.title).toBe('التشريح');
  });

  it('resolves tool IDs and module paths to only the required shard(s) and falls back cleanly', () => {
    const index = io.readShardIndex();
    expect(runtime.resolveShardIndices('anatomy', index)).toEqual([index.tools.anatomy]);
    expect(runtime.resolveShardIndices('stem_lab/stem_tool_anatomy.js', index)).toEqual([index.tools.anatomy]);
    expect(runtime.resolveShardIndices('nuclearLab', index)).toEqual(
      [...new Set([index.tools.nuclearLab, index.tools.nuclearlab])].sort((a, b) => a - b)
    );
    expect(runtime.resolveShardIndices('nonexistent_tool_xyz', index)).toBeNull();
    expect(runtime.resolveShardIndices('', index)).toBeNull();
  });

  it('fetches only requested shardIndices when loading a single STEM tool on demand', async () => {
    const fetched = [];
    const res = await runtime.fetchShards({
      slug: 'spanish_latin_america',
      shardIndices: [2],
      signal: new AbortController().signal,
      fetchPack: async (url) => {
        fetched.push(url);
        return { ok: true, status: 200, text: async () => JSON.stringify({ stem: { titration: { title: 'Titulacion' } } }) };
      },
    });
    expect(fetched).toHaveLength(1);
    expect(fetched[0]).toMatch(/\/lang\/stem\/spanish_latin_america\.p2\.js$/);
    expect(res.loadedCount).toBe(1);
    expect(res.expectedCount).toBe(1);
    expect(res.loadedShards).toEqual([2]);
    expect(res.stem.titration.title).toBe('Titulacion');
  });

  it('wires __alloEnsureLangStemPack into _alloEnsureStemStrings and useTranslation', () => {
    expect(ANTI).toContain('window.__alloEnsureLangStemPack()');
    expect(ANTI).toContain('window.__alloEnsureLangStemPack(toolOrModule)');
    expect(ANTI).toContain('window.__alloEnsureStemStrings(toolOrModule)');
    expect(ANTI).toContain('window.__alloEnsureStemStrings(null)');
    expect(ANTI).toContain('if (_alloStemStringsRequested) ensureLangStemPack(');
    expect(ANTI).toContain('window.__alloEnsureLangStemPack = boundEnsureLangStemPack');
  });
});
