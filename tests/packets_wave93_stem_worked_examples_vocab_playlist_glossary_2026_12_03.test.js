// Wave 93 verification (2026-12-03):
// - 100% workedExample coverage across all 8 STEM Lab starters (26 main + 8 stretch = 34 items),
//   Practice-only "See worked example" toggles across all 4 STEM Lab adapters, Check-mode omission,
//   and example= round-trip in packets-stem-lab.js
// - Editable bilingual glossary UI (#f-glossary + mountGlossaryEditor), localStorage persistence,
//   Step 3 readiness readout, and readBack() restore in packets-vocab.html / packets-vocab.js / packet_vocab_builder.js
// - 7/7 curated Starter Unit Arc 6-term bilingual glossaries, arc glossary cues, and 1-click
//   "Load unit glossary" button in packet_playlist_builder.js / packets-playlist.js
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

function until(pred, ms = 5000, label = 'condition') {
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

function makeAdapterCtx(doc, checkMode) {
  const root = doc.createElement('div');
  doc.body.appendChild(root);
  const supports = [];
  const el = (tag, attrs, children) => {
    const node = doc.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'text') node.textContent = v;
        else if (k === 'class') node.className = v;
        else if (k === 'hidden') node.hidden = !!v;
        else if (k === 'on' && v) {
          for (const [ev, fn] of Object.entries(v)) node.addEventListener(ev, fn);
        } else if (v != null) node.setAttribute(k, String(v));
      }
    }
    (children || []).forEach((ch) => { if (ch) node.appendChild(ch); });
    return node;
  };
  return {
    root,
    check: !!checkMode,
    L: {},
    el,
    fmt: (s) => s,
    announce: () => {},
    feedback: () => {},
    support: (name) => supports.push(name),
    isDone: () => false,
    answer: () => 'correct',
    _supports: supports,
  };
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
    return 'blob:w93-preview-' + blobs.length;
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
    if (opts.afterScript) opts.afterScript(s, w);
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document, blobs };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 93 Task 1: 100% Worked Examples Across All 8 STEM Lab Starters & 4 Adapters', () => {
  it('populates workedExample on all 34 starter items, toggles Practice-only examples, omits in Check mode, and round-trips example= in maker', async () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_verify_core.js',
      'packet_stem_lab_builder.js',
    ]);
    const ST = ctx.AlloPacketStemLab;
    const loader = ctx.AlloWordSoundsTakeHome;
    const verify = ctx.AlloPacketVerify;

    const allStarters = ST.starters();
    // 2026-12-28 (Wave 25): 14 starters (8 original + 6 Bio/Earth/AI starters, each with 3 main + 1 stretch item).
    expect(allStarters).toHaveLength(14);
    let mainCount = 0;
    let stretchCount = 0;
    for (const st of allStarters) {
      for (const it of st.items) {
        mainCount++;
        expect(typeof it.workedExample === 'string' && it.workedExample.trim().length > 0, `${st.id}:${it.id}`).toBe(true);
      }
      for (const si of st.stretchItems || []) {
        stretchCount++;
        expect(typeof si.workedExample === 'string' && si.workedExample.trim().length > 0, `${st.id}:stretch:${si.id}`).toBe(true);
      }
    }
    expect(mainCount).toBe(44);
    expect(stretchCount).toBe(14);

    // Practice vs Check adapter rendering across all 4 STEM Lab activities
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openWindows.push(dom.window);
    const doc = dom.window.document;

    const checks = [
      ['stem_circuit', ST.starterById('circuit_series_basics').items[1], 'data-cir-example-btn', 'data-cir-example'],
      ['stem_data_explorer', ST.lessonFromStemLab(ST.starterById('data_plant_growth')).blocks[0].items[0], 'data-dat-example-btn', 'data-dat-example'],
      ['stem_geometry_grid', ST.starterById('geom_area_perimeter').items[1], 'data-geo-example-btn', 'data-geo-example'],
      ['stem_forces_lever', ST.starterById('forces_simple_machines').items[0], 'data-frc-example-btn', 'data-frc-example'],
    ];

    for (const [act, item, btnAttr, boxAttr] of checks) {
      const pCtx = makeAdapterCtx(doc, false);
      ST.ADAPTERS[act].render(item, pCtx);
      const btn = pCtx.root.querySelector(`[${btnAttr}]`);
      const box = pCtx.root.querySelector(`[${boxAttr}]`);
      expect(btn && box, `${act} practice example controls`).toBeTruthy();
      expect(box.hidden).toBe(true);
      btn.click();
      expect(box.hidden).toBe(false);
      expect(box.textContent).toBe(item.workedExample);
      expect(pCtx._supports).toContain('workedExample');

      // Check mode strictly omits workedExample
      const cCtx = makeAdapterCtx(doc, true);
      ST.ADAPTERS[act].render(item, cCtx);
      expect(cCtx.root.querySelector(`[${btnAttr}]`), `${act} check mode must hide example`).toBeNull();
      const prepped = ST.ADAPTERS[act].prepare(item);
      expect(prepped.item && prepped.item.workedExample).toBeUndefined();
    }

    // Check mode sealed packet stays closed and leaks no workedExample
    const chkBuilt = ST.buildStemLabPacket({
      loader,
      activity: 'stem_circuit',
      mode: 'probe',
      items: ST.starterById('circuit_series_basics').items,
    });
    expect(verify.verifyPacket(chkBuilt.html).result).toBe('closed');
    expect(chkBuilt.html).not.toContain('R_total = R1 + R2');

    // Maker page formats example= across all 4 STEM domains and preserves custom example= on build
    const page = mountPage('packets-stem-lab.html');
    page.d.getElementById('next-1').click();
    expect(page.d.getElementById('f-cir-qs').value).toContain('example=');

    page.d.getElementById('back-2').click();
    page.d.querySelector('[data-starter-id="data_plant_growth"]').click();
    page.d.getElementById('next-1').click();
    expect(page.d.getElementById('f-dat-qs').value).toContain('example=');

    page.d.getElementById('back-2').click();
    page.d.querySelector('[data-starter-id="geom_area_perimeter"]').click();
    page.d.getElementById('next-1').click();
    expect(page.d.getElementById('f-geo-qs').value).toContain('example=');

    page.d.getElementById('back-2').click();
    page.d.querySelector('[data-starter-id="forces_simple_machines"]').click();
    page.d.getElementById('next-1').click();
    const frcTa = page.d.getElementById('f-frc-qs');
    expect(frcTa.value).toContain('example=');
    // Custom edited example= survives into Step 3 built HTML
    frcTa.value = frcTa.value.replace(/example=[^\n]+/, 'example=Wave93 custom lever walkthrough');
    frcTa.dispatchEvent(new page.w.Event('input', { bubbles: true }));
    page.d.getElementById('next-2').click();
    await until(() => page.blobs.length > 0, 3000, 'stem lab built');
    const builtHtml = await page.blobs[page.blobs.length - 1].text();
    expect(builtHtml).toContain('Wave93 custom lever walkthrough');
  });
});

