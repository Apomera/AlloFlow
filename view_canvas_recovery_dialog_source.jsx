var _alloS2PropT = null;
function _alloS2T(key, fallback, params) {
  var fn = (typeof _alloS2PropT === 'function' ? _alloS2PropT : null) || (typeof window !== 'undefined' && typeof window.__alloT === 'function' ? window.__alloT : null);
  var val = null;
  if (fn) {
    try { val = params !== undefined ? fn(key, params) : fn(key); } catch (_) { val = null; }
  }
  var out = (typeof val === 'string' && val.trim() && val !== key) ? val : fallback;
  if (params && typeof params === 'object' && typeof out === 'string') {
    Object.keys(params).forEach(function (name) { out = out.split('{' + name + '}').join(String(params[name])); });
  }
  return out;
}
// Auto-extracted cold-path view source. Edit this file, then rebuild its CDN module.

// Extracted from AlloFlowANTI.txt (canvas-recovery-dialog).
function _ensureCanvasRecoveryA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-canvas-recovery-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-canvas-recovery-a11y-css';
  style.textContent = [
    '[data-canvas-recovery-dialog="true"] button,[data-canvas-recovery-dialog="true"] a,[data-canvas-recovery-dialog="true"] summary,[data-canvas-recovery-dialog="true"] [role="button"],[data-canvas-recovery-dialog="true"] input,[data-canvas-recovery-dialog="true"] select,[data-canvas-recovery-dialog="true"] textarea{touch-action:manipulation}',
    '[data-canvas-recovery-dialog="true"] :focus-visible{outline:2px solid #4f46e5;outline-offset:2px}',
    '@media (forced-colors: active){:is([data-canvas-recovery-dialog="true"][role="dialog"],[data-canvas-recovery-dialog="true"] [role="dialog"]){border:2px solid CanvasText !important}[data-canvas-recovery-dialog="true"] :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}}',
    '@media (prefers-reduced-motion: reduce){[data-canvas-recovery-dialog="true"],[data-canvas-recovery-dialog="true"] *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}',
    '@media screen {',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-canvas-recovery-dialog="true"][role="dialog"],[data-canvas-recovery-dialog="true"] [role="dialog"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-canvas-recovery-dialog="true"] :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-indigo-800"]):not([class~="bg-red-700"]):not([class~="bg-red-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-violet-700"]):not([class~="bg-violet-800"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-canvas-recovery-dialog="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-canvas-recovery-dialog="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-indigo-800"]):not([class~="bg-red-700"]):not([class~="bg-red-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-violet-700"]):not([class~="bg-violet-800"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-canvas-recovery-dialog="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-indigo-800"],[class~="bg-red-700"],[class~="bg-red-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-violet-700"],[class~="bg-violet-800"],[class~="bg-amber-700"],[class~="bg-amber-800"]), :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-canvas-recovery-dialog="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-indigo-800"],[class~="bg-red-700"],[class~="bg-red-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-violet-700"],[class~="bg-violet-800"],[class~="bg-amber-700"],[class~="bg-amber-800"]) * { color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-canvas-recovery-dialog="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-canvas-recovery-dialog="true"][role="dialog"],[data-canvas-recovery-dialog="true"] [role="dialog"]) { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-canvas-recovery-dialog="true"] :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-indigo-800"]):not([class~="bg-red-700"]):not([class~="bg-red-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-violet-700"]):not([class~="bg-violet-800"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]) { background-color: #0f172a !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-canvas-recovery-dialog="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-canvas-recovery-dialog="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-indigo-800"],[class~="bg-red-700"],[class~="bg-red-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-violet-700"],[class~="bg-violet-800"],[class~="bg-amber-700"],[class~="bg-amber-800"]), :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-canvas-recovery-dialog="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-indigo-800"],[class~="bg-red-700"],[class~="bg-red-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-violet-700"],[class~="bg-violet-800"],[class~="bg-amber-700"],[class~="bg-amber-800"]) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-canvas-recovery-dialog="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-indigo-800"]):not([class~="bg-red-700"]):not([class~="bg-red-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-violet-700"]):not([class~="bg-violet-800"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-canvas-recovery-dialog="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-indigo-800"]):not([class~="bg-red-700"]):not([class~="bg-red-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-violet-700"]):not([class~="bg-violet-800"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]) * { color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-canvas-recovery-dialog="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-canvas-recovery-dialog="true"] :is(input,textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-canvas-recovery-dialog="true"] :focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-canvas-recovery-dialog="true"][role="dialog"],[data-canvas-recovery-dialog="true"] [role="dialog"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-canvas-recovery-dialog="true"] :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-indigo-800"]):not([class~="bg-red-700"]):not([class~="bg-red-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-violet-700"]):not([class~="bg-violet-800"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-canvas-recovery-dialog="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div) { color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-canvas-recovery-dialog="true"] :where(h1,h2,h3,h4,legend,summary) { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-canvas-recovery-dialog="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-indigo-800"],[class~="bg-red-700"],[class~="bg-red-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-violet-700"],[class~="bg-violet-800"],[class~="bg-amber-700"],[class~="bg-amber-800"]) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-canvas-recovery-dialog="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-indigo-800"],[class~="bg-red-700"],[class~="bg-red-800"],[class~="bg-emerald-700"],[class~="bg-emerald-800"],[class~="bg-violet-700"],[class~="bg-violet-800"],[class~="bg-amber-700"],[class~="bg-amber-800"]) * { color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-canvas-recovery-dialog="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-indigo-800"]):not([class~="bg-red-700"]):not([class~="bg-red-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-violet-700"]):not([class~="bg-violet-800"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-canvas-recovery-dialog="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-indigo-800"]):not([class~="bg-red-700"]):not([class~="bg-red-800"]):not([class~="bg-emerald-700"]):not([class~="bg-emerald-800"]):not([class~="bg-violet-700"]):not([class~="bg-violet-800"]):not([class~="bg-amber-700"]):not([class~="bg-amber-800"]) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-canvas-recovery-dialog="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-canvas-recovery-dialog="true"] :is(input,textarea)::placeholder { color: #ffff00 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-canvas-recovery-dialog="true"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(style);
}
_ensureCanvasRecoveryA11yCss();

