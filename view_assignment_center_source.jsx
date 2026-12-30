/**
 * AlloFlow Assignment Center / Share & Collect view.
 *
 * This module is intentionally presentation-only. The host supplies a
 * sanitized activity draft, sanitized row view-models, and callback closures.
 * Raw assignment records, private link material, mailbox configuration,
 * persistence, and remote operations stay in AlloFlowContent.
 */

const assignmentCenterNoop = () => undefined;

function assignmentCenterText(t, key, fallback, params) {
  let out = fallback;
  if (typeof t === 'function') {
    try {
      const value = t(key, params);
      if (value && value !== key) out = value;
    } catch (_) {}
  }
  if (params && typeof params === 'object' && typeof out === 'string') {
    Object.keys(params).forEach((pKey) => {
      out = out.split('{' + pKey + '}').join(String(params[pKey] == null ? '' : params[pKey]));
    });
  }
  return out;
}

const ASSIGNMENT_CENTER_A11Y_CSS_ID = 'allo-assignment-center-a11y-css';
function _ensureAssignmentCenterA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById(ASSIGNMENT_CENTER_A11Y_CSS_ID)) return;
  const style = document.createElement('style');
  style.id = ASSIGNMENT_CENTER_A11Y_CSS_ID;
  style.textContent = [
    '[data-assignment-center="true"] :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }',
    '[data-assignment-center="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }',
    '@media (forced-colors: active) {',
    '  [data-assignment-center="true"] [role="dialog"] { border: 2px solid CanvasText !important; }',
    '  [data-assignment-center="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; }',
    '}',
    '@media (prefers-reduced-motion: reduce) {',
    '  [data-assignment-center="true"], [data-assignment-center="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }',
    '}',
    '@media screen {',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-assignment-center="true"] [role="dialog"], [data-assignment-center="true"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-assignment-center="true"] :where(div,section,article,aside,header,footer,details,p,code,a,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-sky-700"]):not([class~="bg-rose-700"]):not([class~="bg-emerald-700"]) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-assignment-center="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div,code) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-assignment-center="true"] [role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-sky-700"]):not([class~="bg-rose-700"]):not([class~="bg-emerald-700"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-assignment-center="true"] [role="dialog"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-sky-700"],[class~="bg-rose-700"],[class~="bg-emerald-700"]):not(:disabled), :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-assignment-center="true"] [role="dialog"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-sky-700"],[class~="bg-rose-700"],[class~="bg-emerald-700"]):not(:disabled) * { color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] button:disabled { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border: 1.5px dashed var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-muted, #6b4423) !important; opacity: 1 !important; cursor: not-allowed !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] button:disabled * { color: var(--allo-rt-muted, #6b4423) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-assignment-center="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"] [role="dialog"], [data-assignment-center="true"] [role="dialog"][data-reading-theme="dark"] { background-color: #1e293b !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"] :where(div,section,article,aside,header,footer,details,p,code,a,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-sky-700"]):not([class~="bg-rose-700"]):not([class~="bg-emerald-700"]) { background-color: #0f172a !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div,code) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]):not(:disabled) { background-color: #4338ca !important; border-color: #818cf8 !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] [class~="bg-sky-700"]:not(:disabled) { background-color: #0369a1 !important; border-color: #38bdf8 !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] [class~="bg-rose-700"]:not(:disabled) { background-color: #be123c !important; border-color: #fb7185 !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-sky-700"],[class~="bg-rose-700"],[class~="bg-emerald-700"]):not(:disabled) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"] [role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-sky-700"]):not([class~="bg-rose-700"]):not([class~="bg-emerald-700"]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"] [role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-sky-700"]):not([class~="bg-rose-700"]):not([class~="bg-emerald-700"]) * { color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] button:disabled { background-color: #0f172a !important; border: 1px dashed #475569 !important; color: #94a3b8 !important; opacity: 1 !important; cursor: not-allowed !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] button:disabled * { color: #94a3b8 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; color-scheme: dark !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] select { appearance: auto !important; -webkit-appearance: menulist !important; background-image: none !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"] :is(input,textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-assignment-center="true"] :focus-visible { outline: 3px solid #fbbf24 !important; outline-offset: 2px !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"] [role="dialog"], [data-assignment-center="true"] [role="dialog"][data-reading-theme="highContrast"] { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"] :where(div,section,article,aside,header,footer,details,p,code,a,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-sky-700"]):not([class~="bg-rose-700"]):not([class~="bg-emerald-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div,code) { color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"] :where(h1,h2,h3,h4,legend,summary) { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] button:is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-sky-700"],[class~="bg-rose-700"],[class~="bg-emerald-700"],[aria-pressed="true"]):not(:disabled) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] button:is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-sky-700"],[class~="bg-rose-700"],[class~="bg-emerald-700"],[aria-pressed="true"]):not(:disabled) * { color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] button:is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-sky-700"],[class~="bg-rose-700"],[class~="bg-emerald-700"],[aria-pressed="true"]):not(:disabled) svg { stroke: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"] [role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-sky-700"]):not([class~="bg-rose-700"]):not([class~="bg-emerald-700"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"] [role="dialog"] button:not(:disabled):not([aria-pressed="true"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-sky-700"]):not([class~="bg-rose-700"]):not([class~="bg-emerald-700"]) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; cursor: not-allowed !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] button:disabled * { color: #cbd5e1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] button:disabled svg { stroke: #cbd5e1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; color-scheme: dark !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"][data-assignment-center="true"] [role="dialog"] select { appearance: auto !important; -webkit-appearance: menulist !important; background-image: none !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"] :is(input,textarea)::placeholder { color: #ffff00 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-assignment-center="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '  [data-assignment-center="true"] [data-allo-qr-preserve="true"] { background-color: #ffffff !important; color: #0f172a !important; }',
    '  [data-assignment-center="true"] [data-allo-qr-preserve="true"] * { color: #0f172a !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(style);
}
_ensureAssignmentCenterA11yCss();

