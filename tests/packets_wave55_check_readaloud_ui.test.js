// @vitest-environment jsdom
// Wave 55: Teacher Check-Mode allowReadAloudInCheck toggle across Choice, Life Skills, STEM Lab, and Manipulatives
// + Dyslexia Print Font selectors (#f-math-print-font & #f-lit-font) on packets-check.html / packets-check.js.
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

async function readBlobBytes(blob) {
  if (!blob) return new Uint8Array(0);
  if (typeof blob.arrayBuffer === 'function') return new Uint8Array(await blob.arrayBuffer());
  if (blob.body != null) return new TextEncoder().encode(String(blob.body));
  return new Uint8Array(0);
}

async function readBlobText(blob) {
  if (!blob) return '';
  if (typeof blob.text === 'function') return blob.text();
  if (blob.body != null) return String(blob.body);
  return new TextDecoder('utf-8').decode(await readBlobBytes(blob));
}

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

function assertMonochromeCss(css, label) {
  expect(css, label + ' no rgb/hsl colors').not.toMatch(/\b(?:rgb|rgba|hsl|hsla)\s*\(/i);
  expect(css, label + ' no @font-face').not.toMatch(/@font-face/i);
  const hexes = (css.match(/#[0-9a-f]{3,8}\b/gi) || []).map((c) => c.toLowerCase());
  expect(hexes.length, label + ' has monochrome hexes').toBeGreaterThan(0);
  for (const hex of hexes) {
    expect(['#000', '#fff', '#000000', '#ffffff', '#808080'], `${label} disallowed color ${hex}`).toContain(hex);
  }
}

function mountPage(htmlFile, storage = {}) {
  const html = read(htmlFile);
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/' + htmlFile,
  });
  opened.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  const NodeBlob = globalThis.Blob;
  w.Blob = function MockBlob(parts, opts) {
    const normalized = Array.isArray(parts)
      ? parts.map((p) => (ArrayBuffer.isView(p) ? Buffer.from(p.buffer, p.byteOffset, p.byteLength) : p))
      : [];
    return new NodeBlob(normalized, opts);
  };
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  if (!w.crypto || !w.crypto.subtle) Object.defineProperty(w, 'crypto', { value: webcrypto });

  for (const [k, v] of Object.entries(storage)) {
    w.localStorage.setItem(k, v);
  }

  const downloads = [];
  const blobsByUrl = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const u = `blob:https://packets.test/w55-${++seq}`;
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

  // Auto-load packets_docx.js when dynamically injected by ensureDocxTools()
  const origAppend = w.Node.prototype.appendChild;
  w.Node.prototype.appendChild = function (child) {
    const ret = origAppend.call(this, child);
    if (child && child.tagName === 'SCRIPT') {
      const src = (child.getAttribute('src') || '').replace(/^https?:\/\/[^/]+\//, '');
      if (src === 'packets_docx.js' || src === 'packets_zip.js') {
        setTimeout(() => {
          try {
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
  if (d.readyState === 'loading') {
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  }

  const $ = (id) => d.getElementById(id);
  const choose = (name, val) => {
    const radio = d.querySelector(`input[name="${name}"][value="${val}"]`);
    expect(radio, `missing radio ${name}=${val} in ${htmlFile}`).toBeTruthy();
    radio.checked = true;
    radio.dispatchEvent(new w.Event('change', { bubbles: true }));
  };
  const setVal = (id, val) => {
    const node = $(id);
    expect(node, `missing control #${id} in ${htmlFile}`).toBeTruthy();
    if (node.type === 'checkbox') node.checked = !!val;
    else node.value = val;
    node.dispatchEvent(new w.Event('change', { bubbles: true }));
  };

  return { dom, w, d, $, choose, setVal, downloads };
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
    url: 'https://packets.local/check-student.html',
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
  if (inp) inp.value = 'Wave55Student';
  const startBtn = doc.querySelector('#app button.primary');
  if (startBtn) startBtn.click();
  const beginBtn = doc.querySelector('[data-check-begin]');
  if (beginBtn) beginBtn.click();
  return { dom, doc, spoken };
}

describe('Wave 55: Static Invariants & Accessibility Across All 5 Updated Pages', () => {
  const PAGES = [
    { name: 'Choice', html: 'packets-choice.html', js: 'packets-choice.js' },
    { name: 'Life Skills', html: 'packets-life-skills.html', js: 'packets-life-skills.js' },
    { name: 'STEM Lab', html: 'packets-stem-lab.html', js: 'packets-stem-lab.js' },
    { name: 'Manipulatives', html: 'packets-manipulatives.html', js: 'packets-manipulatives.js' },
    { name: 'Math Check', html: 'packets-check.html', js: 'packets-check.js' },
  ];

  it('enforces zero raw URLs, American English, no inline styles, and monochrome print CSS', () => {
    const rawUrls = /(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/i;
    const british = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

    for (const p of PAGES) {
      const hSrc = read(p.html);
      const jSrc = read(p.js);
      expect(hSrc, p.html + ' zero raw URLs').not.toMatch(rawUrls);
      expect(jSrc, p.js + ' zero raw URLs').not.toMatch(rawUrls);
      expect(hSrc, p.html + ' American English').not.toMatch(british);
      expect(jSrc, p.js + ' American English').not.toMatch(british);
      expect(hSrc, p.html + ' no inline style tag').not.toMatch(/<style\b/i);
      expect(hSrc, p.html + ' no inline style attr').not.toMatch(/\sstyle\s*=/i);
    }

    assertMonochromeCss(read('packets-check-print.css'), 'packets-check-print.css');
  });

  it('places #f-check-read-aloud inside Check options on all 4 makers defaulting to unchecked', () => {
    const makers = [
      { html: 'packets-choice.html', boxId: 'check-extra' },
      { html: 'packets-life-skills.html', boxId: 'check-extra', requireSignsHint: true },
      { html: 'packets-stem-lab.html', boxId: 'check-opts' },
      { html: 'packets-manipulatives.html', boxId: 'check-extra' },
    ];
    for (const m of makers) {
      const doc = new JSDOM(read(m.html)).window.document;
      const box = doc.getElementById(m.boxId);
      const cb = doc.getElementById('f-check-read-aloud');
      expect(box, m.html + ' check container').toBeTruthy();
      expect(cb, m.html + ' #f-check-read-aloud').toBeTruthy();
      expect(box.contains(cb), m.html + ' checkbox inside check container').toBe(true);
      expect(cb.type).toBe('checkbox');
      expect(cb.checked).toBe(false);
      expect(cb.closest('label')?.textContent).toContain('Allow Read Aloud accommodation in Check mode');
      if (m.requireSignsHint) {
        const hint = doc.getElementById('check-read-aloud-hint');
        expect(hint?.textContent).toContain('Community & Emergency Signs');
        expect(hint?.textContent).toContain('IEP read-aloud accommodation');
      }
    }
  });

  it('keeps packets-check.html main children & script counts unchanged with both print font selectors inside existing details folds', () => {
    const doc = new JSDOM(read('packets-check.html')).window.document;
    const mainWrap = doc.querySelector('main .wrap');
    expect([...mainWrap.children].filter((n) => n.matches('section, details')).map((n) => n.id))
      .toEqual(['step-1', 'step-2', 'step-3', 'literacy-cbm-sheets', 'about-page']);
    expect(doc.querySelectorAll('script[src]')).toHaveLength(14);

    const mathFont = doc.getElementById('f-math-print-font');
    const litFont = doc.getElementById('f-lit-font');
    expect(mathFont).toBeTruthy();
    expect(litFont).toBeTruthy();
    expect(doc.getElementById('check-docx-options').contains(mathFont)).toBe(true);
    expect(doc.getElementById('literacy-cbm-sheets').contains(litFont)).toBe(true);
    expect([...mathFont.options].map((o) => o.value)).toEqual(['arial', 'lexend', 'atkinson', 'opendyslexic', 'andika']);
    expect([...litFont.options].map((o) => o.value)).toEqual(['arial', 'lexend', 'atkinson', 'opendyslexic', 'andika']);
    expect(mathFont.value).toBe('arial');
    expect(litFont.value).toBe('arial');
  });
});

describe('Wave 55: Check-Mode allowReadAloudInCheck Toggle Across All 4 Makers', () => {
  const MAKERS = [
    {
      name: 'Choice (Concept Sort)',
      html: 'packets-choice.html',
      storeKey: 'alloflow-packets-choice/1',
      activity: 'concept_sort',
      printApi: 'AlloChoicePrint',
    },
    {
      name: 'Life Skills (Community & Emergency Signs)',
      html: 'packets-life-skills.html',
      storeKey: 'alloflow-packets-life-skills/1',
      activity: 'life_signs',
      printApi: 'AlloLifeSkillsPrint',
    },
    {
      name: 'STEM Lab (Circuit Lab)',
      html: 'packets-stem-lab.html',
      storeKey: 'alloflow-packets-stem-lab/1',
      activity: 'stem_circuit',
      printApi: 'AlloStemLabPrint',
    },
    {
      name: 'Manipulatives (Balance Scale)',
      html: 'packets-manipulatives.html',
      storeKey: 'alloflow-packets-manipulatives/1',
      activity: 'manip_balance_scale',
      printApi: 'AlloManipulativesPrint',
    },
  ];

  for (const m of MAKERS) {
    it(`${m.name}: defaults false, persists in localStorage, gates Read Aloud OFF when unchecked, and enables + logs accommodation ON in standalone & Classroom Bundle`, async () => {
      // 1. Default unchecked Check mode build -> Read Aloud OFF
      const p1 = mountPage(m.html);
      expect(p1.$('f-check-read-aloud').checked).toBe(false);
      p1.choose('activity', m.activity);
      p1.choose('mode', 'probe');
      expect(p1.$('f-check-read-aloud').checked).toBe(false);

      p1.$('next-1').click();
      p1.$('next-2').click();
      await until(() => !p1.$('save').hidden, m.name + ' built (off)');
      p1.$('save').click();
      const offHtml = await readBlobText(p1.downloads.at(-1).blob);
      expect(offHtml).not.toMatch(/\bspeechSynthesis\b/);
      const offParts = VERIFY.readParts(offHtml);
      expect(offParts.manifest.check.readAloudAccommodation).toBeUndefined();
      const offReport = await VERIFY.verifyPacket(offHtml);
      expect(offReport.ok && offReport.result === 'closed').toBe(true);

      const offBoot = bootCheckPacket(offHtml);
      expect(offBoot.doc.querySelector('[data-read-aloud-btn]')).toBeNull();

      // Classroom bundle (.zip) with checkbox OFF also excludes readAloud
      await p1.w[m.printApi].downloadClassroomBundle();
      const offZipDl = p1.downloads.find((dl) => dl.name.endsWith('-classroom-bundle.zip'));
      expect(offZipDl).toBeTruthy();
      const offZipEntries = parseZipToMap(await readBlobBytes(offZipDl.blob));
      const offBundleInteractive = new TextDecoder('utf-8').decode(offZipEntries['01-Interactive-Packet.html']);
      expect(offBundleInteractive).not.toMatch(/\bspeechSynthesis\b/);

      // 2. Toggle #f-check-read-aloud ON -> persists to localStorage
      p1.$('back-3').click();
      p1.$('back-2').click();
      p1.setVal('f-check-read-aloud', true);
      const savedRaw = p1.w.localStorage.getItem(m.storeKey);
      expect(savedRaw).toBeTruthy();
      expect(JSON.parse(savedRaw).allowReadAloudInCheck).toBe(true);

      // 3. Reload page from persisted storage -> checkbox remains checked and builds Read Aloud accommodation ON
      const p2 = mountPage(m.html, { [m.storeKey]: savedRaw });
      expect(p2.$('f-check-read-aloud').checked).toBe(true);
      p2.$('next-1').click();
      p2.$('next-2').click();
      await until(() => !p2.$('save').hidden, m.name + ' built (on)');
      p2.$('save').click();
      const onHtml = await readBlobText(p2.downloads.at(-1).blob);
      const onParts = VERIFY.readParts(onHtml);
      expect(onParts.manifest.check.readAloudAccommodation).toBe(true);
      const onReport = await VERIFY.verifyPacket(onHtml);
      expect(onReport.ok && onReport.result === 'closed').toBe(true);

      // Booting student packet shows Read Aloud button and speaks (including Sign: for life_signs)
      const onBoot = bootCheckPacket(onHtml);
      const raBtn = onBoot.doc.querySelector('[data-read-aloud-btn]');
      expect(raBtn && !raBtn.hidden).toBe(true);
      raBtn.click();
      expect(onBoot.spoken.length).toBe(1);
      if (m.activity === 'life_signs') {
        expect(onBoot.spoken[0]).toContain('Sign:');
      }

      // Classroom bundle (.zip) with checkbox ON carries readAloudAccommodation into 01-Interactive-Packet.html
      await p2.w[m.printApi].downloadClassroomBundle();
      const onZipDl = p2.downloads.find((dl) => dl.name.endsWith('-classroom-bundle.zip'));
      expect(onZipDl).toBeTruthy();
      const onZipEntries = parseZipToMap(await readBlobBytes(onZipDl.blob));
      const onBundleInteractive = new TextDecoder('utf-8').decode(onZipEntries['01-Interactive-Packet.html']);
      const onBundleParts = VERIFY.readParts(onBundleInteractive);
      expect(onBundleParts.manifest.check.readAloudAccommodation).toBe(true);

      // Forget my choices resets allowReadAloudInCheck to false
      p2.$('forget').click();
      expect(p2.$('f-check-read-aloud').checked).toBe(false);
    });
  }
});

describe('Wave 55: Dyslexia Print Font Selectors on Math Check & Literacy CBM', () => {
  it('applies #f-math-print-font offline-safe font stack to Math Check HTML print and passes fontFamily into .docx export', async () => {
    const p = mountPage('packets-check.html');
    p.choose('check', 'math_computation');
    p.$('next-1').click();
    p.choose('grade', '2');
    p.$('next-2').click();
    await until(() => !p.$('download-docx').hidden, 'Math Check built');

    const paper = p.$('paper');
    expect(paper.getAttribute('data-font')).toBe('arial');
    expect(paper.style.fontFamily).toContain('Arial');

    const expectedStacks = [
      { id: 'lexend', css: 'Lexend', docx: 'Lexend' },
      { id: 'atkinson', css: 'Atkinson Hyperlegible', docx: 'Atkinson Hyperlegible' },
      { id: 'opendyslexic', css: 'OpenDyslexic', docx: 'OpenDyslexic', spaced: true },
      { id: 'andika', css: 'Andika', docx: 'Andika' },
    ];

    for (const f of expectedStacks) {
      p.setVal('f-math-print-font', f.id);
      expect(paper.getAttribute('data-font')).toBe(f.id);
      expect(paper.style.fontFamily).toContain(f.css);
      expect(paper.style.getPropertyValue('--font')).toContain(f.css);
      if (f.spaced) {
        expect(paper.style.letterSpacing).toBe('0.03em');
        expect(paper.style.wordSpacing).toBe('0.1em');
      } else {
        expect(paper.style.letterSpacing).toBe('');
      }

      p.$('download-docx').click();
      const dl = p.downloads.at(-1);
      expect(dl.name).toMatch(/\.docx$/i);
      const { stylesXml, docXml } = readDocxXml(await readBlobBytes(dl.blob));
      expect(stylesXml).toContain(f.docx);
      expect(docXml.length).toBeGreaterThan(200);
    }
  });

  it('applies #f-lit-font offline-safe font stack to Literacy CBM HTML Examiner Sheets and passes fontFamily into buildLiteracyCbmDocx', async () => {
    const p = mountPage('packets-check.html');
    const fold = p.$('literacy-cbm-sheets');
    fold.open = true;

    const fonts = [
      { id: 'lexend', css: 'Lexend', docx: 'Lexend' },
      { id: 'atkinson', css: 'Atkinson Hyperlegible', docx: 'Atkinson Hyperlegible' },
      { id: 'opendyslexic', css: 'OpenDyslexic', docx: 'OpenDyslexic', spaced: true },
      { id: 'andika', css: 'Andika', docx: 'Andika' },
    ];

    for (const f of fonts) {
      p.setVal('f-lit-font', f.id);
      p.$('lit-cbm-download').click();
      const htmlDl = p.downloads.at(-1);
      expect(htmlDl.name).toMatch(/\.html$/i);
      const htmlText = await readBlobText(htmlDl.blob);
      expect(htmlText).not.toMatch(/https?:\/\//i);
      expect(htmlText).not.toMatch(/\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
      expect(htmlText).toContain("script-src 'none'");
      expect(htmlText).toContain(`data-font="${f.id}"`);
      const styleMatch = htmlText.match(/<style>([\s\S]*?)<\/style>/i);
      expect(styleMatch).toBeTruthy();
      expect(styleMatch[1]).toContain(f.css);
      assertMonochromeCss(styleMatch[1], `Literacy CBM HTML (${f.id})`);
      if (f.spaced) {
        expect(styleMatch[1]).toContain('letter-spacing:0.03em');
        expect(styleMatch[1]).toContain('word-spacing:0.1em');
      }

      p.$('lit-cbm-download-docx').click();
      const docxDl = p.downloads.at(-1);
      expect(docxDl.name).toMatch(/\.docx$/i);
      const { stylesXml, docXml } = readDocxXml(await readBlobBytes(docxDl.blob));
      expect(stylesXml).toContain(f.docx);
      expect(docXml.length).toBeGreaterThan(200);
    }
  });
});
