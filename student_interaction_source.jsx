var _alloW2PropT = null;
function _alloW2T(key, fallback, params) {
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
// Student Interaction Components — extracted from AlloFlowANTI.txt

// ═══ StudentSubmitModal (lines 5776-5961) ═══
const StudentInteractionThemeFallbackContext = (typeof window !== 'undefined' && window.React && window.React.createContext)
  ? window.React.createContext({ theme: 'light', colorOverlay: 'none' })
  : null;
const StudentInteractionLangFallbackContext = (typeof window !== 'undefined' && window.React && window.React.createContext)
  ? window.React.createContext({ t: (k) => k })
  : null;
const _SI_CRISIS_SELF_RE = /\b(?:kill\s+my\s*self|end\s+my\s+life|want\s+to\s+die|wanna\s+die|don['’]?t\s+want\s+to\s+live|better\s+off\s+dead|commit\s+suicide|suicid\w*|hurt\s+my\s*self|harm(?:ing)?\s+my\s*self|self[\s-]?harm|cut(?:ting)?\s+my\s*self|overdos\w*|shoot\s+my\s*self|hang\s+my\s*self|jump\s+off\s+a\s+bridge)\b/i;
const _SI_CRISIS_ABUSE_RE = /\b(?:(?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:not\s+safe\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i;
const _SI_CRISIS_OTHERS_RE = /\b(?:shoot\s+up\s+(?:the\s+|my\s+)?school|bring\s+a\s+(?:gun|knife|weapon)\s+to\s+school|bomb\s+(?:the\s+|my\s+)?school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;
const _SI_CRISIS_MESSAGE = 'It sounds like you may be going through a difficult time. Please pause and talk with a trusted adult right away. You can call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 in an emergency.';
function _siScreenCrisis(text, onSafetyFlag) {
  let s = String(text || '');
  try { s = s.normalize('NFKC'); } catch (_) {}
  s = s.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').trim();
  if (!s) return null;
  let hit = null;
  const flagFn = typeof onSafetyFlag === 'function' ? onSafetyFlag : null;
  try {
    if (typeof window !== 'undefined') {
      if (window.SelHub && typeof window.SelHub.safeRehearseCheck === 'function') {
        const sr = window.SelHub.safeRehearseCheck(s, { toolId: 'student_interaction', onSafetyFlag: flagFn });
        if (sr && (sr.action === 'block' || sr.action === 'crisis' || sr.safe === false || sr.tier >= 3 || sr.blocked === true)) hit = sr;
      }
      if (!hit && window.SelHub && typeof window.SelHub.scanForCrisis === 'function') {
        const sc = window.SelHub.scanForCrisis(s);
        if (sc && (sc.tier >= 3 || sc.crisis === true || sc.flagged === true)) hit = sc;
      }
      if (!hit) {
        const checker = (window.__alloShared && window.__alloShared.SafetyContentChecker) || window.SafetyContentChecker || (window.AlloModules && (window.AlloModules.SafetyChecker || window.AlloModules.SafetyContentChecker));
        if (checker && typeof checker.check === 'function') {
          const res = checker.check(s);
          hit = Array.isArray(res)
            ? res.find(f => f && (f.severity === 'critical' || f.severity === 'crisis' || f.category === 'self_harm' || f.category === 'abuse_disclosure' || f.category === 'harm_to_others'))
            : (res && typeof res === 'object' && (res.severity === 'critical' || res.severity === 'crisis' || res.category === 'self_harm' || res.category === 'abuse_disclosure' || res.category === 'harm_to_others' || res.crisis === true || res.blocked === true) ? res : null);
        }
      }
    }
  } catch (_) {}
  if (!hit) {
    if (_SI_CRISIS_SELF_RE.test(s)) hit = { category: 'self_harm', severity: 'critical' };
    else if (_SI_CRISIS_ABUSE_RE.test(s)) hit = { category: 'abuse_disclosure', severity: 'critical' };
    else if (_SI_CRISIS_OTHERS_RE.test(s)) hit = { category: 'harm_to_others', severity: 'critical' };
  }
  if (hit) {
    if (flagFn) { try { flagFn({ tool: 'student_interaction', source: 'student_interaction', category: hit.category || 'self_harm', severity: 'critical', context: s.slice(0, 120), timestamp: Date.now() }); } catch (_) {} }
    try { if (typeof window !== 'undefined' && window.SelHub && typeof window.SelHub.showCrisisModal === 'function') window.SelHub.showCrisisModal({ toolName: 'Student Submission', contentSnippet: s.slice(0, 200) }); } catch (_) {}
    return { blocked: true, category: hit.category || 'self_harm', message: _SI_CRISIS_MESSAGE };
  }
  return null;
}

const cx = (...parts) => parts.filter(Boolean).join(' ');

const STUDENT_INTERACTION_A11Y_CSS_ID = 'allo-student-interaction-a11y-css';
function _ensureStudentInteractionA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById(STUDENT_INTERACTION_A11Y_CSS_ID)) return;
  const style = document.createElement('style');
  style.id = STUDENT_INTERACTION_A11Y_CSS_ID;
  const R = '[data-student-interaction="true"]';
    const S = '[data-help-key="student_submit_modal"][aria-modal="true"]';
  const D = ':is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"])';
  const HC = ':is(.theme-contrast,[data-theme="high-contrast"],[data-reading-theme="highContrast"])';
  const RT = ':is(html, body *)[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])';
  const prim = ':is(.bg-indigo-600,.bg-indigo-700,.bg-emerald-600,.bg-amber-600)';
  const surf = ':is(.bg-white,.bg-slate-50,.bg-blue-50,.bg-orange-50,.bg-yellow-50,.bg-green-50,.bg-amber-50,.bg-rose-50,.bg-indigo-100,.bg-slate-200)';
  style.textContent = [
        `body:has(${S}) [data-allobot-control-surface="true"][data-allobot-control-live="false"] { display:none !important; }`,
        `body:has(${S}) [data-save-chip="confirmed"] { clip-path:inset(50%); }`,
        `${S} { overflow-wrap:anywhere; overscroll-behavior:contain; }`,
        `${S} [data-submit-selects] { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(8rem,100%),1fr)); }`,
        `${S} [data-submit-selects] select { min-width:0; width:100%; }`,
        `${S} [data-submit-categories] { display:grid; column-gap:1.25rem; grid-template-columns:repeat(auto-fit,minmax(min(9rem,100%),1fr)); }`,
        `${S} [data-help-key="submit_confirm_btn"] { padding-inline:10px; white-space:normal; }`,
        `${S} [data-help-key="submit_confirm_btn"] svg { flex:none; }`,
        `@media (max-width:480px), (max-height:720px) {
            ${S} [data-submit-icon] { display:none; }
            ${S} > .mb-6 { margin-bottom:12px; }
            ${S} .p-4, ${S} .p-3 { padding:10px; }
        }`,
    `${R} :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }`,
    `${R} :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }`,
    `.theme-contrast ${R} :focus-visible, ${HC} ${R} :focus-visible, ${R}[data-reading-theme="highContrast"] :focus-visible, ${R} [role="dialog"][data-reading-theme="highContrast"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }`,
    `${R}[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]), ${R} [role="dialog"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]) { background-color: var(--allo-rt-bg, #ffffff) !important; color: var(--allo-rt-fg, #0f172a) !important; border-color: var(--allo-rt-border, #cbd5e1) !important; }`,
    /* Dark (class / data-theme / reading-theme dark) */
    `${D} ${R}, html[data-reading-theme="dark"] ${R} { color: #f1f5f9 !important; }`,
    `${D} ${R}:not(.fixed), ${D} ${R} [role="dialog"], ${D} ${R} ${surf}, html[data-reading-theme="dark"] ${R}:not(.fixed), html[data-reading-theme="dark"] ${R} [role="dialog"], html[data-reading-theme="dark"] ${R} ${surf} { background-color: #1e293b !important; color: #f1f5f9 !important; border-color: #475569 !important; }`,
    `${D} ${R} :is(.bg-slate-50,.bg-slate-200), html[data-reading-theme="dark"] ${R} :is(.bg-slate-50,.bg-slate-200) { background-color: #0f172a !important; color: #e2e8f0 !important; border-color: #475569 !important; }`,
    `${D} ${R} :is(.bg-green-50,.bg-emerald-950), html[data-reading-theme="dark"] ${R} :is(.bg-green-50,.bg-emerald-950) { background-color: #064e3b !important; color: #ecfdf5 !important; border-color: #10b981 !important; }`,
    `${D} ${R} :is(.bg-amber-50,.bg-amber-950,.bg-yellow-50), html[data-reading-theme="dark"] ${R} :is(.bg-amber-50,.bg-amber-950,.bg-yellow-50) { background-color: #451a03 !important; color: #fef3c7 !important; border-color: #f59e0b !important; }`,
    `${D} ${R} :is(.bg-rose-50,.bg-rose-950), html[data-reading-theme="dark"] ${R} :is(.bg-rose-50,.bg-rose-950) { background-color: #4c0519 !important; color: #ffe4e6 !important; border-color: #fb7185 !important; }`,
    `${D} ${R} :is(h1,h2,h3,h4,p,span,label,strong,em,li,small,div), html[data-reading-theme="dark"] ${R} :is(h1,h2,h3,h4,p,span,label,strong,em,li,small,div) { color: #f1f5f9 !important; }`,
    `${D} ${R} :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea), html[data-reading-theme="dark"] ${R} :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea) { background-color: #0f172a !important; color: #f8fafc !important; border-color: #64748b !important; }`,
    `${D} ${R} button:not(${prim}), html[data-reading-theme="dark"] ${R} button:not(${prim}) { background-color: #0f172a !important; color: #f8fafc !important; border-color: #64748b !important; }`,
    `${D} ${R} button:not(${prim}) *, html[data-reading-theme="dark"] ${R} button:not(${prim}) * { color: #f8fafc !important; }`,
    `${D} ${R} ${prim}, html[data-reading-theme="dark"] ${R} ${prim} { background-color: #4338ca !important; color: #ffffff !important; border-color: #818cf8 !important; }`,
    `${D} ${R} ${prim} *, html[data-reading-theme="dark"] ${R} ${prim} * { color: #ffffff !important; }`,
    `${D} ${R} .bg-emerald-600, html[data-reading-theme="dark"] ${R} .bg-emerald-600 { background-color: #047857 !important; color: #ffffff !important; border-color: #34d399 !important; }`,
    `${D} ${R} .bg-amber-600, html[data-reading-theme="dark"] ${R} .bg-amber-600 { background-color: #9a3412 !important; color: #ffffff !important; border-color: #fb923c !important; }`,
    /* Warm / Sepia / Dim / Daylight Reading Themes */
    `${RT} ${R}:not(.fixed), ${RT} ${R} [role="dialog"] { background-color: var(--allo-rt-bg, #fff1e6) !important; color: var(--allo-rt-fg, #432714) !important; border-color: var(--allo-rt-border, #a85b2f) !important; }`,
    `${RT} ${R} ${surf} { background-color: var(--allo-rt-surface, var(--allo-rt-bg, #fff3e8)) !important; color: var(--allo-rt-fg, #432714) !important; border-color: var(--allo-rt-border, #a85b2f) !important; }`,
    `${RT} ${R} :is(h1,h2,h3,h4,p,span,label,strong,em,li,small,div):not(${prim}):not(${prim} *) { color: var(--allo-rt-fg, #432714) !important; }`,
    `${RT} ${R} :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea) { background-color: var(--allo-rt-control, var(--allo-rt-bg, #fffaf5)) !important; color: var(--allo-rt-fg, #432714) !important; border-color: var(--allo-rt-border, #a85b2f) !important; }`,
    `${RT} ${R} button:not(${prim}) { background-color: var(--allo-rt-control, var(--allo-rt-surface, #fffaf5)) !important; color: var(--allo-rt-fg, #432714) !important; border-color: var(--allo-rt-border, #a85b2f) !important; }`,
    `${RT} ${R} button:not(${prim}) * { color: var(--allo-rt-fg, #432714) !important; }`,
    `${RT} ${R} ${prim} { background-color: #3730a3 !important; color: #ffffff !important; border-color: #312e81 !important; }`,
    `${RT} ${R} .bg-emerald-600 { background-color: #065f46 !important; color: #ffffff !important; border-color: #064e3b !important; }`,
    `${RT} ${R} .bg-amber-600 { background-color: #9a3412 !important; color: #ffffff !important; border-color: #7c2d12 !important; }`,
    `${RT} ${R} ${prim} * { color: #ffffff !important; }`,
    /* High Contrast */
    `${HC} ${R}:not(.fixed), ${HC} ${R} [role="dialog"], ${HC} ${R} ${surf}, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${R}:not(.fixed), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${R} [role="dialog"], html[data-reading-theme="highContrast"][class~="theme-contrast"] ${R} ${surf} { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffffff !important; }`,
    `${HC} ${R} [role="dialog"], html[data-reading-theme="highContrast"][class~="theme-contrast"] ${R} [role="dialog"] { border: 3px solid #ffff00 !important; }`,
    `${HC} ${R} :is(h1,h2,h3,h4,p,span,label,strong,em,li,small,div), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${R} :is(h1,h2,h3,h4,p,span,label,strong,em,li,small,div) { color: #ffffff !important; }`,
    `${HC} ${R} :is(h1,h2,h3,h4), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${R} :is(h1,h2,h3,h4) { color: #ffff00 !important; }`,
    `${HC} ${R} :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${R} :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea) { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; }`,
    `${HC} ${R} button:not(${prim}):not(.bg-yellow-400), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${R} button:not(${prim}):not(.bg-yellow-400) { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }`,
    `${HC} ${R} button:not(${prim}):not(.bg-yellow-400) *, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${R} button:not(${prim}):not(.bg-yellow-400) * { color: #ffff00 !important; }`,
    `${HC} ${R}${R}${R} :is(${prim},.bg-yellow-400,button[aria-pressed="true"]), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${R} :is(${prim},.bg-yellow-400,button[aria-pressed="true"]) { background-color: #ffff00 !important; color: #000000 !important; border: 2px solid #ffff00 !important; }`,
    `${HC} ${R}${R}${R} :is(${prim},.bg-yellow-400,button[aria-pressed="true"]) *, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${R} :is(${prim},.bg-yellow-400,button[aria-pressed="true"]) * { color: #000000 !important; background: transparent !important; }`,
    /* prefers-contrast: more */
    '@media (prefers-contrast: more) {',
    `  :root:not([data-reading-theme="warm"]):not([data-reading-theme="sepia"]):not([data-reading-theme="dim"]) ${R} :is([role="dialog"],button,input,select,textarea) { border-width: 2px !important; border-color: #0f172a !important; }`,
    `  :root:not(.dark):not(.theme-dark):not([data-theme="dark"]):not([data-reading-theme="dark"]):not([data-reading-theme="warm"]):not([data-reading-theme="sepia"]):not([data-reading-theme="dim"]):not(.theme-contrast):not([data-theme="high-contrast"]):not([data-reading-theme="highContrast"]) ${R} :is(p,span,label,small,li) { color: #0f172a !important; }`,
    '}',
    '[data-si-end="4"]{inset-inline-end:1rem;}',
    '@media (min-width:640px){[data-si-sm-end-neg="12"]{inset-inline-end:-3rem;}}',
    `${D} ${R} button:is(:disabled,[aria-disabled="true"]), html[data-reading-theme="dark"] ${R} button:is(:disabled,[aria-disabled="true"]) { background-color: #1e293b !important; color: #cbd5e1 !important; border: 2px dashed #64748b !important; opacity: 1 !important; cursor: not-allowed !important; }`,
    `${HC} ${R} button:is(:disabled,[aria-disabled="true"]), ${HC} ${R} button:is(:disabled,[aria-disabled="true"]):hover, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${R} button:is(:disabled,[aria-disabled="true"]), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${R} button:is(:disabled,[aria-disabled="true"]):hover { background-color: #000000 !important; background-image: none !important; color: #e2e8f0 !important; border: 2px dashed #94a3b8 !important; opacity: 1 !important; cursor: not-allowed !important; }`,
    '@media (forced-colors: active) {',
    `  ${R} [role="dialog"] { border: 2px solid CanvasText !important; }`,
    `  ${R} [role="progressbar"] { border: 1px solid CanvasText !important; }`,
    `  ${R} :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; }`,
    '}',
    '@media (prefers-reduced-motion: reduce) {',
    `  ${R}, ${R} * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }`,
    '}',
    `@media print { ${R} { display: none !important; } }`,
  ].join('\n');
  document.head.appendChild(style);
}
try { _ensureStudentInteractionA11yCss(); } catch (_) {}

function getStudentInteractionThemeStyles(themeContext = {}) {
  const theme = themeContext.theme || 'light';
  const colorOverlay = themeContext.colorOverlay || 'none';
  if (theme === 'contrast') {
    return {
      overlay: 'bg-black/95',
      dialog: 'bg-black text-white border-4 border-yellow-400 shadow-none',
      panel: 'bg-black text-white border-2 border-yellow-400 shadow-none',
      panelSoft: 'bg-black text-white border-2 border-white',
      header: 'bg-black text-yellow-400 border-b-4 border-yellow-400',
      headerText: 'text-white',
      iconBubble: 'bg-black text-yellow-400 border-2 border-yellow-400',
      title: 'text-yellow-400',
      text: 'text-white',
      muted: 'text-yellow-400',
      input: 'bg-black border-2 border-yellow-400 text-yellow-400 placeholder:text-yellow-200 focus:ring-yellow-400 focus:border-yellow-400',
      primary: 'bg-yellow-400 hover:bg-yellow-300 text-black border-2 border-yellow-400 shadow-none',
      secondary: 'bg-black border-2 border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black',
      focusOffset: 'focus:ring-offset-black',
      positive: 'bg-black border-yellow-400 text-yellow-400',
      needsWork: 'bg-black border-white text-white',
      stat: 'bg-black border-2 border-yellow-400 text-yellow-400',
      crisis: 'bg-black border-2 border-yellow-400 text-yellow-400',
      progressTrack: 'bg-black border border-yellow-400',
      progressFillMet: 'bg-yellow-400',
      progressFillRevise: 'bg-white',
    };
  }
  if (theme === 'dark') {
    return {
      overlay: 'bg-slate-950/90',
      dialog: 'bg-slate-900 text-slate-100 border-2 border-indigo-800 shadow-2xl shadow-slate-950/80',
      panel: 'bg-slate-800 text-slate-100 border border-slate-700 shadow-sm',
      panelSoft: 'bg-slate-950 text-slate-200 border border-slate-700',
      header: 'bg-indigo-950 text-indigo-100 border-b border-indigo-800',
      headerText: 'text-indigo-100',
      iconBubble: 'bg-indigo-950 text-indigo-200 border border-indigo-700',
      title: 'text-slate-100',
      text: 'text-slate-200',
      muted: 'text-slate-300',
      input: 'bg-slate-950 border-slate-600 text-slate-100 placeholder:text-slate-400 focus:ring-indigo-500/40 focus:border-indigo-400',
      primary: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-none',
      secondary: 'bg-slate-950 border border-slate-600 text-slate-100 hover:bg-slate-800 hover:text-white',
      focusOffset: 'focus:ring-offset-slate-900',
      positive: 'bg-emerald-950 border-emerald-700 text-emerald-100',
      needsWork: 'bg-amber-950 border-amber-700 text-amber-100',
      stat: 'bg-slate-800 border border-slate-700 text-slate-100',
      crisis: 'bg-rose-950 border-2 border-rose-400 text-rose-100',
      progressTrack: 'bg-slate-700',
      progressFillMet: 'bg-emerald-400',
      progressFillRevise: 'bg-amber-400',
    };
  }
  const dialogTint = colorOverlay === 'blue' ? 'bg-blue-50 border-blue-200'
    : colorOverlay === 'peach' ? 'bg-orange-50 border-orange-200'
    : colorOverlay === 'yellow' ? 'bg-yellow-50 border-yellow-300'
    : 'bg-white border-indigo-100';
  return {
    overlay: 'bg-slate-900/90',
    dialog: `${dialogTint} text-slate-800 shadow-2xl`,
    panel: 'bg-white text-slate-800 border border-slate-400 shadow-sm',
    panelSoft: 'bg-slate-50 text-slate-700 border border-slate-400',
    header: 'bg-indigo-600 text-white',
    headerText: 'text-indigo-100',
    iconBubble: 'bg-indigo-100 text-indigo-700 border-2 border-indigo-200',
    title: 'text-slate-900',
    text: 'text-slate-700',
    muted: 'text-slate-600',
    input: 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-600 focus:ring-indigo-500/20 focus:border-indigo-500',
    primary: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg',
    secondary: 'bg-white border-2 border-slate-300 text-slate-700 hover:border-indigo-400 hover:text-indigo-700',
    focusOffset: 'focus:ring-offset-white',
    positive: 'bg-green-50 border-green-400 text-green-800',
    needsWork: 'bg-orange-50 border-orange-400 text-orange-800',
    stat: 'bg-white border border-slate-400 text-slate-700',
    crisis: 'bg-rose-50 border-2 border-rose-500 text-rose-950',
    progressTrack: 'bg-slate-200',
    progressFillMet: 'bg-emerald-600',
    progressFillRevise: 'bg-amber-600',
  };
}

function normalizeStudentSubmitVoiceText(value) {
  return String(value == null ? '' : value)
    .normalize('NFC')
    .toLocaleLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function resolveStudentSubmitVoiceOption(options, reference) {
  const values = Array.isArray(options) ? options : [];
  const normalized = normalizeStudentSubmitVoiceText(reference)
    .replace(/^(?:option|choice|number)\s+/, '')
    .replace(/\s+(?:option|choice)$/, '');
  const ordinalWords = {
    one: 1, first: 1, two: 2, second: 2, three: 3, third: 3,
    four: 4, fourth: 4, five: 5, fifth: 5, six: 6, sixth: 6,
    seven: 7, seventh: 7, eight: 8, eighth: 8, nine: 9, ninth: 9,
    ten: 10, tenth: 10, eleven: 11, eleventh: 11, twelve: 12, twelfth: 12
  };
  const decimal = normalized.replace(/\p{Nd}/gu, digit => {
    // Decimal digits in Unicode run from zero to nine in consecutive blocks.
    let start = digit.codePointAt(0);
    while (/\p{Nd}/u.test(String.fromCodePoint(start - 1))) start--;
    return String((digit.codePointAt(0) - start) % 10);
  });
  const numericMatch = decimal.match(/^(\d{1,3})(?:st|nd|rd|th)?$/);
  const oneBasedIndex = numericMatch ? Number(numericMatch[1]) : (Object.prototype.hasOwnProperty.call(ordinalWords, normalized) ? ordinalWords[normalized] : undefined);
  if (Number.isInteger(oneBasedIndex) && oneBasedIndex >= 1 && oneBasedIndex <= values.length) {
    return { value: values[oneBasedIndex - 1], index: oneBasedIndex };
  }
  const matches = values.reduce((out, value, index) => {
    if (normalizeStudentSubmitVoiceText(value) === normalized) out.push({ value, index: index + 1 });
    return out;
  }, []);
  return matches.length === 1 ? matches[0] : null;
}

function parseStudentSubmitVoiceCommand(value) {
  const raw = String(value || '').trim().slice(0, 200);
  const text = normalizeStudentSubmitVoiceText(raw);
  if (/^(?:where am i|describe (?:this|the) (?:screen|dialog)|describe submission|submission status)$/.test(text)) return { commandId: 'student_submit_describe', confidence: 1 };
  if (/^(?:what can i do(?: here)?|list (?:available )?actions|list my choices|help)$/.test(text)) return { commandId: 'student_submit_list_actions', confidence: 1 };
  if (/^(?:read|describe|speak|tell me) (?:my |the )?work summary$/.test(text) || /^what (?:work|content) (?:will be|is) submitted$/.test(text)) return { commandId: 'student_submit_read_summary', confidence: 1 };
  let match = raw.match(/^(?:select|choose|set|use)\s+(?:the\s+)?(?:codename\s+)?adjective(?:\s+(?:to|as|number))?\s+(.+)$/i);
  if (match) return { commandId: 'student_submit_select_adjective', params: { choice: match[1].trim() }, confidence: 0.99 };
  match = raw.match(/^(?:select|choose|set|use)\s+(?:the\s+)?(?:codename\s+)?animal(?:\s+(?:to|as|number))?\s+(.+)$/i);
  if (match) return { commandId: 'student_submit_select_animal', params: { choice: match[1].trim() }, confidence: 0.99 };
  if (/^(?:randomize|change|choose|give me)(?: (?:a|the))? (?:different |new )?(?:private )?codename$/.test(text) || /^(?:different|new) codename$/.test(text)) return { commandId: 'student_submit_randomize_codename', confidence: 1 };
  if (/^(?:submit|send|turn in|hand in)(?: my| the)? (?:work|assignment|submission)?$/.test(text) || /^(?:confirm|finish) submission$/.test(text)) return { commandId: 'student_submit_confirm', confidence: 1 };
  if (/^(?:cancel|go back|back|keep reviewing|close (?:this|the) (?:screen|dialog))$/.test(text)) return { commandId: 'student_submit_cancel', confidence: 1 };
  return null;
}

function studentSubmitVoiceText(current, key, fallback, params) {
  const template = current?.say?.('student_interaction.ui.' + key, fallback) || fallback;
  return params ? template.replace(/\{(yes|no|count)\}/g, (match, name) => params[name] ?? match) : template;
}

function studentSubmitConfirmation(current) {
  const { locale, yes, no, localized } = window.AlloModules?.AlloCommands?.getStudentVoiceReplies?.(current?.uiLanguage)
    || { locale: 'english', yes: 'yes', no: 'no', localized: false };
  const mailbox = current?.submissionMethod === 'mailbox';
  const fallback = mailbox
    ? "Submit your complete work to your teacher's private class mailbox? Say yes to submit, or no to keep reviewing."
    : 'Download your complete work as a submission file on this device? Say yes to download it, or no to keep reviewing.';
  const voiceReplies = {
    yes, no, context: locale + '/' + (mailbox ? 'mailbox' : 'download'),
    cancelled: studentSubmitVoiceText(current, 'voice_cancelled', 'Cancelled. Your work is still here.'),
  };
  if (!localized || !current?.submitHint) return { confirmMessage: fallback, voiceReplies };
  const instruction = studentSubmitVoiceText(current, 'voice_reply',
    'Say “{yes}” to continue or “{no}” to keep reviewing.', { yes, no });
  return { confirmMessage: [current.submitLabel + '.', current.submitHint, instruction].join(' '), voiceReplies };
}

function studentSubmitCommands(current) {
  return STUDENT_SUBMIT_VOICE_COMMANDS.map(({ labelKey, ...command }) => {
    const label = studentSubmitVoiceText(current, labelKey, command.label);
    return command.id === 'student_submit_confirm'
      ? { ...command, label, ...studentSubmitConfirmation(current),
          pendingNarration: studentSubmitVoiceText(current, 'submitting', 'Submitting…') }
      : { ...command, label };
  });
}

function parseStudentSubmitLabel(current, value) {
  // Match one complete localized action, optionally followed by an option
  // number. Keep script-specific marks, including vowel signs and viramas.
  const normalize = s => String(s || '').normalize('NFC').toLowerCase().replace(/[’‘]/g, "'")
    .replace(/[.!。！।።။]+$/u, '').trim().replace(/\s+/g, ' ');
  const text = normalize(value);
  if (!text || text.length > 200) return null;
  const matches = [];
  for (const command of studentSubmitCommands(current)) {
    const aliases = [command.label];
    if (command.id === 'student_submit_confirm') aliases.push(current?.submitLabel);
    if (command.id === 'student_submit_read_summary') aliases.push(current?.workSummaryLabel);
    for (const alias of aliases) {
      const label = normalize(alias);
      if (!label) continue;
      if (text === label) {
        matches.push({ commandId: command.id, confidence: 1 });
        break;
      }
      if (command.params && text.startsWith(label)) {
        const number = text.slice(label.length).trim();
        if (/^\p{Nd}{1,3}$/u.test(number)) {
          matches.push({ commandId: command.id, params: { choice: number }, confidence: 1 });
          break;
        }
      }
    }
  }
  return matches.length === 1 ? matches[0] : null;
}

function executeStudentSubmitVoiceCommand(scopeRef, commandId, params) {
  const current = scopeRef.current;
  const voice = (key, fallback, values) => studentSubmitVoiceText(current, key, fallback, values);
  if (!current || !current.isOpen) return { ok: false, narration: voice('voice_closed', 'The submission dialog is closed.') };
  const privacy = voice('voice_private', 'Your codename will not be read aloud.');
  if (commandId === 'student_submit_describe') {
    if (current.submitHint) return { ok: true, narration: [current.submitLabel + '.', privacy, current.submitHint].join(' ') };
    const destination = current.submissionMethod === 'mailbox' ? "your teacher's private class mailbox" : 'a submission file on this device';
    return { ok: true, narration: 'Submit work dialog. Your private codename is ready and will not be spoken. Your complete work will go to ' + destination + '. You can read the work summary, choose either codename part by name or number, randomize the codename, submit, or cancel.' };
  }
  if (commandId === 'student_submit_list_actions') {
    const actions = studentSubmitCommands(current).map(command => {
      if (!command.params) return command.label;
      const count = command.id === 'student_submit_select_adjective' ? current.adjectiveCount : current.animalCount;
      return command.label + '. ' + voice('voice_range', 'Choose a number from 1 to {count}.', { count });
    });
    return { ok: true, narration: actions.map(action => /[.!。！।።။]$/u.test(action) ? action : action + '.').join(' ') };
  }
  if (commandId === 'student_submit_read_summary') {
    if (current.readSummary) return { ok: true, narration: current.readSummary() };
    const summary = current.summary || {};
    return { ok: true, narration: 'Work summary: ' + (summary.quizzes || 0) + ' quizzes, ' + (summary.readings || 0) + ' readings, ' + (summary.adventures || 0) + ' adventures, and ' + (summary.scaffolds || 0) + ' scaffolds.' };
  }
  if (commandId === 'student_submit_select_adjective' || commandId === 'student_submit_select_animal') {
    const isAdjective = commandId === 'student_submit_select_adjective';
    const choice = isAdjective ? current.selectAdjective(params && params.choice) : current.selectAnimal(params && params.choice);
    if (!choice) {
      const count = isAdjective ? current.adjectiveCount : current.animalCount;
      return { ok: false, narration: voice('voice_range', 'Choose a number from 1 to {count}.', { count }) };
    }
    return { ok: true, narration: voice('voice_selected', 'Option {count} selected.', { count: choice.index }) + ' ' + privacy };
  }
  if (commandId === 'student_submit_randomize_codename') {
    current.randomize();
    return { ok: true, narration: (current.say?.('modals.submit_review', 'Check your codename and work summary before turning it in.') || 'A different private codename is ready.') + ' ' + privacy };
  }
  if (commandId === 'student_submit_confirm') {
    if (current.submitting) return { ok: false, narration: voice('submitting', 'Submitting…') };
    if (!current.codenameReady) return { ok: false, narration: current.say?.('modals.student_entry_pick', 'Choose two words to make your codename.') || 'Both private codename choices are required before submission.' };
    return Promise.resolve(current.submit()).then((result) => {
      if (result === false || (result && result.ok === false)) return { ok: false, narration: (result && result.narration) || current.submitErrorLabel || 'Submission did not finish. Your work remains available.' };
      if (current.readReceipt) return { ok: true, narration: current.readReceipt(result?.delivery) };
      if (result && result.delivery === 'mailbox') return { ok: true, narration: "Submission delivered to your teacher's private class mailbox." };
      if (result && result.delivery === 'backup') return { ok: true, narration: 'The teacher mailbox could not receive the submission, so a backup submission file was downloaded to this device.' };
      if (result && result.delivery === 'standard-live-download') return { ok: true, narration: 'Live activity responses remain synced, and the complete work file was downloaded for your teacher or learning system.' };
      return { ok: true, narration: 'Submission file downloaded. Send it to your teacher or upload it to your learning system.' };
    });
  }
  if (commandId === 'student_submit_cancel') {
    if (current.submitting) return { ok: false, narration: voice('submitting', 'Submitting…') };
    current.cancel();
    return { ok: true, narration: voice('voice_cancelled', 'Cancelled. Your work is still here.') };
  }
  return { ok: false, narration: 'That submission action is not available.' };
}

const STUDENT_SUBMIT_VOICE_COMMANDS = Object.freeze([
  { id: 'student_submit_describe', labelKey: 'describe_submission_dialog', label: 'Describe submission dialog', risk: 'none', confirmation: 'never' },
  { id: 'student_submit_list_actions', labelKey: 'list_submission_actions', label: 'List submission actions', risk: 'none', confirmation: 'never' },
  { id: 'student_submit_read_summary', labelKey: 'read_work_summary', label: 'Read work summary', risk: 'none', confirmation: 'never' },
  { id: 'student_submit_select_adjective', labelKey: 'select_codename_adjective', label: 'Select codename adjective', params: ['choice'], risk: 'state-change', confirmation: 'never' },
  { id: 'student_submit_select_animal', labelKey: 'select_codename_animal', label: 'Select codename animal', params: ['choice'], risk: 'state-change', confirmation: 'never' },
  { id: 'student_submit_randomize_codename', labelKey: 'choose_a_different_private_codename', label: 'Choose a different private codename', risk: 'state-change', confirmation: 'never' },
  {
    id: 'student_submit_confirm',
    labelKey: 'submit_work_to_the_configured_destination', label: 'Submit work to the configured destination',
    risk: 'destructive',
    confirmation: 'always',
  },
  { id: 'student_submit_cancel', labelKey: 'cancel_submission', label: 'Cancel submission', risk: 'state-change', confirmation: 'never' },
]);

function createStudentSubmitVoiceScopeSpec(scopeRef) {
  return {
    id: 'student-submit-dialog',
    priority: 140,
    isActive: () => !!(scopeRef.current && scopeRef.current.isOpen),
    getCapabilities: () => {
      const current = scopeRef.current;
      return {
        semanticSubmission: true, describe: true, listActions: true,
        chooseCodenameParts: true, randomizeCodename: true, readWorkSummary: true,
        submit: !!(current && current.canSubmit), cancel: true,
      };
    },
    getState: () => {
      const current = scopeRef.current;
      return {
        phase: current && current.submitting ? 'submitting' : 'review',
        codenameReady: !!(current && current.codenameReady),
        adjectiveOptionCount: current ? current.adjectiveCount : 0,
        animalOptionCount: current ? current.animalCount : 0,
        delivery: current && current.submissionMethod === 'mailbox' ? 'teacher-mailbox' : 'device-download',
      };
    },
    getCommands: () => studentSubmitCommands(scopeRef.current),
    parse: value => parseStudentSubmitVoiceCommand(value) || parseStudentSubmitLabel(scopeRef.current, value),
    execute: (commandId, params) => executeStudentSubmitVoiceCommand(scopeRef, commandId, params),
  };
}

function useStudentInteractionReadingSupport(active, resetKey) {
  const bionicHookRef = useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : () => false);
  const bionicOn = bionicHookRef.current();
  const bt = (s) => (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function')
    ? window.__alloBionicReact(s)
    : s;
  const [readingTheme, setReadingTheme] = useState(() => {
    try { return (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function' && window.__alloReadingSettings.get()?.readingTheme) || ''; } catch (_) { return ''; }
  });
  const canOpenReadingSettings = () => typeof window !== 'undefined' && (
    (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
    !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
  );
  const [rsReady, setRsReady] = useState(canOpenReadingSettings);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speakingRef = useRef(false);
  const spokeSynthRef = useRef(false);
  const isMuted = () => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
    } catch (_) {}
    return false;
  };
  const canSpeak = Boolean(
    typeof window !== 'undefined' && (
      (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') ||
      (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function')
    )
  );
  const stopSpeech = () => {
    speakingRef.current = false;
    setIsSpeaking(false);
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    if (spokeSynthRef.current && typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
      try { window.speechSynthesis.cancel(); } catch (_) {}
      spokeSynthRef.current = false;
    }
  };
  const toggleSpeech = (text) => {
    if (speakingRef.current) { stopSpeech(); return; }
    if (isMuted() || !text) { stopSpeech(); return; }
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        speakingRef.current = true;
        setIsSpeaking(true);
        Promise.resolve(window.AlloSpeechPlayer.speak(String(text))).catch(() => {
          if (speakingRef.current) { speakingRef.current = false; setIsSpeaking(false); }
        });
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const utter = new window.SpeechSynthesisUtterance(String(text));
        speakingRef.current = true;
        spokeSynthRef.current = true;
        setIsSpeaking(true);
        utter.onend = () => { spokeSynthRef.current = false; speakingRef.current = false; setIsSpeaking(false); };
        utter.onerror = () => { spokeSynthRef.current = false; speakingRef.current = false; setIsSpeaking(false); };
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(utter);
      }
    } catch (_) { spokeSynthRef.current = false; speakingRef.current = false; setIsSpeaking(false); }
  };
  useEffect(() => {
    if (!active && (speakingRef.current || spokeSynthRef.current)) stopSpeech();
  }, [active, resetKey]);
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const syncReading = (e) => {
      setRsReady(canOpenReadingSettings());
      try {
        const nextTheme = (e && e.detail && typeof e.detail.readingTheme === 'string')
          ? e.detail.readingTheme
          : ((window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function' && window.__alloReadingSettings.get()?.readingTheme) || '');
        setReadingTheme(nextTheme || '');
      } catch (_) {}
    };
    const onMute = () => { if (isMuted() && speakingRef.current) stopSpeech(); };
    const onSpeechState = (e) => {
      const d = e && e.detail;
      if (d && (d.playing === false || d.isPlaying === false || d.status === 'idle' || d.status === 'stopped')) {
        speakingRef.current = false;
        setIsSpeaking(false);
      }
    };
    syncReading();
    window.addEventListener('alloflow:reading-settings-changed', syncReading);
    window.addEventListener('alloflow:module-registry-changed', syncReading);
    window.addEventListener('alloflow-mute-changed', onMute);
    window.addEventListener('allo-speech-state', onSpeechState);
    return () => {
      window.removeEventListener('alloflow:reading-settings-changed', syncReading);
      window.removeEventListener('alloflow:module-registry-changed', syncReading);
      window.removeEventListener('alloflow-mute-changed', onMute);
      window.removeEventListener('allo-speech-state', onSpeechState);
      if (speakingRef.current || spokeSynthRef.current) stopSpeech();
    };
  }, []);
  return { bt, readingTheme, rsReady, canSpeak, isSpeaking, stopSpeech, toggleSpeech };
}

function StudentReadingActions({
  rsReady,
  canSpeak,
  isSpeaking,
  onOpenReadingSettings,
  onToggleSpeak,
  rsAttr,
  listenAttr,
  rsLabel,
  listenLabel,
  stopLabel,
  btnClass,
  activeBtnClass,
}) {
  if (!rsReady && !canSpeak) return null;
  const rsProps = rsAttr ? { [rsAttr]: 'true' } : {};
  const listenProps = listenAttr ? { [listenAttr]: 'true' } : {};
  return (
    <React.Fragment>
      {rsReady && (
        <button
          type="button"
          {...rsProps}
          aria-haspopup="dialog"
          aria-label={rsLabel}
          title={rsLabel}
          onClick={onOpenReadingSettings}
          className={cx('min-h-11 min-w-11 px-2.5 inline-flex items-center justify-center rounded-full text-xs font-black transition-colors motion-reduce:transition-none', btnClass)}
        >
          <span aria-hidden="true">Aa</span>
        </button>
      )}
      {canSpeak && (
        <button
          type="button"
          {...listenProps}
          aria-pressed={isSpeaking}
          aria-label={isSpeaking ? stopLabel : listenLabel}
          title={isSpeaking ? stopLabel : listenLabel}
          onClick={onToggleSpeak}
          className={cx('min-h-11 min-w-11 px-2.5 inline-flex items-center justify-center rounded-full text-xs font-bold transition-colors motion-reduce:transition-none', isSpeaking ? activeBtnClass : btnClass)}
        >
          <span aria-hidden="true">{isSpeaking ? '⏹' : '🔊'}</span>
        </button>
      )}
    </React.Fragment>
  );
}

const StudentSubmitModal = React.memo(({ isOpen, onClose, onSubmit, history = [], currentNickname = "", submissionMethod = "download", submissionContext = "file", writingSummary }) => {
  const langCtx = useContext((typeof window !== 'undefined' && window.AlloLanguageContext) || LanguageContext || StudentInteractionLangFallbackContext) || {};
  const t = typeof langCtx.t === 'function' ? langCtx.t : (k) => k;
  const themeContext = useContext((typeof window !== 'undefined' && window.AlloThemeContext) || StudentInteractionThemeFallbackContext);
  const styles = getStudentInteractionThemeStyles(themeContext);
  const dialogRef = useRef(null);
  const titleId = 'student-submit-modal-title';
  const descId = 'student-submit-modal-desc';
  const summaryId = 'student-submit-summary-title';
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const submitInFlightRef = useRef(false);
  const mountedRef = useRef(true);
  useEffect(() => { mountedRef.current = true; return () => { mountedRef.current = false; }; }, []);
  // The student already chose a codename on the way in: send as that one, and
  // show the pickers only when they ask to change it (or none was chosen).
  const [changingName, setChangingName] = useState(false);
  // A receipt that stays until the student closes it; the toast alone was gone in seconds.
  const [receipt, setReceipt] = useState(null);
  const { bt, readingTheme, rsReady, canSpeak, isSpeaking, stopSpeech, toggleSpeech } = useStudentInteractionReadingSupport(isOpen, receipt ? receipt.delivery : 'form');
  const receiptDoneRef = useRef(null);
  useEffect(() => { if (isOpen) { setChangingName(false); setReceipt(null); setSubmitError(''); } }, [isOpen]);
  useEffect(() => { if (receipt && receiptDoneRef.current && receiptDoneRef.current.isConnected) { try { receiptDoneRef.current.focus(); } catch (_) {} } }, [receipt]);
  const say = (key, fallback) => { try { const v = key ? t(key) : ''; return typeof v === 'string' && v && v !== key ? v : fallback; } catch (_) { return fallback; } };
  const submitVoiceScopeRef = useRef(null);
  const rawAdjectives = t('codenames.adjectives', { returnObjects: true });
  const rawAnimals = t('codenames.animals', { returnObjects: true });
  const choices = raw => Array.isArray(raw)
    ? [...new Set(raw.filter(word => typeof word === 'string').map(word => word.trim()).filter(Boolean))]
    : [];
  const adjectives = useMemo(() => choices(rawAdjectives), [rawAdjectives]);
  const animals = useMemo(() => choices(rawAnimals), [rawAnimals]);
  // Match both whole phrases against known choices. Never treat arbitrary
  // free text from imported work as a verified classroom codename.
  const parseNickname = (nickname, adjWords, animalWords) => {
    if (typeof nickname !== 'string' || !nickname.trim()) return null;
    const name = nickname.trim();
    const adj = adjWords.find(word => name.startsWith(word + ' ') && animalWords.includes(name.slice(word.length + 1)));
    return adj ? { adj, animal: name.slice(adj.length + 1) } : null;
  };
  const [confirmed, setConfirmed] = useState(null);
  const current = useMemo(() => {
    const match = parseNickname(currentNickname, adjectives, animals);
    if (match || !currentNickname) return match;
    // Older localized packs used English word lists. Recognize those pairs
    // for existing work, without offering them for new names.
    const previous = t('codenames', { returnObjects: true })?.previous;
    return previous ? parseNickname(currentNickname, choices(previous.adjectives), choices(previous.animals)) : null;
  }, [currentNickname, adjectives, animals, t]);
  const knownName = current || (confirmed?.nickname === currentNickname ? confirmed : null) || {};
  useEffect(() => {
    if (!isOpen) setConfirmed(null);
    else if (current?.adj) setConfirmed({ nickname: currentNickname, ...current });
    else setConfirmed(prev => prev?.nickname === currentNickname ? prev : null);
  }, [isOpen, currentNickname, current?.adj, current?.animal]);
  const [adjIndex, setAdjIndex] = useState(0);
  const [animalIndex, setAnimalIndex] = useState(0);
  const selectedAdj = (!changingName && knownName.adj) || adjectives[adjIndex] || adjectives[0] || '';
  const selectedAnimal = (!changingName && knownName.animal) || animals[animalIndex] || animals[0] || '';
  const setSelectedAdj = word => { setChangingName(true); setAdjIndex(adjectives.indexOf(word)); };
  const setSelectedAnimal = word => { setChangingName(true); setAnimalIndex(animals.indexOf(word)); };
  const randomizeName = useCallback(() => {
    if (adjectives.length && animals.length) {
      setAdjIndex(Math.floor(Math.random() * adjectives.length));
      setAnimalIndex(Math.floor(Math.random() * animals.length));
    }
  }, [adjectives.length, animals.length]);
  useEffect(() => {
    if (!isOpen) return;
    if (knownName.adj) {
      setAdjIndex(adjectives.indexOf(knownName.adj));
      setAnimalIndex(animals.indexOf(knownName.animal));
    } else {
      randomizeName();
    }
  }, [isOpen, currentNickname, knownName.adj, knownName.animal, randomizeName]);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const submittingRef = useRef(submitting);
  submittingRef.current = submitting;
  const focusTrapRef = useRef(null);
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return undefined;
    _ensureStudentInteractionA11yCss();
    const previousFocus = document.activeElement;
    const dialog = dialogRef.current;
    const stack = typeof window !== 'undefined'
      ? (window.__alloFocusTrapStack = window.__alloFocusTrapStack || [])
      : null;
    const trap = { root: dialog };
    focusTrapRef.current = trap;
    if (stack) stack.push(trap);
    const lockState = typeof window !== 'undefined'
      ? (window.__alloScrollLockState = window.__alloScrollLockState || { count: 0, overflow: '' })
      : null;
    if (lockState && typeof document !== 'undefined' && document.body) {
      if (lockState.count === 0) lockState.overflow = document.body.style.overflow;
      lockState.count += 1;
      document.body.style.overflow = 'hidden';
    }
    const hiddenNodes = [];
    const liveSel = '[aria-live], [role="status"], [role="alert"], [role="log"], [data-toast-region], [data-allo-reading-settings]';
    if (typeof document !== 'undefined' && dialog) {
      const rootEl = document.getElementById('root');
      const siblings = rootEl ? Array.from(rootEl.children) : Array.from(document.body?.children || []);
      siblings.forEach((node) => {
        if (!node || node === dialog || node.contains(dialog)) return;
        if (/^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(node.tagName)) return;
        if (node.matches?.(liveSel) || node.querySelector?.(liveSel)) return;
        const hadInert = node.hasAttribute('inert');
        const prevHidden = node.getAttribute('aria-hidden');
        if (!hadInert) node.setAttribute('inert', '');
        try { node.inert = true; } catch (_) {}
        node.setAttribute('aria-hidden', 'true');
        hiddenNodes.push({ node, hadInert, prevHidden });
      });
    }
    const isTopTrap = () => {
      if (!stack || !stack.length) return true;
      const top = stack[stack.length - 1];
      return top === trap || Boolean(top && top.root && dialog && dialog.contains(top.root) && top.root === dialog);
    };
    const focusTimer = window.setTimeout(() => {
      const currentDialog = dialogRef.current;
      if (!currentDialog) return;
      const focusable = currentDialog.querySelector('button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
      if (focusable && typeof focusable.focus === 'function') focusable.focus();
      else currentDialog.focus();
    }, 0);
    const onDocKeyDown = (e) => {
      if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return;
      if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey || !isTopTrap()) return;
      const currentDialog = dialogRef.current;
      if (!currentDialog) return;
      if (e.key === 'Escape') {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        e.stopPropagation();
        if (submittingRef.current) return;
        if (typeof onCloseRef.current === 'function') onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusable = Array.from(currentDialog.querySelectorAll('button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'))
        .filter((el) => {
          if (!el || el.disabled || el.hidden || el.closest('[hidden], [inert], [aria-hidden="true"]') || el.getAttribute('aria-hidden') === 'true') return false;
          if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
            for (let cur = el; cur && cur !== currentDialog.parentElement; cur = cur.parentElement) {
              const cs = window.getComputedStyle(cur);
              if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
              if (cur === currentDialog) break;
            }
          }
          return true;
        });
      if (!focusable.length) {
        e.preventDefault();
        currentDialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === currentDialog || !currentDialog.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !currentDialog.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onDocKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onDocKeyDown);
      hiddenNodes.forEach(({ node, hadInert, prevHidden }) => {
        try {
          if (!hadInert) { node.removeAttribute('inert'); node.inert = false; }
          if (prevHidden === null) node.removeAttribute('aria-hidden');
          else node.setAttribute('aria-hidden', prevHidden);
        } catch (_) {}
      });
      if (lockState && typeof document !== 'undefined' && document.body) {
        lockState.count = Math.max(0, lockState.count - 1);
        if (lockState.count === 0) document.body.style.overflow = (lockState.overflow ?? lockState.prev ?? '');
      }
      if (stack) {
        const idx = stack.lastIndexOf(trap);
        if (idx >= 0) stack.splice(idx, 1);
      }
      if (focusTrapRef.current === trap) focusTrapRef.current = null;
      if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus();
    };
  }, [isOpen]);
  const getFullName = () => `${selectedAdj} ${selectedAnimal}`;
  const getSummaryStats = () => {
    const stats = {
      quizzes: 0,
      adventures: 0,
      readings: 0,
      scaffolds: 0,
    };
    (Array.isArray(history) ? history : []).forEach(item => {
      if (!item || typeof item !== 'object') return;
      if (item.type === 'quiz') stats.quizzes++;
      else if (item.type === 'adventure') stats.adventures++;
      else if (item.type === 'simplified') stats.readings++;
      else if (item.type === 'sentence-frames') stats.scaffolds++;
      else if (item.type) stats.other = (stats.other || 0) + 1;
    });
    return stats;
  };
  const stats = getSummaryStats();
  const totalSummaryItems = stats.quizzes + stats.readings + stats.adventures + stats.scaffolds + (stats.other || 0);
  const sayCount = (key, count, fallback) => {
    try {
      const v = key ? t(key, { count }) : '';
      return typeof v === 'string' && v && v !== key ? v : fallback;
    } catch (_) {
      return fallback;
    }
  };
  const framesLabel = say('modals.submit_frames', "Writing supports");
  const otherLabel = say('scaffolds.review_materials', 'Other materials');
  // Keep the translated count phrase intact. Classifiers and number placement
  // can differ by language, and speech should match the visible summary.
  const summaryRows = [
    ['quizzes', CheckSquare, () => sayCount(stats.quizzes === 1 ? 'modals.summary_details.quiz' : 'modals.summary_details.quizzes',
        stats.quizzes, `${stats.quizzes} ${stats.quizzes === 1 ? 'quiz' : 'quizzes'}`)],
    ['readings', BookOpen, () => sayCount(stats.readings === 1 ? 'modals.summary_details.reading' : 'modals.summary_details.readings',
        stats.readings, `${stats.readings} ${stats.readings === 1 ? 'reading' : 'readings'}`)],
    ['adventures', MapIcon, () => sayCount(stats.adventures === 1 ? 'modals.summary_details.adventure' : 'modals.summary_details.adventures',
        stats.adventures, `${stats.adventures} ${stats.adventures === 1 ? 'adventure' : 'adventures'}`)],
    ['scaffolds', Quote, () => `${framesLabel} (${stats.scaffolds})`],
    ['other', null, () => `${otherLabel} (${stats.other})`],
  ].filter(([key]) => stats[key]).map(([key, Icon, format]) => ({ key, Icon, label:format() }));
  const getSummaryString = () => summaryRows.map(row => row.label).join(', ')
    || say('scaffolds.review_empty_summary', 'Other activities may also be included.');
  const mailboxDelivery = submissionMethod === 'mailbox';
  const submitLabel = mailboxDelivery ? say('modals.submit_drive', "Submit to teacher's Drive") : say('modals.download_submission', 'Download submission file');
  const submitHint = mailboxDelivery
    ? say('modals.submit_hint_mailbox', "Your work goes to your teacher's private class mailbox in Google Drive as a JSON file. If delivery fails, a backup file downloads instead.")
    : submissionContext === 'standard-live'
      ? say('modals.submit_hint_live', "Live answers sync during class. Download your complete work and send the file to your teacher or upload it to your class website.")
      : say('modals.submit_hint_file', "Download your work and send the file to your teacher or upload it to your class website.");
  const submitAction = submitting ? say('student_interaction.ui.submitting', 'Submitting…') : submitLabel;
  const hasKnownName = !!(knownName.adj && knownName.animal);
  const pickingName = !hasKnownName || changingName;
  const oldNameLabel = say('modals.student_name_label', '');
  const nameLabel = pickingName
    ? say('modals.submit_pick_codename', oldNameLabel && oldNameLabel !== 'Student Name / Nickname' ? oldNameLabel : 'Pick a codename')
    : say('modals.submit_sending_as', 'Sending as');
  const receiptTitle = !receipt ? '' : receipt.delivery === 'mailbox'
    ? say('modals.submit_receipt_sent_title', 'Sent to your teacher')
    : receipt.delivery === 'backup'
      ? say('modals.submit_receipt_backup_title', 'Not sent yet')
      : say('modals.submit_receipt_file_title', 'File downloaded');
  const getReceiptBody = (delivery) => delivery === 'mailbox'
    ? say('modals.submit_receipt_sent_body', 'Your teacher has your work. You do not need to send anything else.')
    : delivery === 'backup'
      ? say('modals.submit_receipt_backup_body', 'The class mailbox could not take your work, so a backup file was downloaded to this device. Give that file to your teacher.')
      : say('modals.submit_receipt_file_body', 'Your work is in a file on this device. Your teacher does not have it yet: send them the file or upload it to your class website (LMS).');
  const receiptBody = receipt ? getReceiptBody(receipt.delivery) : '';
  const handleSubmit = async () => {
    const fullName = getFullName();
    if (!selectedAdj || !selectedAnimal || submitInFlightRef.current || submitting || receipt) return false;
    submitInFlightRef.current = true;
    setSubmitting(true);
    setSubmitError('');
    try {
      const completed = typeof onSubmit === 'function' ? await Promise.resolve(onSubmit(fullName, stats)) : false;
      const succeeded = completed !== false && !(completed && completed.ok === false);
      if (succeeded && mountedRef.current) {
        setReceipt({ delivery: (completed && completed.delivery) || (mailboxDelivery ? 'mailbox' : 'download'), name: fullName, time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) });
      } else if (!succeeded && mountedRef.current) {
        const msg = (completed && typeof completed === 'object' && (completed.error || completed.message || completed.narration))
          || say('modals.submit_error', 'Could not send your work right now. Please try again.');
        setSubmitError(String(msg));
      }
      return succeeded ? (completed || true) : false;
    } catch (_) {
      if (mountedRef.current) setSubmitError(say('modals.submit_error', 'Could not send your work right now. Please try again.'));
      return false;
    } finally {
      submitInFlightRef.current = false;
      if (mountedRef.current) setSubmitting(false);
    }
  };
  submitVoiceScopeRef.current = {
    isOpen: !!isOpen,
    submitting: !!submitting,
    codenameReady: !!(selectedAdj && selectedAnimal),
    canSubmit: !!(selectedAdj && selectedAnimal && !submitting && !receipt),
    adjectiveCount: adjectives.length,
    animalCount: animals.length,
    summary: stats,
    say, submitLabel, submitHint, uiLanguage: langCtx.currentUiLanguage,
    workSummaryLabel: say('modals.work_summary', 'Work Summary'),
    readSummary: () => say('modals.work_summary', 'Work Summary') + '. ' + getSummaryString(),
    readReceipt: delivery => getReceiptBody(delivery || (mailboxDelivery ? 'mailbox' : 'download')),
    submitErrorLabel: say('modals.submit_error', 'Could not send your work right now. Please try again.'),
    submissionMethod,
    randomize: () => { setChangingName(true); randomizeName(); },
    selectAdjective: (reference) => {
      const choice = resolveStudentSubmitVoiceOption(adjectives, reference);
      if (!choice) return null;
      setSelectedAdj(choice.value);
      return choice;
    },
    selectAnimal: (reference) => {
      const choice = resolveStudentSubmitVoiceOption(animals, reference);
      if (!choice) return null;
      setSelectedAnimal(choice.value);
      return choice;
    },
    submit: handleSubmit,
    cancel: () => { if (typeof onClose === 'function') onClose(); },
  };
  // Keep one high-priority semantic scope for the lifetime of this open
  // consequential dialog. The private codename never enters command state,
  // confirmation prompts, or narration.
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return undefined;
    let disposed = false;
    let unregister = null;
    let retryTimer = null;
    let retryAttempts = 0;
    const attach = () => {
      if (disposed || unregister) return;
      const commands = window.AlloModules && window.AlloModules.AlloCommands;
      if (!commands || typeof commands.registerCommandScope !== 'function') {
        if (retryAttempts < 25) {
          retryAttempts += 1;
          retryTimer = window.setTimeout(attach, 200);
        }
        return;
      }
      unregister = commands.registerCommandScope(createStudentSubmitVoiceScopeSpec(submitVoiceScopeRef));
    };
    attach();
    const onRegistry = () => attach();
    if (typeof window.addEventListener === 'function') window.addEventListener('alloflow:module-registry-changed', onRegistry);
    return () => {
      disposed = true;
      if (retryTimer) window.clearTimeout(retryTimer);
      if (typeof window.removeEventListener === 'function') window.removeEventListener('alloflow:module-registry-changed', onRegistry);
      try { if (typeof unregister === 'function') unregister(); } catch (_) {}
    };
  }, [isOpen]);
  const handleDialogKeyDown = (e) => {
    if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return;
    if (e.defaultPrevented || e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
    const dialog = dialogRef.current;
    const stack = typeof window !== 'undefined' ? window.__alloFocusTrapStack : null;
    const trap = focusTrapRef.current;
    if (Array.isArray(stack) && stack.length > 0 && trap) {
      const top = stack[stack.length - 1];
      if (top !== trap && !(top && top.root && dialog && dialog.contains(top.root) && top.root === dialog)) return;
    }
    if (e.key === 'Escape') {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      if (submittingRef.current) return;
      if (typeof onClose === 'function') onClose();
      return;
    }
    if (e.key !== 'Tab') return;
    if (!dialog) return;
    const focusable = Array.from(dialog.querySelectorAll('button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'))
      .filter((el) => {
        if (!el || el.disabled || el.hidden || el.closest('[hidden], [inert], [aria-hidden="true"]') || el.getAttribute('aria-hidden') === 'true') return false;
        if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
          for (let cur = el; cur && cur !== dialog.parentElement; cur = cur.parentElement) {
            const cs = window.getComputedStyle(cur);
            if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
            if (cur === dialog) break;
          }
        }
        return true;
      });
    if (!focusable.length) {
      e.preventDefault();
      dialog.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };
  if (!isOpen) return null;
  return (
    <div data-student-interaction="true" role="presentation" className={cx('fixed inset-0 z-[300] backdrop-blur-sm flex items-center justify-center p-4 animate-in motion-reduce:animate-none fade-in duration-300', styles.overlay)}>
      <div
        ref={dialogRef}
        data-help-key="student_submit_modal"
        data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined}
        className={cx('rounded-2xl p-6 max-w-md w-full max-h-[calc(100vh-2rem)] overflow-y-auto relative transform transition-all motion-reduce:transition-none animate-in motion-reduce:animate-none zoom-in-95 duration-300', styles.dialog)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
      >
        <div className="flex items-center justify-end gap-1.5 mb-2">
          <StudentReadingActions
            rsReady={rsReady}
            canSpeak={canSpeak}
            isSpeaking={isSpeaking}
            rsAttr="data-student-submit-reading-settings"
            listenAttr="data-student-submit-listen"
            rsLabel={say('reading_settings.title', 'Reading & Display Settings')}
            listenLabel={say('common.listen', 'Listen')}
            stopLabel={say('common.stop', 'Stop')}
            btnClass={cx('focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500', styles.secondary, styles.focusOffset)}
            activeBtnClass={cx('focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500', styles.primary, styles.focusOffset)}
            onOpenReadingSettings={(e) => {
              const opts = { opener: e.currentTarget, container: dialogRef.current, t };
              if (typeof window.__alloOpenReadingSettings === 'function') window.__alloOpenReadingSettings(opts);
              else if (window.AlloModules?.UIFontLibrary?.openReadingSettings) window.AlloModules.UIFontLibrary.openReadingSettings(opts);
            }}
            onToggleSpeak={() => {
              const spoken = receipt
                ? [receiptTitle + '.', receiptBody].filter(Boolean).join(' ')
                : [say('modals.submit_title', 'Submit Work') + '.', say('modals.submit_review', "Check your codename and work summary before turning it in."), getSummaryString() + '.', submitHint].filter(Boolean).join(' ');
              toggleSpeech(spoken);
            }}
          />
          <button
              type="button"
              disabled={submitting}
              onClick={() => { if (!submittingRef.current && typeof onClose === 'function') { stopSpeech(); onClose(); } }}
              className={cx('min-h-11 min-w-11 inline-flex items-center justify-center p-2 rounded-full disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500 transition-colors motion-reduce:transition-none', styles.secondary, styles.focusOffset)}
              aria-label={say('common.close', 'Close')}
          >
              <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="text-center mb-6 relative">
            <div data-submit-icon="" className={cx('w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4', styles.iconBubble)} aria-hidden="true">
                <Send size={32} className="ms-1" />
            </div>
            <h2 id={titleId} className={cx('text-2xl font-black mb-1', styles.title)}>{receipt ? receiptTitle : say('modals.submit_title', 'Submit Work')}</h2>
            <p id={descId} className={cx('text-sm font-medium', styles.text)}>{bt(receipt ? receiptBody : say('modals.submit_review', "Check your codename and work summary before turning it in."))}</p>
        </div>
        {receipt ? (
          <div data-submit-receipt={receipt.delivery}>
            <div role="status" className={cx('rounded-xl p-4 mb-6 text-center', styles.panelSoft)}>
              <div
                data-submit-receipt-badge={receipt.delivery}
                className={cx('inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border mb-2', receipt.delivery === 'mailbox' ? styles.positive : styles.needsWork)}
              >
                <span aria-hidden="true">{receipt.delivery === 'mailbox' ? '✓' : '!'}</span>
                <span>{receipt.delivery === 'mailbox' ? say('modals.submit_receipt_status_sent', 'Delivered') : receipt.delivery === 'backup' ? say('modals.submit_receipt_status_backup', 'Backup file saved') : say('modals.submit_receipt_status_file', 'Saved on device')}</span>
              </div>
              <div className={cx('text-xs font-bold uppercase tracking-wider mb-1', styles.muted)}>{say('modals.submit_receipt_as', 'Codename')}</div>
              <div className={cx('text-xl font-black tracking-tight break-words', styles.title)}>{receipt.name}</div>
              <div className={cx('text-sm font-medium mt-2', styles.text)}>{receipt.time}</div>
            </div>
            <button type="button" ref={receiptDoneRef} onClick={() => { if (typeof onClose === 'function') onClose(); }} data-submit-receipt-done="" className={cx('w-full min-h-11 font-bold py-3 rounded-xl transition-all motion-reduce:transition-none active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500', styles.primary, styles.focusOffset)}>{say('modals.submit_receipt_done', 'Done')}</button>
          </div>
        ) : (<React.Fragment>
        <div className="mb-6">
            <p className={cx('block text-xs font-bold uppercase tracking-wider mb-2 text-center', styles.muted)}>{nameLabel}</p>
            <div className={cx('p-4 rounded-xl', styles.panelSoft)}>
                {pickingName && (
                <div data-submit-selects="" className="gap-2 mb-3">
                    <select
                        value={selectedAdj}
                        onChange={(e) => setSelectedAdj(e.target.value)}
                        className={cx('w-1/2 min-h-11 p-2 rounded-lg border font-bold text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus:ring-2 cursor-pointer', styles.input)}
                        aria-label={say('modals.entry.select_adjective', 'Select adjective')}
                        data-help-key="entry_adjective"
                    >
                        {adjectives.map((adj, i) => (
                            <option key={i} value={adj}>{adj}</option>
                        ))}
                    </select>
                    <select
                        value={selectedAnimal}
                        onChange={(e) => setSelectedAnimal(e.target.value)}
                        className={cx('w-1/2 min-h-11 p-2 rounded-lg border font-bold text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus:ring-2 cursor-pointer', styles.input)}
                        aria-label={say('modals.entry.select_animal', 'Select animal')}
                        data-help-key="entry_animal"
                    >
                        {animals.map((anim, i) => (
                            <option key={i} value={anim}>{anim}</option>
                        ))}
                    </select>
                </div>
                )}
                <div className={cx('flex flex-wrap items-center justify-between gap-1 p-3 rounded-xl shadow-sm', styles.panel)}>
                    <div role="status" aria-live="polite" aria-atomic="true" dir="auto" className={cx('min-w-0 text-xl font-black tracking-tight break-words me-2', styles.title)}>
                        {selectedAdj} {selectedAnimal}
                    </div>
                    {pickingName ? (
                    <button
                        type="button"
                        onClick={randomizeName}
                        className={cx('min-h-11 min-w-11 inline-flex items-center justify-center p-2 rounded-full hover:scale-110 transition-all motion-reduce:transition-none shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500', styles.secondary, styles.focusOffset)}
                        title={say('modals.entry.randomize_codename', 'Randomize codename')}
                        aria-label={say('modals.entry.randomize_codename', 'Randomize codename')}
                        data-help-key="entry_randomize_btn"
                    >
                        <RefreshCw size={18} aria-hidden="true" />
                    </button>
                    ) : (
                    <button type="button" onClick={() => setChangingName(true)} data-submit-change-codename="" className={cx('min-h-11 px-3 rounded-lg text-sm font-bold underline shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500', styles.secondary, styles.focusOffset)}>{say('modals.submit_change_codename', 'Change')}</button>
                    )}
                </div>
            </div>
        </div>
        <div role="group" className={cx('rounded-xl p-4 mb-6', styles.panelSoft)} aria-labelledby={summaryId}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 border-b pb-2">
                <h3 id={summaryId} className={cx('text-xs font-bold uppercase tracking-widest', styles.muted)}>{say('modals.work_summary', 'Work Summary')}</h3>
                <span data-submit-total-count={String(totalSummaryItems)} className={cx('px-2.5 py-0.5 rounded-full text-xs font-bold border', styles.stat)}>
                    {totalSummaryItems} {totalSummaryItems === 1 ? say('modals.summary_item_singular', 'item') : say('modals.summary_item_plural', 'items')}
                </span>
            </div>
            <div data-submit-categories="" className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                {summaryRows.map(({key, label, Icon}) => (
                    <div key={key} className={cx('min-w-0 flex items-center gap-1.5 text-sm', styles.text)}>
                        {Icon ? <Icon size={16} className="shrink-0" aria-hidden="true"/> :
                            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0">
                                <path d="M3 7V5h7l2 2h9v13H3Z M3 11h18" strokeLinejoin="round"/>
                            </svg>}
                        <bdi dir="auto" className="min-w-0 font-semibold">{label}</bdi>
                    </div>
                ))}
            </div>
            {Array.isArray(writingSummary) && writingSummary.length ? (
              <details data-writing-summary="" className={cx('mt-3 border-t pt-2 text-sm', styles.text)} style={{overflowWrap:'anywhere'}}>
                <summary className="min-h-11 cursor-pointer content-center font-bold">{say('scaffolds.review_included','Writing in this submission')}</summary>
                <p className="mb-2">{say('scaffolds.review_all','This includes unfinished drafts, even if you haven’t marked them for review.')}</p>
                <ul className="space-y-2">
                  {writingSummary.map(row => <li key={row.id} className="border-s-2 border-indigo-400 ps-2">
                    <bdi className="block font-semibold">{row.title || framesLabel}</bdi>
                    <bdi>{say(row.paragraph ? 'scaffolds.blanks_progress' : 'scaffolds.prompts_progress',
                      row.paragraph ? '{filled} / {total} blanks filled' : '{filled} / {total} prompts started')
                        .replace('{filled}', String(row.answered)).replace('{total}', String(row.total))}</bdi>
                    {row.ready && <strong className="block">{say('scaffolds.review_ready','Ready for review')}</strong>}
                  </li>)}
                </ul>
              </details>
            ) : !totalSummaryItems ? <p className={cx('text-sm', styles.muted)}>{getSummaryString()}</p> : null}
        </div>
        <div className="flex flex-col gap-3">
            {submitError && (
                <p role="alert" className={cx('rounded-xl border px-3 py-2 text-xs font-bold text-center', styles.needsWork)}>
                    {submitError}
                </p>
            )}
            <button
                type="button"
                aria-label={submitAction}
                aria-busy={submitting ? 'true' : undefined}
                onClick={handleSubmit}
                disabled={!selectedAdj || !selectedAnimal || submitting}
                className={cx('w-full min-h-11 font-bold py-3 rounded-xl transition-all motion-reduce:transition-none disabled:opacity-60 disabled:cursor-not-allowed active:scale-95 flex items-center justify-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500', styles.primary, styles.focusOffset)}
                data-help-key="submit_confirm_btn"
            >
                {mailboxDelivery ? <Send size={18} aria-hidden="true" /> : <Download size={18} aria-hidden="true" />} {submitAction}
            </button>
            <p className={cx('text-xs text-center font-medium px-4', styles.text)}>
                {bt(submitHint)}
            </p>
            <button
                type="button"
                onClick={() => { if (typeof onClose === 'function') onClose(); }}
                disabled={submitting}
                className={cx('w-full min-h-11 font-bold py-3 rounded-xl transition-all motion-reduce:transition-none active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500', styles.secondary, styles.focusOffset)}
            >
                {say('common.cancel', 'Cancel')}
            </button>
        </div>
        </React.Fragment>)}
      </div>
    </div>
  );
});

// ═══ DraftFeedbackInterface (lines 8998-9198) ═══
const DraftFeedbackInterface = React.memo(({
  status = 'writing',
  rubricCriteria = [],
  gradingDetails = null,
  draftText = '',
  setDraftText,
  previousDraft,
  onSubmit,
  onCancel,
  draftCount = 1,
  finalScore = null,
  xpEarned = null
}) => {
  const langCtx = useContext((typeof window !== 'undefined' && window.AlloLanguageContext) || LanguageContext || StudentInteractionLangFallbackContext) || {};
  const t = typeof langCtx.t === 'function' ? langCtx.t : (k) => k;
  const themeContext = useContext((typeof window !== 'undefined' && window.AlloThemeContext) || StudentInteractionThemeFallbackContext);
  const styles = getStudentInteractionThemeStyles(themeContext);
  const [crisisBanner, setCrisisBanner] = useState('');
  const draftRootRef = useRef(null);
  const { bt, readingTheme, rsReady, canSpeak, isSpeaking, stopSpeech, toggleSpeech } = useStudentInteractionReadingSupport(status !== 'grading', status);
  useEffect(() => { _ensureStudentInteractionA11yCss(); }, []);
  const safeDraftCount = Math.max(1, Math.trunc(Number(draftCount) || 1));
  const safeCancel = () => { if (typeof onCancel === 'function') onCancel(); };
  const handleScreenedSubmit = () => {
    const crisis = _siScreenCrisis(normalizedDraft);
    if (crisis) {
      setCrisisBanner(crisis.message);
      return;
    }
    setCrisisBanner('');
    if (typeof onSubmit === 'function') onSubmit();
  };
  const say = (key, fallback, opts) => {
    try {
      const v = key ? (opts ? t(key, opts) : t(key)) : '';
      return typeof v === 'string' && v && v !== key ? v : fallback;
    } catch (_) {
      return fallback;
    }
  };
  const focusRing = cx('focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500', styles.focusOffset);
  const normalizedDraft = String(draftText || '');
  const trimmedDraft = normalizedDraft.trim();
  const wordCount = trimmedDraft ? trimmedDraft.split(/\s+/).length : 0;
  const charCount = normalizedDraft.length;
  const prevWordCount = String(previousDraft || '').trim() ? String(previousDraft || '').trim().split(/\s+/).length : 0;
  const wordDelta = prevWordCount > 0 ? wordCount - prevWordCount : null;
  const normalizedCriteria = Array.isArray(rubricCriteria)
    ? rubricCriteria.map((item) => (typeof item === 'string' ? item : (item && (item.criterion || item.name || item.title || item.description)))).filter(Boolean)
    : [];
  const renderRubric = () => {
    if (!gradingDetails || !Array.isArray(gradingDetails.breakdown)) return null;
    const hasRawScore = typeof gradingDetails.rawScore === 'number' && Number.isFinite(gradingDetails.rawScore);
    return (
      <div className={cx('rounded-xl shadow-sm overflow-hidden mb-6', styles.panel)}>
        <div className={cx('p-4 border-b flex justify-between items-center gap-3', styles.panelSoft)}>
          <h3 className={cx('font-bold', styles.title)}>{say('mastery.feedback', 'Feedback')} & {say('mastery.score', 'Score')}</h3>
          {hasRawScore && (
            <div className={cx('px-4 py-1 rounded-full text-sm font-black border', status === 'mastery' ? styles.positive : styles.stat)}>
              {say('mastery.score', 'Score')}: {gradingDetails.rawScore}/100
            </div>
          )}
        </div>
        <div className="divide-y divide-slate-200/40">
          {gradingDetails.breakdown.map((grade, idx) => {
            if (!grade || typeof grade !== 'object') return null;
            const maxVal = Number(grade.max) > 0 ? Number(grade.max) : 5;
            const scoreVal = Number.isFinite(Number(grade.score)) ? Number(grade.score) : 0;
            const pct = Math.max(0, Math.min(100, Math.round((scoreVal / maxVal) * 100)));
            const isMet = scoreVal >= maxVal * 0.8;
            const criterionName = grade.criterion || 'Criterion';
            return (
              <div key={idx} className="p-4 md:p-6">
                <div className="mb-2 flex flex-wrap justify-between items-center gap-2">
                    <h4 className={cx('font-bold text-sm uppercase tracking-wider', styles.title)}>{criterionName}</h4>
                    <div className="flex items-center gap-2">
                      <span
                        data-rubric-criterion-status={isMet ? 'met' : 'revise'}
                        className={cx('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border', isMet ? styles.positive : styles.needsWork)}
                      >
                        <span aria-hidden="true">{isMet ? '✓' : '!'}</span>
                        <span>{isMet ? say('mastery.status_met', 'Met') : say('mastery.status_revise', 'Needs revision')}</span>
                      </span>
                      <span className={cx('text-xs font-semibold', styles.muted)}>{say('mastery.achieved_level', 'Score')}: {scoreVal}/{maxVal}</span>
                    </div>
                </div>
                <div
                  role="progressbar"
                  aria-label={criterionName}
                  aria-valuemin={0}
                  aria-valuemax={maxVal}
                  aria-valuenow={scoreVal}
                  aria-valuetext={_alloW2T("student_interaction.ui.of", "{v1}: {v2} of {v3} ({v4}%), {v5}", { v1: criterionName, v2: scoreVal, v3: maxVal, v4: pct, v5: isMet ? 'Met' : 'Needs revision' })}
                  className={cx('w-full h-2 rounded-full overflow-hidden mb-2', styles.progressTrack)}
                >
                  <div className={cx('h-full rounded-full', isMet ? styles.progressFillMet : styles.progressFillRevise)} style={{ width: `${pct}%` }} />
                </div>
                {grade.reason && (
                    <div className={cx('mt-2 text-sm p-3 rounded-lg border-s-4', isMet ? styles.positive : styles.needsWork)}>
                        <span className="font-bold me-1">{say('mastery.feedback', 'Feedback')}:</span> {bt(grade.reason)}
                    </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  if (status === 'writing') {
    const draftTitle = say('mastery.draft_label', `Draft ${safeDraftCount}`, { count: safeDraftCount });
    return (
      <div ref={draftRootRef} data-student-interaction="true" data-help-key="student_draft_workspace" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} className="max-w-4xl mx-auto p-2">
        <div className={cx('rounded-2xl shadow-xl overflow-hidden', styles.panel)}>
            <div className={cx('p-4 flex flex-wrap items-center justify-between gap-3', styles.header)}>
                <div className="flex items-center gap-3">
                    <div className={cx('p-2 rounded-full', styles.iconBubble)} aria-hidden="true"><BookOpen size={20} /></div>
                    <div>
                        <h2 className="font-bold text-lg">{draftTitle}</h2>
                        <p className={cx('text-xs', styles.headerText)}>{bt(say('mastery.instruction', 'Write your response below, then submit for feedback.'))}</p>
                    </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <StudentReadingActions
                    rsReady={rsReady}
                    canSpeak={canSpeak}
                    isSpeaking={isSpeaking}
                    rsAttr="data-draft-reading-settings"
                    listenAttr="data-draft-listen"
                    rsLabel={say('reading_settings.title', 'Reading & Display Settings')}
                    listenLabel={say('common.listen', 'Listen')}
                    stopLabel={say('common.stop', 'Stop')}
                    btnClass={cx(styles.secondary, focusRing)}
                    activeBtnClass={cx(styles.primary, focusRing)}
                    onOpenReadingSettings={(e) => {
                      const opts = { opener: e.currentTarget, container: draftRootRef.current, t };
                      if (typeof window.__alloOpenReadingSettings === 'function') window.__alloOpenReadingSettings(opts);
                      else if (window.AlloModules?.UIFontLibrary?.openReadingSettings) window.AlloModules.UIFontLibrary.openReadingSettings(opts);
                    }}
                    onToggleSpeak={() => {
                      const spoken = [draftTitle + '.', say('mastery.instruction', 'Write your response below, then submit for feedback.'), normalizedCriteria.join('. '), trimmedDraft].filter(Boolean).join(' ');
                      toggleSpeech(spoken);
                    }}
                  />
                  <button type="button" onClick={() => { stopSpeech(); safeCancel(); }} className={cx('min-h-11 min-w-11 inline-flex items-center justify-center p-2 rounded-full transition-colors motion-reduce:transition-none', styles.secondary, focusRing)} aria-label={say('common.close', 'Close')}><X size={20} aria-hidden="true" /></button>
                </div>
            </div>
            <div className="p-6">
                {crisisBanner && (
                  <div role="alert" className={cx('mb-4 rounded-xl p-4 text-sm font-semibold', styles.crisis)}>
                    {crisisBanner}
                  </div>
                )}
                {normalizedCriteria.length > 0 && (
                  <details data-draft-rubric-disclosure="true" className={cx('mb-4 rounded-xl border p-3', styles.panelSoft)}>
                    <summary className={cx('min-h-11 flex items-center cursor-pointer text-xs font-bold uppercase tracking-wider rounded-lg px-2', styles.title, focusRing)}>
                      {say('mastery.rubric_checklist', `Rubric checklist (${normalizedCriteria.length})`, { count: normalizedCriteria.length })}
                    </summary>
                    <ul className={cx('mt-2 ps-5 list-disc space-y-1 text-sm', styles.text)}>
                      {normalizedCriteria.map((criterion, idx) => (
                        <li key={idx}>{bt(criterion)}</li>
                      ))}
                    </ul>
                  </details>
                )}
                <label htmlFor="mastery-writing-draft-textarea" className="sr-only">{say('mastery.draft_aria', 'Draft response')}</label>
                <textarea
                    id="mastery-writing-draft-textarea"
                    aria-label={say('mastery.draft_aria', say('mastery.placeholder', 'Draft response'))}
                    aria-describedby="mastery-writing-meta"
                    value={normalizedDraft}
                    onChange={(e) => setDraftText && setDraftText(e.target.value)}
                    className={cx('w-full h-64 p-4 border-2 rounded-xl focus:ring-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 resize-none text-base leading-relaxed', styles.input)}
                    placeholder={say('mastery.placeholder', 'Write your draft here...')}
                    autoFocus
                    data-help-key="mastery_draft_input"
                />
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span id="mastery-writing-meta" data-draft-word-count="true" role="status" aria-live="polite" className={cx('text-xs font-semibold', styles.muted)}>
                        {wordCount} {wordCount === 1 ? 'word' : 'words'} · {charCount} {charCount === 1 ? 'character' : 'characters'}
                      </span>
                      {trimmedDraft.length > 0 && typeof setDraftText === 'function' && (
                        <button
                          type="button"
                          data-draft-clear="true"
                          onClick={() => setDraftText('')}
                          className={cx('min-h-11 px-3 rounded-lg text-xs font-bold transition-colors motion-reduce:transition-none', styles.secondary, focusRing)}
                        >
                          {say('common.clear', 'Clear draft')}
                        </button>
                      )}
                    </div>
                    <button type="button"
                        onClick={handleScreenedSubmit}
                        disabled={!trimmedDraft}
                        className={cx('min-h-11 font-bold py-3 px-8 rounded-full transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-105 active:scale-95 disabled:opacity-60 disabled:scale-100 disabled:cursor-not-allowed flex items-center gap-2', styles.primary, focusRing)}
                    >
                        {say('mastery.submit_feedback', 'Submit for Feedback')} <ArrowRight size={18} aria-hidden="true" />
                    </button>
                </div>
            </div>
        </div>
      </div>
    );
  }
  if (status === 'grading') {
    return (
      <div data-student-interaction="true" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} className={cx('flex flex-col items-center justify-center h-96 p-8', styles.panel)} role="status" aria-live="polite" aria-atomic="true" aria-busy="true">
        <div className="relative" aria-hidden="true">
            <div className="w-20 h-20 border-4 border-indigo-100 rounded-full"></div>
            <div className="w-20 h-20 border-4 border-t-indigo-600 border-r-indigo-600 border-b-transparent border-l-transparent rounded-full animate-spin motion-reduce:animate-none absolute top-0 left-0"></div>
            <div className={cx('absolute inset-0 flex items-center justify-center', styles.title)}>
                <RefreshCw size={24} className="animate-spin motion-reduce:animate-none" />
            </div>
        </div>
        <h2 className={cx('mt-6 text-xl font-bold animate-pulse motion-reduce:animate-none', styles.title)}>{t('mastery.analyzing')}</h2>
        <p className={cx('mt-2', styles.text)}>{t('mastery.criteria_check')}</p>
      </div>
    );
  }
  if (status === 'revision') {
    const newDraftLabel = say('mastery.new_draft', `Draft ${safeDraftCount + 1}`, { count: safeDraftCount + 1 });
    return (
      <div ref={draftRootRef} data-student-interaction="true" data-help-key="student_draft_workspace" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} className="max-w-6xl mx-auto p-4 md:p-6 space-y-8 animate-in motion-reduce:animate-none fade-in slide-in-from-bottom-4 duration-500">
        {crisisBanner && (
          <div role="alert" className={cx('rounded-xl p-4 text-sm font-semibold', styles.crisis)}>
            {crisisBanner}
          </div>
        )}
        <div className={cx('flex flex-wrap justify-between items-center gap-3 p-4 rounded-xl', styles.needsWork)}>
             <div className="flex items-center gap-3">
                 <div className={cx('p-2 rounded-full', styles.iconBubble)} aria-hidden="true">
                     <RefreshCw size={24} />
                 </div>
                 <div>
                     <h2 className={cx('text-xl font-black', styles.title)}>{say('mastery.revision_required', 'Revision Needed')}</h2>
                     <span className="sr-only" role="status" aria-live="polite">{t('mastery.revision_required')}</span>
                     <p className={cx('text-sm', styles.text)}>{bt(say('mastery.revision_desc', 'Use the feedback below to improve your next draft.'))}</p>
                 </div>
             </div>
             <div className="flex items-center gap-2">
                 {typeof gradingDetails?.rawScore === 'number' && Number.isFinite(gradingDetails.rawScore) && (
                   <div className={cx('hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg shadow-sm me-2', styles.panel)}>
                       <Star size={16} className="text-yellow-500 fill-current" aria-hidden="true" />
                       <span className={cx('text-xs font-bold', styles.text)}>{say('mastery.current_progress', 'Current score')}: {gradingDetails.rawScore}/100</span>
                   </div>
                 )}
                 <StudentReadingActions
                   rsReady={rsReady}
                   canSpeak={canSpeak}
                   isSpeaking={isSpeaking}
                   rsAttr="data-draft-reading-settings"
                   listenAttr="data-draft-listen"
                   rsLabel={say('reading_settings.title', 'Reading & Display Settings')}
                   listenLabel={say('common.listen', 'Listen')}
                   stopLabel={say('common.stop', 'Stop')}
                   btnClass={cx(styles.secondary, focusRing)}
                   activeBtnClass={cx(styles.primary, focusRing)}
                   onOpenReadingSettings={(e) => {
                     const opts = { opener: e.currentTarget, container: draftRootRef.current, t };
                     if (typeof window.__alloOpenReadingSettings === 'function') window.__alloOpenReadingSettings(opts);
                     else if (window.AlloModules?.UIFontLibrary?.openReadingSettings) window.AlloModules.UIFontLibrary.openReadingSettings(opts);
                   }}
                   onToggleSpeak={() => {
                     const reasons = Array.isArray(gradingDetails?.breakdown) ? gradingDetails.breakdown.map((g) => g && g.reason ? ((g.criterion || '') + ': ' + g.reason) : '').filter(Boolean).join('. ') : '';
                     const spoken = [say('mastery.revision_required', 'Revision Needed') + '.', say('mastery.revision_desc', 'Use the feedback below to improve your next draft.'), reasons].filter(Boolean).join(' ');
                     toggleSpeech(spoken);
                   }}
                 />
                 <button type="button" onClick={() => { stopSpeech(); safeCancel(); }} className={cx('min-h-11 min-w-11 inline-flex items-center justify-center p-2 rounded-full transition-colors motion-reduce:transition-none', styles.secondary, focusRing)} aria-label={say('common.close', 'Close')}><X size={20} aria-hidden="true" /></button>
             </div>
        </div>
        {gradingDetails?.verbatimCopyWarning && (
          <div data-draft-verbatim-copy-warning="true" role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-950">
            {say('mastery.verbatim_copy_notice', 'Originality reminder: Put short direct quotes in quotation marks and explain the ideas in your own words to reach Mastery.')}
          </div>
        )}
        {renderRubric()}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
                <div id="mastery-locked-draft-heading" className={cx('text-xs font-bold uppercase tracking-wider flex items-center gap-2', styles.muted)}>
                    <History size={14} aria-hidden="true" /> {say('mastery.locked_draft', `Previous Draft ${safeDraftCount}`, { count: safeDraftCount })}
                </div>
                <div role="region" tabIndex={0} aria-labelledby="mastery-locked-draft-heading" className={cx('p-6 rounded-xl h-96 overflow-y-auto font-serif relative whitespace-pre-wrap', styles.panelSoft, focusRing)}>
                    <div data-si-end="4" className={cx('absolute top-4 end-4', styles.muted)} aria-hidden="true">
                        <Lock size={20} aria-hidden="true" />
                    </div>
                    {bt(previousDraft)}
                </div>
            </div>
            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="mastery-new-draft-textarea" className={cx('text-xs font-bold uppercase tracking-wider flex items-center gap-2', styles.title)}>
                      <BookOpen size={14} aria-hidden="true" /> {newDraftLabel}
                  </label>
                  {trimmedDraft.length > 0 && typeof setDraftText === 'function' && (
                    <button
                      type="button"
                      data-draft-clear="true"
                      onClick={() => setDraftText('')}
                      className={cx('min-h-11 px-3 rounded-lg text-xs font-bold transition-colors motion-reduce:transition-none', styles.secondary, focusRing)}
                    >
                      {say('common.clear', 'Clear draft')}
                    </button>
                  )}
                </div>
                <div className="relative h-96">
                    <textarea
                        id="mastery-new-draft-textarea"
                        data-help-key="mastery_draft_input"
                        aria-label={newDraftLabel}
                        aria-describedby="mastery-revision-meta"
                        value={normalizedDraft}
                        onChange={(e) => setDraftText && setDraftText(e.target.value)}
                        className={cx('w-full h-full p-6 border-2 rounded-xl focus:ring-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 resize-none font-serif text-lg leading-relaxed shadow-sm', styles.input)}
                        placeholder={say('mastery.rewrite_placeholder', 'Write your revised response here...')}
                    />
                </div>
                <div id="mastery-revision-meta" data-draft-word-count="true" role="status" aria-live="polite" className={cx('text-xs font-semibold', styles.muted)}>
                  {wordCount} {wordCount === 1 ? 'word' : 'words'} · {charCount} {charCount === 1 ? 'character' : 'characters'}
                  {wordDelta !== null ? (" " + _alloW2T("student_interaction.ui.vs_previous_draft", "({v1}{v2} vs previous draft)", { v1: wordDelta >= 0 ? '+' : '', v2: wordDelta })) : ''}
                </div>
            </div>
        </div>
        <div className="sticky bottom-6 z-50 flex justify-center">
            <button type="button"
                onClick={handleScreenedSubmit}
                disabled={!trimmedDraft}
                className={cx('min-h-11 font-bold py-4 px-10 rounded-full shadow-xl hover:shadow-2xl hover:scale-105 transition-all motion-reduce:transition-none flex items-center gap-3 active:scale-95 disabled:opacity-60 disabled:scale-100 disabled:cursor-not-allowed', styles.primary, focusRing)}
            >
                {say('mastery.submit_revision', 'Submit Revision')} <ArrowRight size={20} aria-hidden="true" />
            </button>
        </div>
      </div>
    );
  }
  if (status === 'mastery') {
    const hasFiniteFinalScore = typeof finalScore === 'number' && Number.isFinite(finalScore);
    const hasFiniteRawScore = typeof gradingDetails?.rawScore === 'number' && Number.isFinite(gradingDetails.rawScore);
    const hasFiniteXp = typeof xpEarned === 'number' && Number.isFinite(xpEarned);
    return (
      <div ref={draftRootRef} data-student-interaction="true" data-help-key="student_draft_workspace" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} className="max-w-4xl mx-auto p-8 text-center overflow-x-clip animate-in motion-reduce:animate-none zoom-in duration-500">
        <div className="flex items-center justify-end gap-1.5 mb-2">
          <StudentReadingActions
            rsReady={rsReady}
            canSpeak={canSpeak}
            isSpeaking={isSpeaking}
            rsAttr="data-draft-reading-settings"
            listenAttr="data-draft-listen"
            rsLabel={say('reading_settings.title', 'Reading & Display Settings')}
            listenLabel={say('common.listen', 'Listen')}
            stopLabel={say('common.stop', 'Stop')}
            btnClass={cx(styles.secondary, focusRing)}
            activeBtnClass={cx(styles.primary, focusRing)}
            onOpenReadingSettings={(e) => {
              const opts = { opener: e.currentTarget, container: draftRootRef.current, t };
              if (typeof window.__alloOpenReadingSettings === 'function') window.__alloOpenReadingSettings(opts);
              else if (window.AlloModules?.UIFontLibrary?.openReadingSettings) window.AlloModules.UIFontLibrary.openReadingSettings(opts);
            }}
            onToggleSpeak={() => {
              const spoken = [say('mastery.excellent_work', 'Excellent Work!'), say('mastery.mastery_desc', 'Your supported draft meets the rubric criteria for this task. Supported-draft progress shows strong work with frames and does not by itself establish independent mastery.'), gradingDetails?.feedback?.strength || ''].filter(Boolean).join(' ');
              toggleSpeech(spoken);
            }}
          />
        </div>
        <div className="mb-8 relative inline-block">
            <div className="absolute inset-0 bg-yellow-400 blur-3xl opacity-20 rounded-full animate-pulse motion-reduce:animate-none" aria-hidden="true"></div>
            <Trophy size={120} className="text-yellow-500 fill-yellow-200 relative z-10 drop-shadow-lg mx-auto" aria-hidden="true" />
            <div data-si-sm-end-neg="12" className={cx('absolute -top-4 end-0 sm:-end-12 border-2 px-4 py-1 rounded-full font-black text-sm rotate-12 shadow-md', styles.stat)}>
                {say('mastery.mastery_achieved', 'Draft Criteria Met')}
            </div>
        </div>
        <h2 className={cx('text-5xl font-black mb-4 tracking-tight', styles.title)}>{say('mastery.excellent_work', 'Excellent Work!')}</h2>
        <span className="sr-only" role="status" aria-live="polite">{t('mastery.excellent_work')}</span>
        <p className={cx('text-xl mb-8 max-w-2xl mx-auto', styles.text)}>
            {bt(say('mastery.mastery_desc', 'Your supported draft meets the rubric criteria for this task. Supported-draft progress shows strong work with frames and does not by itself establish independent mastery.'))}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10 max-w-3xl mx-auto">
            {(hasFiniteFinalScore || hasFiniteRawScore) && <div className={cx('p-6 rounded-2xl', styles.stat)}>
                <div className={cx('font-bold uppercase text-xs mb-2', styles.muted)}>{say('mastery.final_score', 'Final Score')}</div>
                <div className={cx('text-5xl font-black', styles.title)}>{hasFiniteFinalScore ? finalScore : gradingDetails.rawScore}</div>
            </div>}
            <div className={cx('p-6 rounded-2xl', styles.stat)}>
                <div className={cx('font-bold uppercase text-xs mb-2', styles.muted)}>{say('mastery.drafts', 'Drafts')}</div>
                <div className={cx('text-5xl font-black', styles.title)}>{safeDraftCount}</div>
            </div>
            {hasFiniteXp && <div className={cx('p-6 rounded-2xl', styles.stat)}>
                <div className={cx('font-bold uppercase text-xs mb-2', styles.muted)}>{say('mastery.xp_earned', 'XP Earned')}</div>
                <div className={cx('text-5xl font-black', styles.title)}>+{xpEarned}</div>
            </div>}
        </div>
        {gradingDetails?.feedback?.strength && (
             <div className={cx('p-6 rounded-2xl shadow-sm text-start mb-8 max-w-3xl mx-auto', styles.panel)}>
                 <h3 className={cx('font-bold flex items-center gap-2 mb-2', styles.title)}>
                     <Star size={16} className="text-yellow-500 fill-current" aria-hidden="true"/> {say('mastery.teacher_feedback', 'Strengths')}
                 </h3>
                 <p className={cx('italic', styles.text)}>"{bt(gradingDetails.feedback.strength)}"</p>
             </div>
        )}
        <button type="button"
            onClick={safeCancel}
            className={cx('min-h-11 font-bold py-3 px-12 rounded-full shadow-lg transition-transform motion-reduce:transition-none motion-reduce:transform-none hover:scale-105 active:scale-95', styles.primary, focusRing)}
        >
            {say('mastery.continue', 'Continue')}
        </button>
      </div>
    );
  }
  return null;
});
