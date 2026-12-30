/**
 * AlloFlow — Prompt Dialog Module
 *
 * Polished replacement for native `window.prompt()`. Renders when parent
 * passes a `promptDialog` object. Returns the entered value via onSubmit
 * or null via onCancel.
 *
 * Required props:
 *   promptDialog — {
 *                    message,        (string, required)
 *                    onSubmit,       ((value: string) => void, required)
 *                    defaultValue?,  (string — pre-fills input)
 *                    title?,         (string — overrides default "Enter Value")
 *                    placeholder?,   (string)
 *                    confirmText?,   (string — default "OK")
 *                    cancelText?,    (string — default "Cancel")
 *                    multiline?,     (boolean — uses textarea)
 *                    maxLength?,     (number)
 *                    inputType?,     ('text' | 'url' | 'email' | 'number' — default 'text')
 *                    choices?,       (array of { value, label, description? } — renders radio cards)
 *                    onCancel?,      (() => void)
 *                    validate?,      ((value: string) => string | null — return error msg or null)
 *                  }
 *   setPromptDialog — (null) to dismiss
 *   t — translation function
 *
 * Icons read from window globals: Edit3, X
 */
function _promptIsFocusable(dialog, element) {
  if (!element || element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
  let ancestor = element.parentElement;
  while (ancestor && ancestor !== dialog) {
    if (ancestor.matches && ancestor.matches('details:not([open])')) {
      const directSummary = ancestor.querySelector(':scope > summary');
      if (element !== directSummary) return false;
    }
    ancestor = ancestor.parentElement;
  }
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    for (let cur = element; cur && cur !== dialog.parentElement; cur = cur.parentElement) {
      const style = window.getComputedStyle(cur);
      if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
      if (cur === dialog) break;
    }
  }
  return true;
}

function _promptIsolateSiblings(dialog) {
  const saved = [];
  const seen = new Set();
  const body = typeof document !== 'undefined' ? document.body : null;
  let node = dialog;
  while (node && body && node.parentElement) {
    const parent = node.parentElement;
    Array.from(parent.children).forEach((child) => {
      const liveSel = '[aria-live], [role="status"], [role="alert"], [data-toast-region]';
      if (!child || child === node || seen.has(child) || !child.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(child.tagName) || (typeof child.matches === 'function' && child.matches(liveSel)) || (typeof child.querySelector === 'function' && !!child.querySelector(liveSel))) return;
      seen.add(child);
      const hadInert = child.hasAttribute('inert');
      const prevInert = child.inert;
      const ariaHidden = child.getAttribute('aria-hidden');
      saved.push({ el: child, hadInert, prevInert, ariaHidden });
      try { child.inert = true; } catch (_) {}
      try { child.setAttribute('inert', ''); } catch (_) {}
      try { child.setAttribute('aria-hidden', 'true'); } catch (_) {}
    });
    if (parent === body) break;
    node = parent;
  }
  return () => {
    saved.forEach(({ el, hadInert, prevInert, ariaHidden }) => {
      if (!el || !el.isConnected) return;
      if (!hadInert) {
        try { el.inert = false; } catch (_) {}
        try { el.removeAttribute('inert'); } catch (_) {}
      } else {
        /* already inert when this dialog opened: leave it as it is now */
      }
      if (ariaHidden == null) { try { el.removeAttribute('aria-hidden'); } catch (_) {} }
      else { try { if (ariaHidden !== 'true') el.setAttribute('aria-hidden', ariaHidden); } catch (_) {} }
    });
  };
}

