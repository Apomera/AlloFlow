// @vitest-environment jsdom
// Wave 134 (2026-12-03):
// - Sealed QR Collector (packets-qr.html): unify 'probe' & 'check' mode detection, worked_example normalization, and Check flags in Copy scan summary
// - Compile Activity (packets-compile.html): eliminate duplicate Worked Example Reference box in Word .docx and guard buildCompileDocxOptions() in Check mode
// - Milestone SHA-256 mirror coherence across all 12 Wave 130-134 deliverables x 3 desktop targets (36 checks)
import { describe, expect, it, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import path from 'node:path';
import zlib from 'node:zlib';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');
const sha256 = (absPath) => createHash('sha256').update(readFileSync(absPath)).digest('hex');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function readZipEntryUtf8(zipBytes, entryName) {
  const buf = Buffer.from(zipBytes);
  let off = 0;
  while (off + 30 <= buf.length && buf.readUInt32LE(off) === 0x04034b50) {
    const method = buf.readUInt16LE(off + 8);
    const compSize = buf.readUInt32LE(off + 18);
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const name = buf.subarray(off + 30, off + 30 + nameLen).toString('utf8');
    const dataStart = off + 30 + nameLen + extraLen;
    if (name === entryName) {
      const raw = buf.subarray(dataStart, dataStart + compSize);
      return (method === 8 ? zlib.inflateRawSync(raw) : raw).toString('utf8');
    }
    off = dataStart + compSize;
  }
  return '';
}

async function until(fn, timeoutMs = 4500) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

function mountPage(htmlFile, { preload = [] } = {}) {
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
  let copiedText = '';
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: async (txt) => { copiedText = String(txt || ''); } },
  });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.URL.createObjectURL = () => 'blob:w134';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  w.fetch = async (url) => {
    const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.\//, '');
    const txt = read(rel);
    return { ok: true, status: 200, text: async () => txt, json: async () => JSON.parse(txt) };
  };
  for (const s of [...preload, ...scripts]) {
    if (!s || /^https?:/i.test(s) || /^vendor\//i.test(s)) continue;
    w.eval(read(s));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d, getCopied: () => copiedText, resetCopied: () => { copiedText = ''; } };
}

