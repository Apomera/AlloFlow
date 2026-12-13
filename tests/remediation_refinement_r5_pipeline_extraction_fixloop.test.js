import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import vm from 'vm';

const ROOT = path.resolve(__dirname, '..');

function loadPipelineFactory() {
  const pureCode = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/01_pure_helpers_and_policies.js'), 'utf8');
  const modCode = fs.readFileSync(path.join(ROOT, 'doc_pipeline_module.js'), 'utf8');
  const win = {
    AlloModules: {},
    warnLog: () => {},
    debugLog: () => {},
    DOMParser: globalThis.DOMParser,
    XMLSerializer: globalThis.XMLSerializer,
    document: globalThis.document,
    Node: globalThis.Node,
  };
  const ctx = vm.createContext({
    window: win,
    self: win,
    globalThis: win,
    console,
    setTimeout,
    clearTimeout,
    URL,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    Uint16Array,
    Uint32Array,
    Int32Array,
    ArrayBuffer,
    DataView,
    Blob,
    Promise,
    Map,
    Set,
    WeakMap,
    RegExp,
    JSON,
    Math,
    Date,
    Number,
    String,
    Array,
    Object,
    Error,
    TypeError,
    DOMParser: globalThis.DOMParser,
    XMLSerializer: globalThis.XMLSerializer,
    document: globalThis.document,
    Node: globalThis.Node,
  });
  vm.runInContext(pureCode, ctx);
  vm.runInContext(modCode, ctx);
  const pipeline = win.AlloModules.createDocPipeline({
    warnLog: () => {},
    debugLog: () => {},
    t: () => '',
    callGemini: async () => '',
  });
  return { win, ctx, pipeline };
}

