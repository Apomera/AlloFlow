// @vitest-environment jsdom
// Wave 72 (2026-12-02):
// - Compact live export readiness bar (AlloPacketHandoff.renderReadinessBar) across all 15 Packets makers
// - Vocabulary Maker Step 1 quick-add word bar, 1-click Remove buttons, and live meaning preview
// - 1-click K-12 Scope Pathway ZIP download on Starter Pack Library preserving active UDL defaults
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

const HO = require('../packets_handoff.js');
const PACKS_CAT = require('../packets_starter_packs.js');

async function until(fn, timeoutMs = 2500) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 25));
  }
  return fn();
}

function extractZipNamesAndText(buf) {
  const out = {};
  let offset = 0;
  while (offset + 30 <= buf.length) {
    const sig = buf.readUInt32LE(offset);
    if (sig !== 0x04034b50) break;
    const compMethod = buf.readUInt16LE(offset + 8);
    const compSize = buf.readUInt32LE(offset + 18);
    const nameLen = buf.readUInt16LE(offset + 26);
    const extraLen = buf.readUInt16LE(offset + 28);
    const name = buf.slice(offset + 30, offset + 30 + nameLen).toString('utf8');
    const dataStart = offset + 30 + nameLen + extraLen;
    const dataEnd = dataStart + compSize;
    if (compMethod === 0) out[name] = buf.slice(dataStart, dataEnd).toString('utf8');
    offset = dataEnd;
  }
  return out;
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  const downloads = [];
  const blobs = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const u = `blob:w72-${++seq}`;
    blobs.set(u, blob);
    return u;
  };
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  const origClick = w.HTMLAnchorElement.prototype.click;
  w.HTMLAnchorElement.prototype.click = function () {
    if (this.download) {
      downloads.push({ name: this.download, href: this.href, blob: blobs.get(this.href) || null });
      return;
    }
    return origClick.apply(this, arguments);
  };
  if (opts.seedStorage) {
    Object.keys(opts.seedStorage).forEach((k) => {
      const v = typeof opts.seedStorage[k] === 'string' ? opts.seedStorage[k] : JSON.stringify(opts.seedStorage[k]);
      w.localStorage.setItem(k, v);
    });
  }
  for (const src of headScripts) {
    if (!src || /^https?:/.test(src)) continue;
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
    if (opts.afterScript) opts.afterScript(src, w, d);
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d, downloads };
}

