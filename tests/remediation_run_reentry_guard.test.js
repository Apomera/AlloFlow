import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const root = process.cwd();
const viewSource = readFileSync(resolve(root, 'view_pdf_audit_source.jsx'), 'utf8');
const pipelineSource = readFileSync(resolve(root, 'doc_pipeline_source.jsx'), 'utf8');

function extractPipelineGuardFactory() {
  const start = indexOfOrThrow(pipelineSource, 'var _activeSingleFixPromise = null;', { file: 'doc_pipeline_source.jsx' });
  const end = indexOfOrThrow(pipelineSource, '  }; };', { from: indexOfOrThrow(pipelineSource, 'var _wrapFixAndVerify = function(fn)', { from: start, file: 'doc_pipeline_source.jsx' }), file: 'doc_pipeline_source.jsx' }) + '  }; };'.length;
  const preludeEnd = indexOfOrThrow(pipelineSource, '// BEGIN SHARED DIRECTIONS MARKDOWN', { file: 'doc_pipeline_source.jsx' });
  const prelude = pipelineSource.slice(0, preludeEnd);
  if (!prelude.includes('function _alloW2T(')) throw new Error('Could not locate the pipeline prelude');
  const body = pipelineSource.slice(start, end);
  return new Function('window', 'warnLog', 'addToast', '_bindState', `${prelude}\n${body}\nreturn _wrapFixAndVerify;`);
}

function createGuardHarness(run) {
  const windowLike = { __alloPdfRunGen: 0 };
  const warnings = [];
  const toasts = [];
  const factory = extractPipelineGuardFactory();
  const wrap = factory(
    windowLike,
    (message) => warnings.push(String(message)),
    (message, kind) => toasts.push({ message, kind }),
    () => {},
  );
  return {
    guarded: wrap(run.bind(null, windowLike)),
    windowLike,
    warnings,
    toasts,
  };
}

