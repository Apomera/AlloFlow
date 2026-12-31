var _alloS2PropT = null;
function _alloS2T(key, fallback, params) {
  var fn = (typeof _alloS2PropT === 'function' ? _alloS2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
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
// view_misc_modals_source.jsx — 4-modal cluster (Round 5 Tier B)
//
// Bundles four small modals into a single CDN module:
//   - GroupSessionModal   (showGroupModal && activeSessionCode && sessionData)
//   - PdfDiffViewer       (diffViewOpen && pdfFixResult)
//   - UDLGuideModal       (showUDLGuide)
//   - AIBackendModal      (showAIBackendModal && !_isCanvasEnv)
//
// Total ~527 lines extracted from AlloFlowANTI.txt.
// Closure deps generated via SCOPE-AWARE enumerator (handles param shadowing).

// The current Gemini Canvas share link. release.json is the ONE source of truth and
// launch.html already reads it at runtime; this module does the same, so a student on
// an older pinned build still lands on the newest Canvas. Until that fetch lands, or if
// it fails, the button opens the launcher, which forwards to the current link.
// No share link is compiled in: this module is integrity-pinned, and stamping a new
// link into it after a Canvas build was cut made that build reject the module
// ([CDN-FAIL] MiscModals, 2026-10-28). tests/canvas_link_in_app_runtime.test.js holds it.
const CANVAS_FALLBACK_URL = 'https://alloflow-cdn.pages.dev/launch';
const CANVAS_RELEASE_JSON_URL = 'https://alloflow-cdn.pages.dev/release.json';
const CANVAS_SHARE_URL_RE = /^https:\/\/(?:gemini\.google\.com\/share\/[a-f0-9]+|share\.gemini\.google\/[A-Za-z0-9]+)$/;

const _vmHasOwn = Object.prototype.hasOwnProperty;
const _vmIsBlockedKey = (k) => k === '__proto__' || k === 'constructor' || k === 'prototype';
const _vmSafeJsonParse = (raw, fallback) => {
  if (typeof raw !== 'string' || !raw) return fallback;
  try {
    const parsed = JSON.parse(raw, (k, v) => (_vmIsBlockedKey(k) ? undefined : v));
    return parsed === undefined ? fallback : parsed;
  } catch (_) {
    return fallback;
  }
};
const _vmHardAiPolicyBlocked = () => {
  if (typeof window === 'undefined') return false;
  try {
    if (window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true
      || window.__alloQrStudentMode === true || window.__alloOfflineOnly === true) {
      return true;
    }
    const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (mp && typeof mp === 'object' && (mp.enabled === false || (Array.isArray(mp.connections) && mp.connections.length === 0))) {
      return true;
    }
    const sp = window.AlloModules && window.AlloModules.StudentPolicy;
    if (sp && typeof sp === 'object' && (sp.aiDisabled === true || sp.aiEnabled === false)) return true;
  } catch (_) {
    return true;
  }
  return false;
};
const _VM_CRISIS_RE = /\b(?:kill\s+my\s*self|end\s+my\s+life|want\s+to\s+die|want\s+to\s+kill\s+myself|commit\s+suicide|suicidal|hurt\s+myself|harm\s+myself|self[\s-]?harm|cut\s+myself|overdose\s+on)\b/i;
const _VM_CRISIS_MSG = 'If you or someone you know is in crisis or thinking about self-harm, please pause and reach out to a trusted adult or professional right away. Call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency.';
const _vmScreenCrisis = (text) => {
  const s = String(text || '').trim();
  if (!s) return null;
  try {
    const checker = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.SafetyContentChecker;
    if (checker && typeof checker.check === 'function') {
      const res = checker.check(s);
      if (res && (res.severity === 'crisis' || res.category === 'self_harm' || res.crisis === true || res.blocked === true)) {
        return { blocked: true, message: _VM_CRISIS_MSG };
      }
    }
  } catch (_) {}
  if (_VM_CRISIS_RE.test(s)) return { blocked: true, message: _VM_CRISIS_MSG };
  return null;
};
const _vmSanitizeSearchEntryPoint = (raw) => {
  let html = String(raw || '').slice(0, 20000);
  if (!html) return '';
  html = html
    .replace(/<\s*(?:script|iframe|object|embed|applet|meta|base|link|form|svg|math|img)\b[^>]*>[\s\S]*?<\s*\/\s*(?:script|iframe|object|embed|applet|meta|base|link|form|svg|math|img)\s*>/gi, '')
    .replace(/<\s*(?:script|iframe|object|embed|applet|meta|base|link|form|svg|math|img)\b[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/gi, 'blocked:')
    .replace(/url\s*\(\s*["']?\s*(?:https?:|\/\/|javascript:)[^)]*\)/gi, 'none');
  return html;
};

function AllobotEvidenceCard({ evidence, tx, renderFormattedText }) {
  if (!evidence) return null;
  const safe = value => { try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''; } catch (_) { return ''; } };
  const sources = (evidence.sources || []).filter(source => safe(source.url));
  const found = evidence.status === 'sources-found' && sources.length > 0;
  const status = found ? tx('chat_guide.evidence_found', 'Public sources found; review the evidence')
    : evidence.status === 'disabled' ? tx('chat_guide.evidence_disabled', 'Web lookup is off in AI backend settings.')
    : evidence.status === 'managed-disabled' ? tx('chat_guide.evidence_managed_off', 'Not searched: external research is disabled by this managed deployment.')
    : evidence.status === 'private-query' ? tx('chat_guide.evidence_private', 'Not searched: this looks like it contains an email address, phone number or ID number. Remove it and ask again.')
    : evidence.status === 'needs-public-query' ? tx('chat_guide.evidence_query_needed', 'Not searched: provide an official standard code or a standalone public claim.')
    : tx('chat_guide.evidence_unavailable', 'Web evidence unavailable. This answer is not web-verified.');
  return <section className="mt-3 border-t border-current/20 pt-2 min-w-0" aria-label={tx('chat_guide.evidence_label', 'Sources and evidence')}>
    <p className="text-xs font-semibold">{status}</p>
    {found && <>
      <p className="text-xs mt-1">{evidence.basis === 'search-excerpts'
        ? tx('chat_guide.evidence_excerpt_notice', 'Search excerpts only. Full pages have not been read by this lookup.')
        : tx('chat_guide.evidence_grounding_notice', 'Google-grounded research. Allobot’s application to your lesson is an AI interpretation.')}</p>
      <ol className="mt-2 space-y-2 list-none p-0">
        {sources.map(source => <li key={source.id} className="min-w-0 text-xs">
          <a href={safe(source.url)} target="_blank" rel="noopener noreferrer" className="underline font-medium inline-block min-h-6 break-words" style={{ overflowWrap: 'anywhere' }}>
            [{source.id}] {source.title} ↗
          </a>
          <p className="break-words" style={{ overflowWrap: 'anywhere' }}>{source.publisher}</p>
          {source.excerpt && <details className="mt-1"><summary className="cursor-pointer min-h-6">{tx('chat_guide.evidence_excerpt', 'Search excerpt')}</summary><p className="mt-1 whitespace-pre-wrap break-words">{source.excerpt}</p></details>}
        </li>)}
      </ol>
      <details className="mt-2 text-xs">
        <summary className="cursor-pointer min-h-6">{tx('chat_guide.evidence_lookup_details', 'Lookup details')}</summary>
        <p className="break-words">{evidence.provider} · {evidence.checkedAt && new Date(evidence.checkedAt).toLocaleDateString()}</p>
        <p className="break-words">{evidence.query}</p>
        {evidence.summary && <div className="mt-2"><p className="font-medium">{tx('chat_guide.evidence_summary', 'AI research summary (not an original source passage)')}</p>{renderFormattedText(evidence.summary)}</div>}
      </details>
      {evidence.searchEntryPoint && <iframe title={tx('chat_guide.evidence_google_suggestions', 'Google Search suggestions')}
        className="w-full border-0 mt-2" style={{ height: 180 }} referrerPolicy="no-referrer"
        sandbox="allow-popups allow-popups-to-escape-sandbox"
        srcDoc={'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'; object-src \'none\'">' + _vmSanitizeSearchEntryPoint(evidence.searchEntryPoint)} />}
    </>}
  </section>;
}


// Keep each recommendation a native, independently named action. The host owns
// availability and request freshness; the card only sends the selected identity.
function AllobotCommandOptions({ options, requestId, tx, disabled, styles, onChoose }) {
  const descriptionPrefix = React.useId();
  return <ol className="mt-3 space-y-2 list-none p-0 min-w-0" aria-label={tx('chat_guide.command_options', 'Choose an action')} data-testid="command-options">
    {options.map((option, index) => {
      const descriptionId = descriptionPrefix + '-' + index;
      const description = <>
        {option.effect && <p><span className="font-semibold">{tx('chat_guide.command_effect', 'What it does')}: </span>{option.effect}</p>}
        {option.reason && <p><span className="font-semibold">{tx('chat_guide.command_reason', 'Why it fits')}: </span>{option.reason}</p>}
      </>;
      return <li key={option.commandId} className="min-w-0 rounded-lg border border-current/20 p-3" style={{ overflowWrap: 'anywhere' }}>
        <p className={'text-xs font-semibold mb-2 ' + styles.subText}>
          {index === 0 ? tx('chat_guide.command_suggested', 'Suggested') : tx('chat_guide.command_alternative', 'Alternative')}
        </p>
        <button type="button" disabled={disabled || !requestId}
          aria-describedby={descriptionId}
          className={'w-full min-w-0 px-3 py-2 rounded-lg text-sm font-bold text-start whitespace-normal break-words disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ' + (index === 0 ? styles.button : styles.secondaryButton)}
          style={{ minHeight: 44, overflowWrap: 'anywhere', outlineOffset: 3 }}
          onClick={() => onChoose({ action: 'command-option', requestId, commandId: option.commandId })}>
          {option.label}
        </button>
        {index === 0
          ? <div id={descriptionId} className="mt-2 space-y-1 text-xs break-words" style={{ overflowWrap: 'anywhere' }}>{description}</div>
          : <>
            <div id={descriptionId} className="sr-only">{description}</div>
            <details className="mt-1 text-xs" data-testid="command-option-details">
              <summary className="cursor-pointer rounded px-1 py-2 font-medium focus-visible:ring-2 focus-visible:ring-indigo-500" style={{ minHeight: 44 }}>
                {tx('chat_guide.command_option_details', 'Details')}<span className="sr-only">: {option.label}</span>
              </summary>
              <div className="space-y-1 break-words" style={{ overflowWrap: 'anywhere' }}>{description}</div>
            </details>
          </>}
      </li>;
    })}
  </ol>;
}

function AllobotCommandContext({ summary, tx }) {
  if (!summary || typeof summary !== 'object') return null;
  const parts = [];
  if (summary.newLesson === true) {
    parts.push(tx('chat_guide.context_new_lesson', 'New lesson'));
    parts.push(tx('chat_guide.context_source_to_prepare', 'Source to prepare'));
  } else if (summary.source === 'current') parts.push(tx('chat_guide.context_current_source', 'Using current source'));
  else if (summary.source === 'analysis') parts.push(tx('chat_guide.context_source_analysis', 'Using source analysis'));
  else if (summary.source === 'none') parts.push(tx('chat_guide.context_no_source', 'Source not added yet'));
  if (typeof summary.grade === 'string' && summary.grade.trim()) parts.push(summary.grade.trim().slice(0, 40));
  if (summary.newLesson !== true) {
    if (summary.plan === 'blueprint') parts.push(tx('chat_guide.context_lesson_plan_ready', 'Lesson plan ready'));
    else if (summary.plan === 'full-pack') parts.push(tx('chat_guide.context_full_pack_ready', 'Full Pack plan ready'));
    else if (summary.plan === 'none') parts.push(tx('chat_guide.context_no_plan', 'No plan generated yet'));
  }
  const count = summary.newLesson === true ? 0 : Number(summary.resourceCount);
  if (Number.isInteger(count) && count > 0 && count <= 999) parts.push(String(count) + ' ' + (count === 1 ? tx('chat_guide.context_resource', 'saved resource') : tx('chat_guide.context_resources', 'saved resources')));
  return parts.length ? <p role="note" className="mb-2 text-xs font-medium break-words" aria-label={tx('chat_guide.context_summary', 'Current lesson context')} data-testid="command-context-summary" style={{ overflowWrap: 'anywhere' }}>{parts.join(' · ')}</p> : null;
}

function AllobotCommandProgress({ progress, tx }) {
  const [now, setNow] = React.useState(() => Date.now());
  const startedAt = Number(progress && progress.startedAt);
  const phaseStartedAt = Number(progress && progress.phaseStartedAt);
  const validStart = Number.isFinite(startedAt) && startedAt > 0;
  React.useEffect(() => {
    if (!validStart) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [validStart, startedAt]);
  const phase = progress && progress.phase;
  const label = phase === 'preparing-tools' ? tx('chat_guide.progress_preparing_tools', 'Preparing lesson tools')
    : phase === 'generating' ? tx('chat_guide.progress_generating', 'Generating resources')
    : phase === 'starting' ? tx('chat_guide.progress_starting', 'Starting your action')
    : tx('chat_guide.progress_working', 'Working on your request');
  const elapsed = validStart ? Math.min(86400, Math.max(0, Math.floor((now - startedAt) / 1000))) : null;
  const phaseElapsed = Number.isFinite(phaseStartedAt) && phaseStartedAt > 0 ? Math.max(0, now - phaseStartedAt) : (elapsed || 0) * 1000;
  const slow = phaseElapsed >= (phase === 'preparing-tools' ? 30000 : 60000);
  return <div className="mt-2 space-y-1 text-xs" data-testid="command-progress">
    <p role="status" aria-live="polite" aria-atomic="true" className="font-semibold">{label}</p>
    {elapsed !== null && <p aria-live="off" data-testid="command-elapsed">{tx('chat_guide.progress_elapsed', 'Elapsed')}: {elapsed}s</p>}
    {slow && <p role="status">{tx('chat_guide.progress_slow', 'This is taking longer than usual. Check the current progress before retrying.')}</p>}
  </div>;
}

function AllobotCommandClarification({ clarification, requestId, tx, disabled, styles, onChoose }) {
  const choices = Array.isArray(clarification?.choices) ? clarification.choices.filter((choice, index, all) => choice && ['lesson', 'resource', 'advice'].includes(choice.id) && typeof choice.label === 'string' && choice.label.trim() && all.findIndex(item => item?.id === choice.id) === index).slice(0, 3) : [];
  if (!choices.length) return null;
  return <div className="mt-3 space-y-2" role="group" aria-label={tx('chat_guide.clarify_outcome', 'Choose the outcome you want')} data-testid="command-clarification">
    {clarification.question && <p className="font-medium break-words">{String(clarification.question).slice(0, 240)}</p>}
    {choices.map(choice => <button key={choice.id} type="button" disabled={disabled || !requestId}
      className={'block w-full px-3 py-2 rounded-lg text-sm font-bold text-start whitespace-normal break-words disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ' + styles.secondaryButton}
      style={{ minHeight: 44, overflowWrap: 'anywhere', outlineOffset: 3 }}
      onClick={() => onChoose({ action: 'command-clarify', requestId, choiceId: choice.id })}>{choice.label}</button>)}
  </div>;
}

function AllobotCommandRecovery({ recovery, operationId, tx, disabled, styles, onChoose }) {
  if (!recovery || !operationId || recovery.requestId !== operationId) return null;
  const common = { type: 'button', disabled, className: 'px-3 py-2 rounded-lg text-xs font-bold whitespace-normal disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ' + styles.secondaryButton, style: { minHeight: 44, overflowWrap: 'anywhere', outlineOffset: 3 } };
  return <div className="mt-3 flex flex-wrap gap-2" data-testid="command-recovery">
    {recovery.canRetry === true && <button type="button" {...common} onClick={() => onChoose({ action: 'command-retry', requestId: operationId })}>{tx('chat_guide.command_retry', 'Retry this plan')}</button>}
    {recovery.canCopyDiagnostics === true && <button type="button" {...common} onClick={() => onChoose({ action: 'command-diagnostics', requestId: operationId })}>{tx('chat_guide.command_copy_diagnostics', 'Copy diagnostic details')}</button>}
  </div>;
}

function _allobotCompletionActions(completion) {
  const actions = Array.isArray(completion?.actions) ? completion.actions : [];
  return actions.filter((action, index, all) => action && typeof action.commandId === 'string' && action.commandId.trim()
    && action.commandId === action.commandId.trim() && typeof action.label === 'string' && action.label.trim()
    && all.findIndex(item => item?.commandId === action.commandId) === index).slice(0, 3);
}

function AllobotCommandCompletion({ completion, operationId, tx, disabled, styles, onChoose }) {
  const descriptionPrefix = React.useId();
  const actions = _allobotCompletionActions(completion);
  if (!actions.length) return null;
  const bound = !!operationId && completion.requestId === operationId;
  return <div className="mt-3 space-y-2" role="group" aria-label={tx('chat_guide.completion_next_steps', 'Next steps')} data-testid="command-completion">
    <p className="text-xs font-semibold">{tx('chat_guide.completion_next_steps', 'Next steps')}</p>
    {actions.map((action, index) => {
      const effect = typeof action.effect === 'string' ? action.effect.trim().slice(0, 200) : '';
      const descriptionId = descriptionPrefix + '-next-' + index;
      return <div key={action.commandId} className="min-w-0">
        <button type="button" disabled={disabled || !bound} aria-describedby={effect ? descriptionId : undefined}
          className={'block w-full min-w-0 px-3 py-2 rounded-lg text-sm font-bold text-start whitespace-normal break-words disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ' + styles.secondaryButton}
          style={{ minHeight: 44, overflowWrap: 'anywhere', outlineOffset: 3 }}
          onClick={() => onChoose({ action: 'command-complete', requestId: operationId, commandId: action.commandId })}>{action.label}</button>
        {effect && <p id={descriptionId} className="mt-1 text-xs break-words" style={{ overflowWrap: 'anywhere' }}>{effect}</p>}
      </div>;
    })}
  </div>;
}

function AllobotLessonRevision({ revision, operationId, t, tx, disabled, styles, onChoose }) {
  const [selection, setSelection] = React.useState(() => revision?.selectedIds || []);
  const [instruction, setInstruction] = React.useState(() => revision?.instruction || '');
  const [followup, setFollowup] = React.useState(() => revision?.followupText || '');
  const [crisisAlert, setCrisisAlert] = React.useState('');
  const headingRef = React.useRef(null);
  React.useEffect(() => {
    setSelection(revision?.selectedIds || []);
    setInstruction(revision?.instruction || '');
  }, [revision?.requestId, revision?.formVersion]);
  React.useEffect(() => { setFollowup(revision?.followupText || ''); }, [revision?.requestId, revision?.followupVersion]);
  React.useEffect(() => {
    const heading = headingRef.current;
    const scroller = heading?.closest('[data-testid="allobot-active-work"]');
    if (scroller) scroller.scrollTop = 0;
    heading?.focus({ preventScroll: true });
  }, [revision?.requestId, revision?.mode]);
  if (!revision || revision.requestId !== operationId) return null;
  const TextChangeReview = typeof window !== 'undefined' && window.AlloModules?.TextChangeReview;
  const resources = Array.isArray(revision.resources) ? revision.resources : [];
  const pendingRequest = ['preparing', 'refining', 'questioning'].includes(revision.mode);
  const busy = pendingRequest || ['applying', 'undoing'].includes(revision.mode);
  const reviewing = ['review', 'refining', 'questioning'].includes(revision.mode);
  const blocked = disabled || busy;
  const button = `w-full min-w-0 px-3 py-2 rounded-lg text-sm font-bold whitespace-normal break-words disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${styles.secondaryButton}`;
  const choose = (action, values = {}) => onChoose({ action: 'lesson-revision-' + action, requestId: operationId,
    ...(['apply', 'edit', 'refine', 'question', 'followup-choice'].includes(action) ? { reviewToken: revision.reviewToken } : {}),
    ...(action === 'stop' ? { pendingToken: revision.pendingToken } : {}),
    ...(action === 'undo' ? { undoToken: revision.undoToken, ...(revision.mode === 'select' ? { resourceIds: selection, instruction } : {}), followupText: followup } : {}), ...values });
  const humanLabel = value => String(value || '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').toLowerCase()
    .replace(/(^|:\s*)([a-z])/g, (_, prefix, first) => prefix + first.toUpperCase());
  const FIELD_LABELS = { question: _alloS2T("misc_modals.ui.question", "Question"), expectedAnswer: _alloS2T("misc_modals.ui.expected_answer", "Expected answer"), correctAnswer: _alloS2T("misc_modals.ui.correct_answer", "Correct answer"), options: _alloS2T("misc_modals.ui.answer_choices", "Answer choices"),
    def: _alloS2T("misc_modals.ui.definition", "Definition"), definition: _alloS2T("misc_modals.ui.definition", "Definition"), text: 'Prompt', tier: _alloS2T("misc_modals.ui.vocabulary_category", "Vocabulary category") };
  const RESPONSE_TYPES = { mcq: 'Multiple choice', 'short-answer': 'Written response', shortAnswer: 'Written response' };
  const fieldLabel = key => (_vmHasOwn.call(FIELD_LABELS, key) ? FIELD_LABELS[key] : humanLabel(key));
  const display = (value, depth = 0, seen = new WeakSet()) => {
    if (typeof value === 'string') return value;
    if (value == null) return tx('chat_guide.revision_new_item', 'New item; no existing content is replaced.');
    if (typeof value !== 'object') return String(value);
    if (depth >= 6 || seen.has(value)) return '…';
    seen.add(value);
    if (Array.isArray(value)) return value.slice(0, 50).map(item => '• ' + display(item, depth + 1, seen)).join('\n');
    const entries = Object.entries(value).filter(([key]) => !_vmIsBlockedKey(key) && !/^(?:id|type|kind)$/i.test(key));
    if (!entries.length || entries.every(([, child]) => child === '')) return tx('chat_guide.revision_blank_writing', 'Blank writing field for the learner.');
    const responseType = typeof value.type === 'string' && _vmHasOwn.call(RESPONSE_TYPES, value.type) ? RESPONSE_TYPES[value.type] : '';
    return [responseType ? tx('chat_guide.revision_response_type', 'Response type') + ': ' + responseType : '', ...entries.map(([key, child]) =>
      fieldLabel(key) + ': ' + (child === '' ? tx('chat_guide.revision_blank_writing', 'Blank writing field for the learner.') : (Array.isArray(child) ? '\n' : '') + display(child, depth + 1, seen)))].filter(Boolean).join('\n\n');
  };
  const chooseScreened = (action, values = {}) => {
    const checkText = values && typeof values.instruction === 'string' ? values.instruction : '';
    const crisis = checkText ? _vmScreenCrisis(checkText) : null;
    if (crisis) { setCrisisAlert(crisis.message); return; }
    if (crisisAlert) setCrisisAlert('');
    choose(action, values);
  };
  const warningText = warning => typeof warning === 'string' ? warning : warning?.message || warning?.label || '';
  return <section className="min-w-0 mt-3 space-y-3" data-testid="lesson-revision" aria-label={tx('chat_guide.revision_title', 'Revise existing lesson')}>
    <h3 ref={headingRef} tabIndex={-1} className="font-bold text-sm rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1" data-testid="lesson-revision-heading">
      {revision.mode === 'review' ? tx('chat_guide.revision_review', 'Review proposed edits')
        : revision.mode === 'applied' ? tx('chat_guide.revision_applied', 'Revision applied')
        : revision.mode === 'undone' ? tx('chat_guide.revision_undone', 'Revision undone')
        : tx('chat_guide.revision_title', 'Revise existing lesson')}
    </h3>
    {crisisAlert && <p role="alert" className="rounded-lg border border-rose-300 bg-rose-50 p-2 text-xs font-semibold text-rose-950 break-words">{crisisAlert}</p>}
    {revision.error && <p role="alert" className="text-sm break-words" style={{ overflowWrap: 'anywhere' }}>{revision.error}</p>}
    {revision.canUndo && <div className="space-y-1" data-testid="lesson-revision-undo">
      <button type="button" disabled={['applying', 'undoing'].includes(revision.mode) || disabled && !pendingRequest} style={{ minHeight: 44 }} className={button}
        onClick={() => choose('undo')}>{tx('chat_guide.revision_undo_last', 'Undo last applied revision')}</button>
      <p className={`text-xs ${styles.subText}`}>{tx('chat_guide.revision_undo_last_help', 'Restores the last changes you applied. Any pending revision request is stopped and set aside.')}</p>
    </div>}
    {revision.mode === 'select' && <form className="space-y-3" aria-label={tx('chat_guide.revision_request', 'Lesson revision request')}
      onSubmit={event => { event.preventDefault(); if (!blocked && selection.length && instruction.trim()) chooseScreened('prepare', { resourceIds: selection, instruction }); }}>
      <p className={`text-xs ${styles.subText}`}>{tx('chat_guide.revision_scope', 'Edit text or add prompts and items; existing response fields stay in place.')}</p>
      <fieldset disabled={blocked} className="min-w-0 space-y-2">
        <legend className="text-xs font-semibold mb-2">{tx('chat_guide.revision_resources', 'Choose material to revise (required)')}</legend>
        {resources.map(resource => <label key={resource.id} className="flex min-w-0 items-start gap-2 rounded-lg border p-2" style={{ minHeight: 44 }}>
          <input type="checkbox" className="mt-1 shrink-0" value={resource.id} checked={selection.includes(resource.id)} disabled={blocked || !resource.supported}
            onChange={event => setSelection(previous => event.target.checked ? [...new Set([...previous, resource.id])] : previous.filter(id => id !== resource.id))} />
          <span className="min-w-0 text-xs break-words" style={{ overflowWrap: 'anywhere' }}>
            <span className="block font-semibold">{resource.title}{resource.current ? ' (' + tx('chat_guide.revision_current', 'current') + ')' : ''}</span>
            <span className={`block ${styles.subText}`}>{resource.supported ? resource.type : resource.reason || tx('chat_guide.revision_unavailable', 'This resource cannot be revised here yet.')}</span>
          </span>
        </label>)}
        {!resources.length && <p className="text-xs">{tx('chat_guide.revision_empty', 'No editable resources are open. Load a saved lesson or create a resource first.')}</p>}
      </fieldset>
      <label className="block text-xs font-semibold">
        {tx('chat_guide.revision_instruction', 'What should change? (required)')}
        <textarea required rows={4} maxLength={4000} disabled={blocked} value={instruction}
          onChange={event => setInstruction(event.target.value)} placeholder={tx('chat_guide.revision_placeholder', 'For example: simplify the directions and add two discussion prompts. Keep the questions and rubric unchanged.')}
          className={`block mt-1 w-full min-w-0 rounded-lg border p-2 text-sm font-normal ${styles.input}`} style={{ overflowWrap: 'anywhere' }} />
      </label>
      {revision.followupText && <div className="text-xs">
        <p className="font-semibold">{tx('chat_guide.revision_kept_followup', 'Kept follow-up')}</p>
        <p className="whitespace-pre-wrap break-words" style={{ overflowWrap: 'anywhere' }}>{revision.followupText}</p>
      </div>}
      {revision.canSuggestLesson && <div className="rounded-lg border p-2">
        <button type="button" className={button} style={{minHeight:44}} disabled={blocked || !selection.length}
          data-revision-suggestions onClick={()=>choose('suggest',{resourceIds:selection})}>
          {tx('resource_nav.adjust.suggest_selection','Suggest adjustments for selected resources')}
        </button>
        <p className={`mt-1 text-xs ${styles.subText}`}>{tx('resource_nav.adjust.local_scope','Review suggestions locally and save separate copies. No written request is needed.')}</p>
      </div>}
      <p className={`text-xs ${styles.subText}`}>{tx('chat_guide.revision_ai_scope', 'Prepare revision sends the editable fields of your selected material and this request to your configured AI provider.')}</p>
      <button type="submit" disabled={blocked || !selection.length || !instruction.trim()} style={{ minHeight: 44 }} className={button}>
        {tx('chat_guide.revision_prepare', 'Prepare revision')}
      </button>
    </form>}
    {busy && <p role="status" className="text-sm">{revision.mode === 'preparing' ? tx('chat_guide.revision_preparing', 'Preparing proposed edits…')
      : revision.mode === 'refining' ? tx('chat_guide.revision_refining', 'Refining the current proposal…')
      : revision.mode === 'questioning' ? tx('chat_guide.revision_questioning', 'Answering about this proposal…')
      : revision.mode === 'undoing' ? tx('chat_guide.revision_undoing', 'Restoring the earlier content…') : tx('chat_guide.revision_applying', 'Applying reviewed edits…')}</p>}
    {reviewing && <>
      <p className="text-xs">{tx('chat_guide.revision_review_hint', 'Compare each proposed change. Your lesson stays unchanged until you choose Apply edits.')}</p>
      {(revision.warnings || []).map((warning, index) => <p key={index} className="text-xs font-semibold break-words" style={{ overflowWrap: 'anywhere' }}>{warningText(warning)}</p>)}
      <ol className="space-y-3" aria-label={tx('chat_guide.revision_changes', 'Proposed changes')}>
        {(revision.changes || []).map((change, index) => {
          const resource = change.resourceTitle || resources.find(item => item.id === change.resourceId)?.title || tx('chat_guide.revision_resource', 'Resource');
          const label = humanLabel(change.label || tx('chat_guide.revision_content', 'Content'));
          // New items and structured answers still need the native field labels and ID filtering.
          const compareText = typeof TextChangeReview === 'function' && typeof change.before === 'string' && typeof change.after === 'string';
          return <li key={index} className="min-w-0 rounded-lg border p-2 space-y-2">
            <p className="text-xs font-semibold break-words" style={{ overflowWrap: 'anywhere' }}>{index + 1}. {resource}{!compareText && ': ' + label}</p>
            <details open className="min-w-0 text-xs">
              <summary className="cursor-pointer font-semibold" style={{ minHeight: 24 }}>{tx('chat_guide.revision_compare', 'Before and after')}</summary>
              {compareText ? <TextChangeReview t={t} rows={[{ id: 'lesson-revision-' + index, label, before: change.before, after: change.after }]} /> : <>
                <p className="mt-2 font-semibold">{tx('chat_guide.revision_before', 'Before')}</p>
                <pre className="mt-1 whitespace-pre-wrap break-words font-sans" style={{ overflowWrap: 'anywhere' }}>{display(change.before)}</pre>
                <p className="mt-2 font-semibold">{tx('chat_guide.revision_after', 'After')}</p>
                <pre className="mt-1 whitespace-pre-wrap break-words font-sans" style={{ overflowWrap: 'anywhere' }}>{display(change.after)}</pre>
              </>}
            </details>
          </li>;
        })}
      </ol>
      {revision.answer && <section className="rounded-lg border p-2 text-sm" aria-label={tx('chat_guide.revision_answer', 'Answer about the proposal')}>
        <h4 className="font-semibold mb-1">{tx('chat_guide.revision_answer', 'Answer about the proposal')}</h4>
        <p className="whitespace-pre-wrap break-words" style={{ overflowWrap: 'anywhere' }}>{revision.answer}</p>
        <p className={`text-xs mt-2 ${styles.subText}`}>{tx('chat_guide.revision_answer_unchanged', 'This answer does not change the proposal or the lesson.')}</p>
      </section>}
      {revision.needsFollowupChoice && <div role="group" aria-label={tx('chat_guide.revision_followup_choose', 'Choose how to handle the follow-up')} className="space-y-2">
        <p className="text-xs whitespace-pre-wrap break-words">{revision.followupText}</p>
        <button type="button" disabled={blocked} style={{ minHeight: 44 }} className={button} onClick={() => choose('followup-choice', { mode: 'refine' })}>{tx('chat_guide.revision_refine', 'Refine proposal')}</button>
        <button type="button" disabled={blocked} style={{ minHeight: 44 }} className={button} onClick={() => choose('followup-choice', { mode: 'question' })}>{tx('chat_guide.revision_ask', 'Ask about proposal')}</button>
      </div>}
      {!revision.needsFollowupChoice && <form className="space-y-2 rounded-lg border p-2" aria-label={tx('chat_guide.revision_followup_form', 'Follow up on the proposed edits')} onSubmit={event => event.preventDefault()}>
        <label className="block text-xs font-semibold">
          {tx('chat_guide.revision_followup_label', 'Refine these edits or ask a question')}
          <textarea rows={3} maxLength={4000} disabled={blocked} value={followup} onChange={event => setFollowup(event.target.value)}
            className={`block mt-1 w-full min-w-0 rounded-lg border p-2 text-sm font-normal ${styles.input}`}
            placeholder={tx('chat_guide.revision_followup_placeholder', 'For example: keep those edits, but shorten question three. Or ask why a change was proposed.')}
            style={{ overflowWrap: 'anywhere' }} />
        </label>
        <p className={`text-xs ${styles.subText}`}>{tx('chat_guide.revision_followup_scope', 'Refine returns a new proposal for review. Ask answers about this proposal without editing it. Both use only the selected material and proposed edits with your configured AI provider.')}</p>
        <button type="button" disabled={blocked || !followup.trim()} style={{ minHeight: 44 }} className={button}
          onClick={() => chooseScreened('refine', { instruction: followup })}>{tx('chat_guide.revision_refine', 'Refine proposal')}</button>
        <button type="button" disabled={blocked || !followup.trim()} style={{ minHeight: 44 }} className={button}
          onClick={() => chooseScreened('question', { instruction: followup })}>{tx('chat_guide.revision_ask', 'Ask about proposal')}</button>
      </form>}
      <button type="button" disabled={blocked || !revision.changes?.length} style={{ minHeight: 44 }} className={button} onClick={() => choose('apply')}>{tx('chat_guide.revision_apply', 'Apply edits')}</button>
      <button type="button" disabled={blocked} style={{ minHeight: 44 }} className={button} onClick={() => choose('edit')}>{tx('chat_guide.revision_change_request', 'Change the request')}</button>
    </>}
    {['applied', 'undone'].includes(revision.mode) && <div className="space-y-2" role="group" aria-label={tx('chat_guide.revision_next', 'Revision next steps')}>
      {revision.canPreview && <button type="button" disabled={blocked} style={{ minHeight: 44 }} className={button}
        onClick={() => choose('preview')}>{tx('chat_guide.revision_preview_lesson', 'Preview lesson as student')}</button>}
      {revision.canPreview && revision.resourceIds?.length > 1 && <details>
        <summary className="text-xs cursor-pointer py-2">{tx('chat_guide.revision_preview_one', 'Preview one resource')}</summary>
        <div className="space-y-2 mt-1">{revision.resourceIds.map(id => <button key={id} type="button" disabled={blocked} style={{ minHeight: 44 }} className={button}
          onClick={() => choose('preview', { resourceId: id })}>{tx('chat_guide.revision_preview', 'Preview as student')}: {resources.find(item => item.id === id)?.title || tx('chat_guide.revision_resource', 'Resource')}</button>)}</div>
      </details>}
      {revision.canSave && <button type="button" disabled={blocked} style={{ minHeight: 44 }} className={button} onClick={() => choose('save')}>{tx('chat_guide.revision_save', 'Save project')}</button>}
      <button type="button" disabled={blocked} style={{ minHeight: 44 }} className={button} onClick={() => choose('edit')}>{tx('chat_guide.revision_another', 'Prepare another revision')}</button>
    </div>}
    {pendingRequest && <button type="button" style={{ minHeight: 44 }} className={button}
      onClick={() => choose('stop')}>{tx('chat_guide.revision_stop_request', 'Stop this request')}</button>}
    <button type="button" disabled={disabled && !pendingRequest || ['applying', 'undoing'].includes(revision.mode)} style={{ minHeight: 44 }} className={button}
      onClick={() => choose('cancel')}>{tx('chat_guide.revision_close', 'Close revision')}</button>
  </section>;
}

// Schema fields are local drafts. Applying a form never executes a command.
function AlloCommandFields({ fields, params, tx, disabled, styles, onApply, onDirty = () => {}, edited = true }) {
  const [values, setValues] = React.useState(() => ({ ...params }));
  React.useEffect(() => () => onDirty(false), []);
  const commandOption = (key, value) => {
    const ids = {
      'key points': 'key_points', brief: 'brief', original: 'original_detail', expanded: 'explain_more', 'in depth': 'in_depth',
      guided: 'guided', supported: 'supported', standard: 'standard', challenging: 'challenging', advanced: 'advanced',
      highlight: 'highlight', require: 'require_label', optional: 'optional_label', show: 'show_label', hide: 'hide_label',
      add: 'add_label', new: 'new_label', keep: key === 'length' ? 'keep_length' : 'keep',
      explain: 'step_words', preserve:'preserve_terms',
      recall:'recall', apply:'apply', reason:'reason', 'full frames':'strong', 'partial frames':'moderate',
      starters:'light', independent:'independent', steps:'split', reasoning:'explain', 'another method':'another',
      'original task':'task_none', 'starting cue':'start', 'step by step':'plan', none:'cue_none',
      completed:'complete', half:'half', 'one step':'one_step',
      'short groups':'chunks', concise:'concise', 'independent planning':'independent_steps',
      'quick answer':'quick', detailed:'detailed', deeper:'deeper',
      access:'access_goal', guide:'guide_goal', independence:'independent_goal', extend:'deeper_goal'
    };
    if (value === 'shorter') return tx('simplified.adapt_shorter','Shorter sentences');
    if (value === 'every point') return tx('resource_nav.adjust.every','Blank in each');
    if (value === 'original' && key !== 'detail') return tx('simplified.reader_original','Original');
    const fallback = value.charAt(0).toUpperCase() + value.slice(1);
    if (key === 'grade' || key === 'reading') {
      if (value === 'simpler') return tx('simplified.simpler_setting', 'Simpler');
      if (value === 'more complex') return tx('simplified.complex_setting', 'More complex');
      if (value === 'slightly harder') return tx('resource_nav.adjust.slight_up','Slightly more challenging');
      const code = value === 'Kindergarten' ? 'k' : value === 'College' ? 'college' : value === 'Graduate Level' ? 'grad' : 'g' + parseInt(value, 10);
      return tx('input.level_options.' + code, fallback);
    }
    return ids[value] ? tx('resource_nav.adjust.' + ids[value], fallback) : fallback;
  };
  const entries = Object.entries(fields || {}).filter(([key, field]) => !field.onlyWhenSet || params?.[key] != null);
  if (!entries.length) return null;
  return <form className="space-y-2 mt-3" aria-label={tx('chat_guide.command_details', 'Command details')}
    onSubmit={event => { event.preventDefault(); Promise.resolve(onApply(values)).then(() => onDirty(false)).catch(() => {}); }}>
    {entries.map(([key, field]) => field.resourceSelection ? <div key={key} className="text-xs" data-adjust-command-scope>
      <span className="font-semibold">{tx('resource_nav.adjust.resource_selection','Resources to review')}</span>
      <ul className="list-inside list-disc">{String(params[key] || '').split(',').map(type => {
        const labels = {
          directions:['directions_name','Clear Directions'], faq:['faq_name','FAQ'], quiz:['quiz_name','Quiz'],
          glossary:['glossary_name','Glossary'], 'sentence-frames':['frames_name','Writing supports'],
          math:['math_name','Math practice'], 'note-taking':['notes_name','Guided Notes'], outline:['outline_name','Outline'],
          'anchor-chart':['chart_name','Anchor chart'], 'concept-sort':['sort_name','Concept sort']
        };
        const label = type === 'analysis' ? tx('common.analysis','Analyzed Source Text') :
          type === 'simplified' ? tx('common.adapted_text','Adapted Text') :
          Object.hasOwn(labels,type) ? tx('resource_nav.adjust.' + labels[type][0],labels[type][1]) : '';
        return label ? <li key={type}>{label}</li> : null;
      })}</ul>
    </div> : <label key={key} className="block text-xs">
      <span className="block mb-1 font-medium">
        {tx(field.labelKey || 'cmd.param_' + key, field.label || key)}
        {/* 3.3.2 Labels or Instructions: `required` alone is announced by some
            screen readers and silently enforced by the browser for everyone
            else, so the requirement was invisible until submit failed. The
            marker is text, not a bare "*" colour cue (1.4.1). */}
        {field.required && <span className={`ms-1 font-normal ${styles.subText}`}>
          {' '}{tx('common.required_marker', '(required)')}
        </span>}
      </span>
      {Array.isArray(field.values) ? <select name={key} value={values[key] || ''} disabled={disabled}
        onChange={event => { onDirty(true); setValues(previous => ({ ...previous, [key]: event.target.value })); }}
        className={`w-full min-w-0 rounded border p-2 ${styles.input}`}>
        <option value="">{tx('resource_nav.adjust.as_is', 'Keep as is')}</option>
        {field.values.map(value => <option key={value} value={value}>{commandOption(key, value)}</option>)}
      </select> :
      <input name={key} type={field.type === 'integer' ? 'number' : 'text'} step={field.type === 'integer' ? 1 : undefined}
        min={field.min} max={field.max} maxLength={field.maxLength || 200} required={!!field.required} disabled={disabled}
        aria-required={field.required ? 'true' : undefined}
        value={values[key] == null ? '' : String(values[key])}
        onChange={event => { onDirty(true); setValues(previous => ({ ...previous, [key]: event.target.value })); }}
        className={`w-full min-w-0 rounded border p-2 ${styles.input}`} />}
    </label>)}
    {(edited || entries.some(([, field]) => !field.onlyWhenSet)) &&
      <button type="submit" disabled={disabled} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${styles.secondaryButton}`}>
        {tx('chat_guide.apply_fields', 'Apply details')}
      </button>}
  </form>;
}

// ── UDLGuideModal (UDL Guide Modal) — gate: showUDLGuide ──
function _ensureMiscModalsA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-misc-modals-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-misc-modals-a11y-css';
  const RT = '[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])';
  const DK = ':is(.theme-dark,html.dark,[data-reading-theme="dark"])';
  const HC = ':is(.theme-contrast,[data-reading-theme="highContrast"])';
  const R = '[data-misc-modal="true"]';
  const SOLID_EX = ':not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-indigo-8"]):not([class*="bg-indigo-9"]):not([class*="bg-violet-6"]):not([class*="bg-violet-7"]):not([class*="bg-purple-6"]):not([class*="bg-purple-7"]):not([class*="bg-blue-6"]):not([class*="bg-blue-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-green-6"]):not([class*="bg-green-7"]):not([class*="bg-teal-7"]):not([class*="bg-cyan-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"]):not([class*="bg-rose-6"]):not([class*="bg-rose-7"]):not([class*="bg-amber-7"]):not([class*="bg-slate-8"]):not([class*="bg-slate-9"]):not([class*="from-indigo-6"]):not([class*="from-indigo-7"]):not([class*="from-violet-6"]):not([class*="from-violet-7"]):not([class*="from-purple-6"]):not([class*="from-purple-7"]):not([class*="from-slate-8"]):not([class*="from-slate-9"])';
  style.textContent =
    R + ' button,' + R + ' a,' + R + ' summary,' + R + ' [role="menuitem"],' + R + ' [role="button"],' + R + ' input,' + R + ' select,' + R + ' textarea{touch-action:manipulation}' +
    R + ' [data-misc-modal-close]{inset-inline-end:0.75rem}' +
    R + '[data-udl-guide-dock]{inset-inline-end:1rem}' +
    '#udl-guide-panel[data-guide-action]>:first-child{position:sticky;top:0;z-index:2}' +
    '#udl-guide-panel[data-guide-action]>[role="log"]{flex:1 0 auto;max-height:10rem}' +
    '#udl-guide-panel[data-guide-action]>[data-testid="allobot-active-work"]{overflow:visible;max-height:none!important;flex:none!important}' +
    '#udl-guide-panel[data-guide-action] :is(button,select,input){min-height:44px}' +
    '@media (max-width:640px){#udl-guide-panel[aria-labelledby="udl-guide-title"]{top:max(.5rem,env(safe-area-inset-top))!important;bottom:max(.5rem,env(safe-area-inset-bottom))!important}' +
    '#udl-guide-panel[aria-labelledby="udl-guide-title"]>:first-child{padding:.5rem;gap:.25rem;flex-wrap:wrap}' +
    '#udl-guide-panel #udl-guide-title{font-size:.875rem;line-height:1.2;min-width:0}' +
    '#udl-guide-panel[data-guide-action]>[data-testid="allobot-active-work"]{padding:.5rem}}' +
    R + ' [data-help-key="ai_backend_guided_back_btn"]:dir(rtl)>span:first-child{display:inline-block;transform:scaleX(-1)}' +
    R + ' :focus-visible{outline:2px solid #4f46e5;outline-offset:2px}' +
    '@media (forced-colors: active){' + R + ' :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}}' +
    '@media (prefers-reduced-motion: reduce){' + R + ',' + R + ' *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}' +
    '@media print{' + R + ',div.fixed:has(>' + R + '){display:none !important}}' +
    '@media screen{' +
    /* Reading themes (warm, cream, sage, sky, dim) */
    RT + ' ' + R + '{background-color:var(--allo-rt-surface,#faf3e0)!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#d6cbb3)!important}' +
    RT + ' ' + R + ' :where(div,section,aside,header,footer,article,nav,details,summary,ul,ol,li,p,code,kbd,span,table,thead,tbody,tr,th,td,blockquote,pre,label,fieldset)[class*="bg-"]' + SOLID_EX + '{background-color:var(--allo-rt-surface-raised,#f4ead1)!important;background-image:none!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#d6cbb3)!important}' +
    RT + ' ' + R + ' :where([class*="text-slate-"],[class*="text-gray-"],[class*="text-zinc-"],[class*="text-indigo-"],[class*="text-violet-"],[class*="text-purple-"],[class*="text-blue-"],[class*="text-emerald-"],[class*="text-green-"],[class*="text-teal-"],[class*="text-cyan-"],[class*="text-amber-"],[class*="text-orange-"],[class*="text-rose-"],[class*="text-red-"]):not(.text-white):not([class*="bg-indigo-6"]):not([class*="bg-indigo-7"]):not([class*="bg-violet-6"]):not([class*="bg-violet-7"]):not([class*="bg-emerald-6"]):not([class*="bg-emerald-7"]):not([class*="bg-red-6"]):not([class*="bg-red-7"]):not([class*="bg-slate-8"]):not([class*="bg-slate-9"]){color:var(--allo-rt-fg,#1f2937)!important}' +
    RT + ' ' + R + ' :is([class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="from-indigo-6"],[class*="from-indigo-7"]){background-color:#4338ca!important;color:#ffffff!important}' +
    RT + ' ' + R + ' :is([class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="from-indigo-6"],[class*="from-indigo-7"]) *{color:#ffffff!important}' +
    RT + ' ' + R + ' :is([class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="from-indigo-6"],[class*="from-indigo-7"]) button{background-color:rgba(15,23,42,0.38)!important;color:#ffffff!important;border:1px solid rgba(255,255,255,0.4)!important}' +
    RT + ' ' + R + ' :where([class*="bg-emerald-6"],[class*="bg-emerald-7"],[class*="bg-green-6"],[class*="bg-green-7"]){background-color:#047857!important;color:#ffffff!important}' +
    RT + ' ' + R + ' :where([class*="bg-emerald-6"],[class*="bg-emerald-7"],[class*="bg-green-6"],[class*="bg-green-7"]) *{color:#ffffff!important}' +
    RT + ' ' + R + ' :where([class*="bg-red-6"],[class*="bg-red-7"],[class*="bg-rose-6"],[class*="bg-rose-7"]){background-color:#b91c1c!important;color:#ffffff!important}' +
    RT + ' ' + R + ' :where([class*="bg-red-6"],[class*="bg-red-7"],[class*="bg-rose-6"],[class*="bg-rose-7"]) *{color:#ffffff!important}' +
    RT + ' ' + R + ' :where(button[class*="bg-"]' + SOLID_EX + '){background-color:var(--allo-rt-surface-raised,#f4ead1)!important;background-image:none!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#d6cbb3)!important}' +
    RT + ' ' + R + ' :where(input,select,textarea){background-color:var(--allo-rt-surface,#faf3e0)!important;color:var(--allo-rt-fg,#1f2937)!important;border-color:var(--allo-rt-border,#94a3b8)!important}' +
    RT + ' ' + R + ' :where(input,textarea)::placeholder{color:var(--allo-rt-muted,#475569)!important;opacity:1!important}' +
    RT + ' ' + R + ' kbd{background-color:var(--allo-rt-surface,#faf3e0)!important;color:var(--allo-rt-fg,#1f2937)!important;border:1px solid var(--allo-rt-border,#94a3b8)!important}' +
    RT + ' ' + R + ' a{color:var(--allo-rt-fg,#1f2937)!important}' +
    /* Dark mode */
    DK + ' ' + R + '{background-color:#0f172a!important;color:#f1f5f9!important;border-color:#334155!important}' +
    DK + ' ' + R + ' :where(div,section,aside,header,footer,article,nav,details,summary,ul,ol,li,p,code,kbd,span,table,thead,tbody,tr,th,td,blockquote,pre,label,fieldset)[class*="bg-"]' + SOLID_EX + '{background-color:#1e293b!important;background-image:none!important;color:#f1f5f9!important;border-color:#334155!important}' +
    DK + ' ' + R + ' :where([class*="text-slate-"],[class*="text-gray-"],[class*="text-zinc-"],[class*="text-indigo-"],[class*="text-violet-"],[class*="text-purple-"],[class*="text-blue-"],[class*="text-emerald-"],[class*="text-green-"],[class*="text-teal-"],[class*="text-cyan-"],[class*="text-amber-"],[class*="text-orange-"],[class*="text-rose-"],[class*="text-red-"]):not(.text-white){color:#e2e8f0!important}' +
    DK + ' ' + R + ' :where([class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="from-indigo-6"],[class*="from-indigo-7"],[class*="from-violet-6"],[class*="from-violet-7"]){background-color:#3730a3!important;color:#ffffff!important}' +
    DK + ' ' + R + ' :where([class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="from-indigo-6"],[class*="from-indigo-7"],[class*="from-violet-6"],[class*="from-violet-7"]) *{color:#ffffff!important}' +
    DK + ' ' + R + ' :where([class*="bg-emerald-6"],[class*="bg-emerald-7"],[class*="bg-green-6"],[class*="bg-green-7"]){background-color:#047857!important;color:#ffffff!important}' +
    DK + ' ' + R + ' :where([class*="bg-emerald-6"],[class*="bg-emerald-7"],[class*="bg-green-6"],[class*="bg-green-7"]) *{color:#ffffff!important}' +
    DK + ' ' + R + ' :where([class*="bg-red-6"],[class*="bg-red-7"],[class*="bg-rose-6"],[class*="bg-rose-7"]){background-color:#b91c1c!important;color:#ffffff!important}' +
    DK + ' ' + R + ' :where([class*="bg-red-6"],[class*="bg-red-7"],[class*="bg-rose-6"],[class*="bg-rose-7"]) *{color:#ffffff!important}' +
    DK + ' ' + R + ' button:not(:disabled)' + SOLID_EX + '{background-color:#1e293b!important;background-image:none!important;color:#f1f5f9!important;border-color:#475569!important}' +
    DK + ' ' + R + ' button:disabled{background-color:#0f172a!important;border:1px dashed #64748b!important;color:#94a3b8!important;opacity:1!important}' +
    DK + ' ' + R + ' button:disabled *{color:#94a3b8!important}' +
    DK + ' ' + R + ' :where(input,select,textarea){background-color:#020617!important;color:#f8fafc!important;border-color:#475569!important}' +
    DK + ' ' + R + ' :where(input,textarea)::placeholder{color:#94a3b8!important;opacity:1!important}' +
    DK + ' ' + R + ' kbd{background-color:#0f172a!important;color:#f8fafc!important;border:1px solid #64748b!important}' +
    DK + ' ' + R + ' a{color:#93c5fd!important}' +
    DK + ' ' + R + ' :focus-visible{outline:2px solid #93c5fd!important;outline-offset:2px!important}' +
    /* High Contrast */
    HC + ' ' + R + '{background-color:#000000!important;color:#ffffff!important;border:2px solid #ffff00!important}' +
    HC + ' ' + R + ' :where(div,section,aside,header,footer,article,nav,details,summary,ul,ol,li,p,code,kbd,span,table,thead,tbody,tr,th,td,blockquote,pre,label,fieldset)[class*="bg-"]{background-color:#000000!important;background-image:none!important;color:#ffffff!important;border-color:#ffff00!important}' +
    HC + ' ' + R + ' :where(h1,h2,h3,h4,h5,h6,p,li,dt,dd,td,th,label,legend,summary,span,strong,em,small,code,kbd,div){color:#ffffff!important}' +
    HC + ' ' + R + ' a{color:#ffff00!important;text-decoration:underline!important}' +
    HC + ' ' + R + ' button:not(:disabled){background-color:#000000!important;background-image:none!important;color:#ffff00!important;border:2px solid #ffff00!important}' +
    HC + ' ' + R + ' button:not(:disabled) *{color:#ffff00!important}' +
    HC + ' ' + R + ' button:hover:not(:disabled){background-color:#ffff00!important;color:#000000!important;border-color:#ffff00!important}' +
    HC + ' ' + R + ' button:hover:not(:disabled) *{color:#000000!important}' +
    HC + ' ' + R + ' button:not(:disabled):is([aria-pressed="true"],[aria-current="page"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="bg-emerald-6"],[class*="bg-emerald-7"],[class*="bg-red-6"],[class*="bg-red-7"],[class*="bg-rose-6"],[class*="bg-rose-7"]){background-color:#ffff00!important;color:#000000!important;border-color:#ffff00!important}' +
    HC + ' ' + R + ' button:not(:disabled):is([aria-pressed="true"],[aria-current="page"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="bg-emerald-6"],[class*="bg-emerald-7"],[class*="bg-red-6"],[class*="bg-red-7"],[class*="bg-rose-6"],[class*="bg-rose-7"]) *{color:#000000!important}' +
    HC + ' ' + R + ' button:disabled{background-color:#000000!important;border:2px dashed #94a3b8!important;color:#cbd5e1!important;opacity:1!important}' +
    HC + ' ' + R + ' button:disabled *{color:#cbd5e1!important}' +
    HC + ' ' + R + ' :where(input,select,textarea){background-color:#000000!important;color:#ffffff!important;border:2px solid #ffff00!important}' +
    HC + ' ' + R + ' :where(input,textarea)::placeholder{color:#e2e8f0!important;opacity:1!important}' +
    HC + ' ' + R + ' :focus-visible{outline:3px solid #ffff00!important;outline-offset:2px!important}' +
    '}';
  document.head.appendChild(style);
}
try { _ensureMiscModalsA11yCss(); } catch (_) {}

function UDLGuideModal(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  React.useEffect(() => { _ensureMiscModalsA11yCss(); }, []);
  // The Talk control reflects the live voice-loop state.
  const [chatMenuOpen, setChatMenuOpen] = React.useState(false);
  const [voicePaused, setVoicePaused] = React.useState(false);
  const chatMenuRef = React.useRef(null);
  const chatMenuTriggerRef = React.useRef(null);
  // Escape and any outside click close the overflow menu — a menu that can
  // only be dismissed by re-clicking its own trigger is a keyboard trap.
  React.useEffect(() => {
    if (!chatMenuOpen) return undefined;
    // preventDefault marks this press as consumed so the panel-level Escape
    // handler leaves the conversation open — one press closes one layer.
    const onKey = (ev) => {
      if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape') {
        if (ev.isComposing || ev.keyCode === 229) return;
        ev.preventDefault();
        setChatMenuOpen(false);
        // 2.4.3: dismissing a menu must not drop focus to <body>.
        try { if (chatMenuTriggerRef.current && chatMenuTriggerRef.current.isConnected) chatMenuTriggerRef.current?.focus(); } catch (_) {}
      }
    };
    // The dismiss listener fired on ANY mousedown, including one landing on a
    // menu item. React tore the item down before its click could run, so
    // "Point things out on screen" and "Save this chat" were unreachable by
    // mouse entirely — the menu only ever closed. Ignore presses inside it.
    const onDown = (ev) => {
      const menu = chatMenuRef.current;
      if (menu && ev.target && menu.contains(ev.target)) return;
      if (chatMenuTriggerRef.current && ev.target && chatMenuTriggerRef.current.contains(ev.target)) return;
      setChatMenuOpen(false);
    };
    // Capture: runs before the panel's mount-time Escape listener.
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('mousedown', onDown);
    return () => { document.removeEventListener('keydown', onKey, true); document.removeEventListener('mousedown', onDown); };
  }, [chatMenuOpen]);
  // Opening a menu with the keyboard must land focus on its first item, or the
  // menu is announced and then abandoned behind the trigger (2.4.3, 4.1.2).
  React.useEffect(() => {
    if (!chatMenuOpen) return;
    const first = chatMenuRef.current && chatMenuRef.current.querySelector('[role^="menuitem"]');
    try { first?.focus(); } catch (_) {}
  }, [chatMenuOpen]);
  const {
    InteractiveBlueprintCard, activeBlueprint, addToast, blueprintExecutionResult, setBlueprintExecutionResult,
    isExecutingBlueprint, handleStopBlueprintRun, archiveLivePlan, archivedPlans, handleRestoreArchivedPlan, handleDeleteArchivedPlan,
    handleRebuildBlueprintStep, handleOpenGenerationErrorLog, handleCopyBlueprintDiagnostics, handleDownloadBlueprintDiagnostics, getSafeGenerationFailureReason,
    lessonTemplates, handleSaveLessonTemplate, handleApplyLessonTemplate, handleDeleteLessonTemplate,
    handlePreviewBlueprintStep, blueprintPreview, closeBlueprintPreview,
    aiStandardQuery: _rawAiStandardQuery, aiStandardRegion, autoSendVoice, chatStyles: suppliedChatStyles,
    handleAutoFillToggle, handleBlueprintUIUpdate, handleExecuteBlueprint, handleFindStandards,
    handleSendUDLMessage, handleSetShowUDLGuideToFalse, handleToggleAutoSendVoice, handleToggleIsShowMeMode,
    handleToggleIsUDLGuideExpanded, hasUsedAutoFill, isAutoFillMode, isChatProcessing,
    isConversationMode, isFindingStandards, isHelpMode, isIndependentMode,
    isSavingAdvice, isShowMeMode, isSpotlightMode, isUDLGuideExpanded,
    renderFormattedText, saveFullChat, saveUDLAdvice, setActiveBlueprint,
    setAiStandardQuery, setAiStandardRegion, setIsBotVisible, setIsConversationMode,
    setIsDictationMode, setStandardsInput, setUdlInput, setUdlMessages,
    setUdlStandardFramework, setUdlStandardGrade, showStemLab, showUDLGuide, suggestedStandards: _rawSuggestedStandards,
    alloVoiceActive, voiceAvailable, onToggleVoiceAgent,
    t: _rawT, theme, udlInput: _rawUdlInput, udlInputRef,
    udlMessages: _rawUdlMessages, udlScrollRef, udlStandardFramework, udlStandardGrade
  } = props;
  const _udlGuideFallbacks = {
    'common.close': 'Close',
    'standards.region_framework_placeholder': 'Region or framework',
    'standards.search_button_title': 'Search standards',
    'standards.consult_btn_title': 'Consult standards',
    'wizard.independent_learning_goal': 'Independent learning goal',
    'wizard.skill_search_placeholder': 'Search skills or standards',
  };
  const t = (key, ...rest) => {
    const res = typeof _rawT === 'function' ? _rawT(key, ...rest) : '';
    if (typeof res === 'string' && res.trim() && res !== key) return res;
    return Object.prototype.hasOwnProperty.call(_udlGuideFallbacks, key) ? _udlGuideFallbacks[key] : (typeof res === 'string' ? res : '');
  };
  const udlMessages = Array.isArray(_rawUdlMessages) ? _rawUdlMessages : [];
  const suggestedStandards = Array.isArray(_rawSuggestedStandards) ? _rawSuggestedStandards : [];
  // The export bundle that supplies chat colors is lazy. A teacher can
  // review a command before opening any export, including while offline.
  const chatStyles = suppliedChatStyles?.container ? suppliedChatStyles : {
    container: 'bg-white border border-slate-300 shadow-2xl',
    header: 'bg-indigo-700 text-white', body: 'bg-slate-50',
    userBubble: 'bg-indigo-700 text-white', modelBubble: 'bg-white text-slate-800 border border-slate-300',
    inputArea: 'bg-white border-t border-slate-300', input: 'bg-white border-slate-400 text-slate-900',
    button: 'bg-indigo-700 text-white hover:bg-indigo-800',
    secondaryButton: 'bg-white border border-slate-400 text-slate-700 hover:bg-slate-100',
    text: 'text-slate-800', subText: 'text-slate-600',
    ...suppliedChatStyles
  };
  const safeUdlMessages = udlMessages;
  const udlInput = typeof _rawUdlInput === 'string' ? _rawUdlInput : '';
  const safeUdlInput = udlInput;
  const aiStandardQuery = typeof _rawAiStandardQuery === 'string' ? _rawAiStandardQuery : '';
  const safeAiStandardQuery = aiStandardQuery;
  const safeSuggestedStandards = suggestedStandards;
  const [udlCrisisBanner, setUdlCrisisBanner] = React.useState('');
  const sendUdlMessageSafe = React.useCallback((...args) => {
    const payload = args[0];
    const candidateText = typeof payload === 'string'
      ? payload
      : (payload && typeof payload === 'object'
        ? (typeof payload.text === 'string' ? payload.text : (typeof payload.instruction === 'string' ? payload.instruction : ''))
        : safeUdlInput);
    const crisis = candidateText ? _vmScreenCrisis(candidateText) : null;
    if (crisis) {
      setUdlCrisisBanner(crisis.message);
      return;
    }
    if (udlCrisisBanner) setUdlCrisisBanner('');
    if (typeof handleSendUDLMessage === 'function') {
      return args.length ? handleSendUDLMessage(payload) : handleSendUDLMessage();
    }
  }, [handleSendUDLMessage, safeUdlInput, udlCrisisBanner]);
  // Host doorway for AI-only actions; chat stays open because local commands work without AI.
  const hardAiBlocked = _vmHardAiPolicyBlocked();
  let aiDoor = null; try { if (!hardAiBlocked && typeof window !== 'undefined' && typeof window.__alloAiSetupDoorway === 'function') aiDoor = window.__alloAiSetupDoorway('text', t); } catch (_) {}
  const aiOff = hardAiBlocked || !!(aiDoor && aiDoor.disabled), aiTitle = hardAiBlocked ? 'AI is disabled by current privacy or offline policy.' : (aiOff ? aiDoor.title : undefined), AiNotice = !hardAiBlocked && aiOff && typeof window !== 'undefined' && typeof window.AlloAiSetupNotice === 'function' ? window.AlloAiSetupNotice : null;
  // The global command listener and legacy free-form dictation are separate
  // microphone owners. Talk is command mode only: always tear down dictation
  // before starting, pausing, stopping, or hiding the Talk surface. The shared
  // controller abort is synchronous, while the state update also covers the
  // host's older Web Speech fallback on the next render.
  const stopLegacyDictation = React.useCallback(() => {
      try {
          const voice = window.AlloFlowVoice;
          if (voice && typeof voice.stopActiveDictation === 'function') voice.stopActiveDictation(true);
      } catch (_) {}
      setIsDictationMode(false);
  }, [setIsDictationMode]);
  const closeGuide = React.useCallback(() => {
      setChatMenuOpen(false);
      stopLegacyDictation();
      setIsConversationMode(false);
      handleSetShowUDLGuideToFalse();
  }, [handleSetShowUDLGuideToFalse, setIsConversationMode, stopLegacyDictation]);
  // 2.1.2 No Keyboard Trap / 2.4.3 Focus Order. The panel is a non-modal
  // dialog on purpose — a teacher works the page WHILE it is open, so focus is
  // deliberately NOT trapped. What was missing is the pair every dialog owes a
  // keyboard user: Escape dismisses it, and focus returns to whatever opened
  // it instead of collapsing to <body>. The ref is read through a ref so a
  // re-rendered closeGuide identity cannot re-fire the effect and steal focus.
  const guideRef = React.useRef(null);
  const closeGuideRef = React.useRef(closeGuide);
  const [confirmDeleteTemplateId, setConfirmDeleteTemplateId] = React.useState('');
  const [confirmDeleteArchiveId, setConfirmDeleteArchiveId] = React.useState('');
  closeGuideRef.current = closeGuide;
  // The Stage 6 preview overlay declares aria-modal="true" but sat inside the
  // panel with nothing enforcing it: Tab walked straight out of the overlay
  // into the transcript underneath, which is visually covered but still
  // focusable (2.4.11 Focus Not Obscured, 2.4.3 Focus Order), and the close
  // button was the only way out (2.1.2). This is a genuine modal layer, so
  // unlike the panel itself it DOES trap Tab for as long as it is open.
  const previewRef = React.useRef(null);
  const closePreviewRef = React.useRef(closeBlueprintPreview);
  closePreviewRef.current = closeBlueprintPreview;
  React.useEffect(() => {
      if (!blueprintPreview) return undefined;
      const overlay = previewRef.current;
      if (!overlay) return undefined;
      const previousFocus = typeof document !== 'undefined' ? document.activeElement : null;
      const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
      const trap = { root: overlay };
      trapStack.push(trap);
      const isTopTrap = () => trapStack[trapStack.length - 1] === trap;
      const focusable = () => Array.from(overlay.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
      )).filter(el => {
          if (el.hidden || el.getAttribute('aria-hidden') === 'true' || el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
          for (let cur = el; cur && cur !== overlay; cur = cur.parentElement) {
              const st = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(cur) : null;
              if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
          }
          return true;
      });
      (focusable()[0] || overlay).focus();
      const onKey = (ev) => {
          if (ev.target && typeof ev.target.closest === 'function' && ev.target.closest('[data-allo-reading-settings]')) return;
          if (ev.defaultPrevented) return;
          if (!isTopTrap()) return;
          if (ev.key === 'Escape' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
              if (ev.isComposing || ev.nativeEvent?.isComposing || ev.keyCode === 229) return;
              try { if (ev.target && typeof ev.target.matches === 'function' && ev.target.matches('select:open')) return; } catch (_) {}
              const openDetails = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('details[open]') : null;
              if (openDetails && overlay.contains(openDetails)) {
                  ev.preventDefault();
                  ev.stopPropagation();
                  openDetails.open = false;
                  const sum = openDetails.querySelector(':scope > summary');
                  if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
                  return;
              }
              // Consume it so the panel-level handler does not also close the
              // whole conversation on the same press.
              ev.preventDefault();
              ev.stopPropagation();
              closePreviewRef.current();
              return;
          }
          if (ev.key !== 'Tab') return;
          const items = focusable();
          if (!items.length) { ev.preventDefault(); return; }
          const first = items[0];
          const last = items[items.length - 1];
          const active = document.activeElement;
          if (!overlay.contains(active) || active === overlay) { ev.preventDefault(); (ev.shiftKey ? last : first).focus(); return; }
          if (ev.shiftKey && active === first) { ev.preventDefault(); last.focus(); }
          else if (!ev.shiftKey && active === last) { ev.preventDefault(); first.focus(); }
      };
      // Capture phase: the panel's Escape listener is on document too, and the
      // preview must win regardless of listener registration order.
      document.addEventListener('keydown', onKey, true);
      return () => {
          document.removeEventListener('keydown', onKey, true);
          const wasTop = isTopTrap();
          const idx = trapStack.indexOf(trap);
          if (idx !== -1) trapStack.splice(idx, 1);
          try {
              if (wasTop && previousFocus && typeof previousFocus.focus === 'function' && document.contains(previousFocus)) previousFocus.focus();
          } catch (_) {}
      };
  }, [blueprintPreview]);
  React.useEffect(() => {
      if (!showUDLGuide) return undefined;
      const previousFocus = typeof document !== 'undefined' ? document.activeElement : null;
      const onKey = (ev) => {
          if (ev.key !== 'Escape') return;
          if (ev.target && typeof ev.target.closest === 'function' && ev.target.closest('[data-allo-reading-settings]')) return;
          if (ev.isComposing || ev.nativeEvent?.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
          try { if (ev.target && typeof ev.target.matches === 'function' && ev.target.matches('select:open')) return; } catch (_) {}
          // Let the overflow menu, preview overlay, and any active modal dialog consume Escape first;
          // one press should close one layer, not the whole conversation.
          if (ev.defaultPrevented) return;
          if (Array.isArray(window.__alloFocusTrapStack) && window.__alloFocusTrapStack.length > 0) return;
          const root = guideRef.current;
          if (root && root.querySelector('[data-testid="bp-preview-overlay"]')) return;
          const openDetails = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('details[open]') : null;
          if (openDetails && root && root.contains(openDetails)) {
              ev.preventDefault();
              ev.stopPropagation();
              openDetails.open = false;
              const sum = openDetails.querySelector(':scope > summary');
              if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
              return;
          }
          ev.preventDefault();
          closeGuideRef.current();
      };
      document.addEventListener('keydown', onKey);
      return () => {
          document.removeEventListener('keydown', onKey);
          try {
              if (previousFocus && typeof previousFocus.focus === 'function' && document.contains(previousFocus)) previousFocus.focus();
          } catch (_) {}
      };
  }, [showUDLGuide]);
  React.useEffect(() => {
      if (alloVoiceActive || voicePaused || !showUDLGuide) stopLegacyDictation();
      if (!alloVoiceActive || !showUDLGuide) setIsConversationMode(false);
      if (!alloVoiceActive) setVoicePaused(false);
  }, [alloVoiceActive, setIsConversationMode, showUDLGuide, stopLegacyDictation, voicePaused]);
  // The standards finder + framework consult are power-user tools that were
  // pinned open above the input box, leaving the transcript ~40% of a 24rem
  // panel — cramped enough that a guided-flow question and its answer pills
  // couldn't be on screen together. They collapse now; the choice is sticky.
  // NOTE: hooks must stay above the showUDLGuide early-return.
  const [standardToolsOpen, setStandardToolsOpen] = useState(() => {
      try { return localStorage.getItem('allo_udl_standard_tools_open') === '1'; } catch (_) { return false; }
  });
  const toggleStandardTools = () => setStandardToolsOpen(prev => {
      const next = !prev;
      try { localStorage.setItem('allo_udl_standard_tools_open', next ? '1' : '0'); } catch (_) {}
      return next;
  });
  // Executing a blueprint no longer closes the panel, so it needs a way to get
  // out of the way WITHOUT unmounting — closing would throw away the thread the
  // plan came out of. Collapsed = header bar only, pinned bottom-right, so the
  // resources land in full view while the conversation stays alive. Local state
  // on purpose: the component stays mounted for the whole session.
  const [isCollapsed, setIsCollapsed] = useState(false);
  React.useEffect(() => {
      if (!showUDLGuide || isCollapsed) setChatMenuOpen(false);
  }, [showUDLGuide, isCollapsed]);
  const [dirtyFields, setDirtyFields] = useState({});
  const markFieldsDirty = (id, dirty) => setDirtyFields(previous => {
      if (!!previous[id] === dirty) return previous;
      return { ...previous, [id]: dirty };
  });
  const hasUnappliedFields = Object.values(dirtyFields).some(Boolean);
  const tx = (key, fallback, params) => {
    const p = (fallback && typeof fallback === 'object') ? fallback : params;
    const fb = typeof fallback === 'string' ? fallback : undefined;
    const value = typeof t === 'function' ? (p !== undefined ? t(key, p) : t(key)) : null;
    let out = (typeof value === 'string' && value.trim() && value !== key) ? value : (fb !== undefined ? fb : key);
    if (p && typeof p === 'object' && typeof out === 'string') {
      Object.keys(p).forEach((name) => { out = out.split('{' + name + '}').join(String(p[name])); });
    }
    return out;
  };
  const latestOperation = [...(udlMessages || [])].reverse().find(message => message.operationKind);
  const activeOperation = latestOperation && latestOperation.operationStatus !== 'closed' ? latestOperation : null;
  const revisionOwnsComposer = activeOperation?.operationKind === 'lesson-revision'
    && ['review', 'refining', 'questioning'].includes(activeOperation.lessonRevision?.mode);
  const commandOptions = activeOperation?.operationKind === 'command' && Array.isArray(activeOperation.commandOptions)
    ? activeOperation.commandOptions.filter((option, index, options) => option && typeof option.commandId === 'string' && option.commandId.trim()
      && typeof option.label === 'string' && option.label.trim() && options.findIndex(candidate => candidate?.commandId === option.commandId) === index).slice(0, 5)
    : [];
  const commandCompletion = activeOperation?.operationKind === 'command' && activeOperation.operationStatus === 'success'
    ? activeOperation.commandCompletion : null;
  const hasCommandCompletion = !!activeOperation?.operationId && commandCompletion?.requestId === activeOperation.operationId
    && _allobotCompletionActions(commandCompletion).length > 0;
  const reviewingAction = activeOperation?.operationKind === 'command' &&
    activeOperation.operationStatus === 'review' && !!activeOperation.commandReview;
  // Keep the question, editable parameters and choices in a single scroll
  // area. Leave destination, privacy and chat controls reachable above/below.
  React.useEffect(() => {
    if (!reviewingAction || isCollapsed || !showUDLGuide) return;
    const panel = guideRef.current;
    const card = panel?.querySelector('[data-testid="allobot-active-work"]');
    if (!card || panel.scrollHeight <= panel.clientHeight) return;
    const top = panel.firstElementChild?.offsetHeight || 0;
    panel.scrollTop += card.getBoundingClientRect().top - panel.getBoundingClientRect().top - top;
  }, [reviewingAction, activeOperation?.operationId, isCollapsed, showUDLGuide]);
  const isChoosingCommand = reviewingAction || !!activeOperation && activeOperation.operationKind === 'command' && (
    (activeOperation.operationStatus === 'review' && (commandOptions.length > 0 || !!activeOperation.commandClarification)) ||
    (activeOperation.operationStatus === 'pending' && !!activeOperation.commandProgress) ||
    (['error', 'failed'].includes(activeOperation.operationStatus) && !!activeOperation.operationId &&
      activeOperation.commandRecovery?.requestId === activeOperation.operationId &&
      (activeOperation.commandRecovery.canRetry === true || activeOperation.commandRecovery.canCopyDiagnostics === true)) ||
    hasCommandCompletion
  ) || activeOperation?.operationKind === 'lesson-revision';
  if (!(showUDLGuide)) return null;
  if (isCollapsed) {
      return (
        <div ref={guideRef} id="udl-guide-panel" role="dialog" aria-labelledby="udl-guide-title-collapsed" data-misc-modal="true"
          style={{ zIndex: showStemLab ? 10490 : undefined, bottom: 'calc(1rem + var(--alloflow-host-corner-clear, 0px))' }} data-udl-guide-dock className={`no-print print:hidden allo-docsuite fixed z-[100] end-4 rounded-2xl shadow-lg overflow-hidden ${chatStyles.container}`}>
          <div className={`px-3 py-2 flex items-center gap-2 ${chatStyles.header}`}>
              <HelpCircle size={16} aria-hidden="true" />
              <h2 id="udl-guide-title-collapsed" className="font-bold text-sm">{tx('chat_guide.header', 'AI Guide & Assistant')}</h2>
              {/* The spinner is the only cue that a reply is still coming while
                  the panel is collapsed, so it needs a text equivalent (1.1.1). */}
              {isChatProcessing && <RefreshCw size={12} className="motion-safe:animate-spin" aria-hidden="true" />}
              {isChatProcessing && <span className="sr-only" role="status">{t('bot.mood_thinking')}</span>}
              <button
                  type="button"
                  onClick={() => setIsCollapsed(false)}
                  className="inline-flex items-center justify-center min-w-11 min-h-11 hover:bg-white/20 p-2 rounded transition-colors motion-reduce:transition-none ms-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90"
                  title={t('chat_guide.restore') || 'Restore chat'}
                  aria-label={t('chat_guide.restore') || 'Restore chat'}
              >
                  <Maximize size={16} aria-hidden="true" />
              </button>
              <button
                  type="button"
                  onClick={closeGuide}
                  className="inline-flex items-center justify-center min-w-11 min-h-11 hover:bg-white/20 p-2 rounded transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90"
                  aria-label={t('common.close')}
              >
                  <X size={16} aria-hidden="true" />
              </button>
          </div>
        </div>
      );
  }
  return (
        <div ref={guideRef} id="udl-guide-panel" role="dialog" aria-labelledby="udl-guide-title" data-misc-modal="true" data-guide-action={reviewingAction || undefined}
          style={{ zIndex: showStemLab ? 10490 : 10005, maxWidth: isUDLGuideExpanded ? undefined : 'calc(100vw - 2rem)', top: 'clamp(1rem, 8vh, 96px)', bottom: 'calc(min(1rem, 16px) + var(--alloflow-host-corner-clear, 0px))' }} data-udl-guide-dock={isUDLGuideExpanded ? undefined : ''} className={`no-print print:hidden allo-docsuite fixed z-[100] rounded-2xl flex flex-col motion-safe:animate-in motion-reduce:animate-none motion-safe:fade-in motion-safe:slide-in-from-right-5 duration-300 overflow-y-auto overflow-x-hidden transition-all ${isUDLGuideExpanded ? 'inset-4 top-24' : 'top-24 end-4 w-96'} ${isSpotlightMode ? 'opacity-20 hover:opacity-100 pointer-events-none hover:pointer-events-auto' : 'opacity-100'} ${chatStyles.container}`}>
          <div className={`p-4 flex justify-between items-center shrink-0 ${chatStyles.header}`}>
            {/* A real heading, not a bold div: it names the dialog (4.1.2) and
                gives screen-reader users a landmark to jump to (2.4.6). */}
            <h2 id="udl-guide-title" className="flex items-center gap-2 font-bold text-base">
               <HelpCircle size={18} aria-hidden="true" /> {tx('chat_guide.header', 'AI Guide & Assistant')}
            </h2>
            <div className="flex items-center gap-1">
                {/* ONE Talk control owns global app commands. Free-form
                    dictation is a separate semantic action; starting both
                    recognizers here would make microphone state unreliable.
                    Labelled, not icon-only — a tooltip is unreachable on touch. */}
                <button
                    type="button"
                    data-help-key="chat_talk"
                    aria-pressed={alloVoiceActive ? 'true' : 'false'}
                    onClick={(e) => {
                        if (isHelpMode) return;
                        e.preventDefault();
                        const next = !alloVoiceActive;
                        stopLegacyDictation();
                        if (typeof onToggleVoiceAgent === 'function') onToggleVoiceAgent();
                        setVoicePaused(false);
                        // Command listening does not imply free-form dictation.
                        // A future semantic dictation action must opt in
                        // explicitly and coordinate ownership through one service.
                        setIsConversationMode(false);
                        if (next) setIsBotVisible(true);
                        let seenHint = false;
                        try { seenHint = !!localStorage.getItem('allo_agent_voice_hint_v1'); } catch (_) {}
                        if (next && !seenHint) {
                            try { localStorage.setItem('allo_agent_voice_hint_v1', '1'); } catch (_) {}
                            setUdlMessages(prev => [...prev, { role: 'model', text: t('chat_guide.talk_hint') || 'Listening for app commands. You can also ask a question or describe a multi-step request; proposed actions appear in a plan card you review before anything runs. Try “open the learning hub”, “read this page”, or “where is the export button?” Say “pause listening” to pause or “stop listening” to finish. Privacy note: this uses your selected recognition engine. On-device Whisper keeps recognition audio on this device; a browser speech service may send command audio to its provider; Gemini cloud transcription sends each completed spoken turn to Gemini only when you explicitly select it.' }]);
                        }
                    }}
                    className={`hover:bg-white/20 px-2.5 py-2 min-h-11 rounded transition-colors motion-reduce:transition-none me-1 flex items-center gap-1 text-xs font-bold border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90 ${alloVoiceActive ? (voicePaused ? 'bg-amber-400 text-indigo-900 border-amber-500' : 'bg-red-600 text-white border-red-400 motion-safe:animate-pulse') : 'border-white/40'}`}
                    title={alloVoiceActive ? (voicePaused ? tx('chat_guide.talk_stop_paused_tooltip', 'Stop the paused AlloBot voice session') : tx('chat_guide.talk_stop_tooltip', 'Stop AlloBot command listening')) : tx('chat_guide.talk_start_tooltip', 'Start AlloBot command listening')}
                >
                    <Headphones size={12} aria-hidden="true"/> {alloVoiceActive ? (voicePaused ? tx('chat_guide.talk_paused', 'Paused') : (t('chat_guide.talk_on') || 'Listening')) : (t('chat_guide.talk') || 'Talk')}
                </button>
                {/* Momentary pause stops AlloBot's command listener and any
                    legacy dictation session. It deliberately does not claim
                    that unrelated recording tools elsewhere in the app stop. */}
                {alloVoiceActive && (
                <button
                    type="button"
                    data-help-key="chat_talk_pause"
                    aria-pressed={voicePaused ? 'true' : 'false'}
                    onClick={() => {
                        stopLegacyDictation();
                        const loop = window.__alloVoiceLoop;
                        if (!loop) return;
                        if (voicePaused) { Promise.resolve(loop.resume()).then((ok) => setVoicePaused(!ok)).catch(() => setVoicePaused(true)); }
                        else { loop.pause(); setVoicePaused(true); }
                    }}
                    className={`hover:bg-white/20 px-2.5 py-2 min-h-11 rounded transition-colors motion-reduce:transition-none me-1 flex items-center gap-1 text-xs font-bold border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90 ${voicePaused ? 'bg-amber-400 text-indigo-900 border-amber-500' : 'border-white/40'}`}
                    title={voicePaused ? tx('chat_guide.resume_tooltip', 'Resume AlloBot command listening') : tx('chat_guide.pause_tooltip', 'Pause AlloBot command listening and release its microphone session')}
                >
                    {voicePaused ? (tx('chat_guide.resume', 'Resume')) : (tx('chat_guide.pause', 'Pause'))}
                </button>
                )}
                {/* Everything secondary lives behind one menu so the header
                    carries a single primary action plus window controls. */}
                <div className="relative">
                    <button
                        type="button"
                        ref={chatMenuTriggerRef}
                        data-help-key="chat_more"
                        aria-haspopup="true"
                        aria-expanded={chatMenuOpen ? 'true' : 'false'}
                        aria-label={tx('chat_guide.more_actions', 'More chat options')}
                        onClick={() => setChatMenuOpen(v => !v)}
                        className="inline-flex items-center justify-center min-w-11 min-h-11 hover:bg-white/20 p-2 rounded transition-colors motion-reduce:transition-none me-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90"
                        title={tx('chat_guide.more_actions', 'More chat options')}
                    >
                        <ChevronDown size={18} aria-hidden="true"/>
                    </button>
                    {chatMenuOpen && (
                        <div role="menu" ref={chatMenuRef}
                            // A role="menu" is expected to move between its items with the
                            // arrow keys; without this, Tab was the only way through and
                            // it walked straight out of the menu into the panel behind.
                            onKeyDown={(ev) => {
                                if (ev.isComposing || ev.nativeEvent?.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
                                if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp' && ev.key !== 'Home' && ev.key !== 'End') return;
                                ev.preventDefault();
                                const items = Array.from(ev.currentTarget.querySelectorAll('[role^="menuitem"]:not(:disabled):not([aria-disabled="true"])'));
                                if (!items.length) return;
                                const at = items.indexOf(document.activeElement);
                                const next = ev.key === 'Home' ? 0
                                    : ev.key === 'End' ? items.length - 1
                                    : ev.key === 'ArrowDown' ? (at + 1) % items.length
                                    : (at - 1 + items.length) % items.length;
                                items[next].focus();
                            }}
                            className="absolute end-0 z-50 mt-1 w-60 rounded-xl border border-slate-200 bg-white p-1 text-slate-800 shadow-xl">
                            <button role="menuitemcheckbox" aria-checked={isShowMeMode ? 'true' : 'false'} type="button"
                                onClick={() => { handleToggleIsShowMeMode(); setChatMenuOpen(false); }}
                                className="flex w-full min-h-11 items-start gap-2 rounded-lg px-2 py-2 text-start text-xs hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
                                <Eye size={14} className="mt-0.5 shrink-0" aria-hidden="true"/>
                                <span>
                                    <span className="font-bold">{tx('chat_guide.show_me', 'Point things out on screen')}</span>
                                    <span className="block text-xs text-slate-600">{isShowMeMode ? tx('common.on', 'On') : tx('common.off', 'Off')} — {tx('chat_guide.show_me_desc', 'Asking “where is…” always points, with or without this.')}</span>
                                </span>
                            </button>
                            {props.onSuggestLessonAdjustments && !isChoosingCommand && <button role="menuitem" type="button"
                                disabled={isChatProcessing} onClick={() => { setChatMenuOpen(false); props.onSuggestLessonAdjustments(); }}
                                className="flex w-full min-h-11 items-center rounded-lg px-2 py-2 text-start text-xs font-bold hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-40">
                                {tx('resource_nav.adjust.lesson_suggest','Suggest adjustments across this lesson')}
                            </button>}
                            {props.canReviseLesson === true && <button role="menuitem" type="button"
                                disabled={isChatProcessing || aiOff}
                                title={aiTitle}
                                onClick={() => { handleSendUDLMessage({ action: 'lesson-revision-start' }); setChatMenuOpen(false); }}
                                className="flex w-full items-start gap-2 rounded-lg px-2 py-2 text-start text-xs hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-40" style={{ minHeight: 44 }}>
                                <span className="font-bold">{tx('chat_guide.revision_title', 'Revise existing lesson')}</span>
                            </button>}
                            <button role="menuitem" type="button"
                                onClick={() => { saveFullChat(); setChatMenuOpen(false); }}
                                className="flex w-full min-h-11 items-start gap-2 rounded-lg px-2 py-2 text-start text-xs hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
                                <Save size={14} className="mt-0.5 shrink-0" aria-hidden="true"/>
                                <span className="font-bold">{tx('chat_guide.save_chat', 'Save this chat')}</span>
                            </button>
                        </div>
                    )}
                </div>
                <button type="button"
                    aria-label={isUDLGuideExpanded ? (t('common.minimize') || 'Minimize') : (t('common.maximize') || 'Maximize')}
                    data-help-key="chat_expand"
                    onClick={handleToggleIsUDLGuideExpanded}
                    className="inline-flex items-center justify-center min-w-11 min-h-11 hover:bg-white/20 p-2 rounded transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90"
                    title={isUDLGuideExpanded ? (t('common.minimize') || 'Minimize') : (t('common.maximize') || 'Maximize')}
                >
                    {isUDLGuideExpanded ? <Minimize size={18} aria-hidden="true"/> : <Maximize size={18} aria-hidden="true"/>}
                </button>
                <button
                    type="button"
                    data-help-key="chat_collapse"
                    onClick={() => setIsCollapsed(true)}
                    className="inline-flex items-center justify-center min-w-11 min-h-11 hover:bg-white/20 p-2 rounded transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90"
                    title={t('chat_guide.collapse') || 'Collapse to a bar (keeps the conversation)'}
                    aria-label={t('chat_guide.collapse') || 'Collapse to a bar (keeps the conversation)'}
                >
                    <ChevronDown size={18} aria-hidden="true"/>
                </button>
                <button type="button" data-help-key="chat_close" onClick={closeGuide} className="inline-flex items-center justify-center min-w-11 min-h-11 hover:bg-white/20 p-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/90" aria-label={t('common.close') || 'Close'}><X size={18} aria-hidden="true"/></button>
          </div>
        </div>
        {revisionOwnsComposer ? <section className={`rounded-lg border p-2 text-xs ${chatStyles.body}`} data-testid="lesson-revision-context" aria-label={tx('chat_guide.revision_chat_context', 'Proposal follow-up context')}>
          <p>{tx('chat_guide.revision_chat_context_help', 'Questions and refinement about this proposal include the selected authored fields, proposed edits, and recent questions and answers in this revision. They do not use your ordinary chat context choices.')}</p>
          <p className={`mt-1 ${chatStyles.subText}`}>{tx('chat_guide.revision_other_chat_context', 'Unrelated questions and app commands still use their ordinary settings. Your ordinary chat context choice is unchanged.')}</p>
        </section> : <AllobotContextControls messages={udlMessages} busy={isChatProcessing} setInput={setUdlInput} clearChat={() => { setUdlMessages([]); setUdlInput(''); }} t={t} theme={theme} taskActive={Boolean(isAutoFillMode || activeBlueprint || activeOperation)} />}
        {/* 4.1.3 Status Messages. The reply arrives with no focus change, so a
            screen-reader user got nothing. The transcript is the log; `polite`
            + `additions` announces only the new turn rather than re-reading the
            whole thread on every render. */}
        <div role="log" aria-live="polite" aria-relevant="additions" aria-atomic="false" tabIndex={0}
          aria-label={tx('chat_guide.transcript_aria', 'Conversation transcript')}
          className={`flex-1 min-h-0 p-4 overflow-y-auto space-y-4 custom-scrollbar ${chatStyles.body}`} ref={udlScrollRef}>
          {udlMessages.map((msg, idx) => reviewingAction && msg === activeOperation ? null : (
            <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              {(!msg.type || (msg.type === 'choices' && msg.operationKind)) && (
                <div className={`max-w-[85%] p-3 rounded-xl text-sm shadow-sm ${msg.role === 'user' ? `${chatStyles.userBubble} rounded-br-none` : `${chatStyles.modelBubble} rounded-bl-none`}`}>
                   {renderFormattedText(msg.text)}
                   {msg.role === 'model' && <AllobotEvidenceCard evidence={msg.evidence} tx={tx} renderFormattedText={renderFormattedText} />}
                </div>
              )}
              {msg.type === 'blueprint' && (
                <div className={`max-w-[92%] p-3 rounded-xl text-sm ${chatStyles.modelBubble}`} data-testid="blueprint-history">
                  {renderFormattedText(msg.text || tx('chat_guide.lesson_shared', 'A lesson plan was added to this conversation.'))}
                  {msg.blueprintSummary && <p className="mt-1 text-xs">{Array.isArray(msg.blueprintSummary) ? msg.blueprintSummary.join(' → ') : msg.blueprintSummary}</p>}
                </div>
              )}
              {msg.type === 'safety-pause' && (
                <div
                  role="alert"
                  data-testid="udl-chat-safety-pause"
                  className="max-w-[92%] p-3.5 rounded-xl text-sm border-2 border-red-600 bg-red-50 text-red-950 shadow-sm"
                >
                  {renderFormattedText(msg.text)}
                </div>
              )}
              {msg.type === 'chat-error' && (
                <div role="alert" className={`max-w-[92%] p-3 rounded-xl text-sm ${chatStyles.modelBubble}`}>
                  {renderFormattedText(msg.text)}
                  {AiNotice && <div data-chat-error-ai-setup className="mt-2"><AiNotice t={t} /></div>}
                  <button type="button" disabled={isChatProcessing || aiOff} title={aiTitle} className={`block mt-2 min-h-11 px-3 py-1.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${chatStyles.secondaryButton}`}
                    onClick={() => handleSendUDLMessage({ action: 'retry-chat', text: msg.retryText })}>
                    {tx('chat_guide.retry_reply', 'Retry response')}
                  </button>
                </div>
              )}
              {msg.type === 'choices' && !msg.operationKind && (
                  <div className={`max-w-[92%] p-3 rounded-xl text-sm shadow-sm ${chatStyles.modelBubble} rounded-bl-none`}>
                      {renderFormattedText(msg.text)}
                      <div className="flex flex-wrap gap-2 mt-3" role="group" aria-label={tx('chat_guide.choices_group', 'Suggested replies')}>
                          {(msg.choices || []).map((choice, cIdx) => (
                              <button
                                  key={cIdx}
                                  type="button"
                                  disabled={isChatProcessing || idx !== udlMessages.length - 1}
                                  title={choice.hint || undefined}
                                  aria-label={choice.hint ? `${choice.label} — ${choice.hint}` : undefined}
                                  onClick={() => {
                                      // Answers that are a free value (a count, a
                                      // language, a student interest) can't be a fixed
                                      // pill — this one parks the cursor in the box
                                      // instead of sending a placeholder word.
                                      if (choice.action === 'focus-input') {
                                          setUdlInput('');
                                          if (udlInputRef && udlInputRef.current) udlInputRef.current.focus();
                                          return;
                                      }
                                      handleSendUDLMessage(choice.value);
                                  }}
                                  className={`min-h-11 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed ${choice.tone === 'secondary' ? chatStyles.secondaryButton : chatStyles.button}`}
                              >
                                  {choice.label}
                              </button>
                          ))}
                      </div>
                      {idx === udlMessages.length - 1 && (
                          <p className={`mt-2 text-xs italic ${chatStyles.subText}`}>
                              {t('chat_guide.chips.or_type') || '…or just type your answer below.'}
                          </p>
                      )}
                  </div>
              )}
              {!msg.type && msg.role === 'model' && msg.isActionable && idx > 0 && (
                <AllobotAdviceSave text={msg.text} question={udlMessages[idx-1]?.role === 'user' ? udlMessages[idx-1].text : ''}
                  evidence={msg.evidence} save={saveUDLAdvice} busy={isSavingAdvice} t={t} className={chatStyles.secondaryButton} />
              )}
            </div>
          ))}
          {/* Start from a saved template. Shown ONLY when no plan is active:
              templates are starting points, not a competing surface, and
              offering them beside a live plan would invite the teacher to
              throw away work they are in the middle of. */}
          {!activeBlueprint && Array.isArray(lessonTemplates) && lessonTemplates.length > 0 && (
            <div className="w-full" data-testid="bp-template-picker">
              <p className={`text-xs mb-1 ${chatStyles.subText}`}>
                {t('blueprint.template_picker_title') || 'Start from one of your templates:'}
              </p>
              <ul className="space-y-1">
                {lessonTemplates.slice(0, 8).map((tpl) => (
                  <li key={tpl.id} className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="bp-template-apply"
                      data-help-key="blueprint_template_apply_btn"
                      onClick={() => handleApplyLessonTemplate(tpl.id)}
                      className={`flex-grow text-start text-xs px-2 py-1.5 rounded border transition-colors ${chatStyles.secondaryButton}`}
                    >
                      <span className="font-bold">{tpl.name}</span>
                      {/* Rendered "1 steps". Separate singular key rather than a
                          suffix rule: many languages do not pluralise by adding a
                          letter, so a hand-rolled `+ 's'` would be wrong in most
                          of the 63 packs. Both keys fall back to English. */}
                      <span className="opacity-70 ms-2">
                        {(() => {
                          const _n = Array.isArray(tpl.resourcePlan) ? tpl.resourcePlan.length : 0;
                          const _word = _n === 1
                            ? (t('blueprint.template_step_count_one') || 'step')
                            : (t('blueprint.template_step_count') || 'steps');
                          return _n + ' ' + _word;
                        })()}
                      </span>
                    </button>
                    <button
                      type="button"
                      data-testid="bp-template-delete"
                      onClick={() => {
                        if (confirmDeleteTemplateId !== tpl.id) { setConfirmDeleteTemplateId(tpl.id); return; }
                        setConfirmDeleteTemplateId('');
                        handleDeleteLessonTemplate(tpl.id);
                      }}
                      onBlur={() => { if (confirmDeleteTemplateId === tpl.id) setConfirmDeleteTemplateId(''); }}
                      aria-label={`${confirmDeleteTemplateId === tpl.id ? _alloS2T("misc_modals.ui.confirm_delete_template", "Confirm delete template") : (t('blueprint.template_delete') || 'Delete template')}: ${tpl.name}`}
                      title={confirmDeleteTemplateId === tpl.id ? _alloS2T("misc_modals.ui.click_again_to_delete_template", "Click again to delete template") : (t('blueprint.template_delete') || 'Delete template')}
                      className={`inline-flex items-center justify-center min-w-11 min-h-11 text-xs px-2 py-1.5 rounded border ${confirmDeleteTemplateId === tpl.id ? 'border-rose-500 bg-rose-50 text-rose-800 font-bold' : 'border-slate-300 text-slate-700 hover:bg-slate-100'}`}
                    >
                      {confirmDeleteTemplateId === tpl.id ? _alloS2T("misc_modals.ui.delete", "Delete?") : '×'}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* Previous plans — the archive. Restoring brings back the plan AND
              its run record: status badges, audit coverage, rebuild targets.
              Stateless ON PURPOSE: this sits below the component's early
              return, where a hook would be a conditional-hook crash (this
              file warns about that class twice). Real <button type="button">s, so the rows
              are keyboard-operable, not announce-only. */}
          {!activeBlueprint && Array.isArray(archivedPlans) && archivedPlans.length > 0 && (
            <div className="w-full" data-testid="bp-archive-picker">
              <p className={`text-xs mb-1 ${chatStyles.subText}`}>
                {t('blueprint.archive_title') || 'Previous plans:'}
              </p>
              <ul className="space-y-1">
                {archivedPlans.slice(0, 8).map((rec) => (
                  <li key={rec.id} className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid="bp-archive-restore"
                      data-help-key="blueprint_archive_restore_btn"
                      onClick={() => handleRestoreArchivedPlan(rec.id)}
                      className={`flex-grow text-start text-xs px-2 py-1.5 rounded border transition-colors ${chatStyles.secondaryButton}`}
                    >
                      <span className="font-bold">{rec.name}</span>
                      <span className="opacity-70 ms-2">
                        {rec.stats ? `${rec.stats.landed}/${rec.stats.total} ${t('blueprint.archive_landed') || 'landed'}` : ''}
                        {rec.savedAt ? ` · ${String(rec.savedAt).slice(0, 10)}` : ''}
                      </span>
                    </button>
                    <button
                      type="button"
                      data-testid="bp-archive-delete"
                      data-help-key="blueprint_archive_delete_btn"
                      onClick={() => {
                        if (confirmDeleteArchiveId !== rec.id) { setConfirmDeleteArchiveId(rec.id); return; }
                        setConfirmDeleteArchiveId('');
                        handleDeleteArchivedPlan(rec.id);
                      }}
                      onBlur={() => { if (confirmDeleteArchiveId === rec.id) setConfirmDeleteArchiveId(''); }}
                      aria-label={`${confirmDeleteArchiveId === rec.id ? _alloS2T("misc_modals.ui.confirm_delete_archived_plan", "Confirm delete archived plan") : (t('blueprint.archive_delete') || 'Delete archived plan')}: ${rec.name}`}
                      title={confirmDeleteArchiveId === rec.id ? _alloS2T("misc_modals.ui.click_again_to_delete_archived_plan", "Click again to delete archived plan") : (t('blueprint.archive_delete') || 'Delete archived plan')}
                      className={`inline-flex items-center justify-center min-w-11 min-h-11 text-xs px-2 py-1.5 rounded border ${confirmDeleteArchiveId === rec.id ? 'border-rose-500 bg-rose-50 text-rose-800 font-bold' : 'border-slate-300 text-slate-700 hover:bg-slate-100'}`}
                    >
                      {confirmDeleteArchiveId === rec.id ? _alloS2T("misc_modals.ui.delete", "Delete?") : '×'}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {isChatProcessing && (
            <div className="flex items-start">
               <div role="status" className={`p-3 rounded-xl rounded-bl-none flex items-center gap-2 text-sm ${chatStyles.modelBubble}`}>
                  <RefreshCw size={14} className="motion-safe:animate-spin" aria-hidden="true" /> {t('bot.mood_thinking')}
               </div>
            </div>
          )}
        </div>
        {(activeOperation || activeBlueprint) && (
          <div style={{ maxHeight: '45%', minHeight: 0, flexShrink: 1 }} className={`min-h-0 border-t overflow-y-auto p-3 space-y-3 custom-scrollbar ${chatStyles.body}`} data-testid="allobot-active-work">
            {activeOperation && (
              <section aria-label={tx('chat_guide.active_workflow', 'Current command workflow')} data-testid="active-command-workflow"
                className={`p-3 rounded-xl text-sm ${chatStyles.modelBubble}`}>
                <AllobotCommandContext summary={activeOperation.commandContextSummary} tx={tx} />
                <div role="status" aria-live="polite">{renderFormattedText(activeOperation.text)}</div>
                {activeOperation.operationKind === 'lesson-revision' && <AllobotLessonRevision key={activeOperation.operationId}
                  revision={activeOperation.lessonRevision} operationId={activeOperation.operationId}
                  t={t} tx={tx} disabled={isChatProcessing} styles={chatStyles} onChoose={handleSendUDLMessage} />}
                {activeOperation.operationKind === 'command' && activeOperation.operationStatus === 'pending' && activeOperation.commandProgress &&
                  <AllobotCommandProgress key={activeOperation.operationId} progress={activeOperation.commandProgress} tx={tx} />}
                {activeOperation.operationKind === 'command' && activeOperation.operationStatus === 'review' && activeOperation.commandClarification &&
                  <AllobotCommandClarification clarification={activeOperation.commandClarification} requestId={activeOperation.operationId}
                    tx={tx} disabled={isChatProcessing} styles={chatStyles} onChoose={handleSendUDLMessage} />}
                {activeOperation.operationKind === 'command' && ['error', 'failed'].includes(activeOperation.operationStatus) &&
                  <AllobotCommandRecovery recovery={activeOperation.commandRecovery} operationId={activeOperation.operationId}
                    tx={tx} disabled={isChatProcessing} styles={chatStyles} onChoose={handleSendUDLMessage} />}
                {commandCompletion && <AllobotCommandCompletion completion={commandCompletion} operationId={activeOperation.operationId}
                  tx={tx} disabled={isChatProcessing} styles={chatStyles} onChoose={handleSendUDLMessage} />}
                {commandOptions.length > 0 && <AllobotCommandOptions options={commandOptions} requestId={activeOperation.operationId}
                  tx={tx} disabled={isChatProcessing} styles={chatStyles} onChoose={handleSendUDLMessage} />}
                {!commandOptions.length && !activeOperation.commandClarification && activeOperation.commandReview && <AlloCommandFields
                  key={activeOperation.operationId + ':' + JSON.stringify(activeOperation.commandReview.params)}
                  fields={activeOperation.commandReview.fields} params={activeOperation.commandReview.params} edited={hasUnappliedFields}
                  onDirty={dirty => markFieldsDirty(activeOperation.operationId, dirty)}
                  tx={tx} disabled={isChatProcessing} styles={chatStyles}
                  onApply={params => handleSendUDLMessage({ action: 'command-params', requestId: activeOperation.commandReview.requestId, params })} />}
                {activeOperation.workflowMode === 'edit' && (activeOperation.workflowSteps || []).map((step, index, steps) => (
                  <div key={step.stepId} className="border rounded-lg p-2 mt-2" data-testid="workflow-step-editor">
                    <p className="font-bold">{index + 1}. {step.label}</p>
                    <AlloCommandFields key={step.stepId + ':' + JSON.stringify(step.params)} fields={step.fields} params={step.params}
                      onDirty={dirty => markFieldsDirty(step.stepId, dirty)}
                      tx={tx} disabled={isChatProcessing} styles={chatStyles}
                      onApply={params => handleSendUDLMessage({ action: 'workflow-params', workflowId: activeOperation.workflowId, stepId: step.stepId, params })} />
                    <div className="flex flex-wrap gap-2 mt-2">
                      <button type="button" disabled={isChatProcessing || index === 0} className={`px-2 py-1 rounded disabled:opacity-40 ${chatStyles.secondaryButton}`}
                        aria-label={tx('chat_guide.move_up', 'Move up') + ': ' + step.label}
                        onClick={() => handleSendUDLMessage({ action: 'workflow-move', workflowId: activeOperation.workflowId, stepId: step.stepId, toIndex: index - 1 })}>{tx('chat_guide.move_up', 'Move up')}</button>
                      <button type="button" disabled={isChatProcessing || index === steps.length - 1} className={`px-2 py-1 rounded disabled:opacity-40 ${chatStyles.secondaryButton}`}
                        aria-label={tx('chat_guide.move_down', 'Move down') + ': ' + step.label}
                        onClick={() => handleSendUDLMessage({ action: 'workflow-move', workflowId: activeOperation.workflowId, stepId: step.stepId, toIndex: index + 1 })}>{tx('chat_guide.move_down', 'Move down')}</button>
                      <button type="button" disabled={isChatProcessing} className={`px-2 py-1 rounded disabled:opacity-40 ${chatStyles.secondaryButton}`}
                        aria-label={tx('chat_guide.remove_step', 'Remove step') + ': ' + step.label}
                        onClick={() => handleSendUDLMessage({ action: 'workflow-remove', workflowId: activeOperation.workflowId, stepId: step.stepId })}>{tx('chat_guide.remove_step', 'Remove step')}</button>
                    </div>
                  </div>
                ))}
                {hasUnappliedFields && <p role="status" className="mt-2 text-xs">{tx('chat_guide.apply_before_run', 'Apply your edited details before running the plan.')}</p>}
                <div className="flex flex-wrap gap-2 mt-3" role="group" aria-label={tx('chat_guide.workflow_actions', 'Workflow actions')}>
                  {(activeOperation.choices || []).filter(choice => (!commandOptions.length && !activeOperation.commandClarification && !commandCompletion) || choice.value !== '__allo_do').map((choice, index) => (
                    <button key={index} type="button"
                      disabled={choice.disabled || (activeOperation.operationKind === 'command' && !activeOperation.operationId) || (isChatProcessing && choice.value !== '__allo_plan_stop') || (hasUnappliedFields && ['__allo_do', '__allo_plan_run'].includes(choice.value))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold disabled:opacity-40 ${choice.value === '__allo_skip' ? chatStyles.secondaryButton : chatStyles.button}`}
                      onClick={() => handleSendUDLMessage(activeOperation.operationKind === 'command'
                        ? { action: 'command-choice', requestId: activeOperation.operationId, value: choice.value }
                        : choice.value)}>{choice.label}</button>
                  ))}
                </div>
              </section>
            )}
            {activeBlueprint && activeOperation?.operationKind !== 'lesson-revision' && (
              <details open data-testid="active-lesson-blueprint">
                <summary className="cursor-pointer text-sm font-bold mb-2">{tx('chat_guide.active_lesson', 'Current lesson plan')}</summary>
                <InteractiveBlueprintCard
                          config={activeBlueprint}
                          run={blueprintExecutionResult}
                          isRunning={!!isExecutingBlueprint}
                          onStopRun={handleStopBlueprintRun}
                          onRebuildStep={handleRebuildBlueprintStep}
                          onOpenErrorLog={handleOpenGenerationErrorLog}
                          onCopyDiagnostics={handleCopyBlueprintDiagnostics}
                          onDownloadDiagnostics={handleDownloadBlueprintDiagnostics}
                          summarizeFailureReason={getSafeGenerationFailureReason}
                          onSaveTemplate={handleSaveLessonTemplate}
                          onPreviewStep={handlePreviewBlueprintStep}
                          onUpdate={handleBlueprintUIUpdate}
                          onConfirm={() => window.AlloModules?.UdlChat?.supportsReviewedBlueprintExecution === true
                            ? handleSendUDLMessage({ action: 'command-approved-blueprint', blueprint: activeBlueprint })
                            : handleExecuteBlueprint()}
                          onCancel={() => {
                              // isExecutingBlueprint had NO reader anywhere in the app
                              // until this line, so Cancel stayed live mid-run: it nulled
                              // the plan while the executor was still emitting steps.
                              if (isExecutingBlueprint) { addToast(t('blueprint.cancel_while_running') || 'This plan is still generating. Wait for it to finish.', 'info'); return; }
                              // Cancel discards the PLAN, not its history: if it ever ran,
                              // it is filed to the archive first (guarded for stale hosts).
                              if (typeof archiveLivePlan === 'function') archiveLivePlan();
                              setUdlMessages(prev => [...prev, { role: 'model', text: t('blueprint.cancel_msg') }]);
                              setActiveBlueprint(null);
                              // Clear the record too: a run persisted without its plan
                              // rehydrates as an orphan board with nothing to describe.
                              if (typeof setBlueprintExecutionResult === 'function') setBlueprintExecutionResult(null);
                          }}
                      />
              </details>
            )}
          </div>
        )}
        {/* Stage 6 preview overlay. Scoped INSIDE the panel (absolute, not
            fixed) so it covers the transcript without becoming a page-level
            modal — activeView and generatedContent are never touched, so it
            cannot hijack the main view. */}
        {blueprintPreview && (
          <div
            ref={previewRef}
            tabIndex={-1}
            className={`absolute inset-0 z-20 flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bp-preview-title"
            data-testid="bp-preview-overlay"
          >
            <div className={`p-3 flex items-center justify-between shrink-0 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
              {/* Naming the dialog by its own title tells the user WHICH
                  resource opened; a static "Preview this resource" did not. */}
              <h2 id="bp-preview-title" className={`text-sm font-bold ${chatStyles.text}`}>
                {blueprintPreview.itemTitle || blueprintPreview.title || (t('blueprint.preview_step') || 'Preview this resource')}
              </h2>
              <button
                type="button"
                data-testid="bp-preview-close"
                onClick={closeBlueprintPreview}
                aria-label={t('common.close') || 'Close'}
                className="inline-flex items-center justify-center min-w-[24px] min-h-[24px] hover:bg-slate-500/20 p-1 rounded transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4 custom-scrollbar">
              {blueprintPreview.missing ? (
                <p className={`text-sm ${chatStyles.subText}`} data-testid="bp-preview-missing">
                  {t('blueprint.preview_missing') || 'That resource is no longer in this workspace. Rebuild the step to make it again.'}
                </p>
              ) : blueprintPreview.unsupported ? (
                // generateResourceHTML has no branch for some types and returns
                // '' — say so rather than showing an empty white box.
                <p className={`text-sm ${chatStyles.subText}`} data-testid="bp-preview-unsupported">
                  {t('blueprint.preview_unsupported') || 'This resource type opens in its own view rather than a preview.'}
                </p>
              ) : (typeof window !== 'undefined' && typeof window.sanitizeHtml === 'function') ? (
                <div
                  className="allo-preview-body text-sm"
                  data-testid="bp-preview-body"
                  dangerouslySetInnerHTML={{ __html: window.sanitizeHtml(blueprintPreview.html || '') }}
                />
              ) : (
                <p className={`text-sm ${chatStyles.subText}`} data-testid="bp-preview-sanitizer-unavailable">
                  {t('blueprint.preview_unavailable') || 'Safe preview is unavailable right now. Open this resource directly from History.'}
                </p>
              )}
            </div>
          </div>
        )}
        <div className={`shrink-0 p-3 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'} ${chatStyles.inputArea}`}>
          {!isChoosingCommand && <>
          <button
              type="button"
              onClick={toggleStandardTools}
              aria-expanded={standardToolsOpen}
              aria-controls="udl-standard-tools"
              data-help-key="chat_standard_tools_toggle"
              className={`w-full mb-2 flex items-center gap-1.5 px-2 py-1 min-h-11 rounded-lg text-xs font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${chatStyles.subText}`}
          >
              {standardToolsOpen ? <ChevronDown size={12} aria-hidden="true" /> : <ChevronRight size={12} aria-hidden="true" />}
              <ShieldCheck size={11} aria-hidden="true" />
              {tx('chat_guide.curriculum_standards', 'Find or discuss curriculum standards')}
          </button>
          <div id="udl-standard-tools" hidden={!standardToolsOpen}>
          <div className={`mb-3 p-2 rounded-lg border ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : theme === 'contrast' ? 'bg-black border-white' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex justify-between items-center mb-2">
                  <label className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${chatStyles.subText}`}>
                      <Search size={10} aria-hidden="true" /> {t('standards.finder_header')}
                  </label>
              </div>
              <div className="flex gap-2 mb-2">
                  <input aria-label={t('standards.region_framework_placeholder')}
                      type="text"
                      value={aiStandardRegion}
                      onChange={(e) => setAiStandardRegion(e.target.value)}
                      data-help-key="standards_region_input" placeholder={t('standards.region_framework_placeholder')}
                      className={`w-1/3 min-h-11 text-xs border border-slate-400 rounded p-1.5 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/30 outline-none transition-shadow motion-reduce:transition-none duration-300 ${chatStyles.input}`}
                  />
                  <input aria-label={isIndependentMode ? t('wizard.independent_learning_goal') : t('wizard.skill_search_placeholder')}
                      type="text"
                      value={safeAiStandardQuery}
                      onChange={(e) => setAiStandardQuery(e.target.value)}
                      onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && !e.nativeEvent?.isComposing && e.keyCode !== 229 && !isFindingStandards && safeAiStandardQuery.trim() && !aiOff) {
                              e.preventDefault();
                              handleFindStandards();
                          }
                      }}
                      placeholder={isIndependentMode ? t('wizard.independent_learning_goal') : t('wizard.skill_search_placeholder')}
                      className={`flex-grow min-h-11 text-xs rounded p-1.5 focus:ring-2 focus:ring-indigo-500 outline-none ${chatStyles.input}`}
                  />
                  <button type="button"
                      onClick={handleFindStandards}
                      disabled={isFindingStandards || !aiStandardQuery.trim() || aiOff}
                      aria-busy={isFindingStandards ? 'true' : undefined}
                      className={`min-w-11 min-h-11 inline-flex items-center justify-center p-1.5 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 shadow-sm ${chatStyles.button}`}
                      title={aiTitle || t('standards.search_button_title')}
                      aria-label={t('standards.search_button_title')}
                  >
                      {isFindingStandards ? <RefreshCw size={14} className="motion-safe:animate-spin" aria-hidden="true"/> : <Search size={14} aria-hidden="true"/>}
                  </button>
              </div>
              {/* 4.1.3: results replaced the region with no focus change, so a
                  screen-reader user was never told the search had returned.
                  The count is announced; the list itself is not read aloud. */}
              <p role="status" aria-live="polite" className="sr-only">
                  {isFindingStandards
                      ? tx('standards.searching', 'Searching for standards…')
                      : (suggestedStandards.length > 0
                          ? (t('standards.results_count', { count: suggestedStandards.length })
                              || (suggestedStandards.length + ' standards found'))
                          : '')}
              </p>
              {suggestedStandards.length > 0 && (
                  <ul className={`max-h-32 overflow-y-auto custom-scrollbar border rounded divide-y ${theme === 'dark' ? 'bg-slate-900 border-slate-700 divide-slate-700' : theme === 'contrast' ? 'bg-black border-white divide-white' : 'bg-white border-slate-200 divide-slate-100'}`}>
                      {suggestedStandards.map((std, idx) => (
                          <li key={idx}>
                          <button
                              type="button"
                              // line-clamp-2 truncates the description visually, so the
                              // rendered text is not the whole name. Spell the full
                              // label out rather than letting the clamp decide it.
                              aria-label={`${std.code}${std.framework ? ' (' + std.framework + ')' : ''}: ${std.description}`}
                              onClick={() => {
                                  setStandardsInput(`${std.code}: ${std.description}`);
                                  addToast(t('toasts.applied_standard', {code: std.code}), "success");
                              }}
                              className={`w-full text-start p-2 min-h-[24px] transition-colors group flex flex-col gap-1 ${theme === 'dark' ? 'hover:bg-indigo-900/50' : theme === 'contrast' ? 'hover:bg-yellow-900' : 'hover:bg-green-50'}`}
                          >
                              <span className="flex justify-between items-start gap-1">
                                  <span className={`text-xs font-bold px-1 rounded border ${theme === 'dark' ? 'bg-indigo-900 text-indigo-200 border-indigo-700' : theme === 'contrast' ? 'bg-black text-yellow-400 border-yellow-400' : 'bg-indigo-50 text-indigo-700 border-indigo-100'}`}>{std.code}</span>
                                  <span className={`text-xs uppercase ml-auto ${chatStyles.subText}`}>{std.framework}</span>
                              </span>
                              <span className={`block text-xs leading-snug line-clamp-2 ${chatStyles.text}`}>
                                  {std.description}
                              </span>
                          </button>
                          </li>
                      ))}
                  </ul>
              )}
          </div>
          <div className={`mb-3 p-2 rounded-lg border ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : theme === 'contrast' ? 'bg-black border-white' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex justify-between items-center mb-1.5">
                  <label className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${chatStyles.subText}`}>
                      <ShieldCheck size={10} aria-hidden="true" /> {t('standards.consult_header')}
                  </label>
              </div>
              <div className="flex gap-2">
                  <select
                      data-help-key="chat_framework_select"
                      value={udlStandardFramework}
                      onChange={(e) => setUdlStandardFramework(e.target.value)}
                      className={`flex-1 min-h-11 text-xs rounded p-1.5 focus:ring-2 focus:ring-indigo-500 outline-none ${chatStyles.input}`}
                      aria-label={tx('standards.framework_aria', 'Standards framework')}
                  >
                      <option value="Common Core ELA">{t('standards.frameworks.ccss_ela')}</option>
                      <option value="Common Core Math">{t('standards.frameworks.ccss_math')}</option>
                      <option value="Next Generation Science Standards (NGSS)">{t('standards.frameworks.ngss')}</option>
                      <option value="C3 Framework (Social Studies)">{t('standards.frameworks.c3')}</option>
                      <option value="ISTE Standards">{t('standards.frameworks.iste')}</option>
                      <option value="CASEL Competencies">{t('standards.frameworks.casel')}</option>
                      <option value="Texas Essential Knowledge and Skills (TEKS)">{t('standards.frameworks.teks')}</option>
                  </select>
                  <select aria-label={tx('standards.grade_aria', 'Grade level')}
                      data-help-key="chat_grade_select"
                      value={udlStandardGrade}
                      onChange={(e) => setUdlStandardGrade(e.target.value)}
                      className={`w-28 min-h-11 text-xs rounded p-1.5 focus:ring-2 focus:ring-indigo-500 outline-none ${chatStyles.input}`}
                  >
                      <option value="Kindergarten">{t('standards.grades.k')}</option>
                      <option value="1st Grade">{t('standards.grades.1')}</option>
                      <option value="2nd Grade">{t('standards.grades.2')}</option>
                      <option value="3rd Grade">{t('standards.grades.3')}</option>
                      <option value="4th Grade">{t('standards.grades.4')}</option>
                      <option value="5th Grade">{t('standards.grades.5')}</option>
                      <option value="6th Grade">{t('standards.grades.6')}</option>
                      <option value="7th Grade">{t('standards.grades.7')}</option>
                      <option value="8th Grade">{t('standards.grades.8')}</option>
                      <option value="9th Grade">{t('standards.grades.9')}</option>
                      <option value="10th Grade">{t('standards.grades.10')}</option>
                      <option value="11th Grade">{t('standards.grades.11')}</option>
                      <option value="12th Grade">{t('standards.grades.12')}</option>
                  </select>
                  <button type="button"
                      aria-label={t('standards.consult_btn_title')}
                      data-help-key="chat_consult_btn" disabled={aiOff}
                      onClick={() => handleSendUDLMessage(t('standards.prompts.identify_key_standards', { framework: udlStandardFramework, grade: udlStandardGrade }))}
                      className={`min-w-11 min-h-11 inline-flex items-center justify-center p-1.5 rounded transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 border disabled:opacity-50 disabled:cursor-not-allowed ${theme === 'dark' ? 'bg-indigo-900 border-indigo-700 text-indigo-300 hover:bg-indigo-800' : theme === 'contrast' ? 'bg-black border-yellow-400 text-yellow-400 hover:bg-yellow-900' : 'bg-indigo-100 hover:bg-indigo-200 text-indigo-700 border-indigo-200'}`}
                      title={aiTitle || t('standards.consult_btn_title')}
                  >
                      <ArrowRight size={14} aria-hidden="true" />
                  </button>
              </div>
          </div>
          </div>
          <div className={`flex items-start gap-2 mb-2 px-2 py-2 rounded-lg border ${theme === 'dark' ? 'border-slate-700 bg-slate-800' : theme === 'contrast' ? 'border-white bg-black' : 'border-slate-200 bg-slate-50'}`}>
             {/* No aria-label here on purpose: the visible <label htmlFor> below
                 already names this checkbox. An aria-label would OVERRIDE that
                 visible text and break 2.5.3 Label in Name for voice control. */}
             <input
                type="checkbox"
                checked={isAutoFillMode}
                onChange={handleAutoFillToggle}
                aria-describedby="udl-lesson-mode-help"
                className={`rounded h-6 w-6 shrink-0 cursor-pointer ${theme === 'contrast' ? 'bg-black border-yellow-400 checked:bg-yellow-400' : 'border-slate-300 text-indigo-600 focus:ring-indigo-500'}`}
                id="udl-autofill-check"
                data-help-key="chat_autofill"
             />
             <div className="min-w-0 text-xs">
               <label htmlFor="udl-autofill-check" className="cursor-pointer font-semibold">{tx('chat_guide.plan_lesson_mode', 'Help me build a lesson')}</label>
               <p id="udl-lesson-mode-help" className={`mt-1 ${chatStyles.subText}`}>{tx('chat_guide.plan_lesson_mode_help', 'Uses lesson settings and recent discussion to draft a plan for your review.')}</p>
             </div>
          </div>
          {props.onSuggestLessonAdjustments && <button type="button" data-lesson-adjustment-start disabled={isChatProcessing}
            className={`w-full min-h-11 px-3 py-2 mb-2 rounded-lg text-xs font-bold whitespace-normal disabled:opacity-40 ${chatStyles.secondaryButton}`}
            onClick={props.onSuggestLessonAdjustments}>
            <span aria-hidden="true">✦ </span>{tx('resource_nav.adjust.lesson_suggest','Suggest adjustments across this lesson')}
          </button>}
          {props.canReviseLesson === true && <button type="button" disabled={isChatProcessing || aiOff} title={aiTitle}
            data-testid="start-lesson-revision" style={{ minHeight: 44 }}
            className={`w-full px-3 py-2 mb-2 rounded-lg text-xs font-bold whitespace-normal disabled:opacity-40 ${chatStyles.secondaryButton}`}
            onClick={() => handleSendUDLMessage({ action: 'lesson-revision-start' })}>
            {tx('chat_guide.revision_title', 'Revise existing lesson')}
          </button>}
          </>}
          {udlCrisisBanner && <div role="alert" className="mb-2 rounded-lg border border-rose-300 bg-rose-50 p-2 text-xs font-semibold text-rose-950">{udlCrisisBanner}</div>}
          {AiNotice && <div className="mb-2"><AiNotice t={t} /></div>}
          <div className="flex gap-2">
             <input aria-label={tx('chat_guide.input_aria', 'Ask the UDL guide a question')}
                ref={udlInputRef}
                type="text"
                value={safeUdlInput}
                onChange={(e) => setUdlInput(e.target.value)}
                onKeyDown={(e) => {
                    if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                    if (e.key !== 'Enter') return;
                    e.preventDefault();
                    // Match the Send button's gate. A disabled button alone
                    // does not stop Enter on the still-editable composer, which
                    // previously launched overlapping model/Blueprint turns.
                    if (!isChatProcessing && safeUdlInput.trim()) sendUdlMessageSafe();
                }}
                placeholder={isShowMeMode ? t('chat_guide.input_placeholder_showme') : t('chat_guide.input_placeholder_default')}
                className={`flex-grow min-h-11 text-sm p-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${chatStyles.input}`}
                data-help-key="chat_input"
             />
             <button type="button"
                 aria-label={isShowMeMode
                     ? tx('chat_guide.send_showme_aria', 'Show me where this is on screen')
                     : tx('chat_guide.send_aria', 'Send message')}
                 title={isShowMeMode
                     ? tx('chat_guide.send_showme_aria', 'Show me where this is on screen')
                     : tx('chat_guide.send_aria', 'Send message')}
                aria-busy={isChatProcessing ? 'true' : undefined}
                onClick={() => sendUdlMessageSafe()}
                disabled={!udlInput.trim() || isChatProcessing}
                className={`min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${chatStyles.button}`}
                data-help-key="chat_send"
             >
                {isChatProcessing
                    ? <RefreshCw size={18} className="motion-safe:animate-spin" aria-hidden="true" />
                    : (isShowMeMode ? <Eye size={18} aria-hidden="true"/> : <Send size={18} aria-hidden="true" />)}
             </button>
          </div>
        </div>
      </div>
  );
}

