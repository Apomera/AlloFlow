// @vitest-environment jsdom
// Wave 118 (2026-12-03):
// - Compile Activity Check-mode integrity parity (compiled HTML, printable HTML, Word .docx handout, and Copy compile summary) + Practice worked-example rendering in buildGeneralHandoutDocx()
// - Starter Pack Library RTL search discoverability (#f-search placeholder) + oer_civics_branches_g68 ES+VI+AR (RTL) upgrade (44/50 RTL Bilingual Family Kits)
// - Humanized bilingualBridge and multi-format workedExample/worked_example totals in Results UDL CSV export (packets_followup.js + packets-results.js)
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

require('../word_sounds_take_home_loader.js');
const TH = globalThis.AlloWordSoundsTakeHome;
const SB = require('../packets_station_bilingual.js');
const ZIP = require('../packets_zip.js');
const DOCX = require('../packets_docx.js');
const SP = require('../packets_starter_packs.js');
const COMP = require('../packets_main_app_compiler.js');
const VERIFY = require('../packets_verify_core.js');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function readZipEntryUtf8(bytes, entryName) {
  const buf = Buffer.from(bytes);
  let off = 0;
  while (off + 30 <= buf.length) {
    if (buf.readUInt32LE(off) !== 0x04034b50) break;
    const method = buf.readUInt16LE(off + 8);
    const compSize = buf.readUInt32LE(off + 18);
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const name = buf.slice(off + 30, off + 30 + nameLen).toString('utf8');
    const dataStart = off + 30 + nameLen + extraLen;
    const raw = buf.slice(dataStart, dataStart + compSize);
    if (name === entryName) {
      return (method === 8 ? zlib.inflateRawSync(raw) : raw).toString('utf8');
    }
    off = dataStart + compSize;
  }
  return '';
}

async function until(fn, timeoutMs = 3000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

function mountPage(htmlFile) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  openWindows.push(w);
  const copied = [];
  const downloads = [];
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = (blob) => {
    downloads.push(blob);
    return `blob:w118-${downloads.length}`;
  };
  w.URL.revokeObjectURL = () => {};
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: (txt) => { copied.push(String(txt)); return Promise.resolve(); } },
  });
  for (const s of scripts) {
    if (!s || /^https?:/.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, copied, downloads };
}

