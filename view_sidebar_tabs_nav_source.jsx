/**
 * AlloFlow — Sidebar Tabs Navigation Module
 *
 * Low-noise segmented bar (Create / History) shown in the teacher-mode sidebar.
 * Tab semantics: role="tablist" with two role="tab" buttons.
 *
 * Extracted from AlloFlowANTI.txt lines 20668-20698 (May 2026).
 *
 * Required props:
 *   activeSidebarTab               — 'create' | 'history'
 *   handleSetActiveSidebarTabToCreate — switch to Create
 *   isHistoryPulsing               — pulse animation flag for "new history" cue
 *   setActiveSidebarTab            — direct setter (used in History click)
 *   setIsHistoryPulsing            — clear the pulse on tab switch
 *   t                              — translation function
 *
 * Icons (from window globals): Sparkles, History
 */
const _SIDEBAR_TABS_NAV_A11Y_CSS = `
[data-sidebar-tabs-nav="true"] :where(button, a, summary, input, select, textarea, label) {
  touch-action: manipulation;
}
[data-sidebar-tabs-nav="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid #4f46e5;
  outline-offset: 2px;
}
@media (forced-colors: active) {
  [data-sidebar-tabs-nav="true"] :focus-visible {
    outline: 2px solid Highlight !important;
    outline-offset: 2px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-sidebar-tabs-nav="true"],
  [data-sidebar-tabs-nav="true"] * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
@media print {
  [data-sidebar-tabs-nav="true"] {
    display: none !important;
  }
}
@media screen {
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-sidebar-tabs-nav="true"] [role="tablist"] {
    background-color: var(--allo-rt-surface-muted, #f6dcc9) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-sidebar-tabs-nav="true"] [role="tab"] {
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] {
    background-color: var(--allo-rt-surface-raised, #fffaf5) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-checkpoint-offer="true"] {
    background-color: var(--allo-rt-surface-raised, #fffaf5) !important;
    border-color: var(--allo-rt-border, #a85b2f) !important;
    color: var(--allo-rt-fg, #432714) !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] [role="tablist"] {
    background-color: #0f172a !important;
    border-color: #475569 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] [role="tab"] {
    background-color: transparent !important;
    color: #e2e8f0 !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] {
    background-color: #4338ca !important;
    border-color: #818cf8 !important;
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] * {
    color: #ffffff !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] [data-sidebar-tab-indicator="true"] {
    background-color: #93c5fd !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] [data-sidebar-tab-dot="true"] {
    background-color: #93c5fd !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-sidebar-tabs-nav="true"] :focus-visible {
    outline: 3px solid #93c5fd !important;
    outline-offset: 2px !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-checkpoint-offer="true"] {
    background-color: #1e293b !important;
    border-color: #475569 !important;
    color: #f8fafc !important;
  }
  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-checkpoint-offer="true"]:focus-visible {
    outline: 3px solid #93c5fd !important;
    outline-offset: 2px !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tablist"] {
    background-color: #000000 !important;
    border: 2px solid #ffffff !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tab"] {
    background-color: #000000 !important;
    border: 2px solid transparent !important;
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tab"]:not([aria-selected="true"]) * {
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] {
    background-color: #ffff00 !important;
    border: 2px solid #ffff00 !important;
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] * {
    color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tab"][aria-selected="true"] [data-sidebar-tab-indicator="true"] {
    background-color: #000000 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] [role="tab"] [data-sidebar-tab-dot="true"] {
    background-color: #ffff00 !important;
    border: 2px solid #000000 !important;
    box-shadow: 0 0 0 1px #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-sidebar-tabs-nav="true"] :focus-visible {
    outline: 3px solid #ffff00 !important;
    outline-offset: 2px !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-checkpoint-offer="true"] {
    background-color: #000000 !important;
    border: 2px solid #ffff00 !important;
    color: #ffff00 !important;
  }
  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-checkpoint-offer="true"]:focus-visible {
    outline: 3px solid #ffff00 !important;
    outline-offset: 2px !important;
  }
}
`;
function _ensureSidebarTabsNavA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-sidebar-tabs-nav-a11y-css')) return;
  const s = document.createElement('style');
  s.id = 'allo-sidebar-tabs-nav-a11y-css';
  s.textContent = _SIDEBAR_TABS_NAV_A11Y_CSS;
  document.head.appendChild(s);
}
_ensureSidebarTabsNavA11yCss();

