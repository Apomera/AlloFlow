/* AlloFlow Collaborative Teaching Workspace UI (Rehearse / Present / Teach Live).
 * Zero JSX build step; renders directly via React.createElement and delegates all
 * privacy, drift, projection, curation, and glossary-versioning invariants to
 * window.AlloModules.TeachingWorkspaceCore.
 */
(function (root) {
  'use strict';

  // A saved lesson can be open in several teacher tabs. Reuse the projector
  // window in this tab only, with a new channel for each open workspace.
  function projectorName() {
    return 'alloflow-stage-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  }
  var projectorWindowName = projectorName();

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
        'body:has([data-teaching-workspace="true"][aria-modal="true"]) [data-allobot-control-surface="true"]{z-index:9997!important}' +
        TW + '{overflow-wrap:anywhere}' +
        TW + ' :where(input,textarea,select,button,details,summary){min-width:0;max-width:100%;box-sizing:border-box}' +
        TW + ' textarea{font-family:inherit;resize:vertical;line-height:1.5}' +
        TW + ' :where(button, a, input, select, textarea, summary, [tabindex]):focus-visible{outline:3px solid #4f46e5 !important;outline-offset:2px !important}' +
        TW + ' button{min-width:44px}' +
        TW + ' input[type="checkbox"]{flex:none;min-width:18px}' +
        TW + ' [data-tw-public-preview]{color:#0f172a}' +
        TW + ' [data-tw-public-preview] :where(img,video){max-width:100%}' +
        '@media (prefers-reduced-motion: reduce){' + TW + ',' + TW + ' *{' + 'animation-duration:0.01ms !important;animation-iteration-count:1 !important;transition-duration:0.01ms !important;scroll-behavior:auto !important}}' +
        '@media (forced-colors: active){' + TW + ',' + TW + ' :where(header, section, aside){background:Canvas !important;color:CanvasText !important;border:2px solid CanvasText !important}' + TW + ' :where(button, input, textarea, select){background:ButtonFace !important;color:ButtonText !important;border:2px solid ButtonText !important}' + TW + ' :is(button[aria-pressed="true"], [role="tab"][aria-selected="true"]){forced-color-adjust:none;background:Highlight !important;color:HighlightText !important;border:2px solid Highlight !important}' + TW + ' :focus-visible{outline:3px solid Highlight !important;outline-offset:2px !important}}';
      // Inline defaults support the standalone renderer. Override text and
      // surfaces together in reading and night modes, leaving the actual student view alone.
      var themed = ':is(.theme-dark,html.dark,.theme-contrast,[data-reading-theme="dark"],[data-reading-theme="highContrast"]) ' + TW;
      var contrast = HC + ' ' + TW;
      st.textContent +=
        '@media screen{' +
        RT + ' ' + TW + '{background:var(--allo-rt-bg, #faf5eb) !important;color:var(--allo-rt-fg, #1f2937) !important;border-color:var(--allo-rt-border, #cbd5e1) !important}' +
        RT + ' ' + TW + ' :where(header, section, aside){background:var(--allo-rt-surface, #fffdf8) !important;color:var(--allo-rt-fg, #1f2937) !important;border-color:var(--allo-rt-border, #cbd5e1) !important}' +
        RT + ' ' + TW + ' :where(h1, h2, h3, h4, p, span, label, li, strong, summary, div):not(button):not(button *):not(:where([data-tw-public-preview],[data-tw-public-preview] *)){color:var(--allo-rt-fg, #1f2937) !important}' +
        RT + ' ' + TW + ' :where(input:not([type="checkbox"]):not([type="radio"]), textarea, select){background:var(--allo-rt-control, var(--allo-rt-surface-raised, #fffdf8)) !important;color:var(--allo-rt-fg, #1f2937) !important;border-color:var(--allo-rt-border, #94a3b8) !important}' +
        themed + '{--tw-back:#0f172a;--tw-face:#1e293b;--tw-ink:#f1f5f9;--tw-edge:#64748b;--tw-button:#2c405c;--tw-action:#c7d2fe;--tw-on-action:#172554;--tw-private:#382c1c;--tw-note:#fef3c7;--tw-border:#c49c55;--tw-focus:#93c5fd;color-scheme:dark;background:var(--tw-back)!important;color:var(--tw-ink)!important;border-color:var(--tw-edge)!important}' +
        contrast + '{--tw-back:#000;--tw-face:#000;--tw-ink:#fff;--tw-edge:#ff0;--tw-button:#000;--tw-action:#ff0;--tw-on-action:#000;--tw-private:#000;--tw-note:#fff;--tw-border:#ff0;--tw-focus:#ff0}' +
        themed + ' :where(header,nav,section,aside,div,span,p,h3,strong,label,summary,details):not(:where([data-tw-public-preview],[data-tw-public-preview] *)){color:inherit!important;background-color:transparent!important;border-color:var(--tw-edge)!important}' +
        themed + ' :is(header,[data-tw-current],[data-tw-curation-tray],[data-tw-shortcuts-hint]>div,[data-tw-footer],[data-tw-projector-status]){background:var(--tw-face)!important}' +
        themed + ' :is([data-tw-private-teacher],[data-tw-drift-banner]){color:var(--tw-note)!important;background:var(--tw-private)!important;border-color:var(--tw-border)!important}' +
        themed + ' :is(input,textarea,select,button){color:var(--tw-ink)!important;background:var(--tw-back)!important;border:1px solid var(--tw-edge)!important}' +
        themed + ' :is(input,textarea)::placeholder{color:var(--tw-ink)!important;opacity:0.8!important}' +
        themed + ' button{background:var(--tw-button)!important}' +
        themed + ' :is([data-tw-current] h3,[data-tw-edit-step] summary,[data-tw-timer-display]){color:var(--tw-action)!important}' +
        themed + ' :is(button:is([aria-current="step"],[aria-pressed="true"],[data-tw-publish-stage],[data-tw-save-sequence][aria-disabled="false"],[data-tw-next]:enabled),[role="tab"][aria-selected="true"]){background:var(--tw-action)!important;color:var(--tw-on-action)!important;border-color:var(--tw-action)!important}' +
        themed + ' :is(button,input,textarea,select,summary):focus-visible{outline:3px solid var(--tw-focus)!important;outline-offset:2px!important}' +
        contrast + ' :is(button,input,textarea,select){border-width:2px!important;color:yellow!important}' +
        '}';
      (document.head || document.documentElement).appendChild(st);
    } catch (_) {}
  }
  _ensureTeachingWorkspaceThemeCss();

  // The saved sequence is normalized on every change. Keep the exact text under
  // the caret (including spaces and an empty title) until focus leaves the field.
  // Only the normalized value goes into storage, worksheets or the public stage.
  function EditableText(props) {
    var draft = props.React.useState(null);
    var field = props.field;
    return props.React.createElement(props.tag, Object.assign({}, field, {
      dir: 'auto',
      value: draft[0] === null ? field.value : draft[0],
      onChange: function (e) {
        draft[1](e.target.value);
        field.onChange(e);
      },
      onBlur: function () { draft[1](null); },
    }));
  }

  // Keep the last acknowledged version separate from the draft under the caret.
  // Coalesce typing while the device lock is busy. Never adopt a remote edit as our base.
  function useDeviceLessons(React, library, initial) {
    var snapshot = React.useState(function () { return library ? library.snapshot() : null; });
    var state = React.useState('idle');
    var operation = React.useRef(null);
    var mounted = React.useRef(true);
    function find(book, id) {
      return book && book.lessons.find(function (item) { return item.id === id; });
    }
    if (!operation.current) {
      var existing = find(snapshot[0], initial.id);
      operation.current = { id: initial.id, base: existing ? initial : null };
    }
    React.useLayoutEffect(function () {
      if (!library) return;
      mounted.current = true;
      function refresh(event) {
        if (event.key !== library.key && event.key !== null) return;
        snapshot[1](library.snapshot());
      }
      root.addEventListener('storage', refresh);
      return function () {
        mounted.current = false;
        root.removeEventListener('storage', refresh);
      };
    }, [library]);
    function load(id) {
      var latest = library.snapshot();
      snapshot[1](latest);
      var lesson = find(latest, id);
      if (lesson) {
        operation.current = { id: id, base: lesson };
        state[1]('idle');
      }
      return lesson;
    }
    function save(lesson) {
      if (operation.current.id !== lesson.id) operation.current = { id: lesson.id, base: null };
      var job = operation.current;
      job.next = lesson;
      if (job.busy) return;
      function flush() {
        var next = job.next;
        job.next = null;
        job.busy = true;
        state[1]('saving');
        function stillOpen() { return mounted.current && operation.current === job; }
        library.save(next, job.base, stillOpen).then(function (result) {
          job.busy = false;
          if (!stillOpen()) return;
          if (result.status === 'saved') {
            job.base = result.current;
            if (job.next) { flush(); return; }
          }
          snapshot[1](library.snapshot());
          state[1](result.status);
        });
      }
      flush();
    }
    var current = find(snapshot[0], operation.current.id) || null;
    var base = operation.current.base;
    var differs = React.useMemo(function () {
      return current !== base && JSON.stringify(current) !== JSON.stringify(base);
    }, [current, base]);
    if (!library) return null;
    var stale = snapshot[0].available && state[0] !== 'saving' && differs;
    return {
      lessons: snapshot[0].lessons, available: snapshot[0].available,
      current: current, status: stale ? 'conflict' : state[0], load: load, save: save,
    };
  }

  // Use the interface language for controls, independently of lesson speech and print.
  // Substitute values once, so braces and dollar signs in lesson titles stay literal.
  function workspaceTranslator(t) {
    return function (key, fallback, values) {
      var text = fallback;
      if (typeof t === 'function') {
        try {
          var translated = t(key);
          if (typeof translated === 'string' && translated && translated !== key) text = translated;
        } catch (_) {}
      }
      if (!values) return text;
      return text.replace(/\{(\w+)\}/g, function (token, name) {
        return Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : token;
      });
    };
  }

  // The saved sequence is normalized on every change. Keep the exact text under
  // the caret (including spaces and an empty title) until focus leaves the field.
  // Only the normalized value goes into storage, worksheets or the public stage.
  function EditableText(props) {
    var draft = props.React.useState(null);
    var field = props.field;
    return props.React.createElement(props.tag, Object.assign({}, field, {
      dir: 'auto',
      value: draft[0] === null ? field.value : draft[0],
      onChange: function (e) {
        draft[1](e.target.value);
        field.onChange(e);
      },
      onBlur: function () { draft[1](null); },
    }));
  }

  function TeachingWorkspaceView(props) {
    _ensureTeachingWorkspaceThemeCss();
    var React = props.React || (root && root.React) || (typeof require === 'function' ? require('react') : null);
    var Core = props.core || getCore();
    if (!React || !Core) return null;
    var source = React.useMemo(function () {
      return props.sequence && props.sequence.directions ? Core.createDirectionsSequence(props.sequence)
        : Core.normalizeTeachingSequence(props.sequence || {});
    }, [Core, props.sequence]);
    if (!source) {
      var tr = workspaceTranslator(props.t);
      return React.createElement('div', { role: 'dialog', 'aria-modal': true, 'aria-label': tr('teaching_workspace.directions', 'Lesson Directions'),
        'data-teaching-workspace': 'true', style: { padding: '1.5rem', background: '#fff', color: '#172554', borderRadius: 16 } },
        React.createElement('p', { role: 'alert' }, tr('teaching_workspace.guide_long', 'Choose a shorter set of directions for rehearsal. Your original directions are unchanged.')),
        React.createElement('button', { type: 'button', autoFocus: true, onClick: props.onClose, style: { minHeight: 44, fontWeight: 750 } }, tr('teaching_workspace.go_back', 'Go back'))
      );
    }
    return React.createElement(TeachingWorkspaceEditor, Object.assign({}, props, { React: React, core: Core, sequence: source }));
  }

  function TeachingWorkspaceEditor(props) {
    var React = props.React;
    var Core = props.core;
    var h = React.createElement;

    var localSeqState = React.useState(props.sequence);
    var localSeq = localSeqState[0];
    var setLocalSeq = localSeqState[1];
    var lastSaveAttempt = React.useRef(null);
    var library = React.useMemo(function () {
      return props.useDeviceLibrary ? Core.createSequenceLibrary() : null;
    }, [Core, props.useDeviceLibrary]);
    var device = useDeviceLessons(React, library, localSeq);
    React.useEffect(function () {
      setLocalSeq(props.sequence);
    }, [props.sequence]);
    var seq = localSeq;
    var uiLanguage = (root.document && root.document.documentElement.lang) || 'en';
    var lessonLanguages = React.useMemo(function () {
      // Include the app languages even on devices with no installed voices.
      var codes = new Set(('en ach am ar bn my cfm cnh zh-CN zh-TW prs nl eo fa fr fr-CA de el gu ht ha he hi hmn ig id it ja kn kar km rw rn ko lo la ln ymm ' +
        'ml mr mh ne ps pl pt-AO pt-BR pt-PT pa ro ru so es es-ES es-419 sw fil ta te th ti tr uk ur vi yo').split(' '));
      codes.add(seq.lessonLanguage);
      codes.add(uiLanguage);
      try { root.speechSynthesis.getVoices().forEach(function (voice) { codes.add(Core.languageTag(voice.lang)); }); } catch (_) {}
      var names;
      try { names = new Intl.DisplayNames([uiLanguage], { type: 'language' }); } catch (_) {}
      return Array.from(codes).filter(Boolean).map(function (code) {
        var label = code;
        try { if (names) label = names.of(code) || code; } catch (_) {}
        return { code: code, label: label };
      }).sort(function (a, b) { return a.label.localeCompare(b.label); });
    }, [uiLanguage, seq.lessonLanguage]);
    var rtl = Core.textDirection(uiLanguage) === 'rtl';
    var tr = workspaceTranslator(props.t);
    function textField(tag, step, field) {
      return h(EditableText, {
        key: seq.id + '/' + (step ? step.stepId : ''),
        React: React, tag: tag, field: field,
      });
    }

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
    var recordingScope = React.useRef(0);
    var localAudio = React.useRef({});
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
        setCueMicNote(tr('teaching_workspace.recording_unavailable', 'Microphone recording is unavailable in this browser; type your cue transcript below.'));
        return;
      }
      var targetStepId = activeStep ? activeStep.stepId : '';
      var scope = ++recordingScope.current;
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        if (scope !== recordingScope.current) {
          stream.getTracks().forEach(function (track) { track.stop(); });
          return;
        }
        mediaStreamRef.current = stream;
        var chunks = [];
        var rec = new MediaRecorder(stream);
        mediaRecorderRef.current = rec;
        rec.ondataavailable = function (ev) { if (ev && ev.data && ev.data.size > 0) chunks.push(ev.data); };
        rec.onstop = function () {
          if (scope !== recordingScope.current) return;
          try {
            var blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
            var url = URL.createObjectURL(blob);
            var next = Object.assign({}, localAudio.current);
            if (next[targetStepId]) { try { URL.revokeObjectURL(next[targetStepId]); } catch (_) {} }
            next[targetStepId] = url;
            localAudio.current = next;
            setCueAudioUrls(next);
            saveAudioRef.current(targetStepId);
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
        if (scope !== recordingScope.current) return;
        stopCueRecording();
        setCueMicNote(tr('teaching_workspace.mic_denied', 'Microphone access was not granted; type your private cue transcript below.'));
        setIsRecordingCue(false);
      });
    }

    // A recording can finish after another field was edited or a step changed.
    // Apply its reference to the latest version of the original step only.
    var saveAudioRef = React.useRef(null);
    saveAudioRef.current = function (stepId) {
      if (!seq.steps.some(function (st) { return st.stepId === stepId; })) return;
      commitSequence(Object.assign({}, seq, {
        steps: seq.steps.map(function (st) {
          return st.stepId === stepId ? Object.assign({}, st, {
            privateCue: Object.assign({}, st.privateCue, { audioRef: 'local-audio-' + stepId }),
          }) : st;
        }),
      }));
    };
    React.useEffect(function () {
      return function () {
        recordingScope.current += 1;
        stopCueRecording();
        Object.keys(localAudio.current).forEach(function (key) {
          try { URL.revokeObjectURL(localAudio.current[key]); } catch (_) {}
        });
        localAudio.current = {};
      };
    }, [seq.id]);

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
      if (supportLang) activeSupport = bilingualOptions.find(function (item) { return item.lang === supportLang; });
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
      var copyTitle = (seq.title || 'Teaching Sequence').slice(0, 133) + ' (' + tr('teaching_workspace.copy_suffix', 'Copy') + ')';
      var copySeq = Core.sanitizeSequenceForStorage(Object.assign({}, seq, {
        id: 'seq-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
        title: copyTitle,
        revision: 1,
        updatedAt: Date.now(),
      }));
      saveSequence(copySeq);
      setSavedBanner(tr('teaching_workspace.copy_created', 'Created "{title}" — edits here stay separate from the original sequence.', { title: copySeq.title }));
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
      cloned.title = (cloned.title || 'Step') + ' (' + tr('teaching_workspace.copy_suffix', 'Copy') + ')';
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

    function saveSequence(sanitized) {
      setLocalSeq(sanitized);
      if (device) device.save(sanitized);
      if (typeof props.onUpdateSequence === 'function') {
        lastSaveAttempt.current = { id: sanitized.id, revision: sanitized.revision, updatedAt: sanitized.updatedAt };
        props.onUpdateSequence(sanitized);
      }
      return sanitized;
    }

    function commitSequence(nextRaw) {
      return saveSequence(Core.sanitizeSequenceForStorage(Object.assign({}, nextRaw, {
        revision: (seq.revision || 1) + 1,
        updatedAt: Date.now(),
      })));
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
    var narrowQuery = React.useMemo(function () {
      return root && typeof root.matchMedia === 'function' ? root.matchMedia('(max-width: 720px)') : null;
    }, []);
    var narrowState = React.useState(!!(narrowQuery && narrowQuery.matches));
    var narrow = narrowState[0];
    var expandedState = React.useState(false);
    var showTools = !narrow || expandedState[0];
    var toolsButton = React.useRef(null);
    React.useEffect(function () {
      if (!narrowQuery) return;
      function resize() {
        narrowState[1](narrowQuery.matches);
        expandedState[1](false);
      }
      if (narrowQuery.addEventListener) {
        narrowQuery.addEventListener('change', resize);
        return function () { narrowQuery.removeEventListener('change', resize); };
      }
      if (narrowQuery.addListener) {
        narrowQuery.addListener(resize);
        return function () { narrowQuery.removeListener(resize); };
      }
    }, [narrowQuery]);
    function finishToolSelection() {
      if (!narrow || !toolsButton.current) return;
      expandedState[1](false);
      toolsButton.current.focus();
    }
    function modeLabel(m) {
      return m === 'rehearse' ? tr('teaching_workspace.rehearse', 'Rehearse')
        : m === 'present' ? tr('teaching_workspace.present', 'Present') : tr('teaching_workspace.teach_live', 'Teach Live');
    }
    // Present hides the recording controls. Stop recording and also invalidate
    // microphone requests that are still waiting for a permission decision.
    React.useEffect(function () {
      if (mode !== 'present') return;
      if (!mediaStreamRef.current) recordingScope.current += 1;
      stopCueRecording();
    }, [mode]);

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
    var channelName = React.useState(projectorName)[0];
    // Only the last explicit publish belongs on a reconnecting projector.
    // The teacher's preview changes on every keystroke.
    var publishedPayloadRef = React.useRef(null);
    var publishedLanguage = React.useRef('en');
    var pausedPayloadRef = React.useRef(null);
    var projectorWinRef = React.useRef(null);
    var publication = React.useRef(0);
    var displayed = React.useState(false);
    var popupBlocked = React.useState(false);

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

    // Private work belongs to one step during this open lesson. It never
    // enters the sequence, its exports, the projector, or a poll preset.
    var activeTargetTerm = (activeStep && activeStep.activity && activeStep.activity.targetTerm) || '';
    var currentStepId = activeStep ? activeStep.stepId : '';
    var trayOwner = React.useRef(null);
    var otherTrays = React.useRef(new Map());
    // Draft translations stay with their step, separate from the response
    // trays. Clearing student responses must not erase a teacher's wording.
    var otherDirections = React.useRef(new Map());
    function rememberDirection(drafts, stepId) {
      if (!stepId) return;
      if (bilingualDraftText) drafts.set(stepId, { lang: bilingualDraftLang, text: bilingualDraftText });
      else drafts.delete(stepId);
    }
    function rememberTray(book, stepId) {
      if (!stepId) return;
      if (!curation.suggestions.length && !curation.workingDraft && !workingExample && !paperInput) {
        book.delete(stepId);
        return;
      }
      book.set(stepId, {
        // Retain edited wording but require a fresh decision to reveal anything.
        suggestions: curation.suggestions.map(function (item) {
          var edited = Object.prototype.hasOwnProperty.call(redactDrafts, item.id) ? redactDrafts[item.id] : item.redactedText;
          return Object.assign({}, item, { redactedText: edited, status: 'private' });
        }),
        workingDraft: curation.workingDraft,
        example: workingExample,
        pending: paperInput,
      });
    }
    React.useLayoutEffect(function () {
      var before = trayOwner.current;
      var switched = before && before.sequence !== seq.id;
      trayOwner.current = { sequence: seq.id, step: currentStepId };
      if (before && !switched && before.step === currentStepId) {
        setCuration(function (prev) {
          return Object.assign({}, prev, { targetTerm: activeTargetTerm, originalDefinition: originalTermDef });
        });
        return;
      }
      var book = otherTrays.current;
      var drafts = otherDirections.current;
      if (!before && props.pollReturnRef) {
        var saved = props.pollReturnRef.current;
        props.pollReturnRef.current = null;
        if (saved && saved.sequence === seq.id && saved.step === currentStepId && saved.step === props.initialStepId) {
          book = otherTrays.current = new Map(saved.trays);
          drafts = otherDirections.current = new Map(saved.directions);
        }
      }
      if (switched) {
        book.clear();
        drafts.clear();
        setActiveStepId(seq.steps[0] ? seq.steps[0].stepId : '');
        setLastSavedGlossary(null);
        setCueAudioUrls({});
        setCueMicNote('');
        setConfirmResetSeq(false);
        setProjectorStatus('waiting');
        setLastPublishedHtml('');
        setTimerRunning(false);
        setTimerSeconds(0);
      } else if (before) {
        rememberTray(book, before.step);
        rememberDirection(drafts, before.step);
      }
      var stepIds = new Set(seq.steps.map(function (step) { return step.stepId; }));
      [book, drafts].forEach(function (entries) {
        entries.forEach(function (_, id) { if (!stepIds.has(id)) entries.delete(id); });
      });
      var direction = drafts.get(currentStepId);
      drafts.delete(currentStepId);
      var restored = book.get(currentStepId);
      book.delete(currentStepId);
      var fresh = Core.createCurationSession({ stepId: currentStepId, targetTerm: activeTargetTerm, originalDefinition: originalTermDef });
      setCuration(restored ? Object.assign({}, fresh, { suggestions: restored.suggestions, workingDraft: restored.workingDraft }) : fresh);
      setPaperInput(restored ? restored.pending : '');
      setWorkingExample(restored ? restored.example : '');
      setRedactDrafts({});
      setBilingualDraftText(direction ? direction.text : '');
      if (direction) setBilingualDraftLang(direction.lang);
      setSupportLang('');
    }, [seq.id, currentStepId, activeTargetTerm, originalTermDef]);

    // Reset transient UI and projector to neutral waiting screen when switching steps.
    // Note: keep lastSavedGlossary across steps so multi-term lessons accumulate into one Class version.
    React.useEffect(function () {
      setSavedBanner('');
      setConfirmRemoveStepId('');
      setConfirmClearCuration(false);
      setCurationFilter('all');
      setStageCountdown(null);
      stopReadAloud();
      if (channelRef.current) clearProjector();
    }, [seq.id, activeStep ? activeStep.stepId : '']);

    // Merge incoming digital suggestions from live polling without duplicating IDs.
    var digitalSuggestions = Array.isArray(props.digitalSuggestions) ? props.digitalSuggestions : [];
    var intakeSource = React.useRef({ sequence: seq.id, step: currentStepId });
    React.useEffect(function () {
      if (!digitalSuggestions.length || intakeSource.current.sequence !== seq.id || intakeSource.current.step !== currentStepId) return;
      setCuration(function (prev) {
        var existing = Object.create(null);
        (prev.suggestions || []).forEach(function (s) { existing[s.id] = s; });
        var next = prev;
        for (var i = 0; i < digitalSuggestions.length; i++) {
          var item = digitalSuggestions[i];
          if (!item || !String(item.text || '').slice(0, 600).trim()) continue;
          var sid = item.id || ('dig-' + i);
          if (existing[sid]) {
            // Keep the teacher's redaction when reopening the same answer.
            // A revised answer from the same poll row needs fresh review.
            var text = String(item.text).slice(0, 600).trim();
            if (existing[sid].source === 'digital' && text && existing[sid].rawText !== text) {
              existing[sid] = Object.assign({}, existing[sid], { rawText: text, redactedText: text, status: 'private' });
              next = Object.assign({}, next, { suggestions: next.suggestions.map(function (s) { return existing[s.id] || s; }) });
            }
            continue;
          }
          next = Core.addDigitalSuggestion(next, item.text, sid);
          existing[sid] = next.suggestions[next.suggestions.length - 1];
        }
        return next;
      });
    }, [digitalSuggestions]);

    // Set up projector channel and guarantee reset to neutral waiting screen on unmount.
    React.useEffect(function () {
      var ch = props.projectorChannel || Core.createProjectorChannel(channelName);
      channelRef.current = ch;
      if (typeof window !== 'undefined') window.addEventListener('pagehide', clearProjector);
      return function () {
        if (typeof window !== 'undefined') window.removeEventListener('pagehide', clearProjector);
        stopReadAloud();
        publishedPayloadRef.current = null;
        pausedPayloadRef.current = null;
        postToProjector(Core.buildWaitingStagePayload('', '', publishedLanguage.current));
        publishedLanguage.current = 'en';
        try { ch.close(); } catch (_) {}
        channelRef.current = null;
      };
    }, [seq.id, props.projectorChannel, channelName]);

    var publicPayload = React.useMemo(function () {
      return Core.buildPublicStagePayload({
        sequence: seq,
        step: activeStep,
        publishedState: curation.stepId === currentStepId ? Core.toPublishedStageState(curation, seq.lessonLanguage) : {},
        learnerSupportLang: supportLang,
        resolvedMedia: includeMediaOnStage ? extractedLinkedMedia : null,
        stageCountdown: stageCountdown,
      });
    }, [seq, activeStep, curation, supportLang, includeMediaOnStage, extractedLinkedMedia, stageCountdown]);

    var publicStageHtml = React.useMemo(function () {
      return Core.renderPublicStageHtml(publicPayload);
    }, [publicPayload]);

    function postToProjector(payload) {
      var target = projectorWinRef.current;
      if (!target || target.closed || typeof target.postMessage !== 'function') return;
      try {
        var origin = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null') ? window.location.origin : '*';
        target.postMessage({ type: 'alloflow:public-stage', payload: payload, publication: publication.current }, origin);
      } catch (_) {}
    }

    React.useEffect(function () {
      var chName = (channelRef.current && channelRef.current.channelName) || channelName;
      function respondIfLive(event) {
        var payload = publishedPayloadRef.current;
        if (!payload || !event.data || event.data.type !== 'alloflow:public-stage-ready' || event.data.channel !== chName) return;
        if (channelRef.current) channelRef.current.publish(payload);
        postToProjector(payload);
      }
      var readyBc = null;
      try {
        if (typeof BroadcastChannel === 'function') {
          readyBc = new BroadcastChannel(chName);
          readyBc.onmessage = respondIfLive;
        }
      } catch (_) { readyBc = null; }
      function onWinMsg(ev) {
        if (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null' && ev.origin !== window.location.origin) return;
        if (!ev.source || ev.source !== projectorWinRef.current || !ev.data || ev.data.channel !== chName) return;
        if (ev.data.type === 'alloflow:public-stage-displayed') {
          if (publishedPayloadRef.current && ev.data.publication === publication.current) displayed[1](true);
        } else if (ev.data.type === 'alloflow:public-stage-gone') {
          displayed[1](false);
        } else respondIfLive(ev);
      }
      if (typeof window !== 'undefined') window.addEventListener('message', onWinMsg);
      return function () {
        if (readyBc) { try { readyBc.close(); } catch (_) {} }
        if (typeof window !== 'undefined') window.removeEventListener('message', onWinMsg);
      };
    }, [seq.id, props.projectorChannel, channelName]);

    React.useEffect(function () {
      if (!displayed[0]) return;
      var timer = setInterval(function () {
        if (!projectorWinRef.current || projectorWinRef.current.closed) displayed[1](false);
      }, 750);
      return function () { clearInterval(timer); };
    }, [displayed[0]]);

    function sendPublishedScreen(payload, html) {
      displayed[1](false);
      publication.current += 1;
      if (channelRef.current) {
        pausedPayloadRef.current = null;
        publishedPayloadRef.current = payload;
        publishedLanguage.current = payload.lessonLanguage;
        channelRef.current.publish(payload);
        setProjectorStatus('live');
        setLastPublishedHtml(html);
      }
      postToProjector(payload);
    }

    function publishToProjector() {
      sendPublishedScreen(publicPayload, publicStageHtml);
    }

    function clearProjector() {
      displayed[1](false);
      publishedPayloadRef.current = null;
      pausedPayloadRef.current = null;
      var waiting = Core.buildWaitingStagePayload('', '', publishedLanguage.current);
      if (channelRef.current) channelRef.current.resetToWaiting(waiting.sequenceTitle, waiting.prompt, waiting.lessonLanguage);
      postToProjector(waiting);
      setProjectorStatus('waiting');
      setLastPublishedHtml('');
    }

    // Withdrawing content must also remove the copy on an already-live
    // projector. Never push other pending edits as a side effect of hiding it.
    function withdrawFromProjector() {
      if (publishedPayloadRef.current || pausedPayloadRef.current) clearProjector();
    }

    function toggleProjectorPause() {
      if (projectorStatus === 'live') {
        // Resume the published snapshot, never the in-progress public preview.
        // A timed activity ends on pause and must be started again deliberately.
        pausedPayloadRef.current = publishedPayloadRef.current
          ? Object.assign({}, publishedPayloadRef.current, { stageCountdown: null }) : null;
        publishedPayloadRef.current = null;
        displayed[1](false);
        var pausedPayload = Core.buildWaitingStagePayload('', Core.lessonWords(publishedLanguage.current).pause, publishedLanguage.current);
        if (channelRef.current) {
          channelRef.current.publish(pausedPayload);
        }
        postToProjector(pausedPayload);
        setProjectorStatus('paused');
        setStageCountdown(null);
      } else if (projectorStatus === 'paused') {
        var saved = pausedPayloadRef.current;
        if (saved) sendPublishedScreen(saved, Core.renderPublicStageHtml(saved));
        else clearProjector();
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
      var chName = (channelRef.current && channelRef.current.channelName) || channelName;
      var url = './public-stage.html?channel=' + encodeURIComponent(chName) + '&v=7075be2b';
      var win;
      try { win = window.open(url, projectorWindowName, 'noopener=no,width=1280,height=800'); } catch (_) {}
      popupBlocked[1](!win);
      if (win) {
        displayed[1](false);
        projectorWinRef.current = win;
      }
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
          setSavedBanner(tr('teaching_workspace.import_no_steps', 'Could not import sequence: file must contain a valid Teaching Sequence with at least 1 step.'));
          return;
        }
        // Import into a fresh copy. A backup can have the same sequence and
        // step IDs as the open period, including when it came from this device.
        requestLeave(function () {
          var clean = commitSequence(Object.assign({}, parsed, { id: '' }));
          if (clean.steps[0]) setActiveStepId(clean.steps[0].stepId);
          setSavedBanner(tr('teaching_workspace.imported', 'Imported sequence "{title}" ({count} steps).', { title: clean.title, count: clean.steps.length }));
        });
      } catch (_) {
        setSavedBanner(tr('teaching_workspace.import_json', 'Could not import sequence: invalid JSON file.'));
      }
    }

    var bilingualOptions = ((activeStep && activeStep.supports && activeStep.supports.bilingualDirections) || [])
      .filter(function (direction) { return direction.reviewed; });
    var showPrivateTeacher = mode === 'rehearse' || mode === 'live';
    var savedSequences = device ? device.lessons : (Array.isArray(props.savedSequences) ? props.savedSequences : []);
    var otherSequences = savedSequences.filter(function (item) { return item && item.id && item.id !== seq.id; });
    var canSave = !!device || (Array.isArray(props.savedSequences) && typeof props.onUpdateSequence === 'function');
    function matchesRevision(item) {
      return item && item.id === seq.id && item.revision === seq.revision && item.updatedAt === seq.updatedAt;
    }
    var saving = device && device.status === 'saving';
    var conflict = device && device.status === 'conflict';
    var isSaved = canSave && !saving && !conflict && savedSequences.some(matchesRevision);
    // The host reads savedSequences back from device storage. An update alone
    // is not a receipt, since the browser may block writes or be out of space.
    var saveFailed = device ? device.status === 'error' : canSave && !isSaved && matchesRevision(lastSaveAttempt.current);
    function selectLesson(id) {
      var lesson = device && device.load(id);
      if (device && !lesson) {
        setSavedBanner(tr('teaching_workspace.unavailable', 'This saved lesson is unavailable. Your current work is still open.'));
        return;
      }
      if (lesson) setLocalSeq(lesson);
      if (typeof props.onSelectSequence === 'function') props.onSelectSequence(id, lesson);
      finishToolSelection();
    }
    function savedLabel(item) {
      var stamp = item.updatedAt && new Date(item.updatedAt).toLocaleString();
      var duplicate = savedSequences.some(function (other) { return other.id !== item.id && other.title === item.title; });
      return (item.title || item.id) + (stamp ? ' · ' + stamp : '') + (duplicate ? ' · ' + item.id.slice(-6) : '');
    }
    var isDialog = typeof props.onClose === 'function';
    var leaving = React.useState(null);
    var leavePrompt = leaving[0];
    var stayRef = React.useRef(null);
    var returnTo = React.useRef(null);
    var privateWork = !!(curation.suggestions.length || curation.workingDraft || paperInput || workingExample ||
      otherTrays.current.size || otherDirections.current.size || bilingualDraftText || isRecordingCue);
    var atRisk = privateWork || saveFailed || conflict || saving;
    function requestLeave(action, options) {
      if (!isDialog || (!privateWork && (options && options.copy || !saveFailed && !conflict && !saving))) {
        action();
        return;
      }
      returnTo.current = document.activeElement;
      leaving[1]({ action: action, copy: !!(options && options.copy) });
    }
    function stay() {
      leaving[1](null);
    }
    function handleClose() {
      if (leavePrompt) { stay(); return; }
      requestLeave(function () {
        clearProjector();
        if (typeof props.onClose === 'function') props.onClose();
      });
    }
    React.useLayoutEffect(function () {
      if (leavePrompt && stayRef.current) stayRef.current.focus();
      else if (returnTo.current) {
        if (returnTo.current.isConnected) returnTo.current.focus();
        returnTo.current = null;
      }
    }, [leavePrompt]);
    React.useLayoutEffect(function () {
      if (props.closeRequestRef) props.closeRequestRef.current = handleClose;
      return function () { if (props.closeRequestRef) props.closeRequestRef.current = null; };
    });
    React.useEffect(function () {
      if (!isDialog || !atRisk) return;
      function warn(e) { e.preventDefault(); e.returnValue = ''; }
      root.addEventListener('beforeunload', warn);
      return function () { root.removeEventListener('beforeunload', warn); };
    }, [isDialog, atRisk]);
    var workspaceRef = React.useRef(null);
    function focusPart(selector, block) {
      var part = workspaceRef.current && workspaceRef.current.querySelector(selector);
      if (!part) return;
      part.focus({ preventScroll: true });
      if (part.scrollIntoView) part.scrollIntoView({ block: block, inline: 'nearest' });
    }
    var quickStep = React.useRef(false);
    React.useLayoutEffect(function () {
      if (!quickStep.current) return;
      quickStep.current = false;
      focusPart('[data-tw-current] h3', 'start');
    }, [activeStep && activeStep.stepId]);
    var useWorkspaceFocus = React.useRef(root && root.__alloHooks && root.__alloHooks.useFocusTrap).current;
    if (typeof useWorkspaceFocus === 'function') useWorkspaceFocus(workspaceRef, isDialog, handleClose);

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
    var closeButton = isDialog ? h('button', {
      type: 'button',
      'data-tw-close': 'true',
      'aria-label': props.returnToDirections ? tr('teaching_workspace.return', 'Return to directions') : tr('teaching_workspace.close', 'Close Teaching Workspace'),
      onClick: handleClose,
      style: Object.assign({}, btnBase, { minWidth: 44, padding: 0, background: '#f1f5f9', marginInlineStart: 'auto' }),
    }, '✕') : null;
    var printPacket = showPrivateTeacher && typeof Core.renderFullSequenceWorksheetHtml === 'function' ? h('button', {
      type: 'button',
      'data-tw-print-full-packet': 'true',
      onClick: handlePrintFullPacket,
      'aria-label': tr('teaching_workspace.print_all_aria', 'Print all steps for students'),
      style: Object.assign({}, btnBase, { color: '#1e3a8a', background: '#eff6ff', borderColor: '#93c5fd', paddingInline: '0.65rem' }),
    }, narrow ? tr('teaching_workspace.print_all_short', 'Print all') : tr('teaching_workspace.print_all', 'Print all steps')) : null;

    return h('div', {
      ref: workspaceRef,
      'data-teaching-workspace': 'true',
      'data-teaching-workspace-mode': mode,
      role: isDialog ? 'dialog' : 'region',
      'aria-modal': isDialog || undefined,
      'aria-label': seq.title + ' — ' + tr('teaching_workspace.workspace', 'Teaching Workspace'),
      onKeyDown: function (e) {
        if (e.defaultPrevented || e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229) return;
        if (e.key === 'Escape' && isDialog && typeof useWorkspaceFocus !== 'function') {
          e.stopPropagation();
          handleClose();
          return;
        }
        if (leavePrompt) return;
        var tag = e.target && e.target.tagName ? String(e.target.tagName).toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
        if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') && nextStepId) {
          e.preventDefault();
          setActiveStepId(nextStepId);
        } else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft') && prevStepId) {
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
      leavePrompt ? h('div', {
        role: 'alertdialog', 'aria-modal': true, 'aria-labelledby': 'tw-leave-title', 'aria-describedby': 'tw-leave-note',
        style: { padding: '1.25rem', maxWidth: '32rem', margin: '0 auto' },
      },
        h('h3', { id: 'tw-leave-title', style: { fontWeight: 800 } }, tr('teaching_workspace.leave', 'Leave this lesson?')),
        h('p', { id: 'tw-leave-note', style: { margin: '0.75rem 0', lineHeight: 1.5 } },
          privateWork ? tr('teaching_workspace.temporary', 'Temporary responses and drafts in this lesson will be cleared.') + ' ' : '',
          !leavePrompt.copy && (conflict || saveFailed || saving) ? tr('teaching_workspace.unsaved', 'Your latest lesson edits may be lost. Stay to save or export a copy.')
            : !privateWork && isSaved ? tr('teaching_workspace.finished', 'Your lesson has finished saving on this device.') : ''),
        h('div', { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
          h('button', { type: 'button', ref: stayRef, 'data-tw-stay': 'true', style: btnBase, onClick: stay }, tr('teaching_workspace.stay', 'Stay')),
          h('button', { type: 'button', 'data-tw-discard': 'true',
            style: Object.assign({}, btnBase, { color: '#991b1b', background: '#fff1f2' }),
            onClick: function () { leaving[1](null); leavePrompt.action(); },
          }, leavePrompt.copy ? tr('teaching_workspace.copy_clear', 'Clear temporary work and copy') : atRisk ? tr('teaching_workspace.discard', 'Discard and continue') : tr('teaching_workspace.continue', 'Continue'))
        )
      ) : null,
      h('div', { hidden: !!leavePrompt },
      // ── Top Bar: Title + 3-Mode Switcher + Projector + Close ──
      h('header', {
        style: {
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: narrow ? '0.65rem' : '0.85rem 1.1rem',
          background: '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
        },
      },
        h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, minWidth: 0, width: '100%' } },
          props.returnToDirections ? h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8, width: '100%', alignItems: 'center' } },
            h('button', { type: 'button', 'data-tw-return-directions': 'true', onClick: handleClose,
              style: Object.assign({}, btnBase, { color: '#3730a3' }) }, tr('teaching_workspace.back_to_directions', 'Back to directions')),
            h('span', { style: { fontSize: '0.85rem' } }, tr('teaching_workspace.separate_draft', 'Rehearsal edits stay separate from your directions draft.'))
          ) : null,
          textField('input', null, {
            type: 'text',
            'data-tw-sequence-title-input': 'true',
            'aria-label': tr('teaching_workspace.title', 'Teaching sequence title'),
            maxLength: 140,
            value: seq.title || '',
            onChange: function (e) {
              var v = e.target.value;
              commitSequence(Object.assign({}, seq, { title: v }));
            },
            style: { minHeight: 44, minWidth: 0, width: narrow ? (isDialog ? 'calc(100% - 52px)' : '100%') : 'min(100%, 20rem)', padding: '0.25rem 0.6rem', borderRadius: 10, border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '0.95rem', fontWeight: 900, color: '#0f172a' },
          }),
          narrow ? closeButton : null,
          canSave ? h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', maxWidth: '100%', gap: saveFailed ? 6 : 0 } },
            h('button', {
              type: 'button',
              'data-tw-save-sequence': 'true',
              'aria-disabled': !!(isSaved || saving || conflict),
              onClick: function () { if (!isSaved && !saving && !conflict) commitSequence(seq); },
              style: Object.assign({}, btnBase, isSaved
                ? { background: '#ecfdf5', color: '#065f46', borderColor: '#99d8c4', cursor: 'default' }
                : { background: '#1e3a8a', color: '#fff', borderColor: '#1e3a8a' }),
            }, conflict ? tr('teaching_workspace.conflict', 'Save conflict')
              : saving ? tr('teaching_workspace.saving', 'Saving…')
              : isSaved ? tr('teaching_workspace.saved', 'Saved on device')
              : saveFailed ? tr('teaching_workspace.retry_save', 'Retry save')
              : tr('teaching_workspace.save', 'Save on device')),
            h('span', { role: 'status', style: { fontSize: '0.8rem', fontWeight: 650 } },
              saveFailed || (device && !device.available) ? tr('teaching_workspace.save_error', 'Could not save on this device. Export a copy before closing.') : '')
          ) : null,
          conflict ? h('div', {
            'data-tw-conflict': 'true', style: { width: '100%', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
          },
            h('span', { role: 'alert', style: { flex: '1 1 15rem', fontWeight: 650 } },
              device.current ? tr('teaching_workspace.conflict_changed', 'This lesson changed in another tab. Your version is still here.') : tr('teaching_workspace.conflict_removed', 'This lesson is no longer on this device. Keep your edits as a copy.')),
            h('button', { type: 'button', 'data-tw-keep-both': 'true', style: btnBase,
              onClick: function () { requestLeave(handleDuplicateSequence, { copy: true }); } }, tr('teaching_workspace.save_copy', 'Save as a copy')),
            device.current ? h('button', { type: 'button', 'data-tw-reload': 'true', style: btnBase,
              onClick: function () { requestLeave(function () { selectLesson(seq.id); }); } }, tr('teaching_workspace.reload', 'Reload saved lesson')) : null
          ) : null,
          narrow ? h('button', {
            ref: toolsButton,
            type: 'button',
            'data-tw-tools': 'true',
            'data-autofocus': 'true',
            'aria-expanded': showTools,
            'aria-label': otherSequences.length ? tr('teaching_workspace.tools_saved_label', 'Tools, resume saved lessons and change modes') : tr('teaching_workspace.tools_label', 'Tools, modes and lesson steps'),
            onClick: function () { expandedState[1](function (open) { return !open; }); },
            style: Object.assign({}, btnBase, { paddingInline: '0.55rem', flex: '1 1 auto' }),
          }, (otherSequences.length ? tr('teaching_workspace.tools_saved', 'Tools & resume') : tr('teaching_workspace.tools', 'Tools')) + (showTools ? ' ▴' : ' ▾')) : null,
          narrow ? h('div', { style: { display: 'flex', alignItems: 'stretch', width: '100%', gap: 8 } },
            modeSteps.length ? h('select', {
              'aria-label': tr('teaching_workspace.go_step', 'Go to lesson step'),
              'data-tw-step-select': 'true',
              value: activeStep ? activeStep.stepId : '',
              onChange: function (e) { setActiveStepId(e.target.value); },
              style: Object.assign({}, btnBase, { minWidth: 0, flex: '1 1 0%', paddingInline: '0.4rem', color: '#3730a3' }),
            }, modeSteps.map(function (step) {
              return h('option', { key: step.stepId, value: step.stepId }, step.number + '. ' + step.title);
            })) : null,
            printPacket
          ) : printPacket,
          showTools ? h('div', {
            role: 'group',
            'aria-label': tr('teaching_workspace.delivery', 'Delivery mode'),
            style: { display: 'inline-flex', flexWrap: 'wrap', gap: 4, background: '#e2e8f0', padding: 3, borderRadius: 12 },
          },
            ['rehearse', 'present', 'live'].map(function (m) {
              var active = mode === m;
              return h('button', {
                key: m,
                type: 'button',
                'aria-pressed': active,
                'data-autofocus': active && !narrow ? 'true' : undefined,
                'data-tw-mode': m,
                onClick: function () { setMode(m); finishToolSelection(); },
                style: {
                  minHeight: 44,
                  padding: narrow ? '0.35rem 0.5rem' : '0.35rem 0.85rem',
                  borderRadius: 9,
                  border: 'none',
                  fontWeight: 800,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  background: active ? '#1e3a8a' : 'transparent',
                  color: active ? '#ffffff' : '#334155',
                },
              }, modeLabel(m));
            })
          ) : null,
          narrow ? null : closeButton
        ),
        showTools ? h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, minWidth: 0, maxWidth: '100%' } },
          otherSequences.length && typeof props.onSelectSequence === 'function' ? h('select', {
            'data-tw-sequence-select': 'true',
            'aria-label': tr('teaching_workspace.switch', 'Switch saved teaching sequence'),
            value: seq.id,
            onChange: function (e) {
              var id = e.target.value;
              if (id !== seq.id) requestLeave(function () { selectLesson(id); });
            },
            style: { minHeight: 44, maxWidth: 'min(20rem, 100%)', borderRadius: 10, border: '1px solid #cbd5e1', padding: '0.3rem 0.6rem', background: '#ffffff', fontSize: '0.8rem', fontWeight: 700 },
          },
            h('option', { value: seq.id }, device ? tr('teaching_workspace.resume', 'Resume a saved lesson…') : tr('teaching_workspace.switch_sequence', 'Switch sequence…')),
            otherSequences.map(function (item) {
              return h('option', { key: item.id, value: item.id }, device ? savedLabel(item) : item.title || item.id);
            })
          ) : null,
          h('button', {
            type: 'button',
            'data-tw-duplicate-sequence': 'true',
            onClick: function () { requestLeave(handleDuplicateSequence, { copy: true }); },
            style: Object.assign({}, btnBase, { fontSize: '0.76rem', background: '#f8fafc', color: '#334155' }),
          }, '⧉ ' + tr('teaching_workspace.copy_period', 'Copy for period')),
          typeof props.onNewSequence === 'function' ? h('button', {
            type: 'button', 'data-tw-new-sequence': 'true',
            onClick: function () { requestLeave(props.onNewSequence); },
            style: btnBase,
          }, '+ ' + tr('teaching_workspace.new_lesson', 'New from lesson')) : null,
          typeof props.onResetSequence === 'function' ? h('button', {
            type: 'button',
            'data-tw-reset-sequence': 'true',
            onClick: function () {
              if (!confirmResetSeq) { setConfirmResetSeq(true); return; }
              setConfirmResetSeq(false);
              requestLeave(props.onResetSequence);
            },
            onBlur: function () { if (confirmResetSeq) setConfirmResetSeq(false); },
            style: Object.assign({}, btnBase, {
              fontSize: '0.76rem',
              background: confirmResetSeq ? '#fef3c7' : '#ffffff',
              borderColor: confirmResetSeq ? '#d97706' : '#cbd5e1',
              color: confirmResetSeq ? '#92400e' : '#475569',
            }),
          }, confirmResetSeq ? tr('teaching_workspace.reset_confirm', 'Confirm reset from lesson') : '↺ ' + tr('teaching_workspace.reset', 'Reset default')) : null,
          routineTemplates.length > 0 ? h('select', {
            'data-tw-routine-template-select': 'true',
            'aria-label': tr('teaching_workspace.routine_label', 'Start from a model-free classroom routine template'),
            value: '',
            onChange: function (e) {
              var id = e.target.value;
              if (id) requestLeave(function () { handleApplyRoutineTemplate(id); });
            },
            style: { minHeight: 44, maxWidth: 210, borderRadius: 10, border: '1px solid #a5b4fc', padding: '0.35rem 0.6rem', background: '#eef2ff', color: '#312e81', fontWeight: 700, fontSize: '0.8rem' },
          },
            h('option', { value: '' }, '✨ ' + tr('teaching_workspace.routine', 'Routine template…')),
            routineTemplates.map(function (tpl) {
              return h('option', { key: tpl.id, value: tpl.id }, tpl.name);
            })
          ) : null,
          h('input', {
            ref: importFileRef,
            type: 'file',
            accept: '.json,application/json',
            'data-tw-import-sequence-input': 'true',
            'aria-label': tr('teaching_workspace.import_file', 'Import teaching sequence JSON file'),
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
          }, '⬇ ' + tr('teaching_workspace.export', 'Export (.json)')),
          h('button', {
            type: 'button',
            'data-tw-import-sequence': 'true',
            onClick: function () { if (importFileRef.current) importFileRef.current.click(); },
            style: btnBase,
          }, '⬆ ' + tr('teaching_workspace.import', 'Import (.json)')),
          h('button', {
            type: 'button',
            'data-tw-open-projector': 'true',
            onClick: openProjectorWindow,
            style: Object.assign({}, btnBase, { background: '#eff6ff', borderColor: '#93c5fd', color: '#1e3a8a' }),
          }, '📺 ' + tr('teaching_workspace.open_projector', 'Open Projector Window')),
          popupBlocked[0] ? h('span', { role: 'alert', style: { fontSize: '0.88rem', color: '#92400e' } },
            tr('teaching_workspace.popup_blocked', 'The projector window did not open. Allow pop-ups for AlloFlow and try again, or use Preview public screen.')) : null,
          h('button', {
            type: 'button',
            'data-tw-projector-pause': 'true',
            'aria-pressed': projectorStatus === 'paused',
            title: projectorStatus === 'live' ? tr('teaching_workspace.pause_hint', 'Blank projector to neutral screen (shortcut: B)')
              : (projectorStatus === 'paused' ? tr('teaching_workspace.resume_hint', 'Resume the last published screen (shortcut: B)') : tr('teaching_workspace.publish_hint', 'Publish current step to projector (shortcut: B)')),
            onClick: toggleProjectorPause,
            style: Object.assign({}, btnBase, projectorStatus === 'paused'
              ? { background: '#fef3c7', borderColor: '#f59e0b', color: '#78350f' }
              : { background: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }),
          }, projectorStatus === 'live' ? '⏸ ' + tr('teaching_workspace.pause_screen', 'Pause screen (B)') : (projectorStatus === 'paused' ? '▶ ' + tr('teaching_workspace.resume_screen', 'Resume screen (B)') : '▶ ' + tr('teaching_workspace.project', 'Project now (B)')))
        ) : null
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
        h('span', null, (audit.changedCount ? tr('teaching_workspace.changed_count', '{count} referenced resource(s) changed.', { count: audit.changedCount }) + ' ' : '') + (audit.missingCount ? tr('teaching_workspace.missing_count', '{count} referenced resource(s) missing.', { count: audit.missingCount }) : '')),
        audit.changedCount > 0 ? h('button', {
          type: 'button',
          'data-tw-accept-drift': 'true',
          onClick: handleAcceptDrift,
          style: Object.assign({}, btnBase, { padding: '0.3rem 0.75rem', background: '#ffffff', borderColor: '#f59e0b', color: '#78350f', fontSize: '0.78rem' }),
        }, '✓ ' + tr('teaching_workspace.reviewed', 'Mark reviewed')) : null
      ) : null,

      // ── Main Responsive Workspace (LESSON | NOW | PRIVATE TEACHER; 320px reflow-safe) ──
      h('div', {
        'data-tw-main-grid': 'true',
        style: {
          display: 'grid',
          gridTemplateColumns: narrow ? 'minmax(0, 1fr)' : showPrivateTeacher ? 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))' : 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
          gap: 14,
          padding: narrow ? '0.65rem' : '1rem 1.1rem',
          alignItems: 'start',
        },
      },
        // Left: LESSON sequence steps
        showTools ? h('nav', { 'aria-label': tr('teaching_workspace.steps', 'Lesson sequence steps'), style: { display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 } },
          h('div', { style: { fontSize: '0.72rem', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#64748b' } }, tr('teaching_workspace.lesson', 'Lesson')),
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
            if (showPrivateTeacher && (otherTrays.current.has(st.stepId) || otherDirections.current.has(st.stepId))) badges.push(tr('teaching_workspace.private_work', 'Private work'));
            if (supCount > 0) badges.push('🌐 ' + supCount);
            if (hasDrift) badges.push('⚠️');
            return h('button', {
              key: st.stepId,
              type: 'button',
              'data-tw-step-btn': st.stepId,
              'aria-current': isCurrent ? 'step' : undefined,
              onClick: function () { setActiveStepId(st.stepId); finishToolSelection(); },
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
                style: { fontSize: '0.75rem', fontWeight: 700, color: '#475569' },
              }, badges.join(' · ')) : null
            );
          }),
          seq.steps.length > 1 ? h('div', { style: { display: 'flex', gap: 6, marginTop: 4 } },
            h('button', {
              type: 'button',
              'data-tw-move-up': 'true',
              disabled: activeIndex <= 0,
              'aria-label': tr('teaching_workspace.move_earlier', 'Move current step earlier in sequence'),
              onClick: function () { moveActiveStep(-1); },
              style: Object.assign({}, btnBase, { flex: 1, padding: '0.35rem 0.4rem', fontSize: '0.75rem', opacity: activeIndex <= 0 ? 0.45 : 1 }),
            }, '↑ ' + tr('teaching_workspace.up', 'Up')),
            h('button', {
              type: 'button',
              'data-tw-move-down': 'true',
              disabled: activeIndex >= seq.steps.length - 1,
              'aria-label': tr('teaching_workspace.move_later', 'Move current step later in sequence'),
              onClick: function () { moveActiveStep(1); },
              style: Object.assign({}, btnBase, { flex: 1, padding: '0.35rem 0.4rem', fontSize: '0.75rem', opacity: activeIndex >= seq.steps.length - 1 ? 0.45 : 1 }),
            }, '↓ ' + tr('teaching_workspace.down', 'Down'))
          ) : null,
          h('button', {
            type: 'button',
            'data-tw-add-step': 'true',
            onClick: handleAddCustomStep,
            style: Object.assign({}, btnBase, { marginTop: 4, borderStyle: 'dashed', borderColor: '#94a3b8', color: '#334155', fontSize: '0.78rem' }),
          }, '+ ' + tr('teaching_workspace.add_step', 'Add step')),
          activeStep ? h('button', {
            type: 'button',
            'data-tw-duplicate-step': 'true',
            onClick: handleDuplicateActiveStep,
            style: Object.assign({}, btnBase, { borderColor: '#cbd5e1', color: '#334155', fontSize: '0.78rem' }),
          }, '⧉ ' + tr('teaching_workspace.duplicate_step', 'Duplicate step')) : null
        ) : null,

        // Center: NOW + Preview public screen
        h('section', { 'aria-label': tr('teaching_workspace.current', 'Current teaching step'), style: { minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 } },
          h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 } },
            h('span', { style: { fontSize: '0.72rem', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#4f46e5' } },
              (narrow ? modeLabel(mode) : tr('teaching_workspace.now', 'Now')) + ' · ' + tr('teaching_workspace.step_count', 'Step {index} of {total}', { index: activeIndex + 1, total: seq.steps.length })),
            h('span', {
              role: 'status',
              'data-tw-projector-status': projectorStatus === 'live' && !displayed[0] ? 'ready' : projectorStatus,
              'data-tw-projector-stale': (projectorStatus === 'live' && lastPublishedHtml && lastPublishedHtml !== publicStageHtml) ? 'true' : undefined,
              style: {
                fontSize: '0.72rem',
                fontWeight: 800,
                padding: '0.2rem 0.55rem',
                borderRadius: 999,
                background: projectorStatus === 'paused'
                  ? '#fef3c7'
                  : (projectorStatus === 'live' && displayed[0]
                    ? ((lastPublishedHtml && lastPublishedHtml !== publicStageHtml) ? '#eef2ff' : '#dcfce7')
                    : '#f1f5f9'),
                color: projectorStatus === 'paused'
                  ? '#92400e'
                  : (projectorStatus === 'live' && displayed[0]
                    ? ((lastPublishedHtml && lastPublishedHtml !== publicStageHtml) ? '#3730a3' : '#166534')
                    : '#475569'),
              },
            }, projectorStatus === 'paused'
              ? tr('teaching_workspace.projector_paused', 'Projector: Paused (Eyes up)')
              : (projectorStatus === 'live'
                ? ((lastPublishedHtml && lastPublishedHtml !== publicStageHtml) ? tr('teaching_workspace.projector_stale', 'Projector: Update ready') :
                    displayed[0] ? tr('teaching_workspace.projector_connected', 'Projector: Connected') : tr('teaching_workspace.projector_ready', 'Projector: Ready · No screen confirmed'))
                : tr('teaching_workspace.projector_waiting', 'Projector: Waiting screen')))
          ),
          activeStep ? h('div', {
            'data-tw-current': 'true',
            style: { padding: '1rem', borderRadius: 12, border: '1px solid #cbd5e1', background: '#f8fafc' },
          },
            h('h3', { dir: 'auto', tabIndex: -1, style: { margin: '0 0 0.5rem', scrollMarginTop: 12, fontSize: '1.15rem', fontWeight: 900 } }, activeStep.title),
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
                ? '⚠️ ' + tr('teaching_workspace.changed', 'Changed')
                : (stepAudit && stepAudit.status === 'missing' ? '⚠️ ' + tr('teaching_workspace.missing', 'Missing') : '');
              return h('div', {
                'data-tw-linked-resource': 'true',
                style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, margin: '0 0 0.65rem', padding: '0.45rem 0.65rem', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0', fontSize: '0.8rem' },
              },
                h('span', { style: { fontWeight: 700, color: '#334155' } },
                  '📎 ',
                  linkedRes ? (linkedRes.title || linkedRes.type || tr('teaching_workspace.linked', 'Linked resource')) : tr('teaching_workspace.resource_missing', 'Referenced resource missing'),
                  statusBadge ? h('span', { style: { marginLeft: 8, padding: '0.1rem 0.45rem', borderRadius: 999, background: '#fef3c7', color: '#92400e', fontWeight: 800, fontSize: '0.72rem' } }, statusBadge) : null
                ),
                linkedRes && typeof props.onOpenResource === 'function' ? h('button', {
                  type: 'button',
                  'data-tw-open-linked-resource': 'true',
                  onClick: function () { requestLeave(function () { props.onOpenResource(linkedRes); }); },
                  style: Object.assign({}, btnBase, { padding: '0.3rem 0.7rem', fontSize: '0.78rem' }),
                }, '↗ ' + tr('teaching_workspace.open_material', 'Open material')) : null
              );
            })(),
            activeStep.publicPrompt ? h('p', { dir: 'auto', lang: seq.lessonLanguage, style: { margin: '0 0 0.75rem', fontSize: '0.95rem', lineHeight: 1.5, whiteSpace: 'pre-wrap' } }, activeStep.publicPrompt) : null,
            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } },
              narrow && showPrivateTeacher ? h('button', {
                type: 'button', 'data-tw-jump-paper': 'true',
                onClick: function () { focusPart('[data-tw-paper-input]', 'center'); },
                style: Object.assign({}, btnBase, { color: '#115e59', background: '#f0fdfa', borderColor: '#5eead4' }),
              }, tr('teaching_workspace.paper_responses', 'Paper responses')) : null,
              narrow && nextStepId ? h('button', {
                type: 'button', 'data-tw-quick-next': 'true',
                onClick: function () { quickStep.current = true; setActiveStepId(nextStepId); },
                style: btnBase,
              }, tr('teaching_workspace.next_step', 'Next step')) : null,
              showPrivateTeacher ? h('button', {
                type: 'button',
                'data-tw-edit-prompt': 'true',
                onClick: function () {
                  var editor = workspaceRef.current.querySelector('[data-tw-edit-step]');
                  if (!editor) return;
                  editor.open = true;
                  editor.querySelector('[data-tw-prompt-input]').focus();
                },
                style: Object.assign({}, btnBase, { borderColor: '#818cf8', color: '#3730a3' }),
              }, tr('teaching_workspace.edit_prompt', 'Edit prompt')) : null,
              h('button', {
                type: 'button',
                'data-tw-publish-stage': 'true',
                onClick: publishToProjector,
                style: Object.assign({}, btnBase, { background: '#1e3a8a', borderColor: '#1e3a8a', color: '#ffffff' }),
              }, (projectorStatus === 'live' && lastPublishedHtml && lastPublishedHtml !== publicStageHtml) ? tr('teaching_workspace.update_projector', 'Push update to projector') : tr('teaching_workspace.publish', 'Publish to projector')),
              h('button', {
                type: 'button',
                'data-tw-clear-stage': 'true',
                onClick: clearProjector,
                style: btnBase,
              }, tr('teaching_workspace.neutral', 'Neutral waiting screen')),
              h('button', {
                type: 'button',
                'data-tw-toggle-preview': 'true',
                'aria-expanded': showPublicPreview,
                onClick: function () { setShowPublicPreview(function (v) { return !v; }); },
                style: Object.assign({}, btnBase, { background: showPublicPreview ? '#eef2ff' : '#ffffff', borderColor: '#818cf8', color: '#3730a3' }),
              }, showPublicPreview ? tr('teaching_workspace.hide_preview', 'Hide public preview') : tr('teaching_workspace.preview', 'Preview public screen')),
              extractedLinkedMedia ? h('button', {
                type: 'button',
                'data-tw-include-media-toggle': 'true',
                'aria-pressed': includeMediaOnStage,
                onClick: function () { setIncludeMediaOnStage(function (v) { return !v; }); },
                style: Object.assign({}, btnBase, includeMediaOnStage
                  ? { background: '#f0fdf4', borderColor: '#22c55e', color: '#166534' }
                  : { background: '#ffffff', borderColor: '#cbd5e1', color: '#475569' }),
              }, includeMediaOnStage ? '🖼️ ' + tr('teaching_workspace.image_on', 'Image on projector') : '🖼️ ' + tr('teaching_workspace.show_image', 'Show linked image')) : null
            ),
            h('div', {
              'data-tw-stage-countdown-controls': 'true',
              style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 8 },
            },
              h('span', { style: { fontSize: '0.74rem', fontWeight: 800, color: '#475569' } }, tr('teaching_workspace.stage_timer', 'Projector timer (optional):')),
              [60, 120, 180].map(function (secs) {
                var activeCd = stageCountdown && stageCountdown.totalSeconds === secs;
                return h('button', {
                  key: secs,
                  type: 'button',
                  'data-tw-stage-countdown-btn': String(secs),
                  'aria-pressed': !!activeCd,
                  onClick: function () {
                    setStageCountdown({ endsAt: Date.now() + secs * 1000, totalSeconds: secs });
                  },
                  style: Object.assign({}, btnBase, { padding: '0.25rem 0.65rem', fontSize: '0.76rem' }, activeCd
                    ? { background: '#eef2ff', border: '1px solid #6366f1', color: '#312e81' }
                    : {}),
                }, '⏳ ' + tr('teaching_workspace.timer_minutes', '{minutes}m', { minutes: secs / 60 }));
              }),
              stageCountdown ? h('button', {
                type: 'button',
                'data-tw-stage-countdown-clear': 'true',
                onClick: function () { setStageCountdown(null); },
                style: Object.assign({}, btnBase, { padding: '0.25rem 0.65rem', fontSize: '0.76rem', color: '#991b1b', borderColor: '#fca5a5', background: '#fef2f2' }),
              }, '✕ ' + tr('teaching_workspace.clear_timer', 'Clear timer')) : null
            )
          ) : null,

          showPublicPreview ? h('div', {
            'data-tw-public-preview': 'true',
            'aria-label': tr('teaching_workspace.exact_preview', 'Exact public classroom preview'),
            style: { border: '2px dashed #6366f1', borderRadius: 12, padding: '0.75rem', background: '#f8fafc' },
            dangerouslySetInnerHTML: { __html: publicStageHtml },
          }) : null
        ),

        // Right: PRIVATE TEACHER (Cue, Next, Supports) — hidden in Present mode
        showPrivateTeacher ? h('aside', {
          'data-tw-private-teacher': 'true',
          'aria-label': tr('teaching_workspace.private_panel', 'Private teacher cues and supports'),
          style: { display: 'flex', flexDirection: 'column', gap: 10, padding: '0.85rem', borderRadius: 12, background: '#fffbeb', border: '1px solid #fde68a' },
        },
          h('div', { style: { fontSize: '0.72rem', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#92400e' } }, tr('teaching_workspace.private_heading', 'Private Teacher Cue')),
          activeStep && activeStep.privateCue && (activeStep.privateCue.say || activeStep.privateCue.lookFor || activeStep.privateCue.nextMove || activeStep.privateCue.transcript)
            ? h('div', { style: { fontSize: '0.84rem', lineHeight: 1.45, color: '#78350f', display: 'flex', flexDirection: 'column', gap: 6 } },
                activeStep.privateCue.say ? h('p', { style: { margin: 0 } }, h('strong', null, tr('teaching_workspace.say', 'Say:') + ' '), h('bdi', { style: { whiteSpace: 'pre-line' } }, activeStep.privateCue.say)) : null,
                activeStep.privateCue.lookFor ? h('p', { style: { margin: 0 } }, h('strong', null, tr('teaching_workspace.look', 'Look for:') + ' '), h('bdi', { style: { whiteSpace: 'pre-line' } }, activeStep.privateCue.lookFor)) : null,
                activeStep.privateCue.nextMove ? h('p', { style: { margin: 0 } }, h('strong', null, tr('teaching_workspace.next_move', 'Next move:') + ' '), h('bdi', { style: { whiteSpace: 'pre-line' } }, activeStep.privateCue.nextMove)) : null,
                activeStep.privateCue.transcript ? h('p', { style: { margin: 0 } }, h('strong', null, tr('teaching_workspace.transcript', 'Voice transcript:') + ' '), activeStep.privateCue.transcript) : null
              )
            : h('p', { style: { margin: 0, fontSize: '0.8rem', color: '#92400e', fontStyle: 'italic' } }, tr('teaching_workspace.no_cue', 'No private cue added for this step.')),
          activeStep && cueAudioUrls[activeStep.stepId] ? h('audio', {
            controls: true,
            'data-tw-cue-audio': 'true',
            src: cueAudioUrls[activeStep.stepId],
            'aria-label': tr('teaching_workspace.play_cue', 'Private recorded voice cue playback'),
            style: { width: '100%', height: 36 },
          }) : null,
          activeStep ? h('details', { 'data-tw-edit-step': 'true', style: { marginTop: 2 } },
            h('summary', { style: { cursor: 'pointer', fontSize: '0.76rem', fontWeight: 800, color: '#92400e', minHeight: 44, display: 'inline-flex', alignItems: 'center' } }, tr('teaching_workspace.edit_step', 'Edit step, private cues & bilingual support')),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 } },
              h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                tr('teaching_workspace.step_title', 'Step title'),
                textField('input', activeStep, {
                  type: 'text',
                  'data-tw-title-input': 'true',
                  maxLength: 120,
                  value: activeStep.title || '',
                  onChange: function (e) {
                    var v = e.target.value;
                    updateActiveStep(function (st) {
                      return Object.assign({}, st, { title: v });
                    });
                  },
                  placeholder: tr('teaching_workspace.step_title_hint', 'Step title…'),
                  style: { minHeight: 44, padding: '0.35rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem' },
                })
              ),
              resources.length > 0 ? h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                tr('teaching_workspace.material', 'Linked material (Class & Materials)'),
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
                  h('option', { value: '' }, tr('teaching_workspace.none', '(No linked material)')),
                  resources.filter(function (r) { return r && r.id; }).map(function (r) {
                    return h('option', { key: r.id, value: String(r.id) }, (r.title || r.type || r.id) + (r.type ? ' [' + r.type + ']' : ''));
                  })
                )
              ) : null,
              h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                tr('teaching_workspace.term', 'Key term for this step (optional)'),
                textField('input', activeStep, {
                  type: 'text',
                  list: linkedGlossary ? 'tw-glossary-terms-list' : undefined,
                  'data-tw-target-term-input': 'true',
                  maxLength: 120,
                  value: (activeStep.activity && activeStep.activity.targetTerm) || '',
                  onChange: function (e) {
                    var v = e.target.value;
                    updateActiveStep(function (st) {
                      return Object.assign({}, st, {
                        activity: Object.assign({}, st.activity || {}, { targetTerm: v }),
                      });
                    });
                  },
                  placeholder: linkedGlossary ? tr('teaching_workspace.pick_term', 'Pick or type a glossary term…') : tr('teaching_workspace.term_hint', 'Optional key term to define together…'),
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
                  tr('teaching_workspace.activity', 'Step activity'),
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
                    h('option', { value: 'observe' }, tr('teaching_workspace.observe', 'Observe')),
                    h('option', { value: 'predict' }, tr('teaching_workspace.predict', 'Predict')),
                    h('option', { value: 'contribute-definition' }, tr('teaching_workspace.contribute', 'Contribute definition')),
                    h('option', { value: 'compare-revise' }, tr('teaching_workspace.compare', 'Compare & revise'))
                  )
                ),
                h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                  tr('teaching_workspace.lines', 'Paper writing lines'),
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
                    h('option', { value: '3' }, tr('teaching_workspace.lines_count', '{count} lines', { count: 3 })),
                    h('option', { value: '5' }, tr('teaching_workspace.lines_count', '{count} lines', { count: 5 })),
                    h('option', { value: '8' }, tr('teaching_workspace.lines_count', '{count} lines', { count: 8 })),
                    h('option', { value: '10' }, tr('teaching_workspace.lines_count', '{count} lines', { count: 10 }))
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
                tr('teaching_workspace.include_box', 'Include sketch / observation box on paper activity')
              ),
              h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                tr('teaching_workspace.prompt', 'Public prompt (student-facing)'),
                textField('textarea', activeStep, {
                  rows: 3,
                  'data-tw-prompt-input': 'true',
                  lang: seq.lessonLanguage,
                  maxLength: 1200,
                  value: activeStep.publicPrompt || '',
                  onChange: function (e) {
                    var v = e.target.value;
                    updateActiveStep(function (st) {
                      // Preserve deliberately different paper directions on imported lessons.
                      var paper = st.paper || {};
                      if (!paper.prompt || paper.prompt === st.publicPrompt) {
                        paper = Object.assign({}, paper, { prompt: v });
                      }
                      return Object.assign({}, st, { publicPrompt: v, paper: paper });
                    });
                  },
                  placeholder: tr('teaching_workspace.prompt_hint', 'Prompt shown to students…'),
                  style: { minHeight: 64, padding: '0.35rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', font: 'inherit', fontWeight: 400, fontSize: '0.85rem', resize: 'vertical' },
                })
              ),
              activeStep.paper && activeStep.paper.prompt && activeStep.paper.prompt !== activeStep.publicPrompt ? h('div', {
                style: { fontSize: '0.78rem', overflowWrap: 'anywhere' },
              },
                h('p', { style: { margin: '0 0 0.3rem' } }, h('strong', null, 'Separate worksheet prompt: '), activeStep.paper.prompt),
                h('button', {
                  type: 'button',
                  'data-tw-sync-paper-prompt': 'true',
                  style: btnBase,
                  onClick: function () {
                    updateActiveStep(function (st) {
                      return Object.assign({}, st, { paper: Object.assign({}, st.paper, { prompt: st.publicPrompt }) });
                    });
                  },
                }, tr('teaching_workspace.use_prompt', 'Use public prompt on worksheet'))
              ) : null,
              h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                tr('teaching_workspace.say_private', 'Say (private)'),
                textField('textarea', activeStep, {
                  rows: 2,
                  'data-tw-cue-say-input': 'true',
                  maxLength: 1000,
                  value: (activeStep.privateCue && activeStep.privateCue.say) || '',
                  onChange: function (e) {
                    var v = e.target.value;
                    updateActiveStep(function (st) {
                      return Object.assign({}, st, { privateCue: Object.assign({}, st.privateCue, { say: v }) });
                    });
                  },
                  placeholder: tr('teaching_workspace.say_hint', 'What to say to launch this step…'),
                  style: { minHeight: 44, padding: '0.35rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem' },
                })
              ),
              h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                tr('teaching_workspace.look_private', 'Look for (private)'),
                textField('textarea', activeStep, {
                  rows: 2,
                  'data-tw-cue-lookfor-input': 'true',
                  maxLength: 1000,
                  value: (activeStep.privateCue && activeStep.privateCue.lookFor) || '',
                  onChange: function (e) {
                    var v = e.target.value;
                    updateActiveStep(function (st) {
                      return Object.assign({}, st, { privateCue: Object.assign({}, st.privateCue, { lookFor: v }) });
                    });
                  },
                  placeholder: tr('teaching_workspace.look_hint', 'What student thinking to listen for…'),
                  style: { minHeight: 44, padding: '0.35rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem' },
                })
              ),
              h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                tr('teaching_workspace.move_private', 'Next move (private)'),
                textField('textarea', activeStep, {
                  rows: 2,
                  'data-tw-cue-nextmove-input': 'true',
                  maxLength: 1000,
                  value: (activeStep.privateCue && activeStep.privateCue.nextMove) || '',
                  onChange: function (e) {
                    var v = e.target.value;
                    updateActiveStep(function (st) {
                      return Object.assign({}, st, { privateCue: Object.assign({}, st.privateCue, { nextMove: v }) });
                    });
                  },
                  placeholder: tr('teaching_workspace.move_hint', 'Follow-up move if students get stuck…'),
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
                }, isRecordingCue ? '⏹ ' + tr('teaching_workspace.stop_cue', 'Stop recording private cue') : '🎙️ ' + tr('teaching_workspace.record_cue', 'Record private voice cue')),
                cueMicNote ? h('span', { role: 'status', style: { fontSize: '0.72rem', color: '#92400e' } }, cueMicNote) : null,
                h('label', { style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                  tr('teaching_workspace.transcript_private', 'Voice cue transcript (private, editable)'),
                  textField('textarea', activeStep, {
                    rows: 2,
                    'data-tw-cue-transcript-input': 'true',
                    maxLength: 2000,
                    value: (activeStep.privateCue && activeStep.privateCue.transcript) || '',
                    onChange: function (e) {
                      var v = e.target.value;
                      updateActiveStep(function (st) {
                        return Object.assign({}, st, { privateCue: Object.assign({}, st.privateCue, { transcript: v }) });
                      });
                    },
                    placeholder: tr('teaching_workspace.transcript_hint', 'Accessible transcript of your private transition cue…'),
                    style: { padding: '0.4rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem', fontFamily: 'inherit' },
                  })
                )
              ),
              h('div', { role: 'group', 'aria-label': tr('teaching_workspace.add_reviewed', 'Add reviewed bilingual direction'), style: { display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.74rem', fontWeight: 700, color: '#78350f' } },
                tr('teaching_workspace.add_reviewed', 'Add reviewed bilingual direction'),
                h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 4 } },
                  h('select', {
                    'data-tw-bilingual-lang-select': 'true',
                    'aria-label': tr('teaching_workspace.support_language', 'Bilingual support language'),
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
                  h('textarea', {
                    rows: 2,
                    dir: 'auto',
                    'data-tw-bilingual-text-input': 'true',
                    lang: bilingualDraftText ? bilingualDraftLang : undefined,
                    'aria-label': tr('teaching_workspace.teacher_reviewed', 'Teacher-reviewed bilingual direction text'),
                    value: bilingualDraftText,
                    onChange: function (e) { setBilingualDraftText(e.target.value); },
                    placeholder: tr('teaching_workspace.reviewed_hint', 'Reviewed direction…'),
                    style: { flex: '1 1 11rem', minWidth: 0, minHeight: 44, padding: '0.35rem 0.55rem', borderRadius: 8, border: '1px solid #fcd34d', background: '#ffffff', fontSize: '0.8rem' },
                  })
                ),
                h('button', {
                  type: 'button',
                  'data-tw-add-bilingual': 'true',
                  disabled: !bilingualDraftText.trim(),
                  onClick: handleAddBilingualDirection,
                  style: Object.assign({}, btnBase, { marginTop: 4, background: '#ffffff', borderColor: '#f59e0b', color: '#92400e', opacity: bilingualDraftText.trim() ? 1 : 0.5 }),
                }, '+ ' + tr('teaching_workspace.save_reviewed', 'Save reviewed direction')),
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
                        'aria-label': tr('teaching_workspace.remove_reviewed', 'Remove {language} reviewed direction', { language: opt.label || opt.lang }),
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
              }, confirmRemoveStepId === activeStep.stepId ? tr('teaching_workspace.confirm_remove', 'Confirm remove step') : tr('teaching_workspace.remove', 'Remove this step')) : null
            )
          ) : null,

          h('div', { style: { borderTop: '1px solid #fde68a', paddingTop: 8 } },
            h('div', { style: { fontSize: '0.72rem', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#92400e', marginBottom: 4 } }, tr('teaching_workspace.next', 'Next')),
            h('div', { style: { fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' } }, nextStep ? nextStep.title : tr('teaching_workspace.end', 'End of sequence'))
          ),

          h('div', { style: { borderTop: '1px solid #fde68a', paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 6 } },
            h('div', { style: { fontSize: '0.72rem', fontWeight: 900, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#92400e' } }, tr('teaching_workspace.supports', 'Supports')),
            h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem', fontWeight: 700 } },
              Core.lessonWords(uiLanguage).language,
              h('select', {
                'data-tw-lesson-language': 'true', value: seq.lessonLanguage,
                onChange: function (event) {
                  stopReadAloud();
                  setSupportLang('');
                  commitSequence(Object.assign({}, seq, { lessonLanguage: event.target.value }));
                },
                style: Object.assign({}, btnBase, { width: '100%', paddingInline: '0.5rem' }),
              }, lessonLanguages.map(function (option) {
                return h('option', { key: option.code, value: option.code }, option.label);
              })),
              h('span', { style: { fontWeight: 450 } }, tr('teaching_workspace.language_hint', 'Sets speech and reading direction. Keeps your wording.'))
            ),
            bilingualOptions.length > 0 ? h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.78rem', fontWeight: 700 } },
              tr('teaching_workspace.bilingual', 'Reviewed bilingual directions'),
              h('select', {
                'data-tw-support-lang': 'true',
                value: supportLang,
                onChange: function (e) { stopReadAloud(); setSupportLang(e.target.value); },
                style: { minHeight: 44, borderRadius: 8, border: '1px solid #cbd5e1', padding: '0.35rem 0.5rem', background: '#ffffff' },
              },
                h('option', { value: '' }, tr('teaching_workspace.only_lesson', 'Lesson language only')),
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
            }, isReadingAloud ? '⏹ ' + tr('teaching_workspace.stop_reading', 'Stop reading') : '🔊 ' + Core.lessonWords(uiLanguage).read),
            h('button', {
              type: 'button',
              'data-tw-print-worksheet': 'true',
              onClick: handlePrintWorksheet,
              style: btnBase,
            }, '🖨️ ' + tr('teaching_workspace.print_paper', 'Print paper activity')),
            typeof Core.renderTeacherCueSheetHtml === 'function' ? h('button', {
              type: 'button',
              'data-tw-print-cue-sheet': 'true',
              onClick: handlePrintCueSheet,
              style: btnBase,
            }, '📋 ' + tr('teaching_workspace.teacher_sheet', 'Teacher cue sheet')) : null,
            mode === 'live' && typeof props.onLaunchOpenResponse === 'function' && activeStep ? h('button', {
              type: 'button',
              'data-tw-launch-open-response': 'true',
              onClick: function () {
                var retainedIds = curation.suggestions.filter(function (item) {
                  return item.source === 'digital';
                }).map(function (item) { return item.id; });
                // This one-use local handoff is separate from the poll arguments.
                if (props.pollReturnRef) {
                  var trays = new Map(otherTrays.current);
                  var directions = new Map(otherDirections.current);
                  rememberTray(trays, activeStep.stepId);
                  rememberDirection(directions, activeStep.stepId);
                  props.pollReturnRef.current = { sequence: seq.id, step: activeStep.stepId, trays: trays, directions: directions };
                }
                props.onLaunchOpenResponse({ stepId: activeStep.stepId, publicPrompt: activeStep.publicPrompt }, retainedIds);
              },
              style: Object.assign({}, btnBase, { background: '#ecfdf5', borderColor: '#34d399', color: '#065f46' }),
            }, '💬 ' + tr('teaching_workspace.ask_students', 'Ask connected students')) : null,
            mode === 'live' && typeof props.onOpenLiveDock === 'function' ? h('button', {
              type: 'button',
              'data-tw-open-live-dock': 'true',
              onClick: function () { requestLeave(props.onOpenLiveDock); },
              style: Object.assign({}, btnBase, { background: '#eef2ff', borderColor: '#818cf8', color: '#3730a3' }),
            }, '🎛️ ' + tr('teaching_workspace.live_dashboard', 'Open Live Dashboard')) : null
          )
        ) : null
      ),

      // ── Step Navigation Footer ──
      h('div', {
        'data-tw-footer': 'true',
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
        }, (rtl ? '→ ' : '← ') + tr('teaching_workspace.previous', 'Previous')),
        h('div', {
          'data-tw-step-timer': 'true',
          style: { display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
        },
          h('span', {
            role: 'status',
            'aria-live': 'polite',
            'data-tw-step-live-region': 'true',
            style: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap' },
          }, activeStep ? (tr('teaching_workspace.step_count', 'Step {index} of {total}', { index: resolved.index + 1, total: seq.steps.length }) + ': ' + activeStep.title) : ''),
          h('span', {
            'data-tw-timer-display': 'true',
            title: tr('teaching_workspace.pace_hint', 'Private teacher pace timer (not shown on projector)'),
            style: { fontVariantNumeric: 'tabular-nums', fontWeight: 800, fontSize: 13, color: '#334155', padding: '0 6px' },
          }, '⏱️ ' + formatTimer(timerSeconds)),
          h('button', {
            type: 'button',
            'data-tw-timer-toggle': 'true',
            'aria-pressed': timerRunning,
            'aria-label': timerRunning ? tr('teaching_workspace.pause_timer', 'Pause private step timer') : tr('teaching_workspace.start_timer', 'Start private step timer'),
            onClick: function () { setTimerRunning(function (r) { return !r; }); },
            style: Object.assign({}, btnBase, { padding: '0.35rem 0.65rem', background: timerRunning ? '#fef3c7' : '#ffffff', borderColor: timerRunning ? '#d97706' : '#cbd5e1' }),
          }, timerRunning ? '⏸ ' + tr('teaching_workspace.pause', 'Pause') : '▶ ' + tr('teaching_workspace.pace', 'Pace')),
          h('button', {
            type: 'button',
            'data-tw-timer-reset': 'true',
            'aria-label': tr('teaching_workspace.reset_timer', 'Reset private step timer'),
            onClick: function () { setTimerRunning(false); setTimerSeconds(0); },
            style: Object.assign({}, btnBase, { padding: '0.35rem 0.65rem' }),
          }, '↺'),
          h('details', { 'data-tw-shortcuts-hint': 'true', style: { position: 'relative' } },
            h('summary', {
              style: { minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '0 0.55rem', borderRadius: 8, cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, color: '#475569' },
            }, '⌨️ ' + tr('teaching_workspace.shortcuts', 'Shortcuts')),
            h('div', {
              style: { position: 'absolute', bottom: '100%', left: 0, marginBottom: 6, padding: '0.55rem 0.75rem', borderRadius: 10, border: '1px solid #cbd5e1', background: '#ffffff', boxShadow: '0 8px 24px rgba(15,23,42,0.12)', fontSize: '0.74rem', color: '#334155', whiteSpace: 'nowrap', zIndex: 20 },
            }, tr('teaching_workspace.keys', '←/→ Step · B Pause projector · P Preview · 1/2/3 Mode · Esc Close'))
          )
        ),
        h('button', {
          type: 'button',
          'data-tw-next': 'true',
          disabled: !nextStepId,
          onClick: function () { if (nextStepId) setActiveStepId(nextStepId); },
          style: Object.assign({}, btnBase, { background: '#1e3a8a', borderColor: '#1e3a8a', color: '#ffffff', opacity: nextStepId ? 1 : 0.45 }),
        }, tr('teaching_workspace.next', 'Next') + (rtl ? ' ←' : ' →'))
      ),

      // ── Private Responses, Curation & Reversible Class Glossary Version ──
      showPrivateTeacher ? h('section', {
        'data-tw-curation-tray': 'true',
        'aria-label': tr('teaching_workspace.responses', 'Private responses and class draft'),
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
            tr('teaching_workspace.received', 'Private responses ({count} received)', { count: curation.suggestions.length })),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
            (otherTrays.current.size || curation.suggestions.length || paperInput || curation.workingDraft || workingExample) ? h('button', {
              type: 'button',
              'data-tw-clear-curation': 'true',
              onClick: function () {
                if (!confirmClearCuration) {
                  setConfirmClearCuration(true);
                  return;
                }
                setConfirmClearCuration(false);
                withdrawFromProjector();
                otherTrays.current.clear();
                setPaperInput('');
                setRedactDrafts({});
                setCurationFilter('all');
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
            }, confirmClearCuration ? tr('teaching_workspace.clear_confirm', 'Confirm clear?') : otherTrays.current.size ? tr('teaching_workspace.clear_all', 'Clear responses for all steps') : tr('teaching_workspace.clear_tray', 'Clear tray')) : null,
            originalTermDef ? h('button', {
              type: 'button',
              'data-tw-toggle-original': 'true',
              'aria-pressed': curation.revealOriginal,
              onClick: function () {
                if (curation.revealOriginal) withdrawFromProjector();
                setCuration(function (prev) { return Object.assign({}, prev, { revealOriginal: !prev.revealOriginal }); });
              },
              style: Object.assign({}, btnBase, {
                background: curation.revealOriginal ? '#eef2ff' : '#ffffff',
                borderColor: '#818cf8',
                color: '#3730a3',
              }),
            }, curation.revealOriginal ? tr('teaching_workspace.hide_definition', 'Hide original definition on stage') : tr('teaching_workspace.compare_definition', 'Compare with original definition')) : null
          )
        ),

        h('div', { 'data-tw-tray-scope': 'true', style: { fontSize: '0.84rem', lineHeight: 1.5, color: '#334155' } },
          tr('teaching_workspace.retention', 'Responses stay with each step until you close the workspace or switch lessons. They are excluded from saved lessons and exports.')),
        // Paper suggestion entry (always available without a live session)
        h('p', { style: { fontSize: '0.84rem', lineHeight: 1.5, margin: 0, color: '#475569' } },
          tr('teaching_workspace.privacy', 'Remove names and identifying details before revealing a response. Review the public preview, then publish it to the projector.')),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } },
          h('input', {
            type: 'text',
            maxLength: 600,
            dir: 'auto',
            'data-tw-paper-input': 'true',
            'aria-label': tr('teaching_workspace.enter_paper', 'Enter a student paper suggestion'),
            placeholder: tr('teaching_workspace.paper_hint', 'Add a student suggestion from paper (no live session needed)…'),
            value: paperInput,
            onChange: function (e) { setPaperInput(e.target.value); },
            onKeyDown: function (e) {
              if (e.key === 'Enter' && !e.isComposing && !(e.nativeEvent && e.nativeEvent.isComposing) && e.keyCode !== 229) {
                e.preventDefault();
                handleAddPaper();
              }
            },
            style: { flex: '1 1 260px', minWidth: 0, minHeight: 44, padding: '0.45rem 0.75rem', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.88rem' },
          }),
          h('button', {
            type: 'button',
            'data-tw-add-paper': 'true',
            disabled: !paperInput.trim(),
            onClick: handleAddPaper,
            style: Object.assign({}, btnBase, { background: '#0f766e', borderColor: '#0f766e', color: '#ffffff', opacity: paperInput.trim() ? 1 : 0.5 }),
          }, '+ ' + tr('teaching_workspace.add_paper', 'Add paper suggestion')),
          narrow && activeStep ? h('button', {
            type: 'button', 'data-tw-back-prompt': 'true',
            onClick: function () { focusPart('[data-tw-current] h3', 'start'); },
            style: btnBase,
          }, tr('teaching_workspace.back_to_prompt', 'Back to prompt')) : null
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
                  { id: 'all', label: tr('teaching_workspace.all', 'All') + ' (' + curation.suggestions.length + ')' },
                  { id: 'private', label: tr('teaching_workspace.private_filter', 'Private') + ' (' + privateCount + ')' },
                  { id: 'revealed', label: tr('teaching_workspace.revealed_filter', 'Revealed') + ' (' + revealedCount + ')' },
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
                  withdrawFromProjector();
                  setCuration(function (prev) {
                    var next = prev;
                    (prev.suggestions || []).forEach(function (s) {
                      if (s && s.status === 'revealed') next = Core.curateSuggestion(next, s.id, 'keep-private');
                    });
                    return next;
                  });
                },
                style: Object.assign({}, btnBase, { padding: '0.25rem 0.65rem', fontSize: '0.76rem', color: '#475569' }),
              }, tr('teaching_workspace.hide_all', 'Hide all revealed')) : null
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
                (sug.source === 'paper' ? tr('teaching_workspace.paper', 'Paper suggestion') : tr('teaching_workspace.digital', 'Digital suggestion')) + ' · ' + (isRevealed ? tr('teaching_workspace.revealed', 'Revealed for class') : tr('teaching_workspace.private', 'Private'))),
              h('textarea', {
                rows: 2,
                maxLength: 600,
                dir: 'auto',
                'data-tw-redact-input': sug.id,
                'aria-label': tr('teaching_workspace.redact', 'Edit or redact public wording before revealing'),
                value: editVal,
                onChange: function (e) {
                  var v = e.target.value;
                  if (isRevealed) {
                    withdrawFromProjector();
                    setCurationFilter('all');
                    setCuration(function (prev) { return Core.curateSuggestion(prev, sug.id, 'keep-private', v); });
                  }
                  setRedactDrafts(function (prev) { var next = Object.assign(Object.create(null), prev); next[sug.id] = v; return next; });
                },
                style: { minHeight: 44, padding: '0.4rem 0.65rem', borderRadius: 8, border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '0.86rem' },
              }),
              h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                h('button', {
                  type: 'button',
                  'data-tw-reveal-btn': sug.id,
                  disabled: !isRevealed && !editVal.trim(),
                  onClick: function () {
                    if (isRevealed) withdrawFromProjector();
                    setCuration(function (prev) { return Core.curateSuggestion(prev, sug.id, isRevealed ? 'keep-private' : 'reveal', editVal); });
                  },
                  style: Object.assign({}, btnBase, { background: isRevealed ? '#ffffff' : '#166534', color: isRevealed ? '#334155' : '#ffffff', borderColor: isRevealed ? '#cbd5e1' : '#166534' }),
                }, isRevealed ? tr('teaching_workspace.keep_private', 'Keep private') : tr('teaching_workspace.reveal', 'Reveal for class')),
                h('button', {
                  type: 'button',
                  'data-tw-use-draft-btn': sug.id,
                  disabled: !editVal.trim(),
                  onClick: function () {
                    setCuration(function (prev) { return Core.curateSuggestion(prev, sug.id, 'use-as-starting-point', editVal); });
                  },
                  style: Object.assign({}, btnBase, { background: '#eef2ff', borderColor: '#818cf8', color: '#3730a3' }),
                }, tr('teaching_workspace.start_with', 'Use as starting point')),
                String(curation.workingDraft || '').trim() ? h('button', {
                  type: 'button',
                  'data-tw-append-draft-btn': sug.id,
                  disabled: !editVal.trim(),
                  onClick: function () {
                    var piece = String(editVal || '').trim();
                    if (!piece) return;
                    setCuration(function (prev) {
                      var cur = String(prev.workingDraft || '').trim();
                      return Core.updateWorkingDraft(prev, cur ? (cur + ' ' + piece) : piece);
                    });
                  },
                  style: Object.assign({}, btnBase, { background: '#ffffff', borderColor: '#818cf8', color: '#3730a3' }),
                }, '+ ' + tr('teaching_workspace.append', 'Append to draft')) : null
              )
            );
          })
          );
        })() : null,

        // Private working definition draft (never auto-synced until published/saved)
        h('div', { style: { padding: '0.85rem', borderRadius: 12, border: '1px solid #c7d2fe', background: '#eef2ff', display: 'flex', flexDirection: 'column', gap: 8 } },
          h('label', { style: { fontSize: '0.82rem', fontWeight: 800, color: '#312e81', display: 'flex', flexDirection: 'column', gap: 4 } },
            activeTargetTerm ? tr('teaching_workspace.working', 'Private working definition ({term})', { term: activeTargetTerm }) : tr('teaching_workspace.draft', 'Private class response draft'),
            h('textarea', {
              rows: 2,
              maxLength: 1000,
              dir: 'auto',
              'data-tw-working-draft': 'true',
              value: curation.workingDraft,
              onChange: function (e) {
                var val = e.target.value;
                setCuration(function (prev) { return Core.updateWorkingDraft(prev, val); });
              },
              placeholder: activeTargetTerm ? tr('teaching_workspace.draft_definition', 'Draft or revise the class definition here…') : tr('teaching_workspace.combine', 'Combine ideas into a response the class can discuss…'),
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
            tr('teaching_workspace.example', 'Optional example included when you publish or save the draft'),
            h('input', {
              type: 'text',
              maxLength: 400,
              dir: 'auto',
              'data-tw-working-example': 'true',
              value: workingExample,
              onChange: function (e) { setWorkingExample(e.target.value); },
              placeholder: tr('teaching_workspace.example_hint', 'An example that illustrates the idea…'),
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
            }, curation.draftPublished ? tr('teaching_workspace.update_draft', 'Update draft in public preview') : tr('teaching_workspace.add_draft', 'Add draft to public preview')),
            curation.draftPublished ? h('button', {
              type: 'button',
              'data-tw-withdraw-draft': 'true',
              style: btnBase,
              onClick: function () {
                withdrawFromProjector();
                setCuration(function (prev) {
                  return Object.assign({}, prev, { draftPublished: false, publishedDraftText: '', publishedDraftExample: '' });
                });
              },
            }, tr('teaching_workspace.withdraw', 'Make draft private again')) : null,
            activeTargetTerm ? h('button', {
              type: 'button',
              'data-tw-save-class-version': 'true',
              disabled: !String(curation.workingDraft || '').trim() || !(activeStep && activeStep.activity.targetTerm),
              onClick: handleSaveClassVersion,
              style: Object.assign({}, btnBase, { background: '#166534', borderColor: '#166534', color: '#ffffff', opacity: (String(curation.workingDraft || '').trim() && activeStep && activeStep.activity.targetTerm) ? 1 : 0.5 }),
            }, tr('teaching_workspace.save_class', 'Save class version')) : null
          ),
          savedBanner ? h('div', { role: 'status', 'data-tw-saved-banner': 'true', style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, fontSize: '0.82rem', fontWeight: 800, color: '#166534' } },
            h('span', null, savedBanner),
            lastSavedGlossary && typeof props.onOpenResource === 'function' ? h('button', {
              type: 'button',
              'data-tw-open-saved-glossary': 'true',
              onClick: function () { requestLeave(function () { props.onOpenResource(lastSavedGlossary); }); },
              style: Object.assign({}, btnBase, { padding: '0.3rem 0.75rem', background: '#dcfce7', borderColor: '#16a34a', color: '#14532d', fontSize: '0.78rem' }),
            }, '↗ ' + tr('teaching_workspace.open_glossary', 'Open saved class glossary')) : null,
            lastSavedGlossary && typeof Core.renderClassGlossaryHandoutHtml === 'function' ? h('button', {
              type: 'button',
              'data-tw-print-class-glossary': 'true',
              onClick: handlePrintClassGlossary,
              style: Object.assign({}, btnBase, { padding: '0.3rem 0.75rem', background: '#ffffff', borderColor: '#16a34a', color: '#14532d', fontSize: '0.78rem' }),
            }, '🖨️ ' + tr('teaching_workspace.print_glossary', 'Print class glossary')) : null
          ) : null
        )
      ) : null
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
