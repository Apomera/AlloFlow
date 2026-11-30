// Open findings from the 2026-11-29 replay recordings, fixed the same night.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const Driver = require('../desktop/mcp/remediation_headless_driver.cjs');
const { assessSourceCoverage } = require('../desktop/mcp/remediation_narration_plan.cjs');

const SRC = fs.readFileSync(process.env.ALLO_PIPELINE_SOURCE || path.resolve('doc_pipeline_source.jsx'), 'utf8');
const between = (start, end) => {
  const a = SRC.indexOf(start), b = SRC.indexOf(end, a + start.length);
  if (a < 0 || b < 0) throw new Error('Missing source anchor: ' + start);
  return SRC.slice(a, b);
};

describe('OCR page-reading requests name their pages in the wording the MCP image lane reads', () => {
  // The image lane attached every page image to "Extract ALL text content from pages 5 through 6 of this document"
  // (Urdu scan: 7 images for 2 pages, on every chunk).
  it.each([
    ['whole-file chunk', 'Focus on pages ${startPage} through ${endPage} of the PDF. Extract ALL text content from pages ${startPage} through ${endPage} of this document'],
    ['single physical page', "'Focus on pages ' + pageNum + ' through ' + pageNum + ' of the PDF. Extract ALL text content from physical page '"],
    ['structure fallback', 'Focus on pages ${startPg} through ${endPg} of the PDF. Extract ALL content from pages ${startPg} through ${endPg} of this PDF'],
    ['direct-HTML fallback', 'Focus on pages ${startPg} through ${endPg} of the PDF. Transform pages'],
    ['structure-only fallback', 'Focus on pages ${startPg} through ${endPg} of the PDF. Look at pages'],
  ])('%s', (_, text) => { expect(SRC).toContain(text); });

  it('the sliced chunk prompt uses the SLICE CONTEXT wording with the page total', () => {
    expect(SRC).toContain('`SLICE CONTEXT: This file contains ONLY pages ${startPage}–${endPage} of a larger ${_sliceSrcDoc ? _sliceSrcDoc.getPageCount() : _rangeEnd}-page document.');
    expect(SRC).toContain("'SLICE CONTEXT: This file contains ONLY pages ' + pageNum + '–' + pageNum + ' of a larger ' + _sliceSrcDoc.getPageCount() + '-page document.");
  });

  it('the image lane then attaches only those pages', () => {
    const pageImages = Array.from({ length: 7 }, (_, i) => 'page-' + (i + 1));
    const focus = Driver.selectVisionParts({ prompt: 'Focus on pages 5 through 6 of the PDF. Extract ALL text content from pages 5 through 6 of this document.', base64Data: 'pdf', mimeType: 'application/pdf', pageImages });
    expect(focus.selection.pages).toEqual([5, 6]);
    const slice = Driver.selectVisionParts({ prompt: 'SLICE CONTEXT: This file contains ONLY pages 3–3 of a larger 7-page document. Extract ALL text content from this one-page file.', base64Data: 'pdf', mimeType: 'application/pdf', pageImages });
    expect(slice.selection.pages).toEqual([3]);
  });

  it('reading order follows the script direction', () => {
    expect(SRC).toContain('the left column first for left-to-right text, the right column first for right-to-left scripts (Arabic, Hebrew, Persian, Urdu)');
    expect(SRC).not.toContain('finish the left column top-to-bottom before starting the right column');
  });
});

