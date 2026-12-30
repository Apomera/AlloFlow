// @vitest-environment jsdom
// Wave 62: Full Wave B–I Parity on packets-compile.html / packets-compile.js:
// - Check-mode Read Aloud accommodation toggle (#f-check-read-aloud, default false)
// - Dyslexia Print Font (#f-ws-font) + Letter/A4 (#f-ws-page-size) in HTML, .docx & Classroom Bundle .zip
// - Optional UDL Self-Reflection footer (#f-ws-reflection, default false) in HTML, .docx & Classroom Bundle .zip
// - First-open Classroom UDL Defaults Sync (alloflow-packets-packs-udl/1) + per-page override precedence
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const ZIP = require('../packets_zip.js');
const VERIFY = require('../packets_verify_core.js');

const STORE_KEY = 'alloflow-packets-compile:v1';
const DRAFT_KEY = 'alloflow-packets-teacher-draft/1/compile';
const UDL_KEY = 'alloflow-packets-packs-udl/1';
const savedCompileState = (w) => {
  const draftRaw = w.localStorage.getItem(DRAFT_KEY);
  return draftRaw ? JSON.parse(draftRaw).lesson : JSON.parse(w.localStorage.getItem(STORE_KEY));
};

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().window.close(); } catch (_) {}
  }
});

const wait = (ms = 15) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, label, tries = 200) => {
  for (let i = 0; i < tries; i++) {
    if (fn()) return;
    await wait(15);
  }
  throw new Error('Timed out waiting for ' + label);
};

