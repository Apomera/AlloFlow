// A mounted dialog keeps its own translator. Names, links and numbers
// substitute in one pass so user text is never interpreted as a template.
function makeSessionText(translate) {
  return (key, fallback, params) => {
    const fn = typeof translate === 'function' ? translate : (typeof window !== 'undefined' && window.__alloT);
    let value;
    try { if (typeof fn === 'function') value = fn(key); } catch (_) {}
    // A cached translation may predate a new placeholder. Never tell a teacher
    // to click a different action while the updated pack is loading.
    const complete = typeof value === 'string' && value.trim() && value !== key &&
      (!params || Object.keys(params).every(name => !fallback.includes('{' + name + '}') || value.includes('{' + name + '}')));
    const message = complete ? value : fallback;
    return params ? message.replace(/\{(\w+)\}/g, (token, name) =>
      Object.hasOwn(params, name) ? String(params[name]) : token) : message;
  };
}
// Auto-extracted cold-path view source. Edit this file, then rebuild its CDN module.

function _ensureShareSessionA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-share-session-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-share-session-a11y-css';
  const S = '[data-share-session-surface="true"]';
  // The app puts theme-* / data-reading-theme on a wrapper div, not <html>: match any ancestor.
  const RT = ':is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"])';
  const DK = ':is(.theme-dark,html.dark,[data-theme="dark"],[data-reading-theme="dark"])';
  const HC = ':is(.theme-contrast,[data-theme="high-contrast"],[data-reading-theme="highContrast"])';
  const DKHC = ':is(.theme-dark,html.dark,[data-theme="dark"],[data-reading-theme="dark"],.theme-contrast,[data-theme="high-contrast"],[data-reading-theme="highContrast"])';
  const prim = ':is([class~="bg-violet-700"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-amber-600"],[class~="bg-amber-700"],[class~="bg-amber-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-rose-700"],[class~="bg-rose-800"],[class~="bg-sky-700"])';
  const notPrim = ':where(:not([class~="bg-violet-700"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-amber-600"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-rose-700"]):not([class~="bg-rose-800"]):not([class~="bg-sky-700"]))';
  style.textContent = [
    `${S} button,${S} a,${S} summary,${S} [role="button"],${S} input,${S} select,${S} textarea{touch-action:manipulation}`,
    `${S} [data-share-close]{inset-inline-end:0.75rem}`,
    `${S} [data-mailbox-title]{padding-inline-end:3.75rem}`,
    `${S} :focus-visible{outline:2px solid #7c3aed;outline-offset:2px}`,
    `@media (prefers-contrast: more){${S}:not(${DKHC},[data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="dim"]) *) :is(button,input,select,textarea){border-width:2px !important;border-color:#0f172a !important}${S}:not(${DKHC},[data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="dim"]) *) :is(p,span,label,li,small){color:#0f172a !important}}`,
    `@media (forced-colors: active){${S}{border:2px solid CanvasText !important}${S} :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}}`,
    `@media (prefers-reduced-motion: reduce){${S},${S} *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}`,
    `@media print{${S},:has(> ${S}){display:none !important}}`,
    '@media screen {',
    `  ${RT} ${S}, ${RT} ${S}.bg-white { background-color: var(--allo-rt-surface-raised, var(--allo-rt-bg, #fffaf5)) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }`,
    `  ${RT} ${S} :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"])${notPrim} { background-color: var(--allo-rt-surface, var(--allo-rt-surface-muted, #f6dcc9)) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }`,
    `  ${RT} ${S} [data-allo-qr-preserve="true"] { background-color: #ffffff !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: #0f172a !important; }`,
    `  ${RT} ${S} :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div,a):not(${prim}):not(${prim} *):not([data-allo-qr-preserve="true"]):not([data-allo-qr-preserve="true"] *) { color: var(--allo-rt-fg, #432714) !important; }`,
    `  ${RT} ${S} button${notPrim} { background-color: var(--allo-rt-control, var(--allo-rt-surface-raised, #fffaf5)) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }`,
    `  ${RT} ${S} button${notPrim} * { color: var(--allo-rt-fg, #432714) !important; }`,
    `  ${RT} ${S} [class~="bg-violet-700"], ${RT} ${S} [class~="bg-indigo-600"], ${RT} ${S} [class~="bg-indigo-700"] { background-color: #4338ca !important; border-color: #312e81 !important; color: #ffffff !important; }`,
    `  ${RT} ${S} [class~="bg-amber-600"], ${RT} ${S} [class~="bg-amber-700"], ${RT} ${S} [class~="bg-amber-800"] { background-color: #9a3412 !important; border-color: #7c2d12 !important; color: #ffffff !important; }`,
    `  ${RT} ${S} [class~="bg-emerald-700"], ${RT} ${S} [class~="bg-emerald-800"] { background-color: #065f46 !important; border-color: #064e3b !important; color: #ffffff !important; }`,
    `  ${RT} ${S} [class~="bg-rose-700"], ${RT} ${S} [class~="bg-rose-800"] { background-color: #9f1239 !important; border-color: #881337 !important; color: #ffffff !important; }`,
    `  ${RT} ${S} [class~="bg-sky-700"] { background-color: #075985 !important; border-color: #0c4a6e !important; color: #ffffff !important; }`,
    `  ${RT} ${S} ${prim}, ${RT} ${S} ${prim} * { color: #ffffff !important; }`,
    `  ${RT} ${S} :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }`,
    `  ${DK} ${S}, ${DK} ${S}.bg-white { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }`,
    `  ${DK} ${S} :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"])${notPrim} { background-color: #0f172a !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }`,
    `  ${DK} ${S} [data-allo-qr-preserve="true"] { background-color: #ffffff !important; border-color: #818cf8 !important; color: #0f172a !important; }`,
    `  ${DK} ${S} :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div):not([data-allo-qr-preserve="true"]):not([data-allo-qr-preserve="true"] *) { color: #f1f5f9 !important; }`,
    `  ${DK} ${S} a { color: #93c5fd !important; }`,
    `  ${DK} ${S} [class~="bg-violet-700"], ${DK} ${S} [class~="bg-indigo-600"], ${DK} ${S} [class~="bg-indigo-700"] { background-color: #4338ca !important; border-color: #818cf8 !important; color: #ffffff !important; }`,
    `  ${DK} ${S} [class~="bg-amber-600"], ${DK} ${S} [class~="bg-amber-700"], ${DK} ${S} [class~="bg-amber-800"] { background-color: #9a3412 !important; border-color: #fb923c !important; color: #ffffff !important; }`,
    `  ${DK} ${S} [class~="bg-emerald-700"], ${DK} ${S} [class~="bg-emerald-800"] { background-color: #047857 !important; border-color: #34d399 !important; color: #ffffff !important; }`,
    `  ${DK} ${S} [class~="bg-rose-700"], ${DK} ${S} [class~="bg-rose-800"] { background-color: #be123c !important; border-color: #fb7185 !important; color: #ffffff !important; }`,
    `  ${DK} ${S} [class~="bg-sky-700"] { background-color: #0369a1 !important; border-color: #38bdf8 !important; color: #ffffff !important; }`,
    `  ${DK} ${S} ${prim}, ${DK} ${S} ${prim} * { color: #ffffff !important; }`,
    `  ${DK} ${S} button${notPrim} { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }`,
    `  ${DK} ${S} button${notPrim} * { color: #f8fafc !important; }`,
    `  ${DK} ${S} button:disabled { background-color: #0f172a !important; border: 1px dashed #64748b !important; color: #94a3b8 !important; opacity: 1 !important; }`,
    `  ${DK} ${S} button:disabled * { color: #94a3b8 !important; }`,
    `  ${DK} ${S} :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }`,
    `  ${DK} ${S} :is(input,textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }`,
    `  ${DK} ${S} :focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }`,
    `  ${HC} ${S}, ${HC} ${S}.bg-white, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }`,
    `  ${HC} ${S} :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"])${notPrim}, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([data-allo-qr-preserve="true"])${notPrim} { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }`,
    `  ${HC} ${S} [data-allo-qr-preserve="true"], html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} [data-allo-qr-preserve="true"] { background-color: #ffffff !important; border: 3px solid #ffff00 !important; color: #000000 !important; }`,
    `  ${HC} ${S} :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div):not([data-allo-qr-preserve="true"]):not([data-allo-qr-preserve="true"] *):not(${prim}):not(${prim} *), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div):not([data-allo-qr-preserve="true"]):not([data-allo-qr-preserve="true"] *):not(${prim}):not(${prim} *) { color: #ffffff !important; }`,
    `  ${HC} ${S} :where(h1,h2,h3,h4,legend,summary,a), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} :where(h1,h2,h3,h4,legend,summary,a) { color: #ffff00 !important; }`,
    `  ${HC} ${S} button${notPrim}:not([aria-pressed="true"]), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} button${notPrim}:not([aria-pressed="true"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }`,
    `  ${HC} ${S} button${notPrim}:not([aria-pressed="true"]) *:not(${prim}), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} button${notPrim}:not([aria-pressed="true"]) *:not(${prim}) { color: #ffff00 !important; }`,
    `  ${HC} ${S} :is(${prim},button[aria-pressed="true"]), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} :is(${prim},button[aria-pressed="true"]) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }`,
    `  ${HC} ${S} :is(${prim},button[aria-pressed="true"]) *, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} :is(${prim},button[aria-pressed="true"]) * { color: #000000 !important; background: transparent !important; }`,
    `  ${HC} ${S} button:hover:not(:disabled), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} button:hover:not(:disabled) { background-color: #ffff00 !important; border-color: #ffff00 !important; color: #000000 !important; }`,
    `  ${HC} ${S} button:hover:not(:disabled) *, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} button:hover:not(:disabled) * { color: #000000 !important; background: transparent !important; }`,
    `  ${HC} ${S} button:disabled, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; }`,
    `  ${HC} ${S} button:disabled *, html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} button:disabled * { color: #cbd5e1 !important; }`,
    `  ${HC} ${S} :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select), html[data-reading-theme="highContrast"][class~="theme-contrast"] ${S} :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }`,
    `  ${HC} ${S} :is(input,textarea)::placeholder { color: #ffff00 !important; opacity: 1 !important; }`,
    `  ${HC} ${S} :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }`,
    '}'
  ].join('\n');
  document.head.appendChild(style);
}
_ensureShareSessionA11yCss();