describe('Phase R5 — Core Pipeline, Extraction, Fix Loop & Workspace UI', () => {
  it('1. _reattachSourceLinks respects word boundaries and survives HTML comments and > inside attributes', () => {
    const { ctx } = loadPipelineFactory();
    const fn = ctx._reattachSourceLinks;
    expect(typeof fn).toBe('function');
    const html = '<p><img alt="x > 0" src="chart.png"> Read the information carefully and fill out Form 1040. <!-- Form inside comment --></p>';
    const res = fn(html, [{ text: 'Form', url: 'https://example.org/form', occurrences: 3 }]);
    // "information" must NOT be split mid-word; attribute > must NOT break tag scanning; comment must be untouched
    expect(res.html).toContain('Read the information carefully');
    expect(res.html).toContain('alt="x > 0"');
    expect(res.html).toContain('<!-- Form inside comment -->');
    expect(res.html).toContain('fill out <a href="https://example.org/form">Form</a> 1040');
    expect(res.count).toBe(1);
  });

  it('2. _collapseHeadingSkipsStrict skips headings inside comments, script, style, and template', () => {
    const { ctx } = loadPipelineFactory();
    const fn = ctx._collapseHeadingSkipsStrict;
    expect(typeof fn).toBe('function');
    const html = [
      '<h1>Title</h1>',
      '<!-- <h4>Commented heading</h4> -->',
      '<script>var tpl = "<h5>Script heading</h5>";</script>',
      '<template><h6>Template heading</h6></template>',
      '<h4>Real Section</h4>',
    ].join('\n');
    const res = fn(html);
    expect(res.fixCount).toBe(1);
    expect(res.html).toContain('<!-- <h4>Commented heading</h4> -->');
    expect(res.html).toContain('"<h5>Script heading</h5>"');
    expect(res.html).toContain('<template><h6>Template heading</h6></template>');
    expect(res.html).toContain('<h2>Real Section</h2>');
  });

  it('3. mergeRangesToFullHtml seeds preamble IDs, namespaces aria-owns/details, balances <main>, demotes extra <h1>, and flags leading/overlap gaps', () => {
    const { pipeline } = loadPipelineFactory();
    const r1 = {
      pages: [3, 5],
      html: '<!DOCTYPE html><html lang="en"><head><title>Doc</title></head><body><main id="main-content"><h1>Part One</h1><div id="main-content" aria-owns="box" aria-details="box"><p id="box">P3</p></div></main></body></html>',
    };
    const r2 = {
      pages: [5, 7],
      html: '<!DOCTYPE html><html lang="en"><head><title>Doc</title></head><body><h1>Part Two</h1><div id="box" aria-activedescendant="box"><h4>Sub</h4></div></body></html>',
    };
    const merged = pipeline.mergeRangesToFullHtml([r1, r2], 10);
    // Leading gap (pages 1-2) and trailing gap (pages 8-10) and overlap (page 5) all disclosed
    expect(merged).toContain('data-multi-session-gap="1-2"');
    expect(merged).toContain('data-multi-session-overlap="5-5"');
    expect(merged).toContain('data-multi-session-gap="8-10"');
    // Balanced <main>...</main>
    expect((merged.match(/<main\b/gi) || []).length).toBe(1);
    expect((merged.match(/<\/main>/gi) || []).length).toBe(1);
    // Duplicate id="main-content" and id="box" renamed + aria-owns/details/activedescendant updated
    expect((merged.match(/id="main-content"/g) || []).length).toBe(1);
    expect(merged).toContain('id="main-content-r1"');
    expect(merged).toContain('id="box-r2"');
    expect(merged).toContain('aria-activedescendant="box-r2"');
    // Only one <h1> across merged ranges and h4 collapsed to h3
    expect((merged.match(/<h1\b/gi) || []).length).toBe(1);
    expect(merged).toContain('<h2>Part Two</h2>');
    expect(merged).toContain('<h3>Sub</h3>');
  });

  it('4. fixContrastViolations preserves document prose and border-color/outline-color while fixing CSS text colors', () => {
    const { pipeline } = loadPipelineFactory();
    const html = [
      '<!DOCTYPE html><html lang="en"><head><style>',
      '.box { border-color: rgba(0, 0, 0, 0.12); outline-color: rgb(200, 200, 200); color: #cccccc; opacity: 0.3; }',
      '</style></head><body>',
      '<p>In CSS, avoid writing color: #cccccc or opacity: 0.4 in light themes.</p>',
      "<p style='color:#dddddd'>Low contrast single-quoted text</p>",
      '</body></html>',
    ].join('\n');
    const res = pipeline.fixContrastViolations(html);
    expect(res.fixCount).toBeGreaterThanOrEqual(3);
    // Prose untouched
    expect(res.html).toContain('avoid writing color: #cccccc or opacity: 0.4 in light themes.');
    // Border & outline colors untouched
    expect(res.html).toContain('border-color: rgba(0, 0, 0, 0.12)');
    expect(res.html).toContain('outline-color: rgb(200, 200, 200)');
    // CSS text color & opacity & single-quoted inline style fixed
    expect(res.html).toContain('opacity:0.85');
    expect(res.html).not.toContain("style='color:#dddddd'");
  });

  it('5. fixLangSpans skips <math>/<svg>/<code>/<pre> and single Greek STEM variables while tagging Greek words', () => {
    const { ctx } = loadPipelineFactory();
    const fixersSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/03_auditors_and_deterministic_fixers.js'), 'utf8');
    const start = fixersSrc.indexOf('const fixLangSpans = (htmlContent) => {');
    const end = fixersSrc.indexOf('\n  // ', start + 20);
    const fn = vm.runInContext('(function(warnLog){ ' + fixersSrc.slice(start, end) + '; return fixLangSpans; })', ctx)(() => {});
    const html = [
      '<html lang="en"><body>',
      '<p>Let angle θ (in radians) and constant π, the ratio of circumference to diameter.</p>',
      '<math><mi>αβ</mi><mtext>Ελληνικά</mtext></math>',
      '<svg><text>Ελληνικά</text></svg>',
      '<code>Ελληνικά</code>',
      '<p>The Greek word Ελληνικά means Greek.</p>',
      '</body></html>',
    ].join('\n');
    const res = fn(html);
    expect(res.html).toContain('angle θ (in radians)');
    expect(res.html).toContain('constant π, the ratio');
    expect(res.html).toContain('<math><mi>αβ</mi><mtext>Ελληνικά</mtext></math>');
    expect(res.html).toContain('<svg><text>Ελληνικά</text></svg>');
    expect(res.html).toContain('<code>Ελληνικά</code>');
    expect(res.html).toContain('<span lang="el">Ελληνικά</span>');
  });

  it('6. fixComplexTables does not clip row-0 rowspan > 1 cells into <thead>', () => {
    const { ctx } = loadPipelineFactory();
    const fixersSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/03_auditors_and_deterministic_fixers.js'), 'utf8');
    const start = fixersSrc.indexOf('const fixComplexTables = (htmlContent) => {');
    const end = fixersSrc.indexOf('const fixLangSpans = (htmlContent) => {', start);
    const fn = vm.runInContext('(function(warnLog){ ' + fixersSrc.slice(start, end) + '; return fixComplexTables; })', ctx)(() => {});
    const html = '<!DOCTYPE html><html lang="en"><head><title>T</title></head><body><main><h1>T</h1><table><tr><td rowspan="2">Metric</td><td>Q1</td><td>Q2</td></tr><tr><td>10</td><td>20</td></tr><tr><td>Sales</td><td>100</td><td>200</td></tr></table></main></body></html>';
    const res = fn(html);
    expect(res.html).not.toContain('<thead>');
    expect(res.html).toContain('<th');
    expect(res.html).toContain('rowspan="2"');
  });

  it('7. Extraction, OCR buffer clone, autoFixAxeViolations, Polish Phase 1b, and View workspace guards are wired cleanly', () => {
    const ext = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/02_office_and_pdf_extractors.js'), 'utf8');
    expect(ext).toContain('getDocument({ data: bytes.slice(), isEvalSupported: false })');
    expect(ext).toContain('.map(p => p.pageNum)');
    expect(ext).not.toContain('_OOXML_ARCHIVE_MAX_BYTES');
    expect(ext).toContain('workbookReader.utils.decode_range');
    expect(ext).toContain('_isSkippedMcFallback');
    expect(ext).toContain('isSkippedFallback');

    const fixLoop = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/03b_core_fix_loop.js'), 'utf8');
    expect(fixLoop).not.toContain('splitPoints[splitPoints.length - 1]');
    expect(fixLoop).toContain('Return ONLY the complete fixed HTML.`, false));');
    expect(fixLoop).toContain('_restoreSmallImgs');
    expect(fixLoop).toContain('_restoreChunkImgs');
    expect(fixLoop).toContain('_restoreRefixImgs');
    expect(fixLoop).toContain('const _allowRescue = _isRanged');
    expect(fixLoop).toContain('(!_aiFixApplied || _fixPassSawThrottle)');
    expect(fixLoop).toContain('_decodeCssAttr');

    const secView = fs.readFileSync(path.join(ROOT, 'remediation_modules/view/01_security_and_verification_helpers.jsx'), 'utf8');
    expect(secView).toContain('(ea && ea.passes) || []');

    const viewCore = fs.readFileSync(path.join(ROOT, 'remediation_modules/view/05_pdf_audit_view_core.jsx'), 'utf8');
    expect(viewCore).toMatch(/const _taggedMatchesNewHtml = !_priorTaggedVal[\s\S]{0,120}_viewValidationMatchesHtml\(_priorTaggedVal, newHtml\)/);
    expect(viewCore).toContain('_paletteAppliedHtmlRef');
    expect(viewCore).toContain('aria-label="Close document statistics"');
    expect(viewCore).toContain('aria-label="Close quick accessibility check"');
    expect(viewCore).toContain('id="pdf-audit-tabpanel-active"');
    expect(viewCore).not.toContain("img.alt = 'Decorative image'");
  });
});
