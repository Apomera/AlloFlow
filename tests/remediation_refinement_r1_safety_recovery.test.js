// Phase R1 regression suite — P0 safety, policy integrity, crash recovery, privacy & Read-Along EPUB.
import { describe, it, expect, beforeAll } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const PdfCore = require(resolve('desktop/mcp/remediation_pdf_core.cjs'));
const NodeExporters = require(resolve('desktop/mcp/remediation_node_exporters.cjs'));

let pipeline;
let PDFLib;
beforeAll(() => {
  loadAlloModule('accessibility_evidence_module.js');
  loadAlloModule('verification_policy_module.js');
  loadAlloModule('doc_pipeline_module.js');
  window.eval(readFileSync(resolve('desktop/mcp/vendor/pdf-lib.min.js'), 'utf8'));
  PDFLib = window.PDFLib;
  const stub = async () => '{}';
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: stub,
    callGeminiVision: stub,
    callImagen: async () => null,
    addToast: () => {},
    t: (k) => k,
    isRtlLang: () => false,
    updateExportPreview: () => {},
    getDefaultTitle: () => 'Document',
    state: {},
  });
});

describe('Phase R1 · P0-1 & P0-2 MCP recovery, sampling journal, and PDF staging', () => {
  const stdioSrc = readFileSync(resolve('desktop/mcp/alloflow-remediation-mcp-stdio.cjs'), 'utf8');
  const driverSrc = readFileSync(resolve('desktop/mcp/remediation_headless_driver.cjs'), 'utf8');

  it('passes the run object (not run.runId) to appendAgentJournal on sampling replies', () => {
    expect(stdioSrc).toContain('appendAgentJournal(run, key, replyText)');
    expect(stdioSrc).not.toContain('appendAgentJournal(run.runId, key, replyText)');
  });

  it('preserves resumable running jobs on clean shutdown and aborts active controllers/HTTP server', () => {
    expect(stdioSrc).toContain('const preserveForShutdown = shuttingDown && !job.cancelRequested && recordCanResume(job);');
    expect(stdioSrc).toContain('paused for clean server shutdown; checkpoint preserved for resume');
    expect(stdioSrc).toContain('for (const entry of IN_FLIGHT.values())');
    expect(stdioSrc).toContain('for (const job of JOBS.values())');
    expect(stdioSrc).toContain('if (httpServer)');
    expect(stdioSrc).toContain('httpServer = server;');
  });

  it('stages tagged PDF output until validatePdfUaLocally completes', () => {
    expect(stdioSrc).toContain("'.alloflow-staging-'");
    expect(stdioSrc).toContain('fs.renameSync(stagingPath, finalTaggedPath)');
  });

  it('refcounts headless Chromium contexts so keyless helpers trigger idle housekeeping', () => {
    expect(driverSrc).toContain('let activeBrowserContexts = 0;');
    expect(driverSrc).toContain('if (!browser || activeRun || activeBrowserContexts > 0) return;');
    expect(driverSrc).toContain('async function openManagedContext(signal, contextOpts)');
  });
});

