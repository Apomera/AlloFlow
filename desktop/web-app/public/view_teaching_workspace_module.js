/* AlloFlow Collaborative Teaching Workspace UI (Rehearse / Present / Teach Live).
 * Zero JSX build step; renders directly via React.createElement and delegates all
 * privacy, drift, projection, curation, and glossary-versioning invariants to
 * window.AlloModules.TeachingWorkspaceCore.
 */
(function (root) {
  'use strict';

  function getCore() {
    if (root && root.AlloModules && root.AlloModules.TeachingWorkspaceCore) {
      return root.AlloModules.TeachingWorkspaceCore;
    }
    if (typeof require === 'function') {
      try { return require('./teaching_workspace_core_module.js'); } catch (_) {}
    }
    return null;
  }

  function _ensureTeachingWorkspaceThemeCss() {
    if (typeof document === 'undefined' || document.getElementById('alloflow-teaching-workspace-theme-css')) return;
    try {
      var st = document.createElement('style');
      st.id = 'alloflow-teaching-workspace-theme-css';
      var TW = '[data-teaching-workspace="true"]';
      var RT = 'html[data-reading-theme]:not([data-reading-theme=""]):not([data-reading-theme="default"]):not([data-reading-theme="dark"]):not([data-reading-theme="highContrast"]) body';
      var DK = ':is(.theme-dark, html.dark, [data-reading-theme="dark"])';
      var HC = ':is(.theme-contrast, [data-reading-theme="highContrast"])';
      st.textContent =
        TW + ' :where(button, a, input, select, textarea, summary, [role="tab"], [role="button"]){touch-action:manipulation}' +
        TW + ' :where(button, a, input, select, textarea, summary, [tabindex]):focus-visible{outline:3px solid #4f46e5 !important;outline-offset:2px !important}' +
        '@media (prefers-reduced-motion: reduce){' + TW + ',' + TW + ' *{' + 'animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important}}' +
        '@media (forced-colors: active){' + TW + ',' + TW + ' :where(header, section, aside){background:Canvas !important;color:CanvasText !important;border:2px solid CanvasText !important}' + TW + ' :where(button, input, textarea, select){background:ButtonFace !important;color:ButtonText !important;border:2px solid ButtonText !important}' + TW + ' :is(button[aria-pressed="true"], [role="tab"][aria-selected="true"]){forced-color-adjust:none;background:Highlight !important;color:HighlightText !important;border:2px solid Highlight !important}' + TW + ' :focus-visible{outline:3px solid Highlight !important;outline-offset:2px !important}}' +
        '@media screen{' +
        RT + ' ' + TW + '{background:var(--allo-rt-bg, #faf5eb) !important;color:var(--allo-rt-fg, #1f2937) !important;border-color:var(--allo-rt-border, #cbd5e1) !important}' +
        RT + ' ' + TW + ' :where(header, section, aside){background:var(--allo-rt-surface, #fffdf8) !important;color:var(--allo-rt-fg, #1f2937) !important;border-color:var(--allo-rt-border, #cbd5e1) !important}' +
        RT + ' ' + TW + ' :where(h1, h2, h3, h4, p, span, label, li, strong, summary, div):not(button):not(button *){color:var(--allo-rt-fg, #1f2937) !important}' +
        RT + ' ' + TW + ' :where(input:not([type="checkbox"]):not([type="radio"]), textarea, select){background:var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important;color:var(--allo-rt-fg, #1f2937) !important;border-color:var(--allo-rt-border, #94a3b8) !important}' +
        DK + ' ' + TW + '{background:#0f172a !important;color:#f1f5f9 !important;border-color:#334155 !important;color-scheme:dark}' +
        DK + ' ' + TW + ' header,' + DK + ' ' + TW + ' section,' + DK + ' ' + TW + ' aside{background:#1e293b !important;color:#f1f5f9 !important;border-color:#334155 !important}' +
        DK + ' ' + TW + ' :where(input, textarea, select){background:#0f172a !important;color:#f8fafc !important;border-color:#475569 !important}' +
        DK + ' ' + TW + ' button{border-color:#475569 !important}' +
        DK + ' ' + TW + ' :where(button, input, textarea, select, summary):focus-visible{outline:3px solid #a5b4fc !important;outline-offset:2px !important}' +
        HC + ' ' + TW + ',' + HC + ' ' + TW + ' header,' + HC + ' ' + TW + ' section,' + HC + ' ' + TW + ' aside{background:#000000 !important;color:#ffffff !important;border:2px solid #ffff00 !important;color-scheme:dark}' +
        HC + ' ' + TW + ' :where(button, input, textarea, select){background:#000000 !important;color:#ffff00 !important;border:2px solid #ffff00 !important}' +
        HC + ' ' + TW + ' :is(button[aria-pressed="true"], [role="tab"][aria-selected="true"]){background:#ffff00 !important;color:#000000 !important}' +
        HC + ' ' + TW + ' :where(button, input, textarea, select, summary):focus-visible{outline:3px solid #ffff00 !important;outline-offset:2px !important}' +
        '}';
      (document.head || document.documentElement).appendChild(st);
    } catch (_) {}
  }

  function TeachingWorkspaceView(props) {
    _ensureTeachingWorkspaceThemeCss();
    var React = props.React || (root && root.React) || (typeof require === 'function' ? require('react') : null);
    var Core = props.core || getCore();
    if (!React || !Core) return null;
    var h = React.createElement;

    var localSeqState = React.useState(function () {
      return Core.normalizeTeachingSequence(props.sequence || {});
    });
    var localSeq = localSeqState[0];
    var setLocalSeq = localSeqState[1];
    React.useEffect(function () {
      setLocalSeq(Core.normalizeTeachingSequence(props.sequence || {}));
    }, [props.sequence]);
    var seq = localSeq;

    var recordingCueState = React.useState(false);
    var isRecordingCue = recordingCueState[0];
    var setIsRecordingCue = recordingCueState[1];
    var cueAudioUrlsState = React.useState({});
    var cueAudioUrls = cueAudioUrlsState[0];
    var setCueAudioUrls = cueAudioUrlsState[1];
    var cueMicNoteState = React.useState('');
    var cueMicNote = cueMicNoteState[0];
    var setCueMicNote = cueMicNoteState[1];
    var mediaRecorderRef = React.useRef(null);
    var mediaStreamRef = React.useRef(null);
    var confirmResetSeqState = React.useState(false);
    var confirmResetSeq = confirmResetSeqState[0];
    var setConfirmResetSeq = confirmResetSeqState[1];

    function stopCueRecording() {
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      } catch (_) {}
      try {
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach(function (tr) { tr.stop(); });
          mediaStreamRef.current = null;
        }
      } catch (_) {}
      setIsRecordingCue(false);
    }

    function handleToggleRecordCue() {
      if (isRecordingCue) {
        stopCueRecording();
        return;
      }
      setCueMicNote('');
      if (typeof navigator === 'undefined' || !navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || typeof MediaRecorder !== 'function') {
        setCueMicNote('Microphone recording is unavailable in this browser; type your cue transcript below.');
        return;
      }
      var targetStepId = activeStep ? activeStep.stepId : '';
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        mediaStreamRef.current = stream;
        var chunks = [];
        var rec = new MediaRecorder(stream);
        mediaRecorderRef.current = rec;
        rec.ondataavailable = function (ev) { if (ev && ev.data && ev.data.size > 0) chunks.push(ev.data); };
        rec.onstop = function () {
          try {
            var blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
            var url = URL.createObjectURL(blob);
            setCueAudioUrls(function (prev) {
              var next = Object.assign({}, prev);
              if (next[targetStepId]) { try { URL.revokeObjectURL(next[targetStepId]); } catch (_) {} }
              next[targetStepId] = url;
              return next;
            });
            updateActiveStep(function (st) {
              return Object.assign({}, st, {
                privateCue: Object.assign({}, st.privateCue, { audioRef: 'local-audio-' + targetStepId }),
              });
            });
          } catch (_) {}
          try {
            stream.getTracks().forEach(function (tr) { tr.stop(); });
          } catch (_) {}
          mediaStreamRef.current = null;
          setIsRecordingCue(false);
        };
        rec.start();
        setIsRecordingCue(true);
      }).catch(function () {
        setCueMicNote('Microphone access was not granted; type your private cue transcript below.');
        setIsRecordingCue(false);
      });
    }

    var readingAloudState = React.useState(false);
    var isReadingAloud = readingAloudState[0];
    var setIsReadingAloud = readingAloudState[1];

    var timerRunningState = React.useState(false);
    var timerRunning = timerRunningState[0];
    var setTimerRunning = timerRunningState[1];
    var timerSecondsState = React.useState(0);
    var timerSeconds = timerSecondsState[0];
    var setTimerSeconds = timerSecondsState[1];

    React.useEffect(function () {
      if (!timerRunning) return undefined;
      var id = setInterval(function () {
        setTimerSeconds(function (s) { return s + 1; });
      }, 1000);
      return function () { clearInterval(id); };
    }, [timerRunning]);

    React.useEffect(function () {
      setTimerSeconds(0);
    }, [activeStepId]);

    function formatTimer(secs) {
      var m = Math.floor((secs || 0) / 60);
      var s = (secs || 0) % 60;
      return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }

    function stopReadAloud() {
      setIsReadingAloud(false);
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    function handleToggleReadAloud() {
      if (isReadingAloud) {
        stopReadAloud();
        return;
      }
      var activeSupport = null;
      if (supportLang && activeStep && activeStep.supports && Array.isArray(activeStep.supports.bilingualDirections)) {
        for (var i = 0; i < activeStep.supports.bilingualDirections.length; i++) {
          if (activeStep.supports.bilingualDirections[i].lang === supportLang) {
            activeSupport = activeStep.supports.bilingualDirections[i];
            break;
          }
        }
      }
      var speakText = (activeSupport && activeSupport.text) || (activeStep && activeStep.publicPrompt) || (activeStep && activeStep.title) || '';
      var speakLang = (activeSupport && activeSupport.lang) || seq.lessonLanguage || 'en';
      if (!speakText) return;
      if (typeof props.onReadAloud === 'function') {
        setIsReadingAloud(true);
        props.onReadAloud(speakText, speakLang);
        return;
      }
      try {
        if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
          window.speechSynthesis.cancel();
          var utt = new window.SpeechSynthesisUtterance(speakText);
          utt.lang = speakLang;
          utt.onend = function () { setIsReadingAloud(false); };
          utt.onerror = function () { setIsReadingAloud(false); };
          setIsReadingAloud(true);
          window.speechSynthesis.speak(utt);
        }
      } catch (_) {
        setIsReadingAloud(false);
      }
    }

    var confirmRemoveStepState = React.useState('');
    var confirmRemoveStepId = confirmRemoveStepState[0];
    var setConfirmRemoveStepId = confirmRemoveStepState[1];

    function handleRemoveActiveStep() {
      if (!activeStep || seq.steps.length <= 1) return;
      if (confirmRemoveStepId !== activeStep.stepId) {
        setConfirmRemoveStepId(activeStep.stepId);
        return;
      }
      setConfirmRemoveStepId('');
      var nextSteps = seq.steps.filter(function (st) { return st.stepId !== activeStep.stepId; });
      var saved = commitSequence(Object.assign({}, seq, { steps: nextSteps }));
      var fallback = saved.steps[Math.max(0, Math.min(activeIndex, saved.steps.length - 1))];
      if (fallback) setActiveStepId(fallback.stepId);
    }

    function handleDuplicateSequence() {
      var copyTitle = (seq.title || 'Teaching Sequence') + ' (Copy)';
      var copySeq = Core.sanitizeSequenceForStorage(Object.assign({}, seq, {
        id: 'seq-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
        title: copyTitle,
        revision: 1,
        updatedAt: Date.now(),
      }));
      setLocalSeq(copySeq);
      if (typeof props.onUpdateSequence === 'function') {
        props.onUpdateSequence(copySeq);
      }
      setSavedBanner('Created "' + copySeq.title + '" — edits here stay separate from the original sequence.');
    }

    function handleAddCustomStep() {
      var nextNum = seq.steps.length + 1;
      var newStep = {
        stepId: 'step-custom-' + Date.now().toString(36) + '-' + nextNum,
        title: 'Step ' + nextNum,
        publicPrompt: 'Share your observation or idea in your own words.',
        activity: { kind: 'observe', allowPaper: true, allowDigital: true },
        paper: { enabled: true, responseLines: 5, includeDiagramSpace: false },
      };
      var saved = commitSequence(Object.assign({}, seq, { steps: seq.steps.concat([newStep]) }));
      var added = saved.steps[saved.steps.length - 1];
      if (added) setActiveStepId(added.stepId);
    }

    function handleDuplicateActiveStep() {
      if (!activeStep) return;
      var cloned = JSON.parse(JSON.stringify(activeStep));
      cloned.stepId = 'step-copy-' + Date.now().toString(36) + '-' + (seq.steps.length + 1);
      cloned.title = (cloned.title || 'Step') + ' (Copy)';
      if (cloned.privateCue && cloned.privateCue.audioRef) {
        delete cloned.privateCue.audioRef;
      }
      var nextSteps = seq.steps.slice();
      var insertAt = activeIndex >= 0 ? activeIndex + 1 : nextSteps.length;
      nextSteps.splice(insertAt, 0, cloned);
      var saved = commitSequence(Object.assign({}, seq, { steps: nextSteps }));
      var inserted = saved.steps[insertAt];
      if (inserted) setActiveStepId(inserted.stepId);
    }

    var bilingualDraftLangState = React.useState('es');
    var bilingualDraftLang = bilingualDraftLangState[0];
    var setBilingualDraftLang = bilingualDraftLangState[1];
    var bilingualDraftTextState = React.useState('');
    var bilingualDraftText = bilingualDraftTextState[0];
    var setBilingualDraftText = bilingualDraftTextState[1];

    function commitSequence(nextRaw) {
      var sanitized = Core.sanitizeSequenceForStorage(Object.assign({}, nextRaw, {
        revision: (seq.revision || 1) + 1,
        updatedAt: Date.now(),
      }));
      setLocalSeq(sanitized);
      if (typeof props.onUpdateSequence === 'function') {
        props.onUpdateSequence(sanitized);
      }
      return sanitized;
    }

    function moveActiveStep(delta) {
      if (!activeStep || seq.steps.length < 2) return;
      var targetIdx = activeIndex + delta;
      if (targetIdx < 0 || targetIdx >= seq.steps.length) return;
      var nextSteps = seq.steps.slice();
      var moved = nextSteps.splice(activeIndex, 1)[0];
      nextSteps.splice(targetIdx, 0, moved);
      commitSequence(Object.assign({}, seq, { steps: nextSteps }));
    }

    function updateActiveStep(updater) {
      if (!activeStep) return;
      var nextSteps = seq.steps.map(function (st) {
        return st.stepId === activeStep.stepId ? updater(st) : st;
      });
      commitSequence(Object.assign({}, seq, { steps: nextSteps }));
    }

    function handleAddBilingualDirection() {
      var cleanText = String(bilingualDraftText || '').trim();
      var cleanLang = String(bilingualDraftLang || '').trim().toLowerCase();
      if (!cleanText || !cleanLang || !activeStep) return;
      var langLabels = { es: 'Español', fr: 'Français', zh: '中文', ar: 'العربية', vi: 'Tiếng Việt', pt: 'Português', ru: 'Русский', ko: '한국어' };
      updateActiveStep(function (st) {
        var existing = (st.supports && Array.isArray(st.supports.bilingualDirections)) ? st.supports.bilingualDirections : [];
        var filtered = existing.filter(function (d) { return d.lang !== cleanLang; });
        return Object.assign({}, st, {
          supports: Object.assign({}, st.supports, {
            bilingualDirections: filtered.concat([{
              lang: cleanLang,
              label: langLabels[cleanLang] || cleanLang.toUpperCase(),
              text: cleanText,
              reviewed: true,
            }]),
          }),
        });
      });
      setSupportLang(cleanLang);
      setBilingualDraftText('');
    }

    var resources = Array.isArray(props.resources) ? props.resources : [];
    var initialMode = (props.initialMode === 'present' || props.initialMode === 'live') ? props.initialMode : 'rehearse';
    var modeState = React.useState(initialMode);
    var mode = modeState[0];
    var setMode = modeState[1];

    var stepIdState = React.useState(props.initialStepId || (seq.steps[0] && seq.steps[0].stepId) || '');
    var activeStepId = stepIdState[0];
    var setActiveStepId = stepIdState[1];

    var previewOpenState = React.useState(false);
    var showPublicPreview = previewOpenState[0];
    var setShowPublicPreview = previewOpenState[1];

    var supportLangState = React.useState('');
    var supportLang = supportLangState[0];
    var setSupportLang = supportLangState[1];

    var paperInputState = React.useState('');
    var paperInput = paperInputState[0];
    var setPaperInput = paperInputState[1];

    var redactDraftsState = React.useState({});
    var redactDrafts = redactDraftsState[0];
    var setRedactDrafts = redactDraftsState[1];

    var savedBannerState = React.useState('');
    var savedBanner = savedBannerState[0];
    var setSavedBanner = savedBannerState[1];

    var projectorStatusState = React.useState('waiting');
    var projectorStatus = projectorStatusState[0];
    var setProjectorStatus = projectorStatusState[1];
    var lastPublishedHtmlState = React.useState('');
    var lastPublishedHtml = lastPublishedHtmlState[0];
    var setLastPublishedHtml = lastPublishedHtmlState[1];

    var channelRef = React.useRef(null);
    var projectorWinRef = React.useRef(null);

    var resolved = Core.resolveStepById(seq, activeStepId);
    var activeStep = resolved.step;
    var activeIndex = resolved.index;
    var modeSteps = React.useMemo(function () {
      return Core.buildModeSteps(seq, mode);
    }, [seq, mode]);

    var nextStepId = activeStep ? Core.getAdjacentStepId(seq, activeStep.stepId, 1) : null;
    var prevStepId = activeStep ? Core.getAdjacentStepId(seq, activeStep.stepId, -1) : null;
    var nextStep = nextStepId ? Core.resolveStepById(seq, nextStepId).step : null;

    var audit = React.useMemo(function () {
      return Core.auditSequenceResources(seq, resources);
    }, [seq, resources]);

    var linkedGlossary = React.useMemo(function () {
      if (!activeStep || !activeStep.resourceId) return null;
      for (var i = 0; i < resources.length; i++) {
        if (resources[i] && String(resources[i].id) === String(activeStep.resourceId) && resources[i].type === 'glossary') {
          return resources[i];
        }
      }
      return null;
    }, [activeStep, resources]);

    var originalTermDef = React.useMemo(function () {
      if (!linkedGlossary || !activeStep || !activeStep.activity.targetTerm) return '';
      var terms = (linkedGlossary.data && (linkedGlossary.data.terms || linkedGlossary.data.glossary || linkedGlossary.data.items)) || [];
      var wanted = activeStep.activity.targetTerm.toLowerCase();
      for (var i = 0; i < terms.length; i++) {
        var entry = terms[i];
        if (entry && String(entry.term || entry.word || '').trim().toLowerCase() === wanted) {
          return String(entry.definition || '').trim();
        }
      }
      return '';
    }, [linkedGlossary, activeStep]);

    var curationState = React.useState(function () {
      return Core.createCurationSession({
        stepId: activeStep ? activeStep.stepId : '',
        targetTerm: activeStep ? activeStep.activity.targetTerm : '',
        originalDefinition: originalTermDef,
      });
    });
    var curation = curationState[0];
    var setCuration = curationState[1];
    var workingExampleState = React.useState('');
    var workingExample = workingExampleState[0];
    var setWorkingExample = workingExampleState[1];
    var lastSavedGlossaryState = React.useState(null);
    var lastSavedGlossary = lastSavedGlossaryState[0];
    var setLastSavedGlossary = lastSavedGlossaryState[1];
    var confirmClearCurationState = React.useState(false);
    var confirmClearCuration = confirmClearCurationState[0];
    var setConfirmClearCuration = confirmClearCurationState[1];
    var curationFilterState = React.useState('all');
    var curationFilter = curationFilterState[0];
    var setCurationFilter = curationFilterState[1];
    var includeMediaState = React.useState(true);
    var includeMediaOnStage = includeMediaState[0];
    var setIncludeMediaOnStage = includeMediaState[1];
    var stageCountdownState = React.useState(null);
    var stageCountdown = stageCountdownState[0];
    var setStageCountdown = stageCountdownState[1];

    var linkedResourceAny = React.useMemo(function () {
      if (!activeStep || !activeStep.resourceId) return null;
      for (var i = 0; i < resources.length; i++) {
        if (resources[i] && String(resources[i].id) === String(activeStep.resourceId)) return resources[i];
      }
      return null;
    }, [activeStep, resources]);

    var extractedLinkedMedia = React.useMemo(function () {
      if (!linkedResourceAny || typeof Core.extractStudentSafeMedia !== 'function') return null;
      return Core.extractStudentSafeMedia(linkedResourceAny, activeStep && activeStep.activity ? activeStep.activity.targetTerm : '');
    }, [linkedResourceAny, activeStep]);

    var routineTemplates = React.useMemo(function () {
      return typeof Core.getClassroomRoutineTemplates === 'function' ? Core.getClassroomRoutineTemplates() : [];
    }, []);

    // Sync curation session target metadata when step or targetTerm changes.
    var activeTargetTerm = (activeStep && activeStep.activity && activeStep.activity.targetTerm) || '';
    React.useEffect(function () {
      setCuration(function (prev) {
        if (prev && prev.stepId === (activeStep ? activeStep.stepId : '')) {
          return Object.assign({}, prev, {
            targetTerm: activeTargetTerm,
            originalDefinition: originalTermDef,
          });
        }
        return Core.createCurationSession({
          stepId: activeStep ? activeStep.stepId : '',
          targetTerm: activeTargetTerm,
          originalDefinition: originalTermDef,
        });
      });
    }, [activeStep ? activeStep.stepId : '', activeTargetTerm, originalTermDef]);

    // Reset transient UI and projector to neutral waiting screen when switching steps.
    // Note: keep lastSavedGlossary across steps so multi-term lessons accumulate into one Class version.
    React.useEffect(function () {
      setSavedBanner('');
      setConfirmRemoveStepId('');
      setWorkingExample('');
      setConfirmClearCuration(false);
      setCurationFilter('all');
      setStageCountdown(null);
      stopReadAloud();
      if (channelRef.current) {
        channelRef.current.resetToWaiting(seq.title);
        setProjectorStatus('waiting');
      }
    }, [activeStep ? activeStep.stepId : '']);

    // Merge incoming digital suggestions from live polling without duplicating IDs.
    var digitalSuggestions = Array.isArray(props.digitalSuggestions) ? props.digitalSuggestions : [];
    React.useEffect(function () {
      if (!digitalSuggestions.length) return;
      setCuration(function (prev) {
        var existing = Object.create(null);
        (prev.suggestions || []).forEach(function (s) { existing[s.id] = 1; });
        var next = prev;
        for (var i = 0; i < digitalSuggestions.length; i++) {
          var item = digitalSuggestions[i];
          if (!item || !item.text) continue;
          var sid = item.id || ('dig-' + i);
          if (existing[sid]) continue;
          next = Core.addDigitalSuggestion(next, item.text, sid);
        }
        return next;
      });
    }, [digitalSuggestions]);

    // Set up projector channel and guarantee reset to neutral waiting screen on unmount.
    React.useEffect(function () {
      var ch = props.projectorChannel || Core.createProjectorChannel('alloflow-stage-' + seq.id, {
        sequenceTitle: seq.title,
      });
      channelRef.current = ch;
      return function () {
        stopReadAloud();
        stopCueRecording();
        try { ch.close(); } catch (_) {}
        channelRef.current = null;
      };
    }, [seq.id, seq.title, props.projectorChannel]);

    var publicPayload = React.useMemo(function () {
      return Core.buildPublicStagePayload({
        sequence: seq,
        step: activeStep,
        publishedState: Core.toPublishedStageState(curation),
        learnerSupportLang: supportLang,
        resolvedMedia: includeMediaOnStage ? extractedLinkedMedia : null,
        stageCountdown: stageCountdown,
      });
    }, [seq, activeStep, curation, supportLang, includeMediaOnStage, extractedLinkedMedia, stageCountdown]);

    var publicStageHtml = React.useMemo(function () {
      return Core.renderPublicStageHtml(publicPayload);
    }, [publicPayload]);

    // Auto-sync when a projector window opens or refreshes while projectorStatus === 'live'.
    var projectorStatusRef = React.useRef(projectorStatus);
    projectorStatusRef.current = projectorStatus;
    var publicPayloadRef = React.useRef(publicPayload);
    publicPayloadRef.current = publicPayload;
    React.useEffect(function () {
      var chName = (channelRef.current && channelRef.current.channelName) || ('alloflow-stage-' + seq.id);
      function respondIfLive(sourceWin) {
        if (projectorStatusRef.current !== 'live') return;
        if (channelRef.current) channelRef.current.publish(publicPayloadRef.current);
        var target = sourceWin || projectorWinRef.current;
        if (target && !target.closed && typeof target.postMessage === 'function') {
          try {
            var origin = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null') ? window.location.origin : '*';
            target.postMessage({ type: 'alloflow:public-stage', payload: publicPayloadRef.current }, origin);
          } catch (_) {}
        }
      }
      var readyBc = null;
      try {
        if (typeof BroadcastChannel === 'function') {
          readyBc = new BroadcastChannel(chName);
          readyBc.onmessage = function (ev) {
            if (ev && ev.data && ev.data.type === 'alloflow:public-stage-ready') respondIfLive(null);
          };
        }
      } catch (_) { readyBc = null; }
      function onWinMsg(ev) {
        if (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null' && ev.origin !== window.location.origin) return;
        if (ev && ev.data && ev.data.type === 'alloflow:public-stage-ready') respondIfLive(ev.source);
      }
      if (typeof window !== 'undefined') window.addEventListener('message', onWinMsg);
      return function () {
        if (readyBc) { try { readyBc.close(); } catch (_) {} }
        if (typeof window !== 'undefined') window.removeEventListener('message', onWinMsg);
      };
    }, [seq.id]);

    function publishToProjector() {
      if (channelRef.current) {
        channelRef.current.publish(publicPayload);
        setProjectorStatus('live');
        setLastPublishedHtml(publicStageHtml);
      }
      if (projectorWinRef.current && !projectorWinRef.current.closed && typeof projectorWinRef.current.postMessage === 'function') {
        try {
          var origin = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null') ? window.location.origin : '*';
          projectorWinRef.current.postMessage({ type: 'alloflow:public-stage', payload: publicPayload }, origin);
        } catch (_) {}
      }
    }

    function clearProjector() {
      var waitingPayload = Core.buildWaitingStagePayload(seq.title);
      if (channelRef.current) {
        channelRef.current.resetToWaiting(seq.title);
        setProjectorStatus('waiting');
      }
      if (projectorWinRef.current && !projectorWinRef.current.closed && typeof projectorWinRef.current.postMessage === 'function') {
        try {
          var origin = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null') ? window.location.origin : '*';
          projectorWinRef.current.postMessage({ type: 'alloflow:public-stage', payload: waitingPayload }, origin);
        } catch (_) {}
      }
    }

    function toggleProjectorPause() {
      if (projectorStatus === 'live') {
        var pausedPayload = Core.buildWaitingStagePayload(seq.title, 'Eyes up front — listening together.');
        if (channelRef.current) {
          channelRef.current.publish(pausedPayload);
        }
        if (projectorWinRef.current && !projectorWinRef.current.closed && typeof projectorWinRef.current.postMessage === 'function') {
          try {
            var origin = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null') ? window.location.origin : '*';
            projectorWinRef.current.postMessage({ type: 'alloflow:public-stage', payload: pausedPayload }, origin);
          } catch (_) {}
        }
        setProjectorStatus('paused');
        setStageCountdown(null);
      } else {
        publishToProjector();
      }
    }

    function handleApplyRoutineTemplate(templateId) {
      if (!templateId || !routineTemplates.length) return;
      for (var i = 0; i < routineTemplates.length; i++) {
        if (routineTemplates[i].id === templateId && typeof routineTemplates[i].build === 'function') {
          var built = routineTemplates[i].build(routineTemplates[i].name);
          var saved = commitSequence(built);
          if (saved && saved.steps && saved.steps[0]) setActiveStepId(saved.steps[0].stepId);
          setStageCountdown(null);
          return;
        }
      }
    }

    function openProjectorWindow() {
      if (typeof window === 'undefined' || typeof window.open !== 'function') return;
      var chName = (channelRef.current && channelRef.current.channelName) || ('alloflow-stage-' + seq.id);
      var url = './public-stage.html?channel=' + encodeURIComponent(chName) + '&title=' + encodeURIComponent(seq.title);
      var win = window.open(url, 'alloflow-public-stage', 'noopener=no,width=1280,height=800');
      if (win) projectorWinRef.current = win;
    }

    function handlePrintWorksheet() {
      var html = Core.renderContributionWorksheetHtml({
        sequence: seq,
        step: activeStep,
        supportLang: supportLang,
      });
      if (typeof props.onPrintWorksheet === 'function') {
        props.onPrintWorksheet(html, activeStep);
        return;
      }
      if (typeof window !== 'undefined' && typeof window.open === 'function') {
        var win = window.open('', '_blank', 'width=860,height=920');
        if (win && win.document) {
          win.document.open();
          win.document.write(html);
          win.document.close();
          if (typeof win.print === 'function') win.print();
        }
      }
    }

    function handlePrintFullPacket() {
      if (typeof Core.renderFullSequenceWorksheetHtml !== 'function') return;
      var html = Core.renderFullSequenceWorksheetHtml({
        sequence: seq,
        supportLang: supportLang,
      });
      if (typeof props.onPrintFullPacket === 'function') {
        props.onPrintFullPacket(html, seq);
        return;
      }
      if (typeof window !== 'undefined' && typeof window.open === 'function') {
        var win = window.open('', '_blank', 'width=860,height=920');
        if (win && win.document) {
          win.document.open();
          win.document.write(html);
          win.document.close();
          if (typeof win.print === 'function') win.print();
        }
      }
    }

    function handlePrintCueSheet() {
      if (typeof Core.renderTeacherCueSheetHtml !== 'function') return;
      var html = Core.renderTeacherCueSheetHtml({ sequence: seq });
      if (typeof props.onPrintCueSheet === 'function') {
        props.onPrintCueSheet(html, seq);
        return;
      }
      if (typeof window !== 'undefined' && typeof window.open === 'function') {
        var win = window.open('', '_blank', 'width=860,height=920');
        if (win && win.document) {
          win.document.open();
          win.document.write(html);
          win.document.close();
          if (typeof win.print === 'function') win.print();
        }
      }
    }

    function handleSaveClassVersion() {
      var approved = String(curation.workingDraft || '').trim();
      if (!approved || !activeStep || !activeStep.activity.targetTerm) return;
      var reuseClassVersion = (lastSavedGlossary && (!linkedGlossary || lastSavedGlossary.parentResourceId === linkedGlossary.id))
        ? lastSavedGlossary
        : null;
      var version = Core.buildClassGlossaryVersion({
        originalResource: linkedGlossary || { id: null, type: 'glossary', title: seq.title + ' — Glossary', config: { language: seq.lessonLanguage }, data: { terms: [] } },
        existingClassVersion: reuseClassVersion,
        targetTerm: activeStep.activity.targetTerm,
        approvedDefinition: approved,
        approvedExample: String(workingExample || '').trim() || undefined,
      });
      if (typeof props.onSaveClassGlossary === 'function') {
        props.onSaveClassGlossary(version, linkedGlossary);
      }
      setLastSavedGlossary(version);
      var termCount = Number(version.classAuthoredCount) || 1;
      setSavedBanner('Saved "' + version.title + '" (' + termCount + ' term' + (termCount === 1 ? '' : 's') + ' revised · original preserved).');
    }

    function handlePrintClassGlossary() {
      if (!lastSavedGlossary || typeof Core.renderClassGlossaryHandoutHtml !== 'function') return;
      var html = Core.renderClassGlossaryHandoutHtml(lastSavedGlossary);
      if (typeof props.onPrintClassGlossary === 'function') {
        props.onPrintClassGlossary(html, lastSavedGlossary);
        return;
      }
      if (typeof window !== 'undefined' && typeof window.open === 'function') {
        var win = window.open('', '_blank', 'width=860,height=920');
        if (win && win.document) {
          win.document.open();
          win.document.write(html);
          win.document.close();
          if (typeof win.print === 'function') win.print();
        }
      }
    }

    function handleAcceptDrift() {
      if (!audit || !Array.isArray(audit.steps)) return;
      var byId = Object.create(null);
      audit.steps.forEach(function (st) {
        if (st && st.status === 'changed' && st.currentFingerprint) {
          byId[st.stepId] = st.currentFingerprint;
        }
      });
      var nextSteps = seq.steps.map(function (step) {
        if (!byId[step.stepId]) return step;
        return Object.assign({}, step, { resourceFingerprint: byId[step.stepId] });
      });
      commitSequence(Object.assign({}, seq, { steps: nextSteps }));
    }

    function handleAddPaper() {
      var clean = String(paperInput || '').trim();
      if (!clean) return;
      setCuration(function (prev) { return Core.addPaperSuggestion(prev, clean); });
      setPaperInput('');
    }

    var importFileRef = React.useRef(null);

    function handleExportSequence() {
      var clean = Core.sanitizeSequenceForStorage(seq);
      var json = JSON.stringify(clean, null, 2);
      if (typeof props.onExportSequence === 'function') {
        props.onExportSequence(clean, json);
        return;
      }
      try {
        var blob = new Blob([json], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = (seq.id || 'teaching-sequence') + '.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1000);
      } catch (_) {}
    }

    function handleImportSequenceJson(rawText) {
      try {
        var parsed = JSON.parse(String(rawText || ''));
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.steps) || !parsed.steps.length) {
          setSavedBanner('Could not import sequence: file must contain a valid Teaching Sequence with at least 1 step.');
          return;
        }
        var clean = commitSequence(parsed);
        if (clean.steps[0]) setActiveStepId(clean.steps[0].stepId);
        setSavedBanner('Imported sequence "' + clean.title + '" (' + clean.steps.length + ' steps).');
      } catch (_) {
        setSavedBanner('Could not import sequence: invalid JSON file.');
      }
    }

    function handleClose() {
      clearProjector();
      if (typeof props.onClose === 'function') props.onClose();
    }

    var bilingualOptions = (activeStep && activeStep.supports && activeStep.supports.bilingualDirections) || [];
    var showPrivateTeacher = mode === 'rehearse' || mode === 'live';

    var btnBase = {
      minHeight: 44,
      padding: '0.45rem 0.85rem',
      borderRadius: 10,
      fontWeight: 800,
      fontSize: '0.82rem',
      cursor: 'pointer',
      border: '1px solid #cbd5e1',
      background: '#ffffff',
      color: '#0f172a',
    };

    return h('div', {
      'data-teaching-workspace': 'true',
      'data-teaching-workspace-mode': mode,
      role: 'region',
      'aria-label': seq.title + ' — Teaching Workspace',
      onKeyDown: function (e) {
        if (e.key === 'Escape' && typeof props.onClose === 'function') {
          e.stopPropagation();
          handleClose();
          return;
        }
        var tag = e.target && e.target.tagName ? String(e.target.tagName).toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
        if (e.key === 'ArrowRight' && nextStepId) {
          e.preventDefault();
          setActiveStepId(nextStepId);
        } else if (e.key === 'ArrowLeft' && prevStepId) {
          e.preventDefault();
          setActiveStepId(prevStepId);
        } else if ((e.key === 'b' || e.key === 'B') && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          toggleProjectorPause();
        } else if ((e.key === 'p' || e.key === 'P') && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          setShowPublicPreview(function (v) { return !v; });
        } else if (e.key === '1' && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          setMode('rehearse');
        } else if (e.key === '2' && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          setMode('present');
        } else if (e.key === '3' && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          setMode('live');
        }
      },
      style: {
        fontFamily: 'system-ui, -apple-system, sans-serif',
        background: '#ffffff',
        border: '1px solid #cbd5e1',
        borderRadius: 16,
        overflow: 'hidden',
        color: '#0f172a',
      },
    },
      // ── Top Bar: Title + 3-Mode Switcher + Projector + Close ──
      h('header', {
        style: {
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: '0.85rem 1.1rem',
          background: '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
        },
      },
        h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } },
          h('input', {
            type: 'text',
            'data-tw-sequence-title-input': 'true',
            'aria-label': 'Teaching sequence title',
            value: seq.title || '',
            onChange: function (e) {
              var v = e.target.value;
              commitSequence(Object.assign({}, seq, { title: v }));
            },
            style: { minHeight: 44, minWidth: 160, maxWidth: 260, padding: '0.25rem 0.6rem', borderRadius: 10, border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '0.95rem', fontWeight: 900, color: '#0f172a' },
          }),
          Array.isArray(props.savedSequences) && props.savedSequences.length > 1 && typeof props.onSelectSequence === 'function' ? h('select', {
            'data-tw-sequence-select': 'true',
            'aria-label': 'Switch saved teaching sequence',
            value: seq.id,
            onChange: function (e) { props.onSelectSequence(e.target.value); },
            style: { minHeight: 44, borderRadius: 10, border: '1px solid #cbd5e1', padding: '0.3rem 0.6rem', background: '#ffffff', fontSize: '0.8rem', fontWeight: 700 },
          },
            props.savedSequences.map(function (item) {
              return h('option', { key: item.id, value: item.id }, item.title || item.id);
            })
          ) : null,
          h('button', {
            type: 'button',
            'data-tw-duplicate-sequence': 'true',
            onClick: handleDuplicateSequence,
            style: Object.assign({}, btnBase, { fontSize: '0.76rem', background: '#f8fafc', color: '#334155' }),
          }, '⧉ Copy for period'),
          typeof props.onResetSequence === 'function' ? h('button', {
            type: 'button',
            'data-tw-reset-sequence': 'true',
            onClick: function () {
              if (!confirmResetSeq) { setConfirmResetSeq(true); return; }
              setConfirmResetSeq(false);
              props.onResetSequence();
            },
            onBlur: function () { if (confirmResetSeq) setConfirmResetSeq(false); },
            style: Object.assign({}, btnBase, {
              fontSize: '0.76rem',
              background: confirmResetSeq ? '#fef3c7' : '#ffffff',
              borderColor: confirmResetSeq ? '#d97706' : '#cbd5e1',
              color: confirmResetSeq ? '#92400e' : '#475569',
            }),
          }, confirmResetSeq ? 'Confirm reset from lesson' : '↺ Reset default') : null,
          h('div', {
            role: 'tablist',
            'aria-label': 'Delivery mode',
            style: { display: 'inline-flex', gap: 4, background: '#e2e8f0', padding: 3, borderRadius: 12 },
          },
            ['rehearse', 'present', 'live'].map(function (m) {
              var active = mode === m;
              var label = m === 'rehearse' ? 'Rehearse' : m === 'present' ? 'Present' : 'Teach Live';
              return h('button', {
                key: m,
                type: 'button',
                role: 'tab',
                'aria-selected': active,
                'data-tw-mode': m,
                onClick: function () { setMode(m); },
                style: {
                  minHeight: 44,
                  padding: '0.35rem 0.85rem',
                  borderRadius: 9,
                  border: 'none',
                  fontWeight: 800,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  background: active ? '#1e3a8a' : 'transparent',
                  color: active ? '#ffffff' : '#334155',
                },
              }, label);
            })
          )
        ),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
          routineTemplates.length > 0 ? h('select', {
            'data-tw-routine-template-select': 'true',
            'aria-label': 'Start from a model-free classroom routine template',
            value: '',
            onChange: function (e) {
              var id = e.target.value;
              if (id) handleApplyRoutineTemplate(id);
            },
            style: { minHeight: 44, maxWidth: 210, borderRadius: 10, border: '1px solid #a5b4fc', padding: '0.35rem 0.6rem', background: '#eef2ff', color: '#312e81', fontWeight: 700, fontSize: '0.8rem' },
          },
            h('option', { value: '' }, '✨ Routine template…'),
            routineTemplates.map(function (tpl) {
              return h('option', { key: tpl.id, value: tpl.id }, tpl.name);
            })
          ) : null,
          h('input', {
            ref: importFileRef,
            type: 'file',
            accept: '.json,application/json',
            'data-tw-import-sequence-input': 'true',
            'aria-label': 'Import teaching sequence JSON file',
            style: { display: 'none' },
            onChange: function (e) {
              var file = e.target && e.target.files && e.target.files[0];
              if (!file) return;
              if (typeof file.text === 'function') {
                file.text().then(handleImportSequenceJson).catch(function () {});
              } else if (typeof FileReader === 'function') {
                var reader = new FileReader();
                reader.onload = function () { handleImportSequenceJson(reader.result); };
                reader.readAsText(file);
              }
              e.target.value = '';
            },
          }),
          h('button', {
            type: 'button',
            'data-tw-export-sequence': 'true',
            onClick: handleExportSequence,
            style: btnBase,
          }, '⬇ Export (.json)'),
          h('button', {
            type: 'button',
            'data-tw-import-sequence': 'true',
            onClick: function () { if (importFileRef.current) importFileRef.current.click(); },
            style: btnBase,
          }, '⬆ Import (.json)'),
          h('button', {
            type: 'button',
            'data-tw-open-projector': 'true',
            onClick: openProjectorWindow,
            style: Object.assign({}, btnBase, { background: '#eff6ff', borderColor: '#93c5fd', color: '#1e3a8a' }),
          }, '📺 Open Projector Window'),
          h('button', {
            type: 'button',
            'data-tw-projector-pause': 'true',
            'aria-pressed': projectorStatus === 'paused',
            title: projectorStatus === 'live' ? 'Blank projector to neutral screen (shortcut: B)' : 'Publish current step to projector (shortcut: B)',
            onClick: toggleProjectorPause,
            style: Object.assign({}, btnBase, projectorStatus === 'paused'
              ? { background: '#fef3c7', borderColor: '#f59e0b', color: '#78350f' }
              : { background: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }),
          }, projectorStatus === 'live' ? '⏸ Pause screen (B)' : (projectorStatus === 'paused' ? '▶ Resume screen (B)' : '▶ Project now (B)')),
          typeof props.onClose === 'function' ? h('button', {
            type: 'button',
            'data-tw-close': 'true',
            'aria-label': 'Close Teaching Workspace',
            onClick: handleClose,
            style: Object.assign({}, btnBase, { minWidth: 44, background: '#f1f5f9' }),
          }, '✕') : null
        )
      ),

      // ── Drift / Missing Resource Banner ──
      audit.hasIssues ? h('div', {
        role: 'status',
        'data-tw-drift-banner': 'true',
        style: {
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: '0.65rem 1.1rem',
          background: '#fffbeb',
          borderBottom: '1px solid #fcd34d',
          color: '#92400e',
          fontSize: '0.82rem',
          fontWeight: 700,
        },
      },
        h('span', null, 'Heads up: ' + (audit.changedCount ? audit.changedCount + ' referenced resource(s) changed. ' : '') + (audit.missingCount ? audit.missingCount + ' referenced resource(s) missing.' : '')),
        audit.changedCount > 0 ? h('button', {
          type: 'button',
          'data-tw-accept-drift': 'true',
          onClick: handleAcceptDrift,
          style: Object.assign({}, btnBase, { padding: '0.3rem 0.75rem', background: '#ffffff', borderColor: '#f59e0b', color: '#78350f', fontSize: '0.78rem' }),
        }, '✓ Mark reviewed') : null
      ) : null,

      // ── Main Responsive Workspace (LESSON | NOW | PRIVATE TEACHER; 320px reflow-safe) ──
      h('div', {
        'data-tw-main-grid': 'true',
        style: {
          display: 'grid',
          gridTemplateColumns: showPrivateTeacher ? 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))' : 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
          gap: 14,
          padding: '1rem 1.1rem',
          alignItems: 'start',
        },
      },
        // Left: LESSON sequence steps
        h('nav', { 'aria-label': 'Lesson sequence steps', style: { display: 'flex', flexDirection: 'column', gap: 6 } },
          h('div', { style: { fontSize: '0.72rem', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#64748b' } }, 'Lesson'),
          modeSteps.map(function (st) {
            var isCurrent = activeStep && st.stepId === activeStep.stepId;
            var isDone = st.index < activeIndex;
            var fullStep = seq.steps[st.index] || null;
            var supCount = (fullStep && fullStep.supports && Array.isArray(fullStep.supports.bilingualDirections))
              ? fullStep.supports.bilingualDirections.filter(function (d) { return d && d.reviewed && d.text; }).length
              : 0;
            var termBadge = fullStep && fullStep.activity && fullStep.activity.targetTerm ? fullStep.activity.targetTerm : '';
            var stAudit = audit && Array.isArray(audit.steps) ? audit.steps[st.index] : null;
            var hasDrift = stAudit && (stAudit.status === 'changed' || stAudit.status === 'missing');
            var badges = [];
            if (termBadge) badges.push('💬 ' + termBadge);
            if (supCount > 0) badges.push('🌐 ' + supCount);
            if (hasDrift) badges.push('⚠️');
            return h('button', {
              key: st.stepId,
              type: 'button',
              'data-tw-step-btn': st.stepId,
              'aria-current': isCurrent ? 'step' : undefined,
              onClick: function () { setActiveStepId(st.stepId); },
              style: {
                minHeight: 44,
                textAlign: 'left',
                padding: '0.45rem 0.65rem',
                borderRadius: 10,
                border: isCurrent ? '2px solid #3730a3' : '1px solid #e2e8f0',
                background: isCurrent ? '#eef2ff' : '#ffffff',
                color: isCurrent ? '#1e1b4b' : '#334155',
                fontWeight: isCurrent ? 800 : 600,
                fontSize: '0.82rem',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              },
            },
              h('span', null, (isDone ? '✓ ' : isCurrent ? '● ' : '○ ') + st.number + '. ' + st.title),
              badges.length > 0 ? h('span', {
                'data-tw-step-badges': st.stepId,
                style: { fontSize: '0.68rem', fontWeight: 700, color: '#64748b' },
              }, badges.join(' · ')) : null
            );
          }),
          seq.steps.length > 1 ? h('div', { style: { display: 'flex', gap: 6, marginTop: 4 } },
            h('button', {
              type: 'button',
              'data-tw-move-up': 'true',
              disabled: activeIndex <= 0,
              'aria-label': 'Move current step earlier in sequence',
              onClick: function () { moveActiveStep(-1); },
              style: Object.assign({}, btnBase, { flex: 1, padding: '0.35rem 0.4rem', fontSize: '0.75rem', opacity: activeIndex <= 0 ? 0.45 : 1 }),
            }, '↑ Up'),
            h('button', {
              type: 'button',
              'data-tw-move-down': 'true',
              disabled: activeIndex >= seq.steps.length - 1,
              'aria-label': 'Move current step later in sequence',
              onClick: function () { moveActiveStep(1); },
              style: Object.assign({}, btnBase, { flex: 1, padding: '0.35rem 0.4rem', fontSize: '0.75rem', opacity: activeIndex >= seq.steps.length - 1 ? 0.45 : 1 }),
            }, '↓ Down')
          ) : null,
          h('button', {
            type: 'button',
            'data-tw-add-step': 'true',
            onClick: handleAddCustomStep,
            style: Object.assign({}, btnBase, { marginTop: 4, borderStyle: 'dashed', borderColor: '#94a3b8', color: '#334155', fontSize: '0.78rem' }),
          }, '+ Add step'),
          activeStep ? h('button', {
            type: 'button',
            'data-tw-duplicate-step': 'true',
            onClick: handleDuplicateActiveStep,
            style: Object.assign({}, btnBase, { borderColor: '#cbd5e1', color: '#334155', fontSize: '0.78rem' }),
          }, '⧉ Duplicate step') : null
        ),

        // Center: NOW + Preview public screen
        h('section', { 'aria-label': 'Current teaching step', style: { minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 } },
          h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 } },
            h('span', { style: { fontSize: '0.72rem', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#4f46e5' } },
              'Now · Step ' + (activeIndex + 1) + ' of ' + seq.steps.length),
            h('span', {
              'data-tw-projector-status': projectorStatus,
              'data-tw-projector-stale': (projectorStatus === 'live' && lastPublishedHtml && lastPublishedHtml !== publicStageHtml) ? 'true' : undefined,
              style: {
                fontSize: '0.72rem',
                fontWeight: 800,
                padding: '0.2rem 0.55rem',
                borderRadius: 999,
                background: projectorStatus === 'paused'
                  ? '#fef3c7'
                  : (projectorStatus === 'live'
                    ? ((lastPublishedHtml && lastPublishedHtml !== publicStageHtml) ? '#eef2ff' : '#dcfce7')
                    : '#f1f5f9'),
                color: projectorStatus === 'paused'
                  ? '#92400e'
                  : (projectorStatus === 'live'
                    ? ((lastPublishedHtml && lastPublishedHtml !== publicStageHtml) ? '#3730a3' : '#166534')
                    : '#475569'),
              },
            }, projectorStatus === 'paused'
              ? 'Projector: Paused (Eyes up)'
              : (projectorStatus === 'live'
                ? ((lastPublishedHtml && lastPublishedHtml !== publicStageHtml) ? 'Projector: Update ready' : 'Projector: Live')
                : 'Projector: Waiting screen'))
          ),
          activeStep ? h('div', {
            style: { padding: '1rem', borderRadius: 12, border: '1px solid #cbd5e1', background: '#f8fafc' },
          },
            h('h3', { style: { margin: '0 0 0.5rem', fontSize: '1.15rem', fontWeight: 900 } }, activeStep.title),
            (function () {
              if (!activeStep || !activeStep.resourceId) return null;
              var linkedRes = null;
              for (var rIdx = 0; rIdx < resources.length; rIdx++) {
                if (resources[rIdx] && String(resources[rIdx].id) === String(activeStep.resourceId)) {
                  linkedRes = resources[rIdx];
                  break;
                }
              }
              var stepAudit = null;
              if (audit && Array.isArray(audit.steps)) {
                for (var aIdx = 0; aIdx < audit.steps.length; aIdx++) {
                  if (audit.steps[aIdx] && audit.steps[aIdx].stepId === activeStep.stepId) {
                    stepAudit = audit.steps[aIdx];
                    break;
                  }
                }
              }
              if (!linkedRes && !(stepAudit && stepAudit.status === 'missing')) return null;
              var statusBadge = stepAudit && stepAudit.status === 'changed'
                ? '⚠️ Changed'
                : (stepAudit && stepAudit.status === 'missing' ? '⚠️ Missing' : '');
              return h('div', {
                'data-tw-linked-resource': 'true',
                style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, margin: '0 0 0.65rem', padding: '0.45rem 0.65rem', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '0.8rem' },
              },
                h('span', { style: { fontWeight: 700, color: '#334155' } },
                  '📎 ',
                  linkedRes ? (linkedRes.title || linkedRes.type || 'Linked resource') : 'Referenced resource missing',
                  statusBadge ? h('span', { style: { marginLeft: 8, padding: '0.1rem 0.45rem', borderRadius: 999, background: '#fef3c7', color: '#92400e', fontWeight: 800, fontSize: '0.72rem' } }, statusBadge) : null
                ),
                linkedRes && typeof props.onOpenResource === 'function' ? h('button', {
                  type: 'button',
                  'data-tw-open-linked-resource': 'true',
                  onClick: function () { props.onOpenResource(linkedRes); },
                  style: Object.assign({}, btnBase, { padding: '0.3rem 0.7rem', fontSize: '0.78rem' }),
                }, '↗ Open material') : null
              );
            })(),
            activeStep.publicPrompt ? h('p', { style: { margin: '0 0 0.75rem', fontSize: '0.95rem', lineHeight: 1.5 } }, activeStep.publicPrompt) : null,
            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } },
              h('button', {
                type: 'button',
                'data-tw-publish-stage': 'true',
                onClick: publishToProjector,
                style: Object.assign({}, btnBase, { background: '#1e3a8a', borderColor: '#1e3a8a', color: '#ffffff' }),
              }, (projectorStatus === 'live' && lastPublishedHtml && lastPublishedHtml !== publicStageHtml) ? 'Push update to projector' : 'Publish to projector'),
              h('button', {
                type: 'button',
                'data-tw-clear-stage': 'true',
                onClick: clearProjector,
                style: btnBase,
              }, 'Neutral waiting screen'),
              h('button', {
                type: 'button',
                'data-tw-toggle-preview': 'true',
                'aria-expanded': showPublicPreview,
                onClick: function () { setShowPublicPreview(function (v) { return !v; }); },
                style: Object.assign({}, btnBase, { background: showPublicPreview ? '#eef2ff' : '#ffffff', borderColor: '#818cf8', color: '#3730a3' }),
              }, showPublicPreview ? 'Hide public preview' : 'Preview public screen'),
              extractedLinkedMedia ? h('button', {
                type: 'button',
                'data-tw-include-media-toggle': 'true',
                'aria-pressed': includeMediaOnStage,
                onClick: function () { setIncludeMediaOnStage(function (v) { return !v; }); },
                style: Object.assign({}, btnBase, includeMediaOnStage
                  ? { background: '#f0fdf4', borderColor: '#22c55e', color: '#166534' }
                  : { background: '#ffffff', borderColor: '#cbd5e1', color: '#475569' }),
              }, includeMediaOnStage ? '🖼️ Image on projector' : '🖼️ Show linked image') : null
            ),
            h('div', {
              'data-tw-stage-countdown-controls': 'true',
              style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 8 },
            },
              h('span', { style: { fontSize: '0.74rem', fontWeight: 800, color: '#475569' } }, 'Projector timer (optional):'),
              [60, 120, 180].map(function (secs) {
                var activeCd = stageCountdown && stageCountdown.totalSeconds === secs;
                return h('button', {
                  key: secs,
                  type: 'button',
                  'data-tw-stage-countdown-btn': String(secs),
                  'aria-pressed': !!activeCd,
                  onClick: function () {
                    setStageCountdown({ endsAt: Date.now() + secs * 1000, totalSeconds: secs, label: 'Think time' });
                  },
                  style: Object.assign({}, btnBase, { padding: '0.25rem 0.65rem', fontSize: '0.76rem' }, activeCd
                    ? { background: '#eef2ff', border: '1px solid #6366f1', color: '#312e81' }
                    : {}),
                }, '⏳ ' + (secs / 60) + 'm');
              }),
              stageCountdown ? h('button', {
                type: 'button',
                'data-tw-stage-countdown-clear': 'true',
                onClick: function () { setStageCountdown(null); },
                style: Object.assign({}, btnBase, { padding: '0.25rem 0.65rem', fontSize: '0.76rem', color: '#991b1b', borderColor: '#fca5a5', background: '#fef2f2' }),
              }, '✕ Clear timer') : null
            )
          ) : null,

          showPublicPreview ? h('div', {
            'data-tw-public-preview': 'true',
            'aria-label': 'Exact public classroom preview',
            style: { border: '2px dashed #6366f1', borderRadius: 12, padding: '0.75rem', background: '#f8fafc' },
            dangerouslySetInnerHTML: { __html: publicStageHtml },
          }) : null
        ),

        // Right: PRIVATE TEACHER (Cue, Next, Supports) — hidden in Present mode
        showPrivateTeacher ? h('aside', {
          'data-tw-private-teacher': 'true',
          'aria-label': 'Private teacher cues and supports',
          style: { display: 'flex', flexDirection: 'column', gap: 10, padding: '0.85rem', borderRadius: 12, background: '#fffbeb', border: '1px solid #fde68a' },
        },
          h('div', { style: { fontSize: '0.72rem', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#92400e' } }, 'Private Teacher Cue'),
          activeStep && activeStep.privateCue && (activeStep.privateCue.say || activeStep.privateCue.lookFor || activeStep.privateCue.nextMove || activeStep.privateCue.transcript)
            ? h('div', { style: { fontSize: '0.84rem', lineHeight: 1.45, color: '#78350f', display: 'flex', flexDirection: 'column', gap: 6 } },
                activeStep.privateCue.say ? h('p', { style: { margin: 0 } }, h('strong', null, 'Say: '), activeStep.privateCue.say) : null,
                activeStep.privateCue.lookFor ? h('p', { style: { margin: 0 } }, h('strong', null, 'Look for: '), activeStep.privateCue.lookFor) : null,
                activeStep.privateCue.nextMove ? h('p', { style: { margin: 0 } }, h('strong', null, 'Next move: '), activeStep.privateCue.nextMove) : null,
                activeStep.privateCue.transcript ? h('p', { style: { margin: 0 } }, h('strong', null, 'Voice transcript: '), activeStep.privateCue.transcript) : null
              )
            : h('p', { style: { margin: 0, fontSize: '0.8rem', color: '#92400e', fontStyle: 'italic' } }, 'No private cue added for this step.'),
          activeStep && cueAudioUrls[activeStep.stepId] ? h('audio', {
            controls: true,
            'data-tw-cue-audio': 'true',
            src: cueAudioUrls[activeStep.stepId],
            'aria-label': 'Private recorded voice cue playback',
            style: { width: '100%', height: 36 },
          }) : null,
          activeStep ? h('details', { 'data-tw-edit-step': 'true', style: { marginTop: 2 } },
            h('summary', { style: { cursor: 'pointer', fontSize: '0.76rem', fontWeight: 800, color: '#92400e', minHeight: 44, display: 'inline-flex', alignItems: 'center' } }, 'Edit step, private cues & bilingual support'),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 } },
              h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                'Step title',
                h('input', {
                  type: 'text',
                  'data-tw-title-input': 'true',
                  value: activeStep.title || '',
                  onChange: function (e) {
                    var v = e.target.value;
                    updateActiveStep(function (st) {
                      return Object.assign({}, st, { title: v });
                    });
                  },
                  placeholder: 'Step title…',
                  style: { minHeight: 44, padding: '0.35rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem' },
                })
              ),
              resources.length > 0 ? h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                'Linked material (Class & Materials)',
                h('select', {
                  'data-tw-resource-select': 'true',
                  value: activeStep.resourceId ? String(activeStep.resourceId) : '',
                  onChange: function (e) {
                    var pickedId = e.target.value || '';
                    var picked = null;
                    for (var ri = 0; ri < resources.length; ri++) {
                      if (resources[ri] && String(resources[ri].id) === pickedId) { picked = resources[ri]; break; }
                    }
                    var fpMod = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.ResourceContentFingerprint;
                    var fp = picked && fpMod && typeof fpMod.fingerprintResource === 'function' ? fpMod.fingerprintResource(picked) : null;
                    updateActiveStep(function (st) {
                      var nextAct = Object.assign({}, st.activity || {});
                      if (picked && picked.type === 'glossary' && !nextAct.targetTerm && picked.data) {
                        var list = Array.isArray(picked.data.terms) ? picked.data.terms
                          : (Array.isArray(picked.data.glossary) ? picked.data.glossary
                          : (Array.isArray(picked.data.items) ? picked.data.items : []));
                        var firstTerm = list[0] && (list[0].term || list[0].word);
                        if (firstTerm) nextAct.targetTerm = String(firstTerm).slice(0, 120);
                      }
                      return Object.assign({}, st, {
                        resourceId: picked ? String(picked.id) : null,
                        resourceFingerprint: fp,
                        activity: nextAct,
                      });
                    });
                  },
                  style: { minHeight: 44, padding: '0.35rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem' },
                },
                  h('option', { value: '' }, '(No linked material)'),
                  resources.filter(function (r) { return r && r.id; }).map(function (r) {
                    return h('option', { key: r.id, value: String(r.id) }, (r.title || r.type || r.id) + (r.type ? ' [' + r.type + ']' : ''));
                  })
                )
              ) : null,
              h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                'Key term for this step (optional)',
                h('input', {
                  type: 'text',
                  list: linkedGlossary ? 'tw-glossary-terms-list' : undefined,
                  'data-tw-target-term-input': 'true',
                  value: (activeStep.activity && activeStep.activity.targetTerm) || '',
                  onChange: function (e) {
                    var v = e.target.value;
                    updateActiveStep(function (st) {
                      return Object.assign({}, st, {
                        activity: Object.assign({}, st.activity || {}, { targetTerm: v }),
                      });
                    });
                  },
                  placeholder: linkedGlossary ? 'Pick or type a glossary term…' : 'Optional key term to define together…',
                  style: { minHeight: 44, padding: '0.35rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem' },
                }),
                linkedGlossary ? h('datalist', { id: 'tw-glossary-terms-list' },
                  ((linkedGlossary.data && (linkedGlossary.data.terms || linkedGlossary.data.glossary || linkedGlossary.data.items)) || [])
                    .map(function (entry, idx) {
                      var termName = entry && (entry.term || entry.word);
                      return termName ? h('option', { key: String(termName) + '-' + idx, value: String(termName) }) : null;
                    })
                ) : null
              ),
              h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 6 } },
                h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                  'Step activity',
                  h('select', {
                    'data-tw-activity-kind-select': 'true',
                    value: (activeStep.activity && activeStep.activity.kind) || 'observe',
                    onChange: function (e) {
                      var k = e.target.value;
                      updateActiveStep(function (st) {
                        return Object.assign({}, st, {
                          activity: Object.assign({}, st.activity || {}, { kind: k }),
                        });
                      });
                    },
                    style: { minHeight: 44, padding: '0.35rem 0.5rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.78rem' },
                  },
                    h('option', { value: 'observe' }, 'Observe'),
                    h('option', { value: 'predict' }, 'Predict'),
                    h('option', { value: 'contribute-definition' }, 'Contribute definition'),
                    h('option', { value: 'compare-revise' }, 'Compare & revise')
                  )
                ),
                h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                  'Paper writing lines',
                  h('select', {
                    'data-tw-paper-lines-select': 'true',
                    value: String((activeStep.paper && activeStep.paper.responseLines) || 5),
                    onChange: function (e) {
                      var n = Math.max(2, Math.min(16, Number(e.target.value) || 5));
                      updateActiveStep(function (st) {
                        return Object.assign({}, st, {
                          paper: Object.assign({}, st.paper || {}, { responseLines: n }),
                        });
                      });
                    },
                    style: { minHeight: 44, padding: '0.35rem 0.5rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.78rem' },
                  },
                    h('option', { value: '3' }, '3 lines'),
                    h('option', { value: '5' }, '5 lines'),
                    h('option', { value: '8' }, '8 lines'),
                    h('option', { value: '10' }, '10 lines')
                  )
                )
              ),
              h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, fontSize: '0.76rem', fontWeight: 700, color: '#78350f', cursor: 'pointer' } },
                h('input', {
                  type: 'checkbox',
                  'data-tw-paper-diagram-toggle': 'true',
                  checked: Boolean(activeStep.paper && activeStep.paper.includeDiagramSpace),
                  onChange: function (e) {
                    var checked = Boolean(e.target.checked);
                    updateActiveStep(function (st) {
                      return Object.assign({}, st, {
                        paper: Object.assign({}, st.paper || {}, { includeDiagramSpace: checked }),
                      });
                    });
                  },
                  style: { width: 18, height: 18 },
                }),
                'Include sketch / observation box on paper activity'
              ),
              h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                'Public prompt (student-facing)',
                h('input', {
                  type: 'text',
                  'data-tw-prompt-input': 'true',
                  value: activeStep.publicPrompt || '',
                  onChange: function (e) {
                    var v = e.target.value;
                    updateActiveStep(function (st) {
                      return Object.assign({}, st, { publicPrompt: v });
                    });
                  },
                  placeholder: 'Prompt shown to students…',
                  style: { minHeight: 44, padding: '0.35rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem' },
                })
              ),
              h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                'Say (private)',
                h('input', {
                  type: 'text',
                  'data-tw-cue-say-input': 'true',
                  value: (activeStep.privateCue && activeStep.privateCue.say) || '',
                  onChange: function (e) {
                    var v = e.target.value;
                    updateActiveStep(function (st) {
                      return Object.assign({}, st, { privateCue: Object.assign({}, st.privateCue, { say: v }) });
                    });
                  },
                  placeholder: 'What to say to launch this step…',
                  style: { minHeight: 44, padding: '0.35rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem' },
                })
              ),
              h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                'Look for (private)',
                h('input', {
                  type: 'text',
                  'data-tw-cue-lookfor-input': 'true',
                  value: (activeStep.privateCue && activeStep.privateCue.lookFor) || '',
                  onChange: function (e) {
                    var v = e.target.value;
                    updateActiveStep(function (st) {
                      return Object.assign({}, st, { privateCue: Object.assign({}, st.privateCue, { lookFor: v }) });
                    });
                  },
                  placeholder: 'What student thinking to listen for…',
                  style: { minHeight: 44, padding: '0.35rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem' },
                })
              ),
              h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                'Next move (private)',
                h('input', {
                  type: 'text',
                  'data-tw-cue-nextmove-input': 'true',
                  value: (activeStep.privateCue && activeStep.privateCue.nextMove) || '',
                  onChange: function (e) {
                    var v = e.target.value;
                    updateActiveStep(function (st) {
                      return Object.assign({}, st, { privateCue: Object.assign({}, st.privateCue, { nextMove: v }) });
                    });
                  },
                  placeholder: 'Follow-up move if students get stuck…',
                  style: { minHeight: 44, padding: '0.35rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem' },
                })
              ),
              h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
                h('button', {
                  type: 'button',
                  'data-tw-record-cue': 'true',
                  'aria-pressed': isRecordingCue,
                  onClick: handleToggleRecordCue,
                  style: Object.assign({}, btnBase, {
                    background: isRecordingCue ? '#fee2e2' : '#ffffff',
                    borderColor: isRecordingCue ? '#dc2626' : '#f59e0b',
                    color: isRecordingCue ? '#991b1b' : '#92400e',
                  }),
                }, isRecordingCue ? '⏹ Stop recording private cue' : '🎙️ Record private voice cue'),
                cueMicNote ? h('span', { role: 'status', style: { fontSize: '0.72rem', color: '#92400e' } }, cueMicNote) : null,
                h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                  'Voice cue transcript (private, editable)',
                  h('textarea', {
                    rows: 2,
                    'data-tw-cue-transcript-input': 'true',
                    value: (activeStep.privateCue && activeStep.privateCue.transcript) || '',
                    onChange: function (e) {
                      var v = e.target.value;
                      updateActiveStep(function (st) {
                        return Object.assign({}, st, { privateCue: Object.assign({}, st.privateCue, { transcript: v }) });
                      });
                    },
                    placeholder: 'Accessible transcript of your private transition cue…',
                    style: { padding: '0.4rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem', fontFamily: 'inherit' },
                  })
                )
              ),
              h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                'Add reviewed bilingual direction',
                h('div', { style: { display: 'flex', gap: 4 } },
                  h('select', {
                    'data-tw-bilingual-lang-select': 'true',
                    'aria-label': 'Bilingual support language',
                    value: bilingualDraftLang,
                    onChange: function (e) { setBilingualDraftLang(e.target.value); },
                    style: { minHeight: 44, borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', padding: '0.25rem 0.4rem', fontSize: '0.78rem' },
                  },
                    h('option', { value: 'es' }, 'Español'),
                    h('option', { value: 'fr' }, 'Français'),
                    h('option', { value: 'zh' }, '中文'),
                    h('option', { value: 'ar' }, 'العربية'),
                    h('option', { value: 'vi' }, 'Tiếng Việt'),
                    h('option', { value: 'pt' }, 'Português')
                  ),
                  h('input', {
                    type: 'text',
                    'data-tw-bilingual-text-input': 'true',
                    'aria-label': 'Teacher-reviewed bilingual direction text',
                    value: bilingualDraftText,
                    onChange: function (e) { setBilingualDraftText(e.target.value); },
                    placeholder: 'Reviewed direction…',
                    style: { flex: 1, minWidth: 0, minHeight: 44, padding: '0.35rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem' },
                  })
                ),
                h('button', {
                  type: 'button',
                  'data-tw-add-bilingual': 'true',
                  disabled: !bilingualDraftText.trim(),
                  onClick: handleAddBilingualDirection,
                  style: Object.assign({}, btnBase, { marginTop: 4, background: '#ffffff', borderColor: '#f59e0b', color: '#92400e', opacity: bilingualDraftText.trim() ? 1 : 0.5 }),
                }, '+ Save reviewed direction'),
                bilingualOptions.length > 0 ? h('div', {
                  'data-tw-bilingual-list': 'true',
                  style: { display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 },
                },
                  bilingualOptions.map(function (opt) {
                    return h('div', {
                      key: opt.lang,
                      style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, padding: '0.25rem 0.5rem', borderRadius: 8, background: '#ffffff', border: '1px solid #fde68a', fontSize: '0.76rem', color: '#78350f' },
                    },
                      h('span', { style: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' } },
                        h('strong', null, (opt.label || opt.lang) + ': '),
                        opt.text
                      ),
                      h('button', {
                        type: 'button',
                        'data-tw-remove-bilingual': opt.lang,
                        'aria-label': 'Remove ' + (opt.label || opt.lang) + ' reviewed direction',
                        onClick: function () {
                          var rmLang = opt.lang;
                          updateActiveStep(function (st) {
                            var cur = (st.supports && Array.isArray(st.supports.bilingualDirections)) ? st.supports.bilingualDirections : [];
                            var next = cur.filter(function (d) { return d && d.lang !== rmLang; });
                            return Object.assign({}, st, {
                              supports: Object.assign({}, st.supports || {}, { bilingualDirections: next }),
                            });
                          });
                          if (supportLang === rmLang) setSupportLang('');
                        },
                        style: Object.assign({}, btnBase, { minWidth: 44, padding: '0.2rem 0.45rem', background: '#fff1f2', borderColor: '#fecdd3', color: '#9f1239', fontSize: '0.75rem' }),
                      }, '✕')
                    );
                  })
                ) : null
              ),
              seq.steps.length > 1 ? h('button', {
                type: 'button',
                'data-tw-remove-step': 'true',
                onClick: handleRemoveActiveStep,
                onBlur: function () { if (confirmRemoveStepId === activeStep.stepId) setConfirmRemoveStepId(''); },
                style: Object.assign({}, btnBase, {
                  marginTop: 4,
                  background: confirmRemoveStepId === activeStep.stepId ? '#fee2e2' : '#fff1f2',
                  borderColor: confirmRemoveStepId === activeStep.stepId ? '#dc2626' : '#fecdd3',
                  color: '#9f1239',
                }),
              }, confirmRemoveStepId === activeStep.stepId ? 'Confirm remove step' : 'Remove this step') : null
            )
          ) : null,

          h('div', { style: { borderTop: '1px solid #fde68a', paddingTop: 8 } },
            h('div', { style: { fontSize: '0.72rem', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#92400e', marginBottom: 4 } }, 'Next'),
            h('div', { style: { fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' } }, nextStep ? nextStep.title : 'End of sequence')
          ),

          h('div', { style: { borderTop: '1px solid #fde68a', paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 6 } },
            h('div', { style: { fontSize: '0.72rem', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#92400e' } }, 'Supports'),
            bilingualOptions.length > 0 ? h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.78rem', fontWeight: 700 } },
              'Reviewed bilingual directions',
              h('select', {
                'data-tw-support-lang': 'true',
                value: supportLang,
                onChange: function (e) { setSupportLang(e.target.value); },
                style: { minHeight: 44, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0.35rem 0.5rem', background: '#ffffff' },
              },
                h('option', { value: '' }, 'Lesson language only'),
                bilingualOptions.map(function (opt) {
                  return h('option', { key: opt.lang, value: opt.lang }, opt.label);
                })
              )
            ) : null,
            h('button', {
              type: 'button',
              'data-tw-read-aloud': 'true',
              'aria-pressed': isReadingAloud,
              onClick: handleToggleReadAloud,
              style: Object.assign({}, btnBase, { background: isReadingAloud ? '#fef3c7' : '#ffffff', borderColor: isReadingAloud ? '#d97706' : '#cbd5e1', color: '#0f172a' }),
            }, isReadingAloud ? '⏹ Stop reading' : '🔊 Read aloud'),
            h('button', {
              type: 'button',
              'data-tw-print-worksheet': 'true',
              onClick: handlePrintWorksheet,
              style: btnBase,
            }, '🖨️ Print paper activity'),
            typeof Core.renderFullSequenceWorksheetHtml === 'function' ? h('button', {
              type: 'button',
              'data-tw-print-full-packet': 'true',
              onClick: handlePrintFullPacket,
              style: btnBase,
            }, '🖨️ Full lesson packet') : null,
            typeof Core.renderTeacherCueSheetHtml === 'function' ? h('button', {
              type: 'button',
              'data-tw-print-cue-sheet': 'true',
              onClick: handlePrintCueSheet,
              style: btnBase,
            }, '📋 Teacher cue sheet') : null,
            mode === 'live' && typeof props.onLaunchOpenResponse === 'function' && activeStep ? h('button', {
              type: 'button',
              'data-tw-launch-open-response': 'true',
              onClick: function () { props.onLaunchOpenResponse(activeStep); },
              style: Object.assign({}, btnBase, { background: '#ecfdf5', borderColor: '#34d399', color: '#065f46' }),
            }, '💬 Ask connected students') : null,
            mode === 'live' && typeof props.onOpenLiveDock === 'function' ? h('button', {
              type: 'button',
              'data-tw-open-live-dock': 'true',
              onClick: props.onOpenLiveDock,
              style: Object.assign({}, btnBase, { background: '#eef2ff', borderColor: '#818cf8', color: '#3730a3' }),
            }, '🎛️ Open Live Dashboard') : null
          )
        ) : null
      ),

      // ── Step Navigation Footer ──
      h('div', {
        style: {
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: '0.75rem 1.1rem',
          borderTop: '1px solid #e2e8f0',
          background: '#f8fafc',
        },
      },
        h('button', {
          type: 'button',
          'data-tw-prev': 'true',
          disabled: !prevStepId,
          onClick: function () { if (prevStepId) setActiveStepId(prevStepId); },
          style: Object.assign({}, btnBase, { opacity: prevStepId ? 1 : 0.45 }),
        }, '← Previous'),
        h('div', {
          'data-tw-step-timer': 'true',
          style: { display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
        },
          h('span', {
            role: 'status',
            'aria-live': 'polite',
            'data-tw-step-live-region': 'true',
            style: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap' },
          }, activeStep ? ('Step ' + (resolved.index + 1) + ' of ' + seq.steps.length + ': ' + activeStep.title) : ''),
          h('span', {
            'data-tw-timer-display': 'true',
            title: 'Private teacher pace timer (not shown on projector)',
            style: { fontVariantNumeric: 'tabular-nums', fontWeight: 800, fontSize: 13, color: '#334155', padding: '0 6px' },
          }, '⏱️ ' + formatTimer(timerSeconds)),
          h('button', {
            type: 'button',
            'data-tw-timer-toggle': 'true',
            'aria-pressed': timerRunning,
            'aria-label': timerRunning ? 'Pause private step timer' : 'Start private step timer',
            onClick: function () { setTimerRunning(function (r) { return !r; }); },
            style: Object.assign({}, btnBase, { padding: '0.35rem 0.65rem', background: timerRunning ? '#fef3c7' : '#ffffff', borderColor: timerRunning ? '#d97706' : '#cbd5e1' }),
          }, timerRunning ? '⏸ Pause' : '▶ Pace'),
          h('button', {
            type: 'button',
            'data-tw-timer-reset': 'true',
            'aria-label': 'Reset private step timer',
            onClick: function () { setTimerRunning(false); setTimerSeconds(0); },
            style: Object.assign({}, btnBase, { padding: '0.35rem 0.65rem' }),
          }, '↺'),
          h('details', { 'data-tw-shortcuts-hint': 'true', style: { position: 'relative' } },
            h('summary', {
              style: { minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '0 0.55rem', borderRadius: 8, cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, color: '#475569' },
            }, '⌨️ Shortcuts'),
            h('div', {
              style: { position: 'absolute', bottom: '100%', left: 0, marginBottom: 6, padding: '0.55rem 0.75rem', borderRadius: 10, border: '1px solid #cbd5e1', background: '#ffffff', boxShadow: '0 8px 24px rgba(15,23,42,0.12)', fontSize: '0.74rem', color: '#334155', whiteSpace: 'nowrap', zIndex: 20 },
            }, '←/→ Step · B Pause projector · P Preview · 1/2/3 Mode · Esc Close')
          )
        ),
        h('button', {
          type: 'button',
          'data-tw-next': 'true',
          disabled: !nextStepId,
          onClick: function () { if (nextStepId) setActiveStepId(nextStepId); },
          style: Object.assign({}, btnBase, { background: '#1e3a8a', borderColor: '#1e3a8a', color: '#ffffff', opacity: nextStepId ? 1 : 0.45 }),
        }, 'Next →')
      ),

      // ── Private Responses, Curation & Reversible Class Glossary Version ──
      h('section', {
        'data-tw-curation-tray': 'true',
        'aria-label': 'Private responses and class definition draft',
        style: {
          padding: '1rem 1.1rem',
          borderTop: '2px solid #e2e8f0',
          background: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        },
      },
        h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 } },
          h('strong', { style: { fontSize: '0.88rem' } },
            'Private responses (' + curation.suggestions.length + ' received — private until you reveal)'),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
            (curation.suggestions.length > 0 || String(curation.workingDraft || '').trim() || String(workingExample || '').trim()) ? h('button', {
              type: 'button',
              'data-tw-clear-curation': 'true',
              onClick: function () {
                if (!confirmClearCuration) {
                  setConfirmClearCuration(true);
                  return;
                }
                setConfirmClearCuration(false);
                setCuration(Core.createCurationSession({
                  stepId: activeStep ? activeStep.stepId : '',
                  targetTerm: activeTargetTerm,
                  originalDefinition: originalTermDef,
                }));
                setWorkingExample('');
                setSavedBanner('');
                setLastSavedGlossary(null);
              },
              style: Object.assign({}, btnBase, confirmClearCuration
                ? { background: '#fef2f2', borderColor: '#dc2626', color: '#991b1b' }
                : { background: '#ffffff', borderColor: '#cbd5e1', color: '#475569' }),
            }, confirmClearCuration ? 'Confirm clear?' : 'Clear tray') : null,
            originalTermDef ? h('button', {
              type: 'button',
              'data-tw-toggle-original': 'true',
              'aria-pressed': curation.revealOriginal,
              onClick: function () {
                setCuration(function (prev) { return Object.assign({}, prev, { revealOriginal: !prev.revealOriginal }); });
              },
              style: Object.assign({}, btnBase, {
                background: curation.revealOriginal ? '#eef2ff' : '#ffffff',
                borderColor: '#818cf8',
                color: '#3730a3',
              }),
            }, curation.revealOriginal ? 'Hide original definition on stage' : 'Compare with original definition') : null
          )
        ),

        // Paper suggestion entry (always available without a live session)
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } },
          h('input', {
            type: 'text',
            'data-tw-paper-input': 'true',
            'aria-label': 'Enter a student paper suggestion',
            placeholder: 'Add a student suggestion from paper (no live session needed)…',
            value: paperInput,
            onChange: function (e) { setPaperInput(e.target.value); },
            onKeyDown: function (e) { if (e.key === 'Enter') { e.preventDefault(); handleAddPaper(); } },
            style: { flex: '1 1 260px', minWidth: 0, minHeight: 44, padding: '0.45rem 0.75rem', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.88rem' },
          }),
          h('button', {
            type: 'button',
            'data-tw-add-paper': 'true',
            disabled: !paperInput.trim(),
            onClick: handleAddPaper,
            style: Object.assign({}, btnBase, { background: '#0f766e', borderColor: '#0f766e', color: '#ffffff', opacity: paperInput.trim() ? 1 : 0.5 }),
          }, '+ Add paper suggestion')
        ),

        // Private suggestion curation list (supports 1 or more suggestions)
        curation.suggestions.length > 0 ? (function () {
          var revealedCount = curation.suggestions.filter(function (s) { return s.status === 'revealed'; }).length;
          var privateCount = curation.suggestions.length - revealedCount;
          var visibleSuggestions = curation.suggestions.filter(function (s) {
            if (curationFilter === 'revealed') return s.status === 'revealed';
            if (curationFilter === 'private') return s.status !== 'revealed';
            return true;
          });
          return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
            h('div', {
              'data-tw-curation-filter-bar': 'true',
              style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
            },
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                [
                  { id: 'all', label: 'All (' + curation.suggestions.length + ')' },
                  { id: 'private', label: 'Private (' + privateCount + ')' },
                  { id: 'revealed', label: 'Revealed (' + revealedCount + ')' },
                ].map(function (f) {
                  var active = curationFilter === f.id;
                  return h('button', {
                    key: f.id,
                    type: 'button',
                    'data-tw-curation-filter': f.id,
                    'aria-pressed': active,
                    onClick: function () { setCurationFilter(f.id); },
                    style: Object.assign({}, btnBase, {
                      padding: '0.25rem 0.65rem',
                      fontSize: '0.76rem',
                      background: active ? '#1e3a8a' : '#ffffff',
                      border: active ? '1px solid #1e3a8a' : '1px solid #cbd5e1',
                      color: active ? '#ffffff' : '#334155',
                    }),
                  }, f.label);
                })
              ),
              revealedCount > 0 ? h('button', {
                type: 'button',
                'data-tw-hide-all-revealed': 'true',
                onClick: function () {
                  setCuration(function (prev) {
                    var next = prev;
                    (prev.suggestions || []).forEach(function (s) {
                      if (s && s.status === 'revealed') next = Core.curateSuggestion(next, s.id, 'keep-private');
                    });
                    return next;
                  });
                },
                style: Object.assign({}, btnBase, { padding: '0.25rem 0.65rem', fontSize: '0.76rem', color: '#475569' }),
              }, 'Hide all revealed') : null
            ),
            visibleSuggestions.map(function (sug) {
            var editVal = Object.prototype.hasOwnProperty.call(redactDrafts, sug.id) ? redactDrafts[sug.id] : sug.redactedText;
            var isRevealed = sug.status === 'revealed';
            return h('div', {
              key: sug.id,
              'data-tw-suggestion': sug.id,
              style: { padding: '0.75rem', borderRadius: 10, border: '1px solid ' + (isRevealed ? '#86efac' : '#cbd5e1'), background: isRevealed ? '#f0fdf4' : '#f8fafc', display: 'flex', flexDirection: 'column', gap: 6 },
            },
              h('div', { style: { fontSize: '0.74rem', fontWeight: 800, color: '#475569' } },
                (sug.source === 'paper' ? 'Paper suggestion' : 'Digital suggestion') + ' · ' + (isRevealed ? 'Revealed for class' : 'Private')),
              h('input', {
                type: 'text',
                'data-tw-redact-input': sug.id,
                'aria-label': 'Edit or redact public wording before revealing',
                value: editVal,
                onChange: function (e) {
                  var v = e.target.value;
                  setRedactDrafts(function (prev) { var next = Object.assign({}, prev); next[sug.id] = v; return next; });
                },
                style: { minHeight: 44, padding: '0.4rem 0.65rem', borderRadius: 8, border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '0.86rem' },
              }),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                h('button', {
                  type: 'button',
                  'data-tw-reveal-btn': sug.id,
                  onClick: function () {
                    setCuration(function (prev) { return Core.curateSuggestion(prev, sug.id, isRevealed ? 'keep-private' : 'reveal', editVal); });
                  },
                  style: Object.assign({}, btnBase, { background: isRevealed ? '#ffffff' : '#166534', color: isRevealed ? '#334155' : '#ffffff', borderColor: isRevealed ? '#cbd5e1' : '#166534' }),
                }, isRevealed ? 'Keep private' : 'Reveal for class'),
                h('button', {
                  type: 'button',
                  'data-tw-use-draft-btn': sug.id,
                  onClick: function () {
                    setCuration(function (prev) { return Core.curateSuggestion(prev, sug.id, 'use-as-starting-point', editVal); });
                  },
                  style: Object.assign({}, btnBase, { background: '#eef2ff', borderColor: '#818cf8', color: '#3730a3' }),
                }, 'Use as starting point'),
                String(curation.workingDraft || '').trim() ? h('button', {
                  type: 'button',
                  'data-tw-append-draft-btn': sug.id,
                  onClick: function () {
                    var piece = String(editVal || '').trim();
                    if (!piece) return;
                    setCuration(function (prev) {
                      var cur = String(prev.workingDraft || '').trim();
                      return Core.updateWorkingDraft(prev, cur ? (cur + ' ' + piece) : piece);
                    });
                  },
                  style: Object.assign({}, btnBase, { background: '#ffffff', borderColor: '#818cf8', color: '#3730a3' }),
                }, '+ Append to draft') : null
              )
            );
          })
          );
        })() : null,

        // Private working definition draft (never auto-synced until published/saved)
        h('div', { style: { padding: '0.85rem', borderRadius: 12, border: '1px solid #c7d2fe', background: '#eef2ff', display: 'flex', flexDirection: 'column', gap: 8 } },
          h('label', { style: { fontSize: '0.82rem', fontWeight: 800, color: '#312e81', display: 'flex', flexDirection: 'column', gap: 4 } },
            'Private working definition' + (activeStep && activeStep.activity.targetTerm ? ' (' + activeStep.activity.targetTerm + ')' : '') + ' — stays private until you publish or save',
            h('textarea', {
              rows: 2,
              'data-tw-working-draft': 'true',
              value: curation.workingDraft,
              onChange: function (e) {
                var val = e.target.value;
                setCuration(function (prev) { return Core.updateWorkingDraft(prev, val); });
              },
              placeholder: 'Draft or revise the class definition here…',
              style: { padding: '0.55rem 0.75rem', borderRadius: 8, border: '1px solid #a5b4fc', fontSize: '0.9rem', fontFamily: 'inherit' },
            }),
            (function () {
              var draftWords = String(curation.workingDraft || '').trim().split(/\s+/).filter(Boolean).length;
              var origWords = String(originalTermDef || '').trim().split(/\s+/).filter(Boolean).length;
              if (!draftWords && !origWords) return null;
              return h('span', {
                'data-tw-word-count-cue': 'true',
                style: { fontSize: '0.73rem', fontWeight: 700, color: '#475569' },
              }, (origWords ? ('Original: ' + origWords + ' words · ') : '') + 'Class draft: ' + draftWords + ' word' + (draftWords === 1 ? '' : 's'));
            })()
          ),
          h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.78rem', fontWeight: 700, color: '#3730a3' } },
            'Class example sentence (optional, stays private until saved)',
            h('input', {
              type: 'text',
              'data-tw-working-example': 'true',
              value: workingExample,
              onChange: function (e) { setWorkingExample(e.target.value); },
              placeholder: 'Optional class example sentence to include in the saved glossary…',
              style: { minHeight: 44, padding: '0.45rem 0.75rem', borderRadius: 8, border: '1px solid #c7d2fe', background: '#ffffff', fontSize: '0.86rem', fontFamily: 'inherit' },
            })
          ),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } },
            h('button', {
              type: 'button',
              'data-tw-publish-draft': 'true',
              disabled: !String(curation.workingDraft || '').trim(),
              onClick: function () { setCuration(function (prev) { return Core.publishWorkingDraft(prev, workingExample); }); },
              style: Object.assign({}, btnBase, { background: '#3730a3', borderColor: '#3730a3', color: '#ffffff', opacity: String(curation.workingDraft || '').trim() ? 1 : 0.5 }),
            }, 'Publish draft to public stage'),
            h('button', {
              type: 'button',
              'data-tw-save-class-version': 'true',
              disabled: !String(curation.workingDraft || '').trim() || !(activeStep && activeStep.activity.targetTerm),
              onClick: handleSaveClassVersion,
              style: Object.assign({}, btnBase, { background: '#166534', borderColor: '#166534', color: '#ffffff', opacity: (String(curation.workingDraft || '').trim() && activeStep && activeStep.activity.targetTerm) ? 1 : 0.5 }),
            }, 'Save class version')
          ),
          savedBanner ? h('div', { role: 'status', 'data-tw-saved-banner': 'true', style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, fontSize: '0.82rem', fontWeight: 800, color: '#166534' } },
            h('span', null, savedBanner),
            lastSavedGlossary && typeof props.onOpenResource === 'function' ? h('button', {
              type: 'button',
              'data-tw-open-saved-glossary': 'true',
              onClick: function () { props.onOpenResource(lastSavedGlossary); },
              style: Object.assign({}, btnBase, { padding: '0.3rem 0.75rem', background: '#dcfce7', borderColor: '#16a34a', color: '#14532d', fontSize: '0.78rem' }),
            }, '↗ Open saved class glossary') : null,
            lastSavedGlossary && typeof Core.renderClassGlossaryHandoutHtml === 'function' ? h('button', {
              type: 'button',
              'data-tw-print-class-glossary': 'true',
              onClick: handlePrintClassGlossary,
              style: Object.assign({}, btnBase, { padding: '0.3rem 0.75rem', background: '#ffffff', borderColor: '#16a34a', color: '#14532d', fontSize: '0.78rem' }),
            }, '🖨️ Print class glossary') : null
          ) : null
        )
      )
    );
  }

  var api = Object.freeze({ TeachingWorkspaceView: TeachingWorkspaceView });
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') {
    window.AlloModules = window.AlloModules || {};
    window.AlloModules.TeachingWorkspaceView = TeachingWorkspaceView;
    window.AlloModules.TeachingWorkspaceViewModule = true;
  } else if (root) {
    root.AlloModules = root.AlloModules || {};
    root.AlloModules.TeachingWorkspaceView = TeachingWorkspaceView;
  }
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null);
