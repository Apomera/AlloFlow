// Saved directions and actions remain in the host. Unsubmitted goal-entry state
// stays local so keystrokes do not rerender the full workspace.
function DirectionsComposerView({
  ArrowRight = () => null,
  ClipboardList = () => null,
  Sparkles = () => null,
  X = () => null,
  _alloDirectionsGoalResources = [],
  directionsOrderIds = null,
  _alloGoalOptionsForResource = () => [],
  _alloStationStyle = () => ({ icon: '•', label: '' }),
  _mbDirectionsChoiceDraftChoices = [],
  _mbDirectionsChoicePreviewItems = [],
  _mbDirectionsChoiceReady,
  _mbDirectionsChoiceStaleCount,
  _alloPreviewChoiceBoard,
  addDirectionsToPack = () => {},
  onRehearseDirections,
  deriveDirectionsDraft = () => {},
  directionsDeriving,
  generateUUID = () => 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
  mbDirectionsDraft,
  directionsPreviewHtml = '',
  directionsGoalEditorState,
  mbDirectionsGoalRes: legacyGoalRes,
  mbDirectionsGoalText: legacyGoalText,
  setMbDirectionsDraft = () => {},
  setMbDirectionsGoalRes: legacySetGoalRes,
  setMbDirectionsGoalText: legacySetGoalText,
  setShowDirectionsChoicePreview = () => {},
  setShowDirectionsComposer = () => {},
  showDirectionsChoicePreview,
  t: rawT
}) {
  const t = typeof rawT === 'function' ? rawT : () => '';
  const safeGoalResources = Array.isArray(_alloDirectionsGoalResources) ? _alloDirectionsGoalResources.filter(Boolean) : [];
  const safeChoicePreviewItems = Array.isArray(_mbDirectionsChoicePreviewItems) ? _mbDirectionsChoicePreviewItems.filter(item => item && item.choice && item.resource) : [];
  // The host ref retains unfinished input across close/reopen without root state
  // updates. Legacy props keep already-open older shells compatible with this module.
  const fallbackGoalState = React.useRef({ resource: legacyGoalRes || '', text: legacyGoalText || '' });
  const goalState = directionsGoalEditorState || fallbackGoalState;
  const previewLabel = t('common.preview');
  const tr = (key, fallback, vars) => {
    const value = typeof t === 'function' ? t(key) : '';
    let text = typeof value === 'string' && value.trim() && value !== key ? value : fallback;
    Object.keys(vars || {}).forEach(name => { text = text.split('{' + name + '}').join(String(vars[name])); });
    return text;
  };
  let draftAiDoor = null;
  try {
    if (typeof window !== 'undefined') {
      const qr = window.__alloQrStudentMode;
      const qrBlocked = qr === true || (qr && typeof qr === 'object' && !(qr.allowAi === true && qr.aiDisabled !== true && qr.aiPolicy === 'student-byok'));
      const mp = window.ALLOFLOW_MANAGED_AI_POLICY;
      const mpBlocked = mp != null && (typeof mp !== 'object' || mp.enabled === false || mp.allowAi === false || mp.aiEnabled === false || mp.disabled === true || mp.aiDisabled === true || mp.locked === true || mp.mode === 'disabled' || mp.mode === 'off' || mp.aiPolicy === 'off' || mp.version !== 1 || !Array.isArray(mp.connections) || mp.connections.length === 0);
      const sp = window.StudentPolicy || (window.AlloModules && window.AlloModules.StudentPolicy);
      const spBlocked = !!(sp && typeof sp === 'object' && (sp.disabled === true || sp.allowAi === false || sp.aiEnabled === false || sp.aiDisabled === true || (typeof sp.isAiDisabled === 'function' && sp.isAiDisabled()) || (typeof sp.isAiBlocked === 'function' && sp.isAiBlocked()) || (typeof sp.isAiAllowed === 'function' && sp.isAiAllowed('text') === false)));
      const hardBlocked = window.__alloOfflineOnly === true || window._alloQrBlocked === true || window.__alloStudentAiDisabled === true || window.__alloAiSecretsLocked === true || window.hideStudentAiFeatures === true || qrBlocked || mpBlocked || spBlocked;
      if (hardBlocked || (typeof window.__alloAiUsable === 'function' && !window.__alloAiUsable('text'))) {
        draftAiDoor = { disabled: true, title: tr('directions.ai_unavailable', 'AI setup required') };
      } else if (typeof window.__alloAiSetupDoorway === 'function') {
        draftAiDoor = window.__alloAiSetupDoorway('text', t);
      }
    }
  } catch (_) {
    draftAiDoor = { disabled: true, title: tr('directions.ai_unavailable', 'AI setup required') };
  }
  const boardTitleDefault = tr('directions.choice_board_title', 'Choose an activity');
  const boardPromptDefault = tr('directions.choice_board_prompt', 'Pick one activity to work on first. You can return here and choose another later.');
  const board = mbDirectionsDraft?.choiceBoard;
  const grouped = board?.enabled === true && ['one', 'count', 'all'].includes(board.rule);
  const [saveCopy, chooseCopy] = React.useState(false);
  const updating = !!mbDirectionsDraft?.editingGuide && !saveCopy;
  const sequence = directionsSequence(safeGoalResources, mbDirectionsDraft?.resourceOrder, directionsOrderIds);
  const sequenceUnavailable = !board?.enabled && sequence.missing;
  const threshold = board?.rule === 'all' ? _mbDirectionsChoiceDraftChoices.length : board?.rule === 'count' ? Number(board.requiredCount) : 1;
  const impossible = grouped && (!Number.isInteger(threshold) || threshold < 1 || threshold > safeChoicePreviewItems.length);
  const [confirmClear, setConfirmClear] = React.useState(false);
  const [simulation, setSimulation] = React.useState({});
  const trial = grouped && showDirectionsChoicePreview && typeof _alloPreviewChoiceBoard === 'function'
    ? _alloPreviewChoiceBoard(mbDirectionsDraft, simulation, safeGoalResources) : null;
  const pathCards = grouped ? safeChoicePreviewItems.slice(0, 6).map(row => row.choice) : [];
  const linkedGoals = (Array.isArray(mbDirectionsDraft?.objectives) ? mbDirectionsDraft.objectives : []).flatMap((goal, index) => {
    if (!goal?.label || !goal.id || !['responded', 'completed', 'time', 'game'].includes(goal.kind) || (goal.kind === 'game' && !goal.gameType)) return [];
    const card = pathCards.find(c => c.resourceRef === goal.resourceRef);
    return card ? [{ card, goal, index }] : [];
  });
  const extraFields = React.useRef([]);
  const [samplePrompt, setSamplePrompt] = React.useState('');
  const [replacedPrompt, setReplacedPrompt] = React.useState(null);
  const examplePrompts = [
    tr('directions.show_detail', 'Which detail helped you decide? Show where you found it and explain how it supports your idea.'),
    tr('directions.compare_ideas', 'Show one way the two examples are alike and one way they differ. How do you know?'),
    tr('directions.show_step', 'Show one step you took. Why did it work? Use a model, words or an example.'),
    tr('directions.another_example', 'Try the same idea in a new example. What stayed the same? What changed?'),
  ];
  const editExplanation = explanation => {
    setMbDirectionsDraft(prev => ({ ...prev, choiceBoard: { ...prev.choiceBoard, explanation },
      ...(Array.isArray(prev.objectives) && prev.objectives.some(o => o?.id === 'allo-board-explanation' && o.boardGoal)
        ? { objectives: prev.objectives.filter(o => !(o?.id === 'allo-board-explanation' && o.boardGoal)) } : {}) }));
  };
  // At most C(6,3) = 20 minimum sets. Check the actual access rule twice:
  // an entirely digital path and a path taken entirely on paper.
  const paths = React.useMemo(() => {
    if (!trial || impossible || !_mbDirectionsChoiceReady || _mbDirectionsChoiceStaleCount || safeChoicePreviewItems.length > 6 || pathCards.length < 2) return [];
    const sets = [];
    const visit = (start, chosen) => {
      if (chosen.length === threshold) {
        const ids = chosen.map(c => c.resourceRef);
        const counts = key => {
          const result = _alloPreviewChoiceBoard(mbDirectionsDraft, { [key]: ids }, safeGoalResources);
          const access = result.goals.find(g => g.kind === 'choice');
          return !!access?.done && access.required === threshold && !access.unavailable && result.goals.some(g => g.response && !g.done);
        };
        sets.push({ ids, cards: chosen, opened: counts('choiceAccess'), paper: counts('paperChoices') });
        return;
      }
      for (let i = start; i <= pathCards.length - (threshold - chosen.length); i++) visit(i + 1, chosen.concat(pathCards[i]));
    };
    visit(0, []);
    return sets;
  }, [!!trial, mbDirectionsDraft, _alloDirectionsGoalResources, _mbDirectionsChoicePreviewItems, _mbDirectionsChoiceReady, _mbDirectionsChoiceStaleCount, impossible, threshold, _alloPreviewChoiceBoard]);
  const [pathIndex, setPathIndex] = React.useState(0);
  const path = paths[pathIndex] || paths[0];
  const chosenPathExtras = path ? linkedGoals.filter(({ card }) => !path.ids.includes(card.resourceRef)) : [];
  const tryPath = field => setSimulation(prev => ({ ...prev, choiceAccess: [], paperChoices: [], [field]: path.ids }));
  const practiceChoice = (field, id) => setSimulation(prev => {
    const chosen = prev[field] || [];
    return { ...prev, [field]: chosen.includes(id) ? chosen.filter(ref => ref !== id) : chosen.concat(id) };
  });
  const explanationDefault = tr('directions.explain_learning', 'Show or explain what you learned and how you know.');
  const ruleLabel = (rule, count) => rule === 'all' ? tr('directions.complete_all', 'Complete all activities')
    : rule === 'count' ? tr('directions.choose_count', 'Choose any {n} activities', { n: count })
    : tr('directions.choose_one', 'Choose one activity');
  const rulePrompt = (rule, count) => !rule || rule === 'one' ? boardPromptDefault
    : ruleLabel(rule, count) + '. ' + tr('directions.show_learning', 'Then show what you learned.');
  const changeRule = (rule, count) => setMbDirectionsDraft(prev => {
    const current = prev.choiceBoard;
    const autoPrompt = !current.prompt || current.prompt === rulePrompt(current.rule, current.requiredCount);
    return { ...prev, ...(Array.isArray(prev.objectives) && prev.objectives.some(o => o?.id === 'allo-board-access' && o.boardGoal)
      ? { objectives: prev.objectives.filter(o => !(o?.id === 'allo-board-access' && o.boardGoal)) } : {}),
      choiceBoard: { ...current, rule, requiredCount: count, accessLabel: ruleLabel(rule, count),
      prompt: autoPrompt ? rulePrompt(rule, count) : current.prompt,
      explanation: current.explanation ?? explanationDefault } };
  });
  const applyFollowUp = action => setMbDirectionsDraft(prev => {
    const { incomingFollowUp, ...current } = prev;
    if (!incomingFollowUp || action === 'keep') return current;
    if (action === 'separate') return { ...incomingFollowUp, parkedDraft: current };
    return { ...current, body: [current.body, incomingFollowUp.body].filter(Boolean).join('\n\n') };
  });
  const composerDialogRef = React.useRef(null);
  const previewDialogRef = React.useRef(null);
  const previewBackdropDownRef = React.useRef(null);
  const snippetTimerRef = React.useRef(null);
  const previewOpenRef = React.useRef(!!showDirectionsChoicePreview);
  previewOpenRef.current = !!showDirectionsChoicePreview;
  React.useEffect(() => () => {
    if (snippetTimerRef.current !== null) {
      clearTimeout(snippetTimerRef.current);
      snippetTimerRef.current = null;
    }
  }, []);
  const getFocusableIn = container => {
    if (!container || typeof container.querySelectorAll !== 'function') return [];
    return Array.from(container.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], summary, [tabindex]:not([tabindex="-1"])')).filter(el => {
      if (el.hidden || el.getAttribute('aria-hidden') === 'true' || (typeof el.closest === 'function' && el.closest('[hidden], [inert], [aria-hidden="true"]'))) return false;
      const closedDetails = typeof el.closest === 'function' ? el.closest('details:not([open])') : null;
      if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
      if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        for (let cur = el; cur && cur !== container; cur = cur.parentElement) {
          const st = window.getComputedStyle(cur);
          if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
        }
      }
      return true;
    });
  };
  const isTrapActive = (stack, trap, dialog) => {
    if (!stack.length) return true;
    const top = stack[stack.length - 1];
    return top === trap || Boolean(top && top.root && typeof top.root.contains === 'function' && top.root.contains(dialog));
  };
  React.useEffect(() => {
    const doc = typeof window !== 'undefined' ? window.document : null;
    const prevFocus = doc && doc.activeElement;
    const dialog = composerDialogRef.current;
    if (!dialog) return () => {
      if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
    const backgroundState = [];
    const seenNodes = new Set();
    if (doc && doc.body) {
      for (let branch = dialog; branch && branch !== doc.body && branch.parentElement; branch = branch.parentElement) {
        Array.from(branch.parentElement.children).forEach(node => {
          if (node === branch || seenNodes.has(node) || /^(?:SCRIPT|STYLE|LINK|TEMPLATE)$/i.test(node.tagName) || (typeof node.matches === 'function' && node.matches('[aria-live], [role="status"], [role="alert"], [data-toast-region], [data-allo-reading-settings]'))) return;
          seenNodes.add(node);
          backgroundState.push({
            node,
            hadInert: Boolean(node.inert || node.hasAttribute('inert')),
            ariaHidden: node.getAttribute('aria-hidden')
          });
          try { node.inert = true; } catch (_) {}
          try { node.setAttribute('inert', ''); } catch (_) {}
          try { node.setAttribute('aria-hidden', 'true'); } catch (_) {}
        });
      }
    }
    const alloScrollLock = typeof window !== 'undefined' ? (window.__alloScrollLockState || (window.__alloScrollLockState = { count: 0, prev: '' })) : null;
    const alloScrollLocked = !!(alloScrollLock && doc && doc.body);
    if (alloScrollLocked && ++alloScrollLock.count === 1) {
      alloScrollLock.prev = doc.body.style.overflow;
      doc.body.style.overflow = 'hidden';
    }
    const stack = typeof window !== 'undefined' ? (window.__alloFocusTrapStack = window.__alloFocusTrapStack || []) : [];
    _ensureDirectionsComposerA11yCss();
    const trap = { root: dialog };
    stack.push(trap);
    const onKeyDown = e => {
      if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return;
      if (e.defaultPrevented || e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!isTrapActive(stack, trap, dialog)) return;
      if (previewOpenRef.current) return;
      if (e.key === 'Escape') {
        try { if (e.target && typeof e.target.matches === 'function' && e.target.matches('select:open')) return; } catch (_) {}
        e.preventDefault();
        e.stopPropagation();
        if (dialog.querySelector('[data-directions-listen="true"][aria-pressed="true"]')) {
          if (typeof stopDirSpeechRef.current === 'function') stopDirSpeechRef.current();
          return;
        }
        const openDetails = e.target && typeof e.target.closest === 'function' ? e.target.closest('details[open]') : null;
        if (openDetails && dialog.contains(openDetails)) {
          openDetails.open = false;
          const sum = openDetails.querySelector(':scope > summary');
          if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
          return;
        }
        if (typeof stopDirSpeechRef.current === 'function') stopDirSpeechRef.current();
        setShowDirectionsComposer(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const focusable = getFocusableIn(dialog);
      if (!focusable.length) {
        e.preventDefault();
        if (typeof dialog.focus === 'function') dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = doc && doc.activeElement;
      if (e.shiftKey && (!doc || active === dialog || active === first || (typeof dialog.contains === 'function' && !dialog.contains(active)))) {
        e.preventDefault();
        if (typeof last.focus === 'function') last.focus();
      } else if (!e.shiftKey && (!doc || active === dialog || active === last || (typeof dialog.contains === 'function' && !dialog.contains(active)))) {
        e.preventDefault();
        if (typeof first.focus === 'function') first.focus();
      }
    };
    if (doc && typeof doc.addEventListener === 'function') doc.addEventListener('keydown', onKeyDown);
    return () => {
      const wasTop = isTrapActive(stack, trap, dialog);
      const idx = stack.lastIndexOf(trap);
      if (idx !== -1) stack.splice(idx, 1);
      if (doc && typeof doc.removeEventListener === 'function') doc.removeEventListener('keydown', onKeyDown);
      if (alloScrollLocked) {
        alloScrollLock.count = Math.max(0, alloScrollLock.count - 1);
        if (alloScrollLock.count === 0 && doc && doc.body) doc.body.style.overflow = alloScrollLock.prev;
      }
      backgroundState.forEach(({ node, hadInert, ariaHidden }) => {
        if (!node || !node.isConnected) return;
        if (!hadInert) {
          try { node.inert = false; } catch (_) {}
          try { node.removeAttribute('inert'); } catch (_) {}
        }
        if (ariaHidden == null) { try { node.removeAttribute('aria-hidden'); } catch (_) {} }
        else if (ariaHidden !== 'true') { try { node.setAttribute('aria-hidden', ariaHidden); } catch (_) {} }
      });
      if (wasTop && prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [setShowDirectionsComposer]);
  React.useEffect(() => {
    if (!showDirectionsChoicePreview) return undefined;
    const doc = typeof window !== 'undefined' ? window.document : null;
    const openerFocus = doc && doc.activeElement;
    const dialog = previewDialogRef.current;
    if (!dialog) return undefined;
    const stack = typeof window !== 'undefined' ? (window.__alloFocusTrapStack = window.__alloFocusTrapStack || []) : [];
    const trap = { root: dialog };
    stack.push(trap);
    const focusable = getFocusableIn(dialog);
    const initial = focusable[0] || dialog;
    if (initial && typeof initial.focus === 'function') initial.focus();
    const onKeyDown = e => {
      if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return;
      if (e.defaultPrevented || e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!isTrapActive(stack, trap, dialog)) return;
      if (e.key === 'Escape') {
        try { if (e.target && typeof e.target.matches === 'function' && e.target.matches('select:open')) return; } catch (_) {}
        e.preventDefault();
        e.stopPropagation();
        const openDetails = e.target && typeof e.target.closest === 'function' ? e.target.closest('details[open]') : null;
        if (openDetails && dialog.contains(openDetails)) {
          openDetails.open = false;
          const sum = openDetails.querySelector(':scope > summary');
          if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
          return;
        }
        setShowDirectionsChoicePreview(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const items = getFocusableIn(dialog);
      if (!items.length) {
        e.preventDefault();
        if (typeof dialog.focus === 'function') dialog.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = doc && doc.activeElement;
      if (e.shiftKey && (!doc || active === dialog || active === first || (typeof dialog.contains === 'function' && !dialog.contains(active)))) {
        e.preventDefault();
        if (typeof last.focus === 'function') last.focus();
      } else if (!e.shiftKey && (!doc || active === dialog || active === last || (typeof dialog.contains === 'function' && !dialog.contains(active)))) {
        e.preventDefault();
        if (typeof first.focus === 'function') first.focus();
      }
    };
    if (doc && typeof doc.addEventListener === 'function') doc.addEventListener('keydown', onKeyDown);
    return () => {
      const wasTop = isTrapActive(stack, trap, dialog);
      const idx = stack.lastIndexOf(trap);
      if (idx !== -1) stack.splice(idx, 1);
      if (doc && typeof doc.removeEventListener === 'function') doc.removeEventListener('keydown', onKeyDown);
      if (wasTop && openerFocus && openerFocus.isConnected && typeof openerFocus.focus === 'function') openerFocus.focus();
    };
  }, [showDirectionsChoicePreview, setShowDirectionsChoicePreview]);
  const [numDrafts, setNumDrafts] = React.useState({});
  const [mbDirectionsGoalRes, updateGoalRes] = React.useState(() => goalState.current.resource);
  const [mbDirectionsGoalText, updateGoalText] = React.useState(() => goalState.current.text);
  const setMbDirectionsGoalRes = value => {
    goalState.current.resource = value;
    updateGoalRes(value);
    if (legacySetGoalRes) legacySetGoalRes(value);
  };
  const setMbDirectionsGoalText = value => {
    goalState.current.text = value;
    updateGoalText(value);
    if (legacySetGoalText) legacySetGoalText(value);
  };
  const bodyText = String(mbDirectionsDraft?.body || '');
  const bodyWordCount = bodyText.trim() ? bodyText.trim().split(/\s+/).length : 0;
  const bodyStepCount = bodyText
    .split(/\r?\n/)
    .filter(line => /^\s*(?:\d+[.)]|[-*•])\s+\S/.test(line))
    .length;
  const insertDirectionsSnippet = mode => {
    setMbDirectionsDraft(prev => {
      const current = String(prev?.body || '');
      if (mode === 'starter') {
        const template = tr(
          'directions.starter_template',
          '1. Read the passage or review the key vocabulary first.\n2. Complete the main activity and check your work.\n3. Share one takeaway or question before finishing.'
        );
        return { ...(prev || {}), body: current.trim() ? current.trimEnd() + '\n' + template : template };
      }
      if (mode === 'step') {
        const nums = Array.from(current.matchAll(/^\s*(\d+)[.)]\s+/gm)).map(m => Number(m[1])).filter(Number.isFinite);
        const nextNum = nums.length ? Math.max(...nums) + 1 : 1;
        const line = nextNum + '. ';
        return { ...(prev || {}), body: current.trim() ? current.trimEnd() + '\n' + line : line };
      }
      const bullet = '- ';
      return { ...(prev || {}), body: current.trim() ? current.trimEnd() + '\n' + bullet : bullet };
    });
    if (snippetTimerRef.current !== null) clearTimeout(snippetTimerRef.current);
    snippetTimerRef.current = setTimeout(() => {
      snippetTimerRef.current = null;
      try { composerDialogRef.current?.querySelector('textarea[data-help-key="directions_body"]')?.focus(); } catch (_) {}
    }, 0);
  };
  const dirMountedRef = React.useRef(true);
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
  const isDirGlobalMuted = () => {
    if (typeof window === 'undefined') return false;
    if (typeof window.__alloIsGlobalMuted === 'function') { try { if (window.__alloIsGlobalMuted()) return true; } catch (_) {} }
    return !!(window.__alloMuted || window._alloGlobalMute || window._alloGlobalMuted);
  };
  const stopDirSpeech = React.useCallback(() => {
    speakingRef.current = false;
    if (dirMountedRef.current) setIsSpeaking(false);
    try { if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') window.AlloSpeechPlayer.stop(); } catch (_) {}
    try { if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') window.speechSynthesis.cancel(); } catch (_) {}
  }, []);
  const stopDirSpeechRef = React.useRef(stopDirSpeech);
  stopDirSpeechRef.current = stopDirSpeech;
  React.useEffect(() => {
    dirMountedRef.current = true;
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
    const onMute = () => { if (isDirGlobalMuted()) stopDirSpeech(); };
    const onSpeechState = ev => {
      if (ev && ev.detail && ev.detail.speaking === false && speakingRef.current) {
        speakingRef.current = false;
        if (dirMountedRef.current) setIsSpeaking(false);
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
      dirMountedRef.current = false;
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('alloflow:reading-settings-changed', syncRs);
        window.removeEventListener('alloflow:module-registry-changed', syncRs);
        window.removeEventListener('alloflow-mute-changed', onMute);
        window.removeEventListener('allo-speech-state', onSpeechState);
      }
      if (speakingRef.current) stopDirSpeech();
    };
  }, [stopDirSpeech]);
  const openDirReadingSettings = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.__alloOpenReadingSettings === 'function') { window.__alloOpenReadingSettings(); return; }
      if (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === 'function') window.AlloModules.UIFontLibrary.openReadingSettings();
    } catch (_) {}
  };
  const toggleDirSpeech = () => {
    if (speakingRef.current) { stopDirSpeech(); return; }
    if (isDirGlobalMuted()) return;
    // Strictly static privacy-safe guidance: never speaks teacher draft title, body, due text, goals, or pack resource names.
    const text = [
      (t('directions.title') || 'Lesson Directions') + '.',
      t('directions.subtitle') || 'Student-facing. Students see this first — in class, on homework QRs, and on the take-home shelf.',
      tr('directions.listen_guide', 'Write or draft clear steps, optionally enable a choice board or self-check goals, preview how it looks for students, then add it to your pack. Draft text is not read aloud.'),
    ].join(' ');
    speakingRef.current = true;
    setIsSpeaking(true);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        const p = window.AlloSpeechPlayer.speak(text, {
          onEnd: () => { speakingRef.current = false; if (dirMountedRef.current) setIsSpeaking(false); },
          onError: () => { speakingRef.current = false; if (dirMountedRef.current) setIsSpeaking(false); },
        });
        if (p && typeof p.then === 'function') p.then(() => { speakingRef.current = false; if (dirMountedRef.current) setIsSpeaking(false); }).catch(() => { speakingRef.current = false; if (dirMountedRef.current) setIsSpeaking(false); });
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const u = new window.SpeechSynthesisUtterance(text);
        u.onend = () => { speakingRef.current = false; if (dirMountedRef.current) setIsSpeaking(false); };
        u.onerror = () => { speakingRef.current = false; if (dirMountedRef.current) setIsSpeaking(false); };
        (function(_u){try{if(typeof window!=="undefined"){if((typeof window.__alloIsGlobalMuted==="function"&&window.__alloIsGlobalMuted())||window._alloGlobalMute===true||window._alloGlobalMuted===true||window.__alloFlowMuted===true||window.__alloSoundMuted===true||(typeof window.__alloIsTtsOff==="function"&&window.__alloIsTtsOff())||(typeof window.__alloIsTtsDisabled==="function"&&window.__alloIsTtsDisabled())){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}try{var _rc=window.localStorage&&window.localStorage.getItem("alloflow_ai_config");if(_rc){var _pc=JSON.parse(_rc,function(k,v){return(k==="__proto__"||k==="constructor"||k==="prototype")?undefined:v;});if(_pc&&_pc.ttsProvider==="off"){try{if(_u&&typeof _u.onend==="function")_u.onend();}catch(_){}return;}}}catch(_){}if(_u){if(!_u.lang||!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))){var _dl=(typeof document!=="undefined"&&document.documentElement&&document.documentElement.lang)||"en";_u.lang=/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl)?_dl:"en";}if(typeof window.__alloVoiceVolume==="number"&&isFinite(window.__alloVoiceVolume))_u.volume=Math.max(0,Math.min(1,window.__alloVoiceVolume));if(typeof window.__alloPlaybackRate==="number"&&isFinite(window.__alloPlaybackRate)&&window.__alloPlaybackRate>0)_u.rate=Math.max(0.5,Math.min(2,window.__alloPlaybackRate));}}}catch(_){}window.speechSynthesis.speak(_u);})(u);
        return;
      }
    } catch (_) {}
    speakingRef.current = false;
    if (dirMountedRef.current) setIsSpeaking(false);
  };
  const canOpenDirReadingSettings = rsReady || (typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.readingSettingsAvailable === 'function' && window.AlloModules.UIFontLibrary.readingSettingsAvailable())));
  const handleDirClose = () => { stopDirSpeech(); setShowDirectionsComposer(false); };
  return (
<div role="presentation" data-directions-overlay="" className="no-print print:hidden fixed inset-0 z-[395] bg-black/40 flex items-center justify-center p-4" onKeyDown={e => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; if (e.defaultPrevented || e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; const stack = typeof window !== 'undefined' ? window.__alloFocusTrapStack : null; const expectedRoot = showDirectionsChoicePreview ? previewDialogRef.current : composerDialogRef.current; if (Array.isArray(stack) && stack.length > 0 && expectedRoot && stack[stack.length - 1]?.root !== expectedRoot) return; if (e.key === 'Escape') { try { if (e.target && typeof e.target.matches === 'function' && e.target.matches('select:open')) return; } catch (_) {} e.preventDefault(); e.stopPropagation(); const openDetails = e.target && typeof e.target.closest === 'function' ? e.target.closest('details[open]') : null; if (openDetails && expectedRoot && expectedRoot.contains(openDetails)) { openDetails.open = false; const sum = openDetails.querySelector(':scope > summary'); if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true }); return; } if (showDirectionsChoicePreview) { setShowDirectionsChoicePreview(false); } else if (composerDialogRef.current?.querySelector('[data-directions-listen="true"][aria-pressed="true"]')) { stopDirSpeech(); } else { handleDirClose(); } } }}>
          <div ref={composerDialogRef} tabIndex={-1} data-directions-composer="true" data-help-key="directions_composer" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} role="dialog" aria-modal="true" aria-label={t('directions.title') || 'Lesson Directions'} aria-describedby="directions-composer-subtitle" className="allo-docsuite bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-4 flex flex-col overflow-hidden" style={{ maxHeight: 'calc(100dvh - 2rem)' }}>
            <div data-directions-top="" className="flex items-center gap-1.5 mb-1">
              <ClipboardList size={18} className="text-amber-600 shrink-0" aria-hidden="true" />
              <h2 className="text-sm font-bold text-slate-800 flex-1 min-w-0 truncate">{t('directions.title') || 'Lesson Directions'}</h2>
              <div data-directions-header-actions="true" onKeyDown={e => {
                if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
                const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
                const cur = btns.indexOf(e.target);
                if (cur < 0 || btns.length < 2) return;
                let rtl = false;
                try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                let next = cur;
                if (e.key === 'Home') next = 0;
                else if (e.key === 'End') next = btns.length - 1;
                else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) next = (cur + 1) % btns.length;
                else next = (cur - 1 + btns.length) % btns.length;
                e.preventDefault();
                btns[next]?.focus();
              }} className="flex items-center gap-1.5 shrink-0">
                {canOpenDirReadingSettings && (
                  <button type="button" data-directions-reading-settings="true" data-help-key="directions_composer_reading_settings" aria-haspopup="dialog" onClick={openDirReadingSettings} aria-label={tr('reading_settings.title', 'Reading settings')} title={tr('reading_settings.title', 'Reading settings')} className="min-w-11 min-h-11 px-2 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100"><span aria-hidden="true">Aa</span></button>
                )}
                <button type="button" data-directions-listen="true" data-help-key="directions_composer_listen" aria-pressed={isSpeaking} onClick={toggleDirSpeech} className={'min-h-11 px-2.5 inline-flex items-center justify-center rounded-lg border text-xs font-bold ' + (isSpeaking ? 'border-indigo-700 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100')}>{isSpeaking ? tr('common.stop', 'Stop') : tr('common.listen', 'Listen')}</button>
                <button type="button" onClick={handleDirClose} aria-label={t('common.close') || 'Close'} className="min-h-11 min-w-11 inline-flex items-center justify-center text-slate-600 hover:text-slate-900 p-1 rounded-lg transition-all motion-reduce:transition-none"><X size={16} aria-hidden="true" /></button>
              </div>
            </div>
            <p id="directions-composer-subtitle" className="text-xs text-slate-600 mb-2">{bt(t('directions.subtitle') || 'Student-facing. Students see this first — in class, on homework QRs, and on the take-home shelf.')}</p>
            <div className="space-y-2 min-h-0 flex-1 overflow-y-auto pe-1" data-directions-scroll>
              {mbDirectionsDraft?.editingGuide && <label data-edit-guide="" className="flex min-h-11 items-center gap-2 rounded-lg bg-indigo-50 p-2 text-sm font-semibold text-indigo-900">
                <input type="checkbox" checked={saveCopy} onChange={e => chooseCopy(e.target.checked)} className="shrink-0" />
                {tr('directions.order_copy','Save as a new guide')}
              </label>}
              {mbDirectionsDraft?.incomingFollowUp && (
                <section data-directions-follow-up className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-950">
                  <h3 className="font-bold">{tr('directions.practice_from_dashboard', 'Practice from Teacher Dashboard')}</h3>
                  <p className="my-2 whitespace-pre-wrap break-words">{mbDirectionsDraft.incomingFollowUp.body}</p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="min-h-11 rounded-lg bg-indigo-700 px-3 font-bold text-white" onClick={() => applyFollowUp('append')}>{tr('directions.append_practice', 'Append to this draft')}</button>
                    <button type="button" className="min-h-11 rounded-lg border border-indigo-400 bg-white px-3 font-bold text-indigo-800" onClick={() => applyFollowUp('separate')}>{tr('directions.separate_practice', 'Start a separate draft')}</button>
                    <button type="button" className="min-h-11 px-2 underline" onClick={() => applyFollowUp('keep')}>{tr('directions.keep_current', 'Keep current draft only')}</button>
                  </div>
                </section>
              )}
              {mbDirectionsDraft?.parkedDraft && <p role="status" className="rounded-lg bg-indigo-50 px-3 py-2 text-xs text-indigo-900">
                {tr('directions.parked', 'Your earlier draft will be available again after you add this one to the pack.')}
                <button type="button" className="ms-2 min-h-11 font-bold underline" onClick={() => setMbDirectionsDraft(prev => {
                  const { parkedDraft, ...practice } = prev;
                  return { ...parkedDraft, incomingFollowUp: practice };
                })}>{tr('directions.back_to_earlier', 'Return to earlier draft')}</button>
              </p>}
              <input data-help-key="directions_title" autoFocus value={mbDirectionsDraft?.title || ''} onChange={e => setMbDirectionsDraft(p => ({ ...(p || {}), title: e.target.value }))} placeholder={t('directions.title_placeholder') || "Title (e.g. Tonight's homework)"} aria-label={t('directions.title_aria') || 'Directions title'} className="w-full min-h-11 text-xs border border-slate-300 rounded-lg p-2 bg-white text-slate-800" />
              <textarea data-help-key="directions_body" value={mbDirectionsDraft?.body || ''} onChange={e => setMbDirectionsDraft(p => ({ ...(p || {}), body: e.target.value }))} placeholder={t('directions.body_placeholder') || 'Directions for students: the steps, and what finished work looks like.'} aria-label={t('directions.body_aria') || 'Directions for students'} rows={6} className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white text-slate-800" />
              <div data-directions-format-bar="true" className="flex flex-wrap items-center justify-between gap-1.5">
                <div data-directions-format-tools="true" onKeyDown={e => {
                  if (e.defaultPrevented || e.isComposing || e.nativeEvent?.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                  if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
                  const btns = Array.from(e.currentTarget.querySelectorAll('button:not([disabled])')).filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
                  const cur = btns.indexOf(e.target);
                  if (cur < 0 || btns.length < 2) return;
                  let rtl = false;
                  try { rtl = getComputedStyle(e.currentTarget).direction === 'rtl'; } catch (_) { rtl = false; }
                  let next = cur;
                  if (e.key === 'Home') next = 0;
                  else if (e.key === 'End') next = btns.length - 1;
                  else if ((e.key === 'ArrowRight' && !rtl) || (e.key === 'ArrowLeft' && rtl)) next = (cur + 1) % btns.length;
                  else next = (cur - 1 + btns.length) % btns.length;
                  e.preventDefault();
                  btns[next]?.focus();
                }} className="flex flex-wrap items-center gap-1.5" role="group" aria-label={tr('directions.format_tools_aria', 'Quick formatting helpers')}>
                  <button
                    type="button"
                    data-directions-insert="step"
                    onClick={() => insertDirectionsSnippet('step')}
                    className="min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    + 1. {tr('directions.insert_step', 'Step')}
                  </button>
                  <button
                    type="button"
                    data-directions-insert="bullet"
                    onClick={() => insertDirectionsSnippet('bullet')}
                    className="min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    + • {tr('directions.insert_bullet', 'Bullet')}
                  </button>
                  {!bodyText.trim() && (
                    <button
                      type="button"
                      data-directions-insert="starter"
                      onClick={() => insertDirectionsSnippet('starter')}
                      className="min-h-11 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      ✨ {tr('directions.insert_starter', '3-Step Starter')}
                    </button>
                  )}
                </div>
                {bodyWordCount > 0 && (
                  <span data-directions-body-stats="true" className="text-xs font-semibold text-slate-600">
                    {bodyStepCount > 0
                      ? tr('directions.body_stats_steps', '{words} words · {steps} steps', { words: bodyWordCount, steps: bodyStepCount })
                      : tr('directions.body_stats_words', '{words} words', { words: bodyWordCount })}
                  </span>
                )}
              </div>
              <input data-help-key="directions_due" value={mbDirectionsDraft?.due || ''} onChange={e => setMbDirectionsDraft(p => ({ ...(p || {}), due: e.target.value }))} placeholder={t('directions.due_placeholder') || 'Due (optional, e.g. Friday)'} aria-label={t('directions.due_aria') || 'Due date'} className="w-full min-h-11 text-xs border border-slate-300 rounded-lg p-2 bg-white text-slate-800" />
              <details className="rounded-lg border border-slate-200 bg-slate-50 p-2" data-directions-preview>
                <summary className="min-h-11 inline-flex items-center cursor-pointer text-xs font-bold text-indigo-800">{previewLabel && previewLabel !== 'common.preview' ? previewLabel : 'Preview'}</summary>
                {directionsPreviewHtml
                  ? <div className="mt-3 text-sm text-slate-800 break-words" dangerouslySetInnerHTML={{ __html: (typeof window !== 'undefined' && typeof window.sanitizeHtml === 'function') ? window.sanitizeHtml(directionsPreviewHtml) : '' }} />
                  : <p className="mt-2 text-xs text-slate-600">{t('directions.body_placeholder') || 'Write directions to preview them here.'}</p>}
              </details>
              {(sequence.items.length > 1 || sequence.steps.length > 0) &&
                <DirectionsSequenceEditor sequence={sequence} tr={tr} paused={!!board?.enabled}
                  onOrder={order => setMbDirectionsDraft(prev => {
                    const { resourceOrder, ...rest } = prev || {};
                    return order.length ? { ...rest, resourceOrder:order.map(resourceRef => ({ resourceRef })) } : rest;
                  })} />}
              <div className="border-t border-indigo-100 pt-2">
                <label className="flex items-start gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={mbDirectionsDraft?.choiceBoard?.enabled === true}
                    onChange={e => {
                      const enabled = e.target.checked;
                      setConfirmClear(false);
                      setMbDirectionsDraft(p => {
                      const next = { ...(p || {}) };
                      next.choiceBoard = {
                        ...(!next.choiceBoard ? { rule: 'one', accessLabel: ruleLabel('one', 1), explanation: explanationDefault } : next.choiceBoard),
                        enabled,
                        title: next.choiceBoard?.title ?? boardTitleDefault,
                        prompt: next.choiceBoard?.prompt ?? boardPromptDefault,
                        choices: Array.isArray(next.choiceBoard?.choices) ? next.choiceBoard.choices : []
                      };
                      return next;
                      });
                    }}
                    aria-label={tr('directions.choice_board_enable', 'Offer an activity choice board')}
                    className="mt-0.5 w-4 h-4 accent-indigo-600 flex-shrink-0"
                  />
                  <span className="text-xs font-bold text-indigo-900">{tr('directions.choice_board_enable', 'Offer an activity choice board')}</span>
                </label>
                <p className="text-xs text-slate-600 mt-1 ms-6">{tr('directions.choice_board_hint', 'Students will see these pack activities as large, selectable cards on the directions page.')}</p>
                {board && !board.enabled && <div className="ms-6 mt-1 flex flex-wrap items-center gap-2 text-xs" data-directions-hidden-board>
                  <p role="status" className="text-slate-700">{tr('directions.hidden_board', 'Hidden from the pack. {n} cards are kept in this draft.', { n: _mbDirectionsChoiceDraftChoices.length })}</p>
                  {!confirmClear
                    ? <button type="button" className="min-h-11 font-bold text-rose-800 underline" onClick={() => setConfirmClear(true)}>{tr('directions.clear_board', 'Clear board')}</button>
                    : <>
                      <button type="button" className="min-h-11 rounded-lg bg-rose-800 px-2 text-white" onClick={() => {
                        setMbDirectionsDraft(prev => { const { choiceBoard, ...remaining } = prev; return remaining; });
                        setConfirmClear(false);
                      }}>{tr('directions.clear_confirm', 'Remove cards and wording')}</button>
                      <button type="button" className="min-h-11 px-2 font-bold underline" onClick={() => setConfirmClear(false)}>{tr('common.cancel', 'Cancel')}</button>
                    </>}
                </div>}
                {mbDirectionsDraft?.choiceBoard?.enabled === true && (
                  <div className="mt-2 ms-6 space-y-2">
                    <input
                      value={mbDirectionsDraft.choiceBoard.title || ''}
                      onChange={e => setMbDirectionsDraft(p => ({ ...(p || {}), choiceBoard: { ...(p?.choiceBoard || {}), enabled: true, title: e.target.value } }))}
                      aria-label={tr('directions.choice_board_title_aria', 'Activity choice board title')}
                      placeholder={boardTitleDefault}
                      className="w-full text-xs border border-indigo-200 rounded p-1.5 bg-white text-slate-800"
                    />
                    <textarea
                      value={mbDirectionsDraft.choiceBoard.prompt || ''}
                      onChange={e => setMbDirectionsDraft(p => ({ ...(p || {}), choiceBoard: { ...(p?.choiceBoard || {}), enabled: true, prompt: e.target.value } }))}
                      aria-label={tr('directions.choice_board_prompt_aria', 'Activity choice board instructions')}
                      placeholder={rulePrompt(board.rule, board.requiredCount)}
                      rows={2}
                      className="w-full text-xs border border-indigo-200 rounded p-1.5 bg-white text-slate-800"
                    />
                    <fieldset className="min-w-0 space-y-2 rounded-lg border border-indigo-200 bg-indigo-50 p-2 text-xs text-indigo-950" data-directions-rule>
                      <legend className="px-1 font-bold">{tr('directions.what_counts', 'What counts as finished?')}</legend>
                      <label className="block font-semibold">{tr('directions.completion_rule', 'Activity rule')}
                        <select value={board.rule || ''} className="mt-1 block min-h-11 w-full rounded border border-indigo-300 bg-white px-2 text-slate-800" onChange={e => changeRule(e.target.value, Number(board.requiredCount) || 2)}>
                          <option value="one">{tr('directions.choose_one_short', 'Choose one')}</option>
                          <option value="count">{tr('directions.choose_any_count', 'Choose a set number')}</option>
                          <option value="all">{tr('directions.all_short', 'Complete all')}</option>
                          <option value="">{tr('directions.cards_only', 'Cards only · keep separate goals')}</option>
                        </select>
                      </label>
                      {board.rule === 'count' && <label className="flex flex-wrap items-center gap-2 font-semibold">{tr('directions.required_number', 'Number to choose')}
                        <select value={board.requiredCount || 2} className="min-h-11 rounded border border-indigo-300 bg-white px-3 text-slate-800" onChange={e => changeRule('count', Number(e.target.value))}>
                          {[2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                      </label>}
                      {grouped && <>
                        <p>{tr('directions.two_checks', 'One goal tracks access to the activities. A second goal asks learners to show their thinking. Opening a card counts only from this assignment.')}</p>
                        <label className="block font-semibold">{tr('directions.learning_prompt', 'What should students show or explain?')}
                          <textarea maxLength={240} rows={2} value={board.explanation ?? explanationDefault} onChange={e => {
                            editExplanation(e.target.value); setReplacedPrompt(null);
                          }} className="mt-1 w-full rounded border border-indigo-300 bg-white p-2 font-normal text-slate-800" />
                        </label>
                        <details className="min-w-0 rounded-lg border border-indigo-200 bg-white p-2 text-slate-800" data-directions-prompt-ideas>
                          <summary className="min-h-11 cursor-pointer py-3 font-bold text-indigo-800">{tr('directions.try_prompt', 'Try a thinking prompt')}</summary>
                          <label className="block font-semibold">{tr('directions.pick_prompt', 'Choose a starting point')}
                            <select value={samplePrompt} data-directions-sample className="mt-1 block min-h-11 w-full rounded border border-indigo-300 bg-white px-2 font-normal" onChange={e => setSamplePrompt(e.target.value)}>
                              <option value="">{tr('directions.select_prompt', 'Select an example')}</option>
                              <option value="1">{tr('directions.explain_clue', 'Use a detail')}</option>
                              <option value="2">{tr('directions.explain_compare', 'Compare examples')}</option>
                              <option value="3">{tr('directions.explain_process', 'Explain a step')}</option>
                              <option value="4">{tr('directions.explain_new', 'Apply an idea')}</option>
                            </select>
                          </label>
                          {samplePrompt && <p className="my-2 leading-relaxed" data-directions-sample-text>{examplePrompts[Number(samplePrompt) - 1]}</p>}
                          {samplePrompt && <button type="button" className="mt-1 min-h-11 rounded-lg border border-indigo-400 px-2 font-bold text-indigo-900 disabled:opacity-50" data-directions-use-prompt
                            disabled={board.explanation === examplePrompts[Number(samplePrompt) - 1]} onClick={() => {
                              const next = examplePrompts[Number(samplePrompt) - 1];
                              setReplacedPrompt({ previous: board.explanation ?? explanationDefault, next });
                              editExplanation(next);
                            }}>{tr('directions.replace_prompt', 'Use this prompt')}</button>}
                          {replacedPrompt && board.explanation === replacedPrompt.next && <button type="button" className="min-h-11 px-2 font-bold text-indigo-800 underline" data-directions-undo-prompt
                            onClick={() => { editExplanation(replacedPrompt.previous); setReplacedPrompt(null); }}>{tr('directions.undo_prompt', 'Restore my previous prompt')}</button>}
                        </details>
                        {!!linkedGoals.length && <div className="min-w-0 rounded-lg border border-amber-400 bg-amber-50 p-2 text-amber-950" data-board-extra-goals>
                          <p className="font-bold">{tr('directions.extra_heading', 'These activities also have separate goals')}</p>
                          <p className="mt-1">{tr('directions.extra_hint', 'Marking an activity on paper or choosing a different card will leave its separate goal open. Keep the goal if everyone needs it, or review it below.')}</p>
                          {linkedGoals.map(({ card, goal, index }) => <div key={index} className="mt-2 border-t border-amber-300 pt-1">
                            <p className="break-words"><bdi className="font-bold">{card.label}</bdi> · <bdi>{goal.label}</bdi></p>
                            <button type="button" className="min-h-11 font-bold underline" data-directions-review-extra={index}
                              onClick={() => extraFields.current[index]?.focus()}>{tr('directions.review_extra', 'Review goal')}<span className="sr-only"> · {goal.label}</span></button>
                          </div>)}
                        </div>}
                        <p>{tr('directions.options_equal', 'Students can write, speak, draw or use paper. They can mark a paper activity without opening a digital resource.')}</p>
                        {(mbDirectionsDraft.objectives || []).some(o => o.kind === 'visited' && board.choices.some(c => c.resourceRef === o.resourceRef)) && <p role="status" className="font-bold">{tr('directions.combine_open', 'Open goals for these cards count together. Other goals below remain separate requirements.')}</p>}
                        {impossible && threshold > 1 && <p role="alert" className="font-bold text-rose-800">{tr('directions.unreachable', 'This rule needs {required} activities. Only {available} are available. Add cards or lower the number.', { required: threshold, available: safeChoicePreviewItems.length })}</p>}
                      </>}
                    </fieldset>
                    <div role="group" aria-label={tr('directions.choice_board_activities_group', 'Activities to include in the choice board')} className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {_alloDirectionsGoalResources.map(it => {
                        const choices = Array.isArray(mbDirectionsDraft.choiceBoard.choices) ? mbDirectionsDraft.choiceBoard.choices : [];
                        const included = choices.some(choice => choice.resourceRef === it.id);
                        const full = choices.length >= 6 && !included;
                        const station = _alloStationStyle(it.type);
                        return (
                          <label key={it.id} className={'flex items-start gap-2 rounded-lg border p-2 cursor-pointer transition-colors motion-reduce:transition-none ' + (included ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 bg-slate-50 hover:border-indigo-300')}>
                            <input
                              type="checkbox"
                              checked={included}
                              disabled={full}
                              onChange={() => setMbDirectionsDraft(p => {
                                const next = { ...(p || {}) };
                                const board = { ...(next.choiceBoard || {}), enabled: true };
                                const current = Array.isArray(board.choices) ? board.choices : [];
                                board.choices = current.some(choice => choice.resourceRef === it.id)
                                  ? current.filter(choice => choice.resourceRef !== it.id)
                                  : current.length >= 6
                                    ? current
                                    : [...current, { resourceRef: it.id, label: it.title || station.label, icon: station.icon || '', description: '' }];
                                next.choiceBoard = board;
                                return next;
                              })}
                              aria-label={tr('directions.choice_board_include_aria', 'Include {title} in activity choice board', { title: it.title || station.label })}
                              className="mt-0.5 w-4 h-4 accent-indigo-600 flex-shrink-0"
                            />
                            <span className="min-w-0">
                              <span className="block text-xs font-bold text-slate-800 truncate">{station.icon || '•'} {it.title || station.label}</span>
                              <span className="block text-xs text-slate-600">{station.label}</span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <p className="text-xs text-slate-600">{tr('directions.choice_board_range_hint', 'Choose 2–6 activities. Students can return to the directions page and choose another card later.')}</p>
                      <button
                        type="button"
                        onClick={() => { setPathIndex(0); setSimulation({}); setShowDirectionsChoicePreview(true); }}
                        disabled={!_mbDirectionsChoiceReady}
                        aria-label={tr('directions.choice_board_preview_aria', 'Preview student choice board')}
                        className={'min-h-11 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors motion-reduce:transition-none ' + (_mbDirectionsChoiceReady ? 'border-indigo-300 bg-indigo-50 text-indigo-800 hover:bg-indigo-100' : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-600')}
                      >
                        {tr('directions.choice_board_preview_btn', 'Preview student board')}
                      </button>
                    </div>
                    {_mbDirectionsChoiceStaleCount > 0 && (() => {
                      const availableChoiceIds = new Set(_alloDirectionsGoalResources.map(it => it.id));
                      const staleChoices = (Array.isArray(mbDirectionsDraft?.choiceBoard?.choices) ? mbDirectionsDraft.choiceBoard.choices : [])
                        .filter(choice => !availableChoiceIds.has(choice.resourceRef));
                      const removeStaleChoice = (refId) => setMbDirectionsDraft(p => ({
                        ...(p || {}),
                        choiceBoard: {
                          ...(p?.choiceBoard || {}),
                          enabled: true,
                          choices: (Array.isArray(p?.choiceBoard?.choices) ? p.choiceBoard.choices : []).filter(item => item.resourceRef !== refId)
                        }
                      }));
                      const removeAllStaleChoices = () => setMbDirectionsDraft(p => ({
                        ...(p || {}),
                        choiceBoard: {
                          ...(p?.choiceBoard || {}),
                          enabled: true,
                          choices: (Array.isArray(p?.choiceBoard?.choices) ? p.choiceBoard.choices : []).filter(item => availableChoiceIds.has(item.resourceRef))
                        }
                      }));
                      return (
                        <div role="alert" className="rounded-lg border border-rose-300 bg-rose-50 p-2 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-bold text-rose-800">{_mbDirectionsChoiceStaleCount === 1
                              ? tr('directions.choice_board_stale_one', '1 selected activity is no longer available in this pack. Remove it before saving.')
                              : tr('directions.choice_board_stale_many', '{n} selected activities are no longer available in this pack. Remove them before saving.', { n: _mbDirectionsChoiceStaleCount })}</p>
                            <button
                              type="button"
                              data-remove-all-stale-choices
                              onClick={removeAllStaleChoices}
                              className="min-h-11 rounded-lg border border-rose-400 bg-white px-2.5 py-1 text-xs font-bold text-rose-800 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                            >
                              {tr('directions.choice_board_remove_all_stale', 'Remove unavailable')}
                            </button>
                          </div>
                          {staleChoices.length > 0 && (
                            <ul className="space-y-1">
                              {staleChoices.map(choice => (
                                <li key={'stale-' + choice.resourceRef} className="flex items-center justify-between gap-2 rounded border border-rose-200 bg-white px-2 py-1 text-xs text-rose-900">
                                  <span className="truncate font-semibold">{choice.label || choice.resourceRef}</span>
                                  <button
                                    type="button"
                                    onClick={() => removeStaleChoice(choice.resourceRef)}
                                    aria-label={tr('directions.choice_board_remove_stale_aria', 'Remove unavailable activity {label}', { label: choice.label || choice.resourceRef })}
                                    className="min-h-11 shrink-0 rounded border border-rose-300 px-2 py-0.5 font-bold text-rose-800 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                                  >
                                    {tr('common.remove', 'Remove')}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })()}
                    {_mbDirectionsChoiceDraftChoices.length === 1 && _mbDirectionsChoiceStaleCount === 0 && (
                      <p role="alert" className="text-xs font-bold text-amber-700">{tr('directions.choice_board_need_one_more', 'Select one more activity to enable the choice board.')}</p>
                    )}
                    {_mbDirectionsChoiceDraftChoices.length === 0 && _alloDirectionsGoalResources.length > 0 && (
                      <p role="status" className="text-xs text-slate-600">{tr('directions.choice_board_need_two', 'Select at least two activities to preview or save this board.')}</p>
                    )}
                    {_mbDirectionsChoiceDraftChoices.length > 0 && (
                      <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2">
                        <p className="text-xs font-bold text-slate-700">{tr('directions.choice_board_descriptions', 'Optional card descriptions')}</p>
                        {_mbDirectionsChoiceDraftChoices.map(choice => (
                          <input
                            key={'description-' + choice.resourceRef}
                            value={choice.description || ''}
                            onChange={e => setMbDirectionsDraft(p => ({
                              ...(p || {}),
                              choiceBoard: {
                                ...(p?.choiceBoard || {}),
                                enabled: true,
                                choices: (Array.isArray(p?.choiceBoard?.choices) ? p.choiceBoard.choices : []).map(item => item.resourceRef === choice.resourceRef ? { ...item, description: e.target.value } : item)
                              }
                            }))}
                            aria-label={tr('directions.choice_board_desc_aria', 'Description for {label}', { label: choice.label })}
                            placeholder={tr('directions.choice_board_desc_placeholder', 'Optional: what students will do here')}
                            className="w-full rounded border border-slate-300 bg-white p-1.5 text-xs text-slate-800"
                          />
                        ))}
                      </div>
                    )}
                    {showDirectionsChoicePreview && (
                      <div role="presentation" className="no-print print:hidden fixed inset-0 z-[410] flex items-center justify-center bg-black/50 p-4"
                        onMouseDown={e => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; previewBackdropDownRef.current = (e.target === e.currentTarget); }}
                        onClick={e => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; const allow = previewBackdropDownRef.current !== false; previewBackdropDownRef.current = null; if (e.target === e.currentTarget && allow) setShowDirectionsChoicePreview(false); }}
                        onKeyDown={e => { if (e.target && typeof e.target.closest === 'function' && e.target.closest('[data-allo-reading-settings]')) return; if (e.defaultPrevented || e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return; const stack = typeof window !== 'undefined' ? window.__alloFocusTrapStack : null; if (Array.isArray(stack) && stack.length > 0 && previewDialogRef.current && stack[stack.length - 1]?.root !== previewDialogRef.current) return; if (e.key === 'Escape') { try { if (e.target && typeof e.target.matches === 'function' && e.target.matches('select:open')) return; } catch (_) {} e.preventDefault(); e.stopPropagation(); const openDetails = e.target && typeof e.target.closest === 'function' ? e.target.closest('details[open]') : null; if (openDetails && previewDialogRef.current && previewDialogRef.current.contains(openDetails)) { openDetails.open = false; const sum = openDetails.querySelector(':scope > summary'); if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true }); return; } setShowDirectionsChoicePreview(false); } }}>
                        <div ref={previewDialogRef} tabIndex={-1} data-directions-composer="true" data-reading-theme={readingTheme && readingTheme !== 'default' ? readingTheme : undefined} role="dialog" aria-modal="true" aria-labelledby="directions-choice-preview-title" className="allo-docsuite max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-slate-50 p-4 shadow-2xl" onClick={e => e.stopPropagation()}>
                          <div className="mb-3 flex items-start gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold uppercase tracking-wide text-indigo-700">{tr('directions.student_preview_badge', 'Student preview')}</p>
                              <h3 id="directions-choice-preview-title" className="text-base font-black text-slate-900">{mbDirectionsDraft.choiceBoard.title || boardTitleDefault}</h3>
                              <p className="mt-1 text-xs text-slate-600">{mbDirectionsDraft.choiceBoard.prompt?.trim() || rulePrompt(board.rule, board.requiredCount)}</p>
                            </div>
                            <button type="button" onClick={() => setShowDirectionsChoicePreview(false)} aria-label={tr('directions.close_preview_aria', 'Close student choice board preview')} className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-600 hover:bg-slate-100"><X size={16} aria-hidden="true" /></button>
                          </div>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {safeChoicePreviewItems.map(({ choice, resource }) => {
                              const station = _alloStationStyle(resource.type) || { icon: '•', label: '' };
                              return (
                                <article key={'preview-' + choice.resourceRef} className="flex min-h-24 items-start gap-3 rounded-xl border-2 border-indigo-100 bg-white p-3 shadow-sm">
                                  <span aria-hidden="true" className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-xl text-white shadow-sm">{choice.icon || station.icon || '•'}</span>
                                  <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-black text-slate-800">{choice.label}</span>
                                    <span className="mt-1 block text-xs font-bold uppercase tracking-wide text-indigo-700">{station.label}</span>
                                    {choice.description && <span className="mt-1 block text-xs leading-5 text-slate-600">{choice.description}</span>}
                                    {trial ? <span className="mt-2 flex flex-wrap gap-1">
                                      <button type="button" data-preview-visit={choice.resourceRef}
                                        aria-label={tr('directions.try_open', 'Try opening {name}', { name: choice.label })}
                                        className="min-h-11 rounded border border-indigo-300 px-2 text-xs font-bold text-indigo-800"
                                        aria-pressed={!!simulation.choiceAccess?.includes(choice.resourceRef)}
                                        onClick={() => practiceChoice('choiceAccess', choice.resourceRef)}>
                                        {simulation.choiceAccess?.includes(choice.resourceRef) ? tr('directions.preview_opened', 'Opened ✓') : tr('directions.open_activity', 'Open activity')}
                                      </button>
                                      <button type="button" data-preview-paper={choice.resourceRef}
                                        aria-label={tr('directions.try_paper', 'Try {name} on paper', { name: choice.label })}
                                        className="min-h-11 rounded border border-slate-300 px-2 text-xs font-bold text-slate-800"
                                        aria-pressed={!!simulation.paperChoices?.includes(choice.resourceRef)}
                                        onClick={() => practiceChoice('paperChoices', choice.resourceRef)}>
                                        {tr('directions.paper', 'On paper')}{simulation.paperChoices?.includes(choice.resourceRef) ? ' ✓' : ''}
                                      </button>
                                    </span> : <span className="mt-2 block text-xs font-bold text-indigo-700">{tr('directions.open_activity', 'Open activity')} <ArrowRight size={12} className="inline" aria-hidden="true" /></span>}
                                  </span>
                                </article>
                              );
                            })}
                          </div>
                          {trial ? <div className="mt-3 space-y-2 rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-950">
                            <p role="status" aria-atomic="true" className="font-bold" data-preview-total>{tr('directions.trial_goals', 'Goals complete · {done}/{total}', { done: trial.done, total: trial.total })}</p>
                            {impossible && <p role="alert">{tr('directions.preview_impossible', 'This path cannot be completed. Close the preview and lower the required number or restore a missing card.')}</p>}
                            {path && <details className="min-w-0 rounded-lg border border-indigo-300 bg-white p-2 text-slate-800" data-directions-paths>
                              <summary className="min-h-11 cursor-pointer py-3 font-bold text-indigo-800">
                                {tr('directions.path_summary', 'Activity combinations checked on screen and paper · {ready}/{total}', { ready: paths.filter(p => p.opened && p.paper).length, total: paths.length })}
                              </summary>
                              <p className="leading-relaxed">{tr('directions.path_hint', 'Each set has just enough cards for the activity rule. Try it below, then add an explanation. Separate goals still apply.')}</p>
                              <label className="mt-2 block font-bold">{tr('directions.pick_set', 'Activity combination')}
                                <select className="mt-1 block min-h-11 w-full rounded border border-indigo-300 bg-white px-2 text-slate-800" data-path-picker value={paths.indexOf(path)} onChange={e => setPathIndex(Number(e.target.value))}>
                                  {paths.map((p, index) => <option value={index} key={index}>{index + 1} · {p.cards.map(c => c.label).join(' + ')}</option>)}
                                </select>
                              </label>
                              <div aria-live="polite" data-path-detail className="mt-2 space-y-2">
                                <ul className="list-disc space-y-1 break-words ps-5">{path.cards.map((c, i) => <li key={i}><bdi>{c.label}</bdi></li>)}</ul>
                                {(!path.opened || !path.paper) && <p className="font-bold text-rose-800">{tr('directions.path_problem', 'This set did not meet the activity rule. Check the selected cards before sharing.')}</p>}
                                {!!chosenPathExtras.length && <p className="rounded bg-amber-50 p-2 text-amber-950" data-path-extra>{tr('directions.outside_set', 'These goals require another card.')} {chosenPathExtras.map(({ card, goal }) => card.label + ' · ' + goal.label).join(' / ')}</p>}
                                {!!linkedGoals.length && <p>{tr('directions.separate_on_paper', 'A paper check cannot complete a separate digital goal.')}</p>}
                              </div>
                              <div className="mt-1 flex flex-wrap gap-2">
                                <button type="button" className="min-h-11 rounded-lg bg-indigo-700 px-2 font-bold text-white" data-path-open onClick={() => tryPath('choiceAccess')}>{tr('directions.try_set', 'Try opening this set')}</button>
                                <button type="button" className="min-h-11 rounded-lg border border-indigo-400 px-2 font-bold text-indigo-800" data-path-paper onClick={() => tryPath('paperChoices')}>{tr('directions.try_set_paper', 'Try this set on paper')}</button>
                              </div>
                            </details>}
                            <ul className="space-y-2">
                              {trial.goals.map(goal => <li key={goal.id}>
                                <span className="font-bold">{goal.done ? '✓ ' : '○ '}{goal.label}</span>
                                {goal.progressText && <span> · {goal.progressText}</span>}
                                {goal.response && <label className="mt-1 block">{tr('directions.try_answer', 'Try sharing an explanation')}
                                  <select data-preview-response className="mt-1 block min-h-11 w-full rounded border border-indigo-300 bg-white px-2 text-slate-800"
                                    value={simulation.boardResponse?.mode || ''} onChange={e => {
                                      const mode = e.target.value;
                                      setSimulation(p => ({ ...p, boardResponse: { mode, answer: mode === 'written' ? 'Sample explanation' : '', shared: !!mode } }));
                                    }}>
                                    <option value="">{tr('directions.not_yet', 'Not yet')}</option>
                                    <option value="written">{tr('directions.written', 'Written explanation')}</option>
                                    <option value="spoken">{tr('directions.spoken', 'Spoken explanation')}</option>
                                    <option value="visual">{tr('directions.visual', 'Drawing or model')}</option>
                                    <option value="paper">{tr('directions.paper', 'On paper')}</option>
                                  </select>
                                </label>}
                                {goal.kind === 'manual' && !goal.response && <button type="button" aria-pressed={goal.done} className="ms-2 min-h-11 underline" onClick={() => setSimulation(p => ({ ...p, manual: { ...p.manual, [goal.id]: !goal.done } }))}>{tr('directions.try_check', 'Try self-check')}</button>}
                              </li>)}
                            </ul>
                            <p>{tr('directions.practice_no_save', 'Try each path. This preview leaves student progress unchanged. Other automatic goals need activity in the pack.')}</p>
                            <button type="button" className="min-h-11 font-bold underline" onClick={() => setSimulation({})}>{tr('directions.reset_trial', 'Reset preview')}</button>
                          </div> : <p className="mt-3 text-xs text-slate-600">{tr('directions.preview_footer_note', 'This preview shows the cards students will see on the directions page.')}</p>}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="border-t border-slate-100 pt-2">
                <p className="text-xs font-bold text-slate-600 mb-1">{t('directions.objectives') || 'Goals (auto-check where possible)'}</p>
                {(mbDirectionsDraft?.objectives || []).map((o, oi) => {
                  if (!o || typeof o !== 'object') return null;
                  const xpRaw = Object.prototype.hasOwnProperty.call(numDrafts, o.id + ':xp') ? numDrafts[o.id + ':xp'] : null;
                  const xpNum = xpRaw === null ? null : Number(xpRaw);
                  const xpInvalid = o.kind === 'xp' && xpRaw !== null && xpRaw !== '' && (!Number.isFinite(xpNum) || xpNum < 1 || xpNum > 1000);
                  const timeRaw = Object.prototype.hasOwnProperty.call(numDrafts, o.id + ':time') ? numDrafts[o.id + ':time'] : null;
                  const timeNum = timeRaw === null ? null : Number(timeRaw);
                  const timeInvalid = o.kind === 'time' && timeRaw !== null && timeRaw !== '' && (!Number.isFinite(timeNum) || timeNum < 1 || timeNum > 240);
                  return (
                  <div key={o.id} className="mb-1">
                  <div data-directions-goal-row="" className="flex items-center gap-1.5">
                    <span className={'text-xs font-bold uppercase rounded px-1 py-0.5 flex-shrink-0 ' + (o.kind === 'xp' ? 'bg-indigo-50 text-indigo-700' : (o.kind === 'game' ? 'bg-emerald-50 text-emerald-700' : (o.kind === 'manual' ? 'bg-slate-100 text-slate-600' : 'bg-sky-50 text-sky-700')))}>{o.kind === 'manual' ? (t('directions.kind_manual') || 'self-check') : (o.kind === 'visited' ? (t('directions.kind_visited') || 'opened') : (o.kind === 'responded' ? (t('directions.kind_responded') || 'answered') : (o.kind === 'completed' ? (t('directions.kind_completed') || 'finished') : (o.kind === 'time' ? (t('directions.kind_time') || 'time') : o.kind))))}</span>
                    <input ref={el => { extraFields.current[oi] = el; }} value={o.label} onChange={e => setMbDirectionsDraft(p => { const list = [...((p && p.objectives) || [])]; list[oi] = { ...list[oi], label: e.target.value }; return { ...(p || {}), objectives: list }; })} aria-label={t('directions.objective_label') || 'Goal label'} className="flex-1 min-w-0 min-h-11 text-xs border border-slate-300 rounded px-2 py-1 bg-white text-slate-800" />
                    {o.kind === 'xp' && <input type="number" min="1" max="1000" aria-invalid={xpInvalid ? 'true' : undefined} aria-describedby={xpInvalid ? `dir-xp-err-${o.id}` : undefined} value={xpRaw !== null ? xpRaw : (o.amount ?? 25)} onChange={e => {
                      const raw = e.target.value;
                      const key = o.id + ':xp';
                      setNumDrafts(prev => ({ ...prev, [key]: raw }));
                      const parsed = Number(raw);
                      if (raw !== '' && Number.isFinite(parsed) && parsed >= 1 && parsed <= 1000) {
                        setMbDirectionsDraft(p => { const list = [...((p && p.objectives) || [])]; if (list[oi]) list[oi] = { ...list[oi], amount: Math.round(parsed) }; return { ...(p || {}), objectives: list }; });
                      }
                    }} onBlur={e => {
                      const raw = e.target.value;
                      const key = o.id + ':xp';
                      const parsed = Number(raw);
                      const amt = raw === '' ? (o.amount || 25) : Math.max(1, Math.min(1000, Number.isFinite(parsed) ? Math.round(parsed) : 1));
                      setNumDrafts(prev => { const next = { ...prev }; delete next[key]; return next; });
                      setMbDirectionsDraft(p => { const list = [...((p && p.objectives) || [])]; if (list[oi]) list[oi] = { ...list[oi], amount: amt }; return { ...(p || {}), objectives: list }; });
                    }} aria-label={t('directions.xp_amount') || 'XP amount'} className={'w-16 min-h-11 text-xs border rounded px-2 py-1 bg-white text-slate-800 flex-shrink-0 ' + (xpInvalid ? 'border-rose-600' : 'border-slate-300')} />}
                    {o.kind === 'time' && <input type="number" min="1" max="240" aria-invalid={timeInvalid ? 'true' : undefined} aria-describedby={timeInvalid ? `dir-time-err-${o.id}` : undefined} value={timeRaw !== null ? timeRaw : (o.minutes ?? 10)} onChange={e => {
                      const raw = e.target.value;
                      const key = o.id + ':time';
                      setNumDrafts(prev => ({ ...prev, [key]: raw }));
                      const parsed = Number(raw);
                      if (raw !== '' && Number.isFinite(parsed) && parsed >= 1 && parsed <= 240) {
                        setMbDirectionsDraft(p => { const list = [...((p && p.objectives) || [])]; if (list[oi]) list[oi] = { ...list[oi], minutes: Math.round(parsed) }; return { ...(p || {}), objectives: list }; });
                      }
                    }} onBlur={e => {
                      const raw = e.target.value;
                      const key = o.id + ':time';
                      const parsed = Number(raw);
                      const mins = raw === '' ? (o.minutes || 10) : Math.max(1, Math.min(240, Number.isFinite(parsed) ? Math.round(parsed) : 1));
                      setNumDrafts(prev => { const next = { ...prev }; delete next[key]; return next; });
                      setMbDirectionsDraft(p => { const list = [...((p && p.objectives) || [])]; if (list[oi]) list[oi] = { ...list[oi], minutes: mins }; return { ...(p || {}), objectives: list }; });
                    }} aria-label={t('directions.time_minutes') || 'Minutes'} className={'w-16 min-h-11 text-xs border rounded px-2 py-1 bg-white text-slate-800 flex-shrink-0 ' + (timeInvalid ? 'border-rose-600' : 'border-slate-300')} />}
                    <button type="button" onClick={() => setMbDirectionsDraft(p => ({ ...(p || {}), objectives: ((p && p.objectives) || []).filter(x => x.id !== o.id) }))} aria-label={t('directions.remove_objective') || 'Remove goal'} className="min-h-11 min-w-11 inline-flex items-center justify-center text-slate-600 hover:text-rose-600 p-0.5 flex-shrink-0"><X size={12} aria-hidden="true" /></button>
                  </div>
                  {xpInvalid && <p id={`dir-xp-err-${o.id}`} role="alert" className="mt-0.5 text-xs font-bold text-rose-700">{t('directions.xp_range_error') || 'Enter XP between 1 and 1000.'}</p>}
                  {timeInvalid && <p id={`dir-time-err-${o.id}`} role="alert" className="mt-0.5 text-xs font-bold text-rose-700">{t('directions.time_range_error') || 'Enter minutes between 1 and 240.'}</p>}
                  </div>
                  );
                })}
                {/* Write-your-own comes FIRST: most goals a teacher actually wants
                    ("explain it in your own words") can never be auto-checked, and
                    burying that behind a row of game chips taught the opposite. */}
                <div className="flex items-center gap-1.5 mt-1">
                  <input
                    value={mbDirectionsGoalText}
                    onChange={e => setMbDirectionsGoalText(e.target.value)}
                    onKeyDown={e => {
                      if (e.nativeEvent?.isComposing || e.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
                      if (e.key !== 'Enter' || !mbDirectionsGoalText.trim()) return;
                      e.preventDefault();
                      setMbDirectionsDraft(p => ({ ...(p || {}), objectives: [...((p && p.objectives) || []), { id: generateUUID(), kind: 'manual', label: mbDirectionsGoalText.trim() }] }));
                      setMbDirectionsGoalText('');
                    }}
                    placeholder={t('directions.goal_write_placeholder') || 'Write a goal in your own words…'}
                    aria-label={t('directions.goal_write_label') || 'Write a goal'}
                    className="flex-1 min-w-0 min-h-11 text-xs border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!mbDirectionsGoalText.trim()) return;
                      setMbDirectionsDraft(p => ({ ...(p || {}), objectives: [...((p && p.objectives) || []), { id: generateUUID(), kind: 'manual', label: mbDirectionsGoalText.trim() }] }));
                      setMbDirectionsGoalText('');
                    }}
                    disabled={!mbDirectionsGoalText.trim()}
                    className="min-h-11 text-xs font-bold text-slate-700 bg-slate-100 border border-slate-300 hover:border-slate-400 rounded px-2.5 py-1 transition-all motion-reduce:transition-none disabled:opacity-60 flex-shrink-0"
                  >+ {t('directions.goal_add') || 'Add'}</button>
                </div>
                {/* Auto-checking goals are DERIVED from the resource, never a fixed
                    chip row. A fixed row is how "+ Word Scramble" survived for weeks
                    pointing at a game that never reported a completion. */}
                <div className="mt-2">
                  <label className="block text-xs font-bold text-slate-600 mb-1" htmlFor="dir-goal-res">{t('directions.goal_attach') || 'Auto-check against a resource'}</label>
                  <select
                    id="dir-goal-res"
                    value={mbDirectionsGoalRes}
                    onChange={e => setMbDirectionsGoalRes(e.target.value)}
                    className="w-full min-h-11 text-xs border border-slate-300 rounded px-2 py-1.5 bg-white text-slate-800"
                  >
                    <option value="">{safeGoalResources.length ? (t('directions.goal_pick_resource') || 'Pick something in this pack…') : (t('directions.goal_no_resources') || 'No pack resources yet')}</option>
                    {safeGoalResources.map(it => (
                      <option key={it.id} value={it.id}>{((_alloStationStyle(it.type) || {}).icon || '') + ' ' + (it.title || it.type)}</option>
                    ))}
                  </select>
                  {mbDirectionsGoalRes && (() => {
                    const _res = safeGoalResources.find(it => it.id === mbDirectionsGoalRes);
                    const _opts = Array.isArray(_alloGoalOptionsForResource(_res)) ? _alloGoalOptionsForResource(_res) : [];
                    if (!_opts.length) return null;
                    return (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {_opts.map(opt => (
                          <button
                            type="button"
                            key={opt.kind + ':' + (opt.gameType || '')}
                            onClick={() => setMbDirectionsDraft(p => ({ ...(p || {}), objectives: [...((p && p.objectives) || []), {
                              id: generateUUID(),
                              kind: opt.kind,
                              label: (() => { const localized = typeof t === 'function' ? t(opt.labelKey, { title: (_res && _res.title) || '' }) : ''; return localized && localized !== opt.labelKey ? localized : opt.label; })(),
                              ...(opt.gameType ? { gameType: opt.gameType } : {}),
                              ...(opt.minutes ? { minutes: opt.minutes } : {}),
                              ...(opt.kind === 'manual' ? {} : { resourceRef: mbDirectionsGoalRes })
                            }] }))}
                            className={'min-h-11 inline-flex items-center text-xs font-bold rounded-full px-2 py-0.5 border transition-all motion-reduce:transition-none ' + (opt.kind === 'game' ? 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:border-emerald-400' : (opt.kind === 'manual' ? 'text-slate-600 bg-slate-50 border-slate-200 hover:border-slate-400' : 'text-sky-700 bg-sky-50 border-sky-200 hover:border-sky-400'))}
                          >+ {opt.label}</button>
                        ))}
                      </div>
                    );
                  })()}
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  <button type="button" onClick={() => setMbDirectionsDraft(p => ({ ...(p || {}), objectives: [...((p && p.objectives) || []), { id: generateUUID(), kind: 'xp', amount: 25, label: tr('directions.earn_xp_default', 'Earn {n} XP', { n: 25 }) }] }))} className="min-h-11 inline-flex items-center text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:border-indigo-400 rounded-full px-2 py-0.5 transition-all motion-reduce:transition-none">{tr('directions.add_xp_btn', '+ XP')}</button>
                </div>
                <p className="text-xs text-slate-600 mt-1">{t('directions.objectives_note') || "Goals check off on the student's device — a formative guide, not a grade, and nothing is ever locked."}</p>
                {((mbDirectionsDraft?.objectives || []).length > 0 || grouped) && (
                  <label className="flex items-center gap-1.5 mt-1 cursor-pointer select-none">
                    <input type="checkbox" checked={mbDirectionsDraft?.softGate === true} onChange={e => setMbDirectionsDraft(p => ({ ...(p || {}), softGate: e.target.checked }))} className="w-3.5 h-3.5 accent-amber-600" />
                    <span className="text-xs text-slate-600">{t('directions.soft_gate_label') || 'Gently suggest finishing goals before the rest of the pack (a friendly tip — never a lock)'}</span>
                  </label>
                )}
              </div>
              <button type="button" data-help-key="directions_draft" onClick={deriveDirectionsDraft} disabled={sequenceUnavailable || directionsDeriving || !!draftAiDoor?.disabled} title={draftAiDoor?.title || undefined} className="min-h-11 w-full flex items-center justify-center gap-2 text-xs font-bold text-indigo-800 hover:text-indigo-900 bg-indigo-50 border border-indigo-300 hover:border-indigo-400 rounded-lg p-2 transition-all motion-reduce:transition-none disabled:opacity-60">
                <Sparkles size={13} aria-hidden="true" /> {directionsDeriving ? (t('directions.drafting') || 'Drafting…') : (t('directions.draft_for_me') || 'Draft for me (from lesson plan + pack)')}
              </button>
            </div>
            <div data-directions-actions="" className="pt-3 shrink-0 bg-white">
              {typeof onRehearseDirections === 'function' && bodyText.trim() && (
                <button type="button" data-directions-rehearse="" className="min-h-11 w-full mb-2 text-xs font-bold text-indigo-800 hover:text-indigo-900 bg-indigo-50 border border-indigo-300 hover:border-indigo-400 rounded-lg p-2 disabled:opacity-50"
                  disabled={sequenceUnavailable || directionsDeriving || !!mbDirectionsDraft?.incomingFollowUp || (board?.enabled && (!_mbDirectionsChoiceReady || impossible))}
                  onClick={onRehearseDirections}>
                  {tr('directions.rehearse_draft', 'Rehearse these directions')}
                </button>
              )}
              <div className="flex gap-2">
                <button type="button" data-help-key="directions_add_pack" disabled={sequenceUnavailable || !!mbDirectionsDraft?.incomingFollowUp || (board?.enabled && (!_mbDirectionsChoiceReady || impossible))} onClick={() => updating ? addDirectionsToPack('update-guide') : addDirectionsToPack()} className="min-h-11 flex-1 text-xs font-bold text-emerald-800 hover:text-emerald-900 bg-emerald-50 border border-emerald-300 hover:border-emerald-400 rounded-lg p-2 disabled:opacity-50 transition-all motion-reduce:transition-none">{updating ? tr('directions.order_save','Save changes') : (t('directions.add') || 'Add to pack')}</button>
                <button type="button" onClick={() => setShowDirectionsComposer(false)} className="min-h-11 text-xs text-slate-600 hover:text-slate-700 border border-slate-200 rounded-lg px-3 transition-all motion-reduce:transition-none">{t('common.cancel') || 'Cancel'}</button>
              </div>
              <p className="text-xs text-slate-600 text-center">{t('directions.review_note') || 'AI drafts are a starting point — review before adding. You know your students; the AI does not.'}</p>
            </div>
          </div>
        </div>
  );
}

// Keep titles in the view and save only references. A duplicate public ID
// cannot safely identify a single activity after export and reimport.
function directionsSequence(resources, order, allowed) {
  const byId = new Map();
  for (const row of resources) {
    if (!row?.id || row.type === 'directions') continue;
    const id = String(row.id);
    if (!id.trim() || id.length > 200 || ['__proto__','prototype','constructor'].includes(id)) continue;
    byId.set(id, byId.has(id) || (allowed && !allowed.has(id)) ? null : { id, title:String(row.title || row.data?.title || row.type) });
  }
  const items = [...byId.values()].filter(Boolean);
  const steps = Array.isArray(order) ? order.map(entry => String(entry?.resourceRef || '')) : [];
  const chosen = new Set(steps);
  return { items, byId, steps, available:items.filter(item => !chosen.has(item.id)),
    missing:steps.some(id => !byId.get(id)) || chosen.size !== steps.length || steps.length > 250 };
}

function DirectionsSequenceEditor({ sequence, tr, paused, onOrder }) {
  const { steps, byId, items, available, missing } = sequence;
  const [search, setSearch] = React.useState('');
  const [announcement, announce] = React.useState('');
  const [undo, remember] = React.useState(null);
  const root = React.useRef(null);
  const focusAfter = React.useRef(null);
  React.useLayoutEffect(() => {
    if (!paused && missing && root.current) root.current.open = true;
  }, [paused, missing]);
  const label = (key, fallback, vars) => tr('directions.order_' + key, fallback, vars);
  const title = label('title','Lesson order');
  const summary = steps.length ? label('count','Steps selected · {count}', { count:steps.length })
    : label('default','Collection order');
  const searchKey = search.trim().toLocaleLowerCase();
  const filtered = !searchKey ? available : available.filter(row => row.title.toLocaleLowerCase().includes(searchKey));
  React.useLayoutEffect(() => {
    if (!focusAfter.current || !root.current) return;
    const { index, selector } = focusAfter.current;
    focusAfter.current = null;
    const target = root.current.querySelectorAll(selector)[index] || root.current.querySelector('summary');
    target?.focus({ preventScroll:true });
    target?.scrollIntoView?.({ block:'nearest' });
  }, [steps]);
  const change = (ids, message, selector, index = 0) => {
    announce(message);
    focusAfter.current = { selector, index };
    onOrder(ids);
  };
  const put = (ids, index, selector) => {
    change(ids, label('position','Step {step} of {count} · {name}',
      { step:index + 1, count:ids.length, name:byId.get(ids[index])?.title || '' }), selector, index);
  };
  const move = (index, distance) => {
    const destination = index + distance;
    if (destination < 0 || destination >= steps.length) return;
    const ids = steps.slice();
    [ids[index], ids[destination]] = [ids[destination], ids[index]];
    remember(null);
    put(ids, destination, distance < 0 ? '[data-order-up]' : '[data-order-down]');
  };
  const button = 'min-h-11 rounded-lg border border-indigo-200 bg-white px-2 text-sm font-bold text-indigo-800 hover:bg-indigo-50';
  if (paused) return steps.length ? (
    <p className="text-xs text-slate-700">{label('paused','The choice board sets the route. Turn it off to use your selected lesson order.')}</p>
  ) : null;
  return <details ref={root} data-directions-order="" className="min-w-0 rounded-lg border border-indigo-200 bg-slate-50 p-2">
    <summary className="min-h-11 cursor-pointer rounded-lg py-2 text-sm font-bold text-indigo-900">
      {title} <span className="ms-1 inline-block rounded-lg bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-800">{summary}</span>
    </summary>
    <p className="mb-2 text-sm text-slate-700">{label('hint','Choose the steps for Continue lesson. Everything else stays available in Explore resources. Your written directions stay as you wrote them.')}</p>
    <p role="status" aria-atomic="true" className="sr-only">{announcement}</p>
    {steps.length > 0 && <ol data-order-list="" className="m-0 list-none space-y-1 p-0">
      {steps.map((id, index) => {
        const name = byId.get(id)?.title || label('unknown','Unavailable activity');
        const up = label('up','Move {name} earlier',{ name });
        const down = label('down','Move {name} later',{ name });
        const remove = label('remove','Remove {name} from the lesson order',{ name });
        return <li key={missing ? index : id} className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
          <span className="flex min-w-0 items-baseline gap-2 p-1 text-sm font-semibold text-slate-800" style={{flex:'1 1 11rem'}}>
            <span className="rounded-md bg-indigo-50 px-2 py-1 font-bold text-indigo-800">{index+1}</span><bdi>{name}</bdi>
          </span>
          <div className="ms-auto flex flex-wrap gap-1">
            <button type="button" data-order-up="" aria-label={up} title={up} aria-disabled={!index}
              className={button} onClick={() => move(index,-1)}><svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true"><path d="M4 9l6-6 6 6M10 3v14"/></svg></button>
            <button type="button" data-order-down="" aria-label={down} title={down} aria-disabled={index === steps.length - 1}
              className={button} onClick={() => move(index,1)}><svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true"><path d="M4 11l6 6 6-6M10 17V3"/></svg></button>
            <button type="button" data-order-remove="" aria-label={remove} title={remove} className={button}
              onClick={() => {
                const ids = steps.filter((_, i) => i !== index);
                remember(steps);
                change(ids, label('removed','Removed {name} from this order.',{name}), ids.length ? '[data-order-remove]' : '[data-order-undo]', Math.max(0,Math.min(index,ids.length-1)));
              }}><svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true"><path d="M4 4l12 12M4 16L16 4"/></svg></button>
          </div>
        </li>;
      })}
    </ol>}
    {missing && <p role="alert" className="mt-2 text-sm font-bold text-amber-900">{label('missing','Remove unavailable or repeated steps, or use collection order before saving.')}</p>}
    <div className="my-2 flex flex-wrap gap-2">
      {steps.length ? <button type="button" className={button} data-order-default="" onClick={() => {
        remember(steps);
        change([],label('default','Collection order'),'[data-order-undo]');
      }}>{label('reset','Use collection order')}</button> : items.length > 0 && items.length <= 250 &&
        <button type="button" className={button} data-order-all="" onClick={() => {
          remember(null);
          put(items.map(row => row.id),0,'[data-order-down]');
        }}>{label('all','Start with all activities')}</button>}
      {undo && <button type="button" className={button} data-order-undo="" onClick={() => {
        change(undo,label('restored','Previous order restored.'),'summary');
        remember(null);
      }}>{tr('common.undo','Undo')}</button>}
    </div>
    {available.length > 0 && steps.length < 250 && <div>
      <h4 className="mb-1 text-sm font-bold text-slate-800">{label('add','Add a step')}</h4>
      {items.length > 8 && <input type="search" autoComplete="off"
        className="mb-2 block min-h-11 w-full rounded-lg border border-slate-400 bg-white px-2 text-slate-900"
        value={search} onChange={e => setSearch(e.target.value)}
        onKeyDown={e => { if (e.key === 'Escape' && search && !e.isComposing) { e.preventDefault(); e.stopPropagation(); setSearch(''); } }}
        aria-label={tr('resource_nav.find_resource','Find a resource')} placeholder={tr('resource_nav.find_resource','Find a resource')} />}
      {filtered.length === 0 && <p role="status" className="text-sm">{tr('resource_nav.no_results','No matching resources')}</p>}
      {filtered.map(row => <button key={row.id} type="button" data-order-add="" className={button + ' mb-1 flex w-full items-center gap-2 text-start'}
        aria-label={label('add_named','Add {name} to the lesson order',{name:row.title})}
        onClick={() => {
          remember(null);
          setSearch('');
          put([...steps, row.id],steps.length,'[data-order-up]');
        }}>
        <span className="text-lg" aria-hidden="true">+</span><bdi>{row.title}</bdi>
      </button>)}
    </div>}
  </details>;
}

function _ensureDirectionsComposerA11yCss() {
  if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || typeof document.createElement !== 'function') return;
  if (document.getElementById('allo-directions-composer-a11y-css')) return;
  const st = document.createElement('style');
  st.id = 'allo-directions-composer-a11y-css';
  st.textContent = [
    '[data-directions-overlay] { container:directions-space / size; padding:min(1rem,16px); }',
    '[data-directions-composer] [data-directions-top] { flex-wrap:wrap; }',
    '[data-directions-top] h2 { min-inline-size:6em; white-space:normal; overflow-wrap:anywhere; }',
    '[data-directions-actions] > div { flex-wrap:wrap; }',
    '[data-directions-goal-row] { flex-wrap:wrap; }',
    '[data-directions-goal-row] > span { max-inline-size:100%; overflow-wrap:anywhere; }',
    '[data-directions-goal-row] > button { margin-inline-start:auto; }',
    '@container directions-space (max-width:28rem) {',
    '  [data-directions-goal-row] { margin-block:0.75rem; }',
    '  [data-directions-goal-row] > input:not([type=number]) { flex:1 0 100%; }',
    '}',
    // In short windows or with enlarged text, fixed rows can squeeze the editor
    // to zero. Let the entire dialog scroll, including its top and bottom rows.
    '@container directions-space (max-height:36rem) or (max-width:17rem) {',
    '  [data-directions-composer][role="dialog"] { display:block; overflow:auto; overscroll-behavior:contain; max-height:100% !important; padding:10px; overflow-wrap:anywhere; }',
    '  [data-directions-composer] [data-directions-scroll] { overflow:visible; padding-inline-end:0; }',
    '  [data-directions-composer] :is(button,input,textarea,select) { max-inline-size:100%; min-inline-size:min(44px,100%); white-space:normal; overflow-wrap:anywhere; }',
    '  [data-directions-composer] [data-directions-actions] button { flex:1 1 8em; }',
    '  [data-directions-composer] [data-directions-top] h2 { flex:1 1 60%; }',
    '}',
    '[data-directions-order] :is(button,summary,p,bdi) { overflow-wrap:anywhere; white-space:normal; }',
    '[data-directions-order] :is(button,summary) { min-height:44px; min-width:44px; }',
    '[data-directions-order] summary:focus-visible { outline:3px solid var(--allo-rt-focus,#4338ca); outline-offset:1px; }',
    '[data-directions-order] button[aria-disabled=true] { border-style:dashed; cursor:default; color:var(--allo-rt-fg,#64748b); }',
    '[data-directions-order] [data-order-list] button { display:inline-grid; place-items:center; padding:4px; }',
    '@container directions-space (max-width:16rem) {',
    '  [data-order-list] li { display:grid; grid-template-columns:auto minmax(0,1fr); gap:6px; }',
    '  [data-order-list] li > span { display:contents; }',
    '  [data-order-list] li bdi { grid-column:1/-1; grid-row:1; padding:4px; }',
    '  [data-order-list] li > span > span { grid-row:2; }',
    '  [data-order-list] li > div { grid-column:2; grid-row:2; }',
    '}',
    '[data-directions-composer="true"] button,[data-directions-composer="true"] a,[data-directions-composer="true"] input,[data-directions-composer="true"] select,[data-directions-composer="true"] textarea,[data-directions-composer="true"] summary{touch-action:manipulation;}',
    '[data-directions-composer="true"] button:focus-visible,[data-directions-composer="true"] a:focus-visible,[data-directions-composer="true"] input:focus-visible,[data-directions-composer="true"] select:focus-visible,[data-directions-composer="true"] textarea:focus-visible,[data-directions-composer="true"] summary:focus-visible{outline:2px solid #4f46e5;outline-offset:2px;}',
    '@media (forced-colors: active){[data-directions-composer="true"][role="dialog"]{border:2px solid CanvasText !important;}[data-directions-composer="true"] button:focus-visible,[data-directions-composer="true"] a:focus-visible,[data-directions-composer="true"] input:focus-visible,[data-directions-composer="true"] select:focus-visible,[data-directions-composer="true"] textarea:focus-visible,[data-directions-composer="true"] summary:focus-visible{outline:2px solid Highlight;outline-offset:2px;}}',
    '@media (prefers-reduced-motion: reduce){[data-directions-composer="true"],[data-directions-composer="true"] *,[data-directions-composer="true"] *::before,[data-directions-composer="true"] *::after{animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important;}}',
    '@media print{[data-directions-composer="true"],div.fixed:has(>[data-directions-composer="true"]){display:none !important;}}',
    '@media screen {',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) .allo-docsuite[data-directions-composer="true"][data-directions-composer="true"][role="dialog"], .allo-docsuite[data-directions-composer="true"][data-directions-composer="true"][role="dialog"][data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) { background-color: var(--allo-rt-surface-raised, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-directions-composer="true"][data-directions-composer="true"] :where(div,section,article,aside,header,footer,details,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-amber-700"]) { background-color: var(--allo-rt-surface-muted, #f6dcc9) !important; background-image: none !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-directions-composer="true"][data-directions-composer="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-directions-composer="true"][data-directions-composer="true"] button:not([aria-pressed="true"]):not([data-help-key="directions_add_pack"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-amber-700"]):not(:disabled) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-directions-composer="true"][data-directions-composer="true"] button:is([aria-pressed="true"],[data-help-key="directions_add_pack"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-emerald-700"],[class~="bg-amber-700"]):not(:disabled) { background-color: var(--allo-rt-link, #1e4ed2) !important; border-color: var(--allo-rt-link, #1e4ed2) !important; color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-directions-composer="true"][data-directions-composer="true"] button:is([aria-pressed="true"],[data-help-key="directions_add_pack"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-emerald-700"],[class~="bg-amber-700"]):not(:disabled) * { color: #ffffff !important; }',
    '  :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-directions-composer="true"][data-directions-composer="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: var(--allo-rt-control, #fffaf5) !important; border-color: var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-fg, #432714) !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-composer="true"][data-directions-composer="true"], [data-directions-composer="true"][data-directions-composer="true"][data-reading-theme="dark"] { background-color: #1e293b !important; border-color: #475569 !important; color: #f1f5f9 !important; color-scheme: dark; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-composer="true"][data-directions-composer="true"] :where(div,section,article,aside,header,footer,details,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-amber-700"]) { background-color: #0f172a !important; background-image: none !important; border-color: #475569 !important; color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-composer="true"][data-directions-composer="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: #f1f5f9 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-composer="true"][data-directions-composer="true"] button:is([aria-pressed="true"],[class~="bg-indigo-600"],[class~="bg-indigo-700"]):not(:disabled) { background-color: #4338ca !important; border-color: #818cf8 !important; color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-composer="true"][data-directions-composer="true"] button[data-help-key="directions_add_pack"]:not(:disabled) { background-color: #065f46 !important; border-color: #34d399 !important; color: #ecfdf5 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-composer="true"][data-directions-composer="true"] button:is([aria-pressed="true"],[data-help-key="directions_add_pack"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-emerald-700"],[class~="bg-amber-700"]):not(:disabled) * { color: #ffffff !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-composer="true"][data-directions-composer="true"] button:not([aria-pressed="true"]):not([data-help-key="directions_add_pack"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-amber-700"]):not(:disabled) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-composer="true"][data-directions-composer="true"] button:not([aria-pressed="true"]):not([data-help-key="directions_add_pack"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-amber-700"]):not(:disabled) * { color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-composer="true"][data-directions-composer="true"] button:disabled { background-color: #0f172a !important; border: 1px dashed #475569 !important; color: #94a3b8 !important; opacity: 1 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-composer="true"][data-directions-composer="true"] button:disabled * { color: #94a3b8 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-composer="true"][data-directions-composer="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #0f172a !important; border-color: #64748b !important; color: #f8fafc !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-composer="true"][data-directions-composer="true"] :is(input,textarea)::placeholder { color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-directions-composer="true"][data-directions-composer="true"] :focus-visible { outline: 3px solid #93c5fd !important; outline-offset: 2px !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-directions-composer="true"][data-directions-composer="true"], [data-directions-composer="true"][data-directions-composer="true"][data-reading-theme="highContrast"] { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffffff !important; color-scheme: dark; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-directions-composer="true"][data-directions-composer="true"] :where(div,section,article,aside,header,footer,details,label,span,li)[class*="bg-"]:not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-amber-700"]) { background-color: #000000 !important; background-image: none !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-directions-composer="true"][data-directions-composer="true"] :where(h1,h2,h3,h4,p,span,strong,em,li,label,legend,summary,div) { color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-directions-composer="true"][data-directions-composer="true"] :where(h1,h2,h3,h4,legend,summary) { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-directions-composer="true"][data-directions-composer="true"] button:is([aria-pressed="true"],[data-help-key="directions_add_pack"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-emerald-700"],[class~="bg-amber-700"]):not(:disabled) { background-color: #ffff00 !important; border: 2px solid #ffff00 !important; color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-directions-composer="true"][data-directions-composer="true"] button:is([aria-pressed="true"],[data-help-key="directions_add_pack"],[class~="bg-indigo-600"],[class~="bg-indigo-700"],[class~="bg-emerald-700"],[class~="bg-amber-700"]):not(:disabled) * { color: #000000 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-directions-composer="true"][data-directions-composer="true"] button:not([aria-pressed="true"]):not([data-help-key="directions_add_pack"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-amber-700"]):not(:disabled) { background-color: #000000 !important; border: 2px solid #ffff00 !important; color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-directions-composer="true"][data-directions-composer="true"] button:not([aria-pressed="true"]):not([data-help-key="directions_add_pack"]):not([class~="bg-indigo-600"]):not([class~="bg-indigo-700"]):not([class~="bg-emerald-700"]):not([class~="bg-amber-700"]):not(:disabled) * { color: #ffff00 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) .allo-docsuite[data-directions-composer="true"][data-directions-composer="true"] button:disabled { background-color: #000000 !important; border: 2px dashed #94a3b8 !important; color: #cbd5e1 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) .allo-docsuite[data-directions-composer="true"][data-directions-composer="true"] button:disabled * { color: #cbd5e1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-directions-composer="true"][data-directions-composer="true"] :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { background-color: #000000 !important; border: 2px solid #ffffff !important; color: #ffffff !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-directions-composer="true"][data-directions-composer="true"] :is(input,textarea)::placeholder { color: #ffff00 !important; opacity: 1 !important; }',
    '  :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-directions-composer="true"][data-directions-composer="true"] :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 2px !important; }',
    '}'
  ].join('\n');
  document.head.appendChild(st);
}
_ensureDirectionsComposerA11yCss();
