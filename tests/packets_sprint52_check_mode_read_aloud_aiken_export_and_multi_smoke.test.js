import { describe, expect, it } from 'vitest';
import { readFileSync, mkdtempSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { createServer } from 'node:http';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const QuizExport = require('../packets_quiz_export.js');
const DriveDeliver = require('../packets_drive_deliver.js');
const VerifyCore = require('../packets_verify_core.js');
const QrCrypto = require('../packets_qr_crypto.js');
const ZipLib = require('../packets_zip.js');
const DocxLib = require('../packets_docx.js');
const StationBilingual = require('../packets_station_bilingual.js');
const DistrictSetup = require('../packets_district_setup.js');
const MultiRelease = require('../dev-tools/build_multi_school_release.cjs');
const SmokeHost = require('../dev-tools/smoke_test_district_host.cjs');

function parseHeadersFile(headersText) {
  const rules = [];
  let current = null;
  for (const raw of headersText.split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) { current = { pattern: line.trim(), headers: {} }; rules.push(current); }
    else if (current) {
      const idx = indexOfOrThrow(line, ':');
      if (idx > 0) current.headers[line.slice(0, idx).trim().toLowerCase()] = line.slice(idx + 1).trim();
    }
  }
  return rules;
}

function headersForPath(rules, urlPath) {
  const out = {};
  for (const r of rules) {
    const pat = r.pattern;
    if (pat === '/*' || pat === urlPath || (pat.endsWith('/*') && urlPath.startsWith(pat.slice(0, -1)))) {
      Object.assign(out, r.headers);
    }
  }
  return out;
}

function startStaticServer(siteDir) {
  const rules = parseHeadersFile(readFileSync(join(siteDir, '_headers'), 'utf8'));
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const reqPath = new URL(req.url, 'http://127.0.0.1').pathname;
      const relPath = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
      const abs = join(siteDir, relPath);
      if (!existsSync(abs)) { res.writeHead(404); res.end('Not found'); return; }
      const hdrs = headersForPath(rules, reqPath);
      if (relPath.endsWith('.html')) hdrs['content-type'] = 'text/html; charset=utf-8';
      else if (relPath.endsWith('.json')) hdrs['content-type'] = 'application/json; charset=utf-8';
      res.writeHead(200, hdrs);
      res.end(readFileSync(abs));
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ url: 'http://127.0.0.1:' + server.address().port, close: () => new Promise((r) => server.close(r)) });
    });
  });
}

