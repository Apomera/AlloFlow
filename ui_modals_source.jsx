function _ensureUiModalsA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-ui-modals-a11y-css')) return;
  var st = document.createElement('style');
  st.id = 'allo-ui-modals-a11y-css';
  st.textContent = "[data-ui-modals-surface] :where(button,summary,input,select,textarea,a,[role=\"button\"],[role=\"tab\"]){touch-action:manipulation}[data-um-end=\"4\"]{inset-inline-end:1rem}:is(.theme-dark,[data-reading-theme=\"dark\"]) [data-ui-modals-surface] :focus-visible{outline:2px solid #818cf8 !important;outline-offset:2px !important}:is(.theme-dark,[data-reading-theme=\"dark\"]) [data-ui-modals-surface] button:is(:disabled,[aria-disabled=\"true\"]){background-color:#1e293b !important;color:#cbd5e1 !important;border:2px dashed #64748b !important;opacity:1 !important;cursor:not-allowed !important;box-shadow:none !important}:is(.theme-dark,[data-reading-theme=\"dark\"]) [data-ui-modals-surface] button:is(:disabled,[aria-disabled=\"true\"]) *{color:#cbd5e1 !important}:is(.theme-dark,[data-reading-theme=\"dark\"]) [data-ui-modals-surface] :where(input,select,textarea):disabled{background-color:#1e293b !important;color:#cbd5e1 !important;border-color:#64748b !important;opacity:1 !important}:is(.theme-dark,[data-reading-theme=\"dark\"]) [data-ui-modals-surface] :where(input,textarea)::placeholder{color:#94a3b8 !important}:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-ui-modals-surface] :focus-visible{outline:3px solid #ffff00 !important;outline-offset:2px !important}:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-ui-modals-surface] button:is(:disabled,[aria-disabled=\"true\"]),:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-ui-modals-surface] button:is(:disabled,[aria-disabled=\"true\"]):hover{background-color:#000000 !important;background-image:none !important;color:#e2e8f0 !important;border:2px dashed #94a3b8 !important;opacity:1 !important;cursor:not-allowed !important;box-shadow:none !important}:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-ui-modals-surface] button:is(:disabled,[aria-disabled=\"true\"]) *,:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-ui-modals-surface] button:is(:disabled,[aria-disabled=\"true\"]):hover *{color:#e2e8f0 !important}:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-ui-modals-surface] button:hover:not(:disabled):not([aria-disabled=\"true\"]){background-color:#00ff00 !important;background-image:none !important;color:#000000 !important}:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-ui-modals-surface] button:hover:not(:disabled):not([aria-disabled=\"true\"]) *{color:#000000 !important}:is(.theme-contrast,[data-reading-theme=\"highContrast\"]) [data-ui-modals-surface] :where(input,textarea)::placeholder{color:#cbd5e1 !important}@media print{[data-allo-ui-modal],[data-ui-modals-surface]{display:none !important}}";
  document.head.appendChild(st);
}
try { _ensureUiModalsA11yCss(); } catch (_) {}
// ui_modals_source.jsx — StudentQuizOverlay, TeacherGate, RoleSelectionModal, StudentEntryModal, StudentWelcomeModal
// Extracted from AlloFlowANTI.txt for CDN modularization

var useState = React.useState; var useEffect = React.useEffect; var useRef = React.useRef;
var useContext = React.useContext; var useMemo = React.useMemo; var useCallback = React.useCallback;
var _fallbackLangCtx = React.createContext({ t: function(k) { return k; } });
var _useLang = function() {
  var ctx = (typeof window !== 'undefined' && window.AlloLanguageContext) || _fallbackLangCtx;
  var val = useContext(ctx);
  return val && typeof val.t === 'function' ? val : { t: function(k) { return k; } };
};
var useFocusTrap = function(ref, active, onClose) {
  var fn = typeof window !== 'undefined' && window.__alloHooks && typeof window.__alloHooks.useFocusTrap === 'function'
    ? window.__alloHooks.useFocusTrap : null;
  if (fn) return fn(ref, active, typeof onClose === 'function' ? onClose : undefined);
};
var UiLanguageSelector = function(props) {
  var Comp = typeof window !== 'undefined' && typeof window.UiLanguageSelector === 'function'
    ? window.UiLanguageSelector : null;
  return Comp ? React.createElement(Comp, props) : null;
};
var _getAppConfig = function() { return (typeof window !== 'undefined' && window.APP_CONFIG) || {}; };
var warnLog = function() {
  if (typeof window !== 'undefined' && typeof window.warnLog === 'function') {
    return window.warnLog.apply(window, arguments);
  }
  console.warn.apply(console, arguments);
};
var _getFbDoc = function() { return (typeof window !== 'undefined' && typeof window._fbDoc === 'function') ? window._fbDoc : function() { return null; }; };
var _getFbUpdateDoc = function() { return (typeof window !== 'undefined' && typeof window._fbUpdateDoc === 'function') ? window._fbUpdateDoc : function() { return Promise.resolve(); }; };
var _getFbDb = function() { return (typeof window !== 'undefined' && window._fbDb) ? window._fbDb : null; };

var _UIM_BLOCKED_KEYS = { __proto__: true, constructor: true, prototype: true };
var _uimHasOwn = function(obj, key) {
  if (!obj || typeof obj !== 'object') return false;
  var k = String(key);
  if (k === '__proto__' || k === 'constructor' || k === 'prototype') return false;
  return Object.prototype.hasOwnProperty.call(obj, k);
};
var _uimSafeUid = function(raw) {
  var uid = String(raw == null ? '' : raw).trim();
  return /^[A-Za-z0-9_-]{1,128}$/.test(uid) ? uid : '';
};
var _uimSafeImageUrl = function(raw) {
  if (typeof raw !== 'string') return null;
  var trimmed = raw.trim();
  if (!trimmed || /[\u0000-\u001f\u007f]/.test(trimmed)) return null;
  if (/^data:image\/(?:png|jpe?g|gif|webp|avif);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) {
    return trimmed;
  }
  try {
    var parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return null;
    return parsed.href;
  } catch (_) {
    return null;
  }
};
var _UIM_CRISIS_RE = /\b(kill\s+my\s*self|suicid(?:e|al)|end\s+my\s+life|want\s+to\s+die|don['’]?t\s+want\s+to\s+live|hurt\s+my\s*self|cut(?:ting)?\s+my\s*self|self[- ]?harm|overdose|jump\s+off\s+a\s+bridge)\b/i;
var _UIM_CRISIS_MSG = 'If you or someone you know is struggling or in crisis, please reach out for free, confidential support right away: call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency. Please also tell a trusted teacher, counselor, or family member.';
var _uimScreenCrisis = function(value) {
  var text = String(value == null ? '' : value).trim();
  if (!text) return { blocked: false, message: '' };
  try {
    var checker = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.SafetyContentChecker;
    if (checker) {
      var fn = typeof checker.checkContent === 'function' ? checker.checkContent
        : typeof checker.checkText === 'function' ? checker.checkText
        : typeof checker.screenText === 'function' ? checker.screenText : null;
      if (fn) {
        var res = fn(text);
        if (res && (res.isCrisis || res.blocked || res.flagged || res.level === 'critical' || res.severity === 'critical' || res.category === 'self_harm')) {
          return { blocked: true, message: (typeof res.message === 'string' && res.message.includes('988')) ? res.message : _UIM_CRISIS_MSG };
        }
      }
    }
  } catch (_) {}
  if (_UIM_CRISIS_RE.test(text)) {
    return { blocked: true, message: _UIM_CRISIS_MSG };
  }
  return { blocked: false, message: '' };
};
var _uimRenderSafeExplanation = function(text) {
  var lines = String(text == null ? '' : text).split('\n');
  return lines.map(function(line, lineIdx) {
    var segments = line.split(/(\*\*.*?\*\*)/g);
    return (
      <React.Fragment key={lineIdx}>
        {lineIdx > 0 && <br />}
        {segments.map(function(seg, segIdx) {
          if (seg.length >= 4 && seg.startsWith('**') && seg.endsWith('**')) {
            return <strong key={segIdx}>{seg.slice(2, -2)}</strong>;
          }
          return <React.Fragment key={segIdx}>{seg}</React.Fragment>;
        })}
      </React.Fragment>
    );
  });
};
var UI_MODAL_A11Y_STYLES = `
  [data-allo-ui-modal] button,
  [data-allo-ui-modal] a,
  [data-allo-ui-modal] input,
  [data-allo-ui-modal] select,
  [data-allo-ui-modal] textarea,
  [data-allo-ui-modal] [role="button"] {
    touch-action: manipulation;
  }
  [data-allo-ui-modal]:is(button, input, select, textarea, [href], [tabindex]:not([tabindex="-1"])):focus-visible,
  [data-allo-ui-modal] :is(button, input, select, textarea, [href], [tabindex]:not([tabindex="-1"])):focus-visible {
    outline: 3px solid #0f172a !important;
    outline-offset: 3px !important;
    box-shadow: 0 0 0 6px #ffffff !important;
  }
  @media (forced-colors: active) {
    [data-allo-ui-modal]:is(button, input, select, textarea, [href], [tabindex]:not([tabindex="-1"])):focus-visible,
    [data-allo-ui-modal] :is(button, input, select, textarea, [href], [tabindex]:not([tabindex="-1"])):focus-visible {
      outline: 3px solid Highlight !important;
      box-shadow: none !important;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [data-allo-ui-modal], [data-allo-ui-modal] * {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
  @media print {
    [data-allo-ui-modal] {
      display: none !important;
    }
  }
  [data-allo-ui-modal="role-selection"] {
    background: radial-gradient(circle at 15% 5%, rgba(79,70,229,.28), transparent 34%), radial-gradient(circle at 90% 15%, rgba(14,165,233,.18), transparent 32%), rgba(8,13,29,.94) !important;
  }
  [data-allo-ui-modal="role-selection"] > .min-h-full > div {
    background: linear-gradient(145deg, rgba(255,255,255,.99), rgba(248,250,252,.97)) !important;
    background-color: #ffffff !important;
    border: 1px solid rgba(199,210,254,.8) !important;
    border-radius: 24px !important;
    box-shadow: 0 32px 90px rgba(2,6,23,.42), inset 0 1px 0 #fff !important;
  }
  [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"] {
    border-width: 1px !important;
    border-color: #e2e8f0 !important;
    border-radius: 18px !important;
    background: linear-gradient(180deg, #fff, #f8fafc) !important;
    background-color: #ffffff !important;
    box-shadow: 0 10px 24px rgba(15,23,42,.07), inset 0 1px 0 #fff;
    transform: none !important;
  }
  [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"]:hover {
    border-color: #a5b4fc !important;
    background: #fff !important;
    box-shadow: 0 16px 34px rgba(79,70,229,.12), 0 0 0 1px rgba(99,102,241,.08);
    transform: translateY(-3px) !important;
  }
  [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"] > div {
    border-radius: 14px !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.7);
  }
  .theme-dark [data-allo-ui-modal="role-selection"] > .min-h-full > div,
  html.dark [data-allo-ui-modal="role-selection"] > .min-h-full > div,
  [data-reading-theme="dark"] [data-allo-ui-modal="role-selection"] > .min-h-full > div {
    background: linear-gradient(145deg, #0f172a, #1e293b) !important;
    background-color: #0f172a !important;
    border: 1px solid #475569 !important;
    color: #f8fafc !important;
    box-shadow: 0 32px 90px rgba(0,0,0,.65) !important;
  }
  .theme-dark [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"],
  html.dark [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"],
  [data-reading-theme="dark"] [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"] {
    border-color: #475569 !important;
    background: linear-gradient(180deg, #1e293b, #0f172a) !important;
    background-color: #1e293b !important;
    color: #f8fafc !important;
    box-shadow: 0 10px 24px rgba(0,0,0,.35);
  }
  .theme-dark [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"]:hover,
  html.dark [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"]:hover,
  [data-reading-theme="dark"] [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"]:hover {
    border-color: #818cf8 !important;
    background: #1e293b !important;
  }
  .theme-contrast [data-allo-ui-modal="role-selection"] > .min-h-full > div,
  [data-reading-theme="highContrast"] [data-allo-ui-modal="role-selection"] > .min-h-full > div {
    background: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffffff !important;
    box-shadow: none !important;
  }
  .theme-contrast [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"],
  [data-reading-theme="highContrast"] [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"] {
    border: 2px solid #ffff00 !important;
    background: #000000 !important;
    color: #ffffff !important;
    box-shadow: none !important;
  }
  .theme-contrast [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"]:hover,
  [data-reading-theme="highContrast"] [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"]:hover {
    background: #1a1a00 !important;
    border-color: #ffffff !important;
  }
  @media screen {
    /* Universal Reading Themes (warm, sepia, blue, green, rose, dyslexia, dim) across all ui_modals dialogs */
    [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-allo-ui-modal] :where([class*="bg-white"],[class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-blue-50"],[class*="bg-emerald-50"],[class*="bg-amber-50"],[class*="bg-violet-50"],[class*="bg-purple-50"],[class*="bg-cyan-50"],[class*="bg-rose-50"]) {
      background-color: var(--allo-rt-surface, #faf3e0) !important;
      background-image: none !important;
      color: var(--allo-rt-fg, #1f2937) !important;
      border-color: var(--allo-rt-border, #d6cbb3) !important;
    }
    [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-allo-ui-modal="role-selection"] > .min-h-full > div {
      background: var(--allo-rt-surface, #faf3e0) !important;
      border-color: var(--allo-rt-border, #d6cbb3) !important;
      color: var(--allo-rt-fg, #1f2937) !important;
    }
    [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"] {
      background: var(--allo-rt-surface-raised, #f4ead1) !important;
      border-color: var(--allo-rt-border, #d6cbb3) !important;
      color: var(--allo-rt-fg, #1f2937) !important;
    }
    [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-allo-ui-modal] :where([class*="text-slate-"],[class*="text-gray-"],[class*="text-indigo-"],[class*="text-violet-"],[class*="text-purple-"],[class*="text-blue-"],[class*="text-emerald-"],[class*="text-amber-"],[class*="text-rose-"]):not(.text-white):not(.text-slate-100):not(.text-slate-200) {
      color: var(--allo-rt-fg, #1f2937) !important;
    }
    [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-allo-ui-modal] :where(input,select,textarea) {
      background-color: var(--allo-rt-surface, #faf3e0) !important;
      color: var(--allo-rt-fg, #1f2937) !important;
      border-color: var(--allo-rt-border, #94a3b8) !important;
    }
    [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-allo-ui-modal] :is([class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="bg-blue-6"],[class*="bg-blue-7"],[class*="bg-emerald-6"],[class*="bg-emerald-7"],[class*="from-indigo-6"],[class*="from-indigo-7"]) {
      background-color: #4338ca !important;
      color: #ffffff !important;
    }
    [data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-allo-ui-modal] :is([class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-violet-6"],[class*="bg-violet-7"],[class*="bg-blue-6"],[class*="bg-blue-7"],[class*="bg-emerald-6"],[class*="bg-emerald-7"],[class*="from-indigo-6"],[class*="from-indigo-7"]) * {
      color: #ffffff !important;
    }
    /* Dark Mode across all ui_modals dialogs */
    :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-ui-modal] :where([class*="bg-white"],[class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-blue-50"],[class*="bg-emerald-50"],[class*="bg-amber-50"],[class*="bg-violet-50"],[class*="bg-purple-50"],[class*="bg-cyan-50"],[class*="bg-rose-50"]) {
      background-color: #1e293b !important;
      background-image: none !important;
      color: #f1f5f9 !important;
      border-color: #334155 !important;
    }
    :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-ui-modal] :where([class*="text-slate-"],[class*="text-gray-"],[class*="text-indigo-"],[class*="text-violet-"],[class*="text-purple-"],[class*="text-blue-"],[class*="text-emerald-"],[class*="text-amber-"],[class*="text-rose-"]):not(.text-white) {
      color: #e2e8f0 !important;
    }
    :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-ui-modal] :where(input,select,textarea) {
      background-color: #020617 !important;
      color: #f8fafc !important;
      border-color: #475569 !important;
    }
    :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-allo-ui-modal] a {
      color: #93c5fd !important;
    }
    /* High Contrast across all ui_modals dialogs */
    :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-ui-modal] :where([class*="bg-white"],[class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-blue-50"],[class*="bg-emerald-50"],[class*="bg-amber-50"],[class*="bg-violet-50"],[class*="bg-purple-50"],[class*="bg-cyan-50"],[class*="bg-rose-50"]) {
      background-color: #000000 !important;
      background-image: none !important;
      color: #ffffff !important;
      border: 2px solid #ffff00 !important;
    }
    :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-ui-modal] :where(h1,h2,h3,h4,p,span,label,li,div,strong,code) {
      color: #ffffff !important;
    }
    :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-ui-modal] a {
      color: #ffff00 !important;
      text-decoration: underline !important;
    }
    :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-ui-modal] button {
      background-color: #000000 !important;
      background-image: none !important;
      color: #ffff00 !important;
      border: 2px solid #ffff00 !important;
    }
    :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-ui-modal] button * {
      color: #ffff00 !important;
    }
    :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-ui-modal] button:is([aria-pressed="true"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-emerald-6"],[class*="bg-emerald-7"],[class*="bg-blue-6"],[class*="bg-blue-7"]) {
      background-color: #ffff00 !important;
      color: #000000 !important;
      border-color: #ffff00 !important;
    }
    :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-ui-modal] button:is([aria-pressed="true"],[class*="bg-indigo-6"],[class*="bg-indigo-7"],[class*="bg-emerald-6"],[class*="bg-emerald-7"],[class*="bg-blue-6"],[class*="bg-blue-7"]) * {
      color: #000000 !important;
    }
    :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-allo-ui-modal] :where(input,select,textarea) {
      background-color: #000000 !important;
      color: #ffffff !important;
      border: 2px solid #ffff00 !important;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [data-allo-ui-modal="role-selection"] button[data-help-key^="role_"]:hover { transform: none !important; }
  }
`;
// Lazy icon wrappers — window.AlloIcons is set in a useEffect after CDN scripts load,
// so each icon must look up window.AlloIcons at RENDER time, not at script load time.
var _lazyIcon = function(name) { return function(props) { var I = typeof window !== 'undefined' && window.AlloIcons && window.AlloIcons[name]; return I ? React.createElement(I, props) : null; }; };
var CheckCircle = _lazyIcon('CheckCircle');
var CheckCircle2 = _lazyIcon('CheckCircle2');
var FolderOpen = _lazyIcon('FolderOpen');
var GraduationCap = _lazyIcon('GraduationCap');
var Heart = _lazyIcon('Heart');
var Layers = _lazyIcon('Layers');
var Lock = _lazyIcon('Lock');
var Mic = _lazyIcon('Mic');
var RefreshCw = _lazyIcon('RefreshCw');
var School = _lazyIcon('School');
var ShieldCheck = _lazyIcon('ShieldCheck');
var Sparkles = _lazyIcon('Sparkles');
var Upload = _lazyIcon('Upload');
var UserCircle2 = _lazyIcon('UserCircle2');
var X = _lazyIcon('X');
var XCircle = _lazyIcon('XCircle');

const LIVE_QUIZ_ADVANCED_TYPES = new Set([
  'multi-select',
  'fill-blank',
  'short-answer',
  'self-explanation',
  'numeric-response',
  'sequence-sense',
  'relation-mismatch',
  'answer-evidence'
]);
const LIVE_QUIZ_UNSCORED_TYPES = new Set(['likert', 'opinion-mcq']);
const LIVE_QUIZ_TEXT_LIMIT = 4000;

function normalizeLiveQuizItemType(question) {
  const raw = String(question?.itemType || question?.type || 'mcq').trim().toLowerCase().replace(/_/g, '-');
  if (raw === 'multiple-choice' || raw === 'multiple-choice-question' || raw === 'single-select') return 'mcq';
  return raw || 'mcq';
}

function boundedLiveQuizText(value, limit = LIVE_QUIZ_TEXT_LIMIT) {
  return String(value == null ? '' : value).slice(0, Math.max(1, limit));
}

function boundedLiveQuizStrings(value, limit = 30) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, limit).map((item) => boundedLiveQuizText(item, 500)).filter(Boolean);
}

