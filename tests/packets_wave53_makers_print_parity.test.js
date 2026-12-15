// @vitest-environment jsdom
// Wave 53: Cross-Maker Worksheet Print Parity across Choice, STEM Lab, Life Skills, and Manipulatives:
// Seeded Forms A/B/C/Mix with aligned Teacher Answer Keys, Easier (2-choice) trimming,
// Dyslexia Print Fonts (OpenDyslexic, Lexend, Atkinson Hyperlegible, Andika),
// Letter/A4 @page rules, Bilingual Print Directions (including Arabic dir="rtl"),
// Classroom Bundle (.zip) parity across HTML + .docx, monochrome print CSS & zero raw URLs.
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
const DOCX = require('../packets_docx.js');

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
  expect(html, label + ' no raw http(s) URLs').not.toMatch(/https?:\/\//i);
  expect(html, label + ' no protocol-relative URLs').not.toMatch(/\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
  expect(html, label + ' no @font-face').not.toMatch(/@font-face/i);
  expect(html, label + ' strict script-src none').toContain("script-src 'none'");
  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/i);
  expect(styleMatch, label + ' has style block').toBeTruthy();
  const css = styleMatch[1];
  expect(css, label + ' no rgb/hsl colors').not.toMatch(/\b(?:rgb|rgba|hsl|hsla)\s*\(/i);
  const hexes = (css.match(/#[0-9a-f]{3,8}\b/gi) || []).map((c) => c.toLowerCase());
  expect(hexes.length, label + ' has monochrome hexes').toBeGreaterThan(0);
  for (const hex of hexes) {
    expect(['#000000', '#ffffff', '#808080'], `${label} disallowed print color ${hex}`).toContain(hex);
  }
}

function mountMaker(htmlFile) {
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

  const downloads = [];
  const blobsByUrl = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const u = `blob:https://packets.test/w53-${++seq}`;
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
      // 2026-12-14: packets-print-cards.js joins the two. Since fa4ff5a8f9 a Practice bundle asks for it on demand
      // (ensurePrintCards) to write the teacher script; jsdom loads no script tag, so the bundle waited out 12 s.
      if (src === 'packets_docx.js' || src === 'packets_zip.js' || src === 'packets-print-cards.js') {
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
  const setVal = (id, val) => {
    const node = $(id);
    expect(node, `missing control #${id} in ${htmlFile}`).toBeTruthy();
    if (node.type === 'checkbox') node.checked = !!val;
    else node.value = val;
    node.dispatchEvent(new w.Event('change', { bubbles: true }));
  };

  return { dom, w, d, $, setVal, downloads };
}

describe('Wave 53: Static Invariants & Step 3 Print Controls Across All 4 Makers', () => {
  const MAKERS = [
    { name: 'Choice', html: 'packets-choice.html', js: 'packets-choice.js' },
    { name: 'STEM Lab', html: 'packets-stem-lab.html', js: 'packets-stem-lab.js' },
    { name: 'Life Skills', html: 'packets-life-skills.html', js: 'packets-life-skills.js' },
    { name: 'Manipulatives', html: 'packets-manipulatives.html', js: 'packets-manipulatives.js' },
  ];

  it('enforces zero raw URLs, zero markup sinks, US English, strict CSP, and accessible Step 3 controls on all 4 makers', () => {
    const british = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
    const sinks = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/;
    const rawUrls = /(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/i;

    for (const m of MAKERS) {
      const hSrc = read(m.html);
      const jSrc = read(m.js);
      expect(hSrc, m.html + ' zero raw URLs').not.toMatch(rawUrls);
      expect(jSrc, m.js + ' zero raw URLs').not.toMatch(rawUrls);
      expect(jSrc, m.js + ' zero markup sinks').not.toMatch(sinks);
      expect(hSrc, m.html + ' US English').not.toMatch(british);
      expect(jSrc, m.js + ' US English').not.toMatch(british);
      expect(hSrc, m.html + ' no inline style tag').not.toMatch(/<style\b/i);
      expect(hSrc, m.html + ' no inline style attr').not.toMatch(/\sstyle\s*=/i);

      const doc = new JSDOM(hSrc).window.document;
      const formSel = doc.getElementById('f-ws-form');
      const easierCb = doc.getElementById('f-ws-easier');
      const fontSel = doc.getElementById('f-ws-font');
      const pageSel = doc.getElementById('f-ws-page-size');
      const dlWs = doc.getElementById('download-worksheet');
      const dlBundle = doc.getElementById('download-bundle');

      expect(formSel, m.name + ' #f-ws-form').toBeTruthy();
      expect([...formSel.options].map((o) => o.value)).toEqual(['A', 'B', 'C', 'mix']);
      expect(easierCb, m.name + ' #f-ws-easier').toBeTruthy();
      expect(easierCb.checked).toBe(false);
      expect(fontSel, m.name + ' #f-ws-font').toBeTruthy();
      expect([...fontSel.options].map((o) => o.value)).toEqual(['arial', 'lexend', 'atkinson', 'opendyslexic', 'andika']);
      expect(pageSel, m.name + ' #f-ws-page-size').toBeTruthy();
      expect([...pageSel.options].map((o) => o.value)).toEqual(['letter', 'a4']);
      expect(dlWs && dlWs.getAttribute('type')).toBe('button');
      expect(dlBundle && dlBundle.getAttribute('type')).toBe('button');
    }
  });
});

describe('Wave 53: Choice Maker Print Parity (Forms, Easier, Fonts, A4, Bilingual RTL, Bundle)', () => {
  it('supports Form A/B/C/Mix deterministic shuffling with aligned keys, Easier 2-choice cloze/sort, dyslexia fonts, A4, Arabic RTL, and bundle .zip', async () => {
    const { w, d, $, setVal, downloads } = mountMaker('packets-choice.html');

    // Pick ELA Story Elements Choice Board (has concept_sort with 3 categories, sequence_order, and cloze_short!)
    const elaTpl = d.querySelector('[data-template-id="ela_story_elements_choice"]');
    expect(elaTpl).toBeTruthy();
    elaTpl.click();
    $('next-1').click();

    // Enable Arabic home language in Step 2
    const arCb = d.querySelector('#bilingual-langs input[value="ar"]');
    expect(arCb).toBeTruthy();
    arCb.checked = true;
    arCb.dispatchEvent(new w.Event('change', { bubbles: true }));

    $('next-2').click();
    await until(() => !$('download-docx').hidden && !$('download-bundle').hidden, 'Choice Step 3 ready');

    // Verify Form A vs B vs C vs Mix determinism & key alignment via standalone printable HTML
    const getHtmlFor = async (formVal, extra = {}) => {
      setVal('f-ws-form', formVal);
      if (extra.easier !== undefined) setVal('f-ws-easier', extra.easier);
      if (extra.font !== undefined) setVal('f-ws-font', extra.font);
      if (extra.pageSize !== undefined) setVal('f-ws-page-size', extra.pageSize);
      const before = downloads.length;
      $('download-worksheet').click();
      expect(downloads.length).toBe(before + 1);
      return await downloads[downloads.length - 1].blob.text();
    };

    const htmlA = await getHtmlFor('A', { easier: false, font: 'arial', pageSize: 'letter' });
    const htmlB1 = await getHtmlFor('B', { easier: false, font: 'opendyslexic', pageSize: 'a4' });
    const htmlB2 = await getHtmlFor('B', { easier: false, font: 'opendyslexic', pageSize: 'a4' });
    const htmlC = await getHtmlFor('C', { easier: true, font: 'atkinson', pageSize: 'a4' });
    const htmlMix = await getHtmlFor('mix', { easier: true, font: 'andika', pageSize: 'letter' });

    for (const h of [htmlA, htmlB1, htmlC, htmlMix]) {
      assertStrictMonochromeHtml(h, 'Choice');
    }

    // Deterministic Form B
    expect(htmlB1).toBe(htmlB2);

    const docA = new JSDOM(htmlA).window.document;
    const docB = new JSDOM(htmlB1).window.document;
    const docC = new JSDOM(htmlC).window.document;
    const docMix = new JSDOM(htmlMix).window.document;

    // Form badges
    expect(docA.querySelector('.ws-form-badge')).toBeNull();
    expect(docB.querySelector('.ws-form-badge').textContent).toBe('Form B');
    expect(docC.querySelector('.ws-form-badge').textContent).toBe('Form C');
    expect(docMix.querySelector('.ws-form-badge').textContent).toBe('Mix');

    // Pathway order shuffles across forms and Teacher Answer Key stays aligned with Option 1..3
    const optHeads = (doc) => [...doc.querySelectorAll('.ws-option-head .ws-sub')].map((n) => n.textContent.trim());
    expect(optHeads(docB)).not.toEqual(optHeads(docA));
    expect(optHeads(docC)).not.toEqual(optHeads(docA));
    expect(optHeads(docC)).not.toEqual(optHeads(docB));
    const keyTextB = docB.querySelector('.ws-key').textContent;
    expect(keyTextB).toContain('Form B');
    const firstOptBTitle = optHeads(docB)[0].replace(/^Option 1:\s*/, '');
    expect(keyTextB).toContain('Option 1 (' + firstOptBTitle + ')');

    // Easier 2-choice on Cloze & 3-category Concept Sort
    const clozeItemsC = [...docC.querySelectorAll('.ws-cloze-item')];
    expect(clozeItemsC.length).toBeGreaterThan(0);
    for (const li of clozeItemsC) {
      expect(li.querySelectorAll('.ws-choice-item')).toHaveLength(2);
    }
    const sortChipsC = [...docC.querySelectorAll('.ws-card-chip')];
    expect(sortChipsC.every((li) => /\[Choose: .+ \/ .+\]/.test(li.textContent))).toBe(true);

    // Fonts & @page size
    expect(htmlA).toContain('@page { size: letter; margin: 12mm; }');
    expect(htmlB1).toContain('@page { size: A4; margin: 12mm; }');
    expect(htmlB1).toContain('OpenDyslexic');
    expect(htmlC).toContain('Atkinson Hyperlegible');
    expect(htmlMix).toContain('Andika');

    // Bilingual RTL Arabic directions box
    const arBox = docB.querySelector('.ws-bilingual-box[lang="ar"]');
    expect(arBox).toBeTruthy();
    expect(arBox.getAttribute('dir')).toBe('rtl');
    expect(arBox.textContent).toContain('\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a');

    // Classroom Bundle .zip honors Form C, Easier, Atkinson Hyperlegible, A4, and Arabic bilingual in BOTH HTML and .docx!
    setVal('f-ws-form', 'C');
    setVal('f-ws-easier', true);
    setVal('f-ws-font', 'lexend');
    setVal('f-ws-page-size', 'a4');

    const beforeBundle = downloads.length;
    $('download-bundle').click();
    await until(() => downloads.length > beforeBundle, 'Choice classroom bundle download');
    const bundleDl = downloads[downloads.length - 1];
    expect(bundleDl.name).toMatch(/-classroom-bundle\.zip$/);
    const bundleBytes = new Uint8Array(await bundleDl.blob.arrayBuffer());
    const files = parseZipToMap(bundleBytes);
    expect(Object.keys(files).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Worksheet-Student.html',
      '03-Worksheet-With-Key.html',
      '04-Worksheet-Editable.docx',
      // 2026-12-14: a Practice bundle also carries the Direct Instruction teacher script (fa4ff5a8f9, packets-choice.js).
      '05-Teacher-Script.html',
    ]);

    const dec = new TextDecoder('utf-8');
    expect(dec.decode(files['05-Teacher-Script.html'])).toMatch(/^<!doctype html>/i);
    expect(dec.decode(files['00-README.txt'])).toContain('05-Teacher-Script.html');
    const bundledTeacherHtml = dec.decode(files['03-Worksheet-With-Key.html']);
    expect(bundledTeacherHtml).toContain('Form C');
    expect(bundledTeacherHtml).toContain('Lexend');
    expect(bundledTeacherHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(bundledTeacherHtml).toContain('dir="rtl"');

    const bundledDocx = readDocxXml(files['04-Worksheet-Editable.docx']);
    expect(bundledDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(bundledDocx.stylesXml).toContain('w:ascii="Lexend"');
    expect(bundledDocx.docXml).toContain('Form C');
    expect(bundledDocx.docXml).toContain('\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a');

    // Verify exact .docx option keys exported
    const docxOpts = w.AlloChoicePrint.buildDocxOptions();
    expect(docxOpts.fontFamily).toBe('Lexend');
    expect(docxOpts.pageSize).toBe('a4');
    expect(docxOpts.bilingualLang).toBe('ar');
    expect(docxOpts.bilingual && docxOpts.bilingual.dir).toBe('rtl');
  }, 30000);
});

describe('Wave 53: STEM Lab Maker Print Parity (Forms, Easier, Fonts, A4, Bilingual RTL, Bundle)', () => {
  it('supports Form A/B/C/Mix deterministic shuffling, Easier 2-choice MC & angle classify, dyslexia fonts, A4, Arabic RTL, and bundle .zip', async () => {
    const { w, d, $, setVal, downloads } = mountMaker('packets-stem-lab.html');

    // Default Circuit Lab has MC questions with >2 choices; add Arabic home language in Step 2
    $('next-1').click();
    const arCb = d.querySelector('#bilingual-langs input[value="ar"]');
    expect(arCb).toBeTruthy();
    arCb.checked = true;
    arCb.dispatchEvent(new w.Event('change', { bubbles: true }));
    $('next-2').click();
    await until(() => !$('download-docx').hidden && !$('download-bundle').hidden, 'STEM Lab Step 3 ready');

    const dlHtml = async (formVal, easier, font, pageSize) => {
      setVal('f-ws-form', formVal);
      setVal('f-ws-easier', easier);
      setVal('f-ws-font', font);
      setVal('f-ws-page-size', pageSize);
      const before = downloads.length;
      $('download-worksheet').click();
      expect(downloads.length).toBe(before + 1);
      return await downloads[downloads.length - 1].blob.text();
    };

    const htmlA = await dlHtml('A', false, 'arial', 'letter');
    const htmlB1 = await dlHtml('B', false, 'opendyslexic', 'a4');
    const htmlB2 = await dlHtml('B', false, 'opendyslexic', 'a4');
    const htmlC = await dlHtml('C', true, 'lexend', 'a4');
    const htmlMix = await dlHtml('mix', true, 'andika', 'letter');

    for (const h of [htmlA, htmlB1, htmlC, htmlMix]) assertStrictMonochromeHtml(h, 'STEM Lab');
    expect(htmlB1).toBe(htmlB2);

    const docA = new JSDOM(htmlA).window.document;
    const docB = new JSDOM(htmlB1).window.document;
    const docC = new JSDOM(htmlC).window.document;
    const docMix = new JSDOM(htmlMix).window.document;

    expect(docA.querySelector('.ws-form-badge')).toBeNull();
    expect(docB.querySelector('.ws-form-badge').textContent).toBe('Form B');
    expect(docC.querySelector('.ws-form-badge').textContent).toBe('Form C');
    expect(docMix.querySelector('.ws-form-badge').textContent).toBe('Mix');

    const prompts = (doc) => [...doc.querySelectorAll('.ws-q-prompt')].map((n) => n.textContent.trim());
    expect(prompts(docB)).not.toEqual(prompts(docA));
    expect(prompts(docC)).not.toEqual(prompts(docA));
    expect(prompts(docC)).not.toEqual(prompts(docB));

    // Easier 2-choice trims MC questions to 2 options and keeps the answer key aligned!
    const mcQuestionsC = [...docC.querySelectorAll('.ws-q')].filter((q) => q.querySelector('.ws-choices'));
    expect(mcQuestionsC.length).toBeGreaterThan(0);
    const keyLinesC = [...docC.querySelectorAll('.ws-key-list li')].map((li) => li.textContent.trim());
    const allQsC = [...docC.querySelectorAll('.ws-q')];
    allQsC.forEach((qNode, idx) => {
      const chNodes = [...qNode.querySelectorAll('.ws-choice-item')];
      if (chNodes.length) {
        expect(chNodes).toHaveLength(2);
        const keyLine = keyLinesC.find((l) => l.startsWith('Item ' + (idx + 1) + ':'));
        expect(keyLine).toBeTruthy();
        const ansVal = keyLine.replace(/^Item \d+:\s*/, '').trim().toLowerCase();
        expect(chNodes.map((c) => c.textContent.trim().toLowerCase())).toContain(ansVal);
      }
    });

    // Arabic RTL directions & A4 + dyslexia fonts
    expect(docB.querySelector('.ws-bilingual-box[lang="ar"]').getAttribute('dir')).toBe('rtl');
    expect(htmlB1).toContain('@page { size: A4; margin: 12mm; }');
    expect(htmlB1).toContain('OpenDyslexic');
    expect(htmlC).toContain('Lexend');
    expect(htmlMix).toContain('Andika');

    // Bundle .zip honors Form C, Easier, Atkinson Hyperlegible, A4, and Arabic RTL in HTML + .docx
    setVal('f-ws-form', 'C');
    setVal('f-ws-easier', true);
    setVal('f-ws-font', 'atkinson');
    setVal('f-ws-page-size', 'a4');
    const beforeBundle = downloads.length;
    $('download-bundle').click();
    await until(() => downloads.length > beforeBundle, 'STEM Lab bundle download');
    const files = parseZipToMap(new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer()));
    expect(Object.keys(files).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Worksheet-Student.html',
      '03-Worksheet-With-Key.html',
      '04-Worksheet-Editable.docx',
      '05-CER-Lab-Report.html',
      '06-CER-Lab-Report.docx',
      '07-Teacher-DI-Script.html',
    ]);
    const bundledDocx = readDocxXml(files['04-Worksheet-Editable.docx']);
    expect(bundledDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(bundledDocx.stylesXml).toContain('w:ascii="Atkinson Hyperlegible"');
    expect(bundledDocx.docXml).toContain('Form C');
    expect(bundledDocx.docXml).toContain('\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a');

    // Also verify Geometry classify_angle 4-choice -> 2-choice trimming
    $('back-3').click();
    $('back-2').click();
    const angleStarter = d.querySelector('[data-starter-id="geom_angles_triangles"]');
    expect(angleStarter).toBeTruthy();
    angleStarter.click();
    $('next-1').click();
    $('next-2').click();
    await until(() => !$('download-worksheet').hidden, 'STEM Geometry Step 3 ready');
    const geoHtml = await dlHtml('B', true, 'andika', 'a4');
    const geoDoc = new JSDOM(geoHtml).window.document;
    const angleQs = [...geoDoc.querySelectorAll('.ws-q')].filter((q) => q.querySelector('.ws-choices'));
    expect(angleQs.length).toBeGreaterThan(0);
    for (const aq of angleQs) {
      expect(aq.querySelectorAll('.ws-choice-item')).toHaveLength(2);
    }
    expect(geoHtml).toContain('Andika');
  }, 30000);
});

describe('Wave 53: Life Skills Maker Print Parity (Forms, Easier, Fonts, A4, Bilingual RTL, Bundle)', () => {
  it('supports Form A/B/C/Mix deterministic shuffling, Easier 2-choice on signs/scenarios, dyslexia fonts, A4, Arabic RTL, and bundle .zip', async () => {
    const { w, d, $, setVal, downloads } = mountMaker('packets-life-skills.html');

    // Select Community & Emergency Signs (multi-scenario, >2 choices per sign)
    const signsCard = d.querySelector('[data-starter-id="ls_community_signs"]');
    expect(signsCard).toBeTruthy();
    signsCard.click();
    $('next-1').click();

    // Enable Spanish + Arabic home languages
    const esCb = d.querySelector('#bilingual-langs input[value="es"]');
    const arCb = d.querySelector('#bilingual-langs input[value="ar"]');
    esCb.checked = true;
    esCb.dispatchEvent(new w.Event('change', { bubbles: true }));
    arCb.checked = true;
    arCb.dispatchEvent(new w.Event('change', { bubbles: true }));

    $('next-2').click();
    await until(() => !$('download-docx').hidden && !$('download-bundle').hidden, 'Life Skills Step 3 ready');

    const dlHtml = async (formVal, easier, font, pageSize) => {
      setVal('f-ws-form', formVal);
      setVal('f-ws-easier', easier);
      setVal('f-ws-font', font);
      setVal('f-ws-page-size', pageSize);
      const before = downloads.length;
      $('download-worksheet').click();
      expect(downloads.length).toBe(before + 1);
      return await downloads[downloads.length - 1].blob.text();
    };

    const htmlA = await dlHtml('A', false, 'arial', 'letter');
    const htmlB1 = await dlHtml('B', false, 'opendyslexic', 'a4');
    const htmlB2 = await dlHtml('B', false, 'opendyslexic', 'a4');
    const htmlC = await dlHtml('C', true, 'lexend', 'a4');
    const htmlMix = await dlHtml('mix', true, 'andika', 'letter');

    for (const h of [htmlA, htmlB1, htmlC, htmlMix]) assertStrictMonochromeHtml(h, 'Life Skills');
    expect(htmlB1).toBe(htmlB2);

    const docA = new JSDOM(htmlA).window.document;
    const docB = new JSDOM(htmlB1).window.document;
    const docC = new JSDOM(htmlC).window.document;
    const docMix = new JSDOM(htmlMix).window.document;

    expect(docA.querySelector('.ws-form-badge')).toBeNull();
    expect(docB.querySelector('.ws-form-badge').textContent).toBe('Form B');
    expect(docC.querySelector('.ws-form-badge').textContent).toBe('Form C');
    expect(docMix.querySelector('.ws-form-badge').textContent).toBe('Mix');

    const signHeads = (doc) => [...doc.querySelectorAll('.ws-sign-head')].map((n) => n.textContent.trim());
    expect(signHeads(docB)).not.toEqual(signHeads(docA));
    expect(signHeads(docC)).not.toEqual(signHeads(docA));
    expect(signHeads(docC)).not.toEqual(signHeads(docB));

    // Easier 2-choice trims every sign card from 3+ choices to 2, and Teacher Answer Key stays 100% aligned!
    const cardsC = [...docC.querySelectorAll('.ws-card')];
    const keyLinesC = [...docC.querySelectorAll('.ws-key-list li')].map((li) => li.textContent.trim());
    expect(cardsC.length).toBeGreaterThanOrEqual(3);
    cardsC.forEach((card, idx) => {
      const chTexts = [...card.querySelectorAll('.ws-choice-item')].map((n) => n.textContent.trim());
      expect(chTexts).toHaveLength(2);
      const ansLine = keyLinesC[idx].replace(/^Scenario \d+:\s*/, '').replace(/\.$/, '').trim();
      expect(chTexts).toContain(ansLine);
    });

    // Both Spanish (ltr) and Arabic (rtl) bilingual boxes rendered
    expect(docB.querySelector('.ws-bilingual-box[lang="es"]').getAttribute('dir')).toBe('ltr');
    expect(docB.querySelector('.ws-bilingual-box[lang="ar"]').getAttribute('dir')).toBe('rtl');
    expect(htmlB1).toContain('OpenDyslexic');
    expect(htmlB1).toContain('@page { size: A4; margin: 12mm; }');
    expect(htmlC).toContain('Lexend');
    expect(htmlMix).toContain('Andika');

    // Bundle .zip honors Form B, Easier, OpenDyslexic, A4, and bilingual directions in HTML + .docx
    setVal('f-ws-form', 'B');
    setVal('f-ws-easier', true);
    setVal('f-ws-font', 'opendyslexic');
    setVal('f-ws-page-size', 'a4');
    const beforeBundle = downloads.length;
    $('download-bundle').click();
    await until(() => downloads.length > beforeBundle, 'Life Skills bundle download');
    const files = parseZipToMap(new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer()));
    expect(Object.keys(files).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Worksheet-Student.html',
      '03-Worksheet-With-Key.html',
      '04-Worksheet-Editable.docx',
      '05-Teacher-DI-Script.html',
    ]);
    const bundledDocx = readDocxXml(files['04-Worksheet-Editable.docx']);
    expect(bundledDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(bundledDocx.stylesXml).toContain('w:ascii="OpenDyslexic"');
    expect(bundledDocx.docXml).toContain('Form B');
    expect(bundledDocx.docXml).toContain('Home-Language Directions');

    const docxOpts = w.AlloLifeSkillsPrint.buildDocxOptions();
    expect(docxOpts.fontFamily).toBe('OpenDyslexic');
    expect(docxOpts.pageSize).toBe('a4');
    expect(docxOpts.bilingualLang).toBe('es');
    expect(docxOpts.bilingual).toBeTruthy();
  }, 30000);
});

describe('Wave 53: Manipulatives Maker Print Parity (Forms, Easier, Fonts, A4, Bilingual RTL, Bundle)', () => {
  it('supports Form A/B/C/Mix deterministic shuffling, Easier 2-choice fraction comparison, dyslexia fonts, A4, Arabic RTL, and bundle .zip', async () => {
    const { w, d, $, setVal, downloads } = mountMaker('packets-manipulatives.html');

    // Select Fraction Bars and enter 4 compare problems (3 choices: <, =, >)
    const fbRadio = d.querySelector('input[name="activity"][value="manip_fraction_bars"]');
    fbRadio.checked = true;
    fbRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    $('next-1').click();

    const itemsArea = $('f-items');
    itemsArea.value = [
      'compare | 1/2 > 1/4 | Compare 1/2 and 1/4.',
      'compare | 2/4 = 1/2 | Compare 2/4 and 1/2.',
      'compare | 1/3 < 2/3 | Compare 1/3 and 2/3.',
      'compare | 3/4 > 2/4 | Compare 3/4 and 2/4.',
    ].join('\n');
    itemsArea.dispatchEvent(new w.Event('input', { bubbles: true }));

    // Enable Arabic home language
    const arCb = d.querySelector('#bilingual-langs input[value="ar"]');
    expect(arCb).toBeTruthy();
    arCb.checked = true;
    arCb.dispatchEvent(new w.Event('change', { bubbles: true }));

    $('next-2').click();
    await until(() => !$('download-docx').hidden && !$('download-bundle').hidden, 'Manipulatives Step 3 ready');

    const dlHtml = async (formVal, easier, font, pageSize) => {
      setVal('f-ws-form', formVal);
      setVal('f-ws-easier', easier);
      setVal('f-ws-font', font);
      setVal('f-ws-page-size', pageSize);
      const before = downloads.length;
      $('download-worksheet').click();
      expect(downloads.length).toBe(before + 1);
      return await downloads[downloads.length - 1].blob.text();
    };

    const htmlA = await dlHtml('A', false, 'arial', 'letter');
    const htmlB1 = await dlHtml('B', false, 'atkinson', 'a4');
    const htmlB2 = await dlHtml('B', false, 'atkinson', 'a4');
    const htmlC = await dlHtml('C', true, 'opendyslexic', 'a4');
    const htmlMix = await dlHtml('mix', true, 'andika', 'letter');

    for (const h of [htmlA, htmlB1, htmlC, htmlMix]) assertStrictMonochromeHtml(h, 'Manipulatives');
    expect(htmlB1).toBe(htmlB2);

    const docA = new JSDOM(htmlA).window.document;
    const docB = new JSDOM(htmlB1).window.document;
    const docC = new JSDOM(htmlC).window.document;
    const docMix = new JSDOM(htmlMix).window.document;

    expect(docA.querySelector('.ws-form-badge')).toBeNull();
    expect(docB.querySelector('.ws-form-badge').textContent).toBe('Form B');
    expect(docC.querySelector('.ws-form-badge').textContent).toBe('Form C');
    expect(docMix.querySelector('.ws-form-badge').textContent).toBe('Mix');

    const prompts = (doc) => [...doc.querySelectorAll('.ws-card .ws-prompt')].map((n) => n.textContent.replace(/^\d+\.\s*/, '').trim());
    expect(prompts(docB)).not.toEqual(prompts(docA));
    expect(prompts(docC)).not.toEqual(prompts(docA));
    expect(prompts(docC)).not.toEqual(prompts(docB));

    // Easier 2-choice trims comparison options from 3 to 2 and keeps Teacher Answer Key aligned!
    const cardsC = [...docC.querySelectorAll('.ws-card')];
    const keyLinesC = [...docC.querySelectorAll('.ws-key-list li')].map((li) => li.textContent.trim());
    expect(cardsC).toHaveLength(4);
    cardsC.forEach((card, idx) => {
      const chTexts = [...card.querySelectorAll('.ws-choice-item')].map((n) => n.textContent.trim());
      expect(chTexts).toHaveLength(2);
      const ansSym = keyLinesC[idx].replace(/^Problem \d+:\s*/, '').trim();
      expect(chTexts.some((t) => t.includes('(' + ansSym + ')'))).toBe(true);
    });

    // Arabic RTL directions & A4 + dyslexia fonts
    expect(docB.querySelector('.ws-bilingual-box[lang="ar"]').getAttribute('dir')).toBe('rtl');
    expect(htmlB1).toContain('@page { size: A4; margin: 12mm; }');
    expect(htmlB1).toContain('Atkinson Hyperlegible');
    expect(htmlC).toContain('OpenDyslexic');
    expect(htmlMix).toContain('Andika');

    // Bundle .zip honors Form C, Easier, Andika, A4, and Arabic RTL in HTML + .docx
    setVal('f-ws-form', 'C');
    setVal('f-ws-easier', true);
    setVal('f-ws-font', 'andika');
    setVal('f-ws-page-size', 'a4');
    const beforeBundle = downloads.length;
    $('download-bundle').click();
    await until(() => downloads.length > beforeBundle, 'Manipulatives bundle download');
    const files = parseZipToMap(new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer()));
    expect(Object.keys(files).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Worksheet-Student.html',
      '03-Worksheet-With-Key.html',
      '04-Worksheet-Editable.docx',
      '05-Teacher-Script.html',
    ]);
    const dec = new TextDecoder('utf-8');
    const bundledStudentHtml = dec.decode(files['02-Worksheet-Student.html']);
    expect(bundledStudentHtml).toContain('Form C');
    expect(bundledStudentHtml).toContain('Andika');
    expect(bundledStudentHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(bundledStudentHtml).toContain('dir="rtl"');
    expect(bundledStudentHtml).not.toContain('Teacher Answer Key');

    const bundledDocx = readDocxXml(files['04-Worksheet-Editable.docx']);
    expect(bundledDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(bundledDocx.stylesXml).toContain('w:ascii="Andika"');
    expect(bundledDocx.docXml).toContain('Form C');
    expect(bundledDocx.docXml).toContain('\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a');

    const docxOpts = w.AlloManipulativesPrint.buildDocxOptions();
    expect(docxOpts.fontFamily).toBe('Andika');
    expect(docxOpts.pageSize).toBe('a4');
    expect(docxOpts.bilingualLang).toBe('ar');
    expect(docxOpts.bilingual && docxOpts.bilingual.dir).toBe('rtl');
  }, 30000);
});