const _PROMPT_DIALOG_A11Y_CSS = `
[data-prompt-dialog="true"] :where(button, a, summary, input, select, textarea, label) {
  touch-action: manipulation;
}
[data-prompt-dialog="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 2px;
}
@media (forced-colors: active) {
  [data-prompt-dialog="true"] .allo-docsuite {
    border: 1px solid CanvasText !important;
  }
  [data-prompt-dialog="true"] :focus-visible {
    outline: 2px solid Highlight !important;
    outline-offset: 2px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-prompt-dialog="true"],
  [data-prompt-dialog="true"] * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
@media print {
  [data-prompt-dialog="true"],
  div.fixed:has(> [data-prompt-dialog="true"]) {
    display: none !important;
  }
}
@media screen {
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-prompt-dialog="true"] .allo-docsuite,
  [data-prompt-dialog="true"] .allo-docsuite[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) {
    background-color: var(--allo-rt-surface-raised, #fffaf5) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-prompt-dialog="true"] :where(div,section,article,aside,header,footer,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) {
    background-color: var(--allo-rt-surface-muted, #f6dcc9) !important;
    background-image: none !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-prompt-dialog="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) {
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-prompt-dialog="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) {
    background-color: var(--allo-rt-control, #fffaf5) !important;
    border: 1.5px solid var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-prompt-dialog="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]),
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-prompt-dialog="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) * {
    color: #ffffff !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-prompt-dialog="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) {
    background-color: var(--allo-rt-control, #fffaf5) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-prompt-dialog="true"] .allo-docsuite,
  [data-prompt-dialog="true"] .allo-docsuite[data-reading-theme="dark"] {
    background-color: #1e293b !important;
    border-color: #475569 !important;
    color: #f1f5f9 !important;
    color-scheme: dark;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-prompt-dialog="true"] :where(div,section,article,aside,header,footer,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) {
    background-color: #0f172a !important;
    background-image: none !important;
    border-color: #475569 !important;
    color: #f1f5f9 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-prompt-dialog="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) {
    color: #f1f5f9 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-prompt-dialog="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) {
    background-color: #4338ca !important;
    border-color: #818cf8 !important;
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-prompt-dialog="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) * {
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-prompt-dialog="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) {
    background-color: #0f172a !important;
    border-color: #64748b !important;
    color: #f8fafc !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-prompt-dialog="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) * {
    color: #f8fafc !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-prompt-dialog="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) {
    background-color: #0f172a !important;
    border-color: #64748b !important;
    color: #f8fafc !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-prompt-dialog="true"] :is(input,textarea)::placeholder {
    color: #cbd5e1 !important;
    opacity: 1 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-prompt-dialog="true"] :focus-visible {
    outline: 3px solid #93c5fd !important;
    outline-offset: 2px !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-prompt-dialog="true"] .allo-docsuite,
  [data-prompt-dialog="true"] .allo-docsuite[data-reading-theme="highContrast"] {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffffff !important;
    color-scheme: dark;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-prompt-dialog="true"] :where(div,section,article,aside,header,footer,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) {
    background-color: #000000 !important;
    background-image: none !important;
    border: 2px solid #ffffff !important;
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-prompt-dialog="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) {
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-prompt-dialog="true"] :where(h1,h2,h3,h4,legend) {
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-prompt-dialog="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) {
    background-color: #ffff00 !important;
    border: 2px solid #ffff00 !important;
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-prompt-dialog="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) * {
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-prompt-dialog="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-prompt-dialog="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) * {
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-prompt-dialog="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) {
    background-color: #000000 !important;
    border: 2px solid #ffffff !important;
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-prompt-dialog="true"] :is(input,textarea)::placeholder {
    color: #ffff00 !important;
    opacity: 1 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-prompt-dialog="true"] :focus-visible,
  [data-prompt-dialog="true"] .allo-docsuite[data-reading-theme="highContrast"] :focus-visible {
    outline: 3px solid #ffff00 !important;
    outline-offset: 2px !important;
  }
}
`;
function _ensurePromptDialogA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-prompt-dialog-a11y-css')) return;
  const s = document.createElement('style');
  s.id = 'allo-prompt-dialog-a11y-css';
  s.textContent = _PROMPT_DIALOG_A11Y_CSS;
  document.head.appendChild(s);
}
_ensurePromptDialogA11yCss();

