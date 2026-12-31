/**
 * AlloFlow LearningHubModal Module
 * Auto-generated. Source: view_learning_hub_modal_source.jsx
 */
(function() {
  'use strict';
  if (typeof window === 'undefined') return;
  if (window.AlloModules && window.AlloModules.LearningHubModal) {
    console.log('[CDN] LearningHubModal already loaded, skipping');
    return;
  }
  var React = window.React;
  if (!React) { console.error('[LearningHubModal] React not found on window'); return; }

var _alloS2PropT = null;
function _alloS2T(key, fallback, params) {
  var fn = (typeof _alloS2PropT === "function" ? _alloS2PropT : null) || (typeof window !== "undefined" && typeof window.__alloT === "function" ? window.__alloT : null);
  var val = null;
  if (fn) {
    try {
      val = params !== void 0 ? fn(key, params) : fn(key);
    } catch (_) {
      val = null;
    }
  }
  var out = typeof val === "string" && val.trim() && val !== key ? val : fallback;
  if (params && typeof params === "object" && typeof out === "string") {
    Object.keys(params).forEach(function(name) {
      out = out.split("{" + name + "}").join(String(params[name]));
    });
  }
  return out;
}
function _ensureLearningHubA11yCss() {
  if (typeof document === "undefined" || !document.head || typeof document.getElementById !== "function" || typeof document.createElement !== "function") return;
  if (document.getElementById("allo-learning-hub-a11y-css")) return;
  const st = document.createElement("style");
  st.id = "allo-learning-hub-a11y-css";
  st.textContent = [
    '[data-learning-hub-modal="true"] button,[data-learning-hub-modal="true"] a,[data-learning-hub-modal="true"] input,[data-learning-hub-modal="true"] select,[data-learning-hub-modal="true"] summary{touch-action:manipulation;}',
    '[data-learning-hub-modal="true"] button:focus-visible,[data-learning-hub-modal="true"] a:focus-visible,[data-learning-hub-modal="true"] input:focus-visible,[data-learning-hub-modal="true"] select:focus-visible,[data-learning-hub-modal="true"] summary:focus-visible{outline:2px solid #4f46e5;outline-offset:2px;}',
    '@media (forced-colors: active){[data-learning-hub-modal="true"] :focus-visible{outline:2px solid Highlight;outline-offset:2px;}}',
    `
    [data-learning-hub-modal] [hidden]{display:none!important}
    [data-learning-hub-modal] :is(button,summary,select){max-width:100%;overflow-wrap:anywhere}
    [data-learning-hub-modal] :is(button,summary,select,input){scroll-margin-block:.5rem}
    [data-learning-hub-modal] #learning-hub-search{font-size:1rem}
    [data-learning-hub-modal] .lh-controls{display:flex;flex-wrap:wrap;gap:.5rem;align-items:start}
    [data-learning-hub-modal] [data-hub-section-filter-bar] select{display:none}
    [data-learning-hub-modal] [data-hub-more-options]{flex:1 1 auto;min-width:0}
    [data-learning-hub-modal] [data-hub-more-options][open]{flex-basis:100%}
    [data-learning-hub-modal] [data-hub-more-options] summary::after{content:"";width:.55rem;height:.55rem;border-inline-end:2px solid;border-bottom:2px solid;transform:rotate(45deg);flex-shrink:0}
    [data-learning-hub-modal] [data-hub-more-options][dir=rtl] summary::after,[data-learning-hub-modal] [data-hub-more-options]:dir(rtl) summary::after{transform:rotate(-45deg)}
    [data-learning-hub-modal] [data-hub-more-options][open] summary::after{rotate:180deg}
    [data-learning-hub-modal] .lh-shortcuts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}
    [data-learning-hub-modal] .lh-shortcuts button{min-width:0;overflow-wrap:anywhere}
    @media (max-width:639px){
      [data-learning-hub-modal]{padding:.875rem;overscroll-behavior:contain}
      [data-learning-hub-modal] #learning-hub-title{font-size:1.125rem;line-height:1.25;overflow-wrap:anywhere}
      [data-learning-hub-modal] #learning-hub-subtitle,[data-learning-hub-modal] [data-learning-hub-listen] span:last-child,[data-learning-hub-modal] [data-hub-section-heading] p{display:none}
      [data-learning-hub-modal] [data-learning-hub-listen]{padding-inline:.5rem}
      [data-learning-hub-modal] [data-hub-section-filter-bar]{flex:1 1 8rem;min-width:0}
      [data-learning-hub-modal] [data-hub-section-filter-bar] button,[data-learning-hub-modal] .lh-option-role{display:none}
      [data-learning-hub-modal] [data-hub-section-filter-bar] select{display:block;width:100%;min-width:0;font-size:1rem;min-height:46px}
      [data-learning-hub-modal] [data-hub-launch]{flex-direction:row;gap:.75rem;text-align:start;padding:.85rem;padding-inline-end:3.75rem}
      [data-learning-hub-modal] [data-hub-launch]>[aria-hidden]{font-size:1.6rem;line-height:1}
      [data-learning-hub-modal] [data-hub-launch]>div{min-width:0;overflow-wrap:anywhere}
      [data-learning-hub-modal] [data-hub-id]{min-width:0}
      [data-learning-hub-modal] #learning-tool-results{gap:.65rem}
    }
    `,
    '@media (prefers-reduced-motion: reduce){[data-learning-hub-modal="true"],[data-learning-hub-modal="true"] *,[data-learning-hub-modal="true"] *::before,[data-learning-hub-modal="true"] *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}',
    '@media print{[data-learning-hub-modal="true"],div.fixed:has(>[data-learning-hub-modal="true"]){display:none !important;}}',
    "@media screen {",
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"], [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-learning-hub-modal="true"] :where(div,section,article,header,footer,details)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]), [data-learning-hub-modal="true"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) [data-hub-launch="true"] { background: var(--allo-rt-surface, #fff3e8) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-learning-hub-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-learning-hub-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary)[class*="bg-"][class*="text-white"] { color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) { background: var(--allo-rt-control, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:is([aria-pressed="true"],[class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]):not(:disabled) { background: var(--allo-rt-link, #1d4ed8) !important; background-image: none !important; border-color: var(--allo-rt-link, #1d4ed8) !important; color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:is([aria-pressed="true"],[class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]):not(:disabled) * { color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:disabled { background: var(--allo-rt-surface-muted, #f6dcc9) !important; border: 1.5px dashed var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-muted, #6b4423) !important; opacity: 1 !important; cursor: not-allowed !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:disabled * { color: var(--allo-rt-muted, #6b4423) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-learning-hub-modal="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"], [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-reading-theme="dark"] { background-color: #1e293b !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"] :where(div,section,article,header,footer,details)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) { background-color: #0f172a !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:is([aria-pressed="true"],[class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]):not(:disabled) { background-color: #4338ca !important; background-image: none !important; border-color: #a5b4fc !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:is([aria-pressed="true"],[class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]):not(:disabled) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-600"],[class*="bg-emerald-700"],[class*="bg-teal-600"],[class*="bg-teal-700"],[class*="bg-purple-600"],[class*="bg-purple-700"],[class*="bg-violet-600"],[class*="bg-violet-700"],[class*="bg-blue-600"],[class*="bg-blue-700"],[class*="bg-cyan-700"],[class*="bg-rose-600"],[class*="bg-rose-700"],[class*="bg-amber-700"],[class*="bg-orange-700"],[class*="bg-pink-700"],[class*="bg-green-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) { background-color: #0f172a !important; background-image: none !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) * { color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:disabled { background-color: #0f172a !important; border: 1px dashed #475569 !important; color: #94a3b8 !important; opacity: 1 !important; cursor: not-allowed !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:disabled * { color: #94a3b8 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; color-scheme: dark !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] select { appearance: auto !important; -webkit-appearance: menulist !important; background-image: none !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"] input::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-learning-hub-modal="true"] :focus-visible { outline: 3px solid #fbbf24 !important; outline-offset: 2px !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"], [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-reading-theme="highContrast"] { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"] :where(div,section,article,header,footer,details)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div) { color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"] :where(h1,h2,h3,h4) { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:is([aria-pressed="true"],[class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]):not(:disabled) { background-color: #ffff00 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:is([aria-pressed="true"],[class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="from-indigo-600"],[class*="from-indigo-700"]):not(:disabled) * { color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="from-indigo-600"]):not([class*="from-indigo-700"]) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; cursor: not-allowed !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] button:disabled * { color: #cbd5e1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"] button span[class*="bg-"] { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; color-scheme: dark !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"][data-learning-hub-modal="true"][role="dialog"] select { appearance: auto !important; -webkit-appearance: menulist !important; background-image: none !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"] input::placeholder { color: #ffff00 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-learning-hub-modal="true"] :focus-visible, [data-learning-hub-modal="true"][data-reading-theme="highContrast"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    "}"
  ].join("\n");
  document.head.appendChild(st);
}
_ensureLearningHubA11yCss();
function LearningHubModal(props) {
  if (props && typeof props.t === "function") _alloS2PropT = props.t;
  const {
    setIsAlloHavenOpen,
    setIsLinguaPracticeOpen,
    setIsOpenGrooveOpen,
    setIsTestPrepHubOpen,
    setIsTimelineStudioOpen,
    setSelHubTab,
    setShowLearningHub = (() => {
    }),
    setShowLitLab,
    setShowLearningWebExplorer,
    setShowPoetTree,
    setShowResearchHub,
    setShowSelHub,
    setShowStemLab,
    setShowStoryForge,
    setStemLabTab,
    setStemLabTool,
    setLabToolData,
    showLearningHub = true,
    // Family Bridge launcher (2026-06-28): opens live two-way translation. Optional
    // default so a host that hasn't wired the setter still renders the hub.
    // BridgeSendModal is teacher-gated, so the card is only shown in teacher mode
    // (default false) to avoid a dead button for student/family entry points.
    setBridgeSendOpen = (() => {
    }),
    isTeacherMode = false,
    // Reading Library (2026-07-05): StoryWeaver open picture books. Optional —
    // card only renders when the host wires the setter.
    setIsReadingLibraryOpen,
    t = (() => ""),
    userRole = ""
  } = props;
  const isOpen = showLearningHub !== false;
  const dialogRef = React.useRef(null);
  const hubSearchRef = React.useRef(null);
  const hubOptionsRef = React.useRef(null);
  const backdropMouseDownRef = React.useRef(false);
  const closeHandlerRef = React.useRef(setShowLearningHub);
  closeHandlerRef.current = setShowLearningHub;
  React.useEffect(function() {
    if (!isOpen) return void 0;
    const dialog = dialogRef.current;
    if (!dialog) return void 0;
    const previousFocus = document.activeElement;
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = { root: dialog };
    trapStack.push(trap);
    const isolated = [];
    const seenSiblings = /* @__PURE__ */ new Set();
    let cursor = dialog;
    while (cursor && cursor.parentElement) {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach(function(sibling) {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || typeof sibling.matches === "function" && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region]')) return;
        seenSiblings.add(sibling);
        const hadInert = sibling.hasAttribute("inert");
        const prevInert = sibling.inert;
        const ariaHidden = sibling.getAttribute("aria-hidden");
        isolated.push({ sibling, hadInert, prevInert, ariaHidden });
        try {
          sibling.inert = true;
        } catch (_) {
        }
        try {
          sibling.setAttribute("inert", "");
        } catch (_) {
        }
        try {
          sibling.setAttribute("aria-hidden", "true");
        } catch (_) {
        }
      });
      if (parent === document.body) break;
      cursor = parent;
    }
    const scrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: "", overflow: "" });
    let scrollLocked = false;
    try {
      if (document.body) {
        if (++scrollLock.count === 1) {
          const savedOverflow = document.body.style.overflow;
          scrollLock.prev = savedOverflow;
          scrollLock.overflow = savedOverflow;
          document.body.style.overflow = "hidden";
        }
        scrollLocked = true;
      }
    } catch (_) {
    }
    const isTopTrap = function() {
      return trapStack[trapStack.length - 1] === trap;
    };
    const getFocusable = function() {
      return Array.from(dialog.querySelectorAll(
        'button:not([disabled]), summary, [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
      )).filter(function(element) {
        if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        let node = element;
        while (node && node !== dialog) {
          if (node !== element && node.matches && node.matches("details:not([open])")) {
            const directSummary = node.querySelector(":scope > summary");
            if (element !== directSummary) return false;
          }
          const style = typeof window.getComputedStyle === "function" ? window.getComputedStyle(node) : null;
          if (style && (style.display === "none" || style.visibility === "hidden")) return false;
          node = node.parentElement;
        }
        return true;
      });
    };
    _ensureLearningHubA11yCss();
    const first = window.matchMedia?.("(min-width: 861px) and (pointer: fine)")?.matches && hubSearchRef.current || getFocusable()[0];
    (first || dialog).focus();
    const onKeyDown = function(event) {
      if (event.defaultPrevented) return;
      if (event.target && typeof event.target.closest === "function" && event.target.closest("[data-allo-reading-settings]")) return;
      if (!isTopTrap()) return;
      if (!dialog.isConnected) return;
      if (event.key === "Escape") {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        closeHandlerRef.current && closeHandlerRef.current(false);
        return;
      }
      if (event.key !== "Tab" || event.ctrlKey || event.metaKey || event.altKey) return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const firstItem = focusable[0], lastItem = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) {
        event.preventDefault();
        (event.shiftKey ? lastItem : firstItem).focus();
      } else if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return function() {
      document.removeEventListener("keydown", onKeyDown);
      try {
        if (scrollLocked && document.body) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) document.body.style.overflow = scrollLock.prev ?? scrollLock.overflow ?? "";
        }
      } catch (_) {
      }
      isolated.forEach(function({ sibling, hadInert, prevInert, ariaHidden }) {
        if (!sibling || !sibling.isConnected) return;
        if (!hadInert) {
          try {
            sibling.inert = false;
          } catch (_) {
          }
          try {
            sibling.removeAttribute("inert");
          } catch (_) {
          }
        } else {
        }
        if (ariaHidden == null) {
          try {
            sibling.removeAttribute("aria-hidden");
          } catch (_) {
          }
        } else {
          try {
            if (ariaHidden !== "true") sibling.setAttribute("aria-hidden", ariaHidden);
          } catch (_) {
          }
        }
      });
      const wasTopTrap = isTopTrap();
      const trapIndex = trapStack.indexOf(trap);
      if (trapIndex !== -1) trapStack.splice(trapIndex, 1);
      if (wasTopTrap && previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected && typeof previousFocus.focus === "function") previousFocus.focus();
    };
  }, [isOpen]);
  const tr = (key, fallback) => {
    try {
      const value = typeof t === "function" ? t(key) : "";
      return value && value !== key ? value : fallback;
    } catch (_) {
      return fallback;
    }
  };
  const bionicHookRef = React.useRef(typeof window !== "undefined" && typeof window.__alloUseBionic === "function" ? window.__alloUseBionic : () => false);
  const bionicOn = bionicHookRef.current();
  const bt = (s) => bionicOn && typeof s === "string" && typeof window !== "undefined" && typeof window.__alloBionicReact === "function" ? window.__alloBionicReact(s) : s;
  const [readingTheme, setReadingTheme] = React.useState(() => {
    try {
      return typeof window !== "undefined" && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === "function" && window.__alloReadingSettings.get()?.readingTheme || "";
    } catch (_) {
      return "";
    }
  });
  const canOpenReadingSettings = () => typeof window !== "undefined" && (typeof window.__alloOpenReadingSettings === "function" && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === "function") || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === "function" && window.AlloModules.UIFontLibrary.readingSettingsAvailable()));
  const [rsReady, setRsReady] = React.useState(canOpenReadingSettings);
  const [isSpeakingHub, setIsSpeakingHub] = React.useState(false);
  const speakingHubRef = React.useRef(false);
  const spokeHubSynthRef = React.useRef(false);
  const isHubGlobalMuted = () => {
    if (typeof window === "undefined") return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === "function" && window.__alloIsGlobalMuted()) return true;
    } catch (_) {
    }
    return false;
  };
  const canSpeakHub = Boolean(
    typeof window !== "undefined" && (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === "function" || window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function")
  );
  const stopHubSpeech = () => {
    speakingHubRef.current = false;
    setIsSpeakingHub(false);
    try {
      if (typeof window !== "undefined" && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === "function") window.AlloSpeechPlayer.stop();
    } catch (_) {
    }
    if (spokeHubSynthRef.current && typeof window !== "undefined" && window.speechSynthesis && typeof window.speechSynthesis.cancel === "function") {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {
      }
      spokeHubSynthRef.current = false;
    }
  };
  React.useEffect(() => {
    if (!isOpen && (speakingHubRef.current || spokeHubSynthRef.current)) stopHubSpeech();
  }, [isOpen]);
  React.useEffect(() => {
    if (typeof window === "undefined") return void 0;
    const syncReading = (e) => {
      setRsReady(canOpenReadingSettings());
      try {
        const nextTheme = e && e.detail && typeof e.detail.readingTheme === "string" ? e.detail.readingTheme : window.__alloReadingSettings && typeof window.__alloReadingSettings.get === "function" && window.__alloReadingSettings.get()?.readingTheme || "";
        setReadingTheme(nextTheme || "");
      } catch (_) {
      }
    };
    const onMute = () => {
      if (isHubGlobalMuted() && speakingHubRef.current) stopHubSpeech();
    };
    const onSpeechState = (e) => {
      const d = e && e.detail;
      if (d && (d.playing === false || d.isPlaying === false || d.status === "idle" || d.status === "stopped")) {
        speakingHubRef.current = false;
        setIsSpeakingHub(false);
      }
    };
    syncReading();
    window.addEventListener("alloflow:reading-settings-changed", syncReading);
    window.addEventListener("alloflow:module-registry-changed", syncReading);
    window.addEventListener("alloflow-mute-changed", onMute);
    window.addEventListener("allo-speech-state", onSpeechState);
    return () => {
      window.removeEventListener("alloflow:reading-settings-changed", syncReading);
      window.removeEventListener("alloflow:module-registry-changed", syncReading);
      window.removeEventListener("alloflow-mute-changed", onMute);
      window.removeEventListener("allo-speech-state", onSpeechState);
      if (speakingHubRef.current || spokeHubSynthRef.current) stopHubSpeech();
    };
  }, []);
  const [textInquiryLaunchError, setTextInquiryLaunchError] = React.useState("");
  const openTextInquiryStudio = () => {
    let url = "https://alloflow-cdn.pages.dev/text_inquiry/text_inquiry.html?v=1";
    try {
      const loc = window.location || {};
      const host = loc.hostname || "";
      const pathname = loc.pathname || "";
      const isLocalHost = /^(localhost|127\.0\.0\.1)$/i.test(host);
      const isDesktopBundled = !!window._isDesktopBundledApp || isLocalHost && pathname.indexOf("/app/") === 0;
      const isAlloHosted = /^alloflow-cdn\.pages\.dev$/i.test(host) || /^(?:(?:www|app|cdn)\.)?alloflow\.org$/i.test(host);
      if (isDesktopBundled) url = new URL("text_inquiry/text_inquiry.html?v=1", loc.href).toString();
      else if (isLocalHost || isAlloHosted) url = new URL("/text_inquiry/text_inquiry.html?v=1", loc.origin).toString();
    } catch (_) {
    }
    let popup = null;
    try {
      popup = window.open(url, "alloflow-text-inquiry", "width=1320,height=900");
    } catch (_) {
      popup = null;
    }
    if (!popup) {
      setTextInquiryLaunchError(tr("learning_hub.text_inquiry_popup_blocked", "The Text Inquiry Studio window was blocked. Allow pop-ups for this site, then try again."));
      return;
    }
    try {
      popup.opener = null;
    } catch (_) {
    }
    setTextInquiryLaunchError("");
    setShowLearningHub(false);
  };
  const hubGridRef = React.useRef(null);
  const readHubAiHidden = () => {
    try {
      if (typeof window === "undefined") return true;
      if (window.__alloOfflineOnly === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window._alloQrBlocked === true || window.hideStudentAiFeatures === true) return true;
      const qr = window.__alloQrStudentMode;
      if (qr === true || qr && typeof qr === "object" && !(qr.allowAi === true && qr.aiDisabled !== true && qr.aiPolicy === "student-byok")) return true;
      const sp = window.StudentPolicy || window.AlloModules && window.AlloModules.StudentPolicy;
      if (sp && typeof sp === "object") {
        if (sp.disabled === true || sp.allowAi === false || sp.aiEnabled === false || sp.aiDisabled === true) return true;
        if (typeof sp.isAiDisabled === "function" && sp.isAiDisabled()) return true;
        if (typeof sp.isAiBlocked === "function" && sp.isAiBlocked()) return true;
        if (typeof sp.isAiAllowed === "function" && sp.isAiAllowed("text") === false) return true;
      }
      const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
      if (mp != null) {
        if (typeof mp !== "object" || mp.enabled === false || mp.allowAi === false || mp.aiEnabled === false || mp.disabled === true || mp.aiDisabled === true || mp.locked === true || mp.mode === "disabled" || mp.mode === "off" || mp.aiPolicy === "off" || mp.version !== 1 || !Array.isArray(mp.connections) || mp.connections.length === 0) return true;
      }
      const fn = window.callGemini;
      if (typeof fn === "function" && fn._alloQrBlocked === true) return true;
      if (typeof window.__alloAiUsable === "function" && !window.__alloAiUsable("text", fn)) return true;
      return false;
    } catch (_) {
      return true;
    }
  };
  const readHubAiStatus = () => {
    if (!readHubAiHidden()) return "";
    try {
      if (!isTeacherMode && !window.__alloOfflineOnly && !window.__alloAiSecretsLocked && (window.__alloStudentAiDisabled || window.hideStudentAiFeatures || window._alloQrBlocked || window.callGemini?._alloQrBlocked)) return "student";
    } catch (_) {
    }
    return "unavailable";
  };
  const [hubAiStatus, setHubAiStatus] = React.useState(readHubAiStatus);
  const hubAiHidden = Boolean(hubAiStatus);
  React.useEffect(() => {
    if (typeof window === "undefined") return void 0;
    const refresh = () => setHubAiStatus(readHubAiStatus());
    refresh();
    window.addEventListener("alloflow:student-ai-config-changed", refresh);
    window.addEventListener("alloflow:ai-config-changed", refresh);
    window.addEventListener("alloflow:ai-key-lock-changed", refresh);
    return () => {
      window.removeEventListener("alloflow:student-ai-config-changed", refresh);
      window.removeEventListener("alloflow:ai-config-changed", refresh);
      window.removeEventListener("alloflow:ai-key-lock-changed", refresh);
    };
  }, [showLearningHub, isTeacherMode]);
  const [hubQuery, setHubQuery] = React.useState("");
  const [hubCards, setHubCards] = React.useState([]);
  const getHubStorage = React.useCallback(() => {
    try {
      const isSharedStudent = typeof window !== "undefined" && (window.__alloStudentView === true || window.__alloLearnerRoleActive === true || Boolean(window.__alloQrStudentMode) || window.__alloIndependentMode === true);
      if (isSharedStudent) return typeof window !== "undefined" && window.sessionStorage ? window.sessionStorage : null;
      return typeof localStorage !== "undefined" ? localStorage : null;
    } catch (_) {
      return null;
    }
  }, []);
  const [hubFavoriteIds, setHubFavoriteIds] = React.useState(() => {
    try {
      const st = getHubStorage();
      const parsed = JSON.parse((st ? st.getItem("alloflow_hub_learning_favorites") : null) || "[]", function(k, v) {
        return k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v;
      });
      return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
    } catch (_) {
      return [];
    }
  });
  const [hubRecentIds, setHubRecentIds] = React.useState(() => {
    try {
      const st = getHubStorage();
      const parsed = JSON.parse((st ? st.getItem("alloflow_hub_learning_recent") : null) || "[]", function(k, v) {
        return k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v;
      });
      return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
    } catch (_) {
      return [];
    }
  });
  const [hubFavoritesOnly, setHubFavoritesOnly] = React.useState(false);
  const [hubSectionFilter, setHubSectionFilter] = React.useState("all");
  const [hubManageFavorites, setHubManageFavorites] = React.useState(false);
  const [hubMoreOpen, setHubMoreOpen] = React.useState(false);
  const closeHubOptions = () => {
    if (hubOptionsRef.current) hubOptionsRef.current.open = false;
    setHubMoreOpen(false);
    setHubManageFavorites(false);
  };
  const hubFiltered = Boolean(hubQuery.trim() || hubFavoritesOnly || hubSectionFilter !== "all");
  const [hubVisibleCount, setHubVisibleCount] = React.useState(0);
  const [hubUsageCounts, setHubUsageCounts] = React.useState(() => {
    try {
      const st = getHubStorage();
      const parsed = JSON.parse((st ? st.getItem("alloflow_hub_learning_usage") : null) || "{}", (k, v) => k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (_) {
      return {};
    }
  });
  const [hubCollapsedSections, setHubCollapsedSections] = React.useState(() => {
    try {
      const st = getHubStorage();
      const parsed = JSON.parse((st ? st.getItem("alloflow_hub_learning_collapsed") : null) || "[]", function(k, v) {
        return k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v;
      });
      return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
    } catch (_) {
      return [];
    }
  });
  const [hubRoleOverride, setHubRoleOverride] = React.useState(() => {
    try {
      const st = getHubStorage();
      const value = st ? st.getItem("alloflow_hub_learning_role") : "";
      return typeof value === "string" ? value : "";
    } catch (_) {
      return "";
    }
  });
  const toggleHubFavorite = (id) => {
    if (hubFavoritesOnly && hubFavoriteIds.includes(id) && hubGridRef.current?.contains(document.activeElement)) hubSearchRef.current?.focus();
    setHubFavoriteIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  };
  const toggleHubSection = (id) => setHubCollapsedSections((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  const activateHubCard = (id) => {
    const grid = hubGridRef.current;
    if (!grid) return;
    const shell = Array.from(grid.querySelectorAll("[data-hub-id]")).find((element) => element.dataset.hubId === id);
    if (shell?.dataset.hubAiOnly === "true" && readHubAiHidden()) return;
    const launch = shell && shell.querySelector("[data-hub-launch]");
    if (launch && !launch.disabled) launch.click();
  };
  React.useEffect(() => {
    try {
      const st = getHubStorage();
      if (st) st.setItem("alloflow_hub_learning_favorites", JSON.stringify(hubFavoriteIds));
    } catch (_) {
    }
  }, [hubFavoriteIds, getHubStorage]);
  React.useEffect(() => {
    try {
      const st = getHubStorage();
      if (st) st.setItem("alloflow_hub_learning_recent", JSON.stringify(hubRecentIds));
    } catch (_) {
    }
  }, [hubRecentIds, getHubStorage]);
  React.useEffect(() => {
    try {
      const st = getHubStorage();
      if (st) st.setItem("alloflow_hub_learning_usage", JSON.stringify(hubUsageCounts));
    } catch (_) {
    }
  }, [hubUsageCounts, getHubStorage]);
  React.useEffect(() => {
    try {
      const st = getHubStorage();
      if (st) st.setItem("alloflow_hub_learning_collapsed", JSON.stringify(hubCollapsedSections));
    } catch (_) {
    }
  }, [hubCollapsedSections, getHubStorage]);
  React.useEffect(() => {
    try {
      const st = getHubStorage();
      if (st) st.setItem("alloflow_hub_learning_role", hubRoleOverride);
    } catch (_) {
    }
  }, [hubRoleOverride, getHubStorage]);
  React.useLayoutEffect(() => {
    const grid = hubGridRef.current;
    if (!grid) return void 0;
    const shells = Array.from(grid.querySelectorAll("[data-hub-id]")).filter((shell) => !(hubAiHidden && shell.dataset.hubAiOnly === "true"));
    const cards = shells.map((shell) => {
      const launch = shell.querySelector("[data-hub-launch]");
      const titleEl = launch && launch.querySelector(".font-bold");
      const liveTitle = titleEl && typeof titleEl.textContent === "string" ? titleEl.textContent.trim() : "";
      return { id: shell.dataset.hubId, label: liveTitle || shell.dataset.hubLabel, section: shell.dataset.hubSection };
    });
    setHubCards((previous) => previous.length === cards.length && cards.every((card, i) => card.id === previous[i].id && card.label === previous[i].label && card.section === previous[i].section) ? previous : cards);
    const remember = (event) => {
      const launch = event.target && event.target.closest ? event.target.closest("[data-hub-launch]") : null;
      const shell = launch && launch.closest("[data-hub-id]");
      if (!shell || event.target.closest("[data-hub-favorite]")) return;
      const id = shell.dataset.hubId;
      if (!id || id === "__proto__" || id === "constructor" || id === "prototype") return;
      const st = getHubStorage();
      try {
        const curRecentRaw = JSON.parse((st ? st.getItem("alloflow_hub_learning_recent") : null) || "[]", function(k, v) {
          return k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v;
        });
        const curRecent = Array.isArray(curRecentRaw) ? curRecentRaw.filter((v) => typeof v === "string") : [];
        const nextRecent = [id, ...curRecent.filter((value) => value !== id)].slice(0, 5);
        if (st) st.setItem("alloflow_hub_learning_recent", JSON.stringify(nextRecent));
      } catch (_) {
      }
      try {
        const curUsageRaw = JSON.parse((st ? st.getItem("alloflow_hub_learning_usage") : null) || "{}", (k, v) => k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v);
        const curUsage = curUsageRaw && typeof curUsageRaw === "object" && !Array.isArray(curUsageRaw) ? curUsageRaw : {};
        const nextUsage = { ...curUsage, [id]: (Number(curUsage[id]) || 0) + 1 };
        if (st) st.setItem("alloflow_hub_learning_usage", JSON.stringify(nextUsage));
      } catch (_) {
      }
      setHubRecentIds((current) => [id, ...current.filter((value) => value !== id)].slice(0, 5));
      setHubUsageCounts((current) => ({ ...current, [id]: (Number(current[id]) || 0) + 1 }));
    };
    grid.addEventListener("click", remember, true);
    return () => grid.removeEventListener("click", remember, true);
  }, [isOpen, hubAiHidden, t, setIsReadingLibraryOpen, setStemLabTool, setLabToolData, setIsLinguaPracticeOpen, setIsTestPrepHubOpen, setShowLearningWebExplorer, setIsTimelineStudioOpen, setIsOpenGrooveOpen]);
  React.useLayoutEffect(() => {
    const grid = hubGridRef.current;
    if (!grid) return;
    const query = hubQuery.trim().toLowerCase();
    const shells = Array.from(grid.querySelectorAll("[data-hub-id]"));
    const visibleSections = /* @__PURE__ */ new Set();
    const filtered = Boolean(query || hubFavoritesOnly || hubSectionFilter !== "all");
    let count = 0;
    shells.forEach((shell) => {
      const text = (shell.textContent || "").toLowerCase();
      const aliases = [shell.dataset.hubLabel, shell.dataset.hubId, shell.dataset.hubId.replace(/-/g, " ")].join(" ").toLowerCase();
      const sectionCollapsed = hubCollapsedSections.includes(shell.dataset.hubSection);
      const aiOnlyHidden = hubAiHidden && shell.dataset.hubAiOnly === "true";
      const sectionMatches = hubSectionFilter === "all" || shell.dataset.hubSection === hubSectionFilter;
      const visible = !aiOnlyHidden && sectionMatches && (!query || text.includes(query) || aliases.includes(query)) && (!hubFavoritesOnly || hubFavoriteIds.includes(shell.dataset.hubId)) && (!sectionCollapsed || filtered);
      if (!visible && shell.contains(document.activeElement)) hubSearchRef.current?.focus();
      shell.hidden = !visible;
      shell.setAttribute("aria-hidden", visible ? "false" : "true");
      if (visible) {
        visibleSections.add(shell.dataset.hubSection);
        count += 1;
      }
    });
    Array.from(grid.querySelectorAll("[data-hub-section-heading]")).forEach((heading) => {
      const sectionId = heading.dataset.hubSectionHeading;
      const visible = filtered ? visibleSections.has(sectionId) : hubCards.some((card) => card.section === sectionId);
      heading.hidden = !visible;
      const toggle = heading.querySelector("[data-hub-section-toggle]");
      if (toggle) {
        const collapsed = hubCollapsedSections.includes(sectionId);
        const effectiveCollapsed = collapsed && !filtered;
        toggle.hidden = filtered;
        const name = heading.querySelector("h3")?.textContent || "";
        toggle.setAttribute("aria-label", (effectiveCollapsed ? tr("hub.expand_section", "Expand section") : tr("hub.collapse_section", "Collapse section")) + " \xB7 " + name);
        toggle.setAttribute("aria-expanded", effectiveCollapsed ? "false" : "true");
        toggle.textContent = effectiveCollapsed ? "+" : "-";
      }
    });
    setHubVisibleCount(count);
  }, [isOpen, hubQuery, hubFavoritesOnly, hubSectionFilter, hubFavoriteIds, hubCards, hubCollapsedSections, hubAiHidden, t]);
  const hubSections = [
    { id: "core", label: tr("learning_hub.section_core_title", "Core learning") },
    { id: "practice", label: tr("learning_hub.section_practice_title", "Practice and progress") },
    { id: "explore", label: tr("learning_hub.section_explore_title", "Explore and organize") },
    { id: "create", label: tr("learning_hub.section_create_title", "Create and express") }
  ].filter((sec) => hubCards.some((card) => card.section === sec.id));
  const launchSingleVisibleHubMatch = () => {
    const grid = hubGridRef.current;
    if (!grid || !hubQuery.trim()) return;
    const visibleShells = Array.from(grid.querySelectorAll("[data-hub-id]")).filter((el) => !el.hidden);
    if (visibleShells.length === 1) {
      activateHubCard(visibleShells[0].dataset.hubId);
    }
  };
  const hubRolePreference = hubRoleOverride || userRole || (isTeacherMode ? "teacher" : "student");
  const hubRoleRaw = String(hubRolePreference).toLowerCase();
  const hubRoleKey = hubRoleRaw.includes("family") ? "family" : hubRoleRaw.includes("teacher") || hubRoleRaw.includes("educator") ? "teacher" : "student";
  const hubRoleLabel = { teacher: tr("hub.role_teacher_lower", tr("hub.role_teacher", "Teachers")), student: tr("hub.role_student_lower", tr("hub.role_student", "Students")), family: tr("hub.role_family_lower", tr("hub.role_family", "Families")) }[hubRoleKey] || tr("hub.role_learners_lower", tr("hub.role_student", "Students"));
  const hubRoleRecommendations = { teacher: ["learning-web-explorer", "timeline-studio", "research-hub", "stem-lab", "reading-library"], student: ["reading-library", "stem-lab", "learning-web-explorer", "lumen-study", "text-inquiry"], family: ["reading-library", "lingua-practice", "sel-hub", "allohaven", "storyforge"] };
  const hubUsageRankedIds = Object.entries(hubUsageCounts).sort((a, b) => Number(b[1]) - Number(a[1])).map(([id]) => id);
  const quickCards = Array.from(/* @__PURE__ */ new Set([...hubFavoriteIds, ...hubRecentIds])).map((id) => hubCards.find((card) => card.id === id)).filter(Boolean);
  const roleIds = hubRoleRecommendations[hubRoleKey] || hubRoleRecommendations.student;
  const hubRecommendedIds = Array.from(/* @__PURE__ */ new Set([...roleIds.slice(0, 2), ...hubUsageRankedIds, ...roleIds]));
  const recommendedCards = hubRecommendedIds.map((id) => hubCards.find((card) => card.id === id)).filter((card) => card && !quickCards.includes(card)).slice(0, 5);
  const showQuickCards = !hubMoreOpen && quickCards.length > 0;
  const hubShortcuts = hubMoreOpen ? recommendedCards : (showQuickCards ? quickCards : recommendedCards).slice(0, 2);
  const toggleHubSpeech = () => {
    if (speakingHubRef.current) {
      stopHubSpeech();
      return;
    }
    if (isHubGlobalMuted()) {
      stopHubSpeech();
      return;
    }
    const names = hubCards.map((c) => c.label).filter(Boolean).join(", ");
    const spoken = [tr("learning_hub.title", "Learning Tools") + ".", tr("learning_hub.subtitle", "Choose a tool to explore") + ".", names].filter(Boolean).join(" ");
    try {
      if (typeof window !== "undefined" && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === "function") {
        speakingHubRef.current = true;
        setIsSpeakingHub(true);
        Promise.resolve(window.AlloSpeechPlayer.speak(spoken)).catch(() => {
          if (speakingHubRef.current) {
            speakingHubRef.current = false;
            setIsSpeakingHub(false);
          }
        });
        return;
      }
      if (typeof window !== "undefined" && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function") {
        window.speechSynthesis.cancel();
        const utter = new window.SpeechSynthesisUtterance(spoken);
        speakingHubRef.current = true;
        spokeHubSynthRef.current = true;
        setIsSpeakingHub(true);
        utter.onend = () => {
          spokeHubSynthRef.current = false;
          speakingHubRef.current = false;
          setIsSpeakingHub(false);
        };
        utter.onerror = () => {
          spokeHubSynthRef.current = false;
          speakingHubRef.current = false;
          setIsSpeakingHub(false);
        };
        (function(_u) {
          try {
            if (typeof window !== "undefined") {
              if (typeof window.__alloIsGlobalMuted === "function" && window.__alloIsGlobalMuted() || window._alloGlobalMute === true || window._alloGlobalMuted === true || window.__alloFlowMuted === true || window.__alloSoundMuted === true || typeof window.__alloIsTtsOff === "function" && window.__alloIsTtsOff() || typeof window.__alloIsTtsDisabled === "function" && window.__alloIsTtsDisabled()) {
                try {
                  if (_u && typeof _u.onend === "function") _u.onend();
                } catch (_) {
                }
                return;
              }
              try {
                var _rc = window.localStorage && window.localStorage.getItem("alloflow_ai_config");
                if (_rc) {
                  var _pc = JSON.parse(_rc, function(k, v) {
                    return k === "__proto__" || k === "constructor" || k === "prototype" ? void 0 : v;
                  });
                  if (_pc && _pc.ttsProvider === "off") {
                    try {
                      if (_u && typeof _u.onend === "function") _u.onend();
                    } catch (_) {
                    }
                    return;
                  }
                }
              } catch (_) {
              }
              if (_u) {
                if (!_u.lang || !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))) {
                  var _dl = typeof document !== "undefined" && document.documentElement && document.documentElement.lang || "en";
                  _u.lang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl) ? _dl : "en";
                }
                if (typeof window.__alloVoiceVolume === "number" && isFinite(window.__alloVoiceVolume)) _u.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
                if (typeof window.__alloPlaybackRate === "number" && isFinite(window.__alloPlaybackRate) && window.__alloPlaybackRate > 0) _u.rate = Math.max(0.5, Math.min(2, window.__alloPlaybackRate));
              }
            }
          } catch (_) {
          }
          window.speechSynthesis.speak(_u);
        })(utter);
      }
    } catch (_) {
      spokeHubSynthRef.current = false;
      speakingHubRef.current = false;
      setIsSpeakingHub(false);
    }
  };
  if (!isOpen) return null;
  return /* @__PURE__ */ React.createElement(
    "div",
    {
      className: "no-print print:hidden fixed inset-0 z-[260] bg-black/40 flex items-center justify-center overflow-y-auto p-3 sm:p-4",
      style: { zIndex: 260 },
      role: "presentation",
      onMouseDown: (e) => {
        backdropMouseDownRef.current = e.button === 0 && e.target === e.currentTarget;
      },
      onClick: (e) => {
        const shouldClose = backdropMouseDownRef.current && e.target === e.currentTarget;
        backdropMouseDownRef.current = false;
        if (shouldClose) setShowLearningHub(false);
      }
    },
    /* @__PURE__ */ React.createElement("div", { ref: dialogRef, tabIndex: -1, "data-learning-hub-modal": "true", "data-help-key": "learning_hub_modal", "data-reading-theme": readingTheme && readingTheme !== "default" ? readingTheme : void 0, className: "allo-docsuite bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-8 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2", style: { maxHeight: "90vh" }, role: "dialog", "aria-modal": "true", "aria-labelledby": "learning-hub-title", "aria-describedby": "learning-hub-subtitle", onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center justify-between gap-2 mb-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0", style: { flex: "1 1 7rem" } }, /* @__PURE__ */ React.createElement("h2", { id: "learning-hub-title", className: "text-xl font-bold text-slate-800 flex items-center gap-2" }, /* @__PURE__ */ React.createElement("svg", { width: "23", height: "23", "aria-hidden": "true", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.9", className: "text-indigo-700" }, /* @__PURE__ */ React.createElement("rect", { x: "3", y: "3", width: "7", height: "7", rx: "2" }), /* @__PURE__ */ React.createElement("rect", { x: "14", y: "3", width: "7", height: "7", rx: "2" }), /* @__PURE__ */ React.createElement("rect", { x: "3", y: "14", width: "7", height: "7", rx: "2" }), /* @__PURE__ */ React.createElement("rect", { x: "14", y: "14", width: "7", height: "7", rx: "2" })), " ", t("learning_hub.title") || "Learning Tools"), /* @__PURE__ */ React.createElement("p", { id: "learning-hub-subtitle", className: "text-sm text-slate-600 mt-1" }, bt(t("learning_hub.subtitle") || "Choose a tool to explore"))), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-1.5" }, rsReady && /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        "data-learning-hub-reading-settings": "true",
        "aria-haspopup": "dialog",
        "aria-label": tr("reading_settings.title", "Reading & Display Settings"),
        title: tr("reading_settings.title", "Reading & Display Settings"),
        onClick: (e) => {
          const opts = { opener: e.currentTarget, container: dialogRef.current, t };
          if (typeof window.__alloOpenReadingSettings === "function") window.__alloOpenReadingSettings(opts);
          else if (window.AlloModules?.UIFontLibrary?.openReadingSettings) window.AlloModules.UIFontLibrary.openReadingSettings(opts);
        },
        className: "min-w-11 min-h-11 px-2.5 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-sm font-black text-slate-800 hover:bg-slate-100 transition-colors motion-reduce:transition-none"
      },
      /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, "Aa")
    ), canSpeakHub && /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        "data-learning-hub-listen": "true",
        "aria-pressed": isSpeakingHub,
        "aria-label": isSpeakingHub ? tr("common.stop", "Stop") : tr("common.listen", "Listen"),
        title: isSpeakingHub ? tr("common.stop", "Stop") : tr("common.listen", "Listen"),
        onClick: toggleHubSpeech,
        className: `min-w-11 min-h-11 px-3 inline-flex items-center justify-center gap-1 rounded-lg border text-xs font-bold transition-colors motion-reduce:transition-none ${isSpeakingHub ? "border-indigo-700 bg-indigo-700 text-white hover:bg-indigo-800" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"}`
      },
      /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true" }, isSpeakingHub ? "\u23F9" : "\u{1F50A}"),
      /* @__PURE__ */ React.createElement("span", null, isSpeakingHub ? tr("common.stop", "Stop") : tr("common.listen", "Listen"))
    ), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setShowLearningHub(false), className: "min-w-11 min-h-11 p-2 inline-flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors motion-reduce:transition-none text-xl", "aria-label": t("learning_hub.close_aria") || "Close learning hub" }, "\u2715"))), /* @__PURE__ */ React.createElement("div", { className: "mb-3 space-y-2", role: "search", "aria-label": tr("hub.search_label", "Search tools") }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2" }, /* @__PURE__ */ React.createElement("label", { htmlFor: "learning-hub-search", className: "sr-only" }, tr("hub.search_label", "Search tools")), /* @__PURE__ */ React.createElement(
      "input",
      {
        ref: hubSearchRef,
        id: "learning-hub-search",
        dir: "auto",
        autoComplete: "off",
        "aria-controls": "learning-tool-results",
        "data-help-key": "learning_hub_search",
        type: "search",
        value: hubQuery,
        onChange: (event) => {
          closeHubOptions();
          setHubQuery(event.target.value);
        },
        onKeyDown: (event) => {
          if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
          if (event.key === "Escape" && hubQuery) {
            event.preventDefault();
            event.stopPropagation();
            if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === "function") event.nativeEvent.stopPropagation();
            setHubQuery("");
            return;
          }
          if (event.key === "Enter") {
            event.preventDefault();
            launchSingleVisibleHubMatch();
          } else if (event.key === "ArrowDown") {
            const firstCard = hubGridRef.current?.querySelector("[data-hub-id]:not([hidden]) [data-hub-launch]:not([disabled])");
            if (firstCard) {
              event.preventDefault();
              firstCard.focus();
            }
          }
        },
        placeholder: tr("hub.search_label", "Search tools"),
        style: { flex: "1 1 min(100%, 9rem)", minWidth: 0 },
        className: "min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      }
    ), hubQuery && /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "educator_hub_search_clear", onClick: () => {
      setHubQuery("");
      hubSearchRef.current?.focus();
    }, className: "min-h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600" }, tr("hub.clear_search", "Clear")), /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "learning_hub_favorites_only", "aria-pressed": hubFavoritesOnly, onClick: () => {
      closeHubOptions();
      setHubFavoritesOnly((value) => !value);
    }, className: `min-h-11 px-3 rounded-xl border text-sm font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${hubFavoritesOnly ? "border-amber-700 bg-amber-700 text-white hover:bg-amber-800" : "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"}` }, hubFavoritesOnly ? "\u2605 " : "\u2606 ", tr("hub.favorites_only", "Favorites"))), /* @__PURE__ */ React.createElement("div", { className: "lh-controls" }, hubSections.length >= 2 && /* @__PURE__ */ React.createElement("div", { "data-hub-section-filter-bar": "true", "data-help-key": "learning_hub_category_filter", className: "flex flex-wrap items-center gap-1.5", role: "group", "aria-label": tr("hub.filter_by_category", "Filter tools by category"), onKeyDown: (e) => {
      if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
      const btns = Array.from(e.currentTarget.querySelectorAll("button:not([disabled])")).filter((b) => !b.hidden && !b.closest("[hidden], [inert]"));
      const cur = btns.indexOf(e.target);
      if (cur < 0 || btns.length < 2) return;
      let rtl = false;
      try {
        rtl = getComputedStyle(e.currentTarget).direction === "rtl";
      } catch (_) {
        rtl = false;
      }
      let nextIdx = cur;
      if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = btns.length - 1;
      else if (e.key === "ArrowRight" && !rtl || e.key === "ArrowLeft" && rtl) nextIdx = (cur + 1) % btns.length;
      else nextIdx = (cur - 1 + btns.length) % btns.length;
      e.preventDefault();
      btns[nextIdx]?.focus();
    } }, /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        "data-hub-section-filter": "all",
        "aria-pressed": hubSectionFilter === "all",
        onClick: () => {
          closeHubOptions();
          setHubSectionFilter("all");
        },
        className: "min-h-11 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600 " + (hubSectionFilter === "all" ? "border-indigo-700 bg-indigo-700 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50")
      },
      tr("hub.section_all", "All")
    ), hubSections.map((sec) => {
      const selected = hubSectionFilter === sec.id;
      return /* @__PURE__ */ React.createElement(
        "button",
        {
          key: sec.id,
          type: "button",
          "data-hub-section-filter": sec.id,
          "aria-pressed": selected,
          onClick: () => {
            closeHubOptions();
            setHubSectionFilter(selected ? "all" : sec.id);
          },
          className: "min-h-11 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-indigo-600 " + (selected ? "border-indigo-700 bg-indigo-700 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50")
        },
        sec.label
      );
    }), /* @__PURE__ */ React.createElement(
      "select",
      {
        value: hubSectionFilter,
        "aria-label": tr("hub.filter_by_category", "Filter tools by category"),
        onChange: (event) => {
          closeHubOptions();
          setHubSectionFilter(event.target.value);
        },
        className: "rounded-xl border border-slate-300 bg-white px-2 font-semibold text-slate-700"
      },
      /* @__PURE__ */ React.createElement("option", { value: "all" }, tr("educator_hub.all_categories", "All categories")),
      hubSections.map((sec) => /* @__PURE__ */ React.createElement("option", { key: sec.id, value: sec.id }, sec.label))
    )), /* @__PURE__ */ React.createElement(
      "details",
      {
        ref: hubOptionsRef,
        "data-hub-more-options": "true",
        onToggle: (event) => {
          setHubMoreOpen(event.currentTarget.open);
          if (!event.currentTarget.open) setHubManageFavorites(false);
        },
        onKeyDown: (event) => {
          if (event.key !== "Escape" || event.defaultPrevented || !event.currentTarget.open || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
          const openSelect = event.target && typeof event.target.closest === "function" ? event.target.closest("select") : null;
          if (openSelect) {
            try {
              if (openSelect.matches(":open")) return;
            } catch (_) {
            }
          }
          event.preventDefault();
          event.stopPropagation();
          if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === "function") event.nativeEvent.stopPropagation();
          closeHubOptions();
          event.currentTarget.querySelector("summary")?.focus();
        },
        className: "rounded-xl border border-slate-300 bg-slate-50 px-3"
      },
      /* @__PURE__ */ React.createElement("summary", { className: "cursor-pointer select-none min-h-11 flex items-center justify-between gap-2 text-xs font-bold text-slate-700" }, /* @__PURE__ */ React.createElement("span", null, tr("common.more_options", "More options")), /* @__PURE__ */ React.createElement("span", { className: "lh-option-role text-xs font-medium text-slate-600" }, hubRoleLabel)),
      /* @__PURE__ */ React.createElement("div", { className: "mt-2 pb-1.5 flex flex-wrap items-center gap-2" }, /* @__PURE__ */ React.createElement("label", { htmlFor: "learning-hub-role", className: "text-xs font-bold text-slate-600" }, tr("hub.role_label", "Recommendations for")), /* @__PURE__ */ React.createElement("select", { id: "learning-hub-role", "data-help-key": "learning_hub_role", value: hubRoleKey, onChange: (event) => setHubRoleOverride(event.target.value), className: "min-h-11 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, /* @__PURE__ */ React.createElement("option", { value: "teacher" }, tr("hub.role_teacher", "Teachers")), /* @__PURE__ */ React.createElement("option", { value: "student" }, tr("hub.role_student", "Students")), /* @__PURE__ */ React.createElement("option", { value: "family" }, tr("hub.role_family", "Families"))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "learning_hub_manage_favorites", "aria-expanded": hubManageFavorites, onClick: () => setHubManageFavorites((value) => !value), className: `min-h-11 px-3 rounded-xl border text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${hubManageFavorites ? "border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}` }, tr("hub.manage_favorites", "Manage favorites"))),
      hubManageFavorites && hubCards.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "rounded-xl border border-slate-200 bg-slate-50 p-3", role: "region", "aria-label": tr("hub.manage_favorites", "Manage favorites") }, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2" }, hubCards.map((card) => /* @__PURE__ */ React.createElement("div", { key: card.id, className: "flex items-center gap-2 rounded-lg bg-white border border-slate-200 p-2" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => activateHubCard(card.id), className: "min-h-11 flex-1 text-start text-sm font-semibold text-slate-700 hover:text-indigo-700" }, card.label), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes(card.id), "aria-label": hubFavoriteIds.includes(card.id) ? tr("hub.remove_favorite", "Remove from favorites") + ": " + card.label : tr("hub.add_favorite", "Add to favorites") + ": " + card.label, onClick: () => toggleHubFavorite(card.id), className: "min-w-11 min-h-11 inline-flex items-center justify-center rounded-full text-amber-700 text-lg hover:bg-amber-50" }, hubFavoriteIds.includes(card.id) ? "\u2605" : "\u2606"))))),
      !hubManageFavorites && quickCards.length > 0 && /* @__PURE__ */ React.createElement("div", { "data-help-key": "learning_hub_quick_access", className: "rounded-xl border border-indigo-200 bg-indigo-50 p-3", role: "region", "aria-label": tr("hub.quick_access", "Quick access") }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center justify-between gap-2 mb-2" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement("h3", { className: "text-xs font-black uppercase tracking-wide text-indigo-800" }, tr("hub.quick_access", "Quick access")), /* @__PURE__ */ React.createElement("span", { className: "text-xs text-indigo-700" }, tr("hub.quick_access_hint", "Recent and favorite tools"))), hubRecentIds.length > 0 && /* @__PURE__ */ React.createElement(
        "button",
        {
          type: "button",
          "data-hub-clear-recent": "true",
          onClick: () => {
            setHubRecentIds([]);
            hubOptionsRef.current?.querySelector("summary")?.focus();
          },
          className: "min-h-11 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-bold text-indigo-800 hover:bg-indigo-100 focus-visible:ring-2 focus-visible:ring-indigo-600"
        },
        tr("hub.clear_recent", "Clear recent")
      )), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap gap-2" }, quickCards.map((card) => /* @__PURE__ */ React.createElement("div", { key: card.id, className: "inline-flex min-w-0 max-w-full items-center rounded-lg border border-indigo-200 bg-white shadow-sm" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => activateHubCard(card.id), className: "min-w-0 min-h-11 px-3 text-start text-xs font-bold text-indigo-800 hover:bg-indigo-50" }, card.label), /* @__PURE__ */ React.createElement("button", { type: "button", "aria-pressed": hubFavoriteIds.includes(card.id), "aria-label": hubFavoriteIds.includes(card.id) ? tr("hub.remove_favorite", "Remove from favorites") + ": " + card.label : tr("hub.add_favorite", "Add to favorites") + ": " + card.label, onClick: () => toggleHubFavorite(card.id), className: "min-w-11 min-h-11 inline-flex items-center justify-center border-s border-indigo-200 text-amber-700 text-lg hover:bg-amber-50" }, hubFavoriteIds.includes(card.id) ? "\u2605" : "\u2606")))))
    )), !hubFiltered && !hubManageFavorites && hubShortcuts.length > 0 && /* @__PURE__ */ React.createElement(
      "div",
      {
        "data-help-key": showQuickCards ? "learning_hub_quick_access" : "learning_hub_recommended",
        className: "rounded-xl border border-emerald-200 bg-emerald-50 p-2",
        role: "region",
        "aria-label": showQuickCards ? tr("hub.quick_access", "Quick access") : tr("hub.recommended", "Recommended tools")
      },
      /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center justify-between gap-1 mb-1" }, /* @__PURE__ */ React.createElement("h3", { className: "text-xs font-bold text-emerald-800" }, showQuickCards ? tr("hub.quick_access", "Quick access") : tr("hub.recommended", "Recommended tools")), !showQuickCards && /* @__PURE__ */ React.createElement("span", { className: "text-xs text-emerald-800" }, tr("hub.recommended_for", "For"), " ", hubRoleLabel)),
      /* @__PURE__ */ React.createElement("div", { className: "lh-shortcuts" }, hubShortcuts.map((card) => /* @__PURE__ */ React.createElement(
        "button",
        {
          key: card.id,
          type: "button",
          "data-hub-recommendation": showQuickCards ? void 0 : card.id,
          "data-hub-quick-id": showQuickCards ? card.id : void 0,
          onClick: () => activateHubCard(card.id),
          className: "min-h-11 min-w-0 rounded-xl border border-emerald-200 bg-white px-2 py-2 text-start text-sm font-bold text-emerald-900 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
        },
        hubRoleKey === "student" && (card.id === "reading-library" || card.id === "stem-lab") ? /* @__PURE__ */ React.createElement("span", { className: "block" }, /* @__PURE__ */ React.createElement("svg", { width: "56", height: "30", viewBox: "0 0 80 42", className: "mb-1", "aria-hidden": "true", focusable: "false", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinejoin: "round", strokeLinecap: "round" }, card.id === "reading-library" ? /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement("path", { d: "M2 12h51v25H2z", fill: "#36b1a5", stroke: "#13645f" }), /* @__PURE__ */ React.createElement("path", { d: "M27 11Q17 3 5 7v25q11-4 22 3 11-7 22-3V7Q37 3 27 11Z", fill: "#fffaf1", stroke: "#1e3a5f" }), /* @__PURE__ */ React.createElement("path", { d: "M27 11v24m-17-22q6-2 12 2m-12 4q6-2 12 2m-12 4q6-2 10 1m12-11q6-4 12-2m0 6q-6-2-12 2", stroke: "#657e94" }), /* @__PURE__ */ React.createElement("path", { d: "M38 6v11l3-2 3 2V6", fill: "#fbbf24", stroke: "#a7560c" })) : /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement("path", { d: "M17 5h14m-12 0v12L7 33q-3 5 4 5h26q7 0 4-5L29 17V5", fill: "#eef7ff", stroke: "#284c70", strokeWidth: "2.2" }), /* @__PURE__ */ React.createElement("path", { d: "M11 34l6-9q6-3 14 0l6 9q1 1-2 1H13q-3 0-2-1Z", fill: "#3a86d7", stroke: "none" }), /* @__PURE__ */ React.createElement("circle", { cx: "22", cy: "28", r: "2", fill: "white", stroke: "none" }), /* @__PURE__ */ React.createElement("circle", { cx: "27", cy: "31", r: "1", fill: "white", stroke: "none" }), /* @__PURE__ */ React.createElement("path", { d: "M46 6v12m-6-6h12m-13 6v6m-3-3h6", stroke: "#bc6607", strokeWidth: "2.5" }))), /* @__PURE__ */ React.createElement("strong", { className: "block leading-snug" }, card.id === "reading-library" ? tr("hub.read_a_book", "Read a book") : tr("hub.explore_a_lab", "Explore a lab")), /* @__PURE__ */ React.createElement("span", { className: "mt-1 block text-xs font-semibold text-slate-600" }, card.label)) : card.label
      ))),
      hubMoreOpen && /* @__PURE__ */ React.createElement("p", { className: "text-xs text-emerald-800 mt-2" }, bt(tr("hub.recommended_hint", "Based on your role and local tool use")))
    ), hubAiHidden && /* @__PURE__ */ React.createElement("p", { role: "note", "data-hub-ai-hidden-note": "", className: "mb-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600" }, hubAiStatus === "student" ? tr("hub.ai_tools_hidden", "Some tools need AI and are turned off for students in this project. The tools shown here work without it.") : tr("hub.ai_tools_unavailable", "Tools that require AI are hidden in this session.")), /* @__PURE__ */ React.createElement("p", { className: "sr-only", "aria-live": "polite" }, hubVisibleCount, " ", tr("hub.tools_available", "tools available")), hubVisibleCount === 0 && hubFiltered && /* @__PURE__ */ React.createElement("div", { role: "status", className: "rounded-xl border border-slate-200 bg-slate-50 p-4 text-center" }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-bold text-slate-700" }, tr("hub.no_matching_tools", "No tools match your current filters.")), /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        onClick: () => {
          setHubQuery("");
          setHubFavoritesOnly(false);
          setHubSectionFilter("all");
          closeHubOptions();
          hubSearchRef.current?.focus();
        },
        className: "mt-2 min-h-11 px-4 py-2 rounded-xl border border-indigo-300 bg-white text-xs font-bold text-indigo-800 hover:bg-indigo-50 focus-visible:ring-2 focus-visible:ring-indigo-600"
      },
      tr("hub.clear_filters", "Clear filters")
    ))), /* @__PURE__ */ React.createElement("div", { ref: hubGridRef, id: "learning-tool-results", className: "grid grid-cols-1 sm:grid-cols-3 gap-4" }, /* @__PURE__ */ React.createElement("div", { className: "col-span-full mt-1 mb-[-0.25rem]", "data-hub-section-heading": "core" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-black uppercase tracking-wide text-indigo-800" }, tr("learning_hub.section_core_title", "Core learning")), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, tr("learning_hub.section_core_desc", "Start with reading, evidence, inquiry, and subject exploration."))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "learning_hub_section_toggle", "data-hub-section-toggle": "core", "aria-expanded": !hubCollapsedSections.includes("core"), "aria-label": hubCollapsedSections.includes("core") ? tr("hub.expand_section", "Expand section") : tr("hub.collapse_section", "Collapse section"), onClick: () => toggleHubSection("core"), className: "min-h-11 min-w-11 rounded-lg border border-slate-300 bg-white text-slate-700 text-lg font-black hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubCollapsedSections.includes("core") ? "+" : "-"))), typeof setStemLabTool === "function" && typeof setLabToolData === "function" && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-ai-only": "true", "data-hub-id": "lumen-study", "data-hub-label": "Lumen Study", "data-hub-section": "core" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "learning_hub_lumen_card", onClick: () => {
      setShowLearningHub(false);
      setLabToolData((prev) => ({ ...prev, lumen: { ...prev && prev.lumen || {}, mode: "study" } }));
      setStemLabTool("lumen");
      setShowStemLab(true);
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-amber-50 to-blue-50 border border-amber-700 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F4A1}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-amber-900" }, tr("learning_hub.lumen_title", "Lumen Study")), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-amber-800 mt-1" }, tr("learning_hub.lumen_desc", "Ask questions, inspect exact supporting passages, and save source-grounded notes.")))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("lumen-study"), "aria-label": hubFavoriteIds.includes("lumen-study") ? tr("hub.remove_favorite", "Remove from favorites") + _alloS2T("learning_hub.ui.lumen_study", ": Lumen Study") : tr("hub.add_favorite", "Add to favorites") + _alloS2T("learning_hub.ui.lumen_study", ": Lumen Study"), title: hubFavoriteIds.includes("lumen-study") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("lumen-study");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("lumen-study") ? "\u2605" : "\u2606")), typeof setIsReadingLibraryOpen === "function" && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "reading-library", "data-hub-label": "Reading Library", "data-hub-section": "core" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      setShowLearningHub(false);
      setIsReadingLibraryOpen(true);
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-sky-50 to-blue-50 border border-sky-600 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F4DA}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-sky-800" }, t("learning_hub.reading_library_title") || "Reading Library"), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-sky-700 mt-1" }, t("learning_hub.reading_library_desc") || "Browse picture books, longer reads, textbooks, and primary sources"))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("reading-library"), "aria-label": hubFavoriteIds.includes("reading-library") ? tr("hub.remove_favorite", "Remove from favorites") + _alloS2T("learning_hub.ui.reading_library", ": Reading Library") : tr("hub.add_favorite", "Add to favorites") + _alloS2T("learning_hub.ui.reading_library", ": Reading Library"), title: hubFavoriteIds.includes("reading-library") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("reading-library");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("reading-library") ? "\u2605" : "\u2606")), /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "stem-lab", "data-hub-label": "STEAM Lab", "data-hub-section": "core" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      setShowLearningHub(false);
      setShowStemLab(true);
      setStemLabTab("explore");
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-blue-50 to-indigo-50 border border-indigo-600 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F52C}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-indigo-800" }, t("learning_hub.stem_title") || "STEAM Lab"), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-indigo-700 mt-1" }, t("learning_hub.stem_desc") || "100+ interactive math & science explorations"))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("stem-lab"), "aria-label": hubFavoriteIds.includes("stem-lab") ? tr("hub.remove_favorite", "Remove from favorites") + _alloS2T("learning_hub.ui.steam_lab", ": STEAM Lab") : tr("hub.add_favorite", "Add to favorites") + _alloS2T("learning_hub.ui.steam_lab", ": STEAM Lab"), title: hubFavoriteIds.includes("stem-lab") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("stem-lab");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("stem-lab") ? "\u2605" : "\u2606")), /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-ai-only": "true", "data-hub-id": "text-inquiry", "data-hub-label": "Text Inquiry Studio", "data-hub-section": "core" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", "data-help-key": "learning_hub_text_inquiry_card", onClick: openTextInquiryStudio, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-fuchsia-50 to-cyan-50 border border-fuchsia-700 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center", "aria-describedby": textInquiryLaunchError ? "text-inquiry-launch-error" : void 0 }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F4C3}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-fuchsia-900" }, tr("learning_hub.text_inquiry_title", "Text Inquiry Studio")), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-fuchsia-800 mt-1" }, bt(tr("learning_hub.text_inquiry_desc", "Explore word patterns and context in a text, then test your ideas against evidence."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("text-inquiry"), "aria-label": hubFavoriteIds.includes("text-inquiry") ? tr("hub.remove_favorite", "Remove from favorites") + ": " + tr("learning_hub.text_inquiry_title", "Text Inquiry Studio") : tr("hub.add_favorite", "Add to favorites") + ": " + tr("learning_hub.text_inquiry_title", "Text Inquiry Studio"), title: hubFavoriteIds.includes("text-inquiry") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("text-inquiry");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("text-inquiry") ? "\u2605" : "\u2606")), textInquiryLaunchError && /* @__PURE__ */ React.createElement("p", { id: "text-inquiry-launch-error", role: "alert", className: "sm:col-span-3 text-xs font-bold text-red-700 bg-red-50 border border-red-300 rounded-lg p-3" }, textInquiryLaunchError), /* @__PURE__ */ React.createElement("div", { className: "col-span-full mt-1 mb-[-0.25rem]", "data-hub-section-heading": "practice" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-black uppercase tracking-wide text-indigo-800" }, tr("learning_hub.section_practice_title", "Practice and progress")), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, tr("learning_hub.section_practice_desc", "Build fluency, prepare for assessments, and support learner wellbeing."))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "learning_hub_section_toggle", "data-hub-section-toggle": "practice", "aria-expanded": !hubCollapsedSections.includes("practice"), "aria-label": hubCollapsedSections.includes("practice") ? tr("hub.expand_section", "Expand section") : tr("hub.collapse_section", "Collapse section"), onClick: () => toggleHubSection("practice"), className: "min-h-11 min-w-11 rounded-lg border border-slate-300 bg-white text-slate-700 text-lg font-black hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubCollapsedSections.includes("practice") ? "+" : "-"))), typeof setIsLinguaPracticeOpen === "function" && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-ai-only": "true", "data-hub-id": "lingua-practice", "data-hub-label": "Lingua Practice", "data-hub-section": "practice" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      setShowLearningHub(false);
      setIsLinguaPracticeOpen(true);
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-emerald-50 to-cyan-50 border border-emerald-700 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "w-12 h-12 rounded-lg bg-emerald-700 text-white flex items-center justify-center text-sm font-black", "aria-hidden": "true" }, "A/\u6587"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-emerald-900" }, tr("learning_hub.lingua_title", "Lingua Practice")), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-emerald-800 mt-1" }, tr("learning_hub.lingua_desc", "Build vocabulary, practice speaking, and rehearse real conversations")))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("lingua-practice"), "aria-label": hubFavoriteIds.includes("lingua-practice") ? tr("hub.remove_favorite", "Remove from favorites") + _alloS2T("learning_hub.ui.lingua_practice", ": Lingua Practice") : tr("hub.add_favorite", "Add to favorites") + _alloS2T("learning_hub.ui.lingua_practice", ": Lingua Practice"), title: hubFavoriteIds.includes("lingua-practice") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("lingua-practice");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("lingua-practice") ? "\u2605" : "\u2606")), typeof setIsTestPrepHubOpen === "function" && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "test-prep", "data-hub-label": "Test Prep Hub", "data-hub-section": "practice" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      setShowLearningHub(false);
      setIsTestPrepHubOpen(true);
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-700 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F3AF}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-indigo-900" }, tr("learning_hub.test_prep_title", "Test Prep Hub")), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-indigo-800 mt-1" }, tr("learning_hub.test_prep_desc", "Accessible practice packs for licensure, vocational, and professional exams")))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("test-prep"), "aria-label": hubFavoriteIds.includes("test-prep") ? tr("hub.remove_favorite", "Remove from favorites") + _alloS2T("learning_hub.ui.test_prep_hub", ": Test Prep Hub") : tr("hub.add_favorite", "Add to favorites") + _alloS2T("learning_hub.ui.test_prep_hub", ": Test Prep Hub"), title: hubFavoriteIds.includes("test-prep") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("test-prep");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("test-prep") ? "\u2605" : "\u2606")), /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "sel-hub", "data-hub-label": "SEL Hub", "data-hub-section": "practice" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      setShowLearningHub(false);
      setShowSelHub(true);
      setSelHubTab("explore");
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-600 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F496}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-emerald-800" }, t("learning_hub.sel_title") || "SEL Hub"), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-emerald-700 mt-1" }, t("learning_hub.sel_desc") || "Social-emotional learning for self-awareness & growth"))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("sel-hub"), "aria-label": hubFavoriteIds.includes("sel-hub") ? tr("hub.remove_favorite", "Remove from favorites") + _alloS2T("learning_hub.ui.sel_hub", ": SEL Hub") : tr("hub.add_favorite", "Add to favorites") + _alloS2T("learning_hub.ui.sel_hub", ": SEL Hub"), title: hubFavoriteIds.includes("sel-hub") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("sel-hub");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("sel-hub") ? "\u2605" : "\u2606")), /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-ai-only": "true", "data-hub-id": "screen-coach", "data-hub-label": "Screen Coach", "data-hub-section": "practice" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      try {
        const VS = window.AlloModules && window.AlloModules.VideoStudio || null;
        if (VS && typeof VS.openCoachWindow === "function") {
          setShowLearningHub(false);
          VS.openCoachWindow("learner");
        } else {
          try {
            if (window.__alloLazyVideoStudio) window.__alloLazyVideoStudio();
          } catch (_) {
          }
          const w = window.open("https://alloflow-cdn.pages.dev/it_coach/it_coach.html?posture=learner", "alloflow-it-coach");
          if (w) {
            window.__alloPendingCoachWin = w;
            window.__alloPendingCoachPosture = "learner";
            setShowLearningHub(false);
          } else if (typeof props.addToast === "function") {
            props.addToast(t("toasts.pop_up_blocked") || "Pop-up blocked. Allow pop-ups to open Screen Coach.", "warning");
          }
        }
      } catch (_) {
      }
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-sky-50 to-cyan-50 border border-sky-700 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u23F1\uFE0F"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-sky-900" }, t("learning_hub.screen_coach_title") || "Screen Coach"), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-sky-800 mt-1" }, t("learning_hub.screen_coach_desc") || "Stuck on a website? Share it and get the next step. It helps you use the site, not answer your work."))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("screen-coach"), "aria-label": hubFavoriteIds.includes("screen-coach") ? tr("hub.remove_favorite", "Remove from favorites") + _alloS2T("learning_hub.ui.screen_coach", ": Screen Coach") : tr("hub.add_favorite", "Add to favorites") + _alloS2T("learning_hub.ui.screen_coach", ": Screen Coach"), title: hubFavoriteIds.includes("screen-coach") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("screen-coach");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("screen-coach") ? "\u2605" : "\u2606")), /* @__PURE__ */ React.createElement("div", { className: "col-span-full mt-1 mb-[-0.25rem]", "data-hub-section-heading": "explore" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-black uppercase tracking-wide text-indigo-800" }, tr("learning_hub.section_explore_title", "Explore and organize")), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, tr("learning_hub.section_explore_desc", "Connect ideas, investigate questions, and make sense of complex material."))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "learning_hub_section_toggle", "data-hub-section-toggle": "explore", "aria-expanded": !hubCollapsedSections.includes("explore"), "aria-label": hubCollapsedSections.includes("explore") ? tr("hub.expand_section", "Expand section") : tr("hub.collapse_section", "Collapse section"), onClick: () => toggleHubSection("explore"), className: "min-h-11 min-w-11 rounded-lg border border-slate-300 bg-white text-slate-700 text-lg font-black hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubCollapsedSections.includes("explore") ? "+" : "-"))), /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-ai-only": "true", "data-hub-id": "research-hub", "data-hub-label": "Research Hub", "data-hub-section": "explore" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      setShowLearningHub(false);
      if (typeof setShowResearchHub === "function") setShowResearchHub(true);
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-700 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F4D1}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-indigo-800" }, t("learning_hub.research_title") || "Research Hub"), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-indigo-700 mt-1" }, t("learning_hub.research_desc") || "Scientific Inquiry, Engineering Design, and Humanities research \u2014 one inquiry journal, three lanes."))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("research-hub"), "aria-label": hubFavoriteIds.includes("research-hub") ? tr("hub.remove_favorite", "Remove from favorites") + _alloS2T("learning_hub.ui.research_hub", ": Research Hub") : tr("hub.add_favorite", "Add to favorites") + _alloS2T("learning_hub.ui.research_hub", ": Research Hub"), title: hubFavoriteIds.includes("research-hub") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("research-hub");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("research-hub") ? "\u2605" : "\u2606")), typeof setShowLearningWebExplorer === "function" && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-ai-only": "true", "data-hub-id": "learning-web-explorer", "data-hub-label": "Learning Web: Explore", "data-hub-section": "explore" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      setShowLearningHub(false);
      setShowLearningWebExplorer(true);
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-700 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F578}\uFE0F"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-violet-900" }, tr("learning_hub.learning_web_explorer_title", "Learning Web: Explore")), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-violet-700 mt-1" }, tr("learning_hub.learning_web_explorer_desc", "Explore standards, concepts, lessons, evidence, and word connections in one accessible map.")))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("learning-web-explorer"), "aria-label": hubFavoriteIds.includes("learning-web-explorer") ? tr("hub.remove_favorite", "Remove from favorites") + _alloS2T("learning_hub.ui.learning_web_explore", ": Learning Web: Explore") : tr("hub.add_favorite", "Add to favorites") + _alloS2T("learning_hub.ui.learning_web_explore", ": Learning Web: Explore"), title: hubFavoriteIds.includes("learning-web-explorer") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("learning-web-explorer");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-violet-700 text-lg leading-none shadow-sm hover:bg-violet-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("learning-web-explorer") ? "\u2605" : "\u2606")), typeof setIsTimelineStudioOpen === "function" && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "timeline-studio", "data-hub-label": "Timeline Studio", "data-hub-section": "explore" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      setShowLearningHub(false);
      setIsTimelineStudioOpen(true);
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-rose-50 to-orange-50 border border-rose-600 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F570}\uFE0F"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-rose-800" }, t("learning_hub.timeline_studio_title") || "Timeline Studio"), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-rose-700 mt-1" }, t("learning_hub.timeline_studio_desc") || "Turn readings into interactive timelines, or build one by hand."))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("timeline-studio"), "aria-label": hubFavoriteIds.includes("timeline-studio") ? tr("hub.remove_favorite", "Remove from favorites") + _alloS2T("learning_hub.ui.timeline_studio", ": Timeline Studio") : tr("hub.add_favorite", "Add to favorites") + _alloS2T("learning_hub.ui.timeline_studio", ": Timeline Studio"), title: hubFavoriteIds.includes("timeline-studio") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("timeline-studio");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("timeline-studio") ? "\u2605" : "\u2606")), /* @__PURE__ */ React.createElement("div", { className: "col-span-full mt-1 mb-[-0.25rem]", "data-hub-section-heading": "create" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-black uppercase tracking-wide text-indigo-800" }, tr("learning_hub.section_create_title", "Create and express")), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-slate-600 mt-1" }, bt(tr("learning_hub.section_create_desc", "Use voice, story, music, poetry, and reflection to show what you know.")))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-help-key": "learning_hub_section_toggle", "data-hub-section-toggle": "create", "aria-expanded": !hubCollapsedSections.includes("create"), "aria-label": hubCollapsedSections.includes("create") ? tr("hub.expand_section", "Expand section") : tr("hub.collapse_section", "Collapse section"), onClick: () => toggleHubSection("create"), className: "min-h-11 min-w-11 rounded-lg border border-slate-300 bg-white text-slate-700 text-lg font-black hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubCollapsedSections.includes("create") ? "+" : "-"))), /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "storyforge", "data-hub-label": "StoryForge", "data-hub-section": "create" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      setShowLearningHub(false);
      setShowStoryForge(true);
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-rose-50 to-pink-50 border border-rose-600 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F4D6}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-rose-800" }, t("learning_hub.storyforge_title") || "StoryForge"), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-rose-700 mt-1" }, t("learning_hub.storyforge_desc") || "Create illustrated stories with AI writing tools"))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("storyforge"), "aria-label": hubFavoriteIds.includes("storyforge") ? tr("hub.remove_favorite", "Remove from favorites") + ": StoryForge" : tr("hub.add_favorite", "Add to favorites") + ": StoryForge", title: hubFavoriteIds.includes("storyforge") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("storyforge");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("storyforge") ? "\u2605" : "\u2606")), /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "litlab", "data-hub-label": "LitLab", "data-hub-section": "create" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      setShowLearningHub(false);
      setShowLitLab(true);
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-600 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F3AD}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-violet-800" }, t("learning_hub.litlab_title") || "LitLab"), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-violet-700 mt-1" }, t("learning_hub.litlab_desc") || "Bring stories to life with character voices & literary analysis"))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("litlab"), "aria-label": hubFavoriteIds.includes("litlab") ? tr("hub.remove_favorite", "Remove from favorites") + _alloS2T("learning_hub.ui.litlab", ": LitLab") : tr("hub.add_favorite", "Add to favorites") + _alloS2T("learning_hub.ui.litlab", ": LitLab"), title: hubFavoriteIds.includes("litlab") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("litlab");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("litlab") ? "\u2605" : "\u2606")), /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "poettree", "data-hub-label": "PoetTree", "data-hub-section": "create" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      setShowLearningHub(false);
      setShowPoetTree(true);
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-teal-50 to-cyan-50 border border-teal-600 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F343}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-teal-800" }, t("learning_hub.poettree_title") || "PoetTree"), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-teal-700 mt-1" }, t("learning_hub.poettree_desc") || "Write poems with form scaffolds, rhyme & meter analysis, AI feedback"))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("poettree"), "aria-label": hubFavoriteIds.includes("poettree") ? tr("hub.remove_favorite", "Remove from favorites") + _alloS2T("learning_hub.ui.poettree", ": PoetTree") : tr("hub.add_favorite", "Add to favorites") + _alloS2T("learning_hub.ui.poettree", ": PoetTree"), title: hubFavoriteIds.includes("poettree") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("poettree");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("poettree") ? "\u2605" : "\u2606")), typeof setIsOpenGrooveOpen === "function" && /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "open-groove", "data-hub-label": "Open Groove Studio", "data-hub-section": "create" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      setShowLearningHub(false);
      setIsOpenGrooveOpen(true);
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-cyan-50 to-emerald-50 border border-cyan-700 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F39B}\uFE0F"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-cyan-900" }, t("learning_hub.open_groove_title") || "Open Groove Studio"), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-cyan-700 mt-1" }, t("learning_hub.open_groove_desc") || "Make beats, shape synths, and connect patterns to real composition and notation."))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("open-groove"), "aria-label": hubFavoriteIds.includes("open-groove") ? tr("hub.remove_favorite", "Remove from favorites") + _alloS2T("learning_hub.ui.open_groove_studio", ": Open Groove Studio") : tr("hub.add_favorite", "Add to favorites") + _alloS2T("learning_hub.ui.open_groove_studio", ": Open Groove Studio"), title: hubFavoriteIds.includes("open-groove") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("open-groove");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("open-groove") ? "\u2605" : "\u2606")), /* @__PURE__ */ React.createElement("div", { className: "relative group", "data-hub-id": "allohaven", "data-hub-label": "AlloHaven", "data-hub-section": "create" }, /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-launch": "true", onClick: () => {
      setShowLearningHub(false);
      setIsAlloHavenOpen(true);
    }, className: "w-full h-full min-h-11 flex flex-col items-center gap-3 p-5 pt-7 bg-gradient-to-br from-green-50 to-lime-50 border border-green-600 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all motion-reduce:transform-none motion-reduce:transition-none text-center" }, /* @__PURE__ */ React.createElement("span", { className: "text-4xl", "aria-hidden": "true" }, "\u{1F33F}"), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "block font-bold text-green-800" }, tr("learning_hub.allohaven_title", "AlloHaven")), /* @__PURE__ */ React.createElement("span", { className: "block text-xs text-green-700 mt-1" }, bt(tr("learning_hub.allohaven_desc", "A cozy room you build by focusing and reflecting. Focus timer + journal + AI decorations. No leaderboards, no streak guilt."))))), /* @__PURE__ */ React.createElement("button", { type: "button", "data-hub-favorite": "true", "aria-pressed": hubFavoriteIds.includes("allohaven"), "aria-label": hubFavoriteIds.includes("allohaven") ? tr("hub.remove_favorite", "Remove from favorites") + ": " + tr("learning_hub.allohaven_title", "AlloHaven") : tr("hub.add_favorite", "Add to favorites") + ": " + tr("learning_hub.allohaven_title", "AlloHaven"), title: hubFavoriteIds.includes("allohaven") ? tr("hub.remove_favorite", "Remove from favorites") : tr("hub.add_favorite", "Add to favorites"), onClick: (event) => {
      event.stopPropagation();
      toggleHubFavorite("allohaven");
    }, className: "absolute top-2 end-2 z-10 min-w-11 min-h-11 inline-flex items-center justify-center rounded-full bg-white/90 border border-slate-300 text-amber-700 text-lg leading-none shadow-sm hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-indigo-500" }, hubFavoriteIds.includes("allohaven") ? "\u2605" : "\u2606"))))
  );
}

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.LearningHubModal = { LearningHubModal: LearningHubModal };
  console.log('[CDN] LearningHubModal loaded');
})();
