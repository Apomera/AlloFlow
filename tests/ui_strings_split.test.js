// ui_strings split (2026-11-17): the app boots from ui_strings_core.js and loads
// ui_strings_stem.js with STEAM Lab. ui_strings.js stays the full source of truth.
import { describe, it, expect } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isDeepStrictEqual } from 'node:util';
const require = createRequire(import.meta.url);
const split = require('../dev-tools/build_ui_strings_split.cjs');

describe('derived files', () => {
  const sourceText = readFileSync('ui_strings.js', 'utf8');
  const full = JSON.parse(sourceText);
  const out = split.derive(sourceText);
  const core = JSON.parse(out.core), stem = JSON.parse(out.stem);
  const deepMerge = (a, b) => (b && typeof b === 'object' && !Array.isArray(b) && a && typeof a === 'object'
    ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, k in b ? deepMerge(a[k], b[k]) : a[k]])) : (b === undefined ? a : b));

  it('core + stem is exactly the full file', () => {
    expect(isDeepStrictEqual({ ...core, stem: deepMerge(core.stem || {}, stem.stem) }, full)).toBe(true);
    expect(Object.keys(stem)).toEqual(['stem']);
  });
  it('core is small and has every top-level section except the bulk of stem', () => {
    expect(Buffer.byteLength(out.core)).toBeLessThan(Buffer.byteLength(sourceText) * 0.3);
    for (const key of Object.keys(full)) expect(core, key).toHaveProperty([key]);
  });
  it('every stem key read outside the STEM tools is in core (they have no other source at boot)', () => {
    const { exact } = split.stemLiterals(split.readerFiles());
    const get = (obj, key) => key.split('.').reduce((cur, part) => (cur && typeof cur === 'object' ? cur[part] : undefined), obj);
    const missing = [...exact].filter(key => get(full, key) !== undefined && get(core, key) === undefined);
    expect(missing).toEqual([]);
    expect(get(core, 'stem.assessment.title') ?? 'absent-in-source').toBe(get(full, 'stem.assessment.title') ?? 'absent-in-source');
  });
});

// ── runtime loader ─────────────────────────────────────────────────────────────
const anti = readFileSync('AlloFlowANTI.txt', 'utf8');
const slice = (from, to) => sliceBetween(anti, from, to);
const SOURCE = slice('// __ALLO_UI_STRINGS_IDB_BEGIN__', 'const _scheduleRemoteStringsRefresh');
const PARSER = slice('// __ALLO_UNTRUSTED_PARSE_BEGIN__', '// __ALLO_UNTRUSTED_PARSE_END__');
const LANG = slice('function _translationAbortError(', 'function _alloQueueSequencedWrite(');

function fakeIndexedDB(initial) {
  const data = Object.assign({}, initial);
  return { data, api: { open() {
    const req = {};
    setTimeout(() => {
      req.result = { createObjectStore() {}, close() {}, transaction() {
        const tx = {}; const done = () => setTimeout(() => tx.oncomplete && tx.oncomplete());
        tx.objectStore = () => ({
          get(key) { const r = {}; setTimeout(() => { r.result = data[key]; done(); }); return r; },
          put(value, key) { const r = {}; setTimeout(() => { data[key] = value; done(); }); return r; },
          delete(key) { const r = {}; setTimeout(() => { delete data[key]; done(); }); return r; },
        });
        return tx;
      } };
      if (req.onsuccess) req.onsuccess();
    });
    return req;
  } } };
}
function makeLoader({ idb, files }) {
  const fetched = [];
  const window = { dispatchEvent() {}, __alloCdnBase: 'https://cdn.test/', __alloBuildStamp: { hash: 'abc' } };
  const env = {
    window, indexedDB: idb.api,
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    fetch: async (url) => {
      fetched.push(String(url));
      const name = String(url).replace(/^https:\/\/[^/]+\/(Apomera\/AlloFlow\/main\/)?/, '').replace(/^\/app\//, '').replace(/\?.*$/, '');
      const body = files[name];
      return body == null ? { ok: false, status: 404 } : { ok: true, text: async () => body };
    },
    setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms === 4000 ? 200 : ms),
    console: { log() {}, warn() {}, error() {} },
    Event: class { constructor(type) { this.type = type; } },
  };
  const keys = Object.keys(env);
  const api = new Function(...keys, `let UI_STRINGS = {}; let HELP_STRINGS = {};
    ${PARSER}
    ${LANG}
    ${SOURCE}
    return {
      get strings() { return UI_STRINGS; },
      cacheRead: _alloUiStringsCacheRead,
      refresh: _refreshRemoteStrings,
      async translatedTool(tool, slug) {
        const index = await _alloLoadLanguageStemShardIndex(fetch, null);
        const shardIndices = _alloResolveStemShardIndices(tool, index);
        return _alloFetchLanguageStemShards({ fetchPack: fetch, slug, shardIndices });
      },
    };`)(...keys.map(k => env[k]));
  return { api, window, fetched };
}
const FULL = JSON.stringify({ common: { save: 'Save' }, stem: { hub: { title: 'Lab' }, tool: { name: 'Tool' } } });
const CORE = JSON.stringify({ common: { save: 'Save' }, stem: { hub: { title: 'Lab' } } });
const STEM = JSON.stringify({ stem: { hub: { title: 'Lab' }, tool: { name: 'Tool' } } });
const HTML = '<!doctype html><html><body>AlloFlow</body></html>';

