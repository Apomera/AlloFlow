/**
 * AlloFlow — XP Modal Module
 *
 * Trophy/level/progress overlay shown when student taps the XP indicator.
 * Displays current global level, points, progress to next level, and recent
 * activity history.
 *
 * Extracted from AlloFlowANTI.txt lines 21609-21663 (May 2026).
 *
 * Required props:
 *   currentLevelXP                — XP earned in current level band
 *   globalLevel                   — current numeric level
 *   globalPoints                  — total accumulated XP
 *   globalProgress                — 0-100 progress percentage to next level
 *   globalXPNext                  — XP threshold for next level
 *   handleSetShowXPModalToFalse   — close handler
 *   pointHistory                  — array of recent activity entries
 *   t                             — translation function
 *
 * Icons (read from window globals): Trophy, X, History
 */
const _XP_MODAL_A11Y_CSS = `
[data-xp-modal="true"] :where(button, a, summary, input, select, textarea, label) {
  touch-action: manipulation;
}
[data-xp-modal="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 2px;
}
@media (forced-colors: active) {
  [data-xp-modal="true"] .allo-docsuite {
    border: 1px solid CanvasText !important;
  }
  [data-xp-modal="true"] :focus-visible {
    outline: 2px solid Highlight !important;
    outline-offset: 2px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-xp-modal="true"],
  [data-xp-modal="true"] * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
@media print {
  [data-xp-modal="true"],
  div.fixed:has(> [data-xp-modal="true"]) {
    display: none !important;
  }
}
@media screen {
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-xp-modal="true"] [role="dialog"],
  [data-xp-modal="true"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) {
    background-color: var(--allo-rt-surface-raised, #fffaf5) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-xp-modal="true"] :where(div,section,article,aside,header,footer,p,code,label,span,li)[class*="bg-"]:not(.xp-level-pill):not([role="progressbar"] > div):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-indigo-900"]):not([class~="bg-amber-500"]) {
    background-color: var(--allo-rt-surface-muted, #f6dcc9) !important;
    background-image: none !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-xp-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) {
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-xp-modal="true"] .xp-level-pill:not(#xp-rt),
  [data-xp-modal="true"] :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) .xp-level-pill:not(#xp-rt) {
    background-color: #312e81 !important;
    color: #fef08a !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-xp-modal="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) {
    background-color: var(--allo-rt-control, #fffaf5) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-xp-modal="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]),
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-xp-modal="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) * {
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-xp-modal="true"] [role="dialog"],
  [data-xp-modal="true"] [role="dialog"][data-reading-theme="dark"] {
    background-color: #1e293b !important;
    border-color: #475569 !important;
    color: #f1f5f9 !important;
    color-scheme: dark;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-xp-modal="true"] :where(div,section,article,aside,header,footer,p,code,label,span,li)[class*="bg-"]:not(.xp-level-pill):not([role="progressbar"] > div):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-indigo-900"]):not([class~="bg-amber-500"]) {
    background-color: #0f172a !important;
    background-image: none !important;
    border-color: #475569 !important;
    color: #f1f5f9 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-xp-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) {
    color: #f1f5f9 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-xp-modal="true"] .xp-trophy-icon {
    color: #facc15 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-xp-modal="true"] .xp-level-pill {
    background-color: #312e81 !important;
    border-color: #818cf8 !important;
    color: #fef08a !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-xp-modal="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) {
    background-color: #4338ca !important;
    border-color: #818cf8 !important;
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-xp-modal="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) {
    background-color: #0f172a !important;
    border-color: #64748b !important;
    color: #f8fafc !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-xp-modal="true"] :focus-visible {
    outline: 3px solid #93c5fd !important;
    outline-offset: 2px !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-xp-modal="true"] [role="dialog"],
  [data-xp-modal="true"] [role="dialog"][data-reading-theme="highContrast"] {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffffff !important;
    color-scheme: dark;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-xp-modal="true"] :where(div,section,article,aside,header,footer,p,code,label,span,li)[class*="bg-"]:not(.xp-level-pill):not([role="progressbar"] > div):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) {
    background-color: #000000 !important;
    background-image: none !important;
    border: 2px solid #ffffff !important;
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-xp-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) {
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-xp-modal="true"] :where(h1,h2,h3,h4,legend) {
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-xp-modal="true"] .xp-level-pill {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    border-bottom-width: 1px !important;
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-xp-modal="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) {
    background-color: #ffff00 !important;
    border: 2px solid #ffff00 !important;
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-xp-modal="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) * {
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-xp-modal="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-xp-modal="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) * {
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-xp-modal="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
    outline: 3px solid #ffff00 !important;
    outline-offset: 2px !important;
  }
}
`;
function _ensureXpModalA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-xp-modal-a11y-css')) return;
  const s = document.createElement('style');
  s.id = 'allo-xp-modal-a11y-css';
  s.textContent = _XP_MODAL_A11Y_CSS;
  document.head.appendChild(s);
}
_ensureXpModalA11yCss();

