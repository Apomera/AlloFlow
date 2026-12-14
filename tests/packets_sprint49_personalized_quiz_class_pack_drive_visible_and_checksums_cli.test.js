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

describe('Sprint 49 — Personalized Alternating Form A/B Class Quiz Pack, Always-Visible Drive Quiz Builder & Cross-Platform --checksums CLI', () => {
  const openWindows = [];
  afterEach(() => {
    while (openWindows.length) {
      try { openWindows.pop().close(); } catch (_) {}
    }
  });

  it('builds a Personalized Class Quiz Pack (.zip) with alternating Form A/B, pre-filled code names, HEADLINE.closed verification & roster import', async () => {
    const QuizExport = require(path.join(ROOT, 'packets_quiz_export.js'));
    const VerifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
    const ZipLib = require(path.join(ROOT, 'packets_zip.js'));
    const DocxLib = require(path.join(ROOT, 'packets_docx.js'));

    // Roster extraction supports Class Settings + Google Classroom JSON and refuses locked vaults
    const clsExtract = QuizExport.extractCodeNamesFromRoster(JSON.stringify({
      students: [{ code: 'BlueFox', fullName: 'IGNORE PII' }, { code: 'RedPanda' }]
    }));
    expect(clsExtract.ok).toBe(true);
    expect(clsExtract.codes).toEqual(['BlueFox', 'RedPanda']);

    const crExtract = QuizExport.extractCodeNamesFromRoster(JSON.stringify({
      exportVersion: 4,
      students: { GreenOwl: { name: 'IGNORE' }, GoldFinch: {} }
    }));
    expect(crExtract.ok).toBe(true);
    expect(crExtract.codes).toEqual(['GreenOwl', 'GoldFinch']);

    const lockedRefuse = QuizExport.extractCodeNamesFromRoster(JSON.stringify({ kind: 'alloflow-rti-vault/1', ciphertext: 'abc' }));
    expect(lockedRefuse.ok).toBe(false);

    // Build 4-student personalized class quiz pack
    const tpl = QuizExport.STARTER_TEMPLATES[1]; // Fractions
    const kit = QuizExport.buildPersonalizedQuizClassZip(tpl.title, tpl.text, ['BlueFox', 'RedPanda', 'GreenOwl', 'GoldFinch'], {
      alternateForms: true,
      verifyCore: VerifyCore,
      zipLib: ZipLib,
      docxLib: DocxLib
    });
    expect(kit).toBeTruthy();
    expect(kit.studentCount).toBe(4);
    expect(kit.count).toBe(9); // 4 students + 2 paper + 1 docx + 1 map CSV + 1 README
    expect(kit.assignments.map((a) => a.form)).toEqual(['Form A', 'Form B', 'Form A', 'Form B']);

    const entries = readStoreZipEntries(concatParts(kit.parts));
    const foxFile = kit.assignments[0].fileName;
    const pandaFile = kit.assignments[1].fileName;
    expect(entries[foxFile]).toBeTruthy();
    expect(entries[pandaFile]).toBeTruthy();
    expect(entries['TEACHER-ASSIGNMENT-MAP.csv']).toBeTruthy();
    expect(entries['README-CLASS-QUIZ-PACK.txt']).toBeTruthy();

    // Verify both Form A and Form B personalized files pass HEADLINE.closed with 0 warnings
    for (const f of [foxFile, pandaFile]) {
      const rep = VerifyCore.verifyPacket(entries[f].toString('utf8'));
      expect(rep.headline).toBe(VerifyCore.HEADLINE.closed);
      expect(rep.script.verdict).toBe('agree');
      expect(rep.counts.notExpected).toBe(0);
      expect(rep.counts.look).toBe(0);
    }

    // Running BlueFox's file with NO URL hash pre-fills #q-learner = 'BlueFox'
    const foxDom = new JSDOM(entries[foxFile].toString('utf8'), { url: 'https://packets.school.test/quiz.html', runScripts: 'dangerously' });
    openWindows.push(foxDom.window);
    expect(foxDom.window.document.getElementById('q-learner').value).toBe('BlueFox');

    // Assignment map CSV maps code names -> Form A/B cleanly with zero real names
    const mapCsv = entries['TEACHER-ASSIGNMENT-MAP.csv'].toString('utf8');
    expect(mapCsv).toContain('BlueFox,Form A,' + foxFile);
    expect(mapCsv).toContain('RedPanda,Form B,' + pandaFile);

    // JSDOM interaction on packets-quiz-export.html: import roster JSON + download Class Quiz Pack ZIP
    const pageDom = new JSDOM(read('packets-quiz-export.html'), { url: 'https://packets.school.test/packets-quiz-export.html', runScripts: 'outside-only' });
    openWindows.push(pageDom.window);
    const downloads = [];
    pageDom.window.URL.createObjectURL = (blob) => {
      downloads.push({ size: blob ? blob.size : 0, type: blob ? blob.type : '' });
      return 'blob:cls-quiz-' + downloads.length;
    };
    pageDom.window.URL.revokeObjectURL = () => {};
    const ctx = pageDom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_verify_core.js', 'packets_station_bilingual.js', 'packets_zip.js', 'packets_docx.js', 'packets_handoff.js', 'packets_quiz_export.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    const pDoc = pageDom.window.document;
    pDoc.getElementById('qe-title').value = tpl.title;
    pDoc.getElementById('qe-items').value = tpl.text;

    const rosterInput = pDoc.getElementById('qe-roster-file');
    Object.defineProperty(rosterInput, 'files', {
      configurable: true,
      value: [{ name: 'classroom-roster.json', text: async () => JSON.stringify({ exportVersion: 4, students: { BlueFox: {}, RedPanda: {}, GreenOwl: {} } }) }]
    });
    rosterInput.dispatchEvent(new pageDom.window.Event('change'));
    await new Promise((r) => setTimeout(r, 15));

    expect(pDoc.getElementById('qe-roster-codes').value).toBe('BlueFox, RedPanda, GreenOwl');
    pDoc.getElementById('qe-download-class-zip').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].type).toBe('application/zip');
    expect(pDoc.getElementById('qe-status').textContent).toContain('3 personalized student HTML quizzes, alternating Form A / Form B');
  });

  it('keeps #drive-form-section visible on packets-drive.html immediately with zero mailbox connected', () => {
    const dom = new JSDOM(read('packets-drive.html'), { url: 'https://packets.school.test/packets-drive.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_verify_core.js', 'packets_station_bilingual.js', 'packets_zip.js', 'packets_docx.js', 'packets_quiz_export.js', 'packets_drive_deliver.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    const doc = dom.window.document;
    expect(doc.getElementById('drive-form-section').hidden).toBe(false);
    expect(doc.getElementById('drive-send-section').hidden).toBe(true);
  });

  it('verifies single-school and multi-school POSIX SHA256SUMS files cross-platform via verify_district_build.cjs --checksums and fails closed on tampering or traversal', () => {
    const multi = require(path.join(ROOT, 'dev-tools', 'build_multi_school_release.cjs'));
    const verifier = require(path.join(ROOT, 'dev-tools', 'verify_district_build.cjs'));

    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-s49-sums-'));
    try {
      const rosterPath = path.join(tmp, 'schools.json');
      fs.writeFileSync(rosterPath, JSON.stringify({
        kind: multi.ROSTER_KIND,
        districtName: 'Summit USD',
        allowedMailboxDomain: 'summit.k12.org',
        schools: [
          { id: 'pine-elem', name: 'Pine Elementary', mode: 'offline' },
          { id: 'oak-mid', name: 'Oak Middle', mode: 'apps-script' }
        ]
      }, null, 2), 'utf8');

      const outDir = path.join(tmp, 'rollout');
      const built = multi.buildMultiSchoolRelease({
        rosterPath,
        out: outDir,
        pages: ['packets.html', 'packets-verify.html'],
        log: () => {}
      });
      expect(built.ok).toBe(true);

      // 1. Clean multi-school verification via runCli(['--checksums=...'])
      const logs = [];
      const cliOk = verifier.runCli(['--checksums=' + built.districtChecksumsPath], {
        log: (m) => logs.push(m),
        error: (m) => logs.push('ERR:' + m)
      });
      expect(cliOk.ok).toBe(true);
      expect(cliOk.schools).toEqual(['oak-mid', 'pine-elem']);
      expect(cliOk.verifiedCount).toBe(cliOk.totalCount);
      expect(logs.join('\n')).toContain('PASS: POSIX SHA-256 checksums verified');

      // 2. Single-school SHA256SUMS.txt passes cleanly too
      const singleOk = verifier.verifyChecksumsFile(built.schools[0].checksumsPath);
      expect(singleOk.ok).toBe(true);
      expect(singleOk.hasManifest).toBe(true);

      // 3. Tamper 1 byte in pine-elem/site/packets.html -> fails closed with SHA-256 mismatch
      const targetHtml = path.join(outDir, 'schools', 'pine-elem', 'site', 'packets.html');
      fs.appendFileSync(targetHtml, ' ', 'utf8');
      const tampered = verifier.verifyChecksumsFile(built.districtChecksumsPath);
      expect(tampered.ok).toBe(false);
      expect(tampered.errors.some((e) => /SHA-256 mismatch.*pine-elem\/site\/packets\.html/.test(e))).toBe(true);

      // 4. Rejects path traversal & forbidden secret filenames fail-closed
      const badSums = path.join(tmp, 'BAD-SHA256SUMS.txt');
      fs.writeFileSync(badSums, '0'.repeat(64) + '  ../outside.txt\n' + '1'.repeat(64) + '  site/PRIVATE-RECOVERY-KEY.txt\n', 'utf8');
      const badRes = verifier.verifyChecksumsFile(badSums);
      expect(badRes.ok).toBe(false);
      expect(badRes.errors.some((e) => /traversal/i.test(e))).toBe(true);
      expect(badRes.errors.some((e) => /secret/i.test(e))).toBe(true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
