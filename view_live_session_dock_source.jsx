// A mounted dialog keeps its own translator. Names, links and numbers
// substitute in one pass so user text is never interpreted as a template.
function makeSessionText(translate) {
  return (key, fallback, params) => {
    const fn = typeof translate === 'function' ? translate : (typeof window !== 'undefined' && window.__alloT);
    let value;
    try { if (typeof fn === 'function') value = fn(key); } catch (_) {}
    const message = typeof value === 'string' && value.trim() && value !== key ? value : fallback;
    return params ? message.replace(/\{(\w+)\}/g, (token, name) =>
      Object.hasOwn(params, name) ? String(params[name]) : token) : message;
  };
}
// Auto-extracted cold-path view source. Edit this file, then rebuild its CDN module.

// Extracted from AlloFlowANTI.txt (live-session-dock).
function _ensureLiveSessionDockA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-live-session-dock-a11y-css')) return;
  const style = document.createElement('style');
  style.id = 'allo-live-session-dock-a11y-css';
  style.textContent = [
    '[data-live-session-dock="true"] button,[data-live-session-dock="true"] a,[data-live-session-dock="true"] summary,[data-live-session-dock="true"] [role="button"],[data-live-session-dock="true"] input,[data-live-session-dock="true"] select,[data-live-session-dock="true"] textarea,[data-live-session-dock="true"] label{touch-action:manipulation}',
    '[data-live-session-dock="true"] :focus-visible{outline:2px solid #1d4ed8;outline-offset:2px}',
    '@media (forced-colors: active){:is([data-live-session-dock="true"][role="dialog"],[data-live-session-dock="true"] [role="dialog"]){border:2px solid CanvasText !important}[data-live-session-dock="true"] :focus-visible{outline:2px solid Highlight !important;outline-offset:2px !important}}',
    '@media (prefers-reduced-motion: reduce){[data-live-session-dock="true"],[data-live-session-dock="true"] *{animation-duration:0.001ms !important;animation-iteration-count:1 !important;transition-duration:0.001ms !important;scroll-behavior:auto !important}}',
    '@media print{[data-live-session-dock="true"],:has(> [data-live-session-dock="true"]){display:none !important}}',
    '@media screen {',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) :is([data-live-session-dock="true"][role="dialog"],[data-live-session-dock="true"] [role="dialog"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-live-session-dock="true"] :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li):is([class*="bg-"],[style*="background"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-live-session-dock="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-live-session-dock="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-live-session-dock="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]), :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-live-session-dock="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) * { color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-live-session-dock="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) :is([data-live-session-dock="true"][role="dialog"],[data-live-session-dock="true"] [role="dialog"]) { background-color: #1e293b !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-live-session-dock="true"] :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li):is([class*="bg-"],[style*="background"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) { background-color: #0f172a !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-live-session-dock="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-live-session-dock="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) { background-color: #4338ca !important; border-color: #818cf8 !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-live-session-dock="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-live-session-dock="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-live-session-dock="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) * { color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-live-session-dock="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-live-session-dock="true"] :is(input,textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-live-session-dock="true"] :focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) :is([data-live-session-dock="true"][role="dialog"],[data-live-session-dock="true"] [role="dialog"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-live-session-dock="true"] :where(div,section,article,aside,header,footer,details,p,code,kbd,label,span,li):is([class*="bg-"],[style*="background"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-live-session-dock="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,code,kbd,div) { color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-live-session-dock="true"] :where(h1,h2,h3,h4,legend,summary) { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-live-session-dock="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-live-session-dock="true"] :is([class~="bg-indigo-600"],[class~="bg-indigo-700"]) * { color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-live-session-dock="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-live-session-dock="true"] button:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-live-session-dock="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-live-session-dock="true"] :is(input,textarea)::placeholder { color: #ffff00 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-live-session-dock="true"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(style);
}
_ensureLiveSessionDockA11yCss();

