// Wave 96 verification (2026-12-03):
// - 17/17 curated 6-term Spanish + Arabic suggestedGlossary bundles in packets_word_starters.js
// - 1-click "Load list glossary (6 terms)" loader (#voc-load-starter-glossary) in packets-vocab.js
//   with both #f-starter selection and typed-word overlap fallback, Step 3 readiness readout, and HTML embed
// - Practice-only "Load reading glossary (6 terms)" loader (#mz-load-starter-glossary) in packets-maze.js
//   (strictly hidden in Check mode) + #supports-now glossary term count + Step 3 readiness readout
// - Glossary term, translation, accent-insensitive, and "glossary" keyword search in packets_starter_packs.js & packets-packs.html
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
  w.URL.createObjectURL = (blob) => {
    blobs.push(blob);
    return 'blob:w96-preview-' + blobs.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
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
  return { w, d: w.document, blobs };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 96 Task 1: 17/17 Word Starter Glossaries & Vocabulary 1-Click Loader', () => {
  it('provides 6-term ES+AR suggestedGlossary on all 17 starter word sets using words from each set', () => {
    const ctx = loadModules(['packets_word_starters.js']);
    const WS = ctx.AlloPacketWordStarters;
    const sets = WS.list();
    expect(sets).toHaveLength(17);
    for (const set of sets) {
      const wordSet = new Set(set.words.map((w) => String(typeof w === 'string' ? w : w.word).toLowerCase()));
      const g = set.suggestedGlossary;
      expect(g && typeof g === 'object', `${set.id} suggestedGlossary`).toBeTruthy();
      const terms = Object.keys(g);
      expect(terms, `${set.id} 6 glossary terms`).toHaveLength(6);
      for (const term of terms) {
        expect(wordSet.has(term.toLowerCase()), `${set.id}:${term} in starter words`).toBe(true);
        expect(typeof g[term].es === 'string' && g[term].es.trim().length > 0, `${set.id}:${term}:es`).toBe(true);
        expect(typeof g[term].ar === 'string' && g[term].ar.trim().length > 0, `${set.id}:${term}:ar`).toBe(true);
      }
    }
  });

  it('loads the selected starter glossary, updates readiness, and embeds it into the HTML', async () => {
    const voc = mountPage('packets-vocab.html', { useLocalFetch: true });
    await until(() => !voc.d.getElementById('step-1').hidden, 5000, 'vocab step 1 ready');

    // Select the Earth & Space starter list
    const sel = voc.d.getElementById('f-starter');
    sel.value = 'earth-space';
    sel.dispatchEvent(new voc.w.Event('change', { bubbles: true }));
    await until(
      () => /ready|found/i.test(voc.d.getElementById('words-line').textContent || '')
        && !/looking/i.test(voc.d.getElementById('words-line').textContent || ''),
      5000,
      'earth-space words finished checking'
    );

    // Advance to Step 2 then Step 3 (where #f-glossary and #voc-load-starter-glossary live)
    voc.d.getElementById('next-1').click();
    await until(() => !voc.d.getElementById('step-2').hidden, 4000, 'vocab step 2 visible');
    voc.d.getElementById('next-2').click();
    // Building and rebuilding the offline file both load the real local media.
    const buildWait = 20_000;
    await until(() => !voc.d.getElementById('summary').hidden, buildWait, 'vocab step 3 built');

    const loadBtn = voc.d.getElementById('voc-load-starter-glossary');
    const loadRow = voc.d.getElementById('voc-load-starter-glossary-row');
    expect(loadBtn && loadRow).toBeTruthy();
    expect(loadRow.hidden).toBe(false);
    expect(loadBtn.textContent).toBe('Load list glossary (6 terms)');

    const prevBlobs = voc.blobs.length;
    loadBtn.click();
    const glossVal = voc.d.getElementById('f-glossary').value;
    expect(glossVal).toContain('orbit | es:');
    expect(glossVal).toContain('ar:');

    // Wait for rebuild and verify readiness chip + built HTML embed
    await until(() => voc.blobs.length > prevBlobs, buildWait, 'vocab html rebuilt with glossary');
    const readiness = voc.d.querySelector('#step-3 [data-readiness-bar="1"]');
    expect(readiness && readiness.textContent).toContain('6 glossary terms');
    const html = await voc.blobs[voc.blobs.length - 1].text();
    expect(html).toContain('\u00f3rbita');
  }, 60_000);

  it('loads a matching glossary for typed words without a selected starter', async () => {
    const voc2 = mountPage('packets-vocab.html', { useLocalFetch: true });
    await until(() => !voc2.d.getElementById('step-1').hidden, 5000, 'vocab2 step 1 ready');
    const fWords2 = voc2.d.getElementById('f-words');
    fWords2.value = 'habitat\npredator\nprey\necosystem\nproducer';
    fWords2.dispatchEvent(new voc2.w.Event('input', { bubbles: true }));
    await until(
      () => /found in the word list/i.test(voc2.d.getElementById('words-line').textContent || '')
        && !/looking/i.test(voc2.d.getElementById('words-line').textContent || ''),
      5000,
      'life-science words checked'
    );
    voc2.d.getElementById('next-1').click();
    await until(() => !voc2.d.getElementById('step-2').hidden, 4000, 'vocab2 step 2 visible');
    voc2.d.getElementById('next-2').click();
    await until(() => !voc2.d.getElementById('summary').hidden, 5000, 'vocab2 step 3 built');
    const fbRow = voc2.d.getElementById('voc-load-starter-glossary-row');
    const fbBtn = voc2.d.getElementById('voc-load-starter-glossary');
    expect(fbRow && fbRow.hidden).toBe(false);
    fbBtn.click();
    expect(voc2.d.getElementById('f-glossary').value).toContain('habitat | es:');
  }, 20_000);
});

