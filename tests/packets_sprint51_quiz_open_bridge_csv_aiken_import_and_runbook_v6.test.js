import { describe, expect, it } from 'vitest';
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const QuizExport = require('../packets_quiz_export.js');
const DriveDeliver = require('../packets_drive_deliver.js');
const VerifyCore = require('../packets_verify_core.js');
const QrCrypto = require('../packets_qr_crypto.js');
const ZipLib = require('../packets_zip.js');
const DocxLib = require('../packets_docx.js');
const StationBilingual = require('../packets_station_bilingual.js');
const DistrictSetup = require('../packets_district_setup.js');
const ReleaseBuilder = require('../dev-tools/build_district_release.cjs');

function concatParts(parts) {
  const total = parts.reduce((s, p) => s + p.byteLength, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) { out.set(p, off); off += p.byteLength; }
  return out;
}

function readZipEntries(buf) {
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const dec = new TextDecoder('utf-8');
  const entries = new Map();
  let off = 0;
  while (off + 30 <= buf.length && view.getUint32(off, true) === 0x04034b50) {
    const compSize = view.getUint32(off + 18, true);
    const nameLen = view.getUint16(off + 26, true);
    const extraLen = view.getUint16(off + 28, true);
    const name = dec.decode(buf.subarray(off + 30, off + 30 + nameLen));
    const dataStart = off + 30 + nameLen + extraLen;
    entries.set(name, buf.slice(dataStart, dataStart + compSize));
    off = dataStart + compSize;
  }
  return entries;
}

function injectSnapshot(html, items) {
  const block = '<script type="application/json" id="packet-store-snapshot">'
    + JSON.stringify({ kind: 'alloflow-packet-store', items }).replace(/</g, '\\u003c')
    + '</script>';
  return html.replace('</head>', block + '</head>');
}