describe('Phase R1 · P0-3 Active-content scanner & fail-closed decisions', () => {
  it('flags javascript: and file: URI actions and indirect /Subtype /FileAttachment refs on real pdf-lib docs', async () => {
    const bytes = await window.eval(`(async () => {
      const PDFLib = window.PDFLib;
      const doc = await PDFLib.PDFDocument.create();
      const page = doc.addPage([612, 792]);
      const ctx = doc.context;

      const jsLinkAnnot = ctx.obj({
        Type: 'Annot', Subtype: 'Link', Rect: [10, 10, 100, 30],
        A: ctx.obj({ Type: 'Action', S: 'URI', URI: PDFLib.PDFString.of('javascript:alert(1)') }),
      });
      const fileLinkAnnot = ctx.obj({
        Type: 'Annot', Subtype: 'Link', Rect: [10, 40, 100, 60],
        A: ctx.obj({ Type: 'Action', S: 'URI', URI: PDFLib.PDFString.of('file:///etc/passwd') }),
      });
      const subtypeRef = ctx.register(PDFLib.PDFName.of('FileAttachment'));
      const attachAnnot = ctx.obj({ Type: 'Annot', Subtype: subtypeRef, Rect: [10, 70, 30, 90] });
      const okLinkAnnot = ctx.obj({
        Type: 'Annot', Subtype: 'Link', Rect: [10, 100, 100, 120],
        A: ctx.obj({ Type: 'Action', S: 'URI', URI: PDFLib.PDFString.of('https://example.org/syllabus') }),
      });

      page.node.set(PDFLib.PDFName.of('Annots'), ctx.obj([jsLinkAnnot, fileLinkAnnot, attachAnnot, okLinkAnnot]));
      return await doc.save();
    })()`);
    const loaded = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
    const scan = window.AlloModules.createDocPipeline.scanActiveContent(loaded, PDFLib);

    expect(scan.any).toBe(true);
    expect(scan.externalLinks).toBe(1);
    const byType = Object.fromEntries(scan.findings.map((f) => [f.type, f.count]));
    expect(byType.javascript).toBe(1);
    expect(byType.launch).toBe(1);
    expect(byType['embedded-files']).toBe(1);
  });

  it('fails closed on encrypted PDFs and dangling PDFRefs, and ignores empty EmbeddedFiles << >>', () => {
    const PDFLibMock = { PDFName: { of: (n) => n } };
    const dict = (vals = {}) => ({ get: (k) => vals[k], keys: () => Object.keys(vals) });

    const encrypted = window.AlloModules.createDocPipeline.scanActiveContent({
      isEncrypted: true,
      context: { lookup: (v) => v },
      catalog: dict(),
      getPages: () => [],
    }, PDFLibMock);
    expect(encrypted.complete).toBe(false);
    expect(encrypted.unexaminedStructures).toBeGreaterThanOrEqual(1);

    class PDFRef {}
    const dangling = window.AlloModules.createDocPipeline.scanActiveContent({
      context: { lookup: () => undefined },
      catalog: dict({ Names: new PDFRef() }),
      getPages: () => [],
    }, PDFLibMock);
    expect(dangling.complete).toBe(false);
    expect(dangling.unexaminedStructures).toBeGreaterThanOrEqual(1);

    const emptyEf = window.AlloModules.createDocPipeline.scanActiveContent({
      context: { lookup: (v) => v },
      catalog: dict({ Names: dict({ EmbeddedFiles: dict({}) }) }),
      getPages: () => [],
    }, PDFLibMock);
    expect(emptyEf.complete).toBe(true);
    expect(emptyEf.any).toBe(false);
  });

  it('activeContentDecision fails closed on null, incomplete scans, and embedded-files', () => {
    expect(pipeline.activeContentDecision(null)).toMatchObject({ ok: false, code: 'active_content_scan_unavailable' });
    expect(pipeline.activeContentDecision({
      schema: 1, complete: false, pageScanFailures: 0, unexaminedStructures: 1, any: false, findings: [], externalLinks: 0,
    })).toMatchObject({ ok: false, code: 'active_content_scan_unavailable' });
    expect(pipeline.activeContentDecision({
      schema: 1, complete: true, pageScanFailures: 0, unexaminedStructures: 0, any: true,
      findings: [{ type: 'embedded-files', count: 1, label: 'embedded file attachment(s)' }], externalLinks: 0,
    })).toMatchObject({ ok: false, code: 'active_content_requires_review', detected: true });
    expect(pipeline.activeContentDecision({
      schema: 1, complete: true, pageScanFailures: 0, unexaminedStructures: 0, any: false, findings: [], externalLinks: 2,
    })).toMatchObject({ ok: true, code: 'clean', scanVerified: true });
  });
});

