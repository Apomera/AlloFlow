import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const VIEW_SRC = readFileSync(resolve('remediation_modules/view/05_pdf_audit_view_core.jsx'), 'utf8');
const MODES_SRC = readFileSync(resolve('remediation_modules/view/04_doc_modes_and_diagnostics.jsx'), 'utf8');
const VERA_HTML = readFileSync(resolve('verapdf/verapdf_validator.html'), 'utf8');
const PIPELINE_SRC = readFileSync(resolve('remediation_modules/pipeline/04_reports_and_inplace_tagging.js'), 'utf8');
const HOST_SRC = readFileSync(resolve('AlloFlowANTI.txt'), 'utf8');

const readerStart = MODES_SRC.indexOf('const _READER_APP_CSS =');
const readerEnd = MODES_SRC.indexOf('\nconst DOC_MODES =', readerStart);
const { _wrapAsReaderApp, _READER_APP_JS, _readerSha256Base64 } = new Function(
  MODES_SRC.slice(readerStart, readerEnd) + '; return { _wrapAsReaderApp, _READER_APP_JS, _readerSha256Base64 };'
)();

describe('Wave R11: Exported Reader App CSP, veraPDF bridge, Project Hydration, and Workspace hardening', () => {
  it('computes exact SHA-256 base64 matching node:crypto and authorizes only _READER_APP_JS in CSP meta tags', () => {
    const expectedB64 = createHash('sha256').update(_READER_APP_JS, 'utf8').digest('base64');
    expect(_readerSha256Base64(_READER_APP_JS)).toBe(expectedB64);
    expect(_readerSha256Base64('abc')).toBe(createHash('sha256').update('abc', 'utf8').digest('base64'));
    expect(_readerSha256Base64('日本語 emoji 🌍')).toBe(createHash('sha256').update('日本語 emoji 🌍', 'utf8').digest('base64'));

    const docWithDefaultNone = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\';"><title>Lesson</title></head><body><main><h1>Hello</h1></main></body></html>';
    const wrapped = _wrapAsReaderApp(docWithDefaultNone);
    expect(wrapped).toContain("default-src 'none'");
    expect(wrapped).toContain(`script-src 'sha256-${expectedB64}'`);
    expect(wrapped).toContain('id="allo-reader-script"');
    // Idempotent on second call
    expect(_wrapAsReaderApp(wrapped)).toBe(wrapped);

    // Existing script-src 'none' has 'none' replaced with the exact script hash
    const docWithScriptNone = '<!doctype html><html lang="en"><head><meta content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'" http-equiv="Content-Security-Policy"></head><body><main><h1>Hi</h1></main></body></html>';
    const wrapped2 = _wrapAsReaderApp(docWithScriptNone);
    expect(wrapped2).toContain(`script-src 'sha256-${expectedB64}'`);
    expect(wrapped2).not.toMatch(/script-src[^;]*'none'/);
  });

  it('correlates veraPDF messages by requestId, serializes shared iframe ops, threads profile to remediate, and expires blocked pref', () => {
    // Validator page echoes requestId and threads profile into remediate()
    expect(VERA_HTML).toContain('const reqProfile = (opts && opts.profile === \'ua2\') ? \'ua2\' : \'ua1\';');
    expect(VERA_HTML).toContain('verdict = await validateBytes(cur, reqProfile);');
    expect(VERA_HTML).toContain('const withReqId = (msg) => (requestId ? Object.assign({}, msg, { requestId }) : msg);');
    expect(VERA_HTML).toContain('remediate(bytesCopy, clampedIters, { allowArtifact, preferBytes, lang, profile: reqProfile })');

    // View bridge correlates requestId, serializes iframe _opChain, uses unique manual popup names, and expires blocked pref
    expect(VIEW_SRC).toContain('const _nextVeraReqId = () =>');
    expect(VIEW_SRC).toContain('handle._opChain = next.catch(() => {});');
    expect(VIEW_SRC).toContain('if (d.requestId != null && d.requestId !== _reqId) return;');
    expect(VIEW_SRC).toContain("type: 'verapdf-remediate', requestId: _reqId, bytes: bytes, maxIters: 5, preferBytes: true, lang: langHint, profile: _reqProfile");
    expect(VIEW_SRC).toContain('_VERA_EMBED_BLOCKED_TTL_MS');
    expect(VIEW_SRC).toContain("alloflow_verapdf_embed_blocked_at");
    expect(VIEW_SRC).toContain("closePoll = setInterval(() => { if (!settled && win.closed) finish(false, new Error('validator window closed')); }, 1000);");
  });

  it('round-trips verification/governance fields across saveProjectToFile and _loadProjectFromFileInput without unguarded globals', () => {
    for (const field of [
      'languageReviewRequired',
      'verificationExtraReasons',
      'verificationScope',
      'stylesheetSignoffs',
      'preservationReviewDecisions',
      'activeContent',
      'reviewTriage',
      'documentLanguage',
    ]) {
      expect(HOST_SRC, `saveProjectToFile missing ${field}`).toContain(field + ':');
      expect(VIEW_SRC, `_loadProjectFromFileInput missing ${field}`).toContain(field + ':');
    }
    expect(VIEW_SRC).not.toContain('sourceStructure: window.AlloModules.RemediationReview.normalizeSourceModel(');
    expect(VIEW_SRC).toContain('setAgentActivityLog([]);');
    expect(VIEW_SRC).toContain('setShowTranslationCompare(false);');
    expect(VIEW_SRC).toContain('setShowPlainCompare(false);');
  });

  it('hardens web remediation, comparison iframes, Expert Workbench, preview chrome/listeners, batch folder, dashboard, and diagnostics log', () => {
    // Web remediation sanitized before binding; 4 comparison iframes use opaque sandbox=""
    expect(VIEW_SRC).toContain('fixed = _viewSanitizeMarkupForExport(fixed, _docPipeline);');
    expect((VIEW_SRC.match(/sandbox=""/g) || []).length).toBeGreaterThanOrEqual(4);

    // Expert Workbench participates in busy lock, operation ticket, pending verification, and accessible log
    expect(VIEW_SRC).toContain('|| isAgentRunning;');
    expect(VIEW_SRC).toContain("_beginRemediationOperation('expert-workbench', false, { sourceHtml: _commandSourceHtml })");
    expect(VIEW_SRC).toContain('_commitHtmlPendingVerification(_workbenchTicket, result.html,');
    expect(VIEW_SRC).toContain('aria-live="polite" aria-atomic="false"');

    // Preview iframe fixes: no window.parent calls, CSS hover TOC, bilingual cleanup, guarded listeners + marquee abort
    expect(VIEW_SRC).not.toContain('window.parent.addToast');
    expect(VIEW_SRC).not.toContain('window.parent.__alloflowOnPdfPreviewMutated');
    expect(VIEW_SRC).not.toContain('onmouseover=');
    expect(VIEW_SRC).toContain('#alloflow-toc a:hover');
    expect(VIEW_SRC).toContain("doc.querySelectorAll('.bilingual-row').forEach((row) => row.remove());");
    expect(VIEW_SRC).toContain("data-allo-bilingual-hidden");
    expect(VIEW_SRC).toContain('if (doc.__alloPreviewListenersBound) return;');
    expect(VIEW_SRC).toContain("doc.addEventListener('pointercancel', _rsAbort, true);");

    // Chrome strip covers transient overlays across pipeline + view + host
    for (const src of [PIPELINE_SRC, VIEW_SRC, HOST_SRC]) {
      expect(src).toContain('#alloflow-stats-overlay, #a11y-quick-report, [data-allo-region-marquee], #allo-blocks-live');
    }

    // Desktop folder batch converts sheets/CSV/MD via shared helper & locks _batchActionBusyRef
    expect(VIEW_SRC).toContain('const _alloConvertBatchTextOrSheetPayload = async');
    expect(VIEW_SRC).toContain('convertedBase64 = await _alloConvertBatchTextOrSheetPayload(');

    // Batch dashboard pending status + complete-for-tested-scope + Diagnostics Log count ternary
    expect(VIEW_SRC).toContain("'complete-for-tested-scope'");
    expect(VIEW_SRC).toContain("f.status === 'failed' ? ('❌ ' + esc(f.error || 'Failed')) : ('⏳ ' + esc(f.status || 'pending'))");
    expect(MODES_SRC).toContain("{warnOnly ? rows.length + '/' + all.length : String(rows.length)}");
  });
});
