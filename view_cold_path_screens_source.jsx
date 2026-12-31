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
// Auto-extracted cold-path view source (third wave, dev-tools/extract_third_wave_cdn_views.cjs).
// Edit this file, then rebuild its CDN module: node _build_first_wave_view_modules.js ColdPathScreens

// Extracted from AlloFlowANTI.txt (gemini-bridge-view).
function _ensureColdPathScreensA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-cold-path-screens-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-cold-path-screens-a11y-css';
  const root = '[data-cold-path-screen="true"]';
  const lightBg = ':is(.bg-white,.bg-slate-50,.bg-slate-50\\/70,.bg-slate-100,.bg-slate-200,.bg-amber-50,.bg-cyan-50,.bg-cyan-100,.bg-emerald-50,.bg-emerald-100,.bg-indigo-50,.bg-indigo-100,.bg-rose-50,.bg-teal-50,.bg-teal-100)';
  const darkSurfaceNot = ':not(.bg-slate-900):not(.bg-slate-900 *):not(.bg-slate-800):not(.bg-slate-800 *):not(.bg-slate-700):not(.bg-slate-700 *):not(.bg-indigo-600):not(.bg-indigo-600 *):not(.bg-indigo-700):not(.bg-indigo-700 *):not(.bg-indigo-800):not(.bg-indigo-800 *):not(.bg-emerald-700):not(.bg-emerald-700 *):not(.bg-green-700):not(.bg-green-700 *):not(.bg-teal-700):not(.bg-teal-700 *)';
  const primBg = ':is(.bg-indigo-600,.bg-indigo-700,.bg-indigo-800,.bg-emerald-700,.bg-green-700,.bg-teal-700)';
  const warmSel = ':is([data-theme="warm"],[data-reading-theme="warm"],[data-theme="sepia"],[data-reading-theme="sepia"],[data-theme="dim"],[data-reading-theme="dim"])';
  const darkSel = ':is(.dark,.theme-dark,[data-theme="dark"],[data-reading-theme="dark"])';
  const hcSel = ':is(.theme-contrast,[data-theme="contrast"],[data-reading-theme="highContrast"])';
  style.textContent = [
    `${root} button,${root} a,${root} summary,${root} [role="button"],${root} input,${root} select,${root} textarea,${root} label{touch-action:manipulation}`,
    `${root} :focus-visible{outline:2px solid #4f46e5;outline-offset:2px}`,
    `[data-cold-close="3"]{inset-inline-end:0.75rem}`,
    `[data-cold-close="4"]{inset-inline-end:1rem}`,
    `[data-cold-step-badge]{inset-inline-start:-0.75rem}`,
    `@media (forced-colors: active){${root} :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}[data-session-start-dialog="true"],${root}[role="dialog"]{border:2px solid CanvasText !important}}`,
    `@media (prefers-reduced-motion: reduce){${root},${root} *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}`,
    `@media print{${root}[role="dialog"],[data-session-start-dialog="true"],:has(> ${root}[role="dialog"]),:has(> [data-session-start-dialog="true"]){display:none !important}}`,
    /* Warm / Sepia / Dim reading-theme parity across all 6 cold-path screens */
    `html${warmSel} ${root}[role="dialog"],html${warmSel} ${root}.bg-white,html${warmSel} ${root}.allo-docsuite.bg-white,html${warmSel} [data-session-start-dialog="true"]{background-color:var(--allo-rt-bg,#fdf6ec) !important;color:var(--allo-rt-fg,#432714) !important;border:1px solid var(--allo-rt-border,#d4b895) !important}`,
    `html${warmSel} ${root} ${lightBg}{background-color:var(--allo-rt-surface,#fffaf5) !important;color:var(--allo-rt-fg,#432714) !important;border-color:var(--allo-rt-border,#d4b895) !important}`,
    `html${warmSel} ${root} :is(h1,h2,h3,h4,p,span,label,legend,small,li,strong,em,summary,th,td,dt,dd,button)${darkSurfaceNot}{color:var(--allo-rt-fg,#432714) !important}`,
    `html${warmSel} ${root} ${primBg}{background-color:var(--allo-rt-accent,#7c2d12) !important;color:#ffffff !important;border-color:var(--allo-rt-accent,#7c2d12) !important}`,
    `html${warmSel} ${root} ${primBg} *{color:#ffffff !important}`,
    `html${warmSel} ${root} :is(.bg-slate-900,.bg-slate-800,.bg-slate-700),html${warmSel} ${root} :is(.bg-slate-900,.bg-slate-800,.bg-slate-700) :is(span,p,div,pre,button){color:#f1f5f9 !important}`,
    `html${warmSel} ${root} :is(input,select,textarea){background-color:var(--allo-rt-bg,#fdf6ec) !important;color:var(--allo-rt-fg,#432714) !important;border-color:var(--allo-rt-border,#9a7449) !important}`,
    `html${warmSel} [data-session-start-dialog="true"] button[data-session-start-card="true"]{background-color:var(--allo-rt-surface,#fffaf5) !important;border-color:var(--allo-rt-border,#d4b895) !important;color:var(--allo-rt-fg,#432714) !important}`,
    /* Dark mode parity across all 6 cold-path screens */
    `html${darkSel} ${root}[role="dialog"],html${darkSel} ${root}.bg-white,html${darkSel} ${root}.allo-docsuite.bg-white,html${darkSel} [data-session-start-dialog="true"]{background-color:#0f172a !important;color:#f1f5f9 !important;border:1px solid #334155 !important}`,
    `html${darkSel} ${root} ${lightBg}{background-color:#1e293b !important;color:#f1f5f9 !important;border-color:#475569 !important}`,
    `html${darkSel} ${root} :is(h1,h2,h3,h4,p,span,label,legend,small,li,strong,em,summary,th,td,dt,dd,button):not(.bg-indigo-600):not(.bg-indigo-600 *):not(.bg-indigo-700):not(.bg-indigo-700 *):not(.bg-indigo-800):not(.bg-indigo-800 *):not(.bg-emerald-700):not(.bg-emerald-700 *):not(.bg-green-700):not(.bg-green-700 *):not(.bg-teal-700):not(.bg-teal-700 *){color:#f1f5f9 !important}`,
    `html${darkSel} ${root} ${primBg},html${darkSel} ${root} ${primBg} *{color:#ffffff !important}`,
    `html${darkSel} ${root} :is(input,select,textarea){background-color:#0f172a !important;color:#f8fafc !important;border-color:#64748b !important}`,
    `html${darkSel} [data-session-start-dialog="true"] h2,html${darkSel} [data-session-start-dialog="true"] strong{color:#f8fafc !important}`,
    `html${darkSel} [data-session-start-dialog="true"] p,html${darkSel} [data-session-start-dialog="true"] [data-session-start-section="true"]{color:#cbd5e1 !important}`,
    `html${darkSel} [data-session-start-dialog="true"] button[data-session-start-card="true"]{background-color:#1e293b !important;border-color:#475569 !important;color:#f1f5f9 !important}`,
    `html${darkSel} [data-session-start-dialog="true"] button[data-session-start-card="true"]:hover{background-color:#334155 !important;border-color:#818cf8 !important}`,
    `html${darkSel} [data-session-start-dialog="true"] button[data-session-start-card="true"] span:not(.bg-indigo-600):not(.bg-indigo-700):not(.bg-indigo-800):not(.bg-emerald-700):not(.bg-green-700):not(.bg-teal-700){color:#e2e8f0 !important}`,
    `html${darkSel} ${root} button:is(:disabled,[aria-disabled="true"]){background-color:#0f172a !important;border:1px dashed #64748b !important;color:#94a3b8 !important;opacity:1 !important}`,
    `html${darkSel} ${root} button:is(:disabled,[aria-disabled="true"]) *{color:#94a3b8 !important}`,
    `html${darkSel} ${root} :focus-visible{outline:3px solid #93c5fd !important;outline-offset:2px !important}`,
    /* High Contrast parity across all 6 cold-path screens */
    `html${hcSel} ${root}[role="dialog"],html${hcSel} ${root}.bg-white,html${hcSel} ${root}.allo-docsuite.bg-white,html${hcSel} [data-session-start-dialog="true"]{background-color:#000000 !important;color:#ffffff !important;border:2px solid #fbbf24 !important;box-shadow:none !important}`,
    `html${hcSel} ${root} :is(.bg-white,.bg-slate-50,.bg-slate-50\\/70,.bg-slate-100,.bg-slate-200,.bg-slate-700,.bg-slate-800,.bg-slate-900,.bg-amber-50,.bg-cyan-50,.bg-cyan-100,.bg-emerald-50,.bg-emerald-100,.bg-indigo-50,.bg-indigo-100,.bg-rose-50,.bg-teal-50,.bg-teal-100,input,select,textarea,button){background-color:#000000 !important;color:#ffffff !important;border-color:#fbbf24 !important;box-shadow:none !important}`,
    `html${hcSel} ${root} :is(h1,h2,h3,h4,p,span,label,legend,small,li,strong,em,summary,th,td,dt,dd,pre):not(.bg-indigo-600):not(.bg-indigo-600 *):not(.bg-indigo-700):not(.bg-indigo-700 *):not(.bg-indigo-800):not(.bg-indigo-800 *):not(.bg-emerald-700):not(.bg-emerald-700 *):not(.bg-green-700):not(.bg-green-700 *):not(.bg-teal-700):not(.bg-teal-700 *):not(button[aria-pressed="true"]):not(button[aria-pressed="true"] *){color:#ffffff !important}`,
    `html${hcSel} [data-session-start-dialog="true"] h2,html${hcSel} [data-session-start-dialog="true"] strong,html${hcSel} [data-session-start-dialog="true"] [data-session-start-section="true"]{color:#fef08a !important}`,
    `html${hcSel} [data-session-start-dialog="true"] button[data-session-start-card="true"]{background-color:#000000 !important;border:2px solid #fbbf24 !important;color:#ffffff !important}`,
    `html${hcSel} [data-session-start-dialog="true"] button[data-session-start-card="true"] span:not(.bg-indigo-600):not(.bg-indigo-700):not(.bg-indigo-800):not(.bg-emerald-700):not(.bg-green-700):not(.bg-teal-700){color:#ffffff !important}`,
    `html${hcSel} ${root} :is(${primBg},button[aria-pressed="true"]):not(:disabled):not([aria-disabled="true"]),html${hcSel} [data-session-start-dialog="true"] button[data-session-start-card="true"] ${primBg}{background-color:#ffff00 !important;color:#000000 !important;border:2px solid #ffffff !important;opacity:1 !important}`,
    `html${hcSel} ${root} :is(${primBg},button[aria-pressed="true"]):not(:disabled):not([aria-disabled="true"]) *{background-color:transparent !important;color:#000000 !important}`,
    `html${hcSel} ${root} button:hover:not(:disabled):not([aria-disabled="true"]){background-color:#ffff00 !important;color:#000000 !important;border-color:#ffff00 !important}`,
    `html${hcSel} ${root} button:hover:not(:disabled):not([aria-disabled="true"]) *{background-color:transparent !important;color:#000000 !important}`,
    `html${hcSel} ${root} :is(${primBg},button[aria-pressed="true"]):hover:not(:disabled):not([aria-disabled="true"]){background-color:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important;outline:2px solid #ffffff !important;outline-offset:1px !important}`,
    `html${hcSel} ${root} :is(${primBg},button[aria-pressed="true"]):hover:not(:disabled):not([aria-disabled="true"]) *{background-color:transparent !important;color:#ffff00 !important}`,
    `html${hcSel} ${root} button:is(:disabled,[aria-disabled="true"]){background-color:#000000 !important;border:2px dashed #94a3b8 !important;color:#cbd5e1 !important;opacity:1 !important}`,
    `html${hcSel} ${root} button:is(:disabled,[aria-disabled="true"]) *{background-color:transparent !important;color:#cbd5e1 !important}`,
    `html${hcSel} ${root} :focus-visible{outline:3px solid #ffff00 !important;outline-offset:2px !important}`,
    `@media (prefers-contrast: more){:root:not([data-theme="light"]):not([data-theme="warm"]):not([data-theme="sepia"]):not([data-theme="dim"]):not([data-reading-theme="default"]):not([data-reading-theme="warm"]):not([data-reading-theme="sepia"]):not([data-reading-theme="dim"]) :is(${root}[role="dialog"],${root}.bg-white,[data-session-start-dialog="true"]){background:#000000 !important;color:#ffffff !important;border:2px solid #fbbf24 !important;box-shadow:none !important}}`,
  ].join('');
  document.head.appendChild(style);
}
try { _ensureColdPathScreensA11yCss(); } catch (_) {}