function CanvasRecoveryDialogView(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  React.useEffect(() => { _ensureCanvasRecoveryA11yCss(); }, []);
  const { ALLO_WORKSPACE_RECOVERY, RefreshCw, _alloFormatWorkspaceBytes, alloModelStatus, approveAndRetryCanvasRecoveryStorage, canvasRecoveryBusyId, canvasRecoveryDecisionMade, canvasRecoveryDialogMode, canvasRecoveryDialogRef, canvasRecoveryEraseId, canvasRecoveryError, canvasRecoveryErrorCode, canvasRecoveryImportInputRef, canvasRecoveryRemoveMediaId, canvasRecoveryStore, canvasRecoveryStoreAuthoritative, canvasRecoveryVaultForm, canvasRecoveryVaultState, closeCanvasRecoveryDialog, continueWithoutCanvasRecovery, deleteCachedPdfRemediation, deleteCachedPdfRemediationEntry, deleteDictionaryCache, dictionaryCacheSummary, downloadKokoroModel, downloadWhisperModel, eraseCanvasRecoverySnapshot, exportCanvasRecoverySnapshot, handleCanvasRecoveryImport, isCanvas, lastPdfAuditResultRef, openCachedPdfRemediation, openCanvasDocumentHubDraft, openCanvasRecoveryManager, pdfActiveRemediationStorageKey, pdfAuditResult, pdfFixResult, pdfRemediationCacheEntries, pdfRemediationDeleteConfirm, refreshStorageManagerInventory, removeCanvasRecoverySnapshotMedia, renderCanvasRecoveryLockedScreen, renderCanvasRecoveryProtectionSection, renderEducatorAccessCodeSection, requestCanvasRecoveryErase, restoreCachedPdfRemediation, restoreCanvasWorkspaceSnapshot, retryCanvasRecoveryStorage, setCanvasRecoveryDialogMode, setCanvasRecoveryEraseId, setCanvasRecoveryRemoveMediaId, setCanvasRecoverySnapshotPinned, setPdfRemediationDeleteConfirm, setStorageRetentionPolicy, startFreshCanvasWorkspace, storageManagerInventory, t } = props;
  // A Deny is remembered for the visit, so a plain retry can no longer ask; offer the approval window.
  const needsStorageApproval = canvasRecoveryErrorCode === 'allo/approval-required' || canvasRecoveryErrorCode === 'allo/approval-denied' || canvasRecoveryErrorCode === 'allo/consent-timeout';
  const _crCopy = (key, fallback) => {
    try {
      const value = typeof t === 'function' ? t(key) : '';
      return value && value !== key ? value : fallback;
    } catch (_) { return fallback; }
  };
  const _formatSavedDate = (value, fallback) => {
    if (value == null || value === '') return fallback || '';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? (fallback || '') : d.toLocaleString();
  };
  const safeRecoverySnapshots = Array.isArray(canvasRecoveryStore?.snapshots) ? canvasRecoveryStore.snapshots : [];
  const safeStorageInventory = (storageManagerInventory && typeof storageManagerInventory === 'object') ? storageManagerInventory : {};
  const safeManagedRows = Array.isArray(safeStorageInventory.managed) ? safeStorageInventory.managed : [];
  const safeDeviceNamespaces = Array.isArray(safeStorageInventory.deviceNamespaces) ? safeStorageInventory.deviceNamespaces : [];
  const safePdfCacheEntries = Array.isArray(pdfRemediationCacheEntries) ? pdfRemediationCacheEntries : [];
  const safeModelStatus = (alloModelStatus && typeof alloModelStatus === 'object') ? alloModelStatus : {};
  const safeVaultState = (canvasRecoveryVaultState && typeof canvasRecoveryVaultState === 'object') ? canvasRecoveryVaultState : {};
  const safeLastPdfAudit = lastPdfAuditResultRef ? lastPdfAuditResultRef.current : null;
  const fallbackRecoveryRef = React.useRef(null);
  const activeRecoveryDialogRef = canvasRecoveryDialogRef || fallbackRecoveryRef;
  const [snapshotQuery, setSnapshotQuery] = React.useState('');
  const [snapshotFilter, setSnapshotFilter] = React.useState('all');
  const [dictionaryDeleteConfirm, setDictionaryDeleteConfirm] = React.useState(false);
  const dictionaryCache = dictionaryCacheSummary && dictionaryCacheSummary.count > 0 ? dictionaryCacheSummary : null;
  React.useEffect(() => { if (!dictionaryCache) setDictionaryDeleteConfirm(false); }, [Boolean(dictionaryCache)]);
  const _focusRing = 'transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2';
  const recoveryStateRef = React.useRef({
    canvasRecoveryDecisionMade,
    vaultMode: canvasRecoveryVaultForm?.mode,
    canvasRecoveryBusyId,
    closeCanvasRecoveryDialog,
    canvasRecoveryEraseId,
    canvasRecoveryRemoveMediaId,
    pdfRemediationDeleteConfirm,
    setCanvasRecoveryEraseId,
    setCanvasRecoveryRemoveMediaId,
    setPdfRemediationDeleteConfirm,
    snapshotQuery,
    setSnapshotQuery,
    dictionaryDeleteConfirm,
  });
  recoveryStateRef.current = {
    canvasRecoveryDecisionMade,
    vaultMode: canvasRecoveryVaultForm?.mode,
    canvasRecoveryBusyId,
    closeCanvasRecoveryDialog,
    canvasRecoveryEraseId,
    canvasRecoveryRemoveMediaId,
    pdfRemediationDeleteConfirm,
    setCanvasRecoveryEraseId,
    setCanvasRecoveryRemoveMediaId,
    setPdfRemediationDeleteConfirm,
    snapshotQuery,
    setSnapshotQuery,
    dictionaryDeleteConfirm,
  };
  React.useEffect(() => {
    const dialog = activeRecoveryDialogRef && activeRecoveryDialogRef.current;
    if (!dialog || typeof document === 'undefined') return undefined;
    const trap = { root: dialog };
    const stack = typeof window !== 'undefined'
      ? (window.__alloFocusTrapStack = window.__alloFocusTrapStack || [])
      : null;
    const prevFocus = document.activeElement;
    if (stack) stack.push(trap);
    const isTopTrap = () => !stack || stack[stack.length - 1] === trap;
    const isolated = [];
    const seenSiblings = new Set();
    let cursor = dialog;
    while (cursor && cursor.parentElement) {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach(sibling => {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-consent-frame]'))) return;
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
    const scrollLock = typeof window !== 'undefined' ? (window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' })) : null;
    let scrollLocked = false;
    try {
      if (body && scrollLock) {
        scrollLocked = true;
        if (++scrollLock.count === 1) { scrollLock.prev = body.style.overflow; body.style.overflow = 'hidden'; }
      }
    } catch (_) {}
    const hadTabIndex = dialog.hasAttribute('tabindex');
    if (!hadTabIndex) dialog.setAttribute('tabindex', '-1');
    const getFocusable = () => Array.from(dialog.querySelectorAll('a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')).filter(el => {
      if (el.disabled || el.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      let ancestor = el.parentElement;
      while (ancestor && ancestor !== dialog) {
        if (ancestor.matches && ancestor.matches('details:not([open])')) {
          const directSummary = ancestor.querySelector(':scope > summary');
          if (el !== directSummary) return false;
        }
        if (typeof window.getComputedStyle === 'function') {
          const aStyle = window.getComputedStyle(ancestor);
          if (aStyle && (aStyle.display === 'none' || aStyle.visibility === 'hidden')) return false;
        }
        ancestor = ancestor.parentElement;
      }
      const st = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(el) : null;
      return !st || (st.display !== 'none' && st.visibility !== 'hidden');
    });
    if (!dialog.contains(document.activeElement)) {
      try { (getFocusable()[0] || dialog).focus({ preventScroll: true }); } catch (_) {}
    }
    const onKeyDown = (event) => {
      if (event.defaultPrevented) return;
      if (!dialog.isConnected || !isTopTrap()) return;
      if (event.key === 'Escape') {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return;
        const latest = recoveryStateRef.current;
        if (latest.canvasRecoveryEraseId && typeof latest.setCanvasRecoveryEraseId === 'function') {
          event.preventDefault();
          event.stopPropagation();
          latest.setCanvasRecoveryEraseId(null);
          return;
        }
        if (latest.canvasRecoveryRemoveMediaId && typeof latest.setCanvasRecoveryRemoveMediaId === 'function') {
          event.preventDefault();
          event.stopPropagation();
          latest.setCanvasRecoveryRemoveMediaId(null);
          return;
        }
        if (latest.pdfRemediationDeleteConfirm && typeof latest.setPdfRemediationDeleteConfirm === 'function') {
          event.preventDefault();
          event.stopPropagation();
          latest.setPdfRemediationDeleteConfirm(null);
          return;
        }
        if (latest.dictionaryDeleteConfirm) {
          event.preventDefault();
          event.stopPropagation();
          setDictionaryDeleteConfirm(false);
          return;
        }
        if (latest.snapshotQuery && typeof latest.setSnapshotQuery === 'function') {
          event.preventDefault();
          event.stopPropagation();
          latest.setSnapshotQuery('');
          return;
        }
        if (latest.canvasRecoveryDecisionMade && latest.vaultMode !== 'confirm-recovery-code' && !latest.canvasRecoveryBusyId && typeof latest.closeCanvasRecoveryDialog === 'function') {
          event.preventDefault();
          event.stopPropagation();
          latest.closeCanvasRecoveryDialog();
        }
        return;
      }
      if (event.key !== 'Tab') return;
      if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return;
      const items = getFocusable();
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
      document.removeEventListener('keydown', onKeyDown);
      try {
        if (scrollLocked && body && scrollLock) {
          scrollLock.count = Math.max(0, scrollLock.count - 1);
          if (scrollLock.count === 0) body.style.overflow = scrollLock.prev;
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
      if (!hadTabIndex) dialog.removeAttribute('tabindex');
      const wasTopTrap = isTopTrap();
      if (stack) {
        const idx = stack.lastIndexOf(trap);
        if (idx >= 0) stack.splice(idx, 1);
      }
      if (wasTopTrap && prevFocus && prevFocus !== document.body && prevFocus !== document.documentElement && prevFocus.isConnected && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus({ preventScroll: true }); } catch (_) {}
      }
    };
  }, [activeRecoveryDialogRef]);
  return (
<div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/75 p-4"
          role="presentation">
          <div ref={activeRecoveryDialogRef}
            data-canvas-recovery-dialog="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby="canvas-recovery-title"
            aria-describedby="canvas-recovery-description"
            className="allo-docsuite w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-indigo-200 bg-white p-6 text-slate-800 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="mb-1 text-xs font-black uppercase tracking-[0.18em] text-indigo-600">{t('storage.panel_eyebrow') || 'Storage and recovery'}</p>
                <h2 id="canvas-recovery-title" className="text-2xl font-black text-slate-900">
                  {canvasRecoveryDialogMode === 'checking' ? _crCopy('canvas_recovery.title_checking', 'Checking this device…')
                    : canvasRecoveryDialogMode === 'vault-locked' ? _crCopy('canvas_recovery.title_vault_locked', 'Unlock protected saved work')
                    : canvasRecoveryDialogMode === 'error' ? _crCopy('canvas_recovery.title_error', 'Device recovery needs attention')
                    : canvasRecoveryDialogMode === 'manage' ? _crCopy('canvas_recovery.title_manage', 'Storage and recovery manager')
                    : _crCopy('canvas_recovery.title_default', 'Continue where you left off?')}
                </h2>
                <p id="canvas-recovery-description" className="mt-2 text-sm leading-relaxed text-slate-600">
                  {canvasRecoveryDialogMode === 'checking'
                    ? _crCopy('canvas_recovery.desc_checking', 'AlloFlow is securely checking this browser for earlier resource-pack work.')
                    : canvasRecoveryDialogMode === 'vault-locked'
                      ? _crCopy('canvas_recovery.desc_vault_locked', 'Recovery-workspace contents are encrypted on this device. Unlock to restore or save protected work.')
                      : canvasRecoveryDialogMode === 'error'
                        ? _crCopy('canvas_recovery.desc_error', 'No saved work will be overwritten unless AlloFlow can first read the device store.')
                        : canvasRecoveryDialogMode === 'manage'
                          ? _crCopy('canvas_recovery.desc_manage', 'Review approximate usage, choose a retention policy, and manage recoverable work kept by this browser.')
                          : _crCopy('canvas_recovery.desc_default', 'AlloFlow found saved resource history and authoring state from an earlier Gemini Canvas session.')}
                </p>
              </div>
              {canvasRecoveryDecisionMade && canvasRecoveryVaultForm?.mode !== 'confirm-recovery-code' && (
                <button type="button" onClick={() => closeCanvasRecoveryDialog(null)}
                  className={`min-h-11 min-w-11 rounded-xl border border-slate-200 text-xl text-slate-600 hover:bg-slate-100 ${_focusRing}`}
                  aria-label={t('saved_work.close_aria') || 'Close saved work manager'}>×</button>
              )}
            </div>

            {canvasRecoveryDialogMode === 'checking' ? (
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-6 text-center" role="status" aria-live="polite">
                <RefreshCw className="mx-auto mb-3 animate-spin motion-reduce:animate-none text-indigo-700" size={30} aria-hidden="true" />
                <p className="font-bold text-slate-900">{t('storage.checking_title') || 'Checking saved work…'}</p>
                <p className="mt-2 text-sm text-slate-600">{t('storage.checking_canvas_note') || 'This can take a few seconds in Gemini Canvas.'}</p>
              </div>
            ) : canvasRecoveryDialogMode === 'vault-locked' ? (
              typeof renderCanvasRecoveryLockedScreen === 'function' ? renderCanvasRecoveryLockedScreen() : null
            ) : canvasRecoveryDialogMode === 'error' ? (
              <div>
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">
                  {canvasRecoveryError || _alloS2T("canvas_recovery.ui.saved_work_could_not_be_checked", "Saved work could not be checked on this device.")}
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <button type="button" data-recovery-autofocus="true"
                    disabled={Boolean(canvasRecoveryBusyId)}
                    onClick={needsStorageApproval
                      ? () => void approveAndRetryCanvasRecoveryStorage()
                      : retryCanvasRecoveryStorage}
                    className={`min-h-12 rounded-xl bg-indigo-700 px-4 py-3 font-black text-white hover:bg-indigo-800 disabled:opacity-60 ${_focusRing}`}>
                    {canvasRecoveryBusyId === 'storage-retry' ? _alloS2T("canvas_recovery.ui.checking", "Checking…") : (needsStorageApproval ? _alloS2T("canvas_recovery.ui.open_device_storage", "Open device storage") : _alloS2T("canvas_recovery.ui.retry_device_recovery", "Retry device recovery"))}
                  </button>
                  <button type="button" disabled={Boolean(canvasRecoveryBusyId)}
                    onClick={continueWithoutCanvasRecovery}
                    className={`min-h-12 rounded-xl border-2 border-slate-300 px-4 py-3 font-black text-slate-800 hover:bg-slate-100 disabled:opacity-60 ${_focusRing}`}>
                    {t('storage.work_without_recovery') || 'Work without device recovery'}
                  </button>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-slate-600">
                  {needsStorageApproval
                    ? _alloS2T("canvas_recovery.ui.gemini_canvas_requires_a_brief_device", "Gemini Canvas requires a brief device-storage approval window. Continuing leaves unknown saved data untouched and recovery saving paused.")
                    : _alloS2T("canvas_recovery.ui.continuing_leaves_unknown_saved_data_untouch", "Continuing leaves unknown saved data untouched. AlloFlow will retry reading it before any later device write.")}
                </p>
              </div>
            ) : canvasRecoveryDialogMode === 'choice' ? (() => {
              const latest = safeRecoverySnapshots[0];
              if (!latest) return (
                <div>
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">{t('storage.no_restorable') || 'No restorable workspace was found.'}</p>
                  <button type="button" data-recovery-autofocus="true" onClick={startFreshCanvasWorkspace}
                    className={`mt-4 min-h-11 w-full rounded-xl bg-indigo-700 px-4 py-3 font-bold text-white hover:bg-indigo-800 ${_focusRing}`}>
                    {t('storage.start_fresh') || 'Start a fresh workspace'}
                  </button>
                </div>
              );
              const choiceRetention = ALLO_WORKSPACE_RECOVERY.retentionStatus(canvasRecoveryStore);
              const savedDateText = _formatSavedDate(latest.savedAt, 'recently');
              return (
                <>
                  <div className="mb-5 rounded-2xl border border-indigo-100 bg-indigo-50 p-4">
                    <div className="font-black text-slate-900">{latest.title}</div>
                    <div className="mt-1 text-sm text-slate-600">
                      {latest.resourceCount} {latest.resourceCount === 1 ? 'resource' : 'resources'} · {t('storage.saved_label') || 'Saved'} {savedDateText}
                    </div>
                    {latest.assetPolicy === 'text-only' && (
                      <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                        {t('storage.saved_summary') || 'Resource history and settings are saved.'} {t('storage.omitted_assets', { n: latest.omittedAssets || (t('storage.some') || 'Some') }) || ((latest.omittedAssets || 'Some') + ' media or draft asset(s) were omitted; export to review details.')}
                      </div>
                    )}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button type="button" data-recovery-autofocus="true"
                      disabled={Boolean(canvasRecoveryBusyId)}
                      onClick={() => restoreCanvasWorkspaceSnapshot(latest)}
                      className={`min-h-12 rounded-xl bg-indigo-700 px-4 py-3 font-black text-white hover:bg-indigo-800 disabled:opacity-60 ${_focusRing}`}>
                      {canvasRecoveryBusyId === latest.id ? _alloS2T("canvas_recovery.ui.restoring", "Restoring…") : _alloS2T("canvas_recovery.ui.continue_previous_work", "Continue previous work")}
                    </button>
                    <button type="button" disabled={Boolean(canvasRecoveryBusyId)} onClick={startFreshCanvasWorkspace}
                      className={`min-h-12 rounded-xl border-2 border-slate-300 px-4 py-3 font-black text-slate-800 hover:bg-slate-100 ${_focusRing}`}>
                      {t('storage.start_fresh') || 'Start a fresh workspace'}
                    </button>
                    <button type="button" disabled={Boolean(canvasRecoveryBusyId)} onClick={openCanvasRecoveryManager}
                      className={`min-h-12 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 font-bold text-indigo-800 hover:bg-indigo-100 ${_focusRing}`}>
                      {t('storage.manage_saved', { n: safeRecoverySnapshots.length, max: choiceRetention.maxSnapshots }) || ('Manage saved work (' + safeRecoverySnapshots.length + ' of ' + choiceRetention.maxSnapshots + ')')}
                    </button>
                    {isCanvas && (
                    <button type="button" disabled={Boolean(canvasRecoveryBusyId)}
                      onClick={() => canvasRecoveryImportInputRef?.current?.click()}
                      className={`min-h-12 rounded-xl border border-slate-300 px-4 py-3 text-center font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-60 ${_focusRing}`}>
                      {t('storage.import_project') || 'Import project file'}
                    </button>
                    )}
                  </div>
                  <p className="mt-3 text-xs text-slate-600">
                    {t('storage.retention_note', { max: choiceRetention.maxSnapshots, policy: choiceRetention.effectivePolicyId, used: _alloFormatWorkspaceBytes(ALLO_WORKSPACE_RECOVERY.totalBytes(canvasRecoveryStore)) })
                      || ('AlloFlow keeps up to ' + choiceRetention.maxSnapshots + ' recent device workspaces under the ' + choiceRetention.effectivePolicyId + ' policy (' + _alloFormatWorkspaceBytes(ALLO_WORKSPACE_RECOVERY.totalBytes(canvasRecoveryStore)) + ' used). Saving beyond that removes the oldest, so export anything you want to keep for good.')}
                  </p>
                  <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                    {safeVaultState.enabled
                      ? _alloS2T("canvas_recovery.ui.shared_computer_protected_workspace_contents", "Shared computer? Protected workspace contents are unreadable after you lock this tab or reload. They remain visible while this tab is unlocked.")
                      : _alloS2T("canvas_recovery.ui.shared_computer_saved_work_can_be", "Shared computer? Saved work can be opened by another person using this browser profile. Enable optional protection or export and erase important work.")}
                  </p>
                </>
              );
            })() : (
              <>
                {typeof renderCanvasRecoveryProtectionSection === 'function' ? renderCanvasRecoveryProtectionSection() : null}
                {typeof renderEducatorAccessCodeSection === 'function' ? renderEducatorAccessCodeSection() : null}
                {(() => {
                  const retention = ALLO_WORKSPACE_RECOVERY.retentionStatus(canvasRecoveryStore);
                  const policyOptions = [
                    {
                      id: 'automatic',
                      name: t('storage.preset_automatic') || 'Automatic',
                      detail: t('storage.preset_automatic_detail') || 'Uses Standard normally and Compact when reported storage is under pressure.'
                    },
                    {
                      id: 'compact',
                      name: t('storage.preset_compact') || 'Compact',
                      detail: t('storage.preset_compact_detail') || 'Targets 4 workspaces / 50 MB and 20 offline resources; old unpinned draft-only work may expire after 14 days.'
                    },
                    {
                      id: 'standard',
                      name: t('storage.preset_standard') || 'Standard',
                      detail: t('storage.preset_standard_detail') || 'Current behavior: targets 20 workspaces / 150 MB and 50 offline resources.'
                    }
                  ];
                  const origin = safeStorageInventory.origin || {};
                  const deviceFacts = safeStorageInventory.deviceEstimate;
                  const physicalFacts = isCanvas
                    ? (deviceFacts || { persisted: null, usage: null, quota: null })
                    : origin;
                  const persistence = physicalFacts.persisted;
                  const _rawMax = Number(retention?.maxSnapshots);
                  const _rawCount = Number(retention?.count);
                  const capacityMax = Number.isFinite(_rawMax) && _rawMax >= 1 ? _rawMax : 1;
                  const capacityCurrent = Number.isFinite(_rawCount) && _rawCount >= 0 ? _rawCount : 0;
                  const capacityPct = Math.min(100, Math.round((capacityCurrent / capacityMax) * 100));
                  const capacityNearLimit = retention.overTarget || capacityCurrent >= capacityMax;
                  return (
                    <>
                      <section aria-labelledby="storage-status-title" className="mb-5 rounded-2xl border border-slate-200 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 id="storage-status-title" className="font-black text-slate-900">{t('storage.status_title') || 'Storage status'}</h3>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                              {t('storage.status_note') || 'Browser totals are physical estimates. AlloFlow categories and Canvas namespaces are approximate breakdowns and are not added to that total.'}
                            </p>
                          </div>
                          <button type="button" disabled={safeStorageInventory.loading}
                            onClick={() => void refreshStorageManagerInventory()}
                            className={`min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-60 ${_focusRing}`}>
                            {safeStorageInventory.loading || safeModelStatus.loading ? _alloS2T("canvas_recovery.ui.refreshing", "Refreshing…") : _alloS2T("canvas_recovery.ui.refresh_status", "Refresh status")}
                          </button>
                        </div>
                        <div className="mt-4 grid gap-3 sm:grid-cols-3">
                          <div className="rounded-xl bg-slate-50 p-3">
                            <div className="text-xs font-black uppercase tracking-wide text-slate-600">{isCanvas ? _alloS2T("canvas_recovery.ui.durable_device_total", "Durable device total") : _alloS2T("canvas_recovery.ui.browser_reported_total", "Browser-reported total")}</div>
                            <div className="mt-1 font-black text-slate-900">
                              {Number.isFinite(physicalFacts.usage)
                                ? _alloFormatWorkspaceBytes(physicalFacts.usage) + (Number.isFinite(physicalFacts.quota) && physicalFacts.quota > 0 ? ' of ' + _alloFormatWorkspaceBytes(physicalFacts.quota) : '')
                                : _alloS2T("canvas_recovery.ui.unavailable", "Unavailable")}
                            </div>
                          </div>
                          <div className="rounded-xl bg-slate-50 p-3">
                            <div className="text-xs font-black uppercase tracking-wide text-slate-600">{t('storage.persistence_label') || 'Persistence'}</div>
                            <div className="mt-1 font-black text-slate-900">
                              {persistence === true ? _alloS2T("canvas_recovery.ui.protected_from_automatic_eviction", "Protected from automatic eviction")
                                : persistence === false ? _alloS2T("canvas_recovery.ui.best_effort", "Best effort")
                                : _alloS2T("canvas_recovery.ui.status_unavailable", "Status unavailable")}
                            </div>
                          </div>
                          <div className="rounded-xl bg-slate-50 p-3">
                            <div className="flex items-center justify-between gap-2">
                              <div className="text-xs font-black uppercase tracking-wide text-slate-600">{t('storage.recovery_workspaces_label') || 'Recovery workspaces'}</div>
                              {capacityNearLimit && (
                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-black text-amber-900">
                                  {retention.overTarget ? _alloS2T("canvas_recovery.ui.over_target", "Over target") : _alloS2T("canvas_recovery.ui.at_target", "At target")}
                                </span>
                              )}
                            </div>
                            <div className="mt-1 font-black text-slate-900">
                              {t('storage.recovery_target', { count: retention.count, max: retention.maxSnapshots, bytes: _alloFormatWorkspaceBytes(retention.bytes) }) || (retention.count + ' / ' + retention.maxSnapshots + ' target · ' + _alloFormatWorkspaceBytes(retention.bytes))}
                            </div>
                            <div
                              role="progressbar"
                              aria-label={_alloS2T("canvas_recovery.ui.recovery_workspace_target_capacity", "Recovery workspace target capacity")}
                              aria-valuemin={0}
                              aria-valuemax={capacityMax}
                              aria-valuenow={Math.min(capacityCurrent, capacityMax)}
                              aria-valuetext={_alloS2T("canvas_recovery.ui.of_target_workspaces", "{v1} of {v2} target workspaces ({v3}%)", { v1: capacityCurrent, v2: capacityMax, v3: capacityPct })}
                              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200"
                            >
                              <div
                                className={`h-full rounded-full transition-all motion-reduce:transition-none ${capacityNearLimit ? 'bg-amber-600' : 'bg-indigo-600'}`}
                                style={{ width: `${capacityPct}%` }}
                              />
                            </div>
                          </div>
                        </div>
                        <div className="mt-4">
                          <h4 className="text-sm font-black text-slate-900">{t('storage.speech_models_title') || 'On-device speech models'}</h4>
                          <p className="mt-1 text-xs text-slate-600">{t('storage.speech_models_note') || 'Downloaded once, then kept on this device so voice features work without sending audio anywhere. Removing browser data below also removes these.'}</p>
                          <div className="mt-2 divide-y divide-slate-200 rounded-xl border border-slate-200">
                            {[
                              { key: 'whisper', label: t('storage.model_whisper_label') || 'Speech recognition (Whisper)', desc: t('storage.model_whisper_desc') || 'Understands what you say, on this device', have: safeModelStatus.whisper, size: '~40 MB', onGet: downloadWhisperModel },
                              { key: 'kokoro', label: t('storage.model_kokoro_label') || 'Natural voice (Kokoro)', desc: t('storage.model_kokoro_desc') || 'Reads text aloud in a natural voice', have: safeModelStatus.kokoro, size: '~88 MB', onGet: downloadKokoroModel }
                            ].map(m => (
                              <div key={m.key} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                                <span className="min-w-0">
                                  <span className="font-semibold text-slate-700">{m.label}</span>
                                  <span className="block text-xs font-normal text-slate-600">{m.desc}</span>
                                </span>
                                {m.have ? (
                                  <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-1 text-xs font-black text-emerald-800">{'✓ '}{t('storage.model_on_device') || 'On this device'}</span>
                                ) : (
                                  <button type="button" onClick={m.onGet} disabled={!!safeModelStatus.busy}
                                    className={`shrink-0 min-h-11 rounded-md border border-indigo-300 bg-white px-3 py-2 text-xs font-black text-indigo-800 hover:bg-indigo-50 disabled:opacity-50 ${_focusRing}`}>
                                    {safeModelStatus.busy === m.key
                                      ? (t('storage.model_downloading') || 'Downloading…')
                                      : ((t('storage.model_download', { size: m.size }) || ('Download ' + m.size)))}
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                          {safeModelStatus.bytes > 0 && (
                            <p className="mt-1 text-xs text-slate-600">{t('storage.model_cache', { size: _alloFormatWorkspaceBytes(safeModelStatus.bytes) }) || ('Model cache on this device: ~' + _alloFormatWorkspaceBytes(safeModelStatus.bytes))}</p>
                          )}
                        </div>
                        {(safeManagedRows.length > 0 || dictionaryCache) && (
                          <div className="mt-4">
                            <h4 className="text-sm font-black text-slate-900">{t('storage.managed_data_title') || 'AlloFlow-managed browser data'}</h4>
                            <div className="mt-2 divide-y divide-slate-200 rounded-xl border border-slate-200">
                              {safeManagedRows.map(row => (
                                <div key={row.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                                  <span className="font-semibold text-slate-700">{row.label} <span className="text-xs font-normal text-slate-600">({row.count})</span></span>
                                  <span className="font-bold text-slate-900">~{_alloFormatWorkspaceBytes(row.approximateBytes)}</span>
                                </div>
                              ))}
                              {dictionaryCache && (
                                <div data-storage-dictionary-row="true" className="px-3 py-2 text-sm">
                                  <div className="flex flex-wrap items-center justify-between gap-3">
                                    <span className="min-w-0">
                                      <span className="font-semibold text-slate-700">{t('storage.dictionary_cache_label') || 'Word data for glossaries'} <span className="text-xs font-normal text-slate-600">({dictionaryCache.count})</span></span>
                                      <span className="block text-xs font-normal text-slate-600">{t('storage.dictionary_cache_hint') || 'Word meanings looked up for glossaries, kept so they work offline. Safe to delete; they are fetched again when needed.'}</span>
                                    </span>
                                    <span className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                                      <span className="font-bold text-slate-900">~{_alloFormatWorkspaceBytes(dictionaryCache.approximateBytes)}</span>
                                      {typeof deleteDictionaryCache === 'function' && (dictionaryDeleteConfirm ? (
                                        <>
                                          <button type="button" data-storage-dictionary-confirm="true"
                                            onClick={() => {
                                              deleteDictionaryCache();
                                              setDictionaryDeleteConfirm(false);
                                              try { activeRecoveryDialogRef.current && activeRecoveryDialogRef.current.focus({ preventScroll: true }); } catch (_) {}
                                            }}
                                            className={`min-h-11 rounded-lg bg-red-700 px-3 py-2 text-sm font-black text-white hover:bg-red-800 ${_focusRing}`}>
                                            {t('storage.remediation_delete_confirm_one') || 'Confirm delete'}
                                          </button>
                                          <button type="button" onClick={() => setDictionaryDeleteConfirm(false)}
                                            className={`min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 ${_focusRing}`}>
                                            {t('common.cancel') || 'Cancel'}
                                          </button>
                                        </>
                                      ) : (
                                        <button type="button" data-storage-dictionary-delete="true" onClick={() => setDictionaryDeleteConfirm(true)}
                                          className={`min-h-11 rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-bold text-red-800 hover:bg-red-50 ${_focusRing}`}>
                                          {t('storage.remediation_delete') || 'Delete'}
                                        </button>
                                      ))}
                                    </span>
                                  </div>
                                  {dictionaryDeleteConfirm && (
                                    <p role="alert" className="mt-2 text-xs font-semibold text-red-800">{t('storage.dictionary_cache_delete_warning') || 'Delete the saved word data from this device? Your glossaries are not changed.'}</p>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                        {isCanvas && safeDeviceNamespaces.length > 0 && (
                          <div className="mt-4">
                            <h4 className="text-sm font-black text-slate-900">{t('storage.canvas_namespaces_title') || 'Canvas durable-device namespaces'}</h4>
                            <div className="mt-2 divide-y divide-slate-200 rounded-xl border border-slate-200">
                              {safeDeviceNamespaces.map(row => (
                                <div key={row.ns} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                                  <span className="font-semibold text-slate-700">{row.ns} <span className="text-xs font-normal text-slate-600">({row.count})</span></span>
                                  <span className="font-bold text-slate-900">~{_alloFormatWorkspaceBytes(row.bytes)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {safeStorageInventory.error && (
                          <p role="alert" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs font-semibold text-amber-900">
                            {safeStorageInventory.error}
                          </p>
                        )}
                      </section>

                      <section aria-labelledby="storage-policy-title" className="mb-5 rounded-2xl border border-indigo-100 bg-indigo-50 p-4">
                        <h3 id="storage-policy-title" className="font-black text-slate-900">{t('storage.retention_title') || 'Retention policy'}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {t('storage.retention_intro') || 'Choose a tested policy instead of a manual MB limit. Pinned work and the newest workspace are never automatically removed.'}
                        </p>
                        <div className="mt-3 grid gap-2">
                          {policyOptions.map(option => {
                            const selected = retention.policyId === option.id;
                            return (
                              <button key={option.id} type="button" aria-pressed={selected}
                                disabled={Boolean(canvasRecoveryBusyId)}
                                onClick={() => void setStorageRetentionPolicy(option.id)}
                                className={`min-h-11 rounded-xl border px-3 py-3 text-left disabled:opacity-60 ${_focusRing} ` +
                                  (selected ? 'border-indigo-600 bg-white ring-2 ring-indigo-200' : 'border-indigo-200 bg-indigo-50 hover:bg-white')}>
                                <span className="block font-black text-slate-900">
                                  {option.name}{selected && option.id === 'automatic' ? (t('storage.retention_currently', { policy: retention.effectivePolicyId }) || (' (currently ' + retention.effectivePolicyId + ')')) : ''}
                                </span>
                                <span className="mt-1 block text-xs leading-relaxed text-slate-600">{option.detail}</span>
                              </button>
                            );
                          })}
                        </div>
                        {retention.overTarget && (
                          <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs font-semibold text-amber-950">
                            {t('storage.retention_over_target') || 'Protected work exceeds this policy target. Pinned work and the newest workspace are being kept; unpin, remove embedded media, export, or erase items to reclaim space.'}
                          </p>
                        )}
                      </section>
                    </>
                  );
                })()}
                  {isCanvas && !canvasRecoveryStoreAuthoritative && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-3">
                      <p className="text-sm font-semibold text-red-800">{t('storage.not_reread') || 'Saved work has not been safely re-read yet.'}</p>
                      <button type="button" disabled={Boolean(canvasRecoveryBusyId)} onClick={retryCanvasRecoveryStorage}
                        className={`mt-2 min-h-11 rounded-lg bg-indigo-700 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-60 ${_focusRing}`}>
                        {canvasRecoveryBusyId === 'storage-retry' ? (t('storage.checking_short') || 'Checking…') : (t('storage.retry_device_storage') || 'Retry device storage')}
                      </button>
                    </div>
                  )}
                {/* Unified inventory over content that was already retained: remediation
                    cache entries live in localStorage; Document Hub drafts live inside the
                    recovery workspaces below. This view does not broaden automatic retention. */}
                {!pdfAuditResult && (
                  safePdfCacheEntries.length > 0
                  || pdfFixResult
                  || safeLastPdfAudit
                  || safeRecoverySnapshots.some(snapshot => snapshot?.workspace?.builderDraft)
                ) && (
                  <section aria-labelledby="storage-local-documents-title" className="mb-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 id="storage-local-documents-title" className="font-black text-slate-900">{t('storage.local_documents_title') || 'Local documents'}</h3>
                        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-700">
                          {t('storage.local_documents_hint') || 'Accessibility remediations can be resumed independently below. Document Hub drafts are marked in their saved workspaces and can be opened directly. Nothing new is retained merely by viewing this list.'}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs font-black uppercase tracking-wide">
                        {(safePdfCacheEntries.length > 0 || pdfFixResult || safeLastPdfAudit) && (
                          <span className="rounded-full bg-emerald-200 px-2.5 py-1 text-emerald-950">{_alloS2T((safePdfCacheEntries.length || 1) === 1 ? "canvas_recovery.ui.remediation_count_one" : "canvas_recovery.ui.remediation_count_other", (safePdfCacheEntries.length || 1) === 1 ? "{count} remediation" : "{count} remediations", { count: safePdfCacheEntries.length || 1 })}</span>
                        )}
                        {safeRecoverySnapshots.some(snapshot => snapshot?.workspace?.builderDraft) && (
                          <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-indigo-900">
                            {safeRecoverySnapshots.filter(snapshot => snapshot?.workspace?.builderDraft).length} {_alloS2T("canvas_recovery.ui.document_hub_draft", "Document Hub draft")}{safeRecoverySnapshots.filter(snapshot => snapshot?.workspace?.builderDraft).length === 1 ? '' : 's'}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 space-y-2">
                      {safePdfCacheEntries.map(entry => {
                        const isActive = entry.storageKey === pdfActiveRemediationStorageKey && Boolean(pdfFixResult || safeLastPdfAudit);
                        return (
                          <article key={entry.storageKey} className="rounded-xl border border-emerald-200 bg-white p-3">
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="break-words text-sm font-black text-slate-900">{entry.documentName}</h4>
                                  {isActive && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-black uppercase tracking-wide text-emerald-900">{_alloS2T("canvas_recovery.ui.current", "Current")}</span>}
                                </div>
                                <p className="mt-1 text-xs text-slate-600">
                                  {_formatSavedDate(entry.savedAt, 'Saved on this device')}
                                  {entry.pageCount ? (" " + _alloS2T("canvas_recovery.ui.page", "· {v1} page{v2}", { v1: entry.pageCount, v2: entry.pageCount === 1 ? '' : 's' })) : ''}
                                  {entry.approximateBytes > 0 ? ' · ~' + _alloFormatWorkspaceBytes(entry.approximateBytes) : ''}
                                </p>
                                <p className="mt-1 text-xs font-semibold text-emerald-900">
                                  {Number.isFinite(entry.beforeScore) ? _alloS2T("canvas_recovery.ui.audit_100", "Audit {v1}/100", { v1: entry.beforeScore }) : _alloS2T("canvas_recovery.ui.audit_score_unavailable", "Audit score unavailable")}
                                  {Number.isFinite(entry.afterScore) ? (" " + _alloS2T("canvas_recovery.ui.remediation_100", "→ remediation {v1}/100", { v1: entry.afterScore })) : (" " + _alloS2T("canvas_recovery.ui.verification_required", "· verification required"))}
                                </p>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <button type="button" onClick={() => {
                                  if (isActive) openCachedPdfRemediation(true);
                                  else void restoreCachedPdfRemediation(entry.storageKey, true);
                                }} className={`min-h-11 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-800 ${_focusRing}`}>
                                  {t('storage.remediation_open') || 'Resume'}
                                </button>
                                {pdfRemediationDeleteConfirm === entry.storageKey ? (
                                  <>
                                    <button type="button" onClick={() => deleteCachedPdfRemediationEntry(entry.storageKey)}
                                      className={`min-h-11 rounded-lg bg-red-700 px-3 py-2 text-sm font-black text-white hover:bg-red-800 ${_focusRing}`}>
                                      {t('storage.remediation_delete_confirm_one') || 'Confirm delete'}
                                    </button>
                                    <button type="button" onClick={() => setPdfRemediationDeleteConfirm(null)}
                                      className={`min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 ${_focusRing}`}>
                                      {t('common.cancel') || 'Cancel'}
                                    </button>
                                  </>
                                ) : (
                                  <button type="button" onClick={() => setPdfRemediationDeleteConfirm(entry.storageKey)}
                                    className={`min-h-11 rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-bold text-red-800 hover:bg-red-50 ${_focusRing}`}>
                                    {t('storage.remediation_delete') || 'Delete'}
                                  </button>
                                )}
                              </div>
                            </div>
                            {pdfRemediationDeleteConfirm === entry.storageKey && (
                              <p role="alert" className="mt-2 text-xs font-semibold text-red-800">{_alloS2T("canvas_recovery.ui.delete_this_remediation_from_this_device", "Delete this remediation from this device? Exported files and other local documents will not be affected.")}</p>
                            )}
                          </article>
                        );
                      })}
                      {safePdfCacheEntries.length === 0 && (pdfFixResult || safeLastPdfAudit) && (
                        <div className="rounded-xl border border-emerald-200 bg-white p-3">
                          <p className="text-sm font-black text-slate-900">{_alloS2T("canvas_recovery.ui.current_remediation", "Current remediation")}</p>
                          <p className="mt-1 text-xs text-slate-600">{_alloS2T("canvas_recovery.ui.available_in_this_session_device_cache", "Available in this session; device-cache storage may be unavailable or still updating.")}</p>
                          <button type="button" onClick={() => openCachedPdfRemediation(true)} className={`mt-2 min-h-11 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-800 ${_focusRing}`}>{_alloS2T("canvas_recovery.ui.resume", "Resume")}</button>
                        </div>
                      )}
                      {safePdfCacheEntries.length === 0 && !pdfFixResult && !safeLastPdfAudit && safeRecoverySnapshots.some(snapshot => snapshot?.workspace?.builderDraft) && (
                        <div className="rounded-xl border border-indigo-200 bg-white p-3 text-xs leading-relaxed text-slate-700">{_alloS2T("canvas_recovery.ui.document_hub_drafts_are_stored_with", "Document Hub drafts are stored with their saved workspaces below. Choose")} <strong>{_alloS2T("canvas_recovery.ui.open_document", "Open document")}</strong> {_alloS2T("canvas_recovery.ui.to_restore_that_workspace_and_continue", "to restore that workspace and continue editing its draft.")}</div>
                      )}
                    </div>
                    {safePdfCacheEntries.length > 1 && pdfRemediationDeleteConfirm !== 'all' && (
                      <button type="button" onClick={() => setPdfRemediationDeleteConfirm('all')}
                        className={`mt-3 min-h-11 rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-bold text-red-800 hover:bg-red-50 ${_focusRing}`}>
                        {t('storage.remediation_delete_all') || 'Delete all remediations'}
                      </button>
                    )}
                    {pdfRemediationDeleteConfirm === 'all' && (
                      <div role="alert" className="mt-3 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-950">
                        <p className="font-semibold">{t('storage.remediation_delete_warning') || 'Delete every locally cached remediation and clear the current remediation result? Document Hub drafts, workspaces, and exported files will not be affected.'}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button type="button" onClick={deleteCachedPdfRemediation} className={`min-h-11 rounded-lg bg-red-700 px-3 py-2 text-sm font-black text-white hover:bg-red-800 ${_focusRing}`}>{_alloS2T("canvas_recovery.ui.delete_all_remediations", "Delete all remediations")}</button>
                          <button type="button" onClick={() => setPdfRemediationDeleteConfirm(null)} className={`min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-100 ${_focusRing}`}>{t('common.cancel') || 'Cancel'}</button>
                        </div>
                      </div>
                    )}
                  </section>
                )}
                {safeRecoverySnapshots.length > 0 && (() => {
                  const retention = ALLO_WORKSPACE_RECOVERY.retentionStatus(canvasRecoveryStore);
                  return (
                    <p className="mb-3 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-700">{_alloS2T("canvas_recovery.ui.using", "Using")} <strong>{_alloFormatWorkspaceBytes(retention.bytes)}</strong> {_alloS2T(retention.count === 1 ? "canvas_recovery.ui.across_saved_workspace_one" : "canvas_recovery.ui.across_saved_workspace_other", retention.count === 1 ? "across {count} saved workspace" : "across {count} saved workspaces", { count: retention.count })}; {retention.pinnedCount} {_alloS2T("canvas_recovery.ui.pinned_the", "pinned. The")} {retention.effectivePolicyId} {_alloS2T("canvas_recovery.ui.target_is", "target is")} {retention.maxSnapshots} {_alloS2T("canvas_recovery.ui.workspaces", "workspaces /")} {_alloFormatWorkspaceBytes(retention.maxTotalBytes)}{_alloS2T("canvas_recovery.ui.oldest_unpinned_work_is_removed_first", ". Oldest unpinned work is removed first.")}</p>
                  );
                })()}
                {(() => {
                  const allSnapshots = Array.isArray(canvasRecoveryStore?.snapshots) ? canvasRecoveryStore.snapshots : [];
                  const showWorkspaceFilter = allSnapshots.length >= 4;
                  const pinnedCount = allSnapshots.filter((item) => item?.pinned === true).length;
                  const draftCount = allSnapshots.filter((item) => Boolean(item?.workspace?.builderDraft)).length;
                  const activeFilter = (snapshotFilter === 'pinned' && pinnedCount > 0) || (snapshotFilter === 'drafts' && draftCount > 0)
                    ? snapshotFilter
                    : 'all';
                  const normalizedQuery = showWorkspaceFilter ? snapshotQuery.trim().toLocaleLowerCase() : '';
                  const visibleSnapshots = showWorkspaceFilter
                    ? allSnapshots.filter((item) => {
                        if (activeFilter === 'pinned' && item?.pinned !== true) return false;
                        if (activeFilter === 'drafts' && !item?.workspace?.builderDraft) return false;
                        if (!normalizedQuery) return true;
                        const haystack = `${item?.title || ''} ${item?.workspace?.builderDraft?.title || ''}`.toLocaleLowerCase();
                        return haystack.includes(normalizedQuery);
                      })
                    : allSnapshots;
                  const isFiltered = showWorkspaceFilter && (activeFilter !== 'all' || Boolean(normalizedQuery));
                  return (
                    <>
                      {showWorkspaceFilter && (
                        <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5" role="search" aria-label={_alloS2T("canvas_recovery.ui.filter_saved_workspaces", "Filter saved workspaces")}>
                          <div className="flex items-center gap-2">
                            <label htmlFor="canvas-recovery-workspace-search" className="sr-only">{_alloS2T("canvas_recovery.ui.search_saved_workspaces", "Search saved workspaces")}</label>
                            <input
                              id="canvas-recovery-workspace-search"
                              type="search"
                              value={snapshotQuery}
                              onChange={(event) => setSnapshotQuery(event.target.value)}
                              onKeyDown={(event) => {
                                if (event.key === 'Escape' && snapshotQuery) {
                                  if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                                  event.preventDefault();
                                  event.stopPropagation();
                                  setSnapshotQuery('');
                                }
                              }}
                              placeholder={_alloS2T("canvas_recovery.ui.search_saved_workspaces_by_title", "Search saved workspaces by title…")}
                              className="w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                            />
                            {snapshotQuery && (
                              <button
                                type="button"
                                onClick={() => setSnapshotQuery('')}
                                className={`min-h-11 shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 ${_focusRing}`}
                              >{_alloS2T("canvas_recovery.ui.clear", "Clear")}</button>
                            )}
                          </div>
                          {(pinnedCount > 0 || draftCount > 0) && (
                            <div role="group" aria-label={_alloS2T("canvas_recovery.ui.filter_saved_workspaces_by_type", "Filter saved workspaces by type")} className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                data-recovery-filter="all"
                                aria-pressed={activeFilter === 'all'}
                                onClick={() => setSnapshotFilter('all')}
                                className={`min-h-11 rounded-full border px-3 py-1.5 text-xs font-bold ${_focusRing} ${activeFilter === 'all' ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}`}
                              >{_alloS2T("canvas_recovery.ui.all", "All (")}{allSnapshots.length})
                              </button>
                              {pinnedCount > 0 && (
                                <button
                                  type="button"
                                  data-recovery-filter="pinned"
                                  aria-pressed={activeFilter === 'pinned'}
                                  onClick={() => setSnapshotFilter('pinned')}
                                  className={`min-h-11 rounded-full border px-3 py-1.5 text-xs font-bold ${_focusRing} ${activeFilter === 'pinned' ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}`}
                                >{_alloS2T("canvas_recovery.ui.pinned", "Pinned (")}{pinnedCount})
                                </button>
                              )}
                              {draftCount > 0 && (
                                <button
                                  type="button"
                                  data-recovery-filter="drafts"
                                  aria-pressed={activeFilter === 'drafts'}
                                  onClick={() => setSnapshotFilter('drafts')}
                                  className={`min-h-11 rounded-full border px-3 py-1.5 text-xs font-bold ${_focusRing} ${activeFilter === 'drafts' ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}`}
                                >{_alloS2T("canvas_recovery.ui.document_hub_drafts", "Document Hub drafts (")}{draftCount})
                                </button>
                              )}
                            </div>
                          )}
                          {isFiltered && (
                            <p role="status" aria-live="polite" className="text-xs font-medium text-slate-600">{_alloS2T("canvas_recovery.ui.showing", "Showing")} {visibleSnapshots.length} of {allSnapshots.length} {_alloS2T("canvas_recovery.ui.saved_workspaces", "saved workspaces")}</p>
                          )}
                        </div>
                      )}
                      <div className="space-y-3">
                        {allSnapshots.length === 0 && (
                          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">{_alloS2T("canvas_recovery.ui.no_recovery_workspaces_are_listed_other", "No recovery workspaces are listed. Other saved work may still be available in Device storage.")}</p>
                        )}
                        {allSnapshots.length > 0 && visibleSnapshots.length === 0 && (
                          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                            <p className="text-sm font-bold text-slate-800">{_alloS2T("canvas_recovery.ui.no_saved_workspaces_match_your_current", "No saved workspaces match your current filter.")}</p>
                            <button
                              type="button"
                              onClick={() => { setSnapshotQuery(''); setSnapshotFilter('all'); }}
                              className={`mt-3 min-h-11 rounded-lg bg-indigo-700 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800 ${_focusRing}`}
                            >{_alloS2T("canvas_recovery.ui.reset_filters", "Reset filters")}</button>
                          </div>
                        )}
                        {visibleSnapshots.map((snapshot, index) => (
                    <div key={snapshot.id} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 font-black text-slate-900">
                            <span>{snapshot.title}</span>
                            {snapshot.pinned && <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-black uppercase tracking-wide text-indigo-800">{_alloS2T("canvas_recovery.ui.pinned_2", "Pinned")}</span>}
                            {snapshot.resourceCount === 0 && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-black uppercase tracking-wide text-slate-700">{_alloS2T("canvas_recovery.ui.draft_only", "Draft only")}</span>}
                            {snapshot?.workspace?.builderDraft && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-black uppercase tracking-wide text-violet-900">{_alloS2T("canvas_recovery.ui.document_hub_draft", "Document Hub draft")}</span>}
                          </div>
                          <div className="mt-1 text-xs text-slate-600">
                            {snapshot.resourceCount} {snapshot.resourceCount === 1 ? 'resource' : 'resources'} · {_formatSavedDate(snapshot.savedAt, 'Saved on this device')}
                            {snapshot.approximateBytes > 0 && (' · ' + _alloFormatWorkspaceBytes(snapshot.approximateBytes))}
                          </div>
                          <div className={'mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-bold ' + (snapshot.assetPolicy === 'full' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900')}>
                            {snapshot.assetPolicy === 'full' ? _alloS2T("canvas_recovery.ui.resource_pack_saved_with_supported_media", "Resource pack saved with supported media") : _alloS2T("canvas_recovery.ui.resource_history_and_settings_saved_omission", "Resource history and settings saved; omissions recorded")}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {snapshot?.workspace?.builderDraft && (
                            <button type="button" data-recovery-autofocus={index === 0 ? 'true' : undefined}
                              disabled={Boolean(canvasRecoveryBusyId)}
                              onClick={() => void openCanvasDocumentHubDraft(snapshot)}
                              className={`min-h-11 rounded-lg bg-violet-700 px-3 py-2 text-sm font-bold text-white hover:bg-violet-800 disabled:opacity-60 ${_focusRing}`}>{_alloS2T("canvas_recovery.ui.open_document", "Open document")}</button>
                          )}
                          <button type="button" data-recovery-autofocus={index === 0 && !snapshot?.workspace?.builderDraft ? 'true' : undefined}
                            disabled={Boolean(canvasRecoveryBusyId)}
                            onClick={() => restoreCanvasWorkspaceSnapshot(snapshot)}
                            className={`min-h-11 rounded-lg bg-indigo-700 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-60 ${_focusRing}`}>{_alloS2T("canvas_recovery.ui.restore", "Restore")}</button>
                          <button type="button" aria-pressed={snapshot.pinned === true}
                            disabled={Boolean(canvasRecoveryBusyId)}
                            onClick={() => void setCanvasRecoverySnapshotPinned(snapshot.id, !snapshot.pinned)}
                            className={`min-h-11 rounded-lg border border-indigo-300 px-3 py-2 text-sm font-bold text-indigo-800 hover:bg-indigo-50 disabled:opacity-60 ${_focusRing}`}>
                            {snapshot.pinned ? _alloS2T("canvas_recovery.ui.unpin", "Unpin") : _alloS2T("canvas_recovery.ui.pin", "Pin")}
                          </button>
                          {canvasRecoveryRemoveMediaId === snapshot.id ? (
                            <>
                              <button type="button" disabled={Boolean(canvasRecoveryBusyId)}
                                onClick={() => void removeCanvasRecoverySnapshotMedia(snapshot.id)}
                                className={`min-h-11 rounded-lg bg-amber-700 px-3 py-2 text-sm font-bold text-white hover:bg-amber-800 disabled:opacity-60 ${_focusRing}`}>{_alloS2T("canvas_recovery.ui.confirm_remove_media", "Confirm remove media")}</button>
                              <button type="button" disabled={Boolean(canvasRecoveryBusyId)}
                                onClick={() => setCanvasRecoveryRemoveMediaId(null)}
                                className={`min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 ${_focusRing}`}>{_alloS2T("canvas_recovery.ui.cancel", "Cancel")}</button>
                            </>
                          ) : (
                            <button type="button" disabled={Boolean(canvasRecoveryBusyId)}
                              onClick={() => { setCanvasRecoveryEraseId(null); setCanvasRecoveryRemoveMediaId(snapshot.id); }}
                              className={`min-h-11 rounded-lg border border-amber-300 px-3 py-2 text-sm font-bold text-amber-800 hover:bg-amber-50 ${_focusRing}`}>{_alloS2T("canvas_recovery.ui.remove_embedded_media", "Remove embedded media")}</button>
                          )}
                          <button type="button" onClick={() => exportCanvasRecoverySnapshot(snapshot)}
                            className={`min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 ${_focusRing}`}>
                            {safeVaultState.enabled ? _alloS2T("canvas_recovery.ui.export_readable_copy", "Export readable copy") : _alloS2T("canvas_recovery.ui.export", "Export")}
                          </button>
                          {canvasRecoveryEraseId === snapshot.id ? (
                            <>
                              <button type="button" data-recovery-confirm={snapshot.id}
                                disabled={Boolean(canvasRecoveryBusyId)}
                                onClick={() => eraseCanvasRecoverySnapshot(snapshot.id)}
                                className={`min-h-11 rounded-lg bg-red-700 px-3 py-2 text-sm font-bold text-white hover:bg-red-800 disabled:opacity-60 ${_focusRing}`}>{_alloS2T("canvas_recovery.ui.confirm_erase", "Confirm erase")}</button>
                              <button type="button" disabled={Boolean(canvasRecoveryBusyId)} onClick={() => setCanvasRecoveryEraseId(null)}
                                className={`min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 ${_focusRing}`}>{_alloS2T("canvas_recovery.ui.cancel", "Cancel")}</button>
                            </>
                          ) : (
                            <button type="button" disabled={Boolean(canvasRecoveryBusyId)}
                              onClick={() => requestCanvasRecoveryErase(snapshot.id)}
                              className={`min-h-11 rounded-lg border border-red-300 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50 ${_focusRing}`}>{_alloS2T("canvas_recovery.ui.erase_workspace", "Erase workspace")}</button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                      </div>
                    </>
                  );
                })()}
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  {!canvasRecoveryDecisionMade ? (
                    <button type="button" onClick={() => setCanvasRecoveryDialogMode('choice')}
                      className={`min-h-11 flex-1 rounded-xl border border-slate-300 px-4 py-3 font-bold text-slate-700 hover:bg-slate-100 ${_focusRing}`}>{_alloS2T("canvas_recovery.ui.back", "Back")}</button>
                  ) : (
                    <button type="button" onClick={() => closeCanvasRecoveryDialog(null)}
                      className={`min-h-11 flex-1 rounded-xl border border-slate-300 px-4 py-3 font-bold text-slate-700 hover:bg-slate-100 ${_focusRing}`}>{_alloS2T("canvas_recovery.ui.close", "Close")}</button>
                  )}
                  {isCanvas && (
                  <button type="button" disabled={Boolean(canvasRecoveryBusyId)}
                    onClick={() => canvasRecoveryImportInputRef?.current?.click()}
                    className={`min-h-11 flex-1 rounded-xl bg-indigo-50 px-4 py-3 text-center font-bold text-indigo-800 hover:bg-indigo-100 disabled:opacity-60 ${_focusRing}`}>{_alloS2T("canvas_recovery.ui.import_project_file", "Import project file")}</button>
                  )}
                </div>
              </>
            )}
            {isCanvas && (
            <input ref={canvasRecoveryImportInputRef} type="file" accept=".json,.html,.htm,application/json,text/html"
              className="hidden" tabIndex={-1} aria-hidden="true" onChange={handleCanvasRecoveryImport} />
            )}
            {canvasRecoveryError && canvasRecoveryDialogMode !== 'error' && (
              <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
                {canvasRecoveryError}
              </p>
            )}
          </div>
        </div>
  );
}