function SidebarTabsNav({
      activeSidebarTab,
  handleSetActiveSidebarTabToCreate,
  isHistoryPulsing,
  isTeacherMode = true,
  isParentMode = false,
  isIndependentMode = false,
  setActiveSidebarTab,
  setIsHistoryPulsing,
  t,
}) {
  const noop = () => null;
  const Sparkles = (window.AlloIcons && window.AlloIcons.Sparkles) || window.Sparkles || noop;
  const browserHistoryConstructor = window.history && window.history.constructor;
  const History = (window.AlloIcons && window.AlloIcons.History)
    || (typeof window.History === 'function'
      && window.History !== browserHistoryConstructor
      && !(window.History.prototype && typeof window.History.prototype.pushState === 'function')
      && window.History)
    || noop;
  const translatedLabel = (key, fallback) => {
    const value = typeof t === 'function' ? t(key) : undefined;
    return value && value !== key ? value : fallback;
  };
  const createLabel = translatedLabel('sidebar.create_tab', 'Create');
  const historyLabel = !isTeacherMode || isIndependentMode
    ? translatedLabel('sidebar.my_resources_tab', 'My Resources')
    : isParentMode
      ? translatedLabel('sidebar.materials_tab', 'Materials')
      : translatedLabel('sidebar.class_materials_tab', 'Class & Materials');
  const createTabRef = React.useRef(null);
  const historyTabRef = React.useRef(null);
  React.useEffect(() => { _ensureSidebarTabsNavA11yCss(); }, []);
  const isComposingEvent = (event) => Boolean(
    event && (event.isComposing || (event.nativeEvent && event.nativeEvent.isComposing) || event.keyCode === 229)
  );
  const focusSiblingTab = (event, targetRef) => {
    event.preventDefault();
    targetRef.current?.focus();
  };
  const hasUnreadHistoryCue = Boolean(isHistoryPulsing && activeSidebarTab !== 'history');
  const newItemCueText = hasUnreadHistoryCue
    ? `${translatedLabel('sidebar.new_item_available_prefix', 'New saved item available in')} ${historyLabel}`
    : '';

  return (
    <div data-sidebar-tabs-nav="true" className="mb-4 shrink-0">
      <div
        aria-label={translatedLabel('common.content_tabs', 'Content tabs')}
        aria-orientation="horizontal"
        role="tablist"
        className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200/90 bg-slate-100/90 p-1 shadow-inner shadow-slate-200/60"
      >
        <button
          ref={createTabRef}
          type="button"
          role="tab"
          aria-selected={activeSidebarTab === 'create'}
          tabIndex={activeSidebarTab === 'create' ? 0 : -1}
          aria-controls="sidebar-create-panel"
          id="tab-create"
          onClick={() => {
            if (typeof handleSetActiveSidebarTabToCreate === 'function') handleSetActiveSidebarTabToCreate();
          }}
          onKeyDown={(event) => {
            if (isComposingEvent(event) || event.altKey || event.ctrlKey || event.metaKey) return;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'End') focusSiblingTab(event, historyTabRef);
            else if (event.key === 'Home') focusSiblingTab(event, createTabRef);
          }}
          className={`relative min-h-11 min-w-0 px-3 py-2 text-sm font-bold rounded-lg border transition-[background-color,color,border-color,box-shadow] motion-reduce:transition-none flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${activeSidebarTab === 'create' ? 'bg-white text-indigo-700 border-slate-200 shadow-sm shadow-slate-900/5' : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/70'}`}
          data-help-key="sidebar_tab_create"
        >
          <Sparkles size={16} className="shrink-0" aria-hidden="true" /> <span className="min-w-0 break-words leading-tight">{createLabel}</span>
          {activeSidebarTab === 'create' && (
            <span data-sidebar-tab-indicator="true" className="pointer-events-none absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-indigo-600" aria-hidden="true" />
          )}
        </button>
        <button
          ref={historyTabRef}
          type="button"
          role="tab"
          aria-selected={activeSidebarTab === 'history'}
          tabIndex={activeSidebarTab === 'history' ? 0 : -1}
          aria-controls="sidebar-history-panel"
          id="tab-history"
          onClick={() => {
            if (typeof setActiveSidebarTab === 'function') setActiveSidebarTab('history');
            if (typeof setIsHistoryPulsing === 'function') setIsHistoryPulsing(false);
          }}
          onKeyDown={(event) => {
            if (isComposingEvent(event) || event.altKey || event.ctrlKey || event.metaKey) return;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home') focusSiblingTab(event, createTabRef);
            else if (event.key === 'End') focusSiblingTab(event, historyTabRef);
          }}
          className={`relative min-h-11 min-w-0 px-3 py-2 text-sm font-bold rounded-lg border transition-[background-color,color,border-color,box-shadow] motion-reduce:transition-none flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${activeSidebarTab === 'history' ? 'bg-white text-indigo-700 border-slate-200 shadow-sm shadow-slate-900/5' : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/70'} ${isHistoryPulsing ? 'ring-2 ring-indigo-200 ring-offset-1 ring-offset-slate-100' : ''}`}
          data-help-key="sidebar_tab_history"
        >
          <History size={16} className="shrink-0" aria-hidden="true" /> <span className="min-w-0 break-words leading-tight">{historyLabel}</span>
          {activeSidebarTab === 'history' && (
            <span data-sidebar-tab-indicator="true" className="pointer-events-none absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-indigo-600" aria-hidden="true" />
          )}
          {hasUnreadHistoryCue && (
            <span data-sidebar-tab-dot="true" style={{ insetInlineEnd: '0.5rem' }} className="absolute top-2 h-2 w-2 rounded-full bg-indigo-600 ring-2 ring-white animate-pulse motion-reduce:animate-none" aria-hidden="true" />
          )}
        </button>
      </div>
      <span
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-sidebar-pulse-status=""
        className="sr-only"
      >
        {newItemCueText}
      </span>
    </div>
  );
}