function _useColdPathDialogLock(dialogRef, onEscape) {
  React.useEffect(() => { _ensureColdPathScreensA11yCss(); }, []);
  const hostHook = typeof window !== 'undefined' && window.__alloHooks && typeof window.__alloHooks.useFocusTrap === 'function'
    ? window.__alloHooks.useFocusTrap
    : null;
  const fallbackNoop = React.useCallback(() => {}, []);
  const onEscapeRef = React.useRef(onEscape);
  onEscapeRef.current = onEscape;
  // Always call the same number of hooks per render.
  if (hostHook) {
    hostHook(dialogRef, true, onEscape);
  } else {
    fallbackNoop();
  }
  React.useEffect(() => {
    if (hostHook || typeof document === 'undefined') return undefined;
    const dialog = dialogRef && dialogRef.current;
    if (!dialog) return undefined;
    const prevFocus = document.activeElement;
    const getFocusable = () => Array.from(dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')).filter(el => !el.closest('[hidden], [inert], [aria-hidden="true"]'));
    const initial = dialog.querySelector('[data-autofocus="true"]') || getFocusable()[0] || dialog;
    try { initial.focus(); } catch (_) {}
    const onKeyDown = (event) => {
      if (event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
      if (event.key === 'Escape') {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const activeEl = document.activeElement;
        try { if (activeEl && activeEl.tagName === 'SELECT' && typeof activeEl.matches === 'function' && activeEl.matches(':open')) return; } catch (_) {}
        const openDetails = (activeEl && typeof activeEl.closest === 'function' && activeEl.closest('details[open]'))
          || (event.target && typeof event.target.closest === 'function' && event.target.closest('details[open]'));
        if (openDetails && dialog.contains(openDetails)) {
          event.preventDefault();
          event.stopPropagation();
          if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
          openDetails.open = false;
          try { openDetails.querySelector(':scope > summary')?.focus(); } catch (_) {}
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (typeof onEscapeRef.current === 'function') onEscapeRef.current();
        return;
      }
      if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
      const items = getFocusable();
      if (!items.length) { event.preventDefault(); try { dialog.focus(); } catch (_) {} return; }
      const first = items[0], last = items[items.length - 1];
      if (!dialog.contains(document.activeElement) || document.activeElement === dialog) {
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
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (prevFocus && prevFocus !== document.body && prevFocus !== document.documentElement && prevFocus.isConnected && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus(); } catch (_) {}
      }
    };
  }, [dialogRef, Boolean(hostHook)]);
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined' || !document.body) return undefined;
    const lock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
    if (++lock.count === 1) {
      lock.prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    return () => {
      lock.count = Math.max(0, lock.count - 1);
      if (lock.count === 0 && document.body) document.body.style.overflow = lock.prev;
    };
  }, []);
}
function _safeColdImageUrl(raw) {
  if (typeof raw !== 'string') return '';
  const s = raw.trim();
  if (!s || /[\u0000-\u001f\u007f]/.test(s)) return '';
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,/i.test(s)) return s;
  if (/^(?:blob:|https:\/\/)/i.test(s)) return s;
  return '';
}
function _cleanColdPromptText(raw, maxLen) {
  return String(raw == null ? '' : raw).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, maxLen || 200);
}
function _coldPathAiUsable(kind, fn) {
  if (typeof window !== 'undefined') {
    if (window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window.__alloQrStudentMode === true || window._alloQrBlocked === true || window.__alloOfflineOnly === true || window.hideStudentAiFeatures === true) return false;
    try {
      const sp = window.AlloModules && window.AlloModules.StudentPolicy;
      if (sp && (sp.aiDisabled === true || sp.aiEnabled === false || (typeof sp.isStudentAiDisabled === 'function' && sp.isStudentAiDisabled()) || (typeof sp.hideStudentAiFeatures === 'function' && sp.hideStudentAiFeatures()))) return false;
    } catch (_) { return false; }
    if (window.ALLOFLOW_MANAGED_AI_POLICY && (window.ALLOFLOW_MANAGED_AI_POLICY.enabled === false || kind === 'images' || kind === 'imageEdit')) return false;
  }
  if (fn && fn._alloQrBlocked === true) return false;
  if ((kind === 'images' || kind === 'imageEdit') && typeof window !== 'undefined' && window.AlloImageGeneration && typeof window.AlloImageGeneration.isEnabled === 'function' && !window.AlloImageGeneration.isEnabled()) return false;
  if (typeof window !== 'undefined' && typeof window.__alloAiUsable === 'function') {
    try { return Boolean(window.__alloAiUsable(kind, fn)); } catch (_) { return false; }
  }
  return fn == null ? true : typeof fn === 'function';
}