const originalIndex = { shardCount: 12, tools: { optics: 1, weldlab: 3, anatomy: 1 } };
const englishIndex = { ...originalIndex, englishTools: { optics: 3, weldlab: 1 } };
const part = stem => JSON.stringify({ stem });
function makeShardLoader(files, cached = {}, index = englishIndex) {
  const s = makeLoader({ idb: fakeIndexedDB(cached), files: { 'lang/stem/shard_index.json': JSON.stringify(index), ...files } });
  s.window.location = new URL('http://127.0.0.1:3459/app/');
  s.englishFiles = () => s.fetched.map(url => url.split('?')[0].split('/').pop()).filter(name => name.startsWith('ui_strings'));
  return s;
}

describe('English tool shard routing', () => {
  it.each([
    ['stem_lab/stem_tool_optics.js', 'optics', 3, 1],
    ['weldlab', 'weldlab', 1, 3],
    ['anatomy', 'anatomy', 1, 1],
  ])('loads one English shard for %s while translations keep their original location', async (request, key, en, ar) => {
    const s = makeShardLoader({
      [`ui_strings_stem.p${en}.js`]: part({ [key]: { title: 'English' } }),
      [`lang/stem/arabic.p${ar}.js`]: part({ [key]: { title: 'العربية' } }),
    });
    let translated;
    s.window.__alloEnsureLangStemPack = tool => { translated = s.api.translatedTool(tool, 'arabic'); };
    await s.window.__alloEnsureStemStrings(request);
    expect(s.api.strings.stem[key].title).toBe('English');
    expect(s.englishFiles()).toEqual([`ui_strings_stem.p${en}.js`]);
    expect(await translated).toMatchObject({ loadedShards: [ar], stem: { [key]: { title: 'العربية' } } });
  });

  it.each([true, false])('tries the original shard when the new location lacks the requested tool (offline cache = %s)', async offline => {
    const p1 = part({ optics: { title: 'Original' } }), p3 = part({ weldlab: { title: 'Welding' } });
    const s = offline
      ? makeShardLoader({}, { ui_strings_stem_p1: p1, ui_strings_stem_p3: p3 })
      : makeShardLoader({ 'ui_strings_stem.p1.js': p1, 'ui_strings_stem.p3.js': p3 });
    await s.window.__alloEnsureStemStrings('optics');
    expect(s.api.strings.stem.optics.title).toBe('Original');
    expect(s.englishFiles()).toEqual(['ui_strings_stem.p3.js', 'ui_strings_stem.p1.js']);
  });

  it('refreshes a cached fallback from its own shard when the new location still lacks the tool', async () => {
    const s = makeShardLoader({
      'ui_strings_stem.p3.js': part({ weldlab: { title: 'Welding' } }),
      'ui_strings_stem.p1.js': part({ optics: { title: 'Updated optics' } }),
    }, { ui_strings_stem_p1: part({ optics: { title: 'Cached optics' } }) });
    await s.window.__alloEnsureStemStrings('optics');
    expect(s.api.strings.stem.optics.title).toBe('Updated optics');
    expect(s.englishFiles()).toEqual(['ui_strings_stem.p3.js', 'ui_strings_stem.p1.js']);
  });

  it.each(['optics', 'weldlab'])('keeps fresh %s labels when the other tool opens from a previous release', async first => {
    const s = makeShardLoader({
      'ui_strings_stem.p1.js': part({ weldlab: { title: 'New welding' } }),
      'ui_strings_stem.p3.js': part({ optics: { title: 'New optics' } }),
    }, {
      ui_strings_stem_p1: part({ optics: { title: 'Old optics' } }),
      ui_strings_stem_p3: part({ weldlab: { title: 'Old welding' } }),
    });
    await s.window.__alloEnsureStemStrings(first);
    await s.window.__alloEnsureStemStrings(first === 'optics' ? 'weldlab' : 'optics');
    expect(s.api.strings.stem.optics.title).toBe('New optics');
    expect(s.api.strings.stem.weldlab.title).toBe('New welding');
    expect(s.englishFiles().sort()).toEqual(['ui_strings_stem.p1.js', 'ui_strings_stem.p3.js']);
  });

  it.each([true, false])('falls back to the full catalog if only shared labels are available (new index = %s)', async updated => {
    const s = makeShardLoader({
      'ui_strings_stem.p1.js': part({ anatomy: { title: 'Anatomy' } }),
      'ui_strings_stem.p3.js': part({ volume: { title: 'Volume' } }),
      'ui_strings_stem.js': part({ optics: { title: 'Complete optics' } }),
    }, {
      ui_strings_core: JSON.stringify({ common: {}, stem: { optics: { hint: 'Shared hint' } } }),
    }, updated ? englishIndex : originalIndex);
    await s.api.cacheRead;
    await s.window.__alloEnsureStemStrings('optics');
    expect(s.api.strings.stem.optics).toMatchObject({ title: 'Complete optics', hint: 'Shared hint' });
    expect(s.englishFiles()).toEqual([
      ...(updated ? ['ui_strings_stem.p3.js'] : []), 'ui_strings_stem.p1.js', 'ui_strings_stem.js',
    ]);
  });
});

