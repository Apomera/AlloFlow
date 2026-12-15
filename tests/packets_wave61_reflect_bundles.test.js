// @vitest-environment jsdom
// Wave 61: Optional UDL Self-Reflection Footer (#f-ws-reflection, default false) across
// Math Fact Practice, Choice, CBM-Maze, Life Skills, and Manipulatives (HTML + DOCX + Classroom Bundles)
// + Upgraded Vocabulary Classroom Bundle (.zip) with Frayer Model HTML/DOCX & 2-Sided Study Flashcards HTML.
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

const PNG_1X1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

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

function assertSelfReflectionHtmlPresent(html, label, keySelector = '.ws-key') {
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
  const keyNode = doc.querySelector(keySelector);
  if (keyNode) {
    // Reflection strip must appear before the Teacher Answer Key page break
    expect(Boolean(box.compareDocumentPosition(keyNode) & 4), label + ' reflection before teacher key').toBe(true);
  }
}

function assertSelfReflectionHtmlAbsent(html, label) {
  assertStrictMonochromeHtml(html, label);
  const doc = new JSDOM(html).window.document;
  expect(doc.querySelector('.ws-self-reflect'), label + ' no .ws-self-reflect when off').toBeNull();
  expect(html, label + ' no reflection heading when off').not.toContain('How did this feel?');
}

function mountMaker(htmlFile, opts = {}) {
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
      w.localStorage.setItem(k, v);
    }
  }

  const downloads = [];
  const blobsByUrl = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const u = `blob:https://packets.test/w61-${++seq}`;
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
      // 2026-12-14: packets-print-cards.js joins the two. Since fa4ff5a8f9 a Practice bundle asks for it on demand
      // (ensurePrintCards) to write the teacher script; jsdom loads no script tag, so the bundle waited out 12 s.
      if (src === 'packets_docx.js' || src === 'packets_zip.js' || src === 'packets-print-cards.js') {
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
    if (src === 'packets_vocab_bank_en.js') {
      w.eval(read('tests/fixtures/packets_vocab_bank_fixture.js'));
      continue;
    }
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
    expect(node, `missing control #${id} in ${htmlFile}`).toBeTruthy();
    if (node.type === 'checkbox') node.checked = !!val;
    else node.value = val;
    node.dispatchEvent(new w.Event('change', { bubbles: true }));
  };

  return { dom, w, d, $, setVal, downloads };
}

