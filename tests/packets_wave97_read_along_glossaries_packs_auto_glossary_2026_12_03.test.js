// Wave 97 verification (2026-12-03):
// - 8/8 curated 6-term ES+AR suggestedGlossary bundles on Read-Along starter passages + 1-click
//   #ra-load-starter-glossary loader with keyword-overlap fallback & readBack() restore
// - Classroom UDL Home Language -> automatic starter glossary injection across Starter Packs
//   (respecting requested language only, never leaking into English-only or French builds or Check-mode Maze,
//   and supplementing missing languages onto existing Bilingual Family Kits)
// - In-place Bilingual Family Kit enrichment on oer_manip_fractions_g45, oer_stem_plant_growth_g35,
//   and oer_sel_calm_reset (18 Bilingual Family Kit packs, still 64 total packs)
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(process.cwd());
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const openWindows = [];

function loadModules(files) {
  const ctx = vm.createContext({
    console,
    TextEncoder,
    TextDecoder,
    URL,
    Blob,
    crypto: webcrypto,
    btoa,
    atob,
    setTimeout,
    clearTimeout,
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;
  ctx.self = ctx;
  for (const f of files) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  return ctx;
}

function until(pred, ms = 6000, label = 'condition') {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function tick() {
      if (pred()) return resolve(true);
      if (Date.now() - start > ms) return reject(new Error('timeout waiting for ' + label));
      setTimeout(tick, 15);
    })();
  });
}

