/**
 * AlloFlow End Session Preview
 *
 * Privacy-limited evidence review shown before a live session is ended. All
 * aggregation, delivery, persistence, and teardown operations remain owned by
 * the host and are injected as callbacks.
 */
const END_SESSION_PREVIEW_A11Y_CSS_ID = 'allo-end-session-preview-a11y-css';
function _ensureEndSessionPreviewA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById(END_SESSION_PREVIEW_A11Y_CSS_ID)) return;
  const style = document.createElement('style');
  style.id = END_SESSION_PREVIEW_A11Y_CSS_ID;
  style.textContent = [
    '[data-end-session-preview="true"] :where(button, a, summary, input, select, textarea, label) { touch-action: manipulation; }',
    '[data-end-session-preview="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid #4f46e5; outline-offset: 2px; }',
    '@media (forced-colors: active) {',
    '  [data-end-session-preview="true"] [role="dialog"] { border: 2px solid CanvasText !important; }',
    '  [data-end-session-preview="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 2px solid Highlight !important; outline-offset: 2px !important; }',
    '}',
    '@media (prefers-reduced-motion: reduce) {',
    '  [data-end-session-preview="true"], [data-end-session-preview="true"] * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }',
    '}',
    '@media print {',
    '  [data-end-session-preview="true"], div.fixed:has(> [data-end-session-preview="true"]) { display: none !important; }',
    '}',
    '@media screen {',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-end-session-preview="true"] [role="dialog"], [data-end-session-preview="true"] [role="dialog"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-end-session-preview="true"] :where(div,section,article,aside,header,footer,details,p,code,a,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]):not([class~="bg-amber-700"]) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-end-session-preview="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-end-session-preview="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]):not([class~="bg-amber-700"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-end-session-preview="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-violet-700"],[class~="bg-amber-700"]), :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-end-session-preview="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-violet-700"],[class~="bg-amber-700"]) * { color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-end-session-preview="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-end-session-preview="true"] [role="dialog"], [data-end-session-preview="true"] [role="dialog"][data-reading-theme="dark"] { background-color: #1e293b !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-end-session-preview="true"] :where(div,section,article,aside,header,footer,details,p,code,a,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]):not([class~="bg-amber-700"]) { background-color: #0f172a !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-end-session-preview="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-end-session-preview="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) { background-color: #4338ca !important; border-color: #818cf8 !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-end-session-preview="true"] [class~="bg-violet-700"] { background-color: #6d28d9 !important; border-color: #a78bfa !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-end-session-preview="true"] [class~="bg-amber-700"] { background-color: #b45309 !important; border-color: #fbbf24 !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-end-session-preview="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-violet-700"],[class~="bg-amber-700"]) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-end-session-preview="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]):not([class~="bg-amber-700"]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-end-session-preview="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]):not([class~="bg-amber-700"]) * { color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-end-session-preview="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-end-session-preview="true"] :is(input,textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-end-session-preview="true"] :focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-end-session-preview="true"] [role="dialog"], [data-end-session-preview="true"] [role="dialog"][data-reading-theme="highContrast"] { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-end-session-preview="true"] :where(div,section,article,aside,header,footer,details,p,code,a,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]):not([class~="bg-amber-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-end-session-preview="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-end-session-preview="true"] :where(h1,h2,h3,h4,legend,summary) { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-end-session-preview="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-violet-700"],[class~="bg-amber-700"]) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-end-session-preview="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-violet-700"],[class~="bg-amber-700"]) * { color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-end-session-preview="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]):not([class~="bg-amber-700"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-end-session-preview="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-violet-700"]):not([class~="bg-amber-700"]) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-end-session-preview="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-end-session-preview="true"] :is(input,textarea)::placeholder { color: #ffff00 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-end-session-preview="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(style);
}
_ensureEndSessionPreviewA11yCss();

