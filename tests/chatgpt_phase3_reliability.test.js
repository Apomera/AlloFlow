// ChatGPT-review Phase 3 (2026-07-10) — cancellation, finalization honesty, telemetry identity,
// resource budgets, and the security pass. Goldens + pins.
//
// #3  — targeted cancellation: gate queue entries carry the run's abort signal (captured at
//   ENQUEUE); aborted waiters are dropped, never started under the NEXT run's signal. The slot is
//   held until the UNDERLYING transport settles (a timed-out fetch is still on the wire — early
//   release let true concurrency exceed the cap mid-storm). Aborted runs neither retry nor feed
//   the breaker.
// #6  — auto-continue rounds mutate accessibleHtml AFTER fixAndVerifyPdf measured fidelity; the
//   panel could keep reading "100% preserved" over a round that dropped text. A pure pipeline
//   helper re-measures coverage/placement per accepted round; the host merges the fields.
// #15 — per-run identity (history rows collapsed distinct runs of the same file), honest outcome
//   (success was HARD-CODED even when verifiers never completed), and honest counters (the old
//   `retries` incremented on TERMINAL failure, not on retries).
// #12 — batch intake budgets BEFORE any FileReader runs + sequential reads + byte-budgeted cache
//   eviction (200 entries of image-heavy HTML was still unbounded in bytes).
// #13 — ZIP export: collision-safe entry names + manifest + re-entry lock.
// #16 — audit-frame neutralization (frames are same-origin BY DESIGN), EA engine pinned, rawhtml
//   sanitizer FAILS CLOSED on execution-shaped content when DOMPurify is unavailable.
// #17 — OOXML decompression budgets on DECLARED sizes, before anything inflates.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const dp = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');
const view = readFileSync(resolve(process.cwd(), 'view_pdf_audit_source.jsx'), 'utf8');
const anti = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8') /* extracted-sources appended 2026-07-20 */ + ['misc_handlers_source.jsx','view_export_preview_source.jsx','udl_chat_source.jsx'].map(f => readFileSync(resolve(process.cwd(), f), 'utf8')).join('\n');

// ── shared: the GeminiGate closure harness (same slice as gemini_pacing_stagger) ──
const _gs = indexOfOrThrow(dp, 'var _GEMINI_MAX_CONCURRENT = 3;');
const _ge = indexOfOrThrow(dp, 'var _pulsePipelineWatchdog');
const gateBlock = dp.slice(_gs, _ge);
function makeGate() {
  const timers = [];
  const fakeSetTimeout = (fn) => { const id = timers.length + 1; timers.push({ id, fn }); return id; };
  const fakeClearTimeout = (id) => { const i = timers.findIndex((t) => t.id === id); if (i >= 0) timers.splice(i, 1); };
  const factory = new Function(
    'warnLog', '_pipelineStats', '_pipeLog', 'setTimeout', 'clearTimeout', 'Date', '_usesLocalTextBackend',
    gateBlock +
    '\nreturn { acquire: _acquireGeminiSlot, release: _releaseGeminiSlot, gate: _geminiGate,' +
    ' state: function(){ return { inFlight: _geminiInFlight, waiters: _geminiWaiters.length }; } };'
  );
  return { api: factory(() => {}, {}, () => {}, fakeSetTimeout, fakeClearTimeout, { now: () => 1000 }, () => false) };
}
const _flush = async (n) => { for (let i = 0; i < (n || 6); i++) await Promise.resolve(); };