describe('Wave 96 Task 2: Practice-Only Maze Reading Glossary Loader & Supports Readout', () => {
  it('hides the reading glossary loader in Check mode, shows and loads 6 terms in Practice mode, updates #supports-now, and embeds into HTML', async () => {
    const mz = mountPage('packets-maze.html', { useLocalFetch: true });
    await until(() => !mz.d.getElementById('step-1').hidden, 5000, 'maze step 1 ready');

    // Default mode is Check ('probe'): move to Step 2 and confirm loader is strictly hidden
    mz.d.getElementById('next-1').click();
    await until(() => !mz.d.getElementById('step-2').hidden, 4000, 'maze step 2 visible');
    const rowInCheck = mz.d.getElementById('mz-load-starter-glossary-row');
    expect(rowInCheck && rowInCheck.hidden).toBe(true);

    // Go back to Step 1 and switch to Practice mode
    mz.d.getElementById('back-2').click();
    const practiceRadio = mz.d.querySelector('input[name="mode"][value="practice"]');
    practiceRadio.checked = true;
    practiceRadio.dispatchEvent(new mz.w.Event('change', { bubbles: true }));

    // Loader immediately becomes unhidden in Practice mode
    expect(mz.d.getElementById('mz-load-starter-glossary-row').hidden).toBe(false);
    const loadBtn = mz.d.getElementById('mz-load-starter-glossary');
    expect(loadBtn.textContent).toBe('Load reading glossary (6 terms)');

    mz.d.getElementById('next-1').click();
    await until(() => !mz.d.getElementById('step-2').hidden, 4000, 'maze step 2 practice visible');

    // Click to load the 6-term reading glossary
    loadBtn.click();
    const glossText = mz.d.getElementById('f-glossary').value;
    expect(glossText).toContain('Passage | es:pasaje');
    expect(glossText).toContain('Context | es:contexto');
    expect(mz.d.getElementById('supports-now').textContent).toContain('6 glossary terms');
    expect(mz.d.getElementById('supports-now').textContent).toContain('2 home languages');

    // Advance to Step 3 and confirm readiness bar + built HTML contain the glossary
    mz.d.getElementById('next-2').click();
    await until(() => mz.blobs.length > 0, 5000, 'maze html built');
    const readiness = mz.d.querySelector('[data-readiness-bar="1"]');
    expect(readiness && readiness.textContent).toContain('6 glossary terms');
    const html = await mz.blobs[mz.blobs.length - 1].text();
    expect(html).toContain('pasaje');
    expect(html).toContain('significado');

    // Switching back to Check mode hides the button again
    mz.d.getElementById('back-3').click();
    mz.d.getElementById('back-2').click();
    const checkRadio = mz.d.querySelector('input[name="mode"][value="probe"]');
    checkRadio.checked = true;
    checkRadio.dispatchEvent(new mz.w.Event('change', { bubbles: true }));
    expect(mz.d.getElementById('mz-load-starter-glossary-row').hidden).toBe(true);
  }, 20_000);
});

