import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const Review = require(path.join(ROOT, 'remediation_review_helpers.js'));

function loadBuiltModuleIntoVm(filePath, extraGlobals = {}) {
  const code = fs.readFileSync(path.join(ROOT, filePath), 'utf8');
  const win = Object.assign(new EventTarget(), {
    AlloModules: {},
    Event,
    CustomEvent,
    console: { log() {}, warn() {}, error() {} },
    ...extraGlobals,
  });
  win.window = win;
  win.self = win;
  const ctx = vm.createContext({
    window: win,
    self: win,
    Event,
    CustomEvent,
    EventTarget,
    DOMParser,
    XMLSerializer,
    TextEncoder,
    TextDecoder,
    setTimeout,
    clearTimeout,
    console: win.console,
    ...extraGlobals,
  });
  vm.runInContext(code, ctx, { filename: filePath });
  return win;
}

describe('Wave 2: Learner-task selector recommendations & static/interactive loss warnings', () => {
  it('exposes all five canonical learner tasks and falls back safely to read', () => {
    expect(Review.learnerTasks.map((t) => t.id)).toEqual([
      'read', 'fill', 'edit', 'listen', 'print-aligned',
    ]);
    const fallback = Review.evaluateLearnerTask('unknown-task', { accessibleHtml: '<main><h1>Hi</h1><p>Body</p></main>' });
    expect(fallback.taskId).toBe('read');
    expect(fallback.recommendedFormats.map((f) => f.id)).toContain('html');
  });

  it('warns plainly when choosing Fill on a flattened PDF/HTML without active form fields', () => {
    const flattenedDoc = {
      accessibleHtml: '<main><h1>Lab Sheet</h1><p>Name: ________</p><p>Date: ________</p></main>',
      fidelityNotes: [{ kind: 'formFields', msg: 'Original fillable fields became static.' }],
    };
    const plan = Review.evaluateLearnerTask('fill', flattenedDoc, { inputIsPdf: true });
    expect(plan.taskId).toBe('fill');
    expect(plan.recommendedFormats.some((f) => f.id === 'docx' && f.primary)).toBe(true);
    expect(plan.warnings.map((w) => w.code)).toEqual(
      expect.arrayContaining(['fill-no-form-fields', 'fill-form-fields-flattened'])
    );
    const noFieldsWarn = plan.warnings.find((w) => w.code === 'fill-no-form-fields');
    expect(noFieldsWarn.severity).toBe('high');
    expect(noFieldsWarn.message).toMatch(/static\/interactive loss/i);
    expect(plan.staticOrLossFormats.map((f) => f.id)).toEqual(
      expect.arrayContaining(['typeset-pdf', 'epub', 'audio'])
    );
  });

  it('recommends interactive Tagged HTML for Fill when labeled controls exist and omits no-form-fields warning', () => {
    const interactiveDoc = {
      accessibleHtml: '<main><h1>Quiz</h1><form><label for="q1">Answer</label><input id="q1" type="text"></form></main>',
    };
    const plan = Review.evaluateLearnerTask('fill', interactiveDoc, { inputIsPdf: true });
    expect(plan.signals.hasInteractiveHtmlControls).toBe(true);
    expect(plan.signals.interactiveInputCount).toBe(1);
    expect(plan.recommendedFormats[0]).toMatchObject({ id: 'html', primary: true });
    expect(plan.warnings.some((w) => w.code === 'fill-no-form-fields')).toBe(false);
  });

  it('warns on Listen for image-heavy, missing-alt, unverified math, and advises repeat table headers', () => {
    const stemWorksheet = {
      accessibleHtml: '<main><h1>Climate Lab</h1><p>Change from -5 °C to 12 °C (ratio 3/4).</p><img src="chart1.png" alt="Chart 1"><img src="chart2.png" alt=""><img src="chart3.png" alt="Chart 3"><table><tr><th>Site</th><th>Temp</th></tr><tr><td>A</td><td>-5 °C</td></tr></table></main>',
      afterScoreVerified: false,
      candidateRejections: [{ pass: 1, chunkId: '1', phase: 'chunk', reason: 'source-value-changed' }],
    };
    const plan = Review.evaluateLearnerTask('listen', stemWorksheet, { inputIsPdf: true });
    expect(plan.taskId).toBe('listen');
    expect(plan.recommendedFormats.map((f) => f.id)).toEqual(
      expect.arrayContaining(['audio-sr', 'epub-mo', 'daisy'])
    );
    expect(plan.warnings.map((w) => w.code)).toEqual(
      expect.arrayContaining(['listen-image-heavy', 'listen-unverified-math', 'listen-tables-repeat-headers'])
    );
    expect(plan.warnings.find((w) => w.code === 'listen-image-heavy').severity).toBe('high');
    expect(plan.warnings.find((w) => w.code === 'listen-unverified-math').severity).toBe('high');
    expect(JSON.stringify(plan.signals)).not.toContain('Climate Lab');
  });

  it('handles Edit and Print-aligned warnings including Office reflow, active content, and derivatives', () => {
    const officeWithMath = {
      accessibleHtml: '<main><h1>Packet</h1><math><mi>x</mi></math><table><tr><th colspan="2">Data</th></tr></table></main>',
      _translation: { langCode: 'es', html: '<p>Paquete</p>' },
    };
    const editPlan = Review.evaluateLearnerTask('edit', officeWithMath, { inputIsPdf: false });
    expect(editPlan.recommendedFormats[0].id).toBe('docx');
    expect(editPlan.warnings.map((w) => w.code)).toEqual(
      expect.arrayContaining(['edit-math-check', 'edit-complex-tables'])
    );
    expect(editPlan.derivativeNote).toMatch(/separately named derivatives/i);

    const printPlan = Review.evaluateLearnerTask('print-aligned', officeWithMath, {
      inputIsPdf: false,
      hasExecutableActiveContent: true,
      taggedPdfWithheld: true,
    });
    expect(printPlan.warnings.map((w) => w.code)).toEqual(
      expect.arrayContaining(['print-no-original-pdf', 'print-clean-rebuild-reflows', 'print-tagged-pdf-withheld'])
    );
  });

  it('wires the keyboard-accessible learner-task selector into view_pdf_audit_source.jsx while preserving Wave 1 controls', () => {
    const viewSrc = fs.readFileSync(path.join(ROOT, 'view_pdf_audit_source.jsx'), 'utf8');
    expect(viewSrc).toContain('id="allo-learner-task-selector"');
    expect(viewSrc).toContain('aria-label="Choose learner task"');
    expect(viewSrc).toContain('data-learner-task={task.id}');
    expect(viewSrc).toContain('data-learner-task-warnings="true"');
    expect(viewSrc).toContain('data-learner-task-static-loss="true"');
    expect(viewSrc).toContain("event.key === 'ArrowRight'");
    // Wave 1 Track 2 controls remain intact
    expect(viewSrc).toContain('id="allo-braille-omission-warning"');
    expect(viewSrc).toContain('Download -REVIEW.brf anyway');
    expect(viewSrc).toContain('Repeat table row &amp; column headers');
  });
});

