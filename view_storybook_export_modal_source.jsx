/**
 * AlloFlow — Storybook Export Modal Module
 *
 * Chooses the Storybook visual format and optionally requests a durable,
 * narrated download. Export progress stays in the dialog for screen-reader
 * and sighted feedback while the asynchronous TTS preparation runs.
 *
 * Required props:
 *   handleExportStorybook                    — function(bool | options)
 *   handleSetShowStorybookExportModalToFalse — close handler
 *   isProcessing                             — bool
 *   setShowStorybookExportModal              — direct setter
 *   t                                        — translation function
 */
const _STORYBOOK_EXPORT_MODAL_A11Y_CSS = `
[data-storybook-export-modal="true"] :where(button, a, summary, input, select, textarea, label) {
  touch-action: manipulation;
}
[data-storybook-export-modal="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 2px;
}
@media (forced-colors: active) {
  [data-storybook-export-modal="true"] .allo-docsuite {
    border: 1px solid CanvasText !important;
  }
  [data-storybook-export-modal="true"] :focus-visible {
    outline: 2px solid Highlight !important;
    outline-offset: 2px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-storybook-export-modal="true"],
  [data-storybook-export-modal="true"] * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
@media print {
  [data-storybook-export-modal="true"],
  div.fixed:has(> [data-storybook-export-modal="true"]) {
    display: none !important;
  }
}
@media screen {
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-storybook-export-modal="true"] .allo-docsuite,
  [data-storybook-export-modal="true"] .allo-docsuite[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) {
    background-color: var(--allo-rt-surface-raised, #fffaf5) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-storybook-export-modal="true"] :where(div,section,article,aside,header,footer,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) {
    background-color: var(--allo-rt-surface-muted, #f6dcc9) !important;
    background-image: none !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-storybook-export-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) {
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-storybook-export-modal="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) {
    background-color: var(--allo-rt-control, #fffaf5) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-storybook-export-modal="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-purple-600"],[class~="bg-purple-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]) {
    background-color: #4338ca !important;
    background-image: none !important;
    border-color: #4338ca !important;
    color: #ffffff !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-storybook-export-modal="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-purple-600"],[class~="bg-purple-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]) * {
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-storybook-export-modal="true"] .allo-docsuite,
  [data-storybook-export-modal="true"] .allo-docsuite[data-reading-theme="dark"] {
    background-color: #1e293b !important;
    border-color: #475569 !important;
    color: #f1f5f9 !important;
    color-scheme: dark;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-storybook-export-modal="true"] :where(div,section,article,aside,header,footer,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) {
    background-color: #0f172a !important;
    background-image: none !important;
    border-color: #475569 !important;
    color: #f1f5f9 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-storybook-export-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) {
    color: #f1f5f9 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-storybook-export-modal="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]) {
    background-color: #4338ca !important;
    background-image: none !important;
    border-color: #818cf8 !important;
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-storybook-export-modal="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-purple-600"],[class~="bg-purple-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]) * {
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-storybook-export-modal="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) {
    background-color: #0f172a !important;
    border-color: #64748b !important;
    color: #f8fafc !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-storybook-export-modal="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) * {
    color: #f8fafc !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-storybook-export-modal="true"] :focus-visible {
    outline: 3px solid #93c5fd !important;
    outline-offset: 2px !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-storybook-export-modal="true"] .allo-docsuite,
  [data-storybook-export-modal="true"] .allo-docsuite[data-reading-theme="highContrast"] {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffffff !important;
    color-scheme: dark;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-storybook-export-modal="true"] :where(div,section,article,aside,header,footer,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) {
    background-color: #000000 !important;
    background-image: none !important;
    border: 2px solid #ffffff !important;
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-storybook-export-modal="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) {
    color: #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-storybook-export-modal="true"] :where(h1,h2,h3,h4,legend) {
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-storybook-export-modal="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-purple-600"],[class~="bg-purple-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]) {
    background-color: #ffff00 !important;
    background-image: none !important;
    border: 2px solid #ffff00 !important;
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-storybook-export-modal="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-purple-600"],[class~="bg-purple-700"],[class~="from-indigo-600"],[class~="from-indigo-700"]) * {
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-storybook-export-modal="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-storybook-export-modal="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-purple-600"]):not([class~="bg-purple-700"]):not([class~="from-indigo-600"]):not([class~="from-indigo-700"]) * {
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-storybook-export-modal="true"] :focus-visible {
    outline: 3px solid #ffff00 !important;
    outline-offset: 2px !important;
  }
}
`;
function _ensureStorybookExportModalA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-storybook-export-modal-a11y-css')) return;
  const s = document.createElement('style');
  s.id = 'allo-storybook-export-modal-a11y-css';
  s.textContent = _STORYBOOK_EXPORT_MODAL_A11Y_CSS;
  document.head.appendChild(s);
}
_ensureStorybookExportModalA11yCss();

