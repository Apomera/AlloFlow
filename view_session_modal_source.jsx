/**
 * AlloFlow — Session Modal Module
 *
 * Live session status modal: shows the session code (large + copyable),
 * the host's app ID (copyable), the groups manager entry, the sync/async
 * mode toggle, and Close / End Session actions.
 *
 * Extracted from AlloFlowANTI.txt lines 20205-20304 (May 2026).
 *
 * Required props:
 *   activeSessionAppId               — alternate session host app ID
 *   activeSessionCode                — 5-character live session code
 *   addToast                         — toast helper
 *   appId                            — current app ID
 *   copyToClipboard                  — clipboard helper (also fires a toast)
 *   db                               — Firestore db handle
 *   deleteDoc                        — Firestore deleteDoc primitive
 *   doc                              — Firestore doc primitive
 *   handleSetShowGroupModalToTrue    — open the groups manager
 *   handleSetShowSessionModalToFalse — close this modal
 *   isMailboxSession               — whether this uses the mailbox transport
 *   mailboxJoinUrl                 — capability-bearing mailbox student URL
 *   onEndMailboxSession            — mailbox teardown callback
 *   sessionData                      — current session state (mode + roster)
 *   setActiveSessionCode             — clears session code on end
 *   setConfirmDialog                 — shows confirm dialog for "end session"
 *   setSessionData                   — clears session data on end
 *   setShowSessionModal              — direct setter (used in end-session flow)
 *   t                                — translation function
 *   toggleSessionMode                — toggles sync vs async student pacing
 *   warnLog                          — debug logger
 *
 * Icons (from window globals): Wifi, X, Copy, Users, ChevronRight, XCircle
 */

// Privacy-safe end-session aggregation lives with the lazy session-management
// surface so ordinary app startup does not parse code used only while ending a
// live class. These helpers are intentionally pure: no React state, browser
// storage, network calls, transient UIDs, or raw learner work cross the API.
const _smBlockedKey = (key) => key === '__proto__' || key === 'constructor' || key === 'prototype';
const _ensureSessionModalA11yCss = () => {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-session-modal-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-session-modal-a11y-css';
  style.textContent = [
    '[data-session-modal="true"] button,[data-session-modal="true"] a,[data-session-modal="true"] summary,[data-session-modal="true"] [role="switch"],[data-session-modal="true"] [role="button"],[data-session-modal="true"] input,[data-session-modal="true"] select,[data-session-modal="true"] textarea{touch-action:manipulation}',
    '[data-session-modal="true"] :focus-visible{outline:2px solid #4f46e5;outline-offset:2px}',
    '@media (forced-colors: active){[data-session-modal="true"] :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}}',
    '@media (prefers-reduced-motion: reduce){[data-session-modal="true"],[data-session-modal="true"] *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}',
    '@media screen {',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) div[data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-session-modal="true"] :where(div,section,article,aside,details,li,span,label)[class*="bg-"]:not([data-allo-qr-preserve="true"]):not(.qr):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-violet-"]) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-session-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div,code) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-session-modal="true"][data-session-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([aria-checked="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-violet-"]) { background-color: var(--allo-rt-control, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] button:is([aria-pressed="true"],[aria-checked="true"],[class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-rose-700"],[class*="bg-amber-700"],[class*="from-indigo-"],[class*="from-violet-"]):not(:disabled) { background-color: var(--allo-rt-link, #1d4ed8) !important; background-image: none !important; border-color: var(--allo-rt-link, #1d4ed8) !important; color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] button:is([aria-pressed="true"],[aria-checked="true"],[class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-rose-700"],[class*="bg-amber-700"],[class*="from-indigo-"],[class*="from-violet-"]):not(:disabled) * { color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] button:disabled { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border: 1.5px dashed var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-muted, #6b4423) !important; opacity: 1 !important; cursor: not-allowed !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] button:disabled * { color: var(--allo-rt-muted, #6b4423) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-session-modal="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) div[data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-session-modal="true"] :where(div,section,article,aside,details,li,span,label)[class*="bg-"]:not([data-allo-qr-preserve="true"]):not(.qr):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-violet-"]) { background-color: #0f172a !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-session-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div,code) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] button:is([aria-pressed="true"],[aria-checked="true"],[class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="from-indigo-"],[class*="from-violet-"]):not(:disabled) { background-color: #4338ca !important; background-image: none !important; border-color: #a5b4fc !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] button:is([aria-pressed="true"],[aria-checked="true"],[class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-rose-700"],[class*="bg-amber-700"],[class*="from-indigo-"],[class*="from-violet-"]):not(:disabled) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-session-modal="true"][data-session-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([aria-checked="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-violet-"]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-session-modal="true"][data-session-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([aria-checked="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-violet-"]) * { color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] button:disabled { background-color: #0f172a !important; border: 1px dashed #475569 !important; color: #94a3b8 !important; opacity: 1 !important; cursor: not-allowed !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] button:disabled * { color: #94a3b8 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-session-modal="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; color-scheme: dark !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-session-modal="true"] :focus-visible { outline: 3px solid #fbbf24 !important; outline-offset: 2px !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) div[data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-session-modal="true"] :where(div,section,article,aside,details,li,span,label)[class*="bg-"]:not([data-allo-qr-preserve="true"]):not(.qr):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-violet-"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-session-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div,code) { color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-session-modal="true"] :where(h1,h2,h3,h4,summary) { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] button:is([aria-pressed="true"],[aria-checked="true"],[class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-rose-700"],[class*="bg-amber-700"],[class*="from-indigo-"],[class*="from-violet-"]):not(:disabled) { background-color: #ffff00 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] button:is([aria-pressed="true"],[aria-checked="true"],[class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-rose-700"],[class*="bg-amber-700"],[class*="from-indigo-"],[class*="from-violet-"]):not(:disabled) * { color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] button:is([aria-pressed="true"],[aria-checked="true"],[class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-teal-700"],[class*="bg-rose-700"],[class*="bg-amber-700"],[class*="from-indigo-"],[class*="from-violet-"]):not(:disabled) svg { stroke: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-session-modal="true"][data-session-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([aria-checked="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-violet-"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-session-modal="true"][data-session-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([aria-checked="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-teal-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]):not([class*="from-indigo-"]):not([class*="from-violet-"]) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; cursor: not-allowed !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][data-session-modal="true"][role="dialog"] button:disabled * { color: #cbd5e1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-session-modal="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; color-scheme: dark !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-session-modal="true"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '  [data-session-modal="true"] :is([data-allo-qr-preserve="true"],.qr) { background-color: #ffffff !important; border-color: #cbd5e1 !important; color: #0f172a !important; }',
    '  [data-session-modal="true"] :is([data-allo-qr-preserve="true"],.qr) * { color: #0f172a !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(style);
};
_ensureSessionModalA11yCss();
const _smHasOwn = (obj, key) => !!obj && typeof obj === 'object' && !_smBlockedKey(key) && Object.prototype.hasOwnProperty.call(obj, key);

const _smSafeJoinUrl = (raw) => {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || /[\u0000-\u001f\u007f]/.test(trimmed)) return '';
  try {
    const parsed = new URL(trimmed);
    if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || parsed.username || parsed.password) return '';
    return parsed.href;
  } catch (_) {
    return '';
  }
};

