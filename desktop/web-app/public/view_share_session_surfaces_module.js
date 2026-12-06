/** Auto-generated first-wave cold-path CDN module. */
(function() {
'use strict';
if (typeof window === 'undefined') return;
var React = window.React;
if (!React) { console.error('[ShareSessionSurfaces] React not found on window'); return; }
window.AlloModules = window.AlloModules || {};
if (window.AlloModules.ShareSessionSurfaces) return;
var _alloS2PropT = null;
function _alloS2T(key, fallback, params) {
  var fn = (typeof _alloS2PropT === 'function' ? _alloS2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  var val = null;
  if (fn) {
    try {
      val = params !== undefined ? fn(key, params) : fn(key);
    } catch (_) {
      val = null;
    }
  }
  var out = typeof val === 'string' && val.trim() && val !== key ? val : fallback;
  if (params && typeof params === 'object' && typeof out === 'string') {
    Object.keys(params).forEach(function (name) {
      out = out.split('{' + name + '}').join(String(params[name]));
    });
  }
  return out;
}
// Auto-extracted cold-path view source. Edit this file, then rebuild its CDN module.

function _ensureShareSessionA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-share-session-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-share-session-a11y-css';
  style.textContent = ['[data-share-session-surface="true"] button,[data-share-session-surface="true"] a,[data-share-session-surface="true"] summary,[data-share-session-surface="true"] [role="button"],[data-share-session-surface="true"] input,[data-share-session-surface="true"] select,[data-share-session-surface="true"] textarea{touch-action:manipulation}', '[data-share-session-surface="true"] :focus-visible{outline:2px solid #7c3aed;outline-offset:2px}', '@media (forced-colors: active){[data-share-session-surface="true"]{border:2px solid CanvasText !important}[data-share-session-surface="true"] :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}}', '@media (prefers-reduced-motion: reduce){[data-share-session-surface="true"],[data-share-session-surface="true"] *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}', '@media screen {', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-share-session-surface="true"] { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-share-session-surface="true"] :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"]):not([class~="bg-violet-700"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-rose-700"]):not([class~="bg-rose-800"]):not([class~="bg-sky-700"]) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-share-session-surface="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div,a) { color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-share-session-surface="true"] button:not([class~="bg-violet-700"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-rose-700"]):not([class~="bg-rose-800"]):not([class~="bg-sky-700"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-share-session-surface="true"] :is([class~="bg-violet-700"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-amber-700"],[class~="bg-amber-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-rose-700"],[class~="bg-rose-800"],[class~="bg-sky-700"]), :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-share-session-surface="true"] :is([class~="bg-violet-700"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-amber-700"],[class~="bg-amber-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-rose-700"],[class~="bg-rose-800"],[class~="bg-sky-700"]) * { color: #ffffff !important; }', '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-share-session-surface="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-share-session-surface="true"] { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-share-session-surface="true"] :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"]):not([class~="bg-violet-700"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-rose-700"]):not([class~="bg-rose-800"]):not([class~="bg-sky-700"]) { background-color: #0f172a !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-share-session-surface="true"] [data-allo-qr-preserve="true"] { background-color: #ffffff !important; border-color: #818cf8 !important; color: #0f172a !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-share-session-surface="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div):not([data-allo-qr-preserve="true"]):not([data-allo-qr-preserve="true"] *) { color: #f1f5f9 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-share-session-surface="true"] a { color: #93c5fd !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-share-session-surface="true"] :is([class~="bg-violet-700"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-amber-700"],[class~="bg-amber-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-rose-700"],[class~="bg-rose-800"],[class~="bg-sky-700"]), :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-share-session-surface="true"] :is([class~="bg-violet-700"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-amber-700"],[class~="bg-amber-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-rose-700"],[class~="bg-rose-800"],[class~="bg-sky-700"]) * { color: #ffffff !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-share-session-surface="true"] button:not([class~="bg-violet-700"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-rose-700"]):not([class~="bg-rose-800"]):not([class~="bg-sky-700"]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-share-session-surface="true"] button:not([class~="bg-violet-700"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-rose-700"]):not([class~="bg-rose-800"]):not([class~="bg-sky-700"]) * { color: #f8fafc !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-share-session-surface="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-share-session-surface="true"] :is(input,textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }', '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-share-session-surface="true"] :focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-share-session-surface="true"] { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-share-session-surface="true"] :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"]):not([class~="bg-violet-700"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-rose-700"]):not([class~="bg-rose-800"]):not([class~="bg-sky-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-share-session-surface="true"] [data-allo-qr-preserve="true"] { background-color: #ffffff !important; border: 3px solid #ffff00 !important; color: #000000 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-share-session-surface="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div):not([data-allo-qr-preserve="true"]):not([data-allo-qr-preserve="true"] *) { color: #ffffff !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-share-session-surface="true"] :where(h1,h2,h3,h4,legend,summary,a) { color: #ffff00 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-share-session-surface="true"] :is([class~="bg-violet-700"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-amber-700"],[class~="bg-amber-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-rose-700"],[class~="bg-rose-800"],[class~="bg-sky-700"]) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-share-session-surface="true"] :is([class~="bg-violet-700"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-amber-700"],[class~="bg-amber-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-rose-700"],[class~="bg-rose-800"],[class~="bg-sky-700"]) * { color: #000000 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-share-session-surface="true"] button:not([class~="bg-violet-700"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-rose-700"]):not([class~="bg-rose-800"]):not([class~="bg-sky-700"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-share-session-surface="true"] button:not([class~="bg-violet-700"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-rose-700"]):not([class~="bg-rose-800"]):not([class~="bg-sky-700"]) * { color: #ffff00 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-share-session-surface="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-share-session-surface="true"] :is(input,textarea)::placeholder { color: #ffff00 !important; opacity: 1 !important; }', '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-share-session-surface="true"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }', '}'].join('\n');
  document.head.appendChild(style);
}
_ensureShareSessionA11yCss();

// Extracted from AlloFlowANTI.txt (homework-qr).
function HomeworkQrDialogView(props) {
  if (props && typeof props.t === 'function') _alloS2PropT = props.t;
  const {
    BookOpen,
    ClipboardList,
    Copy,
    ExternalLink,
    Printer,
    Share2,
    SharedAssignmentActivityPanel,
    Trash2,
    X,
    addToast,
    copyToClipboard,
    createSelfContainedHomeworkLink,
    homeworkQrDialogRef,
    hostPackOnMailbox,
    mbBusy,
    mbConfig,
    printQrSheet,
    qrShareError,
    qrShareModal,
    qrShareMailbox,
    qrShareSvg,
    revokeHomeworkAssignment,
    setQrShareModal,
    t,
    testHomeworkAsStudent
  } = props;
  const delivery = qrShareModal.deliverySummary?.schemaVersion === 1 ? qrShareModal.deliverySummary : null;
  const conversionIds = delivery && Array.isArray(delivery.conversionResourceIds) ? delivery.conversionResourceIds : null;
  const canConvertSelection = !!conversionIds && conversionIds.length > 0 && conversionIds.length <= 25 && conversionIds.every(id => typeof id === 'string' && id.trim());
  const count = Number.isFinite(Number(qrShareModal.resourceCount)) ? Math.max(0, Math.trunc(Number(qrShareModal.resourceCount))) : 1;
  const readingRows = delivery && Array.isArray(delivery.readings) ? delivery.readings : [];
  const deliveryText = (key, fallback) => {
    const value = typeof t === 'function' ? t(key) : '';
    return value && value !== key ? value : fallback;
  };
  const fallbackQrDialogRef = React.useRef(null);
  const activeQrDialogRef = homeworkQrDialogRef || fallbackQrDialogRef;
  const [copiedHomeworkLink, setCopiedHomeworkLink] = React.useState(false);
  const copyTimerRef = React.useRef(null);
  const qrFocusBtn = 'transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2';
  React.useEffect(() => () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  }, []);
  React.useEffect(() => {
    const dialog = activeQrDialogRef && activeQrDialogRef.current;
    if (!dialog || typeof document === 'undefined') return undefined;
    _ensureShareSessionA11yCss();
    const trap = {
      root: dialog
    };
    const stack = typeof window !== 'undefined' ? window.__alloFocusTrapStack = window.__alloFocusTrapStack || [] : null;
    const prevFocus = document.activeElement;
    if (stack) stack.push(trap);
    const isTopTrap = () => {
      if (!stack || !stack.length) return true;
      const top = stack[stack.length - 1];
      return top === trap || top && top.root && top.root.contains(dialog);
    };
    const isolated = [];
    const overlayRoot = dialog.parentElement || dialog;
    const parent = overlayRoot.parentElement;
    if (parent) {
      Array.from(parent.children).forEach(sibling => {
        if (sibling === overlayRoot || sibling.tagName === 'SCRIPT' || sibling.tagName === 'STYLE') return;
        const hadInert = sibling.hasAttribute('inert');
        const ariaHidden = sibling.getAttribute('aria-hidden');
        isolated.push({
          sibling,
          hadInert,
          ariaHidden
        });
        try {
          sibling.setAttribute('inert', '');
          sibling.inert = true;
        } catch (_) {}
        try {
          sibling.setAttribute('aria-hidden', 'true');
        } catch (_) {}
      });
    }
    const scrollLock = typeof window !== 'undefined' ? window.__alloScrollLockState || (window.__alloScrollLockState = {
      count: 0,
      prev: ''
    }) : null;
    let scrollLocked = false;
    try {
      if (scrollLock) {
        if (scrollLock.count === 0) scrollLock.prev = document.body.style.overflow;
        scrollLock.count += 1;
        document.body.style.overflow = 'hidden';
        scrollLocked = true;
      }
    } catch (_) {}
    const getFocusable = () => Array.from(dialog.querySelectorAll('a[href], summary, button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(el => {
      if (el.disabled || el.getAttribute('aria-hidden') === 'true' || el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      const closedDetails = el.closest('details:not([open])');
      if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
      for (let cur = el; cur && cur !== dialog; cur = cur.parentElement) {
        const st = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(cur) : null;
        if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
      }
      return true;
    });
    const onKeyDown = event => {
      if (event.defaultPrevented) return;
      if (!isTopTrap()) return;
      if (event.key === 'Escape') {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        if (typeof setQrShareModal === 'function') setQrShareModal(null);
        return;
      }
      if (event.key !== 'Tab' || event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
      const items = getFocusable();
      if (!items.length) {
        event.preventDefault();
        try {
          dialog.focus({
            preventScroll: true
          });
        } catch (_) {}
        return;
      }
      const first = items[0],
        last = items[items.length - 1];
      if (event.shiftKey) {
        if (document.activeElement === first || document.activeElement === dialog || !dialog.contains(document.activeElement)) {
          event.preventDefault();
          try {
            last.focus({
              preventScroll: true
            });
          } catch (_) {}
        }
      } else if (document.activeElement === last || !dialog.contains(document.activeElement)) {
        event.preventDefault();
        try {
          first.focus({
            preventScroll: true
          });
        } catch (_) {}
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      try {
        if (scrollLocked && scrollLock) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) document.body.style.overflow = scrollLock.prev;
        }
      } catch (_) {}
      isolated.forEach(({
        sibling,
        hadInert,
        ariaHidden
      }) => {
        if (!sibling || !sibling.isConnected) return;
        if (!hadInert) {
          try {
            sibling.inert = false;
            sibling.removeAttribute('inert');
          } catch (_) {}
        }
        if (ariaHidden == null) {
          try {
            sibling.removeAttribute('aria-hidden');
          } catch (_) {}
        } else if (ariaHidden !== 'true') {
          try {
            sibling.setAttribute('aria-hidden', ariaHidden);
          } catch (_) {}
        }
      });
      const wasTopTrap = isTopTrap();
      if (stack) {
        const idx = stack.lastIndexOf(trap);
        if (idx >= 0) stack.splice(idx, 1);
      }
      if (wasTopTrap && prevFocus && prevFocus.isConnected && prevFocus !== document.body && prevFocus !== document.documentElement && typeof prevFocus.focus === 'function') {
        try {
          prevFocus.focus({
            preventScroll: true
          });
        } catch (_) {}
      }
    };
  }, [activeQrDialogRef, setQrShareModal]);
  return /*#__PURE__*/React.createElement("div", {
    ref: activeQrDialogRef,
    tabIndex: -1,
    "data-share-session-surface": "true",
    className: "bg-gradient-to-b from-violet-50 to-white rounded-3xl shadow-2xl border border-violet-200 p-6 text-center max-w-md w-full relative max-h-[90vh] overflow-y-auto",
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setQrShareModal(null),
    className: `absolute top-3 right-3 min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-600 hover:bg-slate-100 ${qrFocusBtn}`,
    "aria-label": t('common.close') || 'Close'
  }, /*#__PURE__*/React.createElement(X, {
    size: 20,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("div", {
    "aria-hidden": "true",
    className: "mx-auto mb-3 w-14 h-14 rounded-2xl bg-violet-700 text-white flex items-center justify-center shadow-lg shadow-violet-200"
  }, /*#__PURE__*/React.createElement(ClipboardList, {
    size: 28,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("div", {
    className: "inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-black uppercase tracking-wider text-amber-900 mb-2"
  }, /*#__PURE__*/React.createElement(BookOpen, {
    size: 13,
    "aria-hidden": "true"
  }), " ", t('share_collect.take_home_assignment') || 'Take-home assignment'), /*#__PURE__*/React.createElement("h2", {
    id: "alloflow-homework-qr-title",
    className: "text-2xl font-black text-slate-900 mb-1"
  }, qrShareModal.type === 'assignment-pack-hosted' ? deliveryText('share_collect.title_hosted', 'Hosted homework assignment') : qrShareModal.type === 'assignment-pack' ? deliveryText('share_collect.title_self_contained', 'Self-contained homework assignment') : deliveryText('share_collect.title_ready', 'Homework assignment ready')), /*#__PURE__*/React.createElement("p", {
    id: "alloflow-homework-qr-description",
    className: "text-sm font-bold text-violet-900 mb-1"
  }, qrShareModal.title), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mb-4"
  }, (count === 1 ? t('share_collect.teacher_prepared_resource_one') || '{count} teacher-prepared resource' : t('share_collect.teacher_prepared_resource_many') || '{count} teacher-prepared resources').replace('{count}', String(count)), " \xB7 ", qrShareModal.aiPolicy === 'student-byok' ? t('share_collect.personal_ai_optional') || 'Personal AI optional' : t('share_collect.student_ai_off') || 'Student AI off', " \xB7 ", t('share_collect.no_live_session') || 'No live session'), !qrShareModal.noQr && /*#__PURE__*/React.createElement("div", {
    className: "flex justify-center mb-4"
  }, /*#__PURE__*/React.createElement("div", {
    "data-allo-qr-preserve": "true",
    className: "bg-white border-2 border-violet-300 rounded-2xl p-3 w-52 h-52 flex items-center justify-center shadow-sm"
  }, qrShareSvg ? /*#__PURE__*/React.createElement("div", {
    role: "img",
    "aria-label": t('share_collect.homework_qr_aria') || 'Homework assignment QR code',
    className: "w-full h-full [&_svg]:w-full [&_svg]:h-full",
    dangerouslySetInnerHTML: {
      __html: qrShareSvg
    }
  }) : /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold text-violet-700 text-center"
  }, qrShareError ? deliveryText('share_collect.qr_unavailable_copy_link', 'QR unavailable - copy the homework link below') : deliveryText('share_collect.preparing_qr', 'Preparing homework QR...')))), qrShareModal.noQr && /*#__PURE__*/React.createElement("div", {
    className: "mb-4 bg-amber-50 p-3 rounded-xl border border-amber-200 text-left"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-amber-900 text-center"
  }, t('share_collect.this_activity_is_too_large_for') || 'This activity is too large for a scannable QR code. The link was copied — paste it into Google Classroom, email, or any message.')), Array.isArray(qrShareModal.resourceTitles) && qrShareModal.resourceTitles.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3 rounded-xl border border-slate-200 bg-white p-3 text-left"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-black uppercase tracking-wider text-slate-600 mb-1"
  }, t('share_collect.assignment_contents') || 'Assignment contents'), /*#__PURE__*/React.createElement("ul", {
    className: "text-xs text-slate-800 space-y-1"
  }, qrShareModal.resourceTitles.slice(0, 5).map((name, index) => /*#__PURE__*/React.createElement("li", {
    key: index,
    className: "break-words"
  }, index + 1, ". ", name))), qrShareModal.resourceTitles.length > 5 && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mt-1"
  }, "+", qrShareModal.resourceTitles.length - 5, " ", t('share_collect.more_resources') || 'more resources')), delivery && /*#__PURE__*/React.createElement("section", {
    "data-reading-delivery-summary": true,
    className: "mb-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-left",
    "aria-labelledby": "assignment-reading-summary-title"
  }, /*#__PURE__*/React.createElement("h3", {
    id: "assignment-reading-summary-title",
    className: "text-sm font-black text-indigo-950"
  }, deliveryText('share_collect.what_students_receive', 'What students receive')), delivery.contentsStatus && delivery.contentsStatus !== 'ready' && /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "mt-1 text-xs text-amber-900"
  }, deliveryText(delivery.contentsStatus === 'unavailable' ? 'share_collect.contents_unavailable' : 'share_collect.contents_pending', delivery.contentsStatus === 'unavailable' ? 'The reading contents could not be downloaded. Reconnect and reopen the link.' : 'The reading contents are awaiting download. Included resources have not been verified.')), delivery.openingTitle && /*#__PURE__*/React.createElement("p", {
    className: "mt-1 break-words text-xs text-slate-800"
  }, /*#__PURE__*/React.createElement("strong", null, deliveryText('share_collect.opens_first', 'Opens first:')), " ", delivery.openingTitle), readingRows.length > 0 && /*#__PURE__*/React.createElement("details", {
    className: "mt-2",
    open: true
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer text-xs font-bold text-indigo-900"
  }, deliveryText('share_collect.readings_and_word_supports', 'Readings and saved word supports')), /*#__PURE__*/React.createElement("ul", {
    className: "mt-2 max-h-48 space-y-2 overflow-y-auto text-xs text-slate-800"
  }, readingRows.map((reading, index) => /*#__PURE__*/React.createElement("li", {
    key: reading.id || index,
    className: "rounded-lg border border-indigo-100 bg-white p-2 break-words"
  }, /*#__PURE__*/React.createElement("p", {
    className: "font-bold"
  }, reading.title), reading.bodyStatus === 'unavailable' && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900",
    "data-reading-body-unavailable": true
  }, deliveryText('share_collect.reading_body_unavailable', 'This reading’s text could not be opened. Reopen the link or ask for a new copy.')), /*#__PURE__*/React.createElement("p", null, reading.form === 'original' ? deliveryText('share_collect.original_reading', 'Original reading') : reading.form === 'adapted' ? deliveryText('share_collect.adapted_companion', 'Adapted companion') : deliveryText('share_collect.reading_needs_review', 'Reading — check before sharing')), /*#__PURE__*/React.createElement("p", {
    className: ['unavailable', 'unverified'].includes(reading.originalStatus) ? 'font-semibold text-amber-900' : ''
  }, reading.originalStatus === 'included' ? reading.form === 'original' ? deliveryText('share_collect.original_included', 'Original text included.') : deliveryText('share_collect.matching_original_included', 'Matching original included.') : reading.originalStatus === 'captured' ? deliveryText('share_collect.original_captured_only', 'Original text is captured; a separate supported original is not included.') : reading.originalStatus === 'unavailable' ? deliveryText('share_collect.original_unavailable', 'Matching original unavailable in this link.') : deliveryText('share_collect.original_unverified', 'Original access could not be verified.')), /*#__PURE__*/React.createElement("p", null, Number.isInteger(reading.supportsCount) && reading.supportsCount >= 0 ? deliveryText('share_collect.saved_word_support_count', '{count} saved word supports.').replace('{count}', String(reading.supportsCount)) : deliveryText('share_collect.word_supports_unverified', 'Saved word supports could not be checked.')), ['partial', 'unavailable'].includes(reading.supportsStatus) && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.word_supports_partial', 'Some word supports are unavailable. Check the student view.')), reading.capabilities && /*#__PURE__*/React.createElement("div", {
    className: "mt-1 space-y-1",
    "data-reading-capabilities": true
  }, reading.form === 'adapted' && Number.isInteger(reading.capabilities.adaptedSupports?.activeCount) && /*#__PURE__*/React.createElement("p", null, deliveryText('share_collect.adapted_support_count', '{count} saved supports on the adapted text.').replace('{count}', String(reading.capabilities.adaptedSupports.activeCount))), reading.capabilities.adaptedSupports?.reason === 'stale-identity' && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.adapted_supports_stale', 'The adapted text changed. Its saved supports need review.')), reading.capabilities.adaptedSupports?.reason === 'not-shown' && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900",
    "data-adapted-help-hidden": true
  }, deliveryText('share_collect.adapted_supports_hidden', 'Word help on the adapted text is hidden, so students will not receive it. To include it, choose Show word help to students in the reader, then share again.')), reading.capabilities.adaptedSupports?.reason === 'validator-unavailable' && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.adapted_supports_unverified', 'Saved supports on the adapted text could not be checked.')), reading.capabilities.adaptedSupports?.inclusion === 'partial' && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.adapted_supports_partial', 'Some saved supports on the adapted text are unavailable.')), reading.capabilities.pictures?.reason === 'validator-unavailable' && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.reading_pictures_unverified', 'Some support pictures could not be checked.')), Number.isInteger(reading.capabilities.pictures?.includedCount) && /*#__PURE__*/React.createElement("p", null, deliveryText('share_collect.reading_picture_count', '{count} support pictures included.').replace('{count}', String(reading.capabilities.pictures.includedCount))), reading.capabilities.pictures?.omittedCount > 0 && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.reading_pictures_omitted', '{count} support pictures were omitted because of format or size limits.').replace('{count}', String(reading.capabilities.pictures.omittedCount))), /*#__PURE__*/React.createElement("p", {
    "data-reading-audio-capability": true,
    className: reading.capabilities.referenceAudio?.inclusion === 'omitted' ? 'text-amber-900' : ''
  }, reading.capabilities.referenceAudio?.inclusion === 'included' ? deliveryText('share_collect.reading_audio_included_unchecked', 'Saved reading audio is included. Playback on the student device has not been checked.') : reading.capabilities.referenceAudio?.inclusion === 'omitted' ? deliveryText('share_collect.reading_audio_omitted', 'Saved reading audio is not included in this link.') : deliveryText('share_collect.reading_audio_unverified', 'Saved reading audio could not be checked.')), reading.capabilities.citations?.inclusion === 'included' && /*#__PURE__*/React.createElement("p", null, deliveryText('share_collect.reading_references_included', 'The reading’s saved references are included.'))), reading.incomplete === true && /*#__PURE__*/React.createElement("p", {
    className: "text-amber-900"
  }, deliveryText('share_collect.reading_reduced', 'This reading was reduced for this link. Check the student view.')))))), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs text-slate-600"
  }, deliveryText('share_collect.packet_summary_scope', 'This describes the saved link. Use Test as student to check the reading experience.'))), /*#__PURE__*/React.createElement("div", {
    className: "mb-3 rounded-xl bg-violet-100 border border-violet-200 px-3 py-2 text-left"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-black text-violet-950"
  }, t('share_collect.students_scan_to_open_the_assignment') || 'Students scan to open the assignment on their own time.'), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-violet-800 mt-0.5"
  }, t('share_collect.this_qr_does_not_join_your') || 'This QR does not join your class, show a session code, or connect to live pacing.')), qrShareModal.type === 'assignment-pack-hosted' && qrShareModal.sharedActivity && /*#__PURE__*/React.createElement("details", {
    className: "mb-3 rounded-xl border border-sky-200 bg-sky-50 p-3 text-left"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer text-xs font-black text-sky-900"
  }, t('share_collect.manage_shared') || 'Manage shared', " ", qrShareModal.sharedActivity.type === 'rating' ? _alloS2T("share_surfaces.ui.class_rating", "class rating") : qrShareModal.sharedActivity.type === 'survey' ? 'survey' : qrShareModal.sharedActivity.type === 'poll' ? _alloS2T("share_surfaces.ui.class_poll", "class poll") : qrShareModal.sharedActivity.type === 'discussion' ? _alloS2T("share_surfaces.ui.class_discussion", "class discussion") : qrShareModal.sharedActivity.type === 'exit-ticket' ? _alloS2T("share_surfaces.ui.exit_ticket", "exit ticket") : qrShareModal.sharedActivity.type === 'question_board' ? _alloS2T("share_surfaces.ui.question_board", "question board") : qrShareModal.sharedActivity.type === 'availability' ? _alloS2T("share_surfaces.ui.availability_poll", "availability poll") : qrShareModal.sharedActivity.type === 'signup' ? 'sign-up sheet' : 'class Word Cloud'), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs leading-relaxed text-sky-800"
  }, qrShareModal.sharedActivity.type === 'rating' ? _alloS2T("share_surfaces.ui.students_rate_on_their_own_time", "Students rate on their own time. Only the anonymous distribution appears after the participation threshold.") : qrShareModal.sharedActivity.type === 'poll' ? _alloS2T("share_surfaces.ui.students_vote_on_their_own_time", "Students vote on their own time. Results update as learners submit responses.") : qrShareModal.sharedActivity.type === 'exit-ticket' ? _alloS2T("share_surfaces.ui.students_complete_the_exit_ticket_on", "Students complete the exit ticket on their own time. Open this section later from Recent homework links to review responses.") : qrShareModal.sharedActivity.type === 'availability' || qrShareModal.sharedActivity.type === 'signup' ? _alloS2T("share_surfaces.ui.participants_choose_options_on_their_own", "Participants choose options on their own time. Open this section later from Recent homework links to review selections.") : _alloS2T("share_surfaces.ui.students_contribute_on_their_own_time", "Students contribute on their own time. Open this section later from Recent homework links to approve or hide entries.")), /*#__PURE__*/React.createElement("div", {
    className: "mt-3"
  }, qrShareMailbox ? /*#__PURE__*/React.createElement(SharedAssignmentActivityPanel, {
    mode: "teacher",
    activity: qrShareModal.sharedActivity,
    mailbox: qrShareMailbox,
    admin: qrShareMailbox.admin,
    addToast: addToast
  }) : /*#__PURE__*/React.createElement("p", {
    role: "status",
    className: "text-xs text-slate-700"
  }, deliveryText('share_collect.reconnect_original_mailbox', 'Reconnect the Class Mailbox used for this assignment to view or manage its activity.')))), /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "text-xs text-slate-600 mb-3"
  }, qrShareModal.noQr ? deliveryText('share_collect.link_ready', 'Homework link ready') : qrShareSvg ? t('share_collect.ready_to_scan') || 'Ready to scan' : qrShareError ? t('share_collect.qr_unavailable_use_link') || 'QR unavailable - use the link below' : t('share_collect.validating_qr_code') || 'Validating QR code...', " \xB7 ", (t('share_collect.expires_on') || 'Expires {date}.').replace('{date}', qrShareModal.expiresAt ? new Date(qrShareModal.expiresAt).toLocaleDateString() : t('share_collect.expires_default_window') || '14 days after creation')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-homework-link-action": "copy",
    onClick: () => {
      if (typeof copyToClipboard === 'function') copyToClipboard(qrShareModal.url);
      setCopiedHomeworkLink(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedHomeworkLink(false), 2200);
    },
    className: `w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold rounded-lg p-2 break-all border ${qrFocusBtn} ${copiedHomeworkLink ? 'text-emerald-950 bg-emerald-100 border-emerald-400' : 'text-violet-900 hover:text-violet-950 bg-violet-100 border-violet-300 hover:border-violet-500'}`
  }, copiedHomeworkLink ? deliveryText('share_collect.link_copied_button', 'Link copied!') : qrShareModal.type === 'assignment-pack-hosted' ? deliveryText('share_collect.copy_hosted_link', 'Copy hosted homework link') : qrShareModal.type === 'assignment-pack' ? deliveryText('share_collect.copy_self_contained_link', 'Copy self-contained link') : deliveryText('share_collect.copy_homework_link', 'Copy homework link'), " ", /*#__PURE__*/React.createElement(Copy, {
    size: 12,
    "aria-hidden": "true"
  })), copiedHomeworkLink && /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "sr-only"
  }, deliveryText('share_collect.link_copied_announce', 'Homework link copied to clipboard.')), /*#__PURE__*/React.createElement("input", {
    "aria-label": t('share_collect.link_aria') || 'Selectable homework link',
    readOnly: true,
    value: qrShareModal.url || '',
    onFocus: event => event.target.select(),
    className: "mt-2 min-h-11 w-full rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-violet-600"
  }), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 grid grid-cols-2 gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-homework-link-action": "test",
    onClick: testHomeworkAsStudent,
    className: `flex min-h-11 items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 p-2 text-xs font-bold text-emerald-900 hover:border-emerald-500 ${qrFocusBtn}`
  }, t('share_collect.test_as_student') || 'Test as student', " ", /*#__PURE__*/React.createElement(ExternalLink, {
    size: 12,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-homework-link-action": "print",
    onClick: () => printQrSheet(qrShareSvg, 'AlloFlow homework assignment', qrShareModal.title, `${deliveryText('share_collect.print_sheet_resources', 'Teacher-prepared resources')} · ${qrShareModal.aiPolicy === 'student-byok' ? deliveryText('share_collect.personal_ai_optional', 'Personal AI optional') : deliveryText('share_collect.student_ai_off', 'Student AI off')} · ${deliveryText('share_collect.no_live_session', 'No live session')}`),
    disabled: !qrShareSvg,
    className: `flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white p-2 text-xs font-bold text-slate-800 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-50 ${qrFocusBtn}`
  }, t('share_collect.print_qr') || 'Print QR', " ", /*#__PURE__*/React.createElement(Printer, {
    size: 12,
    "aria-hidden": "true"
  }))), qrShareModal.type !== 'assignment-pack' && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: revokeHomeworkAssignment,
    className: `w-full min-h-11 mt-2 flex items-center justify-center gap-2 text-xs font-bold text-red-800 bg-red-50 border border-red-300 hover:border-red-500 rounded-lg p-2 ${qrFocusBtn}`
  }, t('share_collect.revoke_homework_link') || 'Revoke homework link', " ", /*#__PURE__*/React.createElement(Trash2, {
    size: 12,
    "aria-hidden": "true"
  })), qrShareModal.type === 'assignment-pack' && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-amber-800 mt-2"
  }, t('share_collect.self_contained_links_cannot_be_remotely') || 'Self-contained links cannot be remotely revoked; their built-in expiration still applies.'), (qrShareModal.type === 'assignment' || qrShareModal.type === 'assignment-pack') && (() => {
    const buildConversionOptions = isHosted => {
      const opts = isHosted ? {
        includeSharedActivity: Boolean(qrShareModal.sharedActivity),
        aiPolicy: qrShareModal.aiPolicy === 'student-byok' ? 'student-byok' : 'off'
      } : {
        aiPolicy: qrShareModal.aiPolicy === 'student-byok' ? 'student-byok' : 'off'
      };
      ['dueAt', 'assessmentMode', 'classId', 'assignmentId'].forEach(k => {
        if (qrShareModal[k] != null && qrShareModal[k] !== '') opts[k] = qrShareModal[k];
      });
      if (qrShareModal.researchMeta != null) opts.researchMeta = qrShareModal.researchMeta;
      if (qrShareModal.sharedActivity != null) opts.sharedActivity = qrShareModal.sharedActivity;
      return opts;
    };
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
      className: "mt-2 text-xs text-slate-600"
    }, canConvertSelection ? deliveryText('share_collect.convert_saved_selection', 'Another link type uses the current saved versions of these resources and keeps this link’s student AI setting.') : deliveryText('share_collect.reselect_for_conversion', 'To create another link type, select the resources again in History. This saved link does not have a reusable selection.')), qrShareModal.type === 'assignment' && /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => {
        if (canConvertSelection) createSelfContainedHomeworkLink(conversionIds.slice(), buildConversionOptions(false));
      },
      disabled: !canConvertSelection,
      className: `w-full min-h-11 mt-2 flex items-center justify-center gap-2 text-xs font-bold text-emerald-800 hover:text-emerald-900 bg-emerald-50 border border-emerald-300 hover:border-emerald-400 rounded-lg p-2 disabled:opacity-60 disabled:cursor-not-allowed ${qrFocusBtn}`
    }, t('share_collect.make_self_contained_version_no_accounts') || 'Make self-contained version (no accounts needed)', " ", /*#__PURE__*/React.createElement(Share2, {
      size: 12,
      "aria-hidden": "true"
    })), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => {
        if (canConvertSelection) hostPackOnMailbox(conversionIds.slice(), buildConversionOptions(true));
      },
      disabled: mbBusy || !canConvertSelection,
      className: `w-full min-h-11 mt-2 flex items-center justify-center gap-2 text-xs font-bold text-indigo-800 hover:text-indigo-900 bg-indigo-50 border border-indigo-300 hover:border-indigo-400 rounded-lg p-2 disabled:opacity-60 ${qrFocusBtn}`
    }, mbBusy ? deliveryText('share_collect.uploading_to_mailbox', 'Uploading to your mailbox…') : deliveryText('share_collect.host_on_mailbox', 'Host on Class Mailbox (small QR, images OK)'), " ", /*#__PURE__*/React.createElement(Share2, {
      size: 12,
      "aria-hidden": "true"
    })));
  })(), qrShareModal.type === 'assignment-pack-hosted' ? /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mt-3"
  }, t('share_collect.the_activity_images_included_is_stored') || 'The activity (images included) is stored in YOUR Google Drive via your Class Mailbox — students need no account, and', " ", qrShareModal.aiPolicy === 'student-byok' ? deliveryText('share_collect.may_connect_own_ai', 'may connect their own AI provider for that tab') : deliveryText('share_collect.ai_stays_off', 'AI stays off'), ". ", deliveryText('share_collect.delete_from_drive_folder', 'Delete it any time from the "AlloFlow Class Mailbox" Drive folder.')) : qrShareModal.type === 'assignment-pack' ? /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mt-3"
  }, t('share_collect.the_whole_activity_travels_inside_the') || 'The whole activity travels inside the link — students need no account, nothing is stored online, and', " ", qrShareModal.aiPolicy === 'student-byok' ? deliveryText('share_collect.they_may_connect_own_ai', 'they may connect their own AI provider for that tab') : deliveryText('share_collect.ai_stays_off', 'AI stays off'), ".", typeof qrShareModal.sizeChars === 'number' ? ' ' + deliveryText('share_collect.link_size_kb', 'Link size about {kb} KB.').replace('{kb}', String(Math.max(1, Math.round(qrShareModal.sizeChars / 1024)))) + (qrShareModal.sizeChars > 8000 ? ' ' + deliveryText('share_collect.long_link_warning', 'Very long links can be cut off by some apps. Google Classroom and email handle them well.') : '') : '') : /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mt-3"
  }, qrShareModal.aiPolicy === 'student-byok' ? deliveryText('share_collect.students_open_personal_ai', 'Students open teacher-prepared resources and may connect their own AI provider for that tab.') : deliveryText('share_collect.students_open_ai_off', 'Students open teacher-prepared resources with AI generation off.')));
}
// Extracted from AlloFlowANTI.txt (class-mailbox-setup).
function ClassMailboxSetupView(props) {
  if (props && typeof props.t === 'function') _alloS2PropT = props.t;
  const {
    pendingMailboxShare,
    cancelPendingMailboxShare,
    closeMailboxSetup,
    ClipboardList,
    Copy,
    ExternalLink,
    Eye,
    EyeOff,
    FolderDown,
    Maximize,
    Printer,
    Sparkles,
    X,
    addDirectionsToPack,
    alloPersistMailboxConfig,
    closeAllMailboxSessions,
    connectMailbox,
    copyMailboxScriptSource,
    copyToClipboard,
    deriveDirectionsDraft,
    directionsDeriving,
    exportMailboxConfig,
    importMailboxConfig,
    mailboxScriptState,
    mbAdminInput,
    mbBusy,
    mbConfig,
    mbDirectionsDraft,
    mbHwEvidence,
    mbLive,
    mbMode,
    mbNow,
    mbQrSvg,
    mbQrError = false,
    mbResumable,
    mbRoster,
    mbShowAdmin,
    mbStatus,
    mbUrlInput,
    openStudentQrPreview,
    printQrSheet,
    requestEndLiveSession,
    resumeMailboxLiveSession,
    retryMailboxScriptSource,
    rotateMailboxAdmin,
    sendPackHome,
    setMbAdminInput,
    setMbConfig,
    setMbDirectionsDraft,
    setMbMode,
    setMbPanelOpen,
    setMbResumable,
    setMbShowAdmin,
    setMbStatus,
    setMbUrlInput,
    setShowDirectionsComposer,
    setShowSessionModal,
    shareFullPackToMailbox,
    startMailboxLiveSession,
    t
  } = props;
  const tx = (key, fallback) => {
    const value = typeof t === 'function' ? t(key) : '';
    return value && value !== key ? value : fallback;
  };
  const ownerManifest = "{\n  \"timeZone\": \"America/New_York\",\n  \"dependencies\": {},\n  \"exceptionLogging\": \"STACKDRIVER\",\n  \"runtimeVersion\": \"V8\",\n  \"webapp\": {\n    \"access\": \"ANYONE_ANONYMOUS\",\n    \"executeAs\": \"USER_DEPLOYING\"\n  },\n  \"oauthScopes\": [\n    \"https://www.googleapis.com/auth/userinfo.email\",\n    \"https://www.googleapis.com/auth/drive.file\",\n    \"https://www.googleapis.com/auth/script.external_request\"\n  ]\n}";
  const closeSetup = typeof closeMailboxSetup === 'function' ? closeMailboxSetup : () => setMbPanelOpen(false);
  const connectionButtonRef = React.useRef(null);
  const closeButtonRef = React.useRef(null);
  const restoreFocusAfterCancelRef = React.useRef(false);
  const [confirmRotateToken, setConfirmRotateToken] = React.useState(false);
  const [confirmForgetMailbox, setConfirmForgetMailbox] = React.useState(false);
  const [copiedState, setCopiedState] = React.useState({
    kind: '',
    message: ''
  });
  const copiedTimerRef = React.useRef(null);
  const mbFocusBtn = 'transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2';
  React.useEffect(() => () => {
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
  }, []);
  const copyWithFeedback = (value, kind, message) => {
    if (typeof copyToClipboard === 'function') copyToClipboard(value);
    setCopiedState({
      kind,
      message
    });
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = setTimeout(() => setCopiedState({
      kind: '',
      message: ''
    }), 2200);
  };
  React.useEffect(() => {
    _ensureShareSessionA11yCss();
  }, []);
  React.useEffect(() => {
    if (restoreFocusAfterCancelRef.current && !pendingMailboxShare) {
      restoreFocusAfterCancelRef.current = false;
      const button = connectionButtonRef.current;
      (button && !button.disabled ? button : closeButtonRef.current)?.focus();
    }
  }, [pendingMailboxShare]);
  const cancelWaitingShare = () => {
    restoreFocusAfterCancelRef.current = true;
    cancelPendingMailboxShare?.();
  };
  const connectLabel = mbBusy ? pendingMailboxShare ? tx('mailbox.connecting_pending', 'Connecting…') : tx('mailbox.testing_connection', 'Testing…') : pendingMailboxShare ? tx('mailbox.connect_and_share', 'Connect and share') : tx('mailbox.connect_self_test', 'Connect & self-test');
  return /*#__PURE__*/React.createElement("div", {
    "data-share-session-surface": "true",
    className: "bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full relative text-left max-h-[90vh] overflow-y-auto",
    onClick: e => e.stopPropagation(),
    onKeyDown: event => {
      if (event.key === 'Escape' && (confirmRotateToken || confirmForgetMailbox)) {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        event.stopPropagation();
        setConfirmRotateToken(false);
        setConfirmForgetMailbox(false);
      }
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    ref: closeButtonRef,
    onClick: closeSetup,
    className: `absolute top-3 right-3 min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-600 hover:bg-slate-100 ${mbFocusBtn}`,
    "aria-label": t('common.close') || 'Close'
  }, /*#__PURE__*/React.createElement(X, {
    size: 20,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("h2", {
    className: "pr-10 text-xl font-black text-slate-900 mb-1"
  }, t('mailbox.live_class_without_accounts') || 'Live class without accounts', " ", /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 rounded px-1.5 py-0.5 align-middle"
  }, "beta")), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mb-3"
  }, t('mailbox.runs_from_a_google_apps_script') || 'Runs from a Google Apps Script project that you create and control. Students use codenames and scan a QR without signing into Google. Live state is temporary; hosted homework and completed mailbox submissions are saved in your private Drive folder.'), pendingMailboxShare && /*#__PURE__*/React.createElement("section", {
    "data-pending-mailbox-share": true,
    "aria-labelledby": "mailbox-pending-share-title",
    className: "mb-4 rounded-xl border-2 border-indigo-300 bg-indigo-50 p-3 text-left"
  }, /*#__PURE__*/React.createElement("h3", {
    id: "mailbox-pending-share-title",
    className: "text-sm font-black text-indigo-950"
  }, tx('mailbox.waiting_to_share', 'Waiting to share')), /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    className: "mt-1 break-words text-sm font-bold text-slate-900"
  }, pendingMailboxShare.title), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs text-slate-700"
  }, tx('mailbox.pending_resource_count', 'Resources: {count}').replace('{count}', String(pendingMailboxShare.resourceCount ?? 0)), " \xB7 ", pendingMailboxShare.aiPolicy === 'student-byok' ? tx('share_collect.personal_ai_optional', 'Personal AI optional') : tx('share_collect.student_ai_off', 'Student AI off')), pendingMailboxShare.sharedActivityTitle && /*#__PURE__*/React.createElement("p", {
    className: "mt-1 break-words text-xs text-slate-700"
  }, tx('mailbox.pending_shared_activity', 'Shared activity:'), " ", pendingMailboxShare.sharedActivityTitle), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs leading-relaxed text-indigo-950"
  }, tx('mailbox.pending_share_explanation', 'Connect to upload this prepared assignment. Closing setup cancels the pending share.')), mbConfig && Number(mbConfig.v || 0) < pendingMailboxShare.requiredMailboxVersion && /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs font-semibold text-amber-900"
  }, tx('mailbox.pending_needs_update', 'Update the mailbox script to v{version} or newer before sharing.').replace('{version}', String(pendingMailboxShare.requiredMailboxVersion))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: cancelWaitingShare,
    className: `mt-3 min-h-11 w-full rounded-lg border border-indigo-300 bg-white px-3 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-100 ${mbFocusBtn}`
  }, tx('mailbox.cancel_pending_share', 'Cancel pending share')), mbConfig && /*#__PURE__*/React.createElement("button", {
    type: "button",
    ref: connectionButtonRef,
    onClick: connectMailbox,
    disabled: mbBusy,
    className: `mt-2 min-h-11 w-full rounded-lg bg-indigo-600 p-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60 ${mbFocusBtn}`
  }, connectLabel)), /*#__PURE__*/React.createElement("div", {
    className: "space-y-2 mb-4"
  }, /*#__PURE__*/React.createElement("details", {
    className: "rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer font-black"
  }, t('mailbox.why_might_google_say_unverified_app') || 'Why might Google say “unverified app” or “unsafe”?'), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 space-y-2 leading-relaxed"
  }, /*#__PURE__*/React.createElement("p", null, t('mailbox.google_can_show_this_warning_because') || 'Google can show this warning because a script you create for yourself is an unpublished OAuth app, not because Google has identified this mailbox as malware. The warning is still meaningful: continue only when', " ", /*#__PURE__*/React.createElement("b", null, t('mailbox.you_created_this_apps_script_project') || 'you created this Apps Script project'), t('mailbox.pasted_code_from_the_alloflow_copy') || ', pasted code from the AlloFlow copy shown here, and recognize the Google account and project name. Cancel if the prompt is unexpected or belongs to someone else.'), /*#__PURE__*/React.createElement("p", null, t('mailbox.the_script_requests_google_drive_access') || 'The script requests Google Drive access to create the private “AlloFlow Class Mailbox” folder for hosted activities, admin-token recovery, and student submissions. You can review the code before authorizing and revoke access later from your Google Account connections.'), /*#__PURE__*/React.createElement("a", {
    href: "https://developers.google.com/apps-script/guides/services/authorization",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "font-bold text-amber-900 underline underline-offset-2"
  }, t('mailbox.google_s_apps_script_authorization_explanation') || 'Google’s Apps Script authorization explanation'))), /*#__PURE__*/React.createElement("details", {
    className: "rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-950"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer font-black"
  }, t('mailbox.k_12_privacy_ferpa_checklist_is') || 'K–12 privacy / FERPA checklist: is this appropriate for my class?'), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 space-y-2 leading-relaxed"
  }, /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("b", null, t('mailbox.a_google_account_alone_does_not') || 'A Google account alone does not make a workflow FERPA-compliant.'), " ", t('mailbox.use_a_school_managed_google_workspace') || 'Use a school-managed Google Workspace for Education account when available, confirm that Apps Script and this workflow are approved by your school or district, and follow local consent, records, security, and retention policies. If your administrator blocks “Anyone” web apps, ask IT rather than bypassing that control with a personal account.'), /*#__PURE__*/React.createElement("ul", {
    className: "list-disc ml-4 space-y-1"
  }, /*#__PURE__*/React.createElement("li", null, t('mailbox.use_student_codenames_do_not_ask') || 'Use student codenames; do not ask students to enter names, emails, disability information, or other unnecessary identifiers.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.treat_each_qr_link_as_a') || 'Treat each QR/link as a classroom invitation: anyone who receives it can attempt to join or submit until it expires.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.keep_the_admin_token_private_rotate') || 'Keep the admin token private, rotate it if exposed, and delete submission/homework files from Drive according to district retention rules.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.use_only_for_students_and_purposes') || 'Use only for students and purposes approved by your school. This checklist is practical guidance, not a legal determination.')), /*#__PURE__*/React.createElement("a", {
    href: "https://studentprivacy.ed.gov/frequently-asked-questions",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "font-bold text-indigo-900 underline underline-offset-2"
  }, t('mailbox.u_s_department_of_education_student') || 'U.S. Department of Education student-privacy FAQ'))), /*#__PURE__*/React.createElement("details", {
    className: "rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer font-black"
  }, t('mailbox.what_is_stored_where_and_for') || 'What is stored, where, and for how long?'), /*#__PURE__*/React.createElement("ul", {
    className: "mt-2 list-disc ml-4 space-y-1 leading-relaxed"
  }, /*#__PURE__*/React.createElement("li", null, t('mailbox.live_messages_and_class_state_bounded') || 'Live messages and class state: bounded Apps Script cache, normally expiring within 45 minutes to 6 hours and eligible for earlier eviction.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.session_recovery_marker_and_random_secret') || 'Session recovery marker and random secret: Script Properties for at most 6 hours.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.hosted_homework_and_completed_mailbox_submission') || 'Hosted homework and completed mailbox submissions: ordinary files in your private “AlloFlow Class Mailbox” Drive folder until you delete them.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.admin_token_recovery_note_the_same') || 'Admin-token recovery note: the same private Drive folder. It is never placed in a student QR.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.no_mailbox_content_is_stored_on') || 'No mailbox content is stored on an AlloFlow-operated server.'))), /*#__PURE__*/React.createElement("details", {
    className: "rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer font-black"
  }, t('mailbox.how_do_student_saving_and_submissions') || 'How do student saving and submissions work in each mode?'), /*#__PURE__*/React.createElement("ul", {
    className: "mt-2 list-disc ml-4 space-y-1 leading-relaxed"
  }, /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, t('mailbox.mailbox_live_session_or_mailbox_hosted') || 'Mailbox live session or mailbox-hosted homework:'), " ", t('mailbox.save_submit_uploads_json') || 'Save & Submit uploads the complete student-work JSON automatically to your private Drive mailbox folder. If delivery fails, the student receives a backup download instead.'), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, t('mailbox.standard_firebase_live_session') || 'Standard Firebase live session:'), " ", t('mailbox.live_quiz_answer_content_travels_peer') || 'live quiz answer content travels peer-to-peer to the teacher. If that connection is unavailable, only a content-free submission receipt syncs and the answer remains unscored. Progress signals and supported activity metadata sync during the session; the complete portfolio is not retained as a permanent Firebase record.'), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, t('mailbox.self_contained_non_live_homework') || 'Self-contained/non-live homework:'), " ", t('mailbox.work_stays_on_the_student_device') || 'work stays on the student device until they download the submission file and send it through your approved LMS, email, or other school workflow.'), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("b", null, t('mailbox.teacher_review') || 'Teacher review:'), " ", t('mailbox.open_drive_alloflow_class_mailbox_download') || 'open AlloFlow’s Submission Inbox and click “Get submissions from Class Mailbox” to collect student submissions directly (or import downloaded files from your “AlloFlow Class Mailbox” Drive folder), then review and grade them.')))), !mbConfig && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-700 mb-2 font-bold"
  }, t('mailbox.one_time_setup_about_3_5') || 'One-time setup (about 3–5 minutes):'), /*#__PURE__*/React.createElement("ol", {
    className: "text-xs text-slate-600 list-decimal ml-4 space-y-1.5 mb-3"
  }, /*#__PURE__*/React.createElement("li", null, t('mailbox.sign_into_the') || 'Sign into the', " ", /*#__PURE__*/React.createElement("b", null, t('mailbox.school_managed_google_account') || 'school-managed Google account'), " ", t('mailbox.that_should_own_the_mailbox_and') || 'that should own the mailbox and confirm this use is allowed by your school or district.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.copy_and_review_the_mailbox_script') || 'Copy and review the mailbox script:', " ", /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: copyMailboxScriptSource,
    disabled: mailboxScriptState.status !== 'ready',
    "aria-busy": mailboxScriptState.status === 'loading',
    className: "font-bold text-indigo-700 underline underline-offset-2 disabled:cursor-wait disabled:text-slate-500"
  }, mailboxScriptState.status === 'loading' ? _alloS2T("share_surfaces.ui.preparing_script_code", "preparing script code…") : mailboxScriptState.status === 'error' ? _alloS2T("share_surfaces.ui.script_unavailable", "script unavailable") : _alloS2T("share_surfaces.ui.copy_script_code", "copy script code")), mailboxScriptState.status === 'error' && /*#__PURE__*/React.createElement(React.Fragment, null, " (", /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: retryMailboxScriptSource,
    className: "font-bold text-indigo-700 underline underline-offset-2"
  }, t('mailbox.retry_loading') || 'retry loading'), ")"), " ", t('mailbox.or') || '(or', " ", /*#__PURE__*/React.createElement("a", {
    href: "https://alloflow-cdn.pages.dev/apps_script/session_mailbox/Code.gs",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "font-bold text-indigo-700 underline underline-offset-2"
  }, t('mailbox.view_the_same_source_online') || 'view the same source online'), "). ", tx('mailbox.auto_token_note', 'A private admin token is automatically baked into the copied script and pre-filled below.')), /*#__PURE__*/React.createElement("li", null, t('mailbox.open') || 'Open', " ", /*#__PURE__*/React.createElement("a", {
    href: "https://script.new",
    target: "_blank",
    rel: "noopener noreferrer",
    className: "font-mono font-bold text-indigo-700 underline underline-offset-2"
  }, "script.new"), t('mailbox.paste_over_the_starter_code_name') || ' in the same account. Code.gs opens with a few starter lines: click inside it, press Ctrl+A (Cmd+A on a Mac) to select them all, paste the copied script over them, and save with Ctrl+S. Click “Untitled project” at the top to name it “AlloFlow Class Mailbox.”'), /*#__PURE__*/React.createElement("li", null, t('mailbox.choose_deploy_new_deployment_web_app') || 'Choose Deploy → New deployment → Web app → Execute as', " ", /*#__PURE__*/React.createElement("b", null, "Me"), " ", t('mailbox.access') || '→ access', " ", /*#__PURE__*/React.createElement("b", null, t('mailbox.anyone') || 'Anyone'), " ", t('mailbox.deploy_review_the_authorization_prompt_if') || '→ Deploy. Review the authorization prompt; if Google shows the unpublished-app warning, use the explanation above before deciding whether to continue.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.copy_the_web_app_url_ending') || 'Copy the web app URL ending in', " ", /*#__PURE__*/React.createElement("b", null, "/exec"), t('mailbox.paste_it_below_then_run_the') || ', paste it below, then run the self-test.')), /*#__PURE__*/React.createElement("details", {
    className: "mb-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-700"
  }, /*#__PURE__*/React.createElement("summary", {
    className: "cursor-pointer font-bold text-slate-800"
  }, tx('mailbox.optional_it_setup', 'Optional for school IT: narrow Drive permissions (appsscript.json) or manual editor setup')), /*#__PURE__*/React.createElement("ul", {
    className: "mt-2 list-disc ml-4 space-y-1.5 leading-relaxed"
  }, /*#__PURE__*/React.createElement("li", null, tx('mailbox.owner_manifest_setup', 'In Project Settings, enable Show appsscript.json manifest file. Replace that file with this manifest and save:'), " ", /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => copyToClipboard(ownerManifest),
    className: "font-bold text-indigo-700 underline underline-offset-2"
  }, tx('mailbox.copy_owner_manifest', 'copy manifest'))), /*#__PURE__*/React.createElement("li", null, tx('mailbox.owner_editor_setup', 'In the Apps Script editor, select setupMailboxOwner and click Run as the account deploying the script. Review the permission request, including email identity. Setup preserves an existing admin token.')), /*#__PURE__*/React.createElement("li", null, tx('mailbox.owner_token_setup', 'Copy admin from Project Settings > Script properties into the Admin token field below. Keep it private. Public web requests cannot create a token.')))), /*#__PURE__*/React.createElement("input", {
    value: mbUrlInput,
    onChange: e => setMbUrlInput(e.target.value),
    placeholder: "https://script.google.com/macros/s/\u2026/exec",
    className: "min-h-11 w-full text-xs border border-slate-300 rounded-lg p-2 mb-2 font-mono placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600",
    "aria-label": t('mailbox.webapp_url_aria') || 'Class Mailbox web app URL'
  }), /*#__PURE__*/React.createElement("input", {
    type: "password",
    autoComplete: "off",
    spellCheck: false,
    value: mbAdminInput,
    onChange: e => setMbAdminInput(e.target.value),
    placeholder: tx('mailbox.owner_admin_token_placeholder', 'Admin token (auto-filled when you copy script code, or paste existing)'),
    className: "min-h-11 w-full text-xs border border-slate-300 rounded-lg p-2 mb-2 font-mono placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600",
    "aria-label": tx('mailbox.owner_admin_token_aria', 'Class Mailbox admin token')
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    ref: connectionButtonRef,
    onClick: connectMailbox,
    disabled: mbBusy,
    className: `w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg p-2.5 disabled:opacity-60 ${mbFocusBtn}`
  }, connectLabel), typeof importMailboxConfig === 'function' && /*#__PURE__*/React.createElement("div", {
    className: "mt-2.5 flex flex-col items-center gap-1 border-t border-slate-200 pt-2"
  }, /*#__PURE__*/React.createElement("label", {
    className: "cursor-pointer text-center text-xs font-bold text-sky-700 underline underline-offset-2 hover:text-sky-900"
  }, t('mailbox.restore_from_a_file') || 'Restore from a file', /*#__PURE__*/React.createElement("input", {
    type: "file",
    accept: "application/json,.json",
    className: "sr-only",
    onChange: event => {
      const file = event.target.files && event.target.files[0];
      event.target.value = '';
      importMailboxConfig(file);
    }
  })), /*#__PURE__*/React.createElement("p", {
    className: "text-center text-xs leading-relaxed text-slate-600"
  }, t('mailbox.the_saved_file_holds_an_access') || 'The saved file holds an access key for your mailbox. Keep it somewhere you would keep a password, and it will restore this setup on another device or after storage is cleared.'))), mbConfig && Number(mbConfig.v) > 0 && Number(mbConfig.v) < 34 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3 bg-amber-50 border-2 border-amber-200 rounded-xl p-3",
    "data-mailbox-update-notice": mbConfig.v
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-bold text-amber-800 mb-2"
  }, t('mailbox.your_mailbox_script_is_v') || 'Your mailbox script is v', mbConfig.v, ". ", Number(mbConfig.v) < 28 ? tx('mailbox.owner_update_v28', 'Update to v28 to require owner-verified setup and prevent public first-caller enrollment. Existing tokens, Drive files and classroom data are preserved. Keep the same deployment URL:') : Number(mbConfig.v) < 29 ? tx('mailbox.update_v29_pickup', 'Update to v29 so the Submission Inbox can collect student submissions from the mailbox, with no Drive downloads. Existing tokens, Drive files and classroom data are preserved. Keep the same deployment URL:') : tx('mailbox.update_v30_fixes', 'Update to v34 for simplified preconfigured admin setup plus security and privacy fixes. Existing tokens, Drive files and classroom data are preserved. Keep the same deployment URL:').replace(/\bv30\b/g, 'v34')), /*#__PURE__*/React.createElement("ol", {
    className: "list-decimal list-inside text-xs text-amber-900 space-y-1"
  }, /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: copyMailboxScriptSource,
    disabled: mailboxScriptState.status !== 'ready',
    "aria-busy": mailboxScriptState.status === 'loading',
    className: "font-bold underline underline-offset-2 disabled:cursor-wait disabled:text-amber-700"
  }, mailboxScriptState.status === 'loading' ? _alloS2T("share_surfaces.ui.preparing_the_updated_script", "Preparing the updated script…") : mailboxScriptState.status === 'error' ? _alloS2T("share_surfaces.ui.updated_script_unavailable", "Updated script unavailable") : _alloS2T("share_surfaces.ui.copy_the_updated_script", "Copy the updated script")), mailboxScriptState.status === 'error' && /*#__PURE__*/React.createElement(React.Fragment, null, " (", /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: retryMailboxScriptSource,
    className: "font-bold underline underline-offset-2"
  }, t('mailbox.retry_loading') || 'retry loading'), ")"), " ", t('mailbox.and_paste_it_over_the_old') || 'and paste it over the old code in your Apps Script project (script.google.com → your AlloFlow Class Mailbox).'), Number(mbConfig.v) < 28 && /*#__PURE__*/React.createElement("li", null, tx('mailbox.owner_update_setup', 'Update appsscript.json using the manifest below, then run setupMailboxOwner in the editor as the deploying owner. Reuse the existing admin token from Script properties.'), " ", /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => copyToClipboard(ownerManifest),
    className: "font-bold underline underline-offset-2"
  }, tx('mailbox.copy_owner_manifest', 'copy manifest'))), /*#__PURE__*/React.createElement("li", null, t('mailbox.deploy_manage_deployments_pencil_icon_version') || 'Deploy → Manage deployments → pencil icon → Version:', " ", /*#__PURE__*/React.createElement("b", null, t('mailbox.new_version') || 'New version'), " ", t('mailbox.deploy') || '→ Deploy.'), /*#__PURE__*/React.createElement("li", null, t('mailbox.reconnect_after_update') || 'Press "Connect & self-test" here again after updating.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    disabled: mbBusy,
    onClick: () => {
      if (typeof setMbUrlInput === 'function' && mbConfig && mbConfig.url && !String(mbUrlInput || '').trim()) {
        setMbUrlInput(mbConfig.url);
      }
      connectMailbox();
    },
    className: "mt-2.5 w-full flex items-center justify-center gap-2 text-xs font-bold text-white bg-amber-700 hover:bg-amber-800 rounded-lg p-2 transition-all disabled:opacity-60"
  }, connectLabel)), mbConfig && !mbLive && mbResumable.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mb-3 bg-emerald-50 border-2 border-emerald-200 rounded-xl p-3"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-bold text-emerald-800 mb-2"
  }, mbResumable.length === 1 ? _alloS2T("share_surfaces.ui.a_live_session_is_still_running", "A live session is still running:") : mbResumable.length + (" " + _alloS2T("share_surfaces.ui.live_sessions_are_still_running", "live sessions are still running:"))), mbResumable.map(s => /*#__PURE__*/React.createElement("button", {
    type: "button",
    key: s.c,
    onClick: () => resumeMailboxLiveSession(s),
    className: "w-full flex items-center justify-between gap-2 text-sm font-black text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg p-2.5 transition-all mb-1"
  }, /*#__PURE__*/React.createElement("span", null, t('mailbox.resume_class') || 'Resume class', " ", String(s.c).toUpperCase()), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\u21BB"))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setMbResumable([]),
    className: "w-full text-xs font-bold text-slate-600 hover:text-slate-700 underline underline-offset-2 mt-1"
  }, t('mailbox.start_a_new_session_instead') || 'Start a new session instead')), mbConfig && !mbLive && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "mb-2 text-xs text-slate-600"
  }, /*#__PURE__*/React.createElement("p", {
    className: "break-all"
  }, t('mailbox.connected_mailbox') || 'Connected mailbox:', " ", /*#__PURE__*/React.createElement("span", {
    className: "font-mono"
  }, mbConfig.url)), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 font-semibold text-emerald-700"
  }, t('mailbox.script_v') || 'Script v', mbConfig.v || '?', " \xB7 ", mbConfig.latencyMs || '?', t('mailbox.ms_round_trip_security_check_ready') || 'ms round trip · security check ready')), mbConfig.admin && /*#__PURE__*/React.createElement("div", {
    className: "mb-3 bg-slate-50 border border-slate-200 rounded-lg p-2"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-bold uppercase tracking-wider text-slate-600 mb-1"
  }, t('mailbox.admin_token_save_it_like_a') || 'Admin token — save it like a password'), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-xs font-mono text-slate-700 truncate flex-1",
    title: mbShowAdmin ? mbConfig.admin : _alloS2T("share_surfaces.ui.hidden", "Hidden")
  }, mbShowAdmin ? mbConfig.admin : '••••••••••••••••••••••••'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-pressed": mbShowAdmin,
    onClick: () => setMbShowAdmin(v => !v),
    className: `min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-200 hover:text-slate-900 ${mbFocusBtn}`,
    title: mbShowAdmin ? _alloS2T("share_surfaces.ui.hide_admin_token", "Hide admin token") : _alloS2T("share_surfaces.ui.reveal_admin_token", "Reveal admin token"),
    "aria-label": mbShowAdmin ? _alloS2T("share_surfaces.ui.hide_admin_token", "Hide admin token") : _alloS2T("share_surfaces.ui.reveal_admin_token", "Reveal admin token")
  }, mbShowAdmin ? /*#__PURE__*/React.createElement(EyeOff, {
    size: 15,
    "aria-hidden": "true"
  }) : /*#__PURE__*/React.createElement(Eye, {
    size: 15,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => copyWithFeedback(mbConfig.admin, 'admin', tx('mailbox.admin_token_copied', 'Admin token copied to clipboard.')),
    className: `min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg text-indigo-700 hover:bg-indigo-100 hover:text-indigo-900 ${mbFocusBtn}`,
    title: t('mailbox.copy_admin_token') || 'Copy admin token',
    "aria-label": t('mailbox.copy_admin_token') || 'Copy admin token'
  }, /*#__PURE__*/React.createElement(Copy, {
    size: 15,
    "aria-hidden": "true"
  }))), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mt-1"
  }, t('mailbox.students_never_receive_this_token_the') || 'Students never receive this token. The QR contains only a one-session join secret.'), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-2 mt-2"
  }, confirmRotateToken ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      setConfirmRotateToken(false);
      rotateMailboxAdmin();
    },
    disabled: mbBusy || mbResumable.length > 0,
    className: `flex-1 min-h-11 text-xs font-bold border border-amber-600 bg-amber-600 text-white hover:bg-amber-700 rounded-md px-2 py-1.5 disabled:opacity-50 ${mbFocusBtn}`
  }, t('mailbox.confirm_rotate_token') || 'Confirm rotate token'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setConfirmRotateToken(false),
    className: `min-h-11 text-xs font-bold border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 rounded-md px-3 py-1.5 ${mbFocusBtn}`
  }, t('common.cancel') || 'Cancel')) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      setConfirmForgetMailbox(false);
      setConfirmRotateToken(true);
    },
    disabled: mbBusy || mbResumable.length > 0,
    className: `flex-1 min-h-11 text-xs font-bold border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 rounded-md px-2 py-1.5 disabled:opacity-50 ${mbFocusBtn}`,
    title: mbResumable.length ? _alloS2T("share_surfaces.ui.close_active_sessions_before_rotating", "Close active sessions before rotating") : _alloS2T("share_surfaces.ui.invalidate_the_old_admin_token", "Invalidate the old admin token")
  }, t('mailbox.rotate_token') || 'Rotate token'), mbResumable.length > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: closeAllMailboxSessions,
    disabled: mbBusy,
    className: `flex-1 min-h-11 text-xs font-bold border border-rose-300 text-rose-700 hover:bg-rose-50 rounded-md px-2 py-1.5 disabled:opacity-50 ${mbFocusBtn}`
  }, t('mailbox.close_all_sessions') || 'Close all sessions'))), /*#__PURE__*/React.createElement("p", {
    className: "mb-3 rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-xs font-semibold text-emerald-900"
  }, t('mailbox.completed_student_submissions_save_automatically') || 'Completed student submissions save automatically as JSON files in your private Drive mailbox folder. Students receive a local backup download if delivery fails. To review them, download the JSON files from Drive and import them through AlloFlow’s Submission Inbox.', " ", tx('mailbox.inbox_pickup_v29', 'With mailbox script v29 or newer, skip the Drive download: in the Submission Inbox, choose Get submissions from Class Mailbox.')), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: startMailboxLiveSession,
    disabled: mbBusy,
    className: `w-full min-h-11 flex items-center justify-center gap-2 text-sm font-black text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl p-3 disabled:opacity-60 ${mbFocusBtn}`
  }, mbBusy ? _alloS2T("share_surfaces.ui.starting", "Starting…") : _alloS2T("share_surfaces.ui.teach_live", "Teach live")), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 flex flex-wrap gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: exportMailboxConfig,
    className: `flex-1 min-h-11 rounded-lg px-2 text-xs font-bold text-sky-700 underline underline-offset-2 hover:text-sky-900 ${mbFocusBtn}`
  }, t('mailbox.save_setup_to_a_file') || 'Save setup to a file'), /*#__PURE__*/React.createElement("label", {
    className: "flex-1 min-h-11 inline-flex items-center justify-center cursor-pointer rounded-lg px-2 text-center text-xs font-bold text-sky-700 underline underline-offset-2 hover:text-sky-900 focus-within:ring-2 focus-within:ring-indigo-600"
  }, t('mailbox.restore_from_a_file') || 'Restore from a file', /*#__PURE__*/React.createElement("input", {
    type: "file",
    accept: "application/json,.json",
    className: "sr-only",
    onChange: event => {
      const file = event.target.files && event.target.files[0];
      event.target.value = '';
      importMailboxConfig(file);
    }
  }))), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-xs leading-relaxed text-slate-600"
  }, t('mailbox.the_saved_file_holds_an_access') || 'The saved file holds an access key for your mailbox. Keep it somewhere you would keep a password, and it will restore this setup on another device or after storage is cleared.'), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-2 mt-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      setMbUrlInput(mbConfig.url);
      setMbConfig(null);
      setMbStatus('');
    },
    className: `flex-1 min-h-11 rounded-lg px-2 text-xs font-bold text-slate-600 hover:text-slate-800 underline underline-offset-2 ${mbFocusBtn}`
  }, t('mailbox.change_mailbox') || 'Change mailbox'), confirmForgetMailbox ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      setConfirmForgetMailbox(false);
      cancelPendingMailboxShare?.();
      /* Clears the BRIDGE as well as the cache. Without this the hydrate on next load would resurrect a mailbox the teacher just forgot. */
      alloPersistMailboxConfig(null);
      setMbConfig(null);
      setMbUrlInput('');
      setMbStatus('Mailbox forgotten on this device. To reconnect later you may need to reset the admin token (see the setup guide).');
    },
    className: `flex-1 min-h-11 rounded-lg border border-rose-700 bg-rose-700 px-2 text-xs font-bold text-white hover:bg-rose-800 ${mbFocusBtn}`
  }, t('mailbox.confirm_forget_mailbox') || 'Confirm forget mailbox'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setConfirmForgetMailbox(false),
    className: `min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-100 ${mbFocusBtn}`
  }, t('common.cancel') || 'Cancel')) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      setConfirmRotateToken(false);
      setConfirmForgetMailbox(true);
    },
    className: `flex-1 min-h-11 rounded-lg px-2 text-xs font-bold text-rose-700 hover:text-rose-800 underline underline-offset-2 ${mbFocusBtn}`
  }, t('mailbox.forget_mailbox') || 'Forget mailbox'))), mbConfig && mbLive && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: `w-full min-h-11 bg-indigo-50 border-2 border-indigo-200 hover:border-indigo-400 rounded-2xl p-4 mb-3 text-center cursor-pointer ${mbFocusBtn}`,
    onClick: () => copyWithFeedback(mbLive.code, 'code', tx('mailbox.class_code_copied', 'Class code copied to clipboard.')),
    title: t('mailbox.copy_class_code') || 'Copy class code'
  }, /*#__PURE__*/React.createElement("span", {
    className: "block text-xs font-bold uppercase tracking-widest text-indigo-800 mb-1"
  }, copiedState.kind === 'code' ? t('mailbox.class_code_copied_short') || 'Class code copied!' : t('mailbox.class_code_tap_to_copy') || 'Class code (tap to copy)'), /*#__PURE__*/React.createElement("span", {
    className: "block text-4xl font-black tracking-[0.3em] text-indigo-900"
  }, mbLive.code)), mbQrSvg ? /*#__PURE__*/React.createElement("div", {
    className: "flex justify-center mb-3"
  }, /*#__PURE__*/React.createElement("div", {
    role: "img",
    "aria-label": t('mailbox.qr_aria') || 'Class Mailbox live-session QR code',
    className: "bg-white border border-slate-200 rounded-xl p-3 w-48 h-48 [&_svg]:w-full [&_svg]:h-full shadow-sm",
    dangerouslySetInnerHTML: {
      __html: mbQrSvg
    }
  })) : mbQrError ? /*#__PURE__*/React.createElement("p", {
    role: "alert",
    className: "mb-3 text-center text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2"
  }, t('mailbox.qr_unavailable') || 'QR unavailable — copy the link or class code below.') : /*#__PURE__*/React.createElement("p", {
    className: "mb-3 text-center text-xs font-bold text-indigo-700"
  }, t('mailbox.validating_live_session_qr') || 'Validating live-session QR...'), /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "mb-2 text-center text-xs text-indigo-800"
  }, mbQrSvg ? _alloS2T("share_surfaces.ui.ready_to_scan_active_until_you", "Ready to scan · {v1} · Active until you end the session", {
    v1: mbLive.aiPolicy === 'student-byok' ? 'Personal AI optional' : 'AI tools off'
  }) : mbQrError ? _alloS2T("share_surfaces.ui.students_can_still_join_with_the", "Students can still join with the class code or link below.") : _alloS2T("share_surfaces.ui.the_class_code_remains_available_while", "The class code remains available while the QR loads.")), /*#__PURE__*/React.createElement("div", {
    "data-mailbox-link-actions": true,
    className: "mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => copyWithFeedback(mbLive.joinUrl, 'joinUrl', tx('mailbox.join_link_copied', 'Live session link copied to clipboard.')),
    className: `flex min-h-11 items-center justify-center gap-1 rounded-lg border p-2 text-xs font-bold ${mbFocusBtn} ${copiedState.kind === 'joinUrl' ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-indigo-300 bg-white text-indigo-800 hover:border-indigo-500'}`
  }, copiedState.kind === 'joinUrl' ? t('mailbox.copied_short') || 'Copied!' : t('mailbox.copy_link') || 'Copy link', " ", /*#__PURE__*/React.createElement(Copy, {
    size: 12,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => openStudentQrPreview(mbLive.joinUrl, 'live-session link as a student'),
    className: `flex min-h-11 items-center justify-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 p-2 text-xs font-bold text-emerald-900 hover:border-emerald-500 ${mbFocusBtn}`
  }, t('share_collect.test_as_student') || 'Test as student', " ", /*#__PURE__*/React.createElement(ExternalLink, {
    size: 12,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => printQrSheet(mbQrSvg, 'AlloFlow live session', 'Class code ' + mbLive.code, `Class Mailbox QR join · ${mbLive.aiPolicy === 'student-byok' ? 'Personal AI optional' : 'Student AI off'}`, mbLive.code),
    disabled: !mbQrSvg,
    className: `flex min-h-11 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white p-2 text-xs font-bold text-slate-800 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-50 ${mbFocusBtn}`
  }, t('share_collect.print_qr') || 'Print QR', " ", /*#__PURE__*/React.createElement(Printer, {
    size: 12,
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => {
      closeSetup();
      setShowSessionModal(true);
    },
    className: `flex min-h-11 items-center justify-center gap-1 rounded-lg border border-cyan-300 bg-cyan-50 p-2 text-xs font-bold text-cyan-900 hover:border-cyan-500 ${mbFocusBtn}`
  }, t('mailbox.project') || 'Project', " ", /*#__PURE__*/React.createElement(Maximize, {
    size: 12,
    "aria-hidden": "true"
  }))), /*#__PURE__*/React.createElement("input", {
    "aria-label": t('mailbox.join_link_aria') || 'Selectable mailbox live join link',
    readOnly: true,
    value: mbLive.joinUrl || '',
    onFocus: event => event.target.select(),
    className: "mb-3 min-h-11 w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-indigo-600"
  }), /*#__PURE__*/React.createElement("div", {
    className: "mb-3 max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-2"
  }, /*#__PURE__*/React.createElement("p", {
    id: "alloflow-mailbox-roster-status",
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "text-xs font-bold uppercase tracking-wider text-slate-600 mb-1"
  }, t('mailbox.connected_students') || 'Connected students (', Object.keys(mbRoster).length, (() => {
    const rt = Object.values(mbRoster).filter(s => s.rtc).length;
    return rt ? ` · ${rt} real-time ⚡` : '';
  })(), ")"), Object.keys(mbRoster).length === 0 && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600"
  }, t('mailbox.waiting_for_students_to_scan') || 'Waiting for students to scan…'), Object.keys(mbRoster).length > 0 && /*#__PURE__*/React.createElement("ul", {
    "aria-labelledby": "alloflow-mailbox-roster-status",
    className: "m-0 list-none space-y-0.5 p-0"
  }, Object.entries(mbRoster).map(([uid, s]) => {
    const stale = mbNow && s.at && mbNow - s.at > 150000;
    return /*#__PURE__*/React.createElement("li", {
      key: uid,
      className: `flex items-start justify-between text-xs py-0.5 ${stale ? 'text-slate-600' : 'text-slate-700'}`
    }, /*#__PURE__*/React.createElement("span", {
      className: "min-w-0 break-words text-left font-bold"
    }, s.name, stale ? " " + _alloS2T("share_surfaces.ui.away", "· away?") : ''), /*#__PURE__*/React.createElement("span", {
      className: "flex items-center gap-1 shrink-0"
    }, s.rtc && !stale && /*#__PURE__*/React.createElement("span", {
      role: "img",
      "aria-label": t('mailbox.rtc_aria') || 'real-time connection',
      title: t('mailbox.rtc_title') || 'Real-time connection'
    }, "\u26A1"), s.hand && /*#__PURE__*/React.createElement("span", {
      role: "img",
      "aria-label": t('mailbox.hand_aria') || 'hand raised',
      title: t('mailbox.hand_title') || 'Hand raised'
    }, "\u270B")));
  }))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    role: "switch",
    "aria-checked": mbMode === 'sync',
    onClick: () => setMbMode(m => m === 'sync' ? 'async' : 'sync'),
    className: `w-full min-h-11 flex items-center justify-between gap-2 text-xs font-bold rounded-lg px-3 py-2 mb-2 border text-left ${mbFocusBtn} ${mbMode === 'sync' ? 'text-emerald-900 bg-emerald-50 border-emerald-300' : 'text-sky-900 bg-sky-50 border-sky-300'}`
  }, /*#__PURE__*/React.createElement("span", null, mbMode === 'sync' ? _alloS2T("share_surfaces.ui.teacher_led_students_follow_your_screen", "Teacher-led: students follow your screen (tap to switch)") : _alloS2T("share_surfaces.ui.student_paced_students_explore_independently", "Student-paced: students explore independently (tap to switch)")), /*#__PURE__*/React.createElement("span", {
    className: `shrink-0 rounded-full px-2 py-0.5 text-[11px] font-black uppercase ${mbMode === 'sync' ? 'bg-emerald-700 text-white' : 'bg-sky-700 text-white'}`
  }, mbMode === 'sync' ? _alloS2T("share_surfaces.ui.sync", "Sync") : _alloS2T("share_surfaces.ui.self_paced", "Self-paced"))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: shareFullPackToMailbox,
    disabled: mbBusy,
    className: `w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold text-indigo-800 hover:text-indigo-900 bg-indigo-50 border border-indigo-300 hover:border-indigo-400 rounded-lg p-2 disabled:opacity-60 mb-2 ${mbFocusBtn}`
  }, t('mailbox.re_send_full_pack_troubleshooting_it') || 'Re-send full pack (troubleshooting — it already syncs automatically)'), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mb-2 text-center"
  }, t('mailbox.your_resource_pack_shares_to_the') || 'Your resource pack shares to the class automatically, like a regular live session.'), /*#__PURE__*/React.createElement("div", {
    className: "border-t border-indigo-100 pt-2 mb-2"
  }, mbDirectionsDraft ? /*#__PURE__*/React.createElement("div", {
    className: "space-y-1.5 mb-2"
  }, /*#__PURE__*/React.createElement("input", {
    value: mbDirectionsDraft.title || '',
    onChange: e => setMbDirectionsDraft(p => ({
      ...(p || {}),
      title: e.target.value
    })),
    placeholder: t('directions.title_placeholder') || "Title (e.g. Tonight's homework)",
    "aria-label": t('directions.title_aria') || 'Directions title',
    className: "min-h-11 w-full text-xs border border-slate-300 rounded p-2 bg-white text-slate-800 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600"
  }), /*#__PURE__*/React.createElement("textarea", {
    value: mbDirectionsDraft.body || '',
    onChange: e => setMbDirectionsDraft(p => ({
      ...(p || {}),
      body: e.target.value
    })),
    placeholder: t('directions.body_placeholder') || 'Directions for students: the steps, and what finished work looks like.',
    "aria-label": t('directions.body_aria') || 'Directions for students',
    rows: 3,
    className: "w-full text-xs border border-slate-300 rounded p-2 bg-white text-slate-800 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600"
  }), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 gap-1.5 sm:grid-cols-2"
  }, /*#__PURE__*/React.createElement("input", {
    value: mbDirectionsDraft.due || '',
    onChange: e => setMbDirectionsDraft(p => ({
      ...(p || {}),
      due: e.target.value
    })),
    placeholder: t('directions.due_placeholder') || 'Due (optional, e.g. Friday)',
    "aria-label": t('directions.due_aria') || 'Due date',
    className: "min-h-11 w-full text-xs border border-slate-300 rounded p-2 bg-white text-slate-800 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600"
  }), /*#__PURE__*/React.createElement("input", {
    type: "datetime-local",
    value: mbDirectionsDraft.dueAt || '',
    onChange: e => {
      const dueAt = e.target.value;
      setMbDirectionsDraft(p => {
        const prev = p || {};
        const next = {
          ...prev,
          dueAt
        };
        if (dueAt) {
          const dt = new Date(dueAt);
          if (!Number.isNaN(dt.getTime())) {
            const formatted = dt.toLocaleString([], {
              dateStyle: 'medium',
              timeStyle: 'short'
            });
            if (!String(prev.due || '').trim() || prev._dueAuto === prev.due) {
              next.due = formatted;
              next._dueAuto = formatted;
            }
          }
        } else if (prev._dueAuto === prev.due) {
          next.due = '';
          delete next._dueAuto;
        }
        return next;
      });
    },
    "aria-label": t('directions.due_datetime_aria') || 'Optional exact due date and time',
    className: "min-h-11 w-full text-xs border border-slate-300 rounded p-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
  })), (() => {
    const mbTextAiReady = typeof window !== 'undefined' && (typeof window.__alloAiUsable === 'function' ? !!window.__alloAiUsable('text', window.callGemini) : Boolean(typeof window.callGemini === 'function' && !window.callGemini._alloQrBlocked && !window._alloQrBlocked && !window.__alloStudentAiDisabled && !window.__alloAiSecretsLocked));
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: deriveDirectionsDraft,
      disabled: directionsDeriving || !mbTextAiReady,
      title: !mbTextAiReady ? t('directions.draft_ai_off') || 'AI setup is required to auto-draft directions. Write your directions above.' : undefined,
      className: `w-full min-h-11 flex items-center justify-center gap-1 text-xs font-bold text-indigo-800 hover:text-indigo-900 bg-indigo-50 border border-indigo-300 hover:border-indigo-400 rounded-lg p-2 disabled:opacity-50 disabled:cursor-not-allowed ${mbFocusBtn}`
    }, /*#__PURE__*/React.createElement(Sparkles, {
      size: 12,
      "aria-hidden": "true"
    }), " ", directionsDeriving ? t('directions.drafting') || 'Drafting…' : t('directions.draft_for_me') || 'Draft for me (from lesson plan + pack)');
  })(), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setShowDirectionsComposer(true),
    className: `w-full min-h-11 text-xs font-bold text-amber-900 bg-amber-50 border border-amber-300 hover:border-amber-500 rounded-lg p-2 ${mbFocusBtn}`
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\uD83C\uDFAF"), " ", mbDirectionsDraft?.choiceBoard?.enabled ? _alloS2T("share_surfaces.ui.edit_goals_and_activity_choices_full", "Edit goals and activity choices (full composer)") : mbDirectionsDraft?.objectives?.length ? t('directions.edit_goals_n', {
    count: mbDirectionsDraft.objectives.length
  }) || mbDirectionsDraft.objectives.length + ' goal(s) — edit in full composer' : t('directions.add_goals') || 'Add goals or activity choices (full composer)'), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: addDirectionsToPack,
    className: `flex-1 min-h-11 text-xs font-bold text-emerald-900 hover:text-emerald-950 bg-emerald-50 border border-emerald-300 hover:border-emerald-400 rounded-lg p-2 ${mbFocusBtn}`
  }, t('mailbox.add_to_pack') || 'Add to pack'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setMbDirectionsDraft(null),
    className: `min-h-11 text-xs font-bold text-slate-700 hover:bg-slate-100 border border-slate-300 rounded-lg px-3 ${mbFocusBtn}`
  }, t('mailbox.cancel') || 'Cancel'))) : /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => setMbDirectionsDraft({}),
    className: `w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold text-emerald-900 hover:text-emerald-950 bg-emerald-50 border border-emerald-300 hover:border-emerald-400 rounded-lg p-2 mb-1.5 ${mbFocusBtn}`
  }, /*#__PURE__*/React.createElement(ClipboardList, {
    size: 13,
    "aria-hidden": "true"
  }), " ", t('mailbox.write_assignment_directions') || 'Write assignment directions'), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: sendPackHome,
    disabled: mbBusy,
    className: `w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold text-amber-900 hover:text-amber-950 bg-amber-50 border border-amber-300 hover:border-amber-400 rounded-lg p-2 disabled:opacity-60 ${mbFocusBtn}`
  }, /*#__PURE__*/React.createElement(FolderDown, {
    size: 13,
    "aria-hidden": "true"
  }), " ", t('mailbox.send_home_saves_on_student_devices') || 'Send home (saves on student devices)'), /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-slate-600 mt-1 text-center"
  }, t('mailbox.students_keep_the_pack_directions_on') || 'Students keep the pack + directions on their device for homework — no code needed at home.'), Object.keys(mbHwEvidence).length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "border-t border-indigo-100 pt-2 mt-2",
    role: "region",
    "aria-label": t('takehome.evidence_title') || 'Homework check-ins'
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-bold text-indigo-800 mb-1"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\uD83D\uDCE5"), " ", t('takehome.evidence_title') || 'Homework check-ins', " ", /*#__PURE__*/React.createElement("span", {
    className: "font-normal text-slate-600"
  }, "(", t('takehome.evidence_caveat') || 'student-device reported — formative, not a grade', ")")), Object.values(mbHwEvidence).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 12).map(ev => {
    // Split the count: goals the device observed vs goals the
    // student ticked. Both are formative — but "3 of 4 recorded"
    // and "3 of 4 self-checked" are different claims, and the
    // panel used to render them identically.
    const _obs = ev.objectives.filter(o => o.done && o.confirmed).length;
    const _self = ev.objectives.filter(o => o.done && !o.confirmed).length;
    return /*#__PURE__*/React.createElement("p", {
      key: ev.uid + '|' + ev.directionsId,
      className: "break-words text-xs text-slate-600",
      title: ev.objectives.map(o => (o.done ? '✓ ' : '· ') + o.label + (o.done ? o.confirmed ? ' (recorded on device)' : ' (self-checked)' : '')).join('\n')
    }, /*#__PURE__*/React.createElement("span", {
      className: 'font-bold ' + (ev.doneCount >= ev.total && ev.total > 0 ? 'text-emerald-700' : 'text-slate-700')
    }, ev.name), ' — ' + ev.doneCount + '/' + ev.total + ' ' + (t('takehome.evidence_goals') || 'goals'), (_obs > 0 || _self > 0) && /*#__PURE__*/React.createElement("span", {
      className: "text-slate-600"
    }, ' (', _obs > 0 && /*#__PURE__*/React.createElement("span", {
      className: "text-emerald-700"
    }, _obs + ' ' + (t('takehome.evidence_recorded') || 'recorded')), _obs > 0 && _self > 0 ? ', ' : '', _self > 0 && /*#__PURE__*/React.createElement("span", null, _self + ' ' + (t('takehome.evidence_self') || 'self-checked')), ')'), ev.xpEarned > 0 ? ' · +' + ev.xpEarned + ' XP' : '', ' · ' + ev.title);
  }))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: requestEndLiveSession,
    className: `w-full min-h-11 text-xs font-bold text-rose-800 hover:bg-rose-100 bg-rose-50 border border-rose-300 rounded-lg p-2 ${mbFocusBtn}`
  }, t('mailbox.end_session') || 'End session')), copiedState.message && /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "sr-only"
  }, copiedState.message), mbStatus && /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    className: "text-xs text-slate-600 mt-3"
  }, mbStatus));
}
window.AlloModules.HomeworkQrDialogView = HomeworkQrDialogView;
window.AlloModules.ClassMailboxSetupView = ClassMailboxSetupView;
window.AlloModules.ShareSessionSurfaces = window.AlloModules.HomeworkQrDialogView;
console.log('[CDN] ShareSessionSurfaces loaded');
})();
