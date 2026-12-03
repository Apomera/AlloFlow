// Wave 92 verification (2026-12-03):
// - 100% workedExample coverage across all 12 Manipulatives starter sets (48/48 items) + Practice-only
//   "See worked example" toggle & example= round-trip on Fraction Bars, Number Line, and Balance Scale
// - 14/14 Bilingual Family Kit starter packs carry built-in 6-term glossaries; Vocab draft handoff
//   preserves & applies homeLanguages + bilingualGlossary through packets_handoff.js into packets-vocab.js
// - 100% Practice-mode hint coverage across all Choice, Sort & Write templates & Tiered Writing runtime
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
    return 'blob:w92-preview-' + blobs.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = opts.useLocalFetch ? localFetch : () => Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, json: () => Promise.resolve({}) });
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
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

describe('Wave 92 Task 1: 100% Worked Examples Across All 6 Visual Math Manipulatives', () => {
  it('populates workedExample on all 48 starter items, round-trips example=, and toggles Practice-only worked examples', () => {
    const ctx = loadModules(['packet_manipulative_builder.js']);
    const MN = ctx.AlloPacketManipulatives;

    expect(MN.STARTER_SETS).toHaveLength(12);
    let totalItems = 0;
    for (const st of MN.STARTER_SETS) {
      for (const it of st.items) {
        totalItems++;
        expect(typeof it.workedExample === 'string' && it.workedExample.trim().length > 0, `${st.id}:${it.id}`).toBe(true);
      }
      // Verify formatItemsText -> parseItemsText round-trip preserves workedExample
      const txt = MN.formatItemsText(st.activity, st.items);
      const parsed = MN.parseItemsText(st.activity, txt);
      expect(parsed).toHaveLength(st.items.length);
      parsed.forEach((p, idx) => {
        expect(p.workedExample, `${st.id}[${idx}] round-trip`).toBe(st.items[idx].workedExample);
      });
    }
    expect(totalItems).toBe(48);

    // Render Fraction Bars, Number Line, and Balance Scale in Practice vs Check mode
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openWindows.push(dom.window);
    const doc = dom.window.document;

    const checks = [
      ['manip_fraction_bars', MN.STARTER_SETS.find((s) => s.id === 'frac_compare_add_g5').items[0], 'data-fb-example-btn', 'data-fb-example'],
      ['manip_number_line', MN.STARTER_SETS.find((s) => s.id === 'nl_integers_fracs_g6').items[0], 'data-nl-example-btn', 'data-nl-example'],
      ['manip_balance_scale', MN.STARTER_SETS.find((s) => s.id === 'bal_two_step_g7').items[0], 'data-bal-example-btn', 'data-bal-example'],
    ];

    for (const [act, item, btnAttr, boxAttr] of checks) {
      const pCtx = makeAdapterCtx(doc, false);
      MN.ADAPTERS[act].render(item, pCtx);
      const btn = pCtx.root.querySelector(`[${btnAttr}]`);
      const box = pCtx.root.querySelector(`[${boxAttr}]`);
      expect(btn && box, `${act} practice example controls`).toBeTruthy();
      expect(box.hidden).toBe(true);
      btn.click();
      expect(box.hidden).toBe(false);
      expect(box.textContent).toContain(item.workedExample);
      expect(pCtx._supports).toContain('workedExample');

      // Strictly omitted in Check mode
      const cCtx = makeAdapterCtx(doc, true);
      MN.ADAPTERS[act].render(item, cCtx);
      expect(cCtx.root.querySelector(`[${btnAttr}]`), `${act} check mode must hide example`).toBeNull();
    }
  });
});