function EndSessionPreview({
  preview,
  t,
  note = '',
  dialogRef,
  canSaveSummary,
  groupNamesById,
  copyToClipboard,
  getConnectedCount,
  onFollowUpResourceChange,
  onSendCohort,
  onNoteChange,
  onKeepOpen,
  onComplete,
}) {
  // The host supplies the translator for this render. Older shells expose only
  // the global lookup, so retain that fallback for mixed-version clients.
  const translate = typeof t === 'function' ? t : (typeof window !== 'undefined' && window.__alloT);
  const formatCount = value => {
    try { return Number(value).toLocaleString(document.documentElement.lang || 'en', { useGrouping: false }); }
    catch (_) { return String(value); }
  };
  const tx = (key, fallback, params) => {
    let text;
    try {
      if (typeof translate === 'function') text = translate(key);
    } catch (_) {}
    const tokens = value => (value.match(/\{\w+\}/g) || []).sort().join(' ');
    const template = typeof text === 'string' && text.trim() && text.trim() !== key &&
      tokens(text) === tokens(fallback) && !/[{}]/.test(text.replace(/\{\w+\}/g, '')) ? text : fallback;
    if (!params) return template;
    return template.replace(/\{(\w+)\}/g, (token, name) => {
      if (!Object.hasOwn(params, name)) return token;
      const value = params[name];
      return typeof value === 'number' ? formatCount(value) : String(value);
    });
  };
  const fallbackDialogRef = React.useRef(null);
  const effectiveDialogRef = dialogRef || fallbackDialogRef;
  const endPreviewStateRef = React.useRef({ preview, onKeepOpen });
  endPreviewStateRef.current = { preview, onKeepOpen };
  React.useEffect(() => {
    const dialog = effectiveDialogRef && effectiveDialogRef.current;
    if (!dialog || typeof document === 'undefined') return undefined;
    _ensureEndSessionPreviewA11yCss();
    let focusTimer = null;
    const prevFocus = document.activeElement;
    const trap = { root: dialog };
    const stack = typeof window !== 'undefined'
      ? (window.__alloFocusTrapStack = window.__alloFocusTrapStack || [])
      : null;
    if (stack) stack.push(trap);
    const isTopTrap = () => !stack || stack[stack.length - 1] === trap;
    const isolated = [];
    const seenSiblings = new Set();
    let cursor = dialog;
    while (cursor && cursor.parentElement) {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach(sibling => {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]'))) return;
        seenSiblings.add(sibling);
        isolated.push({
          sibling,
          hadInert: sibling.hasAttribute('inert'),
          prevInert: sibling.inert,
          ariaHidden: sibling.getAttribute('aria-hidden'),
        });
        try { sibling.inert = true; } catch (_) {}
        try { sibling.setAttribute('inert', ''); } catch (_) {}
        try { sibling.setAttribute('aria-hidden', 'true'); } catch (_) {}
      });
      if (parent === document.body) break;
      cursor = parent;
    }
    const body = document.body;
    const scrollLock = typeof window !== 'undefined' ? (window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '', overflow: '' })) : null;
    let scrollLocked = false;
    try {
      if (body && scrollLock) {
        scrollLocked = true;
        if (++scrollLock.count === 1) { scrollLock.prev = body.style.overflow; scrollLock.overflow = scrollLock.prev; body.style.overflow = 'hidden'; }
      }
    } catch (_) {}
    try {
      focusTimer = window.setTimeout(() => {
        try {
          if (!effectiveDialogRef || !effectiveDialogRef.current) return;
          effectiveDialogRef.current.scrollTop = 0;
          effectiveDialogRef.current.focus({ preventScroll: true });
        } catch (_) {}
      }, 0);
    } catch (_) {}
    const getFocusable = (root) => Array.from(root.querySelectorAll('a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')).filter(el => {
      if (el.disabled || el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      for (let cur = el; cur && cur !== root; cur = cur.parentElement) {
        if (cur !== el && cur.matches && cur.matches('details:not([open])')) {
          const directSummary = cur.querySelector(':scope > summary');
          if (el !== directSummary) return false;
        }
        const st = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(cur) : null;
        if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
      }
      return true;
    });
    const onKeyDown = (event) => {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (event.defaultPrevented) return;
      if (!dialog.isConnected || !isTopTrap()) return;
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape') {
        const activeEl = document.activeElement;
        try { if (activeEl && activeEl.tagName === 'SELECT' && typeof activeEl.matches === 'function' && activeEl.matches(':open')) return; } catch (_) {}
        const openDetails = (activeEl && typeof activeEl.closest === 'function' && activeEl.closest('details[open]'))
          || (event.target && typeof event.target.closest === 'function' && event.target.closest('details[open]'));
        if (openDetails && dialog.contains(openDetails)) {
          event.preventDefault();
          event.stopPropagation();
          if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
          openDetails.open = false;
          const summary = openDetails.querySelector(':scope > summary');
          if (summary && typeof summary.focus === 'function') {
            try { summary.focus({ preventScroll: true }); } catch (_) {}
          }
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        const latest = endPreviewStateRef.current;
        if (!(latest.preview && (latest.preview.busy || latest.preview.followUpBusy)) && typeof latest.onKeepOpen === 'function') {
          if (typeof stopEspSpeechRef.current === 'function') stopEspSpeechRef.current();
          latest.onKeepOpen();
        }
        return;
      }
      if (event.key !== 'Tab') return;
      const items = getFocusable(dialog);
      if (!items.length) {
        event.preventDefault();
        try { dialog.focus({ preventScroll: true }); } catch (_) {}
        return;
      }
      const first = items[0], last = items[items.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) {
        event.preventDefault();
        try { (event.shiftKey ? last : first).focus({ preventScroll: true }); } catch (_) {}
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        try { last.focus({ preventScroll: true }); } catch (_) {}
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        try { first.focus({ preventScroll: true }); } catch (_) {}
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      try { if (focusTimer !== null) window.clearTimeout(focusTimer); } catch (_) {}
      document.removeEventListener('keydown', onKeyDown);
      try {
        if (scrollLocked && body && scrollLock) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) body.style.overflow = scrollLock.prev ?? scrollLock.overflow ?? '';
        }
      } catch (_) {}
      isolated.forEach(({ sibling, hadInert, prevInert, ariaHidden }) => {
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
      const wasTopTrap = isTopTrap();
      if (stack) {
        const idx = stack.lastIndexOf(trap);
        if (idx >= 0) stack.splice(idx, 1);
      }
      if (wasTopTrap && prevFocus && prevFocus !== document.body && prevFocus !== document.documentElement && prevFocus.isConnected && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus({ preventScroll: true }); } catch (_) {}
      }
    };
  }, [effectiveDialogRef]);

  // Keep the extracted markup readable while exposing only the minimum host
  // controller surface. No roster identities or session transport objects cross
  // this presentation boundary.
  const endSessionPreview = preview && typeof preview === 'object' ? preview : null;
  const endSessionNote = typeof note === 'string' ? note : String(note ?? '');
  const endSessionPreviewRef = effectiveDialogRef;
  const setEndSessionNote = onNoteChange;
  const sendEndSessionEvidenceCohort = onSendCohort;
  const completeLiveSessionEnd = onComplete;
  const onKeepSessionOpen = onKeepOpen;
  const rosterKey = canSaveSummary ? (() => {
    const groups = Object.create(null);
    if (groupNamesById && typeof groupNamesById === 'object') {
      Object.keys(groupNamesById).forEach((id) => {
        if (id === '__proto__' || id === 'constructor' || id === 'prototype') return;
        groups[id] = { name: groupNamesById[id] };
      });
    }
    return { groups };
  })() : null;
  const resolveEndSessionCohortUids = codenames => ({
    length: Math.max(0, Number(typeof getConnectedCount === 'function' ? getConnectedCount(codenames) : 0) || 0)
  });
  const setEndSessionPreview = updater => {
    if (!endSessionPreview) return;
    const next = typeof updater === 'function' ? updater(endSessionPreview) : updater;
    if (next && next.followUpResourceId !== endSessionPreview.followUpResourceId && typeof onFollowUpResourceChange === 'function') {
      onFollowUpResourceChange(next.followUpResourceId || '');
    }
  };
  const [briefCopied, setBriefCopied] = React.useState(false);
  const briefCopyTimerRef = React.useRef(null);
  const briefMountedRef = React.useRef(true);
  React.useEffect(() => {
    briefMountedRef.current = true;
    return () => {
      briefMountedRef.current = false;
      if (briefCopyTimerRef.current) clearTimeout(briefCopyTimerRef.current);
    };
  }, []);
  const handleCopyBrief = text => {
    if (typeof copyToClipboard !== 'function') return;
    try {
      copyToClipboard(text);
      if (briefMountedRef.current) setBriefCopied(true);
      if (briefCopyTimerRef.current) clearTimeout(briefCopyTimerRef.current);
      briefCopyTimerRef.current = setTimeout(() => {
        if (briefMountedRef.current) setBriefCopied(false);
      }, 2000);
    } catch (_) {}
  };
  const noteStarters = [
    { id: 'small-group', label: tx('end_session.note_chip_small_group', '+ Small-group follow-up'), snippet: tx('end_session.note_snippet_small_group', 'Plan small-group follow-up for: ') },
    { id: 'extend', label: tx('end_session.note_chip_extend', '+ Ready to extend'), snippet: tx('end_session.note_snippet_extend', 'Ready for extension challenge: ') },
    { id: 'vocab', label: tx('end_session.note_chip_vocab', '+ Revisit key terms'), snippet: tx('end_session.note_snippet_vocab', 'Revisit key vocabulary with: ') },
  ];
  const [noteStarterNeedsSpace, setNoteStarterNeedsSpace] = React.useState(false);
  const noteSelectionRef = React.useRef(null);
  const pendingNoteCaretRef = React.useRef(null);
  const captureNoteSelection = el => {
    if (!el || typeof el.selectionStart !== 'number' || typeof el.selectionEnd !== 'number') return;
    noteSelectionRef.current = { value: el.value, start: el.selectionStart, end: el.selectionEnd };
  };
  const focusNote = caret => {
    const box = effectiveDialogRef.current?.querySelector('#end-session-note');
    if (!box) return;
    box.focus();
    box.setSelectionRange(caret, caret);
    captureNoteSelection(box);
  };
  // Restore the caret after React commits the controlled value. Focusing
  // before the commit can put the caret at the end of the old text.
  React.useEffect(() => {
    const pending = pendingNoteCaretRef.current;
    pendingNoteCaretRef.current = null;
    if (pending?.value === endSessionNote) focusNote(pending.caret);
  }, [endSessionNote]);
  const appendNoteStarter = snippet => {
    if (typeof setEndSessionNote !== 'function') return;
    const box = effectiveDialogRef.current?.querySelector('#end-session-note');
    // Some activations leave focus in the textarea and never trigger blur.
    if (box && box.ownerDocument.activeElement === box) captureNoteSelection(box);
    const base = endSessionNote;
    const saved = noteSelectionRef.current;
    const inline = saved?.value === base && saved.start < base.length;
    const before = inline ? base.slice(0, saved.start) : base;
    const after = inline ? base.slice(saved.end) : '';
    const separator = inline
      ? (before && !/\s$/.test(before) && !/^\s/.test(snippet) ? ' ' : '')
      : (before && !before.endsWith('\n') ? '\n' : '');
    const prefix = before + separator + snippet;
    const next = prefix + after;
    if (next.length > 500) {
      setNoteStarterNeedsSpace(true);
      return;
    }
    setNoteStarterNeedsSpace(false);
    if (next === base) {
      focusNote(prefix.length);
      return;
    }
    pendingNoteCaretRef.current = { value: next, caret: prefix.length };
    setEndSessionNote(next);
  };
  const handleNoteChipsKeyDown = (event) => {
    if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key;
    if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
    const group = event.currentTarget;
    if (!group) return;
    const buttons = Array.from(group.querySelectorAll('button:not([disabled])')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
    if (buttons.length < 2) return;
    const idx = buttons.indexOf(document.activeElement);
    if (idx === -1) return;
    const isRtl = (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(group).direction === 'rtl')
      || (typeof document !== 'undefined' && document.documentElement?.dir === 'rtl');
    let nextIdx = idx;
    if (key === 'Home') nextIdx = 0;
    else if (key === 'End') nextIdx = buttons.length - 1;
    else if (key === 'ArrowRight') nextIdx = isRtl ? (idx - 1 + buttons.length) % buttons.length : (idx + 1) % buttons.length;
    else if (key === 'ArrowLeft') nextIdx = isRtl ? (idx + 1) % buttons.length : (idx - 1 + buttons.length) % buttons.length;
    event.preventDefault();
    event.stopPropagation();
    try { buttons[nextIdx].focus(); } catch (_) {}
  };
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
  const isEspGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    if (typeof window.__alloIsGlobalMuted === 'function') { try { if (window.__alloIsGlobalMuted()) return true; } catch (_) {} }
    return !!(window.__alloMuted || window._alloGlobalMute || window._alloGlobalMuted);
  };
  const stopEspSpeech = React.useCallback(() => {
    speakingRef.current = false;
    if (briefMountedRef.current) setIsSpeaking(false);
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
  }, []);
  const stopEspSpeechRef = React.useRef(stopEspSpeech);
  stopEspSpeechRef.current = stopEspSpeech;
  React.useEffect(() => {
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
    const onMute = () => { if (isEspGlobalMuted()) stopEspSpeech(); };
    const onSpeechState = ev => {
      if (ev && ev.detail && ev.detail.speaking === false && speakingRef.current) {
        speakingRef.current = false;
        if (briefMountedRef.current) setIsSpeaking(false);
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
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('alloflow:reading-settings-changed', syncRs);
        window.removeEventListener('alloflow:module-registry-changed', syncRs);
        window.removeEventListener('alloflow-mute-changed', onMute);
        window.removeEventListener('allo-speech-state', onSpeechState);
      }
      if (speakingRef.current) stopEspSpeech();
    };
  }, [stopEspSpeech]);
  const openEspReadingSettings = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function') { window.__alloOpenReadingSettings(); return; }
      if (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === 'function') window.AlloModules.UIFontLibrary.openReadingSettings();
    } catch (_) {}
  };
  const canOpenEspReadingSettings = rsReady || (typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())));
  if (!endSessionPreview) return null;
  const rawSummary = endSessionPreview.summary && typeof endSessionPreview.summary === 'object' ? endSessionPreview.summary : {};
  const localizeBrief = typeof window !== 'undefined' && window.AlloModules?.PureHelpers?.localizeSessionInsightBrief;
  const summary = rawSummary.insightBrief && typeof localizeBrief === 'function'
    ? { ...rawSummary, insightBrief: localizeBrief(rawSummary.insightBrief, translate) }
    : rawSummary;
  const toggleEspSpeech = () => {
    if (speakingRef.current) { stopEspSpeech(); return; }
    if (isEspGlobalMuted()) return;
    // Strictly privacy-safe aggregate summary: never speaks teacher notes, codenames, or custom group/resource titles.
    const matchedCount = Object.keys(summary.participants || {}).length;
    const absentCount = (summary.absentCodenames || []).length;
    const unmatchedCount = (summary.unmatchedCodenames || []).length;
    const text = [
      tx('end_session.title', 'End session') + '.',
      tx('end_session.review_summary', 'Review the privacy-limited roster summary before temporary live-session data is deleted.'),
      tx('end_session.listen_counts', '{matched} roster matched, {absent} not present, {unmatched} unmatched.', { matched: matchedCount, absent: absentCount, unmatched: unmatchedCount }),
      tx('end_session.listen_privacy', 'Teacher notes and student codenames are never read aloud.'),
    ].join(' ');
    speakingRef.current = true;
    setIsSpeaking(true);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        const p = window.AlloSpeechPlayer.speak(text, {
          language: window.__alloAppLanguage || undefined,
          onEnd: () => { speakingRef.current = false; if (briefMountedRef.current) setIsSpeaking(false); },
          onError: () => { speakingRef.current = false; if (briefMountedRef.current) setIsSpeaking(false); },
        });
        if (p && typeof p.then === 'function') p.then(() => { speakingRef.current = false; if (briefMountedRef.current) setIsSpeaking(false); }).catch(() => { speakingRef.current = false; if (briefMountedRef.current) setIsSpeaking(false); });
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const u = new window.SpeechSynthesisUtterance(text);
        if (typeof document !== 'undefined' && document.documentElement?.lang) u.lang = document.documentElement.lang;
        u.onend = () => { speakingRef.current = false; if (briefMountedRef.current) setIsSpeaking(false); };
        u.onerror = () => { speakingRef.current = false; if (briefMountedRef.current) setIsSpeaking(false); };
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(u);
        return;
      }
    } catch (_) {}
    speakingRef.current = false;
    if (briefMountedRef.current) setIsSpeaking(false);
  };

  return (
    <div data-end-session-preview="true" className="no-print print:hidden fixed inset-0 z-[10020] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4" role="presentation">
      <div ref={endSessionPreviewRef} tabIndex={-1} data-help-key="end_session_preview_panel" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} role="dialog" aria-modal="true" aria-labelledby="end-session-summary-title" aria-describedby="end-session-summary-description" className="allo-docsuite bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 border-2 border-indigo-100">
        <h2 id="end-session-summary-title" className="text-xl font-black text-slate-800">{tx('end_session.title', 'End session')}</h2>
        <p id="end-session-summary-description" className="text-sm text-slate-600 mt-1">{bt(tx('end_session.review_summary', 'Review the privacy-limited roster summary before temporary live-session data is deleted.'))}</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 my-4">
          <div className="rounded-xl bg-emerald-50 p-3 text-center"><div className="text-2xl font-black text-emerald-900">{formatCount(Object.keys(summary.participants || {}).length)}</div><div className="text-xs font-bold text-emerald-900">{tx('end_session.roster_matched', 'Roster matched')}</div></div>
          <div className="rounded-xl bg-amber-50 p-3 text-center"><div className="text-2xl font-black text-amber-900">{formatCount((summary.absentCodenames || []).length)}</div><div className="text-xs font-bold text-amber-900">{tx('end_session.not_present', 'Not present')}</div></div>
          <div className="rounded-xl bg-rose-50 p-3 text-center"><div className="text-2xl font-black text-rose-900">{formatCount((summary.unmatchedCodenames || []).length)}</div><div className="text-xs font-bold text-rose-900">{tx('end_session.unmatched', 'Unmatched')}</div></div>
        </div>
        {summary.organizerActivity && (() => {
          const organizer = summary.organizerActivity;
          const counts = organizer.statusCounts || {};
          const labels = [
            ['complete', tx('end_session.status_complete', 'complete')], ['attempted', tx('end_session.status_attempted', 'attempted')], ['working', tx('end_session.status_working', 'working')],
            ['ready', tx('end_session.status_ready', 'ready')], ['loading', tx('end_session.status_loading', 'loading')], ['failed', tx('end_session.status_failed', 'failed')], ['waiting', tx('end_session.status_waiting', 'waiting')],
          ].filter(([status]) => Number(counts[status]) > 0);
          return (
            <section className="rounded-2xl border border-fuchsia-200 bg-fuchsia-50/60 p-4 mb-4" aria-labelledby="end-session-organizer-title">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 id="end-session-organizer-title" className="text-sm font-black text-fuchsia-950">{tx('end_session.organizer_evidence', 'Visual organizer evidence')}</h3>
                  <p className="mt-0.5 text-xs text-fuchsia-800">{tx('end_session.organizer_matches', '{type} · Matched learners: {count}', { type: organizer.type ? String(organizer.type).replace(/3d$/i, ' 3D').replace(/_/g, ' ') : tx('live_dock.visual_organizer', 'Visual organizer'), count: organizer.participantCount || 0 })}</p>
                </div>
                {(organizer.followUpCodenames || []).length > 0 && <span className="rounded-full border border-amber-300 bg-amber-100 px-2 py-1 text-xs font-black text-amber-900">{tx('end_session.may_need_launch_support', '{count} may need launch support', { count: organizer.followUpCodenames.length })}</span>}
              </div>
              <div role="group" className="mt-2 flex flex-wrap gap-1.5" aria-label={tx('end_session.organizer_activity_outcomes', 'Visual organizer activity outcomes')}>
                {labels.map(([status, label]) => <span key={status} className="rounded-full border border-fuchsia-200 bg-white px-2 py-1 text-xs font-bold text-fuchsia-900">{formatCount(counts[status])} {label}</span>)}
              </div>
              <p className="mt-2 text-xs text-slate-600">{tx('end_session.organizer_evidence_privacy', 'Saved evidence contains bounded status and score totals only—not card text, answers, account IDs, or resource IDs.')}</p>
            </section>
          );
        })()}
        {summary.insightBrief && (
          <section className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 mb-4" aria-labelledby="end-session-insight-title">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 id="end-session-insight-title" className="text-sm font-black text-indigo-950">{tx('end_session.insight_brief', 'Insight brief')}</h3>
                <p className="text-xs text-indigo-800 mt-0.5">{tx('end_session.insight_brief_disclaimer', 'A device-local summary of participation evidence—not an automated judgment of understanding.')}</p>
              </div>
              <button type="button" data-end-session-copy-brief="true" onClick={() => handleCopyBrief([
                tx('end_session.brief_heading', 'Live session insight brief'),
                tx('end_session.brief_counts', '{activities} activities · {submissions} submissions · {revisions} revisions', { activities: summary.insightBrief.activityCount || 0, submissions: summary.insightBrief.submissions || 0, revisions: summary.insightBrief.revisions || 0 }),
                ...(summary.insightBrief.nextMoves || []).map(move => `${formatCount(move.count)}: ${move.label}`),
                tx('end_session.brief_privacy', 'Privacy: aggregate participation evidence only; no raw answers or account IDs.'),
              ].join('\n'))} className="min-h-11 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 focus-visible:ring-2 focus-visible:ring-indigo-600">{briefCopied ? tx('end_session.brief_copied', '✓ Brief copied') : tx('end_session.copy_brief', 'Copy brief')}</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
              <div className="rounded-lg bg-white p-2 text-center"><div className="text-lg font-black text-indigo-800">{formatCount(summary.insightBrief.activityCount || 0)}</div><div className="text-xs font-bold text-slate-600">{tx('end_session.activities', 'Activities')}</div></div>
              <div className="rounded-lg bg-white p-2 text-center"><div className="text-lg font-black text-indigo-800">{formatCount(summary.insightBrief.submissions || 0)}</div><div className="text-xs font-bold text-slate-600">{tx('end_session.submissions', 'Submissions')}</div></div>
              <div className="rounded-lg bg-white p-2 text-center"><div className="text-lg font-black text-indigo-800">{formatCount(summary.insightBrief.revisions || 0)}</div><div className="text-xs font-bold text-slate-600">{tx('end_session.revisions', 'Revisions')}</div></div>
              <div className="rounded-lg bg-white p-2 text-center"><div className="text-lg font-black text-indigo-800">{formatCount((summary.insightBrief.followUpCodenames || []).length)}</div><div className="text-xs font-bold text-slate-600">{tx('end_session.follow_up', 'Follow-up')}</div></div>
            </div>
            {(summary.insightBrief.byKind || []).length > 0 && (
              <div role="group" className="mt-3 flex flex-wrap gap-1.5" aria-label={tx('end_session.activity_participation_by_type', 'Activity participation by type')}>
                {summary.insightBrief.byKind.filter(item => item && typeof item === 'object').map((item, kIdx) => { const safeKind = String(item.kind || 'activity'); return <span key={safeKind + '-' + kIdx} className="rounded-full border border-indigo-200 bg-white px-2 py-1 text-xs font-bold text-indigo-800">{tx('end_session.kind_' + safeKind, safeKind.replace(/_/g, ' ').replace(/^./, first => first.toUpperCase()))} · {formatCount(item.submitted)}/{formatCount(item.invited)}</span>; })}
              </div>
            )}
            {(summary.insightBrief.evidenceCohorts || []).length > 0 && (
              <div role="group" className="mt-3 rounded-xl border border-violet-200 bg-white p-3" aria-label={tx('end_session.evidence_cohorts_follow_up', 'Evidence cohorts and targeted follow-up')}>
                <div className="text-xs font-black uppercase tracking-wide text-violet-900">{tx('end_session.evidence_cohorts', 'Evidence cohorts')}</div>
                <p className="mt-1 text-xs text-slate-600">{tx('end_session.participation_signals_disclaimer', 'Participation signals are review suggestions, not automatic mastery or misconception labels.')}</p>
                {(endSessionPreview.followUpResources || []).length > 0 && (
                  <label className="mt-2 block text-xs font-bold text-slate-700">
                    {tx('end_session.follow_up_resource', 'Follow-up resource')}
                    <select
                      value={endSessionPreview.followUpResourceId || ''}
                      disabled={!!endSessionPreview.followUpBusy}
                      onChange={event => setEndSessionPreview(prev => prev ? { ...prev, followUpResourceId: event.target.value, followUpStatus: '' } : prev)}
                      className="mt-1 min-h-11 w-full rounded-lg border border-violet-300 bg-white px-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-400"
                    >
                      {(endSessionPreview.followUpResources || []).map(resource => <option key={resource.id} value={resource.id}>{resource.title}</option>)}
                    </select>
                  </label>
                )}
                <div className="mt-2 space-y-2">
                  {summary.insightBrief.evidenceCohorts.map((cohort, index) => {
                    const connectedCount = resolveEndSessionCohortUids(cohort.codenames).length;
                    const supportCohort = cohort.intent === 'support';
                    const sending = endSessionPreview.followUpBusy === cohort.code;
                    const sendActionLabel = sending
                      ? tx('end_session.sending', 'Sending...')
                      : tx('end_session.send_to_count', 'Send to {count}', { count: connectedCount });
                    const sendActionDescription = tx('end_session.send_follow_up_resource', 'Send the selected follow-up resource to {count} connected learners in {cohort}', { count: connectedCount, cohort: cohort.label });
                    return (
                      <div key={cohort.code} className={'rounded-lg border p-2 ' + (supportCohort ? 'border-amber-200 bg-amber-50' : 'border-emerald-200 bg-emerald-50')}>
                        <div className="flex items-start gap-2">
                          <div className="min-w-0 flex-1">
                            <div className={'text-xs font-black ' + (supportCohort ? 'text-amber-900' : 'text-emerald-900')}>{cohort.label} - {formatCount(cohort.count)}</div>
                            <div className="mt-0.5 text-xs text-slate-600">{cohort.recommendedAction}</div>
                          </div>
                          {supportCohort && connectedCount > 0 && (endSessionPreview.followUpResources || []).length > 0 && (
                            <button
                              type="button"
                              disabled={!!endSessionPreview.followUpBusy || endSessionPreview.busy}
                              onClick={() => { if (typeof sendEndSessionEvidenceCohort === 'function') sendEndSessionEvidenceCohort(rawSummary.insightBrief.evidenceCohorts[index]); }}
                              aria-label={sendActionLabel + '. ' + sendActionDescription}
                              className="min-h-11 shrink-0 rounded-lg bg-violet-700 px-2.5 py-1.5 text-xs font-black text-white hover:bg-violet-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2"
                            >
                              {sendActionLabel}
                            </button>
                          )}
                        </div>
                        <details className="mt-1">
                          <summary tabIndex={0} className="min-h-11 inline-flex items-center cursor-pointer rounded text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500">{tx('end_session.review_codenames', 'Review codenames')}</summary>
                          <div className="mt-1 text-xs text-slate-600">{(cohort.codenames || []).join(', ')}</div>
                        </details>
                      </div>
                    );
                  })}
                </div>
                {endSessionPreview.followUpStatus && <p role="status" aria-live="polite" className="mt-2 rounded-lg bg-violet-50 p-2 text-xs font-bold text-violet-900">{endSessionPreview.followUpStatus}</p>}
              </div>
            )}
            {(summary.insightBrief.groups || []).some(group => group.followUpCount > 0) && (
              <div className="mt-3">
                <div className="text-xs font-black uppercase tracking-wide text-indigo-900">{tx('end_session.group_patterns', 'Group patterns')}</div>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {summary.insightBrief.groups.filter(group => group.followUpCount > 0).map(group => {
                    const groupEntry = rosterKey && rosterKey.groups && Object.prototype.hasOwnProperty.call(rosterKey.groups, group.groupId) ? rosterKey.groups[group.groupId] : null;
                    return <span key={group.groupId} className="rounded-full bg-amber-100 px-2 py-1 text-xs font-bold text-amber-900">{tx('end_session.group_follow_up', '{name}: {count} follow-up', { name: (groupEntry && groupEntry.name) || group.groupId, count: group.followUpCount })}</span>;
                  })}
                </div>
              </div>
            )}
            {(summary.insightBrief.nextMoves || []).length > 0 && (
              <div className="mt-3">
                <div className="text-xs font-black uppercase tracking-wide text-indigo-900">{tx('end_session.suggested_next_moves', 'Suggested next moves')}</div>
                <ul className="mt-1 space-y-1 text-xs text-slate-700">
                  {summary.insightBrief.nextMoves.map(move => <li key={move.code} className="flex gap-2"><span className="font-black text-indigo-700">{formatCount(move.count)}</span><span>{move.label}</span></li>)}
                </ul>
              </div>
            )}
            {(summary.insightBrief.followUpCodenames || []).length > 0 && <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs font-semibold text-amber-900">{tx('end_session.connections_active_disclaimer', 'Connections remain active during this review. Use the cohort controls above or the companion view before ending; ending removes temporary student connections.')}</p>}
          </section>
        )}
        {(summary.unmatchedCodenames || []).length > 0 && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 mb-4"><div className="text-xs font-black text-rose-800">{tx('end_session.unmatched_codenames_notice', 'Unmatched codenames are not added automatically')}</div><div className="text-xs text-rose-700 mt-1">{summary.unmatchedCodenames.join(', ')}</div></div>}
        {endSessionPreview.deliverySummary?.pending > 0 && (
          <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 mb-4">
            <div className="text-xs font-black text-amber-900">{tx('end_session.resource_delivery_status', 'Resource delivery status')}</div>
            <p className="mt-1 text-xs text-amber-800">{tx('end_session.delivery_summary', '{opened} of {assigned} targeted resources have been opened. {pending} remain unconfirmed{loadingText}{failedText}.', { opened: endSessionPreview.deliverySummary.opened, assigned: endSessionPreview.deliverySummary.assigned, pending: endSessionPreview.deliverySummary.pending, loadingText: endSessionPreview.deliverySummary.loading ? ' · ' + tx('end_session.status_loading', 'loading') + ' ' + formatCount(endSessionPreview.deliverySummary.loading) : '', failedText: endSessionPreview.deliverySummary.failed ? ' · ' + tx('end_session.status_failed', 'failed') + ' ' + formatCount(endSessionPreview.deliverySummary.failed) : '' })}</p>
            <p className="mt-1 text-xs text-amber-800">{tx('end_session.delivery_keep_open', 'The session can stay open while learners receive the resource. Ending removes temporary connections.')}</p>
          </div>
        )}
        <details className="rounded-xl border border-slate-200 p-3 mb-3"><summary tabIndex={0} className="min-h-11 inline-flex items-center cursor-pointer rounded text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500">{tx('end_session.what_will_be_saved', 'What will be saved?')}</summary><p className="text-xs text-slate-600 mt-2">{tx('end_session.saved_summary_details', 'Date, duration, matched codenames, groups, response counts, organizer status and bounded score totals, and whether a resource was opened. A codename-only teacher note is saved if provided. Raw answers, organizer card text, resource IDs, account IDs, mailbox tokens, chat, and real names are not otherwise saved.')}</p></details>
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {canOpenEspReadingSettings && (
            <button type="button" data-end-session-reading-settings="true" data-help-key="end_session_reading_settings" aria-haspopup="dialog" onClick={openEspReadingSettings} aria-label={tx('reading_settings.title', 'Reading settings')} title={tx('reading_settings.title', 'Reading settings')} className="min-w-11 min-h-11 px-2.5 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-600"><span aria-hidden="true">Aa</span></button>
          )}
          <button type="button" data-end-session-listen="true" data-help-key="end_session_listen" aria-pressed={isSpeaking} onClick={toggleEspSpeech} className={'min-h-11 px-3 inline-flex items-center justify-center rounded-lg border text-xs font-bold focus-visible:ring-2 focus-visible:ring-indigo-600 ' + (isSpeaking ? 'border-indigo-700 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100')}>{isSpeaking ? tx('common.stop', 'Stop') : tx('common.listen', 'Listen')}</button>
        </div>
        <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="end-session-note">{tx('end_session.optional_codename_note', 'Optional codename-only teacher note')}</label>
        {typeof setEndSessionNote === 'function' && (
          <div data-end-session-note-chips="true" onKeyDown={handleNoteChipsKeyDown} className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label={tx('end_session.note_starters_aria', 'Quick codename-only note starters')}>
            {noteStarters.map(starter => (
              <button
                key={starter.id}
                type="button"
                data-end-session-note-chip={starter.id}
                onClick={() => appendNoteStarter(starter.snippet)}
                className="min-h-11 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-900 focus-visible:ring-2 focus-visible:ring-indigo-600 transition-colors motion-reduce:transition-none"
              >
                {starter.label}
              </button>
            ))}
          </div>
        )}
        <textarea id="end-session-note" aria-describedby="end-session-note-privacy" value={endSessionNote} maxLength={500} onChange={event => { setNoteStarterNeedsSpace(false); captureNoteSelection(event.target); if (typeof setEndSessionNote === 'function') setEndSessionNote(event.target.value.slice(0, 500)); }} onSelect={event => captureNoteSelection(event.target)} onKeyUp={event => captureNoteSelection(event.target)} onClick={event => captureNoteSelection(event.target)} onBlur={event => captureNoteSelection(event.target)} rows={3} placeholder={tx('end_session.teacher_note_placeholder', 'Example: Azure Fox may benefit from a fractions review')} className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none" />
        {noteStarterNeedsSpace && (
          <p role="status" data-note-starter-limit="true" className="my-1 text-sm font-semibold text-amber-900">
            {tx('end_session.note_starter_limit', 'Shorten the note or select more text to fit this starter.')}
          </p>
        )}
        <div className="flex items-start justify-between gap-3 text-xs text-slate-600"><span id="end-session-note-privacy">{tx('end_session.note_privacy_guidance', 'Use codenames only. This note is stored with the roster summary and included in roster backups.')}</span><span className="shrink-0">{endSessionNote.length}/500</span></div>
        {!rosterKey && <p className="mt-2 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2">{tx('end_session.roster_required_notice', 'Create or import a class roster to save longitudinal summaries. You can still end this session normally.')}</p>}
        <div className="flex flex-col sm:flex-row gap-2 mt-5 justify-end">
          <button type="button" disabled={endSessionPreview.busy || !!endSessionPreview.followUpBusy} onClick={() => { if (typeof onKeepSessionOpen === 'function') onKeepSessionOpen(); }} className="min-h-11 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50">{tx('end_session.keep_open', 'Keep session open')}</button>
          {endSessionPreview.deliveryGuard ? (
            <>
              <button type="button" disabled={endSessionPreview.busy || !!endSessionPreview.followUpBusy} aria-busy={!!endSessionPreview.busy} onClick={() => { if (typeof completeLiveSessionEnd === 'function') completeLiveSessionEnd(false, true); }} className="min-h-11 px-4 py-2.5 rounded-xl border border-rose-300 bg-rose-100 text-rose-800 font-bold hover:bg-rose-200 focus-visible:ring-2 focus-visible:ring-rose-600 disabled:opacity-50">{endSessionPreview.busy ? tx('end_session.ending', 'Ending…') : tx('end_session.end_without_saving_anyway', 'End without saving anyway')}</button>
              {rosterKey && <button type="button" disabled={endSessionPreview.busy || !!endSessionPreview.followUpBusy} aria-busy={!!endSessionPreview.busy} onClick={() => { if (typeof completeLiveSessionEnd === 'function') completeLiveSessionEnd(true, true); }} className="min-h-11 px-4 py-2.5 rounded-xl bg-amber-700 text-white font-bold shadow-lg hover:bg-amber-800 focus-visible:ring-2 focus-visible:ring-amber-600 disabled:opacity-50">{endSessionPreview.busy ? tx('end_session.ending', 'Ending…') : tx('end_session.save_summary_end_anyway', 'Save summary & end anyway')}</button>}
            </>
          ) : (
            <>
              <button type="button" disabled={endSessionPreview.busy || !!endSessionPreview.followUpBusy} aria-busy={!!endSessionPreview.busy} onClick={() => { if (typeof completeLiveSessionEnd === 'function') completeLiveSessionEnd(false); }} className="min-h-11 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 font-bold hover:bg-rose-100 focus-visible:ring-2 focus-visible:ring-rose-600 disabled:opacity-50">{endSessionPreview.busy ? tx('end_session.ending', 'Ending…') : tx('end_session.end_without_saving', 'End without saving')}</button>
              {rosterKey && <button type="button" disabled={endSessionPreview.busy || !!endSessionPreview.followUpBusy} aria-busy={!!endSessionPreview.busy} onClick={() => { if (typeof completeLiveSessionEnd === 'function') completeLiveSessionEnd(true); }} className="min-h-11 px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-bold shadow-lg hover:bg-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-600 disabled:opacity-50">{endSessionPreview.busy ? tx('end_session.ending', 'Ending…') : tx('end_session.save_summary_end', 'Save summary & end')}</button>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