function GeminiBridgeView(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  React.useEffect(() => { _ensureColdPathScreensA11yCss(); }, []);
  const { Copy, Terminal, copyToClipboard, generatedContent, t } = props;
  const [copiedKey, setCopiedKey] = React.useState('');
  const copyTimerRef = React.useRef(null);
  React.useEffect(() => () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  }, []);
  const rawSteps = Array.isArray(generatedContent?.data)
    ? generatedContent.data
    : (generatedContent?.data != null ? [generatedContent.data] : []);
  const steps = rawSteps
    .map((entry) => (typeof entry === 'string' ? entry : (entry && typeof entry === 'object' && typeof entry.text === 'string' ? entry.text : '')))
    .filter((step) => step.trim().length > 0);
  const triggerCopy = (text, key) => {
    if (typeof copyToClipboard === 'function') copyToClipboard(text);
    setCopiedKey(key);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedKey(''), 2000);
  };
  return (
<div data-cold-path-screen="true" data-help-key="gemini_bridge_view" className="space-y-6 max-w-4xl mx-auto h-full overflow-y-auto pe-2 pb-10">
                        <div className="bg-slate-900 text-slate-100 p-6 rounded-xl border border-slate-700 shadow-lg font-mono relative">
                            <span data-bridge-step-copied="true" role="status" aria-live="polite" className="sr-only">
                                {copiedKey === 'all' ? _alloS2T("cold_path.ui.copied_all_prompt_steps", "Copied all prompt steps.") : copiedKey ? _alloS2T("cold_path.ui.copied_step", "Copied step {v1}.", { v1: copiedKey }) : ''}
                            </span>
                            <div className="flex flex-wrap justify-between items-center gap-3 mb-6 border-b border-slate-700 pb-4">
                                <div className="flex items-center gap-2 text-green-300 font-bold">
                                    <Terminal size={18} aria-hidden="true" />
                                    <span>{t('bridge.prompt_header') || 'Prompt Sequence'}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="text-xs text-slate-300 font-sans">
                                        {steps.length > 1 ? (t('bridge.steps_count_label', { count: steps.length }) || `${steps.length} steps`) : (t('bridge.single_prompt_label') || 'Single prompt')}
                                    </div>
                                    {steps.length > 1 && (
                                        <button
                                            type="button"
                                            data-bridge-copy-all="true"
                                            data-help-key="gemini_bridge_copy_all"
                                            onClick={() => triggerCopy(steps.join('\n\n'), 'all')}
                                            className="min-h-11 inline-flex items-center gap-1.5 font-sans text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
                                        >
                                            <Copy size={12} aria-hidden="true" />
                                            <span>{copiedKey === 'all' ? (t('common.copied') || 'Copied!') : (t('bridge.copy_all_steps') || 'Copy all steps')}</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="space-y-6">
                                {steps.length === 0 ? (
                                    <p role="status" className="text-sm text-slate-300 font-sans">{t('bridge.empty_steps') || 'No prompt steps are available yet.'}</p>
                                ) : steps.map((promptStep, idx) => (
                                    <div key={idx} className="relative group">
                                        <div aria-hidden="true" data-cold-step-badge="" className="absolute -start-3 -top-3 w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold border-2 border-slate-900 shadow-sm z-10">
                                            {idx + 1}
                                        </div>
                                        <div className="bg-slate-800 rounded-lg p-4 border border-slate-600 hover:border-slate-500 transition-colors motion-reduce:transition-none">
                                            <pre tabIndex={0} className="whitespace-pre-wrap text-sm leading-relaxed text-slate-100 overflow-x-auto font-mono mb-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400">
                                                {promptStep}
                                            </pre>
                                            <div className="flex justify-end pt-2 border-t border-slate-700/50">
                                                <button
                                                    type="button"
                                                    data-help-key="gemini_bridge_copy_step"
                                                    onClick={() => triggerCopy(promptStep, String(idx + 1))}
                                                    className="min-h-11 flex items-center gap-2 text-xs font-bold bg-slate-700 hover:bg-green-700 text-white px-3 py-1.5 rounded transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400 uppercase tracking-wider"
                                                >
                                                    <Copy size={12} aria-hidden="true" /> {copiedKey === String(idx + 1) ? (t('common.copied') || 'Copied!') : (t('bridge.copy_step', { step: idx + 1 }) || `Copy Step ${idx + 1}`)}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-8 pt-4 border-t border-slate-700 text-xs text-slate-300 flex items-center gap-2 justify-center">
                                <span aria-hidden="true" className="w-2 h-2 rounded-full bg-green-500 animate-pulse motion-reduce:animate-none" />
                                {t('bridge.next_step') || 'Copy and run each step in order.'}
                            </div>
                        </div>
                    </div>
  );
}

// Extracted from AlloFlowANTI.txt (saved-math-assessment-view).
function SavedMathAssessmentView(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  React.useEffect(() => { _ensureColdPathScreensA11yCss(); }, []);
  const { formatInlineText, generatedContent, isTeacherMode, openMathCreate, setAssessmentBlocks, setGradeLevel, setLeveledTextLanguage, setMathSubject, setShowAssessmentBuilder, t } = props;
                    // Saved plans and submitted work share a historical resource type.
                    // Render their stored payload directly; opening must never generate or grade again.
                    const saved = generatedContent || {};
                    const data = saved.data && typeof saved.data === 'object' ? saved.data : {};
                    const text = value => typeof value === 'string' || typeof value === 'number' ? String(value) : '';
                    const label = (key, fallback) => { const value = typeof t === 'function' ? t(key) : ''; return typeof value === 'string' && value.trim() && value !== key ? value : fallback; };
                    const tr = (key, fallback, params) => {
                      let value = '';
                      if (typeof t === 'function') {
                        try { value = params !== undefined ? t(key, params) : t(key); } catch (_) { value = ''; }
                      }
                      let out = typeof value === 'string' && value.trim() && value !== key ? value : fallback;
                      if (params && typeof params === 'object' && typeof out === 'string') {
                        Object.keys(params).forEach((name) => { out = out.split('{' + name + '}').join(String(params[name])); });
                      }
                      return out;
                    };
                    const safeFormatInline = (val, arg) => (typeof formatInlineText === 'function' ? formatInlineText(val, arg) : val);
                    const results = Array.isArray(data.results) ? data.results.filter(row => row && typeof row === 'object') : null;
                    const blocks = Array.isArray(data.blocks) ? data.blocks.filter(block => block && typeof block === 'object') : [];
                    const title = label(results ? 'math.saved_results' : 'math.saved_plan', results ? 'Submitted assessment results' : 'Assessment plan');
                    const hasScore = Number.isFinite(data.score) && Number.isFinite(data.total) && data.total > 0;
                    const scorePct = hasScore ? (Number.isFinite(data.percentage) ? Math.round(data.percentage) : Math.round((data.score / data.total) * 100)) : null;
                    return <section data-cold-path-screen="true" data-help-key="saved_math_assessment_view" aria-labelledby="saved-math-assessment-title" className="max-w-4xl mx-auto space-y-5 p-4 sm:p-6">
                        <header>
                            <p className="text-sm font-bold text-indigo-800">{title}</p>
                            <h2 id="saved-math-assessment-title" className="text-2xl font-bold text-slate-900 break-words">{text(saved.title) || title}</h2>
                        </header>
                        {results ? <>
                            {Number.isFinite(data.score) && Number.isFinite(data.total) && (
                                <div className="space-y-2">
                                    <p className="text-lg font-bold text-slate-900">{label('math.saved_score', 'Score')}: {data.score} / {data.total}{Number.isFinite(data.percentage) ? ` (${data.percentage}%)` : ''}</p>
                                    {hasScore && (
                                        <div
                                            role="progressbar"
                                            aria-label={label('math.saved_score', 'Score')}
                                            aria-valuemin={0}
                                            aria-valuemax={data.total}
                                            aria-valuenow={Math.max(0, Math.min(data.total, data.score))}
                                            aria-valuetext={tr('cold_path.ui.saved_math_score_valuetext', '{score} of {total} ({percent}%)', { score: data.score, total: data.total, percent: scorePct })}
                                            className="w-full max-w-md h-2.5 rounded-full bg-slate-200 overflow-hidden border border-slate-300"
                                        >
                                            <div className="h-full rounded-full bg-indigo-600" style={{ width: `${Math.max(0, Math.min(100, scorePct))}%` }} />
                                        </div>
                                    )}
                                </div>
                            )}
                            <p className="text-sm text-slate-700">{label('math.saved_results_note', 'These are the answers and results recorded when you submitted. Opening this resource does not grade them again.')}</p>
                            <ol className="space-y-4">
                                {results.map((row, index) => {
                                    const verdict = row.correct === true ? 'correct' : row.correct === false ? 'incorrect' : 'ungraded';
                                    const verdictSymbol = verdict === 'correct' ? '✓' : verdict === 'incorrect' ? '×' : '·';
                                    const verdictClass = verdict === 'correct'
                                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                                        : verdict === 'incorrect'
                                            ? 'bg-rose-50 border-rose-300 text-rose-900'
                                            : 'bg-slate-100 border-slate-300 text-slate-800';
                                    return <li key={index} className="rounded-xl border border-slate-300 bg-white p-4 space-y-2">
                                        <h3 className="font-semibold text-slate-900 break-words">{index + 1}. {safeFormatInline(text(row.question), false)}</h3>
                                        <p className="text-slate-800 break-words"><strong>{label('math.saved_response', 'Your submitted answer')}: </strong>{safeFormatInline(text(row.response), false)}</p>
                                        <p data-saved-math-verdict={verdict} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${verdictClass}`}>
                                            <span aria-hidden="true">{verdictSymbol}</span>
                                            <span>{verdict === 'correct' ? label('math.saved_correct', 'Correct') : verdict === 'incorrect' ? label('math.saved_incorrect', 'Incorrect') : label('math.saved_ungraded', 'Not graded')}</span>
                                        </p>
                                    </li>;
                                })}
                            </ol>
                            {!results.length && <p>{label('math.saved_no_results', 'No submitted answers were recorded in this resource.')}</p>}
                        </> : blocks.length ? <>
                            <p className="text-sm text-slate-700">{label('math.saved_plan_note', 'This plan saves the requested sections and settings. Generated questions are saved separately as a Math resource.')}</p>
                            <ol className="space-y-3">
                                {blocks.map((block, index) => <li key={index} className="rounded-xl border border-slate-300 bg-white p-4">
                                    <h3 className="font-bold text-slate-900">{index + 1}. {text(block.type).replace(/_/g, ' ')} · {text(block.quantity)} {label('math.saved_problems', 'problems')}</h3>
                                    <p className="text-slate-800 break-words">{safeFormatInline(text(block.directive), false)}</p>
                                </li>)}
                            </ol>
                            {isTeacherMode && <button type="button" data-help-key="saved_math_assessment_edit" className="min-h-[44px] rounded-lg bg-indigo-700 text-white px-4 py-2 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700" onClick={() => {
                                setAssessmentBlocks(blocks.map((block, index) => ({ ...block, id: 'restored-block-' + index })));
                                if (text(data.subject)) setMathSubject(text(data.subject));
                                if (text(saved.config?.grade)) setGradeLevel(text(saved.config.grade));
                                if (text(saved.config?.language)) setLeveledTextLanguage(text(saved.config.language));
                                setShowAssessmentBuilder(true);
                                openMathCreate();
                            }}>{label('math.saved_edit_plan', 'Edit a copy in Math Studio')}</button>}
                        </> : <p role="status" className="rounded-xl border border-amber-400 bg-amber-50 p-4 text-amber-950">{label('math.saved_empty', 'This saved assessment has no readable plan or submitted results. Choose another resource or return to Math Studio.')}</p>}
                    </section>;
}

// Extracted from AlloFlowANTI.txt (adventure-cast-lobby).
function AdventureCastLobbyView(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  const { CastLobby, adventureArtStyle, adventureCustomArtStyle, adventureState, callGeminiImageEdit, callImagen, generateAdventureImage, setAdventureState, t, universalImageStyle, warnLog } = props;
  const safeAdventureState = adventureState && typeof adventureState === 'object' ? adventureState : {};
  const tr = (key, fallback) => {
    try {
      const value = typeof t === 'function' ? t(key) : '';
      if (typeof value === 'string' && value.trim() && value !== key) return value;
    } catch (_) {}
    return fallback;
  };
  return (
<CastLobby
                        characters={Array.isArray(safeAdventureState.characters) ? safeAdventureState.characters : []}
                        t={t}
                        onAddCharacter={(newChar) => {
                            setAdventureState(prev => ({
                                ...prev,
                                characters: [...(Array.isArray(prev.characters) ? prev.characters : []), newChar]
                            }));
                        }}
                        onRemoveCharacter={(idx) => {
                            setAdventureState(prev => {
                                const chars = Array.isArray(prev.characters) ? prev.characters : [];
                                if (idx < 0 || idx >= chars.length) return prev;
                                return { ...prev, characters: chars.filter((_, i) => i !== idx) };
                            });
                        }}
                        onUpdateCharacter={(idx, updates) => {
                            const safeUpdates = {};
                            if (updates && typeof updates === 'object') {
                                Object.keys(updates).forEach((k) => {
                                    if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') safeUpdates[k] = updates[k];
                                });
                            }
                            setAdventureState(prev => {
                                const chars = Array.isArray(prev.characters) ? [...prev.characters] : [];
                                if (idx < 0 || idx >= chars.length) return prev;
                                chars[idx] = { ...chars[idx], ...safeUpdates };
                                return { ...prev, characters: chars };
                            });
                        }}
                        onGeneratePortrait={async (idx) => {
                            const targetChar = safeAdventureState.characters?.[idx];
                            if (!targetChar) return;
                            if (!_coldPathAiUsable('images', callImagen)) {
                                if (typeof props.addToast === 'function') props.addToast(tr('errors.ai_unavailable', 'AI image generation is currently unavailable.'), 'warning');
                                return;
                            }
                            const targetId = targetChar.id;
                            const genToken = `pgen_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
                            const resolveIdx = (list) => {
                                const arr = Array.isArray(list) ? list : [];
                                if (targetId) {
                                    const found = arr.findIndex(c => c?.id === targetId);
                                    if (found >= 0) return found;
                                }
                                return (idx >= 0 && idx < arr.length && arr[idx]?.name === targetChar.name) ? idx : -1;
                            };
                            setAdventureState(prev => {
                                const chars = Array.isArray(prev.characters) ? [...prev.characters] : [];
                                const pos = resolveIdx(chars);
                                if (pos < 0) return prev;
                                chars[pos] = { ...chars[pos], isGenerating: true, portraitGenToken: genToken };
                                return { ...prev, characters: chars };
                            });
                            try {
                                const portraitStyleMap = Object.assign(Object.create(null), {
                                'auto': 'Digital painting style',
                                'storybook': 'Soft watercolor storybook style',
                                'pixel': '16-bit pixel art retro game style',
                                'cinematic': 'Cinematic digital painting, dramatic lighting',
                                'anime': 'Anime-style illustration, clean linework',
                                'crayon': "Children's crayon hand-drawn style",
                            });
                                const portraitStyle = adventureArtStyle === 'custom' && adventureCustomArtStyle
                                    ? _cleanColdPromptText(adventureCustomArtStyle, 160)
                                    : (adventureArtStyle === 'universal'
                                        ? (_cleanColdPromptText(universalImageStyle, 160) || 'Digital painting style')
                                        : ((typeof adventureArtStyle === 'string' && Object.prototype.hasOwnProperty.call(portraitStyleMap, adventureArtStyle)) ? portraitStyleMap[adventureArtStyle] : 'Digital painting style'));
                                const safeName = _cleanColdPromptText(targetChar.name, 80);
                                const safeRole = _cleanColdPromptText(targetChar.role, 80);
                                const safeAppearance = _cleanColdPromptText(targetChar.appearance, 240) || 'fantasy character';
                                const prompt = `Character portrait: ${safeName}, ${safeRole}. ${safeAppearance}. Bust portrait, centered face, soft lighting, detailed, no text, no labels. ${portraitStyle}.`;
                                const url = await callImagen(prompt, 400, 0.85);
                                setAdventureState(prev => {
                                    const chars = Array.isArray(prev.characters) ? [...prev.characters] : [];
                                    const pos = resolveIdx(chars);
                                    if (pos < 0 || chars[pos].portraitGenToken !== genToken) return prev;
                                    chars[pos] = {
                                        ...chars[pos],
                                        portrait: url || chars[pos].portrait,
                                        isGenerating: false,
                                        isUserUploaded: url ? false : chars[pos].isUserUploaded,
                                        portraitGenToken: null,
                                    };
                                    return { ...prev, characters: chars };
                                });
                            } catch (e) {
                                warnLog("Portrait gen failed:", e);
                                if (typeof props.addToast === 'function') props.addToast(tr('adventure.portrait_failed', 'Could not generate portrait.'), 'error');
                                setAdventureState(prev => {
                                    const chars = Array.isArray(prev.characters) ? [...prev.characters] : [];
                                    const pos = resolveIdx(chars);
                                    if (pos < 0 || chars[pos].portraitGenToken !== genToken) return prev;
                                    chars[pos] = { ...chars[pos], isGenerating: false, portraitGenToken: null };
                                    return { ...prev, characters: chars };
                                });
                            }
                        }}
                        onRefinePortrait={async (idx, editText) => {
                            const targetChar = safeAdventureState.characters?.[idx];
                            const cleanEdit = _cleanColdPromptText(editText, 240);
                            if (!targetChar || !targetChar.portrait || !cleanEdit) return;
                            if (!_coldPathAiUsable('imageEdit', callGeminiImageEdit)) {
                                if (typeof props.addToast === 'function') props.addToast(tr('errors.ai_unavailable', 'AI image editing is currently unavailable.'), 'warning');
                                return;
                            }
                            const targetId = targetChar.id;
                            const genToken = `pref_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
                            const resolveIdx = (list) => {
                                const arr = Array.isArray(list) ? list : [];
                                if (targetId) {
                                    const found = arr.findIndex(c => c?.id === targetId);
                                    if (found >= 0) return found;
                                }
                                return (idx >= 0 && idx < arr.length && arr[idx]?.name === targetChar.name) ? idx : -1;
                            };
                            setAdventureState(prev => {
                                const chars = Array.isArray(prev.characters) ? [...prev.characters] : [];
                                const pos = resolveIdx(chars);
                                if (pos < 0) return prev;
                                chars[pos] = { ...chars[pos], isGenerating: true, portraitGenToken: genToken };
                                return { ...prev, characters: chars };
                            });
                            try {
                                const rawBase64 = String(targetChar.portrait).split(',')[1];
                                const refined = rawBase64
                                    ? await callGeminiImageEdit(`Modify this character portrait: ${cleanEdit}. Keep the character recognizable. No text.`, rawBase64, 400, 0.85)
                                    : null;
                                setAdventureState(prev => {
                                    const chars = Array.isArray(prev.characters) ? [...prev.characters] : [];
                                    const pos = resolveIdx(chars);
                                    if (pos < 0 || chars[pos].portraitGenToken !== genToken) return prev;
                                    const nextAppearance = refined
                                        ? ((chars[pos].appearance || '') ? `${chars[pos].appearance}, ${cleanEdit}` : cleanEdit)
                                        : chars[pos].appearance;
                                    chars[pos] = { ...chars[pos], portrait: refined || chars[pos].portrait, appearance: nextAppearance, isGenerating: false, portraitGenToken: null };
                                    return { ...prev, characters: chars };
                                });
                            } catch (e) {
                                warnLog("Portrait refine failed:", e);
                                if (typeof props.addToast === 'function') props.addToast(tr('adventure.portrait_refine_failed', 'Could not refine portrait.'), 'error');
                                setAdventureState(prev => {
                                    const chars = Array.isArray(prev.characters) ? [...prev.characters] : [];
                                    const pos = resolveIdx(chars);
                                    if (pos < 0 || chars[pos].portraitGenToken !== genToken) return prev;
                                    chars[pos] = { ...chars[pos], isGenerating: false, portraitGenToken: null };
                                    return { ...prev, characters: chars };
                                });
                            }
                        }}
                        onUploadPortrait={(idx, dataUrl) => {
                            if (!_safeColdImageUrl(dataUrl)) return;
                            setAdventureState(prev => {
                                const chars = Array.isArray(prev.characters) ? [...prev.characters] : [];
                                if (idx < 0 || idx >= chars.length) return prev;
                                chars[idx] = { ...chars[idx], portrait: dataUrl, isUserUploaded: true, uploadConsent: true, isGenerating: false, portraitGenToken: null };
                                return { ...prev, characters: chars };
                            });
                        }}
                        onConfirm={() => {
                            const sceneText = safeAdventureState.currentScene?.text;
                            if (!sceneText) {
                                warnLog("CastLobby onConfirm: currentScene.text is null, skipping image generation");
                                setAdventureState(prev => ({ ...prev, isReviewingCharacters: false }));
                                return;
                            }
                            if (!_coldPathAiUsable('images', generateAdventureImage)) {
                                setAdventureState(prev => ({ ...prev, isReviewingCharacters: false, isImageLoading: false }));
                                return;
                            }
                            setAdventureState(prev => ({ ...prev, isReviewingCharacters: false, isImageLoading: true }));
                            generateAdventureImage(sceneText, 1);
                        }}
                    />
  );
}

// Extracted from AlloFlowANTI.txt (stem-artwork-handoff).
function StemArtworkHandoffView(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  const { _alloReadVisualSupportCollection, saveStemArtworkAsVisualSupport, setStemArtworkDestination, setStemArtworkHandoff, setStemArtworkLabel, stemArtworkDestination, stemArtworkHandoff, stemArtworkLabel } = props;
  const t = typeof props.t === 'function' ? props.t : (k) => k;
  const stemArtworkHandoffRef = React.useRef(null);
  const backdropDownRef = React.useRef(null);
  _useColdPathDialogLock(stemArtworkHandoffRef, () => setStemArtworkHandoff(null));
        const rawBoards = typeof _alloReadVisualSupportCollection === 'function' ? _alloReadVisualSupportCollection('alloSymbolBoards') : [];
        const rawSchedules = typeof _alloReadVisualSupportCollection === 'function' ? _alloReadVisualSupportCollection('alloSchedules') : [];
        const boards = Array.isArray(rawBoards) ? rawBoards : [];
        const schedules = Array.isArray(rawSchedules) ? rawSchedules : [];
        const safeHandoff = stemArtworkHandoff && typeof stemArtworkHandoff === 'object' ? stemArtworkHandoff : {};
        const safeImgSrc = _safeColdImageUrl(safeHandoff.src);
        const safeLabel = String(stemArtworkLabel || '');
        return (
          <div
            role="presentation"
            className="no-print print:hidden fixed inset-0 z-[9200] bg-black/70 flex items-center justify-center p-4"
            onMouseDown={(event) => { backdropDownRef.current = event.target === event.currentTarget; }}
            onClick={(event) => {
              const allowClose = backdropDownRef.current !== false;
              backdropDownRef.current = null;
              if (event.target === event.currentTarget && allowClose) setStemArtworkHandoff(null);
            }}
          >
            <div ref={stemArtworkHandoffRef} data-cold-path-screen="true" data-help-key="stem_artwork_handoff_modal" tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="stem-artwork-handoff-title" aria-describedby="stem-artwork-handoff-desc" className="allo-docsuite bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5" onClick={event => event.stopPropagation()}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id="stem-artwork-handoff-title" className="text-xl font-black text-slate-900">{_alloS2T("cold_path.ui.save_as_a_visual_support", "Save as a Visual Support")}</h2>
                  <p id="stem-artwork-handoff-desc" className="text-sm text-slate-700 mt-1">{_alloS2T("cold_path.ui.give_this_art_studio_image_a", "Give this Art Studio image a short label so it can be shown and spoken from a board or schedule.")}</p>
                </div>
                <button type="button" onClick={() => setStemArtworkHandoff(null)} className="min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1" aria-label={t('common.close') || 'Close'}><span aria-hidden="true">×</span></button>
              </div>
              <div className="mt-4 grid gap-5 sm:grid-cols-[180px_1fr] items-start">
                <div className="rounded-xl border border-slate-300 bg-slate-100 p-2">
                  {safeImgSrc && <img src={safeImgSrc} alt={safeHandoff.altText || safeHandoff.title || _alloS2T("cold_path.ui.art_studio_artwork_preview", "Art Studio artwork preview")} className="w-full aspect-square object-contain rounded-lg bg-white" />}
                  <p className="text-xs text-slate-700 mt-2">{_alloS2T("cold_path.ui.created_in_art_studio", "Created in Art Studio")}{safeHandoff.sourceTab ? ' · ' + safeHandoff.sourceTab : ''}</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="stem-artwork-label" className="block text-sm font-bold text-slate-800">{_alloS2T("cold_path.ui.short_label", "Short label")}</label>
                      <span data-stem-artwork-label-count="true" className="text-xs font-semibold tabular-nums text-slate-600">{safeLabel.length} / 80</span>
                    </div>
                    <input id="stem-artwork-label" data-help-key="stem_artwork_handoff_label" type="text" value={safeLabel} maxLength={80} onChange={event => setStemArtworkLabel(event.target.value)} onKeyDown={(event) => { if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return; if (event.key === 'Enter' && safeLabel.trim()) { event.preventDefault(); saveStemArtworkAsVisualSupport(); } }} className="mt-1 w-full min-h-11 rounded-lg border border-slate-400 px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1" placeholder={t('visuals.artwork_label_placeholder') || 'For example, My spiral pattern'} data-autofocus="true" />
                    <p className="text-xs text-slate-600 mt-1">{_alloS2T("cold_path.ui.this_is_the_label_students_will", "This is the label students will see and hear.")}</p>
                  </div>
                  <div>
                    <label htmlFor="stem-artwork-destination" className="block text-sm font-bold text-slate-800">{_alloS2T("cold_path.ui.save_to", "Save to")}</label>
                    <select id="stem-artwork-destination" data-help-key="stem_artwork_handoff_destination" value={stemArtworkDestination} onChange={event => setStemArtworkDestination(event.target.value)} className="mt-1 w-full min-h-11 rounded-lg border border-slate-400 px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1">
                      <option value="board:new">{_alloS2T("cold_path.ui.new_visual_board_art_studio_supports", "New visual board — Art Studio supports")}</option>
                      {boards.map((board, index) => <option key={'board-' + (board.id || index)} value={'board:' + (board.id || '')}>{_alloS2T("cold_path.ui.board", "Board:")} {board.title || _alloS2T("cold_path.ui.untitled_board", "Untitled Board")}</option>)}
                      <option value="schedule:new">{_alloS2T("cold_path.ui.new_visual_schedule_art_studio_supports", "New visual schedule — Art Studio supports")}</option>
                      {schedules.map((schedule, index) => <option key={'schedule-' + (schedule.id || index)} value={'schedule:' + (schedule.id || '')}>{_alloS2T("cold_path.ui.schedule", "Schedule:")} {schedule.title || _alloS2T("cold_path.ui.untitled_schedule", "Untitled Schedule")}</option>)}
                    </select>
                  </div>
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-950 leading-relaxed">{_alloS2T("cold_path.ui.this_saves_a_static_image_tile", "This saves a static image tile. The original interactive Art Studio tool remains available in the STEAM Lab.")}</div>
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setStemArtworkHandoff(null)} className="min-h-11 px-4 rounded-lg border border-slate-400 text-sm font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1">{_alloS2T("cold_path.ui.cancel", "Cancel")}</button>
                    <button type="button" data-help-key="stem_artwork_handoff_save" onClick={saveStemArtworkAsVisualSupport} disabled={!safeLabel.trim()} className="min-h-11 px-4 rounded-lg bg-indigo-700 text-white text-sm font-bold hover:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1">{_alloS2T("cold_path.ui.save_visual_support", "Save visual support")}</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
}

// Keep network checks opt-in. This component receives status codes only,
// never a saved mailbox URL, admin token, lesson, roster or student response.
function ClassroomReadiness({ checkMailbox, mailboxKind, route }) {
  const tx = _alloS2T;
  const [report, setReport] = React.useState(null);
  const [trial, setTrial] = React.useState(null);
  const active = React.useRef(null);
  const generation = React.useRef(0);
  const stopTrial = () => {
    const current = active.current;
    active.current = null;
    if (!current) return;
    clearTimeout(current.timer);
    current.hub?.endSession();
  };
  React.useEffect(() => () => { generation.current++; stopTrial(); }, []);
  const load = async () => window.AlloModules?.LiveShareView ||
    window.__alloEnsureLazyModule('LiveShareView', '__alloLazyLiveShareView', 'LiveShareView');
  const run = async () => {
    const id = ++generation.current;
    stopTrial();
    setTrial(null);
    setReport({ busy: true });
    const direct = async () => {
      const api = await load();
      if (generation.current !== id) return {};
      const relay = api.getStoredLiveShareMatchmakerUrl();
      const [probe, health] = await Promise.allSettled([
        api.runLiveShareSelfTest(),
        relay ? api.checkLiveShareRelay(relay) : null
      ]);
      return {
        channel: probe.value?.dataChannelOk === true,
        relay: health.value?.status === 'ok',
        limited: probe.value?.verdict === 'lan_only'
      };
    };
    const [rtc, mb] = await Promise.allSettled([direct(), mailboxKind ? Promise.resolve().then(checkMailbox) : 'none']);
    if (generation.current === id) setReport({ ...rtc.value, mailbox: mb.value || 'failed' });
  };
  const startTrial = async () => {
    if (active.current) return;
    const token = {};
    active.current = token;
    setTrial({ state: 'starting' });
    const finish = state => {
      if (active.current !== token) return;
      stopTrial();
      setTrial({ state });
    };
    token.timer = setTimeout(() => finish('timeout'), 120000);
    try {
      const api = await load();
      if (active.current !== token) return;
      const relay = api.sanitizeLiveShareMatchmakerUrl(api.getStoredLiveShareMatchmakerUrl());
      if (!relay) return finish('failed');
      token.hub = api.createLiveShareTeacherHub({
        registerGlobalAdapter: false, persistSession: false, matchmakerUrl: relay,
        onStateChange(snap) {
          if (active.current !== token) return;
          if (snap.status === 'error' || snap.status === 'ended') return finish('failed');
          const peer = snap.peers?.find(p => p.verified && p.state === 'open');
          if (peer) return finish(peer.transport === 'relayed' ? 'relayed' : 'joined');
          if (snap.status !== 'live' || token.invited) return;
          token.invited = true;
          const link = token.hub.buildJoinUrl();
          if (!link) return finish('failed');
          setTrial({ state: 'waiting', link });
          Promise.resolve().then(() => window.__alloMakeQrSvg(link, tx('session.readiness.test_qr', 'Classroom connection test'))).then(svg => {
            if (active.current === token && svg) setTrial(prev => ({ ...prev, qr: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) }));
          }).catch(() => {}); // The private link also works without a QR renderer.
        }
      });
      await token.hub.start();
    } catch (_) { finish('failed'); }
  };
  const copy = async () => {
    const token = active.current;
    let copied = false;
    try { copied = await window.alloCopyText(trial.link); } catch (_) {}
    if (active.current === token && token) setTrial(prev => ({ ...prev, copied: Boolean(copied) }));
  };
  const mailbox = {
    none: tx('session.readiness.none', 'No mailbox saved. Choose Class Mailbox below to set one up.'),
    lite: tx('session.readiness.lite', 'Lite reached and teacher key accepted.'),
    full: tx('session.readiness.full', 'Full mailbox reached. Sign-in and Drive access were not tested.'),
    update: tx('session.readiness.update', 'Update the saved Lite deployment before teaching.'),
    crypto: tx('session.readiness.crypto', 'Lite needs Web Crypto. Open AlloFlow on a secure page.'),
    auth: tx('session.readiness.auth', 'Reconnect with the correct teacher key.'),
    failed: tx('session.readiness.failed', 'Could not confirm the saved mailbox. Check access with IT.')
  };
  const outcome = {
    joined: tx('session.readiness.joined', 'A device joined successfully. Test room closed. Start Live Class Share below and send a new invitation.'),
    relayed: tx('session.readiness.relayed', 'A device joined through a relay. Test room closed. Start Live Class Share below and send a new invitation.'),
    timeout: tx('session.readiness.timeout', 'No verified join in two minutes. The test closed. Check the student network or try Class Mailbox.'),
    failed: tx('session.readiness.room_failed', 'The test room could not stay open. Check the relay in Live Class Share or try Class Mailbox.'),
    starting: tx('session.readiness.starting', 'Opening a temporary test room…'),
    waiting: tx('session.readiness.waiting', 'Join from one student device on student Wi-Fi using a codename. This test closes after a verified join or two minutes.')
  };
  const button = 'min-h-11 rounded-lg px-3 text-xs font-bold bg-indigo-700 text-white focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2';
  const ready = report?.channel && report?.relay;
  const testing = trial?.state === 'waiting' || trial?.state === 'starting';
  const standardHint = {
    firebase: tx('session.readiness.firebase', 'Firebase configured. Access rules and student sign-in still need a class test.'),
    canvas: tx('session.readiness.canvas', 'Use the class code inside Canvas. Access was not tested.'),
    lan: tx('session.readiness.lan', 'LAN configured. Run the Desktop classroom check for student access.'),
    preview: tx('session.readiness.preview', 'Preview only. Other devices cannot join.')
  }[route] || tx('session.readiness.standard', 'See Standard live session below for setup.');
  return <section data-classroom-readiness className="mb-3 rounded-xl border border-slate-300 p-3 text-xs leading-relaxed text-slate-800">
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={button} data-classroom-check data-help-key="session_start_readiness_check" onClick={run} disabled={report?.busy || testing}>
        {report?.busy ? tx('session.readiness.checking', 'Checking…') : report ? tx('session.readiness.again', 'Check again') : tx('session.readiness.test', 'Test my classroom')}
      </button>
      <span className="flex-1 min-w-[150px]">{tx('session.readiness.scope', 'Check this browser, the connection relay and any saved mailbox. No lesson is sent.')}</span>
    </div>
    <div role="status" aria-live="polite" aria-atomic="true">
      {report?.busy && <p>{tx('session.readiness.checking', 'Checking…')}</p>}
      {report && !report.busy && <div className="mt-2 space-y-1">
        <p><b>{tx('session.readiness.mailbox', 'Class Mailbox')}</b> · {mailbox[report.mailbox]}</p>
        <p><b>{tx('session.readiness.direct', 'Live Class Share')}</b> · {ready
          ? report.limited ? tx('session.readiness.limited', 'Browser and relay responded. Network paths look limited. Test another device.') : tx('session.readiness.first', 'Browser and relay responded. Confirm student access with a second device.')
          : !report.channel ? tx('session.readiness.browser', 'Could not confirm browser support for direct sharing.') : tx('session.readiness.relay', 'Browser passed. Check the handshake relay in Live Class Share.')}</p>
        <p><b>{tx('session.readiness.standard_label', 'Standard')}</b> · {standardHint}</p>
        {!ready && <p className="font-bold">{report.mailbox === 'lite' || report.mailbox === 'full'
          ? tx('session.readiness.try_mailbox', 'Try your saved Class Mailbox below.')
          : tx('session.readiness.backup', 'Try a configured Standard session or use a lesson file under Other ways.')}</p>}
      </div>}
      {trial && <p className="mt-2 font-bold">{outcome[trial.state]}</p>}
    </div>
    {trial?.link && <div className="my-2 flex flex-wrap items-center gap-3">
      {trial.qr && <img src={trial.qr} className="w-52 max-w-full rounded-lg bg-white p-2" alt={tx('session.readiness.qr', 'Private test invitation QR')} />}
      <button type="button" className={button} onClick={copy}>{trial.copied ? tx('session.readiness.copied', 'Link copied') : tx('session.readiness.copy', 'Copy test link')}</button>
      {trial.copied === false && <input dir="ltr" aria-label={tx('session.readiness.link', 'Private test link')} readOnly value={trial.link} onFocus={e => e.target.select()} className="w-full p-2 border rounded" />}
    </div>}
    {testing ? <button type="button" className={button} onClick={() => { stopTrial(); setTrial(null); }}>{tx('session.readiness.stop', 'Close test room')}</button>
      : ready && <button type="button" className="mt-1 min-h-11 font-bold underline text-indigo-800" data-classroom-trial data-help-key="session_start_readiness_trial" onClick={startTrial}>{tx('session.readiness.trial', 'Test with a student device · open empty room')}</button>}
  </section>;
}

// Extracted from AlloFlowANTI.txt (session-start-options).
function SessionStartOptionsView(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  const { X, onOpenLiveShare, onOpenShareLater, setMbPanelOpen, setShowLiveLessonPrep, setShowSessionStartOptions, startClassSession, t } = props;
  const isCanvasEnv = typeof window !== 'undefined' && window._isCanvasEnv === true;
  // Use the host's effective route. A saved Desktop preference is not proof
  // that a LAN bridge or a Firebase project exists.
  const tx = _alloS2T;
  let route = props.standardRoute || (isCanvasEnv ? 'canvas' : 'unknown');
  if (props.desktopSession && typeof window !== 'undefined') {
    try {
      const config = JSON.parse(window.sessionStorage.getItem('alloflow_live_session_config')
        || window.localStorage.getItem('alloflow_live_session_config') || 'null');
      if (config?.mode === 'local-preview') route = 'preview';
      if (config?.mode === 'district-server') route = 'future';
      if (config?.mode === 'schoolbox-lan' && route !== 'lan') route = 'lanSetup';
    } catch (_) { /* Storage may be restricted. Keep the host's route. */ }
  }
  const sharedCanvas = route === 'canvas' && props.canvasProvisionedStorage === true;
  const standard = {
    canvas: [tx('session.badge_canvas_full_live', 'Canvas · Full Live'), tx('session.guide.canvas', 'Students open AlloFlow in Gemini Canvas using the 5-letter class code. For phones outside Canvas, use Live Class Share or Class Mailbox.')],
    firebase: [tx('session.guide.firebase_name', 'Firebase'), tx('session.guide.firebase', 'Use your configured Firebase project for shared lessons, groups and checkpoints. Students need internet access and the same project. Share the class code or a join link when available.')],
    lan: [tx('session.guide.lan_name', 'Desktop LAN'), tx('session.guide.lan', 'For devices that can reach this computer on the school network. Start LAN Share in Desktop, then share its join link or QR and PIN. Keep the host running.')],
    lanSetup: [tx('session.guide.lan_setup', 'LAN setup needed'), tx('session.guide.lan_missing', 'Start LAN Share in the Desktop Command Center, then reopen AlloFlow. Students must be able to reach the teacher computer.'), true],
    preview: [tx('session.guide.preview_name', 'Local Preview'), tx('session.guide.preview', 'Rehearse on this computer only. Students cannot join. For a class, change the live session mode in Desktop or choose a connection above.')],
    future: [tx('session.guide.district', 'District Server'), tx('session.guide.future', 'This Desktop option is planned and cannot host a class yet. Choose Desktop LAN or an approved Firebase project.'), true],
    unavailable: [tx('session.guide.unavailable', 'Setup needed'), tx('session.guide.no_server', 'No usable Firebase project or Desktop LAN connection was found. Use a connection above or ask IT to configure a school project.'), true],
    unknown: [tx('session.guide.standard_name', 'Firebase or LAN'), tx('session.guide.standard', 'Use your school’s configured backend or the Desktop app’s local network. Check with IT before starting a shared class.')]
  }[route];
  const mailboxLabel = props.mailboxKind === 'lite' ? tx('session.guide.saved_lite', 'Lite saved')
    : props.mailboxKind === 'full' ? tx('session.guide.saved_full', 'Full saved') : tx('session.guide.mailbox_setup', 'Google setup');
  const card = 'w-full min-h-11 text-start rounded-xl border-2 p-3 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2';
  const line = 'flex flex-wrap items-center justify-between gap-1 text-sm font-black';
  const tag = 'rounded-full px-2 py-0.5 text-xs font-bold text-white';
  const detail = 'block text-xs leading-relaxed mt-1';
  // The dialog owns its focus trap: it starts when this view mounts and ends when it leaves.
  const sessionStartOptionsRef = React.useRef(null);
  const backdropDownRef = React.useRef(null);
  _useColdPathDialogLock(sessionStartOptionsRef, props.onTrapEscape || (() => setShowSessionStartOptions(false)));
  return (
<div
  role="presentation"
  className="fixed inset-0 bg-black/70 z-[10050] flex items-center justify-center p-4 no-print"
  onMouseDown={(e) => { backdropDownRef.current = e.target === e.currentTarget; }}
  onClick={(e) => {
    const allowClose = backdropDownRef.current !== false;
    backdropDownRef.current = null;
    if (e.target === e.currentTarget && allowClose) setShowSessionStartOptions(false);
  }}
>
          <div ref={sessionStartOptionsRef} data-cold-path-screen="true" data-session-start-dialog="true" data-help-key="session_start_options_panel" tabIndex={-1} role="dialog" aria-modal="true" aria-label={_alloS2T('session.start_dialog_aria', 'Teach live')} aria-describedby="session-start-options-desc" className="allo-docsuite bg-white rounded-2xl shadow-2xl p-4 sm:p-6 max-w-xl w-full max-h-[90vh] overflow-y-auto relative" onClick={e => e.stopPropagation()} onKeyDown={event => {
            if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            const openDetails = (document.activeElement && typeof document.activeElement.closest === 'function' && document.activeElement.closest('details[open]'))
              || (event.target && typeof event.target.closest === 'function' && event.target.closest('details[open]'));
            if (openDetails && event.currentTarget.contains(openDetails)) {
              event.preventDefault();
              event.stopPropagation();
              if (event.nativeEvent && typeof event.nativeEvent.stopImmediatePropagation === 'function') event.nativeEvent.stopImmediatePropagation();
              openDetails.open = false;
              try { openDetails.querySelector(':scope > summary')?.focus(); } catch (_) {}
            }
          }}>
            <button type="button" onClick={() => setShowSessionStartOptions(false)} data-cold-close="3" className="absolute top-3 end-3 min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-700 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1" aria-label={_alloS2T('common.close', 'Close')}><X size={20} aria-hidden="true"/></button>
            <div className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-indigo-900 mb-1">
              {_alloS2T('session.how_to_share_badge', 'How do you want to share?')}
            </div>
            <h2 className="text-xl font-black text-slate-900 mb-1 pe-12">{_alloS2T('share_collect.start_live_session', 'Teach live')}</h2>
            <p id="session-start-options-desc" className="text-sm text-slate-700 mb-3">{tx('session.guide.intro', 'Choose how devices connect. A QR code and a link open the same invitation. Keep both private.')}</p>
            {typeof props.checkMailbox === 'function' && <ClassroomReadiness key={props.mailboxKind + route} checkMailbox={props.checkMailbox} mailboxKind={props.mailboxKind} route={route} />}
            <div className="space-y-3">
              <button type="button" data-session-start-card="true" data-session-start-mailbox="true" data-session-start-primary="mailbox" onClick={() => { setShowSessionStartOptions(false); setMbPanelOpen(true); }} className={card + ' border-emerald-400 bg-emerald-50 hover:border-emerald-600 hover:bg-emerald-100'}>
                <span className={line + ' text-emerald-950'}>
                  <span>{tx('mailbox.class_mailbox_qr_session', 'Class Mailbox QR session')} <span className="text-xs font-bold text-emerald-800">{tx('common.recommended', '(Recommended)')}</span></span>
                  <span className={tag + ' bg-emerald-700'}>{mailboxLabel}</span>
                </span>
                <span className={detail + ' text-emerald-950'}><b>{tx('session.guide.lite', 'Mailbox Lite')}</b> · {tx('session.guide.lite_use', 'Encrypted live content, polls and quizzes. No Drive storage.')}</span>
                <span className={detail + ' text-emerald-900'}>{tx('session.guide.mailbox', 'For Wi-Fi that blocks direct connections. Requires an approved Google Apps Script deployment. Students join by QR or link without a Google sign-in.')}</span>
                <span className="block text-xs leading-relaxed text-emerald-950 mt-1"><b>{tx('session.guide.full', 'Full Mailbox')}</b> · {tx('session.guide.full_use', 'Live sessions plus hosted homework and submissions in Google Drive.')}</span>
              </button>
              {typeof onOpenLiveShare === 'function' && (
                <button type="button" data-session-start-card="true" data-session-start-live-share data-help-key="session_start_live_share" onClick={() => { setShowSessionStartOptions(false); onOpenLiveShare(); }} className={card + ' border-teal-200 bg-teal-50 hover:border-teal-400 hover:bg-teal-100'}>
                  <span className={line + ' text-teal-950'}>
                    <span>{tx('live_share.simple_title', 'Share to students by QR')}</span>
                    <span className={tag + ' bg-teal-700'}>{tx('session.guide.direct_badge', 'Direct · P2P')}</span>
                  </span>
                  <span className={detail + ' text-teal-900'}>{tx('session.guide.direct', 'Try Live Class Share first for pages, timers and quick check-ins. No student accounts or mailbox setup. If the link opens but devices cannot connect, try Class Mailbox.')}</span>
                  <span data-session-start-p2p-limits="true" className={detail + ' text-teal-950'}>{tx('live_share.default_relay_note', 'Using the shared test relay (signal.alloflow.dev) — great for trying Live Class Share right away. For regular classroom use, districts can deploy their own 3-minute Cloudflare Worker relay below.')}</span>
                </button>
              )}

              <section aria-labelledby="session-standard-heading">
                <h3 id="session-standard-heading" data-session-start-section="true" data-session-start-standard-heading="true" className="mb-1 text-xs font-bold text-slate-700">
                  {route === 'canvas' ? tx('session.section_canvas_live', 'Live inside Gemini Canvas') : tx('session.section_school_server', 'School server or local network')}
                </h3>
                {sharedCanvas && (
                  <div id="session-canvas-sharing" className="mb-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-start text-sm leading-relaxed text-amber-950">
                    <p className="font-bold">{tx('session.guide.canvas_materials', "Use only public lesson materials here. Leave out names and student records.")}</p>
                    <p className="mt-1">{tx('session.guide.canvas_public', "Anyone with the public link to this multi-user Canvas app can view or change its shared data. Your district does not manage this Canvas database.")}</p>
                    <p className="mt-1">{tx('session.guide.canvas_options', "For student work, choose Offline Packets or a district-managed Apps Script Mailbox or Domain Portal.")}</p>
                    <a className="font-bold underline" href="https://support.google.com/gemini/answer/16419134" target="_blank" rel="noopener noreferrer">{tx('session.guide.canvas_help', "Google’s Canvas sharing guidance")}</a>
                  </div>
                )}
                <button type="button" aria-describedby={sharedCanvas ? 'session-canvas-sharing' : undefined} data-session-start-card="true" data-session-start-standard="true" data-session-route={route} data-help-key="session_start_standard_session" disabled={!!standard[2] || props.hasLesson === false}
                  onClick={() => { setShowSessionStartOptions(false); startClassSession(); }}
                  className={card + ' border-indigo-200 bg-indigo-50 enabled:hover:border-indigo-400 enabled:hover:bg-indigo-100 disabled:cursor-not-allowed'}>
                  <span className={line + ' text-indigo-950'}>
                    <span>{tx('mailbox.standard_live_session', 'Standard live session')}</span>
                    <span className={tag + ' bg-indigo-700'}>{standard[0]}</span>
                  </span>
                  <span className={detail + ' text-indigo-900'}>{standard[1]}</span>
                  {!standard[2] && props.hasLesson === false && <span className="block text-xs font-bold mt-1 text-indigo-950">{tx('session.guide.lesson_required', 'Create or open a lesson before starting this session.')}</span>}
                </button>
              </section>
              <details data-session-connection-guide="true" className="rounded-xl border border-slate-300 px-3 text-slate-800">
                <summary data-help-key="session_start_connection_guide" className="min-h-11 inline-flex items-center cursor-pointer py-2 text-sm font-bold rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{tx('session.guide.title', 'Compare connections and fix joining problems')}</summary>
                <dl className="space-y-3 pb-3 text-xs leading-relaxed">
                  {[
                    [tx('session.guide.test_title', 'QR or link opens, but no one joins'), tx('session.guide.test', 'In Live Class Share, run Test my connection and try one student device on student Wi-Fi. Switching from QR to link alone will not fix a blocked network. Start a mailbox session and share its new invitation.')],
                    [tx('session.guide.relays_title', 'Direct connection and district relays'), tx('session.guide.relays', 'The handshake relay introduces devices. A district TURN relay can carry encrypted traffic if direct connections fail. Ask IT for TURN settings. Changing the handshake URL alone does not provide TURN.')],
                    [tx('session.guide.google_title', 'Class Mailbox on school Wi-Fi'), tx('session.guide.google', 'The teacher sets up Apps Script once. If Google blocks deployment, contact IT. Allow a few seconds for updates. Lite keeps live state temporarily and needs the original browser to resume. Full saves submissions in Drive until removed.')],
                    [tx('session.guide.cloud_title', 'Firebase and Gemini Canvas'), tx('session.guide.cloud', 'Standard uses the configured service for shared class data. Firebase needs an approved project with access rules. Canvas uses its managed service and a class code inside Canvas. Neither requires setting up Class Mailbox.')],
                    [tx('session.guide.desktop_title', 'Desktop LAN, Local Preview and District Server'), tx('session.guide.desktop', 'In Desktop Command Center, choose LAN for a class on a reachable local network. A shared Wi-Fi name alone does not guarantee access. Local Preview is for rehearsing alone. District Server is a future option.')],
                    [tx('session.guide.offline_title', 'No live connection needed'), tx('session.guide.offline', 'For independent work, use a lesson file or print packet below. Students work at their own pace without a live roster or automatic return of work.')]
                  ].map(([title, body]) => <div key={title}><dt className="font-black">{title}</dt><dd>{body}</dd></div>)}
                </dl>
              </details>
              <details data-session-start-other-ways="true" className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <summary className="min-h-11 inline-flex items-center cursor-pointer select-none text-xs font-black text-slate-800 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 rounded">
                  {_alloS2T('session.other_ways_summary', 'Other ways to teach live or share')}
                </summary>
                <div className="mt-3 space-y-3">
                  <button type="button" data-session-start-card="true" data-help-key="session_start_prepare_live_run" onClick={() => { setShowSessionStartOptions(false); setShowLiveLessonPrep(true); }} className="w-full min-h-11 text-start rounded-xl border-2 border-cyan-200 bg-cyan-50 p-3 hover:border-cyan-400 hover:bg-cyan-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 focus-visible:ring-offset-1">
                    <span className="block text-sm font-black text-cyan-950">{_alloS2T('share_collect.prepare_live_run', 'Prepare live lesson')} <span className="text-xs uppercase tracking-wide text-cyan-800">{_alloS2T('share_collect.optional_badge', 'optional')}</span></span>
                    <span className="block text-xs text-cyan-900 mt-1">{_alloS2T('share_collect.prepare_live_run_detail', 'Attach private presenter cues and quick check, Word Cloud, open-response, feedback, Sketch Response, or live-quiz checkpoints to lesson steps. Runs in Class Mailbox and Standard sessions.')}</span>
                  </button>
                  {typeof onOpenShareLater === 'function' && (
                    <button type="button" data-session-start-card="true" data-session-start-share-later data-help-key="session_start_share_later" onClick={() => { setShowSessionStartOptions(false); onOpenShareLater(); }} className="w-full min-h-11 text-start rounded-xl border border-slate-300 bg-white p-3 hover:border-slate-400 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-600 focus-visible:ring-offset-1">
                      <span className="block text-sm font-black text-slate-900">{_alloS2T('live_share.later_title', 'Lesson file, printable, or QR')}</span>
                      <span className="block text-xs text-slate-600 mt-0.5">{_alloS2T('live_share.later_desc', 'Send a standalone file or print packet when students work later or at home.')}</span>
                    </button>
                  )}
                </div>
              </details>
            </div>
          </div>
        </div>
  );
}

// Extracted from AlloFlowANTI.txt (translate-modal).
function TranslateModalView(props) { if (props && typeof props.t === 'function') _alloS2PropT = props.t; 
  const { Languages, X, _alloHostHandlersOptional, currentUiLanguage, generatedContent, handleSetIsTranslateModalOpenToFalse, handleTranslateAction, headerTranslationMode, isProcessing, resolveTranslationPolicy, selectedLanguages, setHeaderTranslationMode, setTargetTranslationLang, setTranslateScope, t, targetTranslationLang, translationMode, translationTargetChoices, visibleTranslationRun } = props;
  // The dialog owns its focus trap: it starts when this view mounts and ends when it leaves.
  const translateModalRef = React.useRef(null);
  const backdropDownRef = React.useRef(null);
  const [, setPolicyTick] = React.useState(0);
  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const sync = () => setPolicyTick(v => v + 1);
    const events = ['alloflow:ai-config-changed', 'alloflow:student-ai-config-changed', 'alloflow:ai-key-lock-changed', 'storage'];
    events.forEach(ev => window.addEventListener(ev, sync));
    return () => { events.forEach(ev => window.removeEventListener(ev, sync)); };
  }, []);
  _useColdPathDialogLock(translateModalRef, props.onTrapEscape || handleSetIsTranslateModalOpenToFalse);
        const safeLangInput = String(targetTranslationLang || '');
        const primaryLanguage = safeLangInput.trim();
        const aiTextUsable = _coldPathAiUsable('text');
        const rawChoices = typeof translationTargetChoices === 'function' ? translationTargetChoices(primaryLanguage, currentUiLanguage, selectedLanguages) : [];
        const companionChoices = Array.isArray(rawChoices) ? rawChoices : [];
        const rawPolicy = typeof resolveTranslationPolicy === 'function' ? resolveTranslationPolicy(headerTranslationMode ?? translationMode, primaryLanguage, currentUiLanguage, companionChoices) : null;
        const companionPolicy = rawPolicy && typeof rawPolicy === 'object' ? rawPolicy : { mode: 'off', enabled: false, target: '' };
        const batchHandlers = typeof _alloHostHandlersOptional === 'function' ? _alloHostHandlersOptional() : null;
        const rawBatch = batchHandlers?.getTranslationBatchItems?.('pack');
        const batch = { items: Array.isArray(rawBatch?.items) ? rawBatch.items : [], kind: rawBatch?.kind || 'workspace' };
        const rawCurrentBatch = batchHandlers?.getTranslationBatchItems?.('single');
        const currentBatch = { items: Array.isArray(rawCurrentBatch?.items) ? rawCurrentBatch.items : [] };
        const scopeLabel = batch.kind === 'pack'
          ? (t('translate.action_pack', { count: batch.items.length }) || `Translate pack (${batch.items.length})`)
          : (t('translate.action_workspace', { count: batch.items.length }) || `Translate workspace (${batch.items.length})`);
        const run = visibleTranslationRun;
        const busy = isProcessing || !!run?.running;
        const results = Array.isArray(run?.entries) ? run.entries : [];
        const failures = results.filter(entry => entry.status === 'failed' || entry.status === 'unavailable');
        const retryCount = failures.filter(entry => entry.status === 'failed').length;
        const summary = run?.running
          ? _alloS2T('translate.running', 'Translating to {language}…', { language: run.targetLanguage })
          : _alloS2T('translate.result_summary', '{count} of {total} resources translated to {language}', {
                count: results.filter(entry => entry.status === 'done').length, total: results.length, language: run?.targetLanguage
            });
        return (
        <div
            role="presentation"
            className="no-print print:hidden fixed inset-0 z-[300] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in motion-reduce:animate-none fade-in duration-200"
            onMouseDown={(e) => { backdropDownRef.current = e.target === e.currentTarget; }}
            onClick={(e) => {
                const allowClose = backdropDownRef.current !== false;
                backdropDownRef.current = null;
                if (e.target === e.currentTarget && allowClose) handleSetIsTranslateModalOpenToFalse();
            }}
        >
            <div ref={translateModalRef} data-cold-path-screen="true" data-help-key="translate_modal" tabIndex={-1} className="allo-docsuite bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto relative border-4 border-indigo-100 transition-all motion-reduce:transition-none animate-in motion-reduce:animate-none zoom-in-95 duration-200" role="dialog" aria-modal="true" aria-labelledby="header-translate-dialog-title" aria-describedby="header-translate-scope" onClick={e => e.stopPropagation()}>
                <button type="button" onClick={handleSetIsTranslateModalOpenToFalse} data-cold-close="4" className="absolute top-4 end-4 min-w-11 min-h-11 inline-flex items-center justify-center p-2 rounded-full text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1" aria-label={t('common.close') || 'Close'}><X size={20} aria-hidden="true"/></button>
                <h2 id="header-translate-dialog-title" className="text-lg font-black text-slate-800 mb-4 pe-12 flex items-center gap-2">
                    <span className="inline-flex bg-indigo-100 p-2 rounded-full text-indigo-700" aria-hidden="true"><Languages size={20} aria-hidden="true"/></span>
                    {t('header.translate_button') || 'Translate'}
                </h2>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="header-translate-target-language" className="block text-xs font-bold text-slate-700 mb-1">{t('translate.target_label') || 'Target language'}</label>
                        <div className="flex items-stretch gap-2">
                            <input id="header-translate-target-language"
                                type="text"
                                data-help-key="translate_target_language"
                                value={safeLangInput}
                                disabled={busy}
                                onChange={(e) => setTargetTranslationLang(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                                    if (e.key === 'Escape' && safeLangInput && !busy) {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        if (e.nativeEvent && typeof e.nativeEvent.stopImmediatePropagation === 'function') e.nativeEvent.stopImmediatePropagation();
                                        setTargetTranslationLang('');
                                    }
                                }}
                                className="flex-1 min-w-0 min-h-11 text-sm border-2 border-indigo-600 rounded-xl p-2 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 focus-visible:outline-offset-1 transition-all motion-reduce:transition-none"
                                placeholder={t('translate.placeholder') || 'e.g. Spanish, Arabic, Vietnamese'}
                                data-autofocus="true"
                            />
                            {primaryLanguage.length > 0 && (
                                <button
                                    type="button"
                                    data-translate-clear-lang="true"
                                    data-help-key="translate_clear_language"
                                    disabled={busy}
                                    onClick={() => {
                                        setTargetTranslationLang('');
                                        try { translateModalRef.current?.querySelector('#header-translate-target-language')?.focus(); } catch (_) {}
                                    }}
                                    className="min-h-11 px-3 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                >
                                    {t('common.clear') || 'Clear'}
                                </button>
                            )}
                        </div>
                    </div>
                    <div>
                        <label htmlFor="header-translate-companion" className="block text-xs font-bold text-slate-700 mb-1">{t('translate.companion_label') || 'Companion language'}</label>
                        <select id="header-translate-companion" data-help-key="translate_companion_language" value={companionPolicy.mode} onChange={e => setHeaderTranslationMode(e.target.value)} disabled={busy} aria-describedby="header-translate-companion-hint" className="w-full min-h-11 text-sm border-2 border-indigo-600 rounded-xl p-2 focus:ring-4 focus:ring-indigo-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">
                            <option value="auto">{(t('universal.translations_auto') || 'Automatic ({language})').replace('{language}', currentUiLanguage || 'English')}</option>
                            <option value="off">{t('universal.translations_none') || 'None'}</option>
                            {companionChoices.map(language => <option key={language} value={language}>{language}</option>)}
                        </select>
                        <p id="header-translate-companion-hint" className="text-xs text-slate-700 mt-1" aria-live="polite">
                            {companionPolicy.enabled
                                ? (t('translate.companion_on') || 'Include a second version in {language}.').replace('{language}', String(companionPolicy.target || ''))
                                : (t('translate.companion_off') || 'No companion version will be attached.')}
                        </p>
                    </div>
                    <p id="header-translate-scope" className="text-xs text-slate-700">{t('translate.scope_hint') || 'Choose whether to translate only this item or the whole resource pack.'}</p>
                    {(batch.items.some(item => item.type === 'glossary') || generatedContent?.type === 'glossary') && <p className="text-xs text-slate-700">{t('translate.glossary_hint') || 'Glossary terms keep their aligned definitions.'}</p>}
                    {!aiTextUsable && <p role="status" className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2.5">{t('errors.ai_unavailable') || 'AI translation is currently unavailable.'}</p>}
                    {run && <section aria-labelledby="header-translate-results" className="rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-800">
                        <h3 id="header-translate-results" role="status" className="font-bold">{summary}</h3>
                        {!run.running && failures.length > 0 && <>
                            <p className="mt-2 text-xs font-semibold">{_alloS2T('translate.failed_resources', 'Resources that could not be translated')}</p>
                            <ul className="mt-1 list-disc space-y-1 ps-5 text-xs">
                                {failures.map((entry, index) => <li key={index}>{entry.title}{entry.status === 'unavailable' && (
                                    <span className="text-slate-600"> {'(' + _alloS2T('translate.source_unavailable', 'source unavailable') + ')'}</span>
                                )}</li>)}
                            </ul>
                            {retryCount > 0 && <button type="button" data-translate-retry-failed="true" data-help-key="translate_retry_failed" disabled={busy || !aiTextUsable}
                                onClick={() => handleTranslateAction(run.scope, { retryFailed: true })}
                                className="mt-2 min-h-11 rounded-lg border border-indigo-600 bg-white px-3 text-xs font-bold text-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50">
                                {_alloS2T('translate.retry_failed', 'Retry failed ({count})', { count: retryCount })}
                            </button>}
                        </>}
                    </section>}
                    <div className="flex gap-2">
                        <button
                            type="button"
                            data-help-key="translate_action_current"
                            aria-busy={busy ? 'true' : undefined}
                            onClick={() => { setTranslateScope('single'); handleTranslateAction('single', { translationMode: companionPolicy.mode }); }}
                            disabled={busy || !aiTextUsable || !currentBatch.items.length || !primaryLanguage}
                            className="min-h-11 flex-1 py-3 bg-white text-indigo-700 border-2 border-indigo-200 hover:border-indigo-400 font-bold rounded-xl transition-all motion-reduce:transition-none shadow-sm active:scale-95 motion-reduce:transform-none disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1"
                        >
                            {t('translate.action_current') || 'This item'}
                        </button>
                        <button
                            type="button"
                            data-help-key="translate_action_pack"
                            aria-busy={busy ? 'true' : undefined}
                            onClick={() => { setTranslateScope('pack'); handleTranslateAction('pack', { translationMode: companionPolicy.mode }); }}
                            disabled={busy || !aiTextUsable || !batch.items.length || !primaryLanguage}
                            className="min-h-11 flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all motion-reduce:transition-none shadow-md active:scale-95 motion-reduce:transform-none disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1"
                        >
                            {scopeLabel}
                        </button>
                    </div>
                </div>
            </div>
        </div>
        );
}
