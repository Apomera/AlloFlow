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
const ResultsCore = require('../packets_results_reader.js');
const ZipLib = require('../packets_zip.js');
const DocxLib = require('../packets_docx.js');
const StationBilingual = require('../packets_station_bilingual.js');
const SiteBuilder = require('../dev-tools/build_packets_site.cjs');
const SmokeHost = require('../dev-tools/smoke_test_district_host.cjs');

function concatParts(parts) {
  const total = parts.reduce((s, p) => s + p.byteLength, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.byteLength;
  }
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

function parseHeadersFile(headersText) {
  const rules = [];
  let current = null;
  for (const raw of headersText.split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      current = { pattern: line.trim(), headers: {} };
      rules.push(current);
    } else if (current) {
      const idx = indexOfOrThrow(line, ':');
      if (idx > 0) {
        current.headers[line.slice(0, idx).trim().toLowerCase()] = line.slice(idx + 1).trim();
      }
    }
  }
  return rules;
}

function headersForPath(rules, urlPath) {
  const out = {};
  for (const r of rules) {
    const pat = r.pattern;
    const matched = pat === '/*'
      || pat === urlPath
      || (pat.endsWith('/*') && urlPath.startsWith(pat.slice(0, -1)));
    if (matched) Object.assign(out, r.headers);
  }
  return out;
}

function startStaticServer(siteDir, mutate) {
  const rules = parseHeadersFile(readFileSync(join(siteDir, '_headers'), 'utf8'));
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const reqPath = new URL(req.url, 'http://127.0.0.1').pathname;
      const relPath = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
      if (typeof mutate === 'function') {
        const override = mutate(relPath, reqPath);
        if (override) {
          res.writeHead(override.status, override.headers || {});
          res.end(override.body || '');
          return;
        }
      }
      const abs = join(siteDir, relPath);
      if (!existsSync(abs)) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      const hdrs = headersForPath(rules, reqPath);
      if (relPath.endsWith('.html')) hdrs['content-type'] = 'text/html; charset=utf-8';
      else if (relPath.endsWith('.json')) hdrs['content-type'] = 'application/json; charset=utf-8';
      else if (relPath.endsWith('.js')) hdrs['content-type'] = 'application/javascript; charset=utf-8';
      const body = readFileSync(abs);
      res.writeHead(200, hdrs);
      res.end(body);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        url: 'http://127.0.0.1:' + addr.port,
        close: () => new Promise((r) => server.close(r))
      });
    });
  });
}