function localFetch(url) {
  const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.?\//, '').split('?')[0].split('#')[0];
  const full = path.join(ROOT, rel);
  if (rel && fs.existsSync(full) && fs.statSync(full).isFile()) {
    const buf = fs.readFileSync(full);
    const txt = buf.toString('utf8');
    return Promise.resolve({
      ok: true,
      status: 200,
      headers: { get: () => null },
      text: () => Promise.resolve(txt),
      json: () => Promise.resolve(JSON.parse(txt)),
      arrayBuffer: () => Promise.resolve(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)),
    });
  }
  return Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://alloflow.example/${htmlFile}${opts.hash || ''}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  openWindows.push(w);
  const blobs = [];
  const downloads = [];
  w.URL.createObjectURL = (blob) => {
    blobs.push(blob);
    return 'blob:w97-' + blobs.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    const idx = parseInt(String(this.href || '').replace(/^blob:w97-/, ''), 10) - 1;
    downloads.push({ download: this.download, href: this.href, blob: blobs[idx] || null });
  };
  w.fetch = opts.useLocalFetch ? localFetch : () => Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, json: () => Promise.resolve({}) });
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  if (opts.storage) {
    for (const [k, v] of Object.entries(opts.storage)) w.localStorage.setItem(k, v);
  }
  for (const s of scripts) {
    if (!s || /^https?:/.test(s)) continue;
    vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document, blobs, downloads };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 97 Task 1: Read-Along 8/8 Starter Glossaries & 1-Click Loader', () => {
  it('provides 6-term ES+AR glossaries on all 8 starter passages, loads in 1 click, falls back on keyword overlap, and restores via readBack()', async () => {
    const ra = mountPage('packets-read-along.html', { useLocalFetch: true });
    const starters = ra.w.AlloPacketReadAlongPage.starterPassages();
    expect(starters).toHaveLength(8);
    for (const st of starters) {
      const g = st.suggestedGlossary;
      expect(g && typeof g === 'object', `${st.id} suggestedGlossary`).toBeTruthy();
      const keys = Object.keys(g);
      expect(keys, `${st.id} 6 glossary terms`).toHaveLength(6);
      for (const k of keys) {
        expect(typeof g[k].es === 'string' && g[k].es.trim().length > 0, `${st.id}:${k}:es`).toBe(true);
        expect(typeof g[k].ar === 'string' && g[k].ar.trim().length > 0, `${st.id}:${k}:ar`).toBe(true);
      }
    }

    // Initially empty passage -> starter glossary loader row is hidden
    const row = ra.d.getElementById('ra-load-starter-glossary-row');
    const btn = ra.d.getElementById('ra-load-starter-glossary');
    expect(row && btn).toBeTruthy();
    expect(row.hidden).toBe(true);

    // Select a starter passage -> loader becomes visible with 6-term label
    const sel = ra.d.getElementById('f-starter-passage');
    sel.value = 'ra_g68_ocean_vents';
    sel.dispatchEvent(new ra.w.Event('change', { bubbles: true }));
    expect(row.hidden).toBe(false);
    expect(btn.textContent).toBe('Load passage glossary (6 terms)');

    // Click to load 6-term ES+AR glossary and build
    btn.click();
    expect(ra.d.getElementById('f-glossary').value).toContain('photosynthesis | es:fotos\u00edntesis');
    expect(ra.d.getElementById('f-glossary').value).toContain('ar:\u0627\u0644\u0628\u0646\u0627\u0621 \u0627\u0644\u0636\u0648\u0626\u064a');

    await until(() => ra.w.AlloPacketReadAlongPage.state.baseHtml && ra.w.AlloPacketReadAlongPage.state.baseHtml.includes('fotos\u00edntesis'), 5000, 'read-along html rebuilt with glossary');
    const builtHtml = ra.w.AlloPacketReadAlongPage.state.baseHtml;
    expect(builtHtml).toContain('\u0627\u0644\u0628\u0646\u0627\u0621 \u0627\u0644\u0636\u0648\u0626\u064a');

    // Reopen / readBack restores all 6 terms cleanly
    const parts = ra.w.AlloPacketVerify.readParts(builtHtml);
    const back = ra.w.AlloPacketReadAlong.readBack(parts);
    expect(back.ok).toBe(true);
    expect(Object.keys(back.bilingualGlossary || {})).toHaveLength(6);
    expect(back.bilingualGlossary.photosynthesis.es).toBe('fotos\u00edntesis');

    // Keyword-overlap fallback for teacher-typed passage about rain clouds (250ms input debounce)
    const ta = ra.d.getElementById('f-text');
    ta.value = 'Warm sunlight causes evaporation as water vapor rises to form rain clouds.';
    ta.dispatchEvent(new ra.w.Event('input', { bubbles: true }));
    await until(() => {
      const g = ra.d.getElementById('ra-load-starter-glossary');
      return !row.hidden && g && g.textContent === 'Load passage glossary (6 terms)';
    }, 2000, 'fallback button visible');
    btn.click();
    await until(() => /evaporation \| es:evaporaci\u00f3n/.test(ra.d.getElementById('f-glossary').value), 2000, 'fallback rain clouds glossary loaded');

    // Unrelated passage hides the starter glossary button cleanly after 250ms debounce
    ta.value = 'A brisk breeze rattled the wooden shutters along the quiet porch.';
    ta.dispatchEvent(new ra.w.Event('input', { bubbles: true }));
    await until(() => row.hidden === true, 2000, 'unrelated passage hides glossary loader');
    expect(row.hidden).toBe(true);
  });
});