function WorkspaceSidebarHeader({
  isTeacherMode, isWide, isParentMode, isIndependentMode, activeSidebarTab, handleSetActiveSidebarTabToCreate,
  isHistoryPulsing, setActiveSidebarTab, setIsHistoryPulsing, t, guidedMode, guidedModeConfigReady,
  handleExitGuidedMode, GuidedModeBanner, guidedActiveSteps, GUIDED_STEPS, guidedSelectedIds, toggleGuidedStepId,
  GUIDED_TOUR_MAP, guidedStep, guidedEngaged, handleGuidedSkip, setGuidedStep, setShowGuidedTip, showGuidedTip,
  tourSteps, history, getDefaultTitle, inputText, sourceRecord, setInputText, guidedCompletedIds,
  guidedSkippedIds, guidedLessonIds, guidedCreatedHistoryIds, guidedItemBelongs, guidedLessonScope,
  wordSoundsHistory, currentUiLanguage, markGuidedStepDone, resetGuidedProgress, GUIDED_PRESETS,
  applyGuidedPreset, applyGuidedPlanToRemaining, generateGuidedPlanFromGoal, GUIDED_PHASES,
  GUIDED_DELIVERY_GROUPS, openExportPreview, guidedPackageIds, openGuidedDocumentReview, guidedDocumentKey,
  guidedDeliverySetting, setGuidedDeliverySetting, earlierGuidedResources, guidedExtraIds, toggleGuidedExtra,
  createGuidedHomeworkShare, guidedLearnerScope, guidedLinkCreating, activeSessionCode,
  setShowSessionStartOptions, guidedLearnerShare, previewGuidedStudentAssignment, verifiedGuidedDeliveryEvidence,
  guidedPlanBrief, guidedAdvanceNotice, setGuidedAdvanceNotice, undoGuidedAutoAdvance, guidedNavigationUndo,
  undoGuidedNavigation, setGuidedNavigationUndo, guidedStepCostNote, guidedSettingsSummary,
  openUniversalSettings, guidedStepError, retryGuidedStep, isProcessing, isGeneratingPersona, isGeneratingSource,
  isExtracting, handleRestoreView, guidedAutoAdvance, setGuidedAutoAdvance, handleCompleteGuidedMode,
  handleGuidedJump, focusGuidedTarget, processingProgress, generationStep, guidedProgressSaveState,
  retryGuidedProgressSave, initiateSaveTeacherProject, UDLGuideButton, handleToggleShowUDLGuide, showUDLGuide,
  guidedProviderProfile,
}) {
  return (
    <>
      {isTeacherMode && isWide && <SidebarTabsNav isTeacherMode={isTeacherMode} isParentMode={isParentMode} isIndependentMode={isIndependentMode} activeSidebarTab={activeSidebarTab} handleSetActiveSidebarTabToCreate={handleSetActiveSidebarTabToCreate} isHistoryPulsing={isHistoryPulsing} setActiveSidebarTab={setActiveSidebarTab} setIsHistoryPulsing={setIsHistoryPulsing} t={t} />}
      {guidedMode && !guidedModeConfigReady && (
        <section role="status" aria-live="polite" aria-labelledby="guided-config-recovery-title" className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-slate-800 shadow-sm">
          <h2 id="guided-config-recovery-title" className="text-sm font-black">{t('guided.config_recovery_title') || 'Guided Mode needs one more tool'}</h2>
          <p className="mt-1 text-xs leading-relaxed">{t('guided.config_recovery_desc') || 'Your saved progress is unchanged. Retry the Guided Mode setup, or exit and continue in the full workspace.'}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => { try { window.__alloRetryFailedModules?.(); } catch (_) {} }} className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700">{t('common.retry_loading') || 'Retry loading'}</button>
            <button type="button" onClick={handleExitGuidedMode} className="rounded-lg border border-slate-400 bg-white px-3 py-2 text-xs font-bold hover:bg-slate-50">{t('guided.exit_guided_mode') || 'Exit Guided Mode'}</button>
          </div>
        </section>
      )}
      {guidedMode && guidedModeConfigReady && <div hidden={activeSidebarTab !== 'create'}><GuidedModeBanner GUIDED_STEPS={guidedActiveSteps} allGuidedSteps={GUIDED_STEPS} guidedSelectedIds={guidedSelectedIds} toggleGuidedStepId={toggleGuidedStepId} GUIDED_TOUR_MAP={GUIDED_TOUR_MAP} guidedStep={guidedStep} guidedEngaged={guidedEngaged} handleExitGuidedMode={handleExitGuidedMode} handleGuidedSkip={handleGuidedSkip} setGuidedStep={setGuidedStep} setShowGuidedTip={setShowGuidedTip} showGuidedTip={showGuidedTip} t={t} tourSteps={tourSteps} history={history} getDefaultTitle={getDefaultTitle} inputText={inputText} acceptedSourceText={sourceRecord?.inUse?.text} setInputText={setInputText} guidedCompletedIds={guidedCompletedIds} guidedSkippedIds={guidedSkippedIds} guidedCreatedHistoryIds={guidedLessonIds} guidedSourceResourceIds={guidedCreatedHistoryIds} guidedItemBelongs={guidedItemBelongs} guidedLessonScope={guidedLessonScope} hasEarlierGuidedResources={guidedCreatedHistoryIds.length > guidedLessonIds.length} wordSoundsHistory={wordSoundsHistory} currentUiLanguage={currentUiLanguage} markGuidedStepDone={markGuidedStepDone} resetGuidedProgress={resetGuidedProgress} guidedPresets={GUIDED_PRESETS} applyGuidedPreset={applyGuidedPreset} applyGuidedPlanToRemaining={applyGuidedPlanToRemaining} generateGuidedPlanFromGoal={generateGuidedPlanFromGoal} guidedPhases={GUIDED_PHASES} guidedDeliveryGroups={GUIDED_DELIVERY_GROUPS} openGuidedDocumentBuilder={() => openExportPreview('print', guidedPackageIds)} openGuidedDocumentReview={openGuidedDocumentReview} guidedDocumentKey={guidedDocumentKey} guidedDeliverySetting={guidedDeliverySetting} setGuidedDeliverySetting={setGuidedDeliverySetting} earlierExportResources={earlierGuidedResources} extraExportIds={guidedExtraIds} toggleExtraExportResource={toggleGuidedExtra} createGuidedHomeworkShare={createGuidedHomeworkShare} canCreateGuidedLearnerLink={!!guidedLearnerScope} creatingGuidedLearnerLink={guidedLinkCreating} guidedLiveSessionKey={activeSessionCode || ''} startGuidedLiveSession={() => setShowSessionStartOptions(true)} canPreviewGuidedStudentAssignment={!!guidedLearnerShare} previewGuidedStudentAssignment={previewGuidedStudentAssignment} guidedDeliveryEvidence={verifiedGuidedDeliveryEvidence} guidedPlanBrief={guidedPlanBrief} guidedAdvanceNotice={guidedAdvanceNotice} clearGuidedAdvanceNotice={() => setGuidedAdvanceNotice(null)} undoGuidedAutoAdvance={undoGuidedAutoAdvance} guidedNavigationUndo={guidedNavigationUndo} undoGuidedNavigation={undoGuidedNavigation} clearGuidedNavigationUndo={() => setGuidedNavigationUndo(null)} guidedStepCostNote={guidedStepCostNote} guidedSettingsSummary={guidedSettingsSummary} openUniversalSettings={openUniversalSettings} guidedStepError={guidedStepError} retryGuidedStep={retryGuidedStep} isGuidedRetrying={isProcessing || isGeneratingPersona || isGeneratingSource || isExtracting} openGuidedHistoryItem={handleRestoreView} guidedAutoAdvance={guidedAutoAdvance} setGuidedAutoAdvance={setGuidedAutoAdvance} handleCompleteGuidedMode={handleCompleteGuidedMode} handleGuidedJump={handleGuidedJump} focusGuidedTarget={focusGuidedTarget} processingProgress={processingProgress} generationStep={generationStep} guidedProviderProfile={guidedProviderProfile} guidedProgressSaveState={guidedProgressSaveState} retryGuidedProgressSave={retryGuidedProgressSave} openGuidedProjectBackup={history.length > 0 ? initiateSaveTeacherProject : null} /></div>}
      {isTeacherMode && !guidedMode && <UDLGuideButton handleToggleShowUDLGuide={handleToggleShowUDLGuide} showUDLGuide={showUDLGuide} t={t} subtitle={isIndependentMode ? t('sidebar.ai_guide_sub_independent') : undefined} />}
    </>
  );
}

