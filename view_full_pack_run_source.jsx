// Auto-extracted cold-path view source. Edit this file, then rebuild its CDN module.

// Extracted from AlloFlowANTI.txt (full-pack-run).
function _ensureFullPackRunA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-full-pack-run-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-full-pack-run-a11y-css';
  style.textContent = [
    '[data-full-pack-run="true"] :where(button,a,summary,input,select,textarea,label){touch-action:manipulation}',
    '[data-full-pack-run="true"] :where(button,a,summary,input,select,textarea,[tabindex]):focus-visible{outline:2px solid #4f46e5;outline-offset:2px}',
    '@media (forced-colors:active){[data-full-pack-run="true"] :focus-visible{outline:2px solid Highlight!important;outline-offset:2px!important}[data-full-pack-run="true"]{border:1px solid CanvasText!important}}',
    '@media (prefers-reduced-motion:reduce){[data-full-pack-run="true"],[data-full-pack-run="true"] *{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}',
    '@media print{[data-full-pack-run="true"]{display:none!important}}',
    '@media screen {',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-full-pack-run="true"] { background-image: none !important; background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border: 2px solid var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-full-pack-run="true"] :where(div,section,article,aside,details,label,span,li)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-full-pack-run="true"] :where([class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-sky-50"],[class*="bg-emerald-50"],[class*="bg-amber-50"],[class*="bg-rose-50"]):not(button):not(input):not(textarea):not(select) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-full-pack-run="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-full-pack-run="true"] .bg-clip-text { background-image: none !important; -webkit-background-clip: border-box !important; background-clip: border-box !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-full-pack-run="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-full-pack-run="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-rose-700"],[class*="bg-amber-700"]), :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-full-pack-run="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-rose-700"],[class*="bg-amber-700"]) * { color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-full-pack-run="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-full-pack-run="true"] { background-image: none !important; background-color: #0f172a !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-full-pack-run="true"] :where(div,section,article,aside,details,label,span,li)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]) { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-full-pack-run="true"] :where([class*="bg-slate-50"],[class*="bg-slate-100"],[class*="bg-indigo-50"],[class*="bg-sky-50"],[class*="bg-emerald-50"],[class*="bg-amber-50"],[class*="bg-rose-50"]):not(button):not(input):not(textarea):not(select) { background-color: #0f172a !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-full-pack-run="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-full-pack-run="true"] .bg-clip-text { background-image: none !important; -webkit-background-clip: border-box !important; background-clip: border-box !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-full-pack-run="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"]) { background-color: #4338ca !important; background-image: none !important; border-color: #818cf8 !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-full-pack-run="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-rose-700"],[class*="bg-amber-700"]) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-full-pack-run="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-full-pack-run="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]) * { color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-full-pack-run="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-full-pack-run="true"] :focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-full-pack-run="true"] { background-image: none !important; background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-full-pack-run="true"] :where(div,section,article,aside,details,label,span,li)[class*="bg-"]:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-full-pack-run="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,summary,div) { color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-full-pack-run="true"] :where(h1,h2,h3,h4,summary) { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-full-pack-run="true"] .bg-clip-text { background-image: none !important; -webkit-background-clip: border-box !important; background-clip: border-box !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-full-pack-run="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-rose-700"],[class*="bg-amber-700"]) { background-color: #ffff00 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-full-pack-run="true"] :is([class*="bg-indigo-600"],[class*="bg-indigo-700"],[class*="bg-emerald-700"],[class*="bg-rose-700"],[class*="bg-amber-700"]) * { color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-full-pack-run="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-full-pack-run="true"] button:not([class*="bg-indigo-600"]):not([class*="bg-indigo-700"]):not([class*="bg-emerald-700"]):not([class*="bg-rose-700"]):not([class*="bg-amber-700"]) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-full-pack-run="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-full-pack-run="true"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(style);
}
_ensureFullPackRunA11yCss();
function FullPackRunView(props) {
  _ensureFullPackRunA11yCss();
  const { AlertTriangle, ArrowDown, ArrowRight, ArrowUp, ChevronDown, Clock, Copy, Cpu, Download, Eye, EyeOff, GUIDED_DELIVERY_GROUPS, ImageIcon, Plus, RefreshCw, Sparkles, StopCircle, Trash2, _alloDiagnosticReason, _alloGenerationHelpersDeps, aiCapability: _rawAiCapability, createGuidedHomeworkShare, currentUiLanguage, differentiationCustomGrades, differentiationRange, differentiationTypes, dokLevel, fullPackAddType, fullPackRun, fullPackTargetGroup, getDefaultTitle, gradeLevel, guidedActiveSteps, guidedMode, guidedStep, handleAddFullPackPlanResource, handleApproveFullPack, handleChangeFullPackPlanResourceType, handleCopyFullPackDiagnostics, handleDismissFullPackRun, handleDownloadFullPackDiagnostics, handleEditFullPackPlanResourceDirective, handleMoveFullPackPlanResource, handleOpenGenerationErrorLog, handlePlanFullPack, handleRemoveFullPackPlanResource, handleReadOriginal, handleRetryFailedFullPack, handleSetFullPackPlanAdaptedTextPolicy, handleStopFullPack, hasSourceOrAnalysis, history, imageAspectRatio, imageGenerationStyle, inputText, isAutoConfigEnabled, isIndependentMode, isParentMode, isProcessing, isTeacherMode, leveledTextLanguage, openExportPreview, openStudentQrPreview, qrShareModal, recentQrShares, resourceCount, rosterKey, selectToolFromCatalog, selectedLanguages, setFullPackAddType, setFullPackTargetGroup, setIsAutoConfigEnabled, setResourceCount, setShowAIBackendModal, setShowCompletedFullPackRows, setShowSessionStartOptions, showCompletedFullPackRows, studentInterests, t, targetStandards, textFormat, translationMode, universalImageStyle, useEmojis } = props;
  const aiCapability = (_rawAiCapability && typeof _rawAiCapability === 'object') ? _rawAiCapability : {};
  const _own = (obj, key) => (obj && key != null && Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined);
  const _finPos = (value) => { const n = Number(value); return Number.isFinite(n) && n > 0 ? n : 0; };
  const _safeStringify = (value) => { try { return JSON.stringify(value); } catch (_) { return ''; } };
  const studentAiBlocked = typeof window !== 'undefined' && (
    window.__alloStudentAiDisabled === true ||
    window.__alloQrStudentMode === true ||
    window.__alloAiSecretsLocked === true ||
    window._alloQrBlocked === true ||
    window.hideStudentAiFeatures === true ||
    window.AlloModules?.StudentPolicy?.hideStudentAiFeatures?.() === true ||
    window.AlloModules?.StudentPolicy?.isAiDisabled?.() === true
  );
  const isRunActive = ['running', 'retrying', 'planning'].includes(fullPackRun?.status);
  const activeActionLabel = fullPackRun?.status === 'planning'
    ? (t('fullpack.status_planning') || 'Planning')
    : fullPackRun?.status === 'retrying'
      ? (t('fullpack.status_retrying') || 'Retrying')
      : (t('fullpack.status_running') || 'Generating');
  const _packSizeLabels = { Auto: t('fullpack.option_auto'), '5': t('fullpack.option_short'), '8': t('fullpack.option_standard'), '12': t('fullpack.option_deep'), All: t('fullpack.option_all') };
  const packSizeLabel = isAutoConfigEnabled
    ? (_own(_packSizeLabels, resourceCount) || resourceCount)
    : (t('fullpack.current_settings') || 'Current settings');
  // Guided Mode has its own delivery chooser beside the pack generator.
  // Outside Guided Mode, expose the same routes once there is work to deliver.
  const deliveryGroups = Array.isArray(GUIDED_DELIVERY_GROUPS) ? GUIDED_DELIVERY_GROUPS : [];
  const hasDeliverableResources = Array.isArray(history) && history.some(item => item && item.id && item.type && !(item.data && item.data.submissionCopy));
  const hasTeachingResources = Array.isArray(history) && history.some(item => item?.id && item.type && item.type !== 'analysis' && !item.data?.submissionCopy);
  const foldGenerator = !!guidedMode && hasTeachingResources && (!fullPackRun || ['completed', 'landed'].includes(fullPackRun.status));
  const PackContainer = foldGenerator ? 'details' : 'div';
  const showDeliveryRoutes = !guidedMode && (['completed', 'landed', 'partial'].includes(fullPackRun?.status) || hasDeliverableResources);
  const latestStudentShare = (qrShareModal && qrShareModal.url) ? qrShareModal : ((Array.isArray(recentQrShares) && recentQrShares.find(item => item && item.url)) || null);
  const testLatestStudentLink = () => {
    // The host helper also records the Guided "learner view tested" evidence.
    if (typeof props.previewGuidedStudentAssignment === 'function') return props.previewGuidedStudentAssignment();
    if (latestStudentShare?.url && typeof openStudentQrPreview === 'function') return openStudentQrPreview(latestStudentShare.url, 'homework link as a student');
    return false;
  };
  const packContainerRef = React.useRef(null);
  const pendingRemoveFocusRef = React.useRef(null);
  const _countSections = fullPackRun ? (Object.values(fullPackRun.groups || {}).filter(Boolean).length ? Object.values(fullPackRun.groups || {}).filter(Boolean) : [fullPackRun]) : [];
  const fullPackItemCount = _countSections.reduce((n, sec) => n + (Array.isArray(sec?.preflight?.selected) ? sec.preflight.selected.length : 0) + Object.keys(sec?.resources || {}).length, 0);
  React.useEffect(() => {
    const req = pendingRemoveFocusRef.current;
    if (!req) return;
    pendingRemoveFocusRef.current = null;
    const root = packContainerRef.current;
    if (!root) return;
    const summaries = Array.from(root.querySelectorAll('details.group\\/plan > summary'));
    if (summaries.length > 0) {
      const target = summaries[Math.min(req.index, summaries.length - 1)];
      if (target && typeof target.focus === 'function') { try { target.focus(); } catch (_) {} return; }
    }
    try { root.querySelector('[data-testid="full-pack-add-options"] > summary, [data-testid="full-pack-primary-action"]')?.focus(); } catch (_) {}
  }, [fullPackItemCount]);
  const handlePackKeyDown = (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
    const activeEl = document.activeElement;
    try { if (activeEl && activeEl.tagName === 'SELECT' && typeof activeEl.matches === 'function' && activeEl.matches(':open')) return; } catch (_) {}
    const openDetails = (activeEl && typeof activeEl.closest === 'function' && activeEl.closest('details[open]'))
      || (event.target && typeof event.target.closest === 'function' && event.target.closest('details[open]'));
    if (openDetails && (openDetails === event.currentTarget || event.currentTarget.contains(openDetails))) {
      event.preventDefault();
      event.stopPropagation();
      openDetails.open = false;
      try { openDetails.querySelector(':scope > summary')?.focus(); } catch (_) {}
    }
  };
  return (
<PackContainer ref={packContainerRef} onKeyDown={handlePackKeyDown} data-full-pack-run="true" style={{display: (!guidedMode || guidedActiveSteps?.[guidedStep]?.id === 'package-deliver' || (guidedActiveSteps?.[guidedStep]?.id === '_final' && isRunActive)) ? undefined : 'none'}} id="tour-tool-fullpack" data-help-key="tool_fullpack" className="relative z-10 bg-gradient-to-r from-indigo-600 to-purple-600 p-1 rounded-3xl shadow-sm">
                {foldGenerator && <summary className="min-h-11 cursor-pointer rounded-xl px-3 py-2 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white">{t('fullpack.additional_resources') || 'Create more resources'}</summary>}
                {showDeliveryRoutes && (
                  <div role="region" aria-labelledby="guided-delivery-panel-title" data-testid="full-pack-delivery-routes" className="m-1 mb-2 rounded-2xl bg-white p-3 text-slate-800">
                    <div id="guided-delivery-panel-title" className="text-sm font-black text-indigo-900">{t('fullpack.delivery_title') || 'Preview, Package & Deliver'}</div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{t('fullpack.delivery_help') || 'Start with how students will use this: print or file, a student link/QR, or a live session.'}</p>
                    {isRunActive && <p role="status" data-testid="full-pack-delivery-locked" className="mt-2 text-xs font-semibold text-slate-700">{t('fullpack.delivery_wait_run') || 'Delivery opens when the Full Pack run finishes.'}</p>}
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button type="button" disabled={isRunActive} onClick={() => typeof openExportPreview === 'function' && openExportPreview('print')} className="min-h-11 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1">{t('fullpack.delivery_document_builder') || 'Open Document Builder'}</button>
                      {typeof openExportPreview === 'function' && (
                        <>
                          <button type="button" data-testid="full-pack-export-html" disabled={isRunActive} onClick={() => openExportPreview('html')} className="min-h-11 rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1">{t('fullpack.delivery_interactive_html') || 'Export Interactive HTML'}</button>
                          <button type="button" data-testid="full-pack-export-worksheet" disabled={isRunActive} onClick={() => openExportPreview('worksheet')} className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1">{t('fullpack.delivery_printable_worksheet') || 'Export Printable Worksheet'}</button>
                        </>
                      )}
                      <button type="button" disabled={isRunActive} onClick={createGuidedHomeworkShare} className="min-h-11 rounded-lg border border-indigo-300 bg-white px-3 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1">{t('fullpack.delivery_homework_qr') || 'Create Homework QR'}</button>
                      {/* W3 2026-08-16 (N8): the second door to a live CLASS session.
                          MODE_AUDIT_2026-08-03.md F1 excluded parents and independent
                          learners from starting one, and gated both header entries
                          (view_header_source.jsx:586 and :1481) accordingly. This
                          guided-mode delivery button had no gate, so family mode and
                          independent mode could still start a class session from the
                          Preview, Package & Deliver step. Same exclusion as the header. */}
                      {!isIndependentMode && !isParentMode && (
                      <button type="button" disabled={isRunActive} onClick={() => setShowSessionStartOptions(true)} className="min-h-11 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-1">{t('fullpack.delivery_teach_live') || 'Teach live'}</button>
                      )}
                      <button type="button" disabled={isRunActive || !latestStudentShare} onClick={testLatestStudentLink} className="min-h-11 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-1">{t('fullpack.delivery_test_link') || 'Test latest student link'}</button>
                    </div>
                    {deliveryGroups.length > 0 && (
                      <details data-testid="full-pack-all-formats" className="mt-2 rounded-xl border border-indigo-100 bg-indigo-50/40 px-2.5 py-1">
                        <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 text-xs font-bold text-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-lg">
                          <span>{t('fullpack.all_formats_summary') || 'See all export & delivery formats (PDF, Word, Slides, EPUB, Braille, QTI, H5P…)'}</span>
                          <ChevronDown size={14} aria-hidden="true" className="shrink-0" />
                        </summary>
                        <div role="list" aria-label={t('a11y.export_families') || 'Available export and delivery families'} className="mt-1.5 grid gap-2 pb-1">
                          {deliveryGroups.map(group => (
                            <div role="listitem" key={group?.id || group?.label} className="rounded-xl border border-indigo-100 bg-white/90 p-2">
                              <div className="text-xs font-black text-indigo-900">{group?.label}</div>
                              <div className="mt-0.5 text-xs leading-relaxed text-slate-600">{Array.isArray(group?.options) ? group.options.join(' · ') : ''}</div>
                            </div>
                          ))}
                        </div>
                        <p className="mt-1.5 pb-1 text-xs leading-relaxed text-slate-600">{t('fullpack.delivery_notes') || 'QTI requires a quiz. H5P appears for compatible quiz or study-card content and needs matching H5P libraries at the destination. Storybook and Persona exports live inside those resource views. Homework sharing method and expiry depend on deployment.'}</p>
                      </details>
                    )}
                  </div>
                )}
                <details data-testid="full-pack-options" className="group/options mb-1 rounded-2xl text-white">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 break-words"><span className="font-bold">{t('fullpack.pack_options') || 'Pack options'}</span><span className="ms-2">{packSizeLabel}</span>{isTeacherMode && !isParentMode && rosterKey?.groups && Object.keys(rosterKey.groups).length > 0 && fullPackTargetGroup !== 'none' && <span className="mt-0.5 block">{fullPackTargetGroup === 'all' ? (t('fullpack.group_all') || 'All Groups') : _own(rosterKey.groups, fullPackTargetGroup)?.name}</span>}</span>
                    <ChevronDown size={14} aria-hidden="true" className="shrink-0 transition-transform motion-reduce:transition-none group-open/options:rotate-180" />
                  </summary>
                  <div className="rounded-xl bg-white p-3 text-slate-800">
                  <p className="mb-2 text-xs leading-relaxed text-slate-600">{t('fullpack.options_help') || 'Let AI choose resources for your source, or turn this off to use your current settings.'}</p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <label data-help-key="fullpack_auto_config" className="inline-flex min-w-0 max-w-full flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                        <span className="inline-flex items-center gap-1"><Sparkles size={10} aria-hidden="true" className="text-yellow-700 fill-current"/> {t('fullpack.pack_size') || 'Pack size'}</span>
                        <select aria-label={t('fullpack.pack_size') || 'Pack size'}
                            data-help-key="fullpack_resource_count"
                            value={isAutoConfigEnabled ? resourceCount : '__current__'}
                            onChange={(e) => {
                                if (e.target.value === '__current__') {
                                    setIsAutoConfigEnabled(false);
                                } else {
                                    setIsAutoConfigEnabled(true);
                                    setResourceCount(e.target.value);
                                }
                            }}
                            className="min-h-11 max-w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold normal-case tracking-normal text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 cursor-pointer"
                            title={t('fullpack.limit_tooltip')}
                        >
                            <option value="__current__">{t('fullpack.current_settings') || 'Current settings'}</option>
                            <option value="Auto">{t('fullpack.option_auto')}</option>
                            <option value="5">{t('fullpack.option_short')}</option>
                            <option value="8">{t('fullpack.option_standard')}</option>
                            <option value="12">{t('fullpack.option_deep')}</option>
                            <option value="All">{t('fullpack.option_all')}</option>
                        </select>
                    </label>
                    {isTeacherMode && !isParentMode && rosterKey?.groups && Object.keys(rosterKey.groups).length > 0 && (
                        <select
                            value={fullPackTargetGroup}
                            onChange={(e) => setFullPackTargetGroup(e.target.value)}
                            aria-label={t('fullpack.group_tooltip') || 'Target group for generation'}
                            className="min-h-11 min-w-0 max-w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 cursor-pointer"
                            title={t('fullpack.group_tooltip') || 'Generate for a specific group or all groups'}
                        >
                            <option value="none">{t('fullpack.group_current') || 'Current Settings'}</option>
                            <option value="all">{t('fullpack.group_all') || '\u{1F3AF} All Groups'}</option>
                            {Object.entries(rosterKey.groups).map(([gid, g]) => (
                                <option key={gid} value={gid}>{g.name}</option>
                            ))}
                        </select>
                    )}
                </div>
                  </div>
                </details>
                {/* X6 (2026-08-17): keyless-shell doorway — same disable-with-doorway
                    contract as the sidebar generate buttons (AiSetupNotice). */}
                {!aiCapability.text && !studentAiBlocked && (
                  <button type="button" data-help-key="sidebar_ai_setup_notice"
                    onClick={() => { try { setShowAIBackendModal(true); } catch (_) {} }}
                    className="min-h-11 w-full flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-start text-xs font-semibold text-amber-900 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700">
                    <span aria-hidden="true">{'✨'}</span>
                    <span>{t('sidebar.needs_ai_setup') || 'Needs AI setup'}{' · '}{t('sidebar.needs_ai_setup_cta') || 'Tap to connect an AI, or use AlloFlow inside Gemini Canvas'}</span>
                  </button>
                )}
                <button
                    type="button"
                    aria-label={isRunActive ? activeActionLabel : fullPackRun?.status === 'ready' ? (t('fullpack.action_generate_pack_aria') || 'Generate full pack from the reviewed plan') : [t('fullpack.action_plan') || 'Plan full pack', t('fullpack.plan_first_help') || 'Start with a resource list you can review and edit before generation.'].join(' ')}
                    data-help-key="fullpack_generate"
                    data-testid="full-pack-primary-action"
                    onClick={() => { selectToolFromCatalog('package-deliver'); return fullPackRun?.status === 'ready' ? handleApproveFullPack() : handlePlanFullPack(); }}
                    disabled={!hasSourceOrAnalysis || isProcessing || isRunActive || !aiCapability.text || studentAiBlocked} aria-busy={isProcessing || isRunActive}
                    className={`group min-h-11 w-full p-3 bg-white rounded-2xl text-start flex justify-between items-center disabled:opacity-80 disabled:cursor-not-allowed transition-shadow motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${fullPackRun?.status === 'ready' ? 'ring-2 ring-indigo-300/80 shadow-md shadow-indigo-200/70' : ''}`}
                >
                    <div>
                        <span className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 to-purple-700 group-hover:from-indigo-600 group-hover:to-purple-600 flex items-center gap-2">
                            {isProcessing ? <RefreshCw aria-hidden="true" className="animate-spin motion-reduce:animate-none text-indigo-600" size={18} /> : <Sparkles size={18} aria-hidden="true" className="text-yellow-600 fill-yellow-600" />}
                            {isRunActive ? activeActionLabel : fullPackRun?.status === 'ready' ? (t('fullpack.action_generate_pack') || 'Generate full pack') : (t('fullpack.action_plan') || 'Plan full pack')}
                        </span>
                        {' '}
                        <span className="text-xs leading-relaxed text-slate-600 block mt-0.5">{isRunActive ? (t('fullpack.running_help') || 'Follow progress below. Keep this page open while resources are created.') : fullPackRun?.status === 'ready' ? (t('fullpack.generate_reviewed_help') || 'Create the resources listed below. You can edit them first.') : (t('fullpack.plan_first_help') || 'Start with a resource list you can review and edit before generation.')}</span>
                    </div>
                    <span
                        data-testid="full-pack-next-step-arrow"
                        aria-hidden="true"
                        className={`ms-2 shrink-0 rounded-full ${fullPackRun?.status === 'ready' ? 'bg-indigo-100 p-1' : ''}`}
                    >
                        <ArrowRight size={18} className={fullPackRun?.status === 'ready' ? 'text-indigo-800 drop-shadow-sm' : 'text-indigo-300 group-hover:text-indigo-600'} />
                    </span>
                </button>
                {['running', 'retrying', 'planning'].includes(fullPackRun?.status) && (
                    <button
                        type="button"
                        data-testid="full-pack-stop"
                        onClick={handleStopFullPack}
                        className="mt-2 min-h-11 w-full rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 flex items-center justify-center gap-2"
                        title={t('fullpack.stop_generation') || 'Stop generation'}
                    >
                        <StopCircle size={15} aria-hidden="true" />
                        {t('fullpack.stop_generation') || 'Stop generation'}
                    </button>
                )}
                {fullPackRun && (() => {
                    const statusLabels = { planning: t('fullpack.status_planning') || 'Planning', ready: t('fullpack.status_ready') || 'Ready for review', queued: t('fullpack.status_queued') || 'Queued', reuse: t('fullpack.status_reuse') || 'Reuse · no AI call', running: t('fullpack.status_running') || 'Generating', retrying: t('fullpack.status_retrying') || 'Retrying', landed: t('fullpack.status_complete') || 'Complete', completed: t('fullpack.status_complete') || 'Complete', partial: t('fullpack.status_partial') || 'Partially complete', failed: t('fullpack.status_failed') || 'Needs attention', interrupted: t('fullpack.status_interrupted') || 'Interrupted', stopped: t('fullpack.status_stopped') || 'Stopped' };
                    const statusStyles = {
                        planning: 'border-blue-200 bg-blue-50 text-blue-800',
                        ready: 'border-indigo-200 bg-indigo-50 text-indigo-800',
                        queued: 'border-slate-200 bg-slate-50 text-slate-600',
                        reuse: 'border-emerald-200 bg-emerald-50 text-emerald-800',
                        running: 'border-blue-200 bg-blue-50 text-blue-800',
                        retrying: 'border-violet-200 bg-violet-50 text-violet-800',
                        landed: 'border-emerald-200 bg-emerald-50 text-emerald-800',
                        completed: 'border-emerald-200 bg-emerald-50 text-emerald-800',
                        partial: 'border-amber-200 bg-amber-50 text-amber-900',
                        failed: 'border-rose-200 bg-rose-50 text-rose-800',
                        interrupted: 'border-amber-200 bg-amber-50 text-amber-900',
                        stopped: 'border-slate-300 bg-slate-100 text-slate-700',
                    };
                    const _generationHelpersModule = typeof window !== 'undefined' && window.AlloModules ? window.AlloModules.GenerationHelpers : null;
                    const fullPackEditableTypes = (() => {
                        const fallback = ['analysis', 'simplified', 'glossary', 'image', 'outline', 'sentence-frames', 'faq', 'timeline', 'persona', 'concept-sort', 'brainstorm', 'quiz', 'lesson-plan', 'adventure', 'dbq', 'note-taking', 'anchor-chart', 'memory-aid', 'applied-challenge', 'alignment-report', 'math', 'gemini-bridge'];
                        const supplied = _generationHelpersModule && typeof _generationHelpersModule.getFullPackEditableResourceTypes === 'function'
                            ? _generationHelpersModule.getFullPackEditableResourceTypes()
                            : fallback;
                        const cleaned = Array.isArray(supplied) ? supplied.map(type => String(type || '').trim()).filter(Boolean) : fallback;
                        const merged = cleaned.concat(['dbq', 'timeline', 'concept-sort', 'sentence-frames', 'outline', 'math'])
                            .filter(type => !['full-pack', 'package-deliver', 'source-input', 'directions', '_final'].includes(type));
                        return Array.from(new Set(merged.length ? merged : fallback));
                    })();
                    const buildRows = (run) => {
                        const resources = run && run.resources || {};
                        const actual = Object.values(resources);
                        const selected = run && run.preflight && Array.isArray(run.preflight.selected) ? run.preflight.selected : [];
                        const used = new Set();
                        const planned = selected.map((item, index) => {
                            const stableKey = item && item.uiId ? String(item.uiId) : '';
                            const match = (stableKey ? actual.find(resource => resource && String(resource.key || '') === stableKey) : null)
                                || actual.find(resource => resource && resource.type === item.type && Number(resource.index) === Number(item.index == null ? index : item.index));
                            if (match && match.key) used.add(match.key);
                            // Keep the reviewed matrix cells attached to the row. Runtime status may
                            // override display fields, but it must not erase the approved plan.
                            const reviewedVariants = Array.isArray(item && item.generationVariants) ? item.generationVariants.filter(Boolean) : [];
                            const reviewedStatus = reviewedVariants.length && reviewedVariants.every(variant => variant.action === 'reuse') ? 'reuse' : 'queued';
                            return Object.assign({}, item, { key: item.uiId || item.type + '-' + index, uiId: item.uiId || null, type: item.type, index, directive: item.directive || '', status: reviewedStatus }, match || {});
                        });
                        actual.forEach(resource => { if (resource && !used.has(resource.key)) planned.push(resource); });
                        return planned;
                    };
                    const groupRuns = Object.values(fullPackRun.groups || {}).filter(Boolean);
                    const sections = groupRuns.length ? groupRuns : [fullPackRun];
                    const planSummaries = sections.map(section => section && section.preflight).filter(Boolean);
                    const planSelected = planSummaries.reduce((sum, plan) => sum + (plan.selected?.length || 0), 0);
                    const planSkipped = planSummaries.reduce((sum, plan) => sum + (plan.skipped?.length || 0), 0);
                    const planGenerations = planSummaries.reduce((sum, plan) => sum + _finPos(plan.estimatedResourceGenerations), 0);
                    const planProviderCalls = planSummaries.reduce((sum, plan) => sum + _finPos(plan.capacity?.aiCalls || plan.estimatedProviderCalls || plan.estimatedResourceGenerations), 0);
                    const planReused = planSummaries.reduce((sum, plan) => sum + _finPos(plan.generationMatrix?.summary?.actions?.reuse), 0);
                    const planImageCalls = planSummaries.reduce((sum, plan) => sum + _finPos(plan.capacity?.imageCalls), 0);
                    const planMinutes = planSummaries.reduce((sum, plan) => sum + _finPos(plan.capacity?.estimatedMinutes), 0);
                    const capacityWarnings = Array.from(new Set(planSummaries.flatMap(plan => plan.capacity?.warnings || [])));
                    const capacityWarningCodes = Array.from(new Set(planSummaries.flatMap(plan => plan.capacity?.warningCodes || [])));
                    const capacityProfiles = planSummaries.map(plan => plan.capacity).filter(Boolean);
                    const providerSummary = Array.from(new Set(capacityProfiles.map(capacity => [capacity.provider, capacity.model].filter(Boolean).join(' · ')).filter(Boolean))).join(', ');
                    const usesObservedEstimate = capacityProfiles.some(capacity => capacity.estimateBasis === 'observed-device-history');
                    const _warningCodeMap = {
                        'local-serial': t('fullpack.warning_local_serial') || 'Local models run this pack sequentially; keep the app open and consider a smaller pack for faster completion.',
                        'large-pack': t('fullpack.warning_large_pack') || 'Large pack: provider rate limits are more likely. Consider fewer resources or groups.',
                        'image-quota': t('fullpack.warning_image_quota') || 'Image generation may extend the run and consume additional provider quota.',
                    };
                    const localizedCapacityWarnings = capacityWarningCodes.length ? capacityWarningCodes.map(code => _own(_warningCodeMap, code)).filter(Boolean) : capacityWarnings;
                    const allRows = sections.flatMap(buildRows);
                    const settled = allRows.filter(row => row && !['queued', 'running', 'retrying'].includes(row.status)).length;
                    const total = allRows.length;
                    const retryable = allRows.some(row => row && ['partial', 'failed', 'interrupted', 'stopped'].includes(row.status) && row.retryable !== false);
                    const hasFailureDiagnostics = Boolean(fullPackRun.reason) || allRows.some(row => row && (row.reason || ['partial', 'failed', 'interrupted', 'stopped'].includes(row.status)));
                    const completedRows = allRows.filter(row => row && ['landed', 'completed'].includes(row.status)).length;
                    const inProgressRows = allRows.filter(row => row && ['queued', 'running', 'retrying'].includes(row.status)).length;
                    const attentionRows = allRows.filter(row => row && ['partial', 'failed', 'interrupted', 'stopped'].includes(row.status)).length;
                    const progress = total ? Math.round((settled / total) * 100) : 0;
                    const elapsedSeconds = Math.max(0, Math.round(_finPos(fullPackRun.elapsedMs) / 1000));
                    const currentRosterSignature = _safeStringify(Object.entries(rosterKey?.groups || {}).sort(([a], [b]) => String(a).localeCompare(String(b))).map(([id, group]) => {
                        const profile = group?.profile || {};
                        return { id, name: group?.name || id, gradeLevel: profile.gradeLevel || '', leveledTextLanguage: profile.leveledTextLanguage || '', translationMode: profile.translationMode || '', currentUiLanguage: profile.currentUiLanguage || '', studentInterests: Array.isArray(profile.studentInterests) ? profile.studentInterests : String(profile.studentInterests || ''), dokLevel: profile.dokLevel || '', selectedLanguages: Array.isArray(profile.selectedLanguages) ? profile.selectedLanguages : [], targetStandards: Array.isArray(profile.targetStandards) ? profile.targetStandards : [], useEmojis: profile.useEmojis, textFormat: profile.textFormat || '', differentiationRange: profile.differentiationRange || 'None', differentiationTypes: Array.isArray(profile.differentiationTypes) ? profile.differentiationTypes : [], differentiationCustomGrades: Array.isArray(profile.differentiationCustomGrades) ? profile.differentiationCustomGrades : [], imageGenerationStyle: profile.imageGenerationStyle || profile.universalImageStyle || '', imageAspectRatio: profile.imageAspectRatio || '' };
                    }));
                    const reviewedGenerationConfig = fullPackRun?.settingsSnapshot?.fullPackGenerationConfig || null;
                    const currentGenerationConfig = _generationHelpersModule && typeof _generationHelpersModule.getFullPackGenerationConfigSnapshot === 'function' && typeof _alloGenerationHelpersDeps === 'function'
                        ? _generationHelpersModule.getFullPackGenerationConfigSnapshot(_alloGenerationHelpersDeps())
                        : null;
                    const comparableGenerationConfig = Boolean(reviewedGenerationConfig?.fingerprint && currentGenerationConfig?.fingerprint);
                    const currentPlanSettings = { gradeLevel, leveledTextLanguage, translationMode, currentUiLanguage, studentInterests, dokLevel, selectedLanguages, targetStandards, useEmojis, textFormat, imageGenerationStyle: universalImageStyle || imageGenerationStyle || '', imageAspectRatio, differentiationRange, differentiationTypes, differentiationCustomGrades, resourceCount, isAutoConfigEnabled, fullPackTargetGroup, rosterSignature: currentRosterSignature, fullPackGenerationConfigFingerprint: comparableGenerationConfig ? currentGenerationConfig.fingerprint : null };
                    const changeLabels = { gradeLevel: t('fullpack.setting_grade') || 'grade', leveledTextLanguage: t('fullpack.setting_language') || 'language', translationMode: t('fullpack.setting_translation_mode') || 'translation mode', currentUiLanguage: t('fullpack.setting_ui_language') || 'interface language', studentInterests: t('fullpack.setting_interests') || 'interests', dokLevel: t('fullpack.setting_dok') || 'depth of knowledge', selectedLanguages: t('fullpack.setting_translation_languages') || 'translation languages', targetStandards: t('fullpack.setting_standards') || 'standards', useEmojis: t('fullpack.setting_emoji') || 'emoji preference', textFormat: t('fullpack.setting_text_format') || 'text format', imageGenerationStyle: t('fullpack.setting_image_style') || 'image style', imageAspectRatio: t('fullpack.setting_image_aspect') || 'image aspect ratio', differentiationRange: t('fullpack.setting_diff_range') || 'differentiation range', differentiationTypes: t('fullpack.setting_diff_resources') || 'differentiated resources', differentiationCustomGrades: t('fullpack.setting_custom_grades') || 'custom grade levels', resourceCount: t('fullpack.setting_pack_size') || 'pack size', isAutoConfigEnabled: t('fullpack.setting_auto_configure') || 'auto-configure', fullPackTargetGroup: t('fullpack.setting_target_group') || 'target group', rosterSignature: t('fullpack.setting_roster_groups') || 'roster groups', fullPackGenerationConfigFingerprint: t('fullpack.setting_generation_configuration') || 'resource generation configuration' };
                    const originalPlanSettings = Object.assign({}, fullPackRun.settingsSnapshot || {}, {
                        fullPackGenerationConfigFingerprint: comparableGenerationConfig ? reviewedGenerationConfig.fingerprint : null,
                    });
                    const planChanges = fullPackRun.status === 'ready' ? Object.keys(changeLabels).filter(key => _safeStringify(originalPlanSettings[key] ?? null) !== _safeStringify(currentPlanSettings[key] ?? null)) : [];
                    const formatPlanValue = (value, key) => {
                        if (key === 'fullPackGenerationConfigFingerprint') return t('fullpack.configuration_snapshot') || 'Reviewed configuration snapshot';
                        if (value === undefined || value === null || value === '') return t('fullpack.not_set') || 'Not set';
                        if (typeof value === 'boolean') return value ? (t('fullpack.on') || 'On') : (t('fullpack.off') || 'Off');
                        if (Array.isArray(value)) return value.length ? value.join(', ') : (t('fullpack.none') || 'None');
                        const rendered = String(value);
                        return rendered.length > 120 ? rendered.slice(0, 117) + '...' : rendered;
                    };
                    return (
                        <div data-testid="full-pack-review-panel" className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{fullPackRun.status === 'ready'
                                ? `${t('fullpack.panel_plan') || 'Full Pack plan'}. ${total} ${t('fullpack.selected') || 'selected'}.`
                                : `${t('fullpack.panel_progress') || 'Full Pack progress'}. ${settled} of ${total} ${t('fullpack.finished') || 'finished'}.`}</div>
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-3 py-2.5">
                                <div>
                                    <div className="text-xs font-black uppercase tracking-wide text-slate-800">{fullPackRun.status === 'ready' ? (t('fullpack.panel_plan') || 'Full Pack plan') : (t('fullpack.panel_progress') || 'Full Pack progress')}</div>
                                    <div className="mt-0.5 text-xs text-slate-600">
                                        {planSummaries.length ? `${planSelected} ${t('fullpack.resources_in_pack') || 'resources in your pack'}` : (t('fullpack.preparing_plan') || 'Preparing generation plan…')}
                                    </div>
                                    {fullPackRun.status === 'ready' && planSummaries.length > 0 && (
                                        <div data-testid="full-pack-plan-pills" className="mt-1.5 flex flex-wrap items-center gap-1 text-xs font-bold">
                                            <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-slate-700 tabular-nums">~{Math.max(1, planMinutes)} {t('fullpack.minutes') || 'minutes'}</span>
                                            {planReused > 0 && <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-800 tabular-nums">{planReused} {t('fullpack.reused_short') || 'reused'}</span>}
                                            {planImageCalls > 0 && <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-indigo-800 tabular-nums">{planImageCalls} {t('fullpack.image_calls') || 'image calls'}</span>}
                                        </div>
                                    )}
                                </div>
                                <span className={`shrink-0 rounded-full border px-2 py-1 text-xs font-black uppercase tracking-wide ${_own(statusStyles, fullPackRun.status) || statusStyles.queued}`}>
                                    {_own(statusLabels, fullPackRun.status) || fullPackRun.status}
                                </span>
                            </div>
                            {fullPackRun.persistenceWarning && (
                                <div data-testid="full-pack-storage-warning" role="status" className="mx-3 mt-2 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-950">
                                    <AlertTriangle size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
                                    <div><span className="font-black">{t('blueprint.saved_run_warning') || 'Saved-run warning'}:</span> {fullPackRun.persistenceWarning}</div>
                                </div>
                            )}
                            {fullPackRun.status === 'ready' && planChanges.length > 0 && (
                                <div role="status" aria-live="polite" className="mx-3 mt-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-950">
                                    <div className="font-black">{t('fullpack.settings_changed') || 'Settings changed after this plan was created'}</div>
                                    <div className="mt-0.5 break-words">{planChanges.map(key => changeLabels[key]).join(', ')}.</div>
                                    <div className="mt-1 font-semibold">{t('fullpack.reviewed_settings_help') || 'Generate full pack keeps the reviewed settings. Refresh plan uses your current settings.'}</div>
                                    <details className="mt-2 rounded-lg border border-amber-300 bg-white/70">
                                        <summary className="min-h-11 inline-flex w-full items-center cursor-pointer px-2 py-1 font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600">{t('fullpack.review_values') || 'Review original and current values'}</summary>
                                        <div className="space-y-1 border-t border-amber-200 px-2 py-1.5">
                                            {planChanges.map(key => (
                                                <div key={key} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-1">
                                                    <span className="min-w-0 break-words"><span className="font-bold">{changeLabels[key]}:</span> {formatPlanValue(originalPlanSettings[key], key)}</span>
                                                    <span aria-hidden="true">→</span>
                                                    <span className="min-w-0 break-words">{formatPlanValue(currentPlanSettings[key], key)}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </details>
                                </div>
                            )}
                            {fullPackRun.status === 'ready' && planSummaries.length > 0 && (
                                <div className="mx-3 mt-2">
                                <details data-testid="full-pack-capacity" className="group/capacity rounded-xl border border-slate-200 text-xs leading-relaxed text-slate-700">
                                  <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 [&::-webkit-details-marker]:hidden">
                                    <span className="font-bold">{t('fullpack.time_and_usage') || 'Time and AI usage'}</span>
                                    <span className="flex items-center gap-1.5"><Clock size={13} aria-hidden="true" />~{Math.max(1, planMinutes)} {t('fullpack.minutes') || 'minutes'}<ChevronDown size={14} aria-hidden="true" className="transition-transform motion-reduce:transition-none group-open/capacity:rotate-180" /></span>
                                  </summary>
                                  <div className="border-t border-slate-200 px-3 py-2">
                                    <p className="mb-2">{t('fullpack.usage_help') || 'Estimates only. AI requests are the work needed to create resources; they are not a price quote.'}</p>
                                    <div className="mb-2">{planSkipped} {t('fullpack.skipped') || 'skipped'} · ~{planGenerations} {t('fullpack.resource_generations') || 'new generations'} · {planReused} {t('fullpack.reused_outputs') || 'existing outputs reused'}</div>
                                    <div className="flex flex-wrap items-center justify-between gap-1">
                                        <div className="font-black">{t('fullpack.capacity_preview') || 'Capacity preview'}</div>
                                        {providerSummary && <div className="flex min-w-0 items-center gap-1 text-xs font-semibold"><Cpu size={11} aria-hidden="true" /><span className="truncate">{t('fullpack.provider') || 'Provider'}: {providerSummary}</span></div>}
                                    </div>
                                    <div role="group" className="mt-2 grid gap-1.5" aria-label={t('fullpack.capacity_preview') || 'Capacity preview'}>
                                        <div className="flex min-w-0 items-center gap-1 rounded-lg border border-current/15 bg-white/70 px-2 py-1.5"><Cpu size={12} aria-hidden="true" className="shrink-0" /><span className="font-black">~{planProviderCalls}</span><span className="min-w-0 truncate">{t('fullpack.provider_calls') || 'provider calls'}</span></div>
                                        <div className="flex min-w-0 items-center gap-1 rounded-lg border border-current/15 bg-white/70 px-2 py-1.5"><ImageIcon size={12} aria-hidden="true" className="shrink-0" /><span className="font-black">{planImageCalls}</span><span className="min-w-0 truncate">{t('fullpack.image_calls') || 'image calls'}</span></div>
                                        <div className="flex min-w-0 items-center gap-1 rounded-lg border border-current/15 bg-white/70 px-2 py-1.5"><Clock size={12} aria-hidden="true" className="shrink-0" /><span className="font-black">~{Math.max(1, planMinutes)}</span><span className="min-w-0 truncate">{t('fullpack.minutes') || 'minutes'}</span></div>
                                    </div>
                                    <div className="mt-1 text-xs text-slate-600">{usesObservedEstimate ? (t('fullpack.estimate_observed') || 'Estimate uses recent timings from this device') : (t('fullpack.estimate_defaults') || 'Estimate uses provider defaults')}</div>
                                    </div>
                                </details>
                                    {localizedCapacityWarnings.length > 0 && <div data-testid="full-pack-capacity-warnings" role="status" className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-950">{localizedCapacityWarnings.map((warning, index) => <p key={index} className={index ? 'mt-1' : ''}>{warning}</p>)}</div>}
                                </div>
                            )}
                            {fullPackRun.status !== 'ready' && total > 0 && (
                                <div className="px-3 pt-2.5">
                                    <div className="mb-1 flex justify-between text-xs font-bold text-slate-600"><span>{settled} of {total} {t('fullpack.finished') || 'finished'}</span><span>{progress}%</span></div>
                                    <div className="h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-label={t('fullpack.progress_aria') || 'Full Pack generation progress'} aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}>
                                        <div className="h-full rounded-full bg-indigo-600 transition-[width] motion-reduce:transition-none" style={{ width: `${progress}%` }} />
                                    </div>
                                    <div data-testid="full-pack-status-breakdown" className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-bold tabular-nums">
                                        {completedRows > 0 && <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-800">✓ {completedRows} {t('fullpack.status_complete') || 'Complete'}</span>}
                                        {inProgressRows > 0 && <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-blue-800">{inProgressRows} {t('fullpack.in_progress_short') || 'in progress'}</span>}
                                        {attentionRows > 0 && <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-rose-800">{attentionRows} {t('fullpack.status_failed') || 'Needs attention'}</span>}
                                        {elapsedSeconds > 0 && <span className="ms-auto rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-700">{elapsedSeconds}s</span>}
                                    </div>
                                </div>
                            )}
                            <div className="max-h-[60vh] space-y-3 overflow-y-auto px-3 py-2.5">
                                {fullPackRun.status === 'ready' && <div><div className="text-xs font-bold text-slate-800">{t('fullpack.included_resources') || 'Included resources'}</div><p className="mt-1 text-xs leading-relaxed text-slate-600">{t('fullpack.edit_resource_help') || 'Open a resource to change its type, instructions, or order.'}</p></div>}
                                {sections.map((section, sectionIndex) => {
                                    const rows = buildRows(section);
                                    const visibleRows = showCompletedFullPackRows ? rows : rows.filter(row => row && !['landed', 'completed'].includes(row.status));
                                    const sectionGroupId = groupRuns.length > 0 ? section.groupId : null;
                                    const sectionInstructionalContext = section?.planPayload?.instructionalContext || section?.settingsSnapshot?.instructionalContext || {};
                                    const sectionAdaptedCount = rows.filter(row => row && row.type === 'simplified').length;
                                    const sectionAdaptedTextPolicy = ['include', 'omit', 'prohibited'].includes(sectionInstructionalContext.adaptedTextPolicy)
                                        ? sectionInstructionalContext.adaptedTextPolicy
                                        : (sectionAdaptedCount > 0 ? 'include' : 'omit');
                                    const sectionPrimaryTextAccess = sectionInstructionalContext.primaryTextAccess === 'required'
                                        ? 'required' : 'available';
                                    const sectionHasPrimary = rows.some(row => row && (row.type === 'analysis' || row.instructionalText?.role === 'primary'))
                                        || (Array.isArray(history) && history.some(item => item && (item.type === 'analysis' || item.instructionalText?.role === 'primary')))
                                        || Boolean(String(inputText || '').trim())
                                        // A reviewed source fingerprint/length means this plan is anchored
                                        // to source text even when Analyze Source is not itself a plan row.
                                        || Number(section?.preflight?.sourceTextChars || 0) > 0
                                        || Boolean(String(section?.preflight?.sourceFingerprint || '').trim());
                                    const sectionHasStandards = Boolean(
                                        (Array.isArray(sectionInstructionalContext?.standardsContext?.standards) && sectionInstructionalContext.standardsContext.standards.length)
                                        || (Array.isArray(targetStandards) && targetStandards.length)
                                        || String(sectionInstructionalContext?.standardsContext?.promptText || '').trim()
                                    );
                                    const sectionStandardsFrozen = Boolean(section?.preflight?.standardsFingerprint || sectionInstructionalContext.standardsFingerprint);
                                    return (
                                        <div key={section.groupId || section.runId || sectionIndex}>
                                            {groupRuns.length > 0 && <div className="mb-1.5 text-xs font-black uppercase tracking-wide text-indigo-800">{section.groupName || `Group ${sectionIndex + 1}`}</div>}
                                            <div className="space-y-1.5">
                                                {rows.length === 0 && <div className="rounded-lg border border-dashed border-slate-200 px-2.5 py-2 text-xs text-slate-600">{t('fullpack.waiting_group') || 'Waiting to plan this group…'}</div>}
                                                {rows.length > 0 && visibleRows.length === 0 && <div className="rounded-lg border border-dashed border-emerald-200 bg-emerald-50/60 px-2.5 py-2 text-xs text-emerald-800">{t('fullpack.completed_hidden') || 'Completed resources are hidden.'}</div>}
                                                {visibleRows.map((row, index) => {
                                                    const rowKey = row.key || `${row.type}-${index}`;
                                                    // Plan rows used to print the raw internal resource id, so the pack
                                                    // plan told teachers it was going to build "Simplified" (and "dbq",
                                                    // "sentence frames"). Use the app's own resource names instead.
                                                    // getDefaultTitle collapses anything it does not know to a generic
                                                    // "Resource", which would lose more than it gains, so an unknown type
                                                    // still falls back to its prettified id. row.type ids are ASCII, so
                                                    // the \b in the title-casing is safe here.
                                                    const _rowGenericTitle = t('common.resource') || 'Resource';
                                                    const _rowNamedTitle = getDefaultTitle(row.type);
                                                    const rowTitle = row.type === 'simplified'
                                                        ? (t('common.adapted_text') || 'Adapted text')
                                                        : (_rowNamedTitle && _rowNamedTitle !== _rowGenericTitle)
                                                          ? _rowNamedTitle
                                                          : String(row.type || 'resource').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
                                                    const safeRowReason = row.reason ? _alloDiagnosticReason(row.reason) : null;
                                                    const rowGenerationVariants = Array.isArray(row.generationVariants) ? row.generationVariants : [];
                                                    const rowNewVariantCount = rowGenerationVariants.filter(variant => variant && variant.action !== 'reuse').length;
                                                    const rowReuseVariantCount = rowGenerationVariants.filter(variant => variant && variant.action === 'reuse').length;
                                                    const rowVariantGrades = Array.from(new Set(rowGenerationVariants.map(variant => variant && variant.grade).filter(Boolean)));
                                                    const rowVariantLanguages = Array.from(new Set(rowGenerationVariants.map(variant => variant && variant.language).filter(Boolean)));
                                                    const rowElapsedMs = _finPos(row.elapsedMs);
                                                    const rowStatus = <span className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-bold ${_own(statusStyles, row.status) || statusStyles.queued}`}>{_own(statusLabels, row.status) || row.status || (t('fullpack.status_queued') || 'Queued')}{rowElapsedMs > 0 ? ` · ${Math.max(1, Math.round(rowElapsedMs / 1000))}s` : ''}</span>;
                                                    if (fullPackRun.status === 'ready') {
                                                        const snapshot = section.settingsSnapshot || originalPlanSettings;
                                                        const differentiation = section.preflight?.differentiation;
                                                        const isDifferentiated = Array.isArray(differentiation?.types) && differentiation.types.includes(row.type);
                                                        const planResourceKey = row.uiId || rowKey;
                                                        const rowTypeOptions = fullPackEditableTypes.includes(row.type) ? fullPackEditableTypes : [row.type, ...fullPackEditableTypes];
                                                        return (
                                                            <details key={rowKey} className="group/plan overflow-hidden rounded-lg border border-slate-200 bg-slate-50/70">
                                                                <summary className="flex min-h-11 min-w-0 cursor-pointer list-none items-center justify-between gap-2 px-2.5 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 [&::-webkit-details-marker]:hidden">
                                                                    {/* No `capitalize`: rowTitle is now a real, localized resource name, and forcing title case mangles languages that do not capitalize every word. */}
                                                                    <span className="min-w-0 break-words text-xs font-bold text-slate-800">{rowTitle}</span>
                                                                    <span className="flex shrink-0 items-center gap-1.5">{row.status === 'queued' ? <span className="text-xs font-semibold text-indigo-700">{t('fullpack.edit_resource') || 'Edit'}</span> : row.status === 'reuse' ? <span className="text-xs font-semibold text-emerald-800">{t('fullpack.already_available') || 'Already available'}</span> : rowStatus}<ChevronDown size={13} aria-hidden="true" className="text-slate-600 transition-transform motion-reduce:transition-none group-open/plan:rotate-180" /></span>
                                                                </summary>
                                                                <div className="space-y-2 border-t border-slate-200 bg-white px-2.5 py-2 text-xs leading-relaxed text-slate-700">
                                                                    <label className="block font-bold text-slate-900">
                                                                        <span className="mb-1 block">{t('fullpack.resource_type') || 'Resource type'}</span>
                                                                        <select
                                                                            data-testid="full-pack-resource-type"
                                                                            data-resource-key={planResourceKey}
                                                                            data-group-id={sectionGroupId || ''}
                                                                            value={row.type}
                                                                            onChange={event => handleChangeFullPackPlanResourceType(planResourceKey, event.target.value, sectionGroupId)}
                                                                            className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                                            aria-label={(t('fullpack.resource_type') || 'Resource type') + ': ' + rowTitle}
                                                                        >
                                                                            {rowTypeOptions.map(type => {
                                                                                const disabledStandards = type === 'alignment-report' && !sectionHasStandards && type !== row.type;
                                                                                const disabledProhibited = type === 'simplified' && sectionAdaptedTextPolicy === 'prohibited' && type !== row.type;
                                                                                const disabled = disabledStandards || disabledProhibited;
                                                                                const label = type === 'simplified' ? (t('common.adapted_text') || 'Adapted text') : (getDefaultTitle(type) || String(type).replace(/-/g, ' '));
                                                                                const disabledReason = disabledProhibited
                                                                                    ? (t('fullpack.policy_adapted_prohibited') || 'Adaptation prohibited by sourced standard')
                                                                                    : (t('fullpack.requires_standards') || 'requires standards');
                                                                                return <option key={type} value={type} disabled={disabled}>{label}{disabled ? ` (${disabledReason})` : ''}</option>;
                                                                            })}
                                                                        </select>
                                                                    </label>
                                                                    <label className="block font-bold text-slate-900">
                                                                        <span className="mb-1 block">{t('fullpack.instruction') || 'Instruction'}</span>
                                                                        <textarea
                                                                            data-testid="full-pack-resource-directive"
                                                                            data-resource-key={planResourceKey}
                                                                            data-group-id={sectionGroupId || ''}
                                                                            rows={2}
                                                                            maxLength={4000}
                                                                            value={row.directive || ''}
                                                                            onChange={event => handleEditFullPackPlanResourceDirective(planResourceKey, event.target.value, sectionGroupId)}
                                                                            placeholder={t('fullpack.standard_guidance') || 'Standard generation guidance'}
                                                                            className="w-full resize-y rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium leading-relaxed text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                                                            aria-label={(t('fullpack.instruction') || 'Instruction') + ': ' + rowTitle}
                                                                        />
                                                                    </label>
                                                                    <div><span className="font-bold text-slate-900">{t('fullpack.audience') || 'Audience'}:</span> {snapshot.gradeLevel || (t('fullpack.current_grade') || 'Current grade')} · {snapshot.leveledTextLanguage || (t('fullpack.default_language') || 'Default language')}</div>
                                                                    <div><span className="font-bold text-slate-900">{t('fullpack.differentiation') || 'Differentiation'}:</span> {isDifferentiated ? `${Math.max(1, differentiation.levelCount || 1)} ${t('fullpack.levels') || 'levels'}` : (t('fullpack.single_version') || 'Single version')}</div>
                                                                    <div data-testid="full-pack-row-generation-impact" className="rounded-lg border border-sky-200 bg-sky-50 px-2 py-1.5 text-sky-950">
                                                                        <span className="font-bold">{t('fullpack.generation_impact') || 'Generation impact'}:</span>{' '}
                                                                        {rowGenerationVariants.length
                                                                            ? (rowReuseVariantCount === rowGenerationVariants.length
                                                                                ? (t('fullpack.reuse_no_call') || 'Reuse existing output · no AI call')
                                                                                : `${rowNewVariantCount} ${t('fullpack.new_versions') || 'new'} / ${rowReuseVariantCount} ${t('fullpack.reused_versions') || 'reused'}`)
                                                                            : (t('fullpack.matrix_refresh_pending') || 'This row will be recalculated before approval.')}
                                                                        {rowGenerationVariants.length > 0 && (
                                                                            <ul data-testid="full-pack-generation-cells" className="mt-1 space-y-0.5 border-t border-sky-200 pt-1" aria-label={t('fullpack.generation_cells') || 'Exact generation versions'}>
                                                                                {rowGenerationVariants.map((variant, variantIndex) => {
                                                                                    const action = variant.action === 'reuse' ? (t('fullpack.action_reuse') || 'Reuse')
                                                                                        : variant.action === 'refresh' ? (t('fullpack.action_refresh') || 'Refresh')
                                                                                        : variant.action === 'variant' ? (t('fullpack.action_variant') || 'New variant')
                                                                                        : (t('fullpack.action_generate') || 'Generate');
                                                                                    const coordinates = [variant.grade, variant.language].filter(Boolean).join(' · ') || (t('fullpack.source_wide') || 'Source-wide');
                                                                                    return <li key={variant.generationIdentity || `${variantIndex}-${coordinates}`} className="flex min-w-0 items-start justify-between gap-2"><span className="min-w-0 break-words">{coordinates}</span><span className="shrink-0 font-bold">{action}{variant.status ? ` · ${variant.status}` : ''}</span></li>;
                                                                                })}
                                                                                {row.type === 'glossary' && (() => {
                                                                                    const matrixSettings = section?.preflight?.generationMatrix?.settings || snapshot;
                                                                                    const output = matrixSettings.language || snapshot.leveledTextLanguage || 'English';
                                                                                    const app = matrixSettings.appLanguage || snapshot.appLanguage || matrixSettings.currentUiLanguage || snapshot.currentUiLanguage || 'English';
                                                                                    const native = Number(matrixSettings.nativeLanguageDefaultsVersion || snapshot.nativeLanguageDefaultsVersion) >= 1;
                                                                                    const all = output === 'All Selected Languages';
                                                                                    const base = native ? (all ? app : output) : 'English';
                                                                                    const mode = matrixSettings.translationMode || snapshot.translationMode || 'auto';
                                                                                    const helpers = typeof window !== 'undefined' ? window.AlloModules?.TextPipelineHelpers : null;
                                                                                    const choices = helpers?.translationTargetChoices?.(base, app, snapshot.selectedLanguages || []);
                                                                                    const policy = helpers?.resolveTranslationPolicy?.(mode, base, app, choices);
                                                                                    const companion = policy ? (policy.enabled ? policy.target : '') : (mode === 'off' ? '' : mode === 'auto' ? app : mode);
                                                                                    const candidateLanguages = all ? (matrixSettings.effectiveLanguageList || snapshot.effectiveLanguageList || snapshot.selectedLanguages || []) : (native ? [] : [output]);
                                                                                    const requested = Array.isArray(candidateLanguages) ? candidateLanguages : [];
                                                                                    const columns = Array.from(new Set(requested.concat(companion ? [companion] : [])))
                                                                                        .filter(language => language && language !== base && language !== 'All Selected Languages');
                                                                                    return <li className="text-sky-800">{base}{columns.length ? ` · ${t('fullpack.embedded_translations') || 'Embedded translations'}: ${columns.join(', ')}` : ''}</li>;
                                                                                })()}
                                                                                {row.type === 'glossary' && Number(row.providerWorkEstimate?.glossaryImageCalls) > 0 && (
                                                                                    <li data-testid="full-pack-glossary-image-impact" className="text-sky-800">
                                                                                        {t('fullpack.glossary_visuals') || 'Glossary visuals'}: ~{row.providerWorkEstimate.glossaryImageCalls} {t('fullpack.term_images') || 'term images'}
                                                                                        {Number(row.providerWorkEstimate?.glossaryImageEditCalls) > 0 ? ` + ${row.providerWorkEstimate.glossaryImageEditCalls} ${t('fullpack.image_cleanup_calls') || 'image cleanup calls'}` : ''}
                                                                                    </li>
                                                                                )}
                                                                            </ul>
                                                                        )}
                                                                    </div>
                                                                    {row.type === 'analysis' && index > 0 && <div className="rounded-lg bg-amber-50 px-2 py-1 text-amber-900">{t('fullpack.analysis_first_hint') || 'Analyze Source works best before resources that depend on the source analysis.'}</div>}
                                                                    {row.type === 'lesson-plan' && index < rows.length - 1 && <div className="rounded-lg bg-amber-50 px-2 py-1 text-amber-900">{t('fullpack.lesson_last_hint') || 'Lesson Plan works best last so it can incorporate earlier resources.'}</div>}
                                                                    <div className="flex flex-wrap justify-end gap-1.5 pt-1">
                                                                        <button
                                                                            type="button"
                                                                            data-testid="full-pack-move-up"
                                                                            data-resource-key={planResourceKey}
                                                                            data-group-id={sectionGroupId || ''}
                                                                            disabled={index <= 0}
                                                                            onClick={() => handleMoveFullPackPlanResource(planResourceKey, index - 1, sectionGroupId)}
                                                                            className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                                            aria-label={(t('fullpack.move_up') || 'Move up') + ': ' + rowTitle}
                                                                        >
                                                                            <ArrowUp size={11} aria-hidden="true" />
                                                                            {t('fullpack.move_up') || 'Move up'}
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            data-testid="full-pack-move-down"
                                                                            data-resource-key={planResourceKey}
                                                                            data-group-id={sectionGroupId || ''}
                                                                            disabled={index >= rows.length - 1}
                                                                            onClick={() => handleMoveFullPackPlanResource(planResourceKey, index + 1, sectionGroupId)}
                                                                            className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                                            aria-label={(t('fullpack.move_down') || 'Move down') + ': ' + rowTitle}
                                                                        >
                                                                            <ArrowDown size={11} aria-hidden="true" />
                                                                            {t('fullpack.move_down') || 'Move down'}
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            data-testid="full-pack-remove-plan-row"
                                                                            data-resource-key={planResourceKey}
                                                                            data-group-id={sectionGroupId || ''}
                                                                            disabled={rows.length <= 1}
                                                                            onClick={() => {
                                                                                pendingRemoveFocusRef.current = { index };
                                                                                handleRemoveFullPackPlanResource(planResourceKey, sectionGroupId);
                                                                            }}
                                                                            className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                                                                            aria-label={(t('fullpack.remove_resource_aria') || 'Remove resource from plan') + ': ' + rowTitle}
                                                                            title={rows.length <= 1 ? (t('fullpack.keep_one_resource') || 'Keep at least one resource in the plan') : (t('fullpack.remove_resource') || 'Remove from plan')}
                                                                        >
                                                                            <Trash2 size={11} aria-hidden="true" />
                                                                            {t('fullpack.remove_resource') || 'Remove from plan'}
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </details>
                                                        );
                                                    }
                                                    return (
                                                        <div key={rowKey} className="flex items-start justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2">
                                                            <div className="min-w-0">
                                                                <div className="truncate text-xs font-bold text-slate-800">{rowTitle}</div>
                                                                {safeRowReason && <div data-testid="full-pack-failure-reason" data-failure-code={safeRowReason.code} className="mt-0.5 break-words text-xs leading-snug text-rose-700">{safeRowReason.summary}</div>}
                                                            </div>
                                                            {rowStatus}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            {fullPackRun.status === 'ready' && (
                                                <details data-testid="full-pack-text-access-summary" data-group-id={sectionGroupId || ''} open={!sectionHasPrimary || sectionAdaptedTextPolicy === 'prohibited' || sectionPrimaryTextAccess === 'required'} className="group/text-access mt-2 rounded-xl border border-slate-200 text-xs leading-relaxed text-slate-700">
                                                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-2.5 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 [&::-webkit-details-marker]:hidden">
                                                    <span className="min-w-0"><span className="block font-bold">{t('fullpack.source_and_adaptations') || 'Source text and adaptations'}</span><span className="mt-0.5 block text-slate-600">{sectionAdaptedCount > 0 ? (t('fullpack.adapted_companions_short') || 'Adapted text companions') + ': ' + sectionAdaptedCount : (t('fullpack.no_adapted_companion') || 'No Adapted Text companion is included.')}</span></span>
                                                    <ChevronDown size={14} aria-hidden="true" className="shrink-0 transition-transform motion-reduce:transition-none group-open/text-access:rotate-180" />
                                                  </summary>
                                                  <div className="border-t border-slate-200 px-2.5 py-2">
                                                    <p className="mb-2">{t('fullpack.source_support_help') || 'Adapted text adds reading support alongside the source text.'}</p>
                                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                                        <div className="min-w-0 flex-1">
                                                            <div className="font-black">{t('fullpack.text_access_summary') || 'Text access summary'}</div>
                                                            <div className="mt-0.5">
                                                                {sectionHasPrimary
                                                                    ? (sectionPrimaryTextAccess === 'required'
                                                                        ? (t('fullpack.primary_required') || 'The source text is the required primary text for standards alignment and assessment evidence.')
                                                                        : (t('fullpack.primary_available') || 'The source text remains available as the primary reference for this pack.'))
                                                                    : (t('fullpack.primary_missing') || 'No primary/source text is identified in this plan.')}
                                                            </div>
                                                            <div className="mt-0.5">
                                                                {sectionAdaptedCount > 0
                                                                    ? `${sectionAdaptedCount} ${sectionAdaptedCount === 1 ? (t('fullpack.adapted_companion_one') || 'supplemental Adapted Text companion') : (t('fullpack.adapted_companion_many') || 'supplemental Adapted Text companions')}.`
                                                                    : (t('fullpack.no_adapted_companion') || 'No Adapted Text companion is included.')}
                                                                {' '}{t('fullpack.no_inferred_replacement') || 'No primary-text replacement or IEP modification is inferred.'}
                                                            </div>
                                                            {sectionStandardsFrozen && <div className="mt-0.5 font-semibold">{t('fullpack.standards_frozen') || 'The standards context is frozen to this reviewed plan.'}</div>}
                                                        </div>
                                                        <label className="w-full min-w-0 text-xs font-bold text-slate-800">
                                                            <span className="block mb-1">{t('fullpack.adapted_policy') || 'Adapted-text plan policy'}</span>
                                                            <select
                                                                data-testid="full-pack-adapted-policy"
                                                                data-group-id={sectionGroupId || ''}
                                                                value={sectionAdaptedTextPolicy}
                                                                onChange={event => handleSetFullPackPlanAdaptedTextPolicy(event.target.value, sectionGroupId)}
                                                                disabled={sectionAdaptedTextPolicy === 'prohibited'}
                                                                className="min-h-11 w-full rounded-lg border border-indigo-300 bg-white px-2 py-1.5 text-xs font-bold normal-case tracking-normal text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                                aria-label={(t('fullpack.adapted_policy') || 'Adapted-text plan policy') + (section.groupName ? `: ${section.groupName}` : '')}
                                                            >
                                                                <option value="include">{sectionPrimaryTextAccess === 'required' ? (t('fullpack.include_companion_for_preview') || 'Include an adapted companion for background and preview') : (t('fullpack.policy_include_adapted') || 'Include supplemental Adapted Text (recommended)')}</option>
                                                                <option value="omit" disabled={rows.length > 0 && sectionAdaptedCount === rows.length}>{t('fullpack.policy_omit_adapted') || 'Omit Adapted Text'}</option>
                                                                {sectionAdaptedTextPolicy === 'prohibited' && <option value="prohibited">{t('fullpack.policy_adapted_prohibited') || 'Adaptation prohibited by sourced standard'}</option>}
                                                            </select>
                                                            {rows.length > 0 && sectionAdaptedCount === rows.length && <span className="mt-1 block normal-case font-medium tracking-normal">{t('fullpack.keep_non_adapted_first') || 'Add a non-adapted resource before turning this off.'}</span>}
                                                        </label>
                                                    </div>
                                                  </div>
                                                </details>
                                            )}
                                            {/* Grade-level standard (Novak, 2026-09-27): the main reading is the original with
                                                word supports, and an adapted companion is left out unless the teacher adds it. */}
                                            {!isRunActive && sectionPrimaryTextAccess === 'required' && (
                                              <div data-testid="full-pack-grade-level-reading" data-group-id={sectionGroupId || ''} className="mt-2 rounded-xl border border-emerald-300 bg-emerald-50 px-2.5 py-2 text-xs leading-relaxed text-emerald-950">
                                                <p className="font-bold">{t('fullpack.grade_level_main_reading') || 'Main reading: the original with word supports'}</p>
                                                <p className="mt-0.5">{t('fullpack.grade_level_main_reading_help') || 'This standard asks students to read grade-level text, so the original stays the main reading. Word supports explain hard words beside the original words and do not change them.'}</p>
                                                {typeof handleReadOriginal === 'function' && <button type="button" data-testid="full-pack-open-supported-original" onClick={() => handleReadOriginal()} disabled={isProcessing || !hasSourceOrAnalysis} className="mt-2 min-h-11 rounded-lg border border-emerald-700 bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">{t('fullpack.open_supported_original') || 'Open the original with supports'}</button>}
                                                {fullPackRun.status === 'ready' && sectionAdaptedTextPolicy === 'omit' && (
                                                  <div className="mt-2 border-t border-emerald-200 pt-2">
                                                    <p>{t('fullpack.no_companion_for_grade_level') || 'No adapted text is planned. You can add a companion to activate background knowledge, build context, and preview key concepts before students read the original.'}</p>
                                                    <button type="button" data-testid="full-pack-include-companion" data-group-id={sectionGroupId || ''} onClick={() => handleSetFullPackPlanAdaptedTextPolicy('include', sectionGroupId)} className="mt-2 min-h-11 rounded-lg border border-indigo-400 bg-white px-3 py-1.5 text-xs font-bold text-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600">{t('fullpack.include_companion_for_preview') || 'Include an adapted companion for background and preview'}</button>
                                                  </div>
                                                )}
                                              </div>
                                            )}
                                            {fullPackRun.status === 'ready' && (
                                              <details data-testid="full-pack-add-options" className="group/add mt-2 rounded-xl border border-slate-200 text-slate-700">
                                                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 [&::-webkit-details-marker]:hidden">
                                                  <span className="flex items-center gap-1.5"><Plus size={14} aria-hidden="true" />{t('fullpack.add_another_resource') || 'Add another resource'}</span>
                                                  <ChevronDown size={14} aria-hidden="true" className="shrink-0 transition-transform motion-reduce:transition-none group-open/add:rotate-180" />
                                                </summary>
                                                <div className="flex flex-wrap items-end gap-2 border-t border-slate-200 px-2.5 py-2">
                                                    <label className="min-w-0 flex-1 text-xs font-bold uppercase tracking-wide text-slate-700">
                                                        <span className="mb-1 block">{t('fullpack.add_resource') || 'Add resource'}</span>
                                                        <select
                                                            data-testid="full-pack-add-resource-select"
                                                            data-group-id={sectionGroupId || ''}
                                                            value={fullPackAddType}
                                                            onChange={event => setFullPackAddType(event.target.value)}
                                                            className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold normal-case tracking-normal text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                                                        >
                                                            {fullPackEditableTypes.map(type => {
                                                                const disabledStandards = type === 'alignment-report' && !sectionHasStandards;
                                                                const disabledProhibited = type === 'simplified' && sectionAdaptedTextPolicy === 'prohibited';
                                                                const disabled = disabledStandards || disabledProhibited;
                                                                const label = type === 'simplified' ? (t('common.adapted_text') || 'Adapted text') : (getDefaultTitle(type) || String(type).replace(/-/g, ' '));
                                                                const disabledReason = disabledProhibited
                                                                    ? (t('fullpack.policy_adapted_prohibited') || 'Adaptation prohibited by sourced standard')
                                                                    : (t('fullpack.requires_standards') || 'requires standards');
                                                                return <option key={type} value={type} disabled={disabled}>{label}{disabled ? ` (${disabledReason})` : ''}</option>;
                                                            })}
                                                        </select>
                                                    </label>
                                                    <button
                                                        type="button"
                                                        data-testid="full-pack-add-resource"
                                                        data-group-id={sectionGroupId || ''}
                                                        onClick={() => handleAddFullPackPlanResource({ type: fullPackAddType, directive: '' }, sectionGroupId)}
                                                        disabled={!fullPackAddType || (fullPackAddType === 'alignment-report' && !sectionHasStandards) || (fullPackAddType === 'simplified' && sectionAdaptedTextPolicy === 'prohibited')}
                                                        className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                                                    >
                                                        <Plus size={12} aria-hidden="true" />
                                                        {t('fullpack.add_resource_action') || 'Add to plan'}
                                                    </button>
                                                </div>
                                              </details>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                            <details data-testid="full-pack-troubleshooting" className="group/support border-t border-slate-200 text-xs text-slate-600">
                              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 [&::-webkit-details-marker]:hidden">
                                {t('fullpack.troubleshooting') || 'Troubleshooting'}
                                <ChevronDown size={14} aria-hidden="true" className="shrink-0 transition-transform motion-reduce:transition-none group-open/support:rotate-180" />
                              </summary>
                              <div className="space-y-2 border-t border-slate-100 px-3 py-2">
                                <p>{t('fullpack.troubleshooting_help') || 'Technical details for investigating a problem. These reports describe the generation process, not your teaching materials.'}</p>
                                <div className="flex flex-wrap items-center gap-2">
                                {elapsedSeconds > 0 && <span className="me-auto text-xs font-semibold text-slate-600">{t('fullpack.run') || 'Run'} {fullPackRun.runId?.slice(-8)} · {elapsedSeconds}s</span>}
                                <button type="button" data-testid="full-pack-copy-diagnostics" onClick={handleCopyFullPackDiagnostics} className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"><Copy size={12} aria-hidden="true" />{t('fullpack.copy_diagnostics') || 'Copy diagnostics'}</button>
                                <button type="button" data-testid="full-pack-download-diagnostics" onClick={handleDownloadFullPackDiagnostics} className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"><Download size={12} aria-hidden="true" />{t('fullpack.download_report') || 'Download report'}</button>
                                </div>
                              </div>
                            </details>
                            <div data-testid="full-pack-sticky-actions" className="sticky bottom-0 z-10 flex flex-wrap items-center gap-2 border-t border-slate-200 bg-white/95 px-3 py-2 shadow-[0_-4px_12px_rgba(15,23,42,0.06)] backdrop-blur motion-reduce:backdrop-blur-none">
                                {completedRows > 0 && <button type="button" data-testid="full-pack-toggle-completed" aria-pressed={!showCompletedFullPackRows} onClick={() => setShowCompletedFullPackRows(value => !value)} className={`inline-flex min-h-11 items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 ${!showCompletedFullPackRows ? 'border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800' : 'border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50'}`}>{showCompletedFullPackRows ? <EyeOff size={12} aria-hidden="true" /> : <Eye size={12} aria-hidden="true" />}{showCompletedFullPackRows ? (t('fullpack.hide_completed') || 'Hide completed') : (t('fullpack.show_completed') || 'Show completed')}</button>}
                                {fullPackRun.status === 'ready' && <button type="button" data-testid="full-pack-refresh-plan" disabled={!aiCapability.text || studentAiBlocked} onClick={handlePlanFullPack} className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"><RefreshCw size={12} aria-hidden="true" />{t('fullpack.refresh_plan') || 'Refresh plan'}</button>}
                                {retryable && !['running', 'retrying', 'planning'].includes(fullPackRun.status) && <button type="button" data-testid="full-pack-retry" disabled={!aiCapability.text || studentAiBlocked} onClick={handleRetryFailedFullPack} className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-indigo-700 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"><RefreshCw size={12} aria-hidden="true" />{t('fullpack.retry_failures') || 'Retry failures'}</button>}
                                {hasFailureDiagnostics && <button type="button" data-testid="full-pack-open-error-log" onClick={handleOpenGenerationErrorLog} className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"><AlertTriangle size={12} aria-hidden="true" />{t('fullpack.open_error_log') || 'Open error log'}</button>}
                                {!['running', 'retrying', 'planning'].includes(fullPackRun.status) && <button type="button" onClick={handleDismissFullPackRun} className="min-h-11 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2">{t('fullpack.dismiss') || 'Dismiss'}</button>}
                            </div>
                        </div>
                    );
                })()}
            </PackContainer>
  );
}
