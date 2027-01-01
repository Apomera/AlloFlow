import { describe, expect, it, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const VerifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
const StationBilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));
const ResultsReader = require(path.join(ROOT, 'packets_results_reader.js'));
const ZipLib = require(path.join(ROOT, 'packets_zip.js'));
globalThis.AlloPacketZip = ZipLib;
const DocxLib = require(path.join(ROOT, 'packets_docx.js'));
const QuizExport = require(path.join(ROOT, 'packets_quiz_export.js'));

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

const SAMPLE_LINES = [
  'Which fraction equals 1/2? | 1/3 | *2/4 | 3/4 | 1/5',
  'What is 7 × 8? | 48 | 54 | *56 | 64',
  'Explain how you know your answer is reasonable.'
].join('\n');

function extractDocxDocumentXml(bytes) {
  // Uncompressed STORE ZIP (packets_zip.js): locate word/document.xml entry directly
  const buf = Buffer.from(bytes);
  expect(buf[0]).toBe(0x50);
  expect(buf[1]).toBe(0x4b);
  const text = buf.toString('utf8');
  const start = text.indexOf('<w:document');
  const end = text.indexOf('</w:document>', start);
  expect(start).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(start);
  return text.slice(start, end + '</w:document>'.length);
}

describe('Sprint 40: Offline Quiz Portal/iPad bridge, Form B shuffle, Word DOCX export & air-gapped Packet import', () => {
  it('passes AlloPacketVerify HEADLINE.closed with 0 warnings and posts alloflow-packet-save to parent Domain Portal / packets-open.html', async () => {
    const html = QuizExport.buildOfflineStudentQuizHtml('Fractions Check', SAMPLE_LINES, {
      verifyCore: VerifyCore,
      homeLang: 'ar',
      stationBilingual: StationBilingual,
      shuffleChoices: true,
    });

    // 1. Cryptographic & static audit: closed, 0 warnings, postMessage classified EXPECTED
    const audit = VerifyCore.verifyPacket(html, 'fractions-check-form-b-offline-student-quiz.html');
    expect(audit.headline).toBe(VerifyCore.HEADLINE.closed);
    expect(audit.script.verdict).toBe('agree');
    expect((audit.findings || []).filter((f) => f.cls !== 'expected in this kind of file')).toEqual([]);
    const pmFinding = audit.findings.find((f) => f.id === 'post-message');
    expect(pmFinding).toBeTruthy();
    expect(pmFinding.cls).toBe('expected in this kind of file');

    // 2. Run inside simulated Domain Portal iframe (window.parent !== window)
    const dom = new JSDOM(html, { url: 'https://portal.school.test/quiz', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const posted = [];
    Object.defineProperty(dom.window, 'parent', {
      configurable: true,
      value: { postMessage: (msg, origin) => posted.push({ msg, origin }) },
    });
    const scriptCode = dom.window.document.querySelectorAll('script')[1].textContent;
    vm.runInContext(scriptCode, dom.getInternalVMContext());

    const doc = dom.window.document;
    doc.getElementById('q-learner').value = 'BlueFox';
    // Choose the auto-graded correct answers (*2/4 and *56) regardless of Form B shuffled order
    const r0 = [...doc.querySelectorAll('input[name="q_0"]')].find((i) => i.value === '2/4');
    const r1 = [...doc.querySelectorAll('input[name="q_1"]')].find((i) => i.value === '56');
    r0.checked = true;
    r1.checked = true;
    doc.querySelector('textarea.q-text').value = '2/4 simplifies to 1/2';

    doc.getElementById('q-check').click();
    expect(doc.getElementById('q-status').textContent).toContain('2 of 2 auto-graded');
    doc.getElementById('q-save').click();

    expect(posted).toHaveLength(1);
    expect(posted[0].origin).toBe('*');
    expect(posted[0].msg.kind).toBe('alloflow-packet-save');
    expect(posted[0].msg.name).toMatch(/^Packets-quiz-BlueFox-\d{4}-\d{2}-\d{2}\.csv$/);
    expect(doc.getElementById('q-status').textContent).toContain('school portal');

    // 3. Posted CSV parses cleanly in AlloPacketResults.read() with Form B marker and full score
    const parsed = await ResultsReader.read(posted[0].msg.text, { name: posted[0].msg.name });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(1);
    expect(parsed.sessions[0].learner).toBe('BlueFox');
    expect(parsed.sessions[0].form).toBe('offline-quiz-b');
    const items = parsed.sessions[0].items;
    expect(items).toHaveLength(3);
    expect(items.filter((it) => it.correct)).toHaveLength(2);
    expect(items[2]).toMatchObject({ practice: true, correct: false, firstTry: false, responses: ['2/4 simplifies to 1/2'] });
    expect(parsed.sessions[0].summary.accuracyPct).toBe(100);
  });

  it('produces deterministic Form B shuffled choices with matching answer keys across Offline Quiz, Paper HTML, and Word DOCX', () => {
    const itemsA = QuizExport.parseFormLines(SAMPLE_LINES);
    const itemsB1 = QuizExport.shuffleQuizChoices(itemsA, 'Fractions Check|form-b');
    const itemsB2 = QuizExport.shuffleQuizChoices(itemsA, 'Fractions Check|form-b');
    expect(itemsB1).toEqual(itemsB2);
    expect(itemsB1[0].options).not.toEqual(itemsA[0].options);
    expect(itemsB1[0].correct).toBe('2/4');
    expect(itemsB1[1].correct).toBe('56');

    const letters = 'ABCDEFGHIJKL';
    const expectedLetter0 = letters.charAt(itemsB1[0].options.indexOf('2/4'));
    const expectedLetter1 = letters.charAt(itemsB1[1].options.indexOf('56'));

    // Paper HTML matches exact Form B letters
    const paperB = QuizExport.buildPrintableFormQuizHtml('Fractions Check', itemsA, {
      shuffleChoices: true,
      homeLang: 'es',
      stationBilingual: StationBilingual,
    });
    expect(paperB).toContain('Fractions Check (Form B)');
    expect(paperB).toContain('<strong>' + expectedLetter0 + '. 2/4</strong>');
    expect(paperB).toContain('<strong>' + expectedLetter1 + '. 56</strong>');

    // Editable Word .docx matches exact Form B title, choices, bilingual box, and Teacher Answer Key letters
    const docxB = QuizExport.buildQuizDocx('Fractions Check', itemsA, {
      shuffleChoices: true,
      homeLang: 'es',
      docxLib: DocxLib,
    });
    expect(docxB).toBeTruthy();
    expect(docxB.filename).toBe('fractions-check-form-b-quiz-and-key.docx');
    const docXml = extractDocxDocumentXml(docxB.bytes);
    expect(docXml).toContain('Fractions Check (Form B)');
    expect(docXml).toContain(expectedLetter0 + '. 2/4');
    expect(docXml).toContain(expectedLetter1 + '. 56');
    expect(docXml).toContain('For the teacher');
  });

  it('mounts Packet import, Form B toggle, Word DOCX download, and Playlist/Drive handoff (suppressing Drive in air-gapped Mode A)', async () => {
    const sourceQuizHtml = QuizExport.buildOfflineStudentQuizHtml('Ecosystems Check', [
      'Which organism is a producer? | Rabbit | *Oak tree | Fox',
      'What gas do plants release? | *Oxygen | Methane | Nitrogen'
    ].join('\n'), { verifyCore: VerifyCore });

    // Standalone extractFormFromPacket round-trip
    const extracted = QuizExport.extractFormFromPacket(sourceQuizHtml, VerifyCore);
    expect(extracted.ok).toBe(true);
    expect(extracted.title).toBe('Ecosystems Check');
    expect(extracted.count).toBe(2);
    expect(extracted.lines[0]).toContain('*Oak tree');

    function mountQuizPage(offlineOnly) {
      let html = read('packets-quiz-export.html');
      if (offlineOnly) {
        html = html.replace('<meta name="referrer" content="no-referrer">', '<meta name="referrer" content="no-referrer">\n<meta name="alloflow-offline-only" content="1">');
      }
      const dom = new JSDOM(html, { url: 'https://packets.school.test/packets-quiz-export.html', runScripts: 'outside-only' });
      openWindows.push(dom.window);
      const downloads = [];
      dom.window.URL.createObjectURL = (blob) => {
        downloads.push({ size: blob ? blob.size : 0, type: blob ? blob.type : '' });
        return 'blob:test-' + downloads.length;
      };
      dom.window.URL.revokeObjectURL = () => {};
      const ctx = dom.getInternalVMContext();
      for (const s of ['packets-page.js', 'packets_verify_core.js', 'packets_station_bilingual.js', 'packets_zip.js', 'packets_docx.js', 'packets_handoff.js', 'packets_quiz_export.js']) {
        vm.runInContext(read(s), ctx, { filename: s });
      }
      return { win: dom.window, doc: dom.window.document, downloads };
    }

    // 1. Normal mode: mounts BOTH Add to Unit Playlist and Send to Google Drive, imports Packet .html, exports Form B .docx
    const normal = mountQuizPage(false);
    expect(normal.doc.querySelector('#qe-handoff-actions [data-add-to-playlist]')).toBeTruthy();
    expect(normal.doc.querySelector('#qe-handoff-actions [data-send-to-drive]')).toBeTruthy();

    // Simulate importing a saved Packet .html into #qe-packet-file
    const fileInput = normal.doc.getElementById('qe-packet-file');
    Object.defineProperty(fileInput, 'files', {
      configurable: true,
      value: [{ name: 'ecosystems.html', text: async () => sourceQuizHtml }],
    });
    fileInput.dispatchEvent(new normal.win.Event('change'));
    await new Promise((r) => setTimeout(r, 20));
    expect(normal.doc.getElementById('qe-title').value).toBe('Ecosystems Check');
    expect(normal.doc.getElementById('qe-items').value).toContain('*Oak tree');
    expect(normal.doc.getElementById('qe-status').textContent).toContain('Imported 2 question(s)');

    // Turn on Form B and download Word .docx
    normal.doc.getElementById('qe-shuffle').checked = true;
    normal.doc.getElementById('qe-download-docx').click();
    expect(normal.downloads).toHaveLength(1);
    expect(normal.downloads[0].type).toBe(DocxLib.MIME);
    expect(normal.doc.getElementById('qe-status').textContent).toContain('ecosystems-check-form-b-quiz-and-key.docx');

    // 2. Air-gapped Mode A: keeps Add to Unit Playlist and suppresses Send to Google Drive
    const airgap = mountQuizPage(true);
    expect(airgap.doc.querySelector('#qe-handoff-actions [data-add-to-playlist]')).toBeTruthy();
    expect(airgap.doc.querySelector('#qe-handoff-actions [data-send-to-drive]')).toBeNull();
  });
});