describe('Wave 2: Impact-prioritized review queue, explicit actions, and undo', () => {
  it('classifies items into Tier 1 (meaning/forms/OCR), Tier 2 (tables/order/alt), and Tier 3 (cosmetic)', () => {
    expect(Review.classifyImpactTier({ reason: 'source-value-changed' }).tier).toBe(1);
    expect(Review.classifyImpactTier({ reason: 'math-content-changed' }).tier).toBe(1);
    expect(Review.classifyImpactTier({ reason: 'text-shrink' }).tier).toBe(1);
    expect(Review.classifyImpactTier({ reason: 'form-state-changed' }).tier).toBe(1);
    expect(Review.classifyImpactTier({ kind: 'lowOcrConfidence' }).tier).toBe(1);
    expect(Review.classifyImpactTier({ id: 'select-name', description: 'Mislabeled form input' }).tier).toBe(1);

    expect(Review.classifyImpactTier({ reason: 'table-cell-transposition' }).tier).toBe(2);
    expect(Review.classifyImpactTier({ reason: 'source-reading-order-changed' }).tier).toBe(2);
    expect(Review.classifyImpactTier({ reason: 'image-association-changed' }).tier).toBe(2);
    expect(Review.classifyImpactTier({ kind: 'altQuality' }).tier).toBe(2);

    expect(Review.classifyImpactTier({ reason: 'size-growth-unexpected' }).tier).toBe(3);
    expect(Review.classifyImpactTier({ reason: 'text-growth-unexpected' }).tier).toBe(3);
    expect(Review.classifyImpactTier({ id: 'style_color_misuse', description: 'Visual accent metadata' }).tier).toBe(3);
  });

  it('orders reviewItems by learner impact tier while preserving original preservation|<index> keys', () => {
    const input = {
      candidateRejections: [
        { pass: 1, chunkId: '1', phase: 'chunk', reason: 'size-growth-unexpected' },      // index 0 -> Tier 3
        { pass: 1, chunkId: '2', phase: 'chunk', reason: 'table-semantics-changed' },     // index 1 -> Tier 2
        { pass: 1, chunkId: '3', phase: 'chunk', reason: 'source-value-changed' },        // index 2 -> Tier 1
        { pass: 2, chunkId: '4', phase: 'chunk', reason: 'source-reading-order-changed' },// index 3 -> Tier 2
        { pass: 2, chunkId: '5', phase: 'chunk', reason: 'form-state-changed' },          // index 4 -> Tier 1
      ],
    };
    const oldAckKey = 'preservation|2|1|3|chunk|source-value-changed';
    const items = Review.reviewItems(input, { [oldAckKey]: 1788830000000 });
    expect(items.map((i) => i.impactTier)).toEqual([1, 1, 2, 2, 3]);
    expect(items.map((i) => i.reason)).toEqual([
      'source-value-changed',
      'form-state-changed',
      'table-semantics-changed',
      'source-reading-order-changed',
      'size-growth-unexpected',
    ]);
    // Original index in key is preserved for backwards-compatible acknowledgments
    expect(items[0].key).toBe(oldAckKey);
    expect(items[0].reviewed).toBe(true);
    expect(items[4].key).toBe('preservation|0|1|1|chunk|size-growth-unexpected');
  });

  it('supports Keep source, Correct (validated inline note), Mark for specialist, multi-step Undo, and summary counts', () => {
    const input = {
      candidateRejections: [
        { pass: 1, chunkId: '1', phase: 'chunk', reason: 'source-value-changed' },
        { pass: 1, chunkId: '2', phase: 'chunk', reason: 'table-cell-transposition' },
        { pass: 1, chunkId: '3', phase: 'chunk', reason: 'text-growth-unexpected' },
      ],
    };
    const items = Review.reviewItems(input, {});
    const [k1, k2, k3] = items.map((i) => i.key);

    let state = Review.createReviewActionState();
    // Blank correction must fail closed without mutating state
    const badCorrect = Review.applyReviewAction(state, k1, 'correct', { note: '   ' });
    expect(badCorrect.ok).toBe(false);
    expect(badCorrect.error).toMatch(/correction/i);
    expect(Object.keys(badCorrect.state.decisions)).toHaveLength(0);

    // Step 1: Keep source on item 1
    let r = Review.applyReviewAction(state, k1, 'keep-source', { impactTier: 1, at: 1001 });
    expect(r.ok).toBe(true);
    state = r.state;

    // Step 2: Correct item 1 with inline note (overwriting previous keep-source)
    r = Review.applyReviewAction(state, k1, 'correct', { note: 'Restore -5 °C (minus sign dropped)', impactTier: 1, at: 1002 });
    expect(r.ok).toBe(true);
    state = r.state;

    // Step 3: Mark item 2 for specialist
    r = Review.applyReviewAction(state, k2, 'specialist', { note: 'Verify merged row header', impactTier: 2, at: 1003 });
    expect(r.ok).toBe(true);
    state = r.state;

    // Step 4: Keep source on item 3
    r = Review.applyReviewAction(state, k3, 'keep-source', { impactTier: 3, at: 1004 });
    expect(r.ok).toBe(true);
    state = r.state;

    const fullSummary = Review.summarizeReviewQueue(items, state.decisions, {});
    expect(fullSummary).toEqual({
      total: 3,
      pending: 0,
      resolved: 3,
      acknowledged: 0,
      keepSource: 1,
      corrected: 1,
      specialist: 1,
      byTier: { 1: 1, 2: 1, 3: 1 },
      pendingByTier: { 1: 0, 2: 0, 3: 0 },
    });

    // Multi-step Undo walks back cleanly
    let u = Review.undoReviewAction(state);
    expect(u.ok).toBe(true);
    state = u.state;
    expect(state.decisions[k3]).toBeUndefined();

    u = Review.undoReviewAction(state);
    expect(u.ok).toBe(true);
    state = u.state;
    expect(state.decisions[k2]).toBeUndefined();

    u = Review.undoReviewAction(state);
    expect(u.ok).toBe(true);
    state = u.state;
    // Restores prior keep-source on k1
    expect(state.decisions[k1]).toMatchObject({ action: 'keep-source', at: 1001 });

    u = Review.undoReviewAction(state);
    expect(u.ok).toBe(true);
    state = u.state;
    expect(state.decisions[k1]).toBeUndefined();

    // Extra Undo on empty stack is a safe no-op
    const emptyUndo = Review.undoReviewAction(state);
    expect(emptyUndo.ok).toBe(false);
    expect(emptyUndo.undone).toBeNull();

    // Hostile decision payload sanitization
    const sanitized = Review.normalizeReviewDecisions(JSON.parse(JSON.stringify({
      [k1]: { action: 'correct', note: '  Keep -12 m/s  ', at: 2000, impactTier: 1 },
      'evil|key': { action: 'keep-source', note: 'bad', at: 2000 },
      [k2]: { action: 'hacked', note: 'nope', at: 2000 },
    })));
    expect(sanitized).toEqual({
      [k1]: { action: 'correct', note: 'Keep -12 m/s', at: 2000, impactTier: 1 },
    });
  });

  it('renders _PdfPreservationReview in jsdom with impact ordering, Keep source, Correct, Mark for specialist, Undo, and backwards-compatible Acknowledge', async () => {
    const React = require(path.join(ROOT, 'desktop/web-app/node_modules/react'));
    const ReactDOM = require(path.join(ROOT, 'desktop/web-app/node_modules/react-dom/client'));
    const act = typeof React.act === 'function'
      ? React.act
      : require(path.join(ROOT, 'desktop/web-app/node_modules/react-dom/test-utils')).act;
    const prevActEnv = globalThis.IS_REACT_ACT_ENVIRONMENT;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;

    window.React = React;
    window.AlloModules = window.AlloModules || {};
    delete window.AlloModules.PdfAuditView;
    const viewCode = fs.readFileSync(path.join(ROOT, 'view_pdf_audit_module.js'), 'utf8');
    new Function(viewCode)();
    const Component = window.AlloModules.PdfPreservationReview;
    expect(typeof Component).toBe('function');

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = ReactDOM.createRoot(container);

    const committedKeys = [];
    const workbenchDrafts = [];
    const decisionSnapshots = [];
    let currentResult = {
      accessibleHtml: '<!doctype html><html lang="en"><body><main><h1>Scores</h1><p>-5 °C</p></main></body></html>',
      candidateRejectionCount: 3,
      candidateRejections: [
        { pass: 1, chunkId: '1', phase: 'chunk', reason: 'size-growth-unexpected' },
        { pass: 1, chunkId: '2', phase: 'chunk', reason: 'table-cell-transposition', sourceLocation: 'table:1/row:2/cell:2' },
        { pass: 1, chunkId: '3', phase: 'chunk', reason: 'source-value-changed' },
      ],
    };

    const renderHost = () => {
      act(() => {
        root.render(React.createElement(Component, {
          result: currentResult,
          captureToken: () => ({ html: currentResult.accessibleHtml }),
          commitMetadata: (_token, updater) => {
            const next = updater(currentResult);
            Object.keys(next).forEach((k) => {
              if (next[k] !== currentResult[k]) committedKeys.push(k);
            });
            currentResult = next;
            renderHost();
            return true;
          },
          onReviewDecisionsChange: (decisions) => {
            decisionSnapshots.push(decisions);
          },
          onWorkbench: (draft) => { workbenchDrafts.push(draft); },
        }));
      });
    };

    try {
      renderHost();
      const listItems = Array.from(container.querySelectorAll('ol > li'));
      expect(listItems).toHaveLength(3);
      // Ordered Tier 1 -> Tier 2 -> Tier 3
      expect(listItems.map((li) => li.getAttribute('data-impact-tier'))).toEqual(['1', '2', '3']);

      // Backwards-compatible Acknowledge commits ONLY preservationAcknowledgments
      const ackBtn = Array.from(listItems[0].querySelectorAll('button')).find((b) => b.textContent === 'Acknowledge');
      expect(ackBtn).toBeTruthy();
      act(() => { ackBtn.click(); });
      expect(committedKeys).toEqual(['preservationAcknowledgments']);

      // Keep source on item 1
      const keepBtn = listItems[0].querySelector('button[data-review-decision-action="keep-source"]');
      act(() => { keepBtn.click(); });
      expect(container.querySelector('[data-review-impact-summary]').textContent).toContain('Keep source: 1');

      // Correct on item 1 with inline note
      const correctBtn = listItems[0].querySelector('button[data-review-decision-action="correct"]');
      act(() => { correctBtn.click(); });
      const input = listItems[0].querySelector('input[type="text"]');
      expect(input).toBeTruthy();
      // Empty save reports validation message
      const saveBtn = listItems[0].querySelector('button[data-review-decision-action="save-correction"]');
      act(() => { saveBtn.click(); });
      expect(container.querySelector('[data-review-action-feedback]').textContent).toMatch(/Enter a correction/i);

      // Provide a real value via React native input setter
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      act(() => {
        setter.call(input, 'Keep -5 °C exact reading');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      act(() => { saveBtn.click(); });
      expect(container.querySelector('[data-review-impact-summary]').textContent).toContain('Corrected: 1');
      expect(listItems[0].textContent).toContain('Correction: Keep -5 °C exact reading');

      // Prepare Workbench review picks up saved correction note cleanly
      const wbBtn = Array.from(listItems[0].querySelectorAll('button')).find((b) => b.textContent === 'Prepare Workbench review');
      act(() => { wbBtn.click(); });
      expect(workbenchDrafts[0]).toContain('Keep -5 °C exact reading');

      // Mark item 2 for specialist
      const specBtn = listItems[1].querySelector('button[data-review-decision-action="specialist"]');
      act(() => { specBtn.click(); });
      expect(container.querySelector('[data-review-impact-summary]').textContent).toContain('Specialist: 1');

      // Undo reverts specialist mark, then reverts correction back to Keep source
      const undoBtn = container.querySelector('button[data-review-decision-action="undo"]');
      expect(undoBtn.disabled).toBe(false);
      act(() => { undoBtn.click(); });
      expect(container.querySelector('[data-review-impact-summary]').textContent).toContain('Specialist: 0');
      expect(container.querySelector('[data-review-impact-summary]').textContent).toContain('Corrected: 1');

      act(() => { undoBtn.click(); });
      expect(container.querySelector('[data-review-impact-summary]').textContent).toContain('Corrected: 0');
      expect(container.querySelector('[data-review-impact-summary]').textContent).toContain('Keep source: 1');
      expect(decisionSnapshots.length).toBeGreaterThanOrEqual(4);
    } finally {
      act(() => { root.unmount(); });
      container.remove();
      globalThis.IS_REACT_ACT_ENVIRONMENT = prevActEnv;
    }
  });
});

describe('Wave 2: Privacy-safe counts & durations-only stage telemetry', () => {
  let monitorWin;

  beforeEach(() => {
    monitorWin = loadBuiltModuleIntoVm('doc_pipeline_browser_module.js');
  });

  afterEach(() => {
    if (monitorWin && monitorWin.AlloModules && monitorWin.AlloModules.PdfRepairMonitor) {
      monitorWin.AlloModules.PdfRepairMonitor.resetStageTelemetry();
    }
  });

  it('publishes stage telemetry helpers identically on both doc_pipeline_module.js and doc_pipeline_browser_module.js', () => {
    const fullWin = loadBuiltModuleIntoVm('doc_pipeline_module.js');
    for (const w of [fullWin, monitorWin]) {
      const mon = w.AlloModules.PdfRepairMonitor;
      expect(mon.STAGE_TELEMETRY_STAGES).toEqual(['extraction', 'ocr', 'audit', 'repair', 'verification', 'export']);
      expect(typeof mon.createStageTelemetryCollector).toBe('function');
      expect(typeof mon.startStageTelemetry).toBe('function');
      expect(typeof mon.endStageTelemetry).toBe('function');
      expect(typeof mon.recordStageTelemetry).toBe('function');
      expect(typeof mon.getStageTelemetrySnapshot).toBe('function');
      expect(typeof mon.resetStageTelemetry).toBe('function');
      expect(typeof mon.normalizeTelemetryInputType).toBe('function');
    }
  });

  it('records deterministic counts, durations, statuses, retries, and optional peak heap MB across all 6 stages', () => {
    const mon = monitorWin.AlloModules.PdfRepairMonitor;
    let clock = 1000;
    let heap = 42.5;
    const collector = mon.createStageTelemetryCollector({
      now: () => clock,
      sampleHeapMb: () => heap,
    });

    const extTok = collector.startStage('extraction', { inputType: 'application/pdf', pageCount: 6 });
    clock += 145;
    heap = 58.25;
    collector.endStage(extTok, { status: 'completed', calls: 1 });

    const ocrTok = collector.startStage('ocr');
    clock += 820;
    heap = 96.4;
    collector.endStage(ocrTok, { status: 'completed', calls: 6, retries: 1 });

    const auditTok = collector.startStage('audit');
    clock += 410;
    collector.endStage(auditTok, { status: 'completed', calls: 3 });

    const repTok = collector.startStage('repair');
    clock += 1250;
    heap = 112.8;
    collector.endStage(repTok, { status: 'completed', calls: 4, retries: 2 });

    collector.recordStage('verification', { status: 'completed', durationMs: 95, calls: 2, heapMb: 84.1 });
    collector.recordStage('export', { status: 'completed', durationMs: 210, calls: 1, heapMb: 90.0 });
    collector.recordStage('export', { status: 'failed', durationMs: 35, calls: 1 });

    const snap = collector.snapshot();
    expect(snap.version).toBe(1);
    expect(snap.privacyMode).toBe('counts-and-durations-only');
    expect(snap.activeStage).toBeNull();
    expect(snap.inputType).toBe('pdf');
    expect(snap.pageCount).toBe(6);
    expect(snap.totalStagesRun).toBe(7);
    expect(snap.totalDurationMs).toBe(145 + 820 + 410 + 1250 + 95 + 210 + 35);
    expect(snap.totalRetries).toBe(3);
    expect(snap.totalCalls).toBe(1 + 6 + 3 + 4 + 2 + 1 + 1);
    expect(snap.peakHeapMb).toBe(112.8);

    expect(snap.stages.extraction).toMatchObject({ count: 1, completed: 1, totalDurationMs: 145, status: 'completed', peakHeapMb: 58.25 });
    expect(snap.stages.ocr).toMatchObject({ count: 1, completed: 1, retries: 1, calls: 6, totalDurationMs: 820, peakHeapMb: 96.4 });
    expect(snap.stages.audit).toMatchObject({ count: 1, completed: 1, calls: 3, totalDurationMs: 410 });
    expect(snap.stages.repair).toMatchObject({ count: 1, completed: 1, retries: 2, calls: 4, totalDurationMs: 1250, peakHeapMb: 112.8 });
    expect(snap.stages.verification).toMatchObject({ count: 1, completed: 1, calls: 2, totalDurationMs: 95, peakHeapMb: 84.1 });
    expect(snap.stages.export).toMatchObject({ count: 2, completed: 1, failed: 1, minDurationMs: 35, maxDurationMs: 210, totalDurationMs: 245, status: 'failed' });
    expect(snap.history).toHaveLength(7);
  });

  it('guarantees ZERO document text, filenames, or PII ever leak into stage telemetry snapshots', () => {
    const mon = monitorWin.AlloModules.PdfRepairMonitor;
    const collector = mon.createStageTelemetryCollector({
      now: () => 5000,
      sampleHeapMb: () => 64.0,
    });

    const SECRETS = [
      'IEP_Jane_Doe_2026_Confidential.pdf',
      'Jane Doe',
      '123-45-6789',
      'student@district.example',
      'SECRET_STUDENT_PASSAGE_ALPHA',
      'PRIVATE_FIXED_HTML_BETA',
      'LEAKED_ERROR_DETAIL_GAMMA',
    ];

    // Feed hostile / PII-laden fields through direct APIs AND event adapters
    collector.setContext({
      inputType: SECRETS[0],
      fileName: SECRETS[0],
      pageCount: 4,
      text: SECRETS[4],
      email: SECRETS[3],
    });
    collector.recordStage('extraction', {
      status: 'completed',
      durationMs: 88,
      calls: 1,
      fileName: SECRETS[0],
      sourceText: SECRETS[4],
      studentName: SECRETS[1],
      ssn: SECRETS[2],
    });
    collector.recordEvent('alloflow:audit-progress', {
      stage: 'ocr_pages',
      label: 'Scanning ' + SECRETS[0] + ' for ' + SECRETS[1],
      fileName: SECRETS[0],
    });
    collector.recordEvent('alloflow:extraction-complete', {
      fullText: SECRETS[4],
      fileName: SECRETS[0],
      pageCount: 4,
      usedOcr: true,
      ocrPages: 2,
      durationMs: 120,
      ocrDurationMs: 340,
    });
    collector.recordEvent('alloflow:chunk-session-start', {
      totalChunks: 2,
      fileName: SECRETS[0],
    });
    collector.recordEvent('alloflow:chunk-fixed', {
      index: 0,
      originalHtml: '<p>' + SECRETS[4] + '</p>',
      fixedHtml: '<p>' + SECRETS[5] + '</p>',
      wasRetried: true,
    });
    collector.recordEvent('alloflow:chunk-session-complete', { totalChunks: 2 });
    collector.recordEvent('alloflow:batch-file-outcome', {
      fileName: SECRETS[0],
      outcome: 'failed',
      failReason: SECRETS[6] + ' ' + SECRETS[3],
      result: { pageCount: 4, accessibleHtml: '<p>' + SECRETS[5] + '</p>' },
      pipelineStats: { durationMs: 550, retries: 1, apiCalls: 2, visionCalls: 1, sourceMimeType: 'application/pdf' },
    });

    const snap = collector.snapshot();
    const serialized = JSON.stringify(snap);

    for (const secret of SECRETS) {
      expect(serialized).not.toContain(secret);
    }
    expect(snap.inputType).toBe('pdf');
    expect(snap.stages.extraction.count).toBe(2);
    expect(snap.stages.ocr.count).toBe(1);
    expect(snap.stages.repair.count).toBe(2);
    expect(snap.stages.repair.retries).toBe(2);
  });

  it('wires observeProgress listeners to stage telemetry and detaches them cleanly on cleanup', () => {
    const mon = monitorWin.AlloModules.PdfRepairMonitor;
    mon.resetStageTelemetry();
    const stop = mon.observeProgress({
      pdfDocumentSelectionEpochRef: { current: 9 },
      liveChunkSessionOwnerRef: { current: null },
      setLiveChunkStream() {},
      setLiveChunkSessionActive() {},
      setLiveChunkExpanded() {},
      setLiveChunkRejected() {},
      setChunkResumePrompt() {},
      setBoringPalettePrompt() {},
      setExtractionData() {},
      setFidelityResult() {},
      setImageReinsertionReport() {},
      setAutoRestoreSummary() {},
      setFixIssuesList() {},
      setChunkSaveFlash() {},
      pdfTargetScoreRef: { current: 95 },
      setPdfRunHistory() {},
    });

    const emit = (name, detail) => monitorWin.dispatchEvent(new CustomEvent('alloflow:' + name, { detail }));
    emit('extraction-complete', { documentEpoch: 9, pageCount: 3, durationMs: 60, fullText: 'DO_NOT_LEAK_TEXT' });
    emit('chunk-session-start', { documentEpoch: 9, runId: 'r1', runSequence: 1 });
    emit('chunk-fixed', { documentEpoch: 9, runId: 'r1', runSequence: 1, index: 0, originalHtml: '<p>SECRET_HTML</p>' });
    emit('chunk-session-complete', { documentEpoch: 9, runId: 'r1', runSequence: 1, totalChunks: 1 });
    emit('remediation-stage-telemetry', { documentEpoch: 9, stage: 'export', status: 'completed', durationMs: 75, calls: 1, inputType: 'docx' });

    const beforeStop = mon.getStageTelemetrySnapshot();
    expect(beforeStop.stages.extraction.completed).toBe(1);
    expect(beforeStop.stages.repair.completed).toBe(1);
    expect(beforeStop.stages.repair.calls).toBe(1);
    expect(beforeStop.stages.export.completed).toBe(1);
    expect(JSON.stringify(beforeStop)).not.toContain('DO_NOT_LEAK_TEXT');
    expect(JSON.stringify(beforeStop)).not.toContain('SECRET_HTML');

    stop();
    emit('remediation-stage-telemetry', { documentEpoch: 9, stage: 'export', status: 'completed', durationMs: 99, calls: 1 });
    expect(mon.getStageTelemetrySnapshot().stages.export.completed).toBe(1);
  });

  it('wires audit and export stage telemetry hooks in pipeline and view sources', () => {
    const auditPipe = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/02b_core_audit_and_batch.js'), 'utf8');
    const viewCore = fs.readFileSync(path.join(ROOT, 'remediation_modules/view/05_pdf_audit_view_core.jsx'), 'utf8');
    expect(auditPipe).toContain("startStageTelemetry('audit'");
    expect(auditPipe).toContain("startStageTelemetry('export'");
    expect(viewCore).toContain("monitor.recordStageTelemetry('export'");
  });
});
