var _alloE2PropT = null;
function _alloE2T(key, fallback, params) {
  var fn = (typeof _alloE2PropT === 'function' ? _alloE2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  var val = null;
  if (fn) {
    try { val = params !== undefined ? fn(key, params) : fn(key); } catch (_) { val = null; }
  }
  var out = (typeof val === 'string' && val.trim() && val !== key) ? val : fallback;
  if (params && typeof params === 'object' && typeof out === 'string') {
    Object.keys(params).forEach(function (name) { out = out.split('{' + name + '}').join(String(params[name])); });
  }
  return out;
}
/**
 * AlloFlow — Research Hub Educator Dashboard (V2)
 *
 * Self-registers via window.ResearchHub.registerEducatorView(...) on load.
 * READ-ONLY by contract: the Hub does not pass setJournal in ctx, so a teacher
 * cannot accidentally mutate a student's session through this view.
 *
 * Implements docs/research_hub_educator_dashboard_spec.md. Grades INQUIRY
 * TRAJECTORIES, not surface artifact polish:
 *   1. Did the model / position / design get narrower under pressure?
 *      (versioned artifacts + revision logs)
 *   2. Did the student loop back when evidence demanded it?
 *      (loopBacks[] count + whyChipId distribution)
 *   3. Did sources fail SIFT or get tier-downgraded?
 *      (sources[].sift.tierHistory[]) — downgrades are GOOD data
 *   4. Did AI usage stay scaffolding-shaped?
 *      (aiHistory[] gate_reasons + per-touchpoint distribution)
 *
 * Renders only what the active lane has data for; empty states explain what
 * the trajectory would show once the student has done work.
 */
(function initResearchHubEducator(retriesLeft) {
  'use strict';
  if (typeof window === 'undefined') return;
  if (window.AlloModules && window.AlloModules.ResearchHubEducator && window.AlloModules.ResearchHubEducator.__tier >= 2) {
    console.log('[CDN] ResearchHubEducator already loaded, skipping');
    return;
  }
  // Loader visibility: stamp a key immediately (the real { __tier: 2 } lands
  // at registration) so a legitimate defer isn't misread by loadModule() as a
  // failed load — which used to trigger a pointless GitHub-raw double-fetch.
  window.AlloModules = window.AlloModules || {};
  if (!window.AlloModules.ResearchHubEducator) window.AlloModules.ResearchHubEducator = { __pending: true };
  if (!window.ResearchHub || typeof window.ResearchHub.registerEducatorView !== 'function') {
    // The hub and its plugins load concurrently, so completion order is
    // network-dependent. NOTE: this branch used `arguments.callee`, which
    // THROWS in the strict-mode build the moment this file beats the hub —
    // recurse via the named IIFE instead, bounded so a permanently missing
    // hub can't spin forever.
    if (retriesLeft === undefined) retriesLeft = 50; // ≈10s at 200ms
    if (retriesLeft <= 0) {
      if (window.AlloModules.ResearchHubEducator && window.AlloModules.ResearchHubEducator.__pending) {
        delete window.AlloModules.ResearchHubEducator;
      }
      console.error('[ResearchHubEducator] window.ResearchHub never became available — giving up');
      return;
    }
    console.warn('[ResearchHubEducator] window.ResearchHub.registerEducatorView not yet available — deferring');
    setTimeout(function () { initResearchHubEducator(retriesLeft - 1); }, 200);
    return;
  }

  var React = window.React;
  if (!React) {
    if (window.AlloModules.ResearchHubEducator && window.AlloModules.ResearchHubEducator.__pending) {
      delete window.AlloModules.ResearchHubEducator;
    }
    console.error('[ResearchHubEducator] React not found');
    return;
  }
  var useState = React.useState;
  var useMemo = React.useMemo;
  var useRef = React.useRef;
  var useEffect = React.useEffect;

  function useEducatorBionic() {
    var hookRef = useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : function () { return false; });
    var on = false;
    try { on = !!hookRef.current(); } catch (_) { on = false; }
    return function (s) {
      return (on && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function') ? window.__alloBionicReact(s) : s;
    };
  }

  function edScalar(value) {
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
    if (typeof value === 'boolean') return String(value);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return '';
    var keys = ['label', 'name', 'title', 'text', 'value', 'id'];
    for (var i = 0; i < keys.length; i++) {
      if (typeof value[keys[i]] === 'string' && value[keys[i]].trim()) return value[keys[i]];
    }
    return '';
  }

  function edArr(value) {
    return Array.isArray(value) ? value.filter(function (item) { return item && typeof item === 'object'; }) : [];
  }

  function _scrubEducatorPii(text) {
    return String(text == null ? '' : text)
      .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email redacted]')
      .replace(/(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\b\d{3})[-.\s]\d{3}[-.\s]\d{4}\b/g, '[phone redacted]')
      .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[id redacted]')
      .replace(/\b(?:sk-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{20,}|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{20,}|eyJ[A-Za-z0-9_-]{12,}\.eyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}|Bearer\s+[A-Za-z0-9._-]{16,})\b/g, '[token redacted]');
  }

  function safeAuditJournal(j) {
    var helper = window.ResearchHub && window.ResearchHub.helpers && window.ResearchHub.helpers.buildInquiryAudit;
    if (typeof helper !== 'function') return null;
    try { return helper(j); } catch (_) { return null; }
  }

  function evaluateForeclosureCoda(j, composition) {
    var coda = edScalar(composition && composition.foreclosureCodaText).trim();
    var codaLower = coda.toLowerCase();
    var av = edArr(j.absentVoices).filter(function (a) { return edScalar(a.whoseVoiceText).trim().length > 0; });
    var avMissing = av.filter(function (a) {
      var probe = edScalar(a.whoseVoiceText).trim().slice(0, 20).toLowerCase();
      return probe && codaLower.indexOf(probe) === -1;
    }).length;
    var snaps = edArr(j.positionalitySnapshots);
    var latestPos = snaps.length ? snaps[snaps.length - 1] : null;
    var obscuring = edScalar(latestPos && latestPos.obscuringField).trim();
    var obscuringChecked = !!obscuring;
    var obscuringMissing = obscuringChecked && codaLower.indexOf(obscuring.slice(0, 20).toLowerCase()) === -1;
    var hp = (j.humanitiesPosition && typeof j.humanitiesPosition === 'object') ? j.humanitiesPosition : null;
    var limits = edScalar(hp && hp.whatThisClaimDoesNotSpeakTo).trim();
    var limitsChecked = !!limits;
    var limitsMissing = limitsChecked && codaLower.indexOf(limits.slice(0, 20).toLowerCase()) === -1;
    return {
      isEmpty: !coda,
      avTotal: av.length,
      avMissing: avMissing,
      obscuringChecked: obscuringChecked,
      obscuringMissing: obscuringMissing,
      limitsChecked: limitsChecked,
      limitsMissing: limitsMissing,
      complete: !!coda && avMissing === 0 && !obscuringMissing && !limitsMissing,
    };
  }

  function buildInquirySummaryText(j) {
    var safeJ = (j && typeof j === 'object') ? j : {};
    var snaps = edArr(safeJ.modelSnapshots).length;
    var builds = edArr(safeJ.buildLog).length;
    var failLoops = edArr(safeJ.failureLog).length;
    var links = edArr(safeJ.claimEvidenceLinks).length;
    var sources = edArr(safeJ.sources).length;
    var loops = edArr(safeJ.loopBacks).length;
    var aiHist = edArr(safeJ.aiHistory);
    var aiBlocked = aiHist.filter(function (h) { return h.blocked; }).length;
    var aiDone = aiHist.length - aiBlocked;
    var qText = edScalar(safeJ.questionTitle).trim();
    var lines = [
      'Inquiry Health Summary (Read-Only Trajectory)',
      'Question: ' + (qText ? _scrubEducatorPii(clip(qText, 120)) : '(not authored yet)'),
      'Lane: ' + laneLabel(safeJ.activeLane) + ' | Approach: ' + methodPackLabel(safeJ.activeMethodPack) + (edScalar(safeJ.activeStage) ? ' | Stage: ' + edScalar(safeJ.activeStage) : ''),
      'Loop-backs: ' + loops + ' | Model snapshots: ' + snaps + ' | Builds: ' + builds + ' (' + failLoops + ' failure loops)',
      'Sources: ' + sources + ' | Claim-evidence links: ' + links + ' | Approved tool artifacts: ' + edArr(safeJ.capturedArtifacts).length,
      'AI scaffolding: ' + aiDone + ' completed, ' + aiBlocked + ' gated (student-first)',
      'Note: Grade inquiry trajectories (revisions, loop-backs, and source vetting), not surface polish.'
    ];
    return lines.join('\n');
  }

  function buildConferencePrompts(j, audit) {
    var safeJ = (j && typeof j === 'object') ? j : {};
    var prompts = [];
    var loops = edArr(safeJ.loopBacks);
    var snaps = edArr(safeJ.modelSnapshots);
    var builds = edArr(safeJ.buildLog);
    var failLoops = edArr(safeJ.failureLog);
    var weightLog = edArr(safeJ.criteriaWeightLog);
    var probes = edArr(safeJ.framingProbes);
    var compositions = edArr(safeJ.compositions);
    var pasteEvents = edArr(safeJ.authorshipLog);
    var sources = edArr(safeJ.sources);
    if (loops.length === 0 && (snaps.length > 0 || builds.length > 0 || edArr(safeJ.claimEvidenceLinks).length > 0)) {
      prompts.push({
        signal: _alloE2T("research_hub_ed.ui.conf_sig_no_loops", "No loop-backs recorded yet"),
        question: _alloE2T("research_hub_ed.ui.conf_q_no_loops", "Which part of your evidence or testing felt most uncertain, and what might change if you revisited an earlier stage?"),
      });
    }
    if (weightLog.some(function (e) { return e.afterMatrixFilled; })) {
      prompts.push({
        signal: _alloE2T("research_hub_ed.ui.conf_sig_weights", "Criteria weights changed after scoring"),
        question: _alloE2T("research_hub_ed.ui.conf_q_weights", "Walk me through what new stakeholder need or test finding led you to adjust those weights after filling out the matrix."),
      });
    }
    if (probes.length > 0 && probes.every(function (p) { return p.verdict === 'warrant_survives'; }) && !probes.some(function (p) { return typeof p.allSurvivesJustification === 'string' && p.allSurvivesJustification.trim().length >= 120; })) {
      prompts.push({
        signal: _alloE2T("research_hub_ed.ui.conf_sig_all_survives", "All framing probes marked 'survives' without justification"),
        question: _alloE2T("research_hub_ed.ui.conf_q_all_survives", "Pick one alternative framing: under what concrete evidence or perspective would your claim need to narrow its scope?"),
      });
    }
    if (compositions.some(function (c) { return !evaluateForeclosureCoda(safeJ, c).complete; })) {
      prompts.push({
        signal: _alloE2T("research_hub_ed.ui.conf_sig_coda", "Foreclosure Coda missing one or more anchors"),
        question: _alloE2T("research_hub_ed.ui.conf_q_coda", "Which absent voices, standpoint limits, or boundaries from your earlier notes still need to be named in your closing coda?"),
      });
    }
    if (pasteEvents.length > 0) {
      prompts.push({
        signal: _alloE2T("research_hub_ed.ui.conf_sig_paste", "Paste events logged in composition"),
        question: _alloE2T("research_hub_ed.ui.conf_q_paste", "Tell me in your own words how the pasted passage fits your argument and how you checked its source."),
      });
    }
    if (audit && Array.isArray(audit.issues) && audit.issues.length > 0) {
      prompts.push({
        signal: _alloE2T("research_hub_ed.ui.conf_sig_audit", "{count} reasoning audit item(s) open", { count: audit.issues.length }),
        question: _alloE2T("research_hub_ed.ui.conf_q_audit", "Which open evidence or warrant gap feels most important to tackle next before you finalize?"),
      });
    }
    if (snaps.length >= 2 || failLoops.length >= 1) {
      prompts.push({
        signal: _alloE2T("research_hub_ed.ui.conf_sig_revision", "Active revision trajectory present"),
        question: _alloE2T("research_hub_ed.ui.conf_q_revision", "Point to the moment between version 1 and your latest version where evidence changed your mind the most."),
      });
    }
    if (!prompts.length && sources.length === 0) {
      prompts.push({
        signal: _alloE2T("research_hub_ed.ui.conf_sig_early", "Early inquiry stage"),
        question: _alloE2T("research_hub_ed.ui.conf_q_early", "What initial observation, stakeholder need, or source do you want to examine first — and how will you record what surprises you?"),
      });
    }
    return prompts;
  }

  function buildConferenceBriefMarkdown(j, audit, prompts) {
    var safeJ = (j && typeof j === 'object') ? j : {};
    var clean = function (val) { return _scrubEducatorPii(edScalar(val)).replace(/\r?\n+/g, ' ').trim(); };
    var lines = [
      '# Inquiry Conference Evidence Brief (Read-Only)',
      '',
      '- **Date:** ' + new Date().toISOString().slice(0, 10),
      '- **Question:** ' + (clean(safeJ.questionTitle) || '(not authored yet)'),
      '- **Reading band:** ' + (clean(safeJ.devLevel) || '6_8'),
      '- **Lane / Approach:** ' + clean(laneLabel(safeJ.activeLane)) + ' / ' + clean(methodPackLabel(safeJ.activeMethodPack)),
      '',
      '## Process Trajectory Snapshot',
      '- **Loop-backs:** ' + edArr(safeJ.loopBacks).length,
      '- **Model snapshots:** ' + edArr(safeJ.modelSnapshots).length + ' | **Builds:** ' + edArr(safeJ.buildLog).length + ' | **Failure loops:** ' + edArr(safeJ.failureLog).length,
      '- **Sources:** ' + edArr(safeJ.sources).length + ' | **Claim-evidence links:** ' + edArr(safeJ.claimEvidenceLinks).length + ' | **Tool artifacts:** ' + edArr(safeJ.capturedArtifacts).length,
      '- **Framing probes:** ' + edArr(safeJ.framingProbes).length + ' | **Positionality snapshots:** ' + edArr(safeJ.positionalitySnapshots).length,
      ''
    ];
    if (audit && Array.isArray(audit.issues) && audit.issues.length) {
      lines.push('## Open Evidence & Reasoning Audit Items');
      audit.issues.forEach(function (issue) {
        if (!issue) return;
        lines.push('- **' + (issue.severity === 'action' ? 'Address' : 'Review') + ':** ' + clean(issue.message));
      });
      lines.push('');
    }
    if (Array.isArray(prompts) && prompts.length) {
      lines.push('## Suggested 1-on-1 Conferencing Questions');
      prompts.forEach(function (p, i) {
        lines.push((i + 1) + '. _' + clean(p.signal) + ':_ ' + clean(p.question));
      });
      lines.push('');
    }
    lines.push('_Reminder: Assess inquiry trajectories (revisions, loop-backs, source vetting, and honest limits), not surface polish or AI call count._');
    return lines.join('\n');
  }

  function copyWithTextareaFallback(value) {
    var ta = null;
    var prevFocus = (typeof document !== 'undefined') ? document.activeElement : null;
    try {
      ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.setAttribute('aria-hidden', 'true');
      ta.setAttribute('tabindex', '-1');
      ta.setAttribute('aria-label', 'Clipboard copy helper');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta);
      ta.select();
      return !!document.execCommand('copy');
    } catch (_) {
      return false;
    } finally {
      if (ta && ta.parentNode) { try { ta.parentNode.removeChild(ta); } catch (_) {} }
      if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus(); } catch (_) {}
      }
    }
  }

  function copyTextSafely(text) {
    var value = String(text || '');
    if (!value) return Promise.resolve(false);
    var tryClipboardAndFallback = function () {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        return navigator.clipboard.writeText(value).then(function () { return true; }, function () {
          return copyWithTextareaFallback(value);
        });
      }
      return Promise.resolve(copyWithTextareaFallback(value));
    };
    if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
      try {
        return Promise.resolve(window.alloCopyText(value)).then(function (ok) {
          return ok ? true : tryClipboardAndFallback();
        }, function () {
          return tryClipboardAndFallback();
        });
      } catch (_) {}
    }
    return tryClipboardAndFallback();
  }

  // ───────────────────────────────────────────────────────────────────────
  // Small helpers
  // ───────────────────────────────────────────────────────────────────────
  function fmtTime(ts) {
    var n = typeof ts === 'number' ? ts : Date.parse(String(ts || ''));
    if (!Number.isFinite(n) || n <= 0) return '?';
    try { return new Date(n).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
    catch (_) { return '?'; }
  }
  function fmtDuration(ms) {
    if (typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0) return '0 min';
    var min = Math.round(ms / 60000);
    if (min < 60) return min + ' min';
    if (min < 1440) return Math.floor(min / 60) + 'h ' + (min % 60) + 'm';
    var days = Math.floor(min / 1440);
    var remHrs = Math.floor((min % 1440) / 60);
    return days + 'd ' + remHrs + 'h';
  }
  function laneLabel(id) {
    var safe = edScalar(id);
    if (safe === 'scientific') return _alloE2T("research_hub_ed.ui.lane_scientific", "Scientific Inquiry");
    if (safe === 'engineering') return _alloE2T("research_hub_ed.ui.lane_engineering", "Engineering Design");
    if (safe === 'humanities') return _alloE2T("research_hub_ed.ui.lane_humanities", "Humanities & Social Research");
    return safe || _alloE2T("research_hub_ed.ui.no_active_lane", "no active lane");
  }
  function methodPackLabel(id) {
    var labels = {
      scientific_investigation: 'Scientific Investigation',
      engineering_design: 'Engineering Design',
      humanistic_interpretation: 'Humanistic Interpretation',
      community_qualitative: 'Community & Qualitative Inquiry',
      civic_policy: 'Civic & Policy Inquiry',
      creative_cultural: 'Creative & Cultural Inquiry',
    };
    return (typeof id === 'string' && Object.prototype.hasOwnProperty.call(labels, id) ? labels[id] : edScalar(id)) || _alloE2T("research_hub_ed.ui.no_approach_selected", "no approach selected");
  }
  function clip(s, n) {
    var str = edScalar(s);
    if (!str) return '';
    return str.length <= n ? str : str.slice(0, n) + '…';
  }

  // ───────────────────────────────────────────────────────────────────────
  // Header — student / question / lane / active time / loop-back count
  // ───────────────────────────────────────────────────────────────────────
  function DashboardHeader(props) {
    var j = props.journal || {};
    var startMs = (typeof j.sessionStartedAt === 'number' && Number.isFinite(j.sessionStartedAt)) ? j.sessionStartedAt
      : (typeof j.createdAt === 'number' && Number.isFinite(j.createdAt)) ? j.createdAt : Date.now();
    var elapsed = Math.max(0, Date.now() - startMs);
    var stageStr = edScalar(j.activeStage);
    var devStr = edScalar(j.devLevel);
    return (
      <div className="rhe-header" style={{
        padding: '14px 16px', borderRadius: '14px',
        backgroundColor: '#1e293b',
        backgroundImage: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
        color: '#fff',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        gap: '12px', flexWrap: 'wrap',
      }}>
        <div style={{ flex: 1, minWidth: '220px' }}>
          <h3 style={{ margin: 0, fontSize: '12px', color: '#e2e8f0', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{_alloE2T("research_hub_ed.ui.inquiry_health", "Inquiry Health")}</h3>
          <div style={{ fontSize: '15px', fontWeight: 800, marginTop: '2px' }}>
            {edScalar(j.questionTitle) ? clip(j.questionTitle, 80) : <em style={{ color: '#e2e8f0' }}>{_alloE2T("research_hub_ed.ui.no_question_authored_yet", "(no question authored yet)")}</em>}
          </div>
          <div style={{ fontSize: '12px', color: '#f1f5f9', marginTop: '4px' }}>{_alloE2T("research_hub_ed.ui.lane", "Lane:")} <strong>{laneLabel(j.activeLane)}</strong>
            <span> {_alloE2T("research_hub_ed.ui.approach", "· Approach:")} <strong>{methodPackLabel(j.activeMethodPack)}</strong></span>
            {stageStr && (<span> {_alloE2T("research_hub_ed.ui.stage", "· Stage:")} <strong>{stageStr}</strong></span>)}
            {devStr && (<span> {_alloE2T("research_hub_ed.ui.band", "· Band:")} <strong>{devStr.replace('_', '–').toUpperCase()}</strong></span>)}
            <span> {_alloE2T("research_hub_ed.ui.active", "· Active:")} <strong>{fmtDuration(elapsed)}</strong></span>
            <span> {_alloE2T("research_hub_ed.ui.loop_backs", "· Loop-backs:")} <strong>{edArr(j.loopBacks).length}</strong></span>
          </div>
        </div>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Grading principle banner — anchors every other panel
  // ───────────────────────────────────────────────────────────────────────
  function GradingPrincipleBanner() {
    var bt = useEducatorBionic();
    return (
      <div className="rhe-callout" data-help-key="research_hub_educator_grading_principle" style={{
        padding: '12px 14px', borderRadius: '12px',
        background: '#ecfdf5', border: '1px solid #6ee7b7',
        fontSize: '13px', color: '#065f46', lineHeight: 1.55,
      }}>
        <strong>
          <span aria-hidden="true">{'\u{1F3AF} '}</span>{_alloE2T("research_hub_ed.ui.grade_from_the_trajectories_below", "Grade FROM the trajectories below.")}</strong>{' '}{bt(_alloE2T("research_hub_ed.ui.a_clean_walk_through_every_stage", "A clean walk through every stage with zero loop-backs is"))}{' '}
        <strong>{_alloE2T("research_hub_ed.ui.worse", "worse")}</strong> {bt(_alloE2T("research_hub_ed.ui.inquiry_than_three_failure_loops_with", "inquiry than three failure-loops with measured revisions. Polish is not rigor. Loop-backs, qualifier contractions, and source tier downgrades are evidence of real thinking — never penalize them."))}</div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Scientific lane — model trajectory
  // ───────────────────────────────────────────────────────────────────────
  function ModelTrajectoryPanel(props) {
    var j = props.journal || {};
    var snaps = edArr(j.modelSnapshots);
    var claims = edArr(j.claims);
    var evidenceCards = edArr(j.evidenceCards);
    var surpriseCount = evidenceCards.filter(function (e) { return !!e.surprise; }).length;
    if (snaps.length === 0 && claims.length === 0 && evidenceCards.length === 0) {
      return EmptyTrajectory(_alloE2T("research_hub_ed.ui.model_trajectory", "Model trajectory"), _alloE2T("research_hub_ed.ui.no_model_snapshots_yet", "No model snapshots yet. The student has not saved a model yet."));
    }
    var firstSnap = snaps.length > 0 ? snaps[0] : null;
    var lastSnap = snaps.length > 1 ? snaps[snaps.length - 1] : null;
    return (
      <Panel title={_alloE2T("research_hub_ed.ui.model_trajectory", "Model trajectory")} subtitle={snaps.length + (" " + _alloE2T("research_hub_ed.ui.snapshot_s", "snapshot(s)")) + (surpriseCount > 0 ? ' · ' + surpriseCount + ' ' + _alloE2T("research_hub_ed.ui.surprise_obs", "surprise observation(s)") : '')}>
        {snaps.length > 0 ? (
          <div tabIndex={0} role="region" aria-label={_alloE2T("research_hub_ed.ui.model_snapshot_timeline", "Model snapshot timeline")} style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '6px' }}>
            {snaps.map(function (s, i) {
              var prior = i > 0 ? snaps[i - 1] : null;
              var hasLoopOrigin = !!(s.loopBackOrigin && s.loopBackOrigin.fromStage);
              var confDelta = prior && edScalar(prior.confidence) !== edScalar(s.confidence) ?
                (edScalar(prior.confidence) + ' → ' + edScalar(s.confidence)) : null;
              return (
                <div key={s.id || i} className="rhe-subcard" style={{
                  flexShrink: 0, padding: '8px 10px', borderRadius: '10px',
                  background: '#fff', border: '1px solid ' + (hasLoopOrigin ? '#a855f7' : '#cbd5e1'),
                  minWidth: '160px', maxWidth: '240px',
                }}>
                  <div style={{ fontSize: '12px', color: '#7c3aed', fontWeight: 800 }}>
                    v{edScalar(s.v) || (i + 1)}{hasLoopOrigin && <React.Fragment><span aria-hidden="true" style={{ marginInlineStart: '4px' }}>{'\u{1F501}'}</span><span className="rhe-sr-only"> ({_alloE2T("research_hub_ed.ui.from_loop_back", "created after loop-back")})</span></React.Fragment>}
                    <span style={{ color: '#475569', fontWeight: 400, marginInlineStart: '6px' }}>· {fmtTime(s.ts)}</span>
                  </div>
                  <div style={{ marginTop: '4px', fontSize: '12px', color: '#1e293b', lineHeight: 1.4,
                    display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {edScalar(s.text)}
                  </div>
                  <div style={{ marginTop: '4px', fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.confidence", "confidence:")} {edScalar(s.confidence) || '?'}
                    {confDelta && <span style={{ marginInlineStart: '6px', color: '#7c3aed', fontStyle: 'italic' }}>({confDelta})</span>}
                  </div>
                  {edScalar(s.knownUnknowns) && (
                    <div style={{ marginTop: '4px', fontSize: '12px', color: '#475569', fontStyle: 'italic' }}>{_alloE2T("research_hub_ed.ui.unknowns", "unknowns:")} {clip(s.knownUnknowns, 60)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ margin: '0 0 6px', fontSize: '12px', color: '#475569', fontStyle: 'italic' }}>{_alloE2T("research_hub_ed.ui.no_snapshots_with_claims", "No model snapshots saved yet; recorded claims or evidence appear below.")}</p>
        )}
        {firstSnap && lastSnap && (
          <details className="rhe-subcard" data-educator-model-delta="true" style={{ marginTop: '8px', padding: '8px 10px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #cbd5e1' }}>
            <summary style={{ cursor: 'pointer', fontSize: '12px', fontWeight: 800, color: '#334155', minHeight: '44px', display: 'flex', alignItems: 'center' }}>
              {_alloE2T("research_hub_ed.ui.compare_first_latest_model", "Compare v1 vs latest model & known unknowns")}
            </summary>
            <div style={{ marginTop: '6px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px', fontSize: '12px', color: '#334155' }}>
              <div><strong>v{edScalar(firstSnap.v) || 1}:</strong> {clip(firstSnap.text, 240) || '—'}</div>
              <div><strong>v{edScalar(lastSnap.v) || snaps.length}:</strong> {clip(lastSnap.text, 240) || '—'}</div>
            </div>
            {snaps.some(function (s) { return edScalar(s.knownUnknowns).trim(); }) && (
              <div style={{ marginTop: '6px', fontSize: '12px', color: '#475569' }}>
                <strong>{_alloE2T("research_hub_ed.ui.documented_unknowns", "Documented known unknowns:")}</strong>{' '}
                {snaps.map(function (s) { return edScalar(s.knownUnknowns).trim(); }).filter(Boolean).slice(-3).join(' · ')}
              </div>
            )}
          </details>
        )}
        {claims.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.final_claims", "Final claims (")}{claims.length}):</strong>
            <ul style={{ margin: '4px 0 0', paddingInlineStart: '20px', fontSize: '12px', color: '#1e293b' }}>
              {claims.map(function (c, i) {
                var lbl = edScalar(c.label);
                return (
                  <li key={c.id || i}>
                    {clip(c.text, 100)}
                    {lbl && (<span style={{ marginInlineStart: '6px', color: c.staleLabel ? '#92400e' : '#166534', fontWeight: 700 }}>
                      [{lbl}{c.staleLabel ? (" " + _alloE2T("research_hub_ed.ui.stale", "— STALE")) : ''}]
                    </span>)}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <Note>{_alloE2T("research_hub_ed.ui.v_1_vs_v_n_delta", "v:1 vs v:N delta is the artifact — not v:N alone. Confidence movement (high→medium IS revision) and")} <span aria-hidden="true">{'\u{1F501}'}</span> {_alloE2T("research_hub_ed.ui.loop_origin_badges_show_real_thinking", "loop-origin badges show real thinking.")}</Note>
      </Panel>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Engineering lane — build × failure trajectory
  // ───────────────────────────────────────────────────────────────────────
  function BuildTestTrajectoryPanel(props) {
    var j = props.journal || {};
    var builds = edArr(j.buildLog);
    var runs = edArr(j.testRun);
    var failureLog = edArr(j.failureLog);
    var criteriaWeightLog = edArr(j.criteriaWeightLog);
    var designClaims = edArr(j.designClaims);
    var tradeOffs = edArr(j.tradeOffLedger);
    var stakeholder = (j.stakeholderProfile && typeof j.stakeholderProfile === 'object') ? j.stakeholderProfile : null;
    if (builds.length === 0 && failureLog.length === 0 && criteriaWeightLog.length === 0 && designClaims.length === 0 && tradeOffs.length === 0) {
      return EmptyTrajectory(_alloE2T("research_hub_ed.ui.build_failure_trajectory", "Build × failure trajectory"), _alloE2T("research_hub_ed.ui.no_build_logs_yet", "No build logs yet. The student has not logged a build yet."));
    }
    var weightGameFlag = criteriaWeightLog.some(function (e) { return !!e.afterMatrixFilled; });
    return (
      <Panel title={_alloE2T("research_hub_ed.ui.build_failure_trajectory", "Build × failure trajectory")} subtitle={builds.length + (" " + _alloE2T("research_hub_ed.ui.build_s", "build(s),") + " ") + failureLog.length + (" " + _alloE2T("research_hub_ed.ui.failure_loop_s", "failure-loop(s)"))}>
        {stakeholder && (
          <div className="rhe-callout" style={{ marginBottom: '8px', padding: '7px 9px', borderRadius: '8px', background: '#fffbeb', border: '1px solid #fcd34d', fontSize: '12px', color: '#92400e' }}>
            <strong>{_alloE2T("research_hub_ed.ui.stakeholder_grounding", "Stakeholder grounding:")}</strong> {clip(stakeholder.name || stakeholder.group, 60) || _alloE2T("research_hub_ed.ui.unnamed_stakeholder", "unnamed")}
            {edScalar(stakeholder.epistemicStatus) && <span> · {_alloE2T("research_hub_ed.ui.basis", "basis:")} <strong>{edScalar(stakeholder.epistemicStatus)}</strong></span>}
            {edScalar(stakeholder.accessNote) && <span> ({edScalar(stakeholder.accessNote).replace(/_/g, ' ')})</span>}
          </div>
        )}
        {builds.length > 0 && (
          <div tabIndex={0} role="region" aria-label={_alloE2T("research_hub_ed.ui.build_iteration_timeline", "Build iteration timeline")} style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '6px' }}>
            {builds.map(function (b, bi) {
              var bRuns = runs.filter(function (r) { return r.buildLogV === b.v; });
              var passes = bRuns.filter(function (r) { return r.passed === true || r.pass === true; }).length;
              var fails = bRuns.filter(function (r) { return r.passed === false || r.pass === false; }).length;
              var hasLoopOrigin = !!(b.loopBackOrigin && b.loopBackOrigin.fromStage);
              var linkedFail = failureLog.filter(function (f) {
                return bRuns.some(function (r) { return r.id && r.id === f.fromTestRunId; });
              }).length;
              return (
                <div key={b.id || b.v || bi} className="rhe-subcard" style={{
                  flexShrink: 0, padding: '8px 10px', borderRadius: '10px',
                  background: '#fff', border: '1px solid ' + (hasLoopOrigin ? '#b45309' : '#cbd5e1'),
                  minWidth: '160px', maxWidth: '220px',
                }}>
                  <div style={{ fontSize: '12px', color: '#b45309', fontWeight: 800 }}>
                    v{edScalar(b.v) || (bi + 1)}{hasLoopOrigin && <React.Fragment><span aria-hidden="true" style={{ marginInlineStart: '4px' }}>{'\u{1F501}'}</span><span className="rhe-sr-only"> ({_alloE2T("research_hub_ed.ui.from_loop_back", "created after loop-back")})</span></React.Fragment>}
                    <span style={{ color: '#475569', fontWeight: 400, marginInlineStart: '6px' }}>· {fmtTime(b.ts)}</span>
                  </div>
                  <div style={{ marginTop: '4px', fontSize: '12px', color: '#1e293b', lineHeight: 1.4,
                    display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {edScalar(b.buildText) || edScalar(b.notes)}
                  </div>
                  <div style={{ marginTop: '4px', display: 'flex', gap: '6px', fontSize: '12px' }}>
                    {passes > 0 && (<span style={{ color: '#166534', fontWeight: 700 }}>{passes} {_alloE2T("research_hub_ed.ui.pass", "pass")}</span>)}
                    {fails > 0 && (<span style={{ color: '#991b1b', fontWeight: 700 }}>{fails} {_alloE2T("research_hub_ed.ui.fail", "fail")}</span>)}
                    {linkedFail > 0 && (<span style={{ color: '#92400e', fontWeight: 700 }}><span aria-hidden="true">{'\u{1F501} '}</span>{linkedFail}</span>)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {failureLog.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.failure_loops", "Failure loops (")}{failureLog.length}):</strong>
            <ul style={{ margin: '4px 0 0', paddingInlineStart: '20px', fontSize: '12px', color: '#1e293b' }}>
              {failureLog.map(function (f, i) {
                var src = runs.filter(function (r) { return r.id && r.id === f.fromTestRunId; })[0];
                var retest = f.retestRunId ? runs.filter(function (r) { return r.id && r.id === f.retestRunId; })[0] : null;
                var deltaText = '';
                if (src && retest && Number.isFinite(src.measured) && Number.isFinite(retest.measured) && src.measured !== 0) {
                  var rel = (retest.measured - src.measured) / Math.abs(src.measured);
                  deltaText = ' · Δ ' + (rel * 100).toFixed(1) + '%';
                }
                var pvr = edScalar(f.predictionVsRealityRadio);
                var changedVar = edScalar(f.changedVariable);
                return (
                  <li key={f.id || i}>
                    <em>{clip(f.modeText, 60)}</em>{changedVar ? (' · ' + _alloE2T("research_hub_ed.ui.changed", "changed:") + ' ' + clip(changedVar, 40)) : ''}{deltaText}
                    {pvr && (
                      <span style={{ marginInlineStart: '6px',
                        color: pvr === 'confirmed' ? '#166534' :
                               pvr === 'refuted' ? '#991b1b' : '#92400e',
                        fontWeight: 700 }}>
                        [{pvr}]
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {tradeOffs.length > 0 && (
          <details className="rhe-subcard" data-educator-tradeoffs="true" style={{ marginTop: '8px', padding: '8px 10px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #cbd5e1' }}>
            <summary style={{ cursor: 'pointer', fontSize: '12px', fontWeight: 800, color: '#334155', minHeight: '44px', display: 'flex', alignItems: 'center' }}>
              {_alloE2T("research_hub_ed.ui.trade_off_ledger_summary", "Trade-off ledger ({count} decision(s))", { count: tradeOffs.length })}
            </summary>
            <ul style={{ margin: '6px 0 0', paddingInlineStart: '20px', fontSize: '12px', color: '#334155', lineHeight: 1.5 }}>
              {tradeOffs.slice(-6).map(function (trItem, idx) {
                return (
                  <li key={trItem.id || idx}>
                    <strong>{clip(trItem.criterion || trItem.accepted, 50)}</strong>
                    {edScalar(trItem.sacrificedCriterion) && <span> {_alloE2T("research_hub_ed.ui.sacrificed", "vs sacrificed:")} {clip(trItem.sacrificedCriterion, 40)}</span>}
                    {edScalar(trItem.whoseInterestThisServes) && <span> · {_alloE2T("research_hub_ed.ui.serves", "serves:")} {clip(trItem.whoseInterestThisServes, 50)}</span>}
                  </li>
                );
              })}
            </ul>
          </details>
        )}
        {weightGameFlag && (
          <div className="rhe-callout" role="status" style={{ marginTop: '8px', padding: '8px 10px', borderRadius: '8px',
            background: '#fef3c7', border: '1px solid #fbbf24',
            fontSize: '12px', color: '#92400e' }}>
            <strong><span aria-hidden="true">{'\u{26A0}\u{FE0F} '}</span>{_alloE2T("research_hub_ed.ui.criteriaweightlog_flag", "Criteria weights changed:")}</strong> {_alloE2T("research_hub_ed.ui.at_least_one_weight_changed_after", "at least one weight changed AFTER the decision matrix was filled (potential weight-gaming pattern; ask student to walk through why).")}</div>
        )}
        {designClaims.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.final_design_claims", "Final design claims (")}{designClaims.length}):</strong>
            <ul style={{ margin: '4px 0 0', paddingInlineStart: '20px', fontSize: '12px', color: '#1e293b' }}>
              {designClaims.map(function (c, i) {
                var lbl = edScalar(c.label);
                return (
                  <li key={c.id || i}>
                    {clip(c.text, 100)}
                    {lbl && (<span style={{ marginInlineStart: '6px', color: c.staleLabel ? '#92400e' : '#166534', fontWeight: 700 }}>
                      [{lbl}{c.staleLabel ? (" " + _alloE2T("research_hub_ed.ui.stale", "— STALE")) : ''}]
                    </span>)}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <Note>{_alloE2T("research_hub_ed.ui.failure_loops_with_predictionvsrealityradio", "Failure loops with predictions marked refuted or partially confirmed are honest reconciliations. A clean v:1-meets-all-criteria session is usually the under-iterated submission.")}</Note>
      </Panel>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Humanities lane — warrant trajectory (THE assessment artifact)
  // ───────────────────────────────────────────────────────────────────────
  function WarrantTrajectoryPanel(props) {
    var j = props.journal || {};
    var links = edArr(j.claimEvidenceLinks);
    var sources = edArr(j.sources);
    var probes = edArr(j.framingProbes);
    var positionalitySnapshots = edArr(j.positionalitySnapshots);
    var compositions = edArr(j.compositions);
    var hp = (j.humanitiesPosition && typeof j.humanitiesPosition === 'object') ? j.humanitiesPosition : null;
    if (links.length === 0 && sources.length === 0 && probes.length === 0 && positionalitySnapshots.length === 0 && compositions.length === 0 && !hp) {
      return EmptyTrajectory(_alloE2T("research_hub_ed.ui.warrant_trajectory", "Warrant trajectory"), _alloE2T("research_hub_ed.ui.no_humanities_work_yet", "No claim-evidence links or sources yet — student has not started the humanities lane."));
    }
    // Per-link metrics — distinguish completed contractions from pending placeholders
    var qualifierContractionsTotal = 0;
    var qualifierPendingTotal = 0;
    var warrantRevisionsTotal = 0;
    links.forEach(function (l) {
      var qLog = edArr(l.qualifierRevisionLog);
      qLog.forEach(function (q) {
        if (edScalar(q.toQualifier).trim()) qualifierContractionsTotal++;
        else if (q.toQualifier === null || q.toQualifier === '') qualifierPendingTotal++;
        else qualifierContractionsTotal++;
      });
      warrantRevisionsTotal += edArr(l.warrantRevisionLog).length;
    });
    // Source tier movement (strict rank table; ignores unknown tiers; failed_SIFT -> unvetted is not a promotion)
    var TIER_RANKS = { unvetted: 0, secondary_uncorroborated: 1, opinion_disclosed: 2, secondary_corroborated: 3, primary_corroborated: 4 };
    var tierDowngrades = 0, tierPromotions = 0, failedSIFT = 0;
    sources.forEach(function (s) {
      var hist = edArr(s.sift && s.sift.tierHistory);
      hist.forEach(function (h) {
        var fromKey = edScalar(h.fromTier) || 'unvetted';
        var toKey = edScalar(h.toTier) || 'unvetted';
        if (toKey === 'failed_SIFT') { failedSIFT++; return; }
        if (fromKey === 'failed_SIFT') return;
        if (!Object.prototype.hasOwnProperty.call(TIER_RANKS, fromKey) || !Object.prototype.hasOwnProperty.call(TIER_RANKS, toKey)) return;
        var fromRank = TIER_RANKS[fromKey];
        var toRank = TIER_RANKS[toKey];
        if (toRank > fromRank) tierPromotions++;
        else if (toRank < fromRank) tierDowngrades++;
      });
    });
    // Framing probe distribution
    var byVerdict = { warrant_survives: 0, warrant_contracts: 0, warrant_fails: 0 };
    probes.forEach(function (p) { if (Object.prototype.hasOwnProperty.call(byVerdict, p.verdict)) byVerdict[p.verdict]++; });
    var allSurvivesFlag = probes.length > 0 && probes.every(function (p) { return p.verdict === 'warrant_survives'; }) &&
      !probes.some(function (p) { return p && typeof p.allSurvivesJustification === 'string' && p.allSurvivesJustification.trim().length >= 120; });

    return (
      <Panel title={_alloE2T("research_hub_ed.ui.warrant_trajectory", "Warrant trajectory")} subtitle={
        qualifierContractionsTotal + (" " + _alloE2T("research_hub_ed.ui.qualifier_contraction_s", "qualifier contraction(s),") + " ") +
        (qualifierPendingTotal > 0 ? (qualifierPendingTotal + ' ' + _alloE2T("research_hub_ed.ui.pending_contractions", "pending,") + ' ') : '') +
        warrantRevisionsTotal + (" " + _alloE2T("research_hub_ed.ui.warrant_revision_s", "warrant revision(s),") + " ") +
        positionalitySnapshots.length + (" " + _alloE2T("research_hub_ed.ui.positionality_snapshot_s", "positionality snapshot(s)"))}>
        <div className="rhe-callout" data-humanities-source-context-health="true" style={{ marginBottom: '9px', padding: '7px 9px', borderRadius: '8px', background: '#faf5ff', border: '1px solid #d8b4fe', fontSize: '12px', color: '#6b21a8' }}>
          <strong>{_alloE2T("research_hub_ed.ui.humanistic_source_context", "Humanistic source context:")}</strong> {sources.filter(function (s) { var c = s.humanitiesContext || {}; return edScalar(c.relationshipType) && edScalar(c.historicalContext).trim(); }).length}/{sources.length} {_alloE2T("research_hub_ed.ui.sources_identify_their_relationship_and_hist", "sources identify their relationship and historical/material context;")} {sources.filter(function (s) { var r = (s.humanitiesContext || {}).inquiryRelationship; return r === 'challenges' || r === 'complicates'; }).length} {_alloE2T("research_hub_ed.ui.challenge_or_complicate_the_current_position", "challenge or complicate the current position.")}</div>
        {hp && edScalar(hp.text).trim() && (
          <div className="rhe-subcard" style={{ marginBottom: '9px', padding: '8px 10px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '12px', color: '#1e293b' }}>
            <div><strong>{_alloE2T("research_hub_ed.ui.working_position", "Working position:")}</strong> {clip(hp.text, 180)}</div>
            {edScalar(hp.whatThisClaimDoesNotSpeakTo).trim() && (
              <div style={{ marginTop: '3px', color: '#475569' }}><strong>{_alloE2T("research_hub_ed.ui.stated_limits", "What this claim does not speak to:")}</strong> {clip(hp.whatThisClaimDoesNotSpeakTo, 160)}</div>
            )}
          </div>
        )}
        {/* Source tier movement */}
        <div style={{ marginBottom: '10px' }}>
          <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.source_tier_movement", "Source tier movement:")}</strong>
          <div style={{ marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            <Pill color="#166534" label={tierPromotions + (" " + _alloE2T("research_hub_ed.ui.promotion_s", "promotion(s)"))} />
            <Pill color="#92400e" label={tierDowngrades + (" " + _alloE2T("research_hub_ed.ui.downgrade_s_good_data", "downgrade(s) — good data"))} />
            <Pill color="#991b1b" label={failedSIFT + (" " + _alloE2T("research_hub_ed.ui.failed_sift", "failed SIFT"))} />
          </div>
          <Note small>{_alloE2T("research_hub_ed.ui.downgrades_and_failed_sift_entries_are", "Downgrades and failed-SIFT entries are the lateral reading working as intended. Never penalize them.")}</Note>
        </div>
        {/* Per-link trajectory */}
        {links.map(function (l, li) {
          var qLog = edArr(l.qualifierRevisionLog);
          var wLog = edArr(l.warrantRevisionLog);
          var linkProbes = probes.filter(function (p) { return p.linkId && p.linkId === l.id; });
          return (
            <div key={l.id || li} className="rhe-subcard" style={{ marginBottom: '8px', padding: '8px 10px',
              borderRadius: '8px', background: '#fdf2f8', border: '1px solid #fbcfe8' }}>
              <div style={{ fontSize: '12px', color: '#9d174d', fontWeight: 700 }}>{_alloE2T("research_hub_ed.ui.link_warrant", "Link · warrant:")} {clip(l.warrant, 80)}
              </div>
              <div style={{ marginTop: '4px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {qLog.map(function (q, qi) {
                  var isPending = q.toQualifier === null || q.toQualifier === '';
                  var qLbl = _alloE2T("research_hub_ed.ui.qual_v", "qual v") + (qi + 2) +
                    (isPending ? ' (' + _alloE2T("research_hub_ed.ui.pending", "pending") + ')' : '') +
                    (typeof q.deltaJaccard === 'number' && Number.isFinite(q.deltaJaccard) ? (' Δ' + (q.deltaJaccard).toFixed(2)) : '');
                  return <Pill key={'q' + qi} color="#92400e" label={qLbl} />;
                })}
                {wLog.map(function (w, wi) {
                  return <Pill key={'w' + wi} color="#6b21a8"
                    label={_alloE2T("research_hub_ed.ui.warrant_v", "warrant v") + (wi + 2)} />;
                })}
                {linkProbes.map(function (p, pi) {
                  var color = p.verdict === 'warrant_survives' ? '#166534' :
                              p.verdict === 'warrant_contracts' ? '#92400e' : '#991b1b';
                  return <Pill key={'p' + pi} color={color}
                    label={edScalar(p.verdict).replace('warrant_', '')} />;
                })}
              </div>
              {qLog.some(function (q) { return edScalar(q.fromQualifier) || edScalar(q.toQualifier); }) && (
                <details style={{ marginTop: '6px', fontSize: '12px', color: '#334155' }}>
                  <summary style={{ cursor: 'pointer', fontWeight: 700, minHeight: '44px', display: 'flex', alignItems: 'center' }}>{_alloE2T("research_hub_ed.ui.view_qualifier_shifts", "View qualifier wording shifts")}</summary>
                  <ul style={{ margin: '4px 0 0', paddingInlineStart: '18px' }}>
                    {qLog.map(function (q, qi) {
                      return <li key={qi}>{clip(q.fromQualifier, 60) || '—'} {'→'} {clip(q.toQualifier, 60) || _alloE2T("research_hub_ed.ui.awaiting_student_revision", "(awaiting revision)")}</li>;
                    })}
                  </ul>
                </details>
              )}
            </div>
          );
        })}
        {/* Standpoint / positionality snapshots timeline */}
        {positionalitySnapshots.length > 0 && (
          <details className="rhe-subcard" data-educator-positionality="true" style={{ marginTop: '8px', padding: '8px 10px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #cbd5e1' }}>
            <summary style={{ cursor: 'pointer', fontSize: '12px', fontWeight: 800, color: '#334155', minHeight: '44px', display: 'flex', alignItems: 'center' }}>
              {_alloE2T("research_hub_ed.ui.positionality_timeline", "Standpoint & positionality shift ({count} snapshot(s))", { count: positionalitySnapshots.length })}
            </summary>
            <ol style={{ margin: '6px 0 0', paddingInlineStart: '20px', fontSize: '12px', color: '#334155', lineHeight: 1.5 }}>
              {positionalitySnapshots.map(function (ps, pi) {
                return (
                  <li key={ps.id || pi}>
                    <strong>v{edScalar(ps.v) || (pi + 1)}</strong> ({fmtTime(ps.ts)}): {clip(ps.materialRelationshipText, 120) || '—'}
                    {edScalar(ps.obscuringField) && <span> · <em>{_alloE2T("research_hub_ed.ui.may_obscure", "may obscure:")}</em> {clip(ps.obscuringField, 80)}</span>}
                  </li>
                );
              })}
            </ol>
          </details>
        )}
        {/* Framing probe distribution */}
        {probes.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.framing_probes", "Framing probes (")}{probes.length}):</strong>
            <div style={{ marginTop: '4px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
              <Pill color="#166534" label={byVerdict.warrant_survives + (" " + _alloE2T("research_hub_ed.ui.survives", "survives"))} />
              <Pill color="#92400e" label={byVerdict.warrant_contracts + (" " + _alloE2T("research_hub_ed.ui.contracts", "contracts"))} />
              <Pill color="#991b1b" label={byVerdict.warrant_fails + (" " + _alloE2T("research_hub_ed.ui.fails", "fails"))} />
            </div>
            {allSurvivesFlag && (
              <div className="rhe-callout" role="status" style={{ marginTop: '6px', padding: '6px 8px', borderRadius: '6px',
                background: '#fef3c7', border: '1px solid #fbbf24',
                fontSize: '12px', color: '#92400e' }}>
                <strong><span aria-hidden="true">{'\u{26A0}\u{FE0F} '}</span>{_alloE2T("research_hub_ed.ui.all_survives_without_justification", "All-survives without justification:")}</strong> {_alloE2T("research_hub_ed.ui.every_framing_probe_verdict_is_warrant", "Every framing probe verdict is \"warrant survives\" without a written explanation (120+ characters). Frameworks usually contract under at least one alternative — ask the student why theirs did not.")}</div>
            )}
          </div>
        )}
        {/* Foreclosure Coda 3-point completeness check */}
        {compositions.length > 0 && (
          <div style={{ marginTop: '8px' }}>
            <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.composition_foreclosure_coda", "Composition + Foreclosure Coda:")}</strong>
            <ul style={{ margin: '4px 0 0', paddingInlineStart: '20px', fontSize: '12px', color: '#1e293b' }}>
              {compositions.map(function (c, i) {
                var check = evaluateForeclosureCoda(j, c);
                var gaps = [];
                if (check.isEmpty) {
                  gaps.push(_alloE2T("research_hub_ed.ui.coda_not_written", "not yet written"));
                } else {
                  if (check.avMissing > 0) gaps.push(_alloE2T("research_hub_ed.ui.coda_missing_absent", "missing {count} absent voice(s)", { count: check.avMissing }));
                  if (check.obscuringMissing) gaps.push(_alloE2T("research_hub_ed.ui.coda_missing_standpoint", "standpoint limit unaddressed"));
                  if (check.limitsMissing) gaps.push(_alloE2T("research_hub_ed.ui.coda_missing_scope", "claim boundary unaddressed"));
                }
                return (
                  <li key={c.id || i}>
                    v{edScalar(c.v) || (i + 1)} {_alloE2T("research_hub_ed.ui.genre", "· genre:")} {edScalar(c.genreChoice) || _alloE2T("research_hub_ed.ui.unspecified", "unspecified")} ·{' '}
                    <span style={{ color: check.complete ? '#166534' : '#991b1b', fontWeight: 700 }}>{_alloE2T("research_hub_ed.ui.foreclosure_coda", "Foreclosure Coda")} {check.complete ? _alloE2T("research_hub_ed.ui.coda_complete", "complete") : ('— ' + gaps.join('; '))}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <Note>{_alloE2T("research_hub_ed.ui.qualifierrevisionlog_is_the_assessment_artif", "Qualifier revisions are the key assessment evidence for humanities. Multiple contractions under framing pressure show real warrant work. Source tier downgrades are good data; never penalize.")}</Note>
      </Panel>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Cross-lane — loop-back density + AI usage shape
  // ───────────────────────────────────────────────────────────────────────
  function LoopBackPanel(props) {
    var j = props.journal || {};
    var loops = edArr(j.loopBacks);
    if (loops.length === 0) {
      return EmptyTrajectory(_alloE2T("research_hub_ed.ui.loop_back_trajectory", "Loop-back trajectory"), _alloE2T("research_hub_ed.ui.no_loop_backs_yet", "No loop-backs yet. Loop-backs are how rigor accumulates — encourage student to revise when evidence demands it."));
    }
    // Distribution by whyChipId
    var dist = Object.create(null);
    loops.forEach(function (l) {
      var c = edScalar(l.whyChipId) || 'unspecified';
      dist[c] = (dist[c] || 0) + 1;
    });
    var returnedCount = loops.filter(function (l) { return !!l.returnedToOrigin; }).length;
    var chips = Object.keys(dist).sort(function (a, b) { return dist[b] - dist[a]; });
    return (
      <Panel title={_alloE2T("research_hub_ed.ui.loop_back_trajectory", "Loop-back trajectory")} subtitle={loops.length + (" " + _alloE2T("research_hub_ed.ui.loop_back_s", "loop-back(s),") + " ") + returnedCount + (" " + _alloE2T("research_hub_ed.ui.returned_to_origin", "returned-to-origin"))}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {chips.map(function (c) {
            return <Pill key={c} color="#6b21a8" label={c + ' × ' + dist[c]} />;
          })}
        </div>
        <details className="rhe-subcard" style={{ marginTop: '8px', padding: '6px 10px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #cbd5e1' }}>
          <summary style={{ cursor: 'pointer', fontSize: '12px', fontWeight: 700, color: '#334155', minHeight: '44px', display: 'flex', alignItems: 'center' }}>
            {_alloE2T("research_hub_ed.ui.view_loop_back_log", "Inspect individual loop-backs ({count})", { count: loops.length })}
          </summary>
          <ul style={{ margin: '4px 0 0', paddingInlineStart: '18px', fontSize: '12px', color: '#334155', lineHeight: 1.5 }}>
            {loops.slice(-10).map(function (l, i) {
              return (
                <li key={l.id || i}>
                  {edScalar(l.fromStage) || '?'} {'→'} {edScalar(l.toStage) || '?'} · <strong>{edScalar(l.whyChipId) || 'unspecified'}</strong>
                  {l.returnedToOrigin ? (' · ' + _alloE2T("research_hub_ed.ui.returned", "returned")) : ''} · {fmtTime(l.ts)}
                </li>
              );
            })}
          </ul>
        </details>
        <Note>{_alloE2T("research_hub_ed.ui.returnedtoorigin_shows_the_student_came_back", "Returned-to-origin entries show the student came back with revised work and completed the loop. Frequent reasons reveal coaching opportunities.")}</Note>
      </Panel>
    );
  }

  function AiUsagePanel(props) {
    var j = props.journal || {};
    var hist = edArr(j.aiHistory);
    var pasteEvents = edArr(j.authorshipLog).length;
    if (hist.length === 0 && pasteEvents === 0) {
      return EmptyTrajectory(_alloE2T("research_hub_ed.ui.ai_usage_trajectory", "AI usage trajectory"), _alloE2T("research_hub_ed.ui.no_ai_calls_yet", "No AI calls yet. Per-session cap is 8. Students who use 0 calls are not worse than students who use 8."));
    }
    var blocked = hist.filter(function (h) { return !!h.blocked; }).length;
    var ok = hist.length - blocked;
    // Per-touchpoint distribution
    var byTp = Object.create(null);
    hist.forEach(function (h) {
      var k = edScalar(h.touchpoint) || 'unknown';
      byTp[k] = (byTp[k] || { ok: 0, blocked: 0 });
      if (h.blocked) byTp[k].blocked++; else byTp[k].ok++;
    });
    // Top bypass signals
    var bypassDist = Object.create(null);
    hist.forEach(function (h) {
      (Array.isArray(h.bypass_signals) ? h.bypass_signals : []).forEach(function (b) {
        var bKey = edScalar(b);
        if (bKey) bypassDist[bKey] = (bypassDist[bKey] || 0) + 1;
      });
    });
    var topBypass = Object.keys(bypassDist).sort(function (a, b) { return bypassDist[b] - bypassDist[a]; }).slice(0, 4);
    var qFmtRej = hist.reduce(function (sum, h) {
      var n = (typeof h.qFormatRejected === 'number' && Number.isFinite(h.qFormatRejected)) ? h.qFormatRejected : 0;
      return sum + n;
    }, 0);
    return (
      <Panel title={_alloE2T("research_hub_ed.ui.ai_usage_trajectory", "AI usage trajectory")} subtitle={ok + (" " + _alloE2T("research_hub_ed.ui.completed", "completed,") + " ") + blocked + (" " + _alloE2T("research_hub_ed.ui.blocked_by_gate", "blocked-by-gate"))}>
        {hist.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '6px' }}>
            {Object.keys(byTp).sort().map(function (k) {
              var v = byTp[k];
              return (
                <Pill key={k} color="#475569"
                  label={k + ': ' + v.ok + (v.blocked > 0 ? '/' + v.blocked + (" " + _alloE2T("research_hub_ed.ui.blk", "blk")) : '')} />
              );
            })}
          </div>
        ) : (
          <p style={{ margin: '0 0 6px', fontSize: '12px', color: '#475569', fontStyle: 'italic' }}>{_alloE2T("research_hub_ed.ui.no_ai_calls_with_paste", "No AI calls recorded; authorship paste events are flagged below.")}</p>
        )}
        {topBypass.length > 0 && (
          <div style={{ marginTop: '6px' }}>
            <strong style={{ fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.top_bypass_signals_gate_reasons", "Top bypass signals (gate-reasons):")}</strong>
            <div style={{ marginTop: '4px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
              {topBypass.map(function (b) {
                return <Pill key={b} color="#92400e" label={b + ' × ' + bypassDist[b]} />;
              })}
            </div>
          </div>
        )}
        {qFmtRej > 0 && (
          <div style={{ marginTop: '6px', fontSize: '12px', color: '#475569' }}>
            <strong>{_alloE2T("research_hub_ed.ui.qformatrejected_count", "Question-format checks caught:")}</strong> {qFmtRej} {_alloE2T("research_hub_ed.ui.substrate_level_question_format_validator_ca", "— substrate-level question-format validator caught AI output drift. Healthy.")}</div>
        )}
        {pasteEvents > 0 && (
          <div className="rhe-callout" role="status" style={{ marginTop: '8px', padding: '6px 8px', borderRadius: '6px',
            background: '#fef3c7', border: '1px solid #fbbf24',
            fontSize: '12px', color: '#92400e' }}>
            <strong>{_alloE2T("research_hub_ed.ui.authorshiplog", "Paste log:")} {pasteEvents} {_alloE2T("research_hub_ed.ui.paste_event_s", "paste event(s).")}</strong> {_alloE2T("research_hub_ed.ui.worth_discussing_with_student_where_did", "Worth discussing with student — where did pasted content come from?")}</div>
        )}
        <Note>{_alloE2T("research_hub_ed.ui.blocked_calls_are_not_a_problem", "Blocked calls are not a problem — the student-first gates worked as intended. Compare students by trajectory, not AI question count.")}</Note>
      </Panel>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Anti-patterns reminder banner
  // ───────────────────────────────────────────────────────────────────────
  function AntiPatternsBanner() {
    var bt = useEducatorBionic();
    return (
      <details className="rhe-callout" data-help-key="research_hub_educator_anti_patterns" style={{ padding: '10px 12px', borderRadius: '10px',
        background: '#fef2f2', border: '1px solid #fecaca' }}>
        <summary className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 rounded" style={{ cursor: 'pointer', fontSize: '12px', fontWeight: 800, color: '#991b1b', minHeight: '44px', display: 'flex', alignItems: 'center' }}>
          <span aria-hidden="true">{'\u{1F6AB} '}</span>{_alloE2T("research_hub_ed.ui.what_not_to_grade_on_click", "What NOT to grade on (click to expand)")}</summary>
        <ul style={{ margin: '8px 0 0', paddingInlineStart: '20px', fontSize: '12px', color: '#7f1d1d', lineHeight: 1.6 }}>
          <li>{bt(_alloE2T("research_hub_ed.ui.how_polished_is_the_op_ed", "\"How polished is the op-ed / model / design\" — all three lanes are designed so polish does not require thinking"))}</li>
          <li>{_alloE2T("research_hub_ed.ui.mark_down_loop_backs_they_are", "Mark down loop-backs — they are")} <em>{_alloE2T("research_hub_ed.ui.the", "the")}</em> {_alloE2T("research_hub_ed.ui.signal_of_real_revision", "signal of real revision")}</li>
          <li>{_alloE2T("research_hub_ed.ui.count_source_tier_downgrades_as_failure", "Count source tier downgrades as failure — downgrades = lateral reading working as intended")}</li>
          <li>{_alloE2T("research_hub_ed.ui.treat_blocked_ai_calls_as_student", "Treat blocked AI calls as student failure — means the student-first gate enforced thinking-first")}</li>
          <li>{_alloE2T("research_hub_ed.ui.read_bodytext_alone_the_humanities_artifact", "Read draft text alone — the humanities artifact is draft text + Foreclosure Coda + warrant trajectory + standpoint snapshots")} <em>{_alloE2T("research_hub_ed.ui.together", "together")}</em></li>
          <li>{_alloE2T("research_hub_ed.ui.compare_students_by_aicallcount_the_cap", "Compare students by AI question count — the cap is per-session; usage is not a quality signal")}</li>
        </ul>
      </details>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Reusable presentational primitives
  // ───────────────────────────────────────────────────────────────────────
  var _panelSeq = 0;
  function Panel(props) {
    var idRef = useRef(null);
    if (!idRef.current) idRef.current = 'rhe-panel-' + (++_panelSeq);
    var headingId = idRef.current;
    return (
      <section className="rhe-panel" aria-labelledby={headingId} data-help-key={props.helpKey || undefined} style={{ padding: '12px 14px', borderRadius: '12px',
        background: '#fff', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
          <h4 id={headingId} style={{ margin: 0, fontSize: '14px', fontWeight: 800, color: '#1e293b' }}>
            {props.title}
          </h4>
          {props.subtitle && (<span style={{ fontSize: '12px', color: '#475569', fontStyle: 'italic' }}>{props.subtitle}</span>)}
        </div>
        <div style={{ marginTop: '8px' }}>{props.children}</div>
      </section>
    );
  }
  function Pill(props) {
    return (
      <span className="rhe-pill" style={{ padding: '2px 9px', borderRadius: '999px',
        background: props.color + '22', color: props.color, border: '1px solid ' + props.color,
        fontSize: '12px', fontWeight: 700 }}>
        {props.label}
      </span>
    );
  }
  function Note(props) {
    var bt = useEducatorBionic();
    return (
      <p style={{ margin: '6px 0 0', fontSize: '12px',
        color: '#475569', fontStyle: 'italic', lineHeight: 1.5 }}>
        {typeof props.children === 'string' ? bt(props.children) : props.children}
      </p>
    );
  }
  function EmptyTrajectory(title, body) {
    return (
      <Panel title={title}>
        <p style={{ margin: 0, fontSize: '12px', color: '#475569', fontStyle: 'italic' }}>{body}</p>
      </Panel>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Evidence audit, Process-vs-Product matrix, and Conferencing panels
  // ───────────────────────────────────────────────────────────────────────
  function EvidenceAuditPanel(props) {
    var audit = props.audit;
    if (!audit || !Array.isArray(audit.issues)) return null;
    var actionCount = (audit.counts && audit.counts.action) || 0;
    var reviewCount = (audit.counts && audit.counts.review) || 0;
    return (
      <Panel title={_alloE2T("research_hub_ed.ui.evidence_audit_title", "Argument & evidence audit")} subtitle={audit.status === 'ready' ? _alloE2T("research_hub_ed.ui.audit_ready", "no gaps detected") : (actionCount + ' ' + _alloE2T("research_hub_ed.ui.action_items", "action") + ' · ' + reviewCount + ' ' + _alloE2T("research_hub_ed.ui.review_items", "review"))}>
        <div data-educator-evidence-audit="true">
          {audit.issues.length > 0 ? (
            <ul style={{ margin: 0, paddingInlineStart: '20px', fontSize: '12px', color: '#334155', lineHeight: 1.55 }}>
              {audit.issues.map(function (issue, idx) {
                var isAct = issue.severity === 'action';
                return (
                  <li key={issue.code || idx}>
                    <strong style={{ color: isAct ? '#991b1b' : '#92400e' }}>{isAct ? _alloE2T("research_hub_ed.ui.address_label", "Address:") : _alloE2T("research_hub_ed.ui.review_label", "Review:")}</strong> {edScalar(issue.message)}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p style={{ margin: 0, fontSize: '12px', color: '#166534', fontWeight: 700 }}>{_alloE2T("research_hub_ed.ui.audit_clean", "Recorded claims, sources, warrants, and tool captures currently show no structural gaps.")}</p>
          )}
          <Note>{_alloE2T("research_hub_ed.ui.audit_note", "Diagnostic evidence for educator judgment — never an automatic grade or score.")}</Note>
        </div>
      </Panel>
    );
  }

  function ProcessEvidenceMatrix(props) {
    var j = props.journal || {};
    var snaps = edArr(j.modelSnapshots);
    var builds = edArr(j.buildLog);
    var failLoops = edArr(j.failureLog);
    var links = edArr(j.claimEvidenceLinks);
    var sources = edArr(j.sources);
    var loops = edArr(j.loopBacks);
    var artifacts = edArr(j.capturedArtifacts);
    var aiHist = edArr(j.aiHistory);
    var pasteEvents = edArr(j.authorshipLog).length;
    var qContractions = links.reduce(function (acc, l) {
      return acc + edArr(l.qualifierRevisionLog).filter(function (q) { return edScalar(q.toQualifier).trim(); }).length;
    }, 0);
    var vettedSources = sources.filter(function (s) {
      var tier = s.sift && edScalar(s.sift.tier);
      return tier && tier !== 'unvetted';
    }).length;
    var interpretedArtifacts = artifacts.filter(function (a) { return edScalar(a.learnerNote || a.legacyContextNote).trim(); }).length;
    var unknownsCount = snaps.filter(function (s) { return edScalar(s.knownUnknowns).trim(); }).length +
      artifacts.filter(function (a) { return edScalar(a.uncertaintyNote).trim(); }).length +
      (j.humanitiesPosition && edScalar(j.humanitiesPosition.whatThisClaimDoesNotSpeakTo).trim() ? 1 : 0);
    var rows = [
      {
        dim: _alloE2T("research_hub_ed.ui.matrix_dim_revision", "Revision depth"),
        obs: _alloE2T("research_hub_ed.ui.matrix_obs_revision", "{snaps} model(s), {builds} build(s), {fails} failure loop(s), {quals} qualifier contraction(s)", { snaps: snaps.length, builds: builds.length, fails: failLoops.length, quals: qContractions }),
        look: _alloE2T("research_hub_ed.ui.matrix_look_revision", "Look for narrowing, reframing, or changed variables between v1 and vN."),
      },
      {
        dim: _alloE2T("research_hub_ed.ui.matrix_dim_loops", "Loop-back behavior"),
        obs: _alloE2T("research_hub_ed.ui.matrix_obs_loops", "{total} loop-back(s); {ret} returned to origin", { total: loops.length, ret: loops.filter(function (l) { return !!l.returnedToOrigin; }).length }),
        look: _alloE2T("research_hub_ed.ui.matrix_look_loops", "Loop-backs triggered by evidence or test failure show authentic inquiry."),
      },
      {
        dim: _alloE2T("research_hub_ed.ui.matrix_dim_vetting", "Source & tool vetting"),
        obs: _alloE2T("research_hub_ed.ui.matrix_obs_vetting", "{vet}/{src} source(s) vetted; {interp}/{art} tool artifact(s) interpreted", { vet: vettedSources, src: sources.length, interp: interpretedArtifacts, art: artifacts.length }),
        look: _alloE2T("research_hub_ed.ui.matrix_look_vetting", "Downgrades and learner interpretations demonstrate critical evaluation."),
      },
      {
        dim: _alloE2T("research_hub_ed.ui.matrix_dim_limits", "Uncertainty & limits"),
        obs: _alloE2T("research_hub_ed.ui.matrix_obs_limits", "{count} recorded uncertainty, known-unknown, or scope-limit entry(s)", { count: unknownsCount }),
        look: _alloE2T("research_hub_ed.ui.matrix_look_limits", "Naming what evidence cannot prove is a hallmark of epistemic honesty."),
      },
      {
        dim: _alloE2T("research_hub_ed.ui.matrix_dim_authorship", "Authorship & AI shape"),
        obs: _alloE2T("research_hub_ed.ui.matrix_obs_authorship", "{done} AI prompt(s) completed, {blk} student-first gate(s), {paste} paste log(s)", { done: aiHist.filter(function (h) { return !h.blocked; }).length, blk: aiHist.filter(function (h) { return !!h.blocked; }).length, paste: pasteEvents }),
        look: _alloE2T("research_hub_ed.ui.matrix_look_authorship", "Review student voice and oral explanation rather than AI usage counts."),
      },
    ];
    return (
      <details className="rhe-panel" data-educator-evidence-matrix="true" style={{ padding: '10px 14px', borderRadius: '12px', background: '#fff', border: '1px solid #cbd5e1' }}>
        <summary style={{ cursor: 'pointer', fontSize: '13px', fontWeight: 800, color: '#1e293b', minHeight: '44px', display: 'flex', alignItems: 'center' }}>
          <span aria-hidden="true">{'📊 '}</span>{_alloE2T("research_hub_ed.ui.process_matrix_title", "Process-vs-product evidence matrix (non-graded descriptors)")}
        </summary>
        <div style={{ marginTop: '8px', overflowX: 'auto' }}>
          <table className="rhe-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', color: '#1e293b' }}>
            <caption style={{ textAlign: 'start', fontSize: '12px', color: '#475569', marginBottom: '6px', fontStyle: 'italic' }}>
              {_alloE2T("research_hub_ed.ui.process_matrix_caption", "Observable process evidence for educator judgment. No numeric scores or automatic ratings are assigned.")}
            </caption>
            <thead>
              <tr>
                <th scope="col" style={{ textAlign: 'start', padding: '6px 8px', borderBottom: '2px solid #cbd5e1' }}>{_alloE2T("research_hub_ed.ui.matrix_col_dimension", "Inquiry dimension")}</th>
                <th scope="col" style={{ textAlign: 'start', padding: '6px 8px', borderBottom: '2px solid #cbd5e1' }}>{_alloE2T("research_hub_ed.ui.matrix_col_observed", "Observed in portfolio")}</th>
                <th scope="col" style={{ textAlign: 'start', padding: '6px 8px', borderBottom: '2px solid #cbd5e1' }}>{_alloE2T("research_hub_ed.ui.matrix_col_lens", "Assessment lens")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(function (r) {
                return (
                  <tr key={r.dim}>
                    <th scope="row" style={{ textAlign: 'start', padding: '6px 8px', borderBottom: '1px solid #e2e8f0', fontWeight: 800 }}>{r.dim}</th>
                    <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0' }}>{r.obs}</td>
                    <td style={{ padding: '6px 8px', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>{r.look}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>
    );
  }

  function ConferencePromptsPanel(props) {
    var prompts = props.prompts || [];
    if (!prompts.length) return null;
    return (
      <details className="rhe-panel" data-educator-conference-prompts="true" style={{ padding: '10px 14px', borderRadius: '12px', background: '#fff', border: '1px solid #c7d2fe' }}>
        <summary style={{ cursor: 'pointer', fontSize: '13px', fontWeight: 800, color: '#1e293b', minHeight: '44px', display: 'flex', alignItems: 'center' }}>
          <span aria-hidden="true">{'💬 '}</span>{_alloE2T("research_hub_ed.ui.conference_prompts_title", "1-on-1 UDL conferencing prompts ({count})", { count: prompts.length })}
        </summary>
        <div style={{ marginTop: '8px', display: 'grid', gap: '8px' }}>
          <p style={{ margin: 0, fontSize: '12px', color: '#475569', lineHeight: 1.5 }}>
            {_alloE2T("research_hub_ed.ui.conference_udl_tip", "UDL conference options: invite the learner to respond orally, play back a saved voice note, point to a diagram or model version, or annotate in writing.")}
          </p>
          <ol style={{ margin: 0, paddingInlineStart: '20px', fontSize: '12px', color: '#1e293b', lineHeight: 1.55, display: 'grid', gap: '6px' }}>
            {prompts.map(function (item, idx) {
              return (
                <li key={idx}>
                  <strong style={{ color: '#6b21a8' }}>{item.signal}:</strong> {item.question}
                </li>
              );
            })}
          </ol>
        </div>
      </details>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Root — picks panels per active lane
  // ───────────────────────────────────────────────────────────────────────
  function MethodProvenancePanel(props) {
    var j = props.journal || {};
    var episodes = edArr(j.inquiryEpisodes);
    var artifacts = edArr(j.capturedArtifacts);
    var frame = (j.stageNotes && typeof j.stageNotes === 'object' && j.stageNotes.frame_question && typeof j.stageNotes.frame_question === 'object') ? j.stageNotes.frame_question : {};
    var qualitative = (frame.qualitativeMethod && typeof frame.qualitativeMethod === 'object') ? frame.qualitativeMethod : null;
    var creative = (frame.creativeMethod && typeof frame.creativeMethod === 'object') ? frame.creativeMethod : null;
    return (
      <Panel helpKey="research_hub_educator_provenance" title={_alloE2T("research_hub_ed.ui.method_episodes_and_tool_provenance", "Method, episodes, and tool provenance")}>
        <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.55 }}>
          <strong>{_alloE2T("research_hub_ed.ui.current_approach", "Current approach:")}</strong> {methodPackLabel(j.activeMethodPack)}
          <span> {_alloE2T("research_hub_ed.ui.episodes", "· Episodes:")} <strong>{episodes.length}</strong></span>
          <span> {_alloE2T("research_hub_ed.ui.approved_tool_artifacts", "· Approved tool artifacts:")} <strong>{artifacts.length}</strong></span>
        </div>
        {episodes.length > 0 && (
          <ol style={{ margin: '9px 0 0', paddingInlineStart: '20px', fontSize: '12px', color: '#475569' }}>
            {episodes.slice(-8).map(function (episode, ei) {
              return <li key={episode.id || ei}><strong>{methodPackLabel(episode.methodPackId)}</strong> · {fmtTime(episode.startedAt)}{edScalar(episode.questionAtStart) ? ' · “' + clip(episode.questionAtStart, 70) + '”' : ''}</li>;
            })}
          </ol>
        )}
        {artifacts.length > 0 && (
          <div style={{ marginTop: '10px', display: 'grid', gap: '6px' }}>
            {artifacts.slice(-6).map(function (artifact, ai) {
              return (
                <div key={artifact.id || ai} className="rhe-subcard" style={{ padding: '8px', borderRadius: '9px', border: '1px solid #cbd5e1', background: '#f8fafc' }}>
                  <div style={{ fontSize: '12px', fontWeight: 800, color: '#1e293b' }}>{edScalar(artifact.title) || _alloE2T("research_hub_ed.ui.untitled_artifact", "Untitled artifact")}</div>
                  <div style={{ fontSize: '12px', color: '#475569' }}>{edScalar(artifact.sourceToolName || artifact.sourceToolId)} · {methodPackLabel(artifact.methodPackId)}</div>
                  {edScalar(artifact.learnerNote) && <div style={{ marginTop: '3px', fontSize: '12px', color: '#334155' }}><strong>{_alloE2T("research_hub_ed.ui.learner_interpretation", "Learner interpretation:")}</strong> {clip(artifact.learnerNote, 220)}</div>}
                  {edScalar(artifact.uncertaintyNote) && <div style={{ marginTop: '3px', fontSize: '12px', color: '#92400e' }}><strong>{_alloE2T("research_hub_ed.ui.uncertainty", "Uncertainty:")}</strong> {clip(artifact.uncertaintyNote, 220)}</div>}
                </div>
              );
            })}
          </div>
        )}
        {qualitative && <div className="rhe-callout" style={{ marginTop: '9px', padding: '8px', borderRadius: '9px', background: '#fdf2f8', fontSize: '12px', color: '#831843' }}><strong>{_alloE2T("research_hub_ed.ui.qualitative_plan", "Qualitative plan:")}</strong> {_alloE2T("research_hub_ed.ui.boundary", "boundary")} {edScalar(qualitative.evidenceBoundary) || _alloE2T("research_hub_ed.ui.not_selected", "not selected")}{_alloE2T("research_hub_ed.ui.safeguarding", "; safeguarding")} {qualitative.safeguardingAcknowledged ? 'acknowledged' : _alloE2T("research_hub_ed.ui.not_yet_acknowledged", "not yet acknowledged")}{_alloE2T("research_hub_ed.ui.selection_rationale", "; selection rationale")} {qualitative.selectionRationale ? 'present' : 'missing'}{_alloE2T("research_hub_ed.ui.discrepant_case_plan", "; discrepant-case plan")} {qualitative.discrepantCasePlan ? 'present' : 'missing'}.</div>}
        {creative && <div className="rhe-callout" style={{ marginTop: '9px', padding: '8px', borderRadius: '9px', background: '#fff7ed', fontSize: '12px', color: '#9a3412' }}><strong>{_alloE2T("research_hub_ed.ui.creative_cultural_plan", "Creative/cultural plan:")}</strong> {_alloE2T("research_hub_ed.ui.mode", "mode")} {edScalar(creative.inquiryMode) || _alloE2T("research_hub_ed.ui.not_selected", "not selected")}{_alloE2T("research_hub_ed.ui.attribution_plan", "; attribution plan")} {creative.attributionPlan ? 'present' : 'missing'}{_alloE2T("research_hub_ed.ui.critique_plan", "; critique plan")} {creative.critiquePlan ? 'present' : 'missing'}.</div>}
        {!episodes.length && !artifacts.length && !qualitative && !creative && <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#475569', fontStyle: 'italic' }}>{_alloE2T("research_hub_ed.ui.no_method_episode_or_cross_tool", "No method episode or cross-tool provenance has been recorded yet.")}</p>}
      </Panel>
    );
  }
  function PortfolioStoragePanel(props) {
    var helper = window.ResearchHub && window.ResearchHub.helpers && window.ResearchHub.helpers.researchStorageHealth;
    if (typeof helper !== 'function') return null;
    var health = null;
    try { health = helper(props.journal); } catch (_) { return null; }
    if (!health || typeof health !== 'object') return null;
    var rawPct = (typeof health.percent === 'number' && Number.isFinite(health.percent)) ? health.percent : 0;
    var pct = Math.max(0, Math.min(100, rawPct));
    var color = health.status === 'healthy' ? '#1d4ed8' : health.status === 'warning' ? '#92400e' : '#991b1b';
    return (
      <Panel title={_alloE2T("research_hub_ed.ui.local_portfolio_storage", "Local portfolio storage")} subtitle={rawPct + _alloE2T("research_hub_ed.ui.of_4_mb_safety_budget", "% of 4 MB safety budget")}>
        <div data-educator-storage-health="true" role="progressbar" aria-label={_alloE2T("research_hub_ed.ui.local_portfolio_storage", "Local portfolio storage")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={rawPct + _alloE2T("research_hub_ed.ui.of_4_mb_safety_budget", "% of 4 MB safety budget")} style={{ height: '7px', borderRadius: '999px', overflow: 'hidden', background: '#e2e8f0' }}><div style={{ height: '100%', width: pct + '%', background: color }} /></div>
        <div style={{ marginTop: '6px', fontSize: '12px', color: health.status === 'healthy' ? '#475569' : color }}>{health.status === 'healthy' ? _alloE2T("research_hub_ed.ui.storage_is_within_the_local_safety", "Storage is within the local safety budget.") : _alloE2T("research_hub_ed.ui.recommend_portfolio_export_or_artifact_archi", "Recommend portfolio export or artifact archiving before additional audio or tool captures.")}</div>
      </Panel>
    );
  }
  function IntegrationHealthPanel(props) {
    var artifacts = edArr((props.journal || {}).capturedArtifacts);
    var helper = window.ResearchHub && window.ResearchHub.helpers && window.ResearchHub.helpers.assessResearchArtifactIntegration;
    if (!artifacts.length) return EmptyTrajectory(_alloE2T("research_hub_ed.ui.open_source_integration_health", "Open-source integration health"), _alloE2T("research_hub_ed.ui.no_approved_tool_artifacts_yet", "No approved tool artifacts yet. Contract, license, citation, and reproducibility checks appear here after capture."));
    var rows = artifacts.map(function (artifact) {
      var health = { status: 'needs_review', issues: [] };
      if (typeof helper === 'function') {
        try { health = helper(artifact) || health; } catch (_) {}
      } else if (artifact.integrationHealth && typeof artifact.integrationHealth === 'object') {
        health = artifact.integrationHealth;
      }
      return { artifact: artifact, health: health };
    });
    var healthy = rows.filter(function (row) { return row.health.status === 'healthy'; }).length;
    var review = rows.filter(function (row) { return row.health.status === 'needs_review'; }).length;
    var action = rows.filter(function (row) { return row.health.status === 'action_needed'; }).length;
    return (
      <Panel helpKey="research_hub_educator_integration_health" title={_alloE2T("research_hub_ed.ui.open_source_integration_health", "Open-source integration health")} subtitle={healthy + (" " + _alloE2T("research_hub_ed.ui.healthy", "healthy ·") + " ") + review + (" " + _alloE2T("research_hub_ed.ui.review", "review ·") + " ") + action + (" " + _alloE2T("research_hub_ed.ui.action_needed", "action needed"))}>
        <div data-educator-integration-health="true" style={{ display: 'grid', gap: '7px' }}>
          {rows.slice(-10).map(function (row, ri) {
            var artifact = row.artifact;
            var contract = (artifact.integrationContract && typeof artifact.integrationContract === 'object') ? artifact.integrationContract : {};
            var receipt = (artifact.reproducibilityReceipt && typeof artifact.reproducibilityReceipt === 'object') ? artifact.reproducibilityReceipt : {};
            var color = row.health.status === 'healthy' ? '#166534' : row.health.status === 'action_needed' ? '#991b1b' : '#92400e';
            var missingFields = Array.isArray(receipt.missingFields) ? receipt.missingFields.map(edScalar).filter(Boolean) : [];
            var privFindings = edArr(artifact.privacyFindings);
            var healthIssues = edArr(row.health.issues);
            return (
              <div key={artifact.id || ri} className="rhe-subcard" style={{ padding: '8px 10px', borderRadius: '9px', border: '1px solid ' + color, background: color + '0d' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '12px', color: '#1e293b' }}>{edScalar(artifact.sourceToolName || artifact.sourceToolId)} · {edScalar(artifact.sourceToolVersion) || _alloE2T("research_hub_ed.ui.version_unknown", "version unknown")}</strong>
                  <span style={{ fontSize: '12px', fontWeight: 900, color: color }}>{edScalar(row.health && row.health.status).replace('_', ' ')}</span>
                </div>
                <div style={{ marginTop: '3px', fontSize: '12px', color: '#475569' }}>{_alloE2T("research_hub_ed.ui.contract_v", "Contract v")}{edScalar(contract.schemaVersion) || '?'} {_alloE2T("research_hub_ed.ui.license", "· license:")} {(contract.license && edScalar(contract.license.spdx || contract.license.name)) || 'missing'} {_alloE2T("research_hub_ed.ui.citation", "· citation:")} {contract.citation && edScalar(contract.citation.text) ? 'declared' : 'missing'} {_alloE2T("research_hub_ed.ui.reproducibility", "· reproducibility:")} {edScalar(receipt.status) || 'missing'}
                  <span> {_alloE2T("research_hub_ed.ui.review_after", "· review after:")} {edScalar(contract.reviewAfter) || 'unknown'}</span>
                </div>
                {missingFields.length > 0 && <div style={{ marginTop: '3px', fontSize: '12px', color: '#92400e' }}><strong>{_alloE2T("research_hub_ed.ui.receipt_gaps", "Receipt gaps:")}</strong> {missingFields.join(', ')}</div>}
                {privFindings.length > 0 && <div style={{ marginTop: '3px', fontSize: '12px', color: '#6b21a8' }}><strong>{_alloE2T("research_hub_ed.ui.privacy_controls", "Privacy controls:")}</strong> {privFindings.map(function (finding) { return edScalar(finding.code); }).filter(Boolean).join(', ')}</div>}
                {artifact.legacyProvenance && typeof artifact.legacyProvenance === 'object' && <div style={{ marginTop: '3px', fontSize: '12px', color: '#92400e' }}><strong>{_alloE2T("research_hub_ed.ui.legacy_metadata", "Legacy metadata:")}</strong> {edScalar(artifact.legacyProvenance.reason)}{edScalar(artifact.legacyContextNote) ? (" " + _alloE2T("research_hub_ed.ui.learner_context_attached", "Learner context attached.")) : ''}</div>}
                {healthIssues.length > 0 && <ul style={{ margin: '4px 0 0', paddingInlineStart: '17px', fontSize: '12px', color: '#475569' }}>{healthIssues.map(function (issue, ii) { return <li key={issue.code || ii}>{edScalar(issue.message)}</li>; })}</ul>}
              </div>
            );
          })}
        </div>
        <Note>{_alloE2T("research_hub_ed.ui.health_reflects_declared_metadata_and_portfo", "Health reflects declared metadata and portfolio completeness; it does not independently certify a tool’s scientific validity or security.")}</Note>
      </Panel>
    );
  }
  var _RESEARCH_HUB_EDUCATOR_A11Y_CSS = `
[data-research-hub-educator="true"] .rhe-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
[data-research-hub-educator="true"] :where(button, a, summary, input, select, textarea, label) {
  touch-action: manipulation;
}
[data-research-hub-educator="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 2px;
}
.theme-dark [data-research-hub-educator="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid #a5b4fc !important;
  outline-offset: 2px !important;
}
.theme-dark [data-research-hub-educator="true"],
.theme-dark [data-research-hub-educator="true"] > div,
.theme-dark [data-research-hub-educator="true"] section,
.theme-dark [data-research-hub-educator="true"] details {
  color: #f1f5f9 !important;
}
.theme-dark [data-research-hub-educator="true"] :is(.rhe-panel, .rhe-callout, details, [data-educator-scorecard="true"] > div, [data-educator-integration-health="true"] > div) {
  background: #1e293b !important;
  background-image: none !important;
  border-color: #475569 !important;
  color: #f1f5f9 !important;
}
.theme-dark [data-research-hub-educator="true"] :is(.rhe-subcard, .rhe-pill, select, a[download]) {
  background: #0f172a !important;
  background-image: none !important;
  border-color: #64748b !important;
  color: #f8fafc !important;
}
.theme-dark [data-research-hub-educator="true"] :is(h3, h4, p, div, span, strong, li, summary, th, td, caption, label, em):not(button):not(button *) {
  color: #e2e8f0 !important;
}
.theme-dark [data-research-hub-educator="true"] button {
  background: #1e293b !important;
  color: #f8fafc !important;
  border-color: #64748b !important;
}
.theme-contrast [data-research-hub-educator="true"] :is(.rhe-header, .rhe-panel, .rhe-subcard, .rhe-callout, .rhe-pill, details, select, [data-educator-scorecard="true"] > div, [data-educator-integration-health="true"] > div) {
  background: #000000 !important;
  background-image: none !important;
  border-color: #ffff00 !important;
  color: #ffff00 !important;
}
.theme-contrast [data-research-hub-educator="true"] :is(h3, h4, p, div, span, strong, li, summary, th, td, caption, label, em):not(button):not(button *):not(a) {
  color: #ffff00 !important;
}
.theme-contrast [data-research-hub-educator="true"] :is(button, a[download]) {
  background: #000000 !important;
  color: #00ff00 !important;
  border: 2px solid #00ff00 !important;
}
.theme-contrast [data-research-hub-educator="true"] :is(button, a[download]):hover {
  background: #00ff00 !important;
  color: #000000 !important;
  border-color: #ffff00 !important;
}
.theme-contrast [data-research-hub-educator="true"] :focus-visible,
[data-research-hub-educator="true"][data-reading-theme="highContrast"] :focus-visible {
  outline: 3px solid #ffff00 !important;
  outline-offset: 2px !important;
}
[data-research-hub-educator="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(.rhe-panel, .rhe-subcard, .rhe-callout, .rhe-pill, details, [data-educator-scorecard="true"] > div, [data-educator-integration-health="true"] > div) {
  background: var(--allo-rt-surface, var(--allo-rt-bg, #ffffff)) !important;
  background-image: none !important;
  border-color: var(--allo-rt-border, #cbd5e1) !important;
  color: var(--allo-rt-fg, #0f172a) !important;
}
[data-research-hub-educator="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(section, details, [data-educator-scorecard="true"], .rhe-callout, .rhe-subcard) :is(h4, p, div, span, strong, li, summary, th, td, caption, label, em):not(button):not(button *) {
  color: var(--allo-rt-fg, #0f172a) !important;
}
[data-research-hub-educator="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) :is(button, select, a[download]) {
  background: var(--allo-rt-surface-raised, var(--allo-rt-surface, #f8fafc)) !important;
  color: var(--allo-rt-fg, #0f172a) !important;
  border-color: var(--allo-rt-border, #94a3b8) !important;
}
@media (forced-colors: active) {
  [data-research-hub-educator="true"],
  [data-research-hub-educator="true"] :is(.rhe-panel, .rhe-subcard, .rhe-callout, .rhe-pill, details, table, th, td) {
    background: Canvas !important;
    color: CanvasText !important;
    border: 1px solid CanvasText !important;
  }
  [data-research-hub-educator="true"] :is(button, select, input, textarea) {
    background: ButtonFace !important;
    color: ButtonText !important;
    border: 2px solid ButtonText !important;
  }
  [data-research-hub-educator="true"] [role="progressbar"] {
    border: 1px solid CanvasText !important;
    forced-color-adjust: none;
  }
  [data-research-hub-educator="true"] [role="progressbar"] > div {
    background: Highlight !important;
  }
  [data-research-hub-educator="true"] :focus-visible {
    outline: 2px solid Highlight !important;
    outline-offset: 2px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-research-hub-educator="true"],
  [data-research-hub-educator="true"] * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
@media screen {
  html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-research-hub-educator="true"],
  html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-research-hub-educator="true"] :is(.rhe-header, .rhe-panel, .rhe-subcard, .rhe-callout, .rhe-pill, details, [data-educator-scorecard="true"] > div, [data-educator-integration-health="true"] > div, div[style*="background"], section[style*="background"]) {
    background: var(--allo-rt-surface, #faf5eb) !important;
    background-color: var(--allo-rt-surface, #faf5eb) !important;
    background-image: none !important;
    border-color: var(--allo-rt-border, #cbd5e1) !important;
    color: var(--allo-rt-fg, #1f2937) !important;
  }
  html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-research-hub-educator="true"] :is(h1, h2, h3, h4, p, div, span, strong, li, summary, th, td, caption, label, em, small):not(button):not(button *):not(a[download]):not(a[download] *) {
    color: var(--allo-rt-fg, #1f2937) !important;
  }
  html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body [data-research-hub-educator="true"] :is(button, select, input, textarea, a[download]) {
    background: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important;
    color: var(--allo-rt-fg, #1f2937) !important;
    border-color: var(--allo-rt-border, #94a3b8) !important;
  }
  :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-research-hub-educator="true"] {
    background: #0f172a !important;
    color: #f1f5f9 !important;
    color-scheme: dark;
  }
  :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-research-hub-educator="true"] :is(.rhe-header, .rhe-panel, .rhe-callout, details, [data-educator-scorecard="true"] > div, [data-educator-integration-health="true"] > div, div[style*="background"], section[style*="background"]) {
    background: #1e293b !important;
    background-image: none !important;
    border-color: #475569 !important;
    color: #f1f5f9 !important;
  }
  :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-research-hub-educator="true"] :is(.rhe-subcard, .rhe-pill, select, input, textarea, a[download]) {
    background: #0f172a !important;
    background-image: none !important;
    border-color: #64748b !important;
    color: #f8fafc !important;
  }
  :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-research-hub-educator="true"] :is(h1, h2, h3, h4, p, div, span, strong, li, summary, th, td, caption, label, em, small):not(button):not(button *):not(a[download]):not(a[download] *) {
    color: #f1f5f9 !important;
  }
  :is(html.dark body, html.theme-dark body, html[data-reading-theme="dark"] body, html body.dark, html body.theme-dark, html body[data-reading-theme="dark"], html body .dark, html body .theme-dark, html body [data-reading-theme="dark"]) [data-research-hub-educator="true"] button {
    background: #1e293b !important;
    color: #f8fafc !important;
    border-color: #64748b !important;
  }
  :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-research-hub-educator="true"],
  :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-research-hub-educator="true"] :is(.rhe-header, .rhe-panel, .rhe-subcard, .rhe-callout, .rhe-pill, details, select, input, textarea, [data-educator-scorecard="true"] > div, [data-educator-integration-health="true"] > div, div[style*="background"], section[style*="background"]) {
    background: #000000 !important;
    background-image: none !important;
    border-color: #ffff00 !important;
    color: #ffffff !important;
    color-scheme: dark;
  }
  :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-research-hub-educator="true"] :is(h1, h2, h3, h4, p, div, span, strong, li, summary, th, td, caption, label, em, small):not(button):not(button *):not(a[download]):not(a[download] *) {
    color: #ffffff !important;
  }
  :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-research-hub-educator="true"] :is(button, a[download]) {
    background: #000000 !important;
    background-image: none !important;
    color: #ffff00 !important;
    border: 2px solid #ffff00 !important;
  }
  :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-research-hub-educator="true"] :is(button, a[download]) * {
    color: #ffff00 !important;
  }
  :is(html.theme-contrast body, html[data-reading-theme="highContrast"] body, html body.theme-contrast, html body[data-reading-theme="highContrast"], html body .theme-contrast, html body [data-reading-theme="highContrast"]) [data-research-hub-educator="true"] :focus-visible {
    outline: 3px solid #ffff00 !important;
    outline-offset: 2px !important;
  }
}
`;
  function _ensureResearchHubEducatorA11yCss() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('allo-research-hub-educator-a11y-css')) return;
    var s = document.createElement('style');
    s.id = 'allo-research-hub-educator-a11y-css';
    s.textContent = _RESEARCH_HUB_EDUCATOR_A11Y_CSS;
    document.head.appendChild(s);
  }
  _ensureResearchHubEducatorA11yCss();

  function DashboardRoot(props) {
    var ctx = (props && props.ctx && typeof props.ctx === 'object') ? props.ctx : {};
    _alloE2PropT = (typeof ctx.t === 'function') ? ctx.t : null;
    var t = (typeof ctx.t === 'function') ? ctx.t : function (k) { return k; };
    var j = (ctx.journal && typeof ctx.journal === 'object') ? ctx.journal : {};
    var onExit = (typeof ctx.onExit === 'function') ? ctx.onExit : function () {};
    var lane = edScalar(j.activeLane);
    var isKnownLane = lane === 'scientific' || lane === 'engineering' || lane === 'humanities';
    var bt = useEducatorBionic();
    var _rt = useState(function () {
      try {
        if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
          return (window.__alloReadingSettings.get() || {}).readingTheme || 'default';
        }
      } catch (_) {}
      return 'default';
    });
    var readingTheme = _rt[0]; var setReadingTheme = _rt[1];
    var _copied = useState(false);
    var copiedSummary = _copied[0]; var setCopiedSummary = _copied[1];
    var _copyStatus = useState('');
    var copyStatusMsg = _copyStatus[0]; var setCopyStatusMsg = _copyStatus[1];
    var _focusLens = useState('all');
    var focusLens = _focusLens[0]; var setFocusLens = _focusLens[1];
    var mountedRef = useRef(true);
    var copyTimerRef = useRef(null);
    useEffect(function () {
      _ensureResearchHubEducatorA11yCss();
      mountedRef.current = true;
      var syncRt = function () {
        try {
          if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
            setReadingTheme((window.__alloReadingSettings.get() || {}).readingTheme || 'default');
          }
        } catch (_) {}
      };
      syncRt();
      if (typeof window !== 'undefined') {
        window.addEventListener('alloflow:reading-settings-changed', syncRt);
        window.addEventListener('alloflow:module-registry-changed', syncRt);
      }
      return function () {
        mountedRef.current = false;
        if (typeof window !== 'undefined') {
          window.removeEventListener('alloflow:reading-settings-changed', syncRt);
          window.removeEventListener('alloflow:module-registry-changed', syncRt);
        }
        if (copyTimerRef.current) { clearTimeout(copyTimerRef.current); copyTimerRef.current = null; }
      };
    }, []);

    var audit = useMemo(function () { return safeAuditJournal(j); }, [j]);
    var conferencePrompts = useMemo(function () { return buildConferencePrompts(j, audit); }, [j, audit]);
    var statusToneState = useState('ok');
    var statusTone = statusToneState[0]; var setStatusTone = statusToneState[1];
    var handleDownloadBriefMd = function () {
      try {
        var md = buildConferenceBriefMarkdown(j, audit, conferencePrompts);
        var blob = new Blob([String(md || '')], { type: 'text/markdown;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a'); a.href = url; a.download = 'inquiry-conference-brief.md';
        document.body.appendChild(a); a.click();
        setTimeout(function () {
          try { if (a.parentNode) document.body.removeChild(a); } catch (_) {}
          try { URL.revokeObjectURL(url); } catch (_) {}
        }, 1500);
        setStatusTone('ok');
        setCopyStatusMsg('Downloaded conference brief (.md).');
      } catch (_) {
        setStatusTone('error');
        setCopyStatusMsg('Could not download the Markdown brief in this browser.');
      }
    };

    var handleDownloadBriefHtml = function () {
      try {
        var esc = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); };
        var rawLang = String((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').trim();
        var safeLang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(rawLang) ? rawLang : 'en';
        var isRtl = (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl') || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:-|$)/i.test(safeLang);
        var md = buildConferenceBriefMarkdown(j, audit, conferencePrompts);
        var blocks = [];
        var inList = false;
        String(md || '').split(/\r?\n/).forEach(function (line) {
          var tLine = line.trim();
          if (!tLine) {
            if (inList) { blocks.push('</ul>'); inList = false; }
            return;
          }
          if (/^[-*]\s+/.test(tLine)) {
            if (!inList) { blocks.push('<ul>'); inList = true; }
            blocks.push('<li>' + esc(tLine.replace(/^[-*]\s+/, '')) + '</li>');
            return;
          }
          if (inList) { blocks.push('</ul>'); inList = false; }
          if (/^###\s+/.test(tLine)) blocks.push('<h3>' + esc(tLine.replace(/^###\s+/, '')) + '</h3>');
          else if (/^##\s+/.test(tLine)) blocks.push('<h2>' + esc(tLine.replace(/^##\s+/, '')) + '</h2>');
          else if (/^#\s+/.test(tLine)) blocks.push('<h1>' + esc(tLine.replace(/^#\s+/, '')) + '</h1>');
          else blocks.push('<p>' + esc(tLine) + '</p>');
        });
        if (inList) blocks.push('</ul>');
        var body = blocks.join('\n');
        var html = '<!DOCTYPE html><html lang="' + esc(safeLang) + '"' + (isRtl ? ' dir="rtl"' : '') + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\';"><meta name="referrer" content="no-referrer"><title>Inquiry Conference Brief</title><style>:root{color-scheme:light;print-color-adjust:exact;-webkit-print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;max-width:820px;margin:20px auto;padding:0 16px;color:#0f172a;background:#ffffff;line-height:1.55}h1{font-size:1.35rem;border-bottom:2px solid #3730a3;padding-bottom:6px}h2{font-size:1.08rem;margin-top:16px}h3{font-size:0.98rem;margin-top:12px}ul{margin:6px 0 10px;padding-inline-start:22px}li{margin:4px 0}footer{margin-top:24px;border-top:1px solid #cbd5e1;padding-top:8px;font-size:11px;color:#475569}@media print{body{margin:0;padding:0}}</style></head><body><main>' + body + '</main><footer>Generated locally by AlloFlow Research Hub Educator View.</footer></body></html>';
        var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a'); a.href = url; a.download = 'inquiry-conference-brief.html';
        document.body.appendChild(a); a.click();
        setTimeout(function () {
          try { if (a.parentNode) document.body.removeChild(a); } catch (_) {}
          try { URL.revokeObjectURL(url); } catch (_) {}
        }, 1500);
        setStatusTone('ok');
        setCopyStatusMsg('Downloaded printable conference brief (HTML).');
      } catch (_) {
        setStatusTone('error');
        setCopyStatusMsg('Could not download the HTML brief in this browser.');
      }
    };

    var scorecard = useMemo(function () {
      var loopCount = edArr(j.loopBacks).length;
      var revisionCount = edArr(j.modelSnapshots).length + edArr(j.buildLog).length + edArr(j.failureLog).length;
      edArr(j.claimEvidenceLinks).forEach(function (l) {
        revisionCount += edArr(l.qualifierRevisionLog).length + edArr(l.warrantRevisionLog).length;
      });
      var evidenceCount = edArr(j.sources).length + edArr(j.capturedArtifacts).length + edArr(j.claimEvidenceLinks).length;
      var aiHist = edArr(j.aiHistory);
      var aiBlocked = aiHist.filter(function (h) { return !!h.blocked; }).length;
      return {
        loopCount: loopCount,
        revisionCount: revisionCount,
        evidenceCount: evidenceCount,
        aiDone: aiHist.length - aiBlocked,
        aiBlocked: aiBlocked,
      };
    }, [j]);

    var handleCopySummary = function () {
      copyTextSafely(buildInquirySummaryText(j)).then(function (ok) {
        if (!mountedRef.current) return;
        if (!ok) {
          setStatusTone('error');
          setCopyStatusMsg(_alloE2T("research_hub_ed.ui.copy_failed", "Clipboard access was unavailable. Use Download brief (.md) instead."));
          return;
        }
        setCopiedSummary(true);
        setStatusTone('ok');
        setCopyStatusMsg(_alloE2T("research_hub_ed.ui.copied_summary_status", "Inquiry summary copied to clipboard."));
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(function () {
          copyTimerRef.current = null;
          if (mountedRef.current) { setCopiedSummary(false); setCopyStatusMsg(''); }
        }, 2200);
      });
    };

    var hasSciWork = edArr(j.modelSnapshots).length > 0 || edArr(j.claims).length > 0;
    var hasEngWork = edArr(j.buildLog).length > 0 || edArr(j.failureLog).length > 0 || edArr(j.criteriaWeightLog).length > 0 || edArr(j.designClaims).length > 0 || edArr(j.tradeOffLedger).length > 0;
    var hasHumWork = edArr(j.claimEvidenceLinks).length > 0 || edArr(j.sources).length > 0 || edArr(j.framingProbes).length > 0 || edArr(j.positionalitySnapshots).length > 0 || edArr(j.compositions).length > 0 || !!(j.humanitiesPosition && typeof j.humanitiesPosition === 'object');
    var showProvenance = focusLens === 'all' || focusLens === 'provenance';
    var showTrajectories = focusLens === 'all' || focusLens === 'trajectories';
    var showFlags = focusLens === 'all' || focusLens === 'flags';

    var handleEducatorActionsKeyDown = function (e) {
      if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      var items = Array.from(e.currentTarget.querySelectorAll('a[href], button:not([disabled])')).filter(function (el) { return !el.hidden && el.getAttribute('aria-hidden') !== 'true' && !el.closest('[hidden], [inert]'); });
      var cur = items.indexOf(e.target);
      if (cur < 0 || items.length < 2) return;
      var rtl = false;
      try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
      var next = cur;
      if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = items.length - 1;
      else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) next = (cur + 1) % items.length;
      else next = (cur - 1 + items.length) % items.length;
      e.preventDefault();
      items[next] && items[next].focus();
    };
    return (
      <div data-research-hub-educator="true" data-help-key="research_hub_educator_dashboard" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} onKeyDown={function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
        try { if (e.target && typeof e.target.matches === 'function' && e.target.matches('select:open')) return; } catch (_) {}
        var openDet = e.target && typeof e.target.closest === 'function' ? e.target.closest('details[open]') : null;
        if (openDet && e.currentTarget.contains(openDet)) {
          e.preventDefault();
          e.stopPropagation();
          openDet.open = false;
          var sum = openDet.querySelector(':scope > summary');
          if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
        }
      }} style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'start' }}>
        <DashboardHeader journal={j} />
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <button type="button" onClick={onExit}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 transition-colors motion-reduce:transition-none"
            style={{
              minHeight: '44px', display: 'inline-flex', alignItems: 'center',
              padding: '8px 16px', borderRadius: '999px',
              background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1',
              fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
            {'\u{2190} '}{t('research_hub.educator_view_exit') || 'Return to student view'}
          </button>
          <div data-educator-toolbar-actions="true" onKeyDown={handleEducatorActionsKeyDown} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 700, color: '#334155' }}>
              <span>{_alloE2T("research_hub_ed.ui.focus_lens", "Focus:")}</span>
              <select
                data-educator-focus-filter="true"
                aria-label={_alloE2T("research_hub_ed.ui.focus_lens_aria", "Focus educator dashboard panels")}
                value={focusLens}
                onChange={function (e) { setFocusLens(e.target.value); }}
                style={{ minHeight: '44px', padding: '6px 10px', borderRadius: '999px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1e293b', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
              >
                <option value="all">{_alloE2T("research_hub_ed.ui.lens_all", "All panels")}</option>
                <option value="flags">{_alloE2T("research_hub_ed.ui.lens_flags", "Flags & evidence gaps")}</option>
                <option value="trajectories">{_alloE2T("research_hub_ed.ui.lens_trajectories", "Revision trajectories")}</option>
                <option value="provenance">{_alloE2T("research_hub_ed.ui.lens_provenance", "Provenance & tool health")}</option>
              </select>
            </label>
            <a
              data-educator-export-brief="true"
              href="#download-conference-brief"
              download="inquiry-conference-brief.md"
              onClick={function (e) { e.preventDefault(); handleDownloadBriefMd(); }}
              style={{
                minHeight: '44px', boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', gap: '6px',
                padding: '8px 14px', borderRadius: '999px', textDecoration: 'none',
                background: '#ffffff', color: '#3730a3', border: '1px solid #818cf8',
                fontSize: '12px', fontWeight: 700, cursor: 'pointer',
              }}
            >
              <span aria-hidden="true">{'⬇ '}</span>{_alloE2T("research_hub_ed.ui.download_brief", "Download brief (.md)")}
            </a>
            <button
              type="button"
              data-educator-export-brief-html="true"
              onClick={handleDownloadBriefHtml}
              style={{
                minHeight: '44px', boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', gap: '6px',
                padding: '8px 14px', borderRadius: '999px',
                background: '#ffffff', color: '#3730a3', border: '1px solid #818cf8',
                fontSize: '12px', fontWeight: 700, cursor: 'pointer',
              }}
            >
              <span aria-hidden="true">{'🖨 '}</span>{_alloE2T("research_hub_ed.ui.download_brief_html", "Printable brief (HTML)")}
            </button>
            <button type="button" onClick={handleCopySummary}
              data-educator-copy-summary="true"
              data-help-key="research_hub_educator_copy_summary"
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 transition-colors motion-reduce:transition-none"
              style={{
                minHeight: '44px', display: 'inline-flex', alignItems: 'center', gap: '6px',
                padding: '8px 16px', borderRadius: '999px',
                background: copiedSummary ? '#ecfdf5' : '#ffffff',
                color: copiedSummary ? '#065f46' : '#1e293b',
                border: '1px solid ' + (copiedSummary ? '#34d399' : '#cbd5e1'),
                fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
              {copiedSummary ? _alloE2T("research_hub_ed.ui.copied_summary", "✓ Copied summary") : _alloE2T("research_hub_ed.ui.copy_inquiry_summary", "📋 Copy inquiry summary")}
            </button>
          </div>
        </div>
        <div role="status" aria-live="polite" style={{ fontSize: '12px', color: copyStatusMsg && statusTone === 'error' ? '#991b1b' : '#166534', fontWeight: 700, minHeight: copyStatusMsg ? '18px' : '0px' }}>
          {copyStatusMsg}
        </div>
        {typeof j.v === 'number' && j.v > 0 && j.v < 4 && (
          <div className="rhe-callout" role="note" style={{ padding: '8px 10px', borderRadius: '10px', background: '#fffbeb', border: '1px solid #fcd34d', fontSize: '12px', color: '#92400e' }}>
            <strong>{_alloE2T("research_hub_ed.ui.legacy_schema_notice", "Earlier portfolio version (v{v}):", { v: j.v })}</strong> {_alloE2T("research_hub_ed.ui.legacy_schema_body", "Some newer provenance or humanities fields did not exist when this portfolio was created.")}
          </div>
        )}

        <div data-educator-scorecard="true" data-help-key="research_hub_educator_scorecard" role="group" aria-label={_alloE2T("research_hub_ed.ui.inquiry_health_snapshot", "Inquiry health snapshot")} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px' }}>
          <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#f5f3ff', border: '1px solid #ddd6fe' }}>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#5b21b6' }}>{scorecard.loopCount}</div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#4c1d95' }}>{_alloE2T("research_hub_ed.ui.loop_backs_2", "Loop-backs")}</div>
          </div>
          <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#ecfeff', border: '1px solid #a5f3fc' }}>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#155e75' }}>{scorecard.revisionCount}</div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#164e63' }}>{_alloE2T("research_hub_ed.ui.revisions_builds", "Revisions & builds")}</div>
          </div>
          <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#166534' }}>{scorecard.evidenceCount}</div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#14532d' }}>{_alloE2T("research_hub_ed.ui.sources_artifacts", "Sources & artifacts")}</div>
          </div>
          <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#f8fafc', border: '1px solid #cbd5e1' }}>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#1e293b' }}>{scorecard.aiDone}{scorecard.aiBlocked > 0 ? ' / ' + scorecard.aiBlocked + ' gated' : ''}</div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>{_alloE2T("research_hub_ed.ui.ai_scaffolding", "AI scaffolding")}</div>
          </div>
        </div>

        <GradingPrincipleBanner />
        {showFlags && <EvidenceAuditPanel audit={audit} />}
        {showFlags && <ConferencePromptsPanel prompts={conferencePrompts} />}
        {(focusLens === 'all' || focusLens === 'trajectories') && <ProcessEvidenceMatrix journal={j} />}
        {showProvenance && <MethodProvenancePanel journal={j} />}
        {showProvenance && <PortfolioStoragePanel journal={j} />}
        {showProvenance && <IntegrationHealthPanel journal={j} />}

        {/* Lane-specific trajectory */}
        {showTrajectories && lane === 'scientific' && <ModelTrajectoryPanel journal={j} />}
        {showTrajectories && lane === 'engineering' && <BuildTestTrajectoryPanel journal={j} />}
        {showTrajectories && lane === 'humanities' && <WarrantTrajectoryPanel journal={j} />}
        {showTrajectories && !isKnownLane && (
          <div className="rhe-callout" style={{ padding: '12px', borderRadius: '12px',
            background: '#f8fafc', border: '1px solid #cbd5e1',
            fontSize: '12px', color: '#475569', fontStyle: 'italic' }}>{bt(lane ? _alloE2T("research_hub_ed.ui.unrecognized_lane_notice", "Active workspace '{lane}' uses cross-lane trajectory panels below.", { lane: lane }) : _alloE2T("research_hub_ed.ui.no_active_lane_cross_lane_panels", "No active lane. Cross-lane panels below still show loop-back density and AI usage shape across whichever lanes the student has worked in."))}</div>
        )}

        {/* Cross-lane panels */}
        {(showTrajectories || showFlags) && <LoopBackPanel journal={j} />}
        {(showTrajectories || showFlags) && <AiUsagePanel journal={j} />}

        {/* If the student worked in multiple lanes, also show the others' headlines */}
        {showTrajectories && lane !== 'scientific' && hasSciWork && (
          <ModelTrajectoryPanel journal={j} />
        )}
        {showTrajectories && lane !== 'engineering' && hasEngWork && (
          <BuildTestTrajectoryPanel journal={j} />
        )}
        {showTrajectories && lane !== 'humanities' && hasHumWork && (
          <WarrantTrajectoryPanel journal={j} />
        )}

        <AntiPatternsBanner />
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────
  // Register
  // ───────────────────────────────────────────────────────────────────────
  window.ResearchHub.registerEducatorView({
    label: _alloE2T("research_hub_ed.ui.inquiry_health_dashboard", "Inquiry Health Dashboard"),
    render: function (ctx) {
      return <DashboardRoot ctx={ctx} />;
    },
    __tier: 2,
  });

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.ResearchHubEducator = { __tier: 2 };

  console.log('[CDN] ResearchHubEducator loaded (Tier 2)');
})();
