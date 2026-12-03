// Wave 98 verification (2026-12-03):
// - Printable HTML worksheets and Word .docx exports on packets-packs.html render an RTL-aware
//   Key Vocabulary / Bilingual Glossary section from explicit pack glossaries or Classroom UDL Home Language
// - Math Fact Practice (packets-math-practice.html/.js) adds #f-glossary + card editor + operation-aware
//   1-click loader (#mp-load-starter-glossary) + persistence + Step 3 readiness + reopen restore
// - Word Sounds (packets-make.html/.js) adds #f-glossary + card editor + phonics-aware Practice-only
//   1-click loader (#ws-load-starter-glossary, hidden in Check mode) + persistence + Step 3 readiness
//   -> achieving 12/12 (100%) editable bilingual glossary + 1-click starter loader parity across all student makers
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

function until(pred, ms = 8000, label = 'condition') {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function tick() {
      if (pred()) return resolve(true);
      if (Date.now() - start > ms) return reject(new Error('timeout waiting for ' + label));
      setTimeout(tick, 20);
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

function parseZipToMap(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const files = {};
  let pos = 0;
  while (pos + 30 <= u8.length && view.getUint32(pos, true) === 0x04034b50) {
    const compSize = view.getUint32(pos + 18, true);
    const nameLen = view.getUint16(pos + 26, true);
    const extraLen = view.getUint16(pos + 28, true);
    const name = new TextDecoder('utf-8').decode(u8.subarray(pos + 30, pos + 30 + nameLen));
    const dataStart = pos + 30 + nameLen + extraLen;
    files[name] = u8.subarray(dataStart, dataStart + compSize);
    pos = dataStart + compSize;
  }
  return files;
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
    return 'blob:w98-' + blobs.length;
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
  if (opts.extraScripts) {
    for (const s of opts.extraScripts) {
      vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
    }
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

describe('Wave 98 Task 1: Printable Worksheet & Word .docx Bilingual Glossary Box on Starter Packs', () => {
  it('renders RTL-aware Key Vocabulary glossary box in printable HTML and .docx for Bilingual Family Kits and UDL-selected home languages', async () => {
    const page = mountPage('packets-packs.html', {
      useLocalFetch: true,
      extraScripts: ['packets_docx.js'],
    });
    await until(() => !page.d.getElementById('library').hidden, 5000, 'packs library ready');
    const api = page.w.AlloPacketPacks;
    expect(api && typeof api.buildPackWorksheetHtml === 'function' && typeof api.buildPackDocx === 'function').toBe(true);

    // 1. Default English-only build of oer_stem_circuits_g46 has NO glossary box
    const enWs = api.buildPackWorksheetHtml('oer_stem_circuits_g46');
    expect(enWs).not.toContain('data-bilingual-glossary="1"');

    // 2. Bilingual Family Kit (oer_manip_fractions_g45) includes Spanish glossary box by default in BOTH HTML and .docx
    const fracWs = api.buildPackWorksheetHtml('oer_manip_fractions_g45');
    expect(fracWs).toContain('data-bilingual-glossary="1"');
    expect(fracWs).toContain('Key Vocabulary / Bilingual Glossary');
    expect(fracWs).toContain('Fracci\u00f3n');
    expect(fracWs).toContain('Denominador');

    const fracDocx = await api.buildPackDocx('oer_manip_fractions_g45');
    const fracXml = new TextDecoder('utf-8').decode(parseZipToMap(fracDocx.bytes)['word/document.xml']);
    expect(fracXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(fracXml).toContain('Fracci\u00f3n');

    // 3. Vocabulary draft Bilingual Family Kit (oer_vocab_el_school_g612) also gets glossary box in HTML & .docx
    const vocWs = api.buildPackWorksheetHtml('oer_vocab_el_school_g612');
    expect(vocWs).toContain('data-bilingual-glossary="1"');
    expect(vocWs).toContain('horario');

    // 4. Selecting Arabic (ar) in Classroom UDL Defaults injects RTL Arabic circuit glossary into HTML & .docx
    const arWs = api.buildPackWorksheetHtml('oer_stem_circuits_g46', { bilingualLang: 'ar' });
    expect(arWs).toContain('data-bilingual-glossary="1"');
    expect(arWs).toContain('dir="rtl"');
    expect(arWs).toContain('\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629');
    expect(arWs).not.toContain('Circuito');

    const arDocx = await api.buildPackDocx('oer_stem_circuits_g46', { bilingualLang: 'ar' });
    const arXml = new TextDecoder('utf-8').decode(parseZipToMap(arDocx.bytes)['word/document.xml']);
    expect(arXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(arXml).toContain('\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629');
  });
});

describe('Wave 98 Task 2: Math Fact Practice Bilingual Glossary & Operation-Aware 1-Click Loader', () => {
  it('mounts #f-glossary and #mp-load-starter-glossary, loads multiplication terms, updates readiness, embeds closed HTML, and persists', async () => {
    const mp = mountPage('packets-math-practice.html', { useLocalFetch: true });
    await until(() => !mp.d.getElementById('step-1').hidden, 5000, 'math step 1 ready');

    // Choose Multiplication and pick its first fact set
    const mulRadio = mp.d.querySelector('input[name="kind"][value="mul"]');
    mulRadio.checked = true;
    mulRadio.dispatchEvent(new mp.w.Event('change', { bubbles: true }));
    const firstSet = mp.d.querySelector('input[name="set"]');
    expect(firstSet).toBeTruthy();
    firstSet.checked = true;
    firstSet.dispatchEvent(new mp.w.Event('change', { bubbles: true }));

    // Step 1 -> Step 2 -> Step 3
    mp.d.getElementById('next-1').click();
    await until(() => !mp.d.getElementById('step-2').hidden, 3000, 'math step 2');
    const cccRadio = mp.d.querySelector('input[name="method"][value="ccc"]');
    cccRadio.checked = true;
    cccRadio.dispatchEvent(new mp.w.Event('change', { bubbles: true }));
    mp.d.getElementById('next-2').click();
    await until(() => !mp.d.getElementById('summary').hidden, 5000, 'math step 3 built');

    const glossTa = mp.d.getElementById('f-glossary');
    const loadBtn = mp.d.getElementById('mp-load-starter-glossary');
    expect(glossTa && glossTa._alloPipeEditor).toBeTruthy();
    expect(loadBtn && loadBtn.textContent).toBe('Load math glossary (6 terms)');

    const prevBlobs = mp.blobs.length;
    loadBtn.click();
    expect(glossTa.value).toContain('Multiply | es:Multiplicar');
    expect(glossTa.value).toContain('Product | es:Producto');

    await until(() => mp.blobs.length > prevBlobs, 5000, 'math packet rebuilt with glossary');
    const readiness = mp.d.querySelector('#step-3 [data-readiness-bar="1"]');
    expect(readiness && readiness.textContent).toContain('6 glossary terms');
    expect(readiness && readiness.textContent).toContain('ES');
    expect(readiness && readiness.textContent).toContain('AR');

    const builtHtml = await mp.blobs[mp.blobs.length - 1].text();
    expect(builtHtml).toContain('Multiplicar');
    expect((await mp.w.AlloPacketVerify.verifyPacket(builtHtml)).result).toBe('closed');

    // Saved to localStorage
    const saved = JSON.parse(mp.w.localStorage.getItem('alloflow-packets-math-practice/1'));
    expect(saved.bilingualGlossary && saved.bilingualGlossary.Multiply && saved.bilingualGlossary.Multiply.es).toBe('Multiplicar');
  });
});

describe('Wave 98 Task 3: Word Sounds Bilingual Glossary & 12/12 Full Maker Parity', () => {
  it('achieves 12/12 #f-glossary and 1-click starter loader parity across all student makers and wires Word Sounds glossary + Check-mode omission', async () => {
    const ALL_12_MAKERS = [
      ['packets-make.html', 'packets-make.js'],
      ['packets-vocab.html', 'packets-vocab.js'],
      ['packets-read-along.html', 'packets-read-along.js'],
      ['packets-math-practice.html', 'packets-math-practice.js'],
      ['packets-choice.html', 'packets-choice.js'],
      ['packets-maze.html', 'packets-maze.js'],
      ['packets-manipulatives.html', 'packets-manipulatives.js'],
      ['packets-stem-lab.html', 'packets-stem-lab.js'],
      ['packets-life-skills.html', 'packets-life-skills.js'],
      ['packets-aac.html', 'packets-aac.js'],
      ['packets-sel.html', 'packets-sel.js'],
      ['packets-playlist.html', 'packets-playlist.js'],
    ];
    for (const [h, j] of ALL_12_MAKERS) {
      expect(read(h), `${h} has #f-glossary`).toContain('id="f-glossary"');
      expect(read(j), `${j} mounts 1-click starter glossary`).toContain('mountStarterGlossaryButton');
    }

    // Live UI test on packets-make.html (Word Sounds)
    const ws = mountPage('packets-make.html', { useLocalFetch: true });
    await until(() => !ws.d.getElementById('step-1').hidden, 5000, 'word sounds step 1 ready');

    // Click Spelling Practice quick recipe
    const recipe = ws.d.querySelector('[data-recipe="spelling-practice"]');
    expect(recipe).toBeTruthy();
    recipe.click();

    // Advance Step 1 -> Step 2 -> Step 3
    ws.d.getElementById('next-1').click();
    await until(() => !ws.d.getElementById('step-2').hidden, 4000, 'word sounds step 2');
    ws.d.getElementById('next-2').click();
    await until(() => !ws.d.getElementById('step-3').hidden, 5000, 'word sounds step 3');

    const glossTa = ws.d.getElementById('f-glossary');
    const loadBtn = ws.d.getElementById('ws-load-starter-glossary');
    const loadRow = ws.d.getElementById('ws-load-starter-glossary-row');
    expect(glossTa && glossTa._alloPipeEditor).toBeTruthy();
    expect(loadBtn && loadRow && loadRow.hidden === false).toBeTruthy();
    expect(loadBtn.textContent).toBe('Load phonics glossary (6 terms)');

    loadBtn.click();
    expect(glossTa.value).toContain('Spell | es:Deletrear');
    expect(glossTa.value).toContain('ar:\u062a\u0647\u062c\u0626\u0629');

    // Persisted to localStorage
    const saved = JSON.parse(ws.w.localStorage.getItem('alloflow-packets-maker/1'));
    expect(saved.bilingualGlossary && saved.bilingualGlossary.Spell && saved.bilingualGlossary.Spell.es).toBe('Deletrear');

    // Switching to Check mode on Step 1 strictly hides #ws-load-starter-glossary-row
    ws.d.getElementById('back-3').click();
    ws.d.getElementById('back-2').click();
    const chkRadio = ws.d.querySelector('input[name="help-mode"][value="check"]');
    chkRadio.checked = true;
    chkRadio.dispatchEvent(new ws.w.Event('change', { bubbles: true }));
    expect(ws.d.getElementById('ws-load-starter-glossary-row').hidden).toBe(true);
  });
});