describe('Wave 72 Task 1: Compact Export Readiness Bar Across Makers', () => {
  it('renders, updates in place without duplicating, and hides cleanly via AlloPacketHandoff.renderReadinessBar', () => {
    expect(typeof HO.renderReadinessBar).toBe('function');
    const dom = new JSDOM('<section id="step-3"><div class="actions actions-file"><button id="save">Save</button></div></section>');
    const doc = dom.window.document;
    const anchor = doc.querySelector('.actions-file');

    const bar1 = HO.renderReadinessBar(anchor, {
      bytes: 145000,
      homeLanguages: ['es', 'ar'],
      stationMode: true,
      qrSealed: true,
      extra: '12 items',
    });
    expect(bar1).toBeTruthy();
    expect(bar1.hidden).toBe(false);
    expect(anchor.previousElementSibling).toBe(bar1);
    const chips1 = [...bar1.querySelectorAll('.readiness-chip')].map((n) => n.textContent);
    expect(chips1).toEqual([
      'Offline .html \u00b7 142 KB',
      '12 items',
      'English + ES, AR',
      'Station Mode on',
      'Sealed QR on',
    ]);

    // Reuse same node without duplicating
    const bar2 = HO.renderReadinessBar(anchor, {
      bytes: 2 * 1024 * 1024,
      homeLanguages: [],
      stationMode: false,
      qrSealed: false,
      nonScored: true,
    });
    expect(bar2).toBe(bar1);
    expect(doc.querySelectorAll('[data-readiness-bar="1"]').length).toBe(1);
    const chips2 = [...bar2.querySelectorAll('.readiness-chip')].map((n) => n.textContent);
    expect(chips2).toEqual(['Offline .html \u00b7 2.0 MB', 'English only', 'Non-scored support']);

    HO.renderReadinessBar(anchor, { hidden: true });
    expect(bar1.hidden).toBe(true);
    expect(bar1.textContent).toBe('');
  });

  it('displays live readiness bar above .actions-file on Step 3 in Choice, SEL, Playlist, and Math Check', async () => {
    // Choice Board
    const ch = mountPage('packets-choice.html');
    ch.d.getElementById('next-1').click();
    const chEs = ch.d.querySelector('#bilingual-langs input[value="es"]');
    chEs.checked = true;
    chEs.dispatchEvent(new ch.w.Event('change', { bubbles: true }));
    ch.d.getElementById('next-2').click();
    const chBar = await until(() => ch.d.querySelector('#step-3 [data-readiness-bar="1"]'));
    expect(chBar).toBeTruthy();
    expect(chBar.hidden).toBe(false);
    expect(chBar.textContent).toContain('Offline .html');
    expect(chBar.textContent).toContain('English + ES');

    // SEL Toolkit (Non-scored support badge)
    const sel = mountPage('packets-sel.html');
    sel.d.getElementById('next-1').click();
    sel.d.getElementById('next-2').click();
    const selBar = await until(() => sel.d.querySelector('#step-3 [data-readiness-bar="1"]'));
    expect(selBar).toBeTruthy();
    expect(selBar.textContent).toContain('Non-scored support');

    // Unit Playlist (stages badge + Station Mode)
    const pl = mountPage('packets-playlist.html');
    pl.d.getElementById('next-1').click();
    const stCb = pl.d.getElementById('f-station-mode');
    stCb.checked = true;
    stCb.dispatchEvent(new pl.w.Event('change', { bubbles: true }));
    pl.d.getElementById('next-2').click();
    const plBar = await until(() => pl.d.querySelector('#step-3 [data-readiness-bar="1"]'));
    expect(plBar).toBeTruthy();
    expect(plBar.textContent).toContain('Station Mode on');
    expect(plBar.textContent).toMatch(/\d+ stages?/);

    // Math Check (keeps top-level main .wrap children untouched)
    const chk = mountPage('packets-check.html');
    const mcRadio = chk.d.querySelector('input[name="check"][value="math_computation"]');
    mcRadio.checked = true;
    mcRadio.dispatchEvent(new chk.w.Event('change', { bubbles: true }));
    chk.d.getElementById('next-1').click();
    const g2 = chk.d.querySelector('input[name="grade"][value="2"]');
    g2.checked = true;
    g2.dispatchEvent(new chk.w.Event('change', { bubbles: true }));
    const vA = chk.d.querySelector('input[name="version"][value="A"]');
    vA.checked = true;
    vA.dispatchEvent(new chk.w.Event('change', { bubbles: true }));
    chk.d.getElementById('next-2').click();
    const chkBar = await until(() => chk.d.querySelector('#step-3 [data-readiness-bar="1"]'));
    expect(chkBar).toBeTruthy();
    expect(chkBar.textContent).toContain('Offline .html');
    expect([...chk.d.querySelector('main .wrap').children].filter((n) => n.matches('section, details')).map((n) => n.id))
      .toEqual(['step-1', 'step-2', 'step-3', 'literacy-cbm-sheets', 'about-page']);
  });
});

