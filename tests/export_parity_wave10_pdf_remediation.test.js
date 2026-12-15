import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');

let pipeline;
let PdfValidator;

beforeAll(() => {
  new Function(read('doc_pipeline_module.js'))();
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: async () => '{}',
    callGeminiVision: async () => '{}',
    callImagen: async () => null,
    addToast: vi.fn(),
    t: (k) => k,
    isRtlLang: (lang) => /arabic|hebrew|persian|urdu|^ar\b|^he\b/i.test(String(lang || '')),
    updateExportPreview: () => {},
    getDefaultTitle: () => 'Test Doc',
    state: {},
  });
  new Function(read('view_pdf_validator_module.js'))();
  PdfValidator = window.AlloModules.PdfValidator;
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Wave 10: PDF/UA-1 Engine, Remediation Reports & PDF Validator', () => {
  it('escapes afterPasses, severity, pagesArr, and reliability fields in generateAuditReportHtml', () => {
    const xss = '<img src=x onerror=alert(1)>';
    const html = pipeline.generateAuditReportHtml(
      {
        beforeScore: 50,
        afterScore: 95,
        before: {
          audit: {
            score: 50,
            scores: ['50', xss],
            scoreSD: xss,
            scoreSEM: xss,
            scoreRange: xss,
            reliability: xss,
            critical: [{ issue: 'Missing alt', wcag: '1.1.1', count: 1, pages: ['1', xss] }],
          },
        },
        after: {
          score: 95,
          aiAudit: {
            issues: [{ issue: 'Check contrast', wcag: '1.4.3', severity: xss }],
            passes: [`Alt text verified ${xss}`],
          },
        },
      },
      'Report <Test>.pdf',
      true
    );
    expect(html).not.toContain(xss);
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain("object-src 'none'");
    expect(html).toContain('thead { display: table-header-group; }');
  });

  it('hardens generateAccessibilityReportHtml with CSP, no-referrer, skip-link, forced-colors, WCAG AA ink, table headers, and multi-page table breaks', () => {
    const html = pipeline.generateAccessibilityReportHtml(
      { beforeScore: 60, afterScore: 92, verificationAudit: { score: 92 }, axeAudit: { score: 95 } },
      { auditorCount: 2, scoreSD: 1.5, scoreSEM: 1.0, ci95: [80, 90], icc: 0.9, reliability: 'high', scores: [84, 86] },
      {
        checks: [{ category: 'Document', rule: 'Tagged PDF', status: 'pass', message: 'OK' }],
        summary: { pass: 1, fail: 0, warn: 0, manual: 0, na: 0, conformancePct: 100 },
      },
      {
        fileName: 'Syllabus.pdf',
        veraPdf: { compliant: false, failedRules: [{ clause: '7.1', testNumber: 3, message: 'Unmarked content', count: 2 }] },
        postExportValidator: {
          byteLength: 1234,
          pageCount: 2,
          checks: [{ rule: 'Tagged PDF', status: 'pass', detail: 'OK' }],
          summary: { pass: 1, fail: 0, overall: 'PASS' },
        },
      }
    );
    expect(html).toContain('http-equiv="Content-Security-Policy"');
    expect(html).toContain("object-src 'none'");
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect(html).toContain('class="skip-link"');
    expect(html).toContain('@media (forced-colors: active)');
    expect(html).toContain('table { page-break-inside: auto; }');
    expect(html).toContain('thead { display: table-header-group; }');
    expect(html).toContain('<th scope="col" style="text-align:left;padding:6px 10px;border:1px solid #cbd5e1">Metric</th>');
    expect(html).toContain('<th scope="col" style="text-align:left;padding:6px 10px;border:1px solid #cbd5e1">Clause</th>');
    expect(html).toContain('<th scope="col" style="text-align:center;padding:6px 10px;border:1px solid #cbd5e1;width:54px">Status</th>');
    expect(html).toContain('#166534');
  });

  it('injects CSP and no-referrer in _alloSanitizeRemediationHtml while stripping scripts', () => {
    const clean = window.AlloModules.createDocPipeline.sanitizeRemediationHtml(
      '<!DOCTYPE html><html><head><title>Doc</title></head><body><script>alert(1)</script><p>Hello</p></body></html>'
    );
    expect(clean).not.toContain('<script>');
    expect(clean).toContain('Content-Security-Policy');
    expect(clean).toContain("object-src 'none'");
    expect(clean).toContain('no-referrer');
  });

  it('falls back to downloading accessible HTML when downloadAccessiblePdf popup is blocked, and removes inline onclick in popup mode', () => {
    vi.spyOn(window, 'open').mockReturnValue(null);
    const createdUrls = [];
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => { createdUrls.push('blob:fallback'); return 'blob:fallback'; });
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    pipeline.downloadAccessiblePdf('<!DOCTYPE html><html><head></head><body><h1>Lesson</h1></body></html>', 'Lesson.pdf');
    expect(createdUrls.length).toBe(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);

    const src = read('remediation_modules/pipeline/04_reports_and_inplace_tagging.js');
    expect(src).toContain('justify-content:space-between');
    expect(src).not.toContain('justify-content:between');
    expect(src).toContain('id="allo-print-save-btn"');
    expect(src).not.toContain("onclick=\"document.getElementById('print-banner').remove();window.print()\"");
  });

  it('upgrades PDF/UA-1 Stage 5, BCP-47 /Lang validation, SVG Figure mapping, scanned bookmarks, and _uaWithheldReason in 04_reports', () => {
    const src04 = read('remediation_modules/pipeline/04_reports_and_inplace_tagging.js');
    expect(src04).toContain("table.querySelectorAll('thead > tr')");
    expect(src04).toContain('const _validBcp47 =');
    expect(src04).toContain('const _resolveSvgAlt =');
    expect(src04).toContain('_prunedHeadingSet');
    expect(src04).toContain('let _bookmarkCursor = 0');
    expect(src04).toContain('_ocrPageText(_ocrEntryFor(_p))');
    expect(src04).toContain('(_uaWithheldReason || (');
  });

  it('upgrades createTypesetTaggedPdf for math/svg/gif, WinAnsi bullets, hard token wrap, CJK fields, drawText catch tracking, and AbortController font fetch', () => {
    const src03 = read('remediation_modules/pipeline/03_auditors_and_deterministic_fixers.js');
    // 2026-12-14: 311a3ff572 lays a table out as a grid (drawTableGrid) instead of flattening
    // th/td/caption into paragraphs, so the walk selects the table and skips blocks inside cells.
    // math, svg and img are still in the walk.
    expect(src03).toContain("querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,table,blockquote,figcaption,dt,dd,pre,img,math,svg')");
    expect(src03).toContain("if (tag !== 'table' && el.closest && el.closest('td,th,caption')) continue;");
    expect(src03).toMatch(/if \(tag === 'table'\) \{\s*\n\s*drawTableGrid\(el\);\s*\n\s*continue;/);
    expect(src03).toContain('data:image\\/(png|jpe?g|webp|gif);base64');
    expect(src03).toContain("_uniMode ? '• ' : '- '");
    expect(src03).toContain('let _textDrawFailed = false');
    expect(src03).toContain('|| _textDrawFailed');
    expect(src03).toContain('new AbortController()');
    expect(src03).toContain("details.allo-chart-data, details.allo-imagetext, details.allo-math-source");
  });

  it('adds CSP and referrer metas to Memory Aid, Applied Challenge, encrypted submission, and full pack HTML generators', () => {
    const src05 = read('remediation_modules/pipeline/05_resource_and_pack_generators.js');
    expect(src05).toContain('export_memory_aid_fallback');
    expect(src05).toContain('<meta name="referrer" content="no-referrer">');
    expect(src05).toContain("object-src \\'none\\';");
  });

  it('recognizes Formula, Note, and Code in view_pdf_validator_module.js LEAF_ROLES and checks Formula /Alt or /ActualText', () => {
    expect(PdfValidator.LEAF_ROLES).toContain('Formula');
    expect(PdfValidator.LEAF_ROLES).toContain('Note');
    expect(PdfValidator.LEAF_ROLES).toContain('Code');
    const validatorSrc = read('view_pdf_validator_module.js');
    expect(validatorSrc).toContain("pass('Every Formula has /Alt or /ActualText'");
    expect(validatorSrc).toContain('formulaCount: formulas.length');
  });
});