function useFocusTrap(dialogRef, isOpen, onEscape) {
  const onEscapeRef = React.useRef(onEscape);
  onEscapeRef.current = onEscape;

  React.useEffect(() => {
    if (!isOpen) return undefined;
    _ensureAssignmentCenterA11yCss();
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const previousFocus = document.activeElement;
    const backgroundState = [];
    const seenNodes = new Set();
    let branch = dialog;
    while (branch && branch.parentElement) {
      const parent = branch.parentElement;
      Array.from(parent.children).forEach((node) => {
        if (!node || node === branch || seenNodes.has(node) || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(node.tagName) || (typeof node.matches === 'function' && node.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]'))) return;
        seenNodes.add(node);
        backgroundState.push({
          node,
          hadInert: node.hasAttribute('inert'),
          prevInert: node.inert,
          ariaHidden: node.getAttribute('aria-hidden'),
        });
        try { node.inert = true; } catch (_) {}
        node.setAttribute('inert', '');
        node.setAttribute('aria-hidden', 'true');
      });
      if (parent === document.body) break;
      branch = parent;
    }
    // Shared scroll-lock counter: only the last dialog to close unlocks the page.
    const alloScrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
    const alloScrollLocked = !!document.body;
    if (alloScrollLocked && ++alloScrollLock.count === 1) { alloScrollLock.prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; }

    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = { root: dialog };
    trapStack.push(trap);
    const isTopTrap = () => {
      const top = trapStack[trapStack.length - 1];
      return top === trap || Boolean(top && top.root && typeof top.root.contains === 'function' && top.root.contains(dialog));
    };

    const getFocusable = () => Array.from(dialog.querySelectorAll([
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[href]',
      'summary',
      '[contenteditable="true"]',
      '[tabindex]:not([tabindex="-1"])',
    ].join(','))).filter((element) => {
      if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      const closedDetails = element.closest('details:not([open])');
      if (closedDetails && !(element.tagName === 'SUMMARY' && element.parentElement === closedDetails)) return false;
      for (let node = element; node && node !== dialog; node = node.parentElement) {
        const style = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(node) : null;
        if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
      }
      return true;
    });
    const focusTimer = setTimeout(() => {
      try { (getFocusable()[0] || dialog).focus(); } catch (_) {}
    }, 0);
    const onKeyDown = event => {
      if (event.defaultPrevented) return;
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (!dialog.isConnected) return;
      if (event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (!isTopTrap()) return;
      if (event.key === 'Escape') {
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
        if (typeof onEscapeRef.current === 'function') onEscapeRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      if (alloScrollLocked) { alloScrollLock.count = Math.max(0, alloScrollLock.count - 1); if (alloScrollLock.count === 0 && document.body) document.body.style.overflow = alloScrollLock.prev; }
      backgroundState.forEach(({ node, hadInert, prevInert, ariaHidden }) => {
        if (!node || !node.isConnected) return;
        if (!hadInert) {
          try { node.inert = false; } catch (_) {}
          node.removeAttribute('inert');
        } else {
          /* already inert when this dialog opened: leave it as it is now */
        }
        if (ariaHidden == null) node.removeAttribute('aria-hidden');
        else if (ariaHidden !== 'true') node.setAttribute('aria-hidden', ariaHidden);
      });
      const wasTopTrap = isTopTrap();
      const trapIndex = trapStack.indexOf(trap);
      if (trapIndex !== -1) trapStack.splice(trapIndex, 1);
      try {
        if (wasTopTrap && previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus();
      } catch (_) {}
    };
  }, [dialogRef, isOpen]);
}

function AssignmentCenterModal({
  t,
  isOpen = true,
  activityEnabled = false,
  activityType = 'word_cloud',
  activityPrompt = '',
  activityOptionsText = '',
  activityIdentityMode = '',
  activityAllowMaybe = true,
  activityMultiSelect = true,
  activityMaxPerPerson = 1,
  surveyItems = [],
  surveyInfo = '',
  showSurveyPairingGuidance = false,
  pollAsk = '',
  pollSuggestionBusy = false,
  surveyHostingAvailable = true,
  hostedMutationAvailable = true,
  showHostedMutationUpgradeNotice = false,
  mailboxVersion = 0,
  homeworkExpiryDays = 7,
  // rowViews must contain display-only fields plus callback closures. In
  // particular, callers must not pass the underlying share record or URL.
  rowViews = [],
  visibleRowViews,
  filter = 'all',
  refreshing = false,
  onClose = assignmentCenterNoop,
  onActivityChange = assignmentCenterNoop,
  onSurveyItemChange = assignmentCenterNoop,
  onSurveyItemRemove = assignmentCenterNoop,
  onSurveyItemAdd = assignmentCenterNoop,
  onPollAskChange = assignmentCenterNoop,
  onSuggestPollTimes = assignmentCenterNoop,
  onCreateLink = assignmentCenterNoop,
  onFilterChange = assignmentCenterNoop,
  onRefresh = assignmentCenterNoop,
  onExportCsv = assignmentCenterNoop,
  onOpenSubmissionInbox = null,
  ttsDisabled = false,
}) {
  const dialogRef = React.useRef(null);
  const backdropPressRef = React.useRef(false);
  const useSafeState = initial => (typeof React.useState === 'function'
    ? React.useState(initial)
    : [typeof initial === 'function' ? initial() : initial, assignmentCenterNoop]);
  const [confirmRemoveKey, setConfirmRemoveKey] = useSafeState('');
  const [confirmRevokeKey, setConfirmRevokeKey] = useSafeState('');
  const [copiedRowKey, setCopiedRowKey] = useSafeState('');
  const [rowQuery, setRowQuery] = useSafeState('');
  const [readingTheme, setReadingTheme] = useSafeState(() => {
    try {
      return (typeof window !== 'undefined' && window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')
        ? ((window.__alloReadingSettings.get() || {}).readingTheme || 'default')
        : 'default';
    } catch (_) { return 'default'; }
  });
  const [rsReady, setRsReady] = useSafeState(() => {
    try {
      return typeof window !== 'undefined' && (
        (typeof window.__alloOpenReadingSettings === 'function' && !!(window.__alloReadingSettings && typeof window.__alloReadingSettings.get === 'function')) ||
        !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())
      );
    } catch (_) { return false; }
  });
  const [isSpeaking, setIsSpeaking] = useSafeState(false);
  const speakingRef = React.useRef(false);
  const mountedRef = React.useRef(true);
  const copyTimerRef = React.useRef(null);
  const removeFocusTimerRef = React.useRef(null);
  const isAcGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    if (typeof window.__alloIsGlobalMuted === 'function') { try { if (window.__alloIsGlobalMuted()) return true; } catch (_) {} }
    return !!(window.__alloMuted || window._alloGlobalMute || window._alloGlobalMuted);
  };
  const isAcTtsDisabled = () => {
    if (ttsDisabled) return true;
    if (typeof window === 'undefined') return false;
    if (typeof window.__alloIsTtsDisabled === 'function') { try { if (window.__alloIsTtsDisabled()) return true; } catch (_) {} }
    try {
      if (typeof window.__alloReadAloudProfileRevision === 'string') {
        const rev = JSON.parse(window.__alloReadAloudProfileRevision, function(k,v){return(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v;});
        if (Array.isArray(rev) && String(rev[0] || '').trim().toLowerCase() === 'off') return true;
      }
    } catch (_) {}
    return false;
  };
  const stopAcSpeech = () => {
    speakingRef.current = false;
    if (mountedRef.current) setIsSpeaking(false);
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
  };
  React.useEffect(() => {
    mountedRef.current = true;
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
    const onMute = () => { if (isAcGlobalMuted()) stopAcSpeech(); };
    const onSpeechState = ev => {
      if (ev && ev.detail && ev.detail.speaking === false && speakingRef.current) {
        speakingRef.current = false;
        if (mountedRef.current) setIsSpeaking(false);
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
      mountedRef.current = false;
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('alloflow:reading-settings-changed', syncRs);
        window.removeEventListener('alloflow:module-registry-changed', syncRs);
        window.removeEventListener('alloflow-mute-changed', onMute);
        window.removeEventListener('allo-speech-state', onSpeechState);
      }
      if (speakingRef.current) stopAcSpeech();
    };
  }, []);
  React.useEffect(() => {
    if (!isOpen) {
      setConfirmRemoveKey('');
      setConfirmRevokeKey('');
      setCopiedRowKey('');
      setRowQuery('');
      if (speakingRef.current) stopAcSpeech();
    }
    return () => {
      if (copyTimerRef.current) { clearTimeout(copyTimerRef.current); copyTimerRef.current = null; }
      if (removeFocusTimerRef.current) { clearTimeout(removeFocusTimerRef.current); removeFocusTimerRef.current = null; }
    };
  }, [isOpen]);
  const handleDialogEscape = () => {
    if (confirmRevokeKey) { setConfirmRevokeKey(''); return; }
    if (confirmRemoveKey) { setConfirmRemoveKey(''); return; }
    if (rowQuery) { setRowQuery(''); return; }
    stopAcSpeech();
    onClose();
  };
  const handleAcArrowGroupKeyDown = (e, itemSelector) => {
    if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
    if (e.target && (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const container = e.currentTarget;
    const items = Array.from(container.querySelectorAll(itemSelector || 'button:not([disabled])')).filter(el => !el.disabled && !el.closest('[hidden], [inert], [aria-hidden="true"]'));
    if (items.length < 2) return;
    const idx = items.indexOf(e.target?.closest?.(itemSelector || 'button'));
    if (idx < 0) return;
    let isRtl = false;
    try {
      isRtl = (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(container).direction === 'rtl')
        || (typeof document !== 'undefined' && (document.documentElement?.dir === 'rtl' || document.body?.dir === 'rtl'));
    } catch (_) {}
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
    let nextIdx = idx;
    if (e.key === nextKey) nextIdx = (idx + 1) % items.length;
    else if (e.key === prevKey) nextIdx = (idx - 1 + items.length) % items.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = items.length - 1;
    else return;
    e.preventDefault();
    try { items[nextIdx].focus(); } catch (_) {}
  };
  useFocusTrap(dialogRef, isOpen, handleDialogEscape);

  if (!isOpen) return null;

  const bionicOn = (typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function') ? window.__alloUseBionic() : false;
  const bt = str => (bionicOn && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' && typeof str === 'string') ? window.__alloBionicReact(str) : str;
  const openAcReadingSettings = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function') { window.__alloOpenReadingSettings(); return; }
      if (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === 'function') window.AlloModules.UIFontLibrary.openReadingSettings();
    } catch (_) {}
  };
  const canOpenAcReadingSettings = rsReady || (typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())));
  const XIcon = (typeof window !== 'undefined' && ((window.AlloIcons && window.AlloIcons.X) || window.X)) || (() => null);
  const safeRows = Array.isArray(rowViews) ? rowViews : [];
  const safeVisibleRows = Array.isArray(visibleRowViews) ? visibleRowViews : safeRows;
  const safeSurveyItems = Array.isArray(surveyItems) ? surveyItems : [];
  const showRowSearch = safeVisibleRows.length >= 4 || Boolean(rowQuery);
  const normalizedRowQuery = rowQuery.trim().toLocaleLowerCase();
  const displayedRows = normalizedRowQuery
    ? safeVisibleRows.filter(row => {
        const titleText = String((row && row.title) || '').toLocaleLowerCase();
        const typeText = String((row && row.activityType) || '').toLocaleLowerCase();
        const lifeText = String((row && (row.lifecycleLabel || row.lifecycle)) || '').toLocaleLowerCase();
        return titleText.includes(normalizedRowQuery) || typeText.includes(normalizedRowQuery) || lifeText.includes(normalizedRowQuery);
      })
    : safeVisibleRows;
  const focusBtn = 'transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2';
  const activeCount = safeRows.filter(row => row && row.lifecycle === 'active').length;
  const awaitingCount = safeRows.reduce((sum, row) => sum + Math.max(0, Number(row && row.pendingCount) || 0), 0);
  const responseCount = safeRows.reduce((sum, row) => sum + Math.max(0, Number(row && row.participantCount) || 0), 0);
  const closedCount = safeRows.filter(row => row && row.lifecycle !== 'active').length;
  const pollOptionCount = String(activityOptionsText || '')
    .split(/\r?\n/)
    .filter(line => line.trim()).length;
  const hasPollOptionLines = pollOptionCount > 0;
  const surveyHasNamedQuestion = safeSurveyItems.some(item => String((item && item.text) || '').trim());
  const surveyInvalidChoice = safeSurveyItems.some(item => item && String(item.text || '').trim() && item.type === 'choice' && !String(item.optionsText || '').split(/\r?\n/).some(line => line.trim()));
  const surveyInvalidRange = safeSurveyItems.some(item => {
    if (!item || !String(item.text || '').trim() || item.type !== 'numeric') return false;
    const hasMin = item.min !== '' && item.min !== null && item.min !== undefined;
    const hasMax = item.max !== '' && item.max !== null && item.max !== undefined;
    return hasMin && hasMax && Number(item.min) > Number(item.max);
  });
  const createDisabled = (activityType === 'survey' && (
    !surveyHasNamedQuestion
    || surveyInvalidChoice
    || surveyInvalidRange
    || !activityIdentityMode
    || !surveyHostingAvailable
  )) || ((activityType === 'availability' || activityType === 'signup') && (
    !hasPollOptionLines
    || !activityIdentityMode
  ));
  const tx = (key, fallback, params) => assignmentCenterText(t, key, fallback, params);
  const toggleAcSpeech = () => {
    if (speakingRef.current) { stopAcSpeech(); return; }
    if (isAcGlobalMuted() || isAcTtsDisabled()) return;
    // Strictly static FERPA-safe guidance: never speaks prompts, survey questions, search terms, or row titles/counts.
    const text = [
      tx('assignment_center.listen_title', 'Share and Collect.') + ' ',
      tx('assignment_center.listen_guide', 'Choose a shared class activity, set privacy options, create a link or QR code, and manage active or closed shares on this teacher device. No prompts, survey questions, or share titles are read aloud.'),
    ].join('');
    speakingRef.current = true;
    setIsSpeaking(true);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        const p = window.AlloSpeechPlayer.speak(text, {
          onEnd: () => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); },
          onError: () => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); },
        });
        if (p && typeof p.then === 'function') p.then(() => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); }).catch(() => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); });
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const u = new window.SpeechSynthesisUtterance(text);
        u.lang = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en';
        if (typeof window.__alloVoiceVolume === 'number' && isFinite(window.__alloVoiceVolume)) {
          u.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
        }
        if (typeof window.__alloPlaybackRate === 'number' && isFinite(window.__alloPlaybackRate) && window.__alloPlaybackRate > 0) {
          u.rate = Math.max(0.5, Math.min(2, window.__alloPlaybackRate));
        }
        u.onend = () => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); };
        u.onerror = () => { speakingRef.current = false; if (mountedRef.current) setIsSpeaking(false); };
        window.speechSynthesis.speak(u);
        return;
      }
    } catch (_) {}
    speakingRef.current = false;
    if (mountedRef.current) setIsSpeaking(false);
  };

  const handleActivityTypeChange = event => {
    const nextType = event.target.value;
    const prompts = {
      word_cloud: tx('share_collect.prompt_word_cloud', 'What word or short phrase best captures your thinking?'),
      rating: tx('share_collect.prompt_rating', 'How would you rate your understanding?'),
      availability: tx('share_collect.prompt_availability', 'Which of these times could you make?'),
      signup: tx('share_collect.prompt_signup', 'Choose a time that works for you'),
      survey: tx('share_collect.prompt_survey', 'How did this week go?'),
    };
    onActivityChange({
      enabled: Boolean(nextType),
      type: nextType || activityType,
      prompt: nextType && Object.prototype.hasOwnProperty.call(prompts, nextType) ? prompts[nextType] : activityPrompt,
    });
  };

  const handleSurveyItemRemove = surveyIndex => {
    onSurveyItemRemove(surveyIndex);
    if (removeFocusTimerRef.current) clearTimeout(removeFocusTimerRef.current);
    removeFocusTimerRef.current = setTimeout(() => {
      removeFocusTimerRef.current = null;
      const dialog = dialogRef.current;
      if (!dialog || !dialog.isConnected) return;
      const remainingQuestions = Array.from(dialog.querySelectorAll('[data-assignment-survey-question]'));
      const nextQuestion = remainingQuestions[Math.min(surveyIndex, remainingQuestions.length - 1)];
      const nextFocus = (nextQuestion && nextQuestion.querySelector('input[type="text"]'))
        || dialog.querySelector('[data-assignment-add-question]')
        || dialog;
      try { nextFocus.focus(); } catch (_) {}
    }, 0);
  };

  return (
    <div
      data-assignment-center="true"
      className="fixed inset-0 z-[260] flex items-center justify-center bg-slate-950/80 p-4 no-print"
      role="presentation"
      onPointerDown={event => { if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return; backdropPressRef.current = event.target === event.currentTarget; }}
      onClick={event => {
        if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
        if (event.target !== event.currentTarget) return;
        const beganOnBackdrop = backdropPressRef.current;
        backdropPressRef.current = false;
        if (beganOnBackdrop) { stopAcSpeech(); onClose(); }
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="assignment-control-center-title"
        aria-describedby="assignment-control-center-description"
        data-help-key="assignment_center_panel"
        data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined}
        className="allo-docsuite relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
        onClick={event => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 id="assignment-control-center-title" className="text-xl font-black text-slate-900">
              {tx('share_collect.title', 'Share & Collect')}
            </h2>
            <p id="assignment-control-center-description" className="mt-1 text-xs text-slate-600">
              {bt(tx('share_collect.subtitle', 'Set up a poll, sign-up sheet or class activity, share it by link or QR, and watch the responses arrive. Everything here is saved on this teacher device.'))}
            </p>
          </div>
          <div
            data-assignment-header-actions="true"
            onKeyDown={e => handleAcArrowGroupKeyDown(e, 'button:not([disabled])')}
            className="flex items-center gap-1.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => { stopAcSpeech(); onClose(); }}
              className={`order-last min-w-11 min-h-11 inline-flex items-center justify-center rounded-full p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 ${focusBtn}`}
              aria-label={tx('share_collect.close_aria', 'Close Share & Collect')}
            >
              <XIcon size={20} aria-hidden="true" />
            </button>
            {canOpenAcReadingSettings && (
              <button
                type="button"
                data-assignment-reading-settings="true"
                data-help-key="assignment_center_reading_settings"
                aria-haspopup="dialog"
                onClick={openAcReadingSettings}
                aria-label={tx('reading_settings.title', 'Reading settings')}
                title={tx('reading_settings.title', 'Reading settings')}
                className={`min-w-11 min-h-11 px-2.5 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 ${focusBtn}`}
              ><span aria-hidden="true">{tx('reading_settings.abbr', 'Aa')}</span></button>
            )}
            <button
              type="button"
              data-assignment-listen="true"
              data-help-key="assignment_center_listen"
              aria-pressed={isSpeaking}
              onClick={toggleAcSpeech}
              className={`min-h-11 px-3 inline-flex items-center justify-center rounded-lg border text-xs font-bold ${isSpeaking ? 'border-indigo-700 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'} ${focusBtn}`}
            >{isSpeaking ? tx('common.stop', 'Stop') : tx('common.listen', 'Listen')}</button>
          </div>
        </div>

        <section className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-4" aria-labelledby="activity-setup-title" data-help-key="assignment_center_activity_setup">
            <h3 id="activity-setup-title" className="text-sm font-black text-slate-900">
              {tx('share_collect.setup_title', 'Add a shared activity')}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {tx('share_collect.setup_sub', 'Attached to the next assignment link or QR code you create. People answer without an account.')}
            </p>

            <label className="mt-3 block text-xs font-black text-slate-700">
              {tx('share_collect.activity_label', 'Activity')}
              <select
                data-help-key="assignment_center_activity_type"
                value={activityEnabled ? activityType : ''}
                onChange={handleActivityTypeChange}
                className="mt-1 min-h-11 w-full rounded-md border border-sky-300 bg-white px-2 py-2 text-sm font-semibold text-slate-800"
              >
                <option value="">{tx('share_collect.type_none', 'None')}</option>
                <option value="word_cloud">{tx('share_collect.type_word_cloud', 'Word Cloud')}</option>
                <option value="rating">{tx('share_collect.type_rating', 'Rating scale (not scored)')}</option>
                <option value="availability">{tx('share_collect.type_availability', 'Availability poll (find a time)')}</option>
                <option value="signup">{tx('share_collect.type_signup', 'Sign-up sheet (claim a slot)')}</option>
                <option value="survey">{tx('share_collect.type_survey', 'Survey (multiple questions)')}</option>
              </select>
            </label>

            {activityEnabled && (
              <>
                <label className="mt-3 block text-xs font-black text-slate-700">
                  <span className="flex items-center justify-between gap-2">
                    <span>{tx('share_collect.prompt_label', 'What people see')}</span>
                    <span className="font-semibold text-slate-600">{String(activityPrompt || '').length}/240</span>
                  </span>
                  <input
                    type="text"
                    value={String(activityPrompt || '')}
                    onChange={event => onActivityChange({ prompt: event.target.value.slice(0, 240) })}
                    className="mt-1 min-h-11 w-full rounded-md border border-sky-300 bg-white px-2 py-2 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </label>

                {(activityType === 'availability' || activityType === 'signup') && (() => {
                  const acTextAiReady = typeof window !== 'undefined' && !window._alloQrBlocked && !window.__alloStudentAiDisabled && !window.__alloAiSecretsLocked && (
                    typeof window.__alloAiUsable === 'function'
                      ? !!window.__alloAiUsable('text')
                      : (typeof window.__alloAiSetupDoorway === 'function'
                        ? !(window.__alloAiSetupDoorway('text', t) && window.__alloAiSetupDoorway('text', t).disabled)
                        : true)
                  );
                  return (
                  <>
                    <div className={acTextAiReady ? 'mt-3 rounded-lg border border-sky-200 bg-white p-3' : 'mt-3'}>
                      <div hidden={!acTextAiReady}>
                      <label className="block text-xs font-black text-slate-700">
                        {tx('share_collect.window_label', 'Describe when it needs to happen (optional)')}
                        <input
                          type="text"
                          value={pollAsk}
                          onChange={event => onPollAskChange(event.target.value.slice(0, 160))}
                          placeholder={tx('share_collect.window_placeholder', '45 minutes next week, weekday afternoons')}
                          disabled={!acTextAiReady}
                          className="mt-1 min-h-11 w-full rounded-md border border-sky-300 px-2 py-2 text-sm font-semibold text-slate-800 placeholder:text-slate-600 disabled:bg-slate-50 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-600"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={onSuggestPollTimes}
                        disabled={!acTextAiReady || pollSuggestionBusy || !String(pollAsk || '').trim()}
                        title={!acTextAiReady ? tx('share_collect.suggest_ai_off', 'AI setup is required to auto-suggest times. Type your own options below.') : undefined}
                        className={`mt-2 min-h-11 rounded-md bg-sky-700 px-3 py-2 text-xs font-black text-white hover:bg-sky-800 disabled:opacity-50 disabled:cursor-not-allowed ${focusBtn}`}
                      >
                        {pollSuggestionBusy ? tx('share_collect.thinking', 'Thinking...') : tx('share_collect.suggest_options', 'Suggest options')}
                      </button>
                      </div>
                      <p className={acTextAiReady ? 'mt-1 text-xs leading-relaxed text-slate-600' : 'text-xs leading-relaxed text-slate-600'}>
                        {acTextAiReady
                          ? tx('share_collect.suggest_note', 'Suggestions land in the box below for you to edit. Nothing is shared until you create the link.')
                          : tx('share_collect.suggest_ai_off', 'AI is currently off — type your options directly in the box below.')}
                      </p>
                    </div>
                  </>
                  );
                })()}
                {(activityType === 'availability' || activityType === 'signup') && (
                  <>
                    <label className="mt-3 block text-xs font-black text-slate-700">
                      <span className="flex items-center justify-between gap-2">
                        <span>{tx('share_collect.options_label', 'Options, one per line')}</span>
                        <span className="font-semibold text-slate-600">{pollOptionCount} {pollOptionCount === 1 ? 'option' : 'options'}</span>
                      </span>
                      <textarea
                        value={String(activityOptionsText || '')}
                        onChange={event => onActivityChange({ optionsText: event.target.value })}
                        rows={6}
                        placeholder={tx('share_collect.options_placeholder', 'Tue Mar 4, 3:15pm\nWed Mar 5, 3:15pm\nThu Mar 6, 3:15pm')}
                        className="mt-1 w-full rounded-md border border-sky-300 bg-white px-2 py-2 text-sm font-semibold text-slate-800 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-600"
                      />
                    </label>
                    {!hasPollOptionLines && (
                      <p role="status" aria-live="polite" className="mt-1 text-xs font-bold text-amber-700">
                        {tx('share_collect.options_required_note', 'Enter at least one option line before creating the link.')}
                      </p>
                    )}
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {tx('share_collect.options_note', 'Write times however you say them. AlloFlow does not convert time zones, so put the zone in the label if people are in more than one.')}
                      {activityType === 'signup' && tx('share_collect.signup_multiplier_note', ' Add "x 2" at the end of a line to give that slot two places.')}
                    </p>
                    <label className="mt-3 block text-xs font-black text-slate-700">
                      {tx('share_collect.identity_voting_label', 'Who is voting')}
                      <select
                        data-help-key="assignment_center_identity_mode"
                        value={String(activityIdentityMode || '')}
                        onChange={event => onActivityChange({ identityMode: event.target.value })}
                        className="mt-1 min-h-11 w-full rounded-md border border-sky-300 bg-white px-2 py-2 text-sm font-semibold text-slate-800"
                      >
                        <option value="">{tx('share_collect.identity_choose', 'Choose before sharing...')}</option>
                        <option value="real_name">{tx('share_collect.identity_real', 'Real names (staff, families)')}</option>
                        <option value="codename">{tx('share_collect.identity_codename', 'Codenames (students)')}</option>
                        <option value="anonymous">{tx('share_collect.identity_anonymous_counts', 'Anonymous (counts only)')}</option>
                      </select>
                    </label>
                    {!activityIdentityMode && (
                      <p role="status" aria-live="polite" className="mt-1 text-xs font-bold text-amber-700">
                        {tx('share_collect.identity_required_vote', 'Pick who is voting before you share this.')}
                      </p>
                    )}
                    {activityType === 'signup' ? (
                      <label className="mt-3 block text-xs font-black text-slate-700">
                        {tx('share_collect.slots_per_person', 'Slots one person may take')}
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={Number(activityMaxPerPerson) || 1}
                          onChange={event => onActivityChange({ maxPerPerson: Math.max(1, Math.min(10, parseInt(event.target.value, 10) || 1)) })}
                          className="mt-1 w-32 rounded-md border border-sky-300 bg-white px-2 py-2 text-sm font-semibold text-slate-800"
                        />
                      </label>
                    ) : (
                      <>
                        <label className="mt-3 flex items-center gap-2 text-xs font-bold text-slate-700">
                          <input
                            type="checkbox"
                            checked={activityAllowMaybe !== false}
                            onChange={event => onActivityChange({ allowMaybe: event.target.checked })}
                          />
                          {tx('share_collect.allow_maybe', 'Allow "maybe" as well as yes and no')}
                        </label>
                        <label className="mt-1 flex items-center gap-2 text-xs font-bold text-slate-700">
                          <input
                            type="checkbox"
                            checked={activityMultiSelect !== false}
                            onChange={event => onActivityChange({ multiSelect: event.target.checked })}
                          />
                          {tx('share_collect.multi_select', 'People can pick more than one')}
                        </label>
                      </>
                    )}
                  </>
                )}

                {activityType === 'survey' && (
                  <>
                    <div className="mt-3 space-y-2" data-help-key="assignment_center_survey_builder">
                      {safeSurveyItems.map((rawSurveyItem, surveyIndex) => {
                        const surveyItem = rawSurveyItem && typeof rawSurveyItem === 'object' ? rawSurveyItem : {};
                        return (
                        <div key={surveyItem.viewKey || surveyIndex} data-assignment-survey-question="true" className="min-w-0 rounded-lg border border-sky-200 bg-white p-2">
                          <div className="flex items-start gap-2">
                            <input
                              type="text"
                              aria-label={tx('share_collect.q_aria', 'Question ' + (surveyIndex + 1), { n: surveyIndex + 1 })}
                              value={String(surveyItem.text || '')}
                              onChange={event => onSurveyItemChange(surveyIndex, { text: event.target.value.slice(0, 240) })}
                              placeholder={tx('share_collect.q_aria', 'Question ' + (surveyIndex + 1), { n: surveyIndex + 1 })}
                              className="min-w-0 flex-1 rounded-md border border-sky-300 px-2 py-1.5 text-xs font-semibold text-slate-800"
                            />
                            <button
                              type="button"
                              aria-label={tx('share_collect.q_remove_aria', 'Remove question ' + (surveyIndex + 1), { n: surveyIndex + 1 })}
                              onClick={() => handleSurveyItemRemove(surveyIndex)}
                              className={`shrink-0 min-h-11 min-w-11 inline-flex items-center justify-center rounded-md border border-rose-200 px-2 py-1 text-xs font-black text-rose-700 hover:bg-rose-50 ${focusBtn}`}
                            >
                              <span aria-hidden="true">✖</span>
                            </button>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <select
                              aria-label={tx('share_collect.q_type_aria', 'Answer type for question ' + (surveyIndex + 1), { n: surveyIndex + 1 })}
                              value={surveyItem.type || 'likert'}
                              onChange={event => onSurveyItemChange(surveyIndex, { type: event.target.value })}
                              className="min-w-0 max-w-full rounded-md border border-sky-300 px-2 py-1.5 text-xs font-semibold text-slate-800"
                            >
                              <option value="likert">{tx('share_collect.q_type_likert', 'Scale (agree to disagree)')}</option>
                              <option value="choice">{tx('share_collect.q_type_choice', 'Multiple choice')}</option>
                              <option value="freetext">{tx('share_collect.q_type_freetext', 'Short answer')}</option>
                              <option value="numeric">{tx('share_collect.q_type_numeric', 'Number')}</option>
                            </select>
                            {(surveyItem.type || 'likert') === 'likert' && (
                              <select
                                aria-label={tx('share_collect.q_steps_aria', 'Scale steps for question ' + (surveyIndex + 1), { n: surveyIndex + 1 })}
                                value={Number(surveyItem.steps) || 5}
                                onChange={event => onSurveyItemChange(surveyIndex, { steps: parseInt(event.target.value, 10) })}
                                className="min-w-0 max-w-full rounded-md border border-sky-300 px-2 py-1.5 text-xs font-semibold text-slate-800"
                              >
                                {[3, 4, 5, 7].map(stepCount => (
                                  <option key={stepCount} value={stepCount}>
                                    {tx('share_collect.q_steps_n', stepCount + '-point', { n: stepCount })}
                                  </option>
                                ))}
                              </select>
                            )}
                            <label className="flex items-center gap-1 text-xs font-bold text-slate-700">
                              <input
                                type="checkbox"
                                checked={surveyItem.required === true}
                                onChange={event => onSurveyItemChange(surveyIndex, { required: event.target.checked })}
                              />
                              {tx('share_collect.q_required', 'Required')}
                            </label>
                          </div>
                          {(surveyItem.type || 'likert') === 'likert' && (
                            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <input
                                type="text"
                                aria-label={tx('share_collect.scale_low_aria', 'Label for the low end')}
                                value={surveyItem.lowLabel ?? tx('share_collect.scale_low_default', 'Strongly disagree')}
                                onChange={event => onSurveyItemChange(surveyIndex, { lowLabel: event.target.value.slice(0, 60) })}
                                className="rounded-md border border-sky-200 px-2 py-1 text-xs text-slate-700"
                              />
                              <input
                                type="text"
                                aria-label={tx('share_collect.scale_high_aria', 'Label for the high end')}
                                value={surveyItem.highLabel ?? tx('share_collect.scale_high_default', 'Strongly agree')}
                                onChange={event => onSurveyItemChange(surveyIndex, { highLabel: event.target.value.slice(0, 60) })}
                                className="rounded-md border border-sky-200 px-2 py-1 text-xs text-slate-700"
                              />
                            </div>
                          )}
                          {surveyItem.type === 'choice' && (
                            <textarea
                              aria-label={tx('share_collect.q_choices_aria', 'Choices for question ' + (surveyIndex + 1) + ', one per line', { n: surveyIndex + 1 })}
                              value={String(surveyItem.optionsText || '')}
                              onChange={event => onSurveyItemChange(surveyIndex, { optionsText: event.target.value })}
                              rows={3}
                              placeholder={tx('share_collect.signup_slots_placeholder', 'Read-aloud\nGlossary\nPictures')}
                              className="mt-2 w-full rounded-md border border-sky-200 px-2 py-1 text-xs text-slate-700"
                            />
                          )}
                          {surveyItem.type === 'numeric' && (
                            <div className="mt-2 grid grid-cols-1 gap-2 text-xs font-bold text-slate-700 sm:grid-cols-2">
                              <label className="block">
                                {tx('share_collect.q_min', 'Min')}
                                <input
                                  type="number"
                                  value={surveyItem.min ?? ''}
                                  onChange={event => onSurveyItemChange(surveyIndex, { min: event.target.value })}
                                  className="mt-1 w-full rounded-md border border-sky-200 px-2 py-1"
                                />
                              </label>
                              <label className="block">
                                {tx('share_collect.q_max', 'Max')}
                                <input
                                  type="number"
                                  value={surveyItem.max ?? ''}
                                  onChange={event => onSurveyItemChange(surveyIndex, { max: event.target.value })}
                                  className="mt-1 w-full rounded-md border border-sky-200 px-2 py-1"
                                />
                              </label>
                            </div>
                          )}
                        </div>
                        );
                      })}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      {safeSurveyItems.length < 12 && (
                        <button
                          type="button"
                          data-assignment-add-question="true"
                          onClick={() => onSurveyItemAdd({ type: 'likert', text: '', steps: 5, required: false })}
                          className={`min-h-11 rounded-md border border-sky-300 bg-white px-3 py-2 text-xs font-black text-sky-800 hover:bg-sky-50 ${focusBtn}`}
                        >
                          {tx('share_collect.add_question', '+ Add question')}
                        </button>
                      )}
                      <span className="text-xs font-semibold text-slate-600">{tx('share_collect.survey_question_count', '{count}/12 questions', { count: safeSurveyItems.length })}</span>
                    </div>
                    {!surveyHasNamedQuestion && (
                      <p role="status" aria-live="polite" className="mt-2 text-xs font-bold text-amber-800">
                        {tx('share_collect.survey_question_required', 'Add at least one survey question with text before creating a link.')}
                      </p>
                    )}
                    {surveyInvalidChoice && (
                      <p role="alert" className="mt-1 text-xs font-bold text-rose-800">
                        {tx('share_collect.survey_choice_required', 'Each multiple-choice question needs at least one option line.')}
                      </p>
                    )}
                    {surveyInvalidRange && (
                      <p role="alert" className="mt-1 text-xs font-bold text-rose-800">
                        {tx('share_collect.survey_range_invalid', 'Numeric questions must have a Min less than or equal to Max.')}
                      </p>
                    )}
                    <details
                      data-assignment-survey-optional="true"
                      open={Boolean(String(surveyInfo || '').trim()) || undefined}
                      className="mt-3 rounded-lg border border-sky-200 bg-white/80 px-3 py-1.5"
                    >
                      <summary className="min-h-11 flex items-center justify-between gap-2 cursor-pointer text-xs font-black text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded">
                        <span>{tx('share_collect.about_survey_label', 'About this survey (optional, shown to respondents)')}</span>
                        <span className="font-semibold text-slate-600">{String(surveyInfo || '').length}/600</span>
                      </summary>
                      <label className="mt-1 mb-2 block text-xs font-semibold text-slate-700">
                        <span className="sr-only">{tx('share_collect.about_survey_label', 'About this survey (optional, shown to respondents)')}</span>
                        <textarea
                          value={String(surveyInfo || '')}
                          onChange={event => onActivityChange({ surveyInfo: event.target.value.slice(0, 600) })}
                          rows={3}
                          maxLength={600}
                          placeholder={tx('share_collect.intro_placeholder', 'Who is asking, what the answers are for, and that taking part is voluntary.')}
                          className="mt-1 w-full rounded-md border border-sky-300 bg-white px-2 py-2 text-xs text-slate-800 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-600"
                        />
                      </label>
                    </details>
                    <label className="mt-3 block text-xs font-black text-slate-700">
                      {tx('share_collect.identity_answer_label', 'Who is answering')}
                      <select
                        data-help-key="assignment_center_identity_mode"
                        value={String(activityIdentityMode || '')}
                        onChange={event => onActivityChange({ identityMode: event.target.value })}
                        className="mt-1 min-h-11 w-full rounded-md border border-sky-300 bg-white px-2 py-2 text-sm font-semibold text-slate-800"
                      >
                        <option value="">{tx('share_collect.identity_choose', 'Choose before sharing...')}</option>
                        <option value="real_name">{tx('share_collect.identity_real', 'Real names (staff, families)')}</option>
                        <option value="codename">{tx('share_collect.identity_codename', 'Codenames (students)')}</option>
                        <option value="anonymous">{tx('share_collect.identity_anonymous_agg', 'Anonymous (aggregates only)')}</option>
                      </select>
                    </label>
                    {!activityIdentityMode && (
                      <p role="status" aria-live="polite" className="mt-1 text-xs font-bold text-amber-700">
                        {tx('share_collect.identity_required_answer', 'Pick who is answering before you share this.')}
                      </p>
                    )}
                    {showSurveyPairingGuidance && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {tx('share_collect.pairing_intro', 'For pre/mid/post comparisons:')}{' '}
                        <b>{tx('share_collect.identity_real_short', 'real names')}</b>{' '}
                        {tx('share_collect.pairing_real', 'pair the same person across check-ins;')}{' '}
                        <b>{tx('share_collect.identity_codename_short', 'codenames')}</b>{' '}
                        {tx('share_collect.pairing_codename', 'pair only when they answer from the same device;')}{' '}
                        <b>{tx('share_collect.identity_anon_short', 'anonymous')}</b>{' '}
                        {tx('share_collect.pairing_anon', 'never pairs, so you get group totals only.')}
                      </p>
                    )}
                    {!surveyHostingAvailable && (
                      <p role="status" aria-live="polite" className="mt-2 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs font-bold text-amber-900">
                        {tx('share_collect.mailbox_v13_note', 'Your Class Mailbox script needs v13 before it can host surveys. Update, redeploy, then reconnect.', { v: Math.max(0, Math.trunc(Number(mailboxVersion) || 0)) })}
                      </p>
                    )}
                  </>
                )}

                <button
                  type="button"
                  data-help-key="assignment_center_create_link"
                  onClick={onCreateLink}
                  disabled={createDisabled}
                  className={`mt-4 min-h-11 w-full rounded-lg bg-sky-700 px-3 py-2 text-sm font-black text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50 ${focusBtn}`}
                >
                  {tx('share_collect.create_link', 'Create the link and QR code')}
                </button>
              </>
            )}
        </section>

        <div role="status" aria-live="polite" aria-atomic="true" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label={tx('share_collect.status_summary_aria', 'Assignment status summary')}>
          <div className="rounded-xl bg-emerald-50 p-3 text-center">
            <div className="text-lg font-black text-emerald-900">{activeCount}</div>
            <div className="text-xs font-black uppercase text-emerald-700">{tx('share_collect.stat_active', 'Active')}</div>
          </div>
          <div className="rounded-xl bg-amber-50 p-3 text-center">
            <div className="text-lg font-black text-amber-900">{awaitingCount}</div>
            <div className="text-xs font-black uppercase text-amber-700">{tx('share_collect.stat_awaiting', 'Awaiting review')}</div>
          </div>
          <div className="rounded-xl bg-sky-50 p-3 text-center">
            <div className="text-lg font-black text-sky-900">{responseCount}</div>
            <div className="text-xs font-black uppercase text-sky-700">{tx('share_collect.stat_responses', 'Responses')}</div>
          </div>
          <div className="rounded-xl bg-slate-100 p-3 text-center">
            <div className="text-lg font-black text-slate-800">{closedCount}</div>
            <div className="text-xs font-black uppercase text-slate-600">{tx('share_collect.stat_closed', 'Closed')}</div>
          </div>
        </div>

        <div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2.5">
          <details data-assignment-privacy-details="true" className="mb-2 rounded-lg border border-indigo-200/70 bg-white/70 px-2.5 py-0.5">
            <summary className="min-h-11 flex items-center cursor-pointer text-xs font-bold text-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded">
              {tx('share_collect.private_link_label', 'Private assignment link')}
            </summary>
            <p className="pb-1.5 text-xs text-indigo-900">
              {tx('share_collect.privacy_note', 'Only aggregate counts and moderation totals are cached or exported; response text, links, private keys, and participant tokens stay out of reports.')}
            </p>
          </details>
          <div
            className="flex flex-wrap items-center gap-2"
            data-help-key="assignment_center_filter_toolbar"
            onKeyDown={e => handleAcArrowGroupKeyDown(e, 'button:not([disabled])')}
          >
            <label className="text-xs font-black uppercase text-indigo-900 inline-flex items-center">
              {tx('share_collect.show_label', 'Show')}
              <select
                value={filter}
                onChange={event => onFilterChange(event.target.value)}
                className="ms-2 min-h-11 rounded-lg border border-indigo-300 bg-white px-2.5 text-xs normal-case text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                <option value="all">{tx('share_collect.filter_all', 'All assignments')}</option>
                <option value="needs_review">{tx('share_collect.filter_needs_review', 'Needs review')}</option>
                <option value="active">{tx('share_collect.stat_active', 'Active')}</option>
                <option value="closed">{tx('share_collect.stat_closed', 'Closed')}</option>
                <option value="errors">{tx('share_collect.filter_errors', 'Status errors')}</option>
              </select>
            </label>
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              aria-busy={refreshing}
              className={`min-h-11 rounded-lg border border-indigo-300 bg-white px-3 text-xs font-black text-indigo-900 hover:bg-indigo-100 disabled:opacity-60 ${focusBtn}`}
            >
              {refreshing ? tx('share_collect.refreshing', 'Refreshing…') : tx('share_collect.refresh_status', 'Refresh status')}
            </button>
            <button
              type="button"
              onClick={onExportCsv}
              disabled={!safeRows.length}
              className={`min-h-11 rounded-lg border border-indigo-300 bg-white px-3 text-xs font-black text-indigo-900 hover:bg-indigo-100 disabled:opacity-60 ${focusBtn}`}
            >
              {tx('share_collect.export_csv', 'Export aggregate CSV')}
            </button>
            {typeof onOpenSubmissionInbox === 'function' && (
              <button
                type="button"
                data-assignment-open-inbox=""
                onClick={onOpenSubmissionInbox}
                className={`min-h-11 rounded-lg border border-emerald-300 bg-emerald-50 px-3 text-xs font-black text-emerald-900 hover:bg-emerald-100 ${focusBtn}`}
              >
                {tx('share_collect.open_submission_inbox', 'Open Submission Inbox')}
              </button>
            )}
          </div>
          {showRowSearch && (
            <div className="mt-2.5 flex items-center gap-2" role="search" aria-label={tx('share_collect.search_assignments_aria', 'Search assignments')}>
              <label htmlFor="assignment-center-search" className="sr-only">{tx('share_collect.search_assignments_aria', 'Search assignments')}</label>
              <input
                id="assignment-center-search"
                data-help-key="assignment_center_search"
                type="search"
                value={rowQuery}
                onChange={event => setRowQuery(event.target.value)}
                onKeyDown={event => {
                  if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                  if (event.key === 'Escape' && rowQuery) {
                    event.preventDefault();
                    event.stopPropagation();
                    if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === 'function') event.nativeEvent.stopPropagation();
                    setRowQuery('');
                  } else if (event.key === 'ArrowDown') {
                    const firstRowBtn = dialogRef.current?.querySelector('[data-assignment-rows-list="true"] button:not([disabled])');
                    if (firstRowBtn) {
                      event.preventDefault();
                      firstRowBtn.focus();
                    }
                  }
                }}
                placeholder={tx('share_collect.search_assignments_placeholder', 'Search assignments by title or type…')}
                className="min-h-11 flex-1 rounded-lg border border-indigo-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
              {rowQuery && (
                <button
                  type="button"
                  data-assignment-search-clear="true"
                  onClick={() => { setRowQuery(''); try { document.getElementById('assignment-center-search')?.focus(); } catch (_) {} }}
                  className={`min-h-11 shrink-0 rounded-lg border border-indigo-300 bg-white px-3 text-xs font-bold text-indigo-900 hover:bg-indigo-100 ${focusBtn}`}
                >
                  {tx('common.clear', 'Clear')}
                </button>
              )}
            </div>
          )}
          {normalizedRowQuery && (
            <p role="status" aria-live="polite" className="mt-1.5 text-xs font-semibold text-indigo-900">
              {tx('share_collect.showing_assignments_count', 'Showing {shown} of {total} assignments', { shown: displayedRows.length, total: safeVisibleRows.length })}
            </p>
          )}
        </div>
        {copiedRowKey && (
          <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
            {tx('share_collect.link_copied_announce', 'Assignment link copied to clipboard.')}
          </p>
        )}

        {showHostedMutationUpgradeNotice && (
          <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-900">
            {tx('share_collect.mailbox_v12_note', 'Class Mailbox v12 is required only for deadline changes and fresh copies. Existing assignments and status viewing still work.')}
          </p>
        )}

        <div data-assignment-rows-list="true" className="mt-4 space-y-3">
          {!safeRows.length && (
            <p role="status" aria-live="polite" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-600">
              {tx('share_collect.none_saved', 'No homework assignments are saved on this device yet.')}
            </p>
          )}
          {safeRows.length > 0 && !safeVisibleRows.length && (
            <p role="status" aria-live="polite" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-600">
              {tx('share_collect.none_match', 'No assignments match this filter.')}
            </p>
          )}
          {safeVisibleRows.length > 0 && !displayedRows.length && (
            <div role="status" aria-live="polite" className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
              <p className="text-sm font-bold text-slate-700">{tx('share_collect.none_match_search', 'No assignments match your search.')}</p>
              <button
                type="button"
                data-assignment-search-reset="true"
                onClick={() => { setRowQuery(''); try { document.getElementById('assignment-center-search')?.focus(); } catch (_) {} }}
                className={`mt-2 min-h-11 rounded-lg bg-indigo-700 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800 ${focusBtn}`}
              >
                {tx('share_collect.reset_search', 'Reset search')}
              </button>
            </div>
          )}
          {displayedRows.map((row, index) => {
            const view = row || {};
            const rowKey = view.viewKey || ('row-' + index);
            const closed = view.lifecycle !== 'active';
            const actionBusy = Boolean(view.actionKind);
            const activityLabel = view.activityType === 'rating'
              ? tx('share_collect.activity_rating', 'Shared rating')
              : view.activityType === 'survey'
                ? tx('share_collect.activity_survey', 'Shared survey')
                : view.activityType === 'question_board'
                  ? tx('share_collect.activity_question_board', 'Driving questions board')
                  : view.activityType === 'availability'
                    ? tx('share_collect.activity_availability', 'Availability poll')
                    : view.activityType === 'signup'
                      ? tx('share_collect.activity_signup', 'Sign-up sheet')
                      : view.activityType === 'poll'
                        ? tx('share_collect.activity_poll', 'Shared poll')
                        : view.activityType === 'discussion'
                          ? tx('share_collect.activity_discussion', 'Shared discussion')
                          : view.activityType === 'exit-ticket'
                            ? tx('share_collect.activity_exit_ticket', 'Exit ticket')
                            : view.hasSharedActivity
                              ? tx('share_collect.activity_wordcloud', 'Shared Word Cloud')
                              : tx('share_collect.activity_resource', 'Resource assignment');
            const lifecycleLabel = view.lifecycle === 'active'
              ? tx('share_collect.stat_active', 'Active')
              : view.lifecycle === 'revoked'
                ? tx('share_collect.lifecycle_revoked', 'Revoked')
                : view.lifecycle === 'expired'
                  ? tx('share_collect.lifecycle_expired', 'Expired')
                  : String(view.lifecycleLabel || view.lifecycle || '');
            const expiryLabel = view.lifecycle === 'active'
              ? tx('share_collect.expires_on', 'Expires ' + (view.expiresLabel || tx('share_collect.expires_later', 'later')), { date: view.expiresLabel || tx('share_collect.expires_later', 'later') })
              : lifecycleLabel;
            const invoke = callback => { if (typeof callback === 'function') callback(); };

            return (
              <article key={rowKey} aria-labelledby={'assignment-center-row-title-' + index} data-assignment-lifecycle={view.lifecycle} className="rounded-xl border border-slate-200 p-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 id={'assignment-center-row-title-' + index} className="break-words text-sm font-black text-slate-900">
                      {view.title || tx('share_collect.default_title', 'AlloFlow homework')}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {Number(view.resourceCount) || 1}{' '}
                      {(Number(view.resourceCount) || 1) === 1 ? tx('share_collect.resource_one', 'resource') : tx('share_collect.resource_other', 'resources')}
                      {' · '}{activityLabel}{' · '}{expiryLabel}
                    </p>
                  </div>
                  <span className={'rounded-full px-2 py-1 text-xs font-black uppercase ' + (view.lifecycle === 'active' ? 'bg-emerald-100 text-emerald-800' : view.lifecycle === 'revoked' ? 'bg-slate-200 text-slate-800' : 'bg-rose-100 text-rose-800')}>
                    {lifecycleLabel}
                  </span>
                </div>

                {view.hasSharedActivity ? (
                  <div role={view.activityState === 'error' ? 'alert' : 'status'} aria-live="polite" aria-atomic="true" className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4" data-assignment-activity-status={view.activityState}>
                    {view.activityState === 'ready' ? (
                      <>
                        <div className="rounded-lg bg-sky-50 px-2 py-2 text-center"><div className="font-black text-sky-900">{Number(view.participantCount) || 0}</div><div className="text-xs text-sky-700">{tx('share_collect.stat_responses', 'Responses')}</div></div>
                        <div className="rounded-lg bg-amber-50 px-2 py-2 text-center"><div className="font-black text-amber-900">{Number(view.pendingCount) || 0}</div><div className="text-xs text-amber-700">{tx('share_collect.stat_held', 'Held')}</div></div>
                        <div className="rounded-lg bg-emerald-50 px-2 py-2 text-center"><div className="font-black text-emerald-900">{Number(view.approvedCount) || 0}</div><div className="text-xs text-emerald-700">{tx('share_collect.stat_approved', 'Approved')}</div></div>
                        <div className="rounded-lg bg-slate-50 px-2 py-2 text-center"><div className="font-black text-slate-800">{Number(view.hiddenCount) || 0}</div><div className="text-xs text-slate-600">{tx('share_collect.stat_hidden', 'Hidden')}</div></div>
                      </>
                    ) : (
                      <p className="col-span-full rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
                        {view.activityState === 'loading'
                          ? tx('share_collect.status_loading', 'Loading anonymous activity status…')
                          : view.activityState === 'error'
                            ? tx('share_collect.status_error', 'Status unavailable. Reconnect Class Mailbox and refresh.')
                            : closed
                              ? tx('share_collect.status_closed', 'Closed assignment; status is no longer refreshed.')
                              : tx('share_collect.status_refresh', 'Refresh to check activity status.')}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
                    {tx('share_collect.resource_only_note', 'Resource-only privacy mode: this link does not collect student progress or responses.')}
                  </p>
                )}

                {view.actionError && (
                  <p role="alert" className="mt-2 rounded-lg border border-rose-200 bg-rose-50 p-2 text-xs font-bold text-rose-800">
                    {view.actionError}
                  </p>
                )}
                <p className="mt-2 text-xs text-slate-600">
                  <span className="font-semibold text-slate-700">{view.linkLabel || tx('share_collect.private_link_label', 'Private assignment link')}</span>
                  {!closed ? ` · ${tx('share_collect.use_copy_active_link', 'Use Copy active link below to share the URL.')}` : ''}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3" data-help-key="assignment_center_row_actions">
                  <button
                    type="button"
                    disabled={closed || actionBusy || typeof view.onManage !== 'function'}
                    onClick={() => { invoke(view.onManage); onClose(); }}
                    className={`min-h-11 rounded-lg border border-violet-600 bg-violet-600 px-2 text-xs font-bold text-white hover:bg-violet-700 disabled:opacity-50 ${focusBtn}`}
                  >
                    {tx('share_collect.action_manage', 'Manage')}
                  </button>
                  <button
                    type="button"
                    disabled={closed || actionBusy || typeof view.onCopyLink !== 'function'}
                    onClick={() => {
                      invoke(view.onCopyLink);
                      setCopiedRowKey(rowKey);
                      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
                      copyTimerRef.current = setTimeout(() => setCopiedRowKey(''), 2200);
                    }}
                    className={`min-h-11 rounded-lg border px-2 text-xs font-bold disabled:opacity-50 ${focusBtn} ${copiedRowKey === rowKey ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}
                  >
                    {copiedRowKey === rowKey ? tx('share_collect.action_copied', 'Copied!') : tx('share_collect.action_copy_link', 'Copy active link')}
                  </button>
                  {view.canImportResearch && (
                    <button type="button" disabled={actionBusy || typeof view.onImportResearch !== 'function'} onClick={() => invoke(view.onImportResearch)} className={`min-h-11 rounded-lg border border-purple-300 bg-white px-3 text-xs font-bold text-purple-800 hover:bg-purple-50 disabled:opacity-50 ${focusBtn}`}>
                      {tx('share_collect.action_import_research', 'Import results to Research Suite')}
                    </button>
                  )}
                  {view.canExtend && (
                    <button type="button" disabled={actionBusy || !hostedMutationAvailable || typeof view.onExtend !== 'function'} onClick={() => invoke(view.onExtend)} className={`min-h-11 rounded-lg border border-sky-300 bg-sky-50 px-2 text-xs font-bold text-sky-900 hover:bg-sky-100 disabled:opacity-50 ${focusBtn}`}>
                      {view.actionKind === 'extending' ? tx('share_collect.action_extending', 'Extending…') : tx('share_collect.action_extend_days', 'Extend ' + homeworkExpiryDays + ' days', { days: homeworkExpiryDays })}
                    </button>
                  )}
                  {view.canDuplicate && (
                    <button type="button" disabled={actionBusy || !hostedMutationAvailable || typeof view.onDuplicate !== 'function'} onClick={() => invoke(view.onDuplicate)} className={`min-h-11 rounded-lg border border-emerald-300 bg-emerald-50 px-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100 disabled:opacity-50 ${focusBtn}`}>
                      {view.actionKind === 'duplicating' ? tx('share_collect.action_duplicating', 'Creating copy…') : tx('share_collect.action_create_copy', 'Create fresh copy')}
                    </button>
                  )}
                  {view.canRevoke && (confirmRevokeKey === rowKey ? (
                    <>
                      <button
                        type="button"
                        data-assignment-confirm-revoke="true"
                        disabled={actionBusy || typeof view.onRevoke !== 'function'}
                        onClick={() => {
                          setConfirmRevokeKey('');
                          invoke(view.onRevoke);
                        }}
                        className={`min-h-11 rounded-lg border border-rose-700 bg-rose-700 px-2 text-xs font-bold text-white hover:bg-rose-800 disabled:opacity-50 ${focusBtn}`}
                      >
                        {view.actionKind === 'revoking' ? tx('share_collect.action_revoking', 'Revoking…') : tx('share_collect.action_confirm_revoke', 'Confirm revoke')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRevokeKey('')}
                        className={`min-h-11 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold text-slate-700 hover:bg-slate-100 ${focusBtn}`}
                      >
                        {tx('common.cancel', 'Cancel')}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={actionBusy || typeof view.onRevoke !== 'function'}
                      onClick={() => setConfirmRevokeKey(rowKey)}
                      className={`min-h-11 rounded-lg border border-rose-300 bg-rose-50 px-2 text-xs font-bold text-rose-800 hover:bg-rose-100 disabled:opacity-50 ${focusBtn}`}
                    >
                      {view.actionKind === 'revoking' ? tx('share_collect.action_revoking', 'Revoking…') : tx('share_collect.action_revoke', 'Revoke now')}
                    </button>
                  ))}
                  {(() => {
                    const needsConfirm = !closed && confirmRemoveKey !== rowKey;
                    const confirming = !closed && confirmRemoveKey === rowKey;
                    return confirming ? (
                      <>
                        <button
                          type="button"
                          disabled={actionBusy || typeof view.onRemoveRecord !== 'function'}
                          onClick={() => {
                            setConfirmRemoveKey('');
                            invoke(view.onRemoveRecord);
                          }}
                          className={`min-h-11 rounded-lg border border-rose-700 bg-rose-700 px-2 text-xs font-bold text-white hover:bg-rose-800 disabled:opacity-50 ${focusBtn}`}
                        >
                          {tx('share_collect.action_confirm_remove_record', 'Confirm remove')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveKey('')}
                          className={`min-h-11 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold text-slate-700 hover:bg-slate-100 ${focusBtn}`}
                        >
                          {tx('common.cancel', 'Cancel')}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={actionBusy || typeof view.onRemoveRecord !== 'function'}
                        onClick={() => {
                          if (needsConfirm) {
                            setConfirmRemoveKey(rowKey);
                            return;
                          }
                          setConfirmRemoveKey('');
                          invoke(view.onRemoveRecord);
                        }}
                        className={`min-h-11 rounded-lg border border-slate-300 bg-white px-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 ${focusBtn}`}
                      >
                        {tx('share_collect.action_remove_record', 'Remove record')}
                      </button>
                    );
                  })()}
                </div>
                {view.showExpiredCopyNote && (
                  <p className="mt-2 text-xs text-slate-600">
                    {tx('share_collect.expired_copy_note', 'A fresh copy receives a new private link and empty student activity. Revoked assignments cannot be copied because their hosted data is deleted.')}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