function _useStorybookDialogFocus(dialogRef, onClose, busy) {
  const onCloseRef = React.useRef(onClose);
  const busyRef = React.useRef(busy);
  onCloseRef.current = onClose;
  busyRef.current = busy;
  React.useEffect(() => {
    const root = dialogRef.current;
    if (!root || typeof document === 'undefined') return undefined;
    _ensureStorybookExportModalA11yCss();
    const previouslyFocused = document.activeElement;
    // Shared scroll-lock counter: only the last dialog to close unlocks the page.
    const alloScrollLock = typeof window !== 'undefined' ? (window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' })) : null;
    const alloScrollLocked = !!(document.body && alloScrollLock);
    const hiddenSiblings = [];
    if (document.body) {
      if (alloScrollLock && ++alloScrollLock.count === 1) { alloScrollLock.prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
      const seenSiblings = new Set();
      let cursor = root;
      while (cursor && cursor.parentElement) {
        const parent = cursor.parentElement;
        Array.from(parent.children || []).forEach((sibling) => {
          if (!sibling || sibling === cursor || sibling === root || sibling.contains(root) || seenSiblings.has(sibling)) return;
          const tag = String(sibling.tagName || '').toUpperCase();
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'TEMPLATE') return;
          const liveSel = '[aria-live], [role="status"], [role="alert"], [data-toast-region]';
          if ((typeof sibling.matches === 'function' && sibling.matches(liveSel)) || (typeof sibling.querySelector === 'function' && !!sibling.querySelector(liveSel))) return;
          seenSiblings.add(sibling);
          hiddenSiblings.push({
            node: sibling,
            hadAriaHidden: sibling.hasAttribute('aria-hidden'),
            prevAriaHidden: sibling.getAttribute('aria-hidden'),
            hadInertAttr: sibling.hasAttribute('inert'),
            prevInertProp: sibling.inert,
          });
          sibling.setAttribute('aria-hidden', 'true');
          try { sibling.inert = true; } catch (_) {}
          try { sibling.setAttribute('inert', ''); } catch (_) {}
        });
        if (parent === document.body) break;
        cursor = parent;
      }
    }
    const trapStack = typeof window !== 'undefined' ? (window.__alloFocusTrapStack || (window.__alloFocusTrapStack = [])) : null;
    const trap = { root };
    if (trapStack) trapStack.push(trap);
    const isTopTrap = () => !trapStack || trapStack[trapStack.length - 1] === trap;
    const getFocusable = () => Array.from(root.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
    )).filter((element) => {
      if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      const closedDetails = element.closest('details:not([open])');
      if (closedDetails && !(element.tagName === 'SUMMARY' && element.parentElement === closedDetails)) return false;
      if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        for (let cur = element; cur && cur !== root; cur = cur.parentElement) {
          const style = window.getComputedStyle(cur);
          if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
        }
      }
      return true;
    });
    const handleKeyDown = (event) => {
      if (event.target && typeof event.target.closest === 'function' && event.target.closest('[data-allo-reading-settings]')) return;
      if (!root.isConnected || event.defaultPrevented) return;
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
      if (!isTopTrap()) return;
      if (event.key === 'Escape') {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        event.stopPropagation();
        if (!busyRef.current && typeof onCloseRef.current === 'function') onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        try { root.focus(); } catch (_) {}
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!root.contains(document.activeElement) || document.activeElement === root) {
        event.preventDefault();
        try { (event.shiftKey ? last : first).focus(); } catch (_) {}
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        try { last.focus(); } catch (_) {}
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        try { first.focus(); } catch (_) {}
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    const focusable = getFocusable();
    const requestedFocus = root.querySelector('[data-autofocus]');
    const initialFocus = requestedFocus && focusable.includes(requestedFocus)
      ? requestedFocus
      : (focusable[0] || root);
    try { initialFocus.focus(); } catch (_) {}
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (alloScrollLocked && alloScrollLock) { alloScrollLock.count = Math.max(0, alloScrollLock.count - 1); if (alloScrollLock.count === 0 && document.body) document.body.style.overflow = alloScrollLock.prev; }
      hiddenSiblings.forEach(({ node, hadAriaHidden, prevAriaHidden, hadInertAttr, prevInertProp }) => {
        if (!node || !node.isConnected) return;
        // Undo only what this dialog changed: a sibling already hidden or inert at open
        // (a dialog underneath did that) is left as it is now, never re-applied.
        if (!hadAriaHidden || prevAriaHidden === null) node.removeAttribute('aria-hidden');
        else if (prevAriaHidden !== 'true') node.setAttribute('aria-hidden', prevAriaHidden);
        if (!prevInertProp) { try { node.inert = false; } catch (_) {} }
        if (!hadInertAttr) {
          try { node.removeAttribute('inert'); } catch (_) {}
        }
      });
      let wasTopTrap = true;
      if (trapStack) {
        for (let i = trapStack.length - 1; i >= 0 && trapStack[i] !== trap; i--) {
          const other = trapStack[i] && trapStack[i].root;
          if (!other || !(other === root || (typeof other.contains === 'function' && (other.contains(root) || root.contains(other))))) { wasTopTrap = false; break; }
        }
        const trapIndex = trapStack.indexOf(trap);
        if (trapIndex !== -1) trapStack.splice(trapIndex, 1);
      }
      if (wasTopTrap && previouslyFocused && previouslyFocused !== document.body
          && previouslyFocused !== document.documentElement
          && previouslyFocused.isConnected && typeof previouslyFocused.focus === 'function') {
        try { previouslyFocused.focus(); } catch (_) {}
      }
    };
  }, [dialogRef]);
}

