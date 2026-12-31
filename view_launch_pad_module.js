/**
 * AlloFlow View - Launch Pad Splash
 * Extracted from AlloFlowANTI.txt isAppReady && !hasSelectedMode block
 * (130 lines body). The splash screen shown before role/mode selection:
 * AlloFlow logo, mic permission banner, 4 mode-selection cards
 * (Full / Guided / Learning Tools / Educator Tools), AI Backend Settings.
 */
(function() {
  'use strict';
  if (window.AlloModules && window.AlloModules.LaunchPadView) {
    console.log('[CDN] ViewLaunchPadModule already loaded, skipping'); return;
  }
  var React = window.React;
  if (!React) { console.error('[ViewLaunchPadModule] React not found'); return; }
  var Fragment = React.Fragment;

  var _lazyIcon = function (name) {
    return function (props) {
      var I = window.AlloIcons && window.AlloIcons[name];
      return I ? React.createElement(I, props) : null;
    };
  };
  var Unplug = _lazyIcon('Unplug');

  function LaunchPadView(props) {
  var React = window.React;
  var useState = React.useState;
  var useContext = React.useContext;
  var _langCtx = useContext(window.AlloLanguageContext) || {};
  var t = typeof _langCtx.t === 'function' ? _langCtx.t : typeof props.t === 'function' ? props.t : window.__alloT;
  // Each Launch Pad owns its translator. Substitutions are values, never more
  // translation tokens (for example, a custom language name containing braces).
  function copy(key, fallback, params) {
    var value;
    try {
      if (typeof t === 'function') value = t(key);
    } catch (_) {}
    var text = typeof value === 'string' && value.trim() && value !== key ? value : fallback;
    return params ? text.replace(/\{(\w+)\}/g, function (token, name) {
      return Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : token;
    }) : text;
  }
  var micBannerDismissed = props.micBannerDismissed;
  var _isCanvasEnv = props._isCanvasEnv;
  var micPermissionStatus = props.micPermissionStatus;
  var APP_CONFIG = props.APP_CONFIG;
  var requestMicPermission = props.requestMicPermission;
  var enableVoiceAccess = props.enableVoiceAccess;
  var voiceAccessActive = props.voiceAccessActive === true;
  var setHasSelectedMode = props.setHasSelectedMode;
  var setMicBannerDismissed = props.setMicBannerDismissed;
  var setGuidedMode = props.setGuidedMode;
  var setHasSelectedRole = props.setHasSelectedRole;
  var setShowWizard = props.setShowWizard;
  var setIsTeacherMode = props.setIsTeacherMode;
  var setShowLearningHub = props.setShowLearningHub;
  var setShowEducatorHub = props.setShowEducatorHub;
  var setPendingRole = props.setPendingRole;
  var setIsGateOpen = props.setIsGateOpen;
  var setShowAIBackendModal = props.setShowAIBackendModal;
  var onChooseRole = props.onChooseRole;
  var resumeWorkspace = props.resumeWorkspace;
  var onResumeWorkspace = props.onResumeWorkspace;
  var onOpenCommunityCatalog = props.onOpenCommunityCatalog;
  var companion = props.companion || null;
  var _studentOpen = useState(false);
  var studentOpen = _studentOpen[0];
  var setStudentOpen = _studentOpen[1];
  var _classCode = useState('');
  var classCode = _classCode[0];
  var setClassCode = _classCode[1];
  var classCodeRef = React.useRef(null);
  var _aiSettingsLoad = useState('idle');
  var aiSettingsLoadStatus = _aiSettingsLoad[0];
  var setAiSettingsLoadStatus = _aiSettingsLoad[1];
  var _reportLoad = useState('idle');
  var reportLoadStatus = _reportLoad[0];
  var setReportLoadStatus = _reportLoad[1];
  var launchPadRef = React.useRef(null);
  var pendingSkipMicFocusRef = React.useRef(false);
  React.useEffect(function () {
    if (!micBannerDismissed || !pendingSkipMicFocusRef.current) return;
    pendingSkipMicFocusRef.current = false;
    var disclosure = launchPadRef.current && launchPadRef.current.querySelector('.lp-voice-disclosure');
    if (!disclosure) return;
    var nextTarget = disclosure.querySelector('.lp-setup-panel button:not([disabled]), :scope > summary');
    if (nextTarget && typeof nextTarget.focus === 'function') {
      try {
        nextTarget.focus();
      } catch (_) {}
    }
  }, [micBannerDismissed]);
  var mountedRef = React.useRef(true);
  var timersRef = React.useRef(new Set());
  var activeVoiceUnsubRef = React.useRef(null);
  var scheduleTimer = function (fn, ms) {
    var id = setTimeout(function () {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  };
  var stopLaunchPadSpeechRef = React.useRef(null);
  var runLaunchTransition = function (work, event) {
    if (typeof stopLaunchPadSpeechRef.current === 'function') {
      try {
        stopLaunchPadSpeechRef.current();
      } catch (_) {}
    }
    // Keep the pre-rendered workspace concealed for this input frame. The host
    // effect reveals it when the transition commits. Always restore the button
    // if work() returns early (e.g., educator gate opened or validation failed)
    // so controls can never be permanently stranded disabled.
    var button = event && event.currentTarget;
    var restoreButton = function () {
      if (!mountedRef.current || !button || !button.isConnected) return;
      button.disabled = false;
      button.removeAttribute('aria-busy');
      button.style.opacity = '';
    };
    if (button) {
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      button.style.opacity = '0.72';
    }
    scheduleTimer(function () {
      if (!mountedRef.current) return;
      var run = function () {
        try {
          return work();
        } finally {
          scheduleTimer(restoreButton, 300);
        }
      };
      if (typeof React.startTransition === 'function') React.startTransition(run);else run();
    }, 40);
  };
  React.useEffect(function () {
    mountedRef.current = true;
    return function () {
      mountedRef.current = false;
      timersRef.current.forEach(function (id) {
        clearTimeout(id);
      });
      timersRef.current.clear();
      if (typeof activeVoiceUnsubRef.current === 'function') {
        try {
          activeVoiceUnsubRef.current();
        } catch (_) {}
        activeVoiceUnsubRef.current = null;
      }
    };
  }, []);
  function ensureLaunchPadUtilityModule(moduleName, filename, exportName, promiseKey, scriptAttribute) {
    function registered() {
      return window.AlloModules && window.AlloModules[exportName];
    }
    if (registered()) {
      return Promise.resolve(registered());
    }
    var pendingLoad = window[promiseKey];
    if (pendingLoad && typeof pendingLoad.then === 'function') return pendingLoad;
    var loadPromise = new Promise(function (resolve, reject) {
      var script = null;
      var hostManaged = false;
      var settled = false;
      var checkTimer = null;
      var timeoutTimer = null;
      function cleanUp() {
        if (checkTimer !== null) window.clearInterval(checkTimer);
        if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
        window.removeEventListener('alloflow:module-registry-changed', checkRegistration);
        if (script) {
          script.removeEventListener('load', verifyRegistration);
          script.removeEventListener('error', handleLoadError);
        }
      }
      function finish(error) {
        if (settled) return;
        settled = true;
        cleanUp();
        if (error) {
          if (script) script.remove();
          reject(error);
          return;
        }
        resolve(registered());
      }
      function verifyRegistration() {
        if (registered()) finish(null);else finish(new Error('The ' + moduleName + ' module loaded but did not register.'));
      }
      function handleLoadError() {
        if (registered()) finish(null);else finish(new Error('The ' + moduleName + ' module could not be loaded.'));
      }
      function checkRegistration() {
        if (registered()) {
          finish(null);
          return;
        }
        var entry = hostManaged && window.__alloModuleRegistry && window.__alloModuleRegistry[moduleName];
        if (entry && entry.status === 'failed') finish(new Error('The ' + moduleName + ' module could not be loaded.'));else if (entry && entry.status === 'loaded') finish(new Error('The ' + moduleName + ' module loaded but did not register.'));
      }

      // The host owns CDN/local resolution, deferred priority, retries, and its
      // fallback download. A primary script error is not a failure of that chain.
      try {
        hostManaged = typeof window.__alloPromoteModule === 'function' && !!window.__alloPromoteModule(moduleName);
      } catch (_) {}
      if (registered()) {
        finish(null);
        return;
      }
      if (hostManaged) {
        window.addEventListener('alloflow:module-registry-changed', checkRegistration);
      } else {
        // Older/standalone hosts may not expose promotion. Resolve beside the
        // actual Launch Pad module (including raw/file URLs), never the hosted
        // /app/ page. Without that script, follow the host's explicit local policy.
        var scripts = Array.prototype.slice.call(document.scripts || []);
        var launchScript = scripts.find(function (candidate) {
          try {
            var url = new URL(candidate.src, document.baseURI);
            return /^(https?:|file:)$/.test(url.protocol) && url.pathname.endsWith('/view_launch_pad_module.js');
          } catch (_) {
            return false;
          }
        });
        var localAssets = /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname || '') && ((window.location.pathname || '').startsWith('/app/') || String(window.location.port || '') === '3000');
        var base = launchScript ? launchScript.src : localAssets ? document.baseURI || window.location.href : 'https://alloflow-cdn.pages.dev/';
        var moduleUrl = new URL(filename, base);
        var buildHash = window.__alloBuildStamp && window.__alloBuildStamp.hash;
        if (buildHash) moduleUrl.searchParams.set('v', String(buildHash));
        // Arbitrary old scripts may have already failed: their events do not
        // replay. Our shared promise deduplicates live requests; retries get a
        // fresh script without removing scripts owned by the host.
        script = document.createElement('script');
        script.src = moduleUrl.href;
        script.async = true;
        script.setAttribute(scriptAttribute, 'true');
        script.addEventListener('load', verifyRegistration, {
          once: true
        });
        script.addEventListener('error', handleLoadError, {
          once: true
        });
      }
      checkTimer = window.setInterval(checkRegistration, 50);
      timeoutTimer = window.setTimeout(function () {
        if (registered()) finish(null);else finish(new Error('The ' + moduleName + ' module timed out.'));
      }, hostManaged ? 60000 : 15000);
      if (script) document.head.appendChild(script);
      checkRegistration();
    });
    window[promiseKey] = loadPromise;
    var clearPendingLoad = function () {
      if (window[promiseKey] === loadPromise) {
        try {
          delete window[promiseKey];
        } catch (_) {
          window[promiseKey] = null;
        }
      }
    };
    loadPromise.then(clearPendingLoad, clearPendingLoad);
    return loadPromise;
  }
  function ensureAIBackendModalModule() {
    return ensureLaunchPadUtilityModule('MiscModals', 'view_misc_modals_module.js', 'AIBackendModal', '__alloLaunchPadAIBackendModalPromise', 'data-alloflow-launchpad-ai-settings');
  }
  function openProblemReporter(event) {
    if (event) event.stopPropagation();
    if (reportLoadStatus === 'loading') return;
    setReportLoadStatus('loading');
    ensureLaunchPadUtilityModule('ErrorReporter', 'error_reporter_module.js', 'ErrorReporter', '__alloLaunchPadErrorReporterPromise', 'data-alloflow-launchpad-error-reporter').then(function (reporter) {
      if (!launchPadRef.current || !launchPadRef.current.isConnected) return;
      if (reporter && typeof reporter.canReport === 'function' && !reporter.canReport()) {
        try {
          window.open('packets-feedback.html#from-app', '_blank', 'noopener,noreferrer');
        } catch (_) {}
      } else if (reporter && typeof reporter.openManualReport === 'function') reporter.openManualReport();else if (reporter && typeof reporter.openPanel === 'function') {
        reporter.openPanel('errors');
        var description = document.getElementById('aer-description');
        if (description) description.focus();
      } else throw new Error('The report form is unavailable.');
      setReportLoadStatus('idle');
    }).catch(function () {
      if (launchPadRef.current && launchPadRef.current.isConnected) setReportLoadStatus('error');
    });
  }
  function openAIBackendSettings(event) {
    if (event) event.stopPropagation();
    if (aiSettingsLoadStatus === 'loading') return;
    setAiSettingsLoadStatus('loading');
    ensureAIBackendModalModule().then(function () {
      if (!launchPadRef.current || !launchPadRef.current.isConnected) return;
      if (typeof setShowAIBackendModal !== 'function') throw new Error('The AI settings host is unavailable.');
      setAiSettingsLoadStatus('idle');
      setShowAIBackendModal(true);
    }).catch(function (error) {
      if (!launchPadRef.current || !launchPadRef.current.isConnected) return;
      try {
        console.error('[LaunchPad] AI Backend Settings failed to open:', error);
      } catch (_) {}
      setAiSettingsLoadStatus('error');
      if (typeof setShowAIBackendModal === 'function') setShowAIBackendModal(false);
    });
  }
  // Resolve language before the voice setup hooks: model readiness is
  // profile-specific, so changing Spanish -> English must re-check the cache.
  var requestedLanguage = _langCtx.currentUiLanguage || 'English';
  var currentUiLanguage = _langCtx.appliedUiLanguage || requestedLanguage;
  var setUiLanguage = _langCtx.setUiLanguage || function () {};
  var isTranslating = !!_langCtx.isTranslating;
  var languageBusy = isTranslating && _langCtx.languageLoadState !== 'checking';
  var languageNotice = _langCtx.statusMessage || (isTranslating ? copy('language_selector.status_checking', 'Checking language pack...') : '');
  var canRetryLanguage = !isTranslating && _langCtx.languageLoadState === 'error' && typeof _langCtx.regenerateLanguage === 'function';
  var _lpBionicHookRef = React.useRef(typeof window !== 'undefined' && typeof window.__alloUseBionic === 'function' ? window.__alloUseBionic : function () {
    return false;
  });
  var _lpBionicOn = _lpBionicHookRef.current();
  var bt = function (s) {
    return _lpBionicOn && typeof s === 'string' && typeof window !== 'undefined' && typeof window.__alloBionicReact === 'function' ? window.__alloBionicReact(s, {
      lang: currentUiLanguage
    }) : s;
  };
  var _canOpenReadingSettings = function () {
    return typeof window !== 'undefined' && (typeof window.__alloOpenReadingSettings === 'function' || !!(window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === 'function'));
  };
  var _rsReadyState = useState(_canOpenReadingSettings);
  var readingSettingsReady = _rsReadyState[0];
  var setReadingSettingsReady = _rsReadyState[1];
  var _isSpeakingLpState = useState(false);
  var isSpeakingLp = _isSpeakingLpState[0];
  var setIsSpeakingLp = _isSpeakingLpState[1];
  var speakingLpRef = React.useRef(false);
  var spokeLpViaSynthRef = React.useRef(false);
  var isLpGlobalMuted = function () {
    if (typeof window === 'undefined') return false;
    try {
      if (window.__alloMuted === true || window._alloGlobalMute === true || window._alloGlobalMuted === true) return true;
      if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true;
    } catch (_) {}
    return false;
  };
  var canSpeakLp = Boolean(typeof window !== 'undefined' && (window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function' || window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function'));
  var stopLaunchPadSpeech = function () {
    speakingLpRef.current = false;
    setIsSpeakingLp(false);
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.stop === 'function') {
        window.AlloSpeechPlayer.stop();
      }
    } catch (_) {}
    if (spokeLpViaSynthRef.current && typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
      spokeLpViaSynthRef.current = false;
    }
  };
  stopLaunchPadSpeechRef.current = stopLaunchPadSpeech;
  var openLaunchPadReadingSettings = function (event) {
    if (event) event.stopPropagation();
    var opener = event && event.currentTarget ? event.currentTarget : null;
    var opts = {
      opener: opener,
      container: launchPadRef.current,
      t: t
    };
    if (typeof window.__alloOpenReadingSettings === 'function') {
      window.__alloOpenReadingSettings(opts);
    } else if (window.AlloModules && window.AlloModules.UIFontLibrary && typeof window.AlloModules.UIFontLibrary.openReadingSettings === 'function') {
      window.AlloModules.UIFontLibrary.openReadingSettings(opts);
    }
  };
  React.useEffect(function () {
    if (typeof window === 'undefined') return undefined;
    var syncRs = function () {
      setReadingSettingsReady(_canOpenReadingSettings());
    };
    var onMuteChange = function () {
      if (isLpGlobalMuted() && speakingLpRef.current) stopLaunchPadSpeech();
    };
    var onSpeechState = function (e) {
      var d = e && e.detail;
      if (!d) return;
      if (d.playing === false || d.isPlaying === false || d.status === 'idle' || d.status === 'stopped') {
        speakingLpRef.current = false;
        setIsSpeakingLp(false);
      }
    };
    syncRs();
    window.addEventListener('alloflow:module-registry-changed', syncRs);
    window.addEventListener('alloflow-mute-changed', onMuteChange);
    window.addEventListener('allo-speech-state', onSpeechState);
    return function () {
      window.removeEventListener('alloflow:module-registry-changed', syncRs);
      window.removeEventListener('alloflow-mute-changed', onMuteChange);
      window.removeEventListener('allo-speech-state', onSpeechState);
      if (speakingLpRef.current || spokeLpViaSynthRef.current) stopLaunchPadSpeech();
    };
  }, []);
  function selectedVoiceLanguageTag() {
    try {
      var langApi = window.AlloFlowLang;
      if (langApi && typeof langApi.bcp47Full === 'function') return langApi.bcp47Full(currentUiLanguage) || 'en-US';
    } catch (_) {}
    return currentUiLanguage || 'en-US';
  }
  var iosCanvas = false;
  try {
    iosCanvas = window._isIOSCanvasEnv === true || !!(window.AlloFlowVoice && window.AlloFlowVoice.isIosCanvasVoiceSurface && window.AlloFlowVoice.isIosCanvasVoiceSurface());
  } catch (_) {}
  // Keep device state independent of display text. A language change can
  // happen while setup is open or a previous download is still finishing.
  function initialWhisper() {
    var loaded = false;
    try {
      loaded = !!(window.AlloFlowVoice && window.AlloFlowVoice.isWhisperLoaded && window.AlloFlowVoice.isWhisperLoaded('tiny', {
        lang: selectedVoiceLanguageTag()
      }));
    } catch (_) {}
    return {
      phase: iosCanvas ? 'unsupported' : loaded ? 'ready' : 'idle',
      progress: null
    };
  }
  var _voiceSetup = useState(function () {
    var kokoroReady = false;
    try {
      kokoroReady = !!(window._kokoroTTS && window._kokoroTTS.ready);
    } catch (_) {}
    return {
      language: currentUiLanguage,
      whisper: initialWhisper(),
      kokoro: {
        phase: iosCanvas ? 'unsupported' : kokoroReady ? 'ready' : 'idle',
        progress: null
      }
    };
  });
  var voiceSetup = _voiceSetup[0];
  var setVoiceSetup = _voiceSetup[1];
  if (voiceSetup.language !== currentUiLanguage) {
    voiceSetup = Object.assign({}, voiceSetup, {
      language: currentUiLanguage,
      whisper: initialWhisper()
    });
  }
  function progressText(engine) {
    var percent = voiceSetup[engine].progress;
    if (percent == null) return engine === 'whisper' ? copy('launch_pad.ui.preparing_whisper', 'Preparing Whisper…') : copy('launch_pad.ui.preparing_kokoro', 'Preparing Kokoro…');
    var formatted = percent + '%';
    try {
      formatted = new Intl.NumberFormat(selectedVoiceLanguageTag(), {
        style: 'percent'
      }).format(percent / 100);
    } catch (_) {}
    return copy('launch_pad.model_downloading', 'Downloading {model} · {percent}', {
      model: engine === 'whisper' ? 'Whisper' : 'Kokoro',
      percent: formatted
    });
  }
  function engineNotice(engine) {
    var state = voiceSetup[engine];
    var model = engine === 'whisper' ? 'Whisper' : 'Kokoro';
    if (state.phase === 'loading') return progressText(engine);
    if (state.phase === 'error') return state.unavailable ? copy('launch_pad.model_unavailable', 'Setup for {model} is unavailable here. Open AlloFlow and try again in settings.', {
      model: model
    }) : copy('launch_pad.model_failed', 'Could not download {model}. Check your connection or school network filter and try again.', {
      model: model
    });
    if (state.phase === 'unsupported') {
      var entry = LAUNCH_PAD_LANGS.find(function (lang) {
        return lang.value === currentUiLanguage;
      });
      return copy('launch_pad.whisper_unsupported', 'Whisper on this device does not support {language}. You may still be able to use browser speech.', {
        language: entry && entry.endonym || currentUiLanguage
      });
    }
    if (state.justDownloaded) return engine === 'whisper' ? copy('launch_pad.whisper_ready_offline', 'Whisper is ready for offline voice input.') : copy('launch_pad.kokoro_ready_offline', 'Kokoro is ready to read aloud on this device.');
    return '';
  }
  function voiceSetupMessage() {
    if (iosCanvas) return copy('launch_pad.ui.on_iphone_or_ipad_canvas_use', 'On iPhone or iPad Canvas, use Gemini or Browser speech and the browser read-aloud voice to keep this session stable.');
    var notices = ['whisper', 'kokoro'].map(engineNotice).filter(Boolean);
    if (notices.length) return notices.join(' ');
    return voiceSetup.whisper.phase === 'ready' || voiceSetup.kokoro.phase === 'ready' ? copy('launch_pad.ui.previously_downloaded_offline_voice_tools_ar', 'Previously downloaded offline voice tools are ready.') : '';
  }
  function getModelCache() {
    try {
      var AC = window.AlloModules && window.AlloModules.AlloCommands;
      return AC && AC.modelCache || null;
    } catch (_) {
      return null;
    }
  }
  React.useEffect(function () {
    var cancelled = false;
    var retryTimer = null;
    var attempts = 0;
    var cacheRead = 0;
    if (_voiceSetup[0].language !== currentUiLanguage) {
      if (speakingLpRef.current || spokeLpViaSynthRef.current) stopLaunchPadSpeech();
      setVoiceSetup(function (previous) {
        return Object.assign({}, previous, {
          language: currentUiLanguage,
          whisper: voiceSetup.whisper
        });
      });
    }
    function applyCachedStatus(whisper, kokoro, whisperSupported) {
      if (cancelled) return;
      setVoiceSetup(function (previous) {
        if (previous.language !== currentUiLanguage) return previous;
        var next = Object.assign({}, previous);
        // A late cache miss must not undo an active or completed download.
        if (previous.whisper.phase !== 'loading') {
          if (!whisperSupported) next.whisper = {
            phase: 'unsupported',
            progress: null
          };else if (whisper && previous.whisper.phase !== 'ready') next.whisper = {
            phase: 'ready',
            progress: 100
          };else if (previous.whisper.phase === 'unsupported') next.whisper = {
            phase: 'idle',
            progress: null
          };
        }
        if (kokoro && previous.kokoro.phase !== 'loading' && previous.kokoro.phase !== 'ready') {
          next.kokoro = {
            phase: 'ready',
            progress: 100
          };
        }
        return next;
      });
    }
    function refreshCachedStatus() {
      if (cancelled || iosCanvas) return;
      var request = ++cacheRead;
      if (retryTimer) clearTimeout(retryTimer);
      var mc = getModelCache();
      if (!mc) {
        if (attempts++ < 20) retryTimer = setTimeout(refreshCachedStatus, 250);
        return;
      }
      var profile = typeof mc.resolveWhisperProfile === 'function' ? mc.resolveWhisperProfile(selectedVoiceLanguageTag()) : null;
      var whisperSupported = !profile || profile.supported !== false;
      var voiceForStatus = window.AlloFlowVoice;
      var anySizeReady = false;
      try {
        anySizeReady = !!(voiceForStatus && typeof voiceForStatus.preparedWhisperTier === 'function' && whisperSupported && voiceForStatus.preparedWhisperTier(null, selectedVoiceLanguageTag()));
      } catch (_) {}
      var whisperCheck = anySizeReady ? Promise.resolve(true) : typeof mc.hasWhisper === 'function' && whisperSupported ? Promise.resolve().then(function () {
        return mc.hasWhisper(profile || selectedVoiceLanguageTag());
      }).catch(function () {
        return false;
      }) : Promise.resolve(false);
      var kokoroCheck = typeof mc.hasKokoro === 'function' ? Promise.resolve().then(function () {
        return mc.hasKokoro();
      }).catch(function () {
        return false;
      }) : Promise.resolve(false);
      Promise.all([whisperCheck, kokoroCheck]).then(function (result) {
        if (request === cacheRead) applyCachedStatus(result[0], result[1], whisperSupported);
      }).catch(function () {});
    }
    function onModuleRegistryChanged() {
      refreshCachedStatus();
    }
    window.addEventListener('alloflow:module-registry-changed', onModuleRegistryChanged);
    // Speech setup can finish a download while this screen stays open behind it.
    var stopWatchingModels = function () {};
    try {
      if (window.AlloFlowVoice && typeof window.AlloFlowVoice.subscribeToVoiceProgress === 'function') {
        stopWatchingModels = window.AlloFlowVoice.subscribeToVoiceProgress(function (progress) {
          if (progress && progress.phase === 'model-loaded') refreshCachedStatus();
        });
      }
    } catch (_) {}
    refreshCachedStatus();
    return function () {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
      window.removeEventListener('alloflow:module-registry-changed', onModuleRegistryChanged);
      if (activeVoiceUnsubRef.current) activeVoiceUnsubRef.current();
      try {
        stopWatchingModels();
      } catch (_) {}
    };
  }, [currentUiLanguage]);
  function updateVoiceSetup(engine, patch) {
    if (!mountedRef.current) return;
    setVoiceSetup(function (previous) {
      if (engine === 'whisper' && previous.language !== currentUiLanguage) return previous;
      var next = Object.assign({}, previous);
      next[engine] = patch;
      return next;
    });
  }
  async function downloadWhisperFromLaunchPad() {
    if (voiceSetup.whisper.phase === 'loading' || voiceSetup.whisper.phase === 'ready' || voiceSetup.whisper.phase === 'unsupported') return;
    var voice = window.AlloFlowVoice;
    if (!voice || typeof voice.preloadWhisper !== 'function') {
      updateVoiceSetup('whisper', {
        phase: 'error',
        unavailable: true
      });
      return;
    }
    var unsubscribe;
    var active = true;
    function release() {
      if (!active) return;
      active = false;
      if (activeVoiceUnsubRef.current === release) activeVoiceUnsubRef.current = null;
      try {
        if (typeof unsubscribe === 'function') unsubscribe();
      } catch (_) {}
    }
    activeVoiceUnsubRef.current = release;
    updateVoiceSetup('whisper', {
      phase: 'loading',
      progress: null
    });
    try {
      if (typeof voice.subscribeToVoiceProgress === 'function') {
        unsubscribe = voice.subscribeToVoiceProgress(function (progress) {
          if (!active || !progress || !/^model-|^transformers-fetch$/.test(String(progress.phase || ''))) return;
          var percent = Number.isFinite(progress.progress) ? Math.max(0, Math.min(100, Math.round(progress.progress))) : null;
          updateVoiceSetup('whisper', {
            phase: 'loading',
            progress: percent
          });
        });
      }
      await voice.preloadWhisper('tiny', {
        lang: selectedVoiceLanguageTag()
      });
      if (active) updateVoiceSetup('whisper', {
        phase: 'ready',
        justDownloaded: true
      });
    } catch (_) {
      if (active) updateVoiceSetup('whisper', {
        phase: 'error'
      });
    } finally {
      release();
    }
  }
  async function downloadKokoroFromLaunchPad() {
    if (voiceSetup.kokoro.phase === 'loading' || voiceSetup.kokoro.phase === 'ready' || voiceSetup.kokoro.phase === 'unsupported') return;
    if (typeof window.__loadKokoroTTS !== 'function') {
      updateVoiceSetup('kokoro', {
        phase: 'error',
        unavailable: true
      });
      return;
    }
    var active = true;
    updateVoiceSetup('kokoro', {
      phase: 'loading',
      progress: null
    });
    try {
      var ready = await window.__loadKokoroTTS(function (progress) {
        if (!active) return;
        var ratio = progress && Number.isFinite(progress.pct) ? progress.pct : null;
        var percent = ratio == null ? null : Math.max(0, Math.min(100, Math.round(ratio <= 1 ? ratio * 100 : ratio)));
        updateVoiceSetup('kokoro', {
          phase: 'loading',
          progress: percent
        });
      });
      if (!ready) throw new Error('Kokoro did not become ready');
      updateVoiceSetup('kokoro', {
        phase: 'ready',
        justDownloaded: true
      });
    } catch (_) {
      updateVoiceSetup('kokoro', {
        phase: 'error'
      });
    } finally {
      active = false;
    }
  }
  var legacyHost = typeof onChooseRole !== 'function';
  var lastRole = null;
  var teacherPrefersFull = false;
  try {
    lastRole = localStorage.getItem('alloflow_last_role');
    teacherPrefersFull = localStorage.getItem('alloflow_teacher_workspace') === 'full';
  } catch (_) {}
  function ensureLessonMapEnabled() {
    try {
      if (localStorage.getItem('alloflow_lesson_map_mode') === 'off') {
        localStorage.setItem('alloflow_lesson_map_mode', 'on');
      }
    } catch (_) {}
  }
  var lastDoorMap = {
    teacher: 'teacher',
    parent: 'family',
    independent: 'adult',
    specialist: 'specialist'
  };
  var lastDoor = lastRole && Object.prototype.hasOwnProperty.call(lastDoorMap, lastRole) ? lastDoorMap[lastRole] : null;
  var cleanClassCode = String(classCode || '').toUpperCase().replace(/[\s-]/g, '');
  var classCodeReady = /^[A-Z0-9]{5}$/.test(cleanClassCode);
  function chooseRole(key, event, options) {
    runLaunchTransition(function () {
      onChooseRole(key, options || {});
    }, event);
  }
  function closeStudentPanel() {
    setStudentOpen(false);
    var button = launchPadRef.current && launchPadRef.current.querySelector('[data-pathway="student"]');
    if (button && button !== document.body && button !== document.documentElement && button.isConnected && typeof button.focus === 'function') button.focus();
  }
  function renderRoleDoor(door) {
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "lp-card",
      "data-pathway": door.key,
      "data-lp-initial-focus": (lastDoor || 'teacher') === door.key ? 'true' : undefined,
      "aria-labelledby": 'launch-pad-' + door.key + '-title',
      "aria-describedby": 'launch-pad-' + door.key + '-desc' + (lastDoor === door.key ? ' launch-pad-' + door.key + '-last' : ''),
      "aria-expanded": door.expanded,
      "aria-controls": door.controls,
      onClick: door.onClick
    }, /*#__PURE__*/React.createElement(LaunchPadIcon, {
      className: "lp-card-icon",
      name: door.icon,
      size: 24
    }), /*#__PURE__*/React.createElement("span", {
      className: "lp-card-title",
      id: 'launch-pad-' + door.key + '-title'
    }, door.title), /*#__PURE__*/React.createElement("span", {
      className: "lp-card-desc",
      id: 'launch-pad-' + door.key + '-desc'
    }, bt(door.description)), lastDoor === door.key && /*#__PURE__*/React.createElement("span", {
      className: "lp-role-last",
      id: 'launch-pad-' + door.key + '-last'
    }, copy('roles.last_time', 'Last time')));
  }
  var fullTitle = copy('launch_pad.full_title', 'Full Workspace');
  var fullDesc = copy('launch_pad.full_desc', 'Use the complete workspace with every tool available.');
  var guidedTitle = copy('launch_pad.guided_title', 'Guided Mode');
  var guidedDesc = copy('launch_pad.guided_desc', 'Follow a recommended path with step-by-step support.');
  var learningToolsTitle = copy('launch_pad.learning_tools_title', 'Learning Tools');
  var learningToolsDesc = copy('launch_pad.learning_tools_desc', 'STEAM Lab, StoryForge, SEL Hub, Research Hub & more - explore, create, investigate, and grow.');
  var educatorToolsTitle = copy('launch_pad.educator_tools_title', 'Educator Tools');
  var educatorToolsDesc = copy('launch_pad.educator_tools_desc_open', 'BehaviorLens, Report Writer, and other professional educator tools.');
  var resumeRoleLabels = {
    teacher: copy('roles.teacher', 'Teacher'),
    parent: copy('launch_pad.door_family', 'Family'),
    independent: copy('launch_pad.learn_independently', 'Learn independently'),
    specialist: copy('launch_pad.professional_tools', 'Professional tools')
  };
  var resumeRoleLabel = resumeWorkspace && Object.prototype.hasOwnProperty.call(resumeRoleLabels, resumeWorkspace.role) && resumeRoleLabels[resumeWorkspace.role];
  var canResumeWorkspace = !!resumeRoleLabel && typeof onResumeWorkspace === 'function';
  // The 'guided' door opens the Lesson Map unless the teacher switched it off (same rule as the host's executeRoleSelect).
  var resumeOpensLessonMap = true;
  try {
    resumeOpensLessonMap = localStorage.getItem('alloflow_lesson_map_mode') !== 'off';
  } catch (_) {}
  var resumeGuidedTitle = resumeOpensLessonMap ? copy('lesson_map.title', 'Lesson Map') : guidedTitle;
  var resumeLabel = resumeRoleLabel + (resumeWorkspace && resumeWorkspace.role === 'teacher' ? ' - ' + (resumeWorkspace.workspace === 'guided' ? resumeGuidedTitle : fullTitle) : '');
  var switchHint = copy('launch_pad.switch_hint', 'You can switch modes later.');
  var bundledPractice = typeof window !== 'undefined' && window._isDesktopBundledApp === true;
  var practiceUrl = bundledPractice ? '/app/packets.html' : 'https://alloflow.dev/packets.html';
  // Use the exact launcher URL prepared by the optional offline service worker.
  var savedPracticeUrl = bundledPractice ? '/app/packets-open.html' : 'https://alloflow.dev/packets-open.html';
  var canReplaceTab = typeof window !== 'undefined' && window.top === window.self && !bundledPractice && !_isCanvasEnv;
  var toggleLaunchPadSpeech = function () {
    if (speakingLpRef.current) {
      stopLaunchPadSpeech();
      return;
    }
    if (isLpGlobalMuted()) {
      stopLaunchPadSpeech();
      return;
    }
    var spoken = legacyHost ? ['AlloFlow.', copy('launch_pad.choice_title', 'How would you like to begin?'), guidedTitle + ': ' + guidedDesc, fullTitle + ': ' + fullDesc, learningToolsTitle + ': ' + learningToolsDesc, educatorToolsTitle + ': ' + educatorToolsDesc].join(' ') : ['AlloFlow.', copy('launch_pad.role_title', 'How will you use AlloFlow today?'), copy('roles.teacher', 'Teacher') + '.', copy('roles.student', 'Student') + '.', copy('launch_pad.door_family', 'Family') + '.', copy('launch_pad.professional_tools', 'Professional tools') + '.', copy('launch_pad.learn_independently', 'Learn independently') + '.'].join(' ');
    try {
      if (typeof window !== 'undefined' && window.AlloSpeechPlayer && typeof window.AlloSpeechPlayer.speak === 'function') {
        speakingLpRef.current = true;
        setIsSpeakingLp(true);
        Promise.resolve(window.AlloSpeechPlayer.speak(spoken, {
          language: currentUiLanguage
        })).catch(function () {
          if (speakingLpRef.current) {
            speakingLpRef.current = false;
            setIsSpeakingLp(false);
          }
        });
        return;
      }
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        var utter = new window.SpeechSynthesisUtterance(spoken);
        if (typeof window.languageToTTSCode === 'function') {
          try {
            var code = window.languageToTTSCode(currentUiLanguage);
            if (code) utter.lang = code;
          } catch (_) {}
        }
        speakingLpRef.current = true;
        spokeLpViaSynthRef.current = true;
        setIsSpeakingLp(true);
        utter.onend = function () {
          spokeLpViaSynthRef.current = false;
          speakingLpRef.current = false;
          setIsSpeakingLp(false);
        };
        utter.onerror = function () {
          spokeLpViaSynthRef.current = false;
          speakingLpRef.current = false;
          setIsSpeakingLp(false);
        };
        (function (_u) {
          try {
            if (typeof window !== "undefined") {
              if (typeof window.__alloIsGlobalMuted === "function" && window.__alloIsGlobalMuted() || window._alloGlobalMute === true || window._alloGlobalMuted === true || window.__alloFlowMuted === true || window.__alloSoundMuted === true || typeof window.__alloIsTtsOff === "function" && window.__alloIsTtsOff() || typeof window.__alloIsTtsDisabled === "function" && window.__alloIsTtsDisabled()) {
                try {
                  if (_u && typeof _u.onend === "function") _u.onend();
                } catch (_) {}
                return;
              }
              try {
                var _rc = window.localStorage && window.localStorage.getItem("alloflow_ai_config");
                if (_rc) {
                  var _pc = JSON.parse(_rc, function (k, v) {
                    return k === "__proto__" || k === "constructor" || k === "prototype" ? undefined : v;
                  });
                  if (_pc && _pc.ttsProvider === "off") {
                    try {
                      if (_u && typeof _u.onend === "function") _u.onend();
                    } catch (_) {}
                    return;
                  }
                }
              } catch (_) {}
              if (_u) {
                if (!_u.lang || !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(String(_u.lang))) {
                  var _dl = typeof document !== "undefined" && document.documentElement && document.documentElement.lang || "en";
                  _u.lang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(_dl) ? _dl : "en";
                }
                if (typeof window.__alloVoiceVolume === "number" && isFinite(window.__alloVoiceVolume)) _u.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume));
                if (typeof window.__alloPlaybackRate === "number" && isFinite(window.__alloPlaybackRate) && window.__alloPlaybackRate > 0) _u.rate = Math.max(0.5, Math.min(2, window.__alloPlaybackRate));
              }
            }
          } catch (_) {}
          window.speechSynthesis.speak(_u);
        })(utter);
      }
    } catch (_) {
      spokeLpViaSynthRef.current = false;
      speakingLpRef.current = false;
      setIsSpeakingLp(false);
    }
  };
  var voiceAccessStarting = !voiceAccessActive && micPermissionStatus === 'requesting';
  var voiceAccessDenied = !voiceAccessActive && micPermissionStatus === 'denied';
  var voiceAccessButtonText = voiceAccessActive ? copy('launch_pad.voice_access_active', 'Voice Access Active') : voiceAccessStarting ? copy('launch_pad.voice_access_starting', 'Starting Voice Access...') : voiceAccessDenied ? copy('launch_pad.voice_access_retry', 'Retry Voice Access') : copy('launch_pad.voice_access_enable', 'Enable Voice Access');
  var voiceAccessStatusText = voiceAccessActive ? copy('launch_pad.voice_access_active_status', 'Voice Access is active. Continuous voice command listening is on.') : voiceAccessStarting ? copy('launch_pad.voice_access_starting_status', 'Starting Voice Access. Complete the browser or operating system microphone prompt if it appears.') : voiceAccessDenied ? copy('launch_pad.voice_access_denied_status', 'Voice Access could not start because microphone access was denied. You can retry after allowing it in your browser or operating system settings.') : micPermissionStatus === 'granted' ? copy('launch_pad.voice_access_ready_status', 'Microphone permission is ready, but Voice Access is not currently listening.') : '';
  function handleEnableVoiceAccess() {
    if (voiceAccessActive || voiceAccessStarting) return;
    if (typeof enableVoiceAccess === 'function') {
      enableVoiceAccess();
      return;
    }
    // Compatibility for hosts that have not yet wired the global voice loop.
    // This path requests permission only and never creates a second recognizer.
    if (typeof requestMicPermission === 'function') requestMicPermission();
  }
  // Compact language switcher state (LanguageContext is mirrored to window.AlloLanguageContext at AlloFlowANTI.txt:1583)
  var _langMenu = useState(false);
  var langMenuOpen = _langMenu[0];
  var setLangMenuOpen = _langMenu[1];
  var langTriggerRef = React.useRef(null);
  var langListRef = React.useRef(null);
  var closeLanguageMenu = function () {
    setLangMenuOpen(false);
    if (typeof window !== 'undefined') {
      scheduleTimer(function () {
        if (!mountedRef.current) return;
        var trigger = langTriggerRef.current;
        if (trigger && trigger !== document.body && trigger !== document.documentElement && trigger.isConnected && typeof trigger.focus === 'function') {
          trigger.focus();
        }
      }, 0);
    }
  };
  // Dynamically loaded from the language pack manifest so the list stays in
  // sync with what's actually deployed. The local copy comes first so the
  // bundled app does not lose languages when it is offline or the CDN is down.
  // Mirrors the pattern in ui_language_selector_module.js.
  var FALLBACK_LANGUAGE_OPTIONS = [{
    value: "English",
    endonym: "English"
  }, {
    value: "Acholi",
    endonym: "Leb Acholi",
    provenance: "partial-draft"
  }, {
    value: "Amharic",
    endonym: "\u12a0\u121b\u122d\u129b",
    provenance: "ai-drafted"
  }, {
    value: "Arabic",
    endonym: "\u0627\u0644\u0639\u0631\u0628\u064a\u0629",
    provenance: "ai-drafted"
  }, {
    value: "Bengali",
    endonym: "\u09ac\u09be\u0982\u09b2\u09be",
    provenance: "ai-drafted"
  }, {
    value: "Burmese",
    endonym: "\u1019\u103c\u1014\u103a\u1019\u102c",
    provenance: "ai-drafted"
  }, {
    value: "Chin (Falam)",
    endonym: "Laiholh (Falam)",
    provenance: "partial-draft"
  }, {
    value: "Chin (Hakha)",
    endonym: "Laiholh (Hakha)",
    provenance: "partial-draft"
  }, {
    value: "Chinese (Simplified)",
    endonym: "\u7b80\u4f53\u4e2d\u6587",
    provenance: "ai-drafted"
  }, {
    value: "Chinese (Traditional)",
    endonym: "\u7e41\u9ad4\u4e2d\u6587",
    provenance: "ai-drafted"
  }, {
    value: "Dari",
    endonym: "\u062f\u0631\u06cc",
    provenance: "ai-drafted"
  }, {
    value: "Dutch",
    endonym: "Nederlands",
    provenance: "ai-drafted"
  }, {
    value: "Esperanto",
    endonym: "Esperanto",
    provenance: "ai-drafted"
  }, {
    value: "Farsi",
    endonym: "\u0641\u0627\u0631\u0633\u06cc",
    provenance: "ai-drafted"
  }, {
    value: "French",
    endonym: "Fran\u00e7ais",
    provenance: "ai-drafted"
  }, {
    value: "French (Canadian)",
    endonym: "Fran\u00e7ais (Canada)",
    provenance: "ai-drafted"
  }, {
    value: "German",
    endonym: "Deutsch",
    provenance: "ai-drafted"
  }, {
    value: "Greek",
    endonym: "\u0395\u03bb\u03bb\u03b7\u03bd\u03b9\u03ba\u03ac",
    provenance: "ai-drafted"
  }, {
    value: "Gujarati",
    endonym: "\u0a97\u0ac1\u0a9c\u0ab0\u0abe\u0aa4\u0ac0",
    provenance: "ai-drafted"
  }, {
    value: "Haitian Creole",
    endonym: "Krey\u00f2l Ayisyen",
    provenance: "ai-drafted"
  }, {
    value: "Hausa",
    endonym: "Hausa",
    provenance: "ai-drafted"
  }, {
    value: "Hebrew",
    endonym: "\u05e2\u05d1\u05e8\u05d9\u05ea",
    provenance: "ai-drafted"
  }, {
    value: "Hindi",
    endonym: "\u0939\u093f\u0928\u094d\u0926\u0940",
    provenance: "ai-drafted"
  }, {
    value: "Hmong",
    endonym: "Hmoob",
    provenance: "ai-drafted"
  }, {
    value: "Igbo",
    endonym: "Igbo",
    provenance: "ai-drafted"
  }, {
    value: "Indonesian",
    endonym: "Bahasa Indonesia",
    provenance: "ai-drafted"
  }, {
    value: "Italian",
    endonym: "Italiano",
    provenance: "ai-drafted"
  }, {
    value: "Japanese",
    endonym: "\u65e5\u672c\u8a9e",
    provenance: "ai-drafted"
  }, {
    value: "Kannada",
    endonym: "\u0c95\u0ca8\u0ccd\u0ca8\u0ca1",
    provenance: "ai-drafted"
  }, {
    value: "Karen",
    endonym: "\u1000\u100a\u102e\u1000\u103b\u102d\u102c\u103a",
    provenance: "partial-draft"
  }, {
    value: "Khmer",
    endonym: "\u1797\u17b6\u179f\u17b6\u1781\u17d2\u1798\u17c2\u179a",
    provenance: "ai-drafted"
  }, {
    value: "Kinyarwanda",
    endonym: "Ikinyarwanda",
    provenance: "ai-drafted"
  }, {
    value: "Kirundi",
    endonym: "Ikirundi",
    provenance: "ai-drafted"
  }, {
    value: "Korean",
    endonym: "\ud55c\uad6d\uc5b4",
    provenance: "ai-drafted"
  }, {
    value: "Lao",
    endonym: "\u0e9e\u0eb2\u0eaa\u0eb2\u0ea5\u0eb2\u0ea7",
    provenance: "ai-drafted"
  }, {
    value: "Latin",
    endonym: "Latina",
    provenance: "ai-drafted"
  }, {
    value: "Lingala",
    endonym: "Ling\u00e1la",
    provenance: "partial-draft"
  }, {
    value: "Maay Maay",
    endonym: "Af-Maay",
    provenance: "english-passthrough"
  }, {
    value: "Malayalam",
    endonym: "\u0d2e\u0d32\u0d2f\u0d3e\u0d33\u0d02",
    provenance: "ai-drafted"
  }, {
    value: "Marathi",
    endonym: "\u092e\u0930\u093e\u0920\u0940",
    provenance: "ai-drafted"
  }, {
    value: "Marshallese",
    endonym: "Kajin \u1e42aje\u1e37",
    provenance: "partial-draft"
  }, {
    value: "Nepali",
    endonym: "\u0928\u0947\u092a\u093e\u0932\u0940",
    provenance: "ai-drafted"
  }, {
    value: "Pashto",
    endonym: "\u067e\u069a\u062a\u0648",
    provenance: "ai-drafted"
  }, {
    value: "Polish",
    endonym: "Polski",
    provenance: "ai-drafted"
  }, {
    value: "Portuguese (Angola)",
    endonym: "Portugu\u00eas (Angola)",
    provenance: "ai-drafted"
  }, {
    value: "Portuguese (Brazil)",
    endonym: "Portugu\u00eas (Brasil)",
    provenance: "ai-drafted"
  }, {
    value: "Portuguese (Portugal)",
    endonym: "Portugu\u00eas (Portugal)",
    provenance: "ai-drafted"
  }, {
    value: "Punjabi",
    endonym: "\u0a2a\u0a70\u0a1c\u0a3e\u0a2c\u0a40",
    provenance: "ai-drafted"
  }, {
    value: "Romanian",
    endonym: "Rom\u00e2n\u0103",
    provenance: "ai-drafted"
  }, {
    value: "Russian",
    endonym: "\u0420\u0443\u0441\u0441\u043a\u0438\u0439",
    provenance: "ai-drafted"
  }, {
    value: "Somali",
    endonym: "Soomaali",
    provenance: "ai-drafted"
  }, {
    value: "Spanish (Castilian)",
    endonym: "Espa\u00f1ol (Espa\u00f1a)",
    provenance: "ai-drafted"
  }, {
    value: "Spanish (Latin America)",
    endonym: "Espa\u00f1ol (Latinoam\u00e9rica)",
    provenance: "ai-drafted"
  }, {
    value: "Swahili",
    endonym: "Kiswahili",
    provenance: "ai-drafted"
  }, {
    value: "Tagalog",
    endonym: "Tagalog",
    provenance: "ai-drafted"
  }, {
    value: "Tamil",
    endonym: "\u0ba4\u0bae\u0bbf\u0bb4\u0bcd",
    provenance: "ai-drafted"
  }, {
    value: "Telugu",
    endonym: "\u0c24\u0c46\u0c32\u0c41\u0c17\u0c41",
    provenance: "ai-drafted"
  }, {
    value: "Thai",
    endonym: "\u0e20\u0e32\u0e29\u0e32\u0e44\u0e17\u0e22",
    provenance: "ai-drafted"
  }, {
    value: "Tigrinya",
    endonym: "\u1275\u130d\u122d\u129b",
    provenance: "ai-drafted"
  }, {
    value: "Turkish",
    endonym: "T\u00fcrk\u00e7e",
    provenance: "ai-drafted"
  }, {
    value: "Ukrainian",
    endonym: "\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430",
    provenance: "ai-drafted"
  }, {
    value: "Urdu",
    endonym: "\u0627\u0631\u062f\u0648",
    provenance: "ai-drafted"
  }, {
    value: "Vietnamese",
    endonym: "Ti\u1ebfng Vi\u1ec7t",
    provenance: "ai-drafted"
  }, {
    value: "Yoruba",
    endonym: "Yor\u00f9b\u00e1",
    provenance: "ai-drafted"
  }];
  var _deployedLangs = useState(FALLBACK_LANGUAGE_OPTIONS);
  var LAUNCH_PAD_LANGS = _deployedLangs[0];
  var setLaunchPadLangs = _deployedLangs[1];
  React.useEffect(function () {
    var cancelled = false;
    var activeCtrl = null;
    var urls = window.__alloOfflineOnly === true ? ['./lang/manifest.json'] : ['./lang/manifest.json', 'https://alloflow-cdn.pages.dev/lang/manifest.json', 'https://raw.githubusercontent.com/Apomera/AlloFlow/main/lang/manifest.json'];
    (async function () {
      for (var i = 0; i < urls.length; i++) {
        if (cancelled) return;
        var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        activeCtrl = ctrl;
        var timer = ctrl ? setTimeout(function () {
          ctrl.abort();
        }, 8000) : null;
        try {
          var r = await fetch(urls[i], ctrl ? {
            cache: 'no-cache',
            signal: ctrl.signal
          } : {
            cache: 'no-cache'
          });
          if (!r.ok) continue;
          var m = await r.json();
          if (m && Array.isArray(m.available)) {
            // A stale or filtered manifest must not remove languages bundled
            // with the app. Review warnings apply to this UI, including offline.
            const options = new Map(FALLBACK_LANGUAGE_OPTIONS.map(entry => [entry.value.toLowerCase(), entry]));
            const seen = new Set();
            for (const entry of m.available) {
              if (typeof entry?.display !== 'string') continue;
              const display = entry.display.trim().slice(0, 200);
              const id = display.toLowerCase();
              if (!id || id === 'english' || id === 'custom' || seen.has(id)) continue;
              seen.add(id);
              const known = options.get(id);
              const endonym = typeof entry.endonym === 'string' && entry.endonym.trim().slice(0, 200);
              const provenance = entry.provenance === 'needs-repair' ? entry.provenance : known && known.provenance !== 'ai-drafted' ? known.provenance : typeof entry.provenance === 'string' ? entry.provenance : 'ai-drafted';
              options.set(id, {
                value: known?.value || display,
                endonym: endonym || known?.endonym || display,
                provenance
              });
            }
            if (!seen.size) continue;
            options.delete('english');
            const displays = Array.from(options.values()).sort((a, b) => a.value.localeCompare(b.value, 'en'));
            const ordered = [FALLBACK_LANGUAGE_OPTIONS[0]].concat(displays);
            if (!cancelled) setLaunchPadLangs(ordered);
            return;
          }
        } catch (_) {/* try next URL */} finally {
          if (timer !== null) clearTimeout(timer);
          if (activeCtrl === ctrl) activeCtrl = null;
        }
      }
    })();
    return function () {
      cancelled = true;
      if (activeCtrl) {
        try {
          activeCtrl.abort();
        } catch (_) {}
      }
    };
  }, []);
  React.useEffect(function () {
    if (typeof document === 'undefined') return;
    var root = launchPadRef.current;
    if (!root) return;
    var previousActive = document.activeElement;
    var siblings = root.parentElement ? Array.prototype.slice.call(root.parentElement.children).filter(function (child) {
      return child !== root;
    }) : [];
    var previousState = siblings.map(function (element) {
      return {
        element: element,
        ariaHidden: element.getAttribute('aria-hidden'),
        inert: element.hasAttribute('inert')
      };
    });
    // The launch pad is a full-screen pathway chooser. Keep the workspace
    // behind it out of the focus order and accessibility tree while it is up.
    siblings.forEach(function (element) {
      element.setAttribute('inert', '');
      element.setAttribute('aria-hidden', 'true');
    });
    var isVisibleFocusable = function (el) {
      if (!el || el.disabled) return false;
      if (el.closest('[inert], [hidden], [aria-hidden="true"]')) return false;
      var closedDetails = el.closest('details:not([open])');
      if (closedDetails && !(el.tagName === 'SUMMARY' && el.parentElement === closedDetails)) return false;
      var cs = typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' ? window.getComputedStyle(el) : null;
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
      var hasLayout = typeof root.getBoundingClientRect === 'function' && (root.getBoundingClientRect().width > 0 || root.getBoundingClientRect().height > 0);
      if (hasLayout && typeof el.getClientRects === 'function' && el.getClientRects().length === 0) return false;
      return true;
    };
    var preferredFocus = Array.prototype.find.call(root.querySelectorAll('[data-lp-initial-focus="true"]'), isVisibleFocusable);
    var focusTarget = preferredFocus || Array.prototype.find.call(root.querySelectorAll('button:not([disabled]), summary, [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])'), isVisibleFocusable);
    if (focusTarget && typeof focusTarget.focus === 'function') focusTarget.focus();
    return function () {
      previousState.forEach(function (state) {
        if (state.inert) state.element.setAttribute('inert', '');else state.element.removeAttribute('inert');
        if (state.ariaHidden === null) state.element.removeAttribute('aria-hidden');else state.element.setAttribute('aria-hidden', state.ariaHidden);
      });
      if (previousActive && previousActive !== document.body && previousActive !== document.documentElement && previousActive.isConnected && typeof previousActive.focus === 'function') {
        previousActive.focus();
      }
    };
  }, []);
  React.useEffect(function () {
    if (!studentOpen || !classCodeRef.current) return;
    var field = classCodeRef.current;
    var panel = field.closest('.lp-student-panel');
    if (panel && panel.scrollIntoView) {
      panel.scrollIntoView({
        block: panel.offsetHeight > launchPadRef.current.clientHeight ? 'start' : 'nearest'
      });
    }
    field.focus();
    var viewport = window.visualViewport;
    function keepCodeVisible() {
      var pad = launchPadRef.current;
      if (!pad || document.activeElement !== field) return;
      var bounds = field.getBoundingClientRect();
      var top = viewport ? viewport.offsetTop : 0;
      var bottom = top + (viewport ? viewport.height : window.innerHeight);
      if (bounds.bottom > bottom) pad.scrollTop += bounds.bottom - bottom + 12;else if (bounds.top < top) pad.scrollTop -= top - bounds.top + 12;
    }
    window.addEventListener('resize', keepCodeVisible);
    if (viewport) viewport.addEventListener('resize', keepCodeVisible);
    return function () {
      window.removeEventListener('resize', keepCodeVisible);
      if (viewport) viewport.removeEventListener('resize', keepCodeVisible);
    };
  }, [studentOpen]);
  // Always show both names when they differ, matching the header picker. The
  // separator avoids nested parentheses for regional language variants.
  var LP_PROVENANCE_SUFFIX = {
    'english-passthrough': " " + copy("launch_pad.ui.english_text_not_yet_translated", "[English text, not yet translated]"),
    'partial-draft': " " + copy("launch_pad.ui.partial_draft_needs_a_native_reviewer", "[partial draft, needs a native reviewer]"),
    'needs-repair': " " + copy("launch_pad.ui.known_errors_needs_a_native_reviewer", "[known errors, needs a native reviewer]")
  };
  function lpLangLabel(entry) {
    if (!entry) return '';
    var endonym = entry.endonym || entry.value;
    var suffix = Object.prototype.hasOwnProperty.call(LP_PROVENANCE_SUFFIX, entry.provenance) ? LP_PROVENANCE_SUFFIX[entry.provenance] : '';
    if (endonym === entry.value) return entry.value + suffix;
    return endonym + ' — ' + entry.value + suffix;
  }
  function lpCurrentLabel() {
    for (var i = 0; i < LAUNCH_PAD_LANGS.length; i++) {
      if (LAUNCH_PAD_LANGS[i] && LAUNCH_PAD_LANGS[i].value === currentUiLanguage) {
        return lpLangLabel(LAUNCH_PAD_LANGS[i]);
      }
    }
    return currentUiLanguage;
  }
  function lpNativeName(entry) {
    var code;
    try {
      code = window.AlloFlowLang?.bcp47Full?.(entry.value);
    } catch (_) {}
    return /*#__PURE__*/React.createElement("bdi", {
      dir: "auto",
      lang: entry.value !== 'English' && code === 'en-US' ? undefined : code
    }, entry.endonym || entry.value);
  }
  function lpLanguageOption(entry) {
    return /*#__PURE__*/React.createElement(React.Fragment, null, lpNativeName(entry), entry.endonym !== entry.value && /*#__PURE__*/React.createElement(React.Fragment, null, " — ", /*#__PURE__*/React.createElement("bdi", {
      lang: "en",
      dir: "ltr"
    }, entry.value)), Object.prototype.hasOwnProperty.call(LP_PROVENANCE_SUFFIX, entry.provenance) && /*#__PURE__*/React.createElement("span", null, LP_PROVENANCE_SUFFIX[entry.provenance]));
  }
  React.useEffect(function () {
    if (!langMenuOpen || typeof document === 'undefined') return;
    var list = langListRef.current;
    var trapStack = window.__alloFocusTrapStack || (window.__alloFocusTrapStack = []);
    var trap = {
      root: list
    };
    trapStack.push(trap);
    var isTopTrap = function () {
      return trapStack[trapStack.length - 1] === trap;
    };
    var selectedButton = list && list.querySelector('button[aria-pressed="true"]');
    var firstButton = list && list.querySelector('button:not([disabled])');
    var focusTarget = selectedButton || firstButton;
    if (focusTarget) focusTarget.focus();
    var handleLanguageKeyDown = function (event) {
      if (event.defaultPrevented || event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229 || event.nativeEvent?.keyCode === 229) return;
      if (!isTopTrap()) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeLanguageMenu();
        return;
      }
      var listEl = langListRef.current;
      if (!listEl) return;
      var items = Array.prototype.slice.call(listEl.querySelectorAll('button:not([disabled])'));
      if (!items.length) return;
      var currentIdx = items.indexOf(document.activeElement);
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        items[currentIdx < 0 ? 0 : (currentIdx + 1) % items.length].focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        items[currentIdx <= 0 ? items.length - 1 : currentIdx - 1].focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        items[0].focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        items[items.length - 1].focus();
      } else if (event.key === 'Tab') {
        event.preventDefault();
        if (event.shiftKey) {
          items[currentIdx <= 0 ? items.length - 1 : currentIdx - 1].focus();
        } else {
          items[currentIdx < 0 ? 0 : (currentIdx + 1) % items.length].focus();
        }
      }
    };
    document.addEventListener('keydown', handleLanguageKeyDown);
    return function () {
      document.removeEventListener('keydown', handleLanguageKeyDown);
      var idx = trapStack.indexOf(trap);
      if (idx !== -1) trapStack.splice(idx, 1);
    };
  }, [langMenuOpen]);
  React.useEffect(function () {
    if (typeof document === 'undefined') return;
    var body = document.body;
    var html = document.documentElement;
    if (!body || !html) return;
    // Ref-counted shared body & html scroll locks: save/restore without ref-counting
    // strands the page at overflow:hidden when two modules interleave open/close non-LIFO.
    var scrollLock = window.__alloScrollLockState || (window.__alloScrollLockState = {
      count: 0,
      prev: ''
    });
    if (++scrollLock.count === 1) {
      scrollLock.prev = body.style.overflow;
      body.style.overflow = 'hidden';
    }
    var htmlLock = window.__alloHtmlScrollLockState || (window.__alloHtmlScrollLockState = {
      count: 0,
      prev: ''
    });
    if (++htmlLock.count === 1) {
      htmlLock.prev = html.style.overflow;
      html.style.overflow = 'hidden';
    }
    body.classList.add('alloflow-launchpad-active');
    return function () {
      body.classList.remove('alloflow-launchpad-active');
      scrollLock.count = Math.max(0, scrollLock.count - 1);
      if (scrollLock.count === 0) body.style.overflow = scrollLock.prev;
      htmlLock.count = Math.max(0, htmlLock.count - 1);
      if (htmlLock.count === 0) html.style.overflow = htmlLock.prev;
    };
  }, []);
  function LaunchPadIcon(iconProps) {
    var IconComponent = window.AlloIcons && window.AlloIcons[iconProps.name];
    if (IconComponent) {
      return /*#__PURE__*/React.createElement(IconComponent, {
        className: iconProps.className || '',
        size: iconProps.size || 22,
        strokeWidth: iconProps.strokeWidth || 1.9,
        "aria-hidden": "true",
        focusable: "false"
      });
    }
    return /*#__PURE__*/React.createElement("span", {
      className: iconProps.className || '',
      "aria-hidden": "true"
    }, iconProps.fallback || '\u25c7');
  }
  return /*#__PURE__*/React.createElement("div", {
    ref: launchPadRef,
    className: "lp-root",
    "data-alloflow-launch-pad": "true",
    "data-help-key": "launch_pad_workspace",
    role: "region",
    "aria-label": copy("launch_pad.ui.choose_how_to_use_alloflow", "Choose how to use AlloFlow"),
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 2147483000,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      backgroundColor: '#080d1d',
      animation: 'lpEnter .28s ease-out',
      overflowY: 'auto',
      overflowX: 'hidden',
      boxSizing: 'border-box'
    }
  }, /*#__PURE__*/React.createElement("style", null, `
            @keyframes lpEnter { from { opacity: 0; } to { opacity: 1; } }
            body.alloflow-launchpad-active #allo-err-badge { display: none !important; }
            .lp-root { justify-content: flex-start; padding: 88px 0 42px; isolation: isolate; color-scheme: dark; }
            .lp-root { background: radial-gradient(circle at 14% 0%, rgba(99,102,241,.18), transparent 34%), radial-gradient(circle at 88% 8%, rgba(14,165,233,.11), transparent 30%), linear-gradient(155deg, #080b16 0%, #0d1324 48%, #10182b 100%); }
            .lp-root { font-family: var(--allo-reader-font-family, Inter, ui-sans-serif, system-ui, sans-serif); }
            .lp-root .allo-reading-settings { z-index: 2147483005; }
            .lp-root *, .lp-root *::before, .lp-root *::after { box-sizing: border-box; }
            .lp-shell { width: min(760px, 100%); padding: 0 24px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 28px; }
            .lp-utility-bar { position: absolute; top: 18px; inset-inline-end: 20px; z-index: 2147483001; display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 8px; }
            .lp-utility-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; min-width: 44px; padding: 8px 11px; border: 1px solid rgba(148,163,184,.22); border-radius: 11px; background: rgba(15,23,42,.76); color: #dbe4f3; font: inherit; font-size: 0.75rem; font-weight: 700; cursor: pointer; backdrop-filter: blur(16px); transition: background .18s ease, border-color .18s ease, color .18s ease; }
            .lp-utility-btn:hover:not([disabled]) { background: rgba(30,41,67,.96); border-color: rgba(165,180,252,.42); color: #ffffff; }
            .lp-utility-btn[aria-pressed="true"] { background: #3730a3; border-color: #c7d2fe; color: #ffffff; }
            .lp-utility-btn:focus-visible { outline: 3px solid #facc15; outline-offset: 3px; }
            .lp-lang-switcher { position: relative; min-width: 0; }
            .lp-lang-item, .lp-download-button, .lp-utility-btn, .lp-voice-option-title { overflow-wrap: anywhere; white-space: normal; }
            .lp-lang-notice { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 12px 16px; border: 1px solid #64748b; border-radius: 12px; color: #f1f5f9; background: #1e293b; font-size: 0.875rem; line-height: 1.5; }
            .lp-lang-notice > span { flex: 1 1 16rem; overflow-wrap: anywhere; }
            .lp-logo-block { text-align: center; }
            .lp-brand-mark { width: 64px; height: 64px; margin: 0 auto 15px; display: block; padding: 3px; border: 0; border-radius: 19px; object-fit: cover; background: linear-gradient(145deg, rgba(253,230,138,.9), rgba(129,140,248,.78) 58%, rgba(56,189,248,.7)); box-shadow: 0 0 0 1px rgba(255,255,255,.16), 0 18px 38px rgba(2,6,23,.42); }
            .lp-voice-setup { width: 100%; }
            .lp-launch-footer { padding-top: 2px; }
            .lp-report-problem { display: block; min-height: 44px; margin: 6px auto 0; padding: 10px 14px; border: 0; border-radius: 8px; background: transparent; color: #cbd5e1; font-family: inherit; font-size: 0.75rem; font-weight: 600; line-height: 1.5; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
            .lp-report-problem:focus-visible { outline: 3px solid #facc15; outline-offset: 3px; }
            .lp-section-intro { display: grid; gap: 7px; margin-bottom: 14px; }
            .lp-eyebrow { margin: 0; color: #a5b4fc; font-size: 0.6875rem; font-weight: 850; letter-spacing: 1.45px; text-transform: uppercase; }
            .lp-section-title { margin: 0; color: #f8fafc; font-size: clamp(1.25rem, 3vw, 1.5625rem); line-height: 1.2; font-weight: 820; letter-spacing: -.45px; }
            .lp-section-copy { margin: 0; color: #aebbd2; font-size: 0.75rem; line-height: 1.55; }
            .lp-mode-grid, .lp-direct-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
            .lp-card { appearance: none; width: 100%; min-height: 44px; font: inherit; color: inherit; text-align: start; background: rgba(20,29,49,.92); border: 1px solid rgba(148,163,184,.22); border-radius: 18px; cursor: pointer; transition: transform .18s ease, background .18s ease, border-color .18s ease, box-shadow .18s ease; position: relative; overflow: hidden; box-shadow: inset 0 1px 0 rgba(255,255,255,.055), 0 14px 36px rgba(2,6,23,.2); }
            .lp-card::before { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; border-top: 1px solid rgba(255,255,255,.06); }
            .lp-card::after { content: '→'; position: absolute; inset-inline-end: 20px; top: 50%; transform: translateY(-50%); color: #cbd5e1; font-size: 1.125rem; transition: transform .18s ease, color .18s ease; }
            [dir="rtl"] .lp-card::after { content: '←'; }
            .lp-mode-grid .lp-card { min-height: 178px; padding-block: 24px 22px; padding-inline: 22px 54px; }
            .lp-mode-grid .lp-card[data-emphasis="recommended"] { background: linear-gradient(145deg, rgba(55,48,163,.86), rgba(30,41,82,.96)); border-color: rgba(165,180,252,.62); box-shadow: inset 0 1px 0 rgba(255,255,255,.13), 0 18px 46px rgba(49,46,129,.28); }
            .lp-direct-grid .lp-card { min-height: 104px; padding-block: 18px; padding-inline: 18px 50px; display: grid; grid-template-columns: 42px minmax(0, 1fr); align-items: center; gap: 13px; box-shadow: inset 0 1px 0 rgba(255,255,255,.045), 0 10px 26px rgba(2,6,23,.15); }
            .lp-card-icon { display: inline-grid; place-items: center; width: 42px; height: 42px; border: 1px solid rgba(165,180,252,.24); border-radius: 13px; color: #c7d2fe; background: rgba(99,102,241,.14); box-shadow: inset 0 1px 0 rgba(255,255,255,.07), 0 8px 18px rgba(2,6,23,.14); transition: transform .18s ease, border-color .18s ease, background .18s ease, box-shadow .18s ease; }
            .lp-mode-grid .lp-card-icon { width: 46px; height: 46px; margin-bottom: 18px; border-radius: 14px; }
            .lp-card[data-emphasis="recommended"] .lp-card-icon { color: #fff7d6; border-color: rgba(253,230,138,.33); background: rgba(253,230,138,.12); }
            .lp-card[data-pathway="full"] .lp-card-icon { color: #bae6fd; border-color: rgba(125,211,252,.3); background: rgba(14,165,233,.11); }
            .lp-card[data-pathway="learning"] .lp-card-icon { color: #a7f3d0; border-color: rgba(110,231,183,.3); background: rgba(16,185,129,.11); }
            .lp-card[data-pathway="educator"] .lp-card-icon { color: #ddd6fe; border-color: rgba(196,181,253,.3); background: rgba(139,92,246,.11); }
            .lp-card-title { display: block; color: #f8fafc; font-size: 1.0625rem; font-weight: 820; line-height: 1.25; letter-spacing: -.2px; }
            .lp-card-desc { display: block; color: #c3cede; font-size: 12px; font-size: 0.75rem; line-height: 1.55; margin-top: 6px; }
            .lp-direct-copy { min-width: 0; padding-inline-end: 4px; }
            .lp-badge { display: inline-flex; align-items: center; gap: 4px; background: linear-gradient(135deg, #4f46e5, #3730a3); color: white; font-size: 0.6875rem; font-weight: 800; padding: 5px 9px; border: 1px solid rgba(255,255,255,.18); border-radius: 999px; text-transform: uppercase; letter-spacing: 1.1px; box-shadow: 0 4px 14px rgba(15,23,42,.2); }
            .lp-mode-badge { position: absolute; top: 14px; inset-inline-end: 14px; }
            .lp-role-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
            .lp-role-cell { min-width: 0; display: grid; align-content: start; }
            .lp-role-grid .lp-card { display: grid; grid-template-columns: 42px minmax(0, 1fr); align-content: center; column-gap: 12px; min-height: 136px; padding-block: 16px; padding-inline: 16px 40px; border-radius: 14px; }
            .lp-role-grid .lp-card-icon { grid-column: 1; grid-row: 1 / span 2; }
            .lp-role-grid .lp-card-desc, .lp-role-grid .lp-role-last { grid-column: 2; }
            .lp-role-grid .lp-card::after { inset-inline-end: 14px; }
            .lp-role-brand { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 12px; }
            .lp-role-brand .lp-brand-mark { width: 50px; height: 50px; border-radius: 14px; margin: 0; }
            .lp-role-brand h1 { margin: 0 !important; }
            .lp-role-grid .lp-card-title, .lp-role-grid .lp-card-desc { letter-spacing: 0; overflow-wrap: anywhere; }
            .lp-role-grid .lp-card[data-pathway="teacher"] .lp-card-icon { color: #fef08a; border-color: #a16207; background: #422006; }
            .lp-role-grid .lp-card[data-pathway="student"] .lp-card-icon { color: #a7f3d0; border-color: #047857; background: #022c22; }
            .lp-role-grid .lp-card[data-pathway="family"] .lp-card-icon { color: #fbcfe8; border-color: #be185d; background: #500724; }
            .lp-role-grid .lp-card[data-pathway="specialist"] .lp-card-icon { color: #bae6fd; border-color: #0369a1; background: #082f49; }
            .lp-role-last { display: block; margin-top: 8px; color: #a7f3d0; font-size: 0.75rem; font-weight: 700; }
            .lp-role-link { appearance: none; min-height: 44px; padding: 8px 2px; border: 0; background: transparent; color: #c7d2fe; font: inherit; font-size: 0.75rem; font-weight: 700; text-align: start; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
            .lp-role-link:focus-visible, .lp-code-input:focus-visible { outline: 3px solid #facc15; outline-offset: 3px; }
            .lp-independent-entry { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
            .lp-student-panel { grid-column: 1 / -1; min-width: 0; padding: 14px 0; border-block: 1px solid #475569; }
            .lp-student-options { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 20px; }
            .lp-student-option { min-width: 0; display: grid; align-content: start; gap: 8px; margin: 0; }
            .lp-student-option label, .lp-student-option h3 { margin: 0; font-size: 0.875rem; color: #f8fafc; font-weight: 750; }
            .lp-student-option p { margin: 0; color: #c3cede; font-size: 0.75rem; line-height: 1.5; }
            .lp-student-option .lp-download-button { justify-self: start; }
            .lp-code-row { display: flex; flex-wrap: wrap; gap: 8px; }
            .lp-code-input { flex: 1 1 100px; width: 100px; min-width: 0; min-height: 44px; padding: 8px 10px; border: 1px solid #94a3b8; border-radius: 8px; background: #111827; color: white; font: inherit; font-size: 1.125rem; letter-spacing: 0; text-transform: uppercase; }
            .lp-code-input::placeholder { color: #cbd5e1; }
            .lp-resume { display: grid; gap: 4px; width: 100%; min-height: 64px; margin-bottom: 16px; padding: 12px 14px; border: 1px solid #059669; border-radius: 8px; background: #064e3b; color: #ecfdf5; font: inherit; font-size: 0.875rem; font-weight: 750; text-align: start; cursor: pointer; }
            .lp-resume span { color: #a7f3d0; font-size: 0.75rem; font-weight: 500; }
            .lp-resume:focus-visible { outline: 3px solid #facc15; outline-offset: 3px; }
            @media (hover: hover) {
              .lp-card:hover { transform: translateY(-2px); background: rgba(27,38,63,.98); border-color: rgba(165,180,252,.48); box-shadow: inset 0 1px 0 rgba(255,255,255,.075), 0 18px 42px rgba(2,6,23,.28); }
              .lp-card:hover::after { transform: translate(3px, -50%); color: #fde68a; }
              [dir="rtl"] .lp-card:hover::after { transform: translate(-3px, -50%); color: #fde68a; }
              .lp-card:hover .lp-card-icon { transform: translateY(-1px); box-shadow: inset 0 1px 0 rgba(255,255,255,.1), 0 10px 22px rgba(2,6,23,.2); }
            }
            .lp-card:focus-visible { outline: 3px solid #facc15; outline-offset: 4px; background: rgba(30,41,67,.98); border-color: rgba(255,255,255,0.65); box-shadow: 0 0 0 2px #1e1b4b; }
            .lp-card:active { transform: translateY(0) scale(.995); }
            .lp-setup-panel { border: 1px solid rgba(148,163,184,.18); border-top: 0; border-radius: 0 0 16px 16px; background: rgba(8,13,27,.52); padding: 16px; }
            .lp-mic-panel { display: grid; gap: 13px; padding: 14px; border: 1px solid rgba(165,180,252,.2); border-radius: 14px; background: rgba(255,255,255,.035); }
            .lp-mic-title-row { display: flex; align-items: flex-start; gap: 11px; }
            .lp-mic-icon { flex: 0 0 auto; display: inline-grid; place-items: center; width: 36px; height: 36px; border-radius: 11px; color: #c7d2fe; background: rgba(99,102,241,.15); border: 1px solid rgba(165,180,252,.2); }
            .lp-mic-actions { display: flex; gap: 9px; flex-wrap: wrap; }
            .lp-mic-actions button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; }
            .lp-setup-divider { height: 1px; margin: 16px 0; background: rgba(148,163,184,.16); }
            .lp-offline-header { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 6px 12px; margin-bottom: 11px; }
            .lp-voice-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
            .lp-voice-option { display: grid; gap: 8px; border: 1px solid rgba(148,163,184,.16); border-radius: 13px; padding: 12px; background: rgba(255,255,255,.035); }
            .lp-voice-option-title { display: flex; align-items: center; gap: 7px; color: #f8fafc; font-size: 0.75rem; }
            .lp-lang-trigger, .lp-ai-settings { display: inline-flex; align-items: center; gap: 7px; padding: 8px 11px; border: 1px solid rgba(148,163,184,.22); border-radius: 11px; background: rgba(15,23,42,.76); color: #dbe4f3; font: inherit; font-size: 0.75rem; font-weight: 700; cursor: pointer; backdrop-filter: blur(16px); transition: background .18s ease, border-color .18s ease, color .18s ease; }
            .lp-lang-trigger:hover:not([aria-disabled="true"]), .lp-ai-settings:hover:not([aria-disabled="true"]) { background: rgba(30,41,67,.96); border-color: rgba(165,180,252,.42); color: white; }
            .lp-lang-item:hover:not([disabled]) { background: rgba(99,102,241,0.2) !important; }
            .lp-download-button { min-height: 44px; border: 1px solid rgba(165,180,252,.38); border-radius: 11px; padding: 10px 13px; background: rgba(67,56,202,.64); color: white; font: inherit; font-size: 0.75rem; font-weight: 800; cursor: pointer; transition: background .18s, transform .18s, border-color .18s; box-shadow: inset 0 1px 0 rgba(255,255,255,.1); }
            .lp-download-button:hover:not([disabled]) { background: #4f46e5; border-color: rgba(199,210,254,.72); transform: translateY(-1px); }
            .lp-download-button[disabled], .lp-utility-btn:disabled:not([aria-pressed="true"]) { cursor: not-allowed; opacity: 1; background: rgba(15,23,42,.62); border: 1px dashed #64748b; color: #94a3b8; box-shadow: none; }
            .lp-voice-disclosure > summary { min-height: 44px; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 15px; border: 1px solid rgba(148,163,184,.2); border-radius: 16px; color: #cbd5e1; background: rgba(15,23,42,.5); font-size: 0.75rem; font-weight: 800; cursor: pointer; list-style: none; }
            .lp-voice-disclosure > summary::-webkit-details-marker { display: none; }
            .lp-voice-summary-copy { display: inline-flex; align-items: center; gap: 9px; }
            .lp-voice-summary-meta { margin-inline-start: auto; color: #cbd5e1; font-size: 0.6875rem; font-weight: 650; }
            .lp-voice-disclosure > summary::after { content: '+'; font-size: 1.125rem; color: #a5b4fc; }
            .lp-voice-disclosure[open] > summary { border-radius: 16px 16px 0 0; background: rgba(30,41,67,.78); color: #f8fafc; }
            .lp-voice-disclosure[open] > summary::after { content: '−'; }
            .lp-lang-trigger:focus-visible, .lp-lang-item:focus-visible, .lp-mic-actions button:focus-visible, .lp-download-button:focus-visible, .lp-ai-settings:focus-visible { outline: 3px solid #facc15; outline-offset: 3px; }
            .lp-voice-disclosure > summary:focus-visible { outline: 3px solid #facc15; outline-offset: 3px; }
            .lp-extra-links { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 14px; margin-top: -8px; }
            .lp-extra-link { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 8px 16px; border: 1px solid rgba(148,163,184,.24); border-radius: 999px; background: rgba(15,23,42,.55); color: #dbe4f3; font: inherit; font-size: 0.8125rem; font-weight: 700; text-decoration: none; cursor: pointer; transition: background .18s ease, border-color .18s ease, color .18s ease; }
            .lp-extra-link:hover { background: rgba(30,41,67,.92); border-color: rgba(165,180,252,.48); color: #ffffff; text-decoration: underline; }
            .lp-extra-link:focus-visible { outline: 3px solid #facc15; outline-offset: 3px; }
            .lp-extra-links > * { max-width: 100%; overflow-wrap: anywhere; text-align: center; }
            .lp-practice-hint { flex-basis: 100%; margin: 0; color: #cbd5e1; font-size: 0.8125rem; line-height: 1.5; }
            .lp-practice-hint a { display: inline-flex; align-items: center; min-height: 44px; max-width: 100%; color: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
            .lp-practice-hint a:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
            .lp-lang-trigger, .lp-lang-item, .lp-mic-actions button, .lp-download-button, .lp-ai-settings { min-height: 44px; }
            @media (max-width: 680px), (max-height: 820px) { .lp-root { justify-content: flex-start !important; } }
            @media (max-width: 680px) {
              .lp-root { padding: 18px 0 32px !important; }
              .lp-utility-bar { position: static; width: 100%; padding: 0 16px; margin-bottom: 16px; }
              .lp-shell { padding: 0 16px; gap: 16px; }
              .lp-role-brand .lp-brand-mark { width: 40px; height: 40px; border-radius: 12px; }
              .lp-logo-block { margin-bottom: 2px !important; }
              .lp-mode-grid, .lp-direct-grid { grid-template-columns: 1fr !important; }
              .lp-role-grid, .lp-student-options { grid-template-columns: minmax(0, 1fr); }
              .lp-role-grid .lp-card { min-height: 88px; padding-block: 12px; padding-inline: 12px 36px; }
              .lp-role-grid .lp-card-desc { margin-top: 4px; }
              .lp-grid { grid-template-columns: 1fr !important; gap: 12px !important; }
              .lp-mode-grid .lp-card { min-height: 142px; padding-block: 20px 19px; padding-inline: 19px 54px; }
              .lp-direct-grid .lp-card { min-height: 92px; }
              .lp-mic-actions { flex-direction: column; align-items: stretch; }
              .lp-mic-actions button { width: 100%; }
              .lp-voice-grid { grid-template-columns: 1fr !important; }
              .lp-voice-summary-meta { display: none; }
            }
            @media (min-width: 361px) and (max-width: 490px) {
              .lp-utility-bar > * { flex: 1 1 42%; }
              .lp-utility-bar .lp-ai-settings { justify-content: center; }
              .lp-lang-switcher > .lp-lang-trigger { width: 100%; justify-content: center; }
            }
            @media (max-width: 390px) {
              .lp-utility-bar { justify-content: space-between; }
              .lp-utility-bar > :only-child { margin-inline-start: auto; }
              .lp-lang-trigger > span:nth-child(2) { max-width: 108px !important; }
              .lp-section-title { font-size: 1.25rem; }
            }
            @media (max-width: 360px) {
              .lp-ai-settings { width: 44px; padding: 8px; justify-content: center; }
              .lp-ai-settings span { display: none; }
              .lp-utility-btn .lp-utility-label { display: none; }
            }
            @media (prefers-reduced-motion: reduce) {
              .lp-root, .lp-card, .lp-card:hover, .lp-card:active, .lp-card-icon, .lp-badge, .lp-lang-item, .lp-lang-trigger, .lp-mic-actions button, .lp-download-button, .lp-download-button:hover, .lp-ai-settings { animation: none !important; transition: none !important; transform: none !important; }
              .lp-utility-btn { animation: none !important; transition: none !important; transform: none !important; }
            }
            .lp-root button, .lp-root input, .lp-root summary { touch-action: manipulation; }
            @media screen {
              /* Wave 31A: Reading Themes (warm, sepia, blue, green, rose, dyslexia, dim) */
              :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) .lp-root { background: var(--allo-rt-bg, #fff1e6) !important; color: var(--allo-rt-fg, #432714) !important; color-scheme: light !important; }
              :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) .lp-root h1 { background: none !important; -webkit-background-clip: border-box !important; background-clip: border-box !important; color: var(--allo-rt-fg, #432714) !important; -webkit-text-fill-color: var(--allo-rt-fg, #432714) !important; }
              :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) .lp-root :where(h2,h3,h4,.lp-section-title,.lp-section-copy,.lp-voice-summary-meta,p,span,div,label,strong,button) { color: var(--allo-rt-fg, #432714) !important; }
              :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-alloflow-launch-pad="true"].lp-root :where(.lp-eyebrow) { color: var(--allo-rt-link, #1d4ed8) !important; }
              :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-alloflow-launch-pad="true"].lp-root button:is(.lp-role-link,.lp-report-problem) { background: transparent !important; border: 0 !important; box-shadow: none !important; color: var(--allo-rt-link, #1d4ed8) !important; }
              :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) .lp-root :where(.lp-card,.lp-lang-trigger,.lp-ai-settings,.lp-voice-disclosure > summary,.lp-code-input,.lp-utility-btn,.lp-resume,.lp-extra-link,.lp-setup-panel,.lp-mic-panel,.lp-voice-option,#launch-pad-language-list) { background: var(--allo-rt-surface-raised, #fffaf5) !important; color: var(--allo-rt-fg, #432714) !important; border: 1.5px solid var(--allo-rt-border, #a85b2f) !important; box-shadow: none !important; }
              :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) .lp-root .lp-card[data-emphasis="recommended"] { background: var(--allo-rt-surface-muted, #f6dcc9) !important; border: 2px solid var(--allo-rt-border, #a85b2f) !important; }
              :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) .lp-root .lp-card::after { color: var(--allo-rt-fg, #432714) !important; }
              :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) .lp-root .lp-card-icon { background: var(--allo-rt-surface-muted, #f6dcc9) !important; color: var(--allo-rt-fg, #432714) !important; border-color: var(--allo-rt-border, #a85b2f) !important; }
              :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-alloflow-launch-pad="true"].lp-root :is(.lp-download-button:not(:disabled),.lp-utility-btn[aria-pressed="true"]) { background: #1d4ed8 !important; border-color: #1e3a8a !important; color: #ffffff !important; }
              :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-alloflow-launch-pad="true"].lp-root :is(.lp-download-button:not(:disabled),.lp-utility-btn[aria-pressed="true"]) * { color: #ffffff !important; }
              :is([data-reading-theme="warm"],[data-reading-theme="sepia"],[data-reading-theme="blue"],[data-reading-theme="green"],[data-reading-theme="rose"],[data-reading-theme="dyslexia"],[data-reading-theme="dim"]) [data-alloflow-launch-pad="true"].lp-root :is(.lp-download-button:disabled,.lp-utility-btn:disabled:not([aria-pressed="true"])) { background: var(--allo-rt-surface-muted, #f6dcc9) !important; border: 1.5px dashed var(--allo-rt-border, #a85b2f) !important; color: var(--allo-rt-muted, #6b4423) !important; opacity: 1 !important; cursor: not-allowed !important; }
              /* Wave 31A: Dark Mode & Dark Reading Theme */
              :is(.theme-dark,html.dark,[data-reading-theme="dark"]) .lp-root { background: #0f172a !important; color: #f8fafc !important; color-scheme: dark !important; }
              :is(.theme-dark,html.dark,[data-reading-theme="dark"]) .lp-root h1 { background: none !important; -webkit-background-clip: border-box !important; background-clip: border-box !important; color: #fde68a !important; -webkit-text-fill-color: #fde68a !important; }
              :is(.theme-dark,html.dark,[data-reading-theme="dark"]) .lp-root :where(.lp-card,.lp-lang-trigger,.lp-ai-settings,.lp-voice-disclosure > summary,.lp-code-input,.lp-utility-btn,.lp-resume,.lp-extra-link,.lp-setup-panel,.lp-mic-panel,.lp-voice-option,#launch-pad-language-list) { background: #1e293b !important; color: #f8fafc !important; border-color: #475569 !important; }
              :is(.theme-dark,html.dark,[data-reading-theme="dark"]) .lp-root .lp-card[data-emphasis="recommended"] { background: #312e81 !important; border-color: #818cf8 !important; color: #ffffff !important; }
              :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-alloflow-launch-pad="true"].lp-root button.lp-role-link { background: transparent !important; border: 0 !important; box-shadow: none !important; color: #c7d2fe !important; }
              :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-alloflow-launch-pad="true"].lp-root button.lp-report-problem { background: transparent !important; border: 0 !important; box-shadow: none !important; color: #cbd5e1 !important; }
              :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-alloflow-launch-pad="true"].lp-root :is(.lp-download-button:disabled,.lp-utility-btn:disabled:not([aria-pressed="true"])) { background: #0f172a !important; border: 1px dashed #475569 !important; color: #94a3b8 !important; opacity: 1 !important; cursor: not-allowed !important; }
              :is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-alloflow-launch-pad="true"].lp-root :is(.lp-download-button:disabled,.lp-utility-btn:disabled:not([aria-pressed="true"])) * { color: #94a3b8 !important; }
              :is(.theme-dark,html.dark,[data-reading-theme="dark"]) .lp-root :where(.lp-section-copy,.lp-voice-summary-meta,.lp-report-problem) { color: #cbd5e1 !important; }
              :is(.theme-dark,html.dark,[data-reading-theme="dark"]) .lp-root .lp-eyebrow { color: #c7d2fe !important; }
              :is(.theme-dark,html.dark,[data-reading-theme="dark"]) .lp-root :focus-visible { outline: 3px solid #fbbf24 !important; outline-offset: 3px !important; }
              /* Wave 31A: High Contrast Mode & High Contrast Reading Theme */
              :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-root { background: #000000 !important; color: #ffffff !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-root h1 { background: none !important; -webkit-background-clip: border-box !important; background-clip: border-box !important; color: #ffff00 !important; -webkit-text-fill-color: #ffff00 !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-root :where(h2,h3,h4,.lp-section-title,.lp-eyebrow) { color: #ffff00 !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-root :where(.lp-section-copy,.lp-voice-summary-meta,p,span,div,button) { color: #ffffff !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-card, :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-lang-trigger, :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-ai-settings, :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-voice-disclosure > summary, :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-code-input { background: #000000 !important; color: #ffffff !important; border: 2px solid #ffffff !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-utility-btn, :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-resume, :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-extra-link, :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-setup-panel, :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-mic-panel, :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-voice-option, :is(.theme-contrast,[data-reading-theme="highContrast"]) #launch-pad-language-list { background: #000000 !important; color: #ffffff !important; border: 2px solid #ffffff !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-alloflow-launch-pad="true"].lp-root .lp-card-icon { background: #000000 !important; border: 1.5px solid #ffffff !important; color: #ffff00 !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-alloflow-launch-pad="true"].lp-root .lp-card[data-emphasis="recommended"] { border: 2px solid #ffff00 !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-alloflow-launch-pad="true"].lp-root .lp-badge { background: #ffff00 !important; color: #000000 !important; border-color: #ffff00 !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-alloflow-launch-pad="true"].lp-root button:is(.lp-role-link,.lp-report-problem) { background: transparent !important; border: 0 !important; box-shadow: none !important; color: #ffff00 !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-alloflow-launch-pad="true"].lp-root :is(.lp-download-button:not(:disabled),.lp-utility-btn[aria-pressed="true"]) { background: #ffff00 !important; color: #000000 !important; border: 2px solid #ffff00 !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-alloflow-launch-pad="true"].lp-root :is(.lp-download-button:not(:disabled),.lp-utility-btn[aria-pressed="true"]) * { color: #000000 !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-alloflow-launch-pad="true"].lp-root :is(.lp-download-button:disabled,.lp-utility-btn:disabled:not([aria-pressed="true"])) { background: #000000 !important; color: #cbd5e1 !important; border: 2px dashed #94a3b8 !important; opacity: 1 !important; cursor: not-allowed !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) [data-alloflow-launch-pad="true"].lp-root :is(.lp-download-button:disabled,.lp-utility-btn:disabled:not([aria-pressed="true"])) * { color: #cbd5e1 !important; }
              :is(.theme-contrast,[data-reading-theme="highContrast"]) .lp-root :focus-visible { outline: 3px solid #ffff00 !important; outline-offset: 3px !important; }
            }
            @media (forced-colors: active) {
              .lp-root { color-scheme: light dark; }
              .lp-root .lp-section-title, .lp-root .lp-independent-entry > span { color: CanvasText !important; }
              .lp-root :is(.lp-utility-btn, .lp-lang-trigger, .lp-ai-settings, .lp-role-link):not(:disabled),
              .lp-root :is(.lp-card-title, .lp-card-desc) { color: ButtonText !important; }
              .lp-root .lp-extra-link { color: LinkText !important; }
              .lp-root h1 { background: none !important; color: CanvasText !important; -webkit-text-fill-color: CanvasText !important; }
              .lp-root :focus-visible { outline: 3px solid Highlight !important; outline-offset: 3px !important; }
              .lp-card, .lp-download-button, .lp-ai-settings, .lp-lang-trigger, .lp-voice-disclosure > summary, .lp-code-input { border: 1px solid ButtonText !important; }
              .lp-utility-btn, .lp-resume, .lp-extra-link, .lp-setup-panel, .lp-mic-panel, .lp-voice-option, #launch-pad-language-list { border: 1px solid ButtonText !important; }
            }
            @media print {
              [data-alloflow-launch-pad="true"], [data-launch-pad-companion] { display: none !important; }
            }
          `), /*#__PURE__*/React.createElement("div", {
    className: "lp-utility-bar",
    role: "group",
    "aria-label": copy('launch_pad.utilities_label', 'Launch Pad settings'),
    onKeyDown: function (event) {
      if (event.isComposing || event.nativeEvent && event.nativeEvent.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      var key = event.key;
      if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') return;
      var bar = event.currentTarget;
      if (!bar) return;
      var items = Array.prototype.slice.call(bar.querySelectorAll('button:not([disabled])')).filter(function (el) {
        return !el.hidden && el.getAttribute('aria-hidden') !== 'true' && !el.closest('#launch-pad-language-list');
      });
      if (items.length < 2) return;
      var idx = items.indexOf(document.activeElement);
      if (idx === -1) return;
      var isRtl = typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' && window.getComputedStyle(bar).direction === 'rtl' || typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl';
      var nextIdx = idx;
      if (key === 'Home') nextIdx = 0;else if (key === 'End') nextIdx = items.length - 1;else if (key === 'ArrowRight') nextIdx = isRtl ? (idx - 1 + items.length) % items.length : (idx + 1) % items.length;else if (key === 'ArrowLeft') nextIdx = isRtl ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
      event.preventDefault();
      event.stopPropagation();
      try {
        items[nextIdx].focus();
      } catch (_) {}
    }
  }, readingSettingsReady && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-launch-pad-reading-settings": "true",
    className: "lp-utility-btn",
    "aria-haspopup": "dialog",
    "aria-label": copy('reading_settings.title', 'Reading & Display Settings'),
    title: copy('reading_settings.title', 'Reading & Display Settings'),
    onClick: openLaunchPadReadingSettings
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      fontWeight: 800
    }
  }, "Aa")), canSpeakLp && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-launch-pad-listen": "true",
    className: "lp-utility-btn",
    "aria-pressed": isSpeakingLp,
    "aria-label": isSpeakingLp ? copy('common.stop', 'Stop reading Launch Pad') : copy('launch_pad.listen', 'Listen to Launch Pad options'),
    title: isSpeakingLp ? copy('common.stop', 'Stop') : copy('common.listen', 'Listen'),
    onClick: toggleLaunchPadSpeech
  }, isSpeakingLp ? /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, '\u25A0') : /*#__PURE__*/React.createElement(LaunchPadIcon, {
    name: "Volume2",
    size: 15,
    strokeWidth: 2
  }), /*#__PURE__*/React.createElement("span", {
    className: "lp-utility-label"
  }, isSpeakingLp ? copy('common.stop', 'Stop') : copy('common.listen', 'Listen'))), (typeof enableVoiceAccess === 'function' || typeof requestMicPermission === 'function') && /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-launch-pad-voice-access": "true",
    className: "lp-utility-btn",
    "aria-pressed": voiceAccessActive,
    disabled: voiceAccessActive || voiceAccessStarting,
    "aria-disabled": voiceAccessActive || voiceAccessStarting,
    "aria-busy": voiceAccessStarting,
    "aria-label": voiceAccessButtonText,
    title: voiceAccessButtonText,
    onClick: handleEnableVoiceAccess
  }, /*#__PURE__*/React.createElement(LaunchPadIcon, {
    name: voiceAccessStarting ? 'Loader2' : voiceAccessActive ? 'CheckCircle2' : 'Mic',
    size: 15,
    strokeWidth: 2
  }), /*#__PURE__*/React.createElement("span", {
    className: "lp-utility-label"
  }, voiceAccessActive ? copy('launch_pad.voice_access_active_short', 'Voice active') : voiceAccessStarting ? copy('launch_pad.voice_access_starting_short', 'Starting…') : voiceAccessDenied ? copy('launch_pad.voice_access_retry', 'Retry Voice Access') : copy('launch_pad.voice_access_title', 'Voice Access'))), !_isCanvasEnv && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    type: "button",
    "data-help-key": "launch_pad_ai_setup",
    onClick: openAIBackendSettings,
    className: "lp-ai-settings",
    "aria-label": aiSettingsLoadStatus === 'error' ? copy("launch_pad.ui.retry_ai_setup", "Retry AI setup") : aiSettingsLoadStatus === 'loading' ? copy("launch_pad.ui.loading_ai_setup", "Loading AI setup") : copy("launch_pad.ui.ai_setup_ai_backend_settings", "AI setup — AI Backend Settings"),
    "aria-describedby": "launch-pad-ai-settings-status",
    "aria-busy": aiSettingsLoadStatus === 'loading',
    "aria-disabled": aiSettingsLoadStatus === 'loading',
    title: aiSettingsLoadStatus === 'error' ? copy("launch_pad.ui.retry_ai_setup", "Retry AI setup") : copy("launch_pad.ui.ai_setup", "AI setup"),
    style: {
      cursor: aiSettingsLoadStatus === 'loading' ? 'wait' : 'pointer',
      opacity: aiSettingsLoadStatus === 'loading' ? 0.75 : 1
    }
  }, /*#__PURE__*/React.createElement(Unplug, {
    size: 15,
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("span", null, aiSettingsLoadStatus === 'error' ? copy("launch_pad.ui.retry_ai_setup", "Retry AI setup") : aiSettingsLoadStatus === 'loading' ? copy("launch_pad.ui.loading_ai_setup_2", "Loading AI setup…") : copy("launch_pad.ui.ai_setup", "AI setup"))), /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-ai-settings-status",
    className: "sr-only",
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true"
  }, aiSettingsLoadStatus === 'loading' ? copy("launch_pad.ui.loading_ai_setup_3", "Loading AI setup.") : aiSettingsLoadStatus === 'error' ? copy("launch_pad.ui.ai_setup_could_not_open_activate", "AI setup could not open. Activate Retry AI setup to try again.") : '')), /*#__PURE__*/React.createElement("div", {
    className: "lp-lang-switcher",
    "data-help-key": "launch_pad_language"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    ref: langTriggerRef,
    className: "lp-lang-trigger",
    onClick: () => {
      if (!languageBusy) setLangMenuOpen(!langMenuOpen);
    },
    "aria-label": copy('launch_pad.change_language', 'Change language') + '. ' + copy('launch_pad.current_language', 'Current') + ': ' + lpCurrentLabel(),
    title: lpCurrentLabel(),
    "aria-expanded": langMenuOpen,
    "aria-controls": "launch-pad-language-list",
    "aria-disabled": languageBusy,
    "aria-busy": isTranslating,
    style: {
      opacity: languageBusy ? 0.6 : 1,
      cursor: languageBusy ? 'wait' : 'pointer'
    }
  }, /*#__PURE__*/React.createElement(LaunchPadIcon, {
    name: "Globe",
    size: 15,
    strokeWidth: 2
  }), /*#__PURE__*/React.createElement("span", {
    dir: "auto",
    style: {
      maxWidth: '140px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    }
  }, lpNativeName(LAUNCH_PAD_LANGS.find(lang => lang.value === currentUiLanguage) || {
    value: currentUiLanguage
  })), /*#__PURE__*/React.createElement(LaunchPadIcon, {
    name: langMenuOpen ? 'ChevronUp' : 'ChevronDown',
    size: 13,
    strokeWidth: 2.2
  })), langMenuOpen && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    onClick: closeLanguageMenu,
    "aria-hidden": "true",
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 99999
    }
  }), /*#__PURE__*/React.createElement("ul", {
    id: "launch-pad-language-list",
    ref: langListRef,
    "aria-label": copy('launch_pad.available_languages', 'Available languages'),
    style: {
      position: 'absolute',
      top: 'calc(100% + 6px)',
      insetInlineEnd: 0,
      background: 'rgba(15,23,42,0.96)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.15)',
      borderRadius: '12px',
      padding: '6px',
      width: 'min(23rem, calc(100vw - 40px))',
      margin: 0,
      listStyle: 'none',
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      maxHeight: '60vh',
      overflowY: 'auto',
      zIndex: 100001
    }
  }, LAUNCH_PAD_LANGS.map(lang => {
    var langName = lang.value;
    var selected = langName === currentUiLanguage;
    return /*#__PURE__*/React.createElement("li", {
      key: langName,
      style: {
        margin: 0
      }
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "lp-lang-item",
      "aria-pressed": selected,
      disabled: languageBusy,
      title: lpLangLabel(lang),
      onClick: () => {
        closeLanguageMenu();
        if (langName !== requestedLanguage) setUiLanguage(langName);else if (canRetryLanguage) _langCtx.regenerateLanguage();
      },
      style: {
        display: 'block',
        width: '100%',
        textAlign: 'start',
        padding: '9px 12px',
        borderRadius: '8px',
        border: 'none',
        background: selected ? 'rgba(99,102,241,0.3)' : 'transparent',
        color: 'white',
        fontSize: '0.8125rem',
        fontWeight: selected ? 700 : 500,
        cursor: languageBusy ? 'wait' : 'pointer',
        transition: 'background 0.15s'
      }
    }, selected && /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "✓ "), lpLanguageOption(lang)));
  }))))), /*#__PURE__*/React.createElement("div", {
    className: "lp-shell"
  }, languageNotice && /*#__PURE__*/React.createElement("div", {
    className: "lp-lang-notice",
    "data-ui-lang-status-notice": ""
  }, /*#__PURE__*/React.createElement("span", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true"
  }, languageNotice), canRetryLanguage && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-utility-btn",
    "data-ui-lang-retry": "",
    onClick: () => {
      langTriggerRef.current?.focus();
      _langCtx.regenerateLanguage();
    }
  }, copy('live_share.try_again', 'Try again'))), /*#__PURE__*/React.createElement("div", {
    className: legacyHost ? 'lp-logo-block' : 'lp-logo-block lp-role-brand'
  }, /*#__PURE__*/React.createElement("img", {
    className: "lp-brand-mark",
    src: "rainbow-book.jpg",
    alt: "",
    "aria-hidden": "true",
    onError: e => {
      e.currentTarget.style.display = 'none';
    }
  }), /*#__PURE__*/React.createElement("h1", {
    style: {
      fontSize: 'clamp(2rem, 5vw, 2.5625rem)',
      lineHeight: 1,
      fontWeight: 900,
      background: 'linear-gradient(100deg,#fff7d6,#fcd34d 42%,#fb923c)',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
      margin: '0 0 10px',
      letterSpacing: '-1.45px'
    }
  }, "AlloFlow"), legacyHost && /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: '0.75rem',
      color: '#aebbd2',
      fontWeight: 780,
      letterSpacing: '2.25px',
      textTransform: 'uppercase',
      margin: 0
    }
  }, copy('launch_pad.subtitle', 'Adaptive Levels, Layers, & Outputs'))), legacyHost ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("section", {
    className: "lp-choice-section",
    "data-help-key": "launch_pad_role_doors",
    "aria-labelledby": "launch-pad-choice-title"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lp-section-intro"
  }, /*#__PURE__*/React.createElement("p", {
    className: "lp-eyebrow"
  }, copy('launch_pad.workspace_eyebrow', 'Choose your workspace')), /*#__PURE__*/React.createElement("h2", {
    id: "launch-pad-choice-title",
    className: "lp-section-title"
  }, copy('launch_pad.choice_title', 'How would you like to begin?')), /*#__PURE__*/React.createElement("p", {
    className: "lp-section-copy"
  }, bt(copy('launch_pad.choice_desc', 'Start with step-by-step guidance or open the complete AlloFlow workspace.')))), /*#__PURE__*/React.createElement("div", {
    className: "lp-grid lp-mode-grid"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-card",
    "data-emphasis": "recommended",
    "data-pathway": "guided",
    "aria-labelledby": "launch-pad-guided-title",
    "aria-describedby": "launch-pad-guided-badge launch-pad-guided-desc",
    onClick: event => runLaunchTransition(() => {
      setHasSelectedMode(true);
      setGuidedMode(true);
    }, event)
  }, /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-guided-badge",
    className: "lp-mode-badge"
  }, /*#__PURE__*/React.createElement("span", {
    className: "lp-badge"
  }, copy('launch_pad.badge_recommended', 'Recommended'))), /*#__PURE__*/React.createElement(LaunchPadIcon, {
    className: "lp-card-icon",
    name: "ListChecks",
    size: 24
  }), /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-guided-title",
    className: "lp-card-title"
  }, guidedTitle), /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-guided-desc",
    className: "lp-card-desc"
  }, bt(guidedDesc))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-card",
    "data-emphasis": "standard",
    "data-pathway": "full",
    "aria-labelledby": "launch-pad-full-title",
    "aria-describedby": "launch-pad-full-desc",
    onClick: event => runLaunchTransition(() => {
      setHasSelectedMode(true);
      setGuidedMode(false);
    }, event)
  }, /*#__PURE__*/React.createElement(LaunchPadIcon, {
    className: "lp-card-icon",
    name: "Layout",
    size: 24
  }), /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-full-title",
    className: "lp-card-title"
  }, fullTitle), /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-full-desc",
    className: "lp-card-desc"
  }, bt(fullDesc))))), /*#__PURE__*/React.createElement("section", {
    className: "lp-direct-section",
    "aria-labelledby": "launch-pad-direct-title"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lp-section-intro"
  }, /*#__PURE__*/React.createElement("p", {
    className: "lp-eyebrow"
  }, copy('launch_pad.direct_eyebrow', 'Destinations')), /*#__PURE__*/React.createElement("h2", {
    id: "launch-pad-direct-title",
    className: "lp-section-title"
  }, copy('launch_pad.direct_title', 'Open a tool directly')), /*#__PURE__*/React.createElement("p", {
    className: "lp-section-copy"
  }, bt(copy('launch_pad.direct_desc', 'Jump straight to a focused collection without opening the full workspace first.')))), /*#__PURE__*/React.createElement("div", {
    className: "lp-direct-grid"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-card",
    "data-pathway": "learning",
    "aria-labelledby": "launch-pad-learning-title",
    "aria-describedby": "launch-pad-learning-desc",
    onClick: event => runLaunchTransition(() => {
      setShowLearningHub(true);
      setIsTeacherMode(false);
      setShowWizard(false);
      setHasSelectedRole(true);
      setHasSelectedMode(true);
    }, event)
  }, /*#__PURE__*/React.createElement(LaunchPadIcon, {
    className: "lp-card-icon",
    name: "Backpack",
    size: 22
  }), /*#__PURE__*/React.createElement("span", {
    className: "lp-direct-copy"
  }, /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-learning-title",
    className: "lp-card-title"
  }, learningToolsTitle), /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-learning-desc",
    className: "lp-card-desc"
  }, bt(learningToolsDesc)))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-card",
    "data-pathway": "educator",
    "aria-labelledby": "launch-pad-educator-title",
    "aria-describedby": "launch-pad-educator-desc",
    onClick: event => runLaunchTransition(() => {
      setHasSelectedMode(true);
      setHasSelectedRole(true);
      setShowWizard(false);
      if (typeof window._alloEducatorAccessCodeRequired === 'function' ? window._alloEducatorAccessCodeRequired() : !!(APP_CONFIG && APP_CONFIG._cfg_validation_key)) {
        setPendingRole('educator_hub');
        setIsGateOpen(true);
      } else {
        setIsTeacherMode(true);
        setShowEducatorHub(true);
      }
    }, event)
  }, /*#__PURE__*/React.createElement(LaunchPadIcon, {
    className: "lp-card-icon",
    name: "GraduationCap",
    size: 22
  }), /*#__PURE__*/React.createElement("span", {
    className: "lp-direct-copy"
  }, /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-educator-title",
    className: "lp-card-title"
  }, educatorToolsTitle), /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-educator-desc",
    className: "lp-card-desc"
  }, bt(educatorToolsDesc))))))) : /*#__PURE__*/React.createElement("section", {
    "data-help-key": "launch_pad_role_doors",
    "aria-labelledby": "launch-pad-role-title"
  }, canResumeWorkspace && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-resume",
    "data-lp-initial-focus": "true",
    "aria-labelledby": "launch-pad-resume-title",
    "aria-describedby": "launch-pad-resume-workspace",
    onClick: function (event) {
      runLaunchTransition(onResumeWorkspace, event);
    }
  }, /*#__PURE__*/React.createElement("strong", {
    id: "launch-pad-resume-title"
  }, copy('launch_pad.continue_workspace', 'Continue last workspace')), /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-resume-workspace"
  }, resumeLabel)), /*#__PURE__*/React.createElement("div", {
    className: "lp-section-intro"
  }, /*#__PURE__*/React.createElement("h2", {
    id: "launch-pad-role-title",
    className: "lp-section-title"
  }, copy('launch_pad.role_title', 'How will you use AlloFlow today?'))), /*#__PURE__*/React.createElement("div", {
    className: "lp-role-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lp-role-cell"
  }, renderRoleDoor({
    key: 'teacher',
    icon: 'GraduationCap',
    title: copy('roles.teacher', 'Teacher'),
    description: teacherPrefersFull ? copy('launch_pad.teacher_return_full', 'Create and adapt lessons in your full workspace.') : copy('launch_pad.teacher_map_desc', 'Start in the visual Lesson Map — build a connected lesson, grab a single tool, or open offline packets.'),
    onClick: function (event) {
      if (!teacherPrefersFull) ensureLessonMapEnabled();
      chooseRole(teacherPrefersFull ? 'teacher_full' : 'teacher', event);
    }
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-role-link",
    onClick: function (event) {
      if (teacherPrefersFull) ensureLessonMapEnabled();
      chooseRole(teacherPrefersFull ? 'teacher' : 'teacher_full', event);
    }
  }, teacherPrefersFull ? copy('launch_pad.teacher_map_link', 'Open Lesson Map instead') : copy('launch_pad.teacher_full_link', 'Open the full workspace instead'))), /*#__PURE__*/React.createElement("div", {
    className: "lp-role-cell"
  }, renderRoleDoor({
    key: 'student',
    icon: 'Backpack',
    title: copy('roles.student', 'Student'),
    description: copy('launch_pad.student_desc', 'Join your class or explore learning activities.'),
    expanded: studentOpen,
    controls: 'launch-pad-student-panel',
    onClick: function () {
      setStudentOpen(!studentOpen);
    }
  })), studentOpen && /*#__PURE__*/React.createElement("div", {
    id: "launch-pad-student-panel",
    "data-help-key": "launch_pad_student_join",
    className: "lp-student-panel",
    onKeyDown: function (event) {
      if (event.isComposing || event.nativeEvent && event.nativeEvent.isComposing || event.keyCode === 229 || event.nativeEvent && event.nativeEvent.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        if (document.activeElement === classCodeRef.current && String(classCode || '').length > 0) {
          setClassCode('');
          return;
        }
        closeStudentPanel();
      }
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "lp-student-options"
  }, /*#__PURE__*/React.createElement("form", {
    className: "lp-student-option",
    onSubmit: function (event) {
      event.preventDefault();
      if (classCodeReady) chooseRole('student_code', {
        currentTarget: event.currentTarget.querySelector('button[type="submit"]')
      }, {
        code: cleanClassCode
      });
    }
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "launch-pad-class-code"
  }, copy('launch_pad.student_code_label', 'I have a class code')), /*#__PURE__*/React.createElement("p", {
    id: "launch-pad-class-code-hint"
  }, bt(copy('launch_pad.student_code_hint', 'Enter the 5 letters or numbers your teacher shared.'))), /*#__PURE__*/React.createElement("div", {
    className: "lp-code-row"
  }, /*#__PURE__*/React.createElement("input", {
    ref: classCodeRef,
    id: "launch-pad-class-code",
    dir: "ltr",
    className: "lp-code-input",
    type: "text",
    inputMode: "text",
    autoComplete: "off",
    autoCapitalize: "characters",
    spellCheck: false,
    maxLength: 12,
    value: classCode,
    "aria-describedby": "launch-pad-class-code-hint",
    placeholder: "ABC12",
    onChange: function (event) {
      setClassCode(event.target.value);
    }
  }), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "lp-download-button",
    disabled: !classCodeReady
  }, copy('launch_pad.student_code_join', 'Join class')))), /*#__PURE__*/React.createElement("div", {
    className: "lp-student-option"
  }, /*#__PURE__*/React.createElement("h3", null, copy('launch_pad.student_explore_title', 'Explore on your own')), /*#__PURE__*/React.createElement("p", null, bt(copy('launch_pad.student_explore_desc', 'Choose a private codename, then a learning activity.'))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-download-button",
    onClick: function (event) {
      chooseRole('student_explore', event);
    }
  }, copy('launch_pad.student_explore', 'Explore activities'))))), /*#__PURE__*/React.createElement("div", {
    className: "lp-role-cell"
  }, renderRoleDoor({
    key: 'family',
    icon: 'Heart',
    title: copy('launch_pad.door_family', 'Family'),
    description: copy('launch_pad.door_family_map_desc', 'Support reading at home with a simple visual Lesson Map for stories, word lists, and practice.'),
    onClick: function (event) {
      ensureLessonMapEnabled();
      chooseRole('family', event);
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "lp-role-cell"
  }, renderRoleDoor({
    key: 'specialist',
    icon: 'ClipboardList',
    title: copy('launch_pad.professional_tools', 'Professional tools'),
    description: copy('launch_pad.professional_tools_desc', 'BehaviorLens, Report Writer, and tools for school support professionals.'),
    onClick: function (event) {
      chooseRole('specialist', event);
    }
  }))), /*#__PURE__*/React.createElement("div", {
    className: "lp-independent-entry"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-role-link",
    "data-pathway": "adult",
    "data-lp-initial-focus": lastDoor === 'adult' ? 'true' : undefined,
    "aria-describedby": lastDoor === 'adult' ? 'launch-pad-adult-last' : undefined,
    onClick: function (event) {
      ensureLessonMapEnabled();
      chooseRole('adult', event);
    }
  }, copy('launch_pad.learn_independently', 'Learn independently')), /*#__PURE__*/React.createElement("span", {
    style: {
      color: '#94a3b8',
      fontSize: '0.75rem'
    }
  }, "· ", copy('launch_pad.learn_independently_map_hint', 'Opens your self-study Lesson Map')), lastDoor === 'adult' && /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-adult-last",
    className: "lp-role-last"
  }, copy('roles.last_time', 'Last time')))), /*#__PURE__*/React.createElement("nav", {
    className: "lp-extra-links",
    "aria-label": copy('launch_pad.more_ways_label', 'More ways to start')
  }, /*#__PURE__*/React.createElement("a", {
    className: "lp-extra-link",
    href: practiceUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    "aria-describedby": "launch-pad-practice-hint"
  }, copy('launch_pad.practice_files', 'Quick practice files'), /*#__PURE__*/React.createElement("svg", {
    width: 12,
    height: 12,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
    style: {
      marginInlineStart: '4px',
      display: 'inline',
      verticalAlign: '-1px',
      opacity: 0.75
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M15 3h6v6"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M10 14 21 3"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
  }))), /*#__PURE__*/React.createElement("a", {
    className: "lp-extra-link",
    href: savedPracticeUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    "aria-describedby": "launch-pad-practice-hint"
  }, copy('launch_pad.practice_open_saved', 'Open a saved practice file')), typeof onOpenCommunityCatalog === 'function' ? /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-extra-link",
    "data-launch-pad-catalog": "true",
    onClick: function (event) {
      runLaunchTransition(function () {
        onOpenCommunityCatalog();
      }, event);
    }
  }, copy('launch_pad.library_link', 'Ready-made lessons')) : /*#__PURE__*/React.createElement("a", {
    className: "lp-extra-link",
    href: "https://alloflow.dev/packs",
    target: "_blank",
    rel: "noopener noreferrer"
  }, copy('launch_pad.library_link', 'Ready-made lessons'), /*#__PURE__*/React.createElement("svg", {
    width: 12,
    height: 12,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
    style: {
      marginInlineStart: '4px',
      display: 'inline',
      verticalAlign: '-1px',
      opacity: 0.75
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M15 3h6v6"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M10 14 21 3"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
  }))), /*#__PURE__*/React.createElement("p", {
    className: "lp-practice-hint"
  }, /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-practice-hint"
  }, bundledPractice ? copy('launch_pad.practice_desktop_hint', 'Practice tools are included on this device. Save the practice file to use it offline.') : copy('launch_pad.practice_web_hint', 'Connect the first time. Save the launcher and your practice file separately for offline use.')), ' ', canReplaceTab && /*#__PURE__*/React.createElement("a", {
    href: practiceUrl,
    target: "_self",
    rel: "noreferrer"
  }, copy('launch_pad.practice_same_tab', 'Open tools in this tab')))), /*#__PURE__*/React.createElement("section", {
    className: "lp-voice-setup",
    "data-help-key": "launch_pad_voice_setup",
    "aria-labelledby": "launch-pad-offline-voice-title"
  }, /*#__PURE__*/React.createElement("details", {
    className: "lp-voice-disclosure",
    onKeyDown: function (event) {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || event.nativeEvent && event.nativeEvent.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.currentTarget && event.currentTarget.open) {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.open = false;
        var summary = event.currentTarget.querySelector(':scope > summary');
        if (summary && typeof summary.focus === 'function') {
          try {
            summary.focus();
          } catch (_) {}
        }
      }
    }
  }, /*#__PURE__*/React.createElement("summary", {
    id: "launch-pad-offline-voice-title"
  }, /*#__PURE__*/React.createElement("span", {
    className: "lp-voice-summary-copy"
  }, /*#__PURE__*/React.createElement(LaunchPadIcon, {
    name: "Settings2",
    size: 16
  }), copy('launch_pad.voice_device_title', 'Voice & device setup')), /*#__PURE__*/React.createElement("span", {
    className: "lp-voice-summary-meta"
  }, voiceAccessActive ? copy('launch_pad.voice_access_active_short', 'Voice active') : copy('launch_pad.optional_label', 'Optional'))), /*#__PURE__*/React.createElement("div", {
    className: "lp-setup-panel"
  }, !micBannerDismissed && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "lp-mic-panel"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lp-mic-title-row"
  }, /*#__PURE__*/React.createElement("span", {
    className: "lp-mic-icon"
  }, /*#__PURE__*/React.createElement(LaunchPadIcon, {
    name: "Mic",
    size: 18
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: '0.875rem',
      fontWeight: 700,
      color: 'white',
      margin: '0 0 2px'
    }
  }, copy('launch_pad.voice_access_title', 'Voice Access')), /*#__PURE__*/React.createElement("p", {
    id: "launch-pad-voice-access-description",
    style: {
      fontSize: '0.75rem',
      color: '#c7d2fe',
      margin: 0,
      lineHeight: '1.5'
    }
  }, bt(copy('launch_pad.voice_access_desc', 'Your browser or operating system may require microphone activation once. After permission, continuous voice command listening starts.')), ' ', bt(copy('launch_pad.voice_access_optional', 'Voice Access is optional; touch, pointer, and keyboard remain available.'))))), _isCanvasEnv && /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: '0.75rem',
      color: '#fbbf24',
      margin: 0,
      textAlign: 'center',
      lineHeight: '1.5',
      fontWeight: 600
    }
  }, "⚠️ ", bt(copy('launch_pad.mic_canvas_warning', 'In this environment, enabling the microphone will briefly reload the app. It\'s best to do it now before you start working.'))), /*#__PURE__*/React.createElement("div", {
    className: "lp-mic-actions",
    style: {
      display: 'flex',
      gap: '12px',
      flexWrap: 'wrap',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: handleEnableVoiceAccess,
    disabled: voiceAccessActive || voiceAccessStarting,
    "aria-disabled": voiceAccessActive || voiceAccessStarting,
    "aria-busy": voiceAccessStarting,
    "aria-describedby": "launch-pad-voice-access-description launch-pad-voice-access-status",
    "aria-label": voiceAccessButtonText,
    style: {
      padding: '10px 24px',
      borderRadius: '14px',
      border: 'none',
      cursor: voiceAccessStarting ? 'wait' : voiceAccessActive ? 'default' : 'pointer',
      background: 'linear-gradient(135deg, #4f46e5, #3730a3)',
      color: 'white',
      fontSize: '0.8125rem',
      fontWeight: 700,
      opacity: voiceAccessStarting ? 0.6 : 1,
      transition: 'all 0.2s',
      boxShadow: '0 4px 20px rgba(99,102,241,0.4)'
    }
  }, /*#__PURE__*/React.createElement(LaunchPadIcon, {
    name: voiceAccessStarting ? 'Loader2' : voiceAccessActive ? 'CheckCircle2' : 'Mic',
    size: 15
  }), voiceAccessButtonText), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: function () {
      pendingSkipMicFocusRef.current = true;
      setMicBannerDismissed(true);
    },
    "aria-label": copy("launch_pad.ui.skip_voice_access_setup", "Skip Voice Access setup"),
    style: {
      padding: '10px 24px',
      borderRadius: '14px',
      border: '1px solid rgba(255,255,255,0.2)',
      cursor: 'pointer',
      background: 'rgba(255,255,255,0.06)',
      color: '#c7d2fe',
      fontSize: '0.8125rem',
      fontWeight: 600,
      transition: 'all 0.2s'
    }
  }, copy('launch_pad.voice_access_skip', 'Skip for Now'))), /*#__PURE__*/React.createElement("p", {
    id: "launch-pad-voice-access-status",
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    style: {
      minHeight: '16px',
      fontSize: '0.75rem',
      color: voiceAccessDenied ? '#fca5a5' : '#34d399',
      margin: 0,
      fontWeight: voiceAccessDenied ? 600 : 700
    }
  }, voiceAccessStatusText)), /*#__PURE__*/React.createElement("div", {
    className: "lp-setup-divider",
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("div", {
    className: "lp-offline-header"
  }, /*#__PURE__*/React.createElement("h2", {
    style: {
      color: 'white',
      fontSize: '0.8125rem',
      fontWeight: 820,
      margin: 0
    }
  }, copy('launch_pad.on_device_title', 'Private, on-device options')), /*#__PURE__*/React.createElement("span", {
    style: {
      color: '#cbd5e1',
      fontSize: '0.75rem',
      fontWeight: 650
    }
  }, copy('launch_pad.on_device_note', 'One-time download · stored locally when supported'))), /*#__PURE__*/React.createElement("div", {
    className: "lp-voice-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lp-voice-option"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", {
    className: "lp-voice-option-title"
  }, /*#__PURE__*/React.createElement(LaunchPadIcon, {
    name: "Mic",
    size: 15
  }), copy("launch_pad.ui.whisper_speech_recognition", "Offline voice typing (Whisper)")), /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-whisper-desc",
    style: {
      display: 'block',
      color: '#e0e7ff',
      fontSize: '0.75rem',
      lineHeight: 1.5,
      marginTop: '3px'
    }
  }, bt(copy("launch_pad.ui.improves_private_offline_capable_voice_input", "Improves private, offline-capable voice input after the model is ready.")))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-download-button",
    "aria-describedby": "launch-pad-whisper-desc",
    "aria-busy": voiceSetup.whisper.phase === 'loading',
    disabled: voiceSetup.whisper.phase === 'loading' || voiceSetup.whisper.phase === 'ready' || voiceSetup.whisper.phase === 'unsupported',
    onClick: downloadWhisperFromLaunchPad
  }, voiceSetup.whisper.phase === 'ready' ? copy("launch_pad.ui.whisper_ready", "✓ Whisper ready") : voiceSetup.whisper.phase === 'unsupported' ? iosCanvas ? copy("launch_pad.ui.use_gemini_on_iphone_canvas", "Use Gemini on iPhone Canvas") : copy("launch_pad.ui.whisper_unavailable_for_this_language", "Whisper unavailable for this language") : voiceSetup.whisper.phase === 'loading' ? progressText('whisper') : voiceSetup.whisper.phase === 'error' ? copy("launch_pad.ui.retry_whisper_download", "Retry Whisper download") : copy("launch_pad.ui.download_whisper", "Download Whisper"))), /*#__PURE__*/React.createElement("div", {
    className: "lp-voice-option"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", {
    className: "lp-voice-option-title"
  }, /*#__PURE__*/React.createElement(LaunchPadIcon, {
    name: "Volume2",
    size: 15
  }), copy("launch_pad.ui.kokoro_read_aloud", "Natural read-aloud voice (Kokoro)")), /*#__PURE__*/React.createElement("span", {
    id: "launch-pad-kokoro-desc",
    style: {
      display: 'block',
      color: '#e0e7ff',
      fontSize: '0.75rem',
      lineHeight: 1.5,
      marginTop: '3px'
    }
  }, bt(copy("launch_pad.ui.downloads_the_local_voice_model_about", "Downloads the local voice model (about 88 MB) for natural English narration.")))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-download-button",
    "aria-describedby": "launch-pad-kokoro-desc",
    "aria-busy": voiceSetup.kokoro.phase === 'loading',
    disabled: voiceSetup.kokoro.phase === 'loading' || voiceSetup.kokoro.phase === 'ready' || voiceSetup.kokoro.phase === 'unsupported',
    onClick: downloadKokoroFromLaunchPad
  }, voiceSetup.kokoro.phase === 'ready' ? copy("launch_pad.ui.kokoro_ready", "✓ Kokoro ready") : voiceSetup.kokoro.phase === 'unsupported' ? copy("launch_pad.ui.uses_browser_voice_on_iphone_canvas", "Uses browser voice on iPhone Canvas") : voiceSetup.kokoro.phase === 'loading' ? progressText('kokoro') : voiceSetup.kokoro.phase === 'error' ? copy("launch_pad.ui.retry_kokoro_download", "Retry Kokoro download") : copy("launch_pad.ui.download_kokoro", "Download Kokoro")))), /*#__PURE__*/React.createElement("p", {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    style: {
      minHeight: '16px',
      color: voiceSetup.whisper.phase === 'error' || voiceSetup.kokoro.phase === 'error' ? '#fecaca' : '#bbf7d0',
      fontSize: '0.75rem',
      fontWeight: 700,
      lineHeight: 1.5,
      margin: '10px 0 0'
    }
  }, voiceSetupMessage()), window.__alloSpeechSetupHost === true && /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-download-button",
    style: {
      marginTop: '8px'
    },
    onClick: function () {
      window.dispatchEvent(new window.CustomEvent('alloflow:open-speech-setup'));
    }
  }, copy('speech_setup.open_launch', 'More speech options and microphone test'))))), /*#__PURE__*/React.createElement("div", {
    className: "lp-launch-footer"
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      textAlign: 'center',
      fontSize: '0.75rem',
      color: '#cbd5e1',
      fontWeight: 550
    }
  }, bt(switchHint)), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "lp-report-problem",
    onClick: openProblemReporter,
    "aria-busy": reportLoadStatus === 'loading',
    "aria-disabled": reportLoadStatus === 'loading',
    "aria-describedby": "launch-pad-report-status"
  }, reportLoadStatus === 'loading' ? copy('launch_pad.report_loading', 'Opening report…') : reportLoadStatus === 'error' ? copy('launch_pad.report_retry', 'Try opening report again') : copy('launch_pad.report_problem', 'Report a problem')), /*#__PURE__*/React.createElement("p", {
    id: "launch-pad-report-status",
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    style: {
      margin: 0,
      textAlign: 'center',
      fontSize: '0.75rem',
      color: '#cbd5e1'
    }
  }, reportLoadStatus === 'error' ? copy('launch_pad.report_error', 'The report form could not open. Try again when your connection is ready.') : reportLoadStatus === 'loading' ? copy('launch_pad.report_loading', 'Opening report…') : ''))), companion && /*#__PURE__*/React.createElement("div", {
    "data-launch-pad-companion": "",
    style: {
      position: 'relative',
      zIndex: 2147483002,
      colorScheme: 'light',
      margin: '24px 16px',
      maxWidth: 'calc(100% - 32px)'
    }
  }, companion));
}

  window.AlloModules = window.AlloModules || {};
  window.AlloModules.LaunchPadView = LaunchPadView;
  window.AlloModules.ViewLaunchPadModule = true;
})();