function parseZipToMap(bytes) {
  const entries = ZIP.readZip(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const map = Object.create(null);
  for (const e of entries) {
    expect(e.crcOk, 'CRC check for ' + e.name).toBe(true);
    map[e.name] = e.bytes;
  }
  return map;
}

function readDocxXml(bytes) {
  const files = parseZipToMap(bytes);
  const dec = new TextDecoder('utf-8');
  return {
    files,
    docXml: dec.decode(files['word/document.xml']),
    stylesXml: dec.decode(files['word/styles.xml']),
  };
}

function assertStrictMonochromeHtml(html, label) {
  expect(html, label + ' zero raw http(s) URLs').not.toMatch(/https?:\/\//i);
  expect(html, label + ' zero protocol-relative URLs').not.toMatch(/\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
  expect(html, label + ' strict script-src none').toContain("script-src 'none'");
  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/i);
  expect(styleMatch, label + ' has style block').toBeTruthy();
  const css = styleMatch[1];
  expect(css, label + ' no rgb/hsl colors').not.toMatch(/\b(?:rgb|rgba|hsl|hsla)\s*\(/i);
  expect(css, label + ' no @font-face').not.toMatch(/@font-face/i);
  const hexes = (css.match(/#[0-9a-f]{3,8}\b/gi) || []).map((c) => c.toLowerCase());
  expect(hexes.length, label + ' has monochrome hexes').toBeGreaterThan(0);
  for (const hex of hexes) {
    expect(['#000000', '#ffffff', '#808080'], `${label} disallowed print color ${hex}`).toContain(hex);
  }
}

function assertSelfReflectionHtmlPresent(html, label) {
  assertStrictMonochromeHtml(html, label);
  const doc = new JSDOM(html).window.document;
  const box = doc.querySelector('.ws-self-reflect[data-self-reflection="true"]');
  expect(box, label + ' .ws-self-reflect present').toBeTruthy();
  expect(box.textContent).toContain('How did this feel?');
  expect(box.textContent).toContain('Felt confident');
  expect(box.textContent).toContain('Needed a little help');
  expect(box.textContent).toContain('Want more practice');
  expect(box.textContent).toContain('One thing I noticed or want to ask:');
  expect(box.querySelectorAll('.ws-checkbox')).toHaveLength(3);
  expect(box.querySelector('.ws-self-reflect-line')).toBeTruthy();
  const keyNode = doc.querySelector('.ws-key');
  if (keyNode) {
    expect(Boolean(box.compareDocumentPosition(keyNode) & 4), label + ' reflection before teacher key').toBe(true);
  }
}

function assertSelfReflectionHtmlAbsent(html, label) {
  assertStrictMonochromeHtml(html, label);
  const doc = new JSDOM(html).window.document;
  expect(doc.querySelector('.ws-self-reflect'), label + ' no .ws-self-reflect when off').toBeNull();
  expect(html, label + ' no reflection heading when off').not.toContain('How did this feel?');
}

function mountCompilePage(opts = {}) {
  const html = read('packets-compile.html');
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/packets-compile.html',
  });
  opened.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  const NodeBlob = globalThis.Blob;
  w.Blob = function MockBlob(parts, bOpts) {
    const normalized = Array.isArray(parts)
      ? parts.map((p) => (ArrayBuffer.isView(p) ? Buffer.from(p.buffer, p.byteOffset, p.byteLength) : p))
      : [];
    return new NodeBlob(normalized, bOpts);
  };
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  if (!w.crypto || !w.crypto.subtle) Object.defineProperty(w, 'crypto', { value: webcrypto });

  if (opts.storage) {
    for (const [k, v] of Object.entries(opts.storage)) {
      w.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    }
  }

  const downloads = [];
  const blobsByUrl = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const u = `blob:https://packets.test/w62-${++seq}`;
    blobsByUrl.set(u, blob);
    return u;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    if (this.download) {
      downloads.push({
        name: this.download,
        href: this.href,
        blob: blobsByUrl.get(this.href) || null,
      });
    }
  };

  const origAppend = w.Node.prototype.appendChild;
  w.Node.prototype.appendChild = function (child) {
    const ret = origAppend.call(this, child);
    if (child && child.tagName === 'SCRIPT') {
      const src = (child.getAttribute('src') || '').replace(/^https?:\/\/[^/]+\//, '');
      if (src === 'packets_docx.js' || src === 'packets_zip.js') {
        setTimeout(() => {
          try {
            if (opts.blockDocx && src === 'packets_docx.js') {
              child.dispatchEvent(new w.Event('error'));
              return;
            }
            w.eval(read(src));
            child.dispatchEvent(new w.Event('load'));
          } catch (_) {
            child.dispatchEvent(new w.Event('error'));
          }
        }, 5);
      }
    }
    return ret;
  };

  for (const src of headScripts) {
    w.eval(read(src));
  }
  if (opts.preloadDocx) {
    w.eval(read('packets_docx.js'));
  }
  if (d.readyState === 'loading') {
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  }

  const $ = (id) => d.getElementById(id);
  const setVal = (id, val) => {
    const node = $(id);
    expect(node, `missing control #${id}`).toBeTruthy();
    if (node.type === 'checkbox') node.checked = !!val;
    else node.value = val;
    node.dispatchEvent(new w.Event('change', { bubbles: true }));
  };
  const chooseMode = (val) => {
    const radio = d.querySelector(`input[name="mode"][value="${val}"]`);
    expect(radio, `missing mode radio ${val}`).toBeTruthy();
    radio.checked = true;
    radio.dispatchEvent(new w.Event('change', { bubbles: true }));
  };

  return { dom, w, d, $, setVal, chooseMode, downloads };
}

function checkedBilingualCodes(d) {
  const host = d.getElementById('bilingual-langs');
  if (!host) return [];
  return [...host.querySelectorAll('input[type="checkbox"]:checked')].map((el) => String(el.value || '').toLowerCase());
}

function bootCheckPacket(html) {
  const spoken = [];
  class MockUtterance {
    constructor(text) {
      this.text = String(text || '');
      this.rate = 1;
      this.lang = '';
      this.voice = null;
      this.onend = null;
      this.onerror = null;
    }
  }
  const synth = {
    speaking: false,
    pending: false,
    getVoices: () => [{ name: 'Local English', lang: 'en-US', localService: true }],
    addEventListener: () => {},
    removeEventListener: () => {},
    speak(u) { spoken.push(u.text); },
    cancel() {},
  };
  const dom = new JSDOM(html, {
    url: 'https://packets.local/compiled-check-student.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      win.speechSynthesis = synth;
      win.SpeechSynthesisUtterance = MockUtterance;
      win.URL.createObjectURL = () => 'blob:student-dl';
      win.URL.revokeObjectURL = () => {};
    },
  });
  opened.push(dom);
  const doc = dom.window.document;
  const inp = doc.getElementById('learner-name');
  if (inp) inp.value = 'Wave62Student';
  const startBtn = doc.querySelector('#app button.primary');
  if (startBtn) startBtn.click();
  const beginBtn = doc.querySelector('[data-check-begin]');
  if (beginBtn) beginBtn.click();
  return { dom, doc, spoken };
}

describe('Wave 62 Static Invariants & Accessibility on packets-compile.html / packets-compile.js', () => {
  it('enforces zero inline style="", expected 12 scripts, zero raw URLs, zero innerHTML, US English, and accessible Wave B–I controls', () => {
    const hSrc = read('packets-compile.html');
    const jSrc = read('packets-compile.js');
    const rawUrls = /(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/i;
    const british = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

    expect(hSrc).not.toMatch(rawUrls);
    expect(jSrc).not.toMatch(rawUrls);
    expect(hSrc).not.toMatch(british);
    expect(jSrc).not.toMatch(british);
    expect(hSrc).not.toMatch(/<style\b/i);
    expect(hSrc).not.toMatch(/\sstyle\s*=/i);
    expect(jSrc).not.toMatch(/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/);
    expect(jSrc).toContain(UDL_KEY);

    const doc = new JSDOM(hSrc).window.document;
    // 2026-12-28: 13 scripts (+packets_teacher_drafts.js).
    expect(doc.querySelectorAll('script')).toHaveLength(13);

    const checkOpts = doc.getElementById('check-opts');
    const raCb = doc.getElementById('f-check-read-aloud');
    expect(checkOpts.contains(raCb)).toBe(true);
    expect(raCb.type).toBe('checkbox');
    expect(raCb.checked).toBe(false);
    expect(raCb.closest('label')?.textContent).toContain('Allow Read Aloud accommodation in Check mode');
    expect(doc.getElementById('check-read-aloud-hint')).toBeTruthy();

    const wsOpts = doc.getElementById('ws-print-options');
    const fontSel = doc.getElementById('f-ws-font');
    const pageSel = doc.getElementById('f-ws-page-size');
    const refCb = doc.getElementById('f-ws-reflection');
    expect(wsOpts.contains(fontSel)).toBe(true);
    expect(wsOpts.contains(pageSel)).toBe(true);
    expect(wsOpts.contains(refCb)).toBe(true);
    expect([...fontSel.options].map((o) => o.value)).toEqual(['arial', 'lexend', 'atkinson', 'opendyslexic', 'andika']);
    expect([...pageSel.options].map((o) => o.value)).toEqual(['letter', 'a4']);
    expect(fontSel.value).toBe('arial');
    expect(pageSel.value).toBe('letter');
    expect(refCb.type).toBe('checkbox');
    expect(refCb.checked).toBe(false);
    expect(refCb.closest('label')?.textContent).toContain('Include student self-reflection footer');
  });
});

describe('Wave 62 Check-Mode Read Aloud Accommodation Toggle (#f-check-read-aloud)', () => {
  const SAMPLES = [
    { name: 'Quiz Check', sampleId: 'sample_quiz' },
    { name: 'Concept Sort Check', sampleId: 'sample_concept_sort' },
  ];

  for (const s of SAMPLES) {
    it(`${s.name}: off by default, persists when checked, and forwards allowReadAloudInCheck into standalone Check packet & Classroom Bundle .zip`, async () => {
      // 1. Default unchecked Check mode -> Read Aloud OFF
      const p1 = mountCompilePage({ preloadDocx: true });
      p1.d.querySelector(`[data-sample-id="${s.sampleId}"]`).click();
      p1.$('next-1').click();
      p1.chooseMode('probe');
      expect(p1.$('f-check-read-aloud').checked).toBe(false);

      p1.$('next-2').click();
      await until(() => !p1.$('save').hidden && !p1.$('download-bundle').hidden, s.name + ' ready (off)');
      p1.$('save').click();
      const offHtml = await p1.downloads.at(-1).blob.text();
      expect(offHtml).not.toMatch(/\bspeechSynthesis\b/);
      const offParts = VERIFY.readParts(offHtml);
      expect(offParts.manifest.check.readAloudAccommodation).toBeUndefined();
      const offRep = VERIFY.verifyPacket(offHtml);
      expect(offRep.result).toBe('closed');
      expect(offRep.counts.look).toBe(0);
      expect(offRep.counts.notExpected).toBe(0);
      expect(bootCheckPacket(offHtml).doc.querySelector('[data-read-aloud-btn]')).toBeNull();

      let before = p1.downloads.length;
      p1.$('download-bundle').click();
      await until(() => p1.downloads.length > before, s.name + ' bundle (off)');
      const offZip = parseZipToMap(new Uint8Array(await p1.downloads.at(-1).blob.arrayBuffer()));
      const offBundleHtml = new TextDecoder('utf-8').decode(offZip['01-Interactive-Packet.html']);
      expect(offBundleHtml).not.toMatch(/\bspeechSynthesis\b/);

      // 2. Check #f-check-read-aloud -> persists in browser teacher draft (or legacy STORE_KEY)
      p1.$('back-3').click();
      p1.setVal('f-check-read-aloud', true);
      const savedKey = p1.w.localStorage.getItem(DRAFT_KEY) ? DRAFT_KEY : STORE_KEY;
      const savedRaw = p1.w.localStorage.getItem(savedKey);
      expect(savedRaw).toBeTruthy();
      expect(savedCompileState(p1.w).allowReadAloudInCheck).toBe(true);

      // 3. Reload from saved storage -> stays checked, compiles Read Aloud accommodation ON in standalone + Classroom Bundle
      const p2 = mountCompilePage({ preloadDocx: true, storage: { [savedKey]: savedRaw } });
      expect(p2.$('f-check-read-aloud').checked).toBe(true);
      p2.$('next-1').click();
      expect(p2.$('f-check-read-aloud').checked).toBe(true);
      p2.$('next-2').click();
      await until(() => !p2.$('save').hidden && !p2.$('download-bundle').hidden, s.name + ' ready (on)');
      expect(p2.$('summary-rows').textContent).toContain('Allowed (accommodation recorded in results)');

      p2.$('save').click();
      const onHtml = await p2.downloads.at(-1).blob.text();
      const onParts = VERIFY.readParts(onHtml);
      expect(onParts.manifest.check.readAloudAccommodation).toBe(true);
      expect(onParts.manifest.speech?.localOnly).toBe(true);
      expect(onHtml).toMatch(/\bspeechSynthesis\b/);
      const onRep = VERIFY.verifyPacket(onHtml);
      expect(onRep.result).toBe('closed');
      expect(onRep.counts.look).toBe(0);
      expect(onRep.counts.notExpected).toBe(0);

      if (s.sampleId === 'sample_concept_sort') {
        const onBoot = bootCheckPacket(onHtml);
        const raBtn = onBoot.doc.querySelector('[data-read-aloud-btn]');
        expect(raBtn && !raBtn.hidden).toBe(true);
        raBtn.click();
        expect(onBoot.spoken.length).toBe(1);
      }

      before = p2.downloads.length;
      p2.$('download-bundle').click();
      await until(() => p2.downloads.length > before, s.name + ' bundle (on)');
      const onZip = parseZipToMap(new Uint8Array(await p2.downloads.at(-1).blob.arrayBuffer()));
      const onBundleHtml = new TextDecoder('utf-8').decode(onZip['01-Interactive-Packet.html']);
      expect(VERIFY.readParts(onBundleHtml).manifest.check.readAloudAccommodation).toBe(true);

      // Forget resets allowReadAloudInCheck to false
      p2.$('forget').click();
      expect(p2.$('f-check-read-aloud').checked).toBe(false);
    }, 30000);
  }
});

describe('Wave 62 Worksheet Print Options (#f-ws-font, #f-ws-page-size, #f-ws-reflection) & Classroom Bundle .zip', () => {
  it('applies dyslexia print fonts and US Letter/A4 @page rules in monochrome HTML and forwards fontFamily + pageSize to .docx', async () => {
    const p = mountCompilePage({ preloadDocx: true });
    p.$('next-1').click();
    p.$('next-2').click();
    await until(() => !p.$('download-worksheet').hidden && !p.$('download-docx').hidden, 'Step 3 print controls ready');

    // Default US Letter + Arial
    let before = p.downloads.length;
    p.$('download-worksheet').click();
    expect(p.downloads.length).toBe(before + 1);
    const defaultHtml = await p.downloads.at(-1).blob.text();
    assertStrictMonochromeHtml(defaultHtml, 'Compile default worksheet');
    expect(defaultHtml).toContain('@page { size: letter; margin: 12mm; }');
    expect(defaultHtml).toContain('Arial, Helvetica, sans-serif');

    // Switch to OpenDyslexic + A4
    p.setVal('f-ws-font', 'opendyslexic');
    p.setVal('f-ws-page-size', 'a4');
    expect(p.$('paper-comp-sheet').getAttribute('data-font')).toBe('opendyslexic');
    expect(p.$('paper-comp-sheet').getAttribute('data-page-size')).toBe('a4');

    const saved = savedCompileState(p.w);
    expect(saved.wsFont).toBe('opendyslexic');
    expect(saved.wsPageSize).toBe('a4');

    before = p.downloads.length;
    p.$('download-worksheet').click();
    const a4DysHtml = await p.downloads.at(-1).blob.text();
    assertStrictMonochromeHtml(a4DysHtml, 'Compile OpenDyslexic A4');
    expect(a4DysHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(a4DysHtml).toContain('OpenDyslexic');
    expect(a4DysHtml).toContain('letter-spacing: 0.03em');
    expect(a4DysHtml).toContain('word-spacing: 0.1em');

    // Standalone .docx receives OpenDyslexic + A4
    before = p.downloads.length;
    p.$('download-docx').click();
    await until(() => p.downloads.length > before, 'Compile A4 OpenDyslexic DOCX');
    const docx = readDocxXml(new Uint8Array(await p.downloads.at(-1).blob.arrayBuffer()));
    expect(docx.stylesXml).toContain('OpenDyslexic');
    expect(docx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');

    // Verify remaining fonts (lexend, atkinson, andika) + US Letter .docx dimensions
    for (const [id, fontName] of [['lexend', 'Lexend'], ['atkinson', 'Atkinson Hyperlegible'], ['andika', 'Andika']]) {
      p.setVal('f-ws-font', id);
      p.setVal('f-ws-page-size', 'letter');
      const wsHtml = p.w.AlloCompilePrint.buildPrintableHtml();
      assertStrictMonochromeHtml(wsHtml, `Compile ${id} Letter`);
      expect(wsHtml).toContain('@page { size: letter; margin: 12mm; }');
      expect(wsHtml).toContain(fontName);
      expect(p.w.AlloCompilePrint.buildDocxOptions().fontFamily).toBe(fontName);
      expect(p.w.AlloCompilePrint.buildDocxOptions().pageSize).toBe('letter');
    }
    before = p.downloads.length;
    p.$('download-docx').click();
    await until(() => p.downloads.length > before, 'Compile Letter Andika DOCX');
    const letterDocx = readDocxXml(new Uint8Array(await p.downloads.at(-1).blob.arrayBuffer()));
    expect(letterDocx.stylesXml).toContain('Andika');
    expect(letterDocx.docXml).toContain('<w:pgSz w:w="12240" w:h="15840"/>');
  }, 30000);

  it('renders UDL Self-Reflection footer (#f-ws-reflection) off by default and monochrome before Teacher Answer Key in HTML, .docx, and Classroom Bundle .zip when checked', async () => {
    const p = mountCompilePage({ preloadDocx: true });
    p.$('next-1').click();
    p.$('next-2').click();
    await until(() => !p.$('download-worksheet').hidden && !p.$('download-bundle').hidden, 'Step 3 reflection ready');

    // Off by default
    expect(p.$('f-ws-reflection').checked).toBe(false);
    expect(p.d.querySelector('#paper-comp-sheet .ws-self-reflect')).toBeNull();
    assertSelfReflectionHtmlAbsent(p.w.AlloCompilePrint.buildPrintableHtml(), 'Compile reflection off');
    expect(p.w.AlloCompilePrint.buildDocxOptions().selfReflection).toBe(false);

    // Check #f-ws-reflection -> persists, appears in DOM preview, printable HTML, .docx, and Classroom Bundle .zip
    p.setVal('f-ws-reflection', true);
    expect(savedCompileState(p.w).wsReflection).toBe(true);
    const previewRef = p.d.querySelector('#paper-comp-sheet .ws-self-reflect[data-self-reflection="true"]');
    const previewKey = p.d.querySelector('#paper-comp-sheet .paper-comp-key');
    expect(previewRef).toBeTruthy();
    expect(previewKey).toBeTruthy();
    expect(Boolean(previewRef.compareDocumentPosition(previewKey) & 4)).toBe(true);

    let before = p.downloads.length;
    p.$('download-worksheet').click();
    const htmlOn = await p.downloads.at(-1).blob.text();
    assertSelfReflectionHtmlPresent(htmlOn, 'Compile reflection on');
    expect(p.w.AlloCompilePrint.buildDocxOptions().selfReflection).toBe(true);

    // Standalone .docx includes reflection before Teacher Answer Key
    before = p.downloads.length;
    p.$('download-docx').click();
    await until(() => p.downloads.length > before, 'Compile reflection DOCX');
    const refDocx = readDocxXml(new Uint8Array(await p.downloads.at(-1).blob.arrayBuffer()));
    const refIdx = refDocx.docXml.indexOf('How did this feel?');
    const keyIdx = refDocx.docXml.indexOf('Teacher Answer Key');
    expect(refIdx).toBeGreaterThan(-1);
    expect(refDocx.docXml).toContain('One thing I noticed or want to ask:');
    expect(keyIdx).toBeGreaterThan(refIdx);

    // Classroom Bundle .zip carries all 4 entries with reflection + font + A4
    p.setVal('f-ws-font', 'atkinson');
    p.setVal('f-ws-page-size', 'a4');
    before = p.downloads.length;
    p.$('download-bundle').click();
    await until(() => p.downloads.length > before, 'Compile classroom bundle');
    const dl = p.downloads.at(-1);
    expect(dl.name).toMatch(/-classroom-bundle\.zip$/);
    const files = parseZipToMap(new Uint8Array(await dl.blob.arrayBuffer()));
    // 2026-12-07: every Classroom Bundle now opens with 00-README.txt (buildBundleReadme, added 2026-12-06).
    expect(Object.keys(files).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Worksheet-Student.html',
      '03-Worksheet-With-Key.html',
      '04-Worksheet-Editable.docx',
      '05-Teacher-DI-Script.html',
    ]);
    const dec = new TextDecoder('utf-8');
    const studentHtml = dec.decode(files['02-Worksheet-Student.html']);
    const withKeyHtml = dec.decode(files['03-Worksheet-With-Key.html']);
    assertSelfReflectionHtmlPresent(studentHtml, 'Bundle student HTML');
    expect(studentHtml).not.toContain('Teacher Answer Key');
    expect(studentHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(studentHtml).toContain('Atkinson Hyperlegible');

    assertSelfReflectionHtmlPresent(withKeyHtml, 'Bundle with-key HTML');
    expect(withKeyHtml).toContain('Teacher Answer Key');

    const bundleDocx = readDocxXml(files['04-Worksheet-Editable.docx']);
    expect(bundleDocx.stylesXml).toContain('Atkinson Hyperlegible');
    expect(bundleDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(bundleDocx.docXml).toContain('How did this feel?');
    expect(bundleDocx.docXml).toContain('One thing I noticed or want to ask:');
  }, 30000);

  it('degrades Classroom Bundle .zip cleanly to 01-03 HTML files when packets_docx.js is unavailable', async () => {
    const p = mountCompilePage({ blockDocx: true });
    p.$('next-1').click();
    p.$('next-2').click();
    await until(() => !p.$('download-bundle').hidden, 'Step 3 ready without docx');

    const before = p.downloads.length;
    p.$('download-bundle').click();
    await until(() => p.downloads.length > before, 'Bundle without docx');
    const files = parseZipToMap(new Uint8Array(await p.downloads.at(-1).blob.arrayBuffer()));
    // 2026-12-07: 00-README.txt is in the bundle too (added 2026-12-06); still no .docx when packets_docx.js is missing.
    expect(Object.keys(files).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Worksheet-Student.html',
      '03-Worksheet-With-Key.html',
      '05-Teacher-DI-Script.html',
    ]);
  }, 30000);
});

describe('Wave 62 First-Open Classroom UDL Defaults Sync (alloflow-packets-packs-udl/1)', () => {
  it('seeds wsFont, wsPageSize, and homeLanguages (including RTL Arabic) when per-page storage is absent', () => {
    const p = mountCompilePage({
      storage: {
        [UDL_KEY]: { fontFamily: 'atkinson', pageSize: 'a4', bilingualLang: 'ar' },
      },
    });
    expect(p.$('f-ws-font').value).toBe('atkinson');
    expect(p.$('f-ws-page-size').value).toBe('a4');
    expect(checkedBilingualCodes(p.d)).toEqual(['ar']);

    // Printable HTML inherits seeded Arabic RTL + Atkinson + A4
    p.$('next-1').click();
    p.$('next-2').click();
    const wsHtml = p.w.AlloCompilePrint.buildPrintableHtml();
    assertStrictMonochromeHtml(wsHtml, 'Seeded Arabic RTL worksheet');
    expect(wsHtml).toContain('dir="rtl"');
    expect(wsHtml).toContain('data-bilingual-lang="ar"');
    expect(wsHtml).toContain('Atkinson Hyperlegible');
    expect(wsHtml).toContain('@page { size: A4; margin: 12mm; }');
  });

  it('gives per-page saved state (alloflow-packets-compile:v1) precedence over shared UDL defaults', () => {
    const p = mountCompilePage({
      storage: {
        [UDL_KEY]: { fontFamily: 'atkinson', pageSize: 'a4', bilingualLang: 'es' },
        [STORE_KEY]: { wsFont: 'opendyslexic', wsPageSize: 'letter', homeLanguages: ['fr'] },
      },
    });
    expect(p.$('f-ws-font').value).toBe('opendyslexic');
    expect(p.$('f-ws-page-size').value).toBe('letter');
    expect(checkedBilingualCodes(p.d)).toEqual(['fr']);
  });

  it('safely ignores absent, malformed, or disallowed shared UDL storage values', () => {
    const badSeeds = [
      {},
      { [UDL_KEY]: '{not-valid-json' },
      { [UDL_KEY]: { fontFamily: 'comic-sans-evil', pageSize: 'tabloid', bilingualLang: 'xx' } },
    ];
    for (const seed of badSeeds) {
      const p = mountCompilePage({ storage: seed });
      expect(p.$('f-ws-font').value).toBe('arial');
      expect(p.$('f-ws-page-size').value).toBe('letter');
      expect(checkedBilingualCodes(p.d)).toEqual([]);
    }
  });
});
