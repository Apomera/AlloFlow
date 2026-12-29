var _alloW2PropT = null;
function tr(key, fallback, params) {
  var fn = (typeof _alloW2PropT === 'function' ? _alloW2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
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
function _ensureSharedActivityA11yCss() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
    if (document.getElementById('allo-shared-activity-a11y-css')) return;
    const style = document.createElement('style');
    style.id = 'allo-shared-activity-a11y-css';
    const SC = '[data-shared-activity]';
    const RT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
    const DARK = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
    const HC = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
    const on = (ps, suf) => ps.map((p) => `${p} ${SC}${suf}`).join(', ');
    style.textContent =
        '[data-shared-activity] button,[data-shared-activity] [role="button"],[data-shared-activity] summary,[data-shared-activity] a,[data-shared-activity] input,[data-shared-activity] select,[data-shared-activity] textarea{touch-action:manipulation;}' +
        '[data-shared-activity] button:focus-visible,[data-shared-activity] [role="button"]:focus-visible,[data-shared-activity] summary:focus-visible,[data-shared-activity] a:focus-visible,[data-shared-activity] input:focus-visible,[data-shared-activity] select:focus-visible,[data-shared-activity] textarea:focus-visible,[data-shared-activity] [tabindex="0"]:focus-visible{outline:2px solid #0284c7 !important;outline-offset:2px !important;}' +
        '@media (forced-colors: active){[data-shared-activity] button:focus-visible,[data-shared-activity] [role="button"]:focus-visible,[data-shared-activity] summary:focus-visible,[data-shared-activity] a:focus-visible,[data-shared-activity] input:focus-visible,[data-shared-activity] select:focus-visible,[data-shared-activity] textarea:focus-visible,[data-shared-activity] [tabindex="0"]:focus-visible{outline:2px solid Highlight !important;outline-offset:2px;}[data-shared-activity] button[aria-pressed="true"]{background:Highlight !important;color:HighlightText !important;border:2px solid Highlight !important;forced-color-adjust:none;}[data-shared-activity] label:has(input[type="radio"]:checked){border:2px solid Highlight !important;outline:2px solid Highlight;}[data-shared-activity] [role="progressbar"]{border:1px solid CanvasText;}[data-shared-activity] [role="progressbar"] > div{background:Highlight !important;forced-color-adjust:none;}}' +
        '@media (prefers-reduced-motion: reduce){[data-shared-activity] *,[data-shared-activity] *::before,[data-shared-activity] *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}' +
        '@media screen{' +
        `${RT} ${SC}{background:var(--allo-rt-surface,#faf5eb) !important;background-color:var(--allo-rt-surface,#faf5eb) !important;border-color:var(--allo-rt-border,#cbd5e1) !important;color:var(--allo-rt-fg,#1f2937) !important;}` +
        `${RT} ${SC} :where(div,section,article,aside,header,footer,li,details,label,p,span):is([class*="bg-"],[style*="background"]):not([role="progressbar"] > div):not([class*="bg-sky-7"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]):not([class*="bg-red-7"]){background:var(--allo-rt-surface-raised,#fffdf8) !important;background-color:var(--allo-rt-surface-raised,#fffdf8) !important;background-image:none !important;border-color:var(--allo-rt-border,#cbd5e1) !important;color:var(--allo-rt-fg,#1f2937) !important;}` +
        `${RT} ${SC} :where(h1,h2,h3,h4,p,span,label,li,strong,small,summary,div):not(.text-white){color:var(--allo-rt-fg,#1f2937) !important;}` +
        `${RT} ${SC} :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea){background:var(--allo-rt-control,var(--allo-rt-surface-raised,#fffdf8)) !important;color:var(--allo-rt-fg,#1f2937) !important;border-color:var(--allo-rt-border,#94a3b8) !important;}` +
        `${RT} ${SC} button:not([class*="bg-sky-7"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]):not([class*="bg-red-7"]):not([class*="bg-slate-9"]){background:var(--allo-rt-control,var(--allo-rt-surface-raised,#fffdf8)) !important;color:var(--allo-rt-fg,#1f2937) !important;border-color:var(--allo-rt-border,#94a3b8) !important;}` +
        `${RT} ${SC} button:is([class*="bg-sky-7"],[class*="bg-indigo-7"],[class*="bg-slate-9"]){background:#0369a1 !important;color:#ffffff !important;border-color:#075985 !important;}` +
        `${RT} ${SC} :where([class*="bg-sky-7"],[class*="bg-indigo-7"],[class*="bg-emerald-7"],[class*="bg-red-7"]),${RT} ${SC} :where([class*="bg-sky-7"],[class*="bg-indigo-7"],[class*="bg-emerald-7"],[class*="bg-red-7"]) *{color:#ffffff !important;}` +
        `${on(DARK, '')}{background:#0f172a !important;background-color:#0f172a !important;border-color:#334155 !important;color:#f1f5f9 !important;color-scheme:dark;}` +
        `${on(DARK, ' :where(div,section,article,aside,header,footer,li,details,label,p,span):is([class*="bg-"],[style*="background"]):not([role="progressbar"] > div):not([class*="bg-sky-7"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]):not([class*="bg-red-7"])')}{background:#1e293b !important;background-color:#1e293b !important;background-image:none !important;border-color:#475569 !important;color:#f1f5f9 !important;}` +
        `${on(DARK, ' :where(h1,h2,h3,h4,p,span,label,li,strong,small,summary,div):not(.text-white)')}{color:#f1f5f9 !important;}` +
        `${on(DARK, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea)')}{background:#020617 !important;color:#f8fafc !important;border-color:#64748b !important;}` +
        `${on(DARK, ' button:not([class*="bg-sky-7"]):not([class*="bg-indigo-7"]):not([class*="bg-emerald-7"]):not([class*="bg-red-7"])')}{background:#1e293b !important;color:#f8fafc !important;border-color:#64748b !important;}` +
        `${on(DARK, ' button:is([class*="bg-sky-7"],[class*="bg-indigo-7"])')}{background:#0369a1 !important;color:#ffffff !important;border-color:#38bdf8 !important;}` +
        `${on(DARK, ' :where([class*="bg-sky-7"],[class*="bg-indigo-7"],[class*="bg-emerald-7"],[class*="bg-red-7"])')},${on(DARK, ' :where([class*="bg-sky-7"],[class*="bg-indigo-7"],[class*="bg-emerald-7"],[class*="bg-red-7"]) *')}{color:#ffffff !important;}` +
        `${on(HC, '')},${on(HC, ' :where(div,section,article,aside,header,footer,li,details,label,p,span):is([class*="bg-"],[style*="background"]):not([role="progressbar"] > div)')}{background:#000000 !important;background-color:#000000 !important;background-image:none !important;border:2px solid #ffff00 !important;color:#ffffff !important;color-scheme:dark;}` +
        `${on(HC, ' :where(h1,h2,h3,h4,p,span,label,li,strong,small,summary,div)')}{color:#ffffff !important;}` +
        `${on(HC, ' :where(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea)')}{background:#000000 !important;color:#ffffff !important;border:2px solid #ffff00 !important;}` +
        `${on(HC, ' button')}{background:#000000 !important;background-image:none !important;color:#ffff00 !important;border:2px solid #ffff00 !important;}` +
        `${on(HC, ' button *')}{color:#ffff00 !important;}` +
        `${on(HC, ' button[aria-pressed="true"]')}{box-shadow:inset 0 0 0 2px #ffff00 !important;}` +
        `${on(HC, ' :focus-visible')}{outline:3px solid #ffff00 !important;outline-offset:2px !important;}` +
        '}';
    document.head.appendChild(style);
}
_ensureSharedActivityA11yCss();

function _alloSanitizeDisplayText(raw, maxLen = 40) {
    return String(raw == null ? '' : raw).replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, maxLen);
}

const _SHARED_ACTIVITY_CRISIS_RE = /\b(?:kill(?:ing)?\s+my\s*self|end(?:ing)?\s+my\s+life|end\s+it\s+all|take\s+my\s+(?:own\s+)?life|want\s+to\s+die|wanna\s+die|wish\s+i\s+(?:were|was)\s+dead|don'?t\s+(?:want\s+to|wanna)\s+(?:live|be\s+alive|be\s+here)|do\s+not\s+want\s+to\s+(?:live|be\s+alive|be\s+here)|better\s+off\s+dead|no\s+reason\s+to\s+live|commit\s+suicide|suicid(?:e|al)|kms|unaliv(?:e|ing)\s+myself|hurt(?:ing)?\s+myself|harm(?:ing)?\s+myself|self[\s-]?harm|cut(?:ting)?\s+myself|slit\s+my\s+wrists?|hang(?:ing)?\s+myself|shoot\s+myself|burn(?:ing)?\s+myself|jump\s+off\s+a\s+(?:bridge|roof|building)|overdos(?:e|ing)|shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|weapon|knife)|bomb\s+(?:the\s+|my\s+)?school|plant\s+a\s+bomb|make\s+a\s+bomb|being\s+abused|abusing\s+me|beats\s+me|not\s+safe\s+at\s+home|(?:he|she|they)\s+hits\s+me|molest(?:ed|ing)?|rap(?:e|ed|ing))\b/i;

function _screenSharedActivityCrisis(rawText) {
    let s = String(rawText == null ? '' : rawText).slice(0, 20000);
    try { s = s.normalize('NFKC'); } catch (_) {}
    s = s
        .replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '')
        .replace(/[\u2018\u2019\u02BC\uFF07]/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
    if (!s) return false;
    try {
        const checker = typeof window !== 'undefined' && (
            window.SafetyContentChecker
            || window.AlloModules?.SafetyChecker
            || window.AlloModules?.SafetyContentChecker
            || window.__alloShared?.SafetyContentChecker
        );
        if (checker && typeof checker.check === 'function') {
            const res = checker.check(s);
            const flags = Array.isArray(res) ? res : (res && typeof res === 'object' ? [res] : []);
            if (flags.some((f) => f && (
                f.severity === 'critical' || f.severity === 'crisis' || f.level === 'critical'
                || f.category === 'self_harm' || f.category === 'harm_to_others' || f.category === 'abuse_disclosure'
                || f.blocked === true || f.crisis === true
            ))) return true;
        }
        if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.scanForCrisis === 'function') {
            const scan = window.SelHub.scanForCrisis(s);
            if (scan && scan.triggered) return true;
        }
    } catch (_) {}
    return _SHARED_ACTIVITY_CRISIS_RE.test(s);
}

function SharedActivityCrisisAlert({ onDismiss }) {
    return (
        <div role="alert" aria-live="assertive" data-shared-activity-crisis-alert="true" className="mt-3 rounded-xl border-2 border-rose-500 bg-rose-50 p-3 text-xs text-rose-950">
            <p className="font-black text-rose-900">
                {tr("shared_activity.ui.crisis_support_title", "Your safety matters. This message was not posted to the class.")}
            </p>
            <p className="mt-1 leading-relaxed">
                {tr("shared_activity.ui.crisis_support_body", "If you or someone you know is hurting or unsafe, please talk with a trusted adult at school or reach out right now:")}
            </p>
            <ul className="mt-2 space-y-1 font-bold">
                <li>
                    <a href="tel:988" className="inline-flex min-h-11 items-center underline text-rose-900">
                        {tr("shared_activity.ui.crisis_support_988", "Call or text 988 — Suicide & Crisis Lifeline (24/7, free, confidential)")}
                    </a>
                </li>
                <li>
                    <a href="sms:741741?&body=HOME" className="inline-flex min-h-11 items-center underline text-rose-900">
                        {tr("shared_activity.ui.crisis_support_741741", "Text HOME to 741741 — Crisis Text Line")}
                    </a>
                </li>
                <li>
                    <a href="tel:911" className="inline-flex min-h-11 items-center underline text-rose-900">
                        {tr("shared_activity.ui.crisis_support_911", "Immediate danger: call 911")}
                    </a>
                </li>
            </ul>
            {typeof onDismiss === 'function' && (
                <button type="button" onClick={onDismiss} className="mt-2 min-h-11 rounded-md border border-rose-400 bg-white px-3 py-1.5 text-xs font-bold text-rose-900 hover:bg-rose-100">
                    {tr("shared_activity.ui.dismiss", "Dismiss")}
                </button>
            )}
        </div>
    );
}

