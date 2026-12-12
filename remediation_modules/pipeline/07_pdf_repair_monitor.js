
// Both document pipeline builds register these synchronous effect bodies.
// The React host owns state, activation and cleanup, including before the
// deferred remediation script arrives.
window.AlloModules.PdfRepairMonitor = {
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
    const onExtractionComplete = (e) => { if (!eventIsCurrent(e)) return; setExtractionData(e.detail); setFidelityResult(null); setImageReinsertionReport(null); setAutoRestoreSummary(null); };
    // Diff-viewer applies/reverts change the HTML the fidelity list was
    // computed against — clear it so a stale missing-words list isn't shown
    // (the fidelity panel's check button recomputes on demand).
    const onFidelityStale = (e) => { if (!eventIsCurrent(e)) return; setFidelityResult(null); setAutoRestoreSummary(null); };
    const onFixIssuesDetected = (e) => { if (eventIsCurrent(e)) setFixIssuesList(e.detail); };
    const onImageReinsertionReport = (e) => { if (eventIsCurrent(e)) setImageReinsertionReport(e.detail); };
    const onChunkStart = (e) => { if (!chunkEventIsCurrent(e)) return; setChunkResumePrompt(null); setLiveChunkStream(prev => { const idx = e.detail.index; if (prev.find(c => c.index === idx)) return prev; return [...prev, { ...e.detail, status: 'working' }]; }); };
    const onChunkFixed = (e) => {
      if (!chunkEventIsCurrent(e)) return;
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
    const onChunkRefixed = (e) => { if (chunkEventIsCurrent(e)) setLiveChunkStream(prev => prev.map(c => c.index === e.detail.index ? { ...e.detail, status: 'complete' } : c)); };
    const onSessionComplete = (e) => {
      if (!chunkEventIsCurrent(e)) return;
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
    return () => {
      window.removeEventListener('alloflow:batch-file-outcome', onBatchFileOutcome);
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
      // The shared controller ref can already belong to a replacement loop. Require the
      // captured document/run plus the exact controller instance before stopping anything.
      const liveOwner = (typeof window !== 'undefined'
        && (window.__alloActivePdfRemediation || window.__alloRemediationProgress)) || null;
      const superseded = pdfDocumentSelectionEpochRef.current !== watchdogEpoch
        || !watchdogRunId
        || !liveOwner
        || liveOwner.documentEpoch !== watchdogEpoch
        || liveOwner.runId !== watchdogRunId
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
      const liveOwner = (typeof window !== 'undefined' && window.__alloActivePdfRemediation) || null;
      if (liveOwner && liveOwner.documentEpoch === watchdogEpoch && liveOwner.runId !== detail.runId) return;
      if (!watchdogRunId) watchdogRunId = detail.runId;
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
    const tid = setTimeout(() => {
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
        const extractText = () => {
          try {
            const html = (typeof getPdfPreviewHtml === 'function') ? getPdfPreviewHtml() : '';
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
        const _repairCurrent = () => !!(_repairToken
          && _pdfFidelityRepairEpochRef.current === _repairEpoch
          && !(_repairAbortCtrl && _repairAbortCtrl.signal.aborted)
          && isPdfHtmlCommitTokenCurrent(_repairToken));
        const _discardStaleRepair = () => {
          if (_staleRepairNotified) return;
          _staleRepairNotified = true;
          if (addToast) addToast(t('toasts.fidelity_stale_discarded') || 'The document changed during automatic fidelity repair ? the stale repair was discarded.', 'info');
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
        const remText1 = extractText();
        const pass1 = _buildMissingList(sourceText, remText1);
        const missing1 = pass1.missing;
        const totalSrc = pass1.totalSrc;
        const beforeFidelity = pass1.fidelity;
        setFidelityResult({ missing: missing1, totalSrc, totalRem: pass1.totalRem, totalMissing: pass1.totalMissing, fidelity: beforeFidelity });
        const _pipelineFlagged = !!(pdfFixResult && pdfFixResult.integrityWarning);
        const _charCoverageOk = !pdfFixResult || (pdfFixResult.integrityCoverage == null) || pdfFixResult.integrityCoverage >= 98;
        if (missing1.length === 0 && !_pipelineFlagged && _charCoverageOk) {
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
          try {
          const stageCounts = { retry: 0, sentence: 0 };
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
          setTimeout(() => {
            try {
            if (!_repairCurrent()) { _discardStaleRepair(); return; }
            let restoreResult = { restored: [], unplaceable: currentMissing };
            if (currentMissing.length > 0) {
              try { restoreResult = applyWordRestorationInPlace(currentMissing, sourceText) || restoreResult; }
              catch (restoreErr) { /* warn already in pipeline */ }
              _repairToken = capturePdfHtmlCommitToken();
              _workingHtml = String((_repairToken && _repairToken.html) || '');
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
            setTimeout(() => {
              try {
              if (!_repairCurrent()) { _discardStaleRepair(); return; }
              try {
                const remText2 = extractText();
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
                if (addToast) {
                  const fuzzyCount = _fuzzyCount;
                  const uCount = ((restoreResult && restoreResult.unplaceable) || []).length;
                  const dedupRemoved = _dedupRemovedCount;
                  const dedupFlagged = (dedupResult.highlighted || []).length;
                  const parts = [];
                  if (stageCounts.retry > 0) parts.push(t('pdf_audit.reinserted_ai', { count: stageCounts.retry }) || (stageCounts.retry + ' reinserted (AI)'));
                  if (stageCounts.sentence > 0) parts.push(t('pdf_audit.reinserted_sentence', { count: stageCounts.sentence }) || (stageCounts.sentence + ' reinserted (sentence)'));
                  if (fuzzyCount > 0) parts.push(t('pdf_audit.reinserted_fuzzy', { count: fuzzyCount }) || (fuzzyCount + ' reinserted (fuzzy)'));
                  if (uCount > 0) parts.push(t('pdf_audit.in_recovery_appendix', { count: uCount }) || (uCount + ' in recovery appendix'));
                  if (dedupRemoved > 0) parts.push(t(dedupRemoved === 1 ? 'pdf_audit.duplicates_removed_one' : 'pdf_audit.duplicates_removed_other', { count: dedupRemoved }) || (dedupRemoved + ' duplicate' + (dedupRemoved === 1 ? '' : 's') + ' removed'));
                  const detail = parts.length > 0 ? ' · ' + parts.join(' · ') : '';
                  const msg = t('pdf_audit.fidelity_delta', { before: beforeFidelity, after: afterFidelity, detail }) || ('Fidelity: ' + beforeFidelity + '% → ' + afterFidelity + '%' + detail); // renamed off 'pdf_audit.fidelity' — that key is now the fidelity-section GROUP (collision caused the React-child crash)
                  addToast(msg, afterFidelity >= 99.5 ? 'success' : 'info');
                }
              } catch (e) { /* non-blocking */ }
              } finally {
                _commitRepairMeta(prev => prev && (!prev.integrityFinal || !prev.integrityFinal.verifiedAt) ? { ...prev, integrityVerifying: false } : prev);
              }
            }, 500);
            } finally {
              _commitRepairMeta(prev => prev && (!prev.integrityFinal || !prev.integrityFinal.verifiedAt) ? { ...prev, integrityVerifying: false } : prev);
            }
          }, 200);
          } finally {
            _commitRepairMeta(prev => prev && (!prev.integrityFinal || !prev.integrityFinal.verifiedAt) ? { ...prev, integrityVerifying: false } : prev);
          }
        })();
      } catch (outerErr) { /* non-blocking */ }
    }, 200);
    return () => {
      clearTimeout(tid);
      try { if (_repairAbortCtrl) _repairAbortCtrl.abort(); } catch (_) {}
      if (_pdfFidelityRepairAbortCtrlRef.current === _repairAbortCtrl) _pdfFidelityRepairAbortCtrlRef.current = null;
      if (_pdfFidelityRepairEpochRef.current === _repairEpoch) _pdfFidelityRepairEpochRef.current += 1;
    };
  },
};
if (typeof window.dispatchEvent === 'function' && typeof window.Event === 'function') {
  window.dispatchEvent(new window.Event('alloflow:pdf-monitor-ready'));
}
