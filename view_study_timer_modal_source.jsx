/**
 * AlloFlow — Study Timer Modal Module
 *
 * Pomodoro-style study timer overlay. Custom duration + task label, start/pause,
 * confetti on completion, large clock display.
 *
 * Extracted from AlloFlowANTI.txt lines 23217-23348 (May 2026).
 * 132 lines, ~16 deps + 5 icons.
 */
function _ensureStudyTimerModalA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-study-timer-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-study-timer-a11y-css';
  style.textContent = [
    '[data-study-timer-modal="true"] :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }',
    '[data-study-timer-modal="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }',
    '@media (forced-colors: active) { [data-study-timer-modal="true"] .allo-docsuite { border: 1px solid CanvasText !important; } [data-study-timer-modal="true"] :focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; } }',
    '@media (prefers-reduced-motion: reduce) { [data-study-timer-modal="true"], [data-study-timer-modal="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
    '@media print { [data-study-timer-modal="true"], div.fixed:has(> [data-study-timer-modal="true"]) { display: none !important; } }',
    '@media screen {',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-study-timer-modal="true"] .allo-docsuite, [data-study-timer-modal="true"] .allo-docsuite[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; color: var(--allo-rt-fg, #432714) !important; border-color: var(--allo-rt-border, #a85b2f) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-study-timer-modal="true"] :where(div,section,header)[class*="bg-"]:not([data-timer-progress-fill="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-600"]):not([class*="bg-amber-700"]) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-study-timer-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,label,div) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-study-timer-modal="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-600"]):not([class*="bg-amber-700"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-study-timer-modal="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-amber-600"],[class*="bg-amber-700"]), :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-study-timer-modal="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-amber-600"],[class*="bg-amber-700"]) * { color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-study-timer-modal="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-study-timer-modal="true"] .allo-docsuite, [data-study-timer-modal="true"] .allo-docsuite[data-reading-theme="dark"] { background-color: #1e293b !important; color: #f1f5f9 !important; border-color: #475569 !important; color-scheme: dark; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-study-timer-modal="true"] :where(div,section,header)[class*="bg-"]:not([data-timer-progress-fill="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-600"]):not([class*="bg-amber-700"]) { background-color: #0f172a !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-study-timer-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,label,div) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-study-timer-modal="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"]) { background-color: #4338ca !important; border-color: #818cf8 !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-study-timer-modal="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-amber-600"],[class*="bg-amber-700"]) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-study-timer-modal="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-600"]):not([class*="bg-amber-700"]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-study-timer-modal="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-600"]):not([class*="bg-amber-700"]) * { color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-study-timer-modal="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-study-timer-modal="true"] :is(input,textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-study-timer-modal="true"] :focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-study-timer-modal="true"] .allo-docsuite, [data-study-timer-modal="true"] .allo-docsuite[data-reading-theme="highContrast"] { background-color: #000000 !important; color: #ffffff !important; border: 2px solid #ffff00 !important; color-scheme: dark; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-study-timer-modal="true"] :where(div,section,header)[class*="bg-"]:not([data-timer-progress-fill="true"]):not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-600"]):not([class*="bg-amber-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-study-timer-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,label,div) { color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-study-timer-modal="true"] :where(h1,h2,h3,h4) { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-study-timer-modal="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-amber-600"],[class*="bg-amber-700"]) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-study-timer-modal="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-amber-600"],[class*="bg-amber-700"]) * { color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-study-timer-modal="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-600"]):not([class*="bg-amber-700"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-study-timer-modal="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-amber-600"]):not([class*="bg-amber-700"]) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-study-timer-modal="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-study-timer-modal="true"] :is(input,textarea)::placeholder { color: #ffff00 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-study-timer-modal="true"] [data-timer-progress-fill="true"], [data-study-timer-modal="true"] [data-reading-theme="highContrast"] [data-timer-progress-fill="true"] { background: #ffff00 !important; background-color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-study-timer-modal="true"] :focus-visible, [data-study-timer-modal="true"] [data-reading-theme="highContrast"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(style);
}
_ensureStudyTimerModalA11yCss();

function StudyTimerModal(props) {
  const noop = () => null;
  const _w = typeof window !== 'undefined' ? window : {};
  const Clock = _w.Clock || noop;
  const Pause = _w.Pause || noop;
  const Play = _w.Play || noop;
  const RefreshCw = _w.RefreshCw || noop;
  const X = _w.X || noop;
  const {
    ConfettiExplosion, customTimerMinutes, formatTime: rawFormatTime,
    handleSetShowStudyTimerModalToFalse, isStudyTimerRunning, setCustomTimerMinutes,
    setIsStudyTimerRunning, setStudyDuration, setStudyTaskLabel, setStudyTimeLeft,
    showTimerConfetti, studyDuration, studyPausedMs, studyTaskLabel, studyTimeLeft, studyTimerRef, t: rawT,
  } = props || {};
  const _timerFallbacks = {
    'timer.title': 'Study Timer',
    'common.close_study_timer': 'Close study timer',
    'timer.label_task': 'Focus task',
    'timer.placeholder': 'What are you working on?',
    'common.enter_custom_timer_minutes': 'Enter custom timer minutes',
    'common.placeholder_custom_min': 'Min',
    'common.progress': 'Progress',
    'timer.start': 'Start',
    'timer.pause': 'Pause',
    'timer.reset': 'Reset',
  };
  const t = (k, ...rest) => {
    const v = typeof rawT === 'function' ? rawT(k, ...rest) : '';
    return (typeof v === 'string' && v.trim()) ? v : (_timerFallbacks[k] || k);
  };
  const formatTime = typeof rawFormatTime === 'function'
    ? rawFormatTime
    : ((secs) => {
        const s = Math.max(0, Math.floor(Number.isFinite(Number(secs)) ? Number(secs) : 0));
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      });
  const safeClose = () => { if (typeof handleSetShowStudyTimerModalToFalse === 'function') handleSetShowStudyTimerModalToFalse(); };
  const safeSetDuration = (v) => { if (typeof setStudyDuration === 'function') setStudyDuration(v); };
  const safeSetTimeLeft = (v) => { if (typeof setStudyTimeLeft === 'function') setStudyTimeLeft(v); };
  const safeSetCustomMins = (v) => { if (typeof setCustomTimerMinutes === 'function') setCustomTimerMinutes(v); };
  const safeSetRunning = (v) => { if (typeof setIsStudyTimerRunning === 'function') setIsStudyTimerRunning(v); };
  const safeSetTaskLabel = (v) => { if (typeof setStudyTaskLabel === 'function') setStudyTaskLabel(v); };
  const dialogRef = React.useRef(null);
  const backdropDownRef = React.useRef(false);

  React.useEffect(() => {
    _ensureStudyTimerModalA11yCss();
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const previousFocus = document.activeElement;
    const backgroundState = [];
    const seenNodes = new Set();
    for (let branch = dialog; branch && branch !== document.body && branch.parentElement; branch = branch.parentElement) {
      Array.from(branch.parentElement.children).forEach((sibling) => {
        if (sibling === branch || seenNodes.has(sibling) || /^(?:SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]')) || (typeof sibling.querySelector === 'function' && sibling.querySelector('[data-allo-reading-settings]'))) return;
        seenNodes.add(sibling);
        backgroundState.push({
          node: sibling,
          hadInert: sibling.hasAttribute('inert'),
          ariaHidden: sibling.getAttribute('aria-hidden'),
        });
        sibling.setAttribute('inert', '');
        sibling.setAttribute('aria-hidden', 'true');
      });
    }
    // Shared scroll-lock counter: only the last dialog to close unlocks the page.
    const alloScrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
    const alloScrollLocked = !!document.body;
    if (alloScrollLocked && ++alloScrollLock.count === 1) { alloScrollLock.prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
    const trap = { root: dialog };
    const trapStack = typeof window !== 'undefined' ? (window.__alloFocusTrapStack = window.__alloFocusTrapStack || []) : null;
    if (trapStack) trapStack.push(trap);
    const getFocusable = () => Array.from(dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], summary, [tabindex]:not([tabindex="-1"])'))
      .filter((el) => {
        if (!el || el.hidden || el.getAttribute('aria-hidden') === 'true' || el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
        const closedDetails = el.closest('details:not([open])');
        if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
        if (typeof window.getComputedStyle === 'function') {
          for (let cur = el; cur && cur !== dialog; cur = cur.parentElement) {
            const style = window.getComputedStyle(cur);
            if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
          }
        }
        return true;
      });
    (getFocusable()[0] || dialog).focus();
    const onKeyDown = (event) => {
      if (!dialog.isConnected || event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (event.key === 'Escape' && document.querySelector('[data-allo-reading-settings]')) return;
      try { if (event.key === 'Escape' && event.target && typeof event.target.matches === 'function' && event.target.matches('select:open')) return; } catch (_) {}
      const topTrap = trapStack && trapStack[trapStack.length - 1];
      if (topTrap && topTrap !== trap && !(topTrap.root && typeof topTrap.root.contains === 'function' && topTrap.root.contains(dialog))) return;
      if (event.key === 'Escape') { if (event.ctrlKey || event.metaKey || event.altKey) return; event.preventDefault(); event.stopPropagation(); safeClose(); return; }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (alloScrollLocked) { alloScrollLock.count = Math.max(0, alloScrollLock.count - 1); if (alloScrollLock.count === 0 && document.body) document.body.style.overflow = alloScrollLock.prev; }
      backgroundState.forEach(({ node, hadInert, ariaHidden }) => {
        if (!node || !node.isConnected) return;
        if (!hadInert) node.removeAttribute('inert');
        if (ariaHidden == null) node.removeAttribute('aria-hidden');
        else if (ariaHidden !== 'true') node.setAttribute('aria-hidden', ariaHidden);
      });
      // The app shell also wraps this dialog in the host focus trap, and that
      // entry sits above this one on the shared stack. It is this same dialog,
      // not another one, so it must not stop focus going back to the opener.
      let wasTop = true;
      for (let i = trapStack ? trapStack.length - 1 : -1; i >= 0 && trapStack[i] !== trap; i--) {
        const other = trapStack[i] && trapStack[i].root;
        if (!other || !(other === dialog || (typeof other.contains === 'function' && (other.contains(dialog) || dialog.contains(other))))) { wasTop = false; break; }
      }
      if (trapStack) {
        const idx = trapStack.lastIndexOf(trap);
        if (idx >= 0) trapStack.splice(idx, 1);
      }
      if (wasTop && previousFocus && previousFocus !== document.body && previousFocus.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus();
    };
  }, [handleSetShowStudyTimerModalToFalse]);

  const safeDuration = Number.isFinite(Number(studyDuration)) ? Math.max(0, Number(studyDuration)) : 0;
  const safeTimeLeft = Number.isFinite(Number(studyTimeLeft)) ? Math.max(0, Number(studyTimeLeft)) : 0;
  const completionPercent = safeDuration > 0
    ? Math.max(0, Math.min(100, Math.round(((safeDuration - safeTimeLeft) / safeDuration) * 100)))
    : 0;
  const clockLabel = `${t('timer.title')}: ${formatTime(safeTimeLeft)}`;
  const completionLabel = `${completionPercent}% · ${t('common.progress')}`;
  const timerTx = (key, fallback) => { const v = typeof t === 'function' ? t(key) : ''; return v && v !== key ? v : fallback; };
  const bionicHookRef = React.useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : () => false);
  const bionicOn = bionicHookRef.current();
  const bt = (s) => (bionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function')
    ? window.__alloBionicReact(s)
    : s;
  const [readingTheme, setReadingTheme] = React.useState(() => {
    try { return (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function' && window.__alloReadingSettings.get()?.readingTheme) || ''; } catch (_) { return ''; }
  });
  const canOpenReadingSettings = () => typeof window !== 'undefined' && (
    (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
    !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
  );
  const [rsReady, setRsReady] = React.useState(canOpenReadingSettings);
  const [isSpeakingTimer, setIsSpeakingTimer] = React.useState(false);
  const speakingTimerRef = React.useRef(null);
  const isTimerGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
    } catch (_) {}
    return false;
  };
  const canSpeakTimer = Boolean(
    typeof window !== 'undefined' && (
      (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') ||
      (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function')
    )
  );
  const finishTimerSpeech = reading => {
    if (!reading || speakingTimerRef.current !== reading) return;
    speakingTimerRef.current = null;
    setIsSpeakingTimer(false);
  };
  const stopTimerSpeech = () => {
    const reading = speakingTimerRef.current;
    if (!reading) return;
    finishTimerSpeech(reading);
    try {
      if (reading.player) {
        if (reading.id == null || reading.player.getCurrentId?.() === reading.id) reading.player.stop?.();
      } else {
        window.speechSynthesis?.cancel();
      }
    } catch (_) {}
  };
  const toggleTimerSpeech = () => {
    if (speakingTimerRef.current) { stopTimerSpeech(); return; }
    if (isTimerGlobalMuted()) { stopTimerSpeech(); return; }
    const spoken = [
      clockLabel + '.',
      studyTaskLabel ? String(studyTaskLabel).trim() + '.' : '',
      safeDuration > 0 ? completionLabel + '.' : '',
    ].filter(Boolean).join(' ');
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        const player = window.AlloSpeechPlayer;
        // Starting a clip synchronously emits the previous reader's idle event.
        const result = player.speak(spoken);
        const reading = { player, id: player.getCurrentId?.() };
        speakingTimerRef.current = reading;
        setIsSpeakingTimer(true);
        Promise.resolve(result).then(id => {
          if (id === null || id === false) finishTimerSpeech(reading);
        }, () => finishTimerSpeech(reading));
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const utter = new window.SpeechSynthesisUtterance(spoken);
        speakingTimerRef.current = utter;
        setIsSpeakingTimer(true);
        utter.onend = utter.onerror = () => finishTimerSpeech(utter);
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(utter);
      }
    } catch (_) { finishTimerSpeech(speakingTimerRef.current); }
  };
  React.useEffect(() => {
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
    const onMute = () => { if (isTimerGlobalMuted() && speakingTimerRef.current) stopTimerSpeech(); };
    const onSpeechState = (e) => {
      const d = e && e.detail;
      const reading = speakingTimerRef.current;
      if (reading?.player && d && (d.playing === false || d.isPlaying === false || d.status === 'idle' || d.status === 'stopped'
          || (reading.id != null && d.currentId != null && d.currentId !== reading.id))) {
        finishTimerSpeech(reading);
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
      stopTimerSpeech();
    };
  }, []);
  const [timerStatus, setTimerStatus] = React.useState('');
  const paused = !isStudyTimerRunning && studyPausedMs > 0;
  const resumeLabel = timerTx('timer.resume', 'Resume');
  const actionLabel = isStudyTimerRunning ? t('timer.pause') : paused ? resumeLabel : t('timer.start');
  const prevTimerRef = React.useRef({ running: !!isStudyTimerRunning, paused, timeLeft: safeTimeLeft });
  const extendTimerByMinutes = (mins) => {
    const added = mins * 60;
    const nextLeft = Math.max(0, safeTimeLeft) + added;
    const nextDuration = Math.max(nextLeft, safeDuration + added);
    if (typeof props.extendStudyTimer === 'function') props.extendStudyTimer(added);
    else {
      safeSetDuration(nextDuration);
      safeSetTimeLeft(nextLeft);
    }
    setTimerStatus(`${t('timer.title')}: +${mins}m — ${formatTime(nextLeft)}`);
  };

  React.useEffect(() => {
    const prev = prevTimerRef.current;
    const running = !!isStudyTimerRunning;
    if (!prev.running && running) {
      const action = prev.paused && prev.timeLeft === safeTimeLeft ? resumeLabel : t('timer.start');
      setTimerStatus(`${t('timer.title')}: ${action} — ${formatTime(safeTimeLeft)}`);
    } else if (prev.running && !running && safeTimeLeft > 0) {
      setTimerStatus(`${t('timer.title')}: ${t('timer.pause')} — ${formatTime(safeTimeLeft)}`);
    } else if (prev.timeLeft > 0 && safeTimeLeft === 0 && safeDuration > 0) {
      setTimerStatus(`${t('timer.title')}: ${formatTime(0)}`);
    } else if (running && [300, 60].some(mark => prev.timeLeft > mark && safeTimeLeft <= mark)) {
      setTimerStatus(`${t('timer.title')}: ${formatTime(safeTimeLeft)}`);
    }
    prevTimerRef.current = { running, paused, timeLeft: safeTimeLeft };
  }, [isStudyTimerRunning, paused, resumeLabel, safeTimeLeft, safeDuration, formatTime, t]);

  const applyCustomMinutes = () => {
    if (isStudyTimerRunning) return;
    const parsed = Math.trunc(Number(customTimerMinutes));
    if (!String(customTimerMinutes ?? '').trim() || !Number.isFinite(parsed)) return;
    const mins = Math.max(1, Math.min(180, parsed));
    safeSetCustomMins(String(mins));
    safeSetDuration(mins * 60);
    safeSetTimeLeft(mins * 60);
    safeSetRunning(true);
    setTimerStatus(`${t('timer.title')}: ${t('timer.start')} — ${formatTime(mins * 60)}`);
  };

  React.useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onTimerKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
      if (document.querySelector('[data-allo-reading-settings]')) return;
      const target = e.target;
      const tag = target && target.tagName ? String(target.tagName).toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (target && target.isContentEditable)) return;
      const isInteractive = tag === 'BUTTON' || tag === 'A' || (target && typeof target.closest === 'function' && target.closest('button, a[href], [role="button"]'));
      if (e.key === ' ' && !isInteractive) {
        e.preventDefault();
        if (isStudyTimerRunning) {
          safeSetRunning(false);
        } else {
          if (safeTimeLeft === 0) {
            safeSetTimeLeft(25 * 60);
            safeSetDuration(25 * 60);
          }
          safeSetRunning(true);
        }
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        safeSetRunning(false);
        safeSetTimeLeft(0);
        safeSetDuration(0);
        safeSetCustomMins('');
        setTimerStatus(`${t('timer.title')}: ${t('timer.reset')}`);
      } else if ((e.key === '+' || e.key === '=') && safeDuration > 0 && safeTimeLeft > 0) {
        e.preventDefault();
        extendTimerByMinutes(1);
      }
    };
    document.addEventListener('keydown', onTimerKeyDown);
    return () => document.removeEventListener('keydown', onTimerKeyDown);
  }, [isStudyTimerRunning, safeTimeLeft, safeDuration, t]);

  return (
        <div
            ref={studyTimerRef}
            data-study-timer-modal="true"
            role="presentation"
            className="no-print print:hidden fixed inset-0 z-[300] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300 motion-reduce:animate-none"
            onMouseDown={e => { backdropDownRef.current = (e.target === e.currentTarget); }}
            onClick={e => { const downOnBackdrop = backdropDownRef.current; backdropDownRef.current = false; if (e.target === e.currentTarget && downOnBackdrop) safeClose(); }}
        >
            {showTimerConfetti && (typeof ConfettiExplosion === 'function' || (!!ConfettiExplosion && typeof ConfettiExplosion === 'object')) && <div className="absolute inset-0 pointer-events-none z-50 flex items-center justify-center motion-reduce:hidden" aria-hidden="true"><ConfettiExplosion /></div>}
            <div
                ref={dialogRef}
                tabIndex={-1}
                data-help-key="study_timer_modal"
                data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined}
                className="allo-docsuite bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full max-h-[90vh] overflow-y-auto relative border-4 border-indigo-100 transition-all animate-in zoom-in-95 duration-200 motion-reduce:animate-none motion-reduce:transition-none"
                role="dialog" aria-modal="true" aria-labelledby="study-timer-title" onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between gap-2 mb-6">
                    <div className="flex items-center gap-2 text-indigo-900 min-w-0">
                        <div className="bg-indigo-100 p-2 rounded-full shrink-0"><Clock size={20} className="text-indigo-600" aria-hidden="true"/></div>
                        <h3 id="study-timer-title" className="font-black text-lg truncate">{t('timer.title')}</h3>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                        {rsReady && (
                            <button
                                type="button"
                                data-study-timer-reading-settings="true"
                                aria-haspopup="dialog"
                                aria-label={timerTx('reading_settings.title', 'Reading & Display Settings')}
                                title={timerTx('reading_settings.title', 'Reading & Display Settings')}
                                onClick={(e) => {
                                    const opts = { opener: e.currentTarget, container: dialogRef.current, t };
                                    if (typeof window.__alloOpenReadingSettings === 'function') window.__alloOpenReadingSettings(opts);
                                    else if (window.AlloModules?.UIFontLibrary?.openReadingSettings) window.AlloModules.UIFontLibrary.openReadingSettings(opts);
                                }}
                                className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-full border border-slate-300 bg-white text-xs font-black text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 transition-colors motion-reduce:transition-none"
                            >
                                <span aria-hidden="true">Aa</span>
                            </button>
                        )}
                        {canSpeakTimer && (
                            <button
                                type="button"
                                data-study-timer-listen="true"
                                aria-pressed={isSpeakingTimer}
                                aria-label={isSpeakingTimer ? timerTx('common.stop', 'Stop') : timerTx('common.listen', 'Listen')}
                                title={isSpeakingTimer ? timerTx('common.stop', 'Stop') : timerTx('common.listen', 'Listen')}
                                onClick={toggleTimerSpeech}
                                className={`min-w-11 min-h-11 inline-flex items-center justify-center rounded-full border text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 transition-colors motion-reduce:transition-none ${isSpeakingTimer ? 'border-indigo-700 bg-indigo-700 text-white hover:bg-indigo-800' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}`}
                            >
                                <span aria-hidden="true">{isSpeakingTimer ? '⏹' : '🔊'}</span>
                            </button>
                        )}
                        <button
                            type="button"
                            aria-label={t('common.close_study_timer')}
                            data-help-key="timer_close_btn"
                            onClick={safeClose}
                            className="min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-600 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors motion-reduce:transition-none"
                        >
                            <X size={20} aria-hidden="true" />
                        </button>
                    </div>
                </div>
                <div className="mb-6">
                    <label htmlFor="study-timer-task" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">{t('timer.label_task')}</label>
                    <input id="study-timer-task"
                        data-help-key="timer_task_input"
                        type="text"
                        maxLength={120}
                        value={studyTaskLabel ?? ''}
                        onChange={(e) => safeSetTaskLabel(e.target.value)}
                        disabled={isStudyTimerRunning}
                        placeholder={t('timer.placeholder')}
                        className="w-full min-h-11 text-sm p-3 border-2 border-indigo-600 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-1 transition-all motion-reduce:transition-none font-medium text-slate-700 bg-slate-50 focus:bg-white"
                    />
                    {!isStudyTimerRunning && !String(studyTaskLabel || '').trim() && (
                        <div data-timer-task-presets data-help-key="study_timer_goals" role="group" aria-label={timerTx('timer.quick_tasks_aria', 'Quick focus goals')} onKeyDown={(e) => {
                            if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                            if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
                            const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(b => !b.hidden && !b.closest('[hidden], [inert]'));
                            const cur = btns.indexOf(e.target);
                            if (cur < 0 || btns.length < 2) return;
                            let rtl = false;
                            try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                            let nextIdx = cur;
                            if (e.key === 'Home') nextIdx = 0;
                            else if (e.key === 'End') nextIdx = btns.length - 1;
                            else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) nextIdx = (cur + 1) % btns.length;
                            else nextIdx = (cur - 1 + btns.length) % btns.length;
                            e.preventDefault();
                            btns[nextIdx]?.focus();
                        }} className="mt-2 flex flex-wrap gap-1.5">
                            {[
                                timerTx('timer.preset_reading', 'Reading'),
                                timerTx('timer.preset_notes', 'Notes'),
                                timerTx('timer.preset_practice', 'Practice'),
                                timerTx('timer.preset_writing', 'Writing'),
                            ].map((preset, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    data-timer-task-preset={idx}
                                    onClick={() => {
                                        safeSetTaskLabel(preset);
                                        try { document.getElementById('study-timer-task')?.focus(); } catch (_) {}
                                    }}
                                    className="min-h-11 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-800 transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2"
                                >
                                    {preset}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                <div hidden={isStudyTimerRunning}>
                <div data-timer-duration-presets="true" role="group" aria-label={timerTx('timer.duration_presets_aria', 'Timer presets')} onKeyDown={(e) => {
                    if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
                    const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(b => !b.hidden && !b.closest('[hidden], [inert]'));
                    const cur = btns.indexOf(e.target);
                    if (cur < 0 || btns.length < 2) return;
                    let rtl = false;
                    try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                    let nextIdx = cur;
                    if (e.key === 'Home') nextIdx = 0;
                    else if (e.key === 'End') nextIdx = btns.length - 1;
                    else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) nextIdx = (cur + 1) % btns.length;
                    else nextIdx = (cur - 1 + btns.length) % btns.length;
                    e.preventDefault();
                    btns[nextIdx]?.focus();
                }} className="flex gap-2 mb-4 justify-center flex-wrap">
                    {[5, 15, 25, 45].map(min => (
                        <button
                            type="button"
                            data-help-key="timer_duration_btn"
                            key={min}
                            disabled={isStudyTimerRunning}
                            aria-label={timerTx('timer.preset_minutes_aria', '{min} minutes').replace('{min}', String(min))}
                            aria-pressed={studyDuration === min * 60 && !customTimerMinutes}
                            onClick={() => {
                                safeSetDuration(min * 60);
                                safeSetTimeLeft(min * 60);
                                safeSetCustomMins('');
                                safeSetRunning(false);
                                setTimerStatus(`${t('timer.title')}: ${min}m`);
                            }}
                            className={`min-h-11 px-3 py-1 rounded-lg text-xs font-bold transition-colors motion-reduce:transition-none border disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2 ${studyDuration === min * 60 && !customTimerMinutes ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm hover:bg-indigo-700' : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'}`}
                        >
                            {min}m
                        </button>
                    ))}
                </div>
                <div className="flex flex-wrap items-center gap-2 mb-4 justify-center">
                    <input data-help-key="study_timer_custom_minutes" aria-label={t('common.enter_custom_timer_minutes')}
                        type="number"
                        min="1"
                        max="180"
                        value={customTimerMinutes ?? ''}
                        onChange={(e) => safeSetCustomMins(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
                            if (e.key !== 'Enter' || isStudyTimerRunning || !customTimerMinutes) return;
                            e.preventDefault();
                            applyCustomMinutes();
                        }}
                        placeholder={t('common.placeholder_custom_min')}
                        disabled={isStudyTimerRunning}
                        className="w-36 min-w-0 max-w-full min-h-11 p-2 text-xs border border-indigo-600 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-1 text-center font-bold text-slate-700"
                    />
                    <button
                        type="button"
                        onClick={applyCustomMinutes}
                        disabled={!customTimerMinutes || isStudyTimerRunning}
                        className="min-h-11 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors motion-reduce:transition-none shadow-sm disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2"
                    >
                        {t('timer.set_btn') || 'Set'}
                    </button>
                </div>
                </div>
                <div data-help-key="study_timer_progress" className="text-center mb-6 relative">
                    <div className="text-5xl font-black text-slate-700 font-mono tracking-wider" role="timer" aria-live="off" aria-label={clockLabel}>
                        {formatTime(safeTimeLeft)}
                    </div>
                    {safeDuration > 0 && (
                        <div className="mt-3 mx-auto max-w-[200px]">
                            <div className="h-2 bg-slate-200 rounded-full overflow-hidden" role="progressbar" aria-label={t('common.progress')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={completionPercent} aria-valuetext={completionLabel}>
                                <div
                                    data-timer-progress-fill="true"
                                    className="h-full bg-indigo-600 rounded-full transition-all duration-1000 ease-linear motion-reduce:transition-none"
                                    style={{ width: `${completionPercent}%` }}
                                />
                            </div>
                            <div className="text-xs text-slate-600 mt-1 font-medium">
                                {bt(completionLabel)}
                            </div>
                        </div>
                    )}
                    {safeDuration > 0 && safeTimeLeft > 0 && (
                        <div data-timer-extend-controls data-help-key="study_timer_extend" className="mt-3 flex items-center justify-center gap-2">
                            {[1, 5].map(mins => (
                                <button
                                    key={mins}
                                    type="button"
                                    data-timer-extend={mins}
                                    onClick={() => extendTimerByMinutes(mins)}
                                    aria-label={timerTx('timer.add_minutes_aria', 'Add {count} minutes').replace('{count}', String(mins))}
                                    className="min-h-11 rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 hover:bg-indigo-100 transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2"
                                >
                                    +{mins}m
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                <div className="flex gap-3">
                    <button
                        type="button"
                        data-help-key="study_timer_start_pause"
                        aria-label={actionLabel}
                        onClick={() => {
                            if (isStudyTimerRunning) {
                                safeSetRunning(false);
                            } else {
                                if (safeTimeLeft === 0) {
                                    const duration = safeDuration || 25 * 60;
                                    safeSetTimeLeft(duration);
                                    safeSetDuration(duration);
                                }
                                safeSetRunning(true);
                            }
                        }}
                        className={`min-h-11 flex-1 py-3 rounded-xl font-black text-white shadow-lg transition-all motion-reduce:transition-none transform active:scale-95 motion-reduce:transform-none flex items-center justify-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2 ${isStudyTimerRunning ? 'bg-amber-700 hover:bg-amber-800' : 'bg-green-700 hover:bg-green-800'}`}
                    >
                        {isStudyTimerRunning ? <Pause size={20} className="fill-current" aria-hidden="true"/> : <Play size={20} className="fill-current" aria-hidden="true"/>}
                        {actionLabel}
                    </button>
                    <button
                        type="button"
                        aria-label={t('timer.reset')}
                        data-help-key="timer_reset_btn"
                        onClick={() => {
                            safeSetRunning(false);
                            safeSetTimeLeft(0);
                            safeSetDuration(0);
                            safeSetCustomMins('');
                            setTimerStatus(`${t('timer.title')}: ${t('timer.reset')}`);
                        }}
                        className="min-h-11 min-w-11 px-4 py-3 bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-red-700 rounded-xl font-bold transition-colors motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-2"
                        title={t('timer.reset')}
                    >
                        <RefreshCw size={20} aria-hidden="true"/>
                    </button>
                </div>
                <p data-study-timer-shortcuts="true" className="mt-3 text-center text-xs font-medium text-slate-600">
                    {timerTx('timer.shortcuts_hint', 'Space: start/pause · R: reset · +: +1m · Esc: close')}
                </p>
                <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{timerStatus}</div>
            </div>
        </div>
  );
}