describe('Sprint 51: Offline Quiz Save-Place/Progress Bridge, CSV/Aiken Importer & Runbook/IT Kit v6', () => {
  it('1) persists/resumes student answers and reports My Progress via packets-open snapshot bridge while staying HEADLINE.closed', () => {
    const kp = QrCrypto.generateKeyPair();
    const quizLines = [
      'What is 3/4 equal to? | 1/2 | *6/8 | 2/3',
      'Which fraction is greater than 1/2? | 1/4 | *3/4 | 2/5',
      'Explain your strategy.'
    ].join('\n');

    const html = QuizExport.buildOfflineStudentQuizHtml('Fractions Mid-Unit', quizLines, {
      verifyCore: VerifyCore,
      qrPublicKey: kp.publicKey,
      qrCrypto: QrCrypto
    });

    // Strict VerifyCore contract: HEADLINE.closed, 0 unexpected, 0 look items, exact single postMessage bridge
    const audit = VerifyCore.verifyPacket(html);
    expect(audit.headline).toBe(VerifyCore.HEADLINE.closed);
    expect(audit.counts.notExpected).toBe(0);
    expect(audit.counts.look).toBe(0);
    expect(html).toContain("getElementById('packet-store-snapshot')");

    // Run 1: student enters code name and answers Q1 inside packets-open frame -> posts alloflow-packet-store
    const posted1 = [];
    const dom1 = new JSDOM(injectSnapshot(html, {}), {
      runScripts: 'dangerously',
      url: 'https://packets.example.test/quiz.html',
      beforeParse(w) {
        Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
        Object.defineProperty(w, 'parent', {
          value: { postMessage: (msg) => posted1.push(msg) },
          configurable: true
        });
      }
    });
    const d1 = dom1.window.document;
    const learnerInp = d1.getElementById('q-learner');
    learnerInp.value = 'BlueFox';
    learnerInp.dispatchEvent(new dom1.window.Event('input', { bubbles: true }));
    const r1 = d1.querySelector('input[type="radio"][value="6/8"]');
    r1.checked = true;
    r1.dispatchEvent(new dom1.window.Event('change', { bubbles: true }));

    const storeMsgs = posted1.filter((m) => m && m.kind === 'alloflow-packet-store');
    expect(storeMsgs.length).toBeGreaterThanOrEqual(2);
    const lastStore = storeMsgs[storeMsgs.length - 1];
    expect(lastStore.key).toBe('alloflow-take-home:exit-ticket-fractions-mid-unit:1');
    const savedState = JSON.parse(lastStore.value);
    expect(savedState.learner).toBe('BlueFox');
    expect(savedState.index).toBe(1);
    expect(savedState.total).toBe(3);
    expect(savedState.answers).toEqual(['6/8', '', '']);
    expect(savedState.finishedAt).toBe(0);

    // Run 2: reopen inside packets-open with saved snapshot -> restores BlueFox + Q1 answer + progress!
    const posted2 = [];
    const dom2 = new JSDOM(injectSnapshot(html, { [lastStore.key]: lastStore.value }), {
      runScripts: 'dangerously',
      url: 'https://packets.example.test/quiz.html',
      beforeParse(w) {
        Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
        Object.defineProperty(w, 'parent', {
          value: { postMessage: (msg) => posted2.push(msg) },
          configurable: true
        });
      }
    });
    const d2 = dom2.window.document;
    expect(d2.getElementById('q-learner').value).toBe('BlueFox');
    expect(d2.querySelector('input[type="radio"][value="6/8"]').checked).toBe(true);
    expect(d2.getElementById('q-progress').textContent).toBe('Answered 1 of 3');

    // Finish Q2 + Q3 and press Check my answers -> marks finishedAt & posts alloflow-packet-progress!
    const r2 = d2.querySelector('input[type="radio"][value="3/4"]');
    r2.checked = true;
    r2.dispatchEvent(new dom2.window.Event('change', { bubbles: true }));
    const shortInp = d2.querySelector('textarea.q-text');
    shortInp.value = 'Double numerator and denominator';
    shortInp.dispatchEvent(new dom2.window.Event('input', { bubbles: true }));
    d2.getElementById('q-check').click();

    const finishStore = posted2.filter((m) => m && m.kind === 'alloflow-packet-store').pop();
    expect(JSON.parse(finishStore.value).finishedAt).toBeGreaterThan(0);

    const progMsg = posted2.find((m) => m && m.kind === 'alloflow-packet-progress');
    expect(progMsg).toBeTruthy();
    expect(progMsg.summary.codeName).toBe('BlueFox');
    expect(progMsg.summary.activities).toEqual(['exit_ticket']);
    expect(progMsg.summary.given).toBe(2);
    expect(progMsg.summary.correct).toBe(2);
    expect(progMsg.summary.firstTry).toBe(2);

    // Press Start over -> posts value: null to clear saved place
    d2.getElementById('q-reset').click();
    const clearedMsg = posted2.filter((m) => m && m.kind === 'alloflow-packet-store').pop();
    expect(clearedMsg.value).toBeNull();
  });

  it('2) imports Aiken (.txt), CSV, and TSV quiz banks (matching exact numeric answers & short answers) on both Quiz Builder and Drive Hub', async () => {
    const aiken = [
      'Which word has a long vowel sound?',
      'A. cat',
      'B. bike',
      'C. hop',
      'ANSWER: B',
      '',
      'What is 7 x 8?',
      'A) 54',
      'B) 56',
      'C) 64',
      'ANSWER: B'
    ].join('\n');
    const gotAiken = QuizExport.parseImportedQuizText(aiken);
    expect(gotAiken.ok).toBe(true);
    expect(gotAiken.format).toBe('aiken');
    expect(gotAiken.count).toBe(2);
    expect(gotAiken.items[0].correct).toBe('bike');
    expect(gotAiken.items[1].correct).toBe('56');

    const csv = [
      'Question,Choice A,Choice B,Choice C,Answer',
      '"What is 2 + 2, in total?",3,4,5,4',
      'Which planet is red?,Venus,Mars,Saturn,B',
      '"Explain why plants need sunlight.",,,,'
    ].join('\r\n');
    const gotCsv = QuizExport.parseImportedQuizText(csv);
    expect(gotCsv.ok).toBe(true);
    expect(gotCsv.format).toBe('csv');
    expect(gotCsv.count).toBe(3);
    expect(gotCsv.items[0].prompt).toBe('What is 2 + 2, in total?');
    expect(gotCsv.items[0].correct).toBe('4'); // Matched exact numeric choice text "4", not 4th index!
    expect(gotCsv.items[1].correct).toBe('Mars'); // Matched letter B
    expect(gotCsv.items[2].type).toBe('short');

    const tsv = 'Prompt\tOption 1\tOption 2\tKey\nCapital of France?\tLyon\tParis\tParis';
    const gotTsv = QuizExport.parseImportedQuizText(tsv);
    expect(gotTsv.ok).toBe(true);
    expect(gotTsv.format).toBe('tsv');
    expect(gotTsv.items[0].correct).toBe('Paris');

    // Refuses private key text fail-closed
    const bad = QuizExport.parseImportedQuizText('AFSK1.secretkeymaterialhere123456789');
    expect(bad.ok).toBe(false);

    // JSDOM file import on packets-quiz-export.html
    const domQe = new JSDOM(readFileSync('packets-quiz-export.html', 'utf8'), { url: 'https://packets.example.test/packets-quiz-export.html' });
    domQe.window.AlloPacketStationBilingual = StationBilingual;
    domQe.window.AlloPacketVerify = VerifyCore;
    QuizExport.mount(domQe.window.document, domQe.window);
    const qeFileInp = domQe.window.document.getElementById('qe-bank-file');
    Object.defineProperty(qeFileInp, 'files', {
      configurable: true,
      value: [{ name: 'unit5_fractions.csv', text: () => Promise.resolve(csv) }]
    });
    qeFileInp.dispatchEvent(new domQe.window.Event('change'));
    await new Promise((r) => setTimeout(r, 20));
    expect(domQe.window.document.getElementById('qe-title').value).toBe('unit5 fractions');
    expect(domQe.window.document.getElementById('qe-items').value).toContain('*4');
    expect(domQe.window.document.getElementById('qe-status').textContent).toContain('CSV format');

    // JSDOM file import on packets-drive.html
    const domDr = new JSDOM(readFileSync('packets-drive.html', 'utf8'), { url: 'https://packets.example.test/packets-drive.html' });
    domDr.window.AlloPacketStationBilingual = StationBilingual;
    domDr.window.AlloPacketVerify = VerifyCore;
    domDr.window.AlloPacketQuizExport = QuizExport;
    DriveDeliver.mount(domDr.window.document, domDr.window);
    const drFileInp = domDr.window.document.getElementById('form-bank-file');
    const aikenBytes = new TextEncoder().encode(aiken);
    Object.defineProperty(drFileInp, 'files', {
      configurable: true,
      value: [{ name: 'phonics_bank.txt', arrayBuffer: () => Promise.resolve(aikenBytes.buffer) }]
    });
    drFileInp.dispatchEvent(new domDr.window.Event('change'));
    await new Promise((r) => setTimeout(r, 20));
    expect(domDr.window.document.getElementById('form-items').value).toContain('*bike');
    expect(domDr.window.document.getElementById('drive-form-status').textContent).toContain('AIKEN format');
  });

  it('3) embeds tailored --checksums and live smoke_test_district_host.cjs commands across Runbook, IT Kit ZIP, and Release Summary', () => {
    const modeA = DistrictSetup.buildDistrictConfig({ mode: 'offline', name: 'Pine Valley USD' });
    const cmdsA = DistrictSetup.buildVerifyCommands(modeA);
    expect(cmdsA.checksumsCommand).toContain('verify_district_build.cjs --checksums=');
    expect(cmdsA.smokeTestCommand).toContain('smoke_test_district_host.cjs --url=');
    expect(cmdsA.smokeTestCommand).toContain('--offline-only');

    const modeB = DistrictSetup.buildDistrictConfig({ mode: 'apps-script', name: 'Riverside USD', domain: 'riverside.k12.org' });
    const cmdsB = DistrictSetup.buildVerifyCommands(modeB);
    expect(cmdsB.smokeTestCommand).toBe('node dev-tools/smoke_test_district_host.cjs --url=https://packets.riverside.k12.org --domain=riverside.k12.org');

    const runbookB = DistrictSetup.formatDistrictRunbookHtml(modeB);
    expect(runbookB).toContain(cmdsB.checksumsCommand);
    expect(runbookB).toContain(cmdsB.smokeTestCommand);
    expect(runbookB).toContain("script-src 'none'");

    const kitB = DistrictSetup.buildDistrictItKitZip(modeB, { zipLib: ZipLib, docxLib: DocxLib });
    const entries = readZipEntries(concatParts(kitB.parts));
    const readme = new TextDecoder('utf-8').decode(entries.get('README-START-HERE.txt'));
    expect(readme).toContain(cmdsB.checksumsCommand);
    expect(readme).toContain(cmdsB.smokeTestCommand);

    // End-to-end real release build verifies IT-RELEASE-SUMMARY.txt includes Portal v6 + both CLI verify commands
    const work = mkdtempSync(join(tmpdir(), 'alloflow-rel-s51-'));
    try {
      const cfgPath = join(work, 'district.json');
      writeFileSync(cfgPath, modeB.serialized, 'utf8');
      const relOut = join(work, 'release');
      const built = ReleaseBuilder.buildRelease({
        out: relOut,
        districtConfig: cfgPath,
        pages: ['packets.html', 'packets-verify.html', 'packets-class.html', 'packets-drive.html']
      });
      expect(built.ok).toBe(true);
      const summary = readFileSync(join(relOut, 'IT-RELEASE-SUMMARY.txt'), 'utf8');
      expect(summary).toContain('Student Portal v6');
      expect(summary).toContain('verify_district_build.cjs --checksums=');
      expect(summary).toContain('smoke_test_district_host.cjs --url=https://packets.riverside.k12.org --domain=riverside.k12.org');
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  });
});