function WorkspaceStudentStatus({
  isTeacherMode, activeSessionCode, studentLobbyStyles, Users, t, isStudentLinkMode, workStoryModel,
  checkpointState, _alloGenerateCheckpoints, currentUiLanguage, _alloRecordCheckpoint, connected,
}) {
  return (
    <>
      {!isTeacherMode && activeSessionCode && connected && (
          <div className={`${studentLobbyStyles.panel} p-4 rounded-3xl mb-4 flex items-center justify-between animate-in slide-in-from-top-4`}>
              <div className="flex items-center gap-3">
                  <div className={`${studentLobbyStyles.icon} p-2 rounded-full`}><Users size={20} className="animate-pulse motion-reduce:animate-none"/></div>
                  <div>
                      <h3 className="font-bold text-sm">{t('session.lobby_title')}</h3>
                      <p className={`text-xs ${studentLobbyStyles.subText}`}>{t('session.lobby_waiting')}</p>
                  </div>
              </div>
               <div className={`${studentLobbyStyles.badge} px-3 py-1 rounded-full text-xs font-bold`}>
                  {t('session.status_connected')}
              </div>
          </div>
      )}
      {!isTeacherMode && isStudentLinkMode && workStoryModel && window.AlloModules && window.AlloModules.WorkStoryPanel && React.createElement(window.AlloModules.WorkStoryPanel, {
        t, model: workStoryModel
          })}
      {!isTeacherMode && isStudentLinkMode && workStoryModel && checkpointState.status === 'idle' && (
        <button
          type="button"
          data-checkpoint-offer="true"
          onClick={_alloGenerateCheckpoints}
          className="min-h-11 w-full mb-4 rounded-2xl border border-slate-300 bg-white text-slate-900 p-3 text-start text-xs font-bold hover:border-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          💬 {t('checkpoint.offer', 'Talk about your work') }
          <span className="block font-normal opacity-75 mt-0.5">
            {t('checkpoint.offer_sub', 'A couple of questions about what you wrote. You can skip them.')}
          </span>
        </button>
      )}
      {!isTeacherMode && isStudentLinkMode && checkpointState.status === 'working' && (
        <p role="status" className="mb-4 text-xs opacity-75">{t('checkpoint.working', 'Getting a question ready...')}</p>
      )}
      {!isTeacherMode && isStudentLinkMode && checkpointState.status === 'too-little' && (
        <p role="status" className="mb-4 text-xs opacity-75">
          {t('checkpoint.too_little', 'Write a bit more first, then this can ask you about it.')}
        </p>
      )}
      {/* One question at a time. When the last is done the card simply
          stops appearing — no completion badge, because finishing is not
          an achievement and not finishing is not a failure. */}
      {!isTeacherMode && isStudentLinkMode && checkpointState.status === 'ready'
        && checkpointState.questions[checkpointState.index]
        && window.AlloModules && window.AlloModules.CheckpointPanel
        && React.createElement(window.AlloModules.CheckpointPanel, {
          t,
          question: checkpointState.questions[checkpointState.index],
          language: currentUiLanguage,
          choices: (window.AlloModules.Provenance && checkpointState.artifact)
            ? window.AlloModules.Provenance.buildCheckpointChoices(
                checkpointState.artifact,
                checkpointState.questions[checkpointState.index].sourceExcerpt,
                checkpointState.providedTexts)
            : [],
          onAnswer: (text, mode) => _alloRecordCheckpoint('answered', text, mode),
          onDefer: () => _alloRecordCheckpoint('deferred', '', 'text'),
          onMisfit: () => _alloRecordCheckpoint('skipped', '', 'text')
      })}
    </>
  );
}