describe('Phase R1 · P0-4 Verification & release-gate fail-closed + WCAG 2.2 layout state', () => {
  it('fails closed on empty {} and failing axe/equalAccessAudit records', () => {
    expect(pipeline.distributionVerdict({}).level).toBe('review');
    expect(pipeline.taggedPdfReleaseGate({}).ok).toBe(false);

    const bad = {
      axeAudit: { score: 0, totalViolations: 50 },
      equalAccessAudit: { score: 0, failViolations: 20 },
    };
    expect(pipeline.distributionVerdict(bad).level).toBe('review');
    expect(pipeline.taggedPdfReleaseGate(bad).ok).toBe(false);
  });

  it('withholds original-layout tagged PDF when activeContent is null or incomplete', () => {
    const cleanEngines = {
      afterScore: 100,
      verificationAudit: { score: 100, issues: [] },
      axeAudit: { score: 100, totalViolations: 0, totalIncomplete: 0 },
      equalAccessAudit: { score: 100, failViolations: 0, potentialViolations: 0, manualViolations: 0 },
      activeContent: null,
    };
    expect(pipeline.taggedPdfReleaseGate(cleanEngines)).toMatchObject({
      ok: false,
      code: 'active_content_scan_unavailable',
    });
    expect(pipeline.taggedPdfReleaseGate({ ...cleanEngines, exportMode: 'clean_rebuild' })).toMatchObject({
      ok: true,
    });
  });

  it('clears fullyVerifiedSuccess when WCAG 2.2 layout checks fail while preserving PDF caution release contract', () => {
    const failingLayout = {
      skipped: false,
      reflow320: { criterion: '1.4.10', passed: false, overflowPx: 92 },
      textSpacing: { criterion: '1.4.12', passed: false, clippedCount: 2, samples: [] },
      targetSize: { criterion: '2.5.8', passed: false, undersizedCount: 1, samples: [] },
    };
    const input = {
      ai: { score: 100, issues: [] },
      axe: { score: 100, totalViolations: 0, totalIncomplete: 0, wcag22LayoutChecks: failingLayout },
      equalAccess: { score: 100, failViolations: 0, potentialViolations: 0, manualViolations: 0 },
    };
    const ev = window.AlloModules.AccessibilityEvidence.deriveVerificationState(input);
    expect(ev.fullyVerifiedSuccess).toBe(false);
    expect(ev.requiresManualReview).toBe(true);
    expect(ev.layoutChecksPassed).toBe(false);
    expect(ev.outcomeState).toBe('pass-with-layout-caution');
    expect(ev.wcag22Layout.failureCount).toBe(3);

    // Offline fallback in VerificationPolicy must match when AccessibilityEvidence is absent.
    const savedAE = window.AlloModules.AccessibilityEvidence;
    try {
      window.AlloModules.AccessibilityEvidence = null;
      const fallbackEv = window.AlloModules.VerificationPolicy.deriveVerificationState(input);
      expect(fallbackEv.fullyVerifiedSuccess).toBe(false);
      expect(fallbackEv.requiresManualReview).toBe(true);
      expect(fallbackEv.layoutChecksPassed).toBe(false);
      expect(fallbackEv.outcomeState).toBe('pass-with-layout-caution');
      expect(fallbackEv.wcag22Layout.failureCount).toBe(3);
    } finally {
      window.AlloModules.AccessibilityEvidence = savedAE;
    }
  });
});

describe('Phase R1 · P0-6 Read-Along EPUB labeled form conversion', () => {
  it('converts form controls and unwraps labels without throwing xhtml-label-target', () => {
    const html = '<!doctype html><html lang="en"><head><title>Lab Sheet</title></head><body><main><h1>Weather Lab</h1><p><label for="obs">Observation</label> <input id="obs" type="text" value="Frost present"></p><p><label for="chk"><input id="chk" type="checkbox" checked> Verified</label></p></main></body></html>';
    const planned = NodeExporters.planDocumentNode({ html, title: 'Lab Sheet', mode: 'accessible', lang: 'en', assetsRoot: process.cwd() });
    expect(planned.supported).toBe(true);
    const durations = planned.plan.segments.map(() => 1.5);
    const built = NodeExporters.assembleReadAlongEpubFilesNode({ plan: planned.plan, durations, assetsRoot: process.cwd() });
    expect(built.supported).toBe(true);
    const xhtml = built.files['OEBPS/content.xhtml'];
    expect(xhtml).toContain('Frost present');
    expect(xhtml).toContain('[x]');
    expect(xhtml).not.toMatch(/<label\b/i);
    expect(xhtml).not.toMatch(/<input\b/i);
  });
});

