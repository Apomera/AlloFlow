/**
 * AlloFlow — Cloze Interaction Panel Module
 *
 * Word bank panel shown when student is in cloze (fill-in-the-blank) mode
 * with glossary available. Floating draggable bank of vocabulary words.
 *
 * Extracted from AlloFlowANTI.txt lines 22306-22370 (May 2026).
 * 65 lines, 14 deps.
 *
 * Icons (from window globals): Globe, RefreshCw, X
 */
function _ensureClozeInteractionPanelA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-cloze-panel-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-cloze-panel-a11y-css';
  style.textContent = [
    '[data-cloze-interaction-panel="true"] :where(button, a, summary, input, select, textarea, label, [role="button"]) { touch-action: manipulation; }',
    '[data-cloze-interaction-panel="true"] [data-cloze-bank-filter]::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; }',
    '[data-cloze-interaction-panel="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-interaction-panel="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible, [data-cloze-interaction-panel="true"]:is([data-reading-theme="dark"], [data-reading-theme="slate"]) :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #fbbf24 !important; outline-offset: 2px !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-interaction-panel="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible, [data-cloze-interaction-panel="true"]:is([data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '@media screen {',
    // Legacy self-attributed reading themes (backward compatibility)
    '[data-cloze-interaction-panel="true"][data-reading-theme="cream"] { background-color: rgba(253, 246, 227, 0.98) !important; border-color: #d6c59c !important; color: #3b2f1e !important; }',
    '[data-cloze-interaction-panel="true"][data-reading-theme="mint"] { background-color: rgba(236, 250, 242, 0.98) !important; border-color: #86c7a3 !important; color: #163326 !important; }',
    '[data-cloze-interaction-panel="true"][data-reading-theme="blue"] { background-color: rgba(232, 243, 253, 0.98) !important; border-color: #93c5fd !important; color: #172a45 !important; }',
    // AlloFlow Reading Themes (warm, sepia, blue, green, rose, dyslexia, dim, dark, highContrast) via ancestor OR self attribute
    ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-cloze-interaction-panel="true"], [data-cloze-interaction-panel="true"][data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="cream"]):not([data-reading-theme="mint"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) { background-color: var(--allo-rt-surface, #fff3e8) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-cloze-interaction-panel="true"] :where(h4, p, span, [data-cloze-reset-status], [data-cloze-picked-bar] > span), [data-cloze-interaction-panel="true"][data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) :where(h4, p, span, [data-cloze-reset-status], [data-cloze-picked-bar] > span) { color: var(--allo-rt-fg, #432714) !important; }',
    ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-cloze-interaction-panel="true"] [data-cloze-progress-pill], [data-cloze-interaction-panel="true"][data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"])) [data-cloze-progress-pill] { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-ok, #126836) !important; color: var(--allo-rt-ok, #126836) !important; }',
    ':is([data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-cloze-interaction-panel="true"], [data-cloze-interaction-panel="true"][data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"]))) :where([data-cloze-picked-bar], [data-cloze-reset-confirmation], [data-cloze-bank-filter]) { background-color: var(--allo-rt-surface-raised, #ffffff) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    ':is([data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-cloze-interaction-panel="true"], [data-cloze-interaction-panel="true"][data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"]))) [data-cloze-bank-filter]::placeholder { color: var(--allo-rt-muted, var(--allo-rt-fg, #6f4d3a)) !important; opacity: 1; }',
    ':is([data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-cloze-interaction-panel="true"], [data-cloze-interaction-panel="true"][data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"]))) :where([data-cloze-bank-chip="true"]:where(:not([aria-pressed="true"])), [data-help-key="cloze_word_bank_language"] button:where(:not([aria-pressed="true"])), [data-cloze-dock-toggle="true"]:where(:not([aria-pressed="true"])), [data-cloze-minimize-toggle="true"], [data-cloze-reset]:where(:not([aria-expanded="true"])), [data-cloze-close="true"], [data-cloze-speak-picked]:where(:not([aria-pressed="true"])), [data-cloze-clear-pick], [data-cloze-reset-cancel="true"]) { background-color: var(--allo-rt-surface-raised, #ffffff) !important; border: 1px solid var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    ':is([data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-cloze-interaction-panel="true"], [data-cloze-interaction-panel="true"][data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"]))) :where([data-cloze-bank-chip="true"][aria-pressed="true"], [data-help-key="cloze_word_bank_language"] button[aria-pressed="true"], [data-cloze-dock-toggle="true"][aria-pressed="true"], [data-cloze-reset][aria-expanded="true"], [data-cloze-speak-picked][aria-pressed="true"], [data-cloze-reset-confirm]) { background-color: var(--allo-rt-fg, #432714) !important; border: 1px solid var(--allo-rt-fg, #432714) !important; color: var(--allo-rt-surface-raised, #ffffff) !important; }',
    ':is([data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"])) [data-cloze-interaction-panel="true"], [data-cloze-interaction-panel="true"][data-reading-theme]:where(:not([data-reading-theme=""]):not([data-reading-theme="default"]))) [data-cloze-bank-filter-clear] { background-color: transparent !important; color: var(--allo-rt-fg, #432714) !important; }',
    // Dark Mode (.theme-dark, html.dark, dark / slate reading themes)
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-interaction-panel="true"], [data-cloze-interaction-panel="true"]:is([data-reading-theme="dark"], [data-reading-theme="slate"]) { background-color: rgba(15, 23, 42, 0.97) !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-interaction-panel="true"] :is(h4, p, [data-cloze-reset-status], [data-cloze-picked-bar] > span), [data-cloze-interaction-panel="true"]:is([data-reading-theme="dark"], [data-reading-theme="slate"]) :is(h4, p, [data-cloze-reset-status], [data-cloze-picked-bar] > span) { color: #e2e8f0 !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-interaction-panel="true"] [data-cloze-progress-pill], [data-cloze-interaction-panel="true"]:is([data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-progress-pill] { background-color: #064e3b !important; border-color: #34d399 !important; color: #a7f3d0 !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-interaction-panel="true"] :is([data-cloze-picked-bar], [data-cloze-reset-confirmation]), [data-cloze-interaction-panel="true"]:is([data-reading-theme="dark"], [data-reading-theme="slate"]) :is([data-cloze-picked-bar], [data-cloze-reset-confirmation]) { background-color: #1e293b !important; color: #f8fafc !important; border-color: #64748b !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-interaction-panel="true"] [data-cloze-bank-filter], [data-cloze-interaction-panel="true"]:is([data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-bank-filter] { background-color: #0f172a !important; color: #f8fafc !important; border-color: #64748b !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-interaction-panel="true"] [data-cloze-bank-filter]::placeholder, [data-cloze-interaction-panel="true"]:is([data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-bank-filter]::placeholder { color: #94a3b8 !important; opacity: 1; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-interaction-panel="true"] :is([data-cloze-bank-chip="true"]:where(:not([aria-pressed="true"])), [data-help-key="cloze_word_bank_language"] button:where(:not([aria-pressed="true"])), [data-cloze-dock-toggle="true"]:where(:not([aria-pressed="true"])), [data-cloze-minimize-toggle="true"], [data-cloze-reset]:where(:not([aria-expanded="true"]):not(:disabled)), [data-cloze-close="true"], [data-cloze-speak-picked]:where(:not([aria-pressed="true"])), [data-cloze-clear-pick], [data-cloze-reset-cancel="true"]), [data-cloze-interaction-panel="true"]:is([data-reading-theme="dark"], [data-reading-theme="slate"]) :is([data-cloze-bank-chip="true"]:where(:not([aria-pressed="true"])), [data-help-key="cloze_word_bank_language"] button:where(:not([aria-pressed="true"])), [data-cloze-dock-toggle="true"]:where(:not([aria-pressed="true"])), [data-cloze-minimize-toggle="true"], [data-cloze-reset]:where(:not([aria-expanded="true"]):not(:disabled)), [data-cloze-close="true"], [data-cloze-speak-picked]:where(:not([aria-pressed="true"])), [data-cloze-clear-pick], [data-cloze-reset-cancel="true"]) { background-color: #1e293b !important; color: #f8fafc !important; border: 1px solid #64748b !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-interaction-panel="true"] :is([data-cloze-bank-chip="true"][aria-pressed="true"], [data-help-key="cloze_word_bank_language"] button[aria-pressed="true"], [data-cloze-dock-toggle="true"][aria-pressed="true"], [data-cloze-reset][aria-expanded="true"]:not(:disabled), [data-cloze-speak-picked][aria-pressed="true"], [data-cloze-reset-confirm]:not(:disabled)), [data-cloze-interaction-panel="true"]:is([data-reading-theme="dark"], [data-reading-theme="slate"]) :is([data-cloze-bank-chip="true"][aria-pressed="true"], [data-help-key="cloze_word_bank_language"] button[aria-pressed="true"], [data-cloze-dock-toggle="true"][aria-pressed="true"], [data-cloze-reset][aria-expanded="true"]:not(:disabled), [data-cloze-speak-picked][aria-pressed="true"], [data-cloze-reset-confirm]:not(:disabled)) { background-color: #4338ca !important; color: #ffffff !important; border: 1px solid #818cf8 !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-interaction-panel="true"] button:disabled, [data-cloze-interaction-panel="true"]:is([data-reading-theme="dark"], [data-reading-theme="slate"]) button:disabled { background-color: #0f172a !important; color: #94a3b8 !important; border: 1px dashed #475569 !important; opacity: 1 !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-interaction-panel="true"] button:disabled :where(span, svg), [data-cloze-interaction-panel="true"]:is([data-reading-theme="dark"], [data-reading-theme="slate"]) button:disabled :where(span, svg) { color: #94a3b8 !important; }',
    ':is(.theme-dark, html.dark, [data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-interaction-panel="true"] [data-cloze-bank-filter-clear], [data-cloze-interaction-panel="true"]:is([data-reading-theme="dark"], [data-reading-theme="slate"]) [data-cloze-bank-filter-clear] { background-color: transparent !important; color: #e2e8f0 !important; }',
    // High Contrast (.theme-contrast, highContrast camelCase, high-contrast legacy)
    ':is(.theme-contrast, [data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-interaction-panel="true"], [data-cloze-interaction-panel="true"]:is([data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-interaction-panel="true"] :is(h4, p, [data-cloze-reset-status], [data-cloze-picked-bar] > span), [data-cloze-interaction-panel="true"]:is([data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) :is(h4, p, [data-cloze-reset-status], [data-cloze-picked-bar] > span) { color: #ffff00 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-interaction-panel="true"] [data-cloze-progress-pill], [data-cloze-interaction-panel="true"]:is([data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-progress-pill] { background-color: #003300 !important; border: 2px solid #00ff00 !important; color: #00ff00 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-interaction-panel="true"] :is([data-cloze-picked-bar], [data-cloze-reset-confirmation], [data-cloze-bank-filter]), [data-cloze-interaction-panel="true"]:is([data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) :is([data-cloze-picked-bar], [data-cloze-reset-confirmation], [data-cloze-bank-filter]) { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-interaction-panel="true"] [data-cloze-bank-filter]::placeholder, [data-cloze-interaction-panel="true"]:is([data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-bank-filter]::placeholder { color: #ffff00 !important; opacity: 0.85; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-interaction-panel="true"] :is([data-cloze-bank-chip="true"]:where(:not([aria-pressed="true"])), button:where(:not(:disabled):not([aria-pressed="true"]):not([aria-expanded="true"]):not([data-cloze-reset-confirm]):not([data-cloze-bank-filter-clear]))), [data-cloze-interaction-panel="true"]:is([data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) :is([data-cloze-bank-chip="true"]:where(:not([aria-pressed="true"])), button:where(:not(:disabled):not([aria-pressed="true"]):not([aria-expanded="true"]):not([data-cloze-reset-confirm]):not([data-cloze-bank-filter-clear]))) { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-interaction-panel="true"] [data-cloze-minimize-toggle="true"], [data-cloze-interaction-panel="true"]:is([data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-minimize-toggle="true"] { background-color: #000000 !important; color: #ffff00 !important; border: 2px solid #ffff00 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-interaction-panel="true"] :is([data-cloze-bank-chip="true"][aria-pressed="true"], [data-help-key="cloze_word_bank_language"] button[aria-pressed="true"], [data-cloze-dock-toggle="true"][aria-pressed="true"], [data-cloze-reset][aria-expanded="true"]:not(:disabled), [data-cloze-speak-picked][aria-pressed="true"], [data-cloze-reset-confirm]:not(:disabled)), [data-cloze-interaction-panel="true"]:is([data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) :is([data-cloze-bank-chip="true"][aria-pressed="true"], [data-help-key="cloze_word_bank_language"] button[aria-pressed="true"], [data-cloze-dock-toggle="true"][aria-pressed="true"], [data-cloze-reset][aria-expanded="true"]:not(:disabled), [data-cloze-speak-picked][aria-pressed="true"], [data-cloze-reset-confirm]:not(:disabled)) { background-color: #ffff00 !important; color: #000000 !important; border: 2px solid #ffff00 !important; --tw-ring-color: #ffff00 !important; --tw-ring-offset-color: #000000 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-interaction-panel="true"] button:disabled, [data-cloze-interaction-panel="true"]:is([data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) button:disabled { background-color: #000000 !important; color: #cbd5e1 !important; border: 2px dashed #94a3b8 !important; opacity: 1 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-interaction-panel="true"] button:disabled :where(span, svg), [data-cloze-interaction-panel="true"]:is([data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) button:disabled :where(span, svg) { color: #cbd5e1 !important; }',
    ':is(.theme-contrast, [data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-interaction-panel="true"] [data-cloze-bank-filter-clear], [data-cloze-interaction-panel="true"]:is([data-reading-theme="highContrast"], [data-reading-theme="high-contrast"]) [data-cloze-bank-filter-clear] { background-color: transparent !important; color: #ffff00 !important; border: 0 !important; }',
    '}',
    '@media (forced-colors: active) { [data-cloze-interaction-panel="true"] :focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } [data-cloze-interaction-panel="true"] [data-cloze-bank-chip="true"][aria-pressed="true"] { background: Highlight !important; color: HighlightText !important; border: 2px solid HighlightText !important; } }',
    '@media (prefers-reduced-motion: reduce) { [data-cloze-interaction-panel="true"], [data-cloze-interaction-panel="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
    '@media print { [data-cloze-interaction-panel="true"] { position: static !important; transform: none !important; width: 100% !important; max-width: none !important; margin-top: 12pt !important; box-shadow: none !important; break-inside: avoid; } [data-cloze-interaction-panel="true"] .no-print { display: none !important; } }'
  ].join('\n');
  document.head.appendChild(style);
}
_ensureClozeInteractionPanelA11yCss();

function ClozeInteractionPanel(props) {
  const noop = () => null;
  const _w = typeof window !== 'undefined' ? window : {};
  const Globe = _w.Globe || noop;
  const RefreshCw = _w.RefreshCw || noop;
  const X = _w.X || noop;
  const {
    activeView, handleBankMouseDown, handleSetInteractionModeToRead,
    interactionMode, latestGlossary, leveledTextLanguage, playSound, activityScope,
    setClozeCompletedSet, setClozeInstanceSet, t: rawT, wordBankPosition, wordBankRef, completedBlankCount,
  } = props || {};
  const t = typeof rawT === 'function' ? rawT : (k => k);
  const tx = (key, fallback) => { const value = typeof t === 'function' ? t(key) : ''; return typeof value === 'string' && value.trim() && value !== key ? value : fallback; };
  const isGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
    } catch (_) {}
    return false;
  };
  const spokeViaSynthRef = React.useRef(false);
  const speakingWordRef = React.useRef(false);
  const [isSpeakingWord, setIsSpeakingWord] = React.useState(false);
  const [readingTheme, setReadingTheme] = React.useState(() => {
    try {
      return (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function' && window.__alloReadingSettings.get()?.readingTheme) || '';
    } catch (_) { return ''; }
  });
  const bionicHookRef = React.useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : () => false);
  const bionicOn = bionicHookRef.current();
  const controlSize = { minHeight: 44, minWidth: 44 };
  const resetButtonRef = React.useRef(null);
  const bankHeadingRef = React.useRef(null);
  const resetFocusRef = React.useRef(null);
  const panelId = React.useId();
  const [resetPrompt, setResetPrompt] = React.useState(null);
  const [resetStatus, setResetStatus] = React.useState('');
  const [dockTop, setDockTop] = React.useState(false);
  const [isMinimized, setIsMinimized] = React.useState(false);
  React.useEffect(() => {
    if (wordBankPosition) setDockTop(false);
  }, [wordBankPosition]);
  const hasCompletedAnswers = !Number.isInteger(completedBlankCount) || completedBlankCount > 0;
  const isEnglishPassage = !leveledTextLanguage || leveledTextLanguage === 'English';
  // Kept local: it is a per-student display preference, not lesson content, so
  // it does not belong in the host's state or in the saved resource.
  // Defaults to the passage's own language — that is the text the student is
  // reading, and English is one tap away.
  const [bankLang, setBankLang] = React.useState('target');
  const activeBankLang = bankLang === 'english' ? 'English' : (leveledTextLanguage || 'English');
  const bt = (s, langOverride) => (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function')
    ? window.__alloBionicReact(s, { lang: langOverride || activeBankLang })
    : s;
  // Tap path (WCAG 2.5.7): tap a chip to pick it up, then tap a blank. The
  // blanks (ClozeInput, misc_components) read window.__alloClozeBankPick and
  // the 'allo-cloze-bank-pick' event; a blank sends detail null once placed.
  const cleanBankText = (raw) => String(raw || '')
      .replace(/\*\*([^*\n]+)\*\*/g, '$1')
      .replace(/__([^_\n]+)__/g, '$1')
      .replace(/\*([^*\n]+)\*/g, '$1')
      .replace(/`([^`\n]+)`/g, '$1')
      .trim();
  const safeGlossary = Array.isArray(latestGlossary) ? latestGlossary.filter(item => item && typeof item === 'object') : [];
  const bankEntries = safeGlossary.map((item) => {
      const englishTerm = cleanBankText(item?.term || item?.word || '');
      // A translation is usable even without the "term: definition"
      // shape — the old code only split on ':' and otherwise fell
      // back to English, which is why the bank so often looked
      // English-only even for a translated passage.
      let translatedTerm = '';
      if (!isEnglishPassage && item.translations && typeof item.translations === 'object' && Object.prototype.hasOwnProperty.call(item.translations, leveledTextLanguage)) {
          const rawVal = item.translations[leveledTextLanguage];
          const transString = typeof rawVal === 'string'
              ? rawVal
              : (rawVal && typeof rawVal === 'object' && !Array.isArray(rawVal)
                  ? (typeof rawVal.term === 'string' && rawVal.term.trim() ? rawVal.term
                    : typeof rawVal.word === 'string' && rawVal.word.trim() ? rawVal.word
                    : typeof rawVal.text === 'string' && rawVal.text.trim() ? rawVal.text
                    : typeof rawVal.translation === 'string' && rawVal.translation.trim() ? rawVal.translation : '')
                  : '');
          const cleanTrans = cleanBankText(transString);
          if (cleanTrans) {
              translatedTerm = /[:：]/.test(cleanTrans)
                  ? cleanTrans.split(/[:：]/)[0].trim()
                  : cleanTrans;
          }
      }
      // What the chip shows. What it CARRIES on drop is always the
      // target-language word when one exists, so the solved sentence
      // reads in the passage's language.
      const showTranslated = translatedTerm && bankLang !== 'english';
      const dragPayload = translatedTerm || englishTerm;
      const label = !translatedTerm ? englishTerm
        : bankLang === 'both' ? `${translatedTerm} / ${englishTerm}`
        : showTranslated ? translatedTerm
        : englishTerm;
      const payload = bankLang === 'english' ? englishTerm : dragPayload;
      return { label, payload };
  });
  const contentScope = JSON.stringify([leveledTextLanguage || 'English', bankLang, bankEntries.map(({ label, payload }) => [label, payload])]);
  const resetScope = JSON.stringify([activityScope, contentScope]);
  const resetOpen = resetPrompt === resetScope;
  const [picked, setPicked] = React.useState(null);
  const [bankFilter, setBankFilter] = React.useState('');
  const pickedIdx = picked && picked.activityScope === activityScope && picked.contentScope === contentScope ? picked.idx : null;
  const pickedEntry = pickedIdx !== null && bankEntries[pickedIdx] ? bankEntries[pickedIdx] : null;
  const bankQuery = String(bankFilter || '').trim().toLowerCase();
  const visibleBankEntries = bankEntries
      .map((entry, idx) => ({ ...entry, idx }))
      .filter(({ label, payload }) => !bankQuery || String(label || '').toLowerCase().includes(bankQuery) || String(payload || '').toLowerCase().includes(bankQuery));
  const canSpeakBankWord = Boolean(
      typeof window !== 'undefined' && (
          (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') ||
          (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function')
      )
  );
  const stopBankWordSpeech = () => {
      speakingWordRef.current = false;
      setIsSpeakingWord(false);
      try {
          if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') {
              window.AlloSpeechPlayer.stop();
          }
      } catch (_) {}
      if (spokeViaSynthRef.current && typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
          try { window.speechSynthesis.cancel(); } catch (_) {}
          spokeViaSynthRef.current = false;
      }
  };
  const speakBankWord = (word) => {
      if (speakingWordRef.current) {
          stopBankWordSpeech();
          return;
      }
      if (isGlobalMuted()) {
          stopBankWordSpeech();
          return;
      }
      const clean = String(word || '').trim();
      if (!clean) return;
      const targetLang = bankLang === 'english' ? 'English' : (leveledTextLanguage || 'English');
      try {
          if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
              speakingWordRef.current = true;
              setIsSpeakingWord(true);
              Promise.resolve(window.AlloSpeechPlayer.speak(clean, { language: targetLang })).catch(() => {
                  if (speakingWordRef.current) {
                      speakingWordRef.current = false;
                      setIsSpeakingWord(false);
                  }
              });
              return;
          }
          if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
              window.speechSynthesis.cancel();
              const utter = new window.SpeechSynthesisUtterance(clean);
              if (typeof window.languageToTTSCode === 'function') {
                  try { const code = window.languageToTTSCode(targetLang); if (code) utter.lang = code; } catch (_) {}
              }
              speakingWordRef.current = true;
              spokeViaSynthRef.current = true;
              setIsSpeakingWord(true);
              utter.onend = () => { spokeViaSynthRef.current = false; speakingWordRef.current = false; setIsSpeakingWord(false); };
              utter.onerror = () => { spokeViaSynthRef.current = false; speakingWordRef.current = false; setIsSpeakingWord(false); };
              (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(utter);
          }
      } catch (_) { spokeViaSynthRef.current = false; speakingWordRef.current = false; setIsSpeakingWord(false); }
  };
  const sendPick = (word) => {
      if (typeof window === 'undefined') return;
      window.__alloClozeBankPick = word || null;
      try { window.dispatchEvent(new CustomEvent('allo-cloze-bank-pick', { detail: word || null })); } catch (_) {}
  };
  const pickChip = (idx, word) => {
      if (speakingWordRef.current) stopBankWordSpeech();
      const next = pickedIdx === idx ? null : idx;
      setPicked(next === null ? null : { idx: next, activityScope, contentScope });
      sendPick(next === null ? null : word);
      if (next !== null && typeof playSound === 'function' && !isGlobalMuted()) playSound('click');
  };
  const closeReset = (event, confirmed) => {
      if (confirmed && (!resetOpen || !hasCompletedAnswers)) return;
      resetFocusRef.current = { from: event.currentTarget, scope: resetScope, cleared: confirmed };
      setResetPrompt(null);
      if (confirmed) {
          if (speakingWordRef.current) stopBankWordSpeech();
          if (typeof setClozeCompletedSet === 'function') setClozeCompletedSet(new Set());
          if (typeof setClozeInstanceSet === 'function') setClozeInstanceSet(new Set());
          setPicked(null);
          sendPick(null);
          setResetStatus(tx('simplified.cloze_reset_done', 'Completed answers cleared.'));
          if (typeof playSound === 'function' && !isGlobalMuted()) playSound('click');
      }
  };
  React.useLayoutEffect(() => {
      if (typeof document === 'undefined') return;
      const pending = resetFocusRef.current;
      resetFocusRef.current = null;
      if (!pending || pending.scope !== resetScope) return;
      const active = document.activeElement;
      if (active !== document.body && active !== pending.from && !(pending.from && typeof pending.from.contains === 'function' && pending.from.contains(active))) return;
      const target = pending.cleared ? bankHeadingRef.current : resetButtonRef.current;
      if (target && target.isConnected && !target.disabled) target.focus();
  });
  React.useEffect(() => {
      _ensureClozeInteractionPanelA11yCss();
      if (typeof window === 'undefined') return undefined;
      const onPick = (e) => { if (!e.detail) { setPicked(null); if (speakingWordRef.current) stopBankWordSpeech(); } };
      const onReadingChange = (e) => {
          try {
              const nextTheme = (e && e.detail && typeof e.detail.readingTheme === 'string')
                  ? e.detail.readingTheme
                  : ((window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function' && window.__alloReadingSettings.get()?.readingTheme) || '');
              setReadingTheme(nextTheme || '');
          } catch (_) {}
      };
      const onMuteChange = () => { if (isGlobalMuted() && speakingWordRef.current) stopBankWordSpeech(); };
      const onSpeechState = (e) => {
          const d = e && e.detail;
          if (!d) return;
          if (d.playing === false || d.isPlaying === false || d.status === 'idle' || d.status === 'stopped') {
              speakingWordRef.current = false;
              setIsSpeakingWord(false);
          }
      };
      window.addEventListener('allo-cloze-bank-pick', onPick);
      window.addEventListener('alloflow:reading-settings-changed', onReadingChange);
      window.addEventListener('alloflow-mute-changed', onMuteChange);
      window.addEventListener('allo-speech-state', onSpeechState);
      return () => {
          window.removeEventListener('allo-cloze-bank-pick', onPick);
          window.removeEventListener('alloflow:reading-settings-changed', onReadingChange);
          window.removeEventListener('alloflow-mute-changed', onMuteChange);
          window.removeEventListener('allo-speech-state', onSpeechState);
          sendPick(null);
          if (speakingWordRef.current || spokeViaSynthRef.current) stopBankWordSpeech();
      };
  }, []);
  // Clear old payloads for a new passage or a changed word bank, not equivalent rerenders.
  React.useEffect(() => { if (speakingWordRef.current) stopBankWordSpeech(); setPicked(null); sendPick(null); setResetPrompt(null); setResetStatus(''); setBankFilter(''); resetFocusRef.current = null; }, [activityScope, contentScope]);
  const safeBankPos = (() => {
      if (!wordBankPosition || typeof wordBankPosition !== 'object') return null;
      const rawX = Number(wordBankPosition.x);
      const rawY = Number(wordBankPosition.y);
      if (!Number.isFinite(rawX) || !Number.isFinite(rawY)) return null;
      const vw = typeof window !== 'undefined' && window.innerWidth ? window.innerWidth : 1024;
      const vh = typeof window !== 'undefined' && window.innerHeight ? window.innerHeight : 768;
      return {
          x: Math.max(8, Math.min(Math.max(8, vw - 160), rawX)),
          y: Math.max(8, Math.min(Math.max(8, vh - 80), rawY)),
      };
  })();
  return (
              <div
                  ref={wordBankRef}
                  data-cloze-interaction-panel="true"
                  data-reading-theme={readingTheme || undefined}
                  data-help-key="cloze_word_bank"
                  role="region"
                  aria-label={tx('simplified.word_bank', 'Word Bank')}
                  style={dockTop ? {
                      position: 'fixed',
                      left: '50%',
                      top: '16px',
                      bottom: 'auto',
                      transform: 'translateX(-50%)'
                  } : (safeBankPos ? {
                      position: 'fixed',
                      left: safeBankPos.x,
                      top: safeBankPos.y,
                      bottom: 'auto',
                      transform: 'none'
                  } : {})}
                  className={`z-40 w-[90%] max-w-3xl bg-blue-50/95 backdrop-blur-md p-4 rounded-xl border-2 border-blue-300 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] animate-in fade-in motion-reduce:animate-none duration-300 ${!safeBankPos && !dockTop ? 'absolute bottom-28 left-1/2 -translate-x-1/2 slide-in-from-bottom-10' : ''}`}
              >
                  <div
                      onMouseDown={handleBankMouseDown}
                      className="flex flex-wrap gap-2 justify-between items-center mb-2 border-b border-blue-200/50 pb-2 cursor-move select-none"
                  >
                      <div className="flex flex-wrap items-center gap-2 pointer-events-none">
                        <h4 ref={bankHeadingRef} tabIndex={-1} className="font-bold text-blue-800 flex items-center gap-2 text-sm uppercase tracking-wider">
                            <Globe size={16} aria-hidden="true" /> {tx('simplified.word_bank', 'Word Bank')}
                        </h4>
                        {Number.isInteger(completedBlankCount) && completedBlankCount > 0 && (
                          <span data-cloze-progress-pill className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                            <span aria-hidden="true">✓</span> {tx('simplified.cloze_solved_count', '{count} solved').replace('{count}', String(completedBlankCount))}
                          </span>
                        )}
                      </div>
                      <div className="no-print print:hidden flex items-center gap-2" onMouseDown={(e) => e.stopPropagation()}>
                        <button type="button" style={controlSize}
                            data-cloze-dock-toggle="true"
                            data-help-key="cloze_word_bank_dock"
                            aria-pressed={dockTop}
                            onClick={() => setDockTop(prev => !prev)}
                            className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors motion-reduce:transition-none flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${dockTop ? 'bg-blue-700 text-white hover:bg-blue-800' : 'text-blue-800 bg-blue-100/50 hover:bg-blue-100'}`}
                            aria-label={dockTop ? (t('simplified.dock_bottom') || 'Move word bank to bottom') : (t('simplified.dock_top') || 'Move word bank to top')}
                            title={dockTop ? (t('simplified.dock_bottom') || 'Move word bank to bottom') : (t('simplified.dock_top') || 'Move word bank to top')}
                        >
                            <span aria-hidden="true">{dockTop ? '⬇' : '⬆'}</span>
                        </button>
                        <button type="button" style={controlSize}
                            data-cloze-minimize-toggle="true"
                            aria-expanded={!isMinimized}
                            onClick={() => setIsMinimized(prev => !prev)}
                            className="text-blue-800 bg-blue-100/50 hover:bg-blue-100 px-2.5 py-1 rounded-full text-xs font-bold transition-colors motion-reduce:transition-none flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                            aria-label={isMinimized ? (t('simplified.expand_word_bank') || 'Expand word bank') : (t('simplified.minimize_word_bank') || 'Minimize word bank')}
                            title={isMinimized ? (t('simplified.expand_word_bank') || 'Expand word bank') : (t('simplified.minimize_word_bank') || 'Minimize word bank')}
                        >
                            <span aria-hidden="true">{isMinimized ? '+' : '−'}</span>
                        </button>
                        <button type="button" style={controlSize} ref={resetButtonRef}
                            data-cloze-reset data-help-key="cloze_word_bank_reset" disabled={!hasCompletedAnswers}
                            aria-expanded={resetOpen} aria-controls={panelId + '-reset'}
                            onClick={() => { setResetStatus(''); setResetPrompt(resetScope); }}
                            className={`px-3 py-1 rounded-full text-xs font-bold transition-colors motion-reduce:transition-none flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${resetOpen ? 'bg-blue-700 text-white hover:bg-blue-800' : 'text-blue-800 hover:text-blue-950 bg-blue-100/50 hover:bg-blue-100'}`}
                            title={t('simplified.reset_activity')}
                        >
                            <RefreshCw size={12} aria-hidden="true"/> {tx('common.reset', 'Reset')}
                        </button>
                        <button type="button" style={controlSize}
                            data-cloze-close="true"
                            aria-label={t('common.close')}
                            onClick={() => { if (typeof handleSetInteractionModeToRead === 'function') handleSetInteractionModeToRead(); }}
                            className="text-blue-700 hover:text-blue-950 bg-blue-100/50 hover:bg-blue-100 p-1 rounded-full transition-colors motion-reduce:transition-none flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                            title={t('simplified.exit_cloze')}
                        >
                            <X size={14} aria-hidden="true"/>
                        </button>
                      </div>
                  </div>
                  {!isMinimized && (
                    <>
                  {resetOpen && <div id={panelId + '-reset'} role="group" aria-labelledby={panelId + '-reset-heading'} aria-describedby={panelId + '-reset-description'}
                    className="no-print print:hidden mb-3 rounded-lg border border-blue-300 bg-white p-3" data-cloze-reset-confirmation
                    onKeyDown={(event) => {
                      if (event.key === 'Escape' && !event.isComposing && !event.nativeEvent?.isComposing && event.keyCode !== 229 && event.nativeEvent?.keyCode !== 229 && !event.ctrlKey && !event.metaKey && !event.altKey) {
                        event.preventDefault(); event.stopPropagation(); closeReset(event, false);
                      }
                    }}>
                    <p id={panelId + '-reset-heading'} className="font-bold text-sm text-blue-900">{tx('simplified.cloze_reset_title', 'Reset completed answers?')}</p>
                    <p id={panelId + '-reset-description'} className="mt-1 text-sm text-blue-900">{bt(tx('simplified.cloze_reset_description', 'Completed blanks will be empty again. Your passage and word bank stay available.'))}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button type="button" data-cloze-reset-cancel="true" autoFocus style={controlSize} onClick={(event) => closeReset(event, false)} className="rounded-md border border-blue-300 bg-white px-3 text-sm font-bold text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">{tx('common.cancel', 'Cancel')}</button>
                      <button type="button" style={controlSize} data-cloze-reset-confirm disabled={!hasCompletedAnswers} onClick={(event) => closeReset(event, true)} className="rounded-md bg-blue-700 px-3 text-sm font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1">{tx('simplified.cloze_reset_confirm', 'Clear completed answers')}</button>
                    </div>
                  </div>}
                  <p role="status" aria-live="polite" aria-atomic="true" className="text-sm text-blue-800" data-cloze-reset-status>{resetStatus}</p>
                  {/* Language toggle — only when the passage isn't English, so a
                      monolingual classroom never sees a control it cannot use.
                      The blank accepts EITHER spelling, so switching this changes
                      what is offered, never what counts as correct. */}
                  {!isEnglishPassage && (
                    <div role="group" data-help-key="cloze_word_bank_language" aria-label={t('simplified.word_bank_language') || 'Word bank language'} className="flex flex-wrap items-center justify-center gap-1 mb-2">
                      {[
                        { id: 'target', label: leveledTextLanguage },
                        { id: 'english', label: t('simplified.word_bank_english') || 'English' },
                        { id: 'both', label: t('simplified.word_bank_both') || 'Both' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={bankLang === opt.id}
                          onClick={() => setBankLang(opt.id)}
                          className={`min-h-11 px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wide border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${bankLang === opt.id ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-blue-700 border-blue-200 hover:bg-blue-100'}`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                  {bankEntries.length >= 6 && (
                    <div className="mb-2 flex items-center justify-center gap-1.5">
                      <div className="relative w-full max-w-xs">
                        <input
                          type="search"
                          data-cloze-bank-filter
                          data-help-key="cloze_word_bank_filter"
                          value={bankFilter}
                          onChange={(e) => setBankFilter(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
                            if (e.key === 'Escape' && bankFilter) {
                              e.preventDefault();
                              e.stopPropagation();
                              if (e.nativeEvent && typeof e.nativeEvent.stopPropagation === 'function') e.nativeEvent.stopPropagation();
                              setBankFilter('');
                            }
                          }}
                          placeholder={tx('simplified.word_bank_filter_placeholder', 'Filter words...')}
                          aria-label={tx('simplified.word_bank_filter_aria', 'Filter word bank')}
                          style={{ paddingInlineStart: '0.75rem', paddingInlineEnd: '2.75rem' }}
                          className="w-full min-h-11 rounded-lg border border-blue-300 bg-white py-1.5 text-xs font-medium text-slate-800 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        />
                        {bankFilter && (
                          <button
                            type="button"
                            data-cloze-bank-filter-clear
                            onClick={(e) => { const prev = e.currentTarget.previousElementSibling; setBankFilter(''); try { prev && typeof prev.focus === 'function' && prev.focus(); } catch (_) {} }}
                            aria-label={tx('common.clear', 'Clear filter')}
                            style={{ insetInlineEnd: '0.125rem' }}
                            className="absolute top-1/2 -translate-y-1/2 min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-blue-50 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                          ><span aria-hidden="true">✕</span></button>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 justify-center max-h-[38vh] overflow-y-auto custom-scrollbar p-1">
                      {visibleBankEntries.length === 0 ? (
                        <p role="status" className="text-xs font-medium text-blue-800 py-2">{bt(tx('simplified.word_bank_no_matches', 'No matching words in the word bank.'))}</p>
                      ) : visibleBankEntries.map(({ label, payload, idx }) => {
                          const isPicked = pickedIdx === idx;
                          return (
                              <span
                                key={idx}
                                role="button"
                                tabIndex={0}
                                dir="auto"
                                aria-pressed={isPicked}
                                data-cloze-bank-chip="true"
                                className={`inline-flex items-center min-h-11 px-3 py-1.5 font-bold text-sm rounded-lg border shadow-sm cursor-grab active:cursor-grabbing hover:scale-105 motion-reduce:transform-none hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${isPicked ? 'bg-blue-600 text-white border-blue-700 ring-2 ring-blue-700 ring-offset-1' : 'bg-white text-blue-700 border-blue-200'}`}
                                draggable="true"
                                onDragStart={(e) => { if (e.dataTransfer && typeof e.dataTransfer.setData === 'function') e.dataTransfer.setData("text/plain", payload); }}
                                onClick={() => pickChip(idx, payload)}
                                onKeyDown={(e) => { if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickChip(idx, payload); } }}
                              >
                                {/* Pointer alternative to dragging: tap the chip, then tap a blank. Blanks also accept typing. */}
                                  {bt(label)}
                              </span>
                          );
                      })}
                  </div>
                  {pickedEntry && (
                    <div data-cloze-picked-bar dir="auto" className="mt-2 flex flex-wrap items-center justify-center gap-2 rounded-lg border border-blue-300 bg-white px-3 py-1.5 text-xs text-blue-900">
                      <span className="font-bold">{tx('simplified.cloze_selected_word', 'Selected')}: {bt(pickedEntry.label)}</span>
                      {canSpeakBankWord && (
                        <button
                          type="button"
                          data-cloze-speak-picked
                          aria-pressed={isSpeakingWord}
                          onClick={() => speakBankWord(pickedEntry.payload)}
                          className={`min-h-11 inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${isSpeakingWord ? 'border-blue-700 bg-blue-700 text-white hover:bg-blue-800' : 'border-blue-300 bg-blue-50 text-blue-800 hover:bg-blue-100'}`}
                        >
                          <span aria-hidden="true">{isSpeakingWord ? '⏹' : '🔊'}</span>
                          <span>{isSpeakingWord ? tx('common.stop', 'Stop') : tx('common.listen', 'Listen')}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        data-cloze-clear-pick
                        onClick={() => { if (speakingWordRef.current) stopBankWordSpeech(); setPicked(null); sendPick(null); }}
                        className="min-h-11 inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        {tx('common.clear', 'Clear')}
                      </button>
                    </div>
                  )}
                  <p className="text-xs text-blue-700 mt-2 text-center font-medium pointer-events-none">{bt((() => { const v = t('simplified.cloze_instructions_tap'); return typeof v === 'string' && v.trim() && v !== 'simplified.cloze_instructions_tap' ? v : 'Drag words into the blanks, or click or tap a word and then a blank. You can also type them.'; })())}</p>
                    </>
                  )}
              </div>
  );
}