describe('#3 — aborted waiters never start', () => {
  it('BEHAVIORAL: a signal aborted at enqueue rejects immediately with an AbortError shape', async () => {
    const g = makeGate();
    let err = null;
    await g.api.acquire({ aborted: true }, 'callGemini').catch((e) => { err = e; });
    expect(err).not.toBeNull();
    expect(err.isAbort).toBe(true);
    expect(err.name).toBe('AbortError');
    expect(g.api.state().inFlight).toBe(0);
  });
  it('BEHAVIORAL: a waiter whose signal aborts while QUEUED is pruned at the next pump — the next live waiter starts instead', async () => {
    const g = makeGate();
    // fill the default cap of 3
    for (let i = 0; i < 3; i++) g.api.acquire();
    const s4 = { aborted: false };
    let s4Err = null, s5Started = false;
    g.api.acquire(s4, 'file-A call').catch((e) => { s4Err = e; });
    g.api.acquire({ aborted: false }, 'file-B call').then(() => { s5Started = true; });
    expect(g.api.state().waiters).toBe(2);
    s4.aborted = true;          // file A's run dies while its call is still queued
    g.api.release();            // a slot frees → pump prunes s4, starts s5
    await _flush();
    expect(s4Err).not.toBeNull();
    expect(s4Err.isAbort).toBe(true);
    expect(s5Started).toBe(true);
    expect(g.api.state().waiters).toBe(0);
    expect(g.api.state().inFlight).toBe(3);
  });
  it('BEHAVIORAL: the {result, slotUntil} pair holds the slot after the result settles (timed-out transport keeps its slot)', async () => {
    const g = makeGate();
    let releaseHold;
    const hold = new Promise((r) => { releaseHold = r; });
    const result = await g.api.gate(() => ({ result: Promise.resolve('raced-out'), slotUntil: hold }), null, 'x');
    await _flush();
    expect(result).toBe('raced-out');
    expect(g.api.state().inFlight).toBe(1); // result settled, slot STILL held — the transport is on the wire
    releaseHold();
    await _flush();
    expect(g.api.state().inFlight).toBe(0);
  });
  it('wiring: the signal is captured at ENQUEUE, aborts short-circuit the retry ladder, and the slot rides the underlying call', () => {
    expect(dp).toContain("var _gateSignal = explicitSignal || ((typeof window !== 'undefined' && window.__alloPdfAbortSignal) ? window.__alloPdfAbortSignal : null);");
    expect(dp).toContain("if ((err && (err.isAbort || err.name === 'AbortError')) || (_gateSignal && _gateSignal.aborted)) {");
    expect(dp).toContain('return { result: _raced, slotUntil: _slotUntil };');
    expect(dp).toMatch(/var (\w+) = _geminiWaiters\.shift\(\);[\s\S]{0,160}?\1\.resolve\(\);/);
    expect(dp).toContain('_pruneAbortedWaiters();');
  });
});

// ── #6: the recompute helper, extracted with its real normalizer + htmlToPlainText ──
const _fs = indexOfOrThrow(dp, 'const htmlToPlainText = (html) => {');
const _fe = indexOfOrThrow(dp, '// acceptFixedHtmlDetailed: strict guard', { from: _fs });
const { _recomputeContentFidelity } = new Function(dp.slice(_fs, _fe) + '\nreturn { _recomputeContentFidelity };')();