describe('Wave 97 Task 2: Classroom UDL Language -> Auto Starter Glossary Injection', () => {
  it('injects matching starter glossary terms only for requested languages, respects Check-mode Maze omission, and supplements Bilingual Family Kits', async () => {
    const page = mountPage('packets-packs.html', { useLocalFetch: true });
    await until(() => !page.d.getElementById('library').hidden, 5000, 'packs library ready');

    const VERIFY = loadModules(['packets_verify_core.js']).AlloPacketVerify;
    const setLang = (code) => {
      const sel = page.d.getElementById('f-packs-lang');
      sel.value = code;
      sel.dispatchEvent(new page.w.Event('change', { bubbles: true }));
    };

    // 1. Default English-only build of oer_stem_circuits_g46 stays pure English (zero glossary noise)
    page.d.querySelector('[data-pack-download="oer_stem_circuits_g46"]').click();
    const enHtml = await page.downloads[page.downloads.length - 1].blob.text();
    expect(enHtml).not.toContain('Circuito');
    expect(enHtml).not.toContain('\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629');

    // 2. Classroom UDL Default = Arabic (ar) -> automatically injects Arabic circuit glossary (and zero Spanish!)
    setLang('ar');
    page.d.querySelector('[data-pack-download="oer_stem_circuits_g46"]').click();
    const arHtml = await page.downloads[page.downloads.length - 1].blob.text();
    expect(arHtml).toContain('\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629');
    expect(arHtml).not.toContain('Circuito');
    expect((await VERIFY.verifyPacket(arHtml)).result).toBe('closed');

    // 3. Classroom UDL Default = Arabic (ar) on Spanish Bilingual Family Kit (oer_manip_fractions_g45)
    //    keeps Spanish terms AND supplements Arabic terms!
    page.d.querySelector('[data-pack-download="oer_manip_fractions_g45"]').click();
    const biSuppHtml = await page.downloads[page.downloads.length - 1].blob.text();
    expect(biSuppHtml).toContain('Fracci\u00f3n');
    expect(biSuppHtml).toContain('\u0643\u0633\u0631');
    expect((await VERIFY.verifyPacket(biSuppHtml)).result).toBe('closed');

    // 4. Classroom UDL Default = French (fr) -> zero Spanish/Arabic leaked into French build
    setLang('fr');
    page.d.querySelector('[data-pack-download="oer_stem_circuits_g46"]').click();
    const frHtml = await page.downloads[page.downloads.length - 1].blob.text();
    expect(frHtml).not.toContain('Circuito');
    expect(frHtml).not.toContain('\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629');

    // 5. Maze Check mode strictly omits auto-glossary while Maze Practice mode injects it when Spanish is chosen
    const SP = page.w.AlloPacketStarterPacks;
    const mazePack = SP.PACKS.find((p) => p.buildKind === 'maze' && p.directDownload);
    expect(mazePack).toBeTruthy();
    const probeCopy = JSON.parse(JSON.stringify(mazePack));
    probeCopy.buildConfig.mode = 'probe';
    probeCopy.buildConfig.homeLanguages = ['es'];
    const probeBuilt = SP.buildPackFile(probeCopy);
    expect(probeBuilt.html).not.toContain('pasaje');

    const pracCopy = JSON.parse(JSON.stringify(mazePack));
    pracCopy.buildConfig.mode = 'practice';
    pracCopy.buildConfig.homeLanguages = ['es'];
    const pracBuilt = SP.buildPackFile(pracCopy);
    expect(pracBuilt.html).toContain('pasaje');
    expect((await VERIFY.verifyPacket(pracBuilt.html)).result).toBe('closed');
  });
});

describe('Wave 97 Task 3: In-Place Bilingual Family Kit Coverage Across All Maker Categories (Still 64 Packs)', () => {
  it('enriches oer_manip_fractions_g45, oer_stem_plant_growth_g35, and oer_sel_calm_reset in place with searchable Spanish glossaries and closed builds', async () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_station_bilingual.js',
      'packets_verify_core.js',
      'packet_manipulative_builder.js',
      'packet_stem_lab_builder.js',
      'packet_sel_builder.js',
      'packets_starter_packs.js',
    ]);
    const SP = ctx.AlloPacketStarterPacks;
    const VERIFY = ctx.AlloPacketVerify;

    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const biPacks = SP.filterPacks({ features: ['Bilingual Family Kit'] });
    expect(biPacks.length).toBeGreaterThanOrEqual(18);

    const targets = [
      ['oer_manip_fractions_g45', 'fraccion', 'Fracci\u00f3n'],
      ['oer_stem_plant_growth_g35', 'mediana', 'Mediana'],
      ['oer_sel_calm_reset', 'respirar', 'Respirar'],
    ];

    for (const [id, query, expectedTerm] of targets) {
      const p = SP.packById(id);
      expect(p.features, `${id} feature tag`).toContain('Bilingual Family Kit');
      expect(p.buildConfig.homeLanguages, `${id} homeLanguages`).toEqual(['es']);
      expect(Object.keys(p.buildConfig.bilingualGlossary || {}), `${id} 6 terms`).toHaveLength(6);
      expect(SP.filterPacks({ query }).map((x) => x.id), `search "${query}"`).toContain(id);

      const built = SP.buildPackFile(p);
      expect(built.html, `${id} embeds ${expectedTerm}`).toContain(expectedTerm);
      const verdict = await VERIFY.verifyPacket(built.html);
      expect(verdict.result, `${id} verifyPacket closed`).toBe('closed');
    }
  });
});