function XPModal({
  currentLevelXP,
  globalLevel,
  globalPoints,
  globalProgress,
  globalXPNext,
  handleSetShowXPModalToFalse,
  pointHistory,
  t,
}) {
  const _w = typeof window !== 'undefined' ? window : {};
  const Trophy = (_w.AlloIcons && _w.AlloIcons.Trophy) || _w.Trophy || (() => null);
  const X = (_w.AlloIcons && _w.AlloIcons.X) || _w.X || (() => null);
  const browserHistoryConstructor = typeof window !== 'undefined' && window.history && Object.getPrototypeOf(window.history)?.constructor;
  const HistoryIcon = (_w.AlloIcons && _w.AlloIcons.History)
    || (typeof window !== 'undefined' && window.History && window.History !== browserHistoryConstructor && !(window.History.prototype && typeof window.History.prototype.pushState === 'function')
      ? window.History
      : (() => null));
  const _rawT = t;
  const _xpFallbacks = {
    'common.progress': 'Progress',
    'common.xp': 'XP',
    'learner.level': 'Level',
    'common.close': 'Close',
  };
  t = (k, ...rest) => {
    const val = typeof _rawT === 'function' ? _rawT(k, ...rest) : '';
    if (typeof val === 'string' && val.trim() && val !== k) return val;
    return Object.prototype.hasOwnProperty.call(_xpFallbacks, k) ? _xpFallbacks[k] : (typeof val === 'string' && val ? val : k);
  };
  const dialogRef = React.useRef(null);
  const backdropMouseDownRef = React.useRef(false);
  const closeHandlerRef = React.useRef(handleSetShowXPModalToFalse);
  closeHandlerRef.current = handleSetShowXPModalToFalse;
  const xpMountedRef = React.useRef(true);
  const bionicOn = (typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function') ? window.__alloUseBionic() : false;
  const bt = str => (bionicOn && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' && typeof str === 'string') ? window.__alloBionicReact(str) : str;
  const [readingTheme, setReadingTheme] = React.useState(() => {
    try {
      return (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')
        ? ((window.__alloReadingSettings.get() || {}).readingTheme || 'default')
        : 'default';
    } catch (_) { return 'default'; }
  });
  const [rsReady, setRsReady] = React.useState(() => {
    try {
      return typeof window !== 'undefined' && (
        (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
        !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
      );
    } catch (_) { return false; }
  });
  const [isSpeaking, setIsSpeaking] = React.useState(false);
  const speakingRef = React.useRef(false);
  const isXpGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    if (typeof window.__alloIsGlobalMuted === 'function') { try { if (window.__alloIsGlobalMuted()) return true; } catch (_) {} }
    return !!(window.__alloMuted || window._alloGlobalMute || window._alloGlobalMuted);
  };
  const stopXpSpeech = React.useCallback(() => {
    speakingRef.current = false;
    if (xpMountedRef.current) setIsSpeaking(false);
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
  }, []);
  const safeClose = () => { stopXpSpeech(); if (typeof closeHandlerRef.current === 'function') closeHandlerRef.current(); };
  React.useEffect(() => {
    xpMountedRef.current = true;
    const syncRs = () => {
      try {
        if (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function') {
          setReadingTheme((window.__alloReadingSettings.get() || {}).readingTheme || 'default');
        }
        const avail = typeof window !== 'undefined' && (
          (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
          !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
        );
        setRsReady(avail);
      } catch (_) {}
    };
    const onMute = () => { if (isXpGlobalMuted()) stopXpSpeech(); };
    const onSpeechState = ev => {
      if (ev && ev.detail && ev.detail.speaking === false && speakingRef.current) {
        speakingRef.current = false;
        if (xpMountedRef.current) setIsSpeaking(false);
      }
    };
    syncRs();
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('alloflow:reading-settings-changed', syncRs);
      window.addEventListener('alloflow:module-registry-changed', syncRs);
      window.addEventListener('alloflow-mute-changed', onMute);
      window.addEventListener('allo-speech-state', onSpeechState);
    }
    return () => {
      xpMountedRef.current = false;
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('alloflow:reading-settings-changed', syncRs);
        window.removeEventListener('alloflow:module-registry-changed', syncRs);
        window.removeEventListener('alloflow-mute-changed', onMute);
        window.removeEventListener('allo-speech-state', onSpeechState);
      }
      if (speakingRef.current) stopXpSpeech();
    };
  }, [stopXpSpeech]);
  const openXpReadingSettings = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function') { window.__alloOpenReadingSettings(); return; }
      if (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === 'function') window.AlloModules.UIFontLibrary.openReadingSettings();
    } catch (_) {}
  };
  const canOpenXpReadingSettings = rsReady || (typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())));
  const progressPercent = Math.max(0, Math.min(100, Math.round(Number(globalProgress) || 0)));
  const historyEntries = Array.isArray(pointHistory) ? pointHistory.filter(entry => entry && typeof entry === 'object') : [];
  const xpText = (key, fallback) => { const v = typeof t === 'function' ? t(key) : ''; return v && v !== key ? v : fallback; };
  const remainingXP = Math.max(0, (Number(globalXPNext) || 0) - (Number(currentLevelXP) || 0));
  const activityBreakdown = React.useMemo(() => {
    const totals = new Map();
    historyEntries.forEach((entry) => {
      const label = String(entry.activity || '').trim();
      const pts = Number(entry.points) || 0;
      if (!label || pts <= 0) return;
      totals.set(label, (totals.get(label) || 0) + pts);
    });
    return Array.from(totals.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [historyEntries]);
  const formatXpTime = (ts) => {
    if (ts == null || ts === '') return '';
    const d = new Date(ts);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    _ensureXpModalA11yCss();
    const previousFocus = document.activeElement;
    const isolatedSiblings = [];
    let branch = dialog.parentElement || dialog;
    while (branch && branch.parentElement && branch !== document.body) {
      const parent = branch.parentElement;
      Array.from(parent.children).forEach((sibling) => {
        if (sibling === branch || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]'))) return;
        isolatedSiblings.push({
          el: sibling,
          hadInert: sibling.hasAttribute('inert'),
          prevInert: sibling.inert,
          prevAriaHidden: sibling.getAttribute('aria-hidden'),
        });
        sibling.inert = true;
        sibling.setAttribute('inert', '');
        sibling.setAttribute('aria-hidden', 'true');
      });
      branch = parent;
    }
    // Shared scroll-lock counter: only the last dialog to close unlocks the page.
    const alloScrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '', overflow: '' });
    const alloScrollLocked = !!document.body;
    if (alloScrollLocked && ++alloScrollLock.count === 1) { alloScrollLock.prev = document.body.style.overflow; alloScrollLock.overflow = alloScrollLock.prev; document.body.style.overflow = 'hidden'; }
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = { root: dialog };
    trapStack.push(trap);
    const isTopTrap = () => trapStack[trapStack.length - 1] === trap;
    const getFocusable = () => Array.from(dialog.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
    )).filter((element) => {
      if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      const closedDetails = element.closest('details:not([open])');
      if (closedDetails && !(element.tagName === 'SUMMARY' && element.parentElement === closedDetails)) return false;
      if (typeof window.getComputedStyle === 'function') {
        for (let cur = element; cur && cur !== dialog; cur = cur.parentElement) {
          const style = window.getComputedStyle(cur);
          if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
        }
      }
      const hasLayout = typeof dialog.getBoundingClientRect === 'function' && (dialog.getBoundingClientRect().width > 0 || dialog.getBoundingClientRect().height > 0);
      if (hasLayout && typeof element.getClientRects === 'function' && element.getClientRects().length === 0) return false;
      return true;
    });
    (getFocusable()[0] || dialog).focus();
    const onKeyDown = (event) => {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (!dialog.isConnected || event.defaultPrevented) return;
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
      if (!isTopTrap()) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Escape') {
        if (typeof document !== 'undefined' && document.querySelector('[data-allo-reading-settings]')) return;
        try { if (event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
        event.preventDefault(); event.stopPropagation(); if (speakingRef.current) { stopXpSpeech(); return; } safeClose(); return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (alloScrollLocked) { alloScrollLock.count = Math.max(0, alloScrollLock.count - 1); if (alloScrollLock.count === 0 && document.body) document.body.style.overflow = alloScrollLock.prev ?? alloScrollLock.overflow ?? ''; }
      isolatedSiblings.forEach(({ el, hadInert, prevInert, prevAriaHidden }) => {
        if (!hadInert) {
          el.inert = false;
          el.removeAttribute('inert');
        } else {
          /* already inert when this dialog opened: leave it as it is now */
        }
        if (prevAriaHidden === null) el.removeAttribute('aria-hidden');
        else if (prevAriaHidden !== 'true') el.setAttribute('aria-hidden', prevAriaHidden);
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

  const toggleXpSpeech = () => {
    if (speakingRef.current) { stopXpSpeech(); return; }
    if (isXpGlobalMuted()) return;
    // Concise level & progress readout only — avoids reading raw activity history timestamps aloud.
    const nextLvl = (Number(globalLevel) || 0) + 1;
    const text = [
      xpText('learner.level', 'Level') + ' ' + String(Number(globalLevel) || 0) + '.',
      xpText('student_dashboard.total_xp', 'Total XP') + ': ' + String(Number(globalPoints) || 0) + '.',
      xpText('common.progress', 'Progress') + ': ' + String(progressPercent) + '%.',
      remainingXP > 0 ? xpText('modals.xp_to_next_level', '{xp} XP to Level {level}').replace('{xp}', String(remainingXP)).replace('{level}', String(nextLvl)) + '.' : '',
    ].filter(Boolean).join(' ');
    speakingRef.current = true;
    setIsSpeaking(true);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        const p = window.AlloSpeechPlayer.speak(text, {
          onEnd: () => { speakingRef.current = false; if (xpMountedRef.current) setIsSpeaking(false); },
          onError: () => { speakingRef.current = false; if (xpMountedRef.current) setIsSpeaking(false); },
        });
        if (p && typeof p.then === 'function') p.then(() => { speakingRef.current = false; if (xpMountedRef.current) setIsSpeaking(false); }).catch(() => { speakingRef.current = false; if (xpMountedRef.current) setIsSpeaking(false); });
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const u = new window.SpeechSynthesisUtterance(text);
        u.onend = () => { speakingRef.current = false; if (xpMountedRef.current) setIsSpeaking(false); };
        u.onerror = () => { speakingRef.current = false; if (xpMountedRef.current) setIsSpeaking(false); };
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(u);
        return;
      }
    } catch (_) {}
    speakingRef.current = false;
    if (xpMountedRef.current) setIsSpeaking(false);
  };

  const handleXpActionsKeyDown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const isRtl = typeof document !== 'undefined' && ((document.documentElement && document.documentElement.dir === 'rtl') || (event.currentTarget && typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(event.currentTarget).direction === 'rtl'));
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key !== nextKey && event.key !== prevKey && event.key !== 'Home' && event.key !== 'End') return;
    const items = Array.from(event.currentTarget.querySelectorAll('button:not([disabled])'));
    const idx = items.indexOf(document.activeElement);
    if (items.length < 2 || idx === -1) return;
    event.preventDefault();
    if (event.key === 'Home') items[0].focus();
    else if (event.key === 'End') items[items.length - 1].focus();
    else items[(idx + (event.key === nextKey ? 1 : -1) + items.length) % items.length].focus();
  };

  return (
    <div
      data-xp-modal="true"
      className="no-print print:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4 animate-in fade-in duration-200 motion-reduce:animate-none"
      onMouseDown={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; backdropMouseDownRef.current = e.target === e.currentTarget; }}
      onClick={(e) => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; const shouldClose = backdropMouseDownRef.current && e.target === e.currentTarget; backdropMouseDownRef.current = false; if (shouldClose) safeClose(); }}
      role="presentation"
    >
      <div ref={dialogRef} tabIndex={-1} data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} className="allo-docsuite bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full max-h-[calc(100vh-2rem)] overflow-y-auto relative border-4 border-yellow-400 transition-all animate-in zoom-in-95 motion-reduce:animate-none motion-reduce:transition-none" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="xp-modal-title" aria-describedby="xp-modal-subtitle">
        <button type="button" onClick={safeClose} className="absolute top-3 end-3 min-w-11 min-h-11 inline-flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-200 bg-slate-100 rounded-full p-2 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600" aria-label={t?.('common.close') || 'Close'}><X size={16} aria-hidden="true"/></button>
        <div className="text-center mb-4 relative">
          <div className="w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-3 border-4 border-indigo-900 shadow-lg relative">
            <Trophy size={40} className="xp-trophy-icon text-indigo-900 fill-current" style={{ color: '#1e1b4b' }} aria-hidden="true" />
            <div className="xp-level-pill absolute -bottom-2 bg-indigo-900 text-yellow-400 text-xs font-black px-2 py-1 rounded-full border border-white">
              {t('student_dashboard.level_abbr') || 'Lvl'} {globalLevel}
            </div>
          </div>
          <h2 id="xp-modal-title" className="text-2xl font-black text-indigo-900 uppercase tracking-tight" data-help-key="xp_modal_summary">{t('student_dashboard.level_progress') || 'Level Progress'}</h2>
          <p id="xp-modal-subtitle" className="text-slate-600 font-bold text-sm">{bt(xpText('student_dashboard.total_xp', t('student_dashboard.total_xp') || 'Total XP'))}: <span className="text-green-700">{globalPoints}</span></p>
          <div data-xp-actions="true" onKeyDown={handleXpActionsKeyDown} className="mt-2 flex items-center justify-center gap-1.5">
            {canOpenXpReadingSettings && (
              <button type="button" data-xp-reading-settings="true" data-help-key="xp_modal_reading_settings" aria-haspopup="dialog" onClick={openXpReadingSettings} aria-label={xpText('reading_settings.title', 'Reading settings')} title={xpText('reading_settings.title', 'Reading settings')} className="min-w-11 min-h-11 px-2.5 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600"><span aria-hidden="true">Aa</span></button>
            )}
            <button type="button" data-xp-listen="true" data-help-key="xp_modal_listen" aria-pressed={isSpeaking} onClick={toggleXpSpeech} className={'min-h-11 px-3 inline-flex items-center justify-center rounded-lg border text-xs font-bold focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (isSpeaking ? 'border-indigo-700 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100')}>{isSpeaking ? xpText('common.stop', 'Stop') : xpText('common.listen', 'Listen')}</button>
          </div>
        </div>
        <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-400 shadow-inner">
          <div className="flex justify-between text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
            <span>{t('common.progress')}</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-4 overflow-hidden border border-slate-400" role="progressbar" aria-label={t('common.progress')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPercent} aria-valuetext={`${progressPercent}%`}>
            <div
              className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-1000 ease-out relative motion-reduce:transition-none"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute inset-0 w-full h-full animate-[shimmer_2s_infinite] motion-reduce:animate-none" style={{ background: 'rgba(255,255,255,0.2)' }} aria-hidden="true"></div>
            </div>
          </div>
          <div className="flex justify-between text-xs font-mono font-bold text-slate-600 mt-1.5">
            <span>{currentLevelXP} {t('common.xp')}</span>
            <span>{globalXPNext} {t('common.xp')} · {t('learner.level')} {(Number(globalLevel) || 0) + 1}</span>
          </div>
          {remainingXP > 0 && (
            <p data-xp-remaining className="mt-2 text-center text-xs font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 rounded-lg px-2.5 py-1">
              {xpText('modals.xp_to_next_level', '{xp} XP to Level {level}').replace('{xp}', String(remainingXP)).replace('{level}', String((Number(globalLevel) || 0) + 1))}
            </p>
          )}
        </div>
        <div className="border-t border-slate-100 pt-4">
          <h3 id="xp-history-title" className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-3 flex items-center gap-1">
            <HistoryIcon size={12} aria-hidden="true"/> {t('modals.xp_history') || 'Activity History'}
          </h3>
          {activityBreakdown.length >= 2 && (
            <div data-xp-activity-summary className="mb-3 flex flex-wrap gap-1.5">
              {activityBreakdown.map(([label, pts]) => (
                <span key={label} className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-green-700">
                  <span className="truncate max-w-[11rem]">{label}</span>
                  <span>+{pts} XP</span>
                </span>
              ))}
            </div>
          )}
          <ul className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pe-1 text-start" aria-labelledby="xp-history-title" tabIndex={historyEntries.length > 0 ? 0 : undefined}>
            {historyEntries.length === 0 ? (
              <li className="text-center text-slate-600 text-xs italic py-4">{t('student_dashboard.no_activities') || 'No activities yet'}</li>
            ) : (
              historyEntries.slice(0, 20).map((entry, idx) => {
                const timeLabel = formatXpTime(entry.timestamp);
                return (
                <li key={entry.id ?? idx} className="flex justify-between items-center text-sm p-2 rounded hover:bg-slate-50 transition-colors motion-reduce:transition-none border-b border-slate-50 last:border-0">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-700 truncate max-w-[200px]" title={entry.activity}>{entry.activity}</span>
                    {timeLabel ? <span className="text-xs text-slate-600">{timeLabel}</span> : null}
                  </div>
                  <span className="font-black text-green-700">+{Number(entry.points) || 0} XP</span>
                </li>
                );
              })
            )}
          </ul>
        </div>
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{t('common.progress')}: {progressPercent}%</div>
      </div>
    </div>
  );
}