function WorkspaceHistory({
  guidedMode, guidedModeConfigReady, activeSidebarTab, t, guidedStep, guidedActiveSteps, setActiveSidebarTab,
  setWorkspacePane, focusGuidedTarget, isTeacherMode, isIndependentMode, isParentMode, TeacherHistoryTab,
  handleQuickAddRosterGroup, gradeLevel, leveledTextLanguage, quickGroupGradeOptions, quickGroupLanguageOptions,
  handleApplyRosterGroup, hasSourceOrAnalysis, rosterKey, setIsRosterKeyOpen, setRosterBatchOpenRequest,
  HistoryPanel, activeStation, activeUnitId, addToast, cloudSyncStatus, currentUiLanguage, editTitle, editingId,
  generatedContent, getDefaultTitle, getFilteredHistory, getIconForType, handleCancelEdit,
  handleClearHistoryWithConfirm, handleCreateUnit, handleDeleteHistoryItem, handleDeleteUnit, handleDragEnd,
  handleDragEnter, handleDragStart, handleLoadProjectKeepMap, handleMoveToUnit, handleMoveAllToUnit,
  handleOpenHistoryResource, pendingHistoryResource, handleSaveEdit, handleSetIsProjectSettingsOpenToTrue,
  handleSetIsUnitModalOpenToFalse, handleSetIsUnitModalOpenToTrue, handleSetMovingItemIdToNull, handleStartEdit,
  handleToggleIsHistoryMaximized, history, initiateSaveStudentProject, initiateSaveTeacherProject,
  isCloudSyncEnabled, isCanvas, canvasRecoverySaveStatus, openCanvasRecoveryManager, isHistoryMaximized,
  isSaveActionPulsing, isStorageDisabled, isSyncMode, isUnitModalOpen, lastSaved, moveItem, movingItemId,
  newUnitName, pendingSync, projectFileInputRef, sanitizeString, activeSelStation, setActiveSelStation,
  setActiveStation, setActiveUnitId, setEditTitle, setIsCommunityCatalogOpen, setMovingItemId, setNewUnitName,
  setSelHubTab, setShowSelHub, setShowStemLab, setStemLabTab, openThroughlineForUnit, openExportPreview = null, sourceRecord, units,
  handleSetLessonPhase, canvasRecoverySnapshotCount,
}) {
  return (
    <>
      {/* N2 (2026-08-16): History now opens during Guided Mode instead of the click
          being swallowed. The run is still live, so say so and give one obvious way
          back to the step, rather than leaving the teacher to guess whether they
          have to exit Guided Mode to look at their work. */}
      {guidedMode && guidedModeConfigReady && activeSidebarTab === 'history' && (
        <div role="status" className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-2">
          <span className="min-w-0 text-xs font-semibold leading-snug text-indigo-900">
            {(t('guided.history_still_running') || 'Guided Mode is still running. You are on step {current} of {total}.')
              .replace('{current}', String(Math.min(guidedStep + 1, guidedActiveSteps.length)))
              .replace('{total}', String(guidedActiveSteps.length))}
          </span>
          <button type="button" onClick={() => { setActiveSidebarTab('create'); setWorkspacePane('create'); requestAnimationFrame(() => focusGuidedTarget()); }} className="min-h-11 shrink-0 rounded-lg border border-indigo-400 bg-white px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
            {t('guided.history_back_to_step') || 'Back to my step'}
          </button>
        </div>
      )}
      {isTeacherMode && activeSidebarTab === 'history' && !isIndependentMode && !isParentMode && <TeacherHistoryTab onQuickAddGroup={handleQuickAddRosterGroup} defaultGrade={gradeLevel} defaultLanguage={leveledTextLanguage} gradeOptions={quickGroupGradeOptions} languageOptions={quickGroupLanguageOptions} handleApplyRosterGroup={handleApplyRosterGroup} hasSourceOrAnalysis={hasSourceOrAnalysis} rosterKey={rosterKey} setIsRosterKeyOpen={setIsRosterKeyOpen} onDifferentiateByGroup={() => { setRosterBatchOpenRequest(request => request + 1); setIsRosterKeyOpen(true); }} t={t} />}
      {(!isTeacherMode || activeSidebarTab === 'history') && <HistoryPanel activeSidebarTab={activeSidebarTab} activeStation={activeStation} activeUnitId={activeUnitId} addToast={addToast} cloudSyncStatus={cloudSyncStatus} currentUiLanguage={currentUiLanguage} editTitle={editTitle} editingId={editingId} generatedContent={generatedContent} getDefaultTitle={getDefaultTitle} getFilteredHistory={getFilteredHistory} getIconForType={getIconForType} handleCancelEdit={handleCancelEdit} handleClearHistory={handleClearHistoryWithConfirm} handleCreateUnit={handleCreateUnit} handleDeleteHistoryItem={handleDeleteHistoryItem} handleDeleteUnit={handleDeleteUnit} handleDragEnd={handleDragEnd} handleDragEnter={handleDragEnter} handleDragStart={handleDragStart} handleLoadProject={handleLoadProjectKeepMap} handleMoveToUnit={handleMoveToUnit} handleMoveAllToUnit={handleMoveAllToUnit} handleRestoreView={handleOpenHistoryResource} pendingHistoryResource={pendingHistoryResource} handleSaveEdit={handleSaveEdit} handleSetIsProjectSettingsOpenToTrue={handleSetIsProjectSettingsOpenToTrue} handleSetIsUnitModalOpenToFalse={handleSetIsUnitModalOpenToFalse} handleSetIsUnitModalOpenToTrue={handleSetIsUnitModalOpenToTrue} handleSetMovingItemIdToNull={handleSetMovingItemIdToNull} handleStartEdit={handleStartEdit} handleToggleIsHistoryMaximized={handleToggleIsHistoryMaximized} history={history} initiateSaveStudentProject={initiateSaveStudentProject} initiateSaveTeacherProject={initiateSaveTeacherProject} isCloudSyncEnabled={isCloudSyncEnabled} isCanvas={isCanvas} canvasRecoverySaveStatus={canvasRecoverySaveStatus} canvasRecoverySnapshotCount={canvasRecoverySnapshotCount} onOpenDeviceRecovery={openCanvasRecoveryManager} isHistoryMaximized={isHistoryMaximized} isIndependentMode={isIndependentMode} isParentMode={isParentMode} isSaveActionPulsing={isSaveActionPulsing} isStorageDisabled={isStorageDisabled} isSyncMode={isSyncMode} isTeacherMode={isTeacherMode} isUnitModalOpen={isUnitModalOpen} lastSaved={lastSaved} moveItem={moveItem} movingItemId={movingItemId} newUnitName={newUnitName} pendingSync={pendingSync} projectFileInputRef={projectFileInputRef} sanitizeString={sanitizeString} activeSelStation={activeSelStation} setActiveSelStation={setActiveSelStation} setActiveStation={setActiveStation} setActiveUnitId={setActiveUnitId} setEditTitle={setEditTitle} setIsCommunityCatalogOpen={setIsCommunityCatalogOpen} setMovingItemId={setMovingItemId} setNewUnitName={setNewUnitName} setSelHubTab={setSelHubTab} setShowSelHub={setShowSelHub} setShowStemLab={setShowStemLab} setStemLabTab={setStemLabTab} t={t} onVisualizeUnit={openThroughlineForUnit} openExportPreview={openExportPreview} sourceRecord={sourceRecord} units={units} onSetLessonPhase={isTeacherMode ? handleSetLessonPhase : null} />}
    </>
  );
}