describe('Wave 61 Static Invariants: 5 Makers + Vocab', () => {
  const MAKERS = [
    { name: 'Math Fact Practice', html: 'packets-math-practice.html', js: 'packets-math-practice.js', scripts: 9 },
    { name: 'Choice', html: 'packets-choice.html', js: 'packets-choice.js', scripts: 10 },
    // 2026-11-29: 12, with packets_vocab_media.js for read aloud and packets_check_directions.js (Hear the directions on a Maze check).
    { name: 'CBM-Maze', html: 'packets-maze.html', js: 'packets-maze.js', scripts: 12 },
    // 2026-12-12: 9 initial scripts (packets_read_aloud_life_skills.js & packets_read_aloud_manipulatives.js load on demand when building with Read aloud on).
    { name: 'Life Skills', html: 'packets-life-skills.html', js: 'packets-life-skills.js', scripts: 9 },
    { name: 'Manipulatives', html: 'packets-manipulatives.html', js: 'packets-manipulatives.js', scripts: 9 },
  ];

  it('adds #f-ws-reflection (unchecked by default) with zero inline style="", unchanged script counts, zero raw URLs, and US English', () => {
    const rawUrls = /(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/i;
    const british = /practis|standardis|licence|colour|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

    for (const m of MAKERS) {
      const hSrc = read(m.html);
      const jSrc = read(m.js);
      expect(hSrc, m.html + ' zero raw URLs').not.toMatch(rawUrls);
      expect(jSrc, m.js + ' zero raw URLs').not.toMatch(rawUrls);
      expect(hSrc, m.html + ' US English').not.toMatch(british);
      expect(jSrc, m.js + ' US English').not.toMatch(british);
      expect(hSrc, m.html + ' no inline style tag').not.toMatch(/<style\b/i);
      expect(hSrc, m.html + ' no inline style attr').not.toMatch(/\sstyle\s*=/i);

      const doc = new JSDOM(hSrc).window.document;
      expect(doc.querySelectorAll('script'), m.name + ' script count unchanged').toHaveLength(m.scripts);
      const cb = doc.getElementById('f-ws-reflection');
      expect(cb, m.name + ' #f-ws-reflection present').toBeTruthy();
      expect(cb.type).toBe('checkbox');
      expect(cb.checked).toBe(false);
      const lbl = cb.closest('label') || doc.querySelector('label[for="f-ws-reflection"]');
      expect(lbl, m.name + ' #f-ws-reflection labeled').toBeTruthy();
      expect(lbl.textContent).toContain('Include student self-reflection footer');
    }

    const vocabJs = read('packets-vocab.js');
    expect(vocabJs).not.toMatch(rawUrls);
    expect(vocabJs).not.toMatch(british);
  });
});

describe('Wave 61 Task 1: Optional UDL Self-Reflection Footer Across All 5 Worksheet Makers', () => {
  it('Math Fact Practice: off by default, renders monochrome strip + DOCX + Classroom Bundle when #f-ws-reflection is checked', async () => {
    const { w, d, $, setVal, downloads } = mountMaker('packets-math-practice.html', { preloadDocx: true });

    // Select Addition -> first set -> Step 2 -> CCC -> Step 3
    const addRadio = d.querySelector('input[name="kind"][value="add"]');
    addRadio.checked = true;
    addRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const firstSet = d.querySelector('#sets input[name="set"]');
    firstSet.checked = true;
    firstSet.dispatchEvent(new w.Event('change', { bubbles: true }));
    $('next-1').click();
    const cccRadio = d.querySelector('input[name="method"][value="ccc"]');
    cccRadio.checked = true;
    cccRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    $('next-2').click();
    await until(() => !$('download-worksheet').hidden && !$('download-bundle').hidden, 'Math Step 3 ready');

    // Off by default
    expect($('f-ws-reflection').checked).toBe(false);
    let before = downloads.length;
    $('download-worksheet').click();
    expect(downloads.length).toBe(before + 1);
    const htmlOff = await downloads[downloads.length - 1].blob.text();
    assertSelfReflectionHtmlAbsent(htmlOff, 'Math off');

    // Check #f-ws-reflection -> persists in localStorage, appears in HTML, DOCX, and Bundle
    setVal('f-ws-reflection', true);
    const savedStore = JSON.parse(w.localStorage.getItem('alloflow-packets-math-practice/1'));
    expect(savedStore.wsReflection).toBe(true);
    expect(d.querySelector('#paper .ws-self-reflect[data-self-reflection="true"]')).toBeTruthy();

    before = downloads.length;
    $('download-worksheet').click();
    expect(downloads.length).toBe(before + 1);
    const htmlOn = await downloads[downloads.length - 1].blob.text();
    assertSelfReflectionHtmlPresent(htmlOn, 'Math on', 'section.answer-key');

    // Standalone DOCX
    before = downloads.length;
    $('download-docx').click();
    await until(() => downloads.length > before, 'Math DOCX download');
    const mathDocx = readDocxXml(new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer()));
    expect(mathDocx.docXml).toContain('How did this feel?');
    expect(mathDocx.docXml).toContain('One thing I noticed or want to ask:');

    // Classroom Bundle .zip
    before = downloads.length;
    $('download-bundle').click();
    await until(() => downloads.length > before, 'Math bundle download');
    const files = parseZipToMap(new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer()));
    const dec = new TextDecoder('utf-8');
    assertSelfReflectionHtmlPresent(dec.decode(files['02-Worksheet-Scaffolded.html']), 'Math bundle scaffolded');
    assertSelfReflectionHtmlPresent(dec.decode(files['03-Worksheet-Independent.html']), 'Math bundle independent');
    assertSelfReflectionHtmlPresent(dec.decode(files['04-Teacher-Answer-Key.html']), 'Math bundle key', 'section.answer-key');
    expect(readDocxXml(files['05-Worksheet-Scaffolded.docx']).docXml).toContain('How did this feel?');
    expect(readDocxXml(files['06-Worksheet-Independent.docx']).docXml).toContain('How did this feel?');
  }, 30000);

  it('Choice Maker: off by default, renders monochrome strip + DOCX + Classroom Bundle when #f-ws-reflection is checked', async () => {
    const { w, d, $, setVal, downloads } = mountMaker('packets-choice.html', { preloadDocx: true });
    $('next-1').click();
    $('next-2').click();
    await until(() => !$('download-worksheet').hidden && !$('download-bundle').hidden, 'Choice Step 3 ready');

    expect($('f-ws-reflection').checked).toBe(false);
    let before = downloads.length;
    $('download-worksheet').click();
    expect(downloads.length).toBe(before + 1);
    assertSelfReflectionHtmlAbsent(await downloads[downloads.length - 1].blob.text(), 'Choice off');
    expect(w.AlloChoicePrint.buildDocxOptions().selfReflection).toBe(false);

    setVal('f-ws-reflection', true);
    expect(JSON.parse(w.localStorage.getItem('alloflow-packets-choice/1')).wsReflection).toBe(true);
    expect(d.querySelector('#paper-choice-sheet .ws-self-reflect[data-self-reflection="true"]')).toBeTruthy();

    before = downloads.length;
    $('download-worksheet').click();
    expect(downloads.length).toBe(before + 1);
    assertSelfReflectionHtmlPresent(await downloads[downloads.length - 1].blob.text(), 'Choice on', '.ws-key');
    expect(w.AlloChoicePrint.buildDocxOptions().selfReflection).toBe(true);

    before = downloads.length;
    $('download-bundle').click();
    await until(() => downloads.length > before, 'Choice bundle download');
    const files = parseZipToMap(new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer()));
    const dec = new TextDecoder('utf-8');
    assertSelfReflectionHtmlPresent(dec.decode(files['02-Worksheet-Student.html']), 'Choice bundle student');
    assertSelfReflectionHtmlPresent(dec.decode(files['03-Worksheet-With-Key.html']), 'Choice bundle with key', '.ws-key');
    const docxXml = readDocxXml(files['04-Worksheet-Editable.docx']).docXml;
    expect(docxXml).toContain('How did this feel?');
    expect(docxXml).toContain('One thing I noticed or want to ask:');
  }, 30000);

  it('CBM-Maze Maker: off by default, renders monochrome strip + DOCX + Classroom Bundle (student sheet only, not key-only) when #f-ws-reflection is checked', async () => {
    const { w, d, $, setVal, downloads } = mountMaker('packets-maze.html', { preloadDocx: true });
    $('next-1').click();
    $('next-2').click();
    await until(() => !$('download-docx').hidden && !$('download-bundle').hidden, 'Maze Step 3 ready');

    expect($('f-ws-reflection').checked).toBe(false);
    assertSelfReflectionHtmlAbsent(w.AlloMazePrint.buildPrintableMazeHtml(), 'Maze off');
    expect(w.AlloMazePrint.buildDocxModelAndOpts().options.selfReflection).toBe(false);

    setVal('f-ws-reflection', true);
    expect(JSON.parse(w.localStorage.getItem('alloflow-packets-maze/1')).wsReflection).toBe(true);
    expect(d.querySelector('#paper-maze-sheet .paper-maze-student .ws-self-reflect[data-self-reflection="true"]')).toBeTruthy();

    assertSelfReflectionHtmlPresent(w.AlloMazePrint.buildPrintableMazeHtml(), 'Maze on', '.ws-key');
    expect(w.AlloMazePrint.buildDocxModelAndOpts().options.selfReflection).toBe(true);
    expect(w.AlloMazePrint.buildDocxModelAndOpts().payload.selfReflection).toBe(true);

    const before = downloads.length;
    $('download-bundle').click();
    await until(() => downloads.length > before, 'Maze bundle download');
    const files = parseZipToMap(new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer()));
    const dec = new TextDecoder('utf-8');
    assertSelfReflectionHtmlPresent(dec.decode(files['02-Maze-Student-Worksheet.html']), 'Maze bundle student');
    assertSelfReflectionHtmlAbsent(dec.decode(files['03-Maze-Teacher-Key.html']), 'Maze bundle key-only');
    const docxXml = readDocxXml(files['04-Maze-Editable.docx']).docXml;
    expect(docxXml).toContain('How did this feel?');
    expect(docxXml).toContain('One thing I noticed or want to ask:');
  }, 30000);

  it('Life Skills Maker: off by default, renders monochrome strip + DOCX + Classroom Bundle when #f-ws-reflection is checked', async () => {
    const { w, d, $, setVal, downloads } = mountMaker('packets-life-skills.html', { preloadDocx: true });
    $('next-1').click();
    $('next-2').click();
    await until(() => !$('download-worksheet').hidden && !$('download-bundle').hidden, 'Life Skills Step 3 ready');

    expect($('f-ws-reflection').checked).toBe(false);
    let before = downloads.length;
    $('download-worksheet').click();
    assertSelfReflectionHtmlAbsent(await downloads[downloads.length - 1].blob.text(), 'Life Skills off');
    expect(w.AlloLifeSkillsPrint.buildDocxOptions().selfReflection).toBe(false);

    setVal('f-ws-reflection', true);
    expect(JSON.parse(w.localStorage.getItem('alloflow-packets-life-skills/1')).wsReflection).toBe(true);
    expect(d.querySelector('#paper-ls-sheet .ws-self-reflect[data-self-reflection="true"]')).toBeTruthy();

    before = downloads.length;
    $('download-worksheet').click();
    assertSelfReflectionHtmlPresent(await downloads[downloads.length - 1].blob.text(), 'Life Skills on', '.ws-key');
    expect(w.AlloLifeSkillsPrint.buildDocxOptions().selfReflection).toBe(true);

    before = downloads.length;
    $('download-bundle').click();
    await until(() => downloads.length > before, 'Life Skills bundle download');
    const files = parseZipToMap(new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer()));
    const dec = new TextDecoder('utf-8');
    assertSelfReflectionHtmlPresent(dec.decode(files['02-Worksheet-Student.html']), 'Life Skills bundle student');
    assertSelfReflectionHtmlPresent(dec.decode(files['03-Worksheet-With-Key.html']), 'Life Skills bundle with key', '.ws-key');
    const docxXml = readDocxXml(files['04-Worksheet-Editable.docx']).docXml;
    expect(docxXml).toContain('How did this feel?');
    expect(docxXml).toContain('One thing I noticed or want to ask:');
  }, 30000);

  it('Manipulatives Maker: off by default, renders monochrome strip + DOCX + Classroom Bundle when #f-ws-reflection is checked', async () => {
    const { w, d, $, setVal, downloads } = mountMaker('packets-manipulatives.html', { preloadDocx: true });
    $('next-1').click();
    $('next-2').click();
    await until(() => !$('download-worksheet').hidden && !$('download-bundle').hidden, 'Manipulatives Step 3 ready');

    expect($('f-ws-reflection').checked).toBe(false);
    let before = downloads.length;
    $('download-worksheet').click();
    assertSelfReflectionHtmlAbsent(await downloads[downloads.length - 1].blob.text(), 'Manipulatives off');
    expect(w.AlloManipulativesPrint.buildDocxOptions().selfReflection).toBe(false);

    setVal('f-ws-reflection', true);
    expect(JSON.parse(w.localStorage.getItem('alloflow-packets-manipulatives/1')).wsReflection).toBe(true);
    expect(d.querySelector('#paper-manip-sheet .ws-self-reflect[data-self-reflection="true"]')).toBeTruthy();

    before = downloads.length;
    $('download-worksheet').click();
    assertSelfReflectionHtmlPresent(await downloads[downloads.length - 1].blob.text(), 'Manipulatives on', '.ws-key');
    expect(w.AlloManipulativesPrint.buildDocxOptions().selfReflection).toBe(true);

    before = downloads.length;
    $('download-bundle').click();
    await until(() => downloads.length > before, 'Manipulatives bundle download');
    const files = parseZipToMap(new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer()));
    const dec = new TextDecoder('utf-8');
    assertSelfReflectionHtmlPresent(dec.decode(files['02-Worksheet-Student.html']), 'Manipulatives bundle student');
    assertSelfReflectionHtmlPresent(dec.decode(files['03-Worksheet-With-Key.html']), 'Manipulatives bundle with key', '.ws-key');
    const docxXml = readDocxXml(files['04-Worksheet-Editable.docx']).docXml;
    expect(docxXml).toContain('How did this feel?');
    expect(docxXml).toContain('One thing I noticed or want to ask:');
  }, 30000);
});