function _promptUseFocusTrap(ref, isOpen, onEscape) {
  const onEscapeRef = React.useRef(onEscape);
  onEscapeRef.current = onEscape;
  React.useEffect(() => {
    if (!isOpen || !ref || !ref.current || typeof document === 'undefined') return undefined;
    _ensurePromptDialogA11yCss();
    const dialog = ref.current;
    const previousFocus = document.activeElement;
    const trapStack = typeof window !== 'undefined' ? (window.__alloFocusTrapStack || (window.__alloFocusTrapStack = [])) : null;
    const trap = { root: dialog };
    if (trapStack) trapStack.push(trap);
    const isTopTrap = () => !trapStack || trapStack[trapStack.length - 1] === trap;
    const hadTabIndex = dialog.hasAttribute('tabindex');
    if (!hadTabIndex) dialog.setAttribute('tabindex', '-1');
    const restoreSiblings = _promptIsolateSiblings(dialog);
    const body = document.body;
    const scrollLock = typeof window !== 'undefined' ? (window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' })) : null;
    let scrollLocked = false;
    try {
      if (body && scrollLock) {
        scrollLocked = true;
        if (++scrollLock.count === 1) { scrollLock.prev = body.style.overflow; body.style.overflow = 'hidden'; }
      }
    } catch (_) {}
    const focusSelector = 'button:not([disabled]), summary, [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])';
    const getFocusable = () => Array.from(dialog.querySelectorAll(focusSelector)).filter((el) => _promptIsFocusable(dialog, el));
    if (!dialog.contains(document.activeElement)) {
      const first = getFocusable()[0];
      try { (first || dialog).focus(); } catch (_) {}
    }
    const onDocumentKeyDown = (event) => {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (event.defaultPrevented || !dialog.isConnected || !isTopTrap()) return;
      if (event.key === 'Escape') {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const activeEl = document.activeElement;
        if (activeEl && activeEl.tagName === 'SELECT') {
          try { if (typeof activeEl.matches === 'function' && activeEl.matches(':open')) return; } catch (_) {}
        }
        const openDetails = Array.from(dialog.querySelectorAll('details[open]'));
        if (openDetails.length > 0) {
          const targetDet = (activeEl && typeof activeEl.closest === 'function' && activeEl.closest('details[open]')) || openDetails[openDetails.length - 1];
          if (targetDet && dialog.contains(targetDet)) {
            targetDet.open = false;
            const summary = targetDet.querySelector(':scope > summary') || targetDet.querySelector('summary');
            if (summary && typeof summary.focus === 'function') { try { summary.focus(); } catch (_) {} }
            event.preventDefault();
            event.stopPropagation();
            return;
          }
        }
        event.preventDefault();
        event.stopPropagation();
        try { onEscapeRef.current && onEscapeRef.current(); } catch (_) {}
        return;
      }
      if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        try { dialog.focus(); } catch (_) {}
        return;
      }
      const firstItem = focusable[0], lastItem = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) {
        event.preventDefault();
        try { (event.shiftKey ? lastItem : firstItem).focus(); } catch (_) {}
      } else if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        try { lastItem.focus(); } catch (_) {}
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        try { firstItem.focus(); } catch (_) {}
      }
    };
    document.addEventListener('keydown', onDocumentKeyDown);
    return () => {
      document.removeEventListener('keydown', onDocumentKeyDown);
      try {
        if (scrollLocked && body && scrollLock) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) body.style.overflow = scrollLock.prev;
        }
      } catch (_) {}
      restoreSiblings();
      if (!hadTabIndex && dialog.isConnected) dialog.removeAttribute('tabindex');
      const wasTopTrap = isTopTrap();
      if (trapStack) {
        const trapIndex = trapStack.lastIndexOf(trap);
        if (trapIndex !== -1) trapStack.splice(trapIndex, 1);
      }
      if (wasTopTrap && previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected && typeof previousFocus.focus === 'function') {
        try { previousFocus.focus(); } catch (_) {}
      }
    };
  }, [isOpen, ref]);
}