describe('Wave 118: Compile Activity Check-Mode & Docx Parity, Civics ES+VI+AR RTL Kit, and Humanized UDL CSV Export', () => {
  it('enforces Practice-only glossary and worked-example omission in Check mode across Compile Activity HTML, worksheet, Word .docx, and Copy compile summary', async () => {
    const sampleQuiz = {
      kind: 'quiz',
      title: 'Civics Branches Check',
      questions: [
        {
          id: 'q1',
          question: 'Which branch of government makes federal laws?',
          options: ['Legislative', 'Executive', 'Judicial'],
          answer: 'Legislative',
          workedExample: 'Think of Congress writing bills — Congress is the Legislative branch.',
        },
        {
          id: 'q2',
          question: 'Which branch interprets the Constitution?',
          options: ['Judicial', 'Legislative', 'Executive'],
          answer: 'Judicial',
        },
      ],
    };
    const gloss = {
      Legislative: { es: 'Legislativo', ar: '\u062a\u0634\u0631\u064a\u0639\u064a' },
      Constitution: { es: 'Constituci\u00f3n', ar: '\u062f\u0633\u062a\u0648\u0631' },
    };

    // 1. Direct compiler API defense-in-depth (Practice keeps glossary; Check omits glossary while keeping homeLanguages)
    const pracRes = COMP.compileActivityPacket({
      artifact: sampleQuiz,
      mode: 'practice',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
      loader: TH,
      stationBilingual: SB,
    });
    const pracVerify = VERIFY.verifyPacket(pracRes.html);
    expect(pracVerify.about.bilingualGlossaryCount).toBe(2);

    const chkRes = COMP.compileActivityPacket({
      artifact: sampleQuiz,
      mode: 'probe',
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: gloss,
      loader: TH,
      stationBilingual: SB,
    });
    const chkVerify = VERIFY.verifyPacket(chkRes.html);
    expect(chkVerify.about.bilingualGlossaryCount).toBeUndefined();
    expect(chkVerify.plain.about).toContain('Practice-only bilingual glossary: omitted in Check mode.');

    // 2. Live packets-compile.html UI flow (Practice vs Check across preview, printable HTML, Word .docx, and Copy compile summary)
    const { w, d, copied } = mountPage('packets-compile.html');
    const jsonBox = d.getElementById('f-json');
    jsonBox.value = JSON.stringify(sampleQuiz);
    jsonBox.dispatchEvent(new w.Event('input', { bubbles: true }));
    d.getElementById('next-1').click();

    // Select ES + AR home languages and enter glossary
    const langCbs = [...d.querySelectorAll('#bilingual-langs input[type="checkbox"]')];
    for (const cb of langCbs) {
      if (cb.value === 'es' || cb.value === 'ar') {
        cb.checked = true;
        cb.dispatchEvent(new w.Event('change', { bubbles: true }));
      }
    }
    const glossBox = d.getElementById('f-glossary');
    glossBox.value = 'Legislative | es:Legislativo | ar:\u062a\u0634\u0631\u064a\u0639\u064a\nConstitution | es:Constituci\u00f3n | ar:\u062f\u0633\u062a\u0648\u0631';
    glossBox.dispatchEvent(new w.Event('input', { bubbles: true }));

    // Build in Practice mode
    d.getElementById('next-2').click();
    expect(await until(() => !!d.getElementById('compile-copy-summary'))).toBe(true);

    const pracSheet = d.getElementById('paper-comp-sheet').textContent;
    expect(pracSheet).toContain('Legislative');
    expect(pracSheet).toContain('Worked Example Reference (Practice)');

    const pracWsHtml = w.AlloCompilePrint.buildPrintableHtml();
    expect(pracWsHtml).toContain('data-paper-glossary="1"');
    expect(pracWsHtml).toContain('data-paper-examples="1"');

    const pracDocxPayload = w.AlloCompilePrint.buildDocxPayload();
    const pracDocxXml = readZipEntryUtf8(DOCX.buildGeneralHandoutDocx(pracDocxPayload, { zip: ZIP }).bytes, 'word/document.xml');
    expect(pracDocxXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(pracDocxXml).toContain('<w:rtl/>');
    expect(pracDocxXml).toContain('Worked Example Reference (Practice)');

    d.getElementById('compile-copy-summary').click();
    await until(() => copied.length === 1);
    expect(copied[0]).toContain('Glossary: 2 terms');
    expect(copied[0]).toContain('Scaffolds: 1 worked example included in Practice mode.');

    // Switch to Check (probe) mode and rebuild
    d.getElementById('back-3').click();
    const probeRadio = d.getElementById('mode-probe');
    probeRadio.checked = true;
    probeRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('next-2').click();

    await until(() => d.getElementById('paper-comp-sheet').getAttribute('data-ready') === '1');

    const chkSheetHtml = d.getElementById('paper-comp-sheet').innerHTML;
    expect(chkSheetHtml).not.toContain('data-paper-glossary="1"');
    expect(chkSheetHtml).not.toContain('data-paper-examples="1"');

    const chkWsHtml = w.AlloCompilePrint.buildPrintableHtml();
    expect(chkWsHtml).not.toContain('data-paper-glossary="1"');
    expect(chkWsHtml).not.toContain('data-paper-examples="1"');
    expect(chkWsHtml).toContain('data-bilingual-lang="es"');

    const chkDocxPayload = w.AlloCompilePrint.buildDocxPayload();
    expect(chkDocxPayload.mode).toBe('probe');
    const chkDocxXml = readZipEntryUtf8(DOCX.buildGeneralHandoutDocx(chkDocxPayload, { zip: ZIP }).bytes, 'word/document.xml');
    expect(chkDocxXml).not.toContain('Key Vocabulary / Bilingual Glossary');
    expect(chkDocxXml).not.toContain('Worked Example Reference (Practice)');

    d.getElementById('compile-copy-summary').click();
    await until(() => copied.length === 2);
    expect(copied[1]).not.toContain('Glossary:');
    expect(copied[1]).toContain('Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.');
  });

  it('upgrades oer_civics_branches_g68 to ES+VI+AR (RTL) for 44/50 RTL kits and advertises Arabic/RTL in the Starter Pack search placeholder', () => {
    expect(SP.PACKS.length).toBe(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const civ = SP.packById('oer_civics_branches_g68');
    expect(civ.buildConfig.homeLanguages).toEqual(['es', 'vi', 'ar']);
    for (const term of ['Legislative', 'Executive', 'Judicial', 'Constitution', 'Veto', 'Congress']) {
      expect(civ.buildConfig.bilingualGlossary[term].es).toBeTruthy();
      expect(civ.buildConfig.bilingualGlossary[term].vi).toBeTruthy();
      expect(civ.buildConfig.bilingualGlossary[term].ar).toBeTruthy();
    }

    const rtlPacks = SP.filterPacks({ query: 'rtl' });
    expect(rtlPacks.length).toBe(45);
    expect(rtlPacks.some((p) => p.id === 'oer_civics_branches_g68')).toBe(true);

    const { d } = mountPage('packets-packs.html');
    const searchPlaceholder = d.getElementById('f-search').getAttribute('placeholder') || '';
    expect(searchPlaceholder).toContain('Arabic');
    expect(searchPlaceholder).toContain('RTL');

    const civCue = d.querySelector('[data-pack-id="oer_civics_branches_g68"] [data-pack-langs-cue="es,vi,ar"]');
    expect(civCue).not.toBeNull();
    expect(civCue.textContent).toBe('ES + VI + AR (RTL)');
    expect(civCue.getAttribute('data-pack-rtl')).toBe('1');
  });

  it('humanizes bilingualBridge and sums both workedExample and worked_example keys in Results UDL CSV export without altering the 13-column schema', async () => {
    const { w, d, downloads } = mountPage('packets-results.html');

    const mkRes = (sessionId, supportsObj) => ({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'w118-udl-csv',
      revision: '1',
      lessonTitle: 'Fractions Practice',
      learnerName: 'CobaltWren9',
      sessionId,
      packet: { mode: 'practice' },
      activityTitles: { manip_fractions: 'Fractions' },
      startedLocal: '2026-12-03T11:00:00-05:00',
      finishedLocal: '2026-12-03T11:04:00-05:00',
      durationMs: 240000,
      summary: { items: 1, done: 1, firstTry: 1, afterRetry: 0, missed: 0, practised: 0 },
      items: [
        {
          n: 1,
          itemId: 'f1',
          activity: 'manip_fractions',
          word: '1/2 vs 1/3',
          target: '1/2',
          responses: ['1/2'],
          attempts: 1,
          correct: true,
          firstTry: true,
          done: true,
          ms: 5000,
          supports: supportsObj,
        },
      ],
    });

    const f1 = new w.File([JSON.stringify(mkRes('w118-s1', { workedExample: 2, bilingualBridge: 1 }))], 's1.json', { type: 'application/json' });
    const f2 = new w.File([JSON.stringify(mkRes('w118-s2', { worked_example: 3, hints: 1 }))], 's2.json', { type: 'application/json' });

    const fileInput = d.getElementById('files');
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [f1, f2] });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));

    expect(await until(() => !d.getElementById('save-udl-csv').disabled && !!d.querySelector('[data-group-worked-examples="1"]'))).toBe(true);

    d.getElementById('save-udl-csv').click();
    expect(await until(() => downloads.length >= 1)).toBe(true);

    const csvText = await downloads[downloads.length - 1].text();
    const lines = csvText.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
    expect(lines.length).toBe(2);
    const cols = lines[0].split(',');
    expect(cols.length).toBe(13);
    expect(lines[1]).toContain('"CobaltWren9"');
    expect(lines[1]).toContain('"5"');
    expect(lines[1]).toContain('Bilingual bridge (1)');
    expect(lines[1]).toContain('Worked hint (1)');
    expect(lines[1]).not.toContain('bilingualBridge');
  });
});