function resolveLiveQuizCorrectOptionIndex(question, options) {
  if (!question || !Array.isArray(options) || options.length === 0) return -1;
  if (Number.isInteger(question.correctIndex) && question.correctIndex >= 0 && question.correctIndex < options.length) {
      return question.correctIndex;
  }
  const answer = question.correctAnswer;
  if (Number.isInteger(answer) && answer >= 0 && answer < options.length) return answer;
  if (typeof answer === 'boolean') {
      const boolTarget = answer ? 'true' : 'false';
      const boolIdx = options.findIndex((option) => String(option).trim().toLowerCase() === boolTarget);
      if (boolIdx >= 0) return boolIdx;
      return -1;
  }
  if (typeof answer !== 'string') return -1;
  const trimmed = answer.trim();
  if (!trimmed) return -1;
  const target = trimmed.toLowerCase();
  const exactIdx = options.findIndex((option) => String(option).trim().toLowerCase() === target);
  if (exactIdx >= 0) return exactIdx;
  if (/^[A-Za-z]$/.test(trimmed)) {
      const letterIndex = trimmed.toUpperCase().charCodeAt(0) - 65;
      if (letterIndex >= 0 && letterIndex < options.length) return letterIndex;
  }
  if (/^\d+$/.test(trimmed)) {
      const numericIndex = Number(trimmed);
      if (numericIndex >= 0 && numericIndex < options.length) return numericIndex;
  }
  return -1;
}

function getLiveQuizSubmittedAnswer(response) {
  if (!response || typeof response !== 'object' || Array.isArray(response)) return null;
  if (response.answer && typeof response.answer === 'object' && !Array.isArray(response.answer)) return response.answer;
  return response;
}

function normalizeStudentLiveScoringPolicy(policy) {
  const source = policy && typeof policy === 'object' && !Array.isArray(policy) ? policy : {};
  const nested = source.liveScoring && typeof source.liveScoring === 'object' && !Array.isArray(source.liveScoring)
      ? source.liveScoring
      : {};
  const liveMode = typeof policy === 'string' ? policy : source.liveMode || source.mode || nested.mode;
  return {
      accuracy: source.accuracy === false ? false : true,
      confidence: source.confidence === true
          || nested.confidence === true
          || String(liveMode || '').trim().toLowerCase() === 'confidence',
      partialCredit: source.partialCredit === false ? false : true,
  };
}

function getLiveQuizResponseOptionIndex(question, response, options) {
  if (Number.isInteger(response) && response >= 0 && response < options.length) return response;
  const answer = getLiveQuizSubmittedAnswer(response);
  if (!answer || typeof answer !== 'object' || Array.isArray(answer)) return null;
  const candidate = [answer.optionIdx, answer.optionIndex, answer.selectedIndex]
      .find((value) => Number.isInteger(value));
  if (Number.isInteger(candidate) && candidate >= 0 && candidate < options.length) return candidate;
  if (typeof answer.optionText === 'string') {
      const target = answer.optionText.trim().toLowerCase();
      const match = options.findIndex((option) => String(option).trim().toLowerCase() === target);
      return match >= 0 ? match : null;
  }
  return null;
}

function attachLiveQuizConfidence(response, question, questionIndex, confidence) {
  if (!['knew', 'guessed', 'no-idea'].includes(confidence)) return null;
  const itemType = normalizeLiveQuizItemType(question);
  const existingEnvelope = response && typeof response === 'object' && !Array.isArray(response)
      && Object.prototype.hasOwnProperty.call(response, 'answer')
      ? response
      : null;
  const answer = existingEnvelope
      ? existingEnvelope.answer
      : Number.isInteger(response)
          ? { optionIdx: response, optionText: boundedLiveQuizStrings(question?.options)[response] || '' }
          : response;
  return {
      ...(existingEnvelope || {}),
      questionIdx: questionIndex,
      itemType,
      conceptLabel: boundedLiveQuizText(existingEnvelope?.conceptLabel || question?.conceptLabel, 240),
      answer,
      confidence,
      timestamp: Date.now(),
  };
}