function _promptCopy(t, key, fallback) {
  try {
    const value = typeof t === 'function' ? t(key) : '';
    return value && value !== key ? value : fallback;
  } catch (_) { return fallback; }
}

function PromptDialog(props) {
  if (!props || !props.promptDialog || typeof props.promptDialog !== 'object') return null;
  return <_PromptDialogInner {...props} />;
}

function _PromptDialogInner({ promptDialog, setPromptDialog, t: _rawT }) {
  const t = typeof _rawT === 'function' ? _rawT : (() => '');
  const closePrompt = typeof setPromptDialog === 'function' ? setPromptDialog : (() => {});
  const Edit3 = (typeof window !== 'undefined' && ((window.AlloIcons && window.AlloIcons.Edit3) || window.Edit3)) || (() => null);
  const X     = (typeof window !== 'undefined' && ((window.AlloIcons && window.AlloIcons.X) || window.X))         || (() => null);

  const [value, setValue] = React.useState(promptDialog.defaultValue != null ? String(promptDialog.defaultValue) : '');
  const [error, setError] = React.useState(null);
  const [choiceQuery, setChoiceQuery] = React.useState('');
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
  const [isSpeakingPrompt, setIsSpeakingPrompt] = React.useState(false);
  const speakingPromptRef = React.useRef(false);
  const spokePromptSynthRef = React.useRef(false);
  const isPromptGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
    } catch (_) {}
    return false;
  };
  const canSpeakPrompt = Boolean(
    typeof window !== 'undefined' && (
      (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') ||
      (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function')
    )
  );
  const stopPromptSpeech = React.useCallback(() => {
    speakingPromptRef.current = false;
    setIsSpeakingPrompt(false);
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    if (spokePromptSynthRef.current && typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
      try { window.speechSynthesis.cancel(); } catch (_) {}
      spokePromptSynthRef.current = false;
    }
  }, []);
  const inputRef = React.useRef(null);
  const dialogRef = React.useRef(null);
  const backdropDownRef = React.useRef(null);
  const settledRef = React.useRef(false);
  const choiceMode = Array.isArray(promptDialog.choices);
  const choices = choiceMode ? promptDialog.choices.filter(choice => choice && choice.value != null && String(choice.value)) : [];
  const normalizedChoiceQuery = choices.length >= 6 ? choiceQuery.trim().toLowerCase() : '';
  const visibleChoices = normalizedChoiceQuery
    ? choices.filter(choice => {
        const hay = (String(choice.label || choice.value) + ' ' + String(choice.description || '')).toLowerCase();
        return hay.includes(normalizedChoiceQuery) || String(choice.value) === value;
      })
    : choices;
  const validChoice = choices.some(choice => String(choice.value) === value);
  const checkedChoiceIndex = visibleChoices.findIndex(choice => String(choice.value) === value);
  const initialChoiceFocusIndex = checkedChoiceIndex >= 0 ? checkedChoiceIndex : 0;
  const maxLen = Number.isFinite(Number(promptDialog.maxLength)) && Number(promptDialog.maxLength) > 0 ? Math.trunc(Number(promptDialog.maxLength)) : 0;
  const nearMaxLen = maxLen > 0 && value.length >= Math.floor(maxLen * 0.9);

  const handleCancel = React.useCallback(() => {
    if (settledRef.current) return;
    settledRef.current = true;
    if (typeof promptDialog.onCancel === 'function') { try { promptDialog.onCancel(); } catch (_) {} }
    closePrompt(null);
  }, [promptDialog, closePrompt]);

  const handleSubmit = React.useCallback(() => {
    if (settledRef.current) return;
    if (choiceMode && !validChoice) {
      setError(promptDialog.emptyChoiceMessage || _promptCopy(t, 'prompt_dialog.choose_source', 'Choose a source before continuing.'));
      return;
    }
    if (typeof promptDialog.validate === 'function') {
      try {
        const err = promptDialog.validate(value);
        if (err) { setError(typeof err === 'string' ? err : String(err)); return; }
      } catch (validationError) {
        setError((validationError && validationError.message) || _promptCopy(t, 'prompt_dialog.invalid_value', 'Please enter a valid value.'));
        return;
      }
    }
    settledRef.current = true;
    if (typeof promptDialog.onSubmit === 'function') { try { promptDialog.onSubmit(value); } catch (_) {} }
    closePrompt(null);
  }, [promptDialog, closePrompt, value, choiceMode, validChoice, t]);

  _promptUseFocusTrap(dialogRef, true, handleCancel);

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
    const onMute = () => { if (isPromptGlobalMuted() && speakingPromptRef.current) stopPromptSpeech(); };
    const onSpeechState = (e) => {
      const d = e && e.detail;
      if (d && (d.playing === false || d.isPlaying === false || d.status === 'idle' || d.status === 'stopped')) {
        speakingPromptRef.current = false;
        setIsSpeakingPrompt(false);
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
      if (speakingPromptRef.current || spokePromptSynthRef.current) stopPromptSpeech();
    };
  }, [stopPromptSpeech]);
  React.useEffect(() => {
    if (speakingPromptRef.current || spokePromptSynthRef.current) stopPromptSpeech();
    settledRef.current = false;
    const nextValue = promptDialog.defaultValue != null ? String(promptDialog.defaultValue) : '';
    setValue(nextValue);
    setChoiceQuery('');
    setError(null);
    try {
      if (Array.isArray(promptDialog.choices) && dialogRef.current) {
        const radios = Array.from(dialogRef.current.querySelectorAll('input[type="radio"]'));
        const targetRadio = radios.find(radio => radio.value === nextValue) || radios[0];
        if (targetRadio) targetRadio.focus();
      } else {
        inputRef.current && inputRef.current.focus();
        if (inputRef.current && inputRef.current.select) inputRef.current.select();
      }
    } catch (_) {}
  }, [promptDialog]);

  const togglePromptSpeech = () => {
    if (speakingPromptRef.current) { stopPromptSpeech(); return; }
    if (isPromptGlobalMuted()) { stopPromptSpeech(); return; }
    const choiceText = choiceMode
      ? visibleChoices.map((c) => [c.label || c.value, c.description || ''].filter(Boolean).join(': ')).join('. ')
      : '';
    const spoken = [
      (promptDialog.title || _promptCopy(t, 'common.enter_value', 'Enter Value')) + '.',
      promptDialog.message || '',
      choiceText,
      error || '',
    ].filter(Boolean).join(' ');
    if (!spoken) return;
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        speakingPromptRef.current = true;
        setIsSpeakingPrompt(true);
        Promise.resolve(window.AlloSpeechPlayer.speak(spoken)).catch(() => {
          if (speakingPromptRef.current) { speakingPromptRef.current = false; setIsSpeakingPrompt(false); }
        });
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const utter = new window.SpeechSynthesisUtterance(spoken);
        speakingPromptRef.current = true;
        spokePromptSynthRef.current = true;
        setIsSpeakingPrompt(true);
        utter.onend = () => { spokePromptSynthRef.current = false; speakingPromptRef.current = false; setIsSpeakingPrompt(false); };
        utter.onerror = () => { spokePromptSynthRef.current = false; speakingPromptRef.current = false; setIsSpeakingPrompt(false); };
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(utter);
      }
    } catch (_) { spokePromptSynthRef.current = false; speakingPromptRef.current = false; setIsSpeakingPrompt(false); }
  };
  const handleDialogKeyDown = React.useCallback((e) => {
    if (e.target?.closest?.('[data-allo-reading-settings]')) return;
    if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.nativeEvent?.keyCode === 229) return;
    // Buttons (Cancel, Close, Submit, Choice cards) and choice search input use native activation:
    // Enter on Cancel, Close, or a filter box must never submit the prompt through this shortcut.
    if (e.target?.closest?.('button') || e.target?.getAttribute?.('data-prompt-choice-filter') === 'true') return;
    if (e.key === 'Enter' && !promptDialog.multiline && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); handleSubmit(); }
    else if (e.key === 'Enter' && promptDialog.multiline && (e.ctrlKey || e.metaKey)) { e.preventDefault(); handleSubmit(); }
  }, [handleSubmit, promptDialog.multiline, choiceMode]);

  // role="alert" on the error element only triggers SR announcement when the
  // element is INSERTED into the DOM. If the dialog is already open when the
  // error appears (rev validation, etc.), the role="alert" won't re-fire.
  // Push it through the global aria-live region so SR users hear validation
  // failures even on subsequent submit attempts.
  React.useEffect(() => {
    if (error && typeof window !== 'undefined' && typeof window.alloAnnounce === 'function') {
      window.alloAnnounce(error, 'assertive');
    }
  }, [error]);

  const handlePromptButtonGroupKeyDown = (e) => {
    if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
    const key = e.key;
    if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
    const container = e.currentTarget;
    const items = Array.from(container.querySelectorAll('button:not([disabled])')).filter((el) => !el.closest('[hidden], [inert], [aria-hidden="true"]'));
    if (items.length < 2) return;
    const idx = items.indexOf(e.target?.closest?.('button'));
    if (idx < 0) return;
    let isRtl = false;
    try {
      isRtl = (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(container).direction === 'rtl')
        || (typeof document !== 'undefined' && (document.documentElement?.dir === 'rtl' || document.body?.dir === 'rtl'));
    } catch (_) {}
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
    let nextIdx = idx;
    if (key === nextKey) nextIdx = (idx + 1) % items.length;
    else if (key === prevKey) nextIdx = (idx - 1 + items.length) % items.length;
    else if (key === 'Home') nextIdx = 0;
    else if (key === 'End') nextIdx = items.length - 1;
    else return;
    e.preventDefault();
    try { items[nextIdx].focus(); } catch (_) {}
  };

  const promptInputLabel = promptDialog.message || promptDialog.title || _promptCopy(t, 'common.enter_value', 'Enter Value');
  const inputCommonProps = {
    id: 'alloflow-prompt-input',
    ref: inputRef,
    value,
    onChange: (e) => { setValue(e.target.value); if (error) setError(null); },
    placeholder: promptDialog.placeholder || '',
    maxLength: maxLen > 0 ? maxLen : undefined,
    className: 'w-full border-2 border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 rounded-xl px-4 py-3 text-sm outline-none transition-all motion-reduce:transition-none text-slate-800 placeholder:text-slate-600',
    'aria-label': promptInputLabel,
    'aria-invalid': !!error,
    'aria-describedby': error ? 'alloflow-prompt-error' : undefined,
  };

  return (
    <div
      data-prompt-dialog="true"
      role="presentation"
      className="no-print print:hidden fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200 motion-reduce:animate-none"
      onMouseDown={(e) => { backdropDownRef.current = (e.target === e.currentTarget); }}
      onClick={(e) => {
        const allowBackdropClose = backdropDownRef.current !== false;
        backdropDownRef.current = null;
        if (e.target === e.currentTarget && allowBackdropClose) handleCancel();
      }}
    >
      <div
        ref={dialogRef}
        data-help-key="prompt_dialog"
        data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby="alloflow-prompt-title"
        aria-describedby="alloflow-prompt-description"
        onKeyDown={handleDialogKeyDown}
        className="allo-docsuite bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[calc(100vh-2rem)] overflow-y-auto p-6 animate-in zoom-in-95 duration-200 motion-reduce:animate-none border-2 border-slate-200"
      >
        <div className="flex items-center gap-2 mb-3">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
            <Edit3 size={20} className="text-indigo-600" aria-hidden="true" />
          </div>
          <h2 id="alloflow-prompt-title" className={'text-lg font-bold text-slate-800 flex-1 ' + (choiceMode ? 'min-w-0 break-words' : 'truncate')}>
            {promptDialog.title || t('common.enter_value') || 'Enter Value'}
          </h2>
          <div
            className="flex items-center gap-1 shrink-0"
            data-prompt-dialog-actions="true"
            onKeyDown={handlePromptButtonGroupKeyDown}
          >
            {rsReady && (
              <button
                type="button"
                data-prompt-dialog-reading-settings="true"
                aria-haspopup="dialog"
                aria-label={_promptCopy(t, 'reading_settings.title', 'Reading & Display Settings')}
                title={_promptCopy(t, 'reading_settings.title', 'Reading & Display Settings')}
                onClick={(e) => {
                  const opts = { opener: e.currentTarget, container: dialogRef.current, t };
                  if (typeof window.__alloOpenReadingSettings === 'function') window.__alloOpenReadingSettings(opts);
                  else if (window.AlloModules?.UIFontLibrary?.openReadingSettings) window.AlloModules.UIFontLibrary.openReadingSettings(opts);
                }}
                className="w-11 h-11 shrink-0 rounded-full border border-slate-300 bg-white text-xs font-black text-slate-800 hover:bg-slate-100 flex items-center justify-center transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-700"
              >
                <span aria-hidden="true">Aa</span>
              </button>
            )}
            {canSpeakPrompt && (
              <button
                type="button"
                data-prompt-dialog-listen="true"
                aria-pressed={isSpeakingPrompt}
                aria-label={isSpeakingPrompt ? _promptCopy(t, 'common.stop', 'Stop') : _promptCopy(t, 'common.listen', 'Listen')}
                title={isSpeakingPrompt ? _promptCopy(t, 'common.stop', 'Stop') : _promptCopy(t, 'common.listen', 'Listen')}
                onClick={togglePromptSpeech}
                className={'w-11 h-11 shrink-0 rounded-full border text-xs font-bold flex items-center justify-center transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-700 ' + (isSpeakingPrompt ? 'border-indigo-700 bg-indigo-700 text-white hover:bg-indigo-800' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100')}
              >
                <span aria-hidden="true">{isSpeakingPrompt ? '⏹' : '🔊'}</span>
              </button>
            )}
            <button
              type="button"
              aria-label={t('common.close') || 'Close'}
              onClick={handleCancel}
              className="w-11 h-11 shrink-0 rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-700"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
        <p id="alloflow-prompt-description" className="text-sm text-slate-700 leading-relaxed mb-4 whitespace-pre-wrap">{bt(promptDialog.message)}</p>
        {choiceMode ? (
          <fieldset data-help-key="prompt_dialog_choices" className="min-w-0 space-y-3" aria-describedby={error ? 'alloflow-prompt-error' : undefined}>
            <legend className="sr-only">{promptDialog.message}</legend>
            <div data-testid="prompt-dialog-choice-status" className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
              <span>{choices.length} {_promptCopy(t, 'prompt_dialog.options_count', choices.length === 1 ? 'option' : 'options')}</span>
              <span className={'rounded-full px-2 py-0.5 font-bold ' + (validChoice ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-700')}>
                {validChoice ? _promptCopy(t, 'prompt_dialog.selected_badge', '✓ Selected') : _promptCopy(t, 'prompt_dialog.select_one_badge', 'Select one')}
              </span>
            </div>
            {choices.length >= 6 && (
              <input
                type="search"
                data-prompt-choice-filter="true"
                value={choiceQuery}
                aria-label={_promptCopy(t, 'prompt_dialog.filter_options', 'Filter options')}
                placeholder={_promptCopy(t, 'prompt_dialog.filter_options_ph', 'Find option…')}
                onChange={(e) => setChoiceQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229) return;
                  if (e.key === 'Escape' && !e.altKey && !e.ctrlKey && !e.metaKey && choiceQuery) {
                    e.preventDefault();
                    e.stopPropagation();
                    setChoiceQuery('');
                    return;
                  }
                  if (e.key === 'ArrowDown' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
                    const firstRadio = dialogRef.current?.querySelector?.('input[type="radio"]:not([disabled])');
                    if (firstRadio) {
                      e.preventDefault();
                      try { firstRadio.focus(); } catch (_) {}
                    }
                  }
                }}
                style={{ minHeight: '44px' }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              />
            )}
            {visibleChoices.map((choice, index) => {
              const choiceValue = String(choice.value);
              const checked = value === choiceValue;
              return <label key={choiceValue + '-' + index} className={'flex min-h-[44px] min-w-0 cursor-pointer items-start gap-3 rounded-xl border-2 p-3 transition-colors motion-reduce:transition-none focus-within:ring-4 focus-within:ring-indigo-500/20 ' + (checked ? 'border-indigo-600 bg-indigo-50' : 'border-slate-300 bg-white hover:border-indigo-400')}>
                <input
                  ref={index === initialChoiceFocusIndex ? inputRef : undefined}
                  data-autofocus={index === initialChoiceFocusIndex ? true : undefined}
                  type="radio"
                  name="alloflow-prompt-choice"
                  value={choiceValue}
                  checked={checked}
                  onChange={() => { setValue(choiceValue); setError(null); }}
                  aria-labelledby={'alloflow-prompt-choice-' + index}
                  aria-describedby={choice.description ? 'alloflow-prompt-preview-' + index : undefined}
                  className="mt-1 h-4 w-4 shrink-0 accent-indigo-600"
                />
                <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                  <span id={'alloflow-prompt-choice-' + index} className="block text-sm font-semibold text-slate-900">{choice.label || choiceValue}</span>
                  {choice.description && <span id={'alloflow-prompt-preview-' + index} className="mt-1 block text-xs leading-relaxed text-slate-700">{bt(choice.description)}</span>}
                </span>
              </label>;
            })}
          </fieldset>
        ) : (
          <div>
            {promptDialog.multiline
              ? <textarea {...inputCommonProps} aria-label={promptInputLabel} rows={4} />
              : <input {...inputCommonProps} aria-label={promptInputLabel} type={({ text: 'text', url: 'url', email: 'email', number: 'number', search: 'search', tel: 'tel', password: 'password' })[promptDialog.inputType] || 'text'} />}
            {(maxLen > 0 || promptDialog.multiline) && (
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span>{promptDialog.multiline ? _promptCopy(t, 'prompt_dialog.multiline_hint', 'Ctrl/Cmd + Enter to submit') : ''}</span>
                {maxLen > 0 && (
                  <span data-testid="prompt-dialog-char-count" className={'font-mono font-semibold ' + (nearMaxLen ? 'text-amber-800' : 'text-slate-600')}>
                    {value.length} / {maxLen}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
        {error && (
          <p id="alloflow-prompt-error" role="alert" className="text-xs text-red-700 mt-2 font-semibold">{error}</p>
        )}
        <div
          data-prompt-dialog-footer="true"
          onKeyDown={handlePromptButtonGroupKeyDown}
          className={'flex gap-3 justify-end mt-5' + (choiceMode ? ' flex-col sm:flex-row' : '')}
        >
          <button
            type="button"
            onClick={handleCancel}
            className="min-h-11 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-600"
          >
            {promptDialog.cancelText || t('common.cancel') || 'Cancel'}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={choiceMode && !validChoice}
            className="min-h-11 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors motion-reduce:transition-none shadow-lg shadow-indigo-500/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 focus-visible:ring-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {promptDialog.confirmText || t('common.ok') || 'OK'}
          </button>
        </div>
      </div>
    </div>
  );
}

PromptDialog.supportsChoices = true;