describe('#6 — content fidelity is re-measured after html mutations', () => {
  const SRC = 'The quick brown fox jumps over the lazy dog and the cow looks on. '.repeat(12).trim();
  const HALF = SRC.slice(0, Math.floor(SRC.length / 2));
  const REST = SRC.slice(Math.floor(SRC.length / 2));
  it('BEHAVIORAL: full coverage → 100, no warnings', () => {
    const r = _recomputeContentFidelity(SRC, '<article><p>' + SRC + '</p></article>');
    expect(r.integrityCoverage).toBe(100);
    expect(r.coverageWarning).toBeNull();
    expect(r.placementWarn).toBeNull();
  });
  it('BEHAVIORAL: a round that DROPS half the text is caught (coverage + missing warning)', () => {
    const r = _recomputeContentFidelity(SRC, '<p>' + HALF + '</p>');
    expect(r.integrityCoverage).toBeLessThan(97);
    expect(r.coverageWarning).toMatch(/may be missing/);
  });
  it('BEHAVIORAL: content routed to the preserved box reads as PLACEMENT, not loss', () => {
    const html = '<p>' + HALF + '</p><section data-source-preserved-block="true">' +
      '<div data-source-restored="true">' + REST + '</div><div data-source-restored="true">extra</div></section>';
    const r = _recomputeContentFidelity(SRC, html);
    expect(r.coverageWarning).toBeNull();      // present-anywhere refinement: the text IS there
    expect(r.orphanCount).toBe(2);
    expect(r.placementWarn).toMatch(/reading order needs review/);
  });
  it('BEHAVIORAL: no text-layer ground truth → null (caller keeps prior fields)', () => {
    expect(_recomputeContentFidelity('', '<p>x</p>')).toBeNull();
    expect(_recomputeContentFidelity(null, '<p>x</p>')).toBeNull();
  });
  it('wiring: exported, aliased into the primary pass, and merged per accepted auto-continue round', () => {
    expect(dp).toContain('recomputeContentFidelity: _wrap(_recomputeContentFidelity),');
    expect(dp).toContain('const _normIntegrity = _alloNormForCoverage;');
    // #6-full (2026-07-16): the per-round recompute + merge moved into the canonical reducer;
    // the host merges every accepted round through it.
    expect(dp).toContain("_roundFid = _recomputeContentFidelity(cur.sourceText || round.sourceText || '', html, cur);");
    expect(dp).toContain('integrityCoverage: _nextIntegrityCoverage,');
    expect(anti).toContain('_mergedRound = await _finalizeRound(cur, {');
    // The accepted round is still one exact-HTML-bound snapshot: the reducer binds fidelity +
    // binding into the same assign, and the host routes that snapshot into rendered state.
    expect(dp).toMatch(/verificationHtmlBinding: _verificationHtmlBinding,[\s\S]{0,500}?integrityCoverage: _nextIntegrityCoverage,/);
    expect(anti).toMatch(/!attachVerificationHtmlProof\(cur, result\.html\)[\s\S]{0,500}?const snapshot = cur;[\s\S]{0,800}?setPdfFixResult\(snapshot\);/);
  });
});

describe('#15 — run identity + honest outcome + honest counters', () => {
  it('every fix run gets a runId; the success outcome states EVIDENCE, not hope', () => {
    expect(dp).toContain("const _runId = 'run-' + _startTime.toString(36)");
    expect(dp).toContain('const _remediationOutcome = _alloRemediationOutcome({');
    expect(dp).toContain('outcome: _remediationOutcome.state,');
    expect(dp).not.toMatch(/outcome: 'success',\n/); // the hard-coded literal is gone
  });
  it('the counters finally measure what their names say', () => {
    // Counters follow the owning run, so a late call cannot contaminate a newer run's totals.
    expect(dp).toContain('var _callStats = (owner && owner.stats) || _pipelineStats;');
    // Empty responses and thrown terminal failures are recorded for both text and Vision calls.
    expect((dp.match(/_callStats\.terminalFailures = \(_callStats\.terminalFailures \|\| 0\) \+ 1;/g) || []).length).toBe(4);
    // Abort is cancellation rather than a terminal transport failure.
    expect((dp.match(/if \(!_abortedCall\) _callStats\.terminalFailures = \(_callStats\.terminalFailures \|\| 0\) \+ 1;/g) || []).length).toBe(2);
    // Real retry attempts are counted where they happen (throttle ladder + generic single retry).
    expect((dp.match(/_callStats\.retries\+\+; _callStats\.transportRetries = \(_callStats\.transportRetries \|\| 0\) \+ 1;/g) || []).length).toBe(2);
    expect(dp).toContain('if (n > 0) _callStats.recoveredRetries = (_callStats.recoveredRetries || 0) + 1;');
    expect(dp).not.toContain('_pipelineStats.retries++');
    expect(dp).toContain('authThrottles: _pipelineStats.authThrottles || 0,'); // surfaced at last
  });
  it('history rows dedupe on RUN IDENTITY when present (filename+baseline collapsed distinct runs)', () => {
    expect(anti).toContain('const _historyRunId = cur.runId || (cur.pipelineStats && cur.pipelineStats.runId) || null;');
    expect(anti).toContain("const key = _historyRunId ? ('run:' + _historyRunId + ':' + _historyStateKey) : _historyStateKey;");
    expect(anti).toContain('runId: _historyRunId,');
    expect(anti).toContain('const _sameRun = last && ((row.runId && last.runId) ? last.runId === row.runId');
    expect(anti).toContain('recoveredRetries: (_ps && _ps.recoveredRetries != null) ? _ps.recoveredRetries : null,');
  });
});