const AlloQuestionBoardPanel = React.memo(function AlloQuestionBoardPanel({
    activity,
    mailbox,
    admin = '',
    mode = 'student',
    addToast = () => {},
    t,
}) {
    if (typeof t === 'function') _alloW2PropT = t;
    const isTeacher = mode === 'teacher';
    const Transport = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.QuestionBoardTransport;
    const Contract = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.QuestionBoardContract;
    const Views = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.QuestionBoardView;

    const packId = String(mailbox?.id || '');
    const activityId = String(activity?.activityId || '');
    const learnerScope = typeof window !== 'undefined' && typeof window.__alloActiveLearnerKey === 'string'
        ? window.__alloActiveLearnerKey.trim().slice(0, 64)
        : '';
    const useSessionNameStore = !learnerScope && typeof window !== 'undefined'
        && (window.__alloQrStudentMode === true || window.__alloStudentView === true);
    const scope = `${mailbox?.url || ""}:${packId}:${activityId}:${mode}:${learnerScope}`;

    const [board, setBoard] = React.useState(null);
    const [draft, setDraft] = React.useState('');
    const [error, setError] = React.useState('');
    const [crisisAlert, setCrisisAlert] = React.useState(false);
    const [busy, setBusy] = React.useState(false);

    // Rebuilt whenever the board identity changes, so switching activities can
    // never post one board's question onto another.
    const transport = React.useMemo(() => {
        if (!Transport || !packId || !activityId) return null;
        try {
            return Transport.createMailboxTransport({
                call: _alloMailboxCallWithRetry,
                url: String(mailbox?.url || ''),
                packId,
                activityId,
                admin: isTeacher ? String(admin || '') : '',
                packSecret: String(mailbox?.secret || ''),
                isTeacher,
                storageKeyScope: learnerScope,
                storage: (() => {
                    try {
                        if (useSessionNameStore && typeof window.sessionStorage !== 'undefined') return window.sessionStorage;
                        return window.localStorage;
                    } catch (_) { return null; }
                })(),
            });
        } catch (_) {
            return null;
        }
    }, [Transport, packId, activityId, admin, isTeacher, learnerScope, useSessionNameStore, mailbox?.url, mailbox?.secret]);
    const transportRef = React.useRef(transport);
    transportRef.current = transport;
    const mutationRef = React.useRef(null);
    const refreshSequenceRef = React.useRef(0);
    const startFreshTriggerRef = React.useRef(null);
    const cancelStartFreshRef = React.useRef(null);
    const prevArmStartFreshRef = React.useRef(false);

    // The student's own name travels with their questions. It is display only —
    // the server never uses it for authorization, uid does. There is nothing to
    // inherit it from: codenames live on the live-session roster and hosted
    // assignments are pseudonymous, so the board asks once and remembers.
    const readScopedDisplayName = React.useCallback((scopeKey) => {
        try {
            const raw = scopeKey
                ? localStorage.getItem(`allo_display_name:${scopeKey}`)
                : (useSessionNameStore && typeof sessionStorage !== 'undefined'
                    ? sessionStorage.getItem('allo_display_name')
                    : localStorage.getItem('allo_display_name'));
            return _alloSanitizeDisplayText(raw, 40).trim();
        } catch (_) { return ''; }
    }, [useSessionNameStore]);
    const [displayName, setDisplayName] = React.useState(() => readScopedDisplayName(learnerScope));

    React.useEffect(() => {
        setDisplayName(readScopedDisplayName(learnerScope));
    }, [learnerScope, readScopedDisplayName]);

    React.useEffect(() => {
        if (!transport || isTeacher) return;
        transport.setDisplayName(displayName);
    }, [transport, isTeacher, displayName]);

    const rememberName = React.useCallback((next) => {
        const clean = _alloSanitizeDisplayText(next, 40);
        setDisplayName(clean);
        try {
            if (learnerScope) localStorage.setItem(`allo_display_name:${learnerScope}`, clean);
            else if (useSessionNameStore && typeof sessionStorage !== 'undefined') sessionStorage.setItem('allo_display_name', clean);
            else localStorage.setItem('allo_display_name', clean);
        } catch (_) {}
    }, [learnerScope, useSessionNameStore]);

    const [armStartFresh, setArmStartFresh] = React.useState(false);
    React.useEffect(() => { setArmStartFresh(false); }, [scope]);
    React.useEffect(() => {
        if (armStartFresh) {
            cancelStartFreshRef.current?.focus?.();
        } else if (prevArmStartFreshRef.current) {
            startFreshTriggerRef.current?.focus?.();
        }
        prevArmStartFreshRef.current = armStartFresh;
    }, [armStartFresh]);

    const handleQuestionBoardStartFresh = React.useCallback(() => {
        if (!transport || isTeacher || mutationRef.current) return;
        setArmStartFresh(false);
        rememberName('');
        setDraft('');
        if (typeof mutateRef.current === 'function') {
            mutateRef.current(() => typeof transport.startFresh === 'function' ? transport.startFresh() : transport.load());
        }
    }, [transport, isTeacher, rememberName]);

    React.useEffect(() => { setBoard(null); setDraft(''); setError(''); setCrisisAlert(false); setBusy(false); mutationRef.current = null; refreshSequenceRef.current += 1; }, [transport, scope]);
    React.useEffect(() => { transportRef.current = transport; return () => { if (transportRef.current === transport) transportRef.current = null; }; }, [transport]);
    React.useEffect(() => { _ensureSharedActivityA11yCss(); }, []);

    const report = React.useCallback((result) => {
        if (!result || result.ok) return false;
        // A refusal and a dead connection need different words. Guessing wrong
        // sends a student looking for a problem that is not theirs.
        const messages = {
            'item-cap': tr("shared_activity.ui.qb_item_cap", "You have added all your questions for this board."),
            'board-full': tr("shared_activity.ui.qb_board_full", "This board is full. Ask your teacher to start a new one."),
            'expired': tr("shared_activity.ui.qb_expired", "This board is closed."),
            'empty-text': tr("shared_activity.ui.qb_empty_text", "Type a question first."),
            'participant-cap': tr("shared_activity.ui.qb_participant_cap", "This board already has as many students as it can hold."),
            'rate-limited': tr("shared_activity.ui.qb_rate_limited", "That was a lot of requests at once. Try again in a moment."),
            'host-only': tr("shared_activity.ui.qb_host_only", "Only the teacher can do that."),
            'denied': tr("shared_activity.ui.qb_denied", "This board did not recognise you. Reopen the assignment link."),
            'no-board': tr("shared_activity.ui.qb_no_board", "That board is no longer available."),
        };
        const safeReason = typeof result.reason === 'string' && Object.prototype.hasOwnProperty.call(messages, result.reason)
            ? messages[result.reason]
            : tr("shared_activity.ui.qb_save_failed", "That could not be saved. Try again.");
        setError(result.transport
            ? tr("shared_activity.ui.the_board_could_not_reach_the", "The board could not reach the class mailbox. Check the connection and try again.")
            : safeReason);
        return true;
    }, []);

    const refresh = React.useCallback(async (force = false) => {
        if (!transport || (!force && mutationRef.current)) return;
        const sequence = ++refreshSequenceRef.current;
        try {
            const result = await transport.load();
            if (transportRef.current !== transport || sequence !== refreshSequenceRef.current) return;
            if (result.ok) { setBoard(result.board); setError(''); return; }
            report(result);
        } catch (error) {
            if (transportRef.current === transport && sequence === refreshSequenceRef.current) report({ transport: true });
        }
    }, [transport, report]);

    // Poll cadence matches the other durable sidecars: responsive while the tab
    // is visible, parked when it is not, so a forgotten tab does not burn the
    // teacher's Apps Script quota all afternoon.
    React.useEffect(() => {
        if (!transport) return undefined;
        let cancelled = false;
        let timer = null;
        const tick = async () => {
            if (cancelled) return;
            await refresh();
            if (cancelled) return;
            const hidden = typeof document !== 'undefined' && document.hidden;
            timer = setTimeout(tick, hidden ? 60000 : 15000);
        };
        tick();
        const wake = () => {
            if (cancelled || (typeof document !== 'undefined' && document.hidden)) return;
            if (timer) clearTimeout(timer);
            timer = setTimeout(tick, 250);
        };
        try { document.addEventListener('visibilitychange', wake); } catch (_) {}
        try { window.addEventListener('online', wake); } catch (_) {}
        return () => {
            cancelled = true;
            if (timer) clearTimeout(timer);
            try { document.removeEventListener('visibilitychange', wake); } catch (_) {}
            try { window.removeEventListener('online', wake); } catch (_) {}
        };
    }, [transport, refresh]);

    const mutate = React.useCallback(async (operation, posted = false) => {
        if (!transport || mutationRef.current) return;
        const token = { transport };
        mutationRef.current = token; refreshSequenceRef.current += 1; setBusy(true); setError('');
        try {
            const result = await operation();
            if (transportRef.current !== transport || mutationRef.current !== token) return;
            if (result && result.ok) {
                if (result.board) setBoard(result.board);
                else await refresh(true);
                if (transportRef.current !== transport || mutationRef.current !== token) return;
                if (posted) { setDraft(''); addToast(tr("shared_activity.ui.question_posted", "Question posted"), 'success'); }
            } else {
                report(result || { transport: true });
            }
        } catch (error) {
            if (transportRef.current === transport && mutationRef.current === token) report({ transport: true });
        } finally {
            if (mutationRef.current === token) {
                mutationRef.current = null;
                if (transportRef.current === transport) setBusy(false);
            }
        }
    }, [transport, refresh, report, addToast]);
    const mutateRef = React.useRef(mutate);
    mutateRef.current = mutate;

    const post = React.useCallback(text => {
        if (!isTeacher && _screenSharedActivityCrisis(text)) {
            setCrisisAlert(true);
            setError('');
            try { window.SelHub?.showCrisisModal?.({ toolName: 'question_board', contentSnippet: String(text || '') }); } catch (_) {}
            return Promise.resolve();
        }
        setCrisisAlert(false);
        return mutate(() => transport.addItem(text), true);
    }, [isTeacher, transport, mutate]);
    const moderate = React.useCallback((item, status) => mutate(() => transport.setStatus(item.uid, item.id, status)), [transport, mutate]);
    const toggleAnswered = React.useCallback((item, next, note = '') => mutate(() => transport.setAnswered(item.uid, item.id, next === true, typeof note === 'string' ? note : '')), [transport, mutate]);
    const viewTranslator = React.useCallback((key, fallback, params) => tr(key, fallback, params), []);

    if (!Transport || !Contract || !Views) {
        return <p data-shared-activity="true" role="status" aria-atomic="true" className="rounded border border-slate-300 bg-slate-50 p-3 text-xs text-slate-700">{tr("shared_activity.ui.the_questions_board_is_still_loading", "The questions board is still loading. Give it a moment, then reopen this panel.")}</p>;
    }
    if (!transport || !board) {
        const transportUnavailable = !transport && !!packId && !!activityId;
        const fallbackMsg = transportUnavailable
            ? tr("shared_activity.ui.qb_transport_unavailable", "The questions board could not connect to the class mailbox. Reopen the assignment link to try again.")
            : tr("shared_activity.ui.loading_the_board", "Loading the board...");
        const displayError = error || (transportUnavailable ? fallbackMsg : '');
        return <div data-shared-activity="true" className="space-y-2 p-3"><p className="text-sm text-slate-700" role={displayError ? 'alert' : 'status'} aria-atomic="true">{displayError || fallbackMsg}</p>{error && <button type="button" onClick={() => refresh()} className="min-h-11 rounded border border-indigo-500 bg-white px-3 font-bold text-indigo-800">{tr("shared_activity.ui.retry_loading_board", "Retry loading board")}</button>}</div>;
    }

    const actor = transport.actor();
    const Surface = isTeacher ? Views.QuestionBoardTeacher : Views.QuestionBoardStudent;

    return (
        <div data-shared-activity="true" className="space-y-2" aria-busy={busy}>
            {busy && <p role="status" aria-atomic="true" className="text-sm font-bold text-indigo-800">{tr("shared_activity.ui.saving", "Saving…")}</p>}
            <fieldset disabled={busy} className="min-w-0 space-y-2"><legend className="sr-only">{tr("shared_activity.ui.question_board_controls", "Question board controls")}</legend>
            {crisisAlert && <SharedActivityCrisisAlert onDismiss={() => setCrisisAlert(false)} />}
            {error && <p role="alert" aria-atomic="true" className="rounded border border-rose-300 bg-rose-50 p-2 text-xs text-rose-900">{error}</p>}
            {!isTeacher && (
                <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                        <label htmlFor={`qb-name-${activityId}`} className="text-xs font-bold text-slate-700">{tr("shared_activity.ui.your_name", "Your name")}</label>
                        {(displayName || actor?.uid) && (
                            armStartFresh ? (
                                <span className="inline-flex items-center gap-1" onKeyDown={(e) => { if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setArmStartFresh(false); } }}>
                                    <button type="button" onClick={handleQuestionBoardStartFresh} className="min-h-11 rounded border border-rose-300 bg-rose-50 px-2.5 text-xs font-bold text-rose-900 hover:bg-rose-100">{tr("shared_activity.ui.confirm_start_fresh", "Confirm start fresh")}</button>
                                    <button ref={cancelStartFreshRef} type="button" onClick={() => setArmStartFresh(false)} className="min-h-11 rounded border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">{tr("shared_activity.ui.cancel", "Cancel")}</button>
                                </span>
                            ) : (
                                <button ref={startFreshTriggerRef} type="button" onClick={() => setArmStartFresh(true)} className="min-h-11 px-2 inline-flex items-center text-xs font-bold text-sky-700 underline hover:text-sky-900">{tr("shared_activity.ui.not_you_start_fresh", "Not you? Start fresh")}</button>
                            )
                        )}
                    </div>
                    <input
                        id={`qb-name-${activityId}`}
                        type="text"
                        value={displayName}
                        onChange={event => rememberName(event.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' && (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229)) e.preventDefault(); }}
                        maxLength={40}
                        placeholder={tr("shared_activity.ui.so_your_teacher_knows_who_asked", "So your teacher knows who asked")}
                        className="w-full rounded border border-slate-300 p-2 text-sm font-normal"
                    />
                </div>
            )}
            {React.createElement(Surface, {
                contract: Contract,
                board,
                actor,
                transport: 'mailbox',
                draft,
                onDraft: setDraft,
                onPost: post,
                onApprove: item => moderate(item, 'approved'),
                onHide: item => moderate(item, 'hidden'),
                onToggleAnswered: toggleAnswered,
                t: viewTranslator,
            })}
            </fieldset>
        </div>
    );
});

function _alloNormalizeSharedRatingActivity(value) {
    if (!value || value.type !== 'rating') return null;
    const minCandidate = Number(value.minValue);
    const maxCandidate = Number(value.maxValue);
    const minValue = Number.isInteger(minCandidate) && minCandidate >= 1 && minCandidate <= 9 ? minCandidate : 1;
    const maxFallback = Math.max(minValue + 1, 5);
    const maxValue = Number.isInteger(maxCandidate) && maxCandidate >= 2 && maxCandidate <= 10 && maxCandidate > minValue
        ? maxCandidate
        : Math.min(10, maxFallback);
    const sourceLabels = Array.isArray(value.labels) ? value.labels : [];
    const labels = Array.from({ length: maxValue - minValue + 1 }, (_, index) => (
        String(sourceLabels[index] || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40)
    ));
    return { ...value, type: 'rating', minValue, maxValue, labels };
}

function _alloSharedActivityUiMeta(activity) {
    // A Driving Questions Board is a third activity type on the same durable
    // sidecar, so it needs its own label, short badge and dialog id here or it
    // would open under the word-cloud heading. Kept pure (no ambient translator
    // call) so sliced unit tests and deterministic host checks run standalone;
    // the panel localizes the displayed heading via tr().
    if (activity?.type === 'question_board') {
        return { isRating: false, isBoard: true, shortLabel: 'QB', title: 'Driving questions board', dialogId: 'shared-assignment-question-board-title' };
    }
    if (activity?.type === 'survey') {
        return { isRating: false, isSurvey: true, shortLabel: 'SV', title: 'Survey', dialogId: 'shared-assignment-survey-title' };
    }
    if (activity?.type === 'availability') {
        return { isRating: false, shortLabel: 'AP', title: 'Availability poll', dialogId: 'shared-assignment-availability-title' };
    }
    if (activity?.type === 'signup') {
        return { isRating: false, shortLabel: 'SU', title: 'Sign-up sheet', dialogId: 'shared-assignment-signup-title' };
    }
    const isRating = activity?.type === 'rating';
    return isRating
        ? { isRating: true, shortLabel: 'RT', title: 'Class rating', dialogId: 'shared-assignment-rating-title' }
        : { isRating: false, shortLabel: 'WC', title: 'Class word cloud', dialogId: 'shared-assignment-word-cloud-title' };
}

function _alloAssignmentCenterActivityStatus(input) {
    const source = input && typeof input === 'object' ? input : {};
    const responses = Array.isArray(source.responses) ? source.responses.slice(0, 500) : [];
    const countStatus = status => responses.filter(row => row && row.status === status).length;
    const boundedCount = value => Math.max(0, Math.min(10000, Math.floor(Number(value) || 0)));
    return {
        participantCount: boundedCount(source.participantCount),
        // Idempotent by design: the refresh boundary strips response rows
        // before React state, then the row builder sanitizes that aggregate
        // again. Prefer rows only at the first boundary; otherwise retain the
        // already-bounded totals without reconstructing identities/content.
        pending: responses.length ? countStatus('pending') : boundedCount(source.pending),
        approved: responses.length ? countStatus('approved') : boundedCount(source.approved),
        hidden: responses.length ? countStatus('hidden') : boundedCount(source.hidden),
        revealed: source.revealed === true,
        updatedAt: Math.max(0, Math.min(8640000000000000, Math.floor(Number(source.updatedAt) || 0))),
    };
}

function _alloBuildAssignmentCenterRows(shares, statusByUrl, nowValue) {
    const now = Number.isFinite(Number(nowValue)) ? Number(nowValue) : Date.now();
    const statuses = statusByUrl && typeof statusByUrl === 'object' ? statusByUrl : {};
    const rank = { active: 0, expired: 1, revoked: 2 };
    return (Array.isArray(shares) ? shares : []).filter(share => share && share.url).slice(0, 20).map((share, index) => {
        const expiresAtMs = Date.parse(share.expiresAt || '');
        const lifecycle = share.revokedAt ? 'revoked' : (Number.isFinite(expiresAtMs) && expiresAtMs <= now ? 'expired' : 'active');
        const rawRemote = Object.prototype.hasOwnProperty.call(statuses, share.url) ? statuses[share.url] : null;
        const remote = rawRemote && typeof rawRemote === 'object' ? rawRemote : {};
        return {
            key: String(share.url),
            share,
            lifecycle,
            activityState: remote.state === 'loading' || remote.state === 'ready' || remote.state === 'error' ? remote.state : 'idle',
            activity: remote.state === 'ready' ? _alloAssignmentCenterActivityStatus(remote.summary) : null,
            originalIndex: index,
        };
    }).sort((a, b) => rank[a.lifecycle] - rank[b.lifecycle]
        || (Date.parse(b.share.createdAt || '') || 0) - (Date.parse(a.share.createdAt || '') || 0)
        || a.originalIndex - b.originalIndex);
}

function _alloFilterAssignmentCenterRows(rows, filterValue) {
    const rowsList = Array.isArray(rows) ? rows : [];
    const filter = ['all', 'needs_review', 'active', 'closed', 'errors'].includes(filterValue) ? filterValue : 'all';
    if (filter === 'needs_review') return rowsList.filter(row => Number(row?.activity?.pending || 0) > 0);
    if (filter === 'active') return rowsList.filter(row => row?.lifecycle === 'active');
    if (filter === 'closed') return rowsList.filter(row => row?.lifecycle === 'expired' || row?.lifecycle === 'revoked');
    if (filter === 'errors') return rowsList.filter(row => row?.activityState === 'error');
    return rowsList;
}

function _alloBuildAssignmentCenterCsv(rows) {
    const cell = value => {
        const raw = String(value === undefined || value === null ? '' : value);
        // Force formula-like or leading control-character cells to remain text in spreadsheet apps.
        const text = /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(raw) ? "'" + raw : raw;
        return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
    };
    const header = ['Title', 'Lifecycle', 'Created', 'Expires', 'Delivery', 'Resources', 'Activity', 'Responses', 'Awaiting review', 'Approved', 'Hidden', 'Revealed', 'Last activity'];
    const body = (Array.isArray(rows) ? rows : []).map(row => {
        const share = row?.share || {};
        const activity = row?.activity || {};
        const sharedType = share.sharedActivity?.type;
        const activityType = sharedType === 'rating' ? 'Rating'
            : sharedType === 'survey' ? 'Survey'
            : sharedType === 'question_board' ? 'Driving questions board'
            : sharedType === 'availability' ? 'Availability poll'
            : sharedType === 'signup' ? 'Sign-up sheet'
            : sharedType === 'poll' ? 'Poll'
            : sharedType === 'discussion' ? 'Discussion'
            : sharedType === 'exit-ticket' ? 'Exit ticket'
            : share.sharedActivity ? 'Word Cloud'
            : 'None';
        const delivery = share.type === 'assignment-pack-hosted' ? 'Class Mailbox' : share.type === 'assignment-pack' ? 'Self-contained' : 'Hosted';
        return [
            share.title || 'AlloFlow homework', row?.lifecycle || '', share.createdAt || '', share.expiresAt || '', delivery,
            Math.max(0, Math.floor(Number(share.resourceCount) || 0)), activityType,
            Math.max(0, Math.floor(Number(activity.participantCount) || 0)), Math.max(0, Math.floor(Number(activity.pending) || 0)),
            Math.max(0, Math.floor(Number(activity.approved) || 0)), Math.max(0, Math.floor(Number(activity.hidden) || 0)),
            activity.revealed === true ? 'Yes' : 'No', activity.updatedAt > 0 && activity.updatedAt <= 8640000000000000 ? new Date(activity.updatedAt).toISOString() : '',
        ].map(cell).join(',');
    });
    return [header.join(','), ...body].join('\n');
}

// Capability evidence is confined to the supplied payload. No History lookup,
// ambient input, TTS cache, or sender-authored "ready" flag is authoritative.
function _alloReadingDeliveryCapabilities(item, items, options = {}) {
    const api = window.AlloModules?.InstructionalContext;
    const state = (inclusion, availability, reason, extra = {}) => ({ inclusion, availability, ...(reason ? { reason } : {}), ...extra });
    const keys = ['originalText', 'adaptedText', 'originalSupports', 'adaptedSupports', 'pictures', 'referenceAudio', 'instructionalRoles', 'citations'];
    const safeItem = item && typeof item === 'object' ? item : {};
    const safeItems = Array.isArray(items) ? items : [];
    const unresolved = safeItem.__alloResourceRef || safeItem.__alloResourcesManifestRef;
    if (unresolved || !api?.getSourceSnapshot || !api?.getInstructionalText || !api?.sameReadingSourceFamily || !api?.validateReadingSupports) {
        const reason = unresolved ? (options.assetStatus === 'failed' ? 'missing-asset' : 'asset-not-resolved') : 'validator-unavailable';
        return Object.fromEntries(keys.map(key => [key, state('unknown', unresolved && options.assetStatus === 'failed' ? 'unavailable' : 'unverified', reason)]));
    }
    const snapshot = api.getSourceSnapshot(safeItem);
    const intact = value => value && typeof value === 'object' && !value.__alloResourceRef && !value.__alloResourcesManifestRef
        && value.syncTruncated !== true && value.readingSourceAvailability?.status !== 'unavailable' && api.isSupportedOriginal?.(value);
    const original = intact(safeItem);
    const paired = original ? safeItem : snapshot && safeItems.find(candidate => intact(candidate) && api.sameReadingSourceFamily(candidate, safeItem) && candidate.data === snapshot.text);
    const profile = api.getInstructionalText(safeItem);
    const adapted = profile.form === 'adapted';
    const hasBody = typeof safeItem.data === 'string' && safeItem.syncTruncated !== true;
    // A validated original in this received bundle is direct evidence, even if
    // the adaptation still carries an older unavailable marker for its copy.
    const hasSource = !!paired || (!!snapshot && safeItem.readingSourceAvailability?.status !== 'unavailable');
    const originalOwner = paired || safeItem;
    const supports = hasSource && originalOwner.readingSupports ? api.validateReadingSupports(originalOwner, originalOwner.readingSupports) : null;
    const adaptedValidationUnavailable = adapted && safeItem.adaptedReadingSupports && typeof api.validateAdaptedReadingSupports !== 'function';
    const adaptedEnvelope = adapted && typeof api.validateAdaptedReadingSupports === 'function' && safeItem.adaptedReadingSupports
        ? api.validateAdaptedReadingSupports(safeItem, safeItem.adaptedReadingSupports) : null;
    // Only shown help counts as delivered, even in a pack made before hidden help
    // was held back. The sender records why none was sent, never the help itself.
    const adaptedSupports = adaptedEnvelope && adaptedEnvelope.shown === true ? adaptedEnvelope : null;
    const withheldAdapted = adaptedEnvelope && adaptedEnvelope.status === 'stale' ? 'stale'
        : adaptedEnvelope && adaptedEnvelope.shown !== true && adaptedEnvelope.annotations?.length ? 'hidden'
            : !adaptedEnvelope && safeItem.readingDelivery?.version === 1 && ['hidden', 'stale'].includes(safeItem.readingDelivery.adaptedWordHelp) ? safeItem.readingDelivery.adaptedWordHelp : null;
    const activeAnnotations = envelope => envelope && !['stale', 'unavailable'].includes(envelope.status)
        && Array.isArray(envelope.annotations) ? envelope.annotations : [];
    const describeSupports = (envelope, applicable = true) => {
        if (!applicable) return state('not-applicable', 'unavailable');
        if (!envelope) return state('omitted', 'unavailable', 'not-provided', { activeCount: 0, suppressedCount: 0 });
        const active = activeAnnotations(envelope);
        const invalid = ['stale', 'unavailable'].includes(envelope.status);
        return state(invalid ? 'omitted' : envelope.status === 'partial' ? 'partial' : 'included', invalid ? 'unavailable' : 'ready', invalid ? 'stale-identity' : null, {
            activeCount: active.length, suppressedCount: invalid ? 0 : (envelope.suppressedAnnotations || []).length,
            educatorCount: active.filter(entry => entry.origin === 'educator').length,
            ...(typeof envelope.shown === 'boolean' ? { shown: envelope.shown } : {})
        });
    };
    const pictures = [supports, adaptedSupports].flatMap(activeAnnotations).filter(entry => entry.image?.src);
    const unavailablePictureSupports = withheldAdapted === 'stale' || [supports, adaptedSupports].some(envelope => envelope
        && ['stale', 'unavailable'].includes(envelope.status));
    const pictureOwners = paired && paired !== safeItem ? [safeItem, paired] : [safeItem];
    const omittedPictures = pictureOwners.reduce((sum, owner) => sum + (owner.readingDelivery?.version === 1
        ? Math.max(0, Math.min(10000, Math.trunc(Number(owner.readingDelivery.pictures?.omittedCount) || 0))) : 0), 0);
    // Audio presence is not playback readiness. In particular, a receiver may
    // reject an entry's identity, provenance, profile, bytes, or decoder format.
    const audio = safeItem.karaokeAudio;
    const audioEntries = audio && typeof audio === 'object'
        ? Object.values(audio.version === 4 ? audio.entries || {} : audio.sentences || {}).filter(entry => typeof entry === 'string' ? !!entry : typeof entry?.audio === 'string' && !!entry.audio)
        : [];
    const audioReason = safeItem.readingDelivery?.version === 1 && safeItem.readingDelivery.referenceAudio?.reason === 'route-unsupported' ? 'route-unsupported' : 'not-provided';
    const split = window.AlloModules?.TextPipelineHelpers?.splitReferencesFromBody;
    let references = null;
    if (hasBody && typeof split === 'function') {
        try { references = String(split(safeItem.data)?.references || ''); } catch (_) { /* unknown, never borrow another source */ }
    }
    return {
        originalText: hasSource ? state('included', 'ready', null, { resourceId: paired ? String(paired.id) : null, fingerprint: snapshot ? snapshot.fingerprint : null }) : state('omitted', 'unavailable', 'source-unavailable'),
        adaptedText: !adapted ? state('not-applicable', 'unavailable') : hasBody ? state('included', 'ready', null, { fingerprint: api.fingerprintSourceText?.(safeItem.data) || null }) : state('omitted', 'unavailable', options.bodyIssue || 'body-unavailable'),
        originalSupports: describeSupports(supports),
        adaptedSupports: adaptedValidationUnavailable ? state('unknown', 'unverified', 'validator-unavailable')
            : adapted && withheldAdapted ? state('omitted', 'unavailable', withheldAdapted === 'stale' ? 'stale-identity' : 'not-shown', { activeCount: 0, suppressedCount: 0 })
                : describeSupports(adaptedSupports, adapted),
        pictures: state(adaptedValidationUnavailable ? (pictures.length ? 'partial' : 'unknown') : pictures.length ? (omittedPictures || unavailablePictureSupports ? 'partial' : 'included') : 'omitted',
            pictures.length || adaptedValidationUnavailable ? 'unverified' : 'unavailable',
            adaptedValidationUnavailable ? 'validator-unavailable' : omittedPictures ? 'invalid-or-over-budget' : unavailablePictureSupports ? 'supports-unavailable' : pictures.length ? 'decode-not-checked' : 'not-provided',
            { includedCount: pictures.length, omittedCount: omittedPictures }),
        referenceAudio: audioEntries.length ? state('included', 'unverified', 'playback-not-checked', { includedCount: audioEntries.length }) : state('omitted', 'unavailable', audioReason, { includedCount: 0 }),
        instructionalRoles: state('included', 'ready', null, { reading: profile.role, original: api.getSourceInstructionalText?.(paired || safeItem)?.role || 'unspecified', sourceFamilyId: api.getReadingSourceFamilyId?.(safeItem) || null, unitId: safeItem.unitId ?? null }),
        citations: references ? state('included', 'ready', null, { basis: 'resource-owned-text', verification: 'not-assessed' }) : state('unknown', 'unverified', !hasBody ? options.bodyIssue || 'body-unavailable' : references === null ? 'validator-unavailable' : 'no-owned-reference-list')
    };
}

// Describe only the resources that survived student serialization. This is
// display metadata for the teacher, never a second copy of source text or glosses.
function _alloDescribeAssignmentDelivery(resources, currentResourceId, selectedResourceIds = null, options = {}) {
    const suppliedItems = (Array.isArray(resources) ? resources : []).filter(item => item && item.id && item.type);
    const manifests = suppliedItems.filter(item => item.__alloResourcesManifestRef);
    const items = suppliedItems.filter(item => !item.__alloResourcesManifestRef);
    const unresolved = manifests.length > 0 || items.some(item => item.__alloResourceRef);
    const advertisedResourceCount = manifests.length ? manifests.reduce((sum, item) => sum
        + Math.max(0, Math.min(100000, Math.trunc(Number(item.__alloResourceCount) || 0))), items.length) : items.length;
    const text = value => typeof value === 'string' ? value.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 240) : '';
    const title = item => text(item && item.title) || text(item && item.type) || 'Untitled resource';
    const opening = items.find(item => String(item.id) === String(currentResourceId)) || items[0];
    const ids = Array.from(new Set(items.map(item => String(item.id))));
    const selected = Array.isArray(selectedResourceIds) ? new Set(selectedResourceIds.map(String)) : null;
    const conversionIds = selected ? ids.filter(id => selected.has(id)) : ids;
    const api = window.AlloModules && window.AlloModules.InstructionalContext;
    const invalidReadingBodies = new WeakSet();
    const readableItems = items.map(item => {
        if (item.type !== 'simplified' || item.dataEncoding !== 'json-text/v1') return item;
        try {
            const data = typeof item.data === 'string' ? JSON.parse(item.data, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }) : null;
            if (typeof data === 'string') return { ...item, data, dataEncoding: 'text/v1' };
        } catch (_) { /* Explicit text envelopes must decode to a string. */ }
        const unreadable = { ...item, data: null };
        invalidReadingBodies.add(unreadable);
        return unreadable;
    });
    const intact = item => !!api && typeof api.isSupportedOriginal === 'function'
        && !item.__alloResourceRef && !item.__alloResourcesManifestRef
        && item.syncTruncated !== true && item.readingSourceAvailability?.status !== 'unavailable'
        && api.isSupportedOriginal(item);
    const readings = readableItems.filter(item => item.type === 'simplified').map(item => {
        const unresolvedBody = !!(item.__alloResourceRef || item.__alloResourcesManifestRef);
        const bodyIssue = invalidReadingBodies.has(item) ? 'invalid-text-envelope' : null;
        const result = { id: String(item.id), title: title(item),
            bodyStatus: unresolvedBody ? 'unverified' : typeof item.data === 'string' && !item.syncTruncated ? 'ready' : 'unavailable',
            ...(bodyIssue ? { bodyReason: bodyIssue } : {}), form: 'unverified', originalStatus: 'unverified', supportsCount: null, supportsStatus: 'unverified', incomplete: item.syncTruncated === true,
            // A change token, not a security digest. It binds the description to
            // this resource's serialized content, including curated supports.
            resourceRevision: null,
            capabilities: _alloReadingDeliveryCapabilities(item, readableItems, { ...options, bodyIssue }) };
        if (item.__alloResourceRef || item.__alloResourcesManifestRef) return result;
        if (!api?.getSourceSnapshot || !api?.getInstructionalText || !api?.sameReadingSourceFamily || !api?.validateReadingSupports) return result;
        const snapshot = api.getSourceSnapshot(item);
        const original = intact(item);
        result.form = original ? 'original' : api.getInstructionalText(item).form === 'adapted' ? 'adapted' : 'unverified';
        const paired = original ? item : snapshot && readableItems.find(candidate => intact(candidate)
            && api.sameReadingSourceFamily(candidate, item) && candidate.data === snapshot.text);
        // A row also depends on its original's curation, not just its own body.
        try {
            result.resourceRevision = api?.fingerprintSourceText?.(JSON.stringify([item, paired && paired !== item ? paired : null])) || null;
        } catch (_) {
            result.resourceRevision = null;
        }
        result.originalStatus = paired ? 'included' : snapshot && item.readingSourceAvailability?.status !== 'unavailable' ? 'captured' : 'unavailable';
        // Legacy dialog fields share the same validation result as capabilities.
        const supports = result.capabilities.originalSupports;
        result.supportsCount = supports.activeCount ?? null;
        result.supportsStatus = supports.availability === 'unverified' ? 'unverified'
            : supports.inclusion === 'partial' ? 'partial' : supports.availability === 'ready' ? 'complete'
                : supports.reason === 'not-provided' ? 'none' : 'unavailable';
        return result;
    });
    return { schemaVersion: 1, capabilitySchemaVersion: 1, basis: options.received === true ? 'received-resources' : 'serialized-resources',
        contentsStatus: unresolved ? (options.assetStatus === 'failed' ? 'unavailable' : 'unverified') : 'ready',
        ...(unresolved ? { contentsReason: options.assetStatus === 'failed' ? 'missing-asset' : 'asset-not-resolved' } : {}),
        resourceCount: manifests.length ? null : items.length, advertisedResourceCount,
        verifiedResourceCount: items.filter(item => !item.__alloResourceRef).length,
        openingResourceId: opening && !opening.__alloResourceRef ? String(opening.id) : null,
        openingTitle: opening ? title(opening) : '', resourceIds: ids,
        conversionResourceIds: !unresolved && conversionIds.length && conversionIds.length <= 25 ? conversionIds : null, readings };
}