describe('Phase R1 · P0-9 Shared-device privacy & cache deletion', () => {
  it('clears active batch keys when includeSessions: true is passed to clearPdfDocumentCaches', async () => {
    const store = new Map([
      ['pdf_audit_v9_a', { audit: {}, savedAt: 1 }],
      ['pdf_remed_v9_a', { result: {}, savedAt: 1 }],
      ['pdf_active_batch_files_v1', { files: [] }],
      ['pdf_active_batch_status_v4_123', { statuses: [] }],
      ['alloflow_unrelated_key', 99],
    ]);
    const prevIdb = window.idbKeyval;
    window.idbKeyval = {
      keys: async () => Array.from(store.keys()),
      del: async (k) => { store.delete(k); },
      get: async (k) => store.get(k),
      set: async (k, v) => { store.set(k, v); },
    };
    try {
      const res = await pipeline.clearAllRemediationData();
      expect(res.ok).toBe(true);
      expect(res.removed).toBe(4);
      expect(store.has('pdf_active_batch_files_v1')).toBe(false);
      expect(store.has('pdf_active_batch_status_v4_123')).toBe(false);
      expect(store.has('alloflow_unrelated_key')).toBe(true);
    } finally {
      window.idbKeyval = prevIdb;
    }
  });

  it('never early-returns clearChunkProgress or clearMultiSession under sessionOnly privacy mode', () => {
    const src = readFileSync(resolve('remediation_modules/pipeline/01b_core_orchestration_head.js'), 'utf8');
    const ccStart = indexOfOrThrow(src, 'var clearChunkProgress = function', { file: '01b_core_orchestration_head.js' });
    const clearChunkBlock = src.slice(ccStart, ccStart + 300);
    expect(clearChunkBlock).not.toContain('if (_remediationSessionOnly()) return');
    const cmStart = indexOfOrThrow(src, 'var clearMultiSession = function', { file: '01b_core_orchestration_head.js' });
    const clearMultiBlock = src.slice(cmStart, cmStart + 350);
    expect(clearMultiBlock).not.toContain('if (_remediationSessionOnly()) {');
  });
});

describe('Phase R1 · Chromium PDF prose safety & Playwright-Axe EPUB fallback hardening', () => {
  it('allows ordinary prose ("When one = 1") and code snippets in prepareHtmlForChromiumPdf while blocking real handlers/CSS imports', () => {
    const safe = PdfCore.prepareHtmlForChromiumPdf('<p>When one = 1, solve for x.</p><pre><code>@import "x"; url(foo);</code></pre>');
    expect(safe.html).toContain('When one = 1');

    expect(() => PdfCore.prepareHtmlForChromiumPdf('<p onclick="alert(1)">Hi</p>')).toThrow(/Active HTML content/);
    expect(() => PdfCore.prepareHtmlForChromiumPdf('<a href="javascript:alert(1)">Bad</a>')).toThrow(/Active JavaScript/);
    expect(() => PdfCore.prepareHtmlForChromiumPdf('<style>@import "file:///etc/passwd";</style><p>Hi</p>')).toThrow(/External CSS/);
    expect(() => PdfCore.prepareHtmlForChromiumPdf('<p style="background:url(file:///etc/passwd)">Hi</p>')).toThrow(/External CSS/);
  });

  it('hardens Playwright-Axe EPUB fallback against scripts, timeouts, abort, and >60 doc truncation', () => {
    const src = readFileSync(resolve('desktop/mcp/remediation_epub_validation.cjs'), 'utf8');
    expect(src).toContain('sanitizeEpubHtmlForAudit');
    expect(src).toContain('const truncated = xhtmlFiles.length > MAX_DOCS;');
    expect(src).toContain("(reviewFindings > 0 || truncated) ? 'review-required' : 'passed'");
    expect(src).toContain("signal.addEventListener('abort', onAbort");
  });
});