// ── #12: intake preflight, extracted from the view with a toast collector ──
const _ps2 = indexOfOrThrow(view, 'const _BATCH_MAX_FILES = 60;', { file: 'view_pdf_audit_source.jsx' });
const _maxFilesEnd = indexOfOrThrow(view, '\n', { from: indexOfOrThrow(view, 'const _BATCH_BROWSER_MAX_FILE_BYTES', { from: _ps2, file: 'view_pdf_audit_source.jsx' }), file: 'view_pdf_audit_source.jsx' }) + 1;
const _budgetStart = indexOfOrThrow(view, 'const _BATCH_MAX_FILE_BYTES', { from: _maxFilesEnd });
const _pe2 = indexOfOrThrow(view, '// One file', { from: _budgetStart });
// The preflight words its toasts through the view's own `__t` (a closure over the host `t` and the
// module's _pdfSafeT): the real pair is cut from the same source and put in scope.
const _viewCut = (from, to, after = 0) => {
  const a = indexOfOrThrow(view, from, { from: after, file: 'view_pdf_audit_source.jsx' });
  const b = indexOfOrThrow(view, to, { from: a + from.length, file: 'view_pdf_audit_source.jsx' });
  return view.slice(a, b);
};
const _viewAt = view.indexOf('function PdfAuditView(props) {');
if (_viewAt < 0 || _viewAt > _ps2) throw new Error('view_pdf_audit_source.jsx: PdfAuditView not found before the batch budgets');
const _viewTSource = _viewCut('function _pdfSafeT(tFn, key, english, params) {', '\nfunction ') + '\n' +
  _viewCut('const __t = (key, english, params) =>', '\n', _viewAt) + '\n';
const _preflightSource = _viewTSource + view.slice(_ps2, _maxFilesEnd) + view.slice(_budgetStart, _pe2);
// The host `t` when no string is registered for a key (AlloFlowANTI.txt `const t = useCallback(`):
// the string fallback if one was passed, otherwise undefined.
const _hostTMiss = (key, paramsOrFallback) => (!key ? '' : typeof paramsOrFallback === 'string' ? paramsOrFallback : undefined);
function makePreflight(deviceMemory) {
  const toasts = [];
  const prepare = new Function('addToast', 'navigator', 't', _preflightSource + '\nreturn _alloBatchPreflight;')(
    (m) => toasts.push(String(m)),
    { deviceMemory },
    _hostTMiss,
  );
  const fn = (files, existing, desktop) => {
    const budget = prepare(existing, desktop);
    const accepted = files.filter(file => budget.fits(file) && budget.admit(file, 'YQ=='));
    budget.report();
    return accepted;
  };
  return { fn, toasts };
}
const _mb = (n) => n * 1024 * 1024;