// Assignment packet shaping belongs beside the shared-activity contracts it
// emits. Host-owned state, privacy filtering and compression stay injected so
// this module cannot bypass the current student-pack safety boundary.
async function _alloBuildAssignmentPackEncoded(options = {}, dependencies = {}) {
    const request = options && typeof options === 'object' ? options : {};
    const includeSharedActivity = request.includeSharedActivity === true;
    const resourceIds = Object.prototype.hasOwnProperty.call(request, 'resourceIds') ? request.resourceIds : null;
    const {
        resolveAssignmentResources,
        sharedAssignmentActivity: rawSharedAssignmentActivity = {},
        addToast = () => {},
        sourceTopic = '',
        generatedContent = null,
        homeworkExpiryDays = 7,
        serializeResourceForStudentPack,
        stripUndefined,
        generateUUID,
        studentAiPolicyForShare = 'off',
        workStoryEnabled = false,
        encodeAlloPack,
    } = dependencies && typeof dependencies === 'object' ? dependencies : {};
    const sharedAssignmentActivity = rawSharedAssignmentActivity && typeof rawSharedAssignmentActivity === 'object' ? rawSharedAssignmentActivity : {};
    const requiredFunctions = {
        resolveAssignmentResources,
        serializeResourceForStudentPack,
        stripUndefined,
        generateUUID,
        encodeAlloPack,
    };
    const missingDependency = Object.keys(requiredFunctions).find(name => typeof requiredFunctions[name] !== 'function');
    if (missingDependency) {
        throw new Error(`[SharedActivity.buildAssignmentPackEncoded] Missing dependency: ${missingDependency}`);
    }

    const studentAiPolicy = (request.aiPolicy === undefined ? studentAiPolicyForShare : request.aiPolicy) === 'student-byok' ? 'student-byok' : 'off';
    const requestedIds = Array.isArray(resourceIds) ? Array.from(new Set(resourceIds.map(id => String(id || '').trim().slice(0, 160)).filter(Boolean))) : null;
    if (requestedIds && requestedIds.length > 25) {
        addToast(tr("shared_activity.ui.select_at_most_25_resources_for", "Select at most 25 resources for one homework link. Create another link for the remaining resources."), 'info');
        return null;
    }
    const resolvedAssignmentResources = resolveAssignmentResources(resourceIds);
    const resourcesToAssign = Array.isArray(resolvedAssignmentResources) ? resolvedAssignmentResources.filter(item => item && typeof item === 'object') : [];
    // A saved selection can disappear from History before a link is converted.
    // Do not replace missing members with the teacher's current shared activity.
    if (Array.isArray(resourceIds) && resourceIds.length > 0
        && (!requestedIds.length || requestedIds.some(id => !resourcesToAssign.some(item => String(item.id) === id)))) {
        addToast(tr("shared_activity.ui.these_selected_resources_are_no_longer", "These selected resources are no longer available. Select the resources again in History before creating another link."), 'info');
        return null;
    }
    // An activity can stand alone. A scheduling poll or sign-up sheet has no
    // lesson attached, so requiring a resource pack makes that use unreachable.
    const activityOnly = includeSharedActivity
        && sharedAssignmentActivity?.enabled === true
        && !resourcesToAssign.length;
    if (!resourcesToAssign.length && !activityOnly) {
        addToast(tr("shared_activity.ui.create_or_restore_a_teacher_resource", "Create or restore a teacher resource before making a homework link, or add a shared activity to send on its own."), 'info');
        return null;
    }
    const explicitSelection = Array.isArray(resourceIds);
    const title = String((activityOnly ? (sharedAssignmentActivity?.prompt || 'Shared activity') : null)
        || (explicitSelection ? resourcesToAssign[0]?.title : (sourceTopic || generatedContent?.title))
        || resourcesToAssign[0]?.title
        || 'AlloFlow homework').trim().slice(0, 140) || 'AlloFlow homework';
    const resources = resourcesToAssign.map(item => serializeResourceForStudentPack(item)).filter(Boolean);
    // Paired originals are part of an explicit reading assignment too. The
    // privacy boundary may reject an item, but a link must not hide its loss.
    if (explicitSelection && resourcesToAssign.some(item => !resources.some(resource => String(resource.id) === String(item.id)))) {
        addToast(tr("shared_activity.ui.some_selected_resources_cannot_be_shared", "Some selected resources cannot be shared with students. Choose different resources in History before creating a link."), 'info');
        return null;
    }
    if (!resources.length && !activityOnly) {
        addToast(tr("shared_activity.ui.none_of_the_selected_resources_can", "None of the selected resources can be shared with students. Choose a different History resource."), 'info');
        return null;
    }
    const safeExpiryDays = Math.max(1, Math.min(365, Number.isFinite(Number(homeworkExpiryDays)) ? Number(homeworkExpiryDays) : 7));
    const expiresAt = new Date(Date.now() + safeExpiryDays * 24 * 60 * 60 * 1000).toISOString();
    const ALLO_ACTIVITY_TYPES = ['rating', 'availability', 'signup', 'word_cloud', 'survey'];
    const sharedActivityType = ALLO_ACTIVITY_TYPES.indexOf(sharedAssignmentActivity.type) >= 0
        ? sharedAssignmentActivity.type
        : 'word_cloud';
    // One label per line is the whole authoring story for slots. A suffix such
    // as "Tue 3:15pm x 2" gives that option two seats; a bare line gets one.
    const pollOptions = String(sharedAssignmentActivity.optionsText || '')
        .split(/\r?\n/)
        .map(line => line.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80))
        .filter(Boolean)
        .slice(0, 50)
        .map((label, index) => {
            const seats = label.match(/\s+x\s*(\d{1,3})\s*$/i);
            const capacity = seats ? Math.max(1, Math.min(500, parseInt(seats[1], 10))) : 1;
            const clean = seats ? label.slice(0, seats.index).trim() : label;
            return { id: `o${index + 1}`, label: clean, capacity };
        });
    const ratingMin = Math.max(1, Math.min(9, Math.trunc(Number(sharedAssignmentActivity.minValue) || 1)));
    const ratingMax = Math.max(ratingMin + 1, Math.min(10, Math.trunc(Number(sharedAssignmentActivity.maxValue) || 5)));
    const ratingLabels = Array.from({ length: ratingMax - ratingMin + 1 }, (_, index) => (
        String(Array.isArray(sharedAssignmentActivity.labels) ? (sharedAssignmentActivity.labels[index] || '') : '')
            .replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40)
    ));
    // Survey rows are shaped here, then the server revalidates them and creates
    // item and option ids. Likert labels remain positional. Cap non-empty rows
    // to 12 BEFORE validation so dropped overflow rows never emit false errors.
    let surveyIssue = '';
    const surveyWireItems = sharedAssignmentActivity?.type === 'survey'
        ? (Array.isArray(sharedAssignmentActivity.surveyItems) ? sharedAssignmentActivity.surveyItems : [])
            .filter(surveyItem => String(surveyItem?.text || '').replace(/\s+/g, ' ').trim().length > 0)
            .slice(0, 12)
            .map(surveyItem => {
                const text = String(surveyItem?.text || '').replace(/\s+/g, ' ').trim().slice(0, 240);
                if (!text) return null;
                const kind = ['likert', 'choice', 'freetext', 'numeric'].indexOf(surveyItem?.type) >= 0 ? surveyItem.type : 'likert';
                const entry = { type: kind, text, required: surveyItem?.required === true };
                if (kind === 'likert') {
                    const steps = Math.max(2, Math.min(10, Math.trunc(Number(surveyItem?.steps) || 5)));
                    const low = String(surveyItem?.lowLabel ?? 'Strongly disagree').trim().slice(0, 60);
                    const high = String(surveyItem?.highLabel ?? 'Strongly agree').trim().slice(0, 60);
                    const fullLabels = Array.isArray(surveyItem?.labels)
                        ? surveyItem.labels.map(label => String(label == null ? '' : label).trim().slice(0, 60))
                        : null;
                    if (fullLabels && fullLabels.length === steps && steps >= 2) {
                        entry.steps = steps;
                        entry.labels = [low, ...fullLabels.slice(1, -1), high];
                    } else {
                        entry.steps = steps;
                        entry.labels = Array.from({ length: steps }, (_, at) => (at === 0 ? low : at === steps - 1 ? high : ''));
                    }
                } else if (kind === 'choice') {
                    entry.options = String(surveyItem?.optionsText || '')
                        .split(/\r?\n/)
                        .map(line => line.replace(/\s+/g, ' ').trim().slice(0, 80))
                        .filter(Boolean)
                        .slice(0, 12)
                        .map(label => ({ label }));
                    if (entry.options.length < 2) {
                        if (!surveyIssue) surveyIssue = tr("shared_activity.ui.survey_two_choices", "Add at least two choices for “{v1}”.", { v1: text });
                        return null;
                    }
                } else if (kind === 'numeric') {
                    for (const bound of ['min', 'max']) {
                        const value = surveyItem?.[bound];
                        if (value == null || String(value).trim() === '') continue;
                        if (!Number.isFinite(Number(value))) {
                            if (!surveyIssue) surveyIssue = tr("shared_activity.ui.survey_valid_numeric", "Use a valid numeric limit for “{v1}”.", { v1: text });
                        } else {
                            entry[bound] = Number(value);
                        }
                    }
                    if (entry.min != null && entry.max != null && entry.min >= entry.max) {
                        if (!surveyIssue) surveyIssue = tr("shared_activity.ui.survey_min_less_max", "The minimum must be less than the maximum for “{v1}”.", { v1: text });
                    }
                }
                return entry;
            })
            .filter(Boolean)
        : [];
    const sharedActivity = includeSharedActivity && sharedAssignmentActivity.enabled
        ? stripUndefined({
            v: 1,
            activityId: 'AC-' + generateUUID(),
            type: sharedActivityType,
            delivery: 'shared_async',
            prompt: String(sharedAssignmentActivity.prompt || '').replace(/\s+/g, ' ').trim().slice(0, 240)
                || (sharedActivityType === 'rating' ? 'How would you rate your understanding?'
                    : sharedActivityType === 'availability' ? 'Which of these times could you make?'
                    : sharedActivityType === 'signup' ? 'Choose a time that works for you'
                    : sharedActivityType === 'survey' ? 'Share your feedback'
                    : 'What word or short phrase best captures your thinking?'),
            minParticipants: Math.max(3, Math.min(10, Number(sharedAssignmentActivity.minParticipants) || 3)),
            revealPolicy: sharedActivityType === 'word_cloud'
                ? (sharedAssignmentActivity.revealPolicy === 'auto_publish' ? 'auto_publish' : 'teacher_review')
                : undefined,
            minValue: sharedActivityType === 'rating' ? ratingMin : undefined,
            maxValue: sharedActivityType === 'rating' ? ratingMax : undefined,
            labels: sharedActivityType === 'rating' ? ratingLabels : undefined,
            identityMode: (sharedActivityType === 'availability' || sharedActivityType === 'signup' || sharedActivityType === 'survey') ? String(sharedAssignmentActivity.identityMode || '') : undefined,
            options: (sharedActivityType === 'availability' || sharedActivityType === 'signup') ? pollOptions : undefined,
            items: sharedActivityType === 'survey' ? surveyWireItems : undefined,
            info: sharedActivityType === 'survey' ? (String(sharedAssignmentActivity.surveyInfo || '').replace(/\s+/g, ' ').trim().slice(0, 600) || undefined) : undefined,
            allowMaybe: sharedActivityType === 'availability' ? sharedAssignmentActivity.allowMaybe !== false : undefined,
            multiSelect: sharedActivityType === 'availability' ? sharedAssignmentActivity.multiSelect !== false : undefined,
            maxPerPerson: sharedActivityType === 'signup'
                ? Math.max(1, Math.min(10, Number(sharedAssignmentActivity.maxPerPerson) || 1))
                : undefined,
            // Voting closes when the assignment link does; rows are erased one
            // week later because collection and retention are separate events.
            closesAt: (sharedActivityType === 'availability' || sharedActivityType === 'signup' || sharedActivityType === 'survey') ? expiresAt : undefined,
            deleteAt: (sharedActivityType === 'availability' || sharedActivityType === 'signup' || sharedActivityType === 'survey')
                ? new Date(Date.parse(expiresAt) + 7 * 24 * 60 * 60 * 1000).toISOString()
                : undefined,
        })
        : null;
    if (sharedActivity && sharedActivity.type === 'survey') {
        if (surveyIssue) { addToast(surveyIssue, 'info'); return null; }
        if (!surveyWireItems.length) {
            addToast(tr("shared_activity.ui.add_at_least_one_survey_question", "Add at least one survey question first."), 'info');
            return null;
        }
        if (!sharedActivity.identityMode) {
            addToast(tr("shared_activity.ui.pick_who_is_answering_before_you", "Pick who is answering before you share this survey."), 'info');
            return null;
        }
    }
    if (sharedActivity && (sharedActivity.type === 'availability' || sharedActivity.type === 'signup')) {
        if (!pollOptions.length) {
            addToast(tr("shared_activity.ui.add_at_least_one_option_first", "Add at least one option first."), 'info');
            return null;
        }
        if (!sharedActivity.identityMode) {
            addToast(tr("shared_activity.ui.pick_who_is_answering_before_you_2", "Pick who is answering before you share this activity."), 'info');
            return null;
        }
    }
    const sharedActivities = sharedActivity ? [sharedActivity] : [];
    const packet = stripUndefined({
        v: 1,
        kind: 'assignment',
        title,
        createdAt: new Date().toISOString(),
        expiresAt,
        currentResourceId: resources[0]?.id || null,
        resources,
        deliverySummary: _alloDescribeAssignmentDelivery(resources, resources[0]?.id, resourceIds),
        aiPolicy: { studentAi: studentAiPolicy, defaultStudentAi: 'off', teacherPrepared: true },
        workStory: workStoryEnabled === true,
        sharedActivities: sharedActivities.length ? sharedActivities : undefined,
    });
    const encoded = await encodeAlloPack(JSON.stringify(packet));
    return {
        encoded,
        title,
        count: resources.length,
        resourceTitles: resources.map(item => item.title || item.type || 'Untitled resource'),
        deliverySummary: packet.deliverySummary,
        createdAt: packet.createdAt,
        expiresAt: packet.expiresAt,
        aiPolicy: studentAiPolicy,
        sharedActivities,
    };
}

