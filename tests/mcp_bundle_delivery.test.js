// Local synthetic fixtures. No Chromium, Java, keys or calls to an external service.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

const require = createRequire(import.meta.url);
const Bundle = require('../desktop/mcp/remediation_bundle_export.cjs');
const Preview = require('../desktop/mcp/remediation_before_after.cjs');
const read = (file) => fs.readFileSync(file, 'utf8');
const sha = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const binding = (file) => ({ inputSha256: sha(file), inputBytes: fs.statSync(file).size });
const html = '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>School</title></head>' +
  '<body><main><h1>School</h1><p>El año escolar comienza el próximo sábado. El niño trajo una piña.</p></main></body></html>';
const pdf = Buffer.from('%PDF-2.0\nSynthetic validator fixture\n%%EOF');
const pdfRenderer = async () => ({ bytes: pdf });
const validPdfEvidence = (file) => ({
  ...binding(file), validator: 'veraPDF CLI', profile: 'ua2', compliant: true,
  passedChecks: 50, failedChecks: 0, failedRuleCount: 0, failedRules: [],
});
let dir, htmlPath;
const run = (opts) => Bundle.exportAccessibleBundle({ htmlPath, ...opts });

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-bundle-check-'));
  htmlPath = path.join(dir, 'notice.html');
  fs.writeFileSync(htmlPath, html);
});
afterEach(() => {
  if (dir && path.dirname(dir) === path.resolve(os.tmpdir()) && path.basename(dir).startsWith('allo-bundle-check-')) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('multi-format output preservation', () => {
  it('leaves all original and prior bytes intact across concurrent toolbar runs', async () => {
    for (const name of ['notice.brf', 'notice_bundle_manifest.json', 'notice-2_large_print.html']) {
      fs.writeFileSync(path.join(dir, name), 'previously reviewed');
    }
    const initial = fs.readdirSync(dir).map((name) => path.join(dir, name));
    const before = initial.map(sha);
    const args = { formats: ['html', 'large_print', 'before_after', 'brf'], originalText: 'Synthetic original' };
    const results = await Promise.all([
      run({ ...args, includeLowVisionToolbar: true }),
      run({ ...args, includeLowVisionToolbar: true }),
    ]);
    expect(initial.map(sha)).toEqual(before);
    const paths = new Set(initial);
    for (const { manifest, manifestPath } of results) {
      expect(read(manifest.artifacts.html.path)).toMatch(/data-allo-(?:low-vision|udl)-bar/);
      expect(paths.has(manifestPath)).toBe(false);
      paths.add(manifestPath);
      expect(JSON.parse(read(manifestPath))).toEqual(JSON.parse(JSON.stringify(manifest)));
      for (const result of Object.values(manifest.artifacts)) {
        expect(path.dirname(result.path)).toBe(dir);
        expect(paths.has(result.path)).toBe(false);
        paths.add(result.path);
        expect(sha(result.path)).toBe(result.sha256);
        expect(fs.statSync(result.path).size).toBe(result.bytes);
      }
    }
    expect(fs.readdirSync(dir)).toHaveLength(paths.size);
  });

  it('reserves stems even when both runs wait on an encoder before writing', async () => {
    const opts = { formats: ['brf'], brfEncoder: async () => 'testing' };
    const first = await run(opts);
    const a = run(opts), b = run(opts);
    const all = [first, ...await Promise.all([a, b])];
    expect(new Set(all.map((item) => item.manifestPath)).size).toBe(3);
    expect(new Set(all.map((item) => item.manifest.artifacts.brf.path)).size).toBe(3);
  });

  it('refuses to replace a file that appeared after choosing a stem', async () => {
    const previous = path.join(dir, 'notice.brf');
    await expect(run({
      formats: ['brf'], brfEncoder: async () => { fs.writeFileSync(previous, 'keep'); return 'new'; },
    })).rejects.toMatchObject({ code: 'EEXIST' });
    expect(read(previous)).toBe('keep');
    expect(fs.readdirSync(dir).sort()).toEqual(['notice.brf', 'notice.html']);
  });
});

describe('independent bundle evidence', () => {
  it.each([
    ['missing', () => { throw new Error('No Java installation'); }, 'unavailable'],
    ['stale', (file) => ({ ...validPdfEvidence(file), inputSha256: 'a'.repeat(64) }), 'unavailable'],
    ['wrong profile', (file) => ({ ...validPdfEvidence(file), profile: 'ua1' }), 'unavailable'],
    ['noncompliant', (file) => ({ ...validPdfEvidence(file), compliant: false, failedChecks: 2, failedRuleCount: 1 }), 'failed'],
    ['bound', validPdfEvidence, 'passed'],
  ])('uses %s PDF evidence for the manifest, badge and filename', async (_label, pdfValidator, status) => {
    const { manifestPath } = await run({ formats: ['pdfua2', 'before_after'], originalText: 'Original notice', pdfRenderer, pdfValidator });
    const doc = JSON.parse(read(manifestPath));
    const item = doc.artifacts.pdfua2;
    expect(item.verification.status).toBe(status);
    expect(sha(item.path)).toBe(item.sha256);
    expect(doc.reviewRequired).toBe(status !== 'passed');
    expect(item.reviewRequired).toBe(doc.reviewRequired);
    expect(item.path.endsWith('-review-required.pdf')).toBe(doc.reviewRequired);
    expect(doc.warnings.length > 0).toBe(doc.reviewRequired);
    const badge = { passed: 'pass', failed: 'fail', unavailable: 'unverified' }[status];
    expect(read(doc.artifacts.before_after.path)).toContain('class="badge ' + badge + '"');
    if (status === 'unavailable') expect(doc.warnings.join(' ')).toContain(item.verificationError);
  });

  it('keeps matching independent EPUB reports and rejects stale validation bytes', async () => {
    const files = { epubcheckReport: 'report.json' };
    const checks = { archive: { status: 'passed' }, epubcheck: { status: 'passed' }, ace: { status: 'passed' } };
    const epubBuilder = () => Buffer.from('Synthetic check result');
    const verifier = (file) => ({ ...binding(file), checks, files, reviewRequired: false, status: 'complete-for-tested-scope' });
    const exportEpub = (epubValidator) => run({ formats: ['epub'], epubBuilder, epubValidator });
    const { manifest } = await exportEpub(verifier);
    expect(manifest.artifacts.epub).toMatchObject({ reviewRequired: false, verificationFiles: files });
    expect(manifest.artifacts.epub.epubValidation.inputSha256).toBe(manifest.artifacts.epub.sha256);
    for (const validator of [
      undefined,
      () => { throw new Error('No verifier'); },
      (file) => ({ ...verifier(file), inputBytes: 0 }),
      (file) => ({ ...verifier(file), checks: { ...checks, ace: { status: 'unavailable' } } }),
    ]) {
      const result = await exportEpub(validator);
      expect(result.manifest.artifacts.epub.reviewRequired).toBe(true);
      expect(result.manifest.reviewRequired).toBe(true);
      expect(result.manifest.warnings.length).toBeGreaterThan(0);
    }
  });

  it('retains a real EPUB self-check while missing validators require review', async () => {
    const Validation = require('../desktop/mcp/remediation_epub_validation.cjs');
    const previous = process.env.ALLOFLOW_MCP_JAVA_BIN;
    process.env.ALLOFLOW_MCP_JAVA_BIN = path.join(dir, 'missing-java');
    try {
      const { manifest } = await run({
        formats: ['epub'], assetsRoot: process.cwd(),
        epubValidator: (file) => Validation.validate(file, { stateDir: dir, resolveChromium: () => ({ installed: false }) }),
      });
      const copy = manifest.artifacts.epub;
      expect(copy.selfChecked).toBe(true);
      expect(copy.epubValidation.inputSha256).toBe(sha(copy.path));
      expect(copy.epubValidation.checks.archive.status).toBe('passed');
      expect(copy.epubValidation.checks.epubcheck.status).toBe('unavailable');
      expect(copy.epubValidation.checks.ace.status).toBe('unavailable');
      expect(copy.reviewRequired).toBe(true);
      expect(manifest.reviewRequired).toBe(true);
      expect(manifest.warnings.join(' ')).toMatch(/epubcheck unavailable/i);
    } finally {
      if (previous === undefined) delete process.env.ALLOFLOW_MCP_JAVA_BIN;
      else process.env.ALLOFLOW_MCP_JAVA_BIN = previous;
    }
  });

  it('does not convert cancellation or unsafe archives into a completed bundle', async () => {
    for (const code of ['ALLOFLOW_VALIDATION_CANCELLED', 'ALLOFLOW_EPUB_ARCHIVE_UNSAFE']) {
      await expect(run({
        formats: ['epub'], epubBuilder: () => Buffer.from('Testing'),
        epubValidator: () => { throw Object.assign(new Error('fixture'), { code }); },
      })).rejects.toMatchObject({ code });
    }
    expect(fs.readdirSync(dir).filter((item) => /bundle/.test(item))).toEqual([]);
  });

  it('preserves Spanish diacritic warnings from the same Node exporter as a single BRF', async () => {
    const { manifest } = await run({ formats: ['brf'], assetsRoot: process.cwd() });
    const brf = manifest.artifacts.brf;
    expect(brf.engine).toBe('alloflow-node-exporters');
    expect(brf).toMatchObject({ reviewRequired: true, diacriticsSimplified: 5 });
    expect(manifest.warnings).toEqual(brf.warnings);
    expect(manifest.warnings).toContain(brf.omissionSummary.diacriticsNote);
  });

  it('makes skipped formats visible without leaving a false success', async () => {
    const { manifest } = await run({ formats: ['pdfua2', 'epub'] });
    expect(manifest.reviewRequired).toBe(true);
    expect(manifest.skippedFormats).toHaveLength(2);
    expect(manifest.warnings.join(' ')).toMatch(/Skipped pdfua2/);
  });
});

describe('simulated before and after preview', () => {
  it.each([
    [null, 'not-provided'],
    [{ method: 'failed', error: 'fixture detail', isScanned: true }, 'unavailable'],
    [{ isScanned: true, pageErrors: 1 }, 'unavailable'],
    [{ isScanned: true, text: '' }, 'image-only'],
    [{ text: '' }, 'empty'],
    [{ text: 'One page only', pageErrors: 1 }, 'partial'],
    [{ text: 'Unusable', unmappedGlyphRatio: 0.4 }, 'unavailable'],
    [{ text: 'Actual source words', method: 'text-layer' }, 'readable'],
  ])('distinguishes source evidence for %o', async (extracted, status) => {
    const original = Preview.originalPreview(extracted);
    const { manifest } = await run({ formats: ['before_after'], ...original });
    const copy = manifest.artifacts.before_after;
    const rendered = read(copy.path);
    expect(copy.originalStatus).toBe(status);
    expect(copy.reviewRequired).toBe(status !== 'readable');
    expect(copy.simulated).toBe(true);
    expect(rendered).toContain('Simulated reading preview');
    expect(rendered).not.toMatch(/What NVDA|Untagged or flat text layer|Blank \/ Image-Only|fixture detail/);
    if (status === 'readable') expect(rendered).toContain('Actual source words');
    if (status === 'unavailable') expect(rendered).toContain('Original unavailable');
    if (status === 'image-only') expect(rendered).toContain('appears to be a scan');
  });

  it('does not infer a verification pass from display prose', () => {
    const html = Preview.generateBeforeAfterHtml({ ua2Summary: '0 failed / 80 passed' });
    expect(html).toContain('class="badge unverified"');
    expect(html).not.toContain('class="badge pass"');
  });

  it('keeps visible prose and excludes hidden control values from fallback Braille and both previews', () => {
    const input = '<p title="The hidden word">Visible</p><textarea hidden>SECRET</textarea>' +
      '<p><input type="file" value="private > SECRET"><input type="password" value="hidden > SECRET"></p>' +
      '<div aria-hidden="true"><p>SECRET</p></div><select style="display:none"><option>SECRET</option></select>';
    const outputs = [Bundle.htmlToPlainTextForBraille(input), Preview.originalPreview({ kind: 'html', text: input }).originalText,
      Preview.buildAfterScreenReaderLines(input).join(' ')];
    for (const output of outputs) {
      expect(output).toContain('Visible');
      expect(output).not.toContain('SECRET');
    }
  });

  it('previews visible HTML text without exposing attributes or hidden fields', () => {
    const original = Preview.originalPreview({ kind: 'html', text:
      '<p>Visible</p><input type="file" value="secret"><textarea hidden>secret</textarea><script>secret</script>' });
    expect(original.originalText).toBe('Visible');
  });
});
