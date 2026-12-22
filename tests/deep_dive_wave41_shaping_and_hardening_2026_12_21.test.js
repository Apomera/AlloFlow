import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');

const Ocr = require(path.join(ROOT, 'desktop', 'mcp', 'ocr_routing_policy.cjs'));
const Driver = require(path.join(ROOT, 'desktop', 'mcp', 'remediation_headless_driver.cjs'));
const ReviewServer = require(path.join(ROOT, 'dev-tools', 'day2_review_server.cjs'));
const Queue = require(path.join(ROOT, 'desktop', 'mcp', 'day2_intake_queue.cjs'));

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildZip(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, content] of Object.entries(entries)) {
    const nameBuf = Buffer.from(name, 'utf8');
    const raw = Buffer.from(content, 'utf8');
    const comp = zlib.deflateRawSync(raw);
    const crc = crc32(raw);

    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(8, 8);
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(comp.length, 18);
    lh.writeUInt32LE(raw.length, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    locals.push(lh, nameBuf, comp);

    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(8, 10);
    ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(comp.length, 20);
    ch.writeUInt32LE(raw.length, 24);
    ch.writeUInt16LE(nameBuf.length, 28);
    ch.writeUInt32LE(offset, 42);
    centrals.push(ch, nameBuf);

    offset += lh.length + nameBuf.length + comp.length;
  }
  const cdSize = centrals.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  const n = Object.keys(entries).length;
  eocd.writeUInt16LE(n, 8);
  eocd.writeUInt16LE(n, 10);
  eocd.writeUInt32LE(cdSize, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, ...centrals, eocd]);
}