function _alloNextSharedActivitySummaryOrder(currentValue, result, requestSequence, requestScope, activeScope) {
    if (!result || typeof result !== 'object') return null;
    const scope = String(requestScope || '');
    if (!scope || scope !== String(activeScope || '')) return null;
    const previous = currentValue && typeof currentValue === 'object'
        ? currentValue
        : null;
    const current = previous && previous.scope === scope
        ? previous
        : { scope, sequence: 0, version: -1 };
    const sequence = Number.isFinite(Number(requestSequence))
        ? Number(requestSequence)
        : 0;
    const hasVersion = result.version !== undefined
        && result.version !== null
        && Number.isFinite(Number(result.version));
    const version = hasVersion ? Number(result.version) : -1;
    // Server version is authoritative. For equal or unversioned results,
    // request order breaks ties so a slower poll cannot undo a submission or
    // moderation response that has already reached the panel.
    if (hasVersion && version < current.version) return null;
    if (hasVersion && version === current.version && sequence < current.sequence) return null;
    if (!hasVersion && current.version >= 0) return null;
    if (!hasVersion && sequence < current.sequence) return null;
    return {
        scope,
        sequence,
        version: hasVersion ? version : current.version,
    };
}


// ── Shared-activity credentials, one per RESPONDENT (not per device) ──────
// A device may be handed round a staffroom or a classroom. Keeping a single
// credential per activity meant the second person to answer inherited the
// first person's identity and overwrote their row. These helpers keep a map
// of credentials so each respondent gets their own, and are pure so they can
// be tested without React or a network.
const ALLO_ACTIVITY_CRED_VERSION = 2;