describe('Wave 61 Task 2: Upgraded Vocabulary Classroom Bundle (.zip) with Frayer Model & 2-Sided Duplex Flashcards', () => {
  it('preserves all existing bundle files and appends 09-Frayer-Model.html, 10-Frayer-Model.docx, and 11-Study-Flashcards-2Sided.html honoring UDL font, A4, Arabic RTL, reflection, and custom pictures', async () => {
    const sharedUdl = JSON.stringify({ fontFamily: 'opendyslexic', pageSize: 'a4', bilingualLang: 'ar' });
    const editsStore = JSON.stringify({
      v: 1,
      words: {
        habitat: { customPicture: { dataUri: PNG_1X1 } },
      },
      senses: {},
    });
    const { w, d, $, downloads } = mountMaker('packets-vocab.html', {
      preloadDocx: true,
      storage: {
        'alloflow-packets-packs-udl/1': sharedUdl,
        'alloflow-packets-vocab-edits/1': editsStore,
      },
    });
    await wait(30);

    // Enter 4 words and advance to Step 3
    $('f-words').value = 'habitat, predator, prey, cell';
    $('f-words').dispatchEvent(new w.Event('input', { bubbles: true }));
    await wait(280);
    $('next-1').click();
    $('next-2').click();
    await until(() => !$('download-bundle').hidden, 'Vocab Step 3 bundle ready');

    // Open Vocab worksheet preview briefly and opt in to self-reflection so bundle honors it
    $('print-worksheet').click();
    await until(() => !!d.getElementById('pc-vocab-cust-reflection'), 'Vocab preview reflection control');
    const vRef = d.getElementById('pc-vocab-cust-reflection');
    vRef.checked = true;
    vRef.dispatchEvent(new w.Event('change', { bubbles: true }));

    const before = downloads.length;
    $('download-bundle').click();
    await until(() => downloads.length > before, 'Vocab upgraded bundle download');
    const dl = downloads[downloads.length - 1];
    expect(dl.name).toMatch(/-classroom-bundle\.zip$/);

    const files = parseZipToMap(new Uint8Array(await dl.blob.arrayBuffer()));
    const names = Object.keys(files).sort();
    expect(names).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Worksheet-Scaffolded.html',
      '03-Worksheet-Independent.html',
      '04-Teacher-Answer-Key.html',
      '05-Worksheet-Scaffolded.docx',
      '06-Worksheet-Independent.docx',
      '07-Word-Cards.docx',
      '09-Frayer-Model.html',
      '10-Frayer-Model.docx',
      '11-Study-Flashcards-2Sided.html',
      // 2026-12-14: a Practice bundle also carries the Direct Instruction teacher script (fa4ff5a8f9, packets-vocab.js;
      // pinned by tests/packets_wave48_bundles.test.js). It needs no .docx, so it is in both lists.
      '12-Teacher-Script.html',
    ]);

    const dec = new TextDecoder('utf-8');
    expect(dec.decode(files['12-Teacher-Script.html'])).toMatch(/^<!doctype html>/i);
    expect(dec.decode(files['00-README.txt'])).toContain('12-Teacher-Script.html');

    // 09-Frayer-Model.html honors OpenDyslexic, A4, Arabic RTL, custom PNG picture, and self-reflection
    const frayerHtml = dec.decode(files['09-Frayer-Model.html']);
    assertStrictMonochromeHtml(frayerHtml, 'Vocab bundle Frayer HTML');
    expect(frayerHtml).toContain('data-frayer="true"');
    expect(frayerHtml).toContain('OpenDyslexic');
    expect(frayerHtml).toContain('@page{size:A4;margin:12mm}');
    expect(frayerHtml).toContain('dir="rtl"');
    expect(frayerHtml).toContain('data-bilingual-lang="ar"');
    expect(frayerHtml).toContain(PNG_1X1);
    assertSelfReflectionHtmlPresent(frayerHtml, 'Vocab bundle Frayer HTML');

    // 10-Frayer-Model.docx is valid DOCX honoring A4, OpenDyslexic, Frayer quadrants, and self-reflection
    const frayerDocx = readDocxXml(files['10-Frayer-Model.docx']);
    expect(frayerDocx.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
    expect(frayerDocx.stylesXml).toContain('w:ascii="OpenDyslexic"');
    expect(frayerDocx.docXml).toContain('habitat');
    expect(frayerDocx.docXml).toContain('Non-Examples');
    expect(frayerDocx.docXml).toContain('How did this feel?');

    // 11-Study-Flashcards-2Sided.html honors duplex mirroring, OpenDyslexic, and A4
    const flashHtml = dec.decode(files['11-Study-Flashcards-2Sided.html']);
    assertStrictMonochromeHtml(flashHtml, 'Vocab bundle Flashcards HTML');
    expect(flashHtml).toContain('data-duplex-flashcards="true"');
    expect(flashHtml).toContain('data-flashcard-side="front"');
    expect(flashHtml).toContain('data-flashcard-side="back"');
    expect(flashHtml).toContain('OpenDyslexic');
    expect(flashHtml).toContain('@page{size:A4;margin:12mm}');
  }, 30000);

  it('still includes 09-Frayer-Model.html and 11-Study-Flashcards-2Sided.html when packets_docx.js is unavailable', async () => {
    const { w, $, downloads } = mountMaker('packets-vocab.html', { blockDocx: true });
    await wait(30);
    w.AlloPacketPrintCards.ensureDocx = () => Promise.resolve(null);

    $('f-words').value = 'habitat, predator, prey, cell';
    $('f-words').dispatchEvent(new w.Event('input', { bubbles: true }));
    await wait(280);
    $('next-1').click();
    $('next-2').click();
    await until(() => !$('download-bundle').hidden, 'Vocab Step 3 ready without docx');

    const before = downloads.length;
    $('download-bundle').click();
    await until(() => downloads.length > before, 'Vocab bundle without docx');
    const files = parseZipToMap(new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer()));
    expect(Object.keys(files).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Worksheet-Scaffolded.html',
      '03-Worksheet-Independent.html',
      '04-Teacher-Answer-Key.html',
      '09-Frayer-Model.html',
      '11-Study-Flashcards-2Sided.html',
      '12-Teacher-Script.html', // 2026-12-14: as above
    ]);
  }, 30000);
});