describe('Sprint 50: Sealed QR Offline Quiz, In-Tab ZIP Picker on Open, Drive Hub Parity & Live Host Smoke CLI', () => {
  it('1) embeds verified AFQR1 Sealed QR into offline student quizzes (round-trip encrypt → unseal → ResultsCore)', async () => {
    const pass = 'MapleLeaf-2026!';
    const derived = await QrCrypto.keyFromPassword(pass);
    expect(derived.publicKey.startsWith('AFPK2.')).toBe(true);

    // Fail-closed on private AFSK1 key
    const badRes = await QuizExport.resolveQrPublicKeyAsync({ publicKey: derived.secretKey, qrCrypto: QrCrypto });
    expect(badRes.ok).toBe(false);
    expect(() => QuizExport.buildOfflineStudentQuizHtml('Bad Key', 'Q1 | *A | B', {
      verifyCore: VerifyCore,
      qrPublicKey: derived.secretKey,
      qrCrypto: QrCrypto
    })).toThrow(/private/i);

    const items = QuizExport.parseFormLines('What is 3/4 equal to? | 1/2 | *6/8 | 2/3\nExplain your thinking.');
    const html = QuizExport.buildOfflineStudentQuizHtml('Fractions Sealed Check', items, {
      verifyCore: VerifyCore,
      defaultLearner: 'BlueFox',
      qrPublicKey: derived.publicKey,
      qrCrypto: QrCrypto
    });

    // Must remain strictly HEADLINE.closed with zero warnings or look items
    const report = VerifyCore.verifyPacket(html);
    expect(report.headline).toBe(VerifyCore.HEADLINE.closed);
    expect(report.counts.notExpected).toBe(0);
    expect(report.counts.look).toBe(0);
    expect(report.qr && report.qr.enabled).toBe(true);
    expect(report.qr && report.qr.fingerprint).toBe(derived.fingerprint);
    expect(html).toContain('img-src data:');
    expect(html).not.toMatch(/https?:\/\//);

    // Run the offline student quiz inside JSDOM and generate a real AFQR1 Sealed QR code
    const dom = new JSDOM(html, {
      runScripts: 'dangerously',
      url: 'https://packets.example.test/quiz.html',
      beforeParse(w) {
        Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
      }
    });
    // Wait a tick for script execution (JSDOM runs inline script synchronously on parse)
    const doc = dom.window.document;
    expect(doc.getElementById('q-learner').value).toBe('BlueFox');
    const qrBtn = doc.getElementById('q-qr');
    expect(qrBtn).toBeTruthy();

    // Select correct MC option + short answer, check, and generate Sealed QR
    const correctRadio = doc.querySelector('input[type="radio"][value="6/8"]');
    expect(correctRadio).toBeTruthy();
    correctRadio.checked = true;
    correctRadio.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
    const shortInp = doc.querySelector('textarea.q-text');
    shortInp.value = 'Multiply top and bottom by 2';
    shortInp.dispatchEvent(new dom.window.Event('input', { bubbles: true }));

    doc.getElementById('q-check').click();
    expect(qrBtn.disabled).toBe(false);
    qrBtn.click();

    const qrImg = doc.getElementById('q-qr-img');
    expect(qrImg).toBeTruthy();
    const sealedCode = qrImg.getAttribute('data-afqr');
    expect(sealedCode).toMatch(/^AFQR1:/);
    expect(qrImg.getAttribute('src')).toMatch(/^data:image\/(?:png|svg\+xml)/);

    // Decrypt using teacher password and verify ResultsCore parses it cleanly!
    const unsealed = await QrCrypto.unsealWithPassword(sealedCode, pass);
    expect(unsealed.ok).toBe(true);
    expect(unsealed.result.learner).toBe('BlueFox');
    const parsed = await ResultsCore.read(JSON.stringify(unsealed.result), { name: 'qr-scan.json' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions.length).toBe(1);
    expect(parsed.sessions[0].learner).toBe('BlueFox');
    expect(parsed.sessions[0].items.length).toBe(2);
    expect(parsed.sessions[0].items[0].correct).toBe(true);

    // Start over clears the displayed QR code
    doc.getElementById('q-reset').click();
    expect(doc.getElementById('q-qr-box').hidden).toBe(true);
    expect(doc.getElementById('q-qr-img')).toBeNull();
  });

  it('2) lets students pick and launch a file directly from a STORE .zip inside packets-open.html while preserving results-ZIP fallback', async () => {
    const keypair = QrCrypto.generateKeyPair();
    const items = QuizExport.parseFormLines('Which word rhymes with cat? | dog | *hat | sun');
    const pack = QuizExport.buildPersonalizedQuizClassZip('Rhyming Check', items, ['BlueFox', 'RedPanda', 'GreenOwl'], {
      verifyCore: VerifyCore,
      zipLib: ZipLib,
      docxLib: DocxLib,
      stationBilingual: StationBilingual,
      alternateForms: true,
      qrPublicKey: keypair.publicKey,
      qrCrypto: QrCrypto
    });
    const zipBytes = concatParts(pack.parts);

    // Mount packets-open.html in JSDOM
    const openHtml = readFileSync('packets-open.html', 'utf8');
    const dom = new JSDOM(openHtml, {
      runScripts: 'outside-only',
      url: 'https://packets.example.test/packets-open.html',
      beforeParse(w) {
        Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
      }
    });
    const win = dom.window;
    win.TextDecoder = TextDecoder;
    win.TextEncoder = TextEncoder;
    win.eval(readFileSync('packets-page.js', 'utf8'));
    win.eval(readFileSync('packets_verify_core.js', 'utf8'));
    win.eval(readFileSync('packets_handoff.js', 'utf8'));
    win.eval(readFileSync('packets-open.js', 'utf8'));

    const doc = win.document;
    const fileInput = doc.getElementById('file');
    const fakeZipFile = {
      name: pack.filename,
      size: zipBytes.byteLength,
      arrayBuffer: () => Promise.resolve(zipBytes.buffer.slice(zipBytes.byteOffset, zipBytes.byteOffset + zipBytes.byteLength))
    };
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [fakeZipFile] });
    fileInput.dispatchEvent(new win.Event('change'));

    // Wait for async readBytes -> showZipPicker
    for (let i = 0; i < 40 && (!doc.getElementById('zip-picker') || doc.getElementById('zip-picker').hidden); i++) {
      await new Promise((r) => setTimeout(r, 10));
    }

    const picker = doc.getElementById('zip-picker');
    expect(picker).toBeTruthy();
    expect(picker.hidden).toBe(false);
    // Only the 3 runnable student HTMLs appear (not .docx, .csv, README, or paper backup HTML!)
    const rows = [...doc.querySelectorAll('#zip-picker-list li.shelf-row')];
    expect(rows.length).toBe(3);

    // Filter by code name "RedPanda"
    const filterInp = doc.getElementById('zip-picker-filter');
    expect(filterInp).toBeTruthy();
    filterInp.value = 'RedPanda';
    filterInp.dispatchEvent(new win.Event('input'));
    const filteredRows = [...doc.querySelectorAll('#zip-picker-list li.shelf-row')];
    expect(filteredRows.length).toBe(1);
    expect(filteredRows[0].textContent).toContain('RedPanda');

    // Click Open -> runs full SHA-256 scriptIntact verification and opens #found
    filteredRows[0].querySelector('button').click();
    for (let i = 0; i < 60 && doc.getElementById('found').hidden; i++) {
      await new Promise((r) => setTimeout(r, 10));
    }
    expect(doc.getElementById('zip-picker').hidden).toBe(true);
    expect(doc.getElementById('found').hidden).toBe(false);
    expect(doc.getElementById('found-kind').textContent).toBe('Offline quick check');
    expect(doc.getElementById('found-line').textContent).toContain('Made for RedPanda.');
    expect(doc.getElementById('found-line').textContent).toContain('Sealed QR results enabled.');

    // Non-packet ZIP (e.g. class results CSV ZIP) still falls back to Add up results guidance
    const resZip = ZipLib.create();
    resZip.add('BlueFox-results.csv', 'format,learner\nalloflow-packet-result/1,BlueFox\n');
    const resZipBytes = concatParts(resZip.finish());
    const fakeResZip = {
      name: 'class-results.zip',
      size: resZipBytes.byteLength,
      arrayBuffer: () => Promise.resolve(resZipBytes.buffer.slice(resZipBytes.byteOffset, resZipBytes.byteOffset + resZipBytes.byteLength))
    };
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [fakeResZip] });
    fileInput.dispatchEvent(new win.Event('change'));
    for (let i = 0; i < 40 && doc.getElementById('problem').hidden; i++) {
      await new Promise((r) => setTimeout(r, 10));
    }
    expect(doc.getElementById('problem').hidden).toBe(false);
    expect(doc.getElementById('problem-line').textContent).toContain('.zip folder');
    expect(doc.getElementById('problem-link').getAttribute('href')).toBe('packets-results.html');
  });

  it('3) gives Drive Hub full Personalized Class Quiz Pack & Sealed QR parity offline (zero mailbox needed)', async () => {
    const dom = new JSDOM(readFileSync('packets-drive.html', 'utf8'), { url: 'https://packets.example.test/packets-drive.html' });
    const win = dom.window;
    const doc = win.document;
    win.AlloPacketVerify = VerifyCore;
    win.AlloPacketStationBilingual = StationBilingual;
    win.AlloPacketZip = ZipLib;
    win.AlloPacketDocx = DocxLib;
    win.AlloPacketQrCrypto = QrCrypto;
    win.AlloPacketQuizExport = QuizExport;

    const downloads = [];
    win.URL.createObjectURL = (blob) => {
      const idx = downloads.length;
      downloads.push({ blob });
      return 'blob:test-' + idx;
    };
    win.URL.revokeObjectURL = () => {};
    const origClick = win.HTMLAnchorElement.prototype.click;
    win.HTMLAnchorElement.prototype.click = function () {
      const m = /^blob:test-(\d+)$/.exec(this.href || '');
      if (m && downloads[Number(m[1])]) downloads[Number(m[1])].filename = this.download;
    };

    DriveDeliver.mount(doc, win);

    // Load starter template without connecting a mailbox
    const tplSel = doc.getElementById('form-template');
    tplSel.value = QuizExport.STARTER_TEMPLATES[0].id;
    tplSel.dispatchEvent(new win.Event('change'));

    // Reject AFSK1 private key fail-closed
    const kp = QrCrypto.generateKeyPair();
    doc.getElementById('form-qr-pub').value = kp.secretKey;
    doc.getElementById('form-roster-codes').value = 'BlueFox, RedPanda';
    doc.getElementById('form-download-class-zip').click();
    expect(downloads.length).toBe(0);
    expect(doc.getElementById('drive-form-status').textContent).toMatch(/never a private AFSK1/i);

    // Valid AFPK1 public key builds Personalized Class Quiz Pack with Sealed QR synchronously
    doc.getElementById('form-qr-pub').value = kp.publicKey;
    doc.getElementById('form-download-class-zip').click();
    expect(downloads.length).toBe(1);
    expect(downloads[0].filename).toMatch(/-class-quiz-pack-\d+-students\.zip$/);

    const zipBuf = new Uint8Array(await downloads[0].blob.arrayBuffer());
    const entries = readZipEntries(zipBuf);
    const studentFiles = [...entries.keys()].filter((n) => n.startsWith('student-quizzes/') && n.endsWith('.html'));
    expect(studentFiles.length).toBe(2);
    const blueHtml = new TextDecoder('utf-8').decode(entries.get(studentFiles.find((n) => /BlueFox/i.test(n))));
    expect(blueHtml).toContain(kp.publicKey);
    const ver = VerifyCore.verifyPacket(blueHtml);
    expect(ver.headline).toBe(VerifyCore.HEADLINE.closed);
    expect(ver.counts.notExpected).toBe(0);
    expect(ver.counts.look).toBe(0);

    win.HTMLAnchorElement.prototype.click = origClick;
  });

  it('4) smoke-tests live Mode A (--offline-only) and Mode B (--domain) static hosts and fails closed on tampering or leaks', async () => {
    const work = mkdtempSync(join(tmpdir(), 'alloflow-smoke-s50-'));
    try {
      const modeADir = join(work, 'mode-a');
      const subsetPages = [
        'packets.html',
        'packets-verify.html',
        'packets-open.html',
        'packets-qr.html',
        'packets-quiz-export.html',
        'packets-class.html'
      ];
      SiteBuilder.build({
        out: modeADir,
        pages: subsetPages,
        offlineOnly: true,
        mathStudio: false,
        log: () => {}
      });

      const srvA = await startStaticServer(modeADir);
      try {
        const resOk = await SmokeHost.smokeTestHost({ url: srvA.url, offlineOnly: true });
        expect(resOk.errors).toEqual([]);
        expect(resOk.ok).toBe(true);
        expect(resOk.checks.some((c) => /Manifest verified/i.test(c))).toBe(true);
        expect(resOk.checks.some((c) => /Offline-only exclusion verified/i.test(c))).toBe(true);
      } finally {
        await srvA.close();
      }

      // Fail-closed checks against mutated server responses (proxy injection, missing header, leaked packets-drive.html)
      const srvTampered = await startStaticServer(modeADir, (relPath) => {
        if (relPath === 'packets.html') {
          return {
            status: 200,
            headers: {
              'content-type': 'text/html; charset=utf-8',
              'x-content-type-options': 'nosniff',
              'referrer-policy': 'no-referrer'
              // Intentionally missing X-Frame-Options, CSP frame-ancestors, Permissions-Policy + mutated bytes!
            },
            body: readFileSync(join(modeADir, 'packets.html'), 'utf8') + '<!-- proxy-injected -->'
          };
        }
        if (relPath === 'packets-drive.html') {
          return { status: 200, headers: { 'content-type': 'text/html' }, body: '<html>leaked</html>' };
        }
        return null;
      });
      try {
        const resBad = await SmokeHost.smokeTestHost({ url: srvTampered.url, offlineOnly: true });
        expect(resBad.ok).toBe(false);
        expect(resBad.errors.some((e) => /X-Frame-Options/i.test(e))).toBe(true);
        expect(resBad.errors.some((e) => /SHA-256 mismatch/i.test(e))).toBe(true);
        expect(resBad.errors.some((e) => /packets-drive\.html.*HTTP 200/i.test(e))).toBe(true);
      } finally {
        await srvTampered.close();
      }

      // Mode B (--domain lock) live verification
      const cfgPath = join(work, 'district.json');
      writeFileSync(cfgPath, JSON.stringify({
        allowedMailboxDomain: 'riverside.k12.org',
        classroomOAuth: { enabled: false, clientId: '', allowedOrigins: [] }
      }));
      const modeBDir = join(work, 'mode-b');
      SiteBuilder.build({
        out: modeBDir,
        pages: subsetPages.concat(['packets-drive.html']),
        districtConfig: cfgPath,
        mathStudio: false,
        log: () => {}
      });
      const srvB = await startStaticServer(modeBDir);
      try {
        const resB = await SmokeHost.smokeTestHost({ url: srvB.url, domain: 'riverside.k12.org' });
        expect(resB.errors).toEqual([]);
        expect(resB.ok).toBe(true);
        expect(resB.checks.some((c) => /riverside\.k12\.org/.test(c))).toBe(true);

        const resWrongDomain = await SmokeHost.smokeTestHost({ url: srvB.url, domain: 'wrong.edu' });
        expect(resWrongDomain.ok).toBe(false);
        expect(resWrongDomain.errors.some((e) => /missing expected school mailbox domain lock/i.test(e))).toBe(true);
      } finally {
        await srvB.close();
      }
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  }, 90000); // Includes building both sites and checking them over local HTTP.
});
