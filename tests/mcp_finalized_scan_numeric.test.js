// Exercise the serialized page callback, including failure of its numeric checker.
// Token occurrence scores alone cannot distinguish these two readings.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');
const { PDFDocument } = require('../desktop/mcp/vendor/pdf-lib.min.js');
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

const reading = 'Dawn -15, noon 15.';
const moved = 'Dawn 15, noon -15.';
const heading = 'Weather station';
const body = 'Our class reviews the readings from the weather station in the school garden. Check the weather chart before preparing the weekly report.';
const sourceText = [heading, reading, body].join('\n');
const scanReading = { method: 'tesseract+vision', sourceText, pages: [{ pageNum: 1, text: sourceText, pageW: 612, pageH: 792 }] };
const html = values => '<!doctype html><html lang="en"><head><title>' + heading + '</title></head><body>' +
  '<a href="#main-content">Skip to main content</a><main id="main-content"><h1>' + heading + '</h1><p>' + values + '</p><p>' + body + '</p></main></body></html>';

describe.skipIf(!Driver.resolveChromium().installed)('numeric review of a finalized scan', () => {
  let driver;
  const run = (values, exportMode = 'clean_rebuild') => driver.finalizeEdited({
    filePath: 'weather.pdf', editedHtml: html(values), scanReading, pdfuaPart: 2, exportMode,
  });
  beforeAll(async () => {
    const source = await PDFDocument.create();
    const img = await source.embedPng(new Uint8Array(png));
    source.addPage([612, 792]).drawImage(img, { x: 0, y: 0, width: 612, height: 792 });
    const bytes = Buffer.from(await source.save());
    driver = Driver.createDriver({ readInputFile: () => bytes, log() {} });
  });
  afterAll(async () => { await driver?.close(); });
  it('allows unchanged values', async () => {
    const result = await run(reading);
    expect(result.contentCoverage).toMatchObject({ status: 'matched', reviewRequired: false });
    expect(result.taggedPdfB64).toBeTruthy();
  }, 120000);
  it.each(['clean_rebuild', 'original_layout'])('holds a moved sign despite complete token recall in %s', async mode => {
    const result = await run(moved, mode);
    expect(result.contentCoverage).toMatchObject({
      tokenRecall: 1, numericReviewRequired: true, reviewRequired: true, missingNumbers: ['-15'],
    });
    expect(result.taggedPdfB64).toBeFalsy();
    expect(result.taggedPdfError).toBe('content_coverage_requires_review');
    expect(result.taggedPdfHeld?.b64).toBeTruthy();
  }, 120000);
  it('requests review when the page cannot compare numbers', async () => {
    const browser = await driver.getBrowser();
    const create = browser.newContext.bind(browser);
    const spy = vi.spyOn(browser, 'newContext').mockImplementation(async options => {
      const context = await create(options);
      await context.addInitScript(() => {
        Object.defineProperty(window, '__mcpPipeline', {
          configurable: true,
          set(pipeline) {
            Object.defineProperty(window, '__mcpPipeline', { configurable: true, writable: true,
              value: { ...pipeline, numericFidelityLosses() { throw new Error('synthetic failed check'); } } });
          },
        });
      });
      return context;
    });
    try {
      const result = await run(reading);
      expect(result.contentCoverage).toMatchObject({ numericReviewRequired: true, numericCheckIncomplete: true, reviewRequired: true });
      expect(result.contentCoverage.missingNumbers).toBeUndefined();
      expect(result.taggedPdfB64).toBeFalsy();
      expect(result.taggedPdfError).toBe('content_coverage_requires_review');
    } finally { spy.mockRestore(); }
  }, 120000);
});