describe('Wave 134: Sealed QR Probe/Flags Parity, Compile .docx Single-Render & Check Guard, & Mirror Coherence', () => {
  it('detects mode:"probe" as Check, normalizes worked_example supports, and includes Check flags in Sealed QR Copy scan summary', async () => {
    const ctx = mountPage('packets-qr.html');
    const { w, d } = ctx;
    const QRC = w.AlloPacketQrCrypto;
    expect(QRC && typeof QRC.keyFromPassword === 'function').toBe(true);

    const pw = 'sunflower-42';
    const kp = await QRC.keyFromPassword(pw);

    // 1. Sealed Check result using mode: 'probe' with read_aloud_accommodation flag
    const probeRes = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'maze-g4-check',
      revision: '1',
      lessonTitle: 'Monarch Journey Check',
      learnerName: 'AmberFox1',
      sessionId: 'qr-probe-1',
      packet: { mode: 'probe' },
      startedLocal: '2026-12-03T09:00:00-05:00',
      finishedLocal: '2026-12-03T09:03:00-05:00',
      durationMs: 180000,
      summary: { items: 10, done: 10, firstTry: 8, afterRetry: 0, missed: 2, practised: 0 },
      score: {
        measure: 'maze_correct_3m',
        score: 8,
        scoreUnit: 'items_correct',
        itemsCorrect: 8,
        itemsAttempted: 10,
        elapsedS: 180,
        flags: ['read_aloud_accommodation'],
      },
      items: [
        { n: 1, itemId: 'm1', activity: 'maze_reading', word: 'migration', target: 'migration', responses: ['season'], attempts: 1, correct: false, firstTry: false, done: true, ms: 4000 },
      ],
    };

    // 2. Sealed Practice result with snake_case worked_example support
    const pracRes = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'frac-practice',
      revision: '1',
      lessonTitle: 'Equivalent Fractions',
      learnerName: 'CedarOwl2',
      sessionId: 'qr-prac-2',
      packet: { mode: 'practice' },
      startedLocal: '2026-12-03T09:05:00-05:00',
      finishedLocal: '2026-12-03T09:09:00-05:00',
      durationMs: 240000,
      summary: { items: 4, done: 4, firstTry: 3, afterRetry: 1, missed: 0, practised: 0 },
      items: [
        { n: 1, itemId: 'f1', activity: 'manip_fractions', word: '1/2 = 2/4', target: '2/4', responses: ['1/3', '2/4'], attempts: 2, correct: true, firstTry: false, done: true, ms: 5000, supports: { worked_example: 2 } },
      ],
    };

    const sealedProbe = QRC.sealResult(probeRes, kp.publicKey);
    const sealedPrac = QRC.sealResult(pracRes, kp.publicKey);
    expect(sealedProbe.code).toMatch(/^AFQR1:/);
    expect(sealedPrac.code).toMatch(/^AFQR1:/);

    d.getElementById('unlock-password').value = pw;
    d.getElementById('code-input').value = `${sealedProbe.code}\n${sealedPrac.code}`;
    d.getElementById('code-add').click();

    expect(await until(() => d.querySelectorAll('#collected-body tr').length === 2)).toBe(true);
    expect(d.getElementById('collected-count').textContent).toContain('1 Practice, 1 Check');

    const rows = [...d.querySelectorAll('#collected-body tr')];
    const probeRow = rows.find((r) => r.textContent.includes('AmberFox1'));
    const pracRow = rows.find((r) => r.textContent.includes('CedarOwl2'));
    expect(probeRow.textContent).toContain('Check');
    expect(probeRow.textContent).toContain('8 items correct (8/10)');
    expect(pracRow.textContent).toContain('Practice');
    expect(pracRow.textContent).toContain('Worked example (2)');

    ctx.resetCopied();
    d.getElementById('copy-collected-summary').click();
    expect(await until(() => ctx.getCopied().length > 0)).toBe(true);
    const sumTxt = ctx.getCopied();
    expect(sumTxt).toContain('AmberFox1 \u2014 Monarch Journey Check (Check): 8 items correct (8/10)');
    expect(sumTxt).toContain('Check flags: read_aloud_accommodation');
    expect(sumTxt).toContain('CedarOwl2 \u2014 Equivalent Fractions (Practice):');
    expect(sumTxt).toContain('Supports: Worked example (2)');
  });

  it('renders Worked Example Reference exactly once in Practice Compile Activity .docx and strips glossaries/examples in Check mode', async () => {
    const ctx = mountPage('packets-compile.html', { preload: ['packets_zip.js', 'packets_docx.js'] });
    const { w, d } = ctx;
    expect(await until(() => !!d.getElementById('f-json') && !!w.AlloCompilePrint)).toBe(true);

    const quizArtifact = {
      kind: 'quiz',
      title: 'Ecosystems Review',
      questions: [
        {
          id: 'q1',
          question: 'Which organism makes its own food from sunlight?',
          options: ['Producer', 'Decomposer', 'Consumer'],
          answer: 'Producer',
          hint: 'Think of green plants.',
          workedExample: 'Grass uses sunlight to make food, so grass is a producer.',
        },
      ],
    };

    const jsonEl = d.getElementById('f-json');
    jsonEl.value = JSON.stringify(quizArtifact);
    jsonEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    d.getElementById('next-1').click();
    expect(await until(() => !d.getElementById('step-2').hidden)).toBe(true);

    // Enable ES + AR home languages and bilingual glossary
    for (const cb of d.querySelectorAll('#bilingual-langs input[type="checkbox"]')) {
      if (cb.value === 'es' || cb.value === 'ar') {
        cb.checked = true;
        cb.dispatchEvent(new w.Event('change', { bubbles: true }));
      }
    }
    const gEl = d.getElementById('f-glossary');
    gEl.value = 'Producer | es:Productor | ar:\u0645\u0646\u062a\u062c';
    gEl.dispatchEvent(new w.Event('input', { bubbles: true }));

    // 1. Practice mode build -> single Worked Example Reference box + Arabic RTL glossary
    d.getElementById('next-2').click();
    expect(await until(() => !d.getElementById('step-3').hidden && !!d.getElementById('compile-copy-summary'))).toBe(true);

    const pracPayload = w.AlloCompilePrint.buildDocxPayload();
    const pracOpts = w.AlloCompilePrint.buildDocxOptions();
    expect(pracOpts.mode).toBe('practice');
    expect(pracOpts.homeLanguages).toEqual(['es', 'ar']);
    expect(pracOpts.bilingualGlossary).toBeTruthy();

    const pracDocx = w.AlloPacketDocx.buildGeneralHandoutDocx(pracPayload, pracOpts);
    const pracXml = readZipEntryUtf8(pracDocx.bytes, 'word/document.xml');
    const pracExMatches = pracXml.match(/Worked Example Reference \(Practice\)/g) || [];
    expect(pracExMatches.length).toBe(1);
    expect(pracXml).toContain('<w:rtl/>');
    expect(pracXml).toContain('\u0645\u0646\u062a\u062c');

    // 2. Switch to Check mode (probe) -> buildDocxOptions & .docx omit glossary & worked example, Copy summary confirms Check integrity
    d.getElementById('back-3')?.click();
    const probeRadio = d.getElementById('mode-probe');
    probeRadio.checked = true;
    probeRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('next-2').click();
    expect(await until(() => (d.getElementById('summary-facts')?.textContent || '').includes('Check mode'))).toBe(true);

    const chkPayload = w.AlloCompilePrint.buildDocxPayload();
    const chkOpts = w.AlloCompilePrint.buildDocxOptions();
    expect(chkOpts.mode).toBe('probe');
    expect(chkOpts.bilingualGlossary).toBeUndefined();

    const chkDocx = w.AlloPacketDocx.buildGeneralHandoutDocx(chkPayload, chkOpts);
    const chkXml = readZipEntryUtf8(chkDocx.bytes, 'word/document.xml');
    expect(chkXml).not.toContain('Worked Example Reference (Practice)');
    expect(chkXml).not.toContain('\u0645\u0646\u062a\u062c');

    ctx.resetCopied();
    d.getElementById('compile-copy-summary').click();
    expect(await until(() => ctx.getCopied().length > 0)).toBe(true);
    expect(ctx.getCopied()).not.toMatch(/Glossary:/i);
    expect(ctx.getCopied()).toContain('Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.');
  });

  it('verifies 36/36 SHA-256 mirror checks across all 3 desktop targets for every Wave 130-134 deliverable', () => {
    const targets = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    const deliverables = [
      'packets-present-export.js',
      'packet_playlist_builder.js',
      'packets_verify_core.js',
      'packets-open.js',
      'packets-packs.js',
      'packets-verify.js',
      'packets-results.js',
      'packets-playlist.js',
      'packets_docx.js',
      'packets_followup.js',
      'packets-qr.js',
      'packets-compile.js',
    ];
    deliverables.forEach((f) => {
      const rootHash = sha256(path.join(ROOT, f));
      targets.forEach((dir) => {
        expect(sha256(path.join(ROOT, dir, f)), `${dir}/${f}`).toBe(rootHash);
      });
    });
  });
});