// Extracted from AlloFlowANTI.txt (homework-qr).
function HomeworkQrDialogView(props) {
  const _alloS2T = makeSessionText(props.t);
  const { BookOpen, ClipboardList, Copy, ExternalLink, Printer, Share2, SharedAssignmentActivityPanel, Trash2, X, addToast, copyToClipboard, createSelfContainedHomeworkLink, homeworkQrDialogRef, hostPackOnMailbox, mbBusy, mbConfig, printQrSheet, qrShareError, qrShareModal, qrShareMailbox, qrShareSvg, revokeHomeworkAssignment, setQrShareModal, t, testHomeworkAsStudent } = props;
  const delivery = qrShareModal.deliverySummary?.schemaVersion === 1 ? qrShareModal.deliverySummary : null;
  const conversionIds = delivery && Array.isArray(delivery.conversionResourceIds) ? delivery.conversionResourceIds : null;
  const canConvertSelection = !!conversionIds && conversionIds.length > 0 && conversionIds.length <= 25
    && conversionIds.every(id => typeof id === 'string' && id.trim());
  const count = Number.isFinite(Number(qrShareModal.resourceCount)) ? Math.max(0, Math.trunc(Number(qrShareModal.resourceCount))) : 1;
  const readingRows = delivery && Array.isArray(delivery.readings) ? delivery.readings : [];
  const deliveryText = (key, fallback) => { const value = typeof t === 'function' ? t(key) : ''; return value && value !== key ? value : fallback; };
  const fallbackQrDialogRef = React.useRef(null);
  const activeQrDialogRef = homeworkQrDialogRef || fallbackQrDialogRef;
  const [copiedHomeworkLink, setCopiedHomeworkLink] = React.useState(false);
  const copyTimerRef = React.useRef(null);
  const qrFocusBtn = 'transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 focus-visible:ring-offset-2';
  React.useEffect(() => () => { if (copyTimerRef.current) clearTimeout(copyTimerRef.current); }, []);
  React.useEffect(() => {
    const dialog = activeQrDialogRef && activeQrDialogRef.current;
    if (!dialog || typeof document === 'undefined') return undefined;
    _ensureShareSessionA11yCss();
    const trap = { root: dialog };
    const stack = typeof window !== 'undefined'
      ? (window.__alloFocusTrapStack = window.__alloFocusTrapStack || [])
      : null;
    const prevFocus = document.activeElement;
    if (stack) stack.push(trap);
    const isTopTrap = () => {
      if (!stack || !stack.length) return true;
      const top = stack[stack.length - 1];
      return top === trap || (top && top.root && top.root.contains(dialog));
    };
    const isolated = [];
    const overlayRoot = dialog.parentElement || dialog;
    const parent = overlayRoot.parentElement;
    if (parent) {
      Array.from(parent.children).forEach(sibling => {
        if (sibling === overlayRoot || sibling.tagName === 'SCRIPT' || sibling.tagName === 'STYLE') return;
        const hadInert = sibling.hasAttribute('inert');
        const ariaHidden = sibling.getAttribute('aria-hidden');
        isolated.push({ sibling, hadInert, ariaHidden });
        try { sibling.setAttribute('inert', ''); sibling.inert = true; } catch (_) {}
        try { sibling.setAttribute('aria-hidden', 'true'); } catch (_) {}
      });
    }
    const scrollLock = typeof window !== 'undefined'
      ? (window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' }))
      : null;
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
    const onKeyDown = (event) => {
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
        try { dialog.focus({ preventScroll: true }); } catch (_) {}
        return;
      }
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey) {
        if (document.activeElement === first || document.activeElement === dialog || !dialog.contains(document.activeElement)) {
          event.preventDefault();
          try { last.focus({ preventScroll: true }); } catch (_) {}
        }
      } else if (document.activeElement === last || !dialog.contains(document.activeElement)) {
        event.preventDefault();
        try { first.focus({ preventScroll: true }); } catch (_) {}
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
      isolated.forEach(({ sibling, hadInert, ariaHidden }) => {
        if (!sibling || !sibling.isConnected) return;
        if (!hadInert) {
          try { sibling.inert = false; sibling.removeAttribute('inert'); } catch (_) {}
        }
        if (ariaHidden == null) { try { sibling.removeAttribute('aria-hidden'); } catch (_) {} }
        else if (ariaHidden !== 'true') { try { sibling.setAttribute('aria-hidden', ariaHidden); } catch (_) {} }
      });
      const wasTopTrap = isTopTrap();
      if (stack) {
        const idx = stack.lastIndexOf(trap);
        if (idx >= 0) stack.splice(idx, 1);
      }
      if (wasTopTrap && prevFocus && prevFocus.isConnected && prevFocus !== document.body && prevFocus !== document.documentElement && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus({ preventScroll: true }); } catch (_) {}
      }
    };
  }, [activeQrDialogRef, setQrShareModal]);
  return (
<div ref={activeQrDialogRef} tabIndex={-1} data-share-session-surface="true" data-help-key="homework_qr_dialog_panel" className="bg-gradient-to-b from-violet-50 to-white rounded-3xl shadow-2xl border border-violet-200 p-6 text-center max-w-md w-full relative max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <button type="button" data-share-close onClick={() => setQrShareModal(null)} className={`absolute top-3 end-3 min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-600 hover:bg-slate-100 ${qrFocusBtn}`} aria-label={t('common.close') || 'Close'}><X size={20} aria-hidden="true"/></button>
            <div aria-hidden="true" className="mx-auto mb-3 w-14 h-14 rounded-2xl bg-violet-700 text-white flex items-center justify-center shadow-lg shadow-violet-200"><ClipboardList size={28} aria-hidden="true"/></div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-black uppercase tracking-wider text-amber-900 mb-2"><BookOpen size={13} aria-hidden="true"/> {t('share_collect.take_home_assignment') || 'Take-home assignment'}</div>
            <h2 id="alloflow-homework-qr-title" className="text-2xl font-black text-slate-900 mb-1">{qrShareModal.type === 'assignment-pack-hosted' ? deliveryText('share_collect.title_hosted', 'Hosted homework assignment') : qrShareModal.type === 'assignment-pack' ? deliveryText('share_collect.title_self_contained', 'Self-contained homework assignment') : deliveryText('share_collect.title_ready', 'Homework assignment ready')}</h2>
            <p id="alloflow-homework-qr-description" className="text-sm font-bold text-violet-900 mb-1">{qrShareModal.title}</p>
            <p className="text-xs text-slate-600 mb-4">{(count === 1 ? (t('share_collect.teacher_prepared_resource_one') || '{count} teacher-prepared resource') : (t('share_collect.teacher_prepared_resource_many') || '{count} teacher-prepared resources')).replace('{count}', String(count))} &middot; {qrShareModal.aiPolicy === 'student-byok' ? (t('share_collect.personal_ai_optional') || 'Personal AI optional') : (t('share_collect.student_ai_off') || 'Student AI off')} &middot; {t('share_collect.no_live_session') || 'No live session'}</p>
            {!qrShareModal.noQr && (
            <div className="flex justify-center mb-4">
              <div data-allo-qr-preserve="true" className="bg-white border-2 border-violet-300 rounded-2xl p-3 w-52 h-52 flex items-center justify-center shadow-sm">
                {qrShareSvg
                  ? <div role="img" aria-label={t('share_collect.homework_qr_aria') || 'Homework assignment QR code'} className="w-full h-full [&_svg]:w-full [&_svg]:h-full" dangerouslySetInnerHTML={{ __html: qrShareSvg }} />
                  : <span className="text-xs font-bold text-violet-700 text-center">{qrShareError ? deliveryText('share_collect.qr_unavailable_copy_link', 'QR unavailable - copy the homework link below') : deliveryText('share_collect.preparing_qr', 'Preparing homework QR...')}</span>}
              </div>
            </div>
            )}
            {qrShareModal.noQr && (
              <div className="mb-4 bg-amber-50 p-3 rounded-xl border border-amber-200 text-start">
                <p className="text-xs text-amber-900 text-center">{t('share_collect.this_activity_is_too_large_for') || 'This activity is too large for a scannable QR code. The link was copied — paste it into Google Classroom, email, or any message.'}</p>
              </div>
            )}
            {Array.isArray(qrShareModal.resourceTitles) && qrShareModal.resourceTitles.length > 0 && (
              <div className="mb-3 rounded-xl border border-slate-200 bg-white p-3 text-start">
                <p className="text-xs font-black uppercase tracking-wider text-slate-600 mb-1">{t('share_collect.assignment_contents') || 'Assignment contents'}</p>
                <ul className="text-xs text-slate-800 space-y-1">{qrShareModal.resourceTitles.slice(0, 5).map((name, index) => <li key={index} className="break-words">{index + 1}. {name}</li>)}</ul>
                {qrShareModal.resourceTitles.length > 5 && <p className="text-xs text-slate-600 mt-1">+{qrShareModal.resourceTitles.length - 5} {t('share_collect.more_resources') || 'more resources'}</p>}
              </div>
            )}
            {delivery && (
              <section data-reading-delivery-summary className="mb-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-start" aria-labelledby="assignment-reading-summary-title">
                <h3 id="assignment-reading-summary-title" className="text-sm font-black text-indigo-950">{deliveryText('share_collect.what_students_receive', 'What students receive')}</h3>
                {delivery.contentsStatus && delivery.contentsStatus !== 'ready' && <p role="status" className="mt-1 text-xs text-amber-900">{deliveryText(delivery.contentsStatus === 'unavailable' ? 'share_collect.contents_unavailable' : 'share_collect.contents_pending', delivery.contentsStatus === 'unavailable' ? 'The reading contents could not be downloaded. Reconnect and reopen the link.' : 'The reading contents are awaiting download. Included resources have not been verified.')}</p>}
                {delivery.openingTitle && <p className="mt-1 break-words text-xs text-slate-800"><strong>{deliveryText('share_collect.opens_first', 'Opens first:')}</strong> {delivery.openingTitle}</p>}
                {readingRows.length > 0 && <details className="mt-2" open>
                  <summary className="cursor-pointer text-xs font-bold text-indigo-900">{deliveryText('share_collect.readings_and_word_supports', 'Readings and saved word supports')}</summary>
                  <ul className="mt-2 max-h-48 space-y-2 overflow-y-auto text-xs text-slate-800">
                    {readingRows.map((reading, index) => <li key={reading.id || index} className="rounded-lg border border-indigo-100 bg-white p-2 break-words">
                      <p className="font-bold">{reading.title}</p>
                      {reading.bodyStatus === 'unavailable' && <p className="text-amber-900" data-reading-body-unavailable>{deliveryText('share_collect.reading_body_unavailable', 'This reading’s text could not be opened. Reopen the link or ask for a new copy.')}</p>}
                      <p>{reading.form === 'original' ? deliveryText('share_collect.original_reading', 'Original reading') : reading.form === 'adapted' ? deliveryText('share_collect.adapted_companion', 'Adapted companion') : deliveryText('share_collect.reading_needs_review', 'Reading — check before sharing')}</p>
                      <p className={['unavailable', 'unverified'].includes(reading.originalStatus) ? 'font-semibold text-amber-900' : ''}>
                        {reading.originalStatus === 'included' ? (reading.form === 'original' ? deliveryText('share_collect.original_included', 'Original text included.') : deliveryText('share_collect.matching_original_included', 'Matching original included.'))
                          : reading.originalStatus === 'captured' ? deliveryText('share_collect.original_captured_only', 'Original text is captured; a separate supported original is not included.')
                          : reading.originalStatus === 'unavailable' ? deliveryText('share_collect.original_unavailable', 'Matching original unavailable in this link.')
                          : deliveryText('share_collect.original_unverified', 'Original access could not be verified.')}
                      </p>
                      <p>{Number.isInteger(reading.supportsCount) && reading.supportsCount >= 0
                        ? deliveryText('share_collect.saved_word_support_count', '{count} saved word supports.').replace('{count}', String(reading.supportsCount))
                        : deliveryText('share_collect.word_supports_unverified', 'Saved word supports could not be checked.')}</p>
                      {['partial', 'unavailable'].includes(reading.supportsStatus) && <p className="text-amber-900">{deliveryText('share_collect.word_supports_partial', 'Some word supports are unavailable. Check the student view.')}</p>}
                      {reading.capabilities && <div className="mt-1 space-y-1" data-reading-capabilities>
                        {reading.form === 'adapted' && Number.isInteger(reading.capabilities.adaptedSupports?.activeCount) && <p>{deliveryText('share_collect.adapted_support_count', '{count} saved supports on the adapted text.').replace('{count}', String(reading.capabilities.adaptedSupports.activeCount))}</p>}
                        {reading.capabilities.adaptedSupports?.reason === 'stale-identity' && <p className="text-amber-900">{deliveryText('share_collect.adapted_supports_stale', 'The adapted text changed. Its saved supports need review.')}</p>}
                        {reading.capabilities.adaptedSupports?.reason === 'not-shown' && <p className="text-amber-900" data-adapted-help-hidden>{deliveryText('share_collect.adapted_supports_hidden', 'Word help on the adapted text is hidden, so students will not receive it. To include it, choose Show word help to students in the reader, then share again.')}</p>}
                        {reading.capabilities.adaptedSupports?.reason === 'validator-unavailable' && <p className="text-amber-900">{deliveryText('share_collect.adapted_supports_unverified', 'Saved supports on the adapted text could not be checked.')}</p>}
                        {reading.capabilities.adaptedSupports?.inclusion === 'partial' && <p className="text-amber-900">{deliveryText('share_collect.adapted_supports_partial', 'Some saved supports on the adapted text are unavailable.')}</p>}
                        {reading.capabilities.pictures?.reason === 'validator-unavailable' && <p className="text-amber-900">{deliveryText('share_collect.reading_pictures_unverified', 'Some support pictures could not be checked.')}</p>}
                        {Number.isInteger(reading.capabilities.pictures?.includedCount) && <p>{deliveryText('share_collect.reading_picture_count', '{count} support pictures included.').replace('{count}', String(reading.capabilities.pictures.includedCount))}</p>}
                        {reading.capabilities.pictures?.omittedCount > 0 && <p className="text-amber-900">{deliveryText('share_collect.reading_pictures_omitted', '{count} support pictures were omitted because of format or size limits.').replace('{count}', String(reading.capabilities.pictures.omittedCount))}</p>}
                        <p data-reading-audio-capability className={reading.capabilities.referenceAudio?.inclusion === 'omitted' ? 'text-amber-900' : ''}>{reading.capabilities.referenceAudio?.inclusion === 'included'
                          ? deliveryText('share_collect.reading_audio_included_unchecked', 'Saved reading audio is included. Playback on the student device has not been checked.')
                          : reading.capabilities.referenceAudio?.inclusion === 'omitted'
                            ? deliveryText('share_collect.reading_audio_omitted', 'Saved reading audio is not included in this link.')
                            : deliveryText('share_collect.reading_audio_unverified', 'Saved reading audio could not be checked.')}</p>
                        {reading.capabilities.citations?.inclusion === 'included' && <p>{deliveryText('share_collect.reading_references_included', 'The reading’s saved references are included.')}</p>}
                      </div>}
                      {reading.incomplete === true && <p className="text-amber-900">{deliveryText('share_collect.reading_reduced', 'This reading was reduced for this link. Check the student view.')}</p>}
                    </li>)}
                  </ul>
                </details>}
                <p className="mt-2 text-xs text-slate-600">{deliveryText('share_collect.packet_summary_scope', 'This describes the saved link. Use Test as student to check the reading experience.')}</p>
              </section>
            )}
            <div className="mb-3 rounded-xl bg-violet-100 border border-violet-200 px-3 py-2 text-start">
              <p className="text-xs font-black text-violet-950">{t('share_collect.students_scan_to_open_the_assignment') || 'Students scan to open the assignment on their own time.'}</p>
              <p className="text-xs text-violet-800 mt-0.5">{t('share_collect.this_qr_does_not_join_your') || 'This QR does not join your class, show a session code, or connect to live pacing.'}</p>
            </div>
            {qrShareModal.type === 'assignment-pack-hosted' && qrShareModal.sharedActivity && (
              <details className="mb-3 rounded-xl border border-sky-200 bg-sky-50 p-3 text-start">
                <summary className="cursor-pointer text-xs font-black text-sky-900">{t('share_collect.manage_shared') || 'Manage shared'} {qrShareModal.sharedActivity.type === 'rating' ? _alloS2T("share_surfaces.ui.class_rating", "class rating") : qrShareModal.sharedActivity.type === 'survey' ? 'survey' : qrShareModal.sharedActivity.type === 'poll' ? _alloS2T("share_surfaces.ui.class_poll", "class poll") : qrShareModal.sharedActivity.type === 'discussion' ? _alloS2T("share_surfaces.ui.class_discussion", "class discussion") : qrShareModal.sharedActivity.type === 'exit-ticket' ? _alloS2T("share_surfaces.ui.exit_ticket", "exit ticket") : qrShareModal.sharedActivity.type === 'question_board' ? _alloS2T("share_surfaces.ui.question_board", "question board") : qrShareModal.sharedActivity.type === 'availability' ? _alloS2T("share_surfaces.ui.availability_poll", "availability poll") : qrShareModal.sharedActivity.type === 'signup' ? 'sign-up sheet' : 'class Word Cloud'}</summary>
                <p className="mt-2 text-xs leading-relaxed text-sky-800">{qrShareModal.sharedActivity.type === 'rating' ? _alloS2T("share_surfaces.ui.students_rate_on_their_own_time", "Students rate on their own time. Only the anonymous distribution appears after the participation threshold.") : qrShareModal.sharedActivity.type === 'poll' ? _alloS2T("share_surfaces.ui.students_vote_on_their_own_time", "Students vote on their own time. Results update as learners submit responses.") : qrShareModal.sharedActivity.type === 'exit-ticket' ? _alloS2T("share_surfaces.ui.students_complete_the_exit_ticket_on", "Students complete the exit ticket on their own time. Open this section later from Recent homework links to review responses.") : (qrShareModal.sharedActivity.type === 'availability' || qrShareModal.sharedActivity.type === 'signup') ? _alloS2T("share_surfaces.ui.participants_choose_options_on_their_own", "Participants choose options on their own time. Open this section later from Recent homework links to review selections.") : _alloS2T("share_surfaces.ui.students_contribute_on_their_own_time", "Students contribute on their own time. Open this section later from Recent homework links to approve or hide entries.")}</p>
                <div className="mt-3">
                  {qrShareMailbox ? <SharedAssignmentActivityPanel
                    mode="teacher"
                    activity={qrShareModal.sharedActivity}
                    mailbox={qrShareMailbox}
                    admin={qrShareMailbox.admin}
                    addToast={addToast}
                  /> : <p role="status" className="text-xs text-slate-700">{deliveryText('share_collect.reconnect_original_mailbox', 'Reconnect the Class Mailbox used for this assignment to view or manage its activity.')}</p>}
                </div>
              </details>
            )}
            <p role="status" aria-live="polite" aria-atomic="true" className="text-xs text-slate-600 mb-3">{qrShareModal.noQr ? deliveryText('share_collect.link_ready', 'Homework link ready') : qrShareSvg ? (t('share_collect.ready_to_scan') || 'Ready to scan') : qrShareError ? (t('share_collect.qr_unavailable_use_link') || 'QR unavailable - use the link below') : (t('share_collect.validating_qr_code') || 'Validating QR code...')} &middot; {(t('share_collect.expires_on') || 'Expires {date}.').replace('{date}', qrShareModal.expiresAt ? new Date(qrShareModal.expiresAt).toLocaleDateString() : (t('share_collect.expires_default_window') || '14 days after creation'))}</p>
            <button
              type="button"
              data-homework-link-action="copy"
              data-help-key="homework_qr_copy_link"
              onClick={() => {
                if (typeof copyToClipboard === 'function') copyToClipboard(qrShareModal.url);
                setCopiedHomeworkLink(true);
                if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
                copyTimerRef.current = setTimeout(() => setCopiedHomeworkLink(false), 2200);
              }}
              className={`w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold rounded-lg p-2 break-all border ${qrFocusBtn} ${copiedHomeworkLink ? 'text-emerald-950 bg-emerald-100 border-emerald-400' : 'text-violet-900 hover:text-violet-950 bg-violet-100 border-violet-300 hover:border-violet-500'}`}
            >
              {copiedHomeworkLink
                ? deliveryText('share_collect.link_copied_button', 'Link copied!')
                : (qrShareModal.type === 'assignment-pack-hosted' ? deliveryText('share_collect.copy_hosted_link', 'Copy hosted homework link') : qrShareModal.type === 'assignment-pack' ? deliveryText('share_collect.copy_self_contained_link', 'Copy self-contained link') : deliveryText('share_collect.copy_homework_link', 'Copy homework link'))} <Copy size={12} aria-hidden="true"/>
            </button>
            {copiedHomeworkLink && (
              <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
                {deliveryText('share_collect.link_copied_announce', 'Homework link copied to clipboard.')}
              </p>
            )}
            <input data-help-key="homework_qr_link_input" aria-label={t('share_collect.link_aria') || 'Selectable homework link'} readOnly value={qrShareModal.url || ''} onFocus={event => event.target.select()} className="mt-2 min-h-11 w-full rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-violet-600" />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button" data-homework-link-action="test" data-help-key="homework_qr_test_student" onClick={testHomeworkAsStudent} className={`flex min-h-11 items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 p-2 text-xs font-bold text-emerald-900 hover:border-emerald-500 ${qrFocusBtn}`}>
                {t('share_collect.test_as_student') || 'Test as student'} <ExternalLink size={12} aria-hidden="true"/>
              </button>
              <button type="button" data-homework-link-action="print" data-help-key="homework_qr_print" onClick={() => printQrSheet(qrShareSvg, 'AlloFlow homework assignment', qrShareModal.title, `${deliveryText('share_collect.print_sheet_resources', 'Teacher-prepared resources')} · ${qrShareModal.aiPolicy === 'student-byok' ? deliveryText('share_collect.personal_ai_optional', 'Personal AI optional') : deliveryText('share_collect.student_ai_off', 'Student AI off')} · ${deliveryText('share_collect.no_live_session', 'No live session')}`)} disabled={!qrShareSvg} className={`flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white p-2 text-xs font-bold text-slate-800 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-50 ${qrFocusBtn}`}>
                {t('share_collect.print_qr') || 'Print QR'} <Printer size={12} aria-hidden="true"/>
              </button>
            </div>
            {qrShareModal.type !== 'assignment-pack' && (
              <button type="button" data-help-key="homework_qr_revoke" onClick={revokeHomeworkAssignment} className={`w-full min-h-11 mt-2 flex items-center justify-center gap-2 text-xs font-bold text-red-800 bg-red-50 border border-red-300 hover:border-red-500 rounded-lg p-2 ${qrFocusBtn}`}>
                {t('share_collect.revoke_homework_link') || 'Revoke homework link'} <Trash2 size={12} aria-hidden="true"/>
              </button>
            )}
            {qrShareModal.type === 'assignment-pack' && <p className="text-xs text-amber-800 mt-2">{t('share_collect.self_contained_links_cannot_be_remotely') || 'Self-contained links cannot be remotely revoked; their built-in expiration still applies.'}</p>}
            {(qrShareModal.type === 'assignment' || qrShareModal.type === 'assignment-pack') && (() => {
              const buildConversionOptions = (isHosted) => {
                const opts = isHosted
                  ? { includeSharedActivity: Boolean(qrShareModal.sharedActivity), aiPolicy: qrShareModal.aiPolicy === 'student-byok' ? 'student-byok' : 'off' }
                  : { aiPolicy: qrShareModal.aiPolicy === 'student-byok' ? 'student-byok' : 'off' };
                ['dueAt', 'assessmentMode', 'classId', 'assignmentId'].forEach(k => {
                  if (qrShareModal[k] != null && qrShareModal[k] !== '') opts[k] = qrShareModal[k];
                });
                if (qrShareModal.researchMeta != null) opts.researchMeta = qrShareModal.researchMeta;
                if (qrShareModal.sharedActivity != null) opts.sharedActivity = qrShareModal.sharedActivity;
                return opts;
              };
              return (
                <React.Fragment>
                  <p className="mt-2 text-xs text-slate-600">{canConvertSelection
                    ? deliveryText('share_collect.convert_saved_selection', 'Another link type uses the current saved versions of these resources and keeps this link’s student AI setting.')
                    : deliveryText('share_collect.reselect_for_conversion', 'To create another link type, select the resources again in History. This saved link does not have a reusable selection.')}</p>
                  {qrShareModal.type === 'assignment' && (
                    <button type="button" data-help-key="homework_qr_convert_self_contained" onClick={() => { if (canConvertSelection) createSelfContainedHomeworkLink(conversionIds.slice(), buildConversionOptions(false)); }} disabled={!canConvertSelection} className={`w-full min-h-11 mt-2 flex items-center justify-center gap-2 text-xs font-bold text-emerald-800 hover:text-emerald-900 bg-emerald-50 border border-emerald-300 hover:border-emerald-400 rounded-lg p-2 disabled:opacity-60 disabled:cursor-not-allowed ${qrFocusBtn}`}>
                      {t('share_collect.make_self_contained_version_no_accounts') || 'Make self-contained version (no accounts needed)'} <Share2 size={12} aria-hidden="true"/>
                    </button>
                  )}
                  <button type="button" data-help-key="homework_qr_host_mailbox" onClick={() => { if (canConvertSelection) hostPackOnMailbox(conversionIds.slice(), buildConversionOptions(true)); }} disabled={mbBusy || !canConvertSelection} className={`w-full min-h-11 mt-2 flex items-center justify-center gap-2 text-xs font-bold text-indigo-800 hover:text-indigo-900 bg-indigo-50 border border-indigo-300 hover:border-indigo-400 rounded-lg p-2 disabled:opacity-60 ${qrFocusBtn}`}>
                    {mbBusy ? deliveryText('share_collect.uploading_to_mailbox', 'Uploading to your mailbox…') : deliveryText('share_collect.host_on_mailbox', 'Host on Class Mailbox (small QR, images OK)')} <Share2 size={12} aria-hidden="true"/>
                  </button>
                </React.Fragment>
              );
            })()}
            {qrShareModal.type === 'assignment-pack-hosted' ? (
              <p className="text-xs text-slate-600 mt-3">{t('share_collect.the_activity_images_included_is_stored') || 'The activity (images included) is stored in YOUR Google Drive via your Class Mailbox — students need no account, and'} {qrShareModal.aiPolicy === 'student-byok' ? deliveryText('share_collect.may_connect_own_ai', 'may connect their own AI provider for that tab') : deliveryText('share_collect.ai_stays_off', 'AI stays off')}. {deliveryText('share_collect.delete_from_drive_folder', 'Delete it any time from the "AlloFlow Class Mailbox" Drive folder.')}</p>
            ) : qrShareModal.type === 'assignment-pack' ? (
              <p className="text-xs text-slate-600 mt-3">{t('share_collect.the_whole_activity_travels_inside_the') || 'The whole activity travels inside the link — students need no account, nothing is stored online, and'} {qrShareModal.aiPolicy === 'student-byok' ? deliveryText('share_collect.they_may_connect_own_ai', 'they may connect their own AI provider for that tab') : deliveryText('share_collect.ai_stays_off', 'AI stays off')}.{typeof qrShareModal.sizeChars === 'number' ? ' ' + deliveryText('share_collect.link_size_kb', 'Link size about {kb} KB.').replace('{kb}', String(Math.max(1, Math.round(qrShareModal.sizeChars / 1024)))) + (qrShareModal.sizeChars > 8000 ? ' ' + deliveryText('share_collect.long_link_warning', 'Very long links can be cut off by some apps. Google Classroom and email handle them well.') : '') : ''}</p>
            ) : (
              <p className="text-xs text-slate-600 mt-3">{qrShareModal.aiPolicy === 'student-byok' ? deliveryText('share_collect.students_open_personal_ai', 'Students open teacher-prepared resources and may connect their own AI provider for that tab.') : deliveryText('share_collect.students_open_ai_off', 'Students open teacher-prepared resources with AI generation off.')}</p>
            )}
          </div>
  );
}
// Extracted from AlloFlowANTI.txt (class-mailbox-setup).
function ClassMailboxSetupView(props) {
  const _alloS2T = makeSessionText(props.t);
  const { pendingMailboxShare, cancelPendingMailboxShare, closeMailboxSetup, ClipboardList, Copy, ExternalLink, Eye, EyeOff, FolderDown, Maximize, Printer, Sparkles, X, addDirectionsToPack, alloPersistMailboxConfig, closeAllMailboxSessions, connectMailbox, copyMailboxScriptSource, copyToClipboard, deriveDirectionsDraft, directionsDeriving, exportMailboxConfig, handleRemoveLiveStudent, importMailboxConfig, mailboxScriptState, mbAdminInput, mbBusy, mbConfig, mbDirectionsDraft, mbHwEvidence, mbLive, mbMode, mbNow, mbQrSvg, mbQrError = false, mbResumable, mbRoster, mbShowAdmin, mbStatus, mbUrlInput, openStudentQrPreview, printQrSheet, requestEndLiveSession, resumeMailboxLiveSession, retryMailboxScriptSource, rotateMailboxAdmin, sendPackHome, setMbAdminInput, setMbConfig, setMbDirectionsDraft, setMbMode, setMbPanelOpen, setMbResumable, setMbShowAdmin, setMbStatus, setMbUrlInput, setShowDirectionsComposer, setShowSessionModal, shareFullPackToMailbox, startMailboxLiveSession, t } = props;
  const tx = _alloS2T;
  const currentMailboxVersion = props.mailboxScriptVersion || 36;
  const rememberControl = <label className="mb-3 flex min-h-11 cursor-pointer items-center gap-2 text-start text-xs font-semibold text-slate-700">
    <input type="checkbox" checked={!!props.mbRemember} disabled={mbBusy} onChange={event => props.setMbRemember?.(event.target.checked)} />
    {tx('mailbox.remember_private_device', 'Remember the address and teacher token on this private device. Leave off on shared computers.')}
  </label>;
  const scriptEditorStep = () => {
    const template = tx('mailbox.open_script_editor', 'Open {link} using the same Google account.');
    const parts = template.split('{link}');
    const [before, after] = parts.length === 2 ? parts : ['Open ', ' using the same Google account.'];
    return <>{before}<a href="https://script.new" dir="ltr" target="_blank" rel="noopener noreferrer" className="font-mono font-bold text-indigo-700 underline underline-offset-2">script.new</a>{after}</>;
  };
  const ownerManifest = "{\n  \"timeZone\": \"America/New_York\",\n  \"dependencies\": {\n    \"enabledAdvancedServices\": [\n      { \"userSymbol\": \"Drive\", \"version\": \"v3\", \"serviceId\": \"drive\" }\n    ]\n  },\n  \"exceptionLogging\": \"STACKDRIVER\",\n  \"runtimeVersion\": \"V8\",\n  \"webapp\": {\n    \"access\": \"ANYONE_ANONYMOUS\",\n    \"executeAs\": \"USER_DEPLOYING\"\n  },\n  \"oauthScopes\": [\n    \"https://www.googleapis.com/auth/userinfo.email\",\n    \"https://www.googleapis.com/auth/drive.file\",\n    \"https://www.googleapis.com/auth/script.external_request\"\n  ]\n}";
  const liteManifest = "{\n  \"timeZone\": \"America/New_York\",\n  \"dependencies\": {},\n  \"exceptionLogging\": \"STACKDRIVER\",\n  \"runtimeVersion\": \"V8\",\n  \"webapp\": {\n    \"access\": \"ANYONE_ANONYMOUS\",\n    \"executeAs\": \"USER_DEPLOYING\"\n  },\n  \"oauthScopes\": []\n}";
  const closeSetup = typeof closeMailboxSetup === 'function' ? closeMailboxSetup : () => setMbPanelOpen(false);
  const connectionButtonRef = React.useRef(null);
  const closeButtonRef = React.useRef(null);
  const restoreFocusAfterCancelRef = React.useRef(false);
  const [confirmRotateToken, setConfirmRotateToken] = React.useState(false);
  const [confirmForgetMailbox, setConfirmForgetMailbox] = React.useState(false);
  // The prefix is a UI hint that survives existing config export and restore.
  // Authorization and accepted operations are always enforced by the script.
  const [liteSetup, setLiteSetup] = React.useState(true);
  const lite = mbConfig ? String(mbConfig.admin || '').startsWith('lite1_') : liteSetup && !pendingMailboxShare;
  const copyLite = async () => {
    try {
      const typed = String(mbAdminInput || '').trim();
      if (!mbConfig && typed && !/^lite1_[A-Za-z0-9_-]{18,90}$/.test(typed)) {
        setMbStatus(tx('mailbox.lite_token_invalid', 'Use your private lite1_ token or clear the token field to create one for a new project.'));
        return;
      }
      const key = mbConfig || typed ? typed : 'lite1_' + Array.from(window.crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
      const marker = "var PRECONFIGURED_ADMIN_TOKEN = '';";
      if (!mailboxLiteSource.includes(marker)) throw Error('Missing token placeholder');
      // Existing deployments already have an admin property. Never copy a
      // credential into an update or reset the current token during rotation.
      const script = mbConfig ? mailboxLiteSource : mailboxLiteSource.replace(marker, "var PRECONFIGURED_ADMIN_TOKEN = '" + key + "';");
      if (typeof window.alloCopyText === 'function') {
        if (!await window.alloCopyText(script)) throw Error('Copy failed');
      } else await navigator.clipboard.writeText(script);
      if (mbConfig) {
        setMbStatus(tx('mailbox.lite_updated', 'Update copied. Replace Code.gs in the same Lite project, save and deploy a new version of the existing web app.'));
        return;
      }
      setMbAdminInput(key);
      setMbStatus(tx('mailbox.lite_copied', 'Lite script copied. Keep this tab open and paste only into your private project.'));
    } catch (_) {
      setMbStatus(tx('mailbox.lite_copy_failed', 'Could not copy Mailbox Lite. Check clipboard permission and try again.'));
    }
  };
  const [copiedState, setCopiedState] = React.useState({ kind: '', message: '' });
  const copiedTimerRef = React.useRef(null);
  const mbFocusBtn = 'transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2';
  React.useEffect(() => () => { if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current); }, []);
  const copyWithFeedback = (value, kind, message) => {
    if (typeof copyToClipboard === 'function') copyToClipboard(value);
    setCopiedState({ kind, message });
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = setTimeout(() => setCopiedState({ kind: '', message: '' }), 2200);
  };
  React.useEffect(() => { _ensureShareSessionA11yCss(); }, []);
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
  const connectAction = pendingMailboxShare ? tx('mailbox.connect_and_share', 'Connect and share') : tx('mailbox.connect_self_test', 'Connect & self-test');
  const connectLabel = mbBusy ? (pendingMailboxShare ? tx('mailbox.connecting_pending', 'Connecting…') : tx('mailbox.testing_connection', 'Testing…'))
    : connectAction;
  return (
<div
  data-share-session-surface="true"
  data-help-key="class_mailbox_setup_panel"
  className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full relative text-start max-h-[90vh] overflow-y-auto"
  onClick={e => e.stopPropagation()}
  onKeyDown={event => {
    if (event.key === 'Escape' && (confirmRotateToken || confirmForgetMailbox)) {
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      event.stopPropagation();
      setConfirmRotateToken(false);
      setConfirmForgetMailbox(false);
    }
  }}
>
            <button type="button" data-share-close ref={closeButtonRef} onClick={closeSetup} className={`absolute top-3 end-3 min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-600 hover:bg-slate-100 ${mbFocusBtn}`} aria-label={t('common.close') || 'Close'}><X size={20} aria-hidden="true"/></button>
            <h2 data-mailbox-title className="pe-12 text-xl font-black text-slate-900 mb-1">{t('mailbox.live_class_without_accounts') || 'Live class without accounts'} <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 rounded px-1.5 py-0.5 align-middle">{tx('mailbox.beta_badge', 'beta')}</span></h2>
            {!mbConfig && !pendingMailboxShare && (
              <fieldset data-help-key="class_mailbox_mode_choice" className="my-3">
                <legend className="font-bold text-sm text-slate-800">{tx('mailbox.choose_type', 'Choose a mailbox')}</legend>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {[true, false].map(isLite => <button key={String(isLite)} type="button" data-help-key="class_mailbox_mode_choice" aria-pressed={lite === isLite}
                    disabled={mbBusy} className={mbFocusBtn + ' p-3 rounded-xl text-start text-xs border ' + (lite === isLite ? 'border-indigo-600 bg-indigo-50 text-indigo-950' : 'border-slate-300 bg-white text-slate-700')}
                    onClick={() => {
                      if (lite === isLite) return;
                      setLiteSetup(isLite);
                      props.setMbRemember?.(false);
                      setMbShowAdmin(false);
                      setMbAdminInput('');
                      setMbUrlInput('');
                      setMbStatus('');
                    }}>
                    <b className="block text-sm">{isLite ? tx('mailbox.lite_option', 'Mailbox Lite (pilot)') : tx('mailbox.full_option', 'Full mailbox')}</b>
                    {isLite ? tx('mailbox.lite_for_class', 'Teach live or collect work in class. Keep this tab open and save results locally.') : tx('mailbox.full_for_later', 'Host assignments, collect work later and keep submissions in your Drive.')}
                  </button>)}
                </div>
              </fieldset>
            )}
            {lite ? <div className="mb-3 text-sm text-indigo-950 space-y-2">
              <p>{tx('mailbox.lite_privacy', 'Mailbox Lite encrypts live messages, lesson content, roster names and quiz receipts on your devices. Google Apps Script can still see session IDs, timing, field names and some activity controls. No Drive backups or hosted homework.')}</p>
              <p><b>{tx('mailbox.lite_secret', 'Keep the QR and link private.')}</b> {tx('mailbox.lite_resume_help', 'They contain the class key. Use the original teacher browser to resume. Saving your mailbox connection does not save the class key.')}</p>
              {mbConfig && !mbLive && <details>
                <summary className="cursor-pointer font-bold">{tx('mailbox.lite_update_title', 'Update an existing Lite deployment')}</summary>
                <p>{tx('mailbox.lite_update_steps', 'End any active classes. Replace Code.gs in the same Lite project, save, then choose Deploy → Manage deployments → Edit → New version → Deploy.')}</p>
                <button type="button" className={mbFocusBtn + ' min-h-11 font-bold underline'} onClick={copyLite}>{tx('mailbox.lite_copy_update', 'Copy encrypted Lite update')}</button>
              </details>}
            </div> : <p className="text-xs text-slate-600 mb-3">{t('mailbox.runs_from_a_google_apps_script') || 'Runs from a Google Apps Script project that you create and control. Students use codenames and scan a QR without signing into Google. Live state is temporary; hosted homework and completed mailbox submissions are saved in your private Drive folder.'}</p>}
            {pendingMailboxShare && (
              <section data-pending-mailbox-share aria-labelledby="mailbox-pending-share-title" className="mb-4 rounded-xl border-2 border-indigo-300 bg-indigo-50 p-3 text-start">
                <h3 id="mailbox-pending-share-title" className="text-sm font-black text-indigo-950">{tx('mailbox.waiting_to_share', 'Waiting to share')}</h3>
                <p role="status" aria-live="polite" className="mt-1 break-words text-sm font-bold text-slate-900">{pendingMailboxShare.title}</p>
                <p className="mt-1 text-xs text-slate-700">{tx('mailbox.pending_resource_count', 'Resources: {count}').replace('{count}', String(pendingMailboxShare.resourceCount ?? 0))} · {pendingMailboxShare.aiPolicy === 'student-byok' ? tx('share_collect.personal_ai_optional', 'Personal AI optional') : tx('share_collect.student_ai_off', 'Student AI off')}</p>
                {pendingMailboxShare.sharedActivityTitle && <p className="mt-1 break-words text-xs text-slate-700">{tx('mailbox.pending_shared_activity', 'Shared activity:')} {pendingMailboxShare.sharedActivityTitle}</p>}
                <p className="mt-2 text-xs leading-relaxed text-indigo-950">{tx('mailbox.pending_share_explanation', 'Connect to upload this prepared assignment. Closing setup cancels the pending share.')}</p>
                {mbConfig && Number(mbConfig.v || 0) < pendingMailboxShare.requiredMailboxVersion && <p className="mt-2 text-xs font-semibold text-amber-900">{tx('mailbox.pending_needs_update', 'Update the mailbox script to v{version} or newer before sharing.').replace('{version}', String(pendingMailboxShare.requiredMailboxVersion))}</p>}
                <button type="button" onClick={cancelWaitingShare} className={`mt-3 min-h-11 w-full rounded-lg border border-indigo-300 bg-white px-3 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-100 ${mbFocusBtn}`}>{tx('mailbox.cancel_pending_share', 'Cancel pending share')}</button>
                {mbConfig && <button type="button" ref={connectionButtonRef} onClick={connectMailbox} disabled={mbBusy} className={`mt-2 min-h-11 w-full rounded-lg bg-indigo-600 p-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60 ${mbFocusBtn}`}>{connectLabel}</button>}
              </section>
            )}
            <div className="space-y-2 mb-4">
{!lite && <>              <details className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <summary className="cursor-pointer font-black">{t('mailbox.why_might_google_say_unverified_app') || 'Why might Google say “unverified app” or “unsafe”?'}</summary>
                <div className="mt-2 space-y-2 leading-relaxed">
                  <p>{t('mailbox.google_can_show_this_warning_because') || 'Google can show this warning because a script you create for yourself is an unpublished OAuth app, not because Google has identified this mailbox as malware. The warning is still meaningful: continue only when'} <b>{t('mailbox.you_created_this_apps_script_project') || 'you created this Apps Script project'}</b>{t('mailbox.pasted_code_from_the_alloflow_copy') || ', pasted code from the AlloFlow copy shown here, and recognize the Google account and project name. Cancel if the prompt is unexpected or belongs to someone else.'}</p>
                  <p>{t('mailbox.the_script_requests_google_drive_access') || 'The script requests Google Drive access to create the private “AlloFlow Class Mailbox” folder for hosted activities, admin-token recovery, and student submissions. You can review the code before authorizing and revoke access later from your Google Account connections.'}</p>
                  <a href="https://developers.google.com/apps-script/guides/services/authorization" target="_blank" rel="noopener noreferrer" className="font-bold text-amber-900 underline underline-offset-2">{t('mailbox.google_s_apps_script_authorization_explanation') || 'Google’s Apps Script authorization explanation'}</a>
                </div>
              </details></>}
              <details className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-950">
                <summary data-help-key="class_mailbox_privacy_checklist" className="cursor-pointer font-black">{t('mailbox.k_12_privacy_ferpa_checklist_is') || 'K–12 privacy / FERPA checklist: is this appropriate for my class?'}</summary>
                <div className="mt-2 space-y-2 leading-relaxed">
                  <p><b>{t('mailbox.a_google_account_alone_does_not') || 'A Google account alone does not make a workflow FERPA-compliant.'}</b> {t('mailbox.use_a_school_managed_google_workspace') || 'Use a school-managed Google Workspace for Education account when available, confirm that Apps Script and this workflow are approved by your school or district, and follow local consent, records, security, and retention policies. If your administrator blocks “Anyone” web apps, ask IT rather than bypassing that control with a personal account.'}</p>
                  <ul className="list-disc ms-4 space-y-1">
                    <li>{t('mailbox.use_student_codenames_do_not_ask') || 'Use student codenames; do not ask students to enter names, emails, disability information, or other unnecessary identifiers.'}</li>
                    <li>{t('mailbox.treat_each_qr_link_as_a') || 'Treat each QR/link as a classroom invitation: anyone who receives it can attempt to join or submit until it expires.'}</li>
                    <li>{lite ? tx('mailbox.lite_admin', 'Keep the admin token private and rotate it if exposed. End sessions after class.') : t('mailbox.keep_the_admin_token_private_rotate') || 'Keep the admin token private, rotate it if exposed, and delete submission/homework files from Drive according to district retention rules.'}</li>
                    <li>{t('mailbox.use_only_for_students_and_purposes') || 'Use only for students and purposes approved by your school. This checklist is practical guidance, not a legal determination.'}</li>
                  </ul>
                  <a href="https://studentprivacy.ed.gov/frequently-asked-questions" target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-900 underline underline-offset-2">{t('mailbox.u_s_department_of_education_student') || 'U.S. Department of Education student-privacy FAQ'}</a>
                </div>
              </details>
              <details className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800">
                <summary className="cursor-pointer font-black">{t('mailbox.what_is_stored_where_and_for') || 'What is stored, where, and for how long?'}</summary>
                <ul className="mt-2 list-disc ms-4 space-y-1 leading-relaxed">
                  <li>{t('mailbox.live_messages_and_class_state_bounded') || 'Live messages and class state: bounded Apps Script cache, normally expiring within 45 minutes to 6 hours and eligible for earlier eviction.'}</li>
                  <li>{t('mailbox.session_recovery_marker_and_random_secret') || 'Session recovery marker and random secret: Script Properties for at most 6 hours.'}</li>
{!lite && <>                  <li>{t('mailbox.hosted_homework_and_completed_mailbox_submission') || 'Hosted homework and completed mailbox submissions: ordinary files in your private “AlloFlow Class Mailbox” Drive folder until you delete them.'}</li>
                  <li>{tx('mailbox.private_note_opt_in', 'A teacher token copy is optional. Only the script owner can create one by running saveMailboxRecoveryNote in the editor. Replace it after rotating the token.')}</li></>}
                  <li>{t('mailbox.no_mailbox_content_is_stored_on') || 'No mailbox content is stored on an AlloFlow-operated server.'}</li>
                </ul>
              </details>
{!lite && <><details className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                <summary className="cursor-pointer font-black">{t('mailbox.how_do_student_saving_and_submissions') || 'How do student saving and submissions work in each mode?'}</summary>
                <ul className="mt-2 list-disc ms-4 space-y-1 leading-relaxed">
                  <li><b>{t('mailbox.mailbox_live_session_or_mailbox_hosted') || 'Mailbox live session or mailbox-hosted homework:'}</b> {t('mailbox.save_submit_uploads_json') || 'Save & Submit uploads the complete student-work JSON automatically to your private Drive mailbox folder. If delivery fails, the student receives a backup download instead.'}</li>
                  <li><b>{t('mailbox.standard_firebase_live_session') || 'Standard Firebase live session:'}</b> {t('mailbox.live_quiz_answer_content_travels_peer') || 'live quiz answer content travels peer-to-peer to the teacher. If that connection is unavailable, only a content-free submission receipt syncs and the answer remains unscored. Progress signals and supported activity metadata sync during the session; the complete portfolio is not retained as a permanent Firebase record.'}</li>
                  <li><b>{t('mailbox.self_contained_non_live_homework') || 'Self-contained/non-live homework:'}</b> {t('mailbox.work_stays_on_the_student_device') || 'work stays on the student device until they download the submission file and send it through your approved LMS, email, or other school workflow.'}</li>
                  <li><b>{t('mailbox.teacher_review') || 'Teacher review:'}</b> {tx('mailbox.review_submissions', 'In AlloFlow’s Submission Inbox, select “Get submissions from Class Mailbox” or import files from the “AlloFlow Class Mailbox” folder in Drive. Then review and grade the work.')}</li>
                </ul>
              </details></>}
            </div>
            {!mbConfig && (
              <div>
                {lite ? <>
                <ol className="list-decimal ms-5 space-y-3 mb-3 text-sm text-slate-800">
                  <li>{tx('mailbox.lite_account', 'Use a district-approved school account.')} <button type="button" data-help-key="class_mailbox_copy_script" className={mbFocusBtn + ' font-bold underline text-indigo-700 min-h-11'} onClick={copyLite}>{tx('mailbox.lite_copy_script', 'Copy private Lite script')}</button>
                    <br/>{tx('mailbox.lite_copy_warning', 'The copy contains your key. Keep it private and leave this tab open.')}</li>
                  <li><a className="font-bold text-indigo-700 underline" href="https://script.new" target="_blank" rel="noopener noreferrer">{tx('mailbox.lite_project', 'Open a new Apps Script project')}</a>. {tx('mailbox.lite_save', 'Replace the starter code, review it, name it Mailbox Lite and save. Keep your full mailbox separate.')}</li>
                  <li>{tx('mailbox.lite_deploy', 'Choose Deploy → New deployment → Web app. Execute as Me. Choose Anyone only if approved by IT. If unavailable, stop and contact IT. Lite needs no Drive, email or external request permissions. Stop if Google requests them or warns that the app is unverified.')}</li>
                  <li>{tx('mailbox.lite_connect', 'Paste the web app URL ending in /exec below and connect. Your admin token is filled in when you copy the script.')} {tx('mailbox.lite_workspace_url_note', 'Both standard (/macros/s/…/exec) and Google Workspace (/a/macros/your-domain/s/…/exec) URLs work.')}</li>
                </ol>
                <details className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-700" data-mailbox-lite-manifest="true">
                  <summary className="cursor-pointer font-bold text-slate-800">{tx('mailbox.lite_it_manifest_summary', 'Optional for school IT: pin zero OAuth scopes (appsscript.json)')}</summary>
                  <ul className="mt-2 list-disc ms-4 space-y-1.5 leading-relaxed">
                    <li>{tx('mailbox.lite_it_manifest_steps', 'In Project Settings, enable Show appsscript.json manifest file. Replace that file with this zero-scope manifest ("oauthScopes": []) and save:')} <button type="button" onClick={() => copyWithFeedback(liteManifest, 'liteManifest', tx('mailbox.lite_manifest_copied', 'Zero-scope Lite manifest copied to clipboard.'))} className={`font-bold text-indigo-700 underline underline-offset-2 ${mbFocusBtn}`}>{tx('mailbox.copy_lite_manifest', 'copy zero-scope manifest')}</button></li>
                    <li>{tx('mailbox.lite_it_scope_guarantee', 'Mailbox Lite uses only Apps Script CacheService, PropertiesService, LockService, ContentService and Utilities — never DriveApp, Session, GmailApp, FormApp or UrlFetchApp.')}</li>
                  </ul>
                </details></> : <>
<p className="text-xs text-slate-700 mb-2 font-bold">{t('mailbox.one_time_setup_about_3_5') || 'One-time setup (about 3–5 minutes):'}</p>
                <ol className="text-xs text-slate-600 list-decimal ms-4 space-y-1.5 mb-3">
                  <li>{t('mailbox.sign_into_the') || 'Sign into the'} <b>{t('mailbox.school_managed_google_account') || 'school-managed Google account'}</b> {t('mailbox.that_should_own_the_mailbox_and') || 'that should own the mailbox and confirm this use is allowed by your school or district.'}</li>
                  <li>{t('mailbox.copy_and_review_the_mailbox_script') || 'Copy and review the mailbox script:'} <button type="button" data-help-key="class_mailbox_copy_script" onClick={copyMailboxScriptSource} disabled={mailboxScriptState.status !== 'ready'} aria-busy={mailboxScriptState.status === 'loading'} className="font-bold text-indigo-700 underline underline-offset-2 disabled:cursor-wait disabled:text-slate-500">{mailboxScriptState.status === 'loading' ? _alloS2T("share_surfaces.ui.preparing_script_code", "preparing script code…") : mailboxScriptState.status === 'error' ? _alloS2T("share_surfaces.ui.script_unavailable", "script unavailable") : _alloS2T("share_surfaces.ui.copy_script_code", "copy script code")}</button>{mailboxScriptState.status === 'error' && <> (<button type="button" onClick={retryMailboxScriptSource} className="font-bold text-indigo-700 underline underline-offset-2">{t('mailbox.retry_loading') || 'retry loading'}</button>)</>} {t('mailbox.or') || '(or'} <a href="https://alloflow-cdn.pages.dev/apps_script/session_mailbox/Code.gs" target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-700 underline underline-offset-2">{t('mailbox.view_the_same_source_online') || 'view the same source online'}</a>). {tx('mailbox.auto_token_note', 'A private admin token is automatically baked into the copied script and pre-filled below.')}</li>
                  <li>{scriptEditorStep()} {tx('mailbox.replace_starter', 'In Code.gs, select all the starter code with Ctrl+A (Cmd+A on a Mac). Paste the copied script and save it. Rename the project “AlloFlow Class Mailbox”.')}</li>
                  <li>{tx('mailbox.required_manifest', 'In Project Settings, show appsscript.json. Replace it with this manifest and save. It limits Drive access to files made or authorized for this app.')} <button type="button" onClick={() => copyToClipboard(ownerManifest)} className="font-bold text-indigo-700 underline underline-offset-2">{tx('mailbox.copy_owner_manifest', 'copy manifest')}</button></li>
                  <li>{tx('mailbox.full_deploy', 'Deploy → New deployment → Web app. Execute as Me. Choose Anyone only if school IT approves the no-sign-in workflow. Review the permissions before deploying. If sign-in is required, use the school portal or offline files.')}</li>
                  <li>{t('mailbox.copy_the_web_app_url_ending') || 'Copy the web app URL ending in'} <b dir="ltr">/exec</b>{t('mailbox.paste_it_below_then_run_the') || ', paste it below, then run the self-test.'}</li>
                </ol>
                <details className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-700">
                  <summary className="cursor-pointer font-bold text-slate-800">{tx('mailbox.owner_existing_help', 'Existing project, folder migration or missing token')}</summary>
                  <ul className="mt-2 list-disc ms-4 space-y-1.5 leading-relaxed">
                    <li>{tx('mailbox.first_owner', 'New script copies include your private token. If the project has no token, run setupMailboxOwner as the deploying account. It preserves the prefilled or existing token.')}</li>
                    <li>{tx('mailbox.current_admin', 'The current admin value in Project Settings → Script properties takes priority over the original script. Copy that value to reconnect after a rotation.')}</li>
                    <li>{tx('mailbox.migrate_folder', 'For an existing mailbox, set mailbox_folder_id in Script properties to its private Drive folder ID. Run testMailboxDrive before sharing. Only use startNewMailboxFolder if you want an empty mailbox.')}</li>
                  </ul>
                </details></>}
                <input dir="ltr" data-help-key="class_mailbox_webapp_url" value={mbUrlInput} onChange={e => setMbUrlInput(e.target.value)} placeholder="https://script.google.com/macros/s/…/exec" className="min-h-11 w-full text-xs border border-slate-300 rounded-lg p-2 mb-2 font-mono placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600" aria-label={t('mailbox.webapp_url_aria') || 'Class Mailbox web app URL'} />
                <input dir="ltr" data-help-key="class_mailbox_admin_token_input" type="password" autoComplete="off" spellCheck={false} value={mbAdminInput} onChange={e => setMbAdminInput(e.target.value)} placeholder={tx('mailbox.admin_autofill', 'Admin token (filled when you copy the script, or paste an existing token)')} className="min-h-11 w-full text-xs border border-slate-300 rounded-lg p-2 mb-2 font-mono placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600" aria-label={tx('mailbox.owner_admin_token_aria', 'Class Mailbox admin token')} />
                {rememberControl}
                {!lite && <p className="mb-2 text-xs text-slate-700">{tx('mailbox.drive_probe_notice', 'The Drive test writes, reads and removes one temporary file. No student information is used.')}</p>}
                <button type="button" data-help-key="class_mailbox_connect_test" ref={connectionButtonRef} onClick={connectMailbox} disabled={mbBusy} className={`w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg p-2.5 disabled:opacity-60 ${mbFocusBtn}`}>
                  {connectLabel}
                </button>
                {typeof importMailboxConfig === 'function' && (
                  <div className="mt-2.5 flex flex-col items-center gap-1 border-t border-slate-200 pt-2">
                    <label className="cursor-pointer text-center text-xs font-bold text-sky-700 underline underline-offset-2 hover:text-sky-900">
                      {t('mailbox.restore_from_a_file') || 'Restore from a file'}
                      <input
                        type="file"
                        accept="application/json,.json"
                        className="sr-only"
                        onChange={(event) => { const file = event.target.files && event.target.files[0]; event.target.value = ''; importMailboxConfig(file); }}
                      />
                    </label>
                    <p className="text-center text-xs leading-relaxed text-slate-600">
                      {t('mailbox.the_saved_file_holds_an_access') || 'The saved file holds an access key for your mailbox. Keep it somewhere you would keep a password, and it will restore this setup on another device or after storage is cleared.'}
                    </p>
                  </div>
                )}
              </div>
            )}
            {/* The connect self-test reports VERSION. Redeploying the current
                script requires owner setup and preserves existing classroom
                credentials at the same deployment URL. */}
            {lite && mbConfig && !mbLive && Number(mbConfig.v) > 0 && Number(mbConfig.v) < currentMailboxVersion && (
              <div className="mb-3 bg-amber-50 border-2 border-amber-200 rounded-xl p-3" data-mailbox-lite-update-notice={mbConfig.v}>
                <p className="text-xs font-bold text-amber-800 mb-2">{tx('mailbox.lite_update_banner', 'Your Mailbox Lite script is v{current}. Update to v{latest} for the latest security and protocol improvements (your existing Lite admin token and URL stay the same):', { current: mbConfig.v, latest: currentMailboxVersion })}</p>
                <ol className="list-decimal list-inside text-xs text-amber-900 space-y-1">
                  <li><button type="button" onClick={copyLite} className={`font-bold underline underline-offset-2 ${mbFocusBtn}`}>{tx('mailbox.lite_copy_update', 'Copy encrypted Lite update')}</button> {tx('mailbox.lite_update_paste', 'and replace Code.gs in your existing Mailbox Lite project.')}</li>
                  <li>{t('mailbox.deploy_manage_deployments_pencil_icon_version') || 'Deploy → Manage deployments → pencil icon → Version:'} <b>{t('mailbox.new_version') || 'New version'}</b> {t('mailbox.deploy') || '→ Deploy.'}</li>
                  <li>{tx('mailbox.reconnect_after_update', 'After updating, press “{action}” here again.', { action: connectAction })}</li>
                </ol>
                <button
                  type="button"
                  disabled={mbBusy}
                  onClick={() => {
                    if (typeof setMbUrlInput === 'function' && mbConfig && mbConfig.url && !String(mbUrlInput || '').trim()) {
                      setMbUrlInput(mbConfig.url);
                    }
                    connectMailbox();
                  }}
                  className={`mt-2.5 min-h-11 w-full flex items-center justify-center gap-2 text-xs font-bold text-white bg-amber-700 hover:bg-amber-800 rounded-lg p-2 transition-all disabled:opacity-60 ${mbFocusBtn}`}
                >
                  {connectLabel}
                </button>
              </div>
            )}
            {!lite && mbConfig && Number(mbConfig.v) > 0 && Number(mbConfig.v) < currentMailboxVersion && (
              <div className="mb-3 bg-amber-50 border-2 border-amber-200 rounded-xl p-3" data-mailbox-update-notice={mbConfig.v}>
                <p className="text-xs font-bold text-amber-800 mb-2">{t('mailbox.your_mailbox_script_is_v') || 'Your mailbox script is v'}{mbConfig.v}. {Number(mbConfig.v) < 28
                  ? tx('mailbox.owner_update_v28', 'Update to v28 to require owner-verified setup and prevent public first-caller enrollment. Existing tokens, Drive files and classroom data are preserved. Keep the same deployment URL:')
                  : Number(mbConfig.v) < 29
                    ? tx('mailbox.update_v29_pickup', 'Update to v29 so the Submission Inbox can collect student submissions from the mailbox, with no Drive downloads. Existing tokens, Drive files and classroom data are preserved. Keep the same deployment URL:')
                    : tx('mailbox.update_setup_notice', 'Update to v{version} for simpler admin setup and security and privacy fixes. Existing tokens, Drive files and classroom data are preserved. Keep the same deployment URL.', { version: currentMailboxVersion })}</p>
                <ol className="list-decimal list-inside text-xs text-amber-900 space-y-1">
                  <li><button type="button" onClick={copyMailboxScriptSource} disabled={mailboxScriptState.status !== 'ready'} aria-busy={mailboxScriptState.status === 'loading'} className="font-bold underline underline-offset-2 disabled:cursor-wait disabled:text-amber-700">{mailboxScriptState.status === 'loading' ? _alloS2T("share_surfaces.ui.preparing_the_updated_script", "Preparing the updated script…") : mailboxScriptState.status === 'error' ? _alloS2T("share_surfaces.ui.updated_script_unavailable", "Updated script unavailable") : _alloS2T("share_surfaces.ui.copy_the_updated_script", "Copy the updated script")}</button>{mailboxScriptState.status === 'error' && <> (<button type="button" onClick={retryMailboxScriptSource} className="font-bold underline underline-offset-2">{t('mailbox.retry_loading') || 'retry loading'}</button>)</>} {t('mailbox.and_paste_it_over_the_old') || 'and paste it over the old code in your Apps Script project (script.google.com → your AlloFlow Class Mailbox).'}</li>
                  <li>{tx('mailbox.full_update_manifest', 'Use the Full appsscript.json manifest. Keep any approved optional Forms permission. Keep the same admin value in Script properties.')} <button type="button" onClick={() => copyToClipboard(ownerManifest)} className="font-bold underline underline-offset-2">{tx('mailbox.copy_owner_manifest', 'copy manifest')}</button></li>
                  <li>{tx('mailbox.full_update_folder', 'Set mailbox_folder_id to the existing private Drive folder ID in Script properties. Run testMailboxDrive as the deploying owner. If there are no old files, run startNewMailboxFolder to start empty.')}</li>
                  <li>{t('mailbox.deploy_manage_deployments_pencil_icon_version') || 'Deploy → Manage deployments → pencil icon → Version:'} <b>{t('mailbox.new_version') || 'New version'}</b> {t('mailbox.deploy') || '→ Deploy.'}</li>
                  <li>{tx('mailbox.reconnect_after_update', 'After updating, press “{action}” here again.', { action: connectAction })}</li>
                </ol>
                <button
                  type="button"
                  disabled={mbBusy}
                  onClick={() => {
                    if (typeof setMbUrlInput === 'function' && mbConfig && mbConfig.url && !String(mbUrlInput || '').trim()) {
                      setMbUrlInput(mbConfig.url);
                    }
                    connectMailbox();
                  }}
                  className="mt-2.5 w-full flex items-center justify-center gap-2 text-xs font-bold text-white bg-amber-700 hover:bg-amber-800 rounded-lg p-2 transition-all disabled:opacity-60"
                >
                  {connectLabel}
                </button>
              </div>
            )}
            {mbConfig && !mbLive && mbResumable.length > 0 && (
              <div className="mb-3 bg-emerald-50 border-2 border-emerald-200 rounded-xl p-3">
                <p className="text-xs font-bold text-emerald-800 mb-2">{mbResumable.length === 1 ? _alloS2T("share_surfaces.ui.a_live_session_is_still_running", "A live session is still running:") : mbResumable.length + (" " + _alloS2T("share_surfaces.ui.live_sessions_are_still_running", "live sessions are still running:"))}</p>
                {mbResumable.map(s => (
                  lite && !/^L1\.[a-f0-9]{64}$/.test(String(s.k)) ? <p key={s.c} className="text-sm">{tx('mailbox.lite_missing_key', 'Class {code} needs its original teacher browser and class key.', { code: s.c })}</p> :
                  <button type="button" key={s.c} data-help-key="class_mailbox_resume_session" onClick={() => resumeMailboxLiveSession(s)} className="w-full flex items-center justify-between gap-2 text-sm font-black text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg p-2.5 transition-all mb-1">
                    <span>{t('mailbox.resume_class') || 'Resume class'} <bdi dir="ltr">{String(s.c).toUpperCase()}</bdi></span>
                    <span aria-hidden="true">↻</span>
                  </button>
                ))}
                <button type="button" onClick={() => setMbResumable([])} className="w-full text-xs font-bold text-slate-600 hover:text-slate-700 underline underline-offset-2 mt-1">{t('mailbox.start_a_new_session_instead') || 'Start a new session instead'}</button>
              </div>
            )}
            {mbConfig && !mbLive && (
              <div>
                <div className="mb-2 text-xs text-slate-600">
                  <p className="break-all">{mbConfig.latencyMs != null ? (t('mailbox.connected_mailbox') || 'Connected mailbox:') : tx('mailbox.saved_address', 'Saved mailbox address')} <bdi dir="ltr" className="font-mono">{mbConfig.url}</bdi></p>
                  {lite && <p className="mt-1 inline-block rounded bg-indigo-100 px-2 py-0.5 font-bold text-indigo-900" data-mailbox-lite-badge="true">{tx('mailbox.lite_connected_badge', 'Mailbox Lite · End-to-end encrypted live sessions · Zero Drive scopes')}</p>}
                  <p className="mt-1 font-semibold">{t('mailbox.script_v') || 'Script v'}{mbConfig.v || '?'} · {mbConfig.latencyMs != null
                    ? tx('mailbox.verified_token', 'Teacher token verified') : tx('mailbox.saved_untested', 'Saved setup. Test again before class.')}</p>
                  {!lite && <p className="mt-1">{mbConfig.driveVerified
                    ? tx('mailbox.drive_verified', 'Drive storage verified.') + ' ' + (mbConfig.forms ? tx('mailbox.forms_on', 'Forms available.') : tx('mailbox.forms_off', 'Optional Forms access is off.'))
                    : tx('mailbox.drive_unchecked', 'Drive storage has not been verified. A connection test uses a temporary file.')}</p>}
                  <p className="mt-1">{mbConfig.remembered === false ? tx('mailbox.this_tab', 'This tab only. Save a private connection file to reconnect.') :
                    mbConfig.saved === false ? tx('mailbox.storage_warning', 'Could not confirm device storage. Save a private connection file.') : tx('mailbox.device_connected', 'Remembered on this device.')}</p>
                  {mbConfig.remembered === false && <>{rememberControl}{props.mbRemember && <p className="text-xs">{tx('mailbox.save_after_retest', 'Test this connection again to save it on this device.')}</p>}</>}
                  {!(Number(mbConfig.v) > 0 && Number(mbConfig.v) < currentMailboxVersion) &&
                    <button type="button" onClick={() => connectMailbox()} disabled={mbBusy} className={mbFocusBtn + ' min-h-11 font-bold text-indigo-700 underline'}>{connectLabel}</button>}
                </div>
                {mbConfig.admin && (
                  <div data-help-key="class_mailbox_admin_token_panel" className="mb-3 bg-slate-50 border border-slate-200 rounded-lg p-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">{t('mailbox.admin_token_save_it_like_a') || 'Admin token — save it like a password'}</p>
                    <div className="flex items-center gap-1">
                      <span dir="ltr" className="text-xs font-mono text-slate-700 truncate flex-1" title={mbShowAdmin ? mbConfig.admin : _alloS2T("share_surfaces.ui.hidden", "Hidden")}>
                        {mbShowAdmin ? mbConfig.admin : '••••••••••••••••••••••••'}
                      </span>
                      <button type="button" aria-pressed={mbShowAdmin} onClick={() => setMbShowAdmin(v => !v)} className={`min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-200 hover:text-slate-900 ${mbFocusBtn}`} title={mbShowAdmin ? _alloS2T("share_surfaces.ui.hide_admin_token", "Hide admin token") : _alloS2T("share_surfaces.ui.reveal_admin_token", "Reveal admin token")} aria-label={mbShowAdmin ? _alloS2T("share_surfaces.ui.hide_admin_token", "Hide admin token") : _alloS2T("share_surfaces.ui.reveal_admin_token", "Reveal admin token")}>
                        {mbShowAdmin ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                      </button>
                      <button type="button" onClick={() => copyWithFeedback(mbConfig.admin, 'admin', tx('mailbox.admin_token_copied', 'Admin token copied to clipboard.'))} className={`min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg text-indigo-700 hover:bg-indigo-100 hover:text-indigo-900 ${mbFocusBtn}`} title={t('mailbox.copy_admin_token') || 'Copy admin token'} aria-label={t('mailbox.copy_admin_token') || 'Copy admin token'}>
                        <Copy size={15} aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{lite
                      ? tx('mailbox.lite_private_recovery', 'Keep your token private. The QR contains the class key. To recover the teacher token, copy admin from Project Settings → Script properties in your private project.')
                      : (t('mailbox.students_never_receive_this_token_the') || 'Students never receive this token. The QR contains only a one-session join secret.')}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {confirmRotateToken ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmRotateToken(false);
                              rotateMailboxAdmin();
                            }}
                            disabled={mbBusy || mbResumable.length > 0}
                            className={`flex-1 min-h-11 text-xs font-bold border border-amber-600 bg-amber-600 text-white hover:bg-amber-700 rounded-md px-2 py-1.5 disabled:opacity-50 ${mbFocusBtn}`}
                          >
                            {t('mailbox.confirm_rotate_token') || 'Confirm rotate token'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRotateToken(false)}
                            className={`min-h-11 text-xs font-bold border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 rounded-md px-3 py-1.5 ${mbFocusBtn}`}
                          >
                            {t('common.cancel') || 'Cancel'}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => { setConfirmForgetMailbox(false); setConfirmRotateToken(true); }}
                          disabled={mbBusy || mbResumable.length > 0}
                          className={`flex-1 min-h-11 text-xs font-bold border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 rounded-md px-2 py-1.5 disabled:opacity-50 ${mbFocusBtn}`}
                          title={mbResumable.length ? _alloS2T("share_surfaces.ui.close_active_sessions_before_rotating", "Close active sessions before rotating") : _alloS2T("share_surfaces.ui.invalidate_the_old_admin_token", "Invalidate the old admin token")}
                        >
                          {t('mailbox.rotate_token') || 'Rotate token'}
                        </button>
                      )}
                      {mbResumable.length > 0 && <button type="button" onClick={closeAllMailboxSessions} disabled={mbBusy} className={`flex-1 min-h-11 text-xs font-bold border border-rose-300 text-rose-700 hover:bg-rose-50 rounded-md px-2 py-1.5 disabled:opacity-50 ${mbFocusBtn}`}>{t('mailbox.close_all_sessions') || 'Close all sessions'}</button>}
                    </div>
                  </div>
                )}
{!lite && mbConfig.driveVerified && <p className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-xs font-semibold text-emerald-900">{tx('mailbox.verified_pickup', 'Collect saved work from the Submission Inbox. Closing a link does not delete returns already in Drive.')}</p>}
                <button type="button" data-help-key="class_mailbox_start_live" onClick={startMailboxLiveSession} disabled={mbBusy} className={`w-full min-h-11 flex items-center justify-center gap-2 text-sm font-black text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl p-3 disabled:opacity-60 ${mbFocusBtn}`}>
                  {mbBusy ? _alloS2T("share_surfaces.ui.starting", "Starting…") : _alloS2T("share_surfaces.ui.teach_live", "Teach live")}
                </button>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" data-help-key="class_mailbox_backup_restore" onClick={exportMailboxConfig} className={`flex-1 min-h-11 rounded-lg px-2 text-xs font-bold text-sky-700 underline underline-offset-2 hover:text-sky-900 ${mbFocusBtn}`}>{t('mailbox.save_setup_to_a_file') || 'Save setup to a file'}</button>
                  <label data-help-key="class_mailbox_backup_restore" className="flex-1 min-h-11 inline-flex items-center justify-center cursor-pointer rounded-lg px-2 text-center text-xs font-bold text-sky-700 underline underline-offset-2 hover:text-sky-900 focus-within:ring-2 focus-within:ring-indigo-600">
                    {t('mailbox.restore_from_a_file') || 'Restore from a file'}
                    <input
                      type="file"
                      accept="application/json,.json"
                      className="sr-only"
                      onChange={(event) => { const file = event.target.files && event.target.files[0]; event.target.value = ''; importMailboxConfig(file); }}
                    />
                  </label>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {t('mailbox.the_saved_file_holds_an_access') || 'The saved file holds an access key for your mailbox. Keep it somewhere you would keep a password, and it will restore this setup on another device or after storage is cleared.'}
                </p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <button type="button" data-help-key="class_mailbox_forget_change" disabled={mbBusy} onClick={() => {
                    setLiteSetup(lite);
                    setConfirmForgetMailbox(false);
                    setConfirmRotateToken(false);
                    props.setMbRemember?.(false);
                    setMbShowAdmin(false);
                    setMbAdminInput('');
                    setMbUrlInput('');
                    setMbResumable([]);
                    setMbConfig(null);
                    setMbStatus(mbConfig.remembered ? tx('mailbox.switch_kept', 'Your previous connection is still saved on this device. Choose Remember to replace it.') : '');
                  }} className={`flex-1 min-h-11 rounded-lg px-2 text-xs font-bold text-slate-600 hover:text-slate-800 underline underline-offset-2 ${mbFocusBtn}`}>{t('mailbox.change_mailbox') || 'Change mailbox'}</button>
                  {confirmForgetMailbox ? (
                    <>
                      <button
                        type="button"
                        disabled={mbBusy}
                        onClick={async () => {
                          setConfirmForgetMailbox(false);
                          cancelPendingMailboxShare?.();
                          /* Clears the BRIDGE as well as the cache. Without this the hydrate on next load would resurrect a mailbox the teacher just forgot. */
                          const tabOnly = mbConfig.remembered === false;
                          const cleared = tabOnly || await alloPersistMailboxConfig(null, mbConfig);
                          props.setMbRemember?.(false);
                          setMbShowAdmin(false);
                          setMbAdminInput('');
                          setMbResumable([]);
                          setMbConfig(null);
                          setMbUrlInput('');
                          setMbStatus(tabOnly ? tx('mailbox.cleared_tab', 'Disconnected this tab. Previously saved connections are unchanged.')
                            : cleared ? tx('mailbox.cleared_device', 'Mailbox forgotten on this device. Keep your private teacher token to reconnect.')
                            : tx('mailbox.clear_unverified', 'Could not confirm that all saved copies were removed. Check device storage before sharing this computer.'));
                        }}
                        className={`flex-1 min-h-11 rounded-lg border border-rose-700 bg-rose-700 px-2 text-xs font-bold text-white hover:bg-rose-800 ${mbFocusBtn}`}
                      >
                        {t('mailbox.confirm_forget_mailbox') || 'Confirm forget mailbox'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmForgetMailbox(false)}
                        className={`min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-100 ${mbFocusBtn}`}
                      >
                        {t('common.cancel') || 'Cancel'}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => { setConfirmRotateToken(false); setConfirmForgetMailbox(true); }}
                      className={`flex-1 min-h-11 rounded-lg px-2 text-xs font-bold text-rose-700 hover:text-rose-800 underline underline-offset-2 ${mbFocusBtn}`}
                    >
                      {t('mailbox.forget_mailbox') || 'Forget mailbox'}
                    </button>
                  )}
                </div>
              </div>
            )}
            {mbConfig && mbLive && (
              <div>
                <button type="button" data-help-key="class_mailbox_live_code" className={`w-full min-h-11 bg-indigo-50 border-2 border-indigo-200 hover:border-indigo-400 rounded-2xl p-4 mb-3 text-center cursor-pointer ${mbFocusBtn}`} onClick={() => copyWithFeedback(mbLive.code, 'code', tx('mailbox.class_code_copied', 'Class code copied to clipboard.'))} title={t('mailbox.copy_class_code') || 'Copy class code'}>
                  <span className="block text-xs font-bold uppercase tracking-widest text-indigo-800 mb-1">
                    {copiedState.kind === 'code' ? (t('mailbox.class_code_copied_short') || 'Class code copied!') : (t('mailbox.class_code_tap_to_copy') || 'Class code (tap to copy)')}
                  </span>
                  <span dir="ltr" className="block text-4xl font-black tracking-[0.3em] text-indigo-900">{mbLive.code}</span>
                </button>
                {mbQrSvg ? (
                  <div className="flex justify-center mb-3">
                    <div data-allo-qr-preserve="true" role="img" aria-label={t('mailbox.qr_aria') || 'Class Mailbox live-session QR code'} className="bg-white border border-slate-200 rounded-xl p-3 w-48 h-48 [&_svg]:w-full [&_svg]:h-full shadow-sm" dangerouslySetInnerHTML={{ __html: mbQrSvg }} />
                  </div>
                ) : mbQrError ? (
                  <p role="alert" className="mb-3 text-center text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">{t('mailbox.qr_unavailable') || 'QR unavailable — copy the link or class code below.'}</p>
                ) : (
                  <p className="mb-3 text-center text-xs font-bold text-indigo-700">{t('mailbox.validating_live_session_qr') || 'Validating live-session QR...'}</p>
                )}
                <p role="status" aria-live="polite" aria-atomic="true" className="mb-2 text-center text-xs text-indigo-800">{mbQrSvg ? _alloS2T("share_surfaces.ui.ready_to_scan_active_until_you", "Ready to scan · {v1} · Active until you end the session", { v1: mbLive.aiPolicy === 'student-byok' ? tx('mailbox.personal_optional', 'Personal AI optional') : tx('mailbox.ai_disabled', 'AI tools off') }) : mbQrError ? _alloS2T("share_surfaces.ui.students_can_still_join_with_the", "Students can still join with the class code or link below.") : _alloS2T("share_surfaces.ui.the_class_code_remains_available_while", "The class code remains available while the QR loads.")}</p>
                <div data-mailbox-link-actions className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button type="button" onClick={() => copyWithFeedback(mbLive.joinUrl, 'joinUrl', tx('mailbox.join_link_copied', 'Live session link copied to clipboard.'))} className={`flex min-h-11 items-center justify-center gap-1 rounded-lg border p-2 text-xs font-bold ${mbFocusBtn} ${copiedState.kind === 'joinUrl' ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-indigo-300 bg-white text-indigo-800 hover:border-indigo-500'}`}>
                    {copiedState.kind === 'joinUrl' ? (t('mailbox.copied_short') || 'Copied!') : (t('mailbox.copy_link') || 'Copy link')} <Copy size={12} aria-hidden="true"/>
                  </button>
                  <button type="button" onClick={() => openStudentQrPreview(mbLive.joinUrl, tx('mailbox.preview_student', 'live-session link as a student'))} className={`flex min-h-11 items-center justify-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 p-2 text-xs font-bold text-emerald-900 hover:border-emerald-500 ${mbFocusBtn}`}>
                    {t('share_collect.test_as_student') || 'Test as student'} <ExternalLink size={12} aria-hidden="true"/>
                  </button>
                  <button type="button" onClick={() => printQrSheet(mbQrSvg, tx('mailbox.print_live', 'AlloFlow live session'), tx('mailbox.print_code', 'Class code ') + mbLive.code, tx('mailbox.print_join', 'Class Mailbox QR join · {policy}', { policy: mbLive.aiPolicy === 'student-byok' ? tx('mailbox.personal_optional', 'Personal AI optional') : tx('mailbox.student_ai_off', 'Student AI off') }), mbLive.code)} disabled={!mbQrSvg} className={`flex min-h-11 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white p-2 text-xs font-bold text-slate-800 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-50 ${mbFocusBtn}`}>
                    {t('share_collect.print_qr') || 'Print QR'} <Printer size={12} aria-hidden="true"/>
                  </button>
                  <button type="button" onClick={() => { closeSetup(); setShowSessionModal(true); }} className={`flex min-h-11 items-center justify-center gap-1 rounded-lg border border-cyan-300 bg-cyan-50 p-2 text-xs font-bold text-cyan-900 hover:border-cyan-500 ${mbFocusBtn}`}>
                    {tx('mailbox.project', 'Show on screen')} <Maximize size={12} aria-hidden="true"/>
                  </button>
                </div>
                <input dir="ltr" aria-label={t('mailbox.join_link_aria') || 'Selectable mailbox live join link'} readOnly value={mbLive.joinUrl || ''} onFocus={event => event.target.select()} className="mb-3 min-h-11 w-full rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-indigo-600" />
                <div className="mb-3 max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-2">
                  <p id="alloflow-mailbox-roster-status" role="status" aria-live="polite" aria-atomic="true" className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">{t('mailbox.connected_students') || 'Connected students ('}{Object.keys(mbRoster).length}{(() => { const rt = Object.values(mbRoster).filter(s => s.rtc).length; return rt ? tx('mailbox.realtime', ' · {count} real-time ⚡', { count: rt }) : ''; })()})</p>
                  {Object.keys(mbRoster).length === 0 && <p className="text-xs text-slate-600">{t('mailbox.waiting_for_students_to_scan') || 'Waiting for students to scan…'}</p>}
                  {Object.keys(mbRoster).length > 0 && <ul aria-labelledby="alloflow-mailbox-roster-status" className="m-0 list-none space-y-0.5 p-0">{Object.entries(mbRoster).map(([uid, s]) => {
                    const stale = mbNow && s.at && (mbNow - s.at > 150000);
                    return (
                      <li key={uid} className={`flex items-center justify-between gap-2 text-xs py-0.5 ${stale ? 'text-slate-600' : 'text-slate-700'}`}>
                        <span className="min-w-0 break-words text-start font-bold"><bdi>{s.name}</bdi>{stale ? (" " + _alloS2T("share_surfaces.ui.away", "· away?")) : ''}</span>
                        <span className="flex items-center gap-1 shrink-0">
                          {s.rtc && !stale && <span role="img" aria-label={t('mailbox.rtc_aria') || 'real-time connection'} title={t('mailbox.rtc_title') || 'Real-time connection'}>⚡</span>}
                          {s.hand && <span role="img" aria-label={t('mailbox.hand_aria') || 'hand raised'} title={t('mailbox.hand_title') || 'Hand raised'}>✋</span>}
                          {typeof handleRemoveLiveStudent === 'function' && (
                            <button
                              type="button"
                              data-mailbox-remove-student={uid}
                              onClick={() => handleRemoveLiveStudent(uid, (stale || !s.rtc) ? 'forget' : 'remove')}
                              aria-label={tx((stale || !s.rtc) ? 'mailbox.forget_student_aria' : 'mailbox.remove_student_aria', (stale || !s.rtc) ? 'Forget {name} from roster' : 'Remove {name} from session', { name: s.name || 'Student' })}
                              title={(stale || !s.rtc) ? (t('mailbox.forget_student_title') || 'Forget from roster') : (t('mailbox.remove_student_title') || 'Remove from live session')}
                              className={`ms-1 min-h-11 rounded border px-2.5 py-1 text-xs font-bold ${(stale || !s.rtc) ? 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100' : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'} ${mbFocusBtn}`}
                            >
                              {(stale || !s.rtc) ? (t('mailbox.forget_student') || 'Forget') : (t('mailbox.remove_student') || 'Remove')}
                            </button>
                          )}
                        </span>
                      </li>
                    );
                  })}</ul>}
                </div>
                <button type="button" role="switch" data-help-key="class_mailbox_pacing_switch" aria-checked={mbMode === 'sync'} onClick={() => setMbMode(m => m === 'sync' ? 'async' : 'sync')} className={`w-full min-h-11 flex items-center justify-between gap-2 text-xs font-bold rounded-lg px-3 py-2 mb-2 border text-start ${mbFocusBtn} ${mbMode === 'sync' ? 'text-emerald-900 bg-emerald-50 border-emerald-300' : 'text-sky-900 bg-sky-50 border-sky-300'}`}>
                  <span>{mbMode === 'sync' ? _alloS2T("share_surfaces.ui.teacher_led_students_follow_your_screen", "Teacher-led: students follow your screen (tap to switch)") : _alloS2T("share_surfaces.ui.student_paced_students_explore_independently", "Student-paced: students explore independently (tap to switch)")}</span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-black uppercase ${mbMode === 'sync' ? 'bg-emerald-700 text-white' : 'bg-sky-700 text-white'}`}>{mbMode === 'sync' ? _alloS2T("share_surfaces.ui.sync", "Sync") : _alloS2T("share_surfaces.ui.self_paced", "Self-paced")}</span>
                </button>
                <button type="button" data-help-key="class_mailbox_resend_pack" onClick={shareFullPackToMailbox} disabled={mbBusy} className={`w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold text-indigo-800 hover:text-indigo-900 bg-indigo-50 border border-indigo-300 hover:border-indigo-400 rounded-lg p-2 disabled:opacity-60 mb-2 ${mbFocusBtn}`}>
                  {t('mailbox.re_send_full_pack_troubleshooting_it') || 'Re-send full pack (troubleshooting — it already syncs automatically)'}
                </button>
                <p className="text-xs text-slate-600 mb-2 text-center">{t('mailbox.your_resource_pack_shares_to_the') || 'Your resource pack shares to the class automatically, like a regular live session.'}</p>
{!lite && <>                <div className="border-t border-indigo-100 pt-2 mb-2">
                  {mbDirectionsDraft ? (
                    <div className="space-y-1.5 mb-2">
                      <input dir="auto" value={mbDirectionsDraft.title || ''} onChange={e => setMbDirectionsDraft(p => ({ ...(p || {}), title: e.target.value }))} placeholder={t('directions.title_placeholder') || "Title (e.g. Tonight's homework)"} aria-label={t('directions.title_aria') || 'Directions title'} className="min-h-11 w-full text-xs border border-slate-300 rounded p-2 bg-white text-slate-800 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600" />
                      <textarea dir="auto" value={mbDirectionsDraft.body || ''} onChange={e => setMbDirectionsDraft(p => ({ ...(p || {}), body: e.target.value }))} placeholder={t('directions.body_placeholder') || 'Directions for students: the steps, and what finished work looks like.'} aria-label={t('directions.body_aria') || 'Directions for students'} rows={3} className="w-full text-xs border border-slate-300 rounded p-2 bg-white text-slate-800 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600" />
                      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        <input dir="auto" value={mbDirectionsDraft.due || ''} onChange={e => setMbDirectionsDraft(p => ({ ...(p || {}), due: e.target.value }))} placeholder={t('directions.due_placeholder') || 'Due (optional, e.g. Friday)'} aria-label={t('directions.due_aria') || 'Due date'} className="min-h-11 w-full text-xs border border-slate-300 rounded p-2 bg-white text-slate-800 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600" />
                        <input type="datetime-local" value={mbDirectionsDraft.dueAt || ''} onChange={e => { const dueAt = e.target.value; setMbDirectionsDraft(p => { const prev = p || {}; const next = { ...prev, dueAt }; if (dueAt) { const dt = new Date(dueAt); if (!Number.isNaN(dt.getTime())) { const formatted = dt.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }); if (!String(prev.due || '').trim() || prev._dueAuto === prev.due) { next.due = formatted; next._dueAuto = formatted; } } } else if (prev._dueAuto === prev.due) { next.due = ''; delete next._dueAuto; } return next; }); }} aria-label={t('directions.due_datetime_aria') || 'Optional exact due date and time'} className="min-h-11 w-full text-xs border border-slate-300 rounded p-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600" />
                      </div>
                      {(() => {
                        const mbTextAiReady = typeof window !== 'undefined' && (
                          typeof window.__alloAiUsable === 'function'
                            ? !!window.__alloAiUsable('text', window.callGemini)
                            : Boolean(typeof window.callGemini === 'function' && !window.callGemini._alloQrBlocked && !window._alloQrBlocked && !window.__alloStudentAiDisabled && !window.__alloAiSecretsLocked)
                        );
                        return (
                          <button type="button" onClick={deriveDirectionsDraft} disabled={directionsDeriving || !mbTextAiReady} title={!mbTextAiReady ? (t('directions.draft_ai_off') || 'AI setup is required to auto-draft directions. Write your directions above.') : undefined} className={`w-full min-h-11 flex items-center justify-center gap-1 text-xs font-bold text-indigo-800 hover:text-indigo-900 bg-indigo-50 border border-indigo-300 hover:border-indigo-400 rounded-lg p-2 disabled:opacity-50 disabled:cursor-not-allowed ${mbFocusBtn}`}>
                            <Sparkles size={12} aria-hidden="true" /> {directionsDeriving ? (t('directions.drafting') || 'Drafting…') : (t('directions.draft_for_me') || 'Draft for me (from lesson plan + pack)')}
                          </button>
                        );
                      })()}
                      <button type="button" onClick={() => setShowDirectionsComposer(true)} className={`w-full min-h-11 text-xs font-bold text-amber-900 bg-amber-50 border border-amber-300 hover:border-amber-500 rounded-lg p-2 ${mbFocusBtn}`}>
                        <span aria-hidden="true">🎯</span> {(mbDirectionsDraft?.choiceBoard?.enabled ? _alloS2T("share_surfaces.ui.edit_goals_and_activity_choices_full", "Edit goals and activity choices (full composer)") : (mbDirectionsDraft?.objectives?.length ? (t('directions.edit_goals_n', { count: mbDirectionsDraft.objectives.length }) || (mbDirectionsDraft.objectives.length + tx('mailbox.edit_goals', ' goal(s) — edit in full composer'))) : (t('directions.add_goals') || 'Add goals or activity choices (full composer)')))}
                      </button>
                      <div className="flex gap-2">
                        <button type="button" onClick={addDirectionsToPack} className={`flex-1 min-h-11 text-xs font-bold text-emerald-900 hover:text-emerald-950 bg-emerald-50 border border-emerald-300 hover:border-emerald-400 rounded-lg p-2 ${mbFocusBtn}`}>{t('mailbox.add_to_pack') || 'Add to pack'}</button>
                        <button type="button" onClick={() => setMbDirectionsDraft(null)} className={`min-h-11 text-xs font-bold text-slate-700 hover:bg-slate-100 border border-slate-300 rounded-lg px-3 ${mbFocusBtn}`}>{t('mailbox.cancel') || 'Cancel'}</button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" data-help-key="class_mailbox_directions_send_home" onClick={() => setMbDirectionsDraft({})} className={`w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold text-emerald-900 hover:text-emerald-950 bg-emerald-50 border border-emerald-300 hover:border-emerald-400 rounded-lg p-2 mb-1.5 ${mbFocusBtn}`}>
                      <ClipboardList size={13} aria-hidden="true" /> {t('mailbox.write_assignment_directions') || 'Write assignment directions'}
                    </button>
                  )}
                  <button type="button" data-help-key="class_mailbox_directions_send_home" onClick={sendPackHome} disabled={mbBusy} className={`w-full min-h-11 flex items-center justify-center gap-2 text-xs font-bold text-amber-900 hover:text-amber-950 bg-amber-50 border border-amber-300 hover:border-amber-400 rounded-lg p-2 disabled:opacity-60 ${mbFocusBtn}`}>
                    <FolderDown size={13} aria-hidden="true" /> {t('mailbox.send_home_saves_on_student_devices') || 'Send home (saves on student devices)'}
                  </button>
                  <p className="text-xs text-slate-600 mt-1 text-center">{t('mailbox.students_keep_the_pack_directions_on') || 'Students keep the pack + directions on their device for homework — no code needed at home.'}</p>
                  {Object.keys(mbHwEvidence).length > 0 && (
                    <div className="border-t border-indigo-100 pt-2 mt-2" role="region" aria-label={t('takehome.evidence_title') || 'Homework check-ins'}>
                      <p className="text-xs font-bold text-indigo-800 mb-1"><span aria-hidden="true">📥</span> {t('takehome.evidence_title') || 'Homework check-ins'} <span className="font-normal text-slate-600">({t('takehome.evidence_caveat') || 'student-device reported — formative, not a grade'})</span></p>
                      {Object.values(mbHwEvidence).sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 12).map(ev => {
                        // Split the count: goals the device observed vs goals the
                        // student ticked. Both are formative — but "3 of 4 recorded"
                        // and "3 of 4 self-checked" are different claims, and the
                        // panel used to render them identically.
                        const _obs = ev.objectives.filter(o => o.done && o.confirmed).length;
                        const _self = ev.objectives.filter(o => o.done && !o.confirmed).length;
                        const board = ev.boardEvidence;
                        const evidenceKey = ev.uid + '|' + ev.directionsId;
                        const methods = { written: tx('directions.written', 'Written explanation'), spoken: tx('directions.spoken', 'Spoken explanation'), visual: tx('directions.visual', 'Drawing or model'), paper: tx('directions.paper', 'On paper') };
                        return (
                          <div key={evidenceKey} className="break-words text-xs text-slate-600">
                          <p className="break-words" title={ev.objectives.map(o => (o.done ? '✓ ' : '· ') + o.label + (o.done ? (o.confirmed ? tx('mailbox.recorded_device', ' (recorded on device)') : tx('mailbox.self_checked', ' (self-checked)')) : '')).join('\n')}>
                            <span className={'font-bold ' + (ev.doneCount >= ev.total && ev.total > 0 ? 'text-emerald-700' : 'text-slate-700')}>{ev.name}</span>
                            {' — ' + ev.doneCount + '/' + ev.total + ' ' + (t('takehome.evidence_goals') || 'goals')}
                            {(_obs > 0 || _self > 0) && (
                              <span className="text-slate-600">
                                {' ('}
                                {_obs > 0 && <span className="text-emerald-700">{_obs + ' ' + (t('takehome.evidence_recorded') || 'recorded')}</span>}
                                {_obs > 0 && _self > 0 ? ', ' : ''}
                                {_self > 0 && <span>{_self + ' ' + (t('takehome.evidence_self') || 'self-checked')}</span>}
                                {')'}
                              </span>
                            )}
                            {ev.xpEarned > 0 ? ' · +' + ev.xpEarned + tx('mailbox.xp_suffix', ' XP') : ''}
                            {' · ' + ev.title}
                          </p>
                          {board && <details data-board-teacher-check className="my-1 rounded-lg border border-slate-200 bg-white px-2 text-slate-800">
                            <summary className="min-h-11 cursor-pointer py-3 font-bold">{tx('mailbox.choice_review', 'Activity and explanation')} · {board.response
                              ? (ev.teacherReviewed ? tx('directions.reviewed', 'Reviewed') : tx('directions.to_review', 'Ready for review'))
                              : tx('directions.waiting', 'Explanation pending')}</summary>
                            <p>{tx('directions.needed', 'Activities needed')} · {board.required}</p>
                            {board.unavailable && <p className="font-bold text-rose-800">{tx('directions.fix_pack', 'Check the pack for missing activity links.')}</p>}
                            {!!board.observed.length && <p>{tx('directions.opened_device', 'Opened on device')} · {board.observed.join(', ')}</p>}
                            {!!board.paper.length && <p>{tx('directions.paper_check', 'Paper self-check')} · {board.paper.join(', ')}</p>}
                            {!!board.reported.length && <p>{tx('directions.file_check', 'Reported in a file')} · {board.reported.join(', ')}</p>}
                            {board.response && <>
                              <p className="mt-1 font-bold">{tx('directions.self_checked', 'Learner self-check')} · {methods[board.response.mode]}</p>
                              {board.response.answer && <blockquote className="my-1 whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-2" dir="auto">{board.response.answer}</blockquote>}
                              {typeof props.setMbHwEvidence === 'function' && <label className="flex min-h-11 items-center gap-2">
                                <input type="checkbox" checked={ev.teacherReviewed === true} onChange={event => {
                                  const teacherReviewed = event.target.checked;
                                  props.setMbHwEvidence(prev => prev[evidenceKey] === ev ? { ...prev, [evidenceKey]: { ...ev, teacherReviewed } } : prev);
                                }} />
                                {tx('directions.teacher_review', 'I reviewed this check-in with the learner.')}
                              </label>}
                            </>}
                          </details>}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div></>}
                <button type="button" data-help-key="class_mailbox_end_session" onClick={requestEndLiveSession} className={`w-full min-h-11 text-xs font-bold text-rose-800 hover:bg-rose-100 bg-rose-50 border border-rose-300 rounded-lg p-2 ${mbFocusBtn}`}>{t('mailbox.end_session') || 'End session'}</button>
              </div>
            )}
            {copiedState.message && <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">{copiedState.message}</p>}
            {mbStatus && <p role="status" aria-live="polite" aria-atomic="true" className="text-xs text-slate-600 mt-3">{lite && mbConfig && String(mbStatus).startsWith('Connected') ? tx('mailbox.lite_connected', 'Mailbox Lite connected for live sessions.') : mbStatus}</p>}
          </div>
  );
}