function WorkspacePaneTabs({
  t, workspacePane, handleSetActiveSidebarTabToCreate, setWorkspacePane, isTeacherMode,
  generatedContent, setActiveSidebarTab, setIsHistoryPulsing, materialsTabLabel
}) {
  return (
    <nav aria-label={t('a11y.workspace_views') || 'Workspace views'} className="relative z-20 mb-3 w-full shrink-0 rounded-2xl border border-slate-200 bg-white/95 p-1 shadow-sm backdrop-blur motion-reduce:backdrop-blur-none">
      <div
        role="tablist"
        aria-label={t('a11y.choose_workspace_view') || 'Choose a workspace view'}
        className="grid grid-cols-3 gap-1"
        onKeyDown={(e) => {
          if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return;
          const tabs = Array.from(e.currentTarget.querySelectorAll('[role="tab"]'));
          const cur = tabs.indexOf(e.target);
          if (cur === -1 || tabs.length < 2) return;
          let rtl = false;
          try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
          e.preventDefault();
          const next = e.key === 'Home' ? 0
            : e.key === 'End' ? tabs.length - 1
            : ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) ? (cur + 1) % tabs.length
            : (cur - 1 + tabs.length) % tabs.length;
          tabs[next].focus();
          tabs[next].click();
        }}
      >
        <button
          id="workspace-tab-create"
          type="button"
          role="tab"
          tabIndex={workspacePane === 'create' ? 0 : -1}
          aria-selected={workspacePane === 'create'}
          aria-controls="workspace-sidebar-pane"
          onClick={() => {
            handleSetActiveSidebarTabToCreate();
            setWorkspacePane('create');
          }}
          className={`min-h-[44px] rounded-xl px-3 py-2 text-sm font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${workspacePane === 'create' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
        >
          {isTeacherMode ? (t('sidebar.create_tab') || 'Create') : (t('glossary.tools_toggle') || 'Tools')}
        </button>
        <button
          id="workspace-tab-preview"
          type="button"
          role="tab"
          tabIndex={workspacePane === 'preview' ? 0 : -1}
          aria-selected={workspacePane === 'preview'}
          aria-controls="workspace-preview-pane"
          onClick={() => setWorkspacePane('preview')}
          className={`relative min-h-[44px] rounded-xl px-3 py-2 text-sm font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${workspacePane === 'preview' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
        >
          {t('blueprint.preview_step_short') || 'Preview'}
          {!!generatedContent && workspacePane !== 'preview' && (
            <>
              <span className="sr-only"> ({t('a11y.result_ready') || 'A result is ready'})</span>
              <span aria-hidden="true" className="absolute end-2 top-2 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-300 opacity-70"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-600"></span>
              </span>
            </>
          )}
        </button>
        <button
          id="workspace-tab-history"
          type="button"
          role="tab"
          tabIndex={workspacePane === 'history' ? 0 : -1}
          aria-selected={workspacePane === 'history'}
          aria-controls="workspace-sidebar-pane"
          onClick={() => {
            setActiveSidebarTab('history');
            setIsHistoryPulsing(false);
            setWorkspacePane('history');
          }}
          className={`min-h-[44px] rounded-xl px-3 py-2 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${workspacePane === 'history' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
        >
          {materialsTabLabel}
        </button>
      </div>
    </nav>
  );
}