function StorybookExportModal({
  handleExportStorybook,
  handleSetShowStorybookExportModalToFalse,
  isProcessing,
  setShowStorybookExportModal,
  t: _rawT,
} = {}) {
  const t = typeof _rawT === 'function' ? _rawT : (k => k);
  const tx = (k, fb, vars) => {
    const res = vars !== undefined ? t(k, vars) : t(k);
    let out = (typeof res === 'string' && res.trim() && res !== k) ? res : fb;
    if (vars && typeof vars === 'object') {
      Object.keys(vars).forEach((name) => { out = out.split('{' + name + '}').join(String(vars[name])); });
    }
    return out;
  };
  const closeModal = typeof handleSetShowStorybookExportModalToFalse === 'function' ? handleSetShowStorybookExportModalToFalse : (() => {});
  const setModalOpen = typeof setShowStorybookExportModal === 'function' ? setShowStorybookExportModal : (() => {});
  const BookOpen = (typeof window !== 'undefined' && ((window.AlloIcons && window.AlloIcons.BookOpen) || window.BookOpen)) || (() => null);
  const ImageIcon = (typeof window !== 'undefined' && ((window.AlloIcons && window.AlloIcons.ImageIcon) || window.ImageIcon)) || (() => null);
  const Type = (typeof window !== 'undefined' && ((window.AlloIcons && window.AlloIcons.Type) || window.Type)) || (() => null);
  const [includeNarration, setIncludeNarration] = React.useState(false);
  const [localProcessing, setLocalProcessing] = React.useState(false);
  const [progress, setProgress] = React.useState(null);
  const busy = !!isProcessing || localProcessing;
  const dialogRef = React.useRef(null);
  const cancelBtnRef = React.useRef(null);
  const requestRef = React.useRef(null);
  React.useEffect(() => () => { requestRef.current?.abort(); requestRef.current = null; }, []);
  React.useEffect(() => {
    if (busy && cancelBtnRef.current && typeof cancelBtnRef.current.focus === 'function') {
      try { cancelBtnRef.current.focus(); } catch (_) {}
    }
  }, [busy]);
  _useStorybookDialogFocus(dialogRef, closeModal, busy);

  const runExport = async (includeImages) => {
    if (busy || requestRef.current || typeof handleExportStorybook !== 'function') return;
    const controller = new AbortController();
    requestRef.current = controller;
    setLocalProcessing(true);
    setProgress({ phase: 'story', completed: 0, total: 0, message: tx('adventure.storybook_preparing', 'Preparing your Storybook…') });
    try {
      const result = await handleExportStorybook({
        includeImages,
        includeNarration,
        keepModalOpen: true,
        signal: controller.signal,
        onProgress: (update) => { if (requestRef.current === controller) setProgress(update || null); },
      });
      if (requestRef.current !== controller) return;
      if (controller.signal.aborted) {
        setProgress({ phase: 'cancelled', message: tx('adventure.storybook_stopped', 'Export stopped. Completed narration is kept for your next attempt.') });
      } else if (result !== false) {
        setModalOpen(false);
      } else {
        setProgress({ phase: 'error', completed: 0, total: 0, message: tx('adventure.storybook_failed', 'Storybook export could not be completed.') });
      }
    } catch (_) {
      if (requestRef.current === controller) setProgress({ phase: controller.signal.aborted ? 'cancelled' : 'error', completed: 0, total: 0, message: controller.signal.aborted ? tx('adventure.storybook_stopped', 'Export stopped. Completed narration is kept for your next attempt.') : tx('adventure.storybook_failed', 'Storybook export could not be completed.') });
    } finally {
      if (requestRef.current === controller) { requestRef.current = null; setLocalProcessing(false); }
    }
  };

  const _rawTotal = progress ? Number(progress.total) : 0;
  const progressTotal = Number.isFinite(_rawTotal) && _rawTotal > 0 ? Math.floor(_rawTotal) : 0;
  const _rawCompleted = progress ? Number(progress.completed) : 0;
  const progressCompleted = progressTotal ? Math.max(0, Math.min(Number.isFinite(_rawCompleted) ? Math.floor(_rawCompleted) : 0, progressTotal)) : 0;
  const progressPercent = progressTotal > 0 ? Math.round((progressCompleted / progressTotal) * 100) : 0;
  const progressMessage = progress && progress.message
    ? progress.message
    : (busy ? tx('adventure.storybook_preparing', 'Preparing your Storybook…') : '');
  const progressPhase = progress && progress.phase ? progress.phase : (busy ? 'story' : '');
  const progressToneClass = !progressMessage
    ? 'text-slate-700'
    : progressPhase === 'error'
      ? 'rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-red-700 font-medium'
      : progressPhase === 'cancelled'
        ? 'rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900 font-medium'
        : busy
          ? 'rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-indigo-900 font-medium'
          : 'text-slate-700';

  const handleExportActionsKeyDown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return;
    const items = Array.from(event.currentTarget.querySelectorAll('button:not([disabled])'));
    const idx = items.indexOf(document.activeElement);
    if (items.length < 2 || idx === -1) return;
    event.preventDefault();
    if (event.key === 'Home') items[0].focus();
    else if (event.key === 'End') items[items.length - 1].focus();
    else items[(idx + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
  };

  const pointerStartedInsideRef = React.useRef(false);
  return (
    <div
      data-storybook-export-modal="true"
      role="presentation"
      className="no-print print:hidden fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[300] flex items-center justify-center p-4 animate-in fade-in duration-200 motion-reduce:animate-none"
      onMouseDown={(event) => { pointerStartedInsideRef.current = event.target !== event.currentTarget; }}
      onClick={(event) => {
        if (pointerStartedInsideRef.current) { pointerStartedInsideRef.current = false; return; }
        if (!busy && event.target === event.currentTarget) closeModal();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="allo-docsuite bg-white rounded-2xl shadow-2xl max-h-[calc(100vh-2rem)] max-w-md w-full overflow-y-auto p-6 text-start animate-in zoom-in-95 duration-300 motion-reduce:animate-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="storybook-export-title"
        aria-describedby="storybook-export-description storybook-export-progress"
        aria-busy={busy}
        onMouseDown={() => { pointerStartedInsideRef.current = true; }}
        onClick={event => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
            <BookOpen size={24} className="text-indigo-600" aria-hidden="true" />
          </div>
          <div>
            <h3 id="storybook-export-title" className="text-xl font-bold text-slate-800">{tx('adventure.storybook', 'Storybook')}</h3>
            <p className="text-sm text-slate-600">{tx('adventure.export_options', 'Export options')}</p>
          </div>
        </div>
        <p id="storybook-export-description" className="text-slate-600 mb-5">
          {tx('adventure.storybook_export_description', 'Choose how you want to save your storybook.')}
        </p>

        <div className={`mb-5 rounded-xl border p-4 transition-colors motion-reduce:transition-none ${includeNarration ? 'border-indigo-400 bg-indigo-50' : 'border-indigo-200 bg-indigo-50/70'}`}>
          <div className="flex items-start gap-3">
            <input
              id="storybook-include-narration"
              type="checkbox"
              checked={includeNarration}
              data-autofocus="true"
              onChange={event => setIncludeNarration(event.target.checked)}
              disabled={busy}
              className="mt-1 h-5 w-5 rounded border-slate-400 text-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            />
            <label htmlFor="storybook-include-narration" className="cursor-pointer text-sm text-slate-800 flex-1">
              <span className="flex flex-wrap items-center gap-2 font-bold">
                <span>{tx('adventure.storybook_include_narration', 'Include narrated TTS audio')}</span>
                {includeNarration && (
                  <span data-storybook-narration-badge="true" className="inline-flex items-center rounded-full border border-indigo-300 bg-white px-2 py-0.5 text-xs font-bold text-indigo-800">
                    {tx('adventure.storybook_narration_on', 'Narration ON')}
                  </span>
                )}
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-slate-600">
                {tx('adventure.storybook_narration_desc', 'Creates HTML and JSON downloads with embedded audio. A separate epilogue and narration recovery copy is saved on this device when space allows, so interrupted exports can resume. Unchanged journeys reuse their saved epilogue.')}
              </span>
            </label>
          </div>
          <div data-storybook-export-summary="true" className="mt-3 pt-2.5 border-t border-indigo-200/80 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-700">
            <span className="text-slate-600 font-bold">{tx('adventure.storybook_included_label', 'Included:')}</span>
            {includeNarration ? (
              <>
                <span className="rounded-full bg-white border border-indigo-200 px-2 py-0.5 text-indigo-900">{tx('adventure.storybook_badge_html_json', 'Offline HTML + JSON')}</span>
                <span className="rounded-full bg-white border border-indigo-200 px-2 py-0.5 text-indigo-900">{tx('adventure.storybook_badge_tts', 'Embedded TTS audio')}</span>
                <span className="rounded-full bg-white border border-indigo-200 px-2 py-0.5 text-indigo-900">{tx('adventure.storybook_badge_backup', 'Resumable backup')}</span>
              </>
            ) : (
              <>
                <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-slate-700">{tx('adventure.storybook_badge_print', 'Print-ready Storybook')}</span>
                <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-slate-700">{tx('adventure.storybook_badge_instant', 'Opens right away')}</span>
              </>
            )}
          </div>
        </div>

        <div data-storybook-export-actions="true" onKeyDown={handleExportActionsKeyDown} className="flex flex-col gap-3">
          <button
            type="button"
            aria-label={t('adventure.include_images')}
            onClick={() => runExport(true)}
            disabled={busy}
            aria-busy={busy}
            className="min-h-11 w-full px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all motion-reduce:transition-none flex items-center justify-center gap-3 shadow-lg hover:scale-[1.02] motion-reduce:transform-none disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            data-help-key="export_storybook_images"
          >
            <ImageIcon size={20} aria-hidden="true" />
            {tx('adventure.include_images', 'Export with images')}
          </button>
          <button
            type="button"
            onClick={() => runExport(false)}
            disabled={busy}
            aria-busy={busy}
            className="min-h-11 w-full px-6 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors motion-reduce:transition-none flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            data-help-key="export_storybook_text"
          >
            <Type size={20} aria-hidden="true" />
            {tx('adventure.text_only', 'Text only')}
          </button>
          <button
            ref={cancelBtnRef}
            type="button"
            data-alloflow-close-on-escape="true"
            onClick={() => {
              if (requestRef.current) { requestRef.current.abort(); setProgress({ phase: 'stopping', message: tx('adventure.storybook_stopping', 'Stopping export… Completed narration will be kept.') }); }
              else if (!busy) closeModal();
            }}
            disabled={busy && !localProcessing}
            className="min-h-11 w-full px-4 py-2 text-slate-600 hover:text-slate-700 text-sm transition-colors motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 rounded-lg"
          >
            {localProcessing ? tx('adventure.storybook_stop_export', 'Stop export') : tx('common.cancel', 'Cancel')}
          </button>
        </div>

        <div
          id="storybook-export-progress"
          className={`mt-4 min-h-6 text-center text-sm ${progressToneClass}`}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {busy && (
            <span
              className="me-2 inline-block h-4 w-4 animate-spin motion-reduce:animate-none rounded-full border-2 border-indigo-200 border-t-indigo-600 align-[-0.15em]"
              aria-hidden="true"
            />
          )}
          {progressMessage}
          {busy && progressTotal > 0 && (
            <div className="mt-2">
              <div data-storybook-progress-meta="true" className="flex items-center justify-between text-xs font-semibold text-indigo-800 mb-1 tabular-nums">
                <span>{tx('adventure.storybook_segments', '{completed} of {total} segments', { completed: progressCompleted, total: progressTotal })}</span>
                <span>{progressPercent}%</span>
              </div>
              <progress
                className="block h-2.5 w-full accent-indigo-600"
                max={progressTotal}
                value={progressCompleted}
                aria-label={tx('adventure.storybook_progress_aria', 'Narration export progress')}
                aria-valuetext={tx('adventure.storybook_progress_valuetext', '{completed} of {total} segments ({percent}%)', { completed: progressCompleted, total: progressTotal, percent: progressPercent })}
              />
            </div>
          )}
        </div>
        <p className="text-xs text-slate-600 text-center mt-3">
          {t('adventure.storybook_image_warning')}
        </p>
      </div>
    </div>
  );
}
