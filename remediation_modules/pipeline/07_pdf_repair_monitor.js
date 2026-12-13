
// Both document pipeline builds register these synchronous effect bodies.
// The React host owns state, activation and cleanup, including before the
// deferred remediation script arrives.
const _alloRepairStageTelemetry = (() => {
  const STAGES = Object.freeze(['extraction', 'ocr', 'audit', 'repair', 'verification', 'export']);
  const STATUSES = Object.freeze(['idle', 'running', 'completed', 'failed', 'cancelled', 'skipped']);
  const INPUT_TYPES = Object.freeze(['pdf', 'docx', 'pptx', 'xlsx', 'image', 'html', 'unknown']);
  const DEFAULT_MAX_HISTORY = 60;
  const MAX_COUNT = 10000000;
  const MAX_DURATION_MS = 86400000;
  const MAX_HEAP_MB = 1048576;

  const clampInt = (v, max) => {
    const n = typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(Math.floor(n), max || MAX_COUNT);
  };
  const clampDuration = (v) => {
    const n = typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);
    if (!Number.isFinite(n) || n < 0) return null;
    return Math.min(Math.round(n), MAX_DURATION_MS);
  };
  const clampHeapMb = (v) => {
    const n = typeof v === 'number' ? v : (typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);
    if (!Number.isFinite(n) || n < 0) return null;
    return Math.round(Math.min(n, MAX_HEAP_MB) * 100) / 100;
  };
  const normalizeStage = (raw) => {
    const s = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
    if (!s) return null;
    if (STAGES.indexOf(s) !== -1) return s;
    if (/ocr/.test(s)) return 'ocr';
    if (/extract|parse|ingest|load/.test(s)) return 'extraction';
    if (/audit|rubric|baseline|triangulat/.test(s)) return 'audit';
    if (/repair|fix|remediat|chunk|polish|salvage/.test(s)) return 'repair';
    if (/verif|fidelity|axe|equal.?access|verapdf|round.?trip|check/.test(s)) return 'verification';
    if (/export|tag|docx|pptx|odt|epub|daisy|braille|brf|audio|download|typeset/.test(s)) return 'export';
    return null;
  };
  const normalizeStatus = (raw, fallback) => {
    const s = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
    if (STATUSES.indexOf(s) !== -1) return s;
    if (s === 'ok' || s === 'done' || s === 'success' || s === 'passed') return 'completed';
    if (s === 'error' || s === 'err' || s === 'timeout') return 'failed';
    if (s === 'abort' || s === 'aborted' || s === 'stopped') return 'cancelled';
    return fallback || 'completed';
  };
  // Strictly maps MIME types or extensions to a closed enum. Never retains filenames or paths.
  const normalizeInputType = (raw) => {
    const s = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
    if (!s) return 'unknown';
    if (INPUT_TYPES.indexOf(s) !== -1) return s;
    if (s === 'application/pdf' || /\.pdf$/i.test(s) || /(?:^|\/)pdf$/.test(s)) return 'pdf';
    if (/wordprocessingml|msword|\.docx?$/i.test(s)) return 'docx';
    if (/presentationml|powerpoint|\.pptx?$/i.test(s)) return 'pptx';
    if (/spreadsheetml|excel|\.xlsx?$/i.test(s)) return 'xlsx';
    if (/^image\/|\.(?:png|jpe?g|webp|gif|bmp|tiff?)$/i.test(s)) return 'image';
    if (/text\/html|\.html?$/i.test(s)) return 'html';
    return 'unknown';
  };
  const defaultNow = () => (typeof performance !== 'undefined' && typeof performance.now === 'function')
    ? performance.now()
    : Date.now();
  const defaultSampleHeapMb = () => {
    try {
      const mem = typeof performance !== 'undefined' && performance && performance.memory;
      if (mem && Number.isFinite(mem.usedJSHeapSize) && mem.usedJSHeapSize >= 0) {
        return Math.round((mem.usedJSHeapSize / (1024 * 1024)) * 100) / 100;
      }
    } catch (_) {}
    return null;
  };
  const createEmptyStage = () => ({
    count: 0,
    completed: 0,
    failed: 0,
    cancelled: 0,
    skipped: 0,
    retries: 0,
    calls: 0,
    totalDurationMs: 0,
    lastDurationMs: null,
    minDurationMs: null,
    maxDurationMs: null,
    status: 'idle',
    peakHeapMb: null,
  });

  const createCollector = (options) => {
    const opts = (options && typeof options === 'object') ? options : {};
    const nowFn = typeof opts.now === 'function' ? opts.now : defaultNow;
    const sampleHeapFn = typeof opts.sampleHeapMb === 'function' ? opts.sampleHeapMb : defaultSampleHeapMb;
    const maxHistory = Math.max(1, Math.min(clampInt(opts.maxHistory, 500) || DEFAULT_MAX_HISTORY, 500));

    let activeStage = null;
    let contextInputType = 'unknown';
    let contextPageCount = 0;
    let overallPeakHeapMb = null;
    let tokenSeq = 0;
    let stages = {};
    let openSpans = {};
    let history = [];

    const initStages = () => {
      stages = {};
      openSpans = {};
      for (let i = 0; i < STAGES.length; i++) stages[STAGES[i]] = createEmptyStage();
    };
    initStages();

    const readHeap = (explicitHeapMb) => {
      const explicit = clampHeapMb(explicitHeapMb);
      if (explicit !== null) return explicit;
      try { return clampHeapMb(sampleHeapFn()); } catch (_) { return null; }
    };
    const updatePeakHeap = (stageObj, heapMb) => {
      if (heapMb === null) return;
      if (stageObj.peakHeapMb === null || heapMb > stageObj.peakHeapMb) stageObj.peakHeapMb = heapMb;
      if (overallPeakHeapMb === null || heapMb > overallPeakHeapMb) overallPeakHeapMb = heapMb;
    };
    const setContext = (meta) => {
      if (!meta || typeof meta !== 'object') return;
      if (meta.inputType != null || meta.mimeType != null) {
        const nextType = normalizeInputType(meta.inputType != null ? meta.inputType : meta.mimeType);
        if (nextType !== 'unknown' || contextInputType === 'unknown') contextInputType = nextType;
      }
      if (meta.pageCount != null || meta.pages != null) {
        const nextPages = clampInt(meta.pageCount != null ? meta.pageCount : meta.pages, 100000);
        if (nextPages > 0 || contextPageCount === 0) contextPageCount = nextPages;
      }
    };
    const refreshActiveStage = () => {
      const openKeys = Object.keys(openSpans);
      activeStage = openKeys.length ? openKeys[openKeys.length - 1] : null;
    };
    const commitRecord = (stage, meta) => {
      const s = stages[stage];
      if (!s) return null;
      const m = (meta && typeof meta === 'object') ? meta : {};
      setContext(m);
      const status = normalizeStatus(m.status, 'completed');
      const durationMs = clampDuration(m.durationMs);
      const safeDuration = durationMs !== null ? durationMs : 0;
      const retries = clampInt(m.retries, MAX_COUNT);
      const calls = clampInt(m.calls, MAX_COUNT);
      const pageCount = clampInt(m.pageCount != null ? m.pageCount : (m.pages != null ? m.pages : contextPageCount), 100000);
      const inputType = m.inputType != null || m.mimeType != null
        ? normalizeInputType(m.inputType != null ? m.inputType : m.mimeType)
        : contextInputType;
      const heapMb = readHeap(m.heapMb != null ? m.heapMb : m.peakHeapMb);

      s.count = Math.min(MAX_COUNT, s.count + 1);
      if (status === 'completed') s.completed = Math.min(MAX_COUNT, s.completed + 1);
      else if (status === 'failed') s.failed = Math.min(MAX_COUNT, s.failed + 1);
      else if (status === 'cancelled') s.cancelled = Math.min(MAX_COUNT, s.cancelled + 1);
      else if (status === 'skipped') s.skipped = Math.min(MAX_COUNT, s.skipped + 1);
      s.retries = Math.min(MAX_COUNT, s.retries + retries);
      s.calls = Math.min(MAX_COUNT, s.calls + calls);
      s.totalDurationMs = Math.min(MAX_DURATION_MS * 100, s.totalDurationMs + safeDuration);
      s.lastDurationMs = safeDuration;
      s.minDurationMs = s.minDurationMs === null ? safeDuration : Math.min(s.minDurationMs, safeDuration);
      s.maxDurationMs = s.maxDurationMs === null ? safeDuration : Math.max(s.maxDurationMs, safeDuration);
      s.status = status;
      updatePeakHeap(s, heapMb);

      const entry = {
        stage,
        status,
        durationMs: safeDuration,
        retries,
        calls,
        pageCount,
        inputType,
        peakHeapMb: heapMb,
      };
      history.push(entry);
      if (history.length > maxHistory) history = history.slice(-maxHistory);
      return Object.assign({}, entry);
    };

    const startStage = (rawStage, meta) => {
      const stage = normalizeStage(rawStage);
      if (!stage) return null;
      const m = (meta && typeof meta === 'object') ? meta : {};
      setContext(m);
      const startedAt = Number(nowFn());
      const safeStartedAt = Number.isFinite(startedAt) ? startedAt : 0;
      const seq = ++tokenSeq;
      const heapMb = readHeap(m.heapMb != null ? m.heapMb : m.peakHeapMb);
      stages[stage].status = 'running';
      updatePeakHeap(stages[stage], heapMb);
      openSpans[stage] = {
        stage,
        seq,
        startedAt: safeStartedAt,
        calls: clampInt(m.calls, MAX_COUNT),
        retries: clampInt(m.retries, MAX_COUNT),
        inputType: m.inputType != null || m.mimeType != null
          ? normalizeInputType(m.inputType != null ? m.inputType : m.mimeType)
          : contextInputType,
        pageCount: clampInt(m.pageCount != null ? m.pageCount : (m.pages != null ? m.pages : contextPageCount), 100000),
      };
      activeStage = stage;
      return { stage, seq, startedAt: safeStartedAt };
    };

    const endStage = (tokenOrStage, meta) => {
      const isToken = tokenOrStage && typeof tokenOrStage === 'object';
      const stage = normalizeStage(isToken ? tokenOrStage.stage : tokenOrStage);
      if (!stage) return null;
      const m = (meta && typeof meta === 'object') ? meta : {};
      const open = openSpans[stage] || null;
      const matchesToken = !isToken || !open || open.seq === tokenOrStage.seq;
      const startedAt = isToken && Number.isFinite(tokenOrStage.startedAt)
        ? tokenOrStage.startedAt
        : (open && Number.isFinite(open.startedAt) ? open.startedAt : null);
      const explicitDuration = clampDuration(m.durationMs);
      const elapsed = explicitDuration !== null
        ? explicitDuration
        : (startedAt !== null ? Math.max(0, Math.round(Number(nowFn()) - startedAt)) : 0);
      const spanCalls = (matchesToken && open) ? open.calls : 0;
      const spanRetries = (matchesToken && open) ? open.retries : 0;
      if (matchesToken && open) delete openSpans[stage];
      refreshActiveStage();
      return commitRecord(stage, {
        status: m.status || 'completed',
        durationMs: elapsed,
        retries: spanRetries + clampInt(m.retries, MAX_COUNT),
        calls: spanCalls + clampInt(m.calls, MAX_COUNT),
        pageCount: m.pageCount != null ? m.pageCount : (m.pages != null ? m.pages : (open ? open.pageCount : contextPageCount)),
        inputType: m.inputType != null || m.mimeType != null
          ? (m.inputType != null ? m.inputType : m.mimeType)
          : (open ? open.inputType : contextInputType),
        heapMb: m.heapMb != null ? m.heapMb : m.peakHeapMb,
      });
    };

    const recordStage = (rawStage, meta) => {
      const stage = normalizeStage(rawStage);
      if (!stage) return null;
      const m = (meta && typeof meta === 'object') ? meta : {};
      if (openSpans[stage]) {
        delete openSpans[stage];
        refreshActiveStage();
      }
      return commitRecord(stage, m);
    };

    const bumpActiveStage = (rawStage, deltas) => {
      const stage = normalizeStage(rawStage);
      if (!stage || !deltas || typeof deltas !== 'object') return;
      const span = openSpans[stage];
      const addCalls = clampInt(deltas.calls, MAX_COUNT);
      const addRetries = clampInt(deltas.retries, MAX_COUNT);
      if (span) {
        span.calls = Math.min(MAX_COUNT, span.calls + addCalls);
        span.retries = Math.min(MAX_COUNT, span.retries + addRetries);
      } else {
        stages[stage].calls = Math.min(MAX_COUNT, stages[stage].calls + addCalls);
        stages[stage].retries = Math.min(MAX_COUNT, stages[stage].retries + addRetries);
      }
      updatePeakHeap(stages[stage], readHeap(deltas.heapMb));
    };

    const recordEvent = (eventName, detail) => {
      const name = typeof eventName === 'string' ? eventName.trim() : '';
      const d = (detail && typeof detail === 'object') ? detail : {};
      if (name === 'alloflow:remediation-stage-telemetry') {
        const phase = typeof d.phase === 'string' ? d.phase.trim().toLowerCase() : 'record';
        if (phase === 'start') return startStage(d.stage, d);
        if (phase === 'end') return endStage(d.stage, d);
        return recordStage(d.stage, d);
      }
      if (name === 'alloflow:audit-progress') {
        const mapped = normalizeStage(d.stage) || 'audit';
        if (!openSpans[mapped]) return startStage(mapped, { inputType: d.inputType || d.mimeType, pageCount: d.pageCount || d.pages });
        return null;
      }
      if (name === 'alloflow:extraction-complete') {
        const pages = clampInt(d.pageCount != null ? d.pageCount : (Array.isArray(d.pages) ? d.pages.length : 0), 100000);
        const inputType = normalizeInputType(d.inputType || d.mimeType || 'pdf');
        const extRec = openSpans.extraction
          ? endStage('extraction', { status: 'completed', durationMs: d.durationMs, calls: 1, pageCount: pages, inputType })
          : recordStage('extraction', { status: 'completed', durationMs: d.durationMs, calls: 1, pageCount: pages, inputType });
        const ocrPages = clampInt(d.ocrPages != null ? d.ocrPages : (d.usedOcr ? Math.max(1, pages) : 0), 100000);
        if (ocrPages > 0 || d.usedOcr) {
          recordStage('ocr', { status: 'completed', durationMs: d.ocrDurationMs, calls: ocrPages || 1, pageCount: pages, inputType });
        }
        return extRec;
      }
      if (name === 'alloflow:chunk-session-start') {
        return startStage('repair', { calls: 0, pageCount: d.pageCount });
      }
      if (name === 'alloflow:chunk-fixed') {
        bumpActiveStage('repair', { calls: 1, retries: d.wasRetried ? 1 : 0 });
        return null;
      }
      if (name === 'alloflow:chunk-refixed') {
        bumpActiveStage('repair', { calls: 1, retries: 1 });
        return null;
      }
      if (name === 'alloflow:chunk-session-complete') {
        return openSpans.repair
          ? endStage('repair', { status: 'completed', calls: 0 })
          : recordStage('repair', { status: 'completed', calls: clampInt(d.totalChunks, MAX_COUNT) });
      }
      if (name === 'alloflow:batch-file-outcome') {
        const ps = (d.pipelineStats && typeof d.pipelineStats === 'object') ? d.pipelineStats : null;
        const res = (d.result && typeof d.result === 'object') ? d.result : null;
        const pages = clampInt(res && res.pageCount, 100000);
        const status = normalizeStatus(d.outcome, 'completed');
        const calls = clampInt(ps && ps.apiCalls, MAX_COUNT) + clampInt(ps && ps.visionCalls, MAX_COUNT);
        const retries = clampInt(ps && ps.retries, MAX_COUNT);
        const durationMs = clampDuration(ps && ps.durationMs);
        return recordStage('repair', {
          status,
          durationMs: durationMs !== null ? durationMs : 0,
          calls,
          retries,
          pageCount: pages,
          inputType: normalizeInputType((ps && ps.sourceMimeType) || (ps && ps.sourceKind) || 'pdf'),
        });
      }
      return null;
    };

    const snapshot = () => {
      const stagesOut = {};
      let totalStagesRun = 0;
      let totalDurationMs = 0;
      let totalRetries = 0;
      let totalCalls = 0;
      for (let i = 0; i < STAGES.length; i++) {
        const key = STAGES[i];
        const s = stages[key];
        stagesOut[key] = {
          count: s.count,
          completed: s.completed,
          failed: s.failed,
          cancelled: s.cancelled,
          skipped: s.skipped,
          retries: s.retries,
          calls: s.calls,
          totalDurationMs: s.totalDurationMs,
          lastDurationMs: s.lastDurationMs,
          minDurationMs: s.minDurationMs,
          maxDurationMs: s.maxDurationMs,
          status: s.status,
          peakHeapMb: s.peakHeapMb,
        };
        totalStagesRun += s.count;
        totalDurationMs += s.totalDurationMs;
        totalRetries += s.retries;
        totalCalls += s.calls;
      }
      return {
        version: 1,
        privacyMode: 'counts-and-durations-only',
        activeStage,
        inputType: contextInputType,
        pageCount: contextPageCount,
        totalStagesRun,
        totalDurationMs,
        totalRetries,
        totalCalls,
        peakHeapMb: overallPeakHeapMb,
        stages: stagesOut,
        history: history.map((h) => ({
          stage: h.stage,
          status: h.status,
          durationMs: h.durationMs,
          retries: h.retries,
          calls: h.calls,
          pageCount: h.pageCount,
          inputType: h.inputType,
          peakHeapMb: h.peakHeapMb,
        })),
      };
    };

    const reset = () => {
      activeStage = null;
      contextInputType = 'unknown';
      contextPageCount = 0;
      overallPeakHeapMb = null;
      tokenSeq = 0;
      history = [];
      initStages();
    };

    return {
      setContext,
      startStage,
      endStage,
      recordStage,
      recordEvent,
      snapshot,
      reset,
    };
  };

  const defaultCollector = createCollector();
  return {
    STAGES,
    STATUSES,
    INPUT_TYPES,
    normalizeStage,
    normalizeStatus,
    normalizeInputType,
    createCollector,
    defaultCollector,
  };
})();