const _smSanitizeQrSvg = (raw) => {
  if (typeof raw !== 'string' || !raw.trim()) return '';
  // The QR encoder includes optional SVG version metadata outside the static policy.
  const trimmed = raw.trim().replace(/^<svg version="1\.1"(?=[\s>])/, '<svg');
  if (typeof window !== 'undefined' && typeof window.sanitizeSvgGraph === 'function') {
    try {
      const cleaned = window.sanitizeSvgGraph(trimmed);
      return typeof cleaned === 'string' && cleaned.trim() ? cleaned : '';
    } catch (_) {
      return '';
    }
  }
  if (typeof DOMParser === 'undefined') return '';
  try {
    const allowed = new Set(['svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'line', 'title', 'desc', 'defs', 'clippath']);
    const doc = new DOMParser().parseFromString('<!DOCTYPE html><body>' + trimmed + '</body>', 'text/html');
    const svg = doc.body.querySelector('svg');
    if (!svg) return '';
    const stripAttrs = (el) => {
      Array.from(el.attributes || []).forEach(attr => {
        const n = attr.name.toLowerCase();
        const v = String(attr.value || '').replace(/[\u0000-\u0020\u007f-\u00a0]+/g, '').toLowerCase();
        if (n.startsWith('on') || n === 'srcdoc' || n === 'href' || n === 'xlink:href' || n === 'src' || n === 'formaction' || n === 'action') {
          el.removeAttribute(attr.name);
        } else if (n === 'style' && /(?:@import|expression\s*\(|javascript:|vbscript:|url\s*\()/i.test(String(attr.value || ''))) {
          el.removeAttribute(attr.name);
        } else if (/^(?:javascript|vbscript|data):/.test(v)) {
          el.removeAttribute(attr.name);
        }
      });
    };
    Array.from(svg.querySelectorAll('*')).forEach(node => {
      if (!allowed.has(String(node.localName || node.tagName || '').toLowerCase())) node.remove();
      else stripAttrs(node);
    });
    stripAttrs(svg);
    return svg.outerHTML;
  } catch (_) {
    return '';
  }
};

const _smManagedAiBlocked = () => {
  if (typeof window === 'undefined') return false;
  try {
    if (window.__alloOfflineOnly === true || window.__alloAiSecretsLocked === true) return true;
    const managed = window.ALLOFLOW_MANAGED_AI_POLICY;
    if (managed && typeof managed === 'object' && (managed.aiEnabled === false || managed.aiDisabled === true || managed.mode === 'off' || managed.locked === true)) return true;
    return false;
  } catch (_) {
    return true;
  }
};

const normalizeRosterSessionCodename = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');

const countValidRosterQuizResponses = (responseMap) => Object.entries(
  responseMap && typeof responseMap === 'object' && !Array.isArray(responseMap) ? responseMap : {}
).filter(([key, record]) => {
  if (!/^(0|[1-9]\d{0,3})$/.test(String(key)) || Number(key) > 9999) return false;
  const itemType = record && typeof record === 'object' && !Array.isArray(record)
    ? String(record.itemType || '')
    : '';
  return itemType !== 'assessment-complete' && itemType !== 'reflection';
}).length;

const summarizeRosterLiveActivities = (activitySnapshots, liveRoster, rosterByNormalizedName) => {
  const allowedKinds = new Set(['rating', 'multiple_choice', 'free_text', 'word_cloud', 'feedback_response', 'pictionary', 'sketch_response', 'session_qa', 'quiz']);
  const allowedPhases = new Set(['collecting', 'paused', 'review', 'revealed', 'closed']);
  const roster = liveRoster && typeof liveRoster === 'object' ? liveRoster : {};
  const byName = rosterByNormalizedName && typeof rosterByNormalizedName === 'object' ? rosterByNormalizedName : {};
  const participantTotals = Object.create(null);
  const activities = [];
  const clampCount = (value, max = 10000) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.max(0, Math.min(max, Math.floor(parsed))) : 0;
  };
  (Array.isArray(activitySnapshots) ? activitySnapshots : []).slice(-60).forEach(snapshot => {
    if (!snapshot || typeof snapshot !== 'object' || !allowedKinds.has(snapshot.kind)) return;
    const audienceUids = Array.from(new Set((Array.isArray(snapshot.audienceUids) ? snapshot.audienceUids : []).map(String).filter(Boolean))).slice(0, 250);
    const statuses = snapshot.participantStatus && typeof snapshot.participantStatus === 'object' ? snapshot.participantStatus : {};
    let submitted = 0;
    let revised = 0;
    audienceUids.forEach(uid => {
      const rawStatus = _smHasOwn(statuses, uid) ? statuses[uid] : '';
      const status = rawStatus === 'revised'
        ? 'revised'
        : rawStatus === 'submitted'
          ? 'submitted'
          : rawStatus === 'working'
            ? 'working'
            : 'waiting';
      if (status === 'submitted' || status === 'revised') submitted += 1;
      if (status === 'revised') revised += 1;
      const liveName = String((_smHasOwn(roster, uid) ? roster[uid]?.name : '') || '').trim();
      const norm = normalizeRosterSessionCodename(liveName);
      const rosterName = _smHasOwn(byName, norm) ? byName[norm] : '';
      if (!rosterName || _smBlockedKey(rosterName)) return;
      const current = participantTotals[rosterName] || { liveActivityCount: 0, liveSubmissionCount: 0, liveRevisionCount: 0 };
      current.liveActivityCount += 1;
      if (status === 'submitted' || status === 'revised') current.liveSubmissionCount += 1;
      if (status === 'revised') current.liveRevisionCount += 1;
      participantTotals[rosterName] = current;
    });
    const counts = snapshot.counts && typeof snapshot.counts === 'object' ? snapshot.counts : {};
    activities.push({
      kind: snapshot.kind,
      phase: allowedPhases.has(snapshot.phase) ? snapshot.phase : 'closed',
      invited: audienceUids.length,
      submitted,
      revised,
      approved: clampCount(counts.approved),
      hidden: clampCount(counts.hidden),
      revealed: clampCount(counts.revealed),
      feedbackSent: clampCount(counts.feedbackSent),
      guesses: clampCount(counts.guesses),
      showcased: clampCount(counts.showcased),
      votesCast: clampCount(counts.votesCast),
      startedAt: clampCount(snapshot.startedAt, Number.MAX_SAFE_INTEGER),
      endedAt: clampCount(snapshot.endedAt, Number.MAX_SAFE_INTEGER),
    });
  });
  return { activities, participantTotals };
};

const buildRosterSessionInsightBrief = (summary) => {
  const source = summary && typeof summary === 'object' ? summary : {};
  const participants = source.participants && typeof source.participants === 'object' && !Array.isArray(source.participants)
    ? source.participants
    : {};
  const activities = Array.isArray(source.liveActivities) ? source.liveActivities : [];
  const absentCodenames = Array.isArray(source.absentCodenames) ? source.absentCodenames.map(String).filter(Boolean).slice(0, 250) : [];
  const unmatchedCodenames = Array.isArray(source.unmatchedCodenames) ? source.unmatchedCodenames.map(String).filter(Boolean).slice(0, 250) : [];
  const clampCount = (value, max = 100000) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.max(0, Math.min(max, Math.floor(parsed))) : 0;
  };
  const unmatchedCount = Math.max(unmatchedCodenames.length, clampCount(source.unmatchedCount, 250));
  const byKind = Object.create(null);
  let submissions = 0;
  let revisions = 0;
  let feedbackSent = 0;
  let votesCast = 0;
  activities.slice(0, 60).forEach(activity => {
    if (!activity || typeof activity !== 'object') return;
    const kind = String(activity.kind || 'activity').replace(/[^a-z0-9_-]/gi, '').slice(0, 40) || 'activity';
    const current = byKind[kind] || { kind, activityCount: 0, invited: 0, submitted: 0, revised: 0 };
    current.activityCount += 1;
    current.invited += clampCount(activity.invited);
    current.submitted += clampCount(activity.submitted);
    current.revised += clampCount(activity.revised);
    byKind[kind] = current;
    submissions += clampCount(activity.submitted);
    revisions += clampCount(activity.revised);
    feedbackSent += clampCount(activity.feedbackSent);
    votesCast += clampCount(activity.votesCast);
  });
  const followUpCodenames = [];
  const noEvidenceCodenames = [];
  const partialParticipationCodenames = [];
  const revisionGrowthCodenames = [];
  const groupMap = Object.create(null);
  let participantsWithRecordedResponse = 0;
  Object.entries(participants).slice(0, 250).forEach(([rawCodename, rawRecord]) => {
    const codename = String(rawCodename || '').trim().slice(0, 80);
    const record = rawRecord && typeof rawRecord === 'object' ? rawRecord : {};
    const activityCount = clampCount(record.liveActivityCount, 60);
    const activitySubmissions = Math.min(activityCount, clampCount(record.liveSubmissionCount, 60));
    const activityRevisions = Math.min(activitySubmissions, clampCount(record.liveRevisionCount, 60));
    const quizResponses = clampCount(record.responseCount, 1000);
    if (activitySubmissions > 0 || quizResponses > 0) participantsWithRecordedResponse += 1;
    if (codename && activityCount > activitySubmissions) {
      followUpCodenames.push(codename);
      if (activitySubmissions === 0 && quizResponses === 0) noEvidenceCodenames.push(codename);
      else partialParticipationCodenames.push(codename);
    }
    if (codename && activityRevisions > 0) revisionGrowthCodenames.push(codename);
    const groupId = record.groupId === null || record.groupId === undefined ? '' : String(record.groupId).trim().slice(0, 80);
    if (!groupId) return;
    const group = groupMap[groupId] || { groupId, participantCount: 0, activityOpportunities: 0, submissions: 0, revisions: 0, followUpCount: 0 };
    group.participantCount += 1;
    group.activityOpportunities += activityCount;
    group.submissions += activitySubmissions;
    group.revisions += activityRevisions;
    if (activityCount > activitySubmissions) group.followUpCount += 1;
    groupMap[groupId] = group;
  });
  const evidenceCohorts = [];
  const addEvidenceCohort = (code, intent, label, codenames, recommendedAction) => {
    const safeCodenames = Array.from(new Set((Array.isArray(codenames) ? codenames : []).map(String).filter(Boolean))).slice(0, 250);
    if (safeCodenames.length === 0) return;
    evidenceCohorts.push({ code, intent, label, count: safeCodenames.length, codenames: safeCodenames, recommendedAction });
  };
  // Save stable codes and English fallback text. Localize at display and copy time.
  addEvidenceCohort('no-recorded-evidence', 'support', 'No recorded activity evidence', noEvidenceCodenames, 'Check access first, then send a smaller or alternative support resource.');
  addEvidenceCohort('incomplete-participation', 'support', 'Partial activity participation', partialParticipationCodenames, 'Send a focused follow-up resource or reopen the activity with more time.');
  addEvidenceCohort('absent-catch-up', 'support', 'Catch-up needed', absentCodenames, 'Prepare or send a catch-up resource in the current or next session.');
  addEvidenceCohort('revision-growth', 'celebrate', 'Revision growth recorded', revisionGrowthCodenames, 'Acknowledge productive revision and preserve the successful support pattern.');
  const nextMoves = [];
  if (followUpCodenames.length > 0) nextMoves.push({ code: 'activity-follow-up', count: followUpCodenames.length, label: 'Review incomplete activity participation and send support while the session is still open.' });
  if (absentCodenames.length > 0) nextMoves.push({ code: 'absent-catch-up', count: absentCodenames.length, label: 'Prepare a catch-up resource for learners who were not present.' });
  if (feedbackSent > revisions) nextMoves.push({ code: 'revision-opportunity', count: feedbackSent - revisions, label: 'Leave time for learners to act on feedback that has not yet produced a recorded revision.' });
  if (unmatchedCount > 0) nextMoves.push({ code: 'resolve-codenames', count: unmatchedCount, label: 'Resolve unmatched codenames before using this session longitudinally.' });
  if (nextMoves.length === 0 && (activities.length > 0 || participantsWithRecordedResponse > 0)) {
    nextMoves.push({ code: 'review-evidence', count: participantsWithRecordedResponse, label: 'Review the recorded participation evidence when choosing the next lesson step.' });
  }
  return {
    schemaVersion: 2,
    activityCount: Math.min(60, activities.length),
    submissions,
    revisions,
    feedbackSent,
    votesCast,
    participantsWithRecordedResponse,
    followUpCodenames: followUpCodenames.slice(0, 250),
    evidenceCohorts: evidenceCohorts.slice(0, 8),
    evidenceScope: 'teacher-device-derived-participation',
    byKind: Object.values(byKind).map(item => ({
      ...item,
      completionPercent: item.invited > 0 ? Math.max(0, Math.min(100, Math.round((item.submitted / item.invited) * 100))) : 0,
    })).sort((a, b) => a.kind.localeCompare(b.kind)),
    groups: Object.values(groupMap).sort((a, b) => a.groupId.localeCompare(b.groupId)),
    nextMoves: nextMoves.slice(0, 4),
  };
};

const buildRosterSessionSummary = ({ sessionCode, sessionData, rosterKey, mode, activitySnapshots = [], quizResponseCountsByUid = {}, endedAt = new Date().toISOString() }) => {
  const rosterStudents = rosterKey?.students && typeof rosterKey.students === 'object' ? rosterKey.students : {};
  const rosterByNormalizedName = Object.create(null);
  Object.keys(rosterStudents).forEach(name => {
    const normalized = normalizeRosterSessionCodename(name);
    if (!normalized) return;
    if (!Object.prototype.hasOwnProperty.call(rosterByNormalizedName, normalized)) rosterByNormalizedName[normalized] = name;
    else if (rosterByNormalizedName[normalized] !== name) rosterByNormalizedName[normalized] = null;
  });
  const liveRoster = sessionData?.roster && typeof sessionData.roster === 'object' ? sessionData.roster : {};
  const allResponses = sessionData?.quizState?.allResponses && typeof sessionData.quizState.allResponses === 'object' ? sessionData.quizState.allResponses : {};
  // A duplicated live codename cannot be attributed to one roster learner
  // without risking a silent merge. Fail closed for both participant evidence
  // and activity totals, retaining only the already-bounded unmatched name.
  const liveCodenameCounts = Object.create(null);
  Object.values(liveRoster).forEach(liveStudent => {
    const normalized = normalizeRosterSessionCodename(liveStudent?.name);
    if (normalized) liveCodenameCounts[normalized] = (liveCodenameCounts[normalized] || 0) + 1;
  });
  const evidenceRosterByNormalizedName = Object.assign(Object.create(null), rosterByNormalizedName);
  Object.entries(liveCodenameCounts).forEach(([normalized, count]) => {
    if (count !== 1) evidenceRosterByNormalizedName[normalized] = null;
  });
  const organizerStatuses = new Set(['loading', 'ready', 'failed', 'working', 'attempted', 'complete']);
  const organizerTypes = new Set(['venn', 'tchart', 'cesort', 'pipeline', 'conceptmap', 'outline', 'fishbone', 'problemsolution', 'frayer', 'seethinkwonder', 'storymap', 'reflection', 'strandchallenge3d', 'conceptrecall3d', 'palacerecall']);
  const boundedOrganizerNumber = (value, max = 100000) => Math.max(0, Math.min(max, Math.round(Number(value) || 0)));
  const readOrganizerReceipt = value => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const activityId = String(value.activityId || '').trim().slice(0, 160);
    const type = String(value.type || '').trim();
    const status = organizerStatuses.has(value.status) ? value.status : '';
    const at = Number(value.at);
    if (!activityId || !organizerTypes.has(type) || !status || !Number.isFinite(at) || at <= 0) return null;
    const total = boundedOrganizerNumber(value.total);
    return { activityId, type, status, score: boundedOrganizerNumber(value.score), correct: Math.min(total || 100000, boundedOrganizerNumber(value.correct)), total, attempts: boundedOrganizerNumber(value.attempts, 10000), at };
  };
  const activeOrganizer = sessionData?.interactiveOrganizer && typeof sessionData.interactiveOrganizer === 'object' ? sessionData.interactiveOrganizer : null;
  let organizerActivityId = organizerTypes.has(String(activeOrganizer?.type || '')) ? String(activeOrganizer?.activityId || '').trim().slice(0, 160) : '';
  let organizerType = organizerActivityId ? String(activeOrganizer.type) : '';
  let latestOrganizerAt = 0;
  if (!organizerActivityId) {
    Object.values(liveRoster).forEach(liveStudent => {
      const receipt = readOrganizerReceipt(liveStudent?.organizerProgress);
      if (receipt && receipt.at > latestOrganizerAt) {
        organizerActivityId = receipt.activityId;
        organizerType = receipt.type;
        latestOrganizerAt = receipt.at;
      }
    });
  }
  const organizerStatusCounts = { waiting: 0, loading: 0, ready: 0, failed: 0, working: 0, attempted: 0, complete: 0 };
  const organizerFollowUpCodenames = [];
  const participants = Object.create(null);
  const unmatchedCodenames = [];
  const addUnmatchedCodename = value => {
    if (unmatchedCodenames.length >= 250) return;
    const codename = String(value || '').trim().slice(0, 80);
    const normalized = normalizeRosterSessionCodename(codename);
    if (!normalized || unmatchedCodenames.some(name => normalizeRosterSessionCodename(name) === normalized)) return;
    unmatchedCodenames.push(codename);
  };
  Object.entries(liveRoster).forEach(([uid, liveStudent]) => {
    if (_smBlockedKey(uid)) return;
    const rawName = String(liveStudent?.name || '').trim();
    const norm = normalizeRosterSessionCodename(rawName);
    const rosterName = _smHasOwn(evidenceRosterByNormalizedName, norm) ? evidenceRosterByNormalizedName[norm] : '';
    if (!rosterName || _smBlockedKey(rosterName)) {
      addUnmatchedCodename(rawName);
      return;
    }
    const responseMap = _smHasOwn(allResponses, uid) && allResponses[uid] && typeof allResponses[uid] === 'object' ? allResponses[uid] : {};
    const organizerReceipt = readOrganizerReceipt(liveStudent?.organizerProgress);
    const organizerMatches = !!(organizerActivityId && organizerReceipt?.activityId === organizerActivityId);
    const organizerStatus = organizerMatches ? organizerReceipt.status : (activeOrganizer && organizerActivityId ? 'waiting' : '');
    const organizer = organizerStatus ? {
      type: organizerMatches ? organizerReceipt.type : organizerType,
      status: organizerStatus,
      score: organizerMatches ? organizerReceipt.score : 0,
      correct: organizerMatches ? organizerReceipt.correct : 0,
      total: organizerMatches ? organizerReceipt.total : 0,
      attempts: organizerMatches ? organizerReceipt.attempts : 0,
    } : null;
    if (organizer) {
      organizerStatusCounts[organizer.status] += 1;
      if (organizer.status === 'waiting' || organizer.status === 'failed') organizerFollowUpCodenames.push(rosterName);
    }
    const rosterGroup = _smHasOwn(rosterStudents, rosterName) ? rosterStudents[rosterName] : null;
    const uidQuizCount = _smHasOwn(quizResponseCountsByUid, uid) ? Number(quizResponseCountsByUid[uid]) || 0 : 0;
    participants[rosterName] = { groupId: liveStudent?.groupId || rosterGroup || null, joinedAt: typeof liveStudent?.joinedAt === 'string' ? liveStudent.joinedAt : null, responseCount: Math.max(countValidRosterQuizResponses(responseMap), uidQuizCount), resourcesOpened: liveStudent?.viewingResourceId ? 1 : 0, ...(organizer ? { organizer } : {}) };
  });
  const createdAt = typeof sessionData?.createdAt === 'string' ? sessionData.createdAt : null;
  const startMs = createdAt ? Date.parse(createdAt) : NaN;
  const endMs = Date.parse(endedAt);
  const durationMinutes = Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs ? Math.max(0, Math.round((endMs - startMs) / 60000)) : null;
  const resourceTitles = Array.isArray(sessionData?.resources) ? Array.from(new Set(sessionData.resources.map(item => String(item?.title || '').trim()).filter(Boolean))).slice(0, 20) : [];
  const absentCodenames = Object.keys(rosterStudents).filter(name => !_smBlockedKey(name) && !participants[name]);
  const classGoals = (Array.isArray(rosterKey?.classGoalLog) ? rosterKey.classGoalLog : [])
    .filter(entry => entry && sessionCode && entry.sessionCode === sessionCode)
    .slice(0, 40)
    .map(entry => ({
      label: String(entry.label || '').slice(0, 80),
      mode: entry.mode === 'independent' ? 'independent' : 'interdependent',
      tokens: Number(entry.tokens) === 2 ? 2 : 1,
      delivered: Math.max(0, Math.floor(Number(entry.delivered) || 0)),
      at: Number(entry.at) || 0,
    }));
  const liveActivityEvidence = summarizeRosterLiveActivities(activitySnapshots, liveRoster, evidenceRosterByNormalizedName);
  Object.entries(liveActivityEvidence.participantTotals).forEach(([rosterName, totals]) => {
    if (_smBlockedKey(rosterName) || !participants[rosterName]) return;
    participants[rosterName] = {
      ...participants[rosterName],
      liveActivityCount: totals.liveActivityCount,
      liveSubmissionCount: totals.liveSubmissionCount,
      liveRevisionCount: totals.liveRevisionCount,
    };
  });
  const safeParticipants = Object.assign({}, participants);
  const organizerParticipantCount = Object.values(organizerStatusCounts).reduce((sum, count) => sum + count, 0);
  const organizerActivity = organizerActivityId && organizerParticipantCount > 0 ? {
    type: organizerType,
    wasLiveAtEnd: !!activeOrganizer,
    participantCount: organizerParticipantCount,
    statusCounts: organizerStatusCounts,
    followUpCodenames: organizerFollowUpCodenames.slice(0, 250),
  } : null;
  const summary = { schemaVersion: 2, id: String(sessionCode || ('session-' + endMs)), startedAt: createdAt, endedAt, durationMinutes, mode: mode === 'mailbox' ? 'mailbox' : 'firebase', resourceTitles, participants: safeParticipants, unmatchedCodenames, absentCodenames, classGoals, liveActivities: liveActivityEvidence.activities, ...(organizerActivity ? { organizerActivity } : {}) };
  return { ...summary, insightBrief: buildRosterSessionInsightBrief(summary) };
};

const shouldSaveRosterSessionSummary = (summary, note = '') => Boolean(summary && (
  String(note || '').trim()
  || (Array.isArray(summary.resourceTitles) && summary.resourceTitles.length > 0)
  || (summary.participants && Object.keys(summary.participants).length > 0)
  || (Array.isArray(summary.unmatchedCodenames) && summary.unmatchedCodenames.length > 0)
  || (Array.isArray(summary.classGoals) && summary.classGoals.length > 0)
  || (Array.isArray(summary.liveActivities) && summary.liveActivities.length > 0)
  || !!summary.organizerActivity
));
// The end-session preview may temporarily show unmatched values so the teacher
// can correct a mistyped codename while the session is still open. Those values
// are learner-entered and may be real names, so roster history stores only a
// count. This keeps the durable roster and its JSON export codename-only.
const sanitizeRosterSessionForStorage = (summary) => {
  if (!summary || typeof summary !== 'object' || Array.isArray(summary)) return summary;
  const next = { ...summary };
  const legacyCount = Array.isArray(summary.unmatchedCodenames)
    ? summary.unmatchedCodenames.map(String).filter(Boolean).slice(0, 250).length
    : 0;
  const storedCount = Number(summary.unmatchedCount);
  const unmatchedCount = Math.max(
    legacyCount,
    Number.isFinite(storedCount) ? Math.max(0, Math.min(250, Math.floor(storedCount))) : 0
  );
  delete next.unmatchedCodenames;
  if (unmatchedCount > 0) next.unmatchedCount = unmatchedCount;
  else delete next.unmatchedCount;
  return next;
};


const saveRosterSessionSummary = (rosterKey, summary, note = '', retentionLimit = 30) => {
  if (!rosterKey || !summary?.id) return rosterKey;
  const safeRetention = Math.max(1, Math.min(500, Math.floor(Number.isFinite(Number(retentionLimit)) ? Number(retentionLimit) : 30)));
  const cleanNote = String(note || '').trim().slice(0, 500);
  const storageSafeSummary = sanitizeRosterSessionForStorage(summary);
  const savedSummary = cleanNote ? { ...storageSafeSummary, teacherNote: cleanNote } : storageSafeSummary;
  const existing = Array.isArray(rosterKey.sessionHistory) ? rosterKey.sessionHistory : [];
  if (!shouldSaveRosterSessionSummary(summary, cleanNote)) return rosterKey;
  const sessionHistory = [...existing.filter(item => item?.id !== savedSummary.id), savedSummary].slice(-safeRetention);
  const progressHistory = Object.create(null);
  if (rosterKey.progressHistory && typeof rosterKey.progressHistory === 'object') {
    Object.entries(rosterKey.progressHistory).forEach(([k, v]) => {
      if (!_smBlockedKey(k)) progressHistory[k] = v;
    });
  }
  Object.entries(savedSummary.participants || {}).forEach(([codename, participant]) => {
    if (_smBlockedKey(codename) || !participant || typeof participant !== 'object') return;
    const previous = Array.isArray(progressHistory[codename]) ? progressHistory[codename] : [];
    const entry = {
      sessionId: savedSummary.id,
      timestamp: savedSummary.endedAt,
      groupId: participant.groupId || null,
      responseCount: participant.responseCount || 0,
      resourcesOpened: participant.resourcesOpened || 0,
      liveActivityCount: participant.liveActivityCount || 0,
      liveSubmissionCount: participant.liveSubmissionCount || 0,
      liveRevisionCount: participant.liveRevisionCount || 0,
      ...(participant.organizer ? { organizer: { ...participant.organizer } } : {}),
    };
    progressHistory[codename] = [...previous.filter(item => item?.sessionId !== savedSummary.id), entry].slice(-safeRetention);
  });
  return { ...rosterKey, sessionHistory, progressHistory: Object.assign({}, progressHistory) };
};

const _smCsvCell = (value) => {
  const raw = String(value == null ? '' : value).replace(/\r?\n/g, ' ').trim();
  const guarded = /^[\s\u00A0\uFEFF]*[=+\-@|\t\r]/.test(raw) ? ("'" + raw) : raw;
  return '"' + guarded.replace(/"/g, '""') + '"';
};

const _smNormalizeAiRoomLog = (rawEntries) => {
  const list = Array.isArray(rawEntries) ? rawEntries : [];
  const entries = [];
  const seen = new Set();
  for (let i = 0; i < list.length && entries.length < 200; i += 1) {
    const item = list[i];
    if (!item || typeof item !== 'object') continue;
    const studentCode = String(item.studentCode || item.codename || 'Student').trim().slice(0, 40) || 'Student';
    const kind = item.kind === 'safety-flag' ? 'safety-flag' : item.kind === 'tutor-turn' ? 'tutor-turn' : 'student-turn';
    const preview = String(item.preview || item.text || '').replace(/\s+/g, ' ').trim().slice(0, 180);
    if (!preview) continue;
    const timestamp = Number.isFinite(Number(item.timestamp)) ? Number(item.timestamp) : 0;
    const id = String(item.id || (studentCode + '|' + kind + '|' + timestamp + '|' + i));
    if (seen.has(id)) continue;
    seen.add(id);
    entries.push({
      id,
      kind,
      studentCode,
      preview,
      category: item.category ? String(item.category).slice(0, 48) : '',
      severity: item.severity ? String(item.severity).slice(0, 24) : '',
      timestamp,
    });
  }
  entries.sort((a, b) => a.timestamp - b.timestamp);
  const safetyFlags = entries.filter(e => e.kind === 'safety-flag');
  const byStudent = Object.create(null);
  entries.forEach(entry => {
    if (_smBlockedKey(entry.studentCode)) return;
    if (!byStudent[entry.studentCode]) byStudent[entry.studentCode] = [];
    if (byStudent[entry.studentCode].length < 40) byStudent[entry.studentCode].push(entry);
  });
  return { entries, safetyFlags, students: Object.entries(byStudent) };
};

function SessionModal({
  activeSessionAppId,
  activeSessionCode,
  addToast,
  aiRoomLog = [],
  aiRoomPaused = false,
  appId: rawAppId,
  canvasProvisionedStorage = false,
  copyToClipboard,
  connectedStudentCount = 0,
  db,
  deleteDoc,
  doc,
  handleSetShowGroupModalToTrue,
  handleSetShowSessionModalToFalse: rawCloseSessionModal,
  isMailboxSession = false,
  mailboxJoinUrl = '',
  onExportAiRoomLog = null,
  onOpenLiveDock,
  onRequestEndSession,
  onToggleAiRoomPaused = null,
  sessionData,
  setActiveSessionCode,
  setConfirmDialog,
  setSessionData,
  setShowSessionModal,
  studentAiPolicy = 'off',
  t,
  toggleSessionMode,
  warnLog,
}) {
  const appId = activeSessionAppId || rawAppId;
  const noop = () => null;
  const win = typeof window !== 'undefined' ? window : null;
  const Wifi = (win && win.Wifi) || noop;
  const X = (win && win.X) || noop;
  const Copy = (win && win.Copy) || noop;
  const Users = (win && win.Users) || noop;
  const ChevronRight = (win && win.ChevronRight) || noop;
  const XCircle = (win && win.XCircle) || noop;
  const ExternalLink = (win && win.ExternalLink) || noop;
  const Printer = (win && win.Printer) || noop;
  const MaximizeFallback = (p) => <svg aria-hidden="true" width={p?.size || 16} height={p?.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>;
  const MinimizeFallback = (p) => <svg aria-hidden="true" width={p?.size || 16} height={p?.size || 16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>;
  const Maximize = (win && win.Maximize) || MaximizeFallback;
  const Minimize = (win && win.Minimize) || MinimizeFallback;
  const CheckCircle2 = (win && win.CheckCircle2) || noop;
  const notify = React.useCallback((msg, kind) => { if (typeof addToast === 'function') addToast(msg, kind); }, [addToast]);
  const dragFromInsideRef = React.useRef(false);
  const closeModal = React.useCallback(() => { dragFromInsideRef.current = false; if (typeof rawCloseSessionModal === 'function') rawCloseSessionModal(); }, [rawCloseSessionModal]);
  const handleSetShowSessionModalToFalse = React.useCallback((e) => {
    if (e && e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return;
    if (dragFromInsideRef.current) { dragFromInsideRef.current = false; return; }
    closeModal();
  }, [closeModal]);
  const tr = React.useCallback((key, fallback, params) => {
    let value;
    try { if (typeof t === 'function') value = t(key); } catch (_) {}
    const fields = text => (text.match(/\{\w+\}/g) || []).sort().join(' ');
    if (typeof value !== 'string' || !value.trim() || value.trim() === key ||
        fields(value) !== fields(fallback) || /[{}]/.test(value.replace(/\{\w+\}/g, ''))) value = fallback;
    return params ? value.replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? '')) : value;
  }, [t]);
  const _alloS2T = tr;
  const withMethod = (message, name) => {
    const [before, after] = message.split('{method}');
    return <>{before}<b>{name}</b>{after}</>;
  };
  const formatCount = value => {
    try { return Number(value).toLocaleString(document.documentElement.lang || 'en', { useGrouping: false }); }
    catch (_) { return String(value); }
  };
  const [isProjectionMode, setIsProjectionMode] = React.useState(false);
  const [copiedTarget, setCopiedTarget] = React.useState('');
  const copiedTimerRef = React.useRef(null);
  const printTimerRef = React.useRef(null);
  const modalMountedRef = React.useRef(true);
  React.useEffect(() => {
    modalMountedRef.current = true;
    return () => {
      modalMountedRef.current = false;
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
      if (printTimerRef.current) clearTimeout(printTimerRef.current);
    };
  }, []);
  const handleCopyValue = React.useCallback((targetKey, value) => {
    try { if (typeof copyToClipboard === 'function') copyToClipboard(value); } catch (_) {}
    if (modalMountedRef.current) setCopiedTarget(targetKey);
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = setTimeout(() => {
      if (modalMountedRef.current) setCopiedTarget('');
    }, 2000);
  }, [copyToClipboard]);
  const lanJoinUrl = Array.isArray(sessionData?.joinUrls) ? sessionData.joinUrls[0] : '';
  const isLocalOnly = sessionData?.isLocalOnly === true || sessionData?.transport === 'local-preview';
  // Gemini Canvas injects Google's own managed Firebase project, and its rules
  // refuse a device that is not already inside Canvas. The teacher's session
  // write succeeds (the teacher IS inside Canvas), so a standard-backend QR
  // renders perfectly here and then dead-ends at scan time with
  // permission-denied — verified on a real phone, 2026-07-09. A QR that cannot
  // work is worse than no QR, so name the two paths that do: the Class Mailbox
  // session, and the teacher's own Canvas share link for students who have
  // Gemini access. Mailbox sessions are exempt — their QR carries a mailbox
  // capability and touches no Firebase at all.
  const isCanvasManagedBackend = !isMailboxSession && !isLocalOnly
    && typeof window !== 'undefined' && window._isCanvasEnv === true;
  const sharedCanvas = isCanvasManagedBackend && canvasProvisionedStorage === true;
  const [qrResult, setQrResult] = React.useState(null);
  const qrLabel = tr('session_modal.ui.alloflow_student_join_qr', 'AlloFlow student join QR');
  const effectiveAiPolicy = _smManagedAiBlocked() ? 'off' : studentAiPolicy;
  const aiRoomMonitor = React.useMemo(() => _smNormalizeAiRoomLog(aiRoomLog), [aiRoomLog]);
  const showAiRoomMonitor = !isProjectionMode && (typeof onToggleAiRoomPaused === 'function' || aiRoomMonitor.entries.length > 0);
  const handleExportAiRoomCsv = React.useCallback(() => {
    if (typeof onExportAiRoomLog === 'function') {
      onExportAiRoomLog(aiRoomMonitor.entries);
      return;
    }
    if (!aiRoomMonitor.entries.length || typeof Blob === 'undefined' || typeof URL === 'undefined' || typeof document === 'undefined') return;
    const header = ['timestamp_iso', 'student_codename', 'event_kind', 'safety_category', 'preview'].join(',');
    const rows = aiRoomMonitor.entries.map(e => [
      _smCsvCell(e.timestamp ? new Date(e.timestamp).toISOString() : ''),
      _smCsvCell(e.studentCode),
      _smCsvCell(e.kind),
      _smCsvCell(e.category),
      _smCsvCell(e.preview),
    ].join(','));
    const csv = '\uFEFF' + [header, ...rows].join('\r\n');
    try {
      const safeCode = String(activeSessionCode || 'session').replace(/[^A-Z0-9-]/gi, '');
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'alloflow-ai-room-log-' + (safeCode || 'session') + '.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
      notify(tr('session_modal.ai_room_exported', 'AI room session summary downloaded locally.'), 'success');
    } catch (_) {}
  }, [onExportAiRoomLog, aiRoomMonitor.entries, activeSessionCode, notify, tr]);
  const studentAiLabel = effectiveAiPolicy === 'student-byok'
    ? tr('mailbox.personal_optional', 'Personal AI optional')
    : tr('mailbox.ai_tools_off', 'AI tools off');
  const aiDescription = effectiveAiPolicy === 'student-byok'
    ? tr('session_modal.tab_personal_ai', 'Students may connect their own AI provider for this tab.')
    : tr('session_modal.generation_off', 'AI generation stays off.');
  const dialogRef = React.useRef(null);
  const closeHandlerRef = React.useRef(closeModal);
  closeHandlerRef.current = closeModal;
  const projectionModeRef = React.useRef(isProjectionMode);
  projectionModeRef.current = isProjectionMode;
  React.useEffect(function () {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    _ensureSessionModalA11yCss();
    const previousFocus = document.activeElement;
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = { root: dialog };
    trapStack.push(trap);
    const isolated = [];
    const seenSiblings = new Set();
    let cursor = dialog;
    while (cursor && cursor.parentElement) {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach(function (sibling) {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]'))) return;
        seenSiblings.add(sibling);
        const hadInert = sibling.hasAttribute('inert');
        const prevInert = sibling.inert;
        const ariaHidden = sibling.getAttribute('aria-hidden');
        isolated.push({ sibling, hadInert, prevInert, ariaHidden });
        try { sibling.inert = true; } catch (_) {}
        try { sibling.setAttribute('inert', ''); } catch (_) {}
        try { sibling.setAttribute('aria-hidden', 'true'); } catch (_) {}
      });
      if (parent === document.body) break;
      cursor = parent;
    }
    const scrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
    let scrollLocked = false;
    try {
      scrollLocked = true;
      if (++scrollLock.count === 1) { scrollLock.prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
    } catch (_) {}
    const isTopTrap = function () { return trapStack[trapStack.length - 1] === trap; };
    const getFocusable = function () {
      return Array.from(dialog.querySelectorAll(
        'button:not([disabled]), summary, [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
      )).filter(function (element) {
        if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        let ancestor = element.parentElement;
        while (ancestor && ancestor !== dialog) {
          if (ancestor.matches && ancestor.matches('details:not([open])')) {
            const directSummary = ancestor.querySelector(':scope > summary');
            if (element !== directSummary) return false;
          }
          const ancStyle = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(ancestor) : null;
          if (ancStyle && (ancStyle.display === 'none' || ancStyle.visibility === 'hidden')) return false;
          ancestor = ancestor.parentElement;
        }
        const style = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(element) : null;
        return !style || (style.display !== 'none' && style.visibility !== 'hidden');
      });
    };
    const first = getFocusable()[0];
    (first || dialog).focus();
    const onKeyDown = function (event) {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (!isTopTrap()) return;
      if (!dialog.isConnected) return;
      if (event.key === 'Escape') {
        if (event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.nativeEvent?.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        if (typeof document !== 'undefined' && document.querySelector('[data-allo-reading-settings]')) return;
        const activeEl = document.activeElement;
        try { if (activeEl && activeEl.tagName === 'SELECT' && typeof activeEl.matches === 'function' && activeEl.matches(':open')) return; } catch (_) {}
        const openDetails = (activeEl && typeof activeEl.closest === 'function' && activeEl.closest('details[open]'))
          || (event.target && typeof event.target.closest === 'function' && event.target.closest('details[open]'));
        if (openDetails && dialog.contains(openDetails)) {
          event.preventDefault();
          event.stopPropagation();
          openDetails.open = false;
          const summary = openDetails.querySelector(':scope > summary');
          if (summary && typeof summary.focus === 'function') {
            try { summary.focus(); } catch (_) {}
          }
          return;
        }
        if (projectionModeRef.current) {
          event.preventDefault();
          event.stopPropagation();
          setIsProjectionMode(false);
          try {
            const toggle = dialog.querySelector('[data-session-projection-toggle="true"]');
            if (toggle && typeof toggle.focus === 'function') toggle.focus();
          } catch (_) {}
          return;
        }
        event.preventDefault(); event.stopPropagation(); closeHandlerRef.current && closeHandlerRef.current(); return;
      }
      if (event.key !== 'Tab') return;
      if (event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      const focusable = getFocusable();
      if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
      const firstItem = focusable[0], lastItem = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) { event.preventDefault(); (event.shiftKey ? lastItem : firstItem).focus(); }
      else if (event.shiftKey && document.activeElement === firstItem) { event.preventDefault(); lastItem.focus(); }
      else if (!event.shiftKey && document.activeElement === lastItem) { event.preventDefault(); firstItem.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return function () {
      document.removeEventListener('keydown', onKeyDown);
      try {
        if (scrollLocked) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) document.body.style.overflow = scrollLock.prev;
        }
      } catch (_) {}
      isolated.forEach(function ({ sibling, hadInert, prevInert, ariaHidden }) {
        if (!sibling || !sibling.isConnected) return;
        if (!hadInert) {
          try { sibling.inert = false; } catch (_) {}
          try { sibling.removeAttribute('inert'); } catch (_) {}
        } else {
          /* already inert when this dialog opened: leave it as it is now */
        }
        if (ariaHidden == null) { try { sibling.removeAttribute('aria-hidden'); } catch (_) {} }
        else { try { if (ariaHidden !== 'true') sibling.setAttribute('aria-hidden', ariaHidden); } catch (_) {} }
      });
      // The app shell also wraps this dialog in the host focus trap, and that
      // entry sits above this one on the shared stack. It is this same dialog,
      // not another one, so it must not stop focus going back to the opener.
      let wasTopTrap = true;
      for (let i = trapStack.length - 1; i >= 0 && trapStack[i] !== trap; i--) {
        const other = trapStack[i] && trapStack[i].root;
        if (!other || !(other === dialog || (typeof other.contains === 'function' && (other.contains(dialog) || dialog.contains(other))))) { wasTopTrap = false; break; }
      }
      const trapIndex = trapStack.indexOf(trap);
      if (trapIndex !== -1) trapStack.splice(trapIndex, 1);
      if (wasTopTrap && previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus();
    };
  }, []);

  const liveJoinUrl = React.useMemo(() => {
    if (mailboxJoinUrl) return _smSafeJoinUrl(mailboxJoinUrl);
    if (isLocalOnly || !activeSessionCode || typeof window === 'undefined') return '';
    const params = {
      allo_join: activeSessionCode,
      allo_host: activeSessionAppId || appId,
      allo_ai: effectiveAiPolicy === 'student-byok' ? 'byok' : 'off',
    };
    if (typeof window.__alloBuildShareUrl === 'function') {
      try {
        const built = window.__alloBuildShareUrl(params);
        if (built) return _smSafeJoinUrl(built);
      } catch (_) {}
    }
    try {
      const url = new URL(window.location.href);
      const protocol = String(url.protocol || '').toLowerCase();
      const host = String(url.hostname || '').toLowerCase();
      if (!/^https?:$/.test(protocol)
        || host === 'localhost'
        || host === '127.0.0.1'
        || host.includes('gemini.google')
        || host === 'prismflow-911fe.web.app'
        || host === 'prismflow-911fe.firebaseapp.com') {
        return '';
      }
      url.search = '';
      url.hash = '';
      Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, String(value)));
      return _smSafeJoinUrl(url.toString());
    } catch (_) {
      return '';
    }
  }, [activeSessionAppId, activeSessionCode, appId, isLocalOnly, mailboxJoinUrl, effectiveAiPolicy]);

  // Match both inputs before showing, printing or announcing a QR. A result
  // from an earlier session or language must never be offered for this one.
  const currentQr = !isCanvasManagedBackend && qrResult && qrResult.url === liveJoinUrl && qrResult.label === qrLabel;
  const liveQrSvg = currentQr ? qrResult.svg : '';
  const liveQrError = currentQr && !liveQrSvg;
  const qrStatusText = liveQrSvg ? tr('session_modal.qr_ready', 'QR code ready')
    : liveQrError ? tr('project_settings.ui.qr_unavailable', 'QR unavailable')
    : tr('session_modal.qr_loading', 'Preparing QR code…');

  React.useEffect(() => {
    let cancelled = false;
    if (!liveJoinUrl || isCanvasManagedBackend || typeof window === 'undefined') {
      setQrResult(null);
      return undefined;
    }
    const makeQrSvg = async () => {
      if (typeof window.__alloMakeQrSvg === 'function') {
        return window.__alloMakeQrSvg(liveJoinUrl, qrLabel);
      }
      if (!window.qrcode) throw new Error('QR helper unavailable');
      const qr = window.qrcode(0, 'M');
      qr.addData(liveJoinUrl);
      qr.make();
      return qr.createSvgTag({ cellSize: 5, margin: 20, scalable: true, title: qrLabel });
    };
    makeQrSvg()
      .then(svg => {
        if (cancelled) return;
        setQrResult({ url: liveJoinUrl, label: qrLabel, svg: _smSanitizeQrSvg(svg) });
      })
      .catch(() => { if (!cancelled) setQrResult({ url: liveJoinUrl, label: qrLabel, svg: '' }); });
    return () => { cancelled = true; };
  }, [liveJoinUrl, qrLabel, isCanvasManagedBackend]);

  const testStudentJoin = React.useCallback(() => {
    const safeUrl = _smSafeJoinUrl(liveJoinUrl);
    if (!safeUrl || typeof window === 'undefined') return;
    const preview = window.open(safeUrl, '_blank', 'noopener,noreferrer');
    if (preview) {
      try { preview.opener = null; } catch (_) {}
    } else {
      notify(tr('session.allow_popups_test_link', 'Allow pop-ups to test this student join link.'), 'info');
    }
  }, [notify, liveJoinUrl, tr]);

  const printLiveQr = React.useCallback(() => {
    const safeSvg = _smSanitizeQrSvg(liveQrSvg);
    if (!safeSvg || typeof window === 'undefined' || typeof document === 'undefined') {
      notify(tr('session.wait_qr_load', 'Wait for the QR code to finish loading before printing.'), 'info');
      return;
    }
    const escapeHtml = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const sanitizeSvgGraph = (svg) => _smSanitizeQrSvg(svg);
    const safeCode = String(activeSessionCode || '').replace(/[^A-Z0-9-]/gi, '');
    const lang = String(document.documentElement?.lang || 'en').replace(/[^\w-]/g, '') || 'en';
    const heading = tr('mailbox.print_live', 'AlloFlow live session');
    const joinMode = isMailboxSession ? tr('session_modal.ui.class_mailbox_qr_join', 'Class Mailbox QR join')
      : tr('session_modal.ui.student_qr_join', 'Student QR join');
    const isRtl = document.documentElement?.dir === 'rtl';
    const posterCodeLabel = tr('session_modal.poster_code', 'Fallback class code');
    const posterInviteLabel = tr('session_modal.poster_invite', 'Scan the QR code to join. This invitation works only while the teacher session is active.');
    const docHtml = `<!doctype html><html lang="${escapeHtml(lang)}"${isRtl ? ' dir="rtl"' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none'; connect-src 'none';"><meta name="referrer" content="no-referrer"><title>${escapeHtml(heading)} ${escapeHtml(safeCode)}</title><style>:root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:14mm}body{font-family:Arial,sans-serif;background:#ffffff;color:#0f172a;text-align:center;padding:40px;overflow-wrap:anywhere}h1{font-size:28px;margin:0 0 8px;color:#0f172a}.mode{font-weight:700;color:#0e7490;margin-bottom:24px}.qr{width:min(360px, 93%);aspect-ratio:1;margin:0 auto 24px;background:#ffffff;padding:8px;border-radius:12px}.qr svg{width:100%;height:100%}.code{font:900 54px/1.1 monospace;letter-spacing:.18em;margin:12px 0;color:#0f172a;direction:ltr;unicode-bidi:isolate}.note{font-size:15px;color:#475569;margin-top:18px}@media print{:root{color-scheme:light}body{background:#ffffff!important;color:#0f172a!important;padding:20px}}</style></head><body><main><h1>${escapeHtml(heading)}</h1><div class="mode">${escapeHtml(joinMode)} · ${escapeHtml(studentAiLabel)}</div><div class="qr" role="img" aria-label="${escapeHtml(qrLabel)}">${sanitizeSvgGraph(safeSvg)}</div><div>${escapeHtml(posterCodeLabel)}</div><div class="code" dir="ltr">${escapeHtml(safeCode)}</div><div class="note">${escapeHtml(posterInviteLabel)}</div></main></body></html>`;
    const popup = window.open('', '_blank', 'width=720,height=900');
    if (!popup) {
      try {
        const frame = document.createElement('iframe');
        frame.setAttribute('aria-hidden', 'true');
        frame.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none';
        frame.srcdoc = docHtml;
        document.body.appendChild(frame);
        frame.onload = () => {
          try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch (_) {}
          setTimeout(() => { try { if (frame.parentNode) frame.parentNode.removeChild(frame); } catch (_) {} }, 2000);
        };
      } catch (_) {
        try {
          const url = URL.createObjectURL(new Blob([docHtml], { type: 'text/html;charset=utf-8' }));
          const a = document.createElement('a');
          a.href = url; a.download = 'alloflow-live-qr-' + (safeCode || 'session') + '.html';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
          notify(tr('session_modal.poster_downloaded', 'The pop-up was blocked. The printable QR poster was downloaded as an HTML file.'), 'info');
        } catch (__) {
          notify(tr('session.allow_popups_print_qr', 'Allow pop-ups to print this QR code.'), 'info');
        }
      }
      return;
    }
    try { popup.opener = null; } catch (_) {}
    try {
      popup.document.open();
      popup.document.write(`<!doctype html><html lang="${escapeHtml(lang)}"${isRtl ? ' dir="rtl"' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none'; connect-src 'none';"><meta name="referrer" content="no-referrer"><title>${escapeHtml(heading)} ${escapeHtml(safeCode)}</title><style>:root{color-scheme:light;-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{margin:14mm}body{font-family:Arial,sans-serif;background:#ffffff;color:#0f172a;text-align:center;padding:40px;overflow-wrap:anywhere}h1{font-size:28px;margin:0 0 8px;color:#0f172a}.mode{font-weight:700;color:#0e7490;margin-bottom:24px}.qr{width:min(360px, 93%);aspect-ratio:1;margin:0 auto 24px;background:#ffffff;padding:8px;border-radius:12px}.qr svg{width:100%;height:100%}.code{font:900 54px/1.1 monospace;letter-spacing:.18em;margin:12px 0;color:#0f172a;direction:ltr;unicode-bidi:isolate}.note{font-size:15px;color:#475569;margin-top:18px}@media print{:root{color-scheme:light}body{background:#ffffff!important;color:#0f172a!important;padding:20px}}</style></head><body><main><h1>${escapeHtml(heading)}</h1><div class="mode">${escapeHtml(joinMode)} · ${escapeHtml(studentAiLabel)}</div><div class="qr" role="img" aria-label="${escapeHtml(qrLabel)}">${sanitizeSvgGraph(safeSvg)}</div><div>${escapeHtml(posterCodeLabel)}</div><div class="code" dir="ltr">${escapeHtml(safeCode)}</div><div class="note">${escapeHtml(posterInviteLabel)}</div></main></body></html>`);
      popup.document.close();
    } catch (_) { return; }
    if (printTimerRef.current) clearTimeout(printTimerRef.current);
    printTimerRef.current = setTimeout(() => {
      printTimerRef.current = null;
      try { popup.focus(); popup.print(); } catch (_) {}
    }, 250);
  }, [activeSessionCode, notify, isMailboxSession, liveQrSvg, studentAiLabel, qrLabel, tr]);

  return (
    <div className={`no-print print:hidden fixed inset-0 bg-black/80 z-[260] flex items-center justify-center animate-in fade-in duration-200 motion-reduce:animate-none ${isProjectionMode ? 'p-0' : 'p-4'}`} role="presentation" onClick={handleSetShowSessionModalToFalse}
      onMouseDown={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) { dragFromInsideRef.current = true; return; } dragFromInsideRef.current = (e.target !== e.currentTarget); }}>
      <div ref={dialogRef} tabIndex={-1} className={`allo-docsuite bg-white shadow-2xl text-center w-full overflow-y-auto relative animate-in zoom-in-95 duration-200 motion-reduce:animate-none ${isProjectionMode ? 'h-screen max-w-none rounded-none p-6 sm:p-10' : 'max-h-[90vh] max-w-md rounded-2xl p-5 sm:p-8'}`} onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="alloflow-session-modal-title" aria-describedby="alloflow-session-modal-description" data-session-modal="true">
        {!isLocalOnly && liveJoinUrl && !isCanvasManagedBackend && <button type="button" data-session-projection-toggle="true" aria-pressed={isProjectionMode} onClick={() => setIsProjectionMode(value => !value)} style={{ insetInlineStart: '1rem' }} className="absolute top-4 z-10 min-h-11 flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 shadow-sm hover:border-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 transition-colors motion-reduce:transition-none" aria-label={isProjectionMode ? _alloS2T("session_modal.ui.exit_projection_mode", "Exit projection mode") : _alloS2T("session_modal.ui.open_projection_mode", "Open projection mode")}>
          {isProjectionMode ? <Minimize size={16} aria-hidden="true"/> : <Maximize size={16} aria-hidden="true"/>} <span className="hidden sm:inline">{isProjectionMode ? _alloS2T("session_modal.ui.exit_projection_mode", "Exit projection mode") : _alloS2T("session_modal.ui.open_projection_mode", "Open projection mode")}</span>
        </button>}
        <button type="button" onClick={closeModal} style={{ insetInlineEnd: '1rem' }} className="absolute top-4 min-w-11 min-h-11 p-2 inline-flex items-center justify-center rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors motion-reduce:transition-none" aria-label={tr('common.close', 'Close')}><X size={24} aria-hidden="true"/></button>
        <div className="flex justify-center mb-4">
          <div className="bg-green-100 p-4 rounded-full shadow-inner" aria-hidden="true">
            <Wifi size={48} className="text-green-600 animate-pulse motion-reduce:animate-none" />
          </div>
        </div>
        <h2 id="alloflow-session-modal-title" className="text-2xl font-black text-slate-800 mb-2">{isLocalOnly ? _alloS2T("session_modal.ui.local_preview", "Local preview") : isMailboxSession ? _alloS2T("session_modal.ui.class_mailbox_live_session", "Class Mailbox live session") : tr('session.live_title', 'Live Session')}</h2>
        {isProjectionMode && (
          <div data-session-projection-count="true" role="status" aria-live="polite" aria-atomic="true" className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1.5 text-sm font-black text-emerald-900">
            <Users size={16} aria-hidden="true" />
            <span>{connectedStudentCount === 1 ? tr('session.projection_one_joined', '1 student joined') : tr('session.projection_many_joined', '{count} students joined', { count: formatCount(connectedStudentCount) })}</span>
          </div>
        )}
        <p id="alloflow-session-modal-description" className="text-slate-600 mb-6 font-medium">{isLocalOnly ? _alloS2T("session_modal.ui.firebase_did_not_create_a_shareable", "Firebase did not create a shareable session. This preview stays on the teacher device.") : isMailboxSession ? _alloS2T("session_modal.ui.students_join_through_your_class_mailbox", "Students join through your Class Mailbox without accounts.") : sharedCanvas ? tr('session.guide.canvas_materials', "Use only public lesson materials here. Leave out names and student records.") : tr('session.live_instruction', 'Share this code with students to join.')}</p>
        {sharedCanvas && (
          <div id="session-canvas-sharing-live" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-start text-sm leading-relaxed text-amber-950">
            <p>{tr('session.guide.canvas_public', "Anyone with the public link to this multi-user Canvas app can view or change its shared data. Your district does not manage this Canvas database.")}</p>
            <p className="mt-1">{tr('session.guide.canvas_options', "For student work, choose Offline Packets or a district-managed Apps Script Mailbox or Domain Portal.")}</p>
            <a className="font-bold underline" href="https://support.google.com/gemini/answer/16419134" target="_blank" rel="noopener noreferrer">{tr('session.guide.canvas_help', "Google’s Canvas sharing guidance")}</a>
          </div>
        )}
        <button
          type="button"
          data-session-copy="code"
          aria-describedby={sharedCanvas ? 'session-canvas-sharing-live' : undefined}
          aria-label={`${activeSessionCode}. ${tr('session.click_to_copy', 'Click to Copy')}`}
          className={`w-full bg-indigo-50 border-4 border-indigo-100 rounded-2xl cursor-pointer hover:bg-indigo-100 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 transition-colors motion-reduce:transition-none group relative ${isProjectionMode ? 'mx-auto max-w-4xl p-4 mb-4' : 'p-4 sm:p-6 mb-6'}`}
          onClick={() => handleCopyValue('code', activeSessionCode)}
          title={tr('common.click_to_copy', 'Click to copy')}
        >
          <div dir="ltr" className={`font-black text-indigo-600 tracking-[0.16em] sm:tracking-widest font-mono ${isProjectionMode ? 'text-6xl sm:text-8xl' : 'text-5xl sm:text-7xl'}`}>
            {activeSessionCode}
          </div>
          <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 text-xs font-bold uppercase tracking-widest transition-opacity motion-reduce:transition-none flex items-center gap-1 ${copiedTarget === 'code' ? 'opacity-100 text-emerald-800' : 'opacity-0 text-indigo-600 group-hover:opacity-100 group-focus-within:opacity-100'}`}>
            {copiedTarget === 'code' ? (<>✓ {tr('common.copied', 'Copied!')}</>) : (<><Copy size={10} aria-hidden="true"/> {tr('session.click_to_copy', 'Click to copy')}</>)}
          </div>
        </button>
        {liveJoinUrl && !isCanvasManagedBackend && (
          <div className={`bg-cyan-50 rounded-xl border border-cyan-200 text-start ${isProjectionMode ? 'mx-auto max-w-5xl p-5 mb-3' : 'p-4 mb-6'}`}>
            <p className="text-xs text-cyan-700 font-bold uppercase tracking-wider mb-2 text-center">{isMailboxSession ? _alloS2T("session_modal.ui.class_mailbox_qr_join", "Class Mailbox QR join") : _alloS2T("session_modal.ui.student_qr_join", "Student QR join")}</p>
            <div className="flex justify-center mb-3">
              <div data-allo-qr-preserve="true" className={`bg-white border border-cyan-200 rounded-lg p-2 flex items-center justify-center shadow-sm ${isProjectionMode ? 'w-[min(52vh,72vw)] h-[min(52vh,72vw)]' : 'w-40 h-40'}`}>
                {liveQrSvg
                  ? <div className="w-full h-full [&_svg]:w-full [&_svg]:h-full" role="img" aria-label={qrLabel} dangerouslySetInnerHTML={{ __html: liveQrSvg }} />
                  : <span className="text-xs font-bold text-cyan-700 text-center">{liveQrError ? _alloS2T("session_modal.ui.copy_link_below", "Copy link below") : qrStatusText}</span>}
              </div>
            </div>
            <ul className="mb-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3" aria-label={_alloS2T("session_modal.ui.live_session_readiness", "Live session readiness")}>
              <li className="flex items-center justify-center gap-1.5 rounded-lg bg-white px-2 py-2 font-bold text-emerald-800"><CheckCircle2 size={14} aria-hidden="true"/> {_alloS2T("session_modal.ui.session_active", "Session active")}</li>
              <li className="flex items-center justify-center gap-1.5 rounded-lg bg-white px-2 py-2 font-bold text-emerald-800"><CheckCircle2 size={14} aria-hidden="true"/> {_alloS2T("session_modal.ui.student_link_ready", "Student link ready")}</li>
              <li className="flex items-center justify-center gap-1.5 rounded-lg bg-white px-2 py-2 font-bold text-emerald-800">{liveQrSvg && <CheckCircle2 size={14} aria-hidden="true"/>} <span role="status" aria-live="polite" aria-atomic="true">{qrStatusText}</span></li>
            </ul>
            <button type="button"
              data-session-copy="join"
              onClick={() => handleCopyValue('join', liveJoinUrl)}
              className={`w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold rounded-lg p-2 transition-all motion-reduce:transition-none break-all focus-visible:ring-2 focus-visible:ring-cyan-600 border ${copiedTarget === 'join' ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'text-cyan-800 hover:text-cyan-900 bg-white border-cyan-300 hover:border-cyan-400'}`}
            >
              {copiedTarget === 'join' ? (<>✓ {tr('session.join_link_copied', 'Student join link copied')}</>) : (<>{tr('mailbox.copy_link', 'Copy link')} <Copy size={12} aria-hidden="true"/></>)}
            </button>
            <input dir="ltr" aria-label={_alloS2T("session_modal.ui.selectable_student_join_link", "Selectable student join link")} readOnly value={liveJoinUrl} onFocus={event => event.target.select()} className="mt-2 min-h-11 w-full rounded-lg border border-cyan-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-cyan-500" />
            <div className={`mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 ${isProjectionMode ? 'hidden' : ''}`}>
              <button type="button" onClick={testStudentJoin} className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-2 text-xs font-bold text-emerald-900 hover:border-emerald-500">
                {tr('share_collect.test_as_student', 'Test as student')} <ExternalLink size={12} aria-hidden="true"/>
              </button>
              <button type="button" onClick={printLiveQr} disabled={!liveQrSvg} className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs font-bold text-slate-800 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-50">
                {tr('share_collect.print_qr', 'Print QR')} <Printer size={12} aria-hidden="true"/>
              </button>
            </div>
            <p className="text-xs text-cyan-800 mt-2 text-center">
              {!isProjectionMode && <span role="status" aria-live="polite" aria-atomic="true">
                {connectedStudentCount > 0 ? tr('live_dock.session_count', 'Students in session: {count}', { count: formatCount(connectedStudentCount) }) + ' ' : ''}
              </span>}
              {liveQrSvg ? (isMailboxSession
                ? tr('session_modal.ui.ready_to_scan_this_qr_uses', 'Ready to scan. This QR uses the mailbox session secret, requires no Firebase sign-in, and expires when the teacher ends the session. {v1}.', { v1: studentAiLabel })
                : tr('session_modal.ui.ready_to_scan_the_link_stops', 'Ready to scan. {v1} The link stops working when the session ends.', { v1: aiDescription }))
                : studentAiLabel}
            </p>
          </div>
        )}
        {!liveJoinUrl && !isCanvasManagedBackend && (
          <div className="mb-6 bg-amber-50 p-3 rounded-xl border border-amber-200 text-start">
            <p className="text-xs text-amber-800 font-bold uppercase tracking-wider mb-1 text-center">{isLocalOnly ? _alloS2T("session_modal.ui.local_preview_only", "Local preview only") : _alloS2T("session_modal.ui.student_qr_unavailable", "Student QR unavailable")}</p>
            <p className="text-xs text-amber-900 text-center">{isLocalOnly ? _alloS2T("session_modal.ui.this_code_was_not_saved_to", "This code was not saved to Firebase, so students cannot join it. Reload, start a new live session, and share only when a QR appears.") : _alloS2T("session_modal.ui.this_host_is_not_configured_as", "This host is not configured as a student join path. Use the class code, local network link, or a student app URL.")}</p>
          </div>
        )}
        {isCanvasManagedBackend && (
          <div className="mb-6 bg-amber-50 p-3 rounded-xl border border-amber-200 text-start">
            <p className="text-xs text-amber-800 font-bold uppercase tracking-wider mb-1 text-center">{_alloS2T("session_modal.ui.scanned_qr_will_not_work_from", "Scanned QR will not work from this backend")}</p>
            <p className="text-xs text-amber-900">{tr('session.guide.canvas', 'Students open AlloFlow in Gemini Canvas using the 5-letter class code. For phones outside Canvas, use Live Class Share or Class Mailbox.')}</p>
            <ul className="mt-2 space-y-1.5 text-xs text-amber-900">
              <li><b>{tr('session.guide.google_title', 'Class Mailbox on school Wi-Fi')}</b>{' — '}{withMethod(
                tr('session_modal.use_mailbox', 'End this session and start a {method}. Students can scan and join without an account.'),
                tr('session_modal.ui.class_mailbox_qr_session', 'Class Mailbox QR session'))}</li>
              <li><b>{tr('session.guide.direct_badge', 'Direct · P2P')}</b>{' — '}{withMethod(
                tr('session_modal.use_direct', 'End this session and open {method} to share pages by QR code, use timers and run quick checks without extra setup.'),
                tr('live_share.title', 'Live Class Share (Direct P2P)'))}</li>
              <li><b>{_alloS2T("session_modal.ui.students_who_have_gemini_access", "Students who have Gemini access:")}</b> {_alloS2T("session_modal.ui.share_your_canvas_link_as_usual", "For an approved demo, share the Canvas link and the class code. Keep student information out of the session.")}</li>
            </ul>
            <details data-session-connection-help="true" className="mt-2 text-xs text-amber-900">
              <summary className="min-h-11 inline-flex items-center py-1 rounded cursor-pointer font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600">{tr('session.guide.test_title', 'QR or link opens, but no one joins')}</summary>
              <p className="mt-1">{tr('session.guide.test', 'In Live Class Share, run Test my connection and try one student device on student Wi-Fi. Switching from QR to link alone will not fix a blocked network. Start a mailbox session and share its new invitation.')}</p>
              <p className="mt-1">{tr('session.guide.mailbox', 'For Wi-Fi that blocks direct connections. Requires an approved Google Apps Script deployment. Students join by QR or link without a Google sign-in.')}</p>
            </details>
            {liveJoinUrl && (
              <details data-standard-join-troubleshooting="true" className="mt-2">
                <summary className="min-h-11 inline-flex items-center py-1 rounded cursor-pointer text-xs font-bold text-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600">{_alloS2T("session_modal.ui.show_the_standard_join_link_anyway", "Show the standard join link anyway (for troubleshooting)")}</summary>
                <input dir="ltr" aria-label={_alloS2T("session_modal.ui.selectable_standard_join_link", "Selectable standard join link")} readOnly value={liveJoinUrl} onFocus={event => event.target.select()} className="mt-2 min-h-11 w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-amber-500" />
                <p className="mt-1 text-xs text-amber-800">{_alloS2T("session_modal.ui.expect_a_permission_error_on_the", "Expect a permission error on the student device. If it joins successfully, the managed rules have changed — worth reporting.")}</p>
              </details>
            )}
          </div>
        )}
        {!isProjectionMode && lanJoinUrl && (
          <div className="mb-6 bg-emerald-50 p-3 rounded-xl border border-emerald-200">
            <p className="text-xs text-emerald-700 font-bold uppercase tracking-wider mb-1">{_alloS2T("session_modal.ui.local_network_join_link", "Local network join link")}</p>
            <button type="button"
              data-session-copy="lan"
              aria-label={`${tr('common.copy', 'Copy')} ${lanJoinUrl}`}
              onClick={() => handleCopyValue('lan', lanJoinUrl)}
              className="w-full min-h-11 flex items-center justify-center gap-2 text-xs font-mono font-bold text-emerald-800 hover:text-emerald-900 bg-white border border-emerald-300 hover:border-emerald-400 rounded-lg p-2 transition-all motion-reduce:transition-none break-all focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              {lanJoinUrl} {copiedTarget === 'lan' ? <span className="font-sans text-emerald-900">✓ {tr('common.copied', 'Copied')}</span> : <Copy size={12} aria-hidden="true"/>}
            </button>
          </div>
        )}
        {!isProjectionMode && !isMailboxSession && (
          <div className="mb-6 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <p className="text-xs text-slate-600 font-bold uppercase tracking-wider mb-1">{tr('session.host_id_share', 'Host ID')}</p>
            <button type="button"
              data-session-copy="host"
              aria-label={`${tr('common.copy', 'Copy')} ${appId}`}
              onClick={() => handleCopyValue('host', appId)}
              className="w-full min-h-11 flex items-center justify-center gap-2 text-xs font-mono font-bold text-slate-600 hover:text-indigo-600 bg-white border border-slate-400 hover:border-indigo-200 rounded-lg p-2 transition-all motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              {appId} {copiedTarget === 'host' ? <span className="font-sans text-emerald-800">✓ {tr('common.copied', 'Copied')}</span> : <Copy size={12} aria-hidden="true"/>}
            </button>
          </div>
        )}
        {!isProjectionMode && typeof onOpenLiveDock === 'function' && (
          <div className="mb-4 text-center animate-in slide-in-from-bottom-2 motion-reduce:animate-none">
            <button type="button"
              data-session-open-live-dock="true"
              onClick={() => onOpenLiveDock()}
              className="w-full min-h-11 bg-indigo-900 hover:bg-indigo-950 text-white px-6 py-3.5 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-3 focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <span aria-hidden="true">🎛️</span>
              <span className="flex-1 text-start">{tr('live_dock.title', 'Live Dashboard')}</span>
              <ChevronRight size={18} className="opacity-70" aria-hidden="true"/>
            </button>
          </div>
        )}
        {!isProjectionMode && sessionData && (
          <div className="mb-6 text-center animate-in slide-in-from-bottom-2 motion-reduce:animate-none">
            <button type="button"
              onClick={() => { if (typeof handleSetShowGroupModalToTrue === 'function') handleSetShowGroupModalToTrue(); }}
              className="w-full min-h-11 bg-gradient-to-r from-violet-700 to-purple-700 hover:from-violet-800 hover:to-purple-700 text-white px-6 py-4 rounded-xl font-bold text-sm transition-all motion-reduce:transition-none shadow-lg shadow-purple-200 flex items-center justify-center gap-3 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
            >
              <Users size={20} aria-hidden="true" />
              <div className="text-start">
                <span className="block">{tr('groups.manage_button', 'Manage Groups')}</span>
                <span className="block text-xs font-normal opacity-80">{tr('groups.manage_button_desc', 'Organize students into learning groups')}</span>
              </div>
              <ChevronRight size={18} className="opacity-60" aria-hidden="true"/>
            </button>
          </div>
        )}
        {!isProjectionMode && sessionData && (
          <div className="mb-6 flex justify-center">
            <button type="button"
              role="switch"
              aria-checked={sessionData.mode === 'sync'}
              onClick={() => { if (typeof toggleSessionMode === 'function') toggleSessionMode(); }}
              className={`min-h-11 flex items-center gap-3 px-4 py-2 rounded-full border-2 transition-all motion-reduce:transition-none w-full justify-center focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${sessionData.mode === 'sync' ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'}`}
            >
              <div dir="ltr" aria-hidden="true" className={`w-10 h-5 rounded-full relative transition-colors ${sessionData.mode === 'sync' ? 'bg-indigo-500' : 'bg-slate-300'}`}>
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm transition-all duration-300 motion-reduce:transition-none ${sessionData.mode === 'sync' ? 'left-6' : 'left-1'}`}></div>
              </div>
              <div className="text-start">
                <span className="block text-xs font-bold uppercase tracking-wider">{sessionData.mode === 'sync' ? tr('session.teacher_paced', 'Teacher-paced') : tr('session.student_paced', 'Student-paced')}</span>
                <span className="block text-xs opacity-70 font-normal">
                  {sessionData.mode === 'sync' ? tr('session.teacher_paced_desc', 'Students follow your screen') : tr('session.student_paced_desc', 'Students move at their own pace')}
                </span>
              </div>
            </button>
          </div>
        )}
        {showAiRoomMonitor && (
          <details data-session-ai-room-monitor="true" open={aiRoomMonitor.safetyFlags.length > 0 || undefined} className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-3 text-start">
            <summary className="cursor-pointer min-h-11 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-800">
              <span>{tr('session_modal.ai_room_title', 'Student AI Room Monitor')}</span>
              <span className="flex items-center gap-1.5 normal-case tracking-normal">
                {aiRoomMonitor.safetyFlags.length > 0 && (
                  <span data-session-ai-room-flag-count="true" className="rounded-full bg-rose-700 px-2 py-0.5 text-xs font-bold text-white">
                    {aiRoomMonitor.safetyFlags.length} {tr('session_modal.ai_room_alerts', 'alert(s)')}
                  </span>
                )}
                {aiRoomPaused && (
                  <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-bold text-amber-950">
                    {tr('session_modal.ai_room_paused_pill', 'AI paused')}
                  </span>
                )}
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-bold text-slate-800">
                  {formatCount(aiRoomMonitor.entries.length)} {tr('session_modal.ai_room_turns', 'events')}
                </span>
              </span>
            </summary>
            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {typeof onToggleAiRoomPaused === 'function' && (
                  <button
                    type="button"
                    data-session-ai-room-pause="true"
                    aria-pressed={!!aiRoomPaused}
                    onClick={() => onToggleAiRoomPaused()}
                    className={`min-h-11 flex-1 rounded-lg border px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${aiRoomPaused ? 'border-emerald-400 bg-emerald-50 text-emerald-950 hover:bg-emerald-100' : 'border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100'}`}
                  >
                    {aiRoomPaused ? tr('session_modal.ai_room_resume', 'Resume Student AI') : tr('session_modal.ai_room_pause', 'Pause Student AI')}
                  </button>
                )}
                <button
                  type="button"
                  data-session-ai-room-export="true"
                  disabled={aiRoomMonitor.entries.length === 0}
                  onClick={handleExportAiRoomCsv}
                  className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:border-indigo-400 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  {tr('session_modal.ai_room_export', 'Export summary CSV')}
                </button>
              </div>
              {aiRoomMonitor.safetyFlags.length > 0 && (
                <div role="alert" data-session-ai-room-flags="true" className="rounded-lg border-2 border-rose-500 bg-rose-50 p-2.5 space-y-1.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-rose-900">
                    {tr('session_modal.ai_room_safety_heading', 'Pinned safety flags')}
                  </p>
                  {aiRoomMonitor.safetyFlags.map(flag => (
                    <div key={flag.id} className="rounded border border-rose-200 bg-white px-2 py-1.5 text-xs text-rose-950">
                      <span className="font-bold">{flag.studentCode}</span>
                      {flag.category ? <span className="ms-1.5 rounded bg-rose-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-rose-900">{flag.category}</span> : null}
                      <p className="mt-0.5 text-slate-800">{flag.preview}</p>
                    </div>
                  ))}
                </div>
              )}
              {aiRoomMonitor.students.length === 0 ? (
                <p className="text-xs text-slate-600">
                  {tr('session_modal.ai_room_empty', 'No student AI turns logged in this live session yet.')}
                </p>
              ) : (
                <div className="space-y-1.5 max-h-52 overflow-y-auto">
                  {aiRoomMonitor.students.map(([codename, items]) => (
                    <details key={codename} data-session-ai-room-student={codename} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
                      <summary className="cursor-pointer min-h-11 flex items-center justify-between gap-2 text-xs font-bold text-slate-800">
                        <span>{codename}</span>
                        <span className="text-slate-600 font-semibold">{formatCount(items.length)}</span>
                      </summary>
                      <ul className="mt-1.5 space-y-1 border-t border-slate-100 pt-1.5 text-xs">
                        {items.map(entry => (
                          <li key={entry.id} className={`rounded px-2 py-1 ${entry.kind === 'safety-flag' ? 'bg-rose-50 text-rose-950 font-semibold' : entry.kind === 'tutor-turn' ? 'bg-teal-50 text-teal-950' : 'bg-slate-50 text-slate-800'}`}>
                            <span className="font-bold">{entry.kind === 'safety-flag' ? 'Safety flag' : entry.kind === 'tutor-turn' ? 'Tutor' : 'Student'}: </span>
                            <span>{entry.preview}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ))}
                </div>
              )}
              <p className="text-[11px] text-slate-600">
                {tr('session_modal.ai_room_privacy', 'Session-only in-memory log (pseudonyms only). Automatically cleared when the live session ends — never sent to AlloFlow servers.')}
              </p>
            </div>
          </details>
        )}
        <div className={`flex flex-col sm:flex-row gap-3 justify-center ${isProjectionMode ? 'hidden' : ''}`}>
          <button type="button"
            onClick={closeModal}
            className="min-h-11 w-full sm:w-auto px-8 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-full transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            {tr('session.action_close', 'Close')}
          </button>
          <button type="button"
            onClick={() => {
              if (typeof onRequestEndSession === 'function') onRequestEndSession();
              else if (typeof setConfirmDialog === 'function') setConfirmDialog({ message: tr('session.end_confirm', 'Are you sure you want to end this session?'), onConfirm: () => { if (typeof setActiveSessionCode === 'function') setActiveSessionCode(null); if (typeof setSessionData === 'function') setSessionData(null); if (typeof setShowSessionModal === 'function') setShowSessionModal(false); } });
            }}
            className="min-h-11 w-full sm:w-auto px-8 py-3 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold rounded-full transition-colors motion-reduce:transition-none flex items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <XCircle size={18} aria-hidden="true"/> {tr('session.action_end', 'End Session')}
          </button>
        </div>
      </div>
    </div>
  );
}
