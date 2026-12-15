// Actual Workbench function bodies with injected transports/auditors; no generated build dependency.
import { afterEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const Review = require('../remediation_review_helpers.js');
const pipeline = fs.readFileSync(path.resolve('doc_pipeline_source.jsx'), 'utf8').replace(/\r\n/g, '\n');
const view = fs.readFileSync(path.resolve('view_pdf_audit_source.jsx'), 'utf8').replace(/\r\n/g, '\n');
function arrow(name) {
  const a = pipeline.indexOf('const ' + name + ' = '), b = pipeline.indexOf('\n  };', a);
  if (a < 0 || b < 0) throw new Error('Missing Workbench function: ' + name);
  return pipeline.slice(a, b + '\n  };'.length);
}
const functions = arrow('runAutonomousRemediation') + '\n' + arrow('processExpertCommand');
const ORIGINAL = '<html lang="en"><body><h1>Worksheet</h1><p>Preserved source content.</p></body></html>';
const RECORD = { chunkId: '1', phase: 'chunk', reason: 'image-reference-changed' };
function engine({ fix, score = () => 80, plan = () => 'malformed local plan' } = {}) {
  const audits = [], calls = [];
  const api = new Function('runAxeAudit', 'callGemini', 'aiFixChunked', `
    const SHARED_SURGICAL_TOOLS = {}, PIPELINE_DEFAULTS = { targetScore: 100 };
    const _usesLocalTextBackend = () => true, _neutralizePromptFence = s => s;
    const _emitLocalRemediationProgress = () => {}, warnLog = () => {};
    const _alloAxeWeightedScore = audit => audit.score;
    const runDeterministicWcagFixes = html => html;
    const _headingOutlineIssue = () => ({ missingH1: false, skip: false });
    ${functions}
    return { runAutonomousRemediation, processExpertCommand };
  `)(async html => { audits.push(html); return { score: score(html, audits.length), totalViolations: 1,
      critical: [], serious: [{ id: 'image-alt', description: 'Repair alternative text', nodes: 1 }], moderate: [] }; },
    vi.fn(async (...args) => plan(...args)),
    vi.fn(async (...args) => { calls.push(args); return fix ? fix(...args, calls.length) : args[0]; }));
  return { ...api, audits, calls };
}
afterEach(() => vi.restoreAllMocks());
describe('Workbench local fallback candidate evidence', () => {
  it('forwards onPassEvidence and retains reasons when the fallback returns unchanged HTML', async () => {
    const deltas = [];
    const h = engine({ fix: async (html, instructions, label, routing, control) => {
      expect(label).toBe('local-agent-fallback'); expect(control.onPassEvidence).toBeTypeOf('function');
      control.onPassEvidence({ candidateRejectionCount: 2, candidateRejections: [RECORD] }); return html;
    } });
    const result = await h.runAutonomousRemediation(ORIGINAL, { onPassEvidence: delta => deltas.push(delta) });
    expect(result.html).toBe(ORIGINAL); expect(h.calls).toHaveLength(1);
    expect(result.candidateRejectionCount).toBe(2);
    expect(result.candidateRejections).toEqual([{ pass: 1, ...RECORD }]);
    expect(deltas).toEqual([{ candidateRejectionCount: 2, candidateRejections: [{ pass: 1, ...RECORD }] }]);
  });
  it('keeps cumulative evidence across two passes when keep-best restores original HTML', async () => {
    const deltas = [];
    const first = ORIGINAL.replace('Worksheet', 'First candidate'), second = ORIGINAL.replace('Worksheet', 'Second candidate');
    const h = engine({ score: html => html === ORIGINAL ? 90 : html === first ? 80 : 70,
      fix: async (html, instructions, label, routing, control, call) => {
        control.onPassEvidence({ candidateRejectionCount: call + 1, candidateRejections: [{ ...RECORD, chunkId: String(call) }] });
        return call === 1 ? first : second;
      } });
    const result = await h.runAutonomousRemediation(ORIGINAL, { maxPasses: 2, onPassEvidence: delta => deltas.push(delta) });
    expect(h.calls).toHaveLength(2); expect(result.html).toBe(ORIGINAL); expect(result.score).toBe(90);
    expect(result.candidateRejectionCount).toBe(5);
    expect(result.candidateRejections).toEqual([{ pass: 1, ...RECORD }, { pass: 2, ...RECORD, chunkId: '2' }]);
    expect(deltas.map(delta => delta.candidateRejectionCount)).toEqual([2, 3]);
    expect(result.log.some(entry => /restoring the best verified version/.test(entry.text))).toBe(true);
  });
  it('caps stored records and both cumulative and callback counts', async () => {
    const deltas = [];
    const h = engine({ fix: async (html, instructions, label, routing, control) => {
      control.onPassEvidence({ candidateRejectionCount: 2000000,
        candidateRejections: Array.from({ length: 120 }, (_, i) => ({ ...RECORD, chunkId: String(i + 1), candidateHtml: 'must not persist' })) });
      return html;
    } });
    const result = await h.runAutonomousRemediation(ORIGINAL, { onPassEvidence: delta => deltas.push(delta) });
    expect(result.candidateRejectionCount).toBe(1000000); expect(result.candidateRejections).toHaveLength(100);
    expect(deltas[0].candidateRejectionCount).toBeLessThanOrEqual(1000000); expect(deltas[0].candidateRejections).toHaveLength(100);
    expect(result.candidateRejections.every(entry => !('candidateHtml' in entry))).toBe(true);
  });
  it('does not let a throwing observer interrupt fallback or erase its evidence', async () => {
    const h = engine({ fix: async (html, instructions, label, routing, control) => {
      control.onPassEvidence({ candidateRejectionCount: 1, candidateRejections: [RECORD] }); return html;
    } });
    const result = await h.runAutonomousRemediation(ORIGINAL, { onPassEvidence: () => { throw new Error('UI observer failed'); } });
    expect(result.html).toBe(ORIGINAL); expect(result.candidateRejectionCount).toBe(1);
    expect(result.candidateRejections).toEqual([{ pass: 1, ...RECORD }]);
  });
  it('retains prior callback evidence if the fallback subsequently throws', async () => {
    const h = engine({ fix: async (html, instructions, label, routing, control) => {
      control.onPassEvidence({ candidateRejectionCount: 1, candidateRejections: [RECORD] }); throw new Error('Transport stopped after a rejected attempt');
    } });
    const result = await h.runAutonomousRemediation(ORIGINAL, {});
    expect(result.html).toBe(ORIGINAL); expect(result.candidateRejectionCount).toBe(1);
  });
  it.each(['auto', 'auto-fix', 'agent'])('%s projects cumulative evidence once and forwards pass deltas', async command => {
    const observed = [];
    const h = engine({ fix: async (html, instructions, label, routing, control) => {
      control.onPassEvidence({ candidateRejectionCount: 1, candidateRejections: [RECORD] });
      control.onPassEvidence({ candidateRejectionCount: 1, candidateRejections: [{ ...RECORD, chunkId: '2' }] }); return html;
    } });
    const result = await h.processExpertCommand(command, ORIGINAL, { onPassEvidence: delta => observed.push(delta) });
    expect(result.type).toBe('agent'); expect(result.html).toBe(ORIGINAL);
    expect(observed).toHaveLength(2); expect(result.candidateRejectionCount).toBe(2); expect(result.candidateRejections).toHaveLength(2);
  });
  it('reports zero rejection evidence for an unchanged fallback with no rejected proposal', async () => {
    const h = engine(); const result = await h.processExpertCommand('auto', ORIGINAL, {});
    expect(result.candidateRejectionCount).toBe(0); expect(result.candidateRejections).toEqual([]);
  });
});
// Execute the real JSX event-handler body; injected services stand in for React and transport.
const workbenchAt = view.indexOf('{/* Expert Workbench — Advanced Remediation Command Bar');
const bodyAt = view.indexOf('onSubmit={async (e) => {', workbenchAt) + 'onSubmit={async (e) => {'.length;
const bodyEnd = view.indexOf('\n                        }}>', bodyAt);
if (workbenchAt < 0 || bodyAt < 24 || bodyEnd < 0) throw new Error('Missing Workbench submit handler');
const viewBody = view.slice(bodyAt, bodyEnd);
// The handler words its toasts through the view's own `__t` (a closure over the host `t` and the
// module's _pdfSafeT): the real pair is cut from the same source and put in scope.
const viewCut = (from, to, after = 0) => {
  const a = view.indexOf(from, after), b = a < 0 ? -1 : view.indexOf(to, a + from.length);
  if (a < 0 || b < 0) throw new Error('view_pdf_audit_source.jsx: anchor not found: ' + (a < 0 ? from : to));
  return view.slice(a, b);
};
const viewAt = view.indexOf('function PdfAuditView(props) {');
if (viewAt < 0 || viewAt > workbenchAt) throw new Error('PdfAuditView not found before the Workbench');
const viewT = viewCut('function _pdfSafeT(tFn, key, english, params) {', '\nfunction ') + '\n' +
  viewCut('const __t = (key, english, params) =>', '\n', viewAt) + '\n';
// 2026-12-14: 311a3ff572 put the handler on a remediation-operation ticket. It begins one, drops a result whose
// ticket is no longer current, and commits changed HTML through _commitHtmlPendingVerification; callback-only
// evidence still goes through _commitAsyncHtmlIfCurrent. The real owner and pending commit are cut from source.
const viewOps = viewCut('function _alloCreateRemediationOperationOwner(options) {', '\n}\n') + '\n}\n' +
  'const _owner = _alloCreateRemediationOperationOwner({ getDocumentEpoch: () => 1, captureHtmlToken: _captureAsyncHtmlToken, isDocumentCurrent: (epoch) => epoch === 1 });\n' +
  'const _beginRemediationOperation = (kind, ownsPdfFixLoading, metadata) => _owner.begin({ ...(metadata || {}), kind: String(kind || "remediation"), ownsPdfFixLoading: ownsPdfFixLoading !== false });\n' +
  'const _remediationOperationIsCurrent = (ticket) => _owner.isCurrent(ticket);\n' +
  'const _completeRemediationOperation = (ticket) => _owner.complete(ticket);\n' +
  viewCut('  const _commitHtmlPendingVerification = (operationTicket, nextHtml, metadata) => {', '\n  };\n', viewAt) + '\n  };\n';
function host(run, { stale = false, reAuditThrows = false } = {}) {
  let current = { accessibleHtml: ORIGINAL, candidateRejectionCount: 3, candidateRejections: [{ pass: 1, ...RECORD }] };
  const initial = current, commits = [], attempted = [];
  const token = { html: ORIGINAL, documentEpoch: 1 };
  const deps = {
    expertCommandInput: 'auto', isAgentRunning: false, pdfFixResult: initial,
    _captureAsyncHtmlToken: () => token,
    setExpertCommandInput: () => {}, setIsAgentRunning: () => {}, setAgentActivityLog: () => {},
    addToast: () => {}, t: () => '',
    processExpertCommand: run,
    _commitAsyncHtmlIfCurrent: (actual, updater) => {
      attempted.push(actual); if (stale || current.accessibleHtml !== actual.html) return false;
      current = updater(current); commits.push(current); return true;
    },
    retireChunkState: () => ({ stale: false }),
    _reauditAndScore: async () => { if (reAuditThrows) throw new Error('Post-commit audit failed'); return { ok: true }; },
    window: { AlloModules: { RemediationReview: Review } },
    console: { info() {}, warn() {}, error() {} },
    _modalHasActiveWork: () => false,
    pdfFixResultRef: { get current() { return current; } },
    // UI resets the pending commit makes after a changed-HTML commit; evidence does not pass through them.
    _viewEnforceVerificationHtmlBinding: (result) => result, _docPipeline: null,
    setLastTaggedValidation: () => {}, setVeraPdfResult: () => {}, setVeraPdfAutoSkipped: () => {}, setVisualQaResult: () => {},
    _selectTaggedArtifact: () => {}, _setLastTaggedDelivery: () => {},
    _reviewedHtmlSnapshotRef: { current: null }, setHumanReviewChecked: () => {}, setEditedSinceReview: () => {},
  };
  const invoke = new Function(...Object.keys(deps), viewT + viewOps + 'return async (e) => {' + viewBody + '\n};')(...Object.values(deps));
  return { run: () => invoke({ preventDefault() {} }), get current() { return current; }, initial, commits, attempted, token };
}
function emitTwo(control) { for (let i = 1; i <= 2; i++) control.onPassEvidence({ candidateRejectionCount: 1, candidateRejections: [{ pass: 1, ...RECORD, chunkId: String(i) }] }); }
describe('Workbench view evidence commits from actual handler source', () => {
  it.each(['unchanged', 'changed'])('merges returned cumulative evidence once for %s HTML', async mode => {
    const h = host(async (cmd, html, controls) => {
      emitTwo(controls); return { html: mode === 'unchanged' ? html : html.replace('Worksheet', 'Improved worksheet'), score: 90,
        candidateRejectionCount: 2, candidateRejections: [{ pass: 1, ...RECORD }, { pass: 1, ...RECORD, chunkId: '2' }] };
    });
    await h.run(); expect(h.commits).toHaveLength(1); expect(h.current.candidateRejectionCount).toBe(5); expect(h.current.candidateRejections).toHaveLength(3);
    expect(h.attempted.every(token => token === h.token)).toBe(true);
  });
  it('commits callback deltas through the ownership guard when the command throws', async () => {
    const h = host(async (cmd, html, controls) => { emitTwo(controls); throw new Error('Command transport failed'); });
    await h.run(); expect(h.commits).toHaveLength(1); expect(h.current.accessibleHtml).toBe(ORIGINAL); expect(h.current.candidateRejectionCount).toBe(5);
    expect(h.attempted).toEqual([h.token]);
  });
  it.each(['unchanged', 'error'])('cannot attach %s command evidence to a stale result', async mode => {
    const h = host(async (cmd, html, controls) => { emitTwo(controls); if (mode === 'error') throw new Error('Failed stale command'); return { html }; }, { stale: true });
    await h.run(); expect(h.commits).toHaveLength(0); expect(h.current).toBe(h.initial);
    expect(h.attempted).toEqual([h.token]);
  });
  it('does not double-count evidence when a post-commit audit throws', async () => {
    const h = host(async (cmd, html, controls) => { emitTwo(controls); return { html: html.replace('Worksheet', 'Improved worksheet'),
      candidateRejectionCount: 2, candidateRejections: [{ pass: 1, ...RECORD }, { pass: 1, ...RECORD, chunkId: '2' }] }; }, { reAuditThrows: true });
    await h.run(); expect(h.commits).toHaveLength(1); expect(h.current.candidateRejectionCount).toBe(5);
    expect(h.attempted).toHaveLength(2);
  });
});

describe('Workbench contrast command, AbortSignal cancellation, tool preservation gate, and memory hygiene', () => {
  it('unwraps { html, fixCount } from fixContrastViolations in processExpertCommand("contrast" / "fix contrast")', async () => {
    const fixedHtml = ORIGINAL.replace('Worksheet', 'High-contrast Worksheet');
    const miniAuditArgs = [];
    const api = new Function('runAxeAudit', 'callGemini', 'aiFixChunked', 'fixContrastViolations', '_miniAuditFix', `
      const SHARED_SURGICAL_TOOLS = {}, PIPELINE_DEFAULTS = { targetScore: 100 };
      const _usesLocalTextBackend = () => false, _neutralizePromptFence = s => s;
      const _dpSafeJsonReviver = undefined;
      const _emitLocalRemediationProgress = () => {}, warnLog = () => {};
      const _alloAxeWeightedScore = audit => audit.score;
      const runDeterministicWcagFixes = html => html;
      const _headingOutlineIssue = () => ({ missingH1: false, skip: false });
      ${functions}
      return { processExpertCommand };
    `)(
      async () => ({ score: 95, totalViolations: 0 }),
      async () => '{}',
      async html => html,
      () => ({ html: fixedHtml, fixCount: 3 }),
      async (before, after) => { miniAuditArgs.push([before, after]); return { verified: true }; },
    );
    for (const cmd of ['contrast', 'fix contrast']) {
      const res = await api.processExpertCommand(cmd, ORIGINAL, {});
      expect(typeof res.html).toBe('string');
      expect(res.html).toBe(fixedHtml);
    }
    expect(miniAuditArgs).toEqual([[ORIGINAL, fixedHtml], [ORIGINAL, fixedHtml]]);
  });

  it('reuses prior audit result inside _miniAuditFix instead of running axe twice on beforeHtml', async () => {
    const auditedHtmls = [];
    const fixedHtml = ORIGINAL.replace('Worksheet', 'Contrast Worksheet');
    const api = new Function('runAxeAudit', 'callGemini', 'aiFixChunked', 'fixContrastViolations', '_diffAxeForMiniAudit', `
      const SHARED_SURGICAL_TOOLS = {}, PIPELINE_DEFAULTS = { targetScore: 100 };
      const _usesLocalTextBackend = () => false, _neutralizePromptFence = s => s;
      const _dpSafeJsonReviver = undefined;
      const _emitLocalRemediationProgress = () => {}, warnLog = () => {};
      const _alloAxeWeightedScore = audit => audit.score;
      const runDeterministicWcagFixes = html => html;
      const _headingOutlineIssue = () => ({ missingH1: false, skip: false });
      ${pipeline.slice(pipeline.indexOf('  var _miniAuditLastAxe = null;'), pipeline.indexOf('  const rebuildTableWithAI = async'))}
      ${functions}
      return { processExpertCommand };
    `)(
      async (h) => { auditedHtmls.push(h); return { score: h === ORIGINAL ? 80 : 95, totalViolations: h === ORIGINAL ? 2 : 0, critical: [], serious: [], moderate: [], minor: [] }; },
      async () => '{}',
      async html => html,
      () => ({ html: fixedHtml, fixCount: 2 }),
      (b, a) => ({ verdict: 'improved', beforeTotal: b.totalViolations, afterTotal: a.totalViolations, resolved: [], introduced: [] }),
    );
    await api.processExpertCommand('audit', ORIGINAL, {});
    await api.processExpertCommand('contrast', ORIGINAL, {});
    // Only 2 total axe runs (audit on ORIGINAL + after-fix on fixedHtml), not 3!
    expect(auditedHtmls).toEqual([ORIGINAL, fixedHtml]);
  });

  it('stops runAutonomousRemediation promptly when options.signal is aborted', async () => {
    const ctrl = new AbortController();
    ctrl.abort();
    const h = engine();
    const res = await h.runAutonomousRemediation(ORIGINAL, { signal: ctrl.signal });
    expect(res.aborted).toBe(true);
    expect(res.html).toBe(ORIGINAL);
    expect(h.audits).toHaveLength(0);
    expect(h.calls).toHaveLength(0);
  });

  it('refuses autonomous surgical tool edits that fail acceptFixedHtmlDetailed and records candidate rejection evidence', async () => {
    const deltas = [];
    const api = new Function('runAxeAudit', 'callGemini', 'aiFixChunked', 'acceptFixedHtmlDetailed', `
      const SHARED_SURGICAL_TOOLS = {
        bad_tool: (html) => html.replace('Preserved source content.', ''),
      };
      const PIPELINE_DEFAULTS = { targetScore: 100 };
      const _usesLocalTextBackend = () => false, _neutralizePromptFence = s => s;
      const _dpSafeJsonReviver = undefined;
      const _emitLocalRemediationProgress = () => {}, warnLog = () => {};
      const _alloAxeWeightedScore = audit => audit.score;
      const runDeterministicWcagFixes = html => html;
      const _headingOutlineIssue = () => ({ missingH1: false, skip: false });
      ${functions}
      return { runAutonomousRemediation };
    `)(
      async () => ({ score: 80, totalViolations: 1, critical: [], serious: [{ id: 'color-contrast', description: 'Fix contrast', nodes: 1 }], moderate: [] }),
      async () => JSON.stringify({ analysis: 'try bad tool', actions: [{ tool: 'bad_tool', params: {}, reason: 'test' }], shouldContinue: false }),
      async html => html,
      () => ({ accepted: false, reason: 'text-shrink', sourceLocation: 'document' }),
    );
    const res = await api.runAutonomousRemediation(ORIGINAL, { maxPasses: 1, onPassEvidence: d => deltas.push(d) });
    expect(res.html).toBe(ORIGINAL);
    expect(res.candidateRejectionCount).toBe(1);
    expect(res.candidateRejections).toEqual([{ pass: 1, chunkId: 'bad_tool', phase: 'agent-tool', reason: 'text-shrink', sourceLocation: 'document' }]);
    expect(deltas).toHaveLength(1);
  });

  it('calls page.cleanup() on pdf.js page loops and enforces byte caps on batch tagged and Stage-7 font caches', () => {
    expect((pipeline.match(/\.cleanup\(\)/g) || []).length).toBeGreaterThanOrEqual(10);
    expect(pipeline).toContain('const _BATCH_TAGGED_CACHE_MAX_BYTES = 64 * 1024 * 1024;');
    expect(pipeline).toContain('const _STAGE7_FONT_CACHE_MAX_BYTES = 32 * 1024 * 1024;');
    expect(pipeline).toContain('const _stage7FontCachePut = (key, val) =>');
  });

  it('_extractWorkbenchHtmlContext surfaces late-document elements and violation snippets past 3000 chars', () => {
    const extractFn = arrow('_extractWorkbenchHtmlContext');
    const fn = new Function('DOMParser', `${extractFn}; return _extractWorkbenchHtmlContext;`)(DOMParser);
    const filler = '<p>' + 'Watershed observation record. '.repeat(140) + '</p>';
    const longHtml = `<html lang="en"><body><h1>Report</h1>${filler}<h2>Late Section</h2><img src="late.png" id="late-img"><table><tr><td>Row A</td><td>42</td></tr></table></body></html>`;
    expect(longHtml.length).toBeGreaterThan(4000);
    const ctx = fn(
      longHtml,
      { serious: [{ id: 'image-alt', nodeDetails: [{ target: ['#late-img'], html: '<img src="late.png" id="late-img">' }] }] },
      { violations: [{ ruleId: 'table_headers_exists', snippet: '<table><tr><td>Row A</td><td>42</td></tr></table>' }] },
      2400,
    );
    expect(ctx.length).toBeLessThanOrEqual(2400);
    expect(ctx).toContain('[FULL-DOCUMENT ELEMENT INDEX]');
    expect(ctx).toContain('img[0]');
    expect(ctx).toContain('table[0]');
    expect(ctx).toContain('[TARGETED VIOLATION SNIPPETS]');
    expect(ctx).toContain('late.png');
  });

  it('runAutonomousRemediation pairs Equal Access on _withSharedAuditFrame and refuses to stop at axe=100 while EA fails', async () => {
    let sharedFrameMounts = 0;
    const prompts = [];
    const fixedHtml = ORIGINAL.replace('<h1>Worksheet</h1>', '<h1>Worksheet</h1><p>Fixed</p>');
    const api = new Function('runAxeAudit', 'runEqualAccessAudit', '_withSharedAuditFrame', 'callGemini', 'aiFixChunked', `
      const SHARED_SURGICAL_TOOLS = {
        fix_ea_issue: (html) => html.replace('<h1>Worksheet</h1>', '<h1>Worksheet</h1><p>Fixed</p>'),
      };
      const PIPELINE_DEFAULTS = { targetScore: 100 };
      const _usesLocalTextBackend = () => false, _neutralizePromptFence = s => s;
      const _dpSafeJsonReviver = undefined;
      const _emitLocalRemediationProgress = () => {}, warnLog = () => {};
      const _alloAxeWeightedScore = audit => audit.score;
      const runDeterministicWcagFixes = html => html;
      const _headingOutlineIssue = () => ({ missingH1: false, skip: false });
      ${arrow('_extractWorkbenchHtmlContext')}
      ${functions}
      return { runAutonomousRemediation };
    `)(
      async () => ({ score: 100, totalViolations: 0, critical: [], serious: [], moderate: [] }),
      async (html) => html === fixedHtml
        ? { score: 100, failViolations: 0, violations: [] }
        : { score: 75, failViolations: 1, violations: [{ ruleId: 'aria_landmark_name_unique', message: 'Duplicate landmark', snippet: '<nav>Menu</nav>' }] },
      async (html, fn) => { sharedFrameMounts++; return await fn(); },
      async (prompt) => {
        prompts.push(prompt);
        return JSON.stringify({ analysis: 'fix EA failure', actions: [{ tool: 'fix_ea_issue', params: {}, reason: 'ea' }], shouldContinue: true });
      },
      async html => html,
    );
    const res = await api.runAutonomousRemediation(ORIGINAL, { maxPasses: 2 });
    expect(sharedFrameMounts).toBeGreaterThanOrEqual(2);
    expect(prompts.length).toBe(1);
    expect(prompts[0]).toContain('EQUAL-ACCESS FAIL: Duplicate landmark (aria_landmark_name_unique)');
    expect(res.html).toBe(fixedHtml);
    expect(res.score).toBe(100);
    expect(res.ea && res.ea.score).toBe(100);
  });
});