describe('Wave 96 Task 3: Glossary & Accent-Insensitive Search in Starter Pack Library', () => {
  it('matches glossary terms, translated words (accent-insensitive + Arabic), and keyword "glossary" via filterPacks and packets-packs.html UI', async () => {
    const ctx = loadModules(['packets_starter_packs.js']);
    const SP = ctx.AlloPacketStarterPacks;

    const allWithGloss = SP.PACKS.filter((p) => {
      const g = (p.buildConfig && p.buildConfig.bilingualGlossary) || (p.draft && p.draft.bilingualGlossary);
      return g && Object.keys(g).length > 0;
    });
    expect(allWithGloss.length).toBeGreaterThanOrEqual(15);

    const byKeyword = SP.filterPacks({ query: 'glossary' });
    expect(byKeyword.length).toBe(allWithGloss.length);

    expect(SP.filterPacks({ query: 'circuito' }).map((p) => p.id)).toContain('oer_playlist_stem_engineering_g58');
    expect(SP.filterPacks({ query: 'constitucion' }).map((p) => p.id)).toContain('oer_playlist_civics_g68');
    expect(SP.filterPacks({ query: 'Constituci\u00f3n' }).map((p) => p.id)).toContain('oer_playlist_civics_g68');
    expect(SP.filterPacks({ query: 'curriculum' }).map((p) => p.id)).toContain('oer_vocab_el_life_work_g912');
    expect(SP.filterPacks({ query: 'orbita' }).map((p) => p.id)).toContain('oer_read_along_seasons_g23');
    expect(SP.filterPacks({ query: 'solido' }).map((p) => p.id)).toContain('oer_multilingual_family_kit');
    expect(SP.filterPacks({ query: 'horario' }).map((p) => p.id)).toEqual(
      expect.arrayContaining(['oer_life_skills_transition', 'oer_vocab_el_school_g612', 'oer_playlist_community_indep_g912'])
    );
    expect(SP.filterPacks({ query: '\u0627\u0644\u062f\u0633\u062a\u0648\u0631' }).map((p) => p.id)).toContain('oer_playlist_civics_g68');

    // Live UI test on packets-packs.html
    const page = mountPage('packets-packs.html', { useLocalFetch: true });
    await until(() => !page.d.getElementById('library').hidden, 5000, 'packs library ready');

    const search = page.d.getElementById('f-search');
    search.value = 'constitucion';
    search.dispatchEvent(new page.w.Event('input', { bubbles: true }));
    expect(page.d.getElementById('packs-count').textContent).toContain('Showing 2 of 67'); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)

    search.value = 'glossary';
    search.dispatchEvent(new page.w.Event('input', { bubbles: true }));
    expect(page.d.getElementById('packs-count').textContent).toContain(`Showing ${allWithGloss.length} of 67`);
  });
});