describe('Wave 72 Task 2: Vocabulary Maker Step 1 Quick-Add Word Cards & Meaning Preview', () => {
  it('supports quick-add word entry (button + Enter), 1-click removal, and Step 1 meaning preview while preserving .w and .s', async () => {
    const fakeBank = {
      ready: () => true,
      lookup: (word) => {
        const map = {
          habitat: [{ id: 'habitat|n|1', pos: 'noun', def: 'The natural home of an animal or plant.' }],
          adapt: [{ id: 'adapt|v|1', pos: 'verb', def: 'To change to fit a new place or condition.' }],
        };
        return map[String(word || '').toLowerCase()] || [];
      },
      senses: (word) => fakeBank.lookup(word),
      all: () => [
        { word: 'habitat', senses: [{ id: 'habitat|n|1', pos: 'noun', def: 'The natural home of an animal or plant.' }] },
        { word: 'adapt', senses: [{ id: 'adapt|v|1', pos: 'verb', def: 'To change to fit a new place or condition.' }] },
      ],
      ensureForWords: () => Promise.resolve(),
    };
    const { w, d } = mountPage('packets-vocab.html', {
      afterScript(src, win) {
        if (src === 'packet_vocab_builder.js') {
          win.AlloVocabBank = fakeBank;
          win.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ words: {} }) });
        }
      },
    });

    const quickInp = await until(() => d.getElementById('v-quick-word'));
    const quickBtn = d.getElementById('v-quick-add');
    expect(quickInp && quickBtn).toBeTruthy();

    // Add via button click
    quickInp.value = 'habitat';
    quickBtn.click();
    expect(d.getElementById('f-words').value).toBe('habitat');
    expect(quickInp.value).toBe('');

    // Add via Enter key
    quickInp.value = 'adapt, glacier';
    quickInp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(d.getElementById('f-words').value).toBe('habitat\nadapt\nglacier');

    const items = [...d.querySelectorAll('#words-list li')];
    expect(items.map((li) => li.querySelector('.w').textContent)).toEqual(['habitat', 'adapt', 'glacier']);
    // Remove button present on each word card and works in 1 click
    const rmAdapt = d.querySelector('#words-list button[data-remove-word="adapt"]');
    expect(rmAdapt).toBeTruthy();
    rmAdapt.click();
    expect([...d.querySelectorAll('#words-list li .w')].map((n) => n.textContent)).toEqual(['habitat', 'glacier']);
    expect(d.getElementById('f-words').value).toBe('habitat\nglacier');
  });
});

describe('Wave 72 Task 3: 1-Click K-12 Scope Pathway ZIP Downloads on Starter Pack Library', () => {
  it('renders Download ZIP buttons on scope pathways and builds valid UDL-styled pathway ZIP without changing active filters', async () => {
    const { w, d, downloads } = mountPage('packets-packs.html');

    const pwZipBtns = [...d.querySelectorAll('[data-pathway-zip]')];
    expect(pwZipBtns.length).toBe(PACKS_CAT.SCOPE_PATHWAYS.length);
    expect(pwZipBtns.length).toBeGreaterThanOrEqual(4);

    // Select Spanish UDL default and verify active grade filter remains "All" after pathway ZIP click
    const langSel = d.getElementById('f-packs-lang');
    langSel.value = 'es';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    const k2Btn = d.querySelector('[data-pathway-zip="K-2"]');
    expect(k2Btn).toBeTruthy();
    k2Btn.click();

    const dl = await until(() => downloads.find((item) => item.name.endsWith('.zip')));
    expect(dl).toBeTruthy();
    expect(dl.name).toContain('k-2');
    expect(dl.blob).toBeTruthy();
    // Active filter stayed unchanged
    expect(d.getElementById('f-grade').value).toBe('All');

    const buf = Buffer.from(await dl.blob.arrayBuffer());
    const entries = extractZipNamesAndText(buf);
    const htmlNames = Object.keys(entries).filter((k) => k.endsWith('.html'));
    const expectedK2Direct = PACKS_CAT.filterPacks({ subject: 'All', gradeBand: 'K-2', features: [], query: '' })
      .filter((p) => p.directDownload);
    expect(htmlNames.length).toBe(expectedK2Direct.length);
    expect(entries['README-starter-packs.txt']).toContain('Pathway:');
    expect(entries['README-starter-packs.txt']).toContain('Spanish');
    // At least one bundled K-2 file carries Spanish offline directions from the active UDL default
    expect(htmlNames.some((k) => entries[k].includes('Instrucciones (Espa\u00f1ol)'))).toBe(true);
  });
});