describe('Sprint 52: Offline Quiz Check Mode, Local Read-Aloud, Aiken/CSV Export & Multi-School Live Smoke Test', () => {
  it('1) enforces Check Mode (locked single submission, no answer leak) + local-only Read Aloud staying HEADLINE.closed and recognized by packets-open', async () => {
    const kp = QrCrypto.generateKeyPair();
    const quizLines = 'What is 3/4 equal to? | 1/2 | *6/8 | 2/3\nWhich is prime? | 4 | *7 | 9';

    // Default practice mode has zero speechSynthesis references
    const plainHtml = QuizExport.buildOfflineStudentQuizHtml('Plain Practice', quizLines, { verifyCore: VerifyCore });
    expect(plainHtml).not.toContain('speechSynthesis');
    expect(plainHtml).toContain('q-reset');

    // Check Mode + Read Aloud + Sealed QR
    const checkHtml = QuizExport.buildOfflineStudentQuizHtml('Friday Math Check', quizLines, {
      verifyCore: VerifyCore,
      checkMode: true,
      readAloud: true,
      learnerCode: 'GoldFinch',
      qrPublicKey: kp.publicKey,
      qrCrypto: QrCrypto
    });

    const audit = VerifyCore.verifyPacket(checkHtml);
    expect(audit.headline).toBe(VerifyCore.HEADLINE.closed);
    expect(audit.counts.notExpected).toBe(0);
    expect(audit.counts.look).toBe(0);
    expect(checkHtml).toContain('"mode":"check"');
    expect(checkHtml).toContain('"engine":"speechSynthesis"');

    // Execute Check Mode + Read Aloud inside JSDOM with mocked speechSynthesis (1 cloud voice + 1 local voice)
    const spoken = [];
    const dom = new JSDOM(checkHtml, {
      runScripts: 'dangerously',
      url: 'https://packets.example.test/check.html',
      beforeParse(w) {
        Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
        w.SpeechSynthesisUtterance = function (text) { this.text = text; this.voice = null; this.rate = 1; };
        w.speechSynthesis = {
          getVoices: () => [
            { name: 'Cloud Voice', lang: 'en-US', localService: false },
            { name: 'Local Device Voice', lang: 'en-US', localService: true }
          ],
          cancel: () => {},
          speak: (u) => spoken.push(u)
        };
      }
    });
    const doc = dom.window.document;
    expect(doc.getElementById('q-reset')).toBeNull();
    expect(doc.getElementById('q-check').textContent).toBe('Submit my answers');

    // Clicking Read aloud uses ONLY localService voice with semantic spoken math
    const speakBtns = doc.querySelectorAll('button.q-speak');
    expect(speakBtns.length).toBe(2);
    speakBtns[0].click();
    expect(spoken.length).toBe(1);
    expect(spoken[0].voice.localService).toBe(true);
    expect(spoken[0].text).toContain('What is three fourths equal to?');
    expect(spoken[0].text).toContain('one half');
    expect(spoken[0].text).toContain('6 over 8');
    expect(spoken[0].text).toContain('two thirds');

    // Pick wrong answer on Q1 (1/2) and right answer on Q2 (7), submit
    doc.querySelector('input[type="radio"][value="1/2"]').checked = true;
    doc.querySelector('input[type="radio"][value="7"]').checked = true;
    doc.getElementById('q-check').click();

    // Inputs lock, button disables, and NO right/wrong leakage appears on screen
    expect(doc.getElementById('q-check').disabled).toBe(true);
    expect([...doc.querySelectorAll('input[type="radio"]')].every((r) => r.disabled)).toBe(true);
    const fbTexts = [...doc.querySelectorAll('.q-fb')].map((el) => el.textContent);
    expect(fbTexts).toEqual(['Answer recorded.', 'Answer recorded.']);
    expect(doc.getElementById('q-status').textContent).toContain('Submitted 2 of 2');
    expect(doc.getElementById('q-status').textContent).not.toMatch(/right|wrong|correct/i);

    // Sealed QR still carries exact auto-graded Check Mode scores for the teacher!
    doc.getElementById('q-qr').click();
    const sealedCode = doc.getElementById('q-qr-img').getAttribute('data-afqr');
    const unsealed = QrCrypto.unsealResult(sealedCode, kp.secretKey);
    expect(unsealed.ok).toBe(true);
    expect(unsealed.result.packet.mode).toBe('check');
    expect(unsealed.result.items[0].correct).toBe(false);
    expect(unsealed.result.items[1].correct).toBe(true);

    // Open inside packets-open.html -> verifies Check Integrity + Read Aloud accommodation banner!
    const openDom = new JSDOM(readFileSync('packets-open.html', 'utf8'), {
      runScripts: 'outside-only',
      url: 'https://packets.example.test/packets-open.html',
      beforeParse(w) { Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true }); }
    });
    const ow = openDom.window;
    ow.TextDecoder = TextDecoder;
    ow.TextEncoder = TextEncoder;
    ow.eval(readFileSync('packets-page.js', 'utf8'));
    ow.eval(readFileSync('packets_verify_core.js', 'utf8'));
    ow.eval(readFileSync('packets_handoff.js', 'utf8'));
    ow.eval(readFileSync('packets-open.js', 'utf8'));
    const checkBytes = new TextEncoder().encode(checkHtml);
    const fileInp = ow.document.getElementById('file');
    Object.defineProperty(fileInp, 'files', {
      configurable: true,
      value: [{ name: 'friday-check.html', size: checkBytes.byteLength, arrayBuffer: () => Promise.resolve(checkBytes.buffer) }]
    });
    fileInp.dispatchEvent(new ow.Event('change'));
    for (let i = 0; i < 50 && ow.document.getElementById('found').hidden; i++) await new Promise((r) => setTimeout(r, 10));
    expect(ow.document.getElementById('found-line').textContent).toContain('Check accommodation: Read Aloud.');
    expect(ow.document.getElementById('found-integrity').hidden).toBe(false);
    expect(ow.document.getElementById('found-integrity').textContent).toContain('Check integrity');
  });

  it('2) round-trips CSV & Aiken exports through parseImportedQuizText and keeps Drive Hub Check/Read-Aloud parity', () => {
    const items = QuizExport.parseFormLines([
      'What is 10 / 2? | 2 | *5 | 8',
      'Which word is a noun? | run | *river | quickly',
      'Explain your answer.'
    ].join('\n'));

    // Aiken export skips short answer and round-trips MC cleanly
    const aiken = QuizExport.exportQuizAsAiken(items);
    expect(aiken.exportedCount).toBe(2);
    expect(aiken.skippedShortCount).toBe(1);
    const reAiken = QuizExport.parseImportedQuizText(aiken.text);
    expect(reAiken.ok).toBe(true);
    expect(reAiken.format).toBe('aiken');
    expect(reAiken.items[0].correct).toBe('5');
    expect(reAiken.items[1].correct).toBe('river');

    // CSV export preserves ALL 3 items (MC + short answer) and round-trips cleanly
    const csv = QuizExport.exportQuizAsCsv(items);
    const reCsv = QuizExport.parseImportedQuizText(csv);
    expect(reCsv.ok).toBe(true);
    expect(reCsv.format).toBe('csv');
    expect(reCsv.count).toBe(3);
    expect(reCsv.items[0].correct).toBe('5');
    expect(reCsv.items[2].type).toBe('short');

    // Draft JSON preserves checkMode & readAloud
    const draft = QuizExport.buildQuizDraftObject({ title: 'T', text: 'Q | *A | B', checkMode: true, readAloud: true });
    const loaded = QuizExport.parseQuizDraftFile(JSON.stringify(draft));
    expect(loaded.ok).toBe(true);
    expect(loaded.draft.checkMode).toBe(true);
    expect(loaded.draft.readAloud).toBe(true);

    // Drive Hub downloads offline Check + Read Aloud quiz with zero mailbox
    const domDr = new JSDOM(readFileSync('packets-drive.html', 'utf8'), { url: 'https://packets.example.test/packets-drive.html' });
    const win = domDr.window;
    const doc = win.document;
    win.AlloPacketVerify = VerifyCore;
    win.AlloPacketStationBilingual = StationBilingual;
    win.AlloPacketZip = ZipLib;
    win.AlloPacketDocx = DocxLib;
    win.AlloPacketQrCrypto = QrCrypto;
    win.AlloPacketQuizExport = QuizExport;
    const blobs = [];
    win.URL.createObjectURL = (b) => { blobs.push(b); return 'blob:dr-' + blobs.length; };
    win.URL.revokeObjectURL = () => {};
    win.HTMLAnchorElement.prototype.click = () => {};
    DriveDeliver.mount(doc, win);
    doc.getElementById('form-items').value = 'Q1 | *A | B';
    doc.getElementById('form-check-mode').checked = true;
    doc.getElementById('form-read-aloud').checked = true;
    doc.getElementById('form-download-offline-quiz').click();
    expect(blobs.length).toBe(1);
    return blobs[0].text().then((html) => {
      expect(html).toContain('"mode":"check"');
      expect(html).toContain('"engine":"speechSynthesis"');
      expect(VerifyCore.verifyPacket(html).headline).toBe(VerifyCore.HEADLINE.closed);
    });
  });

  it('3) smoke-tests an entire multi-school rollout index (--rollout-index) against live Mode A & Mode B hosts and fails closed on posture mismatch', async () => {
    const baseCfg = DistrictSetup.buildDistrictConfig({ mode: 'apps-script', name: 'Valley USD', domain: 'valley.k12.org' });
    const rosterRes = DistrictSetup.buildMultiSchoolRoster(
      'Cedar Elementary | offline | https://packets-cedar.valley.k12.org\nRiver Middle | apps-script',
      baseCfg
    );
    expect(rosterRes.ok).toBe(true);
    expect(rosterRes.checksumsCommand).toContain('verify_district_build.cjs --checksums=');
    expect(rosterRes.smokeTestCommand).toContain('smoke_test_district_host.cjs --rollout-index=');

    const work = mkdtempSync(join(tmpdir(), 'alloflow-multi-smoke-s52-'));
    try {
      const rosterPath = join(work, 'roster.json');
      writeFileSync(rosterPath, rosterRes.serialized, 'utf8');
      const rolloutOut = join(work, 'rollout');
      const subsetPages = ['packets.html', 'packets-verify.html', 'packets-open.html', 'packets-qr.html', 'packets-class.html', 'packets-drive.html'];
      const built = MultiRelease.buildMultiSchoolRelease({
        rosterPath,
        out: rolloutOut,
        pages: subsetPages,
        log: () => {}
      });
      expect(built.ok).toBe(true);

      const idxCsv = readFileSync(built.indexCsvPath, 'utf8');
      expect(idxCsv).toContain(',host_url');
      expect(idxCsv).toContain('https://packets-cedar.valley.k12.org');
      expect(idxCsv).toContain('https://packets.valley.k12.org');
      const summaryTxt = readFileSync(built.summaryPath, 'utf8');
      expect(summaryTxt).toContain('smoke_test_district_host.cjs --rollout-index=');

      const cedarSite = built.schools.find((s) => s.id === 'cedar-elementary').siteDir;
      const riverSite = built.schools.find((s) => s.id === 'river-middle').siteDir;
      const srvCedar = await startStaticServer(cedarSite);
      const srvRiver = await startStaticServer(riverSite);
      try {
        // Correct posture mapping -> 2 / 2 schools PASS
        const okRes = await SmokeHost.smokeTestRolloutIndex({
          rolloutIndex: built.indexCsvPath,
          urlMap: { 'cedar-elementary': srvCedar.url, 'river-middle': srvRiver.url }
        });
        expect(okRes.errors).toEqual([]);
        expect(okRes.ok).toBe(true);
        expect(okRes.passed).toBe(2);
        expect(okRes.failed).toBe(0);

        // Swapped hosts (Mode B site served where Mode A offline-only is expected) -> fails closed!
        const badRes = await SmokeHost.smokeTestRolloutIndex({
          rolloutIndex: built.indexCsvPath,
          urlMap: { 'cedar-elementary': srvRiver.url, 'river-middle': srvCedar.url }
        });
        expect(badRes.ok).toBe(false);
        expect(badRes.failed).toBe(2);
        expect(badRes.errors.some((e) => /cedar-elementary:.*offline-only/i.test(e))).toBe(true);
      } finally {
        await srvCedar.close();
        await srvRiver.close();
      }
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  }, 90000); // Includes both school builds and the full rollout smoke check.
});