describe('one-click remediation re-entry guard', () => {
  it('locks the whole UI operation before its first await and always releases in finally', () => {
    const stateIndex = indexOfOrThrow(viewSource, 'const _oneClickRemediationBusyRef = useRef(false);', { file: 'view_pdf_audit_source.jsx' });
    const handlerIndex = indexOfOrThrow(viewSource, 'data-help-key="pdf_audit_view_make_accessible_btn"', { file: 'view_pdf_audit_source.jsx' });
    const claimIndex = indexOfOrThrow(viewSource, '_oneClickRemediationBusyRef.current = true;', { from: handlerIndex, file: 'view_pdf_audit_source.jsx' });
    const firstAwaitIndex = indexOfOrThrow(viewSource, 'await _awaitVisibleAuditRun(_visibleRun, runPdfAccessibilityAudit(', { from: handlerIndex, file: 'view_pdf_audit_source.jsx' });
    const releaseIndex = indexOfOrThrow(viewSource, '_oneClickRemediationBusyRef.current = false;', { from: handlerIndex, file: 'view_pdf_audit_source.jsx' });

    expect(stateIndex).toBeGreaterThan(0);
    expect(viewSource).toContain('disabled={_oneClickOperationBusy || remediationReady === false}');
    expect(viewSource).toContain("aria-busy={_oneClickOperationBusy ? 'true' : undefined}");
    expect(claimIndex).toBeGreaterThan(handlerIndex);
    expect(claimIndex).toBeLessThan(firstAwaitIndex);
    expect(releaseIndex).toBeGreaterThan(firstAwaitIndex);
    expect(viewSource.slice(handlerIndex, releaseIndex)).toContain('try {');
    expect(viewSource).toContain('Keep this window open — duplicate starts are disabled');
  });

  it('rejects a concurrent single-file start without launching its worker', async () => {
    let starts = 0;
    let finishFirst;
    const harness = createGuardHarness((windowLike) => {
      starts += 1;
      windowLike.__alloPdfRunGen += 1;
      return new Promise((resolvePromise) => { finishFirst = resolvePromise; });
    });

    const first = harness.guarded({ base64: 'pdf', auditResult: { score: 0 } });
    await expect(harness.guarded({ base64: 'pdf', auditResult: { score: 0 } })).rejects.toMatchObject({
      name: 'RemediationAlreadyRunningError',
      isAlreadyRunning: true,
    });
    expect(starts).toBe(1);
    expect(harness.warnings.some((line) => line.includes('Concurrent remediation start ignored'))).toBe(true);
    expect(harness.toasts).toHaveLength(1);

    finishFirst('first-result');
    await expect(first).resolves.toBe('first-result');
  });

  it('claims the exported pipeline lock before invoking the worker', async () => {
    let starts = 0;
    let nested;
    let finishFirst;
    let harness;
    harness = createGuardHarness(() => {
      starts += 1;
      if (starts === 1) {
        nested = harness.guarded({ base64: 'nested', auditResult: { score: 0 } });
        return new Promise((resolvePromise) => { finishFirst = resolvePromise; });
      }
      return Promise.resolve('unexpected-second-worker');
    });

    const first = harness.guarded({ base64: 'outer', auditResult: { score: 0 } });
    await expect(nested).rejects.toMatchObject({
      name: 'RemediationAlreadyRunningError',
      isAlreadyRunning: true,
    });
    expect(starts).toBe(1);
    finishFirst('outer-result');
    await expect(first).resolves.toBe('outer-result');
  });

  it('releases a stale lock after watchdog/new-document generation invalidation', async () => {
    let starts = 0;
    const finishes = [];
    const harness = createGuardHarness((windowLike) => {
      starts += 1;
      windowLike.__alloPdfRunGen += 1;
      return new Promise((resolvePromise) => finishes.push(resolvePromise));
    });

    const first = harness.guarded({ base64: 'old', auditResult: { score: 0 } });
    harness.windowLike.__alloPdfRunGen += 1;
    const replacement = harness.guarded({ base64: 'new', auditResult: { score: 0 } });
    expect(starts).toBe(2);
    expect(harness.warnings.some((line) => line.includes('Releasing stale single-file run lock'))).toBe(true);

    finishes[0]('stale-result');
    finishes[1]('replacement-result');
    await expect(first).resolves.toBe('stale-result');
    await expect(replacement).resolves.toBe('replacement-result');
  });

  it('serializes managed runs so shared telemetry cannot be reassigned mid-flight', async () => {
    let starts = 0;
    let finishFirst;
    const harness = createGuardHarness(() => {
      starts += 1;
      if (starts === 1) return new Promise((resolvePromise) => { finishFirst = resolvePromise; });
      return Promise.resolve(`batch-${starts}`);
    });

    const first = harness.guarded({ onProgress: () => {}, batchMode: true });
    await expect(harness.guarded({ onProgress: () => {}, batchMode: true })).rejects.toMatchObject({
      name: 'RemediationAlreadyRunningError',
      isAlreadyRunning: true,
    });
    expect(starts).toBe(1);
    expect(harness.toasts).toHaveLength(0);

    finishFirst('batch-1');
    await expect(first).resolves.toBe('batch-1');
    await expect(harness.guarded({ onProgress: () => {}, batchMode: true })).resolves.toBe('batch-2');
    expect(starts).toBe(2);
    expect(pipelineSource).toContain('var _activeRemediationManaged = false;');
    expect(pipelineSource).toContain('const _fixPromise = fixAndVerifyPdf({');
    expect(pipelineSource).toContain("Promise.resolve(_fixPromise).then(() => null, () => null)");
    expect(pipelineSource).toContain("ALLO_BATCH_REMEDIATION_DRAIN_TIMEOUT");
    expect(pipelineSource).toContain('!_batchHandoffStopped && failedFiles.length > 0');
    expect(pipelineSource).toContain('const _isBatch = _silentMode || !!(batchOverrides && batchOverrides.batchMode === true);');
    expect(pipelineSource).not.toContain('const _isBatch = !!batchOverrides;');
  });

  it('claims the generation before awaiting the document digest and ships the guard in every module copy', () => {
    const fixStart = indexOfOrThrow(pipelineSource, 'const fixAndVerifyPdf = async', { file: 'doc_pipeline_source.jsx' });
    const auditEvidence = indexOfOrThrow(pipelineSource, 'const _auditEvidenceFailed = !_auditResult', { from: fixStart, file: 'doc_pipeline_source.jsx' });
    const auditGuard = indexOfOrThrow(pipelineSource, 'if (_auditEvidenceFailed)', { from: auditEvidence, file: 'doc_pipeline_source.jsx' });
    const generationClaim = indexOfOrThrow(pipelineSource, 'window.__alloPdfRunGen =', { from: fixStart, file: 'doc_pipeline_source.jsx' });
    const digestAwait = indexOfOrThrow(pipelineSource, 'await _documentDigest(_base64)', { from: fixStart, file: 'doc_pipeline_source.jsx' });

    expect(auditEvidence).toBeGreaterThan(fixStart);
    expect(auditGuard).toBeGreaterThan(fixStart);
    expect(pipelineSource.slice(auditEvidence, auditGuard)).toContain('Number(_auditResult.score) < 0');
    expect(pipelineSource.slice(auditGuard, generationClaim)).toContain('BaselineAuditRequiredError');
    expect(auditGuard).toBeLessThan(generationClaim);
    expect(generationClaim).toBeLessThan(digestAwait);
    expect(pipelineSource).toContain('fixAndVerifyPdf: _wrapFixAndVerify(fixAndVerifyPdf)');

    for (const path of [
      'doc_pipeline_module.js',
      'desktop/web-app/public/doc_pipeline_module.js',
    ]) {
      const generated = readFileSync(resolve(root, path), 'utf8');
      expect(generated).toContain('RemediationAlreadyRunningError');
      expect(generated).toContain('Concurrent remediation start ignored');
    }
    for (const path of [
      'view_pdf_audit_module.js',
      'desktop/web-app/public/view_pdf_audit_module.js',
    ]) {
      const generated = readFileSync(resolve(root, path), 'utf8');
      expect(generated).toContain('duplicate starts are disabled');
      expect(generated).toContain('Remediation is already running. This click was ignored');
    }
  });
});
