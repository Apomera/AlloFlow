import { describe, it, expect, beforeAll } from 'vitest';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const NP = require('../desktop/mcp/remediation_narration_plan.cjs');

beforeAll(() => {
  if (!globalThis.DOMParser) {
    globalThis.DOMParser = new JSDOM().window.DOMParser;
  }
});

describe('assessSourceCoverage — broken Word/Calibri ligature ToUnicode CMap handling', () => {
  it('credits 1-to-1 split and garbled Calibri ligature tokens in pdfjs text layers when output has exact unclaimed words', () => {
    const src =
      'Image Classifica on and The Mechanical Turk. From the introduc on of the paper: ' +
      'Fron ers in ar ficial intelligence. hwps://doi.org/10.3389/frai.2022.848056 ' +
      'online crowd-sourcing plagorms par cipants u lizing sil bewer aggrega on annota on ' +
      'segmenta on diagnos c iden fy permisng reflecvon alerward vovng classificavon ' +
      'automa cally alterna vely ini al compensavon tesvng elicitavon iden fica on.';
    const html =
      '<main><p>Image Classification and The Mechanical Turk. From the introduction of the paper: ' +
      'Frontiers in artificial intelligence. https://doi.org/10.3389/frai.2022.848056 ' +
      'online crowd-sourcing platforms participants utilizing sift better aggregation annotation ' +
      'segmentation diagnostic identify permitting reflection afterward voting classification ' +
      'automatically alternatively initial compensation testing elicitation identification.</p></main>';

    const res = NP.assessSourceCoverage({
      sourceText: src,
      outputHtml: html,
      pages: [{ pageNum: 1, text: src }],
      method: 'pdfjs',
    });

    expect(res.status).toBe('matched');
    expect(res.reviewRequired).toBe(false);
    expect(res.missingTokens).toBe(0);
    expect(res.ligatureCmapCredited).toBeGreaterThanOrEqual(40);
  });

  it('credits leading dropped ligatures like "in me" -> "in time" only with matching neighbor', () => {
    const src = 'In the interest of me we used 4 images.';
    const html = '<main><p>In the interest of time we used 4 images.</p></main>';

    const res = NP.assessSourceCoverage({
      sourceText: src,
      outputHtml: html,
      pages: [{ pageNum: 1, text: src }],
      method: 'pdf-text-layer',
    });

    expect(res.status).toBe('matched');
    expect(res.missingTokens).toBe(0);
    expect(res.ligatureCmapCredited).toBe(1);
  });

  it('fails closed when a genuinely missing word is omitted from the output', () => {
    const src = 'Image Classifica on and reflecvon for students.';
    const html = '<main><p>Image Classification for students.</p></main>';

    const res = NP.assessSourceCoverage({
      sourceText: src,
      outputHtml: html,
      pages: [{ pageNum: 1, text: src }],
      method: 'pdfjs',
    });

    expect(res.status).toBe('review_required');
    expect(res.reviewRequired).toBe(true);
    expect(res.missingTokens).toBeGreaterThan(0);
    expect(res.missingWords.some((w) => w.word === 'reflecvon')).toBe(true);
  });

  it('never double-credits two source occurrences against a single output word', () => {
    const src = 'First classificavon and second classificavon.';
    const html = '<main><p>First classification and second review.</p></main>';

    const res = NP.assessSourceCoverage({
      sourceText: src,
      outputHtml: html,
      pages: [{ pageNum: 1, text: src }],
      method: 'pdfjs',
    });

    expect(res.status).toBe('review_required');
    expect(res.missingTokens).toBe(1);
  });

  it('never alters or credits mismatched numbers or units', () => {
    const src = 'Students scored 75% on 12 images with 10c pay.';
    const html = '<main><p>Students scored 85% on 12 images with 10c pay.</p></main>';

    const res = NP.assessSourceCoverage({
      sourceText: src,
      outputHtml: html,
      pages: [{ pageNum: 1, text: src }],
      method: 'pdfjs',
    });

    expect(res.status).toBe('review_required');
    expect(res.missingTokens).toBeGreaterThan(0);
  });

  it('does not apply PDF ligature crediting to non-PDF extraction methods', () => {
    const src = 'Image classificavon test.';
    const html = '<main><p>Image classification test.</p></main>';

    const res = NP.assessSourceCoverage({
      sourceText: src,
      outputHtml: html,
      method: 'vision-ocr',
    });

    expect(res.status).toBe('review_required');
    expect(res.missingTokens).toBe(1);
    expect(res.ligatureCmapCredited).toBeUndefined();
  });
});
