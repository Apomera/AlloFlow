/*
 * AlloFlow Driving Questions Board — student surface (Phase 2).
 *
 * Hand-authored React.createElement rather than a source.jsx/builder pair: this
 * module has no JSX-heavy layout and staying builder-free keeps it directly
 * requireable by tests.
 *
 * Three decisions carried in from the spec, each recorded where it applies:
 *
 *  - §9.1 — the annotation suite's NoteBubble is NOT reused. Its two expensive
 *    capabilities (keyboard drag, inline editing) are both out of scope here:
 *    a board has no canvas, and a participant cannot edit after posting because
 *    approved text must not be swappable. Only the palette is borrowed, and it
 *    now carries MEANING (open vs answered) instead of author decoration.
 *
 *  - §10.4b — on Canvas the Firestore rules are inert, so a teacher_review
 *    board there cannot actually keep held questions out of a determined
 *    participant's reach. The view refuses to render a promise the transport
 *    cannot keep; it says what is true instead. See moderationNotice().
 *
 *  - Visibility is never recomputed here. buildBoardViewModel delegates to the
 *    contract's visibleItemsFor, so the UI cannot drift from the two backends.
 */
(function registerQuestionBoardView(root, factory) {
    'use strict';
    const host = (root && typeof root === 'object') ? root : (typeof globalThis === 'object' && globalThis ? globalThis : {});
    const api = factory(host);
    if (typeof module === 'object' && module && module.exports) module.exports = api;
    if (root && typeof root === 'object') {
        if (!root.AlloModules || typeof root.AlloModules !== 'object') root.AlloModules = {};
        root.AlloModules.QuestionBoardView = api;
    }
})((typeof window === 'object' && window) ? window : (typeof globalThis === 'object' && globalThis ? globalThis : null), function createQuestionBoardView(root) {
    'use strict';

    function React() {
        return (root && root.React) || (typeof globalThis === 'object' && globalThis && globalThis.React) || null;
    }
    const h = function () {
        const R = React();
        if (!R || typeof R.createElement !== 'function') return null;
        return R.createElement.apply(R, arguments);
    };

    function _ensureQuestionBoardViewA11yCss() {
        const doc = (root && root.document) || (typeof document !== 'undefined' ? document : null);
        if (!doc || !doc.head) return;
        if (doc.getElementById('allo-question-board-view-a11y-css')) return;
        try {
            const s = doc.createElement('style');
            s.id = 'allo-question-board-view-a11y-css';
            const SC = '[data-question-board-view="true"]';
            const RT_LIGHT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
            const DARK_P = ['html.dark body', 'html.theme-dark body', 'html[data-reading-theme="dark"] body', 'html body.dark', 'html body.theme-dark', 'html body[data-reading-theme="dark"]', 'html body .dark', 'html body .theme-dark', 'html body [data-reading-theme="dark"]'];
            const HC_P = ['html.theme-contrast body', 'html[data-reading-theme="highContrast"] body', 'html body.theme-contrast', 'html body[data-reading-theme="highContrast"]', 'html body .theme-contrast', 'html body [data-reading-theme="highContrast"]'];
            const on = (prefixes, suffix) => prefixes.map(p => `${p} ${SC}${suffix}`).join(', ');
            const selfOn = prefixes => prefixes.map(p => `${p} ${SC}`).join(', ');
            s.textContent = `
${SC} button, ${SC} textarea { touch-action: manipulation; }
${SC} :focus-visible { outline: 3px solid #2563eb !important; outline-offset: 2px !important; }
@media (prefers-reduced-motion: reduce) {
  ${SC}, ${SC} * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
}
@media (forced-colors: active) {
  ${SC}, ${SC} li, ${SC} p[role="note"], ${SC} p[role="status"] { background: Canvas !important; color: CanvasText !important; border-color: CanvasText !important; }
  ${SC} [data-qb-state] { border: 2px solid CanvasText !important; }
  ${SC} button, ${SC} textarea { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; }
  ${SC} :focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; }
}
@media screen {
  ${RT_LIGHT} ${SC} { color: var(--allo-rt-fg, #1f2937) !important; }
  ${RT_LIGHT} ${SC} h2, ${RT_LIGHT} ${SC} h3, ${RT_LIGHT} ${SC} label, ${RT_LIGHT} ${SC} p, ${RT_LIGHT} ${SC} span, ${RT_LIGHT} ${SC} .text-slate-900, ${RT_LIGHT} ${SC} .text-slate-700, ${RT_LIGHT} ${SC} .text-slate-600 { color: var(--allo-rt-fg, #1f2937) !important; }
  ${RT_LIGHT} ${SC} .bg-slate-50, ${RT_LIGHT} ${SC} .bg-amber-50 { background-color: var(--allo-rt-surface, #faf5eb) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }
  ${RT_LIGHT} ${SC} textarea, ${RT_LIGHT} ${SC} [data-qb-review-row="true"] { background-color: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }
  ${RT_LIGHT} ${SC} [data-qb-review-row="true"] button.bg-white { background-color: var(--allo-rt-surface, #faf5eb) !important; color: var(--allo-rt-fg, #1f2937) !important; border-color: var(--allo-rt-border, #94a3b8) !important; }
  ${RT_LIGHT} ${SC} button.bg-indigo-700 { background-color: #3730a3 !important; color: #ffffff !important; }
  ${RT_LIGHT} ${SC} button.bg-emerald-700 { background-color: #047857 !important; color: #ffffff !important; }
  ${RT_LIGHT} ${SC} [data-qb-state] .opacity-80 { opacity: 0.95 !important; }

  ${selfOn(DARK_P)} { color: #f1f5f9 !important; }
  ${on(DARK_P, ' h2')}, ${on(DARK_P, ' h3')}, ${on(DARK_P, ' label')}, ${on(DARK_P, ' .text-slate-900')} { color: #f8fafc !important; }
  ${on(DARK_P, ' .text-slate-700')}, ${on(DARK_P, ' .text-slate-600')} { color: #cbd5e1 !important; }
  ${on(DARK_P, ' .bg-slate-50')} { background-color: #1e293b !important; color: #e2e8f0 !important; border-color: #475569 !important; }
  ${on(DARK_P, ' .bg-amber-50')} { background-color: #3b2608 !important; color: #fef3c7 !important; border-color: #d97706 !important; }
  ${on(DARK_P, ' textarea')} { background-color: #0f172a !important; color: #f8fafc !important; border-color: #64748b !important; }
  ${on(DARK_P, ' [data-qb-review-row="true"]')} { background-color: #1e293b !important; color: #f1f5f9 !important; border-color: #475569 !important; }
  ${on(DARK_P, ' [data-qb-review-row="true"] button.bg-white')} { background-color: #0f172a !important; color: #f8fafc !important; border-color: #94a3b8 !important; }
  ${on(DARK_P, ' button.bg-indigo-700')} { background-color: #4338ca !important; color: #ffffff !important; border-color: #6366f1 !important; }
  ${on(DARK_P, ' button.bg-emerald-700')} { background-color: #047857 !important; color: #ffffff !important; border-color: #10b981 !important; }
  ${on(DARK_P, ' [data-qb-state="open"]')} { background-color: #3b2f0b !important; border-color: #ca8a04 !important; color: #fde68a !important; }
  ${on(DARK_P, ' [data-qb-state="answered"]')} { background-color: #063023 !important; border-color: #22c55e !important; color: #bbf7d0 !important; }
  ${on(DARK_P, ' [data-qb-state="pending"]')} { background-color: #10244a !important; border-color: #3b82f6 !important; color: #bfdbfe !important; }
  ${on(DARK_P, ' [data-qb-state] p')}, ${on(DARK_P, ' [data-qb-state] span')} { color: inherit !important; }
  ${on(DARK_P, ' [data-qb-state] .opacity-80')} { opacity: 0.96 !important; }
  ${on(DARK_P, ' [data-qb-state] button')} { background-color: #0f172a !important; color: #f8fafc !important; border-color: #94a3b8 !important; }

  ${selfOn(HC_P)} { background-color: #000000 !important; color: #ffffff !important; }
  ${on(HC_P, ' h2')}, ${on(HC_P, ' h3')}, ${on(HC_P, ' label')}, ${on(HC_P, ' p')}, ${on(HC_P, ' span')} { color: #ffffff !important; }
  ${on(HC_P, ' .bg-slate-50')}, ${on(HC_P, ' .bg-amber-50')}, ${on(HC_P, ' [data-qb-review-row="true"]')} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }
  ${on(HC_P, ' textarea')} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }
  ${on(HC_P, ' [data-qb-state="open"]')} { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffffff !important; }
  ${on(HC_P, ' [data-qb-state="answered"]')} { background-color: #000000 !important; border: 2px solid #00ff88 !important; color: #ffffff !important; }
  ${on(HC_P, ' [data-qb-state="pending"]')} { background-color: #000000 !important; border: 2px solid #00ffff !important; color: #ffffff !important; }
  ${on(HC_P, ' [data-qb-state] .opacity-80')} { opacity: 1 !important; }
  ${on(HC_P, ' button')} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffffff !important; }
  ${on(HC_P, ' button.bg-indigo-700')}, ${on(HC_P, ' button.bg-emerald-700')} { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; box-shadow: inset 0 0 0 2px #ffff00 !important; }
  ${on(HC_P, ' :focus-visible')} { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }
}`;
            doc.head.appendChild(s);
        } catch (_) {}
    }
    _ensureQuestionBoardViewA11yCss();

    function _announceQuestionBoardStatus(message) {
        const text = _qbStr(message).trim();
        if (!text) return;
        try {
            const doc = (root && root.document) || (typeof document !== 'undefined' ? document : null);
            if (doc && doc.body) {
                let region = doc.getElementById('allo-question-board-status');
                if (!region) {
                    region = doc.createElement('div');
                    region.id = 'allo-question-board-status';
                    region.setAttribute('role', 'status');
                    region.setAttribute('aria-live', 'polite');
                    region.setAttribute('aria-atomic', 'true');
                    region.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
                    doc.body.appendChild(region);
                }
                region.textContent = '';
                region.textContent = text;
            }
            if (root && typeof root.announceToSR === 'function') root.announceToSR(text);
        } catch (_) {}
    }

    // Borrowed from annotation_suite NOTE_COLORS — already contrast-checked —
    // but re-keyed by MEANING. A board's colour answers "has this been dealt
    // with?", which is the question a sticky note cannot answer for you.
    const STATE_COLORS = Object.freeze({
        open:     Object.freeze({ fill: '#fef9c3', border: '#a16207', text: '#713f12', label: 'Open' }),
        answered: Object.freeze({ fill: '#dcfce7', border: '#15803d', text: '#14532d', label: 'Answered' }),
        pending:  Object.freeze({ fill: '#dbeafe', border: '#1d4ed8', text: '#1e3a8a', label: 'Waiting for your teacher' })
    });

    function _qbStr(v) {
        if (v === null || v === undefined || typeof v === 'symbol') return '';
        if (typeof v === 'string') return v;
        try { return String(v); } catch (_) { return ''; }
    }

    function _qbNum(v) {
        if (typeof v === 'number') return v;
        if (v === null || v === undefined || typeof v === 'symbol') return NaN;
        try { return Number(v); } catch (_) { return NaN; }
    }

    function safeText(v) {
        return typeof v === 'string' ? v : (typeof v === 'number' && Number.isFinite(v) ? String(v) : '');
    }

    function safePosInt(v, fallback) {
        const n = _qbNum(v);
        return (Number.isFinite(n) && n >= 0) ? Math.floor(n) : fallback;
    }

    // Never call a bare t(): a free t() is a ReferenceError inside a CDN module,
    // and a single-arg t() renders "undefined" on a miss. Always key + fallback.
    function translator(props) {
        const t = props && props.t;
        return function (key, fallback) {
            if (typeof t !== 'function') return fallback;
            try {
                const value = t(key, fallback);
                return (typeof value === 'string' && value && value !== key) ? value : fallback;
            } catch (e) { return fallback; }
        };
    }

    function itemState(item) {
        if (!item || typeof item !== 'object') return 'pending';
        if (item.answered) return 'answered';
        if (item.status !== 'approved') return 'pending';
        return 'open';
    }

    /**
     * Says what is TRUE about moderation on this transport, rather than what we
     * wish were true. On Canvas the rules are inert (§10.4b), so a
     * teacher_review board is a UI convention, not a security boundary, and the
     * teacher deserves to know that before relying on it.
     */
    function moderationNotice(config, transport, tr) {
        // Everything else in this module renders through the guarded translator;
        // this was the one surface still hard-coded to English. tr is optional so
        // callers that only want the text keep working.
        const say = (typeof tr === 'function') ? tr : function (key, fallback) { return fallback; };
        if (!config || config.revealPolicy !== 'teacher_review') return null;
        if (transport === 'firestore-canvas') {
            return {
                tone: 'warning',
                text: say('question_board.hold_display_only',
                    'Questions are held for your review before classmates see them in this view. '
                    + 'On this connection that is a display rule, not a database one, so treat it as '
                    + 'tidiness rather than privacy. Use the Class Mailbox connection if you need held '
                    + 'questions genuinely restricted.')
            };
        }
        return {
            tone: 'info',
            text: say('question_board.hold_enforced',
                'Questions are held for your review before classmates see them.')
        };
    }

    /**
     * Pure view model. Everything the surface renders is derived here so it can
     * be tested without a DOM, and so visibility comes from ONE place.
     */
    function buildBoardViewModel(contract, board, actor, options) {
        const opts = (options && typeof options === 'object') ? options : {};
        const rawCfg = board && board.config;
        const config = (rawCfg && typeof rawCfg === 'object' && !Array.isArray(rawCfg)) ? rawCfg : {};
        let rawVisible = [];
        if (contract && typeof contract.visibleItemsFor === 'function') {
            try { rawVisible = contract.visibleItemsFor(actor, board); } catch (_) { rawVisible = []; }
        }
        const visible = Array.isArray(rawVisible) ? rawVisible.filter(function (i) { return !!(i && typeof i === 'object'); }) : [];
        const isHost = !!(actor && actor.role === 'host');
        const actorUid = (actor && typeof actor.uid === 'string' && actor.uid) ? actor.uid : null;
        const mine = actorUid ? visible.filter(function (i) { return i.uid === actorUid; }) : [];
        const peers = actorUid ? visible.filter(function (i) { return i.uid !== actorUid; }) : visible.slice();
        const perStudent = safePosInt(config.itemsPerStudent, 0);
        let expired = false;
        if (contract && typeof contract.isExpired === 'function') {
            try { expired = !!contract.isExpired(board); } catch (_) { expired = false; }
        }
        const capacity = boardCapacity(contract, board);

        const allItems = (board && Array.isArray(board.items)) ? board.items : [];
        const authors = new Set();
        allItems.forEach(function (i) { const uid = i && _qbStr(i.uid); if (uid) authors.add(uid); });
        const reportedParticipants = (board && typeof board.participantCount === 'number' && Number.isFinite(board.participantCount))
            ? Math.max(0, Math.floor(board.participantCount))
            : 0;
        const authorCount = Math.max(authors.size, reportedParticipants);
        const floor = Math.max(1, safePosInt(config.minParticipants, 3) || 3);

        return {
            prompt: safeText(config.prompt),
            isHost: !!isHost,
            expired: expired,
            canPost: !expired && !isHost && mine.length < perStudent && !capacity.full,
            remaining: Math.max(0, perStudent - mine.length),
            myItems: mine,
            peerItems: peers,
            openCount: visible.filter(function (i) { return itemState(i) === 'open'; }).length,
            answeredCount: visible.filter(function (i) { return itemState(i) === 'answered'; }).length,
            // Below the floor a student sees only their own questions. Say so,
            // rather than letting the board look mysteriously empty.
            floorPending: !isHost && authorCount < floor,
            floorNeeds: Math.max(0, floor - authorCount),
            capacity: capacity,
            // A disabled composer with no explanation reads as a broken app.
            blockReason: postingBlockReason(contract, board, actor, capacity),
            moderation: moderationNotice(config, opts.transport, opts.t)
        };
    }

    // A static card. Not draggable, not editable — see the header note.
    function QuestionCard(props) {
        const p = (props && typeof props === 'object') ? props : {};
        const item = (p.item && typeof p.item === 'object') ? p.item : {};
        const state = itemState(item);
        const palette = STATE_COLORS[state];
        const tr = translator(p);
        const isOwn = !!p.isOwn;
        const text = safeText(item.text);
        const displayName = safeText(item.displayName);
        const answerNote = (item.answered && typeof item.answered === 'object') ? safeText(item.answered.note) : '';
        return h('li', {
            key: item.id != null ? item.id : (p.fallbackKey != null ? p.fallbackKey : 'card'),
            'data-qb-state': state,
            className: 'rounded-lg border p-3 text-sm',
            style: { background: palette.fill, borderColor: palette.border, color: palette.text },
            // The state is colour-coded, so it must also be readable without
            // colour — the label goes in the accessible name, not just the swatch.
            'aria-label': (isOwn ? tr('question_board.yours', 'Your question') : tr('question_board.classmate', 'Classmate question'))
                + ': ' + text + '. ' + palette.label + '.'
        }, [
            h('p', { key: 'text', className: 'font-medium' }, text),
            h('p', { key: 'meta', className: 'mt-1 text-xs opacity-80' }, [
                h('span', { key: 'state' }, palette.label),
                isOwn ? h('span', { key: 'own' }, ' · ' + tr('question_board.yours', 'Your question')) : null,
                (!isOwn && displayName) ? h('span', { key: 'who' }, ' · ' + displayName) : null
            ]),
            answerNote
                ? h('p', { key: 'answer', className: 'mt-2 text-xs' }, answerNote)
                : null
        ]);
    }

    var _QB_CRISIS_SELF_RE = /\b(?:kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|don['’]?t\s+want\s+to\s+live|better\s+off\s+dead|hurt\s+my\s*self|harm(?:ing)?\s+my\s*self|self[-\s]?harm|cut(?:ting)?\s+my\s*self|overdos\w*|hang\s+my\s*self|shoot\s+my\s*self|jump\s+off\s+a\s+bridge)\b/i;
    var _QB_CRISIS_ABUSE_RE = /\b(?:(?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:not\s+safe\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i;
    var _QB_CRISIS_OTHERS_RE = /\b(?:shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;
    var _QB_CRISIS_MSG = 'It sounds like you may be going through a difficult time. This was not posted to the class board so your privacy is protected. Please talk with a trusted adult, school counselor, or call/text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency.';
    function _qbScreenCrisis(raw, opts) {
        opts = opts || {};
        var s = String(raw == null ? '' : raw);
        try { s = s.normalize('NFKC'); } catch (_) {}
        s = s.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').trim();
        if (!s) return null;
        var hit = null;
        var flagFn = opts.emit && typeof opts.onSafetyFlag === 'function' ? opts.onSafetyFlag : null;
        try {
            if (typeof window !== 'undefined') {
                if (window.SelHub && typeof window.SelHub.safeRehearseCheck === 'function') {
                    var sr = window.SelHub.safeRehearseCheck(s, { toolId: 'question_board', onSafetyFlag: flagFn });
                    if (sr && (sr.action === 'block' || sr.action === 'crisis' || sr.safe === false || sr.tier >= 3 || sr.blocked === true)) hit = sr;
                }
                if (!hit && window.SelHub && typeof window.SelHub.scanForCrisis === 'function') {
                    var sc = window.SelHub.scanForCrisis(s);
                    if (sc && (sc.tier >= 3 || sc.crisis === true || sc.flagged === true)) hit = sc;
                }
                if (!hit) {
                    var checker = (window.__alloShared && window.__alloShared.SafetyContentChecker) || window.SafetyContentChecker || (window.AlloModules && window.AlloModules.SafetyChecker) || null;
                    if (checker && typeof checker.check === 'function') {
                        var res = checker.check(s);
                        hit = Array.isArray(res)
                            ? res.find(function (f) { return f && (f.severity === 'critical' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others'); })
                            : (res && (res.severity === 'critical' || res.action === 'block' || res.blocked === true || res.crisis === true) ? res : null);
                    }
                }
            }
        } catch (_) {}
        if (!hit) {
            if (_QB_CRISIS_SELF_RE.test(s)) hit = { category: 'self_harm', severity: 'critical' };
            else if (_QB_CRISIS_ABUSE_RE.test(s)) hit = { category: 'abuse_disclosure', severity: 'critical' };
            else if (_QB_CRISIS_OTHERS_RE.test(s)) hit = { category: 'harm_to_others', severity: 'critical' };
        }
        if (hit) {
            if (opts.emit) {
                if (flagFn) { try { flagFn({ tool: 'question_board', source: 'question_board', category: hit.category || 'self_harm', severity: 'critical', context: s.slice(0, 120), timestamp: Date.now() }); } catch (_) {} }
                try { if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({ toolName: 'Driving Questions Board', contentSnippet: s.slice(0, 200) }); } catch (_) {}
            }
            return { blocked: true, category: hit.category || 'self_harm', message: _QB_CRISIS_MSG };
        }
        return null;
    }

    function QuestionBoardStudent(props) {
        const R = React();
        if (!R || !props || !props.contract) return null;
        const contract = props.contract;
        const tr = translator(props);
        const vm = buildBoardViewModel(contract, props.board, props.actor, { transport: props.transport, t: tr });
        const draft = _qbStr(props.draft);
        const draftCrisis = _qbScreenCrisis(draft, { emit: false });
        const inputId = (typeof props.inputId === 'string' && props.inputId.trim()) ? props.inputId.trim() : 'allo-qb-input';
        const hintId = inputId + '-hint';
        const itemCharLimit = (contract && contract.LIMITS && Number.isFinite(_qbNum(contract.LIMITS.ITEM_CHARS)) && _qbNum(contract.LIMITS.ITEM_CHARS) > 0)
            ? _qbNum(contract.LIMITS.ITEM_CHARS)
            : 280;

        const submit = function () {
            if (!vm.canPost) return;
            const text = draft.trim();
            if (!text) return;
            const crisis = _qbScreenCrisis(text, { emit: true, onSafetyFlag: props.onSafetyFlag || props.handleAiSafetyFlag || null });
            if (crisis) {
                if (typeof props.addToast === 'function') props.addToast(crisis.message, 'warning');
                return;
            }
            if (typeof props.onPost === 'function') {
                props.onPost(text);
                _announceQuestionBoardStatus(tr('question_board.announced_posted', 'Question added to the board.'));
            }
        };

        _ensureQuestionBoardViewA11yCss();
        return h('section', { 'data-question-board-view': 'true', className: 'space-y-3', 'aria-label': tr('question_board.title', 'Driving questions board') }, [
            h('h2', { key: 'prompt', className: 'text-base font-bold' }, vm.prompt),

            draftCrisis ? h('div', {
                key: 'crisis-banner',
                role: 'alert',
                'data-qb-crisis-banner': 'true',
                className: 'rounded-lg border-2 border-rose-300 bg-rose-50 p-2.5 text-xs font-semibold leading-relaxed text-rose-950'
            }, draftCrisis.message) : null,

            vm.moderation ? h('p', {
                key: 'moderation',
                role: 'note',
                className: vm.moderation.tone === 'warning'
                    ? 'rounded border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900'
                    : 'rounded border border-slate-300 bg-slate-50 p-2 text-xs text-slate-700'
            }, vm.moderation.text) : null,

            vm.expired ? h('p', {
                key: 'closed', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true',
                className: 'rounded border border-slate-300 bg-slate-50 p-2 text-xs text-slate-700'
            }, tr('question_board.closed', 'This board is closed. You can still read the questions.')) : null,

            // Composer. A real <button>, never a div with role+tabIndex — those
            // are keyboard-dead, and an aria-label on a role-less div is dropped.
            (!vm.isHost && !vm.expired) ? h('div', { key: 'composer', className: 'space-y-1' }, [
                h('label', { key: 'label', className: 'block text-xs font-medium text-slate-900', htmlFor: inputId },
                    tr('question_board.ask', 'What do you wonder?')),
                h('textarea', {
                    key: 'input',
                    id: inputId,
                    'aria-describedby': hintId,
                    value: draft,
                    rows: 2,
                    maxLength: itemCharLimit,
                    disabled: !vm.canPost,
                    onChange: function (e) { if (typeof props.onDraft === 'function' && e && e.target) props.onDraft(_qbStr(e.target.value)); },
                    className: 'w-full min-h-11 rounded border border-slate-500 p-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2'
                }),
                h('div', { key: 'row', className: 'flex items-center justify-between' }, [
                    h('span', { key: 'left', id: hintId, className: 'text-xs text-slate-700' },
                        vm.canPost
                            ? tr('question_board.remaining', 'Questions you can still add') + ': ' + vm.remaining
                            : (vm.blockReason === 'board-full'
                                ? tr('question_board.board_full', 'This board is full. Ask your teacher to start a new one.')
                                : vm.blockReason === 'closed'
                                    ? tr('question_board.closed_short', 'This board is closed.')
                                    : tr('question_board.cap', 'You have added all your questions for this board.'))),
                    h('button', {
                        key: 'post', type: 'button', onClick: submit, disabled: !vm.canPost || !draft.trim(),
                        className: 'min-h-11 rounded bg-indigo-700 px-3 py-1 text-sm font-bold text-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-700 focus-visible:ring-offset-2'
                    }, tr('question_board.post', 'Add my question'))
                ])
            ]) : null,

            h('p', { key: 'counts', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', className: 'text-xs text-slate-700' },
                vm.openCount + ' ' + tr('question_board.open', 'open') + ' · '
                + vm.answeredCount + ' ' + tr('question_board.answered', 'answered')),

            vm.myItems.length ? h('ul', { key: 'mine', className: 'space-y-2' },
                vm.myItems.map(function (item, idx) { return QuestionCard({ item: item, isOwn: true, t: props.t, fallbackKey: 'mine-' + idx }); })) : null,

            // An empty-looking board is confusing; name the reason.
            vm.floorPending ? h('p', {
                key: 'floor', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', className: 'text-xs text-slate-600'
            }, tr('question_board.floor', 'Classmates’ questions appear once a few more people have posted.')) : null,

            vm.peerItems.length ? h('ul', { key: 'peers', className: 'space-y-2' },
                vm.peerItems.map(function (item, idx) { return QuestionCard({ item: item, isOwn: false, t: props.t, fallbackKey: 'peer-' + idx }); })) : null
        ]);
    }


    // ── Phase 4: capacity, expiry, export ───────────────────────────────────

    /**
     * How full is this board? Two independent ceilings — the item count the
     * teacher chose, and the 85KB document limit that is the dominant design
     * constraint (spec §3). The byte one is the one that surprises people, so
     * it is reported rather than left to fail at submit time.
     */
    function boardCapacity(contract, board) {
        const items = (board && Array.isArray(board.items)) ? board.items : [];
        const rawCap = _qbNum(((board && board.config) || {}).boardCap);
        const cap = (Number.isFinite(rawCap) && rawCap > 0) ? rawCap : 0;
        const rawByteCap = contract && contract.LIMITS ? _qbNum(contract.LIMITS.DOC_BYTES) : NaN;
        const byteCap = (Number.isFinite(rawByteCap) && rawByteCap > 0)
            ? rawByteCap
            : 85 * 1024;
        let rawBytes = 0;
        if (contract && typeof contract.estimateBoardBytes === 'function') {
            try { rawBytes = _qbNum(contract.estimateBoardBytes(board)); } catch (_) { rawBytes = NaN; }
        }
        const bytes = (Number.isFinite(rawBytes) && rawBytes >= 0) ? rawBytes : byteCap;
        const byCount = cap ? items.length / cap : 0;
        const byBytes = byteCap ? bytes / byteCap : 0;
        const worst = Math.max(byCount, byBytes);
        return {
            used: items.length,
            cap: cap,
            bytes: bytes,
            byteCap: byteCap,
            fraction: worst,
            // "Full" means the NEXT post would be refused, by either ceiling.
            full: (cap > 0 && items.length >= cap) || bytes >= byteCap,
            nearFull: worst >= 0.85 && worst < 1,
            limitedBy: byBytes >= byCount ? 'bytes' : 'count'
        };
    }

    /**
     * The export a teacher actually wants: what the class asked, and what the
     * unit never got to. The unanswered list is the point — it is the only
     * artifact here a physical board cannot produce.
     *
     * Names are INCLUDED by default. The board is not anonymous (spec §8.1),
     * the teacher already sees who asked what, and a planning record without
     * names loses the ability to follow up with a particular student. Pass
     * includeNames:false when the record is leaving the classroom.
     */
    function exportBoardRecord(contract, board, options) {
        const opts = (options && typeof options === 'object') ? options : {};
        const includeNames = opts.includeNames !== false;
        const config = (board && board.config && typeof board.config === 'object' && !Array.isArray(board.config)) ? board.config : {};
        const rawItems = (board && Array.isArray(board.items)) ? board.items : [];
        const items = rawItems.filter(function (i) { return i && i.status === 'approved'; });
        const answered = items.filter(function (i) { return !!i.answered; });
        const open = items.filter(function (i) { return !i.answered; });
        const who = function (i) { return (includeNames && i.displayName) ? ' — ' + escapeMarkdown(i.displayName) : ''; };

        const lines = [];
        lines.push('# ' + escapeMarkdown(config.prompt || 'Driving questions board'));
        lines.push('');
        lines.push(String(items.length) + ' questions from ' + countAuthors(items) + ' students · '
            + String(answered.length) + ' answered · ' + String(open.length) + ' still open');
        if (config.expiresAt) lines.push('Board closed: ' + escapeMarkdown(config.expiresAt));
        lines.push('');
        lines.push('## Still open');
        if (!open.length) lines.push('_None — every question was answered._');
        open.forEach(function (i) { lines.push('- ' + escapeMarkdown(i.text) + who(i)); });
        lines.push('');
        lines.push('## Answered');
        if (!answered.length) lines.push('_None yet._');
        answered.forEach(function (i) {
            lines.push('- ' + escapeMarkdown(i.text) + who(i));
            if (i.answered && i.answered.note) lines.push('  - ' + escapeMarkdown(i.answered.note));
        });

        return {
            markdown: lines.join('\n') + '\n',
            stats: {
                total: items.length,
                answered: answered.length,
                open: open.length,
                students: countAuthors(items),
                includedNames: includeNames
            }
        };
    }

    // A student question is arbitrary text landing in a markdown document. It
    // must not be able to become a heading, a list, or a link in the teacher's
    // record. Text is already control-char stripped and single-line by the
    // contract's sanitizer, so only the inline/leading markers need escaping.
    function escapeMarkdown(value) {
        return _qbStr(value)
            .replace(/[\r\n\u0000-\u001f\u007f\u2028\u2029]+/g, ' ')
            .replace(/([\\`*_\[\]()#<>!|~])/g, '\\$1')
            .replace(/^(\s*)([-+])/, '$1\\$2')
            .replace(/^(\s*)(\d+)\.\s/, '$1$2\\. ');
    }

    function countAuthors(items) {
        const seen = new Set();
        (Array.isArray(items) ? items : []).forEach(function (i) { const uid = i && _qbStr(i.uid); if (uid) seen.add(uid); });
        return seen.size;
    }

    /** What to tell a student who cannot post right now, and why. */
    function postingBlockReason(contract, board, actor, capacity) {
        if (contract && typeof contract.isExpired === 'function') {
            try { if (contract.isExpired(board)) return 'closed'; } catch (_) {}
        }
        if (capacity && capacity.full) return 'board-full';
        const config = (board && board.config && typeof board.config === 'object') ? board.config : {};
        const items = (board && Array.isArray(board.items)) ? board.items : [];
        const actorUid = (actor && typeof actor.uid === 'string' && actor.uid) ? actor.uid : null;
        const mine = actorUid ? items.filter(function (i) { return i && i.uid === actorUid; }) : [];
        if (mine.length >= safePosInt(config.itemsPerStudent, 0)) return 'own-cap';
        return null;
    }
    // ── Phase 3: teacher surface ────────────────────────────────────────────

    /**
     * Validates a board the teacher is composing. Returns {config} or {errors},
     * never a half-valid config — normalizeBoardConfig returns null for anything
     * unusable, which is useless for telling a teacher WHAT is wrong, so the
     * field-level reasons are produced here and the contract still has the final say.
     */
    function validateNewBoard(contract, draft) {
        const d = (draft && typeof draft === 'object' && !Array.isArray(draft)) ? draft : {};
        const errors = {};
        if (!contract || typeof contract.sanitizeText !== 'function' || typeof contract.normalizeBoardConfig !== 'function') {
            return { errors: { activityId: 'This board could not be created. Try again.' }, config: null };
        }
        const promptLimit = (contract.LIMITS && contract.LIMITS.PROMPT_CHARS) || 240;
        const prompt = contract.sanitizeText(d.prompt, promptLimit);
        if (!prompt) errors.prompt = 'Give the board a driving question.';
        const maxPer = (contract.LIMITS && contract.LIMITS.ITEMS_PER_STUDENT_MAX) || 10;
        const hasPer = d.itemsPerStudent !== undefined && d.itemsPerStudent !== null;
        const per = hasPer ? (_qbStr(d.itemsPerStudent).trim() === '' ? NaN : _qbNum(d.itemsPerStudent)) : NaN;
        if (hasPer && (!Number.isInteger(per) || per < 1 || per > maxPer)) {
            errors.itemsPerStudent = per > maxPer
                ? ('Students can add at most ' + maxPer + ' questions per board.')
                : 'Each student needs at least one question.';
        }
        if (d.expiresAt != null && d.expiresAt !== '') {
            const parsedExp = typeof d.expiresAt === 'string' ? Date.parse(d.expiresAt) : NaN;
            if (isNaN(parsedExp)) {
                errors.expiresAt = 'That end date is not a real date.';
            } else if (parsedExp <= Date.now()) {
                // Without this a teacher can create a board that is closed the moment
                // it exists — it would accept nothing and give no clue why.
                errors.expiresAt = 'That end date has already passed, so the board would open closed.';
            }
        }
        if (Object.keys(errors).length) return { errors: errors, config: null };
        const config = contract.normalizeBoardConfig({
            activityId: d.activityId,
            type: 'question_board',
            prompt: prompt,
            revealPolicy: d.revealPolicy,
            minParticipants: d.minParticipants,
            itemsPerStudent: d.itemsPerStudent,
            boardCap: d.boardCap,
            expiresAt: typeof d.expiresAt === 'string' ? d.expiresAt : ''
        });
        // A null here means the activityId was malformed — a caller bug, not a
        // teacher one, so it must not be reported as a form error.
        if (!config) return { errors: { activityId: 'This board could not be created. Try again.' }, config: null };
        return { errors: {}, config: config };
    }

    /**
     * The teacher view model. The open/answered split is the point of the whole
     * feature — it is the bookkeeping a physical board cannot do — so it is
     * computed here rather than left to the component.
     */
    function buildTeacherViewModel(contract, board, actor, options) {
        const opts = (options && typeof options === 'object') ? options : {};
        const config = (board && board.config && typeof board.config === 'object' && !Array.isArray(board.config)) ? board.config : {};
        const isHost = !!(actor && actor.role === 'host');
        // Host visibility still comes from the contract, so the teacher panel
        // cannot invent a different answer from the student one.
        let rawAll = [];
        if (isHost && contract && typeof contract.visibleItemsFor === 'function') {
            try { rawAll = contract.visibleItemsFor(actor, board); } catch (_) { rawAll = []; }
        }
        const all = Array.isArray(rawAll) ? rawAll.filter(function (i) { return !!(i && typeof i === 'object'); }) : [];
        const needsReview = all.filter(function (i) { return i && (i.status === 'held' || i.status === 'pending' || !i.status); });
        const hidden = all.filter(function (i) { return i && (i.status === 'hidden' || i.status === 'rejected'); });
        const approved = all.filter(function (i) { return i && i.status === 'approved'; });
        const answered = approved.filter(function (i) { return !!i.answered; });
        const open = approved.filter(function (i) { return !i.answered; });
        const authors = new Set();
        all.forEach(function (i) { const uid = i && _qbStr(i.uid); if (uid) authors.add(uid); });
        let expired = false;
        if (contract && typeof contract.isExpired === 'function') {
            try { expired = !!contract.isExpired(board); } catch (_) { expired = false; }
        }
        return {
            isHost: isHost,
            prompt: safeText(config.prompt),
            expired: expired,
            needsReview: needsReview,
            hidden: hidden,
            open: open,
            answered: answered,
            total: all.length,
            participantCount: authors.size,
            // The number a teacher actually acts on at the end of a unit.
            unansweredCount: open.length,
            capacity: boardCapacity(contract, board),
            moderation: moderationNotice(config, opts.transport, opts.t),
            reviewMode: config.revealPolicy === 'teacher_review'
        };
    }

    function ReviewRow(props) {
        const p = (props && typeof props === 'object') ? props : {};
        const item = (p.item && typeof p.item === 'object') ? p.item : {};
        const tr = translator(p);
        const text = safeText(item.text);
        const displayName = safeText(item.displayName);
        const snippet = text.slice(0, 60);
        const disabled = !!p.disabled;
        return h('li', {
            key: item.id != null ? item.id : (p.fallbackKey != null ? p.fallbackKey : 'card'),
            'data-qb-review-row': 'true',
            className: 'flex items-start justify-between gap-2 rounded border border-slate-400 bg-white p-2 text-sm text-slate-900'
        }, [
            h('div', { key: 'text' }, [
                h('p', { key: 'q', className: 'text-slate-900' }, text),
                h('p', { key: 'who', className: 'text-xs text-slate-700' }, displayName)
            ]),
            h('div', { key: 'actions', className: 'flex shrink-0 gap-1' }, [
                h('button', {
                    key: 'approve', type: 'button', disabled: disabled,
                    'aria-label': tr('question_board.approve', 'Show to class') + (snippet ? ': ' + snippet : ''),
                    onClick: function () { if (!disabled && typeof p.onApprove === 'function') { p.onApprove(item); _announceQuestionBoardStatus(tr('question_board.announced_approved', 'Question shown to class.')); } },
                    className: 'min-h-11 rounded bg-emerald-700 px-3 py-1 text-xs font-bold text-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2'
                }, tr('question_board.approve', 'Show to class')),
                h('button', {
                    key: 'hide', type: 'button', disabled: disabled,
                    'aria-label': tr('question_board.hide', 'Keep hidden') + (snippet ? ': ' + snippet : ''),
                    onClick: function () { if (!disabled && typeof p.onHide === 'function') { p.onHide(item); _announceQuestionBoardStatus(tr('question_board.announced_hidden', 'Question kept hidden.')); } },
                    className: 'min-h-11 rounded border border-slate-500 bg-white px-3 py-1 text-xs font-bold text-slate-900 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-700 focus-visible:ring-offset-2'
                }, tr('question_board.hide', 'Keep hidden'))
            ])
        ]);
    }

    function AnswerRow(props) {
        const p = (props && typeof props === 'object') ? props : {};
        const item = (p.item && typeof p.item === 'object') ? p.item : {};
        const tr = translator(p);
        const done = !!item.answered;
        const palette = STATE_COLORS[done ? 'answered' : 'open'];
        const actionLabel = done ? tr('question_board.reopen', 'Reopen') : tr('question_board.mark_answered', 'Mark answered');
        const text = safeText(item.text);
        const note = (done && item.answered && typeof item.answered === 'object') ? safeText(item.answered.note) : '';
        const snippet = text.slice(0, 60);
        const disabled = !!p.disabled;
        return h('li', {
            key: item.id != null ? item.id : (p.fallbackKey != null ? p.fallbackKey : 'card'),
            'data-qb-state': done ? 'answered' : 'open',
            className: 'flex items-start justify-between gap-2 rounded border p-2 text-sm',
            style: { background: palette.fill, borderColor: palette.border, color: palette.text },
            'aria-label': text + '. ' + palette.label + '.'
        }, [
            h('div', { key: 'text' }, [
                h('p', { key: 'q' }, text),
                note
                    ? h('p', { key: 'note', className: 'mt-1 text-xs' }, note)
                    : null
            ]),
            h('button', {
                key: 'toggle', type: 'button', disabled: disabled,
                'aria-label': actionLabel + (snippet ? ': ' + snippet : ''),
                onClick: function () { if (!disabled && typeof p.onToggleAnswered === 'function') { p.onToggleAnswered(item, !done); _announceQuestionBoardStatus(done ? tr('question_board.announced_reopened', 'Question reopened.') : tr('question_board.announced_answered', 'Question marked answered.')); } },
                className: 'shrink-0 min-h-11 rounded border px-3 py-1 text-xs font-bold disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2',
                style: { borderColor: palette.border }
            }, actionLabel)
        ]);
    }

    function QuestionBoardTeacher(props) {
        const R = React();
        if (!R || !props || !props.contract) return null;
        const contract = props.contract;
        const tr = translator(props);
        const vm = buildTeacherViewModel(contract, props.board, props.actor, { transport: props.transport, t: tr });

        _ensureQuestionBoardViewA11yCss();
        // Defence in depth: the contract already refuses non-host moderation and
        // both backends enforce it, but a teacher panel rendered for a student
        // would be a bug worth failing loudly rather than rendering empty.
        if (!vm.isHost) {
            return h('p', { 'data-question-board-view': 'true', role: 'alert', className: 'text-sm' },
                tr('question_board.host_only', 'Only the teacher who created this board can review it.'));
        }

        return h('section', { 'data-question-board-view': 'true', className: 'space-y-3', 'aria-label': tr('question_board.teacher_title', 'Driving questions board — teacher view') }, [
            h('h2', { key: 'prompt', className: 'text-base font-bold' }, vm.prompt),

            vm.moderation ? h('p', {
                key: 'moderation', role: 'note',
                className: vm.moderation.tone === 'warning'
                    ? 'rounded border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900'
                    : 'rounded border border-slate-300 bg-slate-50 p-2 text-xs text-slate-700'
            }, vm.moderation.text) : null,

            vm.expired ? h('p', {
                key: 'closed', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true',
                className: 'rounded border border-slate-300 bg-slate-50 p-2 text-xs text-slate-700'
            }, tr('question_board.closed_teacher', 'This board is closed. It is a record now — students cannot add to it.')) : null,

            (vm.capacity.full || vm.capacity.nearFull) ? h('p', {
                key: 'capacity', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true',
                className: vm.capacity.full
                    ? 'rounded border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900'
                    : 'rounded border border-slate-300 bg-slate-50 p-2 text-xs text-slate-700'
            }, vm.capacity.full
                ? tr('question_board.full_teacher', 'This board is full — students cannot add more. Mark questions answered or start a board for the next unit.')
                : tr('question_board.nearly_full', 'This board is nearly full.')) : null,

            // The headline number: what the unit has NOT answered yet.
            h('p', { key: 'counts', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', className: 'text-sm' },
                vm.unansweredCount + ' ' + tr('question_board.still_open', 'still open') + ' · '
                + vm.answered.length + ' ' + tr('question_board.answered', 'answered') + ' · '
                + vm.participantCount + ' ' + tr('question_board.students_posted', 'students posted')),

            vm.needsReview.length ? h('div', { key: 'queue' }, [
                h('h3', { key: 'h', className: 'text-sm font-bold' },
                    tr('question_board.queue', 'Waiting for you') + ' (' + vm.needsReview.length + ')'),
                h('ul', { key: 'list', className: 'mt-1 space-y-1' }, vm.needsReview.map(function (item, idx) {
                    return ReviewRow({ item: item, t: props.t, disabled: vm.expired, onApprove: props.onApprove, onHide: props.onHide, fallbackKey: 'rev-' + idx });
                }))
            ]) : null,

            vm.open.length ? h('div', { key: 'open' }, [
                h('h3', { key: 'h', className: 'text-sm font-bold' }, tr('question_board.open_heading', 'Open questions')),
                h('ul', { key: 'list', className: 'mt-1 space-y-1' }, vm.open.map(function (item, idx) {
                    return AnswerRow({ item: item, t: props.t, disabled: vm.expired, onToggleAnswered: props.onToggleAnswered, fallbackKey: 'open-' + idx });
                }))
            ]) : null,

            vm.answered.length ? h('div', { key: 'answered' }, [
                h('h3', { key: 'h', className: 'text-sm font-bold' }, tr('question_board.answered_heading', 'Answered')),
                h('ul', { key: 'list', className: 'mt-1 space-y-1' }, vm.answered.map(function (item, idx) {
                    return AnswerRow({ item: item, t: props.t, disabled: vm.expired, onToggleAnswered: props.onToggleAnswered, fallbackKey: 'ans-' + idx });
                }))
            ]) : null,

            (!vm.total) ? h('p', { key: 'empty', className: 'text-sm text-slate-600' },
                tr('question_board.empty', 'No questions yet. Share the board code with your class.')) : null
        ]);
    }
    return Object.freeze({
        VERSION: 1,
        STATE_COLORS,
        itemState,
        moderationNotice,
        buildBoardViewModel,
        QuestionCard,
        QuestionBoardStudent,
        escapeMarkdown,
        boardCapacity,
        exportBoardRecord,
        postingBlockReason,
        validateNewBoard,
        buildTeacherViewModel,
        ReviewRow,
        AnswerRow,
        QuestionBoardTeacher
    });
});
