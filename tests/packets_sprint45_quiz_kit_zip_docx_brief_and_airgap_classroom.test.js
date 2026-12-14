import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function concatParts(parts) {
  const arr = Array.isArray(parts) ? parts : [parts];
  const bufs = arr.map((p) => Buffer.from(p instanceof Uint8Array ? p : new Uint8Array(p)));
  return Buffer.concat(bufs);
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

describe('Sprint 45 — Classroom Quiz Kit ZIP, Reusable JSON Drafts, Word DOCX IT Brief/Teacher Card & Air-Gap Classroom Pruning', () => {
  const openWindows = [];
  afterEach(() => {
    while (openWindows.length) {
      try { openWindows.pop().close(); } catch (_) {}
    }
  });

  it('prunes classroom-import.html links and blocks window.open to omitted pages on air-gapped --offline-only builds', () => {
    const html = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
      '<meta name="alloflow-offline-only" content="1"><title>Test</title></head><body>' +
      '<a id="cls-link" href="classroom-import.html">Import from Google Classroom</a>' +
      '<a id="drv-link" href="packets-drive.html#form-title=Exit&form-lines=Q1">Google Form</a>' +
      '</body></html>';
    const dom = new JSDOM(html, { url: 'https://packets.school.test/packets-it.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const openedUrls = [];
    dom.window.open = (url) => { openedUrls.push(String(url)); return { closed: false }; };
    vm.runInContext(read('packets-page.js'), dom.getInternalVMContext(), { filename: 'packets-page.js' });

    expect(dom.window.document.getElementById('cls-link').hidden).toBe(true);
    expect(dom.window.document.getElementById('drv-link').getAttribute('href')).toBe('packets-quiz-export.html#form-title=Exit&form-lines=Q1');

    // Blocked omitted page returns null without calling native window.open
    const blocked = dom.window.open('classroom-import.html');
    expect(blocked).toBeNull();
    expect(openedUrls).toEqual([]);

    // Drive form popup rewrites cleanly to packets-quiz-export.html
    const redirected = dom.window.open('packets-drive.html#form-title=Exit&form-lines=Q1');
    expect(redirected).toBeTruthy();
    expect(openedUrls).toEqual(['packets-quiz-export.html#form-title=Exit&form-lines=Q1']);
  });

  it('builds a verifiable 6-file Classroom Quiz Kit (.zip), supports JSON drafts, and mounts Mode B/C Drive vs Mode A air-gap handoffs', async () => {
    const QuizExport = require(path.join(ROOT, 'packets_quiz_export.js'));
    const VerifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
    const ZipLib = require(path.join(ROOT, 'packets_zip.js'));
    const DocxLib = require(path.join(ROOT, 'packets_docx.js'));
    const Bilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));

    const linesText = [
      'Which fraction equals 1/2? | 1/3 | *2/4 | 3/5 | 2/3',
      'Which word has a silent e? | cat | *kite | sun | map',
      'Explain how you checked your work.'
    ].join('\n');

    // 1. Classroom Quiz Kit ZIP
    const kit = QuizExport.buildQuizClassroomZip('Unit 5 Check', linesText, {
      homeLang: 'es',
      stationBilingual: Bilingual,
      verifyCore: VerifyCore,
      zipLib: ZipLib,
      docxLib: DocxLib
    });
    expect(kit).toBeTruthy();
    expect(kit.filename).toBe('unit-5-check-classroom-quiz-kit.zip');
    expect(kit.count).toBe(6);

    const zipEntries = readStoreZipEntries(concatParts(kit.parts));
    expect(Object.keys(zipEntries).sort()).toEqual([
      'README-TEACHER.txt',
      'unit-5-check-form-a-editable.docx',
      'unit-5-check-form-a-paper-and-key.html',
      'unit-5-check-form-a-student-quiz.html',
      'unit-5-check-form-b-paper-and-key.html',
      'unit-5-check-form-b-student-quiz.html'
    ]);

    // Both Form A and Form B digital quizzes pass AlloPacketVerify HEADLINE.closed with 0 warnings
    for (const fname of ['unit-5-check-form-a-student-quiz.html', 'unit-5-check-form-b-student-quiz.html']) {
      const rep = VerifyCore.verifyPacket(zipEntries[fname].toString('utf8'));
      expect(rep.headline).toBe(VerifyCore.HEADLINE.closed);
      expect(rep.script.verdict).toBe('agree');
      expect(rep.counts.notExpected).toBe(0);
      expect(rep.counts.look).toBe(0);
    }

    // Embedded DOCX inside ZIP is valid OOXML
    const docxEntries = readStoreZipEntries(zipEntries['unit-5-check-form-a-editable.docx']);
    expect(docxEntries['word/document.xml']).toBeTruthy();
    expect(docxEntries['word/document.xml'].toString('utf8')).toContain('Unit 5 Check');

    // README contains Form A / Form B answer summary
    const readme = zipEntries['README-TEACHER.txt'].toString('utf8');
    expect(readme).toContain('Form A=B / Form B=');
    expect(readme).toContain('(2/4)');
    expect(readme).toContain('packets-results.html');

    // 2. JSON draft round-trip & validation
    const draftObj = QuizExport.buildQuizDraftObject({
      title: 'Unit 5 Check',
      homeLang: 'es',
      shuffleChoices: true,
      text: linesText
    });
    const parsedDraft = QuizExport.parseQuizDraftFile(JSON.stringify(draftObj));
    expect(parsedDraft.ok).toBe(true);
    expect(parsedDraft.draft.itemsCount).toBe(3);
    expect(parsedDraft.draft.homeLang).toBe('es');
    expect(parsedDraft.draft.shuffleChoices).toBe(true);
    expect(QuizExport.parseQuizDraftFile('{"kind":"wrong"}').ok).toBe(false);

    // 3. JSDOM Standard Mode B/C: mounts both Playlist + Drive buttons, downloads ZIP & JSON, loads draft JSON
    const rawHtml = read('packets-quiz-export.html');
    const stdDom = new JSDOM(rawHtml, { url: 'https://packets.school.test/packets-quiz-export.html', runScripts: 'outside-only' });
    openWindows.push(stdDom.window);
    const downloads = [];
    stdDom.window.URL.createObjectURL = (blob) => {
      downloads.push({ size: blob ? blob.size : 0, type: blob ? blob.type : '' });
      return 'blob:qe-' + downloads.length;
    };
    stdDom.window.URL.revokeObjectURL = () => {};
    const stdCtx = stdDom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_verify_core.js', 'packets_station_bilingual.js', 'packets_zip.js', 'packets_docx.js', 'packets_handoff.js', 'packets_quiz_export.js']) {
      vm.runInContext(read(s), stdCtx, { filename: s });
    }
    const doc = stdDom.window.document;
    expect(doc.querySelector('#qe-handoff-actions [data-add-to-playlist]')).toBeTruthy();
    expect(doc.querySelector('#qe-handoff-actions [data-send-to-drive]')).toBeTruthy();

    doc.getElementById('qe-title').value = 'Unit 5 Check';
    doc.getElementById('qe-items').value = linesText;
    doc.getElementById('qe-download-zip').click();
    doc.getElementById('qe-save-json').click();
    expect(downloads).toHaveLength(2);
    expect(downloads[0].type).toBe('application/zip');
    expect(downloads[1].type).toBe('application/json;charset=utf-8');

    // Load saved draft JSON back into empty form
    doc.getElementById('qe-title').value = '';
    doc.getElementById('qe-items').value = '';
    const jsonInput = doc.getElementById('qe-json-file');
    Object.defineProperty(jsonInput, 'files', {
      configurable: true,
      value: [{ name: 'unit-5-quiz-draft.json', text: async () => JSON.stringify(draftObj) }]
    });
    jsonInput.dispatchEvent(new stdDom.window.Event('change'));
    await new Promise((r) => setTimeout(r, 15));
    expect(doc.getElementById('qe-title').value).toBe('Unit 5 Check');
    expect(doc.getElementById('qe-shuffle').checked).toBe(true);
    expect(doc.getElementById('qe-home-lang').value).toBe('es');

    // 4. JSDOM Air-Gapped Mode A: suppresses Drive button while keeping Playlist & Quiz Kit ZIP
    const airHtml = rawHtml.replace('<meta name="referrer"', '<meta name="alloflow-offline-only" content="1">\n<meta name="referrer"');
    const airDom = new JSDOM(airHtml, { url: 'https://packets.school.test/packets-quiz-export.html', runScripts: 'outside-only' });
    openWindows.push(airDom.window);
    const airCtx = airDom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_verify_core.js', 'packets_station_bilingual.js', 'packets_zip.js', 'packets_docx.js', 'packets_handoff.js', 'packets_quiz_export.js']) {
      vm.runInContext(read(s), airCtx, { filename: s });
    }
    expect(airDom.window.document.querySelector('#qe-handoff-actions [data-add-to-playlist]')).toBeTruthy();
    expect(airDom.window.document.querySelector('#qe-handoff-actions [data-send-to-drive]')).toBeNull();
  });

  it('generates editable Word (.docx) IT Security Brief & Teacher Day-1 Card in District Setup and bundles them outside site/ in release CLI', () => {
    const Setup = require(path.join(ROOT, 'packets_district_setup.js'));
    const DocxLib = require(path.join(ROOT, 'packets_docx.js'));
    const Release = require(path.join(ROOT, 'dev-tools', 'build_district_release.cjs'));

    const modeC = Setup.buildDistrictConfig({
      mode: 'oauth',
      name: 'Harbor Unified',
      domain: 'harbor.k12.org',
      clientId: '987654321-harbor.apps.googleusercontent.com',
      origins: 'https://packets.harbor.k12.org'
    });
    expect(modeC.ok).toBe(true);

    const briefDocx = Setup.buildItSecurityBriefDocx(modeC, { docxLib: DocxLib });
    expect(briefDocx.filename).toBe('harbor-unified-IT-Security-Review-Brief.docx');
    const briefXml = readStoreZipEntries(briefDocx.bytes)['word/document.xml'].toString('utf8');
    expect(briefXml).toContain('Harbor Unified');
    expect(briefXml).toContain('987654321-harbor.apps.googleusercontent.com');
    expect(briefXml).toContain('Mailbox Lite');

    const cardDocx = Setup.buildTeacherRolloutCardDocx(modeC, { docxLib: DocxLib });
    expect(cardDocx.filename).toBe('harbor-unified-Teacher-Day-1-Quick-Card.docx');
    const cardXml = readStoreZipEntries(cardDocx.bytes)['word/document.xml'].toString('utf8');
    expect(cardXml).toContain('Harbor Unified');
    expect(cardXml).toContain('14 K');
    expect(cardXml).toContain('classroom-import.html');

    // JSDOM clicks on packets-district-setup.html
    const dom = new JSDOM(read('packets-district-setup.html'), { url: 'https://packets.school.test/packets-district-setup.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const downloads = [];
    dom.window.URL.createObjectURL = (blob) => {
      downloads.push({ size: blob ? blob.size : 0, type: blob ? blob.type : '' });
      return 'blob:ds-docx-' + downloads.length;
    };
    dom.window.URL.revokeObjectURL = () => {};
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_qr_crypto.js', 'packets_zip.js', 'packets_docx.js', 'packets_district_setup.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    dom.window.document.getElementById('ds-name').value = 'Harbor Unified';
    dom.window.document.getElementById('ds-domain').value = 'harbor.k12.org';
    dom.window.document.getElementById('ds-download-brief-docx').click();
    dom.window.document.getElementById('ds-download-teacher-card-docx').click();
    expect(downloads).toHaveLength(2);
    expect(downloads[0].type).toBe(DocxLib.MIME);
    expect(downloads[1].type).toBe(DocxLib.MIME);

    // Real turnkey district release bundles both DOCX files strictly outside site/
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-s45-rel-'));
    try {
      const cfgPath = path.join(tmp, 'harbor-config.json');
      fs.writeFileSync(cfgPath, modeC.serialized, 'utf8');
      const outDir = path.join(tmp, 'release');
      const rel = Release.buildRelease({
        out: outDir,
        districtConfig: cfgPath,
        pages: ['packets.html', 'packets-district-setup.html'],
        log: () => {}
      });
      expect(rel.ok).toBe(true);
      expect(fs.existsSync(rel.itDocs.briefDocxPath)).toBe(true);
      expect(fs.existsSync(rel.itDocs.teacherCardDocxPath)).toBe(true);
      expect(rel.itDocs.briefDocxPath.startsWith(rel.siteDir)).toBe(false);
      expect(rel.itDocs.teacherCardDocxPath.startsWith(rel.siteDir)).toBe(false);
      expect(readStoreZipEntries(fs.readFileSync(rel.itDocs.briefDocxPath))['word/document.xml']).toBeTruthy();
      expect(readStoreZipEntries(fs.readFileSync(rel.itDocs.teacherCardDocxPath))['word/document.xml']).toBeTruthy();

      const summary = fs.readFileSync(rel.summaryPath, 'utf8');
      expect(summary).toContain('docs/IT-Security-Review-Brief.html & .docx');
      expect(summary).toContain('docs/TEACHER-DAY-1-QUICK-CARD.html & .docx');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
