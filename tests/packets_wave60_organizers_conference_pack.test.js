// @vitest-environment jsdom
// Wave 60: Read-Along Cornell Notes & Reading Response Companion,
// STEM Lab CER (Claim-Evidence-Reasoning) Lab Report Companion,
// 1-Click "All Student Conference Handouts (.zip)" Class Pack on packets-results.html,
// and switchScan accommodation label parity across Results & Follow-Up.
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
const FOLLOWUP = require('../packets_followup.js');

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

function mountPage(htmlFile, { autoLoadLazy = true } = {}) {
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
    const u = `blob:https://packets.test/w60-${++seq}`;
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

  if (autoLoadLazy) {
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
  }

  for (const src of headScripts) {
    w.eval(read(src));
  }
  if (d.readyState === 'loading') {
    d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  }

  const $ = (id) => d.getElementById(id);
  return { dom, w, d, $, downloads };
}

describe('Wave 60: Static CSP, Script Counts, Zero Inline Styles, and Zero Raw URLs', () => {
  it('keeps script counts unchanged, zero inline style attributes, and zero raw URLs', () => {
    const pageSpecs = [
      { file: 'packets-read-along.html', expectedScripts: 11, allowHeadCspUrls: true },
      // 2026-12-12: packets-stem-lab.html has 9 initial scripts (packets_read_aloud_stem_lab.js loads on demand).
      { file: 'packets-stem-lab.html', expectedScripts: 9, allowHeadCspUrls: false },
      // 2026-12-14: six since 47369aed58 added packets_station_bilingual.js; 2026-12-21: seven since packets_studio_helpers.js was added.
      { file: 'packets-results.html', expectedScripts: 7, allowHeadCspUrls: false },
    ];
    expect([...new JSDOM(read('packets-results.html')).window.document.querySelectorAll('script')].map((s) => s.getAttribute('src'))).toEqual([
      'packets-page.js', 'packets_handoff.js', 'packets_station_bilingual.js', 'packets_results_reader.js', 'packets_followup.js', 'packets_studio_helpers.js', 'packets-results.js',
    ]);
    const rawUrls = /(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/i;

    for (const spec of pageSpecs) {
      const src = read(spec.file);
      const doc = new JSDOM(src).window.document;
      expect(doc.querySelectorAll('script').length, spec.file + ' script count').toBe(spec.expectedScripts);
      expect(src, spec.file + ' zero inline style attr').not.toMatch(/\sstyle\s*=/i);
      expect(src, spec.file + ' zero <style> tag').not.toMatch(/<style\b/i);
      if (!spec.allowHeadCspUrls) {
        expect(src, spec.file + ' zero raw URLs').not.toMatch(rawUrls);
      } else {
        const bodyHtml = doc.body.innerHTML;
        expect(bodyHtml, spec.file + ' body zero raw URLs').not.toMatch(rawUrls);
      }
    }

    for (const jsFile of ['packets-read-along.js', 'packets-stem-lab.js', 'packets-results.js', 'packets_followup.js']) {
      const src = read(jsFile);
      expect(src, jsFile + ' zero raw http(s) URLs').not.toMatch(/https?:\/\//i);
      expect(src, jsFile + ' zero protocol-relative URLs').not.toMatch(/(?:^|[\s"'(=])\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
    }
  });
});

describe('Wave 60: Read-Along Cornell Notes & Reading Response Companion', () => {
  it('renders #download-cornell and #download-cornell-docx in Step 4, builds monochrome Cornell HTML, and invokes buildCornellNotesDocx', async () => {
    const { w, d, $, downloads } = mountPage('packets-read-along.html', { autoLoadLazy: false });

    expect($('download-cornell')).toBeTruthy();
    expect($('download-cornell-docx')).toBeTruthy();
    expect($('download-cornell').hidden).toBe(true);
    expect($('download-cornell-docx').hidden).toBe(true);

    // Enter a title and passage
    $('f-title').value = 'Monarch Migration';
    $('f-title').dispatchEvent(new w.Event('input', { bubbles: true }));
    $('f-text').value = 'Monarch butterflies travel thousands of miles each autumn. They rest on tall trees during the migration.';
    $('f-text').dispatchEvent(new w.Event('input', { bubbles: true }));

    await until(() => !$('download-cornell').hidden && !$('download-cornell-docx').hidden, 'Read-Along Cornell buttons visible');

    // Add a custom support so key word pre-fills into Cues & Key Words
    $('sup-quote').value = 'migration';
    $('sup-text').value = 'A seasonal journey from one region to another.';
    $('sup-add').click();

    await until(() => w.AlloPacketReadAlongPage.state.customSupports.length === 1, 'Custom support added');

    // Direct helper check: monochrome HTML, 2-column Cornell table, sentence frames, Summary Box, A4 + OpenDyslexic + Arabic RTL + selfReflection
    expect(w.AlloReadAlongPrint && typeof w.AlloReadAlongPrint.buildReadAlongCornellHtml).toBe('function');
    const html = w.AlloReadAlongPrint.buildReadAlongCornellHtml({
      fontFamily: 'opendyslexic',
      pageSize: 'a4',
      bilingualLang: 'ar',
      selfReflection: true,
    });
    assertStrictMonochromeHtml(html, 'Read-Along Cornell Notes');
    expect(html).toContain('@page { size: A4; margin: 12mm; }');
    expect(html).toContain('OpenDyslexic');
    expect(html).toContain('Monarch Migration');
    expect(html).toContain('Cues &amp; Key Words');
    expect(html).toContain('Notes &amp; Text Evidence');
    expect(html).toContain('migration');
    expect(html).toContain('The main idea of this passage is...');
    expect(html).toContain('One detail from the text that supports this is...');
    expect(html).toContain('A question I still have is...');
    expect(html).toContain('Summary Box');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('data-bilingual-lang="ar"');
    expect(html).toContain('How did this feel?');

    // Button click downloads HTML file
    const beforeHtml = downloads.length;
    $('download-cornell').click();
    expect(downloads.length).toBe(beforeHtml + 1);
    expect(downloads[downloads.length - 1].name).toBe('Monarch-Migration-cornell-notes.html');
    const dlHtmlText = await downloads[downloads.length - 1].blob.text();
    assertStrictMonochromeHtml(dlHtmlText, 'Downloaded Read-Along Cornell HTML');
    expect(dlHtmlText).toContain('migration');

    // Button click on #download-cornell-docx calls AlloPacketDocx.buildCornellNotesDocx via lazy loader
    const docxCalls = [];
    w.AlloPacketDocx = {
      buildCornellNotesDocx(modelArg, optsArg) {
        docxCalls.push({ model: modelArg, opts: optsArg });
        return { filename: 'Monarch-Migration-cornell-notes.docx', bytes: new Uint8Array([80, 75, 3, 4]) };
      },
      downloadDocx(res) {
        downloads.push({ name: res.filename, href: 'mock:docx', blob: new w.Blob([res.bytes]) });
        return true;
      },
    };
    const beforeDocx = downloads.length;
    $('download-cornell-docx').click();
    await until(() => docxCalls.length === 1, 'buildCornellNotesDocx called');
    expect(downloads.length).toBe(beforeDocx + 1);
    expect(docxCalls[0].model.title).toBe('Monarch Migration');
    expect(docxCalls[0].model.vocabWords.some((v) => v.word === 'migration')).toBe(true);
    expect(docxCalls[0].model.prompts).toContain('The main idea of this passage is...');
    expect(docxCalls[0].model.prompts).toContain('One detail from the text that supports this is...');
    expect(docxCalls[0].model.prompts).toContain('A question I still have is...');
    expect(docxCalls[0].model.pageSize).toBe('letter');
    expect(docxCalls[0].model.fontFamily).toBe('Arial');
    expect(typeof docxCalls[0].model.selfReflection).toBe('boolean');
  });
});

describe('Wave 60: STEM Lab CER (Claim-Evidence-Reasoning) Lab Report Companion', () => {
  it('renders #download-cer and #download-cer-docx in Step 3, builds monochrome CER HTML, and invokes buildCerLabReportDocx', async () => {
    const { w, d, $, downloads } = mountPage('packets-stem-lab.html', { autoLoadLazy: false });

    expect($('download-cer')).toBeTruthy();
    expect($('download-cer-docx')).toBeTruthy();

    // Advance Step 1 -> Step 2 (select Spanish bilingual) -> Step 3
    $('next-1').click();
    const esCb = d.querySelector('#bilingual-langs input[value="es"]');
    expect(esCb).toBeTruthy();
    esCb.checked = true;
    esCb.dispatchEvent(new w.Event('change', { bubbles: true }));
    $('next-2').click();

    await until(() => !$('download-cer').hidden && !$('download-cer-docx').hidden, 'STEM CER buttons visible');

    // Change print font and page size to Atkinson + A4
    $('f-ws-font').value = 'atkinson';
    $('f-ws-font').dispatchEvent(new w.Event('change', { bubbles: true }));
    $('f-ws-page-size').value = 'a4';
    $('f-ws-page-size').dispatchEvent(new w.Event('change', { bubbles: true }));

    // Clicking #download-cer downloads monochrome CER HTML honoring font, A4, Spanish bilingual, and active lab scenario
    const beforeHtml = downloads.length;
    $('download-cer').click();
    expect(downloads.length).toBe(beforeHtml + 1);
    expect(downloads[downloads.length - 1].name).toMatch(/-cer-lab-report\.html$/);

    const cerHtml = await downloads[downloads.length - 1].blob.text();
    assertStrictMonochromeHtml(cerHtml, 'STEM Lab CER Report');
    expect(cerHtml).toContain('@page { size: A4; margin: 12mm; }');
    expect(cerHtml).toContain('Atkinson Hyperlegible');
    expect(cerHtml).toContain('data-bilingual-lang="es"');
    expect(cerHtml).toContain('Investigation Question &amp; Prediction');
    expect(cerHtml).toContain('Data &amp; Observations');
    expect(cerHtml).toContain('3. Claim');
    expect(cerHtml).toContain('4. Evidence');
    expect(cerHtml).toContain('5. Reasoning');
    expect(cerHtml).toContain('Based on our investigation, I claim that...');
    expect(cerHtml).toContain('My data shows that...');
    expect(cerHtml).toContain('This evidence supports my claim because...');
    expect(cerHtml).toContain('Self-Check');

    // Also test Arabic RTL via direct helper
    const cerAr = w.AlloStemLabPrint.buildStemCerReportHtml({
      title: 'Plant Growth Investigation',
      activity: 'stem_data_explorer',
      scenario: 'Compare sunny vs shade plant growth over 14 days.',
      fontFamily: 'lexend',
      pageSize: 'a4',
      bilingualLang: 'ar',
      selfReflection: true,
    });
    assertStrictMonochromeHtml(cerAr, 'STEM Lab CER Arabic RTL');
    expect(cerAr).toContain('dir="rtl"');
    expect(cerAr).toContain('Lexend');
    expect(cerAr).toContain('Plant Growth Investigation');
    expect(cerAr).toContain('Compare sunny vs shade plant growth over 14 days.');
    expect(cerAr).toContain('How did this feel?');

    // Clicking #download-cer-docx invokes AlloPacketDocx.buildCerLabReportDocx
    const cerDocxCalls = [];
    w.AlloPacketDocx = {
      buildCerLabReportDocx(modelArg, optsArg) {
        cerDocxCalls.push({ model: modelArg, opts: optsArg });
        return { filename: 'circuit-lab-cer-lab-report.docx', bytes: new Uint8Array([80, 75, 3, 4]) };
      },
      downloadDocx(res) {
        downloads.push({ name: res.filename, href: 'mock:cer-docx', blob: new w.Blob([res.bytes]) });
        return true;
      },
    };
    const beforeDocx = downloads.length;
    $('download-cer-docx').click();
    await until(() => cerDocxCalls.length === 1, 'buildCerLabReportDocx called');
    expect(downloads.length).toBe(beforeDocx + 1);
    expect(cerDocxCalls[0].model.activity).toBe('stem_circuit');
    expect(cerDocxCalls[0].model.scenario).toMatch(/circuit/i);
    expect(cerDocxCalls[0].model.fontFamily).toBe('Atkinson Hyperlegible');
    expect(cerDocxCalls[0].model.pageSize).toBe('a4');
    expect(cerDocxCalls[0].model.bilingualLang).toBe('es');
    expect(typeof cerDocxCalls[0].model.selfReflection).toBe('boolean');
  });
});

describe('Wave 60: 1-Click All Student Conference Handouts (.zip) Class Pack on packets-results.html', () => {
  it('packages individual student conference .docx files + 00-README.txt honoring font, A4, and bilingual family summary', async () => {
    const { w, d, $, downloads } = mountPage('packets-results.html', { autoLoadLazy: true });

    const btn = $('export-all-student-docx');
    expect(btn).toBeTruthy();
    expect(btn.closest('#take-more-exports')).toBe($('take-more-exports'));
    expect(btn.hidden).toBe(true);
    expect(typeof w.AlloPacketResultsUi.exportAllStudentConferenceZip).toBe('function');

    // Load sample results (3 unique students: BlueHeron7, GreenTurtle2, RedFox3)
    $('samples').click();
    await until(() => !$('state-results').hidden || !$('state-check').hidden, 'Sample results loaded');
    if (!$('state-check').hidden) $('show-results').click();
    await until(() => !$('state-results').hidden && !btn.hidden, 'Results screen and pack button visible');

    // Configure OpenDyslexic + A4 + Spanish family summary
    $('f-report-font').value = 'opendyslexic';
    $('f-report-page-size').value = 'a4';
    $('f-report-lang').value = 'es';

    const before = downloads.length;
    btn.click();
    await until(() => downloads.length > before, 'Conference handouts zip downloaded');

    const dl = downloads[downloads.length - 1];
    expect(dl.name).toMatch(/^conference-handouts__\d{4}-\d{2}-\d{2}\.zip$/);

    const zipBytes = new Uint8Array(await dl.blob.arrayBuffer());
    const entries = parseZipToMap(zipBytes);
    const names = Object.keys(entries).sort();

    expect(names).toContain('00-README.txt');
    const docxNames = names.filter((n) => n.endsWith('-conference.docx'));
    expect(docxNames.length).toBeGreaterThanOrEqual(3);
    expect(docxNames[0]).toMatch(/^01-[a-z0-9-]+-conference\.docx$/);
    expect(docxNames[1]).toMatch(/^02-[a-z0-9-]+-conference\.docx$/);
    expect(docxNames[2]).toMatch(/^03-[a-z0-9-]+-conference\.docx$/);

    const dec = new TextDecoder('utf-8');
    const readme = dec.decode(entries['00-README.txt']);
    expect(readme).toContain('Student Conference Handouts Class Pack');
    expect(readme).toContain('opendyslexic');
    expect(readme).toContain('A4');
    expect(readme).toContain('es');

    // Inspect each individual .docx inside the .zip
    for (const dName of docxNames) {
      const xml = readDocxXml(entries[dName]);
      expect(xml.files['[Content_Types].xml']).toBeDefined();
      expect(xml.docXml).toContain('<w:pgSz w:w="11906" w:h="16838"/>');
      expect(xml.stylesXml).toContain('w:ascii="OpenDyslexic"');
      expect(xml.docXml).toContain('Family Summary / Resumen para la familia');
    }

    // Status message matches "Saved N student conference handouts (.zip)."
    expect($('take-said').textContent).toBe(`Saved ${docxNames.length} student conference handouts (.zip).`);

    // Direct API test with Arabic RTL family summary override
    const beforeAr = downloads.length;
    const arName = await w.AlloPacketResultsUi.exportAllStudentConferenceZip({
      fontFamily: 'atkinson',
      pageSize: 'letter',
      familyLang: 'ar',
    });
    expect(arName).toMatch(/^conference-handouts__\d{4}-\d{2}-\d{2}\.zip$/);
    expect(downloads.length).toBe(beforeAr + 1);
    const arEntries = parseZipToMap(new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer()));
    const firstArDocx = Object.keys(arEntries).sort().find((n) => n.endsWith('-conference.docx'));
    const arXml = readDocxXml(arEntries[firstArDocx]);
    expect(arXml.docXml).toContain('<w:pgSz w:w="12240" w:h="15840"/>');
    expect(arXml.stylesXml).toContain('w:ascii="Atkinson Hyperlegible"');
    expect(arXml.docXml).toContain('<w:bidi/>');
    expect(arXml.docXml).toContain('<w:rtl/>');
  }, 30000);
});

describe('Wave 60: switchScan Accommodation Label Parity', () => {
  it('labels switchScan as "Switch auto-scan" in both packets_followup.js and packets-results.js', async () => {
    // 1. packets_followup.js TOOL_LABELS parity
    const udl = FOLLOWUP.analyzeUdlSupports([
      {
        mode: 'probe',
        score: { tools: ['switchScan', 'readAloud'] },
        flags: [],
        items: [],
      },
    ]);
    const toolLabels = udl.readingTools.map((t) => t.label);
    expect(toolLabels).toContain('Switch auto-scan');
    expect(toolLabels).toContain('Read aloud');

    // 2. packets-results.js TOOL_NAMES parity in buildProgressReportModel
    const { w, d, $ } = mountPage('packets-results.html', { autoLoadLazy: false });
    $('samples').click();
    await until(() => !$('state-results').hidden || !$('state-check').hidden, 'Sample results loaded for switchScan');
    if (!$('state-check').hidden) $('show-results').click();
    await until(() => !$('state-results').hidden, 'Results screen ready for switchScan');

    const fakeLearner = {
      key: 'skyowl4',
      label: 'SkyOwl4',
      labels: ['SkyOwl4'],
      count: 1,
      lastDate: '2026-11-26',
      sessions: [
        {
          sessionId: 'scan-1',
          mode: 'probe',
          measure: 'math_dcpm',
          measureName: 'Math Fluency',
          unitName: 'digits correct per minute',
          date: '2026-11-26',
          value: 18,
          flags: [],
          score: { tools: ['switchScan'], elapsedS: 60 },
          summary: { given: 10, attempted: 10, correct: 9, accuracyPct: 90 },
          items: [],
        },
      ],
    };
    const reportModel = w.AlloPacketResultsUi.buildProgressReportModel(fakeLearner, {});
    expect(reportModel.rows[0].supports).toContain('Switch auto-scan');
  });
});
