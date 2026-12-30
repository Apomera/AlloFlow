import { createRequire } from 'node:module';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const ROOT = resolve(import.meta.dirname, '..');
const { buildXrayPair, buildXrayManifest } = require(
  join(ROOT, 'dev-tools', 'build_xray_reading_order_overlay.cjs')
);

const tempDirs = [];
function makeTmp() {
  const d = mkdtempSync(join(tmpdir(), 'alloflow-xray-test-'));
  tempDirs.push(d);
  return d;
}

afterEach(() => {
  while (tempDirs.length) {
    rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

function createSyntheticPdfPair(dir) {
  const beforePdf = join(dir, 'before.pdf');
  const afterPdf = join(dir, 'after.pdf');
  const py = [
    'import sys',
    'from PIL import Image, ImageDraw',
    'from pypdf import PdfWriter, PdfReader',
    'from pypdf.generic import DictionaryObject, NameObject, TextStringObject, BooleanObject',
    'b_out, a_out = sys.argv[1], sys.argv[2]',
    'im1 = Image.new("RGB", (612, 792), "white")',
    'd1 = ImageDraw.Draw(im1)',
    'd1.rectangle([40, 50, 570, 120], fill="#cbd5e1")',
    'd1.rectangle([40, 150, 570, 300], fill="#e2e8f0")',
    'im1.save(b_out, "PDF", resolution=72.0)',
    'im2 = Image.new("RGB", (612, 792), "white")',
    'd2 = ImageDraw.Draw(im2)',
    'd2.rectangle([40, 50, 570, 120], fill="#bbf7d0")',
    'd2.rectangle([40, 150, 570, 300], fill="#d1fae5")',
    'tmp_a = a_out + ".tmp"',
    'im2.save(tmp_a, "PDF", resolution=72.0)',
    'r = PdfReader(tmp_a)',
    'w = PdfWriter()',
    'for p in r.pages: w.add_page(p)',
    'w.add_metadata({"/Title": "Sample Accessible Document"})',
    'w._root_object[NameObject("/Lang")] = TextStringObject("en")',
    'w._root_object[NameObject("/StructTreeRoot")] = DictionaryObject({NameObject("/Type"): NameObject("/StructTreeRoot")})',
    'w._root_object[NameObject("/ViewerPreferences")] = DictionaryObject({NameObject("/DisplayDocTitle"): BooleanObject(True)})',
    'with open(a_out, "wb") as f: w.write(f)',
  ].join('\n');
  execFileSync('python', ['-c', py, beforePdf, afterPdf], { shell: false });
  return { beforePdf, afterPdf };
}

function isWebp(filePath) {
  const buf = readFileSync(filePath);
  return (
    buf.length > 16 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  );
}

describe('build_xray_reading_order_overlay (Wave 56)', () => {
  it('generates valid deterministic before/after WebP pairs and honest metadata', () => {
    const dir = makeTmp();
    const { beforePdf, afterPdf } = createSyntheticPdfPair(dir);
    const out1 = join(dir, 'run1');
    const out2 = join(dir, 'run2');

    const m1 = buildXrayPair({
      slug: 'sample_scan',
      title: 'Sample Silent Scan Fixture',
      institution: 'unit_test',
      beforePdf,
      afterPdf,
      outDir: out1,
      width: 640,
      quality: 80,
      verapdfAfterPassed: 1234,
      verapdfAfterFailed: 0,
    });
    const m2 = buildXrayPair({
      slug: 'sample_scan',
      title: 'Sample Silent Scan Fixture',
      institution: 'unit_test',
      beforePdf,
      afterPdf,
      outDir: out2,
      width: 640,
      quality: 80,
      verapdfAfterPassed: 1234,
      verapdfAfterFailed: 0,
    });

    const b1 = join(out1, 'sample_scan', 'before_xray.webp');
    const a1 = join(out1, 'sample_scan', 'after_xray.webp');
    expect(existsSync(b1)).toBe(true);
    expect(existsSync(a1)).toBe(true);
    expect(isWebp(b1)).toBe(true);
    expect(isWebp(a1)).toBe(true);

    // Byte-for-byte determinism across repeated runs
    expect(m1.beforeImage.sha256).toBe(m2.beforeImage.sha256);
    expect(m1.afterImage.sha256).toBe(m2.afterImage.sha256);

    // Honest binary facts & non-certification schema
    expect(m1.schema).toBe('alloflow.xray_reading_order_overlay.v1');
    expect(m1.complianceClaim).toBe(false);
    expect(m1.beforeMetrics.isTagged).toBe(false);
    expect(m1.beforeMetrics.nonWsSampleChars).toBe(0);
    expect(m1.beforePills.some((p) => /SILENT IMAGE SCAN/i.test(p))).toBe(true);
    expect(m1.afterMetrics.isTagged).toBe(true);
    expect(m1.afterMetrics.lang).toBe('en');
    expect(m1.afterMetrics.displayDocTitle).toBe(true);
    expect(m1.afterMetrics.verapdfAfterPassed).toBe(1234);
    expect(m1.altBefore.length).toBeGreaterThan(25);
    expect(m1.altAfter.length).toBeGreaterThan(25);

    const man = buildXrayManifest([m1], out1);
    expect(existsSync(man.path)).toBe(true);
    expect(man.manifest.totalPairs).toBe(1);
    expect(man.manifest.complianceClaim).toBe(false);
  });

  it('rejects missing PDF inputs cleanly', () => {
    const dir = makeTmp();
    expect(() =>
      buildXrayPair({
        slug: 'bad',
        beforePdf: join(dir, 'nope1.pdf'),
        afterPdf: join(dir, 'nope2.pdf'),
        outDir: dir,
      })
    ).toThrow(/Missing beforePdf/);
  });
});