describe('#12 — batch intake budgets run BEFORE any read', () => {
  it('BEHAVIORAL: the 61st file is rejected with a visible explanation', () => {
    const { fn, toasts } = makePreflight();
    const files = Array.from({ length: 61 }, (_, i) => ({ name: 'f' + i + '.pdf', size: 1024 }));
    const accepted = fn(files, []);
    expect(accepted.length).toBe(60);
    expect(toasts.join(' ')).toMatch(/60 files/);
  });
  it('BEHAVIORAL: a file over the per-file cap never reaches a FileReader', () => {
    const { fn, toasts } = makePreflight();
    const accepted = fn([{ name: 'huge.pdf', size: _mb(201) }, { name: 'ok.pdf', size: _mb(1) }], []);
    expect(accepted.map((f) => f.name)).toEqual(['ok.pdf']);
    expect(toasts.join(' ')).toMatch(/per-file limit/);
  });
  it('reserves browser slots only for files the reader accepts, without lowering desktop limits', () => {
    const { fn, toasts } = makePreflight(8);
    const files = [50, 50.01, 64].map(n => ({ name: n + '.pdf', size: _mb(n) }));
    expect(fn(files, []).map(f => f.name)).toEqual(['50.pdf']);
    expect(toasts.join(' ')).toContain('50 MB');
    expect(fn(files.slice(1), [], true)).toHaveLength(2);
    expect(makePreflight(4).fn(files, [])).toEqual([]);
  });
  it('BEHAVIORAL: the aggregate budget counts the EXISTING queue too', () => {
    const { fn, toasts } = makePreflight();
    const queue = [{ fileSize: _mb(250) }];
    const accepted = fn([{ name: 'a.pdf', size: _mb(40) }, { name: 'b.pdf', size: _mb(40) }], queue);
    expect(accepted.length).toBe(1); // 250 + 40 = 290 ok; +40 more would cross 300
    expect(toasts.join(' ')).toMatch(/memory budget/);
  });
  it('reclaims failed browser reads and desktop reads in the actual intake loops', async () => {
    const read = [], queued = [], notices = [];
    const makeFile = (name, size) => ({ path: name, name, size: _mb(size), sizeBytes: _mb(size) });
    const files = [makeFile('locked.pdf', 50), makeFile('a.pdf', 50), makeFile('b.pdf', 50)];
    class Reader {
      readAsDataURL(file) {
        read.push(file.name);
        if (file === files[0]) throw new Error('locked');
        this.result = 'data:application/pdf;base64,JVBERg==';
        this.onload();
      }
    }
    const remediation = {
      selectFolder: async () => ({ files: [...files, makeFile('grew.pdf', 2), makeFile('c.pdf', 20)] }),
      readFileBase64: async name => {
        read.push(name);
        if (name === 'locked.pdf') throw new Error('locked');
        return { base64: 'JVBERg==', sizeBytes: name === 'grew.pdf' ? _mb(65) : 4 };
      }
    };
    const args = {
      t: _hostTMiss, navigator: { deviceMemory: 8 }, addToast: m => notices.push(m),
      useRef: current => ({ current }), useEffect: () => {}, useState: v => [v, () => {}],
      pdfBatchQueue: [], pdfAuditLoading: false, _modalHasActiveWork: () => false,
      _viewIsRemediationImage: () => false, _viewRemediationMimeType: () => 'application/pdf',
      FileReader: Reader, window: { alloAPI: { remediation } }, _requireRemediationReady: () => true,
      setPdfBatchQueue: fn => queued.push(typeof fn === 'function' ? fn([]) : fn),
      runPdfBatchRemediation: ({ resumeQueue }) => expect(resumeQueue).toBe(queued[1]),
    };
    const source = view.slice(_ps2, indexOfOrThrow(view, '// M24', { from: _pe2 }));
    const actions = new Function(...Object.keys(args), _viewTSource + source +
      '\nreturn { pick: _alloEnqueueBatchFilesOwned, folder: _alloLoadDesktopFolder };')(...Object.values(args));
    expect(await actions.pick([makeFile('oversized.pdf', 60), ...files])).toBe(2);
    expect(read).toEqual(['locked.pdf', 'a.pdf', 'b.pdf']);
    expect(queued[0].map(f => f.fileName)).toEqual(['a.pdf', 'b.pdf']);
    await actions.folder();
    expect(queued[1].map(f => f.fileName)).toEqual(['a.pdf', 'b.pdf', 'c.pdf']);
    expect(notices.join(' ')).toMatch(/50 MB.*64 MB/);
    expect(notices.join(' ')).toContain('1 file(s) could not be read');
  });
  it('wiring: reads are SEQUENTIAL and the cache eviction is byte-budgeted', () => {
    expect(view).toMatch(/for \(const file of files\) \{[\s\S]{0,300}?await _alloReadBatchFileOwned\(file, session\);/);
    expect(dp).toContain('const _PDF_CACHE_MAX_BYTES = 150 * 1024 * 1024;');
    expect(dp).toContain('while (i < survivors.length && (survivors.length - i > _PDF_CACHE_MAX_ENTRIES || _totalBytes > _PDF_CACHE_MAX_BYTES))');
  });
});

describe('#13 — ZIP export: collision-safe names + ownership lock', () => {
  it('names are claimed once per file; collisions get a numeric suffix; the manifest records the mapping', () => {
    expect(dp).toContain("_zipNameFor.set(f.id, n === 1 ? base : base + '-' + n);");
    expect(dp).toContain('zipName: _zipNameFor.get(f.id) || null,');
    expect(dp).not.toMatch(/const safeName = f\.fileName\.replace\(\/\\\.\(pdf\|docx\|pptx\)\$\/i/); // per-loop re-sanitization is gone
  });
  it('a second click cannot start a duplicate export while one is running', () => {
    expect(dp).toContain('let _batchZipRunning = false;');
    expect(dp).toContain('if (_batchZipRunning) {');
    expect(dp).toContain('} finally { _batchZipRunning = false; } // #13: release the export lock on EVERY exit');
  });
});

// ── #16: neutralizer (node exercises the DOMParser-unavailable fallback) + fail-closed sanitizer ──
const _ns = indexOfOrThrow(dp, 'const _neutralizeForAuditFrame = (html) => {');
const _ne = indexOfOrThrow(dp, '// ── axe-core Accessibility Checker', { from: _ns });
const _neutralize = new Function(dp.slice(_ns, _ne) + '\nreturn _neutralizeForAuditFrame;')();
const _ss = indexOfOrThrow(dp, 'const _RAWHTML_PURIFY_CFG = {');
const _se = indexOfOrThrow(dp, '// Best-effort warm-up at module init', { from: _ss });
const _sanitize = new Function('_ensureDOMPurify', dp.slice(_ss, _se) + '\nreturn _sanitizeRawHtmlBlock;')(() => Promise.resolve(null));

describe('#16 — audit-frame neutralization + pinned engines + fail-closed sanitizer', () => {
  it('BEHAVIORAL (fallback path): paired AND unclosed <script> tags are removed', () => {
    expect(_neutralize('<script>evil()</script><p>keep</p>')).not.toMatch(/<script/i);
    expect(_neutralize('<script src="https://x/y.js"><p>keep</p>')).not.toMatch(/<script/i);
    expect(_neutralize('<p>keep</p>')).toContain('keep');
  });
  it('the DOMParser path disarms handlers, schemes, nested frames, meta-refresh, and blocks external loads via CSP', () => {
    expect(dp).toContain("if (/^on/i.test(n)) { try { el.setAttribute('data-allo-neutralized-' + n, attr.value); } catch (_) {} el.removeAttribute(n); }");
    // Scheme test now runs on the value with control/space characters stripped, and also
    // blocks scriptable data: types (widened beyond data:text/html in fec534c0da).
    expect(dp).toContain("const compactVal = String(attr.value || '').replace(/[\\u0000-\\u0020]+/g, '');");
    expect(dp).toContain("/^(?:javascript:|vbscript:|data:(?:text\\/html|image\\/svg\\+xml|application\\/xhtml\\+xml|application\\/javascript|text\\/javascript))/i.test(compactVal)) el.setAttribute(n, 'about:blank#neutralized');");
    expect(dp).toContain("if (tag === 'iframe' || tag === 'frame' || tag === 'embed' || tag === 'object') {");
    expect(dp).toContain("default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; font-src data:;");
    expect(dp).toContain('const _safeHtml = _neutralizeForAuditFrame(htmlContent);');
    expect(dp).toContain('iframeDoc.write(_safeHtml);');
    expect(dp).toContain('const _safeHtml = _sharedFrame ? _sharedFrame.safeHtml : _neutralizeForAuditFrame(htmlContent);');
    expect(dp).toContain('doc.write(_safeHtml); doc.close();');
    expect(dp).toContain('const safeHtml = _neutralizeForAuditFrame(htmlContent);');
    expect(dp).toContain('doc.write(safeHtml);');
    expect(dp).not.toMatch(/(?:doc|iframeDoc)\.write\(htmlContent\)/);
  });
  it('the Equal Access engine and its cache namespace are PINNED', () => {
    expect(dp).toContain('https://cdn.jsdelivr.net/npm/accessibility-checker-engine@3.1.83/ace.js');
    expect(dp).not.toContain('accessibility-checker-engine@3/ace.js');
    const version = dp.match(/const _PIPELINE_PROMPT_VERSION = '(\d{8}-\d+)';/);
    expect(version, 'cache identity must stay explicitly versioned').not.toBeNull();
    expect(Number(version[1].slice(0, 8))).toBeGreaterThanOrEqual(20260802);
    expect(dp).toContain('pdf_audit_${_PIPELINE_PROMPT_VERSION}_${_cacheBackendId()}');
    expect(dp).toContain('pdf_remed_${_PIPELINE_PROMPT_VERSION}_${_cacheBackendId()}');
    expect(dp).toContain('filesRec.promptVersion !== _PIPELINE_PROMPT_VERSION');
  });
  it('BEHAVIORAL: without DOMPurify, execution-shaped rawhtml is WITHHELD, benign rawhtml still sanitizes', () => {
    expect(_sanitize('<script>alert(1)</script><p>hi</p>')).toContain('data-allo-rawhtml-withheld');
    expect(_sanitize('<p onclick="x()">hi</p>')).toContain('data-allo-rawhtml-withheld');
    expect(_sanitize('<a href="javascript:x()">y</a>')).toContain('data-allo-rawhtml-withheld');
    const benign = _sanitize('<p>plain content</p><style>p{color:red}</style><input value="q">');
    expect(benign).toContain('plain content');
    expect(benign).not.toContain('data-allo-rawhtml-withheld');
    expect(benign).not.toMatch(/<style|<input/i);
  });
});

// ── #17: the archive guard, driven with fake central directories ──
const _os = indexOfOrThrow(dp, 'const _OOXML_MAX_ENTRIES =');
const _oe = indexOfOrThrow(dp, 'const _officeMediaFromPart', { from: _os });
const { _ooxmlGuardArchive } = new Function(dp.slice(_os, _oe) + '\nreturn { _ooxmlGuardArchive };')();
const fakeZip = (entries) => ({ forEach: (cb) => entries.forEach((e, i) => cb('part' + i, { _data: { uncompressedSize: e } })) });
const expectArchiveLimit = (fn, message) => {
  let error = null;
  try { fn(); } catch (e) { error = e; }
  expect(error).toBeTruthy();
  expect(error && error.isArchiveLimit).toBe(true);
  expect(String(error && error.message)).toMatch(message);
};

describe('#17 — OOXML decompression budgets on DECLARED sizes', () => {
  it('BEHAVIORAL: a normal document passes', () => {
    expect(() => _ooxmlGuardArchive(fakeZip([_mb(1), _mb(4), 50_000]), _mb(2), 'Word')).not.toThrow();
  });
  it('BEHAVIORAL: entry-count, single-entry, total, and ratio bombs all throw TYPED errors', () => {
    const many = fakeZip(Array.from({ length: 9000 }, () => 10));
    expectArchiveLimit(() => _ooxmlGuardArchive(many, _mb(1), 'Word'), /internal files/);
    expectArchiveLimit(() => _ooxmlGuardArchive(fakeZip([_mb(400)]), _mb(2), 'Word'), /single internal file/);
    expectArchiveLimit(() => _ooxmlGuardArchive(fakeZip(Array.from({ length: 5 }, () => _mb(60))), _mb(100), 'PowerPoint'), /in total/);
    expectArchiveLimit(() => _ooxmlGuardArchive(fakeZip([_mb(50)]), _mb(0.25), 'Word'), /zip-bomb shaped/);
  });
  it('wiring: both extractors guard BEFORE inflating; media checks declared size before decoding', () => {
    expect(dp).toMatch(/_gZip = await window\.JSZip\.loadAsync\(_gBytes\);\s*_ooxmlGuardArchive\(_gZip, _gBytes\.length, 'Word'\);/);
    expect(dp).toContain("_ooxmlGuardArchive(zip, bytes.length, 'PowerPoint');");
    expect(dp).toContain('const _declared = _ooxmlDeclaredSize(f);');
  });
});