describe('Tesseract does not fall back to English for a non-Latin script', () => {
  const helper = between('  const _ALLO_TESS_NON_LATIN = ', '  // Best-effort document-language detection');
  const recognize = between('  const _ocrRecognize = async (canvas, lang, label) => {', '\n  // M14 (audit 2026-07-26)');
  const build = (failFor) => {
    const tried = [];
    const fn = new Function('window', '_createVerifiedTesseractWorker', '_withTimeout', 'warnLog', '_ocrSharedRecognize', '_ocrWorkerRelease',
      '_OCR_RECOGNIZE_TIMEOUT_FIRST_MS', '_OCR_RECOGNIZE_TIMEOUT_NEXT_MS', helper + recognize + '\nreturn _ocrRecognize;')(
      {}, async (lang) => { tried.push(lang); if (failFor(lang)) throw new Error('language data not bundled: ' + lang); return { recognize: async () => ({ data: { text: 'ok ' + lang } }), terminate: async () => {} }; },
      (p) => p, () => {}, async () => { throw new Error('unused'); }, async () => {}, 1, 1);
    return { fn, tried };
  };
  it('fails the page instead of reading Urdu with the English model', async () => {
    const { fn, tried } = build((lang) => lang !== 'eng');
    await expect(fn({}, 'urd', 'p1')).rejects.toThrow(/not bundled: urd/);
    expect(tried).toEqual(['urd', 'urd']);
  });
  it.each(['ara', 'heb', 'chi_sim', 'rus', 'hin', 'ara+eng'])('also for %s', async (lang) => {
    const { fn, tried } = build((l) => l !== 'eng');
    await expect(fn({}, lang, 'p1')).rejects.toThrow();
    expect(tried).not.toContain('eng');
  });
  it('still falls back to English for a Latin-script language', async () => {
    const { fn, tried } = build((lang) => lang === 'spa');
    await expect(fn({}, 'spa', 'p1')).resolves.toMatchObject({ data: { text: 'ok eng' } });
    expect(tried).toEqual(['spa', 'spa', 'eng']);
  });
});

describe('word coverage credits spelling corrections the proofreading step applied', () => {
  const source = 'סעיף א. האספה הכללית מכריזש בזאת על ההכרזש הזאת כאידיאל משותף לכל העמים.';
  const html = '<main><p>סעיף א. האספה הכללית מכריזה בזאת על ההכרזה הזאת כאידיאל משותף לכל העמים.</p></main>';
  const corrections = [{ wrong: 'מכריזש', right: 'מכריזה', applied: 1 }, { wrong: 'ההכרזש', right: 'ההכרזה', applied: 1 }];
  it('counts the corrected words as missing without the corrections', () => {
    expect(assessSourceCoverage({ sourceText: source, outputHtml: html, method: 'vision-ocr' })).toMatchObject({ missingTokens: 2, reviewRequired: true });
  });
  it('credits them, and says so, with the corrections', () => {
    const result = assessSourceCoverage({ sourceText: source, outputHtml: html, method: 'vision-ocr', corrections });
    expect(result).toMatchObject({ missingTokens: 0, correctionWordsCredited: 2, status: 'matched' });
  });
  it('credits a correction no more times than it was applied', () => {
    const twice = source + ' ' + 'מכריזש';
    const result = assessSourceCoverage({ sourceText: twice, outputHtml: html, method: 'vision-ocr', corrections });
    expect(result).toMatchObject({ missingTokens: 1, correctionWordsCredited: 2 });
  });
  it('never credits a rewording or a correction that was not applied', () => {
    const en = 'Students must submit the signed permission form before the trip.';
    const out = '<p>Students must submit the signed consent paperwork before the trip.</p>';
    for (const c of [
      { wrong: 'permission form', right: 'consent paperwork', applied: 1 },
      { wrong: 'permission', right: 'consent paperwork', applied: 1 },
      { wrong: 'form', right: 'farm', applied: 0 },
    ]) {
      const result = assessSourceCoverage({ sourceText: en, outputHtml: out, method: 'vision-ocr', corrections: [c] });
      expect(result.correctionWordsCredited).toBeUndefined();
      expect(result.missingTokens).toBe(2);
    }
  });
  it('the pipeline records what it applied and the driver passes it on', () => {
    expect(SRC).toContain('window.__alloProofreadCorrections.push({ wrong: w, right: r, applied: _grApplied })');
    expect(fs.readFileSync('desktop/mcp/remediation_headless_driver.cjs', 'utf8')).toContain('corrections:Array.isArray(window.__alloProofreadCorrections)');
  });
});

describe('fix prompts list each finding once', () => {
  it('in the whole-document text and in each fragment', () => {
    expect(SRC).toContain('let violationInstructions = [...new Set(_fixEntries.map((e) => e.text))].join(');
    expect(SRC).toContain('[...new Set(_list.map((e) => e.text))].join(');
  });
});
