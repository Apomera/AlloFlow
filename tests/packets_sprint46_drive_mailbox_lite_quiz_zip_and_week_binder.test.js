import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function concatParts(parts) {
  const arr = Array.isArray(parts) ? parts : [parts];
  return Buffer.concat(arr.map((p) => Buffer.from(p instanceof Uint8Array ? p : new Uint8Array(p))));
}

function readStoreZipEntries(buf) {
  const b = Buffer.from(buf);
  const out = {};
  let off = 0;
  while (off + 30 <= b.length && b.readUInt32LE(off) === 0x04034b50) {
    const compSize = b.readUInt32LE(off + 18);
    const nameLen = b.readUInt16LE(off + 26);
    const extraLen = b.readUInt16LE(off + 28);
    const name = b.slice(off + 30, off + 30 + nameLen).toString('utf8');
    const dataStart = off + 30 + nameLen + extraLen;
    out[name] = b.slice(dataStart, dataStart + compSize);
    off = dataStart + compSize;
  }
  return out;
}

describe('Sprint 46 — Drive Hub Mailbox Lite Wizard & Quiz Kit ZIP + Weekly Sub Binder ZIP & Weekly Exit Ticket Bridge', () => {
  const openWindows = [];
  afterEach(() => {
    while (openWindows.length) {
      try { openWindows.pop().close(); } catch (_) {}
    }
  });

  it('maintains byte-for-byte Mailbox Lite source parity and wires Mode B0 copy/bundle + Classroom Quiz Kit ZIP on packets-drive.html', async () => {
    const liteModBuilder = require(path.join(ROOT, 'dev-tools', 'build_mailbox_lite_module.cjs'));
    const buildMailboxLite = require(path.join(ROOT, 'dev-tools', 'build_mailbox_lite.cjs'));
    const liteSrc = require(path.join(ROOT, 'packets_mailbox_lite_source.js'));

    // Exact byte-for-byte parity between generator and committed/checked-in module
    expect(read('packets_mailbox_lite_source.js')).toBe(liteModBuilder.buildSourceModuleText());
    expect(liteSrc.codeGs).toBe(buildMailboxLite());
    expect(liteSrc.oauthScopesCount).toBe(0);
    const pubManifest = JSON.parse(liteSrc.manifestJson);
    const domManifest = JSON.parse(liteSrc.domainManifestJson);
    expect(pubManifest.oauthScopes).toEqual([]);
    expect(pubManifest.webapp.access).toBe('ANYONE_ANONYMOUS');
    expect(domManifest.oauthScopes).toEqual([]);
    expect(domManifest.webapp.access).toBe('DOMAIN');

    // JSDOM end-to-end on packets-drive.html
    const dom = new JSDOM(read('packets-drive.html'), { url: 'https://packets.school.test/packets-drive.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const copied = [];
    const downloads = [];
    Object.defineProperty(dom.window.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (txt) => { copied.push(String(txt)); } }
    });
    dom.window.URL.createObjectURL = (blob) => {
      downloads.push({ size: blob ? blob.size : 0, type: blob ? blob.type : '' });
      return 'blob:drv-' + downloads.length;
    };
    dom.window.URL.revokeObjectURL = () => {};

    const ctx = dom.getInternalVMContext();
    for (const s of [
      'packets-page.js', 'packets_verify_core.js', 'packets_station_bilingual.js',
      'packets_zip.js', 'packets_docx.js', 'packets_quiz_export.js',
      'packets_mailbox_lite_source.js', 'packets_drive_deliver.js'
    ]) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    const doc = dom.window.document;
    // Copy Code.gs, zero-scope manifest, DOMAIN manifest
    doc.getElementById('ml-copy-code').click();
    doc.getElementById('ml-copy-manifest').click();
    doc.getElementById('ml-copy-domain-manifest').click();
    await new Promise((r) => setTimeout(r, 15));

    expect(copied).toHaveLength(3);
    expect(copied[0]).toBe(liteSrc.codeGs);
    expect(copied[1]).toBe(liteSrc.manifestJson);
    expect(copied[2]).toBe(liteSrc.domainManifestJson);
    expect(doc.getElementById('ml-status').textContent).toContain('0 OAuth scopes');

    // Download complete Mailbox Lite setup bundle
    doc.getElementById('ml-download-bundle').click();
    await new Promise((r) => setTimeout(r, 15));
    expect(doc.getElementById('ml-status').textContent).toContain('AlloFlow-Mailbox-Lite-Setup.txt');

    // Classroom Quiz Kit (.zip) download works offline with zero mailbox connected
    doc.getElementById('form-title').value = 'Drive Hub Check';
    doc.getElementById('form-items').value = 'What is 3 x 4? | 7 | *12 | 15\nShow your model.';
    doc.getElementById('form-download-zip').click();

    expect(downloads).toHaveLength(2);
    expect(downloads[0].type).toBe('text/plain;charset=utf-8');
    expect(downloads[1].type).toBe('application/zip');
    expect(doc.getElementById('drive-form-status').textContent).toContain('drive-hub-check-classroom-quiz-kit.zip');
  });

  it('builds a 6-file Weekly Sub Binder (.zip) and syncs the Weekly Exit Ticket Quiz link on packets-week-planner.html', () => {
    const Week = require(path.join(ROOT, 'packets_week_planner.js'));
    const QuizExport = require(path.join(ROOT, 'packets_quiz_export.js'));
    const ZipLib = require(path.join(ROOT, 'packets_zip.js'));
    const DocxLib = require(path.join(ROOT, 'packets_docx.js'));
    const Bilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));
    const FamilyNote = require(path.join(ROOT, 'packets_family_note.js'));

    const plan = Week.buildWeekPlanObject('Week of Dec 14', [
      { label: 'Group A · Literacy', time: '9:00-9:20', learners: ['BlueFox', 'RedPanda'], words: ['marsh', 'ripple'], days: ['chain', 'spelling', 'fluency', 'sentence', '-'] },
      { label: 'Group B · Math', time: '9:30-9:50', learners: ['GreenOwl'], words: [], days: ['place_value', '-', 'fractions', '-', 'balance'] }
    ]);

    // 1. Weekly Sub Binder ZIP (Arabic RTL family notes + printable HTML + Word DOCX + CSV + JSON + README)
    const kit = Week.buildWeeklySubBinderZip(plan, {
      homeLang: 'ar',
      zipLib: ZipLib,
      docxLib: DocxLib,
      stationBilingual: Bilingual,
      familyNoteApi: FamilyNote,
      now: new Date('2026-12-14T12:00:00Z')
    });
    expect(kit).toBeTruthy();
    expect(kit.filename).toBe('Packets-weekly-sub-binder-2026-12-14.zip');
    expect(kit.count).toBe(6);

    const entries = readStoreZipEntries(concatParts(kit.parts));
    expect(Object.keys(entries).sort()).toEqual([
      '01-weekly-schedule-printable.html',
      '02-weekly-schedule-editable.docx',
      '03-family-practice-notes.html',
      '04-weekly-schedule-spreadsheet.csv',
      '05-reusable-week-plan.json',
      'README-SUB-TEACHER.txt'
    ]);
    expect(entries['01-weekly-schedule-printable.html'].toString('utf8')).toContain("script-src 'none'");
    expect(entries['03-family-practice-notes.html'].toString('utf8')).toContain('dir="rtl"');
    const docxXml = readStoreZipEntries(entries['02-weekly-schedule-editable.docx'])['word/document.xml'].toString('utf8');
    expect(docxXml).toContain('Week of Dec 14');
    expect(docxXml).toContain('Group A');
    const reloaded = Week.parseWeekPlanFile(entries['05-reusable-week-plan.json'].toString('utf8'));
    expect(reloaded.ok).toBe(true);
    expect(reloaded.plan.groups.length).toBe(2);
    expect(entries['README-SUB-TEACHER.txt'].toString('utf8')).toContain('BlueFox, RedPanda');

    // 2. Weekly Exit Ticket Quiz href (focus words + fallback math-only)
    const hrefWords = Week.buildWeeklyExitTicketHref(plan);
    const parsedWords = QuizExport.parseFormDraftHash(hrefWords.slice(indexOfOrThrow(hrefWords, '#')));
    expect(parsedWords.title).toContain('Week of Dec 14 — Weekly Exit Ticket');
    expect(parsedWords.items.length).toBe(3); // marsh + ripple + self-check MC
    expect(parsedWords.items[0].prompt).toContain('marsh');
    expect(parsedWords.items[2].type).toBe('mc');

    const mathOnlyPlan = Week.buildWeekPlanObject('Math Rotation', [plan.groups[1]]);
    const hrefMath = Week.buildWeeklyExitTicketHref(mathOnlyPlan);
    const parsedMath = QuizExport.parseFormDraftHash(hrefMath.slice(indexOfOrThrow(hrefMath, '#')));
    expect(parsedMath.items.length).toBe(2); // 1 group strategy prompt + 1 MC
    expect(parsedMath.items[0].prompt).toContain('Group B');

    // 3. JSDOM click & link sync on packets-week-planner.html
    const dom = new JSDOM(read('packets-week-planner.html'), { url: 'https://packets.school.test/packets-week-planner.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const downloads = [];
    dom.window.URL.createObjectURL = (blob) => {
      downloads.push({ size: blob ? blob.size : 0, type: blob ? blob.type : '' });
      return 'blob:wk-' + downloads.length;
    };
    dom.window.URL.revokeObjectURL = () => {};
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_station_bilingual.js', 'packets_family_note.js', 'packets_zip.js', 'packets_docx.js', 'packets_week_planner.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    const doc = dom.window.document;
    const quizHref = doc.getElementById('wk-build-quiz').getAttribute('href');
    expect(quizHref.startsWith('packets-quiz-export.html#form-title=')).toBe(true);

    doc.getElementById('wk-export-zip').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].type).toBe('application/zip');
    expect(doc.getElementById('wk-status').textContent).toContain('Packets-weekly-sub-binder-');
  });
});