function LiveSessionDockView(props) {
  const _alloW2T = makeSessionText(props.t);
  const formatCount = value => {
    try { return Number(value).toLocaleString(document.documentElement.lang || 'en', { useGrouping: false }); }
    catch (_) { return String(value); }
  };
  // Preserve the reading order of codenames and group names in mixed scripts.
  const displayName = value => /[\u0590-\u08ff]/.test(String(value)) || (typeof document !== 'undefined' && document.documentElement?.dir === 'rtl')
    ? '\u2068' + value + '\u2069' : String(value);
  const studentName = entry => displayName(entry.name || _alloW2T('live_dock.ui.student_2', 'student'));
  React.useEffect(() => { _ensureLiveSessionDockA11yCss(); }, []);
  const { ALLOHAVEN_CLASSROOM_REWARD_REASONS, ALLOHAVEN_RECOGNITION_CAPS, CLASS_GOAL_TEMPLATES, LIVE_SIGNAL_FRESH_MS, TEACHER_ONLY_TYPES, _alloMbBridgeActive, _alloStudentSafeResources, activeSessionAppId, activeSessionCode, activeSignals, activeUnitId, activeView, addToast, adventureState, broadcastInteractiveOrganizer, checklistMarks, classGoalDraft, classifyLiveRosterPresence, clearSignal, dockCardStyle, dockGroupLabel, dockNow, evaluateClassGoalProgress, formatTime, generatedContent, getAlloHavenSessionRecognitionTokens, getDefaultTitle, getFilteredHistory, getIconForType, getWordSoundsPortableAudioCoverage, handleAssignStudent, handleAwardClassGoal, handleAwardIndependentGoal, handleCreateGroup, handleDeleteGroup, handleRecognizeStudent, handleRecognizeStudents, handleReleaseStudentResources, handleRemoveLiveStudent, handleRestoreView, handleSetGroupResource, handleSetIsZenModeToTrue, handleSetShowGroupModalToTrue, handleSetShowStudyTimerModalToTrue, handleSetStudentResource, handleSetStudentsResource, handleToggleLiveAttentionPause, handleToggleLiveHandChime, handleToggleLiveRoomLock, handleUpdateHavenRecognitionConfig, liveAttentionPaused, liveHandChimeEnabled, liveRoomLocked, liveTransportLabel, onOpenCodeModal, onOpenConnectionDrawer, havenConfigBusy, havenRecognitionConfig, havenRewardAmount, havenRewardBusy, havenRewardDraftsRef, havenRewardReasonId, havenRewardReceipt, history, interactiveOrganizerRetrying, interactiveOrganizerSync, isStudyTimerRunning, launchPreparedLiveInteraction, liveActivitySnapshots, liveAudioStatusNow, liveDockPanelRef, liveOrganizer, liveOrganizerSummary, livePresenterCuesByResourceId, liveSessionQaEnabled, normalizeClassGoal, normalizeClassGoals, normalizeLiveOrganizerProgress, onOpenLiveShare, onOpenTeachingWorkspace, openChecklistGoalId, openLiveActivityDashboard, recentHavenRecognition, resolveClassGoalTeamUids, resolveLiveStudentResourceTarget, resolveWordSoundsAudioDeliveryState, retryInteractiveOrganizerStudents, retryableLiveOrganizerUids, retryMailboxImagesForStudent, mailboxImageVersion, rosterEntries, rosterKey, sessionData, setActiveView, setChecklistMarks, setClassGoalDraft, setHavenRewardAmount, setHavenRewardReasonId, setIsWordSoundsMode, setLivePollPreset, setLiveSessionQaEnabled, setOpenChecklistGoalId, setPictionaryInitialMode, setPictionaryPreparedInteraction, setRosterKey, setShowHavenRewardAudit, setShowLiveDock, setShowLivePollingPanel, setShowPictionaryHost, setShowSessionModal, setWordSoundsAutoReview, showHavenRewardAudit, signalMeta, studyTimeLeft, t, toggleSessionMode, units, updateLivePresenterCue, onReleaseWordSoundsLivePace, requestEndLiveSession } = props;
  const [showOrganizerReview, setShowOrganizerReview] = React.useState(false);
  const [confirmStopOrganizer, setConfirmStopOrganizer] = React.useState(false);
  const [confirmRemoveGoalId, setConfirmRemoveGoalId] = React.useState('');
  const [rosterFilter, setRosterFilter] = React.useState('all');
  const [rosterSearch, setRosterSearch] = React.useState('');
  const [selectedGroupFilter, setSelectedGroupFilter] = React.useState('all');
  const [quickGroupName, setQuickGroupName] = React.useState('');
  const [codeCopied, setCodeCopied] = React.useState(false);
  const copyTimerRef = React.useRef(null);
  React.useEffect(() => () => { if (copyTimerRef.current) clearTimeout(copyTimerRef.current); }, []);
  const handleCopyJoinCode = React.useCallback(() => {
    const code = String(activeSessionCode || '').trim();
    if (!code) return;
    const finish = () => {
      setCodeCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCodeCopied(false), 2500);
      if (typeof addToast === 'function') addToast((t('live_dock.code_copied') || 'Session code copied:') + ' ' + code, 'success');
    };
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        Promise.resolve(navigator.clipboard.writeText(code)).then(finish).catch(() => {});
        return;
      }
    } catch (_) {}
    try {
      if (typeof document !== 'undefined') {
        const ta = document.createElement('textarea');
        ta.value = code;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        finish();
      }
    } catch (_) {}
  }, [activeSessionCode, addToast, t]);
  const reviewApi = typeof window !== 'undefined' ? window.AlloModules?.ViewRenderers : null;
  const reviewLabel = reviewApi?.organizerReviewText?.(props.t, 'review_title', 'Review organizer reflections') || 'Review organizer reflections';
  const imageApi = typeof window !== 'undefined' ? window.AlloModules?.LiveAac : null;
  const MailboxImageStatus = imageApi?.MailboxImageStatus;
  const fallbackDockRef = React.useRef(null);
  const seatingTimerRef = React.useRef(null);
  React.useEffect(() => () => { if (seatingTimerRef.current) clearTimeout(seatingTimerRef.current); }, []);
  const resolvedDockRef = liveDockPanelRef || fallbackDockRef;
  const closeDockRef = React.useRef(setShowLiveDock);
  closeDockRef.current = setShowLiveDock;
  const pendingDockFocusRef = React.useRef(null);
  const scheduleDockFocus = (resolver) => {
    pendingDockFocusRef.current = resolver;
  };
  React.useEffect(() => {
    const resolver = pendingDockFocusRef.current;
    if (!resolver) return;
    pendingDockFocusRef.current = null;
    const dock = resolvedDockRef.current;
    if (!dock) return;
    try {
      const target = typeof resolver === 'function' ? resolver(dock) : dock.querySelector(resolver);
      if (target && !target.disabled && typeof target.focus === 'function') target.focus();
    } catch (_) {}
  }, [classGoalDraft, openChecklistGoalId, showHavenRewardAudit, showOrganizerReview, rosterFilter, selectedGroupFilter, rosterSearch, quickGroupName, resolvedDockRef]);
  const dockLayerStateRef = React.useRef({});
  dockLayerStateRef.current = {
    confirmStopOrganizer,
    confirmRemoveGoalId,
    quickGroupName,
    classGoalDraft,
    openChecklistGoalId,
    showHavenRewardAudit,
    showOrganizerReview,
    setConfirmStopOrganizer,
    setConfirmRemoveGoalId,
    setQuickGroupName,
    setClassGoalDraft,
    setOpenChecklistGoalId,
    setShowHavenRewardAudit,
    setShowOrganizerReview,
    scheduleDockFocus,
  };
  const handleDockGroupArrowNav = (event, itemSelector = 'button:not([disabled])') => {
    if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key;
    if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
    const container = event.currentTarget;
    if (!container) return;
    const items = Array.from(container.querySelectorAll(itemSelector)).filter(el => !el.disabled && !el.hidden && el.getAttribute('aria-hidden') !== 'true' && !el.closest('[hidden], [inert]'));
    if (items.length < 2) return;
    const idx = items.indexOf(document.activeElement);
    if (idx === -1) return;
    const isRtl = (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(container).direction === 'rtl')
      || (typeof document !== 'undefined' && document.documentElement?.dir === 'rtl');
    let nextIdx = idx;
    if (key === 'Home') nextIdx = 0;
    else if (key === 'End') nextIdx = items.length - 1;
    else if (key === 'ArrowRight') nextIdx = isRtl ? (idx - 1 + items.length) % items.length : (idx + 1) % items.length;
    else if (key === 'ArrowLeft') nextIdx = isRtl ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
    event.preventDefault();
    event.stopPropagation();
    try { items[nextIdx].focus(); } catch (_) {}
  };
  React.useEffect(() => {
    const dialog = resolvedDockRef.current;
    if (!dialog || typeof document === 'undefined') return undefined;
    const previousFocus = document.activeElement;
    const trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    const trap = { root: dialog };
    trapStack.push(trap);
    const isTopTrap = () => trapStack[trapStack.length - 1] === trap;
    const isolated = [];
    const seenSiblings = new Set();
    let cursor = dialog;
    while (cursor && cursor.parentElement) {
      const parent = cursor.parentElement;
      Array.from(parent.children).forEach((sibling) => {
        if (!sibling || sibling === cursor || seenSiblings.has(sibling) || !sibling.tagName || /^(SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(sibling.tagName) || (typeof sibling.matches === 'function' && sibling.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region]'))) return;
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
    const scrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' });
    let scrollLocked = false;
    try {
      if (body) {
        scrollLocked = true;
        if (++scrollLock.count === 1) { scrollLock.prev = body.style.overflow; body.style.overflow = 'hidden'; }
      }
    } catch (_) {}
    const getFocusable = () => Array.from(dialog.querySelectorAll(
      'button:not([disabled]), summary, [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
    )).filter((element) => {
      if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
      for (let cur = element; cur && cur !== dialog; cur = cur.parentElement) {
        if (cur !== element && cur.matches && cur.matches('details:not([open])')) {
          const directSummary = cur.querySelector(':scope > summary');
          if (element !== directSummary) return false;
        }
        const st = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(cur) : null;
        if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
      }
      return true;
    });
    if (!dialog.contains(document.activeElement) && typeof dialog.focus === 'function') {
      dialog.focus();
    }
    const handleKeyDown = (event) => {
      if (!isTopTrap()) return;
      if (!dialog.isConnected) return;
      if (event.key === 'Escape') {
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
        const activeEl = document.activeElement;
        try { if (activeEl && activeEl.tagName === 'SELECT' && typeof activeEl.matches === 'function' && activeEl.matches(':open')) return; } catch (_) {}
        if (activeEl && activeEl.tagName === 'INPUT' && activeEl.type === 'search' && String(activeEl.value || '').length > 0) return;
        const layer = dockLayerStateRef.current || {};
        if (activeEl && typeof activeEl.matches === 'function' && activeEl.matches('[data-live-dock-quick-group-input="true"]') && String(activeEl.value || '').length > 0) {
          event.preventDefault();
          event.stopPropagation();
          layer.setQuickGroupName?.('');
          return;
        }
        if (layer.confirmStopOrganizer) {
          event.preventDefault();
          event.stopPropagation();
          layer.setConfirmStopOrganizer?.(false);
          return;
        }
        if (layer.confirmRemoveGoalId) {
          event.preventDefault();
          event.stopPropagation();
          layer.setConfirmRemoveGoalId?.('');
          return;
        }
        if (layer.classGoalDraft && typeof layer.setClassGoalDraft === 'function' && activeEl && typeof activeEl.closest === 'function' && activeEl.closest('[data-live-dock-class-goal-draft="true"]')) {
          event.preventDefault();
          event.stopPropagation();
          layer.scheduleDockFocus?.((dock) => dock.querySelector('[data-live-dock-add-class-goal="true"]'));
          layer.setClassGoalDraft(null);
          return;
        }
        if (layer.openChecklistGoalId && typeof layer.setOpenChecklistGoalId === 'function' && activeEl && typeof activeEl.closest === 'function' && activeEl.closest('[data-live-dock-goal-checklist]')) {
          const targetGoalId = layer.openChecklistGoalId;
          event.preventDefault();
          event.stopPropagation();
          layer.scheduleDockFocus?.((dock) => Array.from(dock.querySelectorAll('[data-live-dock-goal-checklist-toggle]')).find(b => b.getAttribute('data-live-dock-goal-checklist-toggle') === String(targetGoalId)));
          layer.setOpenChecklistGoalId(null);
          return;
        }
        if (layer.showHavenRewardAudit && typeof layer.setShowHavenRewardAudit === 'function' && activeEl && typeof activeEl.closest === 'function' && activeEl.closest('#allohaven-recognition-delivery-audit')) {
          event.preventDefault();
          event.stopPropagation();
          layer.scheduleDockFocus?.((dock) => dock.querySelector('[aria-controls="allohaven-recognition-delivery-audit"]'));
          layer.setShowHavenRewardAudit(false);
          return;
        }
        if (layer.showOrganizerReview && activeEl && typeof activeEl.closest === 'function' && activeEl.closest('[data-live-dock-organizer-review="true"]')) {
          event.preventDefault();
          event.stopPropagation();
          layer.scheduleDockFocus?.((dock) => dock.querySelector('[data-live-dock-organizer-review-toggle="true"]'));
          layer.setShowOrganizerReview?.(false);
          return;
        }
        const openDetails = activeEl && typeof activeEl.closest === 'function' ? activeEl.closest('details[open]') : null;
        if (openDetails && dialog.contains(openDetails)) {
          event.preventDefault();
          event.stopPropagation();
          openDetails.open = false;
          try { openDetails.querySelector(':scope > summary')?.focus(); } catch (_) {}
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (typeof closeDockRef.current === 'function') closeDockRef.current(false);
        return;
      }
      if (event.key !== 'Tab') return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        if (typeof dialog.focus === 'function') dialog.focus();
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
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      try {
        if (scrollLocked && body) {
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
      const wasTopTrap = isTopTrap();
      const idx = trapStack.lastIndexOf(trap);
      if (idx !== -1) trapStack.splice(idx, 1);
      if (wasTopTrap && previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected && typeof previousFocus.focus === 'function') {
        try { previousFocus.focus(); } catch (_) {}
      }
    };
  }, [resolvedDockRef]);
  // Resolve each displayed resource once per render. Preparation can finish
  // without replacing History, and only its filtered payload defines receipts.
  const imageEvidenceById = new Map();
  const imageEvidenceFor = id => {
    if (imageEvidenceById.has(id)) return imageEvidenceById.get(id);
    const source = (history || []).find(item => item?.id === id);
    const prepared = source && props.getPreparedMailboxResource?.(source);
    const manifest = imageApi?.mailboxResourceImages?.(prepared || source);
    const evidence = {
      hasImages: !!(manifest && (manifest.sources.length || manifest.omitted)),
      // Originals can indicate pending work, never establish a delivered revision.
      revision: prepared ? manifest?.revision || null : null
    };
    imageEvidenceById.set(id, evidence);
    return evidence;
  };
  return (
<div ref={resolvedDockRef} data-live-session-dock="true" data-help-key="live_session_dock" tabIndex={-1} role="dialog" aria-modal="true" aria-label={t('live_dock.title') || 'Live Dashboard'} className="no-print print:hidden" style={{width:'min(1180px, calc(100vw - 2rem))',maxHeight:'calc(100dvh - 2rem)',boxSizing:'border-box',overflowY:'auto',background:'white',borderRadius:16,border:'1px solid #cbd5e1',boxShadow:'0 24px 72px rgba(15,23,42,0.42)',padding:'1.1rem'}}>
                <div style={{position:'sticky',top:'-1.1rem',zIndex:4,display:'flex',flexWrap:'wrap',justifyContent:'space-between',alignItems:'center',gap:8,margin:'-1.1rem -1.1rem 0.7rem',padding:'0.9rem 1.1rem',background:'rgba(255,255,255,0.97)',borderBottom:'1px solid #e2e8f0',borderRadius:'16px 16px 0 0'}}>
                  <div style={{display:'flex',flexWrap:'wrap',alignItems:'center',gap:8}}>
                    <div style={{fontWeight:800,color:'#0f172a',fontSize:'0.95rem'}}>{t('live_dock.title') || 'Live Dashboard'}</div>
                    {liveTransportLabel ? (
                      <span data-live-dock-transport={liveTransportLabel} style={{display:'inline-flex',alignItems:'center',borderRadius:999,padding:'0.18rem 0.55rem',fontSize:'0.7rem',fontWeight:800,background:'#ecfdf5',color:'#065f46',border:'1px solid #a7f3d0'}}>{liveTransportLabel}</span>
                    ) : null}
                    <button
                      type="button"
                      data-live-dock-show-qr="true"
                      data-help-key="live_session_dock_code"
                      onClick={() => { setShowLiveDock(false); if (typeof onOpenCodeModal === 'function') onOpenCodeModal(); else setShowSessionModal(true); }}
                      aria-label={t('live_dock.session_code_aria') || 'Show session code and projection screen'}
                      style={{minHeight:44,display:'inline-flex',alignItems:'center',gap:6,background:'#eff6ff',color:'#1e3a8a',border:'1px solid #bfdbfe',borderRadius:8,padding:'0.3rem 0.75rem',cursor:'pointer',fontFamily:'monospace',fontWeight:800,fontSize:'0.82rem'}}
                    >
                      <span aria-hidden="true">📺</span>
                      <span>{(t('live_dock.code_label') || 'Code:') + ' ' + activeSessionCode}</span>
                    </button>
                    {activeSessionCode && (
                      <button
                        type="button"
                        data-live-dock-copy-code="true"
                        onClick={handleCopyJoinCode}
                        aria-label={(t('live_dock.copy_code_aria') || 'Copy session code') + ' ' + activeSessionCode}
                        title={t('live_dock.copy_code_title') || 'Copy session code without closing Live Dashboard'}
                        style={{minHeight:44,display:'inline-flex',alignItems:'center',gap:5,background:codeCopied ? '#ecfdf5' : '#ffffff',color:codeCopied ? '#065f46' : '#1e3a8a',border:'1px solid ' + (codeCopied ? '#6ee7b7' : '#bfdbfe'),borderRadius:8,padding:'0.3rem 0.7rem',cursor:'pointer',fontWeight:800,fontSize:'0.78rem'}}
                      >
                        <span aria-hidden="true">{codeCopied ? '✓' : '📋'}</span>
                        <span>{codeCopied ? (t('common.copied') || 'Copied') : (t('common.copy') || 'Copy')}</span>
                      </button>
                    )}
                    {typeof onOpenConnectionDrawer === 'function' && (
                      <button
                        type="button"
                        data-live-dock-connection-drawer="true"
                        onClick={() => { setShowLiveDock(false); onOpenConnectionDrawer(); }}
                        style={{minHeight:44,display:'inline-flex',alignItems:'center',gap:5,background:'#f8fafc',color:'#334155',border:'1px solid #cbd5e1',borderRadius:8,padding:'0.3rem 0.7rem',cursor:'pointer',fontWeight:800,fontSize:'0.78rem'}}
                      >
                        <span aria-hidden="true">🔗</span>
                        <span>{t('live_dock.connection_qr') || 'Connection & QR'}</span>
                      </button>
                    )}
                    {typeof onOpenTeachingWorkspace === 'function' && (
                      <button
                        type="button"
                        data-live-dock-open-teaching-workspace="true"
                        onClick={() => { setShowLiveDock(false); onOpenTeachingWorkspace(); }}
                        style={{minHeight:44,display:'inline-flex',alignItems:'center',gap:6,background:'#f0fdfa',color:'#115e59',border:'1px solid #99f6e4',borderRadius:8,padding:'0.3rem 0.75rem',cursor:'pointer',fontWeight:800,fontSize:'0.8rem'}}
                      >
                        <span aria-hidden="true">🎬</span>
                        <span>{t('lesson_map.teaching_workspace') || 'Teaching Workspace'}</span>
                      </button>
                    )}
                    {typeof handleToggleLiveAttentionPause === 'function' && (
                      <button
                        type="button"
                        data-live-dock-eyes-up="true"
                        aria-pressed={!!liveAttentionPaused}
                        onClick={handleToggleLiveAttentionPause}
                        title={liveAttentionPaused ? (t('live_dock.resume_screens_title') || 'Resume student screens') : (t('live_dock.eyes_up_title') || 'Pause student screens with an Eyes Up notice')}
                        style={{minHeight:44,display:'inline-flex',alignItems:'center',gap:5,background:liveAttentionPaused ? '#f59e0b' : '#f8fafc',color:liveAttentionPaused ? '#451a03' : '#334155',border:'1px solid ' + (liveAttentionPaused ? '#d97706' : '#cbd5e1'),borderRadius:8,padding:'0.3rem 0.7rem',cursor:'pointer',fontWeight:800,fontSize:'0.78rem'}}
                      >
                        <span aria-hidden="true">{liveAttentionPaused ? '▶' : '⏸'}</span>
                        <span>{liveAttentionPaused ? (t('live_share.resume_screens_short') || 'Resume') : (t('live_share.pause_screens_short') || 'Eyes up')}</span>
                      </button>
                    )}
                    {typeof handleToggleLiveRoomLock === 'function' && (
                      <button
                        type="button"
                        data-live-dock-lock-room="true"
                        aria-pressed={!!liveRoomLocked}
                        onClick={handleToggleLiveRoomLock}
                        title={liveRoomLocked ? (t('live_dock.unlock_room_title') || 'Allow new students to join') : (t('live_dock.lock_room_title') || 'Lock room so no new students can join')}
                        style={{minHeight:44,display:'inline-flex',alignItems:'center',gap:5,background:liveRoomLocked ? '#fef2f2' : '#f8fafc',color:liveRoomLocked ? '#991b1b' : '#334155',border:'1px solid ' + (liveRoomLocked ? '#fca5a5' : '#cbd5e1'),borderRadius:8,padding:'0.3rem 0.7rem',cursor:'pointer',fontWeight:800,fontSize:'0.78rem'}}
                      >
                        <span aria-hidden="true">{liveRoomLocked ? '🔒' : '🔓'}</span>
                        <span>{liveRoomLocked ? (t('live_dock.room_locked') || 'Locked') : (t('live_dock.lock_room') || 'Lock room')}</span>
                      </button>
                    )}
                    {typeof handleToggleLiveHandChime === 'function' && (
                      <button
                        type="button"
                        data-live-dock-hand-chime="true"
                        aria-pressed={!!liveHandChimeEnabled}
                        onClick={handleToggleLiveHandChime}
                        title={liveHandChimeEnabled ? (t('live_dock.hand_chime_on_title') || 'Soft chime plays when a student raises a hand') : (t('live_dock.hand_chime_off_title') || 'Turn on a soft chime when a student raises a hand')}
                        style={{minHeight:44,display:'inline-flex',alignItems:'center',gap:5,background:liveHandChimeEnabled ? '#fefce8' : '#f8fafc',color:liveHandChimeEnabled ? '#854d0e' : '#475569',border:'1px solid ' + (liveHandChimeEnabled ? '#facc15' : '#cbd5e1'),borderRadius:8,padding:'0.3rem 0.7rem',cursor:'pointer',fontWeight:800,fontSize:'0.78rem'}}
                      >
                        <span aria-hidden="true">{liveHandChimeEnabled ? '🔔' : '🔕'}</span>
                        <span>{t('live_dock.hand_chime') || 'Hand chime'}</span>
                      </button>
                    )}
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:8}}>
                    {/* The in-page End Session sits bottom-right, under this dashboard's
                        floating launcher. Here it is always reachable. It opens the
                        same summary + confirm as every other End Session. Older hosts
                        do not pass the handler, so the button waits for one. */}
                    {typeof requestEndLiveSession === 'function' && (
                      <button type="button" data-live-dock-end-session="true" data-help-key="live_session_dock_end" onClick={() => { setShowLiveDock(false); requestEndLiveSession(); }} style={{minHeight:44,background:'#fff1f2',color:'#9f1239',border:'1px solid #fecdd3',borderRadius:8,padding:'0.3rem 0.8rem',cursor:'pointer',fontWeight:700,fontSize:'0.8rem'}}>{t('session.action_end') || 'End Session'}</button>
                    )}
                    <button type="button" onClick={() => setShowLiveDock(false)} aria-label={t('common.close') || 'Close'} style={{minWidth:44,minHeight:44,background:'#f1f5f9',border:'none',borderRadius:6,padding:'0.15rem 0.5rem',cursor:'pointer',fontWeight:700}}>✕</button>
                  </div>
                </div>

                {(() => {
                  // At-a-glance session health (2026-07-20): the question a
                  // teacher actually has mid-lesson is 'are students getting
                  // what I share?' — answered from the live roster + the
                  // session-sync trace, one tap from the full Session log.
                  try {
                    const rosterCount = Object.keys((sessionData && sessionData.roster) || {}).length;
                    const transportLabel = props.organizerReflectionRequest ? 'LAN' : (typeof _alloMbBridgeActive === 'function' && _alloMbBridgeActive()) ? (t('live_dock.transport_mailbox') || 'Class Mailbox') : 'Firebase';
                    const trace = ((typeof window !== 'undefined' && window.__alloSessionSyncTrace) || []).filter(ev => ev.detail?.sessionPath === 'artifacts/' + activeSessionAppId + '/public/data/sessions/' + activeSessionCode);
                    let lastSync = null; let lastProblem = null;
                    for (let i = trace.length - 1; i >= 0; i--) {
                      const ev = trace[i];
                      const mailboxFailure = ev.event === 'mailbox:pack-cycle' && Number(ev.detail?.failed) > 0;
                      if (!lastSync && (ev.event === 'sync:write-ok' || ev.event === 'mailbox:pack-reference-published' || (ev.event === 'mailbox:pack-cycle' && !mailboxFailure))) lastSync = ev;
                      if (!lastProblem && (/REFUSED|write-failed|transport-unavailable/.test(ev.event) || mailboxFailure || ev.event === 'mailbox:pack-reference-failed')) lastProblem = ev;
                      if (lastSync && lastProblem) break;
                    }
                    const problemIsCurrent = lastProblem && (!lastSync || trace.lastIndexOf(lastProblem) > trace.lastIndexOf(lastSync));
                    const syncAtMs = Number(lastSync?.at);
                    const ageSec = lastSync && Number.isFinite(syncAtMs) ? Math.max(0, Math.round((Date.now() - syncAtMs) / 1000)) : null;
                    return (
                      <button type="button" data-help-key="live_session_dock_health" onClick={() => { try { var rep = window.AlloModules && window.AlloModules.ErrorReporter; if (rep && typeof rep.canReport === 'function' && !rep.canReport()) return; if (window.__alloOpenDiagnosticsLog) window.__alloOpenDiagnosticsLog('session'); } catch (e) {} }}
                        aria-label={t('live_dock.health_aria') || 'Session health — open the session log'}
                        style={{minHeight:44,display:'flex',alignItems:'center',gap:6,width:'100%',textAlign:'start',padding:'0.4rem 0.55rem',marginBottom:6,borderRadius:8,cursor:'pointer',fontSize:'0.72rem',fontWeight:700,fontFamily:'inherit',border:'1px solid ' + (problemIsCurrent ? '#fecaca' : lastSync ? '#bbf7d0' : '#cbd5e1'),background:problemIsCurrent ? '#fef2f2' : lastSync ? '#f0fdf4' : '#f8fafc',color:problemIsCurrent ? '#991b1b' : lastSync ? '#166534' : '#475569'}}>
                        <span aria-hidden="true">{problemIsCurrent ? '⚠️' : lastSync ? '🟢' : '○'}</span>
                        <span>{rosterCount + ' ' + (rosterCount === 1 ? (t('live_dock.student') || 'student') : (t('live_dock.students') || 'students')) + ' · ' + transportLabel}</span>
                        <span style={{marginInlineStart:'auto',fontWeight:600,opacity:0.85}}>
                          {problemIsCurrent ? (t('live_dock.sync_problem') || 'sync problem — tap') : (lastSync ? (ageSec < 90
                            ? _alloW2T('live_dock.synced_seconds', 'Last sync: {count} s ago', { count: formatCount(ageSec) })
                            : _alloW2T('live_dock.synced_minutes', 'Last sync: {count} min ago', { count: formatCount(Math.round(ageSec / 60)) })) : (t('live_dock.no_sync_yet') || 'no sync yet'))}
                        </span>
                      </button>
                    );
                  } catch (e) { return null; }
                })()}
                {props.organizerReflectionRequest && <section data-live-dock-organizer-review="true" className="my-3">
                  <button type="button" data-live-dock-organizer-review-toggle="true" aria-expanded={showOrganizerReview} onClick={() => setShowOrganizerReview(value => !value)} className={`min-h-11 rounded-lg border px-4 font-bold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${showOrganizerReview ? 'border-indigo-700 bg-indigo-600 text-white hover:bg-indigo-700' : 'border-indigo-600 bg-white text-indigo-800 hover:bg-indigo-50'}`}>{reviewLabel}</button>
                  {showOrganizerReview && (reviewApi?.OrganizerReviewPanel ? React.createElement(reviewApi.OrganizerReviewPanel, { key: activeSessionCode, request: props.organizerReflectionRequest, sessionCode: activeSessionCode, t }) : <p role="status">{reviewApi?.organizerReviewText?.(t, 'loading', 'Loading reflections…') || _alloW2T("live_dock.ui.loading_reflections", "Loading reflections…")}</p>)}
                </section>}
                {liveOrganizer && (() => {
                  const organizerResource = [generatedContent]
                    .concat(Array.isArray(history) ? history : [])
                    .concat(Array.isArray(sessionData?.resources) ? sessionData.resources : [])
                    .find(item => item && String(item.id || '') === String(liveOrganizer.resourceId || '')) || null;
                  const countBadges = [
                    { key: 'complete', label: liveOrganizer.type === 'reflection' ? 'submitted' : 'complete', color: '#166534', background: '#dcfce7', border: '#86efac' },
                    { key: 'attempted', label: 'attempted', color: '#9a3412', background: '#ffedd5', border: '#fdba74' },
                    { key: 'ready', label: 'ready', color: '#3730a3', background: '#e0e7ff', border: '#a5b4fc' },
                    { key: 'working', label: 'working', color: '#6d28d9', background: '#f5f3ff', border: '#c4b5fd' },
                    { key: 'loading', label: 'loading', color: '#0e7490', background: '#ecfeff', border: '#67e8f9' },
                    { key: 'failed', label: 'failed', color: '#b91c1c', background: '#fee2e2', border: '#fca5a5' },
                    { key: 'pending', label: 'waiting', color: '#475569', background: '#f1f5f9', border: '#cbd5e1' },
                  ].filter(item => liveOrganizerSummary[item.key] > 0);
                  return (
                    <>
                      <div style={dockGroupLabel}>{t('live_dock.group_organizer') || 'Live organizer activity'}</div>
                      <section aria-label={t('live_dock.organizer_status_aria') || 'Live visual organizer activity status'} style={{padding:'0.65rem',border:'1px solid #a5b4fc',borderRadius:10,background:'#eef2ff',color:'#312e81'}}>
                        <div style={{display:'flex',alignItems:'flex-start',gap:8,flexWrap:'wrap'}}>
                          <span aria-hidden="true" style={{fontSize:'1.1rem'}}>🧩</span>
                          <div role="status" aria-live="polite" style={{flex:'1 1 180px',minWidth:0}}>
                            <div style={{fontSize:'0.8rem',fontWeight:900}}>{(liveOrganizer.structureType || (t('live_dock.visual_organizer') || 'Visual organizer')) + ' ' + (t('live_dock.is_live') || 'is live')}</div>
                            <div style={{fontSize:'0.75rem',marginTop:2,color:'#4f46e5'}}>
                              {liveOrganizerSummary.total
                                ? _alloW2T('live_dock.session_count', 'Students in session: {count}', { count: formatCount(liveOrganizerSummary.total) })
                                : _alloW2T("live_dock.ui.waiting_for_students_to_join", "Waiting for students to join")}
                            </div>
                          </div>
                          <div style={{display:'flex',gap:5,flexWrap:'wrap',justifyContent:'flex-end'}}>
                            <button type="button" disabled={!organizerResource} onClick={() => {
                              if (!organizerResource) return;
                              handleRestoreView(organizerResource, { suppressLiveFollow: true });
                              setShowLiveDock(false);
                            }} style={{minHeight:44,border:'1px solid #818cf8',borderRadius:7,background:'white',color:'#3730a3',padding:'0.3rem 0.6rem',fontSize:'0.75rem',fontWeight:900,cursor:organizerResource?'pointer':'not-allowed',opacity:organizerResource?1:0.55}}>
                              {t('live_dock.open_activity') || 'Open activity'}
                            </button>
                            {retryableLiveOrganizerUids.length > 0 && (
                              <button type="button" disabled={interactiveOrganizerRetrying} onClick={() => retryInteractiveOrganizerStudents(retryableLiveOrganizerUids)} style={{minHeight:44,border:'1px solid #f59e0b',borderRadius:7,background:'#fffbeb',color:'#92400e',padding:'0.3rem 0.6rem',fontSize:'0.75rem',fontWeight:900,cursor:interactiveOrganizerRetrying?'wait':'pointer',opacity:interactiveOrganizerRetrying?0.65:1}}>
                                {interactiveOrganizerRetrying ? _alloW2T("live_dock.ui.retrying", "Retrying…") : _alloW2T("live_dock.ui.retry_waiting_failed", "Retry waiting/failed ({v1})", { v1: retryableLiveOrganizerUids.length })}
                              </button>
                            )}
                            <button
                              type="button"
                              data-live-dock-stop-organizer="true"
                              disabled={interactiveOrganizerSync.status === 'stopping'}
                              onClick={() => {
                                if (!confirmStopOrganizer) { setConfirmStopOrganizer(true); return; }
                                setConfirmStopOrganizer(false);
                                broadcastInteractiveOrganizer(null);
                              }}
                              onBlur={() => { if (confirmStopOrganizer) setConfirmStopOrganizer(false); }}
                              style={{minHeight:44,border:confirmStopOrganizer?'1px solid #dc2626':'1px solid #fca5a5',borderRadius:7,background:confirmStopOrganizer?'#fee2e2':'#fff1f2',color:'#b91c1c',padding:'0.3rem 0.6rem',fontSize:'0.75rem',fontWeight:900,cursor:interactiveOrganizerSync.status === 'stopping'?'wait':'pointer',opacity:interactiveOrganizerSync.status === 'stopping'?0.65:1}}
                            >
                              {interactiveOrganizerSync.status === 'stopping' ? (t('live_dock.stopping') || 'Stopping…') : confirmStopOrganizer ? (t('live_dock.confirm_stop') || 'Confirm stop') : (t('live_dock.stop_for_students') || 'Stop for students')}
                            </button>
                          </div>
                        </div>
                        {countBadges.length > 0 && (
                          <div role="group" aria-label={t('live_dock.organizer_summary_aria') || 'Student activity launch summary'} style={{display:'flex',gap:5,flexWrap:'wrap',marginTop:8}}>
                            {countBadges.map(item => (
                              <span key={item.key} style={{border:'1px solid '+item.border,borderRadius:999,background:item.background,color:item.color,padding:'0.12rem 0.38rem',fontSize:'0.75rem',fontWeight:900}}>
                                {liveOrganizerSummary[item.key]} {item.label}
                              </span>
                            ))}
                          </div>
                        )}
                        {interactiveOrganizerSync.error && <p style={{margin:'0.4rem 0 0',fontSize:'0.75rem',color:'#991b1b'}}>{_alloW2T("live_dock.ui.the_previous_activity_change_failed_this", "The previous activity change failed; this activity remains live.")}</p>}
                      </section>
                    </>
                  );
                })()}
                {window.AlloModules
                  && window.AlloModules.LiveLessonRun
                  && window.AlloModules.LiveLessonRun.LiveLessonRunPanel
                  && React.createElement(window.AlloModules.LiveLessonRun.LiveLessonRunPanel, {
                    history: getFilteredHistory(),
                    getStudentSafeResources: _alloStudentSafeResources,
                    currentItemId: generatedContent && generatedContent.id,
                    currentResourceId: sessionData && sessionData.currentResourceId,
                    sessionMode: sessionData && sessionData.mode,
                    groups: (sessionData && sessionData.groups) || {},
                    roster: rosterEntries,
                    activeUnitLabel: activeUnitId === 'all'
                      ? (t('history.all_units') || 'All resources')
                      : activeUnitId === 'uncategorized'
                        ? (t('history.uncategorized') || 'Uncategorized')
                        : (((Array.isArray(units) ? units : []).find(unit => unit.id === activeUnitId) || {}).name || (t('common.unit') || 'Unit')),
                    getTitle: item => String(item.title || item.label || getDefaultTitle(item.type)),
                    getIcon: getIconForType,
                    onOpenResource: item => {
                      handleRestoreView(item);
                      setShowLiveDock(false);
                    },
                    onSendToGroup: (groupId, item) => handleSetGroupResource(groupId, item.id),
                    onSendToStudent: (uid, item) => handleSetStudentResource(uid, item.id),
                    onSendToStudents: (uids, item) => handleSetStudentsResource(uids, item.id),
                    onReleaseStudentResources: handleReleaseStudentResources,
                    activitySnapshots: liveActivitySnapshots,
                    onOpenActivity: openLiveActivityDashboard,
                    presenterCuesByResourceId: livePresenterCuesByResourceId,
                    onChangePresenterCue: updateLivePresenterCue,
                    onLaunchPreparedInteraction: launchPreparedLiveInteraction,
                    wordSoundsLivePace: (sessionData && sessionData.wordSoundsLivePace) || null,
                    onOpenWordSounds: () => { setShowLiveDock(false); setWordSoundsAutoReview(false); setIsWordSoundsMode(true); },
                    onReleaseWordSoundsLivePace,
                    now: dockNow,
                    signalFreshMs: LIVE_SIGNAL_FRESH_MS,
                    t,
                  })}
                {(() => {
                  const rawGroups = (sessionData && sessionData.groups && typeof sessionData.groups === 'object') ? sessionData.groups : {};
                  const activeGroupsList = Object.entries(rawGroups)
                    .filter(([, g]) => g && typeof g === 'object')
                    .map(([gid, g], idx) => ({
                      id: gid,
                      name: String(g.name || ((t('groups.group_fallback') || 'Group') + ' ' + (idx + 1))),
                      resourceId: g.resourceId || '',
                      memberCount: Object.values(rosterEntries || {}).filter(e => e && e.groupId === gid).length,
                    }))
                    .sort((a, b) => a.name.localeCompare(b.name));
                  const totalStudentsCount = Object.keys(rosterEntries || {}).length;
                  const unassignedCount = Object.values(rosterEntries || {}).filter(e => !e || !e.groupId || !rawGroups[e.groupId]).length;
                  const selectedGroupObj = activeGroupsList.find(g => g.id === selectedGroupFilter) || null;
                  const canPushCurrentToGroup = !!(generatedContent && generatedContent.id && _alloStudentSafeResources([generatedContent]).length > 0 && typeof handleSetGroupResource === 'function');
                  const currentTitleForGroup = generatedContent ? (generatedContent.title || getDefaultTitle(generatedContent.type)) : '';
                  const groupResourceTitle = (resId) => {
                    if (!resId) return '';
                    const h = (history || []).find(x => x && x.id === resId);
                    return h ? (h.title || getDefaultTitle(h.type)) : '';
                  };
                  const submitQuickGroup = () => {
                    const clean = quickGroupName.trim();
                    if (!clean || typeof handleCreateGroup !== 'function') return;
                    const focusedAdd = typeof document !== 'undefined' && document.activeElement?.matches?.('[data-live-dock-quick-group-add="true"]');
                    if (focusedAdd) {
                      scheduleDockFocus((dock) => dock.querySelector('[data-live-dock-quick-group-input="true"]'));
                    }
                    handleCreateGroup(clean);
                    setQuickGroupName('');
                  };
                  return (
                    <section
                      data-live-dock-groups-panel="true"
                      aria-label={t('live_dock.groups_panel_aria') || 'Groups and group resource delivery'}
                      style={{margin:'0.5rem 0',padding:'0.45rem 0.65rem',borderRadius:10,border:'1px solid #c7d2fe',background:'#eef2ff',display:'flex',flexDirection:'column',gap:6}}
                    >
                      <details data-live-dock-groups-details="true" open={Boolean(activeGroupsList.length > 0 || quickGroupName.trim()) || undefined}>
                        <summary style={{minHeight:44,display:'flex',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:6,cursor:'pointer',listStyle:'none'}}>
                          <span style={{fontSize:'0.72rem',fontWeight:900,color:'#312e81',letterSpacing:'0.02em'}}>
                            <span aria-hidden="true">👥 </span>
                            {(t('groups.manage_button') || 'Groups') + ' (' + activeGroupsList.length + ')'}
                          </span>
                          <span style={{fontSize:'0.66rem',fontWeight:700,color:'#4338ca'}}>
                            {activeGroupsList.length > 0
                              ? (totalStudentsCount + ' · ' + (t('live_dock.filter_all') || 'All'))
                              : (t('live_dock.add_group_btn') || 'Add group')}
                          </span>
                        </summary>
                        <div style={{display:'flex',flexDirection:'column',gap:7,paddingTop:4}}>
                      <div style={{display:'flex',flexWrap:'wrap',alignItems:'center',justifyContent:'flex-end',gap:4}}>
                        <div style={{display:'flex',flexWrap:'wrap',gap:4}}>
                          {typeof handleSetShowGroupModalToTrue === 'function' && (
                            <button
                              type="button"
                              data-live-dock-open-group-modal="true"
                              onClick={() => { setShowLiveDock(false); handleSetShowGroupModalToTrue(); }}
                              style={{minHeight:44,padding:'0.25rem 0.65rem',borderRadius:7,border:'1px solid #818cf8',background:'#ffffff',color:'#3730a3',fontSize:'0.72rem',fontWeight:800,cursor:'pointer'}}
                            >
                              {t('live_dock.full_group_setup') || 'Full setup'}
                            </button>
                          )}
                          {typeof onOpenLiveShare === 'function' && (
                            <button
                              type="button"
                              data-live-dock-open-live-share="true"
                              onClick={() => { setShowLiveDock(false); onOpenLiveShare(); }}
                              style={{minHeight:44,padding:'0.25rem 0.65rem',borderRadius:7,border:'1px solid #10b981',background:'#ecfdf5',color:'#065f46',fontSize:'0.72rem',fontWeight:800,cursor:'pointer'}}
                            >
                              <span aria-hidden="true">📡 </span>{t('live_dock.open_p2p_workspaces') || 'P2P & Workspaces'}
                            </button>
                          )}
                        </div>
                      </div>
                      {typeof handleCreateGroup === 'function' && (
                        <div style={{display:'flex',flexWrap:'wrap',gap:5}}>
                          <input
                            type="text"
                            data-live-dock-quick-group-input="true"
                            maxLength={36}
                            value={quickGroupName}
                            onChange={(event) => setQuickGroupName(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
                              if (event.key === 'Enter') {
                                event.preventDefault();
                                submitQuickGroup();
                              }
                            }}
                            placeholder={t('live_dock.quick_group_placeholder') || 'Quick group name…'}
                            aria-label={t('live_dock.quick_group_aria') || 'Create a live session group'}
                            style={{flex:'1 1 130px',minWidth:0,minHeight:44,padding:'0.3rem 0.6rem',borderRadius:7,border:'1px solid #a5b4fc',background:'#ffffff',color:'#0f172a',fontSize:'0.75rem'}}
                          />
                          <button
                            type="button"
                            data-live-dock-quick-group-add="true"
                            disabled={!quickGroupName.trim()}
                            onClick={submitQuickGroup}
                            style={{minHeight:44,padding:'0.3rem 0.7rem',borderRadius:7,border:'1px solid #3730a3',background:'#3730a3',color:'#ffffff',fontSize:'0.74rem',fontWeight:800,cursor:quickGroupName.trim()?'pointer':'not-allowed',opacity:quickGroupName.trim()?1:0.55}}
                          >
                            + {t('live_dock.add_group_btn') || 'Add group'}
                          </button>
                        </div>
                      )}
                      {activeGroupsList.length > 0 ? (
                        <div data-live-dock-group-chips="true" role="group" aria-label={t('live_dock.group_chips_aria') || 'Filter roster and send resources by group'} onKeyDown={event => handleDockGroupArrowNav(event, 'button:not([disabled])')} style={{display:'flex',flexWrap:'wrap',gap:4}}>
                          <button
                            type="button"
                            data-live-dock-group-chip="all"
                            aria-pressed={selectedGroupFilter === 'all'}
                            onClick={() => setSelectedGroupFilter('all')}
                            style={{minHeight:44,padding:'0.25rem 0.65rem',borderRadius:999,fontSize:'0.75rem',fontWeight:800,cursor:'pointer',border:selectedGroupFilter === 'all' ? '1px solid #3730a3' : '1px solid #cbd5e1',background:selectedGroupFilter === 'all' ? '#3730a3' : '#ffffff',color:selectedGroupFilter === 'all' ? '#ffffff' : '#334155'}}
                          >
                            {(t('live_dock.filter_all') || 'All') + ' (' + totalStudentsCount + ')'}
                          </button>
                          {activeGroupsList.map(grp => {
                            const active = selectedGroupFilter === grp.id;
                            const assignedTitle = groupResourceTitle(grp.resourceId);
                            return (
                              <button
                                key={grp.id}
                                type="button"
                                data-live-dock-group-chip={grp.id}
                                aria-pressed={active}
                                onClick={() => setSelectedGroupFilter(active ? 'all' : grp.id)}
                                style={{minHeight:44,padding:'0.25rem 0.65rem',borderRadius:999,fontSize:'0.75rem',fontWeight:800,cursor:'pointer',border:active ? '1px solid #3730a3' : '1px solid #a5b4fc',background:active ? '#3730a3' : '#ffffff',color:active ? '#ffffff' : '#312e81'}}
                              >
                                {grp.name + ' (' + grp.memberCount + ')' + (assignedTitle ? ' · 📄 ' + assignedTitle.slice(0, 16) : '')}
                              </button>
                            );
                          })}
                          {unassignedCount > 0 && (
                            <button
                              type="button"
                              data-live-dock-group-chip="unassigned"
                              aria-pressed={selectedGroupFilter === 'unassigned'}
                              onClick={() => setSelectedGroupFilter(selectedGroupFilter === 'unassigned' ? 'all' : 'unassigned')}
                              style={{minHeight:44,padding:'0.25rem 0.65rem',borderRadius:999,fontSize:'0.75rem',fontWeight:800,cursor:'pointer',border:selectedGroupFilter === 'unassigned' ? '1px solid #92400e' : '1px solid #fcd34d',background:selectedGroupFilter === 'unassigned' ? '#92400e' : '#fffbeb',color:selectedGroupFilter === 'unassigned' ? '#ffffff' : '#92400e'}}
                            >
                              {(t('live_dock.unassigned_students') || 'Unassigned') + ' (' + unassignedCount + ')'}
                            </button>
                          )}
                        </div>
                      ) : (
                        <p style={{margin:0,fontSize:'0.75rem',color:'#475569'}}>
                          {t('live_dock.groups_empty_hint') || 'Create a group above to assign students inline and send differentiated resources per group.'}
                        </p>
                      )}
                      {selectedGroupObj && (
                        <div data-live-dock-group-actions={selectedGroupObj.id} style={{display:'flex',flexWrap:'wrap',alignItems:'center',gap:6,padding:'0.35rem 0.45rem',borderRadius:8,background:'#ffffff',border:'1px solid #a5b4fc'}}>
                          <button
                            type="button"
                            data-live-dock-send-group-current={selectedGroupObj.id}
                            disabled={!canPushCurrentToGroup}
                            onClick={() => canPushCurrentToGroup && handleSetGroupResource(selectedGroupObj.id, generatedContent.id)}
                            aria-label={_alloW2T('live_dock.send_current_to_group_aria', 'Send the current resource to group {group}', { group: displayName(selectedGroupObj.name) })}
                            style={{minHeight:44,flex:'1 1 160px',padding:'0.25rem 0.6rem',borderRadius:7,border:'1px solid #15803d',background:canPushCurrentToGroup?'#15803d':'#e2e8f0',color:canPushCurrentToGroup?'#ffffff':'#64748b',fontSize:'0.7rem',fontWeight:800,cursor:canPushCurrentToGroup?'pointer':'not-allowed'}}
                          >
                            {'→ ' + _alloW2T('live_dock.send_to_group_short', 'Send to {group}', { group: displayName(selectedGroupObj.name) }) + (currentTitleForGroup ? ': ' + currentTitleForGroup.slice(0, 22) : '')}
                          </button>
                          {selectedGroupObj.resourceId ? (
                            <button
                              type="button"
                              data-live-dock-clear-group-resource={selectedGroupObj.id}
                              onClick={() => handleSetGroupResource(selectedGroupObj.id, null)}
                              aria-label={_alloW2T('live_dock.clear_group_resource_aria', 'Clear the assigned resource for group {group}', { group: displayName(selectedGroupObj.name) })}
                              style={{minHeight:44,padding:'0.25rem 0.6rem',borderRadius:7,border:'1px solid #fca5a5',background:'#fff1f2',color:'#9f1239',fontSize:'0.75rem',fontWeight:800,cursor:'pointer'}}
                            >
                              {t('live_dock.clear_group_resource') || 'Clear resource'}
                            </button>
                          ) : null}
                        </div>
                      )}
                        </div>
                      </details>
                    </section>
                  );
                })()}
                {sessionData && sessionData.wordSoundsLivePace && sessionData.wordSoundsLivePace.active && (
                  <div data-live-dock-ws-pace="true" role="status" aria-live="polite" style={{marginBottom:'0.65rem',padding:'0.55rem 0.75rem',borderRadius:10,border:'1px solid #6ee7b7',background:'#ecfdf5',color:'#065f46',display:'flex',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:8}}>
                    <span style={{fontSize:'0.8rem',fontWeight:800}}>
                      <span aria-hidden="true">📡 </span>
                      {_alloW2T('live_dock.ws_paced_active', 'Word Sounds Teacher-Paced') + ' · ' + _alloW2T('live_dock.item_label', 'Item') + ' ' + ((Number(sessionData.wordSoundsLivePace.itemIndex) || 0) + 1) + (Number(sessionData.wordSoundsLivePace.totalItems) > 0 ? (' / ' + Number(sessionData.wordSoundsLivePace.totalItems)) : '') + (sessionData.wordSoundsLivePace.revealed ? (' · ' + _alloW2T('word_sounds.live_pace_revealed_short', 'Revealed')) : '')}
                    </span>
                    <div style={{display:'flex',flexWrap:'wrap',alignItems:'center',gap:6}}>
                      <button type="button" data-live-dock-ws-pace-open="true" onClick={() => { setShowLiveDock(false); setWordSoundsAutoReview(false); setIsWordSoundsMode(true); }} style={{minHeight:44,border:'1px solid #047857',borderRadius:8,background:'#047857',color:'#ffffff',padding:'0.3rem 0.75rem',fontSize:'0.78rem',fontWeight:800,cursor:'pointer'}}>
                        {_alloW2T('live_dock.open_word_sounds', 'Open Word Sounds')}
                      </button>
                      {typeof onReleaseWordSoundsLivePace === 'function' && (
                        <button type="button" data-live-dock-ws-pace-release="true" onClick={() => onReleaseWordSoundsLivePace()} style={{minHeight:44,border:'1px solid #047857',borderRadius:8,background:'#ffffff',color:'#065f46',padding:'0.3rem 0.75rem',fontSize:'0.78rem',fontWeight:800,cursor:'pointer'}}>
                          {_alloW2T('word_sounds.live_pace_release', 'Release to self-paced')}
                        </button>
                      )}
                    </div>
                  </div>
                )}
                <div style={dockGroupLabel}>{t('live_dock.group_run') || 'Run'}</div>
                <div data-live-dock-run-grid="true" onKeyDown={event => handleDockGroupArrowNav(event, 'button:not([disabled])')} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))',gap:6}}>
                  <button type="button" style={{...dockCardStyle,border:'1px solid #a5b4fc',background:'#eef2ff',color:'#3730a3'}} onClick={() => {
                    const adventureVoteOptions = activeView === 'adventure'
                      ? Array.from(new Set((adventureState?.currentScene?.options || [])
                          .map(option => String(typeof option === 'object' && option?.action ? option.action : option || '').replace(/\s+/g, ' ').trim().slice(0, 180))
                          .filter(Boolean))).slice(0, 12)
                      : [];
                    setLivePollPreset({
                      type: 'mcq',
                      prompt: activeView === 'adventure'
                        ? (t('adventure.class_outcome_vote_prompt') || 'Which outcome should the class choose next?')
                        : (t('live_dock.call_vote_prompt') || 'Which outcome should we choose?'),
                      options: adventureVoteOptions.length >= 2 ? adventureVoteOptions.join('\n') : 'Option A\nOption B',
                      afterSubmitMode: 'wait',
                    });
                    setShowLivePollingPanel(true); setShowLiveDock(false);
                  }}>
                    <span aria-hidden="true">🗳️</span>{t('live_dock.call_vote') || 'Vote on outcomes'}
                    <span style={{marginInlineStart:'auto',fontSize:'0.75rem',fontWeight:800,color:'#4f46e5'}}>{activeView === 'adventure' && (adventureState?.currentScene?.options || []).length >= 2 ? (t('live_dock.current_outcomes') || 'current outcomes') : (t('live_dock.edit_choices') || 'edit choices')}</span>
                  </button>
                  <button type="button" style={dockCardStyle} onClick={() => { setLivePollPreset(null); setShowLivePollingPanel(true); setShowLiveDock(false); }}>
                    <span aria-hidden="true">📊</span>{t('live_dock.poll') || 'Poll'}
                  </button>
                  <div style={{...dockCardStyle,cursor:'default',padding:'0.4rem 0.5rem'}}>
                    <label style={{display:'flex',alignItems:'center',gap:8,minHeight:44,flex:1,cursor:'pointer'}}>
                      <input
                        type="checkbox"
                        checked={liveSessionQaEnabled}
                        onChange={(event) => {
                          const enabled = event.target.checked;
                          setLiveSessionQaEnabled(enabled);
                          if (enabled) {
                            setLivePollPreset(null);
                            setShowLivePollingPanel(true);
                            setShowLiveDock(false);
                          }
                        }}
                        aria-label={t('live_dock.moderated_qa') || 'Moderated live Q&A'}
                      />
                      <span aria-hidden="true">❓</span>
                      <span>{t('live_dock.moderated_qa') || 'Moderated live Q&A'}</span>
                      <span style={{fontSize:'0.75rem',fontWeight:800,color:liveSessionQaEnabled?'#15803d':'#475569'}}>{liveSessionQaEnabled ? (t('common.on') || 'on') : (t('common.off') || 'off')}</span>
                    </label>
                    {liveSessionQaEnabled && <button type="button" onClick={() => { setLivePollPreset(null); setShowLivePollingPanel(true); setShowLiveDock(false); }} aria-label={t('live_dock.moderate_qa') || 'Open Q&A moderation'} style={{minHeight:44,border:'1px solid #7dd3fc',borderRadius:6,background:'#f0f9ff',color:'#075985',padding:'0.3rem 0.6rem',fontSize:'0.75rem',fontWeight:900,cursor:'pointer'}}>{t('live_dock.moderate') || 'Moderate'}</button>}
                  </div>
                  <button type="button" style={dockCardStyle} onClick={() => {
                    setLivePollPreset({
                      type: 'rating',
                      prompt: t('live_dock.quick_check_prompt') || 'How is this landing for you right now?',
                      ratingMin: 1, ratingMax: 3,
                      ratingLabels: (t('live_dock.quick_check_labels') || '1 = Confused\n2 = Okay\n3 = Ready'),
                      afterSubmitMode: 'dismiss',
                    });
                    setShowLivePollingPanel(true); setShowLiveDock(false);
                  }}>
                    <span aria-hidden="true">⚡</span>{t('live_dock.quick_check') || 'Check understanding'}
                  </button>
                  <button type="button" style={dockCardStyle} onClick={() => {
                    setLivePollPreset({
                      type: 'wordcloud',
                      prompt: t('live_dock.word_cloud_prompt') || 'What word or short phrase best captures your thinking?',
                      afterSubmitMode: 'wait',
                    });
                    setShowLivePollingPanel(true); setShowLiveDock(false);
                  }}>
                    <span aria-hidden="true">☁️</span>{t('live_dock.word_cloud') || 'Word Cloud'}
                  </button>
                  <button type="button" style={dockCardStyle} onClick={() => {
                    setLivePollPreset({
                      type: 'freetext',
                      prompt: t('live_dock.feedback_response_prompt') || 'Explain your thinking using evidence from the lesson.',
                      afterSubmitMode: 'wait',
                      feedbackEnabled: true,
                      feedbackCriteria: t('live_dock.feedback_response_criteria') || 'Identify one accurate idea, explain it clearly, and support it with relevant evidence.',
                      feedbackAudienceMode: 'class',
                    });
                    setShowLivePollingPanel(true); setShowLiveDock(false);
                  }}>
                    <span aria-hidden="true">✍️</span>{t('live_dock.feedback_response') || 'Feedback Response'}
                  </button>
                  <button type="button" style={dockCardStyle} onClick={() => { setPictionaryPreparedInteraction(null); setPictionaryInitialMode('pictionary'); setShowPictionaryHost(true); setShowLiveDock(false); }}>
                    <span aria-hidden="true">🎨</span>{t('pictionary.button') || 'Concept Pictionary'}
                  </button>
                  <button type="button" style={dockCardStyle} onClick={() => { setPictionaryPreparedInteraction(null); setPictionaryInitialMode('sketch'); setShowPictionaryHost(true); setShowLiveDock(false); }}>
                    <span aria-hidden="true">✏️</span>{t('live_dock.sketch_response') || 'Sketch Response'}
                  </button>
                </div>
                <div style={dockGroupLabel}>{t('live_dock.group_guide') || 'Guide'}</div>
                <div data-live-dock-guide-grid="true" onKeyDown={event => handleDockGroupArrowNav(event, 'button:not([disabled])')} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))',gap:6}}>
                  <button type="button" disabled={!generatedContent} style={{...dockCardStyle,opacity:generatedContent?1:0.55,cursor:generatedContent?'pointer':'not-allowed'}} onClick={() => { if (!generatedContent) return; setShowLiveDock(false); handleSetIsZenModeToTrue(); }}>
                    <span aria-hidden="true">🖥️</span>{t('live_dock.focus_display') || 'Present to class'}
                    <span style={{marginInlineStart:'auto',fontSize:'0.75rem',fontWeight:700,color:'#1d4ed8'}}>{t('live_dock.current_view') || 'current view'}</span>
                  </button>
                  <button type="button" style={dockCardStyle} onClick={() => { setShowLiveDock(false); handleSetShowStudyTimerModalToTrue(); }}>
                    <span aria-hidden="true">⏱️</span>{t('a11y.task_timer') || 'Class timer'}
                    {isStudyTimerRunning ? <span style={{marginInlineStart:'auto',fontSize:'0.75rem',fontWeight:800,color:'#15803d',fontVariantNumeric:'tabular-nums'}}>{formatTime(studyTimeLeft)}</span> : null}
                  </button>
                  <button type="button" role="switch" aria-checked={Boolean(sessionData && sessionData.mode === 'sync')} style={dockCardStyle} onClick={() => toggleSessionMode()}>
                    <span aria-hidden="true">{sessionData && sessionData.mode === 'sync' ? '🧑‍🏫' : '\uD83C\uDF92'}</span>
                    {(sessionData && sessionData.mode === 'sync') ? (t('session.teacher_paced') || 'Teacher-led') : (t('session.student_paced') || 'Student-paced')}
                    <span style={{marginInlineStart:'auto',fontSize:'0.75rem',fontWeight:700,color:'#1d4ed8'}}>{t('live_dock.toggle') || 'toggle'}</span>
                  </button>
                </div>
                <div data-live-dock-culture-grid="true" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(300px, 1fr))',gap:12,alignItems:'start'}}>
                <div style={{minWidth:0}}>
                <details data-live-dock-recognize-details="true" open={Boolean(havenRecognitionConfig.enabled || havenRewardReceipt || showHavenRewardAudit) || undefined} style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:9,padding:'0.35rem 0.45rem'}}>
                  <summary style={{minHeight:44,display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,cursor:'pointer',fontSize:'0.72rem',fontWeight:900,color:'#14532d',letterSpacing:'0.02em'}}>
                    <span><span aria-hidden="true">🌿 </span>{t('live_dock.group_recognize') || 'Recognize'}</span>
                    <span style={{fontSize:'0.65rem',fontWeight:800,color:havenRecognitionConfig.enabled?'#15803d':'#475569'}}>{havenRecognitionConfig.enabled ? (t('common.on') || 'on') : (t('common.off') || 'off')}</span>
                  </summary>
                <div style={{display:'grid',gridTemplateColumns:'1fr auto',gap:6,paddingTop:'0.3rem'}}>
                  <div style={{gridColumn:'1 / -1',display:'grid',gridTemplateColumns:havenRecognitionConfig.enabled?'1fr auto':'1fr',gap:6,padding:'0.4rem',borderRadius:7,background:'white',border:'1px solid #86efac'}}>
                    <button type="button" role="switch" aria-checked={Boolean(havenRecognitionConfig.enabled)} disabled={havenConfigBusy || havenRewardBusy} onClick={() => handleUpdateHavenRecognitionConfig({ enabled: !havenRecognitionConfig.enabled })} style={{minHeight:44,display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,border:'none',background:'transparent',padding:0,color:'#14532d',fontSize:'0.7rem',fontWeight:900,cursor:havenConfigBusy?'wait':'pointer'}}>
                      <span>{havenRecognitionConfig.enabled ? (t('allohaven.recognition_enabled') || 'Recognition enabled') : (t('allohaven.recognition_off') || 'Recognition off')}</span>
                      <span aria-hidden="true" style={{width:30,height:17,borderRadius:999,background:havenRecognitionConfig.enabled?'#16a34a':'#cbd5e1',padding:2,display:'flex',justifyContent:havenRecognitionConfig.enabled?'flex-end':'flex-start'}}><span style={{width:13,height:13,borderRadius:'50%',background:'white',display:'block'}}></span></span>
                    </button>
                    <label hidden={!havenRecognitionConfig.enabled} style={{display:havenRecognitionConfig.enabled?'flex':'none',alignItems:'center',gap:4,fontSize:'0.75rem',fontWeight:800,color:'#166534'}}>
                      {t('allohaven.session_cap') || 'Session cap'}
                      <select value={havenRecognitionConfig.perStudentTokenCap} disabled={!havenRecognitionConfig.enabled || havenConfigBusy || havenRewardBusy} onChange={(event) => handleUpdateHavenRecognitionConfig({ perStudentTokenCap: Number(event.target.value) })} aria-label={t('allohaven.token_cap_aria') || 'AlloHaven per-student session token cap'} style={{minHeight:44,border:'1px solid #86efac',borderRadius:6,background:'white',color:'#14532d',padding:'0.25rem 0.4rem',fontSize:'0.75rem'}}>
                        {ALLOHAVEN_RECOGNITION_CAPS.map(cap => <option key={cap} value={cap}>{cap}</option>)}
                      </select>
                    </label>
                    <p style={{gridColumn:'1 / -1',margin:0,fontSize:'0.75rem',lineHeight:1.35,color:'#4d7c0f'}}>{havenRecognitionConfig.enabled ? ((_alloW2T("live_dock.ui.each_student_can_receive_up_to", "Each student can receive up to") + " ") + havenRecognitionConfig.perStudentTokenCap + (" " + _alloW2T("live_dock.ui.tokens_in_this_session", "tokens in this session."))) : _alloW2T("live_dock.ui.opt_in_to_use_recognition_in", "Opt in to use recognition in this session. It remains off by default.")}</p>
                  </div>
                  <label hidden={!havenRecognitionConfig.enabled} style={{display:havenRecognitionConfig.enabled?'flex':'none',flexDirection:'column',gap:3,fontSize:'0.75rem',fontWeight:800,color:'#166534'}}>
                    {t('allohaven.positive_progress') || 'Positive progress'}
                    <select
                      value={havenRewardReasonId}
                      onChange={(event) => setHavenRewardReasonId(event.target.value)}
                      disabled={!havenRecognitionConfig.enabled || havenConfigBusy || havenRewardBusy}
                      aria-label={t('allohaven.reason_aria') || 'AlloHaven recognition reason'}
                      style={{minHeight:44,minWidth:0,width:'100%',border:'1px solid #86efac',borderRadius:6,background:'white',color:'#14532d',padding:'0.3rem 0.45rem',fontSize:'0.72rem'}}
                    >
                      {ALLOHAVEN_CLASSROOM_REWARD_REASONS.filter(reason => reason.id !== 'group_goal').map(reason => (
                        <option key={reason.id} value={reason.id}>{reason.label}</option>
                      ))}
                    </select>
                  </label>
                  <label hidden={!havenRecognitionConfig.enabled} style={{display:havenRecognitionConfig.enabled?'flex':'none',flexDirection:'column',gap:3,fontSize:'0.75rem',fontWeight:800,color:'#166534'}}>
                    {t('allohaven.tokens_label') || 'Tokens'}
                    <select
                      value={havenRewardAmount}
                      onChange={(event) => setHavenRewardAmount(Number(event.target.value) === 2 ? 2 : 1)}
                      disabled={!havenRecognitionConfig.enabled || havenConfigBusy || havenRewardBusy}
                      aria-label={t('allohaven.token_amount_aria') || 'AlloHaven token amount'}
                      style={{minHeight:44,border:'1px solid #86efac',borderRadius:6,background:'white',color:'#14532d',padding:'0.3rem 0.45rem',fontSize:'0.72rem'}}
                    >
                      <option value={1}>+1</option>
                      <option value={2}>+2</option>
                    </select>
                  </label>
                  <p hidden={!havenRecognitionConfig.enabled} style={{display:havenRecognitionConfig.enabled?'block':'none',gridColumn:'1 / -1',margin:0,fontSize:'0.75rem',lineHeight:1.35,color:'#3f6212'}}>{_alloW2T("live_dock.ui.choose_a_reason_then_use_the", "Choose a reason, then use the leaf button beside a student. Awards are private; no behavior notes are synced.")}</p>
                  <div hidden={!havenRecognitionConfig.enabled} style={{gridColumn:'1 / -1',display:havenRecognitionConfig.enabled?'flex':'none',flexWrap:'wrap',gap:5}}>
                    <button
                      type="button"
                      disabled={!havenRecognitionConfig.enabled || havenConfigBusy || havenRewardBusy || Object.keys(rosterEntries).length === 0}
                      onClick={() => handleRecognizeStudents(Object.keys(rosterEntries), 'students')}
                      aria-label={(_alloW2T("live_dock.ui.recognize_all_connected_students_with", "Recognize all connected students with") + " ") + havenRewardAmount + (" " + _alloW2T("live_dock.ui.allohaven_token", "AlloHaven token")) + (havenRewardAmount === 1 ? '' : 's') + (" " + _alloW2T("live_dock.ui.each", "each"))}
                      style={{minHeight:44,border:'1px solid #15803d',borderRadius:7,background:'#166534',color:'white',padding:'0.3rem 0.6rem',fontSize:'0.75rem',fontWeight:800,cursor:havenRewardBusy?'wait':(!havenRecognitionConfig.enabled||havenConfigBusy||Object.keys(rosterEntries).length===0?'not-allowed':'pointer'),opacity:(!havenRecognitionConfig.enabled||havenConfigBusy||havenRewardBusy||Object.keys(rosterEntries).length===0)?0.55:1}}
                    >
                      {havenRewardBusy ? (t('common.sending') || 'Sending…') : ('🌿 ' + (t('allohaven.recognize_class') || 'Recognize class'))}
                    </button>
                    {Object.entries((sessionData && sessionData.groups) || {}).map(([groupId, group]) => {
                      const groupUids = Object.keys(rosterEntries).filter(uid => rosterEntries[uid] && rosterEntries[uid].groupId === groupId);
                      if (!groupUids.length) return null;
                      const groupLabel = (group && group.name) || 'Group';
                      return (
                        <button
                          key={'haven-group-' + groupId}
                          type="button"
                          disabled={!havenRecognitionConfig.enabled || havenConfigBusy || havenRewardBusy}
                          onClick={() => handleRecognizeStudents(groupUids, 'students in ' + groupLabel)}
                          aria-label={(_alloW2T("live_dock.ui.recognize", "Recognize") + " ") + groupLabel + (" " + _alloW2T("live_dock.ui.group", "group,") + " ") + groupUids.length + (" " + _alloW2T("live_dock.ui.students_with", "students, with") + " ") + havenRewardAmount + (" " + _alloW2T("live_dock.ui.allohaven_token", "AlloHaven token")) + (havenRewardAmount === 1 ? '' : 's') + (" " + _alloW2T("live_dock.ui.each", "each"))}
                          style={{minHeight:44,border:'1px solid #86efac',borderRadius:7,background:'white',color:'#166534',padding:'0.3rem 0.6rem',fontSize:'0.75rem',fontWeight:800,cursor:havenRewardBusy?'wait':(!havenRecognitionConfig.enabled||havenConfigBusy?'not-allowed':'pointer'),opacity:(!havenRecognitionConfig.enabled||havenConfigBusy||havenRewardBusy)?0.55:1}}
                        >
                          {groupLabel + ' (' + groupUids.length + ')'}
                        </button>
                      );
                    })}
                  </div>
                  {havenRewardReceipt ? (
                    <div role="status" aria-live="polite" aria-atomic="true" style={{gridColumn:'1 / -1',padding:'0.38rem 0.45rem',borderRadius:7,background:havenRewardReceipt.partial?'#fffbeb':'#dcfce7',border:'1px solid '+(havenRewardReceipt.partial?'#fde68a':'#86efac'),fontSize:'0.75rem',lineHeight:1.4,color:havenRewardReceipt.partial?'#92400e':'#14532d'}}>
                      <strong>{havenRewardReceipt.partial ? _alloW2T("live_dock.ui.partial_delivery", "Partial delivery") : _alloW2T("live_dock.ui.last_delivery_confirmed", "Last delivery confirmed")}</strong>
                      {' · ' + havenRewardReceipt.count + ' ' + havenRewardReceipt.scopeLabel}
                      {' · +' + havenRewardReceipt.amount + (" " + _alloW2T("live_dock.ui.each_2", "each ·") + " ") + havenRewardReceipt.reasonLabel}
                      {havenRewardReceipt.skippedCount ? ' · ' + havenRewardReceipt.skippedCount + (" " + _alloW2T("live_dock.ui.skipped_at_session_cap", "skipped at session cap")) : ''}
                      {(() => { const _rd = Number.isFinite(Number(havenRewardReceipt.at)) ? new Date(Number(havenRewardReceipt.at)) : null; return _rd && !Number.isNaN(_rd.getTime()) ? (' · ' + _rd.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})) : ''; })()}
                    </div>
                  ) : null}
                  {Array.isArray(recentHavenRecognition) && recentHavenRecognition.length > 0 ? (
                    <div style={{gridColumn:'1 / -1'}}>
                      <button
                        type="button"
                        onClick={() => setShowHavenRewardAudit(value => !value)}
                        aria-expanded={showHavenRewardAudit}
                        aria-controls="allohaven-recognition-delivery-audit"
                        style={{minHeight:44,width:'100%',display:'flex',justifyContent:'space-between',alignItems:'center',border:'none',background:'transparent',padding:'0.15rem 0',fontSize:'0.75rem',fontWeight:800,color:'#166534',cursor:'pointer'}}
                      >
                        <span>{_alloW2T("live_dock.ui.recent_private_deliveries", "Recent private deliveries (")}{recentHavenRecognition.length})</span>
                        <span aria-hidden="true">{showHavenRewardAudit ? '▴' : '▾'}</span>
                      </button>
                      {showHavenRewardAudit ? (
                        <ol id="allohaven-recognition-delivery-audit" aria-label={t('allohaven.recent_deliveries_aria') || 'Recent private AlloHaven recognition deliveries'} style={{listStyle:'none',margin:'0.3rem 0 0',padding:0,display:'flex',flexDirection:'column',gap:3,maxHeight:130,overflowY:'auto'}}>
                          {recentHavenRecognition.map(event => {
                            const hasValidAt = Number.isFinite(Number(event.at));
                            const rawDate = hasValidAt ? new Date(Number(event.at)) : null;
                            const eventDate = rawDate && !Number.isNaN(rawDate.getTime()) ? rawDate : null;
                            return (
                            <li key={event.id} style={{display:'grid',gridTemplateColumns:'1fr auto',gap:4,padding:'0.3rem 0.38rem',borderRadius:6,background:'white',border:'1px solid #bbf7d0',fontSize:'0.75rem',color:'#365314'}}>
                              <span style={{fontWeight:800,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{event.studentName + ' · ' + event.reasonLabel}</span>
                              <span style={{fontWeight:900}}>+{event.amount}</span>
                              {eventDate ? <time dateTime={eventDate.toISOString()} style={{gridColumn:'1 / -1',color:'#475569'}}>{eventDate.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}</time> : null}
                            </li>
                            );
                          })}
                        </ol>
                      ) : null}
                      <p style={{margin:'0.3rem 0 0',fontSize:'0.75rem',lineHeight:1.35,color:'#4d7c0f'}}>{_alloW2T("live_dock.ui.teacher_only_delivery_audit_no_balances", "Teacher-only delivery audit. No balances, rankings, or behavior notes.")}</p>
                    </div>
                  ) : null}
                </div>
                </details>
                </div>
                <div style={{minWidth:0}}>
                {(() => {
                  // Class Goals (docs/GROUP_CONTINGENCY_DESIGN.md, Ring A):
                  // whole-class interdependent contingencies, earn-only,
                  // teacher-observed. "Met" fans out ONE private group_goal
                  // recognition to every connected student through the same
                  // capped path as Recognize. Goal names never leave this
                  // device — students only ever see "Class goal achieved."
                  const goals = normalizeClassGoals(rosterKey && rosterKey.classGoals);
                  const activeGoals = goals.filter(goal => goal.active);
                  const saveGoals = (next) => setRosterKey(prev => ({ ...(prev || { groups: {}, students: {} }), classGoals: next }));
                  const draft = classGoalDraft;
                  const goalBtnDisabled = !havenRecognitionConfig.enabled || havenConfigBusy || havenRewardBusy || Object.keys(rosterEntries).length === 0;
                  return (
                    <details data-live-dock-goals-details="true" open={Boolean(activeGoals.length > 0 || draft || openChecklistGoalId) || undefined} style={{background:'#f0f9ff',border:'1px solid #bae6fd',borderRadius:9,padding:'0.35rem 0.45rem'}}>
                      <summary style={{minHeight:44,display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,cursor:'pointer',fontSize:'0.75rem',fontWeight:900,color:'#0c4a6e',letterSpacing:'0.02em'}}>
                        <span><span aria-hidden="true">🎯 </span>{t('live_dock.group_class_goals') || 'Class Goals'}</span>
                        <span style={{fontSize:'0.75rem',fontWeight:800,color:'#0369a1'}}>{activeGoals.length}</span>
                      </summary>
                    <div style={{display:'flex',flexDirection:'column',gap:6,paddingTop:'0.3rem'}}>
                      <p style={{margin:0,fontSize:'0.75rem',lineHeight:1.35,color:'#0c4a6e'}}>{_alloW2T("live_dock.ui.whole_class_goals_earn_only_goal", "Whole-class goals, earn-only. Goal names stay on this device; students privately receive “Class goal achieved.”")}{!havenRecognitionConfig.enabled ? (" " + _alloW2T("live_dock.ui.enable_recognition_above_to_award", "Enable recognition above to award.")) : ''}
                      </p>
                      {activeGoals.map(goal => {
                        const teamUids = resolveClassGoalTeamUids(goal, rosterEntries, rosterKey);
                        const progress = evaluateClassGoalProgress(goal, teamUids, rosterEntries, sessionData);
                        const teamGroupId = goal.team.indexOf('group:') === 0 ? goal.team.slice(6) : '';
                        const teamLabel = goal.team === 'class' ? null
                          : teamGroupId
                            ? (((rosterKey && rosterKey.groups && Object.prototype.hasOwnProperty.call(rosterKey.groups, teamGroupId) && rosterKey.groups[teamGroupId]) || {}).name || 'Group')
                            : 'Pod ' + goal.team.slice(4);
                        const independent = goal.mode === 'independent';
                        const checklistOpen = independent && openChecklistGoalId === goal.id;
                        const markedUids = checklistOpen ? teamUids.filter(uid => checklistMarks[uid]) : [];
                        const awardDisabled = goalBtnDisabled || teamUids.length === 0;
                        return (
                          <div key={goal.id} style={{display:'flex',flexDirection:'column',gap:4,padding:'0.32rem 0.4rem',borderRadius:7,background:'white',border:'1px solid ' + (progress && progress.met ? '#0284c7' : '#bae6fd'),boxShadow:progress && progress.met ? '0 0 0 1px #0284c7' : 'none'}}>
                            <div style={{display:'grid',gridTemplateColumns:'1fr auto auto',gap:5,alignItems:'center'}}>
                              <span style={{fontSize:'0.75rem',fontWeight:800,color:'#0c4a6e',overflow:'hidden',textOverflow:'ellipsis'}}>
                                {goal.label}
                                <span style={{fontWeight:600,color:'#0369a1'}}>
                                  {(teamLabel ? ' · ' + teamLabel : '')
                                    + (independent ? (" " + _alloW2T("live_dock.ui.each_student", "· each student")) : '')
                                    + (goal.allowance && !independent ? (" " + _alloW2T("live_dock.ui.ok_with_up_to", "· ok with up to") + " ") + goal.allowance + ' exception' + (goal.allowance === 1 ? '' : 's') : '')
                                    + (goal.metCount ? (" " + _alloW2T("live_dock.ui.met", "· met ×")) + goal.metCount : '')}
                                </span>
                                {progress ? (
                                  <span style={{display:'block',fontWeight:700,color:progress.met ? '#0369a1' : '#475569'}}>
                                    {progress.label + (progress.met ? (" " + _alloW2T("live_dock.ui.criterion_met_your_call", "· criterion met — your call")) : '')}
                                  </span>
                                ) : null}
                              </span>
                              {independent ? (
                                <button
                                  type="button"
                                  data-live-dock-goal-checklist-toggle={goal.id}
                                  onClick={() => {
                                    if (checklistOpen) { setOpenChecklistGoalId(null); return; }
                                    const seeded = Object.create(null);
                                    teamUids.forEach(uid => { if (uid && uid !== '__proto__' && uid !== 'constructor' && uid !== 'prototype') seeded[uid] = !!(progress && progress.perStudentMet && Object.prototype.hasOwnProperty.call(progress.perStudentMet, uid) && progress.perStudentMet[uid]); });
                                    setChecklistMarks(seeded);
                                    setOpenChecklistGoalId(goal.id);
                                  }}
                                  aria-expanded={checklistOpen}
                                  aria-label={(_alloW2T("live_dock.ui.open_per_student_checklist_for_goal", "Open per-student checklist for goal") + " ") + goal.label}
                                  style={{minHeight:44,border:'1px solid #0369a1',borderRadius:7,background:checklistOpen?'#e0f2fe':'#0369a1',color:checklistOpen?'#0369a1':'white',padding:'0.28rem 0.55rem',fontSize:'0.75rem',fontWeight:800,cursor:'pointer'}}
                                >{_alloW2T("live_dock.ui.checklist", "☑ Checklist")}</button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={awardDisabled}
                                  onClick={() => handleAwardClassGoal(goal.id)}
                                  title={havenRecognitionConfig.enabled ? _alloW2T("live_dock.ui.criterion_met_privately_award", "Criterion met — privately award +") + goal.tokens + (" " + _alloW2T("live_dock.ui.allohaven_token", "AlloHaven token")) + (goal.tokens === 1 ? '' : 's') + (" " + _alloW2T("live_dock.ui.to_each_student_on_this_team", "to each student on this team.")) : _alloW2T("live_dock.ui.enable_recognition_above_first", "Enable recognition above first.")}
                                  aria-label={(_alloW2T("live_dock.ui.goal_met", "Goal met:") + " ") + goal.label + (" " + _alloW2T("live_dock.ui.award", "— award") + " ") + goal.tokens + (" " + _alloW2T("live_dock.ui.token", "token")) + (goal.tokens === 1 ? '' : 's') + (" " + _alloW2T("live_dock.ui.to_each_of", "to each of") + " ") + teamUids.length + (" " + _alloW2T("live_dock.ui.students", "students"))}
                                  style={{minHeight:44,border:'1px solid #0369a1',borderRadius:7,background:'#0369a1',color:'white',padding:'0.28rem 0.55rem',fontSize:'0.75rem',fontWeight:800,cursor:awardDisabled?'not-allowed':'pointer',opacity:awardDisabled?0.55:1}}
                                >{_alloW2T("live_dock.ui.met_2", "🎯 Met · +")}{goal.tokens}
                                </button>
                              )}
                              <button
                                type="button"
                                data-live-dock-remove-goal={goal.id}
                                onClick={() => {
                                  if (confirmRemoveGoalId !== goal.id) { setConfirmRemoveGoalId(goal.id); return; }
                                  setConfirmRemoveGoalId('');
                                  saveGoals(goals.filter(item => item.id !== goal.id));
                                  if (openChecklistGoalId === goal.id) setOpenChecklistGoalId(null);
                                }}
                                onBlur={() => { if (confirmRemoveGoalId === goal.id) setConfirmRemoveGoalId(''); }}
                                aria-label={confirmRemoveGoalId === goal.id ? ((_alloW2T("live_dock.ui.confirm_remove_goal", "Confirm remove goal") + " ") + goal.label) : ((_alloW2T("live_dock.ui.remove_goal", "Remove goal") + " ") + goal.label)}
                                style={{minWidth:44,minHeight:44,border:confirmRemoveGoalId === goal.id ? '1px solid #dc2626' : 'none',borderRadius:6,background:confirmRemoveGoalId === goal.id ? '#fee2e2' : 'transparent',color:confirmRemoveGoalId === goal.id ? '#b91c1c' : '#475569',fontSize:confirmRemoveGoalId === goal.id ? '0.62rem' : '0.72rem',fontWeight:900,cursor:'pointer',padding:confirmRemoveGoalId === goal.id ? '0.2rem 0.45rem' : '0.15rem 0.3rem'}}
                              >{confirmRemoveGoalId === goal.id ? _alloW2T("live_dock.ui.remove", "Remove?") : '✕'}</button>
                            </div>
                            {checklistOpen ? (
                              <div data-live-dock-goal-checklist={goal.id} style={{display:'flex',flexDirection:'column',gap:4,paddingTop:2,borderTop:'1px dashed #bae6fd'}}>
                                <p style={{margin:0,fontSize:'0.75rem',color:'#0369a1'}}>
                                  {progress ? _alloW2T("live_dock.ui.pre_checked_from_live_progress_adjust", "Pre-checked from live progress — adjust before awarding.") : _alloW2T("live_dock.ui.mark_each_student_who_met_this", "Mark each student who met this goal.")}
                                </p>
                                <div data-live-dock-goal-checklist-items="true" onKeyDown={event => handleDockGroupArrowNav(event, 'button[role="checkbox"]:not([disabled])')} style={{display:'flex',flexWrap:'wrap',gap:4}}>
                                  {teamUids.map(uid => {
                                    const marked = !!checklistMarks[uid];
                                    const sName = (rosterEntries[uid] && rosterEntries[uid].name) || 'Student';
                                    return (
                                      <button
                                        key={goal.id + '-' + uid}
                                        type="button"
                                        role="checkbox"
                                        aria-checked={marked}
                                        aria-label={sName + (marked ? (" " + _alloW2T("live_dock.ui.marked_as_met", "— marked as met")) : (" " + _alloW2T("live_dock.ui.not_marked", "— not marked")))}
                                        onClick={() => setChecklistMarks(prev => ({ ...prev, [uid]: !prev[uid] }))}
                                        style={{minHeight:44,border:'1px solid ' + (marked ? '#0369a1' : '#cbd5e1'),borderRadius:999,background:marked?'#e0f2fe':'white',color:marked?'#0c4a6e':'#475569',padding:'0.25rem 0.6rem',fontSize:'0.75rem',fontWeight:800,cursor:'pointer'}}
                                      >{(marked ? '☑ ' : '☐ ') + sName}</button>
                                    );
                                  })}
                                  {teamUids.length === 0 ? <span style={{fontSize:'0.75rem',color:'#475569',fontStyle:'italic'}}>{_alloW2T("live_dock.ui.no_connected_students_on_this_team", "No connected students on this team.")}</span> : null}
                                </div>
                                <button
                                  type="button"
                                  disabled={goalBtnDisabled || markedUids.length === 0}
                                  onClick={() => { handleAwardIndependentGoal(goal.id, markedUids); setOpenChecklistGoalId(null); }}
                                  aria-label={(_alloW2T("live_dock.ui.award_2", "Award") + " ") + goal.tokens + (" " + _alloW2T("live_dock.ui.token", "token")) + (goal.tokens === 1 ? '' : 's') + (" " + _alloW2T("live_dock.ui.to_each_of", "to each of") + " ") + markedUids.length + (" " + _alloW2T("live_dock.ui.marked_students", "marked students"))}
                                  style={{minHeight:44,alignSelf:'flex-end',border:'1px solid #0369a1',borderRadius:7,background:'#0369a1',color:'white',padding:'0.26rem 0.6rem',fontSize:'0.75rem',fontWeight:800,cursor:(goalBtnDisabled || markedUids.length === 0)?'not-allowed':'pointer',opacity:(goalBtnDisabled || markedUids.length === 0)?0.55:1}}
                                >{_alloW2T("live_dock.ui.award_3", "🎯 Award")} {markedUids.length} · +{goal.tokens} {_alloW2T("live_dock.ui.each", "each")}</button>
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                      {activeGoals.length === 0 && !draft ? (
                        <p style={{margin:0,fontSize:'0.75rem',color:'#475569',fontStyle:'italic'}}>{_alloW2T("live_dock.ui.no_class_goals_yet_add_one", "No class goals yet — add one to recognize whole-class accomplishments.")}</p>
                      ) : null}
                      {draft ? (
                        <div data-live-dock-class-goal-draft="true" style={{display:'flex',flexDirection:'column',gap:4,padding:'0.4rem',borderRadius:7,background:'white',border:'1px solid #bae6fd'}}>
                          <label style={{display:'flex',flexDirection:'column',gap:2,fontSize:'0.75rem',fontWeight:800,color:'#0c4a6e'}}>{_alloW2T("live_dock.ui.starting_point", "Starting point")}<select
                              value={draft.templateId}
                              onChange={(event) => {
                                const template = CLASS_GOAL_TEMPLATES.find(item => item.id === event.target.value) || CLASS_GOAL_TEMPLATES[0];
                                setClassGoalDraft({ ...draft, templateId: template.id, label: template.id === 'custom' ? '' : template.label });
                              }}
                              aria-label={t('class_goals.template_aria') || 'Class goal starting template'}
                              style={{minHeight:44,border:'1px solid #bae6fd',borderRadius:6,background:'white',color:'#0c4a6e',padding:'0.25rem 0.45rem',fontSize:'0.75rem'}}
                            >
                              {CLASS_GOAL_TEMPLATES.map(template => <option key={template.id} value={template.id}>{template.label}</option>)}
                            </select>
                          </label>
                          <label style={{display:'flex',flexDirection:'column',gap:2,fontSize:'0.75rem',fontWeight:800,color:'#0c4a6e'}}>{_alloW2T("live_dock.ui.goal_name_stays_on_this_device", "Goal name (stays on this device)")}<input
                              type="text"
                              value={draft.label}
                              maxLength={80}
                              onChange={(event) => setClassGoalDraft({ ...draft, label: event.target.value })}
                              placeholder={t('class_goals.name_placeholder') || 'e.g., Lined up ready in under 2 minutes'}
                              aria-label={t('class_goals.name_aria') || 'Class goal name, kept on this device only'}
                              style={{minHeight:44,border:'1px solid #bae6fd',borderRadius:6,padding:'0.28rem 0.45rem',fontSize:'0.75rem',color:'#0c4a6e'}}
                            />
                          </label>
                          <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                            <label style={{flex:'1 1 110px',minWidth:0,display:'flex',flexDirection:'column',gap:2,fontSize:'0.75rem',fontWeight:800,color:'#0c4a6e'}}>{_alloW2T("live_dock.ui.how_its_earned", "How it's earned")}<select value={draft.mode} onChange={(event) => setClassGoalDraft({ ...draft, mode: event.target.value === 'independent' ? 'independent' : 'interdependent' })} aria-label={t('class_goals.mode_aria') || 'Whole team together, or each student individually'} style={{minHeight:44,width:'100%',minWidth:0,border:'1px solid #bae6fd',borderRadius:6,background:'white',color:'#0c4a6e',padding:'0.25rem 0.45rem',fontSize:'0.75rem'}}>
                                <option value="interdependent">{_alloW2T("live_dock.ui.team_together", "Team together")}</option>
                                <option value="independent">{_alloW2T("live_dock.ui.each_student_2", "Each student")}</option>
                              </select>
                            </label>
                            <label style={{flex:'1 1 110px',minWidth:0,display:'flex',flexDirection:'column',gap:2,fontSize:'0.75rem',fontWeight:800,color:'#0c4a6e'}}>{_alloW2T("live_dock.ui.team", "Team")}<select
                                value={draft.team}
                                onChange={(event) => setClassGoalDraft({ ...draft, team: event.target.value })}
                                aria-label={t('class_goals.scope_aria') || 'Which students this goal covers'}
                                style={{minHeight:44,width:'100%',minWidth:0,border:'1px solid #bae6fd',borderRadius:6,background:'white',color:'#0c4a6e',padding:'0.25rem 0.45rem',fontSize:'0.75rem'}}
                              >
                                <option value="class">{_alloW2T("live_dock.ui.whole_class", "Whole class")}</option>
                                {Object.keys((rosterKey && rosterKey.groups) || {}).map(gid => (
                                  <option key={'goal-team-' + gid} value={'group:' + gid}>{(rosterKey.groups[gid] && rosterKey.groups[gid].name) || _alloW2T("live_dock.ui.group_2", "Group")}</option>
                                ))}
                                {(() => {
                                  const SC = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.SeatingChart;
                                  if (!SC || typeof SC.listPods !== 'function') return null;
                                  let pods = [];
                                  try { pods = SC.listPods(rosterKey); } catch(_) { pods = []; }
                                  return pods.map(pod => <option key={'goal-pod-' + pod.index} value={'pod:' + pod.index}>{pod.label}</option>);
                                })()}
                              </select>
                            </label>
                          </div>
                          {(!(typeof window !== 'undefined' && window.AlloModules && window.AlloModules.SeatingChart) && rosterKey && rosterKey.seating) ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (typeof window !== 'undefined' && typeof window.__alloLazySeatingChart === 'function') { try { window.__alloLazySeatingChart(); } catch(_) {} }
                                if (seatingTimerRef.current) clearTimeout(seatingTimerRef.current);
                                seatingTimerRef.current = setTimeout(() => setClassGoalDraft(current => current ? { ...current } : current), 900);
                              }}
                              style={{minHeight:44,alignSelf:'flex-start',border:'1px dashed #7dd3fc',borderRadius:6,background:'white',color:'#0369a1',padding:'0.25rem 0.55rem',fontSize:'0.75rem',fontWeight:800,cursor:'pointer'}}
                            >{_alloW2T("live_dock.ui.load_seating_pods_as_teams", "Load seating pods as teams…")}</button>
                          ) : null}
                          <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                            <label style={{flex:'1 1 90px',minWidth:0,display:'flex',flexDirection:'column',gap:2,fontSize:'0.75rem',fontWeight:800,color:'#0c4a6e'}}>{_alloW2T("live_dock.ui.tokens", "Tokens")}<select value={draft.tokens} onChange={(event) => setClassGoalDraft({ ...draft, tokens: Number(event.target.value) === 2 ? 2 : 1 })} aria-label={t('class_goals.tokens_aria') || 'Tokens awarded per student when this goal is met'} style={{minHeight:44,width:'100%',minWidth:0,border:'1px solid #bae6fd',borderRadius:6,background:'white',color:'#0c4a6e',padding:'0.25rem 0.45rem',fontSize:'0.75rem'}}>
                                <option value={1}>+1</option>
                                <option value={2}>+2</option>
                              </select>
                            </label>
                            <label style={{flex:'1 1 90px',minWidth:0,display:'flex',flexDirection:'column',gap:2,fontSize:'0.75rem',fontWeight:800,color:'#0c4a6e'}} title={t('class_goals.allowance_help') || 'Good Behavior Game-style allowance: the goal still counts as met with up to this many exceptions. No student is ever named as the exception.'}>{_alloW2T("live_dock.ui.allowance", "Allowance")}<select value={draft.allowance} onChange={(event) => setClassGoalDraft({ ...draft, allowance: Math.max(0, Math.min(5, Number(event.target.value) || 0)) })} aria-label={t('class_goals.allowance_aria') || 'Exceptions allowed while still meeting the goal'} style={{minHeight:44,width:'100%',minWidth:0,border:'1px solid #bae6fd',borderRadius:6,background:'white',color:'#0c4a6e',padding:'0.25rem 0.45rem',fontSize:'0.75rem'}}>
                                {[0,1,2,3,4,5].map(n => <option key={n} value={n}>{n === 0 ? _alloW2T("live_dock.ui.none", "None") : (_alloW2T("live_dock.ui.up_to", "Up to") + " ") + n}</option>)}
                              </select>
                            </label>
                          </div>
                          <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                            <label style={{flex:'1.4 1 120px',minWidth:0,display:'flex',flexDirection:'column',gap:2,fontSize:'0.75rem',fontWeight:800,color:'#0c4a6e'}} title={t('class_goals.criteria_help') || 'App-tracked criteria show live progress and prompt you when met. Awarding is always your tap, never automatic.'}>{_alloW2T("live_dock.ui.progress_signal", "Progress signal")}<select
                                value={draft.trackedMetric}
                                onChange={(event) => {
                                  const metric = event.target.value;
                                  setClassGoalDraft({ ...draft, trackedMetric: metric, trackedThreshold: metric === 'xp_total' ? 500 : 1 });
                                }}
                                aria-label={t('class_goals.criteria_aria') || 'Optional app-tracked progress signal for this goal'}
                                style={{minHeight:44,border:'1px solid #bae6fd',borderRadius:6,background:'white',color:'#0c4a6e',padding:'0.25rem 0.45rem',fontSize:'0.75rem'}}
                              >
                                <option value="none">{_alloW2T("live_dock.ui.teacher_observed_none", "Teacher observed (none)")}</option>
                                <option value="xp_total">{_alloW2T("live_dock.ui.team_session_xp_reaches", "Team session XP reaches…")}</option>
                                <option value="responded_each">{_alloW2T("live_dock.ui.everyone_responds", "Everyone responds ≥…")}</option>
                              </select>
                            </label>
                            {draft.trackedMetric !== 'none' ? (
                              <label style={{flex:0.6,display:'flex',flexDirection:'column',gap:2,fontSize:'0.75rem',fontWeight:800,color:'#0c4a6e'}}>
                                {draft.trackedMetric === 'xp_total' ? 'XP' : _alloW2T("live_dock.ui.responses", "Responses")}
                                <input
                                  type="number"
                                  min={1}
                                  max={1000000}
                                  value={draft.trackedThreshold}
                                  onChange={(event) => setClassGoalDraft({ ...draft, trackedThreshold: Math.max(1, Math.min(1000000, Math.floor(Number(event.target.value) || 1))) })}
                                  aria-label={draft.trackedMetric === 'xp_total' ? _alloW2T("live_dock.ui.xp_threshold_for_this_goal", "XP threshold for this goal") : _alloW2T("live_dock.ui.responses_required_per_student", "Responses required per student")}
                                  style={{minHeight:44,border:'1px solid #bae6fd',borderRadius:6,padding:'0.25rem 0.45rem',fontSize:'0.75rem',color:'#0c4a6e'}}
                                />
                              </label>
                            ) : null}
                          </div>
                          <div style={{display:'flex',gap:6,justifyContent:'flex-end'}}>
                            <button type="button" onClick={() => setClassGoalDraft(null)} style={{minHeight:44,border:'1px solid #cbd5e1',borderRadius:7,background:'white',color:'#475569',padding:'0.26rem 0.65rem',fontSize:'0.75rem',fontWeight:800,cursor:'pointer'}}>{_alloW2T("live_dock.ui.cancel", "Cancel")}</button>
                            <button
                              type="button"
                              disabled={!draft.label.trim()}
                              onClick={() => {
                                const label = draft.label.trim().slice(0, 80);
                                if (!label) return;
                                if (goals.length >= 20) {
                                  if (typeof addToast === 'function') addToast(t('live_dock.class_goals_limit') || 'You have reached the 20 class-goal limit. Remove an older goal before adding a new one.', 'info');
                                  return;
                                }
                                const requestedGroupId = typeof draft.team === 'string' && draft.team.indexOf('group:') === 0 ? draft.team.slice(6) : '';
                                const goalTeam = requestedGroupId && !(rosterKey && rosterKey.groups && Object.prototype.hasOwnProperty.call(rosterKey.groups, requestedGroupId) && rosterKey.groups[requestedGroupId])
                                  ? 'class' : draft.team;
                                const goal = normalizeClassGoal({
                                  id: 'goal-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
                                  label,
                                  templateId: draft.templateId,
                                  tokens: draft.tokens,
                                  allowance: draft.allowance,
                                  mode: draft.mode,
                                  team: goalTeam,
                                  tracked: draft.trackedMetric !== 'none' ? { metric: draft.trackedMetric, threshold: draft.trackedThreshold } : null,
                                  active: true,
                                });
                                if (goal) saveGoals(goals.concat([goal]).slice(0, 20));
                                setClassGoalDraft(null);
                              }}
                              style={{minHeight:44,border:'1px solid #0369a1',borderRadius:7,background:'#0369a1',color:'white',padding:'0.26rem 0.65rem',fontSize:'0.75rem',fontWeight:800,cursor:'pointer',opacity:!draft.label.trim()?0.5:1}}
                            >{_alloW2T("live_dock.ui.add_goal", "Add goal")}</button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          data-live-dock-add-class-goal="true"
                          onClick={() => setClassGoalDraft({ templateId: 'transition_smooth', label: _alloW2T("live_dock.ui.smooth_transition", "Smooth transition"), tokens: 1, allowance: 1, mode: 'interdependent', team: 'class', trackedMetric: 'none', trackedThreshold: 1 })}
                          style={{minHeight:44,alignSelf:'flex-start',border:'1px dashed #7dd3fc',borderRadius:7,background:'white',color:'#0369a1',padding:'0.28rem 0.65rem',fontSize:'0.75rem',fontWeight:800,cursor:'pointer'}}
                        >{_alloW2T("live_dock.ui.add_class_goal", "＋ Add class goal")}</button>
                      )}
                    </div>
                    </details>
                  );
                })()}
                </div>
                </div>
                {(() => {
                  // Students: delivery status (which resource each student is
                  // actually viewing vs their target) + per-student push of the
                  // teacher's currently open resource. Precedence for target:
                  // individual > group > class (sync mode only for class).
                  const studentUids = Object.keys(rosterEntries);
                  if (studentUids.length === 0) return null;
                  const titleFor = (id) => {
                    if (!id) return null;
                    const h = (history || []).find(x => x && x.id === id);
                    return h ? (h.title || getDefaultTitle(h.type)) : null;
                  };
                  const targetFor = (entry) => resolveLiveStudentResourceTarget({
                    entry,
                    groups: sessionData && sessionData.groups,
                    currentResourceId: sessionData && sessionData.currentResourceId,
                    sessionMode: sessionData && sessionData.mode,
                  });
                  const canPushCurrent = !!(generatedContent && generatedContent.id && _alloStudentSafeResources([generatedContent]).length > 0);
                  const rows = studentUids
                    .map(uid => ({ uid, entry: rosterEntries[uid] || {} }))
                    .sort((a, b) => String(a.entry.name || '').localeCompare(String(b.entry.name || '')));
                  const enrichedRows = rows.map(({ uid, entry }) => {
                    const target = targetFor(entry);
                    const targetId = target && target.resourceId;
                    const targetAt = target ? Number(target.resourceAt) : NaN;
                    const viewing = entry.viewingResourceId || null;
                    const assigned = !!(targetId && Number.isFinite(targetAt) && targetAt > 0);
                    const hasAssignmentAck = Object.prototype.hasOwnProperty.call(entry, 'viewingResourceAt');
                    const onTarget = !!(targetId && viewing === targetId && (!assigned
                      || (hasAssignmentAck
                        ? Number(entry.viewingResourceAt) === targetAt
                        : Number(entry.viewingAt) >= targetAt)));
                    const deliveryStatusMatches = assigned && Number(entry.viewingResourceAt) === targetAt;
                    const deliveryStatus = deliveryStatusMatches ? entry.viewingResourceStatus : null;
                    const presenceState = classifyLiveRosterPresence({ entry, now: dockNow });
                    const wsAudioState = resolveWordSoundsAudioDeliveryState({ progress: entry.wsProgress, targetAt: assigned ? targetAt : null, now: liveAudioStatusNow });
                    const activeOrganizer = sessionData?.interactiveOrganizer;
                    const rawOrganizerProgress = normalizeLiveOrganizerProgress(entry.organizerProgress);
                    const organizerProgress = rawOrganizerProgress?.status === 'loading' && Date.now() - rawOrganizerProgress.at > 30000 ? { ...rawOrganizerProgress, status: 'failed' } : rawOrganizerProgress;
                    const organizerProgressIsCurrent = !!(activeOrganizer?.activityId && organizerProgress?.activityId === activeOrganizer.activityId);
                    const needsAttention = presenceState.status === 'quiet'
                      || presenceState.status === 'disconnected'
                      || deliveryStatus === 'failed'
                      || (assigned && !onTarget)
                      || Boolean(wsAudioState && wsAudioState.needsAttention)
                      || (organizerProgressIsCurrent && organizerProgress.status === 'failed');
                    return { uid, entry, target, targetId, targetAt, viewing, assigned, onTarget, deliveryStatus, presenceState, wsAudioState, activeOrganizer, organizerProgress, organizerProgressIsCurrent, needsAttention };
                  });
                  const sessionGroupsObj = (sessionData && sessionData.groups && typeof sessionData.groups === 'object') ? sessionData.groups : {};
                  const dockGroupOptions = Object.entries(sessionGroupsObj)
                    .filter(([, g]) => g && typeof g === 'object')
                    .map(([gid, g], idx) => ({ id: gid, name: String(g.name || ((t('groups.group_fallback') || 'Group') + ' ' + (idx + 1))) }))
                    .sort((a, b) => a.name.localeCompare(b.name));
                  const effectiveGroupFilter = selectedGroupFilter === 'all' || selectedGroupFilter === 'unassigned' || (selectedGroupFilter && sessionGroupsObj[selectedGroupFilter]) ? selectedGroupFilter : 'all';
                  const attentionCount = enrichedRows.filter(r => r.needsAttention).length;
                  const effectiveRosterFilter = rosterFilter === 'attention' && attentionCount > 0 ? 'attention' : 'all';
                  const query = rosterSearch.trim().toLowerCase();
                  const visibleRows = enrichedRows.filter(r => {
                    if (effectiveGroupFilter === 'unassigned' && r.entry.groupId && sessionGroupsObj[r.entry.groupId]) return false;
                    if (effectiveGroupFilter !== 'all' && effectiveGroupFilter !== 'unassigned' && r.entry.groupId !== effectiveGroupFilter) return false;
                    if (effectiveRosterFilter === 'attention' && !r.needsAttention) return false;
                    if (query && !String(r.entry.name || 'Student').toLowerCase().includes(query)) return false;
                    return true;
                  });
                  return (
                    <>
                      <div style={dockGroupLabel}>{(t('live_dock.group_students') || 'Students') + ' (' + rows.length + ')'}</div>
                      {rows.length >= 2 && (attentionCount > 0 || rows.length >= 4) && (
                        <div data-live-dock-roster-controls="true" style={{display:'flex',flexWrap:'wrap',alignItems:'center',gap:6,marginBottom:6}}>
                          {attentionCount > 0 && (
                            <div data-live-dock-roster-filter-group="true" role="group" aria-label={t('live_dock.roster_filter_aria') || 'Filter connected students'} onKeyDown={event => handleDockGroupArrowNav(event, 'button:not([disabled])')} style={{display:'flex',flexWrap:'wrap',gap:4}}>
                              <button
                                type="button"
                                data-live-dock-roster-filter="all"
                                aria-pressed={effectiveRosterFilter === 'all'}
                                onClick={() => setRosterFilter('all')}
                                className="focus-visible:ring-2 focus-visible:ring-indigo-600"
                                style={{minHeight:44,padding:'0.25rem 0.6rem',borderRadius:8,fontSize:'0.72rem',fontWeight:800,cursor:'pointer',border:effectiveRosterFilter === 'all' ? '1px solid #3730a3' : '1px solid #cbd5e1',background:effectiveRosterFilter === 'all' ? '#3730a3' : '#ffffff',color:effectiveRosterFilter === 'all' ? '#ffffff' : '#334155'}}
                              >
                                {(t('live_dock.filter_all') || 'All') + ' (' + rows.length + ')'}
                              </button>
                              <button
                                type="button"
                                data-live-dock-roster-filter="attention"
                                aria-pressed={effectiveRosterFilter === 'attention'}
                                onClick={() => setRosterFilter(effectiveRosterFilter === 'attention' ? 'all' : 'attention')}
                                className="focus-visible:ring-2 focus-visible:ring-amber-600"
                                style={{minHeight:44,padding:'0.25rem 0.6rem',borderRadius:8,fontSize:'0.72rem',fontWeight:800,cursor:'pointer',border:effectiveRosterFilter === 'attention' ? '1px solid #92400e' : '1px solid #f59e0b',background:effectiveRosterFilter === 'attention' ? '#92400e' : '#fffbeb',color:effectiveRosterFilter === 'attention' ? '#ffffff' : '#92400e'}}
                              >
                                {(t('live_dock.filter_attention') || 'Needs attention') + ' (' + attentionCount + ')'}
                              </button>
                            </div>
                          )}
                          {rows.length >= 4 && (
                            <div style={{display:'flex',alignItems:'center',gap:4,flex:'1 1 140px',minWidth:0}}>
                              <input
                                type="search"
                                data-live-dock-roster-search="true"
                                value={rosterSearch}
                                onChange={event => setRosterSearch(event.target.value)}
                                onKeyDown={event => {
                                  if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
                                  if (event.key === 'Escape' && rosterSearch) {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    if (event.nativeEvent && typeof event.nativeEvent.stopPropagation === 'function') event.nativeEvent.stopPropagation();
                                    setRosterSearch('');
                                  } else if (event.key === 'ArrowDown') {
                                    const firstControl = resolvedDockRef.current?.querySelector('[data-live-dock-roster-list="true"] button:not([disabled]), [data-live-dock-roster-list="true"] select:not([disabled])');
                                    if (firstControl && typeof firstControl.focus === 'function') {
                                      event.preventDefault();
                                      event.stopPropagation();
                                      try { firstControl.focus(); } catch (_) {}
                                    }
                                  }
                                }}
                                aria-label={t('live_dock.find_student_aria') || 'Find student by codename'}
                                placeholder={t('live_dock.find_student_placeholder') || 'Find student…'}
                                className="focus-visible:ring-2 focus-visible:ring-indigo-600"
                                style={{minHeight:44,width:'100%',minWidth:0,padding:'0.25rem 0.6rem',borderRadius:8,border:'1px solid #cbd5e1',fontSize:'0.75rem',color:'#0f172a',background:'#ffffff'}}
                              />
                              {rosterSearch.trim() && (
                                <button
                                  type="button"
                                  data-live-dock-roster-clear="true"
                                  onClick={event => { const prev = event.currentTarget.previousElementSibling; setRosterSearch(''); try { prev && typeof prev.focus === 'function' && prev.focus(); } catch (_) {} }}
                                  className="focus-visible:ring-2 focus-visible:ring-indigo-600"
                                  style={{minHeight:44,padding:'0.25rem 0.55rem',borderRadius:8,border:'1px solid #cbd5e1',background:'#ffffff',color:'#334155',fontSize:'0.72rem',fontWeight:700,cursor:'pointer'}}
                                >
                                  {t('common.clear') || 'Clear'}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                      <div data-live-dock-roster-list="true" style={{display:'flex',flexDirection:'column',gap:4,maxHeight:240,overflowY:'auto'}}>
                        {visibleRows.length === 0 ? (
                          <div style={{display:'flex',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between',gap:8,padding:'0.5rem 0.6rem',borderRadius:8,border:'1px solid #e2e8f0',background:'#f8fafc',fontSize:'0.75rem',color:'#475569'}}>
                            <span>{t('live_dock.no_matching_students') || 'No students match this filter.'}</span>
                            <button
                              type="button"
                              data-live-dock-roster-reset="true"
                              onClick={() => {
                                scheduleDockFocus((dock) => dock.querySelector('[data-live-dock-roster-search="true"]')
                                  || dock.querySelector('[data-live-dock-roster-filter="all"]')
                                  || dock.querySelector('[data-live-dock-group-chip="all"]')
                                  || dock);
                                setRosterFilter('all');
                                setSelectedGroupFilter('all');
                                setRosterSearch('');
                              }}
                              className="focus-visible:ring-2 focus-visible:ring-indigo-600"
                              style={{minHeight:44,padding:'0.25rem 0.6rem',borderRadius:8,border:'1px solid #cbd5e1',background:'#ffffff',color:'#1e3a8a',fontSize:'0.72rem',fontWeight:800,cursor:'pointer'}}
                            >
                              {t('live_dock.show_all_students') || 'Show all students'}
                            </button>
                          </div>
                        ) : visibleRows.map(({ uid, entry, targetId, targetAt, viewing, assigned, onTarget, deliveryStatus, presenceState, wsAudioState, activeOrganizer, organizerProgress, organizerProgressIsCurrent }) => {
                          const statusDot = !targetId
                            ? { glyph: '.', color: '#94a3b8', label: t('live_dock.status_free') || 'no target' }
                            : deliveryStatus === 'failed'
                              ? { glyph: '!', color: '#dc2626', label: _alloW2T("live_dock.ui.resource_load_failed", "resource load failed") }
                              : deliveryStatus === 'loading'
                                ? { glyph: '~', color: '#0891b2', label: _alloW2T("live_dock.ui.resource_loading", "resource loading") }
                                : assigned && onTarget
                              ? { glyph: 'O', color: '#16a34a', label: t('live_dock.status_opened') || 'opened' }
                              : assigned && viewing
                                ? { glyph: 'o', color: '#b45309', label: t('live_dock.status_assigned_elsewhere') || 'assigned · elsewhere' }
                                : assigned
                                  ? { glyph: '-', color: '#b45309', label: t('live_dock.status_assigned_pending') || 'assigned · not opened' }
                                  : onTarget
                                    ? { glyph: 'O', color: '#16a34a', label: t('live_dock.status_on') || 'on it' }
                                    : viewing
                                      ? { glyph: 'o', color: '#b45309', label: t('live_dock.status_elsewhere') || 'elsewhere' }
                                      : { glyph: '-', color: '#94a3b8', label: t('live_dock.status_unknown') || 'no signal' };
                          const viewingTitle = titleFor(viewing);
                          const presence = presenceState.status === 'connected'
                            ? { color: '#16a34a', label: t('live_dock.presence_here') || 'connected' }
                            : presenceState.status === 'quiet'
                              ? { color: '#b45309', label: t('live_dock.presence_quiet') || 'quiet for 2+ min' }
                              : presenceState.status === 'disconnected'
                                ? { color: '#dc2626', label: t('live_dock.presence_gone') || 'disconnected?' }
                                : { color: '#94a3b8', label: t('live_dock.presence_unknown') || 'presence unknown (older app version)' };
                          const rewardTokensUsed = getAlloHavenSessionRecognitionTokens(entry, havenRewardDraftsRef.current[uid]);
                          const rewardTokensRemaining = Math.max(0, havenRecognitionConfig.perStudentTokenCap - rewardTokensUsed);
                          const canRecognizeStudent = havenRecognitionConfig.enabled && rewardTokensRemaining >= havenRewardAmount && !havenConfigBusy && !havenRewardBusy;
                          const wsAudioStatus = wsAudioState.status;
                          const wsAudioNeedsAttention = wsAudioState.needsAttention;
                          const wsAudioStalled = wsAudioState.stalled;
                          const wsAudioBusy = wsAudioState.busy;
                          const wsAudioLabel = wsAudioStalled ? (t('word_sounds.audio_status_no_response') || 'No audio response — resend')
                            : wsAudioStatus === 'requested' ? (t('word_sounds.audio_status_requested') || 'Resend requested')
                              : wsAudioStatus === 'resending' ? (t('word_sounds.audio_status_resending') || 'Resending audio...')
                                : wsAudioStatus === 'checking' ? (t('word_sounds.audio_status_checking', { ready: entry.wsProgress?.audioReady || 0, total: entry.wsProgress?.audioTotal || 0 }) || ('Checking audio ' + (entry.wsProgress?.audioReady || 0) + '/' + (entry.wsProgress?.audioTotal || 0)))
                                  : wsAudioStatus === 'blocked' ? (t('word_sounds.audio_status_blocked') || 'Playback blocked — student must tap')
                                    : wsAudioStatus === 'unsupported' ? (t('word_sounds.audio_status_unsupported') || 'Audio unsupported')
                                      : wsAudioStatus === 'damaged' ? (t('word_sounds.audio_status_damaged') || 'Audio damaged')
                                        : (t('word_sounds.audio_status_missing', { ready: entry.wsProgress?.audioReady || 0, total: entry.wsProgress?.audioTotal || 0 }) || ('Audio missing ' + (entry.wsProgress?.audioReady || 0) + '/' + (entry.wsProgress?.audioTotal || 0)));
                          const wsAudioPrimaryLabel = wsAudioStatus === 'damaged' ? (t('word_sounds.audio_resend') || 'Resend audio') : wsAudioLabel;
                          const organizerProgressLabel = !organizerProgressIsCurrent ? null
                            : organizerProgress.status === 'complete'
                              ? (organizerProgress.type === 'reflection' ? `Reflection submitted${organizerProgress.attempts > 1 ? ` · revision ${organizerProgress.attempts}` : ''}` : `Organizer complete${organizerProgress.total ? ` ${organizerProgress.correct}/${organizerProgress.total}` : ''}`)
                              : organizerProgress.status === 'attempted'
                                ? `Organizer attempt${organizerProgress.total ? ` ${organizerProgress.correct}/${organizerProgress.total}` : ''}`
                                : organizerProgress.status === 'failed'
                                  ? 'Organizer failed to open'
                                  : organizerProgress.status === 'ready'
                                    ? 'Organizer ready'
                                    : organizerProgress.status === 'loading'
                                      ? 'Organizer loading'
                                      : 'Organizer working';
                          return (
                            <div key={uid} style={{display:'flex',flexWrap:'wrap',alignItems:'center',gap:6,padding:'0.3rem 0.45rem',background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:8,fontSize:'0.75rem'}}>
                              <span role="img" aria-label={presence.label} title={presence.label} style={{width:8,height:8,borderRadius:'50%',background:presence.color,flexShrink:0,display:'inline-block'}}></span>
                              <span aria-hidden="true" style={{color:statusDot.color,fontWeight:900}}>{statusDot.glyph}</span>
                              <span style={{fontWeight:700,color:'#0f172a',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',maxWidth:86}}>{entry.name || _alloW2T("live_dock.ui.student", "Student")}</span>
                              <span style={{color:'#475569',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',flex:1}}>
                                {statusDot.label}{viewingTitle ? ' · ' + viewingTitle : ''}
                              </span>
                              {entry.wsProgress && entry.wsProgress.total ? (
                                <span
                                  title={(t('live_dock.ws_progress_title') || 'Word Sounds practice') + (entry.wsProgress.activity ? ' · ' + entry.wsProgress.activity : '')}
                                  style={{whiteSpace:'nowrap',fontWeight:800,fontSize:'0.75rem',color: entry.wsProgress.done ? '#15803d' : '#6d28d9', background: entry.wsProgress.done ? '#dcfce7' : '#ede9fe', border:'1px solid ' + (entry.wsProgress.done ? '#86efac' : '#ddd6fe'), borderRadius:6, padding:'0.05rem 0.3rem'}}
                                >🎵 {entry.wsProgress.correct}/{entry.wsProgress.total}{entry.wsProgress.done ? ' ✓' : ''}</span>
                              ) : null}
                              {organizerProgressLabel ? (
                                <span
                                  title={_alloW2T("live_dock.ui.live_activity", "Live {v1} activity", { v1: activeOrganizer.structureType || 'visual organizer' })}
                                  style={{whiteSpace:'nowrap',fontWeight:800,fontSize:'0.75rem',color:organizerProgress.status === 'complete'?'#15803d':organizerProgress.status === 'attempted'?'#9a3412':organizerProgress.status === 'failed'?'#b91c1c':organizerProgress.status === 'loading'?'#475569':'#3730a3',background:organizerProgress.status === 'complete'?'#dcfce7':organizerProgress.status === 'attempted'?'#ffedd5':organizerProgress.status === 'failed'?'#fee2e2':organizerProgress.status === 'loading'?'#f1f5f9':'#e0e7ff',border:'1px solid '+(organizerProgress.status === 'complete'?'#86efac':organizerProgress.status === 'attempted'?'#fdba74':organizerProgress.status === 'failed'?'#fca5a5':organizerProgress.status === 'loading'?'#cbd5e1':'#a5b4fc'),borderRadius:6,padding:'0.05rem 0.3rem'}}
                                >{organizerProgressLabel}</span>
                              ) : null}
                              {MailboxImageStatus && typeof _alloMbBridgeActive === 'function' && _alloMbBridgeActive() && imageEvidenceFor(targetId || viewing).hasImages && (
                                <MailboxImageStatus sessionKey={JSON.stringify([activeSessionAppId || '', activeSessionCode || ''])} recipientId={uid} entry={entry} resourceId={targetId || viewing} mediaRevision={imageEvidenceFor(targetId || viewing).revision} resourceAt={targetAt} now={dockNow} mailboxVersion={mailboxImageVersion} onRetry={() => retryMailboxImagesForStudent(uid, targetId || viewing)} />
                              )}
                              {entry.wsProgress && wsAudioNeedsAttention ? (
                                <span style={{display:'inline-flex',alignItems:'center',gap:4}}>
                                <button
                                  type="button"
                                  disabled={wsAudioBusy}
                                  aria-label={t('word_sounds.audio_manage_for_student', { student: entry.name || 'student' }) || ('Manage Word Sounds audio for ' + (entry.name || 'student'))}
                                  title={wsAudioStatus === 'unsupported'
                                    ? (t('word_sounds.audio_teacher_unsupported_title') || "This learner's browser cannot play the prepared format. Open audio review and regenerate compatible clips.")
                                    : wsAudioStatus === 'blocked' && !wsAudioStalled
                                      ? (t('word_sounds.audio_teacher_blocked_title') || 'The learner must tap Try sound again on their device.')
                                      : (t('word_sounds.audio_teacher_resend_title') || 'Resend prepared audio to this learner, or open audio review if the source pack is incomplete.')}
                                  onClick={async () => {
                                    try {
                                      const resourceId = entry.viewingResourceId || targetId || sessionData?.currentResourceId || null;
                                      const resource = (generatedContent?.id === resourceId ? generatedContent : (history || []).find(item => item && item.id === resourceId)) || null;
                                      if (!resource || resource.type !== 'word-sounds') {
                                        if (typeof addToast === 'function') addToast(t('word_sounds.audio_open_resource_missing_toast') || 'Open the Word Sounds resource, then review its missing audio.', 'info');
                                        return;
                                      }
                                      const coverage = getWordSoundsPortableAudioCoverage(resource);
                                      if (coverage && coverage.complete && wsAudioStatus !== 'unsupported') {
                                        const resendAt = Date.now();
                                        await Promise.resolve(handleSetStudentResource(uid, resource.id, {
                                          allowIncompleteAudio: true,
                                          resourceAt: resendAt,
                                          wsProgress: { ...entry.wsProgress, audioStatus: 'resending', audioDeliveryAt: resendAt, at: resendAt },
                                        }));
                                        return;
                                      }
                                      if (typeof setShowLiveDock === 'function') setShowLiveDock(false);
                                      handleRestoreView(resource, { suppressLiveFollow: true });
                                      setTimeout(() => {
                                        setWordSoundsAutoReview(true);
                                        setIsWordSoundsMode(true);
                                        setActiveView('word-sounds');
                                      }, 0);
                                    } catch (err) {
                                      if (typeof addToast === 'function') addToast(t('word_sounds.audio_resend_failed_toast') || 'Could not resend audio right now.', 'error');
                                    }
                                  }}
                                  style={{minHeight:44,whiteSpace:'nowrap',fontWeight:800,fontSize:'0.75rem',color:wsAudioBusy?'#1d4ed8':'#9a3412',background:wsAudioBusy?'#dbeafe':'#ffedd5',border:'1px solid '+(wsAudioBusy?'#93c5fd':'#fdba74'),borderRadius:6,padding:'0.2rem 0.5rem',cursor:wsAudioBusy?'wait':'pointer'}}
                                >{wsAudioPrimaryLabel}</button>
                                {wsAudioStatus === 'damaged' ? (
                                  <button
                                    type="button"
                                    aria-label={t('word_sounds.audio_review_repair_aria', { student: entry.name || 'student' }) || ('Review and repair audio for ' + (entry.name || 'student'))}
                                    title={t('word_sounds.audio_review_repair_title') || 'Open the Word Sounds audio review to replace a persistently damaged clip.'}
                                    onClick={() => {
                                      const resourceId = entry.viewingResourceId || targetId || sessionData?.currentResourceId || null;
                                      const resource = (generatedContent?.id === resourceId ? generatedContent : (history || []).find(item => item && item.id === resourceId)) || null;
                                      if (!resource || resource.type !== 'word-sounds') {
                                        addToast(t('word_sounds.audio_open_resource_review_toast') || 'Open the Word Sounds resource, then review its audio.', 'info');
                                        return;
                                      }
                                      if (typeof setShowLiveDock === 'function') setShowLiveDock(false);
                                      handleRestoreView(resource, { suppressLiveFollow: true });
                                      setTimeout(() => {
                                        setWordSoundsAutoReview(true);
                                        setIsWordSoundsMode(true);
                                        setActiveView('word-sounds');
                                      }, 0);
                                    }}
                                    style={{minHeight:44,whiteSpace:'nowrap',fontWeight:800,fontSize:'0.75rem',color:'#6d28d9',background:'#f5f3ff',border:'1px solid #c4b5fd',borderRadius:6,padding:'0.2rem 0.5rem',cursor:'pointer'}}
                                  >{t('word_sounds.audio_review') || 'Review audio'}</button>
                                ) : null}
                                </span>
                              ) : null}
                              {entry.wsProbeResult && entry.wsProbeResult.total ? (
                                <span
                                  title={(t('live_dock.ws_probe_title') || 'Word Sounds probe result (saved to records)') + (entry.wsProbeResult.activity ? ' · ' + entry.wsProbeResult.activity : '')}
                                  style={{whiteSpace:'nowrap',fontWeight:800,fontSize:'0.75rem',color:'#9a3412',background:'#ffedd5',border:'1px solid #fed7aa',borderRadius:6,padding:'0.05rem 0.3rem'}}
                                >📊 {entry.wsProbeResult.correct}/{entry.wsProbeResult.total}</span>
                              ) : null}
                              {dockGroupOptions.length > 0 && typeof handleAssignStudent === 'function' ? (
                                <select
                                  data-live-dock-student-group={uid}
                                  value={entry.groupId && sessionGroupsObj[entry.groupId] ? entry.groupId : ''}
                                  onChange={(event) => handleAssignStudent(uid, event.target.value || null)}
                                  aria-label={_alloW2T('live_dock.assign_student_group_aria', 'Assign a group to {name}', { name: studentName(entry) })}
                                  style={{minHeight:44,maxWidth:124,border:'1px solid #a5b4fc',borderRadius:6,background:'#ffffff',color:'#312e81',padding:'0.2rem 0.4rem',fontSize:'0.75rem',fontWeight:800,cursor:'pointer'}}
                                >
                                  <option value="">{t('live_dock.no_group_option') || 'No group'}</option>
                                  {dockGroupOptions.map(grp => (
                                    <option key={grp.id} value={grp.id}>{grp.name}</option>
                                  ))}
                                </select>
                              ) : null}
                              {entry.resourceId ? (
                                <button
                                  type="button"
                                  onClick={() => handleSetStudentResource(uid, null)}
                                  aria-label={_alloW2T('live_dock.clear_student_assignment', 'Clear the individual resource for {name}', { name: studentName(entry) })}
                                  title={t('live_dock.clear_student_resource') || 'Clear individual resource'}
                                  style={{minWidth:44,minHeight:44,background:'white',border:'1px solid #fca5a5',borderRadius:6,padding:'0.2rem 0.45rem',cursor:'pointer',fontSize:'0.75rem',fontWeight:700,color:'#b91c1c'}}
                                >✕</button>
                              ) : null}
                              <button
                                type="button"
                                onClick={() => handleRecognizeStudent(uid)}
                                disabled={!canRecognizeStudent}
                                aria-label={(_alloW2T("live_dock.ui.recognize", "Recognize") + " ") + (entry.name || _alloW2T("live_dock.ui.student_2", "student")) + (" " + _alloW2T("live_dock.ui.with", "with") + " ") + havenRewardAmount + (" " + _alloW2T("live_dock.ui.allohaven_token", "AlloHaven token")) + (havenRewardAmount === 1 ? '' : 's')}
                                title={canRecognizeStudent ? (rewardTokensRemaining + (" " + _alloW2T("live_dock.ui.session_recognition_tokens_remaining", "session recognition tokens remaining"))) : _alloW2T("live_dock.ui.session_recognition_is_off_or_the", "Session recognition is off or the selected amount would exceed this student’s cap")}
                                style={{minHeight:44,background:canRecognizeStudent?'#166534':'#cbd5e1',color:canRecognizeStudent?'white':'#64748b',border:'none',borderRadius:6,padding:'0.2rem 0.55rem',cursor:canRecognizeStudent?'pointer':'not-allowed',fontSize:'0.72rem',fontWeight:800}}
                              >
                                <span aria-hidden="true">🌿</span>+{havenRewardAmount}
                              </button>
                              <button
                                type="button"
                                onClick={() => canPushCurrent && handleSetStudentResource(uid, generatedContent.id)}
                                disabled={!canPushCurrent}
                                aria-label={_alloW2T('live_dock.send_student_resource', 'Send the current resource to {name}', { name: studentName(entry) })}
                                title={canPushCurrent ? (t('live_dock.push_student_resource') || 'Send current resource to this student') : (t('live_dock.push_student_resource_none') || 'Open a student-facing resource first')}
                                style={{minWidth:44,minHeight:44,background: canPushCurrent ? '#1e3a8a' : '#e2e8f0', color: canPushCurrent ? 'white' : '#94a3b8', border:'none', borderRadius:6, padding:'0.2rem 0.55rem', cursor: canPushCurrent ? 'pointer' : 'default', fontSize:'0.75rem', fontWeight:800}}
                              >→</button>
                              {typeof handleRemoveLiveStudent === 'function' ? (() => {
                                const isStale = presenceState === 'lost' || presenceState === 'away';
                                const mode = isStale ? 'forget' : 'remove';
                                return (
                                  <button
                                    type="button"
                                    data-live-dock-remove-student={uid}
                                    onClick={() => handleRemoveLiveStudent(uid, mode)}
                                    aria-label={_alloW2T(isStale ? 'live_dock.forget_student_aria' : 'live_dock.remove_student_aria', isStale ? 'Forget {name} from the roster' : 'Remove {name} from this live session', { name: studentName(entry) })}
                                    title={isStale ? (t('live_dock.forget_student_title') || 'Forget disconnected student from roster') : (t('live_dock.remove_student_title') || 'Remove student from this live session')}
                                    style={{minHeight:44,background:isStale ? '#ffffff' : '#fff1f2',color:isStale ? '#475569' : '#be123c',border:'1px solid ' + (isStale ? '#cbd5e1' : '#fecdd3'),borderRadius:6,padding:'0.2rem 0.5rem',cursor:'pointer',fontSize:'0.75rem',fontWeight:800}}
                                  >{isStale ? (t('live_dock.forget_student') || 'Forget') : (t('live_dock.remove_student') || 'Remove')}</button>
                                );
                              })() : null}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
                <div style={dockGroupLabel}>{(t('live_dock.group_signals') || 'Signals') + (activeSignals.length > 0 ? ' (' + activeSignals.length + ')' : '')}</div>
                {activeSignals.length === 0 ? (
                  <p style={{fontSize:'0.75rem',color:'#475569',fontStyle:'italic',margin:'0 0 0.2rem 0'}}>{t('live_dock.no_signals') || 'No signals right now.'}</p>
                ) : (
                  <div style={{display:'flex',flexDirection:'column',gap:4}}>
                    {activeSignals.map(({ uid, entry }) => {
                      const meta = signalMeta(entry.signal);
                      return (
                        <div key={uid} style={{display:'flex',alignItems:'center',gap:6,padding:'0.35rem 0.5rem',background:'#fffbeb',border:'1px solid #fde68a',borderRadius:8,fontSize:'0.78rem'}}>
                          <span aria-hidden="true">{meta.emoji}</span>
                          <span style={{fontWeight:700,color:'#0f172a'}}>{entry.name || _alloW2T("live_dock.ui.student", "Student")}</span>
                          <span style={{color:'#475569'}}>{t('live_signals.' + entry.signal) || meta.label}</span>
                          <button type="button" onClick={() => clearSignal(uid)} aria-label={_alloW2T('live_dock.clear_student_signal', 'Clear the signal from {name}', { name: studentName(entry) })} style={{minWidth:44,minHeight:44,marginInlineStart:'auto',background:'white',border:'1px solid #e2e8f0',borderRadius:6,padding:'0.2rem 0.5rem',cursor:'pointer',fontSize:'0.75rem',fontWeight:700,color:'#475569'}}>✓</button>
                        </div>
                      );
                    })}
                    <button type="button" onClick={() => activeSignals.forEach(({ uid }) => clearSignal(uid))} style={{minHeight:44,alignSelf:'flex-end',background:'none',border:'none',color:'#1d4ed8',cursor:'pointer',fontSize:'0.72rem',fontWeight:700,textAlign:'end',padding:'0.2rem 0.4rem'}}>
                      {t('live_dock.clear_all_signals') || 'Clear all'}
                    </button>
                  </div>
                )}
                <p style={{fontSize:'0.75rem',color:'#475569',margin:'0.7rem 0 0 0',lineHeight:1.35}}>
                  {t('live_dock.privacy_note') || 'Privacy: Poll answers, feedback, drawings and guesses are not written to the live session. Quiz answer content travels peer-to-peer; a degraded connection records submission status only and leaves the answer unscored. Activity Pulse keeps status/count metadata in teacher memory only. Generating feedback sends the selected response without a codename to your configured AI provider. Signals share only a codename + a preset phrase.'}
                </p>
              </div>
  );
}