describe('Wave 92 Task 2: 14/14 Bilingual Glossaries & Vocabulary Draft Handoff', () => {
  it('equips all 14 Bilingual Family Kit packs with 6-term glossaries and hands off ES + glossary into packets-vocab.html', async () => {
    const ctx = loadModules(['packets_handoff.js', 'packets_starter_packs.js']);
    const SP = ctx.AlloPacketStarterPacks;
    const HO = ctx.AlloPacketHandoff;

    const biPacks = SP.filterPacks({ features: ['Bilingual Family Kit'] });
    expect(biPacks.length).toBeGreaterThanOrEqual(14);
    for (const p of biPacks) {
      const gloss = (p.buildConfig && p.buildConfig.bilingualGlossary) || (p.draft && p.draft.bilingualGlossary) || {};
      expect(Object.keys(gloss).length, `${p.id} glossary count`).toBeGreaterThanOrEqual(6);
    }

    // sanitizeDraft preserves homeLanguages + bilingualGlossary and strips unsafe keys
    const elDraft = SP.packById('oer_vocab_el_school_g612').draft;
    const dirty = Object.assign({}, elDraft, {
      bilingualGlossary: Object.assign({ __proto__: { es: 'bad' }, constructor: { es: 'bad' } }, elDraft.bilingualGlossary),
    });
    const clean = HO.sanitizeDraft(dirty);
    expect(clean.homeLanguages).toEqual(['es']);
    expect(Object.keys(clean.bilingualGlossary)).toHaveLength(6);
    expect(Object.prototype.hasOwnProperty.call(clean.bilingualGlossary, 'constructor')).toBe(false);

    // Starter Pack Library displays all glossary cues
    const packsPage = mountPage('packets-packs.html');
    expect(packsPage.d.querySelectorAll('[data-pack-glossary-cue]').length).toBe(biPacks.length);

    // End-to-end Vocab handoff applies homeLanguages: ['es'] + glossary into Step 3 readiness & built HTML
    const voc = mountPage('packets-vocab.html', {
      hash: '#import-draft',
      useLocalFetch: true,
      afterScript(src, win) {
        if (src === 'packets_handoff.js') {
          win.AlloPacketHandoff.takeDraft = () => Promise.resolve(clean);
        }
      },
    });
    await until(() => !voc.d.getElementById('summary').hidden, 6000, 'vocab draft built');
    const esBox = voc.d.querySelector('#bilingual-langs input[value="es"]');
    expect(esBox && esBox.checked).toBe(true);
    const bar = voc.d.querySelector('#step-3 [data-readiness-bar="1"]');
    expect(bar && bar.textContent).toContain('English + ES');
    expect(voc.blobs.length).toBeGreaterThan(0);
    const builtHtml = await voc.blobs[voc.blobs.length - 1].text();
    expect(builtHtml).toContain('"horario"');
    expect(builtHtml).toContain('"biblioteca"');
  });
});

describe('Wave 92 Task 3: 100% Practice Hint Coverage on Choice, Sort & Write Templates', () => {
  it('provides Practice-mode hints across every template & pathway and toggles them in Tiered Writing + Choice Board', () => {
    const ctx = loadModules(['packet_sort_write_adapters.js', 'packet_choice_builder.js']);
    const SW = ctx.AlloPacketSortWriteAdapters;
    const CH = ctx.AlloPacketChoice;

    for (const tpl of CH.templates()) {
      if (tpl.activity === 'choice_board') {
        for (const pw of tpl.item.pathways) {
          expect(typeof pw.data.hint === 'string' && pw.data.hint.trim().length > 0, `${tpl.id}:${pw.id} hint`).toBe(true);
        }
      } else {
        expect(typeof tpl.item.hint === 'string' && tpl.item.hint.trim().length > 0, `${tpl.id} hint`).toBe(true);
      }
    }

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openWindows.push(dom.window);
    const doc = dom.window.document;

    // Standalone Tiered Writing
    const twTpl = CH.templateById('ela_claim_evidence_write');
    const pCtx = makeAdapterCtx(doc, false);
    SW.ADAPTERS.tiered_writing.render(twTpl.item, pCtx);
    const twBtn = pCtx.root.querySelector('[data-tw-hint-btn]');
    const twBox = pCtx.root.querySelector('[data-tw-hint]');
    expect(twBtn && twBox).toBeTruthy();
    expect(twBox.hidden).toBe(true);
    twBtn.click();
    expect(twBox.hidden).toBe(false);
    expect(twBox.textContent).toBe(twTpl.item.hint);
    expect(pCtx._supports).toContain('hint');

    // Standalone Check mode omits hint
    const cCtx = makeAdapterCtx(doc, true);
    SW.ADAPTERS.tiered_writing.render(twTpl.item, cCtx);
    expect(cCtx.root.querySelector('[data-tw-hint-btn]')).toBeNull();

    // Choice Board -> Writing pathway shows Practice hint via appendSubHint
    const cbTpl = CH.templateById('sci_ecosystems_choice');
    const cbCtx = makeAdapterCtx(doc, false);
    SW.ADAPTERS.choice_board.render(cbTpl.item, cbCtx);
    const writePick = [...cbCtx.root.querySelectorAll('[data-cb-pick]')].find((b) => /Explain Energy Flow/i.test(b.textContent || ''));
    expect(writePick).toBeTruthy();
    writePick.click();
    const cbHintBtn = cbCtx.root.querySelector('[data-cb-hint-btn]');
    const cbHintBox = cbCtx.root.querySelector('[data-cb-hint]');
    expect(cbHintBtn && cbHintBox).toBeTruthy();
    cbHintBtn.click();
    expect(cbHintBox.hidden).toBe(false);
    expect(cbHintBox.textContent).toContain('sunlight -> producers');
  });
});