// Fills {name} placeholders in a translated string or its English fallback.
const fillLiveCopy = (text, params) => {
  let out = String(text || '');
  Object.keys(params || {}).forEach((name) => { out = out.split('{' + name + '}').join(String(params[name])); });
  return out;
};
// Quiz text uses the Assess view's light markdown (**bold**, *italic*, lists); plain text until that module loads.
const LIVE_QUIZ_PLAIN_MD = { inline: v => v == null ? '' : String(v), block: v => v == null ? '' : String(v), plain: v => v == null ? '' : String(v) };
const liveQuizMd = () => (typeof window !== 'undefined' && window.AlloModules?.QuizView?.markdown) || LIVE_QUIZ_PLAIN_MD;
const LiveAdvancedQuizResponse = React.memo(({
  question,
  questionType,
  questionIndex,
  questionKey,
  phase,
  hasAnswered,
  onSubmit
}) => {
  const { t } = _useLang();
  const [draft, setDraft] = useState({
      text: '',
      unit: '',
      selectedIndices: [],
      answerIdx: null,
      evidenceIdx: null,
      sequenceStep: 1,
      verifyAnswer: null,
      clickedIdx: null,
      principleAnswer: null,
      relationStep: 1,
      clickedPairIdx: null,
      partnerAnswer: ''
  });
  const [sequenceStatus, setSequenceStatus] = useState('');
  const [crisisAlert, setCrisisAlert] = useState('');
  useEffect(() => {
      setDraft({
          text: '',
          unit: '',
          selectedIndices: [],
          answerIdx: null,
          evidenceIdx: null,
          sequenceStep: 1,
          verifyAnswer: null,
          clickedIdx: null,
          principleAnswer: null,
          relationStep: 1,
          clickedPairIdx: null,
          partnerAnswer: ''
      });
      setSequenceStatus('');
      setCrisisAlert('');
  }, [questionKey]);
  const patchDraft = (patch) => {
      if (crisisAlert) setCrisisAlert('');
      setDraft((previous) => ({ ...previous, ...patch }));
  };
  const isDisabled = hasAnswered || phase !== 'answering';
  const sendAnswer = (answer) => {
      if (isDisabled || !answer || typeof answer !== 'object' || Array.isArray(answer)) return;
      if (typeof onSubmit === 'function') {
          onSubmit({
              questionIdx: questionIndex,
              itemType: questionType,
              conceptLabel: boundedLiveQuizText(question?.conceptLabel, 240),
              answer,
              timestamp: Date.now()
          });
      }
  };
  const sharedButtonClass = 'min-h-11 rounded-xl border px-4 py-3 text-start text-sm font-bold transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60';
  const submitButtonClass = 'min-h-11 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-black text-white shadow-lg hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50';

  if (questionType === 'fill-blank' || questionType === 'short-answer' || questionType === 'self-explanation') {
      const isFillBlank = questionType === 'fill-blank';
      const maxLength = isFillBlank ? 500 : questionType === 'self-explanation' ? 6000 : LIVE_QUIZ_TEXT_LIMIT;
      const submitText = () => {
          const text = boundedLiveQuizText(draft.text, maxLength).trim();
          if (!text) return;
          const crisis = _uimScreenCrisis(text);
          if (crisis.blocked) {
              setCrisisAlert(crisis.message);
              return;
          }
          let status = 'submitted';
          if (isFillBlank) {
              const targets = [question?.expectedFill || '']
                  .concat(Array.isArray(question?.acceptableAlternatives) ? question.acceptableAlternatives : [])
                  .map((target) => boundedLiveQuizText(target, 500).trim().toLowerCase())
                  .filter(Boolean);
              if (targets.length > 0) status = targets.includes(text.toLowerCase()) ? 'correct' : 'incorrect';
          }
          sendAnswer({ text, status });
      };
      return (
          <div className="mt-8 w-full max-w-3xl rounded-3xl border border-white/20 bg-white/10 p-5 text-start shadow-xl" data-live-response-type={questionType}>
              {crisisAlert && (
                  <p role="alert" className="mb-3 rounded-xl border border-amber-300 bg-amber-950/90 px-4 py-3 text-sm font-semibold text-amber-100">
                      {crisisAlert}
                  </p>
              )}
              <label htmlFor="live-quiz-written-response" className="mb-2 block text-sm font-bold text-white">
                  {isFillBlank ? (t('quiz.live_student.type_missing') || 'Type the missing word or phrase') : questionType === 'self-explanation' ? (t('quiz.live_student.explain_thinking') || 'Explain your thinking') : (t('quiz.live_student.write_response') || 'Write your response')}
              </label>
              {isFillBlank ? (
                  <input
                      id="live-quiz-written-response"
                      data-autofocus="true"
                      type="text"
                      value={draft.text}
                      maxLength={maxLength}
                      disabled={isDisabled}
                      onChange={(event) => patchDraft({ text: event.target.value })}
                      onKeyDown={(event) => { if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.nativeEvent?.keyCode === 229) return; if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) { event.preventDefault(); submitText(); } }}
                      className="min-h-12 w-full rounded-xl border-2 border-white/30 bg-white px-4 py-3 text-base text-slate-900"
                  />
              ) : (
                  <textarea
                      id="live-quiz-written-response"
                      data-autofocus="true"
                      value={draft.text}
                      maxLength={maxLength}
                      rows={questionType === 'self-explanation' ? 6 : 4}
                      disabled={isDisabled}
                      onChange={(event) => patchDraft({ text: event.target.value })}
                      className="w-full resize-y rounded-xl border-2 border-white/30 bg-white px-4 py-3 text-base text-slate-900"
                  />
              )}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                      <span data-live-written-count="true" className="text-xs font-semibold text-indigo-100">
                          {draft.text.length} / {maxLength}
                      </span>
                      {!isDisabled && draft.text.trim().length > 0 && (
                          <button
                              type="button"
                              data-live-written-clear="true"
                              onClick={() => patchDraft({ text: '' })}
                              className="min-h-11 rounded-xl border border-white/40 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
                          >
                              {t('common.clear') || 'Clear'}
                          </button>
                      )}
                  </div>
                  <button type="button" onClick={submitText} disabled={isDisabled || !draft.text.trim()} className={submitButtonClass}>
                      {(t('quiz.live_student.submit_response') || 'Submit response')}
                  </button>
              </div>
          </div>
      );
  }

  if (questionType === 'numeric-response') {
      const parseNumericInput = (value) => {
          const cleaned = String(value || '').trim().replace(/,/g, '');
          if (!cleaned) return NaN;
          return Number(cleaned);
      };
      const parsedDraftNumeric = parseNumericInput(draft.text);
      const submitNumeric = () => {
          const rawText = boundedLiveQuizText(draft.text, 120).trim();
          const numericValue = parseNumericInput(rawText);
          if (!rawText || !Number.isFinite(numericValue)) return;
          const unit = boundedLiveQuizText(draft.unit, 80).trim();
          const expected = Number(question?.correctValue);
          const tolerance = Math.max(0, Number(question?.tolerance) || 0);
          const canGradeValue = question?.correctValue !== null && question?.correctValue !== undefined && question?.correctValue !== '' && Number.isFinite(expected);
          const valueCorrect = canGradeValue ? Math.abs(numericValue - expected) <= tolerance + 1e-9 : null;
          const acceptedUnits = [question?.unit || '']
              .concat(Array.isArray(question?.acceptableUnits) ? question.acceptableUnits : [])
              .map((value) => boundedLiveQuizText(value, 80).trim().toLowerCase().replace(/\./g, '').replace(/\s+/g, ' '))
              .filter(Boolean);
          const normalizedUnit = unit.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ');
          const unitCorrect = acceptedUnits.length === 0 ? true : acceptedUnits.includes(normalizedUnit);
          let score = null;
          let status = 'submitted';
          if (canGradeValue) {
              score = valueCorrect && unitCorrect ? 100 : valueCorrect || (unitCorrect && acceptedUnits.length > 0) ? 50 : 0;
              status = score === 100 ? 'correct' : score > 0 ? 'partially-correct' : 'incorrect';
          }
          sendAnswer({ text: rawText + (unit ? ' ' + unit : ''), numericValue, unit, valueCorrect, unitCorrect, status, score });
      };
      return (
          <div className="mt-8 w-full max-w-3xl rounded-3xl border border-white/20 bg-white/10 p-5 text-start shadow-xl" data-live-response-type={questionType}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                  <label className="block text-sm font-bold text-white">
                      {(t('quiz.live_student.numeric_answer') || 'Numeric answer')}
                      <input
                          data-autofocus="true"
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          value={draft.text}
                          disabled={isDisabled}
                          onChange={(event) => patchDraft({ text: event.target.value })}
                          onKeyDown={(event) => { if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.nativeEvent?.keyCode === 229) return; if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) { event.preventDefault(); submitNumeric(); } }}
                          className="mt-2 min-h-12 w-full rounded-xl border-2 border-white/30 bg-white px-4 py-3 text-base text-slate-900"
                      />
                  </label>
                  <label className="block text-sm font-bold text-white">
                      {question?.unit ? fillLiveCopy(t('quiz.live_student.unit_named', { unit: boundedLiveQuizText(question.unit, 80) }) || 'Unit ({unit})', { unit: boundedLiveQuizText(question.unit, 80) }) : (t('quiz.live_student.unit_optional') || 'Unit (optional)')}
                      <input
                          type="text"
                          value={draft.unit}
                          maxLength="80"
                          disabled={isDisabled}
                          onChange={(event) => patchDraft({ unit: event.target.value })}
                          onKeyDown={(event) => { if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.nativeEvent?.keyCode === 229) return; if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) { event.preventDefault(); submitNumeric(); } }}
                          className="mt-2 min-h-12 w-full rounded-xl border-2 border-white/30 bg-white px-4 py-3 text-base text-slate-900"
                      />
                  </label>
              </div>
              <div className="mt-3 flex justify-end">
                  <button type="button" onClick={submitNumeric} disabled={isDisabled || !draft.text.trim() || !Number.isFinite(parsedDraftNumeric)} className={submitButtonClass}>
                      {(t('quiz.live_student.submit_numeric') || 'Submit numeric answer')}
                  </button>
              </div>
          </div>
      );
  }

  if (questionType === 'multi-select') {
      const options = boundedLiveQuizStrings(question?.options);
      const selected = draft.selectedIndices.filter((index) => Number.isInteger(index) && index >= 0 && index < options.length).slice(0, options.length);
      const toggle = (index) => {
          if (isDisabled) return;
          patchDraft({ selectedIndices: selected.includes(index) ? selected.filter((value) => value !== index) : selected.concat(index).sort((a, b) => a - b) });
      };
      const submitMultiSelect = () => {
          if (selected.length === 0) return;
          const correctTexts = boundedLiveQuizStrings(question?.correctAnswers);
          const correctIndices = options.map((option, index) => correctTexts.includes(option) ? index : -1).filter((index) => index >= 0);
          let score = null;
          let status = 'submitted';
          if (correctIndices.length > 0) {
              const selectedCorrect = selected.filter((index) => correctIndices.includes(index)).length;
              const selectedWrong = selected.length - selectedCorrect;
              score = Math.round(100 * Math.max(0, selectedCorrect - selectedWrong) / Math.max(1, correctIndices.length));
              status = selectedWrong === 0 && selectedCorrect === correctIndices.length ? 'correct' : score > 0 ? 'partially-correct' : 'incorrect';
          }
          sendAnswer({ selectedIndices: selected, selectedTexts: selected.map((index) => options[index]), status, score });
      };
      return (
          <div className="mt-8 w-full max-w-4xl px-4" data-live-response-type={questionType}>
              <div role="group" aria-label={(t('quiz.live_student.select_all_apply') || 'Select every answer that applies')} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {options.map((option, index) => {
                      const active = selected.includes(index);
                      return (
                          <button
                              key={index}
                              type="button"
                              aria-pressed={active}
                              data-autofocus={index === 0 ? 'true' : undefined}
                              disabled={isDisabled}
                              onClick={() => toggle(index)}
                              className={`${sharedButtonClass} ${active ? 'border-yellow-300 bg-yellow-300 text-indigo-950 ring-4 ring-yellow-200/30' : 'border-white/30 bg-white text-slate-900 hover:border-indigo-300'}`}
                          >
                              <span aria-hidden="true" className="me-2">{active ? '✓' : '□'}</span>{liveQuizMd().inline(option)}
                          </button>
                      );
                  })}
              </div>
              <button type="button" onClick={submitMultiSelect} disabled={isDisabled || selected.length === 0} className={`${submitButtonClass} mt-4`}>
                  {(t('quiz.live_student.submit_selections') || 'Submit selections')}
              </button>
          </div>
      );
  }

  if (questionType === 'answer-evidence') {
      const answerOptions = boundedLiveQuizStrings(question?.answerOptions);
      const evidenceOptions = boundedLiveQuizStrings(question?.evidenceOptions);
      const submitAnswerEvidence = () => {
          if (!Number.isInteger(draft.answerIdx) || !Number.isInteger(draft.evidenceIdx)) return;
          const answerText = answerOptions[draft.answerIdx];
          const evidenceText = evidenceOptions[draft.evidenceIdx];
          if (answerText === undefined || evidenceText === undefined) return;
          const hasAnswerKey = typeof question?.correctAnswer === 'string' && question.correctAnswer.trim();
          const hasEvidenceKey = typeof question?.correctEvidence === 'string' && question.correctEvidence.trim();
          const answerCorrect = hasAnswerKey ? answerText === question.correctAnswer : null;
          const evidenceCorrect = hasEvidenceKey ? evidenceText === question.correctEvidence : null;
          let score = null;
          let status = 'submitted';
          if (hasAnswerKey && hasEvidenceKey) {
              score = (answerCorrect ? 1 : 0) + (evidenceCorrect ? 1 : 0);
              status = score === 2 ? 'correct' : score > 0 ? 'partially-correct' : 'incorrect';
          }
          sendAnswer({ answerIdx: draft.answerIdx, answerText, evidenceIdx: draft.evidenceIdx, evidenceText, answerCorrect, evidenceCorrect, score, status });
      };
      const renderChoiceGrid = (items, selectedIndex, field, autofocusFirst) => (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {items.map((option, index) => (
                  <button
                      key={index}
                      type="button"
                      aria-pressed={selectedIndex === index}
                      data-autofocus={autofocusFirst && index === 0 ? 'true' : undefined}
                      disabled={isDisabled}
                      onClick={() => patchDraft({ [field]: index })}
                      className={`${sharedButtonClass} ${selectedIndex === index ? 'border-yellow-300 bg-yellow-300 text-indigo-950' : 'border-white/30 bg-white text-slate-900'}`}
                  >
                      {selectedIndex === index && <span aria-hidden="true" className="me-1.5">✓</span>}{String.fromCharCode(65 + index)}. {liveQuizMd().inline(option)}
                  </button>
              ))}
          </div>
      );
      return (
          <div className="mt-8 w-full max-w-4xl space-y-5 rounded-3xl border border-white/20 bg-white/10 p-5 text-start shadow-xl" data-live-response-type={questionType}>
              <fieldset>
                  <legend className="mb-2 text-sm font-black text-white">{(t('quiz.live_student.part1') || 'Part 1 — Choose the best answer')}</legend>
                  {renderChoiceGrid(answerOptions, draft.answerIdx, 'answerIdx', true)}
              </fieldset>
              <fieldset>
                  <legend className="mb-2 text-sm font-black text-white">{fillLiveCopy(t('quiz.live_student.part2', { prompt: boundedLiveQuizText(liveQuizMd().plain(question?.evidencePrompt) || (t('quiz.live_student.default_evidence_prompt') || 'Choose the best supporting evidence.'), 500) }) || 'Part 2 — {prompt}', { prompt: boundedLiveQuizText(liveQuizMd().plain(question?.evidencePrompt) || (t('quiz.live_student.default_evidence_prompt') || 'Choose the best supporting evidence.'), 500) })}</legend>
                  {renderChoiceGrid(evidenceOptions, draft.evidenceIdx, 'evidenceIdx')}
              </fieldset>
              <button type="button" onClick={submitAnswerEvidence} disabled={isDisabled || !Number.isInteger(draft.answerIdx) || !Number.isInteger(draft.evidenceIdx)} className={submitButtonClass}>
                  {(t('quiz.live_student.submit_answer_evidence') || 'Submit answer and evidence')}
              </button>
          </div>
      );
  }

  if (questionType === 'sequence-sense') {
      const items = boundedLiveQuizStrings(question?.items);
      const candidateOrder = Array.isArray(question?.presentedOrder) ? question.presentedOrder.slice(0, items.length) : [];
      const isPermutation = candidateOrder.length === items.length
          && candidateOrder.every((value) => Number.isInteger(value) && value >= 0 && value < items.length)
          && new Set(candidateOrder).size === items.length;
      const presentedOrder = isPermutation ? candidateOrder : items.map((_, index) => index);
      const displayedItems = presentedOrder.map((index) => items[index]);
      // Same rule as the quiz card and the teacher-side aggregators
      // (sequenceSenseTruth): a displayed position is misplaced when removing
      // it leaves the rest in canonical order, so a swap accepts either half.
      const misplacedPositions = [];
      if (!presentedOrder.every((value, index) => value === index)) {
          presentedOrder.forEach((_, skip) => {
              let previous = -1;
              const sorted = presentedOrder.every((value, index) => {
                  if (index === skip) return true;
                  const ok = value >= previous;
                  previous = value;
                  return ok;
              });
              if (sorted) misplacedPositions.push(skip);
          });
          if (!misplacedPositions.length) {
              const authored = question?.intentionallyWrongIndex;
              if (Number.isInteger(authored) && authored >= 0 && authored < items.length) misplacedPositions.push(authored);
              else presentedOrder.forEach((_, index) => misplacedPositions.push(index));
          }
      }
      const orderIsCorrect = misplacedPositions.length === 0;
      const orderAnswer = Array.isArray(draft.orderAnswer) && draft.orderAnswer.length === items.length ? draft.orderAnswer : presentedOrder;
      const moveItem = (position, delta) => {
          const target = position + delta;
          if (target < 0 || target >= orderAnswer.length) return;
          const next = orderAnswer.slice();
          next[position] = orderAnswer[target];
          next[target] = orderAnswer[position];
          patchDraft({ orderAnswer: next });
          const movedText = liveQuizMd().plain(items[orderAnswer[position]]) || `Item ${position + 1}`;
          setSequenceStatus(`Moved ${movedText} to position ${target + 1} of ${orderAnswer.length}.`);
      };
      const principleOptions = boundedLiveQuizStrings(question?.principleOptions, 12);
      const principles = principleOptions.length >= 2
          ? principleOptions
          : ['chronological', 'cause-effect', 'process', 'size', 'hierarchy'];
      const principleLabels = principleOptions.length >= 2 ? {} : {
          chronological: (t('quiz.live_student.principle_chronological') || 'chronological'),
          'cause-effect': (t('quiz.live_student.principle_cause_effect') || 'cause-effect'),
          process: (t('quiz.live_student.principle_process') || 'process'),
          size: (t('quiz.live_student.principle_size') || 'size'),
          hierarchy: (t('quiz.live_student.principle_hierarchy') || 'hierarchy')
      };
      const chooseVerification = (answer) => patchDraft({ verifyAnswer: answer, sequenceStep: answer === 'no' ? 2 : 3 });
      const chooseMisplaced = (index) => patchDraft({ clickedIdx: index, sequenceStep: 3 });
      const finishArrange = () => patchDraft({ orderAnswer: orderAnswer.slice(), sequenceStep: 4 });
      const submitPrinciple = (principleAnswer) => {
          const step1Correct = draft.verifyAnswer === 'yes' ? orderIsCorrect : !orderIsCorrect;
          const step2Correct = draft.verifyAnswer === 'yes' ? step1Correct : misplacedPositions.includes(draft.clickedIdx);
          const arrangeCorrect = orderAnswer.every((value, index) => value === index);
          const expectedPrinciple = boundedLiveQuizText(question?.orderingPrinciple || '', 200);
          const step3Correct = expectedPrinciple ? principleAnswer === expectedPrinciple : null;
          const gradableSteps = expectedPrinciple ? 4 : 3;
          const rawScore = (step1Correct ? 1 : 0) + (step2Correct ? 1 : 0) + (arrangeCorrect ? 1 : 0) + (step3Correct ? 1 : 0);
          const status = rawScore === gradableSteps ? 'correct' : rawScore > 0 ? 'partially-correct' : 'incorrect';
          patchDraft({ principleAnswer });
          sendAnswer({ verifyAnswer: draft.verifyAnswer, clickedIdx: draft.clickedIdx, orderAnswer: orderAnswer.slice(), principleAnswer, score: rawScore, status });
      };
      return (
          <div className="mt-8 w-full max-w-4xl rounded-3xl border border-white/20 bg-white/10 p-5 text-start shadow-xl" data-live-response-type={questionType}>
              <ol className="space-y-2">
                  {displayedItems.map((item, index) => (
                      <li key={index}>
                          <button
                              type="button"
                              disabled={isDisabled || draft.sequenceStep !== 2}
                              aria-pressed={draft.clickedIdx === index}
                              onClick={() => chooseMisplaced(index)}
                              className={`${sharedButtonClass} w-full ${draft.clickedIdx === index ? 'border-yellow-300 bg-yellow-300 text-indigo-950' : 'border-white/30 bg-white text-slate-900'}`}
                          >
                              {index + 1}. {liveQuizMd().inline(item)}
                          </button>
                      </li>
                  ))}
              </ol>
              {draft.sequenceStep === 1 && (
                  <fieldset className="mt-4">
                      <legend className="mb-2 text-sm font-black text-white">{(t('quiz.live_student.order_check') || 'Is this order correct?')}</legend>
                      <div className="flex flex-wrap gap-2">
                          <button type="button" data-autofocus="true" disabled={isDisabled} onClick={() => chooseVerification('yes')} className={submitButtonClass}>{(t('quiz.live_student.order_yes') || 'Yes, it is correct')}</button>
                          <button type="button" disabled={isDisabled} onClick={() => chooseVerification('no')} className={submitButtonClass}>{(t('quiz.live_student.order_no') || 'No, something is misplaced')}</button>
                      </div>
                  </fieldset>
              )}
              {draft.sequenceStep === 2 && <p className="mt-4 text-sm font-bold text-white">{(t('quiz.live_student.select_misplaced') || 'Select a misplaced item above.')}</p>}
              {draft.sequenceStep === 3 && (
                  <fieldset className="mt-4">
                      <legend className="mb-2 text-sm font-black text-white">{(t('quiz.live_student.arrange_instructions') || 'Put the items in the correct order. If they are already right, leave them.')}</legend>
                      <div data-live-sequence-status="true" role="status" aria-live="polite" aria-atomic="true" className="sr-only">{sequenceStatus}</div>
                      <ol className="space-y-2" aria-label={(t('quiz.live_student.your_order') || 'Your order')} data-live-sequence-arrange="true">
                          {orderAnswer.map((canonicalIndex, position) => (
                              <li key={canonicalIndex} className="flex items-center gap-2 rounded-2xl border border-white/30 bg-white px-3 py-2 text-slate-900">
                                  <span className="w-6 text-xs font-black">{position + 1}.</span>
                                  <span className="min-w-0 flex-1 text-sm font-bold">{liveQuizMd().inline(items[canonicalIndex])}</span>
                                  <button type="button" disabled={isDisabled || position === 0} aria-label={fillLiveCopy(t('quiz.live_student.move_up', { item: liveQuizMd().plain(items[canonicalIndex]) }) || 'Move up: {item}', { item: liveQuizMd().plain(items[canonicalIndex]) })} onClick={() => moveItem(position, -1)} className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border border-slate-300 px-2 py-1 text-xs font-black disabled:opacity-40"><span aria-hidden="true">▲</span></button>
                                  <button type="button" disabled={isDisabled || position === orderAnswer.length - 1} aria-label={fillLiveCopy(t('quiz.live_student.move_down', { item: liveQuizMd().plain(items[canonicalIndex]) }) || 'Move down: {item}', { item: liveQuizMd().plain(items[canonicalIndex]) })} onClick={() => moveItem(position, 1)} className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border border-slate-300 px-2 py-1 text-xs font-black disabled:opacity-40"><span aria-hidden="true">▼</span></button>
                              </li>
                          ))}
                      </ol>
                      <button type="button" disabled={isDisabled} onClick={finishArrange} className={`${submitButtonClass} mt-3`}>{(t('quiz.live_student.done_arranging') || 'Done arranging')}</button>
                  </fieldset>
              )}
              {draft.sequenceStep === 4 && (
                  <fieldset className="mt-4">
                      <legend className="mb-2 text-sm font-black text-white">{(t('quiz.live_student.principle_question') || 'What is the ordering principle?')}</legend>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                          {principles.map((principle) => (
                              <button key={principle} type="button" disabled={isDisabled} onClick={() => submitPrinciple(principle)} className={`${sharedButtonClass} border-white/30 bg-white text-slate-900`}>
                                  {_uimHasOwn(principleLabels, principle) ? principleLabels[principle] : principle}
                              </button>
                          ))}
                      </div>
                  </fieldset>
              )}
          </div>
      );
  }

  if (questionType === 'relation-mismatch') {
      const pairs = (Array.isArray(question?.pairs) ? question.pairs : []).slice(0, 30).map((pair) => ({
          left: boundedLiveQuizText(pair?.left, 500),
          right: boundedLiveQuizText(pair?.right, 500)
      })).filter((pair) => pair.left && pair.right);
      const wrongPairIndex = Number.isInteger(question?.wrongPairIndex)
          && question.wrongPairIndex >= 0
          && question.wrongPairIndex < pairs.length
          ? question.wrongPairIndex
          : null;
      const correctPartner = boundedLiveQuizText(question?.correctPartnerForWrong, 500);
      const candidates = boundedLiveQuizStrings(question?.candidatePartners);
      const choosePair = (index) => patchDraft({ clickedPairIdx: index, relationStep: 2 });
      const submitPartner = (partnerValue) => {
          const partnerAnswer = boundedLiveQuizText(partnerValue, 500).trim();
          if (!partnerAnswer || !Number.isInteger(draft.clickedPairIdx)) return;
          const crisis = _uimScreenCrisis(partnerAnswer);
          if (crisis.blocked) {
              setCrisisAlert(crisis.message);
              return;
          }
          const step1Correct = wrongPairIndex === null ? null : draft.clickedPairIdx === wrongPairIndex;
          const step2Correct = correctPartner ? partnerAnswer === correctPartner : null;
          let score = null;
          let status = 'submitted';
          if (step1Correct !== null && step2Correct !== null) {
              score = (step1Correct ? 1 : 0) + (step2Correct ? 1 : 0);
              status = score === 2 ? 'correct' : score > 0 ? 'partially-correct' : 'incorrect';
          }
          patchDraft({ partnerAnswer });
          sendAnswer({ clickedPairIdx: draft.clickedPairIdx, partnerAnswer, score, status });
      };
      return (
          <div className="mt-8 w-full max-w-4xl rounded-3xl border border-white/20 bg-white/10 p-5 text-start shadow-xl" data-live-response-type={questionType}>
              {crisisAlert && (
                  <p role="alert" className="mb-3 rounded-xl border border-amber-300 bg-amber-950/90 px-4 py-3 text-sm font-semibold text-amber-100">
                      {crisisAlert}
                  </p>
              )}
              <div role="group" aria-label={(t('quiz.live_student.find_mismatch') || 'Find the mismatched pair')} className="space-y-2">
                  {pairs.map((pair, index) => (
                      <button
                          key={index}
                          type="button"
                          aria-pressed={draft.clickedPairIdx === index}
                          data-autofocus={index === 0 ? 'true' : undefined}
                          disabled={isDisabled || draft.relationStep !== 1}
                          onClick={() => choosePair(index)}
                          className={`${sharedButtonClass} grid w-full grid-cols-2 gap-4 ${draft.clickedPairIdx === index ? 'border-yellow-300 bg-yellow-300 text-indigo-950' : 'border-white/30 bg-white text-slate-900'}`}
                      >
                          <span>{draft.clickedPairIdx === index && <span aria-hidden="true" className="me-1.5">✓</span>}{liveQuizMd().inline(pair.left)}</span><span><span aria-hidden="true">↔ </span>{liveQuizMd().inline(pair.right)}</span>
                      </button>
                  ))}
              </div>
              {draft.relationStep === 1 && <p className="mt-4 text-sm font-bold text-white">{(t('quiz.live_student.choose_mismatch') || 'Choose the pair that does not belong.')}</p>}
              {draft.relationStep === 2 && (
                  <div className="mt-4">
                      <p className="mb-2 text-sm font-black text-white">{(t('quiz.live_student.pair_with_question') || 'What should the selected item be paired with?')}</p>
                      {candidates.length >= 2 ? (
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {candidates.map((candidate) => (
                                  <button key={candidate} type="button" disabled={isDisabled} onClick={() => submitPartner(candidate)} className={`${sharedButtonClass} border-white/30 bg-white text-slate-900`}>
                                      {candidate}
                                  </button>
                              ))}
                          </div>
                      ) : (
                          <div className="flex flex-col gap-2 sm:flex-row">
                              <label className="flex-1 text-sm font-bold text-white">
                                  {(t('quiz.live_student.replacement_partner') || 'Replacement partner')}
                                  <input
                                      type="text"
                                      value={draft.partnerAnswer}
                                      maxLength="500"
                                      disabled={isDisabled}
                                      onChange={(event) => patchDraft({ partnerAnswer: event.target.value })}
                                      onKeyDown={(event) => { if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.nativeEvent?.keyCode === 229) return; if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && draft.partnerAnswer.trim()) { event.preventDefault(); submitPartner(draft.partnerAnswer); } }}
                                      className="mt-2 min-h-12 w-full rounded-xl border-2 border-white/30 bg-white px-4 py-3 text-base text-slate-900"
                                  />
                              </label>
                              <button type="button" disabled={isDisabled || !draft.partnerAnswer.trim()} onClick={() => submitPartner(draft.partnerAnswer)} className={`${submitButtonClass} self-end`}>
                                  {(t('quiz.live_student.submit_replacement') || 'Submit replacement')}
                              </button>
                          </div>
                      )}
                  </div>
              )}
          </div>
      );
  }

  return null;
});