describe('Wave 41: non-Latin shaping detection & security hardening', () => {
  it('detects PPS 535 Khmer shaping corruption, dotted circles, orphan joiners, and ___WRD_EMBED_SUB_* without /ToUnicode', () => {
    const pps535Sample = 'ការបង្ ខ \u25CCា\u200dងនានាៃនមាតាបិតា វាដាំណ ើរការ';
    const res = Ocr.detectCorruptedNonLatinShaping(pps535Sample, [
      { baseFont: '/ABCDEE+LeelawadeeUI', hasToUnicode: true },
      { baseFont: '/ABCDEE+___WRD_EMBED_SUB_296', hasToUnicode: false },
    ]);
    expect(res.corrupted).toBe(true);
    expect(res.issue).toBe('CORRUPTED_NON_LATIN_SHAPING');
    expect(res.rescueRoute).toBe('local_tesseract_ocr');
    expect(res.mandatoryHumanProofread).toBe(true);
    expect(res.externalEgressAllowed).toBe(false);
    expect(res.legacyNonUnicodeFont).toBe(false); // Must NOT confuse ABCDEE+ subset tag with legacy ABC font!
    expect(res.evidence.dottedCircleCount).toBeGreaterThanOrEqual(1);
    expect(res.evidence.spaceBeforeDependent).toBeGreaterThanOrEqual(1);
    expect(res.evidence.embeddedSubsetNoToUnicode).toContain('ABCDEE+___WRD_EMBED_SUB_296');

    // Clean English Word PDF with ___WRD_EMBED_SUB_* lacking /ToUnicode must NOT false-positive
    const cleanEn = Ocr.detectCorruptedNonLatinShaping('Normal English parent handbook text.', [
      { baseFont: '/ABCDEE+___WRD_EMBED_SUB_296', hasToUnicode: false },
      { baseFont: '/ABCDEE+Bahnschrift-SemiLight', hasToUnicode: false },
    ]);
    expect(cleanEn.corrupted).toBe(false);
    expect(cleanEn.issue).toBeNull();
    expect(cleanEn.legacyNonUnicodeFont).toBe(false);

    // Embedded Word subset without /ToUnicode WITH non-Latin Khmer triggers even without U+25CC
    const khmerNoCmap = Ocr.detectCorruptedNonLatinShaping('សាលារៀន', [
      { baseFont: '/ABCDEE+___WRD_EMBED_SUB_100', hasToUnicode: false },
    ]);
    expect(khmerNoCmap.corrupted).toBe(true);
    expect(khmerNoCmap.issue).toBe('CORRUPTED_NON_LATIN_SHAPING');
  });

  it('detects legacy non-Unicode Khmer fonts (Limon/ABC/KhmerS*) and routes offline in planOcrEscalation', () => {
    const legacy = Ocr.detectCorruptedNonLatinShaping('sUmeTVs´n¾', [
      { baseFont: '/LimonS1', hasToUnicode: false },
    ]);
    expect(legacy.corrupted).toBe(true);
    expect(legacy.legacyNonUnicodeFont).toBe(true);
    expect(legacy.issue).toBe('LEGACY_NON_UNICODE_FONT');
    expect(legacy.rescueRoute).toBe('legacy_font_transcode_or_local_ocr');
    expect(legacy.mandatoryHumanProofread).toBe(true);
    expect(legacy.externalEgressAllowed).toBe(false);

    expect(Ocr.detectCorruptedNonLatinShaping('text', [{ baseFont: '/ABCKhmer' }]).legacyNonUnicodeFont).toBe(true);
    expect(Ocr.detectCorruptedNonLatinShaping('text', [{ baseFont: '/KhmerS1' }]).legacyNonUnicodeFont).toBe(true);
    expect(Ocr.detectCorruptedNonLatinShaping('text', [{ baseFont: '/KhmerOS' }]).legacyNonUnicodeFont).toBe(false);

    const page = Ocr.classifyPdfPageSignals({
      text: 'សាលារៀន \u25CCា\u200dង',
      scriptHint: 'Khmr',
      fonts: [{ baseFont: '/ABCDEE+LeelawadeeUI', hasToUnicode: true }],
    });
    expect(page.classification).toBe('BROKEN_CMAP_CID');
    expect(page.mandatoryHumanProofread).toBe(true);
    expect(page.shapingCheck?.issue).toBe('CORRUPTED_NON_LATIN_SHAPING');

    const plan = Ocr.planOcrEscalation(
      { docId: 'pps-535', language: 'km', pages: [page] },
      { availableLocalTesseractLangs: Ocr.CONTAINER_TESSERACT_LANGS, allowExternalVision: false },
    );
    expect(plan.status).toBe('READY_LOCAL_OCR');
    expect(plan.route).toBe('LOCAL_TESSERACT_OCR');
    expect(plan.tesseractLang).toBe('khm');
    expect(plan.mandatoryHumanProofread).toBe(true);
    expect(plan.externalEgressAllowed).toBe(false);
    expect(plan.postOcrRequirements).toContain('native_khmer_verification');
  });

  it('guards rollbackLedgerPath against symlinks escaping queue root on POST /api/cms-publish', async () => {
    const serverSrc = fs.readFileSync(path.join(ROOT, 'dev-tools', 'day2_review_server.cjs'), 'utf8');
    const pubStart = serverSrc.indexOf("if (pathname === '/api/cms-publish' && method === 'POST')");
    const rbStart = serverSrc.indexOf("if (pathname === '/api/cms-rollback' && method === 'POST')");
    expect(pubStart).toBeGreaterThan(-1);
    expect(rbStart).toBeGreaterThan(pubStart);
    const pubSection = serverSrc.slice(pubStart, rbStart);
    expect(pubSection).toContain("fs.lstatSync(ledgerPath).isSymbolicLink()");
    expect(pubSection).toContain("isInsideRealDir(fs.realpathSync(rootDir), ledgerPath)");

    // Runtime check: create queue root + external secret ledger + symlink (skip symlink step only if OS denies privileges)
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'w41-cms-sym-'));
    const rootDir = path.join(base, 'queue');
    const outsideDir = path.join(base, 'outside');
    fs.mkdirSync(rootDir, { recursive: true });
    fs.mkdirSync(outsideDir, { recursive: true });
    const outsideFile = path.join(outsideDir, 'evil_ledger.jsonl');
    fs.writeFileSync(outsideFile, '{}\n', 'utf8');
    const linkPath = path.join(rootDir, 'ledger_link.jsonl');

    let symlinkCreated = false;
    try {
      fs.symlinkSync(outsideFile, linkPath, 'file');
      symlinkCreated = true;
    } catch (_) {
      symlinkCreated = false;
    }

    if (symlinkCreated) {
      Queue.initQueue(rootDir);
      const started = await ReviewServer.startReviewServer({ rootDir, host: '127.0.0.1', port: 0 });
      try {
        const htmlRes = await fetch(started.url);
        const html = await htmlRes.text();
        const csrfMatch = /name="alloflow-csrf" content="([a-f0-9]+)"/.exec(html);
        expect(csrfMatch).not.toBeNull();
        const res = await fetch(`${started.url}/api/cms-publish`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-AlloFlow-CSRF': csrfMatch[1] },
          body: JSON.stringify({
            adapter: 'static-hub',
            dryRun: true,
            rollbackLedgerPath: 'ledger_link.jsonl',
            targetDir: 'hub',
          }),
        });
        expect(res.status).toBe(400);
        const payload = await res.json();
        expect(payload.error).toMatch(/rollbackLedgerPath/i);
      } finally {
        await started.close();
      }
    }
    fs.rmSync(base, { recursive: true, force: true });
  });

  it('safely strips out-of-range codepoints and UTF-16 surrogates in XLSX xmlDecode without throwing', () => {
    const xlsx = buildZip({
      'xl/workbook.xml': '<?xml version="1.0"?><workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Safety" sheetId="1" r:id="rId1"/></sheets></workbook>',
      'xl/_rels/workbook.xml.rels': '<?xml version="1.0"?><Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
      'xl/sharedStrings.xml': '<?xml version="1.0"?><sst><si><t>Header</t></si><si><t>A&#x110000;B&#xD800;C&#xDFFF;D&#99999999;E&#55296;F&#0;G&#x41;H&#x1F600;</t></si></sst>',
      'xl/worksheets/sheet1.xml': '<?xml version="1.0"?><worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c></row><row r="2"><c r="A2" t="s"><v>1</v></c></row></sheetData></worksheet>',
    });
    const res = Driver.extractXlsxWorkbookToSemanticHtml(xlsx, { fileName: 'safety.xlsx' });
    expect(res.ok).toBe(true);
    expect(res.plainText).toContain('ABCDEFGAH\u{1F600}');
    expect(res.html).toContain('ABCDEFGAH\u{1F600}');
  });
});