// ── PlatformDiagnosticsSection ───────────────────────────────────────────
// Shared diagnostics for the Canvas and deployed AI settings modals. The
// probe belongs with AI/runtime troubleshooting, rather than the educator
// tool directory, because it tests browser capabilities that affect AI,
// files, storage, and pop-up workflows.
function PlatformDiagnosticsSection(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  const { t, onCloseModal } = props;
  const [platProbe, setPlatProbe] = React.useState(null);
  const [probeRunning, setProbeRunning] = React.useState(false);
  const [copyStatus, setCopyStatus] = React.useState('');

  const runPlatformProbe = async () => {
    const rows = [];
    const add = (name, status, detail) => rows.push({ name, status, detail: String(detail || '') });
    setProbeRunning(true);
    try {
      try {
        let origin = 'unknown';
        try { origin = window.location.origin; } catch (_) {}
        let inFrame = 'unknown';
        try { inFrame = window.top === window ? 'no (top window)' : 'yes'; } catch (_) { inFrame = 'yes (cross-origin parent)'; }
        add('Context', 'info', 'origin: ' + origin + ' · in iframe: ' + inFrame + ' · secure: ' + (typeof isSecureContext !== 'undefined' ? isSecureContext : '?'));
      } catch (e) { add('Context', 'info', 'unreadable: ' + e.message); }

      // STEAM Lab plugin loading. Inside Canvas the console is unreachable, so a tool
      // stuck on its skeleton loader is otherwise undiagnosable: the host shows that
      // skeleton whenever a plugin has not registered AND its load state is neither
      // 'loaded' nor 'error', and the "never requested" case has no state and no
      // timeout, so it waits forever with nothing on screen to say why.
      try {
        const ensureFn = typeof window.__alloEnsureStemPluginLoaded === 'function';
        const stateFn = typeof window.__alloGetStemPluginState === 'function';
        add('STEM plugin loader', ensureFn && stateFn ? 'pass' : 'fail',
          ensureFn && stateFn
            ? 'loader hooks present'
            : 'missing hook(s) — ensure:' + ensureFn + ' getState:' + stateFn +
              '. Tools cannot be requested at all; every tool will sit on its loading skeleton.');

        const reg = window.StemLab && window.StemLab._registry;
        const registered = reg ? Object.keys(reg) : [];
        add('STEM tools registered', registered.length ? 'pass' : 'warn',
          registered.length
            ? registered.length + ' registered'
            : 'none registered yet — open a tool first, or the plugins are not executing');

        // Per-module load state. This is the row that separates the three causes:
        // absent = never requested, error = download blocked, loaded-but-unregistered
        // = the file ran without calling registerTool.
        const seen = window.__alloStemPluginStates || null;
        const names = seen ? Object.keys(seen) : [];
        if (stateFn && names.length) {
          const summary = names.map((mod) => {
            const st = seen[mod] || {};
            const short = String(mod).replace(/^.*stem_tool_/, '').replace(/\.js$/, '');
            const ms = st.finishedAt && st.startedAt ? ' ' + (st.finishedAt - st.startedAt) + 'ms' : '';
            return short + '=' + (st.status || '?') + (st.attempt > 1 ? ' (try ' + st.attempt + ')' : '') + ms +
              (st.error ? ' — ' + st.error : '');
          });
          const anyError = names.some((mod) => (seen[mod] || {}).status === 'error');
          add('STEM plugin states', anyError ? 'fail' : 'info', summary.join(' · '));
        } else {
          add('STEM plugin states', 'warn',
            'no plugin has been requested this session. If a tool is showing its loading skeleton right now, ' +
            'the request was never made — the fault is upstream of the download, not the network.');
        }
      } catch (e) { add('STEM plugin loader', 'info', 'unreadable: ' + e.message); }

      // The first uncaught error usually explains dead buttons AND stuck loaders at
      // once, because an exception thrown during render leaves handlers unattached.
      try {
        const first = window.__alloFirstError;
        add('First page error', first ? 'fail' : 'pass',
          first
            ? new Date(first.at).toLocaleTimeString() + ' — ' + first.msg +
              (first.src ? ' (' + first.src + (first.line ? ':' + first.line : '') + ')' : '')
            : 'no uncaught error captured this session');
      } catch (e) { add('First page error', 'info', 'unreadable: ' + e.message); }

      try {
        const w = window.open('', '_blank', 'width=80,height=60');
        if (w) { try { w.opener = null; } catch (_) {} try { w.close(); } catch (_) {} add('Pop-up windows', 'pass', 'window.open works — compare view + Save-as-PDF can open'); }
        else add('Pop-up windows', 'fail', 'window.open returned null — the compare view and print flow cannot open here');
      } catch (e) { add('Pop-up windows', 'fail', 'window.open threw: ' + (e && e.message)); }

      try {
        new WebAssembly.Module(new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]));
        add('WebAssembly', 'pass', 'compiles — Writing Check + OCR can run');
      } catch (e) { add('WebAssembly', 'fail', 'cannot compile: ' + e.message); }

      try {
        const prior = localStorage.getItem('allo_platform_probe_marker');
        localStorage.setItem('allo_platform_probe_marker', new Date().toISOString());
        if (localStorage.getItem('allo_platform_probe_marker')) {
          add('localStorage (this session)', 'pass', 'write + read OK');
          add('localStorage (across sessions)', prior ? 'pass' : 'warn', prior
            ? ('marker from a previous run found (' + prior.slice(0, 19) + ') — storage persisted')
            : 'no marker from a previous run — first probe here, or storage was wiped between sessions. Run again in a new session to confirm.');
        } else add('localStorage (this session)', 'fail', 'wrote but could not read back');
      } catch (e) { add('localStorage (this session)', 'fail', e.message); }

      try {
        const idb = await new Promise((resolve) => {
          const to = setTimeout(() => resolve({ status: 'fail', detail: _alloS2T("misc_modals.ui.open_timed_out_3s", "open timed out (3s)") }), 3000);
          try {
            const req = indexedDB.open('allo_platform_probe', 1);
            req.onupgradeneeded = () => { try { req.result.createObjectStore('kv'); } catch (_) {} };
            req.onerror = () => { clearTimeout(to); resolve({ status: 'fail', detail: (_alloS2T("misc_modals.ui.open_error", "open error:") + " ") + (req.error && req.error.message) }); };
            req.onsuccess = () => {
              try {
                const db = req.result;
                const tx = db.transaction('kv', 'readwrite');
                const st = tx.objectStore('kv');
                const get = st.get('marker');
                get.onsuccess = () => {
                  const prior = get.result;
                  st.put(new Date().toISOString(), 'marker');
                  tx.oncomplete = () => {
                    clearTimeout(to);
                    try { db.close(); } catch (_) {}
                    resolve({
                      status: 'pass',
                      detail: prior
                        ? (_alloS2T("misc_modals.ui.works_marker_from_a_previous_run", "works; marker from a previous run found (") + String(prior).slice(0, 19) + _alloS2T("misc_modals.ui.persisted", ") — persisted"))
                        : _alloS2T("misc_modals.ui.works_this_session_no_prior_marker", "works this session; no prior marker — first probe here, or wiped between sessions. Re-run in a new session to confirm.")
                    });
                  };
                };
                get.onerror = () => { clearTimeout(to); resolve({ status: 'fail', detail: _alloS2T("misc_modals.ui.read_failed", "read failed") }); };
              } catch (e) { clearTimeout(to); resolve({ status: 'fail', detail: e.message }); }
            };
          } catch (e) { clearTimeout(to); resolve({ status: 'fail', detail: e.message }); }
        });
        add('IndexedDB', idb.status, idb.detail);
      } catch (e) { add('IndexedDB', 'fail', e.message); }

      try {
        const u = URL.createObjectURL(new Blob(['probe'], { type: 'text/plain;charset=utf-8' }));
        const r = await fetch(u);
        const txt = await r.text();
        URL.revokeObjectURL(u);
        add('Blob URLs (same window)', txt === 'probe' ? 'pass' : 'warn', txt === 'probe' ? 'create + fetch back OK' : 'fetched but content mismatched');
      } catch (e) { add('Blob URLs (same window)', 'fail', e.message); }

      try {
        const u = URL.createObjectURL(new Blob(['AlloFlow probe OK'], { type: 'text/plain;charset=utf-8' }));
        const a = document.createElement('a');
        a.href = u;
        a.download = 'alloflow-platform-probe.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(u), 4000);
        add('File downloads', 'info', 'a tiny test file was triggered — if alloflow-platform-probe.txt appears in Downloads, downloads work end-to-end');
      } catch (e) { add('File downloads', 'fail', e.message); }

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText('AlloFlow platform probe');
          add('Clipboard (API)', 'pass', 'writeText OK');
        } else add('Clipboard (API)', 'warn', 'navigator.clipboard unavailable');
      } catch (e) { add('Clipboard (API)', 'warn', 'writeText rejected: ' + String(e && e.message).slice(0, 120)); }

      try {
        const ta = document.createElement('textarea');
        ta.setAttribute('aria-label', _alloS2T("misc_modals.ui.clipboard_fallback_text", "Clipboard fallback text"));
        ta.setAttribute('aria-hidden', 'true');
        ta.readOnly = true;
        ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
        ta.value = 'AlloFlow platform probe';
        document.body.appendChild(ta);
        let ok = false;
        try {
          ta.select();
          ok = document.execCommand('copy');
        } finally {
          ta.remove();
        }
        add('Clipboard (fallback)', ok ? 'pass' : 'warn', ok ? 'execCommand copy works — copy buttons function even where the API is blocked' : 'execCommand returned false');
      } catch (e) { add('Clipboard (fallback)', 'fail', String(e && e.message).slice(0, 120)); }

      add('Dialogs (confirm/prompt)', 'info', 'typeof confirm = ' + (typeof window.confirm) + ' — use “Test dialog” for the real answer (a sandbox can define it but silently return false)');

      if (typeof window !== 'undefined' && window.__alloOfflineOnly === true) {
        add('CDN & external cache probes', 'info', 'skipped because offline-only mode is active');
      } else {
        const cdns = [
          ['jsDelivr', 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/package.json'],
          ['unpkg', 'https://unpkg.com/pdf-lib@1.17.1/package.json'],
          ['cdnjs', 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'],
          ['Google Fonts', 'https://fonts.googleapis.com/css2?family=Lexend&display=swap']
        ];
        for (const pair of cdns) {
          let tid = null;
          try {
            const t0 = Date.now();
            const ac = typeof AbortController === 'function' ? new AbortController() : null;
            tid = ac ? setTimeout(() => { try { ac.abort(); } catch (_) {} }, 6000) : null;
            const r = await fetch(pair[1], Object.assign({ credentials: 'omit', referrerPolicy: 'no-referrer' }, ac ? { signal: ac.signal } : {}));
            add('CDN: ' + pair[0], r.ok ? 'pass' : 'warn', 'HTTP ' + r.status + ' in ' + (Date.now() - t0) + 'ms');
          } catch (e) {
            add('CDN: ' + pair[0], 'fail', 'unreachable: ' + (e && e.message));
          } finally {
            if (tid) clearTimeout(tid);
          }
        }

        let harperTid = null;
        try {
          const t0 = Date.now();
          const harperAc = typeof AbortController === 'function' ? new AbortController() : null;
          harperTid = harperAc ? setTimeout(() => { try { harperAc.abort(); } catch (_) {} }, 15000) : null;
          const r = await fetch('https://cdn.jsdelivr.net/npm/harper.js@2.4.0/dist/harper_wasm_bg.wasm', Object.assign({ cache: 'force-cache', credentials: 'omit', referrerPolicy: 'no-referrer' }, harperAc ? { signal: harperAc.signal } : {}));
          if (r.ok) {
            await r.arrayBuffer();
            add('Writing-Check cache (10 MB WASM)', 'info', 'fetched in ' + (Date.now() - t0) + 'ms — under ~500ms means the HTTP cache held it; re-run in a fresh session to test cross-session caching');
          } else add('Writing-Check cache (10 MB WASM)', 'warn', 'HTTP ' + r.status);
        } catch (e) { add('Writing-Check cache (10 MB WASM)', 'warn', e && e.message); }
        finally { if (harperTid) clearTimeout(harperTid); }
      }
    } finally {
      setPlatProbe({ when: new Date().toLocaleString(), rows });
      setProbeRunning(false);
    }
  };

  const runDialogProbe = () => {
    let value = null;
    try { value = window.confirm(t('platform_diag.dialog_question') || 'Dialog test: click OK.'); }
    catch (e) { value = 'threw: ' + e.message; }
    setPlatProbe((previous) => ({
      when: (previous && previous.when) || new Date().toLocaleString(),
      rows: [
        ...((previous && previous.rows) || []).filter((row) => row.name !== 'Dialogs (live test)'),
        {
          name: _alloS2T("misc_modals.ui.dialogs_live_test", "Dialogs (live test)"),
          status: value === true ? 'pass' : (value === false ? 'warn' : 'fail'),
          detail: value === true
            ? _alloS2T("misc_modals.ui.confirm_returned_true_after_ok_dialogs", "confirm() returned true after OK — dialogs work")
            : (value === false
              ? _alloS2T("misc_modals.ui.confirm_returned_false_either_cancel_was", "confirm() returned FALSE — either Cancel was clicked or the sandbox suppressed the dialog")
              : String(value))
        }
      ]
    }));
  };

  const probeReportText = () => !platProbe ? '' : (
    'AlloFlow Platform Check — ' + platProbe.when + '\n' +
    (typeof navigator !== 'undefined' ? navigator.userAgent : '') + '\n\n' +
    platProbe.rows.map((row) => '[' + row.status.toUpperCase() + '] ' + row.name + ' — ' + row.detail).join('\n')
  );

  const copyProbeReport = async () => {
    const text = probeReportText();
    if (!text) return;
    let copied = false;
    try {
      if (typeof window.alloCopyText === 'function' && await window.alloCopyText(text)) copied = true;
      else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (_) {}
    if (!copied) {
      let ta = null;
      try {
        ta = document.createElement('textarea');
        ta.setAttribute('aria-label', _alloS2T("misc_modals.ui.clipboard_fallback_text", "Clipboard fallback text"));
        ta.setAttribute('aria-hidden', 'true');
        ta.readOnly = true;
        ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy') === true;
      } catch (_) {} finally {
        try { if (ta && ta.parentNode) ta.parentNode.removeChild(ta); } catch (_) {}
      }
    }
    setCopyStatus(copied ? 'copied' : 'failed');
    setTimeout(() => setCopyStatus(''), 2500);
  };

  return (
    <section id="ai-platform-diagnostics-section" data-help-key="ai_platform_diagnostics" className="pt-3 border-t-2 border-violet-50">
      <div className="flex items-center gap-2 mb-2">
        <div className="bg-violet-100 p-1.5 rounded-lg"><Cpu size={14} className="text-violet-600"/></div>
        <div>
          <h4 id="ai-platform-diagnostics-title" className="text-xs font-black text-slate-700 uppercase tracking-wider">{t('platform_diag.header') || 'Platform & Browser Diagnostics'}</h4>
          <p className="text-xs text-slate-600 mt-0.5">{_alloS2T("misc_modals.ui.check_capabilities_that_affect_ai_files", "Check capabilities that affect AI, files, storage, and pop-up workflows.")}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={runPlatformProbe} disabled={probeRunning} className="bg-violet-600 text-white border-2 border-violet-600 px-3 py-2 rounded-xl font-bold text-xs hover:bg-violet-700 disabled:opacity-60">
          🔬 {probeRunning ? _alloS2T("misc_modals.ui.running_platform_check", "Running platform check…") : (t('platform_diag.run') || 'Run platform check')}
        </button>
        <button type="button" data-help-ignore="true" data-a11y-ignore="diagnostic-confirm" onClick={runDialogProbe} className="bg-white text-violet-700 border-2 border-violet-200 px-3 py-2 rounded-xl font-bold text-xs hover:bg-violet-50">
          🧪 {t('platform_diag.dialog') || 'Test dialog'}
        </button>
        {/* N5 (2026-08-16): the device-storage PROBE lives here now, with the other
            diagnostics, instead of behind a Settings button labelled "Manage local
            storage". It answers "does this browser keep what we write", which was
            answered long ago; it is not a manager and never showed saved work.
            Folding it in rather than deleting it keeps the one thing it is good for
            (Canvas storage-persistence bug reports) without a second door wearing
            the storage manager's label. Ctrl+Alt+Shift+D still opens it too. */}
        <button type="button" data-help-ignore="true" onClick={() => { if (typeof window.__alloOpenDeviceStorageProbe === 'function') { if (typeof onCloseModal === 'function') onCloseModal(); window.__alloOpenDeviceStorageProbe(); } }} className="bg-white text-violet-700 border-2 border-violet-200 px-3 py-2 rounded-xl font-bold text-xs hover:bg-violet-50">
          💾 {t('platform_diag.storage_probe') || 'Test device storage'}
        </button>
      </div>
      <p className="text-xs text-slate-600 mt-2">{_alloS2T("misc_modals.ui.use_this_when_a_feature_behaves", "Use this when a feature behaves differently across environments. Copy the report and include it when asking for help.")}</p>
      <p className="text-xs text-slate-600 mt-1">{t('platform_diag.storage_probe_hint') || 'Test device storage only checks whether this browser can keep data. To see, restore, or erase your saved resource packs, use Local storage and downloads above.'}</p>
      {platProbe && (
        <>
          <div className="mt-3 bg-white border border-slate-300 rounded-lg p-2 text-xs" role="region" aria-labelledby="ai-platform-results-title">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span id="ai-platform-results-title" className="font-bold text-slate-700">{t('platform_diag.results') || 'Results'} — {platProbe.when}</span>
              <button type="button" onClick={copyProbeReport} aria-label={t('platform_diag.copy') || 'Copy report'} className="min-h-11 shrink-0 px-2 py-0.5 bg-slate-100 rounded text-xs font-bold hover:bg-slate-200">
                {copyStatus === 'copied' ? '✓ ' + (t('platform_diag.copied') || 'Copied') : copyStatus === 'failed' ? '⚠ ' + (t('platform_diag.copy_failed') || 'Copy failed') : '📋 ' + (t('platform_diag.copy') || 'Copy report')}
              </button>
            </div>
            <ul className="space-y-0.5">
              {platProbe.rows.map((row, index) => (
                <li key={index} className="flex gap-1.5">
                  <span className={'shrink-0 font-bold ' + (row.status === 'pass' ? 'text-green-700' : row.status === 'fail' ? 'text-red-700' : row.status === 'warn' ? 'text-amber-700' : 'text-slate-600')}>
                    {row.status === 'pass' ? '✓' : row.status === 'fail' ? '✗' : row.status === 'warn' ? '⚠' : 'ℹ'}
                  </span>
                  <span className="min-w-0"><span className="font-bold">{row.name}:</span> {row.detail}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{_alloS2T("misc_modals.ui.platform_check_complete", "Platform check complete.")} {platProbe.rows.length} {_alloS2T("misc_modals.ui.results_available", "results available.")}</div>
        </>
      )}
    </section>
  );
}
// ── ModelDiagnosticsSection ─────────────────────────────────────────────
// Shared sub-section for both the deploy AIBackendModal and the inline
// Canvas Advanced Settings modal. Three things:
//   1. Requested → Served ledger — reads `window.__alloGeminiModelUsage`,
//      populated by every successful Gemini call in gemini_api_source.jsx.
//      The "Served" column is data.modelVersion from Google's response,
//      which can differ from what the app asked for if Canvas / Google
//      routes an alias to a different backbone.
//   2. Available-models catalog — on demand, hits ListModels via the
//      window.listAvailableGeminiModels function exposed by the host on
//      _upgradeGeminiAPI. In Canvas, that catalog is Canvas's provisioned
//      set (often narrower / has preview names absent from public GA).
//   3. Current GEMINI_MODELS map + per-slot override dropdowns. Dropdown
//      options are POPULATED from #2 — so users can only ever pick a model
//      that's actually in their catalog (no fat-fingered 404s). Overrides
//      persist to localStorage.alloflow_ai_config.models and the app
//      applies them on next page load.
function ModelDiagnosticsSection(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  const { t, _isCanvasEnv, GEMINI_MODELS } = props;
  const [catalog, setCatalog] = useState([]);
  const [catalogError, setCatalogError] = useState(null);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogFetched, setCatalogFetched] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [compatRows, setCompatRows] = useState([]);
  const [compatTotal, setCompatTotal] = useState(0);
  const [compatRunning, setCompatRunning] = useState(false);
  const [compatResult, setCompatResult] = useState(null);
  const [compatError, setCompatError] = useState(null);
  const [compatExtra, setCompatExtra] = useState('');

  const usage = (typeof window !== 'undefined' && window.__alloGeminiModelUsage) || {};
  const usageEntries = Object.values(usage).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
  // ── Session usage meter (2026-06-12, maintainer ask) ──
  // Google exposes NO remaining-quota API to key-based callers (and Canvas's
  // injected key is even more opaque), so the honest meter is: (a) count the
  // app's OWN calls per served model this session, (b) treat an actual 429 as
  // the definitive signal and show it with the reset convention. No invented
  // cap numbers — limits vary by account/plan and would be fabrication risk.
  const _sessionTotals = (() => {
    const by = Object.create(null);
    for (const e of usageEntries) { const m = e.served || e.requested || '(unknown)'; by[m] = (by[m] || 0) + (e.count || 0); }
    return Object.entries(by).sort((a, b) => b[1] - a[1]);
  })();
  const _sessionCallTotal = _sessionTotals.reduce((s, pair) => s + pair[1], 0);
  const _quotaHits = (typeof window !== 'undefined' && window.__alloGeminiQuotaHits) || [];

  // Slots that map to the GEMINI_MODELS map. Listed in the order users care
  // about most. 'safety' is a dedicated low-cost model used for content
  // moderation; we expose it because it's a real slot, but it's rarely worth
  // overriding so it sits at the end.
  const slots = ['default', 'fallback', 'flash', 'image', 'vision', 'tts', 'quality', 'safety'];

  const storedOverrides = (() => {
    try {
      const cfg = _vmSafeJsonParse(localStorage.getItem('alloflow_ai_config') || '{}', {});
      return (cfg && cfg.models && typeof cfg.models === 'object' && !Array.isArray(cfg.models)) ? cfg.models : {};
    }
    catch (_) { return {}; }
  })();

  const refreshCatalog = async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const fn = (typeof window !== 'undefined') ? window.listAvailableGeminiModels : null;
      if (typeof fn !== 'function') {
        setCatalogError(t('model_diag.list_unavailable') || 'Model catalog API not yet loaded. Try again in a moment.');
        setCatalogLoading(false);
        return;
      }
      const _redactCatalogErr = (raw) => {
        if (typeof window !== 'undefined' && typeof window.__alloRedactSecrets === 'function') return window.__alloRedactSecrets(raw);
        return String(raw == null ? '' : raw)
          .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted-key]')
          .replace(/\bsk-(?:ant-|proj-|live-|test-)?[0-9A-Za-z_-]{16,}/g, '[redacted-key]')
          .replace(/(\bBearer\s+)[A-Za-z0-9._~+/=-]{8,}/gi, '$1[redacted]')
          .replace(/([?&#](?:key|api_?key|token|access_token|auth|allo_mbp|allo_pack)=)[^&\s#'"]+/gi, '$1[redacted]');
      };
      const result = await fn();
      if (result.error) {
        setCatalogError(_redactCatalogErr(result.error));
        setCatalog([]);
      } else {
        setCatalog(result.models || []);
        setCatalogError(null);
      }
      setCatalogFetched(true);
    } catch (e) {
      const _msg = (e && e.message) || 'Unknown error';
      setCatalogError(typeof window !== 'undefined' && typeof window.__alloRedactSecrets === 'function'
        ? window.__alloRedactSecrets(_msg)
        : String(_msg).replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted-key]').replace(/\bsk-(?:ant-|proj-|live-|test-)?[0-9A-Za-z_-]{16,}/g, '[redacted-key]').replace(/([?&#](?:key|api_?key|token|access_token|auth|allo_mbp|allo_pack)=)[^&\s#'"]+/gi, '$1[redacted]'));
      setCatalog([]);
    }
    setCatalogLoading(false);
  };

  const saveOverride = (slot, value) => {
    try {
      if (_vmIsBlockedKey(slot)) return;
      const current = _vmSafeJsonParse(localStorage.getItem('alloflow_ai_config') || '{}', {}) || {};
      const models = { ...(current.models && typeof current.models === 'object' ? current.models : {}) };
      if (value) models[slot] = value;
      else delete models[slot];
      const next = { ...current, models };
      // If no overrides remain, drop the whole `models` key so the stored
      // config stays tidy.
      if (Object.keys(models).length === 0) delete next.models;
      localStorage.setItem('alloflow_ai_config', JSON.stringify(next));
      setRefreshKey(k => k + 1);
    } catch (_) { /* localStorage may be disabled */ }
  };

  const clearAllOverrides = () => {
    try {
      const current = _vmSafeJsonParse(localStorage.getItem('alloflow_ai_config') || '{}', {}) || {};
      delete current.models;
      localStorage.setItem('alloflow_ai_config', JSON.stringify(current));
      setRefreshKey(k => k + 1);
    } catch (_) {}
  };

  const formatRelativeTime = (ts) => {
    const n = Number(ts);
    if (!Number.isFinite(n) || n <= 0) return '—';
    const now = (typeof Date !== 'undefined' && Date.now) ? Date.now() : 0;
    const ago = now - n;
    if (ago < 60_000) return Math.max(1, Math.floor(ago / 1000)) + 's ago';
    if (ago < 3_600_000) return Math.floor(ago / 60_000) + 'm ago';
    return Math.floor(ago / 3_600_000) + 'h ago';
  };

  // ── Compatibility checks ──
  // Gemini Canvas blocks the catalog above and has no usable DevTools, so
  // these rows are the only in-app view of what the connection accepts. The
  // probe lives in gemini_api_source.jsx (probeModelCompat) and passes the
  // same request guards as every other AI call.
  const runCompatChecks = async () => {
    const fn = (typeof window !== 'undefined') ? window.probeGeminiModelCompat : null;
    if (typeof fn !== 'function') {
      setCompatError(_alloS2T("model_diag.compat_unavailable", "The compatibility checks are not loaded yet. Try again in a moment."));
      return;
    }
    setCompatRunning(true);
    setCompatError(null);
    setCompatResult(null);
    setCompatRows([]);
    setCompatTotal(0);
    try {
      const extraModels = String(compatExtra || '').split(/[\s,]+/).filter(Boolean).slice(0, 6);
      const result = await fn({ extraModels, onRow: (rows, total) => { setCompatRows(rows); setCompatTotal(total || 0); } });
      setCompatResult(result || null);
      if (result && Array.isArray(result.rows)) setCompatRows(result.rows);
    } catch (e) {
      const raw = String((e && e.message) || '');
      const safe = (typeof window !== 'undefined' && typeof window.__alloRedactSecrets === 'function')
        ? String(window.__alloRedactSecrets(raw))
        : raw.replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted-key]');
      setCompatError(safe || _alloS2T("model_diag.compat_failed", "The checks could not run."));
    }
    setCompatRunning(false);
  };
  const compatCheckLabel = (row) => {
    if (row.group === 'thinking') {
      return row.level === 'default'
        ? _alloS2T("model_diag.compat_check_thinking_default", "Thinking: no setting sent")
        : _alloS2T("model_diag.compat_check_thinking", "Thinking: {level}", { level: row.level });
    }
    if (row.group === 'speech') {
      return row.control
        ? _alloS2T("model_diag.compat_check_voice_current", "Voice: current model")
        : _alloS2T("model_diag.compat_check_voice_candidate", "Voice: candidate");
    }
    return _alloS2T("model_diag.compat_check_model", "Model name");
  };
  const compatNote = (row) => {
    let text;
    switch (row.note) {
      case 'ok': text = _alloS2T("model_diag.compat_note_ok", "Accepted"); break;
      case 'rerouted': text = _alloS2T("model_diag.compat_note_rerouted", "Accepted, but served by a different model"); break;
      case 'wav': text = _alloS2T("model_diag.compat_note_wav", "Audio came back as a complete WAV file ({mime}). Read-aloud must not add its own WAV header for this model.", { mime: row.audioMime || '?' }); break;
      case 'pcm': text = _alloS2T("model_diag.compat_note_pcm", "Audio came back as raw PCM ({mime}), the format read-aloud handles today.", { mime: row.audioMime || '?' }); break;
      case 'no-audio': text = _alloS2T("model_diag.compat_note_no_audio", "Accepted, but no audio came back"); break;
      case 'rejected': text = _alloS2T("model_diag.compat_note_rejected", "Request rejected"); break;
      case 'unavailable': text = _alloS2T("model_diag.compat_note_unavailable", "Not available on this connection"); break;
      case 'quota': text = _alloS2T("model_diag.compat_note_quota", "Quota reached. The remaining checks were skipped."); break;
      case 'auth': text = _alloS2T("model_diag.compat_note_auth", "Connection rejected"); break;
      case 'blocked': return row.error === 'voice-off'
        ? _alloS2T("model_diag.compat_note_voice_off", "Skipped: voice is turned off")
        : _alloS2T("model_diag.compat_note_voice_blocked", "Skipped: cloud voice is not allowed on this connection");
      case 'invalid-name': text = _alloS2T("model_diag.compat_note_invalid", "Not a valid model name"); break;
      case 'timeout': text = _alloS2T("model_diag.compat_note_timeout", "Timed out"); break;
      case 'network': text = _alloS2T("model_diag.compat_note_network", "Network error"); break;
      default: text = _alloS2T("model_diag.compat_note_failed", "Failed");
    }
    return row.error ? text + ' — ' + row.error : text;
  };
  const compatSeconds = (ms) => (Number.isFinite(Number(ms)) && ms != null ? (Number(ms) / 1000).toFixed(1) + 's' : '—');
  const compatVerdict = (() => {
    if (!compatResult) return null;
    if (compatResult.skipped === 'no-api-key') return { tone: 'warn', text: _alloS2T("model_diag.compat_skipped_no_key", "No Gemini API key is configured, so nothing was sent.") };
    if (compatResult.skipped) return { tone: 'warn', text: _alloS2T("model_diag.compat_skipped_offline", "Offline mode is on, so nothing was sent.") };
    const tokens = (level) => {
      const row = (compatResult.rows || []).find((r) => r.group === 'thinking' && r.level === level);
      return row && row.thoughtTokens != null ? row.thoughtTokens : 0;
    };
    switch (compatResult.thinking) {
      case 'honoured': return { tone: 'good', text: _alloS2T("model_diag.compat_verdict_honoured", "Thinking level is honoured here: “high” used {high} thinking tokens and “minimal” used {low}.", { high: tokens('high'), low: tokens('minimal') }) };
      case 'no-difference': return { tone: 'warn', text: _alloS2T("model_diag.compat_verdict_ignored", "No real difference between “minimal” ({low} thinking tokens) and “high” ({high}). This connection appears to ignore the thinking level.", { high: tokens('high'), low: tokens('minimal') }) };
      case 'rejected': return { tone: 'bad', text: _alloS2T("model_diag.compat_verdict_rejected", "The thinking level setting was rejected. Google’s message is in the Result column.") };
      case 'unreported': return { tone: 'warn', text: _alloS2T("model_diag.compat_verdict_unreported", "Google did not report thinking tokens. Compare the Time column: a much slower “high” row suggests the level is honoured.") };
      case 'inconclusive': return { tone: 'warn', text: _alloS2T("model_diag.compat_verdict_inconclusive", "The thinking checks did not all complete, so there is no verdict. See the rows below.") };
      default: return null;
    }
  })();
  const compatAsText = compatRows.map((row) => [
    compatCheckLabel(row), row.model, row.status == null ? '-' : 'HTTP ' + row.status, row.served || '-',
    row.thoughtTokens == null ? '-' : row.thoughtTokens + ' thinking tok', compatSeconds(row.ms), compatNote(row)
  ].join(' | ')).join('\n');

  return (
    <div className="pt-3 border-t-2 border-violet-50">
      <div className="flex items-center gap-2 mb-3">
        <div className="bg-indigo-100 p-1.5 rounded-lg"><Cpu size={14} className="text-indigo-600"/></div>
        <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider">{t('model_diag.header') || 'AI Model Diagnostics'}</h4>
      </div>

      {/* ── 0. Session usage meter + quota status ── */}
      <div className="mb-3 bg-violet-50/60 border border-violet-200 rounded-lg p-2.5">
        <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">⛽ {t('model_diag.usage_header') || 'Your Gemini usage (this session)'}</p>
        {_sessionCallTotal === 0 ? (
          <p className="text-xs text-slate-600">{t('model_diag.usage_none') || 'No AI calls yet this session.'}</p>
        ) : (
          <p className="text-xs text-slate-700">
            <span className="font-bold">{_sessionCallTotal}</span> {t('model_diag.usage_calls') || 'AI call(s):'}{' '}
            {_sessionTotals.map((pair, i) => <span key={i} className="font-mono">{pair[0]} ×{pair[1]}{i < _sessionTotals.length - 1 ? ' · ' : ''}</span>)}
          </p>
        )}
        {_quotaHits.length > 0 ? (
          <p className="text-xs text-red-700 font-bold mt-1">🛑 {t('model_diag.quota_hit') || 'Quota limit (HTTP 429) hit this session'} — {new Date(_quotaHits[_quotaHits.length - 1].at).toLocaleTimeString()} ({_quotaHits[_quotaHits.length - 1].model}). {t('model_diag.quota_hit_advice') || 'If retries keep failing, the daily quota is spent — free-tier quotas reset around midnight Pacific.'}</p>
        ) : (
          <p className="text-xs text-green-700 mt-1">✓ {t('model_diag.quota_ok') || 'No quota errors this session.'}</p>
        )}
        <p className="text-xs text-slate-600 mt-1">{t('model_diag.usage_caveat') || 'Honest limits of this meter: Google does not let apps see your remaining balance, so this counts AlloFlow’s own calls and resets when the page reloads. A 429 error is the only definitive “quota reached” signal — when one happens, a red banner appears at the top of the app (dismissable) and it’s recorded here.'}</p>
      </div>

      {/* ── 1. Requested → Served ledger ── */}
      <div className="mb-3">
        <p className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">{t('model_diag.served_header') || 'Models actually used this session'}</p>
        {usageEntries.length === 0 ? (
          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
            <p className="text-xs text-slate-600 italic">{t('model_diag.no_calls_yet') || 'No AI calls completed yet this session. Run an audit, generate text, or use any AI feature to populate.'}</p>
          </div>
        ) : (
          <div className="bg-slate-50 rounded-lg border border-slate-100 overflow-x-auto">
            <table className="text-xs w-full">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th scope="col" className="text-start p-1.5 font-bold">{t('model_diag.col_requested') || 'Requested'}</th>
                  <th scope="col" className="text-start p-1.5 font-bold">{t('model_diag.col_served') || 'Served by Google'}</th>
                  <th scope="col" className="text-end p-1.5 font-bold">{t('model_diag.col_count') || 'Calls'}</th>
                  <th scope="col" className="text-end p-1.5 font-bold">{t('model_diag.col_last') || 'Last'}</th>
                </tr>
              </thead>
              <tbody>
                {usageEntries.map((entry, i) => (
                  <tr key={i} className={entry.divergent ? 'bg-amber-50 border-t border-amber-200' : 'border-t border-slate-200'}>
                    <td className="p-1.5 font-mono text-slate-700">{entry.requested}</td>
                    <td className="p-1.5 font-mono text-slate-700">
                      {entry.served || <span className="italic text-slate-600">{t('model_diag.unreported') || '(unreported)'}</span>}
                      {entry.divergent && <span className="ms-1 text-amber-700 font-bold" title={t('model_diag.divergent_tooltip') || 'Google routed this request to a different model'}>⇄</span>}
                    </td>
                    <td className="p-1.5 text-end text-slate-700 font-bold">{entry.count}</td>
                    <td className="p-1.5 text-end text-slate-600">{formatRelativeTime(entry.lastSeen)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-xs text-slate-600 mt-1 italic">{t('model_diag.served_hint') || '⇄ marks a row where Google served a different model than the one requested (silent reroute by the API).'}</p>
      </div>

      {/* ── 2. Catalog ── */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">{t('model_diag.catalog_header') || 'Available models for your API key'}</p>
          <button
            type="button"
            onClick={refreshCatalog}
            disabled={catalogLoading}
            className="text-xs font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded hover:bg-indigo-200 disabled:opacity-50 active:scale-95"
          >
            {catalogLoading ? (t('model_diag.loading') || '⏳ Loading...') : ((catalogFetched ? '↻ ' : '↓ ') + (t('model_diag.refresh') || 'Fetch catalog'))}
          </button>
        </div>
        {catalogError && (
          <div className="bg-red-50 p-2 rounded-lg border border-red-100 mb-2">
            <p className="text-xs text-red-700 font-medium">⚠ {catalogError}</p>
          </div>
        )}
        {catalog.length > 0 && (
          <div className="bg-slate-50 rounded-lg border border-slate-100 max-h-40 overflow-y-auto">
            <table className="text-xs w-full">
              <thead className="sticky top-0 bg-slate-100">
                <tr className="text-slate-700">
                  <th scope="col" className="text-start p-1 font-bold">{t('model_diag.col_id') || 'Model'}</th>
                  <th scope="col" className="text-start p-1 font-bold">{t('model_diag.col_display') || 'Name'}</th>
                  <th scope="col" className="text-end p-1 font-bold" title={t('model_diag.col_in_tt') || 'Input token limit'}>{t('model_diag.col_in') || 'In tok'}</th>
                  <th scope="col" className="text-end p-1 font-bold" title={t('model_diag.col_out_tt') || 'Output token limit'}>{t('model_diag.col_out') || 'Out tok'}</th>
                </tr>
              </thead>
              <tbody>
                {catalog.map((m, i) => (
                  <tr key={i} className="border-t border-slate-200">
                    <td className="p-1 font-mono text-slate-700">{m.id}</td>
                    <td className="p-1 text-slate-700">{m.displayName}</td>
                    <td className="p-1 text-end text-slate-600">{m.inputTokenLimit ? m.inputTokenLimit.toLocaleString() : '—'}</td>
                    <td className="p-1 text-end text-slate-600">{m.outputTokenLimit ? m.outputTokenLimit.toLocaleString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!catalogFetched && !catalogError && (
          <p className="text-xs text-slate-600 italic">{t('model_diag.click_to_load') || 'Click "Fetch catalog" to query Google for the list of models your key can access.'}</p>
        )}
      </div>

      {/* ── 3. Current model map + per-slot overrides ── */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">{t('model_diag.map_header') || 'Current model map (what the app requests)'}</p>
          {Object.keys(storedOverrides).length > 0 && (
            <button
              type="button"
              onClick={clearAllOverrides}
              className="text-xs font-bold uppercase tracking-wider bg-slate-200 text-slate-700 px-2 py-1 rounded hover:bg-slate-300 active:scale-95"
              title={t('model_diag.clear_all_tt') || 'Remove every per-slot override and revert to app defaults'}
            >
              {t('model_diag.clear_all') || '↩ Clear overrides'}
            </button>
          )}
        </div>
        <div className="bg-slate-50 rounded-lg border border-slate-100 p-2 space-y-1.5">
          {slots.map((slot) => {
            const current = (GEMINI_MODELS && GEMINI_MODELS[slot]) || '(not set)';
            const overridden = !!storedOverrides[slot];
            const activeModel = storedOverrides[slot] || current;
            const inCatalog = (catalog.length === 0) || catalog.some(m => m.id === activeModel);
            return (
              <div key={slot + ':' + refreshKey} className="flex items-center gap-1.5 text-xs">
                <span className="font-bold text-slate-700 uppercase tracking-wider w-14 shrink-0">{slot}</span>
                {catalog.length > 0 ? (
                  <select
                    defaultValue={storedOverrides[slot] || ''}
                    onChange={(e) => saveOverride(slot, e.target.value)}
                    className="flex-1 p-1 text-xs border border-slate-200 rounded bg-white font-mono text-slate-700"
                    aria-label={(t('model_diag.slot_aria') || 'Model override for slot') + ': ' + slot}
                  >
                    <option value="">{(t('model_diag.use_default_prefix') || 'Use app default') + ' (' + current + ')'}</option>
                    {catalog.map((m, i) => <option key={i} value={m.id}>{m.id}</option>)}
                  </select>
                ) : (
                  <span className="flex-1 font-mono text-slate-700">{current}</span>
                )}
                {overridden && !inCatalog && catalog.length > 0 && (
                  <span className="text-xs text-amber-700 font-bold whitespace-nowrap" title={t('model_diag.not_in_catalog_tt') || 'This override is not in your current model catalog — may 404 at request time'}>⚠ {t('model_diag.not_in_catalog') || 'not in catalog'}</span>
                )}
                {overridden && (inCatalog || catalog.length === 0) && (
                  <span className="text-xs text-indigo-700 font-bold" title={t('model_diag.overridden_tt') || 'You have overridden this slot'}>✎</span>
                )}
              </div>
            );
          })}
        </div>
        <p className="text-xs text-slate-600 mt-1.5 italic">⚡ {t('model_diag.reload_hint') || 'Reload the page after changing a model override for it to take effect.'}</p>
        {_isCanvasEnv && (
          <p className="text-xs text-slate-600 mt-0.5 italic">{t('model_diag.canvas_hint') || 'In Gemini Canvas, available models are determined by Google and may be a narrower set than public GA.'}</p>
        )}
      </div>

      {/* ── 4. Compatibility checks ── */}
      <div className="mt-3" id="ai-model-compat-checks">
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">{_alloS2T("model_diag.compat_header", "Compatibility checks")}</p>
          <button
            type="button"
            onClick={runCompatChecks}
            disabled={compatRunning}
            className="text-xs font-bold uppercase tracking-wider bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded hover:bg-indigo-200 disabled:opacity-50 active:scale-95"
          >
            {compatRunning ? _alloS2T("model_diag.compat_running", "⏳ Running...") : _alloS2T("model_diag.compat_run", "▶ Run checks")}
          </button>
        </div>
        <p className="text-xs text-slate-600 mb-1.5">{_alloS2T("model_diag.compat_intro", "Sends about nine short test requests to see whether this connection honours the thinking level, which model names it accepts, and whether newer voice models work. It uses fixed test text only (no lesson or student content) and counts toward your quota.")}</p>
        <label className="block text-xs text-slate-700 mb-1.5" htmlFor="ai-model-compat-extra">
          {_alloS2T("model_diag.compat_extra_label", "Other model names to test (optional, separated by commas)")}
          <input
            id="ai-model-compat-extra"
            type="text"
            value={compatExtra}
            onChange={(e) => setCompatExtra(e.target.value)}
            disabled={compatRunning}
            autoComplete="off"
            spellCheck={false}
            className="mt-0.5 w-full p-1 text-xs border border-slate-300 rounded bg-white font-mono text-slate-700"
          />
        </label>
        <p role="status" aria-live="polite" className={'text-xs font-medium ' + (compatRunning || !compatVerdict ? 'text-slate-700' : (compatVerdict.tone === 'good' ? 'text-green-700' : (compatVerdict.tone === 'bad' ? 'text-red-700' : 'text-amber-800')))}>
          {compatRunning
            ? _alloS2T("model_diag.compat_progress", "Running check {current} of {total}...", { current: compatRows.length + 1, total: compatTotal || '…' })
            : (compatVerdict ? compatVerdict.text : '')}
        </p>
        {compatError && (
          <div className="bg-red-50 p-2 rounded-lg border border-red-100 mt-1.5">
            <p className="text-xs text-red-700 font-medium">⚠ {compatError}</p>
          </div>
        )}
        {compatRows.length > 0 && (
          <div className="bg-slate-50 rounded-lg border border-slate-100 overflow-x-auto mt-1.5">
            <table className="text-xs w-full">
              <caption className="sr-only">{_alloS2T("model_diag.compat_caption", "Compatibility check results")}</caption>
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th scope="col" className="text-start p-1.5 font-bold">{_alloS2T("model_diag.compat_col_check", "Check")}</th>
                  <th scope="col" className="text-start p-1.5 font-bold">{_alloS2T("model_diag.compat_col_asked", "Model asked for")}</th>
                  <th scope="col" className="text-start p-1.5 font-bold">{_alloS2T("model_diag.compat_col_http", "HTTP")}</th>
                  <th scope="col" className="text-start p-1.5 font-bold">{t('model_diag.col_served') || 'Served by Google'}</th>
                  <th scope="col" className="text-end p-1.5 font-bold">{_alloS2T("model_diag.compat_col_thinking", "Thinking tokens")}</th>
                  <th scope="col" className="text-end p-1.5 font-bold">{_alloS2T("model_diag.compat_col_time", "Time")}</th>
                  <th scope="col" className="text-start p-1.5 font-bold">{_alloS2T("model_diag.compat_col_result", "Result")}</th>
                </tr>
              </thead>
              <tbody>
                {compatRows.map((row, i) => (
                  <tr key={i} className="border-t border-slate-200 align-top">
                    <td className="p-1.5 text-slate-700 whitespace-nowrap">{compatCheckLabel(row)}</td>
                    <td className="p-1.5 font-mono text-slate-700">{row.model}</td>
                    <td className={'p-1.5 font-bold ' + (row.status === 200 ? 'text-green-700' : (row.status == null ? 'text-slate-600' : 'text-red-700'))}>{row.status == null ? '—' : row.status}</td>
                    <td className="p-1.5 font-mono text-slate-700">{row.served || '—'}</td>
                    <td className="p-1.5 text-end text-slate-700">{row.thoughtTokens == null ? '—' : row.thoughtTokens.toLocaleString()}</td>
                    <td className="p-1.5 text-end text-slate-600 whitespace-nowrap">{compatSeconds(row.ms)}</td>
                    <td className="p-1.5 text-slate-700">{compatNote(row)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {compatRows.length > 0 && !compatRunning && (
          <label className="block text-xs text-slate-700 mt-1.5" htmlFor="ai-model-compat-text">
            {_alloS2T("model_diag.compat_text_label", "Results as text, for copying")}
            <textarea
              id="ai-model-compat-text"
              readOnly
              rows={Math.min(8, compatRows.length + 1)}
              value={(compatVerdict ? compatVerdict.text + '\n' : '') + compatAsText}
              onFocus={(e) => { try { e.target.select(); } catch (_) {} }}
              className="mt-0.5 w-full p-1 text-xs border border-slate-300 rounded bg-white font-mono text-slate-700"
            />
          </label>
        )}
      </div>
    </div>
  );
}

// ── AIBackendModal (AI Backend Modal) — gate: showAIBackendModal && !_isCanvasEnv ──
// Outer gate stays hookless (the registered export and its early return are
// the long-standing contract); the body below mounts only while the modal is
// open, so hooks are legal there and hook order is stable for its lifetime.
function AIBackendModal(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  if (!(props.showAIBackendModal && !props._isCanvasEnv)) return null;
  return <AIBackendModalBody {...props} />;
}
function AIBackendModalBody(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  React.useEffect(() => { _ensureMiscModalsA11yCss(); }, []);
  const {
    _isCanvasEnv, ai,
    setShowAIBackendModal, showAIBackendModal, t,
    GEMINI_MODELS
  } = props;
  const launchPadActive = typeof document !== 'undefined'
    && !!document.body
    && document.body.classList.contains('alloflow-launchpad-active');
  const aiBackendOverlayZ = launchPadActive ? 2147483002 : (props.showStemLab ? 10490 : undefined);
  const aiBackendDialogRef = React.useRef(null);
  const aiBackendBackdropDownRef = React.useRef(null);
  const aiBackendTrapRef = React.useRef(null);
  React.useEffect(() => {
    const dialog = aiBackendDialogRef.current;
    if (!dialog) return undefined;
    const previouslyFocused = document.activeElement;
    const isolatedSiblings = [];
    let branch = dialog.parentElement || dialog;
    while (branch && branch.parentElement && branch !== document.body) {
      const parent = branch.parentElement;
      Array.from(parent.children).forEach((sibling) => {
        if (sibling === branch || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region]'))) return;
        isolatedSiblings.push({
          el: sibling,
          hadInert: sibling.hasAttribute('inert'),
          prevAriaHidden: sibling.getAttribute('aria-hidden'),
        });
        sibling.inert = true;
        sibling.setAttribute('inert', '');
        sibling.setAttribute('aria-hidden', 'true');
      });
      branch = parent;
    }
    const alloScrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
    const alloScrollLocked = !!document.body;
    if (alloScrollLocked && ++alloScrollLock.count === 1) {
      alloScrollLock.prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = { root: dialog };
    aiBackendTrapRef.current = trap;
    trapStack.push(trap);
    try { dialog.focus({ preventScroll: true }); }
    catch (_) { try { dialog.focus(); } catch (_) {} }
    return () => {
      if (alloScrollLocked) {
        alloScrollLock.count = Math.max(0, alloScrollLock.count - 1);
        if (alloScrollLock.count === 0 && document.body) document.body.style.overflow = alloScrollLock.prev;
      }
      isolatedSiblings.forEach(({ el, hadInert, prevAriaHidden }) => {
        if (!el || !el.isConnected) return;
        if (!hadInert) { el.inert = false; el.removeAttribute('inert'); }
        if (prevAriaHidden === null) el.removeAttribute('aria-hidden');
        else if (prevAriaHidden !== 'true') el.setAttribute('aria-hidden', prevAriaHidden);
      });
      const wasTop = trapStack[trapStack.length - 1] === trap;
      const idx = trapStack.indexOf(trap);
      if (idx !== -1) trapStack.splice(idx, 1);
      if (aiBackendTrapRef.current === trap) aiBackendTrapRef.current = null;
      if (wasTop && previouslyFocused && previouslyFocused !== document.body && previouslyFocused.isConnected && typeof previouslyFocused.focus === 'function') {
        try { previouslyFocused.focus({ preventScroll: true }); }
        catch (_) { try { previouslyFocused.focus(); } catch (_) {} }
      }
    };
  }, []);
  const [confirmForgetKey, setConfirmForgetKey] = React.useState(false);
  const [confirmForgetCloudKey, setConfirmForgetCloudKey] = React.useState(false);
  const handleAIBackendDialogKeyDown = (event) => {
    if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
    const trapStack = window.__alloFocusTrapStack;
    if (Array.isArray(trapStack) && trapStack.length > 0 && aiBackendTrapRef.current && trapStack[trapStack.length - 1] !== aiBackendTrapRef.current) return;
    if (event.key === 'Escape' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
      try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
      const openDetails = event.target && typeof event.target.closest === 'function' ? event.target.closest('details[open]') : null;
      if (openDetails && aiBackendDialogRef.current && aiBackendDialogRef.current.contains(openDetails)) {
        event.preventDefault();
        event.stopPropagation();
        openDetails.open = false;
        const sum = openDetails.querySelector(':scope > summary');
        if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      setShowAIBackendModal(false);
      return;
    }
    if (event.key !== 'Tab') return;
    const dialog = aiBackendDialogRef.current;
    if (!dialog) return;
    const focusable = Array.from(dialog.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
    )).filter((element) => {
      if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      let node = element;
      while (node && node !== dialog) {
        const style = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(node) : null;
        if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
        node = node.parentElement;
      }
      return true;
    });
    if (!focusable.length) {
      event.preventDefault();
      dialog.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === dialog || !dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || active === dialog || !dialog.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  };
  const isStudentAiSetup = Boolean(typeof window !== 'undefined' && window.__alloStudentAiSetupAllowed && window.__alloQrStudentMode);
  const isStudentModeBlocked = Boolean(typeof window !== 'undefined' && (
    (window.__alloQrStudentMode === true && !window.__alloStudentAiSetupAllowed)
    || (window.__alloStudentAiDisabled === true && !isStudentAiSetup)
  ));
  const diagnosticsBlocked = Boolean(typeof window !== 'undefined' && (
    window.__alloOfflineOnly === true
    || window.__alloAiSecretsLocked === true
    || window.__alloQrStudentMode === true
    || window.__alloStudentAiDisabled === true
  ));
  const requestedSettingsSection = (() => {
    try { return String(window.__alloAISettingsRequestedSection || ''); }
    catch (_) { return ''; }
  })();
  // ── Guided setup state ("hand-hold unless they ask for advanced", 2026-08) ──
  // The guided default shows three choice cards and only the fields that
  // choice needs; the full legacy surface lives behind the Advanced
  // disclosure. Students always get the legacy (trimmed) layout — their flow
  // is already minimal and carries its own consent copy.
  const [guidedView, setGuidedView] = React.useState('choose');
  const [advancedOpen, setAdvancedOpen] = React.useState(isStudentAiSetup || requestedSettingsSection === 'gemini-audio');
  const [configRevision, setConfigRevision] = React.useState(0);
  const [keyLockCode, setKeyLockCode] = React.useState('');
  const [keyLockMessage, setKeyLockMessage] = React.useState('');
  const [keyLockBusy, setKeyLockBusy] = React.useState(false);
  const [, setKeyLockTick] = React.useState(0);
  const [guidedReady, setGuidedReady] = React.useState(false);
  const guidedHeadingRef = React.useRef(null);
  const prevGuidedViewRef = React.useRef('choose');
  // Fetched on mount, not on click: window.open must run inside the click's user
  // gesture or popup blockers eat it, so the URL has to be known beforehand.
  const [canvasShareUrl, setCanvasShareUrl] = React.useState(CANVAS_FALLBACK_URL);
  React.useEffect(() => {
    let alive = true;
    if (typeof fetch !== 'function' || (typeof window !== 'undefined' && window.__alloOfflineOnly === true)) return undefined;
    fetch(CANVAS_RELEASE_JSON_URL + '?t=' + Date.now(), { cache: 'no-store' })
      .then((res) => (res && res.ok ? res.json() : null))
      .then((release) => {
        const url = release && typeof release.canvas_url === 'string' ? release.canvas_url.trim() : '';
        if (alive && CANVAS_SHARE_URL_RE.test(url)) setCanvasShareUrl(url);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  React.useEffect(() => {
    // Focus the step heading only on real view TRANSITIONS — never on plain
    // re-renders (that pattern caused the remediation focus war, fixed
    // 2026-08-10; do not regress it).
    if (prevGuidedViewRef.current === guidedView) return;
    prevGuidedViewRef.current = guidedView;
    try { if (guidedHeadingRef.current && guidedHeadingRef.current.isConnected) guidedHeadingRef.current.focus(); } catch (_) {}
  }, [guidedView]);
  const configStorage = (() => {
    try {
      if (typeof window === 'undefined') return null;
      return isStudentAiSetup ? window.sessionStorage : window.localStorage;
    } catch (_) {
      return null;
    }
  })();
  const configStorageKey = isStudentAiSetup ? 'alloflow_qr_student_ai_config' : 'alloflow_ai_config';
  const aiBackendDefaults = Object.assign(Object.create(null), {
    gemini: '',
    'alloflow-local': 'http://localhost:32173',
    lmstudio: 'http://localhost:1234',
    localai: 'http://localhost:8080',
    ollama: 'http://localhost:11434',
    openai: 'https://api.openai.com',
    claude: 'https://api.anthropic.com',
    'onnx-npu': 'http://localhost:11435',
    custom: 'http://localhost:8080'
  });
  const aiBackendDefaultUrl = (b) => (_vmHasOwn.call(aiBackendDefaults, b) ? aiBackendDefaults[b] : '');
  const aiCredentialDestination = (config) => {
    try {
      const backend = String(config.backend || 'gemini');
      const url = new URL(config.baseUrl || aiBackendDefaults[backend] || (backend === 'gemini' ? 'https://generativelanguage.googleapis.com' : ''));
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return '';
      return backend + '|' + url.origin;
    } catch (_) { return ''; }
  };
  const geminiCredentialDestination = 'gemini|https://generativelanguage.googleapis.com';
  const keyLockApi = () => (!isStudentAiSetup && window.AlloModules && window.AlloModules.DeviceAccessCode) || null;
  const keyLockStatus = () => {
    const api = keyLockApi();
    return api && typeof api.aiKeyStatus === 'function' ? api.aiKeyStatus() : null;
  };
  const keyLockFailureText = (result) => {
    if (result && (result.reason === 'backoff' || result.retryAfterMs > 0)) return t('ai_backend.key_lock_wait') || 'Too many incorrect attempts. Please wait briefly before trying again.';
    if (result && result.reason === 'undecryptable') return t('ai_backend.key_lock_undecryptable') || 'That code is correct, but this saved key cannot be opened with it. Remove the saved key and enter it again.';
    return t('ai_backend.key_lock_incorrect') || 'That access code is not correct.';
  };
  const runKeyLock = async (action, successText) => {
    const api = keyLockApi();
    if (!api || keyLockBusy) return;
    const code = keyLockCode;
    setKeyLockCode('');
    setKeyLockBusy(true);
    setKeyLockMessage('');
    try {
      const result = await action(api, code);
      setKeyLockMessage(result && result.ok ? successText : keyLockFailureText(result));
      if (result && result.ok) setConfigRevision((revision) => revision + 1);
    } catch (error) {
      setKeyLockMessage(error && error.code === 'allo/access-code-too-short'
        ? (t('ai_backend.key_lock_too_short') || 'Use at least 6 characters.')
        : (t('ai_backend.key_lock_failed') || 'The key could not be locked on this device.'));
    } finally {
      setKeyLockBusy(false);
      setKeyLockTick((tick) => tick + 1);
    }
  };
  const readAIBackendConfig = () => {
    try {
      // A teacher's key is unlocked into this tab, not stored in the config.
      const hostRead = !isStudentAiSetup && typeof window !== 'undefined' ? window.__alloReadStoredAiConfig : null;
      const raw = typeof hostRead === 'function' ? hostRead() : (configStorage ? _vmSafeJsonParse(configStorage.getItem(configStorageKey) || '{}', {}) : {});
      const config = raw || {};
      if (!config || typeof config !== 'object' || Array.isArray(config)) return {};
      if (config.apiKeyDestination && config.apiKeyDestination !== aiCredentialDestination(config)) return { ...config, apiKey: '' };
      return config;
    }
    catch { return {}; }
  };
  const updateAIBackendRoute = (current, changes) => {
    const updated = { ...current, ...changes };
    const previousDestination = aiCredentialDestination(current);
    const destination = aiCredentialDestination(updated);
    if (previousDestination === geminiCredentialDestination && current.apiKey && !updated.geminiApiKey) updated.geminiApiKey = current.apiKey;
    if (!destination || destination !== previousDestination) {
      updated.apiKey = destination === geminiCredentialDestination ? (updated.geminiApiKey || '') : '';
    }
    if (destination === geminiCredentialDestination && updated.geminiApiKey) updated.apiKey = updated.geminiApiKey;
    updated.apiKeyDestination = destination;
    return updated;
  };
  React.useEffect(() => {
    if (requestedSettingsSection !== 'gemini-audio') return undefined;
    const timer = setTimeout(() => {
      const cfg = readAIBackendConfig();
      const targetId = isStudentAiSetup && String(cfg.backend || 'gemini') !== 'gemini'
        ? 'ai-backend-provider'
        : (String(cfg.backend || 'gemini') === 'gemini'
          ? 'ai-backend-apikey'
          : 'ai-backend-gemini-services-key');
      const target = document.getElementById(targetId);
      try { if (target && target.focus) target.focus({ preventScroll: true }); } catch (_) {}
      try { if (target && target.scrollIntoView) target.scrollIntoView({ block: 'center' }); } catch (_) {}
      try { delete window.__alloAISettingsRequestedSection; } catch (_) {}
    }, 0);
    return () => clearTimeout(timer);
  }, []);
  const fingerprintAIBackendConfig = (config) => {
    try {
      return typeof window.__alloStudentAiConfigFingerprint === 'function'
        ? window.__alloStudentAiConfigFingerprint(config)
        : '';
    } catch (_) {
      return '';
    }
  };
  const writeAIBackendConfig = (config, options = {}) => {
    try {
      const next = { ...(config || {}) };
      next.apiKeyDestination = aiCredentialDestination(next);
      if (!next.apiKeyDestination) next.apiKey = '';
      if (options.preserveValidation !== true) delete next.validation;
      const keyLock = keyLockApi();
      configStorage.setItem(configStorageKey, JSON.stringify(keyLock && typeof keyLock.splitAiSecretsForSave === 'function' ? keyLock.splitAiSecretsForSave(next) : next));
      if (keyLock) setKeyLockTick((tick) => tick + 1);
      if (isStudentAiSetup) window.dispatchEvent(new CustomEvent('alloflow:student-ai-config-changed'));
      // W7: capability-gated UI (STEM "AI extras" pill, disabled generate
      // surfaces) re-derives on this. Same-tab only; other tabs get 'storage'.
      try { window.dispatchEvent(new CustomEvent('alloflow:ai-config-changed')); } catch (_) {}
    }
    catch (_) {}
  };
  const clearAIBackendConfig = () => {
    try {
      if (isStudentAiSetup && typeof window.__alloDisconnectStudentAi === 'function') {
        window.__alloDisconnectStudentAi();
      } else {
        configStorage.removeItem(configStorageKey);
        const keyLock = keyLockApi();
        if (keyLock && typeof keyLock.forgetAiKey === 'function') keyLock.forgetAiKey();
        if (isStudentAiSetup) window.dispatchEvent(new CustomEvent('alloflow:student-ai-config-changed'));
      }
      setKeyLockTick((tick) => tick + 1);
      try { window.dispatchEvent(new CustomEvent('alloflow:ai-config-changed')); } catch (_) {}
    } catch (_) {}
  };
  const populateModelSelect = (select, emptyLabel, models, selectedValue = '') => {
    if (!select) return;
    select.innerHTML = '';
    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.textContent = emptyLabel;
    select.appendChild(emptyOption);
    (models || []).forEach((model) => {
      const option = document.createElement('option');
      option.value = model.id;
      option.textContent = model.id;
      select.appendChild(option);
    });
    select.value = selectedValue || '';
  };
  // ─── Built-in Engine strip (desktop) ───────────────────────────────────
  // This modal is hookless by design (early return above), so the strip uses
  // the file's DOM idiom. On desktop the app is served BY the runtime, so the
  // engine API is same-origin; elsewhere the strip explains where to get it.
  const stopEngineStripPoll = () => {
    if (typeof window !== 'undefined' && window.__alloEngineStripPoll) { clearInterval(window.__alloEngineStripPoll); window.__alloEngineStripPoll = null; }
  };
  React.useEffect(() => () => stopEngineStripPoll(), []);
  const startEngineStripPoll = () => {
    if (typeof window === 'undefined' || window.__alloEngineStripPoll) return;
    window.__alloEngineStripPoll = setInterval(() => {
      if (typeof document === 'undefined' || !document.getElementById('ai-backend-engine-strip')) { stopEngineStripPoll(); return; }
      refreshEngineStrip();
    }, 2000);
  };
  // ── SD-Turbo strip (2026-07-06): proactive, honest control for local image
  // generation. Before this, SD-Turbo was invisible — only a reactive offer
  // modal after a failed keyless image attempt, gated on navigator.gpu (which
  // EXISTS even when requestAdapter() is null, e.g. Electron without the
  // enable switch). Same hookless DOM idiom as the engine strip: the modal
  // early-returns before hooks, so no useState/useEffect allowed here. ──
  const refreshSdTurboStrip = async () => {
    const strip = document.getElementById('ai-backend-sdturbo-strip');
    if (!strip) return;
    let text = strip.querySelector('[data-sd-strip-text]');
    let btn = strip.querySelector('[data-sd-strip-btn]');
    if (!text) {
      text = document.createElement('span');
      text.setAttribute('data-sd-strip-text', '1');
      strip.appendChild(text);
      btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-sd-strip-btn', '1');
      btn.className = 'ms-2 px-2.5 py-1 rounded-lg bg-violet-600 text-white text-xs font-bold hover:bg-violet-700';
      btn.hidden = true;
      strip.appendChild(btn);
    }
    const TITLE = (t('ai_backend.sd_title') || 'Local images (SD-Turbo)') + ': ';
    const setLine = (line, cls) => {
      const full = TITLE + line;
      if (text.textContent !== full) text.textContent = full;
      if (strip.className !== cls) strip.className = cls;
    };
    const SD_SLATE = 'text-xs font-bold mt-2 text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200';
    const SD_GREEN = 'text-xs font-bold mt-2 text-green-800 bg-green-50 p-2.5 rounded-xl border border-green-100';
    const SD_AMBER = 'text-xs font-bold mt-2 text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-100';
    strip.style.display = '';
    if (window._sdTurbo?.ready) {
      setLine(t('ai_backend.sd_ready') || 'Ready. Images generate on this computer when cloud image AI is unavailable.', SD_GREEN);
      btn.hidden = true;
      return;
    }
    let adapterOk = false;
    try {
      adapterOk = window.__alloWebGpuAdapterCheck
        ? await window.__alloWebGpuAdapterCheck()
        : !!(typeof navigator !== 'undefined' && navigator.gpu && await navigator.gpu.requestAdapter());
    } catch (_) { adapterOk = false; }
    if (!adapterOk) {
      setLine(t('ai_backend.sd_no_gpu') || 'Not available on this computer (no WebGPU graphics adapter). Cloud image AI needs Gemini Canvas or a billing-enabled key; the free API tier does not generate images.', SD_SLATE);
      btn.hidden = true;
      return;
    }
    const DOWNLOADING = t('ai_backend.sd_downloading') || 'Downloading the model... about 2GB, one time only.';
    if (window.__sdTurboDownloading) { setLine(DOWNLOADING, SD_AMBER); btn.hidden = true; return; }
    setLine(t('ai_backend.sd_available') || 'Available. Downloads a ~2GB model once, then images generate on this computer at no cost.', SD_SLATE);
    btn.textContent = t('ai_backend.sd_download_btn') || 'Download & enable';
    btn.hidden = false;
    btn.disabled = false;
    btn.onclick = async () => {
      btn.disabled = true;
      btn.hidden = true;
      window.__sdTurboDownloading = true;
      setLine(DOWNLOADING + ' 0%', SD_AMBER);
      try {
        const ok = await (window.__loadSdTurbo ? window.__loadSdTurbo((p) => {
          const pct = p && p.pct != null ? Math.round(p.pct * 100) + '%' : '';
          setLine(DOWNLOADING + ' ' + pct, SD_AMBER);
        }) : Promise.resolve(false));
        window.__sdTurboDownloading = false;
        if (ok) {
          setLine(t('ai_backend.sd_ready') || 'Ready. Images generate on this computer when cloud image AI is unavailable.', SD_GREEN);
        } else {
          setLine(t('ai_backend.sd_failed') || 'Download failed. Check the connection and try again.', SD_AMBER);
          btn.hidden = false;
          btn.disabled = false;
        }
      } catch (e) {
        window.__sdTurboDownloading = false;
        setLine((t('ai_backend.sd_failed') || 'Download failed. Check the connection and try again.') + (e && e.message ? ' (' + e.message + ')' : ''), SD_AMBER);
        btn.hidden = false;
        btn.disabled = false;
      }
    };
  };
  const refreshEngineStrip = async () => {
    const strip = document.getElementById('ai-backend-engine-strip');
    if (!strip) return;
    let backend = readAIBackendConfig().backend || 'gemini';
    const providerSelect = document.getElementById('ai-backend-provider');
    if (providerSelect && providerSelect.value) backend = providerSelect.value;
    if (backend !== 'alloflow-local') { strip.style.display = 'none'; stopEngineStripPoll(); return; }
    strip.style.display = '';
    // Persistent children: this is an aria-live region, so we only touch
    // textContent when the message actually changes — and the Start button is
    // created ONCE (rebuilding it every poll destroyed the element mid-click
    // and re-announced unchanged status to screen readers every 2 seconds).
    let stripText = strip.querySelector('[data-engine-strip-text]');
    let startBtn = strip.querySelector('[data-engine-strip-start]');
    if (!stripText) {
      stripText = document.createElement('span');
      stripText.setAttribute('data-engine-strip-text', '1');
      strip.appendChild(stripText);
      startBtn = document.createElement('button');
      startBtn.type = 'button';
      startBtn.setAttribute('data-engine-strip-start', '1');
      startBtn.textContent = t('ai_backend.engine_start_btn') || 'Start engine';
      startBtn.className = 'ms-2 px-2.5 py-1 rounded-lg bg-violet-600 text-white text-xs font-bold hover:bg-violet-700';
      startBtn.onclick = async () => {
        startBtn.disabled = true;
        // /api/engine/start persists localEngine.enabled=true itself — the
        // endpoint is the single writer of the autostart choice.
        try { await fetch('/api/engine/start', { method: 'POST' }); } catch (_) {}
        startEngineStripPoll();
      };
      strip.appendChild(startBtn);
    }
    const setLine = (line, cls) => {
      if (stripText.textContent !== line) stripText.textContent = line;
      if (strip.className !== cls) strip.className = cls;
    };
    const AMBER = 'text-xs font-bold mt-2 text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-100';
    if (!(typeof window !== 'undefined' && window._isDesktopBundledApp)) {
      setLine(t('ai_backend.engine_desktop_only') || 'The Built-in Engine runs inside AlloFlow Desktop. Install the desktop app to use local AI on this computer — no account or key needed.',
        'text-xs font-bold mt-2 text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200');
      startBtn.hidden = true;
      stopEngineStripPoll();
      return;
    }
    try {
      const engineStatus = await fetch('/api/engine/status').then((response) => response.json());
      if (engineStatus.running) {
        // Tell the truth about CONNECTION, not just process state: the bridge
        // stamps window.__alloActiveAIBackend when this app's callGemini is
        // actually routed to the local engine. Before this, the strip said
        // "Reload the app to start using it" forever — even when the app WAS
        // using it — which read as a failure during field testing.
        const _bridgeActive = typeof window !== 'undefined' && window.__alloActiveAIBackend && window.__alloActiveAIBackend.backend === 'alloflow-local';
        const _tail = _bridgeActive
          ? (t('ai_backend.engine_connected') || 'Connected — this app is using it right now.')
          : (t('ai_backend.engine_reload_note') || 'Reload the app to start using it.');
        setLine('✓ ' + (t('ai_backend.engine_running') || 'Engine running') + (engineStatus.model && engineStatus.model.name ? ' — ' + engineStatus.model.name : '') + '. ' + _tail,
          'text-xs font-bold mt-2 text-green-800 bg-green-50 p-2.5 rounded-xl border border-green-100');
        startBtn.hidden = true;
        stopEngineStripPoll();
        return;
      }
      let line = t('ai_backend.engine_stopped') || 'Engine is not running.';
      const dlTotal = Number(engineStatus.download && engineStatus.download.totalBytes);
      const dlRecv = Number(engineStatus.download && engineStatus.download.receivedBytes) || 0;
      const hasDownload = Number.isFinite(dlTotal) && dlTotal > 0;
      const busy = hasDownload || engineStatus.phase === 'starting' || engineStatus.phase === 'downloading-binary' || engineStatus.phase === 'downloading-model';
      if (hasDownload) {
        const dlPct = Math.max(0, Math.min(100, Math.round((dlRecv / dlTotal) * 100)));
        line = (t('ai_backend.engine_downloading') || 'Downloading') + ' ' + String(engineStatus.download.file || '') + ' — ' + dlPct + '%';
      } else if (engineStatus.phase === 'starting') {
        line = t('ai_backend.engine_starting') || 'Starting the engine…';
      } else if (engineStatus.lastError) {
        line = engineStatus.lastError;
      }
      if (engineStatus.model && !engineStatus.model.present && !busy) {
        line += ' ' + (t('ai_backend.engine_first_run') || '(first start downloads the AI model — about 2 GB, one time)');
      }
      setLine(line, AMBER);
      startBtn.hidden = busy;
      if (!busy) startBtn.disabled = false;
      if (busy) startEngineStripPoll(); else stopEngineStripPoll();
    } catch (_) {
      setLine(t('ai_backend.engine_unreachable') || 'Could not reach the desktop runtime from this page.', AMBER);
      startBtn.hidden = true;
      stopEngineStripPoll();
    }
  };
  const createAIProviderFromSettings = (configOverride = null) => {
    const cfg = configOverride || readAIBackendConfig();
    const backend = cfg.backend || 'gemini';
    const Provider = (typeof window !== 'undefined' && window.AIProvider) || (ai && ai.constructor);
    if (!Provider) return ai;
    const canInheritActiveProvider = !isStudentAiSetup && ai && aiCredentialDestination(cfg)
      && aiCredentialDestination(cfg) === aiCredentialDestination({ backend: ai.backend || 'gemini', baseUrl: ai.baseUrl || '' });
    const inheritedApiKey = canInheritActiveProvider ? (ai && ai.apiKey) : '';
    const inheritedModels = canInheritActiveProvider ? (ai && ai.models) : {};
    return new Provider({
      backend,
      apiKey: cfg.apiKey ?? inheritedApiKey ?? '',
      baseUrl: cfg.baseUrl || aiBackendDefaultUrl(backend) || '',
      models: cfg.models || inheritedModels || {},
      ttsProvider: cfg.ttsProvider || 'auto',
      imageProvider: cfg.imageProvider || 'auto',
      ...(cfg.localModelProfile ? { localModelProfile: cfg.localModelProfile } : {}),
      isCanvasEnv: false
    });
  };
  // ─── Guided setup helpers ────────────────────────────────────────────────
  // One backend-switch path shared by the guided cards AND the Advanced
  // provider select (factored from the old select onChange so the two can
  // never drift). Guided path suppresses the "Preset applied…" status line in
  // favor of the step copy.
  const applyBackendChoice = (backend, { showStatus = false } = {}) => {
    const current = readAIBackendConfig();
    const updated = updateAIBackendRoute(current, { backend, baseUrl: aiBackendDefaultUrl(backend) || '' });
    if (backend !== current.backend) {
      delete updated.models;
      delete updated.localModelProfile;
    }
    writeAIBackendConfig(updated);
    const urlEl = document.getElementById('ai-backend-url');
    if (urlEl) urlEl.value = updated.baseUrl || '';
    populateModelSelect(document.getElementById('ai-backend-model-default'), t('ai_backend.auto_server_default') || 'Auto (server default)', [], '');
    populateModelSelect(document.getElementById('ai-backend-model-fallback'), t('ai_backend.same_as_default') || 'Same as default', [], '');
    populateModelSelect(document.getElementById('ai-backend-model-vision'), t('ai_backend.auto_vision_model') || 'Auto (match default / moondream for Ollama)', [], '');
    if (showStatus) {
      const status = document.getElementById('ai-backend-status');
      if (status) { status.textContent = t('ai_backend.preset_applied') || 'Preset applied. Test connection to discover models, then reload to apply.'; status.className = 'text-xs font-bold mt-2 text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-100'; }
    }
    setConfigRevision((revision) => revision + 1);
    setTimeout(refreshEngineStrip, 0);
  };
  const GUIDED_BACKEND_LABELS = {
    gemini: _alloS2T("misc_modals.ui.google_gemini", "Google Gemini"), 'alloflow-local': t('ai_backend.guided_backend_private_label') || 'the built-in private AI',
    lmstudio: _alloS2T("misc_modals.ui.lm_studio", "LM Studio"), ollama: 'Ollama', localai: 'LocalAI', custom: t('ai_backend.guided_backend_custom_label') || 'your custom endpoint'
  };
  const GUIDED_CONNECT_APPS = [
    { id: 'lmstudio', title: _alloS2T("misc_modals.ui.lm_studio", "LM Studio"), body: t('ai_backend.guided_connect_lmstudio_body') || 'Desktop app with a friendly model browser.', keyProps: { 'data-help-key': 'ai_backend_guided_connect_lmstudio' }, link: 'https://lmstudio.ai', steps: [t('ai_backend.guided_connect_lmstudio_step1') || 'Install LM Studio from lmstudio.ai (free).', t('ai_backend.guided_connect_lmstudio_step2') || 'Use its search to download a model — "Qwen 2.5 7B Instruct" is a good start.', t('ai_backend.guided_connect_lmstudio_step3') || 'Open the Developer / Local Server tab, turn on Enable CORS (for browser use), and press Start.', t('ai_backend.guided_connect_lmstudio_step4') || 'Press Test Connection below.'] },
    { id: 'ollama', title: 'Ollama', body: t('ai_backend.guided_connect_ollama_body') || 'Lightweight command-line runner.', keyProps: { 'data-help-key': 'ai_backend_guided_connect_ollama' }, link: 'https://ollama.com', steps: [t('ai_backend.guided_connect_ollama_step1') || 'Install Ollama from ollama.com (free).', t('ai_backend.guided_connect_ollama_step2') || 'In a terminal, run: ollama run llama3.2 (or ollama pull qwen2.5)', t('ai_backend.guided_connect_ollama_step3') || 'Leave it running. If using AlloFlow in a web browser, set OLLAMA_ORIGINS=* and restart Ollama so the browser can connect.', t('ai_backend.guided_connect_ollama_step4') || 'Press Test Connection below.'] },
    { id: 'localai', title: 'LocalAI', body: t('ai_backend.guided_connect_localai_body') || 'Self-hosted server (advanced).', keyProps: { 'data-help-key': 'ai_backend_guided_connect_localai' }, link: 'https://localai.io', steps: [t('ai_backend.guided_connect_localai_step1') || 'Follow the LocalAI install guide at localai.io.', t('ai_backend.guided_connect_localai_step2') || 'Start the server with at least one text model.', t('ai_backend.guided_connect_localai_step3') || 'Press Test Connection below.'] },
    { id: 'custom', title: t('ai_backend.guided_connect_custom_title') || 'Custom endpoint', body: t('ai_backend.guided_connect_custom_body') || 'Any OpenAI-compatible server.', keyProps: { 'data-help-key': 'ai_backend_guided_connect_custom' }, link: '', steps: [t('ai_backend.guided_connect_custom_step1') || 'Enter your server address below.', t('ai_backend.guided_connect_custom_step2') || 'Add an API key only if your server requires one.', t('ai_backend.guided_connect_custom_step3') || 'Press Test Connection below.'] },
  ];
  // Canonical fields, rendered by exactly one layout at a time (guided step or
  // Advanced) — same ids, same help keys, same config writes, so external
  // lookups and the help overlay keep working and values survive layout moves
  // (every keystroke persists; defaultValue re-reads config on remount).
  const forgetGeminiCloudServicesKey = () => {
    const current = readAIBackendConfig();
    const geminiIsPrimary = aiCredentialDestination(current) === geminiCredentialDestination;
    const next = { ...current };
    delete next.geminiApiKey;
    // Gemini's primary credential is mirrored in apiKey for the legacy text
    // path. A local/other primary provider owns apiKey, so never erase it when
    // forgetting only the independent Gemini cloud-services credential.
    if (geminiIsPrimary) delete next.apiKey;
    writeAIBackendConfig(next, { preserveValidation: !geminiIsPrimary });
    setConfigRevision((revision) => revision + 1);
    const status = document.getElementById('ai-backend-status');
    if (status) {
      status.textContent = _alloS2T("misc_modals.ui.gemini_cloud_services_key_forgotten_on", "Gemini cloud-services key forgotten on this device.");
      status.className = 'text-xs font-bold mt-2 text-emerald-800 bg-emerald-50 p-2.5 rounded-xl border border-emerald-100';
    }
  };
  const renderUrlField = () => (
    <div>
        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">{t('ai_backend.server_url_label') || 'Server URL'}</label>
        <input
            data-help-key="ai_backend_custom_url_input"
            id="ai-backend-url" aria-label={t('ai_backend.server_url_aria') || 'Custom AI backend URL'}
            type="text"
            placeholder="http://localhost:8080"
            defaultValue={readAIBackendConfig().baseUrl || ''}
            onChange={(e) => {
                const current = readAIBackendConfig();
                const updated = updateAIBackendRoute(current, { baseUrl: e.target.value });
                writeAIBackendConfig(updated);
                if (updated.apiKey !== current.apiKey) setConfigRevision((revision) => revision + 1);
            }}
            className="w-full p-2.5 border-2 border-slate-200 rounded-xl focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20 outline-none text-sm font-medium text-slate-700"
        />
    </div>
  );
  // Rules differ by provider, so only Gemini's specifics are stated as fact; the
  // host never uses this key in student mode whichever provider it belongs to.
  const keyConfig = readAIBackendConfig();
  const usesGeminiKey = (keyConfig.backend || 'gemini') === 'gemini';
  const usesGeminiImages = keyConfig.imageProvider === 'imagen'
    || (usesGeminiKey && (keyConfig.imageProvider || 'auto') === 'auto');
  const renderGeminiKeyTerms = () => (
    <div id="ai-backend-gemini-terms" className="mb-2 text-xs leading-relaxed text-slate-800">
        <p>{_alloS2T("ai_backend.key_terms_review", "Google requires API users to be 18 or older and restricts use in apps that people under 18 are likely to access.")}</p>
        <p className="mt-1">{_alloS2T("ai_backend.key_terms_education", "Google AI Studio is an additional service outside the Google Workspace for Education data processing agreement (DPA). Its keys use separate Gemini Developer API terms. On the unpaid US tier, people may review prompts and responses. Google may use them to improve models. Never send identifying student information, even with billing enabled.")}</p>
        <a className="mt-1 inline-block font-bold underline" href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">{_alloS2T("ai_backend.key_terms_link", "Read Google’s Gemini API terms")}</a>
    </div>
  );
  const renderTeacherKeyTermsNotice = () => (
    <div id="ai-backend-key-terms" className="mb-3 rounded-xl border-2 border-rose-200 bg-rose-50/70 p-3">
        <p className="text-xs font-black uppercase tracking-wider text-rose-800">
            {t('ai_backend.key_terms_kicker') || 'For teachers only'}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-rose-900">
            {t('ai_backend.key_terms_age') || 'Each AI provider sets its own rules for minors and for how it handles what you send. Check them before connecting. AlloFlow never uses this key in student mode, on any device.'}
        </p>
        {typeof keyLockApi()?.splitAiSecretsForSave !== 'function' && (
          <p className="mt-1.5 text-xs leading-relaxed text-rose-900">{_alloS2T("ai_backend.key_terms_unlocked", "This browser can save a key without encryption. Only use an approved private device and remove your key after use.")}</p>
        )}
    </div>
  );
  const renderKeyProtectRow = () => {
    const status = keyLockStatus();
    if (!status) return null;
    if (status.saved && !status.unsaved && !status.plaintextOnDevice) {
      return <p id="ai-backend-key-lock-state" role="status" className="mt-2 text-xs font-bold text-emerald-800">{t('ai_backend.key_lock_saved_state') || 'Saved on this device and locked with your educator access code.'}</p>;
    }
    if (!status.unsaved && !status.plaintextOnDevice) return null;
    const lockApi = keyLockApi();
    const configured = Boolean(lockApi && typeof lockApi.isConfigured === 'function' && lockApi.isConfigured());
    const save = () => runKeyLock((api, code) => api.protectAiKey(code), t('ai_backend.key_lock_saved_msg') || 'Your key is saved and locked.');
    return (
      <div id="ai-backend-key-lock" className="mt-2 rounded-xl border-2 border-amber-200 bg-amber-50/70 p-3">
          <p className="text-xs leading-relaxed text-amber-900">
              {status.plaintextOnDevice
                ? (t('ai_backend.key_lock_plaintext_warning') || 'This key is saved on this device without protection. Lock it so nobody else using this device can read it.')
                : (t('ai_backend.key_lock_tab_only') || 'This key works until you close this tab. To keep it on this device, lock it with your educator access code.')}
          </p>
          <label htmlFor="ai-backend-key-lock-code" className="mt-2 block text-xs font-bold text-amber-900">
              {configured ? (t('ai_backend.key_lock_code_label') || 'Educator access code') : (t('ai_backend.key_lock_create_label') || 'Create an educator access code (at least 6 characters)')}
          </label>
          <div className="mt-1 flex flex-col gap-2 sm:flex-row">
              <input
                  id="ai-backend-key-lock-code"
                  type="password"
                  autoComplete={configured ? 'current-password' : 'new-password'}
                  value={keyLockCode}
                  onChange={(e) => setKeyLockCode(e.target.value)}
                  onKeyDown={(e) => { if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Enter' && !keyLockBusy && keyLockCode) { e.preventDefault(); save(); } }}
                  className="min-h-11 flex-1 rounded-xl border-2 border-amber-300 bg-white p-2 text-sm text-slate-800"
              />
              <button type="button" disabled={keyLockBusy || !keyLockCode} onClick={save} className="min-h-11 rounded-xl bg-amber-800 px-3 py-2 text-xs font-bold text-white hover:bg-amber-900 disabled:opacity-60">
                  {t('ai_backend.key_lock_save_btn') || 'Save and lock key'}
              </button>
          </div>
          {!configured && <p className="mt-2 text-xs leading-relaxed text-amber-900">{t('ai_backend.key_lock_create_hint') || 'You will also use this code to enter teacher mode on this device. If you forget it, you can remove the saved key and enter it again.'}</p>}
          {keyLockMessage && <p role="status" className="mt-2 text-xs font-bold text-amber-950">{keyLockMessage}</p>}
      </div>
    );
  };
  const renderApiKeyField = (labelText, hintText) => (
    <div>
        {!isStudentAiSetup && renderTeacherKeyTermsNotice()}
        {usesGeminiKey && (advancedOpen || guidedView !== 'gemini') && renderGeminiKeyTerms()}
        <label htmlFor="ai-backend-apikey" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">{labelText || t('ai_backend.api_key_label') || 'API Key'} <span className="normal-case font-normal text-slate-600">{hintText || t('ai_backend.api_key_hint') || '(cloud providers only)'}</span></label>
        <p data-personal-key-notice className="mb-2 text-xs leading-relaxed text-slate-700">{t('ai_backend.personal_key_notice') || "Your key is for your own use. Students should use AI through your school's Gemini, with your district's approval."}</p>
        <input
            data-help-key="ai_backend_api_key_input"
            id="ai-backend-apikey" aria-label={labelText || t('ai_backend.api_key_aria') || 'Custom AI backend API key'}
            aria-describedby={[!isStudentAiSetup && 'ai-backend-key-terms', usesGeminiKey && 'ai-backend-gemini-terms'].filter(Boolean).join(' ') || undefined}
            type="password"
            autoComplete="off"
            placeholder={t('ai_backend.api_key_placeholder') || 'Your API key...'}
            key={'primary-api-key-' + String(readAIBackendConfig().backend || 'gemini') + '-' + configRevision}
            defaultValue={readAIBackendConfig().apiKey || ''}
            onChange={(e) => {
                const current = readAIBackendConfig();
                const next = { ...current, apiKey: e.target.value };
                if (aiCredentialDestination(current) === geminiCredentialDestination) next.geminiApiKey = e.target.value;
                writeAIBackendConfig(next);
            }}
            className="w-full p-2.5 border-2 border-slate-200 rounded-xl focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20 outline-none text-sm font-medium text-slate-700"
        />
        {renderKeyProtectRow()}
        {!isStudentAiSetup && String(readAIBackendConfig().backend || 'gemini') === 'gemini' && (
          <button
            type="button"
            data-help-key="ai_backend_forget_gemini_key"
            onClick={() => {
              const hasLockedSavedKey = Boolean(keyLockStatus()?.saved);
              if (hasLockedSavedKey && !confirmForgetCloudKey) { setConfirmForgetCloudKey(true); return; }
              setConfirmForgetCloudKey(false);
              forgetGeminiCloudServicesKey();
            }}
            onBlur={() => { if (confirmForgetCloudKey) setConfirmForgetCloudKey(false); }}
            className={`mt-2 min-h-11 rounded-lg border px-3 py-2 text-xs font-bold ${confirmForgetCloudKey ? 'border-rose-500 bg-rose-50 text-rose-800 hover:bg-rose-100' : 'border-slate-300 bg-white text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800'}`}
          >
            {confirmForgetCloudKey ? _alloS2T("misc_modals.ui.confirm_forget_saved_gemini_key", "Confirm forget saved Gemini key") : _alloS2T("misc_modals.ui.forget_saved_gemini_key", "Forget saved Gemini key")}
          </button>
        )}
    </div>
  );
  const renderGeminiCloudServicesField = () => {
    const cfg = readAIBackendConfig();
    if (isStudentAiSetup || String(cfg.backend || 'gemini') === 'gemini') return null;
    return (
      <div id="ai-backend-gemini-services-section" tabIndex={-1} className="rounded-xl border-2 border-sky-100 bg-sky-50/70 p-3">
        {renderGeminiKeyTerms()}
        <label htmlFor="ai-backend-gemini-services-key" className="block text-xs font-bold text-sky-900 uppercase tracking-wider mb-1.5">{_alloS2T("misc_modals.ui.gemini_cloud_services_key", "Gemini cloud-services key")} <span className="normal-case font-normal text-sky-800">{_alloS2T("misc_modals.ui.optional", "(optional)")}</span>
        </label>
        <input
          data-help-key="ai_backend_gemini_services_key_input"
          id="ai-backend-gemini-services-key"
          aria-describedby="ai-backend-gemini-services-help ai-backend-gemini-terms"
          type="password"
          autoComplete="off"
          placeholder={_alloS2T("misc_modals.ui.gemini_api_key", "Gemini API key...")}
          key={'gemini-cloud-services-key-' + configRevision}
          defaultValue={cfg.geminiApiKey || ''}
          onChange={(event) => {
            const current = readAIBackendConfig();
            // This credential does not alter or invalidate the selected text
            // backend. Student BYOK never renders this secondary-key field.
            writeAIBackendConfig({ ...current, geminiApiKey: event.target.value }, { preserveValidation: true });
          }}
          className="w-full p-2.5 border-2 border-sky-200 rounded-xl focus:border-sky-600 focus:ring-4 focus:ring-sky-500/20 outline-none text-sm font-medium text-slate-700 bg-white"
        />
        <button
          type="button"
          data-help-key="ai_backend_forget_gemini_services_key"
          onClick={() => {
            const hasLockedSavedKey = Boolean(keyLockStatus()?.saved);
            if (hasLockedSavedKey && !confirmForgetCloudKey) { setConfirmForgetCloudKey(true); return; }
            setConfirmForgetCloudKey(false);
            forgetGeminiCloudServicesKey();
          }}
          onBlur={() => { if (confirmForgetCloudKey) setConfirmForgetCloudKey(false); }}
          className={`mt-2 min-h-11 rounded-lg border px-3 py-2 text-xs font-bold ${confirmForgetCloudKey ? 'border-rose-500 bg-rose-50 text-rose-800 hover:bg-rose-100' : 'border-sky-300 bg-white text-sky-900 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800'}`}
        >
          {confirmForgetCloudKey ? _alloS2T("misc_modals.ui.confirm_forget_saved_gemini_key", "Confirm forget saved Gemini key") : _alloS2T("misc_modals.ui.forget_saved_gemini_key", "Forget saved Gemini key")}
        </button>
        <p id="ai-backend-gemini-services-help" className="mt-1 text-xs leading-relaxed text-sky-900">{_alloS2T("misc_modals.ui.used_only_for_gemini_cloud_features", "Used only for Gemini cloud features you explicitly select, including Gemini voice transcription. Your primary text AI remains")} {(_vmHasOwn.call(GUIDED_BACKEND_LABELS, String(cfg.backend || '')) ? GUIDED_BACKEND_LABELS[String(cfg.backend || '')] : String(cfg.backend || 'the selected backend'))}.
        </p>
      </div>
    );
  };
  const renderEngineStrip = () => (
    <div id="ai-backend-engine-strip" style={{ display: 'none' }} aria-live="polite" ref={(node) => { if (node && !node.dataset.engineInit) { node.dataset.engineInit = '1'; setTimeout(refreshEngineStrip, 0); } }}></div>
  );
  const guidedStepHeading = (text) => (
    <p ref={guidedHeadingRef} tabIndex={-1} role="status" aria-live="polite" className="text-xs font-black text-violet-700 uppercase tracking-wider rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600">{text}</p>
  );
  const guidedBackBtn = (target) => (
    <button type="button" data-help-key="ai_backend_guided_back_btn" onClick={() => { setGuidedReady(false); setGuidedView(target); }} className="min-h-11 inline-flex items-center gap-1 px-2 -ms-2 rounded-lg text-xs font-bold text-slate-700 hover:text-violet-700 hover:bg-violet-50 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700"><span aria-hidden="true">◀</span><span>{t('ai_backend.guided_back') || 'Back'}</span></button>
  );
  const guidedCard = (keyProps, onClick, emoji, title, badge, body, req) => (
    <button {...keyProps} type="button" onClick={onClick}
        className="w-full min-h-11 text-start border-2 border-slate-200 rounded-2xl p-4 hover:border-violet-400 hover:bg-violet-50/40 transition-all active:scale-[0.99] motion-reduce:transition-none motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-1">
        <span className="flex items-center gap-2">
            <span aria-hidden="true">{emoji}</span>
            <span className="font-black text-sm text-slate-800">{title}</span>
            {badge && <span className="ml-auto text-xs font-black uppercase tracking-wider bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">{badge}</span>}
        </span>
        <span className="block text-xs text-slate-600 mt-1 leading-relaxed">{body}</span>
        {req && <span className="block text-xs text-slate-600 mt-1">{req}</span>}
    </button>
  );
  const renderGuidedStep = () => {
    const cfg = readAIBackendConfig();
    if (guidedView === 'gemini') return (
      <div className="space-y-3">
        {guidedStepHeading(t('ai_backend.guided_gemini_kicker') || 'Step 2 of 2 · Google Gemini')}
        {renderGeminiKeyTerms()}
        <ol className="list-decimal ms-5 space-y-1.5 text-xs text-slate-700 leading-relaxed">
            <li><a aria-describedby="ai-backend-gemini-terms" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="font-bold text-violet-700 underline">{t('ai_backend.guided_gemini_step1') || 'Open Google AI Studio ↗'}</a></li>
            <li>{t('ai_backend.guided_gemini_step2_adult') || 'Sign in with your own adult Google account.'}</li>
            <li>{t('ai_backend.guided_gemini_step3') || 'Press "Create API key" and copy it.'}</li>
            <li>{t('ai_backend.guided_gemini_step4') || 'Paste the key below.'}</li>
        </ol>
        {/* What a free key does NOT do. resolveAiCapability() reports images:true for
            ANY api-key backend because it cannot tell a free key from a billed one,
            so the picture tools appear available and then fail at generation time.
            Saying it here is the only honest place: before the teacher commits to
            this route and builds a lesson around an image tool. */}
        <div className="mt-3 rounded-xl border-2 border-amber-200 bg-amber-50/70 p-3">
            <p className="text-xs font-black uppercase tracking-wider text-amber-800">
                {t('ai_backend.gemini_images_kicker') || 'Text yes, pictures no'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-amber-900">
                {t('ai_backend.gemini_images_note')
                    || 'The free Google API tier does not include image generation. Every text tool works: lessons, questions, translation, levelling, glossaries. The tools that DRAW something will not, on a free key.'}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-900">
                {t('ai_backend.gemini_images_fix')
                    || 'For pictures, run AlloFlow in Gemini Canvas instead, or enable billing on this key. Neither is needed for anything else.'}
            </p>
        </div>
        {renderApiKeyField(t('ai_backend.guided_gemini_key_label') || 'Your Gemini API key', ' ')}
        {/* The Gemini API is a developer product. A teacher using a developer key is
            stepping into that role, so this is where we ask for something back. It is
            a pledge, not a licence condition: it does not gate the key, because a
            classroom that cannot generate a lesson is a worse outcome than a pledge
            nobody honours. */}
        <label className="mt-3 flex items-start gap-2.5 rounded-xl border-2 border-violet-200 bg-violet-50/60 p-3 cursor-pointer">
            <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 accent-violet-600"
                defaultChecked={!!readAIBackendConfig().contributePledge}
                onChange={(e) => {
                    const current = readAIBackendConfig();
                    writeAIBackendConfig({ ...current, contributePledge: e.target.checked }, { preserveValidation: true });
                }}
            />
            <span className="text-xs leading-relaxed text-violet-900">
                <span className="font-black">
                    {t('ai_backend.pledge_title') || 'I will help make AlloFlow better.'}
                </span>{' '}
                {t('ai_backend.pledge_body')
                    || 'A developer key is a developer tool. If something breaks I will report it, and if I build a lesson or tool worth sharing I will send it to the Community Catalog from my history so other teachers get it too.'}{' '}
                <a href="https://github.com/Apomera/AlloFlow/issues/new" target="_blank" rel="noopener noreferrer" className="font-bold underline">
                    {t('ai_backend.pledge_report') || 'Report something ↗'}
                </a>
                {' · '}
                <a href="https://apomera.github.io/AlloFlow/feedback.html" target="_blank" rel="noopener noreferrer" className="font-bold underline">
                    {t('ai_backend.pledge_share') || 'Share what you made ↗'}
                </a>
            </span>
        </label>
        <p className="text-xs text-slate-600">{t('ai_backend.guided_gemini_key_note_teacher') || 'Stored only on this device and never used in student mode.'}</p>
        {guidedBackBtn('choose')}
      </div>
    );
    if (guidedView === 'private') return (
      <div className="space-y-3">
        {guidedStepHeading(t('ai_backend.guided_private_kicker') || 'Step 2 of 2 · Private AI on this computer')}
        <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
            <li>✅ <strong>{t('ai_backend.guided_private_b1a') || 'Private:'}</strong> {t('ai_backend.guided_private_b1b') || 'lessons and student text never leave this computer.'}</li>
            <li>📥 <strong>{t('ai_backend.guided_private_b2a') || 'One-time download:'}</strong> {t('ai_backend.guided_private_b2b') || 'a starter AI model (about 2 GB). Keep the app open until it finishes.'}</li>
            <li>🖥️ <strong>{t('ai_backend.guided_private_b3a') || 'Hardware:'}</strong> {t('ai_backend.guided_private_b3b') || 'works best with 8 GB+ memory and ~2.5 GB free disk.'}</li>
            <li>⏱️ <strong>{t('ai_backend.guided_private_b4a') || 'Speed:'}</strong> {t('ai_backend.guided_private_b4b') || "answers take a bit longer than cloud AI — that's the privacy trade."}</li>
        </ul>
        {renderEngineStrip()}
        {guidedBackBtn('choose')}
      </div>
    );
    if (guidedView === 'connect') return (
      <div className="space-y-3">
        {guidedStepHeading(t('ai_backend.guided_connect_kicker') || 'Step 2 of 3 · Which app do you run?')}
        <div className="grid grid-cols-2 gap-2">
            {GUIDED_CONNECT_APPS.map((app) => (
              <button key={app.id} {...app.keyProps} type="button"
                  onClick={() => { applyBackendChoice(app.id); setGuidedReady(false); setGuidedView('connect-detail:' + app.id); }}
                  className="min-h-11 text-start border-2 border-slate-200 rounded-xl p-3 hover:border-violet-400 hover:bg-violet-50/40 transition-all active:scale-[0.99] motion-reduce:transition-none motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700">
                  <span className="block font-black text-xs text-slate-800">{app.title}</span>
                  <span className="block text-xs text-slate-600 mt-0.5">{app.body}</span>
              </button>
            ))}
        </div>
        {guidedBackBtn('choose')}
      </div>
    );
    if (guidedView.startsWith('connect-detail:')) {
      const app = GUIDED_CONNECT_APPS.find((a) => a.id === guidedView.slice('connect-detail:'.length)) || GUIDED_CONNECT_APPS[3];
      return (
        <div className="space-y-3">
          {guidedStepHeading((t('ai_backend.guided_connect_detail_kicker') || 'Step 3 of 3 · Connect') + ' ' + app.title)}
          <ol className="list-decimal ms-5 space-y-1.5 text-xs text-slate-700 leading-relaxed">
              {app.steps.map((step, i) => <li key={i}>{app.link && i === 0 ? <a href={app.link} target="_blank" rel="noopener noreferrer" className="font-bold text-violet-700 underline">{step} ↗</a> : step}</li>)}
          </ol>
          {renderUrlField()}
          {renderApiKeyField(t('ai_backend.guided_connect_key_label') || 'API key', t('ai_backend.guided_connect_key_hint') || '(only if your server needs one)')}
          {guidedBackBtn('connect')}
        </div>
      );
    }
    // default: 'choose'
    const currentBackend = cfg.backend || 'gemini';
    const connected = Boolean(cfg.validation && cfg.validation.ok);
    const badgeFor = (backend) => (currentBackend === backend && cfg.backend ? (t('ai_backend.guided_current_badge') || 'Current') : '');
    return (
      <div className="space-y-3">
        {guidedStepHeading(t('ai_backend.guided_choose_kicker') || 'First-time setup · Choose your AI')}
        <p className="text-xs text-slate-600 leading-relaxed">{t('ai_backend.guided_intro') || "AlloFlow uses an AI engine to create lessons, read aloud, and answer questions. Pick how you'd like it to work — you can change this any time."}</p>
        {connected && <p className="text-xs font-bold text-green-800 bg-green-50 border border-green-100 rounded-xl p-2">✅ {(t('ai_backend.guided_connected_chip') || 'Connected —') + ' ' + (_vmHasOwn.call(GUIDED_BACKEND_LABELS, currentBackend) ? GUIDED_BACKEND_LABELS[currentBackend] : currentBackend)}</p>}
        {/* Canvas-first card (W7, 2026-08-16): the zero-setup path. A visitor who
            arrived keyless (deep link, shared shell) is one click from the full
            free experience instead of a key hunt. The share URL comes from
            release.json at runtime (see CANVAS_FALLBACK_URL at the top).
            No quota numbers or plan pricing here on purpose — they rot into
            false claims; "your plan's daily quota" plus Google's own page. */}
        {!connected && guidedCard({ 'data-help-key': 'ai_backend_guided_card_canvas' },
          () => { try { window.open(canvasShareUrl, '_blank', 'noopener,noreferrer'); } catch (e) {} },
          '🚀', t('ai_backend.guided_card_canvas_title') || 'Use AlloFlow inside Gemini Canvas',
          t('ai_backend.guided_card_canvas_badge') || 'No setup',
          t('ai_backend.guided_card_canvas_body') || 'Use only public lesson materials. Leave out student names and records. A school sign-in does not confirm district approval for shared Canvas storage or AI requests.',
          t('ai_backend.guided_card_canvas_req') || 'Opens gemini.google.com in a new tab · plan details at google.com/gemini')}
        {guidedCard({ 'data-help-key': 'ai_backend_guided_card_gemini' },
          () => { applyBackendChoice('gemini'); setGuidedReady(false); setGuidedView('gemini'); },
          '✨', t('ai_backend.guided_card_gemini_title') || 'Google Gemini',
          badgeFor('gemini') || (t('ai_backend.guided_card_gemini_badge') || 'Recommended'),
          t('ai_backend.guided_card_gemini_body') || "Connect with a Gemini API key. Check the separate API terms and how this device saves keys before you enter one. Keep student records out of prompts.",
          t('ai_backend.guided_card_gemini_req') || 'Works anywhere · needs internet')}
        {guidedCard({ 'data-help-key': 'ai_backend_guided_card_private' },
          () => { applyBackendChoice('alloflow-local'); setGuidedReady(false); setGuidedView('private'); },
          '🔒', t('ai_backend.guided_card_private_title') || 'Private AI on this computer',
          badgeFor('alloflow-local') || (t('ai_backend.guided_card_private_badge') || 'Most private'),
          t('ai_backend.guided_card_private_body') || 'Everything stays on this computer — no account, no internet needed after setup. One click downloads a starter AI model.',
          t('ai_backend.guided_card_private_req') || '8 GB+ memory recommended · ~2.5 GB one-time download')}
        {guidedCard({ 'data-help-key': 'ai_backend_guided_card_connect' },
          () => { setGuidedReady(false); setGuidedView('connect'); },
          '🔌', t('ai_backend.guided_card_connect_title') || 'An AI app I already run',
          badgeFor('lmstudio') || badgeFor('ollama') || badgeFor('localai') || badgeFor('custom'),
          t('ai_backend.guided_card_connect_body') || 'Already use LM Studio, Ollama, or LocalAI on this computer? Connect it.',
          '')}
      </div>
    );
  };
  const guidedTestVisible = advancedOpen
    || guidedView === 'gemini' || guidedView === 'private' || guidedView.startsWith('connect-detail:');
  // "Manage device storage" must open the Storage and recovery manager - the real
  // surface showing durable usage, retention policy and recoverable work. It used
  // to call __alloOpenDeviceStorageProbe unconditionally, which is the DEVELOPMENT
  // probe (Run probe / Open review page / View app data) built to test whether
  // Canvas storage survives a reload. That is a diagnostic harness, not a manager,
  // so the button never reached the screen its label promises.
  const openDeviceStorageManager = () => {
    if (typeof window.__alloOpenStorageRecoveryManager === 'function') {
      if (typeof setShowAIBackendModal === 'function') setShowAIBackendModal(false);
      window.__alloOpenStorageRecoveryManager();
      return;
    }
    // No bridge means the HOST is older than this panel, which is a legitimate
    // state: modules load live from the CDN on every boot, while the host ships
    // inside the app build (or a Canvas copy) and only changes when that is
    // reloaded or re-published. So a deploy can fix the module half hours before
    // the host half arrives.
    //
    // Falling through to the development probe here is the ORIGINAL bug wearing
    // a version-skew hat: the teacher still gets a diagnostic harness under a
    // button labelled "Manage device storage", now with no hint as to why. Say
    // what is actually true instead. __alloAddToast has been on the host since
    // 2026-05-27, so any host old enough to lack the bridge still has the toast.
    const _skewNotice = t('canvas_settings.device_storage_needs_reload')
      || 'Reload AlloFlow to open the Storage and recovery manager — this app build is older than this settings panel.';
    if (typeof window.__alloAddToast === 'function') {
      window.__alloAddToast(_skewNotice, 'info');
      return;
    }
    // N5 (2026-08-16): the last-resort fall-through to __alloOpenDeviceStorageProbe is
    // gone. It was the last remaining path where one label ("Manage local storage")
    // could open two different things, and the thing it opened was the diagnostic
    // harness. On a host too old for both bridges, saying nothing beats opening the
    // wrong screen; the probe now has its own labelled button in Platform Diagnostics.
    try { console.warn('[Storage] Storage and recovery manager bridge unavailable on this host build.'); } catch (_) {}
  };
  // Student-mode lock: never fall through to teacher AI settings, keys, or diagnostics
  // when QR student mode is active without explicit student setup permission or student AI is disabled.
  if (isStudentModeBlocked) {
    return (
      <div
        data-ai-backend-modal-overlay="true"
        style={{ zIndex: aiBackendOverlayZ }}
        className="fixed inset-0 z-[300] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in motion-reduce:animate-none fade-in duration-300"
        onMouseDown={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) { aiBackendBackdropDownRef.current = false; return; } aiBackendBackdropDownRef.current = (e.target === e.currentTarget); }}
        onClick={(e) => {
          const allow = aiBackendBackdropDownRef.current !== false;
          aiBackendBackdropDownRef.current = null;
          if (e.target === e.currentTarget && allow) setShowAIBackendModal(false);
        }}>
        <div ref={aiBackendDialogRef} data-help-key="ai_backend_modal_panel" data-student-ai-blocked="true" data-misc-modal="true" className="bg-white rounded-2xl shadow-2xl p-6 max-w-lg w-full relative border-4 border-violet-100 max-h-[90vh] overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="ai-backend-title" tabIndex={-1} onKeyDown={handleAIBackendDialogKeyDown} onClick={e => e.stopPropagation()}>
          <button type="button" data-misc-modal-close onClick={() => setShowAIBackendModal(false)} className="absolute top-3 end-3 min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-700 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 z-10" aria-label={t('common.close') || 'Close'}><X size={20} aria-hidden="true"/></button>
          <div className="flex items-center gap-2 mb-4 text-violet-900">
            <div className="bg-violet-100 p-2 rounded-full" aria-hidden="true"><Unplug size={20} className="text-violet-600" aria-hidden="true"/></div>
            <h3 id="ai-backend-title" className="font-black text-lg">{t('ai_backend.student_blocked_title') || 'AI settings are managed by your teacher'}</h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-700">{t('ai_backend.student_blocked_body') || 'AI settings and API keys are turned off for this student session. You can continue using all offline and teacher-prepared learning activities.'}</p>
        </div>
      </div>
    );
  }
  // A locked key hides every setting: this window opens from the Launch Pad before
  // any role is chosen, so it is the one lock that covers every way in.
  const initialKeyLockStatus = keyLockStatus();
  if (initialKeyLockStatus && initialKeyLockStatus.locked) {
    const unlock = () => runKeyLock((api, code) => api.unlockAiKeyWithCode(code), t('ai_backend.key_lock_unlocked_msg') || 'Your key is unlocked for this tab.');
    return (
        <div
          data-ai-backend-modal-overlay="true"
          style={{ zIndex: aiBackendOverlayZ }}
          className="fixed inset-0 z-[300] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in motion-reduce:animate-none fade-in duration-300"
          onMouseDown={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) { aiBackendBackdropDownRef.current = false; return; } aiBackendBackdropDownRef.current = (e.target === e.currentTarget); }}
          onClick={(e) => {
            const allow = aiBackendBackdropDownRef.current !== false;
            aiBackendBackdropDownRef.current = null;
            if (e.target === e.currentTarget && allow) setShowAIBackendModal(false);
          }}>
          <div ref={aiBackendDialogRef} data-help-key="ai_backend_modal_panel" data-student-ai-setup="false" data-misc-modal="true" className="bg-white rounded-2xl shadow-2xl p-6 max-w-lg w-full relative border-4 border-violet-100 animate-in motion-reduce:animate-none zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="ai-backend-title" tabIndex={-1} onKeyDown={handleAIBackendDialogKeyDown} onClick={e => e.stopPropagation()}>
            <button type="button" data-misc-modal-close onClick={() => setShowAIBackendModal(false)} className="absolute top-3 end-3 min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 z-10" aria-label={t('common.close') || "Close"}><X size={20} aria-hidden="true"/></button>
            <div className="flex items-center gap-2 mb-4 text-violet-900">
                <div className="bg-violet-100 p-2 rounded-full" aria-hidden="true"><Unplug size={20} className="text-violet-600" aria-hidden="true"/></div>
                <h3 id="ai-backend-title" className="font-black text-lg">{t('ai_backend.key_lock_locked_title') || 'Saved AI key is locked'}</h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-700">{t('ai_backend.key_lock_locked_body') || 'Enter your educator access code to use or change the AI key saved on this device.'}</p>
            <label htmlFor="ai-backend-key-unlock-code" className="mt-4 block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">{t('ai_backend.key_lock_code_label') || 'Educator access code'}</label>
            <input
                id="ai-backend-key-unlock-code"
                type="password"
                autoComplete="current-password"
                value={keyLockCode}
                onChange={(e) => setKeyLockCode(e.target.value)}
                onKeyDown={(e) => { if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Enter' && !keyLockBusy && keyLockCode) { e.preventDefault(); unlock(); } }}
                className="min-h-11 w-full p-2.5 border-2 border-slate-200 rounded-xl focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20 outline-none text-sm font-medium text-slate-700"
            />
            {keyLockMessage && <p role="status" className="mt-2 text-xs font-bold text-rose-800">{keyLockMessage}</p>}
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <button type="button" disabled={keyLockBusy || !keyLockCode} aria-busy={keyLockBusy ? 'true' : undefined} onClick={unlock} className="min-h-11 rounded-xl bg-violet-700 px-4 py-2 text-sm font-bold text-white hover:bg-violet-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-2 disabled:opacity-60">
                    {t('ai_backend.key_lock_unlock_btn') || 'Unlock'}
                </button>
                {!confirmForgetKey ? (
                  <button
                      type="button"
                      onClick={() => setConfirmForgetKey(true)}
                      className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700"
                  >
                      {t('ai_backend.key_lock_forget_btn') || 'Forgot your code? Remove saved key'}
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2">
                    <span className="text-xs font-semibold text-rose-900">{t('ai_backend.key_lock_forget_confirm') || 'Remove the saved AI key from this device? You can enter it again afterward.'}</span>
                    <button
                        type="button"
                        onClick={() => {
                            keyLockApi().forgetAiKey();
                            setConfirmForgetKey(false);
                            setKeyLockMessage('');
                            setConfigRevision((revision) => revision + 1);
                            setKeyLockTick((tick) => tick + 1);
                        }}
                        className="min-h-11 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 focus-visible:ring-offset-1"
                    >
                        {t('common.remove') || 'Remove'}
                    </button>
                    <button
                        type="button"
                        onClick={() => setConfirmForgetKey(false)}
                        className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700"
                    >
                        {t('common.cancel') || 'Cancel'}
                    </button>
                  </div>
                )}
            </div>
          </div>
        </div>
    );
  }
  return (
        <div
          data-ai-backend-modal-overlay="true"
          /* z raise while the STEAM Lab is open (lab overlay = INLINE zIndex 10020,
             stem_lab_module.js — its class says 9999 but the style wins). Without
             this, the keyless deep-link visitor clicks the "AI extras: off" pill
             and the doorway opens UNDERNEATH the lab: visible to no one, pointer
             events intercepted (caught by 43-keyless-ai-honesty.spec.ts,
             2026-08-17). The launch pad is higher still, so its explicit setting
             doorway must win even if a mounted lab remains behind that surface. */
          style={{ zIndex: aiBackendOverlayZ }}
          className="fixed inset-0 z-[300] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in motion-reduce:animate-none fade-in duration-300"
          onMouseDown={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) { aiBackendBackdropDownRef.current = false; return; } aiBackendBackdropDownRef.current = (e.target === e.currentTarget); }}
          onClick={(e) => {
            const allow = aiBackendBackdropDownRef.current !== false;
            aiBackendBackdropDownRef.current = null;
            if (e.target === e.currentTarget && allow) setShowAIBackendModal(false);
          }}>
          <div ref={aiBackendDialogRef} data-help-key="ai_backend_modal_panel" data-student-ai-setup={isStudentAiSetup ? 'true' : 'false'} data-misc-modal="true" className="bg-white rounded-2xl shadow-2xl p-6 max-w-lg w-full relative border-4 border-violet-100 animate-in motion-reduce:animate-none zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="ai-backend-title" tabIndex={-1} onKeyDown={handleAIBackendDialogKeyDown} onClick={e => e.stopPropagation()}>
            {isStudentAiSetup && <style>{`
              [data-student-ai-setup="true"] #ai-backend-engine-strip,
              [data-student-ai-setup="true"] #ai-backend-sdturbo-strip,
              [data-student-ai-setup="true"] div:has(> #ai-backend-wolfram),
              [data-student-ai-setup="true"] div.pt-3:has(#ai-backend-model-default),
              [data-student-ai-setup="true"] div.pt-3:has(#ai-backend-tts-provider),
              [data-student-ai-setup="true"] div.pt-3:has(#ai-backend-image-provider),
              [data-student-ai-setup="true"] #ai-backend-device-storage-section {
                display: none !important;
              }
            `}</style>}
            <button type="button" data-misc-modal-close onClick={() => setShowAIBackendModal(false)} className="absolute top-3 end-3 min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 z-10" aria-label={t('common.close') || "Close"}><X size={20} aria-hidden="true"/></button>
            <div className="flex items-center gap-2 mb-6 text-violet-900">
                <div className="bg-violet-100 p-2 rounded-full" aria-hidden="true"><Unplug size={20} className="text-violet-600" aria-hidden="true"/></div>
                <h3 id="ai-backend-title" className="font-black text-lg">{isStudentAiSetup ? (t('ai_backend.personal_title') || 'Connect Personal AI') : (t('sidebar.ai_setup_name') || 'AI setup')}</h3>
            </div>
            <div className="space-y-4">
                {/* ─── Section 1: Provider & Connection ─── */}
                {isStudentAiSetup && (
                  <div className='rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950'>
                    <p className='font-black'>{t('ai_backend.personal_session_title') || 'Personal AI for this session'}</p>
                    <p className='mt-1'>{t('ai_backend.personal_storage_notice') || 'Use only your own provider account. Your credential is stored only in this browser tab and transmitted only to the provider you choose; it is never placed in the QR, Class Mailbox, or student submission.'}</p>
                    <p className='mt-1'>{t('ai_backend.personal_privacy_notice') || 'Your prompts and activity content are sent directly to the provider you choose and may create charges. Follow your school or district rules, do not include private student information, and use a restricted, low-budget key. Avoid shared devices.'}</p>
                  </div>
                )}
                {/* ─── Guided setup (default) — three cards, then only the fields
                     that choice needs. The full surface lives behind Advanced;
                     students always get the trimmed legacy layout instead. ─── */}
                {!advancedOpen && !isStudentAiSetup && renderGuidedStep()}
                {!advancedOpen && !isStudentAiSetup && (
                  <section id="ai-backend-guided-storage-shortcut" className="rounded-xl border border-cyan-200 bg-cyan-50 p-3" aria-labelledby="ai-backend-guided-storage-title">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h4 id="ai-backend-guided-storage-title" className="text-xs font-black text-cyan-950">{t('canvas_settings.local_storage_title') || 'Saved work on this device'}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-cyan-900">{t('canvas_settings.local_storage_hint') || 'Open your saved resource packs to restore, pin, export, or erase them. Also shows space used and the offline voice models such as Whisper and Kokoro.'}</p>
                      </div>
                      <button type="button" data-help-key="ai_backend_guided_storage_btn" onClick={openDeviceStorageManager} className="min-h-11 shrink-0 rounded-xl border-2 border-cyan-600 bg-white px-4 py-2 text-sm font-black text-cyan-900 hover:bg-cyan-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 focus-visible:ring-offset-2">
                        {t('canvas_settings.local_storage_btn') || 'Open saved work'}
                      </button>
                    </div>
                  </section>
                )}
                {advancedOpen && (<>
                <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">{t('ai_backend.provider_label') || 'Provider'}</label>
                    <select
                        data-help-key="ai_backend_provider_select"
                        aria-label={t('ai_backend.provider_aria') || 'AI Backend Provider'}
                        id="ai-backend-provider"
                        defaultValue={readAIBackendConfig().backend || 'gemini'}
                        onChange={(e) => applyBackendChoice(e.target.value, { showStatus: true })}
                        className="w-full p-2.5 border-2 border-slate-200 rounded-xl focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20 outline-none text-sm font-bold text-slate-700 bg-white cursor-pointer"
                    >
                        <option value="gemini">{_alloS2T("misc_modals.ui.gemini_google_default", "✨ Gemini (Google) — Default")}</option>
                        {!isStudentAiSetup && <>
                        <option value="alloflow-local">{_alloS2T("misc_modals.ui.alloflow_built_in_engine_this_computer", "🏫 AlloFlow Built-in Engine (this computer — no account)")}</option>
                        <option value="lmstudio">{_alloS2T("misc_modals.ui.lm_studio_local", "LM Studio (Local)")}</option>
                        <option value="localai">{_alloS2T("misc_modals.ui.localai_self_hosted_gpu", "🖥️ LocalAI (Self-Hosted GPU)")}</option>
                        <option value="ollama">{_alloS2T("misc_modals.ui.ollama_local", "🦙 Ollama (Local)")}</option>
                        </>}
                        <option value="openai">🤖 OpenAI</option>
                        {!isStudentAiSetup && <>
                        <option value="claude">{_alloS2T("misc_modals.ui.claude_anthropic", "🧠 Claude (Anthropic)")}</option>
                        <option value="onnx-npu">{_alloS2T("misc_modals.ui.on_device_npu_snapdragon", "🧠 On-Device NPU (Snapdragon)")}</option>
                        </>}
                        <option value="custom">{_alloS2T("misc_modals.ui.custom_endpoint", "⚙️ Custom Endpoint")}</option>
                    </select>
                </div>
                {renderUrlField()}
                {renderEngineStrip()}
                <div id="ai-backend-sdturbo-strip" style={{ display: 'none' }} aria-live="polite" ref={(node) => { if (node && !node.dataset.sdInit) { node.dataset.sdInit = '1'; setTimeout(refreshSdTurboStrip, 0); } }}></div>
                {renderApiKeyField()}
                {renderGeminiCloudServicesField()}
                {(readAIBackendConfig().wolframAppId || '') ? (<div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">{t('ai_backend.wolfram_label') || 'Wolfram Alpha App ID'} <span className="normal-case font-normal text-slate-600">{t('ai_backend.wolfram_hint') || '(optional — enhances math)'}</span></label>
                    <input
                        data-help-key="ai_backend_wolfram_input"
                        id="ai-backend-wolfram" aria-label={t('ai_backend.wolfram_aria') || 'Custom backend Wolfram App ID'}
                        type="text"
                        placeholder={t('ai_backend.wolfram_placeholder') || 'XXXXX-XXXXXXXXXX (from developer.wolframalpha.com)'}
                        defaultValue={readAIBackendConfig().wolframAppId || ''}
                        onChange={(e) => {
                            const current = readAIBackendConfig();
                            writeAIBackendConfig({ ...current, wolframAppId: e.target.value }, { preserveValidation: true });
                        }}
                        className="w-full p-2.5 border-2 border-slate-200 rounded-xl focus:border-violet-500 focus:ring-4 focus:ring-violet-500/20 outline-none text-sm font-medium text-slate-700"
                    />
                    <p className="text-xs text-slate-600 mt-1">{t('ai_backend.wolfram_unused_note') || 'No tool uses this yet. It is kept on this device only; clear the box to remove it.'}</p>
                </div>) : null}
                </>)}
                {/* ─── Ready banner (guided path, after a successful test) ─── */}
                {!advancedOpen && guidedReady && (
                  <div className="rounded-xl border border-green-200 bg-green-50 p-3">
                    <p className="text-xs font-black text-green-900"><span aria-hidden="true">✅ </span>{(t('ai_backend.guided_ready') || "You're ready — AlloFlow is using") + ' ' + (GUIDED_BACKEND_LABELS[readAIBackendConfig().backend || 'gemini'] || readAIBackendConfig().backend) + '.'}</p>
                    <p className="text-xs text-green-800 mt-1">{t('ai_backend.guided_ready_note') || 'Your choice is active now — close this window and start working.'}</p>
                    <button type="button" data-help-key="ai_backend_guided_done_btn" onClick={() => setShowAIBackendModal(false)} className="mt-2 min-h-11 bg-green-700 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-green-800 transition-all motion-reduce:transition-none active:scale-95 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2">{t('ai_backend.guided_done') || 'Done'}</button>
                  </div>
                )}
                {guidedTestVisible && (<>
                <div className="flex gap-2 pt-1">
                    <button type="button"
                        data-help-key="ai_backend_test_connection_btn"
                        id="ai-backend-test"
                        onClick={async () => {
                            const btn = document.getElementById('ai-backend-test');
                            if (!btn || btn.getAttribute('aria-busy') === 'true') return;
                            const status = document.getElementById('ai-backend-status');
                            const panel = btn.closest('[data-help-key="ai_backend_modal_panel"]');
                            const lockedControls = panel
                              ? Array.from(panel.querySelectorAll('input, select, button')).filter(control => {
                                  if (control === btn || control.disabled) return false;
                                  const lbl = (control.getAttribute('aria-label') || control.textContent || '').trim();
                                  if (/^(close|cancel|back)\b/i.test(lbl) || control.hasAttribute('data-ai-backend-close')) return false;
                                  return true;
                                })
                              : [];
                            btn.setAttribute('aria-disabled', 'true');
                            btn.setAttribute('aria-busy', 'true');
                            lockedControls.forEach(control => { control.disabled = true; });
                            btn.textContent = _alloS2T("misc_modals.ui.testing", "⏳ Testing...");
                            if (status) { status.textContent = _alloS2T("misc_modals.ui.testing_ai_connection", "Testing AI connection..."); status.className = 'text-xs font-bold mt-2 text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200'; }
                            try {
                                const testedConfig = readAIBackendConfig();
                                const testedFingerprint = fingerprintAIBackendConfig(testedConfig);
                                writeAIBackendConfig(testedConfig);
                                const result = await createAIProviderFromSettings(testedConfig).testConnection();
                                if (result.success) {
                                    if (!testedFingerprint || fingerprintAIBackendConfig(readAIBackendConfig()) !== testedFingerprint) {
                                        throw new Error('Settings changed while the connection was being tested. Please test again.');
                                    }
                                    const modelSelect = document.getElementById('ai-backend-model-default');
                                    const fallbackSelect = document.getElementById('ai-backend-model-fallback');
                                    const visionSelect = document.getElementById('ai-backend-model-vision');
                                    const cfg = readAIBackendConfig();
                                    const firstModel = result.selectedModel || result.models?.[0]?.id || '';
                                    if (firstModel && cfg.models?.default !== firstModel) {
                                        const models = { ...(cfg.models || {}), default: firstModel };
                                        writeAIBackendConfig({ ...cfg, models });
                                    }
                                    const refreshedCfg = readAIBackendConfig();
                                    writeAIBackendConfig({
                                        ...refreshedCfg,
                                        ...(result.localModelProfile ? { localModelProfile: result.localModelProfile } : {}),
                                        validation: {
                                            ok: true,
                                            backend: refreshedCfg.backend || 'gemini',
                                            text: true,
                                            fingerprint: fingerprintAIBackendConfig(refreshedCfg),
                                            capabilities: {
                                                text: true,
                                                vision: false,
                                                image: false,
                                                imageEdit: false,
                                                audio: false,
                                                ...(result.capabilities || {})
                                            },
                                            testedAt: new Date().toISOString(),
                                            expiresAt: new Date(Date.now() + (6 * 60 * 60 * 1000)).toISOString(),
                                            modelCount: Number(result.modelCount || 0)
                                        }
                                    }, { preserveValidation: true });
                                    if (isStudentAiSetup && typeof window.__alloSyncQrStudentAiAccess === 'function') window.__alloSyncQrStudentAiAccess();
                                    // Activate the verified settings NOW — the Gemini factory
                                    // captures its config at boot, so without this a freshly
                                    // verified key stayed invisible until a manual reload and
                                    // the next audit failed with "No AI API key is configured".
                                    try { if (!isStudentAiSetup && typeof window._upgradeGeminiAPI === 'function') window._upgradeGeminiAPI(); } catch (_) {}
                                    setGuidedReady(true);
                                    const _localMetaSuffix = result.localModelProfile
                                        ? (' (ctx ' + Number(result.localModelProfile.contextWindow || 4096) + (result.capabilities?.vision ? ', vision' : '') + ')')
                                        : '';
                                    if (status) { status.textContent = (_alloS2T("misc_modals.ui.connected", "Connected!") + " ") + result.modelCount + (" " + _alloS2T("misc_modals.ui.model_s_available", "model(s) available")) + _localMetaSuffix + (firstModel && cfg.models?.default !== firstModel ? _alloS2T("misc_modals.ui.verified_model_selected", ". Verified model selected.") : ''); status.className = 'text-xs font-bold mt-2 text-green-800 bg-green-50 p-2.5 rounded-xl border border-green-100'; }
                                    if (modelSelect && result.models?.length > 0) {
                                        populateModelSelect(modelSelect, 'Auto (server default)', result.models, refreshedCfg.models?.default || '');
                                    }
                                    if (fallbackSelect && result.models?.length > 0) {
                                        populateModelSelect(fallbackSelect, 'Same as default', result.models, refreshedCfg.models?.fallback || '');
                                    }
                                    if (visionSelect && result.models?.length > 0) {
                                        populateModelSelect(visionSelect, t('ai_backend.auto_vision_model') || 'Auto (match default / moondream for Ollama)', result.models, refreshedCfg.models?.vision || '');
                                    }
                                } else {
                                    const _safeErr = typeof window !== 'undefined' && typeof window.__alloRedactSecrets === 'function'
                                        ? window.__alloRedactSecrets(result.error)
                                        : String(result.error || '').replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted-key]').replace(/\bsk-(?:ant-|proj-|live-|test-)?[0-9A-Za-z_-]{16,}/g, '[redacted-key]').replace(/([?&#](?:key|api_?key|token|access_token|auth|allo_mbp|allo_pack)=)[^&\s#'"]+/gi, '$1[redacted]');
                                    if (status) { status.textContent = (_alloS2T("misc_modals.ui.failed", "❌ Failed:") + " ") + _safeErr; status.className = 'text-xs font-bold mt-2 text-red-800 bg-red-50 p-2.5 rounded-xl border border-red-100'; }
                                }
                            } catch (err) {
                                const _safeCatch = typeof window !== 'undefined' && typeof window.__alloRedactSecrets === 'function'
                                    ? window.__alloRedactSecrets(err && err.message ? err.message : err)
                                    : String(err && err.message ? err.message : err || '').replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted-key]').replace(/\bsk-(?:ant-|proj-|live-|test-)?[0-9A-Za-z_-]{16,}/g, '[redacted-key]').replace(/([?&#](?:key|api_?key|token|access_token|auth|allo_mbp|allo_pack)=)[^&\s#'"]+/gi, '$1[redacted]');
                                if (status) { status.textContent = (_alloS2T("misc_modals.ui.error", "❌ Error:") + " ") + _safeCatch; status.className = 'text-xs font-bold mt-2 text-red-800 bg-red-50 p-2.5 rounded-xl border border-red-100'; }
                            }
                            lockedControls.forEach(control => { control.disabled = false; });
                            btn.removeAttribute('aria-disabled');
                            btn.removeAttribute('aria-busy');
                            btn.textContent = _alloS2T("misc_modals.ui.test_connection", "🔌 Test Connection");
                        }}
                        className="flex-1 min-h-11 bg-violet-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-violet-800 transition-all motion-reduce:transition-none shadow-lg shadow-violet-200 active:scale-95 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-2"
                    >{_alloS2T("misc_modals.ui.test_connection", "🔌 Test Connection")}</button>
                    {advancedOpen && <button type="button"
                        onClick={() => {
                            clearAIBackendConfig();
                            setConfigRevision((revision) => revision + 1);
                            const p = document.getElementById('ai-backend-provider');
                            const u = document.getElementById('ai-backend-url');
                            const k = document.getElementById('ai-backend-apikey');
                            const s = document.getElementById('ai-backend-status');
                            if (p) p.value = 'gemini';
                            if (u) u.value = '';
                            if (k) k.value = '';
                            const w = document.getElementById('ai-backend-wolfram');
                            if (w) w.value = '';
                            const md = document.getElementById('ai-backend-model-default');
                            const mf = document.getElementById('ai-backend-model-fallback');
                            const mv = document.getElementById('ai-backend-model-vision');
                            const tt = document.getElementById('ai-backend-tts-provider');
                            const ig = document.getElementById('ai-backend-image-provider');
                            if (md) md.value = '';
                            if (mf) mf.value = '';
                            if (mv) mv.value = '';
                            if (tt) tt.value = 'auto';
                            if (ig) ig.value = 'auto';
                            if (s) { s.textContent = isStudentAiSetup ? _alloS2T("misc_modals.ui.disconnected_the_session_key_was_erased", "Disconnected. The session key was erased.") : _alloS2T("misc_modals.ui.reset_to_defaults_reload_page_to", "🔄 Reset to defaults — reload page to apply"); s.className = 'text-xs font-bold mt-2 text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-100'; }
                        }}
                        className="min-h-11 bg-slate-200 text-slate-800 px-4 py-2.5 rounded-xl font-bold text-sm hover:bg-slate-300 transition-all motion-reduce:transition-none active:scale-95 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700 focus-visible:ring-offset-2"
                    >
                        {isStudentAiSetup ? _alloS2T("misc_modals.ui.disconnect_erase_key", "Disconnect & erase key") : _alloS2T("misc_modals.ui.reset", "↩ Reset")}
                    </button>}
                </div>
                <div id="ai-backend-status" role="status" aria-live="polite" aria-atomic="true"></div>
                </>)}

                {advancedOpen && (<>
                {/* ─── Section 2: Model Selection ─── */}
                <div className="pt-3 border-t-2 border-violet-50">
                    <div className="flex items-center gap-2 mb-3">
                        <div className="bg-blue-100 p-1.5 rounded-lg" aria-hidden="true"><Cpu size={14} className="text-blue-600" aria-hidden="true"/></div>
                        <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider">{t('ai_backend.model_selection_header') || 'Model Selection'}</h4>
                    </div>
                    <div className="space-y-3">
                        <div>
                            <label htmlFor="ai-backend-model-default" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('ai_backend.default_model_label') || 'Default Model'} <span className="normal-case font-normal text-slate-600">{t('ai_backend.default_model_hint') || '(text generation)'}</span></label>
                            <select
                                data-help-key="ai_backend_model_select"
                                aria-label={t('ai_backend.default_model_aria') || 'Default AI model'}
                                id="ai-backend-model-default"
                                defaultValue={readAIBackendConfig().models?.default || ''}
                                onChange={(e) => {
                                    const current = readAIBackendConfig();
                                    const models = { ...(current.models || {}), default: e.target.value || undefined };
                                    if (!e.target.value) delete models.default;
                                    const next = { ...current, models };
                                    const isLocal = ['ollama', 'localai', 'lmstudio', 'alloflow-local', 'onnx-npu', 'custom'].includes(String(current.backend || ''));
                                    if (isLocal) {
                                        const helpers = typeof window !== 'undefined' ? window.AIBackendLocal : null;
                                        if (helpers && typeof helpers.buildLocalModelProfile === 'function' && models.default) {
                                            next.localModelProfile = helpers.buildLocalModelProfile({ backend: current.backend, models, modelId: models.default });
                                        } else {
                                            delete next.localModelProfile;
                                        }
                                        setConfigRevision((revision) => revision + 1);
                                    }
                                    writeAIBackendConfig(next);
                                }}
                                className="w-full min-h-11 p-2 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none text-xs font-bold text-slate-700 bg-white cursor-pointer"
                            >
                                <option value="">{t('ai_backend.auto_server_default') || 'Auto (server default)'}</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="ai-backend-model-fallback" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('ai_backend.fallback_model_label') || 'Fallback Model'} <span className="normal-case font-normal text-slate-600">{t('ai_backend.fallback_model_hint') || '(rate-limit cascade)'}</span></label>
                            <select
                                aria-label={t('ai_backend.fallback_model_aria') || 'Fallback AI model'}
                                id="ai-backend-model-fallback"
                                defaultValue={readAIBackendConfig().models?.fallback || ''}
                                onChange={(e) => {
                                    const current = readAIBackendConfig();
                                    const models = { ...(current.models || {}), fallback: e.target.value || undefined };
                                    if (!e.target.value) delete models.fallback;
                                    writeAIBackendConfig({ ...current, models });
                                }}
                                className="w-full min-h-11 p-2 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none text-xs font-bold text-slate-700 bg-white cursor-pointer"
                            >
                                <option value="">{t('ai_backend.same_as_default') || 'Same as default'}</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="ai-backend-model-vision" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('ai_backend.vision_model_label') || 'Vision Model'} <span className="normal-case font-normal text-slate-600">{t('ai_backend.vision_model_hint') || '(image analysis / OCR)'}</span></label>
                            <select
                                aria-label={t('ai_backend.vision_model_aria') || 'Vision AI model'}
                                id="ai-backend-model-vision"
                                defaultValue={readAIBackendConfig().models?.vision || ''}
                                onChange={(e) => {
                                    const current = readAIBackendConfig();
                                    const models = { ...(current.models || {}), vision: e.target.value || undefined };
                                    if (!e.target.value) delete models.vision;
                                    writeAIBackendConfig({ ...current, models }, { preserveValidation: true });
                                }}
                                className="w-full min-h-11 p-2 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none text-xs font-bold text-slate-700 bg-white cursor-pointer"
                            >
                                <option value="">{t('ai_backend.auto_vision_model') || 'Auto (match default / moondream for Ollama)'}</option>
                                {readAIBackendConfig().models?.vision ? <option value={readAIBackendConfig().models.vision}>{readAIBackendConfig().models.vision}</option> : null}
                            </select>
                        </div>
                        <p className="text-xs text-slate-700 italic"><span aria-hidden="true">💡 </span>{_alloS2T("misc_modals.ui.click_test_connection_above_to_auto", "Click \"Test Connection\" above to auto-populate available models from your backend.")}</p>
                        {!isStudentAiSetup && ['ollama', 'localai', 'lmstudio', 'alloflow-local', 'onnx-npu', 'custom'].includes(String(readAIBackendConfig().backend || 'gemini')) && (
                          <div id="ai-backend-local-options" className="mt-2 rounded-xl border-2 border-indigo-100 bg-indigo-50/50 p-3 space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-black text-indigo-900 uppercase tracking-wider">{_alloS2T("misc_modals.ui.local_model_tools", "Local Model Tools")}</span>
                                  <button
                                      type="button"
                                      id="ai-backend-local-probe-btn"
                                      onClick={async () => {
                                          const probeBtn = document.getElementById('ai-backend-local-probe-btn');
                                          const probeOut = document.getElementById('ai-backend-local-probe-result');
                                          if (!probeBtn || probeBtn.disabled) return;
                                          probeBtn.disabled = true;
                                          probeBtn.textContent = _alloS2T("misc_modals.ui.checking", "⏳ Checking...");
                                          if (probeOut) probeOut.textContent = _alloS2T("misc_modals.ui.running_3_quick_local_capability_checks", "Running 3 quick local capability checks (text, JSON, nested JSON)...");
                                          try {
                                              const provider = createAIProviderFromSettings(readAIBackendConfig());
                                              if (!provider || typeof provider.probeLocalCapabilities !== 'function') {
                                                  throw new Error('Local capability check is unavailable on this build.');
                                              }
                                              const probe = await provider.probeLocalCapabilities();
                                              if (probe && probe.localModelProfile) {
                                                  const latest = readAIBackendConfig();
                                                  writeAIBackendConfig({ ...latest, localModelProfile: probe.localModelProfile }, { preserveValidation: true });
                                                  try { if (typeof window._upgradeGeminiAPI === 'function') window._upgradeGeminiAPI(); } catch (_) {}
                                              }
                                              if (probeOut) {
                                                  const detailLines = (probe.tests || []).map((item) => (item.ok ? '✓ ' : '✗ ') + item.label + ' (' + item.latencyMs + ' ms)');
                                                  const ctxNote = probe.localModelProfile ? (' · ctx ' + probe.localModelProfile.contextWindow) : '';
                                                  probeOut.textContent = (probe.summary || _alloS2T("misc_modals.ui.check_finished", "Check finished.")) + ctxNote + (detailLines.length ? ' — ' + detailLines.join(' | ') : '');
                                              }
                                          } catch (err) {
                                              if (probeOut) probeOut.textContent = (_alloS2T("misc_modals.ui.check_failed", "Check failed:") + " ") + (err && err.message ? err.message : String(err));
                                          } finally {
                                              probeBtn.disabled = false;
                                              probeBtn.textContent = _alloS2T("misc_modals.ui.run_local_model_check", "Run local model check");
                                          }
                                      }}
                                      className="min-h-11 rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-60"
                                  >{_alloS2T("misc_modals.ui.run_local_model_check", "Run local model check")}</button>
                              </div>
                              <p id="ai-backend-local-probe-result" role="status" aria-live="polite" className="text-xs text-indigo-900 leading-relaxed">
                                  {(() => {
                                      const lp = readAIBackendConfig().localModelProfile;
                                      if (!lp) return 'Tests plain text, strict JSON, and nested JSON on your active local server so AlloFlow adapts automatically.';
                                      const ts = lp.taskSupport || {};
                                      const statusTxt = ts.total ? ('Last check: ' + ts.passed + '/' + ts.total + ' passed') : 'Not checked yet';
                                      return statusTxt + ' · ctx ' + Number(lp.contextWindow || 4096) + (lp.vision ? ' · vision' : '');
                                  })()}
                              </p>
                              <label htmlFor="ai-backend-local-schema-toggle" className="flex items-start gap-2 cursor-pointer pt-1 border-t border-indigo-100">
                                  <input
                                      id="ai-backend-local-schema-toggle"
                                      type="checkbox"
                                      className="mt-0.5 h-4 w-4 shrink-0 accent-indigo-600"
                                      defaultChecked={(() => { try { return localStorage.getItem('alloflow_local_json_schema') === '1'; } catch (_) { return false; } })()}
                                      onChange={(e) => {
                                          try {
                                              if (e.target.checked) localStorage.setItem('alloflow_local_json_schema', '1');
                                              else localStorage.removeItem('alloflow_local_json_schema');
                                          } catch (_) {}
                                      }}
                                  />
                                  <span className="text-xs text-indigo-950 leading-relaxed">
                                      <strong>{_alloS2T("misc_modals.ui.constrained_json_schema_decoding", "Constrained JSON schema decoding")}</strong> {_alloS2T("misc_modals.ui.llama_cpp_lm_studio_ollama_enforces", "(llama.cpp / LM Studio / Ollama). Enforces exact output keys for 11 supported local resources (glossary, FAQ, brainstorm, lesson plan, visual organizer, sentence frames, timeline, concept sort, adventure, persona, simulation guide).")}</span>
                              </label>
                          </div>
                        )}
                    </div>
                </div>

                {/* ─── Section 3: TTS Provider ─── */}
                <div className="pt-3 border-t-2 border-violet-50">
                    <div className="flex items-center gap-2 mb-3">
                        <div className="bg-emerald-100 p-1.5 rounded-lg" aria-hidden="true"><Headphones size={14} className="text-emerald-600" aria-hidden="true"/></div>
                        <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider">{_alloS2T("misc_modals.ui.text_to_speech", "Text-to-Speech")}</h4>
                    </div>
                    <select
                        data-help-key="ai_backend_tts_provider_select"
                        aria-label={t('ai_backend.tts_provider_aria') || 'Text-to-speech provider'}
                        id="ai-backend-tts-provider"
                        defaultValue={readAIBackendConfig().ttsProvider || 'auto'}
                        onChange={(e) => {
                            const current = readAIBackendConfig();
                            writeAIBackendConfig({ ...current, ttsProvider: e.target.value }, { preserveValidation: true });
                        }}
                        className="w-full min-h-11 p-2 border-2 border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 outline-none text-xs font-bold text-slate-700 bg-white cursor-pointer"
                    >
                        <option value="auto">{_alloS2T("misc_modals.ui.auto_match_backend", "🔄 Auto (match backend)")}</option>
                        <option value="gemini">{_alloS2T("misc_modals.ui.gemini_cloud_tts", "✨ Gemini Cloud TTS")}</option>
                        <option value="local">{_alloS2T("misc_modals.ui.local_tts_kokoro_edge_tts_cascade", "🖥️ Local TTS (Kokoro → Edge TTS cascade)")}</option>
                        <option value="browser">{_alloS2T("misc_modals.ui.browser_built_in_speechsynthesis", "🌐 Browser Built-in (speechSynthesis)")}</option>
                        <option value="off">{_alloS2T("misc_modals.ui.off_disable_narration", "🔇 Off (disable narration)")}</option>
                    </select>
                    <div className="mt-2 bg-emerald-50 p-2 rounded-lg border border-emerald-100">
                        <p className="text-xs text-emerald-800 font-medium leading-relaxed">
                            <strong>{_alloS2T("misc_modals.ui.auto", "Auto:")}</strong> {_alloS2T("misc_modals.ui.gemini_voices_for_cloud_backends_edge", "Gemini voices for cloud backends, Edge TTS voices for local backends. Narrator voice selection is in the header bar (🎧 button).")}</p>
                        <p className="text-xs text-emerald-800 mt-1">
                            <strong>{t('ai_backend.local_cascade_label') || 'Local cascade:'}</strong> {_alloS2T("misc_modals.ui.kokoro_8880_8_langs_edge_tts", "Kokoro (:8880, 8 langs) → Edge TTS (:5500, 40+ langs) → Browser fallback")}</p>
                    </div>
                </div>

                {/* ─── Section 4: Image Generation ─── */}
                <div className="pt-3 border-t-2 border-violet-50">
                    <div className="flex items-center gap-2 mb-3">
                        <div className="bg-amber-100 p-1.5 rounded-lg" aria-hidden="true"><ImageIcon size={14} className="text-amber-600" aria-hidden="true"/></div>
                        <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider">{t('ai_backend.image_generation_header') || 'Image Generation'}</h4>
                    </div>
                    <select
                        aria-label={t('ai_backend.image_provider_aria') || 'Image generation provider'}
                        id="ai-backend-image-provider"
                        defaultValue={readAIBackendConfig().imageProvider || 'auto'}
                        onChange={(e) => {
                            const current = readAIBackendConfig();
                            writeAIBackendConfig({ ...current, imageProvider: e.target.value }, { preserveValidation: true });
                            setConfigRevision((revision) => revision + 1);
                        }}
                        className="w-full min-h-11 p-2 border-2 border-slate-200 rounded-xl focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20 outline-none text-xs font-bold text-slate-700 bg-white cursor-pointer"
                    >
                        <option value="auto">{_alloS2T("misc_modals.ui.auto_match_backend", "🔄 Auto (match backend)")}</option>
                        <option value="sd-local">{_alloS2T("misc_modals.ui.sd_turbo_this_computer_no_account", "🏫 SD-Turbo (this computer — no account)")}</option>
                        <option value="sana">{_alloS2T("misc_modals.ui.sana_sprint_local_gpu_token_required", "🎨 SANA-Sprint (Local GPU — token required)")}</option>
                        <option value="imagen">{_alloS2T("misc_modals.ui.imagen_4_0_google_cloud", "🎨 Imagen 4.0 (Google Cloud)")}</option>
                        <option value="openai">{_alloS2T("misc_modals.ui.openai_images_api_key", "🎨 OpenAI (gpt-image-1 — API key)")}</option>
                        <option value="flux">{_alloS2T("misc_modals.ui.flux_local_port_7860", "🖼️ FLUX (Local — port 7860)")}</option>
                        <option value="off">{_alloS2T("misc_modals.ui.off_disable_image_generation", "🚫 Off (disable image generation)")}</option>
                    </select>
                    <div className="mt-2">
                        <label htmlFor="ai-backend-image-apikey" className="block text-xs font-bold text-slate-600 mb-1">
                            {_alloS2T("misc_modals.ui.separate_image_api_key_optional", "Separate Image API Key (optional — e.g. Claude text + Gemini or OpenAI images)")}
                        </label>
                        <input
                            id="ai-backend-image-apikey"
                            aria-describedby={isStudentAiSetup ? undefined : (usesGeminiImages ? 'ai-backend-key-terms ai-backend-gemini-terms' : 'ai-backend-key-terms')}
                            type="password"
                            autoComplete="off"
                            defaultValue={readAIBackendConfig().imageApiKey || ''}
                            placeholder={_alloS2T("misc_modals.ui.separate_image_api_key_placeholder", "Leave blank to reuse your main API key")}
                            onChange={(e) => {
                                const current = readAIBackendConfig();
                                writeAIBackendConfig({ ...current, imageApiKey: e.target.value.trim() }, { preserveValidation: true });
                            }}
                            className="w-full min-h-11 px-2.5 py-1.5 border-2 border-slate-200 rounded-xl focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20 outline-none text-xs font-mono text-slate-700 bg-white"
                        />
                    </div>
                    <div className="mt-2 bg-amber-50 p-2 rounded-lg border border-amber-100">
                        <p className="text-xs text-amber-900 font-medium leading-relaxed">
                            <strong>{_alloS2T("misc_modals.ui.imagen", "Imagen:")}</strong> {_alloS2T("misc_modals.ui.google_cloud_requires_blaze_plan_high", "Google Cloud (requires Blaze plan). High quality, fast.")}</p>
                        <p className="text-xs text-amber-800 mt-1">
                            <strong>{_alloS2T("misc_modals.ui.sana_sprint_flux", "SANA-Sprint / FLUX:")}</strong> {_alloS2T("misc_modals.ui.self_hosted_local_gpu_image_servers", "Self-hosted local GPU image servers (managed in Desktop Command Center or at localhost:7860). No cloud dependency.")}</p>
                    </div>
                </div>

                {/* ─── Section 5: AI Model Diagnostics (shared with Canvas modal) ─── */}
                {!isStudentAiSetup && !diagnosticsBlocked && <AllobotSearchSettings t={t} />}
                {!isStudentAiSetup && !diagnosticsBlocked && <ModelDiagnosticsSection t={t} _isCanvasEnv={_isCanvasEnv} GEMINI_MODELS={GEMINI_MODELS} />}
                {!isStudentAiSetup && !diagnosticsBlocked && <PlatformDiagnosticsSection t={t} onCloseModal={() => { if (typeof setShowAIBackendModal === 'function') setShowAIBackendModal(false); }} />}

                {/* ─── Section 6: Device Storage (parity with the Canvas Advanced
                     Settings modal, 2026-07-14) — opens the on-device storage
                     manager (review/export/erase). On this deployed surface the
                     backend is the app origin's own IndexedDB; same panel. */}
                <div id="ai-backend-device-storage-section" className="border-t border-slate-100 pt-4">
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">{t('canvas_settings.device_storage_label') || 'Device Storage'}</label>
                    <p className="text-xs text-slate-700 mb-2">{t('canvas_settings.device_storage_hint') || 'Work and settings are saved on this device only — nothing goes to a server. Review, export, or erase what is stored here.'}</p>
                    <button type="button"
                        onClick={openDeviceStorageManager}
                        className="min-h-11 bg-white text-violet-800 border-2 border-violet-200 px-4 py-2 rounded-xl font-bold text-sm hover:bg-violet-50 transition-colors motion-reduce:transition-none active:scale-95 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-2"
                    >
                        <span aria-hidden="true">🔌 </span>{t('canvas_settings.device_storage_btn') || 'Manage device storage'}
                    </button>
                </div>

                {/* ─── Section 7: Diagnostics & logs (2026-07-20) — always-available
                     entry into the Error Reporter panel. The red badge only appears
                     AFTER an error is captured, but a stuck read-aloud rarely throws;
                     opening from here reaches the errors log AND the read-aloud/TTS
                     trace tab with zero captured errors. */}
                {(() => {
                  var repCheck = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.ErrorReporter;
                  if (repCheck && typeof repCheck.canReport === 'function' && !repCheck.canReport()) return null;
                  return (
                <div id="ai-backend-diagnostics-section" className="border-t border-slate-100 pt-4">
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">{t('canvas_settings.diagnostics_label') || 'Diagnostics & Logs'}</label>
                    <p className="text-xs text-slate-700 mb-2">{t('canvas_settings.diagnostics_hint') || 'View captured errors and the read-aloud (text-to-speech) activity trace — useful when audio stalls without a visible error.'}</p>
                    <button type="button"
                        onClick={() => {
                            if (typeof window.__alloOpenDiagnosticsLog !== 'function') return;
                            let hasErrors = false;
                            try { hasErrors = (window.AlloModules.ErrorReporter.getBuffer() || []).length > 0; } catch (e) {}
                            if (typeof setShowAIBackendModal === 'function') setShowAIBackendModal(false);
                            window.__alloOpenDiagnosticsLog(hasErrors ? 'errors' : 'tts');
                        }}
                        className="min-h-11 bg-white text-violet-800 border-2 border-violet-200 px-4 py-2 rounded-xl font-bold text-sm hover:bg-violet-50 transition-colors motion-reduce:transition-none active:scale-95 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700 focus-visible:ring-offset-2"
                    >
                        <span aria-hidden="true">🩺 </span>{t('canvas_settings.diagnostics_btn') || 'Open error & read-aloud log'}
                    </button>
                </div>
                  );
                })()}

                {/* ─── Active Config Summary ─── */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <p className="text-xs text-slate-700 font-medium leading-relaxed">
                        <strong className="text-slate-800">{_alloS2T("misc_modals.ui.active", "Active:")}</strong>{' '}
                        {(() => { try { const c = readAIBackendConfig(); return c.backend ? (c.backend.charAt(0).toUpperCase() + c.backend.slice(1)) + (c.baseUrl ? ' → ' + c.baseUrl : '') : 'Gemini (default)'; } catch { return 'Gemini (default)'; } })()}
                    </p>
                    {!isStudentAiSetup && <p className="text-xs text-slate-700 font-medium mt-1"><span aria-hidden="true">⚡ </span>{t('ai_backend.reload_after_change') || 'Reload page after changing backend to apply.'}</p>}
                    {isStudentAiSetup && <p className="text-xs text-slate-700 font-medium mt-1">{t('ai_backend.student_verified_note') || 'Verified connections enable text AI only for this browser tab. Media generation stays off unless separately verified.'}</p>}
                </div>
                </>)}

                {/* ─── Advanced settings disclosure (teachers only; students keep
                     their fixed trimmed layout) ─── */}
                {!isStudentAiSetup && (
                  <button
                      data-help-key="ai_backend_advanced_toggle"
                      type="button"
                      aria-expanded={advancedOpen}
                      onClick={() => { setGuidedReady(false); setAdvancedOpen((v) => !v); }}
                      className="w-full min-h-11 flex items-center justify-center gap-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-violet-700 hover:bg-violet-50/50 border-t border-slate-100 pt-3 pb-2 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-700"
                  >
                      <span aria-hidden="true" className={'inline-block transition-transform motion-reduce:transition-none ' + (advancedOpen ? 'rotate-180' : '')}>▼</span>
                      {advancedOpen ? (t('ai_backend.advanced_toggle_close') || 'Back to guided setup') : (t('ai_backend.advanced_toggle') || 'Advanced settings')}
                  </button>
                )}
            </div>
          </div>
        </div>
  );
}

function KeyboardShortcutsModal({ isOpen, onClose, theme = 'light', activeView = '', t }) {
  const dialogRef = React.useRef(null);
  const closeBtnRef = React.useRef(null);
  const prevFocusRef = React.useRef(null);
  const tx = (key, fallback) => {
    try {
      const val = typeof t === 'function' ? t(key) : '';
      return (typeof val === 'string' && val.trim() && val !== key) ? val : fallback;
    } catch (_) {
      return fallback;
    }
  };

  React.useEffect(() => {
    if (!isOpen) return undefined;
    prevFocusRef.current = document.activeElement;
    const raf = requestAnimationFrame(() => {
      try { closeBtnRef.current?.focus(); } catch (_) {}
    });
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (typeof onClose === 'function') onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(dialogRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
          .filter((el) => !el.disabled && el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKeyDown, true);
      const prev = prevFocusRef.current;
      if (prev && prev.isConnected && typeof prev.focus === 'function') {
        try { prev.focus(); } catch (_) {}
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isContrast = theme === 'contrast' || theme === 'highContrast';
  const isDark = theme === 'dark';
  const panelCls = isContrast
    ? 'bg-black text-yellow-300 border-2 border-yellow-400'
    : isDark
      ? 'bg-slate-900 text-slate-100 border border-slate-700'
      : 'bg-white text-slate-900 border border-slate-200';
  const headerCls = isContrast
    ? 'border-b-2 border-yellow-400'
    : isDark
      ? 'border-b border-slate-800'
      : 'border-b border-slate-200';
  const cardCls = isContrast
    ? 'bg-black border border-yellow-400/70'
    : isDark
      ? 'bg-slate-800/70 border border-slate-700'
      : 'bg-slate-50 border border-slate-200';
  const headingCls = isContrast
    ? 'text-yellow-400'
    : isDark
      ? 'text-indigo-300'
      : 'text-indigo-800';
  const descCls = isContrast
    ? 'text-white'
    : isDark
      ? 'text-slate-200'
      : 'text-slate-700';
  const kbdCls = isContrast
    ? 'bg-black text-yellow-300 border border-yellow-400'
    : isDark
      ? 'bg-slate-950 text-slate-100 border border-slate-600'
      : 'bg-white text-slate-800 border border-slate-300 shadow-sm';

  const viewContextMap = {
    simplified: {
      id: 'simplified',
      title: tx('shortcuts.context_reader', 'In this view — Adapted Text & Reader'),
      items: [
        { keys: 'Space', desc: tx('shortcuts.play_pause', 'Play or pause read-aloud') },
        { keys: '← / →', desc: tx('shortcuts.prev_next_sentence', 'Previous or next sentence') },
        { keys: 'Home / End', desc: tx('shortcuts.start_end', 'Jump to first or last sentence') },
        { keys: 'Shift + F', desc: tx('shortcuts.focus_mode', 'Toggle Focus Mode') },
      ],
    },
    glossary: {
      id: 'glossary',
      title: tx('shortcuts.context_glossary', 'In this view — Glossary & Flashcards'),
      items: [
        { keys: 'Space', desc: tx('shortcuts.flip_card', 'Flip flashcard') },
        { keys: '← / →', desc: tx('shortcuts.prev_next_card', 'Previous or next flashcard') },
        { keys: 'A / P', desc: tx('shortcuts.play_card_audio', 'Play flashcard audio') },
        { keys: 'G / 1 · R / 2', desc: tx('shortcuts.mark_card', 'Mark card Got it (G/1) or Review again (R/2)') },
      ],
    },
    dbq: {
      id: 'dbq',
      title: tx('shortcuts.context_dbq', 'In this view — DBQ Packet'),
      items: [
        { keys: 'Alt + 1–4', desc: tx('shortcuts.dbq_tabs', 'Jump directly to Docs, Corroborate, Essay, or Rubric') },
        { keys: '← / →', desc: tx('shortcuts.tablist_arrows', 'Move across DBQ section tabs') },
      ],
    },
    quiz: {
      id: 'quiz',
      title: tx('shortcuts.context_quiz', 'In this view — Quiz & Assessment'),
      items: [
        { keys: 'Tab / Shift+Tab', desc: tx('shortcuts.quiz_nav', 'Move between questions, flag toggles, and Next unanswered') },
        { keys: 'Space / Enter', desc: tx('shortcuts.quiz_select', 'Select an answer choice or check response') },
      ],
    },
    'concept-sort': {
      id: 'concept-sort',
      title: tx('shortcuts.context_sort', 'In this view — Concept Sort'),
      items: [
        { keys: 'Enter / Space', desc: tx('shortcuts.select_sort_card', 'Pick up or drop a Concept Sort card') },
        { keys: 'Esc', desc: tx('shortcuts.cancel_sort_pick', 'Cancel picking up a card') },
      ],
    },
    math: {
      id: 'math',
      title: tx('shortcuts.context_math', 'In this view — Math Practice'),
      items: [
        { keys: 'Enter', desc: tx('shortcuts.math_check', 'Submit or check the current math step') },
        { keys: 'Tab', desc: tx('shortcuts.math_nav', 'Move across problem stepper pills and Next unanswered') },
      ],
    },
  };
  const contextGroup = activeView && viewContextMap[activeView] ? viewContextMap[activeView] : null;
  const contextCardCls = isContrast
    ? 'bg-black border-2 border-yellow-400'
    : isDark
      ? 'bg-indigo-950/70 border-2 border-indigo-400'
      : 'bg-indigo-50 border-2 border-indigo-300';

  const groups = [
    {
      title: tx('shortcuts.group_workspace', 'Workspace & Navigation'),
      items: [
        { keys: 'Ctrl / ⌘ + K', desc: tx('shortcuts.quick_jump', 'Open Quick Jump / Command Palette') },
        { keys: 'Ctrl / ⌘ + /', desc: tx('shortcuts.open_modal', 'Open or close Keyboard Shortcuts') },
        { keys: '?', desc: tx('shortcuts.help_mode', 'Toggle Help Mode ("What does this do?")') },
        { keys: 'Esc', desc: tx('shortcuts.escape', 'Close dialog or exit Focus Mode') },
      ],
    },
    {
      title: tx('shortcuts.group_reader', 'Immersive Reader & Audio'),
      items: [
        { keys: 'Space', desc: tx('shortcuts.play_pause', 'Play or pause read-aloud') },
        { keys: '← / →', desc: tx('shortcuts.prev_next_sentence', 'Previous or next sentence') },
        { keys: 'Home / End', desc: tx('shortcuts.start_end', 'Jump to first or last sentence') },
        { keys: 'Esc', desc: tx('shortcuts.exit_reader', 'Exit Immersive Reader') },
      ],
    },
    {
      title: tx('shortcuts.group_activities', 'Flashcards & Activities'),
      items: [
        { keys: 'Space', desc: tx('shortcuts.flip_card', 'Flip flashcard') },
        { keys: '← / →', desc: tx('shortcuts.prev_next_card', 'Previous or next flashcard') },
        { keys: 'A / P', desc: tx('shortcuts.play_card_audio', 'Play flashcard audio') },
        { keys: 'G / 1 · R / 2', desc: tx('shortcuts.mark_card', 'Mark card Got it (G/1) or Review again (R/2)') },
        { keys: 'Enter', desc: tx('shortcuts.select_sort_card', 'Pick up or drop a Concept Sort card') },
      ],
    },
    {
      title: tx('shortcuts.group_builder', 'Document Builder'),
      items: [
        { keys: 'Alt + Q', desc: tx('shortcuts.builder_toolbar', 'Focus the live preview editing toolbar') },
        { keys: 'Esc', desc: tx('shortcuts.builder_close', 'Close preview or formatting popover') },
      ],
    },
  ];

  return (
    <div
      className="no-print print:hidden fixed inset-0 z-[280] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      onClick={(e) => { if (e.target === e.currentTarget && typeof onClose === 'function') onClose(); }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="allo-keyboard-shortcuts-title"
        data-keyboard-shortcuts-modal="true"
        className={`w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden ${panelCls}`}
      >
        <div className={`flex items-center justify-between gap-3 px-5 py-4 ${headerCls}`}>
          <div>
            <h2 id="allo-keyboard-shortcuts-title" className="text-lg font-black">
              {tx('shortcuts.title', 'Keyboard Shortcuts')}
            </h2>
            <p className={`text-xs mt-0.5 ${descCls}`}>
              {tx('shortcuts.subtitle', 'Quick keys for navigating AlloFlow, reading aloud, and practicing.')}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            data-keyboard-shortcuts-close="true"
            onClick={onClose}
            aria-label={tx('common.close', 'Close')}
            className={`min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl px-3 font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${isContrast ? 'border-2 border-yellow-400 text-yellow-300 hover:bg-yellow-400/20' : isDark ? 'border border-slate-700 text-slate-200 hover:bg-slate-800' : 'border border-slate-200 text-slate-700 hover:bg-slate-100'}`}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-y-auto p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {contextGroup && (
            <section data-shortcuts-context-group={contextGroup.id} className={`sm:col-span-2 rounded-xl p-3.5 ${contextCardCls}`}>
              <h3 className={`text-xs font-black uppercase tracking-wider mb-2.5 ${headingCls}`}>{contextGroup.title}</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {contextGroup.items.map((item) => (
                  <div key={item.keys + item.desc} className="flex items-center justify-between gap-2 text-xs">
                    <dt className={`leading-snug ${descCls}`}>{item.desc}</dt>
                    <dd className="shrink-0">
                      <kbd className={`inline-block rounded-md px-2 py-0.5 font-mono text-xs font-bold whitespace-nowrap ${kbdCls}`}>
                        {item.keys}
                      </kbd>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {groups.map((group) => (
            <section key={group.title} className={`rounded-xl p-3.5 ${cardCls}`}>
              <h3 className={`text-xs font-black uppercase tracking-wider mb-2.5 ${headingCls}`}>{group.title}</h3>
              <dl className="space-y-2">
                {group.items.map((item) => (
                  <div key={item.keys + item.desc} className="flex items-center justify-between gap-2 text-xs">
                    <dt className={`leading-snug ${descCls}`}>{item.desc}</dt>
                    <dd className="shrink-0">
                      <kbd className={`inline-block rounded-md px-2 py-0.5 font-mono text-xs font-bold whitespace-nowrap ${kbdCls}`}>
                        {item.keys}
                      </kbd>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
