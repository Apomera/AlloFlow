// Unit & contract tests for deterministic Page-1 Logo / Masthead Extractor & HTML Injector
// (`desktop/mcp/source_masthead_extractor.cjs`).

import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const {
  extractPage1MastheadFn,
  extractSourceMasthead,
  applySourceMastheadToHtml,
  preparePageMasthead,
} = require('../desktop/mcp/source_masthead_extractor.cjs');

const SAMPLE_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

describe('Page-1 Source Masthead Extractor & Accessible HTML Injector', () => {
  it('exports browser evaluator, headless wrapper, and pure HTML injector', () => {
    expect(typeof extractPage1MastheadFn).toBe('function');
    expect(typeof extractSourceMasthead).toBe('function');
    expect(typeof applySourceMastheadToHtml).toBe('function');
  });

  it('runs the trusted extractor directly and keeps the image tied to its own page', async () => {
    const input = { b64: 'fixture', workers: ['local-worker'] };
    let apply;
    const page = {
      async evaluate(fn, options) {
        expect(fn).toBe(extractPage1MastheadFn);
        expect(options).toEqual(input);
        return { found: true, method: 'xobject', dataUrl: SAMPLE_PNG, width: 120, height: 44 };
      },
      async exposeFunction(name, fn) {
        expect(name).toBe('__mcpApplySourceMasthead');
        apply = fn;
      },
    };
    expect(await preparePageMasthead(page, input)).toEqual({ found: true, method: 'xobject', width: 120, height: 44 });
    const result = await apply('<html><body><header><h1>Practice</h1></header></body></html>',
      { dataUrl: 'data:image/png;base64,AAAA' });
    expect(result.injected).toBe(true);
    expect(result.html).toContain(SAMPLE_PNG);
    expect(result.html).not.toContain('base64,AAAA');
  });

  it('keeps missing and failed extraction distinct and installs no callback in either case', async () => {
    const page = { evaluate: async () => ({ found: false, reason: 'empty-pdf' }) };
    expect(await preparePageMasthead(page, {})).toEqual({ found: false, reason: 'empty-pdf' });
    page.evaluate = async () => { throw new Error('sensitive document text'); };
    expect(await preparePageMasthead(page, {})).toEqual({ found: false, reason: 'masthead-preparation-failed' });
  });

  it('injects masthead cleanly inside <header> with decorative alt="" by default and stays idempotent', () => {
    const base = '<!DOCTYPE html><html lang="en"><head><title>PPS Notice</title></head><body><header class="doc-header"><h1>Portland Public Schools Notice</h1></header><main><p>Body</p></main></body></html>';
    const masthead = { found: true, method: 'xobject', dataUrl: SAMPLE_PNG, width: 220, height: 64 };

    const first = applySourceMastheadToHtml(base, masthead);
    expect(first.injected).toBe(true);
    expect(first.html).toContain('data-allo-source-masthead="1"');
    expect(first.html).toContain('<img src="' + SAMPLE_PNG + '" alt="" width="220" height="64">');
    expect(first.html).toContain('<header class="doc-header">\n<div class="allo-source-masthead"');

    // Re-applying is strictly idempotent (never stacks duplicate logos or styles)
    const second = applySourceMastheadToHtml(first.html, masthead);
    expect(second.injected).toBe(true);
    expect((second.html.match(/data-allo-source-masthead="1"/g) || []).length).toBe(2); // 1 <style> + 1 <div>
  });

  it('never duplicates an existing logo inside <header> or an explicit brand-logo image', () => {
    const alreadyHasLogo = '<!DOCTYPE html><html lang="en"><head><title>FPPS</title></head><body><header class="doc-header"><img class="brand-logo" src="' + SAMPLE_PNG + '" alt="FPPS logo"><h1>Annual Report</h1></header></body></html>';
    const res = applySourceMastheadToHtml(alreadyHasLogo, { found: true, method: 'xobject', dataUrl: SAMPLE_PNG, width: 180, height: 50 });
    expect(res.injected).toBe(false);
    expect(res.skippedReason).toBe('header_already_has_image');
    expect((res.html.match(/<img\b/gi) || []).length).toBe(1);
  });

  it('injects cleanly before <h1> when no <header> exists and supports explicit escaped altText', () => {
    const noHeader = '<!DOCTYPE html><html lang="en"><head><title>Memo</title></head><body><main><h1>Policy JFCK</h1><p>Rules</p></main></body></html>';
    const res = applySourceMastheadToHtml(noHeader, { found: true, method: 'vector_cluster', dataUrl: SAMPLE_PNG, width: 96, height: 96 }, { altText: 'PPS "Lighthouse" Crest' });
    expect(res.injected).toBe(true);
    expect(res.html).toContain('alt="PPS &quot;Lighthouse&quot; Crest"');
    expect(res.html.indexOf('allo-source-masthead')).toBeLessThan(res.html.indexOf('<h1>Policy JFCK</h1>'));
  });

  it('rejects non-image or injection data URLs fail-closed', () => {
    const base = '<!DOCTYPE html><html lang="en"><head></head><body><h1>Test</h1></body></html>';
    const svgAttack = applySourceMastheadToHtml(base, { found: true, dataUrl: 'data:image/svg+xml;base64,PHN2Zz48c2NyaXB0Pjwvc2NyaXB0Pjwvc3ZnPg==' });
    expect(svgAttack.injected).toBe(false);
    expect(svgAttack.skippedReason).toBe('no-valid-masthead');
    const notFound = applySourceMastheadToHtml(base, { found: false, reason: 'no-masthead-detected' });
    expect(notFound.injected).toBe(false);
  });
});