describe('strings loader', () => {
  it.each(['localhost', '127.0.0.1', '[::1]'])('keeps desktop labels, help and tools local on %s, even with missing files', async hostname => {
    const studios = JSON.stringify({ sel: { title: 'Local studio' } });
    const s = makeLoader({ idb: fakeIndexedDB(), files: {
      'ui_strings_boot.js': HTML, 'ui_strings_core.js': CORE,
      'ui_strings_studios.js': studios, 'ui_strings.js': FULL,
    } });
    s.window.location = new URL('http://' + hostname + ':3459/app/');
    s.window.__alloIsStudentLinkBoot = true;
    await s.api.refresh();
    await s.window.__alloEnsureStudioStrings();
    await s.window.__alloEnsureStemStrings();
    expect(s.api.strings.common.save).toBe('Save');
    expect(s.api.strings.sel.title).toBe('Local studio');
    expect(s.api.strings.stem.tool.name).toBe('Tool');
    expect(s.fetched).toEqual(['ui_strings_boot', 'ui_strings_core', 'help_strings', 'ui_strings_studios',
      'ui_strings_stem', 'ui_strings'].map(name => '/app/' + name + '.js?v=abc'));

    const urls = new Function('window', slice('function _alloBundledStringsBase()', 'const _alloStringsSources') +
      '\n' + LANG + '\nreturn [_alloLanguagePackUrls("arabic"), _alloLanguageStemShardIndexUrls(), _alloLanguageStemShardUrls("arabic", 9)];')(s.window);
    expect(urls).toEqual([['/app/lang/arabic.js'], ['/app/lang/stem/shard_index.json'], ['/app/lang/stem/arabic.p9.js']]);
  });

  it('ignores an external base for an offline-only copy and keeps a same-origin custom path', async () => {
    for (const [base, expected] of [['https://cdn.test/', './'], ['/student/content', '/student/content/']]) {
      const s = makeLoader({ idb: fakeIndexedDB(), files: {} });
      s.window.location = new URL('https://school.test/student/');
      s.window.__alloOfflineOnly = true;
      s.window.__alloCdnBase = base;
      await s.api.refresh();
      expect(s.fetched).toEqual(['ui_strings_boot', 'ui_strings_core', 'ui_strings', 'help_strings']
        .map(name => expected + name + '.js?v=abc'));
    }
  });
  it('boots from the core file and caches it under ui_strings_core, dropping the old full copy', async () => {
    const idb = fakeIndexedDB({ ui_strings: FULL });
    const s = makeLoader({ idb, files: { 'ui_strings_core.js': CORE, 'ui_strings.js': FULL } });
    await s.api.cacheRead;
    expect(s.api.strings.stem.tool.name, 'the old full cache still boots').toBe('Tool');
    await s.api.refresh();
    expect(idb.data.ui_strings_core).toBe(CORE);
    expect(idb.data.ui_strings).toBeUndefined();
    expect(s.api.strings.stem.tool.name, 'a core refresh never drops stem strings already shown').toBe('Tool');
  });
  it('an HTML page answered for a missing core file falls through to the full file', async () => {
    const idb = fakeIndexedDB({});
    const s = makeLoader({ idb, files: { 'ui_strings_core.js': HTML, 'ui_strings.js': FULL } });
    await s.api.cacheRead; await s.api.refresh();
    expect(s.api.strings.common.save).toBe('Save');
    expect(idb.data.ui_strings).toBe(FULL);
    expect(idb.data.ui_strings_core).toBeUndefined();
  });
  it('the STEM strings load once on demand and merge into the core', async () => {
    const idb = fakeIndexedDB({ ui_strings_core: CORE });
    const s = makeLoader({ idb, files: { 'ui_strings_core.js': CORE, 'ui_strings_stem.js': STEM } });
    await s.api.cacheRead; await s.api.refresh();
    expect(s.api.strings.stem.tool).toBeUndefined();
    expect(s.fetched.some(u => u.includes('ui_strings_stem'))).toBe(false);
    await Promise.all([s.window.__alloEnsureStemStrings(), s.window.__alloEnsureStemStrings()]);
    expect(s.api.strings.stem.tool.name).toBe('Tool');
    expect(s.api.strings.common.save).toBe('Save');
    expect(s.fetched.filter(u => u.includes('ui_strings_stem')).length).toBe(1);
    expect(idb.data.ui_strings_stem).toBe(STEM);
  });
  it('a later core refresh keeps the STEM strings', async () => {
    const idb = fakeIndexedDB({ ui_strings_core: CORE, ui_strings_stem: STEM });
    const CORE2 = JSON.stringify({ common: { save: 'Save work' }, stem: { hub: { title: 'Lab' } } });
    const s = makeLoader({ idb, files: { 'ui_strings_core.js': CORE2, 'ui_strings_stem.js': STEM } });
    await s.api.cacheRead;
    await s.window.__alloEnsureStemStrings();
    await s.api.refresh();
    expect(s.api.strings.common.save).toBe('Save work');
    expect(s.api.strings.stem.tool.name).toBe('Tool');
  });
  it('if the stem file is missing, the STEM strings come from the full file', async () => {
    const idb = fakeIndexedDB({ ui_strings_core: CORE });
    const s = makeLoader({ idb, files: { 'ui_strings_stem.js': HTML, 'ui_strings.js': FULL } });
    await s.api.cacheRead;
    await s.window.__alloEnsureStemStrings();
    expect(s.api.strings.stem.tool.name).toBe('Tool');
    expect(JSON.parse(idb.data.ui_strings_stem)).toEqual({ stem: JSON.parse(FULL).stem });
  });
  it('ships 12 size-balanced English STEM shards (all < 2 MB) that reassemble identically to ui_strings_stem.js and matches i18n_src/en/', () => {
    const fullStem = JSON.parse(readFileSync('ui_strings_stem.js', 'utf8')).stem;
    const index = JSON.parse(readFileSync('lang/stem/shard_index.json', 'utf8'));
    const merged = {};
    for (let i = 1; i <= 12; i++) {
      const raw = readFileSync(`ui_strings_stem.p${i}.js`, 'utf8');
      expect(Buffer.byteLength(raw), `ui_strings_stem.p${i}.js size`).toBeLessThan(2 * 1024 * 1024);
      for (const [key, subtree] of Object.entries(JSON.parse(raw).stem)) {
        expect(Object.hasOwn(merged, key), `duplicate English subtree: ${key}`).toBe(false);
        const expected = index.englishTools?.[key] ?? index.tools[key];
        if (expected !== undefined) expect(i, `English shard for ${key}`).toBe(expected);
        expect(JSON.stringify(subtree) === JSON.stringify(fullStem[key]), `English subtree bytes for ${key}`).toBe(true);
        merged[key] = subtree;
      }
    }
    expect(Object.keys(merged).sort()).toEqual(Object.keys(fullStem).sort());
    expect(isDeepStrictEqual(merged, fullStem)).toBe(true);
    const builder = require('../dev-tools/build_ui_strings.cjs');
    expect(builder.checkMode(process.cwd())).toBe(0);
  });
  it('does not prefetch studio strings merely because boot labels arrived during idle time', async () => {
    const boot = JSON.stringify({ common: { save: 'Save' } });
    const studios = JSON.stringify({ cmd: { label: 'Commands' } });
    const s = makeLoader({ idb: fakeIndexedDB(), files: { 'ui_strings_boot.js': boot, 'ui_strings_studios.js': studios } });
    let idle = 0;
    s.window.requestIdleCallback = () => { idle++; };
    await s.api.refresh();
    expect(idle).toBe(0);
    expect(s.fetched.some(u => u.includes('ui_strings_studios'))).toBe(false);
    expect(s.api.strings.cmd).toBeUndefined();
    await Promise.all([s.window.__alloEnsureStudioStrings(), s.window.__alloEnsureStudioStrings()]);
    expect(s.fetched.filter(u => u.includes('ui_strings_studios'))).toHaveLength(1);
    expect(s.api.strings.cmd.label).toBe('Commands');
  });
  it('reads cached studio strings when a returning workspace opens against an unavailable network', async () => {
    const boot = JSON.stringify({ common: { save: 'Save' } });
    const studios = JSON.stringify({ cmd: { label: 'Commands' } });
    const idb = fakeIndexedDB({ ui_strings_core: boot, ui_strings_studios: studios });
    const s = makeLoader({ idb, files: { 'ui_strings_boot.js': boot } });
    await s.api.cacheRead; await s.api.refresh();
    expect(s.api.strings.cmd).toBeUndefined();
    expect(await s.window.__alloEnsureStudioStrings()).toBe(true);
    expect(s.api.strings.cmd.label).toBe('Commands');
    expect(s.api.strings.common.save).toBe('Save');
    expect(idb.data.ui_strings_studios).toBe(studios);
  });
  it('retries studio strings on a later request after a failed cold load, sharing concurrent work', async () => {
    const files = {};
    const s = makeLoader({ idb: fakeIndexedDB(), files });
    const first = s.window.__alloEnsureStudioStrings();
    expect(s.window.__alloEnsureStudioStrings()).toBe(first);
    expect(await first).toBe(false);
    files['ui_strings_studios.js'] = JSON.stringify({ cmd: { label: 'Commands' } });
    const retry = s.window.__alloEnsureStudioStrings();
    expect(s.window.__alloEnsureStudioStrings()).toBe(retry);
    expect(await retry).toBe(true);
    expect(s.api.strings.cmd.label).toBe('Commands');
  });
  it.each([true, false])('keeps fresh full-core labels when cached studio strings arrive first = %s', async studioFirst => {
    const core = JSON.stringify({ common: { save: 'Save' }, cmd: { label: 'Current' } });
    const idb = fakeIndexedDB({ ui_strings_studios: JSON.stringify({ cmd: { label: 'Old', detail: 'Cached only' } }) });
    const s = makeLoader({ idb, files: { 'ui_strings_core.js': core } });
    if (studioFirst) await s.window.__alloEnsureStudioStrings();
    await s.api.refresh();
    if (!studioFirst) await s.window.__alloEnsureStudioStrings();
    expect(s.api.strings.cmd).toEqual({ label: 'Current', detail: 'Cached only' });
  });
  it('promotes verified studio strings ahead of an older complete cache without losing boot labels', async () => {
    const studios = JSON.stringify({ cmd: { label: 'Current' } });
    const idb = fakeIndexedDB({
      ui_strings_core: JSON.stringify({ common: { save: 'Save' }, cmd: { label: 'Old' } }),
      ui_strings_studios: studios,
    });
    const s = makeLoader({ idb, files: { 'ui_strings_studios.js': studios } });
    await s.api.cacheRead;
    expect(s.api.strings.cmd.label).toBe('Old');
    await s.window.__alloEnsureStudioStrings();
    expect(s.api.strings.cmd.label).toBe('Current');
    expect(s.api.strings.common.save).toBe('Save');
  });
  it.each([true, false])('keeps labels moved into boot across a studio cache upgrade (boot first = %s)', async bootFirst => {
    const boot = JSON.stringify({ common: { save: 'Save' }, lesson_plan: { title: 'Lesson Plan' } });
    const legacy = JSON.stringify({ cmd: { label: 'Commands' }, lesson_plan: { title: 'Old label' } });
    const current = JSON.stringify({ cmd: { label: 'Commands' } });
    for (const studios of [legacy, current]) {
      const idb = fakeIndexedDB({ ui_strings_core: boot, ui_strings_studios: legacy });
      const s = makeLoader({ idb, files: {
        'ui_strings_boot.js': boot, 'ui_strings_studios.js': studios,
        'ui_strings_stem.js': JSON.stringify({ stem: { tool: { name: 'Lab' } } }),
      } });
      await s.api.cacheRead;
      await s.window.__alloEnsureStemStrings();
      if (!bootFirst) await s.window.__alloEnsureStudioStrings();
      await s.api.refresh();
      if (bootFirst) await s.window.__alloEnsureStudioStrings();
      expect(s.api.strings.lesson_plan.title).toBe('Lesson Plan');
      expect(s.api.strings.cmd.label).toBe('Commands');
      expect(s.api.strings.stem.tool.name).toBe('Lab');
    }
  });
  it('ships compact ui_strings_boot.js (< 2 MB) + ui_strings_studios.js that merge losslessly to ui_strings_core.js and lazy-loads studios cleanly', async () => {
    const coreObj = JSON.parse(readFileSync('ui_strings_core.js', 'utf8'));
    const bootRaw = readFileSync('ui_strings_boot.js', 'utf8');
    const studiosRaw = readFileSync('ui_strings_studios.js', 'utf8');
    expect(Buffer.byteLength(bootRaw)).toBeLessThan(2 * 1024 * 1024);
    const boot = JSON.parse(bootRaw), studios = JSON.parse(studiosRaw);
    // The workspace shows these role-specific labels while the studio file is still loading.
    for (const label of [boot.lesson_plan?.title, boot.lesson_plan?.family_guide, boot.common?.study_guide]) {
      expect(label).toMatch(/\S/);
    }
    expect(studios.lesson_plan).toBeUndefined();
    const merged = { ...boot, ...studios };
    expect(Object.keys(merged).sort()).toEqual(Object.keys(coreObj).sort());
    const idb = fakeIndexedDB();
    const BOOT = JSON.stringify({ common: { save: 'Save' } });
    const STUDIOS = JSON.stringify({ sel: { title: 'SEL Hub' } });
    const s = makeLoader({ idb, files: { 'ui_strings_boot.js': BOOT, 'ui_strings_studios.js': STUDIOS, 'ui_strings_core.js': CORE } });
    s.window.__alloIsStudentLinkBoot = true;
    await s.api.refresh();
    expect(s.api.strings.common.save).toBe('Save');
    expect(s.api.strings.sel).toBeUndefined();
    expect(idb.data.ui_strings_core).toBe(BOOT);
    await s.window.__alloEnsureStudioStrings();
    expect(s.api.strings.sel.title).toBe('SEL Hub');
    expect(idb.data.ui_strings_studios).toBe(STUDIOS);
  });
});
