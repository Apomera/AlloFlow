import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const PdfAnnotations = require('../desktop/mcp/pdf_annotations.cjs');
const ScanCorrections = require('../desktop/mcp/scan_reading_corrections.cjs');

const INPLACE_SRC = fs.readFileSync(path.resolve('remediation_modules/pipeline/04_reports_and_inplace_tagging.js'), 'utf8');
const AUDIT_BATCH_SRC = fs.readFileSync(path.resolve('remediation_modules/pipeline/02b_core_audit_and_batch.js'), 'utf8');
const MONITOR_SRC = fs.readFileSync(path.resolve('remediation_modules/pipeline/07_pdf_repair_monitor.js'), 'utf8');

function createPipelineForUnitTest() {
  loadAlloModule('doc_pipeline_module.js');
  return window.AlloModules.createDocPipeline({
    warnLog: () => {},
    debugLog: () => {},
    addToast: () => {},
    t: (k) => k,
    getPdfPreviewHtml: () => '',
    setPdfFixResult: () => {},
  });
}

describe('Wave R9: Fidelity, in-place PDF tagging, repair monitor, and OCR/annotations', () => {
  it('detectAndHandleDuplicates keeps non-period-terminated bullets and table cells while removing shadowed truncation stutters', () => {
    const pipeline = createPipelineForUnitTest();
    const html = [
      '<!DOCTYPE html><html lang="en"><body><main>',
      '<ul>',
      '<li>Complete science lab equipment checklist for seventh grade students</li>',
      '<li>Bring safety goggles and a numbered composition notebook every Friday</li>',
      '</ul>',
      '<table><thead><tr><th scope="col">Course</th><th scope="col">Description</th></tr></thead>',
      '<tbody><tr><td>Biology 101</td><td>Covers cellular respiration, photosynthesis, and Mendelian genetics</td></tr></tbody></table>',
      '<p>The district transportation schedule explains bus stop arrival windows…</p>',
      '<p>The district transportation schedule explains bus stop arrival windows across all elementary campuses during inclement weather.</p>',
      '</main></body></html>',
    ].join('');
    const sourceText = 'Complete science lab equipment checklist for seventh grade students\nBring safety goggles and a numbered composition notebook every Friday\nBiology 101\nCovers cellular respiration, photosynthesis, and Mendelian genetics\nThe district transportation schedule explains bus stop arrival windows across all elementary campuses during inclement weather.';

    const out = pipeline.detectAndHandleDuplicates(html, sourceText);
    expect(out.html).toContain('Complete science lab equipment checklist for seventh grade students');
    expect(out.html).toContain('Bring safety goggles and a numbered composition notebook every Friday');
    expect(out.html).toContain('Covers cellular respiration, photosynthesis, and Mendelian genetics');
    expect(out.html).not.toContain('arrival windows…</p>');
    expect(out.html).toContain('during inclement weather.</p>');
    expect(out.autoRemoved.length).toBe(1);
    expect(out.autoRemoved[0].reason).toBe('truncation-fragment');
  });

  it('generateAuditReportHtml excludes CSS/style text from Reading Level Analysis and renders axe.minor violations', () => {
    const pipeline = createPipelineForUnitTest();
    const reportHtml = pipeline.generateAuditReportHtml({
      before: { score: 65, critical: [], serious: [], moderate: [], minor: [] },
      after: {
        score: 94,
        accessibleHtml: '<!DOCTYPE html><html lang="en"><head><title>Syllabus</title><style>body { font-family: Helvetica, Arial, sans-serif; border-collapse: collapse; margin: 12px; padding: 16px; background-color: #ffffff; }</style></head><body><main><h1>Course Syllabus</h1><p>Welcome to class. Read each chapter before Friday. Bring your notes to lab. Ask questions anytime during office hours.</p></main></body></html>',
        axeCoreAudit: {
          score: 96,
          totalViolations: 1,
          totalPasses: 25,
          critical: [],
          serious: [],
          moderate: [],
          minor: [{ id: 'empty-heading-minor', impact: 'minor', description: 'Minor heading note', nodes: 1 }],
          passes: [],
        },
      },
    }, 'syllabus.pdf', true);
    expect(reportHtml).toContain('Remaining Violations');
    expect(reportHtml).toContain('empty-heading-minor');
    expect(reportHtml).toContain('Reading Level Analysis');
    // Prose has 22 words (not 40+ polluted with CSS tokens like font-family/border-collapse)
    const wordsMatch = reportHtml.match(/<div[^>]*>(\d[\d,]*)<\/div>\s*<div[^>]*>WORDS<\/div>/i);
    expect(wordsMatch).not.toBeNull();
    expect(Number(wordsMatch[1].replace(/,/g, ''))).toBeLessThan(30);
  });

  it('pdf_annotations projects rotated (/Rotate 90) PDF user-space quads and image rects via viewportTransform', () => {
    // 90-degree CW rotated page: PDF user space 792x612 -> display viewport 612x792
    // PDF (x, y) -> viewport (vx = y, vy = x) => vt = [0, 1, 1, 0, 0, 0]
    const vt = [0, 1, 1, 0, 0, 0];
    const reading = {
      pages: [{
        pageNum: 1,
        pageW: 612,
        pageH: 792,
        viewportTransform: vt,
        words: [
          { t: 'Rotated', x0: 100, y0: 200, x1: 150, y1: 215 },
          { t: 'Heading', x0: 155, y0: 200, x1: 210, y1: 215 },
        ],
      }],
    };
    // Highlight quad in PDF space covering x in [195, 220] (vy), y in [95, 215] (vx)
    const anns = [{
      page: 1,
      kind: 'highlight',
      quads: [[195, 95, 220, 215]],
      rect: [195, 95, 220, 215],
      pageW: 612,
      pageH: 792,
    }];
    expect(PdfAnnotations.fillFromScanReading(anns, reading)).toBe(1);
    expect(anns[0].markedText).toBe('Rotated Heading');

    // matchImage on rotated page: rect center in PDF space (x=400, y=306) -> viewport (vx=306, vy=400) -> fx=0.5, fy=400/792≈0.505
    const imgAnn = { page: 1, rect: [390, 296, 410, 316], pageW: 612, pageH: 792, viewportTransform: vt };
    const matched = PdfAnnotations.matchImage(imgAnn, [
      { id: 'img-1', kind: 'image', alt: 'Rotated diagram', crop: { page: 1, x0: 0.4, y0: 0.45, x1: 0.6, y1: 0.6 } },
    ]);
    expect(matched).not.toBeNull();
    expect(matched.id).toBe('img-1');
  });

  it('carryCorrectionsOntoReading splits merged multi-word OCR boxes before LCS and alignment', () => {
    const pages = [{
      pageNum: 1,
      words: [
        { t: 'The New York', x0: 10, y0: 10, x1: 130, y1: 24 },
        { t: 'Publc', x0: 135, y0: 10, x1: 185, y1: 24 },
        { t: 'Library archive', x0: 190, y0: 10, x1: 310, y1: 24 },
      ],
    }];
    const mockAlign = vi.fn((words) => ({
      words: words.map((w) => (w.t === 'Publc' ? { ...w, t: 'Public' } : w)),
      stats: { correctionCount: 1, corrections: [{ from: 'Publc', to: 'Public' }] },
    }));
    const out = ScanCorrections.carryCorrectionsOntoReading(pages, 'The New York Public Library archive', mockAlign);
    expect(mockAlign).toHaveBeenCalledOnce();
    expect(out.stats.pagesCorrected).toBe(1);
    expect(out.pages[0].words.map((w) => w.t)).toEqual(['The', 'New', 'York', 'Public', 'Library', 'archive']);
    // Sub-word x bounds strictly monotonic across the split box
    expect(out.pages[0].words[0].x0).toBe(10);
    expect(out.pages[0].words[1].x0).toBeGreaterThan(out.pages[0].words[0].x0);
    expect(out.pages[0].words[2].x1).toBeCloseTo(130, 5);
  });

  it('watchAutoContinue resets early-stalled and multi-round runs and checkFidelity tracks/clears nested timers cleanly', async () => {
    vi.useFakeTimers();
    try {
      vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
      const win = Object.assign(new EventTarget(), {
        AlloModules: {},
        Event,
        __alloActivePdfRemediation: null, // stalled before publishing liveOwner
      });
      new Function('window', MONITOR_SRC)(win);
      const ctrl = new AbortController();
      const setAuto = vi.fn();
      const setLoad = vi.fn();
      const stopWatch = win.AlloModules.PdfRepairMonitor.watchAutoContinue({
        pdfDocumentSelectionEpochRef: { current: 3 },
        pdfFixStep: 'starting',
        pdfAutoContinueAbortRef: { current: false },
        pdfAutoContinueAbortCtrlRef: { current: ctrl },
        warnLog: vi.fn(),
        addToast: vi.fn(),
        t: (k) => k,
        setPdfAutoContinueRunning: setAuto,
        setPdfFixLoading: setLoad,
        setPdfFixStep: vi.fn(),
      });
      // Early-stalled (null liveOwner, null watchdogRunId) still fires after 12 min
      vi.advanceTimersByTime(12 * 60000);
      expect(ctrl.signal.aborted).toBe(true);
      expect(setAuto).toHaveBeenCalledWith(false);
      expect(setLoad).toHaveBeenCalledWith(false);
      stopWatch();

      // Multi-round runId adoption under same controller
      const ctrl2 = new AbortController();
      win.__alloActivePdfRemediation = { runId: 'round-1', documentEpoch: 4 };
      const setAuto2 = vi.fn();
      const stopWatch2 = win.AlloModules.PdfRepairMonitor.watchAutoContinue({
        pdfDocumentSelectionEpochRef: { current: 4 },
        pdfFixStep: 'round 2',
        pdfAutoContinueAbortRef: { current: false },
        pdfAutoContinueAbortCtrlRef: { current: ctrl2 },
        warnLog: vi.fn(),
        addToast: vi.fn(),
        t: (k) => k,
        setPdfAutoContinueRunning: setAuto2,
        setPdfFixLoading: vi.fn(),
        setPdfFixStep: vi.fn(),
      });
      vi.advanceTimersByTime(10 * 60000);
      // Round 2 mints a new runId on the same documentEpoch & controller
      win.__alloActivePdfRemediation = { runId: 'round-2', documentEpoch: 4 };
      win.dispatchEvent(new CustomEvent('alloflow:pipeline-warn', { detail: { runId: 'round-2', documentEpoch: 4 } }));
      vi.advanceTimersByTime(10 * 60000);
      // Heartbeat from round-2 extended the timer so it has NOT fired yet
      expect(ctrl2.signal.aborted).toBe(false);
      vi.advanceTimersByTime(2 * 60000);
      // After 12 min of silence on round-2, it fires cleanly instead of silently disarming
      expect(ctrl2.signal.aborted).toBe(true);
      expect(setAuto2).toHaveBeenCalledWith(false);
      stopWatch2();
    } finally {
      vi.restoreAllMocks();
      vi.useRealTimers();
    }
  });

  it('verifies Stage 3/3b/4b/7/7b tagging invariants and audit/batch cache guards in source', () => {
    // P0-2: StandardEncoding and default-encoding fonts check drawn codes before WinAnsi rewrite
    expect(INPLACE_SRC).toContain("if (!enc || encStr === '/StandardEncoding')");
    expect(INPLACE_SRC).toContain('const safeStandard = used && Array.from(used).every((c) => c >= 0x20 && c <= 0x7E && c !== 0x27 && c !== 0x60);');
    // P0-3: Positioned OCR draw routes missing glyphs via _drawTextMixed and calls _rtlNumbersFixed
    expect(INPLACE_SRC).toContain('const _drawPositionedRunWord = async (_txt, _c) => {');
    expect(INPLACE_SRC).toContain('const _drawTxt = _fold ? _clean : _rtlNumbersFixed(_clean);');
    expect(INPLACE_SRC).toContain('const _drawWordScaled = async (c) => {');
    // P1-1: 3+-line link merge updates all parentAts indices
    expect(INPLACE_SRC).toContain('for (const _pIdx of q.parentAts) parentTreeNums[_pIdx] = p.linkElemRef;');
    // P1-2: WinAnsi strips C1 control codes 0x7F-0x9F
    expect(INPLACE_SRC).toContain('.replace(/[^\\x20-\\x7E\\xA0-\\xFF\\n\\r\\t]/g, \'\')');
    // P1-7: Detached _offPage/_dropped leaves excluded from PDF/UA-2 outlines and internal Link /SD
    expect(INPLACE_SRC).toContain('!lf._offPage && !lf._dropped && /^H[1-6]$/.test');
    expect(INPLACE_SRC).toContain("if (!lf || !lf.ref || lf._offPage || lf._dropped) continue;");
    expect(INPLACE_SRC).toContain(".filter((r) => r && r.reason !== 'duplicate-of-linked')");
    // P1-8: Indirect /URI and /Contents lookup
    expect(INPLACE_SRC).toContain("const _rawWContents = info.annotDict.get(PDFName.of('Contents'));");
    // P1-9: tryNested checks enclosing container before it.level > 0
    expect(INPLACE_SRC).toContain('const enclosing = it.parentKey ? containers.get(it.parentKey) : null;\n          if (enclosing) {\n            enclosing.kids.push(buildLeaf(it, enclosing.ref));\n          } else if (it.level > 0) {');
    // P2-5/6: Stage 7 object-identity dedup, Stage 7b fail-closed catch, and cell-nested form field count
    expect(INPLACE_SRC).toContain("const fKey = (fRefOrDict && typeof fRefOrDict.objectNumber === 'number') ? ('r' + fRefOrDict.objectNumber) : fDict;");
    expect(INPLACE_SRC).toContain('if (_symName) _fontsWithoutUnicode.push(_symName);');
    expect(INPLACE_SRC).toContain("(typeof _fieldsNestedInCells === 'number' ? _fieldsNestedInCells : 0)");
    // P1-4, P2-3, P2-4: Audit/batch cache guards, _isPdfBase64Payload, skipCache
    expect(AUDIT_BATCH_SRC).toContain('if (_cacheKey && !_auditedViaSlices && !triangulated._baselineAxeFailed && triangulated._scoreIsBlended)');
    expect(AUDIT_BATCH_SRC).toContain('if (_remedKey && result && !result._aiVerificationIncomplete && !result._partialAudit)');
    expect(AUDIT_BATCH_SRC).toContain('const _isPdf = _isPdfBase64Payload(f.base64);');
    expect(AUDIT_BATCH_SRC).toContain('skipCache: true, fileName: fileName');
  });
});