describe('Wave 93 Task 2: Editable Bilingual Glossary UI, Persistence & Reopen on Vocabulary Maker', () => {
  it('mounts glossary card editor in packets-vocab.html, persists edits, embeds in HTML, and restores via readBack()', async () => {
    const voc = mountPage('packets-vocab.html', { useLocalFetch: true });
    const fWords = voc.d.getElementById('f-words');
    fWords.value = 'habitat\npredator\nprey\ncamouflage';
    fWords.dispatchEvent(new voc.w.Event('input', { bubbles: true }));
    await until(() => /found in the word list/i.test(voc.d.getElementById('words-line').textContent || ''), 5000, 'vocab bank ready');

    voc.d.getElementById('next-1').click();
    await until(() => !voc.d.getElementById('step-2').hidden, 3000, 'vocab step 2');
    voc.d.getElementById('next-2').click();
    await until(() => !voc.d.getElementById('summary').hidden, 5000, 'vocab step 3 built');

    const glossTa = voc.d.getElementById('f-glossary');
    expect(glossTa).toBeTruthy();
    expect(glossTa._alloPipeEditor).toBeTruthy();

    // Teacher types custom Spanish + Arabic glossary entries
    const prevBlobs = voc.blobs.length;
    glossTa.value = 'habitat | es:h\u00e1bitat | ar:\u0645\u0648\u0637\u0646\nprey | es:presa';
    glossTa.dispatchEvent(new voc.w.Event('input', { bubbles: true }));
    await until(() => voc.blobs.length > prevBlobs, 4000, 'vocab rebuilt with glossary');

    // Persisted in localStorage
    const savedStore = JSON.parse(voc.w.localStorage.getItem('alloflow-packets-vocab/1'));
    expect(savedStore.bilingualGlossary).toEqual({
      habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
      prey: { es: 'presa' },
    });

    // Readiness bar displays glossary term count & languages
    const bar = voc.d.querySelector('#step-3 [data-readiness-bar="1"]');
    expect(bar && bar.textContent).toContain('2 glossary terms');
    expect(bar && bar.textContent).toContain('ES');
    expect(bar && bar.textContent).toContain('AR');

    // Built HTML embeds glossary AND readBack() restores it cleanly
    const builtHtml = await voc.blobs[voc.blobs.length - 1].text();
    expect(builtHtml).toContain('h\\u00e1bitat'.replace('\\u00e1', '\u00e1'));
    expect(builtHtml).toContain('"presa"');

    const parts = voc.w.AlloPacketVerify.readParts(builtHtml);
    const back = voc.w.AlloPacketVocab.readBack(parts);
    expect(back.ok).toBe(true);
    expect(back.bilingualGlossary).toEqual({
      habitat: { es: 'h\u00e1bitat', ar: '\u0645\u0648\u0637\u0646' },
      prey: { es: 'presa' },
    });
  });
});