window.AlloModules.PdfRepairMonitor = {
  STAGE_TELEMETRY_STAGES: _alloRepairStageTelemetry.STAGES,
  STAGE_TELEMETRY_STATUSES: _alloRepairStageTelemetry.STATUSES,
  STAGE_TELEMETRY_INPUT_TYPES: _alloRepairStageTelemetry.INPUT_TYPES,
  normalizeTelemetryInputType: _alloRepairStageTelemetry.normalizeInputType,
  createStageTelemetryCollector: _alloRepairStageTelemetry.createCollector,
  stageTelemetry: _alloRepairStageTelemetry.defaultCollector,
  startStageTelemetry(stage, meta) { return _alloRepairStageTelemetry.defaultCollector.startStage(stage, meta); },
  endStageTelemetry(tokenOrStage, meta) { return _alloRepairStageTelemetry.defaultCollector.endStage(tokenOrStage, meta); },
  recordStageTelemetry(stage, meta) { return _alloRepairStageTelemetry.defaultCollector.recordStage(stage, meta); },
  getStageTelemetrySnapshot() { return _alloRepairStageTelemetry.defaultCollector.snapshot(); },
  resetStageTelemetry() { _alloRepairStageTelemetry.defaultCollector.reset(); },
  watchRepair({
    pdfFixStep, pdfDocumentSelectionEpochRef, warnLog, _docPipeline, setPdfFixLoading, setPdfFixStep,
    pdfAutoContinueAbortRef, pdfAutoContinueAbortCtrlRef, addToast, t,
  }) {
    const stepAtStart = pdfFixStep;
    const watchdogEpoch = pdfDocumentSelectionEpochRef.current;
    const initialWatchdogOwner = (typeof window !== 'undefined' && window.__alloActivePdfRemediation) || null;
    let watchdogRunId = initialWatchdogOwner
      && initialWatchdogOwner.documentEpoch === watchdogEpoch
      ? initialWatchdogOwner.runId
      : null;
    const initialWatchdogAbortCtrl = (typeof window !== 'undefined' && window.__alloPdfFixAbortCtrl) || null;
    // Heartbeat-aware watchdog (2026-06-19): the pipeline fires 'alloflow:pipeline-warn' on EVERY
    // step/API/Vision event, so reset the timer on any such activity and fire only after TRUE
    // inactivity. The old "step string static for 10min" check falsely cleared the UI on slow-but-
    // progressing runs under a Canvas rate-limit throttle — a single call can take many minutes while
    // OTHER calls keep completing, so the step label sits unchanged though work IS advancing. 8 min
    // of total pipeline silence = a real stall.
    const IDLE_LIMIT = 8 * 60 * 1000;
    const WAKE_GRACE_MS = 60 * 1000;
    const LATE_TIMER_GRACE_THRESHOLD_MS = 15 * 1000;
    const _watchdogNow = () => Date.now();
    let id = null;
    let lastAcceptedActivityAt = _watchdogNow();
    let wakeGraceUntil = 0;
    let timerDueAt = 0;
    let wasHidden = typeof document !== 'undefined' && !!document.hidden;
    const fire = () => {
      const firedAt = _watchdogNow();
      // Browser suspension and background timer clamping are not evidence that remediation
      // stalled. Pause while hidden; if a timer resumes substantially late, grant one minute for
      // an owner-scoped heartbeat to arrive before considering destructive invalidation.
      if (typeof document !== 'undefined' && document.hidden) {
        wasHidden = true;
        if (id !== null) clearTimeout(id);
        id = null;
        timerDueAt = 0;
        return;
      }
      if (timerDueAt && firedAt - timerDueAt > LATE_TIMER_GRACE_THRESHOLD_MS) {
        wakeGraceUntil = Math.max(wakeGraceUntil, firedAt + WAKE_GRACE_MS);
        timerDueAt = 0;
        arm();
        return;
      }
      if (firedAt < wakeGraceUntil || firedAt - lastAcceptedActivityAt < IDLE_LIMIT) {
        arm();
        return;
      }
      // A replaced run can leave this effect alive when loading/step text does not change.
      // Prove that the captured document, run, and controller still own the live slot before
      // invalidating generation or touching any shared abort state.
      const liveOwner = (typeof window !== 'undefined' && window.__alloActivePdfRemediation) || null;
      const liveAbortOwner = (typeof window !== 'undefined' && window.__alloPdfFixAbortOwner) || null;
      const liveAbortCtrl = (typeof window !== 'undefined' && window.__alloPdfFixAbortCtrl) || null;
      // M7 (audit 2026-07-26): "no live owner" is NOT the same as "somebody else owns the host",
      // and conflating them made this dead-man switch unable to do the one job it was written for.
      // window.__alloActivePdfRemediation is written only by fixAndVerifyPdf and nulled in its
      // finally. So after a primary run finishes and the auto-continue loop strands pdfFixLoading
      // (see H18), there is no live owner at all — and treating that as "superseded" made fire()
      // log one line and return WITHOUT clearing and WITHOUT re-arming (arm() is only reached from
      // onActivity, which needs a pipeline heartbeat that is never coming). The modal then showed a
      // permanent "Fixing..." spinner over a finished result, with Fix & Verify, Fix Remaining,
      // Additional Sweep, Re-OCR and Start New Audit all disabled. The only escape was closing it.
      const _staleDocument = pdfDocumentSelectionEpochRef.current !== watchdogEpoch;
      const _otherRunOwnsHost = !!liveOwner
        && (liveOwner.documentEpoch !== watchdogEpoch || (watchdogRunId && liveOwner.runId !== watchdogRunId));
      const _otherAbortOwner = !!(liveAbortOwner && (liveAbortOwner.documentEpoch !== watchdogEpoch || (watchdogRunId && liveAbortOwner.runId !== watchdogRunId)))
        || !!(initialWatchdogAbortCtrl && liveAbortCtrl !== initialWatchdogAbortCtrl);
      if (_staleDocument) {
        // A DIFFERENT DOCUMENT is loaded. watchdogEpoch was captured once when this effect ran, so
        // this instance can never become valid again — re-arming it just relogs every IDLE_LIMIT
        // for the life of the page. Let it die; the current document has its own watchdog.
        //
        // Field log 2026-07-27 caught exactly that: three "Idle timeout ignored" lines ~8 minutes
        // apart, all stamped {runId: null, documentEpoch: 0}, while the live run was epoch 1. The
        // re-arm added by M7 was right for a superseded RUN and wrong for a superseded DOCUMENT.
        warnLog('[PdfFix] Retiring a remediation watchdog for a document that is no longer loaded.');
        return;
      }
      if (_otherRunOwnsHost || _otherAbortOwner) {
        // (2026-08-05) Log the OWNER as well as the watchdog. This line repeats every IDLE_LIMIT
        // for as long as the mismatch lasts, and it used to print only the watchdog's own stamp —
        // so a field log showed eleven identical `{runId: null, documentEpoch: 0}` lines over 80
        // minutes with no way to tell WHICH run held the host, whether it was the same one each
        // time, or why the watchdog could never match. Recording both sides makes the line
        // self-diagnosing: if `owner` never changes and `selectionEpoch` never reaches
        // `watchdog.documentEpoch`, this watchdog can never resolve and is pure noise.
        const _wdDetail = {
          watchdog: { runId: watchdogRunId, documentEpoch: watchdogEpoch },
          owner: liveOwner ? { runId: liveOwner.runId || null, documentEpoch: liveOwner.documentEpoch } : null,
          abortOwner: liveAbortOwner ? { runId: liveAbortOwner.runId || null, documentEpoch: liveAbortOwner.documentEpoch } : null,
          selectionEpoch: pdfDocumentSelectionEpochRef.current,
          reason: _otherRunOwnsHost ? 'another run owns the host' : 'another run owns the abort controller',
        };
        warnLog('[PdfFix] Ignoring superseded remediation watchdog timeout; a newer run owns the host. ' + (() => { try { return JSON.stringify(_wdDetail); } catch (_) { return ''; } })());
        try { if (typeof _docPipeline?.logHostDiagnostic === 'function') _docPipeline.logHostDiagnostic('Watchdog', 'Idle timeout ignored — a newer run owns the host.', _wdDetail); } catch (_) {}
        arm(true); // this one CAN resolve: the newer run may finish and strand the flag in turn
        return;
      }
      if (!liveOwner) {
        // The STRANDED-FLAG case. Nothing owns the host, yet pdfFixLoading is still true — there is
        // no run to invalidate, so clear the UI and stop. Deliberately does NOT bump __alloPdfRunGen
        // or abort shared controllers: there is nothing running to cancel, and doing so could
        // invalidate a run that starts in the same tick.
        warnLog('[PdfFix] Dead-man switch: pdfFixLoading has been true for ' + (IDLE_LIMIT / 60000) + 'min with no pipeline run owning the host — clearing the stranded flag.');
        try { if (typeof _docPipeline?.logHostDiagnostic === 'function') _docPipeline.logHostDiagnostic('Watchdog', 'Cleared a stranded pdfFixLoading flag: no run owned the host for ' + (IDLE_LIMIT / 60000) + 'min.', { runId: watchdogRunId, documentEpoch: watchdogEpoch }); } catch (_) {}
        setPdfFixLoading(false);
        setPdfFixStep('');
        return;
      }
      if (!watchdogRunId) {
        // We never saw a heartbeat to adopt a runId from, but a live owner exists — adopt ITS id
        // rather than bailing forever (M20: several entry paths never emit an identified heartbeat).
        watchdogRunId = liveOwner.runId || null;
        if (!watchdogRunId) { arm(true); return; }
      }
      warnLog('[PdfFix] Dead-man switch fired: no pipeline activity for ' + (IDLE_LIMIT / 60000) + 'min on "' + stepAtStart + '" — clearing.');
      // (2026-06-20) Don't just clear the UI — INVALIDATE the stalled run so its late-resolving promise
      // can't (a) keep burning Canvas quota via the auto-continue loop, or (b) stomp fresh state. Abort
      // the auto-continue controller if one is live, and bump the run generation so the pipeline's
      // completion write (which captured the gen at start) discards a now-stale result.
      // CRITICAL (acl-1, 2026-06-21): set the STOP ref too — controller.abort() only kills the single
      // in-flight fetch; runAutoFixLoop and the Make-Accessible retry wrapper break on this ref, not on
      // signal.aborted. Without it the watchdog could not stop the loop it exists to stop, and the
      // wrapper fired up to 3 FRESH full re-runs against the same throttle. Mirrors the reset path (10348).
      try { pdfAutoContinueAbortRef.current = true; } catch (_) {}
      try { if (pdfAutoContinueAbortCtrlRef.current) pdfAutoContinueAbortCtrlRef.current.abort(); } catch (_) {}
      // Cancellation-attribution fix (handoff 2026-08-03): the gen bump below is indistinguishable,
      // from the loop's point of view, from a genuinely newer run taking ownership — so a watchdog
      // fire used to be reported as "a newer document/run took ownership", inventing a run that
      // never existed. Record WHO bumped the generation and WHY so the invalidated loop (and any
      // diagnostics reader) can name the watchdog as the cause.
      try {
        if (typeof window !== 'undefined') {
          window.__alloPdfWatchdogFired = {
            reason: 'idle-timeout',
            idleMinutes: IDLE_LIMIT / 60000,
            runId: watchdogRunId || null,
            documentEpoch: watchdogEpoch,
            gen: (window.__alloPdfRunGen || 0) + 1,
            at: Date.now(),
          };
        }
      } catch (_) {}
      try { if (typeof window !== 'undefined') { window.__alloPdfRunGen = (window.__alloPdfRunGen || 0) + 1; window.__alloPdfAbortSignal = null; } } catch (_) {}
      try {
        if (typeof window !== 'undefined' && window.__alloPdfFixAbortCtrl) {
          const abortOwner = window.__alloPdfFixAbortOwner || null;
          if (!abortOwner || (abortOwner.documentEpoch === watchdogEpoch
            && (!watchdogRunId || abortOwner.runId === watchdogRunId))) {
            window.__alloPdfFixAbortCtrl.abort();
          }
        }
      } catch (_) {}
      try { if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') window.dispatchEvent(new CustomEvent('alloflow:cancel-view-remediation-operations', { detail: { documentEpoch: watchdogEpoch, reason: 'watchdog' } })); } catch (_) {}
      setPdfFixLoading(false);
      setPdfFixStep('');
      if (typeof addToast === 'function') addToast(t('toasts.pdf_fix_appears_stuck_reset'), 'warning');
    };
    const arm = (deferFromNow = false) => {
      if (id !== null) clearTimeout(id);
      const now = _watchdogNow();
      if (deferFromNow) lastAcceptedActivityAt = now;
      if (typeof document !== 'undefined' && document.hidden) {
        wasHidden = true;
        id = null;
        timerDueAt = 0;
        return;
      }
      const dueAt = Math.max(lastAcceptedActivityAt + IDLE_LIMIT, wakeGraceUntil);
      const delay = Math.max(0, dueAt - now);
      timerDueAt = now + delay;
      id = setTimeout(fire, delay);
    };
    const onActivity = (event) => {
      const detail = event && event.detail;
      if (!detail || detail.documentEpoch !== watchdogEpoch || !detail.runId) return;
      const liveOwner = (typeof window !== 'undefined' && window.__alloActivePdfRemediation) || null;
      if (liveOwner && liveOwner.documentEpoch === watchdogEpoch && liveOwner.runId !== detail.runId) return;
      if (!watchdogRunId) watchdogRunId = detail.runId;
      if (detail.runId !== watchdogRunId) return;
      lastAcceptedActivityAt = _watchdogNow();
      wakeGraceUntil = 0;
      arm();
    };
    const onVisibilityOrPageShow = (event) => {
      const hidden = typeof document !== 'undefined' && !!document.hidden;
      if (hidden) {
        wasHidden = true;
        if (id !== null) clearTimeout(id);
        id = null;
        timerDueAt = 0;
        return;
      }
      if (wasHidden || (event && event.type === 'pageshow')) {
        wasHidden = false;
        wakeGraceUntil = Math.max(wakeGraceUntil, _watchdogNow() + WAKE_GRACE_MS);
        arm();
      }
    };
    arm();
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('alloflow:pipeline-warn', onActivity);
    if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', onVisibilityOrPageShow);
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('pageshow', onVisibilityOrPageShow);
    return () => {
      if (id !== null) clearTimeout(id);
      if (typeof window !== 'undefined' && window.removeEventListener) {
        window.removeEventListener('alloflow:pipeline-warn', onActivity);
        window.removeEventListener('pageshow', onVisibilityOrPageShow);
      }
      if (typeof document !== 'undefined' && document.removeEventListener) document.removeEventListener('visibilitychange', onVisibilityOrPageShow);
    };
  },
  observeProgress(deps) {
    const {
      pdfDocumentSelectionEpochRef, liveChunkSessionOwnerRef, setLiveChunkStream,
      setLiveChunkSessionActive, setLiveChunkExpanded, setLiveChunkRejected, setChunkResumePrompt,
      setBoringPalettePrompt, setExtractionData, setFidelityResult, setImageReinsertionReport,
      setAutoRestoreSummary, setFixIssuesList, setChunkSaveFlash, pdfTargetScoreRef,
      setPdfRunHistory,
    } = deps;
    const eventIsCurrent = (e) => Number.isInteger(e && e.detail && e.detail.documentEpoch)
      && e.detail.documentEpoch === pdfDocumentSelectionEpochRef.current;
    const chunkOwnerFromEvent = (e) => {
      const detail = e && e.detail;
      const runSequence = detail && Number.isSafeInteger(detail.runSequence) && detail.runSequence > 0 ? detail.runSequence : 0;
      if (!eventIsCurrent(e) || !detail.runId || !runSequence) return null;
      return { documentEpoch: detail.documentEpoch, runId: detail.runId, runSequence };
    };
    const chunkEventIsCurrent = (e) => {
      const next = chunkOwnerFromEvent(e);
      const owner = liveChunkSessionOwnerRef.current;
      return !!(next && owner
        && owner.documentEpoch === next.documentEpoch
        && owner.runId === next.runId
        && owner.runSequence === next.runSequence);
    };
    const onSessionStart = (e) => {
      const next = chunkOwnerFromEvent(e);
      if (!next) return;
      const current = liveChunkSessionOwnerRef.current;
      if (current && current.documentEpoch === next.documentEpoch && current.runId) {
        if (next.runSequence < current.runSequence) return;
        if (next.runSequence === current.runSequence && next.runId !== current.runId) return;
      }
      liveChunkSessionOwnerRef.current = next;
      try { _alloRepairStageTelemetry.defaultCollector.recordEvent('alloflow:chunk-session-start', e && e.detail); } catch (_) {}
      setLiveChunkStream([]);
      setLiveChunkSessionActive(true);
      setLiveChunkExpanded({});
      setLiveChunkRejected({});
      setChunkResumePrompt(null);
      setTimeout(() => {
        const owner = liveChunkSessionOwnerRef.current;
        if (next.documentEpoch !== pdfDocumentSelectionEpochRef.current || !owner
            || owner.runId !== next.runId || owner.runSequence !== next.runSequence) return;
        const el = document.getElementById('live-remediation-panel');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 300);
    };
    const onResumeAvailable = (e) => { if (chunkEventIsCurrent(e)) setChunkResumePrompt(e.detail); };
    const onResumeSettled = (e) => { if (chunkEventIsCurrent(e)) setChunkResumePrompt(null); };
    const onBoringPalette = (e) => { if (eventIsCurrent(e)) setBoringPalettePrompt(true); };
    const onExtractionComplete = (e) => {
      if (!eventIsCurrent(e)) return;
      try { _alloRepairStageTelemetry.defaultCollector.recordEvent('alloflow:extraction-complete', e && e.detail); } catch (_) {}
      setExtractionData(e.detail); setFidelityResult(null); setImageReinsertionReport(null); setAutoRestoreSummary(null);
    };
    const onAuditProgress = (e) => {
      if (!eventIsCurrent(e)) return;
      try { _alloRepairStageTelemetry.defaultCollector.recordEvent('alloflow:audit-progress', e && e.detail); } catch (_) {}
    };
    const onStageTelemetry = (e) => {
      const d = e && e.detail;
      if (d && Number.isInteger(d.documentEpoch) && d.documentEpoch !== pdfDocumentSelectionEpochRef.current) return;
      try { _alloRepairStageTelemetry.defaultCollector.recordEvent('alloflow:remediation-stage-telemetry', d); } catch (_) {}
    };
    // Diff-viewer applies/reverts change the HTML the fidelity list was
    // computed against — clear it so a stale missing-words list isn't shown
    // (the fidelity panel's check button recomputes on demand).
    const onFidelityStale = (e) => { if (!eventIsCurrent(e)) return; setFidelityResult(null); setAutoRestoreSummary(null); };
    const onFixIssuesDetected = (e) => { if (eventIsCurrent(e)) setFixIssuesList(e.detail); };
    const onImageReinsertionReport = (e) => { if (eventIsCurrent(e)) setImageReinsertionReport(e.detail); };
    const onChunkStart = (e) => { if (!chunkEventIsCurrent(e)) return; setChunkResumePrompt(null); setLiveChunkStream(prev => { const idx = e.detail.index; if (prev.find(c => c.index === idx)) return prev; return [...prev, { ...e.detail, status: 'working' }]; }); };
    const onChunkFixed = (e) => {
      if (!chunkEventIsCurrent(e)) return;
      try { _alloRepairStageTelemetry.defaultCollector.recordEvent('alloflow:chunk-fixed', e && e.detail); } catch (_) {}
      const ownerAtEvent = liveChunkSessionOwnerRef.current;
      setLiveChunkStream(prev => {
        const idx = e.detail.index;
        const existing = prev.find(c => c.index === idx);
        if (existing) return prev.map(c => c.index === idx ? { ...e.detail, status: 'complete' } : c);
        return [...prev, { ...e.detail, status: 'complete' }];
      });
      setChunkSaveFlash(true);
      setTimeout(() => {
        const owner = liveChunkSessionOwnerRef.current;
        if (ownerAtEvent && owner
            && ownerAtEvent.documentEpoch === pdfDocumentSelectionEpochRef.current
            && owner.runId === ownerAtEvent.runId
            && owner.runSequence === ownerAtEvent.runSequence) setChunkSaveFlash(false);
      }, 2000);
    };
    const onChunkRefixed = (e) => {
      if (!chunkEventIsCurrent(e)) return;
      try { _alloRepairStageTelemetry.defaultCollector.recordEvent('alloflow:chunk-refixed', e && e.detail); } catch (_) {}
      setLiveChunkStream(prev => prev.map(c => c.index === e.detail.index ? { ...e.detail, status: 'complete' } : c));
    };
    const onSessionComplete = (e) => {
      if (!chunkEventIsCurrent(e)) return;
      try { _alloRepairStageTelemetry.defaultCollector.recordEvent('alloflow:chunk-session-complete', e && e.detail); } catch (_) {}
      setLiveChunkSessionActive(false);
      // Resolve any card still on 'working': a chunk that was throttle-deferred / failed never gets an
      // alloflow:chunk-fixed event, so without this it dangles on "Fixing…" AFTER the run finished — the
      // event-driven Live Remediation Review decoupling from the pipeline's actual completion (the
      // "Review complete" + "Fixing…" contradiction). Keep them visibly pending + honestly AI-deferred (the
      // section shipped as original because the AI rewrite was rate-limited), not falsely verified.
      setLiveChunkStream(prev => prev.map(c => c.status === 'working'
        ? { ...c, status: 'deferred', usedOriginal: true, aiVerified: false, integrityPassed: false, incomplete: true }
        : c));
    };
    window.addEventListener('alloflow:chunk-session-start', onSessionStart);
    window.addEventListener('alloflow:chunk-start', onChunkStart);
    window.addEventListener('alloflow:chunk-fixed', onChunkFixed);
    window.addEventListener('alloflow:chunk-refixed', onChunkRefixed);
    window.addEventListener('alloflow:chunk-session-complete', onSessionComplete);
    window.addEventListener('alloflow:chunk-resume-available', onResumeAvailable);
    window.addEventListener('alloflow:chunk-resume-settled', onResumeSettled);
    window.addEventListener('alloflow:boring-palette-detected', onBoringPalette);
    window.addEventListener('alloflow:extraction-complete', onExtractionComplete);
    window.addEventListener('alloflow:fix-issues-detected', onFixIssuesDetected);
    window.addEventListener('alloflow:image-reinsertion-report', onImageReinsertionReport);
    // M4 (audit 2026-07-26): the BATCH lane's per-file outcomes. Batch successes never set
    // pdfFixResult (silent mode returns early) and batch failures never reach the fixAndVerifyPdf
    // wrapper (the runner calls the pipeline-internal closure), so the highest-volume path — where
    // per-file wall timeouts and quota stops actually happen — left nothing in pdfRunHistory, in
    // the project file's runHistory, or in the CSV, while a comment asserted it covered both.
    const onBatchFileOutcome = (e) => {
      const _docPipeline = deps._docPipeline;
      const d = e && e.detail;
      if (!d || !d.fileName) return;
      try { _alloRepairStageTelemetry.defaultCollector.recordEvent('alloflow:batch-file-outcome', d); } catch (_) {}
      const _ps = d.pipelineStats || null;
      const _res = d.result || null;
      const _resid = (_res && _res.axeAudit && _res.axeAudit.totalViolations != null) ? _res.axeAudit.totalViolations : null;
      // Classify a COMPLETED batch file with the same rule single files use, so one reliability
      // number means one thing. Failed/cancelled files carry their outcome verbatim.
      const _outcome = d.outcome === 'completed'
        ? (((_docPipeline && typeof _docPipeline.remediationOutcome === 'function')
          ? _docPipeline.remediationOutcome(_res || {}, { targetScore: pdfTargetScoreRef.current })
          : { state: 'incomplete' }).state)
        : d.outcome;
      setPdfRunHistory((prev) => {
        const _k = 'batch:' + (d.runId || (d.fileName + ':' + Date.now()));
        if (prev.some((r) => r._k === _k)) return prev;
        const next = [...prev, {
          _k, at: new Date().toISOString(),
          runId: d.runId || null,
          fileName: d.fileName,
          source: 'batch', // so the panel/CSV can tell hand-run files from batch files
          outcome: _outcome,
          failStage: d.failStage || null,
          failReason: d.failReason || null,
          beforeScore: _res && _res.beforeScore != null ? _res.beforeScore : null,
          afterScore: _res && _res.afterScore != null ? _res.afterScore : null,
          passes: (_res && _res.autoFixPasses) || null,
          axeViolations: _resid,
          pages: (_res && _res.pageCount) || null,
          verificationState: (_res && _res.verificationState) || 'unavailable',
          retries: _ps ? _ps.retries : null,
          recoveredRetries: (_ps && _ps.recoveredRetries != null) ? _ps.recoveredRetries : null,
          terminalFailures: (_ps && _ps.terminalFailures != null) ? _ps.terminalFailures : null,
          authThrottles: (_ps && _ps.authThrottles != null) ? _ps.authThrottles : null,
          visionCalls: _ps ? _ps.visionCalls : null,
          apiCalls: _ps ? _ps.apiCalls : null,
          apiMs: _ps ? _ps.totalApiMs : null,
          durationMs: _ps ? _ps.durationMs : null,
        }];
        return next.length > 200 ? next.slice(-200) : next;
      });
    };
    window.addEventListener('alloflow:fidelity-stale', onFidelityStale);
    window.addEventListener('alloflow:batch-file-outcome', onBatchFileOutcome);
    window.addEventListener('alloflow:audit-progress', onAuditProgress);
    window.addEventListener('alloflow:remediation-stage-telemetry', onStageTelemetry);
    return () => {
      window.removeEventListener('alloflow:batch-file-outcome', onBatchFileOutcome);
      window.removeEventListener('alloflow:audit-progress', onAuditProgress);
      window.removeEventListener('alloflow:remediation-stage-telemetry', onStageTelemetry);
      window.removeEventListener('alloflow:chunk-session-start', onSessionStart);
      window.removeEventListener('alloflow:chunk-start', onChunkStart);
      window.removeEventListener('alloflow:chunk-fixed', onChunkFixed);
      window.removeEventListener('alloflow:chunk-refixed', onChunkRefixed);
      window.removeEventListener('alloflow:chunk-session-complete', onSessionComplete);
      window.removeEventListener('alloflow:chunk-resume-available', onResumeAvailable);
      window.removeEventListener('alloflow:chunk-resume-settled', onResumeSettled);
      window.removeEventListener('alloflow:boring-palette-detected', onBoringPalette);
      window.removeEventListener('alloflow:extraction-complete', onExtractionComplete);
      window.removeEventListener('alloflow:fix-issues-detected', onFixIssuesDetected);
      window.removeEventListener('alloflow:image-reinsertion-report', onImageReinsertionReport);
      window.removeEventListener('alloflow:fidelity-stale', onFidelityStale);
    };
  },
  watchAutoContinue({
    pdfFixStep, pdfDocumentSelectionEpochRef, pdfAutoContinueAbortCtrlRef, warnLog,
    pdfAutoContinueAbortRef, setPdfAutoContinueRunning, setPdfFixLoading, setPdfFixStep, _docPipeline,
    addToast, t,
  }) {
    const stepAtStart = pdfFixStep;
    const watchdogEpoch = pdfDocumentSelectionEpochRef.current;
    const initialProgressOwner = (typeof window !== 'undefined'
      && (window.__alloActivePdfRemediation || window.__alloRemediationProgress)) || null;
    let watchdogRunId = initialProgressOwner
      && initialProgressOwner.documentEpoch === watchdogEpoch
      ? initialProgressOwner.runId
      : null;
    const watchdogAbortCtrl = pdfAutoContinueAbortCtrlRef.current;

    // M7 (deep dive 2026-07-09): HEARTBEAT-AWARE, mirroring the 8-min pdfFixLoading watchdog above
    // (which got this exact fix 2026-06-19 for the same false-fire class). An axe-clean AI round on a
    // large doc serializes 20+ chunks at cap 1 under residual throttle — easily >12 min with
    // pdfFixStep frozen on the round banner while [Retry]/[GeminiGate] heartbeats flow the whole
    // time. This detector killed slow-but-ALIVE rounds ("appeared stuck and was reset") in exactly
    // the storm regime wait-not-stop protects. Re-arm on every 'alloflow:pipeline-warn' heartbeat;
    // fire only after 12 SILENT minutes with an unchanged step.
    const AUTO_IDLE_LIMIT = 12 * 60 * 1000;
    const AUTO_WAKE_GRACE_MS = 60 * 1000;
    const AUTO_LATE_TIMER_GRACE_THRESHOLD_MS = 15 * 1000;
    const _autoWatchdogNow = () => Date.now();
    let id = null;
    let lastAcceptedActivityAt = _autoWatchdogNow();
    let wakeGraceUntil = 0;
    let timerDueAt = 0;
    let wasHidden = typeof document !== 'undefined' && !!document.hidden;
    const fire = () => {
      const firedAt = _autoWatchdogNow();
      if (typeof document !== 'undefined' && document.hidden) {
        wasHidden = true;
        if (id !== null) clearTimeout(id);
        id = null;
        timerDueAt = 0;
        return;
      }
      if (timerDueAt && firedAt - timerDueAt > AUTO_LATE_TIMER_GRACE_THRESHOLD_MS) {
        wakeGraceUntil = Math.max(wakeGraceUntil, firedAt + AUTO_WAKE_GRACE_MS);
        timerDueAt = 0;
        arm();
        return;
      }
      if (firedAt < wakeGraceUntil || firedAt - lastAcceptedActivityAt < AUTO_IDLE_LIMIT) {
        arm();
        return;
      }
      // The shared controller ref can already belong to a replacement loop. Match the
      // document epoch and exact auto-continue controller instance; allow early-stalled or
      // ownerless loops (and multi-round runId transitions under the same controller) to reset.
      const liveOwner = (typeof window !== 'undefined'
        && (window.__alloActivePdfRemediation || window.__alloRemediationProgress)) || null;
      const foreignOwner = !!(liveOwner && liveOwner.documentEpoch !== watchdogEpoch);
      const superseded = pdfDocumentSelectionEpochRef.current !== watchdogEpoch
        || foreignOwner
        || !watchdogAbortCtrl
        || pdfAutoContinueAbortCtrlRef.current !== watchdogAbortCtrl;
      if (superseded) {
        warnLog('[PdfFix] Ignoring superseded auto-continue watchdog timeout; a newer document or run owns the host.');
        return;
      }
      if (pdfFixStep === stepAtStart) {
        warnLog('[PdfFix] Dead-man switch fired: pdfAutoContinueRunning stuck on "' + stepAtStart + '" for 12min with no pipeline heartbeat — clearing.');
        try { pdfAutoContinueAbortRef.current = true; } catch (_) {}
        try { watchdogAbortCtrl.abort(); } catch (_) {}
        if (pdfAutoContinueAbortCtrlRef.current === watchdogAbortCtrl) pdfAutoContinueAbortCtrlRef.current = null;
        setPdfAutoContinueRunning(false);
        // H18 (audit 2026-07-26): clear what this watchdog actually STRANDS. The auto-continue loop
        // sets setPdfFixLoading(true) on every round, but nulling pdfAutoContinueAbortCtrlRef above
        // makes the loop's own finally compute _ownsExit === false; _staleAtExit is also false
        // (unlike the 8-min switch, this one does not bump __alloPdfRunGen), so the loop took
        // NEITHER branch and never called setPdfFixLoading(false). The teacher was told
        // "auto-continue was reset — your latest result is kept" while _remediationBusy stayed true
        // forever, disabling Fix & Verify, Fix Remaining, Additional Sweep, Re-OCR and
        // "Complete final audit", with a fake progress bar over a stale step string.
        setPdfFixLoading(false);
        setPdfFixStep('');
        try { if (typeof _docPipeline?.logHostDiagnostic === 'function') _docPipeline.logHostDiagnostic('Watchdog', 'Auto-continue reset after 12min idle; cleared pdfFixLoading + step so the modal controls re-enable.', { runId: watchdogRunId, documentEpoch: watchdogEpoch }); } catch (_) {}
        if (typeof addToast === 'function') addToast(t('toasts.pdf_fix_appears_stuck_reset') || 'Auto-continue appeared stuck and was reset — your latest result is kept.', 'warning');
      }
    };
    const arm = () => {
      if (id !== null) clearTimeout(id);
      const now = _autoWatchdogNow();
      if (typeof document !== 'undefined' && document.hidden) {
        wasHidden = true;
        id = null;
        timerDueAt = 0;
        return;
      }
      const dueAt = Math.max(lastAcceptedActivityAt + AUTO_IDLE_LIMIT, wakeGraceUntil);
      const delay = Math.max(0, dueAt - now);
      timerDueAt = now + delay;
      id = setTimeout(fire, delay);
    };
    const onActivity = (event) => {
      const detail = event && event.detail;
      if (!detail || detail.documentEpoch !== watchdogEpoch || !detail.runId) return;
      if (pdfDocumentSelectionEpochRef.current !== watchdogEpoch || pdfAutoContinueAbortCtrlRef.current !== watchdogAbortCtrl) return;
      const liveOwner = (typeof window !== 'undefined' && window.__alloActivePdfRemediation) || null;
      if (liveOwner && liveOwner.documentEpoch === watchdogEpoch && liveOwner.runId && liveOwner.runId !== detail.runId) return;
      if (liveOwner && liveOwner.documentEpoch === watchdogEpoch && liveOwner.runId === detail.runId) {
        watchdogRunId = detail.runId;
      } else if (!watchdogRunId) {
        watchdogRunId = detail.runId;
      }
      if (detail.runId !== watchdogRunId) return;
      lastAcceptedActivityAt = _autoWatchdogNow();
      wakeGraceUntil = 0;
      arm();
    };
    const onVisibilityOrPageShow = (event) => {
      const hidden = typeof document !== 'undefined' && !!document.hidden;
      if (hidden) {
        wasHidden = true;
        if (id !== null) clearTimeout(id);
        id = null;
        timerDueAt = 0;
        return;
      }
      if (wasHidden || (event && event.type === 'pageshow')) {
        wasHidden = false;
        wakeGraceUntil = Math.max(wakeGraceUntil, _autoWatchdogNow() + AUTO_WAKE_GRACE_MS);
        arm();
      }
    };
    arm();
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('alloflow:pipeline-warn', onActivity);
    if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', onVisibilityOrPageShow);
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('pageshow', onVisibilityOrPageShow);
    return () => {
      if (id !== null) clearTimeout(id);
      if (typeof window !== 'undefined' && window.removeEventListener) {
        window.removeEventListener('alloflow:pipeline-warn', onActivity);
        window.removeEventListener('pageshow', onVisibilityOrPageShow);
      }
      if (typeof document !== 'undefined' && document.removeEventListener) document.removeEventListener('visibilitychange', onVisibilityOrPageShow);
    };
  },
  checkFidelity({
    _pdfFidelityRepairEpochRef, _pdfFidelityRepairAbortCtrlRef, extractionData, pdfMultiSession,
    addToast, t, getPdfPreviewHtml, capturePdfHtmlCommitToken, isPdfHtmlCommitTokenCurrent,
    retireChunkState, commitPdfFixResultIfCurrent, _buildMissingList, setFidelityResult, pdfFixResult,
    setPdfFixResult, retargetMissingWordsViaGemini, restoreSentencesDeterministic,
    applyWordRestorationInPlace, detectAndHandleDuplicates, setAutoRestoreSummary,
  }) {
    const _repairEpoch = ++_pdfFidelityRepairEpochRef.current;
    const _repairAbortCtrl = typeof AbortController === 'function' ? new AbortController() : null;
    try { if (_pdfFidelityRepairAbortCtrlRef.current) _pdfFidelityRepairAbortCtrlRef.current.abort(); } catch (_) {}
    _pdfFidelityRepairAbortCtrlRef.current = _repairAbortCtrl;
    const _pendingTimers = new Set();
    let _cleanedUp = false;
    const _waitCancelable = (ms) => new Promise((resolve) => {
      if (_cleanedUp || (_repairAbortCtrl && _repairAbortCtrl.signal.aborted)) { resolve(false); return; }
      const tId = setTimeout(() => { _pendingTimers.delete(tId); resolve(!_cleanedUp); }, ms);
      _pendingTimers.add(tId);
    });
    const tid = setTimeout(() => {
      _pendingTimers.delete(tid);
      if (_cleanedUp) return;
      try {
        if (!extractionData || !extractionData.fullText) return;
        if (pdfMultiSession && pdfMultiSession.ranges && pdfMultiSession.totalPages) {
          const covered = new Set();
          (pdfMultiSession.ranges || []).forEach(r => {
            for (let p = (r.start || 1); p <= (r.end || 1); p++) covered.add(p);
          });
          const isFullDoc = covered.size >= pdfMultiSession.totalPages;
          if (!isFullDoc) {
            if (addToast) addToast(t('toasts.auto_fidelity_skipped_more_page'), 'info');
            return;
          }
        }
        const extractText = (htmlOverride) => {
          try {
            const html = (typeof htmlOverride === 'string' && htmlOverride)
              ? htmlOverride
              : ((typeof getPdfPreviewHtml === 'function') ? getPdfPreviewHtml() : '');
            if (!html) return '';
            if (typeof DOMParser !== 'undefined') {
              const parsed = new DOMParser().parseFromString(html, 'text/html');
              return (parsed && parsed.body && parsed.body.textContent) || '';
            }
            return String(html).replace(/<[^>]+>/g, ' ');
          } catch (e) { return ''; }
        };
        const sourceText = extractionData.fullText || '';
        let _repairToken = capturePdfHtmlCommitToken();
        let _workingHtml = String((_repairToken && _repairToken.html) || '');
        let _staleRepairNotified = false;
        const _repairCurrent = () => !!(!_cleanedUp && _repairToken
          && _pdfFidelityRepairEpochRef.current === _repairEpoch
          && !(_repairAbortCtrl && _repairAbortCtrl.signal.aborted)
          && isPdfHtmlCommitTokenCurrent(_repairToken));
        const _discardStaleRepair = () => {
          if (_staleRepairNotified || _cleanedUp) return;
          _staleRepairNotified = true;
          if (addToast) addToast(t('toasts.fidelity_stale_discarded') || 'The document changed during automatic fidelity repair — the stale repair was discarded.', 'info');
        };
        const _commitRepairHtml = (nextHtml, nextChunkState) => {
          if (!_repairCurrent()) { _discardStaleRepair(); return false; }
          let committedChunkState = nextChunkState;
          if (committedChunkState === undefined) {
            const retired = retireChunkState({
              currentHtml: _repairToken.html,
              documentEpoch: _repairToken.documentEpoch,
              signal: _repairAbortCtrl && _repairAbortCtrl.signal,
              shouldAbort: () => !_repairCurrent(),
            });
            if (!retired || retired.stale) { _discardStaleRepair(); return false; }
            committedChunkState = null;
          }
          if (!commitPdfFixResultIfCurrent(_repairToken, (prev) => Object.assign({}, prev, {
            accessibleHtml: nextHtml,
            htmlChars: String(nextHtml || '').length,
            chunkState: committedChunkState,
            chunkWeightedScore: null,
            chunkReport: null,
          }))) {
            _discardStaleRepair(); return false;
          }
          _repairToken = capturePdfHtmlCommitToken();
          _workingHtml = String(nextHtml || '');
          return true;
        };
        const _commitRepairMeta = (updater) => _repairCurrent() && commitPdfFixResultIfCurrent(_repairToken, updater);
        const _verifTelemetryToken = _alloRepairStageTelemetry.defaultCollector.startStage('verification', {
          pageCount: (pdfFixResult && pdfFixResult.pageCount) || 0,
        });
        let _verifTelemetrySettled = false;
        const _finishVerifTelemetry = (status, calls, retries) => {
          if (_verifTelemetrySettled) return;
          _verifTelemetrySettled = true;
          try {
            _alloRepairStageTelemetry.defaultCollector.endStage(_verifTelemetryToken, {
              status,
              calls: calls || 1,
              retries: retries || 0,
              pageCount: (pdfFixResult && pdfFixResult.pageCount) || 0,
            });
          } catch (_) {}
        };
        const remText1 = extractText(_workingHtml);
        const pass1 = _buildMissingList(sourceText, remText1);
        const missing1 = pass1.missing;
        const totalSrc = pass1.totalSrc;
        const beforeFidelity = pass1.fidelity;
        setFidelityResult({ missing: missing1, totalSrc, totalRem: pass1.totalRem, totalMissing: pass1.totalMissing, fidelity: beforeFidelity });
        const _pipelineFlagged = !!(pdfFixResult && pdfFixResult.integrityWarning);
        const _charCoverageOk = !pdfFixResult || (pdfFixResult.integrityCoverage == null) || pdfFixResult.integrityCoverage >= 98;
        if (missing1.length === 0 && !_pipelineFlagged && _charCoverageOk) {
          _finishVerifTelemetry('completed', 1, 0);
          if (addToast) addToast(t('toasts.fidelity_100_words_missing'), 'success');
          try {
            if (typeof setPdfFixResult === 'function' && pdfFixResult) {
              _commitRepairMeta(prev => prev ? Object.assign({}, prev, {
                integrityVerifying: false,
                integrityFinal: {
                  coverage: beforeFidelity,
                  totalSrc: pass1.totalSrc,
                  totalMissing: 0,
                  charCoverage: prev.integrityCoverage != null ? prev.integrityCoverage : null,
                  stagesRan: { retry: 0, sentence: 0, fuzzy: 0, dedup: 0 },
                  verifiedAt: Date.now(),
                }
              }) : prev);
            }
          } catch (e) { /* non-blocking */ }
          return;
        }
        try {
          if (typeof setPdfFixResult === 'function' && pdfFixResult) {
            _commitRepairMeta(prev => prev ? Object.assign({}, prev, { integrityVerifying: true }) : prev);
          }
        } catch (e) { /* non-blocking */ }
        (async () => {
          const stageCounts = { retry: 0, sentence: 0 };
          let _completedFully = false;
          try {
            let currentMissing = missing1;
            try {
              const currentHtml = _workingHtml;
              const stageA = await retargetMissingWordsViaGemini(currentHtml, currentMissing, sourceText, {
                documentEpoch: _repairToken && _repairToken.documentEpoch,
                signal: _repairAbortCtrl && _repairAbortCtrl.signal,
                shouldAbort: () => !_repairCurrent(),
              });
              if (!stageA || stageA.stale || !_repairCurrent()) { _discardStaleRepair(); return; }
              if (stageA && Array.isArray(stageA.restoredViaRetry) && stageA.restoredViaRetry.length > 0 && stageA.html && stageA.html !== currentHtml) {
                stageCounts.retry = stageA.restoredViaRetry.length;
                if (!_commitRepairHtml(stageA.html, stageA.chunkState)) return;
                currentMissing = Array.isArray(stageA.stillMissing) ? stageA.stillMissing : currentMissing;
              }
            } catch (eA) { /* non-blocking */ }
            if (currentMissing.length > 0) {
              try {
                const currentHtml = _workingHtml;
                const stageB = restoreSentencesDeterministic(currentHtml, currentMissing, sourceText);
                if (stageB && Array.isArray(stageB.restoredViaSentence) && stageB.restoredViaSentence.length > 0 && stageB.html && stageB.html !== currentHtml) {
                  stageCounts.sentence = stageB.restoredViaSentence.length;
                  if (!_commitRepairHtml(stageB.html)) return;
                  currentMissing = Array.isArray(stageB.stillMissing) ? stageB.stillMissing : currentMissing;
                }
              } catch (eB) { /* non-blocking */ }
            }
            if (!(await _waitCancelable(200)) || !_repairCurrent()) { _discardStaleRepair(); return; }
            let restoreResult = { restored: [], unplaceable: currentMissing };
            if (currentMissing.length > 0) {
              try {
                const beforeC = _workingHtml;
                const rC = applyWordRestorationInPlace(currentMissing, sourceText, { sourceHtml: beforeC, deferPreviewUpdate: true });
                if (rC) restoreResult = rC;
                if (restoreResult && restoreResult.html && restoreResult.html !== beforeC) {
                  if (!_commitRepairHtml(restoreResult.html)) return;
                }
              } catch (restoreErr) { /* warn already in pipeline */ }
            }
            let dedupResult = { autoRemoved: [], highlighted: [] };
            try {
              const currentHtml = _workingHtml;
              const dedup = detectAndHandleDuplicates(currentHtml, sourceText);
              if (dedup && dedup.html && dedup.html !== currentHtml) {
                if (!_commitRepairHtml(dedup.html)) return;
                dedupResult = { autoRemoved: dedup.autoRemoved || [], highlighted: dedup.highlighted || [] };
              }
            } catch (eD) { /* non-blocking */ }
            if (!(await _waitCancelable(500)) || !_repairCurrent()) { _discardStaleRepair(); return; }
            try {
              const remText2 = extractText(_workingHtml);
              const pass2 = _buildMissingList(sourceText, remText2);
              const missing2 = pass2.missing;
              const afterFidelity = pass2.fidelity;
              setFidelityResult({ missing: missing2, totalSrc: pass2.totalSrc, totalRem: pass2.totalRem, totalMissing: pass2.totalMissing, fidelity: afterFidelity });
              setAutoRestoreSummary({
                restored: (restoreResult && restoreResult.restored) || [],
                unplaceable: (restoreResult && restoreResult.unplaceable) || [],
                beforeFidelity,
                afterFidelity,
              });
              const _fuzzyCount = ((restoreResult && restoreResult.restored) || []).length;
              const _dedupRemovedCount = (dedupResult.autoRemoved || []).length;
              try {
                if (typeof setPdfFixResult === 'function') {
                  _commitRepairMeta(prev => prev ? Object.assign({}, prev, {
                    integrityVerifying: false,
                    integrityFinal: {
                      coverage: afterFidelity,
                      beforeCoverage: beforeFidelity,
                      totalSrc: pass2.totalSrc,
                      totalMissing: pass2.totalMissing,
                      charCoverage: prev.integrityCoverage != null ? prev.integrityCoverage : null,
                      stagesRan: {
                        retry: stageCounts.retry,
                        sentence: stageCounts.sentence,
                        fuzzy: _fuzzyCount,
                        dedup: _dedupRemovedCount,
                      },
                      verifiedAt: Date.now(),
                    }
                  }) : prev);
                }
              } catch (e) { /* non-blocking */ }
              _completedFully = true;
              if (addToast) {
                const fuzzyCount = _fuzzyCount;
                const uCount = ((restoreResult && restoreResult.unplaceable) || []).length;
                const dedupRemoved = _dedupRemovedCount;
                const parts = [];
                if (stageCounts.retry > 0) parts.push(t('pdf_audit.reinserted_ai', { count: stageCounts.retry }) || (stageCounts.retry + ' reinserted (AI)'));
                if (stageCounts.sentence > 0) parts.push(t('pdf_audit.reinserted_sentence', { count: stageCounts.sentence }) || (stageCounts.sentence + ' reinserted (sentence)'));
                if (fuzzyCount > 0) parts.push(t('pdf_audit.reinserted_fuzzy', { count: fuzzyCount }) || (fuzzyCount + ' reinserted (fuzzy)'));
                if (uCount > 0) parts.push(t('pdf_audit.in_recovery_appendix', { count: uCount }) || (uCount + ' in recovery appendix'));
                if (dedupRemoved > 0) parts.push(t(dedupRemoved === 1 ? 'pdf_audit.duplicates_removed_one' : 'pdf_audit.duplicates_removed_other', { count: dedupRemoved }) || (dedupRemoved + ' duplicate' + (dedupRemoved === 1 ? '' : 's') + ' removed'));
                const detail = parts.length > 0 ? ' · ' + parts.join(' · ') : '';
                const msg = t('pdf_audit.fidelity_delta', { before: beforeFidelity, after: afterFidelity, detail }) || ('Fidelity: ' + beforeFidelity + '% → ' + afterFidelity + '%' + detail);
                addToast(msg, afterFidelity >= 99.5 ? 'success' : 'info');
              }
            } catch (e) { /* non-blocking */ }
          } finally {
            _finishVerifTelemetry(_completedFully && _repairCurrent() ? 'completed' : 'cancelled', _completedFully ? 2 : 1, stageCounts.retry > 0 ? 1 : 0);
            _commitRepairMeta(prev => prev && (!prev.integrityFinal || !prev.integrityFinal.verifiedAt) ? { ...prev, integrityVerifying: false } : prev);
          }
        })();
      } catch (outerErr) { /* non-blocking */ }
    }, 200);
    _pendingTimers.add(tid);
    return () => {
      _cleanedUp = true;
      _pendingTimers.forEach((tId) => clearTimeout(tId));
      _pendingTimers.clear();
      try { if (_repairAbortCtrl) _repairAbortCtrl.abort(); } catch (_) {}
      if (_pdfFidelityRepairAbortCtrlRef.current === _repairAbortCtrl) _pdfFidelityRepairAbortCtrlRef.current = null;
      if (_pdfFidelityRepairEpochRef.current === _repairEpoch) _pdfFidelityRepairEpochRef.current += 1;
    };
  },
};
if (typeof window.dispatchEvent === 'function' && typeof window.Event === 'function') {
  window.dispatchEvent(new window.Event('alloflow:pdf-monitor-ready'));
}