const StudentQuizOverlay = React.memo(({ sessionData, generatedContent, user, activeSessionCode, targetAppId, connectionStatus, onConnectionAction, onCoverChange }) => {
  const { t } = _useLang();
  const isQuizOpen = Boolean(sessionData?.quizState?.isActive && generatedContent && generatedContent.type === 'quiz');
  const quizState = sessionData?.quizState || {};
  const {
      mode = 'live-quiz',
      currentQuestionIndex = 0,
      phase,
      teams = {},
      bossStats,
      responses,
      scoringPolicy
  } = quizState;
  const currentQuestion = generatedContent?.data?.questions?.[currentQuestionIndex];
  const isDisputedKey = (() => {
      if (!currentQuestion) return false;
      const keyQuality = typeof window !== 'undefined' && window.AlloModules?.QuizView?.keyQuality;
      if (keyQuality && typeof keyQuality.isDisputed === 'function') {
          try { if (keyQuality.isDisputed(currentQuestion)) return true; } catch (_) {}
      }
      const status = String(currentQuestion.keyCheck?.status || '').toLowerCase();
      if (status === 'disputed' || status === 'stale') return true;
      return /\[\[\s*KEY\s*:\s*DISPUTED|CORRECTION\s*\/\s*WARNING/i.test(String(currentQuestion.factCheck || ''));
  })();
  // A teacher-revealed fact check is never shown when it disputes the key.
  const liveExplanation = (() => {
      if (!currentQuestion?.factCheck || isDisputedKey) return '';
      const keyQuality = typeof window !== 'undefined' && window.AlloModules?.QuizView?.keyQuality;
      if (keyQuality && typeof keyQuality.studentExplanation === 'function') {
          try { return String(keyQuality.studentExplanation(currentQuestion, true) || ''); } catch (_) { return ''; }
      }
      const text = String(currentQuestion.factCheck);
      if (currentQuestion.keyCheck?.status === 'disputed' || /\[\[\s*KEY\s*:\s*DISPUTED|CORRECTION\s*\/\s*WARNING/i.test(text)) return '';
      return text.replace(/\[\[\s*KEY\s*:[^\]\n]*\]\]\s*/gi, '');
  })();
  const questionType = normalizeLiveQuizItemType(currentQuestion);
  const liveOptions = boundedLiveQuizStrings(currentQuestion?.options);
  const isAdvancedLiveQuestion = LIVE_QUIZ_ADVANCED_TYPES.has(questionType);
  const isUnscoredLiveQuestion = LIVE_QUIZ_UNSCORED_TYPES.has(questionType);
  const liveScoringPolicy = normalizeStudentLiveScoringPolicy(scoringPolicy || generatedContent?.data?.scoringPolicy);
  const confidenceEnabled = liveScoringPolicy.confidence && !isUnscoredLiveQuestion;
  const presentationActivityId = String(quizState.activityId || ('quiz:' + activeSessionCode)).slice(0, 120);
  const receiptQuestionIndex = Number.isInteger(currentQuestionIndex)
      ? Math.min(9999, Math.max(0, currentQuestionIndex))
      : 0;
  const safeUserUid = _uimSafeUid(user?.uid);
  const responseAttemptKey = presentationActivityId + ':' + receiptQuestionIndex + ':' + String(quizState.roundId || 'legacy') + ':' + safeUserUid;
  const teamColor = safeUserUid && _uimHasOwn(teams, safeUserUid) ? teams[safeUserUid] : null;
  const studentGroupId = safeUserUid && _uimHasOwn(sessionData?.roster, safeUserUid) ? sessionData.roster[safeUserUid]?.groupId : null;
  const studentGroup = studentGroupId && _uimHasOwn(sessionData?.groups, studentGroupId) ? sessionData.groups[studentGroupId] : null;
  const groupLanguage = studentGroup?.language;
  // "Hide translations from students" (Assess) wins over the group's language.
  const showTranslated = groupLanguage && groupLanguage !== 'English' && generatedContent?.data?.deliverySettings?.hideTranslations !== true;
  const [hasAnswered, setHasAnswered] = useState(false);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(null);
  const [submittedResponse, setSubmittedResponse] = useState(null);
  const [selectedConfidence, setSelectedConfidence] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [deliveryStatus, setDeliveryStatus] = useState('');
  const mountedRef = useRef(true);
  useEffect(() => {
      mountedRef.current = true;
      return () => { mountedRef.current = false; };
  }, []);
  const sendingRef = useRef('');
  const latestAttemptRef = useRef(responseAttemptKey);
  latestAttemptRef.current = responseAttemptKey;
  const [isLocallyDismissed, setIsLocallyDismissed] = useState(false);
  const localAnswerKeyRef = useRef('');
  const quizRef = useRef(null);
  useFocusTrap(quizRef, isQuizOpen && !isLocallyDismissed, () => setIsLocallyDismissed(true));
  useEffect(() => {
      setIsLocallyDismissed(false);
  }, [activeSessionCode, isQuizOpen]);
  // AlloBot floats above this overlay and docks top-right by default, right
  // over Minimize, so a student could not leave the quiz view. Leave room for
  // it wherever it actually sits; it can be dragged, hence the poll.
  const headerRef = useRef(null);
  const [botReserve, setBotReserve] = useState(0);
  useEffect(() => {
      if (!isQuizOpen || isLocallyDismissed) return undefined;
      const measure = () => {
          try {
              const header = headerRef.current;
              const bot = document.querySelector('[data-allobot-control-surface="true"]');
              let next = 0;
              if (header && bot) {
                  const h = header.getBoundingClientRect();
                  const b = bot.getBoundingClientRect();
                  if (b.width > 0 && b.bottom > h.top && b.top < h.bottom && b.right > h.left + h.width / 2 && b.left < h.right) {
                      next = Math.ceil(h.right - b.left) + 8;
                  }
              }
              setBotReserve(prev => (Math.abs(prev - next) > 2 ? next : prev));
          } catch (_) {}
      };
      measure();
      const timer = setInterval(measure, 1000);
      window.addEventListener('resize', measure);
      return () => { clearInterval(timer); window.removeEventListener('resize', measure); };
  }, [isQuizOpen, isLocallyDismissed]);
  // While this covers the screen the host shows its connection notice in
  // here, inside the focus trap, where the keyboard can reach Reconnect.
  const coversScreen = isQuizOpen && !isLocallyDismissed;
  useEffect(() => {
      if (typeof onCoverChange !== 'function') return undefined;
      onCoverChange(coversScreen);
      return () => onCoverChange(false);
  }, [coversScreen, onCoverChange]);
  // Answering disables the chosen button, which drops focus to <body>. When the
  // next question opens, hand focus back to its first control, but never pull
  // it away from something the student is using inside the quiz.
  useEffect(() => {
      if (!coversScreen || phase !== 'answering') return undefined;
      const timer = setTimeout(() => {
          const root = quizRef.current;
          if (!root) return;
          const active = document.activeElement;
          if (active && active !== document.body && root.contains(active) && !active.disabled) return;
          const target = root.querySelector('[data-autofocus]');
          if (target && !target.disabled) { try { target.focus(); } catch (_) {} }
      }, 0);
      return () => clearTimeout(timer);
  }, [coversScreen, phase, responseAttemptKey]);
  useEffect(() => {
      setSubmitError('');
      if (safeUserUid && _uimHasOwn(responses, safeUserUid) && responses[safeUserUid] !== undefined) {
          const savedResponse = responses[safeUserUid];
          localAnswerKeyRef.current = responseAttemptKey;
          setHasAnswered(true);
          setSelectedOptionIndex(getLiveQuizResponseOptionIndex(currentQuestion, savedResponse, liveOptions));
          setSubmittedResponse(savedResponse);
          setSelectedConfidence(['knew', 'guessed', 'no-idea'].includes(savedResponse?.confidence) ? savedResponse.confidence : null);
      } else if (localAnswerKeyRef.current !== responseAttemptKey) {
          setDeliveryStatus('');
          setHasAnswered(false);
          setSelectedOptionIndex(null);
          setSubmittedResponse(null);
          setSelectedConfidence(null);
      }
  }, [responseAttemptKey, responses, safeUserUid, liveOptions.length, currentQuestion]);
  useEffect(() => {
      if (isQuizOpen && mode === 'team-showdown' && safeUserUid && activeSessionCode) {
          const currentTeam = _uimHasOwn(teams, safeUserUid) ? teams[safeUserUid] : null;
          if (!currentTeam) {
              const teamOptions = ['Red', 'Blue', 'Green', 'Yellow'];
              const groupedTeamIds = Object.keys(sessionData?.groups || {})
                  .filter(groupId => _uimHasOwn(sessionData?.groups, groupId) && sessionData.groups[groupId] && typeof sessionData.groups[groupId] === 'object')
                  .sort();
              const existingGroupIndex = studentGroupId ? groupedTeamIds.indexOf(studentGroupId) : -1;
              // Reuse the live roster's grouping when one exists. The quiz wire
              // format and scoreboard stay on the established four team colors;
              // sessions with more than four groups intentionally share a color.
              const assignedColor = existingGroupIndex >= 0
                  ? teamOptions[existingGroupIndex % teamOptions.length]
                  : teamOptions[Math.floor(Math.random() * teamOptions.length)];
              const joinTeam = async () => {
                  try {
                      // `appId` is a host-only binding (not injected into this module);
                      // the old `|| appId` fallback was a ReferenceError. The host always
                      // passes targetAppId (it defaults to the runtime app id), so a
                      // missing one is a wiring bug: refuse rather than write elsewhere.
                      const effectiveAppId = String(targetAppId || '').trim();
                      if (!effectiveAppId) { console.warn('[StudentQuizOverlay] joinTeam: no targetAppId'); return; }
                      const sessionRef = _getFbDoc()(_getFbDb(), 'artifacts', effectiveAppId, 'public', 'data', 'sessions', activeSessionCode);
                      await _getFbUpdateDoc()(sessionRef, {
                          [`quizState.teams.${safeUserUid}`]: assignedColor
                      });
                  } catch (e) {
                      warnLog("Team assignment failed:", e);
                  }
              };
              joinTeam();
          }
      }
  }, [isQuizOpen, mode, safeUserUid, teams, activeSessionCode, targetAppId, studentGroupId, sessionData?.groups]);
  const transmitQuizResponse = async (responseValue) => {
      // FERPA-first transport: the answer rides the existing P2P quiz channel
      // when available. The cloud fallback remains a content-free receipt.
      const p2pSend = (typeof window !== 'undefined') && window.__alloQuizChannelSend;
      let sentViaP2P = false;
      if (typeof p2pSend === 'function') {
          try {
              sentViaP2P = Boolean(p2pSend('boss:' + currentQuestionIndex + (quizState.roundId ? ':' + quizState.roundId : ''), responseValue));
          } catch (p2pError) {
              warnLog("P2P quiz response failed; recording receipt:", p2pError);
          }
      }
      if (sentViaP2P) return 'peer';
      const effectiveAppId = String(targetAppId || '').trim();
      if (!effectiveAppId || !safeUserUid) throw new Error('Quiz response could not be recorded: no session app id or student id.');
      const sessionRef = _getFbDoc()(_getFbDb(), 'artifacts', effectiveAppId, 'public', 'data', 'sessions', activeSessionCode);
      await _getFbUpdateDoc()(sessionRef, {
          [`quizState.responseReceipts.${safeUserUid}`]: {
              activityId: presentationActivityId,
              questionIndex: receiptQuestionIndex,
              submittedAt: Date.now(),
              flow: 'presentation'
          }
      });
      return 'receipt';
  };
  const submitQuizResponse = async (responseValue, selectedMarker = responseValue) => {
      if (hasAnswered || sendingRef.current === responseAttemptKey || !isQuizOpen || phase !== 'answering' || !safeUserUid || !activeSessionCode) return;
      sendingRef.current = responseAttemptKey;
      setDeliveryStatus('sending');
      setSubmitError('');
      localAnswerKeyRef.current = responseAttemptKey;
      setHasAnswered(true);
      setSelectedOptionIndex(Number.isInteger(selectedMarker) && selectedMarker >= 0 && selectedMarker < liveOptions.length ? selectedMarker : null);
      setSubmittedResponse(responseValue);
      try {
          const delivery = await transmitQuizResponse(responseValue);
          if (mountedRef.current && latestAttemptRef.current === responseAttemptKey) setDeliveryStatus(delivery);
      } catch (e) {
          warnLog("Error submitting quiz response:", e);
          if (!mountedRef.current || latestAttemptRef.current !== responseAttemptKey) return;
          setDeliveryStatus('');
          localAnswerKeyRef.current = '';
          setHasAnswered(false);
          setSelectedOptionIndex(null);
          setSubmittedResponse(null);
          setSelectedConfidence(null);
          setSubmitError(t('errors.quiz_submit_failed') || 'Your answer could not be submitted. Please try again.');
      } finally { if (sendingRef.current === responseAttemptKey) sendingRef.current = ''; }
  };
  const retryQuizResponse = async () => {
      if (deliveryStatus !== 'receipt' || submittedResponse == null || phase !== 'answering' || !isQuizOpen || sendingRef.current === responseAttemptKey) return;
      sendingRef.current = responseAttemptKey; setDeliveryStatus('sending'); setSubmitError('');
      try {
          const delivery = await transmitQuizResponse(submittedResponse);
          if (mountedRef.current && latestAttemptRef.current === responseAttemptKey) setDeliveryStatus(delivery);
      } catch (error) {
          if (!mountedRef.current || latestAttemptRef.current !== responseAttemptKey) return;
          setDeliveryStatus('receipt'); setSubmitError((t('quiz.live_student.retry_failed') || 'Your answer could not be sent. Your participation is still recorded; try again when connected.'));
      } finally { if (sendingRef.current === responseAttemptKey) sendingRef.current = ''; }
  };
  const submitQuizConfidence = async (confidence) => {
      if (sendingRef.current === responseAttemptKey || !isQuizOpen || !confidenceEnabled || !hasAnswered || submittedResponse == null || !safeUserUid || !activeSessionCode || phase !== 'answering') return;
      const nextResponse = attachLiveQuizConfidence(submittedResponse, currentQuestion, receiptQuestionIndex, confidence);
      if (!nextResponse) return;
      const previousConfidence = selectedConfidence;
      const previousResponse = submittedResponse;
      sendingRef.current = responseAttemptKey;
      setSubmitError('');
      setSelectedConfidence(confidence);
      setSubmittedResponse(nextResponse);
      try {
          const delivery = await transmitQuizResponse(nextResponse);
          if (mountedRef.current && latestAttemptRef.current === responseAttemptKey) setDeliveryStatus(delivery);
      } catch (e) {
          warnLog("Error updating quiz confidence:", e);
          if (!mountedRef.current || latestAttemptRef.current !== responseAttemptKey) return;
          setSubmittedResponse(previousResponse);
          setSelectedConfidence(previousConfidence);
          setSubmitError(t('errors.quiz_submit_failed') || 'Your confidence update could not be sent. Please try again.');
      } finally { if (sendingRef.current === responseAttemptKey) sendingRef.current = ''; }
  };
  const getModeStyles = () => {
      switch(mode) {
          case 'boss-battle': return { bg: 'bg-slate-900', accent: 'text-red-500', icon: '⚔️' };
          case 'team-showdown': return { bg: 'bg-slate-900', accent: 'text-yellow-400', icon: '🏆' };
          case 'live-pulse': return { bg: 'bg-indigo-950', accent: 'text-cyan-400', icon: '📊' };
          default: return { bg: 'bg-indigo-950', accent: 'text-white', icon: '📝' };
      }
  };
  if (!isQuizOpen) return null;
  if (isLocallyDismissed) {
      return (
          <button
              type="button"
              onClick={() => setIsLocallyDismissed(false)}
              data-um-end="4" className="fixed bottom-4 end-4 z-[1000] min-h-11 rounded-xl bg-indigo-700 px-4 py-3 font-bold text-white shadow-2xl"
              data-allo-ui-modal="student-quiz-return"
          >
              {(t('quiz.live_student.return_to_quiz') || 'Return to live quiz')}
          </button>
      );
  }
  const styles = getModeStyles();
  const getTeamBadgeColor = (color) => {
      switch(color) {
          case 'Red': return 'bg-red-600 text-white';
          case 'Blue': return 'bg-blue-600 text-white';
          case 'Green': return 'bg-green-700 text-white';
          case 'Yellow': return 'bg-yellow-400 text-black';
          default: return 'bg-slate-600 text-white';
      }
  };
  const isRevealed = ['revealed', 'boss-defeated', 'class-defeated', 'battle-complete'].includes(phase);
  const battleEnded = mode === 'boss-battle' && ['boss-defeated', 'class-defeated', 'battle-complete'].includes(phase);
  const correctAnswerIndex = (isUnscoredLiveQuestion || isDisputedKey) ? -1 : resolveLiveQuizCorrectOptionIndex(currentQuestion, liveOptions);
  const isCorrect = isRevealed && hasAnswered && correctAnswerIndex >= 0 && selectedOptionIndex === correctAnswerIndex;
  // A receipt-only answer never reached the teacher, so it is never scored. For
  // single-answer choice items the student may still compare the choice kept on
  // this device with the revealed key; the wording says it was not recorded.
  const receiptSelfCheck = (() => {
      if (!isRevealed || !hasAnswered || deliveryStatus !== 'receipt' || isAdvancedLiveQuestion || isUnscoredLiveQuestion) return null;
      if (correctAnswerIndex < 0 || !Number.isInteger(selectedOptionIndex) || selectedOptionIndex < 0 || selectedOptionIndex >= liveOptions.length) return null;
      if (selectedOptionIndex === correctAnswerIndex) return { matched: true, text: t('quiz.live_student.self_check_matched') || 'Your answer matched the correct answer. It was not recorded because it did not reach your teacher.' };
      const optionLabel = (idx) => String.fromCharCode(65 + idx) + ' (' + liveOptions[idx] + ')';
      const params = { answer: optionLabel(correctAnswerIndex), choice: optionLabel(selectedOptionIndex) };
      return { matched: false, text: fillLiveCopy(t('quiz.live_student.self_check_different', params) || 'The correct answer was {answer}. You chose {choice}. This was not recorded.', params) };
  })();
  const submittedAdvancedAnswer = getLiveQuizSubmittedAnswer(submittedResponse);
  const advancedStatus = submittedAdvancedAnswer && typeof submittedAdvancedAnswer.status === 'string'
      ? submittedAdvancedAnswer.status
      : hasAnswered ? 'submitted' : 'no-response';
  const normalizedBossPhase = String(bossStats?.phaseName || 'watchful').trim().toLowerCase().replace(/\s+/g, '_');
  const bossPhaseId = ['watchful', 'enraged', 'final_form'].includes(normalizedBossPhase) ? normalizedBossPhase : 'watchful';
  const bossPhaseKey = `concept_quest.boss_phase_${bossPhaseId}`;
    const translatedBossPhase = t(bossPhaseKey);
    const bossPhaseLabel = translatedBossPhase && translatedBossPhase !== bossPhaseKey ? translatedBossPhase : { watchful: 'Watchful', enraged: 'Enraged', final_form: 'Final form' }[bossPhaseId];
  const bossGmEventText = bossStats?.gmEventKey ? t(`concept_quest.${bossStats.gmEventKey}`) : bossStats?.gmEvent;
  return (
    <div
        ref={quizRef}
        className={`fixed inset-0 z-[1000] ${styles.bg} flex flex-col animate-in slide-in-from-bottom duration-500 text-white font-sans motion-reduce:animate-none motion-reduce:transition-none`}
        data-ui-modals-surface="live-quiz" role="dialog"
        aria-modal="true"
        aria-labelledby="student-quiz-title"
        aria-describedby="student-quiz-question"
        data-allo-ui-modal="student-quiz"
        data-help-key="quiz_student_overlay"
        onKeyDown={(e) => {
            if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
            if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return;
            if (e.key !== 'Escape') return;
            try { if (e.target && typeof e.target.matches === 'function' && e.target.matches('select:open')) { e.stopPropagation(); return; } } catch (_) {}
            const openDetails = e.target && typeof e.target.closest === 'function' ? e.target.closest('details[open]') : null;
            if (openDetails && e.currentTarget.contains(openDetails)) {
                e.preventDefault();
                e.stopPropagation();
                openDetails.open = false;
                const sum = openDetails.querySelector(':scope > summary');
                if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
            }
        }}
    >
        <style>{UI_MODAL_A11Y_STYLES}</style>
        {submitError && (
            <p id="quiz-submit-error" role="alert" className="m-4 rounded-lg border border-red-300 bg-red-950 px-4 py-3 font-semibold text-white">
                {submitError}
            </p>
        )}
        <div ref={headerRef} style={botReserve ? { paddingInlineEnd: botReserve } : undefined} className="p-4 flex flex-wrap gap-3 justify-between items-start bg-black/20 backdrop-blur-md border-b border-white/10 shrink-0">
            {/* A floor, so a narrow header wraps instead of crushing the title. */}
            <div className="min-w-0 flex-1" style={{ minWidth: '9rem' }}>
                <h2 id="student-quiz-title" className={`font-black text-lg sm:text-xl uppercase tracking-wide ${styles.accent} flex items-center gap-2 drop-shadow-md`} data-help-key="quiz_student_mode_header">
                    <span aria-hidden="true">{styles.icon}</span>
                    <span>{(() => {
                        const modeKey = 'quiz.modes.' + String(mode || 'live-quiz').replace(/-/g, '_');
                        const translated = t(modeKey, { defaultValue: String(mode || 'live-quiz').replace(/-/g, ' ') });
                        return translated && translated !== modeKey ? translated : String(mode || 'live-quiz').replace(/-/g, ' ');
                    })()}</span>
                </h2>
                {teamColor && (
                    <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase mt-2 inline-block shadow-sm ${getTeamBadgeColor(teamColor)}`}>
                        {t('quiz.team_label', { color: teamColor })}
                    </span>
                )}
            </div>
             <div className="flex flex-col items-end">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">{t('quiz.question_label')}</span>
                <span className="text-3xl font-mono font-black text-white leading-none">
                    {receiptQuestionIndex + 1} <span className="text-lg text-white/80">/ {generatedContent?.data?.questions?.length || 0}</span>
                </span>
            </div>
        <button
            type="button"
            onClick={() => setIsLocallyDismissed(true)}
            className="shrink-0 min-h-11 rounded-lg border-2 border-white/70 bg-slate-950/90 px-3 py-2 text-sm font-bold text-white shadow-lg"
            aria-label={(t('quiz.live_student.minimize_aria') || 'Leave live quiz view')}
        >
            {(t('quiz.live_student.minimize') || 'Minimize')}
        </button>
        </div>
        {connectionStatus && (() => {
            const noticeMap = {
                connecting: t('live_connection.connecting'),
                retrying: t('live_connection.retrying'),
                failed: t('live_connection.failed'),
                access: t('live_connection.access'),
                sign_in: t('live_connection.sign_in'),
                'mailbox-stalled': t('live_connection.retrying'),
                'host-paused': (t('live_connection.host_paused') || 'Teacher connection paused — keeping your place while AlloFlow reconnects.'),
                'host-stale': (t('live_connection.host_stale') || 'Teacher status check is stale - the live session may still be connected. Your work stays on this device.')
            };
            const noticeText = _uimHasOwn(noticeMap, connectionStatus) ? noticeMap[connectionStatus] : null;
            if (!noticeText) return null;
            const canReconnect = ['retrying', 'failed', 'access', 'sign_in', 'mailbox-stalled'].includes(connectionStatus);
            const isHostNotice = connectionStatus === 'host-paused' || connectionStatus === 'host-stale';
            return (
                <div data-quiz-connection-notice={connectionStatus} className="shrink-0 flex flex-wrap items-center justify-center gap-2 border-b border-amber-300 bg-amber-50 px-4 py-2 text-center text-sm font-semibold text-amber-950">
                    <span role="status" aria-live="polite">{noticeText}</span>
                    {canReconnect && typeof onConnectionAction === 'function' && <button type="button" onClick={() => onConnectionAction('reconnect')} className="min-h-11 rounded-lg bg-amber-900 px-3 py-2 text-sm font-bold text-white hover:bg-amber-950">{t('live_connection.reconnect') || 'Reconnect'}</button>}
                    {isHostNotice && typeof onConnectionAction === 'function' && <button type="button" onClick={() => onConnectionAction('dismiss')} aria-label={(t('live_connection.dismiss_aria') || 'Dismiss teacher status warning')} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100">{(t('live_connection.dismiss') || 'Dismiss')}</button>}
                </div>
            );
        })()}
        <div className="flex-grow min-h-0 flex flex-col items-center justify-start p-4 sm:p-6 text-center overflow-y-auto">
            {battleEnded && <section aria-label={(t('quiz.live_student.battle_result') || 'Battle result')} className="mb-5 w-full max-w-3xl shrink-0 rounded-2xl border border-indigo-300 bg-indigo-950 p-5 text-start">
                <h3 className="text-2xl font-black text-white"><span role="status" aria-live="polite">{phase === 'boss-defeated' ? (t('quiz.live_student.class_victory') || 'Class victory!') : phase === 'battle-complete' ? (t('quiz.live_student.battle_complete') || 'Battle complete') : (t('quiz.live_student.regroup') || 'A chance to regroup')}</span></h3>
                <p className="mt-2 text-sm leading-relaxed text-indigo-100">{bossStats?.endReason === 'no-scored-items' ? (t('quiz.live_student.end_no_scored') || 'These questions were for discussion or teacher review. No battle score was assigned.') : bossStats?.endReason === 'questions-complete' ? (t('quiz.live_student.end_questions_complete') || 'All questions are complete. The result compares the percentage of health remaining; ties favor the class.') : phase === 'boss-defeated' ? (t('quiz.live_student.end_victory') || 'Your class defeated the monster together.') : (t('quiz.live_student.end_regroup') || 'Use the explanation below to plan your next attempt together.')}</p>
                <p className="mt-2 text-sm text-indigo-100">{(t('quiz.live_student.end_review_last') || 'Review the last question below. Your teacher can restart the battle.')}</p>
            </section>}
            {mode === 'boss-battle' && bossStats && (() => {
                const safeBossImage = _uimSafeImageUrl(bossStats.image);
                const bossMaxHp = Number.isFinite(Number(bossStats.maxHP)) && Number(bossStats.maxHP) > 0 ? Math.round(Number(bossStats.maxHP)) : 1;
                const bossCurHp = Math.min(bossMaxHp, Math.max(0, Number.isFinite(Number(bossStats.currentHP)) ? Math.round(Number(bossStats.currentHP)) : 0));
                const bossPct = Math.min(100, Math.max(0, Math.round((bossCurHp / bossMaxHp) * 100)));
                const classMaxHp = Number.isFinite(Number(bossStats.classMaxHP)) && Number(bossStats.classMaxHP) > 0 ? Math.round(Number(bossStats.classMaxHP)) : 100;
                const rawClassHp = bossStats.classHP != null && Number.isFinite(Number(bossStats.classHP)) ? Number(bossStats.classHP) : classMaxHp;
                const classCurHp = Math.min(classMaxHp, Math.max(0, Math.round(rawClassHp)));
                const classPct = Math.min(100, Math.max(0, Math.round((classCurHp / classMaxHp) * 100)));
                return (
                <div className="mb-5 w-full max-w-lg shrink-0 flex flex-col items-center animate-in fade-in zoom-in duration-700 motion-reduce:animate-none">
                     <div className={`relative mb-6 ${isRevealed && bossStats.lastDamage > 0 ? 'animate-shake motion-reduce:animate-none' : ''}`}>
                         {safeBossImage ? (
                             <img loading="lazy"
                                src={safeBossImage}
                                alt={t('quiz.boss.alt_text')}
                                className="w-32 h-32 md:w-48 md:h-48 object-contain pixelated drop-shadow-2xl"
                                style={{ imageRendering: 'pixelated' }}
                             />
                         ) : (
                             <div className="w-24 h-24 md:w-32 md:h-32 bg-red-900/50 rounded-full border-4 border-red-500/50 flex items-center justify-center text-4xl shadow-xl backdrop-blur-sm">
                                 {bossStats.isGenerating ? <RefreshCw aria-hidden="true" className="animate-spin text-red-400 motion-reduce:animate-none"/> : <span aria-hidden="true">👾</span>}
                             </div>
                         )}
                         {isRevealed && bossStats.lastDamage > 0 && (
                             <div role="status" className="absolute top-0 right-[-20px] text-red-300 font-black text-3xl animate-[bounce_0.5s_infinite] motion-reduce:animate-none z-20 stroke-white drop-shadow-md">
                                 -{bossStats.lastDamage}
                             </div>
                         )}
                     </div>
                     <div className="w-full">
                         <div className="mb-2 flex flex-wrap items-center justify-center gap-2 text-xs font-bold"><span className="rounded-full bg-red-950 px-2 py-1 text-red-200">{t('concept_quest.boss_phase', { phase: bossPhaseLabel })}</span><span className="rounded-full bg-yellow-950 px-2 py-1 text-yellow-200">{t('concept_quest.boss_mastery_streak', { count: bossStats.masteryStreak || 0 })}</span>{bossStats.lastComboBonus > 0 && <span className="rounded-full bg-purple-950 px-2 py-1 text-purple-200">⚡ {t('concept_quest.boss_combo_bonus', { bonus: bossStats.lastComboBonus })}</span>}</div>
                         <div className="flex justify-between text-xs font-bold text-slate-300 mb-1 uppercase tracking-wider">
                             <span>{fillLiveCopy(t('quiz.live_student.boss_hp', { name: bossStats.name || (t('quiz.live_student.boss_default_name') || 'Boss') }) || '{name} HP', { name: bossStats.name || (t('quiz.live_student.boss_default_name') || 'Boss') })}</span>
                             <span>{bossCurHp} / {bossMaxHp}</span>
                         </div>
                         <div className="w-full h-6 bg-slate-800 rounded-full overflow-hidden border-2 border-slate-700 relative shadow-inner">
                             <div
                                role="progressbar"
                                aria-label={fillLiveCopy(t('quiz.live_student.boss_health', { name: bossStats.name || (t('quiz.live_student.boss_default_name') || 'Boss') }) || '{name} health', { name: bossStats.name || (t('quiz.live_student.boss_default_name') || 'Boss') })}
                                aria-valuemin="0"
                                aria-valuemax={bossMaxHp}
                                aria-valuenow={bossCurHp}
                                aria-valuetext={fillLiveCopy(t('quiz.live_student.hp_valuetext', { cur: bossCurHp, max: bossMaxHp, pct: bossPct }) || '{cur} of {max} HP ({pct}%)', { cur: bossCurHp, max: bossMaxHp, pct: bossPct })}
                                className="h-full bg-gradient-to-r from-red-600 to-red-500 transition-all duration-500 ease-out motion-reduce:transition-none"
                                style={{ width: `${bossPct}%` }}
                             ></div>
                         </div>
                     </div>
                     <div className="w-full mt-3">
                         <div className="flex justify-between text-xs font-bold text-slate-300 mb-1 uppercase tracking-wider">
                             <span>{t('quiz.boss.class_hp') || 'Class HP'}</span>
                             <span>{classCurHp} / {classMaxHp}</span>
                         </div>
                         <div className="w-full h-5 bg-slate-800 rounded-full overflow-hidden border-2 border-slate-700 relative shadow-inner">
                             <div
                                role="progressbar"
                                aria-label={t('quiz.boss.class_hp') || 'Class HP'}
                                aria-valuemin="0"
                                aria-valuemax={classMaxHp}
                                aria-valuenow={classCurHp}
                                aria-valuetext={fillLiveCopy(t('quiz.live_student.hp_valuetext', { cur: classCurHp, max: classMaxHp, pct: classPct }) || '{cur} of {max} HP ({pct}%)', { cur: classCurHp, max: classMaxHp, pct: classPct })}
                                className="h-full bg-gradient-to-r from-green-600 to-emerald-500 transition-all duration-500 ease-out motion-reduce:transition-none"
                                style={{ width: `${classPct}%` }}
                             ></div>
                         </div>
                         {isRevealed && bossStats.lastClassDamage > 0 && (
                             <div role="status" className="text-orange-400 text-xs font-bold mt-1 animate-pulse motion-reduce:animate-none text-center">
                                 {t('quiz.boss.counter_attack_msg', { damage: bossStats.lastClassDamage })}
                             </div>
                         )}
                         {bossGmEventText && <p role="status" aria-live="polite" className="mt-2 rounded-lg border border-amber-400/40 bg-amber-950/70 p-2 text-center text-xs font-bold text-amber-100"><span aria-hidden="true">🎲 </span>{t('concept_quest.boss_teacher_gm', { event: bossGmEventText })}</p>}
                         {isRevealed && bossStats.roundFeedback && <details className="mt-2 rounded-lg bg-slate-800 p-2 text-start text-xs text-slate-200"><summary className="min-h-11 flex items-center cursor-pointer font-bold">{bossStats.roundFeedback.scoringPaused ? (t('quiz.live_student.battle_scoring_paused') || 'Battle scoring paused') : t('concept_quest.boss_round_recap', { accuracy: bossStats.roundFeedback.accuracy })}</summary>{bossStats.roundFeedback.explanation ? <div className="mt-1">{liveQuizMd().block(bossStats.roundFeedback.explanation)}</div> : <p className="mt-1">{t('concept_quest.boss_discuss_evidence')}</p>}</details>}
                     </div>
                </div>
                );
            })()}
            {mode === 'team-showdown' && quizState.teamScores && typeof quizState.teamScores === 'object' && Object.keys(quizState.teamScores).length > 0 && (
                <section
                    aria-label={(t('quiz.live_student.team_scoreboard_aria') || 'Team scoreboard')}
                    data-live-team-scoreboard="true"
                    className="mb-5 w-full max-w-2xl shrink-0 rounded-2xl border border-white/15 bg-black/30 p-3 text-start shadow-lg"
                >
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {['Red', 'Blue', 'Green', 'Yellow'].map((team) => {
                            const score = Math.max(0, Math.round(Number(quizState.teamScores?.[team]) || 0));
                            const roundPts = Math.max(0, Math.round(Number(quizState.lastRoundStats?.[team]?.points) || 0));
                            const isMine = teamColor === team;
                            return (
                                <div
                                    key={team}
                                    data-live-team-card={team}
                                    className={`rounded-xl px-3 py-2 text-center ${getTeamBadgeColor(team)} ${isMine ? 'ring-2 ring-white shadow-md' : 'opacity-90'}`}
                                >
                                    <div className="text-xs font-black uppercase tracking-wider">{t(`quiz.teams.${team.toLowerCase()}`)}</div>
                                    <div className="text-base font-mono font-black">{fillLiveCopy(t('quiz.live_student.team_points', { points: score }) || '{points} pts', { points: score })}</div>
                                    {isRevealed && roundPts > 0 && (
                                        <div className="mt-0.5 text-xs font-bold">{fillLiveCopy(t('quiz.live_student.team_round_gain', { points: roundPts }) || '+{points} this round', { points: roundPts })}</div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}
            <div className="shrink-0 bg-white/10 backdrop-blur-md p-5 md:p-8 rounded-3xl border border-white/10 shadow-2xl max-w-3xl w-full">
                {(() => {
                    const safeQuestionImage = _uimSafeImageUrl(currentQuestion?.imageUrl);
                    return safeQuestionImage ? (
                        <img
                            key={safeQuestionImage}
                            src={safeQuestionImage}
                            alt={String(currentQuestion.imageAlt || currentQuestion.question || t('quiz.question_image') || 'Question image')}
                            loading="eager"
                            decoding="async"
                            onLoad={(event) => { event.currentTarget.hidden = false; }}
                            onError={(event) => { event.currentTarget.hidden = true; }}
                            data-live-quiz-question-image="true"
                            className="mb-5 max-h-64 w-full rounded-2xl border border-white/20 bg-white object-contain shadow-lg"
                        />
                    ) : null;
                })()}
                <h3 id="student-quiz-question" aria-live="polite" aria-atomic="true" className="text-2xl md:text-4xl font-bold text-white leading-tight drop-shadow-sm" data-help-key="quiz_student_question">
                    {currentQuestion ? liveQuizMd().inline(currentQuestion.question) : t('quiz.loading_question')}
                </h3>
                {currentQuestion && showTranslated && currentQuestion.question_en && (
                    <p className="mt-3 text-base md:text-lg text-white/70 italic">
                        {liveQuizMd().inline(currentQuestion.question_en)}
                    </p>
                )}
            </div>
            {/* Phase C (poll subtype): Likert items render as a horizontal 1..N tick
                strip with low/high labels above the strip. submitQuizResponse(idx)
                writes the 0-based array index just like MCQ; the host synthesizes
                options=['1','2',...,'N'] so the wire format and rule-eval path
                stay uniform. Polls have NO correct answer, so revealed-state
                styling intentionally never shows a "right" tick. */}
            {isAdvancedLiveQuestion ? (
              <LiveAdvancedQuizResponse
                  question={currentQuestion}
                  questionType={questionType}
                  questionIndex={receiptQuestionIndex}
                  questionKey={responseAttemptKey}
                  phase={phase}
                  hasAnswered={hasAnswered}
                  onSubmit={submitQuizResponse}
              />
            ) : questionType === 'likert' ? (
              <div className="w-full max-w-3xl mt-8 px-4">
                <div className="flex justify-between text-xs md:text-sm font-bold text-white/80 mb-2 uppercase tracking-wider">
                  <span>{currentQuestion?.scale?.lowLabel || t('quiz.likert_strongly_disagree') || 'Strongly disagree'}</span>
                  <span>{currentQuestion?.scale?.highLabel || t('quiz.likert_strongly_agree') || 'Strongly agree'}</span>
                </div>
                <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.max(3, Math.min(7, Number(currentQuestion?.scale?.steps) || liveOptions.length || 5))}, minmax(0, 1fr))` }}>
                  {liveOptions.map((tickLabel, idx) => {
                    const isSelected = selectedOptionIndex === idx;
                    const isDisabled = hasAnswered || phase !== 'answering';
                    let btnClass = 'bg-white text-slate-800 border-slate-200 hover:border-purple-300 hover:bg-purple-50';
                    if (isSelected) btnClass = 'bg-purple-700 text-white border-purple-700 scale-[1.05] ring-4 ring-purple-300/40 z-10';
                    else if (isDisabled) btnClass = 'bg-slate-800 text-slate-300 border-slate-900 opacity-60 cursor-not-allowed';
                    return (
                      <button
                        type="button"
                        key={idx}
                        data-help-key="quiz_student_likert_tick"
                        data-autofocus={idx === 0 && !isDisabled ? 'true' : undefined}
                        onClick={() => submitQuizResponse(idx)}
                        disabled={isDisabled}
                        aria-pressed={isSelected}
                        aria-label={fillLiveCopy(t('quiz.live_student.tick_of', { value: tickLabel, total: liveOptions.length }) || '{value} of {total}', { value: tickLabel, total: liveOptions.length })}
                        className={`relative min-h-11 p-4 md:p-6 rounded-2xl font-black text-2xl md:text-3xl transition-all transform duration-200 motion-reduce:transition-none motion-reduce:transform-none shadow-xl border-b-4 active:border-b-0 active:translate-y-1 ${btnClass}`}
                      >
                        {tickLabel}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-4 text-center text-xs text-white/80 italic">
                  {t('quiz.no_right_answer') || 'There are no right or wrong answers here.'}
                </p>
              </div>
            ) : (
            <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 px-4">
                {liveOptions.map((option, idx) => {
                    const isSelected = selectedOptionIndex === idx;
                    const letter = String.fromCharCode(65 + idx);
                    const optionImageUrl = Array.isArray(currentQuestion?.optionImageUrls)
                        ? _uimSafeImageUrl(currentQuestion.optionImageUrls[idx])
                        : null;
                    const isDisabled = hasAnswered || phase !== 'answering';
                    let btnClass = 'bg-white text-slate-800 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50';
                    let letterClass = 'bg-indigo-100 text-indigo-700 border-indigo-200 group-hover:bg-white group-hover:border-indigo-300';
                    if (isRevealed && (isUnscoredLiveQuestion || isDisputedKey)) {
                        if (isSelected) {
                            btnClass = 'bg-purple-700 text-white border-purple-700 scale-[1.02] ring-4 ring-purple-300/40 z-10';
                            letterClass = 'bg-white text-purple-800 border-white';
                        } else {
                            btnClass = 'bg-slate-800 text-slate-300 border-slate-900 opacity-60';
                            letterClass = 'bg-slate-700 text-slate-300 border-slate-600';
                        }
                    } else if (isRevealed) {
                        if (idx === correctAnswerIndex) {
                            btnClass = 'bg-green-700 text-white border-green-800 ring-4 ring-green-700/30 z-10 scale-[1.02] shadow-xl';
                            letterClass = 'bg-white text-green-800 border-white';
                        } else if (isSelected && idx !== correctAnswerIndex) {
                            btnClass = 'bg-red-600 text-white border-red-600 opacity-90';
                            letterClass = 'bg-white text-red-700 border-white';
                        } else {
                            btnClass = 'bg-slate-800 text-slate-300 border-slate-900 opacity-50';
                            letterClass = 'bg-slate-700 text-slate-300 border-slate-600';
                        }
                    } else if (isSelected) {
                        btnClass = 'bg-yellow-400 text-indigo-900 border-yellow-600 scale-[1.02] ring-4 ring-yellow-200/50 z-10';
                        letterClass = 'bg-indigo-900 text-yellow-400 border-indigo-900';
                    } else if (isDisabled) {
                         btnClass = 'bg-slate-800 text-slate-300 border-slate-900 opacity-60 cursor-not-allowed';
                         letterClass = 'bg-slate-700 text-slate-300 border-slate-600';
                    }
                    const revealSrSuffix = isRevealed && !isUnscoredLiveQuestion && !isDisputedKey
                        ? (idx === correctAnswerIndex
                            ? '. ' + (t('quiz.live_student.option_correct_sr') || 'Correct answer')
                            : (isSelected ? '. ' + (t('quiz.live_student.option_needs_review_sr') || 'Needs another look') : ''))
                        : '';
                    return (
                        <button
                            type="button"
                            key={idx}
                            data-help-key="quiz_student_answer_option"
                            data-autofocus={idx === 0 && !isDisabled ? 'true' : undefined}
                            onClick={() => submitQuizResponse(idx)}
                            disabled={isDisabled}
                            aria-label={liveQuizMd().plain(option) + (showTranslated && currentQuestion?.options_en?.[idx] ? '. ' + liveQuizMd().plain(currentQuestion.options_en[idx]) : '') + revealSrSuffix}
                            aria-pressed={isSelected}
                            className={`
                                relative group overflow-hidden p-6 rounded-2xl font-bold text-lg md:text-xl transition-all transform duration-300 motion-reduce:transition-none motion-reduce:transform-none shadow-xl border-b-4 active:border-b-0 active:translate-y-1
                                ${btnClass}
                            `}
                        >
                            {optionImageUrl && (
                                <img
                                    src={optionImageUrl}
                                    alt=""
                                    aria-hidden="true"
                                    loading="eager"
                                    decoding="async"
                                    onError={(event) => { event.currentTarget.hidden = true; }}
                                    data-live-quiz-option-image={idx}
                                    className="relative z-10 mb-4 h-28 w-full rounded-xl border border-slate-200 bg-white object-contain md:h-36"
                                />
                            )}
                            <div className="flex items-center gap-4 relative z-10">
                                <div className={`
                                    w-12 h-12 rounded-full flex items-center justify-center font-black text-lg shrink-0 border-2 transition-colors motion-reduce:transition-none
                                    ${letterClass}
                                `}>
                                    {letter}
                                </div>
                                <div className="flex flex-col items-start gap-1 text-start leading-tight">
                                    <span>{liveQuizMd().inline(option)}</span>
                                    {showTranslated && currentQuestion?.options_en?.[idx] && (
                                        <span className="text-xs opacity-60 font-normal italic">
                                            {liveQuizMd().inline(currentQuestion.options_en[idx])}
                                        </span>
                                    )}
                                </div>
                            </div>
                            {isSelected && !isRevealed && (
                                <div className="absolute top-2 end-2 text-indigo-900 animate-in motion-reduce:animate-none zoom-in duration-300" aria-hidden="true">
                                    <CheckCircle2 size={24} aria-hidden="true" className="fill-white"/>
                                </div>
                            )}
                            {isRevealed && !isUnscoredLiveQuestion && idx === correctAnswerIndex && (
                                <div data-option-reveal-state="correct" className="absolute top-2 end-2 text-white animate-in motion-reduce:animate-none zoom-in duration-300">
                                    <CheckCircle2 size={24} aria-hidden="true" />
                                    {deliveryStatus !== 'receipt' && <span className="sr-only">{t('quiz.live_student.response_correct') || 'Correct response.'}</span>}
                                </div>
                            )}
                             {isRevealed && !isUnscoredLiveQuestion && isSelected && idx !== correctAnswerIndex && (
                                <div data-option-reveal-state="incorrect" className="absolute top-2 end-2 text-white animate-in motion-reduce:animate-none zoom-in duration-300">
                                    <XCircle size={24} aria-hidden="true" />
                                    {deliveryStatus !== 'receipt' && <span className="sr-only">{t('quiz.live_student.response_incorrect') || 'This response needs another look.'}</span>}
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>
            )}
            {phase === 'answering' && hasAnswered && confidenceEnabled && (
                <fieldset
                    className="mt-6 w-full max-w-2xl rounded-2xl border border-cyan-300/50 bg-cyan-950/60 px-5 py-4 text-start shadow-xl"
                    data-live-confidence-policy="true"
                >
                    <legend className="px-2 text-sm font-black text-white">{(t('quiz.live_student.confidence_legend') || 'How sure were you?')}</legend>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {[
                            ['knew', (t('quiz.live_student.confidence_knew') || 'I knew this')],
                            ['guessed', (t('quiz.live_student.confidence_guessed') || 'I made an informed guess')],
                            ['no-idea', (t('quiz.live_student.confidence_unsure') || 'I was not sure')],
                        ].map(([value, label]) => (
                            <button
                                key={value}
                                type="button"
                                aria-pressed={selectedConfidence === value}
                                onClick={() => submitQuizConfidence(value)}
                                className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-bold transition-colors motion-reduce:transition-none ${
                                    selectedConfidence === value
                                        ? 'border-cyan-200 bg-cyan-300 text-slate-950'
                                        : 'border-white/30 bg-white text-slate-900 hover:border-cyan-300'
                                }`}
                            >
                                <span aria-hidden="true" className="me-1.5">{selectedConfidence === value ? '✓' : '○'}</span>{label}
                            </button>
                        ))}
                    </div>
                    <p className="mt-2 text-xs text-cyan-100">{(t('quiz.live_student.confidence_help') || 'This helps your teacher spot secure knowledge and misconceptions. It never changes correctness or points.')}</p>
                    {selectedConfidence && (
                        <p role="status" aria-live="polite" className="mt-1.5 text-xs font-bold text-cyan-100">
                            {(t('quiz.live_student.confidence_saved') || 'Confidence saved.')}
                        </p>
                    )}
                </fieldset>
            )}
            {deliveryStatus === 'receipt' && phase === 'answering' && <button type="button" onClick={retryQuizResponse} className="mt-4 min-h-11 rounded-xl border border-cyan-200 bg-cyan-900 px-4 py-2 font-bold text-white">{(t('quiz.live_student.retry_send') || 'Retry sending answer')}</button>}
            {['idle', 'lobby'].includes(phase) && <p role="status" className="mt-6 rounded-xl bg-white/10 p-4 font-bold text-white">{(t('quiz.live_student.waiting_for_teacher') || 'Waiting for your teacher to start this question.')}</p>}
            {/* A column that never shrinks. As a shrinkable row, min-h-16 let the
                scroll container squeeze it to 64px, and its tall reveal content
                overflowed centred on that sliver: the result card slid behind
                the correct option and the explanation covered option D. */}
            <div className="mt-8 min-h-16 shrink-0 flex flex-col items-center justify-center gap-4 w-full mb-8">
                {phase === 'answering' && (
                    hasAnswered ? (
                        <div role="status" aria-live="polite" aria-atomic="true" className="bg-slate-900/80 backdrop-blur-md text-white px-6 py-3 rounded-full font-bold text-sm animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none flex items-center gap-3 border border-white/10 shadow-lg">
                           <span className="relative flex h-3 w-3">
                              <span aria-hidden="true" className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 motion-reduce:animate-none"></span>
                              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                            </span>
                           {deliveryStatus === 'sending' ? (t('quiz.live_student.sending') || 'Sending your response…') : deliveryStatus === 'receipt' ? (t('quiz.live_student.receipt_only') || 'Participation recorded. Your answer has not reached the teacher for scoring.') : t('quiz.status.answer_sent')}
                        </div>
                    ) : (
                        <div className="text-white/80 font-mono text-xs uppercase tracking-widest animate-pulse motion-reduce:animate-none">
                            {isAdvancedLiveQuestion ? (t('quiz.live_student.complete_and_submit') || 'Complete and submit your response') : t('quiz.status.choose_option')}
                        </div>
                    )
                )}
                {isRevealed && isUnscoredLiveQuestion && (
                    <div role="status" aria-live="polite" aria-atomic="true" className="flex flex-col gap-6 items-center w-full max-w-2xl animate-in slide-in-from-bottom-4 duration-500 motion-reduce:animate-none px-4">
                        <div className="w-full px-8 py-6 rounded-3xl font-bold text-lg shadow-xl flex items-center justify-center gap-4 border-2 border-purple-300 bg-purple-50 text-purple-900">
                            <span aria-hidden="true">🗣️</span>
                            <span>{hasAnswered ? (t('quiz.poll_completed') || 'Thanks for sharing your take.') : (t('quiz.live_student.poll_closed') || 'This opinion prompt has closed.')}</span>
                        </div>
                    </div>
                )}
                {isRevealed && !isUnscoredLiveQuestion && (!hasAnswered || deliveryStatus === 'receipt') && <p role="status" className="mb-4 rounded-xl border border-slate-400 bg-slate-800 p-4 text-slate-100">{deliveryStatus === 'receipt' ? (t('quiz.live_student.receipt_not_scored') || 'Your teacher received participation only. This answer was not scored.') : (t('quiz.live_student.no_answer_submitted') || 'No answer was submitted for this question. Review it with your class.')}{receiptSelfCheck && <span data-live-quiz-self-check={receiptSelfCheck.matched ? 'matched' : 'different'} className="mt-2 block font-semibold">{receiptSelfCheck.text}</span>}</p>}
                {isRevealed && isAdvancedLiveQuestion && hasAnswered && deliveryStatus !== 'receipt' && (
                    <div role="status" aria-live="polite" aria-atomic="true" className="flex w-full max-w-2xl items-center justify-center px-4">
                        <div className={`w-full rounded-3xl border-2 px-8 py-6 text-center text-lg font-bold shadow-xl ${
                            advancedStatus === 'correct'
                                ? 'border-green-300 bg-green-50 text-green-900'
                                : advancedStatus === 'partially-correct'
                                    ? 'border-amber-300 bg-amber-50 text-amber-950'
                                    : advancedStatus === 'incorrect'
                                        ? 'border-red-300 bg-red-50 text-red-900'
                                        : 'border-indigo-300 bg-indigo-50 text-indigo-950'
                        }`}>
                            {advancedStatus === 'correct'
                                ? (t('quiz.live_student.response_correct') || 'Correct response.')
                                : advancedStatus === 'partially-correct'
                                    ? (t('quiz.live_student.response_partial') || 'Partially correct response.')
                                    : advancedStatus === 'incorrect'
                                        ? (t('quiz.live_student.response_incorrect') || 'This response needs another look.')
                                        : advancedStatus === 'no-response'
                                            ? (t('quiz.live_student.response_none') || 'No response was submitted.')
                                            : (t('quiz.live_student.response_submitted') || 'Response submitted for review.')}
                        </div>
                    </div>
                )}
                {isRevealed && hasAnswered && deliveryStatus !== 'receipt' && !isUnscoredLiveQuestion && !isAdvancedLiveQuestion && !isDisputedKey && (
                    <div role="status" aria-live="polite" aria-atomic="true" className="flex flex-col gap-6 items-center w-full max-w-2xl animate-in slide-in-from-bottom-4 duration-500 motion-reduce:animate-none px-4">
                        <div className={`
                            w-full px-8 py-6 rounded-3xl font-black text-2xl shadow-2xl flex items-center justify-center gap-6 border-4 transform transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-105
                            ${isCorrect
                                ? 'bg-green-700 border-green-500 text-white ring-4 ring-green-700/30'
                                : 'bg-red-600 border-red-300 text-white ring-4 ring-red-500/30'}
                        `}>
                            {isCorrect ? <CheckCircle2 aria-hidden="true" size={40} className="fill-white text-green-700"/> : <XCircle aria-hidden="true" size={40} className="fill-white text-red-700"/>}
                            <div>
                                <div className="uppercase tracking-widest text-xs opacity-90 mb-1 font-medium">{t('quiz.result_label')}</div>
                                {mode === 'boss-battle' ? (
                                    bossStats?.roundFeedback?.scoringPaused
                                        ? (t('quiz.live_student.boss_scoring_paused_result') || 'Battle scoring paused — no health changed.')
                                        : isCorrect
                                            ? t('quiz.status.result_hit', { damage: bossStats?.lastDamage || 0 })
                                            : t('quiz.status.result_miss', { hp: bossStats?.lastClassDamage || 0 })
                                ) : mode === 'team-showdown' ? (
                                    isCorrect
                                        ? t('quiz.status.result_correct')
                                        : t('quiz.status.result_incorrect')
                                ) : (
                                    isCorrect ? t('quiz.status.result_correct') : t('quiz.status.result_incorrect')
                                )}
                            </div>
                        </div>
                    </div>
                )}
                {isRevealed && !isUnscoredLiveQuestion && <section aria-label={(t('quiz.live_student.answer_review') || 'Answer review')} data-quiz-answer-review="true" className="w-full max-w-2xl rounded-xl border border-indigo-300 bg-indigo-950 p-4 text-start text-indigo-100">
                    <h3 className="font-bold text-white">{(t('quiz.live_student.review_answer') || 'Review the answer')}</h3>
                    {isDisputedKey ? (
                        <p className="mt-2 text-sm">{(t('quiz.live_student.disputed_key_review') || 'Your teacher is reviewing this answer key.')}</p>
                    ) : (
                        <>
                            <p className="mt-2 text-sm">{liveQuizMd().inline(window.AlloModules?.QuizLiveAggregators?.describePresentationCorrectAnswer?.(currentQuestion || {})) || (t('quiz.live_student.discuss_with_teacher') || 'Discuss the response with your teacher.')}</p>
                            {(currentQuestion?.explanation || currentQuestion?.rationale) && <div className="mt-2 text-sm leading-relaxed">{liveQuizMd().block(currentQuestion.explanation || currentQuestion.rationale)}</div>}
                        </>
                    )}
                </section>}
                {isRevealed && hasAnswered && deliveryStatus !== 'receipt' && !isUnscoredLiveQuestion && !isAdvancedLiveQuestion && liveExplanation && (
                             <div className="bg-white/95 backdrop-blur-xl text-slate-800 p-6 rounded-3xl border border-white/20 shadow-2xl w-full max-w-2xl text-start relative overflow-hidden" data-quiz-explanation="true">
                                 <div className="absolute top-0 start-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
                                 <h4 className="text-xs font-black text-indigo-700 uppercase tracking-widest mb-3 flex items-center gap-2 border-b border-slate-100 pb-2">
                                     <Sparkles size={14} aria-hidden="true" className="fill-yellow-400 text-yellow-500"/> {(t('quiz.live_student.explanation') || 'Explanation')}
                                 </h4>
                                 {/* Shared light markdown when loaded; safe React JSX fallback (no dangerouslySetInnerHTML). */}
                                 {typeof window !== 'undefined' && window.AlloModules?.QuizView?.markdown ? <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed">{liveQuizMd().block(liveExplanation)}</div> : <div
                                    className="prose prose-sm max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap"
                                 >{_uimRenderSafeExplanation(liveExplanation)}</div>}
                                 {showTranslated && currentQuestion.factCheck_en && (
                                     <div className="mt-3 pt-3 border-t border-slate-200">
                                         <p className="text-xs text-slate-600 italic whitespace-pre-wrap">
                                             {liveQuizMd().inline(currentQuestion.factCheck_en)}
                                         </p>
                                     </div>
                                 )}
                             </div>
                )}
                {isRevealed && quizState.classExplainer && typeof quizState.classExplainer === 'object' && typeof quizState.classExplainer.text === 'string' && quizState.classExplainer.text.trim() && (
                    <section data-live-class-explainer="true" aria-label={(t('quiz.live_student.teacher_note_heading') || 'Teacher note for the class')} className="w-full max-w-2xl rounded-2xl border border-amber-300/60 bg-amber-950/80 p-4 text-start text-amber-50 shadow-lg">
                        <h4 className="text-xs font-black uppercase tracking-widest text-amber-200 mb-1.5">
                            {(t('quiz.live_student.teacher_note_heading') || 'Teacher note for the class')}
                        </h4>
                        <div className="text-sm leading-relaxed">
                            {liveQuizMd().block(boundedLiveQuizText(quizState.classExplainer.text, 2000))}
                        </div>
                    </section>
                )}
            </div>
        </div>

    </div>
  );
});

const TeacherGate = React.memo(({ isOpen, onClose, onUnlock }) => {
  const { t } = _useLang();
  const [passwordInput, setPasswordInput] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [blockedUntil, setBlockedUntil] = useState(0);
  const [clockNow, setClockNow] = useState(() => Date.now());
  const gateRef = useRef(null);
  const gateOpenRef = useRef(isOpen);
  const attemptRef = useRef(0);
  const closeGate = () => {
    attemptRef.current += 1;
    gateOpenRef.current = false;
    setBusy(false);
    setShowCode(false);
    if (typeof onClose === 'function') onClose();
  };
  useFocusTrap(gateRef, isOpen, closeGate);
  useEffect(() => {
    gateOpenRef.current = isOpen;
    if (!isOpen) {
      attemptRef.current += 1;
      setPasswordInput('');
      setShowCode(false);
      setError('');
      setBusy(false);
      setBlockedUntil(0);
    }
  }, [isOpen]);
  useEffect(() => {
    if (!isOpen || blockedUntil <= Date.now()) return undefined;
    const timer = setInterval(() => {
      const now = Date.now();
      setClockNow(now);
      if (now >= blockedUntil) clearInterval(timer);
    }, 250);
    return () => clearInterval(timer);
  }, [isOpen, blockedUntil]);
  if (!isOpen) return null;
  const retrySeconds = Math.max(0, Math.ceil((blockedUntil - clockNow) / 1000));
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy || retrySeconds > 0) return;
    const attemptId = ++attemptRef.current;
    const accessCode = window.AlloModules?.DeviceAccessCode;
    const submittedCode = passwordInput;
    setPasswordInput('');
    setBusy(true);
    setError('');
    try {
      if (!accessCode || typeof accessCode.verify !== 'function') {
        setError(t('modals.teacher_gate.checker_loading') || 'The access-code checker is still loading. Please try again.');
        return;
      }
      const result = await accessCode.verify(submittedCode);
      if (!gateOpenRef.current || attemptId !== attemptRef.current) return;
      if (result?.ok) {
        if (typeof onUnlock === 'function') onUnlock();
        closeGate();
        setError('');
        setBlockedUntil(0);
      } else if (result?.reason === 'backoff' || result?.retryAfterMs > 0) {
        const waitMs = Math.max(1000, Number(result.retryAfterMs) || 0);
        setClockNow(Date.now());
        setBlockedUntil(Date.now() + waitMs);
        setError(t('modals.teacher_gate.too_many_attempts') || 'Too many incorrect attempts. Please wait briefly before trying again.');
      } else {
        setError(result?.reason === 'not-configured'
          ? (t('modals.teacher_gate.not_configured') || 'No educator access code is configured on this device.')
          : (t('modals.teacher_gate.incorrect_code') || 'That access code is not correct.'));
      }
    } catch (_) {
      if (gateOpenRef.current && attemptId === attemptRef.current) {
        setError(t('modals.teacher_gate.check_failed') || 'The access code could not be checked on this device.');
      }
    } finally {
      if (gateOpenRef.current && attemptId === attemptRef.current) setBusy(false);
    }
  };
  return (
    <div ref={gateRef} data-ui-modals-surface="gate" className="fixed inset-0 z-[1000] bg-slate-900/95 backdrop-blur-sm flex items-center justify-center overflow-y-auto p-4 animate-in fade-in duration-300 motion-reduce:animate-none" role="dialog" aria-modal="true" aria-labelledby="teacher-gate-title" aria-describedby="teacher-gate-helper" data-allo-ui-modal="teacher-gate" data-help-key="teacher_gate_modal"
      onKeyDown={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) { e.stopPropagation(); return; } if (e.key === 'Escape' && e.target && typeof e.target.matches === 'function') { try { if (e.target.matches('select:open')) e.stopPropagation(); } catch (_) {} } }}>
      <style>{UI_MODAL_A11Y_STYLES}</style>
      <div className="my-auto max-h-[calc(100vh-2rem)] overflow-y-auto bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-sm w-full text-center border-4 border-indigo-100 relative transform transition-all animate-in zoom-in-95 motion-reduce:animate-none motion-reduce:transition-none">

        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-red-200 shadow-sm">
            <Lock aria-hidden="true" size={32} className="text-red-600" />
        </div>
        <h2 id="teacher-gate-title" className="text-2xl font-black text-slate-800 mb-2">{t('modals.teacher_gate.title') || 'Educator Access'}</h2>
        <p id="teacher-gate-helper" className="text-slate-600 mb-6 text-sm font-medium">{t('modals.teacher_gate.helper') || 'Enter your educator access code to continue.'}</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
                <label id="teacher-gate-access-code-label" htmlFor="teacher-gate-access-code" className="mb-2 block text-sm font-bold text-slate-700">
                    {t('modals.teacher_gate.access_code_placeholder') || 'Access code'}
                </label>
                <div className="flex items-stretch gap-2">
                    <input
                        id="teacher-gate-access-code"
                        type={showCode ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={passwordInput}
                        onChange={(e) => {
                            setPasswordInput(e.target.value);
                            setError('');
                        }}
                        placeholder={t('modals.teacher_gate.access_code_placeholder') || 'Access code'}
                        className={`min-h-11 flex-1 min-w-0 text-center text-lg p-3 border-2 rounded-xl focus:ring-4 transition-all motion-reduce:transition-none placeholder:text-slate-600 ${error ? 'border-red-400 bg-red-50 focus:ring-red-200 text-red-900' : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20 text-indigo-900'}`}
                        autoFocus
                        disabled={busy || retrySeconds > 0}
                        aria-invalid={Boolean(error)}
                        aria-labelledby="teacher-gate-access-code-label"
                        aria-describedby={error ? 'teacher-gate-helper teacher-gate-error' : 'teacher-gate-helper'}
                        data-help-key="teacher_gate_input"
                    />
                    <button
                        type="button"
                        data-teacher-gate-toggle-visibility="true"
                        aria-pressed={showCode}
                        aria-label={showCode ? (t('modals.teacher_gate.hide_code') || 'Hide access code') : (t('modals.teacher_gate.show_code') || 'Show access code')}
                        disabled={busy || retrySeconds > 0}
                        onClick={() => setShowCode((prev) => !prev)}
                        className="min-h-11 min-w-11 shrink-0 px-3 rounded-xl border-2 border-slate-300 bg-slate-50 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none"
                    >
                        {showCode ? (t('common.hide') || 'Hide') : (t('common.show') || 'Show')}
                    </button>
                </div>
                {error && (
                    <p id="teacher-gate-error" role="alert" className="text-xs font-bold text-red-700 mt-2 flex items-center justify-center gap-1">
                        <XCircle aria-hidden="true" size={12} /> {error}{retrySeconds > 0 ? ` (${retrySeconds}s)` : ''}
                    </p>
                )}
            </div>
            <button
                type="submit"
                disabled={busy || retrySeconds > 0 || !passwordInput}
                aria-busy={busy ? 'true' : undefined}
                className="w-full min-h-11 bg-indigo-600 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 text-white font-bold py-3 rounded-xl shadow-lg transition-all motion-reduce:transition-none active:scale-95 flex items-center justify-center gap-2"
                data-help-key="teacher_gate_unlock"
            >
                {busy
                  ? (t('modals.teacher_gate.checking') || 'Checking…')
                  : retrySeconds > 0
                    ? (t('modals.teacher_gate.try_again_in', { seconds: retrySeconds }) || `Try again in ${retrySeconds}s`)
                    : (t('modals.teacher_gate.unlock') || 'Unlock')}
            </button>
        </form>
        <button
            type="button"
            onClick={closeGate}
            data-um-end="4" className="absolute top-4 end-4 min-h-11 min-w-11 inline-flex items-center justify-center text-slate-700 hover:text-slate-900 transition-colors motion-reduce:transition-none p-2 rounded-full hover:bg-slate-100"
            style={{ minHeight: '44px', minWidth: '44px' }}
            aria-label={t('common.cancel') || 'Cancel'}
            data-alloflow-close-on-escape="true"
        >
            <X aria-hidden="true" size={20} />
        </button>
      </div>
    </div>
  );
});

var _uimRovingHorizontal = function(event) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  var isRtl = typeof document !== 'undefined' && ((document.documentElement && document.documentElement.dir === 'rtl') || (event.currentTarget && typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(event.currentTarget).direction === 'rtl'));
  var nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
  var prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
  if (event.key !== nextKey && event.key !== prevKey && event.key !== 'Home' && event.key !== 'End') return;
  var items = Array.prototype.slice.call(event.currentTarget.querySelectorAll('button:not([disabled])'));
  var idx = items.indexOf(document.activeElement);
  if (items.length < 2 || idx === -1) return;
  event.preventDefault();
  if (event.key === 'Home') items[0].focus();
  else if (event.key === 'End') items[items.length - 1].focus();
  else items[(idx + (event.key === nextKey ? 1 : -1) + items.length) % items.length].focus();
};
var _uimRovingVertical = function(event) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return;
  var items = Array.prototype.slice.call(event.currentTarget.querySelectorAll('button:not([disabled])'));
  var idx = items.indexOf(document.activeElement);
  if (items.length < 2 || idx === -1) return;
  event.preventDefault();
  if (event.key === 'Home') items[0].focus();
  else if (event.key === 'End') items[items.length - 1].focus();
  else items[(idx + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
};
const RoleSelectionModal = React.memo(({ onSelect, onGateRequired, onStartVoiceAccess }) => {
  const { t } = _useLang();
  const roleRef = useRef(null);
  const pendingTimerRef = useRef(null);
  useFocusTrap(roleRef, true);
  useEffect(() => () => {
    if (pendingTimerRef.current) {
      clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
  }, []);
  const handleRoleClick = (role, event) => {
    if (pendingTimerRef.current) return;
    const button = event && event.currentTarget;
    if (button) {
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      button.style.opacity = '0.72';
    }
    const restoreButton = () => {
      if (button && button.isConnected) {
        button.disabled = false;
        button.removeAttribute('aria-busy');
        button.style.opacity = '';
      }
    };
    pendingTimerRef.current = setTimeout(() => {
      pendingTimerRef.current = null;
      const selectRole = () => {
        const accessCodeRequired = typeof window !== 'undefined' && typeof window._alloEducatorAccessCodeRequired === 'function'
          ? window._alloEducatorAccessCodeRequired()
          : !!_getAppConfig()._cfg_validation_key;
        if (accessCodeRequired && ['teacher', 'parent', 'independent'].includes(role)) {
          restoreButton();
          if (typeof onGateRequired === 'function') onGateRequired(role);
        } else {
          restoreButton();
          if (typeof onSelect === 'function') onSelect(role);
        }
      };
      if (typeof React.startTransition === 'function') React.startTransition(selectRole);
      else selectRole();
    }, 80);
  };
  // The host remembers the last chosen role (executeRoleSelect writes it). Shown
  // as a badge on the matching card — a hint, never an auto-skip, because the
  // wizard is the only role chooser and never reopens after selection.
  const lastRole = (() => { try { return localStorage.getItem('alloflow_last_role'); } catch (_) { return null; } })();
  const lastTimeBadge = (role) => lastRole === role ? (
    <span className="text-xs font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 rounded-full px-2 py-0.5">
      {t('roles.last_time') || 'Last time'}
    </span>
  ) : null;
  const [micStatus, setMicStatus] = useState('idle');
  const micMountedRef = useRef(true);
  const micRecognitionRef = useRef(null);
  useEffect(() => {
      micMountedRef.current = true;
      return () => {
          micMountedRef.current = false;
          if (micRecognitionRef.current) {
              try { micRecognitionRef.current.abort(); } catch (_) {
                  try { micRecognitionRef.current.stop(); } catch (__) {}
              }
              micRecognitionRef.current = null;
          }
      };
  }, []);
  const handleMicCheck = async () => {
      if (micStatus === 'requesting' || micStatus === 'granted') return;
      if (typeof onStartVoiceAccess === 'function') {
          setMicStatus('requesting');
          try {
              // The host-owned coordinator is the only microphone owner on this
              // path. Resolve true only after continuous command listening starts.
              const started = await onStartVoiceAccess();
              if (!micMountedRef.current) return;
              setMicStatus(started === false ? 'denied' : 'granted');
          } catch (e) {
              warnLog("Unable to start Voice Access:", e);
              if (micMountedRef.current) setMicStatus('denied');
          }
          return;
      }
      // Safe legacy fallback: probe permission only when the host has not
      // supplied its global voice-session callback, and never bypass local-only speech policy.
      const localSpeechOnly = typeof window !== 'undefined' && (
          window.__alloOfflineOnly === true
          || window.AlloModules?.SpeechPolicy?.isLocalSpeechOnly?.() === true
      );
      if (localSpeechOnly) {
          setMicStatus('unsupported');
          return;
      }
      if (typeof window === 'undefined') { setMicStatus('unsupported'); return; }
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
          setMicStatus('unsupported');
          return;
      }
      setMicStatus('requesting');
      if (micRecognitionRef.current) {
          try { micRecognitionRef.current.abort(); } catch (_) {}
      }
      const recognition = new SpeechRecognition();
      micRecognitionRef.current = recognition;
      let startedOk = false;
      recognition.onstart = () => {
          startedOk = true;
          if (micMountedRef.current) setMicStatus('granted');
          try { recognition.stop(); } catch (_) {}
          if (micRecognitionRef.current === recognition) micRecognitionRef.current = null;
      };
      recognition.onerror = () => {
          if (micRecognitionRef.current === recognition) micRecognitionRef.current = null;
          if (!micMountedRef.current) return;
          setMicStatus('denied');
      };
      recognition.onend = () => {
          if (micRecognitionRef.current === recognition) micRecognitionRef.current = null;
          if (micMountedRef.current && !startedOk) {
              setMicStatus(prev => (prev === 'requesting' ? 'denied' : prev));
          }
      };
      try {
          recognition.start();
      } catch (e) {
          if (micRecognitionRef.current === recognition) micRecognitionRef.current = null;
          warnLog("Unhandled error:", e);
          if (micMountedRef.current) setMicStatus('denied');
      }
  };
  const roleCopy = (key, fallback) => {
      const value = t(key);
      return value && value !== key ? value : fallback;
  };
  // One line under every role card, not just Parent (2026-09-13: three cards had none and the
  // fourth made the others look unfinished). slate-600, because slate-500 falls under 4.5:1 on
  // the cards' hover tints (4.26:1 on indigo-50).
  const roleDescription = (key, fallback) => (
    <span className="text-xs leading-snug text-slate-600 text-center max-w-[13rem]">{roleCopy(key, fallback)}</span>
  );
  const usesGlobalVoiceAccess = typeof onStartVoiceAccess === 'function';
  const micStatusText = usesGlobalVoiceAccess
      ? micStatus === 'granted' ? roleCopy('roles.voice_access_active', 'Voice Access started') :
        micStatus === 'denied' ? roleCopy('roles.voice_access_denied', 'Voice Access could not start') :
        micStatus === 'requesting' ? roleCopy('roles.voice_access_starting', 'Starting Voice Access...') :
        roleCopy('roles.voice_access_enable', 'Enable Voice Access')
      : micStatus === 'granted' ? roleCopy('roles.mic_ready', 'Microphone Ready') :
        micStatus === 'unsupported' ? roleCopy('roles.voice_not_supported', 'Voice features are not supported in this browser.') :
        micStatus === 'denied' ? roleCopy('roles.mic_denied', 'Access Denied (Check Browser Settings)') :
        micStatus === 'requesting' ? roleCopy('roles.mic_requesting', 'Requesting Access...') :
        roleCopy('roles.mic_enable', 'Enable Microphone Access');
  return (
  <div
    ref={roleRef}
    data-ui-modals-surface="role-select" className="fixed inset-0 z-[300] bg-slate-900/90 backdrop-blur-md overflow-y-auto py-4 sm:py-8 px-4 animate-in fade-in duration-300 motion-reduce:animate-none"
    role="dialog"
    aria-modal="true"
    aria-labelledby="role-selection-title"
    aria-describedby="role-selection-description"
    data-allo-ui-modal="role-selection"
  >
    <style>{UI_MODAL_A11Y_STYLES}</style>
    <div className="min-h-full flex items-center justify-center">
    <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-3xl w-full text-center border-4 border-indigo-100 transform transition-all animate-in zoom-in-95 duration-300 motion-reduce:animate-none motion-reduce:transition-none relative">
      <div className="flex justify-end mb-2">
          <UiLanguageSelector />
      </div>
      <div className="flex justify-center mb-6">
        <div className="bg-indigo-100 p-4 rounded-full shadow-inner" aria-hidden="true">
           <Layers size={48} aria-hidden="true" className="text-indigo-700" />
        </div>
      </div>
      <h2 id="role-selection-title" className="text-3xl font-black text-slate-800 mb-2 tracking-tight">{roleCopy('roles.title', 'Welcome to AlloFlow')}</h2>
      <p id="role-selection-description" className="text-slate-600 mb-8 font-medium">{roleCopy('roles.subtitle', 'How will you be using the app today?')}</p>
      <div data-role-selection-grid="true" onKeyDown={_uimRovingHorizontal} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <button
            type="button"
            onClick={(event) => handleRoleClick('student', event)}
            className="flex flex-col items-center h-full justify-start gap-3 p-6 rounded-xl border-2 border-slate-100 hover:border-teal-400 hover:bg-teal-50 transition-all motion-reduce:transition-none group shadow-sm hover:shadow-md active:scale-95 motion-reduce:transform-none focus:ring-4 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
            data-help-key="role_student"
        >
            <div className="bg-teal-100 text-teal-700 p-4 rounded-full group-hover:scale-110 transition-transform motion-reduce:transition-none motion-reduce:transform-none group-hover:rotate-12" aria-hidden="true">
                <GraduationCap size={32} aria-hidden="true" />
            </div>
            <span className="font-bold text-slate-700 group-hover:text-teal-700">{roleCopy('roles.student', 'Student')}</span>
            {roleDescription('roles.student_description', 'Join your class and learn with a private codename.')}
            {lastTimeBadge('student')}
        </button>
        <button
            type="button"
            onClick={(event) => handleRoleClick('teacher', event)}
            className="flex flex-col items-center h-full justify-start gap-3 p-6 rounded-xl border-2 border-slate-100 hover:border-indigo-400 hover:bg-indigo-50 transition-all motion-reduce:transition-none group shadow-sm hover:shadow-md active:scale-95 motion-reduce:transform-none focus:ring-4 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
            data-help-key="role_teacher"
        >
            <div className="bg-indigo-100 text-indigo-700 p-4 rounded-full group-hover:scale-110 transition-transform motion-reduce:transition-none motion-reduce:transform-none group-hover:-rotate-12" aria-hidden="true">
                <School size={32} aria-hidden="true" />
            </div>
            <span className="font-bold text-slate-700 group-hover:text-indigo-700">{roleCopy('roles.teacher', 'Teacher')}</span>
            {roleDescription('roles.teacher_description', 'Build accessible lessons and adapt materials for your class.')}
            {lastTimeBadge('teacher')}
        </button>
        <button
            type="button"
            onClick={(event) => handleRoleClick('parent', event)}
            className="flex flex-col items-center h-full justify-start gap-3 p-6 rounded-xl border-2 border-slate-100 hover:border-orange-400 hover:bg-orange-50 transition-all motion-reduce:transition-none group shadow-sm hover:shadow-md active:scale-95 motion-reduce:transform-none focus:ring-4 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
            data-help-key="role_parent"
        >
            <div className="bg-orange-100 text-orange-800 p-4 rounded-full group-hover:scale-110 transition-transform motion-reduce:transition-none motion-reduce:transform-none group-hover:rotate-12" aria-hidden="true">
                <Heart size={32} aria-hidden="true" />
            </div>
            <span className="font-bold text-slate-700 group-hover:text-orange-700">{roleCopy('roles.parent', 'Parent')}</span>
            {roleDescription('parent_mode.role_description', 'Support learning at home with family-friendly tools.')}
            {lastTimeBadge('parent')}
        </button>
        <button
            type="button"
            onClick={(event) => handleRoleClick('independent', event)}
            className="flex flex-col items-center h-full justify-start gap-3 p-6 rounded-xl border-2 border-slate-100 hover:border-cyan-400 hover:bg-cyan-50 transition-all motion-reduce:transition-none group shadow-sm hover:shadow-md active:scale-95 motion-reduce:transform-none focus:ring-4 focus:ring-cyan-500 focus:ring-offset-2 focus:outline-none"
            data-help-key="role_independent"
        >
            <div className="bg-cyan-100 text-cyan-800 p-4 rounded-full group-hover:scale-110 transition-transform motion-reduce:transition-none motion-reduce:transform-none group-hover:rotate-12" aria-hidden="true">
                <UserCircle2 size={32} aria-hidden="true" />
            </div>
            <span className="font-bold text-slate-700 group-hover:text-cyan-700">{roleCopy('roles.independent', 'Independent Learner')}</span>
            {roleDescription('roles.independent_description', 'Study at your own pace with progress tracking and no class to join.')}
            {lastTimeBadge('independent')}
        </button>
      </div>
      <div className="border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-600 uppercase tracking-widest font-bold mb-2">{usesGlobalVoiceAccess ? roleCopy('roles.voice_access_setup', 'Voice Access') : roleCopy('roles.mic_setup', 'Optional Setup')}</p>
          <button
            type="button"
            onClick={handleMicCheck}
            disabled={micStatus === 'granted' || micStatus === 'requesting'}
            aria-busy={micStatus === 'requesting'}
            aria-describedby="role-mic-status"
            data-help-key="role_voice_access"
            className={`min-h-11 flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg text-xs font-bold transition-all motion-reduce:transition-none ${
                micStatus === 'granted' ? 'bg-green-100 text-green-800 cursor-default' :
                micStatus === 'denied' || micStatus === 'unsupported' ? 'bg-red-50 text-red-800 border border-red-200' :
                micStatus === 'requesting' ? 'bg-slate-100 text-slate-700' :
                'bg-white border border-slate-400 text-slate-700 hover:bg-slate-50 hover:text-indigo-700'
            }`}
          >
              {micStatus === 'granted' ? <CheckCircle aria-hidden="true" size={14} /> :
               micStatus === 'denied' || micStatus === 'unsupported' ? <XCircle aria-hidden="true" size={14} /> :
               micStatus === 'requesting' ? <RefreshCw aria-hidden="true" size={14} className="animate-spin motion-reduce:animate-none"/> :
               <Mic aria-hidden="true" size={14} />}
              <span>{micStatusText}</span>
          </button>
          <p id="role-mic-status" className="sr-only" role="status" aria-live="polite" aria-atomic="true">
              {micStatus === 'idle' ? '' : micStatusText}
          </p>
          {micStatus === 'idle' && (
              <p id="role-mic-tip" className="text-xs text-slate-600 mt-2">
                  {usesGlobalVoiceAccess
                    ? roleCopy('roles.voice_access_tip', 'Your browser or operating system may ask for microphone activation once. After permission, continuous voice command listening starts. Voice Access is optional; touch, pointer, and keyboard remain available.')
                    : roleCopy('roles.mic_tip', 'Recommended: Click above to prevent interruptions later.')}
              </p>
          )}
      </div>
    </div>
    </div>
  </div>
  );
});

const StudentEntryModal = React.memo(({ isOpen, onClose, onConfirm }) => {
  const { t } = _useLang();
  const [adjIndex, setAdjIndex] = useState(0);
  const [animalIndex, setAnimalIndex] = useState(0);
  const entryRef = useRef(null);
  const safeOnClose = useCallback(() => { if (typeof onClose === 'function') onClose(); }, [onClose]);
  useFocusTrap(entryRef, isOpen, onClose);
  const rawAdjectives = t('codenames.adjectives', { returnObjects: true });
  const rawAnimals = t('codenames.animals', { returnObjects: true });
  const choices = raw => Array.isArray(raw)
    ? [...new Set(raw.filter(word => typeof word === 'string').map(word => word.trim()).filter(Boolean))]
    : [];
  const adjectives = useMemo(() => choices(rawAdjectives), [rawAdjectives]);
  const animals = useMemo(() => choices(rawAnimals), [rawAnimals]);
  const selectedAdj = adjectives[adjIndex] || adjectives[0] || '';
  const selectedAnimal = animals[animalIndex] || animals[0] || '';
  const randomizeName = useCallback(() => {
    if (adjectives.length && animals.length) {
      setAdjIndex(Math.floor(Math.random() * adjectives.length));
      setAnimalIndex(Math.floor(Math.random() * animals.length));
    }
  }, [adjectives.length, animals.length]);
  const initialized = useRef(false);
  useEffect(() => {
    if (isOpen && !initialized.current && adjectives.length && animals.length) {
      initialized.current = true;
      randomizeName();
    }
  }, [isOpen, randomizeName, adjectives.length, animals.length]);
  const getFullName = () => `${selectedAdj} ${selectedAnimal}`;
  const handleConfirm = (mode) => {
    if (selectedAdj && selectedAnimal && typeof onConfirm === 'function') {
      onConfirm(getFullName(), mode);
    }
  };
  // Student Entry is a required learner setup surface, so it contributes its
  // own semantic command scope instead of asking voice users to operate the
  // two visual select controls. The scope never exposes the generated
  // codename in command snapshots or spoken narration; it stays visible on
  // this device and reaches the host only through the existing onConfirm path.
  const studentEntryVoiceRef = useRef(null);
  studentEntryVoiceRef.current = {
    isOpen: !!isOpen,
    codenameReady: !!(selectedAdj && selectedAnimal),
    randomize: randomizeName,
    startNew: () => handleConfirm('new'),
    cancel: safeOnClose,
  };
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return undefined;
    const commands = window.AlloModules && window.AlloModules.AlloCommands;
    if (!commands || typeof commands.registerCommandScope !== 'function') return undefined;
    return commands.registerCommandScope({
      id: 'student-entry',
      priority: 120,
      isActive: () => !!(studentEntryVoiceRef.current && studentEntryVoiceRef.current.isOpen),
      getCapabilities: () => ({
        semanticStudentSetup: true,
        canRandomizeCodename: true,
        canStartNewWork: !!(studentEntryVoiceRef.current && studentEntryVoiceRef.current.codenameReady),
        canCancel: true,
      }),
      // Deliberately omit the adjective/animal. Debug and command state must
      // not become a second persistence or disclosure path for learner IDs.
      getState: () => ({
        phase: 'codename',
        codenameReady: !!(studentEntryVoiceRef.current && studentEntryVoiceRef.current.codenameReady),
      }),
      getCommands: () => [
        { id: 'student_entry_describe', risk: 'none', confirmation: 'never', label: t('modals.entry.cmd_describe') || 'Describe student setup' },
        { id: 'student_entry_list_actions', risk: 'none', confirmation: 'never', label: t('modals.entry.cmd_list_actions') || 'List student setup actions' },
        { id: 'student_entry_randomize_codename', risk: 'state-change', confirmation: 'never', label: t('modals.entry.cmd_randomize_codename') || 'Choose a different private codename' },
        {
          id: 'student_entry_start_new_work',
          risk: 'state-change',
          confirmation: 'always',
          label: t('modals.entry.cmd_start_new_work') || 'Start a new learner workspace',
          confirmMessage: t('modals.entry.cmd_start_new_work_confirm') || 'Start a new learner workspace using the private codename shown on this device?',
        },
        { id: 'student_entry_cancel', risk: 'state-change', confirmation: 'never', label: t('modals.entry.cmd_cancel') || 'Return to role selection' },
      ],
      parse: (value) => {
        const text = String(value || '').toLowerCase().replace(/[^a-z0-9\s'-]/g, ' ').replace(/\s+/g, ' ').trim();
        if (/^(?:where am i|describe (?:this|the current) screen|what screen is this|describe student setup)$/.test(text)) return { commandId: 'student_entry_describe', confidence: 1 };
        if (/^(?:what can i do(?: here)?|list (?:available )?actions|list my choices|what are my choices|help)$/.test(text)) return { commandId: 'student_entry_list_actions', confidence: 1 };
        if (/^(?:randomize|change|choose|give me)(?: (?:a|the))? (?:different |new )?(?:private )?codename$/.test(text) || /^(?:different|new) codename$/.test(text)) return { commandId: 'student_entry_randomize_codename', confidence: 1 };
        if (/^(?:start|begin)(?: my| a)? new (?:work|workspace|project)$/.test(text) || /^(?:use|choose) this codename$/.test(text) || /^(?:continue|start learning)$/.test(text)) return { commandId: 'student_entry_start_new_work', confidence: 1 };
        if (/^(?:cancel|go back|back|return to role selection|close (?:this|the) (?:screen|dialog))$/.test(text)) return { commandId: 'student_entry_cancel', confidence: 1 };
        return null;
      },
      execute: (commandId) => {
        const current = studentEntryVoiceRef.current;
        if (!current || !current.isOpen) return { ok: false, narration: 'Student setup is no longer open.' };
        if (commandId === 'student_entry_describe') return { ok: true, narration: 'Student setup is open. A private codename has been generated on this device. You can choose a different codename, start new work, or go back.' };
        if (commandId === 'student_entry_list_actions') return { ok: true, narration: 'Available actions: choose a different codename, start new work, or go back.' };
        if (commandId === 'student_entry_randomize_codename') {
          current.randomize();
          return { ok: true, narration: 'A different private codename is now shown on this device.' };
        }
        if (commandId === 'student_entry_start_new_work') {
          if (!current.codenameReady) return { ok: false, narration: 'The private codename is still being prepared. Try again in a moment.' };
          current.startNew();
          return { ok: true, narration: 'New learner workspace started.' };
        }
        if (commandId === 'student_entry_cancel') {
          current.cancel();
          return { ok: true, narration: 'Returned to role selection.' };
        }
        return { ok: false, narration: 'That student setup action is not available.' };
      },
    });
  }, [isOpen]);
  // New English wording, without dropping a pack's existing translation of the old key.
  const entryFresh = (key, oldKey, oldEnglish, english) => {
    const read = (k) => { try { const v = k ? t(k) : ''; return typeof v === 'string' && v && v !== k ? v : ''; } catch (_) { return ''; } };
    const old = read(oldKey);
    const kept = old && old !== oldEnglish ? old : '';
    const fresh = read(key);
    // A pack without the new key gets its English from ui_strings: keep that pack's old translation.
    if (fresh && fresh !== oldKey && (fresh !== english || !kept)) return fresh;
    return kept || english;
  };
  if (!isOpen) return null;
  return (
    <div
        ref={entryRef}
        data-ui-modals-surface="login" className="fixed inset-0 z-[300] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center overflow-y-auto p-4 animate-in fade-in duration-300 motion-reduce:animate-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-entry-title"
        aria-describedby="student-entry-description"
        data-allo-ui-modal="student-entry"
    >
      <style>{UI_MODAL_A11Y_STYLES}</style>
      <div
        onKeyDown={(e) => {
          if (e.key === 'Escape' && e.target && typeof e.target.matches === 'function') {
            try { if (e.target.matches('select:open')) e.stopPropagation(); } catch (_) {}
          }
        }}
        className="my-auto max-h-[calc(100vh-2rem)] overflow-y-auto bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-md w-full text-center border-4 border-indigo-100 transform transition-all animate-in zoom-in-95 duration-300 motion-reduce:animate-none motion-reduce:transition-none relative">
        <button
            type="button"
            onClick={onClose}
            data-um-end="4" className="absolute top-4 end-4 min-h-11 min-w-11 inline-flex items-center justify-center p-2 rounded-full text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors motion-reduce:transition-none"
            style={{ minHeight: '44px', minWidth: '44px' }}
            aria-label={t('common.close') || 'Close'}
            data-alloflow-close-on-escape="true"
        >
            <X aria-hidden="true" size={20} />
        </button>
        <h2 id="student-entry-title" className="text-2xl font-black text-slate-800 mb-2">{t('wizard.step_codename') || 'Pick Your Codename!'}</h2>
        <p id="student-entry-description" className="text-slate-600 mb-6 font-medium">{entryFresh('modals.student_entry_pick', 'modals.student_entry_sub', 'Enter your Class Codename or Nickname to begin.', 'Choose two words to make your codename.')}</p>
        <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 mb-6">
            <div className="grid grid-cols-1 gap-3 mb-4 sm:grid-cols-2">
                <label className="text-start text-xs font-bold text-indigo-900">
                    <span className="mb-1 block">{t('modals.entry.select_adjective') || 'Select adjective'}</span>
                    <select
                        value={selectedAdj}
                        data-autofocus="true"
                        onChange={(e) => setAdjIndex(e.target.selectedIndex)}
                        className="w-full min-h-11 p-2 rounded-lg border border-indigo-200 text-indigo-900 font-bold text-sm cursor-pointer"
                        aria-label={t('modals.entry.select_adjective') || 'Select adjective'}
                        data-help-key="entry_adjective"
                    >
                        {adjectives.map((adj, i) => (
                            <option key={i} value={adj}>{adj}</option>
                        ))}
                    </select>
                </label>
                <label className="text-start text-xs font-bold text-indigo-900">
                    <span className="mb-1 block">{t('modals.entry.select_animal') || 'Select animal'}</span>
                    <select
                        value={selectedAnimal}
                        onChange={(e) => setAnimalIndex(e.target.selectedIndex)}
                        className="w-full min-h-11 p-2 rounded-lg border border-indigo-200 text-indigo-900 font-bold text-sm cursor-pointer"
                        aria-label={t('modals.entry.select_animal') || 'Select animal'}
                        data-help-key="entry_animal"
                    >
                        {animals.map((anim, i) => (
                            <option key={i} value={anim}>{anim}</option>
                        ))}
                    </select>
                </label>
            </div>
            <p className="m-0 mb-1 text-start text-xs font-bold text-indigo-900">{entryFresh('modals.entry.your_codename', '', '', 'Your codename')}</p>
            <div className="flex items-center justify-between bg-white p-3 rounded-xl shadow-sm border border-indigo-100">
                <div className="min-w-0 flex-grow break-words text-start text-xl font-black text-indigo-700 tracking-tight me-2" role="status" aria-live="polite" aria-atomic="true">
                    {selectedAdj} {selectedAnimal}
                </div>
                <button
                    type="button"
                    onClick={randomizeName}
                    className="min-h-11 min-w-11 inline-flex items-center justify-center p-2 bg-indigo-100 text-indigo-700 rounded-full hover:bg-indigo-200 hover:scale-110 motion-reduce:hover:scale-100 transition-all motion-reduce:transition-none shrink-0"
                    style={{ minHeight: '44px', minWidth: '44px' }}
                    title={t('modals.entry.randomize_codename') || 'Randomize codename'}
                    aria-label={t('modals.entry.randomize_codename') || 'Randomize codename'}
                    data-help-key="entry_randomize_btn"
                >
                    <RefreshCw aria-hidden="true" size={18} />
                </button>
            </div>
        </div>
        <p className="text-xs text-slate-700 font-bold flex items-center justify-center gap-1 mb-6">
            <ShieldCheck aria-hidden="true" size={12} className="text-green-600"/> {t('entry.warning') || 'Private codename — never enter your real name.'}
        </p>
        <div data-student-entry-actions="true" onKeyDown={_uimRovingVertical} className="flex flex-col gap-3">
            <button
                type="button"
                onClick={() => handleConfirm('new')}
                disabled={!selectedAdj || !selectedAnimal}
                className="w-full min-h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg transition-all motion-reduce:transition-none active:scale-95 motion-reduce:transform-none flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                data-help-key="entry_start_new"
            >
                <Sparkles aria-hidden="true" size={18} className="text-yellow-400 fill-current" /> {entryFresh('entry.start_plain', 'entry.start', 'Start New Adventure', 'Start')}
            </button>
            <button
                type="button"
                onClick={() => handleConfirm('load')}
                disabled={!selectedAdj || !selectedAnimal}
                className="w-full min-h-11 bg-white border-2 border-slate-300 text-slate-700 hover:border-indigo-400 hover:text-indigo-700 font-bold py-2.5 rounded-xl transition-all motion-reduce:transition-none active:scale-95 motion-reduce:transform-none flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                data-help-key="entry_load_exist"
            >
                <Upload aria-hidden="true" size={16} /> {t('entry.load') || 'Load Saved Work'}
            </button>
        </div>
        <button type="button" onClick={onClose} className="mt-4 min-h-6 inline-flex items-center px-3 text-sm text-slate-700 hover:text-slate-900 underline rounded" style={{ minHeight: '44px' }}>{t('common.cancel') || 'Cancel'}</button>
      </div>
    </div>
  );
});

const StudentWelcomeModal = React.memo(({ isOpen, onClose, onUpload }) => {
  const { t } = _useLang();
  const welcomeRef = useRef(null);
  const safeOnClose = useCallback(() => { if (typeof onClose === 'function') onClose(); }, [onClose]);
  useFocusTrap(welcomeRef, isOpen, onClose);
  if (!isOpen) return null;
  return (
    <div
        ref={welcomeRef}
        data-ui-modals-surface="info" className="fixed inset-0 z-[300] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center overflow-y-auto p-4 animate-in fade-in duration-300 motion-reduce:animate-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-welcome-title"
        aria-describedby="student-welcome-description"
        data-allo-ui-modal="student-welcome"
        onKeyDown={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) { e.stopPropagation(); return; } if (e.key === 'Escape' && e.target && typeof e.target.matches === 'function') { try { if (e.target.matches('select:open')) e.stopPropagation(); } catch (_) {} } }}
    >
      <style>{UI_MODAL_A11Y_STYLES}</style>
      <div className="my-auto max-h-[calc(100vh-2rem)] overflow-y-auto bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-md w-full text-center border-4 border-teal-100 transform transition-all animate-in zoom-in-95 duration-300 motion-reduce:animate-none motion-reduce:transition-none relative">
        <button
            type="button"
            onClick={safeOnClose}
            data-um-end="4" className="absolute top-4 end-4 min-h-11 min-w-11 inline-flex items-center justify-center p-2 rounded-full text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors motion-reduce:transition-none"
            style={{ minHeight: '44px', minWidth: '44px' }}
            aria-label={t('welcome.close_aria') || 'Close welcome dialog'}
            data-alloflow-close-on-escape="true"
        >
            <X aria-hidden="true" size={20} />
        </button>
        <div className="flex justify-center mb-6">
          <div className="bg-teal-100 p-4 rounded-full shadow-inner" aria-hidden="true">
             <FolderOpen aria-hidden="true" size={48} className="text-teal-700" />
          </div>
        </div>
        <h2 id="student-welcome-title" className="text-2xl font-black text-slate-800 mb-2">{t('modals.student_welcome') || 'Welcome Back!'}</h2>
        <p id="student-welcome-description" className="text-slate-600 mb-8 font-medium">{t('welcome.prompt') || 'Load a saved project file or jump right in.'}</p>
        <div data-student-welcome-actions="true" onKeyDown={_uimRovingVertical} className="space-y-3">
            <button
                type="button"
                data-autofocus="true"
                onClick={() => {
                    if (typeof onUpload === 'function') onUpload();
                    safeOnClose();
                }}
                className="w-full min-h-11 flex items-center justify-center gap-3 p-4 rounded-xl bg-teal-700 text-white font-bold hover:bg-teal-800 transition-all motion-reduce:transition-none motion-reduce:transform-none shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95"
                data-help-key="welcome_load_btn"
            >
                <Upload aria-hidden="true" size={20} /> {t('welcome.load') || 'Load Saved Project'}
            </button>
            <button
                type="button"
                onClick={safeOnClose}
                className="w-full min-h-11 p-3 rounded-xl text-slate-700 font-bold hover:bg-slate-100 transition-colors motion-reduce:transition-none active:scale-95 motion-reduce:transform-none"
                data-help-key="welcome_skip_btn"
            >
                {t('welcome.skip') || 'Start Fresh'}
            </button>
        </div>
      </div>
    </div>
  );
});

if (typeof window !== 'undefined') {
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.StudentQuizOverlay = StudentQuizOverlay;
  window.AlloModules.TeacherGate = TeacherGate;
  window.AlloModules.RoleSelectionModal = RoleSelectionModal;
  window.AlloModules.StudentEntryModal = StudentEntryModal;
  window.AlloModules.StudentWelcomeModal = StudentWelcomeModal;
  window.AlloModules.UIModalsModule = true;
  console.log('[UIModalsModule] 5 components registered');
}