describe('Wave 93 Task 3: 7/7 Starter Unit Arc Glossaries & 1-Click Loader in Unit Playlists', () => {
  it('provides 6-term ES+AR glossaries on all 7 Starter Unit Arcs and loads them in 1 click on packets-playlist.html', async () => {
    const ctx = loadModules([
      'packets_station_bilingual.js',
      'packet_playlist_builder.js',
    ]);
    const PL = ctx.AlloPacketPlaylist;
    // 2026-12-14: 12 arcs since 311a3ff572 added five K-8 Direct Instruction arcs (count pinned by
    // packets_wave14_playlist_packs_2026_11_24.test.js). The Wave 93 seven keep their 6-term glossaries; each DI arc
    // ships a 4-term ES+AR one (see packets_di_flow_breadth_all_2026_12_13.test.js). Every arc still has a glossary.
    expect(PL.STARTER_ARCS).toHaveLength(12);
    const isDiArc = (arc) => /_di_(?:g\d+|k\d)$/.test(arc.id);
    expect(PL.STARTER_ARCS.filter(isDiArc).map((arc) => arc.id)).toEqual([
      'arc_math_cra_di_g35', 'arc_lit_comp_di_g46', 'arc_foundations_di_k2', 'arc_stem_life_di_g58', 'arc_algebra_integers_di_g68',
    ]);
    for (const arc of PL.STARTER_ARCS) {
      const sg = arc.suggestedGlossary || {};
      const keys = Object.keys(sg);
      expect(keys.length, `${arc.id} suggestedGlossary`).toBe(isDiArc(arc) ? 4 : 6);
      for (const k of keys) {
        expect(typeof sg[k].es === 'string' && sg[k].es.trim().length > 0, `${arc.id}:${k}:es`).toBe(true);
        expect(typeof sg[k].ar === 'string' && sg[k].ar.trim().length > 0, `${arc.id}:${k}:ar`).toBe(true);
      }
    }

    const page = mountPage('packets-playlist.html');
    // Step 1 shows glossary cues on all rendered Starter Unit Arc cards (STARTER_ARCS + MATH_STARTER_ARCS)
    const renderedArcs = typeof PL.allStarterArcs === 'function' ? PL.allStarterArcs() : PL.STARTER_ARCS;
    const cues = page.d.querySelectorAll('[data-arc-glossary-cue]');
    expect([...cues].map((cue) => cue.getAttribute('data-arc-glossary-cue'))).toEqual(
      renderedArcs.map((arc) => String(Object.keys(arc.suggestedGlossary).length)),
    );

    // Select Circuits, Levers & Angles arc -> Step 2
    page.d.querySelector('[data-arc-id="arc_stem_engineering_g58"]').click();
    page.d.getElementById('next-1').click();
    const loadBtn = page.d.getElementById('pl-load-arc-glossary');
    expect(loadBtn).toBeTruthy();
    expect(loadBtn.textContent).toBe('Load unit glossary (6 terms)');

    // Check Spanish first -> clicking Load unit glossary filters cleanly to Spanish only
    const esCb = page.d.querySelector('#bilingual-langs input[value="es"]');
    esCb.checked = true;
    esCb.dispatchEvent(new page.w.Event('change', { bubbles: true }));
    loadBtn.click();
    expect(page.d.getElementById('f-glossary').value).toContain('Circuit | es:Circuito');
    expect(page.d.getElementById('f-glossary').value).not.toContain('ar:');
    expect(page.d.getElementById('supports-now').textContent).toContain('6 glossary terms');

    // Uncheck Spanish -> clicking Load unit glossary loads both ES + AR and checks both pills
    esCb.checked = false;
    esCb.dispatchEvent(new page.w.Event('change', { bubbles: true }));
    loadBtn.click();
    expect(page.d.getElementById('f-glossary').value).toContain('ar:');
    expect(page.d.querySelector('#bilingual-langs input[value="es"]').checked).toBe(true);
    expect(page.d.querySelector('#bilingual-langs input[value="ar"]').checked).toBe(true);

    // Build Playlist HTML and verify closed verdict + embedded unit glossary
    page.d.getElementById('next-2').click();
    await until(() => page.blobs.length > 0, 4000, 'playlist built');
    const html = await page.blobs[page.blobs.length - 1].text();
    expect(page.w.AlloPacketVerify.verifyPacket(html).result).toBe('closed');
    expect(html).toContain('"Circuito"');
    expect(html).toContain('"Interruptor"');
  });
});