// Accepts the legacy v1 shape ({uid, pt}) and migrates it into slot "s1", so
// an in-flight respondent is never logged out by the upgrade.
function alloNormalizeCredentialStore(raw) {
  let parsed = raw;
  if (typeof parsed === 'string') { try { parsed = JSON.parse(parsed, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) { parsed = null; } }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { v: ALLO_ACTIVITY_CRED_VERSION, active: '', slots: Object.create(null) };
  if (parsed.uid && parsed.pt) {
    const s = Object.create(null);
    s.s1 = { uid: String(parsed.uid), pt: String(parsed.pt), label: '' };
    return { v: ALLO_ACTIVITY_CRED_VERSION, active: 's1', slots: s };
  }
  const slots = Object.create(null);
  const rawSlots = parsed.slots && typeof parsed.slots === 'object' && !Array.isArray(parsed.slots) ? parsed.slots : {};
  Object.keys(rawSlots).forEach((key) => {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') return;
    const slot = rawSlots[key];
    if (!slot || !slot.uid || !slot.pt) return;
    slots[key] = { uid: String(slot.uid), pt: String(slot.pt), label: String(slot.label || '') };
  });
  const activeKey = typeof parsed.active === 'string' ? parsed.active : '';
  const active = activeKey && Object.prototype.hasOwnProperty.call(slots, activeKey) ? activeKey : (Object.keys(slots)[0] || '');
  return { v: ALLO_ACTIVITY_CRED_VERSION, active, slots };
}

// A named respondent keys on their own name so returning to edit finds their
// row. Anonymous cannot: linking a return visit to an earlier row is exactly
// the linkage that mode promises not to keep, so each start is a new slot.
function alloCredentialSlotKey(identityMode, label, store) {
  const cleaned = String(label || '').trim().toLowerCase().slice(0, 40);
  if (identityMode !== 'anonymous' && cleaned) return 'n:' + cleaned;
  const taken = store && store.slots && typeof store.slots === 'object' ? store.slots : {};
  let n = 1;
  while (Object.prototype.hasOwnProperty.call(taken, 's' + n)) n++;
  return 's' + n;
}

function alloCredentialStoreWith(store, slotKey, credential, label) {
  const base = alloNormalizeCredentialStore(store);
  if (!credential || typeof credential !== 'object' || !credential.uid || !credential.pt) return base;
  const slots = Object.assign(Object.create(null), base.slots);
  const keyStr = String(slotKey || 's1');
  const safeKey = (keyStr === '__proto__' || keyStr === 'constructor' || keyStr === 'prototype') ? 's1' : keyStr;
  slots[safeKey] = { uid: String(credential.uid), pt: String(credential.pt), label: String(label || '') };
  return { v: ALLO_ACTIVITY_CRED_VERSION, active: safeKey, slots };
}

function alloActiveCredential(store) {
  const base = alloNormalizeCredentialStore(store);
  const slot = base.active && Object.prototype.hasOwnProperty.call(base.slots, base.active) ? base.slots[base.active] : null;
  return slot && slot.uid && slot.pt ? { uid: slot.uid, pt: slot.pt, label: slot.label } : null;
}

// Who has already answered on THIS device, so the client can offer "continue
  // as Sam instead of assuming the person holding it is whoever typed last.
function alloCredentialRoster(store) {
  const base = alloNormalizeCredentialStore(store);
  return Object.keys(base.slots).map((key) => ({
    key,
    label: base.slots[key].label,
    active: key === base.active
  }));
}

const SharedAssignmentActivityPanel = React.memo(function SharedAssignmentActivityPanel({
    activity,
    mailbox,
    admin = '',
    mode = 'student',
    addToast = () => {},
    t,
}) {
    if (typeof t === 'function') _alloW2PropT = t;
    const isTeacher = mode === 'teacher';
    // A question_board is a different surface on the same sidecar. Branching
    // here rather than at the call sites means both places that already open
    // this panel support boards without either being touched.
    const isQuestionBoard = activity?.type === 'question_board';
    const isPoll = activity?.type === 'availability';
    const isSignup = activity?.type === 'signup';
    const isSurvey = activity?.type === 'survey';
    const [signupClaims, setSignupClaims] = React.useState([]);
    const [signupName, setSignupName] = React.useState('');
    const ratingActivity = _alloNormalizeSharedRatingActivity(activity);
    const effectiveActivity = ratingActivity || activity;
    const activityMeta = _alloSharedActivityUiMeta(effectiveActivity);
    const localizedActivityTitle = effectiveActivity?.type === 'question_board'
        ? tr("shared_activity.ui.driving_questions_board", "Driving questions board")
        : effectiveActivity?.type === 'survey'
            ? tr("shared_activity.ui.survey", "Survey")
            : effectiveActivity?.type === 'availability'
                ? tr("shared_activity.ui.availability_poll", "Availability poll")
                : effectiveActivity?.type === 'signup'
                    ? tr("shared_activity.ui.sign_up_sheet", "Sign-up sheet")
                    : activityMeta.isRating
                        ? tr("shared_activity.ui.class_rating", "Class rating")
                        : tr("shared_activity.ui.class_word_cloud", "Class word cloud");
    const isRating = activityMeta.isRating;
    const packId = String(mailbox?.id || '');
    const activityId = String(effectiveActivity?.activityId || '');
    const activityScope = JSON.stringify([mailbox?.url || '', packId, activityId, mode]);
    const mailboxUrl = String(mailbox?.url || '');
    const packSecret = String(mailbox?.secret || '');
    const scopeToken = React.useMemo(() => ({}), [activityScope, packSecret, admin, effectiveActivity?.type]);
    const scopeTokenRef = React.useRef(scopeToken);
    scopeTokenRef.current = scopeToken;
    const credentialRequestRef = React.useRef(null);
    const mutationRef = React.useRef(null);
    const draftDirtyRef = React.useRef(false);
    const [saveNotice, setSaveNotice] = React.useState('');
    const [surveyInvalidId, setSurveyInvalidId] = React.useState('');
    const credentialRef = React.useRef(null);
    const activeActivityScopeRef = React.useRef(activityScope);
    const requestSequenceRef = React.useRef(0);
    const lastAppliedSummaryRef = React.useRef({ scope: activityScope, sequence: 0, version: -1 });
    const startFreshTriggerRef = React.useRef(null);
    const cancelStartFreshRef = React.useRef(null);
    const prevArmStartFreshRef = React.useRef(false);
    const [summary, setSummary] = React.useState(null);
    const [term, setTerm] = React.useState('');
    const [ratingValue, setRatingValue] = React.useState(null);
    // Availability poll. Declared here with every other hook: the type-based
    // dispatch lower down is deliberately placed after all hooks, and adding
    // state below it would change hook order when the activity type changes.
    const [pollPicks, setPollPicks] = React.useState({});
    const [pollName, setPollName] = React.useState('');
    // Survey: one answers map across all items, plus the respondent's name
    // for real_name mode. Declared with every other hook (see note above).
    const [surveyAnswers, setSurveyAnswers] = React.useState({});
    const [surveyName, setSurveyName] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState('');
    const [crisisAlert, setCrisisAlert] = React.useState(false);
    const [lastUpdatedAt, setLastUpdatedAt] = React.useState(0);
    const [credVersion, setCredVersion] = React.useState(0);
    const [armStartFresh, setArmStartFresh] = React.useState(false);
    activeActivityScopeRef.current = activityScope;

    const learnerScope = typeof window !== 'undefined' && typeof window.__alloActiveLearnerKey === 'string'
        ? window.__alloActiveLearnerKey.trim().slice(0, 64)
        : '';
    const storageKey = learnerScope
        ? `allo_shared_activity_v1:${learnerScope}:${packId}:${activityId}`
        : `allo_shared_activity_v1:${packId}:${activityId}`;
    const identityModeHint = String(summary?.identityMode || effectiveActivity?.identityMode || ((isRating || (!isPoll && !isSignup && !isSurvey && !isQuestionBoard)) ? 'anonymous' : ''));
    const isSharedStudentDevice = !isTeacher && typeof window !== 'undefined'
        && (window.__alloQrStudentMode === true || window.__alloStudentView === true);
    const useSessionOnlyCredStore = identityModeHint === 'anonymous' || isSharedStudentDevice;
    const getCredStorage = React.useCallback(() => {
        try {
            if (useSessionOnlyCredStore && typeof sessionStorage !== 'undefined') return sessionStorage;
            return localStorage;
        } catch (_) { return null; }
    }, [useSessionOnlyCredStore]);

    React.useEffect(() => {
        if (!useSessionOnlyCredStore) return;
        try {
            if (typeof localStorage !== 'undefined') localStorage.removeItem(storageKey);
        } catch (_) {}
    }, [useSessionOnlyCredStore, storageKey]);

    React.useEffect(() => {
        if (armStartFresh) {
            cancelStartFreshRef.current?.focus?.();
        } else if (prevArmStartFreshRef.current) {
            startFreshTriggerRef.current?.focus?.();
        }
        prevArmStartFreshRef.current = armStartFresh;
    }, [armStartFresh]);

    React.useEffect(() => {
        credentialRef.current = null; credentialRequestRef.current = null; mutationRef.current = null; draftDirtyRef.current = false;
        scopeTokenRef.current = scopeToken;
        setSaveNotice(''); setSurveyInvalidId(''); setPollPicks({}); setPollName(''); setSignupClaims([]); setSignupName('');
        lastAppliedSummaryRef.current = { scope: activityScope, sequence: 0, version: -1 };
        setSummary(null);
        setTerm('');
        setRatingValue(null);
        setSurveyAnswers({});
        setSurveyName('');
        setError('');
        setCrisisAlert(false);
        setBusy(false);
        setLastUpdatedAt(0);
        setCredVersion(v => v + 1);
        setArmStartFresh(false);
        return () => { if (scopeTokenRef.current === scopeToken) scopeTokenRef.current = null; };
    }, [activityScope, scopeToken]);

    // Writes into the respondent MAP, never over it, so one person answering
    // does not evict another who used the same device. Before identityMode is
    // confirmed by the activity or server, persist new joins only in
    // sessionStorage (fail-closed FERPA guard for anonymous activities).
    const rememberCredential = React.useCallback((credential, slotKey, label) => {
        if (scopeTokenRef.current !== scopeToken) throw new Error('Activity changed');
        credentialRef.current = credential;
        try {
            const storeApi = (!identityModeHint && typeof sessionStorage !== 'undefined') ? sessionStorage : getCredStorage();
            const raw = (!isSharedStudentDevice && storeApi) ? storeApi.getItem(storageKey) : null;
            const next = alloCredentialStoreWith(raw, slotKey, credential, label);
            if (storeApi) storeApi.setItem(storageKey, JSON.stringify(next));
        } catch (_) {}
        setCredVersion(v => v + 1);
        return credential;
    }, [getCredStorage, identityModeHint, isSharedStudentDevice, storageKey, scopeToken]);

    // "Someone else is answering": mint a FRESH identity rather than reusing
    // whatever is cached. The server issues a new uid per join, so this is the
    // whole fix.
    const startNewRespondent = React.useCallback(async (identityMode, label) => {
        credentialRef.current = null;
        const storeApi = getCredStorage();
        if (isSharedStudentDevice) {
            try { if (typeof localStorage !== 'undefined') localStorage.removeItem(storageKey); } catch (_) {}
            try { if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(storageKey); } catch (_) {}
        }
        let store = null;
        try { store = isSharedStudentDevice ? null : alloNormalizeCredentialStore(storeApi ? storeApi.getItem(storageKey) : null); } catch (_) {}
        const slotKey = alloCredentialSlotKey(identityMode, label, store);
        const existing = (!isSharedStudentDevice && store && store.slots) ? store.slots[slotKey] : null;
        if (existing && existing.uid && existing.pt) {
            // A named respondent returning to change their answer keeps their
            // row instead of appearing twice in the tally.
            credentialRef.current = { uid: existing.uid, pt: existing.pt };
            try {
                const reactivated = alloCredentialStoreWith(storeApi ? storeApi.getItem(storageKey) : null, slotKey, existing, label || existing.label);
                if (storeApi) storeApi.setItem(storageKey, JSON.stringify(reactivated));
            } catch (_) {}
            setCredVersion(v => v + 1);
            return credentialRef.current;
        }
        const joined = await _alloMailboxCallWithRetry(mailboxUrl, {
            a: 'joinactivity', id: packId, k: packSecret, aid: activityId,
        });
        if (!joined || !joined.uid || !joined.pt) throw new Error('Could not join activity');
        return rememberCredential({ uid: joined.uid, pt: joined.pt }, slotKey, label);
    }, [activityId, getCredStorage, isSharedStudentDevice, mailboxUrl, packId, packSecret, rememberCredential, storageKey]);

    const clearCredential = React.useCallback(() => {
        const droppedUid = credentialRef.current && credentialRef.current.uid;
        credentialRef.current = null;
        const pruneStore = (storeApi) => {
            if (!storeApi) return;
            try {
                const store = alloNormalizeCredentialStore(storeApi.getItem(storageKey));
                if (!store || !store.slots || typeof store.slots !== 'object') {
                    storeApi.removeItem(storageKey);
                    return;
                }
                const nextSlots = Object.assign(Object.create(null), store.slots);
                const activeKey = store.active;
                if (activeKey && Object.prototype.hasOwnProperty.call(nextSlots, activeKey)) {
                    delete nextSlots[activeKey];
                }
                if (droppedUid) {
                    Object.keys(nextSlots).forEach((k) => {
                        if (nextSlots[k] && nextSlots[k].uid === droppedUid) delete nextSlots[k];
                    });
                }
                const remainingKeys = Object.keys(nextSlots);
                if (remainingKeys.length === 0) {
                    storeApi.removeItem(storageKey);
                } else {
                    storeApi.setItem(storageKey, JSON.stringify({ ...store, active: '', slots: nextSlots }));
                }
            } catch (_) {}
        };
        try { pruneStore(typeof localStorage !== 'undefined' ? localStorage : null); } catch (_) {}
        try { pruneStore(typeof sessionStorage !== 'undefined' ? sessionStorage : null); } catch (_) {}
        setCredVersion(v => v + 1);
    }, [storageKey]);

    const ensureCredential = React.useCallback(async () => {
        if (scopeTokenRef.current !== scopeToken) throw new Error('Activity changed');
        if (isTeacher) return null;
        const current = credentialRef.current;
        if (current?.uid && current?.pt) return current;
        try {
            const storeApi = getCredStorage();
            const saved = storeApi ? alloActiveCredential(storeApi.getItem(storageKey)) : null;
            if (saved) {
                credentialRef.current = saved;
                return saved;
            }
            if (!identityModeHint && typeof sessionStorage !== 'undefined' && storeApi !== sessionStorage) {
                const sessionSaved = alloActiveCredential(sessionStorage.getItem(storageKey));
                if (sessionSaved) {
                    credentialRef.current = sessionSaved;
                    return sessionSaved;
                }
            }
        } catch (_) {}
        if (credentialRequestRef.current?.scopeToken === scopeToken) return credentialRequestRef.current.promise;
        const request = { scopeToken };
        request.promise = _alloMailboxCallWithRetry(mailboxUrl, {
            a: 'joinactivity', id: packId, k: packSecret, aid: activityId,
        }).then(joined => {
            if (!joined || !joined.uid || !joined.pt) throw new Error('Could not join activity');
            return rememberCredential({ uid: joined.uid, pt: joined.pt }, 's1', '');
        })
          .finally(() => { if (credentialRequestRef.current === request) credentialRequestRef.current = null; });
        credentialRequestRef.current = request;
        return request.promise;
    }, [activityId, getCredStorage, identityModeHint, isTeacher, mailboxUrl, packId, packSecret, rememberCredential, storageKey, scopeToken]);

    const callStudentUpdate = React.useCallback(async (payload) => {
        let credential = await ensureCredential();
        const send = (current) => {
            if (scopeTokenRef.current !== scopeToken) throw new Error('Activity changed');
            return _alloMailboxCallWithRetry(mailboxUrl, {
            a: 'activityupsert', id: packId, aid: activityId,
            uid: current.uid, pt: current.pt, ...payload,
        }); };
        try {
            return await send(credential);
        } catch (requestError) {
            if (scopeTokenRef.current !== scopeToken || !String(requestError?.code || '').includes('denied')) throw requestError;
            clearCredential();
            credential = await ensureCredential();
            return send(credential);
        }
    }, [activityId, clearCredential, ensureCredential, mailboxUrl, packId, scopeToken]);

    const applySharedActivitySummary = React.useCallback((result, requestSequence, requestScope) => {
        if (scopeTokenRef.current !== scopeToken) return false;
        const nextOrder = _alloNextSharedActivitySummaryOrder(
            lastAppliedSummaryRef.current,
            result,
            requestSequence,
            requestScope,
            activeActivityScopeRef.current
        );
        if (!nextOrder) return false;
        lastAppliedSummaryRef.current = nextOrder;
        setSummary(result);
        if (!draftDirtyRef.current) {
            const safeMap = (source) => {
                const out = Object.create(null);
                if (!source || typeof source !== 'object' || Array.isArray(source)) return out;
                Object.keys(source).forEach((k) => {
                    if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
                    out[k] = source[k];
                });
                return out;
            };
            const cleanName = _alloSanitizeDisplayText(result?.own?.name || '', 40);
            setPollPicks(safeMap(result?.own?.picks)); setPollName(cleanName);
            setSignupClaims(Array.isArray(result?.own?.claims) ? result.own.claims.filter(id => typeof id === 'string' && id) : []); setSignupName(cleanName);
            setSurveyAnswers(safeMap(result?.own?.answers)); setSurveyName(cleanName);
        }
        setLastUpdatedAt(Date.now());
        return true;
    }, [scopeToken]);

    const refresh = React.useCallback(async ({ quiet = false, retryCredential = true, allowDuringMutation = false } = {}) => {
        if (isQuestionBoard || !mailboxUrl || !packId || !activityId || (!allowDuringMutation && mutationRef.current) || scopeTokenRef.current !== scopeToken) return null;
        const requestSequence = ++requestSequenceRef.current;
        let requestedUid = null;
        if (!quiet) setBusy(true);
        try {
            let result;
            if (isTeacher) {
                result = await _alloMailboxCallWithRetry(mailboxUrl, {
                    a: 'getactivityadmin', admin, id: packId, aid: activityId,
                });
            } else {
                const credential = await ensureCredential();
                requestedUid = credential && credential.uid ? credential.uid : null;
                try {
                    result = await _alloMailboxCallWithRetry(mailboxUrl, {
                        a: 'getactivitysummary', id: packId, aid: activityId,
                        uid: credential.uid, pt: credential.pt,
                    });
                } catch (requestError) {
                    if (scopeTokenRef.current !== scopeToken || !retryCredential || !String(requestError?.code || '').includes('denied')) throw requestError;
                    clearCredential();
                    const retry = await ensureCredential();
                    requestedUid = retry && retry.uid ? retry.uid : null;
                    result = await _alloMailboxCallWithRetry(mailboxUrl, {
                        a: 'getactivitysummary', id: packId, aid: activityId,
                        uid: retry.uid, pt: retry.pt,
                    });
                }
                if (requestedUid && credentialRef.current && credentialRef.current.uid !== requestedUid) return null;
            }
            const applied = applySharedActivitySummary(result, requestSequence, activityScope);
            if (applied) {
                if (result?.own?.text) setTerm(current => current || result.own.text);
                if (Number.isInteger(result?.own?.value)) setRatingValue(current => current == null ? result.own.value : current);
                if (!quiet) setError('');
            }
            return result;
        } catch (requestError) {
            const currentOrder = lastAppliedSummaryRef.current || { sequence: 0 };
            if (!quiet && activeActivityScopeRef.current === activityScope && scopeTokenRef.current === scopeToken && requestSequence >= currentOrder.sequence) {
                setError(tr("shared_activity.ui.the_could_not_update_check_the", "The {v1} could not update. Check the connection and try again.", { v1: localizedActivityTitle.toLowerCase() }));
            }
            return null;
        } finally {
            if (!quiet && !mutationRef.current && activeActivityScopeRef.current === activityScope && scopeTokenRef.current === scopeToken) setBusy(false);
        }
    }, [activityId, activityMeta.title, activityScope, admin, applySharedActivitySummary, clearCredential, ensureCredential, isQuestionBoard, isTeacher, localizedActivityTitle, mailboxUrl, packId, scopeToken]);

    React.useEffect(() => {
        if (isQuestionBoard) return undefined;
        let cancelled = false;
        let timer = null;
        const tick = async (quiet) => {
            if (cancelled) return;
            await refresh({ quiet });
            if (cancelled) return;
            const hidden = typeof document !== 'undefined' && document.hidden;
            timer = setTimeout(() => tick(true), hidden ? 60000 : 15000);
        };
        tick(false);
        const wake = () => {
            if (cancelled || (typeof document !== 'undefined' && document.hidden)) return;
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => tick(true), 250);
        };
        try { document.addEventListener('visibilitychange', wake); } catch (_) {}
        try { window.addEventListener('online', wake); } catch (_) {}
        return () => {
            cancelled = true;
            if (timer) clearTimeout(timer);
            try { document.removeEventListener('visibilitychange', wake); } catch (_) {}
            try { window.removeEventListener('online', wake); } catch (_) {}
        };
    }, [isQuestionBoard, refresh]);

    const handleSwitchRespondent = React.useCallback(async (targetMode, targetLabel = '') => {
        if (isTeacher || busy || mutationRef.current || scopeTokenRef.current !== scopeToken) return;
        const mutation = { scopeToken, kind: 'switch-respondent' };
        mutationRef.current = mutation;
        const switchSeq = ++requestSequenceRef.current;
        lastAppliedSummaryRef.current = { scope: activityScope, sequence: switchSeq, version: -1 };
        setBusy(true); setError(''); setSaveNotice(''); setSurveyInvalidId('');
        draftDirtyRef.current = false;
        setPollPicks({}); setPollName(''); setSignupClaims([]); setSignupName('');
        setSurveyAnswers({}); setSurveyName(''); setTerm(''); setRatingValue(null);
        try {
            await startNewRespondent(targetMode || identityModeHint || 'anonymous', targetLabel);
            if (mutationRef.current === mutation) {
                await refresh({ quiet: false, retryCredential: false, allowDuringMutation: true });
            }
        } catch (_) {
            if (activeActivityScopeRef.current === activityScope && scopeTokenRef.current === scopeToken) {
                setError(tr("shared_activity.ui.could_not_start_a_fresh_session", "Could not start a fresh session on this device. Check the connection and try again."));
            }
        } finally {
            if (mutationRef.current === mutation) mutationRef.current = null;
            if (activeActivityScopeRef.current === activityScope && scopeTokenRef.current === scopeToken) setBusy(false);
        }
    }, [activityScope, busy, identityModeHint, isTeacher, refresh, scopeToken, startNewRespondent]);

    const submitTerm = async (event) => {
        event?.preventDefault?.();
        if (busy || mutationRef.current || summary?.closed || scopeTokenRef.current !== scopeToken) return;
        const polling = window.AlloModules?.LivePolling;
        const normalized = polling?.normalizeWordCloudTerm
            ? polling.normalizeWordCloudTerm(term)
            : String(term || '').replace(/\s+/g, ' ').trim().slice(0, 60);
        if (!normalized) {
            setError(tr("shared_activity.ui.enter_one_word_or_a_short", "Enter one word or a short phrase first."));
            return;
        }
        if (!isTeacher && _screenSharedActivityCrisis(normalized)) {
            setCrisisAlert(true);
            setError('');
            try { window.SelHub?.showCrisisModal?.({ toolName: 'shared_word_cloud', contentSnippet: normalized }); } catch (_) {}
            return;
        }
        setCrisisAlert(false);
        const mutation = { scopeToken };
        mutationRef.current = mutation;
        setBusy(true);
        const requestSequence = ++requestSequenceRef.current;
        try {
            const result = await callStudentUpdate({ term: normalized });
            if (scopeTokenRef.current !== scopeToken || mutationRef.current !== mutation) return;
            if (!result || result.ok === false) throw Object.assign(new Error('Word not saved'), { code: result?.e });
            if (applySharedActivitySummary(result, requestSequence, activityScope)) {
                setTerm(result?.own?.text || normalized);
                setError('');
            }
            if (activeActivityScopeRef.current === activityScope && scopeTokenRef.current === scopeToken) {
                addToast(result?.own?.status === 'approved'
                    ? tr("shared_activity.ui.your_word_is_now_part_of", "Your word is now part of the anonymous class cloud.")
                    : tr("shared_activity.ui.your_word_was_saved_and_is", "Your word was saved and is waiting for teacher review."), 'success');
            }
        } catch (requestError) {
            if (activeActivityScopeRef.current === activityScope && scopeTokenRef.current === scopeToken) {
                const code = String(requestError?.code || requestError?.message || '');
                setError(
                    (code.includes('expired') || code.includes('poll-closed'))
                        ? tr("shared_activity.ui.word_cloud_closed_error", "This word cloud has closed and is no longer accepting responses.")
                        : code.includes('activity-full')
                            ? tr("shared_activity.ui.activity_full_limit", "This activity has reached its response limit. Ask your teacher if more spots can be opened.")
                            : (code.includes('rate-limited') || code.includes('busy'))
                                ? tr("shared_activity.ui.mailbox_busy_try_again", "The class mailbox is busy right now. Wait a few seconds and try Save again.")
                                : tr("shared_activity.ui.your_word_was_not_saved_check", "Your word was not saved. Check the connection and use Save again.")
                );
            }
        } finally {
            if (mutationRef.current === mutation) mutationRef.current = null;
            if (activeActivityScopeRef.current === activityScope && scopeTokenRef.current === scopeToken) setBusy(false);
        }
    };

    const submitRating = async (event) => {
        event?.preventDefault?.();
        if (busy || mutationRef.current || summary?.closed || scopeTokenRef.current !== scopeToken) return;
        if (!ratingActivity || !Number.isInteger(ratingValue)
            || ratingValue < ratingActivity.minValue
            || ratingValue > ratingActivity.maxValue) {
            setError(tr("shared_activity.ui.choose_one_rating_before_saving", "Choose one rating before saving."));
            return;
        }
        const mutation = { scopeToken };
        mutationRef.current = mutation;
        setBusy(true);
        const requestSequence = ++requestSequenceRef.current;
        try {
            const result = await callStudentUpdate({ value: ratingValue });
            if (scopeTokenRef.current !== scopeToken || mutationRef.current !== mutation) return;
            if (!result || result.ok === false) throw Object.assign(new Error('Rating not saved'), { code: result?.e });
            if (applySharedActivitySummary(result, requestSequence, activityScope)) {
                setRatingValue(Number.isInteger(result?.own?.value) ? result.own.value : ratingValue);
                setError('');
            }
            if (activeActivityScopeRef.current === activityScope && scopeTokenRef.current === scopeToken) {
                addToast(tr("shared_activity.ui.your_rating_was_saved_anonymously_you", "Your rating was saved anonymously. You can update it while the assignment is open."), 'success');
            }
        } catch (requestError) {
            if (activeActivityScopeRef.current === activityScope && scopeTokenRef.current === scopeToken) {
                const code = String(requestError?.code || requestError?.message || '');
                setError(
                    (code.includes('expired') || code.includes('poll-closed'))
                        ? tr("shared_activity.ui.rating_closed_error", "This class rating has closed and is no longer accepting responses.")
                        : code.includes('activity-full')
                            ? tr("shared_activity.ui.activity_full_limit", "This activity has reached its response limit. Ask your teacher if more spots can be opened.")
                            : (code.includes('rate-limited') || code.includes('busy'))
                                ? tr("shared_activity.ui.mailbox_busy_try_again", "The class mailbox is busy right now. Wait a few seconds and try Save again.")
                                : tr("shared_activity.ui.your_rating_was_not_saved_check", "Your rating was not saved. Check the connection and use Save again.")
                );
            }
        } finally {
            if (mutationRef.current === mutation) mutationRef.current = null;
            if (activeActivityScopeRef.current === activityScope && scopeTokenRef.current === scopeToken) setBusy(false);
        }
    };

    const moderate = async (uid, status) => {
        if (!isTeacher || isRating || !uid || busy || mutationRef.current || scopeTokenRef.current !== scopeToken) return;
        const mutation = { scopeToken };
        mutationRef.current = mutation;
        setBusy(true);
        try {
            const result = await _alloMailboxCallWithRetry(mailboxUrl, {
                a: 'moderateactivity', admin, id: packId, aid: activityId, uid, status,
            });
            if (scopeTokenRef.current !== scopeToken || mutationRef.current !== mutation) return;
            if (!result || result.ok === false) throw Object.assign(new Error('Moderation not saved'), { code: result?.e });
            mutationRef.current = null;
            const refreshed = await refresh({ quiet: true });
            if (activeActivityScopeRef.current === activityScope && scopeTokenRef.current === scopeToken) {
                setError(refreshed ? '' : tr("shared_activity.ui.that_change_saved_but_the_moderation", "That change saved, but the moderation list could not refresh. Check the connection and refresh again."));
            }
        } catch (requestError) {
            if (activeActivityScopeRef.current === activityScope && scopeTokenRef.current === scopeToken) {
                setError(tr("shared_activity.ui.that_moderation_change_did_not_save", "That moderation change did not save. Please try again."));
            }
        } finally {
            if (mutationRef.current === mutation) mutationRef.current = null;
            if (activeActivityScopeRef.current === activityScope && scopeTokenRef.current === scopeToken) setBusy(false);
        }
    };

    const markDraftChanged = () => { draftDirtyRef.current = true; setSaveNotice(''); setError(''); setSurveyInvalidId(''); };
    const blockComposingEnter = (e) => {
        if (e.key === 'Enter' && (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229)) {
            e.preventDefault();
        }
    };
    const saveSharedResponse = async (payload, message) => {
        if (busy || mutationRef.current || !summary || summary.closed || scopeTokenRef.current !== scopeToken) return;
        const mutation = { scopeToken };
        mutationRef.current = mutation;
        const sequence = ++requestSequenceRef.current;
        setBusy(true); setError(''); setSaveNotice('');
        try {
            const result = await callStudentUpdate(payload);
            if (scopeTokenRef.current !== scopeToken || mutationRef.current !== mutation) return;
            if (!result || result.ok === false) throw Object.assign(new Error('Response not saved'), { code: result?.e });
            draftDirtyRef.current = false;
            if (summary?.identityMode === 'real_name' && payload?.nm && credentialRef.current?.uid) {
                rememberCredential(credentialRef.current, alloCredentialSlotKey('real_name', payload.nm, null), payload.nm);
            }
            applySharedActivitySummary(result, sequence, activityScope);
            setSaveNotice(message); addToast(message, 'success');
        } catch (requestError) {
            if (scopeTokenRef.current !== scopeToken || mutationRef.current !== mutation) return;
            const code = String(requestError?.code || requestError?.message || '');
            const errorMessage = code.includes('slot-full')
                ? tr("shared_activity.ui.slot_filled_conflict", "That slot filled before your choice was saved. {v1}Review the updated slots and choose again.", {
                    v1: (Array.isArray(summary?.own?.claims) && summary.own.claims.length)
                        ? tr("shared_activity.ui.previous_reservation_unchanged", "Your previous reservation is unchanged. ")
                        : tr("shared_activity.ui.no_reservation_made", "No reservation was made. "),
                })
                : (code.includes('poll-closed') || code.includes('expired'))
                    ? tr("shared_activity.ui.activity_closed_before_save", "This activity closed before your changes were saved.")
                    : code.includes('activity-full')
                        ? tr("shared_activity.ui.activity_full_limit", "This activity has reached its response limit. Ask your teacher if more spots can be opened.")
                        : (code.includes('rate-limited') || code.includes('busy'))
                            ? tr("shared_activity.ui.too_many_requests_draft_kept", "The class mailbox is busy right now. Your draft is still here; wait a few seconds and try Save again.")
                            : (code.includes('survey-bytes') || code.includes('bad-answers'))
                                ? tr("shared_activity.ui.answers_too_long_draft_kept", "One or more answers are too long or out of range. Your draft is still here; shorten long text and try Save again.")
                                : tr("shared_activity.ui.changes_not_saved_draft_kept", "Your changes were not saved. Your draft is still here; check the connection and try Save again.");
            if (code.includes('slot-full') || code.includes('poll-closed') || code.includes('expired')) {
                mutationRef.current = null;
                await refresh({ quiet: true });
                if (scopeTokenRef.current !== scopeToken || mutationRef.current) return;
            }
            setError(errorMessage);
        } finally {
            if (scopeTokenRef.current === scopeToken && (!mutationRef.current || mutationRef.current === mutation)) {
                mutationRef.current = null; setBusy(false);
            }
        }
    };

    const terms = Array.isArray(summary?.terms) ? summary.terms : [];
    const distribution = Array.isArray(summary?.distribution) ? summary.distribution : [];
    const responses = Array.isArray(summary?.responses) ? summary.responses : [];
    const renderer = window.AlloModules?.LivePolling?.renderWordCloudItems;
    const ownStatus = summary?.own?.status;
    const ratingLabel = (value) => {
        if (!Number.isInteger(value) || !ratingActivity) return '';
        return ratingActivity.labels[value - ratingActivity.minValue] || String(value);
    };
    const statusText = isRating
        ? (ownStatus === 'recorded' && Number.isInteger(summary?.own?.value)
            ? tr("shared_activity.ui.saved_anonymously_rating", "Saved anonymously: {v1}{v2}", {
                v1: summary.own.value,
                v2: ratingLabel(summary.own.value) !== String(summary.own.value) ? ` · ${ratingLabel(summary.own.value)}` : '',
            })
            : tr("shared_activity.ui.choose_one_rating_then_save", "Choose one rating, then save it."))
        : (ownStatus === 'approved'
            ? tr("shared_activity.ui.published_anonymously", "Published anonymously")
            : ownStatus === 'hidden'
                ? tr("shared_activity.ui.hidden_by_your_teacher", "Hidden by your teacher")
                : ownStatus === 'pending'
                    ? tr("shared_activity.ui.waiting_for_teacher_review", "Waiting for teacher review")
                    : '');
    const heldCount = responses.filter(row => row && row.status === 'pending').length;
    const approvedCount = responses.filter(row => row && row.status === 'approved').length;
    const hiddenCount = responses.filter(row => row && row.status === 'hidden').length;
    const safeKey = (k) => { const s = String(k ?? ''); return s !== '' && s !== '__proto__' && s !== 'constructor' && s !== 'prototype'; };
    const ownVal = (obj, k) => (obj && typeof obj === 'object' && safeKey(k) && Object.prototype.hasOwnProperty.call(obj, k)) ? obj[k] : undefined;
    const safeLikertSteps = (value) => Math.max(2, Math.min(10, Math.trunc(Number(value) || 5)));
    const ratingValues = ratingActivity
        ? Array.from({ length: ratingActivity.maxValue - ratingActivity.minValue + 1 }, (_, index) => ratingActivity.minValue + index)
        : [];
    const threshold = summary?.minParticipants || effectiveActivity?.minParticipants || 3;
    const credentialRoster = React.useMemo(() => {
        if (isTeacher || isQuestionBoard) return [];
        try {
            const storeApi = getCredStorage();
            return storeApi ? alloCredentialRoster(storeApi.getItem(storageKey)) : [];
        } catch (_) { return []; }
    }, [credVersion, getCredStorage, isQuestionBoard, isTeacher, storageKey]);
    const activeCredentialSlot = credentialRoster.find(item => item.active) || null;

    // Aggregate pedagogical pulse metrics (strictly aggregate, zero individual data).
    const ratingPulse = React.useMemo(() => {
        if (!isRating || !summary?.revealed || !distribution.length) return null;
        let total = 0;
        let weightedSum = 0;
        const sorted = distribution
            .filter(item => item && Number.isFinite(Number(item.value)))
            .map(item => ({ value: Number(item.value), count: Math.max(0, Math.floor(Number(item.count) || 0)), label: item.label }))
            .sort((a, b) => a.value - b.value);
        sorted.forEach(item => { total += item.count; weightedSum += item.value * item.count; });
        if (!total) return null;
        const mean = weightedSum / total;
        const half = total / 2;
        let cumulative = 0;
        let median = sorted[0].value;
        for (let i = 0; i < sorted.length; i += 1) {
            cumulative += sorted[i].count;
            if (cumulative >= half) { median = sorted[i].value; break; }
        }
        const minV = ratingActivity ? ratingActivity.minValue : sorted[0].value;
        const maxV = ratingActivity ? ratingActivity.maxValue : sorted[sorted.length - 1].value;
        const span = Math.max(1, maxV - minV);
        const ratio = (mean - minV) / span;
        const cue = ratio < 0.45
            ? tr("shared_activity.ui.rating_pulse_low", "Many learners signaled they need support — consider a quick reteach or worked example.")
            : ratio < 0.72
                ? tr("shared_activity.ui.rating_pulse_mid", "Mixed confidence across the class — partner discussion or a targeted check-in can bridge gaps.")
                : tr("shared_activity.ui.rating_pulse_high", "Strong overall confidence — ready for independent practice or an extension challenge.");
        return { total, mean: mean.toFixed(1), median, cue };
    }, [isRating, summary?.revealed, distribution, ratingActivity]);

    const wordCloudDigest = React.useMemo(() => {
        if (isRating || isPoll || isSignup || isSurvey || isQuestionBoard || !summary?.revealed || !terms.length) return null;
        const sorted = terms
            .filter(item => item && item.label)
            .slice()
            .sort((a, b) => (Number(b.count) || 0) - (Number(a.count) || 0));
        return {
            uniqueCount: sorted.length,
            topTerms: sorted.slice(0, 3),
        };
    }, [isRating, isPoll, isSignup, isSurvey, isQuestionBoard, summary?.revealed, terms]);

    const surveyFormItems = React.useMemo(() => (
        (summary?.items && summary.items.length ? summary.items : (effectiveActivity?.items || [])).map((rawItem, idx) => (
            rawItem && rawItem.id ? rawItem : { ...(rawItem || {}), id: `q${idx + 1}` }
        ))
    ), [summary?.items, effectiveActivity?.items]);

    const surveyProgress = React.useMemo(() => {
        if (!isSurvey || isTeacher || !surveyFormItems.length) return null;
        let answered = 0;
        let requiredRemaining = 0;
        surveyFormItems.forEach((item) => {
            const val = ownVal(surveyAnswers, item.id);
            const hasVal = val !== undefined && val !== null && String(val).trim() !== '';
            if (hasVal) answered += 1;
            else if (item.required) requiredRemaining += 1;
        });
        return { answered, total: surveyFormItems.length, requiredRemaining };
    }, [isSurvey, isTeacher, surveyFormItems, surveyAnswers]);

    const signupSlotOverview = React.useMemo(() => {
        if (!isSignup || !Array.isArray(summary?.slots) || !summary.slots.length) return null;
        const ownClaims = Array.isArray(summary?.own?.claims) ? summary.own.claims : [];
        const openSlots = summary.slots.filter(slot => slot && (slot.remaining > 0 || ownClaims.includes(slot.id))).length;
        return { openSlots, totalSlots: summary.slots.length };
    }, [isSignup, summary?.slots, summary?.own?.claims]);

    React.useEffect(() => { _ensureSharedActivityA11yCss(); }, []);

    // Deliberately placed AFTER every hook in this component. An early return
    // higher up would change hook order when the activity type changes and
    // crash the panel - the render-crash class this repo has been bitten by.
    if (isQuestionBoard) {
        return (
            <AlloQuestionBoardPanel activity={activity} mailbox={mailbox} admin={admin} mode={mode} addToast={addToast} t={t} />
        );
    }

    return (
      <section data-shared-activity="true" aria-busy={busy} className="min-w-0 break-words rounded-2xl border border-sky-200 bg-gradient-to-b from-sky-50 to-white p-4 text-start" aria-label={tr("shared_activity.ui.shared", "Shared {v1}", { v1: localizedActivityTitle.toLowerCase() })}>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-700 text-xs font-black text-white" aria-hidden="true">{activityMeta.shortLabel}</div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-black text-slate-900">{localizedActivityTitle}</h3>
              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-black uppercase tracking-wide text-sky-800">{tr("shared_activity.ui.shared_assignment", "Shared assignment")}</span>
              {isRating && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-black uppercase tracking-wide text-violet-800">{tr("shared_activity.ui.not_scored", "Not scored")}</span>}
            </div>
            <p className="mt-1 text-sm font-bold leading-snug text-slate-800">{effectiveActivity?.prompt || summary?.prompt}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {(isPoll || isSignup || isSurvey)
                ? (isTeacher ? tr("shared_activity.ui.review_responses_here_as_participants_comple", "Review responses here as participants complete this assignment.") : tr("shared_activity.ui.answer_in_your_own_time_saved", "Answer in your own time. Saved responses remain available when you reopen this assignment."))
                : isRating
                ? tr("shared_activity.ui.anonymous_class_totals_update_while_this", "Anonymous class totals update while this assignment is open. Ratings are formative and never marked correct or incorrect.")
                : tr("shared_activity.ui.anonymous_class_totals_update_while_this_2", "Anonymous class totals update while this assignment is open. The teacher does not need to be logged in.")}
            </p>
          </div>
        </div>

        {!summary && <p role="status" aria-atomic="true" className="mt-3 text-sm text-slate-700">{busy ? tr("shared_activity.ui.loading_activity", "Loading activity…") : tr("shared_activity.ui.activity_unavailable_use_refresh_to_try", "Activity unavailable. Use Refresh to try again.")}</p>}
        {saveNotice && <p role="status" aria-atomic="true" className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm font-bold text-emerald-800">{saveNotice}</p>}
        {(isPoll || isSignup || isSurvey) && summary && (() => {
          const closesMs = summary.closesAt ? Date.parse(summary.closesAt) : NaN;
          return <p className="mt-3 text-xs text-slate-600">{summary.identityMode === 'real_name' ? (isTeacher ? tr("shared_activity.ui.names_are_shown_with_individual_responses", "Names are shown with individual responses.") : tr("shared_activity.ui.the_organizer_can_see_your_name", "The organizer can see your name and responses.")) : summary.identityMode === 'codename' ? (isTeacher ? tr("shared_activity.ui.individual_responses_are_shown_under_assigne", "Individual responses are shown under assigned codenames.") : tr("shared_activity.ui.the_organizer_can_see_responses_under", "The organizer can see responses under your assigned codename.")) : tr("shared_activity.ui.the_organizer_sees_anonymous_combined_result", "The organizer sees anonymous combined results.")}{Number.isFinite(closesMs) ? (" " + tr("shared_activity.ui.closes", "Closes") + " ") + new Date(closesMs).toLocaleString() + '.' : ''}</p>;
        })()}
        {!isTeacher && summary && (credentialRoster.length > 0 || summary?.own) && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white/80 px-2.5 py-1.5 text-xs text-slate-700">
            <span>
              {activeCredentialSlot?.label
                ? tr("shared_activity.ui.responding_as", "Responding as {v1}", { v1: activeCredentialSlot.label })
                : (useSessionOnlyCredStore
                    ? tr("shared_activity.ui.active_session_on_this_device_clears", "Active session on this device (clears when tab closes)")
                    : tr("shared_activity.ui.active_session_saved_on_this_device", "Active session saved on this device"))}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {!isSharedStudentDevice && credentialRoster.filter(item => item.label && !item.active).slice(0, 4).map(item => (
                <button key={item.key} type="button" disabled={busy} onClick={() => handleSwitchRespondent(summary?.identityMode || 'real_name', item.label)} className="min-h-11 rounded border border-sky-300 bg-sky-50 px-3 py-1 font-bold text-sky-900 hover:bg-sky-100 disabled:opacity-50">
                  {item.label}
                </button>
              ))}
              {armStartFresh ? (
                <span className="inline-flex items-center gap-1" onKeyDown={(e) => { if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setArmStartFresh(false); } }}>
                  <button type="button" disabled={busy} onClick={() => { setArmStartFresh(false); handleSwitchRespondent(summary?.identityMode || identityModeHint || 'anonymous', ''); }} className="min-h-11 rounded border border-rose-300 bg-rose-50 px-3 py-1 font-bold text-rose-900 hover:bg-rose-100 disabled:opacity-50">{tr("shared_activity.ui.confirm_start_fresh", "Confirm start fresh")}</button>
                  <button ref={cancelStartFreshRef} type="button" disabled={busy} onClick={() => setArmStartFresh(false)} className="min-h-11 rounded border border-slate-300 bg-white px-3 py-1 font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50">{tr("shared_activity.ui.cancel", "Cancel")}</button>
                </span>
              ) : (
                <button ref={startFreshTriggerRef} type="button" disabled={busy} onClick={() => setArmStartFresh(true)} className="min-h-11 rounded border border-slate-300 bg-slate-50 px-3 py-1 font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50">{tr("shared_activity.ui.not_you_start_fresh", "Not you? Start fresh")}</button>
              )}
            </div>
          </div>
        )}

        {!isTeacher && isRating && (
          <form onSubmit={submitRating} className="mt-4 rounded-xl border border-sky-100 bg-white p-3">
            <fieldset disabled={busy || summary?.closed === true} className="min-w-0">
              <legend className="block text-xs font-black text-slate-800">
                {summary?.closed ? tr("shared_activity.ui.this_rating_has_closed", "This rating has closed") : tr("shared_activity.ui.your_rating", "Your rating")}
              </legend>
              <div className="mt-2 grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(ratingValues.length, 5)}, minmax(0, 1fr))` }}>
                {ratingValues.map(value => {
                    const label = ratingLabel(value);
                    const selected = ratingValue === value;
                    return (
                      <label key={value} className={`flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-lg border-2 px-2 py-2 text-center transition-colors motion-reduce:transition-none focus-within:ring-2 focus-within:ring-violet-600 focus-within:ring-offset-1 ${selected ? 'border-violet-600 bg-violet-50 text-violet-950' : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'}`}>
                        <input type="radio" name={`shared-rating-${activityId}`} value={value} checked={selected} onChange={() => { setRatingValue(value); setError(''); }} className="sr-only" />
                        <span className="text-base font-black">{value}</span>
                        {label !== String(value) && <span className="mt-0.5 text-xs font-bold leading-tight">{label}</span>}
                      </label>
                    );
                })}
              </div>
              {Number.isInteger(ratingValue) && (
                <output className="mt-2 block text-xs font-bold text-violet-900">
                  {tr("shared_activity.ui.selected_rating_preview", "Selected: {v1}{v2}", {
                    v1: ratingValue,
                    v2: ratingLabel(ratingValue) !== String(ratingValue) ? ` · ${ratingLabel(ratingValue)}` : '',
                  })}
                </output>
              )}
              <button type="submit" disabled={busy || summary?.closed === true || !Number.isInteger(ratingValue)} className="mt-3 min-h-11 w-full rounded-lg bg-violet-700 px-4 py-2 text-sm font-black text-white hover:bg-violet-800 disabled:cursor-wait disabled:opacity-60">
                {busy ? tr("shared_activity.ui.saving_ellipsis", "Saving...") : (summary?.own ? tr("shared_activity.ui.update_my_rating", "Update my rating") : tr("shared_activity.ui.save_my_rating", "Save my rating"))}
              </button>
              <p className="mt-2 text-xs font-bold text-slate-600">{statusText}</p>
            </fieldset>
          </form>
        )}

        {isPoll && !isTeacher && (
          <form
            className="mt-4 rounded-xl border border-sky-100 bg-white p-3"
            onChangeCapture={markDraftChanged}
            onClickCapture={event => { if (event.target.closest('button')?.type === 'button') markDraftChanged(); }}
            onSubmit={async (event) => {
              event.preventDefault();
              if (busy) return;
              const marks = Object.create(null);
              (summary?.options || []).forEach((opt) => {
                if (!opt || !safeKey(opt.id)) return;
                const pick = ownVal(pollPicks, opt.id);
                if (pick) marks[opt.id] = pick;
              });
              if (!Object.keys(marks).length) { addToast(tr("shared_activity.ui.mark_at_least_one_option_first", "Mark at least one option first."), 'info'); return; }
              if (summary?.identityMode === 'real_name' && !pollName.trim()) { addToast(tr("shared_activity.ui.add_your_name_so_the_organizer", "Add your name so the organizer knows who can make it."), 'info'); return; }
              await saveSharedResponse({ picks: marks, nm: summary?.identityMode === 'real_name' ? pollName.trim().slice(0, 40) : '' }, tr("shared_activity.ui.availability_saved", "Your availability was saved. You can change it until the poll closes."));
            }}
          >
            <fieldset disabled={busy || !summary || summary?.closed} className="min-w-0">
              <legend className="block text-xs font-black text-slate-800">
                {summary?.closed ? tr("shared_activity.ui.this_poll_has_closed", "This poll has closed") : tr("shared_activity.ui.which_of_these_could_you_make", "Which of these could you make?")}
              </legend>
              {summary?.identityMode === 'real_name' && (
                <label className="mt-2 block text-xs font-black text-slate-700">{tr("shared_activity.ui.your_name", "Your name")}<input
                    type="text"
                    value={pollName}
                    onChange={(event) => setPollName(_alloSanitizeDisplayText(event.target.value, 40))}
                    onKeyDown={blockComposingEnter}
                    className="mt-1 w-full rounded-md border border-sky-300 px-2 py-1.5 text-xs font-semibold text-slate-800"
                  />
                </label>
              )}
              {summary?.identityMode === 'anonymous' && (
                <p className="mt-1 text-xs font-bold text-slate-600">{tr("shared_activity.ui.you_are_answering_anonymously_the_organizer", "You are answering anonymously. The organizer sees totals only.")}</p>
              )}
              <div className="mt-3 space-y-2">
                {(summary?.options || []).map((opt) => (
                  <div key={opt.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-2 py-1.5">
                    <span className="text-xs font-bold text-slate-800">{opt.label}</span>
                    <div role="group" aria-label={opt.label} className="flex gap-1">
                      {['yes', summary?.allowMaybe === false ? null : 'maybe', 'no'].filter(Boolean).map((mark) => (
                        <button
                          key={mark}
                          type="button"
                          aria-pressed={ownVal(pollPicks, opt.id) === mark}
                          onClick={() => setPollPicks((previous) => {
                            const next = Object.assign(Object.create(null), previous);
                            // Single-choice polls behave like a radio group: one yes,
                            // and choosing another moves it rather than adding a second.
                            if (summary?.multiSelect === false && mark === 'yes') {
                              Object.keys(next).forEach((key) => { if (next[key] === 'yes') delete next[key]; });
                            }
                            if (safeKey(opt.id)) next[opt.id] = mark;
                            return next;
                          })}
                          className={`min-h-11 min-w-11 rounded-md px-2 py-1 text-xs font-black ${ownVal(pollPicks, opt.id) === mark ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700'}`}
                        >
                          {mark === 'yes' ? tr("shared_activity.ui.yes", "Yes") : mark === 'maybe' ? tr("shared_activity.ui.maybe", "Maybe") : tr("shared_activity.ui.no", "No")}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <button type="submit" className="mt-3 min-h-11 w-full rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-black text-white disabled:opacity-50">
                {busy ? tr("shared_activity.ui.saving_ellipsis", "Saving...") : tr("shared_activity.ui.save_my_availability", "Save my availability")}
              </button>
            </fieldset>
          </form>
        )}

        {isPoll && isTeacher && (
          <div className="mt-4 rounded-xl border border-sky-100 bg-white p-3">
            <p className="text-xs font-black text-slate-800">
              {summary?.participantCount || 0} {(summary?.participantCount === 1) ? tr("shared_activity.ui.response_singular", "response") : tr("shared_activity.ui.response_plural", "responses")}
              {summary?.closed ? (" " + tr("shared_activity.ui.closed", "- closed")) : ''}
            </p>
            {!(summary?.tally || []).length && (
              <p className="mt-2 text-xs font-bold text-slate-600">
                {summary?.identityMode === 'anonymous'
                  ? tr("shared_activity.ui.totals_appear_once_people_have_answered", "Totals appear once {v1} people have answered, so no single answer can be picked out.", { v1: summary?.minParticipants || 3 })
                  : tr("shared_activity.ui.no_responses_yet", "No responses yet.")}
              </p>
            )}
            <div className="mt-2 space-y-1.5">
              {(summary?.tally || []).map((opt) => {
                const isBest = (summary?.best || []).indexOf(opt.id) >= 0;
                const yesCount = Math.max(0, Number(opt.yes) || 0);
                const maybeCount = Math.max(0, Number(opt.maybe) || 0);
                const noCount = Math.max(0, Number(opt.no) || 0);
                const denom = Math.max(1, Number(summary?.participantCount) || (yesCount + maybeCount + noCount));
                const availCount = yesCount + maybeCount;
                const availPct = Math.max(0, Math.min(100, Math.round((availCount / denom) * 100)));
                return (
                  <div key={opt.id} className={`rounded-lg px-2 py-1.5 ${isBest ? 'bg-emerald-50 ring-1 ring-emerald-300' : 'bg-slate-50'}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        {opt.label}{isBest ? (" " + tr("shared_activity.ui.best_so_far", "- best so far")) : ''}
                      </span>
                      <span className="text-xs font-black text-slate-700">{yesCount} {tr("shared_activity.ui.yes_2", "yes /")} {maybeCount} {tr("shared_activity.ui.maybe_2", "maybe /")} {noCount} {tr("shared_activity.ui.no_2", "no")}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-label={tr("shared_activity.ui.availability_coverage_for", "{v1}: {v2}% available ({v3} of {v4})", { v1: opt.label, v2: availPct, v3: availCount, v4: denom })} aria-valuemin={0} aria-valuemax={denom} aria-valuenow={Math.min(denom, availCount)}>
                        <div className={`h-full rounded-full ${isBest ? 'bg-emerald-600' : 'bg-sky-600'}`} style={{ width: `${availPct}%` }}></div>
                      </div>
                      <span className="text-xs font-bold text-slate-700">{availPct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
            {(summary?.best || []).length > 1 && (
              <p className="mt-2 text-xs font-bold text-amber-800">{tr("shared_activity.ui.those_options_are_tied_pick_whichever", "Those options are tied. Pick whichever suits you.")}</p>
            )}
            {!!(summary?.rows || []).length && (
              <div className="mt-3 overflow-x-auto rounded-md" tabIndex={0} role="region" aria-label={tr("shared_activity.ui.who_chose_what", "Who chose what")}>
                <table className="w-full text-start text-xs">
                  <caption className="sr-only">{tr("shared_activity.ui.who_chose_what", "Who chose what")}</caption>
                  <thead>
                    <tr>
                      <th scope="col" className="px-2 py-1 font-black text-slate-700">{tr("shared_activity.ui.name", "Name")}</th>
                      {(summary?.options || []).map((opt) => (
                        <th key={opt.id} scope="col" className="px-2 py-1 font-black text-slate-700">{opt.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(summary?.rows || []).filter(Boolean).map((row, index) => (
                      <tr key={`${row.label || 'row'}-${index}`} className="border-t border-slate-200">
                        <th scope="row" className="px-2 py-1 font-bold text-slate-800">{row.label || tr("shared_activity.ui.someone", "Someone")}</th>
                        {(summary?.options || []).filter(Boolean).map((opt) => {
                          const pick = ownVal(row.picks, opt.id);
                          return (
                          <td key={opt.id} className="px-2 py-1 text-slate-700">
                            {pick === 'yes' ? tr("shared_activity.ui.yes", "Yes") : pick === 'maybe' ? tr("shared_activity.ui.maybe", "Maybe") : pick === 'no' ? tr("shared_activity.ui.no", "No") : '-'}
                          </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {isSurvey && !isTeacher && (
          <form noValidate
            className="mt-4 rounded-xl border border-sky-100 bg-white p-3"
            onChangeCapture={markDraftChanged}
            onClickCapture={event => { if (event.target.closest('button')?.type === 'button') markDraftChanged(); }}
            onSubmit={async (event) => {
              event.preventDefault();
              if (busy) return;
              const formItems = surveyFormItems;
              const payload = Object.create(null);
              formItems.forEach((formItem) => {
                if (!safeKey(formItem.id)) return;
                const value = ownVal(surveyAnswers, formItem.id);
                if (value !== undefined && value !== null && String(value).trim() !== '') payload[formItem.id] = value;
              });
              const missing = formItems.filter((formItem) => formItem.required && ownVal(payload, formItem.id) === undefined);
              const invalid = formItems.find(item => {
                const value = ownVal(payload, item.id);
                if (value === undefined) return false;
                if (item.type === 'numeric') return !Number.isFinite(Number(value)) || (item.min != null && Number(value) < item.min) || (item.max != null && Number(value) > item.max);
                if (item.type === 'likert') return !Number.isInteger(value) || value < 1 || value > safeLikertSteps(item.steps);
                if (item.type === 'choice') return !(item.options || []).some(option => option && option.id === value);
                return false;
              });
              const problem = missing[0] || invalid;
              if (problem) {
                setSurveyInvalidId(problem.id);
                setError(missing.length ? tr("shared_activity.ui.answer_the_required_question", "Answer the required question: {v1}", { v1: problem.text }) : tr("shared_activity.ui.check_your_answer_to", "Check your answer to “{v1}”{v2}", { v1: problem.text, v2: problem.type === 'numeric' ? `. Enter a number${problem.min != null ? ' at least ' + problem.min : ''}${problem.max != null ? ' no greater than ' + problem.max : ''}.` : '.' }));
                const row = [...event.currentTarget.querySelectorAll('[data-survey-item]')].find(node => node.dataset.surveyItem === problem.id);
                (row?.querySelector('input, textarea') || row?.querySelector('button'))?.focus();
                return;
              }
              formItems.forEach(item => { if (item.type === 'numeric' && safeKey(item.id) && ownVal(payload, item.id) !== undefined) payload[item.id] = Number(payload[item.id]); });
              if (!Object.keys(payload).length) { addToast(tr("shared_activity.ui.answer_at_least_one_question_first", "Answer at least one question first."), 'info'); return; }
              if (summary?.identityMode === 'real_name' && !surveyName.trim()) { addToast(tr("shared_activity.ui.add_your_name_so_the_organizer_2", "Add your name so the organizer knows who answered."), 'info'); return; }
              const surveyCrisisHit = formItems.some(item => item.type === 'freetext' && _screenSharedActivityCrisis(ownVal(payload, item.id)))
                || (summary?.identityMode === 'real_name' && _screenSharedActivityCrisis(surveyName));
              if (surveyCrisisHit) {
                setCrisisAlert(true);
                setError('');
                try { window.SelHub?.showCrisisModal?.({ toolName: 'shared_survey', contentSnippet: '' }); } catch (_) {}
                return;
              }
              setCrisisAlert(false);
              await saveSharedResponse({ answers: JSON.stringify(payload), nm: summary?.identityMode === 'real_name' ? surveyName.trim().slice(0, 40) : '' }, tr("shared_activity.ui.answers_saved", "Your answers were saved. You can change them until this closes."));
            }}
          >
            <fieldset disabled={busy || !summary || summary?.closed} className="min-w-0">
              <legend className="block text-xs font-black text-slate-800">
                {summary?.closed ? tr("shared_activity.ui.this_survey_has_closed", "This survey has closed") : tr("shared_activity.ui.a_few_quick_questions", "A few quick questions")}
              </legend>
              {(summary?.info || effectiveActivity?.info) && (
                <p className="mt-2 rounded-lg bg-slate-50 px-2 py-1.5 text-xs leading-relaxed text-slate-700">
                  {String(summary?.info || effectiveActivity?.info).slice(0, 600)}
                </p>
              )}
              {surveyProgress && (
                <div className="mt-2 rounded-lg bg-sky-50/70 px-2.5 py-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700">
                    <output>
                      {tr("shared_activity.ui.survey_progress_summary", "{v1} of {v2} answered", { v1: surveyProgress.answered, v2: surveyProgress.total })}
                      {surveyProgress.requiredRemaining > 0
                        ? ` · ${tr("shared_activity.ui.required_remaining_count", "{v1} required left", { v1: surveyProgress.requiredRemaining })}`
                        : ` · ${tr("shared_activity.ui.all_required_answered", "All required ready")}`}
                    </output>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-label={tr("shared_activity.ui.survey_completion_progress", "Survey completion progress")} aria-valuemin={0} aria-valuemax={Math.max(1, surveyProgress.total)} aria-valuenow={surveyProgress.answered}>
                    <div className="h-full rounded-full bg-sky-700" style={{ width: `${Math.max(0, Math.min(100, Math.round((surveyProgress.answered / Math.max(1, surveyProgress.total)) * 100)))}%` }}></div>
                  </div>
                </div>
              )}
              {summary?.identityMode === 'real_name' && (
                <label className="mt-2 block text-xs font-black text-slate-700">{tr("shared_activity.ui.your_name", "Your name")}<input
                    type="text"
                    value={surveyName}
                    onChange={(event) => setSurveyName(_alloSanitizeDisplayText(event.target.value, 40))}
                    onKeyDown={blockComposingEnter}
                    className="mt-1 w-full rounded-md border border-sky-300 px-2 py-1.5 text-xs font-semibold text-slate-800"
                  />
                </label>
              )}
              {summary?.identityMode === 'anonymous' && (
                <p className="mt-1 text-xs font-bold text-slate-600">{tr("shared_activity.ui.you_are_answering_anonymously_the_organizer_2", "You are answering anonymously. The organizer sees combined results only.")}</p>
              )}
              <div className="mt-3 space-y-3">
                {surveyFormItems.map((formItem) => {
                  const stepsCount = safeLikertSteps(formItem.steps);
                  return (
                  <div key={formItem.id} data-survey-item={formItem.id} className={`rounded-lg border px-2 py-2 ${surveyInvalidId === formItem.id ? 'border-rose-400 bg-rose-50/40' : 'border-slate-200'}`}>
                    <p className="text-xs font-bold text-slate-800">
                      {formItem.text}
                      {formItem.required && <><span className="ms-1 text-rose-600" title={tr("shared_activity.ui.required", "Required")} aria-hidden="true">*</span><span className="sr-only"> {tr("shared_activity.ui.required_2", "(required)")}</span></>}
                    </p>
                    {formItem.type === 'likert' && (
                      <div className="mt-2">
                        <div role="group" aria-label={formItem.text} className="flex flex-wrap gap-1">
                          {Array.from({ length: stepsCount }, (_, at) => at + 1).map((tick) => (
                            <button
                              key={tick}
                              type="button"
                              aria-label={`${tick}${formItem.labels?.[tick - 1] ? ": " + formItem.labels[tick - 1] : ""}`}
                              aria-pressed={ownVal(surveyAnswers, formItem.id) === tick}
                              onClick={() => setSurveyAnswers((previous) => { const next = Object.assign(Object.create(null), previous); if (safeKey(formItem.id)) next[formItem.id] = tick; return next; })}
                              className={`min-h-11 min-w-11 rounded-md px-2 py-1 text-xs font-black ${ownVal(surveyAnswers, formItem.id) === tick ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700'}`}
                            >
                              {tick}
                            </button>
                          ))}
                        </div>
                        {((formItem.labels || [])[0] || (formItem.labels || [])[stepsCount - 1]) && (
                          <div className="mt-1 flex justify-between text-xs font-bold text-slate-600">
                            <span>{(formItem.labels || [])[0] || ''}</span>
                            <span>{(formItem.labels || [])[stepsCount - 1] || ''}</span>
                          </div>
                        )}
                      </div>
                    )}
                    {formItem.type === 'choice' && (
                      <div role="group" aria-label={formItem.text} className="mt-2 flex flex-col gap-1">
                        {(formItem.options || []).filter(Boolean).map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            aria-pressed={ownVal(surveyAnswers, formItem.id) === option.id}
                            onClick={() => setSurveyAnswers((previous) => { const next = Object.assign(Object.create(null), previous); if (safeKey(formItem.id)) next[formItem.id] = option.id; return next; })}
                            className={`min-h-11 rounded-md px-2 py-1.5 text-start text-xs font-bold ${ownVal(surveyAnswers, formItem.id) === option.id ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700'}`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    )}
                    {formItem.type === 'freetext' && (
                      <textarea
                        aria-label={formItem.text}
                        aria-required={formItem.required || undefined}
                        aria-invalid={surveyInvalidId === formItem.id || undefined}
                        value={String(ownVal(surveyAnswers, formItem.id) || '')}
                        onChange={(event) => setSurveyAnswers((previous) => { const next = Object.assign(Object.create(null), previous); if (safeKey(formItem.id)) next[formItem.id] = event.target.value.slice(0, 500); return next; })}
                        rows={2}
                        maxLength={500}
                        className="mt-2 w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs text-slate-800"
                      />
                    )}
                    {formItem.type === 'numeric' && (
                      <input
                        type="number"
                        step="any"
                        aria-required={formItem.required || undefined}
                        aria-invalid={surveyInvalidId === formItem.id || undefined}
                        aria-label={formItem.text}
                        value={ownVal(surveyAnswers, formItem.id) ?? ''}
                        min={formItem.min ?? undefined}
                        max={formItem.max ?? undefined}
                        onChange={(event) => setSurveyAnswers((previous) => { const next = Object.assign(Object.create(null), previous); if (safeKey(formItem.id)) next[formItem.id] = event.target.value; return next; })}
                        className="mt-2 w-32 rounded-md border border-slate-300 px-2 py-1.5 text-xs text-slate-800"
                      />
                    )}
                    {!formItem.required && ownVal(surveyAnswers, formItem.id) !== undefined && String(ownVal(surveyAnswers, formItem.id)).trim() !== '' && <button type="button" className="mt-2 min-h-11 rounded border border-slate-300 px-3 text-xs font-bold text-slate-700" aria-label={tr("shared_activity.ui.clear_answer", "Clear answer: {v1}", { v1: formItem.text })} onClick={() => setSurveyAnswers(previous => { const next = Object.assign(Object.create(null), previous); if (safeKey(formItem.id)) delete next[formItem.id]; return next; })}>{tr("shared_activity.ui.clear_answer_2", "Clear answer")}</button>}
                  </div>
                  );
                })}
              </div>
              {summary?.own && (
                <p className="mt-2 text-xs font-bold text-emerald-800">{draftDirtyRef.current ? tr("shared_activity.ui.you_have_unsaved_changes_save_to", "You have unsaved changes. Save to replace your recorded answers.") : tr("shared_activity.ui.your_answers_are_recorded_submitting_again", "Your answers are recorded. Submitting again replaces them.")}</p>
              )}
              <button type="submit" className="mt-3 min-h-11 w-full rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-black text-white disabled:opacity-50">
                {busy ? tr("shared_activity.ui.saving_ellipsis", "Saving...") : (summary?.own ? tr("shared_activity.ui.update_my_answers", "Update my answers") : tr("shared_activity.ui.send_my_answers", "Send my answers"))}
              </button>
            </fieldset>
          </form>
        )}

        {isSurvey && isTeacher && (
          <div className="mt-4 rounded-xl border border-sky-100 bg-white p-3">
            <p className="text-xs font-black text-slate-800">
              {summary?.participantCount || 0} {(summary?.participantCount === 1) ? tr("shared_activity.ui.response_singular", "response") : tr("shared_activity.ui.response_plural", "responses")}
              {summary?.closed ? (" " + tr("shared_activity.ui.closed", "- closed")) : ''}
            </p>
            {!summary?.revealed && summary?.identityMode === 'anonymous' && (
              <p className="mt-2 text-xs font-bold text-slate-600">
                {tr("shared_activity.ui.results_appear_once_people_have_answered", "Results appear once {v1} people have answered, so no single answer can be picked out.", { v1: summary?.minParticipants || 3 })}
              </p>
            )}
            <div className="mt-2 space-y-2">
              {(summary?.items || []).map((resultItem) => (
                <div key={resultItem.id} className="rounded-lg border border-slate-200 px-2 py-2">
                  <p className="text-xs font-bold text-slate-800">{resultItem.text}</p>
                  {resultItem.aggregate && resultItem.type === 'likert' && (() => {
                    const counts = Array.isArray(resultItem.aggregate.counts) ? resultItem.aggregate.counts : [];
                    const total = counts.reduce((acc, c) => acc + Math.max(0, Number(c) || 0), 0);
                    return (
                      <div className="mt-1 space-y-1">
                        <p className="text-xs font-black text-slate-700">
                          {(tr("shared_activity.ui.mean_of", "Mean {v1} of {v2} ·", { v1: resultItem.aggregate.mean ?? '-', v2: resultItem.steps }) + " ") + counts.map((tickCount, at) => `${at + 1}: ${tickCount}`).join('  ')}
                        </p>
                        {total > 0 && (
                          <div className="space-y-1 pt-0.5">
                            {counts.map((tickCount, at) => {
                              const n = Math.max(0, Number(tickCount) || 0);
                              const pct = Math.max(0, Math.min(100, Math.round((n / total) * 100)));
                              const lbl = resultItem.labels?.[at] ? `${at + 1} · ${resultItem.labels[at]}` : String(at + 1);
                              return (
                                <div key={at} className="grid grid-cols-[minmax(3.5rem,auto)_1fr_auto] items-center gap-2 text-xs">
                                  <span className="font-bold text-slate-700">{lbl}</span>
                                  <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={tr("shared_activity.ui.responses", "{v1}: {v2} responses", { v1: lbl, v2: n })} aria-valuemin={0} aria-valuemax={Math.max(1, total)} aria-valuenow={n}>
                                    <div className="h-full rounded-full bg-sky-600" style={{ width: `${pct}%` }}></div>
                                  </div>
                                  <span className="font-bold text-slate-700">{n} ({pct}%)</span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                  {resultItem.aggregate && resultItem.type === 'choice' && (() => {
                    const opts = (resultItem.options || []).filter(Boolean);
                    const total = opts.reduce((acc, option) => acc + Math.max(0, Number(ownVal(resultItem.aggregate.counts, option.id)) || 0), 0);
                    return (
                      <div className="mt-1 space-y-1">
                        <p className="text-xs font-black text-slate-700">
                          {opts.map((option) => `${option.label}: ${ownVal(resultItem.aggregate.counts, option.id) || 0}`).join('  ·  ')}
                        </p>
                        {total > 0 && (
                          <div className="space-y-1 pt-0.5">
                            {opts.map((option) => {
                              const n = Math.max(0, Number(ownVal(resultItem.aggregate.counts, option.id)) || 0);
                              const pct = Math.max(0, Math.min(100, Math.round((n / total) * 100)));
                              return (
                                <div key={option.id} className="grid grid-cols-[minmax(4rem,auto)_1fr_auto] items-center gap-2 text-xs">
                                  <span className="font-bold text-slate-700">{option.label}</span>
                                  <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={tr("shared_activity.ui.responses", "{v1}: {v2} responses", { v1: option.label, v2: n })} aria-valuemin={0} aria-valuemax={Math.max(1, total)} aria-valuenow={n}>
                                    <div className="h-full rounded-full bg-sky-600" style={{ width: `${pct}%` }}></div>
                                  </div>
                                  <span className="font-bold text-slate-700">{n} ({pct}%)</span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                  {resultItem.aggregate && resultItem.type === 'numeric' && (
                    <p className="mt-1 text-xs font-black text-slate-700">
                      {tr("shared_activity.ui.n_mean_min_max", "n {v1} · mean {v2} · min {v3} · max {v4}", { v1: resultItem.aggregate.n, v2: resultItem.aggregate.mean ?? '-', v3: resultItem.aggregate.min ?? '-', v4: resultItem.aggregate.max ?? '-' })}
                    </p>
                  )}
                  {resultItem.type === 'freetext' && Array.isArray(resultItem.texts) && (
                    <ul className="mt-1 list-disc ps-4 text-xs text-slate-700">
                      {resultItem.texts.map((answerText, at) => <li key={at}>{answerText}</li>)}
                    </ul>
                  )}
                  {resultItem.type === 'freetext' && !Array.isArray(resultItem.texts) && resultItem.aggregate && (
                    <p className="mt-1 text-xs font-bold text-slate-600">{resultItem.aggregate.n} {tr("shared_activity.ui.written", "written")} {resultItem.aggregate.n === 1 ? tr("shared_activity.ui.answer_singular", "answer") : tr("shared_activity.ui.answer_plural", "answers")}</p>
                  )}
                </div>
              ))}
            </div>
            {!!(summary?.rows || []).length && (
              <div className="mt-3 overflow-x-auto rounded-md" tabIndex={0} role="region" aria-label={tr("shared_activity.ui.individual_responses", "Individual responses")}>
                <table className="w-full text-start text-xs">
                  <caption className="sr-only">{tr("shared_activity.ui.individual_responses", "Individual responses")}</caption>
                  <thead>
                    <tr>
                      <th scope="col" className="px-2 py-1 font-black text-slate-700">{tr("shared_activity.ui.name", "Name")}</th>
                      {(summary?.items || []).filter(Boolean).map((resultItem) => (
                        <th key={resultItem.id} scope="col" className="px-2 py-1 font-black text-slate-700">{String(resultItem.text || '').slice(0, 30)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(summary?.rows || []).filter(Boolean).map((row, rowIndex) => (
                      <tr key={`${row.label || 'row'}-${rowIndex}`} className="border-t border-slate-200">
                        <th scope="row" className="px-2 py-1 font-bold text-slate-800">{row.label || tr("shared_activity.ui.someone", "Someone")}</th>
                        {(summary?.items || []).filter(Boolean).map((resultItem) => {
                          const answer = ownVal(row.answers, resultItem.id);
                          const shown = resultItem.type === 'choice'
                            ? ((resultItem.options || []).find((option) => option && option.id === answer)?.label || '-')
                            : (answer === undefined || answer === null ? '-' : String(answer).slice(0, 60));
                          return <td key={resultItem.id} className="px-2 py-1 text-slate-700">{shown}</td>;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {isSignup && !isTeacher && (
          <form
            className="mt-4 rounded-xl border border-sky-100 bg-white p-3"
            onChangeCapture={markDraftChanged}
            onClickCapture={event => { if (event.target.closest('button')?.type === 'button') markDraftChanged(); }}
            onSubmit={async (event) => {
              event.preventDefault();
              if (busy) return;
              if (summary?.identityMode === 'real_name' && !signupName.trim() && signupClaims.length) {
                addToast(tr("shared_activity.ui.add_your_name_so_the_organizer_3", "Add your name so the organizer knows who has the slot."), 'info');
                return;
              }
              await saveSharedResponse({ claims: signupClaims, nm: summary?.identityMode === 'real_name' ? signupName.trim().slice(0, 40) : '' }, signupClaims.length ? tr("shared_activity.ui.reservation_saved", "Your reservation is saved.") : tr("shared_activity.ui.slot_released", "Your slot was released."));
            }}
          >
            <fieldset disabled={busy || !summary || summary?.closed} className="min-w-0">
              <legend className="block text-xs font-black text-slate-800">
                {summary?.closed ? tr("shared_activity.ui.sign_ups_have_closed", "Sign-ups have closed") : tr("shared_activity.ui.choose_a_slot", "Choose a slot")}
              </legend>
              {signupSlotOverview && (
                <p className="mt-1 text-xs font-bold text-slate-700">
                  {tr("shared_activity.ui.open_slots_summary", "{v1} of {v2} slots open · {v3} selected", { v1: signupSlotOverview.openSlots, v2: signupSlotOverview.totalSlots, v3: signupClaims.length })}
                </p>
              )}
              {summary?.identityMode === 'real_name' && (
                <label className="mt-2 block text-xs font-black text-slate-700">{tr("shared_activity.ui.your_name", "Your name")}<input type="text" value={signupName} onChange={(event) => setSignupName(_alloSanitizeDisplayText(event.target.value, 40))} onKeyDown={blockComposingEnter}
                    className="mt-1 w-full rounded-md border border-sky-300 px-2 py-1.5 text-xs font-semibold text-slate-800" />
                </label>
              )}
              <div className="mt-3 space-y-2">
                {(summary?.slots || []).map((slot) => {
                  const mine = signupClaims.indexOf(slot.id) >= 0;
                  const reserved = (Array.isArray(summary?.own?.claims) ? summary.own.claims : []).includes(slot.id);
                  const gone = slot.remaining <= 0 && !reserved;
                  const limit = summary?.maxPerPerson || 1;
                  return (
                    <div key={slot.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-2 py-1.5">
                      <span className={`text-xs font-bold ${gone ? 'text-slate-600 line-through' : 'text-slate-800'}`}>
                        {slot.label}
                        <span className="ms-2 text-xs font-black uppercase tracking-wide">
                          {gone ? tr("shared_activity.ui.full", "Full") : tr("shared_activity.ui.slots_left_of", "{v1} of {v2} left", { v1: slot.remaining, v2: slot.capacity })}
                        </span>
                      </span>
                      <button
                        type="button"
                        disabled={gone && !mine}
                        aria-pressed={mine}
                        onClick={() => setSignupClaims((previous) => {
                          if (previous.indexOf(slot.id) >= 0) return previous.filter((id) => id !== slot.id);
                          // At the limit, taking another slot REPLACES the
                          // oldest rather than silently failing on submit.
                          const next = previous.concat([slot.id]);
                          return next.length > limit ? next.slice(next.length - limit) : next;
                        })}
                        className={`min-h-11 min-w-11 rounded-md px-2 py-1 text-xs font-black disabled:opacity-40 ${mine ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700'}`}
                      >
                        {mine ? (reserved ? tr("shared_activity.ui.reserved_deselect", "Reserved · deselect") : tr("shared_activity.ui.selected_remove", "Selected · remove")) : reserved ? tr("shared_activity.ui.keep_reservation", "Keep reservation") : gone ? tr("shared_activity.ui.full", "Full") : tr("shared_activity.ui.select_slot", "Select slot")}
                      </button>
                    </div>
                  );
                })}
              </div>
              <button type="submit" className="mt-3 min-h-11 w-full rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-black text-white disabled:opacity-50">
                {busy ? tr("shared_activity.ui.saving_ellipsis", "Saving...") : tr("shared_activity.ui.save_my_choice", "Save my choice")}
              </button>
              <p className="mt-1 text-xs text-slate-600">{tr("shared_activity.ui.select_or_deselect_slots_then_save", "Select or deselect slots, then save to confirm your changes.")}{' '}
                {(summary?.maxPerPerson || 1) > 1 ? (tr("shared_activity.ui.you_can_take_up_to", "You can take up to") + " ") + summary.maxPerPerson + (" " + tr("shared_activity.ui.slots", "slots.")) : tr("shared_activity.ui.you_can_hold_one_slot_at", "You can hold one slot at a time.")}
              </p>
            </fieldset>
          </form>
        )}

        {isSignup && isTeacher && (
          <div className="mt-4 rounded-xl border border-sky-100 bg-white p-3">
            <div className="space-y-2">
              {(summary?.slots || []).map((slot) => (
                <div key={slot.id} className="rounded-lg bg-slate-50 px-2 py-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">{slot.label}</span>
                    <span className="text-xs font-black text-slate-700">{slot.taken} {tr("shared_activity.ui.of", "of")} {slot.capacity} {tr("shared_activity.ui.taken", "taken")}</span>
                  </div>
                  {!!(slot.who || []).length && (
                    <p className="mt-1 text-xs text-slate-600">{slot.who.map((person) => (person && person.label) || tr("shared_activity.ui.someone", "Someone")).join(', ')}</p>
                  )}
                </div>
              ))}
            </div>
            {summary?.identityMode === 'anonymous' && (
              <p className="mt-2 text-xs text-slate-600">{tr("shared_activity.ui.this_sheet_is_anonymous_so_you", "This sheet is anonymous, so you see counts but not names.")}</p>
            )}
          </div>
        )}

        {!isTeacher && !isRating && !isPoll && !isSignup && !isSurvey && (
          <form onSubmit={submitTerm} className="mt-4 rounded-xl border border-sky-100 bg-white p-3">
            <fieldset disabled={busy || summary?.closed === true} className="min-w-0">
              <legend className="sr-only">{tr("shared_activity.ui.your_word_or_short_phrase", "Your word or short phrase")}</legend>
              <label htmlFor={`shared-word-cloud-${activityId}`} className="block text-xs font-black text-slate-800">
                {summary?.closed ? tr("shared_activity.ui.this_word_cloud_has_closed", "This word cloud has closed") : tr("shared_activity.ui.your_word_or_short_phrase", "Your word or short phrase")}
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  id={`shared-word-cloud-${activityId}`}
                  value={term}
                  onChange={event => setTerm(event.target.value.slice(0, 60))}
                  onKeyDown={blockComposingEnter}
                  maxLength={60}
                  autoComplete="off"
                  placeholder={tr("shared_activity.ui.type_your_response", "Type your response")}
                  className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-sky-500"
                />
                <button type="submit" disabled={busy || summary?.closed === true} className="min-h-11 rounded-lg bg-sky-700 px-4 py-2 text-sm font-black text-white hover:bg-sky-800 disabled:cursor-wait disabled:opacity-60">
                  {busy ? tr("shared_activity.ui.saving_ellipsis", "Saving...") : (summary?.own ? tr("shared_activity.ui.update_my_word", "Update my word") : tr("shared_activity.ui.add_my_word", "Add my word"))}
                </button>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-600">{statusText || tr("shared_activity.ui.submit_before_viewing_the_class_cloud", "Submit before viewing the class cloud.")}</span>
                <span className="text-slate-600">{term.length}/60</span>
              </div>
              {!summary?.closed && (
                <details data-sa-wc-starters="true" onKeyDown={e => { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector(':scope > summary')?.focus({ preventScroll: true }); }} className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
                  <summary className="min-h-11 content-center cursor-pointer font-bold text-sky-900">{tr("shared_activity.ui.word_cloud_starters_heading", "Need a starter idea?")}</summary>
                  <ul className="mt-1 list-disc space-y-0.5 ps-4 text-xs text-slate-700">
                    <li>{tr("shared_activity.ui.word_cloud_starter_key", "Name one key concept or vocabulary term that stood out.")}</li>
                    <li>{tr("shared_activity.ui.word_cloud_starter_connection", "Share a cause-and-effect pair or a connection to something you know.")}</li>
                    <li>{tr("shared_activity.ui.word_cloud_starter_wonder", "Capture one lingering question or curiosity in 2–4 words.")}</li>
                  </ul>
                </details>
              )}
            </fieldset>
          </form>
        )}

        {!isPoll && !isSignup && !isSurvey && <div className="mt-4">
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {isRating
              ? (summary?.revealed && distribution.length > 0
                  ? tr("shared_activity.ui.sr_rating_summary", "Class rating distribution updated with {v1} total responses.", { v1: summary?.participantCount || 0 })
                  : tr("shared_activity.ui.of_ratings_needed_before_the_class", "{v1} of {v2} ratings needed before the class distribution appears.", { v1: summary?.participantCount || 0, v2: threshold }))
              : (summary?.revealed && terms.length > 0
                  ? tr("shared_activity.ui.sr_cloud_summary", "Class word cloud updated with {v1} published terms.", { v1: terms.length })
                  : tr("shared_activity.ui.of_responses_needed_before_the_cloud", "{v1} of {v2} responses needed before the cloud appears.", { v1: summary?.participantCount || 0, v2: threshold }))}
          </p>
          {isRating
            ? (summary?.revealed && distribution.length > 0
                ? (
                  <div role="group" className="space-y-2 rounded-xl border border-violet-100 bg-white p-4" aria-label={tr("shared_activity.ui.anonymous_class_rating_distribution", "Anonymous class rating distribution")}>
                    {distribution.map(item => {
                      const pct = Math.max(0, Math.min(100, Number(item.percent) || 0));
                      return (
                      <div key={item.value} className="grid grid-cols-[minmax(5rem,auto)_1fr_auto] items-center gap-2">
                        <span className="text-xs font-black text-slate-800">{item.value}{item.label !== String(item.value) ? ` · ${item.label}` : ''}</span>
                        <div className="h-3 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={tr("shared_activity.ui.responses", "{v1}: {v2} responses", { v1: item.label, v2: item.count })} aria-valuemin={0} aria-valuemax={Math.max(1, summary.participantCount || 0, item.count || 0)} aria-valuenow={item.count}>
                          <div className="h-full rounded-full bg-violet-600" style={{ width: `${Math.max(0, Math.min(100, Number(item.percent) || 0))}%` }}></div>
                        </div>
                        <span className="text-xs font-black text-violet-900">{item.count} ({Math.round(pct)}%)</span>
                      </div>
                      );
                    })}
                  </div>
                )
                : (
                  <div className="rounded-xl border border-dashed border-violet-300 bg-white p-4 text-center">
                    <p className="text-sm font-black text-violet-900">{tr("shared_activity.ui.of_ratings_needed_before_the_class", "{v1} of {v2} ratings needed before the class distribution appears.", { v1: summary?.participantCount || 0, v2: threshold })}</p>
                    <p className="mt-1 text-xs text-slate-600">{tr("shared_activity.ui.only_the_aggregate_is_revealed_individual", "Only the aggregate is revealed; individual ratings are not shown to the teacher or class.")}</p>
                  </div>
                ))
            : (summary?.revealed && terms.length > 0
                ? (typeof renderer === 'function'
                    ? renderer(terms, tr("shared_activity.ui.anonymous_shared_class_word_cloud", "Anonymous shared class word cloud"))
                    : <ul className="flex min-h-28 list-none flex-wrap items-center justify-center gap-3 rounded-xl border border-sky-100 bg-white p-4">{terms.map(item => <li key={item.value || item.label} className="font-black text-sky-800">{item.label}{item.count > 1 ? ` x${item.count}` : ''}</li>)}</ul>)
                : (
                  <div className="rounded-xl border border-dashed border-sky-300 bg-white p-4 text-center">
                    <p className="text-sm font-black text-sky-900">
                      {summary?.participantCount >= threshold
                        ? tr("shared_activity.ui.no_responses_are_published_yet", "No responses are published yet.")
                        : tr("shared_activity.ui.of_responses_needed_before_the_cloud", "{v1} of {v2} responses needed before the cloud appears.", { v1: summary?.participantCount || 0, v2: threshold })}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">{tr("shared_activity.ui.the_participation_threshold_helps_prevent_si", "The participation threshold helps prevent singling out one student's response.")}</p>
                  </div>
                ))}
        </div>}

        {isTeacher && isRating && (
          <div className="mt-4 rounded-xl border border-violet-200 bg-white p-3">
            <p className="text-xs font-black text-violet-950">{tr("shared_activity.ui.aggregate_only_formative_rating", "Aggregate-only formative rating")}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{summary?.participantCount || 0} {tr("shared_activity.ui.responses_recorded_individual_ratings_and_id", "responses recorded. Individual ratings and identities are not listed, and this activity has no correctness or score.")}</p>
            {ratingPulse && (
              <div className="mt-2 rounded-lg border border-violet-100 bg-violet-50/70 p-2.5 text-xs text-violet-950">
                <p className="font-black">
                  {tr("shared_activity.ui.rating_pulse_stats", "Class pulse · Mean {v1} · Median {v2}", { v1: ratingPulse.mean, v2: ratingPulse.median })}
                </p>
                <p className="mt-1 leading-relaxed text-slate-700">{ratingPulse.cue}</p>
              </div>
            )}
          </div>
        )}

        {isTeacher && !isRating && !isPoll && !isSignup && !isSurvey && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex flex-wrap gap-2 text-xs font-black">
              <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-900">{tr("shared_activity.ui.held", "Held")} {heldCount}</span>
              <span className="rounded-full bg-emerald-100 px-2 py-1 text-emerald-900">{tr("shared_activity.ui.approved", "Approved")} {approvedCount}</span>
              <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-700">{tr("shared_activity.ui.hidden", "Hidden")} {hiddenCount}</span>
            </div>
            {wordCloudDigest && (
              <details data-sa-wc-digest="true" onKeyDown={e => { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector(':scope > summary')?.focus({ preventScroll: true }); }} className="mt-2 rounded-lg border border-sky-200 bg-sky-50/60 px-2.5 py-2 text-xs text-slate-800">
                <summary className="min-h-11 content-center cursor-pointer font-black text-sky-950">
                  {tr("shared_activity.ui.word_cloud_synthesis_heading", "Class synthesis digest ({v1} unique ideas)", { v1: wordCloudDigest.uniqueCount })}
                </summary>
                <p className="mt-1 font-bold text-slate-800">
                  {tr("shared_activity.ui.word_cloud_top_themes", "Top recurring terms: {v1}", {
                    v1: wordCloudDigest.topTerms.map(item => `${item.label}${item.count > 1 ? ` (×${item.count})` : ''}`).join(', '),
                  })}
                </p>
                <p className="mt-1 leading-relaxed text-slate-700">
                  {tr("shared_activity.ui.word_cloud_synthesis_prompt", "Discussion cue: Ask students what patterns connect the most frequent ideas and which less common perspective deserves a closer look.")}
                </p>
              </details>
            )}
            <p className="mt-2 text-xs text-slate-600">{tr("shared_activity.ui.entries_are_pseudonymous_and_stored_in", "Entries are pseudonymous and stored in your Class Mailbox Drive folder. Expiration blocks access; revoking the homework link removes the stored activity.")}</p>
            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto" role="list" aria-label={tr("shared_activity.ui.word_cloud_moderation_queue", "Word cloud moderation queue")}>
              {responses.length === 0 && <p className="rounded-lg bg-slate-50 p-3 text-center text-xs text-slate-600">{tr("shared_activity.ui.waiting_for_student_responses", "Waiting for student responses.")}</p>}
              {responses.filter(Boolean).map((row, index) => {
                const safeRowStatus = row.status === 'approved' || row.status === 'hidden' ? row.status : 'pending';
                return (
                <div key={row.uid || index} role="listitem" className="flex items-center gap-2 rounded-lg border border-slate-200 p-2">
                  <div className="min-w-0 flex-1">
                    <div className="break-words text-xs font-black text-slate-900">{row.text}</div>
                    <div className="text-xs text-slate-600">{tr("shared_activity.ui.anonymous_entry", "Anonymous entry")} {responses.length - index}</div>
                  </div>
                  <select value={safeRowStatus} disabled={busy} onChange={event => moderate(row.uid, event.target.value)} aria-label={tr("shared_activity.ui.moderation_status_for", "Moderation status for {v1}", { v1: row.text })} className="min-h-11 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800">
                    <option value="pending">{tr("shared_activity.ui.hold", "Hold")}</option>
                    <option value="approved">{tr("shared_activity.ui.approve", "Approve")}</option>
                    <option value="hidden">{tr("shared_activity.ui.hide", "Hide")}</option>
                  </select>
                </div>
                );
              })}
            </div>
          </div>
        )}

        {crisisAlert && <SharedActivityCrisisAlert onDismiss={() => setCrisisAlert(false)} />}
        {error && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 p-2 text-xs font-bold text-rose-800">
            <span role="alert" aria-atomic="true">{error}</span>
            <button type="button" onClick={() => refresh()} disabled={busy} className="min-h-11 rounded-md border border-rose-300 bg-white px-3 py-2 text-xs font-black text-rose-800 disabled:opacity-50">{tr("shared_activity.ui.refresh_status", "Refresh status")}</button>
          </div>
        )}
        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-600">
          <span>{(isPoll || isSignup || isSurvey) ? (summary?.closed ? tr("shared_activity.ui.closed_for_responses", "Closed for responses") : isTeacher ? tr("shared_activity.ui.results_update_automatically", "Results update automatically") : draftDirtyRef.current ? tr("shared_activity.ui.unsaved_changes_save_to_confirm", "Unsaved changes · save to confirm") : tr("shared_activity.ui.changes_take_effect_when_you_save", "Changes take effect when you save")) : isRating ? tr("shared_activity.ui.anonymous_aggregate_only_not_scored", "Anonymous aggregate only · not scored") : (summary?.revealPolicy === 'auto_publish' ? tr("shared_activity.ui.automatic_publishing_with_basic_contact_prof", "Automatic publishing with basic contact/profanity holds") : tr("shared_activity.ui.teacher_review_required_before_publishing", "Teacher review required before publishing"))}</span>
          <button type="button" onClick={() => refresh()} disabled={busy} className="min-h-11 rounded-md border border-slate-300 bg-white px-3 py-2 font-bold text-slate-700 hover:border-sky-400 disabled:opacity-50">{tr("shared_activity.ui.refresh", "Refresh")}{lastUpdatedAt ? ` at ${new Date(lastUpdatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : ''}</button>
        </div>
      </section>
    );
});

// Recomputed from received resources on each resource replacement. Sender
// summaries and teacher caches are deliberately not accepted as inputs.
function ReceivedReadingDelivery({ resources, currentResourceId, enabled, assetStatus, t }) { if (typeof t === 'function') _alloW2PropT = t; 
    const summary = React.useMemo(() => _alloDescribeAssignmentDelivery(resources, currentResourceId, null, { received: true, assetStatus }), [resources, currentResourceId, assetStatus]);
    const text = (key, fallback) => { const value = typeof t === 'function' ? t('share_collect.' + key) : null; return typeof value === 'string' && value && value !== 'share_collect.' + key ? value : fallback; };
    const reading = summary.readings.find(item => item.id === String(currentResourceId));
    if (!enabled || (!reading && summary.contentsStatus === 'ready')) return null;
    const capabilities = reading?.capabilities;
    const hasDeliveryWarning = summary.contentsStatus === 'unavailable'
        || reading?.bodyStatus === 'unavailable'
        || capabilities?.originalSupports?.reason === 'stale-identity'
        || capabilities?.originalSupports?.inclusion === 'partial'
        || capabilities?.adaptedSupports?.inclusion === 'partial'
        || (capabilities?.pictures?.omittedCount || 0) > 0;
    const badgeLabel = summary.contentsStatus !== 'ready'
        ? (summary.contentsStatus === 'unavailable'
            ? tr("shared_activity.ui.delivery_status_attention", "Needs attention")
            : tr("shared_activity.ui.delivery_status_checking", "Checking"))
        : (hasDeliveryWarning
            ? tr("shared_activity.ui.delivery_status_attention", "Needs attention")
            : tr("shared_activity.ui.delivery_status_ready", "Ready"));
    const badgeClass = hasDeliveryWarning
        ? 'bg-amber-100 text-amber-900'
        : summary.contentsStatus !== 'ready'
            ? 'bg-slate-100 text-slate-700'
            : 'bg-emerald-100 text-emerald-900';
    return <details data-shared-activity="true" data-received-reading-delivery onKeyDown={e => { if (e.key !== 'Escape' || e.defaultPrevented || !e.currentTarget.open || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.open = false; e.currentTarget.querySelector(':scope > summary')?.focus({ preventScroll: true }); }} className="no-print mx-3 my-2 rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-800 text-start" style={{ overflowWrap: 'anywhere' }}>
        <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 font-semibold">
            <span>{text('received_reading', 'What arrived with this reading')}</span>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${badgeClass}`}>{badgeLabel}</span>
        </summary>
        {summary.contentsStatus !== 'ready' ? <p role="status" aria-atomic="true">{summary.contentsStatus === 'unavailable' ? text('contents_unavailable', 'The reading contents could not be downloaded. Reconnect and reopen the link.') : text('contents_pending', 'The reading contents are awaiting download. Included resources have not been verified.')}</p> : <div className="mt-2 space-y-1">
            {reading.bodyStatus === 'unavailable' && <p data-reading-body-unavailable>{text('reading_body_unavailable', 'This reading’s text could not be opened. Reopen the link or ask for a new copy.')}</p>}
            <p>{capabilities.originalText.availability === 'unverified' ? text('original_unverified', 'Original access could not be verified.') : capabilities.originalText.inclusion === 'included' ? text('received_original', 'Original text received.') : text('original_unavailable', 'Matching original unavailable in this link.')}</p>
            {reading.form === 'adapted' && <p>{capabilities.adaptedText.inclusion === 'included' ? text('received_adapted', 'Adapted text received.') : text('received_adapted_unavailable', 'The adapted text is unavailable.')}</p>}
            {(capabilities.originalSupports.reason === 'stale-identity' || capabilities.originalSupports.inclusion === 'partial') && <p>{text('reading_supports_unavailable', 'Some saved supports are unavailable for this version of the reading.')}</p>}
            {Number.isInteger(capabilities.originalSupports.activeCount) && <p>{text('saved_word_support_count', '{count} saved word supports.').replace('{count}', String(capabilities.originalSupports.activeCount))}</p>}
            {reading.form === 'adapted' && <p>{capabilities.adaptedSupports.availability === 'unverified' ? text('adapted_supports_unverified', 'Saved supports on the adapted text could not be checked.')
                : text('adapted_support_count', '{count} saved supports on the adapted text.').replace('{count}', String(capabilities.adaptedSupports.activeCount || 0))}</p>}
            <p data-received-audio>{capabilities.referenceAudio.inclusion === 'included' ? text('reading_audio_included_unchecked', 'Saved reading audio is included. Playback on the student device has not been checked.')
                : capabilities.referenceAudio.inclusion === 'omitted' ? text('received_audio_omitted', 'Saved reading audio was not delivered with this reading.') : text('reading_audio_unverified', 'Saved reading audio could not be checked.')}</p>
            {capabilities.adaptedSupports.inclusion === 'partial' && <p>{text('adapted_supports_partial', 'Some saved supports on the adapted text are unavailable.')}</p>}
            {capabilities.pictures.reason === 'validator-unavailable' && <p>{text('reading_pictures_unverified', 'Some support pictures could not be checked.')}</p>}
            {capabilities.pictures.omittedCount > 0 && <p>{text('reading_pictures_omitted', '{count} support pictures were omitted because of format or size limits.').replace('{count}', String(capabilities.pictures.omittedCount))}</p>}
        </div>}
    </details>;
}

window.AlloModules = window.AlloModules || {};
window.AlloModules.SharedActivity = {
  normalizeRatingActivity: _alloNormalizeSharedRatingActivity,
  activityUiMeta: _alloSharedActivityUiMeta,
  assignmentCenterActivityStatus: _alloAssignmentCenterActivityStatus,
  buildAssignmentCenterRows: _alloBuildAssignmentCenterRows,
  filterAssignmentCenterRows: _alloFilterAssignmentCenterRows,
  buildAssignmentCenterCsv: _alloBuildAssignmentCenterCsv,
  buildAssignmentPackEncoded: _alloBuildAssignmentPackEncoded,
  describeAssignmentDelivery: _alloDescribeAssignmentDelivery,
  ReceivedReadingDelivery,
  nextSummaryOrder: _alloNextSharedActivitySummaryOrder,
  normalizeCredentialStore: alloNormalizeCredentialStore,
  credentialSlotKey: alloCredentialSlotKey,
  credentialStoreWith: alloCredentialStoreWith,
  activeCredential: alloActiveCredential,
  credentialRoster: alloCredentialRoster,
  AlloQuestionBoardPanel,
  SharedAssignmentActivityPanel
};
